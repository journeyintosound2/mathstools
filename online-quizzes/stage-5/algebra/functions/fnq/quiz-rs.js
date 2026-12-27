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
     WHICH SIDE?: settings, inequalities and questions
     ===================================================================== */
  const STORE = "mmt.whichSide.v1";
  const TABS = [1, 2, 3, 4];
  const TAG = { 1:"Test points", 2:"Draw it", 3:"Just x or y", 4:"Read it" };
  const SET0 = { tab:1, lev:"mix", pred:true, what:true, hard:false };
  const TL = p => `../../../../interactive-tools/${p}/index.html`;
  /* ---------------- stories: a each for x, b each for y, T the total. All made up ----------------
     v(n) the total with its unit · say the story · can the question about one order · lim the words for the sign and the total */
  const Hn = (n, one, many) => `${vs(n)} ${n === 1 ? one : many}`, dol = n => `$${isInt(n) ? vs(n) : n.toFixed(2)}`;
  const STO = [
    { id:"pies", t:"At the canteen", sub:"Pies and drinks", a:3, b:2, T:24, s:"≤", x:["pie", "pies"], y:["drink", "drinks"], v:dol, say:"Pies are $3 and drinks are $2. You have $24 to spend.", ask:"What can you buy?", each:["$3 for each pie", "$2 for each drink"], can:(x, y) => `Can you buy ${x} and ${y}?`, it:"It costs", whatN:"cost", one:"order", ok:"you can buy it", no:"it costs too much", lim:"they cost at most $24", win:[10.6, 14.6], p1:[4, 5], p2:[6, 5], half:[2.5, 3] },
    { id:"hoops", t:"To win the prize", sub:"Basketball", a:2, b:3, T:24, s:"≥", x:["two", "twos"], y:["three", "threes"], v:n => Hn(n, "point", "points"), say:"A “two” scores 2 points and a “three” scores 3 points. You need at least 24 points to win the prize.", ask:"Which scores win?", each:["2 points for each two", "3 points for each three"], can:(x, y) => `Do ${x} and ${y} win the prize?`, it:"It scores", whatN:"score", one:"score", ok:"it wins", no:"there are not enough points", lim:"they score at least 24 points", win:[14.6, 11.6], p1:[7, 5], p2:[5, 3], half:[6.5, 5] },
    { id:"cakes", t:"Beat the record", sub:"A cake stall", a:5, b:3, T:30, s:">", x:["cake", "cakes"], y:["drink", "drinks"], v:dol, say:"A stall sells cakes for $5 and drinks for $3. The record is $30. To beat it, you need more than $30.", ask:"Which sales beat the record?", each:["$5 for each cake", "$3 for each drink"], can:(x, y) => `Do ${x} and ${y} beat the record?`, it:"It makes", whatN:"total", one:"sale", ok:"it beats $30", no:"it doesn’t beat $30", lim:"they make more than $30", win:[9.6, 13.6], p1:[5, 4], p2:[2, 5], half:[4.5, 4] },
    { id:"trolley", t:"A heavy trolley", sub:"Boxes to move", a:5, b:4, T:40, s:"<", x:["red box", "red boxes"], y:["blue box", "blue boxes"], v:n => `${nv(n)} kg`, say:"A red box is 5 kg and a blue box is 4 kg. The trolley must carry less than 40 kg.", ask:"Which loads are safe?", each:["5 kg for each red box", "4 kg for each blue box"], can:(x, y) => `Are ${x} and ${y} a safe load?`, it:"It is", whatN:"mass", one:"load", ok:"it is safe", no:"it is too heavy", lim:"they are less than 40 kg", win:[10.6, 12.6], p1:[3, 4], p2:[5, 6], half:[2.5, 4] },
    { id:"seats", t:"A school dinner", sub:"Tables to put out", a:4, b:5, T:40, s:"≥", x:["square table", "square tables"], y:["round table", "round tables"], v:n => Hn(n, "seat", "seats"), say:"A square table has 4 seats and a round table has 5 seats. You need at least 40 seats.", ask:"Which sets of tables are enough?", each:["4 seats for each square table", "5 seats for each round table"], can:(x, y) => `Are ${x} and ${y} enough?`, it:"It has", whatN:"number of seats", one:"set", ok:"there are enough seats", no:"there are not enough seats", lim:"they have at least 40 seats", win:[13.6, 10.6], p1:[6, 5], p2:[3, 4], half:[7.5, 4] },
    { id:"cloth", t:"Flags and banners", sub:"Cloth to cut", a:3, b:4, T:24, s:"≤", x:["flag", "flags"], y:["banner", "banners"], v:n => `${nv(n)} m`, say:"A flag takes 3 m of cloth and a banner takes 4 m. You have 24 m of cloth.", ask:"What can you make?", each:["3 m for each flag", "4 m for each banner"], can:(x, y) => `Can you make ${x} and ${y}?`, it:"It takes", whatN:"length of cloth", one:"plan", ok:"there is enough cloth", no:"it takes too much", lim:"they take at most 24 m", win:[10.6, 8.6], p1:[2, 4], p2:[6, 3], half:[3.5, 2] }
  ];
  /* ---------------- a rule about one number: each dot is a person (made up) ---------------- */
  const FOLK = [["A", 3, 95], ["B", 5, 108], ["C", 6, 125], ["D", 8, 120], ["E", 9, 135], ["F", 11, 130], ["G", 12, 150], ["H", 14, 140], ["I", 15, 165], ["J", 17, 178]];
  const RIDE = [
    { v:"y", s:"≥", k:120, t:"The big slide", say:"You must be at least 120 cm tall to go on the slide.", ask:"Who can go on it?", can:"go on the slide", who:5, rule:"at least 120 cm tall" },
    { v:"x", s:"<", k:6, t:"Free entry", say:"Children under 6 years old get in free.", ask:"Who gets in free?", can:"get in free", who:4, rule:"less than 6 years old" },
    { v:"x", s:"≥", k:12, t:"Drive the go-karts", say:"You must be at least 12 years old to drive a go-kart.", ask:"Who can drive one?", can:"drive a go-kart", who:7, rule:"at least 12 years old" },
    { v:"y", s:"<", k:140, t:"The little pool", say:"You must be less than 140 cm tall to use the little pool.", ask:"Who can use it?", can:"use the little pool", who:6, rule:"less than 140 cm tall" }
  ];
  const RW = { x0:0, x1:18.6, y0:0, y1:196 };
  /* ---------------- the inequalities, by level ----------------
     [a, b, c, s] is ax + by s c · ["y", m, k, s] is y s mx + k */
  const mk = e => e[0] === "y" ? YQ(e[1], e[2], e[3]) : IQ(e[0], e[1], e[2], e[3]);
  const QP = {
    mild:[[1, 1, 4, ">"], [1, 1, 5, "≤"], [2, 1, 6, "<"], [1, 2, 4, "≥"]],
    med:[[2, 3, 12, "<"], [3, 2, 6, "≥"], ["y", 2, -1, ">"], ["y", -1, 3, "≤"], [2, 3, 6, ">"]],
    spicy:[[2, -1, 3, ">"], [1, -2, 4, "≤"], [3, -2, 6, "<"], [-1, 2, 4, "≥"]]
  };
  const QD = {
    sweet:[[1, 1, 4, ">"], [1, 1, 3, "≤"], [1, 1, 2, "≥"], [1, 1, 5, "<"]],
    mild:[[2, 3, 6, ">"], [3, 2, 12, "≤"], [1, 2, 4, "<"], [2, 1, 6, "≥"]],
    med:[["y", 2, 1, ">"], ["y", -1, 3, "≤"], ["y", .5, -1, "<"], [1, -1, 2, "≤"], [2, -1, 4, ">"]],
    spicy:[[2, -3, 6, ">"], [-1, 2, 4, "<"], [3, -2, 0, "≥"], [4, -3, 12, "≤"], [-2, -1, 4, "<"]]
  };
  /* one number: [letter, sign, number, how it is written].  rev 3 > y · mul 2x > 6 · add x + 1 ≤ 4 · neg 4 − y ≥ 1 */
  const Q1 = {
    mild:[["x", ">", 2], ["y", "≤", 3], ["x", "≤", -1], ["y", ">", -2], ["x", "<", 4], ["y", "≥", 1]],
    med:[["y", "<", 3, ["rev"]], ["x", ">", 3, ["mul", 2]], ["x", "≤", 3, ["add", 1]], ["y", "≥", 2, ["mul", 3]], ["x", "≥", -1, ["rev"]]],
    spicy:[["x", ">", -3, ["mul", -2]], ["y", "≤", 3, ["neg", 4]], ["y", "<", -2, ["mul", -3]]]
  };
  /* between two numbers: [letter, low, sign, sign, high] */
  const QB = [["x", -1, "<", "≤", 3], ["y", 1, "≤", "<", 4], ["x", -4, "≤", "≤", -1], ["y", -3, "<", "<", 2]];
  const QR = {
    sweet:[[1, 0, 2, ">"], [1, 1, 4, "≤"], [0, 1, 3, "<"], [1, 1, 5, ">"]],
    mild:[["y", 1, 1, ">"], ["y", 2, -1, "≤"], ["y", 1, -2, "<"], ["y", -1, 2, "≥"]],
    med:[[2, 3, 6, "≥"], [1, 2, 4, "<"], [3, 1, 6, "≤"], [2, 1, -4, ">"]],
    spicy:[[2, -1, 4, "<"], [1, -2, 2, "≥"], [3, -2, 6, ">"], [1, -3, -3, "≤"]]
  };
  /* two at once (Going further): p1 in both, p2 in one only, the corner where the edges meet */
  const Q2 = [
    { Q:[[1, 1, 6, "≤"], ["y", 1, 0, ">"]] }, { Q:[[1, 0, -2, "≥"], [1, 2, 4, "<"]] }, { Q:[["y", 2, -1, "<"], ["y", -1, 5, "≤"]] }, { Q:[[0, 1, 1, "≥"], [2, 1, 7, "≤"]] }
  ];
  const LEV = { 1:{ sweet:["story"], mild:["plain:mild"], med:["plain:med"], spicy:["plain:spicy"], mix:["story", "story", "plain:mild", "plain:med", "plain:med", "plain:spicy"] },
    2:{ sweet:["draw:sweet"], mild:["draw:mild"], med:["draw:med"], spicy:["draw:spicy"], mix:["draw:sweet", "draw:mild", "draw:mild", "draw:med", "draw:med", "draw:spicy"] },
    3:{ sweet:["ride"], mild:["one:mild"], med:["one:med"], spicy:["one:spicy", "strip"], mix:["ride", "one:mild", "one:mild", "one:med", "one:spicy", "strip"] },
    4:{ sweet:["read:sweet"], mild:["read:mild"], med:["read:med"], spicy:["read:spicy"], mix:["read:sweet", "read:mild", "read:med", "read:med", "read:spicy"] } };
  const BANK = { plain:QP, draw:QD, one:Q1, read:QR };
  let lastK = "";
  const askOf = (t, z) => { const [k, l] = z.split(":"); return k === "story" ? { tab:t, kind:k, id:pick(STO).id } : k === "ride" ? { tab:t, kind:k, i:rnd(0, RIDE.length - 1) } : k === "strip" ? { tab:t, kind:k, e:pick(QB) } : { tab:t, kind:k, l, e:pick(BANK[k][l]) }; };
  function makeQ(t, set){
    if(t === 2 && set.hard && Math.random() < .5) return { tab:2, kind:"two", i:rnd(0, Q2.length - 1) };
    const L = LEV[t][set.lev] || LEV[t].mix; let z; do z = pick(L); while(set.lev === "mix" && z === lastK && Math.random() < .8); lastK = z; return askOf(t, z);
  }
  const DEF0 = { 1:{ tab:1, kind:"story", id:"pies" }, 2:{ tab:2, kind:"draw", l:"mild", e:QD.mild[0] }, 3:{ tab:3, kind:"ride", i:0 }, 4:{ tab:4, kind:"read", l:"mild", e:QR.mild[0] } };
  /* a level chosen in the settings (or in a link) also chooses the first question */
  const DEFQ = {}; TABS.forEach(t => { DEFQ[t] = () => { const l = S.set.lev, z = l === "mix" ? null : LEV[t][l][0]; if(!z || z === "story" || z === "ride") return Object.assign({}, DEF0[t]); const [k, v] = z.split(":"); return { tab:t, kind:k, l:v, e:BANK[k][v][0] }; }; });
  const okQ = q => q ? { ok:true } : { ok:false, msg:"Try another question." };
  const qSig = q => JSON.stringify([q.tab, q.kind, q.id, q.i, q.e, q.w]);
  const outcomeOf = () => ["MA5-FNC-P-01", "Path (Advanced): graph regions corresponding to linear inequalities in one and 2 variables", true];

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


  /* ================= relate/lines.js: straight lines, their equations and their steps (shared by the Linear and Non-linear series) =================
     After util.js, bits.js, stage.js, graph.js and plane.js.
     A line is { m, c } for y = mx + c, or { k } for the upright line x = k. m, c and k are fractions from rat().
       LN(m, c) · UP(k) · yOf(L, x) · toR(v) a number as a fraction · sameL(A, B)
       eqH(L, o) its equation as HTML, eqT(L, o) the same for the board.  o = { col: start blue and step orange, flip: c + mx, y:"F", x:"C" }
       subH(L, x) the equation with a number put in for x: 2 × 3 + 1
       readL("y = 2x − 3") → { L } or { err }   also y = 5 − 2x, y = 2/3 x + 1, x = 4, x + y = 10
       clipL(F, L, pad) its two ends on the plot (board points) · lineS(sp, key, F, L, c, o) draws it.  o = { t: how much, from: the x it grows from, x1: the x it stops at, sw, dash, o }
       eqLabS(sp, key, F, L, words, c, o) its equation beside it · stairS(sp, key, F, L, x0, n, o) n steps from x0: across dx, then up.  o = { dx, t, ax, ay words, all: a label on every step }
       crossOf(A, B) where two lines meet, or null */
  const toR = v => typeof v === "object" ? v : rat(v, 1);
  const LN = (m, c) => ({ m:toR(m), c:toR(c) }), UP = k => ({ k:toR(k) });
  const yOf = (L, x) => r6(L.m.v * x + L.c.v), eqR = (a, b) => !!a && !!b && a.n === b.n && a.d === b.d;
  const sameL = (A, B) => A.k || B.k ? eqR(A.k, B.k) : eqR(A.m, B.m) && eqR(A.c, B.c);
  const numH = r => r.d === 1 || r.d > 12 || asDec(r) ? decS(Math.abs(r.v)) : FR(vs(Math.abs(r.n)), vs(r.d)), numT = r => ratT(absR(r));
  /* the parts of an equation, written for the board or as HTML */
  function eqParts(L, o, W){
    o = o || {}; const X = W.v(o.x || "x"), Y = W.v(o.y || "y"), st = s => o.col ? W.start(s) : s, sp = s => o.col ? W.step(s) : s, eq = o.eq || " = ";
    if(L.k) return X + eq + st((L.k.n < 0 ? MINUS : "") + W.n(L.k)); const m = L.m, c = L.c, neg = m.n < 0, a = absR(m), mx = (s => a.v === 1 ? s + X : sp(W.n(a)) + X);
    if(m.n === 0) return Y + eq + st((c.n < 0 ? MINUS : "") + W.n(c));
    const M1 = a.v === 1 ? (o.col && neg ? W.step(MINUS) : neg ? MINUS : "") + X : (o.col ? W.step((neg ? MINUS : "") + W.n(a)) : (neg ? MINUS : "") + W.n(a)) + X;
    if(c.n === 0) return Y + eq + M1;
    if(o.flip) return Y + eq + st((c.n < 0 ? MINUS : "") + W.n(c)) + ` ${neg ? MINUS : "+"} ` + mx("");
    return Y + eq + M1 + (o.col ? W.start(` ${c.n < 0 ? MINUS : "+"} ${W.n(c)}`) : ` ${c.n < 0 ? MINUS : "+"} ${W.n(c)}`);
  }
  const WH = { v:t => LV(t), n:numH, start:s => `<span class="cStart">${s}</span>`, step:s => `<span class="cStep">${s}</span>` }, WT = { v:t => `~${t}~`, n:numT, start:s => `[b]${s}[/]`, step:s => `[o]${s}[/]` };
  const eqH = (L, o) => `<span class="nw eqn">${eqParts(L, o, WH)}</span>`, eqT = (L, o) => eqParts(L, o, WT);
  const subH = (L, x, o) => { const v = vs(x), t = x < 0 ? `(${v})` : v, m = L.m, c = L.c; return `<span class="nw">${m.n === 0 ? "" : `${m.n < 0 ? MINUS : ""}${Math.abs(m.v) === 1 ? "" : numH(m) + " × "}${Math.abs(m.v) === 1 && m.n < 0 && x < 0 ? t : Math.abs(m.v) === 1 ? v : t}`}${c.n === 0 ? "" : ` ${c.n < 0 ? MINUS : "+"} ${numH(c)}`}</span>`; };
  /* an equation typed by hand: both sides are turned into a·x + b·y + c */
  function readL(t){
    const bad = { err:"Type an equation such as y = 2x − 3." }; let s = String(t).toLowerCase().replace(/[\u2212\u2013\u2014]/g, "-").replace(/[×·*]/g, "").replace(/÷/g, "/").replace(/\s+/g, "").replace(/½/g, "1/2").replace(/¼/g, "1/4").replace(/¾/g, "3/4").replace(/⅓/g, "1/3").replace(/⅔/g, "2/3");
    if(!/[=]/.test(s)) s = "y=" + s; const two = s.split("="); if(two.length !== 2 || !two[0] || !two[1]) return bad;
    const side = z => { const T = z.replace(/\(([^()]*)\)/g, "$1").match(/[+-]?[^+-]+/g); if(!T || T.join("") !== z.replace(/[()]/g, "")) return null; const r = [0, 0, 0]; for(const q of T){ const m = q.match(/^([+-]?)(\d*\.?\d*)(?:\/(\d+))?([xy]?)(?:\/(\d+))?$/); if(!m || (!m[2] && !m[4]) || m[2] === "." || (m[3] && !m[2])) return null; const den = (m[3] ? +m[3] : 1) * (m[5] ? +m[5] : 1); if(!den) return null; r[m[4] === "x" ? 0 : m[4] === "y" ? 1 : 2] += (m[1] === "-" ? -1 : 1) * (m[2] ? +m[2] : 1) / den; } return r; };
    const A = side(two[0]), B = side(two[1]); if(!A || !B) return /[a-wz]|\^|²/.test(s) ? { err:"Use x and y only, with no powers." } : bad; const a = A[0] - B[0], b = A[1] - B[1], c = A[2] - B[2], fx = v => { for(let d = 1; d <= 60; d++) if(Math.abs(v * d - Math.round(v * d)) < 1e-9) return rat(Math.round(v * d), d); return rat(r6(v), 1); };
    if(Math.abs(b) < 1e-12) return Math.abs(a) < 1e-12 ? bad : { L:{ k:fx(-c / a) } }; return { L:{ m:fx(-a / b), c:fx(-c / b) } };
  }
  function clipL(F, L, pad){
    const p = pad == null ? 4 : pad, x0 = F.x + p, x1 = F.R - p, y0 = F.y + p, y1 = F.B - p;
    if(L.k){ const X = F.X(L.k.v); return X < x0 || X > x1 ? null : [[X, y1], [X, y0]]; }
    const A = [F.X(F.x0), F.Y(L.m.v * F.x0 + L.c.v)], B = [F.X(F.x1), F.Y(L.m.v * F.x1 + L.c.v)], dx = B[0] - A[0], dy = B[1] - A[1]; let a = 0, b = 1;
    for(const [d, q, lo, hi] of [[dx, A[0], x0, x1], [dy, A[1], y0, y1]]){ if(Math.abs(d) < 1e-9){ if(q < lo || q > hi) return null; continue; } let s = (lo - q) / d, t = (hi - q) / d; if(s > t) [s, t] = [t, s]; a = Math.max(a, s); b = Math.min(b, t); if(a >= b) return null; }
    return [[A[0] + dx * a, A[1] + dy * a], [A[0] + dx * b, A[1] + dy * b]];
  }
  function lineS(sp, key, F, L, c, o){
    o = o || {}; const E = clipL(F, L, o.pad); if(!E) return null; let [p, q] = E; if(o.x1 != null && F.X(o.x1) < Math.max(p[0], q[0])){ const z = F.P([o.x1, yOf(L, o.x1)]); if(q[0] >= p[0]) q = z; else p = z; } const t = o.t == null ? 1 : o.t; if(t <= 0) return E;
    if(t < 1){ const x = o.from == null ? 0 : o.from, m = L.k ? [F.X(L.k.v), F.Y(x)] : F.P([x, L.m.v * x + L.c.v]), g = L.k ? 1 : 0, z = clamp((m[g] - p[g]) / ((q[g] - p[g]) || 1), 0, 1), M = lerp2(p, q, z); p = lerp2(M, p, t); q = lerp2(M, q, t); }
    sp.push(Object.assign(plS(key, [p, q], c || COL.teal, { sw:o.sw || Math.max(3.4, G.u * .23), z:o.z || 2, dash:o.dash, o:o.o == null ? 1 : o.o, soft:o.soft }), t < 1 ? { fi:[0, .01] } : {})); return E;
  }
  /* the words beside a line: near one of its ends first, then further along, on either side of it */
  function eqLabS(sp, key, F, L, h, c, o){
    o = o || {}; const E = clipL(F, L, o.pad == null ? 4 : o.pad); if(!E) return; const u = G.u, fs = o.fs || u * 1.02, w = txW(h, fs), d = dist(E[0], E[1]) || 1, v = [(E[1][0] - E[0][0]) / d, (E[1][1] - E[0][1]) / d], n = [v[1], -v[0]], at = o.at || [.93, .84, .74, .1, .2, .62, .32, .5], C = [];
    at.forEach((z, i) => [1, -1].forEach(s => { const r = Math.abs(n[0]) * w / 2 + Math.abs(n[1]) * fs * .5 + u * .42, P = lerp2(E[0], E[1], z), x = P[0] + n[0] * s * r, y = P[1] + n[1] * s * r + fs * .33; C.push({ x, y, pen:i * 1.6 + (s === (o.side || 1) ? 0 : .7) + (x - w / 2 < F.x + 4 || x + w / 2 > F.R - 4 || y - fs < F.y || y > F.B - 3 ? 60 : 0) }); }));
    C.sort((a, b) => a.pen - b.pen); sp.push(txS(key, C[0].x, C[0].y, h, Object.assign({ fs, c:c || COL.tealD, pri:o.pri || 5, o:o.o == null ? 1 : o.o, alts:C.slice(1), z:3 }, o.fx || {})));
  }
  function stairS(sp, key, F, L, x0, n, o){
    o = o || {}; const u = G.u, dx = o.dx || 1, t = o.t == null ? 1 : o.t, op = o.o == null ? 1 : o.o, c = o.c || COL.step, sw = o.sw || Math.max(2.2, u * .15), fs = o.fs || u * .92, m = L.m.v, w = 1 / n, fx = t < 1 ? { fi:[0, .01] } : {};
    for(let i = 0; i < n; i++){
      const z = clamp((t - i * w) / w, 0, 1); if(z <= 0) break; const a = x0 + i * dx, y = m * a + L.c.v, P = F.P([a, y]), Q = F.P([a + dx, y]), R = F.P([a + dx, y + m * dx]), p1 = seg(z, 0, .45), p2 = seg(z, .45, .9);
      sp.push(Object.assign(plS(key + i, p2 > 0 ? [P, Q, lerp2(Q, R, p2)] : [P, lerp2(P, Q, p1)], c, { sw, o:op, z:2, soft:true }), fx));
      const up = R[1] <= Q[1], room = Math.abs(R[1] - Q[1]), on = o.all || i === (o.on == null ? 0 : o.on);
      if(on && o.ay && z >= .9){ const W = txW(o.ay, fs), y0 = (Q[1] + R[1]) / 2 + fs * .34, sx = Math.sign(dx) || 1; if(!o.all || room > fs * .8 || i === 0) sp.push(txS(key + "b" + i, Q[0] + sx * (W / 2 + fs * .34), y0, o.ay, Object.assign({ fs, c, o:op, pri:o.pri || 6, alts:[{ x:Q[0] + sx * (W / 2 + fs * .34), y:y0 + (up ? 1 : -1) * fs * .8, pen:2 }, { x:Q[0] - sx * (W / 2 + fs * .34), y:y0, pen:6 }, { x:Q[0] + sx * (W / 2 + fs * .9), y:y0 + (up ? 1 : -1) * fs * 1.3, pen:4 }, { x:Q[0] + sx * (W / 2 + fs * .34), y:y0 - (up ? 1 : -1) * fs, pen:5 }] }, fx))); }
      if(on && o.ax && z >= .45 && (!o.all || i === 0)) sp.push(txS(key + "a" + i, (P[0] + Q[0]) / 2, up ? P[1] + fs * 1.02 : P[1] - fs * .42, o.ax, Object.assign({ fs, c, o:op, pri:o.pri || 6, alts:[{ x:(P[0] + Q[0]) / 2, y:up ? P[1] - fs * .4 : P[1] + fs * 1.02, pen:3 }, { x:(P[0] + Q[0]) / 2, y:up ? P[1] + fs * 2 : P[1] - fs * 1.5, pen:4 }] }, fx)));
    }
  }
  function crossOf(A, B){ if(A.k && B.k) return null; if(A.k) return [A.k.v, yOf(B, A.k.v)]; if(B.k) return [B.k.v, yOf(A, B.k.v)]; if(Math.abs(A.m.v - B.m.v) < 1e-12) return null; const x = (B.c.v - A.c.v) / (A.m.v - B.m.v); return [r6(x), r6(A.m.v * x + A.c.v)]; }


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


  /* ================= relate/region.js: linear inequalities and their regions (24 Dec 2026, Functions series) =================
     After stage.js, graph.js, plane.js, lines.js, bits.js, rule.js and curve.js.
     An inequality is { a, b, c, s, f }: ax + by s c, with s one of < ≤ ≥ >.  f:"y" is written y s mx + k (then b is 1), f:"gen" is written as it is.
       make       IQ(a, b, c, s) · YQ(m, k, s) for y s mx + k · XQ("x", s, k) for x s k or y s k · SG[s] = { open, turn (the sign turned round), not, w "at most", big (is it > or ≥?) }
       write      iqH(q) as HTML, iqT(q) on the board · edgeH(q), edgeT(q) its edge, an equation · linH(a, b) the left side · asY(q) the same region with y on its own (the sign turns round when b < 0)
       test       lhs(q, p) · onQ(q, p) on the edge? · isIn(q, p) · ptSum(q, p) the left side (or the right side of y s mx + k) with the point put in, x blue and y orange · tstH(q, p) "12 ≤ 24" with ✓ or ✗ · lineQ(q) its edge for lines.js · sameQ(q, r)
                  denQ(v) the smallest number that makes v whole
       read       readIq("2x + 3y > 6") → { q } or { Q:[q, r] } or { err }  (uses the grapher's reader)
       draw       regP(F, [q …], t) the polygon of the region, swept out from the first edge as t goes from 0 to 1 · regS draws it (o.hatch = "a" or "b") · edgeS its edge, solid or dashed · lattS every whole-number point of the plane tested: true ones light up · valsS the value of the left side at the whole-number points · tickS one tested point, ✓ or ✗ ================= */
  const SG = { "<":{ open:true, turn:">", not:"≥", w:"less than", big:false }, "≤":{ open:false, turn:"≥", not:">", w:"at most", big:false }, "≥":{ open:false, turn:"≤", not:"<", w:"at least", big:true }, ">":{ open:true, turn:"<", not:"≤", w:"more than", big:true } };
  const SGS = ["<", "≤", "≥", ">"], sgH = s => s === "<" ? "&lt;" : s === ">" ? "&gt;" : s, cmpS = (l, s, r) => { const d = l - r, e = Math.abs(d) < 1e-9; return s === "≤" ? e || d < 0 : s === "≥" ? e || d > 0 : !e && (s === "<" ? d < 0 : d > 0); };
  const IQ = (a, b, c, s, f) => ({ a, b, c, s, f:f || "gen" }), YQ = (m, k, s) => ({ a:z0q(-m), b:1, c:k, s, f:"y" }), XQ = (v, s, k) => ({ a:v === "x" ? 1 : 0, b:v === "x" ? 0 : 1, c:k, s, f:"gen", one:v });
  const z0q = v => Object.is(v, -0) || Math.abs(v) < 1e-12 ? 0 : v, lhs = (q, p) => r6(q.a * p[0] + q.b * p[1]), onQ = (q, p) => Math.abs(q.a * p[0] + q.b * p[1] - q.c) < 1e-9, isIn = (q, p) => cmpS(q.a * p[0] + q.b * p[1], q.s, q.c), allIn = (Q, p) => Q.every(q => isIn(q, p));
  const denQ = v => { for(let d = 1; d <= 24; d++) if(Math.abs(v * d - Math.round(v * d)) < 3e-5) return d; return 1; }, lineQ = q => q.b === 0 ? { k:rat(q.c, q.a) } : { m:rat(z0q(-q.a), q.b), c:rat(q.c, q.b) };
  /* the same region? The same edge, and the same side, and the edge is in both or in neither */
  const sameQ = (q, r) => { const k = q.a ? r.a / q.a : r.b / q.b; return isFinite(k) && k !== 0 && Math.abs(r.a - k * q.a) < 1e-9 && Math.abs(r.b - k * q.b) < 1e-9 && Math.abs(r.c - k * q.c) < 1e-9 && r.s === (k > 0 ? q.s : SG[q.s].turn); };
  const asY = q => q.b === 0 ? q : YQ(z0q(-q.a / q.b), z0q(q.c / q.b), q.b < 0 ? SG[q.s].turn : q.s);
  /* ---------------- writing them ---------------- */
  /* a number in front of x or y: 2, ½, or a fraction (never 1½x) */
  const coW = (v, T) => { const a = Math.abs(v), d = isInt(a) ? 1 : denQ(a), n = Math.round(a * d); return d === 1 ? nv(a) : VF[n + "/" + d] || (T ? String(n).split("").map(c => "\u2070\u00b9\u00b2\u00b3\u2074\u2075\u2076\u2077\u2078\u2079"[+c]).join("") + "\u2044" + String(d).split("").map(c => String.fromCharCode(0x2080 + +c)).join("") : FR(vs(n), vs(d))); };
  /* any other number: as it is written everywhere (nv), but one with no short decimal is a fraction, never rounded */
  const qn = (v, T) => { const a = Math.abs(v); return isInt(r6(a * 100)) || FRX.some(z => Math.abs(z[0] - a % 1) < 1e-5) || denQ(a) === 1 ? nv(isInt(r6(a * 100)) ? r6(v) : v) : (v < 0 ? MINUS : "") + coW(a, T); };
  function linW(a, b, X, Y, k){ let h = ""; [[a, X], [b, Y], [k || 0, ""]].forEach(([v, l]) => { if(!v) return; const z = Math.abs(v), t = (z === 1 && l ? "" : l ? coW(z, l[0] === "~") : qn(z, X[0] === "~")) + l; h += h ? ` ${v < 0 ? MINUS : "+"} ${t}` : (v < 0 ? MINUS : "") + t; }); return h || "0"; }
  const linH = (a, b, k) => linW(a, b, x_, y_, k), linT = (a, b, k) => linW(a, b, "~x~", "~y~", k);
  const iqW = (q, L, X, Y, sg) => q.f === "y" ? `${Y} ${sg} ${linW(z0q(-q.a), 0, X, Y, q.c)}` : `${L(q.a, q.b)} ${sg} ${qn(q.c, X[0] === "~")}`;
  const iqH = q => EQ0(iqW(q, linH, x_, y_, sgH(q.s))), iqT = q => iqW(q, linT, "~x~", "~y~", q.s), edgeH = q => EQ0(iqW(q, linH, x_, y_, "=")), edgeT = q => iqW(q, linT, "~x~", "~y~", "=");
  /* a point put in: 3 × 4 + 2 × 5.  bare: no colours */
  function ptSum(q, p, o){
    const X = v => o && o.bare ? v : I_(v), Y = v => o && o.bare ? v : O(v), one = (a, v, C) => { const z = Math.abs(a); return z === 1 ? C(a < 0 && v < 0 ? nb(v) : nv(v)) : `${coW(z)} × ${C(nb(v))}`; }, T = q.f === "y" ? [[z0q(-q.a), p[0], X], [q.c, null]] : [[q.a, p[0], X], [q.b, p[1], Y]]; let h = "";
    T.forEach(([a, v, C]) => { if(!a) return; const neg = a < 0 && !(a === -1 && v === 0 && !h), t = v == null ? nv(Math.abs(a)) : one(a, v, C); h += h ? ` ${neg ? MINUS : "+"} ${v != null && Math.abs(a) === 1 && v < 0 && !neg ? C(nb(v)) : t}` : (neg ? MINUS : "") + t; }); return h || "0";
  }
  /* is there anything to work out, or is it the number itself? */
  const bareSum = q => q.f === "y" ? !q.a || Math.abs(q.a) === 1 && !q.c && q.a < 0 : !(q.a && q.b) && (q.a || q.b) === 1, two_ = (q, p) => q.f === "y" ? [p[1], r6(-q.a * p[0] + q.c)] : [lhs(q, p), q.c];
  /* the two numbers with the sign between them, and whether that is true */
  const cmpH = (q, p) => { const [l, r] = two_(q, p); return EQ0(`${q.f === "y" ? O(qn(l)) : qn(l)} ${sgH(q.s)} ${qn(r)}`); }, tstH = (q, p) => `${cmpH(q, p)} ${isIn(q, p) ? '<b class="tkY">✓</b>' : '<b class="tkN">✗</b>'}`;
  /* the working for one point: the sum, then the comparison */
  const workQ = (q, p) => bareSum(q) ? [tstH(q, p)] : [EQ0(`${ptSum(q, p)} = ${qn(q.f === "y" ? two_(q, p)[1] : lhs(q, p))}`), tstH(q, p)];
  /* ---------------- reading one that was typed ---------------- */
  function readIq(t){
    const txt = String(t).trim(); if(!txt) return { err:"Type an inequality, such as 2x + 3y > 6." }; const bits = txt.split(/\s+and\s+|[,;]/i).map(s => s.trim()).filter(Boolean); if(bits.length > 2) return { err:"Use one or two inequalities." };
    if(bits.length === 2){ const R = bits.map(readIq), e = R.find(r => r.err); if(e) return e; if(R.some(r => r.Q)) return { err:"Use one or two inequalities." }; return { Q:R.map(r => r.q) }; }
    const r = GRM.read(txt); if(r.k === "graph" || r.k === "val" || !/[<>≤≥]/.test(txt)) return { err:"An inequality needs one of the signs <, >, ≤ or ≥." }; if(r.k !== "reg") return { err:r.need ? "Use x and y only." : r.err || "Type an inequality, such as 2x + 3y > 6." };
    const one = h => { const f = (x, y) => h.f(x, y), k = f(0, 0), a = f(1, 0) - k, b = f(0, 1) - k; if(![[1, 1], [2, 3], [-3, 2], [-1.5, -4]].every(p => Math.abs(f(...p) - (a * p[0] + b * p[1] + k)) < 1e-6)) return null; return IQ(z0q(a), z0q(b), z0q(-k), h.s); }, Q = r.H.map(one); if(Q.some(q => !q)) return { err:"Use x and y only, with no powers." }; if(Q.some(q => !q.a && !q.b)) return { err:"There is no x or y left in it." };
    if(Q.length === 2) return { Q };
    const q = Q[0], S = r.T, isL = a => { const s = GRM.plain(a); return s.replace(/\s/g, ""); }, l = isL(S[0]), rr = isL(S[1]); if(l === "y" && !/y/.test(rr)) q.f = "y"; q.was = GRM.rowH(r); q.plain = q.f === "y" || /^[^=]*$/.test(rr) && !/[xy]/.test(rr) && !/[(/]/.test(l); return { q };
  }
  /* ---------------- drawing ---------------- */
  /* cut a polygon (in units) by ax + by ≥ c (keep = 1) or ≤ c (keep = -1) */
  function cutP(P, a, b, c, keep){ const out = [], v = p => keep * (a * p[0] + b * p[1] - c); for(let i = 0; i < P.length; i++){ const p = P[i], q = P[(i + 1) % P.length], s = v(p), t = v(q); if(s >= -1e-9) out.push(p); if(s > 1e-9 && t < -1e-9 || s < -1e-9 && t > 1e-9) out.push(lerp2(p, q, s / (s - t))); } return out; }
  function regP(F, Q, t, pad){
    const m = pad == null ? 0 : pad; let P = [[F.x0, F.y0], [F.x1, F.y0], [F.x1, F.y1], [F.x0, F.y1]].map(p => [p[0] + (p[0] === F.x0 ? m : -m) / F.sx, p[1] + (p[1] === F.y0 ? m : -m) / F.sy]); const q0 = Q[0], big = SG[q0.s].big;
    if(t != null && t < 1){ const V = P.map(p => (big ? 1 : -1) * (q0.a * p[0] + q0.b * p[1] - q0.c)), mx = Math.max(0, ...V); P = cutP(P, q0.a, q0.b, q0.c + (big ? 1 : -1) * mx * t, big ? -1 : 1); }
    Q.forEach(q => { if(P.length) P = cutP(P, q.a, q.b, q.c, SG[q.s].big ? 1 : -1); }); return P.length > 2 ? P.map(p => F.P(p)) : null;
  }
  const HTC = { a:"#0f766e", b:"#6d28d9", t:"#db2777" };
  function regS(sp, key, F, Q, o){
    o = o || {}; const P = regP(F, Q, o.t, 1); if(!P) return; const d = "M" + P.map(p => `${f1(p[0])} ${f1(p[1])}`).join("L") + "Z", c = o.c || "#22c55e", op = o.o == null ? 1 : o.o, h = o.hatch;
    if(!h){ sp.push(rawS(key, `<path d="${d}" fill="${c}" fill-opacity="${o.a || .2}"/>`, { z:0, o:op, fi:o.fi })); return; }
    const g = Math.max(9, G.u * .8), id = `hp${h}${G.card ? "c" : ""}`; sp.push(rawS(key, `<defs><pattern id="${id}" width="${f1(g)}" height="${f1(g)}" patternUnits="userSpaceOnUse" patternTransform="rotate(${h === "b" ? -45 : 45})"><path d="M0 0V${f1(g)}" stroke="${HTC[h]}" stroke-width="3" stroke-opacity=".62"/></pattern></defs><path d="${d}" fill="url(#${id})"/>`, { z:0, o:op, fi:o.fi }));
  }
  function edgeS(sp, key, F, q, o){ o = o || {}; lineS(sp, key, F, lineQ(q), o.c || CT, { sw:o.sw || Math.max(3.2, G.u * .22), dash:(o.open == null ? SG[q.s].open : o.open) ? "11 8" : null, o:o.o, t:o.t, from:o.from, z:o.z || 2, pad:2, soft:o.soft }); }
  /* one tested point */
  const tkD = (x, y, r, ok) => ok ? `<circle cx="${f1(x)}" cy="${f1(y)}" r="${f1(r)}" fill="#15803d" stroke="#fff" stroke-width="1.8"/><path d="M${f1(x - r * .46)} ${f1(y + r * .04)}l${f1(r * .32)} ${f1(r * .36)}l${f1(r * .62)} ${f1(-r * .74)}" stroke="#fff" stroke-width="${f1(r * .26)}" fill="none" stroke-linecap="round" stroke-linejoin="round"/>` : `<circle cx="${f1(x)}" cy="${f1(y)}" r="${f1(r)}" fill="#fff" stroke="#be185d" stroke-width="${f1(Math.max(1.8, r * .22))}"/><path d="M${f1(x - r * .4)} ${f1(y - r * .4)}l${f1(r * .8)} ${f1(r * .8)}m0 ${f1(-r * .8)}l${f1(-r * .8)} ${f1(r * .8)}" stroke="#be185d" stroke-width="${f1(r * .26)}" fill="none" stroke-linecap="round"/>`;
  function tickS(sp, key, F, p, ok, o){
    o = o || {}; const u = G.u, r = o.r || u * .56, P = F.P(p); if(P[0] < F.x - 2 || P[0] > F.R + 2 || P[1] < F.y - 2 || P[1] > F.B + 2) return; sp.push(rawS(key, tkD(P[0], P[1], r, ok), { z:4, o:o.o, keep:{ x0:P[0] - r, x1:P[0] + r, y0:P[1] - r, y1:P[1] + r, dot:true }, fi:o.fi }));
    if(o.h){ const fs = o.fs || u * 1.02, C = roundP(P, txW(o.h, fs), fs, r, o.off || [1, -1]); sp.push(txS(key + "t", C[0].x, C[0].y, o.h, { fs, c:ok ? "#14532d" : "#9d174d", o:o.o == null ? 1 : o.o, pri:o.pri || 8, alts:C.slice(1), z:4, fi:o.fi, bg:o.bg })); }
  }
  /* the whole-number points that can be seen. step: every how many, when they would be too close together */
  function lattice(F, o){ o = o || {}; const g = (s, l) => l || [1, 2, 5, 10, 20, 50].find(z => z * s >= (o.min || 13)) || 100, gx = g(F.sx, o.gx), gy = g(F.sy, o.gy), P = [], m = 7; ticks(Math.max(F.x0, o.x0 == null ? -INF : o.x0), F.x1, gx).forEach(x => ticks(Math.max(F.y0, o.y0 == null ? -INF : o.y0), F.y1, gy).forEach(y => { const X = F.X(x), Y = F.Y(y); if((X > F.x + m || F.x0 === 0 && x === 0) && X < F.R - m && Y > F.y + m && (Y < F.B - m || F.y0 === 0 && y === 0)) P.push([x, y]); })); return P; }
  const disc = (x, y, r) => { r = Math.round(r * 10) / 10; return `M${f1(x - r)} ${f1(y)}a${r} ${r} 0 1 0 ${f1(2 * r)} 0a${r} ${r} 0 1 0 ${f1(-2 * r)} 0`; };
  /* every point tested, spreading out from o.from as t goes from 0 to 1. Not tested yet: a small grey dot */
  function lattS(sp, key, F, Q, o){
    o = o || {}; const u = G.u, P = o.P || lattice(F, o), t = o.t == null ? 1 : o.t, c0 = o.from || [0, 0], D = P.map(p => Math.hypot((p[0] - c0[0]) * F.sx, (p[1] - c0[1]) * F.sy)), mx = Math.max(1, ...D), s = Math.min(F.sx * (o.gx || 1), F.sy * (o.gy || 1)), r = Math.min(u * .3, s * .3), k = Math.min(u * .17, s * .2); let g = "", n = "", w = "";
    P.forEach((p, i) => { const [x, y] = F.P(p), z = t >= 1 ? 1 : clamp((t * 1.12 - D[i] / mx) / .12, 0, 1); if(z <= 0){ w += disc(x, y, 1.6); return; } if(allIn(Q, p)){ const q = r * (z < 1 ? 1 + .7 * Math.sin(Math.PI * z) : 1); g += disc(x, y, q); } else n += `M${f1(x - k)} ${f1(y - k)}l${f1(2 * k)} ${f1(2 * k)}m0 ${f1(-2 * k)}l${f1(-2 * k)} ${f1(2 * k)}`; });
    sp.push(rawS(key, `<path d="${w}" fill="#94a3b8"/><path d="${n}" stroke="#db2777" stroke-opacity=".5" stroke-width="${f1(Math.max(1.4, u * .1))}" fill="none"/><path d="${g}" fill="#16a34a" stroke="#fff" stroke-width="1"/>`, { z:2, o:o.o, fi:o.fi }));
  }
  function valsS(sp, key, F, q, o){
    o = o || {}; const u = G.u, fs = clamp(Math.min(u * .86, F.sy / 1.24), Math.min(11, u), 19), wide = Math.max(...[[F.x0, F.y0], [F.x1, F.y1], [F.x0, F.y1], [F.x1, F.y0]].map(p => txW(nv(Math.round(lhs(q, p))), fs))) + fs * .5, st = (s, m) => [1, 2, 5, 10].find(z => z * s >= m) || 20, P = lattice(F, Object.assign({}, o, { gx:st(F.sx, wide), gy:st(F.sy, fs * 1.2) })), t = o.t == null ? 1 : o.t; let h = "";
    const c0 = o.from || [0, 0], D = P.map(p => dist(p, c0)), mx = Math.max(1, ...D); P.forEach((p, i) => { const z = t >= 1 ? 1 : clamp((t * 1.15 - D[i] / mx) / .15, 0, 1); if(z <= 0) return; const [x, y] = F.P(p), on = onQ(q, p), c = on ? COL.ink : isIn(q, p) ? "#15803d" : "#be185d"; h += `<text x="${f1(x)}" y="${f1(y + fs * .34)}" font-size="${f1(fs)}" text-anchor="middle" class="mt halo" fill="${c}" opacity="${z.toFixed(2)}">${nv(lhs(q, p))}</text>`; });
    sp.push(rawS(key, h, { z:2, o:o.o, fi:o.fi }));
  }


  /* ---------------- everything the steps and the pictures need ---------------- */
  /* the whole-number points on the edge, nearest (0, 0) first; if there are none, points with one whole number */
  function onEdge(q, R){
    R = R || 12; const P = []; if(q.b === 0){ const k = q.c / q.a; for(let y = -R; y <= R; y++) P.push([r6(k), y]); } else for(let x = -R; x <= R; x++){ const y = r6((q.c - q.a * x) / q.b); if(Math.abs(y) <= R) P.push([x, z0q(y)]); }
    const I = P.filter(p => isInt(p[0]) && isInt(p[1])), far = p => Math.abs(p[0]) + Math.abs(p[1]); const N = I.length > 1 ? I : P.filter(p => tidyV(p)); return N.sort((a, b) => far(a) - far(b) || b[0] - a[0]);
  }
  /* two points to draw the edge with: where it crosses the axes, if those are whole numbers; or the start and one step */
  function twoOn(q){
    if(q.b === 0) return [[r6(q.c / q.a), 0], [r6(q.c / q.a), 3]]; if(q.a === 0) return [[0, r6(q.c / q.b)], [3, r6(q.c / q.b)]];
    if(q.f === "y"){ const m = -q.a / q.b, k = r6(q.c / q.b), d = denQ(m); if(isInt(k) && d <= 6) return [[0, k], [d, z0q(r6(k + m * d))]]; }
    else { const xi = r6(q.c / q.a), yi = r6(q.c / q.b); if(q.c && isInt(xi) && isInt(yi) && Math.abs(xi) <= 12 && Math.abs(yi) <= 12) return [[z0q(xi), 0], [0, z0q(yi)]]; }
    const E = onEdge(q); return E.slice(0, 2);
  }
  /* points worth testing: off the axes, not (a, a), not far from the edge */
  function goodP(q, W, want, o){
    o = o || {}; let best = null, bs = 1e9; const m = Math.max(Math.abs(q.a), Math.abs(q.b)); for(let x = Math.ceil(W.x0 + 1); x <= W.x1 - 1; x++) for(let y = Math.ceil(W.y0 + 1); y <= W.y1 - 1; y++){ const p = [x, y], v = lhs(q, p) - q.c; if(!v || isIn(q, p) !== want || (o.not || []).some(n => eqP(n, p))) continue; const sw = lhs(q, [y, x]), s = (!x || !y ? 5 : 0) + (Math.abs(x) === Math.abs(y) ? 4 : 0) + (q.b && q.a && r6(sw) === r6(v + q.c) ? 3 : 0) + Math.abs(Math.abs(v) / m - 2) * .9 + .35 * Math.hypot(x, y) + (o.neg && x >= 0 && y >= 0 ? 4 : 0) + (!o.neg && (x < 0 || y < 0) ? 2 : 0); if(s < bs - 1e-9){ bs = s; best = p; } } return best;
  }
  const winQ = (E, o) => winOf(E.concat([[0, 0]]), Object.assign({ pad:2.4, min:[13, 11] }, o || {}));
  function derive(q){
    if(q.kind === "story"){ const z = STO.find(s => s.id === q.id), iq = IQ(z.a, z.b, z.T, z.s), E = onEdge(iq, 40).filter(p => p[0] >= 0 && p[1] >= 0).sort((a, b) => a[0] - b[0]), mid = E[Math.floor(E.length / 2)]; return { z, iq, E, W:{ x0:0, x1:z.win[0], y0:0, y1:z.win[1] }, p1:z.p1, p2:z.p2, mid, M:{} }; }
    if(q.kind === "ride"){ const z = RIDE[q.i], iq = XQ(z.v, z.s, z.k); return { z, iq, W:RW, who:FOLK[z.who], M:{} }; }
    if(q.kind === "one" || q.kind === "strip"){ const Q = q.kind === "one" ? [XQ(q.e[0], q.e[1], q.e[2])] : [XQ(q.e[0], { "<":">", "≤":"≥" }[q.e[2]], q.e[1]), XQ(q.e[0], q.e[3], q.e[4])], ks = Q.map(z => z.c), v = q.e[0], w = q.kind === "one" ? q.e[3] : null, m = Math.max(6, ...ks.map(k => Math.abs(k) + 3)); return { v, Q, iq:Q[0], w, W:{ x0:-m - .5, x1:m + .5, y0:-m + .5, y1:m - .5 }, M:{} }; }
    if(q.kind === "two"){ const Q = q.Q ? q.Q : Q2[q.i].Q.map(mk), c = crossOf(lineQ(Q[0]), lineQ(Q[1])), W = winQ([c].concat(twoOn(Q[0]), twoOn(Q[1]))), at = (f, off) => { let b = null, bs = 1e9; for(let x = Math.ceil(W.x0 + 1); x <= W.x1 - 1; x++) for(let y = Math.ceil(W.y0 + 1); y <= W.y1 - 1; y++){ const p = [x, y]; if(Q.some(z => onQ(z, p)) || !f(p)) continue; const s = Math.abs(dist(p, c) - 2.6) + (x && y ? 0 : 1) + (x === y ? .8 : 0) + (off && dist(off, p) < 3 ? 3 : 0); if(s < bs){ bs = s; b = p; } } return b; };
      const pb = at(p => allIn(Q, p)); return { Q, iq:Q[0], c, W, pb, pa:at(p => isIn(Q[0], p) && !isIn(Q[1], p), pb), M:{} }; }
    const iq = q.q ? Object.assign({}, q.q) : mk(q.e), E = twoOn(iq), W = winQ(E), neg = q.l === "spicy", p1 = goodP(iq, W, true, { neg }), p2 = goodP(iq, W, false, { neg:false, not:[p1] }), L = onEdge(iq), pon = L.find(p => p[0] && p[1] && p[0] !== p[1]) || L.find(p => !eqP(p, [0, 0])) || L[0], tp = !onQ(iq, [0, 0]) ? [0, 0] : [[1, 0], [0, 1], [1, 1]].find(p => !onQ(iq, p));
    return { iq, E, W, p1, p2, pon, tp, M:{} };
  }
  /* =====================================================================
     THE STEPS of each question
     S.R.M says which step brings each part of the picture: latt the whole-number points · edge the edge · style solid or dashed · reg the shading · T the tested points
     A step can carry: vals the values of the left side · ring points with a ring round them · band the shading is still growing
     ===================================================================== */
  const REVEAL = ["one", "edge", "on", "whole", "far", "line", "style", "side", "why", "sign", "nl", "pt", "edges", "oth", "both", "corner", "rule", "where", "same"];
  const PTi = p => `<span class="nw">(${I_(nv(p[0]))}, ${O(nv(p[1]))})</span>`, PTp = p => `<span class="nw">${PTn(p)}</span>`, TR = ok => ok ? "true" : "not true", cntH = (n, w) => `${I_(nv(n))} ${n === 1 ? w[0] : w[1]}`, cntO = (n, w) => `${O(nv(n))} ${n === 1 ? w[0] : w[1]}`, cnt = (n, w) => `${nv(n)} ${n === 1 ? w[0] : w[1]}`;
  /* choices from [words, reason] pairs: the first is right, and no two may say the same */
  function optsL(L, n){ const O2 = [], W = {}, seen = new Set(); L.forEach(([h, why, svg]) => { const k = svg ? svg : String(h); if(seen.has(k) || O2.length >= (n || 3)) return; seen.add(k); const id = "abcd"[O2.length]; O2.push(svg ? [id, h, svg] : [id, h]); W[id] = why; }); return { ok:"a", opts:O2, why:W }; }
  function stepsFor(add0, q, R, set){
    const hy = t => typeof t === "string" ? itx(t) : t;
    const add = (id, t, tip, o) => { tip = hy(tip); if(o && typeof o.say === "string") o.say = hy(o.say); if(o && o.ask){ o.ask.q = NB(hy(o.ask.q)); if(o.ask.note) o.ask.note = hy(o.ask.note); o.ask.opts = o.ask.opts.map(z => [z[0], hy(z[1])].concat(z.slice(2))); Object.keys(o.ask.why || {}).forEach(w => { o.ask.why[w] = hy(o.ask.why[w]); }); if(o.ask.opts.length > 2 && !o.ask.keep) o.ask.opts = shufBy(q, o.ask.opts, id); } add0(id, t, tip, o); };
    R.M = {}; ({ story:stepsStory, plain:stepsPlain, draw:stepsDraw, two:stepsTwo, ride:stepsRide, one:stepsOne, strip:stepsStrip, read:stepsRead })[q.kind](add, q, R, set);
  }
  const liveD = o => Object.assign({ dur:900, side:liveCard, sideKey:"live" }, o || {});
  /* the sum for one order: 3 × 4 + 2 × 5 = 22 */
  const sumS = (z, p) => `${nv(z.a)} × ${I_(nv(p[0]))} + ${nv(z.b)} × ${O(nv(p[1]))}`, totS = (z, p) => r6(z.a * p[0] + z.b * p[1]);
  const orders = p => `${PTi(p)}`;

  /* ---------------- tab 1, Sweet: a story. Every order is a point ---------------- */
  function stepsStory(add, q, R, set){
    const { z, iq, p1, p2, mid } = R, tot = p => totS(z, p), sw = [p1[1], p1[0]], big = SG[z.s].big, open = SG[z.s].open; R.M = { T:[[p1, "one"], [p2, "mine"]], latt:"all", edge:"edge", reg:set.what ? "whole" : "rule", bar:true };
    const yes = p => isIn(iq, p), w = (p, sp) => `${yes(p) ? "Yes" : "No"}: ${z.v(tot(p))}`, all3 = r6((z.a + z.b) * (p1[0] + p1[1]));
    add("one", `One ${z.one}, one point`, `${cap(z.x[1])} go across and ${z.y[1]} go up.`, { ask:Object.assign({ q:`${z.can(cnt(p1[0], z.x), cnt(p1[1], z.y))}`, ms:1700 }, optsL([[w(p1), `Yes: ${EQ0(`${sumS(z, p1)} = ${nv(tot(p1))}`)}, and ${z.ok}. That is the point ${PTi(p1)}.`], [`${yes(p1) ? "Yes" : "No"}: ${z.v(tot(sw))}`, `That is ${cnt(sw[0], z.x)} and ${cnt(sw[1], z.y)}.`], [`${SG[z.s].big ? "Yes" : "No"}: ${z.v(all3)}`, `Work out the ${z.x[1]} and the ${z.y[1]} separately, then add.`]])), w:[{ h:EQ0(`${sumS(z, p1)} = ${nv(tot(p1))}`), gate:"one" }, { h:tstH(iq, p1), gate:"one" }] });
    add("mine", "Test some more", `Click any place on the grid. ✓ means ${z.ok}. ✗ means ${z.no}.`, { side:mineCard, sideKey:"mine", w:[{ h:EQ0(`${sumS(z, p2)} = ${nv(tot(p2))}`) }, { h:tstH(iq, p2) }] });
    if(set.pred) add("pred", "What do you think?", `We will test every ${z.one}.`, { ask:{ q:`What will all the ✓ points look like together?`, hold:true, ok:"a", opts:[["a", "", miniS(z, "line")], ["b", "", miniS(z, "box")], ["c", "", miniS(z, "arc")]] } });
    add("all", `Test every ${z.one}`, `Green: ${z.ok}. Crosses: ${z.no}.`, { dur:3800, lin:.05, say:() => `Every whole number of ${z.x[1]} and ${z.y[1]}${doneS("all") && set.pred && S.votes.pred != null && G.wide ? `<br><small>${S.votes.pred === "a" ? "The edge is straight. You said so." : "The edge is straight. Is that what you said?"}</small>` : ""}` });
    add("edge", "Look at the edge", open ? `These points are ✗, but they are right beside the ✓ points.` : `These points are ✓, but only just.`, { ring:true, ask:Object.assign({ q:`What is the same about the points with rings?`, ms:1700 }, optsL([[`The ${z.whatN} is exactly ${z.v(z.T)}`, `Yes: ${EQ0(`${sumS(z, mid)} = ${nv(z.T)}`)}, and it is the same for all of them. They are on a straight line.`], [`They all have the same number of ${z.x[1]}`, `Look across: one of them has ${cnt(R.E[0][0], z.x)} and another has ${cnt(R.E[1][0], z.x)}.`], [`The ${z.whatN} is as small as it can be`, `Work one out: ${EQ0(`${sumS(z, mid)} = ${nv(z.T)}`)}. The smallest is at (0, 0).`]])), w:[{ h:`Edge: ${edgeH(iq)}`, gate:"edge" }] });
    const bad = (s, h) => [iqH(IQ(z.a, z.b, z.T, s)), h];
    add("rule", "Write it as an inequality", `${cap(z.lim)}.`, { ask:Object.assign({ q:`${LV("x")} ${z.x[1]} and ${LV("y")} ${z.y[1]}: which one says that ${z.lim}?` }, optsL([[iqH(iq), `Yes. ${cap(SG[z.s].w)} ${nv(z.T)}: ${open ? `exactly ${nv(z.T)} is <b>not</b> in it` : `exactly ${nv(z.T)} is in it too`}.`], bad({ "<":"≤", "≤":"<", ">":"≥", "≥":">" }[z.s], open ? `That lets in exactly ${nv(z.T)}. Is that ${SG[z.s].w} ${nv(z.T)}?` : `That leaves out exactly ${nv(z.T)}. Is ${nv(z.T)} allowed?`), bad(SG[z.s].turn, `That is ${SG[SG[z.s].turn].w} ${nv(z.T)}. Try ${orders(p1)}.`), [iqH(IQ(z.b, z.a, z.T, z.s)), `That has the ${nv(z.a)} and the ${nv(z.b)} the wrong way round. It is ${z.each[0]}.`]], 4)), w:[{ h:iqH(iq), ans:true, gate:"rule" }] });
    if(set.what){
      const h = z.half; add("whole", "Between the points", `The shading is every place that makes ${iqH(iq)} true.`, { ask:Object.assign({ q:`${PTi(h)} is on the ✓ side of the edge. Is it a real ${z.one}?`, ms:1500 }, optsL([[`No: you can’t have ${nv(h[0])} ${z.x[1]}`, `Yes, that is right: the numbers fit, but the story doesn’t. In this story, only whole numbers count.`], [`Yes: ${EQ0(`${nv(tot(h))} ${sgH(z.s)} ${nv(z.T)}`)}`, `${EQ0(`${nv(z.a)} × ${nv(h[0])} + ${nv(z.b)} × ${nv(h[1])} = ${nv(tot(h))}`)}, so that is true. But could you have ${nv(h[0])} ${z.x[1]}?`], [`No: ${z.v(tot(h))} is ${big ? "not enough" : "too much"}`, `${EQ0(`${nv(tot(h))} ${sgH(z.s)} ${nv(z.T)}`)} is true. Think about the story.`]])), w:[SENT(`Shade the side where it is true. In this story, only the whole-number points count, and ${EQ0(`${x_} ≥ 0`)} and ${EQ0(`${y_} ≥ 0`)}.`, { gate:"whole" })] });
      add("far", "Why one side?", `Here is the ${z.whatN} for every ${z.one}.`, { ask:Object.assign({ q:`Could there be a ✓ point somewhere on the ✗ side?`, ms:1800 }, optsL([[`No: over there it is always ${big ? "less" : "more"}${open ? ", or the same" : ""}`, `Yes, that is right. ${nv(z.T)} is only on the edge. The numbers ${big ? "get smaller" : "get bigger"} all the way out from it.`], ["Yes, a long way from the edge", `The numbers keep ${big ? "going down" : "going up"} as you go away from the edge.`], ["Yes, if you test enough points", `Every point has been tested. The numbers on that side are all ${big ? "less" : "more"} than ${nv(z.T)}.`]])), w:[SENT(`One side is less than ${nv(z.T)}, the other side is more, and the edge is exactly ${nv(z.T)}.`, { gate:"far" })] });
    }
    add("live", "Explore", `Click to test a point. Change the total, or the words.`, liveD());
  }

  /* ---------------- tab 1: test points on the whole plane ---------------- */
  function stepsPlain(add, q, R, set){
    const { iq, p1, p2, pon } = R, open = SG[iq.s].open, yf = iq.f === "y", H = iqH(iq), sw = [p1[1], p1[0]], v = p => two_(iq, p), wr = q.was ? ` (${q.was})` : ""; R.M = { T:[[p1, "one"], [p2, "mine"], [pon, "on"]], latt:"all", edge:"edge", style:"fill", reg:"fill" };
    const t1 = isIn(iq, p1), c = p => cmpH(iq, p), s1 = v(sw), off = r6(v(p1)[yf ? 1 : 0]);
    const say1 = yf ? `${EQ0(`${ptSum(iq, p1)} = ${nv(v(p1)[1])}`)}, and ${c(p1)} is true` : `${EQ0(`${ptSum(iq, p1)} = ${nv(v(p1)[0])}`)}, and ${c(p1)} is true`;
    add("one", "Put a point in", yf ? `Put ${x_} into the right side. Compare it with ${y_}.` : `Put in ${EQ0(`${x_} = ${I_(nv(p1[0]))}`)} and ${EQ0(`${y_} = ${O(nv(p1[1]))}`)}.`, { ask:Object.assign({ q:`Does ${PTi(p1)} make ${H} true?`, ms:1000 }, optsL([[`Yes: ${c(p1)}`, `Yes: ${say1}. The point <b>satisfies</b> the inequality.`], [`No: ${c(p1)} is not true`, `Read it again: is ${nv(v(p1)[0])} ${SG[iq.s].w} ${nv(v(p1)[1])}?`]].concat(iq.a && iq.b ? [[`${isIn(iq, sw) ? "Yes" : "No"}: ${c(sw)}${isIn(iq, sw) ? "" : " is not true"}`, `That puts ${nv(p1[0])} in for ${y_}. In ${PTi(p1)}, ${x_} is ${I_(nv(p1[0]))} and ${y_} is ${O(nv(p1[1]))}.`]] : []))), w:workQ(iq, p1).map(h => ({ h, gate:"one" })) });
    add("mine", "Test some more", `Click any place on the plane.`, { side:mineCard, sideKey:"mine", w:workQ(iq, p2).map(h => ({ h })) });
    add("on", "Right on the edge?", `At ${PTi(pon)}, the two sides are equal.`, { ask:Object.assign({ q:`Does ${PTi(pon)} make ${H} true?`, ms:900 }, optsL([[open ? `No: ${c(pon)} is not true` : `Yes: ${c(pon)} is true`, open ? `Yes, that is right: ${nv(v(pon)[1])} is not ${SG[iq.s].w} itself.` : `Yes: ${iq.s} means ${SG[iq.s].w}, so equal is allowed.`], [open ? `Yes: ${c(pon)} is true` : `No: ${c(pon)} is not true`, open ? `Is ${nv(v(pon)[0])} ${SG[iq.s].w} ${nv(v(pon)[1])}? They are equal.` : `${iq.s} means ${SG[iq.s].w}. Is equal allowed?`], ["You can’t tell", `Put it in: ${workQ(iq, pon)[0].replace(/ <b class="tk.*/, "")}. Then read the sign.`]])), w:workQ(iq, pon).map(h => ({ h, gate:"on" })) });
    if(set.pred) add("pred", "What do you think?", "We will test every whole-number point you can see.", { ask:{ q:`What will all the ✓ points look like together?`, hold:true, ok:"a", opts:[["a", "", miniP([iq], R.W)], ["b", "", miniP([Object.assign({}, iq, { s:SG[iq.s].turn })], R.W)], ["c", "", miniP([iq], R.W, "line")], ["d", "", miniP([iq], R.W, "blob")]] } });
    add("all", "Test every point", "Green: true. Crosses: not true.", { dur:3800, lin:.05, say:() => `Every whole-number point, tested${doneS("all") && set.pred && S.votes.pred != null && G.wide ? `<br><small>${S.votes.pred === "a" ? "One side is true. You said so." : "One whole side is true. Is that what you said?"}</small>` : ""}` });
    /* the first line of ✓ points looks like the edge, but there are more points in between */
    const gen = !yf && iq.a && iq.b, st = gen ? gcd(Math.abs(iq.a), Math.abs(iq.b)) || 1 : 1, near = Object.assign({}, iq, { c:r6(iq.c + (SG[iq.s].big ? st : -st) * (open ? 1 : -1)) }), np = nearP(iq, open), sl = slipE(iq).filter(e => !R.E.every(p => onQ(e, p))), e1 = sl[0], bp = R.E.find(p => !onQ(e1, p));
    add("edge", "Where is the edge?", "Think about the points between the whole numbers as well.", { ask:Object.assign({ q:"Which line is the edge of the ✓ points?", ms:1500 }, optsL([[edgeH(iq), `Yes: on this line the two sides are equal. That is where true changes to not true.`], [edgeH(near), `Look between the dots. ${np ? `Try ${PTi(np)}: ${tstH(iq, np)}.` : ""} ${open ? "It is true, and it is closer" : "It is not true, but that line says it should be"}.`], [edgeH(e1), `${PTi(bp)} is on the edge. ${whyOff(e1, bp)}`]])), w:[{ h:`Edge: ${edgeH(iq)}`, gate:"edge" }] });
    add("fill", "Shade the side that is true", open ? `The edge is dashed, because points on it are <b>not</b> in the region.` : `The edge is solid, because points on it are in the region too.`, { dur:2000, say:`${H}<br><small>Every point in the shading makes it true</small>`, w:[{ h:H + wr, ans:true }, SENT(open ? "A dashed edge is not included." : "A solid edge is included.")] });
    if(set.what) (yf ? addCols : addWhy)(add, R, "far");
    add("live", "Explore", "Drag the edge. Click to test a point.", liveD());
  }
  /* a point between the whole numbers that is nearer the edge than any dot: true (or not true) all the same */
  function nearP(q, open){ const B = twoOn(q)[0], C = []; for(const x of [B[0], B[0] + 1, B[0] - 1, 1, 2, 0]) for(const h of [.5, -.5, .25, -.25]) { if(q.b){ const y = (q.c - q.a * x) / q.b; if(isInt(y)) C.push([x, r6(y + h)]); } } for(let x = -4; x <= 6; x++) for(let y = -6; y <= 6; y += .25) if(!isInt(y)) C.push([x, y]); return C.find(p => isIn(q, p) === open && Math.abs(lhs(q, p) - q.c) < Math.max(1, gcd(Math.round(Math.abs(q.a * 10)), Math.round(Math.abs(q.b * 10))) / 10) - 1e-9); }
  /* lines that a slip would give */
  function slipE(q){ const E = (a, b, c) => Object.assign(IQ(z0q(a), z0q(b), z0q(c), q.s), { f:"gen" }); if(q.f === "y"){ const m = -q.a, k = q.c; return [YQ(k, m, q.s), YQ(-m, k, q.s), YQ(m, -k, q.s), YQ(m, k + 1, q.s)].filter(e => e.a || e.c).filter(e => !sameL(lineQ(e), lineQ(q))); } if(!q.b) return [E(0, 1, q.c / q.a), E(1, 0, -q.c / q.a), E(1, 0, q.c / q.a + 1)].filter(e => !sameL(lineQ(e), lineQ(q))); if(!q.a) return [E(1, 0, q.c / q.b), E(0, 1, -q.c / q.b), E(0, 1, q.c / q.b + 1)].filter(e => !sameL(lineQ(e), lineQ(q))); return [E(q.b, q.a, q.c), E(q.a, -q.b, q.c), E(q.a, q.b, -q.c), E(q.a, q.b, q.c + 1)].filter(e => !sameL(lineQ(e), lineQ(q))); }
  /* why a point is not on a line */
  const whyOff = (e, p) => { if(e.f !== "y" && !(e.a && e.b)) return `But ${e.a ? x_ : y_} is ${nv(e.a ? p[0] : p[1])} there, not ${nv(e.a ? e.c / e.a : e.c / e.b)}.`; const [l, r] = two_(e, p); return e.f === "y" ? `But ${bareSum(e) || Math.abs(e.a) === 1 && !e.c ? "" : `${EQ0(`${ptSum(e, p)} = ${nv(r)}`)}, so `}that line is at ${nv(r)} there, not at ${nv(l)}.` : `But ${EQ0(`${ptSum(e, p)} = ${nv(l)}`)}, not ${nv(e.c)}.`; };
  /* one tested point is enough: the values only pass through c on the edge */
  function addWhy(add, R, id){
    const { iq } = R, D = iq.f === "y" ? IQ(iq.a, iq.b, iq.c, iq.s) : iq, big = SG[iq.s].big, c = nv(D.c), L = EQ0(linH(D.a, D.b));
    add(id, "Why one side?", `Here is ${L} at each point.`, { vals:D, ask:Object.assign({ q:`Could a point on the other side make it true as well?`, ms:1800 }, optsL([[`No: over there ${L} is always ${big ? "less" : "more"} than ${c}`, `Yes, that is right. It is only ${c} on the edge, so you can’t get to the true side without crossing the edge.`], ["Yes, a long way from the edge", `Look at the numbers. They keep going ${big ? "down" : "up"} as you go away from the edge.`], ["You would have to test them all", `Look at the pattern: ${c} on the edge, then ${big ? "smaller and smaller" : "bigger and bigger"}.`]])), w:[SENT(`${L} is ${c} on the edge, less on one side and more on the other. So one test point is enough.`, { gate:id })] });
  }

  /* y on its own: at each x, a smaller y is straight below the edge, so here the sign does tell you the side */
  function addCols(add, R, id){
    const { iq } = R, big = SG[iq.s].big, w = big ? "above" : "below", s = sgH(iq.s), ex = IQ(1, -1, big ? -2 : 2, iq.s);
    add(id, `Does ${s} mean ${w}?`, `Look straight ${big ? "up" : "down"} from the edge.`, { cols:true, ask:Object.assign({ q:`The sign is ${s}, and the shading is ${w} the edge. Does ${s} always mean ${w}?`, ms:1500 }, optsL([[`Yes, when ${y_} is on its own`, `Yes: at each ${x_}, the edge gives one height. The ${big ? "bigger" : "smaller"} ${y_}-values are straight ${w} it.`], ["Yes, for every inequality", `Try (0, 0) in ${iqH(ex)}: ${tstH(ex, [0, 0])}. That side is ${big ? "below" : "above"} its edge.`], ["No, it was just luck", `It isn’t luck. At each ${x_}, ${y_} is ${big ? "more" : "less"} than the height of the edge.`]])), w:[SENT(`When ${y_} is on its own, &lt; and ≤ are below the edge, and &gt; and ≥ are above it. If not, test a point.`, { gate:id })] });
  }

  /* ---------------- tab 2: draw it ---------------- */
  const pairH = P => `${PTi(P[0])} and ${PTi(P[1])}`;
  function edgeAsk(R){
    const { iq, E } = R, [A, B] = E, yf = iq.f === "y", m = r6(-iq.a / (iq.b || 1)), k = iq.c, wr = [];
    const chk = P => { const p = P.find(z => !onQ(iq, z)); return p ? `Check ${PTi(p)}: ${whyOff(iq, p).replace(/^But /, "")}` : null; }, put = (P, w) => { const c = chk(P); if(c && !eqP(P[0], P[1])) wr.push([pairH(P), `${w} ${c}`]); };
    if(!iq.a || !iq.b){ const u = !iq.b; put(E.map(p => [p[1], p[0]]), u ? `${x_} is the number across.` : `${y_} is the number up.`); put(E.map(p => u ? [-p[0], p[1]] : [p[0], -p[1]]), "Look at the sign."); }
    else if(yf){ if(k !== m) put([[0, m], [1, r6(m + k)]], `It starts at ${nv(k)}, and ${nv(m)} is the step.`); put([[k, 0], [B[1], B[0]]], `The first number goes across.`); put([[0, -k], [B[0], r6(-k + m * B[0])]], "Look at the sign."); put([[0, k], [B[0], r6(k - m * B[0])]], "Look at the sign of the step."); }
    else if(iq.c && eqP(A, [r6(iq.c / iq.a), 0])){ if(Math.abs(iq.a) !== Math.abs(iq.b)) put([[B[1], 0], [0, A[0]]], `That is the other way round.`); put([[iq.a, 0], [0, iq.b]], `Those are the numbers in front of ${x_} and ${y_}.`); put([A, [0, -B[1]]], "Look at the sign."); put([[iq.c, 0], [0, iq.c]], `When ${y_} is 0, ${x_} has a number in front of it.`); put([A.map(v => v + 1), B], "One of them is right."); }
    else { put(E.map(p => [p[1], p[0]]), "The first number goes across."); put(E.map(p => [p[0], -p[1]]), "Look at the sign."); put([[iq.a, iq.b], [0, 0]], `Those are the numbers in front of ${x_} and ${y_}.`); }
    const g = p => bareSum(iq) || !iq.a || !iq.b ? "" : iq.f === "y" ? EQ0(`${ptSum(iq, p)} = ${nv(two_(iq, p)[1])}`) : EQ0(`${ptSum(iq, p)} = ${nv(iq.c)}`);
    return Object.assign({ q:`Which two points are on the edge, ${edgeH(iq)}?`, ms:1600 }, optsL([[pairH(E), `Yes: ${g(A) ? `${g(A)}, and ${g(B)}` : `${iq.b ? y_ : x_} is ${nv(iq.b ? A[1] : A[0])} at both of them`}.`]].concat(wr)));
  }
  const takeA = q => `${q.a > 0 ? "Take" : "Add"} ${EQ0(linH(Math.abs(q.a), 0))} ${q.a > 0 ? "from" : "to"} both sides.`;
  function stepsDraw(add, q, R, set){
    const { iq, E, tp, p1, p2 } = R, s = iq.s, open = SG[s].open, H = iqH(iq), T0 = isIn(iq, tp), e0 = E[0], up = iq.b ? SG[s].big === iq.b > 0 : null; R.M = { edge:"line", style:"style", reg:"side", T:[[tp, "side"], [p1, "chk"], [p2, "chk"]], E:true };
    if(set.pred && iq.b) add("pred", "What do you think?", "Just from the way it looks.", { ask:{ q:`Will the shading for ${H} be above the edge or below it?`, hold:true, ok:up ? "a" : "b", keep:true, opts:[["a", "Above the edge"], ["b", "Below the edge"], ["c", "I need to test a point"]] } });
    add("line", "Find the edge", `Change ${sgH(s)} to =. ${iq.f === "y" ? `Start at ${nv(iq.c)}, then use the step.` : iq.a && iq.b && iq.c ? `Try ${EQ0(`${x_} = 0`)}, then ${EQ0(`${y_} = 0`)}.` : iq.a && iq.b ? "Find any two points." : ""}`, { ask:edgeAsk(R), w:[{ h:`Edge: ${edgeH(iq)}`, gate:"line" }, { h:pairH(E), gate:"line" }] });
    const c0 = cmpH(iq, e0); add("style", "Solid or dashed?", `Is a point on the edge in the region? Test ${PTi(e0)}.`, { ask:Object.assign({ q:`${PTi(e0)} is on the edge. Is it in ${H}?`, ms:900 }, optsL(open ? [[`No, so the edge is dashed`, `Yes, that is right: ${c0} is not true. Dashed means “not included”.`], ["No, so the edge is solid", "It isn’t included. Solid means that it <b>is</b> included."], ["Yes, so the edge is solid", `Is ${c0} true? The two numbers are equal.`]] : [["Yes, so the edge is solid", `Yes: ${c0} is true, because ${s} means ${SG[s].w}. Solid means “included”.`], ["Yes, so the edge is dashed", "It is included. Dashed means that it is <b>not</b> included."], ["No, so the edge is dashed", `${c0} is true: ${s} means ${SG[s].w}, so equal is allowed.`]])), w:[{ h:`${tstH(iq, e0)}: ${open ? "dashed" : "solid"}`, gate:"style" }] });
    const ct = cmpH(iq, tp), wP = `the side with ${PTi(tp)}`, oth = "the other side", say = (tr, sd) => `${ct} is ${TR(tr)}: shade ${sd ? wP : oth}`, wk = bareSum(iq) ? "" : `${EQ0(`${ptSum(iq, tp)} = ${nv(iq.f === "y" ? two_(iq, tp)[1] : lhs(iq, tp))}`)}, and `;
    add("side", "Which side?", onQ(iq, [0, 0]) ? `(0, 0) is on the edge, so it can’t choose a side. Test ${PTi(tp)}.` : `Test one point that is not on the edge. ${PTi(tp)} is easy.`, { ask:Object.assign({ q:`Test ${PTi(tp)} in ${H}. Which side do you shade?`, ms:1500 }, optsL([[say(T0, T0), `Yes: ${wk}${ct} is ${TR(T0)}. ${T0 ? "So that whole side is true." : "So that whole side is not true. Shade the other one."}`], [say(T0, !T0), T0 ? `If ${PTi(tp)} makes it true, it must be <b>in</b> the shading.` : `If ${PTi(tp)} makes it not true, it must be <b>outside</b> the shading.`], [say(!T0, !T0), `Look again: is ${nv(two_(iq, tp)[0])} ${SG[s].w} ${nv(two_(iq, tp)[1])}?`]])), w:workQ(iq, tp).map(h => ({ h, gate:"side" })) });
    const vp = set.pred && iq.b ? () => { const v = S.votes.pred; return v == null || !G.wide ? "" : `<br><small>${v === "c" ? "You said you need to test a point. That always works." : v === (up ? "a" : "b") ? "You said that side. Yes." : `You said ${v === "a" ? "above" : "below"}. The test says ${up ? "above" : "below"}.`}</small>`; } : () => "";
    add("chk", "Check two more points", "One in the shading, and one outside it.", { dur:1500, say:() => `${H}${vp()}`, w:[{ h:`${PTi(p1)}: ${tstH(iq, p1)}` }, { h:`${PTi(p2)}: ${tstH(iq, p2)}` }, { h:H + (q.was ? ` (${q.was})` : ""), ans:true }] });
    if(set.what){
      if(iq.b < 0){ const L = EQ0(linH(iq.a, iq.b)), a = [0, 0], b = [0, 1], w = up ? "above" : "below"; add("sign", `Why ${w}?`, `Here is ${L} at each point.`, { vals:iq, ask:Object.assign({ q:`The sign is ${sgH(s)}, but the shading is ${w} the edge. Why?`, ms:1800 }, optsL([[`${y_} is taken away, so going up makes ${L} smaller`, `Yes: at (0, 0) it is ${nv(lhs(iq, a))}, and at (0, 1) it is ${nv(lhs(iq, b))}. So the ${SG[s].big ? "bigger" : "smaller"} numbers are ${w} the edge.`], [`${sgH(s)} always means ${w}`, `Try ${iqH(YQ(1, 0, s))}: that is ${up ? "below" : "above"} its edge. The sign alone doesn’t tell you. Test a point.`], [`${PTi(tp)} was the wrong point to test`, `Any point that is not on the edge works. ${PTi(p1)} gives the same answer.`]])), w:[SENT(`The sign alone doesn’t tell you above or below. Test a point.`, { gate:"sign" })] }); }
      else if(iq.a && iq.b) (iq.f === "y" ? addCols : addWhy)(add, R, "why");
      if(iq.f !== "y" && iq.b && (q.l === "spicy" || q.l === "med" && iq.b !== 1 || q.q && iq.a && iq.b !== 1)){ const Y = asY(iq), m = -Y.a, k = Y.c, b = iq.b, W = [[iqH(YQ(m, k, SG[Y.s].turn)), b < 0 ? `${b === -1 ? `To change ${EQ0(`${MINUS}${y_}`)} to ${y_}, you divide by ${MINUS}1. That` : `Dividing by ${nv(b)}`} turns the sign round.` : `Nothing here turns the sign round: ${Math.abs(b) === 1 ? "nothing negative was divided or multiplied" : `${nv(b)} is positive`}.`], [iqH(YQ(-m, k, Y.s)), `${takeA(iq)} What sign does it have on the right?`], [iqH(YQ(m, -k, Y.s)), `Look at the ${nv(Math.abs(k))}. Try ${EQ0(`${x_} = 0`)}.`]].filter((z, i) => i !== 1 || m).filter((z, i, A) => !(i === A.length - 1 && !k)), st = EQ0(`${linH(0, b)} ${sgH(s)} ${linW(-iq.a, 0, x_, y_, iq.c)}`);
        add("same", `Put ${LV("y")} on its own`, `The same region, written another way.`, { ask:Object.assign({ q:`Which one is the same as ${H}?`, ms:700 }, optsL([[iqH(Y), `Yes: ${st}${b === 1 ? "" : `, then divide by ${nv(b)}`}${b < 0 ? ", and <b>the sign turns round</b>" : ""}.`]].concat(W))), w:[{ h:st, gate:"same" }, { h:iqH(Y), gate:"same" }] }); }
    }
    add("live", "Explore", "Drag the edge. Click to test a point.", liveD());
  }

  /* ---------------- tab 2, Going further: two at once ---------------- */
  function stepsTwo(add, q, R, set){
    const { Q, c, pb, pa, pn } = R, [A, B] = Q, HA = iqH(A), HB = iqH(B), cin = allIn(Q, c); R.M = { T:[[pb, "chk"], [pa, "chk"], [c, "corner"]] };
    add("A", "The first one", `Its edge is ${SG[A.s].open ? "dashed" : "solid"}.`, { dur:1700, say:HA, w:[{ h:HA }] });
    add("B", "The second one", `Its edge is ${SG[B.s].open ? "dashed" : "solid"}.`, { dur:1700, say:`${HA}<br>${HB}`, w:[{ h:HB }] });
    const P = partsOf(R), nm = {}; P.forEach((z, i) => { nm[z.id] = "PQRS"[i]; }); const ids = P.map(z => z.id);
    add("both", "Both at once", "A point must make <b>both</b> of them true. Click a part, or its letter.", { ask:{ q:`Where are both of them true?`, ok:"tt", keep:true, ms:1300, opts:ids.map(id => [id, nm[id]]), why:{ tt:`Yes: both patterns cross there. Test ${PTi(pb)}: ${tstH(A, pb)} and ${tstH(B, pb)}.`, tf:`There, ${HA} is true, but ${HB} is not.`, ft:`There, ${HB} is true, but ${HA} is not.`, ff:"Neither of them is true there." } }, w:[{ h:`${HA} <b>and</b> ${HB}`, ans:true, gate:"both" }] });
    add("chk", "Check with a point", "One in both, and one in only one of them.", { dur:1400, say:`${PTi(pb)} is in both<br>${PTi(pa)} is in only one`, w:[{ h:`${PTi(pb)}: ${tstH(A, pb)} ${tstH(B, pb)}` }, { h:`${PTi(pa)}: ${tstH(A, pa)} ${tstH(B, pa)}` }] });
    const ia = isIn(A, c), ib = isIn(B, c), no = ia ? HB : HA; add("corner", "Is the corner in it?", `The edges meet at ${PTi(c)}. Test it in both.`, { ask:Object.assign({ q:`Is ${PTi(c)} in the region?`, ms:700 }, optsL(cin ? [["Yes: both edges are solid", `Yes: ${cmpH(A, c)} and ${cmpH(B, c)} are both true.`], ["No: it is on an edge", "Both edges are solid, so points on them are included."], ["Only one of them is true there", `Test it: ${tstH(A, c)} and ${tstH(B, c)}.`]] : [[ia || ib ? "No: one edge is dashed" : "No: both edges are dashed", `Yes, that is right: ${tstH(ia ? B : A, c)}. It has to make <b>both</b> true.`], ["Yes: it is where they meet", `Test it: ${tstH(A, c)} and ${tstH(B, c)}.`], ["Yes: one of them is true there", "It has to make <b>both</b> of them true."]])), w:[{ h:`${PTi(c)}: ${tstH(A, c)} ${tstH(B, c)}`, gate:"corner" }] });
    add("live", "Explore", "Choose one of them, then drag its edge. Click to test a point.", liveD());
  }
  /* the parts that two edges cut the plane into: tt both true, tf only the first … each with a place for its letter */
  function partsOf(R){ if(R.parts) return R.parts; const { Q, W, c } = R, D = { tt:[0, 0, 0], tf:[0, 0, 0], ft:[0, 0, 0], ff:[0, 0, 0] }; for(let x = W.x0 + .8; x <= W.x1 - .8; x += .25) for(let y = W.y0 + .8; y <= W.y1 - .8; y += .25){ const p = [x, y], id = (isIn(Q[0], p) ? "t" : "f") + (isIn(Q[1], p) ? "t" : "f"); if(dist(p, c) > 5.2) continue; D[id][0] += x; D[id][1] += y; D[id][2]++; } R.parts = ["tt", "tf", "ft", "ff"].filter(id => D[id][2] > 6).map(id => ({ id, p:[D[id][0] / D[id][2], D[id][1] / D[id][2]] })).sort((a, b) => a.p[0] - b.p[0]); return R.parts; }

  /* ---------------- tab 3, Sweet: a rule about one number. Each dot is a person ---------------- */
  const metr = (z, n) => z.v === "x" ? `${nv(n)} years old` : `${nv(n)} cm tall`, axN = z => z.v === "x" ? "age" : "height", othN = z => z.v === "x" ? "height" : "age";
  function stepsRide(add, q, R, set){
    const { z, iq, who } = R, open = SG[z.s].open, p = [who[1], who[2]], my = z.v === "x" ? p[0] : p[1], ot = z.v === "x" ? p[1] : p[0], T0 = isIn(iq, p), yn = T0 ? "Yes" : "No", not = T0 ? "" : " not", ac = z.v === "x" ? "across" : "up"; R.M = { who:"one", folk:"all", edge:"edge", style:"edge", reg:"rule" };
    add("one", "Each dot is a person", `Across: how old. Up: how tall. ${who[0]} is ${PTi(p)}.`, { ask:Object.assign({ q:`${who[0]} is ${nv(p[0])} years old and ${nv(p[1])} cm tall. Can ${who[0]} ${z.can}?`, ms:800 }, optsL([[`${yn}: ${nv(my)} is${not} ${SG[z.s].w} ${nv(z.k)}`, `${T0 ? "Yes: only" : "Yes, that is right. Only"} the ${axN(z)} matters, and it is ${metr(z, my)}.`], [`${cmpS(ot, z.s, z.k) ? "Yes" : "No"}: ${nv(ot)} is${cmpS(ot, z.s, z.k) ? "" : " not"} ${SG[z.s].w} ${nv(z.k)}`, `${nv(ot)} is the ${othN(z)}. The rule is about ${axN(z)}.`], [`${T0 ? "No" : "Yes"}: ${nv(my)} is${T0 ? " not" : ""} ${SG[z.s].w} ${nv(z.k)}`, `Read it again: ${EQ0(`${nv(my)} ${sgH(z.s)} ${nv(z.k)}`)} is ${TR(T0)}.`]])), w:[{ h:`${who[0]} ${PTi(p)}: ${tstH(iq, p)}`, gate:"one" }] });
    add("all", "Now everyone", `Green can ${z.can}. Grey can’t.`, { dur:2600, lin:.05, say:`Everyone who is<br>${z.rule}` });
    add("matter", "Which number matters?", "Compare two green people.", { ask:Object.assign({ q:`Which number doesn’t matter for this rule?` }, optsL([[`${cap(othN(z))}`, `Yes: the ${othN(z)} can be anything. Only the ${axN(z)} is tested.`], [`${cap(axN(z))}`, `The rule says ${z.rule}. That is the ${axN(z)}.`], ["Both of them matter", `Find two green people with a different ${othN(z)}. The rule never asks for it.`]])), w:[SENT(`Only the ${axN(z)} is tested. The ${othN(z)} can be anything.`, { gate:"matter" })] });
    const L = (v, k) => `${v === "x" ? "An upright" : "A flat"} line at ${nv(k)} ${v === "x" ? "across" : "up"}`, ov = z.v === "x" ? "y" : "x";
    add("edge", "Where is the edge?", `Think of everyone who is exactly ${metr(z, z.k)}.`, { ask:Object.assign({ q:`Where are all the people who are exactly ${metr(z, z.k)}?`, ms:1300 }, optsL([[L(z.v, z.k), `Yes: ${axN(z)} goes ${ac}, so ${EQ0(`${LV(z.v)} = ${nv(z.k)}`)} all along it. ${open ? "They are <b>not</b> in, so it is dashed." : "They are in, so it is solid."}`], [L(ov, z.k), `That is a line of people with the same ${othN(z)}. ${cap(axN(z))} goes ${ac}.`], ["Only at one point", `Their ${othN(z)} can be anything, so there are lots of points.`]])), w:[{ h:`Edge: ${edgeH(iq)}, ${open ? "dashed" : "solid"}`, gate:"edge" }] });
    add("rule", "Write it as an inequality", `${LV("x")} is the age and ${LV("y")} is the height.`, { ask:Object.assign({ q:`Which one says ${z.rule}?`, ms:1200 }, optsL([[iqH(iq), `Yes. ${open ? `Exactly ${nv(z.k)} is not in it.` : `Exactly ${nv(z.k)} is in it too.`} There is no ${LV(ov)}, because ${othN(z)} doesn’t matter.`], [iqH(XQ(ov, z.s, z.k)), `${LV(ov)} is the ${othN(z)}. The rule is about ${axN(z)}.`], [iqH(XQ(z.v, { "<":"≤", "≤":"<", ">":"≥", "≥":">" }[z.s], z.k)), `What about someone who is exactly ${metr(z, z.k)}?`], [iqH(XQ(z.v, SG[z.s].turn, z.k)), `That is ${SG[SG[z.s].turn].w} ${nv(z.k)}.`]], 4)), w:[{ h:iqH(iq), ans:true, gate:"rule" }] });
    add("live", "Explore", "Change the rule. Who is in now?", liveD());
  }

  /* ---------------- tab 3: x > 2 on a number line, then on the plane ---------------- */
  /* how it is written: 3 > y, 2x > 6, x + 1 ≤ 4, 4 − y ≥ 1 */
  function oneH(v, s, k, w){ const V = LV(v); if(!w) return iqH(XQ(v, s, k)); const [t, n] = w; if(t === "own") return n; const f = n < 0 ? SG[s].turn : s; return EQ0(t === "rev" ? `${nv(k)} ${sgH(SG[s].turn)} ${V}` : t === "mul" ? `${n === -1 ? MINUS : nv(n)}${V} ${sgH(f)} ${nv(r6(n * k))}` : t === "add" ? `${V} ${n < 0 ? MINUS : "+"} ${nv(Math.abs(n))} ${sgH(s)} ${nv(r6(k + n))}` : `${nv(n)} ${MINUS} ${V} ${sgH(SG[s].turn)} ${nv(r6(n - k))}`); }
  function tidyAsk(v, s, k, w){
    const [t, n] = w, T = SG[s].turn, X = (s2, k2) => iqH(XQ(v, s2, k2)), V = LV(v), H = oneH(v, s, k, w), L = t === "rev" ? [[X(s, k), `Yes: ${nv(k)} is ${SG[T].w} ${V}, so ${V} is ${SG[s].w} ${nv(k)}.`], [X(T, k), `Try ${EQ0(`${V} = ${nv(k + (SG[s].big ? 1 : -1))}`)} in ${H}. It is true, but it isn’t true in this one.`], [X(SG[s].not, k), `Try ${EQ0(`${V} = ${nv(k)}`)} in both.`]]
      : t === "mul" ? [[X(s, k), n < 0 ? `Yes: dividing by ${nv(n)} <b>turns the sign round</b>. Check ${EQ0(`${V} = ${nv(k + (SG[s].big ? 1 : -1))}`)}: ${EQ0(`${nv(n)} × ${nb(k + (SG[s].big ? 1 : -1))} = ${nv(n * (k + (SG[s].big ? 1 : -1)))}`)}, which is true.` : `Yes: divide both sides by ${nv(n)}.`], [X(T, k), n < 0 ? `Try ${EQ0(`${V} = ${nv(k + (SG[s].big ? -1 : 1))}`)}: ${EQ0(`${nv(n)} × ${nb(k + (SG[s].big ? -1 : 1))} = ${nv(n * (k + (SG[s].big ? -1 : 1)))}`)}. Is ${H} true?` : `Dividing by a positive number doesn’t turn the sign round.`], [X(s, r6(n * k - n)), `${nv(n)}${V} means ${nv(n)} <b>times</b> ${V}. Undo it by dividing.`], [X(s, -k), "Look at the sign of the number."]]
      : t === "add" ? [[X(s, k), `Yes: take ${nv(Math.abs(n))} ${n > 0 ? "from" : "back on to"} both sides.`.replace("take 1 back on to", "add 1 to")], [X(s, r6(k + 2 * n)), `Undo the ${n > 0 ? "+" : MINUS} ${nv(Math.abs(n))}. Try ${EQ0(`${V} = ${nv(r6(k + 2 * n))}`)}.`], [X(T, k), "Adding or taking away doesn’t turn the sign round."]]
      : [[X(s, k), `Yes: ${V} can’t be ${SG[SG[s].not].w} ${nv(k)}. Check ${EQ0(`${V} = ${nv(k + (SG[s].big ? 1 : -1))}`)}: ${EQ0(`${nv(n)} ${MINUS} ${nb(k + (SG[s].big ? 1 : -1))} = ${nv(n - k - (SG[s].big ? 1 : -1))}`)}, which is true.`], [X(T, k), `Try ${EQ0(`${V} = ${nv(k + (SG[s].big ? -1 : 1))}`)}: ${EQ0(`${nv(n)} ${MINUS} ${nb(k + (SG[s].big ? -1 : 1))} = ${nv(n - k + (SG[s].big ? 1 : -1))}`)}. Is ${H} true?`], [X(s, r6(n + n - k)), "Try a number in the first inequality."]];
    return Object.assign({ q:`Which one is the same as ${H}?` }, optsL(L));
  }
  const setT = (v, k, s) => s === "between" ? "" : "", dirV = (v, s) => v === "x" ? (SG[s].big ? "to the right" : "to the left") : (SG[s].big ? "above" : "below");
  function growSteps(add, q, R, set, H){
    const { v, Q, iq, W } = R, two = Q.length > 1, ov = v === "x" ? "y" : "x", k = iq.c, V = LV(v), OV = LV(ov);
    if(set.pred) add("pred", "Now on the plane", `Every point has an ${LV("x")} <b>and</b> a ${LV("y")}.`, { ask:{ q:`Where are all the points with ${H}?`, hold:true, ok:"a", opts:[["a", "", miniP(Q, W)], ["b", "", miniP(Q.map(z => XQ(ov, z.s, z.c)), W)], ["c", "", miniP(Q, W, "ray")]] } });
    const inn = goodP(two ? Q[0] : iq, W, true, {}), P = (a, b) => v === "x" ? [a, b] : [b, a], kin = two ? r6((Q[0].c + Q[1].c) / 2) : k + (SG[iq.s].big ? 2 : -2), ki = two ? (isInt(kin) ? kin : Math.ceil(kin)) : kin, out = two ? Q[1].c + 1 : k + (SG[iq.s].big ? -1 : 1), far = SG[iq.s].big ? -(Math.abs(ki) > 3 ? 2 : 4) : 4, a1 = P(ki, far), a2 = P(out, ki === out ? 5 : clamp(ki, -5, 5)), eO = two ? (SG[Q[0].s].open ? Q[0].c : SG[Q[1].s].open ? Q[1].c : null) : SG[iq.s].open ? k : null, a3 = eO != null ? P(eO, 3) : P(two ? Q[0].c - 1 : k + (SG[iq.s].big ? -2 : 2), 3);
    R.T3 = [a1, a2, a3]; const val = p => v === "x" ? p[0] : p[1], bad = p => { const f = Q.find(z => !isIn(z, p)); return EQ0(`${v === "x" ? I_(nv(val(p))) : O(nv(val(p)))} ${sgH(f.s)} ${nv(f.c)}`); };
    add("pt", "A point on the plane", `Look only at its ${v === "x" ? `${LV("x")}, the first number` : `${LV("y")}, the second number`}.`, { ask:Object.assign({ q:`Which point makes ${H} true?`, ms:800 }, optsL([[PTi(a1), `Yes: its ${V} is ${nv(val(a1))}. Its ${OV} is ${nv(v === "x" ? a1[1] : a1[0])}, and that doesn’t matter.`], [PTi(a2), `Its ${V} is ${nv(val(a2))}, and ${bad(a2)} is not true.`], [PTi(a3), `Its ${V} is ${nv(val(a3))}, and ${bad(a3)} is not true.`]])), w:[{ h:`${PTi(a1)}: ${two ? EQ0(betwH(R, nv(val(a1)))) + ' <b class="tkY">✓</b>' : tstH(iq, a1)}`, gate:"pt" }] });
    add("grow", `${OV} can be anything`, `Each point of the number line goes ${v === "x" ? "up and down" : "left and right"} as far as you like.`, { dur:2600, say:() => `${H}<br><small>${two ? (v === "x" ? "A strip, up and down for ever" : "A strip, left and right for ever") : `Everything ${dirV(v, iq.s)}`}${doneS("grow") && set.pred && S.votes.pred != null && G.wide ? (S.votes.pred === "a" ? ". You said so." : ". Is that what you said?") : ""}</small>`, w:[SENT(`There is no ${OV} in it, so ${OV} can be anything.`, { end:true })] });
  }
  const betwH = (R, m) => `${nv(R.Q[0].c)} ${sgH(SG[R.Q[0].s].turn)} ${m} ${sgH(R.Q[1].s)} ${nv(R.Q[1].c)}`;
  function stepsOne(add, q, R, set){
    const { v, iq, w } = R, s = iq.s, k = iq.c, open = SG[s].open, H = iqH(iq), ov = v === "x" ? "y" : "x", V = LV(v); R.M = { nl:"nl", plane:set.pred ? "pred" : "pt", reg:"grow", edge:"edge", style:"edge", T:[] };
    if(w) add("tidy", `Put ${V} on its own`, w[0] === "rev" ? "Read it from the letter." : w[0] === "own" ? "Do the same to both sides." : "Do the same to both sides. Does the sign turn round?", { ask:w[0] === "own" ? ownTidy(v, s, k, w) : tidyAsk(v, s, k, w), w:[{ h:oneH(v, s, k, w), until:null }, { h:H, gate:"tidy" }] });
    const o = s2 => miniN(v, [[s2, k]]), alt = { "<":"≤", "≤":"<", ">":"≥", "≥":">" }[s];
    add("nl", "On a number line first", v === "y" ? `A number line can stand up, like the ${EQ0(`${LV("y")}`)}-axis.`.replace(/<span class="nw eqn">(.*?)<\/span>-axis/, "y-axis") : "An open circle, or a filled one?", { ask:Object.assign({ q:`Which one is ${H}?`, ms:1100 }, optsL([["", `Yes: ${open ? `the circle is open, because ${nv(k)} is not in it` : `the circle is filled, because ${nv(k)} is in it`}.`, o(s)], ["", open ? `The filled circle says that ${nv(k)} is in it. Is ${EQ0(`${nv(k)} ${sgH(s)} ${nv(k)}`)} true?` : `The open circle leaves out ${nv(k)}. Is ${EQ0(`${nv(k)} ${sgH(s)} ${nv(k)}`)} true?`, o(alt)], ["", `That is every number ${SG[SG[s].turn].w} ${nv(k)}.`, o(SG[s].turn)]])), w:w ? [] : [{ h:H }] });
    growSteps(add, q, R, set, H);
    const ln = (u, n, d) => `${EQ0(`${LV(u)} = ${nv(n)}`)}, ${d ? "dashed" : "solid"}`;
    add("edge", "The edge", `The circle on the number line becomes a line on the plane.`, { ask:Object.assign({ q:"Which line is the edge?", ms:1200 }, optsL([[ln(v, k, open), `Yes: ${V} is ${nv(k)} all along it. ${open ? "The circle was open, so the line is dashed." : "The circle was filled, so the line is solid."}`], [ln(ov, k, open), `On that line it is ${LV(ov)} that is always ${nv(k)}.`], [ln(v, k, !open), open ? `Solid would let in points where ${V} is exactly ${nv(k)}.` : `Dashed would leave out points where ${V} is exactly ${nv(k)}.`]])), w:[{ h:`Edge: ${ln(v, k, open)}`, gate:"edge" }, { h:H, ans:true, gate:"edge" }] });
    if(set.what) add("oth", `And ${EQ0(`${LV(ov)} ${sgH(s)} ${nv(k)}`)}?`, `Now it is ${LV(ov)} that is tested.`, { oth:XQ(ov, s, k), ask:Object.assign({ q:`Which one is ${iqH(XQ(ov, s, k))}?`, ms:1300 }, optsL([["", `Yes: its edge is ${EQ0(`${LV(ov)} = ${nv(k)}`)}, ${ov === "x" ? "straight up and down" : "flat"}.`, miniP([XQ(ov, s, k)], R.W)], ["", `That is ${H}.`, miniP([iq], R.W)], ["", `Test a point in the shading. Is its ${LV(ov)} ${SG[s].w} ${nv(k)}?`, miniP([XQ(ov, SG[s].turn, k)], R.W)]])), w:[{ h:`${iqH(XQ(v, s, k))}: ${v === "x" ? "upright" : "flat"} edge`, gate:"oth" }, { h:`${iqH(XQ(ov, s, k))}: ${ov === "x" ? "upright" : "flat"} edge`, gate:"oth" }] });
    add("live", "Explore", "Drag the edge. Click to test a point.", liveD());
  }
  function ownTidy(v, s, k, w){ return Object.assign({ q:`Which one is the same as ${w[1]}?` }, optsL([[iqH(XQ(v, s, k)), "Yes: that is the same set of numbers."], [iqH(XQ(v, SG[s].turn, k)), `Try ${EQ0(`${LV(v)} = ${nv(k + (SG[s].big ? 1 : -1))}`)} in the first one.`], [iqH(XQ(v, s, r6(k + (SG[s].big ? 1 : -1)))), `Try a number close to ${nv(k)}.`]])); }
  function stepsStrip(add, q, R, set){
    const { v, Q } = R, [lo, hi] = Q.map(z => z.c), l1 = !SG[Q[0].s].open, h1 = !SG[Q[1].s].open, V = LV(v), H = EQ0(betwH(R, V)), lst = (a, b) => { const L = []; for(let i = a; i <= b; i++) L.push(nv(i)); return listAnd(L); }, a = l1 ? lo : lo + 1, b = h1 ? hi : hi - 1; R.M = { nl:"nl", plane:set.pred ? "pred" : "pt", reg:"grow", edge:"edges", style:"edges", T:[] };
    add("read", "Two signs at once", `${V} is between ${nv(lo)} and ${nv(hi)}.`, { ask:Object.assign({ q:`Which whole numbers make ${H} true?` }, optsL([[lst(a, b), `Yes: ${nv(lo)} is ${l1 ? "in" : "out"}, and ${nv(hi)} is ${h1 ? "in" : "out"}.`]].concat([[lo, hi], [lo + 1, hi - 1], [lo, hi - 1], [lo + 1, hi]].filter(([c, d]) => c !== a || d !== b).map(([c, d]) => [lst(c, d), `Test ${c !== a ? nv(lo) : nv(hi)}: is it ${c !== a ? `${EQ0(`${nv(lo)} ${sgH(SG[Q[0].s].turn)} ${nv(lo)}`)}` : `${EQ0(`${nv(hi)} ${sgH(Q[1].s)} ${nv(hi)}`)}`}?`.replace(": is it", ": is").replace(/\?$/, " true?")])))), w:[{ h:H }] });
    const m = (p, r) => miniN(v, [[p ? "≥" : ">", lo], [r ? "≤" : "<", hi]]); add("nl", "On a number line", v === "y" ? "A number line can stand up." : "Which circles are filled?", { ask:Object.assign({ q:`Which one is ${H}?`, ms:1100 }, optsL([["", `Yes: ${nv(lo)} is ${l1 ? "in, so it is filled" : "out, so it is open"}, and ${nv(hi)} is ${h1 ? "in, so it is filled" : "out, so it is open"}.`, m(l1, h1)]].concat([[!l1, !h1], [l1, !h1], [!l1, h1]].map(([p, r]) => ["", `Look at the sign beside ${p !== l1 ? nv(lo) : nv(hi)}.`, m(p, r)])))) });
    growSteps(add, q, R, set, H);
    const nmE = [`${EQ0(`${V} = ${nv(lo)}`)}`, `${EQ0(`${V} = ${nv(hi)}`)}`], how = (p, r) => p && r ? "Both are solid" : !p && !r ? "Both are dashed" : `Only ${p ? nmE[0] : nmE[1]} is solid`;
    add("edges", "Two edges", "Look at the two circles.", { ask:Object.assign({ q:"Are the edges solid or dashed?", ms:1200 }, optsL([[how(l1, h1), `Yes: ${l1 ? "≤" : "&lt;"} beside ${nv(lo)}, and ${h1 ? "≤" : "&lt;"} beside ${nv(hi)}.`]].concat([[!l1, !h1], [true, true], [false, false], [l1, !h1]].filter(([p, r]) => p !== l1 || r !== h1).map(([p, r]) => [how(p, r), `Look at the sign beside ${p !== l1 ? nv(lo) : nv(hi)}: ${p !== l1 ? (l1 ? "≤ lets it in" : "&lt; leaves it out") : h1 ? "≤ lets it in" : "&lt; leaves it out"}.`])))), w:[{ h:H, ans:true, gate:"edges" }, { h:`${nmE[0]} ${l1 ? "solid" : "dashed"}, ${nmE[1]} ${h1 ? "solid" : "dashed"}`, gate:"edges" }] });
    add("live", "Explore", "Drag the edges. Click to test a point.", liveD());
  }

  /* ---------------- tab 4: read it ---------------- */
  function stepsRead(add, q, R, set){
    const { iq, E, p1, p2 } = R, s = iq.s, open = SG[s].open, H = iqH(iq), one = !iq.a || !iq.b, A = E[0], B = E[1], sl = slipE(iq).filter(e => !E.every(p => onQ(e, p))); R.M = { reg:0, edge:0, style:0, E:"where", T:[[p1, "rule"], [p2, "chk"]] };
    const okE = one ? `Yes: ${iq.a ? x_ : y_} is ${nv(iq.a ? A[0] : A[1])} all along it.` : `Yes: ${E.map(p => iq.f === "y" ? EQ0(`${ptSum(iq, p, { bare:true })} = ${nv(two_(iq, p)[1])}`) : EQ0(`${ptSum(iq, p)} = ${nv(iq.c)}`)).join(", and ")}.`;
    add("where", "What is the edge?", one ? "Read two points on it. What is the same?" : iq.f === "y" ? "Where does it start, and what is one step?" : `It goes through ${pairH(E)}.`, { ask:Object.assign({ q:`The edge goes through ${pairH(E)}. What is its equation?`, ms:900 }, optsL([[edgeH(iq), okE]].concat(sl.map(e => { const p = E.find(z => !onQ(e, z)); return [edgeH(e), `${PTi(p)} is on the edge. ${whyOff(e, p)}`]; })))), w:[{ h:`Edge: ${edgeH(iq)}`, gate:"where" }] });
    add("style", "Solid or dashed?", `The edge is ${open ? "dashed" : "solid"}.`, { ask:Object.assign({ q:`What does a ${open ? "dashed" : "solid"} edge tell you?` }, optsL(open ? [["The sign is &lt; or &gt;", "Yes: points on the edge are not included."], ["The sign is ≤ or ≥", "Those signs include the edge. This edge is dashed."], ["The sign is &lt;", "It could be &gt; as well. Test a point to find out."]] : [["The sign is ≤ or ≥", "Yes: points on the edge are included."], ["The sign is &lt; or &gt;", "Those signs leave out the edge. This edge is solid."], ["The sign is ≤", "It could be ≥ as well. Test a point to find out."]])), w:[{ h:open ? "Dashed: &lt; or &gt;" : "Solid: ≤ or ≥", gate:"style" }] });
    const L = one || iq.f === "y" ? null : EQ0(`${ptSum(iq, p1)} = ${nv(lhs(iq, p1))}`), [l1, r1] = two_(iq, p1), as = t => iqH(Object.assign({}, iq, { s:t })), un = { "<":"≤", "≤":"<", ">":"≥", "≥":">" }, nums = iq.f === "y" ? `${EQ0(`${y_} = ${O(nv(l1))}`)}, and ${EQ0(`${ptSum(iq, p1)} = ${nv(r1)}`)}` : one ? `${iq.a ? x_ : y_} is ${nv(l1)}` : L;
    add("rule", "Test a point in the shading", `${PTi(p1)} is in the shading, so it must make it true.`, { ask:Object.assign({ q:`At ${PTi(p1)}, ${nums}. Which inequality is it?`, ms:900 }, optsL([[as(s), `Yes: ${cmpH(iq, p1)} is true, and the edge is ${open ? "dashed" : "solid"}.`], [as(SG[s].turn), `Put in ${PTi(p1)}: ${EQ0(`${nv(l1)} ${sgH(SG[s].turn)} ${nv(r1)}`)} is not true.`], [as(un[s]), `That is the right side, but look at the edge: it is ${open ? "dashed" : "solid"}.`], [as(SG[un[s]].turn), `Put in ${PTi(p1)}, then look at the edge.`]], 4)), w:[{ h:L ? `${PTi(p1)}: ${L}` : `${PTi(p1)}: ${cmpH(iq, p1)}`, gate:"rule" }, { h:H, ans:true, gate:"rule" }] });
    add("chk", "Check a point outside", "It should not be true.", { dur:1400, say:`${H}<br><small>${PTi(p2)}: ${cmpH(iq, p2)} is not true</small>`, w:[{ h:`${PTi(p2)}: ${tstH(iq, p2)}` }] });
    if(set.what && !one){
      const Y = iq.f === "y" ? null : asY(iq), G2 = iq.f === "y" ? genQ(iq) : null, X = Y || G2, L2 = Y ? [[iqH(Y), ""], [iqH(Object.assign({}, Y, { s:SG[Y.s].turn })), ""], [iqH(YQ(z0q(Y.a), Y.c, Y.s)), ""]] : [[iqH(G2), ""], [iqH(Object.assign({}, G2, { s:SG[G2.s].turn })), ""], [iqH(IQ(G2.a, z0q(-G2.b), G2.c, G2.s)), ""]], t0 = e => { const p = [p1, p2, [0, 0], [3, 0], [0, 3], [-3, 1], [1, -3], [4, 4], [-2, -2]].find(z => isIn(e, z) !== isIn(iq, z)); return p ? `Try ${PTi(p)}: it is ${isIn(iq, p) ? "in" : "outside"} the shading, but ${cmpH(e, p)} is ${TR(isIn(e, p))}.` : ""; }, step = Y && iq.b === 1 ? `${takeA(iq).replace(/^./, c => c.toLowerCase()).replace(/\.$/, "")}` : Y ? `${EQ0(`${linH(0, iq.b)} ${sgH(s)} ${linW(-iq.a, 0, x_, y_, iq.c)}`)}${iq.b === 1 ? "" : `, then divide by ${nv(iq.b)}`}${iq.b < 0 ? ", so <b>the sign turns round</b>" : ""}` : `take ${LV("y")} from both sides, and turn it round to read it from the left`;
      const EX = [Object.assign({}, X, { s:SG[X.s].turn }), Y ? YQ(z0q(Y.a), Y.c, Y.s) : IQ(G2.a, z0q(-G2.b), G2.c, G2.s)]; add("same", "Another way to write it", `${H} can be written in other ways.`, { ask:Object.assign({ q:`Which one is the same region as ${H}?` }, optsL([[iqH(X), `Yes: ${Y ? step : `the edge is the same, and ${PTi(p1)} is still in it: ${tstH(G2, p1)}`}.`]].concat(EX.map(e => [iqH(e), t0(e)])))), w:[{ h:`Same as ${iqH(X)}`, gate:"same" }] });
    }
    add("live", "Explore", "Match the pink region: drag the edge, then choose the sign.", liveD());
  }
  /* y > 2x + 1 as ax + by s c, with a positive x-term */
  function genQ(q){ const m = denQ(q.a), c = denQ(q.c), k = m / gcd(m, c) * c, f = q.a < 0 ? -k : k; return IQ(r6(q.a * f), r6(q.b * f), r6(q.c * f), f < 0 ? SG[q.s].turn : q.s); }

  /* =====================================================================
     THE PICTURES. Each one is read from the step, and from S.R.M (see THE STEPS)
     ===================================================================== */
  /* how far the thing that arrives on step id has got, by step k: 0 not there, 1 there */
  const pg = (k, id, a, b) => { if(id === 0) return 1; const i = IDX[id]; if(i == null || k < i) return 0; if(k > i) return 1; const s = ST[k]; return s.ask ? REVEAL.includes(id) ? rv(k, id) : S.votes[id] != null ? 1 : 0 : ease(seg(G.e, a == null ? .08 : a, b == null ? .92 : b)); };
  const SOFT = () => G.e < 1;   /* names keep off an edge, but not while it is still growing */
  const REG = "#22c55e", newF = f => ({ fi:f ? [0, .01] : null });
  /* ---------------- small pictures to choose from ---------------- */
  const MI = { W:134, H:88, l:5 }, svgM = h => `<svg viewBox="0 0 ${MI.W} ${MI.H}" aria-hidden="true">${h}</svg>`, dM = P => "M" + P.map(p => `${p[0].toFixed(1)} ${p[1].toFixed(1)}`).join("L");
  function miniP(Q, w0, how){
    const s = Math.min((MI.W - 10) / (w0.x1 - w0.x0), (MI.H - 10) / (w0.y1 - w0.y0)), cx = (w0.x0 + w0.x1) / 2, cy = (w0.y0 + w0.y1) / 2, F = plotF({ x:MI.l, y:MI.l, w:MI.W - 10, h:MI.H - 10 }, { x0:cx - (MI.W - 10) / 2 / s, x1:cx + (MI.W - 10) / 2 / s, y0:cy - (MI.H - 10) / 2 / s, y1:cy + (MI.H - 10) / 2 / s }), ax = `<path d="M${MI.l} ${F.Y(0).toFixed(1)}H${MI.W - MI.l}M${F.X(0).toFixed(1)} ${MI.H - MI.l}V${MI.l}" stroke="#94a3b8" stroke-width="1.5" fill="none"/>`, P = regP(F, Q), E = Q.map(q => [clipL(F, lineQ(q), 0), SG[q.s].open]).filter(z => z[0]);
    if(how === "line") return svgM(ax + `<path d="${dM(E[0][0])}" stroke="#16a34a" stroke-width="4" stroke-dasharray=".1 9" stroke-linecap="round"/>`); if(how === "blob"){ const c = [F.X(cx) + 20, F.Y(cy) - 14]; return svgM(ax + `<circle cx="${c[0]}" cy="${c[1]}" r="21" fill="${REG}" fill-opacity=".35" stroke="#0f766e" stroke-width="2.4"/>`); }
    if(how === "ray"){ const q = Q[0], x = !q.b, k = z => (x ? F.X(z.c) : F.Y(z.c)), far = x ? (SG[q.s].big ? MI.W - MI.l : MI.l) : SG[q.s].big ? MI.l : MI.H - MI.l, a = k(q), b = Q[1] ? k(Q[1]) : far, at = v => x ? [v, F.Y(0)] : [F.X(0), v]; return svgM(ax + `<path d="${dM([at(a), at(b)])}" stroke="#16a34a" stroke-width="6" stroke-opacity=".8"/>` + Q.map(z => `<circle cx="${at(k(z))[0].toFixed(1)}" cy="${at(k(z))[1].toFixed(1)}" r="4.6" fill="${SG[z.s].open ? "#fff" : "#0f766e"}" stroke="#0f766e" stroke-width="2.4"/>`).join("")); }
    return svgM((P ? `<path d="${dM(P)}Z" fill="${REG}" fill-opacity=".32"/>` : "") + ax + E.map(([e, o]) => `<path d="${dM(e)}" stroke="#0f766e" stroke-width="3"${o ? ' stroke-dasharray="6 4"' : ""}/>`).join(""));
  }
  /* what every order might look like: a straight edge, a box, a curve */
  function miniS(z, how){
    const [w, h] = z.win, F = plotF({ x:MI.l + 2, y:MI.l, w:MI.W - 12, h:MI.H - 12 }, { x0:0, x1:w, y0:0, y1:h }), a = z.T / z.a, b = z.T / z.b, P = [], big = SG[z.s].big; if(how === "line") P.push([0, b], [a, 0]); else if(how === "box") P.push([0, b * .72], [a * .72, b * .72], [a * .72, 0]); else for(let i = 0; i <= 16; i++){ const t = i / 16 * Math.PI / 2; P.push([a * Math.sin(t), b * Math.cos(t)]); }
    const B = P.map(p => F.P(p)), c = big ? B.concat([[F.R, F.B], [F.R, F.y], [F.x, F.y]]) : B.concat([[F.x, F.B]]); return svgM(`<path d="${dM(c)}Z" fill="${REG}" fill-opacity=".34"/><path d="M${F.x} ${F.y}V${F.B}H${F.R}" stroke="#94a3b8" stroke-width="1.8" fill="none"/><path d="${dM(B)}" stroke="#0f766e" stroke-width="2.6" fill="none" stroke-linejoin="round"/>`);
  }
  /* a number line: L = [[sign, number] …]. y stands up */
  function miniN(v, L){
    const ks = L.map(z => z[1]), lo = Math.min(...ks) - (L.length > 1 ? 2 : 3), hi = Math.max(...ks) + (L.length > 1 ? 2 : 3), up = v === "y", n = hi - lo, len = up ? MI.H - 16 : MI.W - 22, at = k => up ? [48, MI.H - 8 - (k - lo) / n * len] : [11 + (k - lo) / n * len, 40], tk = up ? "h9m-9 0" : "v9m0 -9"; let h = `<path d="${dM([at(lo - .35), at(hi + .35)])}" stroke="#475569" stroke-width="1.8"/>`;
    for(let k = lo; k <= hi; k++){ const p = at(k), on = ks.includes(k); h += `<path d="M${p[0].toFixed(1)} ${p[1].toFixed(1)}${up ? "m-4 0h8" : "m0 -4v8"}" stroke="#475569" stroke-width="1.4"/>`; if(on || n < 7 && !up) h += `<text x="${(up ? p[0] - 13 : p[0]).toFixed(1)}" y="${(up ? p[1] + 5 : p[1] + 25).toFixed(1)}" text-anchor="${up ? "end" : "middle"}" font-size="${on ? 15 : 11}" class="mt" fill="${on ? "#0f172a" : "#64748b"}">${vs(k)}</text>`; }
    const a = at(ks[0]), b = L.length > 1 ? at(ks[1]) : at(SG[L[0][0]].big ? hi + .2 : lo - .2), d = unit2(a, b), m = [-d[1], d[0]]; h += `<path d="${dM([a, b])}" stroke="#0f766e" stroke-width="5"/>`; if(L.length < 2) h += `<path d="${dM([[b[0] + d[0] * 6, b[1] + d[1] * 6], [b[0] - d[0] * 5 + m[0] * 6.5, b[1] - d[1] * 5 + m[1] * 6.5], [b[0] - d[0] * 5 - m[0] * 6.5, b[1] - d[1] * 5 - m[1] * 6.5]])}Z" fill="#0f766e"/>`;
    return svgM(h + L.map(z => { const p = at(z[1]); return `<circle cx="${p[0].toFixed(1)}" cy="${p[1].toFixed(1)}" r="6" fill="${SG[z[0]].open ? "#fff" : "#0f766e"}" stroke="#0f766e" stroke-width="2.8"/>`; }).join(""));
  }
  /* a point that is about to be tested */
  const waitS = (sp, key, F, p, h, off) => { const u = G.u, P = F.P(p), r = u * .56; sp.push(rawS(key, `<circle cx="${f1(P[0])}" cy="${f1(P[1])}" r="${f1(r)}" fill="#fff" stroke="${CB}" stroke-width="2.8" stroke-dasharray="4 3"/><circle cx="${f1(P[0])}" cy="${f1(P[1])}" r="${f1(u * .15)}" fill="${CB}"/>`, { z:4, keep:{ x0:P[0] - r, x1:P[0] + r, y0:P[1] - r, y1:P[1] + r, dot:true } })); if(h){ const fs = u * 1.02, C = roundP(P, txW(h, fs), fs, r, off || [1, -1]); sp.push(txS(key + "t", C[0].x, C[0].y, h, { fs, c:COL.ink, pri:8, alts:C.slice(1), z:4 })); } };
  const ptT = p => `([b]${nv(p[0])}[/], [o]${nv(p[1])}[/])`;
  /* the tested points of this question, as they are on step k. Older ones are smaller and have no name */
  function testedS(sp, k, F, Q){
    (S.R.M.T || []).forEach(([p, id], i) => { const at = IDX[id]; if(at == null || k < at || !p) return; const cur = k === at, st = ST[k], ask = cur && st.ask && REVEAL.includes(id), z = ask ? rv(k, id) : cur ? 1 : 1, off = [p[0] < (F.x0 + F.x1) / 2 ? -1 : 1, -1]; if(!cur && !isS(k, "mine") && atS(k, "all")) return; if(ask && z < .4){ waitS(sp, "tp" + i, F, p, ptT(p), off); return; } tickS(sp, "tp" + i, F, p, allIn(Q, p), { h:cur || id === "one" && isS(k, "mine") && !MINE().length ? ptT(p) : null, r:G.u * (cur ? .56 : .44), off, o:ask ? seg(z, .4, .6) : 1 }); });
  }
  /* the points the class has clicked on this step (they go when the question changes) */
  let mineP = { q:-1, P:[] }; const MINE = () => mineP.q === qKey ? mineP.P : []; const mineLast = () => MINE()[MINE().length - 1] || S.R.p2;
  function mineS(sp, k, F, Q){ if(!isS(k, "mine")) return; const P = MINE(); P.forEach((p, i) => { const last = i === P.length - 1; tickS(sp, "my" + p.join("_"), F, p, allIn(Q, p), { h:last ? ptT(p) : null, off:[p[0] < (F.x0 + F.x1) / 2 ? -1 : 1, -1], r:G.u * (last ? .56 : .46) }); }); }

  /* ---------------- a story: orders on a grid, and the cost of one of them as a bar ---------------- */
  function barS(sp, b, z, p, o){
    const u = G.u, T = o.T == null ? z.T : o.T, fs = Math.min(u * .95, b.h * .42), tot = p ? totS(z, p) : 0, mx = Math.max(T * 1.42, tot * 1.02, z.T * 1.2), end = Math.max(txW(z.v(Math.max(tot, T)), fs) + fs * 1.6, u * 4), s = (b.w - end) / mx, y = b.y + fs * 1.3, h = b.h - fs * 1.45, t = o.t == null ? 1 : o.t; let g = `<rect x="${f1(b.x)}" y="${f1(y)}" width="${f1(mx * s)}" height="${f1(h)}" rx="4" fill="#f1f5f9"/>`, x = b.x, used = 0; const ok = p && cmpS(tot, o.s || z.s, T);
    if(p && t > 0){ const seg1 = (n, v, f, c) => { for(let i = 0; i < Math.ceil(n - 1e-9); i++){ const fr = Math.min(1, n - i), w = v * fr * s, lim = tot * t; if(used >= lim - 1e-9) return; const ww = Math.min(w, (lim - used) * s); g += `<rect x="${f1(x + .8)}" y="${f1(y + .8)}" width="${f1(Math.max(.1, ww - 1.6))}" height="${f1(h - 1.6)}" rx="3" fill="${f}" stroke="${c}" stroke-width="1.5"/>`; if(ww > fs * .7 && ww >= w - .1 && h > fs * .8) g += `<text x="${f1(x + ww / 2)}" y="${f1(y + h / 2 + fs * .3)}" font-size="${f1(fs * .86)}" text-anchor="middle" class="mt" fill="${c}">${nv(v * fr)}</text>`; x += w; used += v * fr; } }; seg1(p[0], z.a, "#dbeafe", COL.start); seg1(p[1], z.b, "#ffedd5", COL.step); }
    const lx = b.x + T * s; g += `<path d="M${f1(lx)} ${f1(y - fs * .28)}V${f1(y + h + fs * .1)}" stroke="${COL.ink}" stroke-width="2.6"${SG[o.s || z.s].open ? ' stroke-dasharray="5 3"' : ""}/>`;
    sp.push(rawS("bar", g, { z:1, o:o.o, fi:[0, .01] }), txS("barT", lx, b.y + fs * .82, z.v(T), { fs, c:COL.ink, fix:true, own:true, cnt:true, halo:false, z:2, o:o.o }));
    if(p && t >= .95) sp.push(txS("barS", b.x + mx * s + fs * .5, y + h / 2 + fs * .34, z.v(tot), { fs:fs * 1.06, a:"start", c:ok ? "#15803d" : "#be185d", fix:true, own:true, cnt:true, halo:false, z:2, o:o.o }));
  }
  function scStory(sp, k){
    const R = S.R, { z, iq } = R, u = G.u, live = k === S.step && liveOn(), L = live ? needLive() : null, B = k === 0 ? { x:u * .6, y:u * .5, w:G.W - 1.2 * u, h:G.H - u } : boxNow(k), Q = live ? liveQ(L) : [iq], q = Q[0]; rcOf(B);
    const bh = k === 0 ? 0 : clamp(B.h * .13, u * 2.4, u * 3.6), W = live ? liveW(L) : R.W, fs = u * .82, yl = W.y1 > 26 ? 5 : B.h < u * 24 ? 2 : 1, ws = Math.max(...ticks(0, W.y1, yl).map(v => txW(vs(v), fs))) + u * 1.2 + (k === 0 ? 0 : 0), F = plotF({ x:B.x + ws, y:B.y + bh + u * 2, w:B.w - ws - u * 1.4, h:B.h - bh - u * 5.1 }, W); G.F = F; F.pl = false;
    const hid = !live && isS(k, "far") && rv(k, "far") > 0; axesS(sp, F, { xg:1, yg:1, xl:1, yl:hid ? 0 : yl, yt:z.y[1], ytx:Math.max(F.x - ws + u * .2, 2) }); { const ts = Math.min(u * .84, 17); sp.push(txS("xt", (F.x + F.R) / 2, F.B + u * 1.55 + ts * 1.12, z.x[1], { cls:"ui", fs:ts, c:COL.line, fix:true, z:2 })); }
    /* the bar: the order that this step is about */
    let p = null, t = 1; if(live) p = L.pt; else if(isS(k, "one")){ p = R.p1; t = rv(k, "one"); } else if(isS(k, "mine")) p = mineLast(); else if(isS(k, "edge") || isS(k, "rule")){ p = isS(k, "edge") && rv(k, "edge") <= 0 ? null : R.mid; } else if(isS(k, "whole")) p = z.half;
    if(k > 0) barS(sp, { x:F.x, y:B.y + u * .1, w:B.w - ws - u * .4, h:bh }, z, p, { t, T:live ? L.T : null, s:live ? L.s : null, o:["pred", "all", "far"].includes(idAt(k)) && !live ? 0 : 1 });
    const M = R.M, far = isS(k, "far") ? 1 : 0, tE = live ? 1 : pg(k, "edge"), tR = live ? (L.all ? 1 : 0) : pg(k, M.reg), all = live ? L.all : 0;
    if(tR > 0) regS(sp, "reg", F, Q, { t:live ? 1 : tR, a:.17, c:REG, fi:[0, .01] });
    if(k === 0){ lattS(sp, "lat", F, Q, { t:0, x0:0, y0:0 }); return; }
    const lat = live ? 1 : pg(k, "all", .04, .96), farT = far ? rv(k, "far") : 0; if(farT < 1) lattS(sp, "lat", F, Q, { t:live ? (all ? 1 : 0) : lat, x0:0, y0:0, o:1 - farT, fi:[0, .01] }); if(farT > 0) valsS(sp, "val", F, q, { t:farT, x0:0, y0:0, fi:[0, .01] });
    if(tE > 0 && (!live || L.edge)) edgeS(sp, "edge", F, q, { t:tE, from:0, open:live || atS(k, "rule") && (k > IDX.rule || told("rule")) ? null : false, soft:SOFT() });
    if(tE >= 1 && (!live || L.edge)) eqLabS(sp, "eq", F, lineQ(q), edgeT(q), COL.tealD, { at:[.12, .2, .3, .5, .7, .85], side:-1, pri:4, fx:{ bg:"#fff" } });
    /* rings on the points of the edge */
    if(isS(k, "edge")){ const r = u * .62; sp.push(rawS("ring", R.E.filter(p => p[0] <= W.x1 && p[1] <= W.y1).map(p => { const P = F.P(p); return `<circle cx="${f1(P[0])}" cy="${f1(P[1])}" r="${f1(r)}" fill="none" stroke="${COL.ink}" stroke-width="2.6"/>`; }).join(""), { z:3 })); }
    if(!live){ testedS(sp, k, F, Q); mineS(sp, k, F, Q); if(isS(k, "whole")){ const w = rv(k, "whole"); w < .4 ? waitS(sp, "hp", F, z.half, ptT(z.half)) : ptS(sp, "hp", F, z.half, { h:ptT(z.half), c:COL.muted, r:u * .36, pri:9, off:[-1, -1] }); } }
    else L.pts.forEach((p, i) => { const last = p === L.pt; tickS(sp, "lp" + p.join("_"), F, p, allIn(Q, p), { h:last ? ptT(p) : null, r:u * (last ? .56 : .46), off:[p[0] < W.x1 / 2 ? -1 : 1, -1], bg:all ? "#fff" : null }); });
  }

  /* ---------------- people: age across, height up ---------------- */
  function scRide(sp, k){
    const R = S.R, { z, iq } = R, u = G.u, live = k === S.step && liveOn(), L = live ? needLive() : null, B = k === 0 ? { x:u * .6, y:u * .5, w:G.W - 1.2 * u, h:G.H - u } : boxNow(k), Q = live ? liveQ(L) : [iq], q = Q[0], M = R.M; rcOf(B);
    const yl = B.h < u * 20 ? 40 : 20, ws = txW("180", u * .82) + u * 1.2, F = plotF({ x:B.x + ws, y:B.y + u * 2.1, w:B.w - ws - u * 1.4, h:B.h - u * 5.2 }, RW); G.F = F; axesS(sp, F, { xg:2, yg:20, xl:2, yl, yt:"height (cm)", ytx:Math.max(F.x - ws + u * .2, 2) }); { const ts = Math.min(u * .84, 17); sp.push(txS("xt", (F.x + F.R) / 2, F.B + u * 1.55 + ts * 1.12, "age (years)", { cls:"ui", fs:ts, c:COL.line, fix:true, z:2 })); }
    const tE = live ? 1 : pg(k, "edge"), tR = live ? 1 : pg(k, "rule"); if(tR > 0) Q.length > 1 ? regS(sp, "reg", F, Q, { a:.2 }) : regS(sp, "reg", F, Q, { t:tR, a:.2, fi:[0, .01] });
    if(tE > 0) Q.forEach((q, i) => { edgeS(sp, "edge" + i, F, q, { t:tE, from:q.b ? 0 : 0, soft:SOFT() }); if(tE >= 1) eqLabS(sp, "eq" + i, F, lineQ(q), edgeT(q), COL.tealD, { at:live ? [.08, .16, .5] : [.9, .8, .1, .2, .5], pri:4 }); });
    const t = live ? 1 : pg(k, "all", .03, .97), one = pg(k, "one"), r = Math.min(u * .74, 19, F.sx * .62);
    FOLK.forEach((f, i) => { const p = [f[1], f[2]], P = F.P(p), who = f === R.who, done = live || t > 0 && (t >= 1 || t * 1.05 >= p[0] / 18) || who && one > .4, ok = allIn(Q, p), c = !done ? "#64748b" : ok ? "#15803d" : "#64748b", fl = !done ? "#fff" : ok ? "#16a34a" : "#e2e8f0"; sp.push(rawS("f" + i, `<circle cx="${f1(P[0])}" cy="${f1(P[1])}" r="${f1(r)}" fill="${fl}" stroke="${done && ok ? "#fff" : c}" stroke-width="2"/><text x="${f1(P[0])}" y="${f1(P[1] + r * .38)}" font-size="${f1(r * 1.1)}" text-anchor="middle" class="ui" fill="${done && ok ? "#fff" : "#334155"}">${f[0]}</text>`, { z:3, keep:{ x0:P[0] - r, x1:P[0] + r, y0:P[1] - r, y1:P[1] + r, dot:true } }));
      if(who && isS(k, "one") && !live){ if(one <= .4) sp.push(rawS("wr", `<circle cx="${f1(P[0])}" cy="${f1(P[1])}" r="${f1(r * 1.45)}" fill="none" stroke="${CB}" stroke-width="2.6" stroke-dasharray="5 4"/>`, { z:3 })); const fs = u * 1.02, h = ptT(p), C = roundP(P, txW(h, fs), fs, r * 1.2, [1, 1]); sp.push(txS("wt", C[0].x, C[0].y, h, { fs, pri:9, alts:C.slice(1), z:4 })); } });
    if(live) hdl1(sp, F, L);
  }

  /* ---------------- one letter: a number line that becomes the edge of a region ---------------- */
  function nlS(sp, F, v, W, o){
    const u = G.u, up = v === "y", O0 = F.P([0, 0]), fs = clamp(u * .95, 11, 22), a = up ? F.y0 : F.x0, b = up ? F.y1 : F.x1, st = [1, 2, 5].find(z => z * F.s >= fs * 1.6) || 5; let h = up ? `<path d="M${f1(O0[0])} ${f1(F.B - 4)}V${f1(F.y + 4)}" stroke="${COL.line}" stroke-width="2.6"/>` : `<path d="M${f1(F.x + 4)} ${f1(O0[1])}H${f1(F.R - 4)}" stroke="${COL.line}" stroke-width="2.6"/>`; const list = [];
    ticks(a, b, 1).forEach(n => { const P = up ? [O0[0], F.Y(n)] : [F.X(n), O0[1]]; if(up ? P[1] < F.y + u || P[1] > F.B - u * .6 : P[0] < F.x + u * .8 || P[0] > F.R - u * .8) return; h += up ? `<path d="M${f1(P[0] - 6)} ${f1(P[1])}h12" stroke="${COL.line}" stroke-width="2"/>` : `<path d="M${f1(P[0])} ${f1(P[1] - 6)}v12" stroke="${COL.line}" stroke-width="2"/>`; if(n % st === 0) list.push(up ? { x:P[0] - u * .75, y:P[1] + fs * .34, a:"end", h:vs(n) } : { x:P[0], y:P[1] + u * .5 + fs, a:"middle", h:vs(n) }); });
    sp.push(rawS("nlx", h, { z:1, o:o.o }), { t:"nums", k:"nln", list, fs, o:o.o, z:1 }, txS("nlv", up ? O0[0] + u * .8 : F.R - u * .6, up ? F.y + u * 1.1 : O0[1] - u * .7, v, { cls:"mt it", fs:fs * 1.2, c:COL.line, fix:true, z:2, o:o.o }));
  }
  function rayS(sp, F, v, Q, o){
    const u = G.u, up = v === "y", at = n => up ? [F.X(0), F.Y(n)] : [F.X(n), F.Y(0)], big = SG[Q[0].s].big, a = at(Q[0].c), b = Q[1] ? at(Q[1].c) : up ? [F.X(0), big ? F.y + u * .9 : F.B - u * .9] : [big ? F.R - u * .9 : F.x + u * .9, F.Y(0)], e = lerp2(a, b, o.t == null ? 1 : o.t), c = COL.tealD, sw = Math.max(6, u * .4); let h = `<path d="M${f1(a[0])} ${f1(a[1])}L${f1(e[0])} ${f1(e[1])}" stroke="${c}" stroke-width="${f1(sw)}" stroke-opacity=".8"/>`;
    if(!Q[1]){ const d = unit2(a, b), n = [-d[1], d[0]], s = u * .75; h += `<path d="M${f1(e[0] + d[0] * s)} ${f1(e[1] + d[1] * s)}L${f1(e[0] + n[0] * s * .8)} ${f1(e[1] + n[1] * s * .8)}L${f1(e[0] - n[0] * s * .8)} ${f1(e[1] - n[1] * s * .8)}Z" fill="${c}"/>`; }
    h += Q.map((q, i) => { if(i && (o.t != null && o.t < 1)) return ""; const p = at(q.c); return `<circle cx="${f1(p[0])}" cy="${f1(p[1])}" r="${f1(u * .5)}" fill="${SG[q.s].open ? "#fff" : c}" stroke="${SG[q.s].open ? c : "#fff"}" stroke-width="${SG[q.s].open ? 3.4 : 2}"/>`; }).join(""); sp.push(rawS("ray", h, { z:2, o:o.o, fi:[0, .01] }));
  }
  function scOne(sp, k){
    const R = S.R, { v } = R, u = G.u, live = k === S.step && liveOn(), L = live ? needLive() : null, Q = live ? liveQ(L) : R.Q, W = live ? liveW(L) : R.W, F = planeNow(k, W), M = R.M, id = idAt(k); G.F = F; const pl = live || k === 0 ? 1 : IDX[M.plane] == null ? 1 : k < IDX[M.plane] ? 0 : k === IDX[M.plane] ? ease(seg(G.e, .05, .7)) : 1;
    if(pl > 0) planeS(sp, F, { o:pl }); if(pl < 1) nlS(sp, F, v, W, { o:1 - pl }); if(k === 0) return;
    const oth = ST[k] && ST[k].oth && !live, tO = oth ? rv(k, "oth") : 0, tG = live ? 1 : pg(k, "grow", .06, .96), tE = live ? 1 : pg(k, M.edge), tN = live ? 0 : pg(k, "nl"), rest = 1 - tO;
    if(tG > 0 && rest > 0){ const w = v === "x" ? [0, 1] : [1, 0], y1 = v === "x" ? F.y1 : F.x1, y0 = v === "x" ? F.y0 : F.x0, band = tG < 1 ? [IQ(w[0], w[1], y1 * tG, "≤"), IQ(w[0], w[1], y0 * tG, "≥")] : []; regS(sp, "reg", F, Q.concat(band), { a:.22, o:rest, fi:[0, .01] }); }
    if(live && L.T) pinkS(sp, F, L.T);
    if(tE > 0) Q.forEach((q, i) => edgeS(sp, "edge" + i, F, q, { t:tE, from:0, o:rest, soft:SOFT() }));
    if(tN > 0 && tE < 1) rayS(sp, F, v, Q, { t:k === IDX.nl ? tN : 1, o:1 - tE });
    if(oth && tO > 0){ regS(sp, "rego", F, [ST[k].oth], { t:tO, a:.22, fi:[0, .01] }); edgeS(sp, "edgeo", F, ST[k].oth, { t:tO, from:0, soft:SOFT() }); }
    if(tE >= 1 && rest > .5 && !live) Q.forEach((q, i) => eqLabS(sp, "eq" + i, F, lineQ(q), edgeT(q), COL.tealD, { at:[.92, .82, .12, .22], side:SG[q.s].big ? 1 : -1, pri:4 })); if(oth && tO >= 1) eqLabS(sp, "eqo", F, lineQ(ST[k].oth), edgeT(ST[k].oth), COL.tealD, { at:[.92, .82, .12], pri:4 });
    if(id === "pt" && !live){ const z = rv(k, "pt"); G.pics = []; R.T3.forEach((p, i) => { const off = [p[0] < 0 ? -1 : 1, p[1] < 0 ? 1 : -1]; G.pics.push({ v:"abc"[i], p:F.P(p) }); if(z > .3) tickS(sp, "t3" + i, F, p, allIn(Q, p), { h:ptT(p), off, o:seg(z, .3, .6) }); else ptS(sp, "t3" + i, F, p, { h:ptT(p), c:COL.ink, r:u * .42, off, pri:9 }); }); if(z > 0){ const p = R.T3[0], P = F.P(p), a = v === "x" ? [P[0], F.Y(0)] : [F.X(0), P[1]]; sp.push(lnS("dn", P, lerp2(P, a, seg(z, .5, 1)), COL.tealD, { sw:2.4, dash:"6 5", z:2, fi:[0, .01] })); } }
    if(live){ liveTestS(sp, F, L, Q); hdl1(sp, F, L); }
  }
  /* the handles of upright and flat edges */
  const hdlAt = (F, h, i) => { const x = h.v === "x", f = i ? .2 : .8; return x ? [F.X(h.k), F.B - F.h * (F.pl ? f : .92 - i * .2)] : [F.x + F.w * (F.pl ? f : .93 - i * .2), F.Y(h.k)]; };
  function hdl1(sp, F, L){ L.H.forEach((h, i) => sp.push(hdlS("k" + i, hdlAt(F, h, i), COL.live, G.u * .55))); }
  function pinkS(sp, F, T){ regS(sp, "pk", F, T, { hatch:"t" }); T.forEach((q, i) => edgeS(sp, "pke" + i, F, q, { c:CB, soft:true, sw:Math.max(4, G.u * .28) })); }
  function liveTestS(sp, F, L, Q){ if(L.all) lattS(sp, "lat", F, Q, { min:15 }); L.pts.forEach(p => { const last = p === L.pt; tickS(sp, "lp" + p.join("_"), F, p, allIn(Q, p), { h:last ? ptT(p) : null, r:G.u * (last ? .58 : .46), off:[p[0] < 0 ? -1 : 1, -1], bg:L.all ? "#fff" : null }); }); }

  /* ---------------- the plane ---------------- */
  function scPlane(sp, k){
    const q = S.q, R = S.R, u = G.u, live = k === S.step && liveOn(), L = live ? needLive() : null, two = q.kind === "two", Q = live ? liveQ(L) : two ? R.Q : [R.iq], iq = Q[0], W = live ? liveW(L) : R.W, F = planeNow(k, W), M = R.M, st = ST[k] || {}, id = idAt(k); G.F = F; planeS(sp, F, { nums:!(st.vals && !live && rv(k, id) > 0) });
    if(live){
      if(L.T) pinkS(sp, F, L.T); if(Q.length > 1){ regS(sp, "ra", F, [Q[0]], { hatch:"a", o:.6 }); regS(sp, "rb", F, [Q[1]], { hatch:"b", o:.6 }); regS(sp, "reg", F, Q, { a:.3 }); } else regS(sp, "reg", F, Q, { a:.22 });
      Q.forEach((z, i) => edgeS(sp, "edge" + i, F, z, { c:i ? CP : CT, o:Q.length > 1 && L.i !== i ? .75 : 1 })); liveTestS(sp, F, L, Q); L.E[L.i || 0].forEach((p, i) => sp.push(hdlS("h" + i, F.P(p), COL.live, u * .52))); return;
    }
    if(two){
      const a = pg(k, "A"), b = pg(k, "B"), c = pg(k, "both"), dim = 1 - .62 * c; if(a > 0) regS(sp, "ra", F, [R.Q[0]], { hatch:"a", t:a, o:dim, fi:[0, .01] }); if(b > 0) regS(sp, "rb", F, [R.Q[1]], { hatch:"b", t:b, o:dim, fi:[0, .01] }); if(c > 0) regS(sp, "reg", F, R.Q, { a:.3, o:c, fi:[0, .01] });
      R.Q.forEach((z, i) => { const t = i ? b : a; if(t > 0) edgeS(sp, "edge" + i, F, z, { t, from:0, c:i ? CP : CT, soft:SOFT() }); if(t >= 1) eqLabS(sp, "eq" + i, F, lineQ(z), iqT(z), i ? CP : COL.tealD, { at:i ? [.9, .8, .1, .2] : [.1, .2, .9, .8], pri:5 }); });
      G.pics = []; if(isS(k, "both")) partsOf(R).forEach((z, i) => { const P = F.P(z.p), s = u * 1.7, on = z.id === "tt" && c > .3; G.pics.push({ v:z.id }); sp.push(rawS("pn" + i, `<rect x="${f1(P[0] - s / 2)}" y="${f1(P[1] - s / 2)}" width="${f1(s)}" height="${f1(s)}" rx="${f1(s * .28)}" fill="${on ? "#15803d" : "#334155"}"/><text x="${f1(P[0])}" y="${f1(P[1] + s * .24)}" text-anchor="middle" font-size="${f1(s * .7)}" class="ui" fill="#fff">${"PQRS"[i]}</text>`, { z:4, keep:{ x0:P[0] - s / 2, x1:P[0] + s / 2, y0:P[1] - s / 2, y1:P[1] + s / 2 } })); });
      testedS(sp, k, F, R.Q); return;
    }
    const read = q.kind === "read", vals = st.vals, tV = vals ? rv(k, id) : 0, tR = k === 0 && !read ? 0 : M.reg === 0 ? 1 : pg(k, M.reg), tE = k === 0 && !read ? 0 : M.edge === 0 ? 1 : pg(k, M.edge), sty = M.style === 0 ? 1 : pg(k, M.style, .02, .3);
    if(tR > 0) regS(sp, "reg", F, Q, { t:M.reg === 0 ? 1 : tR, a:.22, fi:[0, .01] });
    if(tE > 0) edgeS(sp, "edge", F, iq, { t:tE, from:R.E[0][0], open:sty > .5 ? null : false, c:sty > .5 ? CT : "#64748b", sw:sty > .5 ? null : Math.max(2.4, u * .15), soft:SOFT() });
    const named = read ? pg(k, "where") >= 1 : tE >= 1; if(named && k > 0) eqLabS(sp, "eq", F, lineQ(iq), edgeT(iq), COL.tealD, { pri:4, fx:{ bg:"#fff" } });
    if(q.tab === 1){ const t = k === 0 ? 0 : pg(k, "all", .04, .96), o = vals ? 1 - tV : st.cols ? 1 - rv(k, id) : 1; if(o > 0) lattS(sp, "lat", F, Q, { t, min:15, from:[0, 0], o, fi:[0, .01] }); if(isS(k, "edge") && rv(k, "edge") <= 0) {} }
    /* y on its own: straight up (or down) from the edge at each x */
    if(st.cols){ const t = rv(k, id), up = SG[iq.s].big ? 1 : -1, gx = F.sx > 24 ? 1 : 2; if(t > 0) ticks(F.x0 + .3, F.x1 - .3, gx).forEach((x, i, A) => { const y = (iq.c - iq.a * x) / iq.b, z = seg(t, i / A.length * .5, i / A.length * .5 + .5); if(z <= 0 || y < F.y0 || y > F.y1) return; const y2 = clamp(y + up * 2.6 * z, F.y0 + .1, F.y1 - .1); if(Math.abs(y2 - y) * F.sy > G.u * .8) sp.push(linS("cl" + i, F.P([x, y]), F.P([x, y2]), "#15803d", { sw:Math.max(2.6, u * .18), z:2, own:true, fi:[0, .01] })); }); }
    if(tV > 0) valsS(sp, "val", F, vals, { t:tV, fi:[0, .01] });
    if(k === 0) return;
    /* the two points that make the edge */
    if(M.E && !vals && !st.cols){ const z = read ? 1 : pg(k, "line"), big = isS(k, read ? "where" : "line") || isS(k, "style"); if(z > 0) R.E.forEach((p, i) => { if(!read && isS(k, "style") && i === 0) return; ptS(sp, "e" + i, F, p, { h:big ? ptT(p) : null, c:COL.tealD, r:u * (big ? .42 : .3), o:read ? 1 : seg(z, 0, .3), pri:8, off:[p[0] < 0 ? -1 : 1, p[1] < 0 ? 1 : -1] }); }); if(!read && isS(k, "style")){ const p = R.E[0], t = rv(k, "style"); t < .4 ? waitS(sp, "se", F, p, ptT(p), [p[0] < 0 ? -1 : 1, 1]) : tickS(sp, "se", F, p, isIn(iq, p), { h:ptT(p), off:[p[0] < 0 ? -1 : 1, 1], o:seg(t, .4, .6) }); } }
    if(!vals && !st.cols){ testedS(sp, k, F, Q); mineS(sp, k, F, Q); }
  }
  function sceneRaw(k){
    const sp = []; G.rc = null; G.F = null; G.hits = []; G.pics = []; const K = S.q.kind;
    if(K === "story") scStory(sp, k); else if(K === "ride") scRide(sp, k); else if(K === "one" || K === "strip") scOne(sp, k); else scPlane(sp, k); return sp;
  }

  /* =====================================================================
     TEST YOUR OWN POINTS, AND EXPLORE
     ===================================================================== */
  const INW = p => { const F = G.F; return F && p[0] > F.x - 2 && p[0] < F.R + 2 && p[1] > F.y - 2 && p[1] < F.B + 2; };
  /* what the sum says about one point, on a card */
  function testH(Q, p, z){ const ok = allIn(Q, p); return `<div class="bigV ${ok ? "y" : "n"}">${z ? cap(ok ? z.ok : z.no) : ok ? "True" : "Not true"} ${ok ? "✓" : "✗"}</div><div class="eqLine">${PTi(p)}</div>${Q.map(q => workQ(q, p).map(h => `<div class="eqLine">${z ? h.replace("</span>", "</span>") : h}</div>`).join("")).join("")}`; }
  function mineCard(){ const R = S.R, P = MINE(), Q = [R.iq], y = P.filter(p => allIn(Q, p)).length; return `${testH(Q, mineLast(), R.z)}${vsay(P.length ? `You have tested ${P.length}: ${y} ✓ and ${P.length - y} ✗.` : `Click a place to test it. Can you find where ✓ changes to ✗?`, P.length ? "" : "ask")}${P.length ? `<div class="ovBtns">${chip("mrub", 1, "Rub them out")}</div>` : ""}`; }

  /* ---------------- Explore: what is on the board ---------------- */
  /* the inequality from two points on its edge, and the side: left of the way from A to B, or right */
  function fromAB(A, B, left, open, f){ const dx = B[0] - A[0], dy = B[1] - A[1]; let a = -dy, b = dx, c = r6(dx * A[1] - dy * A[0]), big = left; const g = (isInt(a) && isInt(b) && isInt(c) ? gcd(gcd(Math.abs(Math.round(a)), Math.abs(Math.round(b))), Math.abs(Math.round(c))) : 1) || 1, n = a < 0 || a === 0 && b < 0 ? -1 : 1; a = z0q(r6(a * n / g)); b = z0q(r6(b * n / g)); c = z0q(r6(c * n / g)); if(n < 0) big = !big; const q = IQ(a, b, c, big ? (open ? ">" : "≥") : open ? "<" : "≤"); return f === "y" && b && a ? asY(q) : q; }
  const leftOf = (q, A, B) => { const m = [(A[0] + B[0]) / 2 - (B[1] - A[1]), (A[1] + B[1]) / 2 + (B[0] - A[0])]; return (lhs(q, m) - q.c > 0) === SG[q.s].big; };
  function setAB(L, i, q){ const E = twoOn(q); L.E[i] = E.map(p => p.slice()); L.side[i] = { left:leftOf(q, E[0], E[1]), open:SG[q.s].open }; L.f[i] = q.f; }
  function liveQ(L){ const K = S.q.kind; if(K === "story") return [IQ(S.R.z.a, S.R.z.b, L.T, L.s)]; if(L.H) return L.H.map(h => XQ(h.v, h.s, h.k)); return L.E.map((E, i) => fromAB(E[0], E[1], L.side[i].left, L.side[i].open, L.f[i])); }
  function liveW(L){ const K = S.q.kind; if(K === "story"){ const z = S.R.z; return { x0:0, x1:z.win[0] * 1.2, y0:0, y1:z.win[1] * 1.2 }; } if(K === "ride") return RW; const w = G.wide && G.W - G.cw > G.H * 1.1 ? { x0:-8.4, x1:8.4, y0:-6.4, y1:6.4 } : { x0:-6.4, x1:6.4, y0:-6.4, y1:6.4 }; return uni(S.R.W, w); }
  function needLive(){ if(S.live && S.live.q === qKey) return S.live; const L = S.live = Object.assign({ q:qKey, pts:[], pt:null, all:false, T:null }, firstLive()); if(S.q.kind === "read") L.T = newPink(L); return L; }
  function firstLive(){
    const q = S.q, R = S.R, K = q.kind; if(K === "story") return { T:R.z.T, s:R.z.s, edge:true, all:true, pt:R.p1, pts:[R.p1] }; if(K === "ride") return { H:[{ v:R.z.v, s:R.z.s, k:R.z.k }], i:0 }; if(K === "one" || K === "strip") return { H:R.Q.map(z => ({ v:R.v, s:z.s, k:z.c })), i:0, pts:R.T3 ? [R.T3[0]] : [], pt:R.T3 ? R.T3[0] : null };
    const L = { E:[], side:[], i:0, f:[] }; (R.Q || [R.iq]).forEach((z, i) => setAB(L, i, z)); L.pt = R.p1 || R.pb; L.pts = [L.pt]; return L;
  }
  const signs = (L, s, words) => `<div class="sgR${words ? " w" : ""}">${SGS.map(z => chip("sg", z, words ? `<span>${SG[z].w}</span>` : `<span class="eqn">${sgH(z)}</span>`, z === s ? " on" : "")).join("")}</div>`;
  const hitT = L => L.T && (() => { const Q = liveQ(L); return Q.length === L.T.length && L.T.every(t => Q.some(q => sameQ(q, t))); })();
  const pinkB = L => L.T ? chip("pink", 1, hitT(L) ? "Another one" : "Skip this one", hitT(L) ? " go" : "") + chip("pink", 0, "Stop") : chip("pink", 1, "Give me a region to match"), chalH = L => { if(!L.T) return ""; const hit = hitT(L); return `<div class="chal${hit ? " done" : ""}">${hit ? "Matched ✓" : `Match the pink region. Its edge is ${L.T.map(t => SG[t.s].open ? "dashed" : "solid").join(" and ")}.`}</div>`; };
  const lastH = (L, Q) => L.pt && G.H > 380 ? `<div class="lastT">${L.pt ? `<div class="eqLine">${PTi(L.pt)}: ${Q.map(q => tstH(q, L.pt)).join(" ")}</div>` : ""}</div>` : "";
  const rubB = L => L.pts.length > 1 ? chip("rub", 1, "Rub out the points") : "";
  function liveCard(){
    const L = needLive(), Q = liveQ(L), K = S.q.kind, z = S.R.z;
    if(K === "story"){ const q = Q[0]; return `<div class="bigN sm">${iqH(q)}</div>${signs(L, L.s, true)}${stepr("T", `Total`, z.v(L.T), L.T <= z.a, L.T >= Math.floor(z.T * 1.4))}${L.pt ? `<div class="eqLine">${PTi(L.pt)}: ${EQ0(`${sumS(z, L.pt)} = ${nv(totS(z, L.pt))}`)}</div>${vsay(`${allIn(Q, L.pt) ? "✓" : "✗"} ${z.it} ${z.v(totS(z, L.pt))}: ${EQ0(`${nv(totS(z, L.pt))} ${sgH(L.s)} ${nv(L.T)}`)} is ${TR(allIn(Q, L.pt))}.`, allIn(Q, L.pt) ? "good" : "ask")}` : ""}<div class="ovBtns">${chip("all", 1, L.all ? "Only my points" : `Test every ${z.one}`)}${rubB(L)}${gBtn}</div>`; }
    if(K === "ride"){ const h = L.H[L.i], n = FOLK.filter(f => allIn(Q, [f[1], f[2]])), max = h.v === "x" ? 18 : 180, st = h.v === "x" ? 1 : 10; return `<div class="bigN sm">${Q.map(iqH).join(" and ")}</div>${L.H.length > 1 ? `<div class="ovBtns">${L.H.map((g, i) => chip("who", i, `Rule ${i + 1}: ${g.v === "x" ? "age" : "height"}`, i === L.i ? " on" : "")).join("")}</div>` : `<div class="ovBtns">${chip("v", "x", "Age", h.v === "x" ? " on" : "")}${chip("v", "y", "Height", h.v === "y" ? " on" : "")}</div>`}${signs(L, h.s, true)}${stepr("k", h.v === "x" ? "Age" : "Height", h.v === "x" ? vs(h.k) : `${vs(h.k)} cm`, h.k <= st, h.k >= max)}${vsay(`${n.length === 0 ? "Nobody" : n.length === FOLK.length ? "Everyone" : listAnd(n.map(f => f[0]))} ${n.length === 1 || !n.length || n.length === FOLK.length ? "is" : "are"} in.`)}${S.set.hard || L.H.length > 1 ? `<div class="ovBtns">${chip("two", L.H.length > 1 ? 0 : 1, L.H.length > 1 ? "Back to one rule" : "Add a second rule")}</div>` : ""}`; }
    if(L.H){ const h = L.H[L.i], two = L.H.length > 1; return `<div class="bigN sm">${two && L.H[0].v === L.H[1].v ? betH(L) : Q.map(iqH).join(" and ")}</div>${two ? `<div class="ovBtns">${L.H.map((g, i) => chip("who", i, `Edge ${i + 1}`, i === L.i ? " on" : "")).join("")}</div>` : `<div class="ovBtns">${chip("v", "x", LV("x"), h.v === "x" ? " on" : "")}${chip("v", "y", LV("y"), h.v === "y" ? " on" : "")}</div>`}${signs(L, h.s)}${stepr("k", `Edge ${EQ0(`${LV(h.v)} =`)}`, nv(h.k), h.k <= -9, h.k >= 9)}${chalH(L) || lastH(L, Q)}<div class="ovBtns">${pinkB(L)}${L.T ? "" : (S.set.hard || two ? chip("two", two ? 0 : 1, two ? "One edge" : "Add a second edge") : "") + rubB(L) + gBtn}</div>`; }
    const two = Q.length > 1, q = Q[L.i], alt = q.b && q.a; return `<div class="bigN sm">${Q.map((z, i) => two ? `<span class="${i ? "cP" : "cT"}">${iqH(z)}</span>` : iqH(z)).join("<br>")}</div>${two ? `<div class="ovBtns">${chip("who", 0, "First edge", L.i === 0 ? " on" : "")}${chip("who", 1, "Second edge", L.i ? " on" : "")}</div>` : ""}${signs(L, q.s)}${chalH(L) || lastH(L, Q)}<div class="ovBtns">${two ? "" : pinkB(L)}${L.T ? "" : (alt ? chip("form", L.f[L.i] === "y" ? "gen" : "y", L.f[L.i] === "y" ? `Write it as ${EQ0(`${LV("a")}${x_} + ${LV("b")}${y_}`)}` : `Put ${LV("y")} on its own`) : "") + chip("all", 1, L.all ? "Only my points" : "Test every point") + rubB(L) + gBtn}</div>`;
  }
  /* −1 < x ≤ 3 when the two edges make a strip; otherwise two inequalities */
  function betH(L){ const [a, b] = L.H.slice().sort((p, q) => p.k - q.k); return SG[a.s].big && !SG[b.s].big && a.k < b.k ? EQ0(`${nv(a.k)} ${sgH(SG[a.s].turn)} ${LV(a.v)} ${sgH(b.s)} ${nv(b.k)}`) : L.H.map(h => iqH(XQ(h.v, h.s, h.k))).join(" and "); }

  /* a region to match: from this level’s list */
  function newPink(L){
    const lv = S.set.lev, Q = liveQ(L); for(let i = 0; i < 60; i++){ let T; if(L.H){ const v = pick(["x", "y"]), k = rnd(-4, 4); T = L.H.length > 1 ? [XQ(v, pick([">", "≥"]), k - 1), XQ(v, pick(["<", "≤"]), k + rnd(1, 3))] : [XQ(v, pick(SGS), k)]; } else { const P = lv === "mix" ? pick([QD.sweet, QD.mild, QD.med, QD.med, QD.spicy, QR.mild, QR.med, QR.spicy]) : pick([QD[lv], QR[lv]].filter(Boolean)); T = [mk(pick(P))]; } if(T.every(t => !Q.some(q => sameQ(q, t))) && !(L.T && sameQ(L.T[0], T[0]))) return T; } return null;
  }
  /* on the grapher: the inequality, and the last point tested */
  function toGrapher(){ if(!window.MMTBeside) return; const L = needLive(), Q = liveQ(L), t = q => iqT(q).replace(/~/g, ""), st = S.q.kind === "story"; window.MMTBeside.open("grapher", Q.map((q, i) => ["e", t(q), i ? 3 : 2, 0, {}]).concat(L.pt ? [["e", `A(${nv(L.pt[0])}, ${nv(L.pt[1])})`, 4, 0, {}]] : []), st ? { x:S.R.z.win[0] * .5, y:S.R.z.win[1] * .5, a:S.R.z.win[0] * .62, b:S.R.z.win[1] * .62 } : { x:0, y:0, a:8, b:8 }); }

  /* ---------------- hands on the board ---------------- */
  const near1 = (F, v, i) => (i ? F.iy(v) : F.ix(v));
  function snapIn(p){ const F = G.F, K = S.q.kind, st = K === "story", x = Math.round(F.ix(p[0])), y = Math.round(F.iy(p[1])), in1 = (v, a, b) => clamp(v, Math.ceil(a + (st ? 0 : .15)), Math.floor(b - .15)); return [z0q(in1(x, F.x0, F.x1)), z0q(in1(y, F.y0, F.y1))]; }
  function putPt(L, p){ L.pts = L.pts.filter(z => !eqP(z, p)); L.pts.push(p); if(L.pts.length > 16) L.pts.shift(); L.pt = p; }
  const partAt = p => { const F = G.F, z = [F.ix(p[0]), F.iy(p[1])], Q = S.R.Q; return (isIn(Q[0], z) ? "t" : "f") + (isIn(Q[1], z) ? "t" : "f"); };
  const edgeD = (F, q, p) => { const E = clipL(F, lineQ(q), 0); return E ? dSeg(p, E[0], E[1]) : 1e9; };
  function handDown(p){
    const st = ST[S.step], F = G.F; if(!F || !st) return false;
    if(!liveOn()){
      if(!INW(p)) return false; if(st.id === "mine"){ if(mineP.q !== qKey) mineP = { q:qKey, P:[] }; const z = snapIn(p); mineP.P = mineP.P.filter(a => !eqP(a, z)); mineP.P.push(z); if(mineP.P.length > 30) mineP.P.shift(); REST.clear(); S.drag = { k:"mine" }; return true; }
      if(st.ask && S.votes[st.id] == null){ if(st.id === "both") vote(partAt(p)); else if(st.id === "side"){ const z = [F.ix(p[0]), F.iy(p[1])]; if(!onQ(S.R.iq, z)) vote(isIn(S.R.iq, z) ? "a" : "b"); } else if(st.id === "pt"){ const h = (G.pics || []).map(z => ({ z, d:dist(p, z.p) })).sort((a, b) => a.d - b.d)[0]; if(h && h.d < G.u * 2.6) vote(h.z.v); } } return false;
    }
    const L = needLive(), K = S.q.kind, Q = liveQ(L), h = hitHandle(p);
    if(h){ const i = +h.k.slice(1); S.drag = L.H ? { k:"k", i, d:L.H[i].v === "x" ? p[0] - h.x : p[1] - h.y } : { k:"h", i, d:[p[0] - h.x, p[1] - h.y] }; if(L.H) L.i = i; return true; }
    if(L.H){ const i = L.H.map((z, j) => ({ j, d:Math.abs(z.v === "x" ? p[0] - F.X(z.k) : p[1] - F.Y(z.k)) })).sort((a, b) => a.d - b.d)[0]; if(INW(p) && i.d < 15 && !(L.pt && dist(p, F.P(L.pt)) < G.u * .9)){ L.i = i.j; S.drag = { k:"k", i:i.j, d:0 }; return true; } }
    if(!INW(p)) return false; if(K === "ride") return false;
    if(L.pt && eqP(snapIn(p), L.pt)){ S.drag = { k:"pt" }; return true; }
    if(!L.H){ const i = Q.map((q, j) => ({ j, d:edgeD(F, q, p) })).sort((a, b) => a.d - b.d)[0], z = snapIn(p), onE = dist(F.P(z), p) < 9; if(i.d < 12 && !onE){ if(K === "story") S.drag = { k:"T" }; else { L.i = i.j; S.drag = { k:"e", i:i.j, p, E:L.E[i.j].map(z => z.slice()) }; } return true; } }
    putPt(L, snapIn(p)); S.drag = { k:"pt" }; return true;
  }
  function handMove(p){
    const D = S.drag, L = D && D.k !== "mine" ? needLive() : null, F = G.F; if(!L || !F) return; const K = S.q.kind;
    if(D.k === "pt"){ const z = snapIn(p); if(!eqP(z, L.pt)){ L.pts = L.pts.filter(a => a !== L.pt && !eqP(a, z)); L.pts.push(z); L.pt = z; } return; }
    if(D.k === "T"){ L.T = clamp(Math.round(S.R.z.a * F.ix(p[0]) + S.R.z.b * F.iy(p[1])), S.R.z.a, Math.floor(S.R.z.T * 1.4)); return; }
    if(D.k === "k"){ const h = L.H[D.i], x = h.v === "x", ride = K === "ride", v = x ? F.ix(p[0] - D.d) : F.iy(p[1] - D.d), st = ride && !x ? 10 : 1, lo = ride ? st : Math.ceil((x ? F.x0 : F.y0) + .6), hi = ride ? (x ? 18 : 180) : Math.floor((x ? F.x1 : F.y1) - .6); h.k = z0q(clamp(Math.round(v / st) * st, lo, hi)); return; }
    if(D.k === "h"){ const z = snapIn([p[0] - D.d[0], p[1] - D.d[1]]), E = L.E[L.i], o = E[1 - D.i]; if(!eqP(z, o)) E[D.i] = z; return; }
    if(D.k === "e"){ const dx = Math.round((p[0] - D.p[0]) / F.sx), dy = Math.round((D.p[1] - p[1]) / F.sy), E = D.E.map(z => [z[0] + dx, z[1] + dy]); if(E.every(z => z[0] > F.x0 + .4 && z[0] < F.x1 - .4 && z[1] > F.y0 + .4 && z[1] < F.y1 - .4)) L.E[D.i] = E; }
  }
  function handUp(){ S.dragged = null; }
  function handOver(p){
    const st = ST[S.step], F = G.F; if(!F || !st) return ""; if(!liveOn()) return INW(p) && (st.id === "mine" ? "cross" : st.ask && S.votes[st.id] == null && ["both", "side"].includes(st.id) ? "pointer" : st.id === "pt" && st.ask && S.votes.pt == null && (G.pics || []).some(z => dist(p, z.p) < G.u * 1.6) ? "pointer" : "") || "";
    const L = needLive(), Q = liveQ(L); if(hitHandle(p)) return "grab"; if(!INW(p)) return ""; if(L.H && L.H.some(z => Math.abs(z.v === "x" ? p[0] - F.X(z.k) : p[1] - F.Y(z.k)) < 15)) return "grab"; if(S.q.kind === "ride") return ""; if(L.pt && eqP(snapIn(p), L.pt)) return "grab"; return !L.H && Q.some(q => edgeD(F, q, p) < 12) ? "grab" : "cross";
  }
  function onAct(act, v){
    if(act === "mrub"){ mineP = { q:qKey, P:[] }; REST.clear(); draw(); return; } if(!liveOn()) return; const L = needLive(), d = +v, z = S.R.z, K = S.q.kind;
    if(act === "sg"){ if(K === "story") L.s = v; else if(L.H) L.H[L.i].s = v; else { const q = liveQ(L)[L.i], E = L.E[L.i]; L.side[L.i] = { left:leftOf(Object.assign({}, q, { s:v }), E[0], E[1]), open:SG[v].open }; } }
    else if(act === "T") L.T = clamp(L.T + d, z.a, Math.floor(z.T * 1.4)); else if(act === "k"){ const h = L.H[L.i], st = K === "ride" && h.v === "y" ? 10 : 1; h.k = K === "ride" ? clamp(h.k + d * st, st, h.v === "x" ? 18 : 180) : clamp(h.k + d, -9, 9); if(K !== "ride"){ const W = G.F, x = h.v === "x"; h.k = z0q(clamp(h.k, Math.ceil((x ? W.x0 : W.y0) + .6), Math.floor((x ? W.x1 : W.y1) - .6))); } }
    else if(act === "v"){ const h = L.H[L.i]; if(h.v !== v){ h.v = v; if(K === "ride") h.k = v === "x" ? 12 : 120; } } else if(act === "who") L.i = d; else if(act === "form") L.f[L.i] = v; else if(act === "all") L.all = !L.all; else if(act === "rub"){ L.pts = L.pt ? [L.pt] : []; }
    else if(act === "two"){ if(!d) { L.H = [L.H[L.i]]; L.i = 0; } else { const h = L.H[0]; L.H.push(K === "ride" ? { v:h.v === "x" ? "y" : "x", s:"≥", k:h.v === "x" ? 120 : 8 } : { v:h.v, s:SG[h.s].turn, k:clamp(h.k + (SG[h.s].big ? 3 : -3), -6, 6) }); L.i = 1; } L.T = null; }
    else if(act === "pink") L.T = d ? newPink(L) : null; else if(act === "grapher"){ toGrapher(); return; }
    draw();
  }
  function dynText(){ return null; }
  function liveKey(e){ if(!liveOn() || !L1()) return false; const d = e.key === "ArrowUp" ? 1 : e.key === "ArrowDown" ? -1 : 0; if(!d) return false; const L = needLive(); if(S.q.kind === "story") onAct("T", d); else if(L.H) onAct("k", d); else return false; return true; }
  const L1 = () => true;

  /* ---------------- the question card ---------------- */
  function cardParts(){
    const q = S.q, R = S.R, W = (w, h, u) => cardFig(w, h, u), K = q.kind;
    if(K === "story") return { t:R.z.t, s:R.z.sub, slot:R.z.say, fig:W(470, 236, 11.5), note:R.z.ask };
    if(K === "ride") return { t:R.z.t, s:"A rule about one number. Made-up people", slot:R.z.say, fig:W(470, 236, 11.5), note:R.z.ask };
    if(K === "plain") return { t:"Test the points", s:"True or not true?", slot:R0H(q, iqH(R.iq)), fig:W(470, 236, 11.5), note:"Which points make it true? Where are they all?" };
    if(K === "draw") return { t:"Draw the region", s:"The edge, then the side", slot:R0H(q, iqH(R.iq)), fig:W(470, 236, 11.5), note:"Where is the edge? Is it solid or dashed? Which side do you shade?" };
    if(K === "two") return { t:"Two at once", s:"Going further", slot:`${iqH(R.Q[0])} and ${iqH(R.Q[1])}`, fig:W(470, 236, 11.5), note:"Where are both of them true?" };
    if(K === "one") return { t:`Just ${LV(R.v)}`, s:"From a number line to the plane", slot:oneH(R.v, R.iq.s, R.iq.c, R.w), fig:W(470, 236, 11.5), note:"Which points on the plane make it true?" };
    if(K === "strip") return { t:"Between two numbers", s:"From a number line to the plane", slot:EQ0(betwH(R, LV(R.v))), fig:W(470, 236, 11.5), note:"Which points on the plane make it true?" };
    return { t:"Read the region", s:"From the picture to the inequality", slot:"Which inequality has this region?", fig:W(470, 236, 11.5), note:"Look at the edge, then test a point in the shading." };
  }
  const R0H = (q, h) => q.was ? `${q.was}` : h;
  return {
      reset(){ lastSvg = ""; REST.clear(); HOLD.clear(); },
      get $(){ return $; },
      get ALL(){ return ALL; },
      get BANK(){ return BANK; },
      get BAR(){ return BAR; },
      get CB(){ return CB; },
      get CC(){ return CC; },
      get CI(){ return CI; },
      get CO(){ return CO; },
      get CODE(){ return CODE; },
      get COL(){ return COL; },
      get CP(){ return CP; },
      get CT(){ return CT; },
      get DEF0(){ return DEF0; },
      get DEFQ(){ return DEFQ; },
      get DIR8(){ return DIR8; },
      get EQ(){ return EQ; },
      get EQ0(){ return EQ0; },
      get FOLK(){ return FOLK; },
      get FONTS(){ return FONTS; },
      get FP(){ return FP; },
      get FR(){ return FR; },
      get FRX(){ return FRX; },
      get G(){ return G; },
      get GR(){ return GR; },
      get HIDE(){ return HIDE; },
      get HOLD(){ return HOLD; },
      get HTC(){ return HTC; },
      get Hn(){ return Hn; },
      get IDX(){ return IDX; },
      get INF(){ return INF; },
      get INW(){ return INW; },
      get IQ(){ return IQ; },
      get IV(){ return IV; },
      get I_(){ return I_; },
      get L1(){ return L1; },
      get LASTB(){ return LASTB; },
      get LEV(){ return LEV; },
      get LM(){ return LM; },
      get LN(){ return LN; },
      get LV(){ return LV; },
      get MC(){ return MC; },
      get MI(){ return MI; },
      get MINUS(){ return MINUS; },
      get NB(){ return NB; },
      get NOT(){ return NOT; },
      get NUM(){ return NUM; },
      get O(){ return O; },
      get OVS(){ return OVS; },
      get PN(){ return PN; },
      get PT(){ return PT; },
      get PTi(){ return PTi; },
      get PTn(){ return PTn; },
      get PTp(){ return PTp; },
      get PU(){ return PU; },
      get Q1(){ return Q1; },
      get Q2(){ return Q2; },
      get QB(){ return QB; },
      get QD(){ return QD; },
      get QP(){ return QP; },
      get QR(){ return QR; },
      get R0H(){ return R0H; },
      get RAD(){ return RAD; },
      get REG(){ return REG; },
      get REST(){ return REST; },
      get REVEAL(){ return REVEAL; },
      get RIDE(){ return RIDE; },
      get RU(){ return RU; },
      get RUS(){ return RUS; },
      get RV(){ return RV; },
      get RW(){ return RW; },
      get S(){ return S; },
      get SENT(){ return SENT; },
      get SET0(){ return SET0; },
      get SETV(){ return SETV; },
      get SG(){ return SG; },
      get SGS(){ return SGS; },
      get SOFT(){ return SOFT; },
      get SQ(){ return SQ; },
      get ST(){ return ST; },
      get STEPL(){ return STEPL; },
      get STO(){ return STO; },
      get STORE(){ return STORE; },
      get TABS(){ return TABS; },
      get TAG(){ return TAG; },
      get TL(){ return TL; },
      get TR(){ return TR; },
      get TW(){ return TW; },
      get UP(){ return UP; },
      get VF(){ return VF; },
      get WALL(){ return WALL; },
      get WH(){ return WH; },
      get WIDE(){ return WIDE; },
      get WL(){ return WL; },
      get WO(){ return WO; },
      get WT(){ return WT; },
      get XQ(){ return XQ; },
      get YP(){ return YP; },
      get YQ(){ return YQ; },
      get absR(){ return absR; },
      get addCols(){ return addCols; },
      get addWhy(){ return addWhy; },
      get allIn(){ return allIn; },
      get alongF(){ return alongF; },
      get asDec(){ return asDec; },
      get asY(){ return asY; },
      get askOf(){ return askOf; },
      get atRest(){ return atRest; },
      get atS(){ return atS; },
      get axAt(){ return axAt; },
      get axB(){ return axB; },
      get axC(){ return axC; },
      get axN(){ return axN; },
      get axP(){ return axP; },
      get axesS(){ return axesS; },
      get backS(){ return backS; },
      get barH(){ return barH; },
      get barS(){ return barS; },
      get bareSum(){ return bareSum; },
      get barsS(){ return barsS; },
      get betH(){ return betH; },
      get betwH(){ return betwH; },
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
      get clipL(){ return clipL; },
      get cmpH(){ return cmpH; },
      get cmpS(){ return cmpS; },
      get cmpT(){ return cmpT; },
      get cnt(){ return cnt; },
      get cntH(){ return cntH; },
      get cntO(){ return cntO; },
      get coW(){ return coW; },
      get crossD(){ return crossD; },
      get crossOf(){ return crossOf; },
      get curId(){ return curId; },
      get curveS(){ return curveS; },
      get cutP(){ return cutP; },
      get dM(){ return dM; },
      get dSeg(){ return dSeg; },
      get dashA(){ return dashA; },
      get decE(){ return decE; },
      get decS(){ return decS; },
      get declutter(){ return declutter; },
      get denQ(){ return denQ; },
      get derive(){ return derive; },
      get dirV(){ return dirV; },
      get disc(){ return disc; },
      get dist(){ return dist; },
      get dol(){ return dol; },
      get doneS(){ return doneS; },
      get dotS(){ return dotS; },
      get dotsS(){ return dotsS; },
      get draw(){ return draw; },
      get dynText(){ return dynText; },
      get ease(){ return ease; },
      get easeOf(){ return easeOf; },
      get edgeAsk(){ return edgeAsk; },
      get edgeD(){ return edgeD; },
      get edgeH(){ return edgeH; },
      get edgeS(){ return edgeS; },
      get edgeT(){ return edgeT; },
      get endL(){ return endL; },
      get endNear(){ return endNear; },
      get endS(){ return endS; },
      get eqH(){ return eqH; },
      get eqLabS(){ return eqLabS; },
      get eqP(){ return eqP; },
      get eqParts(){ return eqParts; },
      get eqR(){ return eqR; },
      get eqT(){ return eqT; },
      get esc(){ return esc; },
      get exB(){ return exB; },
      get exH(){ return exH; },
      get exact(){ return exact; },
      get f1(){ return f1; },
      get f_(){ return f_; },
      get firstBad(){ return firstBad; },
      get firstLive(){ return firstLive; },
      get frame(){ return frame; },
      get fromAB(){ return fromAB; },
      get fv(){ return fv; },
      get fx(){ return fx; },
      get gBtn(){ return gBtn; },
      get gcd(){ return gcd; },
      get genQ(){ return genQ; },
      get geoW(){ return geoW; },
      get goodP(){ return goodP; },
      get gpS(){ return gpS; },
      get growSteps(){ return growSteps; },
      get grows(){ return grows; },
      get handDown(){ return handDown; },
      get handMove(){ return handMove; },
      get handOver(){ return handOver; },
      get handUp(){ return handUp; },
      get hdl1(){ return hdl1; },
      get hdlAt(){ return hdlAt; },
      get hdlS(){ return hdlS; },
      get headA(){ return headA; },
      get hex3(){ return hex3; },
      get hitB(){ return hitB; },
      get hitT(){ return hitT; },
      get idAt(){ return idAt; },
      get inIv(){ return inIv; },
      get inp(){ return inp; },
      get intS(){ return intS; },
      get iqH(){ return iqH; },
      get iqT(){ return iqT; },
      get iqW(){ return iqW; },
      get isHex(){ return isHex; },
      get isIn(){ return isIn; },
      get isInt(){ return isInt; },
      get isS(){ return isS; },
      get itx(){ return itx; },
      get ivH(){ return ivH; },
      get ivKey(){ return ivKey; },
      get ivT(){ return ivT; },
      get ivW(){ return ivW; },
      get lastH(){ return lastH; },
      get lastK(){ return lastK; },
      get lastStep(){ return lastStep; },
      get lastSvg(){ return lastSvg; },
      get lattS(){ return lattS; },
      get lattice(){ return lattice; },
      get layoutBoard(){ return layoutBoard; },
      get lblS(){ return lblS; },
      get leftM(){ return leftM; },
      get leftOf(){ return leftOf; },
      get lerp(){ return lerp; },
      get lerp2(){ return lerp2; },
      get lhs(){ return lhs; },
      get linH(){ return linH; },
      get linS(){ return linS; },
      get linT(){ return linT; },
      get linW(){ return linW; },
      get lineQ(){ return lineQ; },
      get lineS(){ return lineS; },
      get listAnd(){ return listAnd; },
      get liveCard(){ return liveCard; },
      get liveD(){ return liveD; },
      get liveKey(){ return liveKey; },
      get liveOn(){ return liveOn; },
      get liveQ(){ return liveQ; },
      get liveTestS(){ return liveTestS; },
      get liveW(){ return liveW; },
      get lnS(){ return lnS; },
      get lw(){ return lw; },
      get makeQ(){ return makeQ; },
      get met(){ return met; },
      get metr(){ return metr; },
      get mineCard(){ return mineCard; },
      get mineP(){ return mineP; },
      get mineS(){ return mineS; },
      get miniGraph(){ return miniGraph; },
      get miniN(){ return miniN; },
      get miniP(){ return miniP; },
      get miniS(){ return miniS; },
      get mixC(){ return mixC; },
      get mixF(){ return mixF; },
      get mixV(){ return mixV; },
      get mixW(){ return mixW; },
      get mk(){ return mk; },
      get money(){ return money; },
      get nTicks(){ return nTicks; },
      get nb(){ return nb; },
      get near1(){ return near1; },
      get nearP(){ return nearP; },
      get needLive(){ return needLive; },
      get neg(){ return neg; },
      get newF(){ return newF; },
      get newPink(){ return newPink; },
      get nice(){ return nice; },
      get nlS(){ return nlS; },
      get numH(){ return numH; },
      get numT(){ return numT; },
      get numV(){ return numV; },
      get nv(){ return nv; },
      get okQ(){ return okQ; },
      get onAct(){ return onAct; },
      get onEdge(){ return onEdge; },
      get onLine(){ return onLine; },
      get onQ(){ return onQ; },
      get onStepDone(){ return onStepDone; },
      get onVote(){ return onVote; },
      get oneH(){ return oneH; },
      get oneText(){ return oneText; },
      get optsL(){ return optsL; },
      get orders(){ return orders; },
      get othN(){ return othN; },
      get outcomeOf(){ return outcomeOf; },
      get ovFor(){ return ovFor; },
      get ownTidy(){ return ownTidy; },
      get pairH(){ return pairH; },
      get partAt(){ return partAt; },
      get partsOf(){ return partsOf; },
      get pg(){ return pg; },
      get pgS(){ return pgS; },
      get pick(){ return pick; },
      get pillS(){ return pillS; },
      get pinkB(){ return pinkB; },
      get pinkS(){ return pinkS; },
      get plS(){ return plS; },
      get plain(){ return plain; },
      get plane3(){ return plane3; },
      get planeAt(){ return planeAt; },
      get planeF(){ return planeF; },
      get planeMix(){ return planeMix; },
      get planeNow(){ return planeNow; },
      get planeS(){ return planeS; },
      get plotAt(){ return plotAt; },
      get plotF(){ return plotF; },
      get ptS(){ return ptS; },
      get ptSum(){ return ptSum; },
      get ptT(){ return ptT; },
      get putPt(){ return putPt; },
      get qSig(){ return qSig; },
      get qn(){ return qn; },
      get r6(){ return r6; },
      get rat(){ return rat; },
      get ratH(){ return ratH; },
      get ratT(){ return ratT; },
      get rawS(){ return rawS; },
      get rayEnd(){ return rayEnd; },
      get rayS(){ return rayS; },
      get rcB(){ return rcB; },
      get rcOf(){ return rcOf; },
      get readIq(){ return readIq; },
      get readL(){ return readL; },
      get readPairs(){ return readPairs; },
      get readRule(){ return readRule; },
      get recTable(){ return recTable; },
      get reduceMotion(){ return reduceMotion; },
      get regP(){ return regP; },
      get regS(){ return regS; },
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
      get rubB(){ return rubB; },
      get runStep(){ return runStep; },
      get runsOf(){ return runsOf; },
      get rv(){ return rv; },
      get sameL(){ return sameL; },
      get sameQ(){ return sameQ; },
      get save(){ return save; },
      get sayIt(){ return sayIt; },
      get scOne(){ return scOne; },
      get scPlane(){ return scPlane; },
      get scRide(){ return scRide; },
      get scStory(){ return scStory; },
      get sceneAt(){ return sceneAt; },
      get sceneRaw(){ return sceneRaw; },
      get seg(){ return seg; },
      get setAB(){ return setAB; },
      get setChips(){ return setChips; },
      get setT(){ return setT; },
      get setTab(){ return setTab; },
      get sgH(){ return sgH; },
      get shadS(){ return shadS; },
      get shufBy(){ return shufBy; },
      get shuffle(){ return shuffle; },
      get sideBy(){ return sideBy; },
      get sideW(){ return sideW; },
      get signed(){ return signed; },
      get signs(){ return signs; },
      get slipE(){ return slipE; },
      get snapIn(){ return snapIn; },
      get snapP(){ return snapP; },
      get stairS(){ return stairS; },
      get stepFor(){ return stepFor; },
      get stepMax(){ return stepMax; },
      get stepS(){ return stepS; },
      get stepr(){ return stepr; },
      get stepsDraw(){ return stepsDraw; },
      get stepsFor(){ return stepsFor; },
      get stepsOne(){ return stepsOne; },
      get stepsPlain(){ return stepsPlain; },
      get stepsRead(){ return stepsRead; },
      get stepsRide(){ return stepsRide; },
      get stepsStory(){ return stepsStory; },
      get stepsStrip(){ return stepsStrip; },
      get stepsTwo(){ return stepsTwo; },
      get stopLive(){ return stopLive; },
      get subH(){ return subH; },
      get sumS(){ return sumS; },
      get svgM(){ return svgM; },
      get tabX(){ return tabX; },
      get takeA(){ return takeA; },
      get testH(){ return testH; },
      get testedS(){ return testedS; },
      get tickS(){ return tickS; },
      get ticks(){ return ticks; },
      get tidyAsk(){ return tidyAsk; },
      get tidyV(){ return tidyV; },
      get tile(){ return tile; },
      get tiles(){ return tiles; },
      get tipOf(){ return tipOf; },
      get tkD(){ return tkD; },
      get toGrapher(){ return toGrapher; },
      get toR(){ return toR; },
      get tog(){ return tog; },
      get told(){ return told; },
      get topHs(){ return topHs; },
      get topRes(){ return topRes; },
      get topSig(){ return topSig; },
      get totS(){ return totS; },
      get triS(){ return triS; },
      get tsp(){ return tsp; },
      get tstH(){ return tstH; },
      get twoOn(){ return twoOn; },
      get two_(){ return two_; },
      get txS(){ return txS; },
      get txW(){ return txW; },
      get uni(){ return uni; },
      get unit2(){ return unit2; },
      get upS(){ return upS; },
      get valsS(){ return valsS; },
      get verdict(){ return verdict; },
      get vertS(){ return vertS; },
      get vs(){ return vs; },
      get vsay(){ return vsay; },
      get waitS(){ return waitS; },
      get wake(){ return wake; },
      get wallsOf(){ return wallsOf; },
      get whyOff(){ return whyOff; },
      get winOf(){ return winOf; },
      get winQ(){ return winQ; },
      get workQ(){ return workQ; },
      get x_(){ return x_; },
      get yOf(){ return yOf; },
      get y_(){ return y_; },
      get ynumS(){ return ynumS; },
      get z0q(){ return z0q; },
      get zigF(){ return zigF; }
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
   REGIONS — an inequality is a test for a point. Test one, and a whole
   side of the edge is settled: the edge, solid or dashed, and the side.
   ===================================================================== */
const VRS = { t:"Test points", d:"Draw it", o:"Just x or y", r:"Read it", w:"The rule for a ride" };
const sgw = s => WD.SG[s].w, IH = q => WD.iqH(q), EH = q => WD.edgeH(q), OPN = q => WD.SG[q.s].open, LHX = q => EQ0(WD.linH ? WD.linH(q.a, q.b) : ""), mkQ = e => WD.mk(e);
const DOL = n => `$${nv(n)}`, twoS = (q, p) => q.f === "y" ? [p[1], r6(-q.a * p[0] + q.c)] : [WD.lhs(q, p), q.c];
const swapS = s => ({ "<":"≤", "≤":"<", ">":"≥", "≥":">" })[s], withS = (q, s) => Object.assign({}, q, { s });
const isT = (q, p) => cmpQ(q, p), cmpT = (q, p) => { const [l, r] = twoS(q, p); return EQ0(`${nv(l)} ${sgQ(q.s)} ${nv(r)}`); };
/* a point put into it: "2 × 3 + 3 × 1 = 9, and 9 > 6 is true" */
const workH = (q, p) => { const w = WD.ptSum(q, p), [l, r] = twoS(q, p), v = q.f === "y" ? r : l, bare = WD.bareSum ? WD.bareSum(q) : false; return `${bare ? "" : `${EQ0(`${w} = ${nv(v)}`)}, and `}${cmpT(q, p)} is ${isT(q, p) ? "true" : "not true"}`; };
/* which side, said in one sentence */
const sideW = q => q.b === 0 ? (q.s === ">" || q.s === "≥") === q.a > 0 ? "to the right of" : "to the left of" : (q.s === ">" || q.s === "≥") === q.b > 0 ? "above" : "below";
const whyD = (q, win) => { const p = tpQ(q, win); return `The edge is ${EH(q)}. It is ${OPN(q) ? "dashed, because points on it are not in it" : "solid, because points on it are in it too"}. Test ${PTH(p)}: ${workH(q, p)}, so shade the side ${isT(q, p) ? `with ${PTH(p)}` : `without ${PTH(p)}`}: ${sideW(q)} the edge.`; };
const DQ = (l, e, kind) => ({ tab:2, kind:kind || "draw", l, e });

/* ---------- Sweet: a rule about people ---------- */
function rsRide(level){
  const i = rnd(0, WD.RIDE.length - 1), z = WD.RIDE[i], iq = WD.XQ(z.v, z.s, z.k), P = shuffle(WD.FOLK), v = p => z.v === "x" ? p[1] : p[2], on = P.find(p => v(p) === z.k), yes = P.filter(p => isT(iq, [p[1], p[2]]) && p !== on), no = P.filter(p => !isT(iq, [p[1], p[2]]) && p !== on), R = [on, yes[0], yes[1], no[0], no[1]].filter(Boolean).slice(0, 4);
  return SORTQ(WDQ({ tab:3, kind:"ride", i }, { cat:"rs-ride", key:"rd" + i, start:"one", stop:"one", only:["one"], only2:["one", "all", "matter", "edge", "rule"], view:VRS.w, q:`${z.say} ${z.ask}`, nudge:`Only the ${z.v === "x" ? "age" : "height"} matters.`, why:() => `The rule is ${IH(iq)}: ${z.rule}.${on ? ` Someone who is exactly ${z.v === "x" ? `${z.k} years old` : `${z.k} cm tall`} is ${isT(iq, [on[1], on[2]]) ? "in" : "out"}.` : ""} The ${z.v === "x" ? "height" : "age"} can be anything.` }), R.map(p => [`${p[1]} years old, ${p[2]} cm tall`, isT(iq, [p[1], p[2]]) ? "y" : "n"]), [["y", "Yes"], ["n", "No"]]);
}
/* ---------- test a point: the number first, then true or not ---------- */
function rsTest(level){
  if(level === "sweet"){
    const z = pick(WD.STO), q = WD.IQ(z.a, z.b, z.T, z.s), W = z.win; let p; do p = [rnd(1, Math.min(9, W[0] - 2)), rnd(1, Math.min(8, W[1] - 2))]; while(p[0] === p[1] || Math.abs(z.a * p[0] + z.b * p[1] - z.T) > 9); const v = z.a * p[0] + z.b * p[1], ok = isT(q, p), c = (n, w) => `${n} ${n === 1 ? w[0] : w[1]}`;
    return FORMQ(WDQ({ tab:1, kind:"story", id:z.id }, { cat:"rs-test", key:"ts" + z.id, start:"one", stop:"one", only:["one"], only2:["one", "all", "edge", "rule"], view:VRS.t, calc:false, q:`${z.say} ${z.can(c(p[0], z.x), c(p[1], z.y))}`, why:() => `${EQ0(`${z.a} × ${cB(p[0])} + ${z.b} × ${cO(p[1])} = ${v}`)}, and ${EQ0(`${v} ${sgQ(z.s)} ${z.T}`)} is ${ok ? "true" : "not true"}.` }), [
      rowNum(cap(z.whatN).replace(/^Cost$/, "The cost").replace(/^(Score|Total|Mass|Number of seats|Length of cloth)$/, m => "The " + m.toLowerCase()), v, { unit:{ pies:"dollars", cakes:"dollars", hoops:"points", trolley:"kg", seats:"seats", cloth:"m" }[z.id], slips:slipL(v, [[z.a * p[1] + z.b * p[0], `Check which is which: ${c(p[0], z.x)} and ${c(p[1], z.y)}.`], [(z.a + z.b) * (p[0] + p[1]), `Work out the ${z.x[1]} and the ${z.y[1]} separately, then add.`]]) }), rowYN("So the answer is", ok, `Is ${v} ${sgw(z.s)} ${z.T}?`)]);
  }
  const e = pick({ mild:[[1, 1, 4, ">"], [2, 1, 6, "<"], [1, 2, 4, "≥"], [2, 3, 6, ">"], [3, 2, 12, "≤"]], medium:[["y", 2, -1, ">"], ["y", -1, 3, "≤"], [2, -1, 4, ">"], [3, -2, 6, "<"], ["y", 1, 2, "≥"]] }[level] || [[2, -1, 3, ">"]]), q = mkQ(e), yf = q.f === "y", P = []; for(let x = -3; x <= 5; x++) for(let y = -4; y <= 5; y++) if(x && y && Math.abs(x) !== Math.abs(y) && Math.abs(q.a * x + q.b * y - q.c) <= 4 && (level === "mild" ? x > 0 || y > 0 : x < 0 || y < 0)) P.push([x, y]);
  const near = P.filter(p => near0(q.a * p[0] + q.b * p[1], q.c)), p = Math.random() < .25 && near.length ? pick(near) : pick(P), [l, r] = twoS(q, p), v = yf ? r : l, ok = isT(q, p), sw = twoS(q, [p[1], p[0]]);
  return FORMQ(WDQ({ tab:1, kind:"plain", l:level === "mild" ? "mild" : "med", e }, { cat:"rs-test", key:"tp" + e.join(), start:"one", stop:"one", only:["one"], only2:["one", "on", "all", "edge", "fill"], view:VRS.t, q:`Does the point ${PTH(p)} make ${IH(q)} true?`, why:() => `Put in ${NW(`${X_} = ${nv(p[0])}`)} and ${NW(`${Y_} = ${nv(p[1])}`)}: ${workH(q, p)}.${near0(l, r) ? ` The point is on the edge, and ${OPN(q) ? `${sgQ(q.s)} leaves the edge out` : `${q.s} lets the edge in`}.` : ""}` }), [
    rowNum(yf ? `The value of ${EQ0(WD.linW ? WD.linW(r6(-q.a), 0, X_, Y_, q.c) : "")}` : `The value of ${LHX(q)}`, v, { neg:v < 0, slips:slipL(v, [[yf ? sw[1] : sw[0], `In ${PTH(p)}, ${X_} is ${nv(p[0])} and ${Y_} is ${nv(p[1])}.`], [yf ? r6(q.a * p[0] + q.c) : r6(q.a * p[0] - q.b * p[1]), "Check the signs."]]) }), rowYN("Is it true?", ok, near0(l, r) ? `Both sides are ${nv(l)}. Does the sign ${sgQ(q.s)} allow that?` : `Compare them: is ${nv(l)} ${sgw(q.s)} ${nv(r)}?`)]);
}
/* ---------- draw it ---------- */
const DRB = {
  sweet:[[1, 1, 4, ">"], [1, 1, 3, "≤"], [1, 1, 2, "≥"], [1, 1, 5, "<"], [2, 1, 6, "<"], [1, 2, 6, "≥"]],
  mild:[[2, 3, 6, ">"], [3, 2, 6, "≤"], [1, 2, 4, "<"], [2, 1, 4, "≥"], [1, 1, 4, "≤"], [3, 1, 3, ">"]],
  medium:[["y", 2, 1, ">"], ["y", -1, 3, "≤"], ["y", .5, -1, "<"], [1, -1, 2, "≤"], ["y", 1, -2, "≥"], ["y", -2, 4, "<"], [3, 4, 12, ">"]],
  spicy:[[2, -3, 6, ">"], [-1, 2, 4, "<"], [3, -2, 0, "≥"], [4, -3, 12, "≤"], [-2, -1, 4, "<"], [1, -2, -4, "≥"], [2, -1, 0, "<"]]
};
const winR = q => { const p = [[0, 0]]; if(q.a) p.push([q.c / q.a, 0]); if(q.b) p.push([0, q.c / q.b]); const m = Math.max(5, ...p.flat().map(v => Math.ceil(Math.abs(v)) + 1)); return [-Math.min(m, 6), Math.min(m, 6), -Math.min(m, 6), Math.min(m, 6)]; };
function rsDraw(level){
  const q = mkQ(pick(DRB[level])), win = winR(q), sw = level === "sweet";
  return regionQ({ cat:"rs-draw", key:"dr", q:sw ? `The edge is ${EH(q)}. Finish the picture of ${IH(q)}: choose solid or dashed, then shade a side.` : `Draw ${IH(q)}.`, why:() => whyD(q, win) }, q, win, sw);
}
/* ---------- just x or just y ---------- */
const ONB = { sweet:[["x", ">", 2], ["y", "≤", 3], ["x", "≤", -1], ["y", ">", -2]], mild:[["x", ">", 2], ["y", "≤", 3], ["x", "≤", -1], ["y", ">", -2], ["x", "<", 4], ["y", "≥", 1]], medium:[["y", "<", 3, ["rev"]], ["x", ">", 3, ["mul", 2]], ["x", "≤", 3, ["add", 1]], ["y", "≥", 2, ["mul", 3]], ["x", "≥", -1, ["rev"]]], spicy:[["x", ">", -3, ["mul", -2]], ["y", "≤", 3, ["neg", 4]], ["y", "<", -2, ["mul", -3]], ["x", "≥", -2, ["mul", -1]]] };
const tidyW = (v, s, k, w) => { const V = LV(v), T = WD.SG[s].turn; return !w ? "" : w[0] === "rev" ? `${nv(k)} is ${sgw(T)} ${V}, so ${V} is ${sgw(s)} ${nv(k)}: ${IH(WD.XQ(v, s, k))}. ` : w[0] === "mul" ? `Divide both sides by ${nv(w[1])}${w[1] < 0 ? ", and <b>the sign turns round</b>" : ""}: ${IH(WD.XQ(v, s, k))}. ` : w[0] === "add" ? `Take away ${w[1]}: ${IH(WD.XQ(v, s, k))}. ` : `${V} can be at most ${nv(k)}: ${IH(WD.XQ(v, s, k))}. `; };
function rsOne(level){
  const [v, s, k, w] = pick(ONB[level]), q = WD.XQ(v, s, k), H = WD.oneH(v, s, k, w), win = [-6, 6, -6, 6], why = () => `${tidyW(v, s, k, w)}Every point on the edge has ${EQ0(`${LV(v)} = ${nv(k)}`)}, so it is ${v === "x" ? "upright" : "flat"}. It is ${OPN(q) ? "dashed" : "solid"}, and the shading is ${sideW(q)} it. ${LV(v === "x" ? "y" : "x")} can be anything.`;
  if(level === "sweet"){ const ov = v === "x" ? "y" : "x", w4 = [-4.6, 4.6, -4.6, 4.6], O = [q, WD.XQ(ov, s, k), WD.XQ(v, WD.SG[s].turn, k), WD.XQ(v, swapS(s), k)], big = q.s === ">" || q.s === "≥"; return MC(WDQ({ tab:3, kind:"one", l:"mild", e:[v, s, k] }, { cat:"rs-one", key:"o1", gph:true, two:true, start:"nl", stop:"nl", only:["nl"], only2:["nl", "pt", "grow", "edge"], view:VRS.o, q:`Which picture is ${H}?`, opts:O.map(z => GOPT(miniF(w4, [{ reg:[z] }, { edge:z, sw:2.6 }], { H:112 }), `Shaded ${sideW(z)} ${plainT(EH(z))}, ${OPN(z) ? "dashed" : "solid"}`)), whys:[null, `On that edge it is ${LV(ov)} that is always ${nv(k)}.`, `Test a point in the shading. Is its ${LV(v)} ${sgw(s)} ${nv(k)}?`, `That is the right side. Is ${nv(k)} itself allowed? ${sgQ(s)} says ${OPN(q) ? "no, so the edge is dashed" : "yes, so the edge is solid"}.`], why })); }
  return regionQ({ cat:"rs-one", key:"od" + (w ? w[0] : ""), q:`Draw ${H} on the number plane.`, why }, q, win, false);
}
/* ---------- place some points ---------- */
function rsPts(level){
  const e = pick({ sweet:[[1, 1, 4, ">"], [1, 1, 5, "<"], [1, 1, 3, "≥"]], mild:[[2, 1, 6, "<"], [1, 2, 6, "≥"], [2, 1, 4, ">"]], medium:[["y", 2, -1, ">"], ["y", -1, 2, "≤"], [2, -1, 3, "<"]], spicy:[[2, -3, 6, ">"], [-1, 2, 4, "≤"], [3, -2, 6, "<"], [1, -2, -4, "≥"]] }[level]), q = mkQ(e), win = [-6, 6, -6, 6], neg = level !== "sweet", onP = []; for(let x = -6; x <= 6; x++) for(let y = -6; y <= 6; y++) if(near0(q.a * x + q.b * y, q.c)) onP.push([x, y]);
  const inP = []; for(let x = -6; x <= 6; x++) for(let y = -6; y <= 6; y++) if(isT(q, [x, y]) && !near0(q.a * x + q.b * y, q.c) && (!neg || x < 0 || y < 0)) inP.push([x, y]); const A = [pick(inP), pick(inP.filter(p => p[0] % 2)) || inP[1]].concat([onP[Math.floor(onP.length / 2)]]); if(eqPt(A[0], A[1])) return null;
  return PLOTQ({ cat:"rs-pts", key:"pp" + e.join(), q:`Place 3 points: two that make ${IH(q)} true${neg ? `, with a negative number in at least one of them` : ""}, and one that is exactly on its edge.`, why:() => `Test each point. ${workH(q, A[0]).replace(/^/, `At ${PTH(A[0])}, `)}. On the edge the two sides are equal: ${EH(q)}, such as at ${PTH(A[2])}.${OPN(q) ? ` A point on the edge does not make ${IH(q)} true.` : ""}` }, PLQ(win), 3, ps => {
    const on = ps.filter(p => near0(q.a * p[0] + q.b * p[1], q.c)), inn = ps.filter(p => isT(q, p) && !on.includes(p)), out = ps.filter(p => !isT(q, p) && !on.includes(p)); if(out.length) return `${PTH(out[0])} doesn’t make it true: ${workH(q, out[0])}.`; if(!on.length) return { nudge:`All three make it true. Now move one of them onto the edge, where ${EH(q)}.` }; if(on.length > 1 && (OPN(q) || on.length > 2 || inn.length < 1)) return OPN(q) ? `${cap(wordN(on.length))} of them are on the edge. Those don’t make it true, because the sign is ${sgQ(q.s)}.` : { nudge:"Put at least two of them inside the region, off the edge." }; if(on.length === 2) return { nudge:"That works, because the edge is included. Now move one of the two off the edge." }; return neg && !inn.some(p => p[0] < 0 || p[1] < 0) ? { nudge:"Those are right. Now use a negative number in one of the two." } : true; }, A);
}
/* ---------- solid or dashed? ---------- */
function rsEdge(level){
  const L = level === "sweet" ? [[1, 1, 4, ">"], [1, 0, 2, "≤"], ["y", 1, 0, "<"], [0, 1, 3, "≥"]] : [["y", 2, 1, "≥"], [2, 3, 6, "<"], [0, 1, -1, ">"], [1, -1, 2, "≤"], ["y", -1, 4, "<"]];
  return SORTQ({ cat:"rs-edge", key:"ed", q:"Is the edge of each region solid or dashed?", nudge:"Is a point on the edge allowed?", why:() => `${EQ0("≤")} and ${EQ0("≥")} allow the two sides to be equal, so the edge is included: solid. ${EQ0("&lt;")} and ${EQ0("&gt;")} don’t: dashed.` }, shuffle(L).slice(0, 4).map(e => { const q = mkQ(e); return [IH(q), OPN(q) ? "d" : "s"]; }), [["s", "Solid"], ["d", "Dashed"]]);
}
/* ---------- which region? ---------- */
const SDB = { sweet:[[1, 1, 3, ">"], [1, 1, 3, "<"], [1, 1, 2, "≥"]], mild:[["y", 1, 1, ">"], ["y", 2, -1, "≤"], ["y", 1, -2, "<"], ["y", -1, 2, "≥"]], medium:[[2, -1, 2, ">"], [1, -1, 2, "<"], [1, -2, 2, "≥"], [2, -1, -2, "≤"]], spicy:[[3, -2, 6, "<"], [-1, 2, 2, "≥"], [2, -3, -6, ">"], [-2, -1, 2, "<"]] };
function rsSide(level){
  const e = pick(SDB[level]), q = mkQ(e), w4 = [-4.6, 4.6, -4.6, 4.6], neg = q.f !== "y" && q.b < 0, mir = q.f === "y" ? (q.a ? WD.YQ(r6(q.a), q.c, q.s) : null) : WD.IQ(q.a, -q.b, q.c, q.s), O = [q, withS(q, WD.SG[q.s].turn), withS(q, swapS(q.s)), mir].filter(Boolean), p = tpQ(q, w4);
  return MC({ cat:"rs-side", key:"sd", gph:true, two:true, q:`Which picture is ${IH(q)}?`, opts:O.map(z => GOPT(miniF(w4, [{ reg:[z] }, { edge:z, sw:2.6 }], { H:112 }), `Shaded ${sideW(z)} ${plainT(EH(z))}, ${OPN(z) ? "dashed" : "solid"}`)), whys:[null, `Test ${PTH(p)}: ${workH(q, p)}. ${isT(q, p) ? "So it has to be shaded" : "So it can’t be shaded"}.`, `That is the right side. The sign is ${sgQ(q.s)}, so should the edge be included?`, `The edge is not right. Check where it crosses the ${Y_}-axis, or which way it slopes.`], why:() => `${whyD(q, w4)}${neg ? ` ${q.s === ">" || q.s === "≥" ? "“More than” is not always above" : "“Less than” is not always below"}: here ${Y_} is taken away.` : ""}` });
}
/* ---------- an inequality for a story ---------- */
const STX = [
  { a:4, b:6, T:48, s:"≤", l:"medium", say:`Adult tickets need 6 minutes at the gate and student tickets need 4. There are 48 minutes before the show. Let ${X_} be the number of student tickets and ${Y_} the number of adult tickets.`, w:"The time for both has to be at most 48 minutes" },
  { a:12, b:8, T:96, s:"≥", l:"medium", say:`A shop makes $12 on each cap and $8 on each badge. It needs at least $96 a day. Let ${X_} be the number of caps and ${Y_} the number of badges.`, w:"The money from both has to be at least $96" }
];
function rsStory(level){
  if(level === "spicy"){
    const z = pick([
      { q:WD.YQ(10, 0, "≤"), say:`On an excursion, each adult can look after at most 10 students. ${X_} is the number of adults and ${Y_} is the number of students. Write an inequality.`, w:`${X_} adults can look after ${EQ0(`10${X_}`)} students, and ${Y_} is at most that.`, sl:[[WD.IQ(1, -10, 0, "≤"), `That says 10 adults for each student. Try 1 adult and 10 students.`], [WD.YQ(10, 0, "≥"), "Try 1 adult and 3 students. That is allowed."]] },
      { q:WD.YQ(2, 0, "≥"), say:`A coach wants at least twice as much running time as rest time. ${X_} is the minutes of rest and ${Y_} is the minutes of running. Write an inequality.`, w:`Twice the rest is ${EQ0(`2${X_}`)}, and the running, ${Y_}, is at least that.`, sl:[[WD.IQ(1, -2, 0, "≥"), "That is twice as much rest as running. Try 5 minutes of rest and 10 of running."], [WD.YQ(2, 0, "≤"), "Try 5 minutes of rest and 12 of running. That is allowed."]] },
      { q:WD.IQ(1, 1, 60, "<"), say:`Sam has less than 60 minutes for homework: ${X_} minutes of English and ${Y_} minutes of maths. Write an inequality.`, w:`The two times together, ${EQ0(`${X_} + ${Y_}`)}, are less than 60.`, sl:[[WD.IQ(1, 1, 60, "≤"), "Is exactly 60 minutes less than 60 minutes?"]] },
      { q:WD.YQ(1, 5, ">"), say:`Mia is ${X_} years old, and her sister is more than 5 years older. Her sister is ${Y_} years old. Write an inequality.`, w:`5 years older than Mia is ${EQ0(`${X_} + 5`)}, and her sister is older than that.`, sl:[[WD.YQ(1, 5, "≥"), "Is exactly 5 years more than 5 years?"], [WD.IQ(-1, 1, -5, ">"), "Try Mia 10 and her sister 17."], [WD.YQ(5, 0, ">"), "5 years older is add 5, not 5 times."]] }
    ]); return IQQ({ cat:"rs-story", key:"sx" + plainT(z.say).slice(0, 12), lab:"", q:z.say, why:() => `${z.w} ${IH(z.q)}.` }, z.q, z.sl);
  }
  const z = level === "medium" ? pick(STX) : pick(WD.STO), st = level !== "medium", q = WD.IQ(z.a, z.b, z.T, z.s), say = st ? `${z.say} Let ${X_} be the number of ${z.x[1]} and ${Y_} the number of ${z.y[1]}.` : z.say, why = () => st ? `Each one counts ${z.a} or ${z.b}: ${z.each.join(", ")}. In all, ${z.lim.replace(/^they /, "they ")}: ${IH(q)}.` : `${z.w}: ${IH(q)}.`, wr = [[WD.IQ(z.b, z.a, z.T, z.s), st ? `That has the ${z.a} and the ${z.b} the wrong way round: it is ${z.each[0]}.` : `Which number belongs with ${X_}?`], [withS(q, swapS(z.s)), OPN(q) ? `Is exactly ${z.T} allowed here?` : `Exactly ${z.T} is allowed here.`], [withS(q, WD.SG[z.s].turn), `That is ${sgw(WD.SG[z.s].turn)} ${z.T}.`], [withS(q, WD.SG[swapS(z.s)].turn), `That is ${sgw(WD.SG[swapS(z.s)].turn)} ${z.T}.`]], mdl = o => st ? WDQ({ tab:1, kind:"story", id:z.id }, Object.assign({ start:"one", stop:"one", only:["one"], only2:["one", "all", "edge", "rule"], view:VRS.t }, o)) : o;
  if(level === "sweet") return MC(mdl({ cat:"rs-story", key:"sw" + z.id, q:`${say} Which inequality fits the story?`, opts:[q].concat(wr.slice(0, 3).map(x => x[0])).map(IH), whys:[null].concat(wr.slice(0, 3).map(x => x[1])), two:true, why }));
  return IQQ(mdl({ cat:"rs-story", key:"st" + (z.id || z.a), lab:"", q:`${say} Write an inequality.`, why }), q, wr);
}
/* ---------- read it from the picture ---------- */
const RDB = { sweet:[[1, 0, 2, ">"], [1, 1, 4, "≤"], [0, 1, 3, "<"], [1, 0, -1, "≤"], [0, 1, -2, "≥"]], mild:[["y", 1, 1, ">"], ["y", 2, -1, "≤"], ["y", 1, -2, "<"], ["y", -1, 2, "≥"], ["y", 1, 0, "≥"]], medium:[[1, 1, 3, ">"], ["y", .5, 1, "<"], ["y", -2, 3, "≤"], ["y", 3, -2, ">"], [1, 1, -2, "≤"]], spicy:[[2, 3, 6, "≥"], [1, 2, 4, "<"], ["y", -.5, 2, ">"], [2, -1, 4, "<"], [3, 2, 6, "≤"]] };
function rsRead(level){
  const e = pick(RDB[level]), q = mkQ(e), win = [-5, 5, -5, 5], E2 = twoOnQ(q, win), pic = gridF(PLQ(win), [{ reg:[q] }, { edge:q }, { dots:E2, c:FCOL.f, r:4.4 }]), one = !q.a || !q.b, p = tpQ(q, win), y0 = WD.asY(q), wE = one ? `Every point on the edge has ${EH(q)}` : `The edge goes through ${PTH(E2[0])} and ${PTH(E2[1])}: ${EH(q)}`, why = () => `${wE}. It is ${OPN(q) ? "dashed, so &lt; or &gt;" : "solid, so ≤ or ≥"}. ${PTH(p)} is ${isT(q, p) ? "" : "not "}in the shading: ${workH(q, p)}. So it is ${IH(q)}.`;
  const un = swapS(q.s), tn = WD.SG[q.s].turn;
  if(level === "sweet") return MC(WDQ({ tab:4, kind:"read", l:"sweet", e }, { cat:"rs-read", key:"rr", pic, start:"where", stop:"where", only:["where"], only2:["where", "style", "rule", "chk"], view:VRS.r, q:"Which inequality is this?", opts:[q, withS(q, un), withS(q, tn), one ? WD.XQ(q.a ? "y" : "x", q.s, q.c) : withS(q, WD.SG[un].turn)].map(IH), whys:[null, `Look at the edge: it is ${OPN(q) ? "dashed" : "solid"}.`, `Test a point in the shading.`, one ? `On that edge it would be ${LV(q.a ? "y" : "x")} that is always ${nv(q.c)}.` : "Test a point in the shading, then look at the edge."], two:true, why }));
  const m = -q.a / (q.b || 1), k = q.c / (q.b || 1), sl = one ? [] : [[WD.YQ(-m, k, y0.s), "Does the edge go up or down from left to right?"], [WD.YQ(m, -k, y0.s), `Look at where the edge crosses the ${Y_}-axis.`], [WD.YQ(k, m, y0.s), "Those two numbers are the wrong way round: first the gradient, then where it crosses the y-axis."]];
  return IQQ({ cat:"rs-read", key:"rt" + e.join(), lab:"", pic, q:"Write the inequality for this region.", why }, q, sl);
}
/* ---------- what is possible? ---------- */
function rsMax(level){
  const z = pick(WD.STO), q = WD.IQ(z.a, z.b, z.T, z.s), big = z.s === ">" || z.s === "≥", ex = OPN(q), byX = level === "sweet" ? true : Math.random() < .5, [a, b, A, B] = byX ? [z.a, z.b, z.x, z.y] : [z.b, z.a, z.y, z.x]; let n; for(let t = 0; t < 40; t++){ n = rnd(1, Math.floor((z.T - 1) / a) - 1); const r = (z.T - a * n) / b; if(level === "sweet" ? isWh(r) !== ex : level !== "medium" || !isWh(r) || ex) break; }
  const rest = z.T - a * n, lim = rest / b, ans = big ? (ex ? Math.floor(lim) + 1 : Math.ceil(lim - 1e-9)) : ex ? Math.ceil(lim) - 1 : Math.floor(lim + 1e-9), c = (k, w) => `${k} ${k === 1 ? w[0] : w[1]}`; if(ans < 1 || !isFinite(ans)) return null;
  return NUMQ(WDQ({ tab:1, kind:"story", id:z.id }, { cat:"rs-max", key:"mx" + z.id, start:level === "sweet" ? "all" : "one", stop:level === "sweet" ? "all" : "one", only:level === "sweet" ? ["all"] : ["one"], only2:["one", "all", "edge", "rule"], view:VRS.t, q:`${z.say} ${{ pies:"You buy", hoops:"You score", cakes:"The stall sells", trolley:"The trolley has", seats:"You put out", cloth:"You make" }[z.id]} ${c(n, A)}. What is the ${big ? "smallest" : "biggest"} number of ${B[1]} ${{ pies:"you can buy as well", hoops:"that wins the prize", cakes:"that beats the record", trolley:"it can carry as well", seats:"you need as well", cloth:"you can make as well" }[z.id]}?`, why:() => `${cap(c(n, A))} ${n === 1 ? "makes" : "make"} ${EQ0(`${a} × ${n} = ${a * n}`)}, so ${big ? `${ex ? "more than" : "at least"} ${rest} still ${rest === 1 ? "has" : "have"} to come` : `${ex ? "less than" : "at most"} ${rest} ${rest === 1 ? "is" : "are"} left`}. ${EQ0(`${rest} ÷ ${b} = ${isWh(lim) ? nv(lim) : nv(rd(lim, 2)) + (isWh(lim * 100) ? "" : "…")}`)}, and it has to be a whole number${ex && isWh(lim) ? `. ${lim} makes exactly ${z.T}, and that is not allowed` : ""}: ${ans}. Check: ${EQ0(`${a} × ${n} + ${b} × ${ans} = ${a * n + b * ans}`)}.` }), [F(ans, { slips:slipL(ans, [[lim, isWh(lim) ? `That makes exactly ${z.T}. Is that allowed?` : `You can’t have ${nv(rd(lim, 2))} ${B[1]}.`], [ans + 1, big ? "One fewer still works." : `Check: ${EQ0(`${a} × ${n} + ${b} × ${ans + 1} = ${a * n + b * (ans + 1)}`)}.`], [ans - 1, big ? `Check: ${EQ0(`${a} × ${n} + ${b} × ${ans - 1} = ${a * n + b * (ans - 1)}`)}.` : "One more still fits."], [Math.floor(z.T / b), `Don’t forget the ${c(n, A)}.`], [rest, `That is what is left over for the ${B[1]}. How many is it?`]]) })], "@0@");
}
/* ---------- the same region, written another way ---------- */
const SMB = { medium:[[1, 1, 4, ">"], [2, 1, 6, "≤"], [3, 1, 2, "<"], [-2, 1, 1, "≥"]], spicy:[[2, -1, 4, ">"], [1, -1, 3, "≤"], [3, -2, 6, "<"], [1, -2, 4, "≥"], [2, 3, 6, ">"]] };
function rsSame(level){
  const q = mkQ(pick(SMB[level])), Y = WD.asY(q), m = -Y.a, k = Y.c, L = [[Y], [withS(Y, WD.SG[Y.s].turn), q.b < 0 ? `You divide by ${nv(q.b)}, and dividing by a negative number turns the sign round.` : "Nothing negative was divided or multiplied, so the sign stays the same."], [WD.YQ(-m, k, Y.s), `Check the sign of the ${X_}-term when it moves to the other side.`], [WD.YQ(m, -k, Y.s), `Try ${NW(`${X_} = 0`)} in both.`]], tk = `${q.a > 0 ? "Take" : "Add"} ${EQ0(WD.linH(Math.abs(q.a), 0))} ${q.a > 0 ? "from" : "to"} both sides: ${EQ0(`${WD.linH(0, q.b)} ${sgQ(q.s)} ${WD.linW(r6(-q.a), 0, X_, Y_, q.c)}`)}`;
  return MC(WDQ(DQ(level === "medium" ? "med" : "spicy", [q.a, q.b, q.c, q.s]), { cat:"rs-same", key:"sa" + [q.a, q.b].join(), start:"line", stop:"line", only:["line"], only2:["line", "style", "side", "chk"].concat(q.b < 0 ? ["sign"] : []), view:VRS.d, after:true, q:`Which one is the same region as ${IH(q)}?`, two:true, opts:L.map(z => IH(z[0])), whys:L.map(z => z[1] || null), why:() => `${tk}${q.b === 1 ? "" : `. Then divide by ${nv(q.b)}${q.b < 0 ? ", and <b>the sign turns round</b>" : ""}: ${IH(Y)}`}.` }));
}
/* ---------- which point can't choose a side? ---------- */
function rsWhy(level){
  const q = mkQ(pick([[3, -2, 0, "≥"], [2, -1, 0, "<"], [1, 2, 0, ">"], ["y", 2, 0, "≤"], [1, -3, 0, "<"]])), on = q.f === "y" ? [1, 2] : [q.b < 0 ? -q.b : q.b, q.b < 0 ? q.a : -q.a], g = [[3, 1], [1, 3], [2, -1], [-2, 3]].filter(p => !near0(q.a * p[0] + q.b * p[1], 0)), p = pick(g);
  return MC({ cat:"rs-why", key:"wy", q:`You are drawing ${IH(q)}, and you want to test one point to find the side. Which point tells you?`, opts:[PTH(p), PTH([0, 0]), PTH(on), "None of them: test them all"], whys:[null, `${PTH([0, 0])} is on the edge, so it is on neither side.`, `${PTH(on)} is on the edge: the two sides are equal there.`, "One point that is not on the edge is enough. A whole side is true, or a whole side is not."], two:true, why:() => `The edge ${EH(q)} goes through ${PTH([0, 0])}, so that point can’t choose a side. Test ${PTH(p)}: ${workH(q, p)}.` });
}
/* ---------- a missing number ---------- */
function rsUnk(level){
  const a = pick([2, 3, 4]), b = pick([2, 3, 5]), p = pick([[3, 4], [2, 5], [4, 1], [5, 2]]), T = a * p[0] + b * p[1], s = pick(["≤", "<", "≥"]);
  if(Math.random() < .5) return NUMQ({ cat:"rs-unk", key:"u1", q:`${PTH(p)} is exactly on the edge of ${EQ0(`${a}${X_} + ${LV("b")}${Y_} ${sgQ(s)} ${T}`)}. What is ${LV("b")}?`, why:() => `On the edge the two sides are equal: ${EQ0(`${a} × ${p[0]} + ${LV("b")} × ${p[1]} = ${T}`)}. So ${EQ0(`${LV("b")} × ${p[1]} = ${T - a * p[0]}`)}, and ${EQ0(`${LV("b")} = ${b}`)}.` }, [F(b, { slips:slipL(b, [[T - a * p[0], `That is ${LV("b")} × ${p[1]}. Now divide by ${p[1]}.`], [(T - a * p[1]) / p[0], `In ${PTH(p)}, ${X_} is ${p[0]} and ${Y_} is ${p[1]}.`]]) })], `${LV("b")} = @0@`);
  const q2 = pick([[2, 3], [1, 4], [3, 5]]), n = q2[0] * p[0] + q2[1] * p[1]; return NUMQ({ cat:"rs-unk", key:"u2", q:`${PTH(p)} is <b>not</b> in ${EQ0(`${q2[0] === 1 ? "" : q2[0]}${X_} + ${q2[1]}${Y_} &lt; ${LV("c")}`)}, but it would be if ${LV("c")} were any bigger. What is ${LV("c")}?`, why:() => `At ${PTH(p)} the left side is ${EQ0(`${q2[0] === 1 ? "" : q2[0] + " × "}${p[0]} + ${q2[1]} × ${p[1]} = ${n}`)}. ${n} is not less than ${n}, so with ${EQ0(`${LV("c")} = ${n}`)} the point is just on the edge, and out.` }, [F(n, { slips:slipL(n, [[q2[0] * p[1] + q2[1] * p[0], `In ${PTH(p)}, ${X_} is ${p[0]} and ${Y_} is ${p[1]}.`], [n + 1, `Then ${n} is less than ${n + 1}, so the point would be in.`], [n - 1, `With ${n - 1} the point is out, but it would still be out with ${n}.`]]) })], `${LV("c")} = @0@`);
}
/* ---------- spot the mistake ---------- */
const RSM = {
  mild:[
    [() => `${SAYS("Ava", `${PTH([2, 2])} is in ${IH(mkQ([1, 1, 4, ">"]))}, because 2 + 2 = 4.`)}`, ["No: 4 is not more than 4, so it is on the edge", ["Ava is right", `${EQ0("4 &gt; 4")} is not true. They are equal.`], ["No: 2 + 2 is not 4", "The sum is right. Read the sign."]], () => "On the edge the two sides are equal. The sign &gt; leaves the edge out, so it is dashed."],
    [() => `${SAYS("Kai", `The picture of ${EQ0(`${X_} &gt; 2`)} is only the ${X_}-axis, to the right of 2.`)}`, [`No: it is every point to the right of the line ${EQ0(`${X_} = 2`)}`, [`Kai is right: there is no ${Y_} in it`, `Then ${Y_} can be anything. Try ${PTH([3, 5])}: 3 is more than 2.`], [`No: it is every point above the line ${EQ0(`${Y_} = 2`)}`, `${X_} is the number across.`]], () => `${Y_} is not in the inequality, so it can be anything. The number line grows up and down into half of the plane.`],
    [() => `${SAYS("Mia", `I tested ${PTH([0, 0])} in ${IH(mkQ([2, 3, 6, ">"]))}. It isn’t true, so I shaded the side with ${PTH([0, 0])}.`)}`, [`No: shade the other side`, ["Mia is right", `If ${PTH([0, 0])} is not true, it can’t be in the shading.`], ["No: test another point first", "One point that is not on the edge is enough."]], () => `${EQ0("0 &gt; 6")} is not true, so that whole side is not true. The other side is.`],
    [() => `$3 pies and $2 drinks, with $24 to spend: ${IH(mkQ([3, 2, 24, "≤"]))}. ${SAYS("Leo", `${PTH([2.5, 3])} makes it true, so I can buy that.`)}`, ["It makes it true, but you can’t buy half a pie", ["Leo is right", "The numbers fit. Does the story?"], ["It doesn’t make it true", `${EQ0("3 × 2½ + 2 × 3 = 13½")}, and that is at most 24.`]], () => "The shading shows every pair of numbers. In this story only the whole numbers count."]
  ],
  medium:[
    [() => `${SAYS("Noah", `The sign in ${IH(mkQ([2, -1, 4, ">"]))} is &gt;, so I shade above the edge.`)}`, [`No: test a point. ${PTH([0, 0])} is above it, and ${EQ0("0 &gt; 4")} is not true`, ["Noah is right: more than means above", `That works when ${Y_} is on its own. Here ${Y_} is taken away.`], ["No: the edge should be solid", "The sign &gt; leaves the edge out. That part is not the problem."]], () => `Going up makes ${EQ0(`2${X_} ${MINUS} ${Y_}`)} smaller, so the bigger values are below the edge. When you aren’t sure, test a point.`],
    [() => `${SAYS("Zara", `${EQ0(`3 &gt; ${Y_}`)} is everything above ${EQ0(`${Y_} = 3`)}, because of the &gt;.`)}`, [`No: 3 is more than ${Y_}, so it is below`, ["Zara is right", `Try ${PTH([0, 5])}: is 3 more than 5?`], [`No: it is to the right of ${EQ0(`${X_} = 3`)}`, `The letter is ${Y_}: that is how high.`]], () => `Read it from the letter: ${Y_} is less than 3.`],
    [() => `${SAYS("Hana", `The first dots that make ${IH(mkQ([1, 1, 4, ">"]))} true are on ${EQ0(`${X_} + ${Y_} = 5`)}, so that is the edge.`)}`, [`No: ${PTH([2, 2.5])} is true too, so the edge is ${EQ0(`${X_} + ${Y_} = 4`)}`, ["Hana is right: nothing is true before 5", `Look between the whole numbers. ${EQ0("2 + 2½ = 4½")}, and that is more than 4.`], [`No: the edge is ${EQ0(`${X_} + ${Y_} = 3`)}`, `${EQ0("3 &gt; 4")} is not true, and it isn’t close to being true.`]], () => "The plane is full of points between the dots. The edge is where the two sides are equal."]
  ],
  spicy:[
    [() => `${SAYS("Tom", `${EQ0(`${MINUS}2${X_} &lt; 6`)} is the same as ${EQ0(`${X_} &lt; ${MINUS}3`)}.`)}`, [`No: it is ${EQ0(`${X_} &gt; ${MINUS}3`)}`, ["Tom is right: divide both sides by −2", `Test 0: ${EQ0("0 &lt; 6")} is true, but ${EQ0(`0 &lt; ${MINUS}3`)} is not.`], [`No: it is ${EQ0(`${X_} &lt; 3`)}`, `Test ${MINUS}5: ${EQ0(`${MINUS}2 × (${MINUS}5) = 10`)}, and that is not less than 6.`]], () => "Dividing by a negative number turns the sign round. Check with 0."],
    [() => `${SAYS("Isla", `${IH(mkQ(["y", 2, 1, ">"]))} is a function, because it has ${EQ0(`${Y_} = 2${X_} + 1`)} in it.`)}`, [`No: at ${NW(`${X_} = 0`)}, ${Y_} can be 2, or 3, or 10`, ["Isla is right", `Put in ${NW(`${X_} = 0`)}: ${EQ0(`${Y_} &gt; 1`)}. How many answers is that?`], ["No: the edge is dashed", "Dashed only says that the edge is not included."]], () => "One input has more than one output, so a region is not a function. Its edge is."],
    [() => `${SAYS("Ravi", `To draw ${IH(mkQ([3, -2, 0, "≥"]))} I test ${PTH([0, 0])}: ${EQ0("0 ≥ 0")} is true, so I shade the side with ${PTH([0, 0])}.`)}`, [`${PTH([0, 0])} is on the edge, so it is on neither side`, ["Ravi is right", `Is ${PTH([0, 0])} on one side, or on the line itself?`], ["The test is not true", `${EQ0("0 ≥ 0")} is true: ≥ means at least.`]], () => `The edge goes through ${PTH([0, 0])}. Choose a point that is not on it, such as ${PTH([1, 0])}: ${EQ0("3 ≥ 0")} is true, so shade that side.`]
  ]
};
function rsMis(level){ const [q, L, why] = pick(RSM[level] || RSM.mild), T = q(); return MC({ cat:"rs-mis", key:"m" + plainT(T).slice(0, 30), q:`${T} What would you say?`, opts:[L[0]].concat(L.slice(1).map(z => z[0])), whys:[null].concat(L.slice(1).map(z => z[1])), why }); }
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
