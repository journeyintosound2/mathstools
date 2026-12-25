  /* =====================================================================
     FUNCTIONS, DOMAIN AND RANGE: THE WORKSHEET'S BANK (built file: do not edit)
     Written by tools/functions-quiz/build.py: the teaching tools' engines, cut from their tool-shell sources and
     wrapped; the quizzes' question makers; then the linear family's ws/common.js, ws/fcom.js and ws/fdr.js.
     Change a tool's maths or these files, then re-run build.py and tools/worksheet-frame/rebuild.py . functions-domain-and-range
     ===================================================================== */
  const $ = id => document.getElementById(id);
  const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
  const pick = a => a[Math.floor(Math.random() * a.length)];
  const rnd = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
  const shuffle = a => { const b = a.slice(); for(let i = b.length - 1; i > 0; i--){ const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };
  const cap = s => s.charAt(0).toUpperCase() + s.slice(1);
  const WORDS = ["no", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten", "eleven", "twelve"];
  const wordN = n => WORDS[n] || String(n);
  const empty = v => v == null || String(v).trim() === "";
  const CFG = { scope:"mix" };
  const reduceMotion = true;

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
  const HOOK = { $:() => null, hide:(k, s) => s, scene:sceneFor, on:() => {}, redraw:() => {} };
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
ENG.io = (function(HOOK){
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
     THE TOOL: its tabs, settings and questions
     ===================================================================== */
  const STORE = "mmt.oneInOneOut.v1";
  const TABS = [1, 2, 3, 4, 5];
  const TAG = { 1:"Two sets", 2:"One line up", 3:"Function notation", 4:"Shadows", 5:"In context" };
  const SET0 = { tab:1, k1:"mix", k2:"mix", k3:"mix", k4:"mix", k5:"mix", pred:true, what:true, hard:false };
  const TL = p => "../../../../interactive-tools/" + p + "/";
  /* ---------------- tab 1: two sets and the arrows between them ----------------
     w: "ok" a function, "two" an input with two arrows, "none" an input with no arrow */
  const STORY = {
    month:{ t:"Birthday months", s:"Four students", la:"Student", lb:"Month", A:["Ava", "Ben", "Kiri", "Sam"], B:["March", "May", "June", "October"], ar:[[0, 1], [1, 0], [2, 1], [3, 3]], w:"ok", say:"This relation joins each student to the month they were born in.", one:"student", out:"month" },
    sport:{ t:"Who plays what?", s:"Four students", la:"Student", lb:"Sport", A:["Ava", "Ben", "Kiri", "Sam"], B:["netball", "soccer", "cricket"], ar:[[0, 0], [1, 1], [1, 2], [2, 0], [3, 1]], w:"two", say:"This relation joins each student to the sports they play.", one:"student", out:"sport" },
    pets:{ t:"Pets", s:"Four students", la:"Student", lb:"Pet", A:["Ava", "Ben", "Kiri", "Sam"], B:["dog", "cat", "fish"], ar:[[0, 0], [1, 1], [2, 0]], w:"none", say:"This relation joins each student to the pet they have.", one:"student", out:"pet" },
    letters:{ t:"How many letters?", s:"English", la:"Word", lb:"Letters", A:["sun", "cat", "moon", "tiger"], B:["3", "4", "5"], ar:[[0, 0], [1, 0], [2, 1], [3, 2]], w:"ok", say:"This relation joins each word to how many letters it has.", one:"word", out:"number" },
    words:{ t:"Find me a word", s:"English", la:"Letters", lb:"Word", A:["3", "4", "5"], B:["sun", "cat", "moon", "tiger"], ar:[[0, 0], [0, 1], [1, 2], [2, 3]], w:"two", say:"This relation joins each number to the words with that many letters.", one:"number", out:"word" },
    price:{ t:"At the canteen", s:"Made-up prices", la:"Item", lb:"Price", A:["pie", "juice", "apple", "milk"], B:["$1", "$3", "$5"], ar:[[0, 2], [1, 1], [2, 0], [3, 1]], w:"ok", say:"This relation joins each item to its price.", one:"item", out:"price" },
    item:{ t:"What costs that?", s:"Made-up prices", la:"Price", lb:"Item", A:["$1", "$3", "$5"], B:["pie", "juice", "apple", "milk"], ar:[[0, 2], [1, 1], [1, 3], [2, 0]], w:"two", say:"This relation joins each price to the items you can buy for it.", one:"price", out:"item" }
  };
  /* machines: P always gives the same thing; Q doesn't */
  const VEND = { btn:["A1", "A2", "A3", "A4"], it:["chips", "juice", "muesli bar"], P:[[0, 0], [1, 1], [2, 2], [3, 0]], Q:[[0, 0], [1, 1], [1, 0], [2, 2], [3, 1]] };
  /* numbers: pairs (x, y), and what joins them */
  const NUMR = [
    { p:[[-2, 4], [-1, 1], [1, 1], [2, 4]], rule:"Square it" }, { p:[[0, 0], [1, -1], [1, 1], [4, -2], [4, 2]], rule:"Which numbers have this square?" }, { p:[[-1, -1], [0, 1], [1, 3], [2, 5]], rule:"Double it and add 1" },
    { p:[[-3, 3], [0, 0], [2, 2], [3, 3]], rule:"How far is it from 0?" }, { p:[[-2, 3], [0, 3], [1, 3], [4, 3]], rule:"Always 3" }, { p:[[-2, 1], [0, 2], [2, -1], [2, 4], [3, 0]], rule:"" }, { p:[[-3, 2], [-1, 4], [1, 2], [3, -1]], rule:"" }, { p:[[-1, 3], [1, -2], [1, 3], [4, 1]], rule:"" }
  ];
  const wOf = R => { const n = R.A.map((_, i) => R.ar.filter(a => a[0] === i).length); return n.some(z => z > 1) ? "two" : n.some(z => z === 0) ? "none" : "ok"; };
  /* pairs of numbers as two sets and arrows */
  function relOf(p){ const A = [...new Set(p.map(q => q[0]))].sort((a, b) => a - b), B = [...new Set(p.map(q => q[1]))].sort((a, b) => a - b); return { A:A.map(nv), B:B.map(nv), Av:A, Bv:B, ar:p.map(q => [A.indexOf(q[0]), B.indexOf(q[1])]).sort((a, b) => a[0] - b[0] || a[1] - b[1]), num:true, la:"x", lb:"y" }; }
  const turnR = R => ({ A:R.B, B:R.A, Av:R.Bv, Bv:R.Av, ar:R.ar.map(a => [a[1], a[0]]).sort((a, b) => a[0] - b[0] || a[1] - b[1]), num:R.num, la:R.lb, lb:R.la });

  const sg2 = (x, f) => { const v = f(x); return isFinite(v) ? [v] : []; };
  const GB = {
    par:{ fn:1, s:"x² − 4", x1:2, lv:[-3, [-1, 1]], win:[-5.4, 5.4, -5.2, 5.6], lab:[2.9, 3.4, "start"] },
    line:{ fn:1, s:"2x − 1", x1:2, win:[-5, 5, -5, 5.4], lab:[2.2, 2, "start"] },
    cub:{ fn:1, s:"(x³ − 7x)/3", x1:1, lv:[2, [-2, -1, 3]], win:[-5, 5, -5, 5], lab:null, nm:"a curve" },
    vee:{ fn:1, s:"|x| − 2", x1:-3, lv:[1, [-3, 3]], win:[-6, 6, -3.4, 5.4], lab:[4, 1.4, "start"] },
    flat:{ fn:1, s:"3", x1:2, win:[-5, 5, -2.4, 6], lab:[-4.5, 3.7, "start"], lvAll:true },
    top:{ fn:1, s:"√(25 − x²)", a:-5, b:5, ea:"c", eb:"c", x1:3, lv:[4, [-3, 3]], win:[-6.6, 6.6, -2, 6.6], lab:null, nm:"the top half of a circle" },
    hyp:{ fn:1, s:"6/x", br:0, x1:2, win:[-6.4, 6.4, -6, 6], lab:[3, 2.7, "start"], none:0 },
    root:{ fn:1, s:"√x", a:0, ea:"c", x1:4, win:[-3, 10, -2.6, 5], lab:[6.4, 3.3, "end"], none:-2 },
    dotF:{ fn:1, dots:[[-3, 1], [-1, 2], [1, 2], [2, -1], [4, 3]], x1:1, lv:[2, [-1, 1]], win:[-5, 5.6, -2.6, 4.8] },
    step:{ fn:1, seg:[[-4, -1, -2, "c", "o"], [-1, 2, 1, "c", "o"], [2, 4, 3, "c", "c"]], x1:0, edge:2, win:[-5.4, 5.6, -3.4, 4.8] },
    circ:{ eq:["x² + y²", "25"], pcs:[{ p:t => [5 * Math.cos(t), 5 * Math.sin(t)], a:0, b:2 * Math.PI, ring:true }], ysf:x => Math.abs(x) > 5 ? [] : [Math.sqrt(25 - x * x), -Math.sqrt(25 - x * x)], x1:3, bad:3, win:[-6.6, 6.6, -6.2, 6.2], lab:[4.1, 4.1, "start"], keep:["The top half", "The right half", "Now each x-value has only one y-value.", "In the right half, one is still at the top and one at the bottom."] },
    side:{ eq:["x", "y²"], pcs:[YP(y => y * y, -WIDE / 10, WIDE / 10)], ysf:x => x < 0 ? [] : [Math.sqrt(x), -Math.sqrt(x)], x1:4, bad:4, win:[-1.8, 10, -3.8, 3.8], lab:[5.4, 2.9, "end"], keep:["The top half", "The part from x = 1 on", "Now each x-value has only one y-value.", "Every x-value there still has one at the top and one at the bottom."] },
    sidv:{ eq:["x", "|y|"], pcs:[YP(y => Math.abs(y), -WIDE, 0), YP(y => Math.abs(y), 0, WIDE)], ysf:x => x < 0 ? [] : [x, -x], x1:3, bad:3, win:[-2, 7, -4.6, 4.6], lab:[2.4, 3.4, "end"], keep:["The top half", "The part from x = 1 on", "Now each x-value has only one y-value.", "Every x-value there still has one at the top and one at the bottom."] },
    ess:{ nm:"a curve", pcs:[YP(y => (y * y * y - 4 * y) / 1.5, -3, 3)], x1:0, bad:0, ysf:x => { const R = []; let a = -3; for(let i = 1; i <= 1200; i++){ const b = -3 + i / 200, F = z => (z * z * z - 4 * z) / 1.5 - x, u = F(a), v = F(b); if(Math.abs(v) < 1e-9) R.push(r6(b)); else if(Math.abs(u) > 1e-9 && u * v < 0){ let l = a, h = b; for(let j = 0; j < 50; j++){ const m = (l + h) / 2; if(F(l) * F(m) <= 0) h = m; else l = m; } R.push(r6((l + h) / 2)); } a = b; } return R.sort((p, q) => q - p); }, win:[-6, 6, -4, 4], keep:["The piece from y = 2 up", "The bottom half", "Now each x-value has only one y-value.", "The bottom half still turns back on itself."] },
    up:{ eq:["x", "2"], pcs:[YP(() => 2, -WIDE, WIDE)], ysf:x => Math.abs(x - 2) < 1e-9 ? "all" : [], x1:2, bad:2, win:[-4, 6, -4.4, 4.4], lab:[2.4, 3.3, "start"] },
    dotN:{ dots:[[-3, 2], [-1, -1], [1, 1], [1, 3], [3, 2]], x1:1, bad:1, win:[-5, 5, -2.6, 4.8] },
    stepB:{ seg:[[-4, -1, -2, "c", "c"], [-1, 2, 1, "c", "o"], [2, 4, 3, "c", "c"]], x1:0, bad:-1, edge:-1, win:[-5.4, 5.6, -3.4, 4.8] }
  };
  /* one graph, ready to draw and to test */
  const GCH = new Map();
  function gOf(id){
    let g = GCH.get(id); if(g) return g; const b = GB[id]; g = Object.assign({ id, dots:null }, b);
    if(b.s){ const r = RU(b.s); g.r = r; g.pcs = b.br != null ? [FP(b.s, -WIDE, b.br - 1e-6), FP(b.s, b.br + 1e-6, WIDE)] : [FP(b.s, b.a == null ? -WIDE : b.a, b.b == null ? WIDE : b.b, b.ea, b.eb)]; g.ys = x => (b.a != null && x < b.a - 1e-9 || b.b != null && x > b.b + 1e-9) ? [] : sg2(x, r.f); }
    else if(b.seg){ g.pcs = b.seg.map(([a, c, y, ea, eb]) => ({ p:t => [t, y], a, b:c, ea, eb })); g.ys = x => b.seg.filter(([a, c, y, ea, eb]) => (x > a + 1e-9 || ea === "c" && Math.abs(x - a) < 1e-9) && (x < c - 1e-9 || eb === "c" && Math.abs(x - c) < 1e-9)).map(z => z[2]).sort((p, q) => q - p); }
    else if(b.dots){ g.pcs = []; g.ys = x => b.dots.filter(d => Math.abs(d[0] - x) < 1e-9).map(d => d[1]).sort((p, q) => q - p); }
    else g.ys = x => { const v = b.ysf(x); return v === "all" ? v : [...new Set(v.map(z => r6(z)))].map(z => z === 0 ? 0 : z); };
    g.fn = !!b.fn; GCH.set(id, g); return g;
  }
  const K2 = { yes:["par", "line", "cub", "vee", "flat", "top", "hyp", "root"], no:["circ", "side", "sidv", "ess", "up"], bits:["dotF", "dotN", "step", "stepB"] };

  /* ---------------- tab 3: rules, tables and graphs ----------------
     c the first input, d the one to try: w two wrong answers and what each one did · b: f(x) = b[0], b[1] what x is, b[2] wrong answers · e: f(x + 1), and two wrong answers */
  const B3 = [
    { s:"2x + 1", c:3, d:-2, w:[[5, `That is ${EQ0("2 × 2 + 1")}. The input is ${MINUS}2, not 2.`], [-2, `That adds 1 first. Multiply first: ${EQ0(`2 × (${MINUS}2) = ${MINUS}4`)}.`]], b:[9, "4", [["19", "That is f(9). Here 9 is what came <b>out</b>."], ["5", "Undo it in the right order: take away 1, then halve."]]], e:["2x + 3", [["2x + 2", "That adds 1 to the output. The 1 has to go in with x."], ["3x + 1", "The input is x + 1, and all of it is multiplied by 2."]]] },
    { s:"3x − 2", c:3, d:-1, w:[[1, `That is ${EQ0(`3 × 1 ${MINUS} 2`)}. The input is ${MINUS}1, not 1.`], [-9, `That takes away 2 first. Multiply first: ${EQ0(`3 × (${MINUS}1) = ${MINUS}3`)}.`]], b:[10, "4", [["28", "That is f(10). Here 10 is what came <b>out</b>."], ["36", "Undo it: add 2, then divide by 3."]]], e:["3x + 1", [["3x − 1", "That adds 1 to the output. The 1 has to go in with x."], ["4x − 2", "The input is x + 1, and all of it is multiplied by 3."]]] },
    { s:"10 − x", c:3, d:-2, w:[[8, `That is ${EQ0(`10 ${MINUS} 2`)}. Taking away ${MINUS}2 is the same as adding 2.`], [-12, `Start at 10. Taking away ${MINUS}2 makes it bigger.`]], b:[4, "6", [["14", "Try it: 10 − 14 is −4, not 4."], ["−6", "Try it: 10 − (−6) is 16, not 4."]]], e:["9 − x", [["11 − x", "That adds 1 to the output. Take away all of x + 1."], ["10 − 2x", "The input is x + 1. Take away all of it: 10 − x − 1."]]] },
    { s:"5 − 2x", c:1, d:-2, w:[[1, `That is ${EQ0(`5 ${MINUS} 4`)}. ${EQ0(`2 × (${MINUS}2) = ${MINUS}4`)}, and taking away ${MINUS}4 adds 4.`], [-6, `That works out ${EQ0(`5 ${MINUS} 2`)} first. Multiply first.`]], b:[1, "2", [["3", "That is f(1). Here 1 is what came <b>out</b>."], ["−2", "Try it: 5 − 2 × (−2) is 9, not 1."]]], e:["3 − 2x", [["6 − 2x", "That adds 1 to the output. The 1 has to go in with x."], ["5 − 3x", "The input is x + 1, and all of it is multiplied by 2."]]] },
    { s:"x² − 3", c:3, d:-2, w:[[-7, `${EQ0(`(${MINUS}2)<sup>2</sup>`)} is ${EQ0(`(${MINUS}2) × (${MINUS}2) = 4`)}, not ${MINUS}4.`], [25, "That takes away 3 first. The square is on x only."]], b:[6, "3 and −3", [["Only 3", "3 works. Another number has a square of 9 as well."], ["33", "That is f(6). Here 6 is what came <b>out</b>."]]], e:["x² + 2x − 2", [["x² − 2", "That adds 1 to the output, or squares x and 1 on their own."], ["x² + x − 2", "(x + 1)<sup>2</sup> is (x + 1)(x + 1): it has 2x in the middle."]]] },
    { s:"x² + 1", c:2, d:-3, w:[[-8, `${EQ0(`(${MINUS}3)<sup>2</sup>`)} is ${EQ0(`(${MINUS}3) × (${MINUS}3) = 9`)}, not ${MINUS}9.`], [4, "That adds 1 first. The square is on x only."]], b:[17, "4 and −4", [["Only 4", "4 works. Another number has a square of 16 as well."], ["290", "That is f(17). Here 17 is what came <b>out</b>."]]], e:["x² + 2x + 2", [["x² + 2", "That adds 1 to the output, or squares x and 1 on their own."], ["x² + x + 2", "(x + 1)<sup>2</sup> is (x + 1)(x + 1): it has 2x in the middle."]]] },
    { s:"10 − x²", c:1, d:-2, w:[[14, `${EQ0(`(${MINUS}2)<sup>2</sup>`)} is 4, not ${MINUS}4. Take 4 away from 10.`], [12, `That is ${EQ0(`10 ${MINUS} (${MINUS}2)`)}. Square first.`]], b:[1, "3 and −3", [["Only 3", "3 works. Another number has a square of 9 as well."], ["9", "That is f(1). Here 1 is what came <b>out</b>."]]], e:["9 − 2x − x²", [["11 − x²", "That adds 1 to the output. The 1 has to go in with x."], ["9 − x²", "(x + 1)<sup>2</sup> is (x + 1)(x + 1): it has 2x in the middle."]]] },
    { s:"x² + 2x", c:3, d:-2, w:[[8, `${EQ0(`2 × (${MINUS}2)`)} is ${MINUS}4, not 4.`], [-8, `${EQ0(`(${MINUS}2)<sup>2</sup>`)} is 4, not ${MINUS}4.`]], b:[8, "2 and −4", [["Only 2", "2 works. Try −4 as well: 16 − 8 = 8."], ["80", "That is f(8). Here 8 is what came <b>out</b>."]]], e:["x² + 4x + 3", [["x² + 2x + 1", "That adds 1 to the output. The 1 has to go in for both x’s."], ["x² + 2x + 3", "(x + 1)<sup>2</sup> has 2x in the middle, and 2(x + 1) has another 2x."]]] },
    { s:"2^x", c:3, d:-1, w:[[-2, `That is ${EQ0(`2 × (${MINUS}1)`)}. Here ${MINUS}1 is the index.`], [-.5, `A negative index doesn’t make the answer negative: ${EQ0(`2<sup>${MINUS}1</sup> = 1 ÷ 2`)}.`]], b:[16, "4", [["8", "That is half of 16. Ask: 2 to what power is 16?"], ["32", "That is double 16. Ask: 2 to what power is 16?"]]], e:["2 × 2^x", [["2^x + 1", "That adds 1 to the output. Here the 1 goes into the index."], ["2^x + 2", "One more 2 is <b>multiplied</b>, not added."]]] },
    { s:"12/x", c:3, d:-2, w:[[6, `Positive ÷ negative is negative.`], [-24, `That is ${EQ0(`12 × (${MINUS}2)`)}. The rule divides.`]], b:[2, "6", [["24", "Try it: 12 ÷ 24 is a half, not 2."], ["10", "Try it: 12 ÷ 10 is 1.2, not 2."]]], e:["12/(x + 1)", [["12/x + 1", "That adds 1 to the output. The 1 has to go in with x."], ["13/x", "The 1 is added to the input, under the line."]]] }
  ];
  const T3 = [ { ys:[6, 3, 2, 3, 6], x0:-1, rd:2, wr:[1, "That is the input that gives 2. Here 2 is what goes <b>in</b>."], w2:[2, "That is f(1). Find 2 in the top row."], bk:[2, "1"], bw:[["3", "That is f(2). Here 2 is what came <b>out</b>: look along the bottom row."], ["2", "2 is the output. Which input is above it?"]], sum:[0, 1] },
    { ys:[4, 1, 0, 2, 5], x0:0, rd:2, wr:[3, "That is the input that gives 2. Here 2 is what goes <b>in</b>."], w2:[1, "That is f(1). Find 2 in the top row."], bk:[4, "0"], bw:[["5", "That is f(4). Here 4 is what came <b>out</b>: look along the bottom row."], ["4", "4 is the output. Which input is above it?"]], sum:[1, 3] },
    { ys:[5, 2, 4, 1, 3], x0:0, rd:3, wr:[4, "That is the input that gives 3. Here 3 is what goes <b>in</b>."], w2:[2, "That is f(1). Find 3 in the top row."], bk:[2, "1"], bw:[["4", "That is f(2). Here 2 is what came <b>out</b>: look along the bottom row."], ["2", "2 is the output. Which input is above it?"]], sum:[1, 2] } ];
  const G3 = [
    { s:"x² − 2x − 3", rd:2, w:[[3, "Check which side of the axis it is on."], [-4, "That is the lowest point. Start at 2 on the x-axis."]], bk:[0, "−1 and 3", [["Only 3", "3 works. The graph crosses the axis somewhere else too."], ["−3", "That is f(0): where it crosses the y-axis."]]], win:[-3.4, 5.4, -5.2, 6.4] },
    { s:"4 − x²", rd:1, w:[[1, "That is the input. How high is the graph there?"], [4, "That is the highest point. Start at 1 on the x-axis."]], bk:[0, "−2 and 2", [["Only 2", "2 works. The graph crosses the axis somewhere else too."], ["4", "That is f(0): where it crosses the y-axis."]]], win:[-4, 4, -5.4, 5.6] },
    { s:"|x − 1| − 2", rd:4, w:[[-1, "Check which side of the axis it is on."], [4, "That is the input. How high is the graph there?"]], bk:[0, "−1 and 3", [["Only 3", "3 works. The graph crosses the axis somewhere else too."], ["−1", "−1 works. The graph crosses the axis somewhere else too."]]], win:[-4, 6, -3.4, 5] },
    { s:"2^x", rd:2, w:[[1, "That is where 2 is the height. Start at 2 on the x-axis."], [2, "That is the input. How high is the graph there?"]], bk:[8, "3", [["256", "That is f(8). Here 8 is how <b>high</b> it is: start on the y-axis."], ["8", "8 is the output. Which input gives it?"]]], win:[-3.4, 5, -1.4, 9.4] }
  ];

  /* ---------------- tab 4: domain and range ----------------
     a piece of a graph (its ends open or closed), dots, graphs that go on, and graphs with something missing */
  const B4 = {
    piece:[ { s:"x² − 4", a:-2, b:3, ea:"c", eb:"c", lo:0 }, { s:"x² − 4", a:-3, b:1, ea:"o", eb:"c", lo:0 }, { s:"5 − x²", a:-1, b:3, ea:"c", eb:"o", hi:0 }, { s:"2x − 1", a:-1, b:3, ea:"c", eb:"o" }, { s:"4 − x", a:-1, b:5, ea:"o", eb:"c" }, { s:"|x| − 2", a:-4, b:3, ea:"c", eb:"o", lo:0 }, { zig:[[-4, 1], [-1, 5], [2, -2], [5, 3]], ea:"c", eb:"c" }, { zig:[[-3, -1], [0, 4], [3, 1], [5, 2]], ea:"o", eb:"c" } ],
    dots:[ { d:[[-2, 4], [0, 1], [1, 4], [3, -1]] }, { d:[[-3, 2], [-1, 2], [2, 2], [4, 5]] }, { d:[[-2, -1], [-1, 3], [1, 0], [2, 3], [4, 1]] } ],
    whole:[
      { s:"x² − 4", D:ALL, R:IV(-4, INF, 1), tr:[3, -3, 10], dw:[["see", "That is only the part you can see. The graph goes on for ever."], [IV(0, INF, 1), "You can square a negative number, so x can be less than 0 too."]], rw:[[ALL, `A square is never less than 0, so nothing is below ${MINUS}4.`], [IV(0, INF, 1), `Some of the graph is below the x-axis. How low does it go?`]], q:[-6, 0, `No: ${MINUS}4 is as low as it goes.`] },
      { s:"5 − x²", D:ALL, R:IV(-INF, 5, 0, 1), tr:[2, -2, 10], dw:[["see", "That is only the part you can see. The graph goes on for ever."], [IV(-INF, 5, 0, 1), "That is about the heights. How far across does it go?"]], rw:[[ALL, "A square is never less than 0, so nothing is above 5."], [IV(5, INF, 1), "5 is the highest point. Everything else is below it."]], q:[-20, 1, `Yes: ${MINUS}20 is less than 5. The graph gets there at ${EQ0(`${LV("x")} = 5`)}.`] },
      { s:"2x − 1", D:ALL, R:ALL, tr:[3, -3, 50], dw:[["see", "That is only the part you can see. The line goes on for ever."], [IV(0, INF, 1), "The line goes to the left of 0 as well."]], rw:[["see", "That is only the part you can see. The line goes on for ever."], [IV(-1, INF, 1), `${MINUS}1 is where it crosses the y-axis. The line goes lower than that.`]], q:[99, 1, `Yes: put in 50. ${EQ0(`2 × 50 ${MINUS} 1 = 99`)}.`] },
      { s:"|x| − 2", D:ALL, R:IV(-2, INF, 1), tr:[3, -3, 40], dw:[["see", "That is only the part you can see. The graph goes on for ever."], [IV(0, INF, 1), "You can put in negative numbers too: |−3| = 3."]], rw:[[ALL, `|${LV("x")}| is never less than 0, so nothing is below ${MINUS}2.`], [IV(0, INF, 1), "Some of the graph is below the x-axis. How low does it go?"]], q:[-3, 0, `No: ${MINUS}2 is as low as it goes.`] },
      { s:"2^x", D:ALL, R:IV(0, INF), tr:[3, 0, -3], dw:[[IV(0, INF), "The graph is above the axis, but it goes to the left of 0 as well."], ["see", "That is only the part you can see. The graph goes on for ever."]], rw:[[IV(0, INF, 1), "It gets as close to 0 as you like. It never gets there."], [ALL, "2 to any power is more than 0."]], q:[0, 0, "No: it gets closer and closer to 0, but never there."] },
      { s:"3", D:ALL, R:SETV([3]), tr:[5, 0, -8], dw:[[SETV([3]), "3 is the output. Which inputs can you use?"], ["see", "That is only the part you can see. The line goes on for ever."]], rw:[[ALL, "Whatever goes in, what comes out?"], [IV(3, INF, 1), "It is never more than 3."]], q:[4, 0, "No: it gives 3 every time."] }
    ],
    gap:[
      { s:"√x", a:0, ea:"c", D:IV(0, INF, 1), R:IV(0, INF, 1), tr:[4, 0, -4], dw:[[ALL, `Try ${MINUS}4. No real number has a square of ${MINUS}4.`], [IV(0, INF), "√0 is 0, so 0 is allowed."]], rw:[[ALL, "√ means the root that isn’t negative."], [IV(0, INF), "√0 is 0, so 0 does come out."]], q:[-2, 0, `No: √4 is 2, never ${MINUS}2.`], why:`No real number has a square of ${MINUS}4.` },
      { s:"6/x", br:0, D:NOT(0), R:NOT(0), tr:[2, -2, 0], dw:[[ALL, "Try 0. You can’t divide by 0."], [IV(0, INF), `Negative numbers are fine: ${EQ0(`6 ÷ (${MINUS}2) = ${MINUS}3`)}.`]], rw:[[ALL, "6 divided by something is never 0."], [IV(0, INF), "Put in a negative number. What comes out?"]], q:[100, 1, `Yes: put in 0.06. ${EQ0("6 ÷ 0.06 = 100")}.`], why:"You can’t divide by 0." },
      { s:"√(x − 2)", a:2, ea:"c", D:IV(2, INF, 1), R:IV(0, INF, 1), tr:[6, 2, 1], dw:[[IV(0, INF, 1), `Try 1: ${EQ0(`1 ${MINUS} 2 = ${MINUS}1`)}, and it has no real square root.`], [IV(-2, INF, 1), `Try 0: ${EQ0(`0 ${MINUS} 2 = ${MINUS}2`)}, and it has no real square root.`]], rw:[[IV(2, INF, 1), "At x = 2 the height is √0 = 0."], [ALL, "√ means the root that isn’t negative."]], q:[10, 1, `Yes: put in 102. ${EQ0("√100 = 10")}.`], why:`${EQ0(`1 ${MINUS} 2 = ${MINUS}1`)}, and no real number has a square of ${MINUS}1.` },
      { s:"√(9 − x²)", a:-3, b:3, ea:"c", eb:"c", D:IV(-3, 3, 1, 1), R:IV(0, 3, 1, 1), tr:[0, -3, 4], dw:[[IV(-INF, 3, 0, 1), `Try ${MINUS}4: ${EQ0(`9 ${MINUS} 16 = ${MINUS}7`)}, and it has no real square root.`], [IV(0, 3, 1, 1), `Try ${MINUS}3: ${EQ0(`9 ${MINUS} 9 = 0`)}, and √0 is 0. Negative numbers are fine.`]], rw:[[IV(-3, 3, 1, 1), "√ means the root that isn’t negative, so nothing is below 0."], [IV(0, INF, 1), "The highest point is at x = 0. How high is it?"]], q:[4, 0, "No: 3 is as high as it goes."], why:`${EQ0(`9 ${MINUS} 16 = ${MINUS}7`)}, and no real number has a square of ${MINUS}7.` }
    ]
  };
  /* the domain and the range of a piece, worked out from its ends and its turning point */
  function pieceDR(q){
    if(q.d) return { D:SETV(q.d.map(p => p[0])), R:SETV(q.d.map(p => p[1])) };
    const P = q.zig ? q.zig.map((p, i) => [p[0], p[1], i === 0 ? q.ea === "c" : i === q.zig.length - 1 ? q.eb === "c" : true]) : (() => { const f = RU(q.s).f, L = [[q.a, f(q.a), q.ea === "c"], [q.b, f(q.b), q.eb === "c"]], T = q.tp || (tpOf(q.s) == null ? [] : [tpOf(q.s)]); T.forEach(t => { if(t > q.a + 1e-9 && t < q.b - 1e-9) L.push([t, r6(f(t)), true]); }); return L; })();
    const ys = P.map(p => p[1]), hi = Math.max(...ys), lo = Math.min(...ys), has = v => P.some(p => Math.abs(p[1] - v) < 1e-9 && p[2]), a = q.zig ? q.zig[0][0] : q.a, b = q.zig ? q.zig[q.zig.length - 1][0] : q.b;
    return { D:IV(a, b, q.ea === "c", q.eb === "c"), R:lo === hi ? SETV([lo]) : IV(lo, hi, has(lo), has(hi)) };
  }
  /* where a graph turns (null: it doesn't) */
  const TPS = { "x² − 4":0, "5 − x²":0, "|x| − 2":0 }, tpOf = s => TPS[s] == null ? null : TPS[s];

  /* ---------------- tab 5: a story decides what is allowed ---------------- */
  const HIRE = t => t <= 0 ? NaN : 5 * Math.ceil(r6(t));
  const B5 = {
    tick:{ t:"Tickets for the school play", s:"Made-up prices", f:"C", x:"n", r:"12n", rule:"12x", say:"Tickets cost $12 each. You can buy up to 6.", note:`${LV("C")} is the cost, and ${LV("n")} is the number of tickets.`, D:SETV([1, 2, 3, 4, 5, 6]), R:SETV([12, 24, 36, 48, 60, 72]), dots:[1, 2, 3, 4, 5, 6], ux:"tickets", uy:"$", at:4, mean:["4 tickets cost $48.", "48 tickets cost $4.", "Each ticket costs $48."], mw:["The number in the brackets goes <b>in</b>: it is the number of tickets.", "4 tickets cost $48 altogether. Each one is $12."], win:[0, 7.4, 0, 84], xl:1, yl:12, xt:"Tickets", yt:"Cost ($)", out:[2.5, 30, "You can’t buy 2½ tickets.", "2½ tickets cost $30.", "The rule is wrong."],
      dq:`Which numbers can ${LV("n")} be?`, dw:[[IV(0, 6, 1, 1), "That includes 2½. You can’t buy half a ticket."], [ALL, "You can’t buy −3 tickets, or 1000."]], rw:[[IV(12, 72, 1, 1), "That includes $20. No number of tickets costs $20."], [SETV([1, 2, 3, 4, 5, 6]), "Those are the numbers of tickets. What are the costs?"]], bk:[60, "5", [["720", "That is 12 × 60. Here $60 is the <b>cost</b>."], ["48", "Which number of tickets costs $60?"]]] },
    fence:{ t:"A garden with 20 m of fence", s:"Design and technology", f:"A", x:"w", rule:"x(10 − x)", say:`A rectangular garden has 20 m of fence round it. One side is ${LV("w")} metres, so the side next to it is ${EQ0(`10 ${MINUS} ${LV("w")}`)} metres.`, note:`${LV("A")} is the area in square metres.`, D:IV(0, 10), R:IV(0, 25, 0, 1), ux:"m", uy:"m²", at:3, mean:["A garden 3 m wide has an area of 21 m².", "A garden 21 m wide has an area of 3 m².", "3 gardens have an area of 21 m²."], mw:["The number in the brackets goes <b>in</b>: it is the width.", "There is one garden. 3 is its width in metres."], win:[0, 12.9, 0, 29], xl:1, yl:5, xt:"Width (m)", yt:"Area (m²)", out:[12, -24, "There isn’t enough fence for 12 m.", "The garden has an area of −24 m².", "The rule is wrong."],
      dq:"Which widths are allowed?", dw:[[IV(0, 10, 1, 1), "With a width of 0 or 10 there is no garden."], [IV(0, 20), "Two sides of 12 m would already use 24 m of fence."]], rw:[[IV(0, 10), "Those are the widths. How big can the area be?"], [IV(0, 25), `At ${EQ0(`${LV("w")} = 5`)} the area is 5 × 5 = 25, so 25 does come out.`]], bk:[16, "2 and 8", [["Only 2", "2 works: 2 × 8 = 16. Turn that garden round."], ["−96", "That is A(16). Here 16 is the <b>area</b>."]]] },
    ball:{ t:"Straight up", s:"Science", f:"h", x:"t", rule:"20x − 5x²", say:"A ball is thrown straight up. It lands after 4 seconds.", note:`${LV("h")} is about how high it is, in metres, after ${LV("t")} seconds.`, D:IV(0, 4, 1, 1), R:IV(0, 20, 1, 1), ux:"s", uy:"m", at:1, mean:["After 1 second it is 15 m up.", "After 15 seconds it is 1 m up.", "It goes up 15 m every second."], mw:["The number in the brackets goes <b>in</b>: it is the time.", "In the next second it goes up only 5 m: h(2) = 20."], win:[0, 5.6, 0, 23], xl:1, yl:5, xt:"Time (s)", yt:"Height (m)", out:[5, -25, "The ball has already landed.", "The ball is 25 m under the ground.", "The rule is wrong."],
      dq:"Which times are allowed?", dw:[[IV(0, INF, 1), "It lands after 4 seconds. After that the rule doesn’t fit."], [IV(0, 20, 1, 1), "20 is a height. How long is the ball in the air?"]], rw:[[IV(0, 4, 1, 1), "Those are the times. How high does it go?"], [IV(0, 15, 1, 1), "It is higher than 15 m at 2 seconds."]], bk:[15, "1 and 3", [["Only 1", "1 works, on the way up. It comes down again."], ["−825", "That is h(15). Here 15 is the <b>height</b>."]]] },
    batt:{ t:"How long will it last?", s:"Technology: made-up numbers", f:"B", x:"t", rule:"80 − 8x", say:"A tablet is at 80%. It uses 8% every hour.", note:`${LV("B")} is how much battery is left, and ${LV("t")} is the time in hours.`, D:IV(0, 10, 1, 1), R:IV(0, 80, 1, 1), ux:"h", uy:"%", at:5, mean:["After 5 hours it is at 40%.", "After 40 hours it is at 5%.", "It uses 40% every hour."], mw:["The number in the brackets goes <b>in</b>: it is the time.", "It uses 8% every hour. After 5 hours it has 40% left."], win:[0, 12.9, 0, 109], xl:1, yl:20, xt:"Time (hours)", yt:"Battery (%)", out:[12, -16, "The battery is already empty.", "The battery is at −16%.", "The rule is wrong."],
      dq:"Which times are allowed?", dw:[[IV(0, INF, 1), "What does the rule say after 11 hours?"], [IV(0, 80, 1, 1), "80 is a percentage. How many hours does it last?"]], rw:[[IV(0, 10, 1, 1), "Those are the times. How full can it be?"], [IV(0, 100, 1, 1), "It starts at 80%, and it only goes down."]], bk:[16, "8", [["−48", "That is B(16). Here 16 is the <b>battery</b> left."], ["12", `Take 8${LV("t")} away from 80 to leave 16. How much is taken away?`]]] },
    hire:{ t:"Hire a bike", s:"Made-up prices", f:"C", x:"t", rule:"", say:"Hiring a bike costs $5 for each hour or part of an hour. You can have it for up to 4 hours.", note:`${LV("C")} is the cost, and ${LV("t")} is the time in hours.`, D:IV(0, 4, 0, 1), R:SETV([5, 10, 15, 20]), seg:[[0, 1, 5, "o", "c"], [1, 2, 10, "o", "c"], [2, 3, 15, "o", "c"], [3, 4, 20, "o", "c"]], ux:"h", uy:"$", at:2.5, mean:["2½ hours cost $15.", "15 hours cost $2.50.", "Each hour costs $15."], mw:["The number in the brackets goes <b>in</b>: it is the time.", "Each hour, or part of one, costs $5."], win:[0, 4.8, 0, 24], xl:1, yl:5, xt:"Time (hours)", yt:"Cost ($)", out:[1, 0, "$5: the filled end is at 5.", "$10: the open end is at 10.", "Both, so it isn’t a function."],
      dq:"Which times are allowed?", dw:[[SETV([1, 2, 3, 4]), "You can have it for 2½ hours. You pay for 3."], [IV(0, INF), "4 hours is the longest."]], rw:[[IV(5, 20, 1, 1), "That includes $12. The cost goes up $5 at a time."], [IV(0, 4, 0, 1), "Those are the times. What can it cost?"]], bk:[10, "More than 1 hour, up to 2", [["Only 2 hours", "2 hours cost $10. So does 1½ hours."], ["50 hours", "That is 5 × 10. Here $10 is the <b>cost</b>."]]] }
  };
  Object.keys(B5).forEach(k => { const b = B5[k]; b.id = k; if(b.rule){ const r = RU(b.rule); b.ru = r; b.F = r.f; } else b.F = t => t > 0 && t <= 4 ? HIRE(t) : NaN; });

  /* ---------------- a question for each tab ---------------- */
  const E4 = { "x² − 4":[3, 4], "5 − x²":[3, 4], "2x − 1":[3, 4], "4 − x":[4, 5], "|x| − 2":[4, 5] };
  function makeQ(t, set){
    const w = set["k" + t], mix = a => w === "mix" ? pick(a) : w;
    if(t === 1){ const K = mix(["mach", "story", "story", "num", "num"]); return K === "mach" ? { tab:1, kind:K } : K === "story" ? { tab:1, kind:K, id:pick(Object.keys(STORY)) } : { tab:1, kind:K, p:Math.random() < .6 ? pick(NUMR).p : randP() }; }
    if(t === 2){ const K = mix(["yes", "no", "no", "bits"]); return { tab:2, kind:K, id:pick(K2[K]) }; }
    if(t === 3){ const K = mix(["rule", "rule", "rule", "table", "graph"]); return { tab:3, kind:K, i:Math.floor(Math.random() * ({ rule:B3, table:T3, graph:G3 })[K].length) }; }
    if(t === 4){ const K = mix(["piece", "piece", "dots", "whole", "gap"]); return { tab:4, kind:K, i:Math.floor(Math.random() * B4[K].length) }; }
    return { tab:5, kind:mix(Object.keys(B5)) };
  }
  /* four or five made-up pairs, sometimes with one input used twice */
  function randP(){ const n = pick([4, 4, 5]), X = shuffle([-4, -3, -2, -1, 0, 1, 2, 3, 4]).slice(0, n).sort((a, b) => a - b), p = X.map(x => [x, rnd(-3, 5)]); if(Math.random() < .5){ const i = rnd(1, n - 1); p[i] = [p[i - 1][0], p[i - 1][1] + (p[i - 1][1] > 2 ? -1 : 1) * rnd(1, 3)]; } return p.sort((a, b) => a[0] - b[0] || a[1] - b[1]); }
  const DEFQ = { 1:() => ({ tab:1, kind:"mach" }), 2:() => ({ tab:2, kind:"no", id:"circ" }), 3:() => ({ tab:3, kind:"rule", i:0 }), 4:() => ({ tab:4, kind:"piece", i:0 }), 5:() => ({ tab:5, kind:"tick" }) };
  const okQ = q => q ? { ok:true } : { ok:false, msg:"Try another question." };
  const qSig = q => JSON.stringify([q.tab, q.kind, q.id, q.i, q.p, q.s, q.a, q.b, q.ea, q.eb, q.c, q.d]);
  function outcomeOf(q){
    return q.tab <= 3 ? ["MA5-FNC-P-01", "Path (Advanced): define relations and functions, and use function notation", true] : ["MA5-FNC-P-01", "Path (Advanced): find the domain and range of a function and graph functions", true];
  }
  function derive(q){
    if(q.tab === 1){ if(q.kind === "mach"){ const mk = ar => ({ A:VEND.btn, B:VEND.it, ar, la:"Button", lb:"Snack" }); return { P:mk(VEND.P), Q:mk(VEND.Q) }; } const M = q.kind === "story" ? STORY[q.id] : relOf(q.p); return { M, w:wOf(M), T:turnR(M) }; }
    if(q.tab === 2) return { g:q.own ? ownG(q) : gOf(q.id) };
    if(q.tab === 3){
      if(q.kind === "table"){ const b = T3[q.i]; return { b, xs:b.ys.map((_, i) => b.x0 + i), ys:b.ys }; }
      if(q.kind === "graph") return { b:G3[q.i], r:RU(G3[q.i].s) };
      const b = q.own ? ownB3(q) : B3[q.i]; return { b, r:RU(b.s) };
    }
    if(q.tab === 4){ const b = q.own ? q : B4[q.kind][q.i], dr = b.D ? { D:b.D, R:b.R } : pieceDR(b); return Object.assign({ b, r:b.s ? RU(b.s) : null }, dr); }
    return { b:B5[q.kind] };
  }
  /* a rule of your own: two wrong answers that a slip would give */
  function ownB3(q){ const f = RU(q.s).f, v = f(q.d), w = [], put = (x, why) => { if(isFinite(x) && Math.abs(x) < 1e6 && nv(x) !== nv(v) && !w.some(z => nv(z[0]) === nv(x))) w.push([x, why]); }; put(f(-q.d), `That is what you get from ${nv(-q.d)}. The input is ${nv(q.d)}.`); put(-v, "Check the sign."); put(f(q.d + 1), `That is what you get from ${nv(q.d + 1)}. The input is ${nv(q.d)}.`); put(v + 1, "Work it out again, one part at a time."); put(v - 1, "Work it out again, one part at a time."); return { s:q.s, c:q.c, d:q.d, w:w.slice(0, 2), own:true }; }
  /* a graph of your own on tab 2: points, or a rule */
  function ownG(q){
    if(q.p){ const X = q.p.map(p => p[0]), Y = q.p.map(p => p[1]), two = X.find((x, i) => X.indexOf(x) !== i), g = { id:"own", dots:q.p, pcs:[], fn:two == null, x1:two == null ? X[Math.floor(X.length / 2)] : X.find(x => x !== two) == null ? two : X.find(x => x !== two), bad:two, win:[Math.min(...X, 0) - 1.6, Math.max(...X, 0) + 1.6, Math.min(...Y, 0) - 1.6, Math.max(...Y, 0) + 1.6], ys:x => q.p.filter(d => Math.abs(d[0] - x) < 1e-9).map(d => d[1]).sort((a, b) => b - a) }; const lv = Y.find((y, i) => Y.indexOf(y) !== i); if(g.fn && lv != null){ const L = X.filter((_, i) => Y[i] === lv).sort((a, b) => a - b); if(L.length < 4) g.lv = [lv, L]; } return g; }
    const r = RU(q.s), ok = x => { const y = r.f(x); return isFinite(y) && Math.abs(y) < 40; }, V = [-4, -3, -2, -1, 0, 1, 2, 3, 4].filter(ok), x1 = [1, 2, 3, -1, -2, 0].find(ok), Y = V.map(r.f).filter(y => Math.abs(y) <= 9).concat([0, r.f(x1)]), lo = Math.min(...Y), hi = Math.max(...Y); return { id:"own", fn:true, s:q.s, r, dots:null, pcs:[FP(q.s, -WIDE, WIDE)], x1, win:[-5, 5, Math.min(lo - 1, -2), Math.max(hi + 1, 3)], ys:x => sg2(x, r.f) };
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


  /* =====================================================================
     THE STEPS of each question
     ===================================================================== */
  /* questions whose answer moves in on the board */
  const REVEAL = ["use", "same", "look", "fix", "turn", "plot", "one", "level", "none", "keep", "ends", "mean", "neg", "where", "back", "read", "zero", "add", "dom", "ran", "ex", "rng", "dm", "mn", "bk", "out"];
  const O_ = x => `<b class="cOut">${x}</b>`, an = w => (/^[aeiou]/i.test(w) || /^x-/.test(w) ? "an " : "a ") + w, NW = n => ["no", "one", "two", "three", "four", "five", "six"][n] || vs(n);
  function stepsFor(add0, q, R, set){
    const hy = t => typeof t === "string" ? itx(t).replace(/\b([xy])-(axis|values?)/g, '<span class="nb">$1-$2</span>') : t;
    const add = (id, t, tip, o) => { tip = hy(tip); if(o && typeof o.say === "string") o.say = hy(o.say); if(o && o.ask){ o.ask.q = hy(o.ask.q); o.ask.opts = o.ask.opts.map(z => [z[0], hy(z[1])].concat(z.slice(2))); Object.keys(o.ask.why || {}).forEach(w => { o.ask.why[w] = hy(o.ask.why[w]); }); if(o.ask.opts.length > 2 && !o.ask.keep) o.ask.opts = shufBy(q, o.ask.opts, id); } add0(id, t, tip, o); };
    [null, { mach:stepsMach, story:stepsRel, num:stepsRel }[q.kind], stepsLine, { rule:stepsRule, table:stepsTable, graph:stepsRead }[q.kind], { piece:stepsShad, dots:stepsShad, whole:stepsAll, gap:stepsAll }[q.kind], stepsReal][q.tab](add, q, R, set);
  }
  /* the pair to read first: one where the order matters */
  const p0I = P => Math.max(0, P.findIndex(p => p[0] !== p[1])), vdt = (id, words, ok) => { const v = S.votes[id]; return v == null ? "" : ` You said ${words[v]}${v === ok ? ", and that is right." : ". Look again."}`; };
  const yn = (ok, y, n, Y, N) => ({ ok:ok ? "y" : "n", keep:true, opts:[["y", Y || "Yes"], ["n", N || "No"]], why:{ y, n } });
  const DEFN = `A <b>function</b> is a relation that gives each input <b>exactly one</b> output.`;

  /* ---------------- tab 1: two sets, and arrows between them ---------------- */
  /* what is there to say about a relation: an input with two or more arrows, one with none, an output that is shared, one that isn’t used */
  function relInfo(M){ const from = M.A.map((_, i) => M.ar.filter(a => a[0] === i)), to = M.B.map((_, j) => M.ar.filter(a => a[1] === j)); return { from, to, two:from.findIndex(c => c.length > 1), none:from.findIndex(c => !c.length), sh:to.findIndex(c => c.length > 1), un:to.findIndex(c => !c.length) }; }
  const outs = (M, I, i) => listAnd(I.from[i].map(a => M.B[a[1]])), ins = (M, I, j) => listAnd(I.to[j].map(a => M.A[a[0]]));
  function lookAsk(M, w, N){
    const I = relInfo(M), { one, out } = N, share = I.sh >= 0 && [`No: ${ins(M, I, I.sh)} ${I.to[I.sh].length > 2 ? "all" : "both"} go to ${M.B[I.sh]}`, `That is fine: inputs can share an output. ${w === "ok" ? `Each ${one} still has exactly one ${out}.` : w === "two" ? `Count the arrows that start at ${M.A[I.two]}.` : `Look at ${M.A[I.none]}.`}`]; let a, W = [];
    if(w === "ok"){ a = [`Yes: each ${one} has exactly one ${out}`, `Yes. Exactly one arrow starts at each ${one}.${I.sh >= 0 ? ` ${ins(M, I, I.sh)} share an output, and that is allowed.` : ""}`]; if(share) W.push(share); if(I.un >= 0) W.push([`No: nothing goes to ${M.B[I.un]}`, `That is fine: not every output has to be used. Each ${one} still has exactly one ${out}.`]); W.push([`No: ${an(one)} has two ${out}s`, `Count the arrows that start at each ${one}. There is only one each time.`], [`No: the arrows cross`, `Arrows can cross. Count how many start at each ${one}.`]); }
    else if(w === "two"){ const n = I.from[I.two].length; a = [`No: ${N.num ? `${x_} = ${M.A[I.two]}` : M.A[I.two]} has ${NW(n)} ${out}s`, `Right: ${NW(n)} arrows start at ${M.A[I.two]}. It goes to ${outs(M, I, I.two)}.`]; W.push([`Yes: every ${one} has ${an(out)}`, `A function needs <b>exactly</b> one. ${M.A[I.two]} has ${NW(n)}: ${outs(M, I, I.two)}.`]); W.push(share || [`Yes: only one arrow goes to each ${out}`, `Count where the arrows <b>start</b>. ${cap(NW(n))} of them start at ${M.A[I.two]}.`]); }
    else { a = [`No: ${M.A[I.none]} has no ${out}`, `Right: no arrow starts at ${M.A[I.none]}. Put ${M.A[I.none]} in, and nothing comes out.`]; W.push([`Yes: no ${one} has two ${out}s`, `A function needs <b>exactly</b> one. ${M.A[I.none]} has none.`]); W.push(share || [`Yes: every ${out} is used`, `Look at where the arrows <b>start</b>. None of them starts at ${M.A[I.none]}.`]); }
    return { q:"Is this relation a function?", ok:"a", opts:[["a", a[0]], ["b", W[0][0]], ["c", W[1][0]]], why:{ a:a[1], b:W[0][1], c:W[1][1] }, ms:1300 };
  }
  function turnAsk(T, N){
    const w = wOf(T), I = relInfo(T), y = w === "ok" ? `Yes: exactly one arrow starts at each ${N.out} now.` : w === "two" ? `${cap(T.A[I.two])} goes to ${outs(T, I, I.two)} now. That is more than one.` : `${cap(T.A[I.none])} has no arrow now, so nothing comes out.`;
    return Object.assign({ q:`Now ${an(N.out)} goes in and ${an(N.one)} comes out. Is this a function?`, ms:1500 }, yn(w === "ok", y, w === "ok" ? `Count the arrows that start at each ${N.out}. There is exactly one.` : `Right. ${y}`));
  }
  function stepsMach(add, q, R, set){
    add("press", "Press A2 twice", "Press the same button on both machines. Then press it again.", { dur:5200, lin:.05 });
    add("use", "Which one would you use?", "Look at what you got each time you pressed A2.", { ask:{ q:"Which machine would you use?", ok:"p", keep:true, opts:[["p", "Machine P"], ["q", "Machine Q"]], why:{ p:"With P you know what you will get. The same button always gives the same snack.", q:"You might like a surprise! But you can’t say what A2 will give you." } } });
    add("arrows", "Draw it with arrows", "Each arrow joins a button to a snack it can give.", { dur:3400, lin:.06, say:`The button goes ${I_("in")}.<br>The snack comes ${O_("out")}.`, w:[SENT("A <b>relation</b> joins the things in one set to the things in another set.")] });
    add("def", "What is a function?", "Machine P is a function. On machine Q, two arrows start at A2, so machine Q is not a function.", { dur:1200, say:`A function gives each input exactly one output.`, w:[SENT(DEFN)] });
    add("same", "Two buttons, one snack", "Look at A1 and A4 on machine P.", { dur:900, ask:Object.assign({ q:"A1 and A4 both give chips. Is machine P still a function?" }, yn(true, "Yes: press A4 and you always get chips. Two inputs can share an output.", "Start at the button. Press A4 and you always get chips: exactly one output.")), w:[SENT("Two inputs <b>can</b> share an output.", { gate:"same" })] });
    if(set.what) add("turn", "Turn the arrows round", "Someone shows you their snack from machine P. Which button did they press?", { ask:turnAsk(turnR(R.P), { one:"button", out:"snack" }), w:[SENT("Turn a function round, and it may not be a function any more.", { gate:"turn" })] });
    add("live", "Explore", "Drag from a button to a snack to draw an arrow. Click an arrow to rub it out.", { dur:900, side:setsCard, sideKey:"live" });
  }
  function stepsRel(add, q, R, set){
    const M = R.M, w = R.w, num = q.kind === "num", N = num ? { one:"x-value", out:"y-value", num } : STORY[q.id], I = relInfo(M), p0 = num ? q.p[p0I(q.p)] : null;
    const rec = () => recTable(M.ar.map(a => [0, 0, M.A[a[0]], M.B[a[1]]]), { hx:num ? `${x_} (in)` : M.la, hy:num ? `${y_} (out)` : M.lb, upto:doneS("arrows") || S.step > IDX.arrows ? null : Math.floor(M.ar.length * S.pr + .02) });
    if(num) add("pair", "Read an ordered pair", `The order matters: ${PTn(p0)} and ${PTn([p0[1], p0[0]])} are different.`, { ask:{ q:`What does ${PTn(p0)} say?`, ok:"a", opts:[["a", `${nv(p0[0])} goes in, ${nv(p0[1])} comes out`], ["b", `${nv(p0[1])} goes in, ${nv(p0[0])} comes out`], ["c", `${nv(p0[0])} and ${nv(p0[1])} both go in`]], why:{ a:`Yes. The first number is ${x_}, the input. The second is ${y_}, the output.`, b:"The first number is the input. Read it from left to right.", c:"It is a pair: one input and its output." } } });
    add("arrows", "Draw the arrows", num ? "Each pair is one arrow, from the first number to the second." : `${N.say}`, { dur:700 * M.ar.length + 700, lin:.05, say:num ? `${I_("in")} on the left,<br>${O_("out")} on the right` : "", w:[{ h:rec, tab:true, live:true }, SENT(num ? "A <b>relation</b> is a set of ordered pairs." : "A <b>relation</b> joins the things in one set to the things in another set.")] });
    add("look", "Is it a function?", `Count the arrows that start at each ${N.one}.`, { ask:lookAsk(M, w, N), w:[SENT(DEFN, { gate:"look" })] });
    if(set.what && w !== "ok") add("fix", "Make it a function", w === "two" ? "Rub out one arrow." : "Change one thing.", { ask:fixAsk(M, w, N, I) });
    if(num) add("plot", "The pairs as points", `Each arrow is a point: the input goes across, and the output goes up.`, { dur:2200, ask:{ q:"One input has two outputs. What would you see on the graph?", ok:"a", opts:[["a", "One point above the other"], ["b", "Two points side by side"], ["c", "A point on an axis"]], why:{ a:`Yes: the same ${x_}, but two heights.${w === "two" ? ` Look at ${x_} = ${M.A[I.two]}.` : ""}`, b:`Side by side is the same <b>height</b>. That is two inputs with the same output, which is allowed.`, c:`A point on an axis has a 0 in it. That is fine.` } }, w:[SENT(`Two points one above the other: ${y_} is <b>not</b> a function of ${x_}.`, { gate:"plot" })] });
    if(set.what) add("turn", "Turn the arrows round", num ? `Swap the numbers in each pair: ${PTn(p0)} becomes ${PTn([p0[1], p0[0]])}.` : `Go from the ${N.out} back to the ${N.one}.`, { ask:turnAsk(R.T, N) });
    add("live", "Explore", num ? "Drag from one number to another to draw an arrow. Click an arrow to rub it out." : "Drag from one set to the other to draw an arrow. Click an arrow to rub it out.", { dur:900, side:setsCard, sideKey:"live" });
  }
  const arT = (M, a) => `<span class="nb">${M.A[a[0]]} → ${M.B[a[1]]}</span>`;
  function fixAsk(M, w, N, I){
    if(w === "two"){ const all = I.from.filter(c => c.length > 1).length > 1, T = I.from[I.two], O1 = M.ar.filter(a => I.from[a[0]].length === 1); 
      if(all) return { q:"How can you make it a function?", ok:"a", opts:[["a", "Keep only one arrow from each input"], ["b", "Draw more arrows"], ["c", "Turn one arrow round"]], why:{ a:"Yes. Then each input has exactly one output. (You can choose which arrow to keep.)", b:"Then even more inputs have two outputs.", c:"Then it doesn’t go from the first set to the second." }, ms:900 };
      const b = O1[0], c = O1.length > 1 ? O1[O1.length - 1] : null; return { q:"Which arrow could you rub out?", ok:"a", opts:[["a", arT(M, T[T.length - 1])], ["b", arT(M, b)]].concat(c ? [["c", arT(M, c)]] : []), why:{ a:T.length > 2 ? "Yes, and one more. Then each input has exactly one output." : `Yes. Now each ${N.one} has exactly one ${N.out}. (Or you could rub out ${arT(M, T[0])}.)`, b:`Then ${M.A[b[0]]} has none, and ${M.A[I.two]} still has ${NW(T.length)}.`, c:c ? `Then ${M.A[c[0]]} has none, and ${M.A[I.two]} still has ${NW(T.length)}.` : "" }, ms:900 }; }
    const s = I.sh >= 0 ? I.to[I.sh][I.to[I.sh].length - 1] : M.ar[0]; return { q:"How could you make it a function?", ok:"a", opts:[["a", `Take ${M.A[I.none]} out of the first set`], ["b", `Rub out ${arT(M, s)}`], ["c", I.un >= 0 ? `Take ${M.B[I.un]} out of the second set` : "Turn the arrows round"]], why:{ a:`Yes. Now everything in the first set has exactly one arrow. (Or you could give ${M.A[I.none]} ${an(N.out)}.)`, b:`Then ${M.A[s[0]]} has none as well.`, c:I.un >= 0 ? `An output that isn’t used is fine. ${M.A[I.none]} still has no arrow.` : `${M.A[I.none]} still has no arrow.` }, ms:900 };
  }

  /* ---------------- tab 2: the vertical line test ---------------- */
  const eqG = g => g.eq ? EQ0(g.eq.map(s => s === "x² + y²" ? `${SQ(x_)} + ${SQ(y_)}` : s === "y²" ? SQ(y_) : s === "|y|" ? `|${y_}|` : s === "x" ? x_ : s).join(" = ")) : g.s ? EQ0(`${y_} = ${exH(g.r.a)}`) : "";
  const ysW = ys => ys === "all" ? "every number" : ys.length ? ys.map(v => nv(v)).join(ys.length > 2 ? ", " : " or ") : "none";
  function stepsLine(add, q, R, set){
    const g = R.g, x1 = g.x1, Y = g.ys(x1), n = Y === "all" ? 9 : Y.length, P = { y:"yes", n:"no" }, v = g.fn ? "y" : "n", W = ["None", "One", "Two", "Three", "Too many to count"], w = i => i === 9 ? W[4] : W[i], dots = !!g.dots, tw = Y === "all" ? "" : Y.map(z => PTn([x1, z])).join(" and ");
    if(set.pred) add("pred", "What do you think?", `Each ${x_} is an input. Each ${y_} is an output.`, { ask:{ q:`Is ${y_} a function of ${x_}?`, hold:true, keep:true, ok:v, opts:[["y", "Yes"], ["n", "No"]] } });
    const cand = n === 9 ? [9, 1, 0] : n === 1 ? [1, 2, 0] : n === 2 ? [2, 1, 3] : n === 3 ? [3, 1, 2] : [n, 1, 2];
    add("one", "Try one input", `A vertical line joins all the places where ${x_} = ${nv(x1)}.`, { dur:900, ask:{ q:`How many points on the graph have ${x_} = ${nv(x1)}?`, ok:"a", opts:cand.map((c, i) => ["abc"[i], w(c)]).sort((p, z) => W.indexOf(p[1]) - W.indexOf(z[1])), keep:true, why:Object.fromEntries(cand.map((c, i) => ["abc"[i], i === 0 ? (n === 9 ? `Yes: every point on the line has ${x_} = 2, and ${y_} can be any number.` : `Yes: ${tw}.`) : n === 9 ? "The whole line is there. Every point on it counts." : c > n ? `Go straight up and down from ${nv(x1)}. Only count where the line meets the graph.` : `Go <b>up</b> from the axis and <b>down</b> as well.`])) }, w:[{ h:`${x_} = ${nv(x1)}: ${y_} ${Y === "all" ? "can be any number" : `= ${ysW(Y)}`}`, gate:"one" }] });
    if(g.edge != null){ const E = g.ys(g.edge), two = E.length > 1; add("ends", "Look at the ends", "A filled circle is on the graph. An open circle is not.", { dur:900, ask:{ q:`How many points have ${x_} = ${nv(g.edge)}?`, ok:two ? "b" : "a", keep:true, opts:[["a", "One"], ["b", "Two"]], why:{ a:two ? `Both circles are filled, so both points are on the graph.` : `Yes: only the filled circle, at ${PTn([g.edge, E[0]])}.`, b:two ? `Yes: both circles are filled, at ${E.map(z => PTn([g.edge, z])).join(" and ")}.` : `One circle is open. That point is not on the graph.` } }, w:[{ h:`${x_} = ${nv(g.edge)}: ${y_} = ${ysW(E)}`, gate:"ends" }] }); }
    const bad = g.fn ? 0 : g.ys(g.bad), fin = g.fn ? `One input,<br>never two outputs` : `One input,<br>${bad === "all" ? "too many outputs to count" : `${NW(bad.length)} outputs`}`;
    add("sweep", "Slide the line across", `Everywhere the line goes is one input. Count the points it meets.`, { dur:g.fn ? 5200 : 3400, lin:.04, say:() => S.step > IDX.sweep || doneS("sweep") ? fin + (G.wide && S.votes.pred != null ? `<br><small>${vdt("pred", P, v).trim()}</small>` : "") : `Does the line ever<br>meet the graph twice?`, w:[{ h:g.fn ? `${y_} <b class="cG">is</b> a function of ${x_}` : `${y_} is <b class="cM">not</b> a function of ${x_}`, ans:true, end:true }] });
    add("test", "The vertical line test", `One vertical line is one input. If it meets the graph twice, that input has two outputs.`, { say:`If <b>any</b> vertical line meets the graph more than once, it is not a function.`, w:[SENT("<b>Vertical line test:</b> no vertical line can meet the graph of a function more than once.")] });
    if(set.what){
      if(g.lv) add("level", "What about a level line?", `This line is ${EQ0(`${y_} = ${nv(g.lv[0])}`)}.`, { dur:900, ask:Object.assign({ q:`A level line meets the graph ${g.lv[1].length === 2 ? "twice" : "three times"}. Is it still a function?` }, yn(true, `Yes: ${listAnd(g.lv[1].map(nv))} ${g.lv[1].length > 2 ? "all" : "both"} give ${nv(g.lv[0])}. Inputs can share an output.`, `A level line is one <b>output</b>. Inputs can share an output: ${listAnd(g.lv[1].map(nv))} ${g.lv[1].length > 2 ? "all" : "both"} give ${nv(g.lv[0])}.`)) });
      if(g.lvAll) add("level", "Always 3", "Put in 1, or 2, or −4.", { dur:900, ask:Object.assign({ q:"Every input gives 3. Is it still a function?" }, yn(true, "Yes: each input has exactly one output. It just happens to be 3 every time.", "Put in any number. Exactly one number comes out: 3.")) });
      if(g.none != null) add("none", "No output?", `The line at ${x_} = ${nv(g.none)} doesn’t meet the graph.`, { dur:900, ask:{ q:"Is it still a function?", ok:"a", opts:[["a", `Yes: ${nv(g.none)} is not one of its inputs`], ["b", `No: ${nv(g.none)} has no output`]], keep:true, why:{ a:g.br != null ? "Yes: you can’t divide by 0, so 0 can’t go in. Every number that <b>can</b> go in has exactly one output." : `Yes: ${nv(g.none)} has no square root here, so it can’t go in. Every number that <b>can</b> go in has exactly one output.`, b:`Then ${nv(g.none)} is not an input at all. Every number that <b>can</b> go in has exactly one output.` } }, w:[SENT("The numbers that can go in are the <b>domain</b>. See Shadows.", { gate:"none" })] });
      if(g.keep) add("keep", "Keep part of it", "Rub out some of the graph, so that no vertical line meets it twice.", { dur:900, ask:{ q:"Which part is the graph of a function?", ok:"a", opts:[["a", g.keep[0]], ["b", g.keep[1]]], why:{ a:`Yes. ${g.keep[2]}`, b:g.keep[3] } } });
    }
    add("live", "Explore", "Drag the line. Then draw a graph of your own: is your first initial a function?", { dur:900, side:lineCard, sideKey:"live" });
  }

  /* ---------------- tab 3: f of x ---------------- */
  const evH = (r, v) => { const s = exH(r.a, { v }), n = nv(r.f(v)); return s.replace(/<[^>]+>/g, "") === n ? n : `${s}`; };
  const bkH = (r, v, xs) => [{ h:EQ0(`${exH(r.a)} = ${nv(v)}, so ${x_} = ${GR(xs)}`), gate:"back" }];
  function stepsRule(add, q, R, set){
    const { b, r } = R, c = b.c, d = b.d, F = v => nv(r.f(v)), rl = ruH(r), rows = () => { const L = [[c, r.f(c)]]; if(told("neg")) L.push([d, r.f(d)]); return L; };
    add("mean", `What is ${fx("f", c)}?`, `${rl}. We say “f of x”.`, { ask:{ q:`What does ${fx("f", nv(c))} mean?`, ok:"a", opts:[["a", `What comes out when ${nv(c)} goes in`], ["b", `${f_} × ${nv(c)}`], ["c", `What goes in when ${nv(c)} comes out`]], why:{ a:`Yes. ${f_} is the name of the function, and ${nv(c)} is the input.`, b:`These brackets don’t mean times. ${f_} is a name, not a number.`, c:`The number in the brackets goes <b>in</b>.` } }, w:[{ h:rl }, SENT(`${fx("f", x_)} is the output when ${x_} goes in.`, { gate:"mean" })] });
    add("sub", `Put in ${nv(c)}`, `Write ${nv(c)} in place of ${x_}${(exH(r.a).match(/class="lv"/g) || []).length > 1 ? ", every time" : ""}.`, { dur:3600, lin:.05, say:`${I_(nv(c))} goes in<br>place of ${x_}`, w:[{ h:ruSub(r, c) }, { h:fv("f", c, `<b class="cG">${F(c)}</b>`), end:true }] });
    const near = b.w || [];
    add("neg", "A negative input", `Put brackets round the negative number.`, { dur:900, ask:{ q:`What is ${fx("f", nv(d))}?`, ok:"a", opts:[["a", F(d)], ["b", nv(near[0][0])], ["c", nv(near[1][0])]], why:{ a:`Yes: ${evH(r, d)} = ${F(d)}.`.replace(/^Yes: (.*)\.$/, (m, t) => `Yes: ${EQ0(t)}.`), b:near[0][1], c:near[1][1] }, ms:2200 }, w:[{ h:EQ0(`${fx("f", nv(d))} = ${exH(r.a, { v:d })} = <b class="cG">${F(d)}</b>`), gate:"neg" }] });
    add("graph", "Every input, every output", `Put each input across and its output up. Then ${EQ0(`${y_} = ${fx("f", x_)}`)} is the graph.`, { dur:4200, lin:.05, say:`${EQ0(`${y_} = ${fx("f", x_)}`)}<br>The output is the height.` });
    add("where", `Find ${fx("f", c)} on the graph`, "Look at the point you marked.", { ask:{ q:`Where can you see ${fx("f", nv(c))}?`, ok:"a", opts:[["a", `It is the height at ${x_} = ${nv(c)}`], ["b", `It is where the height is ${nv(c)}`], ["c", `It is how far across the point is`]], why:{ a:`Yes: go across to ${nv(c)}, then ${r.f(c) < 0 ? "down" : "up"} to the graph. The height is ${F(c)}.`, b:`${nv(c)} is the input, so start on the x-axis.`, c:`Across is the <b>input</b>. The output is the height.` }, ms:1700 } });
    if(set.what && b.b) add("back", "Work backwards", `Now you know what came out.`, { ask:{ q:`${EQ0(`${fx("f", x_)} = ${nv(b.b[0])}`)}. What is ${x_}?`, ok:"a", opts:[["a", b.b[1]], ["b", b.b[2][0][0]], ["c", b.b[2][1][0]]], why:{ a:`Yes: ${b.b[1].split(" and ").map(t => fv("f", +t.replace(MINUS, "-"), nv(b.b[0]))).join(" and ")}.${/ and /.test(b.b[1]) ? " Two inputs can share an output." : ""}`, b:b.b[2][0][1], c:b.b[2][1][1] }, ms:1700 }, w:bkH(r, b.b[0], b.b[1]) });
    if(set.hard && b.e) add("plus", `What is ${fx("f", `${x_} + 1`)}?`, `Put ${x_} + 1 in place of ${x_}, with brackets round it.`, { ask:{ q:`What is ${fx("f", `${x_} + 1`)}?`, ok:"a", opts:[["a", EQ0(exH(RU(b.e[0]).a))], ["b", EQ0(exH(RU(b.e[1][0][0]).a))], ["c", EQ0(exH(RU(b.e[1][1][0]).a))]], why:{ a:"Yes: all of x + 1 goes in.".replace("x + 1", `${x_} + 1`), b:b.e[1][0][1], c:b.e[1][1][1] } }, w:[{ h:EQ0(`${fx("f", `${x_} + 1`)} = ${exH(r.a, { x:"§" }).replace(/<i class="lv">§<\/i>/g, r.s === "12/x" ? `${x_} + 1` : r.s === "2^x" ? `${x_} + 1` : `(${x_} + 1)`)}`), gate:"plus" }, { h:EQ0(`= ${GR(exH(RU(b.e[0]).a))}`), gate:"plus" }] });
    add("live", "Explore", "Drag the input. Watch what goes in and what comes out.", { dur:900, side:fCard, sideKey:"live" });
  }
  function stepsTable(add, q, R, set){
    const { b, xs, ys } = R, f = x => ys[xs.indexOf(x)], T = () => tabF(xs, ys, S.step >= IDX.read && told("read") ? xs.indexOf(b.rd) : -1), [i, j] = b.sum, sv = f(i) + f(j), tr = f(i + j);
    add("read", "Read the table", `The top row goes in. The bottom row comes out.`, { ask:{ q:`What is ${fx("f", nv(b.rd))}?`, ok:"a", opts:[["a", nv(f(b.rd))], ["b", nv(b.wr[0])], ["c", nv(b.w2[0])]], why:{ a:`Yes: find ${nv(b.rd)} in the top row. The number below it is ${nv(f(b.rd))}.`, b:b.wr[1], c:b.w2[1] } }, w:[{ h:() => T(), tab:true }, { h:fv("f", b.rd, GR(nv(f(b.rd)))), gate:"read" }] });
    add("add", "Two outputs", "Find each output first. Then add.", { ask:{ q:`What is ${EQ0(`${fx("f", i)} + ${fx("f", j)}`)}?`, ok:"a", opts:[["a", nv(sv)], ["b", nv(tr)]].concat([["c", nv(i + j)]].filter(o => ![nv(sv), nv(tr)].includes(o[1]))), why:{ a:`Yes: ${EQ0(`${f(i)} + ${f(j)} = ${sv}`)}.`, b:`That is ${fx("f", i + j)}. Find ${fx("f", i)} and ${fx("f", j)} first, then add the <b>outputs</b>.`, c:"That adds the inputs. Find the outputs first." } }, w:[{ h:EQ0(`${fx("f", i)} + ${fx("f", j)} = ${f(i)} + ${f(j)} = ${GR(sv)}`), gate:"add" }] });
    add("back", "Work backwards", "Now you know what came out.", { ask:{ q:`${EQ0(`${fx("f", x_)} = ${nv(b.bk[0])}`)}. What is ${x_}?`, ok:"a", opts:[["a", b.bk[1]], ["b", b.bw[0][0]], ["c", b.bw[1][0]]], why:{ a:`Yes: ${nv(b.bk[0])} is in the bottom row, under ${b.bk[1]}.`, b:b.bw[0][1], c:b.bw[1][1] } }, w:[{ h:EQ0(`${fx("f", x_)} = ${nv(b.bk[0])}, so ${x_} = ${GR(b.bk[1])}`), gate:"back" }] });
    add("graph", "Plot it", `Each column is a point: the input goes across, and the output goes up.`, { dur:2600, lin:.05, say:`${EQ0(`${y_} = ${fx("f", x_)}`)}<br>The output is the height.` });
    if(set.what){ const h = b.x0 === -1 ? .5 : 1.5, lo = f(Math.floor(h)), hi = f(Math.ceil(h)); add("half", "In between", "The table only has whole numbers.", { ask:{ q:`What is ${fx("f", nv(h))}?`, ok:"a", opts:[["a", "The table doesn’t say"], ["b", nv((lo + hi) / 2)], ["c", nv(lo)]], why:{ a:`Yes: the table gives five pairs, and that is all we know about ${f_}.`, b:`That is halfway between ${lo} and ${hi}. It could be right, but nothing here says the graph is straight.`, c:`That is ${fx("f", Math.floor(h))}.` } } }); }
    add("live", "Explore", "Drag any point up or down. Is it always a function?", { dur:900, side:tabCard, sideKey:"live" });
  }
  const tabF = (xs, ys, on) => `<table class="ftab"><tr><th>${x_}</th>${xs.map((x, i) => `<td class="${i === on ? "on" : ""}">${nv(x)}</td>`).join("")}</tr><tr><th>${fx("f", x_)}</th>${ys.map((y, i) => `<td class="${i === on ? "on" : ""}">${nv(y)}</td>`).join("")}</tr></table>`;
  function stepsRead(add, q, R, set){
    const { b, r } = R, F = v => nv(r.f(v)), z = F(0);
    add("read", "Read the graph", `The input goes across. The output is the height.`, { ask:{ q:`What is ${fx("f", nv(b.rd))}?`, ok:"a", opts:[["a", F(b.rd)], ["b", nv(b.w[0][0])], ["c", nv(b.w[1][0])]], why:{ a:`Yes: go across to ${nv(b.rd)}, then ${r.f(b.rd) < 0 ? "down" : "up"} to the graph.`, b:b.w[0][1], c:b.w[1][1] }, ms:1700 }, w:[{ h:fv("f", b.rd, GR(F(b.rd))), gate:"read" }] });
    add("back", "Work backwards", `Now you know what came out. Start on the y-axis.`, { ask:{ q:`${EQ0(`${fx("f", x_)} = ${nv(b.bk[0])}`)}. What is ${x_}?`, ok:"a", opts:[["a", b.bk[1]], ["b", b.bk[2][0][0]], ["c", b.bk[2][1][0]]], why:{ a:`Yes: the height is ${nv(b.bk[0])} there.${/ and /.test(b.bk[1]) ? " Two inputs share that output." : ""}`, b:b.bk[2][0][1], c:b.bk[2][1][1] }, ms:1700 }, w:[{ h:EQ0(`${fx("f", x_)} = ${nv(b.bk[0])}`), gate:"back" }, { h:EQ0(`${x_} = ${GR(b.bk[1])}`), gate:"back" }] });
    if(set.what) add("zero", `What is ${fx("f", 0)}?`, "The input is 0. Where is that on the x-axis?", { ask:{ q:`Where can you see ${fx("f", 0)}?`, ok:"a", opts:[["a", "Where the graph crosses the y-axis"], ["b", "Where the graph crosses the x-axis"], ["c", "At the lowest point"]].slice(0, r.s === "2^x" ? 2 : 3), why:{ a:`Yes: across 0, and the height is ${z}. So ${fv("f", 0, z)}.`, b:`There the <b>output</b> is 0. Here the input is 0.`, c:`The lowest point can be anywhere. Go across 0.` }, ms:1400 }, w:[{ h:fv("f", 0, GR(z)), gate:"zero" }] });
    add("rule", "Check with the rule", `The rule for this graph is ${ruH(r)}.`, { dur:900, say:fv("f", b.rd, F(b.rd)) + " ✓", w:[{ h:ruH(r) }, { h:ruSub(r, b.rd) }, { h:fv("f", b.rd, `<b class="cG">${F(b.rd)}</b>`) }] });
    add("live", "Explore", "Drag the input. Watch what goes in and what comes out.", { dur:900, side:fCard, sideKey:"live" });
  }

  /* ---------------- tab 4: domain and range, as shadows ---------------- */
  const flipC = v => v.set || v.not != null ? v : IV(v.lo, v.hi, v.lo > -INF && !v.lc, v.hi < INF && !v.hc);
  const okEnd = v => (v.lc ? `${nv(v.lo)} is in` : `${nv(v.lo)} is not in`) + ", and " + (v.hc ? `${nv(v.hi)} is in` : `${nv(v.hi)} is not`);
  const endY = b => b.zig ? [b.zig[0][1], b.zig[b.zig.length - 1][1]] : [RU(b.s).f(b.a), RU(b.s).f(b.b)];
  function stepsShad(add, q, R, set){
    const b = R.b, D = R.D, V = R.R, dots = !!b.d, uniq = L => { const s = new Set(); return L.filter(o => !s.has(o[1]) && s.add(o[1])); }, mk = (ok, okW, W, x) => { const L = uniq([["a", ivH(ok, x), okW]].concat(W.filter(Boolean).map(z => ["", ivH(z[0], x), z[1]]))).slice(0, 3).map((o, i) => ["abc"[i], o[1], o[2]]); return { ok:"a", opts:L.map(o => [o[0], o[1]]), why:Object.fromEntries(L.map(o => [o[0], o[2]])) }; };
    add("light", "Shine a light", dots ? "The light goes straight up and down. Each point makes a shadow on the x-axis." : "The light goes straight up and down. The shadow on the x-axis shows every input the graph uses.", { dur:3200, lin:.05, say:`The shadow is<br>the ${I_("domain")}`, w:[SENT(`The <b>domain</b> is all the inputs: every ${x_} you can use.`)] });
    add("dom", "The domain", dots ? "Read the shadow." : "A filled circle is on the graph. An open circle is not.", { ask:Object.assign({ q:"What is the domain?" }, dots ? mk(D, "Yes: these are the only inputs.", [[IV(D.set[0], D.set[D.set.length - 1], 1, 1), `That includes every number in between. There is no point at ${x_} = ${nv(gapIn(D.set))}.`], [V, "Those are the heights. The domain is how far <b>across</b>."]], "x") : mk(D, `Yes: ${okEnd(D)}.`, [[flipC(D), `Look at the circles again. A filled circle means ≤, and an open circle means &lt;.`], [V, `That is how far <b>up and down</b> it goes. The domain is across.`]], "x")), w:[{ h:`Domain: ${ivH(D, "x")}`, gate:"dom" }] });
    const [y0, y1] = dots ? [0, 0] : endY(b), lo = Math.min(y0, y1), hi = Math.max(y0, y1), eR = IV(lo, hi, y0 < y1 ? b.ea === "c" : b.eb === "c", y0 < y1 ? b.eb === "c" : b.ea === "c");
    add("ran", "The range", dots ? "Now the light goes straight across, onto the y-axis." : "Now the light goes straight across. How low does the graph go? How high?", { ask:Object.assign({ q:"What is the range?", ms:3000 }, dots ? mk(V, "Yes: these are the only heights. Write each one once.", [[IV(V.set[0], V.set[V.set.length - 1], 1, 1), `That includes every number in between. No point has a height of ${nv(gapIn(V.set))}.`], [D, "Those are the inputs. The range is how far <b>up and down</b>."]], "y") : mk(V, V.set ? `Yes: ${nv(V.set[0])} is the only height.` : `Yes: ${okEnd(V)}.`, [ivKey(eR) !== ivKey(V) && lo !== hi ? [eR, `Those are the heights of the two ends. In between, the graph goes ${V.lo < lo ? "lower" : "higher"}${V.lo < lo && V.hi > hi ? " and higher" : ""}.`] : null, [flipC(V), "Look at the circles again. Which heights does the graph really have?"], [D, `Those are the inputs. The range is how far <b>up and down</b> it goes.`]], "y")), w:[SENT(`The <b>range</b> is all the outputs: every ${y_} you can get.`), { h:`Range: ${ivH(V, "y")}`, gate:"ran" }] });
    if(set.what){
      if(dots){ const rep = b.d.map(p => p[1]).find((y, i, a) => a.indexOf(y) !== i), n = b.d.filter(p => p[1] === rep).length; add("ex", "The same height", `${cap(NW(n))} of the points have a height of ${nv(rep)}.`, { ask:{ q:`How many times do you write ${nv(rep)} in the range?`, ok:"a", keep:true, opts:[["a", "Once"], ["b", n === 2 ? "Twice" : "Three times"]], why:{ a:`Yes: the range is a list of the outputs you can get. ${nv(rep)} is one of them.`, b:`The range says which outputs you can get, not how often.` } } }); }
      else { const T = endFlip(b), A = pieceDR(T.b), cD = ivKey(A.D) !== ivKey(D), cR = ivKey(A.R) !== ivKey(V), y = T.y; add("ex", T.open ? "Open it up" : "Fill it in", `Look at the end at ${PTn([T.x, r6(y)])}.`, { ask:{ q:`Make that circle ${T.open ? "open" : "filled"}. What changes?`, ok:cR ? "a" : "b", keep:true, opts:[["b", "Only the domain"], ["c", "Only the range"], ["a", "The domain and the range"]], why:{ a:cR ? `Yes: ${T.open ? "now" : "now"} ${nv(T.x)} is ${T.open ? "not " : ""}in the domain, and ${nv(y)} is ${T.open ? "not " : ""}in the range.` : `The domain changes. But another part of the graph has a height of ${nv(y)}, so the range stays the same.`, b:cR ? `The domain changes. The range does too: no other point has a height of ${nv(y)}.` : `Yes: ${nv(T.x)} is ${T.open ? "not " : ""}in the domain now. Another part of the graph has a height of ${nv(y)}, so the range stays the same.`, c:`The circle is at ${x_} = ${nv(T.x)}. ${T.open ? `Now ${nv(T.x)} can’t go in` : `Now ${nv(T.x)} can go in`}, so the domain changes.` } } }); }
    }
    add("live", "Explore", dots ? "Drag the points. Watch both shadows." : "Drag the ends along the graph. Click an end to open it or fill it in.", { dur:900, side:shCard, sideKey:"live" });
  }
  const gapIn = s => { for(let i = 1; i < s.length; i++) if(s[i] - s[i - 1] > 1.5) return Math.round((s[i] + s[i - 1]) / 2) === s[i] ? s[i] - 1 : Math.round((s[i] + s[i - 1]) / 2); return (s[0] + s[1]) / 2; };
  /* change one end: an open one is filled in, or else the right-hand one is opened */
  function endFlip(b){ const w = b.ea === "o" ? "ea" : "eb", open = b[w] === "c", e = b.zig ? (w === "ea" ? b.zig[0] : b.zig[b.zig.length - 1]) : [w === "ea" ? b.a : b.b, endY(b)[w === "ea" ? 0 : 1]]; return { b:Object.assign({}, b, { [w]:open ? "o" : "c" }), w, open, x:e[0], y:e[1] }; }
  function stepsAll(add, q, R, set){
    const b = R.b, r = R.r, D = R.D, V = R.R, gap = q.kind === "gap", W = WIN4(b), see = i => i ? IV(Math.round(W.y0 + .6), Math.round(W.y1 - .6), 1, 1) : IV(Math.round(W.x0 + .6), Math.round(W.x1 - .6), 1, 1), op = (L, x, i) => L.map(([v, why]) => [ivH(v === "see" ? see(i) : v, x), why]), dw = op(b.dw, "x", 0), rw = op(b.rw, "y", 1);
    const okD = gap ? { "√x":"Yes: 0 and every positive number.", "6/x":"Yes: every number except 0.", "√(x − 2)":`Yes: ${x_} ${MINUS} 2 can’t be less than 0.`, "√(9 − x²)":`Yes: ${EQ0(`9 ${MINUS} ${SQ(x_)}`)} can’t be less than 0.` }[b.s] : "Yes: every number works.", okR = V.set ? "Yes: 3 is the only output." : V.not != null ? "Yes: every number except 0." : V.lo === -INF && V.hi === INF ? "Yes: it goes up for ever and down for ever." : V.hi === INF ? `Yes: ${V.lc ? `${nv(V.lo)} is the lowest it goes` : `it gets close to ${nv(V.lo)} but never there`}, and it goes up for ever.` : V.lo === -INF ? `Yes: ${nv(V.hi)} is the highest it goes, and it goes down for ever.` : `Yes: the lowest is ${nv(V.lo)} and the highest is ${nv(V.hi)}.`;
    const eq = EQ0(`${y_} = ${exH(r.a)}`);
    add("try", gap ? "Try some inputs" : "What can go in?", gap ? `One of these doesn’t work. ${b.why}` : "Try a big number and a negative number. Can you find a number that doesn’t work?", { dur:3000, lin:.05, w:[{ h:() => tryT(b, r, doneS("try") || S.step > IDX.try ? 3 : Math.floor(S.pr * 3.4)), tab:true, live:true }] });
    add("dom", "The domain", gap ? "Which numbers can go in?" : "The light goes straight up and down. The shadow on the x-axis shows every input." , { dur:900, ask:{ q:`What is the domain of ${eq}?`, ok:"a", ms:2400, opts:[["a", ivH(D, "x")], ["b", dw[0][0]], ["c", dw[1][0]]], why:{ a:okD, b:dw[0][1], c:dw[1][1] } }, w:[SENT(`The <b>domain</b> is all the inputs: every ${x_} you can use.`), { h:`Domain: ${ivH(D, "x")}`, gate:"dom" }] });
    add("ran", "The range", "Now the light goes straight across. How low does the graph go? How high?", { ask:{ q:"What is the range?", ok:"a", ms:2800, opts:[["a", ivH(V, "y")], ["b", rw[0][0]], ["c", rw[1][0]]], why:{ a:okR, b:rw[0][1], c:rw[1][1] } }, w:[SENT(`The <b>range</b> is all the outputs: every ${y_} you can get.`), { h:`Range: ${ivH(V, "y")}`, gate:"ran" }] });
    if(set.what){ const [v, yes, why] = b.q; add("ex", `Can it be ${nv(v)}?`, `Can ${y_} ever be ${nv(v)}?`, { ask:Object.assign({ q:`Is ${nv(v)} in the range?` }, yn(!!yes, yes ? why : why.replace(/^No: /, "").replace(/^./, c => c.toUpperCase()), yes ? why.replace(/^Yes: /, "").replace(/^./, c => c.toUpperCase()) : why.replace(/^No: /, "Right: "))) }); }
    add("live", "Explore", "Drag the ends to cut out a piece. Drag an end off the side to let the graph go on for ever.", { dur:900, side:shCard, sideKey:"live" });
  }
  const tryT = (b, r, n) => `<table class="ftab tr3"><tr><th>${x_}</th>${b.tr.map((v, i) => `<td class="${i >= n ? "off" : ""}">${nv(v)}</td>`).join("")}</tr><tr><th>${y_}</th>${b.tr.map((v, i) => `<td class="${i >= n ? "off" : isFinite(r.f(v)) ? "" : "bad"}">${isFinite(r.f(v)) ? nv(r.f(v)) : "none"}</td>`).join("")}</tr></table>`;

  /* ---------------- tab 5: a story decides what is allowed ---------------- */
  const inU = (b, v) => ({ tick:`${nv(v)} ticket${v === 1 ? "" : "s"}`, fence:`${nv(v)} m wide`, ball:`${nv(v)} s`, batt:`${nv(v)} h`, hire:`${nv(v)} h` })[b.id], outU = (b, v) => b.uy === "$" ? money(v).replace("-", MINUS) : b.uy === "%" ? `${nv(v)}%` : `${nv(v)} ${b.uy}`;
  function stepsReal(add, q, R, set){
    const b = R.b, N = b.f, X = b.x, v = b.at, rl = b.ru ? ruH(b.ru, N, X) : "", D = v => fv(N, v, nv(b.F(v))), hire = b.id === "hire", bk = b.bk, Rx = set => ivH(set, N), hh = b.D.set ? "the numbers" : "";
    add("mn", `What does ${fx(N, nv(v))} mean?`, `${b.note}`, { ask:{ q:`What does ${D(v)} mean?`, ok:"a", ms:1700, opts:[["a", b.mean[0]], ["b", b.mean[1]], ["c", b.mean[2]]], why:{ a:`Yes: ${nv(v)} goes in, and ${nv(b.F(v))} comes out.`, b:b.mw[0], c:b.mw[1] } }, w:(rl ? [{ h:rl }] : []).concat([{ h:rl ? EQ0(`${fx(N, nv(v))} = ${exH(b.ru.a, { v })} = ${GR(nv(b.F(v)))}`) : D(v), gate:"mn" }]) });
    add("dm", "What can go in?", b.D.set ? "Think about the story, not only the rule." : "Think about the story, not only the rule. What is the smallest it can be? The biggest?", { ask:{ q:b.dq, ok:"a", ms:1500, opts:[["a", ivH(b.D, X)], ["b", ivH(b.dw[0][0], X)], ["c", ivH(b.dw[1][0], X)]], why:{ a:{ tick:"Yes: whole tickets, and up to 6.", fence:`Yes: both sides have to be more than 0.`, ball:"Yes: from when it is thrown to when it lands.", batt:`Yes: after 10 hours it is empty, because ${EQ0("8 × 10 = 80")}.`, hire:"Yes: any time up to 4 hours, but not 0." }[b.id], b:b.dw[0][1], c:b.dw[1][1] } }, w:[SENT("The story decides the <b>domain</b>."), { h:`Domain: ${ivH(b.D, X)}`, gate:"dm" }] });
    add("graph", "The graph", { tick:"There is a point for each number of tickets. The points aren’t joined: you can’t buy 2½ tickets.", fence:"Only draw it where the story makes sense. At 0 and 10 there is no garden, so those ends are open.", ball:"Only draw it from when it is thrown to when it lands.", batt:"Only draw it until the battery is empty.", hire:"Just after 1 hour, you start to pay for 2. The filled end shows which price you pay." }[b.id], { dur:3000, lin:.05, say:`The graph stops<br>where the story stops` });
    add("rng", "What can come out?", "Look at the heights.", { ask:{ q:`What is the range?`, ok:"a", ms:2400, opts:[["a", Rx(b.R)], ["b", Rx(b.rw[0][0])], ["c", Rx(b.rw[1][0])]], why:{ a:{ tick:"Yes: only these six costs.", fence:`Yes: the biggest is ${EQ0("5 × 5 = 25")}, when the garden is a square.`, ball:"Yes: it goes up to 20 m, then comes down to the ground.", batt:"Yes: it goes down from 80% to 0%.", hire:"Yes: only these four costs." }[b.id], b:b.rw[0][1], c:b.rw[1][1] } }, w:[{ h:`Range: ${Rx(b.R)}`, gate:"rng" }] });
    add("bk", "Work backwards", "Now you know what came out.", { ask:{ q:hire ? `${EQ0(`${fx(N, LV(X))} = ${nv(bk[0])}`)}. What could ${LV(X)} be?` : `${EQ0(`${fx(N, LV(X))} = ${nv(bk[0])}`)}. What is ${LV(X)}?`, ok:"a", ms:1700, opts:[["a", bk[1]], ["b", bk[2][0][0]], ["c", bk[2][1][0]]], why:{ a:hire ? "Yes: all of those times cost $10. Inputs can share an output." : / and /.test(bk[1]) ? `Yes: both of them give ${nv(bk[0])}. Inputs can share an output.` : `Yes: ${fv(N, +bk[1], nv(bk[0]))}.`, b:bk[2][0][1], c:bk[2][1][1] } }, w:[{ h:EQ0(`${fx(N, LV(X))} = ${nv(bk[0])}`), gate:"bk" }, { h:hire ? ivH(IV(1, 2, 0, 1), X) : EQ0(`${LV(X)} = ${GR(bk[1])}`), gate:"bk" }] });
    if(set.what) add("out", hire ? "On the edge" : "Outside the domain", hire ? "Look at the open end and the filled end." : `The rule still gives an answer for ${nv(b.out[0])}.`, { ask:{ q:hire ? "You have the bike for exactly 1 hour. What does it cost?" : `The rule gives ${fv(N, b.out[0], nv(b.out[1]))}. What does that tell you?`, ok:"a", opts:[["a", b.out[2]], ["b", b.out[3]], ["c", b.out[4]]], why:hire ? { a:"Yes: a filled end is on the graph.", b:"The open end is not on the graph.", c:"An open end is not on the graph, so there is only one cost." } : { a:`Yes: ${nv(b.out[0])} is outside the domain, so the answer doesn’t mean anything here.`, b:`That can’t happen. ${nv(b.out[0])} is outside the domain.`, c:`The rule is fine inside the domain. ${nv(b.out[0])} is outside it.` } } });
    add("live", "Explore", { tick:"Drag along. Which costs can you get?", fence:"Drag the width. When is the area the biggest?", ball:"Drag the time. When is it at the same height twice?", batt:"Drag the time. When is it at 20%?", hire:"Drag the time. Find the places where the cost jumps." }[b.id], { dur:900, side:realCard, sideKey:"live" });
  }


  /* ---------------- tab 1: two sets ----------------
     where everything goes: two rounded sets, the things in them one under another */
  function setAt(b, M, o){
    o = o || {}; const u = G.u, n = Math.max(M.A.length, M.B.length), hd = o.head === false ? .5 : 2, H = Math.min(b.h - u * (hd + .4), n * u * 3.3 + u * 1.2), gap = (H - u * .9) / n, fs = Math.min(u * 1.22, gap * .52), wOfL = L => Math.max(...L.map(s => txW(s, fs, M.num ? "mt" : "ui"))) + fs * 2.2;
    let wa = Math.max(wOfL(M.A), u * 3.6), wb = Math.max(wOfL(M.B), u * 3.6); const mg = Math.min(u * 11, Math.max(u * 4.2, b.w - wa - wb - u)), W = wa + wb + mg, z = Math.min(1, (b.w - 4) / W), g = mg * z; wa *= z; wb *= z;
    const x0 = b.x + (b.w - W * z) / 2, top = b.y + u * hd + Math.max(0, (b.h - u * (hd + .4) - H) / 2), at = (N, j) => top + H / 2 + (j - (N - 1) / 2) * gap, fz = fs * Math.min(1, z * 1.04);
    return { fs:fz, xa:x0 + wa / 2, xb:x0 + wa + g + wb / 2, wa, wb, top, H, gap, ya:i => at(M.A.length, i), yb:j => at(M.B.length, j), ax:x0 + wa - fz * .55, bx:x0 + wa + g + fz * .55, r:Math.max(3, fz * .22) };
  }
  /* o = { n how many arrows so far (a part of one is on its way), hot:[arrow numbers] pink, rb: {i, t} an arrow being rubbed out, turn 0 to 1, dim, count: how many arrows start at each input, out:{i, t} an input taken out, sel, o } */
  function setsS(sp, key, b, M, o){
    o = o || {}; const u = G.u, A = setAt(b, M, o), op = o.o == null ? 1 : o.o, n = o.n == null ? 99 : o.n, tr = o.turn || 0, cls = M.num ? "mt" : "ui", I = M.A, J = M.B, hot = o.hot || [];
    const ov = (x, w, c, f) => `<rect x="${f1(x - w / 2)}" y="${f1(A.top)}" width="${f1(w)}" height="${f1(A.H)}" rx="${f1(Math.min(w / 2, u * 2.2))}" fill="${f}" stroke="${c}" stroke-width="2.4"/>`;
    sp.push(rawS(key + "sA", ov(A.xa, A.wa, tr > .5 ? CO : CI, tr > .5 ? "#fff7ed" : "#eff6ff"), { z:0, o:op }), rawS(key + "sB", ov(A.xb, A.wb, tr > .5 ? CI : CO, tr > .5 ? "#eff6ff" : "#fff7ed"), { z:0, o:op }));
    if(o.head !== false){ const hs = { fs:Math.min(u * .98, A.fs * 1.05), o:op }; lblS(sp, key + "hA", A.xa, A.top - u * .55, M.la, Object.assign({ c:tr > .5 ? CO : CI, cls:M.num ? "mt it" : "ui" }, hs)); lblS(sp, key + "hB", A.xb, A.top - u * .55, M.lb, Object.assign({ c:tr > .5 ? CI : CO, cls:M.num ? "mt it" : "ui" }, hs)); }
    const cnt = i => M.ar.filter(a => a[tr > .5 ? 1 : 0] === i).length, tag = (i, side) => { if(!o.count) return; const c = cnt(i), y = side ? A.yb(i) : A.ya(i), x = side ? A.xb + A.wb / 2 + u * .5 : A.xa - A.wa / 2 - u * .5, f = Math.min(u * .92, A.fs); if(x > b.x + u && x < b.x + b.w - u * 1) sp.push(txS(key + (side ? "cB" : "cA") + i, x, y + f * .35, c === 1 ? "1 ✓" : String(c), { a:side ? "start" : "end", cls:"ui", fs:f, c:c === 1 ? COL.ans : CB, fix:true, o:op * o.count, z:3 })); };
    I.forEach((t, i) => { const g = o.out && o.out.i === i ? 1 - o.out.t : 1; if(o.sel === i) sp.push(rawS(key + "sel", `<rect x="${f1(A.xa - A.wa / 2 + u * .3)}" y="${f1(A.ya(i) - A.gap * .42)}" width="${f1(A.wa - u * .6)}" height="${f1(A.gap * .84)}" rx="${f1(u * .5)}" fill="#dbeafe" stroke="${CI}" stroke-width="2"/>`, { z:0 })); sp.push(txS(key + "a" + i, A.xa - (M.num ? 0 : A.fs * .3), A.ya(i) + A.fs * .35, t, { cls, fs:A.fs, c:COL.ink, fix:true, o:op * g, z:3, halo:false }), dotS(key + "da" + i, [A.ax, A.ya(i)], tr > .5 ? CO : CI, A.r, { o:op * g, z:3 })); if(tr <= .5) tag(i, 0); });
    J.forEach((t, j) => { sp.push(txS(key + "b" + j, A.xb + (M.num ? 0 : A.fs * .3), A.yb(j) + A.fs * .35, t, { cls, fs:A.fs, c:COL.ink, fix:true, o:op, z:3, halo:false }), dotS(key + "db" + j, [A.bx, A.yb(j)], tr > .5 ? CI : CO, A.r, { o:op, z:3 })); if(tr > .5) tag(j, 1); });
    M.ar.forEach((a, m) => {
      const t = clamp(n - m, 0, 1), rb = o.rb && o.rb.i.includes(m) ? 1 - o.rb.t : 1, gone = o.out && o.out.i === a[0] ? 1 - o.out.t : 1; if(t <= .02 || rb <= .02 || gone <= .02) return;
      const P = [A.ax + A.r * 1.6, A.ya(a[0])], Q = [A.bx - A.r * 1.6, A.yb(a[1])], p2 = lerp2(P, Q, ease(t)), c = hot.includes(m) ? o.hotc || CB : CP, sw = Math.max(2.4, u * (hot.includes(m) ? .2 : .15)), ko = `${key}w${o.id ? o.id(a) : m}`;
      if(tr <= .001) sp.push(linS(ko, P, p2, c, { sw, o:op * rb, z:2, fi:[0, .01] })); else { sp.push(linS(ko, P, Q, c, { sw, o:op * rb * (1 - seg(tr, .35, .6)), z:2 }), linS(ko + "t", Q, P, c, { sw, o:op * rb * seg(tr, .4, .65), z:2 })); }
    });
    return A;
  }
  const arId = a => a[0] + "_" + a[1];
  /* ---------------- the machines ---------------- */
  const SNK = { chips:["#f59e0b", "#b45309"], juice:["#22c55e", "#15803d"], "muesli bar":["#a16207", "#713f12"] };
  function snackH(id, x, y, s){   /* centred at (x, y), about s high */
    const [f, d] = SNK[id], p = (a, b) => `${f1(x + a * s)} ${f1(y + b * s)}`;
    if(id === "chips") return `<path d="M${p(-.34, -.42)}l${f1(.085 * s)} ${f1(.07 * s)}l${f1(.085 * s)} ${f1(-.07 * s)}l${f1(.085 * s)} ${f1(.07 * s)}l${f1(.085 * s)} ${f1(-.07 * s)}l${f1(.085 * s)} ${f1(.07 * s)}l${f1(.085 * s)} ${f1(-.07 * s)}l${f1(.085 * s)} ${f1(.07 * s)}l${f1(.085 * s)} ${f1(-.07 * s)}L${p(.3, .45)}H${f1(x - .3 * s)}z" fill="${f}" stroke="${d}" stroke-width="1.6" stroke-linejoin="round"/><circle cx="${f1(x)}" cy="${f1(y + .06 * s)}" r="${f1(.17 * s)}" fill="#fef3c7"/>`;
    if(id === "juice") return `<path d="M${p(.06, -.44)}l${f1(.1 * s)} ${f1(-.13 * s)}h${f1(.12 * s)}" fill="none" stroke="${d}" stroke-width="${f1(.06 * s)}"/><rect x="${f1(x - .26 * s)}" y="${f1(y - .44 * s)}" width="${f1(.52 * s)}" height="${f1(.89 * s)}" rx="${f1(.05 * s)}" fill="${f}" stroke="${d}" stroke-width="1.6"/><circle cx="${f1(x)}" cy="${f1(y + .06 * s)}" r="${f1(.14 * s)}" fill="#fb923c" stroke="#fff" stroke-width="1.4"/>`;
    return `<rect x="${f1(x - .52 * s)}" y="${f1(y - .2 * s)}" width="${f1(1.04 * s)}" height="${f1(.42 * s)}" rx="${f1(.07 * s)}" fill="${f}" stroke="${d}" stroke-width="1.6"/><path d="M${p(-.36, -.2)}v${f1(.42 * s)}M${p(.36, -.2)}v${f1(.42 * s)}" stroke="#fde68a" stroke-width="${f1(.07 * s)}"/>`;
  }
  /* one machine: its window, its buttons, its tray. t: how far through the two presses; got: what the two presses give */
  function vendS(sp, key, b, name, got, t, o){
    const u = G.u, rs = G.card ? 1.4 : 5.2, h = Math.min(b.h - u * rs, u * 16, b.w * 1.25), w = h * .72, x = b.x + (b.w - w) / 2, y = b.y + u * 1.6 + Math.max(0, (b.h - u * (rs + .2) - h) / 2), op = o == null ? 1 : o, col = name === "P" ? ["#dbeafe", "#1e40af"] : ["#fce7f3", "#9d174d"], s = h * .13, press = t > .06 && t < .2 || t > .54 && t < .68;
    let H = `<rect x="${f1(x)}" y="${f1(y)}" width="${f1(w)}" height="${f1(h)}" rx="${f1(w * .07)}" fill="${col[0]}" stroke="${col[1]}" stroke-width="2.6"/><rect x="${f1(x + w * .08)}" y="${f1(y + h * .06)}" width="${f1(w * .5)}" height="${f1(h * .6)}" rx="${f1(w * .03)}" fill="#fff" stroke="${col[1]}" stroke-width="1.8"/><rect x="${f1(x + w * .08)}" y="${f1(y + h * .74)}" width="${f1(w * .84)}" height="${f1(h * .18)}" rx="${f1(w * .03)}" fill="#334155"/>`;
    ["chips", "juice", "muesli bar"].forEach((z, i) => { H += snackH(z, x + w * .33, y + h * (.155 + i * .195), s) + `<path d="M${f1(x + w * .1)} ${f1(y + h * (.235 + i * .195))}h${f1(w * .46)}" stroke="#cbd5e1" stroke-width="2"/>`; });
    VEND.btn.forEach((z, i) => { const bx = x + w * .64, by = y + h * (.1 + i * .14), on = i === 1 && press; H += `<rect x="${f1(bx)}" y="${f1(by)}" width="${f1(w * .28)}" height="${f1(h * .105)}" rx="${f1(w * .03)}" fill="${on ? "#fde047" : "#fff"}" stroke="${on ? "#a16207" : col[1]}" stroke-width="${on ? 3 : 1.8}"/><text x="${f1(bx + w * .14)}" y="${f1(by + h * .074)}" font-size="${f1(h * .062)}" text-anchor="middle" class="ui" fill="${COL.ink}">${z}</text>`; });
    /* the one that is falling, and what came out each time */
    const drop = (t0, i) => { const z = seg(t, t0 + .1, t0 + .26); if(z > 0 && t < t0 + .4){ const yy = lerp(y + h * .6, y + h * .83, z * z); H += snackH(got[i], x + w * .5, yy, s * .95); } }; drop(.1, 0); drop(.58, 1);
    sp.push(rawS(key, H, { z:1, o:op })); lblS(sp, key + "n", x + w / 2, y - u * .5, `Machine ${name}`, { c:col[1], fs:u * 1.06, o:op });
    const fs = Math.min(u * .98, b.w / 13), ry = y + h + u * 1.5, xs = [b.x + b.w / 2 - Math.min(b.w * .25, u * 4.8), b.x + b.w / 2 + Math.min(b.w * .25, u * 4.8)];
    [0, 1].forEach(i => { const z = seg(t, i ? .86 : .4, i ? .95 : .5); if(z <= 0) return; const bad = i && got[1] !== got[0]; sp.push(rawS(key + "r" + i, snackH(got[i], xs[i] - fs * 2.5, ry + fs * .75, fs * 1.9), { o:op * z, z:2 })); lblS(sp, key + "p" + i, xs[i] - fs * 1.1, ry + fs * .35, i ? "2nd time" : "1st time", { a:"start", fs:fs * .84, c:COL.muted, o:op * z }); lblS(sp, key + "q" + i, xs[i] - fs * 1.1, ry + fs * 1.5, got[i], { a:"start", fs, c:bad ? CB : COL.ink, o:op * z }); });
  }
  const half2 = (b, i) => G.wide || b.w > b.h * 1.25 ? { x:b.x + i * (b.w + G.u * .6) / 2, y:b.y, w:(b.w - G.u * .6) / 2, h:b.h } : { x:b.x, y:b.y + i * (b.h + G.u * .2) / 2, w:b.w, h:(b.h - G.u * .2) / 2 };
  function scMach(sp, k){
    const u = G.u, id = idAt(k), e = G.e, b = boxNow(k), R = S.R; rcOf(b);
    if(k === 0 || id === "press" || id === "use"){ const t = k === 0 ? 0 : id === "press" ? e : 1; vendS(sp, "vP", half2(b, 0), "P", ["juice", "juice"], t); vendS(sp, "vQ", half2(b, 1), "Q", ["juice", "chips"], t); return; }
    if(id === "live"){ scSets(sp, k, b); return; }
    const one = id === "same" || id === "turn", z = one ? (id === "same" ? ease(seg(e, 0, .8)) : 1) : 0, n = id === "arrows" ? 1 + 5.02 * seg(e, .16, .98) : 9, B0 = bxMix(half2(b, 0), b, z), B1 = half2(b, 1), hot = id === "def" ? e : 0, sm = id === "same" ? rv(k, "same") : 0;
    const hd = (B, t, c, key, o) => lblS(sp, key, B.x + B.w / 2, B.y + u * 1, t, { c, fs:Math.min(u * 1.05, B.w * .94 / txW("Machine Q: not a function", 1, "ui")), o }), dn = B => ({ x:B.x, y:B.y + u * 1.15, w:B.w, h:B.h - u * 1.15 });
    hd(B0, id === "def" || one ? "Machine P: a function" : "Machine P", id === "def" || one ? COL.ans : "#1e40af", "tP", 1);
    setsS(sp, "P", dn(B0), R.P, { n:id === "arrows" ? n - 1 : 9, id:arId, hot:sm > .3 ? [0, 3] : [], hotc:COL.ans, turn:id === "turn" ? rv(k, "turn") : 0, count:id === "turn" ? seg(rv(k, "turn"), .7, 1) : id === "def" ? seg(e, .4, .9) : 0 });
    if(z < 1){ hd(B1, id === "def" ? "Machine Q: not a function" : "Machine Q", id === "def" ? CB : "#9d174d", "tQ", 1 - z); setsS(sp, "Q", dn(B1), R.Q, { n:id === "arrows" ? n - 1 : 9, id:arId, hot:hot > .4 ? [1, 2] : [], count:id === "def" ? seg(e, .4, .9) : 0, o:1 - z }); }
  }
  /* the pairs as points beside the arrows */
  function winPts(P, M){ const w = winOf(P.length ? P : [[0, 0]], { pad:1.3, min:[7, 7] }); if(M && M.Av && M.Av.length){ const v = winOf([[Math.min(...M.Av), Math.min(...M.Bv)], [Math.max(...M.Av), Math.max(...M.Bv)]], { pad:1.3, min:[7, 7] }); return uni(w, v); } return w; }
  function scSets(sp, k, b){
    const q = S.q, R = S.R, u = G.u, id = idAt(k), e = G.e, live = k === S.step && liveOn(), L = live ? needLive() : null, mach = q.kind === "mach", M0 = mach ? R.P : R.M, M = live || id === "live" ? Object.assign({}, M0, { ar:L ? L.ar : M0.ar }) : M0, num = !!M0.num; b = b || boxNow(k); rcOf(b);
    if(id === "live"){ if(num){ const [p, z] = splitB(b, 1); setsS(sp, "M", p, M, { id:arId, count:1, sel:L ? L.sel : null, hot:hotOf(M) }); ptsS(sp, z, M, M0, 1); } else setsS(sp, mach ? "P" : "M", b, M, { id:arId, count:1, sel:L ? L.sel : null, hot:hotOf(M) }); if(L && L.pull){ const A = setAt(num ? splitB(b, 1)[0] : b, M); sp.push(linS("pull", [A.ax, A.ya(L.pull.i)], L.pull.p, "#94a3b8", { sw:3, dash:"7 6", z:4 })); } return; }
    const s = num && (atS(k, "plot")) ? id === "plot" ? ease(seg(e, 0, .55)) : 1 : 0, [p, z] = splitB(b, s), lk = atS(k, "look") ? rv(k, "look") : 0, fx = id === "fix" ? rv(k, "fix") : 0, I = relInfo(M), w = S.R.w, tr = id === "turn" ? rv(k, "turn") : 0;
    const n = k === 0 || id === "pair" ? 0 : id === "arrows" ? (M.ar.length + .02) * seg(e, .05, .97) : 99, hot = lk > .4 && w === "two" && id !== "turn" ? hotOf(M) : [], T = I.two >= 0 ? I.from[I.two] : [], multi = I.from.filter(c => c.length > 1), rub = w === "two" ? (multi.length > 1 ? multi : [T]).flatMap(c => c.slice(1)) : [];
    if(id === "pair" || k === 0){ if(num){ pairsS(sp, p, q.p, id === "pair" ? rv(k, "pair") : 0); return; } }
    setsS(sp, "M", p, M, { n, id:arId, hot:fx > 0 ? [] : hot, rb:fx > 0 && w === "two" ? { i:rub.map(a => M.ar.indexOf(a)), t:fx } : null, out:fx > 0 && w === "none" ? { i:I.none, t:fx } : null, turn:tr, count:id === "turn" ? seg(tr, .7, 1) : id === "fix" ? 1 - fx : lk });
    if(s > 0) ptsS(sp, z, M, M0, s, id === "turn" ? tr : 0, id === "plot" ? seg(e, .45, 1) : 1, id === "plot" ? rv(k, "plot") : id === "turn" ? 0 : 1);
  }
  const hotOf = M => { const I = relInfo(M); return M.ar.map((a, m) => I.from[a[0]].length > 1 ? m : -1).filter(m => m >= 0); };
  /* the arrows on the left and the points on the right (or one above the other on a narrow board) */
  function splitB(b, s){ const u = G.u; if(s <= 0) return [b, null]; if(sideBy(b)){ const w = b.w * .46; return [bxMix(b, { x:b.x, y:b.y, w:w - u * .4, h:b.h }, s), { x:b.x + w + u * .2, y:b.y + u * .2, w:b.w - w - u * .2, h:b.h - u * .4 }]; } const h = b.h * .46; return [bxMix(b, { x:b.x, y:b.y, w:b.w, h }, s), { x:b.x, y:b.y + h + u * .4, w:b.w, h:b.h - h - u * .4 }]; }
  function ptsS(sp, z, M, M0, o, tr, t, hot){
    const u = G.u, P = M.ar.map(a => [M.Av[a[0]], M.Bv[a[1]]]), P0 = M0.ar.map(a => [M0.Av[a[0]], M0.Bv[a[1]]]), W = winPts(P0.concat(P0.map(p => [p[1], p[0]])), null), F = planeF(z, uni(W, winPts([], M0))); planeS(sp, F, { o }); t = t == null ? 1 : t;
    const I = relInfo(M), two = M.ar.map(a => I.from[a[0]].length > 1);
    P.forEach((p, i) => { const q = tr ? lerp2(p, [p[1], p[0]], tr) : p, op = o * seg(t, i / P.length * .7, i / P.length * .7 + .3), bad = two[i] && hot !== 0 && !tr; if(op > 0) ptS(sp, "pt" + arId(M.ar[i]), F, q, { h:tr > 0 && tr < 1 ? "" : PTn(tr ? [p[1], p[0]] : p), c:bad && hot > .5 ? CB : CT, o:op, fs:u * .92, off:[q[0] >= 0 ? 1 : -1, -1] }); });
    if(!tr && hot > 0) M.Av.forEach((x, i) => { if(I.from[i].length > 1){ const Y = I.from[i].map(a => M.Bv[a[1]]); sp.push(lnS("vb" + i, F.P([x, Math.min(...Y) - .7]), F.P([x, Math.max(...Y) + .7]), CB, { sw:2.4, dash:"6 5", o:o * hot, z:2 })); } });
  }
  /* the list of pairs, large */
  function pairsS(sp, b, P, r){
    const u = G.u, n = P.length, i0 = p0I(P), fs = Math.min(u * 1.9, b.h / (n + 3), b.w / 9), y0 = b.y + b.h / 2 - (n - 1) * fs * .85 - (r > 0 ? fs * .4 : 0);
    P.forEach((p, i) => { const on = i === i0 && r > 0; sp.push(txS("pr" + i, b.x + b.w / 2, y0 + i * fs * 1.7, on ? `([b]${nv(p[0])}[/], [o]${nv(p[1])}[/])` : PTn(p), { fs:on ? fs * 1.12 : fs, c:COL.ink, fix:true, o:!on && r > 0 ? 1 - .65 * r : 1, own:true, z:3 })); });
    if(r > 0){ const w = txW(PTn(P[i0]), fs * 1.12) / 2 + u, y = y0 + i0 * fs * 1.7 - fs * .35; lblS(sp, "pin", b.x + b.w / 2 - w - u * .3, y + u * .3, "in", { a:"end", c:CI, o:r, fs:u * 1.1 }); lblS(sp, "pout", b.x + b.w / 2 + w + u * .3, y + u * .3, "out", { a:"start", c:CO, o:r, fs:u * 1.1 }); }
  }


  /* the part to keep, when half of a graph is enough */
  const KEEPP = { circ:{ p:t => [5 * Math.cos(t), 5 * Math.sin(t)], a:0, b:Math.PI, ring:true, ea:"c", eb:"c" }, side:Object.assign(YP(y => y * y, 0, WIDE / 10), { ea:"c" }), sidv:Object.assign(YP(y => y, 0, WIDE), { ea:"c" }), ess:Object.assign(YP(y => (y * y * y - 4 * y) / 1.5, 2, 3), { ea:"c" }) };
  function scLine(sp, k){
    const q = S.q, g = S.R.g, u = G.u, id = idAt(k), e = G.e, live = k === S.step && liveOn(), L = live ? needLive() : null, F = planeNow(k, WO(g.win)); G.F = F; planeS(sp, F, {});
    const own = live && L.mode === "draw", kp = id === "keep" ? rv(k, "keep") : 0;
    if(own){ L.st.forEach((s, i) => { if(s.length > 1) sp.push(plS("dr" + i, s.map(p => F.P(p)), CT, { sw:lw() * 1.15, z:2 })); }); if(!L.st.length && !S.drag){ const t = "Draw here", fs = u * 1.5; sp.push(txS("drq", (F.x + F.R) / 2, F.y + F.h * .26, t, { cls:"ui", fs, c:COL.soft, fix:true, z:3 })); } if(L.st.length && !S.drag){ const ys = crossD(L.st, L.x); vertS(sp, F, L.x, ys, { count:1, chip:false }); } return; }
    if(g.dots) dotsS(sp, "gd", F, g.dots, CT); else gpS(sp, "g", F, g.pcs, { o:1 - .82 * kp }); if(kp > 0) gpS(sp, "kp", F, [KEEPP[g.id]], { o:kp, c:COL.ans });
    if(g.lab && !live) sp.push(rawS("eq", eqLab(g, F), { z:3, o:1 - kp }));
    const Y = g.ys(g.x1);
    if(id === "one"){ const r = rv(k, "one"); chipS(sp, "cx", F, 0, g.x1, nv(g.x1), COL.start); if(r > 0) vertS(sp, F, g.x1, Y, { t:r, names:true, chip:false }); else sp.push(lnS("vl", [F.X(g.x1), axAt(F).ay - 2], [F.X(g.x1), axAt(F).ay + 2], CP, { sw:3, o:.6 })); }
    else if(id === "ends"){ const r = rv(k, "ends"); chipS(sp, "cx", F, 0, g.edge, nv(g.edge), COL.start); vertS(sp, F, g.edge, r > .5 ? g.ys(g.edge) : [g.ys(g.edge)[0]].slice(0, 0), { t:r > 0 ? r : 1, names:true, chip:false, o:r > 0 ? 1 : .6 }); }
    else if(id === "sweep" || id === "test"){ const m = u * .8 / F.sx, a = F.x0 + m, z = g.fn ? lerp(F.x0, F.x1, .8) : g.bad, t = id === "test" ? 1 : clamp((e - .04) / .92, 0, 1), x = g.fn ? (t < .82 ? lerp(a, F.x1 - m, t / .82) : lerp(F.x1 - m, z, ease((t - .82) / .18))) : lerp(a, z, 1 - Math.pow(1 - t, 1.6)), ys = t >= 1 && !g.fn ? g.ys(g.bad) : g.ys(sweepX(g, x)); vertS(sp, F, x, ys, { count:1, chip:t >= 1 && !g.fn ? undefined : false, names:t >= 1 && !g.fn }); }
    else if(id === "level"){ const y = g.lv ? g.lv[0] : 3, X = g.lv ? g.lv[1] : [-3, 1, 4]; sp.push(lnS("hl", [F.x + 3, F.Y(y)], [F.R - 3, F.Y(y)], CO, { sw:Math.max(2.6, u * .16), z:g.lvAll ? 1 : 2, dash:g.lvAll ? "8 7" : null })); X.forEach((x, i) => { const r = rv(k, "level"); sp.push(dotS("h" + i, F.P([x, y]), COL.ans, u * .4, { z:4 })); if(r > 0 && axAt(F).ay - F.Y(y) > u) sp.push(lnS("hd" + i, F.P([x, y]), F.P([x, lerp(y, 0, r)]), CI, { sw:2, dash:"5 5", o:r })); if(r > 0) chipS(sp, "hc" + i, F, 0, x, nv(x), CI, { s:{ o:r } }); }); }
    else if(id === "none"){ vertS(sp, F, g.none, [], { count:1 }); }
    if(live){ const LY = g.ys(sweepX(g, L.x)); vertS(sp, F, L.x, LY, { count:1, names:Array.isArray(LY) && tidyV(LY), chip:false }); pillS(sp, "lx", F.X(L.x), F.B - u * 2.1, `${"x = "}${nv(L.x)}`, CP); }
  }
  /* with dots or steps, the sweeping line is on a dot or an end only for a moment: near enough counts */
  const sweepX = (g, x) => { const C = g.dots ? g.dots.map(d => d[0]) : g.seg ? g.seg.flatMap(s => [s[0], s[1]]) : g.id === "up" ? [2] : [], n = C.find(c => Math.abs(c - x) < (g.dots || g.id === "up" ? .16 : .02)); return n == null ? r6(x) : n; };
  const eqA = g => g.s ? ["row", [["txt", "~y~ = "], g.r.a]] : null;
  function eqLab(g, F){ const fs = G.u * 1.1, x = F.X(g.lab[0]), y = F.Y(g.lab[1]); let B; if(g.eq) B = exB(["txt", { circ:"~x~^{2} + ~y~^{2} = 25", side:"~x~ = ~y~^{2}", sidv:"~x~ = |~y~|", up:"~x~ = 2" }[g.id]], fs, { c:CT }); else B = exB(eqA(g), fs, { c:CT }); const X = clamp(g.lab[2] === "end" ? x - B.w : x, F.x + 4, F.R - B.w - 6); return `<rect x="${f1(X - fs * .3)}" y="${f1(y - B.u - fs * .16)}" width="${f1(B.w + fs * .6)}" height="${f1(B.u + B.d + fs * .32)}" rx="${f1(fs * .3)}" fill="#fff" fill-opacity=".86"/>` + B.dr(X, y); }

  /* =====================================================================
     TAB 3: the machine called f, and its graph
     ===================================================================== */
  /* o = { r the rule, v the number going in (null: none), t from 0 (waiting) to 1 (out), in, out words, o } */
  function machS(sp, b, o){
    const u = G.u, op = o.o == null ? 1 : o.o, r = o.r, bw = clamp(b.w * .5, u * 5.5, u * 15), bh = clamp(b.h * .44, u * 3.6, Math.min(u * 7.5, bw * .8)), cx = b.x + b.w / 2, cy = b.y + b.h * .47, x0 = cx - bw / 2, y0 = cy - bh / 2, t = o.t == null ? 1 : o.t, side = (b.w - bw) / 2;
    const arr = (x, d) => `<path d="M${f1(x)} ${f1(cy - bh * .16)}h${f1(bw * .09)}v${f1(bh * .32)}h${f1(-bw * .09)}z" fill="#c4b5fd" stroke="#6d28d9" stroke-width="2"/>`;
    sp.push(rawS("mb", `${arr(x0 - bw * .09)}${arr(x0 + bw)}<rect x="${f1(x0)}" y="${f1(y0)}" width="${f1(bw)}" height="${f1(bh)}" rx="${f1(u * .9)}" fill="#f5f3ff" stroke="#6d28d9" stroke-width="3"/><circle cx="${f1(cx)}" cy="${f1(y0)}" r="${f1(u * 1.12)}" fill="#6d28d9" stroke="#fff" stroke-width="2.4"/>`, { z:1, o:op }));
    sp.push(txS("mf", cx, y0 + u * .42, "f", { cls:"mt it", fs:u * 1.5, c:"#fff", fix:true, halo:false, z:3, o:op }));
    /* the rule, with x and then with the number in its place */
    const fit = (a, z) => { let fs = Math.min(u * 1.5, bh * .3), B = exB(a, fs, z); const m = bw * .88; if(B.w > m){ fs *= m / B.w; B = exB(a, fs, z); } return B; }, z = o.v == null || typeof o.v !== "number" && !o.sub ? 0 : seg(t, .34, .5), put = (B, key, oo) => { if(oo > .01) sp.push(rawS(key, B.dr(cx - B.w / 2, cy + (B.u - B.d) / 2 + u * .2), { z:2, o:op * oo })); };
    if(r){ put(fit(r.a, {}), "mr", 1 - z); if(z > 0) put(fit(r.a, { v:o.sub || o.v, vc:CI }), "ms", z); }
    const pill = (key, x, w, c, oo, max) => { let fs = Math.min(u * 1.35, max / Math.max(1, txW(w, 1) + 1.1)); const W = txW(w, fs) + fs * 1.1, H = fs * 1.75; if(oo > .01) sp.push(rawS(key + "b", `<rect x="${f1(x - W / 2)}" y="${f1(cy - H / 2)}" width="${f1(W)}" height="${f1(H)}" rx="${f1(H / 2)}" fill="${c}"/>`, { z:3, o:op * oo }), txS(key, x, cy + fs * .35, w, { fs, c:"#fff", fix:true, halo:false, own:true, cnt:true, z:4, o:op * oo })); };
    const xi = b.x + (side - bw * .09) / 2, xo = b.x + b.w - (side - bw * .09) / 2, mx = (side - bw * .09) * .92, vi = o.in != null ? o.in : o.v == null ? "~x~" : nv(o.v), vo = o.out != null ? o.out : typeof o.v === "number" && r ? nv(r.f(o.v)) : "?", i = seg(t, .04, .32), q = seg(t, .62, .92);
    pill("mi", xi, vi, CI, 1, mx); if(i > 0 && i < 1) pill("mg", lerp(xi, cx, ease(i)), vi, CI, 1 - seg(i, .7, 1), mx); if(q > 0 && q < 1) pill("mj", lerp(cx, xo, ease(q)), vo, CO, seg(q, .15, .5), mx); if(q >= 1 || o.hold) pill("mo", xo, q >= 1 ? vo : "?", q >= 1 ? CO : COL.soft, 1, mx); else if(q <= 0) pill("mo", xo, "?", COL.soft, 1 - seg(t, .5, .6) * 0, mx);
    const ls = Math.min(u * .9, mx * .34); lblS(sp, "mli", xi, cy + bh * .5 + u * .2, "in", { c:CI, fs:ls, o:op }); lblS(sp, "mlo", xo, cy + bh * .5 + u * .2, "out", { c:CO, fs:ls, o:op });
    if(o.eq){ const fs = Math.min(u * 1.5, b.w / 9); sp.push(txS("me", cx, y0 + bh + fs * 1.55, o.eq, { fs, c:COL.ink, fix:true, own:true, cnt:true, o:op * (o.eo == null ? 1 : o.eo), z:3 })); }
  }
  const fEq = (r, v) => `~f~([b]${nv(v)}[/]) = [o]${nv(r.f(v))}[/]`;
  const bXs = s => s.split(/, | and /).map(t => +t.replace(/Only |MINUS/g, "").replace(MINUS, "-")).filter(isFinite);
  function win3(){
    const q = S.q, R = S.R; if(q.kind === "table"){ const w = { x0:Math.min(...R.xs, 0) - 1.4, x1:Math.max(...R.xs) + 1.4, y0:-1.2, y1:7.4 }; return w; } const b = R.b, f = R.r.f; if(b.win) return WO(b.win);
    const X = [0, b.c, b.d].concat(b.b ? bXs(b.b[1]) : []), Y = [0].concat(X.map(f).filter(isFinite)); if(b.own){ for(let i = -3; i <= 3; i++){ const y = f(i); if(isFinite(y) && Math.abs(y) < 30) Y.push(y); } X.push(-2, 3); } const w = { x0:Math.min(...X), x1:Math.max(...X), y0:Math.min(...Y), y1:Math.max(...Y) }, py = Math.max(1.4, (w.y1 - w.y0) * .13); return { x0:w.x0 - 1.4, x1:w.x1 + 1.4, y0:w.y0 - py, y1:w.y1 + py };
  }
  const split3 = (k, b, s) => { const u = G.u; if(s <= 0) return [b, null]; if(sideBy(b)){ const w = b.w * .42; return [bxMix(b, { x:b.x, y:b.y, w:w - u * .3, h:b.h }, s), { x:b.x + w + u * .1, y:b.y, w:b.w - w - u * .1, h:b.h }]; } const h = Math.min(b.h * .38, u * 11); return [bxMix(b, { x:b.x, y:b.y, w:b.w, h }, s), { x:b.x, y:b.y + h + u * .3, w:b.w, h:b.h - h - u * .3 }]; };
  function scF(sp, k){
    const q = S.q, R = S.R, b = R.b, r = R.r, u = G.u, id = idAt(k), e = G.e, live = k === S.step && liveOn(), L = live ? needLive() : null, gph = q.kind === "graph", B = k === 0 ? { x:u, y:u, w:G.W - 2 * u, h:G.H - 2 * u } : boxNow(k), c = gph ? b.rd : b.c; rcOf(B);
    let s = gph ? (id === "live" ? ease(seg(e, 0, .7)) : 0) : atS(k, "graph") ? (id === "graph" ? ease(seg(e, 0, .16)) : id === "plus" ? 1 - ease(seg(e, 0, .8)) : 1) : 0, M, Z; if(gph && s <= 0){ M = null; Z = B; } else { [M, Z] = split3(k, B, gph ? 1 : s); if(gph) Z = bxMix(B, Z, s); }
    const rr = live ? RU(L.s) : r, F = Z ? plane3(Z, live ? win3L(L.s) : win3()) : null; G.F = F;
    let v = c, t = k === 0 ? 0 : 1, o = {};
    if(id === "mean"){ const z = rv(k, "mean"); t = z > 0 ? z : 0; o = { out:`~f~(${nv(c)})`, eq:null }; if(z > 0 && z < 1) t = z; }
    else if(id === "sub") t = e; else if(id === "neg"){ const z = rv(k, "neg"); v = b.d; t = z; if(z >= 1) o.eq = fEq(r, v); }
    if(id === "sub") Object.assign(o, { eq:fEq(r, c), eo:seg(e, .9, 1) });
    const IN = F && !gph ? Array.from({ length:Math.ceil(F.x1) - Math.ceil(F.x0) }, (_, i) => Math.ceil(F.x0) + i).filter(x => { const y = rr.f(x); return x < F.x1 - .3 && isFinite(y) && y > F.y0 && y < F.y1; }) : [];
    if(F && IN.length && id !== "graph" && !live) F.pts = IN.map(x => [x, rr.f(x)]); let np = 0; if(id === "graph"){ const z = seg(e, .16, .72) * IN.length; np = z; const i = Math.min(IN.length - 1, Math.floor(z)); v = e >= .99 ? c : IN[Math.max(0, i)]; o.eq = fEq(r, v); }
    if(!gph && (id === "where" || id === "back")) o.eq = id === "back" ? (rv(k, "back") >= 1 ? fEq(r, bXs(b.b[1])[0]) : `~f~([b]~x~[/]) = [o]${nv(b.b[0])}[/]`) : fEq(r, c);
    if(!gph && id === "back"){ v = rv(k, "back") >= 1 ? bXs(b.b[1])[0] : null; if(v == null) Object.assign(o, { in:"?", out:nv(b.b[0]), t:1 }); }
    if(id === "plus"){ const z = rv(k, "plus"); v = null; o = { in:"x + 1", out:z > 0 ? "f(x + 1)" : "?", eq:z > .6 ? null : null }; t = z > 0 ? z : 0; }
    if(live){ v = L.x; o.eq = isFinite(rr.f(v)) ? fEq(rr, v) : `~f~([b]${nv(v)}[/]) has no answer`; if(!isFinite(rr.f(v))) o.out = "✗"; }
    if(M){ if(id === "back" && v == null){ machS(sp, M, { r, v:"x", t:1, in:"?", out:nv(b.b[0]), eq:o.eq }); } else if(id === "plus") machS(sp, M, { r, v:"x", sub:"~x~ + 1", t, in:"~x~ + 1", out:"~f~(~x~ + 1)" }); else machS(sp, M, Object.assign({ r:rr, v, t, o:gph ? s : 1 }, o)); }
    if(!F) return; const fo = gph ? 1 : id === "graph" ? seg(e, .06, .18) : id === "plus" ? s * s : 1; planeS(sp, F, { o:fo, uneq:F.uq, xname:"x" }); G.rc = { x0:F.x, x1:F.R, y0:F.y, y1:F.B };
    const pcs = rr.s === "12/x" || rr.s === "6/x" ? [FP(rr.s, -WIDE, -1e-6), FP(rr.s, 1e-6, WIDE)] : [FP(rr.s, -WIDE, WIDE)], d = id === "graph" ? seg(e, .74, .98) : 1; if(d > 0) gpS(sp, "g", F, pcs, { d, o:id === "plus" ? s * s : 1 });
    if(id === "graph" || !gph && atS(k, "graph") && !live) IN.forEach((x, i) => { const z = id === "graph" ? seg(np, i, i + .5) : 1; if(z > 0) sp.push(dotS("ip" + i, F.P([x, rr.f(x)]), x === c ? COL.ans : CT, u * (x === c ? .42 : .32), { o:z * (id === "graph" ? 1 : id === "plus" ? s * s : x === c ? 1 : .55), z:3 })); });
    const goS = (x, z, key) => upS(sp, F, x, rr.f(x), z, key);
    if(id === "where"){ const z = rv(k, "where"); if(z > 0) goS(c, z, "w"); }
    if(id === "read"){ const z = rv(k, "read"); if(z > 0) goS(b.rd, z, "w"); else chipS(sp, "wx", F, 0, b.rd, nv(b.rd), CI); }
    if(id === "rule"){ goS(b.rd, 1, "w"); sp.push(txS("rl", F.x + F.w / 2, F.y + u * 1.6, "", {})); }
    if(id === "zero"){ const z = rv(k, "zero"); if(z > 0) goS(0, z, "w"); }
    if(id === "back"){ const z = rv(k, "back"), y = gph ? b.bk[0] : b.b[0], X = bXs(gph ? b.bk[1] : b.b[1]); backS(sp, F, y, X, z); }
    if(live){ const y = rr.f(L.x); if(isFinite(y) && y >= F.y0 && y <= F.y1) upS(sp, F, L.x, y, 1, "w", { live:true }); else chipS(sp, "wx", F, 0, L.x, nv(L.x), CI); pillS(sp, "lx", F.X(L.x), F.B - u * 2.1, `x = ${nv(L.x)}`, CI); if(L.g != null){ sp.push(lnS("tg", [F.x + 3, F.Y(L.g)], [F.R - 3, F.Y(L.g)], CO, { sw:2.4, dash:"8 7", z:1 })); } }
  }
  const LR = ["2x + 1", "x² − 3", "2^x", "12/x", "|x| − 2", "10 − x²"], win3L = s => ({ "2x + 1":[-6, 6, -6, 7], "x² − 3":[-5, 5, -4.4, 9], "2^x":[-5, 5, -1.6, 10], "12/x":[-8, 8, -8, 8], "|x| − 2":[-7, 7, -4, 6], "10 − x²":[-5, 5, -7, 11] })[s] ? WO(({ "2x + 1":[-6, 6, -6, 7], "x² − 3":[-5, 5, -4.4, 9], "2^x":[-5, 5, -1.6, 10], "12/x":[-8, 8, -8, 8], "|x| − 2":[-7, 7, -4, 6], "10 − x²":[-5, 5, -7, 11] })[s]) : win3();
  /* a table with its inputs along the top */
  function scTab(sp, k){
    const q = S.q, R = S.R, b0 = R.b, u = G.u, id = idAt(k), e = G.e, live = k === S.step && liveOn(), L = live ? needLive() : null, ys = live ? L.ys : R.ys, xs = R.xs, B = boxNow(k), s = atS(k, "graph") ? (id === "graph" ? ease(seg(e, 0, .2)) : 1) : 0; rcOf(B);
    const wide = B.w > B.h * 1.02, tb = s > 0 ? bxMix(B, { x:B.x, y:B.y, w:B.w, h:u * 5.4 }, s) : B, n = xs.length + 1, cw = Math.min(tb.w / (n + .3), u * 5.4), ch = Math.min(u * 2.9, tb.h * .3, cw * .9), x0 = tb.x + (tb.w - cw * (n + .15)) / 2, y0 = tb.y + (tb.h - 2 * ch) / 2, hx = x0 + cw * 1.15; let h = "";
    const on = id === "read" && rv(k, "read") > .4 ? [xs.indexOf(b0.rd)] : id === "add" && rv(k, "add") > .4 ? b0.sum.map(z => xs.indexOf(z)) : id === "back" && rv(k, "back") > .4 ? [xs.indexOf(+b0.bk[1])] : [];
    h += `<rect x="${f1(x0)}" y="${f1(y0)}" width="${f1(cw * (n + .15))}" height="${f1(2 * ch)}" rx="${f1(u * .5)}" fill="#fff" stroke="#94a3b8" stroke-width="2"/><rect x="${f1(x0)}" y="${f1(y0)}" width="${f1(cw * 1.15)}" height="${f1(2 * ch)}" rx="${f1(u * .5)}" fill="#f1f5f9" stroke="#94a3b8" stroke-width="2"/>`; on.forEach(i => { h += `<rect x="${f1(hx + i * cw + 2)}" y="${f1(y0 + 2)}" width="${f1(cw - 4)}" height="${f1(2 * ch - 4)}" rx="${f1(u * .4)}" fill="#dcfce7" stroke="#16a34a" stroke-width="2.4"/>`; });
    h += `<path d="M${f1(x0)} ${f1(y0 + ch)}h${f1(cw * (n + .15))}${xs.map((_, i) => i ? `M${f1(hx + i * cw)} ${f1(y0)}v${f1(2 * ch)}` : "").join("")}" stroke="#cbd5e1" stroke-width="1.6" fill="none"/>`; sp.push(rawS("tbl", h, { z:1 }));
    const fs = Math.min(u * 1.5, ch * .55), t = (key, x, y, w, c, o) => sp.push(txS(key, x, y + fs * .35, w, Object.assign({ fs, c, fix:true, halo:false, own:true, cnt:true, z:3 }, o || {}))); t("thx", x0 + cw * .575, y0 + ch / 2, "~x~", CI); t("thy", x0 + cw * .575, y0 + ch * 1.5, "~f~(~x~)", CO); xs.forEach((x, i) => { t("tx" + i, hx + (i + .5) * cw, y0 + ch / 2, nv(x), CI); t("ty" + i, hx + (i + .5) * cw, y0 + ch * 1.5, nv(ys[i]), CO); });
    if(s <= 0) return; const z = { x:B.x, y:B.y + u * 5.6, w:B.w, h:B.h - u * 5.6 }, F = plane3(z, win3()); G.F = F; G.rc = { x0:F.x, x1:F.R, y0:F.y, y1:F.B }; planeS(sp, F, { o:id === "graph" ? seg(e, .1, .24) : 1, uneq:F.uq });
    xs.forEach((x, i) => { const g = id === "graph" ? ease(seg(e, .26 + i * .12, .46 + i * .12)) : 1; if(g <= 0) return; const P = lerp2([hx + (i + .5) * cw, y0 + ch * 1.5], F.P([x, ys[i]]), g); sp.push(live ? hdlS("tp" + i, F.P([x, ys[i]]), CT, u * .5) : dotS("tp" + i, P, CT, u * .42, { z:4 })); if(live) sp.push(lnS("tv" + i, [F.X(x), F.y + 4], [F.X(x), F.B - 4], CT, { sw:2, o:.22, dash:"4 6", z:1 })); });
    if(id === "half"){ const x = b0.x0 === -1 ? .5 : 1.5; sp.push(lnS("hf", [F.X(x), F.y + u], [F.X(x), F.B - u], CB, { sw:2.4, dash:"7 6", z:2 }), txS("hq", F.X(x), F.y + u * 2.9, "?", { fs:u * 1.6, c:CB, fix:true, bg:"#fdf2f8", z:4 })); }
  }

  /* the pieces of a graph on this tab */
  function pc4(b){ if(b.d) return []; if(b.zig){ const f = zigF(b.zig), a = b.a == null ? b.zig[0][0] : b.a, z = b.b == null || b.b === true ? b.zig[b.zig.length - 1][0] : b.b; return [{ p:t => [t, f(t)], a, b:z, ea:b.ea, eb:b.eb, fx:f }]; } if(b.br != null) return cutP(b); return [FP(b.s, b.a == null ? -WIDE : b.a, b.b == null ? WIDE : b.b, b.ea, b.eb)]; }
  const cutP = b => { const a = b.a == null ? -WIDE : b.a, z = b.b == null ? WIDE : b.b, R = []; if(a < b.br) R.push(FP(b.s, a, Math.min(z, b.br - 1e-6), b.ea, z < b.br ? b.eb : null)); if(z > b.br) R.push(FP(b.s, Math.max(a, b.br + 1e-6), z, a > b.br ? b.ea : null, b.eb)); return R; };
  const WINB = { "x² − 4":[-5.6, 5.6, -5.6, 6.6], "5 − x²":[-5.6, 5.6, -6.6, 6.6], "2x − 1":[-5.6, 5.6, -5.6, 5.6], "|x| − 2":[-5.6, 5.6, -3.6, 5.6], "2^x":[-5.6, 5.6, -1.6, 9.6], "3":[-5.6, 5.6, -2.6, 5.6], "√x":[-3.6, 10.6, -2.6, 5.6], "6/x":[-6.6, 6.6, -6.6, 6.6], "√(x − 2)":[-1.6, 11.6, -2.6, 5.6], "√(9 − x²)":[-5.6, 5.6, -1.6, 5.6] };
  function WIN4(b){ if(b.win) return WO(b.win); if(WINB[b.s] && b.D) return WO(WINB[b.s]); if(b.d) return winOf(b.d, { pad:1.6, min:[8, 7] }); const { D, R } = pieceDR(b); return winOf([[D.lo, R.set ? R.set[0] : R.lo], [D.hi, R.set ? R.set[0] : R.hi]], { pad:1.7, min:[8, 7] }); }
  /* the plane shows just this window, so "the part you can see" is the same on every screen */
  function fitBox(b, W){ const s = Math.min(b.w / (W.x1 - W.x0), b.h / (W.y1 - W.y0)), w = s * (W.x1 - W.x0), h = s * (W.y1 - W.y0); return { x:b.x + (b.w - w) / 2, y:b.y + (b.h - h) / 2, w, h }; }
  /* points of the graph for the light: spread evenly across (i = 0) or up (i = 1) */
  function litP(F, b, i){ if(b.d) return b.d; const R = pc4(b).flatMap(pc => runsOf(F, pc)).flatMap(r => r.P); if(!R.length) return []; const v = R.map(p => p[i]), lo = Math.min(...v), hi = Math.max(...v), n = 26, out = []; for(let j = 0; j <= n; j++){ const t = lerp(lo, hi, j / n); let best = null, bd = 1e9; R.forEach(p => { const d = Math.abs(p[i] - t) * 40 + Math.abs(p[1 - i]) * .02; if(d < bd){ bd = d; best = p; } }); if(best) out.push(best); } return out; }
  function scShad(sp, k){
    const q = S.q, R = S.R, u = G.u, id = idAt(k), e = G.e, live = k === S.step && liveOn(), L = live ? needLive() : null, all = q.kind === "whole" || q.kind === "gap";
    let b = R.b, D = R.D, V = R.R; const W = WIN4(b), F = planeAt(all ? fitBox(boxNow(k), W) : boxNow(k), W); G.F = F; G.rc = { x0:F.x, x1:F.R, y0:F.y, y1:F.B }; planeS(sp, F, {});
    if(live){ if(b.d){ b = { d:L.d }; D = SETV(L.d.map(p => p[0])); V = SETV(L.d.map(p => p[1])); } else { b = cutB(R.b, L); const dr = drCut(R.b, L); D = dr.D; V = dr.R; } }
    const ex = id === "ex" ? rv(k, "ex") : 0; if(ex > .5 && q.kind === "piece"){ const T = endFlip(b).b, dr = pieceDR(T); b = T; D = dr.D; V = dr.R; }
    /* the graph */
    const d = id === "try" ? seg(e, .62, .98) : 1;
    if(b.d){ b.d.forEach((p, i) => { if(live) sp.push(hdlS("gd" + i, F.P(p), CT, u * .5)); else sp.push(dotS("gd" + i, F.P(p), CT, u * .44, { z:4 })); }); }
    else { if(live){ gpS(sp, "g0", F, pc4(all ? R.b : Object.assign({}, R.b, natOf(R.b))), { o:.2, ends:false, go:false }); } gpS(sp, "g", F, pc4(b), { d, ends:!live }); }
    if(id === "try") b.tr.forEach((x, i) => { const z = seg(e, .04 + i * .18, .2 + i * .18), y = R.r.f(x); if(z <= 0 || x < F.x0 || x > F.x1) return; if(!isFinite(y)){ sp.push(txS("tx" + i, F.X(x), axAt(F).ay - u * .8, "✗", { cls:"ui", fs:u * 1.5, c:COL.red, fix:true, o:z, z:4 })); chipS(sp, "tc" + i, F, 0, x, nv(x), COL.red, { s:{ o:z } }); return; } chipS(sp, "tc" + i, F, 0, x, nv(x), CI, { s:{ o:z } }); if(y >= F.y0 && y <= F.y1){ sp.push(lnS("tu" + i, [F.X(x), axAt(F).ay], [F.X(x), lerp(axAt(F).ay, F.Y(y), z)], CI, { sw:2.2, dash:"6 5" })); if(z >= 1) sp.push(dotS("td" + i, F.P([x, y]), COL.ans, u * .4, { z:4 })); } });
    const tD = id === "light" ? e : id === "dom" ? (all ? rv(k, "dom") : 1) : live || atS(k, "dom") && !isS(k, "dom") ? 1 : 0, tR = id === "ran" ? rv(k, "ran") : live || atS(k, "ran") && !isS(k, "ran") ? 1 : 0, lb = id === "dom" ? seg(rv(k, "dom"), all ? .85 : .2, 1) : 1, soft = id === "ran" && tR > 0 && tR < 1 ? .45 : 1; if(b.d) endNear(F, b.d); else endNear(F, pc4(b).flatMap(pc => [pc.ea ? pc.p(pc.a) : null, pc.eb ? pc.p(pc.b) : null]));
    if(tD > 0) shadS(sp, "sx", F, 0, D, litP(F, b, 0), tD, { lab:id === "light" ? 0 : lb, pts:!!b.d, o:soft }); if(tR > 0) shadS(sp, "sy", F, 1, V, litP(F, b, 1), tR, { lab:id === "ran" ? seg(tR, .85, 1) : 1, pts:!!b.d });
    if(id === "ex"){ if(all){ const y = b.q[0]; if(y > F.y0 && y < F.y1){ sp.push(lnS("xl", [F.x + 3, F.Y(y)], [F.R - 3, F.Y(y)], CB, { sw:2.6, dash:"8 7", z:3 })); chipS(sp, "xc", F, 1, y, nv(y), CB, { opp:true }); } } else if(!b.d){ const T = endFlip(R.b); sp.push(rawS("xr", `<circle cx="${f1(F.X(T.x))}" cy="${f1(F.Y(T.y))}" r="${f1(u * .95)}" fill="none" stroke="${CB}" stroke-width="2.6" stroke-dasharray="5 4"/>`, { z:4 })); } }
    if(live && !b.d) [["ha", L.a, L.ea], ["hb", L.b, L.eb]].forEach(([key, x, m]) => { const P = pc4(b), f = R.b.zig ? zigF(R.b.zig) : R.r.f, y = f(x), inf = all && (key === "ha" ? x <= F.x0 + .61 && natOf(R.b).a === -WIDE : x >= F.x1 - .61 && natOf(R.b).b === WIDE); const rn = inf ? P.flatMap(pc => runsOf(F, pc)) : null, pt = inf && rn.length ? (key === "ha" ? rn[0].P[0] : rn[rn.length - 1].P[rn[rn.length - 1].P.length - 1]) : [x, y]; if(isFinite(y)){ const h = F.P(pt); sp.push(hdlS(key, [clamp(h[0], F.x + u * .7, F.R - u * .7), clamp(h[1], F.y + u * .7, F.B - u * .7)], CP, u * .52)); if(!inf && y >= F.y0 && y <= F.y1) sp.push(dotS(key + "o", F.P(pt), CP, u * .34, { fill:m === "o" ? "#fff" : CP, z:4 })); } });
  }
  /* as far as a graph on this tab can go */
  const natOf = b => b.tp ? { a:b.a, b:b.b } : b.zig ? { a:b.zig[0][0], b:b.zig[b.zig.length - 1][0] } : b.D ? { a:b.a == null ? -WIDE : b.a, b:b.b == null ? WIDE : b.b } : { a:-WIDE, b:WIDE };
  /* the piece between the two handles; a handle at the side of the plane means it goes on */
  function cutB(b, L){ const N = natOf(b), W = WIN4(b), gA = !b.zig && b.D && N.a === -WIDE && L.a <= W.x0 + .61, gB = !b.zig && b.D && N.b === WIDE && L.b >= W.x1 - .61; return Object.assign({}, b, { a:gA ? null : L.a, b:gB ? null : L.b, ea:gA ? null : L.ea, eb:gB ? null : L.eb }); }
  /* domain and range of that piece: worked out from where it turns, its ends, and what happens far away */
  function drCut(b, L){
    const c = cutB(b, L), f = b.zig ? zigF(b.zig) : RU(b.s).f, a = c.a == null ? -INF : c.a, z = c.b == null ? INF : c.b, ea = c.ea === "c", eb = c.eb === "c", far = s => ({ "x² − 4":INF, "5 − x²":-INF, "|x| − 2":INF, "2x − 1":s * INF, "4 − x":-s * INF, "2^x":s > 0 ? INF : 0, "3":3, "√x":INF, "√(x − 2)":INF, "6/x":0 })[b.s];
    const mono = (p, q, pc, qc, tp) => { const E = [[p === -INF ? far(-1) : f(p), pc && p > -INF], [q === INF ? far(1) : f(q), qc && q < INF]].concat(tp.filter(t => t > p + 1e-9 && t < q - 1e-9).map(t => [f(t), true])), lo = Math.min(...E.map(x => x[0])), hi = Math.max(...E.map(x => x[0])); return lo === hi ? SETV([r6(lo)]) : IV(r6(lo), r6(hi), E.some(x => Math.abs(x[0] - lo) < 1e-9 && x[1]), E.some(x => Math.abs(x[0] - hi) < 1e-9 && x[1])); };
    const TP = b.tp ? b.tp : b.zig ? b.zig.map(p => p[0]) : b.s === "√(9 − x²)" ? [0] : tpOf(b.s) != null ? [tpOf(b.s)] : [];
    if(a === z) return { D:SETV([a]), R:SETV([r6(f(a))]) };
    if(b.br != null && a < b.br && z > b.br){ const p = a === -INF ? 0 : r6(f(a)), q = z === INF ? 0 : r6(f(z)); return { D:a === -INF && z === INF ? NOT(b.br) : Object.assign(IV(a, z, ea, eb), { cut:b.br, parts:[IV(a, b.br, ea, 0), IV(b.br, z, 0, eb)] }), R:a === -INF && z === INF ? NOT(0) : Object.assign(IV(-INF, INF), { parts:[IV(-INF, p, 0, a > -INF && ea), IV(q, INF, z < INF && eb, 0)] }) }; }
    if(b.br != null){ const R = mono(a === b.br ? b.br + 1e-9 : a, z === b.br ? b.br - 1e-9 : z, ea, eb, []); return { D:IV(a, z, ea, eb), R }; }
    return { D:IV(a, z, ea, eb), R:mono(a, z, ea, eb, TP) };
  }
  const ivHx = (v, x) => v.cut != null ? `${ivH(IV(v.lo, v.hi, v.lc, v.hc), x)}, ${EQ0(`${LV(x)} ≠ ${nv(v.cut)}`)}` : v.parts ? `${ivH(v.parts[0], x)} or ${ivH(v.parts[1], x)}` : ivH(v, x);

  /* =====================================================================
     TAB 5: a story and its graph
     ===================================================================== */
  const pc5 = b => b.seg ? b.seg.map(([a, c, y, ea, eb]) => ({ p:t => [t, y], a, b:c, ea, eb, fx:() => y })) : b.D.set ? [] : [Object.assign(FP(b.rule, b.D.lo, b.D.hi, b.D.lc ? "c" : "o", b.D.hc ? "c" : "o"))];
  function scReal(sp, k){
    const q = S.q, b = S.R.b, u = G.u, id = idAt(k), e = G.e, live = k === S.step && liveOn(), L = live ? needLive() : null, B = boxNow(k), [x0, x1, y0, y1] = b.win, yf = v => nv(v), sW = Math.max(...ticks(y0, y1, b.yl).map(v => txW(yf(v), u * .82))) + u * 1.1, st = B.w > u * 24 ? u * 6.6 : 0, F = plotF({ x:B.x + st + sW, y:B.y + u * 2.1, w:B.w - st - sW - u * 1.3, h:B.h - u * 5.2 }, { x0, x1, y0, y1 }); rcOf(B); G.F = F;
    axesS(sp, F, { xg:b.xl, yg:b.yl, xl:b.xl, yl:b.yl, xt:b.xt, yt:b.yt, ytx:F.x - sW + u * .3 });
    const v = live ? L.x : id === "bk" && rv(k, "bk") > .9 ? (b.id === "hire" ? 1.5 : bXs(b.bk[1])[0]) : b.at, y = b.F(v);
    if(st) thingS(sp, b, F, { x:B.x, w:st }, v, y);
    const d = id === "graph" ? seg(e, .06, .94) : live || atS(k, "graph") ? 1 : 0;
    if(d > 0){ if(b.dots) dotsS(sp, "gd", F, b.dots.map(n => [n, b.F(n)]), CT, { d:d < 1 ? d : null }); else gpS(sp, "g", F, pc5(b), { d, go:false }); }
    const tD = id === "dm" ? rv(k, "dm") : atS(k, "dm") && !isS(k, "dm") ? 1 : 0, tR = id === "rng" ? rv(k, "rng") : live || atS(k, "rng") && !isS(k, "rng") ? 1 : 0, P = id === "dm" || !atS(k, "graph") ? [] : b.dots ? b.dots.map(n => [n, b.F(n)]) : [];
    if(tD > 0) shadS(sp, "sx", F, 0, b.D, [], tD, {}); if(tR > 0) shadS(sp, "sy", F, 1, b.R, b.dots ? P : pc5(b).flatMap(pc => runsOf(F, pc)).flatMap(r => r.P.filter((_, i) => i % 6 === 0)), tR, { pts:!!b.dots, o:1 });
    if(id === "mn"){ const z = rv(k, "mn"); if(z > 0) upS(sp, F, v, y, z, "w"); else axC(sp, "wx", F, 0, v, nv(v), CI); }
    if(id === "bk"){ const z = rv(k, "bk"); if(b.id === "hire"){ axC(sp, "by", F, 1, 10, "10", CO); if(z > 0){ sp.push(lnS("bl", [F.x, F.Y(10)], [F.X(lerp(0, 2, z)), F.Y(10)], CO, { sw:3, dash:"7 5", z:3 }), rawS("bs", `<path d="M${f1(F.X(1))} ${f1(F.B)}H${f1(F.X(lerp(1, 2, z)))}" stroke="${COL.ans}" stroke-width="${f1(u * .7)}" stroke-opacity=".75"/>`, { z:2 })); } } else backS(sp, F, b.bk[0], bXs(b.bk[1]), z); }
    if(id === "out" && b.id !== "hire"){ const x = b.out[0]; if(x < x1){ axC(sp, "ox", F, 0, x, nv(x), COL.red); sp.push(txS("oq", F.X(x), F.B - u * .8, "✗", { cls:"ui", fs:u * 1.6, c:COL.red, fix:true, z:4 })); } }
    if(id === "out" && b.id === "hire"){ const r = rv(k, "out"); [5, 10].forEach((yy, i) => sp.push(rawS("oc" + i, `<circle cx="${f1(F.X(1))}" cy="${f1(F.Y(yy))}" r="${f1(u * .9)}" fill="none" stroke="${r > .5 && !i ? COL.ans : CB}" stroke-width="2.6" stroke-dasharray="5 4"/>`, { z:4, o:i ? 1 - .7 * r : 1 }))); }
    if(live){ if(isFinite(y)) upS(sp, F, v, y, 1, "w", { nox:true }); pillS(sp, "lx", F.X(v), F.B + u * .1, inU(b, v), CI); }
  }
  /* the thing itself, level with the graph */
  function thingS(sp, b, F, s, v, y){
    const u = G.u, cx = s.x + s.w * .45, w = s.w * .62, x = cx - w / 2; let h = ""; if(!isFinite(y)) return;
    if(b.id === "tick" || b.id === "hire"){ const st = b.yl, n = Math.round(y / st), H = F.sy * st, tk = b.id === "tick"; for(let i = 0; i < n; i++){ const Y = F.Y((i + 1) * st) + 1.5, hh = H - 3; h += `<rect x="${f1(x)}" y="${f1(Y)}" width="${f1(w)}" height="${f1(hh)}" rx="${f1(u * .28)}" fill="${tk ? "#fde68a" : "#bbf7d0"}" stroke="${tk ? "#b45309" : "#15803d"}" stroke-width="1.8"/>${tk ? `<path d="M${f1(x + w * .26)} ${f1(Y + 2)}v${f1(hh - 4)}" stroke="#b45309" stroke-width="1.4" stroke-dasharray="3 3"/>` : ""}<text x="${f1(cx + (tk ? w * .12 : 0))}" y="${f1(Y + hh / 2 + Math.min(hh * .5, u * .95) * .35)}" font-size="${f1(Math.min(hh * .55, u * .95))}" text-anchor="middle" class="ui" fill="${tk ? "#78350f" : "#14532d"}">$${st}</text>`; } }
    else if(b.id === "fence"){ const z = Math.min(s.w * .86 / 10, F.h * .5 / 10), a = v * z, c = (10 - v) * z, X = s.x + (s.w * .9 - a) / 2, Y = F.B - F.h * .32 - c / 2; h = `<rect x="${f1(X)}" y="${f1(Y)}" width="${f1(a)}" height="${f1(c)}" fill="#bbf7d0" stroke="#a16207" stroke-width="3" stroke-dasharray="6 2.5"/>`; const fs = u * .86; lblS(sp, "fw", X + a / 2, Y - u * .35, `${nv(v)} m`, { fs, c:CI, own:true, cnt:true }); lblS(sp, "fh", s.x + s.w * .45, Y + c + u * 1.05, `by ${nv(10 - v)} m`, { fs, own:true, cnt:true }); }
    else if(b.id === "ball"){ h = `<path d="M${f1(s.x + u * .4)} ${f1(F.B)}h${f1(s.w * .82)}" stroke="#65a30d" stroke-width="4" stroke-linecap="round"/><path d="M${f1(cx)} ${f1(F.B - 3)}V${f1(F.Y(20))}" stroke="#cbd5e1" stroke-width="2" stroke-dasharray="4 5"/><circle cx="${f1(cx)}" cy="${f1(F.Y(y) - (y < .4 ? u * .5 : 0))}" r="${f1(u * .72)}" fill="#fb923c" stroke="#9a3412" stroke-width="2"/>`; }
    else { const Y0 = F.Y(0), Y1 = F.Y(100), W = w * .74, X = cx - W / 2, c = y <= 20 ? "#f87171" : "#4ade80"; h = `<rect x="${f1(cx - W * .2)}" y="${f1(Y1 - u * .5)}" width="${f1(W * .4)}" height="${f1(u * .55)}" rx="2" fill="#475569"/><rect x="${f1(X)}" y="${f1(Y1)}" width="${f1(W)}" height="${f1(Y0 - Y1)}" rx="${f1(u * .4)}" fill="#fff" stroke="#475569" stroke-width="2.8"/><rect x="${f1(X + 3)}" y="${f1(F.Y(y))}" width="${f1(W - 6)}" height="${f1(Math.max(0, Y0 - F.Y(y) - 3))}" rx="${f1(u * .22)}" fill="${c}"/>`; }
    sp.push(rawS("thing", h, { z:1 }));
  }

  function sceneRaw(k){
    const sp = [], q = S.q; G.rc = null; G.F = null; G.hits = [];
    if(q.tab === 1){ if(q.kind === "mach") scMach(sp, k); else scSets(sp, k); } else if(q.tab === 2) scLine(sp, k); else if(q.tab === 3){ if(q.kind === "table") scTab(sp, k); else scF(sp, k); } else if(q.tab === 4) scShad(sp, k); else scReal(sp, k);
    return sp;
  }

  /* =====================================================================
     EXPLORE: what can be moved, and the card beside it
     ===================================================================== */
  function needLive(){ if(S.live && S.live.q === qKey) return S.live; S.live = Object.assign({ q:qKey }, firstLive()); return S.live; }
  function firstLive(){
    const q = S.q, R = S.R; if(q.tab === 1){ const M = q.kind === "mach" ? R.P : R.M, L = { ar:M.ar.map(a => a.slice()), sel:null, ch:0 }; L.ch = nextCh(L, -1); return L; }
    if(q.tab === 2) return { x:R.g.x1, mode:"line", st:[] };
    if(q.tab === 3) return q.kind === "table" ? { ys:R.ys.slice() } : { s:R.b.s, x:q.kind === "graph" ? R.b.rd : R.b.c, g:null };
    if(q.tab === 4){ const b = R.b; if(b.d) return { d:b.d.map(p => p.slice()), ch:0 }; const W = WIN4(b), N = natOf(b), all = !!b.D; return { a:b.zig ? N.a : all && N.a === -WIDE ? r6(W.x0 + .6) : b.a, b:b.zig ? N.b : all && N.b === WIDE ? r6(W.x1 - .6) : b.b, ea:b.ea || "c", eb:b.eb || "c", g:null }; }
    return { x:R.b.at };
  }
  const COMES = { start:["Start and Step", TL("stage-5/algebra/start-and-step"), "lines"], grow:["Growing Steps", TL("stage-5/algebra/growing-steps"), "parabolas"], add:["Add or Multiply?", TL("stage-5/algebra/add-or-multiply"), "exponentials"], same:["Same Product", TL("stage-5/algebra/same-product"), "hyperbolas"], meet:["Where the Two Sides Meet", TL("stage-5/algebra/where-the-two-sides-meet"), "f(x) = g(x)"], story:["Same Graph, Different Story", TL("stage-5/algebra/same-graph-different-story"), ""], just:["Just Touching", TL("stage-5/measurement-space/just-touching"), ""] };
  /* ---------------- tab 1 ---------------- */
  const liveM = L => { const R = S.R; return Object.assign({}, S.q.kind === "mach" ? R.P : R.M, { ar:L.ar }); };
  const CH1 = [["Make a function.", M => wOf(M) === "ok"], ["Make a function where every input has the same output.", M => wOf(M) === "ok" && new Set(M.ar.map(a => a[1])).size === 1], ["Make a relation where an input has two outputs.", M => wOf(M) === "two"], ["Make a function where no two inputs share an output.", M => wOf(M) === "ok" && new Set(M.ar.map(a => a[1])).size === M.A.length, M => M.B.length >= M.A.length]];
  function nextCh(L, c){ const q = S.q, M = Object.assign({}, q.kind === "mach" ? S.R.P : S.R.M, { ar:L.ar }); for(let i = 1; i <= CH1.length; i++){ const j = (c + i + CH1.length) % CH1.length, C = CH1[j]; if((!C[2] || C[2](M)) && !C[1](M)) return j; } return 0; }
  function setsCard(){
    const L = needLive(), M = liveM(L), w = wOf(M), I = relInfo(M), C = CH1[L.ch], ok = C[1](M), n = I.none >= 0 ? I.from.filter(c => !c.length).length : 0;
    return `<div class="bigV ${w === "ok" ? "y" : "n"}">${w === "ok" ? "A function ✓" : "Not a function"}</div>${vsay(w === "ok" ? "Exactly one arrow starts at each input." : w === "two" ? `${M.A[I.two]} has ${NW(I.from[I.two].length)} outputs: ${outs(M, I, I.two)}.` : n === M.A.length ? "There are no arrows yet." : `${listAnd(I.from.map((c, i) => c.length ? "" : M.A[i]).filter(Boolean))} ${n > 1 ? "have" : "has"} no output.`, w === "ok" ? "good" : "ask")}<div class="chal${ok ? " done" : ""}">${C[0]}${ok ? " ✓" : ""}</div><div class="ovBtns">${chip("ch1", 1, ok ? "Next challenge" : "Another challenge", ok ? " go" : "")}${chip("clr", 1, "Rub them all out", "", !L.ar.length)}${chip("rst", 1, "Start again")}</div>`;
  }
  /* ---------------- tab 2 ---------------- */
  function lineCard(){
    const L = needLive(), g = S.R.g;
    if(L.mode === "draw"){
      if(!L.st.length) return `<div class="bigV">Draw a graph</div>${vsay("Use your finger, a pen or the mouse. Try the first letter of your name. Which capital letters are functions?", "ask")}<div class="ovBtns">${chip("mode", "line", "Back to the graph")}</div>`;
      const bad = firstBad(L.st), ys = crossD(L.st, L.x);
      return `<div class="bigV ${bad == null ? "y" : "n"}">${bad == null ? "A function ✓" : "Not a function"}</div>${vsay(bad == null ? "No vertical line meets it more than once." : ys === "all" ? "Look at the line: part of your graph goes straight up. One input, too many outputs to count." : ys.length > 1 ? `Look at the line: it meets your graph ${ys.length === 2 ? "twice" : `${NW(ys.length)} times`}. One input, ${NW(ys.length)} outputs.` : "Drag the line to find where it meets your graph twice.", bad == null ? "good" : "ask")}${vsay("Lift and draw again to add to it.")}<div class="ovBtns">${chip("rub", 1, "Rub it out", " go")}${chip("undo", 1, "Undo")}${chip("mode", "line", "Back to the graph")}</div>`;
    }
    const Y = g.ys(sweepX(g, L.x)), n = Y === "all" ? 9 : Y.length, ok = n < 9 && tidyV(Y), L1 = n < 9 && n ? (ok ? "" : "≈ ") + Y.map(v => ok ? nv(v) : vs(v, 1)).join(" or ") : "";
    return `${tiles([tile("input", `${x_} = ${nv(L.x)}`, "cStart"), tile(n === 1 ? "output" : "outputs", n === 9 ? "any" : n > 2 || n > 1 && !ok ? NW(n) : n ? L1 : "none", n > 1 ? "cUnk" : "cStep")])}${(n > 2 || n > 1 && !ok) && n < 9 ? `<div class="eqLine">${y_} ${ok ? "=" : "≈"} ${Y.map(v => ok ? nv(v) : vs(v, 1)).join(", ")}</div>` : ""}${vsay(n === 9 ? "One input, and every number is an output." : n > 1 ? `One input, ${NW(n)} outputs. That is why it is not a function.` : n === 1 ? (g.fn ? "One output here. It is the same wherever you put the line." : "One output here. Keep looking: can you find two?") : `${nv(L.x)} is not one of its inputs.`, n > 1 ? "ask" : "")}<div class="ovBtns">${chip("mode", "draw", "Draw your own", " go")}${g.s ? gBtn : ""}</div>${g.id === "circ" || g.id === "top" ? met(COMES.just) : met(COMES.story)}`;
  }
  /* ---------------- tab 3 ---------------- */
  function fCard(){
    const L = needLive(), r = RU(L.s), y = r.f(L.x), ok = isFinite(y), hit = L.g != null && ok && Math.abs(y - L.g) < 1e-9, C = { "2x + 1":COMES.start, "x² − 3":COMES.grow, "2^x":COMES.add, "12/x":COMES.same }[L.s] || COMES.meet;
    return `<div class="bigN sm">${ruH(r)}</div>${tiles([tile("in", nv(L.x), "cStart"), tile("out", ok ? nv(y) : "none", ok ? "cStep" : "cUnk")])}${L.g != null ? `<div class="chal${hit ? " done" : ""}">Find ${x_} so that ${EQ0(`${fx("f", x_)} = ${nv(L.g)}`)}.${hit ? ` ✓${backN(r, L.g).length > 1 ? " There is another one too." : ""}` : ""}</div>` : ok ? `<div class="eqLine">${ruSub(r, L.x)}</div>` : vsay(`You can’t divide by 0, so 0 can’t go in.`, "ask")}<div class="ovBtns rl">${LR.map(s => chip("rule", s, EQ0(exH(RU(s).a)), s === L.s ? " on" : "")).join("")}</div><div class="ovBtns">${L.g != null ? chip("tgt", 1, hit ? "Another one" : "Skip this one", hit ? " go" : "") + chip("tgt", 0, "Stop") : chip("tgt", 1, "Give me an output")}${gBtn}</div>${G.H > 430 ? met(C) : ""}`;
  }
  const inX3 = s => { const w = win3L(s); return [Math.ceil(w.x0 + .3), Math.floor(w.x1 - .3), w]; };
  const backN = (r, y) => { const [a, b] = inX3(r.s), R = []; for(let x = a; x <= b + 1e-9; x += .5) if(Math.abs(r.f(x) - y) < 1e-9) R.push(x); return R; };
  function newTgt(L){ const r = RU(L.s), [a, b, w] = inX3(L.s), C = []; for(let x = a; x <= b; x++){ const y = r.f(x); if(isFinite(y) && isInt(y) && y > w.y0 && y < w.y1 && y !== L.g && Math.abs(y - r.f(L.x)) > 1e-9) C.push(y); } return C.length ? pick(C) : null; }
  function tabCard(){ const L = needLive(); return `<div class="bigV y">A function ✓</div>${vsay(`Up and down only changes the <b>outputs</b>. Each input still has exactly one, so it is always a function.`, "good")}${vsay(L.ys.every(y => y === L.ys[0]) ? "Every output is the same now. That is still a function." : "Can you give every input the same output?", "ask")}<div class="ovBtns">${chip("shuf", 1, "Mix them up")}${chip("rst", 1, "Start again")}</div>`; }
  /* ---------------- tab 4 ---------------- */
  const CH4 = [["Make a range with only two numbers in it.", d => new Set(d.map(p => p[1])).size === 2], ["Make the range just one number.", d => new Set(d.map(p => p[1])).size === 1], ["Make it <b>not</b> a function.", d => new Set(d.map(p => p[0])).size < d.length], ["Make the domain and the range the same set.", d => { const k = i => [...new Set(d.map(p => p[i]))].sort().join(); return k(0) === k(1); }]];
  function shCard(){
    const L = needLive(), b = S.R.b;
    if(b.d){ const D = SETV(L.d.map(p => p[0])), V = SETV(L.d.map(p => p[1])), C = CH4[L.ch], ok = C[1](L.d), two = new Set(L.d.map(p => p[0])).size < L.d.length; return `<div class="dr"><small>Domain</small>${I_(ivH(D, "x"))}<small>Range</small>${O(ivH(V, "y"))}</div>${two ? vsay("One point is above another: one input, two outputs. It is not a function now.", "ask") : vsay(`${NW(D.set.length).replace(/^./, c => c.toUpperCase())} inputs, ${NW(V.set.length)} output${V.set.length === 1 ? "" : "s"}.`)}<div class="chal${ok ? " done" : ""}">${C[0]}${ok ? " ✓" : ""}</div><div class="ovBtns">${chip("ch4", 1, ok ? "Next challenge" : "Another challenge", ok ? " go" : "")}${chip("rst", 1, "Start again")}</div>`; }
    const dr = drCut(b, L), Rk = ivHx(dr.R, "y"), hit = L.g && L.g.h === Rk, c = cutB(b, L);
    return `${b.s ? `<div class="bigN sm">${EQ0(`${y_} = ${exH(RU(b.s).a)}`)}</div>` : ""}<div class="dr"><small>Domain</small>${I_(ivHx(dr.D, "x"))}<small>Range</small>${O(Rk)}</div>${L.g ? `<div class="chal${hit ? " done" : ""}">Make the range ${L.g.h}.${hit ? " ✓" : ""}</div>` : vsay(c.a == null || c.b == null ? "Drag a handle in from the side to cut the graph." : "Click an end to open it or fill it in.")}${rough(dr.R) ? `<div class="met">Heights to 2 decimal places.</div>` : ""}<div class="ovBtns">${L.g ? chip("tg4", 1, hit ? "Another one" : "Skip this one", hit ? " go" : "") + chip("tg4", 0, "Stop") : b.s === "3" ? "" : chip("tg4", 1, "Give me a range")}${chip("rst", 1, "Start again")}${b.s ? gBtn : ""}</div>`;
  }
  const rough = v => (v.parts || [v]).some(I => I.set ? !tidyV(I.set) : I.not == null && !tidyV([I.lo, I.hi].filter(isFinite)));
  /* where a handle may stop: in halves, inside what can be seen */
  function spots(b){ const N = natOf(b), W = WIN4(b), f = b.zig ? zigF(b.zig) : RU(b.s).f, R = []; for(let x = Math.ceil((W.x0 + .3) * 2) / 2; x <= W.x1 - .3; x += .5){ if(x < N.a - 1e-9 || x > N.b + 1e-9 || b.br != null && Math.abs(x - b.br) < .9) continue; const y = f(x); if(isFinite(y) && y > W.y0 + .2 && y < W.y1 - .2) R.push(r6(x)); } [N.a, N.b].forEach(x => { if(Math.abs(x) < WIDE && !R.includes(x) && isFinite(f(x))) R.push(x); }); return R.sort((p, q) => p - q); }
  function newT4(L){ const b = S.R.b, f = b.zig ? zigF(b.zig) : RU(b.s).f, X = spots(b).filter(x => isInt(x) && tidyV([f(x)])), now = ivHx(drCut(b, L).R, "y"); for(let i = 0; i < 60; i++){ const p = rnd(0, X.length - 2), q = rnd(p + 1, X.length - 1), a = X[p], z = X[q]; if(b.br != null && a < b.br && z > b.br) continue; const T = { a, b:z, ea:pick(["c", "c", "o"]), eb:pick(["c", "c", "o"]) }, h = ivHx(drCut(b, T).R, "y"); if(h !== now && !(L.g && L.g.h === h)) return { h, T }; } return null; }
  /* ---------------- tab 5 ---------------- */
  function realCard(){
    const L = needLive(), b = S.R.b, y = b.F(L.x), v = L.x, X = LV(b.x), say = { tick:`You can’t get a cost between two of the points.`, fence:Math.abs(v - 5) < 1e-9 ? "A square! This is the biggest area you can get." : `Turn it round: ${nv(10 - v)} m wide has the same area.`, ball:Math.abs(v - 2) < 1e-9 ? "This is the top. It is only this high once." : `It is ${nv(y)} m up at ${nv(4 - v)} s as well.`, batt:y <= 20 ? (y === 0 ? "Empty. The graph stops here." : "Time to find the charger.") : `Each hour takes 8% more.`, hire:isInt(v) ? (v < 4 ? "A moment later, it costs $5 more." : "Time to bring it back!") : `You pay for ${Math.ceil(v)} hours.` }[b.id];
    return `${b.ru ? `<div class="bigN sm">${ruH(b.ru, b.f, b.x)}</div>` : ""}${tiles([tile(b.id === "tick" ? "tickets" : b.id === "fence" ? "width" : "time", b.id === "tick" ? nv(v) : inU(b, v).replace(" wide", ""), "cStart"), tile(b.id === "ball" ? "height" : b.id === "fence" ? "area" : b.id === "batt" ? "battery" : "cost", outU(b, y), "cStep")])}<div class="eqLine">${fv(b.f, v, nv(y))}</div>${vsay(say, b.id === "fence" && v === 5 || b.id === "ball" && v === 2 ? "good" : "")}<div class="dr"><small>Domain</small>${I_(ivH(b.D, b.x))}<small>Range</small>${O(ivH(b.R, b.f))}</div>${G.H > 430 ? met(COMES.story) : ""}`;
  }

  /* ---------------- on the grapher ---------------- */
  function toGrapher(){
    if(!window.MMTBeside) return; const q = S.q, L = needLive(); let s = null, w = { x:0, y:0, a:8, b:8 };
    if(q.tab === 2) s = S.R.g.s; else if(q.tab === 3) s = L.s; else if(q.tab === 4) s = S.R.b.s; if(!s) return;
    window.MMTBeside.open("grapher", [["e", `y = ${s}`, 3, 0, {}]], w);
  }

  /* ---------------- hands on the board, and the buttons ---------------- */
  const inPl = p => { const F = G.F; return F && p[0] > F.x - G.u && p[0] < F.R + G.u && p[1] > F.y - G.u && p[1] < F.B + G.u * 3.4; };
  const setB1 = () => { const b = boxAt(S.step), M = liveM(needLive()); return [setAt(M.num ? splitB(b, 1)[0] : b, M), M]; };
  const nearA = (p, A, M) => { const x0 = A.xa - A.wa / 2 - 6, x1 = A.xa + A.wa / 2 + 10; if(p[0] < x0 || p[0] > x1) return -1; return M.A.findIndex((_, i) => Math.abs(p[1] - A.ya(i)) < A.gap * .5); }, nearB = (p, A, M) => { const x0 = A.xb - A.wb / 2 - 14, x1 = A.xb + A.wb / 2 + 6; if(p[0] < x0 || p[0] > x1) return -1; return M.B.findIndex((_, i) => Math.abs(p[1] - A.yb(i)) < A.gap * .5); };
  const nearAr = (p, A, M) => { let b = -1, d = 13; M.ar.forEach((a, m) => { const z = dSeg(p, [A.ax, A.ya(a[0])], [A.bx, A.yb(a[1])]); if(z < d && p[0] > A.ax + 6 && p[0] < A.bx - 6){ d = z; b = m; } }); return b; };
  function flipAr(L, i, j){ const m = L.ar.findIndex(a => a[0] === i && a[1] === j); if(m >= 0) L.ar.splice(m, 1); else { L.ar.push([i, j]); L.ar.sort((a, b) => a[0] - b[0] || a[1] - b[1]); } }
  function handDown(p){
    if(!liveOn()) return false; const L = needLive(), q = S.q;
    if(q.tab === 1){ const [A, M] = setB1(), i = nearA(p, A, M); if(i >= 0){ S.drag = { k:"pull", i, p0:p }; L.pull = { i, p }; return true; } const j = nearB(p, A, M); if(j >= 0 && L.sel != null){ flipAr(L, L.sel, j); draw(); return false; } const m = nearAr(p, A, M); if(m >= 0){ L.ar.splice(m, 1); draw(); } else if(L.sel != null){ L.sel = null; draw(); } return false; }
    if(q.tab === 2 && L.mode === "draw"){ const F = G.F; if(!F || p[0] < F.x || p[0] > F.R || p[1] < F.y || p[1] > F.B) return false; L.st.push([[r6(F.ix(p[0])), r6(F.iy(p[1]))]]); S.drag = { k:"draw", l:p }; return true; }
    if(q.tab === 3 && q.kind === "table" || q.tab === 4){ const h = hitHandle(p); if(!h) return false; S.drag = { k:h.k, dx:p[0] - h.x, dy:p[1] - h.y, p0:p }; return true; }
    if(!inPl(p)) return false; const F = G.F, at = F.X(L.x), near = Math.abs(p[0] - at) < 46; S.drag = { k:"x", d:near ? p[0] - at : 0 }; if(!near) handMove(p); return true;
  }
  const stX = () => { const q = S.q, b = S.R.b; return q.tab === 5 ? { tick:[1, 6, 1], fence:[.5, 9.5, .5], ball:[0, 4, .5], batt:[0, 10, .5], hire:[.25, 4, .25] }[b.id] : q.tab === 3 ? (() => { const [a, z] = inX3(needLive().s); return [a, z, needLive().s === "2^x" ? 1 : .5]; })() : [Math.ceil(WO(S.R.g.win).x0 + .2), Math.floor(WO(S.R.g.win).x1 - .2), .5]; };
  const snap = (v, [lo, hi, st]) => r6(clamp(Math.round((v - lo) / st) * st + lo, lo, hi));
  function handMove(p){
    const D = S.drag, L = needLive(), F = G.F, q = S.q; if(!D) return;
    if(D.k === "pull"){ L.pull = { i:D.i, p }; return; }
    if(!F) return;
    if(D.k === "draw"){ if(dist(p, D.l) < 3) return; D.l = p; L.st[L.st.length - 1].push([r6(clamp(F.ix(p[0]), F.x0, F.x1)), r6(clamp(F.iy(p[1]), F.y0, F.y1))]); return; }
    if(D.k === "x"){ const x = snap(F.ix(p[0] - D.d), stX()); if(x !== L.x){ L.x = x; } return; }
    const x = F.ix(p[0] - D.dx), y = F.iy(p[1] - D.dy); if(dist(p, D.p0) > 5) D.mv = true;
    if(D.k.startsWith("tp")){ L.ys[+D.k.slice(2)] = clamp(Math.round(y), -1, 7); return; }
    if(D.k.startsWith("gd")){ L.d[+D.k.slice(2)] = [clamp(Math.round(x), Math.ceil(F.x0 + .3), Math.floor(F.x1 - .3)), clamp(Math.round(y), Math.ceil(F.y0 + .3), Math.floor(F.y1 - .3))]; return; }
    if((D.k === "ha" || D.k === "hb") && D.mv) moveEnd(L, D.k === "ha" ? "a" : "b", x, F);
  }
  /* an end goes to the nearest place it can be, or off the side: then the graph goes on */
  function moveEnd(L, w, x, F){
    const b = S.R.b, X = spots(b), W = WIN4(b), N = natOf(b), all = !!b.D && !b.zig, lo = X[0], hi = X[X.length - 1]; let v = X.reduce((m, s) => Math.abs(s - x) < Math.abs(m - x) ? s : m, X[0]);
    if(all && w === "a" && N.a === -WIDE && x < lo - .35) v = r6(W.x0 + .6); if(all && w === "b" && N.b === WIDE && x > hi + .35) v = r6(W.x1 - .6);
    if(w === "a" ? v < L.b - 1e-9 : v > L.a + 1e-9) L[w] = v;
  }
  function handUp(){
    const D = S.drag, L = needLive(); if(!D) return;
    if(D.k === "pull"){ const [A, M] = setB1(), p = L.pull.p, j = nearB(p, A, M); L.pull = null; if(j >= 0){ flipAr(L, D.i, j); L.sel = null; } else if(dist(p, D.p0) < 8) L.sel = L.sel === D.i ? null : D.i; }
    else if(D.k === "draw"){ const s = L.st[L.st.length - 1]; if(s.length < 3) L.st.pop(); if(L.st.length){ const X = L.st.flat().map(p => p[0]), bad = firstBad(L.st); L.x = bad == null ? r6((Math.min(...X) + Math.max(...X)) / 2) : bad; } }
    else if((D.k === "ha" || D.k === "hb") && !D.mv){ const w = D.k === "ha" ? "ea" : "eb", c = cutB(S.R.b, L); if(c[w] != null) L[w] = L[w] === "c" ? "o" : "c"; }
  }
  function handOver(p){
    if(!liveOn()) return ""; const q = S.q, L = needLive(); if(q.tab === 1){ const [A, M] = setB1(); return nearA(p, A, M) >= 0 ? "grab" : nearAr(p, A, M) >= 0 || L.sel != null && nearB(p, A, M) >= 0 ? "pointer" : ""; }
    if(q.tab === 2 && L.mode === "draw") return inPl(p) ? "cross" : ""; if(q.tab === 3 && q.kind === "table" || q.tab === 4) return hitHandle(p) ? "grab" : ""; return inPl(p) ? "grab" : "";
  }
  function onAct(act, v){
    if(!liveOn()) return; const L = needLive(), d = +v;
    if(act === "ch1") L.ch = nextCh(L, L.ch); else if(act === "clr"){ L.ar = []; L.sel = null; } else if(act === "rst"){ const t = firstLive(); if(S.q.tab === 1) t.ch = L.ch; Object.assign(L, t); }
    else if(act === "mode"){ L.mode = v; if(v === "line") L.x = S.R.g.x1; else { L.st = []; L.x = 0; } } else if(act === "rub") L.st = []; else if(act === "undo"){ L.st.pop(); if(L.st.length){ const b = firstBad(L.st), X = L.st.flat().map(p => p[0]); L.x = b == null ? r6((Math.min(...X) + Math.max(...X)) / 2) : b; } }
    else if(act === "rule"){ L.s = v; L.g = null; const r = stX(); L.x = clamp(L.x, r[0], r[1]); if(v === "2^x") L.x = Math.round(L.x); if(!isFinite(RU(v).f(L.x))) L.x = 3; const y = RU(v).f(L.x), w = win3L(v); if(!(y > w.y0 && y < w.y1)) L.x = 2; }
    else if(act === "tgt") L.g = d ? newTgt(L) : null; else if(act === "tg4") L.g = d ? newT4(L) : null; else if(act === "ch4") L.ch = (L.ch + 1) % CH4.length;
    else if(act === "shuf"){ goLive({ ys:L.ys.map(() => rnd(0, 6)) }, 500); return; }
    else if(act === "grapher"){ toGrapher(); return; }
    draw();
  }
  function dynText(){ return null; }
  function liveKey(e){
    if(!liveOn()) return false; const d = e.key === "ArrowUp" ? 1 : e.key === "ArrowDown" ? -1 : 0; if(!d) return false; const L = needLive(); if(L.x == null || S.q.tab === 2 && L.mode === "draw") return false;
    L.x = snap(L.x + d * stX()[2], stX()); draw(); return true;
  }

  /* ---------------- the question card ---------------- */
  const ICS = { tick:'<path d="M3 8a2 2 0 0 0 0 4v4h18v-4a2 2 0 0 1 0-4V6H3z"/><path d="M14 6.500v9" stroke-dasharray="2 2"/>', fence:'<path d="M4 21V8l2-2.500L8 8v13M10 21V8l2-2.500L14 8v13M16 21V8l2-2.500L20 8v13"/><path d="M2 12h20M2 17h20"/>', ball:'<path d="M3 21h18"/><circle cx="12" cy="7" r="3.200" fill="currentColor"/><path d="M12 18v-5M9.800 15l2.200-2.200L14.200 15"/>', batt:'<rect x="6" y="5" width="12" height="16" rx="2"/><path d="M10 2.500h4"/><path d="M9 17.500h6M9 14.500h6"/>', hire:'<circle cx="6" cy="16" r="4"/><circle cx="18" cy="16" r="4"/><path d="M6 16l4-8h5l3 8M10 8l3 8H6M8.500 5.500H11M15 8l1-3h2.500"/>' };
  function cardParts(){ const P = cardOf(); if(S.q.tab === 5) P.ic = ICS[S.q.kind]; return P; }
  function cardOf(){
    const q = S.q, R = S.R;
    if(q.tab === 1){
      if(q.kind === "mach") return { t:"Two vending machines", s:"Made-up machines", slot:"You press A2 on each machine. Then you press A2 again.", fig:cardFig(460, 250, 12), note:"Which machine would you use?" };
      if(q.kind === "story"){ const s = STORY[q.id]; return { t:s.t, s:s.s, slot:s.say, fig:cardFig(420, 220, 13), note:"Does each one on the left go to exactly one on the right?" }; }
      const r = NUMR.find(z => z.p === q.p || JSON.stringify(z.p) === JSON.stringify(q.p)); return { t:"Numbers in, numbers out", s:"Ordered pairs", slot:`<span class="prs">${q.p.map(p => `<span class="nw">${PTn(p)}</span>`).join(" ")}</span>`, note:`Is ${y_} a function of ${x_}?${r && r.rule ? ` (The rule: ${r.rule.charAt(0).toLowerCase() + r.rule.slice(1)}${/[?]$/.test(r.rule) ? "" : "."})` : ""}` };
    }
    if(q.tab === 2){ const g = R.g, E = eqG(g); return { t:"One line up", s:"The vertical line test", slot:`${E ? `This is the graph of ${E}.` : g.dots ? `This graph is ${NW(g.dots.length)} points.` : g.seg ? "This graph has three steps." : "Here is a graph."}`, fig:cardFig(470, 232, 11.5), note:`Is ${y_} a function of ${x_}?` }; }
    if(q.tab === 3){
      if(q.kind === "table") return { t:"A function in a table", s:"Function notation", slot:`This table shows all we know about a function called ${f_}.`, fig:`<div class="qTab">${tabF(R.xs, R.ys, -1)}</div>`, note:`What is ${fx("f", nv(R.b.rd))}?` };
      if(q.kind === "graph") return { t:"A function on a graph", s:"Function notation", slot:`This is the graph of ${EQ0(`${y_} = ${fx("f", x_)}`)}.`, fig:cardFig(470, 236, 11.5), note:`What is ${fx("f", nv(R.b.rd))}?` };
      return { t:"A function called f", s:"Function notation", slot:ruH(R.r), fig:cardFig(460, 190, 14), note:`What does ${fx("f", nv(R.b.c))} mean?` };
    }
    if(q.tab === 4){ const b = R.b; return { t:q.kind === "dots" ? `${cap(NW(b.d.length))} points` : q.kind === "piece" ? "A graph with two ends" : q.kind === "gap" ? "Does every number work?" : "On and on", s:"Domain and range", slot:q.kind === "dots" ? `This function is only ${NW(b.d.length)} points.` : b.zig ? "This graph has two ends." : q.kind === "piece" ? `This is a piece of ${EQ0(`${y_} = ${exH(R.r.a)}`)}.` : `This is the graph of ${EQ0(`${y_} = ${exH(R.r.a)}`)}.`, fig:cardFig(460, 232, 11.5), note:"What can go in? What can come out?" }; }
    const b = R.b; return { t:b.t, s:b.s, slot:b.say, note:`${b.ru ? `${ruH(b.ru, b.f, b.x)}. ` : ""}What can go in, and what can come out?` };
  }
  return {
      reset(){ lastSvg = ""; REST.clear(); HOLD.clear(); },
      get $(){ return $; },
      get ALL(){ return ALL; },
      get B3(){ return B3; },
      get B4(){ return B4; },
      get B5(){ return B5; },
      get BAR(){ return BAR; },
      get CB(){ return CB; },
      get CC(){ return CC; },
      get CH1(){ return CH1; },
      get CH4(){ return CH4; },
      get CI(){ return CI; },
      get CO(){ return CO; },
      get CODE(){ return CODE; },
      get COL(){ return COL; },
      get COMES(){ return COMES; },
      get CP(){ return CP; },
      get CT(){ return CT; },
      get DEFN(){ return DEFN; },
      get DEFQ(){ return DEFQ; },
      get DIR8(){ return DIR8; },
      get E4(){ return E4; },
      get EQ(){ return EQ; },
      get EQ0(){ return EQ0; },
      get FONTS(){ return FONTS; },
      get FP(){ return FP; },
      get FR(){ return FR; },
      get FRX(){ return FRX; },
      get G(){ return G; },
      get G3(){ return G3; },
      get GB(){ return GB; },
      get GCH(){ return GCH; },
      get GR(){ return GR; },
      get HIDE(){ return HIDE; },
      get HIRE(){ return HIRE; },
      get HOLD(){ return HOLD; },
      get ICS(){ return ICS; },
      get IDX(){ return IDX; },
      get INF(){ return INF; },
      get IV(){ return IV; },
      get I_(){ return I_; },
      get K2(){ return K2; },
      get KEEPP(){ return KEEPP; },
      get LASTB(){ return LASTB; },
      get LM(){ return LM; },
      get LR(){ return LR; },
      get LV(){ return LV; },
      get MC(){ return MC; },
      get MINUS(){ return MINUS; },
      get NB(){ return NB; },
      get NOT(){ return NOT; },
      get NUM(){ return NUM; },
      get NUMR(){ return NUMR; },
      get NW(){ return NW; },
      get O(){ return O; },
      get OVS(){ return OVS; },
      get O_(){ return O_; },
      get PN(){ return PN; },
      get PT(){ return PT; },
      get PTn(){ return PTn; },
      get PU(){ return PU; },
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
      get SNK(){ return SNK; },
      get SQ(){ return SQ; },
      get ST(){ return ST; },
      get STEPL(){ return STEPL; },
      get STORE(){ return STORE; },
      get STORY(){ return STORY; },
      get T3(){ return T3; },
      get TABS(){ return TABS; },
      get TAG(){ return TAG; },
      get TL(){ return TL; },
      get TPS(){ return TPS; },
      get TW(){ return TW; },
      get VEND(){ return VEND; },
      get VF(){ return VF; },
      get WALL(){ return WALL; },
      get WIDE(){ return WIDE; },
      get WIN4(){ return WIN4; },
      get WINB(){ return WINB; },
      get WL(){ return WL; },
      get WO(){ return WO; },
      get YP(){ return YP; },
      get absR(){ return absR; },
      get alongF(){ return alongF; },
      get an(){ return an; },
      get arId(){ return arId; },
      get arT(){ return arT; },
      get asDec(){ return asDec; },
      get atRest(){ return atRest; },
      get atS(){ return atS; },
      get axAt(){ return axAt; },
      get axB(){ return axB; },
      get axC(){ return axC; },
      get axP(){ return axP; },
      get axesS(){ return axesS; },
      get bXs(){ return bXs; },
      get backN(){ return backN; },
      get backS(){ return backS; },
      get barH(){ return barH; },
      get barsS(){ return barsS; },
      get bkH(){ return bkH; },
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
      get cardOf(){ return cardOf; },
      get cardParts(){ return cardParts; },
      get cardWrap(){ return cardWrap; },
      get chip(){ return chip; },
      get chipS(){ return chipS; },
      get chips(){ return chips; },
      get chipsOf(){ return chipsOf; },
      get clamp(){ return clamp; },
      get cmpT(){ return cmpT; },
      get crossD(){ return crossD; },
      get curId(){ return curId; },
      get curveS(){ return curveS; },
      get cutB(){ return cutB; },
      get cutP(){ return cutP; },
      get dSeg(){ return dSeg; },
      get dashA(){ return dashA; },
      get decE(){ return decE; },
      get decS(){ return decS; },
      get declutter(){ return declutter; },
      get derive(){ return derive; },
      get dist(){ return dist; },
      get doneS(){ return doneS; },
      get dotS(){ return dotS; },
      get dotsS(){ return dotsS; },
      get drCut(){ return drCut; },
      get draw(){ return draw; },
      get dynText(){ return dynText; },
      get ease(){ return ease; },
      get easeOf(){ return easeOf; },
      get endFlip(){ return endFlip; },
      get endL(){ return endL; },
      get endNear(){ return endNear; },
      get endS(){ return endS; },
      get endY(){ return endY; },
      get eqA(){ return eqA; },
      get eqG(){ return eqG; },
      get eqLab(){ return eqLab; },
      get eqP(){ return eqP; },
      get esc(){ return esc; },
      get evH(){ return evH; },
      get exB(){ return exB; },
      get exH(){ return exH; },
      get exact(){ return exact; },
      get f1(){ return f1; },
      get fCard(){ return fCard; },
      get fEq(){ return fEq; },
      get f_(){ return f_; },
      get firstBad(){ return firstBad; },
      get firstLive(){ return firstLive; },
      get fitBox(){ return fitBox; },
      get fixAsk(){ return fixAsk; },
      get flipAr(){ return flipAr; },
      get flipC(){ return flipC; },
      get frame(){ return frame; },
      get fv(){ return fv; },
      get fx(){ return fx; },
      get gBtn(){ return gBtn; },
      get gOf(){ return gOf; },
      get gapIn(){ return gapIn; },
      get gcd(){ return gcd; },
      get geoW(){ return geoW; },
      get gpS(){ return gpS; },
      get grows(){ return grows; },
      get half2(){ return half2; },
      get handDown(){ return handDown; },
      get handMove(){ return handMove; },
      get handOver(){ return handOver; },
      get handUp(){ return handUp; },
      get hdlS(){ return hdlS; },
      get headA(){ return headA; },
      get hex3(){ return hex3; },
      get hitB(){ return hitB; },
      get hotOf(){ return hotOf; },
      get idAt(){ return idAt; },
      get inIv(){ return inIv; },
      get inPl(){ return inPl; },
      get inU(){ return inU; },
      get inX3(){ return inX3; },
      get inp(){ return inp; },
      get ins(){ return ins; },
      get intS(){ return intS; },
      get isHex(){ return isHex; },
      get isInt(){ return isInt; },
      get isS(){ return isS; },
      get itx(){ return itx; },
      get ivH(){ return ivH; },
      get ivHx(){ return ivHx; },
      get ivKey(){ return ivKey; },
      get ivT(){ return ivT; },
      get ivW(){ return ivW; },
      get lastStep(){ return lastStep; },
      get lastSvg(){ return lastSvg; },
      get layoutBoard(){ return layoutBoard; },
      get lblS(){ return lblS; },
      get leftM(){ return leftM; },
      get lerp(){ return lerp; },
      get lerp2(){ return lerp2; },
      get linS(){ return linS; },
      get lineCard(){ return lineCard; },
      get listAnd(){ return listAnd; },
      get litP(){ return litP; },
      get liveKey(){ return liveKey; },
      get liveM(){ return liveM; },
      get liveOn(){ return liveOn; },
      get lnS(){ return lnS; },
      get lookAsk(){ return lookAsk; },
      get lw(){ return lw; },
      get machS(){ return machS; },
      get makeQ(){ return makeQ; },
      get met(){ return met; },
      get miniGraph(){ return miniGraph; },
      get mixC(){ return mixC; },
      get mixF(){ return mixF; },
      get mixV(){ return mixV; },
      get mixW(){ return mixW; },
      get money(){ return money; },
      get moveEnd(){ return moveEnd; },
      get nTicks(){ return nTicks; },
      get natOf(){ return natOf; },
      get nb(){ return nb; },
      get nearA(){ return nearA; },
      get nearAr(){ return nearAr; },
      get nearB(){ return nearB; },
      get needLive(){ return needLive; },
      get neg(){ return neg; },
      get newT4(){ return newT4; },
      get newTgt(){ return newTgt; },
      get nextCh(){ return nextCh; },
      get nice(){ return nice; },
      get numV(){ return numV; },
      get nv(){ return nv; },
      get okEnd(){ return okEnd; },
      get okQ(){ return okQ; },
      get onAct(){ return onAct; },
      get onLine(){ return onLine; },
      get onStepDone(){ return onStepDone; },
      get onVote(){ return onVote; },
      get oneText(){ return oneText; },
      get outU(){ return outU; },
      get outcomeOf(){ return outcomeOf; },
      get outs(){ return outs; },
      get ovFor(){ return ovFor; },
      get ownB3(){ return ownB3; },
      get ownG(){ return ownG; },
      get p0I(){ return p0I; },
      get pairsS(){ return pairsS; },
      get pc4(){ return pc4; },
      get pc5(){ return pc5; },
      get pgS(){ return pgS; },
      get pick(){ return pick; },
      get pieceDR(){ return pieceDR; },
      get pillS(){ return pillS; },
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
      get ptsS(){ return ptsS; },
      get qSig(){ return qSig; },
      get r6(){ return r6; },
      get randP(){ return randP; },
      get rat(){ return rat; },
      get ratH(){ return ratH; },
      get ratT(){ return ratT; },
      get rawS(){ return rawS; },
      get rayEnd(){ return rayEnd; },
      get rcB(){ return rcB; },
      get rcOf(){ return rcOf; },
      get readPairs(){ return readPairs; },
      get readRule(){ return readRule; },
      get realCard(){ return realCard; },
      get recTable(){ return recTable; },
      get reduceMotion(){ return reduceMotion; },
      get relInfo(){ return relInfo; },
      get relOf(){ return relOf; },
      get renderBoard(){ return renderBoard; },
      get renderOverlay(){ return renderOverlay; },
      get renderSprite(){ return renderSprite; },
      get resFor(){ return resFor; },
      get rightA(){ return rightA; },
      get ringS(){ return ringS; },
      get rnT(){ return rnT; },
      get rnd(){ return rnd; },
      get rough(){ return rough; },
      get roundP(){ return roundP; },
      get ruH(){ return ruH; },
      get ruSub(){ return ruSub; },
      get runStep(){ return runStep; },
      get runsOf(){ return runsOf; },
      get rv(){ return rv; },
      get save(){ return save; },
      get sayIt(){ return sayIt; },
      get scF(){ return scF; },
      get scLine(){ return scLine; },
      get scMach(){ return scMach; },
      get scReal(){ return scReal; },
      get scSets(){ return scSets; },
      get scShad(){ return scShad; },
      get scTab(){ return scTab; },
      get sceneAt(){ return sceneAt; },
      get sceneRaw(){ return sceneRaw; },
      get seg(){ return seg; },
      get setAt(){ return setAt; },
      get setB1(){ return setB1; },
      get setChips(){ return setChips; },
      get setTab(){ return setTab; },
      get setsCard(){ return setsCard; },
      get setsS(){ return setsS; },
      get sg2(){ return sg2; },
      get shCard(){ return shCard; },
      get shadS(){ return shadS; },
      get shufBy(){ return shufBy; },
      get shuffle(){ return shuffle; },
      get sideBy(){ return sideBy; },
      get sideW(){ return sideW; },
      get signed(){ return signed; },
      get snackH(){ return snackH; },
      get snap(){ return snap; },
      get snapP(){ return snapP; },
      get split3(){ return split3; },
      get splitB(){ return splitB; },
      get spots(){ return spots; },
      get stX(){ return stX; },
      get stepFor(){ return stepFor; },
      get stepMax(){ return stepMax; },
      get stepS(){ return stepS; },
      get stepr(){ return stepr; },
      get stepsAll(){ return stepsAll; },
      get stepsFor(){ return stepsFor; },
      get stepsLine(){ return stepsLine; },
      get stepsMach(){ return stepsMach; },
      get stepsRead(){ return stepsRead; },
      get stepsReal(){ return stepsReal; },
      get stepsRel(){ return stepsRel; },
      get stepsRule(){ return stepsRule; },
      get stepsShad(){ return stepsShad; },
      get stepsTable(){ return stepsTable; },
      get stopLive(){ return stopLive; },
      get sweepX(){ return sweepX; },
      get tabCard(){ return tabCard; },
      get tabF(){ return tabF; },
      get tabX(){ return tabX; },
      get thingS(){ return thingS; },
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
      get tpOf(){ return tpOf; },
      get triS(){ return triS; },
      get tryT(){ return tryT; },
      get tsp(){ return tsp; },
      get turnAsk(){ return turnAsk; },
      get turnR(){ return turnR; },
      get txS(){ return txS; },
      get txW(){ return txW; },
      get uni(){ return uni; },
      get unit2(){ return unit2; },
      get upS(){ return upS; },
      get vdt(){ return vdt; },
      get vendS(){ return vendS; },
      get verdict(){ return verdict; },
      get vertS(){ return vertS; },
      get vs(){ return vs; },
      get vsay(){ return vsay; },
      get wOf(){ return wOf; },
      get wake(){ return wake; },
      get wallsOf(){ return wallsOf; },
      get win3(){ return win3; },
      get win3L(){ return win3L; },
      get winOf(){ return winOf; },
      get winPts(){ return winPts; },
      get x_(){ return x_; },
      get y_(){ return y_; },
      get yn(){ return yn; },
      get ynumS(){ return ynumS; },
      get ysW(){ return ysW; },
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
   ONE IN, ONE OUT — two sets and arrows, the vertical line test, f(x),
   and what can go in and come out. Each question is one idea of the
   teaching tool: an input has exactly one output.
   ===================================================================== */
const VIO = { sets:"Two sets", line:"One line up", f:"A function called f", sh:"Shadows", real:"In context" };
const inW = "input", outW = "output";
/* ---------- small pictures of two sets ---------- */
function arrMini(n, m, ar){
  const W = 156, H = 108, y = (k, i) => H / 2 + (i - (k - 1) / 2) * (k > 3 ? 24 : 29), xa = 38, xb = W - 38; let h = `<rect x="16" y="5" width="44" height="${H - 10}" rx="21" fill="#eff6ff" stroke="#bfdbfe" stroke-width="1.5"/><rect x="${W - 60}" y="5" width="44" height="${H - 10}" rx="21" fill="#fff7ed" stroke="#fed7aa" stroke-width="1.5"/>`;
  ar.forEach(([i, j]) => { const p = [xa + 6, y(n, i)], q = [xb - 7, y(m, j)]; h += `<path d="M${p[0]} ${f1q(p[1])}L${q[0]} ${f1q(q[1])}" stroke="#475569" stroke-width="2.2"/>` + headQ(p, q, "#475569", 9); });
  for(let i = 0; i < n; i++) h += `<circle cx="${xa}" cy="${f1q(y(n, i))}" r="5" fill="${FCOL.in}"/>`; for(let j = 0; j < m; j++) h += `<circle cx="${xb}" cy="${f1q(y(m, j))}" r="5" fill="${FCOL.out}"/>`;
  return `<svg viewBox="0 0 ${W} ${H}" aria-hidden="true">${h}</svg>`;
}
const RL = { ok:[[[0, 0], [1, 0], [2, 1], [3, 2]], [[0, 1], [1, 0], [2, 1], [3, 1]], [[0, 2], [1, 1], [2, 0], [3, 0]]], two:[[[0, 0], [1, 1], [1, 2], [2, 1], [3, 2]], [[0, 0], [0, 1], [1, 1], [2, 2], [3, 0]]], none:[[[0, 0], [1, 1], [3, 2]], [[0, 1], [2, 0], [3, 1]]], both:[[[0, 0], [1, 1], [1, 2], [3, 2]], [[0, 0], [0, 2], [2, 1], [3, 1]]], all:[[[0, 1], [1, 1], [2, 1], [3, 1]]], one:[[[0, 1], [1, 0], [2, 2]]] };
function ioPick(level){
  if(level === "sweet" || Math.random() < .5) return MC({ cat:"io-pick", key:"pa", gph:true, two:true, q:"The arrows go from the first set to the second. Which one is a function?", opts:[GOPT(arrMini(4, 3, pick(RL.ok)), "One arrow starts at each input; two inputs share an output"), GOPT(arrMini(4, 3, pick(RL.two)), "Two arrows start at one input"), GOPT(arrMini(4, 3, pick(RL.none)), "No arrow starts at one input"), GOPT(arrMini(4, 3, pick(RL.both)), "Two arrows start at one input and none at another")],
    whys:[null, "Two arrows start at one of the inputs.", "One of the inputs has no arrow.", "One input has two arrows, and another has none."], why:() => "Look at where the arrows <b>start</b>. A function gives each input exactly one output. Two inputs can share an output." });
  return MC({ cat:"io-pick", key:"pn", gph:true, two:true, q:"Three of these are functions. Which one is <b>not</b>?", opts:[GOPT(arrMini(4, 3, pick(RL.two)), "Two arrows start at one input"), GOPT(arrMini(4, 3, RL.all[0]), "Every input goes to the same output"), GOPT(arrMini(4, 3, pick(RL.ok)), "Two inputs share an output"), GOPT(arrMini(3, 3, RL.one[0]), "The arrows cross; each input has its own output")],
    whys:[null, "Every input has exactly one output. It is the same one each time, and that is allowed.", "Inputs can share an output. Count the arrows that start at each input.", "Arrows can cross. Exactly one starts at each input."], why:() => "Two arrows start at one of the inputs, so that input has two outputs. In the others, exactly one arrow starts at each input." });
}
/* ---------- draw the arrows ---------- */
const sameAr = (a, b) => a.length === b.length && a.every(p => b.some(q => p[0] === q[0] && p[1] === q[1]));
function ioArr(level){
  if(level === "sweet"){
    const z = pick([
      () => { const A = pick([["cat", "moon", "dog", "tiger"], ["sun", "fish", "bus", "apple"], ["ant", "lion", "hen", "zebra"]]), B = [3, 4, 5]; return { q:"Draw an arrow from each word to how many letters it has.", A, B:B.map(String), la:"Word", lb:"Letters", ar:A.map((w, i) => [i, B.indexOf(w.length)]), k:"wd" }; },
      () => { const A = shuffle([1, 2, 3, 4]).slice(0, 3).sort(), o = pick([[2, 0], [3, 0], [1, 5], [2, 1]]), f = x => o[0] * x + o[1], B = [...new Set(A.map(f).concat(f(A[2]) + 1))].sort((a, b) => a - b); return { q:`The rule is ${EQ0(`${fofx} = ${exH(RU(`${o[0] === 1 ? "" : o[0]}x${o[1] ? ` + ${o[1]}` : ""}`).a)}`)}. Draw an arrow from each input to its output.`, A:A.map(String), B:B.map(String), la:"In", lb:"Out", ar:A.map((x, i) => [i, B.indexOf(f(x))]), k:"ru" }; },
      () => { const P = pick([[[1, 4], [2, 1], [3, 4]], [[0, 5], [1, 2], [2, 5]], [[1, 3], [2, 3], [4, 6]]]), A = P.map(p => p[0]), B = [...new Set(P.map(p => p[1]))].concat(8).sort((a, b) => a - b); return { q:`Draw this relation: ${EQ0(`{${P.map(PTH).join(", ")}}`)}.`, A:A.map(String), B:B.map(String), la:"x", lb:"y", ar:P.map(p => [A.indexOf(p[0]), B.indexOf(p[1])]), k:"pr" }; }
    ])();
    return ARRQ({ cat:"io-arr", key:"ar" + z.k, q:z.q, why:() => `${z.ar.map(a => NW(`${z.A[a[0]]} → ${z.B[a[1]]}`)).join(", ")}. ${z.k === "pr" ? "The first number in each pair goes in. The second comes out." : "Exactly one arrow starts at each one, so this is a function."}` }, { A:z.A, B:z.B, la:z.la, lb:z.lb, ans:z.ar, chk:ar => sameAr(ar, z.ar) ? true : ar.length < z.ar.length ? { nudge:`${wordN(z.ar.length - ar.length).replace(/^./, c => c.toUpperCase())} more to draw.` } : `Check ${(ar.find(a => !z.ar.some(b => a[0] === b[0] && a[1] === b[1])) || [0]).slice(0, 1).map(i => z.A[i])[0]}.` });
  }
  const cnt = (ar, i) => ar.filter(a => a[0] === i).length, outs = ar => new Set(ar.map(a => a[1])).size, fn = (ar, n) => { for(let i = 0; i < n; i++){ const c = cnt(ar, i); if(c !== 1) return i; } return -1; }, A = ["1", "2", "3", "4"], B = ["5", "6", "7"];
  const bad = (ar, n) => { const i = fn(ar, n), c = i < 0 ? 0 : cnt(ar, i); return i < 0 ? "" : c ? `${wordN(c).replace(/^./, k => k.toUpperCase())} arrows start at ${A[i]}. A function has exactly one.` : `No arrow starts at ${A[i]}.`; };
  if(level === "mild"){ const st = pick([[[0, 1], [1, 0]], [[0, 2], [1, 1]], [[1, 0], [3, 2]]]);
    return ARRQ({ cat:"io-arr", key:"af", q:"Two arrows are there already. Draw the others, so that this is a function <b>and</b> two of the inputs share an output.", why:() => "One arrow has to start at each input. For two of them to share an output, two arrows end at the same place. There are many right answers." }, { A, B, la:"In", lb:"Out", start:st, fix:true, ans:st.concat([0, 1, 2, 3].filter(i => !st.some(a => a[0] === i)).map(i => [i, st[0][1]])), chk:ar => { const b = bad(ar, 4); return b ? b : outs(ar) < 4 && ar.length > outs(ar) ? true : "Each input has its own output. Make two of them share one."; } }); }
  return ARRQ({ cat:"io-arr", key:"an", q:"Draw a relation that is <b>not</b> a function. Use exactly 4 arrows, and use every output.", why:() => "It is not a function if two arrows start at the same input, or if an input has no arrow. There are many right answers." }, { A, B, la:"In", lb:"Out", ans:[[0, 0], [0, 1], [1, 2], [2, 2]], chk:ar => ar.length !== 4 ? { nudge:`That is ${ar.length} arrow${ar.length === 1 ? "" : "s"}. Use exactly 4.` } : outs(ar) < 3 ? { nudge:"Use every output as well." } : fn(ar, 4) >= 0 ? true : "Exactly one arrow starts at each input, so this <b>is</b> a function." });
}
/* ---------- is it a function, and why? ---------- */
const PRS = { ok:[[[-2, 4], [-1, 1], [1, 1], [2, 4]], [[-3, 2], [0, 5], [1, 2], [4, 0]], [[1, 3], [2, 3], [3, 3], [5, 3]], [[-1, 0], [0, 1], [2, 0], [3, 4]], [[-4, 1], [-2, 3], [0, 1], [2, 3]]], two:[[[0, 0], [1, -1], [1, 1], [4, 2]], [[-2, 1], [0, 2], [2, -1], [2, 4]], [[-1, 3], [1, 3], [1, -2], [4, 1]], [[3, 0], [3, 5], [-1, 2], [0, 2]], [[-3, 2], [-1, 4], [0, 2], [-1, 1]]] };
function ioIs(level){
  const st = level === "sweet", K = Math.random() < .5 ? "ok" : "two"; let mq, q, one, out, sh, tw;
  if(st){ const ids = Object.keys(IO.STORY).filter(k => IO.STORY[k].w === K), id = pick(ids), M = IO.STORY[id], T = M.A.findIndex((_, i) => M.ar.filter(a => a[0] === i).length > 1), S = M.B.findIndex((_, j) => M.ar.filter(a => a[1] === j).length > 1); mq = { tab:1, kind:"story", id }; one = M.one; out = M.out; q = `${M.say.replace("This relation joins", "A relation joins")} Is it a function?`; tw = T >= 0 ? M.A[T] : ""; sh = S >= 0 ? M.B[S] : ""; }
  else { const P = shuffle(pick(PRS[K])), T = P.map(p => p[0]).find((x, i, a) => a.indexOf(x) !== i), S = P.map(p => p[1]).find((y, i, a) => a.indexOf(y) !== i); mq = { tab:1, kind:"num", p:P }; one = "x-value"; out = "y-value"; q = `Is this relation a function? ${EQ0(`{${P.map(PTH).join(", ")}}`).replace("nw eqn", "eqn")}`; tw = T == null ? "" : `${X_} = ${nv(T)}`; sh = S == null ? "" : `${Y_} = ${nv(S)}`; }
  const ok = K === "ok", an = w => (/^[aeiou]/i.test(w) || /^x-/.test(w) ? "an " : "a ") + w;
  return FORMQ(IOQ(mq, { cat:"io-is", key:"is" + K + (st ? mq.id : ""), start:"arrows", stop:"arrows", only:["arrows"], only2:st ? ["arrows", "look"] : ["arrows", "look", "plot"], view:VIO.sets, q, why:() => ok ? `Each ${one} has exactly one ${out}.${sh ? ` Two of them share ${sh}, and that is allowed.` : ""}` : `${cap(tw).replace(/^<i/, "<i")} has more than one ${out}, so it is not a function.` }), [
    rowYN("Is it a function?", ok, ok ? `Count the ${out}s for each ${one}. Is there ever more than one?` : `Look at ${tw}. How many ${out}s does it have?`),
    rowPick("Because", ok ? [[`each ${one} has exactly one ${out}`], [`${an(one)} has two ${out}s`, `Count again: there is one ${out} each time.`], [`two ${one}s share ${an(out)}`, sh ? `Two of them do share ${sh}. That is allowed, so it isn’t the reason.` : `No two of them share one here. It would be allowed anyway.`]] : [[`${an(one)} has two ${out}s`], [`each ${one} has exactly one ${out}`, `Look at ${tw}.`], [`two ${one}s share ${an(out)}`, sh ? `Two of them do share ${sh}, but that is allowed.` : "That would be allowed. Look at where the arrows start."]])]);
}
/* ---------- add a point that spoils it ---------- */
function ioBreak(level){
  const P = pick([[[-3, 1], [-1, 3], [1, -1], [3, 2]], [[-3, -2], [0, 1], [2, 3], [4, 0]], [[-4, 2], [-2, -1], [1, 2], [3, 4]]]), win = [-5, 5, -4, 5], x = P[1][0];
  return PLOTQ({ cat:"io-break", key:"br", q:`These points show a function. Add one point, so that ${Y_} is <b>not</b> a function of ${X_} any more.`, why:() => `Put it straight above or below one of the points. Then that ${X_} has two ${Y_}-values. For example, ${PTH([x, P[1][1] > 1 ? P[1][1] - 3 : P[1][1] + 3])}.` }, PLQ(win), 1, ps => { const p = ps[0]; if(P.some(q => eqPt(p, q))) return { nudge:"There is a point there already. Choose another place." }; if(P.some(q => q[0] === p[0])) return true; return P.some(q => q[1] === p[1]) ? `That one is level with ${PTH(P.find(q => q[1] === p[1]))}: two inputs share an output, and that is allowed.` : `${NW(`${X_} = ${nv(p[0])}`)} has only one point, so it is still a function.`; }, [[x, P[1][1] > 1 ? P[1][1] - 3 : P[1][1] + 3]], { lay:[{ dots:P, c:FCOL.f }] });
}
/* ---------- points with a domain and a range ---------- */
const setW = a => EQ0(`{${a.map(nv).join(", ")}}`);
function ioMakeP(level){
  const sp = level === "spicy", D = sp ? pick([[-3, -1, 0, 2, 4], [-4, -2, 1, 2, 3], [-2, -1, 1, 3, 4]]) : pick([[-2, 0, 1, 3], [-3, -1, 2, 4], [-4, 0, 2, 3]]), R = sp ? pick([[-2, 1, 3], [-1, 2, 4], [-3, 0, 2]]) : pick([[1, 4], [-2, 3], [0, 2]]), k = sp ? D[3] : null, fk = sp ? R[0] : null, ans = D.map((x, i) => [x, sp ? (x === k ? fk : R[1 + i % 2]) : R[i % 2]]);
  return PLOTQ({ cat:"io-make", key:"mp", q:`Make a function with ${sp ? "5" : "4"} points. Its domain is ${setW(D)} and its range is ${setW(R)}.${sp ? ` Also, ${EQ0(`${FX(k)} = ${nv(fk)}`)}.` : ""}`, why:() => `Each number in the domain is used once, going across. Each number in the range is used at least once, going up.${sp ? ` ${EQ0(`${FX(k)} = ${nv(fk)}`)} means the point ${PTH([k, fk])}.` : ""} One way: ${ptsH(ans)}.` }, PLQ([-5, 5, -4, 5]), D.length, ps => {
    const X = ps.map(p => p[0]), Y = ps.map(p => p[1]), dup = X.find((x, i) => X.indexOf(x) !== i); if(D.every(x => Y.includes(x)) && R.every(y => X.includes(y)) && !D.every(x => X.includes(x))) return "Those are the other way round. The domain goes across, and the range goes up."; if(dup != null) return `${NW(`${X_} = ${nv(dup)}`)} has two points, so it isn’t a function.`;
    const mX = D.find(x => !X.includes(x)); if(mX != null) return `${nv(mX)} is in the domain, so it needs a point.`; const xY = Y.find(y => !R.includes(y)); if(xY != null) return `A point has a height of ${nv(xY)}, but ${nv(xY)} is not in the range.`; const mY = R.find(y => !Y.includes(y)); if(mY != null) return `${nv(mY)} is in the range, so at least one point has to be that high.`; return k != null && !ps.some(p => p[0] === k && p[1] === fk) ? `The domain and the range are right. Now check ${EQ0(`${FX(k)} = ${nv(fk)}`)}.` : true; }, ans);
}
/* ---------- the vertical line test ---------- */
const VLB = { sweet:["circ", "side", "par", "line", "circ", "side"], mild:["sidv", "vee", "ess", "flat", "cub", "sidv"], medium:["step", "stepB", "dotN", "dotF", "stepB"], spicy:["ess", "top", "stepB", "up", "root", "sidv"] };
const intW = w => [Math.floor(w[0]), Math.ceil(w[1]), Math.floor(w[2]), Math.ceil(w[3])];
const VNM = { circ:"a circle", side:"a parabola on its side", par:"a parabola", line:"a line", sidv:"a V on its side", vee:"a V", ess:"a curve that turns back", flat:"a level line", cub:"a curve that goes up, down and up", step:"a set of steps", stepB:"a set of steps", dotN:"a set of points", dotF:"a set of points", top:"the top half of a circle", up:"an upright line", root:"half a parabola on its side" };
function ioVl(level){
  const id = pick(VLB[level]), g = IO.gOf(id), win = intW(g.win), bad = g.fn ? null : g.bad, lay = [{ pcs:g.pcs || [] }].concat(g.dots ? [{ dots:g.dots }] : []), Y = bad == null ? [] : g.ys(bad), step = id === "step" || id === "stepB";
  return vlineQ({ cat:"io-vl", key:"vl" + (g.fn ? 1 : 0), q:`This graph is ${VNM[id]}. Is ${Y_} a function of ${X_}? Slide the line across to test it.`, why:() => bad == null ? `No vertical line meets it more than once${step ? `. An open circle is not on the graph, so at ${NW(`${X_} = ${nv(g.edge)}`)} there is only one point` : ""}. Each ${X_} has at most one ${Y_}.${id === "flat" ? " It doesn’t matter that every output is the same." : ""}` : Y === "all" ? `Every point on it has ${NW(`${X_} = ${nv(bad)}`)}, so that one input has too many outputs to count.` : `At ${NW(`${X_} = ${nv(bad)}`)} the line meets it ${Y.length === 2 ? "twice" : "three times"}: at ${ptsH(Y.map(y => [bad, y]))}. One input has more than one output.` }, PLQ(win), lay, g.ys, bad);
}
/* ---------- f(3) from a rule ---------- */
const PUT = {
  sweet:[["2x + 1", [3, 4, 5]], ["3x − 2", [2, 4, 5]], ["10 − x", [3, 4, 6]], ["x²", [3, 4, 5]], ["4x", [3, 5, 6]], ["x² + 1", [2, 3, 4]]],
  mild:[["2x + 1", [-2, -3, -4]], ["3x − 2", [-1, -2]], ["10 − x", [-2, -3]], ["x² − 3", [-2, -4]], ["5 − 2x", [-2, -3]], ["x² + 1", [-3, -2]]],
  medium:[["10 − x²", [-2, -3]], ["x² + 2x", [-2, -4, -3]], ["12/x", [-2, -4, -3]], ["√(x + 4)", [5, 12, 0]], ["|x − 3|", [1, -2]], ["2^x", [-1, -2, 5]]],
  spicy:[["x² − 3x", [-2, -1, -4]], ["2x² − 5", [-3, -2]], ["(x − 1)² + 2", [-2, -3]], ["√(25 − x²)", [-3, 4, -4]], ["6/(x + 1)", [-3, -4, -2]], ["8 − 2^x", [3, 4, -1]], ["|2x + 1|", [-3, -4]]]
};
function ioPut(level){
  const [s, ds] = pick(PUT[level]), d = pick(ds), r = R_(s), v = r.f(d), neg = d < 0, c = pick([1, 2, 3].filter(x => x !== d && isWh(r.f(x)) && isWh(r.f(x) * 2)).concat(s === "√(x + 4)" ? [] : [])) , sq = /²/.test(s), sl = [];
  if(neg){ sl.push([r.f(-d), `That is ${FX(-d)}. The ${inW} is ${nv(d)}.`]); if(sq){ const w = RU(s.replace(/x²/g, "(0 − x²)")).f(d); sl.push([w, `${EQ0(`(${nv(d)})<sup>2</sup>`)} is ${EQ0(`(${nv(d)}) × (${nv(d)}) = ${nv(d * d)}`)}, not ${nv(-d * d)}.`]); } }
  if(/^\d x|^\dx/.test(s) && d > 0){ const w = RU(s.replace(/^(\d)x/, (m, a) => a + d)).f(0); sl.push([w, `${EQ0(`${s[0]}${X_}`)} means ${s[0]} <b>times</b> ${X_}: ${EQ0(`${s[0]} × ${d}`)}.`]); }
  if(s === "x²" || s === "x² + 1") sl.push([RU(s.replace("x²", "2x")).f(d), `Squared means times itself: ${EQ0(`${nb(d)} × ${nb(d)}`)}.`]); if(s === "2^x") sl.push([2 * d, `${nv(d)} is the index: 2 to the power of ${nv(d)}, not 2 times ${nv(d)}.`], [-Math.pow(2, d), "A negative index doesn’t make the answer negative."]); if(s === "2x² − 5") sl.push([4 * d * d - 5, "Square first, then multiply by 2."]); if(/^\|/.test(s)) sl.push([-v, "The absolute value is never negative."]); if(s === "√(25 − x²)") sl.push([5 - Math.abs(d), "Take away under the root first, then find the square root."], [25 - d * d, "Now find the square root."]); if(s === "12/x") sl.push([-v, "Positive divided by negative is negative."], [12 * d, "The rule divides."]);
  sl.push([-v, "Check the sign."]);
  const mdl = neg && isWh(r.f(c)) ? IOQ({ tab:3, kind:"rule", own:true, s, c, d }, { start:"mean", stop:"sub", only:["mean", "sub"], only2:["mean", "sub", "neg"], view:VIO.f }) : IOQ({ tab:3, kind:"rule", own:true, s, c:d, d:-1 }, { start:"mean", stop:"mean", only:["mean"], only2:["mean", "sub", "graph"], view:VIO.f }); if(!isWh(v * 4) || !isWh(d)) mdl.mq = null;
  return NUMQ(Object.assign(mdl, { cat:"io-put", key:"pt" + s, q:`${ruleF(s)}. What is ${FX(d)}?`, why:() => `Put ${nv(d)} in place of ${X_}${neg ? ", with brackets round it" : ""}: ${subV(s, d)}.` }), [F(v, { neg:v < 0, frac:!isWh(v), slips:slipL(v, sl) })], `${FX(d)} = @0@`);
}
/* ---------- from a table ---------- */
function ioTab(level){
  if(level === "sweet"){ const i = rnd(0, IO.T3.length - 1), b = IO.T3[i], xs = b.ys.map((_, k) => b.x0 + k), f = x => b.ys[xs.indexOf(x)]; return NUMQ(IOQ({ tab:3, kind:"table", i }, { cat:"io-tab", key:"t" + i, start:"read", stop:"read", only:["read"], only2:["read", "graph"], view:VIO.f, calc:false, q:`Use the table. What is ${FX(b.rd)}?${tabQ(X_, xs, fofx, b.ys)}`, why:() => `Find ${nv(b.rd)} in the top row, because it goes in. The number under it is ${nv(f(b.rd))}.` }), [F(f(b.rd), { neg:f(b.rd) < 0, slips:slipL(f(b.rd), [[b.wr[0], plainT(b.wr[1])], [b.w2[0], plainT(b.w2[1])]]) })], `${FX(b.rd)} = @0@`); }
  const x0 = pick([-2, -1, 0]), xs = rngI(x0, x0 + 5), ys = shuffle([-3, 1, 4, 6, 7, 10, 2]).slice(0, 6), f = x => ys[xs.indexOf(x)], [a, b] = pick([[1, 2], [0, 3], [1, 3], [0, 2]]), v = f(a) + f(b), t = f(a + b);
  return NUMQ({ cat:"io-tab", key:"ts", calc:false, q:`Use the table. What is ${EQ0(`${FX(a)} + ${FX(b)}`)}?${tabQ(X_, xs, fofx, ys)}`, why:() => `Find each output first: ${EQ0(`${FX(a)} = ${nv(f(a))}`)} and ${EQ0(`${FX(b)} = ${nv(f(b))}`)}. Then add: ${EQ0(`${nv(f(a))} + ${nb(f(b))} = ${nv(v)}`)}.` }, [F(v, { neg:v < 0, slips:slipL(v, [t == null ? null : [t, `That is ${FX(a + b)}. Find the two outputs first, then add them.`], [a + b, "That adds the inputs. Find their outputs first."], [f(a), `That is only ${FX(a)}.`], [f(b), `That is only ${FX(b)}.`]].filter(Boolean)) })], "@0@");
}
/* ---------- from a graph ---------- */
const ZR = [[[-5, 1], [-3, 5], [0, 2], [2, -2], [5, 1]], [[-4, -2], [-1, 4], [1, 4], [4, -2]], [[-5, 3], [-2, -3], [1, 3], [4, 0]], [[-4, 0], [-2, 4], [2, -4], [5, 2]], [[-5, -1], [-2, 2], [0, -2], [3, 4], [5, 2]], [[-4, 5], [-1, -1], [2, 2], [4, -2]]];
function ioRead(level){
  const z = pick(ZR), f = zigFn(z), xs = rngI(z[0][0], z[z.length - 1][0]), win = [-6, 6, -5, 6], pic = gridF(PLQ(win), [{ pcs:zigPc(z) }, lbQ(z[z.length - 1][0] > 4 ? 3.2 : 4.3, 5.2, `${TI("y")} = ${fxT()}`, FCOL.f)]), V = {}; xs.forEach(x => (V[f(x)] = V[f(x)] || []).push(x));
  const rd1 = (a, o) => F(f(a), Object.assign({ neg:true, w:"co", slips:slipL(f(a), [(V[a] || []).length ? [V[a][0], `There the <b>height</b> is ${nv(a)}. Here ${nv(a)} goes in: start on the ${X_}-axis.`] : null, [-f(a), "Check which side of the axis it is on."]].filter(Boolean)) }, o || {})), w1 = a => `Go across to ${nv(a)}, then ${f(a) < 0 ? "down" : "up"} to the graph: ${EQ0(`${FX(a)} = ${nv(f(a))}`)}.`;
  if(level === "sweet"){ const a = pick(xs.filter(x => x > 0 && f(x) > 0 && f(x) !== x)) || 1; return NUMQ({ cat:"io-read", key:"r1", pic, calc:false, q:`This is the graph of ${YF(fofx)}. What is ${FX(a)}?`, why:() => w1(a) }, [rd1(a)], `${FX(a)} = @0@`); }
  if(level === "mild"){ const [a, b] = shuffle(xs.filter(x => f(x) !== x && x)).slice(0, 2); return NUMQ({ cat:"io-read", key:"r2", pic, calc:false, q:`This is the graph of ${YF(fofx)}. Find two outputs.`, why:() => `${w1(a)} ${w1(b)}` }, [rd1(a), rd1(b)], `${FX(a)} = @0@|${FX(b)} = @1@`); }
  /* a height the graph reaches exactly twice, both times at whole numbers */
  const cross = k => { let n = 0; for(let i = 1; i < z.length; i++){ const [p, q] = [z[i - 1], z[i]]; if(p[1] === k && q[1] === k) return 99; if((p[1] - k) * (q[1] - k) < 0) n++; } return n + z.filter(p => p[1] === k).length; }, ks = Object.keys(V).map(Number).filter(k => V[k].length === 2 && cross(k) === 2 && !V[k].includes(k)); if(!ks.length) return null; const k = pick(ks), S = V[k];
  return NUMQ({ cat:"io-read", key:"r3", pic, calc:false, unord:true, q:`This is the graph of ${YF(fofx)}. For which two inputs is ${EQ0(`${fofx} = ${nv(k)}`)}?`, why:() => `Now you know what came <b>out</b>. Go along at a height of ${nv(k)}: it meets the graph at ${NW(`${X_} = ${nv(S[0])}`)} and ${NW(`${X_} = ${nv(S[1])}`)}.` }, S.map((x, i) => F(x, { neg:true, w:"co", slips:slipL(x, [isFinite(f(k)) ? [f(k), `That is ${FX(k)}. Here ${nv(k)} is the height.`] : null].filter(Boolean)) })), `${X_} = @0@ and ${X_} = @1@`);
}
/* ---------- work backwards ---------- */
const BCK = { sweet:[["2x + 1", 9, [4]], ["x + 5", 12, [7]], ["3x", 15, [5]]], mild:[["2x + 1", 9, [4]], ["3x − 2", 10, [4]], ["10 − 2x", 4, [3]], ["4x − 3", 17, [5]], ["5 − 2x", 1, [2]], ["2x + 7", 1, [-3]]], medium:[["x² − 3", 6, [-3, 3]], ["x² + 1", 17, [-4, 4]], ["10 − x²", 1, [-3, 3]], ["x² − 5", 20, [-5, 5]], ["2x²", 18, [-3, 3]]], spicy:[["√(x − 2)", 4, [18]], ["2^x", 32, [5]], ["12/x + 1", -2, [-4]], ["|x − 1|", 4, [-3, 5]], ["(x − 2)²", 9, [-1, 5]], ["√(x + 1)", 5, [24]]] };
const BKW = { "2x + 1":"take away 1, then halve", "x + 5":"take away 5", "3x":"divide by 3", "3x − 2":"add 2, then divide by 3", "10 − 2x":"2x has to be 6", "4x − 3":"add 3, then divide by 4", "5 − 2x":"2x has to be 4", "2x + 7":"take away 7, then halve", "x² − 3":"x² has to be 9", "x² + 1":"x² has to be 16", "10 − x²":"x² has to be 9", "x² − 5":"x² has to be 25", "2x²":"x² has to be 9", "√(x − 2)":"x − 2 has to be 16", "2^x":"2 to what power is 32?", "12/x + 1":"12 ÷ x has to be −3", "|x − 1|":"x − 1 is 4 or −4", "(x − 2)²":"x − 2 is 3 or −3", "√(x + 1)":"x + 1 has to be 25" };
function ioBack(level){
  const [s, k, S] = pick(BCK[level]), f = RU(s).f, two = S.length === 2, sl = [[f(k), `That is ${FX(k)}. Here ${nv(k)} is what came <b>out</b>.`]], w = `Undo it: ${itx(BKW[s])}`.replace(/([^?])$/, "$1.");
  return NUMQ({ cat:"io-back", key:"bk" + s, unord:two, q:`${ruleF(s)}. ${two ? "Find both values of" : "What is"} ${X_} ${two ? "for which" : "if"} ${EQ0(`${fofx} = ${nv(k)}`)}${two ? "." : "?"}`, why:() => `${w} Check: ${S.map(x => subV(s, x)).join(" and ")}.${two ? " Two inputs can share an output." : ""}` }, S.map(x => F(x, { neg:true, w:two ? "co" : "", slips:slipL(x, sl.concat(two ? S.filter(y => y !== x).map(y => [y, "That one works. Find the other one as well."]) : [])) })), two ? `${X_} = @0@ or ${X_} = @1@` : `${X_} = @0@`);
}
/* ---------- the domain and the range of a graph ---------- */
const PCS = {
  sweet:[{ z:[[-4, 1], [-1, 4], [2, -2], [5, 1]], ea:"c", eb:"c" }, { z:[[-3, -1], [0, 5], [4, 1]], ea:"c", eb:"c" }, { s:"2x − 1", a:-1, b:3, ea:"c", eb:"c" }, { z:[[-5, 0], [-2, 3], [1, 3], [3, -1]], ea:"c", eb:"c" }],
  mild:[{ s:"2x − 1", a:-1, b:3, ea:"c", eb:"o" }, { s:"4 − x", a:-1, b:5, ea:"o", eb:"c" }, { z:[[-4, -3], [-1, 3], [3, -1]], ea:"o", eb:"c" }, { z:[[-3, 4], [1, 0], [4, 3]], ea:"c", eb:"o" }],
  medium:[{ s:"x² − 4", a:-2, b:3, ea:"c", eb:"c", tp:[0] }, { s:"5 − x²", a:-1, b:3, ea:"c", eb:"o", tp:[0] }, { s:"|x| − 2", a:-4, b:3, ea:"c", eb:"o", tp:[0] }, { s:"x² − 4", a:-3, b:1, ea:"o", eb:"c", tp:[0] }, { z:[[-4, 1], [-1, 5], [2, -2], [5, 3]], ea:"o", eb:"c" }],
  spicy:[{ s:"x² − 4", a:-1, b:null, ea:"o", D:[-1, null, 0], R:[-4, null, 1], tp:[0] }, { s:"5 − x²", a:null, b:2, eb:"c", D:[null, 2, 0, 1], R:[null, 5, 0, 1], tp:[0] }, { s:"√x", a:0, b:null, ea:"c", D:[0, null, 1], R:[0, null, 1] }, { s:"3 − x", a:-2, b:null, ea:"c", D:[-2, null, 1], R:[null, 5, 0, 1] }, { s:"|x| − 2", a:null, b:3, eb:"o", D:[null, 3], R:[-2, null, 1], tp:[0] }]
};
/* a piece of a graph, ready: its pieces, its domain and range, a window with room along the edges */
function pieceQ(b){
  const inf = b.D, pcs = b.z ? zigPc(b.z, b.ea, b.eb) : [FP(b.s, b.a == null ? -60 : b.a, b.b == null ? 60 : b.b, b.ea || null, b.eb || null)], iv = z => IV(z[0] == null ? -INFQ : z[0], z[1] == null ? INFQ : z[1], z[2], z[3]), dr = inf ? { D:iv(b.D), R:iv(b.R) } : IO.pieceDR(b.z ? { zig:b.z, ea:b.ea, eb:b.eb } : b), f = b.z ? zigFn(b.z) : RU(b.s).f, P = b.z ? b.z.slice() : [b.a, b.b].concat(b.tp || []).filter(x => x != null).map(x => [x, f(x)]), ends = b.z ? [b.z[0], b.z[b.z.length - 1]] : [b.a, b.b].map(x => x == null ? null : [x, r6(f(x))]);
  if(inf) P.push([3, clamp(f(3), -5, 5)], [-3, 0]); return { b, pcs, D:dr.D, R:dr.R, f, ends, win:winF(P, { pad:1, min:[10, 10] }) };
}
function ioSet(level, way){
  const b = pick(PCS[level]), z = pieceQ(b), S = way === "x" ? z.D : z.R, O = way === "x" ? z.R : z.D, a = setState(S), o2 = setState(O), nm = way === "x" ? "domain" : "range", PQ = setQ({ cat:way === "x" ? "io-dom" : "io-ran", key:(way === "x" ? "d" : "r") + (b.s || "z"), q:`Set the <b>${nm}</b> of this function: ${way === "x" ? "how far <b>across</b> does the graph go" : "how <b>low</b> and how <b>high</b> does the graph go"}?`,
    why:() => `The ${nm} is ${ivH(S, way)}. ${S.lo === -INFQ || S.hi === INFQ ? "The arrow shows that the graph goes on for ever. " : ""}${way === "x" ? "A filled circle is included, and an open circle is not." : z.b.tp && !z.b.D && [z.R.lo, z.R.hi].some(v => !z.ends.some(e => e && near0(e[1], v))) || b.z ? "Look at the whole graph, not only at its two ends." : "Look at the heights: how low, and how high?"}`,
    also:s => { const e = z.ends; if(way === "y" && e[0] && e[1]){ const [p, q] = [e[0][1], e[1][1]].sort((x, y) => x - y); if((p !== S.lo || q !== S.hi) && near0(s.lo, p) && near0(s.hi, q)) return "Those are the heights of its two ends. In between, does the graph go lower or higher?"; } return o2.a !== "g" && o2.b !== "g" && near0(s.lo, O.lo) && near0(s.hi, O.hi) && !(near0(S.lo, O.lo) && near0(S.hi, O.hi)) ? `That is the ${way === "x" ? "range: how low and how high" : "domain: how far across"}.` : ""; } }, PLQ(z.win), [{ pcs:z.pcs }], way, a);
  return PQ;
}
const ioDom = level => ioSet(level, "x"), ioRan = level => ioSet(level, "y");
/* ---------- the domain and the range from a rule ---------- */
function ioRule(level){
  const k = level === "spicy" ? "gap" : "whole", L = IO.B4[k], i = rnd(0, L.length - 1), b = L[i], op = (S, x, W) => rowPick(x === "x" ? "Its domain" : "Its range", [[ivH(S, x)]].concat(W.map(([v, w]) => [v === "see" ? ivH(x === "x" ? IV(-5, 5, 1, 1) : IV(-6, 6, 1, 1), x) : ivH(v, x), v === "see" ? "That is only the part a small grid shows. The graph goes on for ever." : w])));
  return FORMQ(IOQ({ tab:4, kind:k, i }, { cat:"io-rule", key:"ru" + i + k, start:"try", stop:"try", only:["try"], only2:["try", "dom", "ran", "ex"], view:VIO.sh, q:`${ruleY(b.s)}. What can go in, and what can come out?`, why:() => `Domain: ${ivH(b.D, "x")}. ${b.why || "Every number can go in."} Range: ${ivH(b.R, "y")}.` }), [op(b.D, "x", b.dw), op(b.R, "y", b.rw)]);
}
/* ---------- a story decides what is allowed ---------- */
function ioReal(level){
  const id = pick(level === "sweet" ? ["tick", "ball", "batt", "hire"] : ["tick", "fence", "ball", "batt", "hire"]), b = IO.B5[id], mq = { tab:5, kind:id }, st = level === "sweet" ? "mn" : level === "mild" ? "dm" : level === "medium" ? "rng" : "out", T = toolSteps("io", mq), rl = b.ru ? ` ${EQ0(`${fxH(b.f, LV(b.x))} = ${exH(b.ru.a, { x:b.x })}`)}, where` : "", nt = b.note.replace(/^(<i[^>]*>.*?<\/i>)/, "$1"), S = T.get(st), prev = { mn:[], dm:["mn"], rng:["graph"], out:["graph"] }[st];
  const dom = st === "rng" || st === "out" ? ` The domain is ${ivH(b.D, b.x)}.` : "", q0 = st === "mn" ? `What does ${fv(b.f, b.at, nv(b.F(b.at)))} mean?` : S.ask.q;
  return fromAsk(IOQ(mq, { cat:"io-real", key:"rl" + id + st, start:prev[0] || "mn", stop:prev[0] || "mn", only:prev.length ? prev : ["mn"], only2:["mn", "dm", "graph", "rng"].concat(st === "out" ? ["out"] : []), view:VIO.real, two:false, q:`${b.say}${rl} ${rl ? nt : ` ${nt}`}${dom} ${q0}` }), S);
}
/* ---------- the missing number, or the whole rule ---------- */
function ioUnk(level){
  if(Math.random() < .5){ const m = pick([2, 3, -2, 4, 5, -3]), c = pick([-4, -1, 3, 5, 7]), a = pick([2, 3, 4]); return RULEQ({ cat:"io-unk", key:"uk2", lab:"", q:`${F_} is linear: its graph is a straight line. ${EQ0(`${FX(0)} = ${nv(c)}`)} and ${EQ0(`${FX(a)} = ${nv(m * a + c)}`)}. What is the rule? Type ${NW(`${fofx} = …`)} or ${NW(`${Y_} = …`)}`, keys:["−", "½", "(", ")"], why:() => `${EQ0(`${FX(0)} = ${nv(c)}`)}, so it starts at ${nv(c)}. In ${a} steps it changes by ${nv(m * a)}, so each step is ${EQ0(`${nv(m * a)} ÷ ${a} = ${nv(m)}`)}: ${EQ0(`${fofx} = ${exH(RU(`${m}x ${c < 0 ? "−" : "+"} ${Math.abs(c)}`.replace("-", "−")).a)}`)}.` }, `${m < 0 ? "−" + -m : m}x ${c < 0 ? "−" : "+"} ${Math.abs(c)}`, [[`${m * a < 0 ? "−" + -m * a : m * a}x ${c < 0 ? "−" : "+"} ${Math.abs(c)}`, `${nv(m * a)} is the change over ${a} steps. How much is one step?`], [`${m < 0 ? -m : "−" + m}x ${c < 0 ? "−" : "+"} ${Math.abs(c)}`, "Does it go up or down?"]]); }
  const [q, a, k, v] = Math.random() < .5 ? ["a", pick([2, 3, 4, -2]), pick([2, 3, 5]), pick([1, 3, -4])] : ["k", pick([-6, -2, 5, 8]), pick([-3, 2, 4]), 0];
  if(q === "a"){ const y = a * k + v; return NUMQ({ cat:"io-unk", key:"uka", q:`${EQ0(`${fofx} = ${LV("a")}${X_} ${v < 0 ? MINUS : "+"} ${Math.abs(v)}`)} and ${EQ0(`${FX(k)} = ${nv(y)}`)}. What is ${LV("a")}?`, why:() => `Put in ${k}: ${EQ0(`${LV("a")} × ${k} ${v < 0 ? MINUS : "+"} ${Math.abs(v)} = ${nv(y)}`)}. So ${EQ0(`${LV("a")} × ${k} = ${nv(y - v)}`)}, and ${EQ0(`${LV("a")} = ${nv(a)}`)}.` }, [F(a, { neg:a < 0, slips:slipL(a, [[y - v, `That is ${LV("a")} × ${k}. Now divide by ${k}.`], [(y + v) / k, `Undo the ${v < 0 ? MINUS : "+"} ${Math.abs(v)} the other way.`], [y, "That is the output."]]) })], `${LV("a")} = @0@`); }
  const y = k * k + a; return NUMQ({ cat:"io-unk", key:"ukk", q:`${EQ0(`${fofx} = ${X_}<sup>2</sup> + ${LV("k")}`)} and ${EQ0(`${FX(k)} = ${nv(y)}`)}. What is ${LV("k")}?`, why:() => `Put in ${nv(k)}: ${EQ0(`${nb(k)}<sup>2</sup> + ${LV("k")} = ${nv(y)}`)}, so ${EQ0(`${k * k} + ${LV("k")} = ${nv(y)}`)}, and ${EQ0(`${LV("k")} = ${nv(a)}`)}.` }, [F(a, { neg:a < 0, slips:slipL(a, [[y + k * k, k < 0 ? `${EQ0(`${nb(k)}<sup>2</sup>`)} is ${k * k}, not ${nv(-k * k)}.` : `Take ${k * k} away from ${nv(y)}.`], [y - 2 * k, `Squared means times itself: ${EQ0(`${nb(k)}<sup>2</sup> = ${k * k}`)}.`], [y, "That is the output."]]) })], `${LV("k")} = @0@`);
}
/* ---------- spot the mistake ---------- */
const IOM = {
  mild:[
    [() => `${ruleF("2x + 1")}. ${SAYS("Kai", `${FX(3)} means ${F_} times 3.`)}`, ["No: 3 goes in, and 7 comes out", ["Yes: brackets mean times", `Here ${F_} is the name of the function, not a number.`], ["No: 3 comes out", "The number in the brackets goes <b>in</b>."]], () => `${F_} is a name. ${FX(3)} is the output when 3 goes in: ${EQ0("2 × 3 + 1 = 7")}.`],
    [() => `${EQ0(`{${[[1, 2], [3, 2], [5, 4]].map(PTH).join(", ")}}`)} ${SAYS("Mia", "It isn’t a function, because 2 is used twice.")}`, ["It is a function: 1 and 3 can share an output", ["Mia is right: each output can be used once", "Outputs can be used again. Look at the inputs: 1, 3 and 5."], ["It isn’t a function, but for another reason", "Each input has exactly one output. It is a function."]], () => "1, 3 and 5 each have exactly one output. Two inputs can share an output."],
    [() => `${ruleF("x² + 1")}. ${SAYS("Leo", `${FX(-3)} is ${MINUS}8.`)}`, [`No: ${EQ0(`(${MINUS}3)<sup>2</sup> = 9`)}, so it is 10`, [`Yes: ${EQ0(`${MINUS}9 + 1 = ${MINUS}8`)}`, `${EQ0(`(${MINUS}3) × (${MINUS}3)`)} is positive.`], ["No: it is 7", `${EQ0(`(${MINUS}3)<sup>2</sup>`)} is 9, not 6.`]], () => `Put brackets round the negative number: ${subV("x² + 1", -3)}.`],
    [() => `This graph is ${YF("3")}. ${SAYS("Zara", "It isn’t a function: every input gives the same answer.")}`, ["It is a function: each input has one output, 3", ["Zara is right: a function has different outputs", "Nothing says that the outputs have to be different."], ["It isn’t a function: a level line meets it everywhere", "The test uses a <b>vertical</b> line. That meets it once."]], () => "Put in any number and exactly one number comes out. It just happens to be 3 every time."]
  ],
  medium:[
    [() => `${SAYS("Ava", `${EQ0(`${FX(2)} + ${FX(3)} = ${FX(5)}`)}, whatever ${F_} is.`)} Test it with ${ruleF("x²")}.`, [`No: ${EQ0("4 + 9 = 13")}, but ${EQ0(`${FX(5)} = 25`)}`, ["Yes: add the inputs", `Work them out: ${EQ0(`${FX(2)} = 4`)}, ${EQ0(`${FX(3)} = 9`)} and ${EQ0(`${FX(5)} = 25`)}.`], [`No: ${EQ0("4 + 9 = 13")}, but ${EQ0(`${FX(5)} = 10`)}`, `${EQ0("5<sup>2</sup> = 25")}. Squared means times itself.`]], () => "Find each output first, then add. Adding the inputs is a different question."],
    [() => `A graph goes from ${PTH([-2, 1])} down to ${PTH([0, -3])} and up to ${PTH([3, 5])}. ${SAYS("Ravi", `The range is ${EQ0(`1 ≤ ${Y_} ≤ 5`)}.`)}`, [`No: it goes down to ${MINUS}3, so it is ${EQ0(`${MINUS}3 ≤ ${Y_} ≤ 5`)}`, ["Yes: those are the heights of its two ends", "In between, the graph goes lower than both ends."], [`No: it is ${EQ0(`${MINUS}2 ≤ ${Y_} ≤ 3`)}`, "Those are how far across it goes: the domain."]], () => "The range is every height the graph has, not only the heights of its ends."],
    [() => `On a screen, ${ruleY("x² − 4")} is drawn from ${NW(`${X_} = ${MINUS}5`)} to ${NW(`${X_} = 5`)}. ${SAYS("Hana", `The domain is ${EQ0(`${MINUS}5 ≤ ${X_} ≤ 5`)}.`)}`, [`No: any number can go in, so it is all real ${X_}`, ["Yes: that is where the graph is", "That is only the part the screen shows. Try 10: 100 − 4 = 96."], [`No: it is ${EQ0(`${X_} ≥ ${MINUS}4`)}`, `${MINUS}4 is as <b>low</b> as it goes. That is about the range.`]], () => "The screen stops, but the graph doesn’t. You can put in 10, or −100."],
    [() => `The line ${EQ0(`${X_} = 0`)} doesn’t meet the graph of ${YF(exH(RU("6/x").a))} at all. ${SAYS("Tom", "So it isn’t a function.")}`, ["It is a function: 0 is just not one of its inputs", ["Tom is right: every line has to meet it", "A vertical line can meet it once or not at all. Never twice."], ["It isn’t a function: 6 ÷ 0 is 0", "You can’t divide by 0. So 0 is not in the domain."]], () => "You can’t divide by 0, so 0 is not in the domain. Every number that can go in has exactly one output."]
  ],
  spicy:[
    [() => `${ruleY("√x")}. ${SAYS("Isla", `9 has two square roots, 3 and ${MINUS}3, so this isn’t a function.`)}`, ["It is a function: √ means only the root that isn’t negative", ["Isla is right: 9 gives two answers", "9 does have two square roots. But the sign √ means one of them: √9 = 3."], ["It isn’t a function: you can’t put in negative numbers", "Then they are just not in the domain."]], () => `√9 is 3. If you want both, you write ±√9. So each input has exactly one output.`],
    [() => `${ruleF("2x + 1")}. ${SAYS("Noah", `${FX(`${X_} + 1`)} is ${EQ0(`2${X_} + 2`)}.`)}`, [`No: it is ${EQ0(`2(${X_} + 1) + 1 = 2${X_} + 3`)}`, ["Yes: add 1 to the end", `That adds 1 to the <b>output</b>. Here the 1 goes in with ${X_}.`], [`No: it is ${EQ0(`3${X_} + 1`)}`, `All of ${X_} + 1 is multiplied by 2.`]], () => `Put all of ${X_} + 1 in place of ${X_}. Check with ${NW(`${X_} = 1`)}: ${EQ0(`${FX(2)} = 5`)}, and ${EQ0("2 × 1 + 3 = 5")}.`],
    [() => `A garden is ${LV("w")} m wide, and its area is ${EQ0(`${fxH("A", LV("w"))} = ${LV("w")}(10 ${MINUS} ${LV("w")})`)}. ${SAYS("Priya", `${EQ0(`${fxH("A", "12")} = ${MINUS}24`)}, so the rule is wrong.`)}`, ["The rule is fine: 12 is not in the domain", ["Priya is right: an area can’t be negative", "The rule works for every garden you can make. Can this one be 12 m wide?"], [`The rule is fine: the area is 24`, `${EQ0(`12 × (${MINUS}2) = ${MINUS}24`)}. The other side would be ${MINUS}2 m long.`]], () => `The other side is ${EQ0(`10 ${MINUS} ${LV("w")}`)}, so ${LV("w")} has to be between 0 and 10. Outside the domain, the answer means nothing.`]
  ]
};
function ioMis(level){ const [q, L, why] = pick(IOM[level] || IOM.mild), T = q(); return MC({ cat:"io-mis", key:"m" + plainT(T).slice(-40), q:`${T} What would you say?`, opts:[L[0]].concat(L.slice(1).map(z => z[0])), whys:[null].concat(L.slice(1).map(z => z[1])), why }); }
  /* =====================================================================
     THE PAPER (tools/linear-quiz/ws/common.js): Intervals on the Plane and
     Linear Relationships. The quizzes' question makers (above) give the
     numbers, the pictures and the reasons; this part sets them out on
     paper: planes with squares in mm (so that a ruler and a pencil work),
     a box or a line for every step, and an answer key that draws the
     finished figure and gives the reason.
     ===================================================================== */
  const LVI = { sweet:0, mild:1, medium:2, spicy:3 };
  let OPTS = {};
  /* no two questions on a paper the same, and as many different kinds as there are */
  const sigOfIt = it => stripT(it.q).slice(0, 220) + "|" + (it.steps[0].opts ? it.steps[0].opts.map(o => o.h).join("/").slice(0, 120) : "") + "|" + (it.key || "") + "|" + (it.mq ? JSON.stringify(it.mq) : "");
  function freshIt(used, make){
    let last = null;
    for(let t = 0; t < 40; t++){
      let it = null; try{ it = make(); } catch(e){ it = null; }
      if(!it) continue;
      const k = sigOfIt(it);
      if(used.has(k)) continue;
      last = it;
      if(t < 12 && it.key && used.has("k:" + it.key)) continue;
      used.add(k); if(it.key) used.add("k:" + it.key); return it;
    }
    if(last){ used.add(sigOfIt(last)); return last; }
    return null;
  }
  /* the screen's words, for paper */
  const paperText = s => String(s || "").replace(/Click the midpoint of AB: the point/, "Mark the midpoint of AB, M: the point").replace(/: click two points it goes through\./, ".").replace(/ Click one more point on it\./, "").replace(/ Finish the equation\./, " Write the equation.");
  const stripT = s => String(s || "").replace(/<[^>]+>/g, "");
  /* ---------- figures: mm for each unit of the picture, so every square on the paper is the same size ---------- */
  const DK = () => OPTS.density === "roomy" ? 1.18 : OPTS.density === "tight" ? .9 : 1;
  const mmW = (h, k, maxW) => String(h || "").replace(/<svg class="pcPic ([^"]*)" viewBox="([-\d. ]+)"/g, (m, a, vb) => { const v = vb.trim().split(/\s+/).map(Number); let s = k; if(maxW && v[2] * s > maxW) s = maxW / v[2]; return `<svg class="pcPic ${a}" viewBox="${vb}" width="${(v[2] * s).toFixed(1)}mm" height="${(v[3] * s).toFixed(1)}mm"`; });
  /* one of the tool's own pictures */
  /* which sections are ticked: the outcomes at the top of the page follow them */
  const onT = k => { const e = document.getElementById("k" + k), n = document.getElementById("n" + k); return !!(e && e.checked && (!n || +n.value > 0)); };
  const codesOf = (o, map) => { const out = []; Object.keys(map).forEach(k => { if(onT(k)) [].concat(map[k](o)).forEach(c => { if(c && !out.includes(c)) out.push(c); }); }); return out.sort(); };
  const SCN = (it, step, o) => `<span class="scnP">${mmW(ePic(it.eng, it.mq, step || it.start, Object.assign({ W:460, H:300, u:15, pad:4, scn:it.scn }, o || {})), .172 * DK() * ((o || {}).k || 1), (o || {}).maxW)}</span>`;
  /* a plane: mm is the side of one square */
  const PLP = (o, mm, inner) => { const sq = 20, k = (mm || 5) / sq * DK(); return mmW(planeSVG(Object.assign({ sq, fs:11 }, o), inner), k); };
  const SEG = (a, b, c, o) => Object.assign({ pts:[a, b], c:c || PLN.ink, sw:2.6 }, o || {});
  /* the window round some points: both axes are always there, and there is at least 1 to spare */
  function winOf(ps, min, all){ const X = ps.map(p => p[0]).concat(0), Y = ps.map(p => p[1]).concat(0), f = Math.floor, c = Math.ceil; let w = [f(Math.min(...X)) - 1, c(Math.max(...X)) + 1, f(Math.min(...Y)) - 1, c(Math.max(...Y)) + 1]; if(!all && Math.min(...X) >= 0 && Math.min(...Y) >= 0){ w[0] = 0; w[2] = 0; } if(min){ while(w[1] - w[0] < min[0]) w[1]++; while(w[3] - w[2] < min[1]) w[3]++; } return w; }
  const PTL = (p, n, c, dx, dy) => [p[0], p[1], n, c || PLN.ink, dx, dy];
  /* words to circle; the key puts a ring round the right one */
  const CW = (list, ok) => list.map((w, i) => `<span class="cw${ok === i ? " hitC" : ""}">${w}</span>`).join("");
  const CIRC = (list, lab) => `<div class="ptAns ind"><span class="wt">${lab || "Circle one:"}</span>${CW(list)}</div>`;
  /* a gap in a sentence, or its answer in the key */
  const GAP = (w, key, n) => key ? `<b class="gK">${w}</b>` : `<span class="gp ${n || "s"}"></span>`;
  const row = (...L) => `<div class="stp ind">${L.join("")}</div>`;
  /* a label and a place to write: BL("run", key, "4") */
  const BL = (lab, v, key, w, tail) => `<span class="blk">${lab ? `<span class="bl">${lab} =</span>` : ""}${key ? `<b class="gK">${v}</b>` : `<span class="ln sh${w ? " " + w : ""}"></span>`}${tail ? `<span class="wd tl">${tail}</span>` : ""}</span>`;
  const BB = (v, key, w) => key ? `<b class="gK">${v}</b>` : BX(w);
  const SQB = (v, key) => `<span class="sqb">${BB(v, key, "n1")}<span class="sp">2</span></span>`;
  const FRB = (a, b, key) => key ? `<b class="gK">${FR(a, b)}</b>` : `<span class="fr big"><span class="fn">${BX("n1")}</span><span class="fd">${BX("n1")}</span></span>`;
  /* ---------- the card ---------- */
  const HEAD = (q0, n, html) => `<div class="qHead"><span class="qNum ${q0.cls}">${n}</span><div class="qTx">${html}</div></div>`;
  const wls = k => k ? `<div class="say ind">${'<div class="wl"></div>'.repeat(k)}</div>` : "";
  const BX = c => `<span class="bx${c ? " " + c : ""}"></span>`;
  const PRE = w => !w ? "" : /^([A-Za-z]|<span class="chW")/.test(w) ? `<span class="wd">${w}</span>` : `<span class="mpre">${w}</span>`;
  const ALINE = w => `<div class="mrow ind"><span class="wd">${w}</span><span class="ln"></span></div>`;
  const PLINE = (w, tail) => `<div class="mrow ind">${PRE(w)}<span class="ln"></span>${tail ? `<span class="wd tl">${tail}</span>` : ""}</div>`;
  const keyLine = h => `<div class="keyAns ind">${h}</div>`;
  const whyLine = h => `<div class="keyWhy ind">${h}</div>`;
  /* the scaffold for this question: 0 the fullest (Sweet), 3 lines only */
  const lvl = q0 => OPTS.space === "lines" ? 3 : OPTS.space === "full" ? Math.min(1, LVI[q0.level]) : LVI[q0.level];
  /* across the page: several steps, a card with no partner beside it, and everything in large print */
  const isFull = q0 => !!q0.full || !!q0.lone || OPTS.density === "roomy";
  /* a figure is drawn when the card is (its scale follows the spacing), once for each scale */
  const drawn = (q0, k, L) => { const f = q0[k]; if(typeof f !== "function") return f || ""; const c = q0.pics || (q0.pics = {}), id = k + OPTS.density + (f.length ? L : ""); return c[id] != null ? c[id] : (c[id] = f(L)); };
  /* a shuffled bank stays in the order it was measured in: the paper is measured, then drawn */
  const once = (q, k, f) => { const M = q.anMemo || (q.anMemo = {}); return k in M ? M[k] : (M[k] = f()); };
  function card(q0, n, o, key){
    OPTS = o;
    const L = lvl(q0), full = isFull(q0);
    const st = q0.steps ? q0.steps(L, key) : "";
    const answer = st + (key ? (q0.key ? keyLine(q0.key) : "") + (q0.why ? whyLine(NB(q0.why)) : "") : (q0.ans ? once(q0, L + (o.space || ""), () => q0.ans(L)) : st ? "" : PLINE("Answer:")));
    const kFig = key && q0.figKey ? drawn(q0, "figKey", L) : drawn(q0, "fig", L);
    const body = key && q0.bodyKey != null ? q0.bodyKey : (typeof q0.body === "function" ? q0.body(L) : q0.body);
    let inner;
    if(kFig && (q0.side || full)) inner = `<div class="gfig ind"><div class="figC">${kFig}</div><div class="col">${body ? `<div>${body}</div>` : ""}${answer}</div></div>`;
    else inner = (kFig ? `<div class="figRow ind">${kFig}</div>` : "") + (body ? `<div class="ind">${body}</div>` : "") + answer;
    return `<div class="qCard ${q0.cc || ""}"${full ? ' style="grid-column:1 / -1"' : ""}>${HEAD(q0, n, NB(typeof q0.ask === "function" ? q0.ask(L) : q0.ask))}${inner}</div>`;
  }
  /* ---------- a value and a reason for every step ---------- */
  const MCLET = "ABCD";
  const mcHTML = s => `<div class="mcP ind${s.opts.some(o => stripT(o.h).length > 40) ? " one" : ""}">${s.opts.map((o, i) => `<div class="mcPo"><span class="mcL">${MCLET[i]}</span><span class="mcT">${o.h}</span></div>`).join("")}</div>`;
  const bankHTML = (list, head) => `<div class="rBank ind"><span class="rbH">${head || "Choose from:"}</span> ${list.map(t => `<span class="rbI">${t}</span>`).join("")}</div>`;
  const solKey = L => L.map(h => `<div class="solL">${h}</div>`).join("");
  /* a choice: circle the letter; from the level writeAt the answer is written instead */
  function fromMC(it, o){
    o = o || {};
    const s = it.steps[0], i = s.opts.findIndex(x => x.ok);
    const lines = L => (o.fix && L <= 1 ? PLINE("Fix it:") : "") ;
    return { it, full:!!o.full, side:!!o.side, cc:o.cc || "", ask:o.ask || paperText(it.q), fig:o.fig != null ? o.fig : (() => it.mq && !it.after ? SCN(it) : it.pic ? mmW(it.pic, .2 * DK()) : ""), figKey:o.figKey || null,
      ans:o.ans || (L => o.writeAt != null && L >= o.writeAt ? PLINE(o.writeW || "Answer:") + wls(o.writeN || 0) : mcHTML(s) + `<div class="circ ind">Circle the letter.</div>` + lines(L) + (o.why && L >= 1 ? PLINE("Why:") : "")),
      key:o.key ? `<span class="kw">${o.key}</span>` : `<b>${MCLET[i]}</b>&ensp;<span class="kw">${s.opts[i].h}</span>`, why:o.whyKey != null ? o.whyKey : s.why() };
  }
  /* ---------- numbers and equations from the quizzes' items ---------- */
  const fracOf = v => { for(let d = 1; d <= 24; d++) if(isInt(r6(v * d))) return rat(Math.round(v * d), d); return null; };
  const numKey = f => { if(f.frac && !isInt(f.ans)){ const r = fracOf(f.ans); if(r) return ratH(r); } return vs(f.ans); };
  const keyNum = it => { const s = it.steps[0], one = s.fields.length === 1 ? s.fields[0] : null; return NW(s.tpl.replace(/\$ @/g, () => "$@").replace(/@(\d)@/g, (m, i) => numKey(s.fields[+i]) + (s.fields[+i].unit && !one ? " " + s.fields[+i].unit : "")).replace(/\|/g, ", ")) + (one && one.unit ? " " + one.unit : ""); };
  const askNum = (it, w) => { const s = it.steps[0], one = s.fields.length === 1 ? s.fields[0] : null; return `<div class="stp ind ansR">${/=|after|1 in/.test(s.tpl) ? "" : `<span class="wt">Answer:</span>`}<span class="nwf">${s.tpl.replace(/@(\d)@/g, (m, i) => `<span class="ln sh${w ? " " + w : ""}"></span>` + (s.fields[+i].unit && !one ? " " + s.fields[+i].unit : "")).replace(/\|/g, " ")}</span>${one && one.unit ? `<span class="wd tl">${one.unit}</span>` : ""}</div>`; };
  /* a number to find: room to work, then the answer. n: lines at each level */
  function fromNum(it, o){ o = o || {}; return { it, full:!!o.full, side:!!o.side, cc:o.cc || "", ask:o.ask || paperText(it.q), fig:o.fig != null ? o.fig : (() => it.mq && !it.after ? SCN(it) : it.pic ? mmW(it.pic, .2 * DK()) : ""), figKey:o.figKey || null,
    ans:o.ans || (L => wls((o.n == null ? 1 : o.n) + (L >= 3 && !o.n1 ? 1 : 0)) + askNum(it)), key:o.key || keyNum(it), why:o.why != null ? o.why : it.steps[0].why() }; }
  /* an equation to write */
  function fromEqn(it, o){ o = o || {}; return { it, full:!!o.full, side:!!o.side, cc:o.cc || "", ask:o.ask || paperText(it.q), fig:o.fig != null ? o.fig : (() => it.mq && !it.after ? SCN(it) : it.pic ? mmW(it.pic, .2 * DK()) : ""), figKey:o.figKey || null, ans:o.ans || (L => wls(o.n == null ? 0 : o.n) + PLINE("Equation:")), key:o.key || "", why:o.why != null ? o.why : it.steps[0].why() }; }
  /* whichever it is */
  const fromAny = (it, o) => it.steps[0].t === "num" ? fromNum(it, o) : it.steps[0].t === "eqn" ? fromEqn(it, o) : fromMC(it, o);
  /* things to sort: one row each, a word to circle */
  function sortT(rows, labs, key, h1, whyH, L){ return `<table class="tblP sortT ind"><tr><th class="tq">${h1}</th><th>${labs.length > 2 ? "Circle one" : ""}</th>${whyH ? `<th class="tw">${whyH}</th>` : ""}</tr>${rows.map(r => `<tr><td class="tq">${r[0]}</td><td class="tc">${labs.map(([k, w]) => `<span class="cw${key && r[1] === k ? " hitC" : ""}">${w}</span>`).join("")}</td>${whyH ? `<td class="tw">${key ? `<b class="gK">${r[2]}</b>` : ""}</td>` : ""}</tr>`).join("")}</table>`; }
  /* which of a section's kinds comes next at this level (each section keeps count) */
  const nth = (used, k) => { const id = "n:" + k; let c = 0; while(used.has(id + c)) c++; used.add(id + c); return c; };
  const span9 = q => isFull(q) ? 9 : 1;
  const nxt = (used, key, list) => list[nth(used, key) % list.length];
  /* ---------- the frame ---------- */
  function startPage(c){
    const URLP = new URLSearchParams(location.search);
    function fitAll(){
      document.querySelectorAll("#out .qCard").forEach(cardEl => {
        const lim = cardEl.getBoundingClientRect().right - 4;
        cardEl.querySelectorAll(".ptAns, .mrow, .keyAns, .mcP, .stp, .rBank, .solL, .tblP, .valT, .fQ, .fGrid").forEach(el => {
          let g = 0;
          const over = () => el.getBoundingClientRect().right > lim || el.scrollWidth > el.clientWidth + 1;
          while(g++ < 14 && over()) el.style.fontSize = (parseFloat(getComputedStyle(el).fontSize) * .93) + "px";
        });
      });
    }
    const PAGE = WSFrame({
      title:c.title,
      paperTitle:(o, key) => c.paper + (key ? " — ANSWERS" : ""),
      code:c.code,
      levels:c.levels, defaultLevels:["sweet", "mild"], types:c.types,
      readOpts:o => Object.assign(o, { space:document.getElementById("spaceSel").value }),
      beforeBuild:o => { OPTS = o; },
      redraw:["spaceSel"],
      example:c.example,
      after:o => { OPTS = o; fitAll(); },
      yourTurn:c.yourTurn,
      reset:() => { document.getElementById("spaceSel").value = "fade"; }
    });
    const $ = id => document.getElementById(id);
    const setTypes = (ts, all) => c.types.forEach(T => { const on = ts.includes(T.k), few = T.setN || T.n, el = $("n" + T.k), v = parseInt(el.value, 10); $("k" + T.k).checked = on; $("opt" + T.k).classList.toggle("on", on);
      if(on && (!(v > 0) || v === T.n || v === few || v === T.allN)) el.value = all ? T.allN || T.n : few; });   // a chosen topic gives a few of each; the whole range fewer
    /* the sections of one lesson: the buttons above the problem types */
    document.querySelectorAll("[data-set]").forEach(b => b.addEventListener("click", () => { setTypes(b.dataset.set ? b.dataset.set.split(",") : c.types.filter(T => !T.off || T.mix).map(T => T.k), !b.dataset.set); const only = c.types.filter(T => b.dataset.set.split(",").includes(T.k)); if(only.length && only.every(T => T.na && T.na({ levels:c.levels.filter(l => $("lv" + l.k).checked).map(l => l.k) }))){ $("lvspicy").checked = true; } PAGE.refreshNA(); PAGE.generate(true); }));
    /* a link can preset the paper: ?levels=sweet,mild&types=A,B,C&key=1 */
    (() => {
      let ch = false;
      if(URLP.get("levels")){ const ls = URLP.get("levels").split(","); c.levels.forEach(l => { $("lv" + l.k).checked = ls.includes(l.k); }); ch = true; }
      if(URLP.get("types")){ setTypes(URLP.get("types").split(",")); ch = true; }
      if(URLP.get("key") === "1"){ $("keyToggle").checked = true; ch = true; }
      if(ch){ PAGE.refreshNA && PAGE.refreshNA(); PAGE.generate(true); }
    })();
    window.__WS__ = Object.assign(PAGE, { TYPES:c.types, ENG, setOpts:o => { OPTS = Object.assign({}, OPTS, o); } }, c.api || {});
    return PAGE;
  }
  const mk = fn => { let sec = []; return (level, i, n, opts, used) => {
    OPTS = opts; if(i === 0) sec = [];
    const q = fn(level, i, opts, used); if(q){ q.level = q.level || level; sec.push(q); }
    /* a half-width card left on its own goes across the page */
    if(i === n - 1){ const h = sec.filter(x => !x.full); if(h.length % 2) h[h.length - 1].lone = true; }
    return q; }; };
  const LV_ = ex => [
    { k:"sweet",  name:"Sweet",  ex:ex[0], cls:"sweet",  col:"#16a34a" },
    { k:"mild",   name:"Mild",   ex:ex[1], cls:"mild",   col:"#d97706" },
    { k:"medium", name:"Medium", ex:ex[2], cls:"medium", col:"#ea580c" },
    { k:"spicy",  name:"Spicy",  ex:ex[3], cls:"spicy",  col:"#dc2626" }
  ];
  const two = o => o.density === "roomy" ? 1 : 2;
  const at = (L, i, list) => list[i % list.length];
  /* =====================================================================
     THE PAPER, FUNCTIONS (tools/functions-quiz/ws/fcom.js): what Functions,
     Domain and Range and Moving Graphs and Regions share on paper: graphs
     and regions on planes in mm, tables to fill in, an interval with boxes.
     The card, the scaffolds and the answer key are the linear family's
     (tools/linear-quiz/ws/common.js, above).
     ===================================================================== */
  const gK = v => `<b class="gK">${v}</b>`, W_ = t => `<span class="wt">${t}</span>`, tn = v => typeof v === "number" ? nv(v) : v;
  const uniq = (used, f, key) => { for(let t = 0; t < 80; t++){ const z = f(); if(!z) continue; const k = key(z); if(used.has(k)) continue; used.add(k); return z; } return f(); };
  const byLv = (level, L) => L[LVI[level]];
  /* a card of its own: sig says what makes it different from the others */
  const drawnQ = (sig, o) => Object.assign({ it:{ q:sig, steps:[{}] }, sigK:sig }, o);
  /* never the same question twice on a paper: a section stops when it has run out of different ones */
  const onceOnly = (k, make) => { const f = mk(make); return (level, i, n, opts, used) => { for(let t = 0; t < 14; t++){ const q = f(level, i, n, opts, used); if(!q) return q; const s = "1x" + k + (q.sigK || q.it && (q.it.sig || q.it.q) || q.ask); if(used.has(s)) continue; used.add(s); return q; } return null; }; };
  /* a plane: mm is the side of one square; layers as in the quizzes (parts/g1_base.js) */
  const GP = (win, layers, mm, o, inner) => { o = o || {}; const p = Object.assign({ win, sq:20, fs:11 }, o), k = (mm || 5) / p.sq * DK(); return mmW(gridF(p, layers || [], inner), k, o.maxW); };
  /* the first graph, dashed; the new one (the key's) */
  const L0 = pcs => ({ pcs, c:"#475569", sw:2.4, dash:"6 4", go:false, ends:false }), LN = pcs => ({ pcs, c:PLN.green, sw:3, er:4.2 }), LF = pcs => ({ pcs, c:"#0f766e", sw:2.8, er:4.4 });
  /* a table: rows [{ h, v:[…], b: true (every value is for the student) or a list }] */
  const TB = (rows, key, cls) => `<table class="tq valT${cls ? " " + cls : ""}">${rows.map(r => `<tr><th>${r.h}</th>${r.v.map((v, i) => { const b = r.b === true || !!(r.b && r.b[i]); return `<td>${b ? key ? gK(tn(v)) : "" : tn(v)}</td>`; }).join("")}</tr>`).join("")}</table>`;
  const TBi = (rows, key, cls) => `<div class="ind">${TB(rows, key, cls)}</div>`;
  /* a table with a row for each question: heads, then [cell or { a: the answer }] */
  const TQ = (heads, rows, key, cls) => `<table class="tblP ind ${cls || ""}"><tr>${heads.map((h, i) => `<th${i ? "" : ' class="tq"'}>${h}</th>`).join("")}</tr>${rows.map(r => `<tr>${r.map((c, i) => c && c.a != null ? `<td class="an">${key ? gK(c.a) : c.f || ""}</td>` : `<td${i ? "" : ' class="tq"'}>${c}</td>`).join("")}</tr>`).join("")}</table>`;
  /* words to circle, with the right one ringed in the key */
  const RING = (lab, list, ok, key) => `<div class="ptAns ind ring"><span class="wt">${lab}</span><span class="rgC">${CW(list, key ? ok : -1)}</span></div>`;
  /* a line to write on, or its answer in the key */
  const PLK = (lab, v, key, tail) => key ? row(W_(lab), `<b class="gK wdK">${v}</b>`) : PLINE(lab, tail);
  const BLN = (v, key, w) => key ? gK(tn(v)) : `<span class="ln sh${w ? " " + w : ""}"></span>`;
  /* an interval to finish. L 0: only the numbers · 1: the numbers and the signs · 2 and over: a line */
  const SGBX = (s, key) => key ? gK(s) : `<span class="bx sgB"></span>`;
  function IVB(lab, v, V, L, key){
    const inf = [v.lo === -INFQ, v.hi === INFQ], lt = LV(V); if(key || L >= 2 || inf[0] && inf[1]) return key ? row(W_(lab), gK(ivH(v, V))) : PLINE(lab);
    const sg = (c, back) => c ? back ? "≥" : "≤" : back ? "&gt;" : "&lt;", B = `<span class="ln sh xs"></span>`, S = s => L >= 1 ? `<span class="bx sgB"></span>` : `<span class="sgT">${s}</span>`;
    return row(W_(lab), inf[0] ? `${lt}${S(sg(v.hc))}${B}` : inf[1] ? `${lt}${S(sg(v.lc, 1))}${B}` : `${B}${S(sg(v.lc))}${lt}${S(sg(v.hc))}${B}`);
  }
  /* the domain along the x-axis, or the range up the y-axis, for the key */
  const barX = (v, win) => ({ raw:g => { const a = Math.max(v.lo, win[0]), b = Math.min(v.hi, win[1]); return `<path d="M${f1q(g.X(a))} ${f1q(g.Y(0))}H${f1q(g.X(b))}" stroke="${FCOL.in}" stroke-width="7" stroke-opacity=".4"/>`; } });
  const barY = (v, win) => ({ raw:g => { const a = Math.max(v.lo, win[2]), b = Math.min(v.hi, win[3]); return `<path d="M${f1q(g.X(0))} ${f1q(g.Y(a))}V${f1q(g.Y(b))}" stroke="${FCOL.out}" stroke-width="7" stroke-opacity=".4"/>`; } });
  /* lettered parts, two across */
  const PARTS = (list, key, one) => `<div class="fGrid ind${one ? " one" : ""}">${list.map((p, j) => `<div class="fPart"><span class="dL">${"abcdefgh"[j]}</span><span class="fQ">${p[0]}</span>${key ? `<span class="dA">${p[1]}</span>` : `<span class="ln sh${p[2] ? " " + p[2] : ""}"></span>`}</div>`).join("")}</div>`;
  /* someone's claim: choices to circle at Sweet and Mild, lines at Medium and Spicy */
  const MIS = (it, level, o) => { const w = LVI[level] >= 2 && OPTS.space !== "full" || OPTS.space === "lines", s = it.steps[0]; return fromMC(it, Object.assign({ writeAt:2, writeN:1, fig:"", full:s.opts.some(z => stripT(z.h).length > 40), key:w ? s.opts.find(x => x.ok).h : null }, o)); };
  const T_ = (k, col, bg, n, title, desc, ex, head, make, x) => Object.assign({ k, col, bg, n, title, desc, ex:() => ex, head:() => head, cols:two, span:span9, make:onceOnly(k, make), card }, x || {});
  const exStrip = (fig, head, rows) => `<div class="exStrip">${fig}<div class="exBody"><div class="exHead">Worked example — <span style="text-transform:none;letter-spacing:0">${head}</span></div>${rows.map(([a, m, w]) => `<div class="exLine"><span class="k wk">${a}</span><span class="nw">${NW(m)}</span><span class="w">&ensp;${w}</span></div>`).join("")}</div></div>`;
  /* =====================================================================
     FUNCTIONS, DOMAIN AND RANGE — the paper's sections (tools/functions-
     quiz/ws/fdr.js). One input, one output (A, B, C); f(x) from a rule, a
     table and a graph (D, E, F); what goes in and what comes out (G, H, I,
     J); a mistake (K); a game for two (L); fluency (M).
     ===================================================================== */
  const rh = s => exH(RU(s).a), prs = P => EQ0(`{${P.map(PTH).join(", ")}}`).replace("nw eqn", "eqn"), AX = `${X_}\u2011axis`, AY = `${Y_}\u2011axis`, HOUR = n => `${n} hour${n === 1 ? "" : "s"}`;

  /* ---------- A: draw the arrows ---------- */
  function setsFig(A, B, ar, o){
    o = o || {}; const n = Math.max(A.length, B.length), rh_ = 27, H = n * rh_ + 30, W = 268, y = (k, i) => 26 + rh_ / 2 + (n - k) * rh_ / 2 + i * rh_, w = L => clamp(Math.max(...L.map(t => stripT(String(t)).length)) * 7.4 + 24, 44, 96), wa = w(A), wb = w(B), oval = (x, c, b) => `<rect x="${x}" y="22" width="${c}" height="${H - 26}" rx="20" fill="#fff" stroke="${b}" stroke-width="1.7"/>`; let h = oval(6, wa, "#334155") + oval(W - 6 - wb, wb, "#334155");
    h += `<text class="ui" x="${6 + wa / 2}" y="15" text-anchor="middle" font-size="11.5" fill="#334155">${o.la || "In"}</text><text class="ui" x="${W - 6 - wb / 2}" y="15" text-anchor="middle" font-size="11.5" fill="#334155">${o.lb || "Out"}</text>`;
    A.forEach((t, i) => { h += `<text x="${6 + wa / 2 - 5}" y="${y(A.length, i) + 5}" text-anchor="middle" font-size="14.5" fill="#0f172a">${typeof t === "number" ? nv(t) : t}</text><circle cx="${6 + wa - 9}" cy="${y(A.length, i)}" r="2.8" fill="#0f172a"/>`; }); B.forEach((t, j) => { h += `<text x="${W - 6 - wb / 2 + 5}" y="${y(B.length, j) + 5}" text-anchor="middle" font-size="14.5" fill="#0f172a">${typeof t === "number" ? nv(t) : t}</text><circle cx="${W - 6 - wb + 9}" cy="${y(B.length, j)}" r="2.8" fill="#0f172a"/>`; });
    (ar || []).forEach(([i, j, c]) => { const p = [6 + wa - 6, y(A.length, i)], q = [W - 6 - wb + 5, y(B.length, j)], k = c || PLN.green; h += `<path d="M${p[0]} ${p[1]}L${q[0]} ${q[1]}" stroke="${k}" stroke-width="2"/>` + headQ(p, q, k, 9); });
    return mmW(`<svg class="pcPic arrP" viewBox="0 0 ${W} ${H}" role="img" aria-label="Two sets">${h}</svg>`, .235 * DK());
  }
  const AR_RULE = [["2x", [1, 2, 3, 4]], ["x + 3", [0, 1, 2, 4]], ["2x + 1", [0, 1, 2, 3]], ["10 − x", [1, 2, 4, 6]], ["3x", [0, 1, 2, 3]]];
  const AR_PAIR = [[[-2, 4], [-1, 1], [1, 1], [2, 4]], [[0, 0], [1, -1], [1, 1], [4, 2]], [[-1, -2], [0, 1], [1, 4], [2, 1]], [[-3, 2], [-1, 0], [2, 2], [2, -1]], [[-2, 3], [0, 3], [1, 3], [4, 3]], [[1, 5], [2, 3], [3, 1], [3, 5]]];
  const AR_WORD = [
    { q:"“is a factor of”", A:[2, 3, 5], B:[4, 6, 9, 10], f:(a, b) => b % a === 0, fix:"keep one arrow at 2, and one at 3" },
    { q:"“is 3 less than or 3 more than”", A:[1, 4, 7], B:[-2, 1, 4, 7, 10], f:(a, b) => Math.abs(a - b) === 3, fix:"use only “is 3 less than”" },
    { q:"“has the square”", A:[-3, -2, 2, 3], B:[4, 9], f:(a, b) => a * a === b, fix:null },
    { q:"“is the square of”", A:[4, 9], B:[-3, -2, 2, 3], f:(a, b) => a === b * b, fix:"use only the positive square root" },
    { q:"“is more than”", A:[2, 5, 8], B:[1, 4, 6], f:(a, b) => a > b, fix:"for example, “the biggest one it is more than”" }];
  function wArrows(level, i, o, used){
    const li = LVI[level];
    if(li === 0){ const [s, xs] = nxt(used, "A0", AR_RULE), f = RU(s).f, ys = [...new Set(xs.map(x => f(x)).concat(f(xs[3]) + (s === "10 − x" ? 8 : 2)))].sort((a, b) => a - b), ar = xs.map((x, k) => [k, ys.indexOf(f(x))]);
      return drawnQ("arr" + s, { full:true, side:true, ask:`The rule is ${ruleF(s)}. Draw an arrow from each input to its output.`, fig:() => setsFig(xs, ys, []), figKey:() => setsFig(xs, ys, ar), steps:(L, key) => RING("Exactly one arrow starts at each input:", ["Yes", "No"], 0, key) + RING("Is it a function?", ["Yes", "No"], 0, key) + PLK("One output has no arrow. Does that matter?", "no: look at where the arrows start", key), why:`${xs.map(x => NW(`${nv(x)} → ${nv(f(x))}`)).join(", ")}. A function gives each input exactly one output.` }); }
    if(li === 1){ const P = nxt(used, "A1", AR_PAIR), A = [...new Set(P.map(p => p[0]))].sort((a, b) => a - b), B = [...new Set(P.map(p => p[1]))].sort((a, b) => a - b), ar = P.map(p => [A.indexOf(p[0]), B.indexOf(p[1])]), T = A.find(a => P.filter(p => p[0] === a).length > 1), S = B.find(b => P.filter(p => p[1] === b).length > 1);
      return drawnQ("arp" + P.join(";"), { full:true, side:true, ask:`Draw this relation: ${prs(P)}.`, fig:() => setsFig(A, B, [], { la:"x", lb:"y" }), figKey:() => setsFig(A, B, ar, { la:"x", lb:"y" }), steps:(L, key) => RING(`Is ${Y_} a function of ${X_}?`, ["Yes", "No"], T == null ? 0 : 1, key) + PLK("Because:", T == null ? "each input has exactly one output" : `two arrows start at ${nv(T)}`, key) + (S == null ? "" : PLK(`Two inputs share the output ${nv(S)}. Is that allowed?`, "yes: each of them still has one output", key)), why:T == null ? `Every ${X_} is there once.` : `${NW(`${X_} = ${nv(T)}`)} has two values of ${Y_}.` }); }
    if(li === 2){ const [st, n] = nxt(used, "A2", [[[[0, 1], [1, 0]], 1], [[[0, 2], [2, 0]], 2], [[[1, 1], [3, 2]], 1], [[[0, 0], [2, 2]], 2], [[[1, 0], [2, 1]], 1]]), A = [-1, 0, 1, 2], B = [3, 5, 8], dk = "#64748b", free = [0, 1, 2, 3].filter(k => !st.some(a => a[0] === k)), a1 = free.map(k => [k, st[0][1]]), oth = [0, 1, 2].filter(j => !st.some(a => a[1] === j))[0], a2 = [[free[0], st[0][1]], [free[1], st[1][1]], [st[0][0], oth]], g = st.map(a => [a[0], a[1], dk]);
      return drawnQ("arf" + st.join(";"), { full:true, ask:"Finish the arrows in two ways.", steps:(L, key) => `<div class="twoF ind"><div class="gls">${setsFig(A, B, key ? g.concat(a1) : g)}<span class="glN">so that it is a function, and three inputs share an output</span></div><div class="gls">${setsFig(A, B, key ? g.concat(a2) : g)}<span class="glN">so that it is not a function</span></div></div>` + PLK("What makes the second one not a function?", `two arrows start at ${nv(A[st[0][0]])}`, key), why:"There are many right answers. Look at where the arrows start: exactly one at each input makes a function. An input with no arrow spoils it too." }); }
    const z = nxt(used, "A3", AR_WORD), ar = z.A.flatMap((a, k) => z.B.map((b, j) => [k, j]).filter(p => z.f(a, z.B[p[1]]))), T = z.A.filter((a, k) => ar.filter(p => p[0] === k).length !== 1);
    return drawnQ("arw" + z.q, { full:true, side:true, ask:`Draw an arrow from a number on the left to a number on the right whenever the left one ${z.q} the right one.`, fig:() => setsFig(z.A, z.B, [], { la:" ", lb:" " }), figKey:() => setsFig(z.A, z.B, ar, { la:" ", lb:" " }), steps:(L, key) => RING("Is it a function?", ["Yes", "No"], T.length ? 1 : 0, key) + PLK("Because:", T.length ? `${T.map(nv).join(" and ")} ${T.length > 1 ? "have" : "has"} more than one arrow` : "exactly one arrow starts at each number", key) + (z.fix ? PLK("Change the relation to make it a function:", z.fix, key) : PLK("Go backwards, from right to left. Is that a function?", "no: 4 goes to −2 and to 2", key)), why:z.fix ? "There is more than one way to put it right." : "Two inputs can share an output. But when you go backwards, that output becomes an input with two arrows." });
  }

  /* ---------- B: function or not? ---------- */
  const mtab = P => `<table class="tq miniT"><tr><th>${X_}</th>${P.map(p => `<td>${nv(p[0])}</td>`).join("")}</tr><tr><th>${Y_}</th>${P.map(p => `<td>${nv(p[1])}</td>`).join("")}</tr></table>`;
  const FN = [
    [["each student → their date of birth", 1, "a student has exactly one"], ["each month → its number of letters", 1, "each month has one number"], ["a price → the things that cost that much", 0, "a price can have lots of things"], ["each number → double it", 1, "each number has one double"], ["a teacher → their students", 0, "a teacher has more than one"], ["each student → their pets", 0, "someone can have two, or none"], ["each book → how many pages it has", 1, "a book has one number of pages"], ["a letter → the words that start with it", 0, "lots of words start with b"]],
    [[[[1, 4], [2, 5], [3, 6]], 1], [[[2, 1], [2, 3], [5, 4]], 0], [[[-1, 3], [0, 3], [4, 3]], 1], [[[0, 1], [1, 0], [0, -1]], 0], [[[-3, 9], [3, 9], [0, 0]], 1], [[[4, 2], [1, 1], [4, -2]], 0], [[[5, 5], [6, 6], [-5, 5]], 1]],
    [["y = 3x + 1", 1, "each x gives one number"], ["x = y²", 0, "x = 4 gives y = 2 and y = −2"], ["y = x²", 1, "each x has one square"], ["y = 5", 1, "it is always 5, so each x has one y"], ["x = 5", 0, "x = 5 goes with every y"], ["y = |x|", 1, "each x is one distance from 0"], ["x² + y² = 25", 0, "x = 3 gives y = 4 and y = −4"], ["y = 2ˣ", 1, "each power is one number"]],
    [["y = √x", 1, "√ means only the root that isn’t negative"], ["x² + y² = 9", 0, "x = 0 gives y = 3 and y = −3"], ["y > x", 0, "x = 0 goes with 1, 2, 3 and more"], ["y = 6/x", 1, "0 is not in the domain; each other x gives one y"], ["|y| = x", 0, "x = 2 gives y = 2 and y = −2"], ["y² = x + 1", 0, "x = 3 gives y = 2 and y = −2"], ["y = −√x", 1, "one root only: the negative one"], ["y = x³", 1, "each x has one cube"]]];
  const itF = s => s.replace(/[xy]/g, m => LV(m)).replace(/²/g, "<sup>2</sup>").replace(/³/g, "<sup>3</sup>").replace(/ˣ/g, `<sup>${X_}</sup>`).replace("6/" + LV("x"), FR(6, X_)).replace(/√(<i.*?<\/i>)/g, (m, a) => ruH ? exH(RU("√x").a) : m);
  function wIsF(level, i, o, used){
    const li = LVI[level], B = FN[li]; let P = []; for(let t = 0; t < 60; t++){ P = shuffle(B).slice(0, 4); const y = P.filter(p => p[1]).length; if((y === 1 || y === 2 || y === 3) && !used.has("B" + li + P.map(p => JSON.stringify(p[0])).sort().join())) break; } used.add("B" + li + P.map(p => JSON.stringify(p[0])).sort().join());
    const rows = P.map(([q, y, w]) => li === 1 ? [mtab(q), y, y ? (new Set(q.map(p => p[1])).size < 3 ? `inputs can share an output` : `each ${X_} has one ${Y_}`) : `${NW(`${X_} = ${nv(q.map(p => p[0]).find((x, k, a) => a.indexOf(x) !== k))}`)} has two values of ${Y_}`] : [li ? NW(itF(q)) : q, y, li ? w.replace(/([xy]) = (−?\d)/g, (m, a, b) => NW(`${LV(a)} = ${b}`)).replace(/\bx\b(?![^<]*>)/g, X_).replace(/\by\b(?![^<]*>)/g, Y_) : w]);
    return drawnQ("isf" + li + P.map(p => JSON.stringify(p[0])).join(), { full:true, cc:"wsIsF", ask:li ? `Is ${Y_} a function of ${X_}? Say why.` : "Is it a function? Say why.", steps:(L, key) => sortT(rows.map(r => [r[0], r[1] ? "y" : "n", r[2]]), [["y", "Function"], ["n", "Not"]], key, li === 1 ? "The table" : li ? "The rule" : "The relation", "Because", L), why:"A function gives each input exactly one output. Two inputs can share an output." });
  }

  /* ---------- C: one line up ---------- */
  const circ = r => [{ ring:1, a:0, b:2 * Math.PI, p:t => [r * Math.cos(t), r * Math.sin(t)] }], semi = r => [{ a:0, b:Math.PI, p:t => [r * Math.cos(t), r * Math.sin(t)], ea:"c", eb:"c" }], sidP = h => [{ a:-3, b:3, p:t => [t * t - h, t] }], half = [{ a:0, b:3, p:t => [t * t - 4, t], ea:"c" }], zz = (z, a, b) => zigPc(z, a, b), seg = (x, y1, y2) => [{ a:0, b:1, p:t => [x, y1 + (y2 - y1) * t], ea:"c", eb:"c" }];
  const step_ = (L) => L.map(([a, b, y, ea, eb]) => ({ a, b, fx:() => y, p:x => [x, y], ea, eb }));
  const VL = {
    ln:{ p:() => wholeQ("x + 1"), n:"a line" }, pb:{ p:() => wholeQ("x² − 3"), n:"a parabola" }, ci:{ p:() => circ(3), x:0, ys:[-3, 3], n:"a circle" }, sp:{ p:() => sidP(3), x:1, ys:[-2, 2], n:"a parabola on its side" }, zg:{ p:() => zz([[-4, -2], [-1, 3], [1, -1], [4, 2]]), n:"a zigzag" }, up:{ p:() => seg(2, -3, 3), x:2, ys:[-3, 3], n:"an upright line" }, sm:{ p:() => semi(4), n:"half a circle" }, sv:{ p:() => zz([[-2, 0], [-2, 0]]).slice(0, 0).concat([{ a:-3, b:3, p:t => [Math.abs(t) - 2, t], ea:"c", eb:"c" }]), x:0, ys:[-2, 2], n:"a V on its side" }, cu:{ p:() => wholeQ("x³/4 − 2x"), n:"a wavy curve" }, sq:{ p:() => [{ ring:1, a:0, b:4, p:t => { const k = Math.floor(t) % 4, r = t - Math.floor(t); return [[-2 + 4 * r, 3], [2, 3 - 6 * r], [2 - 4 * r, -3], [-2, -3 + 6 * r]][k]; } }], x:0, ys:[-3, 3], n:"a rectangle" }, hp:{ p:() => half, n:"half a parabola on its side" }, st:{ p:() => step_([[-4, -1, -2, "c", "o"], [-1, 2, 1, "c", "o"], [2, 4, 3, "c", "c"]]), n:"steps" }, sb:{ p:() => step_([[-4, -1, -2, "c", "c"], [-1, 2, 1, "c", "o"], [2, 4, 3, "c", "c"]]), x:-1, ys:[-2, 1], n:"steps" }, fl:{ p:() => step_([[-4, 4, 2, "c", "c"]]), n:"a flat line" }, pt:{ dots:[[-3, 1], [-1, 3], [1, 0], [3, 3]], n:"points" }, pu:{ dots:[[-3, 2], [-1, -1], [2, 3], [2, -2]], x:2, ys:[3, -2], n:"points" }, s1:{ p:() => [{ a:-2.2, b:2.2, p:t => [(t * t * t - 3 * t) * .9, t * 1.4] }], x:0, ys:[0, 1.4 * Math.sqrt(3), -1.4 * Math.sqrt(3)], n:"an S on its side" } };
  const VLS = [[["ln", "ci", "pb"], ["zg", "up", "ln"], ["sp", "pb", "fl"], ["ci", "zg", "up"]], [["sm", "ci", "sv"], ["pt", "sp", "fl"], ["cu", "pu", "sq"], ["zg", "sv", "sm"]], [["st", "hp", "s1"], ["sb", "cu", "sm"], ["pu", "sq", "st"], ["hp", "sb", "fl"]], [["st", "sb", "hp"], ["s1", "sm", "sb"], ["hp", "sv", "st"], ["sb", "s1", "cu"]]];
  function wLine(level, i, o, used){
    const S = nxt(used, "C" + level, VLS[LVI[level]]), win = [-4, 4, -4, 4], bad = S.map(k => VL[k]).find(z => z.x != null);
    const one = (k, key) => { const z = VL[k], no = z.x != null; return `<div class="gls">${GP(win, [z.dots ? { dots:z.dots, c:"#0f766e" } : LF(z.p())].concat(key && no ? [{ raw:g => `<path d="M${f1q(g.X(z.x))} ${f1q(g.Y(-4))}V${f1q(g.Y(4))}" stroke="${FCOL.pink}" stroke-width="2.6" stroke-dasharray="7 4"/>` + z.ys.map(y => endQ(g.X(z.x), g.Y(y), "c", FCOL.pink, 4.6)).join("") }] : []), 5, { fs:12, xe:2, ye:2, aria:cap(z.n), maxW:51 })}<div class="cwR">${CW(["Function", "Not"], key ? no ? 1 : 0 : -1)}</div></div>`; };
    return drawnQ("vl" + S.join(), { full:true, ask:`Is ${Y_} a function of ${X_}? For each one that is not, rule a vertical line that shows it.`, steps:(L, key) => `<div class="twoF ind">${S.map(k => one(k, key)).join("")}</div>` + (L >= 1 ? PLK("What does your line show?", bad ? `at ${NW(`${X_} = ${nv(bad.x)}`)} the graph has ${bad.ys.length === 2 ? "two" : "three"} heights` : "", key) : ""), why:`A vertical line is one value of ${X_}. If it meets the graph twice, that ${X_} has two values of ${Y_}.${S.includes("st") ? " An open circle is not on the graph, so the steps only have one height at each place." : ""}${S.includes("sm") ? " Half a circle is a function: no vertical line meets it twice." : ""}` });
  }

  /* ---------- D: function machines ---------- */
  const MC_ = [[["3x + 2", [1, 2, 5, 10], []], ["x + 7", [0, 3, 8, 20], []], ["2x − 1", [1, 4, 6, 50], []], ["10x", [2, 7, 0, 12], []], ["5x + 1", [0, 2, 3, 10], []], ["20 − x", [1, 8, 15, 20], []]], [["3x − 4", [2, 0, -1, -3], []], ["10 − 2x", [1, 5, 6, -2], []], ["x²", [3, -3, 0, -5], []], ["4x + 1", [2, -2, 0, -5], []], ["x² + 2", [1, -1, 4, -4], []], ["−3x", [2, -2, 5, 0], []]], [["3x + 5", [2, -4, 0, 7], [1, 3]], ["x² − 1", [5, -2, 0, 3], []], ["12/x", [3, -4, 24, .5], []], ["½x + 3", [4, -2, 10, 0], [2, 3]], ["2 − 5x", [1, -1, 3, 0], [2, 3]], ["2(x − 3)", [5, 0, 10, 3], [2, 3]]], [["2^x", [3, 0, -1, 5], [3]], ["√(x + 9)", [0, 7, -9, 16], []], ["x² − 2x", [3, -1, 0, 5], []], ["6 − x²", [2, -3, 0, 1], []], ["|2x − 5|", [4, 1, 0, -2], []], ["24/(x + 1)", [2, 5, -3, 0], [1]]]];
  function wMach(level, i, o, used){
    const li = LVI[level], [s, xs, back] = nxt(used, "D" + level, MC_[li]), f = RU(s).f, ys = xs.map(x => r6(f(x)));
    return drawnQ("mac" + s, { ask:`${ruleF(s)}. Fill in the table.`, steps:(L, key) => TBi([{ h:X_, v:xs, b:xs.map((_, k) => back.includes(k)) }, { h:fofx, v:ys, b:xs.map((_, k) => !back.includes(k) && !(L === 0 && k === 0)) }], key, "plT") + (li >= 1 && !back.length ? PLK(`${FX(xs[1])} in full:`, subR(s, xs[1]).replace(/^.*?= /, `${FX(xs[1])} = `), key) : ""), why:back.length ? `Where the output is given, undo the rule. Check ${NW(`${X_} = ${nv(xs[back[0]])}`)}: ${subV(s, xs[back[0]])}.` : `${xs.some(x => x < 0) ? "Put brackets round a negative number. " : ""}${subV(s, xs[xs.length > 1 ? 1 : 0])}.` });
  }

  /* ---------- E: f of a number ---------- */
  const EV = [[["2x + 5", [3, 10]], ["4x − 1", [2, 5]], ["x² + 1", [3, 10]], ["20 − 3x", [2, 6]], ["6x", [4, 0]], ["x² − x", [3, 5]]], [["3x − 2", [-1, -4]], ["x² + 3", [-2, -5]], ["10 − x", [-3, 12]], ["2x²", [3, -3]], ["5 − 4x", [2, -2]], ["x² − 6", [-1, 2]]], [["x² + 3x", [-2, 4]], ["√(x + 1)", [8, 24]], ["12/x", [-3, 8]], ["2^x", [4, -1]], ["½x − 4", [-6, 5]], ["|x − 5|", [2, -1]]], [["2x² − 3x", [-2, .5]], ["8 − 2^x", [3, -2]], ["(x − 4)²", [-1, 4]], ["6/(x + 1)", [-3, 2]], ["√(25 − x²)", [3, -4]], ["x³ − x", [-2, 3]]]];
  function wEval(level, i, o, used){
    const li = LVI[level], [s, [a, b]] = nxt(used, "E" + level, EV[li]), f = RU(s).f, one = (v, L, key) => key ? row(gK(subV(s, v))) : L <= 1 ? `<div class="stp ind nowr">${EQ0(`${FX(v)} =`)}<span class="ln"></span>${EQ0("=")}${BLN(0, 0, "xs")}</div>` : row(EQ0(`${FX(v)} =`), `<span class="ln"></span>`), k = r6(f(b)), sols = rngI(-12, 30).filter(x => near0(f(x), k)), uk = li >= 2 && sols.length === 1;
    return drawnQ("ev" + s, { ask:`${ruleF(s)}`, steps:(L, key) => one(a, L, key) + one(b, L, key) + (li >= 1 ? PLK(uk ? `What does ${EQ0(`${FX(b)} = ${nv(k)}`)} say about the graph?` : `So the graph of ${YF(fofx)} goes through:`, uk ? `it goes through ${PTH([b, k])}` : `${PTH([a, r6(f(a))])} and ${PTH([b, k])}`, key) : ""), why:`${F_} is the name of the function. The number in the brackets goes in.${a < 0 || b < 0 ? " Put brackets round a negative number." : ""}` });
  }

  /* ---------- F: read f from its graph ---------- */
  const RD = [
    { z:[[-4, 1], [-2, 3], [1, -3], [4, 3]], h:1 }, { z:[[-4, -2], [-1, 4], [2, 1], [4, 3]], h:2 }, { z:[[-4, 3], [-2, -1], [2, 3], [4, -1]], h:1 }, { z:[[-4, 0], [-2, 4], [2, -4], [4, -2]], h:2 }, { z:[[-4, -3], [-1, 3], [1, 1], [4, 4]], h:3 }, { z:[[-4, 4], [-1, -2], [1, 2], [4, -1]], h:2 }, { z:[[-4, 2], [-3, 4], [1, 0], [4, 3]], h:2 }, { z:[[-4, -1], [-1, 2], [1, -2], [4, 4]], h:2 }];
  /* every place where a zigzag is at a height, worked out from its pieces */
  const crossZ = (z, h) => { const out = []; for(let k = 1; k < z.length; k++){ const [a, b] = [z[k - 1], z[k]]; if((a[1] - h) * (b[1] - h) > 0) continue; const x = r6(a[0] + (h - a[1]) * (b[0] - a[0]) / (b[1] - a[1])); if(!out.some(v => near0(v, x))) out.push(x); } return out; };
  function wRead(level, i, o, used){
    const li = LVI[level], z = nxt(used, "F", RD), f = zigFn(z.z), wh = rngI(-4, 4).filter(x => isWh(f(x))), win = [-5, 5, -5, 5], cross = h => crossZ(z.z, h), hv = L => L.every(x => isWh(2 * x)), H = cross(z.h), pos = wh.filter(x => x > 0), neg = wh.filter(x => x < 0), a = pick(pos), b = pick(neg), c = pick(wh.filter(x => x !== a && x !== b)), top = Math.max(...z.z.map(p => p[1])), T = z.z.filter(p => p[1] === top).map(p => p[0]), Pq = [];
    const val = x => [EQ0(`${FX(x)} =`), nv(f(x))], inv = [`${X_} if ${EQ0(`${fofx} = ${nv(z.h)}`)}:`, H.map(nv).join(H.length === 2 ? " and " : ", "), "w"];
    if(li === 0) Pq.push(val(a), val(b), val(0), val(c)); if(li === 1) Pq.push(val(b), val(a), inv, [`the biggest value of ${fofx}:`, nv(top)]); if(li === 2) Pq.push([EQ0(`${FX(b)} + ${FX(a)} =`), nv(r6(f(a) + f(b)))], inv, hv(cross(0)) ? [`${X_} if ${EQ0(`${fofx} = 0`)}:`, cross(0).map(nv).join(", "), "w"] : [`the smallest value of ${fofx}:`, nv(Math.min(...z.z.map(p => p[1])))], [`${X_} where ${fofx} is biggest:`, T.map(nv).join(" and "), "w"]); if(li === 3) Pq.push([EQ0(`${FX(a)} ${MINUS} ${FX(b)} =`), nv(r6(f(a) - f(b)))], inv, [EQ0(`2 × ${FX(c)} =`), nv(r6(2 * f(c)))], [`the number of times ${EQ0(`${fofx} = ${nv(z.h)}`)}:`, nv(H.length)]);
    if(li && !hv(H)) return null;
    return drawnQ("rdf" + li + z.z.join(";") + a + b, { full:true, side:true, cc:"wsPl", ask:`This is the graph of ${YF(fofx)}.`, fig:() => GP(win, [LF(zigPc(z.z))], 5.6), figKey:() => GP(win, [LF(zigPc(z.z))].concat(li ? [{ raw:g => `<path d="M${f1q(g.X(-5))} ${f1q(g.Y(z.h))}H${f1q(g.X(5))}" stroke="${FCOL.out}" stroke-width="1.8" stroke-dasharray="5 4"/>` }, { dots:H.map(x => [x, z.h]), c:FCOL.out, r:4 }] : [{ dots:[a, b, 0, c].map(x => [x, f(x)]), c:FCOL.in, r:4 }]), 5.6), steps:(L, key) => PARTS(Pq, key, true), why:li ? `${EQ0(`${fofx} = ${nv(z.h)}`)}: now ${nv(z.h)} is what came out, so go along at a height of ${nv(z.h)}. For ${FX(a)}, start at ${nv(a)} on the ${AX}.` : `Start on the ${AX}: go across to the number in the brackets, then up or down to the graph.` });
  }

  /* ---------- G: its shadows, the domain and the range ---------- */
  const DR = [
    [{ z:[[-4, 1], [-1, 4], [2, -2], [4, 1]] }, { z:[[-3, -1], [0, 4], [4, 1]] }, { s:"2x − 1", a:-1, b:2 }, { z:[[-4, 0], [-2, 3], [1, 3], [3, -1]] }, { z:[[-2, 4], [1, -3], [4, 2]] }, { s:"3 − x", a:-1, b:4 }],
    [{ s:"2x − 1", a:-1, b:2, eb:"o" }, { s:"3 − x", a:-1, b:4, ea:"o" }, { z:[[-4, -3], [-1, 3], [3, -1]], ea:"o" }, { z:[[-3, 4], [1, 0], [4, 3]], eb:"o" }, { s:"x² − 4", a:-2, b:2, tp:[0] }, { z:[[-4, 2], [0, -2], [3, 4]], ea:"o", eb:"o" }],
    [{ s:"x² − 4", a:-1, b:2, tp:[0], eb:"o" }, { s:"4 − x²", a:-1, b:2, tp:[0] }, { s:"|x| − 2", a:-4, b:3, eb:"o", tp:[0] }, { s:"x² − 3", a:-2, b:1, ea:"o", tp:[0] }, { s:"√x", a:0, b:4 }, { s:"3 − x", a:-1, b:null }],
    [{ s:"x² − 4", a:-1, b:null, ea:"o", tp:[0] }, { s:"4 − x²", a:null, b:1, tp:[0] }, { s:"√x", a:0, b:null }, { s:"3 − x", a:0, b:null, ea:"o" }, { s:"|x| − 3", a:null, b:4, eb:"o", tp:[0] }, { s:"x² − 2", a:null, b:null, tp:[0] }]];
  function drOf(z){
    if(z.z){ const ys = z.z.map(p => p[1]), n = z.z.length - 1, lo = Math.min(...ys), hi = Math.max(...ys), inc = v => z.z.some((p, i) => p[1] === v && !(i === 0 && z.ea === "o" || i === n && z.eb === "o")); return { D:IV(z.z[0][0], z.z[n][0], z.ea !== "o", z.eb !== "o"), R:IV(lo, hi, inc(lo), inc(hi)), pcs:zigPc(z.z, z.ea || "c", z.eb || "c") }; }
    const f = RU(z.s).f, E = []; [[z.a, z.ea, -9], [z.b, z.eb, 9]].forEach(([x, e, far]) => E.push(x == null ? [f(far) > f(0) || f(far) > 8 ? INFQ : -INFQ, false] : [r6(f(x)), e !== "o"])); (z.tp || []).forEach(x => E.push([r6(f(x)), true])); const lo = Math.min(...E.map(e => e[0])), hi = Math.max(...E.map(e => e[0])), inc = v => isFinite(v) && E.some(e => e[0] === v && e[1]);
    return { D:IV(z.a == null ? -INFQ : z.a, z.b == null ? INFQ : z.b, z.a != null && z.ea !== "o", z.b != null && z.eb !== "o"), R:IV(lo, hi, inc(lo), inc(hi)), pcs:[FP(z.s, z.a == null ? -60 : z.a, z.b == null ? 60 : z.b, z.a == null ? null : z.ea || "c", z.b == null ? null : z.eb || "c")] };
  }
  function wShadow(level, i, o, used){
    const li = LVI[level], z = nxt(used, "G" + level, DR[li]), { D, R, pcs } = drOf(z), win = [-5, 5, -5, 5];
    return drawnQ("sh" + JSON.stringify(z), { cc:"wsPl", ask:li === 0 ? `Colour the ${AX} from the first ${X_} to the last ${X_}. Colour the ${AY} from the lowest height to the highest.` : "What are the domain and the range?", fig:() => GP(win, [LF(pcs)], 5), figKey:() => GP(win, [barX(D, win), barY(R, win), LF(pcs)], 5), steps:(L, key) => IVB("Domain:", D, "x", L, key) + IVB("Range:", R, "y", L, key), why:`${D.lo === -INFQ || D.hi === INFQ ? "An arrow shows that the graph goes on for ever. " : ""}${z.ea === "o" || z.eb === "o" ? "An open circle is not on the graph, so that number is left out. " : ""}${z.tp && z.a !== null ? "Look at the whole graph for the range, not only at its ends." : li === 0 ? "The domain is how far across. The range is how low and how high." : ""}` });
  }

  /* ---------- H: draw one ---------- */
  const MKF = [
    [[-3, 4, -1, 3], [-4, 2, 0, 4], [-2, 4, -3, 2], [-4, 3, -2, 4]],
    [[-4, 2, -1, 3, [0, 3]], [-2, 4, -3, 2, [1, -3]], [-3, 3, -2, 4, [-1, 4]], [-4, 4, 0, 3, [2, 0]]],
    [[-3, 4, -2, 3, [0, 1], "co"], [-4, 2, -3, 2, [-1, 2], "oc"], [-2, 4, -1, 4, [2, 0], "co"], [-4, 3, -4, 1, [0, -4], "oo"]],
    [[-4, 4, -2, 3, null, "cc", 2], [-3, 3, -3, 3, null, "co", 3], [-4, 2, -1, 4, null, "oc", 2], [-4, 4, -3, 2, null, "oo", 3]]];
  /* one graph that does what is asked, for the key */
  function mkZ([a, b, lo, hi, p, e, n]){
    if(n) return n === 2 ? [[a, 0], [a + 1, lo], [0, hi], [b, 0]] : [[a, 0], [a + 1, hi], [0, lo], [b, hi - 1]];
    if(!p) return [[a, lo + 1], [a + 1, hi], [b - 1, lo], [b, lo + 1]];
    const [m, y] = p; return y === hi ? [[a, lo + 1], [m, hi], [b - 1, lo], [b, lo + 1]] : y === lo ? [[a, lo + 1], [a + 1, hi], [m, lo], [b, lo + 2]] : [[a, y], [m - 1 > a ? m - 1 : a + .5, hi], [m, y], [b - 1, lo], [b, y]];
  }
  function wMake(level, i, o, used){
    const li = LVI[level], S = nxt(used, "H" + level, MKF[li]), [a, b, lo, hi, p, e, n] = S, E = e || "cc", D = IV(a, b, E[0] === "c", E[1] === "c"), R = IV(lo, hi, 1, 1), win = [-5, 5, -5, 5], z = mkZ(S);
    const X0 = n ? crossZ(z, .5).length : 0;
    return drawnQ("mk" + JSON.stringify(S), { cc:"wsPl", ask:`Draw a function with domain ${ivH(D, "x")} and range ${ivH(R, "y")}${p ? `, where ${EQ0(`${FX(p[0])} = ${nv(p[1])}`)}` : ""}.${n ? ` Its graph crosses the line ${NW(`${Y_} = ½`)} exactly ${wordN(X0)} times.` : ""}`, fig:() => GP(win, [], 5), figKey:() => GP(win, [LN(zigPc(z, E[0], E[1]))], 5), ans:() => "", key:"One way is drawn. There are many.", why:`Check it: from ${nv(a)} to ${nv(b)} across, never lower than ${nv(lo)} or higher than ${nv(hi)}, and it reaches both. A vertical line meets it once at most.${e && e !== "cc" ? " An open circle at an end that is not included." : ""}` });
  }

  /* ---------- I: from the rule ---------- */
  const RR = [
    [["2x + 3", ALL, ALL, "any number"], ["x²", ALL, IV(0, INFQ, 1), "try −3, 0 and 3"], ["x² + 1", ALL, IV(1, INFQ, 1), "the lowest height is at 0"], ["5 − x", ALL, ALL, "any number"], ["x² − 2", ALL, IV(-2, INFQ, 1), "the lowest height is at 0"], ["−x²", ALL, IV(-INFQ, 0, 0, 1), "every height is 0 or less"]],
    [["√x", IV(0, INFQ, 1), IV(0, INFQ, 1), "no real square root of −4"], ["4 − x²", ALL, IV(-INFQ, 4, 0, 1), "the highest height is at 0"], ["|x|", ALL, IV(0, INFQ, 1), "how far from 0"], ["6/x", NOT(0), NOT(0), "you can’t divide by 0"], ["3x − 7", ALL, ALL, "any number"], ["x² + 5", ALL, IV(5, INFQ, 1), "the lowest height is at 0"], ["√x + 2", IV(0, INFQ, 1), IV(2, INFQ, 1), "the root is 0 or more"]],
    [["√(x − 2)", IV(2, INFQ, 1), IV(0, INFQ, 1), "x − 2 can’t be negative"], ["2^x", ALL, IV(0, INFQ), "never 0, never negative"], ["10 − x²", ALL, IV(-INFQ, 10, 0, 1), "the highest height is at 0"], ["|x| − 3", ALL, IV(-3, INFQ, 1), "the lowest height is at 0"], ["√(x + 5)", IV(-5, INFQ, 1), IV(0, INFQ, 1), "x + 5 can’t be negative"], ["12/x + 1", NOT(0), NOT(1), "12 ÷ x is never 0"], ["(x − 1)²", ALL, IV(0, INFQ, 1), "0 at x = 1"]],
    [["√(9 − x²)", IV(-3, 3, 1, 1), IV(0, 3, 1, 1), "half a circle"], ["6/(x − 2)", NOT(2), NOT(0), "x − 2 can’t be 0"], ["2^x + 3", ALL, IV(3, INFQ), "2ˣ is never 0"], ["√(4 − x)", IV(-INFQ, 4, 0, 1), IV(0, INFQ, 1), "4 − x can’t be negative"], ["5 − √x", IV(0, INFQ, 1), IV(-INFQ, 5, 0, 1), "take away 0 or more"], ["(x + 2)² − 1", ALL, IV(-1, INFQ, 1), "lowest at x = −2"], ["−|x| + 4", ALL, IV(-INFQ, 4, 0, 1), "highest at 0"]]];
  const wd_ = t => t.replace(/−?\d*\.?\d*[xˣ](?= |$|,)/g, m => m === "2ˣ" ? NW(`2<sup>${X_}</sup>`) : NW(m.replace("x", X_))).replace(/ = (−?\d)/g, (m, d) => "\u00a0=\u00a0" + d);
  function wRules(level, i, o, used){
    const li = LVI[level], B = RR[li], k = nth(used, "I" + level); if(k * 3 >= B.length + 2) return null; const P = [0, 1, 2].map(j => B[(k * 3 + j) % B.length]);
    return drawnQ("rr" + P.map(p => p[0]).join(), { full:true, cc:"wsRR", ask:"What can go in, and what can come out? Write “all real” if any number can.", steps:(L, key) => (L <= 1 ? bankHTML([...new Set(shuffleOnce(o, "rr" + k + level, P.flatMap(p => [ivH(p[1], "x"), ivH(p[2], "y")])))]) : "") + TQ(["Rule", `Domain (${X_})`, `Range (${Y_})`, "Because"], P.map(p => [ruleY(p[0]), { a:ivH(p[1], "x") }, { a:ivH(p[2], "y") }, { a:wd_(p[3]) }]), key, "rrT"), why:`Put in 0, a big number and a negative number. Is there one that can’t go in? Then ask how low and how high the outputs go.` });
  }
  const SHMEMO = {}; const shuffleOnce = (o, k, L) => SHMEMO[k + L.join("|").length] || (SHMEMO[k + L.join("|").length] = shuffle(L));

  /* ---------- J: in a story ---------- */
  const TICK = (a, b) => rngI(a, b);
  const TALE = [
    { id:"tick", say:`Tickets cost $12 each, and you can buy up to 6. ${EQ0(`${fxH("C", LV("n"))} = 12${LV("n")}`)} is the cost of ${LV("n")} tickets, in dollars.`, n:"C", v:"n", f:x => 12 * x, at:4, mean:"4 tickets cost $48", D:[EQ0("{1, 2, 3, 4, 5, 6}"), "whole tickets only"], R:EQ0("{12, 24, 36, 48, 60, 72}"), dots:TICK(1, 6), win:[0, 7, 0, 84], yg:12, xt:"Tickets", yt:"Cost ($)", bad:[8, "you can’t buy 8"], join:"No: you can’t buy half a ticket" },
    { id:"tab", say:`A tablet is at 80%. It uses 8% every hour. ${EQ0(`${fxH("B", LV("t"))} = 80 ${MINUS} 8${LV("t")}`)} is how much battery is left after ${LV("t")} hours, as a percentage.`, n:"B", v:"t", f:x => 80 - 8 * x, at:5, mean:"after 5 hours it is at 40%", D:[ivH(IV(0, 10, 1, 1), "t"), "after 10 hours it is empty"], R:ivH(IV(0, 80, 1, 1), "B"), line:[0, 10], win:[0, 12, 0, 90], yg:10, xt:"Hours", yt:"Battery (%)", bad:[12, "it is empty, not at −16%"], join:"Yes: it goes down all the time" },
    { id:"tank", say:`A tank holds 60 L. It is empty, and a tap puts in 5 L every minute until it is full. ${EQ0(`${fxH("V", LV("m"))} = 5${LV("m")}`)} is the number of litres after ${LV("m")} minutes.`, n:"V", v:"m", f:x => 5 * x, at:8, mean:"after 8 minutes there are 40 L", D:[ivH(IV(0, 12, 1, 1), "m"), "it is full after 12 minutes"], R:ivH(IV(0, 60, 1, 1), "V"), line:[0, 12], win:[0, 14, 0, 70], yg:10, xt:"Minutes", yt:"Litres", bad:[20, "it only holds 60 L, not 100 L"], join:"Yes: the water never stops" },
    { id:"bus", say:`A bus has 48 seats. ${EQ0(`${fxH("E", LV("p"))} = 48 ${MINUS} ${LV("p")}`)} is the number of empty seats when ${LV("p")} people are sitting down.`, n:"E", v:"p", f:x => 48 - x, at:30, mean:"with 30 people, 18 seats are empty", D:[`whole numbers, ${ivH(IV(0, 48, 1, 1), "p")}`, "whole people only"], R:`whole numbers, ${ivH(IV(0, 48, 1, 1), "E")}`, bad:[50, "there are only 48 seats"], join:"No: whole people only" },
    { id:"gard", say:`A rectangular garden has 20 m of fence round it. ${EQ0(`${fxH("A", LV("w"))} = ${LV("w")}(10 ${MINUS} ${LV("w")})`)} is its area in square metres when it is ${LV("w")} m wide.`, n:"A", v:"w", f:x => x * (10 - x), at:3, mean:"3 m wide gives 21 m²", D:[ivH(IV(0, 10), "w"), "both sides are more than 0"], R:ivH(IV(0, 25, 0, 1), "A"), line:[0, 10], op:1, win:[0, 11, 0, 30], yg:5, xt:"Width (m)", yt:"Area (m²)", bad:[12, "the other side would be −2 m"], join:"Yes: any width between 0 and 10" },
    { id:"ball", say:`A ball is thrown straight up and lands after 4 seconds. ${EQ0(`${fxH("h", LV("t"))} = 20${LV("t")} ${MINUS} 5${LV("t")}<sup>2</sup>`)} is about how high it is, in metres, after ${LV("t")} seconds.`, n:"h", v:"t", f:x => 20 * x - 5 * x * x, at:1, mean:"after 1 second it is 15 m up", D:[ivH(IV(0, 4, 1, 1), "t"), "it lands at 4 seconds"], R:ivH(IV(0, 20, 1, 1), "h"), line:[0, 4], win:[0, 5, 0, 25], yg:5, xg:1, xt:"Seconds", yt:"Height (m)", bad:[5, "it has landed; it isn’t 25 m under the ground"], join:"Yes: it moves all the time" },
    { id:"bike", say:`Hiring a bike costs $5 for each hour or part of an hour, for up to 4 hours. ${fxH("C", LV("t"))} is the cost in dollars for ${LV("t")} hours.`, n:"C", v:"t", f:x => 5 * Math.ceil(x), at:2.5, mean:"2½ hours cost $15", D:[ivH(IV(0, 4, 0, 1), "t"), "4 hours at most"], R:EQ0("{5, 10, 15, 20}"), steps:4, win:[0, 5, 0, 25], yg:5, xt:"Hours", yt:"Cost ($)", bad:[6, "you can’t have it for 6 hours"], join:"In steps: it jumps at each whole hour" }];
  const TLV = [["tick", "tab", "tank"], ["tick", "tank", "tab", "bus"], ["gard", "ball", "tick", "bus"], ["bike", "gard", "ball", "bus"]];
  function wTale(level, i, o, used){
    const li = LVI[level], id = nxt(used, "J" + level, TLV[li]), z = TALE.find(t => t.id === id), xt = z.xt, P = Object.assign({ sq:z.win && z.win[1] > 8 ? 19 : z.win && z.win[1] < 6 ? 34 : 26, sqy:z.win ? Math.min(24, 168 / (z.win[3] / z.yg)) : 20, yg:z.yg, xt, yt:z.yt, fs:10.5 }), MM = 6;
    const lay = !z.win ? [] : z.dots ? [{ dots:z.dots.map(x => [x, z.f(x)]), c:PLN.green, r:4.6 }] : z.steps ? [LN(rngI(1, z.steps).map(k => ({ a:k - 1, b:k, fx:() => 5 * k, p:x => [x, 5 * k], ea:"o", eb:"c" })))] : [LN([{ a:z.line[0], b:z.line[1], fx:z.f, p:x => [x, z.f(x)], ea:z.op ? "o" : "c", eb:z.op ? "o" : "c" }])];
    return drawnQ("tale" + z.id + (li >= 2 ? "h" : ""), { full:true, side:!!z.win, cc:"wsPl", ask:z.say, fig:z.win ? () => GP(z.win, [], MM, P) : "", figKey:z.win ? () => GP(z.win, lay, MM, P) : null,
      steps:(L, key) => PLK(`${fxH(z.n, nv(z.at))} =`, `${nv(z.f(z.at))}. In words: ${z.mean}`, key) + (key ? "" : PLINE("In words:")) + PLK("Domain, what can go in:", `${z.D[0]}${li >= 2 ? "" : `: ${z.D[1]}`}`, key) + PLK("Range, what can come out:", z.R, key) + (z.win ? PLK("Draw the graph. Is it joined up?", z.join, key) : "") + (li >= 1 ? PLK(`What would ${fxH(z.n, nv(z.bad[0]))} tell you?`, `nothing: ${z.bad[1]}`, key) : ""),
      why:`The story decides the domain, not only the rule: ${z.D[1]}.` });
  }

  /* ---------- K: spot the mistake ---------- */
  function wMisF(level, i, o, used){ const it = freshIt(used, () => ioMis(level)); return it ? MIS(it, level) : null; }

  /* ---------- L: guess my rule ---------- */
  function wGuess(level, i){
    if(i) return null;
    return drawnQ("guess", { full:true, ask:"Guess my rule: a game for two. You need a secret rule, a pencil and a calculator.", fig:"", steps:(L, key) => `<ol class="gmL ind"><li><b>Player A</b> writes a secret rule on a piece of paper, such as “double it and add 1”.</li><li><b>Player B</b> says a number. Player A says only what comes out. Write both in the table.</li><li>Player B can guess the rule after 3 numbers. Then swap over.</li><li>In the last round, Player A may cheat <b>once</b>: give a different answer to a number that was used before. How does Player B catch the cheat?</li></ol>` + `<div class="twoF ind">${[1, 2, 3].map(r => `<div class="gls"><table class="tq valT gmT"><tr><th>Round ${r}</th><td>in</td><td>out</td></tr>${[1, 2, 3, 4, 5].map(q => `<tr><th>${q}</th><td></td><td></td></tr>`).join("")}</table><span class="glN">${EQ0(`${fofx} =`)} ${key ? "" : `<span class="ln sh w"></span>`}</span></div>`).join("")}</div>` + PLK("How do you catch a cheat?", "ask for the same number again: a function always gives the same answer", key) + PLK("Which numbers were the most useful? Why?", "0 and 1: they show the start and the step. A negative number shows a square", key), why:"The table is a function as long as each input has exactly one output. The cheat breaks that." });
  }

  /* ---------- M: fluency ---------- */
  function wFluF(level, i, o, used){
    const li = LVI[level], E = pick(EV[li]), M = pick(MC_[li]), v = pick(E[1]), w = pick(M[1]), P = uniq(used, () => shuffle(pick(PRS[pick(["ok", "two"])])), z => "flu" + z), fn = new Set(P.map(p => p[0])).size === P.length, a = rnd(-6, -1), b = rnd(2, 8), c = pick([3, -2, 5]), d = pick([-4, 1, 6]), k = rnd(2, 5), q = [
      [`${ruleF(E[0])}. ${EQ0(`${FX(v)} =`)}`, nv(r6(RU(E[0]).f(v)))], [`${ruleF(M[0], "g")}. ${EQ0(`${fxH("g", nv(w))} =`)}`, nv(r6(RU(M[0]).f(w)))], [`Is it a function? ${prs(P.slice(0, 4))}`, fn ? "yes" : "no", "xs"], [`${EQ0(`${FX(c)} = ${nv(d)}`)}. Which point is on the graph?`, PTH([c, d])],
      [`A graph goes from ${NW(`${X_} = ${nv(a)}`)} to ${NW(`${X_} = ${b}`)}. The domain:`, ivH(IV(a, b, 1, 1), "x"), "w"], [li < 2 ? `The range of ${ruleY(`x² + ${k}`)}:` : `The domain of ${ruleY(`√(x − ${k})`)}:`, li < 2 ? ivH(IV(k, INFQ, 1), "y") : ivH(IV(k, INFQ, 1), "x"), "w"]];
    return drawnQ("flu" + li + E[0] + v + M[0] + w + P.join(), { full:true, cc:"wsFlu", ask:"Quick ones.", steps:(L, key) => PARTS(q, key), why:"" });
  }

  /* ---------- the page ---------- */
  const TYPES = [
    T_("A", "#0f766e", "#f0fdfa", 1, "Draw the arrows", "Two sets, and an arrow from each input to its output. Mild starts from pairs. Medium: finish it so that it is a function, and so that it isn’t.", "each input has exactly one arrow", "Where do the arrows start?", wArrows, { max:5 }),
    T_("B", "#0369a1", "#f0f9ff", 1, "Function or not?", "Four relations to sort, with a reason each time: words, tables, then equations such as x = y².", "a student → their pets: not a function", "Exactly one output?", wIsF, { max:4 }),
    T_("C", "#be185d", "#fdf2f8", 1, "One line up", "Three graphs. Rule a vertical line on each one that is not a function.", "a circle: one x, two heights", "The vertical line test.", wLine, { max:4 }),
    T_("D", "#7c3aed", "#f5f3ff", 2, "Function machines", "A rule and a table to fill in. From Medium, some outputs are given: undo the rule.", "f(x) = 3x + 2: 1, 2, 5 → 5, 8, 17", "In, then out.", wMach, { max:6 }),
    T_("E", "#6d28d9", "#faf5ff", 2, "f of a number", "What is f(3)? What is f(−2)? Then: which points are on the graph?", "f(−2) = (−2)² + 3 = 7", "Put the number in.", wEval, { max:6 }),
    T_("F", "#1d4ed8", "#eff6ff", 1, "Read it from the graph", "Find f(2) from a graph. Then the other way: where is f(x) = 1?", "f(2) starts on the x-axis; f(x) = 2 starts at a height", "Across, then up. Or up, then across.", wRead, { max:6 }),
    T_("G", "#c2410c", "#fff7ed", 2, "Domain and range from a graph", "How far across, and how low and how high. Closed ends, open ends, then graphs that go on for ever.", "−3 ≤ x ≤ 4 and −1 ≤ y ≤ 4", "The graph’s two shadows.", wShadow, { max:6 }),
    T_("H", "#b45309", "#fffbeb", 2, "Draw one", "Draw any function with this domain and this range. From Mild there is one more thing it has to do.", "domain −3 ≤ x ≤ 4, range −1 ≤ y ≤ 3", "Many right answers.", wMake, { off:true, mix:true, max:4 }),
    T_("I", "#a21caf", "#fdf4ff", 1, "Domain and range from a rule", "What can’t go in? How low and how high do the outputs go? A bank to choose from at Sweet and Mild.", "y = x² + 1: all real x, and y ≥ 1", "No graph this time.", wRules, { max:3 }),
    T_("J", "#15803d", "#f0fdf4", 1, "Functions in a story", "Tickets, a tablet, a tank, a bus, a garden, a ball, a bike: f(4) in words, the domain, the range and the graph.", "tickets: 1, 2, 3, not 2½", "The story decides the domain.", wTale, { max:4 }),
    T_("K", "#dc2626", "#fef2f2", 2, "Spot the mistake", "Someone’s claim to put right.", "“f(3) means f times 3”", "What would you say?", wMisF, { max:5 }),
    T_("L", "#334155", "#f8fafc", 1, "Guess my rule", "A game for two: a secret rule, numbers in and out, and one chance to cheat.", "same number in, same number out", "Hands-on: a game for two.", wGuess, { max:1, off:true, tag:"hands-on", tagCls:"extra" }),
    T_("M", "#a16207", "#fefce8", 1, "Fluency", "Six quick ones: f of a number, function or not, a point, a domain, a range.", "f(x) = x² + 1, f(−2) = 5", "Quick ones.", wFluF, { max:6, off:true, tag:"extra", tagCls:"extra" })
  ];
  function example(o){
    OPTS = o; const win = [-4, 5, -3, 5], z = [[-3, -2], [0, 4], [4, 0]], { D, R, pcs } = drOf({ z });
    return exStrip(GP(win, [barX(D, win), barY(R, win), LF(pcs), { dots:[[-1, 2], [2, 2]], c:PLN.ink, r:4 }], 4.6), `reading the graph of ${YF(fofx)}`, [["Is it a function?", "yes", `no vertical line meets it twice, so each ${X_} has one ${Y_}`], [FX(0), "4", `start at 0 on the ${AX}, and go up to the graph`], [EQ0(`${fofx} = 2`), `${X_} = ${nv(-1)} and ${X_} = 2`, `now 2 came out: start at a height of 2, and go across`], ["Domain", ivH(D, "x"), "how far across"], ["Range", ivH(R, "y"), "how low and how high"]]);
  }
  startPage({ title:"Functions, Domain and Range", paper:"Functions, Domain and Range", code:() => "Stage 5 · MA5\u2011FNC\u2011P\u201101 (Path)",
    types:TYPES, levels:LV_(["arrows, whole numbers, closed ends", "negative inputs, open and closed ends", "undo the rule, parabolas, √x, less help", "graphs that go on for ever, 2ˣ, half a circle"]), example,
    yourTurn:n => { const P = [["AB", "Write a relation about your class that is a function, and one that is not."], ["C", "Draw a letter of the alphabet that is the graph of a function. Which letters can’t be?"], ["DE", "Write three different rules for which f(2) = 10."], ["F", "Draw a graph for which f(1) = 3, f(3) = 1 and f(x) = 2 has exactly two answers."], ["GH", "Draw two different functions with the same domain and the same range."], ["I", "Write a rule with domain x ≥ 5. Write a rule with range y ≤ 5."], ["J", "Find a function in a shop, a sport or a game. What can go in? What can come out?"], ["GI", "Is there a function whose range is only one number? What does its graph look like?"], ["BC", "A circle is not the graph of a function. How could you cut it into two that are?"]], Q = P.filter(p => [...p[0]].some(onT)); return Q.length ? Q[n % Q.length][1] : P[0][1]; },
    api:{ IO, T:{ RR, DR, drOf, MKF, mkZ, MC_, EV, RU, TALE, VL, VLS, RD, crossZ, zigFn, FN, AR_WORD, AR_PAIR } } });
