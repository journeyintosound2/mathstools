  /* =====================================================================
     LOGARITHMS: LAWS AND EQUATIONS: THE WORKSHEET'S BANK (built file: do not edit)
     Written by tools/logarithms-quiz/build.py: the teaching tools' engines, cut from their tool-shell sources and
     wrapped; the quizzes' question makers; then the linear family's ws/common.js, the functions family's ws/fcom.js,
     and this family's ws/lcom.js and ws/lle.js. Change a tool's maths or these files, then re-run build.py and
     tools/worksheet-frame/rebuild.py . logarithms-laws-and-equations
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
/* what every teaching tool is told before one of its questions is loaded: its extra questions are there too */
const SETQ = { what:true, lev:"mix" };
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
ENG.at = (function(HOOK){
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
     ADD THE STEPS: settings and questions
     Numbers are kept as fractions (relate/logs.js), so every sum and product here is exact until a calculator is needed
     ===================================================================== */
  const STORE = "mmt.addTheSteps.v1";
  const TABS = [1, 2, 3, 4, 5];
  const TAG = { 1:"Slide the rulers", 2:"The laws", 3:"Make it one logarithm", 4:"Solve it", 5:"Scales around us" };
  const SET0 = { tab:1, lev:"mix", what:true };

  /* ---------------- the questions, by level ---------------- */
  const QS = {   // tab 1.  two rulers of powers of b: m × n, or (op d) m ÷ n · n2: another number on the top ruler · ord: two ordinary rulers first · num: a ruler with every number from 1 to 10 · off: the answer is off the end
    sweet:[{ b:"2", m:"8", n:"4", n2:"8", ord:[5, 2] }, { b:"3", m:"9", n:"3", n2:"9", ord:[4, 3] }, { b:"10", m:"100", n:"1000", n2:"10", ord:[3, 4] }, { b:"2", m:"4", n:"8", n2:"16", ord:[6, 3] }],
    mild:[{ op:"d", b:"2", m:"64", n:"16", n2:"4" }, { op:"d", b:"3", m:"81", n:"3", n2:"9" }, { b:"5", m:"25", n:"5", n2:"25" }, { op:"d", b:"10", m:"10000", n:"10", n2:"100" }, { b:"2", m:"16", n:"8", n2:"4" }],
    med:[{ num:1, m:"2", n:"3", n2:"4.5" }, { num:1, m:"3", n:"3", n2:"2" }, { num:1, op:"d", m:"8", n:"2", n2:"1.5" }, { num:1, op:"d", m:"9", n:"6", n2:"4" }, { num:1, m:"4", n:"2", n2:"1.5" }],
    spicy:[{ b:"2", m:"1/8", n:"32", n2:"16" }, { op:"d", b:"2", m:"4", n:"32", n2:"8" }, { num:1, off:1, m:"5", n:"4" }, { num:1, m:"1.5", n:"6", n2:"4" }, { num:1, off:1, m:"4", n:"7" }]
  };
  const QL = {   // tab 2.  the laws: law × ÷ or power, found from the index law · use: [a number whose logarithm is given, a power of b] · res: another result
    sweet:[{ law:"prod", b:"2", m:"8", n:"4", use:["5", "8"] }, { law:"quot", b:"2", m:"32", n:"4", use:["10", "4"] }, { law:"prod", b:"10", m:"100", n:"1000", use:["3", "100"] }, { law:"pow", b:"2", m:"4", k:3, use:["5", 2] }],
    mild:[{ law:"prod", b:"3", m:"9", n:"27", use:["5", "9"], let:1 }, { law:"quot", b:"3", m:"81", n:"3", use:["15", "3"], let:1 }, { law:"pow", b:"5", m:"25", k:3, use:["2", 2], let:1 }],
    med:[{ law:"quot", b:"2", m:"4", n:"32", use:["5", "8"], let:1 }, { law:"pow", b:"9", m:"3", k:4, use:["5", 2], let:1 }, { law:"prod", b:"4", m:"2", n:"32", use:["3", "16"], let:1 }],
    spicy:[{ law:"res", res:"rec", b:"2", m:"8" }, { law:"res", res:"root", b:"3", m:"81" }, { law:"res", res:"self", b:"2", m:"5" }, { law:"res", res:"inv", b:"5", m:"9" }]
  };
  const QO = {   // tab 3.  t: [how many of it, the number] with − for one that is taken away · ex: a product to pull apart · pq: write it with p = log 2 and q = log 3 · bad: a mistake to find
    sweet:[{ b:"6", t:[[1, 4], [1, 9]] }, { b:"10", t:[[1, 25], [1, 4]] }, { b:"2", t:[[1, 40], [-1, 5]] }, { b:"3", t:[[1, 54], [-1, 2]] }, { b:"12", t:[[1, 3], [1, 4]] }],
    mild:[{ b:"6", t:[[2, 3], [1, 4]] }, { b:"10", t:[[2, 5], [1, 4]] }, { b:"2", t:[[1, 12], [1, 10], [-1, 15]] }, { b:"12", t:[[3, 2], [1, 18]] }, { b:"10", t:[[1, 700], [-1, 7]] }],
    med:[{ b:"9", t:[[1, 6], [-1, 2]] }, { b:"2", t:[[1, 3], [-1, 24]] }, { ex:[["8", 1], ["x", 1]], b:"2" }, { ex:[["x", 2], ["9", -1]], b:"3" }, { bad:"sum", b:"2", m:8, n:8 }, { ex:[["100", 1], ["x", 3]], b:"10" }],
    spicy:[{ pq:[12, "3/2"] }, { bad:"div", b:"2", m:8, n:4 }, { pq:[18, "1/6"] }, { ex:[["x", 1], ["y", 2], ["a", -1]], b:"a" }, { bad:"pow", b:"2", m:4, k:3 }]
  };
  const QE = {   // tab 4.  k says what the equation looks like
    sweet:[{ k:"lx", b:"3", e:4 }, { k:"px", b:"2", n:"32" }, { k:"bx", b:"4", e:3 }, { k:"px", b:"5", n:"125" }, { k:"lx", b:"10", e:3 }],
    mild:[{ k:"law", b:"5", s:1, c:4, r:28 }, { k:"law", b:"2", s:-1, c:5, e:3 }, { k:"px", b:"3", n:"81", sh:1 }, { k:"lx", b:"2", e:3, sh:-1 }, { k:"law", b:"10", s:1, c:5, e:2 }],
    med:[{ k:"tk", b:"2", n:"20" }, { k:"tk", b:"5", n:"60" }, { k:"tk", b:"3", n:"50" }, { k:"tk", b:"7", n:"200" }],
    spicy:[{ k:"gr", c:"save", r:6 }, { k:"gr", c:"debt", r:18 }, { k:"gr", c:"med", r:-15 }, { k:"tk", b:"2", n:"12", co:5 }, { k:"gr", c:"pop", r:3 }]
  };
  /* ---------------- scales. per: how far along the scale is one step of × 10 · dir −1: a smaller number means more ----------------
     Checked 25 Dec 2026. Earthquakes: one more on the scale is waves 10 times as high and about 32 times the energy; Newcastle 1989 was 5.4 and Meckering 1968 was 6.5 (Geoscience Australia).
     Sound: 10 decibels is one step of × 10 in sound intensity; whispering 30 (Safe Work Australia), conversation 60, freeway 70, lawn mower 90, chain saw 110 (typical levels, Federation University noise guideline).
     Acidity: one less on the pH scale is 10 times as acidic (USGS, US EPA); lemon juice 2, vinegar 3, tomato juice 4, black coffee 5, pure water 7 (typical values) ---------------- */
  const SC = {
    eq:{ nm:"Earthquakes", sc:"magnitude", per:1, dir:1, v0:1, v1:9, big:"high", what:"waves", u:"" },
    snd:{ nm:"Sound", sc:"decibels", per:10, dir:1, v0:0, v1:130, big:"strong", what:"sound", u:" dB" },
    ph:{ nm:"Acidity", sc:"pH", per:1, dir:-1, v0:0, v1:10, big:"acidic", what:"acid", u:"" }
  };
  const TH = { small:["a minor earthquake", 3.5, "wave"], felt:["a light earthquake", 4, "wave"], newc:["Newcastle, 1989", 5.4, "home"], meck:["Meckering, 1968", 6.5, "crack"], six:["a strong earthquake", 6, "crack"], five:["a moderate earthquake", 5, "home"],
    whis:["whispering", 30, "ear"], conv:["a conversation", 60, "talk"], free:["a freeway", 70, "car"], mow:["a lawn mower", 90, "mower"], saw:["a chain saw", 110, "saw"],
    lem:["lemon juice", 2, "lemon"], vin:["vinegar", 3, "bottle"], tom:["tomato juice", 4, "glass"], cof:["black coffee", 5, "cup"], wat:["pure water", 7, "drop"] };
  const QC = {   // tab 5.  a, z: the two things · en: ask about energy as well · from: work back from how many times as much · two: this many of the same thing together · cmp: compare with a change on another scale
    sweet:[{ c:"eq", a:"felt", z:"six", en:1 }, { c:"eq", a:"five", z:"six", en:1 }, { c:"eq", a:"small", z:"meck" }, { c:"ph", a:"wat", z:"cof" }],
    mild:[{ c:"snd", a:"conv", z:"mow" }, { c:"snd", a:"whis", z:"free" }, { c:"ph", a:"tom", z:"lem" }, { c:"snd", a:"mow", z:"saw" }],
    med:[{ c:"eq", a:"newc", z:"meck", en:1 }, { c:"eq", a:"felt", from:500 }, { c:"snd", a:"conv", from:200 }, { c:"ph", a:"wat", from:1000 }],
    spicy:[{ c:"snd", a:"mow", two:2 }, { c:"snd", a:"conv", two:5 }, { c:"eq", a:"five", z:"meck", cmp:["snd", "conv", "mow"] }, { c:"ph", a:"cof", z:"vin", cmp:["eq", "five", "six"] }]
  };
  const BANK = { 1:QS, 2:QL, 3:QO, 4:QE, 5:QC }, LMIX = ["sweet", "mild", "mild", "med", "med", "spicy"], LEVS = ["sweet", "mild", "med", "spicy"];
  /* which steps a question gets */
  function kindOf(q){
    if(q.tab === 1) return q.off ? "off" : q.num ? "num" : q.op === "d" ? "div" : "mul";
    if(q.tab === 2) return q.law === "res" ? "res" : q.let ? "let" : "see";
    if(q.tab === 3) return q.ex ? "ex" : q.pq ? "pq" : q.bad ? "bad" : "one";
    if(q.tab === 4) return q.k;
    return "sc";
  }
  let lastL = "";
  const fullQ = q => { q.kind = kindOf(q); return q; };
  function atLev(t, l, i){ const z = i == null ? pick(BANK[t][l]) : BANK[t][l][i]; return fullQ(Object.assign({ tab:t, l }, JSON.parse(JSON.stringify(z)))); }
  function makeQ(t, set){ let l = set.lev; if(l === "mix"){ do l = pick(LMIX); while(l === lastL && Math.random() < .8); } lastL = l; return atLev(t, l); }
  const DEFQ = {}; TABS.forEach(t => { DEFQ[t] = () => atLev(t, S.set.lev === "mix" ? "sweet" : S.set.lev, 0); });
  const okQ = q => q ? { ok:true } : { ok:false, msg:"Try another question." };
  const qSig = q => JSON.stringify(q);
  const outcomeOf = () => ["MA5-LOG-P-01", "Path: laws of logarithms", true];

  /* ---------------- everything the steps and the pictures need ---------------- */
  const T10 = { n:10, d:1 }, divQ = (a, b) => mulQ(a, Q(b.d, b.n));
  /* a context where something grows or shrinks by the same factor each time: f, the target t, and what is counted */
  const GR0 = {
    save:{ t:"Savings", s:r => `Savings grow by ${r}% every year.`, ask:"How long until they double?", to:"2", u:["year", "years"], ic:"coin", when:"When have they doubled?" },
    debt:{ t:"A credit card", s:r => `A debt grows by ${r}% every year, and nothing is paid back.`, ask:"How long until it is 3 times as big?", to:"3", u:["year", "years"], ic:"card", when:"When is it 3 times as big?" },
    med:{ t:"Medicine", s:r => `The amount of a medicine in the blood falls by ${-r}% every hour.`, ask:"How long until half is left?", to:"0.5", u:["hour", "hours"], ic:"pill", when:"When is half left?" },
    pop:{ t:"A town", s:r => `A town grows by ${r}% every year.`, ask:"How long until it has doubled?", to:"2", u:["year", "years"], ic:"home", when:"When has it doubled?" }
  };
  function derive(q){
    if(q.tab === 1){
      const num = !!q.num, b = num ? T10 : toQ(q.b), dec = num || decOf(b), dv = q.op === "d", m = toQ(q.m), n = toQ(q.n), lg = z => num ? Math.log10(qv(z)) : qv(exLog(b, z)), r = dv ? divQ(m, n) : mulQ(m, n), p = lg(m), k = lg(n), rv = dv ? p - k : p + k, s = dv ? p - k : p, n2 = q.n2 != null ? toQ(q.n2) : null, k2 = n2 ? lg(n2) : null, f = dv ? r : m, r2 = n2 ? mulQ(f, n2) : null, s2 = q.off ? p - 1 : null;
      const at = [0, k].concat(n2 ? [k2] : []), a = num ? 0 : Math.min(...at) - .45, z = num ? 1 : Math.max(...at) + .45, on = [0, p, rv].concat(n2 ? [s + k2] : []), A = num ? 0 : Math.min(...on, s + Math.min(...at), 0) - .45, Z = num ? 1 : Math.max(...on, s + Math.max(...at)) + .45;
      return { num, b, dec, dv, m, n, r, p, k, rv, s, s2, n2, k2, r2, f, up:[a, z], lo:[A, Z], v0:Math.min(A, a, s + a, s2 == null ? A : s2) - .02, v1:Math.max(Z, z, s + z) + .02 };
    }
    if(q.tab === 2){
      const b = toQ(q.b), dec = decOf(b);
      if(q.law === "res"){ if(q.res === "self") return { b, dec, x:toQ(q.m), n:powQ(b, +q.m), p:+q.m }; const m = toQ(q.m), e = q.res === "inv" ? null : exLog(b, m), p = e ? qv(e) : logV(b, m); return { b, dec, m, e, p, r:q.res === "rec" ? Q(m.d, m.n) : q.res === "root" ? rootQ(m, 2) : m }; }
      const m = toQ(q.m), p = exLog(b, m), R = { b, dec, m, p }; if(q.law === "pow"){ R.k = q.k; R.r = powQ(m, q.k); R.e = mulQ(p, Q(q.k)); } else { R.n = toQ(q.n); R.y = exLog(b, R.n); R.r = q.law === "prod" ? mulQ(m, R.n) : divQ(m, R.n); R.e = exLog(b, R.r); }
      if(q.use){ const g = toQ(q.use[0]), lv = logV(b, g), f = q.law === "pow" ? null : toQ(q.use[1]), w = q.law === "pow" ? null : qv(exLog(b, f)), to = q.law === "pow" ? powQ(g, q.use[1]) : q.law === "prod" ? mulQ(g, f) : divQ(g, f), tv = logV(b, to); R.u = { g, lv, f, w, to, tv, k:q.law === "pow" ? q.use[1] : null, d:q.law === "pow" ? dpFor(Array(q.use[1]).fill(lv), tv, qv(b) === 10 ? 3 : 2) : qv(b) === 10 ? 3 : 2 }; }
      return R;
    }
    if(q.tab === 3){
      const b = q.b && !/[a-z]/.test(q.b) ? toQ(q.b) : q.b || "a", dec = typeof b !== "string" && decOf(b);
      if(q.kind === "one"){ const T = q.t.map(([c, n]) => ({ c, a:Math.abs(c), n:Q(n), v:logV(b, n) * c })), N = T.reduce((s, z) => mulQ(s, powQ(z.n, z.c)), Q1), e = exLog(b, N); let at = 0, lo = 0, hi = 0; T.forEach(z => { at += z.v; lo = Math.min(lo, at); hi = Math.max(hi, at); }); const nv = q.t.reduce((s, [c, n]) => s + c * n, 0); return { b, dec, T, N, e, v:qv(e), v0:Math.min(0, Math.floor(lo + 1e-9)), v1:Math.max(1, Math.ceil(hi - 1e-9)), bad:nv > 0 && nv !== qv(N) ? Q(nv) : null }; }
      if(q.kind === "pq"){ const L2 = Math.log(2), L3 = Math.log(3); return { b:"a", A:q.pq.map(z => { const n = toQ(z); let p = 0, t = 0, x = n.n, y = n.d; while(x % 2 === 0){ x /= 2; p++; } while(x % 3 === 0){ x /= 3; t++; } while(y % 2 === 0){ y /= 2; p--; } while(y % 3 === 0){ y /= 3; t--; } return { n, p, q:t, v:p * L2 + t * L3 }; }), L2, L3 }; }
      if(q.kind === "bad"){ const m = Q(q.m), p = exLog(b, m); if(q.bad === "pow") return { b, dec, m, p, k:q.k, t:mulQ(p, Q(q.k)), w:exLog(b, Q(q.m * q.k)) }; const n = Q(q.n), y = exLog(b, n); return q.bad === "sum" ? { b, dec, m, n, p, y, t:exLog(b, Q(q.m + q.n)), w:addQ(p, y) } : { b, dec, m, n, p, y, t:divQ(p, y), w:exLog(b, divQ(m, n)) }; }
      const F = q.ex.map(([n, c]) => ({ n:/[a-z]/.test(n) ? n : toQ(n), c, a:Math.abs(c), e:/[a-z]/.test(n) ? n === b ? Q1 : null : exLog(b, toQ(n)) })); return { b, dec, F };
    }
    if(q.tab === 4){
      if(q.kind === "gr"){ const c = GR0[q.c], f = toQ(String(r6(1 + q.r / 100))), t = toQ(c.to), v = logV(f, t); return { c, f, t, v, n:Math.ceil(v), grow:q.r > 0 }; }
      const b = toQ(q.b), dec = decOf(b);
      if(q.kind === "lx") return { b, dec, e:Q(q.e), n:powQ(b, q.e), x:addQ(powQ(b, q.e), Q(-(q.sh || 0))) };
      if(q.kind === "px"){ const n = toQ(q.n), e = exLog(b, n); return { b, dec, n, e, x:addQ(e, Q(-(q.sh || 0))) }; }
      if(q.kind === "bx") return { b, dec, e:Q(q.e), n:powQ(b, q.e), x:b };
      if(q.kind === "law"){ const c = Q(q.c), rh = q.r != null ? Q(q.r) : powQ(b, q.e); return { b, dec, c, rh, e:q.e != null ? Q(q.e) : null, x:q.s > 0 ? divQ(rh, c) : mulQ(rh, c) }; }
      const n = toQ(q.n), v = logV(b, n), lo = Math.floor(v); return { b, dec, n, v, lo, hi:lo + 1, lb:Math.log10(qv(b)), ln:Math.log10(qv(n)), co:q.co || 1 };
    }
    const c = SC[q.c], IT = k => typeof k === "number" ? { nm:"a reading of " + vs(k, 1), v:k, ic:"dot" } : { nm:TH[k][0], v:TH[k][1], ic:TH[k][2] }, a = IT(q.a); let z = q.z != null ? IT(q.z) : null, st, t;
    if(z){ st = r6((z.v - a.v) * c.dir / c.per); t = Math.pow(10, st); } else { t = q.from || q.two; st = Math.log10(t); z = { nm:q.two ? `${W10(q.two)} together` : "the other one", v:r6(a.v + c.dir * c.per * Math.round(st * 100) / 100), ic:a.ic, un:1 }; }
    const R = { c, a, z, st, t, whole:Math.abs(st - Math.round(st)) < 1e-9 }; if(q.cmp){ const C2 = SC[q.cmp[0]], [, u, w] = q.cmp.map((k, i) => i ? { nm:TH[k][0], v:TH[k][1], ic:TH[k][2] } : k); R.m = { c:C2, a:u, z:w, st:r6((w.v - u.v) * C2.dir / C2.per) }; R.m.t = Math.pow(10, R.m.st); } return R;
  }
  const addQ = (a, b) => Q(a.n * b.d + b.n * a.d, a.d * b.d), W10 = n => ["no", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten"][n] || String(n);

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



  /* ================= relate/slide.js: two rulers that slide, and lengths laid end to end (25 Dec 2026, the Logarithms series) =================
     After logs.js. On these rulers equal steps multiply, so sliding one along by the length of 8 multiplies everything on it by 8.
     The first length is orange, the second is teal, and a number is blue.
       slrS   one ruler: its numbers are the powers of a base, or (num) 1, 2, 3 … 10, 20 … as on a slide rule · d 1 below the shared edge, −1 above it · s how far it has slid
       ordS   an ordinary ruler, where every step adds 1
       lenS   a length, from step a to step b, with its name
       hairS  the line that is read through both rulers
       barsS  lengths laid end to end on a ruler: forwards, and back again underneath for one that is taken away
       dpFor  how many decimal places to print, so that the rounded lengths add up as printed ================= */
  const C1L = COL.step, C2L = COL.tealD;
  /* o = { b, num, dec, s, a, z its two ends in steps, must: steps that are always numbered, hot(v), fill, o, lab(v) its own numbers, z0 the layer, cut: where it stops being drawn } */
  function slrS(sp, key, F, Y, h, d, o){
    const u = G.u, s = o.s || 0, op = o.o == null ? 1 : o.o, z = o.z0 || 1, X = v => F.X(v + s), pad = o.pad == null ? u * .5 : o.pad, x0 = X(o.a) - pad, xe = X(o.z) + pad, cut = o.cut != null && xe > o.cut, x1 = cut ? o.cut : xe, y0 = d > 0 ? Y : Y - h, T = (v, l) => X(v) > x1 ? "" : `M${f1(X(v))} ${f1(Y)}v${f1(d * l)}`; let t = "", m = "";
    const N = [];   // { v, T, r rank }
    if(o.num){
      for(let k = Math.floor(o.a + 1e-9); k <= Math.ceil(o.z - 1e-9); k++) for(let i = 10; i < 100; i++){ const v = k + Math.log10(i / 10); if(v < o.a - 1e-9 || v > o.z + 1e-9) continue; const w = i % 10 === 0, half = i % 5 === 0, gap = F.s * (Math.log10(i + 1) - Math.log10(i)); if(w){ t += T(v, h * .26); N.push({ v, T:vs(r6(Math.pow(10, k) * i / 10)), r:i === 10 ? 1 : 2 }); } else if(half && gap * 5 > 5 || gap > 4.2) m += T(v, half ? h * .19 : h * .12); }
    }
    else for(let i = Math.ceil(o.a - 1e-6); i <= Math.floor(o.z + 1e-6); i++){ t += T(i, h * .26); N.push({ v:i, T:tT(powQ(o.b, i), o.dec), r:i === 0 ? 1 : 3 + Math.abs(i) * .01 }); }
    (o.must || []).forEach(([v, T1]) => { const f = N.find(q => Math.abs(q.v - v) < 1e-6); if(f) f.r = 0; else if(v >= o.a - 1e-6 && v <= o.z + 1e-6) N.push({ v, T:T1, r:0, x:1 }); });
    sp.push(rawS(key, `${rect(x0, y0, x1 - x0, h, u * .32, o.fill || "#fefce8", o.line || "#e3d8a3", 1.6)}<path d="M${f1(x0 + u * .15)} ${f1(Y)}H${f1(x1 - u * .15)}" stroke="${COL.line}" stroke-width="2"/><path d="${m}" stroke="${COL.soft}" stroke-width="1.3"/><path d="${t}" stroke="${COL.line}" stroke-width="2"/>`, { z, o:op, fi:[0, .01] }));
    const fN = o.fs || clamp(h * .46, u * .98, u * 1.2), L = [], ym = Y + d * h * .62; N.sort((p, q) => p.r - q.r);
    N.forEach(n => {
      const fr = /^\^\{(\d+)\}\u2044_\{(\d+)\}$/.exec(n.T), f = fr ? fN * .84 : fN, w = fr ? Math.max(txW(fr[1], f), txW(fr[2], f)) : txW(n.T, f), x = X(n.v); if(cut && x + w / 2 + u * .35 > x1) return; if(L.some(q => Math.abs(q.x - x) < (q.w + w) / 2 + u * .22)) return; L.push({ x, w }); const id = key + "n" + Math.round(n.v * 1e4), hot = o.hot && o.hot(n.v), c = n.x ? COL.unk : COL.start;
      if(fr){ const g = h * .2; txc(sp, id + "a", x, ym - g, fr[1], f, { c, o:op, z:z + 1 }); txc(sp, id + "b", x, ym + g, fr[2], f, { c, o:op, z:z + 1 }); sp.push(rawS(id + "f", `<path d="M${f1(x - w * .56)} ${f1(ym)}h${f1(w * 1.12)}" stroke="${c}" stroke-width="1.5"/>`, { z:z + 1, o:op })); } else txc(sp, id, x, ym, n.T, f, { c, o:op, z:z + 1 });
      if(hot) ringB(sp, id + "r", x - w / 2 - u * .3, ym - h * (fr ? .4 : .31), w + u * .6, h * (fr ? .8 : .6), COL.start, { o:op });
    });
    return { x0, x1, y0, y1:y0 + h };
  }
  function ordS(sp, key, F, Y, h, d, o){
    const u = G.u, s = o.s || 0, op = o.o == null ? 1 : o.o, x0 = F.X(o.a + s) - u * .8, x1 = F.X(o.z + s) + u * .8, y0 = d > 0 ? Y : Y - h; let t = ""; for(let i = o.a; i <= o.z; i++) t += `M${f1(F.X(i + s))} ${f1(Y)}v${f1(d * h * .26)}`;
    sp.push(rawS(key, `${rect(x0, y0, x1 - x0, h, u * .32, "#f1f5f9", "#cbd5e1", 1.6)}<path d="M${f1(x0 + u * .15)} ${f1(Y)}H${f1(x1 - u * .15)}${t}" stroke="${COL.line}" stroke-width="2"/>`, { z:1, o:op, fi:[0, .01] }));
    for(let i = o.a; i <= o.z; i++){ const T = vs(i), x = F.X(i + s), ym = Y + d * h * .62; txc(sp, key + "n" + i, x, ym, T, u * 1.02, { c:COL.line, o:op, z:2 }); if(o.hot && o.hot(i)) ringB(sp, key + "r" + i, x - u * .62, ym - h * .31, u * 1.24, h * .6, COL.start, { o:op }); }
  }
  /* o = { t how much of it is drawn, o, up the name above it, fs, w a white band behind the name } */
  function lenS(sp, key, F, y, a, b, lab, c, o){
    o = o || {}; const t = o.t == null ? 1 : o.t, op = o.o == null ? 1 : o.o; if(t <= .01 || op <= .01) return; const u = G.u, xa = F.X(a), xb = lerp(xa, F.X(b), t), d = Math.sign(xb - xa) || 1, z = Math.min(u * .55, Math.abs(xb - xa) * .45), e = u * .42;
    sp.push(rawS(key, `<path d="M${f1(xa)} ${f1(y - e)}v${f1(e * 2)}M${f1(xb)} ${f1(y - e)}v${f1(e * 2)}M${f1(xa)} ${f1(y)}H${f1(xb - d * z * .7)}" stroke="${c}" stroke-width="${Math.max(2.4, u * .16).toFixed(1)}" stroke-linecap="round" fill="none"/><path d="M${f1(xb - d * 1)} ${f1(y)}l${f1(-d * z)} ${f1(-z * .5)}v${f1(z)}z" fill="${c}"/>`, { z:2, o:op, fi:[0, .01] }));
    if(lab && t > .45){ const w0 = Math.abs(F.X(b) - xa), f = o.fs || u * .96, w = txW(lab, f, o.cls), xm = clamp((xa + F.X(b)) / 2, (o.x0 == null ? 0 : o.x0) + w / 2, (o.x1 == null ? G.W : o.x1) - w / 2); txc(sp, key + "t", xm, y + (o.up ? -1 : 1) * u * 1.02, lab, f, { c, o:op * seg(t, .45, .85), cls:o.cls || "mt" }); return { w, w0 }; }
  }
  /* o = { y0, y1 its ends, t } */
  function hairS(sp, key, x, y0, y1, o){ o = o || {}; const op = o.o == null ? 1 : o.o; if(op <= .01) return; sp.push(rawS(key, `<path d="M${f1(x)} ${f1(y0)}V${f1(y1)}" stroke="${o.c || COL.unk}" stroke-width="${Math.max(2.4, G.u * .15).toFixed(1)}" stroke-linecap="round" opacity=".85"/>`, { z:4, o:op })); }
  /* L = [{ v a length (less than 0: taken away), T its name, c, t how much of it is drawn, dash }] laid from step 0. Bars that go back are drawn on a row of their own above → where it ends */
  function barsS(sp, key, F, y, h, L, o){
    o = o || {}; const u = G.u, op = o.o == null ? 1 : o.o, gap = u * .4; let at = 0, row = 0, up = null;   // up: the last name that is above its bar
    L.forEach((z, i) => { const t = z.t == null ? 1 : z.t, a = at, b = at + z.v; at = b; if(z.v < 0 !== (i ? L[i - 1].v < 0 : false) || i && z.v < 0 !== L[i - 1].v < 0) row = z.v < 0 ? row + 1 : i ? row + 1 : 0; if(t <= .01) return; const xa = F.X(a), xb = lerp(xa, F.X(b), t), x = Math.min(xa, xb), w = Math.abs(xb - xa), yy = y - h - row * (h + gap), d = z.v < 0 ? -1 : 1, c = z.c || C1L, hd = Math.min(u * .7, w * .4);
      const P = d > 0 ? `M${f1(x)} ${f1(yy)}H${f1(x + w - hd)}L${f1(x + w)} ${f1(yy + h / 2)}L${f1(x + w - hd)} ${f1(yy + h)}H${f1(x)}Z` : `M${f1(x + w)} ${f1(yy)}H${f1(x + hd)}L${f1(x)} ${f1(yy + h / 2)}L${f1(x + hd)} ${f1(yy + h)}H${f1(x + w)}Z`;
      sp.push(rawS(key + i, `<path d="${P}" fill="${z.fill || (c === C2L ? "#ccfbf1" : c === COL.times ? "#ede9fe" : "#ffedd5")}" stroke="${c}" stroke-width="2"${z.dash ? ' stroke-dasharray="6 5"' : ""} stroke-linejoin="round"/>`, { z:2, o:op, fi:[0, .01] }));
      if(z.T && t > .5){ const W0 = Math.abs(F.X(b) - F.X(a)), f0 = u * 1.12, inn = txW(z.T, f0) < W0 - u * 1.1, f = inn ? f0 : u * 1.02, xm = (F.X(a) + F.X(b)) / 2 - (inn ? d * hd * .3 : 0), hw = txW(z.T, f) / 2, hit = !inn && up && up.row === row && xm - hw < up.r + u * .2; if(hit && up.T === z.T) return; const ty = inn ? yy + h / 2 : yy - f * .62 - (hit ? u * 1.1 : 0); if(!inn) up = { row, T:z.T, r:xm + hw }; txc(sp, key + "t" + i, xm, ty, z.T, f, { c, o:op * seg(t, .5, .9), z:3 }); }
    }); return { v:at, rows:row };
  }
  /* rounded lengths that add up as they are printed: 2 places, or 3, or 4 */
  function dpFor(A, tot, from){ const rd = (v, d) => Math.round(v * Math.pow(10, d)); for(const d of [from || 2, 3, 4, 2]) if(A.reduce((s, v) => s + rd(v, d), 0) === rd(tot, d)) return d; return 3; }
  const fx = (v, d) => (v < 0 ? MINUS : "") + Math.abs(v).toFixed(d);


  const LB = { reach(){}, open(){}, close(){}, isOpen:() => false };
  /* =====================================================================
     THE STEPS of each question
     ===================================================================== */
  const REVEAL = ["ord", "pred", "why", "all", "log", "look", "back", "fix", "one", "a", "sum", "word", "let", "mul", "rec", "law", "trap", "use", "say", "cmb", "pw", "val", "split", "down", "num", "fac", "pq", "nx", "find", "true", "idx", "x", "est", "both", "power", "div", "first", "join", "undo", "times", "en", "sent", "hide", "cmp", "two", "chk"];
  const pg = (k, id, a, b) => { const i = IDX[id]; return i == null || k < i ? 0 : k > i ? 1 : seg(G.e, a || 0, b == null ? 1 : b); };
  function stepsFor(add0, q, R, set){ ({ mul:stepsSlide, div:stepsSlide, num:stepsSlide, off:stepsOff, see:stepsSee, let:stepsLet, res:stepsRes, one:stepsOne, ex:stepsEx, pq:stepsPq, bad:stepsBad, lx:stepsLx, px:stepsPx, bx:stepsBx, law:stepsLaw, tk:stepsTk, gr:stepsGr, sc:stepsSc }[q.kind])(logAdd(add0, q), q, R, set); }
  const liveD = o => Object.assign({ dur:900, side:liveCard, sideKey:"live" }, o || {});
  const C1 = { c:1 }, isL = v => typeof v === "string", X_ = LV("x"), LINE = (h, o) => Object.assign({ h }, o || {}), E0 = EQ0, sup = s => `<sup>${s}</sup>`;
  const o2 = (R, c) => ({ dec:R.dec, c }), tms = n => n === 2 ? "twice" : `${W10(n)} times`, stp = n => `${vs(n)} ${Math.abs(n) === 1 ? "step" : "steps"}`, P_ = (n, d) => fx(n, d);
  /* a sum of steps, with brackets round the second one if it is negative */
  const sumH = (p, k, dv) => `${vs(p)} ${dv ? MINUS : "+"} ${k < 0 ? `(${vs(k)})` : vs(k)}`;
  const lg = (R, n, c) => LG0(R.b, n, o2(R, c)), pl = "&nbsp;+ ", mi_ = `&nbsp;${MINUS} `;

  /* ---------------- tab 1: slide to multiply ---------------- */
  function stepsSlide(add, q, R, set){
    const { b, dv, num } = R, B = tH(b, R.dec), nH = v => tH(v, R.dec), M = nH(R.m), N = nH(R.n), A = nH(R.r), op = dv ? "÷" : "×", F = nH(R.f), sw = q.l === "sweet", bk = !dv && (R.k < 0 || R.p < 0), one = Q1;
    if(q.ord){ const [a, c] = q.ord; add("ord", "First, two ordinary rulers", "On these, every step adds 1.", { ask:askD(`Slide the top ruler along by ${a}. What will be under its ${c}?`, [[vs(a + c), Yes(`${a}, and then ${c} more. Lengths laid end to end add.`)], [vs(a * c), `That is ${a} × ${c}. Go ${a} along, and then ${c} more.`], [vs(c), "That is where it was before it moved."]]) }); }
    if(num) add("look", "A ruler with more numbers on it", "One step of × 10, from 1 to 10. The other numbers go in between.", { ask:askD("Which gap on this ruler is wider?", [["From 1 to 2", Yes("that is × 2. From 8 to 9 is only × 1.125.")], ["From 8 to 9", "8 to 9 is only × 1.125, so it is a short step."], ["They are the same", "On an ordinary ruler they are. Here a gap shows what you multiply by."]]) });
    const pr = dv ? askD(`What will be under the top ruler’s 1?`, [[A, Yes(num ? `${M} ÷ ${N} = ${A}. The bottom number is always ${A} times the top one.` : `go back ${stp(R.k)} from ${M}.`)], [qv(R.m) > qv(R.n) ? tH(Q(R.m.n * R.n.d - R.n.n * R.m.d, R.m.d * R.n.d), R.dec) : nH(divQ(R.n, R.m)), qv(R.m) > qv(R.n) ? `That is ${M} ${MINUS} ${N}. On these rulers a length back divides.` : `That is ${N} ÷ ${M}. Go back from ${M}.`], num ? [nH(R.m), `That is above it now. The 1 moves back from there.`] : [nH(mulQ(R.r, b)), "Count the steps again. That is one too few."], [nH(mulQ(R.m, R.n)), `That is ${M} × ${N}. Which way is the 1 from the ${N}?`]])
      : askD(`What will be under the top ruler’s ${N}?`, [[A, Yes(num ? `${M} × ${N} = ${A}. The two lengths are laid end to end.` : R.k < 0 ? `go back ${stp(-R.k)} from ${M}.` : `it is ${stp(R.k)} past ${M}.`)], [tH(addQ(R.m, R.n), R.dec), `That is ${M} + ${N}. On these rulers a length along multiplies.`], num ? [nH(R.n), "That is where it was before it moved."] : [nH(mulQ(R.r, b)), "Count the steps again. That is one too many."], num ? [nH(addQ(R.r, Q(-1))), "Look at how far each number is from 1."] : [nH(divQ(R.r, b)), "Count the steps again. That is one too few."]]);
    add("pred", dv ? "Slide to divide" : num ? "Slide it along" : q.ord ? "Now every step multiplies" : "Slide to multiply", dv ? `Put the top ruler’s ${N} above ${M}.` : `${num ? "" : `Each step is × ${B}. `}Put the top ruler’s 1 above ${M}.`, { ask:Object.assign(pr, { ms:1700 }) });
    if(num){
      const d = dpFor(dv ? [R.p, -R.k] : [R.p, R.k], R.rv, 3), p = P_(R.p, d), k = P_(R.k, d), v = P_(R.rv, d);
      add("why", "Measure the lengths", "The log key on a calculator gives the distance from 1.", { ask:askD(`${E0(`${LG0(b, R.m, { dec:true })} ≈ ${p}`)} and ${E0(`${LG0(b, R.n, { dec:true })} ≈ ${k}`)}. What is ${LG(b, R.r, { dec:true })}?`, [[v, Yes(dv ? `one length, minus the other.` : `one length, and then the other.`)], [P_(R.p * R.k, d), dv ? `That is ${p} × ${k}. Subtract the second length.` : `That is ${p} × ${k}. The lengths are laid end to end.`], [dv ? P_(R.p + R.k, d) : P_(Math.abs(R.p - R.k) < .001 ? R.p : Math.abs(R.p - R.k), d), dv ? "To divide, subtract the second length." : "The second length goes on from the end of the first."]]), w:[LINE(E0(`<b class="cStep">${p}</b> ${dv ? MINUS : "+"} <b class="cTeal">${k}</b> = ${v}`), { gate:"why" }), LINE(E0(`${M} ${op} ${N} = <b class="cStart">${A}</b>`), { ans:true, gate:"why" })] });
    }
    else {
      const w1 = R.p * R.k, tot = R.rv; add("why", "Count the steps", dv ? `The top ruler’s ${N} is above ${M}.` : `The top ruler’s 1 is above ${M}.`, { ask:dv ? askD(`From 1 to ${M} is ${stp(R.p)}. Come back ${stp(R.k)}. How far from 1 is that?`, [[stp(tot), Yes(`${sumH(R.p, R.k, 1)} = ${vs(tot)}.`)], [R.p % R.k === 0 && R.p / R.k !== tot ? stp(R.p / R.k) : stp(R.p + R.k), R.p % R.k === 0 && R.p / R.k !== tot ? `That is ${vs(R.p)} ÷ ${vs(R.k)}. Lengths add and subtract.` : "That goes on. To divide, come back."], [stp(tot + 1), "Count the jumps, not the marks."], [stp(R.p + R.k), "That goes on. To divide, come back."]])
        : askD(`From 1 to ${M} is ${stp(R.p)}. Then ${stp(R.k)} more. How far from 1 is that?`, [[stp(tot), Yes(`${sumH(R.p, R.k)} = ${vs(tot)}. Lengths laid end to end add.`)], [stp(w1), `That is ${vs(R.p)} × ${R.k < 0 ? `(${vs(R.k)})` : vs(R.k)}. The second length goes on from the end of the first, so add.`], [stp(tot + 1), "Count the jumps, not the marks."], [stp(tot - 1), "Count the jumps again."]]), w:[LINE(E0(`<b class="cStep">${vs(R.p)}</b> ${dv ? MINUS : "+"} <b class="cTeal">${R.k < 0 ? `(${vs(R.k)})` : vs(R.k)}</b> = ${vs(tot)} <span class="nmL">steps</span>`), { gate:"why" }), LINE(E0(`${M} ${op} ${N} = <b class="cStart">${A}</b>`), { ans:true, gate:"why" })] });
    }
    if(R.n2){ const N2 = nH(R.n2), T2 = nH(R.r2);
      if(!dv) add("all", "Leave the ruler where it is", `The 1 is still above ${M}.`, { ask:askD(`What is under the top ruler’s ${N2}?`, [[T2, Yes(`every number on the top ruler is above ${M} times itself.`)], [tH(addQ(R.m, R.n2), R.dec), `That is ${M} + ${N2}.`], [nH(R.r), `That is under the ${N}.`], [nH(mulQ(R.r2, num ? Q(1, 2) : b)), "Look straight down from it."], [N2, "That is the number on the top ruler. Read the one under it."]]), w:[LINE(E0(`${M} × ${N2} = ${T2}`), { gate:"all" })] });
      else { const cands = [[R.m, R.n2], [R.n, R.n2], [R.r2, R.n], [R.m, R.r], [R.r2, mulQ(R.n2, num ? Q(2) : b)], [mulQ(R.r2, num ? Q(2) : b), R.n2], [mulQ(R.m, num ? Q(2) : b), R.n], [mulQ(R.m, num ? Q(3) : mulQ(b, b)), R.n]].filter(([x, y]) => !sameQ(x, y) && !sameQ(divQ(x, y), R.r)).map(([x, y]) => [`${nH(x)} ÷ ${nH(y)}`, `That is ${tH(divQ(x, y), R.dec)}, not ${A}.`]); add("all", "Look at the other pairs", "Every number on the top ruler is above another one.", { ask:askD("Which other division has the same answer?", [[`${T2} ÷ ${N2}`, Yes(`${N2} is above ${T2}. Every pair on the rulers gives ${A}.`)], ...cands]), w:[LINE(E0(`${T2} ÷ ${N2} = ${A}`), { gate:"all" })] }); } }
    if(!sw || num) add("log", "Say it with logarithms", "The distance from 1 is the logarithm.", { ask:askD("Which sentence do the rulers show?", [[E0(`${lg(R, R.r)} = ${lg(R, R.m)} ${dv ? MINUS : "+"} ${lg(R, R.n)}`), Yes(dv ? "the whole length, minus the second one." : "the two lengths make the whole length.")], Math.abs((dv ? R.p / R.k : R.p * R.k) - R.rv) < 1e-9 ? null : [E0(`${lg(R, R.r)} = ${lg(R, R.m)} ${op} ${lg(R, R.n)}`), dv ? "The lengths are subtracted. They aren’t divided." : "The lengths are laid end to end. They aren’t multiplied."], dv ? [E0(`${lg(R, R.r)} = ${lg(R, R.n)} ${MINUS} ${lg(R, R.m)}`), `The other way round: start with the length of ${M}.`] : sameQ(addQ(R.m, R.n), R.r) ? null : [E0(`${lg(R, R.r)} = ${LG0(b, null, o2(R)).replace("?", "")}(${M} + ${N})`), `The rulers show ${M} × ${N}, not ${M} + ${N}.`], [E0(`${lg(R, R.r)} = ${lg(R, R.m)} ${dv ? "+" : MINUS} ${lg(R, R.n)}`), dv ? "To divide, come back." : "The second length goes on from the end of the first."], dv ? null : [E0(`${lg(R, R.r)} = ${lg(R, R.m)} ÷ ${lg(R, R.n)}`), "The lengths are laid end to end. They aren’t divided."]]), w:[LINE(E0(`${lg(R, R.r, 1)} = ${lg(R, R.m, 1)} ${dv ? MINUS : "+"} ${lg(R, R.n, 1)}`), { gate:"log" })] });
    add("live", "Explore", "Slide the top ruler. Then drag the line to read a pair.", liveD());
  }
  function stepsOff(add, q, R, set){
    const { b, m, n, r } = R, M = tH(m), N = tH(n), A = tH(r), low = divQ(r, T10), L = tH(low, true), sm = addQ(m, n), d = dpFor([R.p, R.k], R.rv, 3), p = P_(R.p, d), k = P_(R.k, d);
    add("pred", "Slide it along", `Put the top ruler’s 1 above ${M}.`, { ask:Object.assign(askD(`Where will its ${N} be?`, [["Off the end", Yes(`${M} × ${N} is more than 10, and this ruler stops at 10.`)], [`Above ${tH(sm)}`.replace(/Above (1\d)/, "Just past the end, at $1"), `That is ${M} + ${N}. On these rulers a length along multiplies.`], ["Above 10", `${M} × ${tH(divQ(T10, m), true)} is 10.`]]), { ms:1700 }) });
    add("back", "Slide it back one whole step", `Put its 10 above ${M} instead of its 1.`, { ask:Object.assign(askD(`Going back one whole step is ÷ 10. What is under the ${N} now?`, [[L, Yes(`${M} × ${N} ÷ 10 = ${L}.`)], [A, `That was off the end. We have gone back a step of × 10.`], [tH(addQ(low, Q1), true), `Look straight down from the ${N}.`]]), { ms:1700 }) });
    add("fix", "Put the step back", "We went back one step of × 10 to fit it on.", { ask:askD(`So what is ${M} × ${N}?`, [[A, Yes(`${L} × 10 = ${A}.`)], [L, "That is after dividing by 10."], [tH(mulQ(r, T10)), "We only went back one step, so × 10 once."]]), w:[LINE(E0(`${M} × ${N} = <b class="cStart">${A}</b>`), { ans:true, gate:"fix" })] });
    add("why", "Measure the lengths", `${E0(`${LG0(b, m)} ≈ ${p}`)} and ${E0(`${LG0(b, n)} ≈ ${k}`)}.`, { ask:askD(`Together they are ${P_(R.rv, d)}. What does the 1 at the front tell you?`, [["The answer is from 10 to 100", Yes("one whole step of × 10, and then a bit more.")], ["The answer starts with 1", `The part after the point gives the digits. The whole number gives the size.`], ["The answer is less than 10", "Less than one whole step would start with 0."]]), w:[LINE(E0(`<b class="cStep">${p}</b> + <b class="cTeal">${k}</b> = ${P_(R.rv, d)}`), {})] });
    add("live", "Explore", "Slide the top ruler. Then drag the line to read a pair.", liveD());
  }

  /* ---------------- tab 2: the laws ---------------- */
  const a_ = LV("a"), m_ = LV("m"), n_ = LV("n"), y_ = LV("y"), k_ = LV("k"), LA = t => `<span class="lg">log</span><sub>${a_}</sub>\u202f${t}`, br = t => `(${t})`, frL = (u, d) => FR(u, d);
  const LAWH = { prod:() => E0(`${LA(br(m_ + n_))} = ${LA(m_)} + ${LA(n_)}`), quot:() => E0(`${LA(br(frL(m_, n_)))} = ${LA(m_)} ${MINUS} ${LA(n_)}`), pow:() => E0(`${LA(br(m_ + sup(k_)))} = ${k_}\u2009${LA(m_)}`), rec:() => E0(`${LA(br(frL("1", X_)))} = ${MINUS}${LA(X_)}`), root:() => E0(`${LA(RAD(X_))} = ${FR("1", "2")}\u2009${LA(X_)}`), self:() => E0(`${LA(br(a_ + sup(X_)))} = ${X_}`), inv:() => E0(`${a_}${sup(LA(X_))} = ${X_}`) };
  const LAWN = { prod:"The logarithm of a product", quot:"The logarithm of a quotient", pow:"The logarithm of a power", rec:"The logarithm of a reciprocal", root:"The logarithm of a square root", self:"The logarithm of a power of the base", inv:"A power that is a logarithm" };
  const IXH = { prod:() => E0(`${a_}${sup(X_)} × ${a_}${sup(y_)} = ${a_}${sup(`${X_} + ${y_}`)}`), quot:() => E0(`${a_}${sup(X_)} ÷ ${a_}${sup(y_)} = ${a_}${sup(`${X_} ${MINUS} ${y_}`)}`), pow:() => E0(`(${a_}${sup(X_)})${sup(k_)} = ${a_}${sup(k_ + X_)}`) };
  /* what is written in the Law Book when the law is reached */
  const lawEx = () => { const q = S.q, R = S.R, t = v => tT(v, R.dec).replace(/\^\{(\d+)\}\u2044_\{(\d+)\}/, "$1/$2"), L = v => `log_${t(R.b)} ${t(v)}`; return q.law === "prod" ? `${L(R.r)} = ${L(R.m)} + ${L(R.n)}` : q.law === "quot" ? `${L(R.r)} = ${L(R.m)} ${MINUS} ${L(R.n)}` : `${L(R.r)} = ${q.k} × ${L(R.m)}`; };
  const opW = { prod:"multiply", quot:"divide" }, opS = { prod:"×", quot:"÷" }, opL = { prod:"+", quot:MINUS };
  function useStep(add, q, R){
    const u = R.u; if(!u) return; const d = u.d, G1 = tH(u.g), TO = tH(u.to, true), oD = { dec:true }, oC = { dec:true, c:1 }, lv = P_(u.lv, d), tv = P_(u.tv, d);
    if(q.law === "pow") add("use", "Use it", `${TO} = ${G1}${sup(u.k)}.`, { ask:askD(`${E0(`${lg(R, u.g)} ≈ ${lv}`)}. What is ${LG(R.b, u.to, oD)}?`, [[tv, Yes(`${u.k} × ${lv} = ${P_(u.k * Math.round(u.lv * Math.pow(10, d)) / Math.pow(10, d), d)}.`)], [P_(Math.pow(+u.lv.toFixed(d), u.k), d), `That is ${lv}${sup(u.k)}. The power comes to the front and multiplies.`], [P_(+u.lv.toFixed(d) + u.k, d), `That is ${lv} + ${u.k}. The same length is laid down ${tms(u.k)}.`]]), w:[LINE(E0(`${LG0(R.b, u.to, oC)} = ${u.k} × ${lg(R, u.g, 1)} ≈ ${tv}`), { gate:"use" })] });
    else { const pr = q.law === "prod", FH = tH(u.f, R.dec), w = vs(u.w), sg = opL[q.law]; add("use", "Use it", `${TO} = ${G1} ${opS[q.law]} ${FH}, and ${E0(`${lg(R, u.f)} = ${w}`)}.`, { ask:askD(`${E0(`${lg(R, u.g)} ≈ ${lv}`)}. What is ${LG(R.b, u.to, oD)}?`, [[tv, Yes(`${lv} ${sg} ${w} = ${tv}.`)], [P_(pr ? +u.lv.toFixed(d) * u.w : +u.lv.toFixed(d) / u.w, d), pr ? `That is ${lv} × ${w}. Multiply the numbers, but add the logarithms.` : `That is ${lv} ÷ ${w}. Divide the numbers, but subtract the logarithms.`], [P_(pr ? +u.lv.toFixed(d) + qv(u.f) : u.w - +u.lv.toFixed(d), d), pr ? `Add the logarithm of ${FH}, which is ${w}.` : `Subtract the logarithm of ${FH}. Start with ${lv}.`]]), w:[LINE(E0(`${LG0(R.b, u.to, oC)} = ${lg(R, u.g, 1)} ${sg} ${lg(R, u.f, 1)} ≈ ${tv}`), { gate:"use" })] }); }
  }
  /* numbers first, and then the law in words */
  function stepsSee(add, q, R, set){
    const { b, m, n, r } = R, B = tH(b, R.dec), M = tH(m, R.dec), RR = tH(r, R.dec), p = R.p.n, e = R.e.n;
    if(q.law === "pow"){
      const K = q.k; add("a", "How long is it?", `Each step along the ruler is × ${B}.`, { ask:askD(`What is ${LG(b, m, o2(R))}?`, [[vs(p), Yes(`${eqPW(b, R.p, m, o2(R))}.`)], [vs(p + 1), "Count the jumps from 1, not the marks."], [tH(divQ(m, b)) === vs(p) ? M : tH(divQ(m, b)), "A logarithm counts steps from 1."], [M, "That is where you land. How many steps is it?"], ["0", `That is ${LG(b, Q1)}.`]]), w:[LINE(eqLG(b, R.p, m, o2(R, 1)), { gate:"a" })] });
      add("sum", "The same length again and again", `${M}${sup(K)} = ${Array(K).fill(M).join(" × ")}, and that is ${RR}.`, { ask:askD(`So how long is ${LG(b, r, o2(R))}?`, [[vs(e), Yes(`${W10(K)} lengths of ${p}: ${K} × ${p} = ${e}.`)], [vs(p + K), `That is ${p} + ${K}. The length ${p} is laid down ${tms(K)}.`], [vs(Math.pow(p, K)), `That is ${p}${sup(K)}. Lengths laid end to end add: ${Array(K).fill(p).join(" + ")}.`], [RR, "That is where you land. How many steps is it?"], [vs(e + 1), "Count the jumps, not the marks."]], { ms:1600 }), w:[LINE(E0(`${lg(R, r, 1)} = <b class="cStep">${e}</b>`), { gate:"sum" })] });
      add("word", "What happened to the power?", "Look at the power in the number, and at the steps.", { ask:askD(`${E0(`${LG0(b, null, o2(R)).replace("?", "")}(${M}${sup(K)})`)} is the same as`, [[E0(`${K} × ${lg(R, m)}`), Yes("the power comes to the front and multiplies.")], K + p === e ? null : [E0(`${K} + ${lg(R, m)}`), `That is ${K} + ${p} = ${K + p}, not ${e}.`], Math.pow(p, K) === e ? null : [E0(`(${lg(R, m)})${sup(K)}`), `That is ${p}${sup(K)} = ${Math.pow(p, K)}, not ${e}.`], [E0(`${lg(R, m)} ÷ ${K}`), `That is ${p} ÷ ${K}. The length is laid down ${tms(K)}.`], [lg(R, m), `That is ${p}, only one of the lengths.`]]), w:[LINE(E0(`${LG0(b, null, o2(R, 1)).replace(/\?/, "")}(${M}${sup(K)}) = ${K} × ${lg(R, m, 1)}`), { gate:"word" })] });
    }
    else {
      const N = tH(n, R.dec), y = R.y.n, pr = q.law === "prod", sg = opL[q.law];
      add("a", "How long is each one?", `Each step along the ruler is × ${B}.`, { ask:askD(`What are ${LG(b, m, o2(R))} and ${LG(b, n, o2(R))}?`, [[`${p} and ${y}`, Yes(`${eqPW(b, R.p, m, o2(R))} and ${eqPW(b, R.y, n, o2(R))}.`)], [`${p + 1} and ${y + 1}`, "Count the jumps from 1, not the marks."], [`${tH(divQ(m, b))} and ${tH(divQ(n, b))}`, `That is dividing by ${B}. A logarithm counts steps from 1.`], [`${M} and ${N}`, "Those are the numbers. How many steps from 1 is each one?"], ["0 and 0", "That is for the number 1. How many steps is it from 1?"]]), w:[LINE(eqLG(b, R.p, m, o2(R, 1)), { gate:"a" }), LINE(eqLG(b, R.y, n, o2(R, 1)), { gate:"a" })] });
      add("sum", pr ? "Lay them end to end" : "Subtract one", `${M} ${opS[q.law]} ${N} = ${RR}.`, { ask:askD(`So what is ${LG(b, r, o2(R))}?`, [[E0(`${p} ${sg} ${y} = ${e}`), Yes(pr ? "one length, and then the other." : "one length, and then come back the other.")], (pr ? p * y === e : p / y === e) ? null : [pr ? E0(`${p} × ${y} = ${p * y}`) : E0(`${p} ÷ ${y} = ${tH(Q(p, y))}`), pr ? "The lengths are laid end to end, so they add." : "The second length is subtracted. It isn’t divided."], [pr ? E0(`${p} ${MINUS} ${y} = ${vs(p - y)}`) : E0(`${p} + ${y} = ${p + y}`), pr ? "The second length goes on from the end of the first." : "To divide, come back."], [E0(`${M} ${opS[q.law]} ${N} = ${RR}`), "That is where you land. The logarithm is how many steps it is."]], { ms:1500 }), w:[LINE(eqLG(b, R.e, r, o2(R, 1)), { gate:"sum" })] });
      add("word", "What happened?", `${M} ${opS[q.law]} ${N} for the numbers. ${E0(`${p} ${sg} ${y}`)} for the logarithms.`, { ask:askD(`When you ${opW[q.law]} the numbers, what do the logarithms do?`, [[pr ? "They add" : "They subtract", Yes(pr ? "a logarithm is a length, and the lengths are laid end to end." : "a logarithm is a length, and one is taken off the other.")], [pr ? "They multiply" : "They divide", "That is what the numbers do. Look at the steps."], ["They stay the same", "Look at the steps."]]), w:[LINE(E0(`${LG0(b, null, o2(R, 1)).replace(/\?/, "")}(${M} ${opS[q.law]} ${N}) = ${lg(R, m, 1)} ${sg} ${lg(R, n, 1)}`), { gate:"word" })] });
    }
    add("law", "It works for any numbers", "", { dur:1300, tipNow:() => `This is a law: ${LAWN[q.law].replace(/^The/, "the")}.`, say:q.law === "pow" ? `The logarithm of a power: the power <b>multiplies</b> the logarithm.` : q.law === "prod" ? "The logarithm of a product is the <b>sum</b> of the logarithms." : "The logarithm of a quotient is the <b>difference</b> of the logarithms.", w:[LINE(LAWH[q.law](), { ans:true })] });
    trapStep(add, q, R, set); useStep(add, q, R); add("live", "Explore", "Change the numbers and watch the lengths.", liveD());
  }
  /* the mistake that looks like a law */
  function trapStep(add, q, R, set){
    if(!set.what || q.law === "res") return; const { b, m, n } = R, L0 = LG0(b, null, o2(R)).replace("?", ""), M = tH(m, R.dec);
    if(q.law === "pow"){ const K = q.k, v = powQ(R.p, K); if(sameQ(v, R.e)) return; add("trap", "Careful", "Where is the power?", { ask:askD(`What is ${E0(`(${lg(R, m)})${sup(K)}`)}?`, [[tH(v), Yes(`work out the logarithm first: ${R.p.d > 1 ? br(tH(R.p)) : tH(R.p)}${sup(K)}. The law is only for a power <b>inside</b> the logarithm.`)], [tH(R.e), `That is ${E0(`${L0}(${M}${sup(K)})`)}. Here the whole logarithm is raised to the power ${K}.`], [tH(addQ(R.p, Q(K))), `That is ${tH(R.p)} + ${K}.`]]) }); return; }
    const N = tH(n, R.dec), pr = q.law === "prod", r_ = R.r, s = pr ? addQ(m, n) : addQ(m, Q(-n.n, n.d)), sv = qv(s) > 0 ? logV(b, s) : null; if(sv == null || sameQ(s, r_)) return; const near = P_(sv, 2);
    add("trap", "Careful", `Is there a law for ${E0(`${L0}(${M} ${pr ? "+" : MINUS} ${N})`)}?`, { ask:askD(`${E0(`${L0}(${M} ${pr ? "+" : MINUS} ${N})`)} is`, [[E0(`${lg(R, s)}${exLog(b, s) ? ` = ${tH(exLog(b, s))}` : ` ≈ ${near}`}`), Yes(`work out the ${pr ? "sum" : "difference"} first. There is no law that splits it up.`)], [E0(`${lg(R, m)} ${pr ? "+" : MINUS} ${lg(R, n)}`), `That is ${tH(R.e)}, and it goes with ${M} ${opS[q.law]} ${N}.`], [E0(`${lg(R, m)} ${pr ? "×" : "÷"} ${lg(R, n)}`), "That isn’t a law. Work out the brackets first."]]) });
  }
  /* any numbers: from the index law, line by line */
  function stepsLet(add, q, R, set){
    const { b, m, n, r } = R, pr = q.law === "prod", pw = q.law === "pow", sg = opL[q.law], M = tH(m, R.dec), aX = a_ + sup(X_), aY = a_ + sup(y_), join = pr ? m_ + n_ : pw ? m_ + sup(k_) : E0(`${m_} ÷ ${n_}`);
    add("let", "Give the logarithms names", pw ? `Let ${E0(`${LA(m_)} = ${X_}`)}.` : `Let ${E0(`${LA(m_)} = ${X_}`)} and ${E0(`${LA(n_)} = ${y_}`)}.`, { ask:askD(`Write ${m_} as a power.`, [[E0(`${m_} = ${aX}`), Yes(`${X_} steps of × ${a_} land on ${m_}.`)], [E0(`${m_} = ${X_}${sup(a_)}`), `The base stays the base. It is ${a_}.`], [E0(`${m_} = ${a_}${X_}`), "A logarithm is a power, not something to multiply by."]]), w:[LINE(E0(`${LA(m_)} = ${X_}`)), ...(pw ? [] : [LINE(E0(`${LA(n_)} = ${y_}`))]), LINE(E0(`${m_} = ${aX}`), { gate:"let" }), ...(pw ? [] : [LINE(E0(`${n_} = ${aY}`), { gate:"let" })])] });
    const T = pw ? `(${aX})${sup(k_)}` : `${aX} ${opS[q.law]} ${aY}`, right = pw ? a_ + sup(k_ + X_) : a_ + sup(`${X_} ${sg} ${y_}`);
    add("mul", pw ? "Raise it to a power" : pr ? "Multiply the two powers" : "Divide the two powers", "Use an index law.", { ask:askD(`${E0(`${pw ? m_ + sup(k_) : pr ? m_ + n_ : `${m_} ÷ ${n_}`} = ${T}`)}. What is that?`, [[E0(right), Yes(pw ? "to raise a power to a power, multiply the indices." : pr ? "to multiply powers with the same base, add the indices." : "to divide powers with the same base, subtract the indices.")], [pw ? E0(`${a_}${sup(`${X_} + ${k_}`)}`) : pr ? E0(`${a_}${sup(X_ + y_)}`) : E0(`${a_}${sup(`${X_} ÷ ${y_}`)}`), pw ? "Add the indices when you multiply two powers. Here it is the same power again and again." : pr ? `${a_}${sup(X_)} × ${a_}${sup(y_)} is ${X_} factors and then ${y_} more.` : "Subtract the indices. Don’t divide them."], [pw ? E0(`${a_}${sup(X_ + sup(k_))}`) : pr ? E0(`(${a_}²)${sup(`${X_} + ${y_}`)}`.replace("²", sup("2"))) : E0(`1${sup(`${X_} ${MINUS} ${y_}`)}`), pw ? `(${a_}²)${sup("3")} is ${a_}${sup("6")}: the indices multiply.`.replace("²", sup("2")) : `The base stays ${a_}.`]]), w:[LINE(E0(`${pw ? m_ + sup(k_) : pr ? m_ + n_ : `${m_} ÷ ${n_}`} = ${right}`), { gate:"mul" })] });
    add("rec", "Say it as a logarithm", "The logarithm is the power.", { ask:askD(`So what is ${E0(LA(br(pw ? m_ + sup(k_) : pr ? m_ + n_ : `${m_} ÷ ${n_}`)))}?`, [[E0(pw ? k_ + X_ : `${X_} ${sg} ${y_}`), Yes("read the power.")], [E0(right), "That is the number. The logarithm is only the power."], [E0(pw ? `${X_}${sup(k_)}` : pr ? X_ + y_ : `${X_} ÷ ${y_}`), "Look at the power in the last line."]]), w:[LINE(E0(`${LA(br(pw ? m_ + sup(k_) : pr ? m_ + n_ : `${m_} ÷ ${n_}`))} = ${pw ? k_ + X_ : `${X_} ${sg} ${y_}`}`), { gate:"rec" })] });
    add("law", "Put the logarithms back", "", { dur:1300, tipNow:() => pw ? `${X_} is ${E0(LA(m_))}.` : `${X_} is ${E0(LA(m_))}, and ${y_} is ${E0(LA(n_))}.`, say:q.law === "pow" ? `The logarithm of a power: the power <b>multiplies</b> the logarithm.` : pr ? "The logarithm of a product is the <b>sum</b> of the logarithms." : "The logarithm of a quotient is the <b>difference</b> of the logarithms.", w:[LINE(LAWH[q.law](), { ans:true })] });
    const L0 = LG0(b, null, o2(R)).replace("?", ""), e = R.e; add("chk", "Check it with numbers", pw ? `Try ${E0(`${L0}(${M}${sup(q.k)})`)}.` : `Try ${E0(`${L0}(${M} ${opS[q.law]} ${tH(n, R.dec)})`)}.`, { ask:pw ? askD(`${E0(`${lg(R, m)} = ${tH(R.p)}`)}. What does the law say?`, [[E0(`${q.k} × ${tH(R.p)} = ${tH(e)}`), Yes(`${M}${sup(q.k)} = ${tH(r)}, and ${eqLG(b, e, r, o2(R))}.`)], sameQ(addQ(R.p, Q(q.k)), e) ? null : [E0(`${q.k} + ${tH(R.p)} = ${tH(addQ(R.p, Q(q.k)))}`), "The power multiplies the logarithm."], sameQ(powQ(R.p, q.k), e) ? null : [E0(`${R.p.d > 1 ? br(tH(R.p)) : tH(R.p)}${sup(q.k)} = ${tH(powQ(R.p, q.k))}`), "The power multiplies the logarithm. It doesn’t stay as a power."], [E0(`${tH(R.p)} ÷ ${q.k} = ${tH(divQ(R.p, Q(q.k)))}`), "The power multiplies the logarithm. It doesn’t divide it."], [E0(`${tH(R.p)} ${MINUS} ${q.k} = ${tH(addQ(R.p, Q(-q.k)))}`), "The power multiplies the logarithm."]]) : askD(`${E0(`${lg(R, m)} = ${tH(R.p)}`)} and ${E0(`${lg(R, n)} = ${tH(R.y)}`)}. What does the law say?`, [[E0(`${tH(R.p)} ${sg} ${tH(R.y)} = ${tH(e)}`), Yes(`${M} ${opS[q.law]} ${tH(n, R.dec)} = ${tH(r, R.dec)}, and ${eqLG(b, e, r, o2(R))}.`)], sameQ(pr ? mulQ(R.p, R.y) : divQ(R.p, R.y), e) ? null : [E0(`${tH(R.p)} ${opS[q.law]} ${tH(R.y)} = ${tH(pr ? mulQ(R.p, R.y) : divQ(R.p, R.y))}`), pr ? "The law adds the logarithms." : "The law subtracts one logarithm from the other."], [E0(`${tH(R.p)} ${pr ? MINUS : "+"} ${tH(R.y)} = ${tH(pr ? addQ(R.p, negQ(R.y)) : addQ(R.p, R.y))}`), pr ? "The law adds the logarithms." : "Divide the numbers, subtract the logarithms."], [E0(`${tH(R.p)} ${pr ? "÷" : "×"} ${tH(R.y)} = ${tH(pr ? divQ(R.p, R.y) : mulQ(R.p, R.y))}`), pr ? "The law adds the logarithms." : "The law subtracts one logarithm from the other."]]), w:[LINE(eqLG(b, e, r, o2(R, 1)), { gate:"chk" })] });
    trapStep(add, q, R, set); useStep(add, q, R); add("live", "Explore", "Change the numbers and watch the lengths.", liveD());
  }
  /* results that come from the laws, or straight from what a logarithm is */
  function stepsRes(add, q, R, set){
    const { b } = R, B = tH(b, R.dec), rs = q.res;
    if(rs === "rec" || rs === "root"){
      const rec = rs === "rec", M = tH(R.m), P1 = tH(R.e), RR = tH(R.r), F1 = rec ? FR("1", X_) : RAD(X_), pwr = rec ? `${MINUS}1` : FR("1", "2"), ev = rec ? negQ(R.e) : mulQ(R.e, Q(1, 2));
      add("say", rec ? "Write it as a power" : "Write the root as a power", rec ? `${FR("1", X_)} is the reciprocal of ${X_}.` : `${RAD(X_)} × ${RAD(X_)} = ${X_}.`, { ask:askD(`${F1} is which power of ${X_}?`, [[E0(`${X_}${sup(pwr)}`), Yes(rec ? "a power of −1 is the reciprocal." : `two of them multiply to make ${X_}, and ${FR("1", "2")} + ${FR("1", "2")} = 1.`)], [E0(rec ? `${MINUS}${X_}` : `${X_}${sup("2")}`), rec ? `That is the opposite of ${X_}. A reciprocal is 1 over it.` : "That is the square, not the square root."], [E0(rec ? `${X_}${sup(FR("1", "2"))}` : `${X_}${sup(MINUS + "1")}`), rec ? "That is the square root." : "That is the reciprocal."]]), w:[LINE(E0(`${F1} = ${X_}${sup(pwr)}`), { gate:"say" })] });
      add("rec", "Use the law for a power", LAWH.pow() + ".", { ask:askD(`So what is ${E0(LA(rec ? br(F1) : F1))}?`, [[E0(rec ? `${MINUS}${LA(X_)}` : `${FR("1", "2")}\u2009${LA(X_)}`), Yes(rec ? `the power ${MINUS}1 comes to the front.` : `the power ${FR("1", "2")} comes to the front.`)], [E0(rec ? FR("1", LA(X_)) : RAD(LA(X_))), rec ? "That is 1 over the logarithm. Bring the power to the front instead." : "That is the root of the logarithm. Bring the power to the front instead."], [E0(rec ? `${LA(X_)} ${MINUS} 1` : `2\u2009${LA(X_)}`), rec ? `The power multiplies. ${MINUS}1 × ${LA(X_)}.` : `The power is ${FR("1", "2")}, not 2.`]]), w:[LINE(LAWH[rs](), { ans:true, gate:"rec" })] });
      add("chk", "Look at it on a ruler", `${eqLG(b, R.e, R.m)}.`, { ask:askD(`So what is ${rec ? LG(b, R.r) : E0(`${LG0(b, null).replace("?", "")}${RAD(M)}`)}?`, [[tH(ev), Yes(rec ? `the same length, the other way: ${eqPW(b, ev, R.r)}.` : `half the length: ${eqPW(b, ev, R.r)}.`)], [rec ? tH(Q(R.e.d, R.e.n)) : tH(rootQ(R.e, 2) || addQ(R.e, Q(-1))), rec ? `That is 1 over ${P1}. Go the same length back from 1.` : `Halve the length ${P1}.`], [rec ? P1 : tH(mulQ(R.e, Q(2))), rec ? `That is ${M}. ${RR} is less than 1.` : `That is ${LG(b, mulQ(R.m, R.m))}.`], rec ? null : [RR, `That is ${RAD(M)} itself. How many steps from 1 is it?`]]), w:[LINE(eqLG(b, ev, R.r, C1), { gate:"chk" })] });
      if(set.what) add("two", rec ? "Another way to see it" : "The same idea again", rec ? "Use the law for a quotient." : "A cube root is a power too.", { ask:rec ? askD(`${E0(`${LA(br(F1))} = ${LA("1")} ${MINUS} ${LA(X_)}`)}. What is ${E0(LA("1"))}?`, [["0", Yes(`no steps from 1. So it is 0 ${MINUS} ${LA(X_)}.`)], ["1", `${E0(`${LA(a_)} = 1`)}. One is 0 steps from itself.`], [E0(a_), "That is the base."]]) : askD(`What is the logarithm of the cube root of ${X_}?`, [[E0(`${FR("1", "3")}\u2009${LA(X_)}`), Yes(`the cube root is ${X_}${sup(FR("1", "3"))}.`)], [E0(`3\u2009${LA(X_)}`), `That is ${E0(LA(br(X_ + sup("3"))))}.`], [E0(`${LA(X_)} ${MINUS} 3`), "The power multiplies the logarithm."]]) });
    }
    else if(rs === "self"){
      const n = tH(R.n), P1 = R.p; add("say", "What is it asking?", "Read the small number first.", { ask:askD(`What does ${E0(`${LG0(b, null).replace("?", "")}(${B}${sup(P1)})`)} ask?`, [[`What power of ${B} is ${B}${sup(P1)}?`, Yes("and you can see the power already.")], [`What is ${B} × ${P1}?`, "A logarithm asks for a power."], [`What is ${B}${sup(P1)}?`, `That is ${n}. The logarithm is the power.`]]) });
      add("rec", "So what is it?", `Start at 1, and take ${P1} steps of × ${B}.`, { ask:askD(`${E0(`${LG0(b, null).replace("?", "")}(${B}${sup(P1)})`)} =`, [[vs(P1), Yes(`${P1} steps out, and then count them: ${P1}.`)], [n, `That is ${B}${sup(P1)}, where you land.`], [vs(P1 * b.n), `That is ${B} × ${P1}.`]]), w:[LINE(E0(`${LG0(b, null, C1).replace("?", "")}(${B}${sup(P1)}) = <b class="cStep">${P1}</b>`), { gate:"rec" })] });
      add("law", "It works for any power", "", { dur:1100, tipNow:() => "Raising to a power and taking the logarithm undo each other.", say:`${LAWH.self()}<br>One undoes the other.`, w:[LINE(LAWH.self(), { ans:true })] });
      add("two", "Two special ones", "Use the same rule.", { ask:askD(`What are ${E0(LA(a_))} and ${E0(LA("1"))}?`, [["1 and 0", Yes(`${a_} is ${a_}${sup("1")}, and 1 is ${a_}${sup("0")}.`)], ["0 and 1", "The other way round. How many steps from 1 to 1?"], [E0(`${a_}`) + " and 1", "Those are the numbers. The logarithm is the power."]]), w:[LINE(`${E0(`${LA(a_)} = 1`)} <span class="and">and</span> ${E0(`${LA("1")} = 0`)}`, { gate:"two" })] });
      if(set.what) add("trap", "Careful", "The base has to match.", { ask:askD(`What is ${E0(`<span class="lg">log</span><sub>4</sub>\u202f(2${sup("6")})`)}?`, [["3", Yes(`the bases are different. 2${sup("6")} is 4${sup("3")}.`)], ["6", "That needs base 2. How many steps of × 4 is it?"], ["12", `The power 6 comes to the front, and ${E0(`<span class="lg">log</span><sub>4</sub>\u202f2 = ${FR("1", "2")}`)}.`]]) });
    }
    else {
      const M = tH(R.m), sv = P_(R.p, 2); add("say", "Look at the power", `The power is a logarithm: ${LG(b, R.m)}.`, { ask:askD(`What does ${LG(b, R.m)} mean?`, [[`The power of ${B} that gives ${M}`, Yes(`it is about ${sv}, but you don’t need to know that.`)], [`${M} ÷ ${B}`, "A logarithm is a power."], [`${B}${sup(M)}`, `Here ${M} is the number, not the power.`]]) });
      add("rec", "So what is it?", `Take ${LG(b, R.m)} steps of × ${B} from 1.`, { ask:askD(`${E0(`${B}${sup(lg(R, R.m))}`)} =`, [[M, Yes(`that is how many steps it takes to get to ${M}.`)], [sv, "That is the power. Now raise the base to it."], [vs(b.n * R.m.n), `That is ${B} × ${M}.`]]), w:[LINE(E0(`<b class="cTimes">${B}</b>${sup(lg(R, R.m, 1))} = <b class="cStart">${M}</b>`), { gate:"rec" })] });
      add("law", "It works for any number", "", { dur:1100, tipNow:() => "Taking the logarithm and raising to a power undo each other.", say:`${LAWH.inv()}<br>One undoes the other.`, w:[LINE(LAWH.inv(), { ans:true })] });
      if(set.what) add("two", "With a number in front", "Bring it inside first.", { ask:askD(`What is ${E0(`${B}${sup(`2\u2009${lg(R, Q(3))}`)}`)}?`, [["9", Yes(`${E0(`2\u2009${lg(R, Q(3))} = ${lg(R, Q(9))}`)}, so it is 3${sup("2")}.`)], ["6", `The 2 becomes a power: 3${sup("2")}.`], ["3", `That is ${E0(`${B}${sup(lg(R, Q(3)))}`)}, without the 2.`]]) });
    }
    add("live", "Explore", "Change the numbers and watch the lengths.", liveD());
  }

  /* ---------------- tab 3: make it one logarithm ---------------- */
  const coH = c => c === 1 ? "" : `${c}\u2009`, termsH = (R, c) => R.T.map((z, i) => `${i ? ` ${z.c < 0 ? MINUS : "+"} ` : z.c < 0 ? MINUS : ""}${coH(z.a)}${lg(R, z.n, c)}`).join(""), insH = (T, one) => T.map((z, i) => `${i ? ` ${z.c < 0 ? "÷" : "×"} ` : ""}${tH(z.n)}${z.a > 1 && !one ? sup(z.a) : ""}`).join("");
  function stepsOne(add, q, R, set){
    const { b, T, N, e } = R, B = tH(b, R.dec), L0 = LG0(b, null, o2(R)).replace("?", ""), NN = tH(N, R.dec), two = T.length === 2, pwT = T.find(z => z.a > 1), sum = T.map((z, i) => `${i ? ` ${z.c < 0 ? MINUS : "+"} ` : ""}${tH(z.n)}${z.a > 1 ? sup(z.a) : ""}`).join(""), t0 = T[0];
    if(!pwT && q.l === "sweet") add("look", "Can you do it one at a time?", `Is ${tH(t0.n)} a whole number of steps of × ${B}?`, { ask:askD(`Where is ${LG(b, t0.n, o2(R))}?`, (() => { const v = t0.v, f = Math.floor(v); return [[`Between ${f} and ${f + 1}`, Yes(`${tH(t0.n)} is between ${tH(powQ(b, f), R.dec)} and ${tH(powQ(b, f + 1), R.dec)}, so it isn’t whole. The other one isn’t either.`)], [`Exactly ${f + 1}`, `${eqPW(b, Q(f + 1), powQ(b, f + 1), o2(R))}.`], [`Between ${f + 1} and ${f + 2}`, `${tH(powQ(b, f + 1), R.dec)} is ${stp(f + 1)}, and that is more than ${tH(t0.n)}.`]]; })()) });
    if(pwT){ const c = pwT.a, n = pwT.n, r = powQ(n, c); add("pw", "Bring the number in front inside", "Use the law for a power.", { ask:askD(`${E0(`${c}\u2009${lg(R, n)}`)} is the same as`, [[LG(b, r, o2(R)), Yes(`the ${c} becomes a power: ${tH(n)}${sup(c)} = ${tH(r)}.`)], [LG(b, mulQ(n, Q(c)), o2(R)), `That is ${c} × ${tH(n)}. The ${c} becomes a power.`], [LG(b, addQ(n, Q(c)), o2(R)), `That is ${tH(n)} + ${c}. The ${c} becomes a power.`]]), w:[LINE(E0(`${c}\u2009${lg(R, n, 1)} = ${lg(R, r, 1)}`), { gate:"pw" })] }); }
    const T2 = T.map(z => ({ c:Math.sign(z.c), a:1, n:powQ(z.n, z.a) })), hasM = T.some(z => z.c < 0), hasP = T.filter(z => z.c > 0).length > 1, giv = T2.map((z, i) => `${i ? ` ${z.c < 0 ? MINUS : "+"} ` : ""}${lg(R, z.n)}`).join(""), ns = T2.reduce((s, z) => addQ(s, z.c < 0 ? negQ(z.n) : z.n), Q(0)), flip = T2.reduce((s, z, i) => i === 0 ? z.n : z.c < 0 ? mulQ(s, z.n) : hasM ? mulQ(s, z.n) : divQ(s, z.n), Q1);
    add("cmb", "Make it one logarithm", hasM && hasP ? "Adding goes with multiplying. Subtracting goes with dividing." : hasM ? "Subtracting logarithms goes with dividing the numbers." : "Adding logarithms goes with multiplying the numbers.", { ask:askD(`${E0(giv)} =`, [[E0(`${L0}(${insH(T2)})`), Yes(`that is ${LG(b, N, o2(R))}.`)], sameQ(ns, N) ? null : qv(ns) > 0 ? [E0(`${L0}(${T2.map((z, i) => `${i ? ` ${z.c < 0 ? MINUS : "+"} ` : ""}${tH(z.n)}`).join("")})`), hasM ? "Subtract the logarithms, but divide the numbers." : "Add the logarithms, but multiply the numbers."] : [E0(`${L0}(${T2.slice().reverse().map((z, i) => `${i ? " ÷ " : ""}${tH(z.n)}`).join("")})`), "The one that is subtracted is what you divide by."], [E0(T2.map((z, i) => `${i ? ` ${z.c < 0 ? "÷" : "×"} ` : ""}${lg(R, z.n)}`).join("")), "The law changes what you do to the numbers. It doesn’t multiply or divide the logarithms."], two ? [E0(`${L0}(${tH(T2[0].n)} ${hasM ? "×" : "÷"} ${tH(T2[1].n)})`), hasM ? "Subtracting goes with dividing." : "Adding goes with multiplying."] : null]), w:[LINE(E0(termsH(R, 1))), LINE(E0(`= ${lg(R, N, 1)}`), { gate:"cmb" })] });
    const ev = e; add("val", "Now work it out", `How many steps of × ${B} from 1 to ${NN}?`, { ask:askD(`What is ${LG(b, N, o2(R))}?`, [[tH(ev), Yes(`${eqPW(b, ev, N, o2(R))}.`)], ev.d > 1 ? [tH(divQ(N, b)), `That is ${NN} ÷ ${B}. ${NN} is the square root of ${B}.`] : [qv(ev) < 0 ? tH(negQ(ev)) : tH(addQ(ev, Q1)), qv(ev) < 0 ? `${NN} is less than 1, so the steps go back.` : "Count the jumps from 1, not the marks."], ev.d > 1 ? [tH(Q(ev.d, ev.n)), `${eqPW(b, Q(ev.d, ev.n), powQ(b, ev.d))}.`] : [tH(divQ(N, b), R.dec), `That is ${NN} ÷ ${B}. Count the steps.`], [B, `${B} is the base.`], [NN, "That is where you land. How many steps is it?"], ["0", "That is the logarithm of 1."]], { ms:1700 }), w:[LINE(E0(`= <b class="cStep">${tH(ev)}</b>`), { ans:true, gate:"val" })] });
    if(set.what && R.bad && two && !pwT){ const s = R.bad, sv = logV(b, s), ex = exLog(b, s), ad = !hasM; add("trap", "A tempting mistake", `Someone writes ${E0(`${L0}(${sum}) = ${lg(R, s)}`)}.`, { ask:askD(`Is ${LG(b, s, o2(R))} the same?`, [[`No, it is ${ex ? tH(ex) : `about ${P_(sv, 2)}`}`, Yes(`${ad ? "adding the numbers doesn’t add" : "subtracting the numbers doesn’t subtract"} the lengths.`)], ["Yes, it is the same", `The whole length lands on ${NN}, not on ${tH(s)}.`], [`No, it is ${tH(Q(s.n, b.n * s.d))}`, `That is ${tH(s)} ÷ ${B}. A logarithm counts steps.`]]) }); }
    add("live", "Explore", "Find two numbers whose logarithms make a whole number.", liveD());
  }
  /* pull a product apart. F = [{ n a number or a letter, c its power, a that without the sign, e its logarithm when it is known }] */
  const fac1 = (z, p) => `${isL(z.n) ? LV(z.n) : tH(z.n)}${p !== 0 && z.a > 1 ? sup(z.a) : ""}`, inEx = F => { const U = F.filter(z => z.c > 0), D = F.filter(z => z.c < 0), T = L => L.map(z => fac1(z)).join(""); return D.length ? FR(U.length ? T(U) : "1", T(D)) : T(U); };
  function stepsEx(add, q, R, set){
    const { b, F } = R, bH = isL(b) ? LV(b) : tH(b, R.dec), lb = `<span class="lg">log</span><sub>${bH}</sub>\u202f`, whole = `${lb}${F.some(z => z.c < 0) ? br(inEx(F)) : br(inEx(F))}`, hasD = F.some(z => z.c < 0), t1 = z => `${lb}${z.a > 1 ? br(fac1(z)) : fac1(z)}`, S1 = (f, sg) => F.map((z, i) => `${i ? ` ${sg ? sg(z) : z.c < 0 ? MINUS : "+"} ` : ""}${f(z)}`).join(""), pwT = F.find(z => z.a > 1), kn = F.find(z => z.e), kv = kn ? qv(kn.e) : 0, KH = kn ? tH(kn.e) : "", dn = z => `${z.a > 1 ? `${z.a}\u2009` : ""}${lb}${fac1(z, 0)}`, fin = z => z.e ? tH(z.e) : dn(z);
    add("split", "Pull it apart", `Inside: ${E0(inEx(F))}.`, { ask:askD(`${E0(whole)} =`, [[E0(S1(t1)), Yes(hasD ? "dividing the numbers subtracts the logarithms." : "multiplying the numbers adds the logarithms.")], [E0(S1(t1, z => hasD ? z.c < 0 ? "+" : MINUS : "×")), hasD ? "The one underneath is subtracted." : "The numbers multiply. The logarithms add."], [E0(S1(t1, z => hasD ? "÷" : MINUS)), hasD ? "The numbers divide. The logarithms subtract." : "Nothing is being divided here."]]), w:[LINE(E0(whole)), LINE(E0(`= ${S1(t1)}`), { gate:"split" })] });
    if(pwT){ const p = fac1(pwT, 0); add("down", "Bring the power to the front", `Use the law for a power.`, { ask:askD(`${E0(t1(pwT))} =`, [[E0(dn(pwT)), Yes("the power multiplies the logarithm.")], [E0(`(${lb}${p})${sup(pwT.a)}`), `Only ${p} is raised to the power, not the whole logarithm.`], [E0(`${lb}(${pwT.a}${p})`), `That is ${pwT.a} times ${p}, not a power of ${p}.`]]), w:[LINE(E0(`= ${S1(dn)}`), { gate:"down" })] }); }
    if(kn){ const self = isL(b); add("num", "Work out the part you know", self ? "One step from 1 is the base." : `One part has no letter in it.`, { ask:askD(`What is ${E0(lb + fac1(kn))}?`, [[KH, Yes(self ? `one step of × ${bH} lands on ${bH}.` : `${eqPW(b, kn.e, kn.n, o2(R))}.`)], self ? ["0", `${E0(`${lb}1`)} is 0.`] : [tH(divQ(kn.n, b)), `That is ${fac1(kn)} ÷ ${bH}. Count the steps.`], self ? [bH, "That is the base. The logarithm is the power."] : [tH(addQ(kn.e, Q1)), "Count the jumps from 1, not the marks."], self ? null : [tH(mulQ(kn.n, b), R.dec), `That is ${fac1(kn)} × ${bH}. Count the steps.`]]), w:[LINE(E0(`= ${S1(fin)}`), { ans:true, gate:"num" })] }); }
    if(set.what){ const x = F.find(z => isL(z.n) && z.n !== b); if(x && !isL(b)){ const cv = kv * (kn.c < 0 ? -1 : 1), XV = 4, tot = XV * x.c + cv; add("chk", "Try a value", `Suppose ${E0(`${lb}${LV(x.n)} = ${XV}`)}.`, { ask:askD(`Then what is ${E0(whole)}?`, [[vs(tot), Yes(`${x.a > 1 ? `${x.a} × ${XV}` : XV} ${cv < 0 ? MINUS : "+"} ${Math.abs(cv)}.`.replace(/^/, F[0] === x ? "" : ""))], [vs(XV * x.c * Math.abs(cv)), "The two parts add or subtract. They don’t multiply."], [vs(x.a > 1 ? Math.pow(XV, x.a) + cv : XV * x.c - cv), x.a > 1 ? `${x.a} × ${XV}, not ${XV}${sup(x.a)}.` : "Look at the sign."]]) }); } }
    add("live", "Explore", "Find two numbers whose logarithms make a whole number.", liveD());
  }
  /* write it with p and q */
  const p_ = LV("p"), q_ = LV("q"), pqH = z => { const t = (c, l) => c === 0 ? "" : `${Math.abs(c) === 1 ? "" : Math.abs(c)}${l}`; const A = [[z.p, p_], [z.q, q_]].filter(w => w[0]).sort((x, y) => (x[0] < 0) - (y[0] < 0)); return A.map((w, i) => `${i ? ` ${w[0] < 0 ? MINUS : "+"} ` : w[0] < 0 ? MINUS : ""}${t(w[0], w[1])}`).join(""); };
  const facW = z => { const f = (c, n) => c ? `${n}${c > 1 ? sup(c) : ""}` : "", U = [f(Math.max(0, z.p), 2), f(Math.max(0, z.q), 3)].filter(Boolean), D = [f(Math.max(0, -z.p), 2), f(Math.max(0, -z.q), 3)].filter(Boolean); return `${U.join(" × ") || "1"}${D.length ? ` ÷ ${D.length > 1 ? `(${D.join(" × ")})` : D[0]}` : ""}`; };
  function stepsPq(add, q, R, set){
    const [A, C] = R.A, NN = tH(A.n), w1 = { p:A.q, q:A.p }; 
    add("fac", "Break it into 2s and 3s", `We know ${E0(`${LA("2")} = ${p_}`)} and ${E0(`${LA("3")} = ${q_}`)}.`, { ask:askD(`Which one makes ${NN}?`, [[E0(facW(A)), Yes(`that is ${NN}.`)], [E0(facW(w1)), `That is ${vs(Math.pow(2, w1.p) * Math.pow(3, w1.q))}.`], [E0(`${NN - 2} + 2`.replace(/^NaN/, "")), "We need a product, because the laws turn products into sums."]]), w:[LINE(E0(`${NN} = ${facW(A)}`), { gate:"fac" })] });
    add("pq", "Use the laws", `${E0(`${NN} = ${facW(A)}`)}.`, { ask:askD(`So ${E0(LA(NN))} =`, [[E0(pqH(A)), Yes("the powers come to the front, and the product is a sum.")], [E0(`${A.p > 1 ? p_ + sup(A.p) : p_}${A.q > 1 ? q_ + sup(A.q) : q_}`), "That multiplies the logarithms. A product turns into a sum."], [E0(pqH(w1)), `Look at how many 2s and how many 3s there are.`]]), w:[LINE(E0(`${LA(NN)} = ${pqH(A)}`), { ans:true, gate:"pq" })] });
    const cN = tH(C.n), opp = { p:-C.p, q:-C.q }, allNeg = C.p < 0 && C.q < 0; add("nx", "Now a fraction", `Write ${cN} with 2s and 3s.`, { ask:askD(`What is ${E0(LA(cN))}?`, [[E0(pqH(C)), Yes(`${cN} = ${facW(C)}, and dividing subtracts.`)], [allNeg ? E0(`${p_} ${MINUS} ${q_}`) : E0(FR(q_, p_)), allNeg ? `Both 2 and 3 are underneath, so both are subtracted.` : "The numbers divide. The logarithms subtract."], [E0(pqH(opp)), allNeg ? `That is ${E0(LA("6"))}. ${cN} is less than 1.` : "The one underneath is subtracted."]]), w:[LINE(E0(`${LA(cN)} = ${pqH(C)}`), { gate:"nx" })] });
    if(set.what) add("trap", "What can’t you do?", "Only 2s and 3s, multiplied and divided.", { ask:askD(`Which one can’t be written with ${p_} and ${q_}?`, [[E0(LA("5")), Yes("5 is 2 + 3, but there is no law for a sum.")], [E0(LA("24")), "24 = 2 × 2 × 2 × 3."], [E0(LA(tH(Q(9, 4)))), `${tH(Q(9, 4))} = 3 × 3 ÷ (2 × 2).`]]) });
    add("live", "Explore", "Find two numbers whose logarithms make a whole number.", liveD());
  }
  /* someone else's working, with one mistake in it */
  function stepsBad(add, q, R, set){
    const { b, m, n, p, y, t, w } = R, M = tH(m), N = n ? tH(n) : "", L0 = LG0(b, null).replace("?", ""), K = q.bad;
    const giv = K === "sum" ? `${L0}(${M} + ${N})` : K === "div" ? FR(lg(R, m), lg(R, n)) : `(${lg(R, m)})${sup(q.k)}`, line = K === "sum" ? `${lg(R, m)} + ${lg(R, n)}` : K === "div" ? `${L0}(${M} ÷ ${N})` : `${q.k}\u2009${lg(R, m)}`;
    add("find", "Is it right?", "Check each side by working it out.", { ask:askD(`Work out ${E0(giv)}.`, K === "sum" ? [[tH(t), Yes(`${M} + ${N} = ${tH(addQ(m, n))}, and ${eqLG(b, t, addQ(m, n))}.`)], [tH(w), `That is ${E0(line)}. Work out ${M} + ${N} first.`], [tH(mulQ(p, y)), "Work out the brackets first."]] : K === "div" ? [[tH(t), Yes(`it is ${tH(p)} ÷ ${tH(y)}.`)], [tH(w), `That is ${E0(line)}. Work out each logarithm first.`], [tH(addQ(p, negQ(y))) === tH(w) ? tH(mulQ(p, y)) : tH(addQ(p, negQ(y))), `Work out ${lg(R, m)} and ${lg(R, n)}, then divide.`]] : [[tH(powQ(p, q.k)), Yes(`the logarithm is ${tH(p)}, and ${tH(p)}${sup(q.k)} = ${tH(powQ(p, q.k))}.`)], [tH(t), `That is ${E0(line)}. Work out the logarithm first.`], [tH(addQ(p, Q(q.k))), `That is ${tH(p)} + ${q.k}.`]]), w:[LINE(E0(`${giv} = ${line}`), { until:"true" }), LINE(E0(`${giv} = <b class="cStep">${K === "pow" ? tH(powQ(p, q.k)) : tH(t)}</b>`), { gate:"find" })] });
    const other = K === "pow" ? t : w; add("true", "And the other side?", `Now the side that was written.`, { ask:askD(`Work out ${E0(line)}.`, K === "sum" ? [[tH(w), Yes(`${tH(p)} + ${tH(y)}. The two sides are different, so it isn’t true.`)], [tH(t), "That is the other side."], [tH(addQ(w, Q1)), `${eqLG(b, p, m)}.`]] : K === "div" ? [[tH(w), Yes(`${M} ÷ ${N} = ${tH(divQ(m, n))}. The two sides are different, so it isn’t true.`)], [tH(t), "That is the other side."], [tH(divQ(m, n)), `That is ${M} ÷ ${N}. Now take its logarithm.`]] : [[tH(t), Yes(`${q.k} × ${tH(p)}. The two sides are different, so it isn’t true.`)], [tH(powQ(p, q.k)), "That is the other side."], [tH(addQ(p, Q(q.k))), `${q.k} times the logarithm, not plus.`]]), w:[LINE(E0(`${line} = <b class="cStep">${tH(other)}</b>`), { gate:"true" })] });
    const fixs = K === "sum" ? [[E0(`${lg(R, m)} + ${lg(R, n)} = ${L0}(${M} × ${N})`), Yes("adding the logarithms goes with multiplying the numbers.")], [E0(`${lg(R, m)} + ${lg(R, n)} = ${L0}(${M} + ${N})`), `We have just seen that this is ${tH(w)} and ${tH(t)}.`], [E0(`${lg(R, m)} × ${lg(R, n)} = ${L0}(${M} × ${N})`), `The left side is ${tH(mulQ(p, y))} and the right side is ${tH(w)}.`]]
      : K === "div" ? [[E0(`${lg(R, m)} ${MINUS} ${lg(R, n)} = ${L0}(${M} ÷ ${N})`), Yes("subtracting the logarithms goes with dividing the numbers.")], [E0(`${lg(R, m)} ÷ ${lg(R, n)} = ${L0}(${M} ${MINUS} ${N})`), `The left side is ${tH(t)} and the right side is ${tH(exLog(b, Q(q.m - q.n)))}.`], [E0(`${lg(R, m)} ÷ ${lg(R, n)} = ${L0}(${M} ÷ ${N})`), `We have just seen that this is ${tH(t)} and ${tH(w)}.`]]
      : [[E0(`${L0}(${M}${sup(q.k)}) = ${q.k}\u2009${lg(R, m)}`), Yes("the power has to be on the number inside.")], [E0(`${L0}(${M}${sup(q.k)}) = (${lg(R, m)})${sup(q.k)}`), `The left side is ${tH(t)} and the right side is ${tH(powQ(p, q.k))}.`], [E0(`${L0}(${q.k} × ${M}) = ${q.k}\u2009${lg(R, m)}`), `The left side is ${w ? tH(w) : `about ${P_(logV(b, Q(q.k * q.m)), 2)}`} and the right side is ${tH(t)}.`]];
    add("fix", "What is the law really?", "Which of these is true?", { ask:askD("Choose the true one.", fixs), w:[LINE(fixs[0][0], { ans:true, gate:"fix" })] });
    add("live", "Explore", "Find two numbers whose logarithms make a whole number.", liveD());
  }
  /* ---------------- tab 4: solve it ---------------- */
  const xS = (sh, v) => sh ? `${v || X_} ${sh < 0 ? MINUS : "+"} ${Math.abs(sh)}` : v || X_, L10 = v => `<span class="lg">log</span><sub>10</sub>\u202f${v}`;
  function stepsLx(add, q, R, set){
    const { b, e, n, x } = R, B = tH(b, R.dec), N = tH(n), sh = q.sh || 0, ins = xS(sh), giv = E0(`${LG0(b, null, o2(R)).replace("?", "")}${sh ? br(ins) : ins} = ${e.n}`), k = e.n;
    add("idx", "Write it in index form", "The base stays the base. The logarithm is the power.", { ask:askD(`Which one says the same as ${giv}?`, [[E0(`${ins} = ${B}${sup(k)}`), Yes(`${W10(k)} steps of × ${B} from 1 land on ${ins}.`)], [E0(`${ins} = ${k}${sup(B)}`), `The base has to stay the base. It is ${B}.`], [E0(`${ins} = ${B} × ${k}`), "A power counts how many times you multiply."]]), w:[LINE(giv), LINE(E0(`${ins} = ${B}${sup(k)}`), { gate:"idx" })] });
    if(!sh) add("x", `Find ${X_}`, `Take ${k} steps of × ${B} from 1.`, { ask:askD(`What is ${X_}?`, [[N, Yes(`${[...Array(k + 1).keys()].map(i => tH(powQ(b, i))).join(", ")}.`)], [tH(mulQ(b, e)), `That is ${B} × ${k}.`], [tH(powQ(b, k - 1)), `That is ${W10(k - 1)} steps.`], [tH(powQ(e, b.n < 6 ? b.n : 2)), `The base is ${B}, not ${k}.`]], { ms:1600 }), w:[LINE(E0(`${X_} = ${N}`), { ans:true, gate:"x" })] });
    else { add("undo", "Work out the power", `${B}${sup(k)} is ${N}.`, { ask:Object.assign(askD(`${E0(`${ins} = ${N}`)}. What is ${X_}?`, [[tH(x), Yes(`${tH(x)} ${sh < 0 ? MINUS : "+"} ${Math.abs(sh)} = ${N}.`)], [N, `That is ${ins}, not ${X_}.`], [tH(addQ(n, Q(sh))), `${sh < 0 ? "Add" : "Subtract"} ${Math.abs(sh)} to undo it.`]]), { ms:1600 }), w:[LINE(E0(`${X_} = ${tH(x)}`), { ans:true, gate:"undo" })] }); }
    if(set.what) add("true", sh ? "What could go wrong?" : "What can go inside?", sh ? `Look inside the brackets: ${ins}.` : "Think about the ruler.", { ask:sh ? askD(`Which value of ${X_} would not work in ${E0(`${LG0(b, null).replace("?", "")}${br(ins)}`)}?`, [[tH(Q(-sh)), Yes(`then it is the logarithm of 0, and there isn’t one.`)], [tH(Q(-sh + 1)), `That is ${eqLG(b, Q(0), Q1)}, and that is fine.`], [tH(Q(100)), "Big numbers are fine."]]) : askD(`Can ${E0(`${LG0(b, null).replace("?", "")}${X_}`)} be negative?`, [[`Yes, when ${X_} is between 0 and 1`, Yes("those numbers are back from 1.")], [`Yes, when ${X_} is negative`, `No power of ${B} is negative.`], ["No, never", `${eqLG(b, Q(-1), Q(b.d, b.n))}.`]]) });
    add("live", "Explore", "Change both numbers. How many steps does it take?", liveD());
  }
  function stepsPx(add, q, R, set){
    const { b, n, e, x } = R, B = tH(b), N = tH(n), sh = q.sh || 0, ins = xS(sh), k = e.n, giv = E0(`${B}${sup(ins)} = ${N}`);
    add("pw", `Write ${N} as a power of ${B}`, `How many times can you divide ${N} by ${B} until you reach 1?`, { ask:askD(`${N} =`, [[E0(`${B}${sup(k)}`), Yes(`${W10(k)} steps from 1.`)], [E0(`${B}${sup(k + 1)}`), `That is ${tH(powQ(b, k + 1))}. Count the jumps, not the marks.`], [E0(`${B}${sup(tH(divQ(n, b)))}`), `${tH(divQ(n, b))} is ${N} ÷ ${B}. Count the steps.`], [E0(`${B}${sup(N)}`), `${N} is where you land. How many steps is it?`]], { ms:1600 }), w:[LINE(giv), LINE(E0(`${B}${sup(ins)} = ${B}${sup(k)}`), { gate:"pw" })] });
    add("x", `Find ${X_}`, "The bases are the same, so the powers are the same.", { ask:sh ? askD(`${E0(`${ins} = ${k}`)}. What is ${X_}?`, [[tH(x), Yes(`${B}${sup(`${tH(x)} + ${sh}`)} = ${N}.`)], [vs(k), `That is ${ins}, not ${X_}.`], [vs(k + sh), `Subtract ${sh} to undo it.`]]) : askD(`What is ${X_}?`, [[vs(k), Yes(`${B}${sup(k)} = ${N}.`)], [tH(divQ(n, b)), `That is ${N} ÷ ${B}.`], [N, "That is where you land. The power is the number of steps."], [vs(k + 1), "Count the jumps, not the marks."]]), w:[LINE(E0(`${X_} = ${tH(x)}`), { ans:true, gate:"x" })] });
    if(set.what) add("true", "Say it with a logarithm", "The unknown is a power.", { ask:askD(`Which one is ${sh ? ins : X_}?`, [[LG(b, n), Yes("a logarithm finds the power.")], [LG(n, b), `That asks what power of ${N} is ${B}.`], sameQ(divQ(n, b), Q(k)) ? [E0(`${N} × ${B}`), "A logarithm counts steps from 1."] : [E0(`${N} ÷ ${B}`), "Dividing once is only one step back."]]), w:[LINE(E0(`${sh ? ins : X_} = ${LG0(b, n)}`), { gate:"true" })] });
    add("live", "Explore", "Change both numbers. How many steps does it take?", liveD());
  }
  function stepsBx(add, q, R, set){
    const { b, e, n } = R, B = tH(b), N = tH(n), k = e.n, giv = E0(`<span class="lg">log</span><sub>${X_}</sub>\u202f${N} = ${k}`);
    add("idx", "Write it in index form", "The base stays the base. This time the base isn’t known.", { ask:askD(`Which one says the same as ${giv}?`, [[E0(`${X_}${sup(k)} = ${N}`), Yes(`${W10(k)} steps of × ${X_} from 1 land on ${N}.`)], [E0(`${k}${sup(X_)} = ${N}`), `The base is ${X_}. The power is ${k}.`], [E0(`${N}${sup(k)} = ${X_}`), `${N} is where you land.`]]), w:[LINE(giv), LINE(E0(`${X_}${sup(k)} = ${N}`), { gate:"idx" })] });
    add("x", `Find ${X_}`, `${cap(W10(k))} equal steps land on ${N}.`, { ask:askD(`What is ${X_}?`, [[B, Yes(`${Array(k).fill(B).join(" × ")} = ${N}.`)], [tH(Q(n.n, k)), `That is ${N} ÷ ${k}. The steps multiply.`], [tH(Q(b.n + 1)), `${eqPW(Q(b.n + 1), e, powQ(Q(b.n + 1), k))}.`], [tH(Q(n.n, 2 * k)), "The steps multiply."]], { ms:1600 }), w:[LINE(E0(`${X_} = ${B}`), { ans:true, gate:"x" })] });
    if(set.what) add("true", "What can a base be?", "Think about what each step does.", { ask:askD("Which of these can’t be a base?", [["1", Yes("× 1 never moves, so you can only ever land on 1.")], ["½", "½ is fine. The numbers get smaller as you step along."], ["100", "100 is fine. Each step is × 100."]]) });
    add("live", "Explore", "Change both numbers. How many steps does it take?", liveD());
  }
  function stepsLaw(add, q, R, set){
    const { b, c, rh, e, x } = R, B = tH(b, R.dec), C = tH(c), pl_ = q.s > 0, L0 = LG0(b, null, o2(R)).replace("?", ""), lhs = E0(`${L0}${X_} ${pl_ ? "+" : MINUS} ${lg(R, c)}`), rt = e ? tH(e) : lg(R, rh), one = pl_ ? C + X_ : FR(X_, C), RH = tH(rh);
    add("join", "Make the left side one logarithm", "Use a law.", { ask:askD(`${lhs} =`, [[E0(`${L0}${br(one)}`), Yes(pl_ ? "adding logarithms goes with multiplying the numbers." : "subtracting logarithms goes with dividing the numbers.")], [E0(`${L0}(${X_} ${pl_ ? "+" : MINUS} ${C})`), pl_ ? "Add the logarithms, but multiply the numbers." : "Subtract the logarithms, but divide the numbers."], [E0(`${L0}${X_} ${pl_ ? "×" : "÷"} ${lg(R, c)}`), "The law changes what you do to the numbers."]]), w:[LINE(E0(`${L0}${X_} ${pl_ ? "+" : MINUS} ${lg(R, c)} = ${rt}`)), LINE(E0(`${L0}${br(one)} = ${rt}`), { gate:"join" })] });
    add("both", e ? "Write it in index form" : "Same logarithm, same number", e ? "The logarithm is the power." : "Two numbers with the same logarithm are in the same place on the ruler.", { ask:e ? askD(`${E0(`${L0}${br(one)} = ${tH(e)}`)}. So ${one} is`, [[E0(`${B}${sup(tH(e))} = ${RH}`), Yes(`${W10(e.n)} steps of × ${B} from 1.`)], [tH(e), `${tH(e)} is the logarithm: the number of steps.`], [E0(`${B} × ${tH(e)} = ${tH(mulQ(b, e))}`), "A power counts how many times you multiply."]]) : askD(`${E0(`${L0}${br(one)} = ${rt}`)}. So`, [[E0(`${one} = ${RH}`), Yes("they are the same distance from 1.")], [E0(`${one} = ${lg(R, rh)}`), `The logarithms are equal, so the numbers are equal.`], [E0(`${one} = ${B}${sup(RH)}`), `${RH} is the number, not the power.`]]), w:[LINE(E0(`${one} = ${RH}`), { gate:"both" })] });
    add("x", `Find ${X_}`, pl_ ? `Divide both sides by ${C}.` : `Multiply both sides by ${C}.`, { ask:askD(`What is ${X_}?`, [[tH(x), Yes(pl_ ? `${C} × ${tH(x)} = ${RH}.` : `${tH(x)} ÷ ${C} = ${RH}.`)], [pl_ ? tH(addQ(rh, negQ(c))) : tH(addQ(rh, c)), pl_ ? `That is ${RH} ${MINUS} ${C}.` : `That is ${RH} + ${C}.`], [pl_ ? tH(mulQ(rh, c)) : tH(divQ(rh, c)), pl_ ? `That is ${RH} × ${C}. Divide to undo × ${C}.` : `That is ${RH} ÷ ${C}. Multiply to undo ÷ ${C}.`]]), w:[LINE(E0(`${X_} = ${tH(x)}`), { ans:true, gate:"x" })] });
    if(set.what) add("true", "Check it", `Put ${tH(x)} back in.`, { ask:askD(pl_ ? `${E0(`${lg(R, x)} + ${lg(R, c)}`)} =` : `${E0(`${lg(R, x)} ${MINUS} ${lg(R, c)}`)} =`, [[E0(`${lg(R, rh)}${e ? ` = ${tH(e)}` : ""}`), Yes(pl_ ? `${tH(x)} × ${C} = ${RH}.` : `${tH(x)} ÷ ${C} = ${RH}.`)], [E0(lg(R, pl_ ? addQ(x, c) : addQ(x, negQ(c)))), pl_ ? "Multiply the numbers." : "Divide the numbers."], [E0(lg(R, pl_ ? divQ(x, c) : mulQ(x, c))), pl_ ? "Adding goes with multiplying." : "Subtracting goes with dividing."]]) });
    add("live", "Explore", "Change both numbers. How many steps does it take?", liveD());
  }
  /* the logarithm of both sides, for a power that isn’t whole. V: the letter, bs: the base as it is written, tg: the target */
  function takeLogs(add, q, R, V, bs, tg, v, dp){
    const lb = L10(bs), lt = L10(tg);
    add("both", `Bring ${V} down`, `${V} is up in the power. We want it on the line.`, { ask:askD("What could we do to both sides?", [["Take the logarithm of both sides", Yes("the two sides are the same number, so they have the same logarithm.")], [`Divide both sides by ${bs}`, `That gives ${E0(`${bs}${sup(`${V} ${MINUS} 1`)}`)}. ${V} is still in the power.`], ["Take the square root of both sides", `Then the power is ${E0(`${V} ÷ 2`)}. ${V} is still in the power.`]]), w:[LINE(E0(`${bs}${sup(V)} = ${tg}`)), LINE(E0(`${L10(`(${bs}${sup(V)})`)} = ${lt}`), { gate:"both" })] });
    add("power", "Use the law for a power", "The power comes to the front.", { ask:askD(`${E0(L10(`(${bs}${sup(V)})`))} =`, [[E0(`${V}\u2009${lb}`), Yes(`${V} lengths of ${E0(lb)}, laid end to end.`)], [E0(`(${lb})${sup(V)}`), `Only ${bs} is raised to the power, not the whole logarithm.`], [E0(`${lb} + ${V}`), "The power multiplies the logarithm."]]), w:[LINE(E0(`${V}\u2009${lb} = ${lt}`), { gate:"power" })] });
    add("div", `Find ${V}`, `How many lengths of ${E0(lb)} fit into ${E0(lt)}?`, { ask:Object.assign(askD(`${V} =`, [[FR(lt, lb), Yes(`how many fit into it: divide.`)], [E0(`${lt} ${MINUS} ${lb}`), `That subtracts one length. We want to know how many fit.`], [E0(L10(`(${tg} ÷ ${bs})`)), `That is ${E0(`${lt} ${MINUS} ${lb}`)}, one length less. It isn’t a division of logarithms.`]]), { ms:2000 }), w:[LINE(E0(`${V} = ${FR(lt, lb)}`), { gate:"div" })] });
  }
  function stepsTk(add, q, R, set){
    const { b, n, v, lo, hi, co } = R, B = tH(b), N = tH(n), a = powQ(b, lo), z = powQ(b, hi), dp = P_(v, 2);
    if(co > 1) add("first", "Get the power on its own", `The ${co} multiplies ${E0(`${B}${sup(X_)}`)}.`, { ask:askD(`What do we do first?`, [[`Divide both sides by ${co}`, Yes(`${E0(`${B}${sup(X_)} = ${N}`)}.`)], [`Multiply ${co} by ${B}`, `${E0(`${co} × ${B}${sup(X_)}`)} isn’t ${E0(`${co * b.n}${sup(X_)}`)}. Only the ${B} has the power.`], [`Subtract ${co} from both sides`, `The ${co} multiplies. Divide to undo it.`]]), w:[LINE(E0(`${co} × ${B}${sup(X_)} = ${tH(mulQ(n, Q(co)))}`)), LINE(E0(`${B}${sup(X_)} = ${N}`), { gate:"first" })] });
    add("est", "Estimate first", `${N} isn’t a whole number of steps of × ${B} from 1.`, { ask:askD(`${E0(`${B}${sup(X_)} = ${N}`)}. Where is ${X_}?`, [[`Between ${lo} and ${hi}`, Yes(`${eqPW(b, Q(lo), a)} and ${eqPW(b, Q(hi), z)}.`)], [`It is ${N} ÷ ${B}`, `Dividing once is only one step back. ${X_} counts the steps.`], [`Between ${hi} and ${hi + 1}`, `${eqPW(b, Q(hi), z)}. That is already more than ${N}.`]]), w:[SENT(`${X_} is between ${lo} and ${hi}.`, { gate:"est" })] });
    takeLogs(add, q, R, X_, B, N, v, 2);
    add("calc", "On a calculator", `Type log ${N}, close the bracket, then ÷, then log ${B}.`, { dur:900, say:`${X_} ≈ ${dp}, and that is between ${lo} and ${hi}.`, w:[LINE(E0(`${X_} ≈ <b class="cStep">${dp}</b>`), { ans:true }), LINE(`<span class="nmL">check</span> ${E0(`${B}${sup(dp)} ≈ ${sfT(Math.pow(qv(b), +v.toFixed(2)), 3)}`)}`)] });
    if(set.what) add("true", "Another way to say it", `${X_} is a power of ${B}.`, { ask:askD(`Which one logarithm is ${X_}?`, [[LG(b, n), Yes(`what power of ${B} is ${N}? The calculator’s ${E0(`<span class="lg">log</span><sub>□</sub>`)} key works it out in one go.`)], [LG(n, b), `That asks what power of ${N} is ${B}.`], [E0(L10(tH(divQ(n, b)))), `That is ${E0(`${L10(N)} ${MINUS} ${L10(B)}`)}.`]]), w:[LINE(E0(`${X_} = ${LG0(b, n)}`), { gate:"true" })] });
    add("live", "Explore", "Change both numbers. How many steps does it take?", liveD());
  }
  function stepsGr(add, q, R, set){
    const { c, f, t, v, n, grow } = R, r = Math.abs(q.r), F1 = vs(qv(f)), TT = vs(qv(t)), t_ = LV("t"), [u1, us] = c.u, dp = P_(v, 1), wr = r < 10 ? r / 10 : r / 10 - 1;
    add("say", "What does each " + u1 + " multiply by?", c.s(q.r), { ask:askD(`${r}% ${grow ? "more" : "less"} each ${u1} is`, [[`× ${F1}`, Yes(`100% ${grow ? "+" : MINUS} ${r}% = ${vs(100 + q.r)}%.`)], [`× ${vs(r / 100)}`, `That leaves only the ${r}%, not the whole amount.`], [grow ? `× ${vs(1 + wr)}` : `${MINUS} ${vs(r / 100)}`, grow ? `That is ${vs(wr * 100)}% more.`.replace("× ", "") : "A percentage of what is there now, so it multiplies."]]), w:[LINE(`<span class="nmL">each ${u1}</span> ${E0(`× ${F1}`)}`, { gate:"say" })] });
    add("est", "Write an equation", `${c.ask} Call the number of ${us} ${t_}.`, { ask:askD("Which equation?", [[E0(`${F1}${sup(t_)} = ${TT}`), Yes(`${t_} steps of × ${F1} make × ${TT}.`)], [E0(`${F1}${t_} = ${TT}`), `That is ${F1} × ${t_}. The amount is multiplied again and again.`], [E0(`${TT}${sup(t_)} = ${F1}`), `That multiplies by ${TT} each ${u1}.`]]), w:[LINE(E0(`${F1}${sup(t_)} = ${TT}`), { gate:"est", until:"both" })] });
    takeLogs(add, q, R, t_, F1, TT, v, 1);
    const yr = u1 === "year"; add("calc", "What does it mean?", `On a calculator, ${E0(`${t_} ≈ ${dp}`)}.`, { ask:yr ? askD(`It goes up once at the end of each year. ${c.when}`, [[`After ${n} years`, Yes(`after ${n - 1} years it isn’t there yet, and after ${n} years it is just past.`)], [`After ${n - 1} years`, `${E0(`${F1}${sup(n - 1)} ≈ ${sfT(Math.pow(qv(f), n - 1), 3)}`)}. That isn’t quite ${TT}.`], [`After ${vs(Math.round(100 * (qv(t) - 1) / r))} years`, `That is adding ${r}% of the first amount each year. Each year is ${r}% of a bigger amount.`]]) : askD(c.when, [[`After a bit more than ${n - 1} hours`, Yes(`${E0(`${F1}${sup(n - 1)} ≈ ${sfT(Math.pow(qv(f), n - 1), 2)}`)}, just over half.`)], [`After a bit more than ${Math.floor(50 / r)} hours`, `That is subtracting ${r}% of the first amount each time. Each hour takes ${r}% of what is left.`], [`After ${n + 2} hours`, `${E0(`${F1}${sup(n + 2)} ≈ ${sfT(Math.pow(qv(f), n + 2), 2)}`)}. That is well under half.`]]), w:[LINE(E0(`${t_} ≈ <b class="cStep">${dp}</b>`), {}), SENT(yr ? `It takes ${n} years.` : `It takes about ${dp} hours.`, { ans:true, gate:"calc" })] });
    if(set.what) add("true", "Does the first amount matter?", `We never used it.`, { ask:askD(`Start with 5 times as much. How long does it take now?`, [["The same time", Yes(`it is still ${E0(`${F1}${sup(t_)} = ${TT}`)}. The starting amount cancels.`)], ["5 times as long", "Each step still multiplies by the same number."], ["Less time", "A bigger amount changes by more, but it has further to go as well."]]) });
    add("live", "Explore", "Change both numbers. How many steps does it take?", liveD());
  }

  /* ---------------- tab 5: scales around us ---------------- */
  const tmH = t => t >= 1e6 ? bigW(+t.toPrecision(2)) : Math.abs(t - Math.round(t)) < 1e-9 ? vs(Math.round(t)) : `about ${t < 10 ? vs(+t.toPrecision(2), 1) : vs(+t.toPrecision(2))}`;
  /* how each scale talks */
  const capU = s => /^pH/.test(s) ? s : cap(s);
  const TALK = {
    eq:{ rule:"One more on the scale is waves 10 times as high, at the same distance away.", how:() => "How many times as high are the bigger waves?", mk:v => `magnitude ${vs(v, 1)}`, st1:"One more", frm:(t, n) => `An earthquake has waves ${t} times as high as ${n}.`, cmp:(A, t, Z) => `${cap(A)} has waves ${t} times as high as ${Z}.` },
    snd:{ rule:"Every 10 decibels more is 10 times the sound intensity.", how:() => "How many times as strong is the louder sound?", mk:v => `${vs(v, 1)} dB`, st1:"10 decibels more", frm:(t, n) => `A sound is ${t} times as strong as ${n}.`, cmp:(A, t, Z) => `${cap(A)} is ${t} times as strong as ${Z}.` },
    ph:{ rule:"One <b>less</b> on the pH scale is 10 times as acidic.", how:v => `How many times as acidic is pH ${vs(v, 1)}?`, mk:v => `pH ${vs(v, 1)}`, st1:"One less", frm:(t, n) => `Something is ${t} times as acidic as ${n}.`, cmp:(A, t, Z) => `${cap(A)} is ${t} times as acidic as ${Z}.` }
  };
  function stepsSc(add, q, R, set){
    const { c, a, z, st, t, whole } = R, K = q.c, T = TALK[K], d = r6(Math.abs(z.v - a.v)), AZ = `${cap(a.nm)}: ${T.mk(a.v)}.`;
    if(q.z != null){
      const p10 = E0(`10${sup(vs(st, 1))}`);
      add("times", "How different are they?", T.rule, { ask:Object.assign(askD(`${capU(T.mk(a.v))} and ${T.mk(z.v)}. ${T.how(z.v)}`, [[whole ? vs(t) : cap(tmH(t)), Yes(whole ? st === 1 ? "one step of × 10." : `${W10(st)} steps of × 10: ${Array(st).fill("10").join("\u00a0× ")} = ${vs(t)}.` : `${p10} ≈ ${sfT(t, 3)}. It is a bit more than one step of × 10.`)], whole ? [vs(10 * st) === vs(t) ? vs(t * 10) : vs(10 * st), st === 1 ? "That is two steps of × 10." : `That is ${st} × 10. Each step multiplies by 10 again.`] : [vs(d * 10), `That is ${vs(d, 1)} × 10. The scale multiplies.`], whole && vs(d, 1) === vs(10 * st) ? [vs(t / 10), "Count the steps again. That is one too few."] : [vs(d, 1), `${vs(d, 1)} is how much ${c.dir < 0 ? "less" : "more"} on the scale.`]]), { ms:1700 }), w:[LINE(`<span class="nmL">${vs(st, 1)} ${st === 1 ? "step" : "steps"}</span> ${E0(`10${sup(vs(st, 1))} ${whole ? "=" : "≈"} ${whole ? vs(t) : sfT(t, 3)}`)}`, { ans:true, gate:"times" })] });
      add("sent", "Say it with a logarithm", "The scale counts steps of × 10.", { ask:askD("Which sentence says the same?", [[E0(`${L10(whole ? vs(t) : sfT(t, 3))} ${whole ? "=" : "≈"} ${vs(st, 1)}`), Yes("the number of steps is the logarithm.")], [E0(`${L10(vs(st, 1))} ${whole ? "=" : "≈"} ${whole ? vs(t) : sfT(t, 3)}`), `The logarithm is the number of steps, ${vs(st, 1)}.`], Math.min(a.v, z.v) === 0 ? [E0(`${vs(Math.max(a.v, z.v), 1)} ${MINUS} ${vs(Math.min(a.v, z.v), 1)} = ${vs(Math.abs(z.v - a.v), 1)}`), "Subtracting gives how far apart the readings are, not how many times."] : [E0(`${vs(z.v, 1)} ÷ ${vs(a.v, 1)} ${Math.abs(z.v / a.v * 10 - Math.round(z.v / a.v * 10)) < 1e-9 ? "=" : "≈"} ${vs(z.v / a.v, 1)}`), "Dividing the two readings tells you nothing here."]]), w:[LINE(E0(`${L10(whole ? vs(t) : sfT(t, 3))} ${whole ? "=" : "≈"} ${vs(st, 1)}`), { gate:"sent" })] });
    }
    else if(q.from){
      const f = Math.floor(st), dv = Math.round(st * 100) / 100, dr = c.dir * c.per * dv, nv = r6(a.v + dr), n1 = whole ? null : f;
      if(whole) add("times", "Work backwards", T.rule, { ask:Object.assign(askD(`${T.frm(vs(t), a.nm)} How many steps of × 10 is that?`, [[vs(st), Yes(`${E0(`${L10(vs(t))} = ${st}`)}.`)], [vs(t / 10), "That is one step of × 10 back."], [vs(st + 1), "Count the zeros."]]), { ms:1500 }), w:[LINE(E0(`${L10(vs(t))} = <b class="cStep">${st}</b>`), { gate:"times" })] });
      else add("times", "Work backwards", T.rule, { ask:Object.assign(askD(`${T.frm(vs(t), a.nm)} How many steps of × 10 is that?`, [[`Between ${f} and ${f + 1}`, Yes(`${vs(t)} is between ${vs(Math.pow(10, f))} and ${vs(Math.pow(10, f + 1))}.`)], [vs(t / 10), `That is ${vs(t)} ÷ 10, only one step back.`], [`Between ${f + 1} and ${f + 2}`, `${W10(f + 1)} steps is × ${vs(Math.pow(10, f + 1))}, and that is more than ${vs(t)}.`.replace(/^./, x => x.toUpperCase())]]), { ms:1500 }), w:[LINE(E0(`${L10(vs(t))} ≈ <b class="cStep">${vs(dv, 2)}</b>`), { gate:"times" })] });
      const ans = T.mk(Math.round(nv * 10) / 10), wro = T.mk(Math.round((a.v - dr) * 10) / 10); add("sent", "Where is it on the scale?", whole ? `${E0(`${L10(vs(t))} = ${st}`)}. ${T.st1} is one step.` : `On a calculator, ${E0(`${L10(vs(t))} ≈ ${vs(dv, 2)}`)}. ${T.st1} is one step.`, { ask:askD(`${cap(a.nm)} is ${T.mk(a.v)}. What is the other one?`, [[whole ? ans : `About ${ans}`, Yes(`${vs(a.v, 1)} ${dr < 0 ? MINUS : "+"} ${vs(Math.abs(dr), 1)} = ${vs(Math.round(nv * 10) / 10, 1)}.`)], [whole ? wro : `About ${wro}`, c.dir < 0 ? "More acidic is a smaller number on this scale." : "That is the other way: less, not more."], [c.per === 1 ? T.mk(Math.round(a.v * (whole ? st : f) * 10) / 10) : `About ${T.mk(Math.round((a.v + dv) * 10) / 10)}`, c.per === 1 ? "Add the steps. Don’t multiply the reading." : "One step is 10 decibels, not 1."]]), w:[LINE(E0(`${vs(a.v, 1)} ${dr < 0 ? MINUS : "+"} ${vs(Math.abs(dr), 1)} = <b class="cStart">${vs(Math.round(nv * 10) / 10, 1)}</b>`), { ans:true, gate:"sent" })] });
    }
    else {
      const k = q.two, dv = Math.round(st * 100) / 100, up = Math.round(dv * 10); add("two", `${cap(W10(k))} of them together`, T.rule, { ask:Object.assign(askD(`${cap(W10(k))} of them make ${k === 2 ? "twice" : `${W10(k)} times`} the sound. Is that a whole step of × 10?`, [["No, part of a step", Yes(`one whole step is 10 times the sound.`)], [`Yes, ${W10(k)} steps`, `${cap(W10(k))} steps is × ${vs(Math.pow(10, k))}.`], ["Yes, one step", "One step would need 10 of them."]]), { ms:1500 }), w:[LINE(E0(`${L10(k)} ≈ <b class="cStep">${vs(dv, 2)}</b>`), { gate:"two" })] });
      add("sent", "How loud is that?", `On a calculator, ${E0(`${L10(k)} ≈ ${vs(dv, 2)}`)}. One whole step is 10 dB.`, { ask:askD(`${cap(a.nm)} is ${a.v} dB. What are ${W10(k)} together?`, [[`About ${a.v + up} dB`, Yes(`${vs(dv, 2)} of a step is about ${up} dB.`)], [`${a.v * k} dB`, `Doubling the sound doesn’t double the reading.`.replace("Doubling the sound", k === 2 ? "Doubling the sound" : `${cap(W10(k))} times the sound`).replace("double the reading", k === 2 ? "double the reading" : `make the reading ${W10(k)} times as big`)], [`${a.v + 10} dB`, "That would be 10 of them."]]), w:[LINE(E0(`${a.v} + ${up} = <b class="cStart">${a.v + up}</b>`), { ans:true, gate:"sent" })] });
    }
    if(q.en){ const E = Math.pow(10, 1.5 * st), EH = whole ? st === 1 ? "32" : vs(+E.toPrecision(2)) : vs(+E.toPrecision(2)); add("en", "What about the energy?", "One more on the scale is about 32 times the energy.", { ask:askD(`So how many times the energy is ${T.mk(z.v)}?`, whole ? [[`About ${EH}`, Yes(st === 1 ? "one step. The waves are 10 times as high, and the energy is about 32 times as much." : `${Array(st).fill("32").join(" × ")} is about ${EH}.`)], [`About ${vs(32 * (st === 1 ? 2 : st))}`, st === 1 ? "It is only one step." : `That is ${st} × 32. Each step multiplies.`], [vs(t), "That is how much higher the waves are."]] : [[`About ${EH}`, Yes(`a bit more than one step, so a bit more than 32.`)], [`About ${vs(Math.round(32 * st))}`, `That is ${vs(st, 1)} × 32. The scale multiplies.`], [cap(tmH(t)), "That is how much higher the waves are."]]), w:[SENT(`About ${EH} times the energy.`, { gate:"en" })] }); }
    if(q.cmp){ const M = R.m, TM = TALK[q.cmp[0]], big = M.t > t * 1.01, one = `${T.mk(a.v)} to ${T.mk(z.v)}`, two = `${TM.mk(M.a.v)} to ${TM.mk(M.z.v)}`, same = Math.abs(M.t / t - 1) < .01; add("cmp", "Compare two scales", `${TM.rule}`, { ask:askD("Which change multiplies by more?", (() => { const L = [[capU(one), `That is × ${tmH(t).replace("about ", "")}.`], [capU(two), `That is × ${tmH(M.t).replace("about ", "")}.`], ["They are the same", `One is × ${tmH(t).replace("about ", "")} and the other is × ${tmH(M.t).replace("about ", "")}.`]], i = same ? 2 : big ? 1 : 0; const w = L.splice(i, 1)[0]; w[1] = Yes(same ? `both are × ${tmH(t).replace("about ", "")}.` : `it is × ${tmH(big ? M.t : t).replace("about ", "")}. The other is only × ${tmH(big ? t : M.t).replace("about ", "")}.`); return [w, ...L]; })()), w:[SENT(`Turn each change into steps of × 10 first.`, { gate:"cmp" })] }); }
    if(set.what) (q.l === "sweet" || q.l === "mild") ? add("why", "Why use a scale like this?", K === "eq" ? "The biggest earthquakes make waves millions of times as high as the smallest." : K === "snd" ? "From the quietest sound people can hear to a very loud one is about 120 decibels. That is a trillion times as strong." : "Lemon juice is 100 000 times as acidic as pure water.", { ask:askD("What would happen on an ordinary scale?", [["The small ones would all be in a heap at 0", Yes("equal steps that multiply give every size its own place.")], ["Nothing, it would look the same", "Try to draw 1 cm and 10 km on one line."], ["The big ones would be too close together", "The big ones would be a long way apart. It is the small ones that disappear."]]) })
      : add("hide", "What does it hide?", `On the scale, ${vs(a.v, 1)} and ${vs(z.v, 1)} are ${st <= 3 ? "only " : ""}${vs(d, 1)} apart.`, { ask:askD(st <= 3 ? "They look close together. What does that hide?" : "What could someone miss?", [[`One is really ${t === 2 ? "twice" : `${tmH(t)} times`} the other`, Yes("every step along the scale multiplies by 10.")], ["Nothing, they are nearly the same", `Look at the steps between them: ${E0(`10${sup(vs(Math.round(st * 100) / 100, 2))}`)}.`], Math.min(a.v, z.v) === 0 ? [`One is really ${vs(d, 1)} times the other`, "That is how far apart the readings are. Every step multiplies."] : [`One is really only ${vs(Math.max(a.v, z.v) / Math.min(a.v, z.v), 1)} times the other`, "That divides the readings. The readings only count steps."]]) });
    add("live", "Explore", "Drag the two marks along the scale.", liveD());
  }

  /* =====================================================================
     THE PICTURES
     A number is blue, the base is purple, the first length is orange, the second is teal · what is asked about is pink
     ===================================================================== */
  const CN = COL.start, CP = COL.step, CU = COL.times, CG = COL.tealD, CA = COL.unk;
  function sceneRaw(k){
    if(!S.q || !S.R) return []; G.cells = []; G.sl = null; G.rf = {}; const sp = [], K = S.q.kind;
    ({ mul:scSlide, div:scSlide, num:scSlide, off:scSlide, see:scLaw, let:scLaw, res:scRes, one:scOne, ex:scEx, pq:scPq, bad:scBad, lx:scEq, px:scEq, bx:scEq, law:scEqL, tk:scTk, gr:scTk, sc:scScale }[K])(sp, k); return sp;
  }
  /* the room for the picture on step k, a little in from the edges */
  const roomK = k => { const b = boxNow(k), u = G.u, m = u * .2; G.rc = { x0:b.x - m, x1:b.x + b.w + m, y0:b.y - m, y1:b.y + b.h + m }; return b; };
  const liveAt = k => S.live && ST[k].sideKey === "live" && !G.card ? S.live : null;
  /* small pictures of things, 24 × 24 lines. Bottle, car, house, coin, card, ear and pill are from Tabler Icons (MIT licence, © 2020–2026 Paweł Kuna); the others were drawn for this tool */
  const ICO = {
    wave:"M2 12h3l2 -6l3.500 13l3 -10l2 5l1.500 -2h5", crack:"M5 12H3l9 -9l9 9h-2M5 12v7a2 2 0 0 0 2 2h10a2 2 0 0 0 2 -2v-7M12.500 8l-2 4l3 2.500l-2 3l1.500 3", home:"M5 12l-2 0l9 -9l9 9l-2 0M5 12v7a2 2 0 0 0 2 2h10a2 2 0 0 0 2 -2v-7M9 21v-6a2 2 0 0 1 2 -2h2a2 2 0 0 1 2 2v6",
    ear:"M6 10a7 7 0 1 1 13 3.6a10 10 0 0 1 -2 2a8 8 0 0 0 -2 3a4.5 4.5 0 0 1 -6.8 1.4M10 10a3 3 0 1 1 5 2.2", talk:"M5 4.500h14a2 2 0 0 1 2 2v8a2 2 0 0 1 -2 2h-8l-5 4v-4H5a2 2 0 0 1 -2 -2v-8a2 2 0 0 1 2 -2M7.500 9h9M7.500 12h6",
    car:"M5 17a2 2 0 1 0 4 0a2 2 0 1 0 -4 0M15 17a2 2 0 1 0 4 0a2 2 0 1 0 -4 0M5 17h-2v-6l2 -5h9l4 5h1a2 2 0 0 1 2 2v4h-2m-4 0h-6m-6 -6h15m-6 0v-5", mower:"M4 18a2 2 0 1 0 4 0a2 2 0 1 0 -4 0M13 18a2 2 0 1 0 4 0a2 2 0 1 0 -4 0M8 18h5M3 15.500h15l-1.500 -4.500H5zM16.500 11L20.500 3.500H18M8 11V8h4.500v3",
    saw:"M3 10h7.500v6.500H3zM4.500 10V7.500H9V10M10.500 11.500H20a1.750 1.750 0 0 1 0 3.500h-9.500M12.500 11.500v-1.300M15.500 11.500v-1.300M18.500 11.500v-1.300M12.500 15v1.300M15.500 15v1.300M18.500 15v1.300", lemon:"M4.500 19.500c-1 -1 .5 -1.800 .2 -3.500C3.500 10 8 5.500 14 5.700c1.700 .1 2.300 -.2 3.300 -1c1.200 -.9 2.900 .8 2 2c-.8 1 -1.100 1.600 -1 3.300C18.500 16 14 20.500 8 19.300c-1.700 -.3 -2.500 1.200 -3.500 .2M9 14.500c.3 -2.300 2 -4 4.300 -4.300",
    bottle:"M10 5h4v-2a1 1 0 0 0 -1 -1h-2a1 1 0 0 0 -1 1v2M14 3.5c0 1.626 .507 3.212 1.45 4.537l.05 .07a8.093 8.093 0 0 1 1.5 4.694v6.199a2 2 0 0 1 -2 2h-6a2 2 0 0 1 -2 -2v-6.2c0 -1.682 .524 -3.322 1.5 -4.693l.05 -.07a7.823 7.823 0 0 0 1.45 -4.537M7 14.5h10", glass:"M6 4h12l-1.500 14.700a1.500 1.500 0 0 1 -1.500 1.300H9a1.500 1.500 0 0 1 -1.500 -1.300zM6.600 9.500h10.800", cup:"M4 9.500h12v5.500a4 4 0 0 1 -4 4H8a4 4 0 0 1 -4 -4zM16 11h1.800a2.200 2.200 0 0 1 0 4.500H16M8 3.500c-1 1.200 1 2 0 3.300M12 3.500c-1 1.200 1 2 0 3.300", drop:"M12 3c3.500 4.500 6 7.500 6 11a6 6 0 0 1 -12 0c0 -3.500 2.500 -6.500 6 -11z",
    coin:"M3 12a9 9 0 1 0 18 0a9 9 0 1 0 -18 0M14.8 9a2 2 0 0 0 -1.8 -1h-2a2 2 0 1 0 0 4h2a2 2 0 1 1 0 4h-2a2 2 0 0 1 -1.8 -1M12 7v10", card:"M3 8a3 3 0 0 1 3 -3h12a3 3 0 0 1 3 3v8a3 3 0 0 1 -3 3h-12a3 3 0 0 1 -3 -3zM3 10h18M7 15h.01M11 15h2", pill:"M4.5 12.5l8 -8a4.94 4.94 0 0 1 7 7l-8 8a4.94 4.94 0 0 1 -7 -7M8.5 8.5l7 7", dot:"M8 12a4 4 0 1 0 8 0a4 4 0 1 0 -8 0"
  };
  const icS = (n, x, y, z, c) => `<g transform="translate(${f1(x - z / 2)} ${f1(y - z / 2)}) scale(${(z / 24).toFixed(3)})"><path d="${ICO[n] || ICO.dot}" fill="none" stroke="${c}" stroke-width="1.900" stroke-linecap="round" stroke-linejoin="round"/></g>`;
  /* log₂ 8 as board text, with the base in purple and the number in its colour */
  const lgT = (b, n, dec, c) => `log[p]_{${typeof b === "string" ? `~${b}~` : sT(b)}}[/]\u2009${n == null ? "" : `[${c || "b"}]${typeof n === "string" ? n : tT(n, dec)}[/]`}`;
  /* one line at the top of the board, as big as there is room for */
  const topT = (sp, key, b, t, o) => { o = o || {}; const f = fitF(t, b.w - G.u * .5, o.fs || Math.min(G.u * 2, b.w / 10)); txc(sp, key, b.x + b.w / 2, b.y + (o.dy || 0) + Math.min(G.u * 2, b.w / 10) * .75, t, f, { c:o.c || COL.line, o:o.o == null ? 1 : o.o }); return f; };
  const midY = (b, up, dn) => { const free = b.h - up - dn; return b.y + up + Math.max(0, free) * .42; };

  /* ---------------- tab 1: two rulers ---------------- */
  function twoS(sp, F, Y, h, R, s, o){
    o = o || {}; const base = { b:R.b, num:R.num, dec:R.dec }, up = slrS(sp, "up", F, Y, h, -1, Object.assign({}, base, { s, a:R.up[0], z:R.up[1], hot:o.hotU, must:o.mustU, cut:o.cut, fill:"#eff6ff", line:"#bfd3f5" })), lo = slrS(sp, "lo", F, Y, h, 1, Object.assign({}, base, { a:R.lo[0], z:R.lo[1], hot:o.hotL, must:o.mustL, cut:o.cut })); return { up, lo };
  }
  const near0 = (a, b) => Math.abs(a - b) < 1e-6;
  function scSlide(sp, k){
    const L = liveAt(k); if(L){ scSlLive(sp, k, L); return; }
    const q = S.q, R = S.R, u = G.u, b = roomK(k), fig = k === 0, off = q.kind === "off", dv = R.dv, h = Math.min(u * 2.6, b.h * .17), F = rulF(b.x + u * 1.1, b.x + b.w - u * 1.1, R.v0, R.v1), big = Math.min(u * 2.1, b.w / 9), nT = v => `[b]${tT(v, R.dec)}[/]`;
    if(fig){ twoS(sp, F, b.y + b.h / 2, h, R, 0); return; }
    const isO = isS(k, "ord"), Y = midY(b, big * 1.5 + u * 2.4 + h, h + u * (R.num ? 8.2 : 8.2));
    /* two ordinary rulers first */
    if(q.ord && k <= IDX.ord + (S.pr < 1 ? 1 : 0)){ const [a, c] = q.ord, t = rv(k, "ord"), op = isO ? 1 : 1 - seg(G.e, 0, .4), w = Math.max(a + c + 1, 9), FO = rulF(b.x + u * 1.4, b.x + b.w - u * 1.4, 0, w); if(op > .02){ const z = c + 1; ordS(sp, "ou", FO, Y, h, -1, { a:0, z, s:a * t, o:op, hot:i => i === c || i === 0 }); ordS(sp, "ol", FO, Y, h, 1, { a:0, z:w, o:op, hot:i => t > .95 && i === a + c || t <= .95 && i === a }); hairS(sp, "oh", FO.X(a + c), Y - h * .3, Y + h * .3, { o:op * seg(t, .85, 1) }); topT(sp, "ot", b, `[b]${a}[/] + [b]${c}[/] = ${t > .9 ? `[b]${a + c}[/]` : "[e]?[/]"}`, { o:op, fs:big }); lenS(sp, "o1", FO, Y + h + u * 1.2, 0, a, vs(a), CP, { t:seg(t, .3, .9), o:op }); lenS(sp, "o2", FO, Y + h + u * 1.2, a, a + c, vs(c), CG, { t:seg(t, .6, 1), o:op }); } if(isO) return; }
    const O = q.ord && isS(k, "pred") ? seg(G.e, .3, 1) : 1, t = rv(k, "pred"), bk = off ? rv(k, "back") : 0, s = off ? lerp(R.s * t, R.s2, bk) : R.s * t, all = R.n2 && isS(k, "all"), ta = all ? rv(k, "all") : 0, top1 = all ? R.n2 : R.n, kt = all ? R.k2 : dv ? 0 : R.k, rr = all ? R.r2 : R.r, lk = isS(k, "look"), Sp = [];
    const done = off ? bk > .9 : t > .95, xr = off ? (bk > .9 ? R.rv - 1 : R.rv) : s + kt;
    const set0 = S.pr; void set0;
    twoS(Sp, F, Y, h, R, s, { hotU:v => lk || dv && all && ta < .9 ? false : near0(v, 0) && !all && !(off && bk > 0) || near0(v, R.k) && !all || all && near0(v, R.k2) || off && bk > 0 && near0(v, 1), hotL:v => lk || dv && all && ta < .9 ? false : near0(v, R.p) && !all || done && near0(v, xr) && (!all || ta > .9), mustU:[[R.k, tT(R.n, R.dec)]].concat(all ? [[R.k2, tT(R.n2, R.dec)]] : []), mustL:[[R.p, tT(R.m, R.dec)]].concat(done ? [[off ? xr : all ? R.s + R.k2 : R.rv, tT(off ? divQ(R.r, T10) : all ? R.r2 : R.r, R.dec)]].filter(z => !all || ta > .9) : []) }); Sp.forEach(z => { z.o = (z.o == null ? 1 : z.o) * O; sp.push(z); });
    if(lk){ const g = told("look") ? 1 : 0; bandS(sp, "g1", F, Y, h, 0, Math.log10(2), { z:2, o:.55, c:"#fbcfe8" }); bandS(sp, "g2", F, Y, h, Math.log10(8), Math.log10(9), { z:2, o:.55, c:"#c7d2fe" }); if(g){ hopS(sp, "gh1", F, Y - h, 0, Math.log10(2), { lab:"× 2", hh:u * 1.2 }); hopS(sp, "gh2", F, Y - h, Math.log10(8), Math.log10(9), { lab:"× 1.125", hh:u * 1.2 }); } return; }
    /* the line that is read, when the answer is there */
    if(!off || bk > .9 || t > .95 && !atS(k, "back")){ const on = off && !atS(k, "back") ? 0 : all ? seg(ta, .5, 1) : seg(off ? bk : t, .9, 1); hairS(sp, "hr", F.X(xr), Y - h * .3, Y + h * .3, { o:on }); }
    if(off && t > .95 && !atS(k, "back")) txc(sp, "ofe", Math.min(F.X(R.rv), b.x + b.w - u * 3.4), Y + h * .6, "off the end", u * .95, { cls:"ui", c:CA, o:seg(t, .95, 1) });
    /* the sum at the top */
    const op = dv ? "÷" : "×", l1 = all && dv ? R.r2 : R.m, l2 = all ? R.n2 : R.n, res = off ? atS(k, "fix") && told("fix") ? tT(R.r) : null : all ? ta > .9 ? tT(dv ? R.r : R.r2, R.dec) : null : t > .95 ? tT(R.r, R.dec) : null; topT(sp, "tt", b, dv && all && ta < .9 ? `[e]?[/] ÷ [e]?[/] = ${nT(R.r)}` : `${nT(l1)} ${op} ${nT(l2)} = ${res ? `[b]${res}[/]` : "[e]?[/]"}`, { fs:big, o:O });
    /* the lengths */
    const wy = atS(k, "why") || atS(k, "fix") ? 1 : 0, w1 = off ? atS(k, "why") ? 1 : 0 : wy; if(w1 && !all){
      const e = isS(k, "why") ? G.e : 1, d = R.num ? dpFor(dv ? [R.p, -R.k] : [R.p, R.k], R.rv, 3) : 0, lgs = isS(k, "log"), nm = (v, n) => lgs ? lgT(R.b, n, R.dec) : R.num ? fx(v, d) : vs(Math.abs(v)) + (Math.abs(v) === 1 ? " step" : " steps"), y1 = Y + h + u * 1.35, bckw = dv ? -1 : 1, two = dv || R.k < 0 || R.p < 0 || off, y2 = two ? y1 + u * 2.2 : y1, yt = (two ? y2 : y1) + u * 2.3, x0 = b.x, x1 = b.x + b.w, tot = isS(k, "why") ? told("why") ? rv(k, "why") : 0 : 1;
      if(off){ const Fo = rulF(b.x + u * 1.1, b.x + b.w - u * 1.1, 0, R.rv + .02), op2 = isS(k, "why") ? rv(k, "why") : 1; lenS(sp, "l1", Fo, y1, 0, R.p, `${fx(R.p, 3)}`, CP, { t:seg(e, .2, .6), x0, x1 }); lenS(sp, "l2", Fo, y1, R.p, R.rv, `${fx(R.k, 3)}`, CG, { t:seg(e, .5, 1), x0, x1 }); lenS(sp, "l3", Fo, y2 + u * .4, 0, 1, "1 whole step", CU, { t:op2, x0, x1 }); lenS(sp, "l4", Fo, y2 + u * .4, 1, R.rv, fx(R.rv - 1, 3), CA, { t:op2, x0, x1 }); return; }
      lenS(sp, "l1", F, y1, 0, R.p, nm(R.p, R.m), CP, { t:seg(e, .15, .55), x0, x1 }); lenS(sp, "l2", F, y2, R.p, R.p + bckw * R.k, nm(R.k, R.n), CG, { t:seg(e, .5, .95), x0, x1 }); if(tot > 0 && Math.abs(R.rv) > 1e-6) lenS(sp, "l3", F, yt, 0, R.rv, lgs ? lgT(R.b, R.r, R.dec) : R.num ? fx(R.rv, d) : `${vs(R.rv)} ${Math.abs(R.rv) === 1 ? "step" : "steps"}`, CA, { t:tot, x0, x1 });
    }
  }
  /* Explore: slide the top ruler, and drag the line */
  const LR = { "2":{ b:"2", up:[0, 5], lo:[-1, 8] }, "3":{ b:"3", up:[0, 3], lo:[-1, 5] }, "10":{ b:"10", up:[0, 3], lo:[-2, 6] }, n:{ num:1, up:[0, 1], lo:[0, 1] } };
  function scSlLive(sp, k, L){
    const Z = LR[L.r], num = !!Z.num, u = G.u, b = roomK(k), B = num ? T10 : toQ(Z.b), dec = num || L.r === "10", pad = num ? 0 : .45, R = { b:B, num, dec, up:[Z.up[0] - pad, Z.up[1] + pad], lo:[Z.lo[0] - pad, Z.lo[1] + pad] }, F = rulF(b.x + u * 1.1, b.x + b.w - u * 1.1, num ? -1.02 : R.lo[0], num ? 2.02 : R.lo[1]), F2 = num ? rulF(b.x + u * 1.1, b.x + b.w - u * 1.1, L.s < -1e-6 ? L.s - .05 : -.02, L.s < -1e-6 ? 1.02 : Math.max(1.62, L.s + L.c + .06)) : F, h = Math.min(u * 2.6, b.h * .17), big = Math.min(u * 2, b.w / 10), Y = midY(b, big * 1.5 + u * 3 + h, h + u * 7), FF = num && S.drag && L.fr || F2; if(!S.drag) L.fr = F2;
    G.rf = { F:FF, Y, h }; const f = Math.pow(num ? 10 : qv(B), L.s), tp = Math.pow(num ? 10 : qv(B), L.c), r = f * tp, W = v => num || dec ? vs(+v.toPrecision(4)) : tT(powQ(B, Math.round(Math.log(v) / Math.log(qv(B)))));
    const on = L.s + L.c <= R.lo[1] + 1e-6 && L.s + L.c >= R.lo[0] - 1e-6; twoS(sp, FF, Y, h, R, L.s, { hotU:v => near0(v, 0) || near0(v, L.c), hotL:v => near0(v, L.s) || on && near0(v, L.s + L.c), mustL:num ? [[L.s, W(f)]].concat(on ? [[L.s + L.c, W(r)]] : []) : [], mustU:num ? [[L.c, W(tp)]] : [], cut:b.x + b.w + u * .2 }); hairS(sp, "hr", FF.X(L.s + L.c), Y - h * .3, Y + h * (on ? .3 : .1)); hairS(sp, "hr2", FF.X(L.s + L.c), Y + h * .96, Y + h + u * .5);
    topT(sp, "tt", b, `[b]${W(f)}[/] × [b]${W(tp)}[/] ${num ? "≈" : "="} [b]${W(r)}[/]`.replace("≈", Math.abs(r - +r.toPrecision(4)) < 1e-9 * r ? "=" : "≈"), { fs:big });
    const y1 = Y + h + u * 2.3, two = L.s < 0 || L.c > 1e-6 && FF.s * (Math.abs(L.s) + L.c) / 2 < u * 3.6, nm = v => num ? fx(v, 3) : `${vs(Math.abs(v))} ${Math.abs(v) === 1 ? "step" : "steps"}`; if(Math.abs(L.s) > 1e-6) lenS(sp, "l1", FF, y1, 0, L.s, nm(L.s), CP); if(L.c > 1e-6) lenS(sp, "l2", FF, two ? y1 + u * 2.2 : y1, L.s, L.s + L.c, nm(L.c), CG, { x1:b.x + b.w });
    sp.push(hdlS("s", [FF.X(L.s), Y - h - u * .5], COL.live, u * .55)); sp.push(hdlS("c", [FF.X(L.s + L.c), Y + h + u * .55], COL.live, u * .55));
  }

  /* ---------------- tab 2: the laws, as lengths ---------------- */
  /* one length as a bar with an arrow end */
  function arB(sp, key, x0, x1, y, h, T, c, o){
    o = o || {}; const u = G.u, op = o.o == null ? 1 : o.o, w = Math.abs(x1 - x0), x = Math.min(x0, x1), d = x1 < x0 ? -1 : 1, hd = Math.min(u * .7, w * .4); if(op <= .01 || w < 1) return; const P = d > 0 ? `M${f1(x)} ${f1(y)}H${f1(x + w - hd)}L${f1(x + w)} ${f1(y + h / 2)}L${f1(x + w - hd)} ${f1(y + h)}H${f1(x)}Z` : `M${f1(x + w)} ${f1(y)}H${f1(x + hd)}L${f1(x)} ${f1(y + h / 2)}L${f1(x + hd)} ${f1(y + h)}H${f1(x + w)}Z`;
    sp.push(rawS(key, `<path d="${P}" fill="${o.fill || (c === C2L ? "#ccfbf1" : c === CA ? "#fce7f3" : c === CU ? "#ede9fe" : c === COL.line ? "#f1f5f9" : "#ffedd5")}" stroke="${c}" stroke-width="2"${o.dash ? ' stroke-dasharray="6 5"' : ""} stroke-linejoin="round"/>`, { z:o.z || 2, o:op, fi:[0, .01] }));
    if(T){ const f0 = o.fs || u * 1.12, inn = txW(T, f0) < w - u * (o.room || .9), f = inn ? f0 : Math.max(u * .8, Math.min(f0, f0 * (w - u * .3) / txW(T, f0))), fit = txW(T, f) < w - u * (o.room ? o.room - .5 : .2); if(!fit && o.side){ txc(sp, key + "t", x + w + u * .75 + txW(T, f0 * .95) / 2, y + h / 2, T, f0 * .95, { c, o:op, z:3 }); return; } if(!fit && o.only) return; const hw = txW(T, fit ? f : f0 * .95) / 2; txc(sp, key + "t", fit ? x + w / 2 - d * hd * .28 : clamp(x + w / 2 - d * hd * .28, hw + 2, G.W - hw - 2), fit ? y + h / 2 : o.dn ? y + h + f * .72 : y - f * .66, T, fit ? f : f0 * .95, { c, o:op, z:3 }); }
  }
  /* the law in a box */
  const LAWT = { prod:"log_{~a~}\u2009(~mn~) = [o]log_{~a~}\u2009~m~[/] + [t]log_{~a~}\u2009~n~[/]", quot:"log_{~a~}\u2009(~m~ ÷ ~n~) = [o]log_{~a~}\u2009~m~[/] \u2212 [t]log_{~a~}\u2009~n~[/]", pow:"log_{~a~}\u2009(~m~^{~k~}) = ~k~\u2009[o]log_{~a~}\u2009~m~[/]" };
  function boxT(sp, key, xm, y, T, w, o){ const u = G.u, f = fitF(T, w - u * 2, u * 1.75), W = txW(T, f) + u * 1.6, H = f * 1.9; sp.push(rawS(key, rect(xm - W / 2, y - H / 2, W, H, u * .55, "#f0fdf4", COL.ans, 2.2), { z:1, o })); txc(sp, key + "t", xm, y, T, f, { c:COL.ink, o }); return H; }
  function scLaw(sp, k){
    const L = liveAt(k); if(L){ scTwoLive(sp, k, L); return; }
    const q = S.q, R = S.R, u = G.u, b = roomK(k), fig = k === 0, pw = q.law === "pow", pr = q.law === "prod", let_ = q.kind === "let", p = qv(R.p), y = pw ? 0 : qv(R.y), e = qv(R.e), K = pw ? q.k : 1, bh = u * 1.75, xm = b.x + b.w / 2, dec = R.dec, use = isS(k, "use"), trap = isS(k, "trap"), chk = isS(k, "chk");
    const lo = Math.min(0, e) - (let_ ? .1 : .45), hi = Math.max(p, e, y) + (let_ ? .1 : .55), W0 = Math.min(b.w - u * 1.6, u * 44), F = rulF(xm - W0 / 2, xm + W0 / 2, lo, hi), h = u * 2.1;
    if(use){ useS(sp, k, b); return; }
    if(!let_){
      const yT = b.y + u * 1.4, Y = fig ? b.y + b.h - h - u * .1 : midY(b, u * 9.2, h + u * (atS(k, "law") ? 6.5 : 4)), y1 = Y - u * (fig ? .5 : 1.1) - bh, y2 = y1 - bh - u * (fig ? .5 : 1.5), t = rv(k, "sum"), a = fig ? 0 : rv(k, "a");
      slrS(sp, "rl", F, Y, h, 1, { b:R.b, dec, a:lo, z:hi, must:[[p, tT(R.m, dec)]].concat(pw ? [] : [[y, tT(R.n, dec)]]).concat(t > 0 ? [[e, tT(R.r, dec)]] : []), hot:v => !fig && (near0(v, p) && !atS(k, "sum") || !pw && near0(v, y) && !atS(k, "sum") || t > .9 && near0(v, e)) });
      const lab = (n, v) => a > .5 ? `${lgT(R.b, n, dec)} = ${vs(v)}` : lgT(R.b, n, dec);
      if(pw){ arB(sp, "b0", F.X(0), F.X(p), y1, bh, lab(R.m, p), CP); for(let i = 1; i < K; i++){ const z = seg(t * (K - 1), i - 1, i); if(z > 0) arB(sp, "b" + i, F.X(p * i), F.X(p * i) + (F.X(p * (i + 1)) - F.X(p * i)) * z, y1, bh, z > .8 ? lgT(R.b, R.m, dec) : "", CP); } }
      else { arB(sp, "b0", F.X(0), F.X(p), y1, bh, lab(R.m, p), CP); const e2 = ease(t), x0 = lerp(F.X(0), F.X(p), e2), wd = F.X(y) - F.X(0); if(pr) arB(sp, "b1", x0, x0 + wd, lerp(y2, y1, e2), bh, lab(R.n, y), CG); else { const flip = seg(t, .25, .75), xs = lerp(F.X(0), F.X(p), ease(seg(t, 0, .5))); arB(sp, "b1", flip < .5 ? xs : xs, flip < .5 ? xs + wd * (1 - 2 * flip) : xs - wd * (2 * flip - 1), y2, bh, flip < .02 || flip > .98 ? lab(R.n, y) : "", CG); } }
      if(t > .6 && Math.abs(e) > 1e-9) lenS(sp, "tot", F, Y + h + u * 1.2, 0, e, `${lgT(R.b, R.r, dec)} = ${vs(e)}`, CA, { t:seg(t, .6, 1), x0:b.x, x1:b.x + b.w });
      if(!fig && atS(k, "sum") && !atS(k, "law")) topT(sp, "tt", b, pw ? `[b]${tT(R.m)}[/]^{${K}} = [b]${tT(R.r, dec)}[/]` : `[b]${tT(R.m, dec)}[/] ${opS[q.law]} [b]${tT(R.n, dec)}[/] = [b]${tT(R.r, dec)}[/]`, { fs:u * 1.8 });
      else if(!fig && !atS(k, "sum")) topT(sp, "tt", b, pw ? `${lgT(R.b, R.m, dec)} = ${a > .5 ? `[o]${vs(p)}[/]` : "[e]?[/]"}` : a > .5 ? `${lgT(R.b, R.m, dec)} = [o]${vs(p)}[/]\u2003\u2003${lgT(R.b, R.n, dec)} = [t]${vs(y)}[/]` : `${lgT(R.b, R.m, dec)} = [e]?[/]\u2003\u2003${lgT(R.b, R.n, dec)} = [e]?[/]`, { fs:u * 1.8 });
      if(atS(k, "law")) boxT(sp, "lw", xm, yT + u * .2, LAWT[q.law], b.w, isS(k, "law") ? seg(G.e, .2, .9) : 1);
      return;
    }
    /* with letters: two columns, line by line, and the lengths underneath */
    const st = [["let", 0], ["mul", 1], ["rec", 1], ["law", 2]], two = b.w > u * 25 || b.h < u * 28, gp = u * .7, cw = two ? (b.w - gp) / 2 : b.w, fs = Math.min(u * 1.5, cw / (two ? 11.5 : 15)), rh = fs * 1.62, rows = pw ? 2 : 3, yh = b.y + u * .8, y0 = yh + u * 1.2, xL = b.x + cw / 2, xR = two ? b.x + cw + gp + cw / 2 : xL, colH = rows * rh + u * 2.1, yR = two ? y0 : y0 + colH, Rw = (key, x, yy, T, o, c) => { if(o > .01) txc(sp, key, x, yy, T, fitF(T, cw - u * .8, fs), { c:c || COL.line, o }); };
    const op = fig ? 0 : 1, sh = (yy, key, cp) => { sp.push(rawS(key, rect((key === "cl" ? xL : xR) - cw / 2, yy - u * .8, cw, colH, u * .5, "#fff", "#dbe3ee", 1.6), { z:0, o:op })); txc(sp, key + "t", key === "cl" ? xL : xR, yy, cp, u * .84, { cls:"ui", c:COL.muted, o:op }); };
    if(!fig){
      sh(yh, "cl", "as logarithms"); sh(two ? yh : yR - u * 1.2 + u * .0, "cr", "as powers"); const yl = i => y0 + rh * (i + .45), yr = i => (two ? y0 : yR) + rh * (i + .45), l1 = rv(k, "let"), l2 = rv(k, "mul"), l3 = rv(k, "rec");
      Rw("a1", xL, yl(0), "[o]log_{~a~}\u2009~m~ = ~x~[/]", 1); if(!pw) Rw("a2", xL, yl(1), "[t]log_{~a~}\u2009~n~ = ~y~[/]", 1); Rw("p1", xR, yr(0), "[o]~m~ = ~a~^{~x~}[/]", l1); if(!pw) Rw("p2", xR, yr(1), "[t]~n~ = ~a~^{~y~}[/]", l1);
      const J = pw ? "~m~^{~k~}" : pr ? "~mn~" : "~m~ ÷ ~n~", P0 = pw ? "(~a~^{~x~})^{~k~}" : pr ? "~a~^{~x~} × ~a~^{~y~}" : "~a~^{~x~} ÷ ~a~^{~y~}", P1 = pw ? "~a~^{~kx~}" : pr ? "~a~^{~x~ + ~y~}" : "~a~^{~x~ \u2212 ~y~}", i = rows - 1; if(atS(k, "mul")) Rw("p3", xR, yr(i), l2 > .5 ? `${J} = ${P1}` : `${J} = ${P0} = [e]?[/]`, 1, COL.ink); if(atS(k, "rec")) Rw("a3", xL, yl(i), l3 > .5 ? `log_{~a~}\u2009(${J}) = ${pw ? "~kx~" : pr ? "~x~ + ~y~" : "~x~ \u2212 ~y~"}` : `log_{~a~}\u2009(${J}) = [e]?[/]`, 1, COL.ink); void st;
    }
    /* the lengths */
    const top = fig ? b.y : (two ? y0 + colH : yR + colH) + u * .2, lw = atS(k, "law") ? 1 : 0, lwo = lw ? isS(k, "law") ? seg(G.e, .2, .9) : 1 : 0, by = top + Math.max(u * 2.2, (b.y + b.h - top - bh * 2 - u * 2 - (lw ? u * 4 : 0)) * .45), W1 = Math.min(b.w - u * 1.4, u * 42), num = chk || trap, vals = num || lo < -.2, mx = vals ? Math.max(p, p + (pr ? y : 0), pw ? e : 0) : pr ? 5 : pw ? 2 * K : 5, mn = vals ? Math.min(0, e) : 0, F1 = rulF(xm - W1 / 2, xm + W1 / 2, mn, mx), P = vals ? p : pr ? 3 : pw ? 2 : 5, Yy = vals ? y : 2, nmx = (a1, l, v, n) => num ? `${lgT(R.b, n, dec)} = ${tT(v)}` : lw ? l : a1, t = fig ? 1 : rv(k, "mul");
    const nM = nmx("[o]~x~[/]", "log_{~a~}\u2009~m~", R.p, R.m), nN = pw ? "" : nmx("[t]~y~[/]", "log_{~a~}\u2009~n~", R.y, R.n), nTt = num ? `${lgT(R.b, R.r, dec)} = ${tT(R.e)}` : lw ? pw ? "log_{~a~}\u2009(~m~^{~k~})" : pr ? "log_{~a~}\u2009(~mn~)" : "log_{~a~}\u2009(~m~ ÷ ~n~)" : pw ? "~kx~" : pr ? "~x~ + ~y~" : "~x~ \u2212 ~y~";
    if(pw) for(let i = 0; i < K; i++){ const z = i === 0 ? 1 : seg(t * (K - 1), i - 1, i); arB(sp, "b" + i, F1.X(P * i), F1.X(P * i) + (F1.X(P * (i + 1)) - F1.X(P * i)) * z, by, bh, z > .8 ? nM.replace(/ = .*/, i && num ? "" : "$&") : "", CP); }
    else if(pr){ arB(sp, "b0", F1.X(0), F1.X(P), by, bh, nM, CP); arB(sp, "b1", F1.X(P), F1.X(P) + (F1.X(P + Yy) - F1.X(P)), by, bh, nN, CG, { o:t < 1 && atS(k, "let") ? .35 + .65 * t : 1 }); }
    else { arB(sp, "b0", F1.X(0), F1.X(P), by, bh, nM, CP); arB(sp, "b1", F1.X(P), F1.X(P - Yy), by + bh + u * .5, bh, nN, CG, { o:t < 1 && atS(k, "let") ? .35 + .65 * t : 1, dn:1 }); }
    const E = pw ? P * K : pr ? P + Yy : P - Yy, yt = by - u * 1.1; if(!fig && atS(k, "rec") && rv(k, "rec") > .3) lenS(sp, "tot", F1, yt, 0, E, nTt, CA, { up:1, x0:b.x, x1:b.x + b.w, o:rv(k, "rec") });
    if(lw) boxT(sp, "lw", xm, Math.min(b.y + b.h - u * 2, by + bh * (pr || pw ? 1 : 2) + u * 3.6), LAWT[q.law], b.w, lwo);
  }
  /* using a law: one length that is given, and one that is whole */
  function useS(sp, k, b){
    const q = S.q, u = G.u, U = S.R.u, R = S.R, xm = b.x + b.w / 2, W = Math.min(b.w - u * 1.4, u * 44), pw = q.law === "pow", pr = q.law === "prod", d = U.d, dec = R.dec, top = Math.max(U.lv, U.tv, 0), bot = Math.min(0, U.tv), F = rulF(xm - W / 2, xm + W / 2, bot, top * 1.02), bh = u * 1.9, y = b.y + b.h * .42, t = rv(k, "use"), G1 = `${lgT(R.b, U.g, dec)} ≈ ${fx(U.lv, d)}`;
    topT(sp, "tt", b, `${lgT(R.b, U.to, true)} ≈ ${t > .7 ? `[o]${fx(U.tv, d)}[/]` : "[e]?[/]"}`);
    boxT(sp, "lw", xm, b.y + b.h - u * 2.2, LAWT[q.law], b.w, 1);
    if(pw) for(let i = 0; i < U.k; i++) arB(sp, "u" + i, F.X(U.lv * i), F.X(U.lv * (i + 1)), y, bh, i ? lgT(R.b, U.g, dec) : G1, CP, { o:i ? .35 + .65 * t : 1 });
    else { arB(sp, "u0", F.X(0), F.X(U.lv), y, bh, G1, CP); arB(sp, "u1", F.X(U.lv), F.X(U.tv), pr ? y : y + bh + u * .5, bh, `${lgT(R.b, U.f, dec)} = ${vs(U.w)}`, CG, { dn:!pr, o:.35 + .65 * t }); }
    if(t > .3 && Math.abs(U.tv) > .02) lenS(sp, "ut", F, y - u * 1.2, 0, U.tv, lgT(R.b, U.to, true), CA, { t:seg(t, .3, 1), up:1, x0:b.x, x1:b.x + b.w });
  }
  /* results: the same length back, half of it, or out and back again */
  const LAWR = { rec:"log_{~a~}\u2009(1 ÷ ~x~) = \u2212log_{~a~}\u2009~x~", root:"log_{~a~}\u2009√{x} = ^{1}⁄_{2}\u2009log_{~a~}\u2009~x~", self:"log_{~a~}\u2009(~a~^{~x~}) = ~x~", inv:"~a~^{log ~x~} = ~x~" };
  function scRes(sp, k){
    const L = liveAt(k); if(L){ scTwoLive(sp, k, L); return; }
    const q = S.q, R = S.R, u = G.u, b = roomK(k), fig = k === 0, rs = q.res, B = R.b, xm = b.x + b.w / 2, h = u * 2.1, p = R.p, bh = u * 1.75, [a0, a1] = rs === "rec" ? [-p - .45, p + .45] : rs === "inv" ? [-.4, Math.ceil(p) + .45] : [-.4, p + .6], W = Math.min(b.w - u * 1.6, (a1 - a0) * u * 9), F = rulF(xm - W / 2, xm + W / 2, a0, a1), Y = fig ? b.y + b.h / 2 - h / 2 : midY(b, u * 9.5, h + u * 5), y1 = Y - u * 1 - bh, big = u * 2;
    const c = rv(k, "chk"), rc = rv(k, "rec"), ruler = m => slrS(sp, "rl", F, Y, h, 1, { b:B, a:a0, z:a1, must:m, hot:v => !fig && (near0(v, p) || rs === "rec" && c > .5 && near0(v, -p) || rs === "root" && c > .5 && near0(v, p / 2)) });
    ruler([[p, tT(rs === "self" ? R.n : R.m)]].concat(rs === "rec" ? [[-p, tT(R.r)]] : rs === "root" ? [[p / 2, tT(R.r)]] : [])); if(fig) return;
    if(rs === "self"){ const t = rc; topT(sp, "tt", b, `log[p]_{${tT(B)}}[/]\u2009([p]${tT(B)}[/]^{${p}}) = ${t > .8 ? `[o]${p}[/]` : "[e]?[/]"}`, { fs:big }); hopsS(sp, "hh", F, Y, 0, p, told("say") ? 1 : 0, { lab:`× ${tT(B)}` }); if(t > 0) for(let i = 0; i <= p; i++) txc(sp, "ct" + i, F.X(i), Y + h + u * .9, vs(i), u * 1.05, { c:CP, o:seg(t * (p + 1), i, i + .6) }); if(t > .8) txc(sp, "ctw", xm, Y + h + u * 2.2, "steps from 1", u * .88, { cls:"ui", c:CP, o:seg(t, .8, 1) }); }
    else if(rs === "inv"){ topT(sp, "tt", b, `[p]${tT(B)}[/]^{log ${tT(R.m)}} = ${rc > .8 ? `[b]${tT(R.m)}[/]` : "[e]?[/]"}`.replace("log ", "log₅ ").replace("₅", String(B.n).replace(/\d/g, d => "₀₁₂₃₄₅₆₇₈₉"[d])), { fs:big }); arB(sp, "b0", F.X(0), F.X(p), y1, bh, lgT(B, R.m), CP, { o:told("say") ? 1 : .4 }); hairS(sp, "hr", F.X(p), y1 + bh * .5, Y + h * .25, { o:rc }); }
    else {
      const rec = rs === "rec", RT = rec ? tT(R.r) : `√{${tT(R.m)}}`, F1 = rec ? "(1 ÷ ~x~)" : "√{x}"; topT(sp, "tt", b, atS(k, "chk") ? `log[p]_{${tT(B)}}[/]\u2009[b]${RT}[/] = ${c > .8 ? `[o]${tT(rec ? negQ(R.e) : mulQ(R.e, Q(1, 2)))}[/]` : "[e]?[/]"}` : `log_{~a~}\u2009${F1} = ${rc > .8 ? rec ? "\u2212log_{~a~}\u2009~x~" : "^{1}⁄_{2}\u2009log_{~a~}\u2009~x~" : "[e]?[/]"}`, { fs:big });
      arB(sp, "b0", F.X(0), F.X(p), rec ? y1 : y1 - bh - u * .8, bh, atS(k, "chk") ? `${lgT(B, R.m)} = ${tT(R.e)}` : "log_{~a~}\u2009~x~", CP); const on = Math.max(rc * .999, c); if(rec) arB(sp, "b1", F.X(0), F.X(-p * on), y1, bh, on > .9 ? atS(k, "chk") ? c > .5 ? tT(negQ(R.e)) : "" : "\u2212log_{~a~}\u2009~x~" : "", CG); else { arB(sp, "b1", F.X(0), F.X(p / 2), y1, bh, on > .5 ? atS(k, "chk") ? c > .5 ? `half: ${tT(mulQ(R.e, Q(1, 2)))}` : "" : "half" : "", CG, { o:on }); arB(sp, "b2", F.X(p / 2), F.X(p), y1, bh, "", CG, { o:on * .55 }); }
    }
  }

  /* ---------------- tab 3: lengths that make a whole number of steps ---------------- */
  const termsT = (R, one) => R.T.map((z, i) => `${i ? ` ${z.c < 0 ? "\u2212" : "+"} ` : ""}${z.a > 1 && !one ? z.a + "\u2009" : ""}${lgT(R.b, one ? powQ(z.n, z.a) : z.n, R.dec)}`).join("");
  function scOne(sp, k){
    const L = liveAt(k); if(L){ scTwoLive(sp, k, L); return; }
    const R = S.R, u = G.u, b = roomK(k), fig = k === 0, { b:B, T, N, v, dec } = R, h = u * 2.1, big = Math.min(u * 1.9, b.w / 11), xm = b.x + b.w / 2, s = R.bad ? logV(B, R.bad) : null, trap = isS(k, "trap"), W = Math.min(b.w - u * 1.8, (R.v1 - R.v0 + .8) * u * 14), F = rulF(xm - W / 2, xm + W / 2, R.v0 - .35, R.v1 + .35), rows = T.some(z => z.v < 0) ? T.findIndex(z => z.v < 0) < T.length - 1 && T.slice(T.findIndex(z => z.v < 0)).some(z => z.v > 0) ? 3 : 2 : 1, bh = u * 1.8, hasP = IDX.pw != null, pw = hasP ? rv(k, "pw") : 1, Y = fig ? b.y + b.h - h - u * .2 : midY(b, big * 2.9 + u * 2 + rows * (bh + u * .4), h + u * 4);
    if(fig){ slrS(sp, "rl", F, Y, h, 1, { b:B, dec, a:R.v0 - .35, z:R.v1 + .35 }); barsS(sp, "b", F, Y - u * .5, Math.min(bh, (b.h - h) / rows - u * .5), T.map((z, i) => ({ v:z.v, c:[CP, CG, CU][i % 3] }))); return; }
    const cmb = rv(k, "cmb"), val = rv(k, "val");
    /* the sum, then one logarithm, then the number */
    const l2 = atS(k, "cmb"), t1 = termsT(R, hasP && told("pw")), f = topT(sp, "t1", b, t1, { fs:big }); if(l2) txc(sp, "t2", xm, b.y + big * .75 + f * 1.45, cmb > .5 ? `= ${lgT(B, N, dec)}${atS(k, "val") ? val > .8 ? ` = [o]${tT(R.e)}[/]` : " = [e]?[/]" : ""}` : "= [e]?[/]", f, { c:COL.line });
    slrS(sp, "rl", F, Y, h, 1, { b:B, dec, a:R.v0 - .35, z:R.v1 + .35, must:val > .8 ? [[v, tT(N, dec)]] : [], hot:x => val > .8 && near0(x, v) && !trap });
    let bars = []; T.forEach((z, i) => { const c = [CP, CG, CU][i % 3], g = l2 || i === 0 || hasP ? 1 : 0, dim = !l2 && i ? .4 : 1; if(z.a > 1 && pw < 1) for(let j = 0; j < z.a; j++) bars.push({ v:z.v / z.a, T:lgT(B, z.n, dec, c === CP ? "o" : "t").replace("[p]", "").replace("[/]", ""), c, t:g, dim }); else if(z.a > 1) for(let j = 0; j < 1; j++) bars.push({ v:z.v, T:lgT(B, powQ(z.n, z.a), dec), c, t:g, dim }); else bars.push({ v:z.v, T:lgT(B, z.n, dec), c, t:g, dim }); });
    const e = isS(k, "cmb") ? seg(cmb, 0, .8) : 1, first = T[0].a > 1 && pw < 1 ? T[0].a : 1; bars = bars.map((z, i) => Object.assign(z, { t:l2 ? i < first ? 1 : e : i < first || hasP ? 1 : 0 })); barsS(sp, "b", F, Y - u * .7, bh, bars, { o:1 });
    if(val > 0 && !trap) lenS(sp, "tot", F, Y + h + u * 1.25, 0, v, `${tT(R.e)} ${R.e.d > 1 ? "of a step" : Math.abs(v) === 1 ? "step" : "steps"}`, CA, { t:val, x0:b.x, x1:b.x + b.w });
    if(trap){ lenS(sp, "tr1", F, Y + h + u * 1.2, 0, v, `${lgT(B, N, dec)} = ${tT(R.e)}`, CP, { x0:b.x, x1:b.x + b.w }); if(told("trap")) lenS(sp, "tr2", F, Y + h + u * 3.6, 0, s, `${lgT(B, R.bad, dec, "e")} ${exLog(B, R.bad) ? "=" : "≈"} ${exLog(B, R.bad) ? tT(exLog(B, R.bad)) : fx(s, 2)}`, CA, { t:rv(k, "trap"), x0:b.x, x1:b.x + b.w }); }
  }
  /* pulling a product apart: the lengths aren’t known, so they are drawn any size, and the one that is known is solid */
  const facT = (z, p0) => `${isL(z.n) ? `~${z.n}~` : tT(z.n)}${z.a > 1 && !p0 ? `^{${z.a}}` : ""}`;
  function scEx(sp, k){
    const L = liveAt(k); if(L){ scTwoLive(sp, k, L); return; }
    const q = S.q, R = S.R, u = G.u, b = roomK(k), fig = k === 0, { b:B, F:Z } = R, xm = b.x + b.w / 2, bs = isL(B) ? `~${B}~` : sT(B), lb = `log[p]_{${bs}}[/]\u2009`, nmr = Z.filter(z => z.c > 0).map(z => facT(z)).join(""), den = Z.filter(z => z.c < 0).map(z => facT(z)).join(""), whole = `${lb}(${nmr}${den ? ` ÷ ${den}` : ""})`, sp1 = rv(k, "split"), dn = IDX.down != null ? rv(k, "down") : 1, nm = IDX.num != null ? rv(k, "num") : 0, bh = u * 1.95, U = { x:2.1, y:1.5, a:1 };
    const ln = z => (isL(z.n) ? U[z.n] || 1.8 : clamp(qv(z.e), 1.4, 3)) * z.a, pos = Z.filter(z => z.c > 0).reduce((s, z) => s + ln(z), 0), W = Math.min(b.w - u * 1.4, u * 42), F = rulF(xm - W / 2, xm + W / 2, 0, pos * 1.01), y = fig ? b.y + b.h / 2 : b.y + b.h * (den ? .56 : .6);
    if(!fig){ topT(sp, "tt", b, whole); const j = (f) => Z.map((z, i) => `${i ? ` ${z.c < 0 ? "\u2212" : "+"} ` : ""}${f(z)}`).join(""), l1 = z => `${lb}${z.a > 1 ? `(${facT(z)})` : facT(z)}`, l2 = z => `${z.a > 1 ? z.a + "\u2009" : ""}${lb}${facT(z, 1)}`, l3 = z => z.e ? `[o]${tT(z.e)}[/]` : l2(z), T = nm > .5 ? j(l3) : dn > .5 && IDX.down != null ? j(l2) : j(l1); if(atS(k, "split")) txc(sp, "t2", xm, b.y + u * 4.6, sp1 > .5 ? "= " + T : "= [e]?[/]", fitF("= " + T, b.w - u, u * 1.8), { c:COL.line }); }
    let at = 0, i = 0; Z.forEach((z, zi) => { const c = z.e ? CP : CG, s = z.c < 0 ? -1 : 1, w = ln(z) / z.a, one = z.a > 1 && dn < .5; if(one || z.a === 1){ const e = at + s * w * z.a; arB(sp, "b" + i++, F.X(at), F.X(at) + (F.X(e) - F.X(at)) * (fig ? 1 : 1), s > 0 ? y - bh : y + u * .5, bh, fig ? "" : z.e && nm > .5 ? `${lb}${facT(z)} = ${tT(z.e)}` : `${lb}${facT(z)}`, c, { o:fig || atS(k, "split") ? 1 : zi ? .4 : 1, dn:s < 0 }); at = e; } else for(let j = 0; j < z.a; j++){ const e = at + s * w; arB(sp, "b" + i++, F.X(at), F.X(e), s > 0 ? y - bh : y + u * .5, bh, `${lb}${facT(z, 1)}`, c, { dn:s < 0 }); at = e; } });
    if(!fig && sp1 > .3) lenS(sp, "tot", F, y - bh - u * 1.2, 0, at, whole, CA, { up:1, o:sp1, x0:b.x, x1:b.x + b.w });
  }
  function scPq(sp, k){
    const L = liveAt(k); if(L){ scTwoLive(sp, k, L); return; }
    const R = S.R, u = G.u, b = roomK(k), fig = k === 0, nx = isS(k, "nx") || atS(k, "nx"), Z = nx ? R.A[1] : R.A[0], t = nx ? rv(k, "nx") : rv(k, "pq"), fc = rv(k, "fac"), xm = b.x + b.w / 2, W = Math.min(b.w - u * 1.4, u * 40), P = []; for(let i = 0; i < Math.abs(Z.p); i++) P.push([Z.p < 0 ? -1 : 1, R.L2, 2]); for(let i = 0; i < Math.abs(Z.q); i++) P.push([Z.q < 0 ? -1 : 1, R.L3, 3]); P.sort((x, y) => y[0] - x[0]);
    let hi = 0, lo = 0, at = 0; P.forEach(z => { at += z[0] * z[1]; hi = Math.max(hi, at); lo = Math.min(lo, at); }); const F = rulF(xm - W / 2, xm + W / 2, Math.min(lo, 0), Math.max(hi, .7) * 1.02), bh = u * 1.95, y = b.y + b.h * .56, NN = tT(Z.n), pqT = z => pqH(z).replace(/<i class="lv">(.)<\/i>/g, "~$1~").replace(/<[^>]+>/g, "");
    if(!fig){ topT(sp, "tt", b, `log_{~a~}\u2009[b]${NN}[/] = ${t > .7 ? pqT(Z) : "[e]?[/]"}`); const k0 = b.y + b.h - u * 1.2; txc(sp, "kn", xm, k0, "[o]log_{~a~}\u20092 = ~p~[/]\u2003\u2003[t]log_{~a~}\u20093 = ~q~[/]", u * 1.25, { c:COL.line }); }
    if(fig){ arB(sp, "f0", F.X(0), F.X(R.L2), y - bh, bh, "~p~", CP); arB(sp, "f1", F.X(R.L2), F.X(R.L2 + R.L3), y - bh, bh, "~q~", CG); return; }
    const show = nx ? 1 : fc; at = 0; P.forEach(([s, w, n], i) => { const e = at + s * w; arB(sp, "b" + i, F.X(at), F.X(e), s > 0 || hi === 0 ? y - bh : y + u * .5, bh, t > .5 ? n === 2 ? "~p~" : "~q~" : `log_{~a~}\u2009${n}`, n === 2 ? CP : CG, { o:.25 + .75 * show, dn:s < 0 && hi > 0 }); at = e; }); if(t > .3) lenS(sp, "tot", F, y - bh - u * 1.2, 0, at, `log_{~a~}\u2009${NN}`, CA, { up:1, o:t, x0:b.x, x1:b.x + b.w });
  }
  /* the two sides of a mistake, as lengths */
  function scBad(sp, k){
    const L = liveAt(k); if(L){ scTwoLive(sp, k, L); return; }
    const q = S.q, R = S.R, u = G.u, b = roomK(k), fig = k === 0, K = q.bad, xm = b.x + b.w / 2, B = R.b, M = tT(R.m), N = R.n ? tT(R.n) : "", lb = `log[p]_{${sT(B)}}[/]\u2009`, giv = K === "sum" ? `${lb}(${M} + ${N})` : K === "div" ? `${lb}${M} ÷ ${lb}${N}` : `(${lb}${M})^{${q.k}}`, line = K === "sum" ? `${lb}${M} + ${lb}${N}` : K === "div" ? `${lb}(${M} ÷ ${N})` : `${q.k}\u2009${lb}${M}`, v1 = K === "pow" ? Math.pow(qv(R.p), q.k) : qv(R.t), v2 = K === "pow" ? qv(R.t) : qv(R.w), mx = Math.max(v1, v2), F = rulF(b.x + u * .9, b.x + Math.min(b.w - u * .9, u * 46), 0, mx + .3), bh = u * 1.95, f = rv(k, "find"), t = rv(k, "true"), y1 = fig ? b.y + b.h * .5 - bh - u * .6 : b.y + b.h * .36, y2 = y1 + bh + (fig ? u * 1.2 : u * 3.4);
    if(!fig) topT(sp, "tt", b, `${giv} ${t > .5 ? "[e]≠[/]" : "="} ${line}`);
    const row = (key, y, T, v, o, c, done) => { if(!fig) txc(sp, key + "n", F.x, y - u * .95, T, fitF(T, b.w - u * 2, u * 1.25), { a:"start", c:COL.line }); arB(sp, key, F.X(0), F.X(v), y, bh, done ? tT(toQ(v)) : "", c, { o:fig ? .5 : done ? o : 0 }); for(let i = 0; done && i <= Math.floor(mx + .3); i++) sp.push(lnS(key + "k" + i, [F.X(i), y + bh + u * .15], [F.X(i), y + bh + u * .5], COL.soft, { sw:1.6, o })); if(!fig && !done) txc(sp, key + "q", F.x + u * 1.2, y + bh / 2, "?", u * 1.6, { c:CA, cls:"ui" }); };
    row("r1", y1, giv, v1, f, CP, fig || f > .3); if(fig || atS(k, "true")) row("r2", y2, line, v2, t, CG, fig || t > .3);
    if(atS(k, "fix") && told("fix")){ const T = K === "pow" ? LAWT.pow : LAWT[K === "sum" ? "prod" : "quot"]; boxT(sp, "lw", xm, b.y + b.h - u * 2, T, b.w, rv(k, "fix")); }
  }
  /* Explore, for the laws and for one logarithm: two lengths on a ruler, dragged from number to number */
  const EX2 = { "2":[-4, 8, 16], "3":[-3, 6, 27], "6":[-2, 4, 36], "10":[-2, 4, 100], "12":[-1.5, 3.2, 48] };
  function scTwoLive(sp, k, L){
    const u = G.u, b = roomK(k), B = toQ(L.b), dec = L.b === "10", [lo, hi] = EX2[L.b], F = rulF(b.x + u * 1.6, b.x + b.w - u * 1.8, L.op === "d" ? lo : 0, hi), h = u * 2.1, big = Math.min(u * 1.8, b.w / 12), lm = logV(B, Q(L.m)), ln = logV(B, Q(L.n)), dv = L.op === "d", pw = L.op === "p", bh = u * 1.9, r = dv ? Q(L.m, L.n) : pw ? powQ(Q(L.m), L.k) : Q(L.m * L.n), v = logV(B, r), ex = exLog(B, r), Y = midY(b, big * 1.6 + u * 3.4 + bh * (dv ? 2.3 : 1), h + u * 4.5), yb = Y - u * 1; G.rf = { F, Y };
    const inN = r.d === 1 ? tT(r, dec) : `${tT(Q(L.m))} ÷ ${tT(Q(L.n))}`, off = v > hi + 1e-6 || v < F.v0 - 1e-6;
    topT(sp, "tt", b, `${pw ? `${L.k}\u2009${lgT(B, Q(L.m), dec)}` : `${lgT(B, Q(L.m), dec)} ${dv ? "\u2212" : "+"} ${lgT(B, Q(L.n), dec)}`} = ${lgT(B, null)}${r.d === 1 ? `[b]${inN}[/]` : `([b]${inN}[/])`}`, { fs:big });
    slrS(sp, "rl", F, Y, h, 1, { b:B, dec, a:F.v0, z:hi, pad:u * 1.3, hot:x => ex && near0(x, v) });
    if(pw) for(let i = 0; i < L.k; i++){ if(lm * (i + 1) <= hi + .3) arB(sp, "b" + i, F.X(lm * i), F.X(Math.min(lm * (i + 1), hi + .2)), yb - bh, bh, lgT(B, Q(L.m), dec), CP, { only:i > 0 }); } else { arB(sp, "b0", F.X(0), F.X(lm), yb - bh, bh, lgT(B, Q(L.m), dec), CP, { side:dv }); arB(sp, "b1", F.X(lm), F.X(dv ? lm - ln : lm + ln), dv ? yb - 2 * bh - u * .4 : yb - bh, bh, lgT(B, Q(L.n), dec), CG, dv ? { room:2.1 } : { side:1 }); }
    if(!off && Math.abs(v) > .02) lenS(sp, "tot", F, Y + h + u * 1.3, 0, v, ex ? `${tT(ex)} ${ex.d > 1 ? "of a step" : Math.abs(v) === 1 ? "step" : "steps"}` : `about ${fx(v, 2)} steps`, ex ? COL.ans : CA, { x0:b.x, x1:b.x + b.w });
    sp.push(hdlS("m", [F.X(lm), yb + u * .05], COL.live, u * .52)); if(!pw && Math.abs(ln) > .001) sp.push(hdlS("n", [F.X(dv ? lm - ln : lm + ln), dv ? yb - bh * 1.5 - u * .4 : yb + u * .05], COL.live, u * .52)); else if(!pw) sp.push(hdlS("n", dv ? [F.X(lm) - u * .1, yb - bh * 1.5 - u * .4] : [F.X(lm) + u * .95, yb - bh * .5], COL.live, u * .52));
  }

  /* ---------------- tab 4: equations ---------------- */
  /* whole steps: the unknown is where you land, how many steps it is, or what each step is */
  function scEq(sp, k){
    const L = liveAt(k); if(L){ scFitLive(sp, k, L); return; }
    const q = S.q, R = S.R, u = G.u, b = roomK(k), fig = k === 0, K = q.kind, { b:B, n:N, dec } = R, e = R.e.n, sh = q.sh || 0, xT = sh ? `~x~ ${sh < 0 ? "\u2212" : "+"} ${Math.abs(sh)}` : "~x~", h = u * 2.1, big = Math.min(u * 2, b.w / 9.5), xm = b.x + b.w / 2, W = Math.min(b.w - u * 1.8, (e + 1.1) * u * 9), F = rulF(xm - W / 2, xm + W / 2, -.4, e + .55), Y = fig ? b.y + (b.h - h) / 2 : midY(b, big * 1.5 + u * 5, h + u * 6.5), last = K === "px" ? "pw" : sh ? "undo" : "x", t = rv(k, last), fin = rv(k, K === "px" ? "x" : last), hide = K === "bx";
    const known = t > .95; if(hide){ const X0 = F.X(-.4) - u * .5, X1 = F.X(e + .55) + u * .5; sp.push(rawS("rl", `${rect(X0, Y, X1 - X0, h, u * .32, "#fefce8", "#e3d8a3", 1.6)}<path d="M${f1(X0 + 3)} ${f1(Y)}H${f1(X1 - 3)}${[...Array(e + 1).keys()].map(i => `M${f1(F.X(i))} ${f1(Y)}v${f1(h * .26)}`).join("")}" stroke="${COL.line}" stroke-width="2"/>`, { z:1 })); for(let i = 0; i <= e; i++) txc(sp, "n" + i, F.X(i), Y + h * .62, i === 0 ? "1" : i === e ? tT(N) : known ? tT(powQ(B, i)) : "?", u * 1.02, { c:i === 0 || i === e || known ? CN : CA }); }
    else slrS(sp, "rl", F, Y, h, 1, { b:B, dec, a:-.4, z:e + .55, hot:x => !fig && (near0(x, e) && (K !== "lx" || known)) });
    if(fig) return;
    const st = hide ? (told("idx") ? 1 : 0) : K === "px" ? t : t, lab = hide ? known ? `× ${tT(B)}` : "× ~x~" : `× ${tT(B, dec)}`; if(st > 0) hopsS(sp, "hp", F, Y, 0, e, st, { lab, hh:clamp(F.s * .42, u * .85, clamp(Y - b.y - big * 2.85 - u * 1.3, u * .86, u * 2.4)) }); if(st > .5) for(let i = 0; i <= e; i++) txc(sp, "ct" + i, F.X(i), Y + h + u * .85, vs(i), u * 1.02, { c:CP, o:seg(st, .5, 1) });
    const LH = K === "lx" ? `log[p]_{${sT(B)}}[/]\u2009${sh ? `(${xT})` : xT} = [o]${e}[/]` : K === "bx" ? `log[p]_{~x~}[/]\u2009[b]${tT(N)}[/] = [o]${e}[/]` : `[p]${tT(B)}[/]^{${xT}} = [b]${tT(N)}[/]`, L2 = K === "lx" ? `${xT} = [p]${tT(B)}[/]^{${e}}` : K === "bx" ? `~x~^{${e}} = [b]${tT(N)}[/]` : `[p]${tT(B)}[/]^{${xT}} = [p]${tT(B)}[/]^{${e}}`, two = K === "px" ? "pw" : "idx"; const f = topT(sp, "t1", b, LH, { fs:big }); if(told(two)) txc(sp, "t2", xm, b.y + big * .75 + big * 1.45, L2, Math.min(f, fitF(L2, b.w - u, big)), { c:COL.line, o:rv(k, two) });
    if(fin > .3) txc(sp, "an", xm, Math.min(Y + h + u * 4.1, b.y + b.h - u * 1.3), `~x~ = ${tT(R.x, dec)}`, u * 2, { c:COL.ans, o:seg(fin, .3, 1) });
  }
  /* log x + log 4 = log 28: one length isn’t known */
  function scEqL(sp, k){
    const L = liveAt(k); if(L){ scFitLive(sp, k, L); return; }
    const q = S.q, R = S.R, u = G.u, b = roomK(k), fig = k === 0, { b:B, c:C, rh, e, x, dec } = R, xm = b.x + b.w / 2, lb = `log[p]_{${sT(B)}}[/]\u2009`, lx = logV(B, x), lc = logV(B, C), lr = logV(B, rh), ps = q.s > 0, mx = ps ? lr : lx, W = Math.min(b.w - u * 1.4, u * 40), F = rulF(xm - W / 2, xm + W / 2, 0, mx * 1.01), bh = u * 1.95, big = Math.min(u * 1.9, b.w / 11), y = fig ? b.y + b.h / 2 : midY(b, big * 4.6 + bh * 2 + u * .6, bh + u * 5), t = rv(k, "x"), RT = e ? `[o]${tT(e)}[/]` : `${lb}[b]${tT(rh, dec)}[/]`, one = ps ? `${tT(C)}~x~` : `~x~ ÷ ${tT(C)}`, D = `${lb}~x~ ${ps ? "+" : "\u2212"} ${lb}${tT(C)} = ${RT}`;
    if(!fig){ topT(sp, "t1", b, D, { fs:big }); if(told("join")) txc(sp, "t2", xm, b.y + big * 2.2, `${lb}(${one}) = ${RT}`, big, { c:COL.line, o:rv(k, "join") }); if(told("both")) txc(sp, "t3", xm, b.y + big * 3.6, `${one} = [b]${tT(rh, dec)}[/]`, big, { c:COL.line, o:rv(k, "both") }); if(t > .3) txc(sp, "an", xm, b.y + b.h - u * 1.3, `~x~ = ${tT(x, dec)}`, u * 2, { c:COL.ans, o:seg(t, .3, 1) }); }
    const xl = t > .6 ? `${lb}[b]${tT(x, dec)}[/]` : `${lb}~x~`; arB(sp, "b0", F.X(0), F.X(lx), y - bh, bh, fig ? "" : xl, CP, { dash:t < .6 }); arB(sp, "b1", F.X(lx), F.X(ps ? lx + lc : lx - lc), ps ? y - bh : y - 2 * bh - u * .5, bh, fig ? "" : `${lb}${tT(C)}`, CG); arB(sp, "b2", F.X(0), F.X(lr), y + u * .6, bh, fig ? "" : e && !told("both") ? `${tT(e)} steps` : `${lb}${tT(rh, dec)}`, COL.line, { dn:1 });
  }
  /* how many lengths of log 2 fit into log 20? */
  function scTk(sp, k){
    const L = liveAt(k); if(L){ scFitLive(sp, k, L); return; }
    const q = S.q, R = S.R, gr = q.kind === "gr", u = G.u, b = roomK(k), fig = k === 0, B = gr ? R.f : R.b, N = gr ? R.t : R.n, v = R.v, V = gr ? "~t~" : "~x~", bT = gr ? vs(qv(B)) : tT(B), nT = gr ? vs(qv(N)) : tT(N), xm = b.x + b.w / 2, big = Math.min(u * 2, b.w / 10), h = u * 2.1, up = qv(B) > 1;
    const fitO = fig ? 0 : pg(k, "power", .1, .7), y0 = b.y + big * .75, eq = gr && !told("est") ? "" : `[p]${bT}[/]^{${V}} = [b]${nT}[/]`, dv = rv(k, "div"), dn = atS(k, "calc");
    if(!fig){
      if(eq) topT(sp, "t1", b, !gr && R.co > 1 && !told("first") ? `${R.co} × [p]${bT}[/]^{${V}} = [b]${tT(mulQ(N, Q(R.co)))}[/]` : eq, { fs:big });
      if(gr && !eq) txc(sp, "t0", xm, y0, q.r > 0 ? `${q.r}% more each ${R.c.u[0]}` : `${-q.r}% less each ${R.c.u[0]}`, u * 1.5, { cls:"ui", c:COL.line });
      const l2 = atS(k, "both") && rv(k, "both"), l3 = rv(k, "power"); if(l2 > 0 && l3 < .5) txc(sp, "t2", xm, y0 + big * 1.45, `log_{10}\u2009([p]${bT}[/]^{${V}}) = log_{10}\u2009[b]${nT}[/]`, fitF(`log_{10}\u2009(${bT}^{${V}}) = log_{10}\u2009${nT}`, b.w - u, big), { c:COL.line, o:l2 * (1 - l3) }); if(l3 > .2) txc(sp, "t3", xm, y0 + big * 1.45, `${V}\u2009[o]log_{10}\u2009${bT}[/] = log_{10}\u2009[b]${nT}[/]`, fitF(`${V}\u2009log_{10}\u2009${bT} = log_{10}\u2009${nT}`, b.w - u, big), { c:COL.line, o:seg(l3, .2, 1) });
    }
    /* first the ruler with steps of × b */
    if(fitO < 1){
      const o = 1 - fitO, lo = Math.floor(v), hi = Math.ceil(v), [a0, a1] = gr ? [-.02 * v, hi + .02 * v + .3] : [-.4, hi + .5], W = Math.min(b.w - u * 1.8, gr ? 1e9 : (a1 - a0) * u * 9), F = rulF(xm - W / 2, xm + W / 2, a0, a1), Y = fig ? b.y + (b.h - h) / 2 : midY(b, gr ? big * 2.6 + u * 5.4 : big * 1.5 + u * 5, h + u * 4), es = gr ? told("est") ? rv(k, "est") : told("say") ? .0001 : 0 : rv(k, "est"), dec = gr;
      if(!gr){ if(!fig && told("est")) bandS(sp, "bd", F, Y, h, lo, hi, { z:2, o:.7 * o * es }); slrS(sp, "rl", F, Y, h, 1, { b:B, a:a0, z:a1, o }); if(!fig && told("est")){ hopsS(sp, "hp", F, Y, 0, lo, es, { lab:`× ${bT}`, o }); for(let i = 0; i <= hi; i++) txc(sp, "ct" + i, F.X(i), Y + h + u * .85, vs(i), u * 1.02, { c:CP, o:o * es }); pinS(sp, "pn", F, Y, v, nT, { c:CA, up:u * 2.6, o:o * es, x0:b.x, x1:b.x + b.w }); } }
      else { const X0 = F.X(a0) - u * .4, X1 = F.X(a1) + u * .4, m = hi, sayT = fig ? 1 : rv(k, "say"), op = o; sp.push(rawS("rl", `${rect(X0, Y, X1 - X0, h, u * .32, "#fefce8", "#e3d8a3", 1.6)}<path d="M${f1(X0 + 3)} ${f1(Y)}H${f1(X1 - 3)}${[...Array(m + 1).keys()].map(i => `M${f1(F.X(i))} ${f1(Y)}v${f1(h * .24)}`).join("")}" stroke="${COL.line}" stroke-width="2"/>`, { z:1, o:op }));
        const stv = m > 14 ? 4 : m > 8 ? 2 : 1; if(!fig && sayT > 0) for(let i = 0; i < m; i++) hopS(sp, "g" + i, F, Y, i, i + 1, { t:seg(sayT * m, i, i + 1), lab:F.s > txW(`× ${bT}`, u * .9) + 4 ? `× ${bT}` : "", hh:clamp(F.s * .5, u * .5, u * 1.8), fs:u * .86, o:op, sw:2 }); if(F.s <= txW(`× ${bT}`, u * .9) + 4 && sayT > .3 && !fig) txc(sp, "gl", xm, Y - clamp(F.s * .5, u * .5, u * 1.8) - u * 1.2, `× ${bT} each ${R.c.u[0]}`, u * 1, { c:CP, o:op });
        for(let i = 0; i <= m; i += stv){ txc(sp, "gn" + i, F.X(i), Y + h * .62, i === 0 ? "1" : sfT(Math.pow(qv(B), i), 3), fitF("0.00", F.s * stv * .92, u * .92), { c:CN, o:op * (i ? sayT : 1) }); if(!fig) txc(sp, "gc" + i, F.X(i), Y + h + u * .8, vs(i), u * .95, { c:CP, o:op }); } if(!fig) txc(sp, "gu", xm, Y + h + u * 2.1, R.c.u[1], u * .88, { cls:"ui", c:CP, o:op }); if(!fig && told("est")) pinS(sp, "pn", F, Y, v, nT, { c:CA, up:u * 4.1, o:op * rv(k, "est"), x0:b.x, x1:b.x + b.w }); }
    }
    /* then the logarithms as lengths */
    if(fitO > 0) fitS(sp, b, y0 + big * 2.2, Math.abs(Math.log10(qv(B))), Math.abs(Math.log10(qv(N))), v, { t:dv, bT, nT, V, o:fitO, up, done:dn || isS(k, "true"), dp:gr ? 1 : 2, big });
  }
  /* the length of log n, and under it as many lengths of log b as will fit */
  function fitS(sp, b, top, lb, ln, v, o){
    const u = G.u, xm = b.x + b.w / 2, W = Math.min(b.w - u * 1.6, u * 44), F = rulF(xm - W / 2, xm + W / 2, 0, Math.max(ln, lb * Math.ceil(v - 1e-9)) * 1.01), bh = u * 2, op = o.o, free = b.y + b.h - top, y1 = top + Math.max(u * 1.4, free * .16), y2 = y1 + bh + u * .5, n = Math.ceil(v - 1e-9), w = F.s * lb; arB(sp, "fn", F.X(0), F.X(ln), y1, bh, `log_{10}\u2009[b]${o.nT}[/]${o.up ? "" : ""}`, COL.line, { o:op });
    const full = Math.floor(v + 1e-9), nm = `log_{10}\u2009${o.bT}`, inn = txW(nm, u * 1.05) < w - u * .8, T = Math.max(1, o.t * n); for(let i = 0; i < n; i++){ const z = i === 0 ? 1 : seg(T, i, i + 1), part = Math.min(1, v - i) * z; if(z <= 0) continue; const x0 = F.X(lb * i), x1 = F.X(lb * (i + part)); if(i >= full && part > 0){ sp.push(rawS("fp", `<path d="M${f1(x0)} ${f1(y2)}H${f1(x1)}V${f1(y2 + bh)}H${f1(x0)}Z" fill="#ffedd5" stroke="${CP}" stroke-width="2"/><path d="M${f1(x1)} ${f1(y2)}H${f1(F.X(lb * (i + 1)))}V${f1(y2 + bh)}H${f1(x1)}" fill="none" stroke="${CP}" stroke-width="1.6" stroke-dasharray="4 5" opacity=".6"/>`, { z:2, o:op, fi:[0, .01] })); } else arB(sp, "f" + i, x0, x1, y2, bh, inn ? nm : "", CP, { o:op }); if(o.t > 0 && (n <= 14 || i % 5 === 4 || i === full - 1) && i < full && z > .9) txc(sp, "fc" + i, (F.X(lb * i) + F.X(lb * (i + 1))) / 2, y2 + bh + u * .85, vs(i + 1), Math.min(u * 1.02, w * .9), { c:CP, o:op }); }
    if(!inn) txc(sp, "fl", F.X(0) + txW(`each one is ${nm}`, u * 1.02) / 2, y2 + bh + u * (o.t > 0 ? 2.1 : 1), `each one is ${nm}`, u * 1.02, { c:CP, o:op });
    if(o.t > .6 || o.done){ const T1 = o.done ? `${o.V} ≈ [o]${fx(v, o.dp)}[/]` : `${o.V} = log_{10}\u2009[b]${o.nT}[/] ÷ [o]log_{10}\u2009${o.bT}[/]`; txc(sp, o.done ? "fa" : "fd", xm, Math.min(b.y + b.h - u * 1.3, y2 + bh + u * (inn ? 3.6 : 4.6)), T1, fitF(T1, b.w - u, o.big), { c:COL.line, o:op * (o.done ? 1 : seg(o.t, .6, 1)) }); }
    return { F, y1, bh, y2 };
  }
  function scFitLive(sp, k, L){
    const u = G.u, b = roomK(k), big = Math.min(u * 2, b.w / 10), v = Math.log(L.n) / Math.log(L.a), F0 = rulF(b.x + u, b.x + b.w - u, 0, 3), h = u * 1.9, Y = b.y + big * 1.7 + u * 1.6; topT(sp, "tt", b, `[p]${L.a}[/]^{~x~} = [b]${vs(L.n)}[/]`, { fs:big }); G.rf = { F:F0, Y }; slrS(sp, "rl", F0, Y, h, 1, { b:T10, num:1, dec:true, a:0, z:3 }); sp.push(hdlS("n", [F0.X(Math.log10(L.n)), Y], COL.live, u * .52)); txc(sp, "rlc", b.x + b.w / 2, Y + h + u * .9, "drag to choose the number on the right", u * .86, { cls:"ui", c:COL.muted });
    const lb = Math.log10(L.a), ln = Math.log10(L.n), bh = u * 1.9, y1 = Y + h + u * 2.2, y2 = y1 + bh + u * .45, n = Math.ceil(v - 1e-9), full = Math.floor(v + 1e-9), nm = `log_{10}\u2009${L.a}`, w = F0.s * lb, inn = txW(nm, u) < w - u * .8; arB(sp, "fn", F0.X(0), F0.X(ln), y1, bh, `log_{10}\u2009[b]${vs(L.n)}[/]`, COL.line); for(let i = 0; i < n; i++){ const p = Math.min(1, v - i), x0 = F0.X(lb * i), x1 = F0.X(lb * (i + p)); if(i >= full) sp.push(rawS("fp", `<path d="M${f1(x0)} ${f1(y2)}H${f1(x1)}V${f1(y2 + bh)}H${f1(x0)}Z" fill="#ffedd5" stroke="${CP}" stroke-width="2"/>`, { z:2, fi:[0, .01] })); else arB(sp, "f" + i, x0, x1, y2, bh, inn ? nm : "", CP); }
    const ex = Math.abs(v - Math.round(v)) < 1e-9; txc(sp, "ans", b.x + b.w / 2, Math.min(y2 + bh + u * 2, b.y + b.h - u * 1.2), `~x~ ${ex ? "=" : "≈"} [o]${ex ? Math.round(v) : fx(v, 2)}[/]`, big, { c:COL.line });
  }

  /* ---------------- tab 5: scales ---------------- */
  /* which part of the scale to draw: the two marks, one step more at each end, and at least five steps */
  function scF(c, L, x0, x1){ let a = Math.floor(Math.min(...L) / c.per - .6), z = Math.ceil(Math.max(...L) / c.per + .6); while(z - a < 5){ if(z * c.per < c.v1) z++; if(z - a < 5 && a * c.per > c.v0) a--; if(z * c.per >= c.v1 && a * c.per <= c.v0) break; } a = Math.max(a, c.v0 / c.per); z = Math.min(z, c.v1 / c.per + (c.per === 1 ? 1 : 0)); return Object.assign(rulF(x0, x1, a * c.per, z * c.per), { a, z }); }
  function sclS(sp, key, c, F, y, h, o){
    o = o || {}; const u = G.u, op = o.o == null ? 1 : o.o; let t = ""; for(let i = F.a; i <= F.z + 1e-9; i++){ t += `M${f1(F.X(i * c.per))} ${f1(y)}v${f1(h * .3)}`; for(let j = 1; j < 10 && i < F.z; j++) if(F.s * c.per / 10 > 4) t += `M${f1(F.X((i + j / 10) * c.per))} ${f1(y)}v${f1(h * (j === 5 ? .2 : .12))}`; }
    sp.push(rawS(key, `${rect(F.x - u * .6, y, F.R - F.x + u * 1.2, h, u * .35, "#fff7ed", "#fed7aa", 1.6)}<path d="M${f1(F.x - u * .45)} ${f1(y)}H${f1(F.R + u * .45)}" stroke="${COL.line}" stroke-width="2.2"/><path d="${t}" stroke="${COL.line}" stroke-width="1.6"/>`, { z:1, o:op })); for(let i = F.a; i <= F.z + 1e-9; i++) txc(sp, key + "n" + i, F.X(i * c.per), y + h * .66, vs(i * c.per), u * 1, { c:CP, o:op, z:2 });
  }
  /* wiggles as high as the waves: H is the height of the tallest */
  const wigS = (x, y, w, H, sd) => { const n = 60, P = []; for(let i = 0; i <= n; i++){ const t = i / n, env = Math.exp(-Math.pow((t - .42) / .2, 2)) + .16 * Math.sin(Math.PI * t); P.push(`${f1(x + w * t)} ${f1(y - H * env * Math.sin(i * 1.92 + sd) * (.8 + .2 * Math.cos(i * 3.1)))}`); } return `M${P.join("L")}`; };
  /* how much of something: two squares, one t times the area of the other */
  function sizS(sp, key, x, y, w, h, t, a, o){
    const big = Math.min(h, w) * .96, s = big / Math.sqrt(t), g = Math.sqrt(t), gi = Math.abs(g - Math.round(g)) < 1e-6 && g <= 12 && g > 1; let gr = ""; if(a === "z" && gi){ for(let i = 1; i < g; i++) gr += `M${f1(x - big / 2 + i * s)} ${f1(y - big / 2)}v${f1(big)}M${f1(x - big / 2)} ${f1(y - big / 2 + i * s)}h${f1(big)}`; }
    const z = a === "z" ? big : Math.max(s, 1.6); sp.push(rawS(key, `<rect x="${f1(x - z / 2)}" y="${f1(y - z / 2)}" width="${f1(z)}" height="${f1(z)}" fill="${a === "z" ? "#bfdbfe" : CN}" stroke="${CN}" stroke-width="${a === "z" ? 1.6 : 0}"/><path d="${gr}" stroke="${CN}" stroke-width=".8" opacity=".5"/>`, { z:2, o }));
  }
  function crdS(sp, key, x, y, w, h, it, c, o){ const u = G.u; sp.push(rawS(key, `${rect(x, y, w, h, u * .55, "#fff", o.on ? CA : "#dbe3ee", o.on ? 2.2 : 1.6)}${icS(it.ic, x + u * 1.35, y + u * 1.2, u * 1.6, CG)}`, { z:1 })); const nm = cap(it.nm), f = fitF(nm, w - u * 3, u * .92, "ui"); txc(sp, key + "n", x + u * 2.5, y + u * 1.2, nm, f, { cls:"ui", a:"start", c:COL.line }); }
  function scScale(sp, k){
    const L = liveAt(k), q = S.q, R = L ? liveR(L) : S.R, c = R.c, K = L ? L.c : q.c, u = G.u, b = roomK(k), fig = k === 0, T = TALK[K], M = !L && R.m && isS(k, "cmp") ? R.m : null, xm = b.x + b.w / 2, ids = q.z != null ? "times" : q.from ? "times" : "two", t = L ? 1 : fig ? 0 : rv(k, ids), unk = q.z == null && !L, sn = unk ? rv(k, "sent") : 1, up = c.dir > 0;
    const lo = R.a.v <= R.z.v ? R.a : R.z, hi = lo === R.a ? R.z : R.a, F = L ? Object.assign(rulF(b.x + u * 1.3, b.x + b.w - u * 1.3, c.v0, c.v1), { a:c.v0 / c.per, z:c.v1 / c.per }) : scF(c, [R.a.v, R.z.v], b.x + u * 1.3, b.x + b.w - u * 1.3), h = u * 2;
    if(fig){ sclS(sp, "sc", c, F, b.y + b.h / 2 - h / 2 + u * .6, h); return; }
    const noC = M && b.h < u * 26.6, ch = noC ? -u * 1.7 : clamp((b.h - u * (M ? 22 : 13)) * .9, u * 4.6, u * 9), gap = u * .8, cw = (b.w - gap) / 2, y0 = b.y + (L ? u * .1 : 0), ys = clamp(y0 + ch + u * 4.4 + (b.h - ch - u * 12) * .3, y0 + ch + u * 4.2, b.y + b.h - h - u * (M ? 12.3 : 4.2)), en = isS(k, "en"), eE = en && told("en") ? rv(k, "en") : 0;
    /* two cards: how much of it there is */
    const V = en ? Math.pow(10, 1.5 * R.st) : R.t, cardY = (it, i, big) => { const x = b.x + i * (cw + gap), cy = y0 + u * 2.2 + (ch - u * 2.2) / 2, inn = ch - u * 3, W1 = cw - u * 1.4, tt = Math.max(V, 1 / V); crdS(sp, "cd" + i, x, y0, cw, ch, it, c, { on:!L && !told(ids) && big }); const o = en ? eE : t; if(K === "eq" && !en) sp.push(rawS("wg" + i, `<path d="${wigS(x + u * .7, cy, W1, big ? inn * .5 * o + .8 : Math.max(inn * .5 / tt, .7) * o + .5, big ? .4 : 1.1)}" fill="none" stroke="${CN}" stroke-width="${big ? 2 : 1.8}" stroke-linejoin="round"/>`, { z:2, o:.25 + .75 * o })); else sizS(sp, "sq" + i, x + cw / 2, cy, W1, inn, tt, big ? "z" : "a", o); if(!o) txc(sp, "cq" + i, x + cw / 2, cy, big ? "?" : "", u * 1.8, { cls:"ui", c:CA }); };
    const zBig = R.t >= 1; if(!noC){ cardY(R.a, 0, !zBig); cardY(R.z, 1, zBig); } const words = en ? `about ${vs(+V.toPrecision(2))} times the energy` : `${tmH(Math.max(R.t, 1 / R.t))} times as ${c.big}${K === "eq" ? "" : ""}`; if(!noC && (en ? eE : t) > .6 && (q.z != null || L || told("sent") || q.two)) txc(sp, "cw", xm, y0 + ch + u * 1.05, words, fitF(words, b.w, u * 1.15, "ui"), { cls:"ui", c:CN, o:seg(en ? eE : t, .6, 1) });
    /* the scale, with the two readings on it */
    sclS(sp, "sc", c, F, ys, h); pin2(sp, "mk", F, ys + h, R.a, R.z, c, unk ? sn : 1, b);
    const capS = (key, C, FF, y, V2) => { const rt = V2.some(v => FF.X(v) > FF.R - u * 5.5), lf = V2.some(v => FF.X(v) < FF.x + u * 5.5), at = !rt ? "end" : !lf ? "start" : "middle"; txc(sp, key, at === "end" ? FF.R + u * .6 : at === "start" ? FF.x - u * .6 : (FF.x + FF.R) / 2, y + h + u * 3.1, C.sc, u * .92, { cls:"ui", a:at === "middle" ? undefined : at, c:COL.muted }); }; capS("scn", c, F, ys, [R.a.v, R.z.v]);
    /* steps of × 10 between them */
    const hopT = (key, FF, y, a, z, C, tt) => { const d = Math.sign(z.v - a.v) * C.per, st = Math.abs(z.v - a.v) / C.per, n = Math.floor(st + 1e-9); for(let i = 0; i < Math.ceil(st - 1e-9); i++){ const p = Math.min(1, st - i), s = seg(tt * st, i, i + p); if(s > 0) hopS(sp, key + i, FF, y, a.v + i * d, a.v + (i + p) * d, { t:s, lab:i < n && (i === 0 || FF.s * C.per > txW("× 10", u * .92) + u * .3) ? "× 10" : "", hh:u * 1.35, c:CP }); } };
    if(!L || R.st) hopT("hp", F, ys, R.a, R.z, c, unk && !told(ids) ? 0 : unk && ids === "times" ? sn : t);
    if(M){ const F2 = scF(M.c, [M.a.v, M.z.v], b.x + u * 1.3, b.x + b.w - u * 1.3), y2 = ys + h + u * 6.8; sclS(sp, "s2", M.c, F2, y2, h); pin2(sp, "m", F2, y2 + h, M.a, M.z, M.c, 1, b); capS("scm", M.c, F2, y2, [M.a.v, M.z.v]); hopT("h2", F2, y2, M.a, M.z, M.c, rv(k, "cmp")); }
    if(L){ G.rf = { F, Y:ys }; sp.push(hdlS("a", [F.X(R.a.v), ys], CG, u * .55)); sp.push(hdlS("z", [F.X(R.z.v), ys], CA, u * .55)); }
  }
  /* the two readings under the scale, moved apart when they are close */
  function pin2(sp, key, F, y, a, z, c, oz, b){ const u = G.u, f = u * 1.08, T = [a, z].map(v => vs(v.v, 1) + c.u), w = T.map(t => txW(t, f) + f * .9), x = [F.X(a.v), F.X(z.v)], bx = x.slice(), g = (w[0] + w[1]) / 2 + 3 - Math.abs(x[1] - x[0]); if(g > 0 && oz > .02){ const s = x[1] >= x[0] ? 1 : -1; bx[0] -= s * g / 2; bx[1] += s * g / 2; const l = s > 0 ? 0 : 1, r = 1 - l, gp = (w[0] + w[1]) / 2 + 3; bx[r] = Math.min(bx[r], b.x + b.w - w[r] / 2); bx[l] = Math.max(Math.min(bx[l], bx[r] - gp), b.x + w[l] / 2); bx[r] = Math.max(bx[r], bx[l] + gp); } pinU(sp, key + "0", x[0], y, T[0], CG, 1, b, bx[0]); if(oz > .02) pinU(sp, key + "1", x[1], y, T[1], CA, oz, b, bx[1]); }
  function pinU(sp, key, x, y, T, c, o, b, bx0){ const u = G.u, f = u * 1.08, w = txW(T, f) + f * .9, bx = clamp(bx0 == null ? x : bx0, b.x + w / 2, b.x + b.w - w / 2), H = f * 1.5, yb = y + u * .7; sp.push(rawS(key, `<path d="M${f1(x - u * .3)} ${f1(yb + 1)}L${f1(x)} ${f1(y + 1)}L${f1(x + u * .3)} ${f1(yb + 1)}Z" fill="${c}"/>${rect(bx - w / 2, yb, w, H, H * .3, c)}`, { z:3, o })); txc(sp, key + "t", bx, yb + H / 2, T, f, { c:"#fff", o, z:4 }); }

  /* =====================================================================
     EXPLORE
     ===================================================================== */
  function needLive(){ if(S.live && S.live.key === qKey) return S.live; S.live = Object.assign({ key:qKey, T:null }, firstLive()); return S.live; }
  const NUMS = [1, 1.2, 1.5, 2, 2.5, 3, 3.5, 4, 4.5, 5, 6, 7, 7.5, 8, 9, 10], LNUM = NUMS.map(v => Math.log10(v)), SNUM = NUMS.filter(v => v > 1 && v < 10).map(v => Math.log10(v) - 1).concat(LNUM), near1 = (A, v) => A.reduce((m, x) => Math.abs(x - v) < Math.abs(m - v) ? x : m, A[0]);
  const EXB = ["2", "3", "6", "10", "12"], NOWS = { eq:["newc", "meck", "five", "six", "felt", "small"], snd:["whis", "conv", "free", "mow", "saw"], ph:["lem", "vin", "tom", "cof", "wat"] };
  function firstLive(){
    const q = S.q, R = S.R, t = q.tab;
    if(t === 1){ if(R.num) return { r:"n", s:near1(SNUM, q.off ? R.p - 1 : R.s), c:near1(LNUM, R.dv ? 0 : R.k) }; const r = LR[q.b] ? q.b : "2", Z = LR[r]; return { r, s:clamp(Math.round(R.s), Z.lo[0], 3), c:clamp(Math.round(R.dv ? R.k : R.k), 0, Z.up[1]) }; }
    if(t === 2 || t === 3){ let b = "2", m = 5, n = 3, op = "m", k = 2; if(t === 3 && q.kind === "one" && EXB.includes(q.b)){ b = q.b; const M = EX2[b][2], T = R.T; if(T.length === 2 && T.every(z => z.a === 1 && z.n.n <= M)){ m = T[0].n.n; n = T[1].n.n; op = T[1].c < 0 ? "d" : "m"; } } else if(t === 2 && q.law === "quot") op = "d"; else if(t === 2 && q.law === "pow"){ op = "p"; m = 5; k = 2; } return { b, m, n, op, k }; }
    if(t === 4) return { a:q.kind === "tk" && R.b.n <= 12 ? R.b.n : 2, n:q.kind === "tk" && R.n.n <= 1000 ? R.n.n : 20 };
    return { c:q.c, a:R.a.v, z:clamp(Math.round(R.z.v / R.c.per * 10) / 10 * R.c.per, R.c.v0, R.c.v1) };
  }
  const itemAt = (c, v) => { const k = NOWS[c].find(x => Math.abs(TH[x][1] - v) < SC[c].per * .04); return k ? { nm:TH[k][0], ic:TH[k][2] } : null; };
  function liveR(L){ const c = SC[L.c], mk = (v, w) => Object.assign({ v, nm:w, ic:"dot" }, itemAt(L.c, v) || {}), st = r6((L.z - L.a) * c.dir / c.per); return { c, a:mk(L.a, "the green one"), z:mk(L.z, "the pink one"), st, t:Math.pow(10, st) }; }
  const twoV = L => { const B = toQ(L.b), r = L.op === "d" ? Q(L.m, L.n) : L.op === "p" ? powQ(Q(L.m), L.k) : Q(L.m * L.n); return { B, r, v:logV(B, r), ex:exLog(B, r) }; };
  /* a number to a power has to stay on the ruler */
  function fitTwo(L){ const M = EX2[L.b]; L.m = clamp(L.m, 1, M[2]); L.n = clamp(L.n, 1, M[2]); if(L.op === "p") while(L.m > 1 && logV(toQ(L.b), powQ(Q(L.m), L.k)) > M[1] + 1e-9) L.m--; }

  /* ---------------- challenges ---------------- */
  const chalH = L => L.T ? `<div class="chal${hitT(L) ? " done" : ""}">${hitT(L) ? "Done ✓" : L.T.h}</div>` : "", chalB = L => L.T ? chip("chal", 1, hitT(L) ? "Another one" : "Skip this one", hitT(L) ? " go" : "") + chip("chal", 0, "Stop") : chip("chal", 1, "Give me a challenge");
  function hitT(L){
    const T = L.T; if(!T) return false; const t = S.q.tab;
    if(t === 1){ if(T.r !== L.r) return false; const b = L.r === "n" ? 10 : +L.r, f = Math.pow(b, L.s), g = Math.pow(b, L.c), eq = (x, y) => Math.abs(x - y) < 1e-6 * y; return T.p ? eq(f * g, T.p) && L.s > 1e-6 && L.c > 1e-6 : eq(f, T.f) && eq(g, T.g) || T.any && eq(f, T.g) && eq(g, T.f); }
    if(t === 2 || t === 3){ if(T.b !== L.b || T.op !== L.op) return false; const z = twoV(L); if(T.m && T.m !== L.m) return false; if(T.n && T.n !== L.n) return false; if(T.k && T.k !== L.k) return false; if(T.v == null) return true; const pwr = x => { const e = exLog(toQ(L.b), Q(x)); return !!(e && e.d === 1); }; return !!z.ex && Math.abs(z.v - T.v) < 1e-9 && (!T.np || !pwr(L.m) && !pwr(L.n)); }
    if(t === 4) return (!T.a || T.a === L.a) && Math.abs(Math.log(L.n) / Math.log(L.a) - T.v) < 1e-9 && (!T.no || L.a !== T.no);
    return T.c === L.c && Math.abs(liveR(L).st - T.st) < .001;
  }
  function newT(L){
    const t = S.q.tab, was = L.T ? L.T.h : "";
    for(let i = 0; i < 90; i++){ let T = null;
      if(t === 1){ const r = Math.random(), num = L.r === "n"; if(num){ if(r < .55){ const [f, g] = pick([[2, 4.5], [1.5, 6], [2.5, 4], [2, 3.5], [1.5, 5], [3, 2.5], [4, 2], [1.2, 5]]); T = { r:"n", f, g, any:1, h:`Show ${vs(f)} × ${vs(g)}.` }; } else { const p = pick([6, 8, 9, 10]); T = { r:"n", p, h:`Find two numbers that multiply to ${p}. Don’t use 1.` }; } } else { const b = +L.r, mx = LR[L.r].up[1], e = rnd(1, Math.min(4, LR[L.r].lo[1] - 1)), g = rnd(1, Math.min(mx, LR[L.r].lo[1] - e)), W = v => vs(Math.pow(b, v)); T = r < .6 ? { r:L.r, f:Math.pow(b, e), g:Math.pow(b, g), h:`Show ${W(e)} × ${W(g)}.` } : { r:L.r, f:Math.pow(b, e), g:Math.pow(b, g), h:`Show ${W(e + g)} ÷ ${W(g)}. Put ${W(g)} above ${W(e + g)}.` }; } }
      else if(t === 2 || t === 3){
        const r = Math.random(), b = t === 3 ? pick(["6", "10", "12", "6", "2"]) : pick(["2", "3", "2"]);
        if(t === 3 && r < .5){ const v = b === "2" ? pick([3, 4, 5]) : 2, N = Math.pow(+b, v); T = { b, op:"m", v, np:1, h:`Make two logarithms with base ${b} that add up to exactly ${v}. Don’t use powers of ${b}.` }; if(b === "2") continue; void N; }
        else if(t === 3 && r < .8){ const [m, n] = pick(b === "6" ? [[3, 12], [4, 9], [2, 18]] : b === "10" ? [[4, 25], [5, 20], [2, 50]] : b === "12" ? [[3, 48], [9, 16], [4, 36], [6, 24]] : [[2, 16]]); if(b === "2") continue; T = { b, op:"m", m, v:2, h:`Finish it: ${E0(`${LG0(toQ(b), Q(m), { dec:b === "10" })} + ${LG0(toQ(b), null)} = 2`)}` }; void n; }
        else if(t === 3){ const B = pick(["3", "2", "6"]), v = pick([1, 2]); T = { b:B, op:"d", v, np:1, h:`Subtract one logarithm from another, with base ${B}, to make exactly ${v}. Don’t use powers of ${B}.` }; }
        else if(r < .4){ const m = rnd(3, 7), n = rnd(2, 6); if(m === n) continue; T = { b, op:"m", m, n, h:`Show ${E0(`${LG0(toQ(b), Q(m))} + ${LG0(toQ(b), Q(n))}`)}.` }; } else if(r < .7){ const n = rnd(2, 5), m = n * rnd(2, 3); T = { b, op:"d", m, n, h:`Show ${E0(`${LG0(toQ(b), Q(m))} ${MINUS} ${LG0(toQ(b), Q(n))}`)}.` }; } else { const m = pick([3, 5, 6]), k = 2; T = { b, op:"p", m, k, h:`Show ${E0(`${LG0(toQ(b), null).replace("?", "")}(${m}${sup(k)})`)} as ${k} equal lengths.` }; }
      }
      else if(t === 4){ const r = Math.random(); if(r < .45){ const a = pick([3, 4, 5, 6, 7, 9]), v = pick([2, 3]); if(Math.pow(a, v) > 1000) continue; T = { a, v, h:`With ${a} on the left, make ${X_} exactly ${v}.` }; } else if(r < .75){ T = { v:1.5, h:`Make ${X_} exactly 1.5. Try 4 or 9 on the left.` }; } else { const v = pick([2, 3]); T = { v, no:L.a, h:`Change both numbers so that ${X_} is exactly ${v}.` }; } }
      else { const c = L.c, C = SC[c], st = pick([1, 2, 3, 2]), x = c === "eq" ? "high" : c === "snd" ? "strong" : "acidic"; T = { c, st, h:`Make the pink one ${vs(Math.pow(10, st))} times as ${x} as the green one.` }; void C; }
      if(!T || T.h === was) continue; const o = L.T; L.T = T; const h = hitT(L); L.T = o; if(h) continue; if(t === 2 || t === 3){ L.b = T.b; L.op = T.op; if(T.k) L.k = T.k; if(T.m && t === 3) L.m = T.m; fitTwo(L); L.T = T; if(hitT(L)){ L.n = L.n > 2 ? L.n - 1 : L.n + 1; } L.T = o; } return T;
    } return null;
  }

  /* ---------------- the cards ---------------- */
  const pick1 = (act, L, cur) => `<div class="ovBtns bsB">${L.map(([v, h]) => tog(act, v === cur, `<span>${h}</span>`).replace(`data-act="${act}"`, `data-act="${act}" data-v="${v}"`)).join("")}</div>`;
  const liveCard = () => frE(liveCard0());
  function liveCard0(){
    const L = needLive(), t = S.q.tab, ch = `${chalH(L)}<div class="ovBtns">${chalB(L)}</div>`;
    if(t === 1){
      const num = L.r === "n", b = num ? 10 : +L.r, f = Math.pow(b, L.s), g = Math.pow(b, L.c), W = v => { const z = num || b === 10 ? null : toQ(v); return z && z.d > 1 ? tH(powQ(Q(b), Math.round(Math.log(v) / Math.log(b)))) : vs(+v.toPrecision(4)); }, B = num ? T10 : Q(b), l = v => `<span class="lg">log</span><sub>${b}</sub>\u202f${W(v)}`;
      return `${pick1("r", [["2", "× 2"], ["3", "× 3"], ["10", "× 10"], ["n", "1 to 10"]], L.r)}<div class="eqLine">${E0(`${l(f)} + ${l(g)} = ${l(f * g)}`)}</div>${vsay(num && f * g > 10.0001 ? "Off the end. Slide the ruler back until its 10 is where its 1 is now." : Math.abs(L.s) < 1e-6 ? "Slide the top ruler. Its 1 shows what you multiply by." : `Every number on the top ruler is above ${W(f)} times itself.`, "ask")}${void B || ""}${ch}`;
    }
    if(t === 2 || t === 3){
      const { B, r, v, ex } = twoV(L), M = EX2[L.b][2], w = ex && ex.d === 1; return `${pick1("b", EXB.map(b => [b, b]), L.b)}${pick1("op", [["m", "add"], ["d", "subtract"], ["p", "a power"]], L.op)}${stepr("m", "First", vs(L.m), L.m <= 1, L.m >= M)}${L.op === "p" ? stepr("k", "Times", vs(L.k), L.k <= 2, L.k >= 4) : stepr("n", "Second", vs(L.n), L.n <= 1, L.n >= M)}${vsay(w ? `Exactly ${vs(ex.n)}: ${eqPW(B, ex, r, { dec:L.b === "10" })}.` : ex ? `Exactly ${tH(ex)} of a step.` : `${LG(B, r, { dec:L.b === "10" })} is about ${P_(v, 2)}. It isn’t a whole number.`, w ? "good" : "ask")}${ch}`;
    }
    if(t === 4){ const v = Math.log(L.n) / Math.log(L.a), ex = Math.abs(v - Math.round(v * 2) / 2) < 1e-9; return `${stepr("a", "Left", vs(L.a), L.a <= 2, L.a >= 12)}${stepr("n", "Right", vs(L.n), L.n <= 2, L.n >= 1000)}<div class="eqLine">${E0(`${X_} = ${FR(L10(vs(L.n)), L10(L.a))}`)}</div>${vsay(ex ? `Exactly ${vs(v)}.` : `${E0(`${X_} ≈ ${P_(v, 2)}`)}${v < 1 ? ", so less than one whole length fits." : `, so ${W10(Math.floor(v))} whole ${Math.floor(v) === 1 ? "length fits" : "lengths fit"}, and part of another.`}`, ex ? "good" : "ask")}${chalH(L)}<div class="ovBtns">${chalB(L)}${window.MMTBeside ? chip("grapher", 1, "On the grapher") : ""}</div>`; }
    const R = liveR(L), c = R.c, T = TALK[L.c], big = R.t >= 1, A = big ? R.z : R.a, Z = big ? R.a : R.z, tt = Math.max(R.t, 1 / R.t); return `${pick1("c", [["eq", "Earthquakes"], ["snd", "Sound"], ["ph", "Acidity"]], L.c)}${stepr("a5", "Green", vs(L.a, 1), L.a <= c.v0, L.a >= c.v1)}${stepr("z5", "Pink", vs(L.z, 1), L.z <= c.v0, L.z >= c.v1)}${vsay(Math.abs(R.st) < 1e-6 ? "They are the same." : T.cmp(A.nm, tmH(tt), Z.nm), "ask")}<div class="eqLine">${E0(`10${sup(vs(Math.abs(R.st), 2))} ${Math.abs(tt - Math.round(tt)) < 1e-6 ? "=" : "≈"} ${tt >= 1e6 ? bigW(+tt.toPrecision(2)) : tt >= 100 ? vs(+tt.toPrecision(2)) : vs(+tt.toPrecision(2), 1)}`)}</div>${void T || ""}${ch}`;
  }

  /* ---------------- hands on the board ---------------- */
  const endOn = () => liveOn() && ST[S.step].sideKey === "live";
  function handDown(p){ if(!endOn()) return false; const h = hitHandle(p); if(!h) return false; const L = needLive(), F = G.rf && G.rf.F; S.drag = { k:h.k, d:F ? F.V(p[0]) - F.V(h.x) : 0 }; void L; return true; }
  function handMove(p){
    if(!S.drag) return; const L = needLive(), t = S.q.tab, k = S.drag.k, F = G.rf && G.rf.F; if(!F) return; const v = F.V(p[0]) - (S.drag.d || 0);
    if(t === 1){ const num = L.r === "n", Z = LR[L.r]; if(k === "s"){ L.s = num ? near1(SNUM, v) : clamp(Math.round(v), Z.lo[0], Z.lo[1]) || 0; if(!num && L.s + L.c > Z.lo[1]) L.c = Math.max(0, Z.lo[1] - L.s); } else L.c = num ? near1(LNUM, v - L.s) : clamp(Math.round(v - L.s), 0, Math.min(Z.up[1], Z.lo[1] - L.s)) || 0; }
    else if(t === 2 || t === 3){ const b = +L.b, lm = Math.log(L.m) / Math.log(b), num = z => clamp(Math.round(Math.pow(b, z)), 1, EX2[L.b][2]); if(k === "m"){ L.m = num(v); fitTwo(L); } else L.n = num(L.op === "d" ? lm - v : v - lm); }
    else if(t === 4) L.n = clamp(Math.round(Math.pow(10, clamp(v, 0, 3))), 2, 1000);
    else if(t === 5){ const c = SC[L.c]; L[k] = r6(clamp(Math.round(v / c.per * 10) / 10 * c.per, c.v0, c.v1)); }
  }
  function handUp(){}
  function handOver(p){ return endOn() && hitHandle(p) ? "grab" : ""; }
  function onAct(act, v){
    if(!endOn()) return; const L = needLive(), d = +v, t = S.q.tab;
    if(act === "grapher"){ toGrapher(L); return; }
    if(act === "chal") L.T = d ? newT(L) : null; else if(act === "r"){ L.r = v; const Z = LR[v]; L.s = v === "n" ? Math.log10(2) : 1; L.c = v === "n" ? Math.log10(3) : 1; void Z; L.T = null; } else if(act === "c"){ L.c = v; const w = { eq:[4, 6], snd:[60, 90], ph:[7, 5] }[v]; L.a = w[0]; L.z = w[1]; L.T = null; }
    else if(act === "b"){ L.b = v; fitTwo(L); if(L.T) L.T = null; } else if(act === "op"){ L.op = v; fitTwo(L); if(L.T) L.T = null; } else if(act === "m"){ L.m += d; fitTwo(L); } else if(act === "k"){ L.k = clamp(L.k + d, 2, 4); fitTwo(L); } else if(act === "n"){ if(t === 4) L.n = clamp(L.n + d, 2, 1000); else { L.n += d; fitTwo(L); } } else if(act === "a") L.a = clamp(L.a + d, 2, 12);
    else if(act === "a5" || act === "z5"){ const c = SC[L.c], k = act[0]; L[k] = r6(clamp(L[k] + d * c.per / 2, c.v0, c.v1)); }
    draw();
  }
  /* the same equation as two graphs: where they cross is the answer */
  function toGrapher(L){ if(!window.MMTBeside) return; const v = Math.log(L.n) / Math.log(L.a), w = Math.max(2, v * .8), h = L.n * .7; window.MMTBeside.open("grapher", [["e", `y = ${L.a}^x`, 3, 0, {}], ["e", `y = ${L.n}`, 0, 0, {}]], { x:w * .75, y:h * .8, a:w, b:h, q:0 }); }
  function dynText(){ return null; }
  /* up and down change the number that matters most on the card · L opens the Law Book */
  function liveKey(e){
    if((e.key === "l" || e.key === "L") && S.set.tab === 2){ LB.open(); return true; }
    if(!endOn()) return false; const t = S.q.tab, u = e.key === "ArrowUp" ? 1 : e.key === "ArrowDown" ? -1 : 0; if(!u) return false; const L = needLive();
    if(t === 1){ const num = L.r === "n", Z = LR[L.r]; if(num){ const i = LNUM.findIndex(z => Math.abs(z - L.c) < 1e-9); L.c = LNUM[clamp(i + u, 0, LNUM.length - 1)]; } else L.c = clamp(L.c + u, 0, Math.min(Z.up[1], Z.lo[1] - L.s)); draw(); return true; } onAct({ 2:L.op === "p" ? "m" : "n", 3:L.op === "p" ? "m" : "n", 4:"n", 5:"z5" }[t], u); return true;
  }

  /* ---------------- the question card ---------------- */
  function cardParts(){
    const q = S.q, R = S.R, K = q.kind, fig = (w, h, u) => cardFig(w, h, u), nH = v => tH(v, R.dec);
    if(q.tab === 1) return { t:R.dv ? "Slide to divide" : "Slide to multiply", s:{ mul:"Two rulers", div:"Two rulers", num:"A slide rule", off:"Off the end" }[K], slot:E0(`${nH(R.m)} ${R.dv ? "÷" : "×"} ${nH(R.n)} = ?`), fig:fig(540, 112, 13.5), note:R.num ? "A slide rule can do this without any working out. How?" : `Can two rulers ${R.dv ? "divide" : "multiply"}? Each step on these is × ${tH(R.b)}.` };
    if(q.tab === 2){ if(K === "res") return { t:"The laws", s:{ rec:"One over a number", root:"A square root", self:"A power of the base", inv:"A logarithm as the power" }[q.res], slot:q.res === "rec" ? E0(`${LA(br(FR("1", X_)))} = ?`) : q.res === "root" ? E0(`${LA(RAD(X_))} = ?`) : q.res === "self" ? E0(`${LG0(R.b, null).replace("?", "")}(${tH(R.b)}${sup(R.p)}) = ?`) : E0(`${tH(R.b)}${sup(LG0(R.b, R.m))} = ?`), fig:fig(520, 78, 12.5), note:"It comes from what you already know." }; const w = q.law === "pow" ? E0(`${LA(br(m_ + sup(k_)))} = ?`) : q.law === "prod" ? E0(`${LA(br(m_ + n_))} = ?`) : E0(`${LA(br(`${m_} ÷ ${n_}`))} = ?`); return { t:"The laws", s:q.law === "pow" ? "The logarithm of a power" : q.law === "prod" ? "The logarithm of a product" : "The logarithm of a quotient", slot:q.let ? w : q.law === "pow" ? E0(`${LG0(R.b, null, o2(R)).replace("?", "")}(${nH(R.m)}${sup(q.k)}) = ?`) : E0(`${LG0(R.b, null, o2(R)).replace("?", "")}(${nH(R.m)} ${opS[q.law]} ${nH(R.n)}) = ?`), fig:fig(520, K === "let" ? 92 : 124, 12.5), note:q.let ? "Start from an index law you know." : "A logarithm is a length. What happens to the lengths?" }; }
    if(q.tab === 3){ const f = fig(520, K === "one" ? 128 : 104, 12.5); if(K === "one") return { t:"Make it one logarithm", s:"No calculator", slot:E0(`${termsH(R)} = ?`), fig:f, note:R.T.some(z => { const e = exLog(R.b, z.n); return e && e.d === 1; }) ? "Make it one logarithm first." : "Not one of these is a whole number. Is the answer?" }; if(K === "ex") return { t:"Pull it apart", s:"Use the laws", slot:E0(`<span class="lg">log</span><sub>${isL(R.b) ? LV(R.b) : tH(R.b, R.dec)}</sub>\u202f${br(inEx(R.F))}`), fig:f, note:"Write it with no products, fractions or powers inside a logarithm." }; if(K === "pq") return { t:"Two you know", s:"Find the others", slot:`${E0(`${LA("2")} = ${p_}`)} <span class="and">and</span> ${E0(`${LA("3")} = ${q_}`)}`, fig:f, note:`What is ${E0(LA(tH(R.A[0].n)))}?` }; const L0 = LG0(R.b, null).replace("?", ""), M = tH(R.m); return { t:"Is it right?", s:"Someone’s working", slot:q.bad === "sum" ? E0(`${L0}(${M} + ${tH(R.n)}) = ${lg(R, R.m)} + ${lg(R, R.n)}`) : q.bad === "div" ? E0(`${FR(lg(R, R.m), lg(R, R.n))} = ${L0}(${M} ÷ ${tH(R.n)})`) : E0(`(${lg(R, R.m)})${sup(q.k)} = ${q.k}\u2009${lg(R, R.m)}`), fig:"", note:"Work out each side." }; }
    if(q.tab === 4){ const sh = q.sh || 0, ins = xS(sh), L0 = R.b ? LG0(R.b, null, o2(R)).replace("?", "") : "", pic1 = fig(520, K === "law" ? 104 : 84, 12.5); if(K === "gr") return { t:R.c.t, s:R.c.ask, slot:"", fig:fig(540, 92, 13), note:R.c.s(q.r) + (q.c === "debt" ? "" : " The numbers are made up."), ic:`<path d="${ICO[R.c.ic]}"/>` }; const slot = K === "lx" ? E0(`${L0}${sh ? br(ins) : ins} = ${R.e.n}`) : K === "px" ? E0(`${tH(R.b)}${sup(ins)} = ${tH(R.n)}`) : K === "bx" ? E0(`<span class="lg">log</span><sub>${X_}</sub>\u202f${tH(R.n)} = ${R.e.n}`) : K === "law" ? E0(`${L0}${X_} ${q.s > 0 ? "+" : MINUS} ${lg(R, R.c)} = ${R.e ? tH(R.e) : lg(R, R.rh)}`) : E0(`${R.co > 1 ? `${R.co} × ` : ""}${tH(R.b)}${sup(X_)} = ${tH(mulQ(R.n, Q(R.co)))}`); return { t:"Solve it", s:{ lx:"Find the number", px:"Find the power", bx:"Find the base", law:"Two logarithms", tk:"The power isn’t whole" }[K], slot, fig:pic1, note:K === "tk" ? "Estimate it first. Which two whole numbers is it between?" : K === "law" ? "Make it one logarithm first." : "Say it the other way: as a power, or as a logarithm." }; }
    return { t:R.c.nm, s:q.from ? "Work backwards" : q.two ? "Together" : "Compare two", slot:"", fig:fig(540, 62, 13.5), note:q.two ? `${cap(R.a.nm)} is about ${R.a.v} dB. How loud are ${W10(q.two)} of them?` : q.from ? `${TALK[q.c].frm(vs(q.from), R.a.nm)} Where is it on the scale?` : `${cap(R.a.nm)} is ${TALK[q.c].mk(R.a.v)} and ${R.z.nm} is ${TALK[q.c].mk(R.z.v)}. How different are they really?` };
  }
  return {
      reset(){ lastSvg = ""; REST.clear(); HOLD.clear(); },
      get $(){ return $; },
      get BANK(){ return BANK; },
      get BF(){ return BF; },
      get BS(){ return BS; },
      get C1(){ return C1; },
      get C1L(){ return C1L; },
      get C2L(){ return C2L; },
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
      get E0(){ return E0; },
      get EQ(){ return EQ; },
      get EQ0(){ return EQ0; },
      get EX2(){ return EX2; },
      get EXB(){ return EXB; },
      get FONTS(){ return FONTS; },
      get FR(){ return FR; },
      get G(){ return G; },
      get GR(){ return GR; },
      get GR0(){ return GR0; },
      get HIDE(){ return HIDE; },
      get HOLD(){ return HOLD; },
      get ICO(){ return ICO; },
      get IDX(){ return IDX; },
      get IXH(){ return IXH; },
      get L10(){ return L10; },
      get LA(){ return LA; },
      get LASTB(){ return LASTB; },
      get LAWH(){ return LAWH; },
      get LAWN(){ return LAWN; },
      get LAWR(){ return LAWR; },
      get LAWT(){ return LAWT; },
      get LB(){ return LB; },
      get LEVS(){ return LEVS; },
      get LG(){ return LG; },
      get LG0(){ return LG0; },
      get LINE(){ return LINE; },
      get LM(){ return LM; },
      get LMIX(){ return LMIX; },
      get LNUM(){ return LNUM; },
      get LR(){ return LR; },
      get LV(){ return LV; },
      get MC(){ return MC; },
      get MINUS(){ return MINUS; },
      get NB(){ return NB; },
      get NOWS(){ return NOWS; },
      get NUM(){ return NUM; },
      get NUMS(){ return NUMS; },
      get O(){ return O; },
      get OVS(){ return OVS; },
      get PC(){ return PC; },
      get PF(){ return PF; },
      get PN(){ return PN; },
      get PT(){ return PT; },
      get PU(){ return PU; },
      get PW(){ return PW; },
      get PW0(){ return PW0; },
      get P_(){ return P_; },
      get Q(){ return Q; },
      get Q1(){ return Q1; },
      get QC(){ return QC; },
      get QE(){ return QE; },
      get QL(){ return QL; },
      get QO(){ return QO; },
      get QS(){ return QS; },
      get RAD(){ return RAD; },
      get REST(){ return REST; },
      get REVEAL(){ return REVEAL; },
      get RV(){ return RV; },
      get S(){ return S; },
      get SC(){ return SC; },
      get SENT(){ return SENT; },
      get SET0(){ return SET0; },
      get SNUM(){ return SNUM; },
      get SQ(){ return SQ; },
      get ST(){ return ST; },
      get STEPL(){ return STEPL; },
      get STORE(){ return STORE; },
      get T10(){ return T10; },
      get TABS(){ return TABS; },
      get TAG(){ return TAG; },
      get TALK(){ return TALK; },
      get TH(){ return TH; },
      get TW(){ return TW; },
      get VF(){ return VF; },
      get W10(){ return W10; },
      get WL(){ return WL; },
      get X_(){ return X_; },
      get Yes(){ return Yes; },
      get a_(){ return a_; },
      get absR(){ return absR; },
      get addQ(){ return addQ; },
      get alongF(){ return alongF; },
      get arB(){ return arB; },
      get asDec(){ return asDec; },
      get askD(){ return askD; },
      get atLev(){ return atLev; },
      get atRest(){ return atRest; },
      get atS(){ return atS; },
      get axAt(){ return axAt; },
      get axesS(){ return axesS; },
      get bandS(){ return bandS; },
      get barsS(){ return barsS; },
      get bigW(){ return bigW; },
      get blend(){ return blend; },
      get boxAt(){ return boxAt; },
      get boxNow(){ return boxNow; },
      get boxOf(){ return boxOf; },
      get boxT(){ return boxT; },
      get br(){ return br; },
      get brQ(){ return brQ; },
      get brkL(){ return brkL; },
      get buildSteps(){ return buildSteps; },
      get bxMix(){ return bxMix; },
      get cand(){ return cand; },
      get cap(){ return cap; },
      get capU(){ return capU; },
      get cardFig(){ return cardFig; },
      get cardGraph(){ return cardGraph; },
      get cardParts(){ return cardParts; },
      get cardWrap(){ return cardWrap; },
      get cellAt(){ return cellAt; },
      get chalB(){ return chalB; },
      get chalH(){ return chalH; },
      get chartF(){ return chartF; },
      get chip(){ return chip; },
      get chipS(){ return chipS; },
      get chips(){ return chips; },
      get chipsOf(){ return chipsOf; },
      get clamp(){ return clamp; },
      get cmpT(){ return cmpT; },
      get coH(){ return coH; },
      get col1(){ return col1; },
      get crdS(){ return crdS; },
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
      get divQ(){ return divQ; },
      get doneS(){ return doneS; },
      get dotS(){ return dotS; },
      get dpFor(){ return dpFor; },
      get draw(){ return draw; },
      get dynText(){ return dynText; },
      get eH(){ return eH; },
      get ease(){ return ease; },
      get easeOf(){ return easeOf; },
      get endOn(){ return endOn; },
      get eqLG(){ return eqLG; },
      get eqP(){ return eqP; },
      get eqPW(){ return eqPW; },
      get esc(){ return esc; },
      get exLog(){ return exLog; },
      get exact(){ return exact; },
      get expS(){ return expS; },
      get f1(){ return f1; },
      get fac1(){ return fac1; },
      get facN(){ return facN; },
      get facQ(){ return facQ; },
      get facT(){ return facT; },
      get facW(){ return facW; },
      get firstLive(){ return firstLive; },
      get fitF(){ return fitF; },
      get fitS(){ return fitS; },
      get fitTwo(){ return fitTwo; },
      get foldP(){ return foldP; },
      get frE(){ return frE; },
      get frL(){ return frL; },
      get frame(){ return frame; },
      get fullQ(){ return fullQ; },
      get fx(){ return fx; },
      get gBtn(){ return gBtn; },
      get gcd(){ return gcd; },
      get gcdL(){ return gcdL; },
      get grows(){ return grows; },
      get hairS(){ return hairS; },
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
      get inEx(){ return inEx; },
      get inp(){ return inp; },
      get insH(){ return insH; },
      get intS(){ return intS; },
      get isHex(){ return isHex; },
      get isInt(){ return isInt; },
      get isL(){ return isL; },
      get isLive(){ return isLive; },
      get isS(){ return isS; },
      get isTen(){ return isTen; },
      get itemAt(){ return itemAt; },
      get k_(){ return k_; },
      get kindOf(){ return kindOf; },
      get lastL(){ return lastL; },
      get lastStep(){ return lastStep; },
      get lastSvg(){ return lastSvg; },
      get lawEx(){ return lawEx; },
      get layoutBoard(){ return layoutBoard; },
      get leftM(){ return leftM; },
      get lenS(){ return lenS; },
      get lerp(){ return lerp; },
      get lerp2(){ return lerp2; },
      get lg(){ return lg; },
      get lgP(){ return lgP; },
      get lgT(){ return lgT; },
      get linS(){ return linS; },
      get listAnd(){ return listAnd; },
      get liveAt(){ return liveAt; },
      get liveCard(){ return liveCard; },
      get liveCard0(){ return liveCard0; },
      get liveD(){ return liveD; },
      get liveKey(){ return liveKey; },
      get liveOn(){ return liveOn; },
      get liveR(){ return liveR; },
      get lnS(){ return lnS; },
      get logAdd(){ return logAdd; },
      get logV(){ return logV; },
      get lw(){ return lw; },
      get m_(){ return m_; },
      get makeQ(){ return makeQ; },
      get met(){ return met; },
      get mi_(){ return mi_; },
      get midY(){ return midY; },
      get miniGraph(){ return miniGraph; },
      get mixC(){ return mixC; },
      get mixF(){ return mixF; },
      get mixV(){ return mixV; },
      get mixW(){ return mixW; },
      get money(){ return money; },
      get mulQ(){ return mulQ; },
      get n_(){ return n_; },
      get near0(){ return near0; },
      get near1(){ return near1; },
      get needLive(){ return needLive; },
      get neg(){ return neg; },
      get negQ(){ return negQ; },
      get newT(){ return newT; },
      get numV(){ return numV; },
      get o2(){ return o2; },
      get okQ(){ return okQ; },
      get onAct(){ return onAct; },
      get onLine(){ return onLine; },
      get onStepDone(){ return onStepDone; },
      get onVote(){ return onVote; },
      get oneText(){ return oneText; },
      get opL(){ return opL; },
      get opS(){ return opS; },
      get opW(){ return opW; },
      get optsL(){ return optsL; },
      get ordS(){ return ordS; },
      get outcomeOf(){ return outcomeOf; },
      get ovFor(){ return ovFor; },
      get p_(){ return p_; },
      get pg(){ return pg; },
      get pgS(){ return pgS; },
      get pick(){ return pick; },
      get pick1(){ return pick1; },
      get pillS(){ return pillS; },
      get pin2(){ return pin2; },
      get pinS(){ return pinS; },
      get pinU(){ return pinU; },
      get pl(){ return pl; },
      get plS(){ return plS; },
      get plain(){ return plain; },
      get planeF(){ return planeF; },
      get planeMix(){ return planeMix; },
      get planeS(){ return planeS; },
      get plotAt(){ return plotAt; },
      get plotF(){ return plotF; },
      get powQ(){ return powQ; },
      get pqH(){ return pqH; },
      get ptS(){ return ptS; },
      get pwP(){ return pwP; },
      get qSig(){ return qSig; },
      get q_(){ return q_; },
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
      get roomK(){ return roomK; },
      get rootQ(){ return rootQ; },
      get roundP(){ return roundP; },
      get rowP(){ return rowP; },
      get rulF(){ return rulF; },
      get rulS(){ return rulS; },
      get runStep(){ return runStep; },
      get rv(){ return rv; },
      get sT(){ return sT; },
      get sameQ(){ return sameQ; },
      get save(){ return save; },
      get sayIt(){ return sayIt; },
      get scBad(){ return scBad; },
      get scEq(){ return scEq; },
      get scEqL(){ return scEqL; },
      get scEx(){ return scEx; },
      get scF(){ return scF; },
      get scFitLive(){ return scFitLive; },
      get scLaw(){ return scLaw; },
      get scOne(){ return scOne; },
      get scPq(){ return scPq; },
      get scRes(){ return scRes; },
      get scScale(){ return scScale; },
      get scSlLive(){ return scSlLive; },
      get scSlide(){ return scSlide; },
      get scTk(){ return scTk; },
      get scTwoLive(){ return scTwoLive; },
      get sceneAt(){ return sceneAt; },
      get sceneRaw(){ return sceneRaw; },
      get sclS(){ return sclS; },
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
      get sizS(){ return sizS; },
      get sliderS(){ return sliderS; },
      get slrS(){ return slrS; },
      get snapP(){ return snapP; },
      get stepFor(){ return stepFor; },
      get stepMax(){ return stepMax; },
      get stepS(){ return stepS; },
      get stepr(){ return stepr; },
      get stepsBad(){ return stepsBad; },
      get stepsBx(){ return stepsBx; },
      get stepsEx(){ return stepsEx; },
      get stepsFor(){ return stepsFor; },
      get stepsGr(){ return stepsGr; },
      get stepsLaw(){ return stepsLaw; },
      get stepsLet(){ return stepsLet; },
      get stepsLx(){ return stepsLx; },
      get stepsOff(){ return stepsOff; },
      get stepsOne(){ return stepsOne; },
      get stepsPq(){ return stepsPq; },
      get stepsPx(){ return stepsPx; },
      get stepsRes(){ return stepsRes; },
      get stepsSc(){ return stepsSc; },
      get stepsSee(){ return stepsSee; },
      get stepsSlide(){ return stepsSlide; },
      get stepsTk(){ return stepsTk; },
      get stopLive(){ return stopLive; },
      get stp(){ return stp; },
      get sumH(){ return sumH; },
      get sup(){ return sup; },
      get tH(){ return tH; },
      get tT(){ return tT; },
      get tabX(){ return tabX; },
      get takeLogs(){ return takeLogs; },
      get termsH(){ return termsH; },
      get termsT(){ return termsT; },
      get ticks(){ return ticks; },
      get tile(){ return tile; },
      get tiles(){ return tiles; },
      get tipOf(){ return tipOf; },
      get tmH(){ return tmH; },
      get tms(){ return tms; },
      get toGrapher(){ return toGrapher; },
      get toQ(){ return toQ; },
      get tog(){ return tog; },
      get told(){ return told; },
      get topHs(){ return topHs; },
      get topRes(){ return topRes; },
      get topSig(){ return topSig; },
      get topT(){ return topT; },
      get trapStep(){ return trapStep; },
      get triS(){ return triS; },
      get tsp(){ return tsp; },
      get twoS(){ return twoS; },
      get twoV(){ return twoV; },
      get txS(){ return txS; },
      get txW(){ return txW; },
      get txc(){ return txc; },
      get uni(){ return uni; },
      get unit2(){ return unit2; },
      get useS(){ return useS; },
      get useStep(){ return useStep; },
      get verdict(){ return verdict; },
      get vs(){ return vs; },
      get vsay(){ return vsay; },
      get wake(){ return wake; },
      get wigS(){ return wigS; },
      get winOf(){ return winOf; },
      get xS(){ return xS; },
      get y_(){ return y_; },
      get ynumS(){ return ynumS; }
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
   LAWS — adding steps multiplies the numbers. Make one logarithm, pull
   one apart, work one out with no calculator, and notice what isn't a
   law. What a student has to notice: is it a sum of logarithms, or the
   logarithm of a sum?
   ===================================================================== */
const VLW = { sl:"Slide the rulers", law:"Where the law comes from", one:"Make it one logarithm", ex:"Pull it apart", pq:"Two you know", ot:"Another one" };
/* a sum of logarithms, written out: T = [[how many, of what]]: 2 log₆ 3 + log₆ 4 */
const cfL = (a, h) => a === 1 ? h : `${Number.isInteger(a) ? vs(a) : FR(1, Math.round(1 / a))}\u202f${h}`, sumLg = (b, T) => T.map(([c, n], i) => signN(c, !i) + cfL(Math.abs(c), lg0(b, n))).join(""), sumLH = (b, T) => brk(sumLg(b, T));
const prodT = T => T.reduce((r, [c, n]) => { const a = Math.abs(c), v = Number.isInteger(a) ? powQ(zq(n), a) : rootQ(zq(n), Math.round(1 / a)); return c > 0 ? mulQ(r, v) : divQF(r, v); }, QF(1));
/* the numbers put together: 6 × 4, 54 ÷ 2, 3² × 4 */
const prodW = T => T.map(([c, n], i) => { const a = Math.abs(c), h = a === 1 ? nH(n) : Number.isInteger(a) ? `${nH(n)}${sup(a)}` : a === .5 ? RAD(n) : nH(n) + sup(FR(1, Math.round(1 / a))); return i ? `${c < 0 ? "÷" : "×"} ${h}` : h; }).join(" ");
const mqT = (b, T) => ({ tab:3, l:"sweet", b:String(b), t:T });
/* ---------- slide the rulers ---------- */
const SLD = { sweet:[["x", 2, 8, 4], ["x", 2, 4, 8], ["x", 3, 9, 3], ["x", 2, 16, 4], ["x", 10, 100, 1000], ["x", 3, 9, 9]], mild:[["d", 2, 64, 16], ["d", 3, 81, 9], ["d", 2, 32, 4], ["x", 5, 25, 5], ["d", 10, 1e4, 10], ["d", 2, 64, 4]] };
function lwSlide(level){
  const [op, b, m, n] = pick(SLD[level] || SLD.mild), a = eOf(b, m).n, c = eOf(b, n).n, x = op === "x", z = x ? m * n : m / n, t = x ? a + c : a - c, s = x ? a : t, pic = slideQ({ b, s, up:[0, x ? c + (c < 2 ? 1 : 0) : c], lo:[0, x ? t : a], hotU:v => v === (x ? 0 : c) || x && v === c, hotL:v => v === (x ? a : a), hideL:v => v === (x ? t : t) });
  const M = ATQ(Object.assign({ tab:1, b:String(b), m:String(m), n:String(n), n2:String(b) }, x ? {} : { op:"d" }), { start:"pred", stop:"pred", land:"why", view:VLW.sl, only:x ? ["pred", "why", "all"] : null });
  return NUMQ(Object.assign(M, { calc:false, cat:"lw-slide", key:"sl" + b, pic, same:false, q:x ? `Every step is × ${b}. The 1 on the top ruler is above ${nH(m)}. What is below its ${nH(n)}?` : `Every step is × ${b}. The ${nH(n)} on the top ruler is above ${nH(m)}. What is below its 1?`, why:() => `${cap(stpW(a))} ${x ? "and then" : "take away"} ${stpW(c)} ${x ? "is" : "leaves"} ${wordN(t)}. The numbers ${x ? "multiply" : "divide"}: ${EQ0(`${nH(m)} ${x ? "×" : "÷"} ${nH(n)} = ${nH(z)}`)}, so ${EQ0(`${lg0(b, m)} ${x ? "+" : MINUS} ${lg0(b, n)} = ${lg0(b, z)}`)}.` }),
    [F(t, { al:"Steps", slips:slQ(t, [[z, "That is the number on the ruler. How many steps is it from 1?"], [a, x ? "That is only the first part." : "Take the steps of the top ruler away."]]) }), F(z, { al:"The number", slips:slQ(z, [[x ? m + n : m - n, `The steps ${x ? "add" : "take away"}, but the numbers ${x ? "multiply" : "divide"}.`], [t, "That is how many steps. Which number is there?"]]) })], `${a} ${x ? "+" : MINUS} ${c} = @0@ steps|${lg0(b, m)} ${x ? "+" : MINUS} ${lg0(b, n)} = ${lgp(b)}@1@`);
}
/* ---------- one length from another ---------- */
/* [base, what is given [[n, value]], what is asked, how it is made, the answer] */
const LEN = { sweet:[[2, [[5, 2.32]], 10, "5 × 2", 3.32], [2, [[5, 2.32]], 20, "5 × 4", 4.32], [2, [[5, 2.32]], 40, "5 × 8", 5.32], [10, [[3, .48]], 30, "3 × 10", 1.48], [10, [[2, .30]], 200, "2 × 100", 2.3], [3, [[5, 1.46]], 15, "5 × 3", 2.46], [2, [[3, 1.58]], 12, "3 × 4", 3.58]],
  medium:[[2, [[5, 2.32]], "5/2", "5 ÷ 2", 1.32], [2, [[5, 2.32]], 25, "5<sup>2</sup>", 4.64], [10, [[2, .30]], 5, "10 ÷ 2", .7], [10, [[2, .30]], 8, "2<sup>3</sup>", .9], [3, [[5, 1.46]], "5/3", "5 ÷ 3", .46], [10, [[3, .48]], 9, "3<sup>2</sup>", .96], [2, [[3, 1.58]], "3/4", "3 ÷ 4", -.42], [10, [[2, .30]], "0.2", "2 ÷ 10", -.7]],
  spicy:[[10, [[2, .30], [3, .48]], 6, "2 × 3", .78], [10, [[2, .30], [3, .48]], 12, "2<sup>2</sup> × 3", 1.08], [10, [[2, .30], [3, .48]], 18, "2 × 3<sup>2</sup>", 1.26], [10, [[2, .30], [3, .48]], "1.5", "3 ÷ 2", .18], [10, [[2, .30], [3, .48]], 60, "2 × 3 × 10", 1.78], [10, [[2, .30], [3, .48]], 15, "3 × 10 ÷ 2", 1.18], [10, [[2, .30], [3, .48]], 24, "2<sup>3</sup> × 3", 1.38]] };
const LENW = { "5 × 2":"2.32 + 1", "5 × 4":"2.32 + 2", "5 × 8":"2.32 + 3", "3 × 10":"0.48 + 1", "2 × 100":"0.30 + 2", "5 × 3":"1.46 + 1", "3 × 4":"1.58 + 2", "5 ÷ 2":"2.32 − 1", "10 ÷ 2":"1 − 0.30", "5 ÷ 3":"1.46 − 1", "3 ÷ 4":"1.58 − 2", "2 ÷ 10":"0.30 − 1", "2 × 3":"0.30 + 0.48", "3 ÷ 2":"0.48 − 0.30", "2 × 3 × 10":"0.30 + 0.48 + 1", "3 × 10 ÷ 2":"0.48 + 1 − 0.30", "2<sup>2</sup> × 3":"2 × 0.30 + 0.48", "2 × 3<sup>2</sup>":"0.30 + 2 × 0.48", "2<sup>3</sup> × 3":"3 × 0.30 + 0.48" };
const lenW = (h, G) => LENW[h] || (/<sup>/.test(h) ? `${/\d+(?=<\/sup>)/.exec(h)[0]} × ${G[0][1].toFixed(2)}` : "");
function lwLen(level){
  const [b, G, n, h, v] = pick(LEN[level] || LEN.sweet), g = G[0], x = Math.abs(qv(zq(n)) / g[0]), M = level === "medium" ? ATQ({ tab:2, law:"prod", b:"2", m:"8", n:"4", use:["5", "8"] }, { start:"use", stop:"last", only:["use"], view:VLW.ot }) : {};
  return NUMQ(Object.assign(M, { calc:false, cat:"lw-len", key:"n" + b + g[0], q:`${listAnd(G.map(([a, w]) => apx(lg0(b, a), w.toFixed(2))))}. Use ${G.length > 1 ? "them" : "it"} to find ${EQ0(lgr(b, nH(n, true)))}, to two decimal places.`, why:() => `${EQ0(`${nH(n, true)} = ${h}`)}, so it is ${EQ0(`${lenW(h, G)} = ${fxN(v, 2)}`)}.` }), [F(v, { tol:.011, neg:v < 0, slips:slQ(v, [[g[1] * x, `${nH(g[0])} is multiplied, but its logarithm isn’t: the steps add.`], [/^\d+ [×÷] \d+$/.test(h) && G.length === 1 ? g[1] + (/÷/.test(h) ? -1 : 1) * +/\d+$/.exec(h)[0] : null, /÷/.test(h) ? "Take away the logarithm of the number you divide by, not the number itself." : "Add the logarithm of the number you multiply by, not the number itself."], [G.length > 1 ? G[0][1] * G[1][1] : null, "The numbers multiply, so the logarithms add."], [-v, `Is ${nH(n, true)} above 1 or below 1?`], [/<sup>/.test(h) && G.length === 1 ? Math.pow(g[1], 2) : null, "The power comes to the front and multiplies."], [v + 1, "Check how many steps you added."], [v - 1, "Check how many steps you added."]]) })], `${lgr(b, nH(n, true))} ≈ @0@`);
}
/* ---------- make one logarithm ---------- */
const ONE = { p:[[5, 6, 4], [2, 3, 5], [3, 7, 2], [10, 5, 3], [7, 3, 6], [2, 7, 3], [5, 8, 3]], q:[[5, 24, 4], [2, 30, 5], [3, 28, 7], [10, 18, 3], [7, 40, 8], [2, 42, 6]], w:[[3, 5, 2], [2, 3, 4], [5, 2, 3], [7, 3, 2], [10, 2, 5], [3, 2, 4]] };
function lwOneQ(k, level){
  const [b, m, n] = pick(ONE[k]), T = k === "w" ? [[n, m]] : [[1, m], [k === "p" ? 1 : -1, n]], z = qv(prodT(T)), oth = k === "w" ? pick([[6, [[2, 3], [1, 4]]], [10, [[2, 5], [1, 4]]]]) : pick([[6, [[1, 4], [1, 9]]], [10, [[1, 25], [1, 4]]], [2, [[1, 40], [-1, 5]]], [3, [[1, 54], [-1, 2]]]]), M = ATQ(mqT(oth[0], oth[1]), { start:k === "w" ? "pw" : "look", stop:"last", only:["look", "pw", "cmb"], view:VLW.ot });
  const sl = k === "p" ? [[m + n, `That is ${EQ0(lgr(b, `(${m} + ${n})`))}. Adding steps multiplies the numbers.`], [m - n, "The steps add, so the numbers multiply."]] : k === "q" ? [[m - n, `That is ${EQ0(lgr(b, `(${m} ${MINUS} ${n})`))}. Taking steps away divides the numbers.`], [m * n, "The steps are taken away, so the numbers divide."], [n / m, "Divide the first number by the second."]] : [[m * n, `${EQ0(cfL(n, lg0(b, m)))} is ${wordN(n)} lots of ${EQ0(lg0(b, m))}. Adding them multiplies ${m} by itself.`], [Math.pow(n, m), `${m} is multiplied by itself: ${EQ0(`${m}${sup(n)}`)}.`], [m + n, `The ${n} goes inside as a power.`]];
  return NUMQ(Object.assign(M, { calc:false, cat:k === "w" ? "lw-pow" : "lw-one", key:"1" + k, q:"Make it one logarithm.", why:() => k === "w" ? `The ${n} goes inside as a power: ${EQ0(`${m}${sup(n)} = ${vs(z)}`)}.` : `${k === "p" ? "Adding logarithms multiplies the numbers" : "Taking one away divides the numbers"}: ${EQ0(`${prodW(T)} = ${vs(z)}`)}.` }), [F(z, { slips:slQ(z, sl) })], `${sumLg(b, T)} = ${lgp(b)}@0@`);
}
const lwAdd = l => lwOneQ("p", l), lwSub = l => lwOneQ("q", l), lwPow = l => Math.random() < .5 ? lwOneQ("w", l) : lwPowB(), lwOne = l => pick([lwAdd, lwSub])(l);
/* and the power to the front */
function lwPowB(){
  const [b, m, n] = pick(ONE.w), k = pick([n + 2, 7, 10]); return NUMQ(ATQ({ tab:2, law:"pow", b:"2", m:"4", k:3, use:["5", 2] }, { calc:false, cat:"lw-pow", key:"1f", start:"a", stop:"last", only:["a", "sum", "word", "law"], view:VLW.ot, q:`${EQ0(lgr(b, m + sup(k)))} is how many times ${EQ0(lg0(b, m))}?`, why:() => `${EQ0(m + sup(k))} is ${wordN(k)} ${m}s multiplied, so its logarithm is ${wordN(k)} lots of ${EQ0(lg0(b, m))} added. The power comes to the front.` }), [F(k, { slips:slQ(k, [[m, `${m} stays inside. Which number comes to the front?`], [m * k, "Only the power comes to the front."], [Math.pow(m, k), "The power comes to the front. Nothing else has to be worked out."]]) })], `${lgr(b, m + sup(k))} = @0@ × ${lg0(b, m)}`)
}
/* ---------- work it out: none of them is a whole number, but together they are ---------- */
const VAL = { sweet:[[6, [[1, 4], [1, 9]]], [10, [[1, 25], [1, 4]]], [2, [[1, 40], [-1, 5]]], [3, [[1, 54], [-1, 2]]], [12, [[1, 3], [1, 4]]], [6, [[1, 2], [1, 3]]], [10, [[1, 5], [1, 20]]], [5, [[1, 50], [-1, 2]]], [2, [[1, 48], [-1, 3]]], [10, [[1, 700], [-1, 7]]]],
  mild:[[6, [[2, 3], [1, 4]]], [10, [[2, 5], [1, 4]]], [12, [[3, 2], [1, 18]]], [2, [[2, 6], [-1, 9]]], [3, [[1, 5], [1, 18], [-1, 10]]], [10, [[3, 2], [1, 125]]], [2, [[1, 12], [1, 10], [-1, 15]]], [6, [[1, 72], [-1, 2]]]],
  medium:[[2, [[1, 3], [-1, 24]]], [9, [[1, 6], [-1, 2]]], [10, [[1, 2], [-1, 20]]], [4, [[1, 10], [-1, 5]]], [3, [[1, 4], [-1, 36]]], [6, [[2, 2], [2, 3]]], [8, [[1, 12], [-1, 3]]], [5, [[1, 2], [-1, 250]]]],
  spicy:[[10, [[2, 5], [1, 40]]], [6, [[.5, 9], [1, 12]]], [2, [[.5, 49], [-1, 56]]], [9, [[1, 2], [-1, 54]]], [4, [[2, 6], [-1, 18]]], [3, [[.5, 100], [-1, 90]]], [12, [[2, 3], [4, 2]]], [27, [[1, 12], [-1, 4]]]] };
function lwVal(level){
  const [b, T] = pick(VAL[level]), P = prodT(T), e = eOf(b, P), v = qv(e), half = T.some(z => Math.abs(z[0]) === .5), S = T.reduce((r, [c, n]) => r + c * n, 0), wS = T.some(z => z[0] < 0) ? "Taking a logarithm away divides the numbers. It doesn’t take them away." : "Adding logarithms multiplies the numbers. It doesn’t add them.", M = half ? {} : ATQ(mqT(b, T), { start:"look", stop:"cmb", land:"val", view:VLW.one });
  return NUMQ(Object.assign(M, { cat:"lw-val", key:"v" + b, calc:false, q:"Work it out without a calculator.", why:() => `${EQ0(`${prodW(T)} = ${nH(P, dcB(b))}`)}, so it is ${lgS(b, P, e)}.` }), [F(v, { frac:e.d > 1, neg:true, slips:slQ(v, [[qv(P), `That is the number: ${EQ0(lgr(b, nH(P)))}. Which power of ${b} is it?`], [S > 0 ? r6(logV(zq(b), S)) : null, wS], [S, wS], [-v, v < 0 ? `${nH(P)} is below 1, so the power is negative.` : `${nH(P)} is above 1, so the power is positive.`], [qv(P) / b, `Which power of ${b} is ${nH(P)}? Don’t divide by ${b}.`], [e.d > 1 && v > 0 && v < 1 ? e.d : null, `${nH(P)} is less than ${b}, so it takes less than one step.`]]) })], `${sumLg(b, T)} = @0@`);
}
/* ---------- a missing number ---------- */
const MIS1 = { mild:[["+", 2, 6, 7], ["+", 3, 4, 5], ["-", 3, 40, 5], ["-", 2, 63, 9], ["+", 5, 8, 3], ["-", 10, 36, 4]], medium:[["=", 6, 4, 2, 9], ["=", 10, 5, 2, 20], ["=", 3, 6, 3, 4.5], ["s", 2, 5, 3], ["s", 3, 4, 2], ["s", 10, 7, 2], ["w", 2, 3, 4], ["w", 5, 2, 5]], spicy:[["=", 2, 12, 4, "4/3"], ["=", 6, 8, 2, 4.5], ["s-", 2, 48, 4], ["s-", 3, 45, 2], ["w", 3, 2, 5], ["r", 5, 9], ["r", 7, 25], ["=", 10, 40, 2, 2.5]] };
function lwMiss(level){
  const [k, b, m, n, a] = pick(MIS1[level] || MIS1.medium), B = n => lg0(b, n), O = (o, ans, sl, tpl, why, fr) => NUMQ(Object.assign({ cat:"lw-miss", key:"g" + k, calc:false, q:"What number goes in the box?" }, o, { why:() => why }), [F(ans, { frac:!!fr, slips:slQ(ans, sl) })], tpl);
  if(k === "+") return O({}, n, [[m * n - m, `Adding logarithms multiplies: ${EQ0(`${m} × ? = ${m * n}`)}.`], [m * n * m, `${EQ0(`${m} × ? = ${m * n}`)}.`]], `${B(m)} + ${lgp(b)}@0@ = ${B(m * n)}`, `Adding logarithms multiplies the numbers: ${EQ0(`${m} × ${n} = ${m * n}`)}.`);
  if(k === "-") return O({}, n, [[m - m / n, `Taking a logarithm away divides: ${EQ0(`${m} ÷ ? = ${m / n}`)}.`], [m * m / n, `${EQ0(`${m} ÷ ? = ${m / n}`)}.`]], `${B(m)} ${MINUS} ${lgp(b)}@0@ = ${B(m / n)}`, `Taking a logarithm away divides the numbers: ${EQ0(`${m} ÷ ${n} = ${m / n}`)}.`);
  if(k === "="){ const N = Math.pow(b, n), v = qv(zq(a)); return O({}, v, [[N, `${EQ0(`${b}${sup(n)} = ${vs(N)}`)} is what the two numbers multiply to make.`], [N - m, `The two numbers multiply to make ${vs(N)}. They don’t add.`], [n - m, "Write the right side as a logarithm first."], [b * n / m, `${n} is ${EQ0(lgr(b, vs(N)))}, because ${pwS(b, n, N)}.`]], `${B(m)} + ${lgp(b)}@0@ = ${n}`, `${n} is ${EQ0(lg0(b, N))}. So ${EQ0(`${m} × ? = ${vs(N)}`)}, and the number is ${nH(a)}.`, !Number.isInteger(v)); }
  if(k === "s"){ const N = Math.pow(b, n); return O({}, n, [[N, `That is what ${m} is multiplied by. What is its logarithm?`], [m * N - m, "The numbers multiply. They don’t add."], [r6(m * N / m / b), `${EQ0(`${vs(m * N)} = ${m} × ${vs(N)}`)}. How many steps of × ${b} is ${vs(N)}?`]], `${B(m)} + @0@ = ${B(m * N)}`, `${EQ0(`${vs(m * N)} = ${m} × ${vs(N)}`)}, and ${lgS(b, N, n)}.`); }
  if(k === "s-"){ const N = Math.pow(b, n); return O({}, n, [[N, `That is what ${m} is divided by. What is its logarithm?`], [m - m / N, "The numbers divide. They don’t take away."]], `${B(m)} ${MINUS} @0@ = ${B(m / N)}`, `${EQ0(`${m} ÷ ${N} = ${m / N}`)}, and ${lgS(b, N, n)}.`); }
  if(k === "w"){ const N = Math.pow(m, n); return O({}, n, [[N / m, `Which power of ${m} is ${N}?`], [N, `Which power of ${m} is ${N}?`]], `@0@ × ${B(m)} = ${B(N)}`, `${EQ0(`${N} = ${m}${sup(n)}`)}, and the power comes to the front.`); }
  const r = Math.sqrt(m); return O({}, .5, [[2, `${EQ0(`2\u202f${B(m)}`)} is ${EQ0(lg0(b, m * m))}.`], [r, `Which power of ${m} is ${r}?`], [r / m, `Which power of ${m} is ${r}?`]], `@0@ × ${B(m)} = ${B(r)}`, `${EQ0(`${r} = ${RAD(m)} = ${m}${sup(FR(1, 2))}`)}, and the power comes to the front.`, true);
}
/* ---------- which index law is it? ---------- */
function lwIdx(){
  const [k, b, x, y] = pick([["prod", 2, 3, 2], ["prod", 3, 2, 3], ["quot", 2, 5, 2], ["quot", 10, 4, 1], ["pow", 2, 2, 3], ["pow", 5, 2, 3], ["prod", 10, 2, 3], ["quot", 3, 4, 1]]), m = Math.pow(b, x), n = Math.pow(b, y), P = (a, c, t) => EQ0(`${b}${sup(a)} ${t} ${b}${sup(c)}`), sm = k === "prod" ? EQ0(`${lg0(b, m)} + ${lg0(b, n)} = ${lg0(b, m * n)}`) : k === "quot" ? EQ0(`${lg0(b, m)} ${MINUS} ${lg0(b, n)} = ${lg0(b, m / n)}`) : EQ0(`${y}\u202f${lg0(b, m)} = ${lg0(b, Math.pow(m, y))}`);
  const pr = EQ0(`${b}${sup(x)} × ${b}${sup(y)} = ${b}${sup(x + y)}`), qu = EQ0(`${b}${sup(x)} ÷ ${b}${sup(y)} = ${b}${sup(x - y)}`), pw = EQ0(`(${b}${sup(x)})${sup(y)} = ${b}${sup(x * y)}`), W = { prod:"There the powers are added.", quot:"There one power is taken away from the other.", pow:`There the power is multiplied by ${y}.` };
  const right = { prod:pr, quot:qu, pow:pw }[k], bad = [k !== "prod" && [pr, W.prod], k !== "quot" && x > y && [qu, W.quot], k !== "pow" && [pw, W.pow], [EQ0(`${b}${sup(x)} + ${b}${sup(y)} = ${vs(m + n)}`), "That adds the numbers. The logarithms are the powers."]];
  const M = k === "pow" ? { law:"pow", b:String(b), m:String(m), k:y, use:["7", 2] } : { law:k, b:String(b), m:String(m), n:String(n), use:["7", String(b * b)] };
  return MC(ATQ(Object.assign({ tab:2 }, M), { cat:"lw-idx", key:"ix" + k, two:true, start:"a", stop:"a", land:"law", only:["a", "sum", "word", "law"], view:VLW.law, q:`A logarithm is a power. Which index law says the same as ${brk(sm).replace("nw eqn", "eqn").replace(" = ", " = <wbr>")}?`, ...optsD([[right]].concat(bad)), why:() => `${k === "pow" ? `${EQ0(lg0(b, m))} is ${x}, and ${EQ0(`${y} × ${x} = ${x * y}`)}` : `The logarithms are ${x}, ${y} and ${k === "prod" ? x + y : x - y}`}: ${k === "prod" ? "when you multiply, the powers add" : k === "quot" ? "when you divide, one power is taken away from the other" : "a power of a power multiplies the powers"}.` }));
}
/* ---------- results that are always true ---------- */
/* [what, its value, a hint for a wrong answer, why] */
const RESB = {
  sweet:b => [R1Q(b), RBQ(b), RPQ(b, 4)],
  mild:b => [RBQ(b), RPQ(b, 8), [lgr(b, FR(1, b)), -1, "It is below 1, so the power is negative.", `${EQ0(`${FR(1, b)} = ${b}${sup(vs(-1))}`)}.`]],
  medium:(b, x) => [RPQ(b, 9), [`${b}${sup(lg0(b, x))}`, x, `${EQ0(lg0(b, x))} is the power that makes ${x}.`, `${EQ0(lg0(b, x))} is the power that makes ${x}, and here it is the power.`], [lgr(b, RAD(b)), .5, "A root is a power of a half.", `${EQ0(`${RAD(b)} = ${b}${sup(FR(1, 2))}`)}.`]],
  spicy:() => { const a = LV("a"), L = h => `${lgp("a")}${h}`; return [[L(a + sup(5)), 5, "It is written as a power of the base already.", `${EQ0(a + sup(5))} is a power of the base already.`], [L(FR(1, a + sup(2))), -2, "One over a power is a negative power.", `${EQ0(`${FR(1, a + sup(2))} = ${a}${sup(vs(-2))}`)}.`], [L(RAD(a)), .5, "A root is a power of a half.", `${EQ0(`${RAD(a)} = ${a}${sup(FR(1, 2))}`)}.`]]; } };
const R1Q = b => [lg0(b, 1), 0, `Which power of ${b} is 1?`, `${pwS(b, 0, 1)}.`], RBQ = b => [lg0(b, b), 1, `Which power of ${b} is ${b}?`, `${pwS(b, 1, b)}.`], RPQ = (b, k) => [lgr(b, b + sup(k)), k, `${EQ0(b + sup(k))} is written as a power of ${b} already.`, `${EQ0(b + sup(k))} is a power of ${b} already.`];
function lwRes(level){
  if(level === "medium" && Math.random() < .5 || level === "spicy" && Math.random() < .4) return lwRec(level);
  const b = pick([3, 5, 6, 7, 11]), x = pick([4, 8, 13, 20].filter(v => v !== b)), R = RESB[level](b, x), M = level === "spicy" ? {} : ATQ({ tab:2, law:"res", res:"self", b:"2", m:"5" }, { start:"say", stop:"last", view:VLW.ot }); if(level === "sweet" || level === "mild") delete M.mq;
  return NUMQ(Object.assign(M, { cat:"lw-res", key:"rs", calc:false, q:`${level === "spicy" ? `${EQ0(LV("a"))} is more than 1. ` : ""}Find each one. You don’t need to work out any powers.`, why:() => R.map(z => z[3]).join(" ") }), R.map(([h, v, w]) => F(v, { al:plainT(h), frac:v === .5, neg:true, slips:slQ(v, [[v === 0 ? 1 : v === 1 ? 0 : null, w], [v === .5 ? 2 : null, w], [v < 0 ? -v : null, "It is below 1, so the power is negative."], [v > 1 ? 1 : null, w], [v === 1 ? b : null, "That is the base. The logarithm is the power."]]) })), R.map(([h], i) => `${h} = @${i}@`).join("|"));
}
/* log of 1/x and of √x */
function lwRec(level){
  const k = pick(["rec", "root", "sq"]), b = pick([2, 3, 5]), lt = level === "spicy", x = lt ? X_ : String(pick([7, 11, 13])), L = h => lgp(b) + h, Lx = L(x), A = { rec:[L(FR(1, x)), `${MINUS}${Lx}`], root:[L(RAD(x)), `${FR(1, 2)}\u202f${Lx}`], sq:[L(FR(1, x + sup(2))), `${MINUS}2\u202f${Lx}`] }[k], w = { rec:EQ0(`${FR(1, x)} = ${x}${sup(vs(-1))}`), root:EQ0(`${RAD(x)} = ${x}${sup(FR(1, 2))}`), sq:EQ0(`${FR(1, x + sup(2))} = ${x}${sup(vs(-2))}`) }[k];
  const bad = { rec:[[FR(1, Lx), "The 1 over is inside the logarithm. As a power it is −1, and that comes to the front."], [`1 ${MINUS} ${Lx}`, `The logarithm of 1 is 0, not 1.`], [L(`(${MINUS}${x})`), "A power of −1 makes a fraction, not a negative number."]], root:[[RAD(Lx), "The root is inside the logarithm. As a power it is ½, and that comes to the front."], [`2\u202f${Lx}`, "That would be the logarithm of the square."], [`${Lx} ${MINUS} 2`, "A root is a power of ½, so it multiplies."]], sq:[[FR(1, `2\u202f${Lx}`), "The power is −2, and that comes to the front."], [`2\u202f${Lx}`, "That would be the logarithm of the square, not of 1 over the square."], [`${FR(1, 2)}\u202f${Lx}`, "That would be the logarithm of the square root."]] }[k];
  return MC(ATQ({ tab:2, law:"res", res:k === "root" ? "root" : "rec", b:k === "root" ? "3" : "2", m:k === "root" ? "81" : "8" }, { cat:"lw-res", key:"rr" + k, two:true, start:"say", stop:"last", view:VLW.ot, q:`Which is always equal to ${EQ0(A[0])}?${lt ? ` ${X_} is more than 0.` : ""}`, ...optsD([[EQ0(A[1])]].concat(bad.map(z => [EQ0(z[0]), z[1].replace("½", FR(1, 2))]))), why:() => `${w}, and the power comes to the front.` }));
}
/* ---------- true or false ---------- */
/* typed, so that the page itself works out which are true */
const SAYT = { mild:["log_2 3 + log_2 5 = log_2 15", "log_2 3 + log_2 5 = log_2 8", "log_3 20 - log_3 4 = log_3 5", "log_3 20 - log_3 4 = log_3 16", "2 log_5 3 = log_5 9", "2 log_5 3 = log_5 6", "log_2 9 + log_2 4 = log_2 36", "log_5 18 - log_5 2 = log_5 9", "3 log_2 5 = log_2 15"], medium:["log_2(8 × 4) = log_2 8 × log_2 4", "log_2(3 + 5) = log_2 3 + log_2 5", "log_3 81/log_3 3 = log_3 27", "log_2 5 + 3 = log_2 40", "log_3 (1/7) = -log_3 7", "log_5 1 = 1", "log_2 √(5) = log_2 5/2", "4 log_3 2 = log_3 16", "log_2 12 - log_2 3 = 2", "log_10 50 - log_10 5 = 10"], spicy:["(log_2 8)^2 = 2 log_2 8", "log_3(9 + 9) = 2 + log_3 2", "log_2 6/2 = log_2 3", "log_5 4/log_5 2 = 2", "log_2(x + 1) = log_2 x + 1", "1 + log_3 5 = log_3 15", "log_5 2 - log_5 8 = -2 log_5 2", "log_2(x^3) = (log_2 x)^3", "log_10 3 + 2 = log_10 300", "log_3(1/9) = 1/log_3 9", "½ log_7 36 = log_7 6"] };
const sayQ = t => { const [l, r] = t.split(" = "), A = readLog(l), B = readLog(r); return { h:EQ0(`${A.h} = ${B.h}`), ok:sameV(evL(A.a), evL(B.a)), t }; };
const SAYW = { "log_2 3 + log_2 5 = log_2 8":"Adding logarithms multiplies the numbers: 3 × 5, not 3 + 5.", "log_3 20 - log_3 4 = log_3 16":"Taking one away divides the numbers: 20 ÷ 4 = 5.", "2 log_5 3 = log_5 6":"The 2 goes inside as a power: 3² = 9.", "3 log_2 5 = log_2 15":"The 3 goes inside as a power: 5³ = 125.", "log_2(8 × 4) = log_2 8 × log_2 4":"log₂ 32 is 5, but 3 × 2 is 6: the logarithms add.", "log_2(3 + 5) = log_2 3 + log_2 5":"The logarithm of a sum isn’t the sum of the logarithms: that is log₂ 15.", "log_3 81/log_3 3 = log_3 27":"4 ÷ 1 is 4, but log₃ 27 is 3: dividing two logarithms isn’t the same as dividing inside.", "log_5 1 = 1":"5⁰ = 1, so log₅ 1 is 0.", "log_10 50 - log_10 5 = 10":"It is log₁₀ 10, and that is 1.", "(log_2 8)^2 = 2 log_2 8":"3² is 9, but 2 × 3 is 6: only a power inside comes to the front.", "log_2 6/2 = log_2 3":"Half of log₂ 6 is log₂ √6. The 2 isn’t inside the logarithm.", "log_2(x + 1) = log_2 x + 1":"log₂ x + 1 is log₂ 2x, not log₂ (x + 1).", "log_2(x^3) = (log_2 x)^3":"The power comes to the front: 3 log₂ x.", "log_3(1/9) = 1/log_3 9":"log₃ (1/9) is −2, but 1/log₃ 9 is ½." };
const supT = t => t.replace(/([₀-₉]|⁰|²|³|½|√6)/g, c => ({ "⁰":"<sup>0</sup>", "²":"<sup>2</sup>", "³":"<sup>3</sup>", "½":FR(1, 2), "√6":RAD(6) })[c] || `<sub>${"₀₁₂₃₄₅₆₇₈₉".indexOf(c)}</sub>`).replace(/log/g, '<span class="lg">log</span>').replace(/(<sub>\d<\/sub>) /g, "$1\u202f").replace(/log<\/span>((?:<sub>\d+<\/sub>)+)\u202f\((\d)\/(\d)\)/g, (m, s, a, b) => `log</span>${s}\u202f${FR(a, b)}`).replace(/1\/(<span class="lg">log<\/span><sub>3<\/sub>\u202f9)/, (m, a) => FR(1, a)).replace(/\bx\b/g, X_);
function lwTrue(level){
  const Z = shuffle(SAYT[level] || SAYT.medium).map(sayQ), n = pick([[2, 2], [2, 2], [1, 3], [3, 1]]), Y = Z.filter(z => z.ok).slice(0, n[0]), N = Z.filter(z => !z.ok).slice(0, n[1]);
  return SORTQ({ cat:"lw-true", key:"tf", q:`Which of these are true?${Y.concat(N).some(z => /x/.test(z.t)) ? ` (With ${X_}, true means true for every ${X_} above 0.)` : ""}`, nudge:"If you aren’t sure, work out both sides.", why:() => N.map(z => supT(SAYW[z.t] || "")).join(" ") }, Y.concat(N).map(z => [z.h, z.ok ? "y" : "n"]), [["y", "True"], ["n", "Not true"]]);
}
/* ---------- pull one apart ---------- */
/* [as typed, the answer, wrong ones that say something] */
const APT = {
  mild:[["log_2(8x)", "3 + log_2 x", [["3 log_2 x", "A product turns into a sum, not a product."], ["8 + log_2 x", "Work out log₂ 8."], ["log_2 x - 3", "8 multiplies, so its logarithm is added."]]], ["log_3(x/9)", "log_3 x - 2", [["log_3 x/2", "A quotient turns into a difference."], ["log_3 x + 2", "It is divided by 9, so 2 is taken away."], ["2 - log_3 x", "The number on top comes first."], ["log_3 x - 9", "Work out log₃ 9."]]], ["log_5(x^4)", "4 log_5 x", [["log_5 x + 4", "The power comes to the front and multiplies."], ["(log_5 x)^4", "The power is inside. It comes to the front."]]], ["log_10(100x)", "2 + log_10 x", [["2 log_10 x", "A product turns into a sum, not a product."], ["100 + log_10 x", "Work out log₁₀ 100."]]], ["log_2(xy)", "log_2 x + log_2 y", [["log_2 x × log_2 y", "A product turns into a sum."], ["log_2 x - log_2 y", "They are multiplied, so the logarithms add."]]]],
  medium:[["log_2(8x^2)", "3 + 2 log_2 x", [["2(3 + log_2 x)", "Only the x is squared, not the 8."], ["6 log_2 x", "A product turns into a sum, not a product."], ["3 + log_2 x", "Bring the power to the front."], ["8 + 2 log_2 x", "Work out log₂ 8."]]], ["log_3(x^2/9)", "2 log_3 x - 2", [["2 log_3 x + 2", "It is divided by 9, so 2 is taken away."], ["2 log_3 x - 9", "Work out log₃ 9."], ["log_3 x", "Two lots of log₃ x, then take away 2: nothing cancels."]]], ["log_10(100x^3)", "2 + 3 log_10 x", [["3(2 + log_10 x)", "Only the x is cubed, not the 100."], ["6 log_10 x", "A product turns into a sum, not a product."]]], ["log_5(25/x)", "2 - log_5 x", [["log_5 x - 2", "The number on top comes first."], ["2/log_5 x", "A quotient turns into a difference."], ["2 + log_5 x", "It is divided by x, so its logarithm is taken away."]]], ["log_2(x^3 y)", "3 log_2 x + log_2 y", [["3 log_2 x + 3 log_2 y", "Only the x is cubed, not the y."], ["3 log_2 x × log_2 y", "A product turns into a sum."]]]],
  spicy:[["log_a(xy^2/a)", "log_a x + 2 log_a y - 1", [["log_a x + 2 log_a y - a", "logₐ a is 1."], ["2 log_a x + 2 log_a y - 1", "Only the y is squared."], ["log_a x + 2 log_a y", "The a on the bottom counts too: logₐ a is 1."], ["log_a x + 2 log_a y + 1", "It is divided by a, so 1 is taken away."]]], ["log_2 √(8x)", "3/2 + log_2 x/2", [["3 + log_2 x/2", "The root covers the 8 as well."], ["3/2 + log_2 x", "The root covers the x as well."]]], ["log_3(9/x^2)", "2 - 2 log_3 x", [["2 + 2 log_3 x", "It is divided by x², so its logarithm is taken away."], ["2 log_3 x - 2", "The number on top comes first."], ["0", "Two lots of log₃ x are taken away from 2. Nothing cancels."]]], ["log_2(x^2/(4y))", "2 log_2 x - 2 - log_2 y", [["2 log_2 x - 2 + log_2 y", "The y is on the bottom too, so its logarithm is taken away."], ["2 log_2 x + 2 - log_2 y", "The 4 is on the bottom, so 2 is taken away."]]], ["log_a(a^2 √(x))", "2 + log_a x/2", [["2 + 2 log_a x", "A root is a power of ½."], ["2 log_a x/2", "A product turns into a sum, not a product."], ["2a + log_a x/2", "logₐ a² is 2."]]]]
};
const slT = L => L.map(([t, m]) => [t, m.replace(/log([₀-₉ₐ]+) (a²|√?\w+)/g, (z, s, n) => EQ0(`<span class="lg">log</span><sub>${s === "ₐ" ? LV("a") : s.split("").map(c => "₀₁₂₃₄₅₆₇₈₉".indexOf(c)).join("")}</sub>\u202f${n === "a²" ? LV("a") + sup(2) : /^[xya]$/.test(n) ? LV(n) : n}`)).replace(/x²/g, EQ0(X_ + sup(2))).replace(/½/g, FR(1, 2)).replace(/(^|[ (])([xya])(?=[ ,.’:])(?! root)/g, (z, p, c) => c === "a" && !/(the|by|lots of) $/i.test(p) ? z : p + LV(c))]);
const lgK = b => logKey(b);
function lwApart(level){
  const [t, w, L] = pick(APT[level]), b = /log_a/.test(t) ? "a" : /log_(\d+)/.exec(t)[1], y = /y/.test(t), H = readLog(t).h, W = readLog(w).h;
  return LEXPQ({ cat:"lw-apart", key:"ap", calc:false, q:`Pull it apart, with no products, fractions or powers left inside a logarithm.<div class="bigE">${EQ0(H)}</div>`, why:() => `${EQ0(`${H} = ${W}`)}.`, ...(level === "medium" ? ATQ({ tab:3, ex:[["x", 2], ["9", -1]], b:"3" }, { start:"split", stop:"last", only:["split", "down", "num"], view:VLW.ot }) : level === "mild" ? ATQ({ tab:3, ex:[["8", 1], ["x", 1]], b:"2" }, { start:"split", stop:"last", only:["split", "down", "num"], view:VLW.ot }) : {}) }, w, { form:"apart", base:b, letters:y ? "xy" : "x", slips:slT(L), keys:[lgK(b), "x"].concat(y ? ["y"] : [], ["+", "-", "/"]), hint:`Type a sum or a difference, like ${NW(`5 + 2 log${subT(b)} x`)}. Use the first button for the logarithm.` });
}
/* ---------- put them together ---------- */
const TOG = { medium:[["log_2 x + log_2 5", "log_2(5x)", [["log_2(x + 5)", "Adding logarithms multiplies what is inside."], ["log_2(x^5)", "The 5 multiplies the x. It isn’t a power."]]], ["2 log_3 x + log_3 y", "log_3(x^2 y)", [["log_3(2xy)", "The 2 goes inside as a power."], ["log_3((xy)^2)", "Only the x is squared."], ["log_3(x^2 + y)", "Adding logarithms multiplies what is inside."]]], ["log_5 x - log_5 y", "log_5(x/y)", [["log_5(x - y)", "Taking one away divides what is inside."], ["log_5(y/x)", "The one that is taken away goes on the bottom."]]], ["3 log_2 x - log_2 4", "log_2(x^3/4)", [["log_2(3x/4)", "The 3 goes inside as a power."], ["log_2(x^3 - 4)", "Taking one away divides what is inside."], ["log_2((x/4)^3)", "Only the x is cubed."]]]],
  spicy:[["3 + log_2 x", "log_2(8x)", [["log_2(3x)", "3 is log₂ 8, so the x is multiplied by 8."], ["log_2(x + 8)", "Adding logarithms multiplies what is inside."], ["log_2(x^3)", "That would be three lots of log₂ x."], ["log_2(6x)", "3 is log₂ 8, because three steps of × 2 make 8."]]], ["2 log_5 x - 1", "log_5(x^2/5)", [["log_5(x^2 - 5)", "Taking one away divides what is inside."], ["log_5(x^2)", "The 1 is log₅ 5."], ["log_5(2x/5)", "The 2 goes inside as a power."]]], ["log_3 x/2 + 2", "log_3(9√(x))", [["log_3(9x/2)", "Half of a logarithm is a root inside."], ["log_3(√(9x))", "Only the x is under the root."], ["log_3(2√(x))", "2 is log₃ 9."]]], ["2 log_a x + 3 log_a y - log_a 6", "log_a(x^2 y^3/6)", [["log_a(6xy/6)", "The 2 and the 3 go inside as powers."], ["log_a(x^2 + y^3 - 6)", "Adding multiplies what is inside, and taking away divides."]]]] };
function lwTog(level){
  const [t, w, L] = pick(TOG[level] || TOG.medium), b = /log_a/.test(t) ? "a" : /log_(\d+)/.exec(t)[1], y = /y/.test(t), H = readLog(t).h, W = readLog(w).h, rt = /√/.test(w);
  return LEXPQ({ cat:"lw-tog", key:"tg", calc:false, q:`Write it as one logarithm.<div class="bigE">${EQ0(H)}</div>`, why:() => `${EQ0(`${H} = ${W}`)}.`, ...(level === "medium" ? ATQ(mqT(6, [[2, 3], [1, 4]]), { start:"pw", stop:"last", only:["pw", "cmb"], view:VLW.ot }) : {}) }, w, { form:"one", base:b, letters:y ? "xy" : "x", slips:slT(L), keys:[lgK(b), "(", ")", "x"].concat(y ? ["y"] : [], ["^2", "^3", "/"], rt ? [["√(", "√", "square root"]] : []), hint:`Type it like ${NW(`log${subT(b)}(7x²)`)}, with one pair of brackets round everything inside.` });
}
/* ---------- two you know ---------- */
const PQL = { medium:[["12", 2, 1], ["18", 1, 2], ["6", 1, 1], ["24", 3, 1], ["3/2", -1, 1], ["8", 3, 0], ["36", 2, 2]], spicy:[["1/6", -1, -1], ["2/9", 1, -2], ["√(6)", .5, .5], ["4/27", 2, -3], ["a^2/3", 0, -1, 2], ["12a", 2, 1, 1], ["√(3)", 0, .5]] };
const pqW = (p, q, k) => { const c = [[p, "p"], [q, "q"], [k || 0, ""]].filter(z => z[0]); c.sort((a, b) => (b[0] > 0) - (a[0] > 0)); return c.map(([v, l], i) => `${v < 0 ? (i ? " - " : "-") : i ? " + " : ""}${!l ? Math.abs(v) : Math.abs(v) === 1 ? l : Math.abs(v) === .5 ? l + "/2" : Math.abs(v) + l}`).join(""); };
function lwPq(level){
  const [n, p, q, k] = pick(PQL[level] || PQL.medium), w = pqW(p, q, k), N = readLog(`log_a(${n})`).h, W = readLog(w).h, F2 = [[p, "2"], [q, "3"], [k || 0, "a"]].filter(z => z[0]), top = F2.filter(z => z[0] > 0), bot = F2.filter(z => z[0] < 0), pt = ([v, s]) => (s === "a" ? LV(s) : s) + (Math.abs(v) === 1 ? "" : sup(Math.abs(v) === .5 ? FR(1, 2) : Math.abs(v))), fc = L => L.map(pt).join(" × ") || "1", fh = bot.length ? FR(fc(top), fc(bot)) : fc(top);
  const A = (x, y, z) => pqW(x, y, z), sl = [[p > 0 && q > 0 && p !== .5 ? `${p === 1 ? "p" : `p^${p}`}${q === 1 ? "q" : `q^${q}`}` : "", "A product turns into a sum, and a power comes to the front."], [p && q ? A(-p, q, k) : "", "Check which numbers are on top and which are on the bottom."], [p && q ? A(p, -q, k) : "", "Check which numbers are on top and which are on the bottom."], [A(q, p, k), "Look at how many 2s and how many 3s there are."], [k ? A(p, q) : "", `The ${EQ0(LV("a"))} counts too: ${EQ0(`${lgp("a")}${LV("a")} = 1`)}.`], [k ? A(p, q, 0) + `${p || q ? " + " : ""}${k}a` : "", `${EQ0(`${lgp("a")}${LV("a")}`)} is 1.`], [p && q ? `${Math.abs(p * q) * 2}pq` : "", "A product turns into a sum."]].filter(z => z[0] && z[0] !== w);
  return LEXPQ({ cat:"lw-pq", key:"pq", calc:false, q:`${EQ0(`${lgp("a")}2 = ${LV("p")}`)} and ${EQ0(`${lgp("a")}3 = ${LV("q")}`)}. Write ${EQ0(N)} using ${LV("p")} and ${LV("q")}.`, why:() => `${EQ0(`${readLog(n).h} = ${fh}`)}, so it is ${EQ0(W)}.`, ...(level === "medium" ? ATQ({ tab:3, pq:n === "12" ? [18, "1/6"] : [12, "3/2"] }, { start:"fac", stop:"last", only:["fac", "pq"], view:VLW.ot }) : {}) }, w, { form:"any", letters:"pq", slips:sl, keys:["p", "q", "+", "-", "/"], lab:EQ0(`${N} =`), hint:`Type it like ${NW("4p − q")}.` });
}
/* ---------- check it with numbers ---------- */
const TST = { sweet:[["+x", 2, 8, 4], ["++", 2, 8, 8], ["+x", 3, 9, 3], ["++", 2, 4, 4], ["-d", 2, 32, 4]], medium:[["++", 2, 16, 16], ["d/", 2, 64, 4], ["--", 2, 8, 4], ["xx", 2, 8, 4], ["p", 2, 8, 2]], spicy:[["p", 3, 27, 2], ["d/", 3, 81, 9], ["--", 2, 64, 32], ["xx", 3, 9, 27], ["p^", 2, 8, 3]] };
function lwTest(level){
  const [k, b, m, n] = pick(TST[level] || TST.medium), L = h => lgp(b) + h, m0 = LV("m"), n0 = LV("n"), lg = v => eOf(b, v).n, a = lg(m), one = k === "p" || k === "p^", c = one ? n : lg(n);
  /* left, right, what each is worth, and the sum that gives it */
  const [l, r, vl, vr, wl, wr] = {
    "+x":() => [`${L(m0)} + ${L(n0)}`, L(`${m0}${n0}`), a + c, lg(m * n), `${a} + ${c}`, L(m * n)], "-d":() => [`${L(m0)} ${MINUS} ${L(n0)}`, L(FR(m0, n0)), a - c, lg(m / n), `${a} ${MINUS} ${c}`, L(m / n)],
    "++":() => [L(`(${m0} + ${n0})`), `${L(m0)} + ${L(n0)}`, lg(m + n), a + c, L(m + n), `${a} + ${c}`], "--":() => [L(`(${m0} ${MINUS} ${n0})`), `${L(m0)} ${MINUS} ${L(n0)}`, lg(m - n), a - c, L(m - n), `${a} ${MINUS} ${c}`],
    "d/":() => [FR(L(m0), L(n0)), L(FR(m0, n0)), a / c, lg(m / n), `${a} ÷ ${c}`, L(m / n)], xx:() => [L(`(${m0}${n0})`), `${L(m0)} × ${L(n0)}`, lg(m * n), a * c, L(m * n), `${a} × ${c}`],
    p:() => [`(${L(m0)})${sup(c)}`, `${c}\u202f${L(m0)}`, Math.pow(a, c), c * a, `${a}${sup(c)}`, `${c} × ${a}`], "p^":() => [L(m0 + sup(c)), `${c}\u202f${L(m0)}`, c * a, c * a, L(`${m}${sup(c)}`), `${c} × ${a}`] }[k](), ok = near0(vl, vr);
  return FORMQ({ cat:"lw-test", key:"ts" + k, q:`Is ${EQ0(`${l} = ${r}`)} a law? Try it with ${one ? EQ0(`${m0} = ${m}`) : `${EQ0(`${m0} = ${m}`)} and ${EQ0(`${n0} = ${n}`)}`}.`, why:() => `${EQ0(`${wl} = ${vs(vl)}`)} and ${EQ0(`${wr} = ${vs(vr)}`)}. ${ok ? "One example agrees. The proof is that the logarithms are powers." : "They aren’t equal, and one example is enough to show it isn’t a law."}` }, [rowNum("Left side", vl, { slips:slQ(vl, [[vr, "That is the right side."]]) }), rowNum("Right side", vr, { slips:slQ(vr, [[vl, "That is the left side."]]) }), rowPick("So", ok ? [["it works here, but one example doesn’t prove it"], ["it is proved, because it works", "Two numbers that work are only an example. A law has to be true every time."], ["it isn’t a law", "Both sides are the same here."]] : [["it isn’t a law"], ["it is a law", "Both sides have to be equal every time."], ["you can’t tell from one example", "One example that fails is enough to show it isn’t a law."]])]);
}
/* ---------- spot the mistake ---------- */
const MIS_LW = {
  sum:() => { const [b, m, n] = pick([[2, 3, 5], [5, 4, 6], [3, 2, 5]]); return { q:`${EQ0(`${lg0(b, m)} + ${lg0(b, n)} = ${lg0(b, m + n)}`)}`, L:[["Adding logarithms multiplies the numbers inside"], ["You can’t add logarithms", "You can, when the base is the same."], [`The bases should be added as well`, "The base stays the same."]], w:`It is ${EQ0(lg0(b, m * n))}.` }; },
  dif:() => { const [b, m, n] = pick([[2, 20, 4], [3, 30, 5], [5, 24, 6]]); return { q:`${EQ0(`${lg0(b, m)} ${MINUS} ${lg0(b, n)} = ${lg0(b, m - n)}`)}`, L:[["Taking a logarithm away divides the numbers inside"], ["It should be ".concat(EQ0(lg0(b, m * n))), "That is what adding makes."], ["You need the same number inside", "You need the same base, and it is the same."]], w:`It is ${EQ0(lg0(b, m / n))}.` }; },
  pw:() => { const [b, m, n] = pick([[3, 5, 2], [2, 7, 3], [5, 4, 2]]); return { q:`${EQ0(`${n}\u202f${lg0(b, m)} = ${lg0(b, m * n)}`)}`, L:[[`The ${n} goes inside as a power, not as a multiplier`], [`The ${n} should multiply the base`, "The base stays the same."], [`The ${n} should be added inside`, `${wordN(n)} lots of a logarithm multiply the number by itself.`.replace(/^./, c => c.toUpperCase())]], w:`It is ${EQ0(lg0(b, Math.pow(m, n)))}.` }; },
  divl:() => { const [b, m, n] = pick([[2, 32, 2], [2, 64, 8], [3, 243, 9]]), x = eOf(b, m).n, y = eOf(b, n).n; return { q:`${EQ0(`${FR(lg0(b, m), lg0(b, n))} = ${lg0(b, m / n)}`)}`, L:[["Taking logarithms away divides the numbers. Dividing the logarithms is something else"], [`${EQ0(lg0(b, m))} isn’t a whole number`, `It is ${x}.`], [`It should be ${EQ0(lg0(b, m - n))}`, `Work out the left side: ${EQ0(`${x} ÷ ${y}`)}.`]], w:`The left side is ${EQ0(`${x} ÷ ${y} = ${nH(QF(x, y))}`)}, and ${lgS(b, m / n, eOf(b, m / n))}.` }; },
  brk:() => ({ q:`${EQ0(`${lgr(2, `(${X_} + 8)`)} = ${lgr(2, X_)} + 3`)}`, L:[["There is no law for the logarithm of a sum"], [`${EQ0(lg0(2, 8))} isn’t 3`, `It is: ${pwS(2, 3, 8)}.`], [`It should be ${EQ0(`3\u202f${lgr(2, X_)}`)}`, `Try ${EQ0(`${X_} = 8`)}: ${EQ0(lg0(2, 16))} is 4, not 9.`]], w:`${EQ0(`${lgr(2, X_)} + 3`)} is ${EQ0(lgr(2, `8${X_}`))}.` }),
  frt:() => ({ q:`${EQ0(`${lgr(5, `3${X_}${sup(2)}`)} = 2\u202f${lgr(5, `3${X_}`)}`)}`, L:[[`Only the ${X_} is squared, not the 3`], ["The 2 can’t come to the front", `It can, once ${EQ0(X_ + sup(2))} is in a logarithm of its own.`], ["The 3 should come to the front as well", "It isn’t a power."]], w:`${EQ0(`${lg0(5, 3)} + 2\u202f${lgr(5, X_)}`)}.` }),
  num:() => { const [b, n, k] = pick([[2, 3, 8], [3, 2, 9], [10, 2, 100]]), e = eOf(b, k).n; return { q:`${EQ0(`${lgr(b, X_)} + ${e} = ${lgr(b, `${e}${X_}`)}`)}`, L:[[`${e} has to be written as a logarithm first: it is ${EQ0(lg0(b, k))}`], [`It should be ${EQ0(lgr(b, `(${X_} + ${e})`))}`, "Adding logarithms multiplies what is inside."], ["You can’t add a number to a logarithm", "A logarithm is a number."]], w:`It is ${EQ0(lgr(b, `${k === 100 ? 100 : k}${X_}`))}.` }; void n; },
  sq:() => ({ q:`${EQ0(`(${lg0(2, 8)})${sup(2)} = 2\u202f${lg0(2, 8)}`)}`, L:[["The power is outside. Only a power inside the logarithm comes to the front"], [`${EQ0(lg0(2, 8))} isn’t a whole number`, "It is 3."], ["The 2 should be a power on the left and on the right", `The left side is ${EQ0(`3${sup(2)} = 9`)}. Look at the right side.`]], w:`The left side is ${EQ0(`3${sup(2)} = 9`)}, and the right side is ${EQ0("2 × 3 = 6")}.` })
};
const MISL_LW = { sweet:["sum", "dif"], mild:["sum", "dif", "pw"], medium:["pw", "divl", "brk", "dif"], spicy:["brk", "frt", "num", "sq", "divl"] };
const lwMis = misQ("lw-mis", MIS_LW, MISL_LW);
/* =====================================================================
   GRAPHS, EQUATIONS AND SCALES — swap x and y and 2ˣ becomes log₂ x.
   Then the equations: write it the other way, use a law first, or take
   logarithms of both sides. Then the scales where one step is × 10.
   ===================================================================== */
const VWPG = "Use the point", VGE = { mir:"Swap the table", eq:"Solve it", sc:"A scale you know", ot:"Another one" };
const yLog = b => EQ0(`${Y_} = ${lgr(b, X_)}`), yPow = b => EQ0(`${Y_} = ${pwb(b)}${sup(X_)}`), PTQ = (x, y) => EQ0(`(${nH(x)}, ${nH(y)})`);
const PLG = (win, o) => Object.assign({ win, sq:36, fs:13, xe:1, ye:1 }, o || {});
/* ---------- the same pairs, the other way round ---------- */
function geTab(level){
  const b = pick(level === "sweet" ? [2, 3, 10] : level === "mild" ? [2, 3, 4, 5] : [4, 5, "1/2"]), M = WPQ({ tab:5, a:b === 3 || b === "1/2" ? "2" : "3" }, { start:"tab", stop:"last", only:["tab", "swap", "pts", "mir"], view:VGE.ot });
  if(level === "sweet"){ const e = b === 10 ? pick([1, 2]) : pick([2, 3, 4]), n = Math.pow(b, e); return NUMQ(Object.assign(M, { calc:false, cat:"ge-tab", key:"tb" + b, q:`${PTQ(e, n)} is on the graph of ${yPow(b)}. Which point does that give on ${yLog(b)}?`, why:() => `${pwS(b, e, n)} and ${lgS(b, n, e)}: the same two numbers, the other way round.` }), [F(n, { al:"x", slips:slQ(n, [[e, "The logarithm starts with the number and gives the power, so they change places."]]) }), F(e, { al:"y", slips:slQ(e, [[n, "The logarithm starts with the number and gives the power, so they change places."]]) })], "(@0@, @1@)"); }
  const E = b === "1/2" ? [2, 0, -3] : level === "mild" ? [2, 0, 1] : [2, 0, -1], N = E.map(e => powQ(zq(b), e)), xs = b === "1/2" ? [-3, -1, 0, 2] : [-1, 0, 1, 2];
  return NUMQ(Object.assign(M, { calc:false, cat:"ge-tab", key:"tv" + b, q:`Here is part of a table for ${yPow(b)}. Use it to find the values of ${yLog(b)}.${tabQ(X_, xs.map(e => nH(e)), Y_, xs.map(e => nH(powQ(zq(b), e))))}`, why:() => `Read the table from ${Y_} to ${X_}. ${E.map((e, i) => lgS(b, N[i], e)).join(", ")}.` }), E.map((e, i) => F(e, { al:`y when x is ${plainT(nH(N[i]))}`, neg:true, slips:slQ(e, [[qv(powQ(zq(b), qv(N[i]) > 6 ? 1 : qv(N[i]) % 1 ? 0 : qv(N[i]))), `That is a value of ${yPow(b)}. Read the table the other way.`], [-e, "Check the sign of the power."], [qv(N[i]), "That is the number you started with."]]) })), E.map((e, i) => `${EQ0(`${X_} = ${nH(N[i])}`)}: ${EQ0(`${Y_} =`)} @${i}@`).join("|"));
}
/* ---------- plot it ---------- */
function gePlot(level){
  const md = level !== "sweet", b = md ? pick([2, 3]) : 2, xs = b === 2 ? md ? [.5, 1, 2, 8] : [1, 2, 4, 8] : [1, 3, 9], A = xs.map(x => [x, r6(Math.log(x) / Math.log(b))]), win = [-1, 9, -2, 4];
  return PLOTQ({ cat:"ge-plot", key:"pl" + b, q:`Plot ${wordN(xs.length)} points of ${yLog(b)}. Use ${NW(`${X_} = ${xs.map(x => nH(x)).join(", ")}`)}.`, why:() => `${A.map(([x, y]) => `${EQ0(`${lgp(b)}${nH(x)} = ${vs(y)}`)}`).join(", ")}. It climbs more and more slowly.` }, PLG(win, { snap:[.5, 1], sq:38 }), xs.length, ps => {
    if(ps.every(p => p[0] > 0 && near0(Math.log(p[0]) / Math.log(b), p[1]))) return xs.every(x => ps.some(p => near0(p[0], x))) ? true : { nudge:`Those are all on the graph. Now use ${plainT(`x = ${xs.map(x => x === .5 ? "½" : x).join(", ")}`)}.` };
    if(ps.every(p => near0(Math.pow(b, p[0]), p[1]))) return `Those are points of ${yPow(b)}. For the logarithm, ${X_} is the number and ${Y_} is the power.`;
    const z = ps.find(p => p[0] <= 0); if(z) return `${EQ0(lgr(b, z[0] < 0 ? `(${vs(z[0])})` : "0"))} has no value.`; const w = ps.find(p => !near0(Math.log(p[0]) / Math.log(b), p[1])); return `Check ${EQ0(`${X_} = ${nH(w[0])}`)}: which power of ${b} is ${nH(w[0])}?`;
  }, A, { ansDraw:g => curveS(g.X, g.Y, win, fLog(b), { c:PLN.green, dash:"7 6", go:false }) });
}
/* ---------- which graph? ---------- */
const mL = (f, name, dots, o) => GOPT(miniL(f, Object.assign({ dots }, o || {})), name);
function gePick(level){
  if(level === "sweet" || level === "mild"){ const b = pick([2, 3]), log = level === "mild" ? Math.random() < .6 : true, L = mL(fLog(b), "crosses the x-axis at 1 and climbs slowly", [[1, 0, "1", 5, 15]]), E1 = mL(fExp(b), "crosses the y-axis at 1 and climbs quickly", [[0, 1, "1", -7, -3]]), D = mL(x => -fLog(b)(x), "crosses the x-axis at 1 and falls", [[1, 0, "1", 6, -7]]), L2 = mL(x => x + 1, "a straight line", [[0, 1, "1", -7, -3]]), F2 = mL(x => Math.pow(1 / b, x), "crosses the y-axis at 1 and falls", [[0, 1, "1", 7, -4]]);
    const y1 = `It crosses the ${Y_}-axis, and ${lgE(b, 0)} has no value.`; return MC({ cat:"ge-pick", key:"pk1", gph:true, two:true, q:`Which graph is ${log ? yLog(b) : yPow(b)}?`, opts:log ? [L, E1, D, L2] : [E1, L, F2, L2], whys:log ? [null, `That is ${yPow(b)}. ${y1}`, `It falls. A bigger number needs a bigger power, so ${yLog(b)} climbs.`, y1] : [null, `That is ${yLog(b)}. It crosses the ${X_}-axis at 1.`, `It falls. With a base of ${b}, each step to the right multiplies by ${b}.`, `It goes up by the same amount each time. ${yPow(b)} multiplies.`], why:() => log ? `${lgS(b, 1, 0)}, so it crosses the ${X_}-axis at 1. It is only there for ${EQ0(`${X_} &gt; 0`)}.` : `${pwS(b, 0, 1)}, so it crosses the ${Y_}-axis at 1.` }); }
  /* [base, a point that tells it apart, where its label goes] */
  const P = level === "medium" ? [[2, 4, 2, -7, -5], [4, 4, 1, -4, -8], [1.5, 2.25, 2, 9, 13], [.5, 2, -1, -6, 20]] : [[.5, 4, -2, -6, 18], [2, 4, 2, -7, -5], [.25, 4, -1, -4, 19], [4, 4, 1, -4, -8]], R = pick(level === "medium" ? P.slice(0, 2) : P), nm = R[0] < 1 ? `1/${1 / R[0]}` : R[0];
  const O = [R].concat(P.filter(z => z !== R)), G = ([b, x, y, dx, dy]) => mL(fLog(b), `through (1, 0) and (${vs(x)}, ${vs(y)})`, [[x, y, `(${vs(x)}, ${vs(y)})`, dx, dy]]);
  return MC({ cat:"ge-pick", key:"pk2" + R[0], gph:true, two:true, q:`Which graph is ${yLog(nm)}?`, opts:O.map(G), whys:O.map(([, x, y], i) => i ? `It goes through ${PTQ(String(x), y)}, but ${EQ0(`${pwb(nm)}${sup(vs(y))}`)} isn’t ${vs(x)}.` : null), why:() => `${PTQ(R[1], R[2])} is on it, because ${pwS(nm, R[2], R[1])}.` });
}
/* ---------- whose feature is it? ---------- */
function geFeat(level){
  const b = pick([2, 3, 5]), lw = level === "spicy", E0 = [[`Crosses the ${Y_}-axis at 1`, "e"], [`Gets close to the ${X_}-axis and never touches it`, "e"], [`${X_} can be any real number`, "e"], [`${Y_} is always more than 0`, "e"], [`Climbs faster and faster`, "e"]], L0 = [[`Crosses the ${X_}-axis at 1`, "l"], [`Gets close to the ${Y_}-axis and never touches it`, "l"], [`${Y_} can be any real number`, "l"], [`${X_} is always more than 0`, "l"], [`Climbs more and more slowly`, "l"]], BO = [["Always increasing", "b"], [`Has an asymptote`, "b"], [`Never meets ${EQ0(`${Y_} = ${X_}`)}`, "b"]], n = 2, R = shuffle(E0).slice(0, n).concat(shuffle(L0).slice(0, n), level === "sweet" ? [] : [pick(lw ? BO : BO.slice(0, 2))]);
  return SORTQ(level === "mild" || level === "sweet" ? WPQ({ tab:5, a:b === 2 ? "3" : "2" }, { cat:"ge-feat", key:"ft", start:"tab", stop:"last", only:["tab", "swap", "pts", "mir", "dom", "asy"], view:VGE.ot, q:`Which graph is each one about?`, why:() => geFW(b) }) : { cat:"ge-feat", key:"ft", q:"Which graph is each one about?", why:() => geFW(b) }, R, [["e", yPow(b)], ["l", yLog(b)]].concat(level === "sweet" ? [] : [["b", "Both"]]));
}
const geFW = b => `Every ${X_} and ${Y_} change places: ${PTQ(0, 1)} on ${yPow(b)} becomes ${PTQ(1, 0)} on ${yLog(b)}. The domain and range change places too.`;
/* ---------- increasing or decreasing ---------- */
function geUp(level){
  const Y = level === "sweet" ? [2, 3, 10, 5] : [3, "1.5", 10, "4/3", "1.1"], N = level === "sweet" ? ["1/2", "1/3", "0.1"] : ["0.9", "1/4", "2/3", "0.2", "3/4"], R = shuffle(Y).slice(0, 2).map(b => [b, "u"]).concat(shuffle(N).slice(0, 2).map(b => [b, "d"])), H = b => EQ0(`${Y_} = <span class="lg">log</span><sub>${nH(b, true)}</sub>\u202f${X_}`);
  return SORTQ(WPQ({ tab:5, a:"1/3" }, { cat:"ge-up", key:"up", start:"tab", stop:"last", only:["tab", "swap", "pts", "mir", "way"], view:VGE.ot, q:"Does it increase or decrease?", nudge:"Is the base more than 1, or between 0 and 1?", why:() => `With a base more than 1, bigger numbers need bigger powers. With a base between 0 and 1, every step makes the number smaller, so the graph decreases.` }), R.map(([b, k]) => [H(b), k]), [["u", "Increasing"], ["d", "Decreasing"]]);
}
/* ---------- the base from a point ---------- */
const BPT = { mild:[[9, 2, 3], [8, 3, 2], [25, 2, 5], [16, 2, 4], [27, 3, 3], [4, 2, 2]], medium:[["1/5", -1, 5], [4, "1/2", 16], ["1/9", -2, 3], [3, "1/2", 9], ["1/8", -3, 2], [2, "1/3", 8]], spicy:[[4, -2, "1/2"], [9, -2, "1/3"], [8, "3/2", 4], ["1/27", 3, "1/3"], ["1/4", 2, "1/2"], [27, "3/2", 9]] };
function geBase(level){
  const [x, y, a] = pick(BPT[level]), yv = qv(zq(y)), xv = qv(zq(x)), av = qv(zq(a)), A = LV("a");
  const near = xv <= 9 && xv >= .15 && Math.abs(yv) <= 3; return NUMQ(WPQ({ tab:5, a:near ? String(a) : "2", pt:near ? [String(x), String(y)] : ["8", "3"] }, { calc:false, cat:"ge-base", key:"bs" + x, start:"sub", stop:near ? "sub" : "last", only:near ? null : ["sub", "wr", "a", "draw"], land:"a", view:near ? VWPG : VGE.ot, q:`The graph of ${EQ0(`${Y_} = <span class="lg">log</span><sub>${A}</sub>\u202f${X_}`)} goes through ${PTQ(x, y)}. What is ${A}?`, why:() => `Put the point in: ${EQ0(`${A}${sup(nH(y))} = ${nH(x)}`)}. So ${EQ0(`${A} = ${nH(a)}`)}, because ${pwS(a, y, x)}.` }), [F(av, { frac:zq(a).d > 1, slips:slQ(av, [[xv / yv, `The point says ${EQ0(`${A}${sup(nH(y))} = ${nH(x)}`)}. It is a power, not a product.`], [Math.pow(xv, yv), `${nH(x)} is the number, so it is ${A} that has the power.`], [xv, "That is the number. What is it a power of?"], [Math.sqrt(xv), `Which number to the power of ${nH(y)} is ${nH(x)}?`], [1 / av, `Check it: ${EQ0(`${pwb(QF(zq(a).d, zq(a).n))}${sup(nH(y))}`)} isn’t ${nH(x)}.`], [yv, "That is the power."], [-av, "The base has to be more than 0."]]) })], `${A} = @0@`);
}
/* ---------- how far along? ---------- */
function geFar(level){
  const [b, h, kmv, dp] = pick([[10, 6, 10, 0], [10, 7, 100, 0], [2, 20, 10.48576, 1], [10, 5, 1, 0]]), x = Math.pow(b, h);
  return FORMQ(WPQ({ tab:5, a:"2" }, { cat:"ge-far", key:"fr" + b, eng:"wp", start:"tab", stop:"last", only:["tab", "swap", "pts", "slow"], view:VGE.ot, calc:true, q:`${yLog(b)} is drawn on a grid where 1 unit is 1 cm. How far along does it get to a height of ${h} cm?`, why:() => `${EQ0(`${X_} = ${b}${sup(h)} = ${vs(x)}`)}, and 100 000 cm is 1 km. Logarithms grow very slowly.` }), [rowNum(EQ0(`${X_} =`), x, { unit:"cm", w:"wide", slips:slQ(x, [[b * h, `The height is the power: ${EQ0(`${X_} = ${b}${sup(h)}`)}.`], [Math.pow(h, b), `The base is ${b}: ${EQ0(`${X_} = ${b}${sup(h)}`)}.`]]) }), rowNum(dp ? "In km, to 1 decimal place" : "In km", dp ? rd(kmv, dp) : kmv, Object.assign({ unit:"km", slips:slQ(kmv, [[x / 1000, "1 km is 100 000 cm: 1000 m, and 100 cm in each."], [x / 100, "That is in metres."]]) }, dp ? { dp } : {}))]);
}
/* ---------- a logarithm in the equation ---------- */
/* [base, the inside: a·x + c, how many of it, the right side] */
const LGE = { sweet:[[3, 1, 0, 1, 4], [2, 1, 0, 1, 5], [5, 1, 0, 1, 2], [10, 1, 0, 1, 3], [4, 1, 0, 1, 3]], mild:[[2, 1, -3, 1, 4], [3, 1, 5, 1, 2], [5, 1, -4, 1, 2], [2, 1, 7, 1, 5], [10, 1, -1, 1, 2], [3, 2, 0, 1, 3]], medium:[[5, 2, 1, 1, 2], [2, 3, -1, 1, 3], [3, 2, -5, 1, 2], [3, 1, 0, 2, 4], [2, 1, 0, 3, 12], [2, 1, 6, 1, -1]], spicy:[[9, 1, 2, 1, "1/2"], [2, 5, 1, 1, -2], [8, 1, 0, 3, 2], [4, 2, 1, 1, "3/2"], [2, 1, -1, 2, 6], [27, 1, 4, 3, 2]] };
function geLog(level){
  const [b, a, c, k, e] = pick(LGE[level]), E = QF(zq(e).n, zq(e).d * k), N = logPow(b, E), x = divQF(addQF(N, QF(-c)), QF(a)), v = qv(x), inn = c || a !== 1 ? c ? `(${a === 1 ? "" : a}${X_}${signN(c)}${Math.abs(c)})` : `${a}${X_}` : X_, H = `${k === 1 ? "" : `${k}\u202f`}${lgr(b, inn)} = ${nH(e)}`, sh = level === "mild" && a === 1, plain = a === 1 && !c && k === 1, mq = plain || sh ? { tab:4, k:"lx", b:String(b), e:qv(zq(e)) } : { tab:4, k:"lx", b:"2", e:3 }; if(sh) mq.sh = c;
  const M = plain || sh ? ATQ(mq, { start:"idx", stop:"idx", land:"x", view:VGE.eq, only:null }) : ATQ(mq, { start:"idx", stop:"last", view:VGE.ot }), in0 = inn.replace(/^\(|\)$/g, "");
  return NUMQ(Object.assign(M, { calc:false, cat:"ge-log", key:"lg" + b + k + e, q:`Solve ${EQ0(H)}.`, start:null, stop:plain || sh ? "zz" : "last", why:() => `${k > 1 ? `Divide by ${k}: ${EQ0(`${lgr(b, inn)} = ${nH(E)}`)}. ` : ""}As a power, ${EQ0(`${in0} = ${pw0(b, E)}`)}, which is ${nH(N)}.${plain || a === 1 && !c ? "" : ` So ${EQ0(`${X_} = ${nH(x)}`)}.`}` }), [F(v, { frac:x.d > 1, neg:v < 0, slips:slQ(v, [[qv(N), c || a !== 1 ? `That is what ${EQ0(in0)} is. Now find ${X_}.` : null], [(b * qv(E) - c) / a, `${EQ0(`${b} × ${nH(E)}`)} isn’t what a logarithm says. As a power it is ${EQ0(pw0(b, E))}.`], [(qv(N) + c) / a, c ? `${c > 0 ? `Take ${c} away` : `Add ${-c}`} at the end.` : null], [(Math.pow(qv(E), b) - c) / a, `The base is ${b}: ${EQ0(pw0(b, E))}.`], [k > 1 ? Math.pow(b, qv(zq(e))) - c : null, `Divide by ${k} first.`], [qv(E) < 0 ? (-Math.pow(b, -qv(E)) - c) / a : null, "A negative power makes a fraction, not a negative number."]]) })], `${X_} = @0@`);
}
/* ---------- a power in the equation ---------- */
/* [base, the power: a·x + c, the number] */
const PWE = { sweet:[[2, 1, 0, 32], [3, 1, 0, 81], [5, 1, 0, 125], [10, 1, 0, 1e4], [2, 1, 0, 64], [4, 1, 0, 64], [6, 1, 0, 36]], mild:[[3, 1, 1, 81], [2, 1, -2, 16], [5, 1, 1, 125], [2, 2, 0, 64], [10, 1, -1, 1000], [2, 1, 0, "1/8"], [3, 1, 0, "1/9"]], medium:[[5, 2, -1, 125], [2, 3, 1, 128], [3, 2, 1, 27], [2, 1, 3, "1/4"], [7, 1, -4, 1], [10, 2, 1, "0.1"]], spicy:[[9, 1, 0, 27], [4, 1, 0, 8], [8, 1, 0, "1/4"], [4, 1, 1, 32], [27, 1, 0, 9], [25, 1, 0, "1/5"], [16, 1, -1, 8], [9, 2, 0, 27]] };
function gePow(level){
  const [b, a, c, n] = pick(PWE[level]), e = eOf(b, n), x = divQF(addQF(e, QF(-c)), QF(a)), v = qv(x), P = `${a === 1 ? "" : a}${X_}${c ? signN(c).replace(/ /g, "") + Math.abs(c) : ""}`, PT = `${a === 1 ? "" : a}${X_}${c ? signN(c) + Math.abs(c) : ""}`, H = `${b}${sup(P)} = ${nH(n, dcB(b))}`, s0 = level === "sweet", sh = level === "mild" && a === 1 && c > 0, r = e.d > 1 ? rootOf(b, String(n)) : null, M = s0 || sh ? ATQ(Object.assign({ tab:4, k:"px", b:String(b), n:String(n) }, sh ? { sh:c } : {}), { view:VGE.eq, start:null, stop:"zz" }) : level === "spicy" ? {} : ATQ({ tab:4, k:"px", b:"3", n:"81", sh:1 }, { start:"pw", stop:"last", view:VGE.ot });
  return NUMQ(Object.assign(M, { calc:false, cat:"ge-pow", key:"pw" + b + n, q:`Solve ${EQ0(H)}.`, why:() => r ? `Use base ${r[0]}: ${pwS(r[0], r[1], b)} and ${pwS(r[0], r[2], n)}. So ${EQ0(`${r[1]}${a === 1 ? c ? `(${PT})` : X_ : `(${PT})`} = ${vs(r[2])}`)}, and ${EQ0(`${X_} = ${nH(x)}`)}.` : `${lgS(b, n, e)}${a === 1 && !c ? `, so ${EQ0(`${X_} = ${nH(x)}`)}` : `, so ${EQ0(`${PT} = ${nH(e)}`)} and ${EQ0(`${X_} = ${nH(x)}`)}`}.` }), [F(v, { frac:x.d > 1, neg:v < 0 || level !== "sweet", slips:slQ(v, [[qv(e), a !== 1 || c ? `That is the whole power, ${EQ0(PT)}. Now find ${X_}.` : null], [(qv(zq(n)) / b - c) / a, `That divides ${nH(n, dcB(b))} by ${b}. Which power of ${b} is it?`], [(qv(e) + c) / a, c ? `${c > 0 ? `Take ${c} away` : `Add ${-c}`} at the end.` : null], [-v, "Check the sign of the power."], [r ? r[2] : null, `That is the power of ${r ? r[0] : ""}. The base here is ${b}.`], [1 / v, r ? `Divide the powers of ${r[0]} the other way round.` : "Which power is it?"], [qv(e) - c * a, null]].filter(z => z[1])) })], `${X_} = @0@`);
}
/* ---------- a law first ---------- */
/* s: ± · c: the other number · r: = log of r · e: = a number · k: k logs */
const LWE = { mild:[{ b:5, s:1, c:4, r:28 }, { b:3, s:-1, c:2, r:7 }, { b:2, s:1, c:5, r:40 }, { b:10, s:-1, c:3, r:12 }, { b:7, s:1, c:3, r:24 }], medium:[{ b:2, s:-1, c:5, e:3 }, { b:6, s:1, c:4, e:2 }, { b:3, s:-1, c:2, e:2 }, { b:10, s:1, c:4, e:2 }, { b:2, s:1, c:3, e:4 }, { b:3, k:2, r:25 }], spicy:[{ b:2, s:-1, c:"1/2", e:5 }, { b:10, s:1, c:5, e:3 }, { b:3, k:2, s:1, c:4, r:36 }, { b:5, k:3, r:64 }, { b:2, k:2, s:-1, c:3, r:27 }, { b:6, k:2, s:1, c:4, e:2 }, { b:4, s:1, c:8, e:"3/2" }] };
function geLaw(level){
  const z = pick(LWE[level] || LWE.medium), { b, s, c, r, e, k } = z, R = r != null ? QF(r) : logPow(b, zq(e)), C = c == null ? QF(1) : zq(c), P = s > 0 ? divQF(R, C) : s < 0 ? mulQ(R, C) : R, x = k ? rootQ(P, k) : P, v = qv(x), Lx = `${k ? k + "\u202f" : ""}${lgr(b, X_)}`, H = `${Lx}${s ? ` ${s > 0 ? "+" : MINUS} ${lg0(b, c)}` : ""} = ${r != null ? lg0(b, r) : nH(e)}`, xk = k ? X_ + sup(k) : X_, one = s ? s > 0 ? `${nH(C) === "1" ? "" : nH(C)}${xk}` : FR(xk, nH(C)) : xk;
  const M = level === "spicy" || k ? {} : ATQ(b === 5 && r ? { tab:4, k:"law", b:"2", s:1, c:3, r:21 } : { tab:4, k:"law", b:"5", s:1, c:4, r:28 }, { start:"join", stop:"last", only:["join", "both", "x"], view:VGE.ot });
  return NUMQ(Object.assign(M, { cat:"ge-law", key:"lw" + b + (k || 0) + (s || 0), calc:false, q:`Solve ${brk(EQ0(H))}.`.replace("nw eqn", "eqn"), why:() => `The left side is ${EQ0(lgr(b, one))}. So ${EQ0(`${one} = ${nH(R)}`)}${r == null ? ` (${pwS(b, e, R)})` : ""}, and ${EQ0(`${X_} = ${nH(x)}`)}.${k === 2 ? ` It can’t be ${nH(negQ(x))}: a negative number has no logarithm.` : ""}` }), [F(v, { frac:x.d > 1, slips:slQ(v, [[s > 0 ? qv(R) - qv(C) : s < 0 ? qv(R) + qv(C) : null, `The numbers ${s > 0 ? "multiply" : "divide"}: ${EQ0(`${one} = ${nH(R)}`)}.`], [s > 0 ? qv(R) * qv(C) : s < 0 ? qv(R) / qv(C) : null, `${EQ0(`${one} = ${nH(R)}`)}. Undo that.`], [k ? qv(P) : null, `That is ${EQ0(xk)}. Now find ${X_}.`], [k ? qv(P) / k : null, `The ${k} goes inside as a power: ${EQ0(xk)}.`], [k === 2 ? -v : null, "A negative number has no logarithm."], [r == null && s ? s > 0 ? qv(zq(e)) / qv(C) : qv(zq(e)) * qv(C) : null, `${nH(e)} is ${EQ0(lg0(b, R))}, so the right side is ${EQ0(lg0(b, R))}.`]]) })], `${X_} = @0@`);
}
/* ---------- take logarithms of both sides ---------- */
const TKE = { medium:[[2, 20, 1], [3, 50, 1], [5, 60, 1], [7, 200, 1], [2, 100, 1], [3, 10, 1]], spicy:[[2, 60, 5], [3, 84, 4], ["1.5", 24, 3], ["0.5", 12, 60], ["1.2", 90, 40], [4, 21, 3]] };
function geTake(level){
  const [b, n, k] = pick(TKE[level] || TKE.medium), m = n / k, bv = qv(zq(b)), v = Math.log(m) / Math.log(bv), B = nH(b, true), mH = Number.isInteger(m) ? vs(m) : nH(String(m)), l = h => `${lgp(10)}${h}`, H = `${k === 1 ? "" : `${k} × `}${B}${sup(X_)} = ${n}`, ex = EQ0(`${X_} = ${FR(l(mH), l(B))}`);
  return FORMQ(ATQ({ tab:4, k:"tk", b:b === 2 ? "5" : "2", n:b === 2 ? "60" : "20" }, { cat:"ge-take", key:"tk" + b, start:"est", stop:"last", only:["est", "both", "power", "div", "calc"], view:VGE.ot, calc:true, q:`Solve ${EQ0(H)}.`, why:() => `${k === 1 ? "" : `Divide by ${k}: ${EQ0(`${B}${sup(X_)} = ${mH}`)}. `}Take logarithms of both sides: ${EQ0(`${X_}\u202f${l(B)} = ${l(mH)}`)}. So ${EQ0(`${X_} = ${FR(l(mH), l(B))} ≈ ${fxN(v, 2)}`)}.` }), [
    rowPick("Exactly", [[ex], [EQ0(`${X_} = ${lgr(10, FR(mH, B))}`), "Dividing two logarithms isn’t the same as dividing inside one."], [EQ0(`${X_} = ${l(mH)} ${MINUS} ${l(B)}`), `The ${X_} multiplies ${EQ0(l(B))}, so divide by it.`], k === 1 ? [EQ0(`${X_} = ${FR(l(B), l(mH))}`), `The ${X_} multiplies ${EQ0(l(B))}, so that one goes on the bottom.`] : [EQ0(`${X_} = ${FR(l(String(n)), l(k * bv === Math.round(k * bv) ? String(k * bv) : String(r6(k * bv))))}`), `${EQ0(`${k} × ${B}${sup(X_)}`)} isn’t ${EQ0(`${nH(String(r6(k * bv)), true)}${sup(X_)}`)}. Divide by ${k} first.`]].filter((z, i, A) => A.findIndex(y => y[0] === z[0]) === i)),
    rowNum("To two decimal places", rd(v, 2), { dp:2, neg:v < 0, slips:slQ(v, [[Math.log10(m / bv), "Divide the two logarithms. Don’t divide inside one."], [m / bv, `That is ${mH} ÷ ${B}.`], [1 / v, "It is upside down."], [Math.log10(m) - Math.log10(bv), "Divide the two logarithms. Don’t take one away."], [k !== 1 ? Math.log(n) / Math.log(bv) : null, `Divide by ${k} first.`]]) })]);
}
/* ---------- the next line of working ---------- */
const NXT = [
  () => ({ e:`3 × 2${sup(X_)} = 60`, r:`2${sup(X_)} = 20`, L:[[`6${sup(X_)} = 60`, `Only the 2 has the power, so the 3 can’t join it.`], [`3\u202f${lgp(10)}2${sup(X_)} = ${lgp(10)}60`, "The 3 multiplies inside, so its logarithm would be added."], [`${X_} = ${lgr(6, 60)}`, `That uses ${EQ0(`6${sup(X_)}`)}. Only the 2 has the power.`]], w:"Divide both sides by 3. Then the power is on its own." }),
  () => ({ e:`${lgr(2, X_)} + ${lg0(2, 3)} = 5`, r:`${lgr(2, `3${X_}`)} = 5`, L:[[`${lgr(2, `(${X_} + 3)`)} = 5`, "Adding logarithms multiplies what is inside."], [`${X_} + 3 = 32`, `${EQ0(`${lgr(2, X_)} + ${lg0(2, 3)}`)} isn’t the logarithm of a sum.`], [`${X_} + 3 = 5`, "The logarithms can’t just be left out."]], w:`Make it one logarithm. Then ${EQ0(`3${X_} = 2${sup(5)}`)}.` }),
  () => ({ e:`5${sup(X_)} = 30`, r:`${X_}\u202f${lg0(10, 5)} = ${lg0(10, 30)}`, L:[[`${X_} = 6`, `${EQ0("30 ÷ 5")} undoes “times 5”, not “to the power”.`], [`${lgr(10, `5${X_}`)} = ${lg0(10, 30)}`, `It is ${EQ0(`5${sup(X_)}`)}, not ${EQ0(`5${X_}`)}.`], [`5\u202f${lgr(10, X_)} = ${lg0(10, 30)}`, `The power comes to the front, and the power is ${X_}.`]], w:`Take logarithms of both sides, and bring the power ${X_} to the front.` }),
  () => ({ e:`2\u202f${lgr(3, X_)} = 4`, r:`${lgr(3, X_)} = 2`, L:[[`${lgr(3, `2${X_}`)} = 4`, `A 2 in front goes inside as a power: ${EQ0(lgr(3, X_ + sup(2)))}.`], [`2${X_} = 3${sup(4)}`, `The 2 is in front of the logarithm, not of ${X_}.`], [`${lgr(3, X_)} = 4${sup(2)}`, "Divide by 2 to undo “times 2”."]], w:`Divide both sides by 2. Then ${EQ0(`${X_} = 3${sup(2)}`)}.` }),
  () => ({ e:`${lgr(5, X_)} ${MINUS} ${lg0(5, 2)} = ${lg0(5, 9)}`, r:`${lgr(5, FR(X_, 2))} = ${lg0(5, 9)}`, L:[[`${lgr(5, `(${X_} ${MINUS} 2)`)} = ${lg0(5, 9)}`, "Taking a logarithm away divides what is inside."], [`${X_} ${MINUS} 2 = 9`, `${EQ0(`${lgr(5, X_)} ${MINUS} ${lg0(5, 2)}`)} isn’t the logarithm of a difference.`], [`${lgr(5, `2${X_}`)} = ${lg0(5, 9)}`, "That is what adding would make."]], w:`Make one logarithm on each side. Then ${EQ0(`${FR(X_, 2)} = 9`)}.` }),
  () => ({ e:`500 × 1.06${sup(X_)} = 800`, r:`1.06${sup(X_)} = 1.6`, L:[[`530${sup(X_)} = 800`, "Only the 1.06 has the power."], [`1.06${sup(X_)} = 300`, `The 500 multiplies, so divide by it.`], [`${X_} = ${FR(800, 530)}`, `${X_} is a power. Undo it with a logarithm.`]], w:"Divide both sides by 500. Then take logarithms." })
];
function geNext(){ const i = rnd(0, NXT.length - 1), z = NXT[i](); return MC({ cat:"ge-next", key:"nx" + i, two:true, q:`Which line can come next?<div class="bigE">${EQ0(z.e)}</div>`, ...optsD([[EQ0(z.r)]].concat(z.L.map(([h, w]) => [EQ0(h), w]))), why:() => z.w }); }
/* ---------- growth and decay ---------- */
const GRQ = { medium:[{ a:500, r:6, to:1000, t:"years", s:"$500 earns 6% interest a year, added at the end of each year.", g:"it has doubled", p:"$" }, { a:200, r:15, to:1000, t:"weeks", s:"200 people follow a club online. The number grows by 15% each week.", g:"there are 1000" }, { a:800, r:4, to:1200, t:"years", s:"A town of 800 people grows by 4% a year.", g:"there are 1200" }], spicy:[{ a:400, r:-20, to:50, t:"hours", s:"There are 400 mg of a medicine in the blood. Each hour, 20% of it goes.", g:"there are less than 50 mg", u:" mg" }, { a:30000, r:-15, to:10000, t:"years", s:"A car costs $30 000. It loses 15% of its value each year.", g:"it is worth less than $10 000", p:"$" }, { a:1200, r:5, to:2000, t:"years", s:"$1200 earns 5% interest a year, added at the end of each year.", g:"there is $2000", p:"$" }, { a:60, r:-8, to:20, t:"minutes", s:"A drink is 60 °C hotter than the room. The difference goes down by 8% each minute.", g:"the difference is less than 20 °C", u:" °C" }] };
function geGrow(level){
  const z = pick(GRQ[level] || GRQ.medium), f = r6(1 + z.r / 100), v = Math.log(z.to / z.a) / Math.log(f), n = Math.ceil(v - 1e-9), N = LV("n"), W = (x, d) => `${z.p || ""}${vs(rd(x, d))}${z.u || ""}`, at = k => W(z.a * Math.pow(f, k), z.p ? 0 : z.a < 100 ? 1 : 0);
  return FORMQ(ATQ({ tab:4, k:"gr", c:"pop", r:3 }, { cat:"ge-grow", key:"gr" + z.a, start:"say", stop:"last", only:["say", "est", "both", "power", "div", "calc"], view:VGE.ot, calc:true, q:`Made up: ${z.s} How many whole ${z.t} is it until ${z.g}?`, why:() => `${EQ0(`${N} = ${FR(`${lgp(10)}${nH(String(r6(rd(z.to / z.a, 4))), true)}`, `${lgp(10)}${f}`)} ≈ ${fxN(v, 2)}`)}, so it takes ${n} whole ${z.t}. After ${n - 1} ${z.t} it is ${at(n - 1)}, and after ${n} it is ${at(n)}.`.replace(/(0\.\d{4})/, Number.isInteger(z.to / z.a * 1e4) ? "$1" : "$1…") }), [
    rowPick("The equation", [[EQ0(`${vs(z.a)} × ${f}${sup(N)} = ${vs(z.to)}`)], [EQ0(`${vs(z.a)} × ${r6(Math.abs(z.r) / 100)}${sup(N)} = ${vs(z.to)}`), z.r > 0 ? `That keeps only the ${z.r}%. To grow by ${z.r}%, multiply by ${f}.` : `That keeps only the ${-z.r}% that goes. ${100 + z.r}% stays, so multiply by ${f}.`], [EQ0(`${vs(z.a)} × ${f}${N} = ${vs(z.to)}`), `Multiplying by ${f} again and again is a power.`]]),
    rowNum(`Whole ${z.t}`, n, { slips:slQ(n, [[n - 1, `After ${n - 1} ${z.t} it is ${at(n - 1)}. That isn’t far enough yet.`], [Math.round(Math.abs((z.to / z.a - 1) / (z.r / 100))), "The percentage is of a new amount each time, so it isn’t the same amount each time."]]), dp:0 })]);
}
/* ---------- scales ---------- */
const SCP = { eq:{ sweet:[["five", "six"], ["felt", "six"]], mild:[["felt", "five"], ["felt", "six"]], spicy:[["newc", "meck"], ["small", "meck"]] }, snd:{ mild:[["conv", "mow"], ["whis", "free"], ["mow", "saw"], ["conv", "free"]] }, ph:{ sweet:[["wat", "cof"], ["wat", "tom"]], mild:[["cof", "vin"], ["tom", "lem"], ["wat", "vin"]] } };
const WHTQ = { eq:"The waves of an earthquake are 10 times as high for every 1 on the scale, at the same distance.", snd:"A sound is 10 times as strong for every 10 dB.", ph:"It is 10 times as acidic for every 1 down on the pH scale." };
const MAGN = v => `magnitude ${isWh(v) ? v : v.toFixed(1)}`, QNM = nm => ({ "Newcastle, 1989":"the Newcastle earthquake of 1989", "Meckering, 1968":"the Meckering earthquake of 1968" })[nm] || nm;
/* another one on the same scale, for the model */
const SCO = { eq:[{ a:"felt", z:"six" }, { a:"five", z:"six" }], snd:[{ a:"conv", z:"mow" }, { a:"whis", z:"free" }], ph:[{ a:"wat", z:"cof" }, { a:"tom", z:"lem" }] };
function geSc(level){
  const c = level === "sweet" ? pick(["eq", "ph"]) : level === "spicy" ? "eq" : pick(["snd", "snd", "ph", "eq"]), [a, z] = pick(SCP[c][level] || SCP[c].mild), [an, av] = AT.TH[a], [zn, zv] = AT.TH[z], per = AT.SC[c].per, d = r6(Math.abs(zv - av) / per), t = Math.pow(10, d), wh = isWh(d);
  const q = c === "eq" ? `${cap(QNM(an))} was ${MAGN(av)}, and ${QNM(zn)} was ${MAGN(zv)}. How many times as high were the waves in the stronger one${wh ? "" : ", to one decimal place"}?`.replace(/ was /g, level === "spicy" && !/a minor/.test(an) ? " was " : " is ").replace("were the waves", level === "spicy" ? "were the waves" : "are the waves") : c === "snd" ? `${cap(an)} is ${av} dB, and ${zn} is ${zv} dB. How many times as strong is the louder sound?` : `${cap(an)} has a pH of ${av}, and ${zn} has a pH of ${zv}. How many times as acidic is ${zn}?`;
  return NUMQ(Object.assign(level === "spicy" ? {} : ATQ(Object.assign({ tab:5, c }, SCO[c].find(o => o.a !== a || o.z !== z)), { start:"times", stop:"last", only:["times"], view:VGE.ot }), { cat:"ge-sc", key:"sc" + c + a, calc:!wh, q:`${WHTQ[c]}<br>${q}`, why:() => `The readings are ${vs(r6(Math.abs(zv - av)))} apart, and that is ${wh ? stpW(d) : `${vs(d)} steps`} of × 10: ${EQ0(`10${sup(vs(d))} ${wh ? "=" : "≈"} ${wh ? vs(t) : t.toFixed(1)}`)}.` }), [F(wh ? t : rd(t, 1), Object.assign({ slips:slQ(t, [[Math.abs(zv - av), "That is the difference in the readings. Each step is × 10."], [10 * d, "Each step is × 10, and the steps multiply."], [r6(zv / av), "Dividing the readings doesn’t work on this scale. Find how many steps apart they are."], [r6(av / zv), "Dividing the readings doesn’t work on this scale. Find how many steps apart they are."], [per > 1 ? Math.pow(10, d * per) : null, "10 dB is one step of × 10, not ten steps."], [d, "That is how many steps. Each one is × 10."]]) }, wh ? {} : { dp:1 }))], "@0@ times");
}
/* work back: how many times as much → the reading */
const SCBQ = { medium:[["snd", 60, 100], ["snd", 40, 1000], ["ph", 6, 100], ["eq", 4, 1000], ["snd", 50, 10], ["ph", 7, 1e4], ["eq", 5, 10]], spicy:[["eq", 4, 500], ["snd", 60, 200], ["snd", 70, 2], ["eq", 5, 50], ["snd", 80, 5], ["ph", 5, 30]] };
function geScb(level){
  const [c, v, t] = pick(SCBQ[level] || SCBQ.medium), per = AT.SC[c].per, dir = AT.SC[c].dir, lg = Math.log10(t), wh = isWh(lg), a = v + dir * lg * per, dp = c === "snd" ? 0 : 1, an = wh ? r6(a) : rd(a, dp), u = c === "snd" ? "dB" : "";
  const q = c === "eq" ? `An earthquake is magnitude ${v}. Another one makes waves ${vs(t)} times as high at the same distance. What is its magnitude${wh ? "" : ", to one decimal place"}?` : c === "snd" ? `A sound is ${v} dB. Another one is ${vs(t)} times as strong. How many decibels is it${wh ? "" : ", to the nearest whole number"}?` : `A drink has a pH of ${v}. Another one is ${vs(t)} times as acidic. What is its pH${wh ? "" : ", to one decimal place"}?`;
  return NUMQ(Object.assign(level === "spicy" ? {} : ATQ(Object.assign({ tab:5, c }, SCO[c][0]), { start:"times", stop:"last", only:["times"], view:VGE.ot }), { cat:"ge-scb", key:"sb" + c + t, calc:!wh, q:`${WHTQ[c]}<br>${q}`, why:() => `${wh ? `${vs(t)} is ${stpW(Math.round(lg))} of × 10` : `${apx(lg0(10, t), lg.toFixed(2))} steps of × 10`}${per > 1 ? `, and each step is ${per} dB` : ""}. ${EQ0(`${v} ${dir > 0 ? "+" : MINUS} ${wh ? vs(r6(lg * per)) : (lg * per).toFixed(per > 1 ? 1 : 2)} ${wh ? "=" : "≈"} ${fxN(rd(a, wh ? 0 : dp), wh ? 0 : dp)}`)}${u ? " dB" : ""}.${dir < 0 ? " More acidic is a lower pH." : ""}` }), [F(an, Object.assign({ unit:u || undefined, slips:slQ(an, [[v + t, "The scale counts steps of × 10. It doesn’t add how many times."], [v * t, "The scale counts steps of × 10. It doesn’t multiply the readings."], [v - dir * lg * per, dir < 0 ? "More acidic is a lower pH." : "It is more, so the reading goes up."], [per > 1 ? v + lg : null, "One step of × 10 is 10 dB."], [v + Math.round(t / 10) * per, `${vs(t)} isn’t ${vs(t / 10)} steps: each step multiplies by 10.`]]) }, wh ? {} : { dp })) ], "@0@");
}
/* ---------- why? ---------- */
const WHYQ = {
  sweet:[() => { const b = pick([2, 3, 5]); return { q:`Why does the graph of ${yLog(b)} go through ${PTQ(1, 0)}?`, L:[[`${pwS(b, 0, 1)}`], [`${pwS(b, 1, b)}`, `That gives the point ${PTQ(b, 1)}.`], [EQ0(`${b} × 0 = 0`), "A logarithm is about powers."]], w:`${pwS(b, 0, 1)}, so ${lgS(b, 1, 0)}. It is the same for every base.` }; },
    () => { const b = pick([2, 3]); return { q:`Why is there no graph of ${yLog(b)} to the left of the ${Y_}-axis?`, L:[[`No power of ${b} is 0 or negative`], ["A logarithm can’t be negative", `It can: ${lgS(b, `1/${b}`, -1)}.`], [`${X_} has to be more than ${b}`, `It only has to be more than 0: ${lgS(b, 1, 0)}.`]], w:`${EQ0(`${b}${sup(Y_)}`)} is always more than 0, so ${X_} is always more than 0.` }; }],
  mild:[() => ({ q:`Why are the graphs of ${yPow(2)} and ${yLog(2)} mirror images in the line ${EQ0(`${Y_} = ${X_}`)}?`, L:[[`The ${X_} and the ${Y_} of every point change places`], [`The ${Y_} of every point changes sign`, `That would be a mirror image in the ${X_}-axis.`], ["Both of them go through the same point", "They never meet."]], w:`${PTQ(3, 8)} on one is ${PTQ(8, 3)} on the other, because ${pwS(2, 3, 8)} and ${lgS(2, 8, 3)}.` })],
  medium:[() => ({ q:`${yLog(2)} and ${yLog(4)} both go through ${PTQ(1, 0)}. Which is higher at ${EQ0(`${X_} = 16`)}, and why?`, L:[[`${yLog(2)}, because it takes more steps of × 2 to get to 16`], [`${yLog(4)}, because 4 is bigger than 2`, `Bigger steps mean fewer of them: ${lgS(4, 16, 2)} and ${lgS(2, 16, 4)}.`], ["They are the same height, because 4 is a power of 2", `${lgS(2, 16, 4)}, but ${lgS(4, 16, 2)}.`]], w:`${lgS(2, 16, 4)} and ${lgS(4, 16, 2)}.` })]
};
function geWhy(level){ const L = WHYQ[level] || WHYQ.medium, i = rnd(0, L.length - 1), z = L[i](); return MC({ cat:"ge-why", key:"wy" + i, q:z.q, ...optsD(z.L), why:() => z.w }); }
/* ---------- spot the mistake ---------- */
const MIS_GE = {
  swap:() => { const [b, e, n] = pick([[2, 3, 8], [3, 2, 9], [2, 4, 16]]); return { q:`${PTQ(e, n)} is on the graph of ${yLog(b)}`, L:[[`That point is on ${yPow(b)}. For the logarithm the numbers change places`], [`${pwS(b, e, n)} isn’t true`, "It is true. But which number is the power?"], [`The point should be ${PTQ(n, n)}`, `${EQ0(lgr(b, n))} isn’t ${n}.`]], w:`${lgS(b, n, e)}, so the point is ${PTQ(n, e)}.` }; },
  pow:() => { const [b, n] = pick([[2, 32], [3, 27], [5, 125]]), e = eOf(b, n).n; return { q:`${EQ0(`${b}${sup(X_)} = ${n}`)}, so ${EQ0(`${X_} = ${n} ÷ ${b} = ${nH(QF(n, b))}`)}`, L:[["Dividing undoes multiplying, not a power"], ["It should be ".concat(EQ0(`${X_} = ${n} ${MINUS} ${b}`)), `Which power of ${b} is ${n}?`], [`${EQ0(`${n} ÷ ${b}`)} is worked out wrongly`, "The division is right, but it isn’t the way to undo a power."]], w:`${EQ0(`${X_} = ${lg0(b, n)} = ${e}`)}.` }; },
  scl:() => ({ q:"Magnitude 6 is twice as strong as magnitude 3, so the waves are twice as high", L:[["Each 1 on the scale is × 10, so three steps are × 1000"], ["It should be three times as high, because 6 − 3 is 3", "The steps multiply. They don’t add."], ["It should be 30 times as high", "Three steps of × 10 is 10 × 10 × 10."]], w:`${EQ0(`10${sup(3)} = 1000`)} times as high, at the same distance.` }),
  six:() => { const [k, b, n] = pick([[3, 2, 24], [2, 5, 50], [4, 3, 36]]); return { q:`${EQ0(`${k} × ${b}${sup(X_)} = ${n}`)}, so ${EQ0(`${k * b}${sup(X_)} = ${n}`)}`, L:[[`Only the ${b} has the power, so the ${k} can’t join it`], [`It should be ${EQ0(`${k}${sup(X_)} × ${b}${sup(X_)} = ${n}`)}`, `The ${k} has no power.`], [`It should be ${EQ0(`${b}${sup(`${k}${X_}`)} = ${n}`)}`, `${EQ0(`${b}${sup(`${k}${X_}`)}`)} is ${EQ0(`(${b}${sup(X_)})${sup(k)}`)}.`]], w:`Divide by ${k} first: ${EQ0(`${b}${sup(X_)} = ${n / k}`)}, so ${EQ0(`${X_} = ${eOf(b, n / k).n}`)}.` }; },
  sum:() => ({ q:`${EQ0(`${lgr(2, X_)} + ${lg0(2, 3)} = ${lg0(2, 12)}`)}, so ${EQ0(`${X_} + 3 = 12`)}`, L:[["Adding logarithms multiplies the numbers inside"], ["You can’t compare the two sides", `You can, once each side is one logarithm with the same base.`], [`It should be ${EQ0(`${X_} = 12 + 3`)}`, `The left side is ${EQ0(lgr(2, `3${X_}`))}.`]], w:`${EQ0(`3${X_} = 12`)}, so ${EQ0(`${X_} = 4`)}.` }),
  neg:() => ({ q:`${EQ0(`2\u202f${lgr(3, X_)} = ${lg0(3, 16)}`)}, so ${EQ0(`${X_} = 4`)} or ${EQ0(`${X_} = ${vs(-4)}`)}`, L:[[`${EQ0(lgr(3, `(${vs(-4)})`))} has no value, so ${X_} can only be 4`], [`${EQ0(X_ + sup(2))} should be 32`, `${EQ0(`2\u202f${lgr(3, X_)} = ${lgr(3, X_ + sup(2))}`)}, and that is ${EQ0(lg0(3, 16))}.`], [`${X_} should be 8`, `The 2 goes inside as a power, so ${EQ0(`${X_}${sup(2)} = 16`)}.`]], w:`${EQ0(`${X_}${sup(2)} = 16`)}, and only 4 has a logarithm.` }),
  low:() => ({ q:`Every graph of ${EQ0(`${Y_} = <span class="lg">log</span><sub>${LV("a")}</sub>\u202f${X_}`)} is increasing`, L:[[`With a base between 0 and 1 it is decreasing`], ["Every one of them is decreasing", `${yLog(2)} increases.`], ["Some of them are straight lines", "Not one of them is a straight line."]], w:`For example, ${yLog("1/2")} goes through ${PTQ(2, -1)} and ${PTQ(4, -2)}.` }),
  db:() => ({ q:"One lawn mower is 90 dB, so two of them together are 180 dB", L:[["Two of them make the sound twice as strong, and that is only about 3 dB more"], ["Two of them are still 90 dB", "The sound is stronger, so the reading goes up a little."], ["Two of them are 100 dB", "10 dB more is 10 times as strong, and that would be ten mowers."]], w:`${apx(`10\u202f${lg0(10, 2)}`, "3")}, so it is about 93 dB.` })
};
const MISL_GE = { sweet:["swap", "pow", "scl"], mild:["swap", "sum", "scl", "pow"], medium:["six", "neg", "low", "sum"], spicy:["db", "six", "neg", "low"] };
const geMis = misQ("ge-mis", MIS_GE, MISL_GE);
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
        cardEl.querySelectorAll(".ptAns, .mrow, .keyAns, .mcP, .stp, .rBank, .solL, .tblP, .valT, .fQ, .fGrid, .sen").forEach(el => {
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
     THE PAPER, LOGARITHMS (tools/logarithms-quiz/ws/lcom.js): what
     Logarithms: Meaning, Graphs and Scales and Logarithms: Laws and
     Equations share on paper: rulers with boxes to fill in, sentences with
     boxes, and questions made from wide ranges of numbers, so that a long
     section never runs out. The card, the scaffolds and the answer key are
     the linear family's (tools/linear-quiz/ws/common.js) with the functions
     family's tables (tools/functions-quiz/ws/fcom.js).
     ===================================================================== */
  const mH_ = h => `<span class="nw">${h}</span>`, GRN = "#15803d", INKP = "#334155";
  const wLab = t => /[a-z]{3}/i.test(stripT(t).replace(/log/g, "")) ? W_(t) : t, ML = (l0, v, key, tail, lab) => (lab = wLab(l0), key) ? row(lab, `<b class="gK${/[a-z]{3}/i.test(stripT(v).replace(/log/g, "")) ? " wdK" : ""}">${v}</b>`) : `<div class="stp ind">${lab}<span class="ln"></span>${tail || ""}</div>`;
  /* a box in a sentence, or what goes in it */
  const BXK = (v, key, cls) => key ? gK(nH(v)) : `<span class="bx${cls ? " " + cls : ""}"></span>`, SBX = (v, key) => `<sup class="sbx">${key ? gK(nH(v)) : '<span class="bx sm"></span>'}</sup>`, UBX = (v, key) => `<sub class="ubx">${key ? gK(nH(v)) : '<span class="bx sm"></span>'}</sub>`;
  /* the bits of a sentence that stay together */
  const SEN = (...L) => `<div class="stp ind sen">${L.map(h => `<span class="nwf nw eqn">${h}</span>`).join("")}</div>`;
  /* ---------- a ruler to fill in ----------
     b the base · lo, hi in steps · num(v), cnt(v): "p" printed, "b" a box, "" nothing · W, hop, hopT, pins [{ v, t, up }] · mk: the key marks this place { v, t } */
  function RULP(o, key){
    const B = zq(o.b), dec = dcB(o.b), W = o.W || 400, pad = Math.max(o.pad == null ? 24 : o.pad, W > 500 ? 52 : 30), f = o.fs || 15, X = v => pad + (v - o.lo) / (o.hi - o.lo) * (W - 2 * pad), sx = X(1) - X(0), hh = o.hop ? Math.min(26, sx * .4) + 16 : 0, ph = (o.pins || []).length || o.mk ? 27 : 0, y0 = 5 + Math.max(hh, ph), h = 40, num = o.num || (() => "p"), cnt = o.cnt || (() => ""), any = [...Array(Math.round(o.hi - o.lo) + 1)].some((_, i) => cnt(o.lo + i)), H = y0 + h + (any ? 27 : 4); let ov = num(o.lo) === "b" || num(o.hi) === "b" ? Math.min(sx - 6, W > 500 ? 84 : 46) / 2 + 5 : 15, g = `<rect x="${f1q(X(o.lo) - ov)}" y="${y0}" width="${f1q(X(o.hi) - X(o.lo) + 2 * ov)}" height="${h}" rx="5" fill="#fff" stroke="#94a3b8" stroke-width="1.3"/><path d="M${f1q(X(o.lo) - ov + 3)} ${y0}H${f1q(X(o.hi) + ov - 3)}" stroke="${INKP}" stroke-width="2.2"/>`, last = -1e9;
    for(let i = o.lo; i <= o.hi; i++){ const x = X(i), m = num(i), c = cnt(i), v = powQ(B, i), T = plainT(nH(v, dec)), w = T.length * f * .56, bw = Math.min(sx - 6, W > 500 ? 84 : 46); g += `<path d="M${f1q(x)} ${y0}v9" stroke="${INKP}" stroke-width="2"/>`;
      if(m === "b"){ g += `<rect x="${f1q(x - bw / 2)}" y="${y0 + 13}" width="${f1q(bw)}" height="22" rx="3" fill="#fff" stroke="#64748b" stroke-width="1.2"/>`; if(key) g += v.d > 1 && !dec ? nSV(v, x, y0 + 27, 11.5, GRN, dec) : nSV(v, x, y0 + 30, Math.min(f, (bw - 4) / (T.length * .56)), GRN, dec); } else if(m === "p" && x - w / 2 > last + 2){ last = x + w / 2; g += nSV(v, x, y0 + 29.5, f, "#111827", dec); }
      if(c) g += c === "b" ? `<rect x="${f1q(x - 11)}" y="${y0 + h + 4}" width="22" height="19" rx="3" fill="#fff" stroke="#64748b" stroke-width="1.2"/>` + (key ? `<text x="${f1q(x)}" y="${y0 + h + 19}" font-size="${f}" text-anchor="middle" fill="${GRN}">${vs(i)}</text>` : "") : `<text x="${f1q(x)}" y="${y0 + h + 19}" font-size="${f}" text-anchor="middle" fill="#475569">${vs(i)}</text>`; }
    if(o.hop){ const d = Math.sign(o.hop); for(let i = 0; i < Math.abs(o.hop); i++){ const a = X(d * i), z = X(d * (i + 1)), y = y0 - 2; g += `<path d="M${f1q(a)} ${y}Q${f1q((a + z) / 2)} ${f1q(y - 2 * (hh - 16))} ${f1q(z)} ${y}" fill="none" stroke="${key && !o.hopP ? GRN : INKP}" stroke-width="1.7"/><path d="M${f1q(z)} ${y}l${-d * 7} -3.500l${d * 2.5} -4z" fill="${key && !o.hopP ? GRN : INKP}"/>${o.hopT ? `<text x="${f1q((a + z) / 2)}" y="${f1q(y - (hh - 16) - 4)}" font-size="${f * .84}" text-anchor="middle" fill="${INKP}">${o.hopT}</text>` : ""}`; } }
    const pin = (v, t, c, up) => { const x = X(v), w = plainT(t).length * f * .54 + 10, bx = clamp(x, w / 2 + 1, W - w / 2 - 1), y = y0 - 25 - (up || 0); g += `<path d="M${f1q(x)} ${y0 - 1}V${f1q(y + 17)}" stroke="${c}" stroke-width="1.6"/><path d="M${f1q(x)} ${y0 - 1}l-4 -7h8z" fill="${c}"/><rect x="${f1q(bx - w / 2)}" y="${f1q(y)}" width="${f1q(w)}" height="18" rx="4" fill="#fff" stroke="${c}" stroke-width="1.2"/><text x="${f1q(bx)}" y="${f1q(y + 13.5)}" font-size="${f * .87}" text-anchor="middle" fill="${c}">${t}</text>`; };
    (o.pins || []).forEach(p => pin(p.v, p.t, INKP, p.up)); if(key && o.mk) [].concat(o.mk).forEach(p => pin(p.v, p.t, GRN, p.up));
    return mmW(`<svg class="pcPic rulW" viewBox="0 0 ${W} ${f1q(H)}" role="img" aria-label="A ruler where every step multiplies">${g}</svg>`, .2 * DK(), o.maxW || (W > 500 ? 166 : 178));
  }
  /* one that isn't on the paper yet. When there are no more, the section stops there */
  const OUTQ = { out:true }, uq = (used, f, key) => { for(let t = 0; t < 700; t++){ const z = f(); if(!z) continue; const k = key(z); if(used.has(k)) continue; used.add(k); return z; } throw OUTQ; };
  const SAFE = f => (...a) => { try{ return f(...a); } catch(e){ if(e === OUTQ) return null; throw e; } };
  /* three for one card, each of a different kind if there is one */
  const three = (used, pre, gen, kind) => { const S = new Set(); return [0, 1, 2].map(() => { let n = 0; const z = uq(used, () => { const y = gen(); return y && (!S.has(kind(y)) || n++ > 200) ? y : null; }, y => pre + y.k); S.add(kind(z)); return z; }); };
  /* ---------- numbers for a question ---------- */
  const EMX = { 2:8, 3:6, 4:5, 5:4, 6:4, 7:3, 8:3, 9:3, 10:6 };
  /* a power that comes out exactly: { b, e, n } */
  function genP(li, o){
    o = o || {}; if(li === 0){ const b = pick([2, 2, 3, 3, 4, 5, 6, 7, 10, 10]), e = rnd(2, Math.min(EMX[b], b === 2 ? 7 : 5)); return { b, e, n:powQ(zq(b), e) }; }
    if(li === 1){ const b = pick([2, 2, 3, 4, 5, 6, 7, 10, 10]), e = Math.random() < .25 ? pick([0, 1]) : -rnd(1, Math.min(EMX[b], b === 2 ? 6 : b === 10 ? 5 : 3)); return { b, e, n:powQ(zq(b), e) }; }
    const neg = li === 3 && Math.random() < .6; if(li === 3 && !o.part && Math.random() < .5){ const d = pick([2, 2, 3, 4, 5]), e = pick([-1, 1]) * rnd(1, d === 2 ? 5 : d === 3 ? 3 : 2); return { b:`1/${d}`, e, n:powQ(QF(1, d), e) }; }
    for(;;){ const r = pick([2, 2, 2, 3, 3, 5, 6, 7, 10]), B = pick(r > 3 ? [2] : r === 3 ? [2, 3] : [2, 3, 4]), N = pick([1, 2, 3, 4, 5]) * (neg ? -1 : 1), b = Math.pow(r, B); if(N % B === 0 || Math.pow(r, Math.abs(N)) > 1000 || b > 125) continue; return { b, e:QF(N, B), n:powQ(zq(r), N), r, B, N }; }
  }
  const kP = z => `${nH(z.b)}|${nH(z.e)}`, eT = z => typeof z.e === "number" ? z.e : z.e.d === 1 ? z.e.n : z.e, eV = z => typeof z.e === "number" ? z.e : qv(z.e), pwZ = z => EQ0(pw0(z.b, eT(z))), lgZ = z => EQ0(lg0(z.b, z.n)), pwF = z => pwS(z.b, eT(z), z.n), lgF = z => lgS(z.b, z.n, eT(z));
  const nD = (v, b) => nH(v, dcB(b)), qT = q => q.d > 1 ? `${q.n}/${q.d}` : q.n;
  const exS = (fig, head, rows) => `<div class="exStrip">${fig}<div class="exBody"><div class="exHead">Worked example: <span style="text-transform:none;letter-spacing:0">${head}</span></div>${rows.map(([a, m, w]) => `<div class="exLine"><span class="k wk">${a}</span><span class="nw">${m}</span><span class="w">&ensp;${w || ""}</span></div>`).join("")}</div></div>`;
  /* =====================================================================
     LOGARITHMS: LAWS AND EQUATIONS — the paper's sections (tools/
     logarithms-quiz/ws/lle.js). Slide the rulers (A); one logarithm, a
     power, no calculator (B, C, D); pull apart, p and q, always true, true
     or not (E, F, G, H); solve, a law first, logarithms of both sides,
     growth and decay (I, J, K, L); a mistake (M); a paper slide rule to
     cut out (N); fluency (O).
     ===================================================================== */
  /* ---------- A: slide the rulers ---------- */
  function SLIDEP(b, s, up, lo, key, o){
    const f = 14, h = 34, L0_ = Math.min(lo[0], s + up[0]), H0 = Math.max(lo[1], s + up[1]), W = 400, pad = 24, X = v => pad + (v - L0_) / (H0 - L0_) * (W - 2 * pad), Y = 6 + h, dec = dcB(b); let g = "";
    [[up, s, -1, o.blU, o.rgU], [lo, 0, 1, o.blL, o.rgL]].forEach(([R, d0, d, bl, rg]) => { g += `<rect x="${f1q(X(R[0] + d0) - 14)}" y="${d > 0 ? Y : Y - h}" width="${f1q(X(R[1]) - X(R[0]) + 28)}" height="${h}" rx="4" fill="#fff" stroke="#94a3b8" stroke-width="1.2"/>`; for(let i = R[0]; i <= R[1]; i++){ const x = X(i + d0), T = plainT(nH(powQ(zq(b), i), dec)), y = d > 0 ? Y + h * .78 : Y - h * .3, w = Math.max(24, T.length * f * .58 + 8), bw = Math.min(X(1) - X(0) - 4, Math.max(w, 34)); g += `<path d="M${f1q(x)} ${Y}v${d * 9}" stroke="${INKP}" stroke-width="1.8"/>`; const B = bl(i), G2 = rg(i); if(B || G2) g += `<rect x="${f1q(x - bw / 2)}" y="${f1q(y - 14.5)}" width="${f1q(bw)}" height="19" rx="${B ? 3 : 9}" fill="#fff" stroke="${B ? "#64748b" : "#111827"}" stroke-width="${B ? 1.1 : 1.5}"/>`; if(!B || key) g += nSV(powQ(zq(b), i), x, y, Math.min(f, (bw - 3) / (T.length * .56)), B ? GRN : "#111827", dec); } });
    g += `<path d="M${f1q(X(L0_) - 12)} ${Y}H${f1q(X(H0) + 12)}" stroke="${INKP}" stroke-width="2.2"/>`; return mmW(`<svg class="pcPic rulW" viewBox="0 0 ${W} ${Y + h + 4}" role="img" aria-label="Two rulers. The top one has been slid along.">${g}</svg>`, .2 * DK());
  }
  function wSl(level, i, o, used){
    const li = LVI[level], z = uq(used, () => { const b = pick([2, 2, 3, 4, 5, 10]), dv = li === 0 ? false : Math.random() < .5, mx = b === 2 ? 5 : b === 3 ? 4 : 3, p = rnd(li >= 2 && !dv ? -3 : dv ? 2 : 1, dv ? mx + 1 : mx), q = rnd(1, dv ? Math.max(1, p - (li >= 3 ? -2 : 0)) : mx - 1); if(p === 0 || dv && li < 3 && q > p || p < 0 && b > 3) return null; const t = dv ? p - q : p + q; return Math.abs(t) > 6 || Math.pow(b, Math.max(p, q, t)) > 1e4 || t === 0 && (li < 3 || Math.random() < .7) ? null : { b, p, q, dv, t }; }, y => "A" + y.b + y.p + "|" + y.q + y.dv), { b, p, q, dv, t } = z, m = powQ(zq(b), p), n = powQ(zq(b), q), r = powQ(zq(b), t), N = v => nH(v, dcB(b)), s = dv ? t : p, lo = [Math.min(0, p, t), Math.max(p, t, 1)];
    return drawnQ("sl" + b + p + q + dv, { cc:"wsSl", ask:dv ? `Every step is × ${b}. The ${N(n)} on the top ruler is above ${N(m)}. What is below its 1?` : `Every step is × ${b}. The 1 on the top ruler is above ${N(m)}. What is below its ${N(n)}?`, steps:(L, key) => (L <= 2 ? SLIDEP(b, s, [0, Math.max(q, 1)], lo, key, { blU:v => L >= 1 && v !== 0 && v !== q, blL:v => v === t || L >= 1 && v !== 0 && v !== p, rgU:v => v === 0 || v === q, rgL:v => v === p }) : "") + SEN(`${vs(p)} ${dv ? MINUS : "+"} ${vs(q)} = ${key ? gK(vs(t)) : '<span class="bx"></span>'} ${W_("steps")}`) + SEN(`${lg0(b, m)} ${dv ? MINUS : "+"} ${lg0(b, n)} = ${lgp(b)}${key ? gK(N(r)) : '<span class="bx"></span>'}`), why:`The steps ${dv ? "are taken away, so the numbers divide" : "add, so the numbers multiply"}: ${EQ0(`${N(m)} ${dv ? "÷" : "×"} ${N(n)} = ${N(r)}`)}.` });
  }
  /* ---------- B: one logarithm ---------- */
  const BS = [2, 3, 5, 7, 10];
  function genOne(li){
    const b = pick(BS), m = rnd(2, 12), n = rnd(2, 12), k = rnd(2, 9), dv = Math.random() < .5;
    if([m, n].some(v => exLog(zq(b), zq(v))) || li === 0 && exLog(zq(b), zq(m * n))) return null;
    if(li === 0) return dv ? { h:sumLg(b, [[1, m * n], [-1, n]]), a:lg0(b, m), k:`${b}q${m * n},${n}` } : { h:sumLg(b, [[1, m], [1, n]]), a:lg0(b, m * n), k:`${b}p${m},${n}` };
    if(li === 1){ if(Math.random() < .5){ if(m * n % k || k === m || k === n || exLog(zq(b), zq(k))) return null; return { h:sumLg(b, [[1, m], [1, n], [-1, k]]), a:lg0(b, m * n / k), k:`${b}t${m},${n},${k}` }; } const p = pick([2, 2, 3]), M = rnd(2, p === 2 ? 7 : 4), v = Math.pow(M, p); if(exLog(zq(b), zq(M))) return null; return dv ? (v % n || n === M ? null : { h:sumLg(b, [[p, M], [-1, n]]), a:lg0(b, v / n), k:`${b}c${p}${M},${n}` }) : { h:sumLg(b, [[p, M], [1, n]]), a:lg0(b, v * n), k:`${b}d${p}${M},${n}` }; }
    const p = pick([2, 3, 4]), c = pick([2, 3, 4, 5, 6, 7]), x = X_, y = Y_, xp = q => q === 1 ? X_ : X_ + sup(q), yp = q => q === 1 ? Y_ : Y_ + sup(q);
    if(li === 2) return pick([() => ({ h:`${p}\u202f${lgr(b, x)} + ${lgr(b, y)}`, a:lgr(b, `(${xp(p)}${y})`), k:`${b}e${p}` }), () => ({ h:`${lgr(b, x)} ${MINUS} ${p}\u202f${lgr(b, y)}`, a:lgr(b, FR(x, yp(p))), k:`${b}f${p}` }), () => ({ h:`${p}\u202f${lgr(b, x)} + ${lg0(b, c)}`, a:lgr(b, `(${c}${xp(p)})`), k:`${b}g${p}${c}` }), () => ({ h:`${p}\u202f${lgr(b, x)} ${MINUS} ${lg0(b, c)}`, a:lgr(b, FR(xp(p), c)), k:`${b}h${p}${c}` })])();
    const e = b === 10 ? 2 : b === 2 ? pick([3, 4, 5]) : 2, B = Math.pow(b, e); return pick([() => ({ h:`${lgr(b, x)} + ${e}`, a:lgr(b, `${B}${x}`), k:`${b}i${e}` }), () => ({ h:`${p}\u202f${lgr(b, x)} ${MINUS} 1`, a:lgr(b, FR(xp(p), b)), k:`${b}j${p}` }), () => ({ h:`${FR(1, 2)}\u202f${lgr(b, x)} + ${e}`, a:lgr(b, `(${B}${RAD(x)})`), k:`${b}k${e}` }), () => ({ h:`${p}\u202f${lgr("a", x)} ${MINUS} ${lgr("a", y)} + 1`, a:lgr("a", FR(`${LV("a")}${xp(p)}`, y)), k:`l${p}` }), () => ({ h:`${e} ${MINUS} ${p}\u202f${lgr(b, x)}`, a:lgr(b, FR(B, xp(p))), k:`${b}m${e}${p}` })])();
  }
  function wOneL(level, i, o, used){
    const li = LVI[level], R = three(used, "B" + li, () => genOne(li), y => li < 2 ? y.k.slice(0, 12) : y.k.replace(/^\d+/, "")[0]); return drawnQ("on" + li + R.map(z => z.k).join(), { cc:"wsPts", ask:"Make each one a single logarithm.", steps:(L, key) => PARTS(R.map(z => [`${EQ0(z.h)} ${EQ0("=")}`, EQ0(z.a), "w"]), key, true), why:li === 0 ? "Adding multiplies the numbers. Taking away divides them." : li === 3 ? "Write a whole number as a logarithm with the same base first." : "A number in front goes inside as a power." });
  }
  /* ---------- C: the power comes to the front ---------- */
  function genPf(li){
    const b = pick(BS), m = pick([2, 3, 5, 6, 7, 11, 13].filter(v => v !== b)), k = rnd(2, 9); if(li === 0) return Math.random() < .5 ? { h:`${lgr(b, m + sup(k))} = @ ${lg0(b, m)}`, a:vs(k), k:`${b}a${m}${k}` } : m < 8 && k < 4 ? { h:`${k}\u202f${lg0(b, m)} = ${lgp(b)}@`, a:vs(Math.pow(m, k)), k:`${b}b${m}${k}` } : null;
    if(li === 1){ if(m > 7 || k > 4) return null; return Math.random() < .5 ? { h:`${lg0(b, Math.pow(m, k))} = @ ${lg0(b, m)}`, a:vs(k), k:`${b}c${m}${k}` } : { h:`${lgr(b, FR(1, Math.pow(m, k)))} = @ ${lg0(b, m)}`, a:vs(-k), k:`${b}d${m}${k}` }; }
    const q = pick([2, 3]); return pick([() => ({ h:`${lgr(b, RAD(m))} = @ ${lg0(b, m)}`, a:nH("1/2"), k:`${b}e${m}` }), () => ({ h:`${lgr(b, FR(1, X_ + sup(k)))} = @ ${lgr(b, X_)}`, a:vs(-k), k:`${b}f${k}` }), () => ({ h:`${lgr(b, `${RAD(X_ + sup(2 * q + 1))}`)} = @ ${lgr(b, X_)}`, a:nH(`${2 * q + 1}/2`), k:`${b}g${q}` }), () => ({ h:`${lgr(b, b + sup(k))} = @`, a:vs(k), k:`${b}h${k}` }), () => ({ h:`${lgr(b, FR(1, RAD(m)))} = @ ${lg0(b, m)}`, a:nH("-1/2"), k:`${b}i${m}` })])();
  }
  const BXA = (h, a, key) => h.replace("@", key ? gK(a) : '<span class="bx"></span>');
  function wPwf(level, i, o, used){
    const li = LVI[level], R = three(used, "C" + li, () => genPf(li), y => li < 2 ? y.k : y.k.replace(/^\d+/, "")[0]); return drawnQ("pf" + li + R.map(z => z.k).join(), { cc:"wsPts", ask:"What goes in each box?", steps:(L, key) => R.map((z, k) => SEN(`<span class="dL">${"abc"[k]}</span>&ensp;${BXA(z.h, z.a, key)}`)).join(""), why:li === 0 ? "A power inside comes to the front. A number in front goes inside as a power." : li === 1 ? "Write the number as a power first. One over a power is a negative power." : "A root is a power of a half. One over a power is a negative power." });
  }
  /* ---------- D: work it out ---------- */
  const VALB = [[], [], [], []]; (() => {
    const B = [2, 3, 4, 5, 6, 8, 9, 10, 12, 14, 15, 20], pure = (b, n) => !!exLog(zq(b), zq(n)), add = (l, b, T) => { const P = prodT(T), e = exLog(zq(b), P); if(!e || T.some(z => pure(b, z[1]) && T.length < 3)) return; if(l <= 1 ? e.d > 1 || e.n < 1 : e.d > 6 || e.n === 0) return; if(l === 2 && e.d === 1 && e.n > 0) return; VALB[l].push([b, T, e]); };
    B.forEach(b => { for(let m = 2; m <= 60; m++) for(let n = m + 1; n <= 250; n++) if([b, b * b, b * b * b].includes(m * n)) add(0, b, [[1, m], [1, n]]); for(let n = 2; n <= 12; n++) [b, b * b, b * b * b].forEach(q => { if(q * n <= 500) add(0, b, [[1, q * n], [-1, n]]); });
      for(let m = 2; m <= 12; m++) for(let n = 2; n <= 90; n++) if(m !== n){ const s = m * m; if([b, b * b, b * b * b].includes(s * n)) add(1, b, [[2, m], [1, n]]); if(s % n === 0 && [b, b * b].includes(s / n)) add(1, b, [[2, m], [-1, n]]); }
      for(let m = 2; m <= 30; m++) for(let n = 2; n <= 250; n++) if(m !== n){ add(2, b, [[1, m], [-1, n]]); if(n > m) add(2, b, [[1, m], [1, n]]); }
      for(let r = 2; r <= 12; r++) for(let n = 2; n <= 90; n++) if(r !== n && r * r !== n){ add(3, b, [[.5, r * r], [1, n]]); add(3, b, [[.5, r * r], [-1, n]]); add(3, b, [[2, r], [-1, n]]); } });
  })();
  function wValL(level, i, o, used){
    const li = LVI[level], z = uq(used, () => { const B = pick([2, 3, 5, 6, 10, 10, 12, 4, 8, 9, 20, 15]), L = VALB[li].filter(v => v[0] === B); return L.length ? pick(L) : null; }, y => "D" + y[0] + y[1].join("|")), [b, T, e] = z, P = prodT(T);
    return drawnQ("va" + b + T.join("|"), { cc:"wsVal", ask:`Work it out without a calculator: ${EQ0(sumLg(b, T))}`, steps:(L, key) => (L <= 1 || key ? ML(EQ0("="), key ? `${lgr(b, prodW(T).includes(" ") ? `(${prodW(T)})` : prodW(T))} = ${lg0(b, P)}` : "", key) : wls(1)) + ML(EQ0("="), nH(qT(e)), key), why:`${pwS(b, qT(e), P)}. Not one of these is easy alone, but together they are.`.replace("Not one of these is easy alone, but together they are.", T.length === 2 ? "Neither is a whole number alone." : "") });
  }
  /* ---------- E: pull it apart ---------- */
  function genAp(li){
    const a = li === 3 && Math.random() < .4, b = a ? "a" : pick([2, 3, 5, 10]), k = a ? pick([1, 2, 3]) : b === 2 ? rnd(1, 5) : b === 10 ? rnd(1, 3) : rnd(1, 3), C = a ? (k === 1 ? LV("a") : LV("a") + sup(k)) : String(Math.pow(b, k)), xp = v => v === 1 ? X_ : X_ + sup(v), yp = v => v === 1 ? Y_ : Y_ + sup(v), p = rnd(2, 6), q = rnd(1, 4), lx = lgr(b, X_), ly = lgr(b, Y_), c = (n, h) => n === 1 ? h : `${nH(n)}\u202f${h}`, Z = (h, w, s) => ({ h:lgr(b, h), w, k:`${b}${k}${s}` });
    if(li === 0) return pick([() => Z(`(${C}${X_})`, `${k} + ${lx}`, "a"), () => Z(FR(X_, C), `${lx} ${MINUS} ${k}`, "b"), () => Z(xp(p), c(p, lx), "c" + p), () => Z(`(${X_}${Y_})`, `${lx} + ${ly}`, "d"), () => Z(FR(X_, Y_), `${lx} ${MINUS} ${ly}`, "e")])();
    if(li === 1) return pick([() => Z(`(${C}${xp(p)})`, `${k} + ${c(p, lx)}`, "f" + p), () => Z(FR(xp(p), C), `${c(p, lx)} ${MINUS} ${k}`, "g" + p), () => Z(`(${xp(p)}${Y_})`, `${c(p, lx)} + ${ly}`, "h" + p), () => Z(FR(C, X_), `${k} ${MINUS} ${lx}`, "i")])();
    if(li === 2) return pick([() => Z(FR(C, xp(p)), `${k} ${MINUS} ${c(p, lx)}`, "j" + p), () => Z(`(${xp(p)}${yp(q + 1)})`, `${c(p, lx)} + ${c(q + 1, ly)}`, "k" + p + q), () => Z(FR(xp(p), yp(q + 1)), `${c(p, lx)} ${MINUS} ${c(q + 1, ly)}`, "l" + p + q), () => Z(FR(`${C}${xp(p)}`, Y_), `${k} + ${c(p, lx)} ${MINUS} ${ly}`, "m" + p), () => Z(RAD(X_), `${FR(1, 2)}\u202f${lx}`, "n")])();
    return pick([() => Z(FR(`${C}${xp(p)}`, yp(q + 1)), `${k} + ${c(p, lx)} ${MINUS} ${c(q + 1, ly)}`, "o" + p + q), () => Z(FR(xp(p), `${C}${Y_}`), `${c(p, lx)} ${MINUS} ${k} ${MINUS} ${ly}`, "p" + p), () => Z(`(${xp(p)}${RAD(Y_)})`, `${c(p, lx)} + ${FR(1, 2)}\u202f${ly}`, "q" + p), () => Z(FR(RAD(X_), C), `${FR(1, 2)}\u202f${lx} ${MINUS} ${k}`, "r"), () => Z(RAD(`${C}${X_}`), `${nH(qT(QF(k, 2)))} + ${FR(1, 2)}\u202f${lx}`, "s")])();
  }
  function wAprt(level, i, o, used){
    const li = LVI[level], R = three(used, "E" + li, () => genAp(li), y => y.k.replace(/^(\d+|a)/, "").replace(/^\d/, "")[0]); return drawnQ("ap" + li + R.map(z => z.k).join(), { cc:"wsPts", ask:"Pull each one apart, with no products, fractions or powers left inside.", steps:(L, key) => PARTS(R.map(z => [`${EQ0(z.h)} ${EQ0("=")}`, EQ0(z.w), "w"]), key, true), why:"Multiplied: add. Divided: take away. A power comes to the front of its own logarithm." });
  }
  /* ---------- F: two you know ---------- */
  const pqP = (p, q, k) => { const L = [[p, LV("p")], [q, LV("q")], [k || 0, ""]].filter(z => z[0]).sort((a, b) => (b[0] > 0) - (a[0] > 0)); return L.map(([v, l], i) => { const a = Math.abs(v); return (v < 0 ? i ? ` ${MINUS} ` : MINUS : i ? " + " : "") + (!l ? vs(a) : a === 1 ? l : a === .5 ? `${FR(1, 2)}${l}` : `${nH(String(a))}${l}`); }).join(""); };
  function genPq(li){
    let p, q, k = 0; if(li === 0){ p = rnd(0, 4); q = rnd(0, 3); if(p + q < 2 || Math.pow(2, p) * Math.pow(3, q) > 110) return null; } else if(li === 1){ p = rnd(0, 6); q = rnd(0, 4); if(p + q < 3 || Math.pow(2, p) * Math.pow(3, q) > 330) return null; } else if(li === 2){ p = rnd(-3, 4); q = rnd(-3, 3); if(p * q >= 0 && !(p < 0 || q < 0)) return null; if(!p && !q) return null; } else { if(Math.random() < .35){ p = pick([0, .5]); q = pick([0, .5]); if(!p && !q) return null; } else { p = rnd(-3, 3); q = rnd(-2, 3); k = pick([-2, -1, 1, 2]); if(!p && !q) return null; } }
    const hf = p === .5 || q === .5, A = LV("a"), pw = (b, e) => e === 1 ? b : b + sup(e), top = [], bot = []; let N = 1, D = 1; if(hf) N = (p ? 2 : 1) * (q ? 3 : 1); else { [[2, p], [3, q]].forEach(([b, e]) => { if(e > 0) N *= Math.pow(b, e); if(e < 0) D *= Math.pow(b, -e); }); } if(!hf) [["2", p], ["3", q], [A, k]].forEach(([b, e]) => { if(e > 0) top.push(pw(b, e)); if(e < 0) bot.push(pw(b, -e)); });
    if(N > 400 || D > 400) return null; const ap = e => e ? pw(A, Math.abs(e)) : "", tp = `${N === 1 && k > 0 ? "" : N}${k > 0 ? ap(k) : ""}`, bt = `${D === 1 && k < 0 ? "" : D}${k < 0 ? ap(k) : ""}`, h = hf ? RAD(N) : bt === "1" ? tp : FR(tp, bt), f = hf ? `${N === 6 ? "(2 × 3)" : N}${sup(FR(1, 2))}` : bot.length ? FR(top.join(" × ") || "1", bot.join(" × ")) : top.join(" × "); return { h, f, w:pqP(p, q, k), k:[p, q, k].join() };
  }
  function wPqL(level, i, o, used){
    const li = LVI[level], R = [0, 1, 2, 3].map(() => uq(used, () => genPq(li), y => "F" + y.k)), A = LV("a"); return drawnQ("pq" + R.map(z => z.k).join("|"), { full:true, cc:"wsPq", ask:`${EQ0(`${lgp("a")}2 = ${LV("p")}`)} and ${EQ0(`${lgp("a")}3 = ${LV("q")}`)}. Write each logarithm with ${LV("p")} and ${LV("q")}.`, steps:(L, key) => TQ(["", "The logarithm", li === 3 ? `As 2s, 3s and ${A}s` : "As 2s and 3s", `With ${LV("p")} and ${LV("q")}`], R.map((z, k) => ["abcd"[k], mH_(EQ0(lgr("a", z.h))), { a:EQ0(z.f) }, { a:EQ0(z.w) }]), key, "pqT"), why:li === 3 ? `${EQ0(`${lgp("a")}${A} = 1`)}, so every ${A} counts as 1.` : "Count the 2s and the 3s. The ones on the bottom are taken away." });
  }
  /* ---------- G: always true ---------- */
  function wAlw(level, i, o, used){
    const li = LVI[level], b = uq(used, () => pick([3, 4, 5, 6, 7, 8, 9, 11]), y => "G" + y), A = LV("a"), n = pick([12, 13, 17, 19, 23].filter(v => v !== b)), k = rnd(4, 9), R = [[lg0(b, 1), "0", lgr("a", 1), "0", `${EQ0(`${A}${sup(0)} = 1`)}`], [lg0(b, b), "1", lgr("a", A), "1", `${EQ0(`${A}${sup(1)} = ${A}`)}`], [lgr(b, b + sup(k)), vs(k), lgr("a", A + sup(X_)), X_, "it is written as a power of the base already"], [`${b}${sup(lg0(b, n))}`, vs(n), `${A}${sup(lgr("a", X_))}`, X_, `the power is the one that makes ${X_}`]].concat(li >= 1 ? [[lgr(b, FR(1, b)), vs(-1), lgr("a", FR(1, X_)), `${MINUS}${lgr("a", X_)}`, `${EQ0(`${FR(1, X_)} = ${X_}${sup(vs(-1))}`)}`], [lgr(b, RAD(b)), nH("1/2"), lgr("a", RAD(X_)), `${FR(1, 2)}\u202f${lgr("a", X_)}`, `${EQ0(`${RAD(X_)} = ${X_}${sup(FR(1, 2))}`)}`]] : []);
    return drawnQ("al" + b, { full:true, cc:"wsAlw", ask:`Work out each one with numbers. Then say what is true for any base ${A}.`, steps:(L, key) => TQ(["With numbers", "Its value", "For any base", "It is", "Why"], R.map(r => [mH_(EQ0(r[0])), { a:EQ0(r[1]) }, L <= 1 ? mH_(EQ0(r[2])) : { a:EQ0(r[2]) }, { a:EQ0(r[3]) }, { a:r[4] }]), key, "alwT"), why:`${A} is more than 0 and isn’t 1, and ${X_} is more than 0 where it is inside a logarithm.` });
  }
  /* ---------- H: true or not? ---------- */
  function genTf(li){
    const b = pick(BS), m = rnd(2, 9), n = rnd(2, 9), p = pick([2, 3]), S = (T) => sumLg(b, T), e = b === 10 ? 2 : pick([2, 3]), B = Math.pow(b, e), Z = (l, r, ok, w, k) => ({ h:`${l} = ${r}`, ok, w, k:`${k}${b}${m}${n}` }); if(m === n || m + n === m * n) return null;
    const E = [() => Z(S([[1, m], [1, n]]), lg0(b, m * n), 1, `${m} × ${n} = ${m * n}`, "a"), () => Z(S([[1, m], [1, n]]), lg0(b, m + n), 0, `it is ${lg0(b, m * n)}`, "b"), () => Z(S([[1, m * n], [-1, n]]), lg0(b, m), 1, `${m * n} ÷ ${n} = ${m}`, "c"), () => m * n - n === m ? null : Z(S([[1, m * n], [-1, n]]), lg0(b, m * n - n), 0, `it is ${lg0(b, m)}`, "d"), () => Z(S([[p, m]]), lg0(b, Math.pow(m, p)), 1, `${m}${sup(p)} = ${Math.pow(m, p)}`, "e"), () => p * m === Math.pow(m, p) ? null : Z(S([[p, m]]), lg0(b, p * m), 0, `it is ${lg0(b, Math.pow(m, p))}`, "f")];
    const M = [() => Z(`${lg0(b, m)} + ${e}`, lg0(b, m * B), 1, `${e} is ${lg0(b, B)}`, "g"), () => m * B === m * e || b === 10 ? null : Z(`${lg0(b, m)} + ${e}`, lg0(b, m * e), 0, `${e} is ${lg0(b, B)}, so it is ${lg0(b, m * B)}`, "h"), () => Z(lgr(b, FR(1, m)), `${MINUS}${lg0(b, m)}`, 1, `${FR(1, m)} = ${m}${sup(vs(-1))}`, "i"), () => Z(lgr(b, `(${m} × ${n})`), `${lg0(b, m)} × ${lg0(b, n)}`, 0, "the logarithms add", "j"), () => Z(lgr(b, `(${m} + ${n})`), `${lg0(b, m)} + ${lg0(b, n)}`, 0, `the right side is ${lg0(b, m * n)}`, "k")];
    const D = [() => Z(FR(lg0(b, m * m), lg0(b, m)), "2", 1, `${lg0(b, m * m)} = 2\u202f${lg0(b, m)}`, "l"), () => Z(FR(lg0(b, m * n), lg0(b, n)), lg0(b, m), 0, "dividing two logarithms isn’t dividing inside one", "m"), () => Z(lgr(b, X_ + sup(p)), `(${lgr(b, X_)})${sup(p)}`, 0, `the power comes to the front: ${p}\u202f${lgr(b, X_)}`, "n" + p), () => Z(lgr(b, `(${X_} + ${B})`), `${lgr(b, X_)} + ${e}`, 0, `the right side is ${lgr(b, `${B}${X_}`)}`, "o"), () => Z(lgr(b, RAD(m * m)), lg0(b, m), 1, `${RAD(m * m)} = ${m}`, "p"), () => Z(`${FR(1, 2)}\u202f${lg0(b, m * m)}`, lg0(b, m), 1, "a half in front is a root inside", "q")];
    return pick(li === 0 ? E : li === 1 ? E.concat(M) : li === 2 ? M.concat(M, D) : D.concat(D, M))();
  }
  function wTf(level, i, o, used){
    const li = LVI[level], y = pick([2, 3]), R = [...Array(5).keys()].map(k => uq(used, () => { const z = genTf(li); return z && !!z.ok === k < y ? z : null; }, z => "H" + z.k));
    return drawnQ("tf" + R.map(z => z.k).join(), { full:true, cc:"wsTf", ask:"True, or not true? Say why.", steps:(L, key) => sortT(shuf0(R, i).map(z => [EQ0(z.h), z.ok ? "y" : "n", EQW(z.w)]), [["y", "True"], ["n", "Not true"]], key, "The statement", "Because", L), why:R.some(z => /class="lv">x/.test(z.h)) ? `With ${X_}, true means true for every ${X_} above 0.` : "Work out both sides if you aren’t sure." });
  }
  const EQW = w => /[a-z]{3}/.test(stripT(w).replace(/log/g, "")) ? w.replace(/((?:\u2212|<span class="fr">.*?<\/span><\/span>\u202f|\d\u202f)?<span class="lg">log<\/span><sub>.*?<\/sub>\u202f(?:<i[^>]*>.*?<\/i>|\d+)+)/g, m => EQ0(m)) : EQ0(w);
  const shuf0 = (L, i) => [[0, 3, 1, 4, 2], [3, 0, 4, 1, 2], [2, 3, 0, 4, 1], [4, 1, 3, 0, 2], [1, 4, 2, 3, 0]][(i * 7 + 3) % 5].map(j => L[j]).filter(Boolean);
  /* ---------- I: solve ---------- */
  const inX1 = (a, c) => `${a === 1 ? "" : a}${X_}${c ? signN(c) + Math.abs(c) : ""}`, inPw = (a, c) => `${a === 1 ? "" : a}${X_}${c ? (c < 0 ? MINUS : "+") + Math.abs(c) : ""}`;
  function wSol(level, i, o, used){
    const li = LVI[level], lg = i % 2 === 0, z = uq(used, () => {
      const a = li < 2 ? 1 : pick([1, 2, 3]), c = li === 0 ? 0 : rnd(-6, 7); if(lg){ const y = genP(li === 0 ? 0 : li === 1 ? 0 : li === 2 ? pick([0, 1]) : pick([1, 3]), { part:li === 3 }), x = divQF(addQF(y.n, QF(-c)), QF(a)); return !c && li || !li && y.b > 7 && y.e > 3 || x.d > 9 || Math.abs(qv(y.n)) > 1100 ? null : { b:y.b, a, c, e:eT(y), N:y.n, x }; }
      if(li === 3 && Math.random() < .7){ const y = genP(2), E = QF(y.e.n * (Math.random() < .4 ? -1 : 1), y.e.d), N = logPow(y.b, E), c1 = Math.random() < .5 ? 0 : rnd(-2, 2), x = addQF(E, QF(-c1)); return { b:y.b, a:1, c:c1, e:E, N, x, r:y.r, B:y.B }; }
      const y = genP(li === 0 ? 0 : li === 1 ? pick([0, 1]) : pick([0, 1])), E = QF(y.e), x = divQF(addQF(E, QF(-c)), QF(a)); return !c && li || x.d > 1 && li < 3 || Math.abs(c) > 5 ? null : { b:y.b, a, c, e:y.e, N:y.n, x }; }, y => "I" + lg + nH(y.b) + y.a + y.c + "|" + nH(y.N)), { b, a, c, e, N, x, r, B } = z, two = a !== 1 || c;
    if(lg) return drawnQ("so" + nH(b) + a + c + nH(N), { ask:`Solve ${EQ0(`${lgr(b, two ? `(${inX1(a, c)})` : X_)} = ${nH(typeof e === "number" ? e : qT(e))}`)}.`, steps:(L, key) => (L <= 2 || key ? ML(two ? `${EQ0(`${inX1(a, c)} =`)}` : EQ0(`${X_} =`), `${pw0(b, typeof e === "number" ? e : qT(e))} = ${nD(N, b)}`, key) : wls(2)) + (two || L > 2 ? ML(EQ0(`${X_} =`), nH(x), key) : ""), why:"Write it as a power. The base stays the base." });
    return drawnQ("sp" + nH(b) + a + c + nH(N), { ask:`Solve ${EQ0(`${b}${sup(inPw(a, c))} = ${nD(N, b)}`)}.`, steps:(L, key) => (r ? L <= 2 || key ? ML(EQ0(`${r}${sup("…")} = ${r}${sup("…")}`).replace(/.*/, W_(`Both as powers of ${r}:`)), `${r}${sup(`${B}${c ? `(${inPw(a, c)})` : X_}`)} = ${r}${sup(vs(e.n * B / e.d))}`, key) : wls(2) : L <= 2 || key ? ML(two ? EQ0(`${inX1(a, c)} =`) : EQ0(`${X_} =`), two ? `${lg0(b, N)} = ${nH(e)}` : `${lg0(b, N)} = ${nH(e)}`, key) : wls(2)) + (two || r ? ML(EQ0(`${X_} =`), nH(x), key) : ""), why:r ? `Both are powers of ${r}. Then the powers are equal.` : `Ask which power of ${b} makes ${nD(N, b)}.` });
  }
  /* ---------- J: a law first ---------- */
  function wLawE(level, i, o, used){
    const li = LVI[level], z = uq(used, () => { const b = pick([2, 3, 5, 6, 10]), s = pick([1, -1]), c = rnd(2, 9); if(li === 0){ const x = rnd(2, 12), R = s > 0 ? x * c : x; return s > 0 ? { b, s, c, r:R, x } : { b, s, c, r:R, x:x * c }; }
      if(li === 1){ const e = b === 2 ? rnd(2, 5) : b === 3 ? rnd(2, 3) : b === 10 ? rnd(1, 3) : 2, P = Math.pow(b, e); if(s > 0 && P % c || exLog(zq(b), zq(c))) return null; return { b, s, c, e, P, x:s > 0 ? P / c : P * c }; }
      if(li === 2){ const x = rnd(2, 9), k = pick([2, 2, 3]), v = Math.pow(x, k); if(v > 600) return null; const t = pick([0, 1, -1]); if(!t) return { b, k, r:v, x }; if(t > 0) return v * c > 800 ? null : { b, k, s:1, c, r:v * c, x }; return v % c ? null : { b, k, s:-1, c, r:v / c, x }; }
      const x = rnd(2, 9), t = pick([1, 2, 3]); if(t === 1){ const e = b === 2 ? rnd(3, 6) : b === 3 ? rnd(2, 4) : 2, P = Math.pow(b, e), v = x * x; if(P % v) return P * c === v ? { b, k:2, s:-1, c, e, P, x } : null; return { b, k:2, s:1, c:P / v, e, P, x }; } if(t === 2){ const e = pick([-1, -2, -3]), P = powQ(zq(b), e), X = mulQ(P, QF(c)); return X.d > 40 || b > 6 ? null : { b, s:-1, c, e, P:qv(P), x:X }; } const q = pick([2, 3]); return { b, e:q, off:1, c, r:null, x:Math.pow(b, q) * c, P:null }; }, y => "J" + [y.b, y.k || 1, y.s || 0, y.c || 0, y.r || 0, y.e || 0, y.off || 0].join());
    const { b, s, c, r, e, k, x, off } = z, xk = k ? X_ + sup(k) : X_, one = off ? FR(X_, c) : s ? s > 0 ? `${c}${xk}` : FR(xk, c) : xk, xs_ = nH(x);
    if(off) return drawnQ("le" + JSON.stringify(z), { ask:`Solve ${EQ0(`${lgr(b, X_)} = ${e} + ${lg0(b, c)}`)}.`, steps:(L, key) => (key ? ML("One logarithm:", `${lgr(b, one)} = ${e}`, key) : wls(1)) + ML(EQ0(`${one} =`), `${b}${sup(e)} = ${vs(Math.pow(b, e))}`, key) + ML(EQ0(`${X_} =`), xs_, key), why:`Bring the logarithms together first: ${EQ0(`${lgr(b, X_)} ${MINUS} ${lg0(b, c)} = ${e}`)}.` });
    const R = r != null ? QF(r) : zq(powQ(zq(b), e)), H = `${k ? k + "\u202f" : ""}${lgr(b, X_)}${s ? ` ${s > 0 ? "+" : MINUS} ${lg0(b, c)}` : ""} = ${r != null ? lg0(b, r) : vs(e)}`;
    return drawnQ("le" + [b, k, s, c, r, e].join(), { ask:`Solve ${brk(EQ0(H)).replace("nw eqn", "eqn")}.`, steps:(L, key) => (L <= 1 || key ? ML("One logarithm on the left:", `${lgr(b, one)} = ${r != null ? lg0(b, r) : vs(e)}`, key) : wls(1)) + (L <= 2 || key ? ML(EQ0(`${one} =`), r != null ? vs(r) : `${b}${sup(vs(e))} = ${nH(R)}`, key) : "") + ML(EQ0(`${X_} =`), xs_, key), why:k === 2 ? `It can’t be ${nH(negQ(zq(x)))}: a negative number has no logarithm.` : s ? s > 0 ? "Adding logarithms multiplies the numbers." : "Taking a logarithm away divides the numbers." : "A number in front goes inside as a power." });
  }
  /* ---------- K: logarithms of both sides ---------- */
  function wTk(level, i, o, used){
    const li = LVI[level], z = uq(used, () => { const b = li < 2 ? rnd(2, 9) : li === 2 ? pick([2, 3, 4, 5, 6, 7, "1.5", "2.5", "1.2"]) : pick(["0.5", "0.8", "1.05", "1.3", 3, 7, "0.9", "1.08"]), bv = +b, k = li === 3 ? pick([2, 3, 4, 5, 20, 50, 100]) : 1, x = li === 3 ? pick([1.7, 2.6, 3.4, 5.2, 7.8, 9.3]) : rnd(13, 48) / 10, n = li === 0 ? Math.round(Math.pow(bv, x)) : Math.round(k * Math.pow(bv, x)), v = Math.log(n / k) / Math.log(bv); return n < 3 || n > 9999 || Math.abs(v - Math.round(v)) < .06 || Math.abs(v * 100 - Math.floor(v * 100) - .5) < .06 || n / k === 1 || n % k === 0 && k > 1 && n / k < 2 && bv > 1 ? null : { b, bv, k, n, v }; }, y => "K" + y.b + "|" + y.k + "|" + y.n), { b, bv, k, n, v } = z, B = nH(String(b), true), m = n / k, mH = Number.isInteger(m) ? vs(m) : isWh(m * 1000) ? nH(String(r6(m)), true) : FR(vs(n), k), l = h => `${lgp(10)}${h}`, a = Math.floor(v + 1e-9), dec = bv < 1;
    return drawnQ("tk" + b + k + "|" + n, { ask:`Solve ${EQ0(`${k === 1 ? "" : `${k} × `}${B}${sup(X_)} = ${vs(n)}`)} to two decimal places.`, steps:(L, key) => (k > 1 ? L <= 2 || key ? ML(EQ0(`${B}${sup(X_)} =`), mH, key) : "" : L <= 1 && !dec ? SEN(`${W_("Estimate:")} ${key ? gK(vs(a)) : '<span class="ln sh"></span>'} &lt; ${X_} &lt; ${key ? gK(vs(a + 1)) : '<span class="ln sh"></span>'}`) : "") + (L <= 1 || key ? SEN(`${X_}\u202f${l(key ? gK(B) : '<span class="bx"></span>')} = ${l(key ? gK(mH) : '<span class="bx"></span>')}`) : wls(1)) + (L <= 1 ? SEN(`${X_} = <span class="fr big"><span class="fn">${key ? gK(l(mH)) : '<span class="ln sh"></span>'}</span><span class="fd">${key ? gK(l(B)) : '<span class="ln sh"></span>'}</span></span> ≈ ${key ? gK(fxN(v, 2)) : '<span class="ln sh"></span>'}`) : ML(EQ0(`${X_} =`), `${FR(l(mH), l(B))} ≈ ${fxN(v, 2)}`, key)), why:k > 1 ? `Divide by ${k} first: only ${B} has the power.` : `The power ${X_} comes to the front, so divide by ${EQ0(l(B))}.` });
  }
  /* ---------- L: growth and decay ---------- */
  const GRC = [{ t:"years", up:1, r:[3, 4, 5, 6, 7, 8], a:[500, 800, 1000, 1500, 2000, 5000], s:(a, r) => `$${vs(a)} earns ${r}% interest a year, added at the end of each year.`, g:to => `there is at least $${vs(to)}`, f:v => `$${vs(Math.round(v))}` },
    { t:"weeks", up:1, r:[10, 12, 15, 20, 25], a:[50, 80, 120, 200, 400], s:(a, r) => `${vs(a)} people follow a club online. The number grows by ${r}% each week.`, g:to => `there are at least ${vs(to)}`, f:v => vs(Math.round(v)) },
    { t:"years", up:1, r:[2, 3, 4, 5], a:[600, 900, 1500, 4000, 12000], s:(a, r) => `A town of ${vs(a)} people grows by ${r}% a year.`, g:to => `there are at least ${vs(to)}`, f:v => vs(Math.round(v)) },
    { t:"hours", up:0, r:[10, 15, 20, 25, 30], a:[100, 200, 250, 400, 500], s:(a, r) => `There are ${vs(a)} mg of a medicine in the blood. Each hour, ${r}% of it goes.`, g:to => `there are less than ${vs(to)} mg`, f:v => `${vs(v, 1)} mg` },
    { t:"years", up:0, r:[10, 12, 15, 18, 20], a:[18000, 24000, 30000, 45000, 60000], s:(a, r) => `A car costs $${vs(a)}. It loses ${r}% of its value each year.`, g:to => `it is worth less than $${vs(to)}`, f:v => `$${vs(Math.round(v))}` },
    { t:"minutes", up:0, r:[4, 5, 6, 8, 10], a:[40, 50, 60, 70], s:(a, r) => `A drink is ${a} °C hotter than the room. The difference goes down by ${r}% each minute.`, g:to => `the difference is less than ${to} °C`, f:v => `${vs(v, 1)} °C` }];
  function wGr(level, i, o, used){
    const li = LVI[level], z = uq(used, () => { const c = pick(GRC.filter(g => li || g.up)), a = pick(c.a), r = pick(c.r), q = c.up ? pick(li === 0 ? [2] : [1.5, 2, 3]) : pick(li <= 1 ? [2] : [2, 4, 5]), to = c.up ? a * q : a / q, f = r6(1 + (c.up ? 1 : -1) * r / 100), v = Math.log(to / a) / Math.log(f), n = Math.ceil(v - 1e-9); if(!Number.isInteger(to) || n > 60 || n < 3 || Math.abs(v - Math.round(v)) < .04) return null; return { c, a, r, q, to, f, v, n }; }, y => "L" + GRC.indexOf(y.c) + y.r + "|" + y.a + y.q), { c, a, r, q, to, f, v, n } = z, N = LV("n"), l = h => `${lgp(10)}${h}`, Q = nH(String(r6(to / a)), true);
    return drawnQ("gr" + GRC.indexOf(c) + r + a + q, { full:true, cc:"wsGr", ask:`Made up: ${c.s(a, r)} How many whole ${c.t} is it until ${c.g(to)}?`, steps:(L, key) => (L <= 1 ? row(W_(`Each ${c.t.slice(0, -1)}, multiply by`), key ? gK(f) : '<span class="ln sh"></span>') : "") + ML("The equation:", `${vs(a)} × ${f}${sup(N)} = ${vs(to)}`, key) + ML(EQ0(`${N} =`), `${FR(l(Q), l(f))} ≈ ${fxN(v, 2)}`, key) + PLK(`Whole ${c.t}:`, `${n}. After ${n - 1} it is ${c.f(a * Math.pow(f, n - 1))}, and after ${n} it is ${c.f(a * Math.pow(f, n))}`, key), why:`${c.up ? "Growing by" : "Losing"} ${r}% means multiplying by ${f}. Round up: ${c.up ? "at the whole number before it, there isn’t enough yet" : "at the whole number before it, there is still too much"}.` });
  }
  /* ---------- M: spot the mistake ---------- */
  const MIS_L = Object.assign({}, MIS_LW, { powe:MIS_GE.pow, six:MIS_GE.six, sume:MIS_GE.sum, nege:MIS_GE.neg }), MISL_L = { sweet:["sum", "dif", "powe"], mild:["sum", "dif", "pw", "powe", "sume"], medium:["pw", "divl", "brk", "dif", "six", "nege"], spicy:["brk", "frt", "num", "sq", "divl", "six", "nege"] }, lMis = misQ("lw-mis", MIS_L, MISL_L);
  function wMisL(level, i, o, used){ const it = freshIt(used, () => lMis(level)); return it ? MIS(it, level) : null; }
  /* ---------- N: a paper slide rule ----------
     1 to 10 is 100 mm, so the distance from 1 to a number, in mm, is 100 times its logarithm. The top one goes from 1 to 10, the bottom one from 1 to 50 */
  function SRULE(d, to, x0){
    let g = "", t = ""; const X = v => x0 + 100 * Math.log10(v), L = []; const add = (a, z, st, big, mid) => { for(let k = 0; ; k++){ const v = r6(a + k * st); if(v > z + 1e-9) break; if(L.some(u => near0(u, v)) || v > to + 1e-9) continue; L.push(v); const w = isWh(v / big), m = isWh(v / mid); t += `M${X(v).toFixed(3)} 0v${d * (w ? 5.2 : m ? 3.9 : 2.6)}`; if(w) g += `<text x="${X(v).toFixed(2)}" y="${d > 0 ? 9.6 : -6.4}" font-size="4.300" text-anchor="middle" fill="#111827">${vs(v)}</text>`; } };
    add(1, 2, .1, 1, .5); add(2, 5, .2, 1, 1); add(5, 10, .5, 1, 1); add(10, 20, 1, 10, 5); add(20, 50, 2, 10, 10); [15].filter(v => v <= to).forEach(v => { g += `<text x="${X(v).toFixed(2)}" y="${d > 0 ? 8.2 : -5}" font-size="3.300" text-anchor="middle" fill="#475569">${v}</text>`; });
    return `<path d="${t}" stroke="#111827" stroke-width=".26"/>${g}`;
  }
  function wRule(level, i){
    if(i) return null; const W = 180, x0 = 5, svg = `<svg class="srul" viewBox="0 0 ${W} 37" width="${W}mm" height="37mm" role="img" aria-label="Two rulers to cut out. On each one, the distance from 1 to 10 is 10 centimetres."><g transform="translate(0 15)"><path d="M0 -14H${x0 + 100 + 17}V0H0Z" fill="#fff" stroke="#111827" stroke-width=".35" stroke-dasharray="2 1.400"/>${SRULE(-1, 10, x0)}<text x="${x0 + 106}" y="-5" font-size="3.400" fill="#334155" class="ui">top</text></g><g transform="translate(0 20)"><path d="M0 0H${W - .4}V16H0Z" fill="#fff" stroke="#111827" stroke-width=".35" stroke-dasharray="2 1.400"/>${SRULE(1, 50, x0)}<text x="${W - 3}" y="13.500" font-size="3.400" text-anchor="end" fill="#334155" class="ui">bottom</text></g></svg>`;
    return drawnQ("rule", { full:true, cc:"wsRule", ask:"Make a slide rule. People used these to multiply before there were calculators.", steps:(L, key) => `<div class="srW ind">${svg}</div><div class="srN ind">Print this page at 100% (“actual size”). Check it: on both rulers, 1 to 10 is exactly 10 cm.</div><ol class="gmL ind"><li>Cut out both rulers along the dashed lines.</li><li>Put them edge to edge. Slide the top one until its <b>1</b> is above <b>2</b> on the bottom one.</li><li>Find <b>3</b> on the top ruler, and read the number below it. You have worked out 2 × 3.</li></ol>`
      + TQ(["Use your slide rule", "2 × 4", "3 × 5", "4 × 7", "6 × 8", "2.5 × 6", "8 ÷ 2", "42 ÷ 6", "50 ÷ 8"], [["It reads about", ..."8|15|28|48|15|4|7|6.25".split("|").map(v => ({ a:v }))]], key, "ruT")
      + TQ(["Measure on the bottom ruler", "1 to 2", "1 to 3", "1 to 4", "1 to 5", "1 to 6", "1 to 10", "1 to 20"], [["Distance in mm", ...[2, 3, 4, 5, 6, 10, 20].map(v => ({ a:vs(Math.round(100 * Math.log10(v))) }))], [`${EQ0(lgp(10))} of the number, with a calculator`, ...[2, 3, 4, 5, 6, 10, 20].map(v => ({ a:Math.log10(v).toFixed(2) }))]], key, "ruT")
      + PLK("What do you notice about the two rows?", "the distance is 100 times the logarithm: the ruler is a ruler of logarithms", key) + PLK("The distances to 2 and to 3 add up to the distance to which number? Why?", "6: adding logarithms multiplies the numbers", key) + PLK("How do you divide with it? How would you work out 8 × 9, which is off the end?", "put the number you divide by above the other one, and read below the 1. For 8 × 9, use 8 × 0.9 and multiply by 10, or 0.8 × 9", key), why:`The top ruler adds its distance to the bottom one: ${EQ0(`${lg0(10, 2)} + ${lg0(10, 3)} = ${lg0(10, 6)}`)}.` });
  }
  /* ---------- O: fluency ---------- */
  function wFluL(level, i, o, used){
    const li = LVI[level], a = uq(used, () => genOne(Math.min(li, 1)), y => "O" + y.k), c = uq(used, () => pick(VALB[Math.min(li, 2)].filter(v => [2, 3, 5, 6, 10, 12].includes(v[0]))), y => "Oc" + y[0] + y[1].join("|")), d = uq(used, () => genAp(Math.min(li, 2)), y => "Od" + y.k), e = uq(used, () => genP(li ? 1 : 0), y => "Oe" + kP(y)), b = pick([3, 5, 6, 7]), k = rnd(3, 9);
    const Q = [[`${EQ0(a.h)} ${EQ0("=")}`, EQ0(a.a), "w"], [`${EQ0(sumLg(c[0], c[1]))} ${EQ0("=")}`, nH(qT(c[2]))], [`${EQ0(d.h)} ${EQ0("=")}`, EQ0(d.w), "w"], [`${EQ0(`${b}${sup(X_)} = ${b}${sup(k)}`)}. ${EQ0(`${X_} =`)}`, k], [`${EQ0(`${lgr(e.b, X_)} = ${nH(eT(e))}`)}. ${EQ0(`${X_} =`)}`, nD(e.n, e.b)], [`${EQ0(lgr(b, b + sup(k)))} ${EQ0("=")}`, k]];
    return drawnQ("fo" + a.k + d.k + kP(e), { full:true, cc:"wsFlu", ask:"Quick ones.", steps:(L, key) => PARTS(Q, key), why:"" });
  }

  /* ---------- the page ---------- */
  const TYPES = [
    T_("A", "#0f766e", "#f0fdfa", 2, "Slide the rulers", "One ruler slides along another. The steps add, and the numbers multiply. From Mild, slide back to divide.", "3 + 2 = 5 steps, 8 × 4 = 32", "Adding steps multiplies.", SAFE(wSl), { max:20 }),
    T_("B", "#1d4ed8", "#eff6ff", 2, "Make it one logarithm", "Numbers first, then a number in front, then letters. Spicy has whole numbers to turn into logarithms.", "log₅ 6 + log₅ 4 = log₅ 24", "Add: multiply. Take away: divide.", SAFE(wOneL), { max:16 }),
    T_("C", "#c2410c", "#fff7ed", 2, "A power inside", "The power comes to the front, and goes back in. Then 1 over a power, and roots.", "log₂ 3⁵ = 5 log₂ 3", "To the front, or back inside.", SAFE(wPwf), { max:16 }),
    T_("D", "#6d28d9", "#faf5ff", 2, "No calculator", "Neither one is a whole number, but together they are. Medium and Spicy have negative and fraction answers.", "log₆ 4 + log₆ 9 = log₆ 36 = 2", "Make one logarithm first.", SAFE(wValL), { max:30 }),
    T_("E", "#0369a1", "#f0f9ff", 2, "Pull it apart", "No products, fractions or powers left inside a logarithm. Spicy has a base of a, and roots.", "log₂ 8x² = 3 + 2 log₂ x", "Undo it, a piece at a time.", SAFE(wAprt), { max:16 }),
    T_("F", "#a21caf", "#fdf4ff", 1, "Two you know", "With p = logₐ 2 and q = logₐ 3, find others. Write each number as 2s and 3s first.", "logₐ 12 = 2p + q", "How many 2s? How many 3s?", SAFE(wPqL), { max:8 }),
    T_("G", "#15803d", "#f0fdf4", 1, "Always true", "logₐ a, logₐ 1, logₐ aˣ and a to the power of logₐ x. From Mild, 1 over x and √x as well.", "log₇ 7⁵ = 5", "With numbers, then with letters.", SAFE(wAlw), { max:3 }),
    T_("H", "#be185d", "#fdf2f8", 1, "True, or not true?", "Five statements to sort, with a reason each time.", "log₂ (3 + 5) isn’t log₂ 3 + log₂ 5", "Which ones only look like a law?", SAFE(wTf), { max:10 }),
    T_("I", "#4338ca", "#eef2ff", 2, "Solve it", "A logarithm, then a power, in turn. Spicy uses a common base.", "log₂ (x − 3) = 4, so x − 3 = 2⁴", "Say it the other way.", SAFE(wSol), { max:30 }),
    T_("J", "#b45309", "#fffbeb", 2, "Use a law first", "Make one logarithm on each side, then solve. From Medium the answer can’t be negative.", "log₅ x + log₅ 4 = log₅ 28", "One logarithm first.", SAFE(wLawE), { max:24 }),
    T_("K", "#0e7490", "#ecfeff", 2, "Logarithms of both sides", "When the number isn’t a power of the base. For a calculator.", "2ˣ = 20: x = log 20 ÷ log 2", "Bring the power down.", SAFE(wTk), { max:24 }),
    T_("L", "#4d7c0f", "#f7fee7", 1, "Growth and decay", "Savings, followers, medicine, a car: how long until? For a calculator. Made-up numbers.", "500 × 1.06ⁿ = 1000", "The unknown is the power.", SAFE(wGr), { max:12 }),
    T_("M", "#dc2626", "#fef2f2", 2, "Spot the mistake", "Someone’s claim to put right.", "“log₂ 3 + log₂ 5 = log₂ 8”", "What would you say?", SAFE(wMisL), { max:6 }),
    T_("N", "#334155", "#f8fafc", 1, "A paper slide rule", "Two rulers at true size to cut out and slide: multiply, divide, and measure logarithms with a ruler. You need scissors and a ruler in mm.", "1 to 10 is exactly 10 cm", "Hands-on: cut it out.", SAFE(wRule), { max:1, off:true, tag:"hands-on", tagCls:"extra" }),
    T_("O", "#a16207", "#fefce8", 1, "Fluency", "Six quick ones: one logarithm, a value, pull apart, and three to solve.", "log₅ 5⁷ = 7", "Quick ones.", SAFE(wFluL), { max:12, off:true, tag:"extra", tagCls:"extra" })
  ];
  function example(o){
    OPTS = o; const law = ["A", "B", "C", "D"].some(onT), ap = ["E", "F", "G", "H"].some(onT), eq = ["I", "J"].some(onT), tk = ["K", "L"].some(onT);
    if(tk && !law && !ap && !eq) return exS("", `solving ${EQ0(`2${sup(X_)} = 20`)}`, [["Estimate", "16 &lt; 20 &lt; 32", `so ${X_} is between 4 and 5`], ["Both sides", `${X_}\u202f${lg0(10, 2)} = ${lg0(10, 20)}`, "take logarithms. The power comes to the front"], ["Divide", `${X_} = ${FR(lg0(10, 20), lg0(10, 2))}`, "divide the two logarithms, not the numbers inside them"], ["So", `${X_} ≈ 4.32`, "between 4 and 5"]]);
    if(eq && !law && !ap) return exS("", `solving ${EQ0(`${lgr(5, X_)} + ${lg0(5, 4)} = ${lg0(5, 28)}`)}`, [["One logarithm", `${lgr(5, `4${X_}`)} = ${lg0(5, 28)}`, "adding logarithms multiplies the numbers inside"], ["So", `4${X_} = 28`, "the same base, so the same number inside"], ["", `${X_} = 7`, `check: ${EQ0(`${lg0(5, 7)} + ${lg0(5, 4)} = ${lg0(5, 28)}`)}`]]);
    if(ap && !law) return exS("", `pulling ${EQ0(lgr(2, FR(`8${X_}${sup(3)}`, Y_)))} apart`, [["Multiplied", `${lg0(2, 8)} + ${lgr(2, X_ + sup(3))}`, "the logarithms add"], ["Divided", `${MINUS} ${lgr(2, Y_)}`, `${Y_} is on the bottom, so its logarithm is taken away`], ["So", `3 + 3\u202f${lgr(2, X_)} ${MINUS} ${lgr(2, Y_)}`, `${lgE(2, 8)} is 3, and the power comes to the front`]]);
    return exS(SLIDEP(2, 3, [0, 2], [0, 5], true, { blU:() => false, blL:() => false, rgU:v => v === 0 || v === 2, rgL:v => v === 3 || v === 5 }), `why ${EQ0(`${lg0(2, 8)} + ${lg0(2, 4)} = ${lg0(2, 32)}`)}`, [["Slide", "1 above 8", `then the top ruler’s 4 is above 32, because ${EQ0("8 × 4 = 32")}`], ["Steps", "3 + 2 = 5", "adding steps multiplies the numbers"], ["Any numbers", `${lgr(2, 5)} + ${lgr(2, 7)} = ${lgr(2, 35)}`, "it works for lengths that aren’t whole steps as well"]]);
  }
  startPage({ title:"Logarithms: Laws and Equations", paper:"Logarithms: Laws and Equations", code:() => "Stage 5 · MA5\u2011LOG\u2011P\u201101 (Path)",
    types:TYPES, levels:LV_(["one law at a time, a frame for each step", "a number in front, and one more step to solve", "letters, fractions, and less help", "a base of a, roots, and two ideas at once"]), example,
    yourTurn:n => { const P = [["AB", "Write three different sums that make log₂ 24."], ["D", "Make up two logarithms that aren’t whole numbers but add up to 2."], ["CG", "Without a calculator, which is bigger: 3 log₂ 5 or 5 log₂ 3?"], ["E", "Write a logarithm that pulls apart into 2 + 3 log₅ x − log₅ y."], ["F", "Which numbers from 2 to 30 can you write with only p and q?"], ["H", "log₂ 4 + log₂ 4 = log₂ (4 × 4). Is it also log₂ (4 + 4)? Find two numbers where adding inside and adding outside do agree."], ["IJ", "Make up an equation with logarithms in it whose answer is 6."], ["KL", "Money grows by 7% a year. How long does it take to double? Does it matter how much you start with?"], ["M", "Write a claim about logarithms that looks true and isn’t. Swap with someone."]], Q = P.filter(p => [...p[0]].some(onT)); const L = Q.map(p => p[1]), G = ["Write a question like one on this page, and its answer. Swap with someone.", "Explain one law of logarithms to someone who missed the lesson. Use a picture of a ruler.", "Write a claim about logarithms that looks true and isn’t. Swap with someone."]; G.forEach(t => { if(!L.includes(t)) L.push(t); }); return L[n % L.length]; },
    api:{ genP, genOne, VALB, exLog, logV } });
