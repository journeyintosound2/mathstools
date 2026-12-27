/* =====================================================================
   LOGARITHMS — STUDENT QUIZZES (2026-12-25)
   built file: do not edit
   ---------------------------------------------------------------------
   Source: tools/logarithms-quiz/parts/*.js, the card, the marking and
   the page of the linear family (tools/linear-quiz/parts), and the
   engines of the teaching tools What Power? (ENG.wp) and Add the Steps
   (ENG.at), cut and wrapped by engines.py. Fix an engine in its tool (or
   in tools/relate), then re-run tools/logarithms-quiz/build.py.

   Four pages, one engine (window.LGQ.scope): What Power? (wp) · Laws (lw)
   · Graphs, Equations and Scales (ge) · Mixed (mix). Each runs Sweet to
   Spicy, ten questions. Stage 5 (Path): MA5-LOG-P-01.

   The card on the left is ONE question. The panel on the right is THE
   MODEL: the teaching tool's own board for that question, with Show me ▸
   / ◀. Before checking it stops short of the answer; after checking the
   whole story unlocks. Sweet and Mild: beside the question. Medium: the
   figure alone, and the steps on request (recorded). Spicy: the figure
   alone; the steps only after checking.

   Colours everywhere: the base is purple, the power (the logarithm) is
   orange, the number is blue.

   Only the FIRST check scores; an empty or unreadable check, or a nudge
   (right, but not as it was asked for), is free; Next on an unanswered
   question counts as wrong. Nothing typed is ever saved.
   ===================================================================== */
(() => {
"use strict";
const CFG = Object.assign({ scope:"mix", tool:"logarithms-mixed-student-quiz", title:"Logarithms: Mixed", short:"Mixed", mastery:"logarithms-mixed" }, window.LGQ || {});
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
const SETQ = { what:true, lev:"mix" };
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
  GR.logs(true);
  return GR;
})();
ENG.wp = (function(HOOK){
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
     WHAT POWER?: settings and questions
     Numbers are kept as fractions (relate/logs.js): a base, a power and a number, and b^e = n
     ===================================================================== */
  const STORE = "mmt.whatPower.v1";
  const TABS = [1, 2, 3, 4, 5];
  const TAG = { 1:"Too big for the ruler", 2:"What power?", 3:"Say it both ways", 4:"Between the marks", 5:"Swap x and y" };
  const SET0 = { tab:1, lev:"mix", what:true };

  /* ---------------- things to put on a line. Every value is rounded ----------------
     [name on the card, value, picture, how it is said in a sentence] · u the unit · w what the line measures
     Checked 25 Dec 2026: magpie 212 to 335 g (Australian Bird Study Association) · red kangaroo up to 92 kg (Australian Museum) · Olympic pool 2 500 000 L, Sydney Harbour about 500 billion L (Bureau of Meteorology)
     snail 0.05 km/h · space station 28 000 km/h. The others are everyday sizes, rounded to a power of 10 or to one figure ---------------- */
  const SETS = {
    mass:{ u:"g", w:"mass in grams", it:[["paper clip", 1, "clip"], ["apple", 100, "apple"], ["bag of rice", 1e4, "bag"], ["small car", 1e6, "car"], ["blue whale", 1e8, "whale"]] },
    dist:{ u:"m", w:"distance in metres", it:[["guitar", 1, "guitar"], ["100 m race", 100, "run"], ["10 km run", 1e4, "shoe"], ["1000 km drive", 1e6, "road"]] },
    money:{ u:"$", w:"price in dollars", it:[["pencil", 1, "pencil"], ["pair of shoes", 100, "shoe"], ["laptop", 1000, "laptop"], ["house", 1e6, "home"]] },
    ppl:{ u:"people", w:"number of people", it:[["one person", 1, "user"], ["basketball game", 10, "ball"], ["school", 1000, "school"], ["full MCG", 1e5, "stad"]] },
    water:{ u:"L", w:"water in litres", it:[["bottle", 1, "bottle"], ["bucket", 10, "bucket"], ["water tank", 1e4, "barrel"], ["Olympic pool", 2.5e6, "pool"], ["Sydney Harbour", 5e11, "bridge"]] },
    anim:{ u:"g", w:"mass in grams", it:[["mouse", 20, "mouse"], ["magpie", 300, "feather"], ["kangaroo", 9e4, "roo"], ["elephant", 5e6, "ele"], ["blue whale", 1e8, "whale"]] },
    crowd:{ u:"people", w:"number of people", it:[["class", 30, "users"], ["school", 1000, "school"], ["full stadium", 8e4, "stad"], ["Sydney", 5e6, "bridge"], ["the world", 8e9, "world"]] },
    tiny:{ u:"g", w:"mass in grams", it:[["ant", .001, "bug"], ["bee", .1, "bee"], ["paper clip", 1, "clip"], ["apple", 100, "apple"], ["small car", 1e6, "car"]] },
    speed:{ u:"km/h", w:"speed in km/h", it:[["snail", .05, "snail"], ["walking", 5, "walk"], ["car on a motorway", 100, "car"], ["jet", 900, "plane"], ["space station", 28000, "sat"]] }
  };
  /* ---------------- the questions, by level ---------------- */
  const QB = {   // tab 1.  p: which one to place on the ordinary line · h: count the steps to it · r: read another · cmp: how many times as big is the second as the first? · mid: one between two marks · up: n steps past one · neg: one below 1 · bk: from a logarithm to a number
    sweet:[{ c:"mass", p:3, h:2, r:3 }, { c:"dist", p:2, h:2, r:3 }, { c:"money", p:2, h:2, r:1 }, { c:"ppl", p:2, h:2, r:3 }],
    mild:[{ c:"mass", p:3, h:2, r:4, cmp:[1, 3] }, { c:"ppl", p:2, h:3, r:2, cmp:[1, 2] }, { c:"dist", p:2, h:3, r:1, cmp:[1, 2] }, { c:"money", p:2, h:3, r:2, cmp:[2, 3] }],
    med:[{ c:"anim", p:2, h:4, mid:1, up:[1, 2] }, { c:"crowd", p:3, h:1, mid:2, up:[1, 3] }, { c:"water", p:3, h:2, mid:3, up:[1, 4] }],
    spicy:[{ c:"tiny", p:3, h:3, neg:0, cmp:[0, 3] }, { c:"speed", p:3, h:2, neg:0, bk:["a cheetah’s top speed", 2, "km/h"] }, { c:"tiny", p:3, h:4, neg:1, cmp:[1, 4] }]
  };
  const QP = {   // tab 2.  b the base, n the number
    sweet:[{ b:"2", n:"32" }, { b:"3", n:"27" }, { b:"10", n:"1000" }, { b:"5", n:"25" }, { b:"2", n:"64" }, { b:"3", n:"81" }],
    mild:[{ b:"2", n:"1/8" }, { b:"5", n:"1" }, { b:"3", n:"1/9" }, { b:"10", n:"0.01" }, { b:"7", n:"1" }, { b:"4", n:"1/16" }],
    med:[{ b:"8", n:"4" }, { b:"9", n:"3" }, { b:"4", n:"8" }, { b:"8", n:"2" }, { b:"27", n:"9" }, { b:"16", n:"8" }],
    spicy:[{ b:"1/2", n:"8" }, { b:"2", n:"-8" }, { b:"9", n:"1/3" }, { b:"1/3", n:"9" }, { b:"3", n:"0" }, { b:"8", n:"1/4" }]
  };
  const QW = {   // tab 3.  b^e = n, given as a power ("pow") or as a logarithm ("log") · nx: the next one, given the other way · un: the one that is not known · letters are allowed
    sweet:[{ b:"3", e:"4", n:"81", from:"pow", nx:["5", "2", "25"] }, { b:"2", e:"5", n:"32", from:"pow", nx:["10", "3", "1000"] }, { b:"5", e:"3", n:"125", from:"log", nx:["2", "4", "16"] }, { b:"10", e:"4", n:"10000", from:"log", nx:["6", "2", "36"] }],
    mild:[{ b:"2", e:"-3", n:"1/8", from:"pow", nx:["7", "0", "1"] }, { b:"9", e:"1/2", n:"3", from:"pow", nx:["2", "-2", "1/4"] }, { b:"4", e:"-2", n:"1/16", from:"log", nx:["25", "1/2", "5"] }, { b:"8", e:"0", n:"1", from:"log", nx:["10", "-1", "1/10"] }],
    med:[{ b:"2", e:"5", n:"32", from:"log", un:"n" }, { b:"7", e:"2", n:"49", from:"log", un:"b" }, { b:"3", e:"-2", n:"1/9", from:"log", un:"n" }, { b:"5", e:"3", n:"125", from:"log", un:"b" }, { b:"16", e:"1/2", n:"4", from:"log", un:"n" }],
    spicy:[{ b:"m", e:"p", n:"q", from:"pow", nx:["c", "k", "h"] }, { b:"1/2", e:"-3", n:"8", from:"log", un:"b" }, { b:"r", e:"s", n:"t", from:"log", nx:["w", "u", "v"] }, { b:"4", e:"3/2", n:"8", from:"log", un:"n" }, { b:"1/3", e:"-2", n:"9", from:"log", un:"b" }]
  };
  const QN = {   // tab 4.  log_b n is not a whole number · or lv: a logarithm, and the number is not known
    sweet:[{ b:"2", n:"10" }, { b:"10", n:"50" }, { b:"3", n:"20" }, { b:"10", n:"300" }],
    mild:[{ b:"2", n:"12" }, { b:"10", n:"55" }, { b:"5", n:"60" }, { b:"2", n:"50" }],
    med:[{ b:"2", n:"10" }, { b:"3", n:"50" }, { b:"10", n:"700" }, { b:"5", n:"15" }],
    spicy:[{ b:"2", n:"0.3" }, { b:"2", lv:4.6 }, { b:"10", n:"0.05" }, { b:"10", lv:2.3 }, { b:"3", n:"0.2" }]
  };
  const QX = {   // tab 5.  a: the base · pt: a point on y = log_a x, and a is not known
    sweet:[{ a:"2" }, { a:"3" }],
    mild:[{ a:"2", more:1 }, { a:"3", more:1 }],
    med:[{ a:"3", pt:["9", "2"] }, { a:"2", pt:["8", "3"] }, { a:"4", pt:["2", "1/2"] }, { a:"5", pt:["1/5", "-1"] }],
    spicy:[{ a:"1/2" }, { a:"1/3" }, { a:"1/2", pt:["4", "-2"] }]
  };
  const BANK = { 1:QB, 2:QP, 3:QW, 4:QN, 5:QX }, LMIX = ["sweet", "mild", "mild", "med", "med", "spicy"], LEVS = ["sweet", "mild", "med", "spicy"];
  const isLet = v => typeof v === "string" && /^[a-z]$/i.test(v);
  /* which steps a question gets */
  function kindOf(q){
    if(q.tab === 1) return "big";
    if(q.tab === 2){ const b = toQ(q.b), n = toQ(q.n); if(n.n <= 0) return "none"; const e = exLog(b, n); return !e ? "none" : e.d > 1 ? "part" : e.n === 0 ? "one" : qv(b) < 1 ? "low" : e.n > 0 ? "cnt" : "back"; }
    if(q.tab === 3) return q.un ? "sol" : isLet(q.b) ? "let" : "sw";
    if(q.tab === 4) return q.lv != null ? "inv" : "btw";
    return q.pt ? "pt" : qv(toQ(q.a)) < 1 ? "dec" : "mir";
  }
  let lastL = "";
  const fullQ = q => { q.kind = kindOf(q); return q; };
  function atLev(t, l, i){ const z = i == null ? pick(BANK[t][l]) : BANK[t][l][i]; return fullQ(Object.assign({ tab:t, l }, JSON.parse(JSON.stringify(z)))); }
  function makeQ(t, set){ let l = set.lev; if(l === "mix"){ do l = pick(LMIX); while(l === lastL && Math.random() < .8); } lastL = l; return atLev(t, l); }
  const DEFQ = {}; TABS.forEach(t => { DEFQ[t] = () => atLev(t, S.set.lev === "mix" ? "sweet" : S.set.lev, 0); });
  const okQ = q => q ? { ok:true } : { ok:false, msg:"Try another question." };
  const qSig = q => JSON.stringify([q.tab, q.kind, q.c, q.p, q.h, q.r, q.cmp, q.mid, q.up, q.neg, q.bk, q.own, q.it, q.b, q.n, q.e, q.from, q.un, q.nx, q.lv, q.half, q.a, q.pt, q.more]);
  const outcomeOf = () => ["MA5-LOG-P-01", "Path: establish logarithms", true];

  /* ---------------- everything the steps and the pictures need ---------------- */
  const T10 = { n:10, d:1 };
  function derive(q){
    if(q.tab === 1){ const D = q.it ? { u:q.u || "", w:q.w || "size", it:q.it } : SETS[q.c], it = D.it.map(z => ({ nm:z[0], v:z[1], q:toQ(z[1]), ic:z[2], lg:Math.log10(z[1]), e:exLog(T10, toQ(z[1])) })), L = it.map(z => z.lg); return { D, it, max:Math.max(...it.map(z => z.v)), v0:Math.min(0, Math.floor(Math.min(...L) + 1e-9)), v1:Math.ceil(Math.max(...L) - 1e-9) }; }
    if(q.tab === 2){ const b = toQ(q.b), n = toQ(q.n), dec = decOf(b); if(q.kind === "none") return { b, n, dec, v0:-5, v1:2 }; const e = exLog(b, n), v = qv(e), R = { b, n, e, v, dec, v0:Math.min(0, Math.floor(v)), v1:Math.max(0, Math.ceil(v)) }; if(q.kind === "part"){ R.r = rootQ(b, e.d); R.v0 = Math.min(v < 0 ? Math.floor(v) : 0, 0); R.v1 = Math.max(1, Math.ceil(v)); } return R; }
    if(q.tab === 3){ const z = v => isLet(v) ? v : toQ(v), b = z(q.b), e = z(q.e), n = z(q.n); return { b, e, n, dec:!isLet(q.b) && decOf(b), nx:q.nx ? q.nx.map(z) : null }; }
    if(q.tab === 4){ const b = toQ(q.b), n = q.n != null ? toQ(q.n) : null, v = n ? logV(b, n) : q.lv, lo = Math.floor(v), t0 = Math.floor(v * 10 + 1e-9) / 10, h0 = Math.floor(v * 100 + 1e-9) / 100; return { b, n, nv:n ? qv(n) : Math.pow(qv(b), q.lv), v, lo, hi:lo + 1, t0:r6(t0), t1:r6(t0 + .1), h0:r6(h0), h1:r6(h0 + .01), r2:r6(Math.round(v * 100) / 100), dec:decOf(b), half:Math.pow(qv(b), lo + .5) }; }
    const a = toQ(q.a), av = qv(a), xs = av >= 5 ? [-1, 0, 1] : av >= 3 ? [-2, -1, 0, 1, 2] : av >= 1 ? [-2, -1, 0, 1, 2, 3] : av <= .3 ? [-2, -1, 0, 1, 2] : [-3, -2, -1, 0, 1, 2], P = xs.map(x => ({ x:Q(x), y:powQ(a, x) }));
    return { a, av, P, W:{ x0:-3.6, x1:9.6, y0:-3.6, y1:9.6 }, pt:q.pt ? q.pt.map(toQ) : null };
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


  /* ================= relate/logs.js: a ruler where equal steps multiply, and what is written about it (25 Dec 2026, the Logarithms series) =================
     After util.js, bits.js, stage.js, graph.js, plane.js, steps.js and polypic.js (not with poly.js: some names are the same).
     Colours everywhere: the base is purple, the power (the logarithm) is orange, the number is blue.
       numbers   Q(n, d) a fraction in lowest terms, with d above 0 · toQ("1/8" | "0.3" | 32) · qv its value · powQ(b, k) b to a whole power, exactly · exLog(b, n) the logarithm as a fraction when it is exact, else null · rootQ(b, m) the mth root of b, when that is exact · logV(b, n) its value · decOf(b) powers of 10 are written as decimals
       writing   a number or a letter: tH as HTML, tT on the board, eT a power on the board · PW(b, e) 2⁵ · LG(b, n) log₂ 32 · eqPW, eqLG the whole sentence · each as HTML, with { c:1 } in colours · sT a base inside board text
                 bigW 2 500 000 → "2.5 million" · sfT 3 or 4 significant figures · EQ0, askD, Yes, optsL, logAdd as in poly.js
       ruler     rulF(x0, x1, v0, v1) where each power is · rulS the ruler: the numbers on it, how many steps from 1 under it · hopS one jump, hopsS several, one after the other · bandS a part of the ruler that is shaded · pinS a mark that points down at it
       sentence  rowP(parts, size) where each part of a sentence goes, so that the numbers can move from 2⁵ = 32 to log₂ 32 = 5 (sentS)
       graphs    expS(sp, key, F, a, o) y = a^x; o.fold from 0 to 1 turns it over the line y = x, and then it is y = log_a x · foldP(p, t) the same for a point ================= */
  const gcdL = (a, b) => { a = Math.abs(a); b = Math.abs(b); while(b) [a, b] = [b, a % b]; return a || 1; };
  const Q = (n, d) => { d = d == null ? 1 : d; if(d < 0){ n = -n; d = -d; } const g = gcdL(n, d); return { n:n / g || 0, d:d / g }; };
  function toQ(v){
    if(v && typeof v === "object") return v; if(typeof v === "string"){ const m = v.split("/"); if(m.length === 2) return Q(+m[0], +m[1]); const z = toQ(+v); if(/\./.test(v)) z.dc = true; return z; }
    let d = 1; while(d < 1e9 && Math.abs(v * d - Math.round(v * d)) > 1e-9 * Math.max(1, Math.abs(v * d))) d *= 10; return Q(Math.round(v * d), d);
  }
  const qv = q => q.n / q.d, sameQ = (a, b) => a.n === b.n && a.d === b.d, mulQ = (a, b) => { const z = Q(a.n * b.n, a.d * b.d); if((a.dc || b.dc) && z.d > 1) z.dc = true; return z; }, negQ = q => Q(-q.n, q.d), Q1 = Q(1);
  const powQ = (b, k) => { let r = Q1; const f = k < 0 ? Q(b.d, b.n) : b; for(let i = 0; i < Math.abs(k); i++) r = mulQ(r, f); return r; };
  function facN(n, s, M){ for(let p = 2; p * p <= n; p++) while(n % p === 0){ M.set(p, (M.get(p) || 0) + s); n /= p; } if(n > 1) M.set(n, (M.get(n) || 0) + s); return M; }
  const facQ = q => { const M = facN(q.d, -1, facN(q.n, 1, new Map())); return M; };
  function exLog(b, n){ if(n.n <= 0 || b.n <= 0 || sameQ(b, Q1)) return null; if(sameQ(n, Q1)) return Q(0); const B = facQ(b), N = facQ(n); if(B.size !== N.size) return null; let r = null; for(const [p, e] of B){ if(!N.has(p)) return null; const z = Q(N.get(p), e); if(r && !sameQ(r, z)) return null; r = z; } return r; }
  function rootQ(b, m){ let n = 1, d = 1; for(const [p, e] of facQ(b)){ if(e % m) return null; if(e > 0) n *= Math.pow(p, e / m); else d *= Math.pow(p, -e / m); } return Q(n, d); }
  const logV = (b, n) => Math.log(typeof n === "number" ? n : qv(n)) / Math.log(typeof b === "number" ? b : qv(b)), decOf = b => b.n % 10 === 0 && b.d === 1 || b.n === 1 && b.d === 10;

  /* ---------------- writing ---------------- */
  const EQ0 = t => `<span class="nw eqn">${t}</span>`;
  /* 1/8 is written as a fraction, but one that was given as a decimal (dc), or with base 10 (dec), stays a decimal */
  const isTen = d => { while(d % 10 === 0) d /= 10; while(d % 2 === 0) d /= 2; while(d % 5 === 0) d /= 5; return d === 1; }, decQ = q => vs(q.n / q.d, 9);
  /* on the board: 32, 1/8 (small numbers, with a slanted line), 0.01, or a letter */
  const tT = (v, dec) => typeof v === "string" ? `~${v}~` : v.d === 1 ? vs(v.n) : (dec || v.dc) && isTen(v.d) ? decQ(v) : (v.n < 0 ? MINUS : "") + `^{${Math.abs(v.n)}}\u2044_{${v.d}}`;
  const tH = (v, dec) => typeof v === "string" ? LV(v) : v.d === 1 ? vs(v.n) : (dec || v.dc) && isTen(v.d) ? decQ(v) : (v.n < 0 ? MINUS : "") + FR(vs(Math.abs(v.n)), vs(v.d));
  const eH = e => tH(e), col1 = (c, cls, h) => c ? `<b class="${cls}">${h}</b>` : h, brQ = (b, h) => typeof b !== "string" && b.d !== 1 && !b.dc ? `(${h})` : h;
  const PW0 = (b, e, o) => `${col1(o && o.c, "cTimes", brQ(b, tH(b, o && o.dec)))}<sup>${col1(o && o.c, "cStep", e == null ? "?" : eH(e))}</sup>`, LG0 = (b, n, o) => `<span class="lg">log</span><sub>${col1(o && o.c, "cTimes", tH(b, o && o.dec))}</sub>\u202f${n && typeof n !== "string" && n.n < 0 ? `(${tH(n, o && o.dec)})` : col1(o && o.c, "cStart", n == null ? "?" : tH(n, o && o.dec))}`;
  const PW = (b, e, o) => EQ0(PW0(b, e, o)), LG = (b, n, o) => EQ0(LG0(b, n, o));
  const eqPW = (b, e, n, o) => EQ0(`${PW0(b, e, o)} = ${col1(o && o.c, "cStart", n == null ? "?" : tH(n, o && o.dec))}`), eqLG = (b, e, n, o) => EQ0(`${LG0(b, n, o)} ${o && o.ap ? "≈" : "="} ${col1(o && o.c, "cStep", e == null ? "?" : typeof e === "number" ? vs(e) : tH(e))}`);
  /* a base inside a longer piece of board text: ½, or 1/6 */
  const sT = v => typeof v === "string" ? `~${v}~` : v.d === 1 ? vs(v.n) : VF[v.n + "/" + v.d] || `${v.n}/${v.d}`;
  const bigW = v => v >= 1e12 ? vs(v / 1e12, 1) + " trillion" : v >= 1e9 ? vs(v / 1e9, 1) + " billion" : v >= 1e6 ? vs(v / 1e6, 1) + " million" : vs(v, 3);
  const sfT = (v, n) => { const a = Math.abs(v); if(!a) return "0"; const k = Math.floor(Math.log10(a) + 1e-9), dp = Math.max(0, n - 1 - k), r = +a.toFixed(dp); return (v < 0 ? MINUS : "") + (k >= n ? vs(Math.round(a / Math.pow(10, k - n + 1)) * Math.pow(10, k - n + 1)) : dp ? r.toFixed(dp) : vs(r)); };

  /* ---------------- questions: the first choice is the right one, then up to two wrong ones, each with its reason ---------------- */
  /* a choice with two or more logarithms in it may go onto a second line, after a sign and never inside a logarithm */
  const brkL = h => (h.match(/class="lg"/g) || []).length > 1 || h.replace(/<[^>]+>/g, "").length > 17 && /class="lg"/.test(h) ? h.replace(/ ([=≈×÷+\u2212]) /g, "\u00a0$1 ") : h;
  function optsL(L, n){ const O2 = [], W = {}, seen = new Set(); L.forEach(z => { if(!z) return; const [h, why] = z, key = String(h).replace(/<span class="fd">/g, "/").replace(/<sup>/g, "^").replace(/<[^>]+>/g, "").replace(/\s/g, ""); if(seen.has(key) || O2.length >= (n || 3)) return; seen.add(key); const id = "abcd"[O2.length]; O2.push([id, brkL(String(h))]); W[id] = why; }); return { ok:"a", opts:O2, why:W }; }
  const askD = (q, L, o) => Object.assign({ q, ms:1300 }, optsL(L, o && o.n), o || {}), Yes = t => `Yes: ${t}`;
  /* a short piece of maths stays on one line */
  const shortE = t => { if(typeof t !== "string" || t.indexOf("eqn") < 0) return t; const d = document.createElement("div"); d.innerHTML = t; [...d.querySelectorAll(".eqn")].forEach(e => { e.classList.add("sn"); const n = e.nextSibling; if(n && n.nodeType === 3 && /^[.,?:]/.test(n.data)){ e.append(n.data[0]); n.data = n.data.slice(1); } if(e.textContent.length > 12) e.innerHTML = e.innerHTML.replace(/(?: |&nbsp;)([=≈])(?: |&nbsp;)/g, "&nbsp;<wbr>$1&nbsp;"); }); return d.innerHTML; };
  /* the full stop after a fraction stays with it */
  const frE = t => typeof t !== "string" ? t : t.replace(/(<span class="fr"><span class="fn">[^<]*<\/span><span class="fd">[^<]*<\/span><\/span>(?:<\/b>)?)([.,?:])/g, '<span class="nw">$1$2</span>');
  function logAdd(add0, q){ const hy = t => shortE(frE(t)); return (id, t, tip, o) => { t = hy(t); tip = hy(tip); if(o && typeof o.say === "string") o.say = hy(o.say); if(o && o.ask){ o.ask.q = NB(hy(o.ask.q)); o.ask.opts = o.ask.opts.map(z => [z[0], hy(z[1]), ...z.slice(2)]); Object.keys(o.ask.why || {}).forEach(w => { o.ask.why[w] = hy(o.ask.why[w]); }); if(!o.ask.keep) o.ask.opts = shufBy(q, o.ask.opts, id); } if(o && o.w) o.w = o.w.map(z => z.sent && typeof z.sent === "string" ? Object.assign({}, z, { sent:hy(z.sent) }) : z); add0(id, t, tip, o); }; }

  /* ---------------- the ruler ---------------- */
  const rulF = (x0, x1, v0, v1) => ({ x:x0, R:x1, v0, v1, s:(x1 - x0) / (v1 - v0), X:v => x0 + (v - v0) / (v1 - v0) * (x1 - x0), V:x => v0 + (x - x0) / (x1 - x0) * (v1 - v0) });
  /* o = { b the base, h how tall, lev 0 whole steps, 1 tenths, 2 hundredths · num(v), cnt(v): how much of the number on the ruler, and of the step under it, is there (0 to 1) · must: steps whose numbers are always written · hot(v) a step to pick out
           part { m, o } each step cut into m equal smaller ones · cap the words under it · dec, o, cntO, words: millions in words } → the y under everything */
  function rulS(sp, key, F, y, o){
    const u = G.u, h = o.h || u * 2.1, op = o.o == null ? 1 : o.o, lev = o.lev || 0, st = Math.pow(10, -lev), pad = u * .55, i0 = Math.ceil((F.v0 - 1e-6) / st), i1 = Math.floor((F.v1 + 1e-6) / st), fN = o.fs || u * .98, fC = fN * 1.02, px = F.s * st; let t = "";
    for(let i = i0; i <= i1; i++){ const x = F.X(i * st), big = lev === 0 || i % 10 === 0 || i % 5 === 0; if(lev === 0 || px > 3) t += `M${f1(x)} ${f1(y)}v${f1(big ? h * .24 : h * .15)}`; }
    let p = ""; if(o.part && o.part.o > 0) for(let i = Math.ceil(F.v0 * o.part.m - 1e-6); i <= F.v1 * o.part.m + 1e-6; i++) if(i % o.part.m) p += `M${f1(F.X(i / o.part.m))} ${f1(y)}v${f1(h * .2)}`;
    sp.push(rawS(key, `${rect(F.x - pad, y, F.R - F.x + 2 * pad, h, u * .35, "#fefce8", "#e3d8a3", 1.6)}<path d="M${f1(F.x - pad + u * .2)} ${f1(y)}H${f1(F.R + pad - u * .2)}" stroke="${COL.line}" stroke-width="2.4" stroke-linecap="round"/><path d="${t}" stroke="${COL.line}" stroke-width="2"/>${p ? `<path d="${p}" stroke="${COL.tealD}" stroke-width="2" opacity="${o.part.o.toFixed(2)}"/>` : ""}`, { z:1, o:op }));
    /* the numbers: 1 first, then the ones that are needed, then the others where there is room */
    const L = [], cand1 = []; for(let i = i0; i <= i1; i++) cand1.push(r6(i * st)); if(o.part && o.part.o > 0) for(let i = Math.ceil(F.v0 * o.part.m - 1e-6); i <= F.v1 * o.part.m + 1e-6; i++) if(i % o.part.m) cand1.push(i / o.part.m);
    const mu = (o.must || []).map(r6), rank = v => mu.includes(r6(v)) ? 0 : Math.abs(v) < 1e-9 ? 1 : lev && !isInt(v / st / 10) ? isInt(v / st / 5) ? 3 : 4 : isInt(v) ? 2 : 3;
    const nT = v => o.nT ? o.nT(v) : isInt(v) ? (w => o.words && qv(w) >= 1e6 ? bigW(qv(w)) : tT(w, decOf(o.b)))(powQ(o.b, Math.round(v))) : o.part && lev === 0 ? tT(powQ(o.part.r, Math.round(v * o.part.m))) : sfT(Math.pow(qv(o.b), v), lev + 2);
    cand1.sort((a, b) => rank(a) - rank(b) || Math.abs(a) - Math.abs(b)); const put = (row, v, w) => { const x = F.X(v), r = row.some(z => Math.abs(z.x - x) < (z.w + w) / 2 + u * .34); if(r) return false; row.push({ x, w }); return true; }, rN = [], rC = [];
    const part0 = v => o.part && !isInt(v);
    cand1.forEach(v => {
      const T = nT(v), fr = /^\^\{(\d+)\}\u2044_\{(\d+)\}$/.exec(T), two = fr ? [fr[1], fr[2]] : / /.test(T) ? T.split(" ") : [T], f = two.length > 1 || part0(v) ? fN : fN * clamp((px * .97 - u * .34) / txW(T, fN), .7, 1), w = Math.max(...two.map(z => txW(z, two.length > 1 ? f * .8 : f))), a = o.num ? o.num(v) : 1, hot = o.hot && o.hot(v), id = key + "n" + Math.round(v * 1e4), part = o.part && !isInt(v);
      if(a > .01 && (part ? o.part.o > 0 : 1) && put(rN, v, w)){ const c = part ? COL.tealD : COL.start, oo = op * a * (part ? o.part.o : 1); if(two.length > 1) two.forEach((z, j) => txc(sp, id + j, F.X(v), y + h * (.42 + j * .37), z, f * .8, { c, o:oo })), fr ? sp.push(rawS(id + "f", `<path d="M${f1(F.X(v) - w * .56)} ${f1(y + h * .605)}h${f1(w * 1.12)}" stroke="${c}" stroke-width="1.5"/>`, { z:3, o:oo })) : 0; else txc(sp, id, F.X(v), y + h * .62, T, f, { c, o:oo }); if(hot) ringB(sp, id + "r", F.X(v) - w / 2 - u * .3, y + h * .3, w + u * .6, h * .64, COL.start, { o:oo }); }
      const b = o.cnt ? o.cnt(v) : 0; if(b > .01){ const s = o.cT ? o.cT(v) : lev ? vs(v, lev) : isInt(v) ? vs(v) : tT(Q(Math.round(v * o.part.m), o.part.m)), fs = lev || isInt(v) ? fC : fC * 1.16; if(put(rC, v, txW(s, fs) + u * .16)) txc(sp, key + "c" + Math.round(v * 1e4), F.X(v), y + h + fC * .82, s, fs, { c:COL.step, o:op * b }); }
    });
    let yb = y + h + (o.cnt ? fC * 1.5 : 0); if(o.cap){ const f = fitF(o.cap, F.R - F.x + pad * 2, u * .84, "ui"); txc(sp, key + "cap", (F.x + F.R) / 2, yb + f * .62, o.cap, f, { cls:"ui", c:COL.step, o:op * (o.capO == null ? 1 : o.capO) }); yb += f * 1.3; } return yb;
  }
  /* a jump from step a to step b, above the ruler. o = { t how much of it is drawn, lab, c, hh, o, z } */
  function hopS(sp, key, F, y, a, b, o){
    o = o || {}; const t = o.t == null ? 1 : o.t; if(t <= .01) return; const u = G.u, xa = F.X(a), xb = F.X(b), w = Math.abs(xb - xa), hh = o.hh || clamp(w * .42, u * .85, u * 2.4), c = o.c || COL.step, op = o.o == null ? 1 : o.o, P = [], n = 22, y0 = y - u * .16;
    for(let i = 0; i <= n; i++){ const s = i / n * t; P.push([lerp(xa, xb, s), y0 - hh * 4 * s * (1 - s)]); } const e = P[n], q = P[n - 2], z = Math.min(u * .58, w * .36);
    if(z > 1.5){ const d = unit2(q, e), m = [-d[1], d[0]]; sp.push(rawS(key + "h", `<path d="M${f1(e[0])} ${f1(e[1])}L${f1(e[0] - d[0] * z + m[0] * z * .5)} ${f1(e[1] - d[1] * z + m[1] * z * .5)}L${f1(e[0] - d[0] * z - m[0] * z * .5)} ${f1(e[1] - d[1] * z - m[1] * z * .5)}Z" fill="${c}"/>`, { z:o.z || 2, o:op, fi:[0, .01] })); P.splice(n - 1, 2, [e[0] - d[0] * z * .6, e[1] - d[1] * z * .6]); }
    sp.push(plS(key, P, c, { sw:Math.max(2.4, u * .16), z:o.z || 2, o:op, soft:true, fi:[0, .01] }));
    if(o.lab && t > .5) txc(sp, key + "t", (xa + xb) / 2, y0 - hh - u * .62, o.lab, o.fs || u * .92, { c, o:op * seg(t, .5, .9) });
  }
  /* n jumps from step a, forwards or backwards, one after the other as t goes from 0 to 1 */
  function hopsS(sp, key, F, y, a, n, t, o){
    o = o || {}; const N = Math.abs(n), d = Math.sign(n) * (o.by || 1), w = F.s * Math.abs(d), one = o.lab && txW(o.lab, o.fs || G.u * .92) > w - 3;
    for(let i = 0; i < N; i++){ const z = clamp(t * N - i, 0, 1); hopS(sp, key + i, F, y, a + i * d, a + (i + 1) * d, Object.assign({}, o, { t:z, lab:one ? "" : o.lab })); }
    if(one && t > 0) txc(sp, key + "all", clamp(F.X(a + n * (o.by || 1) / 2), F.x + G.u * 2, F.R - G.u * 2), y - clamp(w * .42, G.u * .85, G.u * 2.4) - G.u * .85, `${o.lab} each time`, G.u * .92, { c:o.c || COL.step, o:seg(t, 0, .3) * (o.o == null ? 1 : o.o) });
  }
  const bandS = (sp, key, F, y, h, a, b, o) => sp.push(rawS(key, rect(F.X(a), y, F.X(b) - F.X(a), h, 3, (o && o.c) || "#fbcfe8"), { z:(o && o.z) || 1, o:(o && o.o != null ? o.o : .7) }));
  /* a mark over the ruler: words in a box, and a point on the edge */
  function pinS(sp, key, F, y, v, words, o){
    o = o || {}; const u = G.u, c = o.c || COL.unk, fs = o.fs || u * 1.08, w = txW(words, fs, o.cls) + fs * .9, x = F.X(v), hh = o.up || u * .9, bx = clamp(x, (o.x0 == null ? 3 : o.x0) + w / 2, (o.x1 == null ? G.W - 3 : o.x1) - w / 2), op = o.o == null ? 1 : o.o, yb = y - hh, H = fs * 1.5, a = clamp(x, bx - w / 2 + u * .5, bx + w / 2 - u * .5);
    sp.push(rawS(key, `<path d="M${f1(a - u * .3)} ${f1(yb - 1)}L${f1(x)} ${f1(y - 1)}L${f1(a + u * .3)} ${f1(yb - 1)}Z" fill="${c}"/>${rect(bx - w / 2, yb - H, w, H, H * .3, o.fill || c)}`, { z:3, o:op })); txc(sp, key + "t", bx, yb - H / 2, words, fs, { c:o.tc || "#fff", o:op, z:4, cls:o.cls || "mt" }); return { x0:bx - w / 2, x1:bx + w / 2, y0:yb - H, y1:y };
  }

  /* ---------------- a sentence in parts: { k its name, h the words, c the colour, up 1 for a power, −1 for a base below the line } ---------------- */
  function rowP(L, fs){ let x = 0; const P = L.map(p => { const f = p.up ? fs * .66 : fs, w = txW(p.h, f), q = { k:p.k, h:p.h, c:p.c, x:x + w / 2, dy:p.up === 1 ? -.42 * fs : p.up === -1 ? .16 * fs : 0, fs:f, w }; x += w + (p.gap || 0) * fs; return q; }); P.w = x; return P; }
  const pwP = (b, e, n, dec) => { const f = typeof b !== "string" && b.d !== 1 && !((dec || b.dc) && isTen(b.d)); return [...(f ? [{ k:"(", h:"(", c:COL.line }] : []), { k:"b", h:tT(b, dec), c:COL.times }, ...(f ? [{ k:")", h:")", c:COL.line }] : []), { k:"e", h:e == null ? "?" : tT(e), c:COL.step, up:1 }, { k:"=", h:"\u2009=\u2009", c:COL.line }, { k:"n", h:n == null ? "?" : tT(n, dec), c:COL.start }]; };
  const lgP = (b, e, n, dec) => [{ k:"log", h:"log", c:COL.ink }, { k:"b", h:tT(b, dec), c:COL.times, up:-1, gap:.12 }, { k:"n", h:n == null ? "?" : typeof n !== "string" && n.n < 0 ? `(${tT(n, dec)})` : tT(n, dec), c:COL.start }, { k:"=", h:"\u2009=\u2009", c:COL.line }, { k:"e", h:e == null ? "?" : tT(e), c:COL.step }];
  /* o = { show(part) 0 to 1, from: { part: { x, y, fs } }, t } → where each part is */
  function sentS(sp, key, xc, y, fs, L, o){
    o = o || {}; const P = rowP(L, fs), x0 = xc - P.w / 2, at = {}; P.forEach(p => { const a = { x:x0 + p.x, y:y + p.dy, fs:p.fs, w:p.w }; at[p.k] = a; const s = o.show ? o.show(p.k) : 1; if(s <= .01) return; const f = o.from && o.from[p.k], t = f ? ease(clamp(o.t, 0, 1)) : 1; txc(sp, key + p.k, f ? lerp(f.x, a.x, t) : a.x, f ? lerp(f.y, a.y, t) - Math.sin(t * Math.PI) * G.u * .8 : a.y, p.h, f ? lerp(f.fs, a.fs, t) : a.fs, { c:p.c, o:s * (o.o == null ? 1 : o.o), z:4 }); }); at.w = P.w; return at;
  }

  /* ---------------- y = a^x, turned over the line y = x ---------------- */
  const foldP = (p, t) => { const m = (p[0] + p[1]) / 2, k = Math.cos(Math.PI * clamp(t, 0, 1)); return [m + (p[0] - m) * k, m + (p[1] - m) * k]; };
  /* o = { fold, c, o, d how much is drawn, from its left-hand end, dash, sw, go:false no arrowheads } */
  function expS(sp, key, F, a, o){
    o = o || {}; const u = G.u, la = Math.log(a), T = [], lo = Math.min(F.x0, F.y0), hi = Math.max(F.x1, F.y1), n = 130, c = o.c || COL.tealD, op = o.o == null ? 1 : o.o, fold = o.fold || 0; for(let i = 0; i <= n; i++) T.push(lerp(lo, hi, i / n)); if(Math.abs(la) > .02) for(let i = 1; i <= n; i++){ const t = Math.log(hi * i / n) / la; if(t > lo && t < hi) T.push(t); }
    T.sort((p, q) => p - q); const P = [], pad = .02; T.forEach(t => { const y = Math.exp(la * t); if(y > hi * 1.6) return; const p = foldP([t, y], fold); if(p[0] >= F.x0 + pad && p[0] <= F.x1 - pad && p[1] >= F.y0 + pad && p[1] <= F.y1 - pad) P.push(F.P(p)); }); if(P.length < 3) return;
    if(fold > .5 && P[0][0] > P[P.length - 1][0]) P.reverse(); const d = o.d == null ? 1 : o.d, m = Math.max(2, Math.round(P.length * d)), R = P.slice(0, m); sp.push(plS(key, R, c, { sw:o.sw || Math.max(3, u * .22), o:op, z:o.z || 2, dash:o.dash, soft:o.soft, fi:d < 1 ? [0, .01] : null }));
    if(o.go === false) return; const hd = (p, q) => { const g = unit2(p, q), k = [-g[1], g[0]], s = u * .66; return `<path d="M${f1(q[0])} ${f1(q[1])}L${f1(q[0] - g[0] * s + k[0] * s * .5)} ${f1(q[1] - g[1] * s + k[1] * s * .5)}L${f1(q[0] - g[0] * s - k[0] * s * .5)} ${f1(q[1] - g[1] * s - k[1] * s * .5)}Z" fill="${c}"/>`; }, bk = (i, s) => { let j = i; while(P[j + s] && dist(P[j], P[i]) < u * .5) j += s; return P[j]; }; sp.push(rawS(key + "go", hd(bk(0, 1), P[0]) + (d >= 1 ? hd(bk(P.length - 1, -1), P[P.length - 1]) : ""), { z:o.z || 2, o:op }));
  }


  /* =====================================================================
     THE STEPS of each question
     ===================================================================== */
  const REVEAL = ["pile", "hop", "read", "cmp", "mid", "up", "neg", "bk", "one", "back", "small", "part", "nx", "base", "pow", "wr", "x", "btw", "tenth", "hund", "swap", "sub", "a", "dom", "asy"];
  const pg = (k, id, a, b) => { const i = IDX[id]; return i == null || k < i ? 0 : k > i ? 1 : seg(G.e, a || 0, b == null ? 1 : b); };
  function stepsFor(add0, q, R, set){ ({ big:stepsBig, cnt:stepsCnt, one:stepsOne, back:stepsBack, low:stepsBack, part:stepsPart, none:stepsNone, sw:stepsSw, let:stepsSw, sol:stepsSol, btw:stepsBtw, inv:stepsInv, mir:stepsMir, dec:stepsMir, pt:stepsPt }[q.kind])(logAdd(add0, q), q, R, set); }
  const liveD = o => Object.assign({ dur:900, side:liveCard, sideKey:"live" }, o || {});
  const C1 = { c:1 }, isL = v => typeof v === "string", X_ = LV("x"), Y_ = LV("y"), nStep = n => `${n} ${n === "1" || n === "½" ? "step" : "steps"}`, W10 = n => ["no", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten"][n] || String(n);
  const LINE = (h, o) => Object.assign({ h }, o || {});

  /* ---------------- tab 1: too big for the ruler ---------------- */
  const TT = { b:T10, dec:true, c:1 }, lg10 = (n, o) => LG(T10, n, { dec:true, ...(o || {}) }), eq10 = (e, n, o) => eqLG(T10, e, n, Object.assign({ dec:true }, o || {})), pw10 = (e, n, o) => eqPW(T10, e, n, Object.assign({ dec:true }, o || {}));
  const unitH = (v, u) => u === "$" ? `$${vs(v)}` : u ? `${v < 1 ? decQ(toQ(v)) : vs(v)} ${u}` : v < 1 ? decQ(toQ(v)) : vs(v), theN = z => /^(one person|walking|Sydney|the )/.test(z.nm) || z.own ? z.nm : `the ${z.nm}`, TheN = z => cap(theN(z)), upTo = v => Math.max(1, v);
  const farT = cm => cm >= 1e5 ? `${vs(+(cm / 1e5).toPrecision(2))} km` : cm >= 100 ? `${vs(+(cm / 100).toPrecision(2))} m` : `${vs(+cm.toPrecision(2))} cm`;
  function stepsBig(add, q, R, set){
    const { D, it, max } = R, u = D.u, P = it[q.p], big = it.find(z => z.v === max), sm = it.filter(z => z !== big).sort((a, b) => a.v - b.v), s1 = sm.find(z => z.lg > 0) || sm[0], ratio = max / P.v, near = it.filter(z => z.v / max < .06).length, H = it[q.h], eH_ = H.e;
    add("pile", "An ordinary number line", `It goes from 0 to ${unitH(max, u)}, and every step adds the same amount.`, { ask:askD(`Where does ${theN(P)} go? It is ${unitH(P.v, u)}.`, [["Almost at 0", Yes(`${vs(max)} is ${isInt(ratio) ? "" : "about "}${vs(isInt(ratio) ? ratio : +ratio.toPrecision(2))} times as far. It is only 1 part in ${vs(isInt(ratio) ? ratio : +ratio.toPrecision(2))} of the way along.`)], ["About halfway", `Halfway is ${unitH(max / 2, u)}.`], ["Three quarters of the way", `That is ${unitH(max * .75, u)}.`]], { ms:1500 }) });
    add("all", "Put them all on", "", { dur:1800, lin:.3, tipNow:() => `${cap(W10(near))} of the ${W10(it.length)} are in one heap at 0.`, say:`You can’t tell ${theN(sm[0])} from ${theN(sm[1])}.` });
    add("fix", "What could we change?", "We want to see all of them on one line.", { ask:askD("How could one line show them all?", [["Make every step × 10", Yes("equal steps would multiply. Let’s see what happens.")], ["Make the line longer", `If ${theN(s1)} is 1 cm from 0, ${theN(big)} is ${farT(max / s1.v)} away.`], ["Zoom in on the small ones", `Then ${theN(big)} is off the end of the line.`]]) });
    add("times", "Every step is × 10", `The marks 1, 10, 100 and 1000 were all in the heap. Watch them spread out.`, { dur:3000, lin:.2, say:"Equal steps along. Equal <b>multiplying</b>." });
    add("hop", "Count the steps", "Start at 1.", { ask:askD(`How many steps from 1 to ${vs(H.v)}?`, [[tT(eH_), Yes(`${eH_.n < 7 ? [...Array(eH_.n + 1).keys()].map(i => vs(Math.pow(10, i))).join(", ") : pw10(eH_, H.q)}.`)], [vs(eH_.n + 1), "Count the jumps, not the marks."], [vs(H.v / 10), `That is ${vs(H.v)} ÷ 10. It is one step back.`]]), w:[LINE(pw10(eH_, H.q, C1), { gate:"hop" })] });
    add("name", "It has a name", "The number of steps from 1.", { say:`The number of steps from 1 is called the <b>logarithm</b>. The logarithm of ${vs(H.v)} is ${tT(eH_)}.`, dur:900, w:[LINE(eq10(eH_, H.q, C1)), SENT("The <b>logarithm</b> is the number of steps from 1.")] });
    if(q.r != null){ const r = it[q.r], e = r.e; add("read", "Read another one", "Look under the ruler.", { ask:askD(`What is ${lg10(r.q)}?`, [[tT(e), Yes(`${pw10(e, r.q)}.`)], [vs(e.n + 1), "Count the jumps from 1, not the marks."], [vs(r.v / 10), "The logarithm is the number of steps, not a number on the ruler."], ["10", "10 is what each step multiplies by."]]), w:[LINE(eq10(e, r.q, C1), { gate:"read" })] }); }
    if(q.neg != null){ const z = it[q.neg], fl = Math.floor(z.lg + 1e-9), ex = z.e; add("neg", "Less than 1", `${TheN(z)} is ${unitH(z.v, u)}. That is less than 1, so step back: ÷ 10 each time.`, { ask:ex ? askD(`What is ${lg10(z.q)}?`, [[tT(ex), Yes(`${W10(-ex.n)} ${ex.n === -1 ? "step" : "steps"} <b>back</b> from 1. ${pw10(ex, z.q)}.`)], [vs(-ex.n), `${W10(-ex.n)} ${ex.n === -1 ? "step" : "steps"} forward is ${vs(Math.pow(10, -ex.n))}.`.replace(/^./, c => c.toUpperCase())], ["0", "0 steps is 1."], ["There isn’t one", "Keep dividing by 10: 1, 0.1, 0.01 …"]]) : askD(`Where is ${lg10(z.q)}?`, [[`Between ${vs(fl)} and ${vs(fl + 1)}`, Yes(`${vs(z.v)} is between ${decQ(powQ(T10, fl))} and ${decQ(powQ(T10, fl + 1))}.`)], [`Between ${vs(-fl - 1)} and ${vs(-fl)}`, `Those numbers are bigger than 1.`], ["There isn’t one", "Keep dividing by 10: 1, 0.1, 0.01 …"]]), w:[ex ? LINE(eq10(ex, z.q, C1), { gate:"neg" }) : SENT(`${lg10(z.q, C1)} is between ${vs(fl)} and ${vs(fl + 1)}.`, { gate:"neg" })] }); }
    if(q.mid != null){ const z = it[q.mid], f = Math.floor(z.lg); add("mid", "Not on a mark", `${TheN(z)}: ${unitH(z.v, u)}.`, { ask:askD(`Where is ${lg10(z.q)}?`, [[`Between ${f} and ${f + 1}`, Yes(`${vs(z.v)} is between ${vs(Math.pow(10, f))} and ${vs(Math.pow(10, f + 1))}.`)], [`Between ${f + 1} and ${f + 2}`, `${vs(Math.pow(10, f + 1))} is ${f + 1} steps. That is already past ${vs(z.v)}.`], [`It is ${vs(z.v / 10)}`, `That is ${vs(z.v)} ÷ 10.`]]), w:[SENT(`${lg10(z.q, C1)} is between ${f} and ${f + 1}.`, { gate:"mid" })] }); }
    if(q.cmp){ const [i, j] = q.cmp, A = it[i], B = it[j], n = r6(B.lg - A.lg), t = Math.pow(10, n); add("cmp", "How many times as big?", `${TheN(B)} is ${n} steps past ${theN(A)}.`, { ask:askD(`${unitH(B.v, u)} is how many times ${unitH(A.v, u)}?`, [[vs(t), Yes(`${W10(n)} steps of × 10 ${n === 1 ? "is" : "make"} × ${t >= 1e8 ? bigW(t) : vs(t)}.`)], [vs(n), "Every step multiplies by 10. It doesn’t add 1."], [vs(10 * n), `× 10, then × 10 again is × 100, not × 20.`]]), w:[SENT(`${n} steps apart is × ${vs(t)}, not × ${n}.`, { gate:"cmp" })] }); }
    if(q.up){ const [i, n] = q.up, A = it[i], t = Math.pow(10, n), x = A.v * t; add("up", "Keep stepping", `Start at ${theN(A)}: ${unitH(A.v, u)}.`, { ask:askD(`What is ${n} steps past it?`, [[unitH(x, u), Yes(n > 3 ? `${W10(n)} steps multiply by 10 ${W10(n)} times. That is × ${vs(t)}.` : `${n} steps is ${Array(n).fill("× 10").join(" ")}, and that is × ${vs(t)}.`)], [unitH(A.v * 10 * n, u), `That is × ${10 * n}. ${cap(W10(n))} steps multiply by 10 ${W10(n)} times.`], [unitH(A.v + 10 * n, u), "Each step multiplies by 10. It doesn’t add 10."]]), w:[SENT(`${n} steps past ${vs(A.v)} is ${vs(x)}.`, { gate:"up" })] }); }
    if(q.bk){ const [nm, l, un] = q.bk, v = Math.pow(10, l); add("bk", "Work backwards", `The logarithm of ${nm} is about ${l}.`, { ask:askD(`About how fast is that?`, [[`${vs(v)} ${un}`, Yes(`${l} steps from 1: ${pw10(Q(l), Q(v))}.`)], [`${l} ${un}`, `${l} is the number of steps, not the speed.`], [`${10 * l} ${un}`, `${l} steps multiply by 10 twice.`]]), w:[LINE(pw10(Q(l), Q(v), C1), { gate:"bk" })] }); }
    if(set.what) add("zero", "No steps at all", "Look at where the counting starts.", { ask:askD("Which number has a logarithm of 0?", [["1", Yes(`no steps from 1 is 1. ${pw10(Q(0), Q1)}.`)], ["0", "0 isn’t on this ruler. Dividing by 10 never gets to 0."], ["10", "10 is one step along."]]), w:[LINE(eq10(Q(0), Q1, C1), { gate:"zero" })] });
    add("live", "Explore", "Drag the mark along the ruler.", liveD());
  }

  /* ---------------- tab 2: what power? ---------------- */
  const bN = (R, v) => tH(v, R.dec), chain = (R, a, b) => { const L = [], d = Math.sign(b - a) || 1; for(let i = a; i !== b + d; i += d) L.push(tH(powQ(R.b, i), R.dec)); return L.join(", "); };
  const o2 = (R, c) => ({ dec:R.dec, c });
  function askSay(add, q, R, w3){
    const { b, n } = R, B = bN(R, b), N = bN(R, n), prod = mulQ(b, n), dv = mulQ(n, Q(b.d, b.n)); if(b.n < 0) return;
    add("say", "What is it asking?", "Read the small number first. It is the base.", { ask:askD(`What does ${LG(b, n, o2(R))} ask?`, [[`What power of ${B} is ${N}?`, Yes("a logarithm is a power.")], [`What is ${N} ÷ ${B}?`, `That is ${tH(dv, R.dec)}. A power counts how many times you multiply.`], [tT(b, R.dec).length + tT(n, R.dec).length > 6 && !/fr/.test(N) ? `What is log times ${B} times ${N}?` : `What is log × ${B} × ${N}?`, `log isn’t a number you can multiply by. ${LG(b, n, o2(R))} is one number.`]]), w:[LINE(eqPW(b, null, n, o2(R, 1)), { gate:"say", until:w3 })] });
  }
  const oneStep = (R) => `Each step along this ruler is × ${bN(R, R.b)}.`;
  function stepsCnt(add, q, R, set){
    const { b, n, e } = R, B = bN(R, b), N = bN(R, n), E = e.n, nx = mulQ(n, b);
    askSay(add, q, R, "hop");
    add("start", "Where does the counting start?", oneStep(R), { ask:askD("Which number has no steps?", [["1", Yes(`${eqPW(b, Q(0), Q1, o2(R))}.`)], ["0", `0 × ${B} is still 0. You would never get away from 0.`], [B, `${B} is one step along already: ${eqPW(b, Q1, b, o2(R))}.`]]) });
    add("hop", "Count the steps", "Start at 1.", { ask:askD(`How many steps of × ${B} from 1 to ${N}?`, [[vs(E), Yes(`${chain(R, 0, E)}.`)], [vs(E + 1), "Count the jumps, not the numbers you land on."], [tH(Q(n.n, b.n)), `That is ${N} ÷ ${B}. Count how many times you multiply by ${B}.`], [B, `${B} is the base. It is what each step multiplies by.`], [N, `${N} is where you land.`], ["0", "0 steps is 1."]], { ms:Math.min(2600, 700 + E * 300) }), w:[LINE(eqPW(b, e, n, o2(R, 1)), { gate:"hop" }), LINE(eqLG(b, e, n, o2(R, 1)), { ans:true, gate:"hop" })] });
    add("nx", "Go further", `${bN(R, nx)} is ${W10(b.n)} times ${N}.`.replace("two times", "twice"), { ask:askD(`What is ${LG(b, nx, o2(R))}?`, [[vs(E + 1), Yes(`multiplying by ${B} is just one more step.`)], [vs(E * b.n), `The number is ${b.n === 2 ? "twice" : `${W10(b.n)} times`} as big. The number of steps only goes up by 1.`], [vs(E + b.n), `One more step, not ${W10(b.n)} more.`], [vs(E), `That is ${LG(b, n, o2(R))}.`]]), w:[LINE(eqLG(b, Q(E + 1), nx, o2(R, 1)), { gate:"nx" })] });
    if(set.what) add("zero", "No steps, one step", "This works for every base.", { ask:askD(`What is ${LG(b, Q1, o2(R))}, and what is ${LG(b, b, o2(R))}?`, [["0 and 1", Yes(`${eqPW(b, Q(0), Q1, o2(R))} and ${eqPW(b, Q1, b, o2(R))}.`)], [`1 and ${B}`, "Those are the numbers on the ruler. Read the steps under them."], ["1 and 0", "The other way round: 1 is where the counting starts."]]), w:[LINE(`${eqLG(b, Q(0), Q1, o2(R, 1))} <span class="and">and</span> ${eqLG(b, Q1, b, o2(R, 1))}`, { gate:"zero" })] });
    add("live", "Explore", "Take steps along the ruler.", liveD());
  }
  function stepsOne(add, q, R, set){
    const { b, n } = R, B = bN(R, b), o = b.n === 6 ? 9 : 6;
    askSay(add, q, R, "hop");
    add("hop", "Count the steps", oneStep(R), { ask:askD(`How many steps from 1 to 1?`, [["0", Yes(`you are there already. ${eqPW(b, Q(0), Q1, o2(R))}.`)], ["1", `One step along is ${B}.`], [B, `${B} is the base. It is what each step multiplies by.`]]), w:[LINE(eqPW(b, Q(0), n, o2(R, 1)), { gate:"hop" }), LINE(eqLG(b, Q(0), n, o2(R, 1)), { ans:true, gate:"hop" })] });
    add("nx", "Another base", "Change what each step multiplies by.", { ask:askD(`What is ${LG(Q(o), Q1)}?`, [["0", Yes("no steps from 1 is 1, whatever the base is.")], ["1", `${eqPW(Q(o), Q1, Q(o))}.`], [vs(o), `${o} is the base.`]]), w:[SENT(`For any base: ${eqLG("a", Q(0), Q1, C1)}.`, { gate:"nx" })] });
    if(set.what) add("self", "One step", "Now go one step along.", { ask:askD(`What is ${LG(b, b)}?`, [["1", Yes(`${eqPW(b, Q1, b)}.`)], ["0", "0 steps is 1."], [B, `${B} is where you land, after one step.`]]), w:[SENT(`For any base: ${eqLG("a", Q1, "a", C1)}.`, { gate:"self" })] });
    add("live", "Explore", "Change the base. Which number stays where it is?", liveD());
  }
  /* less than 1, or a base less than 1: the steps go back */
  function stepsBack(add, q, R, set){
    const { b, n, e } = R, low = q.kind === "low", B = bN(R, b), N = bN(R, n), E = e.n, inv = Q(b.d, b.n), IB = tH(inv, R.dec), nx = mulQ(n, inv), a = -E;
    askSay(add, q, R, "hop");
    if(E < 0) add("dir", "Which way?", low ? `Each step along this ruler is × ${B}. The numbers get smaller.` : oneStep(R), { ask:askD(`Which way is ${N} from 1?`, [[`Back: ÷ ${B} each time`, Yes(low ? `÷ ${B} is the same as × ${IB}, so going back makes the numbers bigger.` : `${N} is less than 1.`)], [`Forward: × ${B} each time`, low ? `Forward gives ${chain(R, 0, 3)}. The numbers get smaller.` : `Forward gives ${chain(R, 0, 3)}. The numbers get bigger.`], ["It can’t be reached", `Try ÷ ${B}: what is one step back from 1?`]]) });
    else add("dir", "Which way?", `Each step along this ruler is × ${B}.`, { ask:askD(`What is one step along from 1?`, [[B, Yes(`1 × ${B}. The numbers get smaller.`)], [IB, `That is 1 ÷ ${B}: one step back.`], ["0", "Multiplying never gets to 0."]]) });
    add("hop", "Count the steps", E < 0 ? "A step back counts as −1." : "Start at 1.", { ask:askD(`How many steps from 1 to ${N}?`, [[vs(E), Yes(`${chain(R, 0, E)}.`)], [vs(-E), E < 0 ? `${cap(W10(a))} steps <b>forward</b> is ${tH(powQ(b, a), R.dec)}.` : "Those steps go back."], [E < 0 ? `${MINUS}${tH(Q(1, a))}`: vs(E + 1), E < 0 ? `Each step back counts as ${MINUS}1.` : "Count the jumps, not the numbers you land on."], [low ? vs(n.n) : N, "That is the number you land on."]], { ms:700 + Math.abs(E) * 350 }), w:[LINE(eqPW(b, e, n, o2(R, 1)), { gate:"hop" }), LINE(eqLG(b, e, n, o2(R, 1)), { ans:true, gate:"hop" })] });
    if(E < 0) add("nx", "One more step back", `Now ÷ ${B} again.`, { ask:askD(`What is ${LG(b, nx, o2(R))}?`, [[vs(E - 1), Yes(`${eqPW(b, Q(E - 1), nx, o2(R))}.`)], [vs(E + 1), `That is a step forward, towards 1.`], [tH(Q(E, b.d > 1 ? b.d : b.n)), "Don’t divide the number of steps. Take one more step."], [vs(E * 2), "Only one more step."]]), w:[LINE(eqLG(b, Q(E - 1), nx, o2(R, 1)), { gate:"nx" })] });
    if(set.what) add("sign", "Is it negative?", "You don’t need to work it out.", { ask:low ? askD("Which of these is negative?", [[LG(b, Q(5)), Yes("5 is more than 1, and with this base that is back from 1.")], [LG(b, Q(1, 5)), `${tH(Q(1, 5))} is less than 1. With this base that is forward.`], [LG(b, Q1), "No steps: it is 0."]]) : askD("Which of these is negative too?", [[LG(b, toQ(.9), { dec:true }), Yes("0.9 is less than 1, so it is back from 1.")], [LG(b, Q1), "No steps: it is 0."], [LG(b, toQ(1.1), { dec:true }), "1.1 is more than 1, so it is forward from 1."]]) });
    add("live", "Explore", low ? "Compare this base with its reciprocal." : "Step back as far as you like. Do you ever reach 0?", liveD());
  }
  /* part of a step: the base and the number are both powers of a smaller number r */
  const eF = (n, d) => tH(Q(n, d));
  function stepsPart(add, q, R, set){
    const { b, n, e, r } = R, B = bN(R, b), N = bN(R, n), m = e.d, j = e.n, a = Math.abs(j), RT = bN(R, r), v = qv(n), up = qv(n) > 1;
    askSay(add, q, R, "part");
    const half = v === qv(b) / 2;
    if(j > 0) add("big", "Is it a whole step?", oneStep(R), { ask:j < m ? askD(`One step from 1 is ${B}. How far is ${N}?`, [["Part of a step", Yes(`${N} is between 1 and ${B}.`)], half ? ["Half a step", `${N} is half of ${B}. But two steps of × ${N} make × ${tH(mulQ(n, n))}, not × ${B}.`] : ["More than a step", `One step is already ${B}.`], ["It can’t be reached", "You can take part of a step."]]) : askD(`One step from 1 is ${B}. How far is ${N}?`, [["Between one step and two", Yes(`${N} is between ${B} and ${tH(mulQ(b, b))}.`)], ["Two steps", `Two steps is ${B} × ${B} = ${tH(mulQ(b, b))}.`], ["Less than a step", `One step is only ${B}.`]]) });
    else add("big", "Which way?", oneStep(R), { ask:askD(`Which way is ${N} from 1?`, [a > m ? ["Back, more than one whole step", Yes(`one whole step back is only ${tH(Q(b.d, b.n))}.`)] : ["Back, but not a whole step", Yes(`one whole step back is ${tH(Q(b.d, b.n))}.`)], ["Back one whole step", `That is ${tH(Q(b.d, b.n))}.`], ["Forward", `${N} is less than 1.`]]) });
    add("small", "Smaller steps", `Cut each step into equal smaller steps. Each one still multiplies.`, { ask:askD(`${cap(W10(m))} equal steps make × ${B}. What is each one?`, [[`× ${RT}`, Yes(m > 3 ? `${eqPW(r, Q(m), b)}.` : `${Array(m).fill(RT).join(" × ")} = ${B}.`)], [`× ${tH(Q(b.n, m))}`, m > 3 ? `Steps multiply. ${B} ÷ ${m} is how you would share it by adding.` : `${Array(m).fill(tH(Q(b.n, m))).join(" × ")} = ${tH(powQ(Q(b.n, m), m))}, not ${B}.`], [`+ ${tH(Q(b.n - 1, m))}`, "Steps on this ruler multiply. They don’t add."], [`× ${vs(b.n - 1)}`, `That is too big a step.`]]) });
    stepsPartEnd(add, q, R, set);
  }
  function stepsPartEnd(add, q, R, set){
    const { b, n, e, r } = R, B = bN(R, b), N = bN(R, n), m = e.d, j = e.n, a = Math.abs(j), RT = bN(R, r), sg = j < 0 ? MINUS : "";
    add("part", "Count the small steps", `Each small step is ${eF(1, m)} of a whole step.`, { ask:askD(`So what is ${LG(b, n, o2(R))}?`, [[tH(e), Yes(`${N} is ${W10(a)} small ${a === 1 ? "step" : "steps"} ${j < 0 ? "back" : "along"}, and each one is ${eF(1, m)}.`)], [a === 1 ? vs(j * m) : sg + tH(Q(m, a)), a === 1 ? `${cap(W10(m))} whole steps${j < 0 ? " back" : ""} is ${tH(powQ(b, j * m))}.` : `${cap(W10(m))} small steps make one whole step, so each small step is ${eF(1, m)}.`], [vs(j), `That counts small steps. ${cap(W10(m))} of them make one whole step.`], [tH(Q(n.n * b.d, n.d * b.n)), `That is ${N} ÷ ${B}.`], ["0", "0 steps is 1."]]), w:[LINE(eqPW(b, e, n, o2(R, 1)), { gate:"part" }), LINE(eqLG(b, e, n, o2(R, 1)), { ans:true, gate:"part" })] });
    if(set.what && a !== m){ const less = qv(n) < 1, nb1 = less ? Q(n.d, n.n) : n, t = Q(m, a); add("oth", "Turn it round", less ? `Use ${tH(nb1)} as the base this time.` : "Swap the base and the number.", { ask:askD(`What is ${LG(nb1, b)}?`, [[tH(t), Yes(`${eqPW(nb1, t, b)}.`)], [tH(Q(a, m)), `The base has changed. Now one step is × ${tH(nb1)}.`], [vs(m), `Count steps of × ${tH(nb1)}.`], [vs(a), `Count steps of × ${tH(nb1)}.`], ["0", "0 steps is 1."]]), w:[LINE(eqLG(nb1, t, b, C1), { gate:"oth" })] }); }
    add("live", "Explore", "Cut the steps into parts. Where can you land?", liveD());
  }
  function stepsNone(add, q, R, set){
    const { b, n } = R, B = bN(R, b), z = n.n === 0, N = z ? "0" : vs(n.n), p = z ? null : exLog(b, Q(-n.n, n.d));
    add("say", "What is it asking?", "Read the small number first. It is the base.", { ask:askD(`What does ${LG(b, n, o2(R))} ask?`, [[`What power of ${B} is ${N}?`, Yes("a logarithm is a power.")], [z ? `What is 0 ÷ ${B}?` : `What is ${N} ÷ ${B}?`, "A power counts how many times you multiply."], [`What is ${B} × ${z ? "0" : `(${N})`}?`, "A power counts how many times you multiply."]]), w:[LINE(eqPW(b, null, n, o2(R, 1)), { gate:"say" })] });
    add("dir", "Which way?", oneStep(R), { ask:askD(`Which way would you go from 1 to look for ${N}?`, [["Back: the numbers get smaller", Yes(`${chain(R, 0, -3)}, and so on.`)], ["Forward", `${chain(R, 0, 3)}: the numbers get bigger.`], ["Stay at 1", `${eqPW(b, Q(0), Q1)}.`]]) });
    add("back", "Keep going back", `Each step back is ÷ ${B}.`, { ask:askD(`Do you ever land on ${N}?`, [["No, never", Yes(`${z ? "a" : "every number on the ruler is more than 0. A"} positive number ÷ ${B} is still a positive number.`)], z ? ["Yes, after enough steps", `Think of any number on the ruler. ÷ ${B} still leaves something.`] : ["Yes, just past 0", `You never even get to 0: a positive number ÷ ${B} is still positive.`], z ? ["Yes, at 0 steps", `0 steps is 1.`] : [`Yes, at ${p ? vs(-qv(p)) : vs(n.n)}`, p ? `${eqPW(b, negQ(p), powQ(b, -p.n))}. That is small, but it is positive.` : "Steps back make small positive numbers."]], { ms:2400 }), w:[SENT(`${LG(b, n, C1)} has no answer.`, { ans:true, gate:"back" })] });
    add("rule", "What can go in?", `Every power of ${B} is more than 0.`, { ask:askD(`${LG(b, "x")} has an answer when ${X_} is`, [["any number more than 0", Yes("even very big and very small ones.")], ["1 or more", `${eqLG(b, Q(-1), Q(b.d, b.n))}: numbers between 0 and 1 are back from 1.`], ["any number at all", `Not 0, and not a negative number.`]]), w:[SENT(`${LG(b, "x")} needs ${EQ0(`${X_} &gt; 0`)}.`, { gate:"rule" })] });
    add("live", "Explore", "Step back as far as you like. Do you ever reach 0?", liveD());
  }

  /* ---------------- tab 3: say it both ways ---------------- */
  const nmT = v => isL(v) ? LV(v) : tH(v);
  /* 4 steps, 1 step, ½ of a step */
  const stW = e => isL(e) ? `${LV(e)} steps` : e.d > 1 ? `${tH(e)} of a step` : `${tH(e)} ${Math.abs(e.n) === 1 ? "step" : "steps"}`;
  /* the three wrong ways round */
  function wrongL(b, e, n, to){
    const f = to === "log" ? eqLG : eqPW, S1 = (B, E, N) => [f(B, E, N), null, [B, E, N]], L = [S1(e, b, n), S1(b, n, e), S1(n, e, b), S1(e, n, b)].filter(z => isL(z[2][0]) || qv(z[2][0]) > 0);
    return L.map(z => [z[0], z[2][0] === b || !isL(b) && !isL(z[2][0]) && sameQ(z[2][0], b) ? to === "log" ? `The logarithm is the power. The power is ${nmT(e)}, not ${nmT(n)}.` : `${nmT(e)} is the power: the number of steps.` : `The base has to stay the base. It is ${nmT(b)}.`]);
  }
  function stepsSw(add, q, R, set){
    const { b, e, n, nx } = R, lg = q.from === "log", giv = lg ? eqLG(b, e, n, o2(R)) : eqPW(b, e, n, o2(R)), let_ = q.kind === "let", B = nmT(b), E = nmT(e), N = nmT(n), to = lg ? "pow" : "log", f = lg ? eqPW : eqLG, w = let_ ? "letter" : "number";
    add("base", `Which ${w} is the base?`, "The base is what each step multiplies by.", { ask:askD(`In ${giv}, what is the base?`, [[B, Yes(lg ? `the base is the small ${w} next to log.` : `it is the ${w} with the power on it.`)], [E, lg ? `${E} is what the logarithm equals. It is the power.` : `${E} is the power: the number of steps.`], [N, `${N} is the ${w} you land on.`]]) });
    add("pow", lg ? "Which one is the power?" : "What will the logarithm be?", "A logarithm is a power.", { ask:askD(lg ? `Which ${w} is the power?` : `Which ${w} will the logarithm equal?`, [[E, Yes("the logarithm is the power, the number of steps.")], [N, `${N} is the ${w} you land on.`], [B, `${B} is the base.`]]) });
    add("wr", lg ? "Write it in index form" : "Write it as a logarithm", lg ? "Base, then the power, then where you land." : "log, then the base, then where you land. It equals the power.", { ask:askD(`Which one says the same as ${giv}?`, [[f(b, e, n, o2(R)), Yes(lg ? `${stW(e)} of × ${B} from 1 ${isL(e) || e.d === 1 && Math.abs(e.n) !== 1 ? "land" : "lands"} on ${N}.` : `the base is still ${B}, and the logarithm is the power, ${E}.`)], ...wrongL(b, e, n, to)]), w:[LINE(eqPW(b, e, n, o2(R, 1)), lg ? { gate:"wr" } : {}), LINE(eqLG(b, e, n, o2(R, 1)), lg ? {} : { ans:true, gate:"wr" })].sort((x, y) => (x.gate ? 1 : 0) - (y.gate ? 1 : 0)).map((x, i) => lg && i ? Object.assign(x, { ans:true }) : x) });
    if(set.what) add("three", "Three questions", `One picture: ${stW(e)} of × ${B} from 1 to ${N}.`, { ask:askD(let_ ? `You know ${B} and ${N}. What finds the power?` : `You know ${B} and ${N}, and you want the power. What do you write?`, [[LG(b, n, o2(R)), Yes("a logarithm finds the power.")], [PW(b, n, o2(R)), `That is ${B} to the power ${N}.`], [LG(n, b), `That asks what power of ${N} is ${B}.`]]) });
    if(nx){ const [b2, e2, n2] = nx, L2 = isL(b2), dc = { dec:!L2 && decOf(b2) }, g = lg ? eqPW : eqLG, F = lg ? eqLG : eqPW; add("nx", "Now the other way", `Find the base first.`, { ask:askD(`Which one says the same as ${g(b2, e2, n2, dc)}?`, [[F(b2, e2, n2, dc), Yes(`the base is ${nmT(b2)}, and the power is ${nmT(e2)}.`)], ...wrongL(b2, e2, n2, lg ? "log" : "pow")]), w:[LINE(g(b2, e2, n2, Object.assign({ c:1 }, dc))), LINE(F(b2, e2, n2, Object.assign({ c:1 }, dc)), { ans:true, gate:"nx" })] }); }
    add("live", "Explore", "Cover one of the three numbers.", liveD());
  }
  function stepsSol(add, q, R, set){
    const { b, e, n } = R, un = q.un, sh = [un === "b" ? "x" : b, e, un === "n" ? "x" : n], giv = eqLG(sh[0], sh[1], sh[2], o2(R)), right = eqPW(sh[0], sh[1], sh[2], o2(R)), E = nmT(e), ans = un === "b" ? b : n;
    add("wr", "Write it in index form", "The base stays the base. The logarithm is the power.", { ask:askD(`Which one says the same as ${giv}?`, [[right, Yes(`${stW(e)} of × ${nmT(sh[0])} from 1 ${e.d === 1 && Math.abs(e.n) !== 1 ? "land" : "lands"} on ${nmT(sh[2])}.`)], ...wrongL(sh[0], sh[1], sh[2], "pow")]), w:[LINE(eqLG(sh[0], sh[1], sh[2], o2(R, 1))), LINE(eqPW(sh[0], sh[1], sh[2], o2(R, 1)), { gate:"wr" })] });
    if(un === "n"){ const wr2 = mulQ(b, e), wr3 = powQ(e, b.d === 1 && b.n < 8 && e.d === 1 ? b.n : 1), neg = e.n < 0; add("x", `Find ${X_}`, `Work out ${PW(b, e, o2(R))}.`, { ask:askD(`What is ${X_}?`, [[tH(n, R.dec), Yes(e.d > 1 ? e.n === 1 ? `the power ${tH(e)} is the ${e.d === 2 ? "square" : "cube"} root.` : `the ${e.d === 2 ? "square" : "cube"} root of ${tH(b)} is ${tH(rootQ(b, e.d))}, and ${eqPW(rootQ(b, e.d), Q(e.n), n)}.` : neg ? `${W10(-e.n)} steps back from 1: ${chain(R, 0, e.n)}.` : `${chain(R, 0, e.n)}.`)], [tH(wr2), `That is ${nmT(b)} × ${nmT(e)}. The power counts how many times you multiply.`], neg ? [tH(powQ(b, -e.n)), "Those steps are forward. A negative power steps back."] : e.d === 1 ? [tH(powQ(b, e.n - 1)), `That is ${W10(e.n - 1)} steps.`] : [tH(powQ(b, Math.ceil(qv(e)))), `${cap(W10(Math.ceil(qv(e))))} whole ${Math.ceil(qv(e)) === 1 ? "step is" : "steps are"} ${tH(powQ(b, Math.ceil(qv(e))))}.`], e.d > 1 ? null : [tH(wr3), `That is ${PW(e, b)}.`]]), w:[LINE(EQ0(`${X_} = ${tH(n, R.dec)}`), { ans:true, gate:"x" })] }); }
    else {
      const k = Math.abs(e.n), even = k % 2 === 0, neg = e.n < 0, w1 = tH(Q(n.n, n.d * k)); add("x", `Find ${X_}`, neg ? `${W10(k)} steps of × ${X_} back from 1 land on ${tH(n)}.`.replace(/^./, c => c.toUpperCase()) : `${W10(k)} steps of × ${X_} land on ${tH(n)}.`.replace(/^./, c => c.toUpperCase()), { ask:askD(`What is ${X_}?`, [[tH(b), Yes(`${eqPW(b, e, n)}.`)], neg ? [tH(Q(b.d, b.n)), `${eqPW(Q(b.d, b.n), e, powQ(Q(b.d, b.n), e.n))}. The steps go the other way.`] : even ? [`${tH(b)} or ${MINUS}${tH(b)}`, `(${MINUS}${tH(b)})<sup>${k}</sup> is ${tH(n)} too, but a base has to be more than 0.`] : [w1, `That is ${tH(n)} ÷ ${k}. We need ${W10(k)} equal numbers that multiply to ${tH(n)}.`], neg ? [w1, `That is ${tH(n)} ÷ ${k}. We need ${W10(k)} equal steps back from 1.`] : [w1, `That is ${tH(n)} ÷ ${k}. We need ${W10(k)} equal numbers that multiply to ${tH(n)}.`], [tH(Q(b.n + 1, b.d)), `${eqPW(Q(b.n + 1, b.d), e, powQ(Q(b.n + 1, b.d), e.n))}.`]]), w:[LINE(EQ0(`${X_} = ${tH(b)}`), { ans:true, gate:"x" })] });
    }
    if(set.what) add("bases", "What can a base be?", "Think about what each step does.", { ask:askD("Which of these can’t be a base?", [["1", Yes("× 1 never moves. 1 to any power is 1, so you can only ever land on 1.")], ["½", "½ is fine. The numbers get smaller as you step along."], ["10", "10 is the base of the calculator’s log key."]]), w:[SENT(`A base is more than 0, and it isn’t 1.`, { gate:"bases" })] });
    add("live", "Explore", "Cover one of the three numbers.", liveD());
  }

  /* ---------------- tab 4: between the marks ---------------- */
  const vsn = (v, dp) => vs(v, dp == null ? 4 : dp), p1 = v => vs(v, 1), and2 = (a, b) => `${a} and ${b}`;
  const mk4 = (R, v, s) => { const x = Math.pow(qv(R.b), v); return isInt(v) ? tH(powQ(R.b, Math.round(v)), R.dec) : sfT(x, s || 3); };
  function halfAsk(R){
    const { b, nv: N, n, lo, hi, half } = R, a = powQ(b, lo), z = powQ(b, hi), avg = (qv(a) + qv(z)) / 2, mid = vsn(lo + .5), up = N > half, NH = n ? tH(n, R.dec) : "", rt = RAD(vs(b.n)), hs = sfT(half, 3), add = tH(Q(z.n * a.d - a.n * z.d, 2 * a.d * z.d), R.dec), exa = Math.abs(N - avg) < 1e-9;
    return { q:`Halfway along this step is ${mid}. Is ${LG(b, n, o2(R))} more or less than that?`, L:[[up ? `More than ${mid}` : `Less than ${mid}`, Yes(`half a step is × ${rt}, so halfway is ${tH(a, R.dec)} × ${rt} ≈ ${hs}. ${NH} is ${up ? "more" : "less"}.`)], [`Exactly ${mid}`, exa ? `${NH} is halfway when you <b>add</b>. Here halfway is ${tH(a, R.dec)} × ${rt} ≈ ${hs}, because two half steps make × ${b.n}.` : `At ${mid} the number is ${tH(a, R.dec)} × ${rt} ≈ ${hs}.`], [up ? `Less than ${mid}` : `More than ${mid}`, `Halfway along is ${tH(a, R.dec)} × ${rt} ≈ ${hs}. ${NH} is ${up ? "more" : "less"} than that.`]] };
  }
  function stepsBtw(add, q, R, set){
    const { b, n, v, lo, hi, t0, t1, h0, h1, r2 } = R, B = tH(b, R.dec), N = tH(n, R.dec), L = LG(b, n, o2(R)), a = powQ(b, lo), z = powQ(b, hi), D = mulQ(n, Q(b.d, b.n)), small = R.nv < 1, hund = q.l === "med" || q.l === "spicy" || q.l === "own", last = r2, dp = 2;
    add("btw", "Between which two?", `${N} isn’t a whole number of steps from 1.`, { ask:askD(`Where is ${L}?`, [[`Between ${and2(vs(lo), vs(hi))}`, Yes(`${N} is between ${and2(tH(a, R.dec), tH(z, R.dec))}, and those are ${and2(PW(b, Q(lo), o2(R)), PW(b, Q(hi), o2(R)))}.`)], [`Between ${and2(tH(a, R.dec), tH(z, R.dec))}`, `${N} is. The logarithm is the number of steps, so read under the ruler.`], small ? ["There isn’t one", `${N} is less than 1, so it is back from 1. Its logarithm is negative.`] : [`It is ${tH(D, R.dec)}`, `That is ${N} ÷ ${B}. A logarithm counts steps of × ${B}.`]]), w:[SENT(`${LG(b, n, o2(R, 1))} is between ${vs(lo)} and ${vs(hi)}.`, { gate:"btw" })] });
    if(q.l !== "sweet"){ const H = halfAsk(R); add("half", "Which half?", "Equal steps multiply. That is true for half steps as well.", { ask:askD(H.q, H.L), w:[{ h:`<span class="nmL">half a step</span> × ${RAD(vs(b.n))} ≈ ${vs(Math.sqrt(qv(b)))}`, gate:"half" }] }); }
    add("tenth", "Zoom in to tenths", `Between ${vs(lo)} and ${vs(hi)}, ten small equal steps.`, { ask:askD(`Which two tenths is ${N} between?`, [[and2(p1(t0), p1(t1)), Yes(`${mk4(R, t0)} is less than ${N}, and ${mk4(R, t1)} is more.`)], [and2(p1(r6(t0 - .1)), p1(t0)), `At ${p1(t0)} the number is ${mk4(R, t0)}. That is still less than ${N}.`], [and2(p1(t1), p1(r6(t1 + .1))), `At ${p1(t1)} the number is ${mk4(R, t1)}. That is already more than ${N}.`]], { ms:1500 }), w:[SENT(`It is between ${p1(t0)} and ${p1(t1)}.`, { gate:"tenth" })] });
    if(hund){ const near = r2 === h0 ? h0 : h1, far = r2 === h0 ? h1 : h0; add("hund", "Zoom in again", "Now hundredths of a step.", { ask:askD("Which hundredth is it closest to?", [[vs(near), Yes(`${EQ0(`${PW0(b, near, o2(R)).replace(/<sup>.*<\/sup>/, `<sup>${vs(near)}</sup>`)}`)} ≈ ${mk4(R, near, 4)}.`)], [vs(far), `At ${vs(far)} the number is ${mk4(R, far, 4)}. The other side is closer to ${N}.`], [vs(far > near ? r6(near - .01) : r6(near + .01)), `At ${vs(far > near ? r6(near - .01) : r6(near + .01))} the number is ${mk4(R, far > near ? r6(near - .01) : r6(near + .01), 4)}.`]], { ms:1500 }) }); }
    add("calc", "On a calculator", R.dec ? "The log key on its own is base 10." : `Use the <span class="nw eqn"><span class="lg">log</span><sub>□</sub></span> key: type the base, then ▶, then the number.`, { dur:900, say:`${L} = ${vs(Math.trunc(v * 1e7) / 1e7, 7)}…<br>The digits never end and never repeat.`, w:[LINE(eqLG(b, last, n, Object.assign({ ap:1 }, o2(R, 1))), { ans:true }), LINE(`<span class="nmL">check</span> ${EQ0(`${b.d === 1 ? vs(b.n) : `(${tH(b)})`}<sup>${vs(last, dp)}</sup> ≈ ${sfT(Math.pow(qv(b), last), 3)}`)}`)] });
    if(set.what){ const nx = mulQ(n, b); add("dbl", "One more step", `${tH(nx, R.dec)} is ${B} × ${N}.`, { ask:askD(`About what is ${LG(b, nx, o2(R))}?`, [[vs(r6(last + 1), dp), Yes(`× ${B} is one more whole step.${v < 0 && v + 1 > 0 ? "" : " The digits after the point stay the same."}`)], [vs(r6(last * qv(b)), dp), `The number is ${W10(b.n)} times as big. The logarithm goes up by 1.`], [vs(r6(last + .1), dp), `× ${B} is a whole step, not a tenth of one.`]]), w:[LINE(eqLG(b, r6(last + 1), nx, Object.assign({ ap:1 }, o2(R, 1))), { gate:"dbl" })] }); }
    add("live", "Explore", "Close in on a logarithm, one digit at a time.", liveD());
  }
  function stepsInv(add, q, R, set){
    const { b, v, lo, hi, nv: N, half } = R, B = tH(b), n_ = LV("n"), a = powQ(b, lo), z = powQ(b, hi), up = v > lo + .5, rt = RAD(vs(b.n)), giv = EQ0(`${LG0(b, "n")} = ${vs(v)}`);
    add("btw", "Between which two?", "This time the logarithm is known.", { ask:askD(`${giv}. Where is ${n_}?`, [[`Between ${and2(tH(a), tH(z))}`, Yes(`${vs(v)} is between ${lo} and ${hi} steps, and those are ${and2(tH(a), tH(z))}.`)], [`Between ${and2(vs(lo), vs(hi))}`, `The logarithm is. ${n_} is the number on the ruler.`], [`Between ${and2(tH(Q(lo * b.n)), tH(Q(hi * b.n)))}`, `That is ${lo} × ${B} and ${hi} × ${B}. Steps multiply.`]]), w:[LINE(EQ0(`${LG0(b, "n", { c:1 })} = <b class="cStep">${vs(v)}</b>`)), SENT(`${n_} is between ${tH(a)} and ${tH(z)}.`, { gate:"btw" })] });
    const avg = (qv(a) + qv(z)) / 2, hs = sfT(half, 3); add("half", "Which half?", "Equal steps multiply. That is true for half steps as well.", { ask:askD(`${vs(v)} is ${up ? "more" : "less"} than halfway along the step. What does that say about ${n_}?`, [[`It is ${up ? "more" : "less"} than ${hs}`, Yes(`half a step is × ${rt}, so halfway along is ${tH(a)} × ${rt} ≈ ${hs}.`)], [`It is ${up ? "more" : "less"} than ${vs(avg)}`, `${vs(avg)} is halfway when you add. Here two half steps make × ${b.n}, so halfway is ${tH(a)} × ${rt} ≈ ${hs}.`], [`It is ${up ? "less" : "more"} than ${hs}`, `${vs(v)} is ${up ? "past" : "before"} the halfway mark.`]]), w:[{ h:`<span class="nmL">half a step</span> × ${rt} ≈ ${vs(Math.sqrt(qv(b)))}`, gate:"half" }] });
    add("inx", "Write it in index form", "A logarithm is a power.", { ask:askD(`What do you type to find ${n_}?`, [[EQ0(`${B}<sup>${vs(v)}</sup>`), Yes("the logarithm is the power.")], [EQ0(`${vs(v)}<sup>${B}</sup>`), `The base is ${B}.`], [EQ0(`${B} × ${vs(v)}`), "A power counts how many times you multiply."]]), w:[LINE(EQ0(`${n_} = <b class="cTimes">${B}</b><sup><b class="cStep">${vs(v)}</b></sup>`), { gate:"inx" })] });
    add("calc", "On a calculator", `Type ${B}, then the power key, then ${vs(v)}.`, { dur:900, say:`${n_} ≈ ${sfT(N, 3)}, and it is where we said it would be.`, w:[LINE(EQ0(`${n_} ≈ <b class="cStart">${sfT(N, 3)}</b>`), { ans:true })] });
    add("live", "Explore", "Close in on a logarithm, one digit at a time.", liveD());
  }

  /* ---------------- tab 5: swap x and y ---------------- */
  const pH2 = p => EQ0(`(${tH(p[0])}, ${tH(p[1])})`), yX = a => EQ0(`${Y_} = ${PW0(a, "x")}`), yL = a => EQ0(`${Y_} = ${LG0(a, "x")}`);
  const cmp5 = (a, f) => { const dn = qv(a) < 1, r = [["domain", `all real ${X_}`, EQ0(`${X_} &gt; 0`)], ["range", EQ0(`${Y_} &gt; 0`), `all real ${Y_}`], ["crosses at", "(0, 1)", "(1, 0)"], ["gets close to", `the ${X_}-axis`, `the ${Y_}-axis`], ["as x increases", dn ? "decreases" : "increases", dn ? "decreases" : "increases"]]; return cmpT([["", "lab"], [yX(a), ""], [yL(a), ""]], r.map(z => [z[0].replace("as x ", `as ${X_} `), z[1], z[2]])); };
  /* the furthest point of the table that is on the plane: the one that is swapped first */
  const farP = R => { const L = R.P.filter(p => qv(p.y) <= 9); return R.av > 1 ? L[L.length - 1] : L[0]; };
  function stepsMir(add, q, R, set){
    const { a, av, P } = R, A = tH(a), dn = av < 1, more = q.more || dn, S0 = farP(R), T = dn ? P.find(p => p.x.n === 2) : P.find(p => p.x.n === -1), p = [S0.x, S0.y], TX = T.x;
    add("tab", "Fill in the table", dn ? `Each step across is × ${A}.` : `Each step across is × ${A}, and each step back is ÷ ${A}.`, { ask:askD(`What is ${PW(a, "x")} when ${X_} is ${vs(TX.n)}?`, [[tH(T.y), Yes(dn ? `${A} × ${A} = ${tH(T.y)}.` : `one step back from 1 is 1 ÷ ${A}.`)], [tH(mulQ(a, TX)), `That is ${A} × ${vs(TX.n)}. The power says how many steps.`], dn ? [tH(powQ(a, -2)), "Those steps go back."] : ["0", "Dividing never gets to 0."], ["1", `${eqPW(a, Q(0), Q1)}.`]]) });
    add("draw", "Draw the graph", dn ? "It crosses the <i class=\"lv\">y</i>-axis at 1, and gets close to 0 on the right." : "It crosses the <i class=\"lv\">y</i>-axis at 1, and gets close to 0 on the left.", { dur:2200, lin:.3, say:`${yX(a)} takes in the power and gives back the number.` });
    add("swap", "Now turn the question round", `${yL(a)} takes in the number and gives back the power.`, { ask:askD(`${pH2(p)} is on ${yX(a)}. Which point is on ${yL(a)}?`, [[pH2([p[1], p[0]]), Yes(`${eqLG(a, p[0], p[1])}.`)], [pH2(p), `${LG(a, p[0].n > 0 ? p[0] : p[1])} ${p[0].n > 0 ? `isn’t ${tH(p[1])}` : `is ${tH(p[0])}, so put ${tH(p[1])} in first`}.`], [pH2([p[0], negQ(p[1])]), `Put the number in first: ${LG(a, p[1])}.`], [pH2([negQ(p[0]), p[1]]), "Swap the two numbers. Keep their signs."]]) });
    add("pts", "Swap every pair", "Every point swaps its two numbers.", { dur:2400, lin:.2, say:"Watch each point move to its new place." });
    add("mir", "Where is the mirror?", "Look at each point and its partner.", { ask:askD("Which line are the points flipped over?", [[EQ0(`${Y_} = ${X_}`), Yes(`swapping ${X_} and ${Y_} always flips a point over ${EQ0(`${Y_} = ${X_}`)}.`)], [`the ${X_}-axis`, `Then ${pH2(p)} would go to ${pH2([p[0], negQ(p[1])])}.`], [`the ${Y_}-axis`, `Then ${pH2(p)} would go to ${pH2([negQ(p[0]), p[1]])}.`]]) });
    add("fold", "Flip the whole graph", "", { dur:2800, lin:.2, tipNow:() => `The flipped graph is ${yL(a)}.`, say:"Every point on one graph has a partner on the other.", w:[SENT(`${yX(a)} and ${yL(a)} are reflections of each other in ${EQ0(`${Y_} = ${X_}`)}.`, { end:true })] });
    add("dom", "What can go in?", `${yL(a)} takes in a number from the ruler.`, { ask:askD(`What is the domain of ${yL(a)}?`, [[EQ0(`${X_} &gt; 0`), Yes(`every power of ${A} is more than 0.`)], [`all real ${X_}`, `No power of ${A} is ${MINUS}1, so ${LG(a, Q(-1))} has no answer.`], [EQ0(`${X_} ≥ 0`), `No power of ${A} is 0.`]]) });
    if(more) add("asy", "What does it get close to?", `Follow ${yL(a)} towards ${EQ0(`${X_} = 0`)}.`, { ask:askD(`What line does ${yL(a)} get closer and closer to?`, [[`the ${Y_}-axis`, Yes(`it is the line ${EQ0(`${X_} = 0`)}, and the graph never reaches it.`)], [`the ${X_}-axis`, `That is ${yX(a)}. Swap ${X_} and ${Y_}.`], [EQ0(`${Y_} = 1`), `${eqLG(a, Q1, a)}, and the graph goes straight through that height.`]]) });
    if(dn) add("way", "Up or down?", `The base is between 0 and 1.`, { ask:askD(`As ${X_} increases, what do the two graphs do?`, [["Both decrease", Yes(`with a base between 0 and 1 the numbers get smaller as you step along.`)], [`One goes up and one goes down`, "Flip a falling graph over the mirror. Which way does it go?"], ["Both increase", "Read each graph from left to right."]]), w:[SENT(`${EQ0(`${LV("a")} &gt; 1`)}: both increase. ${EQ0(`0 &lt; ${LV("a")} &lt; 1`)}: both decrease.`, { gate:"way" })] });
    add("cmp", "Side by side", `Everything about ${X_} and ${Y_} has swapped.`, { dur:900, say:`The domain of one is the range of the other.`, w:[{ h:cmp5(a), tab:true }] });
    if(set.what && dn) add("one", "Why can’t the base be 1?", "Try some powers of 1.", { ask:askD(`What would ${yX(Q1)} look like?`, [["A flat line at 1", Yes(`1 to any power is 1. You can never land on another number, so ${LG(Q1, Q(5))} has no answer.`)], ["A line going up", `${eqPW(Q1, Q(2), Q1)} and ${eqPW(Q1, Q(3), Q1)}.`], ["Just one point", `Any ${X_} can go in: ${eqPW(Q1, Q(7), Q1)}.`]]) });
    if(set.what && !dn){ const t = 10, cm = Math.pow(av, t); add("slow", "How slowly does it climb?", "Think of a grid with 1 cm squares.", { ask:askD(`${yL(a)} is 10 cm high. About how far across is it?`, [[farT(cm), Yes(`${eqPW(a, Q(10), powQ(a, 10))}, so it is ${vs(cm)} cm.`)], [farT(10 * av), `That is 10 × ${A}. Each centimetre up is another × ${A}.`], ["1 m", `That is 100 cm. ${eqPW(a, Q(10), powQ(a, 10))}.`]]) }); }
    add("live", "Explore", `Drag the point at ${EQ0(`${X_} = 1`)} to change the base.`, liveD());
  }
  function stepsPt(add, q, R, set){
    const { a, av, pt } = R, [px, py] = pt, a_ = LV("a"), A = tH(a), nx = tH(px), ny = tH(py), k = Math.abs(py.n), neg = py.n < 0, fr = py.d > 1, bad = fr ? mulQ(px, py) : Q(px.n, px.d * k), alt = neg ? Q(a.d, a.n) : null;
    add("sub", "Put the point in", `${X_} is ${nx}, and ${Y_} is ${ny}.`, { ask:askD(`What does ${pH2(pt)} tell you?`, [[eqLG("a", py, px), Yes(`${X_} goes in and ${Y_} comes out.`)], [eqLG("a", px, py), `${X_} goes in, and ${X_} is ${nx}.`], [eqLG(px, "a", py), `The base is ${a_}, the one we want.`]].filter(z => z)), w:[LINE(eqLG("a", py, px, C1), { gate:"sub" })] });
    add("wr", "Write it in index form", "The base stays the base.", { ask:askD(`Which one says the same as ${eqLG("a", py, px)}?`, [[eqPW("a", py, px), Yes("the logarithm is the power.")], ...wrongL("a", py, px, "pow")]), w:[LINE(eqPW("a", py, px, C1), { gate:"wr" })] });
    add("a", `Find ${a_}`, neg ? "A negative power steps back." : fr ? "The power ½ is a square root." : `${cap(W10(k))} steps of × ${a_} land on ${nx}.`, { ask:askD(`What is ${a_}?`, [[A, Yes(`${eqPW(a, py, px)}.`)], neg ? [k === 1 ? tH(px) : tH(alt), `${eqPW(k === 1 ? px : alt, py, powQ(k === 1 ? px : alt, py.n))}.`] : fr ? [RAD(nx), `That is the square root of ${nx}. Here the square root of ${a_} is ${nx}.`] : k % 2 === 0 ? [`${A} or ${MINUS}${A}`, "A base has to be more than 0."] : [tH(Q(av + 1)), `${eqPW(Q(av + 1), py, powQ(Q(av + 1), py.n))}.`], neg ? [k % 2 ? `${MINUS}${A}` : `${A} or ${MINUS}${A}`, "A base has to be more than 0."] : [tH(bad), fr ? `That is ${nx} × ${ny}.` : `That is ${nx} ÷ ${k}. We need ${W10(k)} equal numbers that multiply to ${nx}.`]]), w:[LINE(EQ0(`${a_} = <b class="cTimes">${A}</b>`), { gate:"a" }), LINE(yL(a), { ans:true, gate:"a" })] });
    add("draw", "Draw the graph", "", { dur:2400, lin:.3, tipNow:() => `It goes through ${pH2(pt)}.`, say:`${yL(a)} ${av < 1 ? "decreases, because the base is less than 1" : "increases, because the base is more than 1"}.` });
    add("thru", "One point they all share", "Try different bases.", { ask:askD(`Which point is on ${yL("a")} for every base?`, [["(1, 0)", Yes(`no steps from 1 is 1: ${eqLG("a", Q(0), Q1)}.`)], ["(0, 1)", `That is on every ${yX("a")}. Swap the numbers.`], ["(0, 0)", "0 isn’t in the domain."]]), w:[SENT(`Every ${yL("a")} crosses the ${X_}-axis at (1, 0).`, { gate:"thru" })] });
    if(set.what) add("bse", "Another point to look for", "What goes in to give 1?", { ask:askD(`Where is ${yL("a")} at a height of 1?`, [[EQ0(`${X_} = ${a_}`), Yes(`${eqLG("a", Q1, "a")}. So you can read the base off the graph.`)], [EQ0(`${X_} = 1`), "There the height is 0."], [EQ0(`${X_} = 10`), "Only when the base is 10."]]) });
    add("live", "Explore", `Drag the point at ${EQ0(`${X_} = 1`)} to change the base.`, liveD());
  }


  /* =====================================================================
     THE PICTURES
     The number is blue, the power (the logarithm) is orange, the base is purple · what is asked about is pink
     ===================================================================== */
  const CN = COL.start, CP = COL.step, CU = COL.times, CG = COL.tealD, CA = COL.unk;
  function sceneRaw(k){
    if(!S.q || !S.R) return []; G.cells = []; G.sl = null; G.rf = {}; const sp = [], K = S.q.kind;
    ({ big:scBig, cnt:scPow, one:scPow, back:scPow, low:scPow, part:scPow, none:scPow, sw:scSay, let:scSay, sol:scSay, btw:scMid, inv:scMid, mir:scSwap, dec:scSwap, pt:scPt }[K])(sp, k); return sp;
  }
  /* the room for the picture on step k, a little in from the edges */
  const roomK = k => { const b = boxNow(k), u = G.u, m = u * .2; G.rc = { x0:b.x - m, x1:b.x + b.w + m, y0:b.y - m, y1:b.y + b.h + m }; return b; };
  const liveAt = k => S.live && ST[k].sideKey === "live" && !G.card ? S.live : null, only = (k, id) => isS(k, id) ? rv(k, id) : 0;

  /* small pictures of things, 24 × 24 lines. Most are from Tabler Icons (MIT licence, © 2020–2026 Paweł Kuna); the bee, kangaroo, elephant, whale and ball were drawn for this tool */
  const ICO = {
    clip:"M15 7l-6.5 6.5a1.5 1.5 0 0 0 3 3l6.5 -6.5a3 3 0 0 0 -6 -6l-6.5 6.5a4.5 4.5 0 0 0 9 9l6.5 -6.5",
    apple:"M4 11.319c0 3.102 .444 5.319 2.222 7.978c1.351 1.797 3.156 2.247 5.08 .988c.426 -.268 .97 -.268 1.397 0c1.923 1.26 3.728 .809 5.079 -.988c1.778 -2.66 2.222 -4.876 2.222 -7.977c0 -2.661 -1.99 -5.32 -4.444 -5.32c-1.267 0 -2.41 .693 -3.22 1.44a.5 .5 0 0 1 -.672 0c-.809 -.746 -1.953 -1.44 -3.22 -1.44c-2.454 0 -4.444 2.66 -4.444 5.319M7 12c0 -1.47 .454 -2.34 1.5 -3M12 7c0 -1.2 .867 -4 3 -4",
    car:"M5 17a2 2 0 1 0 4 0a2 2 0 1 0 -4 0M15 17a2 2 0 1 0 4 0a2 2 0 1 0 -4 0M5 17h-2v-6l2 -5h9l4 5h1a2 2 0 0 1 2 2v4h-2m-4 0h-6m-6 -6h15m-6 0v-5",
    bag:"M6.331 8h11.339a2 2 0 0 1 1.977 2.304l-1.255 8.152a3 3 0 0 1 -2.966 2.544h-6.852a3 3 0 0 1 -2.965 -2.544l-1.255 -8.152a2 2 0 0 1 1.977 -2.304M8 8V5l2 -1.500h4L16 5v3M9.500 14h5",
    whale:"M2.500 12.500C3 8 7 6 11 6.500c4 .5 6 3 7 5.500 .6 1.500 1.500 1.500 2 0V9l-2 -2.500M20 9l2 -2.500M20 12c.3 3.500 -3.500 6 -8 6H8c-3.500 0 -5.800 -2 -5.500 -5.500M2.600 13.500c2.400 1.500 5.500 1.300 7.900 .3M7 10.500v.01",
    guitar:"M14.500 9.500L20 4M18.500 3.500l2 2M14.500 9.500c-1.800 -1.800 -4.300 -1.500 -5.300 .4c-.5 1 -1.100 1.300 -2.200 1.400c-3.600 .4 -4.800 4.200 -2.300 6.700s6.300 1.300 6.700 -2.300c.1 -1.100 .4 -1.700 1.400 -2.200c1.900 -1 2.200 -3.500 1.700 -4zM8.500 14a1.500 1.500 0 1 0 1.500 1.500",
    run:"M11.007 5a2 2 0 1 0 4 0a2 2 0 1 0 -4 0M4 17l5 1l.75 -1.5M15 21v-4l-4 -3l1 -6M7 12v-3l5 -1l3 3l3 1",
    shoe:"M4 6h5.426a1 1 0 0 1 .863 .496l1.064 1.823a3 3 0 0 0 1.896 1.407l4.677 1.114a4 4 0 0 1 3.074 3.89v2.27a1 1 0 0 1 -1 1h-16a1 1 0 0 1 -1 -1v-10a1 1 0 0 1 1 -1M14 13l1 -2M8 18v-1a4 4 0 0 0 -4 -4h-1M10 12l1.5 -3",
    road:"M4 19l4 -14M16 5l4 14M12 8v-2M12 13v-2M12 18v-2", pencil:"M4 20h4L18.500 9.500a2.828 2.828 0 1 0 -4 -4L4 16v4M13.500 6.500l4 4",
    laptop:"M3 19l18 0M5 7a1 1 0 0 1 1 -1h12a1 1 0 0 1 1 1v8a1 1 0 0 1 -1 1h-12a1 1 0 0 1 -1 -1l0 -8", home:"M5 12l-2 0l9 -9l9 9l-2 0M5 12v7a2 2 0 0 0 2 2h10a2 2 0 0 0 2 -2v-7M9 21v-6a2 2 0 0 1 2 -2h2a2 2 0 0 1 2 2v6",
    user:"M8 7a4 4 0 1 0 8 0a4 4 0 0 0 -8 0M6 21v-2a4 4 0 0 1 4 -4h4a4 4 0 0 1 4 4v2", users:"M5 7a4 4 0 1 0 8 0a4 4 0 1 0 -8 0M3 21v-2a4 4 0 0 1 4 -4h4a4 4 0 0 1 4 4v2M16 3.13a4 4 0 0 1 0 7.75M21 21v-2a4 4 0 0 0 -3 -3.85",
    ball:"M3 12a9 9 0 1 0 18 0a9 9 0 1 0 -18 0M12 3v18M3 12h18M5.500 5.700c3.500 3.500 3.500 9.100 0 12.600M18.500 5.700c-3.500 3.500 -3.500 9.100 0 12.600",
    school:"M22 9l-10 -4l-10 4l10 4l10 -4v6M6 10.6v5.4a6 3 0 0 0 12 0v-5.4", stad:"M4 12a8 2 0 1 0 16 0a8 2 0 1 0 -16 0M4 12v7c0 .94 2.51 1.785 6 2v-3h4v3c3.435 -.225 6 -1.07 6 -2v-7M15 6h4v-3h-4v7M7 6h4v-3h-4v7",
    world:"M3 12a9 9 0 1 0 18 0a9 9 0 0 0 -18 0M3.6 9h16.8M3.6 15h16.8M11.5 3a17 17 0 0 0 0 18M12.5 3a17 17 0 0 1 0 18",
    bottle:"M10 5h4v-2a1 1 0 0 0 -1 -1h-2a1 1 0 0 0 -1 1v2M14 3.5c0 1.626 .507 3.212 1.45 4.537l.05 .07a8.093 8.093 0 0 1 1.5 4.694v6.199a2 2 0 0 1 -2 2h-6a2 2 0 0 1 -2 -2v-6.2c0 -1.682 .524 -3.322 1.5 -4.693l.05 -.07a7.823 7.823 0 0 0 1.45 -4.537M7 14.803a2.4 2.4 0 0 0 1 -.803a2.4 2.4 0 0 1 2 -1a2.4 2.4 0 0 1 2 1a2.4 2.4 0 0 0 2 1a2.4 2.4 0 0 0 2 -1a2.4 2.4 0 0 1 1 -.805",
    bucket:"M4 7a8 4 0 1 0 16 0a8 4 0 1 0 -16 0M4 7c0 .664 .088 1.324 .263 1.965l2.737 10.035c.5 1.5 2.239 2 5 2s4.5 -.5 5 -2c.333 -1 1.246 -4.345 2.737 -10.035a7.45 7.45 0 0 0 .263 -1.965",
    barrel:"M7.278 4h9.444a2 2 0 0 1 1.841 1.22c.958 2.26 1.437 4.52 1.437 6.78c0 2.26 -.479 4.52 -1.437 6.78a2 2 0 0 1 -1.841 1.22h-9.444a2 2 0 0 1 -1.841 -1.22c-.958 -2.26 -1.437 -4.52 -1.437 -6.78c0 -2.26 .479 -4.52 1.437 -6.78a2 2 0 0 1 1.841 -1.22M4.5 16h15M19.5 8h-15",
    pool:"M2 20a2.4 2.4 0 0 0 2 1a2.4 2.4 0 0 0 2 -1a2.4 2.4 0 0 1 2 -1a2.4 2.4 0 0 1 2 1a2.4 2.4 0 0 0 2 1a2.4 2.4 0 0 0 2 -1a2.4 2.4 0 0 1 2 -1a2.4 2.4 0 0 1 2 1a2.4 2.4 0 0 0 2 1a2.4 2.4 0 0 0 2 -1M15 14v-9.500a1.5 1.5 0 0 1 3 0M9 14v-9.500a1.5 1.5 0 0 0 -3 0M15 5l-6 0M9 10l6 0",
    bridge:"M6 5l0 14M18 5l0 14M2 15l20 0M3 8a7.5 7.5 0 0 0 3 -2a6.5 6.5 0 0 0 12 0a7.5 7.5 0 0 0 3 2M12 10l0 5",
    mouse:"M3 16c0 -5 4 -8 8.500 -8c3.500 0 5.500 1.500 7 4l2.500 3c.5 1 0 2 -1 2H4.500C3.500 17 3 16.700 3 16M13 8a2.600 2.600 0 1 1 4 1.700M17.500 13v.01M3 16c-1.500 1 -1.500 3 .5 4h4",
    feather:"M4 20l10 -10m0 -5v5h5m-9 -1v5h5m-9 -1v5h5m-5 -5l4 -4l4 -4M19 10c.638 -.636 1 -1.515 1 -2.486a3.515 3.515 0 0 0 -3.517 -3.514c-.97 0 -1.847 .367 -2.483 1m-3 13l4 -4l4 -4",
    roo:"M16 3l.5 3L20 8.500l-1 1.500h-3c-1 1.500 -1 3 -.5 5c.3 1.500 -.5 3 -2 3.500V20h4M15.500 6.500C12 8 9.500 10 9 14c-.3 2.500 -2 5 -6 6M15 12l2.500 2M13.500 18.500C12 19 11 18 11 16.500M9 14.500c.5 -1 1.500 -1.500 2.500 -1.200",
    ele:"M4 19v-7c0 -3 2.500 -5 6 -5h2c1 -2 3 -2.500 5 -2c2.500 .7 3.500 2.500 3.500 5v6c0 1.500 1.500 1.500 1.500 0M4 19h3v-4h5v4h3v-5M17 9v.01M12 7c-.8 3 .5 5.500 3 6c1.500 -.5 2 -2 1.500 -4M4 12c-1 .5 -1.500 2 -1.500 3.500",
    bug:"M9 9v-1a3 3 0 0 1 6 0v1M8 9h8a6 6 0 0 1 1 3v3a5 5 0 0 1 -10 0v-3a6 6 0 0 1 1 -3M3 13l4 0M17 13l4 0M12 20l0 -6M4 19l3.35 -2M20 19l-3.35 -2M4 7l3.75 2.4M20 7l-3.75 2.4",
    bee:"M5 14a7 4 0 1 0 14 0a7 4 0 1 0 -14 0M10 10.300v7.400M14 10.300v7.400M11 10c-3 -1 -4.500 -5 -2 -6c2 -.7 3 2.500 3 6c.5 -3.500 2.500 -6.500 4.500 -5.500c2 1.200 -.5 5 -3.500 5.700M19 13l2 -1.500M7.500 13v.01",
    snail:"M11 11c-1.25 0 -2 .755 -2 2s1.372 3 3 3c2.01 0 4 -2.51 4 -5c0 -2.585 -3.223 -5 -6 -5c-3.543 0 -6 2.266 -6 6c0 1.5 .393 2.107 .75 3c.5 1.25 1.804 2.257 2.25 3q -1.034 .099 -2.527 .063a1.44 1.44 0 0 0 -1.473 1.437a1.5 1.5 0 0 0 1.5 1.5h11.71a3.75 3.75 0 0 0 3.083 -1.612c.712 -1.016 .707 -2.138 .707 -3.388v-7a2 2 0 1 0 -4 0v2M21 3c-.862 .479 -1.904 1.76 -2 4.25M17 3c-.383 .766 -1.053 2.43 0 4.25",
    walk:"M11 5a2 2 0 1 0 4 0a2 2 0 1 0 -4 0M7 21l3 -4M16 21l-2 -4l-3 -3l1 -6M6 12l2 -3l4 -1l3 3l3 1",
    plane:"M16 10h4a2 2 0 0 1 0 4h-4l-4 7h-3l2 -7h-4l-2 2h-3l2 -4l-2 -4h3l2 2h4l-2 -7h3l4 7",
    sat:"M3.707 6.293l2.586 -2.586a1 1 0 0 1 1.414 0l5.586 5.586a1 1 0 0 1 0 1.414l-2.586 2.586a1 1 0 0 1 -1.414 0l-5.586 -5.586a1 1 0 0 1 0 -1.414M6 10l-3 3l3 3l3 -3M10 6l3 -3l3 3l-3 3M12 12l1.5 1.5M14.5 17a2.5 2.5 0 0 0 2.5 -2.5M15 21a6 6 0 0 0 6 -6",
    dot:"M8 12a4 4 0 1 0 8 0a4 4 0 1 0 -8 0"
  };
  const icS = (n, x, y, z, c) => `<g transform="translate(${f1(x - z / 2)} ${f1(y - z / 2)}) scale(${(z / 24).toFixed(3)})"><path d="${ICO[n] || ICO.dot}" fill="none" stroke="${c}" stroke-width="1.900" stroke-linecap="round" stroke-linejoin="round"/></g>`;

  /* ---------------- tab 1: things on a line ---------------- */
  /* the cards keep their order and never overlap: each one as near as it can be to where it belongs */
  function spread(X, w, lo, hi){ const n = X.length, C = X.map(x => clamp(x, lo + w / 2, hi - w / 2)); for(let j = 0; j < 60; j++) for(let i = 1; i < n; i++){ const d = w - (C[i] - C[i - 1]); if(d > 0){ C[i - 1] -= d / 2; C[i] += d / 2; } if(i === 1) C[0] = Math.max(C[0], lo + w / 2); if(i === n - 1) C[n - 1] = Math.min(C[n - 1], hi - w / 2); } return C; }
  const valW = z => z.v < 1 ? decQ(z.q) : z.v >= 1e6 ? bigW(z.v) : vs(z.v);
  /* the ruler of powers of 10 on tab 1, with its marks part of the way out of the heap: t from 0 (an ordinary line) to 1 */
  function spreadS(sp, R, F, L, y, h, t, o){ const u = G.u, fs = u * .92, placed = []; let d = ""; const X = v => lerp(L.X(Math.pow(10, v)), F.X(v), t); for(let v = R.v1; v >= R.v0; v--) d += `M${f1(X(v))} ${f1(y)}v${f1(h * .26)}`; sp.push(rawS("spr", `<path d="${d}" stroke="${COL.line}" stroke-width="2"/>`, { z:1, o, fi:[0, .01] })); for(let v = R.v1; v >= R.v0; v--){ const T = valW({ v:Math.pow(10, v), q:powQ(T10, v) }), w = txW(T, fs) + u * .3, x = X(v); if(placed.some(p => Math.abs(p[0] - x) < (p[1] + w) / 2)) continue; placed.push([x, w]); txc(sp, "sprn" + v, x, y + h * .62, T, fs, { c:CN, o }); } }
  function scBig(sp, k){
    const L = liveAt(k), q = S.q, R = S.R, u = G.u, b = roomK(k), it = R.it, n = it.length, D = R.D, fig = k === 0, gp = u * .35, cw = Math.min((b.w - gp * (n - 1)) / n, u * 8.6), nar = cw < u * 6, ch = u * (nar ? 4.9 : 5.3), h = u * 2.1, pad = u * 1.1, live = !!L, t = L ? (L.m === "r" ? 1 : 0) : pg(k, "times"), yl = b.y + ch + (fig ? u * 1.8 : clamp((b.h - ch - u * 7) * .66, u * 3.1, u * 12)), x0 = b.x + pad, x1 = b.x + b.w - pad;
    const F = rulF(x0, x1, R.v0 - .15, R.v1 + .3), top = L ? Math.pow(10, L.z) * (R.max / Math.pow(10, R.v1)) : R.max, O = { X:v => lerp(x0, x1, Math.min(v, top * 1.02) / top) }; G.rf = { F, O, y:yl, h, top };
    const X = z => lerp(O.X(z.v), F.X(z.lg), ease(t)), off = z => L && t < 1 && z.v > top * 1.0001, even = it.map((_, i) => b.x + (i + .5) * b.w / n), at = spread(it.map(z => F.X(z.lg)), cw + gp, b.x - gp / 2, b.x + b.w + gp / 2), cx = it.map((_, i) => lerp(even[i], at[i], ease(t)));
    /* the line */
    const Oo = 1 - seg(t, 0, .22), fv = v => valW({ v, q:toQ(r6(v)) });
    if(Oo > 0 && !fig){ sp.push(rawS("ord", `<path d="M${f1(x0)} ${f1(yl)}H${f1(x1)}${[0, .25, .5, .75, 1].map(p => `M${f1(lerp(x0, x1, p))} ${f1(yl - u * .4)}v${f1(u * .8)}`).join("")}" stroke="${COL.line}" stroke-width="2.6" stroke-linecap="round" fill="none"/>`, { z:1, o:Oo })); const ff = u * .95; [0, .5, 1].forEach(p => { const w = p ? fv(top * p) : "0"; txc(sp, "on" + p, clamp(lerp(x0, x1, p), b.x + txW(w, ff) / 2, b.x + b.w - txW(w, ff) / 2), yl + u * 1.35, w, ff, { c:CN, o:Oo }); }); txc(sp, "ocap", (x0 + x1) / 2, yl + u * 2.75, cap(D.w), u * .86, { cls:"ui", c:COL.muted, o:Oo }); }
    if(t > 0 && t < 1){ const e = ease(t); sp.push(rawS("sprb", `<rect x="${f1(x0 - u * .55)}" y="${f1(yl)}" width="${f1(x1 - x0 + u * 1.1)}" height="${f1(h)}" rx="${f1(u * .35)}" fill="#fefce8" stroke="#e3d8a3" stroke-width="1.6"/><path d="M${f1(x0 - u * .35)} ${f1(yl)}H${f1(x1 + u * .35)}" stroke="${COL.line}" stroke-width="2.4"/>`, { z:0, o:seg(t, 0, .25), fi:[0, .01] })); spreadS(sp, R, F, O, yl, h, e, 1); }
    /* the ruler */
    if(t >= 1){
      const hp = rv(k, "hop"), H = !L && it[q.h], nm = L || atS(k, "name") ? 1 : 0, ms = [];
      [["read", q.r], ["neg", q.neg], ["mid", q.mid]].forEach(([id, i]) => { if(i != null && isS(k, id)) ms.push(Math.floor(it[i].lg + 1e-9), Math.ceil(it[i].lg - 1e-9)); });
      const mid = !L && q.mid != null ? only(k, "mid") : 0, bk = !L && q.bk ? only(k, "bk") : 0; if(mid > 0){ const f = Math.floor(it[q.mid].lg); bandS(sp, "bnd", F, yl, h, f, f + 1, { z:2, o:mid * .55 }); }
      const nz = !L && q.neg != null && it[q.neg].e == null ? only(k, "neg") : 0; if(nz > 0){ const f = Math.floor(it[q.neg].lg); bandS(sp, "bnn", F, yl, h, f, f + 1, { z:2, o:nz * .55 }); }
      const yb = rulS(sp, "rl", F, yl, { b:T10, h, words:true, must:ms, cnt:v => nm ? 1 : H && hp > 0 && v >= 0 && v <= H.lg + 1e-6 ? seg(hp * (H.lg + .6), v - .1, v + .4) : 0, hot:v => !L && isS(k, "zero") && told("zero") && v === 0 });
      if(nm) txc(sp, "cap1", (F.x + F.R) / 2, yb + u * .5, fitF("steps of × 10 from 1: the logarithm", F.R - F.x, u * .9, "ui") < u * .7 ? "the logarithm" : "steps of × 10 from 1: the logarithm", fitF("steps of × 10 from 1: the logarithm", F.R - F.x, u * .9, "ui") < u * .7 ? u * .84 : u * .9, { cls:"ui", c:CP });
      if(!L){
        const hh = u * 1.15, go = (key, a, m, s, on) => hopsS(sp, key, F, yl, a, m, s, { lab:"× 10", hh, o:on });
        if(isS(k, "hop") || isS(k, "name")) go("hh", 0, H.e.n, hp, 1);
        if(q.r != null && only(k, "read") > 0) go("hr", 0, it[q.r].e.n, rv(k, "read"), 1);
        if(q.neg != null && it[q.neg].e && only(k, "neg") > 0) hopsS(sp, "hn", F, yl, 0, it[q.neg].e.n, rv(k, "neg"), { lab:"÷ 10", hh });
        if(q.cmp && isS(k, "cmp")) go("hc", it[q.cmp[0]].lg, r6(it[q.cmp[1]].lg - it[q.cmp[0]].lg), told("cmp") ? rv(k, "cmp") : 0, 1);
        if(q.up && isS(k, "up")) go("hu", it[q.up[0]].lg, q.up[1], rv(k, "up"), 1);
        if(bk > 0) pinS(sp, "pbk", F, yl, q.bk[1], vs(Math.pow(10, q.bk[1])), { o:bk, c:CA, x0:b.x, x1:b.x + b.w });
      }
    }
    /* the things */
    const cur = L ? -1 : isS(k, "pile") ? q.p : isS(k, "hop") || isS(k, "name") ? q.h : isS(k, "read") ? q.r : isS(k, "neg") ? q.neg : isS(k, "mid") ? q.mid : -1, two = !L && isS(k, "cmp") ? q.cmp : !L && isS(k, "up") ? [q.up[0]] : [];
    it.forEach((z, i) => {
      const on = i === cur || two.includes(i), c = on ? CA : CG, x = cx[i], y = b.y, down = fig ? 0 : L ? 1 : i === q.p ? rv(k, "pile") : pg(k, "all", .05 + .5 * i / n, .5 + .5 * i / n), o = off(z) ? .35 : 1, px = X(z), P = [px, yl - u * .12], dim = !L && isS(k, "pile") && i !== q.p ? .55 : 1;
      sp.push(rawS("cd" + i, `${rect(x - cw / 2, y, cw, ch, u * .5, "#fff", on ? CA : "#dbe3ee", on ? 2.4 : 1.6)}${icS(z.ic, x, y + u * (nar ? 1.25 : 1.35), u * (nar ? 1.9 : 2.1), c)}`, { z:2, o:o * dim }));
      const nW = z.nm.split(" "), nl = txW(z.nm, u * .82, "ui") > cw - u * .5 && nW.length > 1 ? [nW.slice(0, Math.ceil(nW.length / 2)).join(" "), nW.slice(Math.ceil(nW.length / 2)).join(" ")] : [z.nm], fN = Math.min(u * .82, ...nl.map(s => fitF(s, cw - u * .4, u * .82, "ui"))), V = valW(z), un = D.u === "$" ? "$" + V : D.u && D.u !== "people" && txW(`${V} ${D.u}`, u * .8) < cw - u * .4 ? `${V} ${D.u}` : V;
      nl.forEach((s, j) => txc(sp, `cn${i}_${j}`, x, y + u * (nar ? 2.65 : 2.95) + (nl.length > 1 ? (j - .5) * u * .8 : 0) , s, fN, { cls:"ui", c:COL.line, o:o * dim, z:3 })); txc(sp, "cv" + i, x, y + ch - u * .72, un, fitF(un, cw - u * .3, u * .95), { c:CN, o:o * dim, z:3 });
      if(down > 0 && !off(z)){ const S0 = [x, y + ch], E = lerp2(S0, P, down); sp.push(lnS("ld" + i, S0, E, c, { sw:on ? 2.6 : 1.8, o:(on ? .95 : .55), z:1, fi:[0, .01] })); sp.push(dotS("dt" + i, E, c, u * (on ? .4 : .32), { z:3, o:1, fi:[0, .01] })); }
    });
    if(isS(k, "pile") && !told("pile") && !fig && !L) unkQ(sp, "pq", (x0 + x1) / 2, yl - u * 1.5, 1);
    if(L && L.m === "r"){ const v = L.v, N = Math.pow(10, v), w = `${sfT(N, isInt(v) ? 3 : 2)}`; pinS(sp, "lp", F, yl, v, N >= 1e6 ? bigW(+N.toPrecision(2)) : w, { c:COL.live, up:u * 1.5, x0:b.x, x1:b.x + b.w }); sp.push(hdlS("m", [F.X(v), yl], COL.live, u * .52)); }
  }
  const unkQ = (sp, key, x, y, o) => txc(sp, key, x, y, "?", G.u * 1.7, { c:CA, cls:"ui", o });

  /* ---------------- tab 2: count the steps ---------------- */
  const pad2 = (a, z) => [a - .35, z + .35];
  function scPow(sp, k){
    const L = liveAt(k); if(L){ scStep(sp, k, L); return; }
    const q = S.q, R = S.R, u = G.u, b = roomK(k), K = q.kind, fig = k === 0, { b:B, n:N, e, dec } = R, big = Math.min(u * 2.1, b.w / 9), prt = K === "part", none = K === "none", v = none ? 0 : R.v;
    const ans = prt ? "part" : none ? "back" : "hop", t = rv(k, ans), nxS = isS(k, "nx") ? rv(k, "nx") : 0, zeroS_ = isS(k, "zero") || isS(k, "self");
    const [a0, a1] = none ? [-5.4, 1.5] : prt ? pad2(R.v0, R.v1) : K === "one" ? [-1.5, 2.5] : v > 0 ? pad2(0, v + 1) : pad2(v - 1, 1), wR = Math.min(b.w - u * 1.2, (a1 - a0) * u * (prt ? 17 : 8)), xm = b.x + b.w / 2, F = rulF(xm - wR / 2, xm + wR / 2, a0, a1), h = u * 2.2;
    if(fig){ rulS(sp, "rl", F, b.y + (b.h - h) / 2, { b:B, h, dec }); return; }
    const yT = b.y + big * .75 + clamp((b.h - u * 25) * .25, 0, u * 2.5), yR = clamp(b.y + b.h * (prt ? .52 : .49), yT + u * (prt ? 8 : 6), b.y + b.h - u * 7.5), yS = Math.min(yR + h + u * (prt ? 5 : 4.6), b.y + b.h - u * .9);
    /* the question at the top: the ? turns into the answer */
    const shE = none ? 0 : t, nx = isS(k, "nx") || K === "one" && isS(k, "self"), oth = isS(k, "oth");
    const top = (key, base, num, ex, o, s) => { const P = lgP(base, s > 0 ? ex : null, num, dec); if(s <= 0) P[4].c = CA; sentS(sp, key, xm, yT, big, P, { o, show:none ? z => "=e".includes(z) ? 1 - t : 1 : null }); };
    if(nx && K !== "one"){ const n2 = v > 0 ? mulQ(N, B) : mulQ(N, Q(B.d, B.n)), e2 = Q(v > 0 ? v + 1 : v - 1); top("t2", B, n2, e2, 1, nxS); }
    else if(oth){ const less = qv(N) < 1, nb1 = less ? Q(N.d, N.n) : N; top("t3", nb1, B, Q(e.d, Math.abs(e.n)), 1, told("oth") ? 1 : 0); }
    else if(nx && isS(k, "self")) top("t4", B, B, Q1, 1, told("self") ? 1 : 0); else if(K === "one" && isS(k, "nx")) top("t5", Q(B.n === 6 ? 9 : 6), Q1, Q(0), 1, nxS);
    else top("t1", B, N, none ? null : e, 1, shE);
    if(none && told("back")) txc(sp, "noA", xm, yT + big * 1.05, "no answer", u * 1.1, { cls:"ui", c:CA, o:rv(k, "back") });
    if(told("say") && !oth && !nx && !zeroS_){ const P = pwP(B, shE > 0 ? e : null, N, dec); if(shE <= 0) P.find(p => p.k === "e").c = CA; sentS(sp, "pw", xm, yS, big * .92, P, { o:rv(k, "say") }); }
    if(oth){ othS(sp, xm, b, yR, h, less1(N) ? Q(N.d, N.n) : N, Math.abs(e.n), e.d, R.r.n === 1 ? Q(R.r.d) : R.r, told("oth") ? rv(k, "oth") : 0, dec); return; }
    /* the ruler */
    const rng = Math.abs(v), fwd = Math.sign(v) || 1, past = !none && (atS(k, ans) && !isS(k, ans)), sm = prt ? rv(k, "small") : 0, cnt = x => past ? 1 : none ? (told("back") ? x <= 0 ? seg(t * 6, -x - .2, -x + .4) : 1 : x === 0 && atS(k, "dir") ? 1 : 0) : prt ? told("small") && (x === 0 || x === 1 && v > 0 || x === -1 && v < 0 || Math.sign(x) === fwd && Math.abs(x) <= rng + 1e-6 && t > 0) ? 1 : t > 0 && Math.sign(x) === fwd && Math.abs(x) <= rng ? t : 0 : x === 0 ? (told("start") || K === "one" && t > 0 || K !== "cnt" && atS(k, "dir") ? 1 : 0) : Math.sign(x) === fwd && Math.abs(x) <= rng + 1e-6 && !(x % 1) ? seg(t * (rng + .5), Math.abs(x) - .3, Math.abs(x)) : 0;
    const mark = !none && !prt ? [v] : [], yb = rulS(sp, "rl", F, yR, { b:B, h, dec, must:[0, ...mark], cnt, part:prt ? { m:e.d, r:R.r, o:sm } : null, hot:x => (K === "cnt" && isS(k, "start") && told("start") || zeroS_ && told(isS(k, "zero") ? "zero" : "self") || K === "one" && isS(k, "hop") && t > 0) && x === 0 || !none && !prt && K !== "one" && isS(k, "hop") && Math.abs(x - v) < 1e-9 || nx && nxS > 0 && Math.abs(x - v - fwd) < 1e-9 && K !== "one" || (zeroS_ && told(isS(k, "zero") ? "zero" : "self")) && x === 1 });
    if(past || t > 0) txc(sp, "rc", xm, yb + u * (prt ? .8 : .55), prt ? "steps from 1" : `steps of × ${tT(B, dec)} from 1`, u * .86, { cls:"ui", c:CP, o:past ? 1 : t });
    const lb = `× ${tT(B, dec)}`, bl = `÷ ${tT(B, dec)}`;
    if(prt){
      if(atS(k, "big")) hopS(sp, "wh", F, yR, 0, v < 0 ? -1 : 1, { lab:v < 0 ? bl : lb, hh:u * 4.6, c:CP, o:.85 * (isS(k, "big") ? seg(G.e, .3, 1) : 1) }); if(v > 1 && atS(k, "big")) hopS(sp, "wh2", F, yR, 1, 2, { lab:lb, hh:u * 4.6, c:CP, o:.85 * (isS(k, "big") ? seg(G.e, .3, 1) : 1) });
      const s0 = isS(k, "small") ? sm : isS(k, "part") && !told("part") ? 1 : 0, m = e.d; if(s0 > 0) hopsS(sp, "sm", F, yR, 0, v < 0 ? -m : m, s0, { by:1 / m, lab:v < 0 ? `÷ ${tT(R.r, dec)}` : `× ${tT(R.r, dec)}`, hh:u * 1.1, c:CG });
      if(isS(k, "part") && told("part") || past && !oth && !isS(k, "live")) hopsS(sp, "sp", F, yR, 0, e.n, isS(k, "part") ? t : 1, { by:1 / m, lab:v < 0 ? `÷ ${tT(R.r, dec)}` : `× ${tT(R.r, dec)}`, hh:u * 1.1, c:CG }); if(sm > 0) ringB(sp, "tg", F.X(v) - u * 1.1, yR + h * .3, u * 2.2, h * .64, CN, { o:sm });
      else if(atS(k, "big") && !told("small")){ /* where N is, roughly: a shaded part of the step */ const f = Math.floor(v); if(told("big")) bandS(sp, "bd", F, yR, h, f, f + 1, { z:2, o:.5 * (1 - sm) }); }
    }
    else if(none){ if(t > 0) hopsS(sp, "hb", F, yR, 0, -5, t, { lab:bl, hh:u * 1.4 }); if(t > .6) txc(sp, "ne", F.x + u * 1.5, yR - u * 3.6, "closer and closer to 0", u * .9, { cls:"ui", c:CA, a:"start", o:seg(t, .7, 1) }); if(isS(k, "dir")) arrB(sp, F, yR, -1, told("dir") ? 1 : 0); }
    else {
      if(isS(k, "dir") && told("dir")) hopS(sp, "d1", F, yR, 0, v < 0 ? -1 : 1, { lab:v < 0 ? bl : lb, t:1 });
      if((isS(k, "hop") || nx || isS(k, "sign")) && K !== "one" && t > 0) hopsS(sp, "hp", F, yR, 0, v, t, { lab:v < 0 ? bl : lb }); if(nx && K !== "one") hopsS(sp, "hq", F, yR, v, fwd, nxS, { lab:v < 0 ? bl : lb, c:CA });
      if(isS(k, "self") && told("self") || isS(k, "zero") && told("zero")) hopS(sp, "s1", F, yR, 0, 1, { lab:lb });
    }
  }
  /* the same two numbers, with the other one as the base: b = r^m, and the number is r^j */
  const less1 = q => qv(q) < 1;
  function othS(sp, xm, b, y, h, B, m, j, r, t, dec){
    const u = G.u, z = Math.ceil(j / m), w = Math.min(b.w - u * 1.2, (z + .7) * u * 17), F = rulF(xm - w / 2, xm + w / 2, -.35, z + .35), yb = rulS(sp, "ro", F, y, { b:B, h, dec, cnt:v => v >= 0 && v <= j / m + 1e-6 ? (isInt(v) ? 1 : t) : 0, part:m > 1 ? { m, r, o:1 } : null, hot:v => m === 1 && Math.abs(v - j) < 1e-6 }); txc(sp, "roc", xm, yb + u * .8, "steps from 1", u * .86, { cls:"ui", c:CP });
    if(m > 1) ringB(sp, "tgo", F.X(j / m) - u * 1.1, y + h * .3, u * 2.2, h * .64, CN); for(let i = 0; i < z; i++) hopS(sp, "ow" + i, F, y, i, i + 1, { lab:`× ${tT(B, dec)}`, hh:m > 1 ? u * 4.6 : null, c:CP, o:m > 1 ? .85 : 1 }); if(m > 1) hopsS(sp, "os", F, y, 0, j, t, { by:1 / m, lab:`× ${tT(r, dec)}`, hh:u * 1.1, c:CG });
  }
  function arrB(sp, F, y, d, o){ if(o <= 0) return; hopS(sp, "ab", F, y, 0, d, { lab:d < 0 ? `÷ ${tT(S.R.b, S.R.dec)}` : `× ${tT(S.R.b, S.R.dec)}`, o }); }
  /* Explore on tab 2 */
  const rng2 = L => { const v = L.j / L.m, a = Math.min(0, v) - 1.3, z = Math.max(0, v) + 1.3, w = z - a; return w < 5 ? [a - (5 - w) / 2, z + (5 - w) / 2] : [a, z]; };
  function scStep(sp, k, L){
    const u = G.u, b = roomK(k), B = toQ(L.b), dec = decOf(B), v = L.j / L.m, e = Q(L.j, L.m), r = L.m > 1 ? rootQ(B, L.m) : B, ex = L.m === 1 || e.d === 1 ? powQ(B, e.n / e.d) : r ? powQ(r, L.j) : null, N = ex || Math.pow(qv(B), v), big = Math.min(u * 2.1, b.w / 9), xm = b.x + b.w / 2, [a0, a1] = S.drag && L.rg ? L.rg : L.rg = rng2(L), F = rulF(b.x + u * .8, b.x + b.w - u * .8, a0, a1), h = u * 2.2, yT = b.y + big * .75, yR = clamp(b.y + b.h * .46, yT + u * 6, b.y + b.h - u * 7.5), yS = Math.min(yR + h + u * 4.8, b.y + b.h - u * .9); G.rf = { F };
    const P1 = lgP(B, e, ex || Q1, dec), P2 = pwP(B, e, ex || Q1, dec); if(!ex){ [P1, P2].forEach(P => { P.find(p => p.k === "n").h = sfT(N, 3); P.find(p => p.k === "=").h = "\u2009≈\u2009"; }); } sentS(sp, "t1", xm, yT, big, P1); sentS(sp, "pw", xm, yS, big * .92, P2);
    const yb = rulS(sp, "rl", F, yR, { b:B, h, dec, must:[0, Math.round(v)], cnt:() => 1, part:L.m > 1 && r ? { m:L.m, r, o:1 } : null }); txc(sp, "rc", xm, yb + u * (L.m > 1 ? .8 : .55), `steps of × ${tT(B, dec)} from 1`, u * .86, { cls:"ui", c:CP });
    const n = e.d === 1 ? Math.abs(e.n) : 0; if(e.d === 1 && n) hopsS(sp, "hp", F, yR, 0, e.n, 1, { lab:e.n < 0 ? `÷ ${tT(B, dec)}` : `× ${tT(B, dec)}` }); else if(L.j) hopsS(sp, "sp", F, yR, 0, L.j, 1, { by:1 / L.m, lab:r ? `${L.j < 0 ? "÷" : "×"} ${tT(r, dec)}` : "", c:CG }); sp.push(hdlS("m", [F.X(v), yR], COL.live, u * .52));
  }

  /* ---------------- tab 3: one picture, two sentences ---------------- */
  const tokW = (v, dec, fs) => txW(tT(v, dec), fs);
  /* from 1, so many steps of × b, to n. cov: which one is covered */
  function jumpS(sp, key, b, y, V, o){
    o = o || {}; const u = G.u, [B, E, N] = V, dec = o.dec, op = o.o == null ? 1 : o.o, fs = u * 1.5, bh = u * 2.5, w1 = u * 2.6, nT = o.cov === "n" ? "?" : tT(N, dec), w2 = Math.max(u * 2.6, txW(nT, fs) + u * 1.2), sp0 = Math.min(b.w - u * 1.5, u * 30), xa = b.x + b.w / 2 - sp0 / 2 + w1 / 2, xb = b.x + b.w / 2 + sp0 / 2 - w2 / 2, Y = y + bh / 2;
    const bk = !isL(E) && E.n < 0 && !o.ce && o.cov !== "e"; sp.push(rawS(key + "b", `${rect(xa - w1 / 2, y, w1, bh, u * .5, "#fff", COL.soft, 2)}${rect(xb - w2 / 2, y, w2, bh, u * .5, "#eff6ff", CN, 2.4)}`, { z:1, o:op })); txc(sp, key + "1", xa, Y, "1", fs, { c:COL.line, o:op }); txc(sp, key + "n", xb, Y, nT, fs, { c:o.cov === "n" ? CA : CN, o:op });
    sp.push(linS(key + "a", [xa + w1 / 2 + u * .3, Y], [xb - w2 / 2 - u * .3, Y], CP, { sw:Math.max(3, u * .2), z:1, o:op }));
    const one = !isL(E) && Math.abs(qv(E)) === 1 || !isL(E) && E.n === 1, ce = o.cov === "e" || o.ce, cb = o.cov === "b" || o.cb, eT = ce ? "[e]?[/]" : `[o]${tT(E)}[/]`, lab = `${eT} ${ce ? "steps" : !isL(E) && E.d > 1 ? "of a step" : one ? "step" : "steps"} of × ${cb ? "[e]?[/]" : `[p]${tT(B, dec)}[/]`}`, room = xb - w2 / 2 - xa - w1 / 2 - u, f = fitF(lab, room, u * 1.25); txc(sp, key + "l", (xa + w1 / 2 + xb - w2 / 2) / 2, Y - u * 1.15, lab, f, { c:COL.line, o:op }); if(bk) txc(sp, key + "l2", (xa + w1 / 2 + xb - w2 / 2) / 2, Y + u * 1.05, "back, because it is negative", fitF("back, because it is negative", room, u * .86, "ui"), { cls:"ui", c:COL.muted, o:op });
  }
  function frmS(sp, key, x, y, w, h, cap1, o){ const u = G.u; sp.push(rawS(key, rect(x, y, w, h, u * .6, "#fff", o.on ? CA : "#dbe3ee", o.on ? 2.4 : 1.8), { z:1, o:o.o })); txc(sp, key + "c", x + w / 2, y + u * .95, cap1, u * .88, { cls:"ui", c:COL.muted, o:o.o }); }
  /* one frame has its sentence; its three numbers move across to the other as they are found */
  function pairS(sp, key, b, y0, V, from, m, o){
    const u = G.u, dec = o.dec, op = o.o == null ? 1 : o.o, side = b.w > u * 25, g = u * .9, w = side ? (b.w - g) / 2 : b.w, ft = o.foot || 0, h = Math.min(u * (side ? 6.2 : 5.6), side ? b.y + b.h - y0 - ft : (b.y + b.h - y0 - g - ft) / 2), Fp = [b.x, y0], Fl = side ? [b.x + w + g, y0] : [b.x, y0 + h + g], c = p => [p[0] + w / 2, p[1] + h * .66], [B, E, N] = V, hide = o.cov;
    const LP = pwP(B, hide === "e" ? null : E, hide === "n" ? null : N, dec), LL = lgP(B, hide === "e" ? null : E, hide === "n" ? null : N, dec); if(hide === "b") [LP, LL].forEach(L => { L.find(p => p.k === "b").h = "?"; }); if(hide) [LP, LL].forEach(L => { L.find(p => p.k === hide).c = CA; });
    const fs = Math.min(u * 2.3, u * 2.3 * (w - u * 1.6) / Math.max(rowP(LP, u * 2.3).w, rowP(LL, u * 2.3).w), h * .37), pf = from === "pow";
    frmS(sp, key + "fp", Fp[0], Fp[1], w, h, "index form", { o:op, on:o.on && !pf }); frmS(sp, key + "fl", Fl[0], Fl[1], w, h, "logarithmic form", { o:op, on:o.on && pf });
    const cp = c(Fp), cl = c(Fl), A = pf ? [LP, cp] : [LL, cl], Z = pf ? [LL, cl] : [LP, cp], at = sentS(sp, key + "A", A[1][0], A[1][1], fs, A[0], { o:op }), mv = { b:m.b, e:m.e, n:m.n, "(":m.b, ")":m.b, "=":Math.max(m.b, m.e, m.n) > 0 ? 1 : .55, log:1 };
    /* the empty places, and then the numbers as they arrive */
    const RZ = rowP(Z[0], fs), x0 = Z[1][0] - RZ.w / 2; RZ.forEach(p => { const s = mv[p.k]; if("ben".includes(p.k) && s < 1){ const ww = Math.max(p.w, p.fs * .7) + p.fs * .16, hh = p.fs * 1.12; sp.push(rawS(key + "s" + p.k, rect(x0 + p.x - ww / 2, Z[1][1] + p.dy - hh * .5, ww, hh, p.fs * .2, "#f8fafc", p.c, 1.8, ' stroke-dasharray="4 4"'), { z:1, o:op * (1 - seg(s, .6, 1)) })); } });
    Z[0].forEach(p => { const s = mv[p.k], f0 = at[p.k]; if(s <= 0) return; sentS(sp, key + "Z", Z[1][0], Z[1][1], fs, Z[0], { show:kk => kk === p.k ? ("()=".includes(kk) || kk === "log" ? s : 1) : 0, from:f0 && "ben".includes(p.k) && s < 1 ? { [p.k]:f0 } : null, t:s, o:op }); });
    return { y:side ? y0 + h : y0 + 2 * h + g, h, w };
  }
  function scSay(sp, k){
    const L = liveAt(k), q = S.q, R = S.R, u = G.u, b = roomK(k), fig = k === 0, side = b.w > u * 25, yJ = b.y + (fig ? u * 1.4 : Math.min(u * 1.5, Math.max(u * 1.1, (b.h - u * (side ? 11 : 15)) * .4)) + clamp((b.h - u * (side ? 14 : 18) - (q.kind === "sol" && !side ? u * 3 : 0)) * .36, 0, u * 6)), y0 = yJ + u * 4.6;
    if(L){ const V = [toQ(L.b), Q(L.e), powQ(toQ(L.b), L.e)], dec = decOf(V[0]), cov = L.un ? null : L.cov; jumpS(sp, "j", b, yJ, V, { dec, cov }); pairS(sp, "p", b, y0, V, "pow", { b:1, e:1, n:1 }, { dec, cov }); return; }
    const { b:B, e:E, n:N, dec } = R;
    if(q.kind === "sol"){
      const un = q.un, V = [un === "b" ? "x" : B, E, un === "n" ? "x" : N], m = rv(k, "wr"), x = rv(k, "x"), V2 = x > .5 ? [B, E, N] : V; jumpS(sp, "j", b, yJ, V2, { dec }); if(fig) return; const P = pairS(sp, "p", b, y0, V, "log", { b:m, e:m, n:m }, { dec, on:isS(k, "wr") && !told("wr"), foot:u * 2.9 });
      if(x > 0){ const t = `~x~ = ${tT(un === "b" ? B : N, dec)}`, fs = u * 1.9, y = Math.min(P.y + u * 2, b.y + b.h - u * 1); txc(sp, "xr", b.x + b.w / 2, y, t, fs, { c:COL.ans, o:x, bg:"#fff" }); } return;
    }
    const nx = atS(k, "nx") && R.nx, op = nx ? (isS(k, "nx") ? 1 - seg(G.e, 0, .35) : 0) : 1, V = [B, E, N]; if(op > 0){ jumpS(sp, "j", b, yJ, V, { dec, o:op, cb:q.l !== "sweet" && !told("base"), ce:q.l !== "sweet" && !told("pow") }); if(fig) return; pairS(sp, "p", b, y0, V, q.from, { b:rv(k, "base"), e:rv(k, "pow"), n:rv(k, "wr") }, { dec, o:op, on:!told("wr") }); }
    if(nx){ const o2_ = isS(k, "nx") ? seg(G.e, .4, 1) : 1, V2 = R.nx, d2 = !isL(V2[0]) && decOf(V2[0]), m = rv(k, "nx"); jumpS(sp, "J", b, yJ, V2, { dec:d2, o:o2_, cb:!told("nx"), ce:!told("nx") }); pairS(sp, "P", b, y0, V2, q.from === "pow" ? "log" : "pow", { b:m, e:m, n:m }, { dec:d2, o:o2_, on:!told("nx") }); }
  }

  /* ---------------- tab 4: zoom in, twice ---------------- */
  /* the lines from a small part of one ruler to the whole of the next one */
  const zoomS = (sp, key, F1, y1, a, z, F2, y2, o, c) => sp.push(rawS(key, `<path d="M${f1(F1.X(a))} ${f1(y1)}L${f1(F2.x - G.u * .55)} ${f1(y2)}H${f1(F2.R + G.u * .55)}L${f1(F1.X(z))} ${f1(y1)}Z" fill="${c || "#fce7f3"}" opacity=".55"/><path d="M${f1(F1.X(a))} ${f1(y1)}L${f1(F2.x - G.u * .55)} ${f1(y2)}M${f1(F1.X(z))} ${f1(y1)}L${f1(F2.R + G.u * .55)} ${f1(y2)}" stroke="#db2777" stroke-width="1.6" stroke-dasharray="5 5" fill="none"/>`, { z:0, o }));
  /* where three rulers go, one under the other */
  function rows3(b, big, n){ const u = G.u, h = u * 1.9, foot = u * 1.6, y0 = b.y + big * 1.5, free = b.y + b.h - y0 - n * (h + foot), gap = clamp(free / (n + .4), u * .9, u * 3.6), top = y0 + Math.min(gap, u * 2.6) + Math.max(0, free - n * gap - u) * .35; return { h, y:i => top + i * (h + foot + gap) }; }
  function scMid(sp, k){
    const L = liveAt(k); if(L){ scClose(sp, k, L); return; }
    const q = S.q, R = S.R, u = G.u, b = roomK(k), { b:B, n:N, v, lo, hi, t0, t1, h0, h1, r2, dec } = R, inv = q.kind === "inv", fig = k === 0, big = Math.min(u * 2.1, b.w / 9.5), xm = b.x + b.w / 2, hund = IDX.hund != null, last = inv ? v : r2, W = inv ? 1 : hund ? 3 : 2, Y = rows3(b, big, W), h = Y.h, wR = Math.min(b.w - u * 3, u * 46), F1 = rulF(xm - wR / 2, xm + wR / 2, lo - 1.35, hi + 1.35);
    const y1 = inv ? clamp(b.y + b.h * .5, b.y + big * 1.5 + u * 4, b.y + b.h - u * 6) : Y.y(0), dn = atS(k, "calc"), cS = isS(k, "calc") ? seg(G.e, .3, .8) : dn ? 1 : 0, dbl = isS(k, "dbl");
    if(fig){ rulS(sp, "r1", F1, b.y + (b.h - h) / 2, { b:B, h, dec, must:[lo, hi] }); return; }
    /* the question at the top */
    if(inv){ const P = lgP(B, null, "n", dec); P.find(p => p.k === "e").h = vs(v); sentS(sp, "t", xm, b.y + big * .75, big, P); if(cS > 0) txc(sp, "ans", xm, Math.min(y1 + u * 8.4, b.y + b.h - u), `~n~ ≈ [b]${sfT(R.nv, 3)}[/]`, big * .9, { c:COL.line, o:cS }); }
    else { const mk = (key, num, val, o) => { const P = lgP(B, null, num, dec); P.find(p => p.k === "=").h = "\u2009≈\u2009"; const e = P.find(p => p.k === "e"); if(val != null) e.h = vs(val); else e.c = CA; sentS(sp, key, xm, b.y + big * .75, big, P, { o }); }; if(dbl) mk("t2", mulQ(N, B), told("dbl") ? r6(last + 1) : null, 1); else { if(cS < 1) mk("t", N, null, 1 - cS); if(cS > 0) mk("tv", N, last, cS); } }
    const bt = rv(k, "btw"), hf = rv(k, "half"), tn = rv(k, "tenth"), hn = rv(k, "hund"), up = v > lo + .5, z1 = pg(k, "tenth", 0, .8), z2 = pg(k, "hund", 0, .8), pin = !inv && (hund ? hn >= 1 : tn >= 1), exact = pin || dn;
    if(inv){ bandS(sp, "b0", F1, y1, h, up ? lerp(lo, lo + .5, hf) : lo, up ? hi : lerp(hi, lo + .5, hf), { o:.75 * bt * (1 - cS), z:2 }); tagS(sp, "pv", F1, y1 + h + u * 1.7, v, `${vs(v)} steps`, CP); if(cS > 0) pinS(sp, "pn", F1, y1, v, sfT(R.nv, 3), { c:CN, up:u * 1.1, o:cS }); }
    else if(bt > 0 && !dbl) bandS(sp, "b0", F1, y1, h, up ? lerp(lo, lo + .5, hf) : lo, up ? hi : lerp(hi, lo + .5, hf), { o:.75 * bt * (1 - .5 * z1), z:2 });
    rulS(sp, "r1", F1, y1, { b:B, h, dec, must:[lo, hi], cnt:() => 1, hot:x => isS(k, "btw") && told("btw") && (x === lo || x === hi) });
    if(IDX.half != null && atS(k, "half") && !dbl){ const o = Math.max(isS(k, "half") ? seg(G.e, .3, 1) : 1 - pg(k, "half") * 0, 0) * (1 - .999 * pg(k, IDX.tenth != null ? "tenth" : "calc", 0, .4)), x = F1.X(lo + .5); sp.push(rawS("hm", `<path d="M${f1(x)} ${f1(y1 - u * .25)}V${f1(y1 + h * .3)}" stroke="${CG}" stroke-width="2.6"/>`, { z:2, o })); txc(sp, "hc", x, y1 + h + u * .82, vs(lo + .5), u, { c:CP, o, z:3 }); if(hf > 0){ hopS(sp, "hh1", F1, y1, lo, lo + .5, { lab:`× √{${vs(B.n)}}`, c:CG, o:o * hf, hh:u * 1 }); hopS(sp, "hh2", F1, y1, lo + .5, hi, { lab:`× √{${vs(B.n)}}`, c:CG, o:o * hf, hh:u * 1 }); txc(sp, "hv", x, y1 + h * .62, `≈${sfT(R.half, 3)}`, fitF(`≈${sfT(R.half, 3)}`, Math.min(F1.s * .42, F1.s - (txW(tT(powQ(B, lo), dec), u * .98) + txW(tT(powQ(B, hi), dec), u * .98)) * .5 - u * .5), u * .92), { c:CG, o:o * hf, z:3 }); } }
    if(inv) return;
    if(z1 > 0 && !dbl){
      const F2 = rulF(xm - wR / 2, xm + wR / 2, lo, hi), y2 = lerp(y1, Y.y(1), ease(z1)); zoomS(sp, "z1", F1, y1 + h + u * 1.5, lo, hi, F2, y2, z1 * .9); if(tn > 0) bandS(sp, "b1", F2, y2, h, t0, t1, { o:.75 * tn, z:2 }); rulS(sp, "r2", F2, y2, { b:B, h, dec, lev:1, must:[t0, t1], cnt:() => 1, o:seg(z1, .4, 1), fs:u * .9 });
      if(z2 > 0){ const F3 = rulF(xm - wR / 2, xm + wR / 2, t0, t1), y3 = lerp(y2, Y.y(2), ease(z2)); zoomS(sp, "z2", F2, y2 + h + u * 1.4, t0, t1, F3, y3, z2 * .9); rulS(sp, "r3", F3, y3, { b:B, h, dec, lev:2, must:[h0, h1], cnt:() => 1, o:seg(z2, .4, 1), fs:u * .9 }); if(hn > 0) pinT(sp, "p3", F3, y3, h, v, hn); }
      else if(tn >= 1 && !hund) pinT(sp, "p2", F2, y2, h, v, 1);
    }
    if(dbl){ const n2 = v + 1; pinT(sp, "q1", F1, y1, h, v, 1); if(told("dbl")){ const t = rv(k, "dbl"); hopS(sp, "qh", F1, y1, v, n2, { t, hh:Math.max(u * .7, Math.min(clamp(F1.s * .42, u * .85, u * 2.4), y1 - b.y - big * 1.35 - u * 1.4)), lab:`× ${tT(B, dec)}`, c:CP }); pinT(sp, "q2", F1, y1, h, n2, seg(t, .7, 1)); } }
  }
  /* a tag under the ruler: a number of steps */
  function tagS(sp, key, F, y, v, words, c){ const u = G.u, fs = u * 1.08, w = txW(words, fs) + fs, x = F.X(v), H = fs * 1.5; sp.push(rawS(key, `<path d="M${f1(x - u * .35)} ${f1(y + u * .5)}L${f1(x)} ${f1(y)}L${f1(x + u * .35)} ${f1(y + u * .5)}Z" fill="${c}"/>${rect(x - w / 2, y + u * .48, w, H, H * .3, c)}`, { z:3 })); txc(sp, key + "t", x, y + u * .48 + H / 2, words, fs, { c:"#fff", z:4 }); }
  /* exactly where a number is: a pink line across the ruler */
  const pinT = (sp, key, F, y, h, v, o) => { if(v < F.v0 || v > F.v1) return; const u = G.u, x = F.X(v); sp.push(rawS(key, `<path d="M${f1(x)} ${f1(y - u * .55)}V${f1(y + h * .28)}" stroke="${CA}" stroke-width="3" stroke-linecap="round"/><circle cx="${f1(x)}" cy="${f1(y - u * .55)}" r="${f1(u * .3)}" fill="${CA}"/>`, { z:3, o })); };
  /* Explore on tab 4: one ruler for each digit */
  function scClose(sp, k, L){
    const u = G.u, b = roomK(k), B = toQ(L.b), dec = decOf(B), N = L.n, vt = Math.log(N) / Math.log(qv(B)), big = Math.min(u * 2, b.w / 10), xm = b.x + b.w / 2, Y = rows3(b, big, 3), h = Y.h, wR = Math.min(b.w - u * 3, u * 46), v = L.v, w = Math.floor(v + 1e-9), t = r6(Math.floor(v * 10 + 1e-7) / 10), P = lgP(B, null, toQ(String(N)), dec); P.find(p => p.k === "=").h = "\u2009≈\u2009"; const pe = P.find(p => p.k === "e"); pe.h = closeOK(L) ? vs(v) : "?"; pe.c = closeOK(L) ? COL.ans : CA; sentS(sp, "t", xm, b.y + big * .75, big, P);
    const F = [rulF(xm - wR / 2, xm + wR / 2, vt < 0 ? Math.floor(vt) - 1.3 : -.4, vt < 0 ? 1.3 : Math.max(4, Math.ceil(vt) + 1) + .4), rulF(xm - wR / 2, xm + wR / 2, w, w + 1), rulF(xm - wR / 2, xm + wR / 2, t, r6(t + .1))], ys = [0, 1, 2].map(i => Y.y(i));
    zoomS(sp, "z1", F[0], ys[0] + h + u * 1.4, w, w + 1, F[1], ys[1], .8, "#ede9fe"); zoomS(sp, "z2", F[1], ys[1] + h + u * 1.4, t, r6(t + .1), F[2], ys[2], .8, "#ede9fe");
    [0, 1, 2].forEach(i => { rulS(sp, "r" + i, F[i], ys[i], { b:B, h, dec, lev:i, cnt:() => 1, fs:u * .9 }); if(i === 0) pinT(sp, "tg" + i, F[i], ys[i], h, vt, 1); sp.push(hdlS("d" + i, [F[i].X([w, t, r6(v)][i]), ys[i]], COL.live, u * .5)); }); G.rf = { F };
  }

  /* ---------------- tab 5: the two graphs ---------------- */
  /* a table on its side: two rows. rows = [[head, words …]], on: a column to pick out */
  function stripS(sp, key, x, y, w, rh, rows, o){
    const u = G.u, n = rows[0].length - 1, lab = Math.min(w * .24, u * 7), cw = (w - lab) / n, op = o.o == null ? 1 : o.o; let h = `${rect(x, y, w, rh * 2, u * .4, "#fff", "#dbe3ee", 1.6)}<path d="M${f1(x)} ${f1(y + rh)}h${f1(w)}M${f1(x + lab)} ${f1(y)}v${f1(rh * 2)}" stroke="#dbe3ee" stroke-width="1.6"/>`; sp.push(rawS(key, h, { z:1, o:op }));
    rows.forEach((r, i) => r.forEach((t, j) => { if(t == null) return; const X = j ? x + lab + cw * (j - .5) : x + lab / 2, c = j ? o.c[i] : COL.line, f = fitF(t, (j ? cw : lab) - u * .4, u * .98); if(t === "?") txc(sp, `${key}${i}_${j}`, X, y + rh * (i + .5), "?", u, { c:CA, cls:"ui", o:op }); else txc(sp, `${key}${i}_${j}`, X, y + rh * (i + .5), t, f, { c, o:op * (o.show ? o.show(i, j) : 1) }); }));
  }
  const nameG = (sp, key, F, t, p, off, c, o, drop) => { const u = G.u, fs = u * 1.1, w = txW(t, fs), P = F.P(p), al = [[1, 1], [1, 1.9], [-1, 1], [-1, 1.9], [0, 1.9], [1, -1], [1, -1.9], [-1, -1], [-1, -1.9], [0, -1.9], [1, 0], [-1, 0]].map(d => ({ x:clamp(P[0] + d[0] * (w / 2 + u * .75), F.x + w / 2 + 6, F.R - w / 2 - u * 1.2), y:clamp(P[1] + d[1] * u * .8 + fs * .34, F.y + fs * 1.1, F.B - 6), pen:d[0] === off[0] && Math.sign(d[1]) === off[1] ? Math.abs(d[1]) > 1.5 ? 1 : 0 : 4 })).sort((a, b) => a.pen - b.pen); sp.push(txS(key, al[0].x, al[0].y, t, { fs, c, o, z:4, pri:6, drop, alts:al.slice(1) })); };
  const aT = a => typeof a === "number" ? isInt(a) ? vs(a) : vs(a, 1) : tT(a), eqX = a => `~y~ = ${typeof a !== "number" && a.d !== 1 ? `(${sT(a)})` : aT(a)}^{~x~}`, eqL = a => `~y~ = log_{${typeof a === "number" ? aT(a) : sT(a)}}\u2009~x~`;
  /* y = x beside the top end of the mirror line, on the side where there is room */
  function mirN(sp, F, m1, o){ const u = G.u, fs = u * .95, w = txW("~y~ = ~x~", fs), x = F.X(m1 - .5), y = F.Y(m1 - .5), r = x + u * .9 + w < F.R - 4; txc(sp, "mirt", r ? x + u * .9 + w / 2 : x - u * .9 - w / 2, y + (r ? u * .4 : -u * .1), "~y~ = ~x~", fs, { c:COL.muted, o, halo:true }); }
  /* a good place for each name: on the graph, a little in from the edge of the plane */
  function endsG(F, a){ const la = Math.log(a), up = la > 0, yT = F.y1 - (F.y1 - F.y0) * .1, xs = Math.log(yT) / la, pE = [clamp(xs, F.x0 + .8, F.x1 - 2), 0]; pE[1] = Math.exp(la * pE[0]); const xL = F.x1 - (F.x1 - F.x0) * .1; return { e:pE, l:[xL, Math.log(xL) / la], up }; }
  function scSwap(sp, k){
    const L = liveAt(k); if(L){ scTwo(sp, k, L); return; }
    const q = S.q, R = S.R, u = G.u, b = roomK(k), { a, av, P, W } = R, fig = k === 0, rh = clamp(b.h * .06, u * 1.2, u * 1.6), tabs = fig ? 0 : 1 - pg(k, "cmp") , H = fig ? 0 : (rh * 4 + u * .9) * (tabs * .999 + .001), F = planeF({ x:b.x, y:b.y + H, w:b.w, h:b.h - H }, W);
    const dn = av < 1, tb = rv(k, "tab") || (atS(k, "draw") ? 1 : 0), d = pg(k, "draw"), pt = pg(k, "pts"), fo = pg(k, "fold"), mi = rv(k, "mir") || (atS(k, "fold") ? 1 : 0), jT = dn ? P.findIndex(p => p.x.n === 2) : P.findIndex(p => p.x.n === -1);
    planeS(sp, F, { chips:true }); if(fig){ expS(sp, "e", F, av, { c:CG }); nameG(sp, "ne", F, eqX(a), endsG(F, av).e, [1, av > 1 ? 1 : -1], CG, 1); return; }
    if(tabs > .02){
      stripS(sp, "ta", b.x, b.y, b.w, rh, [["~x~", ...P.map(p => tT(p.x))], [eqX(a), ...P.map((p, j) => j === jT && tb <= 0 ? "?" : tT(p.y))]], { c:[CP, CN], o:tabs });
      const s2 = isS(k, "swap") ? (told("swap") ? 1 : 0) : atS(k, "pts") ? 1 : 0; if(atS(k, "swap")) stripS(sp, "tb", b.x, b.y + rh * 2 + u * .45, b.w, rh, [["~x~", ...P.map((p, j) => atS(k, "pts") ? tT(p.y) : null)], [eqL(a), ...P.map(p => atS(k, "pts") ? tT(p.x) : null)]], { c:[CN, CP], o:tabs * (isS(k, "swap") ? seg(G.e, .3, 1) : 1), show:(i, j) => j ? isS(k, "pts") ? seg(G.e, .15 + .1 * j, .35 + .1 * j) : 1 : 1 }); void s2;
    }
    if(mi > 0){ const m0 = Math.max(F.x0, F.y0), m1 = Math.min(F.x1, F.y1); sp.push(lnS("mir", F.P([m0, m0]), F.P([m1, m1]), COL.soft, { sw:2.4, dash:"8 7", o:mi, z:1 })); mirN(sp, F, m1, mi); }
    if(isS(k, "dom") && told("dom")){ const x0 = F.x, x1 = F.X(0); sp.push(rawS("no", `<rect x="${f1(x0)}" y="${f1(F.y)}" width="${f1(x1 - x0)}" height="${f1(F.h)}" fill="#fce7f3"/>`, { z:0, o:rv(k, "dom") * .7 })); }
    if(d > 0) expS(sp, "e", F, av, { c:CG, d, o:isS(k, "dom") || isS(k, "asy") ? .45 : 1 }); const E = endsG(F, av); if(d >= 1) nameG(sp, "ne", F, eqX(a), E.e, [1, av > 1 ? 1 : -1], CG, 1);
    if(fo > 0){ expS(sp, "l", F, av, { fold:ease(fo), c:CU, o:1, go:fo >= 1 }); if(fo >= 1) nameG(sp, "nl", F, eqL(a), E.l, [-1, av > 1 ? 1 : -1], CU, 1); }
    /* the points, and where each one goes */
    const inW = p => p[0] >= F.x0 && p[0] <= F.x1 && p[1] >= F.y0 && p[1] <= F.y1, pO = !atS(k, "cmp") ? 1 : 1 - pg(k, "cmp") * .999, p0 = P.map(p => [qv(p.x), qv(p.y)]); p0.forEach((p, j) => { if(!inW(p)) return; const o = (j === jT && tb <= 0 ? 0 : 1) * pO; if(o > 0) sp.push(dotS("pa" + j, F.P(p), CG, u * .32, { z:3, o })); if(atS(k, "pts")){ const z = [p[1], p[0]], t = isS(k, "pts") ? ease(seg(G.e, .05 + .1 * j, .35 + .1 * j)) : 1, m = lerp2(p, z, t); if(!inW(z)) return; if(t > 0){ if(dist(p, z) > .1) sp.push(lnS("pl" + j, F.P(p), F.P(m), COL.soft, { sw:1.8, dash:"4 5", o:pO * .9 * (atS(k, "fold") ? 1 - pg(k, "fold") : 1), z:1, fi:[0, .01] })); sp.push(dotS("pb" + j, F.P(m), CU, u * .32, { z:3, o:pO, fi:[0, .01] })); } } });
    if(isS(k, "swap")){ const s = farP(R), a0 = [qv(s.x), qv(s.y)]; if(inW(a0)) ptS(sp, "sa", F, a0, { h:`(${tT(s.x)}, ${tT(s.y)})`, c:CG, off:[dn ? 1 : -1, -1] }); if(told("swap") && inW([a0[1], a0[0]])) ptS(sp, "sb", F, [a0[1], a0[0]], { h:`(${tT(s.y)}, ${tT(s.x)})`, c:CU, off:[-1, 1], o:rv(k, "swap") }); }
    if(isS(k, "asy") && told("asy")) sp.push(lnS("ay", [F.X(0), F.y + 6], [F.X(0), F.B - 6], CA, { sw:4, dash:"9 7", o:rv(k, "asy"), z:2 }));
    if(isS(k, "one") && told("one")){ expS(sp, "o1", F, 1, { c:CA, sw:Math.max(3, u * .2) }); nameG(sp, "no1", F, "~y~ = 1^{~x~}", [F.x1 - 1.5, 1], [-1, -1], CA, 1); }
  }
  /* a graph and one of its points; the base is not known yet */
  function scPt(sp, k){
    const L = liveAt(k); if(L){ scTwo(sp, k, L); return; }
    const R = S.R, u = G.u, b = roomK(k), { a, av, pt } = R, p = [qv(pt[0]), qv(pt[1])], W = { x0:-1.4, x1:Math.max(9.4, p[0] + 1.4), y0:Math.min(-2.6, p[1] - 1.4), y1:Math.max(3.6, p[1] + 1.6) }, F = planeF(b, W), d = pg(k, "draw"), fig = k === 0; planeS(sp, F, {});
    if(d > 0) expS(sp, "l", F, av, { fold:1, c:CU, d, o:1 }); if(d >= 1) nameG(sp, "nl", F, eqL(a), endsG(F, av).l, [-1, av > 1 ? 1 : -1], CU, 1);
    if(isS(k, "thru") && told("thru")) [1.5, 2, 3, 6, .5].filter(z => Math.abs(z - av) > .01).forEach((z, i) => expS(sp, "f" + i, F, z, { fold:1, c:CU, sw:Math.max(2, u * .13), o:.45, go:false }));
    if(atS(k, "thru") && told("thru")) ptS(sp, "one", F, [1, 0], { h:"(1, 0)", c:COL.ans, off:[1, 1] });
    if(isS(k, "bse") && told("bse")){ sp.push(lnS("h1", [F.x + 4, F.Y(1)], [F.R - 4, F.Y(1)], COL.soft, { sw:2, dash:"7 6", z:1 })); ptS(sp, "ba", F, [av, 1], { h:`(${tT(a)}, 1)`, c:CA, off:[1, -1] }); }
    ptS(sp, "pt", F, p, { h:`(${tT(pt[0])}, ${tT(pt[1])})`, c:CA, off:[p[1] < 0 ? 1 : -1, p[1] < 0 ? 1 : -1], o:isS(k, "bse") && told("bse") ? .35 : 1 }); void fig;
  }
  /* Explore on tab 5: drag (1, a) to change the base, and drag a point along one graph to see its partner */
  const yN = y => isInt(y) ? vs(y) : sfT(y, 2);
  function scTwo(sp, k, L){
    const u = G.u, b = roomK(k), F = planeF(b, S.R.W || { x0:-3.6, x1:9.6, y0:-3.6, y1:9.6 }), a = L.a, one = Math.abs(a - 1) < .05, E = one ? null : endsG(F, a), y = Math.pow(a, L.x); planeS(sp, F, {}); G.rf = { F };
    const m0 = Math.max(F.x0, F.y0), m1 = Math.min(F.x1, F.y1); sp.push(lnS("mir", F.P([m0, m0]), F.P([m1, m1]), COL.soft, { sw:2.2, dash:"8 7", z:1 })); mirN(sp, F, m1, 1); expS(sp, "e", F, a, { c:CG }); expS(sp, "l", F, a, { fold:1, c:one ? CA : CU, dash:one ? "8 7" : null });
    if(!one){ nameG(sp, "ne", F, eqX(a), E.e, [1, a > 1 ? 1 : -1], CG, 1, true); nameG(sp, "nl", F, eqL(a), E.l, [-1, a > 1 ? 1 : -1], CU, 1, true); } else { nameG(sp, "ne", F, "~y~ = 1^{~x~}", [F.x1 - 2.5, 1], [-1, -1], CG, 1); nameG(sp, "nl", F, "not a function", [1, F.y1 - 1], [1, 1], CA, 1); }
    if(!one && Math.abs(L.x - 1) > .01){ const p = [L.x, y]; if(y <= F.y1){ sp.push(lnS("pl", F.P(p), F.P([y, L.x]), COL.soft, { sw:1.8, dash:"4 5", z:1 })); ptS(sp, "pm", F, [y, L.x], { h:`(${yN(y)}, ${vs(L.x, 1)})`, c:CU, off:[1, 1], r:u * .36 }); sp.push(hdlS("x", F.P(p), CG, u * .46)); const T = `(${vs(L.x, 1)}, ${yN(y)})`; sp.push(txS("px", F.X(p[0]) - u * 2.6, F.Y(p[1]) - u * .5, T, { fs:u * 1.02, c:CG, pri:6, alts:[[2.8, -.5], [-2.8, 1.3], [2.8, 1.3], [0, -1.4]].map(d => ({ x:F.X(p[0]) + d[0] * u, y:F.Y(p[1]) + d[1] * u, pen:1 })), z:4 })); } }
    ptS(sp, "am", F, [a, 1], { h:"", c:CU, r:u * .36 }); sp.push(hdlS("a", F.P([1, a]), CU, u * .52));
  }


  /* =====================================================================
     EXPLORE
     ===================================================================== */
  function needLive(){ if(S.live && S.live.key === qKey) return S.live; S.live = Object.assign({ key:qKey, T:null }, firstLive()); return S.live; }
  const BS2 = ["2", "3", "4", "5", "8", "9", "10", "1/2", "1/3"], BS4 = [2, 3, 5, 10], zMax = R => R.v1;
  function firstLive(){
    const q = S.q, R = S.R, t = q.tab;
    if(t === 1) return { m:"r", v:R.it[q.h] ? R.it[q.h].lg : 1, z:R.v1 };
    if(t === 2){ const b = BS2.includes(String(q.b)) ? String(q.b) : "2", part = q.kind === "part" && rootQ(toQ(b), R.e.d) && R.e.d <= 3; return { b, m:part ? R.e.d : 1, j:part ? R.e.n : q.kind === "none" ? 0 : b === String(q.b) && Math.abs(R.v) <= 8 ? Math.round(R.v) : 1 }; }
    if(t === 3){ const ok = !isL(R.b) && !isL(R.e) && R.e.d === 1 && BS2.includes(String(q.b)); return { b:ok ? String(q.b) : "2", e:ok ? clamp(R.e.n, -4, 6) : 3, cov:"e", un:0 }; }
    if(t === 4){ const b = BS4.includes(qv(R.b)) ? qv(R.b) : 2, n = q.n != null && b === qv(R.b) ? R.nv : 10, v = 0; return { b, n, v }; }
    return { a:clamp(r6(Math.round(R.av * 10) / 10), .2, 6), x:R.av > 1 ? 2 : -2 };
  }
  const liveB = L => toQ(L.b), closeOK = L => Math.abs(L.v - Math.round(Math.log(L.n) / Math.log(L.b) * 100) / 100) < .0049;

  /* ---------------- challenges ---------------- */
  const chalH = L => L.T ? `<div class="chal${hitT(L) ? " done" : ""}">${hitT(L) ? "Done ✓" : L.T.h}</div>` : "", chalB = L => L.T ? chip("chal", 1, hitT(L) ? "Another one" : "Skip this one", hitT(L) ? " go" : "") + chip("chal", 0, "Stop") : chip("chal", 1, "Give me a challenge");
  function hitT(L){
    const T = L.T; if(!T) return false; const t = S.q.tab;
    if(t === 1) return L.m === "r" && Math.abs(L.v - T.v) < .051; if(t === 2) return Math.abs(L.j / L.m - T.v) < 1e-9 && (!T.b || T.b === L.b) && (!T.n || sameQ(T.n, L.j % L.m ? powQ(rootQ(liveB(L), L.m) || Q1, L.j) : powQ(liveB(L), L.j / L.m)));
    if(t === 3) return L.e === T.e && sameQ(powQ(liveB(L), L.e), T.n); if(t === 4) return closeOK(L) && L.n === T.n && L.b === T.b; return Math.abs(L.a - T.a) < .049;
  }
  function newT(L){
    const t = S.q.tab, was = L.T ? L.T.h : "", R = S.R;
    for(let i = 0; i < 90; i++){ let T = null;
      if(t === 1){ const r = Math.random(), z = pick(R.it.filter(z => z.e)) || R.it[0]; if(r < .5){ const n = pick([1, 2, 3]), v = r6(z.lg + n); if(v > R.v1) continue; T = { v, h:`Put the mark ${vs(Math.pow(10, n))} times as far up as ${theN(z)}: ${n} ${n === 1 ? "step" : "steps"} past it.` }; if(n > 1 && Math.random() < .6) T.h = `Find something ${vs(Math.pow(10, n))} times ${theN(z)}.`; } else { const v = rnd(Math.max(-2, R.v0), R.v1 * 2) / 2; if(v > R.v1 || Math.abs(v) < .1) continue; T = { v, h:isInt(v) ? `Find the number whose logarithm is ${vs(v)}.` : `Put the mark where the logarithm is ${vs(v)}.` }; } }
      else if(t === 2){ const r = Math.random(), b = pick(["2", "3", "4", "5", "10"]), v = pick([-3, -2, 2, 3, 4, -1, 0]); if(r < .35){ const n = powQ(toQ(b), v); T = { v, b, n, h:`Show ${LG(toQ(b), n, { dec:b === "10" })}.` }; } else if(r < .6) T = { v:pick([-2, -3, -4, 0]), h:"" }, T.h = T.v ? `Make a logarithm that equals ${vs(T.v)}.` : "Make a logarithm that equals 0."; else if(r < .85){ const [B, m, j] = pick([["9", 2, 1], ["4", 2, 3], ["8", 3, 2], ["8", 3, 1], ["4", 2, 1]]), n = powQ(rootQ(toQ(B), m), j); T = { v:j / m, b:B, n, h:`Show ${LG(toQ(B), n)}. You will need parts of a step.` }; } else { const v2 = pick([2, 3]); T = { v:-v2, b:"1/2", n:Q(Math.pow(2, v2)), h:`Show ${LG(Q(1, 2), Q(Math.pow(2, v2)))}.` }; } }
      else if(t === 3){ const b = pick(["2", "3", "4", "5", "10", "1/2"]), e = pick([2, 3, -1, -2, 4]), n = powQ(toQ(b), e); if(qv(n) > 1000) continue; T = { e, n, h:`Make a true sentence where the logarithm is ${vs(e)} and the number is ${tH(n, b === "10")}.` }; }
      else if(t === 4){ const b = pick(BS4), n = b === 10 ? pick([5, 20, 40, 250, 600, 2]) : pick([5, 6, 7, 12, 20, 30, 40, 100]), v = Math.log(n) / Math.log(b); if(isInt(r6(v)) || v > 6) continue; T = { b, n, h:`Find ${LG(Q(b), Q(n))} to 2 decimal places.` }; }
      else { const [a, p] = pick([[3, "(9, 2)"], [2, "(8, 3)"], [.5, "(4, −2)"], [5, "(5, 1)"], [.5, "(0.5, 1)"], [4, "(4, 1)"], [3, "(3, 1)"]]); T = { a, h:`Make ${EQ0(`${Y_} = <span class="lg">log</span><sub>${LV("a")}</sub>\u2009${X_}`)} go through ${p}.` }; }
      if(!T || T.h === was) continue; const o = L.T; L.T = T; if(t === 4){ if(T.b === L.b && T.n === L.n && closeOK(L)){ L.T = o; continue; } L.b = T.b; L.n = T.n; L.v = 0; return T; } const h = hitT(L); L.T = o; if(!h) return T; } return null;
  }

  /* ---------------- the cards ---------------- */
  function topN(h, n){ const m = n || 0; return `<div class="bigN sm"${m > 20 ? ` style="font-size:${(1.3 * 20 / m).toFixed(2)}em"` : ""}>${h}</div>`; }
  const pick1 = (act, L, cur) => `<div class="ovBtns bsB">${L.map(([v, h]) => tog(act, v === cur, `<span>${h}</span>`).replace(`data-act="${act}"`, `data-act="${act}" data-v="${v}"`)).join("")}</div>`;
  const liveCard = () => frE(liveCard0());
  function liveCard0(){
    const L = needLive(), t = S.q.tab, R = S.R;
    if(t === 1){
      const N = Math.pow(10, L.v), ord = L.m === "o", top = Math.pow(10, L.z) * (R.max / Math.pow(10, R.v1)), on = R.it.filter(z => z.v <= top * 1.0001), heap = on.filter(z => z.v / top < .03).length, gone = R.it.length - on.length, near = R.it.map(z => [z, L.v - z.lg]).sort((a, b) => Math.abs(a[1]) - Math.abs(b[1]))[0], NT = isInt(r6(L.v)) ? tH(powQ(T10, Math.round(L.v)), true) : (N >= 1e6 ? bigW(+N.toPrecision(2)) : sfT(N, 2));
      return `${pick1("m", [["o", "Ordinary line"], ["r", "× 10 ruler"]], L.m)}${ord ? `${stepr("z", "Ends at", `<span class="nw"${top >= 1e6 ? ' style="font-size:.8em"' : ""}>${valW({ v:top, q:toQ(r6(top)) })}</span>`, L.z <= Math.max(1, R.v0 + 2), L.z >= R.v1)}${vsay(`${heap > 1 ? `${cap(W10(heap))} of them are in a heap at 0.` : "Now the small ones are apart."}${gone ? ` ${cap(W10(gone))} ${gone === 1 ? "is" : "are"} off the end.` : ""}`, "ask")}` : `${topN(EQ0(`${LG0(T10, isInt(r6(L.v)) ? powQ(T10, Math.round(L.v)) : null, { dec:true, c:1 }).replace("?", NT)} ${isInt(r6(L.v)) ? "=" : "≈"} <b class="cStep">${vs(L.v, 1)}</b>`), NT.length + 14)}${vsay(Math.abs(near[1]) < .06 ? `About the same as ${theN(near[0])}.` : near[1] > 0 ? `About ${bigT(Math.pow(10, near[1]))} times ${theN(near[0])}.` : `${TheN(near[0])} is about ${bigT(Math.pow(10, -near[1]))} times that.`, "ask")}`}${chalH(L)}<div class="ovBtns">${chalB(L)}</div>`;
    }
    if(t === 2){ const B = liveB(L), v = Q(L.j, L.m), r = L.m > 1 ? rootQ(B, L.m) : B; return `${pick1("b", BS2.map(b => [b, tH(toQ(b))]), L.b)}${stepr("j", L.m === 1 ? "Steps" : `${L.m === 2 ? "Halves" : "Thirds"} of a step`, L.m === 1 ? vs(L.j) : tH(v), L.j <= -6 * L.m, L.j >= 8 * L.m)}${pick1("p", [["1", "whole"], ["2", "halves"], ["3", "thirds"]], String(L.m))}${vsay(r ? L.m === 1 ? `Each step forward is × ${tH(B)}. Each step back is ÷ ${tH(B)}.` : `Each small step is × ${tH(r)}, because ${Array(L.m).fill(tH(r)).join(" × ")} = ${tH(B)}.` : `Each small step is × ${L.m === 2 ? "" : "<sup>3</sup>"}${RAD(tH(B))}, and that isn’t a whole number.`, "ask")}${chalH(L)}<div class="ovBtns">${chalB(L)}</div>`; }
    if(t === 3){ const B = liveB(L), e = Q(L.e), n = powQ(B, L.e), dec = decOf(B), c = L.cov, ask = { e:`Find the power: a <b>logarithm</b>.<br>${LG(B, n, { dec })}`, n:`Find the number: a <b>power</b>.<br>${PW(B, e)}`, b:`Find the base: ${L.e === 2 ? "a <b>square root</b>" : L.e === 3 ? "a <b>cube root</b>" : "work out what each step is"}.<br>${EQ0(`<b class="cUnk">?</b><sup>${vs(L.e)}</sup> = ${tH(n, dec)}`)}` }[c]; return `${pick1("b", ["2", "3", "4", "5", "10", "1/2"].map(b => [b, tH(toQ(b))]), L.b)}${stepr("e", "Steps", c === "e" && !L.un ? "?" : vs(L.e), L.e <= -4, L.e >= 6)}<div class="tryL">Cover</div>${pick1("cov", [["e", "the power"], ["n", "the number"], ["b", "the base"]], c)}${vsay(ask, "ask")}<div class="ovBtns">${tog("un", L.un, L.un ? "Cover it again" : "Uncover it")}${chip("rnd", 1, "Surprise me")}</div>${chalH(L)}<div class="ovBtns">${chalB(L)}</div>`; }
    if(t === 4){ const N = Math.pow(L.b, L.v), ok = closeOK(L), d = N - L.n, B = L.b; return `${pick1("b", BS4.map(b => [b, vs(b)]), B)}${topN(EQ0(`${vs(B)}<sup>${vs(L.v)}</sup> ${isInt(L.v) ? `= ${tH(powQ(Q(B), Math.round(L.v)))}` : `≈ ${sfT(N, 4)}`}`), 0)}${stepr("d0", "Whole steps", "1", L.v <= -4, L.v >= 9)}${stepr("d1", "Tenths", "0.1", false, false)}${stepr("d2", "Hundredths", "0.01", false, false)}${vsay(ok ? `Yes. To 2 decimal places, ${EQ0(`${LG0(Q(B), toQ(String(L.n)))} ≈ ${vs(L.v)}`)}.` : d < 0 ? `Too small. We want ${tH(toQ(String(L.n)))}.` : `Too big. We want ${tH(toQ(String(L.n)))}.`, ok ? "good" : "ask")}${chalH(L)}<div class="ovBtns">${chip("num", 1, "Another number")}${chalB(L)}</div>`; }
    const a = L.a, one = Math.abs(a - 1) < .05, y = Math.pow(a, L.x); return `${stepr("a", `Base ${LV("a")}`, vs(a, 1), a <= .2, a >= 6)}${one ? vsay(`1 to any power is 1. One graph is flat, and the other isn’t a function, so 1 can’t be a base.`, "bad") : `<div class="eqLine">${EQ0(`${vs(a, 1)}<sup>${vs(L.x, 1)}</sup> ≈ ${yN(y)}`).replace("≈", exP(a, L.x) ? "=" : "≈")}</div><div class="eqLine">${EQ0(`<span class="lg">log</span><sub>${vs(a, 1)}</sub>\u2009${yN(y)} ${exP(a, L.x) ? "=" : "≈"} ${vs(L.x, 1)}`)}</div>${vsay(a > 1 ? `The base is more than 1: both graphs increase.` : `The base is between 0 and 1: both graphs decrease.`, "ask")}`}${chalH(L)}<div class="ovBtns">${chalB(L)}${one ? "" : chip("grapher", 1, "On the grapher")}</div>`;
  }
  const bigT = v => v >= 1e6 ? bigW(+v.toPrecision(2)) : v < 10 ? vs(+v.toPrecision(2), 1) : vs(+v.toPrecision(2)), exP = (a, x) => { const y = Math.pow(a, x); return Math.abs(y - +y.toPrecision(2)) < 1e-9; };

  /* ---------------- hands on the board ---------------- */
  const endOn = () => liveOn() && ST[S.step].sideKey === "live", stp = (v, s) => r6(Math.round(v / s) * s);
  function handDown(p){ if(!endOn()) return false; const h = hitHandle(p); if(!h) return false; S.drag = { k:h.k }; return true; }
  function handMove(p){
    if(!S.drag) return; const L = needLive(), t = S.q.tab, k = S.drag.k, F = G.rf && G.rf.F;
    if(t === 1 && F){ L.v = r6(clamp(stp(F.V(p[0]), .1), S.R.v0, S.R.v1)); const w = Math.round(L.v); if(Math.abs(L.v - w) < .11 && Math.abs(F.V(p[0]) - w) < .09) L.v = w; }
    else if(t === 2 && F) L.j = clamp(Math.round(F.V(p[0]) * L.m), Math.ceil((F.v0 + .15) * L.m), Math.floor((F.v1 - .15) * L.m)) || 0;
    else if(t === 4 && F){ const i = +k[1], f = F[i], w = Math.floor(L.v + 1e-9), tn = Math.floor(L.v * 10 + 1e-7) / 10; if(i === 0) L.v = r6(clamp(Math.round(f.V(p[0])), Math.ceil(f.v0), Math.floor(f.v1)) + (L.v - w)); else if(i === 1) L.v = r6(w + clamp(Math.round((f.V(p[0]) - w) * 10), 0, 9) / 10 + (L.v - tn)); else L.v = r6(tn + clamp(Math.round((f.V(p[0]) - tn) * 100), 0, 9) / 100); }
    else if(t === 5 && F){ if(k === "a") L.a = r6(clamp(stp(F.iy(p[1]), .1), .2, 6)); else { const hi = L.a > 1 ? Math.log(F.y1 - .3) / Math.log(L.a) : F.x1 - .5, lo = L.a < 1 ? Math.log(F.y1 - .3) / Math.log(L.a) : F.x0 + .4; L.x = r6(clamp(stp(F.ix(p[0]), .1), Math.ceil(Math.max(lo, F.x0 + .4) * 10 - 1e-6) / 10, Math.floor(Math.min(hi, F.x1 - .5) * 10 + 1e-6) / 10)); if(Math.abs(L.x - 1) < .06) L.x = r6(1 + (F.ix(p[0]) < 1 ? -.1 : .1)); } }
  }
  function handUp(){}
  function handOver(p){ return endOn() && hitHandle(p) ? "grab" : ""; }
  function fixX(L){ const F = G.rf && G.rf.F, y1 = F && F.y1 ? F.y1 : 9; if(Math.abs(L.a - 1) > .05){ const m = Math.log(y1 - .3) / Math.log(L.a); if(L.a > 1 && L.x > m) L.x = r6(Math.floor(m * 10) / 10); if(L.a < 1 && L.x < m) L.x = r6(Math.ceil(m * 10) / 10); if(Math.abs(L.x - 1) < .06) L.x = r6(L.x - .1); } }
  function onAct(act, v){
    if(!endOn()) return; const L = needLive(), d = +v, t = S.q.tab;
    if(act === "grapher"){ toGrapher(L); return; }
    if(act === "chal"){ L.T = d ? newT(L) : null; } else if(act === "m") L.m = v; else if(act === "z") L.z = clamp(L.z + d, 1, S.R.v1);
    else if(act === "b"){ if(t === 4){ L.b = d; if(L.T) L.T = null; const m = Math.log(L.n) / Math.log(L.b); if(isInt(r6(m))) L.n = L.n + 1; L.v = 0; } else { L.b = v; if(t === 3) L.un = 0; } }
    else if(act === "j") L.j = clamp(L.j + d, -6 * L.m, 8 * L.m); else if(act === "p"){ const w = Math.round(L.j / L.m); L.m = d; L.j = w * d || 0; } else if(act === "e"){ L.e = clamp(L.e + d, -4, 6); } else if(act === "cov"){ L.cov = v; L.un = 0; } else if(act === "un") L.un = L.un ? 0 : 1;
    else if(act === "rnd"){ const o = [L.b, L.e].join(); do { L.b = pick(["2", "3", "4", "5", "10", "1/2"]); L.e = pick([-3, -2, -1, 0, 1, 2, 3, 4]); L.cov = pick(["e", "n", "b"]); } while([L.b, L.e].join() === o || L.cov === "b" && L.e === 0); L.un = 0; }
    else if(/^d\d/.test(act)) L.v = r6(clamp(L.v + d * [1, .1, .01][+act[1]], -4, 9.99)); else if(act === "num"){ const o = L.n, A = L.b === 10 ? [2, 5, 20, 30, 50, 70, 200, 500, 800, .5] : [5, 6, 7, 10, 12, 15, 20, 30, 50, 70, .5, .3]; do L.n = pick(A); while(L.n === o || isInt(r6(Math.log(L.n) / Math.log(L.b)))); L.v = 0; L.T = null; }
    else if(act === "a"){ L.a = r6(clamp(L.a + d * .1, .2, 6)); fixX(L); }
    draw();
  }
  /* the same two graphs on the grapher, with the base on a slider and the line they are mirrored in */
  function toGrapher(L){ if(!window.MMTBeside) return; window.MMTBeside.open("grapher", [["e", `a = ${L.a}`, 0, 0, { sl:{ lo:"0.2", hi:"6", st:"0.1" } }], ["e", "y = a^x", 2, 0, {}], ["e", "y = log_a(x)", 3, 0, {}], ["e", "y = x", 5, 0, { da:1 }]], { x:2, y:2, a:7, b:7 }); }
  function dynText(){ return null; }
  /* up and down change the number that matters most on the card */
  function liveKey(e){ if(!endOn()) return false; const t = S.q.tab, u = e.key === "ArrowUp" ? 1 : e.key === "ArrowDown" ? -1 : 0; if(!u) return false; const L = needLive(); if(t === 1){ if(L.m === "o") onAct("z", u); else { L.v = r6(clamp(L.v + u * .1, S.R.v0, S.R.v1)); draw(); } return true; } onAct({ 2:"j", 3:"e", 4:"d2", 5:"a" }[t], u); return true; }

  /* ---------------- the question card ---------------- */
  function cardParts(){
    const q = S.q, R = S.R, K = q.kind, fig = (w, h, u) => cardFig(w, h, u);
    if(K === "big") return { t:"Too big for the ruler", s:R.D.w ? cap(R.D.w) : "", slot:"", fig:fig(560, 92, 14.5), note:`${q.own ? "" : "These are rounded. "}How could one number line show all of them?` };
    if(q.tab === 2) return { t:"What power?", s:{ cnt:"Count the steps", one:"Count the steps", back:"Which way?", low:"A base less than 1", part:"Part of a step", none:"Is there one?" }[K], slot:EQ0(`${LG0(R.b, R.n, { dec:R.dec })} = ?`), fig:fig(520, 78, 13), note:K === "none" ? "Look for it on the ruler. Can you ever land there?" : K === "part" ? `Stuck? Both ${tH(R.b)} and ${tH(R.n)} are powers of one smaller number. Which number?` : K === "one" ? "Stuck? Where does the counting start?" : `Stuck? How many times can you ${R.v < 0 ? "multiply" : "divide"} by ${tH(R.b, R.dec)} until you reach 1?` };
    if(q.tab === 3){ const un = q.un, giv = q.from === "log" ? eqLG(un === "b" ? "x" : R.b, R.e, un === "n" ? "x" : R.n, { dec:R.dec }) : eqPW(R.b, R.e, R.n, { dec:R.dec }); return { t:"Say it both ways", s:un ? `Find ${X_}` : q.from === "log" ? "Write it in index form" : "Write it as a logarithm", slot:giv, fig:fig(500, 92, 12), note:un ? "Say it the other way first." : "Which one is the base? Which one is the power? Where do you land?" }; }
    if(K === "btw") return { t:"Between the marks", s:"Zoom in", slot:EQ0(`${LG0(R.b, R.n, { dec:R.dec })} ≈ ?`), fig:fig(520, 78, 13), note:"It isn’t a whole number of steps. Estimate first." };
    if(K === "inv") return { t:"Between the marks", s:"Work backwards", slot:EQ0(`${LG0(R.b, "n")} = ${vs(R.v)}`), fig:fig(520, 78, 13), note:`About how big is ${LV("n")}?` };
    if(K === "pt") return { t:"Find the base", s:"From one point", slot:`${yL("a")} passes through ${pH2(R.pt)}`, fig:fig(470, 190, 11), note:`What is ${LV("a")}?` };
    return { t:"Swap x and y", s:"Two graphs", slot:yX(R.a), fig:fig(470, 210, 11), note:`This graph takes in the power and gives back the number. What does the graph of ${LG(R.a, "x")} look like?` };
  }
  return {
      reset(){ lastSvg = ""; REST.clear(); HOLD.clear(); },
      get $(){ return $; },
      get BANK(){ return BANK; },
      get BF(){ return BF; },
      get BS(){ return BS; },
      get BS2(){ return BS2; },
      get BS4(){ return BS4; },
      get C1(){ return C1; },
      get CA(){ return CA; },
      get CB(){ return CB; },
      get CC(){ return CC; },
      get CG(){ return CG; },
      get CN(){ return CN; },
      get CODE(){ return CODE; },
      get COL(){ return COL; },
      get CP(){ return CP; },
      get CU(){ return CU; },
      get DEFQ(){ return DEFQ; },
      get DIR8(){ return DIR8; },
      get EQ(){ return EQ; },
      get EQ0(){ return EQ0; },
      get FONTS(){ return FONTS; },
      get FR(){ return FR; },
      get G(){ return G; },
      get GR(){ return GR; },
      get HIDE(){ return HIDE; },
      get HOLD(){ return HOLD; },
      get ICO(){ return ICO; },
      get IDX(){ return IDX; },
      get LASTB(){ return LASTB; },
      get LEVS(){ return LEVS; },
      get LG(){ return LG; },
      get LG0(){ return LG0; },
      get LINE(){ return LINE; },
      get LM(){ return LM; },
      get LMIX(){ return LMIX; },
      get LV(){ return LV; },
      get MC(){ return MC; },
      get MINUS(){ return MINUS; },
      get NB(){ return NB; },
      get NUM(){ return NUM; },
      get O(){ return O; },
      get OVS(){ return OVS; },
      get PC(){ return PC; },
      get PF(){ return PF; },
      get PN(){ return PN; },
      get PT(){ return PT; },
      get PU(){ return PU; },
      get PW(){ return PW; },
      get PW0(){ return PW0; },
      get Q(){ return Q; },
      get Q1(){ return Q1; },
      get QB(){ return QB; },
      get QN(){ return QN; },
      get QP(){ return QP; },
      get QW(){ return QW; },
      get QX(){ return QX; },
      get RAD(){ return RAD; },
      get REST(){ return REST; },
      get REVEAL(){ return REVEAL; },
      get RV(){ return RV; },
      get S(){ return S; },
      get SENT(){ return SENT; },
      get SET0(){ return SET0; },
      get SETS(){ return SETS; },
      get SQ(){ return SQ; },
      get ST(){ return ST; },
      get STEPL(){ return STEPL; },
      get STORE(){ return STORE; },
      get T10(){ return T10; },
      get TABS(){ return TABS; },
      get TAG(){ return TAG; },
      get TT(){ return TT; },
      get TW(){ return TW; },
      get TheN(){ return TheN; },
      get VF(){ return VF; },
      get W10(){ return W10; },
      get WL(){ return WL; },
      get X_(){ return X_; },
      get Y_(){ return Y_; },
      get Yes(){ return Yes; },
      get aT(){ return aT; },
      get absR(){ return absR; },
      get alongF(){ return alongF; },
      get and2(){ return and2; },
      get arrB(){ return arrB; },
      get asDec(){ return asDec; },
      get askD(){ return askD; },
      get askSay(){ return askSay; },
      get atLev(){ return atLev; },
      get atRest(){ return atRest; },
      get atS(){ return atS; },
      get axAt(){ return axAt; },
      get axesS(){ return axesS; },
      get bN(){ return bN; },
      get bandS(){ return bandS; },
      get bigT(){ return bigT; },
      get bigW(){ return bigW; },
      get blend(){ return blend; },
      get boxAt(){ return boxAt; },
      get boxNow(){ return boxNow; },
      get boxOf(){ return boxOf; },
      get brQ(){ return brQ; },
      get brkL(){ return brkL; },
      get buildSteps(){ return buildSteps; },
      get bxMix(){ return bxMix; },
      get cand(){ return cand; },
      get cap(){ return cap; },
      get cardFig(){ return cardFig; },
      get cardGraph(){ return cardGraph; },
      get cardParts(){ return cardParts; },
      get cardWrap(){ return cardWrap; },
      get cellAt(){ return cellAt; },
      get chain(){ return chain; },
      get chalB(){ return chalB; },
      get chalH(){ return chalH; },
      get chartF(){ return chartF; },
      get chip(){ return chip; },
      get chipS(){ return chipS; },
      get chips(){ return chips; },
      get chipsOf(){ return chipsOf; },
      get clamp(){ return clamp; },
      get closeOK(){ return closeOK; },
      get cmp5(){ return cmp5; },
      get cmpT(){ return cmpT; },
      get col1(){ return col1; },
      get curId(){ return curId; },
      get curveS(){ return curveS; },
      get dSeg(){ return dSeg; },
      get dashA(){ return dashA; },
      get decE(){ return decE; },
      get decOf(){ return decOf; },
      get decQ(){ return decQ; },
      get decS(){ return decS; },
      get declutter(){ return declutter; },
      get derive(){ return derive; },
      get dist(){ return dist; },
      get doneS(){ return doneS; },
      get dotS(){ return dotS; },
      get draw(){ return draw; },
      get dynText(){ return dynText; },
      get eF(){ return eF; },
      get eH(){ return eH; },
      get ease(){ return ease; },
      get easeOf(){ return easeOf; },
      get endOn(){ return endOn; },
      get endsG(){ return endsG; },
      get eq10(){ return eq10; },
      get eqL(){ return eqL; },
      get eqLG(){ return eqLG; },
      get eqP(){ return eqP; },
      get eqPW(){ return eqPW; },
      get eqX(){ return eqX; },
      get esc(){ return esc; },
      get exLog(){ return exLog; },
      get exP(){ return exP; },
      get exact(){ return exact; },
      get expS(){ return expS; },
      get f1(){ return f1; },
      get facN(){ return facN; },
      get facQ(){ return facQ; },
      get farP(){ return farP; },
      get farT(){ return farT; },
      get firstLive(){ return firstLive; },
      get fitF(){ return fitF; },
      get fixX(){ return fixX; },
      get foldP(){ return foldP; },
      get frE(){ return frE; },
      get frame(){ return frame; },
      get frmS(){ return frmS; },
      get fullQ(){ return fullQ; },
      get gBtn(){ return gBtn; },
      get gcd(){ return gcd; },
      get gcdL(){ return gcdL; },
      get grows(){ return grows; },
      get halfAsk(){ return halfAsk; },
      get handDown(){ return handDown; },
      get handMove(){ return handMove; },
      get handOver(){ return handOver; },
      get handUp(){ return handUp; },
      get hdlS(){ return hdlS; },
      get headS(){ return headS; },
      get hex3(){ return hex3; },
      get hitB(){ return hitB; },
      get hitT(){ return hitT; },
      get hopS(){ return hopS; },
      get hopsS(){ return hopsS; },
      get icS(){ return icS; },
      get idAt(){ return idAt; },
      get inp(){ return inp; },
      get intS(){ return intS; },
      get isHex(){ return isHex; },
      get isInt(){ return isInt; },
      get isL(){ return isL; },
      get isLet(){ return isLet; },
      get isLive(){ return isLive; },
      get isS(){ return isS; },
      get isTen(){ return isTen; },
      get jumpS(){ return jumpS; },
      get kindOf(){ return kindOf; },
      get lastL(){ return lastL; },
      get lastStep(){ return lastStep; },
      get lastSvg(){ return lastSvg; },
      get layoutBoard(){ return layoutBoard; },
      get leftM(){ return leftM; },
      get lerp(){ return lerp; },
      get lerp2(){ return lerp2; },
      get less1(){ return less1; },
      get lg10(){ return lg10; },
      get lgP(){ return lgP; },
      get linS(){ return linS; },
      get listAnd(){ return listAnd; },
      get liveAt(){ return liveAt; },
      get liveB(){ return liveB; },
      get liveCard(){ return liveCard; },
      get liveCard0(){ return liveCard0; },
      get liveD(){ return liveD; },
      get liveKey(){ return liveKey; },
      get liveOn(){ return liveOn; },
      get lnS(){ return lnS; },
      get logAdd(){ return logAdd; },
      get logV(){ return logV; },
      get lw(){ return lw; },
      get makeQ(){ return makeQ; },
      get met(){ return met; },
      get miniGraph(){ return miniGraph; },
      get mirN(){ return mirN; },
      get mixC(){ return mixC; },
      get mixF(){ return mixF; },
      get mixV(){ return mixV; },
      get mixW(){ return mixW; },
      get mk4(){ return mk4; },
      get money(){ return money; },
      get mulQ(){ return mulQ; },
      get nStep(){ return nStep; },
      get nameG(){ return nameG; },
      get needLive(){ return needLive; },
      get neg(){ return neg; },
      get negQ(){ return negQ; },
      get newT(){ return newT; },
      get nmT(){ return nmT; },
      get numV(){ return numV; },
      get o2(){ return o2; },
      get okQ(){ return okQ; },
      get onAct(){ return onAct; },
      get onLine(){ return onLine; },
      get onStepDone(){ return onStepDone; },
      get onVote(){ return onVote; },
      get oneStep(){ return oneStep; },
      get oneText(){ return oneText; },
      get only(){ return only; },
      get optsL(){ return optsL; },
      get othS(){ return othS; },
      get outcomeOf(){ return outcomeOf; },
      get ovFor(){ return ovFor; },
      get p1(){ return p1; },
      get pH2(){ return pH2; },
      get pad2(){ return pad2; },
      get pairS(){ return pairS; },
      get pg(){ return pg; },
      get pgS(){ return pgS; },
      get pick(){ return pick; },
      get pick1(){ return pick1; },
      get pillS(){ return pillS; },
      get pinS(){ return pinS; },
      get pinT(){ return pinT; },
      get plS(){ return plS; },
      get plain(){ return plain; },
      get planeF(){ return planeF; },
      get planeMix(){ return planeMix; },
      get planeS(){ return planeS; },
      get plotAt(){ return plotAt; },
      get plotF(){ return plotF; },
      get powQ(){ return powQ; },
      get ptS(){ return ptS; },
      get pw10(){ return pw10; },
      get pwP(){ return pwP; },
      get qSig(){ return qSig; },
      get qv(){ return qv; },
      get r6(){ return r6; },
      get rat(){ return rat; },
      get ratH(){ return ratH; },
      get ratT(){ return ratT; },
      get rawS(){ return rawS; },
      get rayEnd(){ return rayEnd; },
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
      get rnd(){ return rnd; },
      get rng2(){ return rng2; },
      get roomK(){ return roomK; },
      get rootQ(){ return rootQ; },
      get roundP(){ return roundP; },
      get rowP(){ return rowP; },
      get rows3(){ return rows3; },
      get rulF(){ return rulF; },
      get rulS(){ return rulS; },
      get runStep(){ return runStep; },
      get rv(){ return rv; },
      get sT(){ return sT; },
      get sameQ(){ return sameQ; },
      get save(){ return save; },
      get sayIt(){ return sayIt; },
      get scBig(){ return scBig; },
      get scClose(){ return scClose; },
      get scMid(){ return scMid; },
      get scPow(){ return scPow; },
      get scPt(){ return scPt; },
      get scSay(){ return scSay; },
      get scStep(){ return scStep; },
      get scSwap(){ return scSwap; },
      get scTwo(){ return scTwo; },
      get sceneAt(){ return sceneAt; },
      get sceneRaw(){ return sceneRaw; },
      get seg(){ return seg; },
      get sentS(){ return sentS; },
      get setChips(){ return setChips; },
      get setTab(){ return setTab; },
      get sfT(){ return sfT; },
      get shortE(){ return shortE; },
      get shufBy(){ return shufBy; },
      get shuffle(){ return shuffle; },
      get sideW(){ return sideW; },
      get signed(){ return signed; },
      get sliderS(){ return sliderS; },
      get snapP(){ return snapP; },
      get spread(){ return spread; },
      get spreadS(){ return spreadS; },
      get stW(){ return stW; },
      get stepFor(){ return stepFor; },
      get stepMax(){ return stepMax; },
      get stepS(){ return stepS; },
      get stepr(){ return stepr; },
      get stepsBack(){ return stepsBack; },
      get stepsBig(){ return stepsBig; },
      get stepsBtw(){ return stepsBtw; },
      get stepsCnt(){ return stepsCnt; },
      get stepsFor(){ return stepsFor; },
      get stepsInv(){ return stepsInv; },
      get stepsMir(){ return stepsMir; },
      get stepsNone(){ return stepsNone; },
      get stepsOne(){ return stepsOne; },
      get stepsPart(){ return stepsPart; },
      get stepsPartEnd(){ return stepsPartEnd; },
      get stepsPt(){ return stepsPt; },
      get stepsSol(){ return stepsSol; },
      get stepsSw(){ return stepsSw; },
      get stopLive(){ return stopLive; },
      get stp(){ return stp; },
      get stripS(){ return stripS; },
      get tH(){ return tH; },
      get tT(){ return tT; },
      get tabX(){ return tabX; },
      get tagS(){ return tagS; },
      get theN(){ return theN; },
      get ticks(){ return ticks; },
      get tile(){ return tile; },
      get tiles(){ return tiles; },
      get tipOf(){ return tipOf; },
      get toGrapher(){ return toGrapher; },
      get toQ(){ return toQ; },
      get tog(){ return tog; },
      get tokW(){ return tokW; },
      get told(){ return told; },
      get topHs(){ return topHs; },
      get topN(){ return topN; },
      get topRes(){ return topRes; },
      get topSig(){ return topSig; },
      get triS(){ return triS; },
      get tsp(){ return tsp; },
      get txS(){ return txS; },
      get txW(){ return txW; },
      get txc(){ return txc; },
      get uni(){ return uni; },
      get unit2(){ return unit2; },
      get unitH(){ return unitH; },
      get unkQ(){ return unkQ; },
      get upTo(){ return upTo; },
      get valW(){ return valW; },
      get verdict(){ return verdict; },
      get vs(){ return vs; },
      get vsay(){ return vsay; },
      get vsn(){ return vsn; },
      get wake(){ return wake; },
      get winOf(){ return winOf; },
      get wrongL(){ return wrongL; },
      get yL(){ return yL; },
      get yN(){ return yN; },
      get yX(){ return yX; },
      get ynumS(){ return ynumS; },
      get zMax(){ return zMax; },
      get zoomS(){ return zoomS; }
  };
})(HOOK);

/* @WS@ */
const r10 = x => Math.round(x * 1e9) / 1e9;
const rd = (x, dp) => { const f = Math.pow(10, dp); return Math.round(x * f + (x >= 0 ? 1e-9 : -1e-9)) / f; };
const MINUS = "−";
const WP = ENG.wp, AT = ENG.at;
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
  } catch(e){ if(window.__LGQ_DEBUG__) console.error(e); out = ""; }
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
const NUMQ = (o, fields, tpl) => { const it = itemOf(Object.assign({}, o), stepOf(o.cat, "num", { fields, tpl:partsT(tpl || "@0@"), vals:fields.map(() => ""), why:o.why, unord:!!o.unord })); it.calc = o.calc !== false; return it; };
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
   WHAT THE FOUR PAPERS SHARE: writing with logarithms, rulers where every
   step multiplies, graphs on a grid, small ones to choose from, and the
   lines of a form. A number here is a whole number, a fraction as text
   ("1/8") or one of the kit's own fractions { n, d }, or a letter.
   ===================================================================== */
const TQ0 = WP || AT;
const { Q:QF, toQ, qv, sameQ, mulQ, negQ, powQ, rootQ, exLog, logV, decOf, EQ0, tH, sfT, bigW } = TQ0;
const divQF = (a, b) => mulQ(a, QF(b.d, b.n)), addQF = (a, b) => QF(a.n * b.d + b.n * a.d, a.d * b.d);
const isLt = v => typeof v === "string" && /^[a-z]$/.test(v), zq = v => isLt(v) ? v : toQ(typeof v === "string" ? v : v), near0 = (a, b) => Math.abs(a - b) < 1e-7, isWh = v => Math.abs(v - Math.round(v)) < 1e-9;
/* a number written out: 32, a fraction, or a decimal when the base is 10 */
const nH = (v, dec) => tH(zq(v), dec), qH = nH, dcB = b => !isLt(b) && decOf(zq(b));
const lgp = b => `<span class="lg">log</span><sub>${nH(b)}</sub>\u202f`;                                        // log₂ with nothing after it
const lg0 = (b, n) => { const z = zq(n); return lgp(b) + (typeof z !== "string" && z.n < 0 ? `(${nH(z)})` : nH(z, dcB(b))); }, lgr = (b, h) => lgp(b) + h, lgE = (b, n) => EQ0(lg0(b, n)), lgR = (b, h) => EQ0(lgr(b, h));
const pwb = b => { const z = zq(b); return typeof z !== "string" && (z.d > 1 || z.n < 0) ? `(${nH(z)})` : nH(z); }, sup = h => `<sup>${h}</sup>`, pw0 = (b, e) => pwb(b) + sup(nH(e)), pwE = (b, e) => EQ0(pw0(b, e));
const lgS = (b, n, e) => EQ0(`${lg0(b, n)} = ${nH(e)}`), pwS = (b, e, n) => EQ0(`${pw0(b, e)} = ${nH(n, dcB(b))}`), xS = v => EQ0(`${X_} = ${nH(v)}`), apx = (l, r) => EQ0(`${l} ≈ ${r}`);
const signN = (v, first) => first ? (v < 0 ? MINUS : "") : v < 0 ? ` ${MINUS} ` : " + ", brk = h => h.replace(/ ([+\u2212]) /g, " <wbr>$1 ");
const stpW = n => `${wordN(Math.abs(n))} step${Math.abs(n) === 1 ? "" : "s"}`, timesW = (b, n) => Array(n).fill(nH(b)).join("\u00a0× ");
const wn = n => vs(n), fxN = (v, d) => (v < 0 ? MINUS : "") + Math.abs(v).toFixed(d);
/* 1, 2, 4, 8: the numbers on the way */
const walkW = (b, e) => Array.from({ length:Math.abs(e) + 1 }, (_, i) => nH(powQ(zq(b), e < 0 ? -i : i), dcB(b))).join(", ");
const LVE = { sweet:"sweet", mild:"mild", medium:"med", spicy:"spicy" };

/* ---------- a ruler where every step multiplies ----------
   { b base (10 with num:1: every number from 1 to 10) · lo, hi in steps · hop: jumps from 0 to here, hopT what each one says · steps: the count under it (true, or a list) · hide(v) a number that is a ? · hot(v) ringed · pin [{ v, t, c, dn }] · lens [{ a, z, t, c }] lengths under it · W, un words at the right } */
const RCOL = { n:"#1d4ed8", s:"#c2410c", b:"#6d28d9", q:"#db2777", t:"#0f766e", ink:"#334155", fill:"#fefce8", line:"#e3d8a3" };
const f1q = v => v.toFixed(1);
const nSV = (v, x, y, f, c, dec, o) => { const z = zq(v), t = (s, dy, k) => `<text x="${f1q(x)}" y="${f1q(y + dy)}" font-size="${(f * (k || 1)).toFixed(1)}" text-anchor="middle" fill="${c}"${o || ""}>${s}</text>`; if(typeof z === "string") return `<text x="${f1q(x)}" y="${f1q(y)}" font-size="${f}" text-anchor="middle" fill="${c}" font-style="italic"${o || ""}>${z}</text>`; if(z.d === 1 || dec || z.dc) return t(plainT(nH(z, dec)), 0); const w = .62 * f * String(Math.max(z.n < 0 ? -z.n : z.n, z.d)).length * .78; return t((z.n < 0 ? MINUS : "") + Math.abs(z.n), -f * .42, .78) + `<path d="M${f1q(x - w * .62)} ${f1q(y - f * .3)}h${f1q(w * 1.24)}" stroke="${c}" stroke-width="1.3"/>` + t(z.d, f * .46, .78); };
function rulQ(o){
  const B = zq(o.b), dec = dcB(o.b) || o.num, W = o.W || 520, f = o.fs || 17, lo = o.lo, hi = o.hi, pad = o.pad == null ? 26 : o.pad, X = v => pad + (v - lo) / (hi - lo) * (W - 2 * pad), sx = X(1) - X(0), hopH = o.hop ? Math.min(34, sx * .42) + 20 : 0, pinH = (o.pin || []).some(p => !p.dn) ? 32 : 0, y0 = o.top || 6 + Math.max(hopH, pinH), h = o.h || 40, st = o.steps ? 24 : 0, ln = (o.lens || []).length, dnP = (o.pin || []).some(p => p.dn) ? 34 : 0, H = y0 + h + st + dnP + (ln ? 6 + ln * 32 : 0) + 6; let g = "", t = "";
  g += `<rect x="${f1q(X(lo) - 14)}" y="${y0}" width="${f1q(X(hi) - X(lo) + 28)}" height="${h}" rx="6" fill="${o.fill || RCOL.fill}" stroke="${o.fillL || RCOL.line}" stroke-width="1.5"/><path d="M${f1q(X(lo) - 11)} ${y0}H${f1q(X(hi) + 11)}" stroke="${RCOL.ink}" stroke-width="2.2"/>`;
  const N = []; if(o.num){ for(let k = Math.floor(lo); k <= Math.ceil(hi); k++) for(let i = 10; i < 100; i++){ const v = k + Math.log10(i / 10); if(v < lo - 1e-9 || v > hi + 1e-9) continue; const w = i % 10 === 0; t += `M${f1q(X(v))} ${y0}v${w ? 11 : i % 5 === 0 ? 8 : 5}`; if(w) N.push([v, Math.pow(10, k) * i / 10]); } } else for(let i = Math.ceil(lo - 1e-9); i <= hi + 1e-9; i++){ t += `M${f1q(X(i))} ${y0}v11`; N.push([i, powQ(B, i)]); }
  g += `<path d="${t}" stroke="${RCOL.ink}" stroke-width="${o.num ? 1.3 : 2}"/>`; let last = -1e9;
  N.forEach(([v, n]) => { const q = o.hide && o.hide(v), T = q ? "?" : plainT(nH(n, dec)), w = T.length * f * .56, x = X(v); if(x - w / 2 < last + 3) return; last = x + w / 2; const y = y0 + h * .72; if(o.hot && o.hot(v)) g += `<rect x="${f1q(x - w / 2 - 6)}" y="${f1q(y - f * .95)}" width="${f1q(w + 12)}" height="${f1q(f * 1.3)}" rx="8" fill="#fff" stroke="${RCOL.n}" stroke-width="1.8"/>`; g += q ? `<text x="${f1q(x)}" y="${f1q(y)}" font-size="${f}" text-anchor="middle" fill="${RCOL.q}" class="ui">?</text>` : nSV(n, x, y, f, RCOL.n, dec); });
  if(o.hop){ const d = Math.sign(o.hop), m = Math.abs(o.hop), hh = hopH - 20; for(let i = 0; i < m; i++){ const a = X(d * i), z = X(d * (i + 1)), y = y0 - 3; g += `<path d="M${f1q(a)} ${y}Q${f1q((a + z) / 2)} ${f1q(y - 2 * hh)} ${f1q(z)} ${y}" fill="none" stroke="${RCOL.s}" stroke-width="2.4"/><path d="M${f1q(z)} ${y}l${-d * 9} -4.500l${d * 3} -5z" fill="${RCOL.s}"/>`; if(o.hopT) g += `<text x="${f1q((a + z) / 2)}" y="${f1q(y - hh - 5)}" font-size="${f * .84}" text-anchor="middle" fill="${RCOL.s}">${o.hopT}</text>`; } }
  if(o.steps){ const L = Array.isArray(o.steps) ? o.steps : N.map(z => z[0]); L.forEach(v => { g += `<text x="${f1q(X(v))}" y="${y0 + h + 18}" font-size="${f}" text-anchor="middle" fill="${RCOL.s}">${o.stepQ && o.stepQ(v) ? "?" : vs(v)}</text>`; }); }
  (o.pin || []).forEach(p => { const x = X(p.v), w = plainT(p.t).length * f * .56 + 14, bx = clamp(x, w / 2 + 2, W - w / 2 - 2), c = p.c || RCOL.q, y = p.dn ? y0 + h + st + 8 : y0 - 30; g += p.dn ? `<path d="M${f1q(x)} ${y0 + h}l-5 9h10z" fill="${c}"/>` : `<path d="M${f1q(x)} ${y0 - 1}l-5 -8h10z" fill="${c}"/>`; g += `<rect x="${f1q(bx - w / 2)}" y="${y}" width="${f1q(w)}" height="22" rx="7" fill="${c}"/><text x="${f1q(bx)}" y="${y + 16.5}" font-size="${f * .94}" text-anchor="middle" fill="#fff">${p.t}</text>`; });
  (o.lens || []).forEach((z, i) => { const y = y0 + h + st + 16 + i * 32, a = X(z.a), b = X(z.z), d = b < a ? -1 : 1; g += `<path d="M${f1q(a)} ${y - 6}v12M${f1q(b)} ${y - 6}v12M${f1q(a)} ${y}H${f1q(b)}" stroke="${z.c}" stroke-width="2.3" fill="none"/><path d="M${f1q(b)} ${y}l${-d * 9} -4.500v9z" fill="${z.c}"/><text x="${f1q((a + b) / 2)}" y="${y + 16}" font-size="${f * .88}" text-anchor="middle" fill="${z.c}">${z.t}</text>`; });
  if(o.extra) g += o.extra({ X, y0, h, W, H });
  return `<svg class="pcPic rulP" viewBox="0 0 ${W} ${f1q(H)}" role="img" aria-label="${esc(o.aria || "A ruler where every step multiplies")}"${o.svgA || ""}>${g}</svg>`;
}
/* two rulers, the top one slid along by s steps. { b or num, s, up [a, z], lo [a, z], hideU(v), hideL(v), hotU, hotL, line: a step to read through both } */
function slideQ(o){
  const B = o.num ? QF(10) : zq(o.b), dec = o.num || dcB(o.b), W = o.W || 540, f = 17, h = 36, lo = Math.min(o.lo[0], o.s + o.up[0]), hi = Math.max(o.lo[1], o.s + o.up[1]), pad = 24, X = v => pad + (v - lo) / (hi - lo) * (W - 2 * pad), Y = 8 + h; let g = "";
  [[o.up, o.s, -1, "#eff6ff", "#bfd3f5", o.hideU, o.hotU], [o.lo, 0, 1, RCOL.fill, RCOL.line, o.hideL, o.hotL]].forEach(([R, s, d, fl, ln, hd, ht]) => { let t = "", last = -1e9; g += `<rect x="${f1q(X(R[0] + s) - 13)}" y="${d > 0 ? Y : Y - h}" width="${f1q(X(R[1]) - X(R[0]) + 26)}" height="${h}" rx="6" fill="${fl}" stroke="${ln}" stroke-width="1.5"/>`; const N = []; if(o.num){ for(let i = 10; i <= 100; i++){ const v = Math.log10(i / 10); if(v > R[1] + 1e-9) break; const w = i % 10 === 0; t += `M${f1q(X(v + s))} ${Y}v${d * (w ? 10 : i % 5 === 0 ? 7 : 4.5)}`; if(w) N.push([v, i / 10]); } } else for(let i = Math.ceil(R[0]); i <= R[1]; i++){ t += `M${f1q(X(i + s))} ${Y}v${d * 10}`; N.push([i, powQ(B, i)]); }
    g += `<path d="${t}" stroke="${RCOL.ink}" stroke-width="${o.num ? 1.2 : 2}"/>`; N.sort((a, b) => (hd && hd(b[0]) || ht && ht(b[0]) ? 1 : 0) - (hd && hd(a[0]) || ht && ht(a[0]) ? 1 : 0)); const used = []; N.forEach(([v, n]) => { const q = hd && hd(v), T = q ? "?" : plainT(nH(n, dec)), w = T.length * f * .56, x = X(v + s), y = d > 0 ? Y + h * .76 : Y - h * .34; if(used.some(u => Math.abs(u[0] - x) < (u[1] + w) / 2 + 3)) return; used.push([x, w]); if(ht && ht(v) || q) g += `<rect x="${f1q(x - w / 2 - 6)}" y="${f1q(y - f * .94)}" width="${f1q(w + 12)}" height="${f1q(f * 1.28)}" rx="8" fill="#fff" stroke="${q ? RCOL.q : RCOL.n}" stroke-width="1.8"/>`; g += q ? `<text x="${f1q(x)}" y="${f1q(y)}" font-size="${f}" text-anchor="middle" fill="${RCOL.q}" class="ui">?</text>` : nSV(n, x, y, f, RCOL.n, dec); }); void last; });
  g += `<path d="M${f1q(X(lo) - 10)} ${Y}H${f1q(X(hi) + 10)}" stroke="${RCOL.ink}" stroke-width="2.2"/>`;
  return `<svg class="pcPic rulP" viewBox="0 0 ${W} ${Y + h + 8}" role="img" aria-label="Two rulers. The top one has been slid along.">${g}</svg>`;
}

/* ---------- graphs on a grid ----------
   a layer: { f, c, sw, dash, go:false no arrows } a graph · { dots:[[x, y]], c, names, off } · { raw:g => svg } */
const FCOL = { e:"#0f766e", l:"#6d28d9", ok:"#15803d", bad:"#dc2626", up:"#1d4ed8", dn:"#c2410c", pink:"#db2777", mir:"#94a3b8" };
function headQ(P, Q1, c, s){ const d = [Q1[0] - P[0], Q1[1] - P[1]], m = Math.hypot(...d) || 1, u = [d[0] / m, d[1] / m], n = [-u[1], u[0]]; return `<path d="M${f1q(Q1[0])} ${f1q(Q1[1])}L${f1q(Q1[0] - u[0] * s + n[0] * s * .48)} ${f1q(Q1[1] - u[1] * s + n[1] * s * .48)}L${f1q(Q1[0] - u[0] * s - n[0] * s * .48)} ${f1q(Q1[1] - u[1] * s - n[1] * s * .48)}Z" fill="${c}"/>`; }
/* the runs of a graph that are inside the window, in pixels */
function runsG(X, Y, win, f, n){
  const [x0, x1, y0, y1] = win, R = [], inn = y => y >= y0 - 1e-9 && y <= y1 + 1e-9, edge = (a, b) => { for(let q = 0; q < 40; q++){ const m = (a + b) / 2; if(inn(f(m))) a = m; else b = m; } return a; }; let cur = null, px = null; n = n || 300;
  for(let i = 0; i <= n; i++){ const x = x0 + (x1 - x0) * i / n, ok = inn(f(x)); if(ok){ if(!cur){ cur = { P:[] }; R.push(cur); if(px != null){ const e = edge(x, px); for(let k = 0; k < 6; k++){ const z = e + (x - e) * k / 6; cur.P.push([X(z), Y(f(z))]); } } } cur.P.push([X(x), Y(f(x))]); } else if(cur){ const e = edge(px, x); cur.P.push([X(e), Y(f(e))]); cur = null; } px = x; }
  return R.filter(r => r.P.length > 1);
}
const curveS = (X, Y, win, f, o) => { o = o || {}; const c = o.c || FCOL.l, sw = o.sw || 3; return runsG(X, Y, win, f).map(r => { const P = r.P, k = Math.min(3, P.length - 1); return `<polyline points="${P.map(p => `${f1q(p[0])},${f1q(p[1])}`).join(" ")}" fill="none" stroke="${c}" stroke-width="${sw}" stroke-linejoin="round" stroke-linecap="${o.dash ? "butt" : "round"}"${o.dash ? ` stroke-dasharray="${o.dash}"` : ""}/>` + (o.go === false ? "" : headQ(P[k], P[0], c, sw * 3.2) + headQ(P[P.length - 1 - k], P[P.length - 1], c, sw * 3.2)); }).join(""); };
const nameS = (g, p, t, c, d) => `<text x="${f1q(g.X(p[0]) + (d ? d[0] : 9))}" y="${f1q(g.Y(p[1]) + (d ? d[1] : -8))}" font-size="${g.f + 3}" class="halo" text-anchor="${d && d[0] < 0 ? "end" : d && d[0] === 0 ? "middle" : "start"}" fill="${c || PLN.ink}">${t}</text>`;
const layS = (g, win, z) => z.f ? curveS(g.X, g.Y, win, z.f, z) : z.dots ? z.dots.map((p, i) => `<circle cx="${f1q(g.X(p[0]))}" cy="${f1q(g.Y(p[1]))}" r="${z.r || 5}" fill="${z.c || FCOL.l}" stroke="#fff" stroke-width="1.6"/>` + (z.names && z.names[i] ? nameS(g, p, z.names[i], z.c, z.off && z.off[i]) : "")).join("") : z.raw ? z.raw(g) : "";
const gridF = (plane, layers, inner) => { const g = planeGeo(plane); return planeSVG(plane, (layers || []).map(z => layS(g, plane.win, z)).join("") + (inner || "")); };
const fExp = b => x => Math.pow(b, x), fLog = b => x => x > 0 ? Math.log(x) / Math.log(b) : NaN, fId = x => x;
const logT = b => `log<tspan dy="4" font-size="70%">${b}</tspan><tspan dy="-4"> </tspan>`;
/* a small graph to choose from: { f, c } on plain axes, with the points that matter */
function miniL(f, o){
  o = o || {}; const W = 168, H = 132, w = o.win || [-4.4, 8.4, -4.2, 5.2], X = x => (x - w[0]) / (w[1] - w[0]) * W, Y = y => H - (y - w[2]) / (w[3] - w[2]) * H; let g = `<rect x=".5" y=".5" width="${W - 1}" height="${H - 1}" rx="8" fill="#fff"/><path d="M4 ${f1q(Y(0))}H${W - 4}M${f1q(X(0))} ${H - 4}V4" stroke="#334155" stroke-width="1.5"/><text x="${W - 11}" y="${f1q(Y(0) - 6)}" font-size="13" font-style="italic" fill="#334155">x</text><text x="${f1q(X(0) + 6)}" y="14" font-size="13" font-style="italic" fill="#334155">y</text>`;
  g += curveS(X, Y, [w[0] + .15, w[1] - .15, w[2] + .1, w[3] - .1], f, { c:o.c || FCOL.l, sw:2.8, go:false }); (o.dots || []).forEach(([x, y, t, dx, dy]) => { g += `<circle cx="${f1q(X(x))}" cy="${f1q(Y(y))}" r="4" fill="${o.c || FCOL.l}"/><text x="${f1q(X(x) + (dx == null ? 6 : dx))}" y="${f1q(Y(y) + (dy == null ? 14 : dy))}" font-size="13" class="halo" text-anchor="${dx < 0 ? "end" : "start"}" fill="#334155">${t}</text>`; });
  return `<svg class="miniS" viewBox="0 0 ${W} ${H}" aria-hidden="true">${g}</svg>`;
}
const GOPT = (svg, name) => ({ svg, name });

/* what stands between the boxes of an answer: each piece of maths stays in one piece, and words look like words */
function partsT(t){ return t.split("|").map(L => L.split(/(@\d@)/).map(z => /^@\d@$/.test(z) || !z.trim() ? z : z.split(/((?:^|\s)[A-Za-z]{2,}(?:[ ,]+[A-Za-z]{2,})*,?(?=\s|$))/).map(w => !w.trim() ? "" : /^\s*[A-Za-z]{2}/.test(w) ? `<span class="tw">${w.trim()}</span>` : `<span class="nw">${w.trim()}</span>`).join("")).join("")).join("|"); }

/* ---------- the lines of a form ---------- */
/* a choice in a form, the right one first: [words, why not] */
const rowPick = (lab, list, keep) => { const L = list.filter(Boolean).map((z, i) => ["abcdef"[i], z[0], z[1]]); return { lab, opts:(keep ? L.slice().sort((a, b) => keep.indexOf(a[0]) - keep.indexOf(b[0])) : shuffle(L)).map(z => [z[0], z[1]]), ans:"a", whys:Object.fromEntries(L.map(z => [z[0], z[2] || null])) }; };
const rowYN = (lab, ok, why, Y, N) => ({ lab, opts:[["y", Y || "Yes"], ["n", N || "No"]], ans:ok ? "y" : "n", whys:{ y:why, n:why } });
const rowNum = (lab, ans, o, r) => Object.assign({ lab, field:F(ans, Object.assign({ al:plainT(lab), neg:true }, o || {})) }, r || {});
const tabQ = (hx, xs, hy, ys) => `<table class="tq"><tr><th>${hx}</th>${xs.map(x => `<td>${x}</td>`).join("")}</tr><tr><th>${hy}</th>${ys.map(y => `<td>${y}</td>`).join("")}</tr></table>`;
const SAYS = (who, h) => `${who} says: “${h}”`;
/* the first of a list that is different from the ones before it: choices that say the same thing are the same choice */
const plainM = h => plainT(String(h).replace(/<sup>/g, "^").replace(/<sub>/g, "_").replace(/<span class="fd">/g, "/")).replace(/\s/g, "");
const optsD = (L, n) => { const seen = new Set(), out = []; L.filter(Boolean).forEach(z => { const k = typeof z[0] === "string" ? plainM(z[0]) : z[0].svg; if(seen.has(k) || out.length >= (n || 4)) return; seen.add(k); out.push(z); }); return { opts:out.map(z => z[0]), whys:out.map(z => z[1] || null) }; };
const slQ = (ans, L) => slipL(ans, L.filter(Boolean).filter(z => z[0] != null && isFinite(z[0])));
/* the tools' boards */
const WPQ = (mq, o) => Object.assign({ eng:"wp", mq:ENG.wp.fullQ(Object.assign({ l:"sweet" }, mq)) }, o), ATQ = (mq, o) => Object.assign({ eng:"at", mq:ENG.at.fullQ(Object.assign({ l:"sweet" }, mq)) }, o);
/* somebody says something that isn’t right: which reason is the right one? */
const misQ = (cat, M, L) => level => { const k = pick(L[level]), z = M[k](), who = pick(PEOPLE); return MC({ cat, key:"m" + k, q:`${SAYS(who, `${z.q}.`)}<br>That isn’t right. What went wrong?`, ...optsD(z.L), why:() => z.w }); };
const eOf = (b, n) => exLog(zq(b), zq(n));
/* why a logarithm is what it is, in one line */
const whyLg = (b, n) => { const e = eOf(b, n); if(e.d > 1) return `${EQ0(`${pw0(b, e)} = ${nH(n, dcB(b))}`)}, so ${lgS(b, n, e)}.`; if(e.n === 0) return `Any base to the power of 0 is 1: ${pwS(b, 0, 1)}. So ${lgS(b, n, 0)}.`; if(e.n === 1) return `One step from 1 lands on the base: ${pwS(b, 1, n)}. So ${lgS(b, n, 1)}.`; return `${pwS(b, e, n)}, so ${lgS(b, n, e)}.`; };
/* a power that can be a fraction, exactly */
const logPow = (b, E) => powQ(rootQ(zq(b), E.d), E.n);
/* two numbers as powers of the same small number: 8 and 4 are 2³ and 2² */
const rootOf = (b, n) => { for(const r of [2, 3, 5, 6, 7, 10]){ const B = exLog(QF(r), zq(b)), N = exLog(QF(r), zq(n)); if(B && N && B.d === 1 && N.d === 1) return [r, B.n, N.n]; } return null; };
/* =====================================================================
   THREE MORE KINDS OF ANSWER
     lexp   something to type that can have logarithms in it: 3 log₂ x − 1,
            or an expression in p and q. Marked by what it is worth; the
            form it was asked for (one logarithm, pulled apart) is a nudge
     slot   a sentence with places for numbers: log_□ □ = □. The numbers
            are there as tiles: click one and it goes to the next place
     pin    a ruler where every step multiplies: drag a mark along it
   ===================================================================== */
const SUBD = { 0:"₀", 1:"₁", 2:"₂", 3:"₃", 4:"₄", 5:"₅", 6:"₆", 7:"₇", 8:"₈", 9:"₉", a:"ₐ" };
const subT = b => String(b).split("").map(c => SUBD[c] || c).join("");
/* a key is [what is typed, what it shows, what it is called] */
const logKey = b => [b === "a" ? "log_a " : `log${subT(b)} `, `<span class="lg">log</span><sub>${isLt(b) ? it0(b) : b}</sub>`, `log base ${b}`], it0 = c => `<i class="lv">${c}</i>`;
const KEYL = { "+":["+", "+", "plus"], "-":["−", "−", "minus"], "(":["(", "(", "open bracket"], ")":[")", ")", "close bracket"], "/":["/", '<span class="ofr">/</span>', "divided by"], "^2":["²", "( )²", "squared"], "^3":["³", "( )³", "cubed"], "*":["×", "×", "times"], "½":["½", "½", "a half"] };
const keyOf = k => Array.isArray(k) ? k : KEYL[k] || [k, it0(k), k];
const isTyped = s => s.t === "lexp";
const saysHTML = s => { if(empty(s.vals[0])) return ""; const r = readLog(s.vals[0], s.base); return r.err ? "" : `Reads as ${EQ0(r.h)}`; };
const keysHTML = s => s.keys.length ? `<div class="eqKeys"><span class="ekB">${s.keys.map(k => { const [v, h, n] = keyOf(k); return `<button type="button" class="ek" data-ek="${esc(v)}" aria-label="${esc(n)}" title="${esc(n)}"><span>${h}</span></button>`; }).join("")}</span><span class="ekS" id="ekS" aria-live="polite">${saysHTML(s)}</span></div>` : "";
const tidyT = t => t.replace(/\^([2-6])(?!\d)/g, (m, d) => "⁰¹²³⁴⁵⁶"[d]).replace(/-/g, "−").replace(/log_?(\d+)(?=[\s(xypqa])/gi, (m, d) => "log" + subT(d)).replace(/log_a/gi, "logₐ");
function bindKeys(s){
  const card = $("qCard");
  card.querySelectorAll("[data-ek]").forEach(b => { b.addEventListener("mousedown", e => e.preventDefault()); b.addEventListener("click", () => {
    const inp = lastInput && card.contains(lastInput) && !lastInput.readOnly ? lastInput : card.querySelector("input[data-v]:not([readonly])"); if(!inp) return; const k = b.dataset.ek, v = inp.value, a = inp.selectionStart == null ? v.length : inp.selectionStart, z = inp.selectionEnd == null ? a : inp.selectionEnd;
    inp.value = v.slice(0, a) + k + v.slice(z); inp.focus({ preventScroll:true }); try{ inp.setSelectionRange(a + k.length, a + k.length); } catch(e){} tidyIn(inp, s); inp.classList.remove("right", "wrong"); }); });
}
function tidyIn(inp, s){ const v = inp.value, p = inp.selectionStart, n = tidyT(v); if(n !== v){ const c = tidyT(v.slice(0, p)).length; inp.value = n; try{ inp.setSelectionRange(c, c); } catch(e){} } s.vals[+inp.dataset.v] = inp.value; const e = $("ekS"); if(e) e.innerHTML = saysHTML(s); }
const typedHTML = (s, box) => `<div class="eqLine eqnL">${s.lab ? `<span class="ansW">${s.lab}</span>` : ""}${box(0)}</div>` + (isDone(s) ? "" : `${keysHTML(s)}<div class="typeHint">${s.hint || ""}</div>`);

/* ---------- something typed with logarithms ----------
   want: the answer as it would be typed · form "one" one logarithm · "apart" logarithms of single letters and numbers · "any" · letters: the ones it may use · slips [[as typed, message]] */
const LEXPQ = (o, want, spec) => itemOf(o, stepOf(o.cat, "lexp", Object.assign({ want, form:"any", slips:[], vals:[""], why:o.why, lab:"", letters:"xy", keys:[], hint:"" }, spec || {})));
function readLog(raw, base){
  const t = String(raw == null ? "" : raw).trim(); if(!t) return { err:PARSE_MSG.empty }; if(/=/.test(t)) return { err:"Leave out the equals sign." };
  try{ const a = GRM.parseExpr(GRM.lex(GRM.norm((base === "a" ? t.replace(/log\s*a(?=[\s(])/gi, "log_a") : t).replace(/log\s*₍?ₐ₎?/gi, "log_a ")))); return { a, h:GRM.tex(a) }; } catch(e){ return { err:e && e.message ? e.message : "I can’t read that part." }; }
}
/* what it is worth for five different sets of letters */
const ENVL = [[2.7, 1.9, 3.1, .7, 1.3], [5.3, 8.9, 1.7, 2.9, .4], [1.3, 4.7, 6.1, 1.1, 2.3], [7.9, 2.3, 2.3, 3.7, 5.9], [11.3, 6.7, 4.9, .3, 1.9]];
const evL = a => ENVL.map(v => { const env = { a:GRM.dec(String(v[2])), p:GRM.dec(String(v[3])), q:GRM.dec(String(v[4])) }; try{ return GRM.fnOf(a, env)(v[0], v[1]); } catch(e){ return NaN; } });
const sameV = (A, B) => A.every((v, i) => isFinite(v) && isFinite(B[i]) && Math.abs(v - B[i]) < 1e-7 * (1 + Math.abs(v)));
const unP = a => a[0] === "()" ? unP(a[1]) : a, logsIn = (a, L) => { L = L || []; if(a[0] === "log") L.push(a); a.slice(1).forEach(b => { if(Array.isArray(b)) logsIn(b, L); }); return L; }, opsIn = a => ["+", "-", "*", "/", "^", "sqrt"].includes(a[0]) || a.slice(1).some(b => Array.isArray(b) && opsIn(b));
function formL(form, a){
  const L = logsIn(a), b = unP(a);
  if(form === "one"){
    if(b[0] !== "log") return !L.length ? "" : L.length > 1 ? "That is equal to it. Now write it as one logarithm." : `That is equal to it. Now make it one logarithm with nothing in front: a number in front goes inside as a power.`;
    const n = unP(b[2]); if(!GRM.letters(n).size && opsIn(n) && !(n[0] === "/" && [n[1], n[2]].every(z => unP(z)[0] === "n") && gcdQ(GRM.val(unP(n[1])[1]), GRM.val(unP(n[2])[1])) === 1)) return "That is equal to it. Now work out the number inside.";
  }
  if(form === "apart"){
    const big = L.find(z => opsIn(unP(z[2]))); if(big) return `That is equal to it. But ${EQ0(GRM.tex(big))} can be pulled apart more.`;
    const wh = L.find(z => { const c = GRM.constOf(z, {}); return c && c.d === 1n || GRM.tex(unP(z[1])) === GRM.tex(unP(z[2])); }); if(wh) return `That is equal to it. But ${EQ0(GRM.tex(wh))} is a whole number: work it out.`;
  }
  return "";
}
function markLexpF(s, raw){
  if(empty(raw)) return { invalid:PARSE_MSG.empty }; const r = readLog(raw, s.base); if(r.err) return { invalid:r.err };
  const S = [...GRM.letters(r.a)], L = s.letters.split(""), odd = S.find(l => !L.includes(l) && !(l === "a" && s.base === "a")); if(odd) return { invalid:`There is no ${it0(odd)} in this question.` };
  const A = evL(r.a), W = evL(readLog(s.want).a);
  if(sameV(A, W)){ const n = s.form === "any" ? "" : formL(s.form, r.a); return n ? { nudge:n } : { ok:true }; }
  const sl = (s.slips || []).find(([t]) => sameV(evL(readLog(t).a), A)); return { ok:false, why:sl ? sl[1] : "" };
}
function markLexp(it, s){ const r = markLexpF(s, s.vals[0]); if(r.invalid || r.nudge) return r; return r.ok ? { ok:true, marks:[true] } : { ok:false, marks:[false], fix:`${r.why ? r.why + " " : ""}${s.why()}` }; }

/* ---------- a sentence with places for numbers ----------
   tiles: the numbers (or letters) · lines: [{ k:"log" | "pow", want:[base, power, number] }]. In a line log_b n = e the places are filled in the order they are read: base, number, power */
const SLOTQ = (o, tiles, lines, spec) => itemOf(o, stepOf(o.cat, "slot", Object.assign({ tiles:shuffle(tiles), lines, put:lines.map(() => [null, null, null]), at:[0, 0], why:o.why }, spec || {})));
const slOrd = k => k === "log" ? [0, 2, 1] : [0, 1, 2], SLN = ["the base", "the power", "the number"], SLC = ["b", "s", "n"];
function slotBox(s, l, p){
  const v = s.put[l][p], done = isDone(s), m = s.marks && s.marks[l * 3 + p] != null ? s.marks[l * 3 + p] ? " right" : " wrong" : "", on = !done && s.at && s.at[0] === l && s.at[1] === p, h = v == null ? "" : nH(s.tiles[v], s.dec);
  if(done && !s.last) return `<span class="slB show c${SLC[p]}">${nH(s.lines[l].want[p], s.dec)}</span>`;
  return `<button type="button" class="slB c${SLC[p]}${on ? " at" : ""}${v == null ? " none" : ""}${m}" data-sl="${l}|${p}"${done ? " disabled" : ""} aria-label="${esc(`${s.lines[l].k === "log" ? "Logarithm" : "Power"}, ${SLN[p]}: ${v == null ? "empty" : plainT(h)}`)}">${h || "&nbsp;"}</button>`;
}
const slotLine = (s, l) => { const B = p => slotBox(s, l, p); return `<div class="slL">${s.lines[l].k === "log" ? `<span class="lg">log</span><sub>${B(0)}</sub>${B(2)}<span class="slE">=</span>${B(1)}` : `${B(0)}<sup>${B(1)}</sup><span class="slE">=</span>${B(2)}`}</div>`; };
const slotInner = s => { const l = s.at ? s.at[0] : s.lines.length - 1; return `${s.lines.map((z, i) => slotLine(s, i)).join("")}${isDone(s) ? "" : `<div class="slT" role="group" aria-label="Numbers to put in">${s.tiles.map((v, i) => { const used = s.put[l].includes(i); return `<button type="button" class="slK" data-tk="${i}"${used ? " disabled" : ""}>${nH(v, s.dec)}</button>`; }).join("")}<button type="button" class="plotX" id="slX"${s.put.flat().some(v => v != null) ? "" : " disabled"}>Clear</button></div><div class="typeHint" aria-live="polite">${s.at ? `Click a number for ${SLN[s.at[1]]}${s.lines.length > 1 ? ` in the ${s.lines[s.at[0]].k === "log" ? "logarithm" : "power"}` : ""}. Click a place to change it.` : "Click a place to change it."}</div>`}`; };
const slotHTML = (it, s) => `<div class="slQ" id="slQ">${slotInner(s)}</div>`;
const slNext = s => { for(let l = 0; l < s.lines.length; l++) for(const p of slOrd(s.lines[l].k)) if(s.put[l][p] == null) return [l, p]; return null; };
function bindSlot(s){
  const el = $("slQ"), go = f => { el.innerHTML = slotInner(s); bind(); const n = f && el.querySelector(f); if(n && !n.disabled) n.focus({ preventScroll:true }); else { const k = el.querySelector(".slK:not([disabled])") || $("qCard").querySelector("[data-check]"); if(k) k.focus({ preventScroll:true }); } };
  const bind = () => {
    el.querySelectorAll("[data-tk]").forEach(b => b.addEventListener("click", () => { const a = s.at || slNext(s); if(!a) return; s.put[a[0]][a[1]] = +b.dataset.tk; s.marks = null; s.at = slNext(s); go(); }));
    el.querySelectorAll("[data-sl]").forEach(b => b.addEventListener("click", () => { const [l, p] = b.dataset.sl.split("|").map(Number); s.put[l][p] = null; s.marks = null; s.at = [l, p]; go(`[data-sl="${l}|${p}"]`); }));
    const x = $("slX"); if(x) x.addEventListener("click", () => { s.put = s.lines.map(() => [null, null, null]); s.marks = null; s.at = [0, 0]; go(); });
  }; if(!s.first && s.first !== false) s.at = slNext(s) || s.at; bind();
}
function markSlot(it, s){
  if(s.put.flat().some(v => v == null)) return { invalid:"Put a number in every place first." };
  const K = v => { const z = zq(v); return typeof z === "string" ? z : `${z.n}/${z.d}`; }, T = s.put.map(P => P.map(i => s.tiles[i])), marks = []; let bad = -1, tr = -1;
  s.lines.forEach((z, l) => { const ok = z.want.map((w, p) => K(w) === K(T[l][p])); ok.forEach(v => marks.push(v)); if(!ok.every(Boolean)){ if(bad < 0) bad = l; const [b, e, n] = T[l].map(zq); if(![b, e, n].some(v => typeof v === "string") && b.n > 0 && Math.abs(Math.pow(qv(b), qv(e)) - qv(n)) < 1e-9) tr = l; } });
  if(bad < 0) return { ok:true, marks }; if(tr >= 0) return { nudge:s.other || "That is true, but it isn’t the same fact as the one in the question. Keep the same base." };
  const [b, e, n] = T[bad], w = s.lines[bad].want, k = s.lines[bad].k, sw = K(e) === K(w[2]) && K(n) === K(w[1]), bw = K(b) !== K(w[0]);
  const msg = s.say ? s.say(T[bad], bad) : ""; return { ok:false, marks, fix:`${msg || (sw ? `The power and the number have changed places.` : bw && isLt(w[0]) ? `Which letter is the base?` : bw ? `${EQ0(k === "log" ? lgS(b, n, e) : pwS(b, e, n))} isn’t true. Start with the base: which number is multiplied by itself?` : "")} ${s.why()}`.trim() };
}

/* ---------- a mark to drag along a ruler ----------
   o.b, lo, hi · n: the number to place · tol in steps · at: where the mark starts */
const PINQ = (o, spec) => itemOf(o, stepOf(o.cat, "pin", Object.assign({ v:spec.at, tol:.24, why:o.why, fig:{} }, spec)));
const pinV = s => logV(zq(s.b), zq(s.n)), PINW = 560;
function pinHTML(it, s){
  const done = isDone(s), t = pinV(s), g = pinGeo(s), N = plainT(nH(s.n)), w = N.length * 10 + 18, tag = (v, c, a) => `<g ${a || ""} transform="translate(${f1q(g.X(v))} 0)"><path d="M0 ${g.y0 + g.h}V34" stroke="${c}" stroke-width="2.4"/><rect x="${-w / 2}" y="6" width="${w}" height="29" rx="9" fill="${c}"/><text y="27" font-size="19" text-anchor="middle" fill="#fff">${N}</text></g>`;
  const mk = done ? (s.last ? "" : tag(s.v, "#dc2626").replace("<text", '<text class="x"')) + tag(t, "#15803d") : `<g class="mkH" id="pinH" tabindex="0" role="slider" aria-label="The mark for ${N}" aria-valuemin="${s.lo}" aria-valuemax="${s.hi}" aria-valuenow="${r6(s.v)}" aria-valuetext="${esc(pinSay(s))}" transform="translate(${f1q(g.X(s.v))} 0)"><rect x="-26" y="0" width="52" height="${g.y0 + g.h}" fill="transparent"/><path d="M0 ${g.y0 + g.h}V34" stroke="${s.first === false ? "#dc2626" : "#db2777"}" stroke-width="2.4"/><rect class="dot" x="${-w / 2}" y="6" width="${w}" height="29" rx="9" fill="${s.first === false ? "#dc2626" : "#db2777"}"/><text y="27" font-size="19" text-anchor="middle" fill="#fff">${N}</text><path d="M${-w / 2 - 5} 20.500l-7 -6v12zM${w / 2 + 5} 20.500l7 -6v12z" fill="#db2777"/></g>`;
  return `<div class="plotQ pin${done ? " done" : ""}">${rulQ({ b:s.b, lo:s.lo, hi:s.hi, W:PINW, h:g.h, steps:true, pad:34, extra:() => mk, svgA:' id="pinS"', aria:`A ruler where every step is × ${plainT(nH(s.b))}. Drag the mark, or use the arrow keys.`, top:g.y0 })}${done ? "" : `<div class="plotF"><span>Drag the mark, or use the arrow keys.</span></div>`}</div>`;
}
const pinGeo = s => { const pad = 34, X = v => pad + (v - s.lo) / (s.hi - s.lo) * (PINW - 2 * pad); return { X, un:x => s.lo + (x - pad) / (PINW - 2 * pad) * (s.hi - s.lo), y0:52, h:44 }; };
const pinSay = s => { const a = Math.floor(s.v + 1e-9), n = i => plainT(nH(powQ(zq(s.b), i))); return Math.abs(s.v - Math.round(s.v)) < .02 ? `at ${n(Math.round(s.v))}` : `between ${n(a)} and ${n(a + 1)}, ${Math.round((s.v - a) * 100)} hundredths of a step past ${n(a)}`; };
function bindPin(s){
  const svg = $("pinS"), el = $("pinH"), g = pinGeo(s); let dr = null;
  const px = e => { const r = svg.getBoundingClientRect(), vb = svg.viewBox.baseVal, z = Math.min(r.width / vb.width, r.height / vb.height); return (e.clientX - r.left - (r.width - vb.width * z) / 2) / z; };
  const set = v => { s.v = clamp(Math.round(v * 50) / 50, s.lo, s.hi); s.moved = true; el.setAttribute("transform", `translate(${f1q(g.X(s.v))} 0)`); el.setAttribute("aria-valuenow", r6(s.v)); el.setAttribute("aria-valuetext", pinSay(s)); };
  svg.addEventListener("pointerdown", e => { const x = px(e), d = Math.abs(x - g.X(s.v)); e.preventDefault(); dr = { d:d < 34 ? g.X(s.v) - x : 0 }; try{ svg.setPointerCapture(e.pointerId); } catch(z){} svg.classList.add("drag"); if(d >= 34) set(g.un(x)); el.focus({ preventScroll:true }); });
  svg.addEventListener("touchstart", e => { if(e.touches.length === 1 && e.cancelable && Math.abs(px(e.touches[0]) - g.X(s.v)) < 40) e.preventDefault(); }, { passive:false });
  svg.addEventListener("pointermove", e => { if(dr) set(g.un(px(e) + dr.d)); });
  ["pointerup", "pointercancel"].forEach(k => svg.addEventListener(k, () => { dr = null; svg.classList.remove("drag"); }));
  svg.addEventListener("keydown", e => { const k = { ArrowLeft:-.05, ArrowDown:-.05, ArrowRight:.05, ArrowUp:.05, PageUp:1, PageDown:-1 }[e.key], h = { Home:s.lo, End:s.hi }[e.key]; if(k == null && h == null) return; e.preventDefault(); set(h != null ? h : s.v + k); });
}
function markPin(it, s){
  if(!s.moved) return { invalid:"Drag the mark along the ruler first." }; const t = pinV(s), d = s.v - t, a = Math.floor(t + 1e-9), n = i => nH(powQ(zq(s.b), i), dcB(s.b)), wh = isWh(t);
  if(Math.abs(d) <= s.tol && (wh || s.v > a - .001 && s.v < a + 1.001)) return { ok:true };
  if(wh) return { ok:false, fix:s.why() }; const out = s.v < a - .001 || s.v > a + 1.001;
  return { ok:false, fix:`${out ? `${nH(s.n)} is between ${n(a)} and ${n(a + 1)}. ` : `It is between ${n(a)} and ${n(a + 1)}, but closer to ${t - a > .5 ? n(a + 1) : n(a)}. `}${s.why()}` };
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
   WHAT POWER? — a logarithm is a power: log₂ 32 asks how many steps of
   × 2 take you from 1 to 32. Count them, say it both ways, find x, and
   place a logarithm between two whole numbers.
   ===================================================================== */
const VWP = { big:"Every step is × 10", cnt:"Count the steps", say:"Say it both ways", btw:"Between two marks", mir:"Swap the table" };
/* ---------- what is log₂ 32? ---------- */
const ASK = { sweet:[[2, 8], [2, 16], [2, 32], [3, 9], [3, 27], [5, 25], [10, 100], [10, 1000], [4, 16]], mild:[[2, 64], [2, 128], [3, 81], [5, 125], [4, 64], [10, 1e6], [6, 36], [7, 49]], medium:[[3, 243], [2, 256], [6, 216], [4, 256], [5, 625], [9, 729], [20, 400]], spicy:[[2, 1024], [3, 729], [12, 144], [15, 225], [8, 512], [11, 121]] };
const slipAsk = (b, n) => { const e = qv(eOf(b, n)); return [[n / b, `That is ${EQ0(`${vs(n)} ÷ ${b}`)}. Ask how many ${b}s are multiplied to make ${vs(n)}.`], [e + 1, `Start at 1. The first × ${b} is step 1.`], [e - 1, `Count again, starting at 1: ${walkW(b, e)}.`], [n, "That is the number. The logarithm is the power."], [b, "That is the base. The logarithm is the power."], [n * b, "That multiplies the base and the number."]]; };
function wpAsk(level){
  const [b, n] = pick(ASK[level]), e = eOf(b, n).n;
  return NUMQ(WPQ({ tab:2, b:String(b), n:String(n) }, { calc:false, cat:"wp-ask", key:"a" + b, start:"say", stop:"start", land:"hop", view:VWP.cnt, q:`What is ${lgE(b, n)}?`, why:() => `${EQ0(`${timesW(b, e)} = ${nH(n)}`)}. That is ${stpW(e)} of × ${b} from 1.` }), [F(e, { slips:slQ(e, slipAsk(b, n)) })], `${lg0(b, n)} = @0@`);
}
/* ---------- the steps on a ruler ---------- */
function wpStep(level){
  const [b, e] = pick({ sweet:[[2, 4], [3, 3], [5, 3], [10, 3], [2, 5], [4, 3]], mild:[[2, 6], [3, 4], [4, 3], [10, 5], [6, 3]], medium:[[5, 4], [3, 5], [7, 3]], spicy:[[6, 4], [9, 3], [3, 6]] }[level]), n = Math.pow(b, e), W = e > 4 ? 560 : 500;
  return NUMQ(WPQ({ tab:2, b:String(b), n:String(n) }, { calc:false, cat:"wp-step", key:"s" + b, start:"start", stop:"start", land:"hop", after:true, same:false, view:VWP.cnt, pic:rulQ({ b, lo:0, hi:e, W, hide:v => v >= e - .01, steps:true, stepQ:v => v === e, aria:`A ruler: ${walkW(b, e - 1).replace(/<[^>]+>/g, "")} and a missing number` }), q:"Every step multiplies by the same number. Fill in the boxes.", why:() => `Each step is × ${b}: ${walkW(b, e)}. It takes ${stpW(e)} to get to ${nH(n)}, so ${lgS(b, n, e)}.` }),
    [F(b, { al:"Each step multiplies by", slips:slQ(b, [[b * b - b, `Each step multiplies. What times ${b} is ${b * b}?`]]) }), F(n, { al:"The missing number", slips:slQ(n, [[n / b + b, `Each step multiplies by ${b}. It doesn’t add.`], [2 * n / b - n / b / b, "The steps multiply, so each jump is bigger than the one before."], [e, "That is how many steps. The missing number is above it."]]) }), F(e, { al:"The logarithm", slips:slQ(e, [[n, "That is the number. The logarithm counts the steps."], [e + 1, "Count the steps, not the marks."], [e - 1, "Count the last step as well."]]) })], `Each step is × @0@|? = @1@|<span class="lg">log</span><sub>${b}</sub> ? = @2@`);
}
/* ---------- × 10: how many times as big ---------- */
const WPIT = (() => { const L = []; if(WP) Object.values(WP.SETS).forEach(s => s.it.forEach(([nm, v]) => { const e = Math.log10(v); if(isWh(e) && v >= .001 && v <= 1e8) L.push({ nm, v, e:Math.round(e), w:s.w, u:s.u }); })); return L; })();
const bigN = v => v < 1 ? String(v) : nH(v), itN = (z, u) => z.u === "$" ? `$${bigN(z.v)}` : `${bigN(z.v)} ${z.u === "g" && z.v >= 1000 && u ? "g" : z.u}`;
const aA = nm => /^(the|one|full|Olympic|100|10|1000|Sydney|walking)/.test(nm) ? nm : `${/^[aeiou]/.test(nm) ? "an" : "a"} ${nm}`, HOWB = w => /mass/.test(w) ? "heavy" : /distance/.test(w) ? "far" : /price/.test(w) ? "expensive" : "big";
function wpTen(level){
  const G = {}; WPIT.forEach(z => { if(/mass|distance|price/.test(z.w)) (G[z.w] = G[z.w] || []).push(z); }); const tiny = level === "spicy", w = pick(tiny ? ["mass in grams"] : ["mass in grams", "mass in grams", "distance in metres", "price in dollars"]), P = [...new Map(G[w].map(z => [z.nm, z])).values()];
  const [a, z] = tryQ(() => { const A = pick(P), Z = pick(P); return [A, Z]; }, ([A, Z]) => { const d = Z.e - A.e; return d >= 1 && d <= 6 && (tiny ? A.e < 0 : A.e >= (level === "sweet" ? 0 : 1)); }) || [P[0], P[1]], d = z.e - a.e, t = Math.pow(10, d), how = HOWB(w), lo = Math.min(0, a.e), hi = Math.max(z.e, lo + 3), W = 540;
  const pic = rulQ({ b:10, lo, hi, W, pad:46, fs:hi - lo > 6 ? 12.5 : hi - lo > 5 ? 14.5 : 16, pin:[{ v:a.e, t:a.nm, c:RCOL.b }, { v:z.e, t:z.nm, c:RCOL.t }], aria:`A × 10 ruler with ${a.nm} at ${itN(a)} and ${z.nm} at ${itN(z)}` });
  const an = a.nm, zn = z.nm, q = `${w === "price in dollars" ? "Made-up prices, on" : `${cap(w)}, on`} a ruler where every step is × 10.`;
  if(level === "sweet") return NUMQ({ calc:false, cat:"wp-ten", key:"t" + z.nm, pic, q:`${q}<br>How many steps from the ${an} to the ${zn}, and how many times as ${how} is it?`, why:() => `It is ${stpW(d)} along, and each step is × 10: ${EQ0(`10${sup(d)} = ${nH(t)}`)}.` }, [F(d, { al:"Steps", slips:slQ(d, [[z.e, `Start counting at the ${an}, not at 1.`], [t, "That is how many times. The steps are the jumps on the ruler."]]) }), F(t, { al:"Times", slips:slQ(t, [[10 * d, "Each step multiplies by 10. The tens don’t add."], [z.v - a.v, "That is the difference. “How many times” asks for a multiplication."], [z.v, `Compare it with the ${an}, not with 1.`]]) })], `@0@ steps, @1@ times as ${how}`);
  return NUMQ({ calc:false, cat:"wp-ten", key:"t" + z.nm, pic, q:`${q}<br>How many times as ${how} as the ${an} is the ${zn}?`, why:() => `It is ${stpW(d)} along, and each step is × 10: ${EQ0(`10${sup(d)} = ${nH(t)}`)}.` }, [F(t, { slips:slQ(t, [[d, `That is how many steps. Each step is × 10, so ${stpW(d)} ${d === 1 ? "is" : "are"} ${EQ0(`10${sup(d)}`)}.`], [10 * d, "Each step multiplies by 10. The tens don’t add."], [z.v - a.v, "That is the difference. “How many times” asks for a multiplication."], [z.v, `Compare it with the ${an}, not with 1.`]]) })], `@0@ times`);
}
/* ---------- log of 1, of the base, and one more ---------- */
function wpOne(level){
  const b = pick({ sweet:[2, 3, 5, 10], mild:[4, 6, 7, 10], medium:[8, 9, 12, 20], spicy:[25, 13, 100, "1/2"] }[level]), fr = b === "1/2", k = level === "sweet" ? 3 : 2, n = powQ(zq(b), k);
  return NUMQ(WPQ({ tab:2, b:String(b), n:fr ? "1/4" : "1" }, { calc:false, cat:"wp-one", key:"o" + b, start:"say", stop:"say", land:"nx", view:VWP.cnt, q:`Find the three logarithms.`, why:() => `No steps from 1: ${pwS(b, 0, 1)}. One step lands on the base: ${pwS(b, 1, b)}. ${cap(stpW(k))}: ${pwS(b, k, n)}.` }),
    [F(0, { al:"The logarithm of 1", slips:slQ(0, [[1, `${lgE(b, 1)} asks for a power. Which power of ${nH(b)} is 1?`], [qv(zq(b)), "That is the base. Which power of it is 1?"]]) }), F(1, { al:"The logarithm of the base", slips:slQ(1, [[qv(zq(b)), "That is the base. The logarithm is the power."], [0, `A power of 0 makes 1.`]]) }), F(k, { al:"The last logarithm", slips:slQ(k, [[qv(n), "That is the number. The logarithm is the power."]]) })], `${lg0(b, 1)} = @0@|${lg0(b, b)} = @1@|${lg0(b, n)} = @2@`);
}
/* ---------- numbers below 1 ---------- */
const BACK = { sweet:[[2, "1/2"], [3, "1/3"], [2, "1/4"]], mild:[[2, "1/8"], [2, "1/16"], [3, "1/9"], [5, "1/5"], [5, "1/25"], [10, "0.1"], [10, "0.01"]], medium:[[3, "1/27"], [4, "1/16"], [10, "0.001"], [6, "1/36"], [2, "1/32"], [7, "1/49"]], spicy:[[4, "1/64"], [5, "1/125"], [10, "0.00001"], [3, "1/81"], [9, "1/81"]] };
function wpBack(level){
  const [b, n] = pick(BACK[level]), e = eOf(b, n).n, m = nH(powQ(zq(b), -e));
  return NUMQ(WPQ({ tab:2, b:String(b), n }, { calc:false, cat:"wp-back", key:"b" + b, start:"say", stop:"dir", land:"hop", view:VWP.cnt, q:`What is ${lgE(b, n)}?`, why:() => `${nH(n, dcB(b))} is below 1, so the steps go back: ÷ ${b} each time. ${EQ0(`${b}${sup(vs(e))} = ${dcB(b) ? nH(n, true) : FR(1, m)}`)}, so ${lgS(b, n, e)}.` }), [F(e, { slips:slQ(e, [[-e, `${EQ0(`${b}${sup(-e)}`)} is ${m}. For ${nH(n, dcB(b))} the steps go back from 1, so the power is negative.`], [1 / e, "The fraction is in the number, not in the power."], [e - 1, "Start at 1. The first step back is −1."], [e + 1, `Count again, starting at 1: ${walkW(b, e)}.`], [qv(zq(n)) / b, `Ask what power of ${b} it is. Don’t divide by ${b}.`], [qv(zq(n)), "That is the number. The logarithm is the power."]]) })], `${lg0(b, n)} = @0@`);
}
/* ---------- part of a step ---------- */
const PART = { mild:[[4, "2"], [9, "3"], [25, "5"], [100, "10"]], medium:[[8, "4"], [4, "8"], [8, "2"], [9, "27"], [27, "3"], [16, "4"], [4, "32"], [36, "6"], [16, "2"]], spicy:[[8, "1/4"], [9, "1/3"], [27, "9"], [16, "8"], [4, "1/8"], [25, "1/5"], [16, "1/2"], [8, "16"], [27, "1/3"], [32, "8"]] };
function wpPart(level){
  const [b, n] = pick(PART[level] || PART.medium), e = eOf(b, n), [r, B, N] = rootOf(b, n), v = qv(e);
  return NUMQ(WPQ({ tab:2, b:String(b), n }, { calc:false, cat:"wp-part", key:"p" + b, start:"say", stop:"small", land:"part", view:VWP.cnt, q:`What is ${lgE(b, n)}?`, why:() => `Both are powers of ${r}: ${pwS(r, B, b)} and ${pwS(r, N, n)}. One step of × ${b} is ${wordN(B)} small steps of × ${r}, so ${stpW(N)}${N < 0 ? " back" : ""} of × ${r} ${Math.abs(N) === 1 ? "is" : "are"} ${FR(vs(N), B)} of a step${Math.abs(v) > 1 ? "s" : ""}.`.replace("of a steps", "of a step") }),
    [F(v, { frac:true, simp:true, neg:true, slips:slQ(v, [[1 / v, `That is ${EQ0(lg0(n, b))}: the base and the number have changed places.`], [N, `That is ${EQ0(lg0(r, n))}. The base here is ${b}.`], [qv(zq(n)) / b, `That is ${EQ0(`${nH(n)} ÷ ${b}`)}. Which power of ${b} is it?`], [N - B, `Compare the powers of ${r} by dividing: ${EQ0(`${vs(N)} ÷ ${B}`)}.`], [-v, v < 0 ? `${nH(n)} is below 1, so the power is negative.` : `${nH(n)} is above 1, so the power is positive.`], [b / qv(zq(n)), `That is ${EQ0(`${b} ÷ ${nH(n)}`)}. Which power of ${b} is ${nH(n)}?`]]) })], `${lg0(b, n)} = @0@`);
}
/* ---------- a base below 1 ---------- */
function wpLow(level){
  const [b, n] = pick([["1/2", "8"], ["1/2", "4"], ["1/2", "1/8"], ["1/3", "9"], ["1/3", "1/9"], ["1/2", "16"], ["1/3", "27"], ["1/4", "16"], ["1/2", "1/32"], ["1/5", "25"]]), e = eOf(b, n).n, d = zq(b).d, up = qv(zq(n)) > 1;
  return NUMQ(WPQ({ tab:2, b, n }, { calc:false, cat:"wp-low", key:"l" + n, start:"say", stop:"dir", land:"hop", view:VWP.cnt, q:`What is ${lgE(b, n)}?`, why:() => `Each step is × ${nH(b)}, so the numbers get smaller. ${up ? `To get bigger, step back: ${EQ0(`${pwb(b)}${sup(vs(e))} = ${d}${sup(-e)} = ${nH(n)}`)}.` : `${cap(stpW(e))}: ${pwS(b, e, n)}.`}` }), [F(e, { slips:slQ(e, [[-e, up ? `${EQ0(`${pwb(b)}${sup(-e)}`)} is less than 1. Which way do you step to get ${nH(n)}?` : `Multiplying by ${nH(b)} makes it smaller, so these steps go forwards.`], [1 / e, "The fraction is in the base, not in the power."], [qv(zq(n)) * qv(zq(b)), `Ask which power of ${nH(b)} it is. Don’t multiply.`]]) })], `${lg0(b, n)} = @0@`);
}
/* ---------- the same fact, both ways ---------- */
const FACT = { sweet:[[2, 5, 32], [3, 4, 81], [5, 3, 125], [10, 4, 1e4], [6, 2, 36], [2, 6, 64], [4, 3, 64]], mild:[[2, -3, "1/8"], [5, 0, 1], [3, -2, "1/9"], [7, 2, 49], [10, -2, "0.01"], [4, -1, "1/4"], [2, 7, 128]], medium:[[9, "1/2", 3], [16, "1/4", 2], [4, -2, "1/16"], [25, "1/2", 5], [8, "2/3", 4], [8, "1/3", 2]], spicy:[["m", "p", "q"], ["c", "k", "h"], ["w", "t", "r"], [4, "-3/2", "1/8"], ["1/2", -4, 16], [27, "2/3", 9]] };
const factW = ([b, e, n]) => `${pwS(b, e, n)} and ${lgS(b, n, e)} say the same thing: the base is ${nH(b)}, and the logarithm is the power.`;
const spareT = ([b, e, n]) => { if(isLt(b)) return null; const V = [b, e, n].map(v => qv(zq(v))), c = [V[0] * V[1], V[0] + V[1], 2 * V[2], 6, 7].map(r6).find(v => Number.isInteger(v) && v > 1 && v < 2e4 && !V.some(x => near0(x, v)) && ![[V[0], v], [v, V[1]], [v, V[2]], [V[1], v]].some(([x, y]) => near0(Math.pow(x, y), V[2]) || near0(Math.pow(V[0], v), V[2]))); return c || null; };
function wpBoth(level){
  const f = pick(FACT[level]), [b, e, n] = f, dec = dcB(b), two = level === "sweet" || level === "medium" && Math.random() < .5, from = Math.random() < .55 ? "pow" : "log", sp = level === "sweet" ? null : spareT(f), T = f.concat(sp == null ? [] : [sp]), M = WPQ({ tab:3, b:String(b), e:String(e), n:String(n), from:two ? "pow" : from }, { cat:"wp-both", key:"f" + b, start:"base", stop:"base", land:"wr", view:VWP.say });
  if(two) return SLOTQ(Object.assign(M, { mq:null, q:`${nH(b)}, ${nH(e)} and ${nH(n, dec)} make a true fact. Put them in both sentences.`, why:() => factW(f) }), f, [{ k:"pow", want:f }, { k:"log", want:f }], { dec });
  return SLOTQ(Object.assign(M, { q:from === "pow" ? `Write ${pwS(b, e, n)} as a logarithm.` : `Write ${lgS(b, n, e)} as a power.`, why:() => factW(f) }), T, [{ k:from === "pow" ? "log" : "pow", want:f }], { dec });
}
/* ---------- which one says the same? ---------- */
const tru = (b, e, n) => [b, e, n].some(isLt) ? false : near0(Math.pow(qv(zq(b)), qv(zq(e))), qv(zq(n)));
function wpSay(level){
  const f = pick(FACT[level === "medium" ? "mild" : level]), [b, e, n] = f, dec = dcB(b), lt = isLt(b), asLog = Math.random() < .5, P = (x, y, z, w) => tru(x, y, z) ? null : [pwS(x, y, z), w], L = (x, y, z, w) => tru(x, y, z) ? null : [lgS(x, z, y), w];
  const o = asLog ? optsD([[lgS(b, n, e)], L(b, n, e, `That says ${EQ0(pw0(b, n))} makes ${nH(e)}. The power is ${nH(e)}, and it stands alone.`), L(e, b, n, `That has ${nH(e)} as the base. The base of the power is ${nH(b)}.`), L(n, b, e, `That has ${nH(n, dec)} as the base. The base of the power is ${nH(b)}.`), L(n, e, b, `That has ${nH(n, dec)} as the base. The base of the power is ${nH(b)}.`)]) : optsD([[pwS(b, e, n)], P(e, b, n, `The small number of the logarithm is the base, so the base is ${nH(b)}.`), P(b, n, e, `The logarithm is the power, and here that is ${nH(e)}.`), P(n, e, b, `${nH(n, dec)} is the number you end up with. The base is ${nH(b)}.`), lt ? null : [EQ0(`${nH(b)} × ${!lt && qv(zq(e)) < 0 ? `(${nH(e)})` : nH(e)} = ${nH(n, dec)}`), `A logarithm is about powers, not about multiplying ${nH(b)} by ${nH(e)}.`]]);
  return MC(WPQ({ tab:3, b:String(b), e:String(e), n:String(n), from:asLog ? "pow" : "log" }, Object.assign({ cat:"wp-say", key:"f" + b, start:"base", stop:"base", land:"wr", two:true, view:VWP.say, q:`Which one says the same as ${asLog ? pwS(b, e, n) : lgS(b, n, e)}?`, why:() => factW(f) }, o)));
}
/* ---------- find x ---------- */
const FINDX = { mild:[["n", 2, 5], ["n", 3, 4], ["n", 10, 3], ["n", 5, 3], ["b", 7, 2], ["b", 4, 3], ["b", 10, 4], ["b", 6, 2]], medium:[["n", 2, -3], ["n", 9, "1/2"], ["n", 10, -2], ["n", 16, "1/2"], ["b", 5, 3], ["b", 2, 5], ["b", 3, 4], ["n", 7, 0], ["b", 4, -1]], spicy:[["n", 8, "2/3"], ["n", 4, "3/2"], ["n", 4, "-1/2"], ["n", "1/2", -3], ["b", 9, "1/2"], ["b", 5, -2], ["b", 3, -3], ["n", 27, "2/3"], ["b", 49, "1/2"]] };
function wpX(level){
  const [k, b, e] = pick(FINDX[level] || FINDX.mild), E = zq(e), N = logPow(b, E), fr = N.d > 1, bv = qv(zq(b)), nv = qv(N), ev = qv(E), ht = fr;
  const eqn = k === "n" ? EQ0(`${lgr(b, X_)} = ${nH(e)}`) : EQ0(`<span class="lg">log</span><sub>${X_}</sub>\u202f${nH(N)} = ${nH(e)}`), pw = k === "n" ? EQ0(`${X_} = ${pw0(b, e)}`) : EQ0(`${X_}${sup(nH(e))} = ${nH(N)}`), A = k === "n" ? nv : bv;
  const sl = k === "n" ? [[bv * ev, `${EQ0(`${nH(b)} × ${nH(e)}`)} isn’t what the logarithm says. It says ${pw}.`], [Math.pow(ev, bv), `The base is ${nH(b)}, not ${nH(e)}.`], [ev < 0 ? -Math.pow(bv, -ev) : null, `A negative power doesn’t make a negative number: it goes back from 1, to a fraction.`], [ev < 0 ? Math.pow(bv, -ev) : null, `That is ${EQ0(pw0(b, negQ(E)))}. The power here is ${nH(e)}.`], [E.d > 1 ? bv * E.n : null, `The power is ${nH(e)}.`], [ev / bv, `Write it as a power first: ${pw}.`]] : [[nv / ev, `${EQ0(`${X_} × ${nH(e)}`)} isn’t what the logarithm says. It says ${pw}.`], [nv * ev, `Write it as a power first: ${pw}.`], [Math.pow(nv, ev), `The base is what is not known: ${pw}.`], [Math.sqrt(nv), `Which number to the power of ${nH(e)} is ${nH(N)}?`], [1 / bv, `Check it: ${EQ0(`${pwb(QF(zq(b).d, zq(b).n))}${sup(nH(e))}`)} is ${nH(QF(N.d, N.n))}.`], [-bv, "The base of a logarithm is more than 0."]];
  return NUMQ(WPQ({ tab:3, b:String(b), e:String(e), n:N.d > 1 ? `${N.n}/${N.d}` : String(N.n), from:"log", un:k }, { calc:false, cat:"wp-x", key:"x" + k + b, start:"wr", stop:"wr", land:"x", view:VWP.say, q:`Find ${X_}: ${eqn}`, why:() => `As a power it says ${pw}. So ${EQ0(`${X_} = ${nH(k === "n" ? N : b)}`)}${k === "n" ? "" : `, because ${pwS(b, e, N)}`}.` }), [F(A, { frac:k === "n" && ht, slips:slQ(A, sl) })], `${X_} = @0@`);
}
/* ---------- does it have a value? ---------- */
const NONE = { sweet:[["2", "8", 1], ["5", "0", 0], ["10", "-10", 0], ["3", "1", 1], ["2", "1/2", 1]], medium:[["2", "1/8", 1], ["3", "0", 0], ["2", "-4", 0], ["10", "1", 1], ["2", "5", 1], ["5", "-1", 0], ["10", "0.01", 1], ["4", "2", 1]], spicy:[["1/2", "8", 1], ["9", "1/3", 1], ["5", "0", 0], ["3", "-9", 0], ["1", "5", 0], ["10", "0.7", 1], ["2", "-1/2", 0], ["7", "20", 1], ["-2", "4", 0]] };
const noV = (b, n) => qv(zq(b)) === 1 ? `Every power of 1 is 1, so 1 can’t be a base.` : qv(zq(b)) < 0 ? "The base has to be more than 0." : qv(zq(n)) === 0 ? `No power of ${nH(b)} is 0: the steps back get closer and closer to 0, and never arrive.` : `No power of ${nH(b)} is negative.`;
function wpNone(level){
  const B = NONE[level] || NONE.medium, Y = shuffle(B.filter(z => z[2])).slice(0, 2), N = shuffle(B.filter(z => !z[2])).slice(0, 2), H = ([b, n]) => EQ0(lgp(b) + (qv(zq(n)) < 0 ? `(${nH(n)})` : nH(n, b === "10")));
  return SORTQ({ cat:"wp-none", key:"n", q:"Which of these have a value? It doesn’t have to be a whole number.", nudge:"Ask: is there a power of the base that makes it?", why:() => N.map(z => noV(z[0], z[1])).filter((v, i, a) => a.indexOf(v) === i).join(" ") + ` Any number above 0 has a logarithm${Y.some(z => qv(zq(z[1])) < 1) ? ", even when it is below 1" : ""}.` }, Y.concat(N).map(z => [H(z), z[2] ? "y" : "n"]), [["y", "Has a value"], ["n", "No value"]]);
}
/* ---------- between two whole numbers ---------- */
const BTW = { sweet:[[2, 10], [2, 20], [3, 20], [10, 50], [10, 300], [2, 5], [5, 60], [2, 50]], mild:[[2, 100], [3, 50], [10, 4000], [5, 90], [4, 30], [3, 100], [10, 7], [6, 100]], medium:[[2, 200], [7, 100], [3, 500], [5, 300], [10, 65000], [4, 500], [6, 5]], spicy:[[2, "0.3"], [10, "0.05"], [3, "0.2"], [2, "0.1"], [10, "0.4"], [5, "0.1"]] };
const btwOf = (b, n) => { const a = Math.floor(logV(zq(b), zq(n)) + 1e-9); return [a, powQ(zq(b), a), powQ(zq(b), a + 1)]; };
const whyBtw = (b, n) => { const [a, p, q] = btwOf(b, n); return `${nH(n, true)} is between ${nH(p, dcB(b))} and ${nH(q, dcB(b))}. Those are ${EQ0(pw0(b, a))} and ${EQ0(pw0(b, a + 1))}, so ${EQ0(lgr(b, nH(n, true)))} is between ${vs(a)} and ${vs(a + 1)}.`; };
function wpBtw(level){
  const [b, n] = pick(BTW[level]), [a, p, q] = btwOf(b, n), oth = pick(BTW.sweet.filter(z => z[0] !== b)), H = lgr(b, nH(n, true)), M = WPQ({ tab:4, b:String(oth[0]), n:String(oth[1]) }, { start:"btw", stop:"last", only:["btw", "half", "tenth"], view:"Another one" });
  return NUMQ(Object.assign(M, { calc:false, cat:"wp-btw", key:"w" + b, q:`${EQ0(H)} is between two whole numbers that are next to each other. Which two?`, why:() => whyBtw(b, n) }), [F(a, { al:"The smaller one", neg:a < 0, slips:slQ(a, [[qv(p), `${nH(p, true)} is the power of ${b} just below ${nH(n, true)}. Which power is it?`], [a - 1, `${EQ0(`${b}${sup(vs(a))}`)} is still less than ${nH(n, true)}.`], [a < 0 ? -a - 1 : null, `${nH(n, true)} is below 1, so its logarithm is negative.`]]) }), F(a + 1, { al:"The bigger one", neg:a < 0, slips:slQ(a + 1, [[qv(q), `${nH(q, true)} is the power of ${b} just above ${nH(n, true)}. Which power is it?`], [a + 2, "They are next to each other."], [a < 0 ? -a : null, "Below 1, the steps go back."]]) })], `@0@ &lt; ${H} &lt; @1@`);
}
/* ---------- place it on the ruler ---------- */
const PINB = { sweet:[[2, 10, 0, 5], [2, 24, 0, 5], [3, 20, 0, 4], [10, 50, 0, 3], [2, 6, 0, 5]], mild:[[2, 11, 0, 5], [3, 45, 0, 5], [10, 300, 0, 4], [5, 60, 0, 4], [10, 20, 0, 3], [2, 40, 0, 6]], medium:[[2, 9, 0, 5], [3, 14, 0, 4], [10, 7, 0, 3], [10, 2000, 0, 4]], spicy:[[2, "0.3", -3, 2], [10, "0.05", -3, 1], [3, "0.5", -2, 2]] };
function wpPin(level){
  const [b, n, lo, hi] = pick(PINB[level]), v = logV(zq(b), zq(n)), a = Math.floor(v), [, p, q] = btwOf(b, n), oth = pick(BTW.sweet.filter(z => z[0] !== b)), mid = Math.sqrt(qv(p) * qv(q)), ab = qv(zq(n)) > mid, lab = nH(n, true);
  return PINQ(WPQ({ tab:4, b:String(oth[0]), n:String(oth[1]) }, { cat:"wp-pin", key:"w" + b, start:"btw", stop:"last", only:["btw", "half", "tenth"], view:"Another one", q:`On this ruler every step is × ${b}. Drag the mark to where ${lab} goes. What does that say about ${EQ0(lgr(b, lab))}?`, why:() => `Half a step past ${nH(p, true)} is about ${mid > 10 ? Math.round(mid) : r6(rd(mid, mid < 1 ? 2 : 1))}, so ${lab} is ${Math.abs(v - a - .5) < .09 ? "about half-way" : ab ? "more than half-way" : "less than half-way"}. ${apx(lgr(b, lab), fxN(v, 1))}.` }), { b, n:zq(n), lo, hi, at:lo + (v - lo > (hi - lo) / 2 ? .5 : hi - lo - .5) });
}
/* ---------- to the nearest tenth, from a table of powers ---------- */
const TABB = [[2, 10], [2, 20], [2, 12], [2, 6], [2, 11], [3, 20], [3, 5], [5, 40], [2, 7], [3, 50], [2, 25], [10, 3], [10, 30], [10, 200], [5, 12]].filter(([b, n]) => { const f = Math.log(n) / Math.log(b) * 10; return Math.abs(f - Math.round(f)) < .36; });
function wpTab(level){
  const [b, n] = pick(TABB.filter(z => level === "spicy" ? z[0] !== 2 : true)), v = Math.log(n) / Math.log(b), t = rd(v, 1), k0 = Math.round((t + pick([-.2, -.1])) * 10), T = [0, 1, 2, 3].map(i => (k0 + i) / 10), V = T.map(x => Math.pow(b, x)), sf = x => x >= 100 ? x.toFixed(0) : x >= 10 ? x.toFixed(1) : x.toFixed(2), c = V.reduce((m, x, i) => Math.abs(T[i] - t) < 1e-9 ? i : m, 0);
  return NUMQ({ calc:false, cat:"wp-tab", key:"g" + n, q:`Use the table. What is ${EQ0(lg0(b, n))} to the nearest tenth?${tabQ("Power", T.map(x => x.toFixed(1)), EQ0(`${b}${sup("power")}`), V.map(sf))}`, why:() => `${EQ0(`${b}${sup(t.toFixed(1))}`)} is about ${sf(V[c])}, the closest to ${n}. So ${apx(lg0(b, n), t.toFixed(1))}.` }, [F(t, { dp:1, slips:slQ(t, T.filter(x => Math.abs(x - t) > .01).map(x => [x, `${EQ0(`${b}${sup(x.toFixed(1))}`)} is about ${sf(Math.pow(b, x))}. One of the others is closer to ${n}.`]).concat([[r6(+sf(V[c])), "That is the number in the table. The logarithm is the power above it."], [n / b, `That is ${EQ0(`${n} ÷ ${b}`)}.`]])) })], `${lg0(b, n)} ≈ @0@`);
}
/* ---------- from a logarithm to its number ---------- */
function wpInv(level){
  const [b, a] = pick({ medium:[[2, 3], [2, 4], [10, 2], [10, 1], [3, 2]], spicy:[[10, 3], [2, 5], [3, 3], [5, 2], [4, 2], [2, -2]] }[level] || [[2, 3], [10, 2]]), v = a + .5, p = qv(powQ(zq(b), a)), q = p * b, mid = (p + q) / 2, G = Math.sqrt(p * q), hs = r6(rd(G, G > 100 ? 0 : G < 1 ? 2 : 1));
  const f = x => nH(x < 1 ? `${1}/${Math.round(1 / x)}` : x), md = p < 1 ? null : r6(mid);
  const rows = [rowNum("It is more than", p, { frac:p < 1, slips:slQ(p, [[a, `That is the logarithm. The number is ${EQ0(pw0(b, a))}.`], [b * a, `${EQ0(pw0(b, a))} is a power, not ${EQ0(`${b} × ${vs(a)}`)}.`]]) }), rowNum("and less than", q, { frac:q < 1, slips:slQ(q, [[a + 1, `That is the logarithm. The number is ${EQ0(pw0(b, a + 1))}.`], [b * (a + 1), `${EQ0(pw0(b, a + 1))} is a power, not ${EQ0(`${b} × ${vs(a + 1)}`)}.`]]) })];
  if(md != null) rows.push({ lab:`Compared with ${vs(md)}, it is`, opts:[["l", "less"], ["e", "equal"], ["m", "more"]], ans:"l", whys:{ e:`Half-way along the ruler isn’t half-way between the numbers: each step multiplies.`, m:`Half a step from ${f(p)} is × ${EQ0(RAD(b))}, about ${hs}.` } });
  return FORMQ(WPQ({ tab:4, b:"2", lv:b === 2 && a === 4 ? 3.6 : 4.6 }, { cat:"wp-inv", key:"i" + b, start:"btw", stop:"last", only:["btw", "half", "inx"], view:"Another one", calc:false, q:`${EQ0(`${lgr(b, X_)} = ${fxN(v, 1)}`)}. What can you say about ${X_} without a calculator?`, why:() => `${EQ0(pw0(b, a))} is ${f(p)} and ${EQ0(pw0(b, a + 1))} is ${f(q)}.${md != null ? ` Half a step past ${f(p)} is about ${hs}, not ${vs(md)}.` : ""}` }), rows);
}
/* ---------- which is greatest? ---------- */
const CMPQ = { medium:[[[2, 30], [3, 30], [5, 30], [10, 30]], [[2, 20], [10, 500], [3, 8], [5, 20]], [[2, 50], [3, 50], [10, 50], [7, 50]], [[3, 100], [2, 7], [10, 900], [5, 100]], [[2, 9], [3, 90], [10, 90], [5, 30]]], spicy:[[[2, "0.3"], [10, "0.5"], [3, "0.05"], [5, "0.01"]], [["1/2", 10], [2, 3], [10, 5], [3, 1]], [[2, 1000], [10, 1e6], [3, 100], [5, 500]], [[4, 50], [2, 9], [9, 100], [3, 20]], [[2, "0.1"], ["1/2", "0.1"], [10, "0.1"], [3, 2]]] };
function wpCmp(level){
  const L = pick(CMPQ[level] || CMPQ.medium), V = L.map(([b, n]) => logV(zq(b), zq(n))), least = level === "spicy" && Math.random() < .5, k = V.indexOf((least ? Math.min : Math.max)(...V)), W = V.map((v, i) => { const [b, n] = L[i], H = EQ0(lgr(b, nH(n, true))); return isWh(v) ? `${H} is exactly ${vs(Math.round(v))}` : `${H} is between ${vs(Math.floor(v))} and ${vs(Math.floor(v) + 1)}`; }), same = L.every(z => z[1] === L[0][1]), R = [k].concat([0, 1, 2, 3].filter(i => i !== k));
  return MC({ cat:"wp-cmp", key:"c", two:true, q:`Which is the ${least ? "least" : "greatest"}? You don’t need a calculator.`, opts:R.map(i => EQ0(lgr(L[i][0], nH(L[i][1], true)))), whys:R.map(i => i === k ? null : `${W[i]}.`), why:() => `${W[k]}.${same ? ` With a smaller base it takes more steps to get to ${nH(L[0][1])}.` : ` The others are all ${least ? "greater" : "less"}.`}` });
}
/* ---------- spot the mistake ---------- */
const MIS_WP = {
  mul:() => { const [b, n] = pick([[2, 16], [2, 32], [5, 25], [10, 100], [3, 27]]); return { q:`${lgE(b, n)} is ${n / b}, because ${EQ0(`${b} × ${n / b} = ${n}`)}`, L:[["A logarithm asks for a power, not for what to multiply by"], [`${EQ0(`${b} × ${n / b}`)} isn’t ${n}`, "It is. But that isn’t the question a logarithm asks."], [`The answer should be ${n}, because the logarithm is the number`, "The logarithm is the power."]], w:whyLg(b, n) }; },
  one:() => { const b = pick([3, 5, 7, 8]); return { q:`${lgE(b, 1)} is ${1}, because you start at 1`, L:[["Starting at 1 takes no steps, so it is 0"], [`It should be ${b}, because the base is ${b}`, `${pwS(b, 1, b)}, not 1.`], [`There is no power of ${b} that is 1`, `There is: ${pwS(b, 0, 1)}.`]], w:whyLg(b, 1) }; },
  mark:() => { const b = pick([2, 3]), e = pick([3, 4]), n = Math.pow(b, e); return { q:`${lgE(b, n)} is ${e + 1}, because ${walkW(b, e)} is ${wordN(e + 1)} numbers`, L:[["Count the steps between the numbers, not the numbers"], ["The list should start at 0", "Every number is made by multiplying, starting at 1."], [`The list should start at ${b}, so it is ${e + 2}`, "Count the steps from 1."]], w:whyLg(b, n) }; },
  neg:() => { const [b, n, e] = pick([[2, "1/8", -3], [5, "1/25", -2], [3, "1/9", -2]]); return { q:`${lgE(b, n)} doesn’t exist, because ${nH(n)} is less than 1`, L:[["You can step back from 1, and that gives a negative power"], ["The base has to be less than the number", "The base can be bigger: a power below 1 or below 0 makes a smaller number."], [`It exists, and it is ${FR(1, -e)}`, `${EQ0(`${b}${sup(FR(1, -e))}`)} is more than 1.`]], w:whyLg(b, n) }; },
  zero:() => { const b = pick([2, 5, 10]); return { q:`${lgE(b, 0)} is 0`, L:[[`No power of ${b} is 0`], ["It is 1", `${pwS(b, 1, b)}, not 0.`], [`It is ${vs(-1)}`, `${pwS(b, -1, b === 10 ? "0.1" : `1/${b}`)}, not 0.`]], w:`${pwS(b, 0, 1)}, and every step back divides by ${b}. It gets closer and closer to 0, and never arrives.` }; },
  sw:() => { const [b, e, n] = pick([[2, 5, 32], [3, 4, 81], [4, 3, 64], [10, 3, 1000]]); return { q:`${pwS(b, e, n)}, so ${EQ0(`${lg0(e, n)} = ${b}`)}`, L:[[`The base of the power is ${b}, so the base of the logarithm is ${b}`], [`${pwS(b, e, n)} isn’t true`, "It is true. The mistake is in the logarithm."], [`It should be ${EQ0(`${lg0(b, e)} = ${n}`)}`, "The logarithm is the power, so the power stands alone."]], w:`It should be ${lgS(b, n, e)}.` }; },
  part:() => { const [b, n, r, t, e] = pick([[9, 3, "a third", "1/3", "1/2"], [8, 2, "a quarter", "1/4", "1/3"], [25, 5, "a fifth", "1/5", "1/2"]]); return { q:`${lgE(b, n)} is ${nH(t)}, because ${n} is ${r} of ${b}`, L:[[`It asks which power of ${b} is ${n}, not what fraction of it`], [`${n} isn’t ${r} of ${b}`, "It is. But a logarithm asks for a power."], ["It has no value, because the base is bigger than the number", `It has: ${pwS(b, e, n)}.`]], w:whyLg(b, n) }; },
  half:() => ({ q:`${lgE(2, 12)} is exactly 3.5, because 12 is half-way between 8 and 16`, L:[["Each step multiplies, so half a step from 8 is × √2, and that is about 11.3"], ["12 isn’t half-way between 8 and 16", "It is, on an ordinary ruler. On this ruler the steps multiply."], ["It should be between 4 and 5", `${pwS(2, 4, 16)}, and that is already more than 12.`]].map(z => [z[0].replace("√2", RAD(2)), z[1]]), w:`${apx(lg0(2, 12), "3.585")}: a little more than 3.5.` }),
  low:() => { const [b, n, e] = pick([["1/2", 8, -3], ["1/3", 9, -2]]); return { q:`${lgE(b, n)} is ${-e}`, L:[[`${EQ0(`${pwb(b)}${sup(-e)}`)} is ${nH(`1/${n}`)}, not ${n}`], [`${n} isn’t a power of ${nH(b)}`, `It is: ${pwS(b, e, n)}.`], ["The base can’t be a fraction", "It can be any number above 0 except 1."]], w:`Multiplying by ${nH(b)} makes numbers smaller, so to get to ${n} you step back: ${lgS(b, n, e)}.` }; },
  sgn:() => { const [b, e, n] = pick([[2, -3, "1/8"], [5, -2, "1/25"], [3, -2, "1/9"]]); return { q:`${EQ0(`${lgr(b, X_)} = ${vs(e)}`)}, so ${EQ0(`${X_} = ${vs(-Math.pow(b, -e))}`)}`, L:[["A negative power makes a fraction, not a negative number"], [`${X_} should be ${vs(b * e)}`, `The base is raised to the power. It isn’t multiplied by it.`], ["The logarithm can’t be negative", "It can: the number is then between 0 and 1."]], w:`${EQ0(`${X_} = ${b}${sup(vs(e))} = ${nH(n)}`)}.` }; }
};
const MISL_WP = { sweet:["mul", "one", "mark", "sw"], mild:["neg", "one", "sw", "mark", "zero"], medium:["part", "zero", "neg", "sgn", "half"], spicy:["half", "low", "part", "sgn"] };
const wpMis = misQ("wp-mis", MIS_WP, MISL_WP);
/* =====================================================================
   THE PAPERS — ten a level, in the order of the lesson. The ladder is
   what has to be noticed, not bigger numbers: Sweet, one idea and its
   picture; Mild, numbers below 1 and the first mistakes; Medium, part of
   a step, and a law to choose; Spicy, a base below 1, letters, and two
   ideas at once.
   ===================================================================== */
const PLANS_Q = {};
const ANY = (...f) => lv0 => pick(f)(lv0);
if(typeof wpAsk === "function") PLANS_Q.wp = {
  sweet:[wpAsk, wpTen, wpStep, wpBoth, wpBtw, wpOne, wpSay, wpAsk, wpPin, wpMis],
  mild:[wpAsk, wpBoth, wpBack, wpOne, wpX, wpTen, wpBtw, wpSay, wpPin, wpMis],
  medium:[wpPart, wpX, wpNone, wpBtw, wpTab, wpBoth, wpBack, wpCmp, wpInv, wpMis],
  spicy:[wpLow, wpPart, wpX, wpNone, wpCmp, wpInv, wpTab, wpBoth, wpPin, wpMis]
};
if(typeof lwSlide === "function") PLANS_Q.lw = {
  sweet:[lwSlide, lwAdd, lwLen, lwSub, lwVal, lwIdx, lwPow, lwRes, lwTest, lwMis],
  mild:[lwSlide, lwOne, lwPow, lwVal, lwIdx, lwMiss, lwRes, lwApart, lwTrue, lwMis],
  medium:[lwVal, lwTog, lwApart, lwLen, lwMiss, lwRes, lwTrue, lwPq, lwTest, lwMis],
  spicy:[lwApart, lwTog, lwPq, lwVal, lwRes, lwMiss, lwTrue, lwLen, lwTest, lwMis]
};
if(typeof geTab === "function") PLANS_Q.ge = {
  sweet:[geTab, gePick, gePow, geLog, geSc, geUp, gePlot, geFeat, geWhy, geMis],
  mild:[geTab, gePlot, geFeat, geLog, gePow, geLaw, geSc, geBase, ANY(gePick, geWhy), geMis],
  medium:[gePick, geBase, geTake, geNext, geLaw, ANY(geLog, gePow), geScb, ANY(geFeat, geWhy), geGrow, geMis],
  spicy:[geBase, gePick, geTake, geGrow, geLaw, geScb, geSc, geFar, gePow, geMis]
};
if(typeof mxSci === "function") PLANS_Q.mx = { sweet:[mxSci, mxIdx, mxDbl], mild:[mxIdx, mxSci, mxHalf], medium:[mxIdx, mxRoot, mxInt, mxDig], spicy:[mxRoot, mxDig, mxInt, mxHalf] };
/* the mixed quiz: which paper each question comes from (mx: only here) */
const MIXPAT = { sweet:["wp", "lw", "mx", "ge", "wp", "lw", "mx", "ge", "wp", "lw"], mild:["wp", "mx", "lw", "ge", "wp", "mx", "lw", "ge", "wp", "ge"], medium:["mx", "wp", "lw", "ge", "mx", "lw", "ge", "wp", "mx", "ge"], spicy:["mx", "lw", "ge", "wp", "mx", "ge", "lw", "mx", "wp", "ge"] };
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
  const tryMake = f => { let last = null; for(let t = 0; t < 14; t++){ try{ const it = f(level); if(!it) continue; if(seen.has(sigOf(it))) continue; last = it; if(t < 10 && it.key && keys[it.key]) continue; return it; } catch(e){ if(window.__LGQ_DEBUG__) console.error(e); } } return last; };
  const take = it => { if(!it) return; seen.add(sigOf(it)); if(it.key) keys[it.key] = 1; items.push(it); };
  if(CFG.scope === "mix"){
    const left = {}; [...new Set(MIXPAT[level])].forEach(k => { left[k] = shuffle(PLANS_Q[k][level]); });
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
  if(s.t === "lexp") return markLexp(it, s);
  if(s.t === "slot") return markSlot(it, s);
  if(s.t === "pin") return markPin(it, s);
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
  return `<div class="plotQ${done ? " done" : ""}">${gridF(Object.assign({}, s.plane, { cls:"plotS", svgA:` id="plotS" tabindex="${done ? -1 : 0}"`, aria:s.plane.aria || "A grid to click on. Use the arrow keys and Enter to place a point." }), s.lay, `<g id="plotG">${plotInner(s)}</g>`)}`
    + (done ? "" : `<div class="plotF"><span id="plotM">${plotMsg(s)}</span><button type="button" class="plotX" id="plotX"${s.pts.length ? "" : " disabled"}>Clear</button></div>`) + `</div>`;
}
const plotMsg = s => { const k = s.pts.length, at = s.names ? s.names[k] : null; return k >= s.n ? "Click a point again to take it away." : at ? `Click ${at}.` : s.n === 1 ? "Click your point." : `Click point ${k + 1} of ${s.n}.`; };
function answerHTML(it, s){
  const lock = isDone(s);
  if(s.t === "plot") return plotHTML(s);
  if(s.t === "form") return formHTML(it, s);
  if(s.t === "slot") return slotHTML(it, s);
  if(s.t === "pin") return pinHTML(it, s);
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
    return `<input class="cell ans ${f.w || ""}${m}" data-v="${i}" ${isTyped(s) ? 'inputmode="text" autocapitalize="none"' : f.frac || f.ans < 0 || f.neg ? 'inputmode="text"' : 'inputmode="decimal"'} autocomplete="off" autocorrect="off" spellcheck="false" value="${v}"${lock ? " readonly" : ""} aria-label="${s.t === "lexp" ? "Your answer, with logarithms" : esc(f.al || "Your answer")}">${f.unit ? `<span class="unitS">${f.unit}</span>` : ""}`; };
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
  let h = `<div class="qBody${s.t === "mc" ? " isMC" : ""}${s.gph ? " isGph" : ""}${s.t === "plot" ? " isPlot" : ""}${s.t === "pin" ? " isPin" : ""}${s.t === "slot" ? " isSlot" : ""}${s.t === "form" ? " isForm" : ""}${qLen > 130 ? " long" : ""}${it.pic ? " withPic" : ""}${it.settled ? " done" : ""}">`;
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
    inp.addEventListener("input", () => { if(isTyped(s)) tidyIn(inp, s); s.vals[+inp.dataset.v] = inp.value; inp.classList.remove("right", "wrong"); });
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
  if(s.t === "slot" && !isDone(s)) bindSlot(s);
  if(s.t === "pin" && !isDone(s)) bindPin(s);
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
const EXTRA = new Set(["nx", "zero", "sign", "self", "oth", "rule", "bases", "dbl", "slow", "all", "log", "trap", "use", "two", "chk", "true", "why", "hide", "cmp"]);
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
   THIS FAMILY'S WORDS: the kinds of question, and what each level says in
   the level chooser
   ===================================================================== */
const CAT_NAMES = {
  "wp-ask":"What power?", "wp-step":"Count the steps on a ruler", "wp-ten":"How many times as big?", "wp-one":"Logarithms of 1 and of the base", "wp-back":"Logarithms of numbers below 1", "wp-part":"Part of a step: log₈ 4", "wp-low":"A base below 1", "wp-both":"Write it as a power and as a logarithm", "wp-say":"Which one says the same?", "wp-x":"Find x in a logarithm", "wp-none":"Does it have a value?", "wp-btw":"Between which two whole numbers?", "wp-pin":"Place it on the ruler", "wp-tab":"To the nearest tenth, from a table", "wp-inv":"From a logarithm to its number", "wp-cmp":"Which is greatest?", "wp-mis":"Spot the mistake (meaning)",
  "lw-slide":"Slide the rulers", "lw-len":"One logarithm from another", "lw-one":"Make it one logarithm", "lw-pow":"A power inside a logarithm", "lw-val":"Work it out without a calculator", "lw-miss":"Find a missing number", "lw-idx":"Which index law is it?", "lw-res":"Results that are always true", "lw-true":"True or not true?", "lw-apart":"Pull a logarithm apart", "lw-tog":"Put logarithms together", "lw-pq":"Use p and q", "lw-test":"Is it a law? Check with numbers", "lw-mis":"Spot the mistake (laws)",
  "ge-tab":"Swap x and y", "ge-plot":"Plot a logarithm graph", "ge-pick":"Which graph is it?", "ge-feat":"Features of the two graphs", "ge-up":"Increasing or decreasing?", "ge-base":"Find the base from a point", "ge-far":"How far along?", "ge-log":"Solve a logarithm equation", "ge-pow":"Solve a power equation", "ge-law":"Use a law, then solve", "ge-take":"Take logarithms of both sides", "ge-next":"Which line comes next?", "ge-grow":"Growth and decay", "ge-sc":"Scales: how many times as much?", "ge-scb":"Scales: find the reading", "ge-why":"Say why (graphs)", "ge-mis":"Spot the mistake (graphs, equations, scales)",
  "mx-sci":"Logarithms and scientific notation", "mx-idx":"Index laws, then a logarithm", "mx-dig":"How many digits?", "mx-int":"Compound interest: how long?", "mx-root":"Logarithms of surds", "mx-half":"Halving again and again", "mx-dbl":"Doubling again and again"
};
const DESC = {
  wp:{ sweet:"Count the steps from 1, say it as a power and as a logarithm, and place one on the ruler. The teaching tool’s board is beside some of them.",
    mild:"Numbers below 1, find x, and estimate between two whole numbers.",
    medium:"Part of a step, such as log₈ 4, and which logarithms have no value. The steps on request.",
    spicy:"A base below 1, letters, and logarithms with no calculator. The steps come only after you check." },
  lw:{ sweet:"Slide the rulers, then join two logarithms into one. The teaching tool’s board is beside some of them.",
    mild:"Three laws together, the first ones to pull apart, and what isn’t a law.",
    medium:"Letters, p and q, and fractions as answers. The steps on request.",
    spicy:"A base of a, roots, and two laws at once. The steps come only after you check." },
  ge:{ sweet:"Swap x and y to get the graph, solve short equations, and read a scale. The teaching tool’s board is beside some of them.",
    mild:"Plot it, find the base, and solve with one more step.",
    medium:"Use a law first, or take logarithms of both sides. The steps on request.",
    spicy:"A base below 1, growth and decay, and equations with a common base. The steps come only after you check." },
  mix:{ sweet:"All three papers, with index laws and scientific notation joined in.",
    mild:"The same mix, with halving again and again.",
    medium:"All three papers with surds, compound interest and big powers. The steps on request.",
    spicy:"The hardest of each, with exact answers. The steps come only after you check." }
};
const SUB = { wp:"Ten questions on what a logarithm is: it is a power, the number of steps from 1.", lw:"Ten questions on the laws: adding steps multiplies the numbers.", ge:"Ten questions on logarithm graphs, equations and scales.", mix:"Ten questions from all three papers, and some from earlier topics." };
/* =====================================================================
   THE CALCULATOR — the site's MMT-100AU scientific calculator, docked in
   a panel the student can drag (a switch in the top bar, or C). "Put in
   answer" copies the result into the box.
   ===================================================================== */
const CALC_KEY = "mmt.logarithmsQuiz.calc";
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
window.__LGQ__ = { GRM, readLog, evL, markLexpF, Q, CFG, MS, ENG, PLANS_Q, LEVELS, ORDER, buildPaper, startLevel, scores, finish, next, check, paint, markStep, markNum, readNum, hasHelp, modelNext, modelBack, limitStep, paintModel, modelTag, loadModel, Calc, startIdx, ePic, CAT_NAMES, pickOpt, gated, wordsOf, planeGeo, lastStepM,
  get MQ(){ return MQ; }, get E(){ return E; } };

})();
