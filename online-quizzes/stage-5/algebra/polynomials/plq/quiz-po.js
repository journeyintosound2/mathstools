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
ENG.an = (function(HOOK){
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
     ANY NUMBER FOR TEN: settings, polynomials and questions
     A polynomial is a list of its coefficients, the ones first: 3x² + 2x + 5 is [5, 2, 3]
     ===================================================================== */
  const STORE = "mmt.anyNumberForTen.v1";
  const TABS = [1, 2, 3, 4, 5];
  const TAG = { 1:"What counts?", 2:"Name the parts", 3:"P of 3", 4:"Add, take away", 5:"Multiply" };
  const SET0 = { tab:1, lev:"mix", what:true, chk:true };
  /* ---------------- the questions, by level ---------------- */
  const TEN = [[5, 2, 3], [1, 4, 2], [6, 3, 1], [4, 0, 3], [3, 1, 2, 1], [3, 4, 0, 2]];
  const QS = {   // three pairs each: which is a polynomial?
    mild:[[["x² + 3x − 1", "2^x + 3"], ["2/x", "x/2"], ["7", "x² + x"]], [["√(x) − 4", "x³ − 4"], ["5 − x", "5/x − 1"], ["1/x", "√(x)"]]],
    med:[[["√2x² + 1", "√(2x) + 1"], ["3/x² − x", "x²/3 − x"], ["7", "(x + 1)(x − 2)"]], [["(x + 1)/(x − 2)", "(x + 1)/2"], ["¾x³ + x", "x^(3/4) + x"], ["x^-3 + x", "1/x² + 5"]]],
    spicy:[[["(x³ + 2x)/2", "2/(x³ + 2x)"], ["√(3x) − 1", "√3x − 1"], ["πx²", "(x² − 1)²"]], [["x⁴ + 3²", "x⁴ + 3^x"], ["|x| + 2", "√(x² + 4)"], ["x^(1/5) − x", "x³/5 − x"]]]
  };
  const QN = {   // ord: the order the terms are written in, when it is not the usual one
    sweet:[{ c:[5, 3, 4] }, { c:[4, 6, 1] }, { c:[6, 2, 1, 3] }],
    mild:[{ c:[5, -4, 1, 2], ord:[0, 1, 3, 2] }, { c:[7, 2, 3, 1], ord:[1, 0, 3, 2] }, { c:[-3, 6, 5], ord:[1, 0, 2] }],
    med:[{ c:[-6, 0, -1, 0, 3], ord:[2, 0, 4] }, { c:[8, -2, 0, -1], ord:[0, 1, 3] }, { c:[0, 5, -2, 1], ord:[1, 3, 2] }],
    spicy:[{ A:[-3, 1, 2], B:[-4, 0, 0, 1] }, { A:[1, -3], B:[5, 0, 2] }, { A:[0, 2, 1], B:[-5, 0, 1] }]
  };
  const QP = {   // v: two numbers to put in · k: an unknown coefficient, P(v) = r
    sweet:[{ c:[4, 3, 2], v:[10, 3] }, { c:[1, 5, 3], v:[10, 2] }],
    mild:[{ c:[1, 4, 0, 2], v:[2, -1] }, { c:[5, 3, 1, 1], v:[2, -2] }],
    med:[{ c:[4, 0, -2, 1], v:[3, -2] }, { c:[-5, 3, -1, 2], v:[2, -1] }, { c:[6, -1, -3, 0, 1], v:[2, -2] }],
    spicy:[{ c:[3, -2, 4], v:[.5, -1.5] }, { k:1, c:[-4, 3, 0, 1], v:2 }, { k:2, c:[5, -1, 2, 2], v:-1 }, { c:[1, 0, -4, 8], v:[.5, -.5] }, { k:2, c:[-6, 1, -1, 1], v:2 }]
  };
  const QA = {   // m, n: mP + nQ · back: P + Q = R, find Q
    sweet:[{ m:1, n:1, p:[5, 7, 3], q:[2, 5, 1] }, { m:1, n:1, p:[4, 2, 3], q:[5, 6, 2] }, { m:1, n:1, p:[6, 1, 2], q:[8, 4, 3] }],
    mild:[{ m:1, n:-1, p:[9, 7, 5], q:[4, 2, 3] }, { m:1, n:1, p:[1, 2, 0, 3], q:[4, 0, 5, 1] }, { m:1, n:-1, p:[8, 6, 4, 2], q:[3, 0, 1, 1] }],
    med:[{ m:1, n:-1, p:[4, -2, 3], q:[1, -5, 1] }, { m:1, n:-1, p:[-1, 0, 4, 2], q:[3, -6, 0, 1] }, { m:1, n:1, p:[-3, 5, -2, 1], q:[7, -5, 4] }],
    spicy:[{ m:2, n:-3, p:[1, -1, 2], q:[-2, 3, 1] }, { m:1, n:1, p:[4, -1, 0, 2], q:[0, 1, 5, -2] }, { back:true, p:[1, 3, 2], q:[-5, -2, 3] }, { m:3, n:-2, p:[0, 2, 0, 1], q:[-4, 1, -1, 1] }, { back:true, p:[-2, 0, 4, 1], q:[5, 6, -3] }]
  };
  const QM = {   // t: the coefficient of xᵗ in the answer is known, and the number a in x + a is not
    sweet:[{ a:[2, 1], b:[3, 1] }, { a:[4, 1], b:[1, 2] }],
    mild:[{ a:[3, 1], b:[5, 2, 1] }, { a:[2, 1], b:[1, 3, 1] }],
    med:[{ a:[-2, 1], b:[5, 0, 1] }, { a:[-3, 2], b:[4, -1, 1] }, { a:[1, -1], b:[3, 2, 1] }],
    spicy:[{ a:[3, -2, 1], b:[-4, 1, 1] }, { t:2, a:[4, 1], b:[5, 2, 1] }, { a:[2, 0, 1], b:[-1, 3, 0, 1] }, { t:1, a:[3, 2], b:[-1, 3, 1] }]
  };
  const KIND = { 1:(l) => l === "sweet" ? "ten" : "sort", 2:() => "names", 3:() => "put", 4:() => "sum", 5:() => "mul" }, BANK = { 1:QS, 2:QN, 3:QP, 4:QA, 5:QM };
  const LMIX = ["sweet", "mild", "mild", "med", "med", "spicy"], LEVS = ["sweet", "mild", "med", "spicy"];
  let lastL = "";
  function atLev(t, l, i){ if(t === 1 && l === "sweet") return { tab:1, kind:"ten", l, c:TEN[i == null ? rnd(0, TEN.length - 1) : i] }; const z = i == null ? pick(BANK[t][l]) : BANK[t][l][i]; return Object.assign({ tab:t, kind:KIND[t](l), l }, t === 1 ? { P:z } : z); }
  function makeQ(t, set){ let l = set.lev; if(l === "mix"){ do l = pick(LMIX); while(l === lastL && Math.random() < .8); } lastL = l; return atLev(t, l); }
  const DEFQ = {}; TABS.forEach(t => { DEFQ[t] = () => atLev(t, S.set.lev === "mix" ? "sweet" : S.set.lev, 0); });
  const okQ = q => q ? { ok:true } : { ok:false, msg:"Try another question." };
  const qSig = q => JSON.stringify([q.tab, q.kind, q.c, q.ord, q.P, q.A, q.B, q.a, q.b, q.p, q.q, q.m, q.n, q.v, q.k, q.t, q.back, q.x]);
  const outcomeOf = () => ["MA5-POL-P-01", "Path: define and operate with polynomials", true];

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


  /* ---------------- everything the steps and the pictures need ---------------- */
  function derive(q){
    const K = q.kind;
    if(K === "ten") return { c:q.c, n:valP(q.c, 10), d:degP(q.c) };
    if(K === "sort") return { P:q.P.map(p => p.map(EX)) };
    if(K === "one") return { z:EX(q.x) };
    if(K === "names"){ const c = q.A ? mulP(q.A, q.B) : q.c, d = degP(c), T = terms(c, q.ord); return { c, d, T, lead:[c[d], d], con:cfAt(c, 0), mono:Math.abs(c[d] - 1) < 1e-9 }; }
    if(K === "put") return { c:q.c, d:degP(q.c), r:q.k != null ? valP(q.c, q.v) : null };
    if(K === "sum"){ const m = q.back ? 1 : q.m, n = q.back ? 1 : q.n, r = linP(m, q.p, n, q.q), d = Math.max(degP(q.p), degP(q.q)); return { m, n, r, d, mp:linP(m, q.p, 0, [0]), nq:linP(0, [0], n, q.q), op:n < 0 ? "−" : "+", sub:m === 1 && n === -1, two:m !== 1 || Math.abs(n) !== 1 }; }
    const c = mulP(q.a, q.b); return { c, d:degP(c), A:powsOf(degP(q.a)), B:powsOf(degP(q.b)) };
  }
  /* =====================================================================
     THE STEPS of each question
     ===================================================================== */
  const REVEAL = ["parts", "eight", "hund", "any", "digits", "powers", "p0", "p1", "p2", "is", "rule", "lead", "deg", "lc", "cf", "con", "mon", "what", "heads", "sum", "heads2", "sum2", "zero", "uno", "eq", "sol", "like", "miss", "flip", "cols", "carry", "drop", "swap", "find", "cell", "add", "ends"];
  const pg = (k, id, a, b) => { const i = IDX[id]; return i == null || k < i ? 0 : k > i ? 1 : seg(G.e, a || 0, b == null ? 1 : b); };
  function stepsFor(add0, q, R, set){
    const add = polyAdd(add0, q);
    (q.kind === "names" && q.A ? stepsProd : q.kind === "put" && q.k != null ? stepsUnk : q.kind === "sum" && q.back ? stepsBack : q.kind === "mul" && q.t != null ? stepsMissA : { ten:stepsTen, sort:stepsSort, one:stepsOne, names:stepsNames, put:stepsPut, sum:stepsSum, mul:stepsMul }[q.kind])(add, q, R, set);
  }
  const liveD = o => Object.assign({ dur:900, side:liveCard, sideKey:"live" }, o || {});

  /* ---------------- tab 1, Sweet: a number, and then any number for ten ---------------- */
  const TNW = ["one", "ten", "hundred", "thousand"], cntW = (v, n) => `${v} ${TNW[n]}${v === 1 ? "" : "s"}`;
  function stepsTen(add, q, R, set){
    const { c, n, d } = R, sh = k => [...Array(k).fill(0), ...c], ten = z => `${putParts(z, 10, true)}`, at = x => valP(c, x), dn = r6(c.slice(1).reduce((s, v, i) => s + v * Math.pow(10, i), 0)), up = n * 10, lowS = EQ0(terms(c).map(([v, m], i) => (i ? " + " : "") + (m ? v === 1 ? "10" : `${v} × 10` : v)).join("")), lowV = c.reduce((s, v, i) => s + v * (i ? 10 : 1), 0), long = x => c.reduce((s, v, i) => s + v * (i ? x : 1), 0), top = `${powH(d)}`;
    add("parts", "Powers of ten", "Each kind of block is worth ten of the kind before it.", { ask:askD(`Which one is ${big(n)}?`, [[EQ0(ten(c)), Yes(`${listAnd(terms(c).map(([v, m]) => cntW(v, m)))}.`)], [lowS, `That is ${big(lowV)}. A ${TNW[d]} is ${EQ0(`10${d > 1 ? `<sup>${d}</sup>` : ""}`)}.`], [EQ0(ten(sh(1))), `That is ${big(up)}. The last digit counts ones, not tens.`]]), w:[{ h:EQ0(`${big(n)} = ${ten(c)}`), gate:"parts" }] });
    const v8 = at(8), l8 = long(8), x8 = EQ0(`${putParts(c, 8, true)} = ${big(v8)}`);
    add("eight", "Make every ten an eight", `The digits are the same: ${listAnd(c.slice().reverse().map(String))}. Now a long block is only 8 ones.`, { ask:askD(`How many ones are there now?`, [[big(v8), Yes(EQ0(`${putParts(c, 8)} = ${big(v8)}`) + ".")], [big(n), `That was with tens. A long block has 8 ones now, not 10.`], [big(l8), d > 2 ? `Look at the big blocks. A cube is ${EQ0("8 × 8 × 8 = 512")} ones, and a square is 64.` : `Look at the squares. Each one is 8 by 8, so it is 64 ones.`]], { ms:1500 }), w:[{ h:x8, gate:"eight" }] });
    const vh = at(100), s1 = valP(c.map((v, i) => i === d ? v / 10 : v), 100), s2 = n * 100;
    add("hund", "Make every ten a hundred", `Now the long block is 100 ones, and the ${d > 2 ? "cube" : "square"} is 100 by 100${d > 2 ? " by 100" : ""}.`, { ask:askD("How many ones are there now?", [[big(vh), Yes(`${EQ0(`${putParts(c, 100)} = ${big(vh)}`)}. You can still see the digits in it.`)], [big(s1), `${EQ0(`100<sup>${d}</sup> = ${big(Math.pow(100, d))}`)}, and there ${c[d] === 1 ? "is 1" : `are ${c[d]}`} of those.`], [big(s2), `That is ${big(n)} hundreds. The ones are still only ones.`]], { ms:1500 }), w:[{ h:EQ0(`${putParts(c, 100, true)} = ${big(vh)}`), gate:"hund" }] });
    add("any", "Any number for ten", `Let x stand for any number at all.`, { ask:askD(`Which one tells you how many ones there are, whatever x is?`, [[polH(c), Yes(`put 10, 8 or 100 in for x and you get the three answers you have seen.`)], [EQ0(`${big(n)}${X_}`), `At x = 10 that is ${big(n * 10)}, not ${big(n)}.`], [EQ0(terms(c).map(([v, m], i) => (i ? " + " : "") + terB(v, Math.min(m, 1), 1)).join("")), d > 2 ? `Look at the cubes: each is x by x by x, so it is ${EQ0(powH(3))} ones.` : `Look at the squares: each is x by x, so it is ${EQ0(powH(2))} ones.`]], { ms:1700 }), w:[{ h:defH("P", polH(c)), ans:true, gate:"any" }, SENT(`This is a <b>polynomial</b>: numbers times powers of x, added together.`, { gate:"any" })] });
    if(set.what){
      add("digits", "What can the numbers be?", "The numbers in front of the powers are called coefficients.", { ask:askD(`In ${big(n)}, each digit is from 0 to 9. What can the numbers in front be in a polynomial?`, [[`Any numbers: 12, −4, ½, ${EQ0(RAD(2))}`, Yes("we don’t know what x is, so there is no reason to stop at 9. A coefficient can be any real number.")], ["Only 0 to 9", "That is for tens, because 10 ones make a ten. We don’t know how many ones make an x."], ["Only whole numbers", "Half of a square is ½x². It still belongs in the x² column."]]), w:[SENT("The numbers in front (the <b>coefficients</b>) can be any real numbers.", { gate:"digits" })] });
      add("powers", "What can the powers be?", "The columns are ones, x, x², x³ and so on.", { ask:askD("Which one has no column?", [[EQ0(FR(1, X_)), Yes(`${EQ0(`${FR(1, X_)} = ${powH(-1)}`)}. It would go after the ones, as tenths do. A polynomial stops at the ones.`)], [EQ0(powH(5)), "It has a column. It is further to the left."], [EQ0("7"), "That is 7 ones. It goes in the ones column."]]), w:[SENT("The powers are 0, 1, 2, 3 and so on. A number on its own has the power 0.", { gate:"powers" })] });
    }
    add("live", "Explore", "Slide x. Click a column to change its number.", liveD());
  }

  /* ---------------- tab 1: is it a polynomial? ---------------- */
  const sayX = z => z.ok ? whyYes(z) : z.bad[0].h;
  function pairAsk(P){
    const [A, B] = P, ok = A.ok ? B.ok ? "c" : "a" : B.ok ? "b" : "d", both = `A: ${sayX(A)}<br>B: ${sayX(B)}`, one = { a:B.ok ? "Look at B again." : "Look at A again.", b:A.ok ? "Look at A again." : "Look at B again.", c:A.ok ? "Look at B again." : "Look at A again.", d:A.ok ? "Look at A again." : "Look at B again." };
    const w = {}; "abcd".split("").forEach(v => { if(v === ok) w[v] = `Yes.<br>${both}`; else { const x = v === "a" ? [A.ok, !B.ok] : v === "b" ? [!A.ok, B.ok] : v === "c" ? [A.ok, B.ok] : [!A.ok, !B.ok], z = !x[0] ? ["A", A] : ["B", B]; w[v] = `Look at ${z[0]} again. ${sayX(z[1])}`; } });
    return { ok, w };
  }
  const recX = z => `${z.ok ? `<b class="tkY">✓</b>` : `<b class="tkN">✗</b>`} ${z.h}`;
  function stepsSort(add, q, R, set){
    R.P.forEach((P, i) => { const a = pairAsk(P); add("p" + i, ["Polynomial or not?", "Another pair", "One more pair"][i], "Does every part have a column? The columns are ones, x, x², x³ and so on.", { ask:{ q:"Which is a polynomial?", ms:1500, ok:a.ok, keep:true, opts:[["a", "Only A"], ["b", "Only B"], ["c", "Both"], ["d", "Neither"]], why:a.w }, w:P.map(z => ({ h:recX(z), gate:"p" + i })) }); });
    const fr = q.l === "mild" ? `${EX("x/2").h} is a polynomial: it is ½x.` : `${EX(q.l === "med" ? "x²/3 − x" : "√3x − 1").h} is a polynomial. The ${q.l === "med" ? "⅓" : EQ0(RAD(3))} is only a number in front.`;
    add("rule", "What do they all have?", "Look at the powers in each list.", { ask:askD("What makes an expression a polynomial?", [["Every power of x is 0, 1, 2, 3, …", Yes("each part is a number times one of those powers, and the parts are added or taken away.")], ["It has no fractions or roots", fr], ["It has more than one term", `${EX("7").h} is a polynomial, and so is ${EX("x²").h}.`]]), w:[{ h:EQ0(`<i class="lv">a<sub>n</sub></i>${X_}<sup><i class="lv">n</i></sup> + … + <i class="lv">a</i><sub>2</sub>${X_}<sup>2</sup> + <i class="lv">a</i><sub>1</sub>${X_} + <i class="lv">a</i><sub>0</sub>`), ans:true, gate:"rule" }, SENT(`Here ${LV("n")} is 0, 1, 2, 3, … and each <i class="lv">a</i> is a real number.`, { gate:"rule" })] });
    add("live", "Explore", "Build your own. Does it stay a polynomial?", liveD());
  }
  function stepsOne(add, q, R, set){
    const z = R.z; add("is", "Polynomial or not?", "Does every part have a column? The columns are ones, x, x², x³ and so on.", { ask:{ q:"Is it a polynomial?", ms:1500, ok:z.ok ? "a" : "b", keep:true, opts:[["a", "Yes"], ["b", "No"]], why:z.ok ? { a:Yes(sayX(z)), b:`Look again. ${sayX(z)}` } : { a:`Look again. ${sayX(z)}`, b:`Yes, that is right: it isn’t one. ${sayX(z)}` } }, w:[{ h:recX(z), gate:"is" }].concat(z.ok && !sameTxt(z) ? [{ h:EQ0(`${z.h} = ${polH(z.c)}`), gate:"is" }] : []) });
    add("live", "Explore", "Build your own. Does it stay a polynomial?", liveD());
  }
  const sameTxt = z => z.h.replace(/<[^>]+>|\s/g, "") === polH(z.c).replace(/<[^>]+>|\s/g, "");

  /* ---------------- tab 2: the names of the parts ---------------- */
  const recN = (n, v, g, o) => Object.assign({ h:`<span class="nmL">${n}</span> ${v}`, gate:g }, o || {});
  function degAsk(d, T, L){ return askD("What is the degree?", [[String(d), Yes(`the degree is the highest power of x, and that is ${d}.`)], [String(T), `That is how many terms there are. The degree is the highest power of x.`], [cfT(L), `That is the number in front of ${EQ0(powH(d))}. The degree is the power.`], [String(d + 1), `Look at the powers: the highest one is ${d}.`], [String(d - 1), `Is there a power higher than ${d - 1}?`]]); }
  const monAsk = (R, c) => { const L = R.lead[0], t = cfT(L), one = terms(c).find(([v, n]) => n && n < R.d && Math.abs(v - 1) < 1e-9); return askD("Is it monic?", R.mono ? [["Yes: the leading coefficient is 1", Yes(`${EQ0(powH(R.d))} means ${EQ0(`1${powH(R.d)}`)}. A monic polynomial has a leading coefficient of 1.`)], [`No: there is no number in front of ${EQ0(powH(R.d))}`, `No number in front means 1: there is one ${EQ0(powH(R.d))}.`], [`No: the other coefficients aren’t all 1`, "Only the leading coefficient matters."]] : [[`No: the leading coefficient is ${t}`, `Yes, that is right: it would have to be 1. This polynomial is <b>non-monic</b>.`], one ? [`Yes: ${EQ0(powH(one[1]))} has no number in front`, `${EQ0(powH(one[1]))} isn’t the leading term. Look at ${terH(L, R.d)}.`] : [`Yes: it has only one ${EQ0(powH(R.d))} term`, `That is always so. The number in front of it has to be 1.`], Math.abs(L + 1) < 1e-9 ? [`Yes: there is no number in front of ${EQ0(powH(R.d))}`, `There is a minus sign, so the number in front is ${MINUS}1.`] : [`Yes: ${cfT(L)} is a whole number`, "Monic means that the leading coefficient is 1."]]); };
  function stepsNames(add, q, R, set){
    const { c, d, T, lead } = R, jum = !!q.ord, F = T[0], byBig = T.slice().sort((a, b) => Math.abs(b[0]) - Math.abs(a[0]))[0], P = defH("P", polH(c));
    const no = ([v, n]) => n === 0 ? `${terH(v, n)} has no x at all.` : `Its power is ${n}. Another term has a higher power.`;
    add("lead", "Which term leads?", jum ? "The terms can be written in any order." : "In a number, the first digit is worth the most. Which part leads here?", { ask:askD("Which is the leading term?", [[terH(...lead), Yes(`${EQ0(powH(d))} is the highest power${jum ? ", wherever it is written" : ""}.`)], [terH(...F), F[1] === d ? "" : `It is written first, but the leading term is the one with the highest power.`], byBig[1] !== d ? [terH(...byBig), byBig[1] ? `It has the biggest number in front, but its power is ${byBig[1]}. Look for the highest power.` : `It is the biggest number, but it has no x at all. Look for the highest power.`] : null].concat(T.filter(t => t[1] !== d).map(t => [terH(...t), no(t)])).concat([[cfT(lead[0]), `That is only the number in front. The term has its ${EQ0(powH(d))} too.`]])), w:[recN("leading term", terH(...lead), "lead")] });
    add("order", "Highest power first", jum ? `Each term moves to its own column. Its sign goes with it.` : `Each term has a column, as each digit has.`, { dur:2200, say:() => jum ? `${P}<br><small>The same polynomial, in order</small>` : `${P}<br><small>${c.slice().reverse().map(cfT).join(", ")} are the coefficients</small>`, w:[{ h:P }] });
    add("deg", "The degree", "Look at the powers, not the numbers in front.", { ask:degAsk(d, T.length, lead[0]), w:[recN("degree", String(d), "deg")] });
    const L = lead[0], lt = cfT(L), u1 = Math.abs(Math.abs(L) - 1) < 1e-9;
    add("lc", "The leading coefficient", "A coefficient is the number in front of a power of x.", { ask:askD("What is the leading coefficient?", [[lt, u1 ? Yes(L > 0 ? `${EQ0(powH(d))} is ${EQ0(`1${powH(d)}`)}. We don’t write the 1.` : `${EQ0(`${MINUS}${powH(d)}`)} is ${EQ0(`${MINUS}1${powH(d)}`)}. The minus belongs to it.`) : Yes(`it is the number in front of ${EQ0(powH(d))}.`)], [terH(...lead), "That is the leading term. The coefficient is only the number in front."], F[1] !== d ? [cfT(F[0]), `That is the number in front of the term written first.`] : null, L < 0 ? [cfT(-L), "Its sign goes with it."] : null, [String(d), "That is the degree: the power, not the number in front."], u1 ? ["0", `${EQ0(`0${powH(d)}`)} would be nothing at all.`] : null, [cfT(cfAt(c, 0) || 5), "Look at the highest power."]], { n:4 }), w:[recN("leading coefficient", lt, "lc")] });
    const mid = powsOf(d).filter(n => n && n < d), zer = mid.find(n => !cfAt(c, n)), n1 = zer != null ? zer : (mid.find(n => Math.abs(Math.abs(c[n]) - 1) < 1e-9) || mid.find(n => c[n] < 0) || mid[0]), v1 = cfAt(c, n1), nm = EQ0(powH(n1));
    if(n1) add("cf", "Another coefficient", `Look in the ${colN(n1)}.`, { ask:askD(`What is the coefficient of ${nm}?`, v1 === 0 ? [["0", Yes(`there are no ${nm} terms. The column is still there, as in 305.`)], ["1", `${terH(1, n1)} would be written. There is no ${nm} term here.`], ["It doesn’t have one", `Its coefficient is 0. Nothing in a column is 0, as in 305.`]] : [[cfT(v1), Math.abs(v1) === 1 ? Yes(v1 > 0 ? `${nm} is ${EQ0(`1${powH(n1)}`)}.` : `${terH(v1, n1)} is ${EQ0(`${MINUS}1${powH(n1)}`)}.`) : v1 < 0 ? Yes(`the minus sign belongs to it.`) : Yes(`it is the number in front of ${nm}.`)], v1 < 0 ? [cfT(-v1), "Its sign goes with it."] : null, [terH(v1, n1), "That is the whole term. The coefficient is only the number in front."], v1 === 1 ? ["0", `There is one ${nm}, so it is not 0.`] : null, [String(n1), n1 === 1 ? "That is the power of x." : "That is the power."], [cfT(cfAt(c, 0) || lead[0]), `That is in another column.`]]), w:[recN(`coefficient of ${nm}`, cfT(v1), "cf")] });
    const c0 = R.con; add("con", "The constant term", "It has no x, so it never changes, whatever x is.", { ask:askD("What is the constant term?", c0 === 0 ? [["0", Yes("there is nothing in the ones column.")], [cfT(cfAt(c, 1)), `That is the number in front of x.`], [cfT(lead[0]), "That is the leading coefficient."], ["It doesn’t have one", "The ones column is empty, so its number is 0."]] : [[cfT(c0), Yes(`it is in the ones column, on its own.`)], c0 < 0 ? [cfT(-c0), "Its sign goes with it."] : null, [cfT(cfAt(c, 1) || lead[0]), cfAt(c, 1) ? "That is the number in front of x." : "That is the leading coefficient."], [cfT(lead[0]), "That is the leading coefficient."], ["0", "There is a term with no x."]]), w:[recN("constant term", cfT(c0), "con")] });
    add("mon", "Monic?", "Monic means that the leading coefficient is 1.", { ask:monAsk(R, c), w:[recN("monic?", R.mono ? "yes" : "no, non-monic", "mon", { ans:true })] });
    add("live", "Explore", "Click a column to change its number. Watch the names.", liveD());
  }
  /* Spicy: a product. Its leading and constant terms, before it is multiplied out */
  function stepsProd(add, q, R, set){
    const { A, B } = q, da = degP(A), db = degP(B), la = A[da], lb = B[db], { c, d, lead } = R, fa = terms(A, q.A.ordA)[0]; const E = EQ0(`${brH(A)}${brH(B)}`), T = v => terH(...v), N = v => terN(...v);
    add("lead", "Without multiplying it all out", "Which two terms make the highest power?", { ask:askD("What is the leading term?", [[T(lead), Yes(`${EQ0(`${N([la, da])} × ${N([lb, db])}`)}. Nothing else can make a power as high as ${d}.`)], [T([la * lb, da * db === d ? d + 1 : da * db]), `Add the powers: ${EQ0(`${powH(da)} × ${powH(db)} = ${powH(d)}`)}.`], [T([la + lb, d]), `Multiply the numbers in front: ${EQ0(`${nb(la)} × ${nb(lb)} = ${cfT(la * lb)}`)}.`], [T([lb, db]), `That is only from the second bracket.`]], { n:4 }), w:[recN("leading term", EQ0(`${N([la, da])} × ${N([lb, db])} = ${T(lead)}`), "lead")] });
    add("deg", "The degree", "One bracket has degree " + da + " and the other has degree " + db + ".", { ask:askD("What is the degree of the product?", [[String(d), Yes(`when you multiply, the powers add: ${EQ0(`${da} + ${db} = ${d}`)}.`)], [String(da * db), `When you multiply powers of x, you add: ${EQ0(`${powH(da)} × ${powH(db)}`)}.`], [String(Math.max(da, db)), `${EQ0(`${powH(da)} × ${powH(db)}`)} is higher than either of them.`], [String(d + 1), `Look at ${T(lead)}.`]]), w:[recN("degree", EQ0(`${da} + ${db} = ${d}`), "deg")] });
    const a0 = cfAt(A, 0), b0 = cfAt(B, 0), k = R.con; add("con", "The constant term", "Which two terms leave no x?", { ask:askD("What is the constant term?", [[cfT(k), Yes(k ? EQ0(`${nb(a0)} × ${nb(b0)} = ${cfT(k)}`) + "." : `${!a0 ? "the first" : "the second"} bracket has no constant, so every term of the product has an x.`)], k ? [cfT(-k), `Check the signs: ${EQ0(`${nb(a0)} × ${nb(b0)}`)}.`] : [cfT(a0 || b0), "It gets multiplied by a term with an x."], [cfT(a0 + b0), "Multiply them, don’t add."], [cfT(a0 || b0), "That is from one bracket. Multiply it by the other constant."], ["1", "Multiply the two constants."]]), w:[recN("constant term", k ? EQ0(`${nb(a0)} × ${nb(b0)} = ${cfT(k)}`) : "0", "con")] });
    add("mon", "Monic?", "Monic means that the leading coefficient is 1.", { ask:monAsk(R, c), w:[recN("monic?", R.mono ? "yes" : "no, non-monic", "mon")] });
    add("full", "Multiply it out to check", "The first and last terms are what you said.", { dur:1800, say:() => `${prodS(A, B)}<br>${EQ0(`= ${polH(c)}`)}`, w:[{ h:E }, { h:EQ0(`= ${polH(c)}`), ans:true }] });
    add("live", "Explore", "Click a column to change its number. Watch the names.", liveD());
  }

  /* ---------------- tab 3: put a number in ---------------- */
  const wList = (d, x) => powsOf(d).map(n => z0(r6(Math.pow(x, n)))), LST = a => EQ0(a.map(nu).join(", ").replace(/, /g, ",&nbsp; "));
  function headAsk(d, x){
    const R0 = wList(d, x), P = powsOf(d), tm = P.map(n => n ? r6(n * x) : 1), z1 = R0.map((v, i) => P[i] ? v : 0), L = [[LST(R0), Yes(x === 10 ? "the place values you know." : d > 2 || x < 0 || !isInt(x) ? `${EQ0(`${nbp(x)}<sup>${d}</sup> = ${nu(R0[0])}`)}, and the ones column is always 1.` : `${EQ0(`${nb(x)} × ${nb(x)} = ${nu(R0[0])}`)}, and the ones column is always 1.`)]];
    if(x < 0){ L.push([LST(R0.map((v, i) => P[i] && P[i] % 2 === 0 ? -v : v)), `${EQ0(`(${nu(x)})<sup>2</sup> = (${nu(x)}) × (${nu(x)}) = ${nu(x * x)}`)}. Two negatives make a positive.`]); L.push([LST(R0.map(Math.abs)), `${EQ0(`${X_} = ${nu(x)}`)} is negative, so its column is worth ${nu(x)}.`]); }
    L.push([LST(tm), `${EQ0(`${nbp(x)}<sup>${d}</sup>`)} is ${EQ0(Array(d).fill(nb(x)).join(" × "))}, not ${EQ0(`${d} × ${nb(x)}`)}.`]); L.push([LST(z1), "The ones column is always worth 1, whatever x is."]); L.push([LST(P.map(n => n ? x : 1)), "Each column is x times the one to its right."]);
    return askD(`${EQ0(`${X_} = ${nu(x)}`)}. What is each column worth?`, L, { ms:1200 });
  }
  function sumAsk(c, x){
    const r = valP(c, x), W = EQ0(`${wortH(c, x)} = ${nu(r)}`), D = degP(c), s1 = r6(c.reduce((s, v, n) => s + (n ? Math.sign(v) * Math.pow(Math.abs(v) * x, n) : v), 0)), s2 = r6(c.reduce((s, v, n) => s + Math.abs(v) * Math.pow(x, n), 0)), s3 = r6(r - cfAt(c, 0)), s4 = r6(c.reduce((s, v, n) => s + v * (x < 0 ? Math.abs(Math.pow(x, n)) : n * x || (n ? 0 : 1)), 0)), n1 = terms(c).find(([v, n]) => n > 1 && Math.abs(v) !== 1);
    return askD(`What is ${EQ0(PX("P", nu(x)))}?`, [[nu(r), Yes(W + ".")], n1 ? [nu(s1), `The power belongs to x only: ${EQ0(`${terB(n1[0], n1[1], 1)}`)} is ${EQ0(`${cfT(Math.abs(n1[0]))} × ${nbp(x)}<sup>${n1[1]}</sup>`)}.`] : null, c.some(v => v < 0) ? [nu(s2), "Check the signs: some columns are taken away."] : null, [nu(s4), x < 0 ? "Check the signs of the columns." : `Use what each column is worth: ${wList(D, x).map(nu).join(", ")}.`], [nu(s3), `Don’t forget the constant term, ${cfT(cfAt(c, 0))}.`], [nu(r6(r + (cfAt(c, 1) || 1))), "Add the columns again."], [nu(r6(r - 1)), "Add the columns again."]], { ms:1500 });
  }
  const putW = (c, x, g) => [{ h:EQ0(`${PX("P", nu(x))} = ${putParts(c, x, true)}`), gate:g }, { h:EQ0(`<span class="ind">=</span> ${wortH(c, x)}`), gate:g }, { h:EQ0(`<span class="ind">=</span> ${nu(valP(c, x))}`), ans:true, gate:g }];
  function stepsPut(add, q, R, set){
    const { c, d } = R, [a, b] = q.v, A = EQ0(PX("P", nu(a)));
    if(set.what) add("what", "What does it ask?", `${EQ0(PX("P"))} is read “P of x”. P is the polynomial’s name.`, { ask:askD(`What does ${A} tell you to do?`, [[`Put ${nu(a)} in place of every x`, Yes(`${A} is the value of the polynomial when ${EQ0(`${X_} = ${nu(a)}`)}.`)], [`Multiply P by ${nu(a)}`, `P is a name, not a number. Read it as “P of ${nu(a)}”.`], [`Make the polynomial equal to ${nu(a)}`, `The ${nu(a)} goes in for x. It is not the answer.`]]), w:[SENT(`${A} is the value of ${EQ0(PX("P"))} when ${EQ0(`${X_} = ${nu(a)}`)}.`, { gate:"what" })] });
    add("heads", `Make x equal to ${nu(a)}`, a === 10 ? "The columns become the place values you know." : "Each column is worth a power of x.", { ask:headAsk(d, a) });
    add("sum", `Find ${A}`, "How many in each column, times what the column is worth.", { ask:sumAsk(c, a), w:putW(c, a, "sum") });
    add("heads2", `Now make x equal to ${nu(b)}`, b < 0 ? "Put brackets round a negative number before you use a power." : "The same polynomial, with a new number put in.", { ask:headAsk(d, b) });
    add("sum2", `Find ${EQ0(PX("P", nu(b)))}`, "The numbers in the columns haven’t changed. What they are worth has.", { ask:sumAsk(c, b), w:putW(c, b, "sum2") });
    if(set.what){
      const c0 = cfAt(c, 0), s = valP(c, 1), t = cfT(c0); add("zero", "Make x equal to 0", "Every column except the ones is worth 0.", { ask:askD(`What is ${EQ0(PX("P", 0))}?`, [[t, Yes(`only the constant term is left.`)], ["0", `The ones column is still worth 1, and its number is ${t}.`], [nu(s), `That is ${EQ0(PX("P", 1))}. At x = 0, the other columns are worth nothing.`], [nu(r6(s - c0)), "Look at the ones column."], [nu(r6(c0 + 1)), "Every column with an x is worth 0 now."]]), w:[{ h:EQ0(`${PX("P", 0)} = ${t}`), gate:"zero" }] });
      if(q.l !== "sweet") add("uno", "Make x equal to 1", "Every column is worth 1.", { ask:askD(`What is ${EQ0(PX("P", 1))}?`, [[nu(s), Yes(`${EQ0(`${wortH(c, 1)} = ${nu(s)}`)}. Just add the coefficients.`)], [t, `That is ${EQ0(PX("P", 0))}. Now every column is worth 1.`], [nu(r6(c.reduce((z, v) => z + Math.abs(v), 0))), "Check the signs."], [nu(r6(s - c0)), "Don’t forget the constant term."], [nu(r6(terms(c).reduce((z, t) => z * t[0], 1))), "Add the coefficients, don’t multiply them."], [nu(r6(s - 1)), "Add the coefficients again."]]), w:[{ h:EQ0(`${PX("P", 1)} = ${wortH(c, 1)} = ${nu(s)}`), gate:"uno" }] });
    }
    add("live", "Explore", "Slide x. Click a column to change its number.", liveD());
  }
  /* one coefficient is missing: k */
  const kc = "k", K_ = LV("k"), terK = (c, k, x) => powsOf(c.length - 1).filter(n => n === k || cfAt(c, n)).map((n, i) => { const v = c[n]; return n === k ? (i ? " + " : "") + (x == null ? K_ + (n ? powH(n) : "") : null) : signHO(v, !i) + terB(v, n, 1); });
  function eqK(c, k, x, r, o){ o = o || {}; return EQ0(powsOf(c.length - 1).filter(n => n === k || cfAt(c, n)).map((n, i) => { const w = r6(Math.pow(x, n)); if(n === k){ const z = o.lone ? 1 : w; return signHO(z, !i) + (Math.abs(z) === 1 ? "" : nu(Math.abs(z))) + K_; } const z = r6(c[n] * w); return signHO(z, !i) + nu(Math.abs(z)); }).join("") + ` = ${nu(r)}`); }
  function stepsUnk(add, q, R, set){
    const { c, d, r } = R, k = q.k, x = q.v, w = r6(Math.pow(x, k)), rest = r6(r - c[k] * w), v = c[k];
    add("heads", `Make x equal to ${nu(x)}`, "Each column is worth a power of x.", { ask:headAsk(d, x) });
    add("eq", "Write what you know", `${EQ0(`${PX("P", nu(x))} = ${nu(r)}`)} says that the columns add up to ${nu(r)}.`, { ask:askD("Which equation is it?", [[eqK(c, k, x, r), Yes(`${K_} is in the ${colN(k)}, and that is worth ${nu(w)}.`)], [Math.abs(w) !== 1 ? eqK(c, k, x, r, { lone:true }) : eqK(c.map((z, i) => i === k ? z : i % 2 ? -z : z), k, x, r), Math.abs(w) !== 1 ? `${K_} is multiplied by what its column is worth, ${nu(w)}.` : `Check the signs: ${EQ0(`(${nu(x)})<sup>3</sup> = ${nu(Math.pow(x, 3))}`)}.`], [eqK(c, k, x, x), `${nu(x)} is what goes in. ${nu(r)} is what comes out.`]]), w:[{ h:eqK(c, k, x, r), gate:"eq" }] });
    add("sol", `Find ${K_}`, "Solve it as you solve any equation.", { ask:askD(`What is ${K_}?`, [[cfT(v), Yes(`${EQ0(`${Math.abs(w) === 1 ? (w < 0 ? MINUS : "") : nu(w)}${K_} = ${nu(r)} ${rest < 0 ? "+" : MINUS} ${nu(Math.abs(rest))} = ${nu(r6(r - rest))}`)}.`)], [cfT(-v || 1), "Check the sign."], [cfT(r6(r - rest)) === cfT(v) ? cfT(r6(r + rest)) : cfT(r6(r - rest)), Math.abs(w) === 1 ? "Take the other numbers to the right-hand side with care." : `That is ${EQ0(`${nu(w)}${K_}`)}. Divide by ${nu(w)}.`], [cfT(v + 1), "Put it back in and check."]]), w:[{ h:EQ0(`${K_} = ${cfT(v)}`), ans:true, gate:"sol" }] });
    add("chkk", "Put it back in", "Check that it gives the right answer.", { dur:1600, say:`${EQ0(`${PX("P", nu(x))} = ${wortH(c, x)} = ${nu(r)}`)}&nbsp;✓`, w:[{ h:defH("P", polH(c)) }] });
    add("live", "Explore", "Slide x. Click a column to change its number.", liveD());
  }

  /* ---------------- tab 4: add and take away ---------------- */
  const catH = L => EQ0(L.filter(z => z[0]).map(([v, n], i) => signHO(v, !i) + terB(v, n, 1)).join("")), nameC = (m, f) => EQ0(`${m === 1 ? "" : m === -1 ? MINUS : cfT(m)}${PX(f)}`), sumN = (m, n) => EQ0(`${m === 1 ? "" : cfT(m)}${PX("P")} ${n < 0 ? MINUS : "+"} ${Math.abs(n) === 1 ? "" : cfT(Math.abs(n))}${PX("Q")}`), sgn = v => v < 0 ? `(${cfT(v)})` : cfT(v);
  function chkSum(q, R){ const a = valP(q.p, 10), b = valP(q.q, 10), r = valP(R.r, 10), t = (m, v) => (Math.abs(m) === 1 ? "" : `${cfT(Math.abs(m))} × `) + nb(v); return `${t(R.m, a)} ${R.n < 0 ? MINUS : "+"} ${t(R.n, b)} = ${big(r)}`; }
  function stepsSum(add, q, R, set){
    const { m, n, r, d, mp, nq, sub, two } = R, p = q.p, u = q.q, N = sumN(m, n), P = powsOf(d);
    const zq = P.find(i => i < degP(u) && !cfAt(u, i) && cfAt(p, i)), zp = P.find(i => i < degP(p) && !cfAt(p, i) && cfAt(u, i)), gap = zq != null ? ["Q", u, zq] : zp != null ? ["P", p, zp] : null;
    if(gap){ const [f, c, i] = gap, nx = powsOf(i).slice(1).find(j => cfAt(c, j)); add("miss", "Line up the columns", "Same powers go under each other.", { ask:askD(`${EQ0(PX(f))} has no ${i ? EQ0(powH(i)) : "constant"} term. What goes in its ${colN(i)}?`, [["0", Yes(`there are none, so 0 keeps the place, as in ${i ? 305 : 350}.`)], i === 0 ? [cfT((f === "Q" ? p : u)[0]), `That is the constant term of ${f === "Q" ? "P" : "Q"}.`] : [cfT(cfAt(c, nx == null ? 0 : nx)), `That belongs in the ${colN(nx == null ? 0 : nx)}. It can’t move along.`], ["1", `Then ${EQ0(PX(f))} would have ${i ? `an ${EQ0(powH(i))}` : "a 1"} in it.`], [cfT(c[degP(c)]), `That belongs in the ${colN(degP(c))}. It can’t move along.`]]) }); }
    else { const i = P.find(j => j && cfAt(p, j) && cfAt(u, j)), t = terH(p[i], i), o = powsOf(degP(u)).filter(j => j !== i && cfAt(u, j)); add("like", "Line up the columns", "Same powers go under each other.", { ask:askD(`Which part of ${EQ0(PX("Q"))} goes under ${t}?`, [[terH(u[i], i), Yes(`they are both in the ${colN(i)}. They are like terms.`)]].concat(o.map(j => [terH(u[j], j), `That goes in the ${colN(j)}.`])).concat([["Nothing", `${EQ0(PX("Q"))} has ${terH(u[i], i)}. It is the same power of x.`]])) }); }
    if(!(m === 1 && n === 1)){
      const T = terms(p).map(([v, i]) => [m * v, i]), Q1 = terms(u), all = Q1.map(([v, i]) => [n * v, i]), one = Q1.map(([v, i], j) => [j ? v : n * v, i]), none = Q1.map(([v, i]) => [Math.abs(n) * v, i]);
      add("flip", sub ? "Take away all of it" : "Multiply every term", sub ? `${EQ0(PX("Q"))} has ${terms(u).length} terms. Take away every one of them.` : `${sumN(m, n)} means ${cfT(m)} lots of ${EQ0(PX("P"))}, take away ${cfT(-n)} lots of ${EQ0(PX("Q"))}.`, { ask:askD(`Which is the same as ${N}?`, [[catH(T.concat(all)), Yes(sub ? "every term of Q changes its sign. Taking away is adding the opposite." : `every term of Q is multiplied by ${cfT(n)}.`)], [catH(T.concat(one)), sub ? `That takes away only ${terH(...Q1[0])}. All of Q is taken away.` : `Only the first term of Q was multiplied by ${cfT(n)}.`], [catH(T.concat(none)), sub ? "That adds Q." : `That is ${sumN(m, -n)}.`]], { ms:1500 }), w:[{ h:EQ0(`${sub ? `${MINUS}${PX("Q")}` : `${cfT(n)}${PX("Q")}`} = ${polH(nq)}`), gate:"flip" }].concat(m !== 1 ? [{ h:EQ0(`${cfT(m)}${PX("P")} = ${polH(mp)}`), gate:"flip" }] : []) });
    }
    /* usual slips: the powers added as well · only the first term of Q taken away · a gap closed up */
    const both = P.filter(i => i && cfAt(mp, i) && cfAt(nq, i)), dbl = [], bad1 = linP(1, mp, 1, u.map((v, i) => i === degP(u) ? n * v : Math.abs(n) * v)), bad2 = linP(1, mp, -1, nq);
    P.forEach(i => { const v = cfAt(r, i); if(v) dbl[both.includes(i) ? 2 * i : i] = (dbl[both.includes(i) ? 2 * i : i] || 0) + v; }); const D = [...dbl].map(v => v || 0);
    add("cols", "Add each column", n < 0 ? `Add the ${sub ? "opposite" : "two new rows"}, one column at a time.` : "One column at a time.", { ask:askD(`What is ${N}?`, [[polH(r), Yes(`${P.slice().reverse().filter(i => cfAt(mp, i) && cfAt(nq, i)).slice(0, 2).map(i => EQ0(`${cfT(mp[i])} ${nq[i] < 0 ? MINUS : "+"} ${cfT(Math.abs(nq[i]))} = ${cfT(cfAt(r, i))}`)).join(" and ")}${both.length ? ". The powers stay the same" : ""}.`)], n < 0 ? [polH(bad1), `Every term of Q changes, not only the first.`] : null, D.length ? [polH(D), `${terH(1, both[0])} + ${terH(1, both[0])} is ${terH(2, both[0])}. Adding doesn’t change the power.`] : null, [polH(bad2), n < 0 ? `That is ${sumN(m, -n)}.` : `That is ${sumN(m, -n)}.`], [polH(linP(1, r, 1, [0, 1])), `Add the ${colN(1)} again.`]], { ms:1900 }), w:[{ h:EQ0(`${N} = ${polH(r)}`), ans:true, gate:"cols" }] });
    const ten = P.slice().reverse().find(i => cfAt(r, i) >= 10); if(set.what && ten != null && n > 0){ const v = r[ten], A1 = ten ? terH(v, ten) : v + " ones", nx = EQ0(powH(ten + 1)); add("carry", "Do we carry?", `With numbers, ${v} ${TNW[ten]}s is 1 ${TNW[ten + 1]} and ${v - 10} ${v - 10 === 1 ? TNW[ten] : TNW[ten] + "s"}.`, { ask:askD(`We have ${A1}. Do we carry 1 to the next column?`, [["No: we don’t know that ten of them make the next one", Yes(`that is right. It would only work if x were 10. We just write ${ten ? A1 : v}.`)], [`Yes: ${EQ0(`10${ten ? powH(ten) : ""} = ${powH(ten + 1)}`)}`, `Try x = 3: ${ten ? `${EQ0(`10${powH(ten)}`)} is ${10 * Math.pow(3, ten)}` : "10 is 10"}, but ${nx} is ${Math.pow(3, ten + 1)}.`], ["Yes: there can’t be more than 9 in a column", "That is for digits. A coefficient can be any number."]]), w:[SENT(`No carrying: ${A1} can’t be traded for an ${nx}, because x can be any number.`, { gate:"carry" })] }); }
    if(degP(r) < d) add("drop", "What is its degree?", `Both polynomials have degree ${d}.`, { ask:askD(`What is the degree of the answer?`, [[String(degP(r)), Yes(`the ${EQ0(powH(d))} terms add to 0, so the highest power left is ${degP(r)}.`)], [String(d), `The ${EQ0(powH(d))} terms add to 0.`], [String(2 * d), "Adding doesn’t change the powers."]]) });
    if(set.chk) add("chk", "Check with x = 10", "Any number will do. With 10, the columns are place values.", { dur:1800, say:() => `${EQ0(chkSum(q, R))}&nbsp;✓`, w:[{ h:EQ0(`${X_} = 10: ${chkSum(q, R)}`) }] });
    if(set.what && sub) { const o = linP(-1, r, 0, [0]), F = EQ0(PX("Q") + ` ${MINUS} ` + PX("P")); add("swap", "The other way round", `${N} is ${polH(r)}.`, { ask:askD(`What is ${F}?`, [[polH(o), Yes("every sign changes, as with 7 − 3 and 3 − 7.")], [polH(r), "The order matters when you take away: 7 − 3 is 4, but 3 − 7 is −4."], [polH(linP(1, p, 1, u)), "That is adding them."]]), w:[{ h:EQ0(`${F} = ${polH(o)}`), gate:"swap" }] }); }
    add("live", "Explore", "Click a number in the table to change it.", liveD());
  }
  function stepsBack(add, q, R, set){
    const { r } = R, p = q.p, u = q.q, F = EQ0(PX("Q")), i = powsOf(degP(r)).find(j => cfAt(p, j) && cfAt(r, j) && cfAt(u, j)) || 0;
    add("cols", "Work backwards", "In each column, what has to be added to P to make R?", { ask:askD(`What is ${F}?`, [[polH(u), Yes(`in the ${colN(i)}, ${EQ0(`${cfT(p[i])} ${u[i] < 0 ? MINUS : "+"} ${cfT(Math.abs(u[i]))} = ${cfT(r[i])}`)}. ${EQ0(`${PX("Q")} = ${PX("R")} ${MINUS} ${PX("P")}`)}.`)], [polH(linP(1, r, 1, p)), "That is R + P. You need what is added to P to make R."], [polH(linP(1, p, -1, r)), "That is P − R: every sign is the wrong way round."]], { ms:1900 }), w:[{ h:EQ0(`${PX("Q")} = ${PX("R")} ${MINUS} ${PX("P")}`), gate:"cols" }, { h:EQ0(`<span class="ind">=</span> ${polH(u)}`), ans:true, gate:"cols" }] });
    if(set.chk) add("chk", "Check with x = 10", "Any number will do. With 10, the columns are place values.", { dur:1800, say:() => `${EQ0(`${nb(valP(p, 10))} + ${nb(valP(u, 10))} = ${big(valP(r, 10))}`)}&nbsp;✓`, w:[{ h:EQ0(`${X_} = 10: ${nb(valP(p, 10))} + ${nb(valP(u, 10))} = ${big(valP(r, 10))}`) }] });
    add("live", "Explore", "Click a number in the table to change it.", liveD());
  }

  /* ---------------- tab 5: multiply, piece by piece ---------------- */
  const terN = (v, n) => v < 0 ? `(${terH(v, n)})` : terH(v, n);
  const cellsOf = (q, n) => { const L = []; q.a.forEach((v, i) => q.b.forEach((w, j) => { if(i + j === n && v * w) L.push([i, j, v * w]); })); return L.sort((a, b) => b[0] - a[0]); };
  const midPow = (q, R) => powsOf(R.d).filter(n => n && n < R.d).sort((a, b) => cellsOf(q, b).length - cellsOf(q, a).length || b - a)[0];
  const rowH = (q, i) => EQ0(`${terH(q.a[i], i)} × ${brH(q.b)} = ${polH(mulP([...Array(i).fill(0), q.a[i]], q.b))}`);
  function fillEnd(add, q, R, set, known){
    const c = R.c, n = midPow(q, R), L = cellsOf(q, n), E = EQ0(`${brH(q.a)}${brH(q.b)}`), da = degP(q.a), db = degP(q.b);
    add("fill", "Fill in every piece", "Each piece is one side times the other.", { dur:2600, lin:.08, say:() => prodS(q.a, q.b), w:terms(q.a).map(([v, i]) => ({ h:rowH(q, i) })) });
    if(!known){
      if(L.length > 1) add("like", "Find the like terms", "Look for pieces with the same power of x.", { ask:askD("Where are the like terms?", [["On the diagonals", Yes(`${L.slice(0, 2).map(([i, j]) => EQ0(`${terN(q.a[i], i)} × ${terN(q.b[j], j)}`)).join(" and ")} both make ${EQ0(powH(n))}. One power goes down as the other goes up.`)], ["Along each row", `Along a row the powers go down: they are all different.`], ["Down each column", "Down a column the powers go down: they are all different."]], { ms:1300 }) });
      const v = cfAt(c, n), a0 = L[0] ? L[0][2] : 0; add("add", L.length > 1 ? "Add them together" : "Add along a diagonal", `Look along the ${EQ0(powH(n))} diagonal.`, { ask:askD(`What is the ${EQ0(powH(n))} term of the answer?`, [[terH(v, n), Yes(L.length > 1 ? `${EQ0(`${L.map(([i, j, z], t) => signHO(z, !t) + cfT(Math.abs(z))).join("")} = ${cfT(v)}`)}.` : `there is only one ${EQ0(powH(n))} piece.`)], [terH(L.reduce((s, z) => s * z[2], 1), n), "Add the like terms. They were multiplied already."], [terH(v, 2 * n > 6 ? n + 1 : 2 * n), "Adding like terms doesn’t change the power."], [terH(a0, n), "There is another piece on that diagonal."], [terH(v + 1, n), "Add the diagonal again."]]) });
    }
    add("ans", "The answer", "Add along every diagonal.", { dur:1700, say:() => `${prodS(q.a, q.b)}<br>${EQ0(`= ${polH(c)}`)}`, w:[{ h:EQ0(`= ${polH(c)}`), ans:true }] });
    if(set.what && !known){ const F = `${terN(q.a[da], da)} × ${terN(q.b[db], db)}`, a0 = cfAt(q.a, 0), b0 = cfAt(q.b, 0); add("ends", "Say it before you start", `The degree is ${EQ0(`${da} + ${db} = ${da + db}`)}: the powers add.`, { ask:askD("Which parts of the answer could you say straight away?", [["The first and last terms", Yes(`only one piece makes each: ${EQ0(F)} and ${EQ0(`${nb(a0)} × ${nb(b0)}`)}. The corners have no partner on their diagonal.`)], ["The middle terms", "Each of those needs more than one piece."], ["None of them", `Look at the corners of the grid. Is there anything else on their diagonal?`]]), w:[SENT(`The leading terms multiply, and the constants multiply. Degree: ${EQ0(`${da} + ${db} = ${da + db}`)}.`, { gate:"ends" })] }); }
    if(set.chk) add("chk", "Check with x = 10", "The same grid, with numbers.", { dur:1800, say:() => `${EQ0(`${nb(valP(q.a, 10))} × ${nb(valP(q.b, 10))} = ${big(valP(c, 10))}`)}&nbsp;✓`, w:[{ h:EQ0(`${X_} = 10: ${nb(valP(q.a, 10))} × ${nb(valP(q.b, 10))} = ${big(valP(c, 10))}`) }] });
    add("live", "Explore", "Click a term on a side to change it.", liveD());
  }
  /* the piece to try first: not a corner, if there is one */
  const cell0 = q => { const da = degP(q.a), T = powsOf(degP(q.b)).filter(j => q.b[j]); return [da, T[1] != null ? T[1] : T[0]]; };
  function stepsMul(add, q, R, set){
    const [i, j] = cell0(q), v = q.a[i], w = q.b[j], z = v * w;
    add("cell", "Split both sides", [q.a, q.b].some(c => c.some(z => !z)) ? "Each term gets its own row or column. A missing term keeps its place with a 0." : "Each term gets its own row or column, and its own sign.", { ask:askD("What goes in the pink piece?", [[terH(z, i + j), Yes(EQ0(`${terN(v, i)} × ${terN(w, j)} = ${terH(z, i + j)}`) + ".")], j ? [terH(z, i * j === i + j ? i + j + 1 : i * j || i), `Multiplying adds the powers: ${EQ0(`${powH(i)} × ${powH(j)} = ${powH(i + j)}`)}.`] : null, [terH(v + w, i + j), `Multiply ${cfT(v)} and ${cfT(w)}, don’t add them.`], z < 0 ? [terH(-z, i + j), "Check the sign."] : null, [terH(z, Math.max(i, j) === i + j ? i + j + 1 : Math.max(i, j)), `Look at the powers: ${EQ0(`${powH(i)} × ${j ? powH(j) : cfT(w)}`)}.`]]) });
    fillEnd(add, q, R, set, false);
  }
  /* Spicy: the number in the first bracket is missing, but one term of the answer is known */
  function stepsMissA(add, q, R, set){
    const t = q.t, c = R.c, K = LV("a"), a0 = q.a[0], b1 = cfAt(q.b, t), rest = cellsOf(q, t).filter(z => z[0] > 0), rs = rest.reduce((s, z) => s + z[2], 0), v = c[t], sg = rs < 0 ? ` ${MINUS} ${cfT(-rs)}` : ` + ${cfT(rs)}`, lhs = `${Math.abs(b1) === 1 ? (b1 < 0 ? MINUS : "") : cfT(b1)}${K}`;
    add("eq", "Look along one diagonal", `The ${EQ0(powH(t))} term comes only from the pieces on its diagonal.`, { ask:askD("Which equation is it?", [[EQ0(`${lhs}${sg} = ${cfT(v)}`), Yes(`the ${EQ0(powH(t))} pieces are ${EQ0(`${K} × ${terN(b1, t)}`)} and ${rest.map(([i, j]) => EQ0(`${terN(q.a[i], i)} × ${terN(q.b[j], j)}`)).join(" and ")}.`)], [EQ0(`${cfT(rs * b1)}${K} = ${cfT(v)}`), "Those pieces are added together, not multiplied."], [EQ0(`${lhs}${rs < 0 ? ` + ${cfT(-rs)}` : ` ${MINUS} ${cfT(rs)}`} = ${cfT(v)}`), `Check the sign of the second piece.`]]), w:[{ h:EQ0(`${lhs}${sg} = ${cfT(v)}`), gate:"eq" }] });
    add("sol", `Find ${K}`, "Solve it as you solve any equation.", { ask:askD(`What is ${K}?`, [[cfT(a0), Yes(`${EQ0(`${lhs} = ${cfT(v)} ${rs < 0 ? "+" : MINUS} ${cfT(Math.abs(rs))} = ${cfT(v - rs)}`)}.`)], [cfT(v + rs), "Do the opposite to both sides."], [cfT(-a0), "Check the sign."], [cfT(a0 + 1), "Put it back in and check."]]), w:[{ h:EQ0(`${K} = ${cfT(a0)}`), gate:"sol" }] });
    fillEnd(add, q, R, set, true);
  }

  /* =====================================================================
     THE PICTURES
     Colours by power, as the algebra tiles have them: ones amber, x blue, x² purple, x³ teal. Pink: no column, or not known yet
     ===================================================================== */
  /* ---------------- blocks: cubes, squares, long ones, ones ---------------- */
  function blocksS(sp, F, y0, h, c, x, any){
    const u = G.u, D = c.length - 1, big = Math.max(...c.slice(2).concat(1)), cwS = F.cw * .9 / (1 + .15 * Math.min(4, big - 1) + (D > 2 ? .3 : 0)), S1 = Math.max(18, Math.min(h * .74, cwS)), w = S1 / Math.max(any ? 9 : x, 10), s = w * (any ? x : x), grid = !any && w >= 3.2, yb = y0 + h - u * .3, sw = Math.max(1, Math.min(1.8, w * .3 + .6));
    const lines = (X, Y, a, b, na, nb, c) => { let p = ""; if(!grid) return p; for(let i = 1; i < na - .01; i++) p += `M${f1(X + i * w)} ${f1(Y)}v${f1(b)}`; for(let i = 1; i < nb - .01; i++) p += `M${f1(X)} ${f1(Y + i * w)}h${f1(a)}`; return p ? `<path d="${p}" stroke="${c}" stroke-width=".8" stroke-opacity=".45" fill="none"/>` : ""; };
    c.forEach((v, n) => {
      const N = Math.round(v); if(N < 1) return; const cx = F.cx(n); let g = "";
      if(n === 0){ const a = Math.max(w, 3), gp = Math.max(2, a * .28), cols = Math.min(3, N), rows = Math.ceil(N / 3), W = cols * a + (cols - 1) * gp; for(let i = 0; i < N; i++) g += rect(cx - W / 2 + (i % 3) * (a + gp), yb - (Math.floor(i / 3) + 1) * a - Math.floor(i / 3) * gp, a, a, Math.min(2, a * .15), BF[0], BS[0], Math.min(sw, a * .3)); }
      else if(n === 1){ const a = Math.max(w, 2), gp = Math.max(3, Math.min(a * .4, u * .5)), k = Math.min(1, F.cw * .94 / (N * a + (N - 1) * gp)), W = (N * a + (N - 1) * gp) * k; for(let i = 0; i < N; i++){ const X = cx - W / 2 + i * (a + gp) * k; g += rect(X, yb - s, a, s, Math.min(2, a * .15), BF[1], BS[1], Math.min(sw, a * .5)) + lines(X, yb - s, a, s, 1, x, BS[1]); } }
      else { const off = N > 1 ? Math.min(s * .16, (F.cw * .94 - s * (n > 2 ? 1.3 : 1)) / (N - 1)) : 0, dp = n > 2 ? s * .3 : 0, W = s + dp + off * (N - 1); for(let i = N - 1; i >= 0; i--){ const X = cx - W / 2 + (N - 1 - i) * off, Y = yb - s - i * off * .55; if(n > 2) g += `<path d="M${f1(X)} ${f1(Y)}l${f1(dp)} ${f1(-dp)}h${f1(s)}l${f1(-dp)} ${f1(dp)}z" fill="#ccfbf1" stroke="${BS[3]}" stroke-width="${sw}" stroke-linejoin="round"/><path d="M${f1(X + s)} ${f1(Y)}l${f1(dp)} ${f1(-dp)}v${f1(s)}l${f1(-dp)} ${f1(dp)}z" fill="#5eead4" stroke="${BS[3]}" stroke-width="${sw}" stroke-linejoin="round"/>`; g += rect(X, Y, s, s, 1.5, BF[Math.min(n, 3)], BS[Math.min(n, 3)], sw) + lines(X, Y, s, s, x, x, BS[Math.min(n, 3)]); } }
      sp.push(rawS("bk" + n, g, { z:1 }));
    });
    /* how long a side is */
    const top = c.findIndex((v, n) => n === 1 && v > 0) === 1 ? 1 : D; if(c[1] > 0 && s > u * 2.4){ const N = c[1], a = Math.max(w, 2), gp = Math.max(3, Math.min(a * .4, u * .5)), k = Math.min(1, F.cw * .94 / (N * a + (N - 1) * gp)), X = F.cx(1) - (N * a + (N - 1) * gp) * k / 2 - u * .5; if(X - u * 1.6 > F.cx(1) - F.cw / 2) txc(sp, "len", X - u * .1, yb - s / 2, any ? "~x~" : vs(Math.round(x)), u * .95, { a:"end", c:COL.start }); }
  }

  /* ---------------- tab 1, Sweet ---------------- */
  const XT = { card:10, parts:10, eight:8, hund:100, any:"x", digits:"x", powers:"x" };
  const bPut = (c, x) => terms(c).map(([v, n], i) => signO(v, !i) + `[${pcc(n)}]${n ? (Math.abs(v) === 1 ? nb(Math.round(Math.pow(x, n))) : `${cfT(Math.abs(v))} × ${nb(Math.round(Math.pow(x, n)))}`) : cfT(Math.abs(v))}[/]`).join("");
  function scTen(sp, k){
    const R = S.R, u = G.u, live = isLive(k), L = live ? needLive() : null, id = idAt(k), c = live ? L.c : R.c, D = c.length - 1, b = boxNow(k), sl = live ? 1 : pg(k, "live", .1, .7), pw = !live && id === "powers" ? rv(k, "powers") : 0;
    const top0 = live || G.card ? 0 : 0, hh = G.card ? u * 2.1 : u * 2.9, dig = G.card ? u * 1.9 : u * 2.5, tot = G.card ? 0 : u * 2.2, sh = sl * u * 3.9, F = chartF(b, powsOf(D), { y:b.y + top0, hh, ex:pw * Math.min(u * 7, b.w * .2), max:16 }), yB = b.y + b.h - sh - tot - dig, any = v => v === "x";
    /* x now: it slides from the step before */
    const want = live ? L.x : XT[id] != null ? XT[id] : "x", was = live || k === 0 ? want : XT[idAt(k - 1)] != null ? XT[idAt(k - 1)] : "x", nm = v => any(v) ? 9 : v; let x = nm(want); const mv = live || k === 0 ? 1 : ease(seg(G.e, .05, .85)); if(mv < 1 && want !== was){ if(any(want)) x = mv < .35 ? lerp(Math.log(nm(was)), Math.log(5), mv / .35) : mv < .7 ? lerp(Math.log(5), Math.log(12), (mv - .35) / .35) : lerp(Math.log(12), Math.log(9), (mv - .7) / .3), x = Math.exp(x); else x = Math.exp(lerp(Math.log(nm(was)), Math.log(nm(want)), mv)); }
    const N = want, main = n => n === 0 ? "1" : any(N) ? powT(n) : n === 1 ? vs(N) : `${vs(N)}^{${n}}`, sub = n => n < 2 || any(N) ? "" : vs(Math.pow(N, n)); headS(sp, F, { main, sub, subWas:true, yb:yB + dig });
    blocksS(sp, F, F.y + hh, yB - F.y - hh, c, x, any(N) && !live);
    /* how many of each */
    F.P.forEach(n => { const X = F.cx(n); txc(sp, "dg" + n, X, yB + dig * .52, vs(c[n]), G.card ? u * 1.5 : u * 1.75, { c:PC[n] }); if(live){ cellAt(n, X - F.cw / 2, F.y, X + F.cw / 2, yB + dig); if(L.sel === n) ringB(sp, "sel", X - F.cw / 2 + 1.5, yB + u * .1, F.cw - 3, dig - u * .2, COL.live); } });
    if(G.card) return;
    /* what it comes to */
    const n8 = v => `${bPut(c, v)} = ${vs(valP(c, v))}`, tx = live ? `~P~(${vs(L.x)}) = ${vs(valP(c, L.x))}` : ({ parts:n8(10), eight:n8(8), hund:n8(100) })[id] || (atS(k, "any") ? polT(c, { col:1 }) : ""), to = live ? 1 : ["parts", "eight", "hund", "any"].includes(id) ? rv(k, id) : 1; if(tx && to > 0) txc(sp, "tot" + (live ? "L" : id), b.x + b.w / 2, yB + dig + tot * .55, tx, fitF(tx, b.w * .98, u * 1.35), { o:to, fi:[0, .3] });
    /* the column after the ones */
    if(pw > 0){ const X = F.R + u * .7, w = Math.min(u * 6, b.w * .2 - u * .8); sp.push(rawS("px", `<circle cx="${f1(F.R + u * .2)}" cy="${f1(yB + dig * .8)}" r="${f1(u * .26)}" fill="${COL.ink}"/>` + rect(X, F.y, w, hh, u * .5, "#fdf2f8", CB, 2, ` stroke-dasharray="6 5"`) + rect(X, F.y, w, yB + dig - F.y, u * .5, "none", CB, 1.4, ` stroke-dasharray="6 5"`), { z:1, o:pw })); txc(sp, "pxt", X + w / 2, F.y + hh * .5, `~x~${supT(-1)}`, u * 1.3, { c:CB, o:pw }); ["not in a", "polynomial"].forEach((t, i) => txc(sp, "pxu" + i, X + w / 2, F.y + hh + u * (1.6 + i * 1.15), t, fitF(t, w * .94, u * .86, "ui"), { cls:"ui", c:"#9d174d", o:pw })); }
    if(sl > 0) sliderS(sp, F, b.y + b.h - u * 1.9, live ? L : { x:10 }, 2, 16, { o:live ? 1 : sl });
  }

  /* ---------------- tab 1: does every part have a column? ---------------- */
  function exprS(sp, key, a, xc, y, w, fs, o){ const col = o && o.c ? { c:o.c } : {}; let B = exB(a, fs, col); if(B.w > w){ fs *= w / B.w; B = exB(a, fs, col); } const x = xc - B.w / 2, yy = y + (B.u - B.d) / 2; sp.push(rawS(key, B.dr(x, yy), Object.assign({ z:3 }, o || {}))); return { x, w:B.w, y0:yy - B.u, y1:yy + B.d, fs }; }
  function partS(sp, key, bx, z, t, o){
    o = o || {}; const u = G.u, ph = bx.h < u * 9.5, D = Math.max(3, degP(z.c)), wB = Math.min(bx.w * .3, u * 9), hh = Math.min(u * 1.75, bx.h * .19), ch = Math.min(u * 2, bx.h * .22), yC = bx.y + bx.h - hh - ch - u * .7, gd = t > .5, oo = o.o == null ? 1 : o.o;
    sp.push(rawS(key + "bg", rect(bx.x, bx.y, bx.w, bx.h, u * .8, "#fff", gd ? z.ok ? "#86efac" : "#f9a8d4" : "#e2e8f0", gd ? 2.4 : 1.6), { z:0, o:oo }));
    if(o.L) sp.push(rawS(key + "lt", `<rect x="${f1(bx.x + u * .6)}" y="${f1(bx.y + u * .6)}" width="${f1(u * 1.8)}" height="${f1(u * 1.8)}" rx="${f1(u * .5)}" fill="#334155"/><text x="${f1(bx.x + u * 1.5)}" y="${f1(bx.y + u * 1.88)}" text-anchor="middle" class="ui" font-size="${f1(u * 1.15)}" fill="#fff">${o.L}</text>`, { z:2, o:oo }));
    const yE = (bx.y + yC) / 2, E = z.a ? exprS(sp, key + "ex", z.a, bx.x + bx.w / 2, yE, bx.w - u * 6.4, Math.min(u * 2, (yC - bx.y) * .5), { o:oo }) : { x:bx.x + bx.w / 2, w:0 };
    if(t > 0) sp.push(rawS(key + "mk", `<text x="${f1(bx.x + bx.w - u * 1.5)}" y="${f1(bx.y + u * 2.1)}" text-anchor="middle" class="ui" font-size="${f1(u * 1.9)}" fill="${z.ok ? COL.ans : CB}">${z.ok ? "✓" : "✗"}</text>`, { z:3, o:oo * seg(t, .6, 1) }));
    const F = chartF({ x:bx.x + u * .6, w:bx.w - wB - u * 1.6 }, powsOf(D), { y:yC, hh, max:9 }), x1 = bx.x + bx.w - wB - u * .5, tC = seg(t, .1, .6);
    F.P.forEach(n => { const X = F.cx(n), w = F.cw - 3; sp.push(rawS(key + "h" + n, rect(X - w / 2, yC, w, hh, u * .4, PF[n], PC[n], 1.3) + rect(X - w / 2, yC + hh + 2, w, ch, u * .4, "#fff", "#cbd5e1", 1.2), { z:1, o:oo })); txc(sp, key + "p" + n, X, yC + hh / 2, powT(n), Math.min(u * 1.05, hh * .62), { c:PC[n], o:oo }); const v = cfAt(z.c, n); if(t > 0 && v){ const s = cfT(v), yy = lerp(yE, yC + hh + 2 + ch / 2, ease(tC)), rt = /^(−?)(\d*)√(\d+)$/.exec(s); if(rt){ const nT = ["n", null, rt[1] + rt[2]], rA = ["sqrt", ["n", null, rt[3]]]; exprS(sp, key + "c" + n, rt[1] + rt[2] ? ["row", [["txt", rt[1] + rt[2]], rA]] : rA, lerp(bx.x + bx.w / 2, X, ease(tC)), yy, w * .9, Math.min(u * 1.2, ch * .62), { o:oo * seg(t, .05, .35), c:PC[n] }); return; } txc(sp, key + "c" + n, lerp(bx.x + bx.w / 2, X, ease(tC)), yy, s, fitF(s, w * .9, Math.min(u * 1.3, ch * .7)), { c:PC[n], o:oo * seg(t, .05, .35) }); } });
    if(z.bad && z.bad.length){ const s = z.bad.slice(0, 2).map(w => w.t); if(t > 0){ sp.push(rawS(key + "bb", rect(x1, yC, wB, hh + ch + 2, u * .5, "#fdf2f8", CB, 2, ` stroke-dasharray="6 5"`), { z:1, o:oo * seg(t, .3, .7) })); const hT = u * .8, fB = Math.min(u * 1.1, (hh + ch - hT) / (s.length + .5)); txc(sp, key + "bh", x1 + wB / 2, yC + hT * .85, "no column", fitF("no column", wB * .9, u * .78, "ui"), { cls:"ui", c:"#9d174d", o:oo * seg(t, .3, .7) }); s.forEach((h, i) => txc(sp, key + "bt" + i, x1 + wB / 2, yC + hT * 1.4 + (hh + ch - hT * 1.4) * (i + .5) / s.length, h, fitF(h, wB * .92, fB), { c:CB, o:oo * seg(t, .35, .8) })); } }
  }
  function scSort(sp, k){
    const q = S.q, R = S.R, u = G.u, live = isLive(k), id = idAt(k), b = boxNow(k), g = u * .8;
    if(live || id === "live"){ const L = needLive(), z = buildX(L); partS(sp, "bld", { x:b.x, y:b.y + (G.wide ? b.h * .12 : 0), w:b.w, h:Math.min(b.h * (G.wide ? .72 : 1), u * 20) }, z, z.a ? 1 : 0, {}); return; }
    if(q.kind === "one"){ partS(sp, "one", { x:b.x, y:b.y + (G.card ? 0 : b.h * .14), w:b.w, h:Math.min(b.h * (G.card ? 1 : .7), u * 20) }, R.z, k === 0 ? 0 : rv(k, "is"), {}); return; }
    if(id === "rule"){
      const all = R.P.flat(), Y = all.filter(z => z.ok), NO = all.filter(z => !z.ok), t = rv(k, "rule"), hh = u * 2, rh = Math.min(u * 4.6, (b.h - hh - u) / Math.max(Y.length, NO.length)), W = (b.w - g) / 2;
      [[Y, "Polynomials", COL.ans, "#f0fdf4", "#86efac"], [NO, "Not polynomials", "#9d174d", "#fdf2f8", "#f9a8d4"]].forEach(([Lz, h, c, f, st], j) => { const X = b.x + j * (W + g), H = hh + rh * Lz.length + u * .8; sp.push(rawS("rb" + j, rect(X, b.y, W, H, u * .8, f, st, 2), { z:0 })); txc(sp, "rh" + j, X + W / 2, b.y + hh * .6, h, fitF(h, W * .92, u * 1.05, "ui"), { cls:"ui", c }); Lz.forEach((z, i) => { const yc = b.y + hh + rh * (i + .5); exprS(sp, "rx" + j + i, z.a, X + W / 2, yc - (t > 0 ? u * .45 * t : 0), W * .86, Math.min(u * 1.45, rh * .42)); const s = z.ok ? `powers: ${terms(z.c).map(x => x[1]).join(", ")}` : z.bad[0].t; if(t > 0) txc(sp, "rp" + j + i, X + W / 2, yc + rh * .34, s, fitF(s, W * .9, Math.min(u * .82, rh * .24), z.ok ? "ui" : "mt"), { cls:z.ok ? "ui" : "mt", c:z.ok ? COL.ans : CB, o:t }); }); }); return;
    }
    const i = k === 0 ? 0 : +id.slice(1), P = R.P[i], h = Math.min((b.h - g) / 2, u * 13), y0 = b.y + (b.h - 2 * h - g) / 2, t = k === 0 ? 0 : rv(k, id); P.forEach((z, j) => partS(sp, "p" + i + j, { x:b.x, y:y0 + j * (h + g), w:b.w, h }, z, t, { L:"AB"[j] }));
  }

  /* ---------------- tab 2: the parts and their names ---------------- */
  const signPart = (v, lead) => signO(v, lead);
  function lineTok(T, W, fs){ /* the terms on one line: where each one goes */ let L = T.map(([v, n], i) => ({ n, v, h:signPart(v, !i) + terB(v, n) })), w = L.reduce((s, z) => s + txW(z.h, fs), 0); if(w > W){ fs *= W / w; w = W; } let x = -w / 2; L.forEach(z => { z.w = txW(z.h, fs); z.x = x + z.w / 2; x += z.w; }); return { L, fs, w }; }
  function pillS(sp, key, x, y, words, c, o){ const u = G.u, fs = Math.min(u * .84, 17), W = Math.max(...words.map(w => txW(w, fs, "ui"))) + u * 1.1, H = fs * 1.24 * words.length + u * .5, up = o && o.up; x = clamp(x, W / 2 + 4, G.W - W / 2 - 4); const oo = o && o.o == null ? 1 : o ? o.o : 1; sp.push(rawS(key, rect(x - W / 2, y, W, H, u * .55, c) + `<path d="M${f1((o && o.px || x) - u * .5)} ${f1(up ? y + H - .5 : y + .5)}l${f1(u * .5)} ${f1(up ? u * .55 : -u * .55)}l${f1(u * .5)} ${f1(up ? -u * .55 : u * .55)}z" fill="${c}"/>` + words.map((w, i) => `<text x="${f1(x)}" y="${f1(y + u * .25 + fs * (1.0 + i * 1.24))}" text-anchor="middle" class="ui" font-size="${f1(fs)}" fill="#fff">${w}</text>`).join(""), { z:4, o:oo })); return { x0:x - W / 2, x1:x + W / 2, h:H }; }
  function scNames(sp, k){
    const q = S.q, R = S.R, u = G.u, live = isLive(k), L = live ? needLive() : null, id = idAt(k), prod = !!q.A, c = live ? L.c : R.c, D = live ? Math.max(L.D, 1) : R.d, d = degP(c), b = boxNow(k), T = R.T, Ts = terms(c);
    const zf = G.card ? 1 : clamp(b.h / (u * 14.6), 1, 1.32), eh = u * 2.9 * zf, dh = u * 2.2, hh = u * 2.2 * zf, ch = u * 2.7 * zf, tagH = u * 5.4, used = eh + dh + hh + ch + tagH, y0 = b.y + (G.card ? 0 : Math.max(0, Math.min((b.h - used) / 2, u * 3))), F = chartF(b, powsOf(D), { y:y0 + eh + dh, hh, max:9 }), xm = b.x + b.w / 2, fs0 = Math.min(u * 2.2, eh * .7);
    if(prod && !live){ const h = `${brT(q.A)}${brT(q.B)}`; txc(sp, "exp", xm, G.card ? b.y + b.h / 2 : y0 + eh / 2, h, fitF(h, b.w * .96, fs0)); if(G.card) return; const f = pg(k, "full"); if(f > 0){ } }
    else {
      /* the terms: in the order they were written, then highest power first */
      const t = live ? 1 : k === 0 ? 0 : pg(k, "order", .02, .5), A = lineTok(live ? Ts : T, b.w * .96, fs0), B = lineTok(Ts, b.w * .96, fs0), yy = G.card ? b.y + b.h / 2 : y0 + eh / 2, on = t > 0 ? B : A, vt = !live && isS(k, "lead") && ST[k].ask;
      if(!Ts.length) txc(sp, "tk0", xm, yy, "0", fs0); on.L.forEach(z => { const a = A.L.find(s => s.n === z.n) || z, e = B.L.find(s => s.n === z.n), x = xm + lerp(a.x, e.x, ease(t)), fs = lerp(A.fs, B.fs, t), dip = Math.sin(Math.PI * t) * (Math.abs(a.x - e.x) > 4 ? u * 1.1 * (a.x < e.x ? 1 : -1) : 0); txc(sp, "tk" + z.n, x, yy + dip, t > 0 && t < .5 ? z.h : z.h, fs, { c:k >= 1 && !G.card && (live || atS(k, "order")) ? PC[z.n] : COL.ink }); if(vt){ const o = ST[k].ask.opts.find(o => o[1] === shortE(itP(terH(z.v, z.n)))); if(o) cellAt(o[0], x - z.w / 2, yy - u * 1.4, x + z.w / 2, yy + u * 1.4); if(rv(k, "lead") > 0 && z.n === R.d) { const g = z.h[0] === "\u2009" && z.v > 0 ? txW("\u2009+\u2009", fs) : 0; ringB(sp, "ldr", x - z.w / 2 + g - u * .2, yy - fs * .72, z.w - g + u * .4, fs * 1.44, COL.ans, { o:rv(k, "lead") }); } } });
      if(G.card) return;
    }
    const tO = live ? 1 : prod ? pg(k, "lead", 0, .3) : pg(k, "order", .1, .4), cx = F.cx(D), yc = F.y + hh, xo = live || !prod ? pg(k, "order", .35, 1) : 1; if(tO <= 0) return;
    const sub = sp.length; headS(sp, F, { yb:yc + ch }); sp.slice(sub).forEach(s => { s.o = (s.o == null ? 1 : s.o) * tO; s.fi = [0, .01]; });
    const kn = n => !prod || live ? true : n === D ? rv(k, "lead") > 0 : n === 0 ? rv(k, "con") > 0 : pg(k, "full") > 0;
    F.P.forEach(n => { const v = cfAt(c, n), X = F.cx(n), s = cfT(v), ok = kn(n), fs = fitF(s, F.cw * .86, ch * .64); if(!ok){ txc(sp, "cq" + n, X, yc + ch / 2, "?", u * 1.4, { c:COL.faint, o:tO }); return; }
      const oo = live ? 1 : prod ? n === D ? rv(k, "lead") : n === 0 ? rv(k, "con") : seg(pg(k, "full"), .2 + .5 * (D - n) / D, .5 + .5 * (D - n) / D) : seg(xo, 0, .3), z = !live && !prod && isS(k, "order") ? ease(seg(xo, .05, 1)) : 1, y = lerp(y0 + eh / 2, yc + ch / 2, z); txc(sp, "cf" + n, X, y, s, fs, { c:v ? PC[n] : COL.soft, o:oo, fi:[0, .01] }); if(live){ cellAt(n, X - F.cw / 2, F.y, X + F.cw / 2, yc + ch); if(L.sel === n) ringB(sp, "sel", X - F.cw / 2 + 2, yc + 2, F.cw - 4, ch - 4, COL.live); } });
    /* the names */
    const g = (i, f) => { const t = live ? 1 : rv(k, i); if(t > 0) f(t); }, yT = yc + ch + u * .7, nm = live ? d : D;
    if(live && d === 0 && !c[0]) return; g("deg", t => pillS(sp, "tdeg", F.cx(nm), F.y - u * 1.95, [`degree ${nm}`], "#334155", { up:true, o:t }));
    const near = Math.abs(F.cx(nm) - F.cx(0)) < u * 9.5 && nm !== 0 && F.cw * nm < txW("coefficient", Math.min(u * .84, 17), "ui") + u * 1.6;
    g(prod ? "lead" : "lc", t => pillS(sp, "tlc", F.cx(nm), yT, ["leading", "coefficient"], PC[nm], { o:t, px:F.cx(nm) })); if(nm > 0) g("con", t => pillS(sp, "tcon", F.cx(0) + (near ? u * 1.6 : 0), yT + (near ? 0 : 0), ["constant", "term"], PC[0], { o:t, px:F.cx(0) }));
    if(!live && isS(k, "cf")){ const n1 = CFN(R.c, R.d), t = rv(k, "cf"); ringB(sp, "cfr", F.cx(n1) - F.cw / 2 + 2, F.y - 1, F.cw - 4, hh + ch, t > 0 ? COL.ans : CB, { o:1 }); }
    g("mon", t => { const mo = live ? Math.abs(cfAt(c, d) - 1) < 1e-9 && d > 0 : R.mono, h = mo ? "monic ✓" : "non-monic", fs = u * 1.1, x = F.cx(nm), W = txW(h, fs, "ui") + u * 1.2, X = clamp(x, b.x + W / 2, b.x + b.w - W / 2), y = yT + u * 3.1; sp.push(rawS("tmo", rect(X - W / 2, y, W, u * 1.8, u * .9, mo ? "#dcfce7" : "#f1f5f9", mo ? "#16a34a" : "#94a3b8", 1.8) + `<text x="${f1(X)}" y="${f1(y + u * 1.28)}" text-anchor="middle" class="ui" font-size="${f1(fs)}" fill="${mo ? "#166534" : "#334155"}">${h}</text>`, { z:4, o:t })); });
  }
  const CFN = (c, d) => { const mid = powsOf(d).filter(n => n && n < d), z = mid.find(n => !cfAt(c, n)); return z != null ? z : (mid.find(n => Math.abs(Math.abs(c[n]) - 1) < 1e-9) || mid.find(n => c[n] < 0) || mid[0]); };

  /* ---------------- tab 3: what each column is worth ---------------- */
  function scPut(sp, k){
    const q = S.q, R = S.R, u = G.u, live = isLive(k), L = live ? needLive() : null, id = idAt(k), unk = q.k != null && !live, c = live ? L.c : R.c, D = c.length - 1, b = boxNow(k), sl = live ? 1 : pg(k, "live", .1, .7), P = powsOf(D);
    const v0 = unk ? q.v : q.v[0], XK = { heads:v0, sum:v0, eq:v0, sol:v0, chkk:v0, heads2:unk ? 0 : q.v[1], sum2:unk ? 0 : q.v[1], zero:0, uno:1 }, x = live ? L.x : XK[id], val = x != null, ask = ["heads", "heads2", "zero", "uno"].includes(id), tH = live ? 1 : !val ? 0 : ask ? rv(k, id) : 1, tS = live ? 1 : ["sum", "sum2", "zero", "uno", "eq"].includes(id) ? rv(k, id) : ["sol", "chkk"].includes(id) ? 1 : 0, kOn = unk && !(id === "chkk" || id === "live" || id === "sol" && rv(k, "sol") > 0);
    const f = s => s, lab = Math.min(u * 5.4, b.w * .18), zf = G.card ? 1 : clamp((b.h - u * 4.4) / (u * 11.6), 1, 1.35), hh = G.card ? u * 2.4 : u * 3.4 * zf, rh = G.card ? u * 2.4 : u * 2.8 * zf, tot = G.card ? 0 : u * 2.6, sh = sl * u * 4.4, used = hh + rh * (G.card ? 1 : 2) + tot + sh, y0 = b.y + Math.max(0, Math.min((b.h - used) / 2, u * 3)), F = chartF(b, P, { lab, y:y0, hh, max:8.5 }), y1 = y0 + hh, y2 = y1 + rh, fL = Math.min(u * 1.12, lab / 4.2);
    headS(sp, F, { sub:n => tH > 0 && val ? nu(r6(Math.pow(x, n))) : val && !G.card ? "?" : "", subWas:true, subO:tH > 0 ? tH : val ? 1 : 0, subC:tH > 0 ? COL.ink : CB, yb:y1 + rh * (G.card ? 1 : 2) });
    if(val && !G.card) txc(sp, "lx", F.L - u * .5, y0 + hh * .75, `~x~ = ${nu(x)}`, fitF(`~x~ = ${nu(x)}`, lab * .92, fL), { a:"end", c:COL.live });
    txc(sp, "l1", F.L - u * .5, y1 + rh / 2, "~P~(~x~)", fL, { a:"end" }); if(tS > 0 || val && !G.card && ["sum", "sum2", "eq"].includes(id)) txc(sp, "l2", F.L - u * .5, y2 + rh / 2, `~P~(${nu(x)})`, fitF(`~P~(${nu(x)})`, lab * .92, fL), { a:"end" });
    P.forEach((n, i) => {
      const v = cfAt(c, n), X = F.cx(n), isK = unk && n === q.k, s = isK && kOn ? "~k~" : cfT(v); txc(sp, "c1" + n, X, y1 + rh / 2, s, fitF(s, F.cw * .86, rh * .6), { c:isK && kOn ? CB : v ? PC[n] : COL.soft });
      if(G.card) return; if(live){ cellAt(n, X - F.cw / 2, y1, X + F.cw / 2, y1 + rh); if(L.sel === n) ringB(sp, "sel", X - F.cw / 2 + 2, y1 + 2, F.cw - 4, rh - 4, COL.live); }
      const w = r6(Math.pow(x, n)), z = r6(v * w), h = isK && kOn ? `${Math.abs(w) === 1 ? (w < 0 ? MINUS : "") : nu(w)}~k~` : nu(z), t = seg(tS, i / P.length * .6, i / P.length * .6 + .4); if(tS > 0) txc(sp, "c2" + n, X, lerp(y1 + rh / 2, y2 + rh / 2, ease(t)), h, fitF(h, F.cw * .86, rh * .56), { c:isK && kOn ? CB : v ? COL.ink : COL.soft, o:t, fi:[0, .01] });
    });
    if(G.card) return;
    if(tS > 0){ const T = terms(c), add = T.map(([v, n], i) => { const w = r6(Math.pow(x, n)), z = z0(r6(v * w)); return unk && n === q.k && kOn ? signO(w, !i) + `[e]${Math.abs(w) === 1 ? "" : nu(Math.abs(w))}~k~[/]` : signO(z, !i) + nu(Math.abs(z)); }).join(""), h = unk && kOn ? `${add} = ${nu(R.r)}` : `~P~(${nu(x)}) = ${add || "0"}${T.length > 1 ? ` = ` : ""}${T.length > 1 ? `[g]${nu(valP(c, x))}[/]` : ""}`; txc(sp, "tt" + (live ? "L" : id === "sol" && !kOn ? "s2" : id), b.x + b.w / 2, y2 + rh + tot * .55, h, fitF(h, b.w * .98, u * 1.4), { o:seg(tS, .7, 1), fi:[0, .3] }); }
    if(sl > 0) sliderS(sp, F, b.y + Math.min(b.h, used + (y0 - b.y) + u) - u * 2.1, live ? L : { x:x == null ? 1 : x }, -5, 5, { o:sl, st:halfQ(q) ? .5 : 1 });
  }
  const halfQ = q => q.kind === "put" && q.k == null && q.v.some(v => !isInt(v));

  /* ---------------- tab 4: rows of coefficients ---------------- */
  function scSum(sp, k){
    const q = S.q, R = S.R, u = G.u, live = isLive(k), L = live ? needLive() : null, id = idAt(k), bk = !!q.back, back = bk && !live, m = live ? L.m : R.m, n0 = live ? L.n : R.n, p = live ? L.p : q.p, w = live ? L.q : q.q, D = live ? L.D : Math.max(R.d, degP(R.r)), P = powsOf(D), mp = linP(m, p, 0, [0]), nq = linP(0, [0], n0, w), r = linP(1, mp, 1, nq), b = boxNow(k), two = m !== 1, neg = n0 !== 1;
    const tF = live ? 1 : neg ? rv(k, "flip") : 0, tC = live ? 1 : rv(k, "cols"), tK = live ? (L.chk ? 1 : 0) : id === "chk" ? ease(seg(G.e, .1, .8)) : pg(k, "chk") * (atS(k, "swap") ? 0 : 1), rows = [["p", `~P~(~x~)`, p]]; if(back) rows.push(["q", "~Q~(~x~)", w]); else { rows.push(["q", "~Q~(~x~)", w]); if(two) rows.push(["mp", `${cfT(m)}~P~(~x~)`, mp]); if(neg) rows.push(["nq", `${n0 === -1 ? MINUS : cfT(n0)}~Q~(~x~)`, nq]); }
    const nR = rows.length + 1, hasT = !G.card && (S.set.chk || live), Ln = rows.map(z => z[1]).concat(back ? ["~R~(~x~)"] : [`${m === 1 ? "" : cfT(m)}~P~ ${n0 < 0 ? MINUS : "+"} ${Math.abs(n0) === 1 ? "" : cfT(Math.abs(n0))}~Q~`]), fL = Math.min(u * 1.1, b.w * .032 + 4), lab = Math.max(...Ln.map(h => txW(h, fL))) + u * 1.1, ex = hasT ? Math.min(u * 5.6, b.w * .15) : 0, hh = G.card ? u * 1.9 : u * 2.8, rh = Math.min(u * (G.card ? 2 : 3.7), (b.h - hh - u) / (G.card ? 2 : nR)), used = hh + rh * (G.card ? 2 : nR) + u * .5, y0 = b.y + Math.max(0, Math.min((b.h - used) / 2, u * 3)), F = chartF(b, P, { lab, ex, y:y0, hh, max:9 }), Y = i => y0 + hh + rh * i + (i === nR - 1 ? u * .5 : 0);
    headS(sp, F, { main:n => tK > .5 && !live || live && L.chk ? vs(Math.pow(10, n)) : powT(n), yb:G.card ? Y(2) : Y(nR - 1) + rh });
    if(hasT && tK > 0){ sp.push(rawS("exb", rect(F.R + u * .3, y0, ex - u * .3, Y(nR - 1) + rh - y0, u * .5, "#f8fafc", "#cbd5e1", 1.2), { z:0, o:tK })); txc(sp, "exh", F.R + u * .15 + ex / 2, y0 + hh / 2, "~x~ = 10", fitF("~x~ = 10", ex * .86, u * 1), { c:COL.live, o:tK }); }
    const ms = !live && IDX.miss != null && (back ? null : (() => { const u1 = q.q, p1 = q.p, zq = P.find(i => i < degP(u1) && !cfAt(u1, i) && cfAt(p1, i)); return zq != null ? ["q", zq] : ["p", P.find(i => i < degP(p1) && !cfAt(p1, i) && cfAt(u1, i))]; })());
    rows.forEach(([key, h, c], i) => {
      if(G.card && i > 1) return; const kn = key !== "mp" && key !== "nq", t = kn ? 1 : tF, dim = kn && (key === "q" && neg || key === "p" && two) && tF > 0 ? 1 - .6 * tF : 1; if(t <= 0) return; const y = Y(i) + rh / 2, src = key === "mp" ? Y(0) + rh / 2 : Y(1) + rh / 2, yy = kn ? y : lerp(src, y, ease(seg(t, 0, .7)));
      txc(sp, "l" + key, F.L - u * .5, yy, h, fL, { a:"end", o:dim * (kn ? 1 : seg(t, 0, .4)), fi:[0, .3] });
      P.forEach(n => { const v = cfAt(c, n), X = F.cx(n), hid = back && key === "q" && !(tC > 0), gap = ms && ms[0] === key && ms[1] === n && !(k > 0 && (k > IDX.miss || rv(k, "miss") > 0)) && !G.card, s = hid ? "?" : cfT(v), oo = dim * (kn ? 1 : seg(t, .1, .6)) * (back && key === "q" && tC > 0 ? tC : 1); if(n > degP(c) && !live && !v && kn){ return; }
        if(gap){ sp.push(rawS("gap", rect(X - u * 1.2, y - u * 1.05, u * 2.4, u * 2.1, u * .4, "#fdf2f8", CB, 2, ` stroke-dasharray="5 4"`), { z:1 })); txc(sp, "gpt", X, y, "?", u * 1.3, { c:CB }); return; }
        txc(sp, "c" + key + n + (hid ? "h" : ""), X, yy, s, fitF(s, F.cw * .84, Math.min(u * 1.55, rh * .62)), { c:hid ? CB : v ? PC[n] : COL.soft, o:oo, fi:[0, .3] });
        if(live && kn){ cellAt(key + n, X - F.cw / 2, y - rh / 2, X + F.cw / 2, y + rh / 2); if(L.sel === key + n) ringB(sp, "sel", X - F.cw / 2 + 3, y - rh / 2 + 2, F.cw - 6, rh - 4, COL.live); } });
      if(hasT && tK > 0){ const s = vs(valP(c, 10)); txc(sp, "x" + key, F.R + u * .15 + ex / 2, yy, s, fitF(s, ex * .84, u * 1.25), { o:tK * dim }); }
    });
    if(G.card) return;
    const yl = Y(nR - 1) - u * .25, yr = Y(nR - 1) + rh / 2, Rw = back ? R.r : r; sp.push(rawS("ln", `<path d="M${f1(F.x0 + u * .2)} ${f1(yl)}H${f1(F.R + (tK > 0 ? ex : 0))}" stroke="${COL.ink}" stroke-width="2.4"/>`, { z:2 })); txc(sp, "lr", F.L - u * .5, yr, Ln[Ln.length - 1], fL, { a:"end" });
    P.forEach((n, i) => { const v = cfAt(Rw, n), X = F.cx(n), j = P.length - 1 - i, t = back ? 1 : seg(tC, j / P.length * .7, j / P.length * .7 + .3), s = cfT(v), top = n > degP(Rw); if(t <= 0) return; txc(sp, "r" + n, X, yr, s, fitF(s, F.cw * .84, Math.min(u * 1.65, rh * .64)), { c:v ? PC[n] : COL.soft, o:t, fi:[0, .01] }); });
    if(hasT && tK > 0){ const s = vs(valP(Rw, 10)); txc(sp, "xr", F.R + u * .15 + ex / 2, yr, s, fitF(s, ex * .84, u * 1.25), { c:COL.ans, o:tK }); }
    if(!live && id === "carry"){ const n = P.slice().reverse().find(i => cfAt(r, i) >= 10); ringB(sp, "car", F.cx(n) - F.cw / 2 + 3, yr - rh / 2 + 2, F.cw - 6, rh - 4, CB); }
    if(!live && id === "drop"){ const n = P[0]; ringB(sp, "drp", F.cx(n) - F.cw / 2 + 3, yr - rh / 2 + 2, F.cw - 6, rh - 4, CB); }
    if(!live && back === false && id === "like" && rv(k, "like") > 0){ const j = P.find(i => i && cfAt(p, i) && cfAt(w, i)); ringB(sp, "lik", F.cx(j) - F.cw / 2 + 3, Y(0) + 2, F.cw - 6, 2 * rh - 4, COL.ans, { o:rv(k, "like") }); }
  }

  /* ---------------- tab 5: the grid ---------------- */
  function scMul(sp, k){
    const q = S.q, R = S.R, u = G.u, live = isLive(k), L = live ? needLive() : null, id = idAt(k), a = live ? L.a : q.a, w = live ? L.b : q.b, c = live ? mulP(a, w) : R.c, A = powsOf(a.length - 1), B = powsOf(w.length - 1), b = boxNow(k), miss = q.t != null && !live, kA = miss && !(k > 0 && (k > IDX.sol || rv(k, "sol") > 0));
    const lab = u * 4, top = u * 2.5, foot = G.card ? 0 : u * 3, wt = n => n ? 1 + .12 * n : .82, WB = B.reduce((s, n) => s + wt(n), 0), WA = A.reduce((s, n) => s + wt(n), 0), w0 = Math.min(b.w - lab - u, u * 34), h0 = Math.min(b.h - top - foot - u * .5, u * 5.2 * WA), ux = Math.min(w0 / WB, u * 8.5), uy = Math.min(h0 / WA, u * 5.6), W = ux * WB, H = uy * WA, x0 = b.x + (b.w - W - lab) / 2 + lab, y0 = b.y + top + Math.max(0, (b.h - top - foot - H) / 2), cx = {}, cy = {}; let z = x0; B.forEach(n => { cx[n] = [z, wt(n) * ux]; z += wt(n) * ux; }); z = y0; A.forEach(n => { cy[n] = [z, wt(n) * uy]; z += wt(n) * uy; });
    const chk = live ? (L.chk ? 1 : 0) : id === "chk" ? seg(G.e, .15, .7) : 0, tint = live ? 1 : IDX.like != null ? rv(k, "like") : k === 0 ? 0 : IDX.add != null ? rv(k, "add") : pg(k, "ans"), num = chk > 0, sT = (v, n, un) => un ? "~a~" : num ? vs(r6(v * Math.pow(10, n))) : v ? terT(v, n) : n ? `0${powT(n)}` : "0", [ci, cj] = cell0(q), hl = !live && id === "add" ? midPow(q, R) : !live && miss && (id === "eq" || id === "sol") ? q.t : null;
    B.forEach(n => { const [x, ww] = cx[n], v = cfAt(w, n), h = sT(v, n), sel = live && L.sel === "b" + n; txc(sp, "tb" + n, x + ww / 2, y0 - top * .42, h, fitF(h, ww * .9, u * 1.45), { c:v ? COL.ink : COL.soft }); if(live){ cellAt("b" + n, x, y0 - top, x + ww, y0 - 2); if(sel) ringB(sp, "sel", x + 3, y0 - top + 2, ww - 6, top - 6, COL.live); } });
    A.forEach(n => { const [y, hh] = cy[n], v = cfAt(a, n), h = sT(v, n, kA && n === 0), sel = live && L.sel === "a" + n; txc(sp, "ta" + n, x0 - lab * .5, y + hh / 2, h, fitF(h, lab * .86, u * 1.45), { c:kA && n === 0 ? CB : v ? COL.ink : COL.soft }); if(live){ cellAt("a" + n, x0 - lab, y, x0 - 2, y + hh); if(sel) ringB(sp, "sel", x0 - lab + 3, y + 3, lab - 8, hh - 6, COL.live); } });
    let i = 0; const nC = A.length * B.length, tFl = live ? 1 : pg(k, "fill", .05, .95);
    A.forEach(p => B.forEach(n => {
      const [x, ww] = cx[n], [y, hh] = cy[p], v = cfAt(a, p) * cfAt(w, n), s = p + n, me = !miss && p === ci && n === cj, un = kA && p === 0, known = me && k > 0 ? rv(k, "cell") : 0, dg = miss && s === q.t && k > 0 ? 1 : 0, t = Math.max(known, dg, tFl > 0 ? seg(tFl, i / nC * .8, i / nC * .8 + .2) : 0); i++;
      const pink = me && !live && isS(k, "cell") && known <= 0, hot = hl === s, fill = pink ? "#fdf2f8" : v || un ? mixC("#f8fafc", PF[s], hot && !live && miss ? 1 : tint) : "#fff"; sp.push(rawS("g" + p + n, rect(x, y, ww, hh, 0, fill, pink ? CB : mixC("#94a3b8", PC[s], tint), pink ? 3 : hot ? 3.4 : 1.6), { z:pink || hot ? 2 : 1 }));
      const h = pink ? "?" : un ? `${Math.abs(cfAt(w, n)) === 1 ? (w[n] < 0 ? MINUS : "") : cfT(w[n])}~a~${n ? powT(n) : ""}` : num ? vs(r6(v * Math.pow(10, s))) : terT(v, s), oo = pink ? 1 : t; if(oo > 0) txc(sp, "v" + p + n, x + ww / 2, y + hh / 2, h, fitF(h, ww * .86, Math.min(u * 1.5, hh * .5)), { c:pink ? CB : v || un ? mixC(COL.ink, PC[s], tint) : COL.soft, o:oo, fi:[0, .01] });
    }));
    if(G.card) return;
    /* the diagonals */
    if(tint > 0 && !num){ let h = ""; powsOf(A.length + B.length - 2).forEach(s => { const Z = []; A.forEach(p => { const n = s - p; if(B.includes(n)) Z.push([cx[n][0] + cx[n][1] / 2, cy[p][0] + cy[p][1] / 2]); }); if(Z.length < 2) return; const P0 = Z[0], P1 = Z[Z.length - 1], d = unit2(P0, P1), e = Math.max(0, Math.min(ux * .82, uy * .9) * .5 - u); h += `<path d="M${f1(P0[0] - d[0] * e)} ${f1(P0[1] - d[1] * e)}L${f1(P1[0] + d[0] * e)} ${f1(P1[1] + d[1] * e)}" stroke="${PC[s]}" stroke-width="${f1(u * 1.9)}" stroke-linecap="round" stroke-opacity=".13"/>`; }); sp.push(rawS("dg", h, { z:1, o:tint })); }
    if(!live && id === "ends"){ const da = A[0], db = B[0]; [[da, db], [0, 0]].forEach(([p, n], j) => ringB(sp, "en" + j, cx[n][0] + 3, cy[p][0] + 3, cx[n][1] - 6, cy[p][1] - 6, rv(k, "ends") > 0 ? COL.ans : CB, { o:rv(k, "ends") })); }
    /* the answer along the foot */
    const tA = live ? 1 : id === "add" ? rv(k, "add") : pg(k, "ans", .1, .6); if(tA > 0){ const n = hl, h = !live && id === "add" ? terT(cfAt(c, n), n) : num ? `${nb(valP(a, 10))} × ${nb(valP(w, 10))} = [g]${vs(valP(c, 10))}[/]` : polT(c, { col:1 }); txc(sp, "ft" + (live ? num ? "Ln" : "L" : id === "add" ? "a" : num ? "n" : ""), x0 + W / 2 - lab / 2, y0 + H + foot * .56, h, fitF(h, b.w * .97, u * 1.65), { o:tA, c:!live && id === "add" ? PC[n] : COL.ink, fi:[0, .3] }); }
    if(miss && k > 0 && !atS(k, "fill")){ const h = `~x~${supT(q.t)} term of the answer: ${terT(R.c[q.t], q.t)}`.replace(`~x~${supT(1)}`, "~x~"); txc(sp, "gv", x0 + W / 2 - lab / 2, y0 + H + foot * .56, h, fitF(h, b.w * .97, u * 1.2), { c:PC[q.t] }); }
  }
  function sceneRaw(k){
    const sp = []; G.rc = null; G.hits = []; G.cells = []; G.sl = null; const K = S.q.kind;
    if(K === "ten") scTen(sp, k); else if(K === "sort" || K === "one") scSort(sp, k); else if(K === "names") scNames(sp, k); else if(K === "put") scPut(sp, k); else if(K === "sum") scSum(sp, k); else scMul(sp, k); return sp;
  }


  /* =====================================================================
     EXPLORE
     ===================================================================== */
  const BITS = ["x³", "½x²", "−4x", "√2x²", "7", "2/x", "√(x)", "3^x", "x^-2"], pad = (c, d) => { const a = c.slice(); while(a.length <= d) a.push(0); return a; };
  function needLive(){ if(S.live && S.live.key === qKey) return S.live; S.live = Object.assign({ key:qKey, sel:null, chk:false, T:null }, firstLive()); return S.live; }
  function firstLive(){
    const q = S.q, R = S.R, K = q.kind;
    if(K === "ten") return { c:R.c.slice(), x:8, sel:R.d };
    if(K === "sort" || K === "one") return { on:[0, 2, 4] };
    if(K === "names"){ const D = clamp(R.d, 3, 5); return { c:pad(R.c, D), D, sel:R.d }; }
    if(K === "put") return { c:R.c.slice(), x:clamp(q.k != null ? q.v : q.v[1], -5, 5), sel:R.d };
    if(K === "sum"){ const D = Math.max(R.d, 2); return { p:pad(q.p, D), q:pad(q.q, D), m:R.m, n:R.n, D, sel:"q" + Math.min(1, D) }; }
    return { a:q.a.slice(), b:q.b.slice(), sel:"b" + (q.b.length > 2 ? 1 : 0) };
  }
  function buildX(L){ const s = L.on.map(i => BITS[i]).join(" + ").replace(/\+ −/g, "− "); if(!s) return { ok:true, c:[0], bad:[], a:null, h:"" }; return EX(s); }
  /* the number that is chosen: where it is, and how far it can go */
  function selC(L){ const K = S.q.kind, s = L.sel; if(s == null) return null; const far = v => ({ lo:Math.min(-9, v), hi:Math.max(9, v) }); if(K === "sum") return { a:L[s[0]], i:+s.slice(1), n:+s.slice(1), ...far(L[s[0]][+s.slice(1)]), w:`${EQ0(PX(s[0] === "p" ? "P" : "Q"))}, ${colN(+s.slice(1))}` }; if(K === "mul") return { a:L[s[0]], i:+s.slice(1), n:+s.slice(1), ...far(L[s[0]][+s.slice(1)]), w:`${s[0] === "a" ? "Left side" : "Top side"}, ${colN(+s.slice(1)).replace("column", "term").replace("ones term", "constant")}` }; if(K === "ten") return { a:L.c, i:s, n:s, lo:0, hi:s > 1 ? (s > 2 ? 3 : 5) : 9, w:cap(colN(s)) }; return { a:L.c, i:s, n:s, ...far(L.c[s]), w:cap(colN(s)) }; }
  const selH = L => { const z = selC(L); if(!z) return vsay("Click a number to change it.", "ask"); const v = z.a[z.i]; return stepr("num", z.w, cfT(v), v <= z.lo, v >= z.hi); };
  /* something to aim for */
  const chalH = L => L.T ? `<div class="chal${hitT(L) ? " done" : ""}">${hitT(L) ? "Done ✓" : L.T.h}</div>` : "";
  const chalB = L => L.T ? chip("chal", 1, hitT(L) ? "Another one" : "Skip this one", hitT(L) ? " go" : "") + chip("chal", 0, "Stop") : chip("chal", 1, "Give me a challenge");
  function hitT(L){ const T = L.T, K = S.q.kind; if(!T) return false; if(K === "ten" || K === "put") return Math.abs(valP(L.c, L.x) - T.v) < 1e-9; if(K === "names"){ const d = degP(L.c); return d === T.d && Math.abs(L.c[d] - T.l) < 1e-9 && Math.abs(L.c[0] - T.k) < 1e-9; } if(K === "sum") return sameP(linP(L.m, L.p, L.n, L.q), T.c); return cfAt(mulP(L.a, L.b), T.n) === 0 && degP(mulP(L.a, L.b)) > T.n; }
  function newT(L){
    const K = S.q.kind, was = L.T ? L.T.h : ""; for(let i = 0; i < 80; i++){ let T = null;
      if(K === "ten"){ const x = rnd(2, 15); T = { v:valP(L.c, x), h:itP(`Slide x to make ${big(valP(L.c, x))} ones.`) }; }
      else if(K === "put"){ const x = rnd(-4, 4); T = { v:valP(L.c, x), h:`Find an ${X_} that makes ${EQ0(`${PX("P")} = ${nu(valP(L.c, x))}`)}.` }; }
      else if(K === "names"){ const d = rnd(2, L.D), l = pick([1, 1, -1, 2, -3, 5]), k = pick([-7, -2, 0, 4, 6]); T = { d, l, k, h:`Make a ${l === 1 ? "monic " : ""}polynomial of degree ${d}${l === 1 ? "" : `, with leading coefficient ${cfT(l)}`} and constant term ${cfT(k)}.` }; }
      else if(K === "sum"){ const c = pad([0], L.D).map((v, n) => rnd(-6, 6)), ok = c.every((v, n) => { const z = (v - L.m * L.p[n]) / L.n; return isInt(z) && Math.abs(z) <= 9; }); if(ok) T = { c, h:`Change ${EQ0(PX("Q"))} so that the answer is ${polH(c)}.` }; }
      else { const c = mulP(L.a, L.b), d = degP(c), n = rnd(1, Math.max(1, d - 1)), can = ["a", "b"].some(s => L[s].some((v, i) => { for(let z = -9; z <= 9; z++){ const a = L.a.slice(), b = L.b.slice(); (s === "a" ? a : b)[i] = z; const r = mulP(a, b); if(degP(r) > n && cfAt(r, n) === 0) return true; } return false; })); if(d > 1 && can) T = { n, h:`Change one number so that the answer has no ${EQ0(powH(n))} term.` }; }
      if(!T || T.h === was) continue; const o = L.T; L.T = T; const h = hitT(L); L.T = o; if(!h) return T; } return null;
  }
  function liveCard(){
    const L = needLive(), K = S.q.kind;
    if(K === "ten") return `<div class="bigN sm">${EQ0(`${PX("P")} = `)}${polH(L.c, { col:1 })}</div>${stepr("x", X_, vs(L.x), L.x <= 2, L.x >= 16)}<div class="eqLine">${EQ0(`${PX("P", vs(L.x))} = ${degP(L.c) ? putParts(L.c, L.x) + " = " : ""}${big(valP(L.c, L.x))}`)}</div>${selH(L)}${chalH(L)}<div class="ovBtns">${chalB(L)}</div>`;
    if(K === "sort" || K === "one"){ const z = buildX(L), n = L.on.length; return `<div class="bigV ${!n ? "" : z.ok ? "y" : "n"}">${!n ? "Choose some parts" : z.ok ? "A polynomial ✓" : "Not a polynomial ✗"}</div>${n ? vsay(z.ok ? (z.c.length > 1 || cfAt(z.c, 0) ? `Every part has a column.${terms(z.c).length < n ? " Like terms go in the same one." : ""}` : "") : itP(z.bad.map(w => w.h).join(" ")), z.ok ? "good" : "ask") : ""}<div class="bitsG">${BITS.map((s, i) => tog("bit", L.on.includes(i), `<span>${EX(s).h}</span>`).replace('data-act="bit"', `data-act="bit" data-v="${i}"`)).join("")}</div>`; }
    if(K === "names"){ const c = L.c, d = degP(c), z = d === 0; return `<div class="bigN sm">${polH(c, { col:1 })}</div>${selH(L)}${tiles([tile("degree", z && !c[0] ? "none" : d), tile("leading coefficient", z && !c[0] ? "none" : cfT(c[d])), tile("constant term", cfT(c[0])), tile("monic?", !z && Math.abs(c[d] - 1) < 1e-9 ? "yes" : "no")])}${chalH(L)}<div class="ovBtns">${chalB(L)}</div>`; }
    if(K === "put") return `<div class="bigN sm">${polH(L.c, { col:1 })}</div>${stepr("x", X_, nu(L.x), L.x <= -5, L.x >= 5)}<div class="eqLine">${EQ0(`${PX("P", nu(L.x))} = ${nu(valP(L.c, L.x))}`)}</div>${valP(L.c, L.x) === 0 && degP(L.c) ? vsay(`${EQ0(PX("P", nu(L.x)))} is 0. That makes ${nu(L.x)} a <b>zero</b> of the polynomial.`, "good") : ""}${selH(L)}${chalH(L)}<div class="ovBtns">${chalB(L)}</div>`;
    if(K === "sum"){ const r = linP(L.m, L.p, L.n, L.q), pl = L.m === 1 && Math.abs(L.n) === 1; return `<div class="bigN sm">${sumN(L.m, L.n)}<br>${EQ0("= ")}${polH(r, { col:1 })}</div>${pl ? `<div class="ovBtns">${chip("op", 1, "Add", L.n > 0 ? " on" : "")}${chip("op", -1, "Take away", L.n < 0 ? " on" : "")}</div>` : ""}${selH(L)}${chalH(L)}<div class="ovBtns">${chalB(L)}${tog("chk", L.chk, `<span>${EQ0(`${X_} = 10`)}</span>`)}</div>`; }
    const c = mulP(L.a, L.b); return `<div class="bigN sm">${prodS(L.a, L.b)}<br>${EQ0("= ")}${polH(c, { col:1 })}</div>${selH(L)}${chalH(L)}<div class="ovBtns">${chalB(L)}${tog("chk", L.chk, `<span>${EQ0(`${X_} = 10`)}</span>`)}</div>`;
  }

  /* ---------------- hands on the board ---------------- */
  const cellHit = p => (G.cells || []).filter(c => p[0] >= c.x0 && p[0] <= c.x1 && p[1] >= c.y0 && p[1] <= c.y1)[0], voteable = st => st && st.ask && S.votes[st.id] == null && atRest();
  function slideTo(p){ const s = G.sl, L = needLive(); if(!s) return; const v = lerp(s.lo, s.hi, clamp((p[0] - s.a) / (s.b - s.a), 0, 1)); L.x = z0(clamp(Math.round(v / s.st) * s.st, s.lo, s.hi)); }
  function handDown(p){
    const st = ST[S.step]; if(!st) return false;
    if(!liveOn()){ const c = voteable(st) && cellHit(p); if(c) vote(c.v); return false; }
    const L = needLive(), s = G.sl; if(s && (hitHandle(p) || Math.abs(p[1] - s.y) < 18 && p[0] > s.a - 20 && p[0] < s.b + 20)){ S.drag = { k:"x" }; slideTo(p); return true; }
    const c = cellHit(p); if(c){ L.sel = c.v; draw(); } return false;
  }
  function handMove(p){ if(S.drag && S.drag.k === "x") slideTo(p); }
  function handUp(){}
  function handOver(p){ const st = ST[S.step]; if(!st) return ""; if(!liveOn()) return voteable(st) && cellHit(p) ? "pointer" : ""; const s = G.sl; if(hitHandle(p) || s && Math.abs(p[1] - s.y) < 18 && p[0] > s.a - 20 && p[0] < s.b + 20) return "grab"; return cellHit(p) ? "pointer" : ""; }
  function onAct(act, v){
    if(!liveOn()) return; const L = needLive(), d = +v, K = S.q.kind;
    if(act === "x"){ const s = G.sl || { lo:K === "ten" ? 2 : -5, hi:K === "ten" ? 16 : 5, st:1 }; L.x = z0(clamp(L.x + d * s.st, s.lo, s.hi)); }
    else if(act === "num"){ const z = selC(L); if(z) z.a[z.i] = z0(clamp(isInt(z.a[z.i]) ? z.a[z.i] + d : d > 0 ? Math.ceil(z.a[z.i]) : Math.floor(z.a[z.i]), z.lo, z.hi)); }
    else if(act === "bit") L.on = L.on.includes(d) ? L.on.filter(i => i !== d) : L.on.length < 4 ? L.on.concat(d).sort((a, b) => a - b) : L.on; else if(act === "op"){ L.n = d; if(L.T) L.T = newT(L); } else if(act === "chk") L.chk = !L.chk; else if(act === "chal") L.T = d ? newT(L) : null;
    draw();
  }
  function dynText(){ return null; }
  /* up and down change the chosen number; on the slider tabs, < and > move x */
  function liveKey(e){ if(!liveOn()) return false; const u = e.key === "ArrowUp" ? 1 : e.key === "ArrowDown" ? -1 : 0; if(u && needLive().sel != null){ onAct("num", u); return true; } const s = e.key === "." || e.key === ">" ? 1 : e.key === "," || e.key === "<" ? -1 : 0; if(s && G.sl){ onAct("x", s); return true; } return false; }

  /* ---------------- the question card ---------------- */
  function cardParts(){
    const q = S.q, R = S.R, K = q.kind, fig = (w, h, u) => cardFig(w, h, u), Pd = polH(R.c || [0], { ord:q.ord });
    if(K === "ten") return { t:"A number, taken apart", s:"Then any number for ten", slot:`What is ${big(R.n)} made of?`, fig:fig(470, 220, 11.5), note:"What if a ten wasn’t ten?" };
    if(K === "sort") return { t:"What counts?", s:"Polynomial or not?", slot:"Which of these is a polynomial?", fig:fig(470, 210, 11.5), note:"The first of three pairs." };
    if(K === "one") return { t:"What counts?", s:"Polynomial or not?", slot:"Is this a polynomial?", fig:fig(470, 130, 11.5), note:"" };
    if(K === "names") return q.A ? { t:"Name the parts", s:"Before you multiply it out", slot:`${EQ0(`${PX("P")} = ${brH(q.A)}${brH(q.B)}`)}`, note:"What are its leading term, its degree and its constant term?" } : { t:"Name the parts", s:q.ord ? "The terms are in any order" : "Highest power first", slot:`${EQ0(`${PX("P")} = `)}${Pd}`, note:"What is its degree? What is its leading coefficient? Is it monic?" };
    if(K === "put") return q.k != null ? { t:"Find the missing number", s:"Work backwards", slot:`${EQ0(`${PX("P")} = ${unkH(q)}`)}<br>${EQ0(`${PX("P", nu(q.v))} = ${nu(R.r)}`)}`, note:`What is ${K_}?` } : { t:"Put a number in", s:"What is each column worth?", slot:`${EQ0(`${PX("P")} = `)}${Pd}`, fig:fig(470, 120, 11.5), note:`Find ${EQ0(PX("P", nu(q.v[0])))} and ${EQ0(PX("P", nu(q.v[1])))}.` };
    if(K === "sum") return q.back ? { t:"Find the missing polynomial", s:"Work backwards", slot:`${EQ0(`${PX("P")} + ${PX("Q")} = ${PX("R")}`)}`, note:`${EQ0(`${PX("P")} = ${polH(q.p)}`)} and ${EQ0(`${PX("R")} = ${polH(R.r)}`)}. What is ${EQ0(PX("Q"))}?` } : { t:R.two ? "Multiply, then combine" : R.sub ? "Take away" : "Add", s:"One column at a time", slot:`${EQ0(`${PX("P")} = ${polH(q.p)}`)}<br>${EQ0(`${PX("Q")} = ${polH(q.q)}`)}`, note:`Find ${sumN(R.m, R.n)}.` };
    return q.t != null ? { t:"Find the missing number", s:"Work backwards", slot:EQ0(`(${terms(q.a).filter(z => z[1]).map(([v, n], i) => signHO(v, !i) + terB(v, n, 1)).join("")} + ${LV("a")})${brH(q.b)}`), note:`The ${EQ0(powH(q.t))} term of the answer is ${terH(R.c[q.t], q.t)}. What is ${LV("a")}?` } : { t:"Multiply", s:"Piece by piece", slot:EQ0(`${brH(q.a)}${brH(q.b)}`), fig:fig(470, 190, 11.5), note:"How many pieces will there be? Which ones are like terms?" };
  }
  const unkH = q => powsOf(q.c.length - 1).filter(n => n === q.k || cfAt(q.c, n)).map((n, i) => n === q.k ? (i ? " + " : "") + K_ + (n ? powH(n) : "") : signHO(q.c[n], !i) + terB(q.c[n], n, 1)).join("");
  return {
      reset(){ lastSvg = ""; REST.clear(); HOLD.clear(); },
      get $(){ return $; },
      get ALL(){ return ALL; },
      get BANK(){ return BANK; },
      get BF(){ return BF; },
      get BITS(){ return BITS; },
      get BS(){ return BS; },
      get CB(){ return CB; },
      get CC(){ return CC; },
      get CFN(){ return CFN; },
      get CODE(){ return CODE; },
      get COL(){ return COL; },
      get COLN(){ return COLN; },
      get DEFQ(){ return DEFQ; },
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
      get IV(){ return IV; },
      get I_(){ return I_; },
      get KIND(){ return KIND; },
      get K_(){ return K_; },
      get LASTB(){ return LASTB; },
      get LEVS(){ return LEVS; },
      get LM(){ return LM; },
      get LMIX(){ return LMIX; },
      get LST(){ return LST; },
      get LV(){ return LV; },
      get MC(){ return MC; },
      get MINUS(){ return MINUS; },
      get NB(){ return NB; },
      get NOT(){ return NOT; },
      get NUM(){ return NUM; },
      get O(){ return O; },
      get OVS(){ return OVS; },
      get PC(){ return PC; },
      get PCC(){ return PCC; },
      get PF(){ return PF; },
      get PN(){ return PN; },
      get PT(){ return PT; },
      get PTn(){ return PTn; },
      get PU(){ return PU; },
      get PX(){ return PX; },
      get QA(){ return QA; },
      get QM(){ return QM; },
      get QN(){ return QN; },
      get QP(){ return QP; },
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
      get SQ(){ return SQ; },
      get ST(){ return ST; },
      get STORE(){ return STORE; },
      get TABS(){ return TABS; },
      get TAG(){ return TAG; },
      get TEN(){ return TEN; },
      get TNW(){ return TNW; },
      get TW(){ return TW; },
      get VF(){ return VF; },
      get WIDE(){ return WIDE; },
      get WL(){ return WL; },
      get XS(){ return XS; },
      get XT(){ return XT; },
      get X_(){ return X_; },
      get YP(){ return YP; },
      get Yes(){ return Yes; },
      get absR(){ return absR; },
      get asDec(){ return asDec; },
      get askD(){ return askD; },
      get atLev(){ return atLev; },
      get atRest(){ return atRest; },
      get atS(){ return atS; },
      get bPut(){ return bPut; },
      get bare(){ return bare; },
      get big(){ return big; },
      get blend(){ return blend; },
      get blocksS(){ return blocksS; },
      get boxAt(){ return boxAt; },
      get boxNow(){ return boxNow; },
      get boxOf(){ return boxOf; },
      get brH(){ return brH; },
      get brS(){ return brS; },
      get brT(){ return brT; },
      get buildSteps(){ return buildSteps; },
      get buildX(){ return buildX; },
      get bxMix(){ return bxMix; },
      get cand(){ return cand; },
      get cap(){ return cap; },
      get cardFig(){ return cardFig; },
      get cardParts(){ return cardParts; },
      get cardWrap(){ return cardWrap; },
      get catH(){ return catH; },
      get cell0(){ return cell0; },
      get cellAt(){ return cellAt; },
      get cellHit(){ return cellHit; },
      get cellsOf(){ return cellsOf; },
      get cfAt(){ return cfAt; },
      get cfH(){ return cfH; },
      get cfT(){ return cfT; },
      get chalB(){ return chalB; },
      get chalH(){ return chalH; },
      get chartF(){ return chartF; },
      get chip(){ return chip; },
      get chips(){ return chips; },
      get chipsOf(){ return chipsOf; },
      get chkSum(){ return chkSum; },
      get clamp(){ return clamp; },
      get cmpT(){ return cmpT; },
      get cntW(){ return cntW; },
      get colN(){ return colN; },
      get curId(){ return curId; },
      get curveS(){ return curveS; },
      get dSeg(){ return dSeg; },
      get dashA(){ return dashA; },
      get decE(){ return decE; },
      get decS(){ return decS; },
      get declutter(){ return declutter; },
      get defH(){ return defH; },
      get degAsk(){ return degAsk; },
      get degP(){ return degP; },
      get derive(){ return derive; },
      get dist(){ return dist; },
      get divP(){ return divP; },
      get doneS(){ return doneS; },
      get dotS(){ return dotS; },
      get draw(){ return draw; },
      get dynText(){ return dynText; },
      get ease(){ return ease; },
      get easeOf(){ return easeOf; },
      get eqK(){ return eqK; },
      get eqP(){ return eqP; },
      get esc(){ return esc; },
      get exB(){ return exB; },
      get exH(){ return exH; },
      get exact(){ return exact; },
      get exprS(){ return exprS; },
      get f1(){ return f1; },
      get f_(){ return f_; },
      get fillEnd(){ return fillEnd; },
      get firstLive(){ return firstLive; },
      get fitF(){ return fitF; },
      get fixPi(){ return fixPi; },
      get frame(){ return frame; },
      get fv(){ return fv; },
      get fx(){ return fx; },
      get gBtn(){ return gBtn; },
      get gcd(){ return gcd; },
      get grows(){ return grows; },
      get halfQ(){ return halfQ; },
      get handDown(){ return handDown; },
      get handMove(){ return handMove; },
      get handOver(){ return handOver; },
      get handUp(){ return handUp; },
      get hasX(){ return hasX; },
      get hdlS(){ return hdlS; },
      get headAsk(){ return headAsk; },
      get headS(){ return headS; },
      get hex3(){ return hex3; },
      get hitB(){ return hitB; },
      get hitT(){ return hitT; },
      get idAt(){ return idAt; },
      get inIv(){ return inIv; },
      get inp(){ return inp; },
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
      get kc(){ return kc; },
      get lastL(){ return lastL; },
      get lastStep(){ return lastStep; },
      get lastSvg(){ return lastSvg; },
      get layoutBoard(){ return layoutBoard; },
      get leftM(){ return leftM; },
      get lerp(){ return lerp; },
      get lerp2(){ return lerp2; },
      get linP(){ return linP; },
      get linS(){ return linS; },
      get lineTok(){ return lineTok; },
      get listAnd(){ return listAnd; },
      get liveCard(){ return liveCard; },
      get liveD(){ return liveD; },
      get liveKey(){ return liveKey; },
      get liveOn(){ return liveOn; },
      get lnS(){ return lnS; },
      get lw(){ return lw; },
      get magT(){ return magT; },
      get makeQ(){ return makeQ; },
      get met(){ return met; },
      get midPow(){ return midPow; },
      get mixC(){ return mixC; },
      get mixV(){ return mixV; },
      get mixW(){ return mixW; },
      get monAsk(){ return monAsk; },
      get money(){ return money; },
      get mulP(){ return mulP; },
      get nameC(){ return nameC; },
      get nb(){ return nb; },
      get nbp(){ return nbp; },
      get needLive(){ return needLive; },
      get neg(){ return neg; },
      get newT(){ return newT; },
      get nu(){ return nu; },
      get numOf(){ return numOf; },
      get numV(){ return numV; },
      get nv(){ return nv; },
      get okQ(){ return okQ; },
      get onAct(){ return onAct; },
      get onLine(){ return onLine; },
      get onStepDone(){ return onStepDone; },
      get onVote(){ return onVote; },
      get oneText(){ return oneText; },
      get optsL(){ return optsL; },
      get outcomeOf(){ return outcomeOf; },
      get ovFor(){ return ovFor; },
      get pad(){ return pad; },
      get pairAsk(){ return pairAsk; },
      get partS(){ return partS; },
      get partsX(){ return partsX; },
      get pcc(){ return pcc; },
      get pg(){ return pg; },
      get pgS(){ return pgS; },
      get pick(){ return pick; },
      get pillS(){ return pillS; },
      get plS(){ return plS; },
      get plain(){ return plain; },
      get plotAt(){ return plotAt; },
      get polH(){ return polH; },
      get polT(){ return polT; },
      get polyAdd(){ return polyAdd; },
      get polyOf(){ return polyOf; },
      get powH(){ return powH; },
      get powT(){ return powT; },
      get powsOf(){ return powsOf; },
      get prodS(){ return prodS; },
      get putParts(){ return putParts; },
      get putW(){ return putW; },
      get qSig(){ return qSig; },
      get r6(){ return r6; },
      get rat(){ return rat; },
      get ratH(){ return ratH; },
      get ratT(){ return ratT; },
      get rawS(){ return rawS; },
      get readP(){ return readP; },
      get readPairs(){ return readPairs; },
      get readRule(){ return readRule; },
      get recN(){ return recN; },
      get recX(){ return recX; },
      get rect(){ return rect; },
      get reduceMotion(){ return reduceMotion; },
      get renderBoard(){ return renderBoard; },
      get renderOverlay(){ return renderOverlay; },
      get renderSprite(){ return renderSprite; },
      get resFor(){ return resFor; },
      get rightA(){ return rightA; },
      get ringB(){ return ringB; },
      get rnT(){ return rnT; },
      get rnd(){ return rnd; },
      get rowH(){ return rowH; },
      get ruH(){ return ruH; },
      get ruSub(){ return ruSub; },
      get runStep(){ return runStep; },
      get rv(){ return rv; },
      get sameP(){ return sameP; },
      get sameTxt(){ return sameTxt; },
      get save(){ return save; },
      get sayIt(){ return sayIt; },
      get sayX(){ return sayX; },
      get scMul(){ return scMul; },
      get scNames(){ return scNames; },
      get scPut(){ return scPut; },
      get scSort(){ return scSort; },
      get scSum(){ return scSum; },
      get scTen(){ return scTen; },
      get sceneAt(){ return sceneAt; },
      get sceneRaw(){ return sceneRaw; },
      get seg(){ return seg; },
      get selC(){ return selC; },
      get selH(){ return selH; },
      get setChips(){ return setChips; },
      get setTab(){ return setTab; },
      get sgn(){ return sgn; },
      get shortE(){ return shortE; },
      get shufBy(){ return shufBy; },
      get shuffle(){ return shuffle; },
      get signHO(){ return signHO; },
      get signO(){ return signO; },
      get signPart(){ return signPart; },
      get signed(){ return signed; },
      get slideTo(){ return slideTo; },
      get sliderS(){ return sliderS; },
      get stay(){ return stay; },
      get stepr(){ return stepr; },
      get stepsBack(){ return stepsBack; },
      get stepsFor(){ return stepsFor; },
      get stepsMissA(){ return stepsMissA; },
      get stepsMul(){ return stepsMul; },
      get stepsNames(){ return stepsNames; },
      get stepsOne(){ return stepsOne; },
      get stepsProd(){ return stepsProd; },
      get stepsPut(){ return stepsPut; },
      get stepsSort(){ return stepsSort; },
      get stepsSum(){ return stepsSum; },
      get stepsTen(){ return stepsTen; },
      get stepsUnk(){ return stepsUnk; },
      get stopLive(){ return stopLive; },
      get sumAsk(){ return sumAsk; },
      get sumN(){ return sumN; },
      get sumOf(){ return sumOf; },
      get supT(){ return supT; },
      get tabX(){ return tabX; },
      get terB(){ return terB; },
      get terH(){ return terH; },
      get terK(){ return terK; },
      get terN(){ return terN; },
      get terT(){ return terT; },
      get terms(){ return terms; },
      get tile(){ return tile; },
      get tiles(){ return tiles; },
      get tipOf(){ return tipOf; },
      get tog(){ return tog; },
      get told(){ return told; },
      get tooFar(){ return tooFar; },
      get topHs(){ return topHs; },
      get topRes(){ return topRes; },
      get topSig(){ return topSig; },
      get trimP(){ return trimP; },
      get tsp(){ return tsp; },
      get txS(){ return txS; },
      get txW(){ return txW; },
      get txc(){ return txc; },
      get uni(){ return uni; },
      get unit2(){ return unit2; },
      get unkH(){ return unkH; },
      get valP(){ return valP; },
      get verdict(){ return verdict; },
      get voteable(){ return voteable; },
      get vs(){ return vs; },
      get vsay(){ return vsay; },
      get wList(){ return wList; },
      get wake(){ return wake; },
      get whyNot(){ return whyNot; },
      get whyYes(){ return whyYes; },
      get wortH(){ return wortH; },
      get x_(){ return x_; },
      get y_(){ return y_; },
      get z0(){ return z0; }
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
   PARTS AND OPERATIONS — a polynomial is a number whose ten hasn't been
   chosen yet. What counts, what the parts are called, P(3), add, take
   away and multiply.
   ===================================================================== */
const VPO = { ten:"Any number for ten", is:"Does it have a column?", nm:"Name the parts", put:"What each column is worth", sum:"The columns", mul:"The grid", ot:"Another one" };
/* ---------- x in place of ten ---------- */
const PLW = ["ones", "tens", "hundreds", "thousands"], PL1 = ["one", "ten", "hundred", "thousand"], cntH = (v, n) => `${v} ${v === 1 ? PL1[n] : PLW[n]}`;
function poTen(level){
  let c; do c = [rnd(1, 9), rnd(1, 9), rnd(1, 9)]; while(new Set(c).size < 3); const N = valP(c, 10), oth = pick(AN.TEN.filter(t => !sameP(t, c))), M = ANQ({ tab:1, kind:"ten", l:"sweet", c:oth }, { start:"parts", stop:"last", only:["parts", "eight", "hund", "any"], view:VPO.ot });
  if(Math.random() < .5) return MC(Object.assign(M, { cat:"po-ten", key:"tn", two:true, q:`${N} is ${listAnd(powsOf(2).map(n => cntH(c[n], n)))}. Put ${X_} in place of every ten. Which one is it now?`, ...optsP([[c], [c.slice().reverse(), `Put 10 in for ${X_}: that makes ${vs(valP(c.slice().reverse(), 10))}.`], [[0].concat(c), `Put 10 in for ${X_}: that makes ${vs(N * 10)}. The last digit counts ones.`], [[0, N], `Put 10 in for ${X_}: that makes ${vs(N * 10)}.`]]), why:() => `A hundred is ten tens, so it is ${EQ0(powH(2))}. ${N} is ${polH(c)} when ${xE(10)}.` }));
  const x = pick([10, 10, 100, 5]), v = valP(c, x); return NUMQ(Object.assign(M, { cat:"po-ten", key:"tv", q:`${defP(c)}. What is it worth when ${xE(x)}?`, why:() => `${subH(c, x)}.${x === 10 ? " With 10, the coefficients are the digits." : ""}` }), [F(v, { slips:slipL(v, [[valP(c.slice().reverse(), x), `The ${EQ0(powH(2))} is worth the most: ${EQ0(`${nu(x)}<sup>2</sup> = ${vs(x * x)}`)}.`], [r6(c[2] * 2 * x + c[1] * x + c[0]), `${EQ0(`${nu(x)}<sup>2</sup>`)} is ${EQ0(`${nu(x)} × ${nu(x)}`)}, not ${EQ0(`2 × ${nu(x)}`)}.`], [r6(Math.pow(c[2] * x, 2) + c[1] * x + c[0]), `Only the ${X_} is squared: ${EQ0(`${c[2]} × ${nu(x)}<sup>2</sup>`)}.`], [c[0] + c[1] + c[2], "That is when x is 1."]]) })], `${PA(x)} = @0@`);
}
/* ---------- polynomial or not ---------- */
const XOK = { sweet:["x² + 3x − 1", "5x³", "7", "4 − x", "x² + x", "2x³ − x + 6"], mild:["x³ − 4", "x/2", "7", "5 − x", "(x + 1)(x − 2)", "x⁴ − x²", "x²/4 + 1"], medium:["√2x² + 1", "x²/3 − x", "(x + 1)/2", "¾x³ + x", "(x − 1)²", "0.5x² − 3", "πx + 1"], spicy:["(x³ + 2x)/2", "√3x − 1", "πx²", "(x² − 1)²", "x⁴ + 3²", "x³/5 − x", "½(x − 4)³"] };
const XNO = { sweet:["2/x", "2^x", "√(x)", "x² + 1/x", "3^x + 1"], mild:["5/x − 1", "√(x) − 4", "2^x + 3", "x² + 1/x", "x + √(x)"], medium:["√(2x) + 1", "3/x² − x", "(x + 1)/(x − 2)", "x^(3/4) + x", "x^-3 + x", "x² + 2^x"], spicy:["2/(x³ + 2x)", "√(3x) − 1", "x⁴ + 3^x", "|x| + 2", "√(x² + 4)", "x^(1/5) − x", "(x² + 1)/x"] };
const whyX = z => z.ok ? whyYesQ(z) : z.bad[0].h, whyYesQ = z => AN.whyYes(z);
function poSort(level){
  const [a, b] = level === "sweet" ? [2, 2] : pick([[2, 2], [3, 1], [1, 3], [2, 2]]), Y = shuffle(XOK[level]).slice(0, a).map(EX), N = shuffle(XNO[level]).slice(0, b).map(EX), odd = N.concat(Y.filter(z => /[√\/π½¾.]|\)/.test(z.s))).slice(0, 3), oth = pick(XNO[level].filter(s => !N.some(z => z.s === s)));
  return SORTQ(ANQ({ tab:1, kind:"one", l:"mild", x:oth }, { cat:"po-is", key:"so", start:"is", stop:"last", view:VPO.ot, q:"Which of these are polynomials?", nudge:`Every power of ${X_} has to be 0, 1, 2, 3, …`, why:() => odd.map(whyX).join(" ") }), Y.concat(N).map(z => [z.h, z.ok ? "y" : "n"]), [["y", "Polynomial"], ["n", "Not one"]]);
}
/* is it one, and why? */
const WHYX = {
  mild:[["5/x − 1", 0, `the power of x in it is −1`, ["it has a fraction in it", `x/2 has a fraction too, and it is a polynomial: it is ½x.`], ["it has only two terms", "A polynomial can have any number of terms, even one."]], ["x/2", 1, "it is ½x, and its power is 1", ["it has no fraction in it", "It does have one: ½. A coefficient can be a fraction."], ["it has only one term", "That is allowed, but it isn’t the reason: 1/x has one term too."]], ["7", 1, "it is a number in the ones column, with power 0", ["every number is a whole number", "The coefficients don’t have to be whole numbers."], ["x can be anything", "That is true of 2ˣ as well."]], ["√(x) − 4", 0, "the power of x in it is ½", ["it takes away 4", "Taking away is allowed: x³ − 4 is a polynomial."], ["it has a root sign in it", "√2x² has one too, and it is a polynomial. The x mustn’t be inside the root."]], ["2^x + 3", 0, "its x is up in the power", ["2 is not a coefficient", "The numbers are not the trouble. Where is the x?"], ["it has no x² term", "It doesn’t need one: x + 3 is a polynomial."]]],
  medium:[["√2x² + 1", 1, "√2 is only a number in front", ["it has no x inside a fraction", "That is true, but √x has none either, and it isn’t a polynomial."], ["roots are always allowed", "Not with x inside: √(2x) isn’t a polynomial."]], ["√(2x) + 1", 0, "its x is inside the root", ["√2 isn’t a whole number", "Coefficients can be any real numbers."], ["it has only two terms", "That is allowed."]], ["(x + 1)/2", 1, "it is ½x + ½, so its powers are 1 and 0", ["it has no fraction in it", "It has two: ½ and ½. They are only numbers in front."], ["it is a product", "It is a sum, divided by 2."]], ["(x + 1)/(x − 2)", 0, "it divides by something with an x in it", ["it has a fraction in it", "(x + 1)/2 has a fraction too, and it is a polynomial."], ["it has two x’s", "x² + x has two as well."]], ["3/x² − x", 0, "the power of x in one part is −2", ["it has a 3 in it", "Any number can be a coefficient."], ["the x² comes first", "The terms can be in any order."]], ["(x − 1)²", 1, "multiplied out, its powers are 2, 1 and 0", ["it has only one term", "Multiply it out: it has three."], ["it is squared", "√x can be squared too. Look at the powers after it is multiplied out."]]]
};
function poWhy(level){
  const [s, ok, r, w1, w2] = pick(WHYX[level] || WHYX.medium), z = EX(s), T = t => itx(t);
  return FORMQ(ANQ({ tab:1, kind:"one", l:"med", x:s }, { cat:"po-why", key:"wy" + s, start:"is", stop:"is", only2:["is"], view:VPO.is, q:`Look at ${z.h}.`, why:() => whyX(z) }), [rowYN("Is it a polynomial?", !!ok, `Does every part have a column? The columns are ones, ${X_}, ${EQ0(powH(2))}, ${EQ0(powH(3))} and so on.`), rowPick("Because", [[T(r)], [T(w1[0]), T(w1[1])], [T(w2[0]), T(w2[1])]])]);
}
/* x in a sentence is in italics */
const itx = t => String(t).split(/(<[^>]+>)/).map(s => s[0] === "<" ? s : s.replace(/(^|[^A-Za-z’'&])(x)(?![A-Za-z-])/g, (m, a, c) => a + LV(c))).join("");
/* ---------- name the parts ---------- */
const jumO = c => { const N = terms(c).map(t => t[1]); let o; do o = shuffle(N); while(o[0] === N[0]); return o; };
function poName(level){
  const sw = level === "sweet", md = level === "medium", d = sw ? pick([2, 3]) : pick([3, 4]); let c; do { c = [...Array(d + 1)].map(() => nzr(sw ? 2 : -9, 9)); if(!sw){ if(Math.random() < .45) c[d] = pick([1, -1]); if(md || Math.random() < .5) c[rnd(1, d - 1)] = 0; } } while(new Set(c.filter(Boolean).map(Math.abs)).size < c.filter(Boolean).length);
  const ord = sw ? null : jumO(c), T = terms(c, ord), h = ord ? jumH(c, ord) : polH(c), k = pick(powsOf(d).filter(n => n && n < d && (sw || !md || true))), L = c[d], first = T[0];
  const rows = [rowNum("Degree", d, { slips:slipL(d, [[T.length, "That is how many terms there are. The degree is the highest power."], [L, "That is the leading coefficient. The degree is a power."], [first[1], "That is the power of the term written first. Look for the highest."]]) }), rowNum("Leading coefficient", L, { slips:slipL(L, [[-L, "Its sign goes with it."], [first[0], "That goes with the term written first. The leading term has the highest power."], [d, "That is the degree: the power, not the number in front."], [0, `${EQ0(powH(d))} means one ${EQ0(powH(d))}.`]]) }), rowNum("Constant term", c[0], { slips:slipL(c[0], [[-c[0], "Its sign goes with it."], [cfAt(c, 1), `That is in front of ${X_}. The constant term has no ${X_}.`]]) })];
  if(!sw) rows.splice(2, 0, rowNum(`Coefficient of ${EQ0(powH(k))}`, c[k], { slips:slipL(c[k], [[-c[k], "Its sign goes with it."], [k, "That is the power."], [1, c[k] ? "" : `There is no ${EQ0(powH(k))} term, so its coefficient is 0.`]]) }));
  const it = FORMQ(ANQ(Object.assign({ tab:2, kind:"names", l:level === "sweet" ? "sweet" : "mild", c }, ord ? { ord } : {}), { cat:"po-name", key:"nm" + d, start:"lead", stop:"order", view:VPO.nm, q:`${EQ0(`${PX("P")} = ${h}`)}. Name its parts.`, why:() => `The highest power is ${d}, so the leading term is ${terH(L, d)}.${sw ? "" : c[k] ? ` The coefficient of ${EQ0(powH(k))} is ${cfT(c[k])}, with its sign.` : ` There is no ${EQ0(powH(k))} term, so its coefficient is 0.`} The constant term has no ${X_}: ${cfT(c[0])}.` }), rows); return it;
}
/* ---------- which one is it? ---------- */
function poWhich(level){
  const sw = level === "sweet", d = pick([2, 3, 4]), L = sw ? rnd(2, 6) : nzr(-6, 6, [1]), k = nzr(sw ? 2 : -8, 8, [L, d, -L]), mid = nzr(sw ? 2 : -7, 7, [L, k]), mono = !sw && Math.random() < .4, l = mono ? 1 : L, m = rnd(1, d - 1), mk = (D, a, b, e) => { const c = Array(D + 1).fill(0); c[D] = a; c[0] = b; const q = Math.min(e == null ? m : e, D - 1); if(q > 0) c[q] = mid; return c; }, W = c => sw ? polH(c) : jumH(c, jumO(c));
  const c = mk(d, l, k); return MC({ cat:"po-which", key:"wh", two:false, q:`Which polynomial ${mono ? "is <b>monic</b>, with" : "has"} degree ${d}${mono ? " and" : `, leading coefficient ${cfT(L)} and`} constant term ${cfT(k)}?`, ...optsP([[c, null, W(c)], [mk(d, k, l), `Its leading coefficient is ${cfT(k)}, and its constant term is ${cfT(l)}.`, W(mk(d, k, l))], [mk(d + 1, l, k), `Its degree is ${d + 1}: that is its highest power.`, W(mk(d + 1, l, k))], [mk(d, -l, k), `Its leading coefficient is ${cfT(-l)}.`, W(mk(d, -l, k))]]), why:() => `Look for the highest power first. In ${polH(c)} it is ${d}, and the number in front of ${EQ0(powH(d))} is ${cfT(l)}${mono ? ", so it is monic" : ""}.` });
}
/* a polynomial of your own */
function poMake(level){
  const sp = level === "spicy", d = pick([3, 4]), k = nzr(-9, 9, [1, -1]), n = pick([3, 4]), zero = rnd(1, d - 1), lead = sp ? pick([-1, 1, 2, -3]) : 1, c0 = Array(d + 1).fill(0); c0[d] = lead; c0[0] = k; if(sp) c0[zero === 1 ? 2 : 1] = 5; else [...Array(d - 1).keys()].map(i => i + 1).slice(0, n - 2).forEach((i, j) => { c0[i] = j + 2; });
  const v1 = sp ? pick([4, 6, -2, 10]) : null; if(sp){ const o = zero === 1 ? 2 : 1; c0[o] = v1 - lead - k; if(!c0[o]) return poMake(level); }
  return POLYQ({ cat:"po-make", key:"mk", q:sp ? `Type a polynomial with degree ${d}, leading coefficient ${cfT(lead)}, constant term ${cfT(k)}, <b>no</b> ${EQ0(powH(zero))} term, and ${EQ0(`${PX("P", 1)} = ${nu(v1)}`)}.` : `Type a <b>monic</b> polynomial with degree ${d}, constant term ${cfT(k)} and exactly ${wordN(n)} terms.`, why:() => `There are many. One is ${polH(c0)}.` }, null, { keys:["²", "³"].concat(d > 3 ? ["⁴"] : [], ["−"]), chk:r => {
    const c = r.c, T = terms(c); if(!isExpd(r.a)) return { nudge:"Multiply it out and collect the like terms, so that every part can be seen." }; if(degP(c) !== d) return `Its degree is ${degP(c)}. The highest power has to be ${d}.`; if(Math.abs(c[d] - lead) > 1e-9) return lead === 1 ? `It isn’t monic: its leading coefficient is ${cfT(c[d])}.` : `Its leading coefficient is ${cfT(c[d])}.`; if(Math.abs(cfAt(c, 0) - k) > 1e-9) return `Its constant term is ${cfT(cfAt(c, 0))}.`; if(!sp) return T.length === n ? true : `It has ${T.length === 1 ? "only one term" : `${wordN(T.length)} terms`}.`; if(Math.abs(cfAt(c, zero)) > 1e-9) return `It has a term with ${EQ0(powH(zero))}.`; return Math.abs(valP(c, 1) - v1) < 1e-9 ? true : `Everything is right except ${PA(1)}: yours is ${nu(valP(c, 1))}. Add its coefficients.`; } });
}
/* ---------- put a number in ---------- */
const putSl = (c, x) => { const r = valP(c, x), L = [], hi = terms(c).find(([v, n]) => n > 1); if(x < 0){ L.push([r6(c.reduce((s, v, n) => s + v * (n > 1 && n % 2 === 0 ? -Math.pow(x, n) : Math.pow(x, n)), 0)), `${EQ0(`(${nu(x)})<sup>2</sup> = ${nu(x * x)}`)}: two negatives make a positive.`]); L.push([valP(c, -x), `That is ${PA(-x)}. The number that goes in is ${nu(x)}.`]); } if(hi && Math.abs(hi[0]) !== 1) L.push([r6(c.reduce((s, v, n) => s + (n > 1 ? Math.sign(v) * Math.pow(Math.abs(v) * x, n) : v * Math.pow(x, n)), 0)), `The power belongs to ${X_} only: ${EQ0(terB(hi[0], hi[1], 1))} is ${EQ0(`${cfT(Math.abs(hi[0]))} × ${nP(x)}<sup>${hi[1]}</sup>`)}.`]); if(hi) L.push([r6(c.reduce((s, v, n) => s + v * (n ? n * x : 1), 0)), `${EQ0(`${nP(x)}<sup>${hi[1]}</sup>`)} is ${EQ0(Array(hi[1]).fill(nP(x)).join(" × "))}, not ${EQ0(`${hi[1]} × ${nP(x)}`)}.`]); if(cfAt(c, 0)) L.push([r6(r - c[0]), `Don’t forget the constant term, ${cfT(c[0])}.`]); L.push([r6(c.reduce((s, v, n) => s + Math.abs(v) * Math.abs(Math.pow(x, n)), 0)), "Check the signs."], [r6(-r), "Check the signs."]); return slipL(r, L); };
function poVal(level){
  let c, x, a; if(level === "sweet"){ c = [rnd(1, 9), rnd(1, 6), rnd(1, 3)]; x = pick([2, 3, 4]); a = pick([1, 10]); } else if(level === "mild"){ c = [rnd(1, 8), rnd(1, 5), pick([0, 1, 2]), pick([1, 1, 2])]; x = pick([-1, -2, -2]); a = 2; } else if(level === "medium"){ c = [nzr(-8, 8), nzr(-5, 5), 0, pick([1, 2])]; if(Math.random() < .5) c = [nzr(-6, 6), 0, nzr(-4, 4), pick([1, 2])]; x = pick([-2, -3, 3]); a = 1; } else { x = pick([.5, -.5, 1.5, -1.5]); const q = Math.abs(x) === .5; c = q ? [nzr(-5, 5), nzr(-6, 6), 2 * nzr(-4, 4), 8 * pick([1, -1, 1])] : [nzr(-6, 6), 2 * nzr(-3, 3), 4 * pick([1, 2, -1])]; a = 2; }
  const v = valP(c, x); return NUMQ(ANQ({ tab:3, kind:"put", l:"mild", c, v:[a, x] }, { cat:"po-val", key:"vl", start:"heads", stop:"heads2", view:VPO.put, q:`${defP(c)}. What is ${PA(x)}?`, why:() => `Put ${nu(x)} in place of every ${X_}${x < 0 ? ", in brackets" : ""}. ${subH(c, x)}.` }), [F(v, { neg:v < 0, frac:!isWh(v), slips:putSl(c, x) })], `${PA(x)} = @0@`);
}
/* P(0) and P(1): two that need no working */
function poZero(level){
  const sw = level === "sweet"; let c; do c = sw ? [rnd(1, 9), rnd(1, 6), rnd(1, 5)] : [nzr(-9, 9), nzr(-6, 6), nzr(-5, 5), pick([1, 2, -1])]; while(valP(c, 1) === c[0] || !valP(c, 1)); const s1 = valP(c, 1);
  return FORMQ(ANQ({ tab:3, kind:"put", l:"mild", c, v:[2, -1] }, { cat:"po-zero", key:"z0", start:"heads", stop:"sum", only:["heads", "sum"], only2:["zero", "uno"], view:VPO.put, q:`${defP(c)}. Two that you can do in your head:`, why:() => `When ${X_} is 0, only the constant term is left: ${EQ0(`${PX("P", 0)} = ${cfT(c[0])}`)}. When ${X_} is 1, every power is 1, so add the coefficients: ${EQ0(`${PX("P", 1)} = ${wortH(c, 1)} = ${nu(s1)}`)}.` }), [rowNum(PA(0), c[0], { al:"P of 0", slips:slipL(c[0], [[0, `The constant term has no ${X_}, so it is still there.`], [s1, `That is ${PA(1)}.`], [-c[0], "Its sign goes with it."]]) }), rowNum(PA(1), s1, { al:"P of 1", slips:slipL(s1, [[c[0], `That is ${PA(0)}. Now every power is worth 1.`], [r6(s1 - c[0]), "Don’t forget the constant term."], [c.reduce((a, b) => a + Math.abs(b), 0), "Check the signs."]]) })]);
}
/* a coefficient is missing */
function poK(level){
  const sp = level === "spicy", x = sp ? pick([-2, -1, 3, -3]) : pick([2, 3]), n = sp ? pick([1, 2]) : pick([1, 2]), d = 3; let c; do { c = [nzr(-8, 8), nzr(-5, 5), nzr(-4, 4), 1]; c[n] = nzr(-5, 6); } while(Math.abs(valP(c, x)) > 60); const r = valP(c, x), k = c[n], w = Math.pow(x, n), rest = r6(r - k * w), K_ = LV("k");
  const h = EQ0(`${PX("P")} = ` + powsOf(d).filter(m => m === n || c[m]).map((m, i) => m === n ? (i ? " + " : "") + K_ + powH(m) : signHO(c[m], !i) + terB(c[m], m, 1)).join("")), eq = EQ0(powsOf(d).filter(m => m === n || c[m]).map((m, i) => { if(m === n) return signHO(w, !i) + (Math.abs(w) === 1 ? "" : nu(Math.abs(w))) + K_; const z = c[m] * Math.pow(x, m); return signHO(z, !i) + nu(Math.abs(z)); }).join("") + ` = ${nu(r)}`);
  return NUMQ(ANQ({ tab:3, kind:"put", l:"spicy", k:n, c, v:x }, { cat:"po-k", key:"k" + n, start:"heads", stop:"heads", view:VPO.put, q:`${h}, and ${EQ0(`${PX("P", nu(x))} = ${nu(r)}`)}. What is ${K_}?`, why:() => `Put ${nu(x)} in: ${eq}. So ${EQ0(`${Math.abs(w) === 1 ? (w < 0 ? MINUS : "") : nu(w)}${K_} = ${nu(r6(r - rest))}`)}, and ${EQ0(`${K_} = ${cfT(k)}`)}.` }), [F(k, { neg:true, slips:slipL(k, [[r6(r - rest), `That is ${EQ0(`${w === -1 ? MINUS : w === 1 ? "" : nu(w)}${K_}`)}. ${K_} is multiplied by ${EQ0(n > 1 ? `${nP(x)}<sup>${n}</sup>` : nu(x))}.`], [-k, "Check the sign."], [r6((r + rest) / w), "Take the other numbers to the other side with care."], n > 1 ? [r6((r - rest) / (n * x)), `${EQ0(`${nP(x)}<sup>2</sup> = ${nu(x * x)}`)}.`] : [null, ""], x < 0 && n > 1 ? [r6((r - rest) / -w), `${EQ0(`(${nu(x)})<sup>2</sup> = ${nu(x * x)}`)}.`] : [null, ""]]) })], `${K_} = @0@`);
}
/* ---------- add and take away ---------- */
function poSum(level){
  const sw = level === "sweet", sp = level === "spicy", R = d => { let c; do c = [...Array(d + 1)].map(() => sw ? rnd(1, 8) : rnd(-7, 8)); while(!c[d] || terms(c).length < 2); return c; };
  let p, q, m = 1, n = sw ? pick([1, 1, 1, -1]) : level === "mild" ? pick([1, -1, -1]) : level === "medium" ? pick([-1, -1, 1]) : 0, r;
  do { const d = sw ? 2 : pick([2, 3]), e = sw ? 2 : level === "mild" ? d : pick([d, 2, d === 3 ? 1 : 2]); p = R(d); q = R(e); if(level === "medium" && d === 3) p[pick([1, 2])] = 0; if(sp){ m = pick([2, 3]); n = pick([-1, -2, -3, 2]); } if(sw && n < 0) q = q.map((v, i) => rnd(1, Math.max(1, p[i] - 1))); r = linP(m, p, n, q); } while(degP(r) < (sw ? 2 : 1) || sw && terms(r).length < 3 || !sw && p.concat(q).every(v => v >= 0) || sameP(p, q));
  const sub = n < 0, ask = sp ? EQ0(`${m}${PX("P")} ${sub ? MINUS : "+"} ${Math.abs(n) === 1 ? "" : Math.abs(n)}${PX("Q")}`) : EQ0(`${PX("P")} ${sub ? MINUS : "+"} ${PX("Q")}`), o = ANQ({ tab:4, kind:"sum", l:"mild", m, n, p, q }, { cat:sub ? "po-sub" : "po-add", key:"s" + (sub ? "-" : "+"), start:"like", stop:sub && !sp ? "flip" : "like", view:VPO.sum, q:`${defP(p)}<br>${defP(q, "Q")}<br>What is ${ask}?`, why:() => `${sub ? `Taking away changes <b>every</b> sign of ${P_("Q")}. ` : ""}Like terms go together: ${powsOf(Math.max(degP(p), degP(q))).map(i => { const a = r6(m * cfAt(p, i)), b = r6(n * cfAt(q, i)); return EQ0(`${cfT(a)} ${b < 0 ? MINUS : "+"} ${cfT(Math.abs(b))} = ${cfT(r6(a + b))}`); }).join(", ")}. So it is ${polH(r)}.` });
  if(sw){ const C = powsOf(2).map(i => r[i]); return NUMQ(o, C.map((v, j) => { const i = 2 - j; return F(v, { w:"co", neg:true, al:`How many ${["ones", "x", "x squared"][i]}`, slips:slipL(v, [[sub ? p[i] + q[i] : p[i] - q[i], sub ? "This one takes away." : "This one adds."], [p[i] * q[i], "Add them, don’t multiply."]]) }); }), `@0@${powH(2)} + @1@${X_} + @2@`); }
  const first = linP(m, p, n, q).slice(); const one = trimP(powsOf(Math.max(degP(p), degP(q))).reverse().map(i => i === degP(q) ? m * cfAt(p, i) + n * cfAt(q, i) : m * cfAt(p, i) + Math.abs(n) * cfAt(q, i)));
  return POLYQ(o, r, { slips:slipP(r, [sub ? [one, `Only the first sign of ${P_("Q")} was changed. The minus belongs to <b>every</b> term.`] : null, [linP(m, p, -n, q), sub ? "That adds. Take away every term." : "That takes away."], sp ? [linP(1, p, Math.sign(n), q), "The numbers in front count too."] : null, sub ? [linP(-m, p, -n, q), `That is the other way round.`] : null]) });
}
function poBack(level){
  const sp = level === "spicy"; let p, q, r; do { p = [nzr(-7, 7), rnd(-6, 6), nzr(-5, 5)]; q = [nzr(-7, 7), nzr(-6, 6), rnd(-5, 5)]; if(sp){ p.push(pick([1, 2])); q.push(pick([0, 1, -1])); } p = trimP(p); q = trimP(q); r = linP(1, p, 1, q); } while(degP(q) < 1 || degP(r) < 2); const sb = sp && Math.random() < .5; const R = sb ? linP(1, p, -1, q) : r;
  return POLYQ(ANQ({ tab:4, kind:"sum", l:"spicy", back:true, p, q }, { cat:"po-back", key:"bk", after:sb, start:"cols", stop:"cols", view:VPO.sum, q:`${defP(p)}, and ${EQ0(`${PX("P")} ${sb ? MINUS : "+"} ${PX("Q")} = ${polH(R)}`)}. What is ${P_("Q")}?`, why:() => sb ? `${EQ0(`${PX("Q")} = ${PX("P")} ${MINUS} (${polH(R)})`)}, a column at a time: ${polH(q)}.` : `Take ${P_()} away from ${polH(R)}, a column at a time: ${polH(q)}.` }), q, { slips:slipP(q, [[linP(1, R, 1, p), sb ? "That adds the two that are known." : `That adds ${P_()} again. Take it away.`], [linP(-1, q, 0, [0]), "Every sign is the wrong way round. Which one is taken away?"]]) });
}
/* ---------- multiply ---------- */
function poMul(level){
  let a, b; if(level === "sweet"){ a = [rnd(1, 6), 1]; b = [rnd(1, 7), pick([1, 1, 2])]; } else if(level === "mild"){ a = [nzr(-3, 5), 1]; b = [rnd(1, 6), nzr(-4, 5), 1]; } else if(level === "medium"){ a = [nzr(-5, 5), pick([1, 2])]; b = [nzr(-6, 6), pick([0, nzr(-4, 4)]), 1]; } else { a = [nzr(-4, 4), nzr(-3, 3), 1]; b = [nzr(-4, 4), nzr(-3, 3), 1]; }
  const c = mulP(a, b), E = `${brS(a)}<wbr>${brS(b)}`, oth = AN.atLev(5, { sweet:"sweet", mild:"mild", medium:"med", spicy:"spicy" }[level] === "spicy" ? "med" : { sweet:"sweet", mild:"mild", medium:"med" }[level]);
  const why = () => { const L = powsOf(degP(c)).map(n => { const P = []; terms(a).forEach(([u, i]) => terms(b).forEach(([w, j]) => { if(i + j === n) P.push([u * w, n]); })); return P.length > 1 ? EQ0(`${P.map(([v], i) => signHO(v, !i) + terB(v, n, 1)).join("")} = ${terH(cfAt(c, n), n)}`) : ""; }).filter(Boolean); return `Every part of one side times every part of the other. ${L.length ? `${L.join(", ")}. ` : ""}The answer is ${polH(c)}.`; };
  if(level === "sweet" || level === "mild") return MULQ(ANQ(oth, { cat:"po-mul", key:"ml", start:"cell", stop:"last", view:VPO.ot, q:`Fill in the grid for ${E}. Then collect the like terms.`, why }), a, b, { ans:level === "sweet" ? "co" : "type", term:level === "mild" });
  const t0 = trimP([...Array(degP(c)).fill(0).map((v, i) => i ? v : c[0]), c[degP(c)]]);
  if(level === "spicy" && Math.random() < .6) return MULQ({ cat:"po-mul", key:"ms", q:`Multiply ${E}. Use the grid, then collect the like terms.`, why }, a, b, { ans:"type", term:true });
  return POLYQ(ANQ(Object.assign({ tab:5, kind:"mul", l:"med", a, b }), { cat:"po-mul", key:"mt", start:"cell", stop:"cell", view:VPO.mul, q:`Multiply out ${E}, and collect the like terms.`, why }), c, { slips:slipP(c, [[t0, "Every part has to be multiplied by every part, not only the first by the first and the last by the last."], [mulP([-a[0], ...a.slice(1)], b), "Check the signs."], [linP(1, a, 1, b), "Those are added. Multiply them."]]) });
}
/* what is missing in one bracket? */
function poMiss(level){
  const sp = level === "spicy"; let a, b, t, v; do { a = [nzr(-5, 6), sp ? pick([1, 2]) : 1]; b = [nzr(-5, 6), nzr(-5, 6), 1]; t = sp ? pick([1, 2]) : 2; } while(!cfAt(b, t) || !cfAt(mulP(a, b), t)); const c = mulP(a, b), A_ = LV("a"), bk = EQ0(`(${polH([0, a[1]])} + ${A_})`), p = b[t] * a[0], q = cfAt(b, t - 1) * a[1]; v = c[t]; const ex = EQ0(`${cfT(b[t]) === "1" ? "" : b[t] === -1 ? MINUS : cfT(b[t])}${A_} ${q < 0 ? MINUS : "+"} ${nu(Math.abs(q))} = ${nu(v)}`);
  return NUMQ(ANQ({ tab:5, kind:"mul", l:"spicy", t, a, b }, { cat:"po-miss", key:"ms" + t, after:true, start:"eq", stop:"eq", view:VPO.mul, q:`In ${bk}<wbr>${brS(b)}, the coefficient of ${EQ0(powH(t))} is ${cfT(v)}. What is ${A_}?`, why:() => `Two pieces make ${EQ0(powH(t))}: ${EQ0(`${polH([0, a[1]])} × ${nTm(cfAt(b, t - 1), t - 1)}`)} and ${EQ0(`${A_} × ${nTm(b[t], t)}`)}. So ${ex}, and ${EQ0(`${A_} = ${nu(a[0])}`)}.` }), [F(a[0], { neg:true, slips:slipL(a[0], [[v, `The ${EQ0(powH(t))} comes from two pieces of the grid. Find the other one first.`], [r6((v + q) / b[t]), "Take the other piece away."], [r6(v - q), b[t] === 1 ? "" : `That is ${EQ0(`${cfT(b[t])}${A_}`)}.`], [-a[0], "Check the sign."]]) })], `${A_} = @0@`);
}
/* the degree and the two ends of a product, without multiplying it out */
function poLead(level){
  const sp = level === "spicy", da = sp ? pick([2, 3]) : pick([1, 2]), db = pick([2, 3]); let a, b; do { a = randP(da, -6, 6, { lead:nzr(-3, 4) }); b = randP(db, -6, 6, { lead:nzr(-3, 4) }); } while(!a[0] || !b[0] || Math.abs(a[da] * b[db]) < 2 || a[da] * b[db] === a[da] + b[db]); const d = da + db, L = a[da] * b[db], k = a[0] * b[0];
  return FORMQ(ANQ({ tab:2, kind:"names", l:"spicy", A:a, B:b }, { cat:"po-lead", key:"ld", start:"lead", stop:"lead", view:VPO.nm, q:`${EQ0(`${PX("P")} = `)}${brS(a)}<wbr>${brS(b)}. Don’t multiply it all out.`, why:() => `The highest powers multiply: ${EQ0(`${nTm(a[da], da)} × ${nTm(b[db], db)} = ${terH(L, d)}`)}. The two constant terms multiply: ${EQ0(`${nP(a[0])} × ${nP(b[0])} = ${nu(k)}`)}.` }), [rowNum("Degree", d, { slips:slipL(d, [[da * db, "When powers are multiplied, the indices are added."], [Math.max(da, db), "The product has a higher power than either bracket."]]) }), rowNum("Leading coefficient", L, { slips:slipL(L, [[a[da] + b[db], "Multiply the two numbers in front."], [-L, "Check the signs."]]) }), rowNum("Constant term", k, { slips:slipL(k, [[a[0] + b[0], "Multiply the two constant terms."], [-k, "Check the signs."]]) })]);
}
/* the degree of a sum and of a product */
function poCan(level){
  const d = pick([3, 4]), l = rnd(1, 5), a = randP(d, -5, 5, { lead:l }), e = d - 1, b = a.map((v, i) => i === d ? -l : rnd(-5, 5)); if(!(a[e] + b[e])) b[e] += 1; const s = linP(1, a, 1, b), ds = degP(s);
  return FORMQ({ cat:"po-can", key:"cn", q:`${defP(a)}<br>${defP(b, "Q")}<br>What are the degrees?`, why:() => `In the sum, ${EQ0(`${terH(l, d)} + ${nTm(-l, d)} = 0`)}, so the highest power left is ${ds}. In the product, ${EQ0(`${terH(l, d)} × ${nTm(-l, d)} = ${terH(-l * l, 2 * d)}`)}.` }, [rowNum(EQ0(`${PX("P")} + ${PX("Q")}`), ds, { al:"Degree of the sum", slips:slipL(ds, [[d, `The two ${EQ0(powH(d))} terms make 0. What is the highest power that is left?`], [2 * d, "Powers are added when you multiply, not when you add."]]) }), rowNum(EQ0(`${PX("P")} × ${PX("Q")}`), 2 * d, { al:"Degree of the product", slips:slipL(2 * d, [[d * d, `Add the powers: ${EQ0(`${powH(d)} × ${powH(d)} = ${powH(2 * d)}`)}.`], [d, "The highest powers are multiplied."]]) })]);
}
/* ---------- put a claim right ---------- */
const MIS_PO = {
  deg:() => { const c = pick([[5, 0, 0, 2], [-1, 3, 0, 0, 1], [4, 0, 1]]), T = terms(c).length; return { q:[c, `The degree is ${T}, because there are ${wordN(T)} terms.`], L:[["The degree is the highest power, not the number of terms"], ["The degree is the leading coefficient", "That is the number in front. The degree is a power."], ["The constant term doesn’t count as a term", "It does count. But the degree isn’t the number of terms."]], w:`The highest power is ${degP(c)}, so the degree is ${degP(c)}.` }; },
  like:() => { const a = rnd(2, 5), b = rnd(2, 6); return { q:[null, `${polH([0, 0, a])} + ${polH([0, 0, b])} = ${polH([0, 0, 0, 0, a + b])}`], L:[["Adding doesn’t change the power"], ["The numbers in front should be multiplied", "Like terms are added, so the numbers in front are added."], [`They aren’t like terms`, `Both are ${EQ0(powH(2))}, so they are.`]], w:`${a} of something and ${b} more of the same thing: ${polH([0, 0, a + b])}.` }; },
  neg:() => { const x = -pick([2, 3, 4]); return { q:[[1, 0, 1], `${EQ0(`${PX("P", nu(x))} = ${MINUS}${x * x} + 1 = ${nu(1 - x * x)}`)}`], L:[[`${EQ0(`(${nu(x)})<sup>2</sup>`)} is ${x * x}, not ${nu(-x * x)}`], [`${nu(x)} should be doubled, not squared`, "Squared means times itself."], ["The 1 should be taken away", "The rule adds 1."]], w:`Put brackets round a negative number: ${EQ0(`(${nu(x)})<sup>2</sup> + 1 = ${x * x + 1}`)}.` }; },
  sub:() => { const p = [rnd(4, 9), rnd(3, 7), rnd(3, 5)], q = [rnd(1, 3), rnd(1, 2), rnd(1, 2)], bad = [p[0] + q[0], p[1] + q[1], p[2] - q[2]]; return { q:[null, `${EQ0(`(${polH(p)}) ${MINUS} (${polH(q)})`)} ${EQ0(`= ${polH(bad)}`)}`], L:[["The minus belongs to every term in the second bracket"], [`The ${EQ0(powH(2))} terms should be added`, "They are taken away, and that part is right."], ["The brackets should be multiplied", "There is a minus between them."]], w:`It is ${polH(linP(1, p, -1, q))}.` }; },
  sq:() => { const a = rnd(2, 6); return { q:[null, `${EQ0(`(${X_} + ${a})<sup>2</sup> = ${powH(2)} + ${a * a}`)}`], L:[[`Two pieces of the grid are missing: ${terH(a, 1)} and ${terH(a, 1)}`], [`${EQ0(`${a}<sup>2</sup>`)} should be ${2 * a}`, `${EQ0(`${a} × ${a} = ${a * a}`)}.`], [`${EQ0(powH(2))} should be ${terH(2, 1)}`, `${EQ0(`${X_} × ${X_} = ${powH(2)}`)}.`]], w:`It is ${polH([a * a, 2 * a, 1])}. Try ${xE(1)}: ${EQ0(`${a + 1}<sup>2</sup> = ${(a + 1) * (a + 1)}`)}.` }; },
  ind:() => { const m = rnd(2, 4), n = rnd(2, 3), a = rnd(2, 5), b = rnd(2, 5); return { q:[null, `${EQ0(`${terH(a, m)} × ${terH(b, n)} = ${terH(a * b, m * n === m + n ? m + n + 1 : m * n)}`)}`], L:[["The powers should be added"], ["The numbers in front should be added", "They are multiplied, and that part is right."], ["Different powers can’t be multiplied", `They can: ${EQ0(`${X_} × ${powH(2)} = ${powH(3)}`)}.`]], w:`${EQ0(`${powH(m)} × ${powH(n)}`)} is ${m + n} ${X_}’s multiplied together: ${terH(a * b, m + n)}.` }; },
  lead:() => { const c = [6, 5, 0, -1]; return { q:[c, `The leading coefficient is 0, because ${EQ0(`${MINUS}${powH(3)}`)} has no number in front.`], L:[[`${EQ0(`${MINUS}${powH(3)}`)} means ${EQ0(`${MINUS}1${powH(3)}`)}`], ["The leading coefficient is 5", "That goes with a lower power."], ["The leading coefficient is 3", "That is the degree."]], w:`The leading coefficient is ${MINUS}1.` }; },
  mono:() => { const c = [1, 1, 3]; return { q:[c, `It is monic, because ${X_} has no number in front.`], L:[["Only the leading coefficient matters, and it is 3"], ["Monic means that it has one term", "Monic means that the leading coefficient is 1."], ["Monic means that the constant term is 1", "It is about the leading term."]], w:`The leading term is ${terH(3, 2)}, so it is non-monic.` }; }
};
const MISL_PO = { sweet:["deg", "like", "ind"], mild:["neg", "sub", "deg", "mono", "ind"], medium:["sub", "sq", "neg", "lead", "ind"], spicy:["sq", "sub", "lead", "mono", "neg"] };
function misQ(cat, key, z){ const who = pick(PEOPLE); return MC({ cat, key, q:`${z.q[0] ? `${defP(z.q[0])}.<br>` : ""}${SAYS(who, z.q[1])}<br>That isn’t right. What went wrong?`, ...optsD(z.L), why:() => z.w }); }
function poMis(level){ const k = pick(MISL_PO[level]); return misQ("po-mis", "m" + k, MIS_PO[k]()); }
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
