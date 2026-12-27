/* =====================================================================
   POLYNOMIALS — STUDENT QUIZZES (2026-12-25)
   built file: do not edit
   ---------------------------------------------------------------------
   Source: tools/polynomials-quiz/parts/*.js, the card, the marking and
   the page of the linear family (tools/linear-quiz/parts), and the
   engines of the teaching tools Any Number for Ten (ENG.an), What's Left
   Over? (ENG.wl) and Cross, Touch, Bend (ENG.cb), cut and wrapped by
   engines.py. Fix an engine in its tool (or in tools/relate), then
   re-run tools/polynomials-quiz/build.py.

   Five pages, one engine (window.PLQ.scope): Parts and Operations (po) ·
   Division (dv) · Factors and Zeroes (fz) · Polynomial Graphs (gr) ·
   Mixed (mix). Each runs Sweet to Spicy, ten questions. Stage 5 (Path):
   MA5-POL-P-01.

   The card on the left is ONE question. The panel on the right is THE
   MODEL: the teaching tool's own board for that question, with Show me ▸
   / ◀. Before checking it stops short of the answer; after checking the
   whole story unlocks. Sweet and Mild: beside the question. Medium: the
   figure alone, and the steps on request (recorded). Spicy: the figure
   alone; the steps only after checking.

   JEFF'S DECISIONS (25 Dec 2026): a sketch is marked feature by feature
   (the zeroes, how it meets the axis, the two ends: three marks), so a
   nearly right one earns part marks. Division: fill in the grid at Sweet
   and Mild; from Medium the student chooses the grid or long division.

   Only the FIRST check scores; an empty or unreadable check, or a nudge
   (right, but not as it was asked for), is free; Next on an unanswered
   question counts as wrong. Nothing typed is ever saved.
   ===================================================================== */
(() => {
"use strict";
const CFG = Object.assign({ scope:"mix", tool:"polynomials-mixed-student-quiz", title:"Polynomials: Mixed", short:"Mixed", mastery:"polynomials-mixed" }, window.PLQ || {});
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
/* what every teaching tool is told before one of its questions is loaded: its extra questions, the check with x = 10 */
const SETQ = { what:true, chk:true, ld:false, lev:"mix" };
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
ENG.cb = (function(HOOK){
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


  /* ================= relate/poly.js: polynomials, exactly (the Polynomials series) =================
     After util.js, bits.js and rule.js, and before stage.js. A polynomial is a list of its coefficients, THE ONES FIRST: 3x² + 2x + 5 is [5, 2, 3].
       sums       degP · cfAt(c, n) · valP(c, x) · linP(a, P, b, Q) = aP + bQ · mulP · divP(P, D) → { q, r, rounds } long division, a round at a time · sameP · terms(c) → [[coefficient, power], …]
       writing    polT / polH a polynomial on the board / on the page ({ col:true } colours it by power, { ord } the order of its terms) · terT / terH one term · cfT a coefficient (½, √2, π) · nu a value, exactly ·
                  brS, prodS brackets that never break inside · PX("P", 3) is P(3) · defH · putParts, wortH the working when a number is put in
       reading    polyOf(tree) its coefficients or null · EX("x²/3 − x") is it a polynomial, and if not, why not (bad) · readP(id) what was typed in a box
       questions  optsL and askD: choices from [words, reason] pairs, the right one first; no two may say the same, by what they show · polyAdd(add, q) wraps the kit's add: italics for x, P, Q and R, short equations on one line, choices mixed ================= */
  const z0 = v => Math.abs(v) < 1e-9 ? 0 : v;
  const trimP = c => { const a = c.map(v => z0(r6(v))); while(a.length > 1 && a[a.length - 1] === 0) a.pop(); return a; };
  const degP = c => trimP(c).length - 1, cfAt = (c, n) => c[n] || 0, valP = (c, x) => z0(r6(c.reduceRight((s, a) => s * x + a, 0)));
  const linP = (a, p, b, q) => trimP([...Array(Math.max(p.length, q.length)).keys()].map(i => a * cfAt(p, i) + b * cfAt(q, i)));
  const mulP = (p, q) => { const r = Array(p.length + q.length - 1).fill(0); p.forEach((a, i) => q.forEach((b, j) => { r[i + j] += a * b; })); return trimP(r); };
  const sameP = (a, b) => { const p = trimP(a), q = trimP(b); return p.length === q.length && p.every((v, i) => Math.abs(v - q[i]) < 1e-6); };
  const powsOf = d => [...Array(d + 1).keys()].reverse();   // [3, 2, 1, 0]
  /* a value, exactly: ⅞, 1⅝, or every decimal place it needs (never rounded after an equals sign) */
  function nu(v){ const b = Math.abs(v); if(isInt(b)) return nv(v); for(const d of [2, 3, 4, 6, 8]) if(isInt(r6(b * d))){ const w = Math.floor(b + 1e-9), f = VF[`${Math.round((b - w) * d)}/${d}`]; if(f) return (v < 0 ? MINUS : "") + (w ? vs(w) : "") + f; } const [i, f] = String(r6(b)).split("."); return (v < 0 ? MINUS : "") + vs(+i) + (f ? "." + f : ""); }
  /* a coefficient as it is written: 3, −4, ½, 1.5, √2, 2√3, π */
  function cfT(v){
    const a = Math.abs(v), s = v < -1e-9 ? MINUS : ""; if(!isInt(a)) for(const d of [2, 3, 4, 5, 6, 8]) if(isInt(r6(a * d))){ const w = Math.floor(a + 1e-9), f = VF[`${Math.round((a - w) * d)}/${d}`]; if(f) return s + (w || "") + f; }
    if(isInt(a * 100) || FRX.some(f => Math.abs(a - Math.floor(a + 1e-9) - f[0]) < 1e-6)) return nu(v);
    const q = a * a; if(Math.abs(q - Math.round(q)) < 2e-5 * Math.max(1, a) && q < 400){ let n = Math.round(q), k = 1; for(let i = 19; i > 1; i--) if(n % (i * i) === 0){ k = i; n /= i * i; break; } return s + (k > 1 ? k : "") + "√" + n; }
    const p = a / Math.PI; if(isInt(r6(p * 4))) return s + (Math.abs(p - 1) < 1e-6 ? "" : nu(p)) + "π"; return nu(v);
  }
  /* the same on the page, with the root drawn */
  const cfH = v => cfT(v).replace(/√(\d+)/, (m, n) => RAD(n)), nbp = v => v < 0 || !isInt(v) ? `(${nu(v)})` : nu(v);
  /* one term, on the board (~x~, ^{2}) or on the page. lead: it comes first, so a plus is not written */
  const PCC = ["o", "b", "p", "t", "w", "k"], pcc = n => n < 0 ? "e" : PCC[Math.min(n, 5)];
  const X_ = LV("x"), supT = n => n < 0 ? `^{${MINUS}${-n}}` : `^{${n}}`, powT = n => n === 0 ? "1" : n === 1 ? "~x~" : `~x~${supT(n)}`, powH = n => n === 0 ? "1" : n === 1 ? X_ : `${X_}<sup>${n < 0 ? MINUS + -n : n}</sup>`;
  const magT = (v, n) => { const a = Math.abs(v); return n && Math.abs(a - 1) < 1e-9 ? "" : cfT(a); };
  const terB = (v, n, H) => (H ? magT(v, n).replace(/√(\d+)/, (m, z) => RAD(z)) : magT(v, n)) + (n ? (H ? powH(n) : powT(n)) : ""), signO = (v, lead) => v < 0 ? lead ? MINUS : `\u2009${MINUS}\u2009` : lead ? "" : "\u2009+\u2009", signHO = (v, lead) => v < 0 ? lead ? MINUS : ` ${MINUS} ` : lead ? "" : " + ";
  /* the terms that are there, highest power first (or in the order given) */
  const terms = (c, ord) => (ord || powsOf(c.length - 1)).filter(n => Math.abs(cfAt(c, n)) > 1e-9).map(n => [c[n], n]);
  const polT = (c, o) => { o = o || {}; const T = terms(c, o.ord); return !T.length ? "0" : T.map(([v, n], i) => signO(v, !i) + (o.col ? `[${pcc(n)}]${terB(v, n)}[/]` : terB(v, n))).join(""); };
  const polH = (c, o) => { o = o || {}; const T = terms(c, o.ord); return EQ0(!T.length ? "0" : T.map(([v, n], i) => signHO(v, !i) + (o.col ? `<b class="pc${Math.max(0, Math.min(n, 5))}">${terB(v, n, 1)}</b>` : terB(v, n, 1))).join("")); };
  const terH = (v, n) => EQ0((v < 0 ? MINUS : "") + (v ? terB(v, n, 1) : "0")), terT = (v, n) => (v < 0 ? MINUS : "") + (v ? terB(v, n) : "0");
  /* a bracket on the page never breaks in the middle */
  const stay = h => h.replace(/ ([+−]) /g, "&nbsp;$1&nbsp;"), brH = c => terms(c).length > 1 ? `(${stay(polH(c))})` : polH(c), brT = c => terms(c).length > 1 ? `(${polT(c)})` : polT(c);
  /* the same, and it never breaks in the middle: two brackets can break only between them */
  const brS = c => `<span class="nw eqn sn">${brH(c)}</span>`, prodS = (a, b) => `${brS(a)}<wbr>${brS(b)}`;
  const PX = (f, v) => `${LV(f || "P")}(${v == null ? X_ : v})`, defH = (f, h) => EQ0(`${PX(f)} = ${h}`), COLN = ["ones", X_, powH(2), powH(3), powH(4), powH(5), powH(6)], colN = n => n ? `${powH(n)} column` : "ones column";
  /* 3 × 64 + 2 × 8 + 5: a value put in, a column at a time.  sq: the powers still written, 3 × 8² */
  const putParts = (c, x, sq) => terms(c).map(([v, n], i) => { const a = Math.abs(v), w = sq && n ? `${n > 1 ? nbp(x) : nb(x)}${n > 1 ? `<sup>${n}</sup>` : ""}` : n ? nb(valP([...Array(n).fill(0), 1], x)) : ""; return signHO(v, !i) + (n === 0 ? cfT(a) : Math.abs(a - 1) < 1e-9 ? w : `${cfT(a)} × ${w}`); }).join("");
  const wortH = (c, x) => terms(c).map(([v, n], i) => { const z = z0(r6(v * Math.pow(x, n))); return signHO(z, !i) + nu(Math.abs(z)); }).join("");
  const big = n => vs(n);

  /* ---------------- is it a polynomial? The grapher's reader takes it apart; this says what each part is ----------------
     polyOf(a) → its coefficients, or null · partsX(a) → the terms that have a column, and the ones that don't (each with its reason) */
  const hasX = a => a[0] === "v" || a.some((b, i) => i && Array.isArray(b) && hasX(b));
  const fixPi = a => a[0] === "pi" ? ["n", null, "π"] : a.map((b, i) => i && Array.isArray(b) ? fixPi(b) : b);
  const numOf = a => { if(hasX(a)) return null; const v = GRM.fnOf(a, {})(0); return isFinite(v) ? v : null; };
  function polyOf(a){
    if(!hasX(a)){ const v = numOf(a); return v == null ? null : [v]; }
    switch(a[0]){
      case "v": return [0, 1]; case "()": return polyOf(a[1]); case "neg": { const p = polyOf(a[1]); return p && p.map(v => -v); }
      case "+": case "-": { const p = polyOf(a[1]), q = p && polyOf(a[2]); return q && linP(1, p, a[0] === "-" ? -1 : 1, q); }
      case "*": { const p = polyOf(a[1]), q = p && polyOf(a[2]); return q && mulP(p, q); }
      case "/": { const p = polyOf(a[1]), d = numOf(a[2]); return p && d ? p.map(v => v / d) : null; }
      case "^": { const p = polyOf(a[1]), n = numOf(a[2]); if(!p || n == null || !isInt(n) || n < 0 || n > 8) return null; let r = [1]; for(let i = 0; i < Math.round(n); i++) r = mulP(r, p); return r; }
    }
    return null;
  }
  const bare = a => a[0] === "()" ? bare(a[1]) : a, sumOf = (a, s, L) => { const b = a[0] === "()" && (bare(a)[0] === "+" || bare(a)[0] === "-") ? a : a; if(b[0] === "+" || b[0] === "-"){ sumOf(b[1], s, L); sumOf(b[2], b[0] === "-" ? -s : s, L); } else if(b[0] === "neg") sumOf(b[1], -s, L); else L.push([s, b]); return L; };
  /* why a part has no column: { t on the board, h a sentence } */
  function whyNot(a){
    a = bare(a);
    if(a[0] === "/" && hasX(a[2])){ const n = polyOf(a[1]), d = polyOf(a[2]); if(n && d && degP(n) === 0 && terms(d).length === 1){ const m = degP(d), k = r6(n[0] / d[m]); return { t:`${Math.abs(k) === 1 ? "" : cfT(Math.abs(k))}~x~${supT(-m)}`, h:`${EQ0(exH(fixPi(a)))} is ${EQ0(`${Math.abs(k) === 1 ? "" : cfT(Math.abs(k))}${powH(-m)}`)}: the power is ${MINUS}${m}.` }; } return { t:"~x~ on the bottom", h:`${EQ0(exH(fixPi(a)))} divides by something with an x in it.` }; }
    if(a[0] === "^" && hasX(a[2])) return { t:"the power is ~x~", h:`In ${EQ0(exH(fixPi(a)))} the x is up in the power.` };
    if(a[0] === "^"){ const n = numOf(a[2]); return bare(a[1])[0] === "v" ? { t:`the power is ${cfT(n)}`, h:`In ${EQ0(exH(fixPi(a)))} the power is ${cfT(n)}, not a whole number like 0, 1, 2 or 3.`.replace(/(power is −\d+), not a whole number like 0, 1, 2 or 3/, "$1, and powers here start at 0") } : { t:`the power is ${cfT(n)}`, h:`In ${EQ0(exH(fixPi(a)))} the power is ${cfT(n)}.` }; }
    if(a[0] === "sqrt"){ const p = polyOf(a[1]); return p && terms(p).length === 1 && degP(p) === 1 ? { t:"the power is ½", h:`${EQ0(exH(fixPi(a)))} has x to the power of ½.` } : { t:"~x~ inside a root", h:`${EQ0(exH(fixPi(a)))} has its x inside a root.` }; }
    if(a[0] === "abs") return { t:"~x~ inside | |", h:`${EQ0(exH(a))} is not a power of x.` };
    const L = a.slice(1).filter(b => Array.isArray(b) && hasX(b) && !polyOf(b)); return L.length ? whyNot(L[0]) : { t:"no column", h:"It is not a sum of powers of x." };
  }
  function partsX(a){ const c = polyOf(a); if(c) return { ok:true, c:trimP(c), bad:[] }; const S0 = sumOf(a, 1, []); let g = [0]; const bad = []; S0.forEach(([s, b]) => { const p = polyOf(b); if(p) g = linP(1, g, s, p); else bad.push(whyNot(b)); }); return { ok:false, c:g, bad }; }
  /* one expression to sort, ready to use */
  const XS = new Map();
  function EX(s){ let r = XS.get(s); if(r) return r; const a = GRM.parseExpr(GRM.lex(GRM.norm(s))), p = partsX(a); r = { s, a:fixPi(a), ok:p.ok, c:p.c, bad:p.bad }; r.h = EQ0(exH(r.a)); XS.set(s, r); return r; }
  /* a sentence about one that is a polynomial */
  function whyYes(z){ const c = z.c, T = terms(c), P = T.map(t => t[1]), odd = T.find(([v, n]) => n && !isInt(v)); if(!P.length || P[0] === 0) return `${z.h} is just a number: it goes in the ones column.`; const form = /[()]|\/2/.test(z.s) && z.a[0] !== "+" && z.a[0] !== "-" || /\)\^|\)\(|\)\//.test(z.s); const pw = P.length > 1 ? `The powers are ${listAnd(P.map(String))}` : `The power is ${P[0]}`; if(form && z.s.indexOf("√") < 0) return `${z.h} is the same as ${polH(c)}. ${pw}.`; return odd ? `The ${EQ0(cfH(Math.abs(odd[0])))} is only a number in front. ${pw}.` : `${z.h}: ${pw.charAt(0).toLowerCase() + pw.slice(1)}.`; }
  /* long division: each round takes the leading term that is left, and gives { n the power, t the number on top, prod t × D, was before, left after } */
  function divP(P, D){
    const d = degP(D), dc = trimP(D), rounds = []; let left = trimP(P); const top = degP(left), q = Array(Math.max(1, top - d + 1)).fill(0);
    for(let n = top - d; n >= 0; n--){ const t = r6(cfAt(left, n + d) / dc[d]), prod = trimP([...Array(n).fill(0), ...dc.map(v => v * t)]), was = left; left = linP(1, left, -1, prod); q[n] = t; rounds.push({ n, t, prod, was, left }); }
    return { q:trimP(q), r:left, rounds };
  }

  /* ---------------- words for the steps ---------------- */
  /* choices from [words, reason] pairs: the first is right, and no two may say the same */
  function optsL(L, n){ const O2 = [], W = {}, seen = new Set(); L.forEach(z => { if(!z) return; const [h, why] = z, key = String(h).replace(/<[^>]+>/g, "").replace(/\s/g, ""); if(seen.has(key) || O2.length >= (n || 3)) return; seen.add(key); const id = "abcd"[O2.length]; O2.push([id, String(h)]); W[id] = why; }); return { ok:"a", opts:O2, why:W }; }
  /* x, P, Q and R in a sentence are in italics (but not when they are part of a word) */
  const itP = t => { let d = 0; return t.split(/(<[^>]+>)/).map(s => { if(s[0] === "<"){ if(/^<i class="lv/.test(s)) d++; else if(s === "</i>" && d) d--; return s; } return d ? s : s.replace(/(^|[^A-Za-z’'&])([xPQR])(?![A-Za-z-])/g, (m, a, c) => a + LV(c)); }).join(""); };
  /* a short equation stays on one line */
  const shortE = t => {
    if(t.indexOf("eqn") < 0) return t; const d = document.createElement("div"); d.innerHTML = t;
    [...d.querySelectorAll(".eqn")].filter(e => !e.parentElement.closest(".eqn") && e.textContent.length <= 21).forEach(e => {
      e.classList.add("sn"); const n = e.nextSibling; if(n && n.nodeType === 3 && /^[.,?:]/.test(n.data)){ e.append(n.data[0]); n.data = n.data.slice(1); }   // the full stop stays with it
      if(e.textContent.length > 12) e.innerHTML = e.innerHTML.replace(/(?: |&nbsp;)=(?: |&nbsp;)/g, "&nbsp;<wbr>=&nbsp;"); }); return d.innerHTML;                                // too wide even on its own line: it breaks at the equals sign
  };
  const askD = (q, L, o) => Object.assign({ q, ms:1300 }, optsL(L, o && o.n), o || {});
  const Yes = t => `Yes: ${t}`;
  /* the kit's add, for steps about polynomials */
  function polyAdd(add0, q){
    const hy = t => typeof t === "string" ? shortE(itP(t)) : t;
    return (id, t, tip, o) => { t = hy(t); tip = hy(tip); if(o && typeof o.say === "string") o.say = hy(o.say); if(o && o.ask){ o.ask.q = NB(hy(o.ask.q)); o.ask.opts = o.ask.opts.map(z => [z[0], hy(z[1]), ...z.slice(2)]); Object.keys(o.ask.why || {}).forEach(w => { o.ask.why[w] = hy(o.ask.why[w]); }); if(!o.ask.keep) o.ask.opts = shufBy(q, o.ask.opts, id); } if(o && o.w) o.w = o.w.map(z => z.sent && typeof z.sent === "string" ? Object.assign({}, z, { sent:hy(z.sent) }) : z); add0(id, t, tip, o); };
  }

  /* ---------------- reading what is typed ---------------- */
  /* a polynomial that was typed: its coefficients, and the order its terms were in */
  function readP(id, o){
    o = o || {}; const s0 = $(id).value.trim(), s = s0.replace(/^\s*(?:[A-Za-z]\s*\(\s*x\s*\)|y)\s*=\s*/, ""); if(!s) return { err:"Type a polynomial, such as x² + 3x − 2." }; if(/=/.test(s)) return { err:"Type only the polynomial, with no equals sign." };
    let a; try { a = GRM.parseExpr(GRM.lex(GRM.norm(s))); } catch(x){ return { err:x && x.message ? x.message : "That can’t be read." }; }
    if([...GRM.letters(a)].some(l => l !== "x")) return { err:"Use only x and numbers." }; const c = polyOf(a); if(!c) return o.any ? { a, s } : { err:typeof NOT_P === "string" ? NOT_P : "That isn’t a polynomial." };
    const t = trimP(c), d = degP(t); if(o.any) return { a, s, c:t }; if(d > (o.max || 4)) return { err:`Use powers up to ${powT(o.max || 4).replace(/~|\^\{|\}/g, "").replace(/x(\d)/, (m, n) => "x" + "⁰¹²³⁴⁵⁶"[n])}.` };
    if(t.some(v => Math.abs(v) > (o.lim || 99))) return { err:`Use ${o.lim ? "smaller numbers" : "numbers up to 99"}.` }; if(t.some(v => !isInt(v * 4) && !isInt(v * 100) && !FRX.some(f => Math.abs(Math.abs(v) - Math.floor(Math.abs(v)) - f[0]) < 1e-6))) return { err:"Use whole numbers, simple fractions or decimals in front." };
    /* the order the terms were typed in, if each power is there once */
    const L = sumOf(a, 1, []).map(([k, b]) => polyOf(b)).filter(Boolean), pw = L.map(p => terms(p)).filter(z => z.length === 1).map(z => z[0][1]), ord = pw.length === L.length && new Set(pw).size === pw.length ? pw : null; return { a, s, c:t, d, ord };
  }
  /* too big to draw, or divided by 0: say so, and never call it "not a polynomial" */
  function tooFar(a){
    if(a[0] === "/"){ const d = numOf(a[2]), z = polyOf(a[2]); if(d === 0 || (!hasX(a[2]) && d == null) || z && sameP(z, [0])) return "You can’t divide by 0."; }
    if(a[0] === "^" && hasX(a[1])){ const n = numOf(a[2]); if(n != null && Math.abs(n) > 6) return "Use powers up to x⁶."; }
    for(const b of a.slice(1)) if(Array.isArray(b)){ const w = tooFar(b); if(w) return w; } return "";
  }


  /* =====================================================================
     CROSS, TOUCH, BEND: settings and questions
     A polynomial is kept by its zeroes (relate/polygraph.js): −(x + 1)²(x − 2) is { k:−1, Z:[[−1, 2], [2, 1]] }
     ===================================================================== */
  const STORE = "mmt.crossTouchBend.v1";
  const TABS = [1, 2, 3, 4, 5];
  const TAG = { 1:"From the factors", 2:"One, two, three", 3:"Both ends", 4:"Sketch it", 5:"Which zeroes move?" };
  const SET0 = { tab:1, lev:"mix", what:true };

  /* ---------------- the questions, by level ---------------- */
  const QS = {   // tab 1.  Z: zeroes, in the order the factors are written · k in front · [a, 1, −1] a factor written the other way round · q:1 one more factor, x² + 1
    sweet:[{ Z:[[-1, 1], [3, 1]] }, { Z:[[1, 1], [-4, 1]] }, { Z:[[-2, 1], [1, 1], [3, 1]] }, { Z:[[0, 1], [4, 1]] }],
    mild:[{ Z:[[-2, 1], [1, 1], [3, 1]] }, { Z:[[0, 1], [2, 1], [-3, 1]] }, { Z:[[1, 1], [4, 1], [-1, 1]] }, { Z:[[-3, 1], [-1, 1], [2, 1]] }],
    med:[{ k:-1, Z:[[-2, 1], [1, 1], [3, 1]] }, { k:2, Z:[[-3, 1], [0, 1], [1, 1]] }, { Z:[[-1, 1], [4, 1, -1], [1, 1]] }, { k:-2, Z:[[-1, 1], [2, 1]] }],
    spicy:[{ Z:[[.5, 1], [3, 1], [-2, 1]] }, { Z:[[-2, 1], [-1, 1], [1, 1], [3, 1]] }, { Z:[[2, 1], [-1, 1]], q:1 }, { k:-1, Z:[[-3, 1], [0, 1], [1, 1], [2, 1]] }]
  };
  const QK = {   // tab 2.  s stays, r slides to p (and with three, s follows) · u a graph to choose at the end · k, Z: say what it does at each zero · read: from the graph to the equation
    sweet:[{ s:-2, p:1, r:3, u:{ Z:[[-1, 2], [2, 1]] } }, { s:3, p:-1, r:1, u:{ Z:[[-2, 1], [1, 2]] } }, { s:-3, p:2, r:0, u:{ Z:[[0, 2], [3, 1]] } }, { s:4, p:1, r:-1, u:{ Z:[[-3, 1], [0, 2]] } }],
    mild:[{ s:-2, p:1, r:3, three:1, u:{ Z:[[-1, 3], [2, 1]] } }, { s:3, p:0, r:-2, three:1, u:{ Z:[[-2, 1], [1, 3]] } }, { s:-3, p:-1, r:2, three:1, u:{ Z:[[1, 2], [-2, 2]] } }],
    med:[{ k:-1, Z:[[-2, 1], [1, 2]] }, { k:-1, Z:[[-1, 3], [2, 1]] }, { k:2, Z:[[0, 2], [2, 1]] }, { Z:[[-2, 2], [1, 2]] }, { k:-1, Z:[[0, 1], [-3, 2]] }],
    spicy:[{ read:1, k:2, Z:[[-2, 1], [1, 2]] }, { read:1, k:-1, Z:[[-1, 2], [2, 2]] }, { read:1, k:.5, Z:[[-2, 3], [1, 1]] }, { read:1, k:-2, Z:[[-1, 2], [1, 1]] }]
  };
  const QE = {   // tab 3.  P: its coefficients · nx: another leading term to try · or k, Z in factored form · bk: which way both ends go, work backwards
    sweet:[{ P:[24, -2, -5, 1], nx:[1, 2] }, { P:[-8, -6, 1], nx:[1, 3] }, { P:[9, 4, -10, 0, 1], nx:[1, 3] }, { P:[-6, 11, -6, 1], nx:[1, 4] }],
    mild:[{ P:[20, 3, 6, -1], nx:[-1, 4] }, { P:[7, 0, 9, 0, -2], nx:[-3, 3] }, { P:[-30, 11, 4, 2], nx:[-2, 2] }, { P:[16, 0, -20, 0, 0, 1], nx:[-1, 5] }],
    med:[{ k:-2, Z:[[1, 2], [-3, 1]], nx:[-2, 4] }, { k:3, Z:[[0, 2], [2, 2]], nx:[-3, 3] }, { Z:[[-1, 3], [4, 1]], nx:[-1, 4] }, { k:-1, Z:[[-2, 1], [0, 1], [5, 1]], nx:[-1, 2] }],
    spicy:[{ Z:[[3, 1, -1], [-1, 2]], bk:[-1, -1] }, { Z:[[.5, 1], [4, 1, -1], [-2, 1]], bk:[1, -1] }, { k:-1, Z:[[2, 3, -1], [-1, 1]], bk:[-1, 1] }, { Z:[[1, 2, -1], [-2, 2]], bk:[-1, -1] }]
  };
  const QG = {   // tab 4.  ex: it is multiplied out, so factorise first
    sweet:[{ Z:[[-2, 1], [1, 2]] }, { Z:[[-1, 1], [1, 1], [3, 1]] }, { Z:[[2, 1], [-1, 2]] }, { Z:[[-3, 1], [0, 2]] }],
    mild:[{ k:-1, Z:[[-1, 2], [2, 1]] }, { Z:[[0, 2], [3, 1]] }, { k:-1, Z:[[-2, 1], [0, 1], [2, 1]] }, { Z:[[-2, 1], [1, 3]] }, { Z:[[-2, 2], [1, 2]] }],
    med:[{ ex:1, Z:[[1, 1], [-1, 1], [3, 1]] }, { ex:1, Z:[[1, 2], [-2, 1]] }, { ex:1, k:-1, Z:[[0, 1], [-2, 1], [3, 1]] }, { ex:1, Z:[[2, 2], [-1, 1]] }],
    spicy:[{ ex:1, Z:[[-2, 1], [-1, 1], [1, 1], [2, 1]] }, { ex:1, Z:[[0, 2], [-1, 1], [3, 1]] }, { ex:1, k:-1, Z:[[1, 3], [-2, 1]] }, { ex:1, Z:[[.5, 1], [2, 1], [-1, 1]] }, { ex:1, k:-1, Z:[[-1, 2], [2, 2]] }]
  };
  const QM = {   // tab 5.  L: the moves, in order: neg −P(x) · k kP(x) · ref P(−x) · both −P(−x) · up P(x) + c · two: which c gives exactly two zeroes?
    sweet:[{ Z:[[-2, 1], [1, 1], [3, 1]], L:["neg", "k"], K:2 }, { Z:[[-1, 2], [2, 1]], L:["neg", "k"], K:3 }, { Z:[[0, 1], [3, 1], [-1, 1]], L:["k", "neg"], K:2 }],
    mild:[{ Z:[[-2, 1], [1, 1], [3, 1]], L:["neg", "ref"] }, { Z:[[-1, 1], [2, 2]], L:["ref", "neg"] }, { Z:[[1, 1], [4, 1], [0, 1]], L:["neg", "ref"] }],
    med:[{ Z:[[-1, 2], [2, 1]], L:["ref", "up"], c:2 }, { Z:[[0, 2], [3, 1]], L:["k", "up"], K:-2, c:-2 }, { Z:[[0, 1], [3, 2]], L:["ref", "up"], c:-2 }, { Z:[[1, 2], [-2, 1]], L:["k", "up"], K:-1.5, c:3 }],
    spicy:[{ Z:[[-1, 2], [2, 1]], L:["both", "two"], c:4 }, { Z:[[0, 1], [3, 2]], L:["both", "two"], c:-4 }, { Z:[[1, 2], [-2, 1]], L:["both", "two"], c:-4 }, { k:-1, Z:[[0, 2], [3, 1]], L:["both", "two"], c:-4 }]
  };
  const BANK = { 1:QS, 2:QK, 3:QE, 4:QG, 5:QM }, LMIX = ["sweet", "mild", "mild", "med", "med", "spicy"], LEVS = ["sweet", "mild", "med", "spicy"];
  /* which steps a question gets */
  const kindOf = q => q.tab === 1 ? "fs" : q.tab === 2 ? q.read ? "read" : q.Z ? "say" : "meet" : q.tab === 3 ? "ends" : q.tab === 4 ? "sk" : "mv";
  let lastL = "";
  const fullQ = q => { if(q.Z && q.k == null) q.k = 1; if(q.u && q.u.k == null) q.u.k = 1; q.kind = kindOf(q); return q; };
  function atLev(t, l, i){ const z = i == null ? pick(BANK[t][l]) : BANK[t][l][i]; return fullQ(Object.assign({ tab:t, l }, JSON.parse(JSON.stringify(z)))); }
  function makeQ(t, set){ let l = set.lev; if(l === "mix"){ do l = pick(LMIX); while(l === lastL && Math.random() < .8); } lastL = l; return atLev(t, l); }
  const DEFQ = {}; TABS.forEach(t => { DEFQ[t] = () => atLev(t, S.set.lev === "mix" ? "sweet" : S.set.lev, 0); });
  const okQ = q => q ? { ok:true } : { ok:false, msg:"Try another question." };
  const qSig = q => JSON.stringify([q.tab, q.kind, q.k, q.Z, q.q, q.P, q.s, q.p, q.r, q.three, q.L, q.K, q.c, q.ex, q.read]);
  const outcomeOf = () => ["MA5-POL-P-01", "Path: graph polynomials", true];

  /* ---------------- everything the steps and the pictures need ---------------- */
  /* the moves of a graph: y = K P(x ÷ s) + C. s = −1 is P(−x) */
  const MVS = { neg:() => ({ K:-1, s:1, C:0 }), k:q => ({ K:q.K, s:1, C:0 }), ref:() => ({ K:1, s:-1, C:0 }), both:() => ({ K:-1, s:-1, C:0 }), up:q => ({ K:1, s:1, C:q.c }), two:q => ({ K:1, s:1, C:q.c }) };
  const moveC = (c, m) => trimP(c.map((v, n) => m.K * v * (m.s < 0 && n % 2 ? -1 : 1) + (n ? 0 : m.C)));
  function derive(q){
    const K = q.kind, F = q.Z ? { k:q.k, Z:q.Z, q:q.q } : null, c = F ? cOfF(F) : q.P;
    const base = c ? { F, c, G:F ? gather(F) : null, zs:F ? gather(F).map(z => z[0]) : null, deg:degP(c), lead:c[c.length - 1], e:endsOf(c), y0:cfAt(c, 0), T:turnsP(c) } : {};
    if(K === "fs") return Object.assign(base, { SR:signRow(F), W:winP(c, { sym:true, bal:.6, r:.2 }) });
    if(K === "meet"){ const { s, p, r } = q, F0 = { k:1, Z:[[s, 1], [p, 1], [r, 1]] }, F1 = { k:1, Z:[[s, 1], [p, 2]] }, F2 = { k:1, Z:[[p, 3]] }, c0 = cOfF(F0), W = winP(c0, { also:[cOfF(F1)] }); return { F0, F1, F2, c:c0, F:F0, c1:cOfF(F1), W, near:p - s, uc:cOfF(q.u) }; }
    if(K === "say" || K === "read"){ const multi = base.G.filter(z => z[1] > 1).pop() || base.G[0], a = multi[0], rest = r6(q.Z.reduce((s, z) => z[0] === a ? s : s * Math.pow(valP(facC(z), a), z[1]), q.k)); return Object.assign(base, { W:K === "read" ? winP(c) : winP(c, { sym:true, bal:.6, r:.2 }), a, m:multi[1], rest }); }
    if(K === "ends"){ const x0 = Math.max(3, ...realZ(c).map(Math.abs)); return Object.assign(base, { w0:x0 * 1.25, W:null }); }
    if(K === "sk") return Object.assign(base, { W:winP(c, { sym:true, bal:.8, r:.16 }), half:q.Z.some(z => !isInt(z[0])) });
    const M = q.L.map(n => { const m = MVS[n](q), d = moveC(c, m); return { n, m, c:d, z:realZ(d) }; }); return Object.assign(base, { M, W:winP(c, { also:M.map(m => m.c), r:.16 }) });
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


  /* ================= relate/polypic.js: what the pictures of polynomials share (the Polynomials series) =================
     After stage.js, steps.js and poly.js. Colours by power, as the algebra tiles have them: ones amber (PC[0]), x blue, x² purple, x³ teal, x⁴ water blue; PF pale; CB pink, not known yet.
     The tool sets G.cells = [] and G.sl = null at the start of a scene.
       chartF(box, powers, o) columns, one for each power, and headS their coloured heads · sliderS a slider for x (G.sl) · ringB a ring round something · txc a label by its middle · fitF a size that fits
       boxNow(k) the room for the picture, gliding from the step before, and still while something is dragged · cellAt(v, x0, y0, x1, y1) a place that can be clicked · isLive(k) ================= */
  const PC = [COL.step, COL.start, COL.times, COL.tealD, COL.waterD, COL.ink, COL.ink, COL.ink, COL.ink], PF = ["#fef3c7", "#dbeafe", "#ede9fe", "#ccfbf1", "#e0f2fe", "#f1f5f9", "#f1f5f9", "#f1f5f9", "#f1f5f9"], BF = ["#fde68a", "#bfdbfe", "#ddd6fe", "#99f6e4"], BS = ["#d97706", "#2563eb", "#7c3aed", "#0d9488"], CB = COL.unk;
  /* a box as it moves from the step before to this one; while something is dragged it stays as it was */
  const bxMix = (a, b, t) => ({ x:lerp(a.x, b.x, t), y:lerp(a.y, b.y, t), w:lerp(a.w, b.w, t), h:lerp(a.h, b.h, t) });
  let LASTB = null;
  const boxNow = k => { if(k === 0 && G.card) return { x:G.u * .6, y:G.u * .4, w:G.W - 1.2 * G.u, h:G.H - .8 * G.u }; if(G.e >= 1 || k === 0){ const id = qKey + "/" + k, my = k === S.step; if(my && S.drag && LASTB && LASTB.id === id) return LASTB.b; const b = boxAt(k); if(my) LASTB = { id, b }; return b; } return bxMix(boxAt(k - 1), boxAt(k), ease(seg(G.e, 0, .7))); };
  const rect = (x, y, w, h, r, fill, st, sw, ex) => `<rect x="${f1(x)}" y="${f1(y)}" width="${f1(Math.max(0, w))}" height="${f1(Math.max(0, h))}" rx="${f1(r)}" fill="${fill}"${st ? ` stroke="${st}" stroke-width="${sw || 1.5}"` : ""}${ex || ""}/>`;
  const txc = (sp, k, x, yc, h, fs, o) => sp.push(txS(k, x, yc + fs * .34, h, Object.assign({ fs, fix:true, halo:false, z:3 }, o || {})));
  const fitF = (h, w, fs, cls) => { const z = txW(h, fs, cls); return z > w ? fs * w / z : fs; };
  const isLive = k => k === S.step && !G.card && liveOn();
  const cellAt = (v, x0, y0, x1, y1) => G.cells.push({ v, x0, y0, x1, y1 });

  /* ---------------- the columns ---------------- */
  function chartF(b, P, o){ const u = G.u, lab = o.lab || 0, ex = o.ex || 0, cw = Math.min((b.w - lab - ex) / P.length, u * (o.max || 8)), W = lab + ex + cw * P.length, x0 = b.x + (b.w - W) / 2; return { P, cw, lab, x0, W, y:o.y, hh:o.hh, cx:n => x0 + lab + cw * (P.indexOf(n) + .5), L:x0 + lab, R:x0 + lab + cw * P.length }; }
  /* main(n), sub(n): the words in each head · yb the foot of the coloured bands */
  function headS(sp, F, o){
    const u = G.u; F.P.forEach(n => {
      const x = F.cx(n) - F.cw / 2 + 1.5, w = F.cw - 3, m = o.main ? o.main(n) : powT(n), s = o.sub ? o.sub(n) : null, two = s != null, fs = fitF(m, w * .9, Math.min(u * 1.5, F.hh * (two ? .44 : .62)));
      sp.push(rawS("bd" + n, rect(x, F.y, w, o.yb - F.y, u * .5, PF[n], null) , { z:0, o:.42 }), rawS("hd" + n, rect(x, F.y, w, F.hh, u * .5, PF[n], PC[n], 1.6), { z:1 }));
      txc(sp, "hm" + n, F.cx(n), F.y + F.hh * (two ? .34 : .5), m, fs, { c:PC[n] }); if(two && (s || o.subWas)) txc(sp, "hs" + n, F.cx(n), F.y + F.hh * .75, s, fitF(s || "0", w * .92, Math.min(u * 1.5, F.hh * .4)), { c:o.subC || COL.line, o:o.subO == null ? 1 : o.subO });
    });
  }
  const ringB = (sp, k, x, y, w, h, c, o) => sp.push(rawS(k, rect(x, y, w, h, G.u * .5, "none", c || CB, 3), Object.assign({ z:3 }, o || {})));
  /* a slider under the picture: x from lo to hi */
  function sliderS(sp, F, y, L, lo, hi, o){
    const u = G.u, a = F.L + u * .8, b = F.R - u * .8, X = v => lerp(a, b, (v - lo) / (hi - lo)); G.sl = { a, b, lo, hi, y, st:o.st || 1 };
    let h = `<path d="M${f1(a)} ${f1(y)}H${f1(b)}" stroke="${COL.soft}" stroke-width="4" stroke-linecap="round"/>`; const step = (b - a) / (hi - lo) < u * 1.5 ? 2 : 1; for(let v = lo; v <= hi + 1e-9; v++) h += `<path d="M${f1(X(v))} ${f1(y - 5)}v10" stroke="${COL.soft}" stroke-width="2"/>`; sp.push(rawS("sl", h, { z:1, o:o.o }));
    const fs = Math.min(u * .86, 16); for(let v = lo; v <= hi + 1e-9; v++) if((v - lo) % step === 0 && Math.abs(v - L.x) > .4) txc(sp, "sn" + v, X(v), y + u * 1.25, vs(v), fs, { c:COL.muted, z:2, o:o.o });
    txc(sp, "sx", clamp(X(L.x), u * 2.1, G.W - u * 2.1), y - u * 1.35, `~x~ = ${nu(L.x)}`, u * 1.08, { c:COL.live, o:o.o }); sp.push(Object.assign(hdlS("x", [X(L.x), y], COL.live, u * .56), { o:o.o == null ? 1 : o.o }));
  }


  /* ================= relate/polygraph.js: graphs of polynomials, from their zeroes (the Polynomials series) =================
     After stage.js, graph.js, plane.js, steps.js, poly.js and polypic.js.
     A polynomial in factored form is { k, Z:[[a, m, s] …], q }: k the number in front · a a zero, m how many times it is there, s = −1 if its factor is written the other way round (3 − x) · q:1 one more factor, x² + 1, that is never 0
       maths      sideAt(a) the side that is 0 at a (½ → 2x − 1) · facC(z) the factor of one zero, once · cOfF(F) the coefficients · gather(F) each zero once, smallest first · degF · leadF(F) → [coefficient, degree] · endsOf(c) → [left, right], 1 up, −1 down
                  realZ(c) every real zero, smallest first · turnsP(c) the turning points [[x, y] …] · signRow(F) → { cuts, rows, prod } the sign of each factor between the zeroes
       writing    facH(F) as HTML, it breaks only between brackets · facT(F) on the board · KINDW, kindI(m) the words and a small picture for single, double, triple
       pictures   winP(c, o) a window that shows every zero, every turning point and P(0), with room for the ends · planeU(b, W) the plane, the two axes with their own scales · polyS a graph, with arrowheads where it goes on
                  zeroS a zero marked on the x-axis · stripsS the signs of the factors in rows, lined up with the plane below · sideS the side of the axis each part has to be on · miniP a small graph to choose from · endI the two ends as a picture ================= */
  const sideAt = a => { if(isInt(a)) return [z0(-a), 1]; for(const d of [2, 3, 4]) if(isInt(r6(a * d))) return [z0(-Math.round(a * d)), d]; return [z0(-a), 1]; };
  const facC = z => { const c = sideAt(z[0]); return z[2] === -1 ? c.map(v => z0(-v)) : c; }, IRR = [1, 0, 1];
  const cOfF = F => trimP(F.Z.reduce((c, z) => { for(let i = 0; i < z[1]; i++) c = mulP(c, facC(z)); return c; }, F.q ? IRR.map(v => v * F.k) : [F.k]));
  const gather = F => { const M = new Map(); F.Z.forEach(([a, m]) => M.set(a, (M.get(a) || 0) + m)); return [...M].sort((p, q) => p[0] - q[0]); }, degF = F => F.Z.reduce((s, z) => s + z[1], F.q ? 2 : 0), leadF = F => { const c = cOfF(F); return [c[c.length - 1], c.length - 1]; };
  const endsOf = c => { const n = degP(c), s = Math.sign(c[n]); return [n % 2 ? -s : s, s]; };
  const derP = c => c.length < 2 ? [0] : c.slice(1).map((v, i) => v * (i + 1)), hornP = (c, x) => c.reduceRight((s, a) => s * x + a, 0);
  /* between two turning points there is at most one zero, so no zero can be missed. A turning point on the axis is a zero too */
  function realZ(c0){
    const c = trimP(c0), n = c.length - 1; if(n < 1) return []; if(n === 1) return [z0(-c[0] / c[1])]; const T = realZ(derP(c)), B = 1 + Math.max(...c.slice(0, -1).map(v => Math.abs(v / c[n]))), P = [-B - 1, ...T, B + 1], sc = Math.max(...c.map(Math.abs)), out = [], push = x => { const h = Math.round(x * 12) / 12, v = Math.abs(hornP(c, h)) < 1e-9 * sc && Math.abs(h - x) < 1e-5 ? r6(h) : x; if(!out.some(o => Math.abs(o - v) < 1e-6)) out.push(v); };
    for(let i = 0; i < P.length; i++){ const x = P[i], v = hornP(c, x); if(i && i < P.length - 1 && Math.abs(v) < 1e-9 * sc * (1 + Math.abs(x)) ** n){ push(x); continue; } if(i < P.length - 1){ let a = x, b = P[i + 1], fa = v; const fb = hornP(c, b); if(fa * fb < 0 && Math.abs(fb) > 1e-9 * sc){ for(let j = 0; j < 90; j++){ const m = (a + b) / 2, w = hornP(c, m); if(w === 0){ a = b = m; break; } if(fa * w < 0) b = m; else { a = m; fa = w; } } push((a + b) / 2); } } }
    return out.sort((p, q) => p - q);
  }
  const turnsP = c => { const d = derP(trimP(c)); return realZ(d).filter(x => { const e = 1e-3; return hornP(d, x - e) * hornP(d, x + e) < 0; }).map(x => [x, z0(r6(hornP(c, x)))]); };
  /* the sign of each factor in each part of the number line: rows in the order they are written, a number in front first */
  function signRow(F){
    const cuts = gather(F).map(z => z[0]), X = cuts.length ? [cuts[0] - 1, ...cuts.slice(1).map((c, i) => (c + cuts[i]) / 2), cuts[cuts.length - 1] + 1] : [0], rows = [];
    if(F.k !== 1) rows.push({ c:[F.k], num:true }); F.Z.forEach(z => { for(let i = 0; i < z[1]; i++) rows.push({ c:facC(z), a:z[0] }); }); if(F.q) rows.push({ c:IRR }); rows.forEach(r => { r.s = X.map(x => Math.sign(valP(r.c, x))); });
    return { cuts, X, rows, prod:X.map((x, i) => rows.reduce((s, r) => s * r.s[i], 1)) };
  }

  /* ---------------- how it is written ---------------- */
  /* one factor: 4 − x when it is written that way round, never −x + 4 */
  const ordF = c => c.length === 2 && c[1] < 0 && c[0] > 0 ? { ord:[0, 1] } : {}, sideH = c => polH(c, ordF(c)), sideT = c => polT(c, ordF(c));
  const upH = m => m > 1 ? `<sup>${m}</sup>` : "", kT = k => k === 1 ? "" : k === -1 ? MINUS : cfT(k);
  const partsF = (F, H) => { const L = []; F.Z.forEach(z => { const c = facC(z), one = terms(c).length === 1, s = H ? `${one ? polH(c) : `(${stay(sideH(c))})`}${upH(z[1])}` : `${one ? polT(c) : `(${sideT(c)})`}${z[1] > 1 ? `^{${z[1]}}` : ""}`; one && z[0] === 0 && z[2] !== -1 ? L.unshift(s) : L.push(s); }); if(F.q) L.push(H ? `(${stay(polH(IRR))})` : `(${polT(IRR)})`); if(!L.length) return [cfT(F.k)]; if(F.k === 1 && L.length === 1 && F.Z.length === 1 && F.Z[0][1] === 1) return [H ? sideH(facC(F.Z[0])) : sideT(facC(F.Z[0]))]; const k = kT(F.k); if(k) L[0] = k + L[0]; return L; };
  const facH = F => partsF(F, 1).map(h => `<span class="nw eqn sn">${h}</span>`).join("<wbr>"), facT = F => partsF(F).join(""), PfH = (F, f) => `${EQ0(`${PX(f || "P")} =`)} ${facH(F)}`;
  const KINDW = ["", "crosses", "touches", "bends"], KINDN = ["", "single", "double", "triple"], KINDL = m => m === 1 ? "crosses the axis" : m === 2 ? "touches the axis and turns back" : "flattens out as it crosses";
  /* the three ways to meet the axis, as small pictures. up: which side it comes from (1 below, −1 above) */
  const KP = { 1:"M6 27C14 21 34 7 42 1", 2:"M8 1C10 20 38 20 40 1", 3:"M6 28C12 14 18 14 24 14S36 14 42 0" };
  /* w: its name under it */
  const kindI = (m, c, w) => `<svg viewBox="0 0 48 ${w ? 37 : 28}" aria-hidden="true" class="kI">${w ? `<text x="24" y="35" font-size="7.6" text-anchor="middle" fill="#334155" style="font-family:var(--uiFont);font-weight:800">${KINDW[m]}</text>` : ""}<path d="M1 ${m === 2 ? 15.5 : 14}H47" stroke="#94a3b8" stroke-width="2"/><path d="${KP[m]}" fill="none" stroke="${c || "currentColor"}" stroke-width="3.4" stroke-linecap="round"/></svg>`;

  /* ---------------- pictures ---------------- */
  /* o = { also: other lists of coefficients to fit in, x:[from, to], sym:true the same distance each way, bal: the smaller side of the x-axis is at least this part of the bigger one, so the plane doesn’t give the answer away, pad, r room for the ends (part of the height) } */
  function winP(c, o){
    o = o || {}; const L = [c].concat(o.also || []), Zs = L.flatMap(realZ), T = L.flatMap(turnsP), xs = Zs.concat(T.map(t => t[0]), [0]), pad = o.pad == null ? 1.3 : o.pad, sy = Math.max(3, ...xs.map(Math.abs)) + pad, x0 = o.x ? o.x[0] : o.sym ? -sy : Math.min(...xs) - pad, x1 = o.x ? o.x[1] : o.sym ? sy : Math.max(...xs) + pad;
    const ys = T.map(t => t[1]).concat(L.map(p => cfAt(p, 0)), [0]); let lo = Math.min(...ys), hi = Math.max(...ys); if(hi - lo < 1.5){ const m = Math.max(...L.map(p => Math.max(Math.abs(hornP(p, x0 + pad * .5)), Math.abs(hornP(p, x1 - pad * .5))))) || 2; lo = Math.min(lo, -m * .7); hi = Math.max(hi, m * .7); } if(o.bal){ const m = Math.max(hi, -lo) * o.bal; hi = Math.max(hi, m); lo = Math.min(lo, -m); } const h = hi - lo, r = o.r == null ? .24 : o.r; return { x0, x1, y0:lo - h * r, y1:hi + h * r };
  }
  const planeU = (b, W) => Object.assign(plotF(b, W), { s:1, uq:true, pl:true });
  const headP = (P, Q, c, s) => { const d = unit2(P, Q), n = [-d[1], d[0]]; return `<path d="M${f1(Q[0])} ${f1(Q[1])}L${f1(Q[0] - d[0] * s + n[0] * s * .5)} ${f1(Q[1] - d[1] * s + n[1] * s * .5)}L${f1(Q[0] - d[0] * s - n[0] * s * .5)} ${f1(Q[1] - d[1] * s - n[1] * s * .5)}Z" fill="${c}"/>`; };
  /* o = { c, o, d how much of it is drawn from the left, a, b only from a to b, go:false no arrowheads, dash, sw, soft labels need not keep off it } */
  function polyS(sp, key, F, f, o){
    o = o || {}; const u = G.u, c = o.c || COL.tealD, op = o.o == null ? 1 : o.o, d = o.d == null ? 1 : o.d, sw = o.sw || Math.max(3, u * .22), A = o.a == null ? F.x0 : Math.max(F.x0, o.a), B = o.b == null ? F.x1 : Math.min(F.x1, o.b), n = 190, end = lerp(A, B, d), R = []; let cur = null, px = null;
    const inn = y => y >= F.y0 && y <= F.y1, edge = (i, j) => { for(let q = 0; q < 26; q++){ const m = (i + j) / 2; if(inn(f(m))) i = m; else j = m; } return i; };
    for(let i = 0; i <= n; i++){ let x = lerp(A, B, i / n); const over = x > end; if(over) x = end; const ok = inn(f(x)); if(ok){ if(!cur){ cur = { P:[], s:px != null || o.a == null || o.a <= F.x0 }; R.push(cur); if(px != null){ const e = edge(x, px); cur.P.push([e, f(e)]); } } cur.P.push([x, f(x)]); if(i === n && !over) cur.e = o.b == null || o.b >= F.x1; } else if(cur){ const e = edge(px, x); cur.P.push([e, f(e)]); cur.e = true; cur = null; } px = x; if(over) break; }
    let h = ""; R.forEach((r, j) => { if(r.P.length < 2) return; const P = r.P.map(p => F.P(p)); sp.push(plS(`${key}${j}`, P, c, { sw, o:op, z:o.z || 2, dash:o.dash, soft:o.soft, fi:d < 1 ? [0, .01] : null })); if(o.go !== false && P.length > 3){ if(r.s) h += headP(P[3], P[0], c, u * .66); if(r.e) h += headP(P[P.length - 4], P[P.length - 1], c, u * .66); } });
    if(h) sp.push(rawS(key + "go", h, { z:o.z || 2, o:op }));
  }
  /* the number of a zero, on a small label under its dot or its handle (r: how far below the axis that reaches). Two that are close together go on two rows */
  function zLab(sp, key, F, a, c, r, o){ const fs = clamp(G.u * .86, 11, 24), h = nu(a), w = txW(h, fs) + fs * .7, L = F.zl || (F.zl = []), x = F.X(a); let row = 0; while(L.some(b => b[2] === row && Math.abs(b[0] - x) < (b[1] + w) / 2)) row++; L.push([x, w, row]); sp.push(txS(key, x, F.Y(0) + r + fs * (1.02 + row * 1.4), h, Object.assign({ fs, c:"#fff", bg:c, own:true, fix:true, z:4 }, o || {}))); }
  /* a zero on the x-axis: a dot, and its number */
  function zeroS(sp, key, F, a, c, o){ o = o || {}; const op = o.o == null ? 1 : o.o; sp.push(dotS(key, F.P([a, 0]), c, G.u * (o.r || .4), { z:4, o:op })); if(o.chip !== false) zLab(sp, key + "c", F, a, c, G.u * (o.r || .4), { o:op }); }

  /* the signs. SR from signRow · y the top, rh one row, lab the room for the names · o = { show(i) how much of row i is there (rows, then the product), hot a part to pick out, name(i) } */
  const SGF = { "1":"#dbeafe", "-1":"#ffedd5" }, SGC = { "1":COL.start, "-1":COL.step }, sgT = s => s > 0 ? "+" : MINUS;
  function stripsS(sp, F, SR, y, rh, lab, o){
    const u = G.u, E = [F.x0, ...SR.cuts, F.x1], n = SR.rows.length; let fsL = Math.min(u * 1.02, rh * .72); SR.rows.concat({ p:1 }).forEach(r => { fsL = Math.min(fsL, fitF(r.p ? "P(x)" : r.num ? cfT(r.c[0]) : sideT(r.c), lab - u * .5, fsL)); });
    SR.rows.map(r => r.s).concat([SR.prod]).forEach((S0, i) => {
      const t = o.show(i), P = i === n, Y = y + i * rh + (P ? rh * .22 : 0), r = SR.rows[i], m = o.part ? o.part(i) : null; if(t <= 0) return; let h = "";
      S0.forEach((s, j) => { if(m && !m[j]) return; const a = F.X(E[j]), b = F.X(E[j + 1]); h += `<rect x="${f1(a + 1)}" y="${f1(Y + 1.5)}" width="${f1(Math.max(1, b - a - 2))}" height="${f1(rh - 3)}" rx="${f1(Math.min(6, rh * .22))}" fill="${SGF[s]}"${P ? ` stroke="${SGC[s]}" stroke-width="1.6"` : ""}/>`; txc(sp, `sg${i}_${j}`, (a + b) / 2, Y + rh / 2, sgT(s), Math.min(rh * .86, (b - a) * .8, u * 1.35), { c:SGC[s], o:t, cls:"ui" }); });
      sp.push(rawS("sr" + i, h, { z:1, o:t })); txc(sp, "sl" + i, F.x - u * .45, Y + rh / 2, P ? "~P~(~x~)" : r.num ? cfT(r.c[0]) : sideT(r.c), fsL, { a:"end", c:P ? COL.ink : COL.line, o:t });
    });
    return { h:n * rh + rh * 1.22 };
  }
  /* where each part of the graph has to be. part(j) → 0 to 1 */
  function sideS(sp, F, SR, part, o){ const E = [F.x0, ...SR.cuts, F.x1], y0 = clamp(F.Y(0), F.y, F.B); SR.prod.forEach((s, j) => { const t = part(j); if(t <= 0) return; const a = F.X(E[j]), b = F.X(E[j + 1]), Y = s > 0 ? F.y : y0, H = s > 0 ? y0 - F.y : F.B - y0; sp.push(rawS("sd" + j, `<rect x="${f1(a)}" y="${f1(Y)}" width="${f1(b - a)}" height="${f1(H)}" fill="${SGF[s]}"/>`, { z:0, o:t * (o && o.o != null ? o.o : .75) })); }); }

  /* a small graph with no numbers. o = { win, L:[{ f, c, dash, sw }], dots:[x …] } */
  function miniP(o){
    const W = 134, H = 88, w = o.win, l = 5, X = x => l + (W - 2 * l) * (x - w.x0) / (w.x1 - w.x0), Y = y => H - l - (H - 2 * l) * (y - w.y0) / (w.y1 - w.y0), ax = clamp(X(0), l, W - l), ay = clamp(Y(0), l, H - l);
    const run = L => { let d = "", on = false; const n = 120; for(let i = 0; i <= n; i++){ const x = lerp(w.x0, w.x1, i / n), y = L.f(x), ok = y > w.y0 && y < w.y1; if(ok) d += `${on ? "L" : "M"}${X(x).toFixed(1)} ${Y(y).toFixed(1)}`; on = ok; } return d ? `<path d="${d}" fill="none" stroke="${L.c || COL.tealD}" stroke-width="${L.sw || 3.2}" stroke-linecap="round" stroke-linejoin="round"${L.dash ? ` stroke-dasharray="${L.dash}"` : ""}/>` : ""; };
    /* two zeroes side by side: the name of the second goes above the axis */
    const D = (o.dots || []).slice().sort((a, b) => a - b), up = new Set(); D.forEach((x, i) => { if(i && !up.has(D[i - 1]) && X(x) - X(D[i - 1]) < 9 + 3.2 * (nu(x).length + nu(D[i - 1]).length)) up.add(x); });
    return `<svg viewBox="0 0 ${W} ${H}" aria-hidden="true"><path d="M${l} ${ay.toFixed(1)}H${W - l}M${ax.toFixed(1)} ${H - l}V${l}" stroke="#94a3b8" stroke-width="1.5" fill="none" stroke-linecap="round"/>${o.L.map(run).join("")}${(o.dots || []).map(x => `<text x="${X(x).toFixed(1)}" y="${(up.has(x) ? ay - 4.5 : ay + 13).toFixed(1)}" font-size="11.500" text-anchor="middle" fill="#475569" style="font-family:var(--mathFont);font-weight:700;paint-order:stroke" stroke="#fff" stroke-width="3">${nu(x)}</text>`).join("")}</svg>`;
  }
  /* what the two ends do: a picture of the ends only */
  const endI = (l, r, c) => { const y = s => s > 0 ? 10 : 78, a = (x0, x1, s) => { const Y0 = s > 0 ? 40 : 48, Y1 = y(s), an = Math.atan2(Y1 - Y0, x1 - x0), z = 11; return `<path d="M${x0} ${Y0}L${x1} ${Y1}" stroke="${c || COL.tealD}" stroke-width="4" stroke-linecap="round"/><path d="M${x1} ${Y1}L${(x1 - Math.cos(an - .5) * z).toFixed(1)} ${(Y1 - Math.sin(an - .5) * z).toFixed(1)}M${x1} ${Y1}L${(x1 - Math.cos(an + .5) * z).toFixed(1)} ${(Y1 - Math.sin(an + .5) * z).toFixed(1)}" stroke="${c || COL.tealD}" stroke-width="4" stroke-linecap="round"/>`; }; return `<svg viewBox="-12 0 158 88" aria-hidden="true"><path d="M-7 44H141" stroke="#94a3b8" stroke-width="1.500"/><g fill="none">${a(48, 32, l)}${a(86, 102, r)}<path d="M57 44H78" stroke="#cbd5e1" stroke-width="3" stroke-dasharray="1 7" stroke-linecap="round"/></g></svg>`; };


  /* =====================================================================
     THE STEPS of each question
     ===================================================================== */
  const REVEAL = ["z1", "z2", "s1", "s2", "s3", "alt", "y", "name", "why", "why3", "near", "zoom", "pick", "how0", "how1", "how2", "how3", "k", "lead", "size", "far", "out", "right", "left", "fac", "yint", "neg", "kk", "ref", "both", "up", "upn", "two"];
  const pg = (k, id, a, b) => { const i = IDX[id]; return i == null || k < i ? 0 : k > i ? 1 : seg(G.e, a || 0, b == null ? 1 : b); };
  function stepsFor(add0, q, R, set){ ({ fs:stepsFs, meet:stepsMeet, say:stepsSay, read:stepsRead, ends:stepsEnds, sk:stepsSk, mv:stepsMv }[q.kind])(polyAdd(add0, q), q, R, set); }
  const liveD = o => Object.assign({ dur:900, side:liveCard, sideKey:"live" }, o || {});
  const P_ = f => EQ0(PX(f || "P")), PA = a => EQ0(PX("P", nu(a))), nN = v => v < 0 ? `(${nu(v)})` : nu(v), numW = n => ["no", "one", "two", "three", "four", "five", "six"][n] || String(n), minusL = a => a === 0 ? X_ : `${X_} ${a > 0 ? MINUS : "+"} ${nu(Math.abs(a))}`;
  const facOneH = z => sideH(facC(z)), listZ = a => listAnd(a.map(nu)), recL = (n, v, g, o) => Object.assign({ h:`<span class="nmL">${n}</span> ${v}`, gate:g }, o || {}), sortN = a => a.slice().sort((p, q) => p - q);
  const eqB = (l, r) => EQ0(`${l.replace(/ × /g, " ×&nbsp;")} =&nbsp;${r}`), Y_ = LV("y"), yEq = h => EQ0(`${Y_} = ${h}`), yF = (F, e) => `<span class="nw eqn sn">${Y_} = ${partsF(F, 1).join("")}${e || ""}</span>`, timesN = (n, w) => n === 1 ? "once" : n === 2 ? "twice" : `${numW(n)} times`;
  /* two or three choices that are pictures */
  const askP = (q, L, ok, o) => Object.assign({ q, ms:1300, opts:L.map((z, i) => ["abcd"[i], z[0], z[1]]), ok:"abcd"[ok || 0], why:Object.fromEntries(L.map((z, i) => ["abcd"[i], z[2] || ""])) }, o || {});
  const KASK = (q, ok, why, o) => askP(q, [["It crosses", kindI(1, "", 1), why[0]], ["It touches and turns back", kindI(2, "", 1), why[1]], ["It bends", kindI(3, "", 1), why[2]]], ok - 1, o);

  /* the zeroes of a product: the right list, every sign swapped, one left out, 0 put in */
  function zerL(F, zs, q){
    const w = F.Z.find(z => z[0] !== 0) || F.Z[0], D = facOneH(w), nz = zs.filter(a => a !== 0), h0 = F.Z.map(z => z[0]);
    return [[listZ(zs), Yes(`each factor is 0 at one number.${F.q ? ` And ${EQ0(`${powH(2)} + 1`)} is never 0.` : ""}`)], [listZ(sortN(zs.map(a => z0(-a)))), `Look again: ${D} is 0 when x is ${nu(w[0])}.`],
      F.q ? [listZ(sortN(zs.concat([1, -1].filter(a => !zs.includes(a)).slice(0, 1)))), `${EQ0(`${powH(2)} + 1`)} is never 0: a square is never negative.`] : nz.length < zs.length ? [listZ(nz), `x is a factor too, and it is 0 when x is 0.`] : zs.length > 1 ? [listZ(zs.slice(0, -1)), `There is another factor: ${facOneH(F.Z.find(z => z[0] === zs[zs.length - 1]))}.`] : null,
      !zs.includes(0) ? [listZ(sortN(zs.concat([0]))), `At 0, ${P_()} is ${nu(valP(cOfF(F), 0))}, not 0.`] : null, zs.length > 1 ? [listZ(zs.slice(0, -1)), `There is another factor: ${facOneH(F.Z.find(z => z[0] === zs[zs.length - 1]))}.`] : null, [nu(zs.length > 1 ? r6(zs[0] - 1) : r6(zs[0] + 1)), "Put it in and check."]];
  }

  /* ---------------- tab 1: from the factors ---------------- */
  function stepsFs(add, q, R, set){
    const { F, c, SR, zs, y0 } = R, z = q.Z.find(v => v[0] !== 0) || q.Z[0], a = z[0], D = facC(z), Dh = sideH(D), n = zs.length, right = D[1] > 0, ex = right ? a - 1 : a + 1, tr = [r6(a / 2), -1, -2, a - 1].find(t => t < 0 && valP(D, t) > 0);
    add("z1", "Start with one factor", `${P_()} is 0 when any factor is 0.`, { ask:askD(`Which x makes ${Dh} equal to 0?`, [[nu(a), Yes(`${EQ0(`${putParts(D, a, true)} = 0`)}.`)], [nu(-a), `Then ${Dh} is ${nu(valP(D, -a))}.`], ["0", `Then ${Dh} is ${nu(cfAt(D, 0))}.`]]) });
    add("z2", "Every zero", "Make each factor 0 in turn.", { ask:askD(`What are the zeroes of ${P_()}?`, zerL(F, zs, q)), w:[recL("zeroes", listZ(zs), "z2")] });
    if(set.what) add("word", "Zeroes or roots?", "The numbers are the same. The words are different.", { ask:askD(`The function ${P_()} has zeroes ${listZ(zs)}. What are they called for the equation ${EQ0(`${PX("P")} = 0`)}?`, [["Its roots", Yes(`a function has zeroes, and an equation has roots.`)], ["Its factors", `A factor is a part of the product, such as ${Dh}.`], ["Its coefficients", "A coefficient is a number in front of a power of x."]]), w:[SENT(`The function has zeroes. The equation ${EQ0(`${PX("P")} = 0`)} has roots.`, { gate:"word" })] });
    add("s1", "The sign of one factor", "Try a number on each side.", { ask:askD(`Where is ${Dh} negative?`, [[`To the ${right ? "left" : "right"} of ${nu(a)}`, Yes(`at ${nu(ex)}, ${EQ0(`${putParts(D, ex, true)} = ${nu(valP(D, ex))}`)}.`)], [`To the ${right ? "right" : "left"} of ${nu(a)}`, `Try ${nu(right ? a + 1 : a - 1)}: ${EQ0(`${putParts(D, right ? a + 1 : a - 1, true)} = ${nu(valP(D, right ? a + 1 : a - 1))}`)}, which is positive.`], ["Where x is negative", tr != null ? `At ${nu(tr)}, ${Dh} is ${nu(valP(D, tr))}, which is positive.` : `Not only there: at 0, ${Dh} is ${nu(cfAt(D, 0))}.`]]) });
    const mid = n > 1 ? 1 : 0, sg = j => SR.rows.map(r => r.s[j]), nw = j => sg(j).filter(s => s < 0).length, W2 = j => SR.prod[j] > 0 ? "Above the axis" : "Below the axis", N2 = j => SR.prod[j] > 0 ? "Below the axis" : "Above the axis", cnt = j => { const m = nw(j); return m === 0 ? "every sign is +, so the product is positive" : `${numW(m)} negative sign${m > 1 ? "s" : ""}, so the product is ${SR.prod[j] > 0 ? "positive" : "negative"}`; };
    if(n > 1) add("s2", "Multiply the signs", "Read down one part of the number line.", { ask:askD(`Between ${nu(zs[0])} and ${nu(zs[1])}, where is the graph?`, [[W2(mid), Yes(`${cnt(mid)}.`)], [N2(mid), `Count the negative signs: ${nw(mid)}.`], ["On the axis", "It is on the axis only where a factor is 0."]]) });
    add("s3", "Every part", "Do the same in each part.", { ask:askD(`To the left of ${nu(zs[0])}, where is the graph?`, [[W2(0), Yes(`${cnt(0)}.`)], [N2(0), `Count the negative signs: ${nw(0)}.`], ["You can’t tell", "The signs of the factors tell you."]]), w:[{ h:() => told("s3") ? `<span class="nmL">signs</span> ${SR.prod.map(s => `<span class="${s > 0 ? "sgP" : "sgN"}">${sgT(s)}</span>`).join(" ")}` : "", gate:"s3" }] });
    if(set.what && n > 1) add("alt", "Why does it change sides?", "Look at the rows of signs.", { ask:askD(`What happens at ${nu(zs[1])}?`, [["One factor changes sign", Yes("so the product changes sign, and the graph goes to the other side of the axis.")], ["Every factor changes sign", `Only ${facOneH(F.Z.find(v => v[0] === zs[1]))} is 0 there.`], ["The signs all stay the same", "Look on both sides of the line."]]) });
    const cs = F.Z.map(v => cfAt(facC(v), 0)).concat(F.q ? [1] : []), all = (F.k === 1 ? [] : [F.k]).concat(cs), sum = r6(cs.reduce((s, v) => s + v, 0));
    add("y", "Where does it cross the y-axis?", "Put 0 in for x.", { ask:askD(`What is ${PA(0)}?`, [[nu(y0), Yes(`${eqB(all.map((v, i) => i ? nN(v) : nu(v)).join(" × "), nu(y0))}.`)], y0 ? [nu(-y0), "Check the sign: count the negative numbers."] : [nu(r6(cs.filter(v => v).reduce((s, v) => s * v, F.k))), "x is a factor, and it is 0 here."], [nu(sum) === nu(y0) || nu(sum) === nu(-y0) ? nu(r6(y0 + 1)) : nu(sum), nu(sum) === nu(y0) || nu(sum) === nu(-y0) ? "Multiply them again." : "Multiply the numbers. Don’t add them."], [nu(valP(c, 1)), `That is ${PA(1)}. Put in 0, not 1.`], [nu(valP(c, -1)), `That is ${PA(-1)}. Put in 0, not ${MINUS}1.`]]), w:[{ h:EQ0(`${PX("P", 0)} = ${nu(y0)}`), gate:"y" }] });
    add("draw", "Draw the graph", "The graph stays in the shading.", { dur:2600, lin:true, say:`It meets the axis at ${listZ(zs)}${n > 1 ? ", and changes sides each time" : ""}.` });
    add("live", "Explore", "Drag a zero along the axis.", liveD());
  }

  /* ---------------- tab 2: single, double and triple zeroes ---------------- */
  const VERD = { a:"it would cross", b:"it would touch and turn back", c:"it would bend" };
  function stepsMeet(add, q, R, set){
    const { s, p, r } = q, pH = nu(p), lo = Math.min(p, r), hi = Math.max(p, r), Dp = facOneH([p]), Ds = facOneH([s]), n = R.near;
    add("two", "Slide two zeroes together", `The zero at ${nu(r)} is going to slide to ${pH}.`, { ask:KASK(`What will the graph do at ${pH} then?`, 2, [], { hold:true }) });
    add("slide", "Slide it", "", { dur:2800, lin:.3, tipNow:() => `The part between ${nu(lo)} and ${nu(hi)} gets shorter and flatter until it has gone.${verdict("two", VERD, "b")}`, w:[SENT(`Two zeroes at ${pH}: the graph <b>touches</b> the axis and turns back.`, { end:true })] });
    add("name", "Write it", `Now two factors are 0 at ${pH}.`, { ask:askD(`How do we write ${P_()} now?`, [[facH(R.F1), Yes(`${Dp} is there twice. ${pH} is a <b>double zero</b>.`)], [facH({ k:1, Z:[[s, 1], [p, 1]] }), `${Dp} is there twice, once for each zero.`], [facH({ k:1, Z:[[s, 2], [p, 1]] }), `${Ds} is there once. Which one is there twice?`]]), w:[{ h:PfH(R.F1), gate:"name" }] });
    if(set.what) add("why", "Why doesn’t it cross?", `Look just before ${pH} and just after it.`, { ask:askD(`How many factors change sign at ${pH}?`, [["Two", Yes(`they change together, so the product keeps its sign. The graph stays on the same side.`)], ["One", `${Dp} is there twice.`], ["None", `${Dp} is negative before ${pH} and positive after it.`]]) });
    if(q.three){
      const near = F => yF(F);
      add("zoom", `Zoom in on ${pH}`, `Close to ${pH}, ${Ds} is about ${nu(n)}.`, { ask:askD("Which simple graph does it look like there?", [[near({ k:n, Z:[[p, 2]] }), Yes(`${Ds} is nearly ${nu(n)} all the way, so it looks like a parabola.`)], [near({ k:n, Z:[[p, 1]] }), `${Dp} is there twice.`], [near({ k:1, Z:[[p, 2]] }), `The other factor is about ${nu(n)}, not 1.`]], { ms:2600 }), w:[SENT(`Close to ${pH} it looks like ${near({ k:n, Z:[[p, 2]] })}.`, { gate:"zoom" })] });
      add("three", "Bring in the third one", `Now the zero at ${nu(s)} is going to slide to ${pH} as well.`, { ask:KASK(`What will the graph do at ${pH} then?`, 3, [], { hold:true }) });
      add("slide3", "Slide it", "", { dur:2800, lin:.3, tipNow:() => `It crosses again, and it is flat for a moment as it does.${S.votes.three === "a" ? " You said it would cross. It does, and it bends on the way." : verdict("three", VERD, "c")}`, w:[SENT(`Three zeroes at ${pH}: the graph <b>bends</b>. It flattens out as it crosses. ${pH} is a <b>triple zero</b>.`, { end:true }), { h:PfH(R.F2), end:true }] });
      if(set.what) add("why3", "Why does it cross again?", `Look just before ${pH} and just after it.`, { ask:askD(`How many factors change sign at ${pH} now?`, [["Three", Yes(`an odd number of sign changes, so the product changes sign.`)], ["Two", `${Dp} is there three times now.`], ["One", `${Dp} is there three times now.`]]) });
    }
    const m4 = q.three ? 4 : 1, F4 = { k:1, Z:[[p, 4]] };
    add("rule", q.three ? "One, two, three" : "One or two", q.three ? "Odd: it changes sides. Even: it stays on the same side." : "Once: it crosses. Twice: it touches.", q.three ? { ask:askD(`What does ${yF(F4)} do at ${pH}?`, [["It touches and turns back", Yes("four factors change sign together, so the sign stays the same. It is even flatter than a double zero.")], ["It crosses", "Four sign changes: is the product + or − on the other side?"], ["It doesn’t reach the axis", `At ${pH} every factor is 0.`]]), w:[SENT("<b>Single</b> zero: crosses. <b>Double</b>: touches. <b>Triple</b>: bends, and flattens as it crosses.")] } : { dur:900, say:"A <b>single</b> zero crosses the axis. A <b>double</b> zero touches it and turns back.", w:[SENT("<b>Single</b> zero: crosses. <b>Double</b> zero: touches.")] });
    pickStep(add, "use", q.u, "Which graph is it?", "Look at each zero, one at a time."); add("live", "Explore", "Drag the zeroes. Put two or three together.", liveD());
  }
  /* choose the graph: the right one, how it meets the axis swapped, and upside down */
  function pickStep(add, id, F, t, tip){
    const G2 = gather(F), c = cOfF(F), i = G2.findIndex(z => z[1] > 1), Gm = G2.map(z => z.slice()); let dW;
    if(G2.length > 1 && new Set(G2.map(z => z[1])).size > 1){ const ms = Gm.map(z => z[1]); ms.push(ms.shift()); Gm.forEach((z, j) => { z[1] = ms[j]; }); dW = `At ${nu(G2[0][0])} it should ${G2[0][1] === 1 ? "cross" : G2[0][1] === 2 ? "touch" : "flatten as it crosses"}: ${facOneH([G2[0][0]])} is there ${timesN(G2[0][1])}.`; } else { Gm[0][1] = Gm[0][1] === 2 ? 1 : 2; dW = `At ${nu(G2[0][0])}, ${facOneH([G2[0][0]])} is there ${timesN(G2[0][1])}.`; }
    const F2 = { k:F.k, Z:Gm }, dots = G2.map(z => z[0]), mk1 = f => { const d = cOfF(f), w = winP(d, { x:[Math.min(-1, ...dots) - 1.5, Math.max(1, ...dots) + 1.5], r:.3 }); return miniP({ win:w, L:[{ f:x => hornP(d, x) }], dots }); }, L = leadF(F);
    add(id, t, tip, { ask:askP(`Which is ${yF(F, "?")}`, [["Graph", mk1(F), Yes(`${G2.map(z => `${z[1] === 1 ? "crosses" : z[1] === 2 ? "touches" : "flattens"} at ${nu(z[0])}`).join(", ")}. ${terH(L[0], L[1])} is ${L[0] > 0 ? "positive" : "negative"} for big x, so the right-hand end goes ${L[0] > 0 ? "up" : "down"}.`)], ["Graph", mk1(F2), dW], ["Graph", mk1({ k:-F.k, Z:F.Z }), `Try a big x: ${terH(L[0], L[1])} is ${L[0] > 0 ? "positive" : "negative"}, so the right-hand end goes ${L[0] > 0 ? "up" : "down"}.`]], 0) });
  }

  /* what does it do at each zero? */
  function stepsSay(add, q, R, set){
    const { F, G:G2, zs, a, m, rest } = R, aH = nu(a), Dh = facOneH([a]), oth = { k:F.k, Z:F.Z.filter(z => z[0] !== a) };
    add("z2", "Every zero", "Make each factor 0 in turn.", { ask:askD(`What are the zeroes of ${P_()}?`, zerL(F, zs, q)), w:[recL("zeroes", listZ(zs), "z2")] });
    G2.forEach((z, i) => { const D = facOneH([z[0]]), t = `${D} is there ${timesN(z[1])}`; add("how" + i, `At ${nu(z[0])}`, `How many times is ${D} there?`, { ask:KASK(`What does the graph do at ${nu(z[0])}?`, z[1], [1, 2, 3].map(j => j === z[1] ? Yes(`${t}. ${j === 1 ? "One factor changes sign." : j === 2 ? "Two factors change sign together, so it stays on the same side." : "Three factors change sign together, so it changes sides, and it is flat for a moment."}`) : j === 1 && z[1] === 3 ? `It does cross, but ${t}. So it flattens on the way through.` : `${t}, so ${z[1] === 1 ? "one factor changes" : `${numW(z[1])} factors change`} sign.`)), w:[recL(`at ${nu(z[0])}`, `<span class="ui">${KINDW[z[1]]}</span>`, "how" + i)] }); });
    if(m > 1){ const L = [[nu(rest), Yes(`so close to ${aH} the graph looks like ${yF({ k:rest, Z:[[a, m]] })}.`)], [nu(-rest), "Check the sign."], [nu(Math.abs(rest) === 1 ? 2 * rest : F.k === 1 ? r6(rest + 1) : r6(rest / F.k)), F.k === 1 || Math.abs(rest) === 1 ? "Work it out again." : `The ${kT(F.k)} in front counts too.`], ["0", `Leave out ${EQ0(`${a === 0 ? "" : "("}${polH(sideAt(a))}${a === 0 ? "" : ")"}${upH(m)}`)}: that is the part that is 0.`]]; add("near", `Zoom in on ${aH}`, `Everything except ${EQ0(`${a === 0 ? "" : "("}${polH(sideAt(a))}${a === 0 ? "" : ")"}${upH(m)}`)} is nearly the same number there.`, { ask:askD(`Put ${aH} into ${facH(oth)}. What is it?`, L, { ms:2600 }), w:[SENT(`Close to ${aH} it looks like ${yF({ k:rest, Z:[[a, m]] })}.`, { gate:"near" })] }); }
    pickStep(add, "pick", F, "Which graph is it?", "Use what it does at each zero.");
    add("draw", "Here it is", `It crosses the y-axis at ${nu(R.y0)}.`, { dur:2400, lin:true, say:`${G2.map(z => cap(`${KINDW[z[1]] === "bends" ? "flattens as it crosses" : KINDW[z[1]]} at ${nu(z[0])}.`)).join(" ")}`, w:[{ h:EQ0(`${PX("P", 0)} = ${nu(R.y0)}`) }] });
    add("live", "Explore", "Drag the zeroes. Put two or three together.", liveD());
  }

  /* from the graph to its equation */
  function stepsRead(add, q, R, set){
    const { F, G:G2, zs, y0 } = R, F1 = { k:1, Z:G2.map(z => [z[0], z[1]]) }, v1 = valP(cOfF(F1), 0), K_ = LV("k"), eqH = `${K_}${facH(F1)}`;
    add("z2", "Read the zeroes", "Where does it meet the x-axis?", { ask:askD(`What are the zeroes of ${P_()}?`, [[listZ(zs), Yes("the graph meets the axis at each of them.")], [listZ(sortN(zs.map(a => z0(-a)))), "Read them off the x-axis."], [listZ(sortN(zs.concat([0]))), `At 0 the height is ${nu(y0)}, not 0.`], zs.length > 1 ? [listZ(zs.slice(1)), `It meets the axis at ${nu(zs[0])} as well.`] : null]), w:[recL("zeroes", listZ(zs), "z2")] });
    G2.forEach((z, i) => { const [a, m] = z, f = j => EQ0(`(${stay(polH(sideAt(a)))})${upH(j)}`), nz = EQ0(`(${stay(polH(sideAt(-a)))})${upH(m)}`); add("how" + i, `At ${nu(a)}`, `It ${KINDL(m)}.`, { ask:askD(`Which factor is there for ${nu(a)}?`, [[f(m), Yes(`${m === 1 ? "it crosses, so the factor is there once" : m === 2 ? "it touches, so the factor is there twice" : "it flattens as it crosses, so the factor is there three times"}.`)], [f(m === 1 ? 2 : m === 2 ? 1 : 2), m === 1 ? "Then it would touch and turn back." : m === 2 ? "Then it would cross." : "Then it would touch and turn back."], [nz, `That is 0 at ${nu(-a)}.`]]), w:[recL(`at ${nu(a)}`, f(m), "how" + i)] }); });
    const wr = r6(v1 / y0);
    add("k", "The number in front", `${P_()} is ${eqH}, and ${EQ0(`${PX("P", 0)} = ${nu(y0)}`)}.`, { ask:askD(`What is ${K_}?`, [[cfT(q.k), Yes(`at 0 the factors make ${nu(v1)}, and ${EQ0(`${K_} × ${nN(v1)} = ${nu(y0)}`)}.`)], [cfT(-q.k), "Check the sign."], [nu(y0), `That is ${PA(0)}. The factors are not all 1 there.`], [cfT(wr), "Divide the other way round."], [cfT(q.k + 1), "Put 0 into the factors again."]]), w:[{ h:EQ0(`${K_} × ${nN(v1)} = ${nu(y0)}`), gate:"k" }, { h:PfH(F), ans:true, gate:"k" }] });
    if(set.what){ const i = G2.findIndex(z => z[1] > 1), up = (j, d) => facH({ k:F.k, Z:G2.map((z, n) => [z[0], z[1] + (n === j ? d : 0)]) }), at = nu(G2[i][0]); add("deg", "Is it the only one?", "We used the lowest degree that fits.", { ask:askD(`Which of these also ${listAnd(G2.map(z => `${z[1] === 1 ? "crosses" : z[1] === 2 ? "touches" : "flattens as it crosses"} at ${nu(z[0])}`))}?`, [[up(i, 2), Yes(`${G2[i][1] + 2} factors change sign together there. It would be flatter near ${at}.`)], [up(i, 1), `${numW(G2[i][1] + 1)} factors: then it would ${G2[i][1] % 2 ? "touch" : "cross"} at ${at}.`.replace(/^./, s => s.toUpperCase())], G2.length > 1 ? [up(G2.findIndex((z, n) => n !== i), 1), `Then ${nu(G2.find((z, n) => n !== i)[0])} would change too.`] : null]) }); }
    add("live", "Explore", "Drag the zeroes. Put two or three together.", liveD());
  }

  /* ---------------- tab 3: both ends ---------------- */
  const upW = s => s > 0 ? "It goes up" : "It goes down", endsT = e => e[0] === e[1] ? (e[0] > 0 ? "both ends go up" : "both ends go down") : (e[0] > 0 ? "up on the left, down on the right" : "down on the left, up on the right");
  const powN = (x, n) => EQ0(`${nN(x)}<sup>${n}</sup>`);
  function stepsEnds(add, q, R, set){
    const { c, deg:n, lead:v, e } = R, lt = terH(v, n), T = terms(c), fac = !!q.Z, big1 = x => T.map(([a, m]) => [Math.abs(a * Math.pow(x, m)), a, m]).sort((p, r) => r[0] - p[0]);
    if(fac){
      const w1 = q.Z.reduce((s, z) => s * Math.pow(facC(z)[1], z[1]), q.k), dW = q.Z.length, abs1 = Math.abs(v);
      add("lead", "Find the leading term", "Take the x from every bracket, as many times as the bracket is there.", { ask:askD("Multiply them. What is the leading term?", [[lt, Yes(`${EQ0(q.Z.map(z => { const k = facC(z)[1]; return `${k < 0 || Math.abs(k) !== 1 ? "(" : ""}${terB(k, 1, 1).replace(/^/, k < 0 ? MINUS : "")}${k < 0 || Math.abs(k) !== 1 ? ")" : ""}${upH(z[1])}`; }).reduce((L, h) => L.concat(h), q.k === 1 ? [] : [nu(q.k)]).join(" × "))}.`)], [terH(-v, n), "Count the negative signs."], dW < n ? [terH(v, dW), "A bracket with a power gives that many factors of x."] : [terH(v, n + 1), "Count the brackets."], abs1 !== 1 ? [terH(Math.sign(v), n), "The numbers in front are multiplied too."] : [terH(2 * v, n), "Multiply the numbers in front of each x."]]), w:[recL("leading term", lt, "lead")] });
    } else {
      const B = big1(1), H = big1(100), sz = (o, x) => { const a = Math.abs(o[1]), m = o[2], w = m ? `${x}${m > 1 ? `<sup>${m}</sup>` : ""}` : ""; return !m ? `The constant term is always ${cfT(a)}.` : a === 1 && m === 1 ? `Its size is ${vs(o[0])}.` : `${EQ0(`${a === 1 ? w : `${cfT(a)} × ${w}`} = ${vs(o[0])}`)}.`; }, third = B.slice(1).find(o => o[2] !== n) || B[1];
      add("size", "When x is 1", "Compare the sizes. Leave the signs for later.", { ask:askD("Which term is the biggest?", [[terH(B[0][1], B[0][2]), Yes(`its size is ${vs(B[0][0])}. The leading term is only ${vs(Math.abs(v))}.`)], [lt, `It has the highest power, but its size at 1 is only ${vs(Math.abs(v))}.`], [terH(third[1], third[2]), `Its size is ${vs(third[0])}. There is a bigger one.`]]) });
      add("far", "When x is 100", "A long way to the right.", { ask:askD("Which term is the biggest now?", [[lt, Yes(`${sz(H[0], 100)} The next one is ${vs(H[1][0])}.`)]].concat(H.slice(1, 3).map(o => [terH(o[1], o[2]), `${sz(o, 100)} ${lt} is ${vs(H[0][0])}.`])), { ms:1800 }), w:[SENT(`A long way out, ${lt} is much bigger than all the others.`, { gate:"far" })] });
      const nxt = H[1], cst = cfAt(c, 0);
      add("out", "Zoom out", "Look at the graph from a long way away.", { ask:askD("Which graph will it look like?", [[yEq(lt) + "\u200b".repeat(6), Yes("the other terms are too small to see from there.")], [yEq(terH(nxt[1], nxt[2])), `At 100 the size of that term is ${vs(nxt[0])}. The size of ${lt} is ${vs(H[0][0])}.`], [yEq(nu(cst)), "The constant term is the smallest one out there."]], { ms:3200 }), w:[recL("leading term", lt, "out")] });
    }
    const R1 = r6(v * Math.pow(100, n)), L1 = r6(v * Math.pow(-100, n));
    add("right", "The right-hand end", "Put in a big number, such as 100.", { ask:askD(`${lt} at 100: what does the right-hand end do?`, [[upW(e[1]), Yes(`${eqB(`${Math.abs(v) === 1 ? (v < 0 ? MINUS : "") : nu(v) + " × "}100<sup>${n}</sup>`, vs(R1))}.`)], [upW(-e[1]), v < 0 ? "The number in front is negative." : "A positive number to any power is positive."], ["It flattens out", `The bigger x gets, the further ${lt} is from 0.`]], { ms:1500 }) });
    add("left", "The left-hand end", `Put in ${MINUS}100.`, { ask:askD(`${lt} at ${MINUS}100: what does the left-hand end do?`, [[upW(e[0]), Yes(`${powN(-100, n)} is ${n % 2 ? "negative: an odd number of negatives" : "positive: an even number of negatives"}. ${eqB(`${Math.abs(v) === 1 ? (v < 0 ? MINUS : "") : nu(v) + " × "}(${MINUS}100)<sup>${n}</sup>`, vs(L1))}.`)], [upW(-e[0]), `${powN(-100, n)} is ${n % 2 ? "negative" : "positive"}. Count the negatives.`], ["It flattens out", `${lt} gets further and further from 0 that way too.`]], { ms:1500 }), w:[SENT(`${cap(endsT(e))}.`, { gate:"left" })] });
    const E4 = [[1, 1], [-1, 1], [-1, -1], [1, -1]], pics = (ok, why) => { const L = E4.map(z => [cap(endsT(z)), endI(z[0], z[1]), z[0] === ok[0] && z[1] === ok[1] ? why(z, 1) : why(z, 0)]).sort((p, r) => /^Yes/.test(r[2]) - /^Yes/.test(p[2])); return askP("", L, 0); };
    if(q.nx){ const [a, m] = q.nx, h = terH(a, m), ok = [m % 2 ? -Math.sign(a) : Math.sign(a), Math.sign(a)]; add("next", "Another one", "Odd degree: the ends go opposite ways. Even degree: they go the same way.", { ask:Object.assign(pics(ok, (z, y) => y ? Yes(`degree ${m} is ${m % 2 ? "odd, so the ends are opposite" : "even, so the ends match"}, and the ${nu(a) === "1" ? "leading coefficient is positive" : `${nu(a)} makes the right-hand end go ${a > 0 ? "up" : "down"}`}.`) : (z[0] === z[1]) !== (m % 2 === 0) ? `Degree ${m} is ${m % 2 ? "odd" : "even"}: the ends go ${m % 2 ? "opposite ways" : "the same way"}.` : `Put in 100: ${h} is ${a > 0 ? "positive" : "negative"}, so the right-hand end goes ${a > 0 ? "up" : "down"}.`), { q:`The leading term is ${h}. What do the ends do?` }), w:[SENT("<b>Odd</b> degree: the ends go opposite ways. <b>Even</b> degree: they go the same way.")] }); }
    if(q.bk){ const [l, r] = q.bk, same = l === r, m = same ? 4 : 3, a = r * 2, mk = (k, d) => terH(k, d); add("back", "Work backwards", same ? "Both ends go the same way." : "The ends go opposite ways.", { ask:askD(`${cap(endsT([l, r]))}. Which could be the leading term?`, [[mk(a, m), Yes(`degree ${m} is ${same ? "even, so the ends match" : "odd, so the ends are opposite"}. At 100 it is ${a > 0 ? "positive" : "negative"}.`)], [mk(-a, m), `At 100 it is ${a > 0 ? "negative" : "positive"}, so the right-hand end goes ${a > 0 ? "down" : "up"}.`], [mk(a, m === 4 ? 3 : 4), `Degree ${m === 4 ? "3 is odd: the ends go opposite ways" : "4 is even: the ends go the same way"}.`]]), w:[SENT("<b>Odd</b> degree: the ends go opposite ways. <b>Even</b> degree: they go the same way.")] }); }
    if(set.what && q.l !== "sweet") add("must", "Must it have a zero?", "Think about where the ends are.", { ask:askD("Can a polynomial of degree 3 miss the x-axis completely?", [["No, never", Yes("one end is above the axis and the other is below, so it has to cross somewhere.")], ["Yes, if it is moved up far enough", "However far up it goes, one end still goes down for ever."], ["Yes, some have no zeroes", `That can happen with an even degree, such as ${EQ0(`${powH(2)} + 1`)}.`]]), w:[SENT("An odd degree has at least one zero. An even degree may have none.", { gate:"must" })] });
    add("live", "Explore", "Change the degree. Zoom out.", liveD());
  }

  /* ---------------- tab 4: the class makes a sketch out of its features. Nothing is marked until it is finished ----------------
     S.mk = { z:{ zero: how many times, or 0 if that isn't chosen yet }, L, R the ends: 1 up, −1 down, 0 not chosen }.  What the class leaves out is filled in with the right answer on the next step */
  function mk(){ if(!S.mk || S.mk.key !== qKey) S.mk = { key:qKey, z:{}, L:0, R:0 }; return S.mk; }
  const mkZ = M => Object.keys(M.z).map(Number).sort((a, b) => a - b);
  /* the sketch as it stands on step k */
  function skAt(k){
    const M = mk(), R = S.R, T = new Map(R.G), i = n => IDX[n], own = mkZ(M), late = n => k > i(n), zs = own.length ? own : late("zer") ? R.zs : [];
    return { z:k < i("zer") ? [] : zs.map(a => [a, k < i("how") ? 0 : M.z[a] || (late("how") ? T.get(a) || 1 : 0)]), L:k < i("ends") ? 0 : M.L || (late("ends") ? R.e[0] : 0), R:k < i("ends") ? 0 : M.R || (late("ends") ? R.e[1] : 0), own:own.length > 0 };
  }
  const degS = s => s.z.reduce((t, z) => t + z[1], 0), endS_ = s => s.L * (degS(s) % 2 ? -1 : 1), fitR = s => !s.R || !s.L || endS_(s) === s.R;
  const sameZ = (s, R) => s.z.length === R.zs.length && s.z.every((z, i) => z[0] === R.zs[i]), sameH = (s, R) => s.z.every(z => { const t = R.G.find(g => g[0] === z[0]); return !t || t[1] === z[1]; }), sameE = (s, R) => s.L === R.e[0] && s.R === R.e[1], sameS = (s, R) => sameZ(s, R) && sameH(s, R) && sameE(s, R);
  /* the curve those features make: the real one if they are all right, else one of the same shape that fits the plane */
  function skF(s, R, W){
    if(!s.z.length || !s.L || s.z.some(z => !z[1])) return null; const e = endS_(s); if(sameZ(s, R) && sameH(s, R) && s.L === R.e[0] && e === R.e[1]) return x => hornP(R.c, x);
    const c = cOfF({ k:e, Z:s.z.map(z => [z[0], z[1]]) }), T = turnsP(c).filter(t => Math.abs(t[1]) > 1e-6), zs = s.z.map(z => z[0]), h0 = hornP(c, 0); let f = 1e9; T.forEach(t => { f = Math.min(f, (t[1] > 0 ? W.y1 : -W.y0) * .72 / Math.abs(t[1])); }); if(!T.length) f = Math.min(W.y1, -W.y0) * .8 / Math.max(1e-6, Math.abs(hornP(c, Math.max(...zs) + 1.1))); if(h0 * R.y0 > 0){ const g = R.y0 / h0; if(T.every(t => g * t[1] < W.y1 * .95 && g * t[1] > W.y0 * .95)) f = g; } return x => f * hornP(c, x);   /* through the y-intercept when it can be */
  }
  const sayE = (l, r) => l === r ? (l > 0 ? "both up" : "both down") : (l > 0 ? "up, then down" : "down, then up");
  function stepsSk(add, q, R, set){
    const { F, c, G:G2, zs, lead:v, deg:n, e, y0 } = R;
    if(q.ex){
      const h = PfH(F), Z = q.Z.filter(z => z[0] !== 0 && isInt(z[0])), g = Z[0][0], F2 = { k:F.k, Z:F.Z.map(z => [z0(-z[0]), z[1], z[2]]) }, i = F.Z.findIndex(z => z[1] > 1), F3 = i >= 0 ? { k:F.k, Z:F.Z.map((z, j) => j === i ? [z[0], z[1] - 1, z[2]] : z) } : F.k !== 1 ? { k:-F.k, Z:F.Z } : { k:1, Z:F.Z.map((z, j) => j === 1 ? [z0(-z[0]), z[1]] : z) };
      const why3 = i >= 0 ? `That has degree ${n - 1}. ${P_()} has degree ${n}.` : F.k !== 1 ? `Then the leading term would be ${terH(-v, n)}.` : sameP(cOfF(F3), c) ? "" : `Put 0 in: that gives ${nu(cfAt(cOfF(F3), 0))}, and ${PA(0)} is ${nu(y0)}.`;
      add("fac", "Factorise it first", q.Z.some(z => z[0] === 0) ? "Every term has an x in it." : `${EQ0(`${PX("P", nu(g))} = 0`)}, so ${facOneH([g])} is a factor.`, { ask:askD(`Which product is ${P_()}?`, [[facH(F), Yes(y0 ? `the constant terms multiply to make ${nu(y0)}, and the leading term is ${terH(v, n)}.` : `the leading term is ${terH(v, n)}, and every term has an x in it.`)], !sameP(cOfF(F2), c) ? [facH(F2), y0 !== cfAt(cOfF(F2), 0) ? `Put 0 in: that gives ${nu(cfAt(cOfF(F2), 0))}, and ${PA(0)} is ${nu(y0)}.` : `Put ${nu(g)} in: that gives ${nu(valP(cOfF(F2), g))}, not 0.`] : null, !sameP(cOfF(F3), c) ? [facH(F3), why3] : null, [facH({ k:-F.k, Z:F.Z }), `Then the leading term would be ${terH(-v, n)}.`], [facH({ k:F.k, Z:F.Z.slice(1) }), `That has degree ${n - F.Z[0][1]}. ${P_()} has degree ${n}.`]]), w:[{ h, gate:"fac" }] });
    }
    const M = () => skAt(S.step), has = a => S.step >= IDX[a];
    const line = (n, id, f) => ({ h:() => has(id) ? recL(n, `<span class="pur">${f(M())}</span>`).h : "", live:true });
    add("zer", "Where does it meet the axis?", "Click every zero on the x-axis.", { dur:700, hands:true, sideKey:"zer", side:() => skCard("zer"), w:[Object.assign(SENT("<b>Your sketch</b>")), line("zeroes", "zer", s => s.z.length ? listZ(s.z.map(z => z[0])) : "?")] });
    add("how", "How does it meet it?", "How many times is each factor there?", { dur:700, hands:true, sideKey:"how", side:() => skCard("how"), w:[line("how", "how", s => s.z.length ? s.z.map(z => `${nu(z[0])} ${z[1] ? KINDW[z[1]] : "?"}`).join(", ") : "?")] });
    add("ends", "Which way do the ends go?", `The leading term is ${q.ex ? terH(v, n) : "the x from every bracket, multiplied"}.`, { dur:700, hands:true, sideKey:"ends", side:() => skCard("ends"), w:[line("ends", "ends", s => s.L || s.R ? s.L && s.R ? sayE(s.L, s.R) : "?" : "?")] });
    const cs = F.Z.flatMap(z => Array(z[1]).fill(cfAt(facC(z), 0))), all = (F.k === 1 ? [] : [F.k]).concat(cs);
    add("yint", "The y-intercept", "Put 0 in for x.", { ask:askD(`What is ${PA(0)}?`, [[nu(y0), Yes(!y0 ? "every term has an x in it, so every term is 0." : q.ex ? "only the constant term is left." : `${eqB(all.map((w, i) => i ? nN(w) : nu(w)).join(" × "), nu(y0))}.`)], y0 ? [nu(-y0), "Check the sign."] : [nu(v), "Every term with an x in it is 0."], [nu(y0 ? 0 : 1), y0 ? "0 goes in. What comes out?" : "Every term with an x in it is 0."], [nu(r6(y0 + v)), "Every term with an x in it is 0."], [nu(valP(c, 1)), `That is ${PA(1)}. Put in 0, not 1.`], [nu(valP(c, -1)), `That is ${PA(-1)}. Put in 0, not ${MINUS}1.`]]), w:[{ h:EQ0(`${PX("P", 0)} = ${nu(y0)}`), gate:"yint" }] });
    add("sketch", "Your sketch", "This is the graph that your choices make.", { dur:2600, lin:.25, hands:true, sideKey:"sketch", side:() => skCard("sketch") });
    add("real", "Check it", `Here is the graph of ${P_()}.`, { dur:2200, side:() => skCard("real"), w:[Object.assign(SENT(`<b>The graph of ${P_()}</b>`)), recL("zeroes", listZ(zs)), recL("how", `<span class="ui">${G2.map(z => `${nu(z[0])} ${KINDW[z[1]]}`).join(", ")}</span>`), recL("leading term", terH(v, n)), recL("ends", `<span class="ui">${sayE(e[0], e[1])}</span>`)] });
    add("live", "Explore", "Make any sketch, and see an equation for it.", liveD());
  }
  /* does the sketch hold together, and does it pass the y-axis on the right side? */
  function skSay(s, R){
    const L = []; if(!s.z.length) return ["Mark at least one zero."]; const w = s.z.map(z => `${KINDW[z[1]] === "bends" ? "crosses" : KINDW[z[1]]} at ${nu(z[0])}`), f = skF(s, R, R.W);
    if(!fitR(s)) L.push(`It starts ${s.L > 0 ? "above" : "below"} the axis on the left. It ${listAnd(w)}. So it has to finish ${endS_(s) > 0 ? "above" : "below"} it, but your right-hand end goes ${s.R > 0 ? "up" : "down"}.`);
    if(f && !s.z.some(z => z[0] === 0)){ const h = f(0); if(R.y0 === 0) L.push(`${PA(0)} is 0, but your sketch doesn’t go through (0, 0).`); else if(h * R.y0 < 0) L.push(`${PA(0)} is ${nu(R.y0)}, but your sketch is ${h > 0 ? "above" : "below"} the axis there.`); } else if(f && R.y0 !== 0) L.push(`${PA(0)} is ${nu(R.y0)}, but your sketch goes through (0, 0).`);
    return L;
  }
  /* the sketch against the graph, a feature at a time: [right?, words] */
  function skMark(s, R){
    const L = [], T = R.zs, own = s.z.map(z => z[0]), miss = T.filter(a => !own.includes(a)), extra = own.filter(a => !T.includes(a)), { lead:v, deg:n, e } = R;
    L.push([!miss.length && !extra.length, !miss.length && !extra.length ? `The zeroes are ${listZ(T)}.` : [extra.length ? extra.slice(0, 2).map(a => `${EQ0(`${PX("P", nu(a))} = ${nu(valP(R.c, a))}`)}, so ${nu(a)} isn’t a zero.`).join(" ") : "", miss.length ? `${listZ(miss)} ${miss.length > 1 ? "are" : "is"} missing.` : ""].join(" ").trim()]);
    s.z.forEach(z => { const t = R.G.find(g => g[0] === z[0]); if(!t) return; const D = `<span class="nw eqn sn">${stay(facOneH([t[0]]))}</span>`; L.push([t[1] === z[1], `At ${nu(t[0])} it ${KINDL(t[1])}${t[1] === z[1] ? "." : `: ${D} is there ${timesN(t[1])}.`}`]); });
    L.push([sameE(s, R), `${cap(endsT(e))}${sameE(s, R) ? "." : `: the leading term is ${terH(v, n)}.`}`]); return L;
  }
  function skCard(id){
    const s = skAt(S.step), R = S.R, M = mk(), own = s.own, btn = (a, v, on, h, l) => `<button type="button" class="ovChip${on ? " on" : ""}" data-act="${a}" data-v="${v}" aria-pressed="${!!on}"${l ? ` aria-label="${l}"` : ""}>${h}</button>`, zs = s.z.length ? s.z : id === "zer" ? [] : R.zs.map(a => [a, 0]);
    const rows = zs.map(z => `<div class="kRow"><b>${nu(z[0])}</b>${[1, 2, 3].map(m => btn("kd", `${z[0]}|${m}`, z[1] === m, `${kindI(m)}${KINDW[m]}`, `At ${nu(z[0])} it ${KINDW[m]}`)).join("")}</div>`).join("");
    const endR = [["L", "Left"], ["R", "Right"]].map(([k, w]) => `<div class="kRow two"><b>${w}</b>${[1, -1].map(d => btn("en", `${k}|${d}`, s[k] === d, `<span>${d > 0 ? "↑ up" : "↓ down"}</span>`, `${w}-hand end ${d > 0 ? "up" : "down"}`)).join("")}</div>`).join("");
    if(id === "zer") return `<div class="vHead">Click every zero on the axis.</div>${zs.length ? vsay(`Marked: ${listZ(zs.map(z => z[0]))}`, "ask") : ""}<div class="ovBtns">${zs.length ? chip("clr", 1, "Clear") : ""}${chip("shw", id, "Show me")}</div>`;
    if(id === "how") return `<div class="vHead">What does it do at each zero?</div>${rows}<div class="ovBtns">${chip("shw", id, "Show me")}</div>`;
    if(id === "ends") return `<div class="vHead">What do the two ends do?</div>${endR}<div class="ovBtns">${chip("shw", id, "Show me")}</div>`;
    if(id === "sketch"){ const L = skSay(s, R); return `${L.length ? `<div class="vHead">Something doesn’t fit.</div>${L.map(t => vsay(t, "ask")).join("")}` : `<div class="vHead">It all fits together.</div>${vsay(`It passes the y-axis ${R.y0 ? `on the same side as ${EQ0(`${PX("P", 0)} = ${nu(R.y0)}`)}` : "at 0"}.`, "good")}`}<div class="bHint">Click a zero or an arrow to change it.</div>`; }
    const L = skMark(s, R), ok = L.every(z => z[0]); return `<div class="vHead">${ok ? "Every feature is right." : `${L.filter(z => z[0]).length} of ${L.length} features right`}</div><ul class="mk">${L.map(z => `<li class="${z[0] ? "y" : "n"}"><b>${z[0] ? "✓" : "✗"}</b><span>${z[1]}</span></li>`).join("")}</ul>`;
  }

  /* ---------------- tab 5: which zeroes move? ---------------- */
  const x_m = `${MINUS}${X_}`, mvN = (n, q) => ({ neg:`${MINUS}${PX("P")}`, k:`${cfT(q.K)}${PX("P")}`, ref:PX("P", x_m), both:`${MINUS}${PX("P", x_m)}`, up:`${PX("P")} ${q.c < 0 ? MINUS : "+"} ${nu(Math.abs(q.c))}`, two:`${PX("P")} ${q.c < 0 ? MINUS : "+"} ${nu(Math.abs(q.c))}` }[n]);
  const MID = { neg:"neg", k:"kk", ref:"ref", both:"both", up:"up", two:"two" };
  function stepsMv(add, q, R, set){
    const { zs, c, T } = R, neg1 = sortN(zs.map(a => z0(-a))), a = zs.find(v => v !== 0 && valP(c, -v) !== 0) || zs.find(v => v !== 0), a0 = nu(a), rec = (n, h) => ({ h:`${EQ0(mvN(n, q))}: ${h}`, gate:n === "up" ? "upn" : MID[n] }), zl = `<span class="nmL">zeroes</span> `;
    const low = T.filter(t => Math.abs(t[1]) > 1e-9)[0];
    R.M.forEach(({ n, z }) => {
      const h = EQ0(mvN(n, q));
      if(n === "neg" || n === "k") add(MID[n], n === "neg" ? "Change every sign" : `Multiply by ${cfT(q.K)}`, n === "neg" ? "Every height changes sign." : `Every height is multiplied by ${cfT(q.K)}.`, { ask:askD(`${yEq(mvN(n, q))}: what happens to the zeroes?`, [["They stay where they are", Yes(n === "neg" ? `the opposite of 0 is still 0. The graph flips over the x-axis.` : `${EQ0(`${nu(q.K)} × 0 = 0`)}.${q.K < 0 ? " The graph flips over the x-axis as well." : ""}`)], ["They change sign", `Then ${nu(z0(-a))} would be a zero. ${PA(z0(-a))} is ${nu(valP(c, -a))}${valP(c, -a) === 0 ? ", but look at the others too" : ", not 0"}.`], [n === "neg" ? "They all disappear" : `They are multiplied by ${cfT(q.K)}`, n === "neg" ? `At ${a0}, ${P_()} is 0. What is its opposite?` : `The heights are multiplied, not the x values.`]], { ms:2200 }), w:[rec(n, `${zl}${listZ(zs)}, the same`)] });
      if(n === "ref" || n === "both") add(MID[n], n === "ref" ? "Change the sign of x" : "Change both signs", n === "ref" ? `${EQ0(mvN(n, q))} is 0 when ${EQ0(x_m)} is a zero of ${P_()}.` : "One sign is on the height. The other is on x.", { ask:askD(`What are the zeroes of ${h}?`, [[listZ(neg1), Yes(`${EQ0(x_m)} is ${a0} when x is ${nu(z0(-a))}. ${n === "ref" ? "The graph flips over the y-axis." : `The ${MINUS} in front doesn’t move them.`}`)], [listZ(zs), `At ${a0}, ${EQ0(mvN(n, q))} is ${n === "both" ? MINUS : ""}${PA(z0(-a))}${valP(c, -a) ? `, which is ${nu(z0((n === "both" ? -1 : 1) * valP(c, -a)))}` : ". Check the others"}.`], [listZ(sortN(zs.map(Math.abs)).filter((v, i, L) => !i || v !== L[i - 1])), "Each one changes sign."], ["There are none", `Try x = ${nu(z0(-a))}.`]], { ms:2200 }), w:[rec(n, `${zl}${listZ(neg1)}`)] });
      if(n === "up"){
        const dn = q.c < 0, C = nu(Math.abs(q.c)), K = z.length;
        add("up", dn ? `Move it down ${C}` : `Move it up ${C}`, `Every height goes ${dn ? "down" : "up"} by ${C}.`, { ask:askD(`${a0} is a zero of ${P_()}. Is it a zero of ${h}?`, [[`No: the height there is now ${nu(q.c)}`, Yes(`${EQ0(`0 ${dn ? MINUS : "+"} ${C} = ${nu(q.c)}`)}. So none of the old zeroes is a zero now.`)], ["Yes: zeroes never move", `At ${a0} the height was 0. ${dn ? `Take away ${C}` : `Add ${C}`}.`], [`Yes, but ${C} further ${dn ? "left" : "right"}`, "The graph moves up or down, not across."]], { ms:2200 }) });
        add("upn", "How many zeroes now?", `The turning points were ${T.map(t => PT(t)).join(" and ")}. Move each one ${dn ? "down" : "up"} ${C}.`, { ask:askD(`How many zeroes does ${h} have?`, [[cap(numW(K)), Yes(`the turning points are now ${T.map(t => PT([t[0], r6(t[1] + q.c)])).join(" and ")}${K === 1 ? ", on the same side of the axis, so the graph crosses only once" : K === 3 ? ", one on each side of the axis, so the graph crosses three times" : ", and one is on the axis"}.`)], [cap(numW(K === 3 ? 1 : 3)), "Are the turning points on the same side of the axis?"], ["Two", "That happens only when a turning point is on the axis."]]), w:[rec(n, `${numW(K)} zero${K === 1 ? "" : "es"}, all new`)] });
      }
      if(n === "two"){ const cs = [q.c, -q.c, r6(q.c / 2)], w = v => EQ0(`${PX("P")} ${v < 0 ? MINUS : "+"} ${nu(Math.abs(v))}`), nz = v => realZ(moveC(c, { K:1, s:1, C:v })).length; add("two", "Exactly two zeroes", `The turning points of ${P_()} are ${T.map(t => PT(t)).join(" and ")}.`, { ask:askD(`${P_()} has two zeroes, because it touches the axis. Which of these has exactly two zeroes as well?`, cs.map((v, i) => [w(v), i ? `Move ${PT(low)} ${v > 0 ? "up" : "down"} ${nu(Math.abs(v))}. Is it on the axis? This one has ${numW(nz(v))} zero${nz(v) === 1 ? "" : "es"}.` : Yes(`${PT(low)} moves to ${PT([low[0], 0])}, so the graph touches the axis there.`)]), { ms:2200 }), w:[rec(n, `${zl}${listZ(z)}`)] }); }
    });
    if(set.what) add("sum", "What moves a zero?", "0 times anything is 0. 0 plus something isn’t.", { dur:900, say:`${EQ0(`${MINUS}${PX("P")}`)} and ${EQ0(`${LV("k")}${PX("P")}`)} keep every zero. ${EQ0(PX("P", x_m))} changes their signs. ${EQ0(`${PX("P")} + ${LV("c")}`)} moves them all, and can lose them.`, w:[SENT(`<b>Multiplying</b> keeps every zero. <b>${EQ0(PX("P", x_m))}</b> changes their signs. <b>Adding</b> moves them all.`)] });
    add("live", "Explore", "Choose a move. Change its number.", liveD());
  }

  /* =====================================================================
     THE PICTURES
     The graph is teal · a zero that has been found is green · what the class chooses or drags is purple · + is blue, − is orange
     ===================================================================== */
  const CG = COL.tealD, CZ = COL.ans, CU = COL.times;
  function sceneRaw(k){
    if(!S.q || !S.R) return []; G.cells = []; G.sl = null; const sp = [], K = S.q.kind;
    ({ fs:scFs, meet:scMeet, say:scGraph, read:scGraph, ends:scEnds, sk:scSk, mv:scMv }[K])(sp, k); return sp;
  }
  /* the room for the picture on step k, a little in from the edges */
  const roomK = k => { const b = boxNow(k), u = G.u, m = u * .2; G.rc = { x0:b.x - m, x1:b.x + b.w + m, y0:b.y - m, y1:b.y + b.h + m }; return b; };
  const mixU = (A, B, t) => ({ x0:lerp(A.x0, B.x0, t), x1:lerp(A.x1, B.x1, t), y0:lerp(A.y0, B.y0, t), y1:lerp(A.y1, B.y1, t) });
  const planeD = (sp, F, o) => { const w = F.x1 - F.x0; planeS(sp, F, Object.assign({ uneq:true, min:w < 2.6 ? .1 : w < 5 ? .5 : 1 }, o || {})); if(w < 2.6) sp.filter(s => s.t === "nums").forEach(s => { s.list = s.list.filter(n => n.a !== "end"); }); };   // zoomed in: the heights are not what matters
  const dotY = (sp, F, y, o) => { o = o || {}; ptS(sp, "yi", F, [0, y], { h:o.h || `(0, ${nu(y)})`, c:o.c || CZ, off:[1, y >= 0 ? -1 : 1], o:o.o == null ? 1 : o.o, z:4, r:G.u * .38 }); };
  const liveAt = k => S.live && ST[k].sideKey === "live" && !G.card ? S.live : null;

  /* ---------------- tab 1: the signs, in rows, above the plane ---------------- */
  function scFs(sp, k){
    const L = liveAt(k), R = S.R, u = G.u, b = roomK(k), F0 = L ? liveF(L) : R.F, c = L ? cOfF(F0) : R.c, SR = L ? signRow(F0) : R.SR, W = L ? liveW(L, c) : R.W, n = SR.rows.length, zs = SR.cuts;
    const on = L ? 1 : pg(k, "s1", 0, .7), lab = Math.min(b.w * .2, Math.max(...SR.rows.map(r => txW(r.num ? cfT(r.c[0]) : sideT(r.c), u * 1.02))) + u * 1.1) * 1, rh = Math.min(u * 1.75, b.h * .46 / (n + 1.22)), H = (n + 1.22) * rh + u * .5, F = planeU({ x:b.x + lab, y:b.y + H * on, w:b.w - lab, h:b.h - H * on }, W);
    const s1 = L ? 1 : rv(k, "s1"), all = L ? 1 : seg(rv(k, "s1"), .4, 1), i1 = SR.rows.findIndex(r => !r.num && cfAt(r.c, 0) !== 0), f1a = i1 >= 0 ? SR.rows[i1].a : 0, s2 = L ? 1 : rv(k, "s2"), s3 = L ? 1 : rv(k, "s3"), mid = zs.length > 1 ? 1 : 0;
    const part = j => L ? 1 : j === mid && zs.length > 1 ? Math.max(s2, s3) : s3; sp.push(rawS("pap", rect(F.x, F.y, F.w, F.h, u * .5, "#fff"), { z:0 }));
    sideS(sp, F, SR, part, { o:lerp(.85, .6, L ? 1 : pg(k, "draw")) }); planeD(sp, F, { paper:"none" });
    if(on > .02){
      /* the lines that cut the number line, from the signs down to the axis */
      let h = ""; zs.forEach(a => { h += `M${f1(F.X(a))} ${f1(b.y)}V${f1(F.Y(0))}`; }); sp.push(rawS("cut", `<path d="${h}" stroke="${COL.soft}" stroke-width="1.8" stroke-dasharray="5 5" fill="none"/>`, { z:1, o:seg(on, .5, 1) }));
      stripsS(sp, F, SR, b.y, rh, lab, { show:i => i === n ? Math.max(s2 > 0 || s3 > 0 ? 1 : 0, 0) : i === i1 ? s1 : all, part:i => i === n && !L ? SR.prod.map((_, j) => part(j) > .5) : null });
      /* what is being asked about */
      const hot = !L && isS(k, "s2") && !told("s2") ? mid : !L && isS(k, "s3") && !told("s3") ? 0 : -1; if(hot >= 0){ const E = [F.x0, ...zs, F.x1], x0 = F.X(E[hot]), x1 = F.X(E[hot + 1]); ringB(sp, "hot", x0 + 1, b.y - 1, x1 - x0 - 2, (n + 1.2) * rh + 3, COL.unk, { o:seg(G.e, .5, 1) }); }
      if(!L && k >= IDX.s1 && s1 < 1){ const y1 = b.y + i1 * rh, t = seg(on, .6, 1) * (1 - s1); sp.push(rawS("sq", rect(F.x + 1, y1 + 1.5, F.w - 2, rh - 3, Math.min(6, rh * .22), "#f1f5f9", COL.unk, 1.8, ' stroke-dasharray="6 5"'), { z:1, o:t })); [...Array(zs.length ? 2 : 0).keys()].forEach(j => unkQ(sp, "sq" + j, (j ? F.X(f1a) + F.R : F.X(f1a) + F.x) / 2, y1 + rh / 2, t)); txc(sp, "sql", F.x - u * .45, y1 + rh / 2, sideT(SR.rows[i1].c), fitF(sideT(SR.rows[i1].c), lab - u * .5, Math.min(u * 1.02, rh * .72)), { a:"end", c:COL.line, o:t }); }
    }
    if(L){ L.zs.forEach((a, i) => { const m = L.zs.slice(0, i).filter(v => v === a).length; sp.push(hdlS("h" + i, [F.X(a), F.Y(0) - m * u * 1.25], CU, u * .5)); if(!m) zLab(sp, "zc" + i, F, a, CU, u * .82); }); }
    else { const f = SR.rows.find(r => !r.num && cfAt(r.c, 0) !== 0), a1 = f.a, z1 = rv(k, "z1"), z2 = rv(k, "z2"); zs.forEach((a, i) => { const o = a === a1 ? z1 : z2; if(o > 0) zeroS(sp, "z" + i, F, a, CZ, { o }); }); }
    const y = L ? 1 : rv(k, "y"), y0 = cfAt(c, 0); if(y > 0 && y0 !== 0) dotY(sp, F, y0, { o:y });
    const d = L ? 1 : pg(k, "draw"); if(d > 0) polyS(sp, "p", F, x => hornP(c, x), { d, c:CG });
  }

  /* ---------------- tab 2: zeroes that slide together ---------------- */
  /* what is written for a curve near one zero: y = 3(x − 1)² */
  const eqAt = (sp, key, F, x, y, h, c, o) => sp.push(txS(key, F.X(x), F.Y(y), h, Object.assign({ fs:G.u * 1.08, c, z:4, pri:6, bg:"#fff", alts:[[0, 2.2], [0, -2.2], [-4, 0], [4, 0], [-5, 2.5], [5, 2.5], [-5, -2.5], [5, -2.5]].map(d => ({ x:F.X(x) + d[0] * G.u, y:F.Y(y) + d[1] * G.u, pen:2 })) }, o || {})));
  function zoomW(a, m, rest, w){ const y = Math.abs(rest) * Math.pow(w, m) * 1.05, t = m % 2 ? [-y, y] : rest > 0 ? [-y * .35, y] : [-y, y * .35]; return { x0:a - w, x1:a + w, y0:t[0], y1:t[1] }; }
  const geoW = (A, B, t) => { const g = (p, q) => Math.exp(lerp(Math.log(Math.max(1e-6, p)), Math.log(Math.max(1e-6, q)), t)), w = g(A.x1 - A.x0, B.x1 - B.x0), h = g(A.y1 - A.y0, B.y1 - B.y0), f = (A.x1 - A.x0) === (B.x1 - B.x0) ? t : (A.x1 - A.x0 - w) / ((A.x1 - A.x0) - (B.x1 - B.x0)), v = (A.y1 - A.y0) === (B.y1 - B.y0) ? t : (A.y1 - A.y0 - h) / ((A.y1 - A.y0) - (B.y1 - B.y0)), x0 = lerp(A.x0, B.x0, f), y0 = lerp(A.y0, B.y0, v); return { x0, x1:x0 + w, y0, y1:y0 + h }; };
  function scMeet(sp, k){
    const L = liveAt(k), q = S.q, R = S.R, u = G.u, b = roomK(k), { s, p, r } = q; if(L){ scZeroes(sp, b, L); return; }
    const ru = pg(k, "rule", 0, .6); if(ru < 1){
      const t2 = pg(k, "slide"), t3 = pg(k, "slide3"), zo = q.three ? rv(k, "zoom") * (1 - pg(k, "three", 0, .8)) : 0, op = 1 - ru, Z = [lerp(s, p, t3), p, lerp(r, p, t2)], c = cOfF({ k:1, Z:[[s, 1], [p, 1], [r, 1]] }), f = x => (x - Z[0]) * (x - Z[1]) * (x - Z[2]), W1 = q.three ? mixU(R.W, winP(cOfF(R.F2), { x:[R.W.x0, R.W.x1], also:[R.c1] }), 0) : R.W, W = zo > 0 ? geoW(W1, zoomW(p, 2, R.near, .45), zo) : W1, F = planeU(b, W);
      planeD(sp, F, { o:op }); polyS(sp, "p", F, f, { c:CG, o:op });
      if(zo > 0) polyS(sp, "n", F, x => R.near * (x - p) * (x - p), { c:CU, o:op * seg(zo, .3, .8), dash:"9 7", go:false }), eqAt(sp, "ne", F, p - .28, R.near * .28 * .28, `~y~ = ${facT({ k:R.near, Z:[[p, 2]] })}`, CU, { o:op * seg(zo, .7, 1) });
      const mv3 = t3 > 0 && t3 < 1, two = t2 >= 1, D = (key, a, c1, o) => zeroS(sp, key, F, a, c1, Object.assign({ o:op }, o || {}));
      /* two zeroes at one place are drawn one above the other */
      D("zp", p, CZ); if(t2 < 1) D("zr", Z[2], CU, { chip:t2 === 0 }); else sp.push(dotS("zr", [F.X(p), F.Y(0) - u * 1.15 * (1 - zo)], CU, u * .4, { z:4, o:op * (1 - zo) }));
      if(t3 < 1) D("zs", Z[0], q.three && atS(k, "three") ? CU : CZ, { chip:t3 === 0 && zo < .3, o:op * (1 - seg(zo, .1, .4)) }); else sp.push(dotS("zs", [F.X(p), F.Y(0) - u * 2.3], CU, u * .4, { z:4, o:op }));
      if((isS(k, "two") && S.pr >= 1 || isS(k, "two") && G.e >= 1) && t2 === 0) arrowS(sp, "ar", F, r, p, COL.unk); if(isS(k, "three")) arrowS(sp, "ar", F, s, p, COL.unk);
      const w1 = rv(k, "why") * (isS(k, "why") ? 1 : 0), w3 = rv(k, "why3") * (isS(k, "why3") ? 1 : 0); if(w1 > 0) signChip(sp, F, [[s, 1], [p, 2]], p, w1); if(w3 > 0) signChip(sp, F, [[p, 3]], p, w3);
    }
    if(ru > 0) ruleS(sp, b, p, q.three ? 3 : 2, seg(ru, .3, 1));
  }
  const arrowS = (sp, key, F, a, b, c) => { const u = G.u, y = F.Y(0) - u * 1.5; sp.push(linS(key, [F.X(a), y], [F.X(b), y], c, { sw:Math.max(3, u * .2), z:4, o:seg(G.e, .5, 1) })); };
  /* the sign of each factor just before a zero and just after it */
  function signChip(sp, F, Z, p, o){
    const u = G.u, L = Z.flatMap(z => Array(z[1]).fill(z[0])), row = d => { const s = L.map(a => a === p ? d : Math.sign(p - a)), t = s.reduce((x, y) => x * y, 1), g = v => `[${v > 0 ? "b" : "o"}]${sgT(v)}[/]`; return `${s.map(g).join(" × ")} = ${g(t)}`; }, X = F.X(p), tw = Math.max(txW(row(-1), 1, "ui"), txW(row(1), 1, "ui")), side = Math.min(X - F.x, F.R - X) - u * 1.5, f1r = Math.min(u * 1.12, side / tw), one = f1r > u * .78, fs = one ? f1r : u * 1.05, w = tw * fs / 2 + u * .8, y = F.y + u * 2.7;
    sp.push(rawS("sgL", `<path d="M${f1(X)} ${f1(F.y + 4)}V${f1(F.Y(0))}" stroke="${COL.soft}" stroke-width="1.8" stroke-dasharray="5 5"/>`, { z:1, o })); [-1, 1].forEach(d => sp.push(txS("sc" + d, clamp(X + d * w, F.x + w, F.R - w), y + (one || d < 0 ? 0 : u * 2), row(d), { fs, cls:"ui", bg:"#fff", bc:COL.faint, o, fix:true, z:4 })));
  }
  /* once, twice, three times: three small graphs side by side */
  function ruleS(sp, b, a, n, o){
    const u = G.u, col = b.w > b.h * .9, g = u * .6, N = n, w = col ? (b.w - g * (N - 1)) / N : b.w, h = Math.min(col ? b.h - u * 3.4 : (b.h - g * (N - 1)) / N - u * 1.7, w * (col ? 1.05 : .5)), y0 = col ? b.y + (b.h - h - u * 3.2) / 2 : b.y;
    [1, 2, 3].slice(0, N).forEach((m, i) => { const x = b.x + (col ? i * (w + g) : 0), y = y0 + (col ? 0 : i * (h + u * 1.7 + g)), W = { x0:a - 1.25, x1:a + 1.25, y0:-1.25, y1:1.25 }, F = planeU({ x, y, w, h }, W), key = "r" + m; sp.push(rawS(key + "b", `${rect(x, y, w, h, u * .5, "#fff", "#dbe3ee", 1.6)}<path d="M${f1(x + 6)} ${f1(F.Y(0))}H${f1(x + w - 6)}" stroke="${COL.line}" stroke-width="2"/>`, { z:1, o })); polyS(sp, key, F, t => Math.pow(t - a, m) * (m === 2 ? 1.05 : 1), { o, c:CG }); sp.push(dotS(key + "d", F.P([a, 0]), CZ, u * .4, { z:4, o }));
      const t = facT({ k:1, Z:[[a, m]] }), cap1 = `${KINDN[m]}: ${KINDW[m]}`; txc(sp, key + "t", x + w / 2, y + h + u * .95, t, fitF(t, w * .9, u * 1.15), { o }); txc(sp, key + "w", x + w / 2, y + h + u * (col ? 2.35 : .95), cap1, fitF(cap1, w * .94, u * .98, "ui"), { cls:"ui", c:COL.line, o:col ? o : 0 }); });
  }
  /* Explore on tabs 1 and 2: zeroes to drag. Two or three at one place are stacked */
  function scZeroes(sp, b, L){
    const u = G.u, F0 = liveF(L), c = cOfF(F0), F = planeU(b, liveW(L, c)); planeD(sp, F); polyS(sp, "p", F, x => hornP(c, x), { c:CG });
    L.zs.forEach((a, i) => { const m = L.zs.slice(0, i).filter(v => v === a).length; if(!m) zLab(sp, "zc" + i, F, a, CU, u * .82); sp.push(hdlS("h" + i, [F.X(a), F.Y(0) - m * u * 1.25], CU, u * .5)); });
    const y0 = cfAt(c, 0); if(y0) dotY(sp, F, y0);
  }
  /* a graph and its zeroes: what does it do at each one? */
  function scGraph(sp, k){
    const L = liveAt(k), q = S.q, R = S.R, u = G.u, b = roomK(k); if(L){ scZeroes(sp, b, L); return; } const rd = q.kind === "read", fig = k === 0, f = x => hornP(R.c, x);
    const zo = rv(k, "near") * (1 - pg(k, "pick", 0, .7)), W = zo > 0 ? geoW(R.W, zoomW(R.a, R.m, R.rest, .4), zo) : R.W, F = planeU(b, W), dr = rd ? 1 : pg(k, "draw"); planeD(sp, F);
    if(dr > 0) polyS(sp, "p", F, f, { d:dr, c:CG });
    if(zo > 0){ polyS(sp, "n", F, x => R.rest * Math.pow(x - R.a, R.m), { c:CU, o:seg(zo, .35, .85), sw:u * .26 }); const hx = R.a - .25, hy = R.rest * Math.pow(-.25, R.m); eqAt(sp, "ne", F, hx, hy, `~y~ = ${facT({ k:R.rest, Z:[[R.a, R.m]] })}`, CU, { o:seg(zo, .7, 1) }); }
    if(!fig || rd) R.G.forEach(([a, m], i) => { const z = rv(k, "z2"), h = rv(k, "how" + i), out = a < W.x0 || a > W.x1; if(z <= 0 || out) return; zeroS(sp, "z" + i, F, a, CZ, { o:z }); if(!rd && h > 0 && dr < 1) glyphS(sp, "g" + i, F, a, m, sideOf(R, a), CG, h * (1 - dr) * (1 - seg(zo, 0, .4))); });
    if(rd && (atS(k, "k")) || !rd && dr >= 1) dotY(sp, F, R.y0, { o:rd ? 1 : 1, c:CZ }); else if(!rd && R.y0 === 0 && dr >= 1) dotY(sp, F, 0);
  }
  /* the sign of P(x) just to the right of a zero */
  const sideOf = (R, a) => Math.sign(R.lead) * (R.G.filter(z => z[0] > a).reduce((s, z) => s + z[1], 0) % 2 ? -1 : 1);
  /* how a graph meets the axis at one zero: a short piece of it. sd: above (1) or below (−1) on the right-hand side */
  function glyphS(sp, key, F, a, m, sd, c, o, sel){
    if(o <= .01) return; const u = G.u, X = F.X(a), Y = F.Y(0), w = u * 1.15, h = u * 1.7, P = []; for(let i = -12; i <= 12; i++){ const t = i / 12; P.push([X + t * w, Y - sd * h * (m === 2 ? t * t : m === 3 ? t * t * t : t)]); }
    sp.push(plS(key, P, c, { sw:Math.max(4, u * .28), z:3, o, soft:true }));
  }

  /* ---------------- tab 3: the size of each term, then the ends ---------------- */
  const nice3 = [1, 2, 5, 10, 20, 50, 100, 200, 500];
  function scEnds(sp, k){
    const L = liveAt(k), q = S.q, R = S.R, u = G.u, b = roomK(k), fac = !!q.Z, c = L ? L.c : R.c, n = degP(c), v = c[n];
    if(!fac && !L){ const z = pg(k, "out", 0, .5); if(z < 1) barsS_(sp, b, k, 1 - z); if(z <= 0) return; }
    const far = 100, w0 = L ? L.w : R.w0, wz = fac ? R.w0 * 1.5 : L ? L.w : Math.exp(lerp(Math.log(w0), Math.log(far), k > IDX.out ? 1 : rv(k, "out"))), op = fac || L ? 1 : pg(k, "out", .4, 1), hx = w => { let m = 0; for(let i = -20; i <= 20; i++) m = Math.max(m, Math.abs(hornP(c, w * i / 20))); return m * 1.06; }, H = hx(wz), F = planeU(b, { x0:-wz, x1:wz, y0:-H, y1:H });
    if(fac && !atS(k, "right") && !(k === 0)){ blankAx(sp, F, op); return; }
    farAx(sp, F, wz, op);
    if(fac && !L){ const r = Math.max(rv(k, "right"), atS(k, "left") ? 1 : 0), l = rv(k, "left"), cut = R.w0 * .8, m = atS(k, "next") || atS(k, "back") || atS(k, "must") ? pg(k, atS(k, "next") ? "next" : atS(k, "back") ? "back" : "must", 0, .7) : 0, f = x => hornP(c, x); if(m >= 1){ polyS(sp, "p", F, f, { c:CG }); return; }
      if(r > 0) polyS(sp, "pr", F, f, { c:CG, a:cut, o:r }); if(l > 0) polyS(sp, "pl", F, f, { c:CG, b:-cut, o:l }); if(m > 0) polyS(sp, "pm", F, f, { c:CG, a:-cut, b:cut, go:false, o:m }); else if(r > 0 || atS(k, "right")) txc(sp, "mid", F.X(0), F.Y(0) - u * 1.6, "?", u * 1.8, { c:COL.soft }); return; }
    polyS(sp, "p", F, x => hornP(c, x), { c:CG, o:op });
    const lt = `~y~ = ${terT(v, n)}`, so = L ? 1 : atS(k, "right") ? 1 : rv(k, "out"); if(so > .4){ polyS(sp, "ld", F, x => v * Math.pow(x, n), { c:CU, o:op * seg(so, .4, .8), dash:"10 8", go:false, soft:true, sw:Math.max(2.6, u * .17) }); nameS(sp, F, Array(n).fill(0).concat(v), lt, CU, "le", op * seg(so, .6, 1), null, c); }
    if(!L && isS(k, "right") || !L && isS(k, "left")){ const rt = isS(k, "right"), s = R.e[rt ? 1 : 0], t = rt ? rv(k, "right") : rv(k, "left"), X = F.X((rt ? 1 : -1) * wz * .78); if(t > 0) sp.push(txS("ew", X, s > 0 ? F.y + u * 4 : F.B - u * 3.2, s > 0 ? "up" : "down", { cls:"ui", fs:u * 1.15, c:"#fff", bg:CZ, o:t, z:4, pri:4, alts:[{ x:X + (rt ? -u * 5 : u * 5), y:s > 0 ? F.y + u * 4 : F.B - u * 3.2 }] })); }
  }
  const blankAx = (sp, F, o) => sp.push(rawS("fx", `${rect(F.x, F.y, F.w, F.h, G.u * .5, "#fff", "#dbe3ee", 1.6)}<path d="M${f1(F.x + 6)} ${f1(F.Y(0))}H${f1(F.R - 6)}M${f1(F.X(0))} ${f1(F.y + 6)}V${f1(F.B - 6)}" stroke="${COL.line}" stroke-width="2" fill="none"/>`, { z:0, o }));
  /* axes with only a few marks along the bottom one, which move in as the picture zooms out */
  function farAx(sp, F, w, o){
    blankAx(sp, F, o); const u = G.u, fs = clamp(u * .82, 10.5, 20); let h = ""; nice3.forEach(v => { if(v > w * .93) return; const px = v * F.sx, z = seg(px, u * 1.6, u * 3.2) * o; if(z <= 0) return; [-1, 1].forEach(s => { h += `<path d="M${f1(F.X(s * v))} ${f1(F.Y(0) - 5)}v10" stroke="${COL.line}" stroke-width="2" opacity="${z.toFixed(2)}"/>`; }); });
    const V = nice3.filter(v => v <= w * .93 && v * F.sx > u * 2.4), T = V.length > 2 && V[V.length - 1] / V[V.length - 2] <= 2.01 && (V[V.length - 1] - V[V.length - 2]) * F.sx < u * 3 ? V.filter((_, i) => i !== V.length - 2) : V; sp.push(rawS("fm", h, { z:1 })); const list = []; T.forEach((v, i) => { if(i && (v - T[i - 1]) * F.sx < u * 2.6) return; [-1, 1].forEach(s => list.push({ x:F.X(s * v), y:F.Y(0) + fs * 1.45, a:"middle", h:vs(s * v), halo:true })); }); sp.push({ t:"nums", k:"fn", list, fs, o, z:0 }, txS("axx", F.R - u * .6, F.Y(0) - u * .5, "x", { fs:fs * 1.15, c:COL.line, cls:"mt it", o, fix:true, z:2 }), txS("axy", F.X(0) + u * .62, F.y + u * .95, "y", { fs:fs * 1.15, c:COL.line, cls:"mt it", o, fix:true, z:2 }));
  }
  /* the size of each term when x is 1, and when x is 100 */
  function barsS_(sp, b, k, op){
    const u = G.u, c = S.R.c, P = powsOf(degP(c)).filter(n => cfAt(c, n)), t = rv(k, "far"), gr = rv(k, "size"), X = Math.exp(lerp(0, Math.log(100), t)), sz = n => Math.abs(c[n] * Math.pow(X, n)), m = Math.max(...P.map(sz)), hh = u * 2.2, F = chartF(b, P, { y:b.y, hh, max:9 }), base = b.y + b.h - u * 2.2, top = b.y + hh + u * 2.3, seen = k > 0;
    P.forEach(n => { const x = F.cx(n) - F.cw / 2 + 3, w = F.cw - 6, h = Math.max(1.5, (base - top) * sz(n) / m * gr), T = terT(c[n], n); sp.push(rawS("hd" + n, rect(x, F.y, w, hh, u * .5, PF[n], PC[n], 1.6), { z:1, o:op })); txc(sp, "hm" + n, F.cx(n), F.y + hh * .5, T, fitF(T, w * .9, u * 1.35), { c:PC[n], o:op }); if(!seen) return; sp.push(rawS("br" + n, rect(x + w * .12, base - h, w * .76, h, Math.min(6, h / 2), PC[n], null), { z:1, o:op * .82 }));
      const tv = t > 0 && t < 1 || gr < 1 && gr > 0 ? "" : gr ? vs(sz(n)) : "?"; if(tv) txc(sp, "bv" + n, F.cx(n), base - h - u * .95, tv, fitF(tv, F.cw * .98, u * 1.12), { c:gr ? COL.ink : COL.unk, o:op, cnt:true }); });
    if(seen){ sp.push(rawS("bl", `<path d="M${f1(F.L)} ${f1(base)}H${f1(F.R)}" stroke="${COL.line}" stroke-width="2.4" stroke-linecap="round"/>`, { z:2, o:op })); txc(sp, "bx", (F.L + F.R) / 2, base + u * 1.25, `size of each term when ~x~ = ${t > .5 ? 100 : 1}`, Math.min(u * 1.02, b.w / 17), { cls:"ui", c:COL.line, o:op, cnt:true }); }
  }

  /* ---------------- tab 4: the sketch ---------------- */
  /* a plain plane: the numbers along the bottom axis only, because a sketch shows features, not heights */
  function sketchAx(sp, F, o){
    const u = G.u, fs = clamp(u * .84, 10.5, 21), Y = F.Y(0), list = []; let h = rect(F.x, F.y, F.w, F.h, u * .5, "#fffdf5", "#e7e2cf", 1.6) + `<path d="M${f1(F.x + 6)} ${f1(Y)}H${f1(F.R - 6)}M${f1(F.X(0))} ${f1(F.y + 6)}V${f1(F.B - 6)}" stroke="${COL.line}" stroke-width="2.2" fill="none"/>`;
    ticks(F.x0, F.x1, 1).forEach(v => { const x = F.X(v); if(x < F.x + u * .7 || x > F.R - u * .7) return; h += `<path d="M${f1(x)} ${f1(Y - 5)}v10" stroke="${COL.line}" stroke-width="2"/>`; if(v || true) list.push({ x:v ? x : x - u * .5, y:Y + fs * 1.5, a:"middle", h:vs(v), halo:true }); });
    sp.push(rawS("sax", h, { z:0, lines:[{ x1:F.x, y1:Y, x2:F.R, y2:Y }, { x1:F.X(0), y1:F.y, x2:F.X(0), y2:F.B }] }), { t:"nums", k:"san", list, fs, o:1, z:0 }, txS("axx", F.R - u * .6, Y - u * .5, "x", { fs:fs * 1.15, c:COL.line, cls:"mt it", fix:true, z:2 }), txS("axy", F.X(0) + u * .62, F.y + u * .95, "y", { fs:fs * 1.15, c:COL.line, cls:"mt it", fix:true, z:2 }));
  }
  /* an end: an arrow to press, up or down */
  function endB(sp, key, F, side, d, on, o, cell, c){
    if(o <= .01) return; const u = G.u, r = u * 1.02, x = side < 0 ? F.x + r + u * .4 : F.R - r - u * .4, y = d > 0 ? F.y + r + u * .45 : F.B - r - u * .45, a = u * .55, col = c || CU;
    sp.push(rawS(key, `<circle cx="${f1(x)}" cy="${f1(y)}" r="${f1(r)}" fill="${on ? col : "#fff"}" stroke="${on ? col : COL.soft}" stroke-width="2"/><path d="M${f1(x - side * a * .55)} ${f1(y + d * a)}L${f1(x + side * a * .55)} ${f1(y - d * a)}M${f1(x + side * a * .55)} ${f1(y - d * a)}l${f1(-side * a * .95)} ${f1(d * a * .18)}M${f1(x + side * a * .55)} ${f1(y - d * a)}l${f1(side * a * .12)} ${f1(d * a * .95)}" stroke="${on ? "#fff" : COL.muted}" stroke-width="${f1(Math.max(2.6, u * .17))}" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`, { z:4, o, keep:{ x0:x - r, x1:x + r, y0:y - r, y1:y + r, dot:true } })); if(cell) cellAt(cell, x - r - 5, y - r - 5, x + r + 5, y + r + 5);
  }
  const unkQ = (sp, key, x, y, o) => txc(sp, key, x, y, "?", G.u * 1.25, { c:COL.unk, cls:"ui", o });
  function scSk(sp, k){
    const L = liveAt(k), R = S.R, u = G.u, b = roomK(k); if(L){ scSkLive(sp, b, L); return; }
    const F = planeU(b, R.W), s = skAt(k), id = idAt(k), now = isLive(k), step = R.half ? .5 : 1, real = pg(k, "real"), sk = pg(k, "sketch"), ok = sameS(s, R); if(k === 0 && G.card) return; sketchAx(sp, F);
    if(now && id === "zer") ticks(F.x0, F.x1, step).forEach(v => { const x = F.X(v); if(x > F.x + u * .7 && x < F.R - u * .7) cellAt("z" + v, x - F.sx * step / 2, F.Y(0) - u * 2.2, x + F.sx * step / 2, F.Y(0) + u * 2.2); });
    if(id === "zer" && !s.z.length) sp.push(rawS("zq", ticks(F.x0, F.x1, 1).map(v => F.X(v)).filter(x => x > F.x + u * .7 && x < F.R - u * .7).map(x => `<circle cx="${f1(x)}" cy="${f1(F.Y(0))}" r="${f1(u * .42)}" fill="#fff" stroke="${COL.unk}" stroke-width="2.2" stroke-dasharray="4 3"/>`).join(""), { z:2, o:.85 }));
    /* above or below, just right of a zero: known once the left-hand end and every kind before it are */
    const allM = s.z.every(z => z[1]), sd = i => s.L && allM ? s.L * (s.z.slice(0, i + 1).reduce((t, z) => t + z[1], 0) % 2 ? -1 : 1) : s.z[i][1] === 2 ? 1 : 1, col = real > 0 && !ok ? CU : CU;
    s.z.forEach((z, i) => { const right = R.zs.includes(z[0]); zeroS(sp, "z" + z[0], F, z[0], real > .5 ? (right ? CZ : COL.unk) : CU); if(atS(k, "how") && sk < 1){ if(z[1]) glyphS(sp, "g" + z[0], F, z[0], z[1], sd(i), CU, 1 - sk); else unkQ(sp, "q" + z[0], F.X(z[0]), F.Y(0) - u * 1.5, 1); } if(now && (id === "how" || id === "sketch")) cellAt("k" + z[0], F.X(z[0]) - Math.min(u * 1.4, F.sx * .48), F.Y(0) - u * 1.9, F.X(z[0]) + Math.min(u * 1.4, F.sx * .48), F.Y(0) + u * 1.9); });
    if(real > .5) R.zs.filter(a => !s.z.some(z => z[0] === a)).forEach(a => zeroS(sp, "zm" + a, F, a, CZ, { o:seg(real, .5, 1) }));
    if(atS(k, "ends") && real < 1){ const bad = sk >= 1 && !fitR(s); [["L", -1], ["R", 1]].forEach(([w, side]) => [1, -1].forEach(d => { const on = s[w] === d; if(!on && atS(k, "yint") && !(id === "sketch")) return; endB(sp, "e" + w + d, F, side, d, on, (1 - real) * (on || !atS(k, "sketch") ? 1 : .55), now && (id === "ends" || id === "sketch") ? `e${w}${d}` : null, on && bad && w === "R" ? COL.unk : null); })); }
    const f = skF(s, R, R.W); if(f && sk > 0){ const fit = fitR(s); polyS(sp, "s", F, f, { c:CU, d:sk, o:real > 0 ? ok ? 1 - real : lerp(1, .5, real) : 1, dash:real > .5 && !ok ? "10 8" : null, sw:Math.max(3, u * (real > .5 && !ok ? .17 : .22)), soft:real > 0 }); if(!fit && sk >= 1 && real <= 0) unkQ(sp, "fq", F.R - u * 1.4, F.Y(0) - u * 1.4, 1); }
    const y = rv(k, "yint"); if(y > 0){ const g = f ? f(0) : 0, off = sk >= 1 && f && Math.sign(Math.abs(g) < 1e-9 ? 0 : g) !== Math.sign(R.y0); dotY(sp, F, R.y0, { o:y, c:off && real <= 0 ? COL.unk : CZ }); }
    if(real > 0) polyS(sp, "p", F, x => hornP(R.c, x), { c:CZ, d:ok ? 1 : real, o:ok ? real : 1 });
  }

  /* ---------------- tab 5: a graph and its moves ---------------- */
  function scMv(sp, k){
    const L = liveAt(k), q = S.q, R = S.R, u = G.u, b = roomK(k); if(L){ scMvLive(sp, b, L); return; } const F = planeU(b, R.W); planeD(sp, F); const c = R.c, f = x => hornP(c, x), id = idAt(k), sum = id === "sum";
    const cur = R.M.find(m => MID[m.n] === id || m.n === "up" && id === "upn"), t = !cur || id === "up" ? 0 : cur.n === "up" ? rv(k, "upn") : rv(k, MID[cur.n]), show = t > 0;
    polyS(sp, "p", F, f, { c:CG, o:show ? lerp(1, .5, t) : 1, sw:Math.max(3, u * (show ? lerp(.22, .17, t) : .22)) });
    if(show){ const m = cur.m, K = lerp(1, m.K, t), C = m.C * t; let s = lerp(1, m.s, t); if(Math.abs(s) < .02) s = s < 0 ? -.02 : .02; polyS(sp, "m", F, x => K * f(x / s) + C, { c:CU }); }
    const nz = show && t >= 1 ? cur.z : [], keep = a => nz.some(z => Math.abs(z - a) < 1e-6), gone = show && t >= 1 && cur.m.C; R.zs.forEach((a, i) => { zeroS(sp, "z" + i, F, a, CZ, { o:gone && !keep(a) ? .45 : 1, chip:!gone || keep(a) }); });
    nz.forEach((a, i) => { if(!R.zs.some(z => Math.abs(z - a) < 1e-6)) zeroS(sp, "n" + i, F, a, CU, { chip:isInt(a * 2) }); });
    /* moved up: first what happens to each old zero, and only then the whole graph */
    const up1 = id === "up" ? rv(k, "up") : 0; if(up1 > 0) R.zs.forEach((a, i) => { const y = cur.m.C, P0 = F.P([a, 0]), P1 = F.P([a, y * up1]); if(Math.abs(P1[1] - P0[1]) > u) sp.push(linS("ua" + i, [P0[0], P0[1]], [P1[0], P1[1] + Math.sign(y) * u * .3], CU, { sw:Math.max(2.8, u * .18), z:3 })); if(up1 >= 1) ptS(sp, "up" + i, F, [a, y], { h:PT([a, y]), c:CU, off:[1, y > 0 ? -1 : 1], r:u * .36 }); });
    if(id === "upn" || id === "two"){ const mC = t >= 1 ? cur.m.C : 0, top = Math.max(...R.T.map(z => z[1])); if(t <= 0 || t >= 1) R.T.forEach((p, i) => { const P1 = [p[0], r6(p[1] + mC)], z = Math.abs(P1[1]) < 1e-9; if(P1[1] < F.y0 || P1[1] > F.y1) return; ptS(sp, "tp" + i + (mC ? "m" : ""), F, P1, { h:z ? null : PT(P1), c:z && !mC ? CZ : mC ? CU : COL.ink, off:[p[1] === top ? 1 : -1, p[1] === top ? -1 : 1], r:u * .36 }); }); }
    nameS(sp, F, c, "~y~ = ~P~(~x~)", CG, "np", show ? .75 : 1, show ? cur : null); if(show && t >= 1) nameS(sp, F, cur.c, `~y~ = ${mvT(cur.n, q)}`, CU, "nm", 1, null, c);
  }
  const mvT = (n, q) => ({ neg:`${MINUS}~P~(~x~)`, k:`${cfT(q.K)}~P~(~x~)`, ref:`~P~(${MINUS}~x~)`, both:`${MINUS}~P~(${MINUS}~x~)`, up:`~P~(~x~) ${q.c < 0 ? MINUS : "+"} ${nu(Math.abs(q.c))}`, two:`~P~(~x~) ${q.c < 0 ? MINUS : "+"} ${nu(Math.abs(q.c))}` }[n]);
  /* the name of a graph, near one of its ends and clear of the other graph */
  function nameS(sp, F, c, h, col, key, o, cur, oth){
    const u = G.u, fs = u * 1.05, w = txW(h, fs), C = [], O = cur ? cur.c : oth, near = (x, y) => { let s = 0; [[c, 60], [O, 50]].forEach(([p, pen]) => { if(!p) return; for(let i = -6; i <= 6; i++){ const X = x + i / 6 * (w / 2 + u * .3), Y = F.Y(hornP(p, F.ix(X))); if(Y > y - fs * 1.05 && Y < y + fs * .4) s += pen / 6; } }); if(Math.abs(y - fs * .3 - F.Y(0)) < u * 1.7) s += 25; return s; };
    for(let i = 0; i <= 44; i++){ const x = lerp(F.x0, F.x1, i / 44), y = hornP(c, x); if(y < F.y0 || y > F.y1) continue; [1, -1].forEach(d => [0, 1].forEach(e => { const X = clamp(F.X(x) + d * (w / 2 + u * .7), F.x + w / 2 + 4, F.R - w / 2 - 4), Y = clamp(F.Y(y) + (e ? u * 1.2 : 0), F.y + fs * 1.1, F.B - u * .4); C.push({ x:X, y:Y, pen:near(X, Y) + Math.min(i, 44 - i) * .18 }); })); } if(!C.length) return; C.sort((a, z) => a.pen - z.pen); const B = C[0]; sp.push(txS(key, B.x, B.y, h, { fs, c:col, z:4, pri:4, o, alts:C.slice(1, 16) }));
  }

  /* =====================================================================
     EXPLORE
     ===================================================================== */
  function needLive(){ if(S.live && S.live.key === qKey) return S.live; S.live = Object.assign({ key:qKey, T:null }, firstLive()); return S.live; }
  const expand = Z => Z.flatMap(z => Array(z[1]).fill(z[0]));
  function firstLive(){
    const q = S.q, R = S.R, t = q.tab, F = q.Z ? { k:q.k, Z:q.Z } : { k:1, Z:[[q.s, 1], [q.p, 1], [q.r, 1]] }, fit = z => clamp(isInt(z * 2) ? z : Math.round(z), -5, 5);
    if(t <= 2 || t === 4){ const zs = expand(F.Z).map(fit).slice(0, 5), k = Math.sign(F.Z.reduce((s, z) => z[2] === -1 && z[1] % 2 ? -s : s, F.k)) * (Math.abs(F.k) > 1 && Math.abs(F.k) <= 3 && isInt(F.k) && t < 4 ? Math.abs(F.k) : 1); if(t < 4) return { zs, k, st:zs.some(z => !isInt(z)) ? .5 : 1 }; const z = {}; zs.forEach(a => { z[a] = Math.min(3, (z[a] || 0) + 1); }); return { z, k:Math.sign(k), st:zs.some(v => !isInt(v)) ? .5 : 1 }; }
    if(t === 3){ const n = Math.min(R.deg, 6), o = R.c.slice(0, n); while(o.length < 6) o.push([3, -4, -2, 1, 0, 0][o.length]); return fixC({ n, v:clamp(Math.round(R.lead) || 1, -5, 5), o, w:20 }); }
    const m = q.L[q.L.length - 1]; return { m:{ neg:"n", k:"k", ref:"r", both:"r", up:"c", two:"c" }[m], K:q.K || 2, C:1, cm:cMax(R) };
  }
  const fixC = L => { L.c = trimP(L.o.slice(0, L.n).concat([L.v])); return L; }, cMax = R => clamp(Math.ceil(Math.max(3, ...R.T.map(t => Math.abs(t[1]))) + 2), 5, 14);
  const liveF = L => ({ k:L.k, Z:L.z ? Object.keys(L.z).map(Number).sort((a, b) => a - b).map(a => [a, L.z[a]]) : L.grp ? gather({ Z:L.zs.map(a => [a, 1]) }) : L.zs.map(a => [a, 1]) }), liveW = (L, c) => winP(c, { x:[-6.2, 6.2], r:.2 });
  /* the move that is chosen on tab 5: K, s, C */
  const moveL = L => L.m === "n" ? { K:-1, s:1, C:0 } : L.m === "r" ? { K:1, s:-1, C:0 } : L.m === "k" ? { K:L.K, s:1, C:0 } : { K:1, s:1, C:L.C }, KS = [-3, -2, -1, -.5, .5, 1, 2, 3];
  const liveZ = L => { const c = S.q.tab === 5 ? moveC(S.R.c, moveL(L)) : S.q.tab === 3 ? L.c : cOfF(liveF(L)); return { c, z:realZ(c), e:endsOf(c), G:S.q.tab === 5 || S.q.tab === 3 ? null : gather(liveF(L)) }; };

  /* ---------------- challenges ---------------- */
  const chalH = L => L.T ? `<div class="chal${hitT(L) ? " done" : ""}">${hitT(L) ? "Done ✓" : L.T.h}</div>` : "", chalB = L => L.T ? chip("chal", 1, hitT(L) ? "Another one" : "Skip this one", hitT(L) ? " go" : "") + chip("chal", 0, "Stop") : chip("chal", 1, "Give me a challenge"), grB = chip("gr", 1, "On the grapher");
  const sameG = (A, B) => A.length === B.length && A.every((z, i) => z[0] === B[i][0] && z[1] === B[i][1]);
  function hitT(L){
    const T = L.T; if(!T) return false; const Q = liveZ(L), at = x => Math.sign(z0(r6(hornP(Q.c, x))));
    switch(T.w){
      case "btw": for(let x = -6; x <= 6; x += .25) if((at(x) > 0) !== (x > T.a && x < T.b)) return false; return true;
      case "y0": return Q.c[0] === T.v; case "z": return sameG(Q.G, T.G) && Q.e[1] === T.s; case "kinds": return T.G.every(z => Q.G.some(g => g[0] === z[0] && g[1] === z[1])) && Q.G.length === T.G.length;
      case "never": return Q.G.length > 1 && Q.G.every(z => z[1] % 2 === 0) && Q.e[1] === T.s; case "one": return Q.G.length === 1 && Q.G[0][1] === T.m;
      case "ends": return Q.e[0] === T.e[0] && Q.e[1] === T.e[1] && (!T.n || Q.z.length === T.n); case "degz": return degP(Q.c) === T.d && Q.z.length === T.n;
      case "nz": return Q.z.length === T.n; case "flip": return Q.z.length === S.R.zs.length && Q.z.every((z, i) => Math.abs(z - S.R.zs[i]) < 1e-6) && Q.c[Q.c.length - 1] * S.R.lead < 0; case "neg": return S.q.tab === 5 && L.m === "r";
    }
    return false;
  }
  function newT(L){
    const t = S.q.tab, was = L.T ? L.T.h : "", sgn = s => s > 0 ? "above" : "below", z2 = () => { const a = rnd(-4, 3); return [a, rnd(a + 1, 4)]; };
    for(let i = 0; i < 90; i++){ let T = null;
      if(t === 1){ const r = Math.random(); if(r < .4){ const [a, b] = z2(); T = { w:"btw", a, b, h:`Put the graph above the axis between ${nu(a)} and ${nu(b)}, and nowhere else.` }; } else if(r < .7){ const v = pick([4, 6, -6, 8, -8, 12, -12]); T = { w:"y0", v, h:`Make ${EQ0(`${PX("P", 0)} = ${nu(v)}`)}.` }; } else { const Z = sortN(shuffle([-4, -3, -2, -1, 0, 1, 2, 3, 4]).slice(0, 3)), l = pick([1, -1]); T = { w:"z", G:Z.map(a => [a, 1]), s:-l, h:`Cross at ${listZ(Z)}, starting ${sgn(l)} the axis on the left.` }; } }
      else if(t === 2){ const r = Math.random(), [a, b] = z2(); if(r < .45){ const m = pick([[2, 1], [1, 2], [2, 2]]); T = { w:"kinds", G:[[a, m[0]], [b, m[1]]], h:m[0] === m[1] ? `Touch at ${nu(a)} and at ${nu(b)}.` : `${m[0] === 2 ? "Touch" : "Cross"} at ${nu(a)} and ${m[1] === 2 ? "touch" : "cross"} at ${nu(b)}.` }; } else if(r < .65) T = { w:"one", m:3, h:"Make a graph that meets the axis once, with a triple zero." }; else if(r < .85){ const s = pick([1, -1]); T = { w:"never", s, h:`Use at least two zeroes, and never go ${s > 0 ? "below" : "above"} the axis.` }; } else T = { w:"kinds", G:[[a, 3], [b, 1]], h:`Make a triple zero at ${nu(a)}, and cross at ${nu(b)}.` }; }
      else if(t === 3){ const e = pick([[1, 1], [-1, -1], [1, -1], [-1, 1]]); T = { w:"ends", e, h:e[0] === e[1] ? `Make both ends go ${e[0] > 0 ? "up" : "down"}.` : `Make the left-hand end go ${e[0] > 0 ? "up" : "down"} and the right-hand end go ${e[1] > 0 ? "up" : "down"}.` }; }
      else if(t === 4){ const r = Math.random(); if(r < .5){ const q = pick([].concat(...LEVS.map(l => QG[l]))), F = { k:Math.sign(q.k || 1), Z:q.Z.filter(z => isInt(z[0])) }; if(F.Z.length !== q.Z.length) continue; T = { w:"z", G:gather(F), s:leadF(F)[0] > 0 ? 1 : -1, h:`Sketch ${EQ0(`${Y_} =`)} ${facH(F)}.` }; } else if(r < .75){ const [d, n] = pick([[3, 2], [4, 2], [4, 3], [3, 1], [5, 3], [4, 1]]); if(d === 4 && n === 1) continue; T = { w:"degz", d, n, h:`Make a sketch with degree ${d} and ${n === 1 ? "only one zero" : `exactly ${numW(n)} zeroes`}.` }; } else { const e = pick([1, -1]), n = pick([2, 3]); T = { w:"ends", e:[e, e], n, h:`Make both ends go ${e > 0 ? "up" : "down"}, with exactly ${numW(n)} zeroes.` }; } }
      else { const r = Math.random(), M = [1, 2, 3, 4].filter(n => { for(let c = -L.cm; c <= L.cm; c++) if(c && realZ(moveC(S.R.c, { K:1, s:1, C:c })).length === n) return true; return false; }).filter(n => n !== S.R.zs.length); T = r < .25 ? { w:"flip", h:"Turn the graph upside down, and keep every zero." } : r < .5 ? { w:"neg", h:"Change the sign of every zero." } : M.length ? (n => ({ w:"nz", n, h:`Make a graph with ${n === 1 ? "only one zero" : `exactly ${numW(n)} zeroes`}.` }))(pick(M)) : null; }
      if(!T || T.h === was) continue; const o = L.T; L.T = T; const h = hitT(L); L.T = o; if(!h) return T; } return null;
  }

  /* ---------------- the cards ---------------- */
  function topN(h, n){ const m = n || 0; return `<div class="bigN sm"${m > 20 ? ` style="font-size:${(1.3 * 20 / m).toFixed(2)}em"` : ""}>${h}</div>`; }
  const plainN = F => facT(F).replace(/\^\{|\}|~/g, "").length;
  const kindsH = G2 => `<div class="kL">${G2.map(z => `<b>${nu(z[0])}</b> ${z[1] > 3 ? (z[1] % 2 ? "bends" : "touches") : KINDW[z[1]]}`).join(", ")}</div>`;
  function liveCard(){
    const L = needLive(), t = S.q.tab;
    if(t <= 2){ if(t === 2) L.grp = 1; const F = liveF(L), Q = liveZ(L), n = L.zs.length; return `${topN(PfH(F), plainN(F) + 7)}${t === 1 ? `<div class="eqLine">${EQ0(`${PX("P", 0)} = ${nu(cfAt(Q.c, 0))}`)}</div>` : kindsH(Q.G)}<div class="ovBtns">${tog("sgn", L.k < 0, `<span>${MINUS} in front</span>`)}${chip("add", 1, "+ a zero", "", n >= 5)}${chip("add", -1, `${MINUS} a zero`, "", n <= 1)}</div>${chalH(L)}<div class="ovBtns">${chalB(L)}${grB}</div>`; }
    if(t === 3){ const e = endsOf(L.c), Zm = [5, 10, 20, 50, 100, 200, 500], i = Zm.indexOf(L.w); return `${topN(defH("P", polH(L.c)), polT(L.c).replace(/\^\{|\}|~/g, "").length + 7)}${stepr("n", "Degree", String(L.n), L.n <= 1, L.n >= 6)}${stepr("v", "Leading coefficient", nu(L.v), L.v <= -5, L.v >= 5)}${stepr("w", "See out to", nu(L.w), i <= 0, i >= Zm.length - 1)}${vsay(`${cap(endsT(e))}: ${terH(L.v, L.n)}.`)}${chalH(L)}<div class="ovBtns">${chalB(L)}${chip("oth", 1, "Other terms")}${grB}</div>`; }
    if(t === 4){ const F = liveF(L), G2 = gather(F), d = degF(F); return `${G2.length ? topN(yF(F), plainN(F) + 4) : vsay("Click the axis to put in a zero. Click it again to change it.", "ask")}${tiles([tile("degree", G2.length ? d : "–"), tile("zeroes", G2.length || "–")])}${G2.length ? kindsH(G2) : ""}${d >= 6 ? vsay("Degree 6 is as far as this goes.", "ask") : ""}${chalH(L)}<div class="ovBtns">${chip("clr", 1, "Clear")}${chalB(L)}${grB}</div>`; }
    const Q = liveZ(L), mv = (k, h) => tog("mv", L.m === k, `<span>${EQ0(h)}</span>`).replace('data-act="mv"', `data-act="mv" data-v="${k}"`), nm = L.m === "n" ? `${MINUS}${PX("P")}` : L.m === "r" ? PX("P", x_m) : L.m === "k" ? `${kT(L.K)}${PX("P")}` : `${PX("P")}${L.C ? ` ${L.C < 0 ? MINUS : "+"} ${nu(Math.abs(L.C))}` : ""}`, n = Q.z.length;
    return `<div class="ovBtns mvB">${mv("n", `${MINUS}${PX("P")}`)}${mv("r", PX("P", x_m))}${mv("k", `${LV("k")}${PX("P")}`)}${mv("c", `${PX("P")} + ${LV("c")}`)}</div>${topN(yEq(nm))}${L.m === "k" ? stepr("K", LV("k"), cfT(L.K), L.K <= KS[0], L.K >= KS[KS.length - 1]) : L.m === "c" ? stepr("C", LV("c"), nu(L.C), L.C <= -L.cm, L.C >= L.cm) : ""}${vsay(`${n === 0 ? "No zeroes" : n === 1 ? "One zero" : `${cap(numW(n))} zeroes`}${n ? `: ${Q.z.every(z => isInt(r6(z * 2))) ? listZ(Q.z) : `about ${listAnd(Q.z.map(z => vs(z, 1)))}`}` : ""}`, "ask")}${chalH(L)}<div class="ovBtns">${chalB(L)}${grB}</div>`;
  }
  function scSkLive(sp, b, L){
    const u = G.u, F0 = liveF(L), c = cOfF(F0), any = F0.Z.length > 0, W = any ? winP(c, { x:[-5.7, 5.7], r:.3 }) : { x0:-5.7, x1:5.7, y0:-3, y1:3 }, F = planeU(b, W), e = endsOf(c); sketchAx(sp, F);
    ticks(-5, 5, L.st).forEach(v => { const x = F.X(v); cellAt("z" + v, x - F.sx * L.st / 2, F.Y(0) - u * 2, x + F.sx * L.st / 2, F.Y(0) + u * 2); });
    if(any) polyS(sp, "s", F, x => hornP(c, x), { c:CU }); F0.Z.forEach(z => zeroS(sp, "z" + z[0], F, z[0], CU)); if(any) [["L", -1, e[0]], ["R", 1, e[1]]].forEach(([w, side, s]) => [1, -1].forEach(d => endB(sp, "e" + w + d, F, side, d, s === d, s === d ? 1 : .75, `e${w}${d}`)));
  }
  function scMvLive(sp, b, L){
    const u = G.u, R = S.R, m = moveL(L), c = R.c, d = moveC(c, m), hi = L.cm, W = winP(c, { also:[moveC(c, { K:-1, s:1, C:0 }), moveC(c, { K:1, s:-1, C:0 })].concat(L.m === "c" ? [moveC(c, { K:1, s:1, C:Math.min(hi, 5) }), moveC(c, { K:1, s:1, C:-Math.min(hi, 5) })] : []), r:.12 }), F = planeU(b, W), z = realZ(d); planeD(sp, F);
    polyS(sp, "p", F, x => hornP(c, x), { c:CG, o:.5, sw:Math.max(3, u * .17) }); polyS(sp, "m", F, x => hornP(d, x), { c:CU });
    R.zs.forEach((a, i) => sp.push(dotS("z" + i, F.P([a, 0]), CZ, u * .4, { z:3, o:z.some(v => Math.abs(v - a) < 1e-6) ? 1 : .4 }))); z.forEach((a, i) => { if(R.zs.some(v => Math.abs(v - a) < 1e-6)) zLab(sp, "nc" + i, F, a, CZ, u * .4); else zeroS(sp, "n" + i, F, a, CU, { chip:isInt(r6(a * 2)) }); });
    if(L.m === "c"){ const y = clamp(cfAt(d, 0), F.y0, F.y1); sp.push(hdlS("c", [F.X(0), F.Y(y)], CU, u * .5)); G.sl = { F }; }
  }

  /* ---------------- hands on the board ---------------- */
  const cellHit = p => (G.cells || []).filter(c => p[0] >= c.x0 && p[0] <= c.x1 && p[1] >= c.y0 && p[1] <= c.y1).sort((a, b) => (/^z/.test(a.v) ? 1 : 0) - (/^z/.test(b.v) ? 1 : 0) || Math.abs((a.x0 + a.x1) / 2 - p[0]) - Math.abs((b.x0 + b.x1) / 2 - p[0]))[0];
  const endOn = () => liveOn() && ST[S.step].sideKey === "live";
  const planeB = () => { const b = LASTB && LASTB.b || boxAt(S.step), L = needLive(), c = cOfF(liveF(L)), t1 = S.q.tab === 1; if(!t1) return planeU(b, liveW(L, c)); const SR = signRow(liveF(L)), u = G.u, lab = Math.min(b.w * .2, Math.max(...SR.rows.map(r => txW(r.num ? cfT(r.c[0]) : sideT(r.c), u * 1.02))) + u * 1.1); return planeU({ x:b.x + lab, y:b.y, w:b.w - lab, h:b.h }, liveW(L, c)); };
  function handDown(p){
    if(!liveOn()) return false; const h = endOn() ? hitHandle(p) : null; if(h){ S.drag = { k:h.k, last:p }; return true; }
    const c = cellHit(p); if(!c) return false; press(c.v); return false;
  }
  const ZORD = [0, 1, 2, 3];
  function press(v){
    if(endOn()){ const L = needLive(); if(S.q.tab !== 4) return; if(v[0] === "z"){ const a = +v.slice(1), m = L.z[a] || 0, d = degF(liveF(L)) - m; let n = (m + 1) % 4; if(d + n > 6) n = 0; if(n) L.z[a] = n; else delete L.z[a]; } else if(v[0] === "e"){ const s = +v.slice(2), e = endsOf(cOfF(liveF(L))); if(e[v[1] === "L" ? 0 : 1] !== s) L.k = -L.k; } draw(); return; }
    const M = mk(), s = skAt(S.step); if(!mkZ(M).length && v[0] !== "z") s.z.forEach(z => { M.z[z[0]] = 0; });
    if(v[0] === "z"){ const a = +v.slice(1); if(a in M.z) delete M.z[a]; else if(mkZ(M).length < 5) M.z[a] = 0; }
    else if(v[0] === "k"){ const a = +v.slice(1), cur = (s.z.find(z => z[0] === a) || [])[1] || 0; M.z[a] = cur % 3 + 1; }
    else if(v[0] === "e") M[v[1]] = +v.slice(2);
    changed();
  }
  function changed(){ REST.clear(); workFit = ""; draw(); }
  function handMove(p){
    if(!S.drag) return; const L = needLive();
    if(S.drag.k === "c"){ const F = G.sl && G.sl.F; if(!F) return; const y0 = cfAt(S.R.c, 0); L.C = z0(clamp(Math.round(F.iy(p[1]) - y0), -L.cm, L.cm)); return; }
    const i = +S.drag.k.slice(1), F = planeB(); L.zs[i] = z0(clamp(Math.round(F.ix(p[0]) / L.st) * L.st, -5, 5));
  }
  function handUp(){}
  function handOver(p){ if(!liveOn()) return ""; if(endOn() && hitHandle(p)) return "grab"; return cellHit(p) ? "pointer" : ""; }
  function onAct(act, v){
    if(!liveOn()) return; const st = ST[S.step];
    if(!endOn()){
      const M = mk(), R = S.R, s = skAt(S.step); if(act === "clr") M.z = {}; else if(!mkZ(M).length && act !== "shw" && act !== "clr") s.z.concat(st.id === "how" && !s.z.length ? R.zs.map(a => [a, 0]) : []).forEach(z => { M.z[z[0]] = 0; });
      if(act === "kd"){ const [a, m] = v.split("|").map(Number); M.z[a] = m; } else if(act === "en"){ const [w, d] = v.split("|"); M[w] = +d; }
      else if(act === "shw"){ if(v === "zer"){ const o = M.z; M.z = {}; R.zs.forEach(a => { M.z[a] = o[a] || 0; }); } else if(v === "how") s.z.forEach(z => { const t = R.G.find(g => g[0] === z[0]); M.z[z[0]] = t ? t[1] : 1; }); else { M.L = R.e[0]; M.R = R.e[1]; } }
      changed(); return;
    }
    const L = needLive(), d = +v, t = S.q.tab;
    if(act === "sgn") L.k = -L.k; else if(act === "add"){ if(d > 0 && L.zs.length < 5) L.zs.push([0, 2, -2, 4, -4, 1, -1, 3, -3, 5].find(a => !L.zs.includes(a)) || 0); else if(d < 0 && L.zs.length > 1) L.zs.pop(); }
    else if(act === "n"){ L.n = clamp(L.n + d, 1, 6); fixC(L); } else if(act === "v"){ L.v = L.v + d === 0 ? d : clamp(L.v + d, -5, 5); fixC(L); } else if(act === "w"){ const Z = [5, 10, 20, 50, 100, 200, 500]; L.w = Z[clamp(Z.indexOf(L.w) + d, 0, Z.length - 1)]; }
    else if(act === "oth"){ L.o = L.o.map((_, i) => i > 3 ? rnd(-2, 2) : rnd(-9, 9) || 4); fixC(L); } else if(act === "clr"){ L.z = {}; L.k = 1; }
    else if(act === "mv") L.m = v; else if(act === "K") L.K = KS[clamp(KS.indexOf(L.K) + d, 0, KS.length - 1)] ?? 2; else if(act === "C") L.C = clamp(L.C + d, -L.cm, L.cm);
    else if(act === "chal") L.T = d ? newT(L) : null; else if(act === "gr"){ toGrapher(); return; }
    draw();
  }
  /* on the grapher: P(x), and on tab 5 its move on the next row */
  function toGrapher(){
    if(!window.MMTBeside) return; const L = needLive(), t = S.q.tab, c = t === 5 ? S.R.c : liveZ(L).c, tx = F => partsF(F).join("").replace(/~/g, "").replace(/\^\{(\d)\}/g, (m, n) => "⁰¹²³⁴⁵⁶"[n]), w = winP(c, t === 5 ? { also:[moveC(c, moveL(L))] } : t === 3 ? {} : { x:[-6, 6] });
    const P = t === 3 ? polT(c).replace(/~|\u2009/g, "").replace(/\^\{(\d)\}/g, (m, n) => "⁰¹²³⁴⁵⁶"[n]) : tx(t === 5 ? S.R.F : liveF(L)), sl = (n, v, a) => ["e", `${n} = ${String(v).replace("-", MINUS)}`, 0, 0, { sl:{ lo:String(-a), hi:String(a), st:n === "k" ? "0.5" : "1" } }], rows = [["e", `P(x) = ${P}`, 2, 0, {}]];
    if(t === 5) rows.push(["e", L.m === "n" ? `y = ${MINUS}P(x)` : L.m === "r" ? `y = P(${MINUS}x)` : L.m === "k" ? "y = kP(x)" : "y = P(x) + c", 3, 0, {}], ...(L.m === "k" ? [sl("k", L.K, 3)] : L.m === "c" ? [sl("c", L.C, L.cm)] : []));
    window.MMTBeside.open("grapher", rows, { x:(w.x0 + w.x1) / 2, y:(w.y0 + w.y1) / 2, a:(w.x1 - w.x0) / 2 * 1.1, b:(w.y1 - w.y0) / 2 * 1.05, q:0 });
  }
  function dynText(){ return null; }
  /* up and down change the number that matters most on the card */
  function liveKey(e){ if(!endOn()) return false; const t = S.q.tab, u = e.key === "ArrowUp" ? 1 : e.key === "ArrowDown" ? -1 : 0; if(!u) return false; const L = needLive(); if(t === 3){ onAct("n", u); return true; } if(t === 5 && (L.m === "c" || L.m === "k")){ onAct(L.m === "c" ? "C" : "K", u); return true; } return false; }

  /* ---------------- the question card ---------------- */
  function cardParts(){
    const q = S.q, R = S.R, K = q.kind, fig = (w, h, u) => cardFig(w, h, u), PF_ = R.F ? PfH(R.F) : "";
    if(K === "fs") return { t:"From the factors", s:"Zeroes and signs", slot:PF_, note:"Where is the graph above the axis? Where is it below? You don’t need a table of values." };
    if(K === "meet") return { t:"One, two, three", s:"When zeroes meet", slot:PfH(R.F0), fig:fig(470, 190, 11), note:`Slide the zero at ${nu(q.r)} to ${nu(q.p)}. What will the graph do there?` };
    if(K === "say") return { t:"Cross, touch or bend?", s:"Read the powers", slot:PF_, note:"What does the graph do at each of its zeroes?" };
    if(K === "read") return { t:"Find the equation", s:"Work backwards", fig:fig(470, 230, 11), slot:EQ0(`${PX("P")} = ?`), note:"Where does it cross? Where does it touch? Which factors does that give?" };
    if(K === "ends") return { t:"Both ends", s:q.Z ? "Find the leading term" : "Which term wins?", slot:q.Z ? PF_ : defH("P", polH(R.c)), note:"What does the graph do a long way to the right? What does it do a long way to the left?" };
    if(K === "sk") return { t:"Sketch it", s:q.ex ? "Factorise it first" : "From its factors", slot:q.ex ? defH("P", polH(R.c)) : PF_, note:"Where does it meet the axis, and how? What do the ends do? Choose each feature, and see the graph your choices make." };
    return { t:"Which zeroes move?", s:"Graphs and their moves", slot:PF_, fig:fig(470, 190, 11), note:`Its zeroes are ${listZ(R.zs)}. What happens to them in ${listAnd(R.M.map(m => EQ0(mvN(m.n, q))))}?`.replace(/, and | and (?=<span)/, " and ") };
  }
  return {
      reset(){ lastSvg = ""; REST.clear(); HOLD.clear(); },
      get $(){ return $; },
      get ALL(){ return ALL; },
      get BANK(){ return BANK; },
      get BF(){ return BF; },
      get BS(){ return BS; },
      get CB(){ return CB; },
      get CC(){ return CC; },
      get CG(){ return CG; },
      get CODE(){ return CODE; },
      get COL(){ return COL; },
      get COLN(){ return COLN; },
      get CU(){ return CU; },
      get CZ(){ return CZ; },
      get DEFQ(){ return DEFQ; },
      get DIR8(){ return DIR8; },
      get EQ(){ return EQ; },
      get EQ0(){ return EQ0; },
      get EX(){ return EX; },
      get FONTS(){ return FONTS; },
      get FP(){ return FP; },
      get FR(){ return FR; },
      get FRX(){ return FRX; },
      get G(){ return G; },
      get GR(){ return GR; },
      get HIDE(){ return HIDE; },
      get HOLD(){ return HOLD; },
      get IDX(){ return IDX; },
      get INF(){ return INF; },
      get IRR(){ return IRR; },
      get IV(){ return IV; },
      get I_(){ return I_; },
      get KASK(){ return KASK; },
      get KINDL(){ return KINDL; },
      get KINDN(){ return KINDN; },
      get KINDW(){ return KINDW; },
      get KP(){ return KP; },
      get KS(){ return KS; },
      get LASTB(){ return LASTB; },
      get LEVS(){ return LEVS; },
      get LM(){ return LM; },
      get LMIX(){ return LMIX; },
      get LV(){ return LV; },
      get MC(){ return MC; },
      get MID(){ return MID; },
      get MINUS(){ return MINUS; },
      get MVS(){ return MVS; },
      get NB(){ return NB; },
      get NOT(){ return NOT; },
      get NUM(){ return NUM; },
      get O(){ return O; },
      get OVS(){ return OVS; },
      get PA(){ return PA; },
      get PC(){ return PC; },
      get PCC(){ return PCC; },
      get PF(){ return PF; },
      get PN(){ return PN; },
      get PT(){ return PT; },
      get PTn(){ return PTn; },
      get PU(){ return PU; },
      get PX(){ return PX; },
      get P_(){ return P_; },
      get PfH(){ return PfH; },
      get QE(){ return QE; },
      get QG(){ return QG; },
      get QK(){ return QK; },
      get QM(){ return QM; },
      get QS(){ return QS; },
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
      get SGC(){ return SGC; },
      get SGF(){ return SGF; },
      get SQ(){ return SQ; },
      get ST(){ return ST; },
      get STEPL(){ return STEPL; },
      get STORE(){ return STORE; },
      get TABS(){ return TABS; },
      get TAG(){ return TAG; },
      get TW(){ return TW; },
      get VERD(){ return VERD; },
      get VF(){ return VF; },
      get WIDE(){ return WIDE; },
      get WL(){ return WL; },
      get XS(){ return XS; },
      get X_(){ return X_; },
      get YP(){ return YP; },
      get Y_(){ return Y_; },
      get Yes(){ return Yes; },
      get ZORD(){ return ZORD; },
      get absR(){ return absR; },
      get alongF(){ return alongF; },
      get arrowS(){ return arrowS; },
      get asDec(){ return asDec; },
      get askD(){ return askD; },
      get askP(){ return askP; },
      get atLev(){ return atLev; },
      get atRest(){ return atRest; },
      get atS(){ return atS; },
      get axAt(){ return axAt; },
      get axesS(){ return axesS; },
      get bare(){ return bare; },
      get barsS_(){ return barsS_; },
      get big(){ return big; },
      get blankAx(){ return blankAx; },
      get blend(){ return blend; },
      get boxAt(){ return boxAt; },
      get boxNow(){ return boxNow; },
      get boxOf(){ return boxOf; },
      get brH(){ return brH; },
      get brS(){ return brS; },
      get brT(){ return brT; },
      get buildSteps(){ return buildSteps; },
      get bxMix(){ return bxMix; },
      get cMax(){ return cMax; },
      get cOfF(){ return cOfF; },
      get cand(){ return cand; },
      get cap(){ return cap; },
      get cardFig(){ return cardFig; },
      get cardGraph(){ return cardGraph; },
      get cardParts(){ return cardParts; },
      get cardWrap(){ return cardWrap; },
      get cellAt(){ return cellAt; },
      get cellHit(){ return cellHit; },
      get cfAt(){ return cfAt; },
      get cfH(){ return cfH; },
      get cfT(){ return cfT; },
      get chalB(){ return chalB; },
      get chalH(){ return chalH; },
      get changed(){ return changed; },
      get chartF(){ return chartF; },
      get chip(){ return chip; },
      get chipS(){ return chipS; },
      get chips(){ return chips; },
      get chipsOf(){ return chipsOf; },
      get clamp(){ return clamp; },
      get cmpT(){ return cmpT; },
      get colN(){ return colN; },
      get curId(){ return curId; },
      get curveS(){ return curveS; },
      get dSeg(){ return dSeg; },
      get dashA(){ return dashA; },
      get decE(){ return decE; },
      get decS(){ return decS; },
      get declutter(){ return declutter; },
      get defH(){ return defH; },
      get degF(){ return degF; },
      get degP(){ return degP; },
      get degS(){ return degS; },
      get derP(){ return derP; },
      get derive(){ return derive; },
      get dist(){ return dist; },
      get divP(){ return divP; },
      get doneS(){ return doneS; },
      get dotS(){ return dotS; },
      get dotY(){ return dotY; },
      get draw(){ return draw; },
      get dynText(){ return dynText; },
      get ease(){ return ease; },
      get easeOf(){ return easeOf; },
      get endB(){ return endB; },
      get endI(){ return endI; },
      get endOn(){ return endOn; },
      get endS_(){ return endS_; },
      get endsOf(){ return endsOf; },
      get endsT(){ return endsT; },
      get eqAt(){ return eqAt; },
      get eqB(){ return eqB; },
      get eqP(){ return eqP; },
      get esc(){ return esc; },
      get exB(){ return exB; },
      get exH(){ return exH; },
      get exact(){ return exact; },
      get expand(){ return expand; },
      get f1(){ return f1; },
      get f_(){ return f_; },
      get facC(){ return facC; },
      get facH(){ return facH; },
      get facOneH(){ return facOneH; },
      get facT(){ return facT; },
      get farAx(){ return farAx; },
      get firstLive(){ return firstLive; },
      get fitF(){ return fitF; },
      get fitR(){ return fitR; },
      get fixC(){ return fixC; },
      get fixPi(){ return fixPi; },
      get frame(){ return frame; },
      get fullQ(){ return fullQ; },
      get fv(){ return fv; },
      get fx(){ return fx; },
      get gBtn(){ return gBtn; },
      get gather(){ return gather; },
      get gcd(){ return gcd; },
      get geoW(){ return geoW; },
      get glyphS(){ return glyphS; },
      get grB(){ return grB; },
      get grows(){ return grows; },
      get handDown(){ return handDown; },
      get handMove(){ return handMove; },
      get handOver(){ return handOver; },
      get handUp(){ return handUp; },
      get hasX(){ return hasX; },
      get hdlS(){ return hdlS; },
      get headP(){ return headP; },
      get headS(){ return headS; },
      get hex3(){ return hex3; },
      get hitB(){ return hitB; },
      get hitT(){ return hitT; },
      get hornP(){ return hornP; },
      get idAt(){ return idAt; },
      get inIv(){ return inIv; },
      get inp(){ return inp; },
      get intS(){ return intS; },
      get isHex(){ return isHex; },
      get isInt(){ return isInt; },
      get isLive(){ return isLive; },
      get isS(){ return isS; },
      get itP(){ return itP; },
      get itx(){ return itx; },
      get ivH(){ return ivH; },
      get ivKey(){ return ivKey; },
      get ivT(){ return ivT; },
      get ivW(){ return ivW; },
      get kT(){ return kT; },
      get kindI(){ return kindI; },
      get kindOf(){ return kindOf; },
      get kindsH(){ return kindsH; },
      get lastL(){ return lastL; },
      get lastStep(){ return lastStep; },
      get lastSvg(){ return lastSvg; },
      get layoutBoard(){ return layoutBoard; },
      get leadF(){ return leadF; },
      get leftM(){ return leftM; },
      get lerp(){ return lerp; },
      get lerp2(){ return lerp2; },
      get linP(){ return linP; },
      get linS(){ return linS; },
      get listAnd(){ return listAnd; },
      get listZ(){ return listZ; },
      get liveAt(){ return liveAt; },
      get liveCard(){ return liveCard; },
      get liveD(){ return liveD; },
      get liveF(){ return liveF; },
      get liveKey(){ return liveKey; },
      get liveOn(){ return liveOn; },
      get liveW(){ return liveW; },
      get liveZ(){ return liveZ; },
      get lnS(){ return lnS; },
      get lw(){ return lw; },
      get magT(){ return magT; },
      get makeQ(){ return makeQ; },
      get met(){ return met; },
      get miniGraph(){ return miniGraph; },
      get miniP(){ return miniP; },
      get minusL(){ return minusL; },
      get mixC(){ return mixC; },
      get mixF(){ return mixF; },
      get mixU(){ return mixU; },
      get mixV(){ return mixV; },
      get mixW(){ return mixW; },
      get mk(){ return mk; },
      get mkZ(){ return mkZ; },
      get money(){ return money; },
      get moveC(){ return moveC; },
      get moveL(){ return moveL; },
      get mulP(){ return mulP; },
      get mvN(){ return mvN; },
      get mvT(){ return mvT; },
      get nN(){ return nN; },
      get nameS(){ return nameS; },
      get nb(){ return nb; },
      get nbp(){ return nbp; },
      get needLive(){ return needLive; },
      get neg(){ return neg; },
      get newT(){ return newT; },
      get nice3(){ return nice3; },
      get nu(){ return nu; },
      get numOf(){ return numOf; },
      get numV(){ return numV; },
      get numW(){ return numW; },
      get nv(){ return nv; },
      get okQ(){ return okQ; },
      get onAct(){ return onAct; },
      get onLine(){ return onLine; },
      get onStepDone(){ return onStepDone; },
      get onVote(){ return onVote; },
      get oneText(){ return oneText; },
      get optsL(){ return optsL; },
      get ordF(){ return ordF; },
      get outcomeOf(){ return outcomeOf; },
      get ovFor(){ return ovFor; },
      get partsF(){ return partsF; },
      get partsX(){ return partsX; },
      get pcc(){ return pcc; },
      get pg(){ return pg; },
      get pgS(){ return pgS; },
      get pick(){ return pick; },
      get pickStep(){ return pickStep; },
      get pillS(){ return pillS; },
      get plS(){ return plS; },
      get plain(){ return plain; },
      get plainN(){ return plainN; },
      get planeB(){ return planeB; },
      get planeD(){ return planeD; },
      get planeF(){ return planeF; },
      get planeMix(){ return planeMix; },
      get planeS(){ return planeS; },
      get planeU(){ return planeU; },
      get plotAt(){ return plotAt; },
      get plotF(){ return plotF; },
      get polH(){ return polH; },
      get polT(){ return polT; },
      get polyAdd(){ return polyAdd; },
      get polyOf(){ return polyOf; },
      get polyS(){ return polyS; },
      get powH(){ return powH; },
      get powN(){ return powN; },
      get powT(){ return powT; },
      get powsOf(){ return powsOf; },
      get press(){ return press; },
      get prodS(){ return prodS; },
      get ptS(){ return ptS; },
      get putParts(){ return putParts; },
      get qSig(){ return qSig; },
      get r6(){ return r6; },
      get rat(){ return rat; },
      get ratH(){ return ratH; },
      get ratT(){ return ratT; },
      get rawS(){ return rawS; },
      get rayEnd(){ return rayEnd; },
      get readP(){ return readP; },
      get readPairs(){ return readPairs; },
      get readRule(){ return readRule; },
      get realZ(){ return realZ; },
      get recL(){ return recL; },
      get recTable(){ return recTable; },
      get rect(){ return rect; },
      get reduceMotion(){ return reduceMotion; },
      get renderBoard(){ return renderBoard; },
      get renderOverlay(){ return renderOverlay; },
      get renderSprite(){ return renderSprite; },
      get resFor(){ return resFor; },
      get rightA(){ return rightA; },
      get ringB(){ return ringB; },
      get ringS(){ return ringS; },
      get rnT(){ return rnT; },
      get rnd(){ return rnd; },
      get roomK(){ return roomK; },
      get roundP(){ return roundP; },
      get ruH(){ return ruH; },
      get ruSub(){ return ruSub; },
      get ruleS(){ return ruleS; },
      get runStep(){ return runStep; },
      get rv(){ return rv; },
      get sameE(){ return sameE; },
      get sameG(){ return sameG; },
      get sameH(){ return sameH; },
      get sameP(){ return sameP; },
      get sameS(){ return sameS; },
      get sameZ(){ return sameZ; },
      get save(){ return save; },
      get sayE(){ return sayE; },
      get sayIt(){ return sayIt; },
      get scEnds(){ return scEnds; },
      get scFs(){ return scFs; },
      get scGraph(){ return scGraph; },
      get scMeet(){ return scMeet; },
      get scMv(){ return scMv; },
      get scMvLive(){ return scMvLive; },
      get scSk(){ return scSk; },
      get scSkLive(){ return scSkLive; },
      get scZeroes(){ return scZeroes; },
      get sceneAt(){ return sceneAt; },
      get sceneRaw(){ return sceneRaw; },
      get seg(){ return seg; },
      get setChips(){ return setChips; },
      get setTab(){ return setTab; },
      get sgT(){ return sgT; },
      get shortE(){ return shortE; },
      get shufBy(){ return shufBy; },
      get shuffle(){ return shuffle; },
      get sideAt(){ return sideAt; },
      get sideH(){ return sideH; },
      get sideOf(){ return sideOf; },
      get sideS(){ return sideS; },
      get sideT(){ return sideT; },
      get sideW(){ return sideW; },
      get signChip(){ return signChip; },
      get signHO(){ return signHO; },
      get signO(){ return signO; },
      get signRow(){ return signRow; },
      get signed(){ return signed; },
      get skAt(){ return skAt; },
      get skCard(){ return skCard; },
      get skF(){ return skF; },
      get skMark(){ return skMark; },
      get skSay(){ return skSay; },
      get sketchAx(){ return sketchAx; },
      get sliderS(){ return sliderS; },
      get snapP(){ return snapP; },
      get sortN(){ return sortN; },
      get stay(){ return stay; },
      get stepFor(){ return stepFor; },
      get stepMax(){ return stepMax; },
      get stepS(){ return stepS; },
      get stepr(){ return stepr; },
      get stepsEnds(){ return stepsEnds; },
      get stepsFor(){ return stepsFor; },
      get stepsFs(){ return stepsFs; },
      get stepsMeet(){ return stepsMeet; },
      get stepsMv(){ return stepsMv; },
      get stepsRead(){ return stepsRead; },
      get stepsSay(){ return stepsSay; },
      get stepsSk(){ return stepsSk; },
      get stopLive(){ return stopLive; },
      get stripsS(){ return stripsS; },
      get sumOf(){ return sumOf; },
      get supT(){ return supT; },
      get tabX(){ return tabX; },
      get terB(){ return terB; },
      get terH(){ return terH; },
      get terT(){ return terT; },
      get terms(){ return terms; },
      get ticks(){ return ticks; },
      get tile(){ return tile; },
      get tiles(){ return tiles; },
      get timesN(){ return timesN; },
      get tipOf(){ return tipOf; },
      get toGrapher(){ return toGrapher; },
      get tog(){ return tog; },
      get told(){ return told; },
      get tooFar(){ return tooFar; },
      get topHs(){ return topHs; },
      get topN(){ return topN; },
      get topRes(){ return topRes; },
      get topSig(){ return topSig; },
      get triS(){ return triS; },
      get trimP(){ return trimP; },
      get tsp(){ return tsp; },
      get turnsP(){ return turnsP; },
      get txS(){ return txS; },
      get txW(){ return txW; },
      get txc(){ return txc; },
      get uni(){ return uni; },
      get unit2(){ return unit2; },
      get unkQ(){ return unkQ; },
      get upH(){ return upH; },
      get upW(){ return upW; },
      get valP(){ return valP; },
      get verdict(){ return verdict; },
      get vs(){ return vs; },
      get vsay(){ return vsay; },
      get wake(){ return wake; },
      get whyNot(){ return whyNot; },
      get whyYes(){ return whyYes; },
      get winOf(){ return winOf; },
      get winP(){ return winP; },
      get wortH(){ return wortH; },
      get x_(){ return x_; },
      get x_m(){ return x_m; },
      get yEq(){ return yEq; },
      get yF(){ return yF; },
      get y_(){ return y_; },
      get ynumS(){ return ynumS; },
      get z0(){ return z0; },
      get zLab(){ return zLab; },
      get zerL(){ return zerL; },
      get zeroS(){ return zeroS; },
      get zoomW(){ return zoomW; }
  };
})(HOOK);
const PG = (() => {
  const { z0, isInt, r6, trimP, mulP, valP, degP, cfAt, polH, polT, cfT, terms, MINUS, PX, EQ0, COL, nu, clamp, lerp, stay } = ENG[Object.keys(ENG).find(k => k !== "bits")];
  const sideAt = a => { if(isInt(a)) return [z0(-a), 1]; for(const d of [2, 3, 4]) if(isInt(r6(a * d))) return [z0(-Math.round(a * d)), d]; return [z0(-a), 1]; };
  const facC = z => { const c = sideAt(z[0]); return z[2] === -1 ? c.map(v => z0(-v)) : c; }, IRR = [1, 0, 1];
  const cOfF = F => trimP(F.Z.reduce((c, z) => { for(let i = 0; i < z[1]; i++) c = mulP(c, facC(z)); return c; }, F.q ? IRR.map(v => v * F.k) : [F.k]));
  const gather = F => { const M = new Map(); F.Z.forEach(([a, m]) => M.set(a, (M.get(a) || 0) + m)); return [...M].sort((p, q) => p[0] - q[0]); }, degF = F => F.Z.reduce((s, z) => s + z[1], F.q ? 2 : 0), leadF = F => { const c = cOfF(F); return [c[c.length - 1], c.length - 1]; };
  const endsOf = c => { const n = degP(c), s = Math.sign(c[n]); return [n % 2 ? -s : s, s]; };
  const derP = c => c.length < 2 ? [0] : c.slice(1).map((v, i) => v * (i + 1)), hornP = (c, x) => c.reduceRight((s, a) => s * x + a, 0);
  /* between two turning points there is at most one zero, so no zero can be missed. A turning point on the axis is a zero too */
  function realZ(c0){
    const c = trimP(c0), n = c.length - 1; if(n < 1) return []; if(n === 1) return [z0(-c[0] / c[1])]; const T = realZ(derP(c)), B = 1 + Math.max(...c.slice(0, -1).map(v => Math.abs(v / c[n]))), P = [-B - 1, ...T, B + 1], sc = Math.max(...c.map(Math.abs)), out = [], push = x => { const h = Math.round(x * 12) / 12, v = Math.abs(hornP(c, h)) < 1e-9 * sc && Math.abs(h - x) < 1e-5 ? r6(h) : x; if(!out.some(o => Math.abs(o - v) < 1e-6)) out.push(v); };
    for(let i = 0; i < P.length; i++){ const x = P[i], v = hornP(c, x); if(i && i < P.length - 1 && Math.abs(v) < 1e-9 * sc * (1 + Math.abs(x)) ** n){ push(x); continue; } if(i < P.length - 1){ let a = x, b = P[i + 1], fa = v; const fb = hornP(c, b); if(fa * fb < 0 && Math.abs(fb) > 1e-9 * sc){ for(let j = 0; j < 90; j++){ const m = (a + b) / 2, w = hornP(c, m); if(w === 0){ a = b = m; break; } if(fa * w < 0) b = m; else { a = m; fa = w; } } push((a + b) / 2); } } }
    return out.sort((p, q) => p - q);
  }
  const turnsP = c => { const d = derP(trimP(c)); return realZ(d).filter(x => { const e = 1e-3; return hornP(d, x - e) * hornP(d, x + e) < 0; }).map(x => [x, z0(r6(hornP(c, x)))]); };
  /* the sign of each factor in each part of the number line: rows in the order they are written, a number in front first */
  function signRow(F){
    const cuts = gather(F).map(z => z[0]), X = cuts.length ? [cuts[0] - 1, ...cuts.slice(1).map((c, i) => (c + cuts[i]) / 2), cuts[cuts.length - 1] + 1] : [0], rows = [];
    if(F.k !== 1) rows.push({ c:[F.k], num:true }); F.Z.forEach(z => { for(let i = 0; i < z[1]; i++) rows.push({ c:facC(z), a:z[0] }); }); if(F.q) rows.push({ c:IRR }); rows.forEach(r => { r.s = X.map(x => Math.sign(valP(r.c, x))); });
    return { cuts, X, rows, prod:X.map((x, i) => rows.reduce((s, r) => s * r.s[i], 1)) };
  }

  /* ---------------- how it is written ---------------- */
  /* one factor: 4 − x when it is written that way round, never −x + 4 */
  const ordF = c => c.length === 2 && c[1] < 0 && c[0] > 0 ? { ord:[0, 1] } : {}, sideH = c => polH(c, ordF(c)), sideT = c => polT(c, ordF(c));
  const upH = m => m > 1 ? `<sup>${m}</sup>` : "", kT = k => k === 1 ? "" : k === -1 ? MINUS : cfT(k);
  const partsF = (F, H) => { const L = []; F.Z.forEach(z => { const c = facC(z), one = terms(c).length === 1, s = H ? `${one ? polH(c) : `(${stay(sideH(c))})`}${upH(z[1])}` : `${one ? polT(c) : `(${sideT(c)})`}${z[1] > 1 ? `^{${z[1]}}` : ""}`; one && z[0] === 0 && z[2] !== -1 ? L.unshift(s) : L.push(s); }); if(F.q) L.push(H ? `(${stay(polH(IRR))})` : `(${polT(IRR)})`); if(!L.length) return [cfT(F.k)]; if(F.k === 1 && L.length === 1 && F.Z.length === 1 && F.Z[0][1] === 1) return [H ? sideH(facC(F.Z[0])) : sideT(facC(F.Z[0]))]; const k = kT(F.k); if(k) L[0] = k + L[0]; return L; };
  const facH = F => partsF(F, 1).map(h => `<span class="nw eqn sn">${h}</span>`).join("<wbr>"), facT = F => partsF(F).join(""), PfH = (F, f) => `${EQ0(`${PX(f || "P")} =`)} ${facH(F)}`;
  const KINDW = ["", "crosses", "touches", "bends"], KINDN = ["", "single", "double", "triple"], KINDL = m => m === 1 ? "crosses the axis" : m === 2 ? "touches the axis and turns back" : "flattens out as it crosses";
  /* the three ways to meet the axis, as small pictures. up: which side it comes from (1 below, −1 above) */
  const KP = { 1:"M6 27C14 21 34 7 42 1", 2:"M8 1C10 20 38 20 40 1", 3:"M6 28C12 14 18 14 24 14S36 14 42 0" };
  /* w: its name under it */
  const kindI = (m, c, w) => `<svg viewBox="0 0 48 ${w ? 37 : 28}" aria-hidden="true" class="kI">${w ? `<text x="24" y="35" font-size="7.6" text-anchor="middle" fill="#334155" style="font-family:var(--uiFont);font-weight:800">${KINDW[m]}</text>` : ""}<path d="M1 ${m === 2 ? 15.5 : 14}H47" stroke="#94a3b8" stroke-width="2"/><path d="${KP[m]}" fill="none" stroke="${c || "currentColor"}" stroke-width="3.4" stroke-linecap="round"/></svg>`;

  function winP(c, o){
    o = o || {}; const L = [c].concat(o.also || []), Zs = L.flatMap(realZ), T = L.flatMap(turnsP), xs = Zs.concat(T.map(t => t[0]), [0]), pad = o.pad == null ? 1.3 : o.pad, sy = Math.max(3, ...xs.map(Math.abs)) + pad, x0 = o.x ? o.x[0] : o.sym ? -sy : Math.min(...xs) - pad, x1 = o.x ? o.x[1] : o.sym ? sy : Math.max(...xs) + pad;
    const ys = T.map(t => t[1]).concat(L.map(p => cfAt(p, 0)), [0]); let lo = Math.min(...ys), hi = Math.max(...ys); if(hi - lo < 1.5){ const m = Math.max(...L.map(p => Math.max(Math.abs(hornP(p, x0 + pad * .5)), Math.abs(hornP(p, x1 - pad * .5))))) || 2; lo = Math.min(lo, -m * .7); hi = Math.max(hi, m * .7); } if(o.bal){ const m = Math.max(hi, -lo) * o.bal; hi = Math.max(hi, m); lo = Math.min(lo, -m); } const h = hi - lo, r = o.r == null ? .24 : o.r; return { x0, x1, y0:lo - h * r, y1:hi + h * r };
  }
  /* a small graph with no numbers. o = { win, L:[{ f, c, dash, sw }], dots:[x …] } */
  function miniP(o){
    const W = 134, H = 88, w = o.win, l = 5, X = x => l + (W - 2 * l) * (x - w.x0) / (w.x1 - w.x0), Y = y => H - l - (H - 2 * l) * (y - w.y0) / (w.y1 - w.y0), ax = clamp(X(0), l, W - l), ay = clamp(Y(0), l, H - l);
    const run = L => { let d = "", on = false; const n = 120; for(let i = 0; i <= n; i++){ const x = lerp(w.x0, w.x1, i / n), y = L.f(x), ok = y > w.y0 && y < w.y1; if(ok) d += `${on ? "L" : "M"}${X(x).toFixed(1)} ${Y(y).toFixed(1)}`; on = ok; } return d ? `<path d="${d}" fill="none" stroke="${L.c || COL.tealD}" stroke-width="${L.sw || 3.2}" stroke-linecap="round" stroke-linejoin="round"${L.dash ? ` stroke-dasharray="${L.dash}"` : ""}/>` : ""; };
    /* two zeroes side by side: the name of the second goes above the axis */
    const D = (o.dots || []).slice().sort((a, b) => a - b), up = new Set(); D.forEach((x, i) => { if(i && !up.has(D[i - 1]) && X(x) - X(D[i - 1]) < 9 + 3.2 * (nu(x).length + nu(D[i - 1]).length)) up.add(x); });
    return `<svg viewBox="0 0 ${W} ${H}" aria-hidden="true"><path d="M${l} ${ay.toFixed(1)}H${W - l}M${ax.toFixed(1)} ${H - l}V${l}" stroke="#94a3b8" stroke-width="1.5" fill="none" stroke-linecap="round"/>${o.L.map(run).join("")}${(o.dots || []).map(x => `<text x="${X(x).toFixed(1)}" y="${(up.has(x) ? ay - 4.5 : ay + 13).toFixed(1)}" font-size="11.500" text-anchor="middle" fill="#475569" style="font-family:var(--mathFont);font-weight:700;paint-order:stroke" stroke="#fff" stroke-width="3">${nu(x)}</text>`).join("")}</svg>`;
  }
  /* what the two ends do: a picture of the ends only */
  const endI = (l, r, c) => { const y = s => s > 0 ? 10 : 78, a = (x0, x1, s) => { const Y0 = s > 0 ? 40 : 48, Y1 = y(s), an = Math.atan2(Y1 - Y0, x1 - x0), z = 11; return `<path d="M${x0} ${Y0}L${x1} ${Y1}" stroke="${c || COL.tealD}" stroke-width="4" stroke-linecap="round"/><path d="M${x1} ${Y1}L${(x1 - Math.cos(an - .5) * z).toFixed(1)} ${(Y1 - Math.sin(an - .5) * z).toFixed(1)}M${x1} ${Y1}L${(x1 - Math.cos(an + .5) * z).toFixed(1)} ${(Y1 - Math.sin(an + .5) * z).toFixed(1)}" stroke="${c || COL.tealD}" stroke-width="4" stroke-linecap="round"/>`; }; return `<svg viewBox="-12 0 158 88" aria-hidden="true"><path d="M-7 44H141" stroke="#94a3b8" stroke-width="1.500"/><g fill="none">${a(48, 32, l)}${a(86, 102, r)}<path d="M57 44H78" stroke="#cbd5e1" stroke-width="3" stroke-dasharray="1 7" stroke-linecap="round"/></g></svg>`; };
  return { IRR, KINDL, KINDN, KINDW, KP, PfH, cOfF, degF, derP, endI, endsOf, facC, facH, facT, gather, hornP, kT, kindI, leadF, miniP, ordF, partsF, realZ, sideAt, sideH, sideT, signRow, turnsP, upH, winP };
})();

/* @WS@ */
const r10 = x => Math.round(x * 1e9) / 1e9;
const rd = (x, dp) => { const f = Math.pow(10, dp); return Math.round(x * f + (x >= 0 ? 1e-9 : -1e-9)) / f; };
const MINUS = "−";
const AN = ENG.an, WL = ENG.wl, CB = ENG.cb;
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
  } catch(e){ if(window.__PLQ_DEBUG__) console.error(e); out = ""; }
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
  return { cat:o.cat, eng:o.mq ? o.eng : null, mq:o.mq || null, stop:o.stop || o.start, start:o.start || null, land:o.land || null, only:o.only || null, only2:o.only2 || null, scn:o.scn || null, scn2:o.scn2 || null, stepT:o.stepT || null, tips:o.tips || null, extra:o.extra || null, set:o.set || null, q:NB(o.q), pic:o.pic || "", steps:[step],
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
   WHAT THE FIVE PAPERS SHARE: the tools' own writing (P(3), x² + 3x − 2,
   brackets that don't break), graphs of polynomials on a grid, small ones
   to choose from, and the lines of a form. A polynomial is a list of its
   coefficients, THE ONES FIRST: 3x² + 2x + 5 is [5, 2, 3].
   ===================================================================== */
const TQ0 = AN || WL || CB;
const { trimP, degP, cfAt, valP, linP, mulP, divP, sameP, terms, powsOf, nu, cfT, polH, polT, terB, terH, powH, brH, brS, stay, PX, EX, polyOf, sumOf, numOf, hasX, putParts, wortH, signHO, nb, nbp, EQ0, exH, nv, z0, fixPi } = TQ0;
const { cOfF, facH, gather, sideAt, facC, sideH, KINDW, KINDN, kindI, miniP, endI, endsOf, realZ, turnsP, signRow, winP, hornP, leadF, degF, upH } = PG;
const near0 = (a, b) => Math.abs(a - b) < 1e-7, isWh = v => Math.abs(v - Math.round(v)) < 1e-9;
const P_ = n => EQ0(PX(n || "P")), PA = (a, n) => EQ0(PX(n || "P", nu(a))), defP = (c, n) => EQ0(`${PX(n || "P")} = ${polH(c)}`), xE = a => EQ0(`${X_} = ${nu(a)}`), nP = v => v < 0 || !isWh(v) ? `(${nu(v)})` : nu(v);
const sn = h => `<span class="nw eqn sn">${h}</span>`, defF = (F, n) => `${sn(`${PX(n || "P")} =`)} ${facH(F)}`, yF = F => `${sn(`${Y_} =`)} ${facH(F)}`, listZ = a => listAnd(a.map(nu)), sortN = a => a.slice().sort((p, q) => p - q), uniqN = a => sortN(a).filter((v, i, L) => !i || !near0(v, L[i - 1]));
/* −4 + 6 − 5: what P(x) is worth, a term at a time */
const putH = (c, x, n) => EQ0(`${PX(n || "P", nu(x))} = ${putParts(c, x, true)}`).replace(/ (?=[+−] )/g, " <wbr>"), worH = (c, x, n) => EQ0(terms(c).length > 1 ? `${wortH(c, x)} = ${nu(valP(c, x))}` : `${nu(valP(c, x))}`), subH = (c, x, n) => `${putH(c, x, n)} ${EQ0(`= ${worH(c, x, n)}`)}`;
const plusR = r => r ? ` ${r < 0 ? MINUS : "+"} ${nu(Math.abs(r))}` : "", brQ = c => `(${stay(polH(c))})`;
/* D(x) Q(x) + R */
const dqr = (D, Q, r) => `${sn(brH(D))}<wbr>${sn(brQ(Q))}${r ? ` ${sn(plusR(r).trim().replace(" ", "&nbsp;"))}` : ""}`;
/* the terms of a polynomial in another order */
const jumH = (c, ord) => polH(c, { ord });
const ZL = a => a === 0 ? X_ : sideH(facC([a, 1]));                                                     // the factor for a zero: 3 → x − 3
const minusL = v => v < 0 ? `(${nu(v)})` : nu(v);
const randP = (d, lo, hi, o) => { o = o || {}; let c; do c = [...Array(d)].map(() => rnd(lo, hi)).concat([o.lead == null ? pick([1, 2, 3]) : o.lead]); while(o.full && c.some(v => !v) || c.slice(0, -1).filter(Boolean).length < 1); return c; };
const nzr = (lo, hi, no) => { let v; do v = rnd(lo, hi); while(!v || (no || []).includes(v)); return v; };
/* every fraction p/q (q up to 4) that makes a polynomial 0: is there still something to factorise? */
function ratZ(c){ const L = []; if(!cfAt(c, 0)) L.push(0); for(let q = 1; q <= 4; q++) for(let p = -60; p <= 60; p++){ if(p && Math.abs(valP(c, p / q)) < 1e-6 && !L.some(v => near0(v, p / q))) L.push(p / q); } return L; }
const ratS = v => { for(let q = 1; q <= 6; q++) if(isWh(v * q)) return [Math.round(v * q), q]; return [v, 1]; };

/* ---------- graphs on a grid ----------
   a layer: { f, c, sw, dash, go:false no arrows } a graph · { dots:[[x, y]], c, names } · { raw:g => svg } */
const FCOL = { p:"#0f766e", q:"#6d28d9", ok:"#15803d", bad:"#dc2626", up:"#1d4ed8", dn:"#c2410c", pink:"#db2777" };
const f1q = v => v.toFixed(1), f1z = f1q;
function headQ(P, Q, c, s){ const d = [Q[0] - P[0], Q[1] - P[1]], m = Math.hypot(...d) || 1, u = [d[0] / m, d[1] / m], n = [-u[1], u[0]]; return `<path d="M${f1q(Q[0])} ${f1q(Q[1])}L${f1q(Q[0] - u[0] * s + n[0] * s * .48)} ${f1q(Q[1] - u[1] * s + n[1] * s * .48)}L${f1q(Q[0] - u[0] * s - n[0] * s * .48)} ${f1q(Q[1] - u[1] * s - n[1] * s * .48)}Z" fill="${c}"/>`; }
/* the runs of a graph that are inside the window, in pixels */
function runsG(X, Y, win, f, n){
  const [x0, x1, y0, y1] = win, R = [], inn = y => y >= y0 - 1e-9 && y <= y1 + 1e-9, edge = (a, b) => { for(let q = 0; q < 24; q++){ const m = (a + b) / 2; if(inn(f(m))) a = m; else b = m; } return a; }; let cur = null, px = null; n = n || 240;
  for(let i = 0; i <= n; i++){ const x = x0 + (x1 - x0) * i / n, ok = inn(f(x)); if(ok){ if(!cur){ cur = { P:[], s:true }; R.push(cur); if(px != null){ const e = edge(x, px); cur.P.push([X(e), Y(f(e))]); } } cur.P.push([X(x), Y(f(x))]); if(i === n) cur.e = true; } else if(cur){ const e = edge(px, x); cur.P.push([X(e), Y(f(e))]); cur.e = true; cur = null; } px = x; }
  return R.filter(r => r.P.length > 1);
}
const curveS = (X, Y, win, f, o) => { o = o || {}; const c = o.c || FCOL.p, sw = o.sw || 3; return runsG(X, Y, win, f).map(r => { const P = r.P, k = Math.min(4, P.length - 1); return `<polyline points="${P.map(p => `${f1q(p[0])},${f1q(p[1])}`).join(" ")}" fill="none" stroke="${c}" stroke-width="${sw}" stroke-linejoin="round" stroke-linecap="${o.dash ? "butt" : "round"}"${o.dash ? ` stroke-dasharray="${o.dash}"` : ""}/>` + (o.go === false ? "" : headQ(P[k], P[0], c, sw * 3.2) + headQ(P[P.length - 1 - k], P[P.length - 1], c, sw * 3.2)); }).join(""); };
const layS = (g, win, z) => z.f ? curveS(g.X, g.Y, win, z.f, z) : z.dots ? z.dots.map((p, i) => `<circle cx="${f1q(g.X(p[0]))}" cy="${f1q(g.Y(p[1]))}" r="${z.r || 5}" fill="${z.c || FCOL.p}" stroke="#fff" stroke-width="1.6"/>` + (z.names && z.names[i] ? nameS(g, p, z.names[i], z.c, z.off && z.off[i]) : "")).join("") : z.raw ? z.raw(g) : "";
const nameS = (g, p, t, c, d) => `<text x="${f1q(g.X(p[0]) + (d ? d[0] : 9))}" y="${f1q(g.Y(p[1]) + (d ? d[1] : -8))}" font-size="${g.f + 3}" class="halo" text-anchor="${d && d[0] < 0 ? "end" : d && d[0] === 0 ? "middle" : "start"}" fill="${c || PLN.ink}">${t}</text>`;
const gridF = (plane, layers, inner) => { const g = planeGeo(plane); return planeSVG(plane, (layers || []).map(z => layS(g, plane.win, z)).join("") + (inner || "")); };
/* a grid for a polynomial: whole numbers along, a step up the side that suits the heights */
function plP(cs, o){
  o = o || {}; const L = cs.map(c => Array.isArray(c) ? c : [c]), Z = L.flatMap(realZ), T = L.flatMap(turnsP), xs = Z.concat(T.map(t => t[0]), [0], o.xs || []), x0 = Math.floor(Math.min(...xs) - .6), x1 = Math.ceil(Math.max(...xs) + .6), ys = T.map(t => t[1]).concat(L.map(c => cfAt(c, 0)), [0], o.ys || []); let lo = Math.min(...ys), hi = Math.max(...ys); const h = Math.max(2, hi - lo); lo -= h * .22; hi += h * .22;
  if(o.bal){ const m = Math.max(hi, -lo) * .7; hi = Math.max(hi, m); lo = Math.min(lo, -m); }
  const st = [.5, 1, 2, 5, 10, 20, 50].find(s => (hi - lo) / s <= (o.rows || 11)) || 100, y0 = Math.floor(lo / st) * st, y1 = Math.ceil(hi / st) * st, nx = x1 - x0, ny = Math.round((y1 - y0) / st);
  return { win:[x0, x1, y0, y1], xg:1, yg:st, sq:Math.min(38, (o.W || 330) / nx), sqy:Math.min(26, (o.H || 236) / ny), fs:12, cross:true };
}
const fnC = c => x => hornP(c, x);
/* a small one to choose from */
const miniG = (cs, o) => { o = o || {}; const L = cs.map(c => Array.isArray(c[0]) ? { c:c[0], col:c[1], dash:c[2] } : { c }), W = o.win || winP(L[0].c, { also:L.slice(1).map(z => z.c), r:.26, sym:!!o.sym }); return miniP({ win:W, L:L.map(z => ({ f:fnC(z.c), c:z.col || FCOL.p, dash:z.dash })), dots:o.dots || [] }); };
const GOPT = (svg, name) => ({ svg, name });

/* ---------- the lines of a form ---------- */
/* a choice in a form, the right one first: [words, why not] */
const rowPick = (lab, list, keep) => { const L = list.filter(Boolean).map((z, i) => ["abcdef"[i], z[0], z[1]]); return { lab, opts:(keep ? L.slice().sort((a, b) => keep.indexOf(a[0]) - keep.indexOf(b[0])) : shuffle(L)).map(z => [z[0], z[1]]), ans:"a", whys:Object.fromEntries(L.map(z => [z[0], z[2] || null])) }; };
/* Yes or No, always in that order */
const rowYN = (lab, ok, why, Y, N) => ({ lab, opts:[["y", Y || "Yes"], ["n", N || "No"]], ans:ok ? "y" : "n", whys:{ y:why, n:why } });
const rowNum = (lab, ans, o, r) => Object.assign({ lab, field:F(ans, Object.assign({ al:plainT(lab), neg:true }, o || {})) }, r || {});
/* crosses, touches or bends, as pictures: always in that order */
const KOPT = [[1, "crosses"], [2, "touches"], [3, "bends"]].map(z => [String(z[0]), GOPT(kindI(z[0], "", 1), z[1])]);
const rowKind = (lab, m, D) => ({ lab, opts:KOPT, ans:String(m), whys:Object.fromEntries([1, 2, 3].filter(j => j !== m).map(j => [String(j), whyKind(D, m, j)])) });
const timesN = n => n === 1 ? "once" : n === 2 ? "twice" : `${wordN(n)} times`;
const whyKind = (D, m, j) => { const t = `${D} is there ${timesN(m)}`; return j === 1 && m === 3 ? `It does cross, but ${t}. So it flattens on the way through.` : m === 1 ? `${t}, so one factor changes sign. It crosses.` : m === 2 ? `${t}, so two factors change sign together. It touches and turns back.` : `${t}, so it bends as it crosses.`; };
const tabQ = (hx, xs, hy, ys) => `<table class="tq"><tr><th>${hx}</th>${xs.map(x => `<td>${typeof x === "number" ? nu(x) : x}</td>`).join("")}</tr><tr><th>${hy}</th>${ys.map(y => `<td>${typeof y === "number" ? nu(y) : y}</td>`).join("")}</tr></table>`;
const SAYS = (who, h) => `${who} says: “${h}”`;
/* the first of a list that is different from the ones before it: choices that say the same thing are the same choice */
const optsD = (L, n) => { const seen = new Set(), out = []; L.filter(Boolean).forEach(z => { const k = plainT(typeof z[0] === "string" ? z[0] : z[0].svg); if(seen.has(k) || out.length >= (n || 4)) return; seen.add(k); out.push(z); }); return { opts:out.map(z => z[0]), whys:out.map(z => z[1] || null) }; };
/* the same for polynomials: compared by what they are worth */
const optsP = (L, n) => { const seen = [], out = []; L.filter(Boolean).forEach(z => { if(seen.some(c => sameP(c, z[0])) || out.length >= (n || 4)) return; seen.push(z[0]); out.push([z[2] || polH(z[0]), z[1]]); }); return { opts:out.map(z => z[0]), whys:out.map(z => z[1] || null) }; };
/* slips for a typed polynomial: never the right answer, never twice */
const slipP = (want, L) => { const seen = [want]; return L.filter(Boolean).filter(([c]) => { if(!c || seen.some(d => sameP(c, d))) return false; seen.push(c); return true; }); };
/* the tools' boards */
const ANQ = (mq, o) => Object.assign({ eng:"an", mq }, o), WLQ = (mq, o) => Object.assign({ eng:"wl", mq }, o), CBQ = (mq, o) => Object.assign({ eng:"cb", mq }, o);
/* =====================================================================
   FIVE MORE KINDS OF ANSWER
     poly   a polynomial to type: a term, multiplied out, or as a product.
            Marked by what it is worth; the form it was asked for is a nudge
     list   zeroes or solutions, typed as a list: −2, 1, 3
     grid   an area grid to fill in: multiply (the cells and the answer), or
            divide (the top, the cells and what is left over). From Medium
            the same division can be set out as long division instead
     strip  a row of signs under the factors: + or − in each part
     sk     a sketch, by choosing: the zeroes, how it meets the axis at each,
            and the two ends. Three marks, a mark for each
   ===================================================================== */
const KEYW = { "x":["x", `<i class="lv">x</i>`], "²":["squared", `<i class="lv">x</i>²`, "x²"], "³":["cubed", `<i class="lv">x</i>³`, "x³"], "⁴":["to the power of 4", `<i class="lv">x</i>⁴`, "x⁴"], "^2":["bracket squared", "( )²", "²"], "^3":["bracket cubed", "( )³", "³"], "−":["minus", "−"], "+":["plus", "+"], "(":["open bracket", "("], ")":["close bracket", ")"], "√":["square root", `<span class="rtK">√</span>`], ",":["comma", ","], "½":["a half", "½"] };
const keysHTML = s => s.keys.length ? `<div class="eqKeys"><span class="ekB">${s.keys.map(k => `<button type="button" class="ek" data-ek="${esc(KEYW[k][2] || k)}" aria-label="${KEYW[k][0]}" title="${KEYW[k][0]}"><span>${KEYW[k][1]}</span></button>`).join("")}</span><span class="ekS" id="ekS" aria-live="polite">${saysHTML(s)}</span></div>` : "";
/* ^2 becomes ², a keyboard's hyphen becomes a minus */
const tidyT = t => t.replace(/\^([2-6])(?!\d)/g, (m, d) => "⁰¹²³⁴⁵⁶"[d]).replace(/sqrt/gi, "√").replace(/-/g, "−");
function bindKeys(s){
  const card = $("qCard");
  card.querySelectorAll("[data-ek]").forEach(b => { b.addEventListener("mousedown", e => e.preventDefault()); b.addEventListener("click", () => {
    const inp = lastInput && card.contains(lastInput) && !lastInput.readOnly ? lastInput : card.querySelector("input[data-v]:not([readonly])"); if(!inp) return; const k = b.dataset.ek, v = inp.value, a = inp.selectionStart == null ? v.length : inp.selectionStart, z = inp.selectionEnd == null ? a : inp.selectionEnd;
    inp.value = v.slice(0, a) + k + v.slice(z); inp.focus({ preventScroll:true }); try{ inp.setSelectionRange(a + k.length, a + k.length); } catch(e){} tidyIn(inp, s); inp.classList.remove("right", "wrong"); }); });
}
function tidyIn(inp, s){ const v = inp.value, p = inp.selectionStart, n = tidyT(v); if(n !== v){ const c = tidyT(v.slice(0, p)).length; inp.value = n; try{ inp.setSelectionRange(c, c); } catch(e){} } s.vals[+inp.dataset.v] = inp.value; const e = $("ekS"); if(e) e.innerHTML = saysHTML(s); }

/* ---------- a polynomial to type ---------- */
/* want: its coefficients · form: "exp" multiplied out · "fac" as a product · "term" one term · "any" · slips [[coefficients, message]] · chk(r): a polynomial of the student's own (true, a message or { nudge }) */
const POLYQ = (o, want, spec) => itemOf(o, stepOf(o.cat, "poly", Object.assign({ want, form:"exp", slips:[], vals:[""], why:o.why, lab:"", keys:keysFor(want, spec) }, spec || {})));
const keysFor = (want, z) => { const f = z && z.form, d = want ? degP(want) : 3; return f === "fac" ? ["x", "(", ")", "−", "^2"].concat(d > 2 ? ["^3"] : []) : ["²"].concat(d > 2 ? ["³"] : [], d > 3 ? ["⁴"] : [], ["−"]); };
const PLIKE = `Type a polynomial, like ${NW("x² − 3x + 2")}.`;
function readPolyQ(raw){
  let t = String(raw == null ? "" : raw).trim(); if(!t) return { err:PARSE_MSG.empty }; t = t.replace(/^\s*(?:[PQDRSV]\s*\(\s*x\s*\)|y|[PQDR])\s*=\s*/i, "").trim(); if(!t) return { err:PLIKE }; if(/=/.test(t)) return { err:"Leave out the equals sign." };
  let a; try{ a = GRM.parseExpr(GRM.lex(GRM.norm(t))); } catch(e){ return { err:e && e.message ? e.message : PLIKE }; }
  if([...GRM.letters(a)].some(l => l !== "x")) return { err:`Use only ${X_} and numbers.` }; const c = polyOf(a); if(!c) return { err:`That isn’t a polynomial. ${PLIKE}` }; return { a, c:trimP(c), h:exH(fixPi(a)) };
}
/* what was typed, a term at a time or a factor at a time */
const isExpd = a => { const L = sumOf(a, 1, []).map(z => polyOf(z[1])), n = L.map(p => p ? terms(p).map(t => t[1]) : [0, 0]); if(n.some(z => z.length > 1)) return false; const f = n.flat(); return new Set(f).size === f.length; };
function facsOf(a){ switch(a[0]){ case "()": return facsOf(a[1]); case "neg": return [[-1]].concat(facsOf(a[1])); case "*": return facsOf(a[1]).concat(facsOf(a[2])); case "^": { const n = numOf(a[2]), f = facsOf(a[1]); return Array(Math.max(1, Math.round(n || 1))).fill(f).flat(); } } return [trimP(polyOf(a))]; }
const markPolyF = (s, raw) => {
  if(empty(raw)) return { invalid:PARSE_MSG.empty }; const r = readPolyQ(raw); if(r.err) return { invalid:r.err };
  if(s.chk){ const c = s.chk(r); return c === true ? { ok:true } : c && c.nudge ? { nudge:c.nudge } : { ok:false, why:c || "" }; }
  if(sameP(r.c, s.want)){
    if(s.form === "exp" && !isExpd(r.a)) return { nudge:"That is equal to it. Now multiply it out and collect the like terms." };
    if(s.form === "term" && !isExpd(r.a)) return { nudge:"That is equal to it. Now write it as one term." };
    if(s.form === "fac"){ const f = facsOf(r.a).filter(c => degP(c) > 0); if(f.length < 2) return { nudge:"That is equal to it, but it isn’t a product yet." }; const b = f.find(c => degP(c) > 1 && ratZ(c).length); if(b) return { nudge:`That is equal to it. But ${brS(b)} can be factorised again.` }; }
    return { ok:true };
  }
  const sl = (s.slips || []).find(([c]) => sameP(c, r.c)); if(sl) return { ok:false, why:sl[1] };
  if(s.form !== "term" && sameP(r.c, s.want.map(v => -v))) return { ok:false, why:"Every sign is the opposite of what it should be." };
  if(s.form === "exp" && degP(s.want) > 0){ const D = powsOf(Math.max(degP(s.want), degP(r.c))).filter(n => Math.abs(cfAt(s.want, n) - cfAt(r.c, n)) > 1e-6); if(D.length === 1) return { ok:false, why:`Only one part is wrong: look at the ${D[0] ? EQ0(powH(D[0])) : "constant"} term again.` }; }
  return { ok:false };
};
function markPoly(it, s){ const r = markPolyF(s, s.vals[0]); if(r.invalid || r.nudge) return r; return r.ok ? { ok:true, marks:[true] } : { ok:false, marks:[false], fix:`${r.why ? r.why + " " : ""}${s.why()}` }; }

/* ---------- a list of numbers ---------- */
const LISTQ = (o, want, spec) => itemOf(o, stepOf(o.cat, "list", Object.assign({ want:uniqN(want), slips:[], vals:[""], why:o.why, lab:"", keys:["−", ","], one:"zero", many:"zeroes" }, spec || {})));
function readList(raw){
  let t = String(raw == null ? "" : raw).trim(); if(!t) return { err:PARSE_MSG.empty }; t = t.replace(/[–—-]/g, "−").replace(/\b(?:x|zeroes|zeros|roots)\s*=?\s*(?=[−±\d½⅓⅔¼¾√(.])/gi, " ").replace(/\s*(?:,|;|\band\b|\bor\b|&)\s*/gi, ",").replace(/,+/g, ",").replace(/^,|,$/g, ""); const L = [];
  for(const p0 of t.split(",")){ const p = p0.trim(); if(!p) continue; for(const q of /±/.test(p) ? [p.replace("±", "+").replace(/^\+/, ""), p.replace("±", "−")] : [p]){ const n = readNum(q); let v = n.err ? null : n.x; if(v == null){ if(/\d\s+[−]?\d/.test(q)) return { err:`Put a comma between them, like ${NW("−2, 1, 3")}.` }; try{ const a = GRM.parseExpr(GRM.lex(GRM.norm(q))); if([...GRM.letters(a)].length) return { err:"Type only numbers." }; v = numOf(a); } catch(e){ v = null; } } if(v == null || !isFinite(v)) return { err:`Type the numbers with commas between them, like ${NW("−2, 1, 3")}.` }; L.push(v); } }
  return L.length ? { L:uniqN(L) } : { err:PARSE_MSG.empty };
}
const sameL = (a, b) => a.length === b.length && a.every((v, i) => Math.abs(v - b[i]) < 1e-6);
function markList(it, s){
  if(empty(s.vals[0])) return { invalid:PARSE_MSG.empty }; const r = readList(s.vals[0]); if(r.err) return { invalid:r.err }; if(sameL(r.L, s.want)) return { ok:true, marks:[true] };
  if(r.L.length === s.want.length && r.L.every((v, i) => Math.abs(v - s.want[i]) < .006)) return { nudge:"One of them has been rounded. Give it exactly, as a fraction or with a √." };
  const sl = s.slips.find(([L]) => sameL(uniqN(L), r.L)); let msg = sl ? sl[1] : "";
  if(!msg){ const ex = r.L.filter(v => !s.want.some(w => Math.abs(v - w) < 1e-6)), ms = s.want.filter(w => !r.L.some(v => Math.abs(v - w) < 1e-6)); msg = !ex.length ? `${r.L.length === 1 ? "That one is" : "Those are"} right, but there ${ms.length === 1 ? "is one more" : `are ${wordN(ms.length)} more`}.` : ex.length === 1 && s.at ? s.at(ex[0]) : ""; }
  return { ok:false, marks:[false], fix:`${msg}${msg ? " " : ""}${s.why()}` };
}

/* what the box says back */
const saysHTML = s => { if(s.t === "list"){ if(empty(s.vals[0])) return ""; const r = readList(s.vals[0]); return r.err ? "" : `Reads as ${EQ0(r.L.map(v => Math.abs(v * 12 - Math.round(v * 12)) < 1e-9 ? nu(v) : `${v < 0 ? MINUS : ""}${Math.abs(v).toFixed(2)}…`).join(", "))}`; }
  const i = s.t === "poly" ? 0 : s.fin; if(i == null || empty(s.vals[i])) return ""; const r = readPolyQ(s.vals[i]); return r.err ? "" : `Reads as ${EQ0(r.h)}`; };
const typedHTML = (s, box) => { const lock = isDone(s); return `<div class="eqLine eqnL">${s.lab ? `<span class="ansW">${s.lab}</span>` : ""}${box(0)}</div>` + (lock ? "" : `${keysHTML(s)}<div class="typeHint">${s.hint || (s.t === "list" ? `Put a comma between them, like ${NW("−4, 0, 2")}.` : s.form === "fac" ? `Type a product, like ${NW("(x − 1)(x + 4)")}.` : `Type ${NW("x^2")} for ${NW("x²")}.`)}</div>`); };

/* ---------- a grid to fill in ----------
   fields: { v the coefficient, n the power, k:"cell" | "top" | "left" | "ans" | "prod" | "dif", r, c, given, req, id }. vals: one for each field; a final polynomial to type, if there is one, is the last (s.fin) */
const PFQ = ["#fef3c7", "#dbeafe", "#ede9fe", "#ccfbf1", "#e0f2fe", "#f1f5f9"], PCQ = ["#b45309", "#1d4ed8", "#6d28d9", "#0f766e", "#0369a1", "#334155"];
const stepGrid = (o, z) => { const s = stepOf(o.cat, "grid", Object.assign({ why:o.why }, z)); s.vals = s.fields.map(() => "").concat(s.final ? [""] : []); s.fin = s.final ? s.fields.length : null; return s; };
/* multiply: A down the side, B along the top. o.ans "co": how many of each power · "type": the answer is typed */
function MULQ(o, A, B, spec){
  const a = terms(A), b = terms(B), C = mulP(A, B), fields = []; a.forEach(([u, m], r) => b.forEach(([w, n], c) => fields.push({ v:u * w, n:m + n, k:"cell", r, c, req:true }))); const co = spec.ans === "co"; if(co) terms(C.map((v, i) => v || (i <= degP(C) ? 1e-12 : 0))).length; if(co) powsOf(degP(C)).forEach(n => fields.push({ v:cfAt(C, n), n, k:"ans", req:true }));
  const it = itemOf(o, stepGrid(o, { kind:"mul", A:a, B:b, C, term:!!spec.term, fields, final:co ? null : { want:C, form:"exp", slips:spec.slips || [] }, keys:co && !spec.term ? [] : ["²", "³"].concat(degP(C) > 3 ? ["⁴"] : [], ["−"]) })); return it;
}
/* divide P by D. o.work: the cells have to be filled in; if not, they are there to work in, and the top and what is left over are marked. o.give: the first column is there already */
function DIVQ(o, P, D, spec){
  const V = divP(P, D), d = degP(P), L = D[1], b = cfAt(D, 0), Q = V.rounds.map(z => [z.t, z.n]), fields = [], rq = !!spec.work, r = cfAt(V.r, 0);
  Q.forEach(([t, n], c) => fields.push({ v:t, n, k:"top", c, req:true, given:!!(spec.give && !c) }));
  Q.forEach(([t, n], c) => { fields.push({ v:L * t, n:n + 1, k:"cell", r:0, c, req:rq, given:!!(spec.give && !c) }); fields.push({ v:b * t, n, k:"cell", r:1, c, req:rq, given:!!(spec.give && !c) }); });
  fields.push({ v:r, n:0, k:"left", req:true });
  if(!rq) V.rounds.forEach((z, i) => { fields.push({ v:L * z.t, n:z.n + 1, k:"prod", r:i, c:0 }, { v:b * z.t, n:z.n, k:"prod", r:i, c:1 }); if(z.n) fields.push({ v:cfAt(z.left, z.n), n:z.n, k:"dif", r:i }); });
  const s = stepGrid(o, { kind:"div", P, D, V, d, fields, choose:!rq, keys:[] }); fields.forEach((f, i) => { if(f.given) s.vals[i] = nu(f.v); }); return itemOf(o, s);
}
let DIVLAY = "grid";                                                             // the way of setting it out that was chosen last
const powL = n => n ? `<span class="gP">${powH(n)}</span>` : "";
function gBox(s, i){
  const f = s.fields[i], done = isDone(s), m = f.given ? " given" : s.marks && s.marks[i] != null ? s.marks[i] ? " right" : " wrong" : "", v = s.vals[i] == null ? "" : esc(s.vals[i]);
  if(done && !f.req && empty(s.vals[i])) return `<span class="gB show">${terH(f.v, f.n)}</span>`;
  if(done && s.marks && s.marks[i] === false || done && s.skipped) return `<span class="gB show fixd">${terH(f.v, f.n)}</span>`;
  const nm = { top:"On top", cell:`Row ${f.r + 1}, column ${f.c + 1}`, left:"Left over", ans:"Answer", prod:"Take away", dif:"Still to make" }[f.k] + (s.term ? "" : f.n ? `: how many ${plainT(powH(f.n)).replace(/(\d)$/, " to the power of $1")}` : ": how many ones");
  return `<span class="gB${s.term && f.k === "cell" ? " tm" : ""}${f.req ? "" : " opt"}"><input class="cell gI${m}" data-v="${i}" inputmode="text" autocomplete="off" autocorrect="off" autocapitalize="none" spellcheck="false" value="${v}"${done || f.given ? " readonly" : ""} aria-label="${esc(nm)}">${s.term && f.k === "cell" ? "" : powL(f.n)}</span>`;
}
const gIdx = (s, k, r, c) => s.fields.findIndex(f => f.k === k && (r == null || f.r === r) && (c == null || f.c === c));
const cellTD = (s, i, n) => `<td class="gC" style="--gf:${PFQ[Math.min(n, 5)]};--gc:${PCQ[Math.min(n, 5)]}">${gBox(s, i)}</td>`;
function gridTable(s){
  if(s.kind === "mul") return `<table class="gT"><tr><td class="gS"></td>${s.B.map(([v, n]) => `<td class="gH">${terH(v, n)}</td>`).join("")}</tr>${s.A.map(([v, n], r) => `<tr><td class="gS">${terH(v, n)}</td>${s.B.map((z, c) => { const i = gIdx(s, "cell", r, c); return cellTD(s, i, s.fields[i].n); }).join("")}</tr>`).join("")}</table>`;
  const Q = s.V.rounds, w = Q.length; return `<table class="gT dv"><tr><td class="gS"></td>${Q.map((z, c) => `<td class="gH">${gBox(s, gIdx(s, "top", null, c))}</td>`).join("")}<td></td></tr>${[0, 1].map(r => `<tr><td class="gS">${r ? terH(cfAt(s.D, 0), 0) : terH(s.D[1], 1)}</td>${Q.map((z, c) => cellTD(s, gIdx(s, "cell", r, c), z.n + 1 - r)).join("")}${r ? `<td class="gL"><span class="gLt">left over</span>${gBox(s, gIdx(s, "left"))}</td>` : "<td></td>"}</tr>`).join("")}</table>`;
}
/* long division: the same boxes on top and for what is left over, with lines to work in between */
function longTable(s){
  const d = s.d, C = powsOf(d), Q = s.V.rounds, P = s.P, sg = (v, n, lead) => `${lead ? v < 0 ? MINUS : "" : v < 0 ? `${MINUS} ` : "+ "}${v ? terB(v, n, 1) : n ? `0${powH(n)}` : "0"}`, em = (c, k) => `<td class="${k || ""}"></td>`.repeat(c);
  let h = `<tr>${em(1)}${C.map(n => { const c = Q.findIndex(z => z.n === n); return c < 0 ? em(1) : `<td>${gBox(s, gIdx(s, "top", null, c))}</td>`; }).join("")}</tr>`;
  h += `<tr class="lP"><td class="lD">${polH(s.D)}</td>${C.map(n => `<td class="lT" style="color:${PCQ[Math.min(n, 5)]}">${EQ0(sg(cfAt(P, n), n, n === d))}</td>`).join("")}</tr>`;
  Q.forEach((z, i) => { const ip = [gIdx(s, "prod", i, 0), gIdx(s, "prod", i, 1)], last = z.n === 0;
    h += `<tr class="lM"><td class="lS">${MINUS}</td>${C.map(n => n === z.n + 1 ? `<td class="ul">${gBox(s, ip[0])}</td>` : n === z.n ? `<td class="ul">${gBox(s, ip[1])}</td>` : em(1)).join("")}</tr>`;
    h += `<tr>${em(1)}${C.map(n => n === z.n ? `<td>${gBox(s, last ? gIdx(s, "left") : gIdx(s, "dif", i))}</td>` : !last && n === z.n - 1 ? `<td class="lT" style="color:${PCQ[Math.min(n, 5)]}">${EQ0(sg(cfAt(P, n), n))}</td>` : em(1)).join("")}</tr>`; });
  return `<table class="ldQ">${h}</table>`;
}
function gridHTML(it, s){
  const done = isDone(s), long = s.choose && DIVLAY === "long", ans = s.fields.map((f, i) => f.k === "ans" ? i : -1).filter(i => i >= 0); let h = "";
  if(s.choose) h += `<div class="layR" role="group" aria-label="Set it out as">${[["grid", "Grid"], ["long", "Long division"]].map(([k, w]) => `<button type="button" class="cfB${DIVLAY === k ? " on" : ""}" data-lay="${k}" aria-pressed="${DIVLAY === k}">${w}</button>`).join("")}</div>`;
  if(s.kind === "div" && !long) h += `<div class="gPl"><span>${P_()}</span>${powsOf(s.d).map(n => `<span class="gPc" style="--gf:${PFQ[Math.min(n, 5)]};--gc:${PCQ[Math.min(n, 5)]}">${cfAt(s.P, n) ? terH(cfAt(s.P, n), n) : EQ0(n ? `0${powH(n)}` : "0")}</span>`).join("")}</div>`;
  h += long ? longTable(s) : gridTable(s);
  if(ans.length) h += `<div class="gA"><span class="gE">=</span>${ans.map((i, j) => `${j ? '<span class="gE">+</span>' : ""}${gBox(s, i)}`).join("")}</div>`;
  if(s.fin != null){ const m = s.marks && s.marks[s.fin] != null ? s.marks[s.fin] ? " right" : " wrong" : ""; h += done && (s.skipped || s.marks && s.marks[s.fin] === false) ? `<div class="gA"><span class="gE">=</span><span class="gB show fixd">${polH(s.final.want)}</span></div>` : `<div class="eqLine eqnL gFin"><span class="ansW">=</span><input class="cell ans eqnI${m}" data-v="${s.fin}" inputmode="text" autocapitalize="none" autocomplete="off" autocorrect="off" spellcheck="false" value="${esc(s.vals[s.fin] || "")}"${done ? " readonly" : ""} aria-label="The answer, with like terms collected"></div>`; }
  if(!done) h += `${s.term || s.fin != null ? keysHTML(s) : ""}<div class="typeHint">${s.choose ? "Only the top line and what is left over are marked. The other boxes are there to help." : s.term ? "Type a whole term in each box. Then collect the like terms." : `Type how many, like 3, ${MINUS}2, 1 or 0.`}</div>`;
  return `<div class="gQ${long ? " long" : ""}">${h}</div>`;
}
function bindGrid(s){
  const card = $("qCard"); card.querySelectorAll("[data-lay]").forEach(b => b.addEventListener("click", () => { DIVLAY = b.dataset.lay; paint(); const n = card.querySelector(`[data-lay="${DIVLAY}"]`); if(n) n.focus({ preventScroll:true }); }));
  if(!isDone(s) && s.keys.length) bindKeys(s);
}
const gWhy = (s, f) => {
  if(s.kind === "mul"){ if(f.k === "cell"){ const [a, m] = s.A[f.r], [b, n] = s.B[f.c]; return `${EQ0(`${nTm(a, m)} × ${nTm(b, n)} = ${terH(f.v, f.n)}`)}.`; } return `Add the ${f.n ? EQ0(powH(f.n)) : "constant"} pieces again: ${f.n === 0 || s.fields.filter(z => z.k === "cell" && z.n === f.n).length < 2 ? "there is only one" : EQ0(s.fields.filter(z => z.k === "cell" && z.n === f.n).map((z, i) => signHO(z.v, !i) + terB(z.v, z.n, 1)).join("") + ` = ${terH(f.v, f.n)}`)}.`; }
  const z = s.V.rounds[f.k === "prod" || f.k === "dif" ? f.r : f.c], L = s.D[1], b = cfAt(s.D, 0), nd = z ? cfAt(z.was, z.n + 1) : 0;
  if(f.k === "top") return nd ? `The piece that is needed is ${terH(nd, z.n + 1)}, and ${EQ0(`${nTm(L, 1)} × ${nTm(f.v, f.n)} = ${terH(nd, z.n + 1)}`)}.` : `There is no ${EQ0(powH(z.n + 1))} left to make, so the number on top is 0.`;
  if(f.k === "cell" || f.k === "prod"){ const row = f.k === "cell" ? f.r : f.c; return `${EQ0(`${row ? nP(b) : nTm(L, 1)} × ${nTm(z.t, z.n)} = ${terH(f.v, f.n)}`)}.`; }
  if(f.k === "dif") return `Take away what is made already: ${EQ0(`${terH(cfAt(z.was, z.n), z.n)} ${MINUS} ${nTm(b * z.t, z.n)} = ${terH(f.v, f.n)}`)}.`;
  const lr = s.V.rounds[s.V.rounds.length - 1]; return `The ones that are needed, take away the ones in the grid: ${EQ0(`${nu(cfAt(lr.was, 0))} ${MINUS} ${nP(b * lr.t)} = ${nu(f.v)}`)}.`;
};
const nTm = (v, n) => v < 0 ? `(${terH(v, n)})` : terH(v, n);
function markGrid(it, s){
  const marks = s.vals.map(() => null); let bad = -1, inv = "", nud = "", miss = false;
  s.fields.forEach((f, i) => { if(f.given) return; const raw = s.vals[i]; if(empty(raw)){ if(f.req) miss = true; return; }
    if(s.term && f.k === "cell"){ const r = readPolyQ(raw); if(r.err){ inv = inv || r.err; return; } marks[i] = sameP(r.c, trimP([...Array(f.n).fill(0), f.v])); }
    else { let r = readNum(raw); if(r.err){ const p = readPolyQ(raw), T = p.c && terms(p.c); if(p.c && T.length <= 1 && f.n && (T.length ? T[0][1] === f.n : 1)) r = { x:T.length ? T[0][0] : 0 }; } if(r.err){ inv = inv || `Type how many, like 3, ${MINUS}2 or 0.`; return; } marks[i] = Math.abs(r.x - f.v) < 1e-6; }
    if(!marks[i] && (bad < 0 || f.req && !s.fields[bad].req)) bad = i; });
  if(inv) return { invalid:inv };
  let fm = null; if(s.fin != null){ if(empty(s.vals[s.fin])) miss = true; else { fm = markPolyF(s.final, s.vals[s.fin]); if(fm.invalid) return { invalid:fm.invalid }; if(fm.nudge) nud = fm.nudge; marks[s.fin] = !!(fm.ok || fm.nudge); } }
  if(miss) return { invalid:s.choose ? "Fill in the top line and what is left over first." : PARSE_MSG.vals };
  const ok = s.fields.every((f, i) => !f.req || f.given || marks[i]) && (s.fin == null || marks[s.fin]); if(ok && nud) return { nudge:nud }; if(ok) return { ok, marks };
  /* the first one that is wrong explains the ones after it */
  const f = bad >= 0 ? s.fields[bad] : null, w = f && (f.req || !s.choose) ? gWhy(s, f) : f ? `Look at your working. ${gWhy(s, f)}` : fm && fm.why ? fm.why : "The pieces are right. Now collect the like terms again.";
  return { ok:false, marks, fix:`${w} ${s.why()}` };
}

/* ---------- a row of signs ---------- */
/* F: in factored form · rows: which rows the student fills in ("all", or only the last one, P(x)) */
function STRIPQ(o, F, rows){
  const SR = signRow(F), n = SR.rows.length, st = {}, ed = rows === "all" ? [...Array(n + 1).keys()] : [n]; ed.forEach(i => SR.prod.forEach((s, j) => { st[`${i}_${j}`] = 0; }));
  return itemOf(o, stepOf(o.cat, "strip", { F, SR, ed, st, why:o.why }));
}
const sgH = v => v > 0 ? "+" : v < 0 ? MINUS : "";
function stripHTML(it, s){
  const { SR } = s, n = SR.rows.length, N = SR.prod.length, done = isDone(s), last = i => i === n;
  const row = i => { const r = SR.rows[i], S0 = last(i) ? SR.prod : r.s, ed = s.ed.includes(i); return `<div class="stR${last(i) ? " p" : ""}"><span class="stL">${last(i) ? P_() : r.num ? cfT(r.c[0]) : sideH(r.c)}</span>${S0.map((v, j) => { const k = `${i}_${j}`, w = ed ? done ? v : s.st[k] : v, m = ed && s.marks ? s.marks[k] ? " right" : " wrong" : ""; return ed ? `<button type="button" class="stB ${w > 0 ? "sPos" : w < 0 ? "sNeg" : "sNo"}${m}" data-st="${k}"${done ? " disabled" : ""} aria-label="${esc(`${last(i) ? "P of x" : plainT(sideH(r.c || [1]))}, part ${j + 1}: ${w > 0 ? "plus" : w < 0 ? "minus" : "not chosen"}`)}">${sgH(w) || "?"}</button>` : `<span class="stB fix ${v > 0 ? "sPos" : "sNeg"}">${sgH(v)}</span>`; }).join("")}</div>`; };
  return `<div class="stQ" style="--n:${N}">${SR.rows.map((r, i) => row(i)).join("")}${row(n)}<div class="stA" aria-hidden="true"><span></span><div class="stX">${SR.cuts.map((c, j) => `<i style="left:${((j + 1) / N * 100).toFixed(2)}%"></i><b style="left:${((j + 1) / N * 100).toFixed(2)}%">${nu(c)}</b>`).join("")}<em>${X_}</em></div></div>${done ? "" : `<div class="typeHint">Press a box to change it from + to ${MINUS}.</div>`}</div>`;
}
function bindStrip(s){ $("qCard").querySelectorAll("[data-st]").forEach(b => b.addEventListener("click", () => { const k = b.dataset.st, v = s.st[k]; s.st[k] = v > 0 ? -1 : 1; b.className = `stB ${s.st[k] > 0 ? "sPos" : "sNeg"}`; b.textContent = sgH(s.st[k]); b.setAttribute("aria-label", b.getAttribute("aria-label").replace(/: [^:]*$/, `: ${s.st[k] > 0 ? "plus" : "minus"}`)); })); }
function markStrip(it, s){
  const K = Object.keys(s.st); if(K.some(k => !s.st[k])) return { invalid:"Choose + or − for every box first." }; const { SR } = s, n = SR.rows.length, ok = k => { const [i, j] = k.split("_").map(Number); return s.st[k] === (i === n ? SR.prod : SR.rows[i].s)[j]; }, marks = Object.fromEntries(K.map(k => [k, ok(k)])), bad = K.find(k => !marks[k]); if(!bad) return { ok:true, marks };
  const [i, j] = bad.split("_").map(Number), x = SR.X[j], r = SR.rows[i], w = i < n ? r.num ? `The number in front is ${nu(r.c[0])} everywhere.` : `Try a number in that part: at ${xE(x)}, ${sideH(r.c)} is ${nu(valP(r.c, x))}.` : `${j === 0 ? `To the left of ${nu(SR.cuts[0])}` : j === SR.cuts.length ? `To the right of ${nu(SR.cuts[j - 1])}` : `Between ${nu(SR.cuts[j - 1])} and ${nu(SR.cuts[j])}`}, count the negative signs: ${wordN(SR.rows.filter(z => z.s[j] < 0).length)}.`;
  return { ok:false, marks, fix:`${w} ${s.why()}` };
}

/* ---------- a sketch, by choosing ---------- */
/* mq: a question of Cross, Touch, Bend's Sketch it tab. giveZ: the zeroes are there already */
function SKQ(o, mq, spec){
  const R = ENG.cb.derive(mq), st = { z:{}, L:0, R:0 }; spec = spec || {}; if(spec.giveZ) R.zs.forEach(a => { st.z[a] = 0; }); const it = itemOf(o, stepOf(o.cat, "sk", { mq, R, st, giveZ:!!spec.giveZ, why:o.why })); it.worth = spec.giveZ ? 2 : 3; return it;
}
const SKW = 460, SKH = 252, skG = s => { const W = s.R.W, x0 = -Math.ceil(-W.x0 - .3), x1 = -x0, X = x => 16 + (x - x0) / (x1 - x0) * (SKW - 32), Y = y => SKH - 12 - (y - W.y0) / (W.y1 - W.y0) * (SKH - 24); return { x0, x1, X, Y, W, win:[x0, x1, W.y0, W.y1], un:px => x0 + (px - 16) / (SKW - 32) * (x1 - x0) }; };
const skZ = s => sortN(Object.keys(s.st.z).map(Number)), skS = s => ({ z:skZ(s).map(a => [a, s.st.z[a]]), L:s.st.L, R:s.st.R, own:true });
function skSVG(s){
  const g = skG(s), { X, Y } = g, done = isDone(s), y0 = Y(0), R = s.R, S0 = skS(s), f = ENG.cb.skF(S0, R, Object.assign({}, R.W, { x0:g.x0, x1:g.x1 })), hf = s.mq.Z.some(z => !isWh(z[0])), bad = s.first !== null && !s.last; let h = `<rect x="1" y="1" width="${SKW - 2}" height="${SKH - 2}" rx="12" fill="#fff" stroke="#dbe3ee" stroke-width="1.5"/><path d="M8 ${f1q(y0)}H${SKW - 8}M${f1q(X(0))} ${SKH - 8}V8" stroke="${PLN.axis}" stroke-width="1.8" fill="none"/><text x="${SKW - 14}" y="${f1q(y0 - 8)}" font-size="16" font-style="italic" fill="${PLN.axis}">x</text><text x="${f1q(X(0) + 9)}" y="20" font-size="16" font-style="italic" fill="${PLN.axis}">y</text>`;
  if(hf) for(let v = g.x0; v < g.x1; v++) h += `<path d="M${f1q(X(v + .5))} ${f1q(y0 - 3.5)}v7" stroke="${PLN.axis}" stroke-width="1.3"/>`;
  for(let v = g.x0; v <= g.x1; v++){ if(v === g.x0 || v === g.x1) continue; h += `<path d="M${f1q(X(v))} ${f1q(y0 - 5)}v10" stroke="${PLN.axis}" stroke-width="1.6"/>`; if(!(v in s.st.z)) h += `<text x="${f1q(X(v) - (v === 0 ? 10 : 0))}" y="${f1q(y0 + 21)}" font-size="14" text-anchor="middle" fill="${PLN.num}">${nu(v)}</text>`; }
  if(done && !s.last) h += curveS(X, Y, g.win, x => hornP(R.c, x), { c:FCOL.ok, sw:3, dash:"8 6" });
  if(f) h += curveS(X, Y, g.win, f, { c:s.last ? FCOL.ok : bad ? FCOL.bad : FCOL.q, sw:3.6 });
  else S0.z.forEach(([a, m]) => { if(!m) return; const up = 1, w = (X(1) - X(0)) * .34, k = 26, p = m === 1 ? `M${f1q(X(a) - w)} ${f1q(y0 + k)}L${f1q(X(a) + w)} ${f1q(y0 - k)}` : m === 2 ? `M${f1q(X(a) - w)} ${f1q(y0 - k)}Q${f1q(X(a))} ${f1q(y0 + k)} ${f1q(X(a) + w)} ${f1q(y0 - k)}` : `M${f1q(X(a) - w)} ${f1q(y0 + k)}C${f1q(X(a) - w * .3)} ${f1q(y0)} ${f1q(X(a) - w * .2)} ${f1q(y0)} ${f1q(X(a))} ${f1q(y0)}S${f1q(X(a) + w * .3)} ${f1q(y0)} ${f1q(X(a) + w)} ${f1q(y0 - k)}`; h += `<path d="${p}" fill="none" stroke="${FCOL.q}" stroke-width="3" stroke-opacity=".4" stroke-linecap="round"/>`; });
  S0.z.forEach(([a]) => { const c = s.last ? FCOL.ok : bad ? R.zs.some(z => near0(z, a)) ? FCOL.ok : FCOL.bad : FCOL.q, t = nu(a), w = 12 + 9 * t.length; h += `<circle cx="${f1q(X(a))}" cy="${f1q(y0)}" r="7" fill="${c}" stroke="#fff" stroke-width="2.4"/><rect x="${f1q(X(a) - w / 2)}" y="${f1q(y0 + 10)}" width="${w}" height="21" rx="7" fill="${c}"/><text x="${f1q(X(a))}" y="${f1q(y0 + 25.5)}" font-size="14.5" text-anchor="middle" fill="#fff">${t}</text>`; });
  return h;
}
const arrowE = (x, y, d, r, on, bad, ok) => `<circle cx="${x}" cy="${y}" r="15" fill="${ok ? FCOL.ok : bad ? FCOL.bad : on ? FCOL.q : "#fff"}" stroke="${on ? "#fff" : "#94a3b8"}" stroke-width="2"/><path d="M${x - r * 5} ${y + d * 6}L${x + r * 5} ${y - d * 6}M${x + r * 5} ${y - d * 6}l${-r * 7.5} ${-d * -.6}M${x + r * 5} ${y - d * 6}l${r * -.4} ${d * 7.5}" stroke="${on ? "#fff" : "#64748b"}" stroke-width="2.6" stroke-linecap="round" fill="none"/>`;
const skEnds = s => { const done = isDone(s); return [["L", 26], ["R", SKW - 26]].map(([k, x]) => [1, -1].map(d => { const on = s.st[k] === d, bad = done && !s.last && on && s.R.e[k === "L" ? 0 : 1] !== d, y = d > 0 ? 26 : SKH - 26; return `<g class="skE${done ? "" : " go"}" data-en="${k}|${d}"${done ? "" : ` role="button" tabindex="0" aria-pressed="${on}" aria-label="${k === "L" ? "Left" : "Right"}-hand end goes ${d > 0 ? "up" : "down"}"`}>${arrowE(x, y, d, k === "L" ? -1 : 1, on, bad, on && done && !bad)}</g>`; }).join("")).join(""); };
const skTicks = s => { if(isDone(s) || s.giveZ) return ""; const g = skG(s), hf = s.mq.Z.some(z => !isWh(z[0])), st = hf ? .5 : 1; let h = ""; for(let v = g.x0 + 1; v <= g.x1 - 1 + 1e-9; v += st) h += `<rect class="skT" x="${f1q(g.X(v) - Math.min(19, (g.X(st) - g.X(0)) / 2))}" y="${f1q(g.Y(0) - 24)}" width="${f1q(Math.min(38, g.X(st) - g.X(0)))}" height="56" rx="9" fill="transparent" data-z="${v}" role="button" tabindex="0" aria-pressed="${v in s.st.z}" aria-label="A zero at ${nu(v)}"/>`; return h; };
function skRows(s){
  const done = isDone(s), Z = skZ(s), T = new Map(s.R.G); if(!Z.length) return `<div class="skM">Click every zero on the x-axis.</div>`;
  return Z.map(a => { const m = s.st.z[a], t = T.get(a); return `<div class="skR"><b>${nu(a)}</b>${[1, 2, 3].map(j => { const on = m === j, r = done && t === j ? " right" : on && s.marks ? t === j ? " right" : " wrong" : ""; return `<button type="button" class="cfB${on ? " on" : ""}${r}" data-kd="${a}|${j}" aria-pressed="${on}"${done ? " disabled" : ""} aria-label="At ${nu(a)} it ${KINDW[j]}">${kindI(j)}<span>${KINDW[j]}</span></button>`; }).join("")}</div>`; }).join("");
}
const skMsg = s => { const Z = skZ(s); return !Z.length ? "" : Z.some(a => !s.st.z[a]) ? "Now choose what the graph does at each zero." : !s.st.L || !s.st.R ? "Now press an arrow for each end." : s.first !== null ? "" : "This is the graph that your choices make. You can still change anything."; };
function skHTML(it, s){ const done = isDone(s); return `<div class="plotQ skQ${done ? " done" : ""}"><svg class="pcPic plnS skV" id="skV" viewBox="0 0 ${SKW} ${SKH}" role="group" aria-label="The x-axis, with an arrow in each corner"><g id="skG">${skSVG(s)}</g><g id="skT">${skTicks(s)}</g><g id="skE">${skEnds(s)}</g></svg><div class="skB" id="skB">${skRows(s)}</div>${done ? "" : `<div class="plotF"><span id="skM" aria-live="polite">${skMsg(s)}</span><button type="button" class="plotX" id="skX">Start again</button></div>`}</div>`; }
function bindSk(s){
  const svg = $("skV"), redraw = f => { $("skG").innerHTML = skSVG(s); $("skT").innerHTML = skTicks(s); $("skE").innerHTML = skEnds(s); $("skB").innerHTML = skRows(s); $("skM").innerHTML = skMsg(s); bindR(); if(f){ const e = $("qCard").querySelector(f); if(e) e.focus({ preventScroll:true }); } };
  const tz = v => { if(v in s.st.z) delete s.st.z[v]; else s.st.z[v] = 0; redraw(`[data-z="${v}"]`); }, te = z => { const [k, d] = z.split("|"); s.st[k] = s.st[k] === +d ? 0 : +d; redraw(`[data-en="${z}"]`); };
  const bindR = () => $("skB").querySelectorAll("[data-kd]").forEach(b => b.addEventListener("click", () => { const [a, j] = b.dataset.kd.split("|"); s.st.z[a] = +j; redraw(`[data-kd="${a}|${j}"]`); }));
  svg.addEventListener("click", e => { const t = e.target.closest && e.target.closest("[data-z],[data-en]"); if(!t) return; if(t.dataset.z != null) tz(t.dataset.z); else te(t.dataset.en); });
  svg.addEventListener("keydown", e => { if(e.key !== "Enter" && e.key !== " ") return; const t = e.target.closest && e.target.closest("[data-z],[data-en]"); if(!t) return; e.preventDefault(); if(t.dataset.z != null) tz(t.dataset.z); else te(t.dataset.en); });
  $("skX").addEventListener("click", () => { s.st = { z:{}, L:0, R:0 }; if(s.giveZ) s.R.zs.forEach(a => { s.st.z[a] = 0; }); redraw(); }); bindR();
}
/* the zeroes that are right share a line: what is wrong stands out */
function mkGroup(L, S0, R){
  const T = new Map(R.G), good = S0.z.filter(z => T.get(z[0]) === z[1]); if(good.length < 2 || L.length !== R.zs.length + 2) return L;
  const by = [1, 2, 3].map(m => [m, good.filter(z => z[1] === m).map(z => z[0])]).filter(z => z[1].length), line = [true, `It ${kindsAt(by)}.`], out = []; let put = false;
  L.forEach((l, i) => { const a = i && i <= R.zs.length ? R.zs[i - 1] : null; if(a !== null && good.some(z => z[0] === a)){ if(!put){ out.push(line); put = true; } } else out.push(l); }); return out;
}
/* "crosses at 1 and 2, and touches at 3" */
const kindsAt = G => { const by = G.length && Array.isArray(G[0][1]) ? G : [1, 2, 3].map(m => [m, G.filter(z => z[1] === m).map(z => z[0])]).filter(z => z[1].length), P = by.map(([m, a]) => `${KINDW[m]} at ${listAnd(sortN(a).map(nu))}`); return P.length === 2 && by.some(z => z[1].length > 1) ? P.join(", and ") : listAnd(P); };
function markSk(it, s){
  const S0 = skS(s), R = s.R; if(!S0.z.length) return { invalid:"Click every zero on the x-axis first." }; if(S0.z.some(z => !z[1])) return { invalid:"Choose crosses, touches or bends for every zero." }; if(!s.st.L || !s.st.R) return { invalid:`Press an arrow for ${!s.st.L && !s.st.R ? "each end" : s.st.L ? "the right-hand end" : "the left-hand end"}.` };
  if(!ENG.cb.fitR(S0)){ const w = S0.z.map(z => `${z[1] === 3 ? "crosses" : KINDW[z[1]]} at ${nu(z[0])}`), up = ENG.cb.endS_(S0) > 0; return { nudge:`No graph can do all of that. It starts ${s.st.L > 0 ? "above" : "below"} the axis on the left. It ${listAnd(w)}. So it has to finish ${up ? "above" : "below"} it, but your right-hand end goes ${s.st.R > 0 ? "up" : "down"}.` }; }
  const own = S0.z.map(z => z[0]), T = new Map(R.G), zOK = sameL(own, R.zs), kOK = R.zs.every(a => s.st.z[a] === T.get(a)), eOK = s.st.L === R.e[0] && s.st.R === R.e[1], L = ENG.cb.skMark(S0, R), by = (s.giveZ ? [] : [["gr-skz", zOK]]).concat([["gr-skk", kOK], ["gr-ske", eOK]]), ok = by.every(z => z[1]);
  return { ok, marks:{ ok }, by, got:by.filter(z => z[1]).length, fix:ok ? null : `<ul class="mkL">${mkGroup(L, S0, R).map(z => `<li class="${z[0] ? "y" : "n"}"><b>${z[0] ? "✓" : "✗"}</b><span>${z[1]}</span></li>`).join("")}</ul>` };
}
const isTyped = s => s.t === "poly" || s.t === "list", worthOf = L => L.reduce((n, x) => n + (x.worth || 1), 0);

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
   POLYNOMIAL GRAPHS — the factors tell you where the graph is before you
   draw it. Zeroes, signs, crosses touches or bends, both ends, a sketch,
   and which zeroes move.
   ===================================================================== */
const VGR = { fs:"From the factors", one:"One, two, three", end:"Both ends", sk:"The graph", mv:"Which zeroes move?", ot:"Another one" };
const cbLev = l => ({ sweet:"sweet", mild:"mild", medium:"med", spicy:"spicy" }[l]);
const upD = s => s > 0 ? "up" : "down", endsW = e => e[0] === e[1] ? `both ends go ${upD(e[0])}` : `${upD(e[0])} on the left, ${upD(e[1])} on the right`, leadH = F => { const [v, n] = leadF(F); return terH(v, n); };
const eq0 = F => `${facH(F)} ${EQ0("= 0")}`;
/* a polynomial in factored form. pat: how many times each zero is there */
function mkF(pat, o){
  o = o || {}; const n = pat.length, m = o.m || 4; let Z; do { Z = shuffle(rngW(-m, m)).slice(0, n); if(o.half) Z[0] = pick([.5, -.5, 1.5, -1.5]); } while(!o.zero && Z.includes(0) || o.gap && sortN(Z).some((v, i, L) => i && v - L[i - 1] < o.gap) || n > 1 && Z.every(v => v > 0) !== !1 && false || Z.every(v => v < 0) && n > 1 || !o.any && Z.some((v, i) => Z.some((w, j) => j !== i && v === -w)) && Math.random() < .7);
  const F = { k:o.k || 1, Z:Z.map((a, i) => [a, pat[i]]) }; if(o.flip && Z[n - 1]) F.Z[n - 1].push(-1); if(o.q) F.q = 1; return F;
}
const rngW = (a, b) => { const o = []; for(let v = a; v <= b; v++) o.push(v); return o; };
const zsF = F => gather(F).map(z => z[0]), whyZ = F => gather(F).map(([a]) => `${polH(sideAt(a))} is 0 at ${nu(a)}`);
/* ---------- the zeroes ---------- */
function grZero(level){
  const F = level === "sweet" ? mkF([1, 1, 1].slice(0, pick([2, 3])), { zero:Math.random() < .5 }) : mkF(pick([[1, 2], [1, 1, 1], [2, 2]]), { zero:Math.random() < .5, k:pick([1, -1, 2]) }), zs = zsF(F), w = zs.find(v => v);
  return LISTQ(CBQ(CB.atLev(1, level === "sweet" ? "sweet" : "mild"), { cat:"gr-zero", key:"z" + F.Z.length, start:"z1", stop:"last", only:["z1", "z2", "s1", "s2", "s3", "y", "draw"], view:VGR.ot, q:`${defF(F)}. Where does its graph meet the ${X_}-axis?`, why:() => `Each factor is 0 at one number: ${listAnd(whyZ(F))}.${F.k !== 1 ? " The number in front is never 0." : ""}` }), zs, { lab:`${X_} =`, slips:[[zs.map(v => z0(-v)), `Check the signs: ${polH(sideAt(w))} is 0 when ${xE(w)}.`], [zs.filter(v => v), `${X_} is a factor too, so the graph meets the axis at 0.`], F.k !== 1 ? [zs.concat([F.k]), "The number in front is never 0."] : null].filter(Boolean) });
}
/* zeroes or roots? */
function grWord(level){
  const F = mkF([1, 1]), zs = listZ(zsF(F)); return FORMQ({ cat:"gr-word", key:"wd", q:`${defF(F)}. Put the right word in each sentence.`, why:() => "A function has zeroes, and an equation has roots. The numbers are the same." }, [rowPick(`${zs} are the … of the function ${P_()}`, [["zeroes"], ["roots", "An equation has roots. This is a function."], ["factors", `The factors are ${F.Z.map(z => polH(facC(z))).join(" and ")}.`]]), rowPick(`${zs} are the … of the equation ${EQ0(`${PX("P")} = 0`)}`, [["roots"], ["zeroes", "A function has zeroes. This is an equation."], ["factors", `The factors are ${F.Z.map(z => polH(facC(z))).join(" and ")}.`]])]);
}
/* ---------- the signs ---------- */
function grStrip(level){
  const F = level === "sweet" ? mkF([1, 1], { gap:2 }) : level === "mild" ? mkF([1, 1, 1]) : level === "medium" ? pick([() => mkF([1, 1, 1], { k:pick([-1, -2]) }), () => mkF([1, 1, 1], { flip:true }), () => mkF([1, 2], { k:-1 })])() : pick([() => mkF([1, 1, 1], { half:true, flip:Math.random() < .5 }), () => mkF([1, 1, 1, 1], { k:pick([1, -1]) }), () => mkF([1, 2], { flip:true, k:pick([1, -1]) })])(), SR = signRow(F), all = level === "sweet" || level === "mild", mult = F.Z.some(z => z[1] > 1);
  return STRIPQ(CBQ(Object.assign({ tab:1, kind:"fs", l:cbLev(level) }, F), { cat:"gr-strip", key:"st" + F.Z.length + mult, start:"z2", stop:all ? "s1" : "z2", only:["z2", "s1", "s2", "s3", "draw"].filter(k => k !== "s2" || SR.cuts.length > 1), after:mult, view:VGR.fs, q:`${defF(F)}. ${all ? `Fill in the sign of each factor in each part, and then the sign of ${P_()}.` : `Is ${P_()} positive or negative in each part?`}`, why:() => `Multiply the signs in each part: ${SR.prod.map(sgH).join(", ")}. The graph is above the ${X_}-axis where ${P_()} is positive${SR.prod.includes(-1) ? ", and below it where it is negative" : ""}.` }), F, all ? "all" : "P");
}
/* ---------- crosses, touches or bends ---------- */
function grKind(level){
  const F = level === "sweet" ? mkF(shuffle([1, 2])) : level === "mild" ? mkF(shuffle(pick([[1, 3], [2, 1], [3, 2]])), { k:pick([1, -1]) }) : mkF(shuffle([1, 2, 3]), { k:pick([1, -1, 2]), zero:true }), G2 = gather(F), M = level === "medium" ? null : CB.fullQ({ tab:2, l:"med", ...(level === "sweet" ? { Z:[[-2, 1], [1, 2]] } : { k:-1, Z:[[-1, 3], [2, 1]] }) });
  return FORMQ(Object.assign(M ? CBQ(M, { start:"z2", stop:"last", view:VGR.ot }) : {}, { cat:"gr-kind", key:"kd" + F.Z.map(z => z[1]).join(""), q:`${defF(F)}. What does its graph do at each zero?`, why:() => G2.map(([a, m]) => `At ${nu(a)} it ${m === 1 ? "crosses" : m === 2 ? "touches and turns back" : "bends as it crosses"}: ${polH(sideAt(a))} is there ${timesN(m)}.`).join(" ") }), G2.map(([a, m]) => rowKind(`At ${nu(a)}`, m, polH(sideAt(a)))));
}
/* ---------- the two ends ---------- */
const E4Q = [[1, 1], [-1, 1], [-1, -1], [1, -1]];
function grEnds(level){
  const d = level === "sweet" ? pick([2, 3]) : pick([3, 4, 5]), l = level === "sweet" ? pick([1, 1, 2, -1]) : pick([-1, -2, 1, 3]), c = randP(d, -9, 9, { lead:l }).map((v, n, a) => n === 2 && terms(a).length > 5 ? 0 : v), jum = level !== "sweet", h = jum ? jumH(c, terms(c).length > 1 ? jumO2(c) : null) : polH(c), e = endsOf(c), oth = CB.atLev(3, level === "sweet" ? "sweet" : "mild");
  const why = z => (z[0] === z[1]) !== (d % 2 === 0) ? `Degree ${d} is ${d % 2 ? "odd: the ends go opposite ways" : "even: the ends go the same way"}.` : `Put in 100: ${terH(l, d)} is ${l > 0 ? "positive" : "negative"}, so the right-hand end goes ${upD(l)}.`;
  const L = [e].concat(E4Q.filter(z => z[0] !== e[0] || z[1] !== e[1]));
  return MC(CBQ(oth, { cat:"gr-ends", key:"en" + d + Math.sign(l), gph:true, two:true, start:"size", stop:"last", only:["size", "far", "out", "right", "left"], view:VGR.ot, q:`${EQ0(`${PX("P")} = ${h}`)}. What do the two ends of its graph do?`, opts:L.map(z => GOPT(endI(z[0], z[1]), cap(endsW(z)))), whys:L.map((z, i) => i ? why(z) : null), why:() => `The leading term is ${terH(l, d)}. Degree ${d} is ${d % 2 ? "odd, so the ends go opposite ways" : "even, so the ends go the same way"}, and the ${l > 0 ? "positive" : "negative"} number in front sends the right-hand end ${upD(l)}: ${endsW(e)}.` }));
}
const jumO2 = c => { const N = terms(c).map(t => t[1]); let o, i = 0; do o = shuffle(N); while(o[0] === N[0] && i++ < 20); return o; };
/* the leading term from the factors */
function grLead(level){
  const sp = level === "spicy", F = sp ? mkF(shuffle([1, 2, pick([1, 1, 2])]), { half:Math.random() < .5, flip:true, k:pick([1, -1, 2]) }) : mkF(shuffle(pick([[1, 2], [2, 2], [1, 3], [1, 1, 2]])), { k:pick([-1, 2, -3, 3]), zero:true }), [v, n] = leadF(F), want = trimP([...Array(n).fill(0), v]);
  return POLYQ(CBQ(Object.assign({ tab:3, kind:"ends", l:cbLev(level) }, F), { cat:"gr-lead", key:"ld", after:true, start:"lead", stop:"lead", only:["lead", "right", "left"], view:VGR.end, q:`${defF(F)}. What is its leading term?`, why:() => `Take the ${X_} from every bracket, as many times as the bracket is there${F.k !== 1 ? ", and the number in front" : ""}: ${terH(v, n)}. So ${endsW(endsOf(want))}.` }), want, { form:"term", keys:["²", "³", "⁴", "−"], slips:slipP(want, [[want.map(z => -z), "Count the negative signs."], [trimP([...Array(F.Z.length).fill(0), v]), `A bracket with a power gives that many factors of ${X_}.`], Math.abs(v) !== 1 ? [trimP([...Array(n).fill(0), Math.sign(v)]), "The numbers in front are multiplied too."] : null]) });
}
/* ---------- which graph? ---------- */
const winG = F => { const zs = zsF(F), c = cOfF(F); return winP(c, { x:[Math.min(-1, ...zs) - 1.4, Math.max(1, ...zs) + 1.4], r:.32 }); };
const gMin = (F, zs) => miniP({ win:winG(F), L:[{ f:fnC(cOfF(F)), c:FCOL.p }], dots:zs || zsF(F) });
function grPick(level){
  let F, tr = 0; do F = level === "sweet" ? mkF([1, 1, 1]) : level === "mild" ? mkF(shuffle([1, 2]), { k:pick([1, -1]) }) : level === "medium" ? mkF(shuffle(pick([[1, 2], [1, 3], [2, 2]])), { k:pick([1, -1]) }) : mkF(shuffle(pick([[1, 2, 1], [2, 2], [1, 3]])), { k:pick([1, -1]), flip:true }); while(tr++ < 200 && sortN(zsF(F)).some((z, i, L) => i && z - L[i - 1] < 2));   /* zeroes side by side look like one */
  const G2 = gather(F), c = cOfF(F), [v, n] = leadF(F), A = { k:-F.k, Z:F.Z, q:F.q }, B = { k:F.k, Z:F.Z.map(z => [z0(-z[0]), z[1]]) }, mu = G2.map(z => z[1]), sw = new Set(mu).size > 1 ? { k:v > 0 ? 1 : -1, Z:G2.map((z, i) => [z[0], mu[(i + 1) % mu.length]]) } : { k:v > 0 ? 1 : -1, Z:G2.map((z, i) => [z[0], i ? z[1] : z[1] === 2 ? 1 : 2]) };
  const i = G2.findIndex((z, j) => gather(sw)[j][1] !== z[1]), K = { 1:"cross", 2:"touch", 3:"bend as it crosses" }, sym = sameP(cOfF(B), c) || sameP(cOfF(B), cOfF(A));
  const own = level !== "mild"; return MC(CBQ(own ? CB.fullQ(Object.assign({ tab:4, l:cbLev(level) }, F)) : CB.atLev(2, "med"), { cat:"gr-pick", key:"pk" + mu.join(""), gph:true, two:true, after:own, start:own ? "zer" : "z2", stop:"last", view:own ? VGR.sk : VGR.ot, q:`Which graph is ${yF(F)}?`, opts:[GOPT(gMin(F), "Graph"), GOPT(gMin(A), "Graph"), GOPT(gMin(sw), "Graph")].concat(sym ? [] : [GOPT(gMin(B), "Graph")]), whys:[null, `The leading term is ${terH(v, n)}, so the right-hand end goes ${upD(v)}.`, `At ${nu(G2[i][0])} it should ${K[G2[i][1]]}: ${polH(sideAt(G2[i][0]))} is there ${timesN(G2[i][1])}.`, `Check the zeroes: ${polH(sideAt(G2.find(z => z[0])[0]))} is 0 at ${nu(G2.find(z => z[0])[0])}.`], why:() => `It ${kindsAt(G2)}. The leading term is ${terH(v, n)}, so the right-hand end goes ${upD(v)}.` }));
}
/* ---------- from a graph to its equation ---------- */
function grEq(level){
  const sp = level === "spicy"; let F, c, i = 0; do { F = mkF(shuffle(pick(sp ? [[1, 2], [2, 2], [1, 1, 1]] : [[1, 2], [1, 1, 1]])), { m:3, k:pick(sp ? [2, -1, -2, .5, -.5] : [1, -1]) }); c = cOfF(F); i++; } while(i < 200 && (!c[0] || !isWh(c[0]) || Math.abs(c[0]) > 12 || turnsP(c).some(t => Math.abs(t[1]) > 20) || turnsP(c).some(t => Math.abs(t[1]) > 1e-9 && Math.abs(t[1]) < .7))); const F1 = { k:1, Z:gather(F) }, v1 = valP(cOfF(F1), 0), pl = plP([c], { H:200 }), pic = gridF(pl, [{ f:fnC(c) }, { dots:[[0, c[0]]], c:FCOL.q, names:[`(0, ${nu(c[0])})`] }]), G2 = gather(F);
  if(!sp) return MC({ cat:"gr-eq", key:"em", pic, q:`Which equation has this graph?`, ...optsD([[yF(F)], [yF({ k:-F.k, Z:F.Z }), `Put 0 in: that gives ${nu(-c[0])}. The graph meets the ${Y_}-axis at ${nu(c[0])}.`], [yF({ k:F.k, Z:F.Z.map(z => [z0(-z[0]), z[1]]) }), `${polH(sideAt(-F.Z[0][0]))} is 0 at ${nu(-F.Z[0][0])}. Read the zeroes off the axis.`], [yF({ k:F.k, Z:F.Z.map((z, j, L) => [z[0], L.length === 2 ? L[1 - j][1] : j ? z[1] : 2]) }), L2(G2, F)]]), why:() => `It ${kindsAt(G2)}. At 0 the height is ${nu(c[0])}.` });
  return POLYQ({ cat:"gr-eq", key:"et", pic, calc:true, q:`What is the equation of this graph? Its degree is ${degP(c)}. You can leave it as a product.`, why:() => `It ${kindsAt(G2)}, so it is ${EQ0(`${Y_} = ${LV("k")}`)}${facH(F1)}. At 0 the factors make ${nu(v1)}, and the height is ${nu(c[0])}: ${EQ0(`${LV("k")} = ${nu(c[0])} ÷ ${nP(v1)} = ${cfT(F.k)}`)}.` }, c, { form:"any", lab:`${Y_} =`, keys:["x", "(", ")", "−", "^2"].concat(isWh(F.k) ? [] : ["½"]), hint:`Type a product, like ${NW("3(x − 1)(x + 4)²")}.`, slips:slipP(c, [[cOfF(F1), `The factors are right. Now put 0 in: they make ${nu(v1)}, and the height is ${nu(c[0])}. So there is a number in front.`], [cOfF({ k:-F.k, Z:F1.Z }), "The factors are right. Check the sign of the number in front."], [cOfF({ k:F.k, Z:F1.Z.map(z => [z[0], 1]) }), "Look again at how it meets the axis at each zero."], [cOfF({ k:1, Z:F1.Z.map(z => [z[0], 1]) }), "Look again at how it meets the axis at each zero. Then find the number in front."], [cOfF({ k:F.k, Z:F1.Z.map(z => [z0(-z[0]), z[1]]) }), "Check the signs in the brackets."]]) });
}
const L2 = (G2, F) => { const d = G2.find(z => z[1] === 2); return d ? `It touches at ${nu(d[0])}, so ${polH(sideAt(d[0]))} is there twice.` : `It crosses at ${nu(F.Z[0][0])}, so that factor is there only once.`; };
/* ---------- the y-axis ---------- */
function grY(level){
  const F = level === "sweet" ? mkF([1, 1, 1].slice(0, pick([2, 3])), { m:3 }) : mkF(pick([[1, 2], [2, 1], [1, 1, 1]]), { m:4, k:pick([1, -1, 2, -2]) }), c = cOfF(F), y = c[0], cs = F.Z.flatMap(z => Array(z[1]).fill(cfAt(facC(z), 0))), all = (F.k === 1 ? [] : [F.k]).concat(cs);
  let O; do O = mkF([1, 1], { m:3 }); while(!cOfF(O)[0] || cOfF(O)[0] === y);
  return NUMQ(CBQ(Object.assign({ tab:1, kind:"fs", l:cbLev(level) }, O), { cat:"gr-y", key:"y" + F.Z.length, start:"y", stop:"last", only:["y"], view:VGR.ot, q:`${defF(F)}. Where does its graph meet the ${Y_}-axis?`, why:() => `Put 0 in for ${X_}: ${EQ0(`${all.map((v, i) => i ? nP(v) : nu(v)).join(" × ")} = ${nu(y)}`)}.` }), [F2(y, F, cs, c)], `${Y_} = @0@`);
}
const F2 = (y, F0, cs, c) => F(y, { neg:true, slips:slipL(y, [[-y, "Check the sign: count the negative numbers."], [r6(cs.reduce((a, b) => a + b, 0)), "Multiply the numbers. Don’t add them."], F0.k !== 1 ? [r6(y / F0.k), `Don’t forget the number in front.`] : [null, ""], [valP(c, 1), `That is ${PA(1)}. Put in 0.`], [cs.length ? r6(F0.Z.reduce((a, z) => a * cfAt(facC(z), 0), F0.k)) : null, "A bracket with a power is there more than once."], [0, `At the ${Y_}-axis ${X_} is 0. What is the height?`]]) });
/* ---------- the sketch ---------- */
function grSk(level){
  let F, ex = false; if(level === "sweet") F = mkF(shuffle([1, 2]), { m:3 }); else if(level === "mild") F = pick([() => mkF(shuffle([1, 2]), { m:3, k:-1 }), () => mkF([1, 1, 1], { m:3, k:pick([1, -1]) }), () => mkF(shuffle([1, 3]), { m:2, k:pick([1, -1]) })])(); else if(level === "medium"){ F = pick([() => mkF([1, 1, 1], { m:3, zero:true, k:pick([1, -1]) }), () => mkF(shuffle([1, 2]), { m:3, zero:true })])(); ex = true; } else F = pick([() => mkF([1, 1, 1, 1], { m:3, any:true }), () => mkF(shuffle([1, 3]), { m:3, k:-1, flip:Math.random() < .5 }), () => mkF([2, 2], { m:2, k:-1 }), () => mkF(shuffle([1, 1, 2]), { m:3, zero:true, k:pick([1, -1]) }), () => mkF([1, 1, 1], { m:2, half:true })])();
  if(level === "spicy") ex = Math.random() < .35 && F.Z.every(z => z[2] !== -1); const c = cOfF(F); if(c.some(v => Math.abs(v) > 40)) return null; const [v, n] = leadF(F), G2 = gather(F), fz = ex ? (cfAt(c, 0) ? `${EQ0(`${PX("P", nu(G2.find(z => isWh(z[0]))[0]))} = 0`)}, so ${polH(sideAt(G2.find(z => isWh(z[0]))[0]))} is a factor.` : `${X_} is a factor of every term.`) : "";
  const mq = CB.fullQ(Object.assign({ tab:4, l:cbLev(level) }, F, ex ? { ex:1 } : {})), give = level === "sweet";
  return SKQ({ cat:"gr-sk", key:"sk" + G2.map(z => z[1]).join("") + ex, calc:ex, q:ex ? `Sketch the graph of<br>${defP(c)}.<br>${fz.charAt(0).toUpperCase() + fz.slice(1)}` : `Sketch the graph of<br>${defF(F)}.${give ? "<br>Its zeroes are marked for you." : ""}`, why:() => `${ex ? `${defF(F)}. ` : ""}It ${kindsAt(G2)}. The leading term is ${terH(v, n)}: ${endsW(endsOf(c))}.` }, mq, { giveZ:give });
}
/* ---------- which zeroes move? ---------- */
const mvH0 = { neg:() => EQ0(`${MINUS}${PX("P")}`), k:K => EQ0(`${cfT(K)}${PX("P")}`), ref:() => EQ0(PX("P", `${MINUS}${X_}`)), up:C => EQ0(`${PX("P")} ${C < 0 ? MINUS : "+"} ${nu(Math.abs(C))}`), both:() => EQ0(`${MINUS}${PX("P", `${MINUS}${X_}`)}`) };
function grMv(level){
  let F; do F = mkF(level === "sweet" ? [1, 1, 1] : pick([[1, 1, 1], [1, 2]]), { zero:level !== "sweet" && Math.random() < .3, m:4 }); while(zsF(F).every(v => zsF(F).includes(z0(-v)))); const zs = zsF(F), neg = sortN(zs.map(v => z0(-v))), K = pick([2, 3, -2, .5]), C = pick([2, -2, 3, -3]);
  if(level === "sweet" || level === "mild" && Math.random() < .5) return SORTQ(CBQ(Object.assign({ tab:5, kind:"mv", l:"sweet", L:["neg", "k"], K:2 }, F), { cat:"gr-mv", key:"ms", start:"neg", stop:"last", only:["neg", "kk"], after:true, view:VGR.mv, q:`${P_()} has zeroes ${listZ(zs)}. What happens to the zeroes?`, nudge:"0 times anything is 0. But 0 plus something isn’t.", why:() => `Multiplying the heights keeps every zero, because 0 times anything is 0. In ${mvH0.ref()} each zero changes its sign. Adding a number moves the graph up or down, so none of the old zeroes is a zero.` }), [[mvH0.neg(), "s"], [mvH0.k(K), "s"], [mvH0.ref(), "o"], [mvH0.up(C), "n"]].slice(level === "sweet" ? 0 : 0), [["s", "The same"], ["o", "Signs change"], ["n", "None are left"]]);
  const w = level === "mild" ? pick(["ref", "neg", "k"]) : level === "medium" ? pick(["ref", "k", "both"]) : pick(["both", "ref"]), want = w === "ref" || w === "both" ? neg : zs, KK = pick([3, -2, -3]), h = w === "k" ? mvH0.k(KK) : mvH0[w]();
  return LISTQ(CBQ(Object.assign({ tab:5, kind:"mv", l:"mild", L:[w === "k" ? "k" : w], K:KK }, F), { cat:"gr-mv", key:"ml" + w, after:true, start:w === "k" ? "kk" : w, stop:w === "k" ? "kk" : w, only:[w === "k" ? "kk" : w], view:VGR.mv, q:`The zeroes of ${P_()} are ${listZ(zs)}. What are the zeroes of ${h}?`, why:() => w === "ref" || w === "both" ? `${h} is 0 when ${EQ0(`${MINUS}${X_}`)} is a zero of ${P_()}, so each zero changes its sign.${w === "both" ? ` The ${MINUS} in front doesn’t move them.` : ""}` : `The heights are multiplied, and 0 times anything is 0. The zeroes stay where they are.` }), want, { slips:[[w === "ref" || w === "both" ? zs : neg, w === "ref" || w === "both" ? `Put ${nu(zs.find(v => v && !zs.includes(-v)) || zs[0])} in: that works out ${PA(-(zs.find(v => v && !zs.includes(-v)) || zs[0]))}.` : `The ${X_} values don’t change. Only the heights do.`], [zs.map(v => r6(v * KK)), `The heights are multiplied, not the ${X_} values.`]] });
}
/* which graph is it, after a move? */
function grMvP(level){
  let F; do F = mkF(shuffle([1, 2]), { m:3 }); while(zsF(F).every(v => zsF(F).includes(z0(-v)))); const c = cOfF(F), w = pick(["neg", "ref", "neg", "ref", "both"]), N = c.map(v => -v), R = c.map((v, n) => n % 2 ? -v : v), B = R.map(v => -v), O = { neg:N, ref:R, both:B }, sm = Math.max(3, ...zsF(F).map(Math.abs)) + 1.2, W = winP(c, { x:[-sm, sm], also:[N, R, B], r:.18 }), mg = d => miniP({ win:W, L:[{ f:fnC(d), c:FCOL.q }], dots:[] }), pic = `<div class="mvPic"><span>${EQ0(`${Y_} = ${PX("P")}`)}</span>${miniP({ win:W, L:[{ f:fnC(c), c:FCOL.p }], dots:[] })}</div>`, S = { neg:`That changes the sign of every height: it flips over the ${X_}-axis.`, ref:`That changes the sign of every ${X_}: it flips over the ${Y_}-axis.`, both:"That does both.", c:"That is the graph we started with." };
  return MC(CBQ(Object.assign({ tab:5, kind:"mv", l:"mild", L:[w] }, F), { cat:"gr-mvp", key:"mp" + w, gph:true, two:true, after:true, start:w, stop:w, only:[w], view:VGR.mv, pic, same:false, q:`Here is ${EQ0(`${Y_} = ${PX("P")}`)}. Which one is ${EQ0(`${Y_} = `)}${mvH0[w]()}?`, opts:[GOPT(mg(O[w]), "Graph")].concat(["neg", "ref", "both"].filter(k => k !== w).map(k => GOPT(mg(O[k]), "Graph")), [GOPT(mg(c), "Graph")]), whys:[null].concat(["neg", "ref", "both"].filter(k => k !== w).map(k => S[k].replace("That changes", `That is ${EQ0(`${Y_} = `)}${mvH0[k]()}. It changes`).replace("That does both", `That is ${EQ0(`${Y_} = `)}${mvH0[k]()}`)), [S.c]), why:() => w === "neg" ? `Every height changes its sign, so the graph flips over the ${X_}-axis. The zeroes stay.` : w === "ref" ? `Each ${X_} changes its sign, so the graph flips over the ${Y_}-axis.` : `It flips over both axes.` }));
}
/* ---------- P(x) + c: how many zeroes? ---------- */
function grUp(level){
  /* a cubic whose turning points are whole numbers */
  const base = pick([{ Z:[[-1, 2], [2, 1]] }, { Z:[[0, 2], [3, 1]] }, { Z:[[0, 1], [3, 2]] }, { Z:[[1, 2], [-2, 1]] }, { Z:[[1, 2], [4, 1]] }, { Z:[[-1, 2], [-4, 1]] }]), F = { k:pick([1, 1, -1]), Z:base.Z }, c = cOfF(F), T = turnsP(c), o = T.find(t => Math.abs(t[1]) > 1e-9), h = o[1], pl = plP([c], { H:200, bal:true }), pic = gridF(pl, [{ f:fnC(c) }, { dots:T, c:FCOL.q }]), TT = listAnd(T.map(t => PT(t)));
  if(level === "spicy" || Math.random() < .35) return NUMQ(CBQ(Object.assign({ tab:5, kind:"mv", l:"spicy", L:["both", "two"], c:-h }, F), { cat:"gr-up", key:"uc", after:true, pic, same:false, calc:false, start:"two", stop:"two", only:["two"], view:VGR.mv, q:`This graph has turning points at ${TT}. For which number ${LV("c")}, <b>not 0</b>, does ${EQ0(`${PX("P")} + ${LV("c")}`)} have exactly two zeroes?`, why:() => `It has exactly two when a turning point is on the axis. ${PT(o)} has to move ${h < 0 ? "up" : "down"} ${nu(Math.abs(h))}, so ${EQ0(`${LV("c")} = ${nu(-h)}`)}.` }), [F_(-h, slipL(-h, [[h, `That moves it ${h < 0 ? "down" : "up"}, away from the axis.`], [o[0], `That is how far across it is. How far is it from the ${X_}-axis?`]]))], `${LV("c")} = @0@`);
  const C = pick([r6(-h / 2), -h, r6(-h * 1.5), r6(h / 2), r6(-h / 4)]), K = realZ(linP(1, c, 1, [C])).length, up = C > 0, mvd = T.map(t => [t[0], r6(t[1] + C)]);
  return NUMQ(CBQ(Object.assign({ tab:5, kind:"mv", l:"med", L:["ref", "up"], c:C }, F), { cat:"gr-up", key:"un", after:true, pic, same:false, calc:false, start:"upn", stop:"upn", only:["up", "upn"], view:VGR.mv, q:`This graph has turning points at ${TT}. How many zeroes does ${mvH0.up(C)} have?`, why:() => `Every height goes ${up ? "up" : "down"} by ${nu(Math.abs(C))}, so the turning points are at ${listAnd(mvd.map(t => PT(t)))}. ${K === 1 ? "They are on the same side of the axis, so the graph crosses it once." : K === 2 ? "One of them is on the axis, so there are two zeroes." : "They are on opposite sides of the axis, so the graph crosses it three times."}` }), [F_(K, slipL(K, [[2, "That is how many it had. Move the turning points first."], [3, "Are the turning points on opposite sides of the axis?"], [1, "Are the turning points on the same side of the axis?"], [0, "One end goes up and the other goes down, so it has to cross somewhere."]]))], "@0@");
}
const F_ = (v, slips) => F(v, { neg:true, slips });
/* ---------- does it have to have a zero? ---------- */
function grOdd(level){
  const mk = d => { const c = randP(d, -6, 6, { lead:nzr(-3, 3) }); return c; }, L = [[mk(3), "y"], [mk(5), "y"], [[rnd(1, 6), 0, rnd(1, 4)], "n"], [[rnd(1, 9), 0, 0, 0, 1], "n"], [[-rnd(1, 9), 0, 0, 0, -1], "n"]], S = shuffle(L).slice(0, 4); if(S.every(z => z[1] === "n") || S.every(z => z[1] === "y")) return null;
  return SORTQ(CBQ(CB.atLev(3, "mild", 0), { cat:"gr-odd", key:"od", after:true, start:"must", stop:"must", only:["must"], view:VGR.ot, q:`Can the graph miss the ${X_}-axis completely? You don’t need to draw it.`, nudge:"What do the two ends do?", why:() => `With an odd degree, one end is above the axis and the other is below it, so the graph has to cross. The others have an even degree. ${polH(S.find(z => z[1] === "n")[0])} is always ${S.find(z => z[1] === "n")[0][0] > 0 ? "positive" : "negative"}, because an even power is never negative.` }), S.map(z => [polH(z[0]), z[1]]), [["y", "It must cross"], ["n", "It misses it"]]);
}
/* ---------- put a claim right ---------- */
const MIS_GR = {
  sgn:() => { const F = mkF([1, 1]), a = F.Z[0][0]; return { q:[F, `The graph crosses the ${X_}-axis at ${listZ(sortN(zsF(F).map(v => -v)))}.`], L:[["Every sign is the wrong way round"], ["The graph only touches the axis there", "Each factor is there once, so it crosses."], [`Those are where it meets the ${Y_}-axis`, `A graph can meet the ${Y_}-axis only once.`]], w:`${polH(sideAt(a))} is 0 at ${nu(a)}. The zeroes are ${listZ(zsF(F))}.` }; },
  sq:() => { const F = mkF([1, 2]), d = F.Z[1][0]; return { q:[F, `The graph crosses the axis at ${nu(d)}.`], L:[[`${polH(sideAt(d))} is there twice, so it touches and turns back`], [`${nu(d)} is not a zero`, `It is: ${polH(sideAt(d))} is 0 there.`], ["It crosses there twice", "It can’t cross twice at the same place."]], w:`Two factors change sign together at ${nu(d)}, so the graph stays on the same side.` }; },
  ends:() => { const n = pick([3, 5]); return { q:[null, `The graph of ${yF({ k:-1, Z:[[0, n]] }).replace(/<wbr>/g, "")} goes up on the right, because ${n} is odd.`], L:[[`The ${MINUS} in front turns it over: at 100 it is negative`], [`${n} is even`, "It is odd. That tells you that the ends go opposite ways."], ["Both ends should go up", "With an odd degree, the ends go opposite ways."]], w:`Odd means that the ends go opposite ways. The sign in front says which: up on the left, down on the right.` }; },
  shift:() => { const F = mkF([1, 1, 1]), C = rnd(2, 5); return { q:[F, `The zeroes of ${mvH0.up(C)} are the same, because only the height changes.`], L:[[`A height of 0 becomes a height of ${C}`], ["The zeroes change their signs", `That happens for ${mvH0.ref()}.`], [`The zeroes move ${C} to the left`, "The graph moves up, not across."]], w:`At ${nu(zsF(F)[0])} the height was 0, and ${EQ0(`0 + ${C} = ${C}`)}. None of the old zeroes is a zero now.` }; },
  lead:() => { const a = rnd(2, 4), F = { k:1, Z:[[a, 1, -1], [-1, 2]] }; return { q:[F, `The leading term is ${EQ0(powH(3))}, so the right-hand end goes up.`], L:[[`${polH([a, -1], { ord:[0, 1] })} has ${EQ0(`${MINUS}${X_}`)} in it, so the leading term is negative`], ["The degree isn’t 3", `It is: ${X_} is multiplied three times.`], ["The right-hand end is flat", "The bigger x gets, the further the graph is from 0.".replace(" x ", ` ${X_} `)]], w:`The leading term is ${terH(-1, 3)}, so the right-hand end goes down.` }; },
  y0:() => { const F = mkF([1, 1, 1], { m:3 }), c = cOfF(F), s = F.Z.reduce((t, z) => t - z[0], 0); if(s === c[0]) return MIS_GR.sq(); return { q:[F, `The graph meets the ${Y_}-axis at ${nu(s)}, because ${EQ0(F.Z.map((z, i) => i ? nP(-z[0]) : nu(-z[0])).join(" + "))} is&nbsp;${nu(s)}.`], L:[["The numbers should be multiplied"], [`It doesn’t meet the ${Y_}-axis`, `Every polynomial does: put 0 in for ${X_}.`], [`It meets the ${Y_}-axis at 0`, `At 0 the height is ${PA(0)}.`]], w:`${EQ0(`${PX("P", 0)} = ${F.Z.map((z, i) => i ? nP(-z[0]) : nu(-z[0])).join(" × ")} = ${nu(c[0])}`)}.` }; }
};
const MISL_GR = { sweet:["sgn", "sq", "y0"], mild:["sq", "ends", "shift", "y0"], medium:["shift", "lead", "ends"], spicy:["lead", "shift", "ends"] };
function grMis(level){ const k = pick(MISL_GR[level]), z = MIS_GR[k](), who = pick(PEOPLE); return MC({ cat:"gr-mis", key:"m" + k, q:`${z.q[0] ? `${defF(z.q[0])}.<br>` : ""}${SAYS(who, z.q[1])}<br>That isn’t right. What went wrong?`, ...optsD(z.L), why:() => z.w }); }
/* =====================================================================
   THE PAPERS — ten a level, in the order of the lesson. The ladder is
   what has to be noticed, not bigger numbers: Sweet, one idea and its
   picture; Mild, negative numbers and the first mistakes; Medium, a term
   that is missing, and no steps to follow; Spicy, work backwards, 2x − 1,
   and two ideas at once.
   ===================================================================== */
const PLANS_Q = {};
const ANY = (...f) => lv0 => pick(f)(lv0);
if(typeof poTen === "function") PLANS_Q.po = {
  sweet:[poTen, poSort, poName, poVal, poSum, poMul, poWhich, poZero, poSum, poMis],
  mild:[poSort, poWhy, poName, poVal, poSum, poMul, poWhich, poZero, poSum, poMis],
  medium:[poWhy, poName, poMake, poVal, poSum, poMul, poBack, ANY(poMiss, poK), poLead, poMis],
  spicy:[poSort, poMake, poVal, poSum, poMul, poBack, poMiss, poK, ANY(poLead, poCan), poMis]
};
if(typeof dvNum === "function") PLANS_Q.dv = {
  sweet:[dvNum, dvWord, dvRem, dvTop, dvGrid, dvStill, dvWrite, dvTen, dvGrid, dvMis],
  mild:[dvWord, dvTop, dvGrid, dvStill, dvLong, dvWrite, dvBack, dvGap, dvRem, dvMis],
  medium:[dvGrid, dvRem, dvLong, dvBack, dvTop, dvExact, dvSwap, dvGrid, ANY(dvWrite, dvGap), dvMis],
  spicy:[dvGrid, dvBack, dvLong, dvExact, dvTop, dvSwap, dvGrid, dvFind, dvRem, dvMis]
};
if(typeof fzZero === "function") PLANS_Q.fz = {
  sweet:[fzZero, fzRem, fzTab, fzSolve, fzMax, fzFac, fzBuild, fzIs, fzRem, fzMis],
  mild:[fzWhich, fzRem, fzIs, fzTab, fzFac, fzSolve, fzCand, fzBuild, fzCount, fzMis],
  medium:[fzRem, fzIs, fzCand, fzK, fzFac, fzSolve, fzCould, fzBuild, ANY(fzBox, fzCount), fzMis],
  spicy:[fzRem, fzK, fzFac, fzSolve, fzBuild, fzCount, fzSolve, fzBox, fzCould, fzMis]
};
if(typeof grZero === "function") PLANS_Q.gr = {
  sweet:[grZero, grStrip, grKind, grEnds, grSk, grWord, grPick, grY, grMv, grMis],
  mild:[grZero, grStrip, grKind, grEnds, grSk, grPick, grY, grMv, grMvP, grMis],
  medium:[grStrip, grLead, grSk, grKind, grPick, grOdd, grEq, grMv, grUp, grMis],
  spicy:[grLead, grStrip, grEq, grSk, grPick, grMv, grUp, grSk, grOdd, grMis]
};
if(typeof mxEleven === "function") PLANS_Q.mx = { sweet:[mxArea, mxEleven, mxSide], mild:[mxEleven, mxSide, mxCube, mxMeet], medium:[mxMeet, mxCube, mxSide, mxBoxZ, mxDis], spicy:[mxBoxZ, mxMeet, mxDis, mxEleven, mxCube] };
/* the mixed quiz: which paper each question comes from (mx: only here) */
const MIXPAT = { sweet:["po", "gr", "dv", "mx", "fz", "gr", "po", "dv", "mx", "fz"], mild:["po", "dv", "gr", "mx", "fz", "gr", "mx", "fz", "dv", "gr"], medium:["dv", "gr", "mx", "fz", "po", "mx", "gr", "fz", "mx", "gr"], spicy:["mx", "fz", "gr", "mx", "dv", "fz", "mx", "gr", "mx", "po"] };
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
  const tryMake = f => { let last = null; for(let t = 0; t < 14; t++){ try{ const it = f(level); if(!it) continue; if(seen.has(sigOf(it))) continue; last = it; if(t < 10 && it.key && keys[it.key]) continue; return it; } catch(e){ if(window.__PLQ_DEBUG__) console.error(e); } } return last; };
  const take = it => { if(!it) return; seen.add(sigOf(it)); if(it.key) keys[it.key] = 1; items.push(it); };
  if(CFG.scope === "mix"){
    const left = {}; [...new Set(MIXPAT[level])].forEach(k => { left[k] = k === "mx" ? PLANS_Q.mx[level].slice() : shuffle(PLANS_Q[k][level].filter(f => typeof fzCount !== "function" || f !== fzCount)); });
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
const DROPS = new Set(["live"]);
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
  if(s.t === "poly") return markPoly(it, s);
  if(s.t === "list") return markList(it, s);
  if(s.t === "grid") return markGrid(it, s);
  if(s.t === "strip") return markStrip(it, s);
  if(s.t === "sk") return markSk(it, s);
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
  setPrompt(`<b>${it.worth > 1 && it.got ? `${it.got} of ${it.worth} marks.` : "Not quite."}</b> ${NB(once(s.fixText, s.why()))}`, "bad");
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
  if(s.t === "form") return formHTML(it, s);
  if(s.t === "grid") return gridHTML(it, s);
  if(s.t === "strip") return stripHTML(it, s);
  if(s.t === "sk") return skHTML(it, s);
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
  const box = i => { const f = isTyped(s) ? { w:"eqnI" } : s.fields[i], m = s.marks && s.marks[i] != null ? (s.marks[i] ? " right" : " wrong") : "", v = s.vals[i] == null ? "" : esc(s.vals[i]);
    return `<input class="cell ans ${f.w || ""}${m}" data-v="${i}" ${isTyped(s) ? 'inputmode="text" autocapitalize="none"' : f.frac || f.ans < 0 || f.neg ? 'inputmode="text"' : 'inputmode="decimal"'} autocomplete="off" autocorrect="off" spellcheck="false" value="${v}"${lock ? " readonly" : ""} aria-label="${s.t === "list" ? "Your numbers" : s.t === "poly" ? "Your polynomial" : esc(f.al || "Your answer")}">${f.unit ? `<span class="unitS">${f.unit}</span>` : ""}`; };
  if(isTyped(s)) return typedHTML(s, box);
  const nf = s.fields.some(f => f.frac) && !lock;
  return s.tpl.split("|").map(L => `<div class="eqLine">${NB(L).replace(/@(\d)@/g, (m, d) => box(+d))}</div>`).join("") + (nf ? `<div class="typeHint">Type a fraction with a slash, like ${NW("2/3")} or ${NW("−3/4")}.</div>` : "");
}
function paint(){
  const it = cur(); if(!it) return;
  loadModel(it);
  $("qCounter").textContent = `Question ${Q.i + 1} / ${Q.items.length}`;
  $("progressFill").style.width = (Q.items.filter(x => x.settled).length / Q.items.length * 100) + "%";
  const s = it.steps[0], qLen = plainT(it.q || "").length;
  let h = `<div class="qBody${s.t === "mc" ? " isMC" : ""}${s.gph ? " isGph" : ""}${s.t === "plot" || s.t === "sk" ? " isPlot" : ""}${s.t === "sk" ? " isSk" : ""}${s.t === "form" ? " isForm" : ""}${s.t === "grid" || s.t === "strip" ? " isGrid" : ""}${qLen > 130 ? " long" : ""}${it.pic ? " withPic" : ""}${it.settled ? " done" : ""}">`;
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
    inp.addEventListener("input", () => { if(isTyped(s) || s.t === "grid") tidyIn(inp, s); s.vals[+inp.dataset.v] = inp.value; inp.classList.remove("right", "wrong"); });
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
  if(isTyped(s) && !isDone(s)) bindKeys(s);
  if(s.t === "grid") bindGrid(s);
  if(s.t === "strip" && !isDone(s)) bindStrip(s);
  if(s.t === "sk" && !isDone(s)) bindSk(s);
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
const EXTRA = new Set(["chk", "chkk", "swap", "carry", "drop", "ends", "zero", "uno", "gen", "why", "deg", "max"]);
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
  if(s.first === null){ s.first = res.ok; it.got = res.got != null ? res.got : res.ok ? it.worth || 1 : 0; it.by = res.by || null; settle(it, res.ok); if(res.ok) confetti(1); }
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
  "po-ten":"Any number in place of ten", "po-is":"Which are polynomials?", "po-why":"Is it a polynomial, and why?", "po-name":"Degree, coefficients, constant term", "po-which":"Which one has these parts?", "po-make":"Make a polynomial of your own", "po-val":"Find P(3)", "po-zero":"P(0) and P(1)", "po-k":"Find a missing coefficient", "po-add":"Add polynomials", "po-sub":"Take away polynomials", "po-back":"Work backwards from a sum", "po-mul":"Multiply polynomials", "po-miss":"Find a missing number in a bracket", "po-lead":"The parts of a product", "po-can":"The degree of a sum and a product", "po-mis":"Spot the mistake (operations)",
  "dv-num":"Divide a number", "dv-word":"Dividend, divisor, quotient, remainder", "dv-rem":"What can a remainder be?", "dv-top":"What goes on top?", "dv-still":"How much is still to make?", "dv-grid":"Divide a polynomial", "dv-long":"Read a long division", "dv-write":"Write it as D(x)Q(x) + R", "dv-back":"Find what was divided", "dv-gap":"A term that is missing", "dv-ten":"Check with x = 10", "dv-exact":"Make nothing left over", "dv-swap":"Divide by the other side", "dv-find":"Find a missing number (division)", "dv-mis":"Spot the mistake (division)",
  "fz-zero":"Make a side 0", "fz-which":"Which value is the remainder?", "fz-rem":"Find a remainder without dividing", "fz-tab":"Factors from a table of values", "fz-is":"Is it a factor?", "fz-cand":"Which numbers are worth testing?", "fz-k":"Find an unknown coefficient", "fz-fac":"Factorise completely", "fz-solve":"Solve P(x) = 0", "fz-max":"The most zeroes it can have", "fz-could":"How many zeroes could it have?", "fz-count":"How many zeroes does it have?", "fz-build":"A polynomial from its zeroes", "fz-box":"A box and its volume", "fz-mis":"Spot the mistake (factors)",
  "gr-zero":"Zeroes from the factors", "gr-word":"Zeroes or roots?", "gr-strip":"Above or below: the signs", "gr-kind":"Crosses, touches or bends", "gr-ends":"What do the two ends do?", "gr-lead":"The leading term from the factors", "gr-pick":"Which graph is it?", "gr-eq":"From a graph to its equation", "gr-y":"Where it meets the y-axis", "gr-skz":"Sketch: the zeroes", "gr-skk":"Sketch: crosses, touches or bends", "gr-ske":"Sketch: the two ends", "gr-mv":"Which zeroes move?", "gr-mvp":"Which graph is −P(x), P(−x)?", "gr-up":"P(x) + c: how many zeroes?", "gr-odd":"Does it have to have a zero?", "gr-mis":"Spot the mistake (graphs)",
  "mx-area":"The area of a rectangle", "mx-eleven":"Powers of 11", "mx-side":"Find the missing side", "mx-cube":"The volume of a box", "mx-meet":"Where two graphs meet", "mx-boxz":"The open box: which cuts work?", "mx-dis":"A quadratic factor with no zeroes"
};
const DESC = {
  po:{ sweet:"What a polynomial is, its parts, P(3), and adding, taking away and multiplying with the grid drawn. The teaching tool’s board is beside some of them.",
    mild:"Terms in any order, negative numbers, and the first mistakes.",
    medium:"Terms that are missing, a polynomial of your own, and working backwards. The steps on request.",
    spicy:"Fractions, 2P(x) − 3Q(x), and numbers that are missing. The steps come only after you check." },
  dv:{ sweet:"A number first, then a polynomial. Fill in the grid, one piece at a time. The teaching tool’s board is beside some of them.",
    mild:"Longer polynomials, negative numbers, and how to read a long division.",
    medium:"Choose the grid or long division. A missing term gets a 0. The steps on request.",
    spicy:"Divide by 2x − 1, find what was divided, and find what is missing. The steps come only after you check." },
  fz:{ sweet:"Make a side 0 to find a remainder. Nothing left over means a factor. The teaching tool’s board is beside some of them.",
    mild:"Cubics: test a number, factorise, solve, and count the zeroes.",
    medium:"Choose which numbers to test, find k, and factorise with no help. The steps on request.",
    spicy:"2x − 1, degree 4, two unknowns, and exact answers with roots. The steps come only after you check." },
  gr:{ sweet:"Zeroes, signs and ends from the factors, then a sketch. The teaching tool’s board is beside some of them.",
    mild:"Double and triple zeroes, a sketch from the start, and graphs that flip.",
    medium:"Factorise first, then sketch. Which zeroes move? The steps on request.",
    spicy:"Degree 4, brackets the other way round, and from a graph to its equation. The steps come only after you check." },
  mix:{ sweet:"All four papers, with area and powers of 11 joined in.",
    mild:"The same mix, with volume and where two graphs meet.",
    medium:"All four papers and earlier topics together. The steps on request.",
    spicy:"The hardest of each, with the open box and exact answers. The steps come only after you check." }
};
const SUB = { po:"Ten questions about polynomials: numbers times powers of x, added together.", dv:"Ten questions about dividing: find the other side of the rectangle, and what is left over.", fz:"Ten questions about remainders, factors and zeroes: when a side is 0, only the remainder is left.", gr:"Ten questions about graphs. A sketch is worth 3 marks, one for each feature.", mix:"Ten questions from all four papers, and some from earlier topics. A sketch is worth 3 marks." };
/* =====================================================================
   THE CALCULATOR — the site's MMT-100AU scientific calculator, docked in
   a panel the student can drag (a switch in the top bar, or C). "Put in
   answer" copies the result into the box.
   ===================================================================== */
const CALC_KEY = "mmt.polynomialsQuiz.calc";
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
  const counted = isPartial() ? Q.items.filter(x => x.settled) : Q.items, score = counted.reduce((n, x) => n + (x.settled && x.got || 0), 0);
  const total = isPartial() && window.MMTSubmit.total ? window.MMTSubmit.total() : worthOf(Q.items), cats = {};
  /* a sketch counts under each of its features */
  const addC = (c, ok) => { cats[c] = cats[c] || [0, 0]; cats[c][1]++; if(ok) cats[c][0]++; };
  counted.forEach(it => it.steps.forEach(s => { if(s.t === "sk") (it.by || (s.giveZ ? [] : [["gr-skz"]]).concat([["gr-skk"], ["gr-ske"]])).forEach(z => addC(z[0], z[1])); else addC(s.cat, s.first === true); }));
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
    unit:"mark",
    progress: () => ({ attempted:worthOf(Q.items.filter(x => x.settled)), correct:Q.items.reduce((n, x) => n + (x.settled && x.got || 0), 0), quizLength:Q.items.length ? worthOf(Q.items) : QUIZ_N }),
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
window.__PLQ__ = { GRM, PG, readPolyQ, readList, markPolyF, worthOf, Q, CFG, MS, ENG, PLANS_Q, LEVELS, ORDER, buildPaper, startLevel, scores, finish, next, check, paint, markStep, markNum, readNum, hasHelp, modelNext, modelBack, limitStep, paintModel, modelTag, loadModel, Calc, startIdx, ePic, CAT_NAMES, pickOpt, gated, wordsOf, planeGeo, lastStepM,
  get MQ(){ return MQ; }, get E(){ return E; } };

})();
