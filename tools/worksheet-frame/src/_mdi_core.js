  /* =====================================================================
     MULTIPLYING AND DIVIDING INTEGERS: THE WORKSHEET'S BANK (built file: do not edit)
     Written by tools/integers-quiz/build.py: the engines of the teaching tools, cut from their tool-shell sources
     and wrapped; the quizzes' question makers; then the linear family's ws/common.js, the functions family's
     ws/fcom.js, the fractions family's ws/frc.js, and this family's ws/icom.js and ws/mdi.js. Change a tool's
     maths or these files, then re-run build.py and tools/worksheet-frame/rebuild.py . multiplying-and-dividing-integers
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
/* what every teaching tool is told before one of its questions is loaded */
const SETQ = { what:false, tem:false, lev:"mix", pics:"both" };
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
ENG.bk = (function(){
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

  const absI = Math.abs, IN = v => `<span class="nw">${vs(v)}</span>`;
  /* ================= relate/brk.js: a row of numbers and signs, and where its brackets are (the Integers series) =================
     After parts.js and ints.js.  A row is E = { N:[−3, 5, −2, 4], O:["+", "*", "-"], B:[[0, 1]] }: the numbers, what is between them, and the pairs of brackets (from number 0 to number 1). A value
     is exact: a whole number, or { n, d }. Dividing by 0 gives null. A negative number’s own brackets are not in B; they are written when they are needed.
       what it says   bkTree(E) which two parts are joined, and when: a join is { i, j, k, op, a, b, lv } · bkJoins(E) the joins in the order they are done · bkV(E) its value · bkFold(E, join) the row with that join done
                      bkRows(E) every row down to the answer · bkSame(E, F) are they equal whatever the numbers are? · bkNeed(E, m) does it need pair m? · bkPlaces(n, most) every way to put brackets in
       writing        bkT(E) on the board · bkH(E, value) in a card, with the brackets in purple, and a line may break before a sign · bkTuck(html) keeps a full stop with its row · bkVT, bkVH a value · bkTok(E) the pieces, one by one · bkRead("(−8 + 2) / −3") → E or { err }
       the picture    bkLay(E, x, y, fs) where each piece goes · bkRowS draws them, bkMix(A, L, t) glides from one row to another · joinS the joins under them: o.t how many are done, o.ask the one with a ? */
  const BK = { "+":"+", "-":MINUS, "*":"×", "/":"÷" }, bkF = (n, d) => { if(!d) return null; if(d < 0){ n = -n; d = -d; } const g = gcd(absI(n), d) || 1; return { n:n / g || 0, d:d / g }; }, bkQ = v => typeof v === "number" ? { n:v, d:1 } : v, bkN = q => q && q.d === 1 ? q.n : q;
  const bkDo = (op, x, y) => { x = bkQ(x); y = bkQ(y); return !x || !y ? null : bkN(op === "+" ? bkF(x.n * y.d + y.n * x.d, x.d * y.d) : op === "-" ? bkF(x.n * y.d - y.n * x.d, x.d * y.d) : op === "*" ? bkF(x.n * y.n, x.d * y.d) : bkF(x.n * y.d, x.d * y.n)); };
  const bkNum = v => typeof v === "number" ? v : v ? v.n / v.d : NaN, bkEq = (a, b) => a == null || b == null ? a == b : bkNum(a) === bkNum(b);
  /* a pair that says nothing: round one number, or round the whole row */
  const bkTidy = E => { const n = E.N.length, seen = new Set(); return { N:E.N, O:E.O, B:(E.B || []).filter(([a, b]) => { const k = a + "," + b; if(a >= b || a === 0 && b === n - 1 || seen.has(k)) return false; seen.add(k); return true; }) }; };
  function bkTree(E){
    const go = (lo, hi, whole) => {
      const it = [], op = []; let i = lo;
      while(i <= hi){ const g = E.B.filter(b => b[0] === i && b[1] <= hi && !(b[0] === lo && b[1] === hi && whole)).sort((a, b) => b[1] - a[1])[0]; if(g){ it.push(go(g[0], g[1], true)); i = g[1] + 1; } else { it.push({ i, j:i, leaf:true, lv:0, v:E.N[i] }); i++; } if(i <= hi) op.push(i - 1); }
      const run = S1 => { for(let z = 0; z < op.length;){ if(S1.includes(E.O[op[z]])){ const a = it[z], b = it[z + 1], k = op[z], o = E.O[k]; it.splice(z, 2, { i:a.i, j:b.j, k, op:o, a, b, lv:1 + Math.max(a.lv, b.lv), v:bkDo(o, a.v, b.v) }); op.splice(z, 1); } else z++; } };
      run(["*", "/"]); run(["+", "-"]); return it[0];
    };
    return go(0, E.N.length - 1, true);
  }
  const bkJoins = E => { const L = [], go = t => { if(t.leaf) return; go(t.a); go(t.b); L.push(t); }; go(bkTree(E)); return L; }, bkV = E => bkTree(E).v;
  const bkFold = (E, t) => { const d = t.j - t.i, mv = x => x <= t.i ? x : x >= t.j ? x - d : t.i; return bkTidy({ N:[...E.N.slice(0, t.i), t.v, ...E.N.slice(t.j + 1)], O:[...E.O.slice(0, t.i), ...E.O.slice(t.j)], B:E.B.map(([a, b]) => [mv(a), mv(b)]) }); };
  const bkRows = E => { const L = [E]; let x = E; while(x.N.length > 1){ const J = bkJoins(x)[0]; if(J.v == null) break; x = bkFold(x, J); L.push(x); } return L; };
  /* equal whatever the numbers are: tried with three sets of numbers, worked out mod a prime */
  const BKP = 1000003, bkMul = (a, b) => a * b % BKP, bkInv = a => { let r = 1, e = BKP - 2; a %= BKP; while(e){ if(e & 1) r = bkMul(r, a); a = bkMul(a, a); e >>= 1; } return r; }, BKR = [[7, 31, 113, 577, 1009, 40009], [90001, 17, 5003, 271, 65537, 11], [401, 77777, 19, 30011, 5, 123457]];
  const bkMod = (E, R) => { const go = t => { if(t.leaf) return R[t.i]; const x = go(t.a), y = go(t.b); return t.op === "+" ? (x + y) % BKP : t.op === "-" ? (x - y + BKP) % BKP : t.op === "*" ? bkMul(x, y) : bkMul(x, bkInv(y)); }; return go(bkTree(E)); };
  const bkSame = (E, F) => E.N.length === F.N.length && BKR.every(R => bkMod(E, R) === bkMod(F, R)), bkOff = (E, m) => ({ N:E.N, O:E.O, B:E.B.filter((x, i) => i !== m) }), bkNeed = (E, m) => !bkSame(E, bkOff(E, m)), bkOn = (E, B) => ({ N:E.N, O:E.O, B });
  const bkX = (a, b) => a[0] < b[0] && b[0] <= a[1] && a[1] < b[1] || b[0] < a[0] && a[0] <= b[1] && b[1] < a[1];   // two pairs that cross
  const PLM = new Map();
  function bkPlaces(n, most){
    const key = n + "/" + most; if(PLM.has(key)) return PLM.get(key); const P = []; for(let i = 0; i < n; i++) for(let j = i + 1; j < n; j++) if(j - i < n - 1) P.push([i, j]);
    const out = [[]], go = (from, B) => { if(B.length >= most) return; for(let z = from; z < P.length; z++){ if(B.some(b => bkX(b, P[z]))) continue; const C = B.concat([P[z]]); out.push(C); go(z + 1, C); } }; go(0, []); PLM.set(key, out); return out;
  }

  /* ---------------- writing it ---------------- */
  const bkVT = v => v == null ? "?" : typeof v === "number" ? vs(v) : ratT({ n:v.n, d:v.d, v:v.n / v.d }), bkVH = v => v == null ? "?" : typeof v === "number" ? IN(v) : `<span class="nw">${v.n < 0 ? MINUS : ""}${absI(v.n) > v.d ? vs(Math.floor(absI(v.n) / v.d)) : ""}${FR(vs(absI(v.n) % v.d), vs(v.d))}</span>`;
  /* the pieces in order: { t the words, k "(" ")" "n" or "o", i which number or sign, p which pair }. A pair with another pair inside it is written [ ] */
  function bkTok(E){
    const T = [], big = E.B.map(b => E.B.some(c => c !== b && c[0] >= b[0] && c[1] <= b[1])), L = E.B.map((b, p) => ({ b, p, w:b[1] - b[0] }));
    E.N.forEach((v, i) => {
      const op = L.filter(z => z.b[0] === i).sort((a, b) => b.w - a.w), cl = L.filter(z => z.b[1] === i).sort((a, b) => a.w - b.w); op.forEach(z => T.push({ t:big[z.p] ? "[" : "(", k:"(", p:z.p, i }));
      const own = bkNum(v) < 0 && i > 0 && !op.length; T.push({ t:own ? `(${bkVT(v)})` : bkVT(v), k:"n", i, own }); cl.forEach(z => T.push({ t:big[z.p] ? "]" : ")", k:")", p:z.p, i })); if(i < E.O.length) T.push({ t:BK[E.O[i]], k:"o", i });
    }); return T;
  }
  const bkT = E => bkTok(E).map(z => z.k === "o" ? ` ${z.t} ` : z.t).join("");
  function bkH(E, r, o){
    o = o || {}; let out = "", cur = ""; const end = () => { if(cur) out += (out ? " " : "") + `<span class="nw">${cur}</span>`; cur = ""; };
    bkTok(E).forEach(z => { if(z.k === "o"){ end(); cur = z.t + " "; } else cur += z.k === "n" ? z.t : `<b class="gb${o.dim === z.p ? " dm" : ""}">${z.t}</b>`; }); end(); return `<span class="eqn bkx">${o.eq ? out.replace(/^<span class="nw">/, `<span class="nw">= `) : out}${r === undefined ? "" : ` <span class="nw">= ${bkVH(r)}</span>`}<!--e--></span>`;
  }
  /* a full stop or a question mark after a row goes inside it, so that it never starts the next line */
  const bkTuck = s => typeof s === "string" ? s.replace(/((?:<\/span>)*)<!--e--><\/span>([.,?;:]+)/g, (m, a, p) => a ? `${`<b class="pu">${p}</b>`}${a}</span>` : m) : s;
  /* as it is typed: 1 to 8 numbers with + − × ÷ between them, and brackets. Brackets round one number are its own */
  function bkRead(txt){
    const s = String(txt || "").replace(/[\u2212\u2013\u2014]/g, "-").replace(/[×xX·∙]/g, "*").replace(/[÷:]/g, "/").replace(/[\[{]/g, "(").replace(/[\]}]/g, ")").replace(/\s+/g, ""), bad = m => ({ err:m }); let i = 0; const N = [], O = [], B = []; let fail = "";
    const item = () => {
      if(s[i] === "("){ i++; const a = N.length; expr(); if(fail) return; if(s[i] !== ")"){ fail = "A bracket isn’t closed."; return; } i++; if(N.length - 1 > a) B.push([a, N.length - 1]); return; }
      const m = s.slice(i).match(/^[+-]?\d{1,6}(?!\d)/); if(!m){ fail = i >= s.length ? "Something is missing at the end." : s[i] === ")" ? "There is a bracket with nothing to close." : /^[+-]\(/.test(s.slice(i)) ? "Put a number in front of that bracket." : `I can’t read this part: ${s.slice(i, i + 6).replace(/-/g, MINUS)}`; return; } N.push(+m[0] || 0); i += m[0].length;
    };
    const expr = () => { item(); while(!fail && i < s.length && s[i] !== ")"){ if(s[i] === "(") O.push("*"); else if(/[-+*/]/.test(s[i])) O.push(s[i++]); else { fail = `I can’t read this part: ${s.slice(i, i + 6).replace(/-/g, MINUS)}`; return; } item(); } };
    if(!s) return bad("Type some numbers with signs between them."); if(/\d\s+\d/.test(String(txt))) return bad("There is no sign between two of the numbers."); expr(); if(!fail && i < s.length) fail = "There is a bracket with nothing to close."; if(fail) return bad(fail); return bkTidy({ N, O, B });
  }
  return { BK, bkDo, bkNum, bkEq, bkTree, bkJoins, bkV, bkRows, bkSame, bkNeed, bkOn, bkX, bkPlaces, bkVT, bkVH, bkTok, bkT, bkH, bkTuck, bkRead };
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
     WHY IS IT POSITIVE?: settings
     ===================================================================== */
  const STORE = "mmt.whyIsItPositive.v1";
  const TABS = [1, 2, 3, 4];
  const TAG = { 1:"Put groups in", 2:"Take groups out", 3:"Undo it", 4:"Sign first" };
  const SET0 = { tab:1, lev:"mix", pics:"both", line:"up", what:true, tem:false };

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
  function optsL(L, n){ const O2 = [], W = {}, seen = new Set(); L.forEach(z => { if(!z) return; const [h, why, svg] = z, key = String(h).replace(/<span class="fd">/g, "/").replace(/<span class="rd">/g, "^").replace(/<[^>]+>/g, "").replace(/\s/g, "") + (svg || ""); if(seen.has(key) || O2.length >= (n || 3)) return; seen.add(key); const id = "abcd"[O2.length]; O2.push(svg ? [id, String(h), svg] : [id, String(h)]); W[id] = why; }); return { ok:"a", opts:O2, why:W }; }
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


  /* ================= relate/ints.js: integers on a number line that stands up, lies flat, and swings over at zero (the Integers series) =================
     After stage.js, bits.js, steps.js and parts.js.
       the line   lineI(b, r, t, o) the frame: b the room, r = [a, b] the numbers at its ends, t from 0 (upright) to 1 (flat). F.P(v, off) the point beside v: off > 0 is the side the
                  numbers are on (right of an upright line, under a flat one), off < 0 the side for things and cards. F.V(p) the number level with a point. nlI draws it: st the marks,
                  nb the numbers (a step, a list or a function), turning keeps every mark and number on its own place; no, zo and z0 fade the numbers, zero and its number
       on it      armI an arrow from zero (its length is the size, the way it points is the direction) · pinI a number on a card, joined to its place · archI v going over zero to −v
       words      CTX the six situations: temp, sea, lift, bank, golf, time. Each has its zero, its two directions, and how a number (f for the page, ft for the board), a size and a comparison are said
       numbers    symR(m) an even range that holds ±m · stepI(F) how often a number fits beside the line, tickI(F) a mark · zoomR closing in on part of the line · IN a number in the text, never broken from its sign · oppV(v) the opposite */
  const IN = v => `<span class="nw">${vs(v)}</span>`, oppV = v => v === 0 ? 0 : -v, absI = Math.abs, wayW = v => v > 0 ? "positive" : v < 0 ? "negative" : "zero", LTGT = (a, b) => a < b ? "&lt;" : a > b ? "&gt;" : "=", ltgt = (a, b) => a < b ? "<" : a > b ? ">" : "=";
  const plU = (n, one, many) => `${vs(n)}\u00a0${n === 1 ? one : many}`;
  const CTX = {
    temp:{ t:"Temperature", zero:"0°C", z2:"zero", up:"Above zero", dn:"Below zero", u1:"degree", ft:v => vs(v) + "°C", size:n => plU(n, "degree", "degrees"), more:"warmer", less:"colder", mst:"warmest", lst:"coldest", what:"temperature" },
    sea:{ t:"Sea level", zero:"sea level", z2:"sea level", up:"Above sea level", dn:"Below sea level", u1:"m", ft:v => vs(v) + "\u00a0m", size:n => `${vs(n)}\u00a0m`, more:"higher", less:"lower", mst:"highest", lst:"lowest", what:"height" },
    lift:{ t:"In a lift", zero:"the ground floor", z2:"the ground floor", up:"Above the ground floor", dn:"Below the ground floor", u1:"floor", ft:v => "floor\u00a0" + vs(v), size:n => plU(n, "floor", "floors"), more:"higher", less:"lower", mst:"highest", lst:"lowest", what:"floor" },
    bank:{ t:"Money", zero:"$0", z2:"$0", up:"Money to spend", dn:"Money owed", u1:"$1", ft:v => money(v), size:n => `$${vs(n)}`, more:"has more money", less:"has less money", mst:"most money", lst:"least money", what:"balance" },
    golf:{ t:"Golf", zero:"par", z2:"par", up:"Over par", dn:"Under par", u1:"shot", ft:v => vs(v), size:n => plU(n, "shot", "shots"), more:"took more shots", less:"took fewer shots", mst:"most shots", lst:"fewest shots", what:"score" },
    time:{ t:"A rocket launch", zero:"lift-off", z2:"lift-off", up:"After lift-off", dn:"Before lift-off", u1:"second", ft:v => vs(v) + "\u00a0s", size:n => plU(n, "second", "seconds"), more:"later", less:"earlier", mst:"latest", lst:"earliest", what:"time", flat:true }
  };
  Object.values(CTX).forEach(c => { c.f = v => `<span class="nw">${c.ft(v)}</span>`; });
  const symR = m => { const M = [6, 8, 10, 12, 15, 20, 25, 30, 40, 50, 60, 80, 100, 120, 150, 200, 250, 300, 400, 500, 600, 800, 1000, 1200].find(x => x >= m * 1.02) || Math.ceil(m * 1.1 / 100) * 100; return [-M, M]; };
  /* closing in on part of the line: t from 0 (all of it) to 1, at an even rate of zoom */
  function zoomR(w0, w1, t){ if(!w1 || t <= 0) return w0; if(t >= 1) return w1; const a = w0[1] - w0[0], z = w1[1] - w1[0], w = a * Math.pow(z / a, t), l = lerp(w0[0], w1[0], (a - w) / (a - z || 1)); return [l, l + w]; }
  const STEPS_I = [1, 2, 5, 10, 20, 25, 50, 100, 200, 250, 500];

  function lineI(b, r, t, o){
    o = o || {}; const u = G.u, e = t, L0 = Math.max(60, b.h - u * 2.6), L1 = Math.max(60, b.w - u * 3), n = r[1] - r[0], s = lerp(L0 / n, L1 / n, e), th = e * Math.PI / 2, d = [Math.sin(th), -Math.cos(th)], m = [Math.cos(th), Math.sin(th)], c = (r[0] + r[1]) / 2;
    const C0 = [b.x + b.w * (o.fx == null ? .5 : o.fx), b.y + b.h / 2], C1 = [b.x + b.w / 2, b.y + b.h * (o.fy == null ? .56 : o.fy)], C = lerp2(C0, C1, e), Z = [C[0] - d[0] * c * s, C[1] - d[1] * c * s];
    return { Z, d, m, s, t:e, a:r[0], b:r[1], s0:L0 / n, s1:L1 / n, box:b, P:(v, off) => [Z[0] + d[0] * v * s + m[0] * (off || 0), Z[1] + d[1] * v * s + m[1] * (off || 0)], V:p => ((p[0] - Z[0]) * d[0] + (p[1] - Z[1]) * d[1]) / s, off:p => (p[0] - Z[0]) * m[0] + (p[1] - Z[1]) * m[1] };
  }
  /* how often a number fits beside the line: for the way it lies now, or for both ways when it is going to turn */
  function stepI(F, o){ o = o || {}; const fs = o.fs || G.u * .92, w = Math.max(txW(vs(F.a), fs), txW(vs(F.b), fs)), up = F.t < 1 || o.both, fl = F.t > 0 || o.both; return STEPS_I.find(k => (!up || k * F.s0 >= fs * 1.3) && (!fl || k * F.s1 >= w + fs * .55) && (!o.of || k % o.of === 0)) || STEPS_I[STEPS_I.length - 1]; }
  const tickI = (F, k) => [1, 2, 5, 10, 20, 50, 100].find(x => x >= (k || 1) && x * Math.min(F.s0, F.s1) >= 5) || 100;
  /* where the middle of a word goes, so that it clears the line whichever way the line lies */
  const sideI = (F, v, h, fs, off, cls) => { const w = txW(h, fs, cls), g = off < 0 ? -1 : 1, k = absI(off), p = F.P(v, g * lerp(k + w / 2, k + fs * .5, F.t)); return [p[0], p[1] + fs * .34]; };
  function nlI(sp, key, F, o){
    o = o || {}; const u = G.u, op = o.o == null ? 1 : o.o, fs = o.fs || u * .92, st = o.st || 1, nb = o.nb == null ? stepI(F) : o.nb, L = [], q = (v, z) => { const a = F.P(v, -z), c = F.P(v, z); return `M${f1(a[0])} ${f1(a[1])}L${f1(c[0])} ${f1(c[1])}`; }, e0 = F.P(F.a - u * .85 / F.s), e1 = F.P(F.b + u * .85 / F.s);
    const on = typeof nb === "function" ? nb : Array.isArray(nb) ? v => nb.includes(v) : v => nb > 0 && isInt(v / nb); let mi = "", ma = "";
    for(let i = Math.ceil(F.a / st - 1e-9); i * st <= F.b + 1e-9; i++){ const v = i * st; if(v === 0) continue; if(on(v)){ L.push(v); ma += q(v, u * .46); } else mi += q(v, u * .27); }
    if(Array.isArray(nb)) nb.forEach(v => { if(v && !L.includes(v)){ L.push(v); ma += q(v, u * .46); } });
    const tip = (p, g) => { const h = u * .62, w = u * .34; return `M${f1(p[0] + g * F.d[0] * h)} ${f1(p[1] + g * F.d[1] * h)}L${f1(p[0] + F.m[0] * w)} ${f1(p[1] + F.m[1] * w)}L${f1(p[0] - F.m[0] * w)} ${f1(p[1] - F.m[1] * w)}Z`; };
    sp.push(rawS(key, `<path class="tk" d="${mi || "M0 0"}" stroke="${COL.soft}" stroke-width="1.6" fill="none"/><path class="tk" d="${ma || "M0 0"}" stroke="${COL.line}" stroke-width="2.3" fill="none"/><line x1="${f1(e0[0])}" y1="${f1(e0[1])}" x2="${f1(e1[0])}" y2="${f1(e1[1])}" stroke="${COL.line}" stroke-width="3"/><path d="${tip(e1, 1)}${tip(e0, -1)}" fill="${COL.line}"/>`, { z:1, o:op, lines:[{ x1:e0[0], y1:e0[1], x2:e1[0], y2:e1[1] }] }));
    const no = o.no == null ? 1 : o.no, lab = o.lab || vs, zo = o.zo == null ? 1 : o.zo;
    const in0 = F.a <= 0 && F.b >= 0; if(in0) sp.push(rawS(key + "z", `<path class="tk" d="${q(0, u * .72)}" stroke="${COL.ink}" stroke-width="4" stroke-linecap="round"/>`, { z:1, o:op * zo }));
    /* av: [[v, words, opacity], …] cards that sit among the numbers. A number they cover gives way */
    const under = (v, w) => 1 - Math.max(0, ...(o.av || []).map(([x, h, z]) => absI(x - v) * F.s < lerp(fs * 1.55, (txW(h, u * 1.18) + w) / 2 + u * .5, F.t) ? z == null ? 1 : z : 0));
    L.concat(in0 ? [0] : []).forEach(v => { const h = lab(v), z = v === 0, f = z ? fs * 1.12 : fs, p = sideI(F, v, h, f, u * .78), gv = under(v, txW(h, f)); if(gv <= .02) return; sp.push(txS(key + "n" + v, p[0], p[1], h, { fs:f, c:z ? COL.ink : COL.muted, fix:true, own:true, z:2, o:op * gv * (z ? zo * (o.z0 == null ? 1 : o.z0) : no) })); });
  }
  /* an arrow from zero to v, beside the line. part: how much of it is there; lab: what is written beside it */
  function armI(sp, key, F, v, off, c, o){
    o = o || {}; const part = o.part == null ? 1 : o.part, op = o.o == null ? 1 : o.o; if(!v || part <= .01 || op <= .01) return; const a = F.P(0, off), z = F.P(v * part, off);
    sp.push(linS(key, a, z, c, { sw:o.sw || Math.max(3.4, G.u * .26), h0:false, z:2, o:op }));
    if(o.lab){ const fs = o.fs || G.u * 1.02, p = sideI(F, v * part / 2, plain(o.lab), fs, off + (off < 0 ? -1 : 1) * G.u * .42, "ui"); sp.push(txS(key + "t", p[0], p[1], o.lab, { fs, c, cls:"ui", fix:!o.alts, own:true, z:3, o:op * (o.lo == null ? 1 : o.lo) })); }
  }
  /* a number on a card, joined to its place on the line. lv: how far out it sits (0, 1, 2) */
  const pinW = (h, fs, cls) => txW(h, fs, cls) + fs * .9, pinF = o => (o && o.fs) || G.u * 1.18;
  function pinAt(F, v, h, o){ o = o || {}; const fs = pinF(o), w = pinW(h, fs, o.cls), hh = fs * 1.55, g = o.gap == null ? G.u * 1.25 : o.gap, lv = o.lv || 0, st = lerp(w + G.u * .5, hh + G.u * .4, F.t), off = o.at == null ? g + lerp(w, hh, F.t) / 2 + lv * st : o.at; return { p:F.P(v, -off), w, h:hh, fs, off }; }
  function pinI(sp, key, F, v, h, c, o){
    o = o || {}; const op = o.o == null ? 1 : o.o; if(op <= .01) return null; const Q = pinAt(F, v, h, o), p = o.p || Q.p, q = F.P(v), dv = [q[0] - p[0], q[1] - p[1]], k = Math.min(1, Math.min(Q.w / 2 / Math.max(1e-6, absI(dv[0])), Q.h / 2 / Math.max(1e-6, absI(dv[1])))), a = [p[0] + dv[0] * k, p[1] + dv[1] * k];
    if(o.stem !== 0) sp.push(lnS(key + "s", a, q, c, { sw:2.2, z:2, o:op * (o.stem == null ? 1 : o.stem), dash:o.dash }), dotS(key + "d", q, c, G.u * .3, { z:3, o:op * (o.stem == null ? 1 : o.stem) }));
    sp.push(rawS(key + "b", `<rect x="${f1(p[0] - Q.w / 2)}" y="${f1(p[1] - Q.h / 2)}" width="${f1(Q.w)}" height="${f1(Q.h)}" rx="${f1(Q.h * .26)}" fill="${o.f || "#fff"}" stroke="${o.sc || c}" stroke-width="${o.sel ? 3.6 : 2.3}"${o.dash ? ` stroke-dasharray="${o.dash}"` : ""}/>`, { z:3, o:op, keep:{ x0:p[0] - Q.w / 2, x1:p[0] + Q.w / 2, y0:p[1] - Q.h / 2, y1:p[1] + Q.h / 2 } }), txS(key + "t", p[0], p[1] + Q.fs * .34, h, { fs:Q.fs, c, cls:o.cls, halo:false, fix:true, own:true, z:4, o:op }));
    return { x:p[0], y:p[1], w:Q.w, h:Q.h, tip:q };
  }
  /* two pins that would touch: the one further out goes to the next row */
  const apartI = (F, a, b, wa, wb, fs) => absI(a - b) * F.s < lerp(fs * 1.8, (wa + wb) / 2 + G.u * .3, F.t);
  /* v goes over zero to −v, a part t of the way. The arch is as wide as the trip and no taller than the room */
  function archP(F, v, t, room){ const A = Math.PI * t, w = absI(v), h = Math.min(w * F.s, room); return F.P(v * Math.cos(A), -h * Math.sin(A)); }
  function archI(sp, key, F, v, t, c, room, o){
    o = o || {}; if(!v || t <= .005) return; const P = []; for(let i = 0; i <= 30; i++) P.push(archP(F, v, t * i / 30, room)); sp.push(plS(key, P, c, { sw:2.4, dash:"7 6", z:1, soft:true, o:o.o == null ? .75 : o.o }));
    if(t < .995) sp.push(dotS(key + "d", P[30], c, G.u * .32, { z:4 })); else sp.push(dotS(key + "e", F.P(-v), c, G.u * .3, { z:3 }));
  }
  const archRoom = F => Math.max(G.u * 2, lerp(Math.min(F.Z[0] - F.box.x, F.box.w * .46), F.Z[1] - F.box.y, F.t) - G.u * .9);
  /* equal jumps along the line, each with what it is worth. part: how many of them are there yet */
  function hopsI(sp, key, F, from, step, n, c, part, lab){
    const h = Math.min(absI(step) * F.s * .5, G.u * 1.5), fs = G.u * .82, T = n * (part == null ? 1 : part); let d = ""; const A = v => { const p = F.P(v); return `${f1(p[0])} ${f1(p[1])}`; };
    for(let i = 0; i < n; i++){ const t = clamp(T - i, 0, 1); if(t <= 0) break; const a = from + i * step, z = a + step * t, m = F.P((a + z) / 2, -h * 1.9 * Math.min(1, t * 1.2)); d += `M${A(a)}Q${f1(m[0])} ${f1(m[1])} ${A(z)}`; if(lab && t >= 1){ const p = sideI(F, a + step / 2, lab, fs, -h - G.u * .2); if(absI(step) * F.s > lerp(fs * 1.15, txW(lab, fs) + 4, F.t)) sp.push(txS(key + "t" + i, p[0], p[1], lab, { fs, c, fix:true, own:true, z:3 })); } }
    if(d) sp.push(rawS(key, `<path d="${d}" fill="none" stroke="${c}" stroke-width="2.6" stroke-linecap="round"/>`, { z:2 }));
  }
  /* from a to b, with how far it is */
  function spanI(sp, key, F, a, b, off, c, lab, o){
    o = o || {}; const op = o.o == null ? 1 : o.o, part = o.part == null ? 1 : o.part; if(op <= .01 || part <= .01) return; const z = lerp(a, b, part), e = G.u * .42, A = F.P(a, off - e), B = F.P(a, off + e), C = F.P(z, off - e), D = F.P(z, off + e);
    sp.push(lnS(key, F.P(a, off), F.P(z, off), c, { sw:2.8, z:2, o:op }), lnS(key + "a", A, B, c, { sw:2.8, z:2, o:op }), lnS(key + "b", C, D, c, { sw:2.8, z:2, o:op }));
    if(lab){ const fs = o.fs || G.u * 1.12, p = sideI(F, (a + z) / 2, plain(lab), fs, off + (off < 0 ? -1 : 1) * G.u * .5, "ui"); sp.push(txS(key + "t", p[0], p[1], lab, { fs, c, cls:"ui", fix:true, own:true, z:3, o:op * (o.lo == null ? 1 : o.lo) })); }
  }


  /* ================= relate/places.js: the places an integer can be, beside an upright line (the Integers series) =================
     After ints.js.  ICON[name](x, y, u) small drawings: boat, gull, kite, fish, diver, lift · placeS(sp, c, F, v, o) the sea, a thermometer, a building or money beside the line F (lineI);
     v where the mercury or the bar has got to; it fades as the line turns on its side · AO(c) how far from the line an arrow should sit, so that it clears the place */
  const ICON = {
    boat:(x, y, u) => `<path d="M${f1(x)} ${f1(y - .2 * u)}V${f1(y - 2.9 * u)}L${f1(x + 1.5 * u)} ${f1(y - .75 * u)}H${f1(x)}" fill="#fff" stroke="#334155" stroke-width="1.8" stroke-linejoin="round"/><path d="M${f1(x - 1.7 * u)} ${f1(y - .4 * u)}H${f1(x + 1.7 * u)}Q${f1(x + 1.3 * u)} ${f1(y + .55 * u)} ${f1(x + .8 * u)} ${f1(y + .55 * u)}H${f1(x - .9 * u)}Q${f1(x - 1.4 * u)} ${f1(y + .5 * u)} ${f1(x - 1.7 * u)} ${f1(y - .4 * u)}Z" fill="#f97316" stroke="#7c2d12" stroke-width="1.8" stroke-linejoin="round"/>`,
    gull:(x, y, u) => `<path d="M${f1(x - 1.5 * u)} ${f1(y - .35 * u)}Q${f1(x - .8 * u)} ${f1(y - 1.15 * u)} ${f1(x)} ${f1(y)}Q${f1(x + .8 * u)} ${f1(y - 1.15 * u)} ${f1(x + 1.5 * u)} ${f1(y - .35 * u)}" fill="none" stroke="#334155" stroke-width="${f1(u * .28)}" stroke-linecap="round" stroke-linejoin="round"/>`,
    kite:(x, y, u) => `<path d="M${f1(x)} ${f1(y - 1.3 * u)}L${f1(x + .9 * u)} ${f1(y)}L${f1(x)} ${f1(y + 1.1 * u)}L${f1(x - .9 * u)} ${f1(y)}Z" fill="#fb7185" stroke="#9f1239" stroke-width="1.8" stroke-linejoin="round"/><path d="M${f1(x)} ${f1(y - 1.3 * u)}V${f1(y + 1.1 * u)}M${f1(x - .9 * u)} ${f1(y)}H${f1(x + .9 * u)}" stroke="#9f1239" stroke-width="1.4"/>`,
    fish:(x, y, u) => `<path d="M${f1(x - 1.5 * u)} ${f1(y)}Q${f1(x - .5 * u)} ${f1(y - .95 * u)} ${f1(x + .7 * u)} ${f1(y)}L${f1(x + 1.5 * u)} ${f1(y - .65 * u)}V${f1(y + .65 * u)}L${f1(x + .7 * u)} ${f1(y)}Q${f1(x - .5 * u)} ${f1(y + .95 * u)} ${f1(x - 1.5 * u)} ${f1(y)}Z" fill="#fdba74" stroke="#9a3412" stroke-width="1.8" stroke-linejoin="round"/><circle cx="${f1(x - .85 * u)}" cy="${f1(y - .12 * u)}" r="${f1(u * .13)}" fill="#431407"/>`,
    diver:(x, y, u) => `<g stroke="#0f172a" stroke-width="1.6" stroke-linejoin="round" stroke-linecap="round"><path d="M${f1(x + .35 * u)} ${f1(y)}L${f1(x + 1.5 * u)} ${f1(y - .3 * u)}L${f1(x + 2 * u)} ${f1(y - .75 * u)}M${f1(x + .35 * u)} ${f1(y + .15 * u)}L${f1(x + 1.5 * u)} ${f1(y + .4 * u)}L${f1(x + 2.1 * u)} ${f1(y + .3 * u)}" fill="none" stroke="#1e293b" stroke-width="${f1(u * .34)}"/><rect x="${f1(x - .75 * u)}" y="${f1(y - .72 * u)}" width="${f1(1.15 * u)}" height="${f1(.42 * u)}" rx="${f1(.2 * u)}" fill="#facc15"/><rect x="${f1(x - .8 * u)}" y="${f1(y - .36 * u)}" width="${f1(1.4 * u)}" height="${f1(.72 * u)}" rx="${f1(.34 * u)}" fill="#334155"/><circle cx="${f1(x - 1.2 * u)}" cy="${f1(y - .06 * u)}" r="${f1(.5 * u)}" fill="#fcd9b6"/><rect x="${f1(x - 1.72 * u)}" y="${f1(y - .28 * u)}" width="${f1(.6 * u)}" height="${f1(.36 * u)}" rx="${f1(.1 * u)}" fill="#7dd3fc"/></g>`,
    lift:(x, y, u) => `<rect x="${f1(x - .95 * u)}" y="${f1(y - .8 * u)}" width="${f1(1.9 * u)}" height="${f1(1.6 * u)}" rx="${f1(.16 * u)}" fill="#fde68a" stroke="#92400e" stroke-width="2"/><path d="M${f1(x)} ${f1(y - .8 * u)}V${f1(y + .8 * u)}" stroke="#92400e" stroke-width="1.8"/>`
  };
  /* c the situation, v where the mercury or the bar has got to. It belongs to the upright line, and fades as the line turns */
  function placeS(sp, c, F, v, o){
    const u = G.u, op = (o == null ? 1 : o) * (1 - seg(F.t, 0, .35)); if(op <= .01 || !["sea", "temp", "lift", "bank"].includes(c)) return; const top = F.P(F.b)[1] - u * .5, bot = F.P(F.a)[1] + u * .5, y0 = F.Z[1], xl = Math.max(F.box.x + 1, F.Z[0] - u * 9.5), xr = Math.min(F.box.x + F.box.w - 1, F.Z[0] + u * 4.6), W = xr - xl; let s = "";
    if(c === "sea"){ const n = Math.max(3, Math.round(W / (u * 2.4))), w = W / n; let d = `M${f1(xl)} ${f1(y0)}`; for(let i = 0; i < n; i++) d += `q${f1(w / 4)} ${f1(-u * .3)} ${f1(w / 2)} 0t${f1(w / 2)} 0`; s = `<rect x="${f1(xl)}" y="${f1(top)}" width="${f1(W)}" height="${f1(y0 - top)}" rx="${f1(u * .5)}" fill="#f0f9ff"/><rect x="${f1(xl)}" y="${f1(y0)}" width="${f1(W)}" height="${f1(bot - y0)}" rx="${f1(u * .5)}" fill="#bfe3f7"/><rect x="${f1(xl)}" y="${f1(y0 - u * .6)}" width="${f1(W)}" height="${f1(u * .6)}" fill="#f0f9ff"/><rect x="${f1(xl)}" y="${f1(y0)}" width="${f1(W)}" height="${f1(u * .6)}" fill="#bfe3f7"/><path d="${d}" fill="none" stroke="#0284c7" stroke-width="2.6"/>`; }
    if(c === "temp"){ const w = u * .95, x = F.Z[0] - u * 1.35, ty = F.P(F.b)[1] - u * .3, by = F.P(F.a)[1] + u * .35, m = F.P(clamp(v == null ? 0 : v, F.a, F.b))[1], cl = v > 0 ? "#dc2626" : "#2563eb"; s = `<rect x="${f1(x - w / 2)}" y="${f1(ty)}" width="${f1(w)}" height="${f1(by - ty)}" rx="${f1(w / 2)}" fill="#fff" stroke="#94a3b8" stroke-width="2"/>${v == null ? "" : `<rect x="${f1(x - w * .24)}" y="${f1(m)}" width="${f1(w * .48)}" height="${f1(Math.max(0, by - m - w * .3))}" rx="${f1(w * .2)}" fill="${cl}"/>`}`; }
    if(c === "lift"){ const w = Math.min(u * 6.4, F.Z[0] - F.box.x - u * 1.4), x = F.Z[0] - u * 1.2 - w; for(let i = Math.max(F.a, -6); i < Math.min(F.b, 10); i++){ const a = F.P(i + .5)[1], z = F.P(i - .5)[1]; s += `<rect x="${f1(x)}" y="${f1(a)}" width="${f1(w)}" height="${f1(z - a)}" fill="${i < 0 ? "#e7d9c9" : i ? "#eef2ff" : "#fef9c3"}" stroke="#cbd5e1" stroke-width="1.2"/>`; } s += `<path d="M${f1(x - u * .8)} ${f1(F.P(-.5)[1])}H${f1(x + w)}" stroke="#92400e" stroke-width="3"/>`; }
    if(c === "bank" && v){ const w = u * 1.5, x = F.Z[0] - u * 2.2, y = F.P(v)[1]; s = `<rect x="${f1(x)}" y="${f1(Math.min(y, y0))}" width="${f1(w)}" height="${f1(absI(y - y0))}" rx="4" fill="${v > 0 ? "#bbf7d0" : "#fecaca"}" stroke="${v > 0 ? "#16a34a" : "#dc2626"}" stroke-width="2"/>`; }
    if(s) sp.push(rawS("pl", s, { z:0, o:op }));
  }
  const AO = c => c === "temp" ? 2.5 : c === "bank" ? 3.2 : 1.35;   // how far from the line the arrow of the size sits


  /* ================= relate/zpairs.js: adding and subtracting integers as arrows on a flat line, and as tiles under the steps they match (the Integers series) =================
     After ints.js. One tile is one step of the line, and sits right under it: 1s in the top row, −1s in the bottom row. A 1 over a −1 is a zero pair, and on the line it is one step there and one step back.
       numbers    sgZ(v) its sign · colS(v) blue above zero, orange below · filS(v) the same, pale · opZ(q) q.a + q.b or q.a − q.b · shortZ(q) how many zero pairs a subtraction needs, haveZ(q) how many tiles of the right kind are there already · spanZ(q) every place the arrows go
       the room   roomZ(b, r, o) the frame (a lineI) with rows of arrows over the line and tiles under it: o = { arr, til, rows, top, bot }. F.ay(row) and F.ty(row) are the heights of an arrow and of a row of tiles
       pieces     tilesI(sp, key, F, from, to, sign, o) a run of tiles, laid from one number towards another: part how much of it, gh from 0 (there) to 1 (taken out: only a dashed edge), dx, dy, seam a line between runs · ringsI round zero pairs ·
                  arrZ an arrow in a row above the line · turnZ an arrow that turns round on its tail · rowT(sp, key, x, y, [[words, colour, opacity] …], fs) one line of maths, each part with its own colour
       the whole  duoS(sp, F, q, P) a sum at any moment. P = { a1, b1 how much of each number is in, ring zero pairs marked, zp zero pairs put in, tk taken out, fin the answer, arr, til, cap words under the tiles } */
  const sgZ = v => v < 0 ? -1 : v > 0 ? 1 : 0, colS = v => v < 0 ? COL.step : COL.start, filS = v => v < 0 ? "#ffedd5" : "#dbeafe";
  const opZ = q => q.op === "+" ? q.a + q.b : q.a - q.b, haveZ = q => sgZ(q.a) === sgZ(q.b) ? absI(q.a) : 0, shortZ = q => Math.max(0, absI(q.b) - haveZ(q));
  /* a subtraction that is short: the zero pairs go from a to here and back */
  const farZ = q => { const s = sgZ(q.b), n = shortZ(q); return haveZ(q) ? q.a + s * n : q.a - s * n; };
  const spanZ = q => { const P = [0, q.a, opZ(q)]; if(q.op === "-"){ if(shortZ(q)) P.push(farZ(q)); P.push(q.a + q.b); } return [Math.min(...P), Math.max(...P)]; };
  function winZ(lo, hi, least){ const n = hi - lo, p = Math.max(1, Math.round(n * .05)); lo -= p; hi += p; const m = least || 10; while(hi - lo < m) hi - 0 <= 0 - lo ? hi++ : lo--; return [lo, hi]; }
  function roomZ(b, r, o){
    o = o || {}; const u = G.u, s0 = Math.max(60, b.w - u * 3) / (r[1] - r[0]), th = o.til === false ? 0 : clamp(s0 * .92, u * 1.05, u * 1.95), g = u * .3, rows = o.arr === false ? 0 : o.rows || 2, top = o.top == null ? u * 2.7 : o.top, bot = o.bot || 0, up0 = rows ? u * 1.1 + rows * u * 2.05 : u * 1, dn = th ? u * 2.35 + th * 2 + g + u * 1.5 : u * 2.2, T = top + up0 + dn + bot, k = T > b.h && rows ? clamp((b.h - top - dn - bot - u * 1.1) / (rows * u * 2.05), .6, 1) : 1, up = rows ? u * 1.1 + rows * u * 2.05 * k : up0, free = Math.max(0, b.h - top - up - dn - bot), y = b.y + top + up + free * .5;
    const F = lineI(b, r, 1, { fy:(y - b.y) / b.h }); return Object.assign(F, { th, tg:g, k, ay:row => -(u * 1.35 + row * u * 2.05 * k), ty:row => u * 2.35 + row * (th + g), top:b.y + top * .5 + free * .22 });
  }
  function tilesI(sp, key, F, a, z, s, o){
    o = o || {}; const n = absI(z - a), part = o.part == null ? 1 : o.part, op = o.o == null ? 1 : o.o, gh = o.gh || 0; if(n < 1e-6 || part <= .005 || op <= .01 || !F.th) return;
    const d = sgZ(z - a), row = o.row == null ? s > 0 ? 0 : 1 : o.row, h = F.th, y = F.Z[1] + F.ty(row) + (o.dy || 0), c = colS(s), f = filS(s), big = F.s >= 17, each = F.s >= 9, X = v => F.Z[0] + v * F.s + (o.dx || 0); let a1 = "", a2 = "", tx = "";
    const box = (x0, w, oq) => { const i = Math.min(1.6, w * .07); a1 += `<rect class="tz" x="${f1(x0 + i)}" y="${f1(y)}" width="${f1(Math.max(.5, w - 2 * i))}" height="${f1(h)}" rx="${f1(Math.min(h, w) * .2)}"${oq < 1 ? ` opacity="${oq.toFixed(2)}"` : ""}/>`; };
    if(each) for(let i = 0; i < Math.round(n); i++){ const t = clamp(part * n - i, 0, 1); if(t <= 0) break; const L = Math.min(a + d * i, a + d * (i + 1)); box(X(L), F.s, t); if(big && t > .5) tx += `<text class="mt" x="${f1(X(L + .5))}" y="${f1(y + h * .5 + Math.min(h * .5, F.s * .46) * .34)}" font-size="${f1(Math.min(h * .5, F.s * .46))}" text-anchor="middle" fill="${c}">${s < 0 ? MINUS + "1" : "1"}</text>`; }
    else box(X(Math.min(a, a + d * n * part)), n * part * F.s, 1);
    a2 = a1;
    sp.push(rawS(key, `${gh < 1 ? `<g fill="${f}" stroke="${c}" stroke-width="${each ? 1.7 : 2.2}" opacity="${(1 - gh).toFixed(3)}">${a1}</g><g opacity="${(1 - gh).toFixed(3)}">${tx}</g>` : ""}${gh > 0 ? `<g fill="none" stroke="${c}" stroke-width="1.4" stroke-dasharray="3 3" opacity="${(gh * .55).toFixed(3)}">${a2}</g>` : ""}`, { z:2, o:op }));
    if(!each && gh < .5 && n * part * F.s > G.u * 1.6) sp.push(txS(key + "n", X(a + d * n * part / 2), y + h * .5 + G.u * .36, vs(s * Math.round(n * part)), { fs:G.u * 1.02, c, halo:false, fix:true, own:true, z:3, o:op * (1 - gh * 2) }));
  }
  function ringsI(sp, key, F, a, z, o){
    o = o || {}; const op = o.o == null ? 1 : o.o, n = Math.round(absI(z - a)); if(!n || op <= .01 || !F.th) return; const u = G.u, y0 = F.Z[1] + F.ty(0) - u * .22, h = 2 * F.th + F.tg + u * .44, lo = Math.min(a, z), one = F.s >= 14; let d = "";
    for(let i = 0; i < (one ? n : 1); i++){ const x = F.Z[0] + (lo + i) * F.s, w = one ? F.s : n * F.s, g = one ? Math.min(1.2, w * .04) : -2; d += `<rect class="rz" x="${f1(x + g)}" y="${f1(y0)}" width="${f1(w - 2 * g)}" height="${f1(h)}" rx="${f1(Math.min(w * .3, u * .5))}"/>`; }
    sp.push(rawS(key, `<g fill="#ccfbf1" stroke="${COL.tealD}" stroke-width="2.2">${d}</g>`, { z:1, o:op }));
    if(o.cap){ const fs = u * .98, w = txW(o.cap, fs, "ui"), x = clamp(F.Z[0] + (lo + n / 2) * F.s, F.box.x + w / 2 + 2, F.box.x + F.box.w - w / 2 - 2); sp.push(txS(key + "t", x, y0 + h + u * 1.12, o.cap, { fs, c:COL.tealD, cls:"ui", fix:true, own:true, o:op })); }
  }
  /* from x0 to x1 in a row above the line */
  function arrZ(sp, key, F, x0, x1, row, c, o){
    o = o || {}; const part = o.part == null ? 1 : o.part, op = o.o == null ? 1 : o.o; if(x0 === x1 || part <= .01 || op <= .01) return; const u = G.u, off = typeof row === "number" ? F.ay(row) : row[0], x = lerp(x0, x1, part), a = F.P(x0, off), z = F.P(x, off);
    if(o.drop !== false) sp.push(lnS(key + "d", F.P(x, off), F.P(x, -u * .3), "#94a3b8", { sw:1.6, dash:"2 4", z:1, o:op * .8 }));
    sp.push(linS(key, a, z, c, { sw:o.sw || Math.max(3.2, u * .24), h0:false, dash:o.dash, z:2, o:op }), dotS(key + "o", a, c, u * .2, { z:2, o:op }));
    if(o.lab){ const fs = o.fs || u * 1.05, w = txW(o.lab, fs), m = clamp((a[0] + z[0]) / 2, F.box.x + w / 2, F.box.x + F.box.w - w / 2); sp.push(txS(key + "t", m, a[1] - u * .42, o.lab, { fs, c, fix:true, own:true, z:3, o:op * (o.lo == null ? 1 : o.lo) })); }
  }
  /* an arrow of v that stands at x turns round on its tail: t from 0 (v) to 1 (−v) */
  function turnZ(sp, key, F, x, v, t, row, o){
    o = o || {}; const u = G.u, off = F.ay(row), A = Math.PI * t, w = absI(v) * F.s, h = Math.min(w, o.room || u * 5), a = F.P(x, off), z = [a[0] + sgZ(v) * w * Math.cos(A), a[1] - h * Math.sin(A)], c = mixC(colS(v), colS(-v), seg(t, .35, .65)), P = []; for(let i = 0; i <= 24; i++){ const B = A * i / 24; P.push([a[0] + sgZ(v) * w * Math.cos(B), a[1] - h * Math.sin(B)]); }
    if(t > .02) sp.push(plS(key + "p", P, "#94a3b8", { sw:2, dash:"3 6", z:1, soft:true, o:.8 })); sp.push(linS(key, a, z, c, { sw:Math.max(3.2, u * .24), h0:false, z:3 }), dotS(key + "o", a, c, u * .24, { z:3 }));
    return { a, z, c };
  }
  function rowT(sp, key, x, y, L, fs, o){
    o = o || {}; const g = fs * .26, W = L.map(z => txW(z[0], fs, z[3])), w = W.reduce((a, v) => a + v, 0) + g * (L.length - 1); let at = x - w / 2; const B = [];
    L.forEach((z, i) => { const c = at + W[i] / 2; if((z[2] == null ? 1 : z[2]) > .01) sp.push(txS(key + i, c, y, z[0], { fs, c:z[1] || COL.ink, cls:z[3], fix:true, own:true, z:3, o:(z[2] == null ? 1 : z[2]) * (o.o == null ? 1 : o.o) })); B.push({ x:c, y, w:W[i] }); at += W[i] + g; }); return B;
  }

  /* ---------------- a sum at any moment ---------------- */
  function duoS(sp, F, q, P){
    const u = G.u, { a, b, op } = q, r = opZ(q), s1 = sgZ(a), s2 = sgZ(b), A = P.arr !== false, T = P.til !== false, f = P.fin || 0, a1 = P.a1 == null ? 1 : P.a1, b1 = P.b1 || 0, zp = P.zp || 0, tk = P.tk || 0, rg = P.ring || 0, dim = 1 - .62 * f, K = P.key || "";
    /* two runs end to end, that go in one after the other */
    const run2 = (key, x0, xm, x1, s, part, g0, g1, o) => { const n0 = absI(xm - x0), n1 = absI(x1 - xm), t = part * (n0 + n1); if(n0) tilesI(sp, K + key + "0", F, x0, xm, s, Object.assign({ part:clamp(t / n0, 0, 1), gh:g0 }, o)); if(n1) tilesI(sp, K + key + "1", F, xm, x1, s, Object.assign({ part:clamp((t - n0) / n1, 0, 1), gh:g1 }, o)); };
    if(op === "+"){
      const p = s1 * s2 < 0 ? Math.min(absI(a), absI(b)) : 0;
      if(T){ if(p) ringsI(sp, K + "rg", F, a, a - s1 * p, { o:rg * (1 - f * .75), cap:P.cap === false ? "" : `${p} zero ${p === 1 ? "pair" : "pairs"}` }); run2("ta", 0, a - s1 * p, a, s1, a1, 0, f); run2("tb", a, a + s2 * p, a + b, s2, b1, f, 0); }
      if(A){ arrZ(sp, K + "aa", F, 0, a, 0, colS(a), { part:a1, lab:vs(a), lo:seg(a1, .6, 1), o:dim }); arrZ(sp, K + "ab", F, a, a + b, 1, colS(b), { part:b1, lab:vs(b), lo:seg(b1, .6, 1), o:dim }); }
    } else {
      const n = shortZ(q), hv = haveZ(q), m = farZ(q);
      if(!n){
        if(T){ run2("ta", 0, r, a, s1, a1, 0, tk); if(P.mark && r !== a) markI(sp, K + "mk", F, r, a, s1, P.mark * (1 - tk)); }
        if(A){ arrZ(sp, K + "aa", F, 0, tk > 0 ? lerp(a, r, tk) : a, 0, colS(a), { part:a1, lab:tk < .5 ? vs(a) : r ? vs(r) : "", lo:tk > 0 ? absI(tk - .5) * 2 : seg(a1, .6, 1), o:r === 0 && tk > .9 ? 0 : 1 }); if(tk > 0) arrZ(sp, K + "at", F, r, a, 1, colS(b), { dash:"6 5", lab:P.out || "", o:tk * .75, drop:false }); }
      } else {
        const stay = -s2, go = hv ? 1 : 0, sl = go ? seg(tk, .45, 1) : 0, gt = go ? seg(tk, 0, .5) : tk, o1 = seg(zp, 0, .5), o2 = seg(zp, .5, 1);
        if(T){
          if(zp > 0) ringsI(sp, K + "rg", F, a, m, { o:seg(zp, .7, 1) * (1 - seg(tk, 0, .3)), cap:P.cap === false ? "" : `${n} zero ${n === 1 ? "pair" : "pairs"}` });
          if(a) tilesI(sp, K + "ta", F, 0, a, s1, { part:a1, gh:go ? gt : 0 });
          if(P.mark && hv) markI(sp, K + "mk", F, 0, a, s1, P.mark * (1 - gt));
          tilesI(sp, K + "to", F, a, m, go ? s2 : stay, { part:o1, gh:go ? gt : 0 });
          tilesI(sp, K + "tk", F, m, a, go ? stay : s2, { part:o2, gh:go ? 0 : gt, dx:-m * F.s * sl });
        }
        if(A){
          if(a) arrZ(sp, K + "aa", F, 0, a, 0, colS(a), { part:a1, lab:vs(a), lo:seg(a1, .6, 1) * (go ? 1 - gt * .4 : 1), dash:go && gt > .5 ? "6 5" : "", o:go ? 1 - gt * .55 : 1 });
          arrZ(sp, K + "ao", F, a, m, 1, colS(go ? s2 : stay), { part:o1, lab:vs((go ? s2 : stay) * n), lo:seg(o1, .6, 1), dash:go && gt > .5 ? "6 5" : "", o:go ? 1 - gt * .55 : 1 });
          const d = -m * sl; arrZ(sp, K + "ak", F, m + d, a + d, [lerp(F.ay(2), F.ay(0), sl)], colS(go ? stay : s2), { part:o2, lab:vs((go ? stay : s2) * n), lo:seg(o2, .6, 1), dash:!go && gt > .5 ? "6 5" : "", o:go ? 1 : 1 - gt * .55 });
        }
      }
    }
    if(f > 0){ if(r) sp.push(linS(K + "rs", F.P(0), F.P(r * f), COL.ans, { sw:Math.max(5, u * .34), h0:false, z:3 })); sp.push(dotS(K + "rd", F.P(r * f), COL.ans, u * .36, { z:4, o:seg(f, .3, .8) })); const h = vs(r), fs = u * 1.28, p = sideI(F, r, h, fs, u * .72); sp.push(txS(K + "rn", p[0], p[1], h, { fs, c:COL.ans, bg:"#dcfce7", bc:COL.ans, fix:true, own:true, z:4, o:seg(f, .6, 1) })); }
  }
  /* the tiles that could be taken out, marked */
  function markI(sp, key, F, a, z, s, op){ if(op <= .01 || !F.th || a === z) return; const u = G.u, lo = Math.min(a, z), y = F.Z[1] + F.ty(s > 0 ? 0 : 1); sp.push(rawS(key, `<rect x="${f1(F.Z[0] + lo * F.s - 2)}" y="${f1(y - 3)}" width="${f1(absI(z - a) * F.s + 4)}" height="${f1(F.th + 6)}" rx="${f1(u * .4)}" fill="none" stroke="${COL.live}" stroke-width="3" stroke-dasharray="7 5"/>`, { z:3, o:op })); }


  /* ================= relate/groups.js: multiplying and dividing integers as groups, two ways at once (the Integers series) =================
     After zpairs.js. m groups of n are m arrows of n, end to end above a flat number line, and m trays of tiles under it. A minus sign on the m says the other way:
     the whole line of arrows turns round at zero, or m groups are taken out of zero pairs. Both end at the same place.
       trainZ(sp, key, F, m, n, o) m arrows of n end to end (m counts them, so it is never below zero): x0 where they start, part how many are there (0 to m), turn from 0 to 1 the whole line turning round at zero, gh(i) from 0 to 1 an arrow that has been taken out, cap words above them
       trayI(sp, key, F, m, n, o)  m groups of tiles of n in trays: x0, part, box how clearly the trays show, gh(i), cap words under them
       outT, outA                  k groups of n taken out of nothing, as tiles and as arrows: P = { zp the zero pairs go in, bx the trays, tk they are taken out }
       ansI                        the answer on the line */
  const grpW = k => k === 1 ? "group" : "groups";
  function trainZ(sp, key, F, m, n, o){
    o = o || {}; const u = G.u, part = o.part == null ? m : o.part, op = o.o == null ? 1 : o.o, t = o.turn || 0, x0 = o.x0 || 0; if(!n || part <= .01 || op <= .01) return;
    const off = F.ay(o.row || 0), W = absI(m * n) * F.s, h = Math.min(W, o.room || u * 4), A = Math.PI * t, c = t > 0 ? mixC(colS(n), colS(-n), seg(t, .35, .65)) : colS(n), z0 = F.P(0, off), fs = o.fs || u * 1.05;
    const P = x => t <= 0 ? F.P(x, off) : [z0[0] + x * F.s * Math.cos(A), z0[1] - absI(x * F.s) / W * h * Math.sin(A)], still = t <= 0 || t >= 1, lab = vs(t >= 1 ? -n : n), fit = absI(n) * F.s > txW(lab, fs) + u * .45;
    if(t > .02 && t < 1){ const Q = []; for(let i = 0; i <= 30; i++){ const B = A * i / 30; Q.push([z0[0] + m * n * F.s * Math.cos(B), z0[1] - h * Math.sin(B)]); } sp.push(plS(key + "p", Q, "#94a3b8", { sw:2, dash:"3 6", z:1, soft:true, o:.8 * op })); }
    for(let i = 0; i < m; i++){
      const p = clamp(part - i, 0, 1); if(p <= .01) break; const a = P(x0 + i * n), z = P(x0 + (i + p) * n), g = o.gh ? o.gh(i) : 0, oo = op * (1 - .6 * g) * (o.dim == null ? 1 : o.dim);
      sp.push(linS(key + i, a, z, c, { sw:Math.max(3.2, u * .24), h0:false, dash:g > .5 || o.dash ? "6 5" : "", z:t > 0 ? 3 : 2, o:oo }), dotS(key + "o" + i, a, c, u * .2, { z:t > 0 ? 3 : 2, o:oo }));
      if(fit && still && o.lab !== false) sp.push(txS(key + "t" + i, (a[0] + z[0]) / 2, a[1] - u * .42, lab, { fs, c, fix:true, own:true, z:3, o:oo * seg(p, .6, 1) }));
    }
    if(still && o.drop !== false){ const e = P(x0 + Math.min(part, m) * n); sp.push(lnS(key + "d", e, [e[0], F.Z[1] - u * .3], "#94a3b8", { sw:1.6, dash:"2 4", z:1, o:op * .8 })); }
    if(o.cap && still){ const e0 = P(x0)[0], e1 = P(x0 + m * n)[0], f = u * .98, w = txW(o.cap, f, "ui"), c0 = (e0 + e1) / 2, x = clamp(x0 ? c0 : c0 < z0[0] ? Math.min(c0, z0[0] - w / 2 - u * .5) : Math.max(c0, z0[0] + w / 2 + u * .5), F.box.x + w / 2 + 2, F.box.x + F.box.w - w / 2 - 2); sp.push(txS(key + "c", x, z0[1] - u * (fit ? 1.75 : .7), o.cap, { fs:f, c, cls:"ui", fix:true, own:true, z:3, o:op * (o.co == null ? 1 : o.co) })); }
  }
  function trayI(sp, key, F, m, n, o){
    o = o || {}; const u = G.u, part = o.part == null ? m : o.part, op = o.o == null ? 1 : o.o, x0 = o.x0 || 0, bx = o.box == null ? 1 : o.box, s = sgZ(n), row = o.row == null ? s > 0 ? 0 : 1 : o.row; if(!n || !F.th || part <= .01 || op <= .01) return;
    const y = F.Z[1] + F.ty(row), pd = u * .2; let live = 0;
    for(let i = 0; i < m; i++){
      const p = clamp(part - i, 0, 1), g = o.gh ? o.gh(i) : 0, a = x0 + i * n, z = a + n; if(p <= .005) break; tilesI(sp, key + i, F, a, z, s, { part:p, gh:g, row, o:op });
      const b = bx * seg(p, .5, 1) * (1 - g) * op; live = Math.max(live, bx * seg(p, .5, 1) * op); if(b > .01){ const gp = Math.min(2.4, absI(n) * F.s * .06), x = F.Z[0] + Math.min(a, z) * F.s + gp; sp.push(rawS(key + "b" + i, `<rect class="tray" x="${f1(x)}" y="${f1(y - pd)}" width="${f1(absI(n) * F.s - 2 * gp)}" height="${f1(F.th + 2 * pd)}" rx="${f1(Math.min(u * .5, absI(n) * F.s * .2))}" fill="none" stroke="${COL.live}" stroke-width="2.8"/>`, { z:3, o:b })); }
    }
    if(o.cap && live > .01){ const f = u * .98, w = txW(o.cap, f, "ui"), x = clamp(F.Z[0] + (x0 + m * n / 2) * F.s, F.box.x + w / 2 + 2, F.box.x + F.box.w - w / 2 - 2); sp.push(txS(key + "c", x, F.Z[1] + F.ty(1) + F.th + u * 1.45, o.cap, { fs:f, c:COL.live, cls:"ui", fix:true, own:true, o:live * (o.co == null ? 1 : o.co) })); }
  }
  /* k groups of n taken out of nothing: 1s one way and −1s back, then one kind goes out, a group at a time */
  const goneG = (tk, k) => i => ease(seg(tk * k - i, 0, 1));
  function outT(sp, F, k, n, P){
    const N = k * absI(n), far = -k * n, o1 = seg(P.zp, 0, .5), o2 = seg(P.zp, .5, 1), tk = P.tk || 0, bx = P.bx || 0; if(!F.th || !(P.zp > 0)) return;
    if(P.zp > .7) ringsI(sp, "gz", F, 0, far, { o:seg(P.zp, .7, 1) * (1 - bx), cap:`${N} zero ${N === 1 ? "pair" : "pairs"}` });
    tilesI(sp, "gs", F, 0, far, -sgZ(n), { part:o1 }); trayI(sp, "gk", F, k, n, { x0:far, part:o2 * k, box:bx, gh:goneG(tk, k), cap:`take out ${k} ${grpW(k)} of ${vs(n)}`, co:1 - seg(tk, .6, 1) * .35 });
  }
  function outA(sp, F, k, n, P, op){
    const far = -k * n, o1 = seg(P.zp, 0, .5), o2 = seg(P.zp, .5, 1); if(!(P.zp > 0)) return;
    arrZ(sp, "gas", F, 0, far, 0, colS(far), { part:o1, lab:vs(far), lo:seg(o1, .6, 1), o:op }); trainZ(sp, "gak", F, k, n, { x0:far, row:1, part:o2 * k, gh:goneG(P.tk || 0, k), drop:false, o:op });
  }
  function ansI(sp, key, F, r, f, o){
    if(f <= 0) return; const u = G.u; if(r) sp.push(linS(key + "s", F.P(0), F.P(r * f), COL.ans, { sw:Math.max(5, u * .34), h0:false, z:3 })); sp.push(dotS(key + "d", F.P(r * f), COL.ans, u * .36, { z:4, o:seg(f, .3, .8) }));
    const h = (o && o.lab) || vs(r), fs = u * 1.28, p = sideI(F, r, h, fs, u * .72); sp.push(txS(key + "n", p[0], p[1], h, { fs, c:COL.ans, bg:"#dcfce7", bc:COL.ans, fix:true, own:true, z:4, o:seg(f, .6, 1) }));
  }


  /* =====================================================================
     WORDS AND SYMBOLS
     ===================================================================== */
  const NAMES = ["Ana", "Ben", "Cleo", "Dan", "Ella", "Finn", "Grace", "Hugo", "Isla", "Jack", "Kiri", "Leo", "Mia", "Noah", "Omar", "Priya"], TI = "×", DV = "÷";
  const OPS = o => o === "+" ? "+" : o === "-" ? MINUS : o === "*" ? TI : DV, numB = v => v < 0 ? `(${vs(v)})` : vs(v), sayN = v => v < 0 ? `negative ${vs(-v)}` : vs(v);
  /* m × n and a ÷ b, as text for the board and as HTML. A negative number in a product has its own brackets */
  const mT = (m, n) => `${numB(m)} ${TI} ${numB(n)}`, dT = (a, b) => `${vs(a)} ${DV} ${numB(b)}`, NW = t => `<span class="nw">${t}</span>`;
  const mH = (m, n, r) => NW(`${mT(m, n)}${r == null ? "" : ` = ${vs(r)}`}`), dH = (a, b, r) => NW(`${dT(a, b)}${r == null ? "" : ` = ${vs(r)}`}`), sH = (a, op, b, r) => NW(`${vs(a)} ${OPS(op)} ${numB(b)}${r == null ? "" : ` = ${vs(r)}`}`);
  const gW = (m, n) => `<span class="nb">${vs(m)} ${grpW(m)}</span> of ${IN(n)}`, gT = (m, n) => `${vs(m)} ${grpW(m)} of ${vs(n)}`;
  const BOX = `<span class="bx">?</span>`, boxF = v => `<span class="bx f">${v}</span>`;
  /* a sentence with a box in it: L = [a, "*", b, r], null is the box */
  const senH = ([x, op, y, r], fill) => { const f = v => op === "*" ? numB(v) : vs(v), B = (w, g) => w == null ? fill == null ? BOX : boxF(g(fill)) : g(w); return `<span class="nw eqn">${B(x, f)} ${OPS(op)} ${B(y, numB)} = ${B(r, vs)}</span>`; };
  /* a chain: L the numbers, O what joins them */
  const chT = (L, O) => L.map((v, i) => i ? `${OPS(O[i - 1])} ${numB(v)}` : O[0] === "/" ? vs(v) : numB(v)).join(" "), chH = (L, O, r) => `<span class="eqn chn">${L.map((v, i) => NW(i ? `${OPS(O[i - 1])} ${numB(v)}` : O[0] === "/" ? vs(v) : numB(v))).join(" ")}${r == null ? "" : ` ${NW("= " + vs(r))}`}</span>`;
  const chV = (L, O) => L.reduce((a, v, i) => i ? O[i - 1] === "*" ? a * v : a / v : v, 1), negN = L => L.filter(v => v < 0).length;

  /* =====================================================================
     THE QUESTIONS
     ===================================================================== */
  const LMIX = ["sweet", "mild", "mild", "med", "med", "spicy"], pm = p => Math.random() < (p == null ? .5 : p) ? 1 : -1;
  const two = (f, bad) => { for(let i = 0; i < 400; i++){ const z = f(); if(!bad(z)) return z; } return f(); };
  /* ---------------- tab 1: put groups in ---------------- */
  const grpQ = (a, b, c, d, mx) => () => { const [m, n] = two(() => [rnd(a, b), rnd(c, d)], z => z[0] * z[1] > mx || z[0] === z[1] && Math.random() < .7); return { kind:"grp", m, n:-n }; };
  function mk1(l){
    const arr = () => { const [m, n] = two(() => [rnd(2, 4), rnd(2, 6)], z => z[0] === z[1]); return { kind:"arr", m, n:-n }; };
    return { sweet:[grpQ(2, 4, 2, 5, 16)], mild:[grpQ(3, 6, 2, 6, 24), arr, ratQ(1, [-1], 24)], med:[grpQ(3, 8, 12, 25, 160), ratQ(1, [-1], 60), grpQ(3, 8, 12, 25, 160)], spicy:[mis([[1, -1, 1], [1, -1, 0]])] }[l];
  }
  /* how fast, and for how long: r each hour, t hours from now (before now when t is negative). It is 0 now */
  const RC = { temp:[2, 5], lift:[2, 3], bank:[2, 9] };
  function ratQ(ts, rs, mx){ return () => { const c = pick(["temp", "temp", "lift", "bank"]), [t, r] = two(() => [rnd(2, mx > 30 ? 8 : 5), mx > 30 ? rnd(4, 12) : rnd(...RC[c])], z => z[0] * z[1] > (c === "lift" ? 10 : mx) || c === "lift" && z[1] > 3); return { kind:"rat", c, t:ts * t, r:pick(rs) * r, w:pick(NAMES) }; }; }
  /* m × n = r with one number missing: at 0 the first, at 1 the second */
  function mis(L){ return () => { const [s, u, at] = pick(L), [m, n] = two(() => [rnd(2, 8), rnd(2, 9)], z => z[0] === z[1] || z[0] * z[1] > 48); return { kind:"mis", m:s * m, n:u * n, at }; }; }
  /* ---------------- tab 2: take groups out ---------------- */
  function mk2(l){
    const neg = (s, a, b, c, d, mx) => () => { const [m, n] = two(() => [rnd(a, b), rnd(c, d)], z => z[0] * z[1] > mx || z[0] === z[1] && Math.random() < .7); return { kind:"neg", m:-m, n:s * n }; };
    const pat = s => () => ({ kind:"pat", n:s * rnd(2, 6) }), zer = () => { const [m, n] = two(() => [rnd(2, 5), rnd(2, 6)], z => z[0] === z[1] || z[0] * z[1] > 20); return { kind:"zer", m, n:-n }; };
    return { sweet:[neg(1, 2, 4, 2, 5, 16)], mild:[neg(-1, 2, 5, 2, 5, 20), neg(-1, 2, 5, 2, 5, 20), ratQ(-1, [-1], 24)], med:[pat(-1), pat(-1), neg(-1, 3, 8, 12, 25, 160), ratQ(-1, [-1, 1], 60), pat(1)], spicy:[zer, mis([[-1, -1, 0], [-1, -1, 1], [-1, 1, 1]])] }[l];
  }
  /* ---------------- tab 3: undo it ----------------  a ÷ b = c, so c × b = a */
  function mk3(l){
    const div = (sb, sc, lo, hi, mx, big) => () => { const [b, c] = two(() => [rnd(lo, hi), big ? rnd(12, 25) : rnd(2, 6)], z => z[0] * z[1] > mx || z[0] === z[1]); const [x, y] = big && Math.random() < .5 && sc > 0 ? [c, b] : [b, c]; return { kind:"div", a:sb * x * sc * y, b:sb * x }; };
    const dvm = () => { const [b, c, at] = two(() => [pm() * rnd(2, 9), pm() * rnd(2, 9), rnd(0, 1)], z => z[0] > 0 && z[1] > 0 || absI(z[0]) === absI(z[1]) || absI(z[0] * z[1]) > 56); return { kind:"dvm", a:b * c, b, at }; };
    return { sweet:[div(1, -1, 2, 5, 16)], mild:[div(-1, 1, 2, 5, 20), div(1, -1, 2, 6, 24), div(-1, 1, 2, 5, 20)], med:[div(-1, -1, 2, 5, 20), div(-1, -1, 2, 5, 20), div(-1, 1, 3, 6, 120, 1), div(1, -1, 3, 6, 120, 1)], spicy:[dvm] }[l];
  }
  /* ---------------- tab 4: sign first, then size ---------------- */
  function mk4(l){
    const ch = (n, ng, mx) => () => { const [L] = two(() => { const k = pick(ng), S1 = shuffle(Array.from({ length:n }, (_, i) => i < k ? -1 : 1)); return [S1.map(s => s * rnd(2, n > 3 ? 5 : 6))]; }, z => absI(z[0].reduce((a, b) => a * b, 1)) > mx); return { kind:"chn", L, O:L.slice(1).map(() => "*") }; };
    const dv2 = () => { const [b, c] = two(() => [rnd(2, 9), rnd(2, 9)], z => z[0] === z[1]), [s, t] = pick([[-1, 1], [1, -1], [-1, -1]]); return { kind:"chn", L:[s * b * c, t * b], O:["/"] }; }, tw = () => { const [a, b] = two(() => [rnd(3, 9), rnd(3, 9)], z => z[0] === z[1]), [s, t] = pick([[-1, 1], [1, -1], [-1, -1]]); return { kind:"chn", L:[s * a, t * b], O:["*"] }; };
    const dv3 = () => { const [b, c, d] = two(() => [rnd(2, 6), rnd(2, 6), rnd(2, 5)], z => z[0] === z[1]), s = pick([[-1, -1, 1], [-1, 1, -1], [1, -1, -1], [-1, -1, -1]]); return { kind:"chn", L:[s[0] * b * c, s[1] * b, s[2] * d], O:["/", "*"] }; };
    const srt = () => { const [a, b] = two(() => [rnd(2, 7), rnd(2, 7)], z => z[0] === z[1] || z[0] * z[1] > 20); return { kind:"srt", a, b }; }, asn = () => ({ kind:"asn", i:rnd(0, AS.length - 1) });
    return { sweet:[tw, dv2, tw], mild:[ch(3, [1, 2, 2, 3], 90)], med:[ch(4, [2, 3, 4], 240), dv3, srt, srt], spicy:[asn] }[l];
  }
  /* true for every pair, for some, or for none. f gives null when the sentence isn’t about that pair. ex: two pairs to look at first */
  const AS = [
    { t:"The product of two negative numbers is positive.", an:"a", f:(a, b) => a < 0 && b < 0 ? a * b > 0 : null, x:"*", ex:[[-3, -4], [-2, -5]], why:"The first one turns it round, and the second one turns it back." },
    { t:"The sum of two negative numbers is positive.", an:"n", f:(a, b) => a < 0 && b < 0 ? a + b > 0 : null, x:"+", ex:[[-3, -4], [-1, -6]], why:"Both arrows go to the left, so the sum is even further left." },
    { t:"A product is greater than its first number.", an:"s", f:(a, b) => a * b > a, x:"*", ex:[[3, 4], [3, -4]], why:"It is greater for 3 × 4, and less for 3 × (−4)." },
    { t:"If a product is negative, exactly one of the two numbers is negative.", an:"a", f:(a, b) => a * b < 0 ? (a < 0) !== (b < 0) : null, x:"*", ex:[[-3, 4], [5, -2]], why:"No turns or two turns make it positive. It takes one turn to make it negative." },
    { t:"The difference of two negative numbers is negative.", an:"s", f:(a, b) => a < 0 && b < 0 ? a - b < 0 : null, x:"-", ex:[[-6, -2], [-2, -6]], why:"Taking out a negative number goes to the right. Sometimes that crosses zero, and sometimes it doesn’t get that far." },
    { t:"A number times itself is negative.", an:"n", f:(a, b) => a * a < 0, x:"^", one:1, ex:[[-3, 0], [4, 0]], why:"A positive number has no turns, and a negative number has two. Both are positive." },
    { t:"Multiplying a number by −1 makes it less.", an:"s", f:(a, b) => -a < a, x:"m", one:1, ex:[[4, 0], [-4, 0]], why:"It gives the opposite. That is less for a positive number, and greater for a negative number." },
    { t:"Multiplying a number by −1 gives its opposite.", an:"a", f:(a, b) => a * -1 === oppV(a), x:"m", one:1, ex:[[4, 0], [-5, 0]], why:"One negative group of a number is that number on the other side of zero." },
    { t:"Two numbers with different signs have a positive product.", an:"n", f:(a, b) => a * b && (a < 0) !== (b < 0) ? a * b > 0 : null, x:"*", ex:[[-3, 4], [2, -6]], why:"There is one negative number, so there is one turn. That is negative." }
  ];
  const asE = (Z, a, b) => { const x = Z.x; return x === "*" ? [mT(a, b), a * b] : x === "+" ? [`${vs(a)} + ${numB(b)}`, a + b] : x === "-" ? [`${vs(a)} ${MINUS} ${numB(b)}`, a - b] : x === "^" ? [mT(a, a), a * a] : [mT(a, -1), oppV(a)]; };

  let lastL = "", lastK = "";
  const FIRST = {
    1:{ sweet:{ kind:"grp", m:4, n:-3 }, mild:{ kind:"arr", m:3, n:-4 }, med:{ kind:"grp", m:6, n:-15 }, spicy:{ kind:"mis", m:5, n:-6, at:1 } },
    2:{ sweet:{ kind:"neg", m:-3, n:4 }, mild:{ kind:"neg", m:-3, n:-4 }, med:{ kind:"pat", n:-4 }, spicy:{ kind:"zer", m:3, n:-4 } },
    3:{ sweet:{ kind:"div", a:-12, b:3 }, mild:{ kind:"div", a:-12, b:-4 }, med:{ kind:"div", a:12, b:-3 }, spicy:{ kind:"dvm", a:-15, b:-3, at:0 } },
    4:{ sweet:{ kind:"chn", L:[-6, 7], O:["*"] }, mild:{ kind:"chn", L:[-2, 3, -5], O:["*", "*"] }, med:{ kind:"srt", a:3, b:4 }, spicy:{ kind:"asn", i:1 } }
  };
  function atLev(t, l, i){ if(!["sweet", "mild", "med", "spicy"].includes(l)) l = "sweet"; const q = i === 0 ? JSON.parse(JSON.stringify(FIRST[t][l])) : pick({ 1:mk1, 2:mk2, 3:mk3, 4:mk4 }[t](l))(); return Object.assign({ tab:t, l }, q); }
  const kindOf = q => q.kind + (q.kind === "rat" ? q.c : q.kind === "asn" ? q.i : q.kind === "div" ? sgZ(q.a) + "/" + sgZ(q.b) : q.kind === "chn" ? q.L.length + q.O.join("") : "");
  function makeQ(t, set){ let l = set.lev; if(l === "mix"){ do l = pick(LMIX); while(l === lastL && Math.random() < .8); } lastL = l; let q; for(let i = 0; i < 4; i++){ q = atLev(t, l); if(kindOf(q) !== lastK) break; } lastK = kindOf(q); return q; }
  const DEFQ = {}; TABS.forEach(t => { DEFQ[t] = () => atLev(t, S.set.lev === "mix" ? { 1:"sweet", 2:"mild", 3:"sweet", 4:"mild" }[t] : S.set.lev, 0); });
  const qSig = q => q.kind + JSON.stringify([q.m, q.n, q.a, q.b, q.at, q.c, q.t, q.r, q.w, q.L, q.O, q.i]);
  const okQ = () => ({ ok:true, msg:"" }), outcomeOf = () => ["MA4-INT-C-01", "Compares, orders and calculates with integers to solve problems", false];

  /* ---------------- stories: something goes up or down at an even rate, and it is 0 now ---------------- */
  const HR = { temp:["hour", "hours"], lift:["second", "seconds"], bank:["day", "days"] };
  const RAT = {
    temp:q => [`The temperature ${q.r < 0 ? "falls" : "rises"} ${plU(absI(q.r), "degree", "degrees")} every hour. It is 0°C now.`, q.t < 0 ? `What was it ${plU(-q.t, "hour", "hours")} ago?` : `What will it be ${plU(q.t, "hour", "hours")} from now?`],
    lift:q => [`A lift goes ${q.r < 0 ? "down" : "up"} ${plU(absI(q.r), "floor", "floors")} every second. It is at floor 0 now.`, q.t < 0 ? `Which floor was it at ${plU(-q.t, "second", "seconds")} ago?` : `Which floor will it be at ${plU(q.t, "second", "seconds")} from now?`],
    bank:q => [`${q.w}’s balance goes ${q.r < 0 ? "down" : "up"} $${absI(q.r)} every day. It is $0 now.`, q.t < 0 ? `What was it ${plU(-q.t, "day", "days")} ago?` : `What will it be ${plU(q.t, "day", "days")} from now?`]
  };
  const rtW = q => q.c === "temp" ? `a ${q.r < 0 ? "fall" : "rise"} of ${plU(absI(q.r), "degree", "degrees")} every hour` : q.c === "lift" ? `going ${q.r < 0 ? "down" : "up"} ${plU(absI(q.r), "floor", "floors")} every second` : `going ${q.r < 0 ? "down" : "up"} $${absI(q.r)} every day`;
  const agoW = (q, t) => !t ? "now" : `${plU(absI(t), ...HR[q.c])} ${t < 0 ? "ago" : "from now"}`, nbT = t => String(t).replace(/\u2212\$?\d+(?:°C)?/g, m => `<span class="nb">${m}</span>`);

  /* ---------------- what follows from the question ---------------- */
  function derive(q){
    const R = {}, K = q.kind, W = (a, b) => winZ(Math.min(0, a, b), Math.max(0, a, b), 12);
    if(K === "grp" || K === "arr"){ R.v = q.m * q.n; R.r = W(R.v, sgZ(q.n)); }
    if(K === "neg"){ R.v = q.m * q.n; R.r = W(R.v, -R.v); }
    if(K === "mis"){ R.v = q.m * q.n; R.x = q.at ? q.n : q.m; R.sen = q.at ? [q.m, "*", null, R.v] : [null, "*", q.n, R.v]; R.r = q.m < 0 ? W(R.v, -R.v) : W(R.v, 0); }
    if(K === "rat"){ R.v = q.t * q.r; [R.say, R.ask] = RAT[q.c](q).map(nbT); R.C = CTX[q.c]; R.r = W(R.v, -sgZ(R.v) * 3); }
    if(K === "pat"){ const v = 3 * q.n; R.M = [3, 2, 1, 0, -1, -2, -3]; R.r = W(v, -v); }
    if(K === "zer"){ R.v = q.m * q.n; R.r = W(R.v, -R.v); }
    if(K === "div" || K === "dvm"){ R.c = q.a / q.b; R.cs = q.b > 0 ? q.a < 0 ? "share" : "plain" : q.a < 0 ? "fit" : "opp"; R.r = R.c < 0 && q.b < 0 ? W(q.a, -q.a) : W(q.a, 0); }
    if(K === "dvm"){ R.x = q.at ? q.b : q.a; R.sen = q.at ? [q.a, "/", null, R.c] : [null, "/", q.b, R.c]; }
    if(K === "chn"){ R.v = chV(q.L, q.O); R.n = negN(q.L); R.z = absI(R.v); }
    if(K === "srt"){ const { a, b } = q; R.X = [[`${vs(-a)} ${MINUS} ${vs(b)}`, -a - b], [mT(-a, -b), a * b], [`${vs(-a)} + ${numB(-b)}`, -a - b], [`${vs(a)} ${MINUS} ${numB(-b)}`, a + b]]; R.r = W(-a - b, a * b); }
    if(K === "asn"){ const Z = AS[q.i]; R.Z = Z; const P = []; Z.ex.forEach(([a, b]) => P.push(a, Z.one ? 0 : b, asE(Z, a, b)[1])); R.r = W(Math.min(...P), Math.max(...P)); }
    return R;
  }
  /* =====================================================================
     THE STEPS
     ===================================================================== */
  const REVEAL = ["ans", "trn", "zp", "out", "who", "x1", "x3", "must", "tot", "tn", "sgn", "siz", "p1", "p2", "p3", "p4"];
  const STEPS = { grp:stepsGrp, arr:stepsArr, rat:stepsRat, mis:stepsMis, neg:stepsNeg, pat:stepsPat, zer:stepsZer, div:stepsDiv, dvm:stepsDvm, chn:stepsChn, srt:stepsSrt, asn:stepsAsn };
  /* a right answer that starts with "No" is met with "Right:", not with "Yes:" */
  function stepsFor(add0, q, R, set){ const add = mixAdd(add0, q); STEPS[q.kind]((id, t, tip, o) => { if(o && o.ask && o.ask.why) o.ask.opts.forEach(z => { if(/^No\b/.test(plain(String(z[1]).replace(/<[^>]+>/g, ""))) && o.ask.why[z[0]]) o.ask.why[z[0]] = o.ask.why[z[0]].replace(/^Yes: /, "Right: "); }); add(id, t, tip, o); }, q, R, set); }
  const holdA = (q1, opts) => ({ q:q1, opts, ok:"", hold:true, why:{} }), liveS = () => liveD({}), sideOf = v => v < 0 ? "left" : "right", kindT = v => v < 0 ? `${MINUS}1` : "1";
  const nnT = (x, s) => x <= 12 ? `${wN(x)} ${kindT(s)}${x === 1 ? "" : "s"}` : `${x} tiles of ${kindT(s)}`, picA = () => S.set.pics !== "til", picT = () => S.set.pics !== "arr", say2 = (a, t) => [picA() ? a : "", picT() ? t : ""].filter(Boolean).join(" ");
  const SGW = { p:"positive", n:"negative", z:"zero" }, sgK = v => v > 0 ? "p" : v < 0 ? "n" : "z", voteQ = h => ({ ask:holdA(`Will ${h} be positive or negative?`, [["p", "Positive"], ["n", "Negative"]]) });
  const EXP = () => `${picA() ? "Drag the ends of the arrows." : "Drag the two circles."} Can you do the challenge?`, said = (m, n) => `“${cap(sayN(m))} times ${sayN(n)}”`;

  /* ---------------- tab 1: put groups in ---------------- */
  const sumH = (m, n) => m <= 6 ? NW(Array.from({ length:m }, (_, i) => i ? numB(n) : vs(n)).join(" + ")) : gW(m, n);
  const sizeW = (m, n) => absI(m) === absI(n) && absI(m) === 1 ? 2 : absI(m) + absI(n);
  function stepsGrp(add, q, R, set){
    const { m, n } = q, v = R.v, N = absI(n), E = mH(m, n), s = sgZ(n);
    add("vote", "Decide first", "Which way does each group go?", voteQ(E));
    add("say", "What does it say?", "The first number says how many groups. The second one says what is in each group.", { ask:askD(`What does ${E} say?`, [[gW(m, n), Yes(`put in ${m} ${grpW(m)}, and each one is ${IN(n)}.`)], [gW(m, -n), n < 0 ? `That is ${mH(m, -n)}. The sign belongs to the ${N}, so each group is ${IN(n)}.` : `That is ${mH(m, -n)}. There is no negative sign here.`], [n < 0 ? `${m} take away ${N}` : `${m} and ${N} more`, n < 0 ? `That is ${sH(m, "-", N)}. There is a ${TI} here.` : `That is ${sH(m, "+", N)}. There is a ${TI} here.`]]), w:[SENT(said(m, n)), SENT(cap(gW(m, n)), { gate:"say" })] });
    add("put", `Put in ${gW(m, n)}`, "", { dur:clamp(700 + 480 * m, 1500, 3400), say:say2(m > 1 ? "Each arrow starts where the last one ends." : `One arrow of ${IN(n)}.`, `Each tray holds ${nnT(N, n)}.`), w:[m > 1 ? LINE(sumH(m, n)) : SENT(`One group of ${IN(n)}`)] });
    add("ans", "The answer", "Where do they get to?", { tipNow:() => "Where do they get to?" + verdict("vote", SGW, sgK(v)), ask:askD(`What is ${E}?`, [[IN(v), Yes(`${m} ${grpW(m)} of ${N} to the ${sideOf(n)}.`)], [IN(-v), `The size is right. Which way ${m === 1 ? "does the group" : "do the groups"} go?`], [IN(s * sizeW(m, n)), `That puts the two sizes together. How long ${m === 1 ? "is 1 group" : `are ${m} groups`} of ${N}?`], [IN(m + n), `That is ${sH(m, "+", n)}.`]], { ms:900 }), back:calledBack("vote", SGW, sgK(v)), w:[LINE(mH(m, n, v), { ans:true, gate:"ans" })] });
    if(set.what && q.l !== "sweet" && n < 0 && m > 1) add("ord", "The other way round", "We can multiply in any order.", { ask:askD(`Which one has the same answer as ${E}?`, [[mH(n, m), Yes(`the same two numbers, in the other order. So that is ${IN(v)} too.`)], [mH(-m, n), `That is the opposite of ${gW(m, n)}.`], [mH(m, -n), `That is ${gW(m, -n)}. They go to the right.`]]), w:[LINE(`${mH(m, n)} = ${mH(n, m)}`, { gate:"ord" })] });
    if(set.tem && n < 0 && m > 1) add("tem", "A tempting mistake", "What would you say to them?", { ask:askD(`Someone says ${mH(m, n, m + n)}. What went wrong?`, [[`They worked out ${sH(m, "+", n)}`, Yes(`that is ${m} and one ${IN(n)}. We need ${gW(m, n)}.`)], ["Nothing. It is right", `Put in ${gW(m, n)}, and see where they get to.`], ["Only the sign is wrong", `How far from zero is ${gW(m, n)}?`]]) });
    add("live", "Explore", EXP(), liveS());
  }
  function stepsArr(add, q, R, set){
    const { m, n } = q, v = R.v, N = absI(n);
    add("r1", "Look at the rows", "Count the rows, then look inside one.", { ask:askD("What does this array show?", [[mH(m, n), Yes(`${m} rows, and each row is ${IN(n)}.`)], [mH(m, N), `Each tile is worth ${IN(-1)}, so a row is worth ${IN(n)}.`], [mH(-m, n), `There are ${m} rows. We can count them.`]]), w:[LINE(mH(m, n), { gate:"r1" })] });
    add("turn", "Turn it", "", { dur:1700, say:"Turn the array a quarter of the way round. Nothing goes in, and nothing comes out." });
    add("r2", "Look again", "The rows are different now.", { ask:askD("What does it show now?", [[mH(N, -m), Yes(`${N} rows, and each row is ${IN(-m)}.`)], [mH(m, n), "That was before we turned it. Count the rows again."], [mH(N, m), `Each tile is worth ${IN(-1)}, so a row is worth ${IN(-m)}.`]]), w:[LINE(`${mH(m, n)} = ${mH(N, -m)}`, { gate:"r2" })] });
    add("ans", "What is it worth?", `Every tile is ${IN(-1)}.`, { ask:askD("What is the whole array worth?", [[IN(v), Yes(`There are ${absI(v)} tiles, and each one is ${IN(-1)}.`)], [IN(-v), `There are ${absI(v)} tiles. What is each one worth?`], [IN(-sizeW(m, n)), "That puts the two sides together. Count the tiles."]], { ms:900 }), w:[LINE(`${mH(m, n)} = ${mH(N, -m)} = ${IN(v)}`, { ans:true, gate:"ans" })] });
    add("ord", "In any order", "", { say:`We can multiply in any order. So ${mH(n, m)} is the same as ${mH(m, n)}: ${IN(v)} again.`, w:[LINE(`${mH(n, m)} = ${mH(m, n)} = ${IN(v)}`)] });
    add("live", "Explore", EXP(), liveS());
  }
  function stepsRat(add, q, R, set){
    const { c, t, r, m } = q, T = absI(t), r1 = absI(r), v = R.v, C = R.C, U = HR[c], STY = `<span class="sty">${R.say} ${R.ask}</span>`, E = (a, b) => mH(a, b), O = x => C.f(x), ago = t < 0, up = r > 0;
    add("sen", "Write it", ago ? "Now is 0. Before now is negative." : "Now is 0. After now is positive.", { ask:askD(`${STY}Which number sentence says it?`, [[E(t, r), Yes(`${agoW(q, t)} is ${IN(t)}, and ${rtW(q)} is ${IN(r)}.`)], [E(-t, r), `That is ${agoW(q, -t)}.`], [E(t, -r), `That is ${rtW({ c, r:-r })}.`], [sH(t, "+", r), "That puts an amount of time and a speed together."]]), w:[SENT(`${R.say} ${R.ask}`), LINE(`${E(t, r)} = ${BOX}`, { gate:"sen" })] });
    add("ans", "Find it on the line", ago ? "Go back in time, one step at a time." : "Go on, one step at a time.", { ask:askD(R.ask, [[O(v), Yes(ago ? `it has been ${c === "temp" ? up ? "getting warmer" : "getting colder" : `going ${up ? "up" : "down"}`}, so before now it was ${v > 0 ? C.more : C.less}.`.replace("has more money", "more").replace("has less money", "less") : `${T} ${T === 1 ? U[0] : U[1]} of ${rtW(q)}.`)], [O(-v), ago ? `It is ${up ? "going up" : "going down"} now. So was it above 0 before, or below?` : `Does it go up, or down?`], [O(sgZ(v) * (T + r1)), `Each ${U[0]} is worth ${r1}. There are ${T} of them.`]], { ms:clamp(500 + 420 * T, 1300, 3000) }), w:[LINE(mH(t, r, v), { ans:true, gate:"ans" })] });
    if(ago) add("sm", "Look at the signs", "", { say:v > 0 ? `Going down is negative, and so is before now. Together they are positive.` : `Going up is positive, and before now is negative. Together they are negative.`, w:[SENT(v > 0 ? `Down is negative, and so is “ago”. Before now it was above 0.` : `Up is positive, and “ago” is negative. Before now it was below 0.`)] });
    add("live", "Explore", "Change how fast it goes, and look before and after now.", liveS());
  }
  function stepsMis(add, q, R, set){
    const { m, n, at } = q, v = R.v, x = R.x, kn = at ? m : n, E = f => senH(R.sen, f), neg = m < 0;
    add("aim", "Where do we want to be?", "", { dur:900, say:at ? neg ? `The opposite of <span class="nb">${-m} ${grpW(-m)}</span> has to land on ${IN(v)}. What is in each group?` : `<span class="nb">${m} ${grpW(m)}</span>, all the same, have to land on ${IN(v)}. What is in each one?` : `Groups of ${IN(n)} go to the <b>${sideOf(n)}</b>. We want to land on ${IN(v)}, on the ${sideOf(v)}.`, w:[LINE(E())] });
    add("who", "What goes in the box?", at ? "Share it out, then check the sign." : "Do we put the groups in, or go to the opposite?", { ask:askD(E(), [[IN(x), Yes(neg ? `the opposite of ${gW(-m, n)} is ${IN(v)}.` : `${gW(m, n)} ${m === 1 ? "is" : "are"} ${IN(v)}.`)], [IN(-x), `${at ? mH(m, -n, -v) : mH(-m, n, -v)}. We need ${IN(v)}.`], [IN(v - kn), `That is ${sH(v, "-", kn)}. We are multiplying.`], [IN(v), `That is where we want to land.`]], { ms:2000 }), w:[LINE(E(x), { ans:true, gate:"who" })] });
    add("chk", "Say it the other way", "", { say:`${dH(v, kn, x)}. Dividing undoes multiplying.`, w:[LINE(dH(v, kn, x))] });
    add("live", "Explore", EXP(), liveS());
  }

  /* ---------------- tab 2: take groups out ---------------- */
  function stepsNeg(add, q, R, set){
    const { m, n } = q, k = -m, v = R.v, N = absI(n), Z = absI(v), E = mH(m, n), A = picA(), T = picT(), oth = A ? "trn" : "out";
    add("vote", "Decide first", "Think about what the first sign says.", voteQ(E));
    add("say", "What does it say?", "We can’t put in a negative number of groups. So what does the first sign say?", { ask:askD(`How can we say ${E}, so that we can do it?`, [[`The opposite of ${gW(k, n)}`, Yes(`the first sign says the other way.`)], [cap(gW(k, n)), `That is ${mH(k, n)}. What does the first sign say?`], [`${IN(m)} take away ${N}`, `That is ${sH(m, "-", N)}. There is a ${TI} here.`]]), w:[SENT(said(m, n)), SENT(`The opposite of ${gW(k, n)}`, { gate:"say" })] });
    if(A){
      add("first", `First, ${gW(k, n)}`, "", { dur:clamp(700 + 420 * k, 1400, 2800), say:`${cap(gW(k, n))} ${k === 1 ? "ends" : "end"} at ${IN(-v)}.`, w:[LINE(mH(k, n, -v))] });
      add("trn", "Then the opposite", "The other way from zero.", { tipNow:() => "The other way from zero." + verdict("vote", SGW, sgK(v)), ask:askD(`Now the opposite of that. What is ${E}?`, [[IN(v), Yes(`all the arrows turn round at zero.`)], [IN(-v), `That is ${mH(k, n)}, before it turns round.`], [IN(sgZ(v) * sizeW(k, n)), `That puts the two sizes together. How long ${k === 1 ? "is 1 group" : `are ${k} groups`} of ${N}?`]], { ms:2400 }), back:calledBack("vote", SGW, sgK(v)), w:[LINE(mH(m, n, v), { ans:true, gate:"trn" })] });
    }
    if(T){
      const W = [[k, `That is how many groups there are. How many ${kindT(n)}s are in all of them?`], [N, "That is enough for one group."], [2 * Z, "That is how many tiles go in. Each pair is two tiles."]].filter(z => z[0] !== Z);
      add("zp", A ? "Another way to see it" : "Put in zero pairs", "Start with nothing, which is worth 0.", { ask:askD(`The opposite of putting in is <b>taking out</b>. How many zero pairs do we need, to take out ${gW(k, n)}?`, [[vs(Z), Yes(`now there ${Z === 1 ? "is" : "are"} ${nnT(Z, n)} to take out. And it is still worth 0.`)], ...W.map(z => [vs(z[0]), z[1]])], { ms:2200 }), w:[SENT(`Put in ${Z} zero ${Z === 1 ? "pair" : "pairs"}: still worth 0.`, { gate:"zp" })] });
      add("out", `Take out ${gW(k, n)}`, "What is left?", { tipNow:() => "What is left?" + (A ? "" : verdict("vote", SGW, sgK(v))), ask:askD(`Take out ${gW(k, n)}. What is left?`, [[IN(v), Yes(`${Z === 1 ? "one " + kindT(-n) + " stays" : `the ${nnT(Z, -n)} from the zero pairs stay`}.${A ? ` It is ${IN(v)} again.` : ""}`)], [IN(-v), "That is what we took out."], [IN(0), "It was worth 0 before we took them out."]], { ms:clamp(700 + 480 * k, 1500, 3200) }), back:A ? null : calledBack("vote", SGW, sgK(v)), w:A ? [SENT(`Take out ${gW(k, n)}. That leaves ${IN(v)}.`, { gate:"out" })] : [LINE(mH(m, n, v), { ans:true, gate:"out" })] });
    }
    if(set.what && n > 0 && k > 1) add("ord", "The other way round", "We can multiply in any order.", { ask:askD(`Which one has the same answer as ${E}?`, [[mH(n, m), Yes(`that is ${gW(n, m)}: ${IN(v)} too.`)], [mH(k, n), `That is ${gW(k, n)}, before it turns round.`], [mH(m, -n), `That is the opposite of ${gW(k, -n)}.`]]), w:[LINE(`${mH(m, n)} = ${mH(n, m)}`, { gate:"ord" })] });
    if(set.tem) if(n < 0) add("tem", "A tempting mistake", "What would you say to them?", { ask:askD(`Someone says ${mH(m, n, -v)}, “because both numbers are negative”. What went wrong?`, [["They stopped before it turned round", Yes(`${gW(k, n)} ${k === 1 ? "is" : "are"} ${IN(-v)}. We want the opposite of that.`)], ["Nothing. It is right", `Then ${mH(k, n)} and ${mH(m, n)} would be the same.`], ["The size is wrong", `The size is right. ${gW(k, N)} ${k === 1 ? "is" : "are"} ${Z}.`]]) });
      else add("tem", "A tempting mistake", "What would you say to them?", { ask:askD(`Someone says ${mH(m, n, -v)}, “because ${mH(k, n)} is ${IN(-v)}, and multiplying makes it bigger”. What went wrong?`, [["They left out what the first sign says", Yes(`it says the opposite of ${gW(k, n)}.`)], ["Nothing. It is right", `Then ${mH(k, n)} and ${mH(m, n)} would be the same.`], ["The size is wrong", `The size is right. ${gW(k, N)} ${k === 1 ? "is" : "are"} ${Z}.`]]) });
    add("live", "Explore", EXP(), liveS());
  }
  function stepsPat(add, q, R, set){
    const n = q.n, N = absI(n), up = n < 0, E = m => mH(m, n), F = m => mH(m, n, m * n), w1 = up ? "up" : "down", ot = up ? "down" : "up";
    add("up", "Look at the answers", "Each row has 1 group fewer than the row before.", { ask:askD("What happens to the answer in each row?", [[`It goes ${w1} by ${N}`, Yes(`there is one group of ${IN(n)} fewer each time.`)], [`It goes ${ot} by ${N}`, `Read down: ${IN(3 * n)}, ${IN(2 * n)}, ${IN(n)}, 0.`], [N === 1 ? "It stays the same" : `It goes down by 1`, `That is the number of groups. Look at the answers: ${IN(3 * n)}, ${IN(2 * n)}, ${IN(n)}, 0.`]]), w:[LINE(F(3)), LINE(F(2)), LINE(F(1)), LINE(F(0))] });
    add("x1", "Keep going", `After 3, 2, 1, 0 comes ${IN(-1)}.`, { ask:askD(`What is ${E(-1)}?`, [[IN(-n), Yes(`${w1} by ${N} again, from 0.`)], [IN(n), `That is ${E(1)}. The answers are going ${w1}.`], [IN(0), `That is ${E(0)}, in the row above.`]], { ms:1100 }), w:[LINE(F(-1), { gate:"x1" })] });
    add("x3", "Two more rows", "The pattern doesn’t stop.", { ask:askD(`What is ${E(-3)}?`, [[IN(-3 * n), Yes(`${w1} by ${N} in every row.`)], [IN(3 * n), `That is ${E(3)}, in the first row.`], [IN(-n), `That is ${E(-1)}. There are two more rows after it.`]], { ms:1500 }), w:[LINE(F(-2), { gate:"x3" }), LINE(F(-3), { ans:true, gate:"x3" })] });
    add("sm", "Look at the arrows", "", { say:`The arrows get shorter until there is nothing left. Then they come out on the other side of zero. So ${F(-3)} has to be <b>${up ? "positive" : "negative"}</b>, or the pattern would break.`, w:[SENT(`${mH(3, n)} and ${mH(-3, n)} are opposites.`)] });
    add("live", "Explore", EXP(), liveS());
  }
  function stepsZer(add, q, R, set){
    const { m, n } = q, v = R.v, P = `${mH(m, n)} + ${mH(-m, n)}`;
    add("tot", "Count the groups", "Put the two parts together.", { ask:askD(`How many groups of ${IN(n)} are there altogether in ${P}?`, [["0", Yes(`${m} ${grpW(m)}, and the opposite of ${m} ${grpW(m)}: ${sH(m, "+", -m, 0)}.`)], [vs(2 * m), `The second part is ${IN(-m)} groups, not ${m} more.`], [vs(m), "That is only the first part."]], { ms:900 }), w:[LINE(P), LINE(`= ${mH(0, n)}`, { gate:"tot" })] });
    add("zer", "What is it worth?", "0 groups means nothing goes in.", { ask:askD(`What is ${mH(0, n)}?`, [["0", Yes("no groups, so nothing.")], [IN(n), "That is 1 group."], [IN(v), `That is ${mH(m, n)}.`]]), w:[LINE("= 0", { gate:"zer" })] });
    add("one", "The first part", "", { dur:1500, say:`We know the first part: ${mH(m, n, v)}.`, w:[LINE(mH(m, n, v))] });
    add("must", "So what is the other part?", "The two parts have to make 0.", { ask:askD(`${IN(v)} + ${BOX} = 0. What does ${mH(-m, n)} have to be?`, [[IN(-v), Yes(`only ${IN(-v)} gets back to 0.`)], [IN(v), `${sH(v, "+", v, 2 * v)}. That is not 0.`], ["0", `${sH(v, "+", 0, v)}. That is not 0.`]], { ms:1500 }), w:[LINE(mH(-m, n, -v), { ans:true, gate:"must" })] });
    add("sm", "There is no choice", "", { say:`If ${mH(-m, n)} were anything else, ${mH(0, n)} would not be 0.`, w:[SENT(`${mH(-m, n)} has to be ${IN(-v)}.`)] });
    add("live", "Explore", EXP(), liveS());
  }

  /* ---------------- tab 3: undo it ---------------- */
  function divAsk(q, R){
    const { a, b } = q, B = absI(b), eq = `${NW(`${numB(b)}`)}`, wt = `What times ${IN(b)} is ${IN(a)}?`;
    if(R.cs === "share") return [[`Share ${IN(a)} into ${b} equal groups. What is in each one?`, Yes(`${b} groups, all the same.`)], [`How many groups of ${b} make ${IN(a)}?`, `Groups of ${b} go to the right. ${IN(a)} is on the left.`], [`What is ${b} less than ${IN(a)}?`, `That is ${sH(a, "-", b)}.`]];
    if(R.cs === "fit") return [[`How many groups of ${IN(b)} make ${IN(a)}?`, Yes(`both of them go to the left, so we can count the groups.`)], [`Share ${IN(a)} into ${IN(b)} equal groups. What is in each one?`, `We can’t make ${IN(b)} groups to share it into.`], [`What is ${IN(b)} less than ${IN(a)}?`, `That is ${sH(a, "-", b)}.`]];
    if(R.cs === "opp") return [[wt, Yes(`dividing undoes multiplying, so this always works.`)], [`How many groups of ${IN(b)} make ${a}?`, `Groups of ${IN(b)} go to the left. ${a} is on the right, so putting them in never gets there.`], [`Share ${a} into ${IN(b)} equal groups. What is in each one?`, `We can’t make ${IN(b)} groups to share it into.`]];
    return [[`How many groups of ${b} make ${a}?`, Yes(`both of them go to the right, so we can count the groups.`)], [`What is ${b} less than ${a}?`, `That is ${sH(a, "-", b)}.`], [`How many groups of ${IN(-b)} make ${a}?`, `Groups of ${IN(-b)} go to the left.`]];
  }
  function stepsDiv(add, q, R, set){
    const { a, b } = q, c = R.c, cs = R.cs, B = absI(b), C1 = absI(c), E = dH(a, b), sh = cs === "share", V = verdict;
    add("vote", "Decide first", `What times ${IN(b)} is ${IN(a)}?`, voteQ(E));
    add("say", "What does it ask?", "Dividing can share it out, or count the groups. It always undoes multiplying.", { ask:askD(`What does ${E} ask?`, divAsk(q, R)), w:[LINE(E)] });
    if(cs === "opp") add("lft", "Try some groups", "", { dur:clamp(700 + 420 * C1, 1400, 2800), say:say2(`${cap(gW(C1, b))} ${C1 === 1 ? "goes" : "go"} to ${IN(-a)}.`, picA() ? "" : `Putting in groups of ${IN(b)} only makes numbers below zero.`) + ` We need ${IN(a)}, on the other side.`, w:[LINE(mH(C1, b, -a))] });
    const wh = sh ? "What is in each group?" : cs === "opp" ? `What times ${IN(b)} is ${IN(a)}?` : `How many groups of ${IN(b)}?`;
    add("ans", cs === "opp" ? "So go to the opposite" : sh ? "Cut it into equal groups" : "Count the groups", cs === "opp" ? picA() ? "Turn them round at zero." : "Take them out." : "Look at the line.", { tipNow:() => (cs === "opp" ? picA() ? "Turn them round at zero." : "Take them out." : "Each group is the same.") + V("vote", SGW, sgK(c)), ask:askD(wh, [[IN(c), Yes(sh ? `each group is ${IN(c)}: still on the left.` : cs === "opp" ? `the opposite of ${gW(C1, b)} is ${IN(a)}.` : `${gW(c, b)} ${c === 1 ? "is" : "are"} ${IN(a)}.`)], [IN(-c), sh ? `The size is right. Which way does each group go?` : cs === "opp" ? `${mH(-c, b, -a)}. We need ${IN(a)}.` : `The size is right. We counted groups that are there. Is that a negative number of them?`], [IN(a - b), `That is ${sH(a, "-", b)}: taking ${IN(b)} out once.`], [IN(sgZ(c) * (C1 + 1)), `Check it by multiplying by ${IN(b)}.`]], { ms:cs === "opp" ? 2400 : 1500 }), back:calledBack("vote", SGW, sgK(c)), w:[LINE(dH(a, b, c), { ans:true, gate:"ans" })] });
    add("chk", "Check it", "", { say:`Check it by multiplying: ${sh ? mH(b, c, a) : mH(c, b, a)}.`, w:[LINE(sh ? mH(b, c, a) : mH(c, b, a))] });
    if(set.what && q.l !== "sweet" && absI(b) !== absI(c)) add("fam", "The same family", "One multiplication gives two divisions.", { ask:askD(`${sh ? mH(b, c, a) : mH(c, b, a)}. What else does that tell us?`, [[dH(a, c, b), Yes(`it undoes the same multiplication.`)], [dH(a, c, -b), `Check it: ${mH(-b, c, -a)}, not ${IN(a)}.`], [dH(-a, c, b), `Check it: ${mH(b, c, a)}, not ${IN(-a)}.`]]), w:[LINE(dH(a, c, b), { gate:"fam" })] });
    if(set.tem && cs === "opp") add("tem", "A tempting mistake", "What would you say to them?", { ask:askD(`Someone says ${E} “can’t be done, because no groups of ${IN(b)} fit in ${a}”. What went wrong?`, [["It asks what times it, and that can be negative", Yes(`${mH(c, b, a)}.`)], ["Nothing. It can’t be done", `Is there a number that makes ${NW(`? ${TI} ${numB(b)} = ${vs(a)}`)} true?`], ["The answer is 0", `Check it: ${mH(0, b, 0)}, not ${a}.`]]) });
    add("live", "Explore", "Change the groups, and read all four sentences.", liveS());
  }
  function stepsDvm(add, q, R, set){
    const { a, b, at } = q, c = R.c, x = R.x, E = f => senH(R.sen, f), Q = h => NW(h);
    const right = at ? Q(`? ${TI} ${numB(c)} = ${vs(a)}`) : Q(`${mT(c, b)} = ?`), wr = at ? [[Q(`${mT(a, c)} = ?`), `That makes the box ${IN(a * c)}. Is ${dT(a, a * c)} equal to ${IN(c)}?`], [Q(`? ${TI} ${numB(a)} = ${vs(c)}`), `Which number do we start with, before we divide?`]] : [[Q(`${dT(c, b)} = ?`), `We know the answer already. We are looking for what was divided.`], [Q(`? ${TI} ${numB(b)} = ${vs(c)}`), `That has ${IN(c)} at the end. ${IN(c)} is what we multiply.`]];
    add("tim", `Say it with ${TI}`, "Multiplying undoes dividing.", { ask:askD(`Which multiplication says the same as ${E()}?`, [[right, Yes(at ? `the answer times the number we divided by gives ${IN(a)}.` : `undo the dividing: go back from ${IN(c)}.`)], ...wr]), w:[LINE(E()), LINE(right, { gate:"tim" })] });
    add("who", "What goes in the box?", "Sign first, then size.", { ask:askD(E(), [[IN(x), Yes(at ? `${mH(x, c, a)}.` : `${mH(c, b, a)}.`)], [IN(-x), at ? `Check it: ${mH(-x, c, -a)}.` : `The size is right. Work out the sign of ${mH(c, b)}.`], [at ? IN(a - c) : IN(c + b), at ? `That is ${sH(a, "-", c)}.` : `That is ${sH(c, "+", b)}.`], [IN(a + c), "Check it by multiplying."]], { ms:2000 }), w:[LINE(E(x), { ans:true, gate:"who" })] });
    add("live", "Explore", "Change the groups, and read all four sentences.", liveS());
  }

  /* ---------------- tab 4: sign first, then size ---------------- */
  function stepsChn(add, q, R, set){
    const { L, O } = q, v = R.v, n = R.n, z = R.z, A = L.map(absI), E = chH(L, O), EA = chH(A, O), sum = A.reduce((a, b) => a + b, 0), s = sgK(v), two_ = L.length === 2, wl = O[0] === "/" && O[1] === "*" ? A[0] / (A[1] * A[2]) : null;
    add("tn", "Count the turns", "Start facing right. A negative number turns it round, and a positive number doesn’t.", { ask:askD(`How many times does ${E} turn round?`, [[vs(n), Yes(n ? "once for each negative number." : "there are no negative numbers.")], [vs(n + 1), `Look for the negative numbers. A positive number doesn’t turn it.`], [n ? vs(n - 1) : "2", `Look again. Every negative number turns it round.`]], { ms:clamp(300 + 350 * n, 600, 2000) }), w:[LINE(E), SENT(`${n} negative ${n === 1 ? "number" : "numbers"}: ${n} ${n === 1 ? "turn" : "turns"}`, { gate:"tn" })] });
    add("sgn", "The sign", "Start facing right, and turn once for each negative number.", { ask:askD("So is the answer positive or negative?", [[cap(SGW[s]), Yes(v > 0 ? n ? `${n} turns bring it back to facing right.` : "it never turned round." : `after ${n} ${n === 1 ? "turn" : "turns"} it is facing left.`)], [v > 0 ? "Negative" : "Positive", `Start facing right, and turn round ${n === 1 ? "once" : `${n} times`}.`]], { ms:clamp(500 + 750 * n, 900, 3800) }), w:[SENT(`The answer is ${SGW[s]}.`, { gate:"sgn" })] });
    add("siz", "The size", "Leave the signs out now.", { ask:askD(`What is ${EA}?`, [[vs(z), Yes(`so ${E} is ${IN(v)}.`)], wl && isInt(wl) && wl !== z ? [vs(wl), "Work from left to right: divide first, then multiply."] : null, [vs(sum), "That adds them."], two_ ? O[0] === "*" ? [vs(z + A[1]), `That is ${NW(`${A[0] + 1} ${TI} ${A[1]}`)}: one ${A[1]} too many.`] : [vs(z + 1), `Check it: ${NW(`${z + 1} ${TI} ${A[1]} = ${(z + 1) * A[1]}`)}.`] : [vs(z + A[A.length - 1]), "Do one step at a time, from the left."], [vs(2 * z), "Do one step at a time, from the left."]], { ms:900 }), w:[LINE(chH(L, O, v), { ans:true, gate:"siz" })] });
    if(set.tem && n >= 2) add("tem", "A tempting mistake", "What would you say to them?", { ask:askD(`Someone says it is ${IN(-v)}, “because ${n % 2 ? "two negatives make a positive" : "there are negative numbers in it"}”. What went wrong?`, [["They didn’t count all the turns", Yes(`${n} turns: it is facing ${sideOf(v)}.`)], ["Nothing. It is right", `Count the negative numbers, and turn once for each one.`], ["The size is wrong", `Is ${EA} equal to ${z}?`]]) });
    add("live", "Explore", "Make a chain. Can you do the challenge?", liveS());
  }
  function stepsSrt(add, q, R, set){
    const { a, b } = q, X = R.X, PO = (r, y, n) => r > 0 ? [["Positive", Yes(y)], ["Negative", n]] : [["Negative", Yes(y)], ["Positive", n]], ow = v => IN(v);
    const T = [[`start at ${ow(-a)}, and take out ${b}. That is further left.`, "One sign says negative, and the other says subtract. Both of them go to the left."], [`${gW(a, -b)} are on the left, and this is the opposite.`, `${mH(a, -b)} is negative. This is the opposite of that.`], [`put in ${ow(-a)}, then put in ${ow(-b)}. Both go to the left.`, "Nothing turns round when we put a number in."], [`taking out ${ow(-b)} goes to the right.`, `Start at ${a}, and take out ${ow(-b)}. Which way does it go?`]], NM = ["The first one", "The second one", "The third one", "The last one"];
    X.forEach(([h, v], i) => add("p" + (i + 1), NM[i], "What does each sign say?", { ask:askD(`Is ${NW(h)} positive or negative?`, PO(v, T[i][0], T[i][1]), { ms:900 }), w:[LINE(NW(`${h} = ${vs(v)}`), { gate:"p" + (i + 1) })] }));
    add("when", "Look at all four", "Each one has two minus signs.", { ask:askD("Each one has two minus signs. When is the answer positive?", [["It depends on what the signs say", Yes("two of these are positive, and two are negative.")], ["Every time", `${NW(`${X[0][0]} = ${vs(X[0][1])}`)}.`], ["Only when we multiply", `${NW(`${X[3][0]} = ${vs(X[3][1])}`)}.`]]), w:[SENT("Read what each sign says, before you decide.", { ans:true, gate:"when" })] });
    add("live", "Explore", "Make a chain. Can you do the challenge?", liveS());
  }
  const ASW = { a:"Always true", s:"Sometimes true", n:"Never true" };
  function stepsAsn(add, q, R, set){
    const Z = R.Z, [e1, e2] = Z.ex, line = (e, i) => { const [h, v] = asE(Z, e[0], e[1]), y = Z.f(e[0], e[1]); return { h:NW(`${h} = ${vs(v)}`), y }; }, A = line(e1), B = line(e2), say = X => `${X.h}. ${X.y ? "It is true for this one." : "It isn’t true for this one."}`;
    add("one", "Try one", "", { dur:1300, say:say(A), w:[LINE(`${A.h} ${X01(A.y)}`)] });
    add("two", "Try another", "", { dur:1300, say:say(B), w:[LINE(`${B.h} ${X01(B.y)}`)] });
    add("any", "Decide", "Two tries can show that it isn’t always true. They can’t show that it always is.", { ask:askD(`${cap(Z.t).replace(/\.$/, "")}: always, sometimes or never?`, [[ASW[Z.an], Yes(lowF(Z.why))]].concat(["a", "s", "n"].filter(z => z !== Z.an).map(z => [ASW[z], z === "a" ? Z.an === "s" ? `One of these two isn’t true.` : `${A.h}. Is that what it says?` : z === "s" ? Z.an === "a" ? "Can you find one where it isn’t true?" : "Can you find one where it is true?" : Z.an === "a" ? `${A.h}. It is true there.` : `One of these two is true.`]))), w:[SENT(`${ASW[Z.an]}. ${Z.why}`, { ans:true, gate:"any" })] });
    add("live", "Explore", Z.one ? "Try your own number." : "Try your own numbers.", liveS());
  }
  const lowF = s => s.charAt(0).toLowerCase() + s.slice(1), X01 = y => y ? `<b class="yy">✓</b>` : `<b class="nn">✗</b>`;
  /* =====================================================================
     THE PICTURES
     ===================================================================== */
  function sceneRaw(k){ const q = S.q, sp = [], b = roomK(k), L = liveAt(k); G.hits = []; G.H1 = null; if(L){ ({ grp:pLive, div:pLive, rat:pRat, chn:pChn, asn:pAsn })[kin()](sp, k, b, L); return sp; } if(!G.card) ({ grp:pGrp, neg:pGrp, mis:pGrp, div:pGrp, dvm:pGrp, arr:pArr, rat:pRat, pat:pPat, zer:pZer, chn:pChn, srt:pSrt, asn:pAsn })[q.kind](sp, k, b); return sp; }
  const PICK = ["grp", "neg", "mis", "div", "dvm"], swOn = () => G.wide && !G.card && (PICK.includes(S.q.kind) || curId() === "live" && ["grp", "div"].includes(kin())), swH = () => swOn() ? G.u * 2.3 : 0;
  function topEq(sp, F, b, L){ rowT(sp, "eq", b.x + b.w / 2, F.top + G.u * .6, L, Math.min(G.u * 1.9, b.w * .92 / L.reduce((a, z) => a + txW(z[0], 1, z[3]) + .26, 0))); }
  const lineS = (sp, F, av) => nlI(sp, "ln", F, { st:tickI(F), nb:stepI(F), av:av || [] });

  /* ---------------- m groups of n, at any moment ----------------
     Q = { m, n }, P = { in how many groups are in (0 to 1), turn, zp, bx, tk, fin } */
  function grpS(sp, F, Q, P){
    const { m, n } = Q, k = absI(m), A = picA(), T = picT(), neg = m < 0, i1 = P.in == null ? 0 : P.in, tn = P.turn || 0, zp = P.zp || 0, sw = P.both ? 0 : seg(zp, 0, .18);   // sw: the arrows change from the turning story to the taking out story
    if(!m || !n) return;
    if(A){
      if(!neg) trainZ(sp, "tr", F, k, n, { part:i1 * k, cap:P.cap === false ? "" : gT(k, n), co:seg(i1, .85, 1) * (1 - .4 * (P.fin || 0)) });
      else {
        if(sw < 1 && i1 > 0){ const o = 1 - sw; if(tn > 0) trainZ(sp, "tg", F, k, n, { dim:.38, dash:true, lab:false, drop:false, o, cap:tn >= 1 ? gT(k, n) : "", co:.75 }); trainZ(sp, "tr", F, k, n, { part:i1 * k, turn:tn, o, room:Math.min(G.u * 5, F.Z[1] + F.ay(0) - F.box.y - G.u * 3), cap:tn <= 0 ? gT(k, n) : tn >= 1 ? "the opposite" : "", co:tn <= 0 ? seg(i1, .85, 1) : 1 }); }
        if(sw > 0 && !P.both) outA(sp, F, k, n, P, sw);
      }
    }
    if(T){ if(!neg) trayI(sp, "ty", F, k, n, { part:i1 * k, cap:A || P.cap === false ? "" : gT(k, n), co:seg(i1, .85, 1) }); else outT(sp, F, k, n, P); }
  }
  /* what a sum is divided into: the whole, then its groups */
  function pGrp(sp, k, b){
    const q = S.q, R = S.R, u = G.u, K = q.kind, A = picA(), T = picT(), ms = isS(k, "tem"); let Q = q, P = {}, E, v = R.v, whole = null, tar = 0;
    const F = roomZ(b, K === "neg" && !A ? winZ(Math.min(0, v), Math.max(0, v), 12) : R.r, { arr:A, til:T, rows:2, bot:swH() });
    if(K === "grp") P = { in:pg(k, "put", 0, .92), fin:rv(k, "ans") };
    if(K === "neg") P = { in:pg(k, "first", 0, .92), turn:rv(k, "trn"), zp:rv(k, "zp"), bx:Math.max(pg(k, "out", 0, .35), 0) * 1, tk:seg(rv(k, "out"), .05, .95), fin:A ? Math.max(seg(rv(k, "trn"), .85, 1) * (1 - seg(rv(k, "zp"), 0, .2) * (atS(k, "zp") ? 1 : 0)), seg(rv(k, "out"), .9, 1)) : seg(rv(k, "out"), .9, 1) };
    if(K === "mis"){ const w = rv(k, "who"); P = q.m > 0 ? { in:w, fin:0 } : { in:seg(w, 0, .5), turn:seg(w, .55, 1), zp:seg(w, 0, .45), bx:seg(w, .45, .55), tk:seg(w, .55, 1), both:true, fin:0 }; tar = pg(k, "aim", .2, .9); }
    if(K === "div" || K === "dvm"){
      const c = R.c, sh = R.cs === "share", w = K === "div" ? rv(k, "ans") : rv(k, "who"), lf = K === "div" ? pg(k, "lft", 0, .92) : seg(w, 0, .45); v = c;
      Q = sh ? { m:q.b, n:c } : { m:c, n:q.b };
      P = R.cs === "opp" ? { in:lf, turn:K === "div" ? w : seg(w, .5, 1), zp:K === "div" ? seg(w, 0, .4) : seg(w, 0, .45), bx:K === "div" ? seg(w, .4, .5) : seg(w, .45, .55), tk:K === "div" ? seg(w, .5, .95) : seg(w, .55, 1), both:true } : { in:w }; P.fin = 0;
      if(K === "div" || q.at) whole = q.a; else tar = 0;
    }
    /* the numbers on the line that something is pinned to */
    const fr = P.fin || 0, av = fr > 0 ? [[R.v, vs(R.v), fr]] : tar > 0 ? [[R.v, vs(R.v), tar]] : whole != null ? [[whole, vs(whole)]] : K === "dvm" && !q.at ? [[q.a, vs(q.a), seg(rv(k, "who"), .8, 1)]] : [], n0 = sp.length; lineS(sp, F, av);
    /* tiles only: the line shows one side of zero, so it waits until the sign has been decided */
    if(K === "neg" && !A){ const w = pg(k, "zp", 0, .5); for(let i = n0; i < sp.length; i++) sp[i].o = (sp[i].o == null ? 1 : sp[i].o) * w; }
    grpS(sp, F, Q, P); if(fr > 0) ansI(sp, "rs", F, R.v, fr);
    if(tar > 0){ const p = F.P(R.v), s = sideI(F, R.v, vs(R.v), u * 1.28, u * .72); sp.push(dotS("tg", p, COL.unk, u * .36, { o:tar, z:4 }), txS("tgn", s[0], s[1], vs(R.v), { fs:u * 1.28, c:COL.unk, bg:"#fce7f3", bc:COL.unk, fix:true, own:true, z:4, o:tar })); }
    if(whole != null){ /* the number that is divided: a bar on the line, and its tiles until they are in groups */
      const cl = colS(whole), p = F.P(whole), s = sideI(F, whole, vs(whole), u * 1.28, u * .72); sp.push(linS("wh", F.P(0), p, cl, { sw:Math.max(5, u * .34), h0:false, z:2, o:.85 }), dotS("whd", p, cl, u * .34, { z:4 }), txS("whn", s[0], s[1], vs(whole), { fs:u * 1.28, c:cl, bg:filS(whole), bc:cl, fix:true, own:true, z:4 }));
      if(T && R.cs !== "opp"){ const w = K === "div" ? rv(k, "ans") : rv(k, "who"); if(w < 1) tilesI(sp, "wt", F, 0, whole, sgZ(whole), { row:whole > 0 ? 0 : 1, o:1 - seg(w, .7, 1) }); } else if(T && R.cs === "opp"){ const w = K === "div" ? rv(k, "ans") : rv(k, "who"); if(w < .12) tilesI(sp, "wt", F, 0, whole, 1, { row:0, o:.35 * (1 - seg(w, 0, .1)), gh:1 }); }
    } else if(K === "dvm" && rv(k, "who") > .8){ const o = seg(rv(k, "who"), .8, 1); ansI(sp, "rs", F, q.a, o); }
    /* the sentence over it */
    if(K === "grp" || K === "neg"){ const f = K === "grp" ? P.fin : A ? seg(rv(k, "trn"), .8, 1) : P.fin; E = [[numB(q.m), q.m < 0 ? COL.unk : COL.ink], [TI, COL.ink], [numB(q.n), colS(q.n)], ["=", COL.ink, lerp(.25, 1, f)], [f > .3 ? vs(R.v) : "?", f > .3 ? COL.ans : COL.soft]]; }
    else { const [x, op, y, r] = K === "div" ? [q.a, "/", q.b, null] : R.sen, x1 = K === "div" ? R.c : R.x, f = K === "div" ? rv(k, "ans") : rv(k, "who"), on = f > .6, B = (w, g, c) => w == null ? [on ? g(x1) : "?", on ? COL.ans : COL.unk] : [g(w), c]; E = [B(x, op === "*" ? numB : vs, op === "*" ? COL.ink : colS(x || 1)), [OPS(op), COL.ink], B(y, numB, y == null ? COL.ink : colS(y)), ["=", COL.ink], B(r, vs, COL.ink)]; }
    topEq(sp, F, b, E);
  }
  /* explore: change m and n, by the buttons or by the ends */
  function stageG(m, t){ return m > 0 ? { in:seg(t, 0, .85), fin:seg(t, .86, 1) } : { in:seg(t, 0, .4), turn:seg(t, .45, .86), zp:seg(t, 0, .42), bx:seg(t, .42, .5), tk:seg(t, .5, .86), fin:seg(t, .87, 1), both:true }; }
  function pLive(sp, k, b, L){
    const u = G.u, { m, n } = L, v = m * n || 0, A = picA(), F = roomZ(b, [-32, 32], { arr:A, til:picT(), rows:2, bot:swH() }), P = stageG(m, L.t), dv = kin() === "div"; lineS(sp, F, P.fin > 0 ? [[v, vs(v), P.fin]] : []); grpS(sp, F, { m, n }, P); ansI(sp, "rs", F, v, P.fin);
    topEq(sp, F, b, dv ? L.sh ? [[vs(v), colS(v)], [DV, COL.ink], [numB(m), COL.ink], ["=", COL.ink], [vs(n), COL.ans]] : [[vs(v), colS(v)], [DV, COL.ink], [numB(n), colS(n)], ["=", COL.ink], [vs(m), COL.ans]] : [[numB(m), m < 0 ? COL.unk : COL.ink], [TI, COL.ink], [numB(n), colS(n)], ["=", COL.ink, lerp(.25, 1, P.fin)], [P.fin > .3 ? vs(v) : "?", P.fin > .3 ? COL.ans : COL.soft]]);
    const s = m < 0 ? -1 : 1, h0 = F.P(s * n, A ? F.ay(0) : -u * 1.5), h1 = F.P(v); G.H1 = { F, two:[{ i:0, d:h0 }, { i:1, d:h1 }] };
    if(P.fin >= 1){ if(!A){ sp.push(lnS("h0s", F.P(s * n), h0, colS(s * n), { sw:2.2, z:2 })); if(G.wide) sp.push(txS("h0t", h0[0], h0[1] - u * .9, "one group", { fs:u * .95, c:colS(s * n), cls:"ui", fix:true, own:true, z:4 })); } sp.push(hdlS("h0", h0, colS(s * n), u * .5), hdlS("h1", h1, COL.live, u * .56)); }
  }

  /* ---------------- an array of −1s, turned a quarter of the way round ---------------- */
  function pArr(sp, k, b){
    const q = S.q, u = G.u, m = q.m, N = absI(q.n), t = ease(pg(k, "turn", .05, .95)), top = u * 3.4, W = b.w * .86, H = b.h - top - u * 3.4, sz = Math.min(u * 3.1, W / Math.max(m, N), H / Math.max(m, N)), cx = b.x + b.w / 2, cy = b.y + top + H / 2 + u * .2, A = Math.PI / 2 * t, C = Math.cos(A), Sn = Math.sin(A); let s1 = "", s2 = "";
    for(let r = 0; r < m; r++) for(let c = 0; c < N; c++){ const x = (c - (N - 1) / 2) * sz, y = (r - (m - 1) / 2) * sz, X = cx + x * C - y * Sn, Y = cy + x * Sn + y * C, w = sz * .86; s1 += `<rect class="tz" x="${f1(X - w / 2)}" y="${f1(Y - w / 2)}" width="${f1(w)}" height="${f1(w)}" rx="${f1(w * .16)}" transform="rotate(${f1(90 * t)} ${f1(X)} ${f1(Y)})"/>`; s2 += `<text class="mt" x="${f1(X)}" y="${f1(Y + sz * .15)}" font-size="${f1(sz * .42)}" text-anchor="middle" fill="${COL.step}">${MINUS}1</text>`; }
    sp.push(rawS("ar", `<g fill="${filS(-1)}" stroke="${COL.step}" stroke-width="1.8">${s1}</g>${s2}`, { z:1 }));
    const rows = (key, R, C1, o) => { for(let i = 0; i < R; i++){ const w = C1 * sz + u * .3, h = sz * .98, y = cy + (i - (R - 1) / 2) * sz; if(o > .01) sp.push(rawS(key + i, `<rect class="tray" x="${f1(cx - w / 2)}" y="${f1(y - h / 2)}" width="${f1(w)}" height="${f1(h)}" rx="${f1(u * .5)}" fill="none" stroke="${COL.live}" stroke-width="2.8"/>`, { z:2, o })); } };
    rows("ra", m, N, k >= IDX.r1 ? 1 - seg(t, 0, .15) : 0); rows("rb", N, m, seg(t, .88, 1)); const two_ = atS(k, "r2") && S.votes.r2 != null, one = S.votes.r1 != null, fin = rv(k, "ans"), E = two_ ? `${mT(m, q.n)} = ${mT(N, -m)}` : one ? mT(m, q.n) : ""; if(E) rowT(sp, "eq", b.x + b.w / 2, b.y + u * 1.9, [[E, COL.ink], ["=", COL.ink, fin], [vs(S.R.v), COL.ans, fin]], Math.min(u * 1.8, b.w * .9 / txW(E + " = −00", 1)));
    const cp = (o, w, key) => o > .01 && capS(sp, key, cx, cy + Math.max(m, N) * sz / 2 + u * 1.7, w, { c:COL.live, fs:u, o }); cp(1 - seg(t, 0, .15), one ? `${m} rows of ${vs(q.n)}` : "", "c1"); cp(seg(t, .88, 1), two_ ? `${N} rows of ${vs(-m)}` : "", "c2");
  }

  /* ---------------- up or down at an even rate: it is 0 now ---------------- */
  function pRat(sp, k, b, L){
    const u = G.u, q = L || S.q, c = q.c, up = S.set.line !== "flat", { t, r } = q, v = t * r, T = absI(t), C = CTX[c], an = L ? 1 : rv(k, "ans"), sn = L ? 1 : rv1(k, "sen"), top = u * 3.1, bl = { x:b.x, y:b.y + top, w:b.w, h:b.h - top }, rg = L ? RRG[c] : S.R.r, F = lineI(bl, rg, up ? 0 : 1, { fx:.5, fy:.6 }), ago = t < 0;
    if(sn > .01) rowT(sp, "eq", b.x + b.w / 2, b.y + u * 1.75, [[numB(t), COL.live], [TI, COL.ink], [numB(r), colS(r)], ["=", COL.ink], [an > .7 ? vs(v) : "?", an > .7 ? COL.ans : COL.unk]], u * 1.6, { o:sn });
    /* two places next to each other: their labels move apart */
    const nd = up ? u * 1.95 : u * .7 + Math.max(txW(C.ft(0), u * 1.18) + txW(C.ft(v), u * 1.18), txW("now", u * .9, "ui") + txW(agoS(q, t), u * .9, "ui")) / 2, ap = an > .8 ? Math.max(0, nd - absI(v) * F.s) / 2 : 0, mvO = x => (x ? 1 : -1) * sgZ(v) * ap;
    const w = an * T, at = Math.min(T, w), now = sgZ(t) * r * at, P = [[mvO(0) / F.s, C.ft(0)]]; if(an > .8) P.push([v + mvO(v) / F.s, C.ft(v), seg(an, .8, 1)]); nlI(sp, "ln", F, { st:tickI(F), nb:stepI(F), av:P, z0:0 }); placeS(sp, c, F, now, 1);
    /* each hour is one arrow of r. Going back in time, they are found one by one, and they still point the way the number goes */
    const off = -u * (AO(c) + (up ? .35 : .9)), cl = colS(r), fs = u * 1.02, rs = `${r > 0 ? "+" : MINUS}${c === "bank" ? "$" : ""}${absI(r)}`, fit = up ? absI(r) * F.s > fs * 1.1 : absI(r) * F.s > txW(rs, fs, "ui") + 4;
    for(let i = 0; i < T; i++){ const p = clamp(w - i, 0, 1); if(p <= .01) break; const s = sgZ(t) * i * r, e = s + sgZ(t) * r * p, a = F.P(ago ? e : s, off), z = F.P(ago ? s : e, off); sp.push(linS("h" + i, a, z, cl, { sw:Math.max(3.2, u * .24), h0:false, z:3 }), dotS("ho" + i, a, cl, u * .18, { z:3 })); if(fit){ const m = sideI(F, s + sgZ(t) * r / 2, rs, fs, off - u * .42, "ui"); sp.push(txS("ht" + i, m[0], m[1], rs, { fs, c:cl, cls:"ui", fix:true, own:true, z:3, o:seg(p, .6, 1) })); } }
    const pt = (key, x, h, c1, f, o) => { sp.push(dotS("d" + key, F.P(x), c1, u * .34, { o })); numC(sp, "n" + key, F, x, h, c1, f, o, (up ? -1 : 1) * mvO(x)); }; pt("z", 0, C.ft(0), COL.start, "#dbeafe", 1); if(an > .8 && v) pt("v", v, C.ft(v), COL.ans, "#dcfce7", seg(an, .8, 1));
    /* when: beside each place */
    const f2 = u * .9, WL2 = up ? Math.max(...[0, v].map(x => txW(C.ft(x), u * 1.18))) + u * 1.9 : 0, st = up ? Math.max(1, Math.ceil(f2 * 1.35 / Math.max(1, absI(r) * F.s))) : Math.max(1, Math.ceil((Math.max(...[1, T].map(x => txW(agoS(q, sgZ(t) * x), f2, "ui"))) + 8) / Math.max(1, absI(r) * F.s)));
    for(let i = 0; i <= T; i++){ const o = i ? clamp(w - i + 1, 0, 1) : 1; if(o < .4 || i && i !== T && (i % st || (T - i) < st || ap > 0)) continue; const x = sgZ(t) * i * r, h = i ? agoS(q, sgZ(t) * i) : "now", mv = !i || i === T ? (up ? -1 : 1) * mvO(i) : 0, p = up ? [F.P(x)[0] + u * .85 + WL2 + txW(h, f2, "ui") / 2, F.P(x)[1] + f2 * .34 + mv] : [F.P(x)[0] + mv, F.P(x)[1] + u * 3.3]; sp.push(txS("w" + i, clamp(p[0], b.x + txW(h, f2, "ui") / 2 + 2, b.x + b.w - txW(h, f2, "ui") / 2 - 2), p[1], h, { fs:f2, c:i ? COL.live : COL.start, cls:"ui", fix:true, own:true, z:3, o:seg(o, .4, 1) })); }
  }
  const RRG = { temp:[-25, 25], lift:[-6, 10], bank:[-25, 25] }, rv1 = (k, id) => { const i = IDX[id]; return i == null || k < i ? 0 : k > i ? 1 : S.votes[id] == null ? 0 : 1; };
  const agoS = (q, t) => { if(G.wide) return agoW(q, t); const n = absI(t), h = `${n}\u00a0${q.c === "lift" ? "sec" : q.c === "temp" ? "h" : n === 1 ? "day" : "days"}`; return t < 0 ? h + " ago" : "in " + h; };
  function numC(sp, key, F, v, h, c, f, o, mv){ if(o != null && o <= .01) return; const fs = G.u * 1.18, p = sideI(F, v, h, fs, G.u * .85); if(mv) absI(F.P(1)[0] - F.P(0)[0]) < 1 ? p[1] += mv : p[0] += mv; sp.push(txS(key, p[0], p[1], h, { fs, c, bg:f, bc:c, fix:true, own:true, z:4, o:o == null ? 1 : o })); }

  /* ---------------- rows of sentences, each with an arrow from zero ---------------- */
  function rowsS(sp, b, L, r, o){
    const u = G.u, n = L.length, tw = Math.max(...L.map(z => txW(z.w || z.t, u * 1.2) + txW(" = ", u * 1.2) + txW(vs(z.v), u * 1.2))) + u * 1.5, b2 = { x:b.x + tw, y:b.y, w:b.w - tw, h:b.h }, rh = Math.min(u * 2.6, (b.h - u * 3.6) / n), yT = b.y + Math.max(0, (b.h - rh * n - u * 3) / 2) + rh * .5, yA = yT + rh * (n - .5) + u * .8, F = lineI(b2, r, 1, { fy:(yA - b2.y) / b2.h });
    lineS(sp, F, []); const zx = F.P(0)[0]; sp.push(lnS("al", [zx, yT - rh * .5], [zx, yA], COL.soft, { sw:2, dash:"4 5", z:0, o:.6 }));
    L.forEach((z, i) => { if(z.o <= .01) return; const y = yT + i * rh, off = y - F.Z[1], fs = u * 1.2, E = [[z.t, COL.ink], ["=", COL.ink], [z.a > .4 ? vs(z.v) : "?", z.a > .4 ? COL.ans : COL.unk]], w = E.reduce((s, e) => s + txW(e[0], fs) + fs * .26, 0); rowT(sp, "r" + i, b.x + tw - u * .8 - w / 2, y + fs * .34, E, fs, { o:z.o }); if(z.hi) sp.push(rawS("rh" + i, `<rect x="${f1(b.x)}" y="${f1(y - rh * .46)}" width="${f1(tw - u * .3)}" height="${f1(rh * .92)}" rx="${f1(u * .4)}" fill="#fef9c3"/>`, { z:0, o:z.hi })); if(z.a > .01) if(z.v) arrZ(sp, "v" + i, F, 0, z.v, [off], colS(z.v), { part:z.a, drop:false, sw:z.big ? u * .36 : 0 }); else sp.push(dotS("v" + i, F.P(0, off), COL.ink, u * .28, { o:z.a })); });
    return F;
  }
  function pPat(sp, k, b){
    const q = S.q, R = S.R; rowsS(sp, b, R.M.map((m, i) => { const o = i < 4 ? pg(k, "up", i * .17, i * .17 + .4) : i === 4 ? atS(k, "x1") ? 1 : 0 : atS(k, "x3") ? 1 : 0, a = i < 4 ? o : i === 4 ? rv(k, "x1") : seg(rv(k, "x3"), i === 5 ? 0 : .5, i === 5 ? .5 : 1); return { t:mT(m, q.n), v:m * q.n || 0, o, a, big:isS(k, "sm") && i > 3, w:mT(-3, q.n) }; }), R.r);
  }
  function pSrt(sp, k, b){ rowsS(sp, b, S.R.X.map(([t, v], i) => { const id = "p" + (i + 1), nw = isS(k, id) && S.votes[id] == null; return { t, v, o:1, a:rv(k, id), hi:nw ? 1 : 0, w:S.R.X.map(z => z[0]).reduce((a, z) => txW(z, 1) > txW(a, 1) ? z : a) }; }), S.R.r); }

  /* ---------------- two parts that have to make 0 ---------------- */
  function pZer(sp, k, b){
    const q = S.q, R = S.R, u = G.u, { m, n } = q, v = R.v, F = roomZ(b, R.r, { til:false, rows:2, top:u * 3.4 }), a1 = pg(k, "one", 0, .9), ms = rv(k, "must"), sm = pg(k, "sm", 0, .8), T = rv(k, "tot"); lineS(sp, F, sm > .8 ? [[-v, vs(-v)]] : a1 > .9 && sm <= 0 ? [[v, vs(v)]] : []);
    rowT(sp, "eq", b.x + b.w / 2, F.top + u * .2, [[mT(m, n), colS(v)], ["+", COL.ink], [mT(-m, n), COL.unk], ["=", COL.ink, T], [rv1(k, "zer") ? "0" : mT(0, n), rv1(k, "zer") ? COL.ans : COL.ink, T]], Math.min(u * 1.7, b.w * .94 / (txW(`${mT(m, n)} + ${mT(-m, n)} = ${mT(0, n)}`, 1) + 1.1)));
    if(a1 > 0) arrZ(sp, "a1", F, 0, v, 0, colS(v), { part:a1, lab:`${mT(m, n)} = ${vs(v)}`, lo:seg(a1, .6, 1), o:1 - .5 * sm });
    if(atS(k, "must")){ const x0 = lerp(v, 0, sm), c = ms > .5 ? COL.ans : COL.unk; if(ms <= 0) arrZ(sp, "a2", F, v, 0, 1, COL.unk, { dash:"7 5", lab:`${mT(-m, n)} = ?`, o:.9 }); else arrZ(sp, "a2", F, x0, x0 - v, 1, c, { lab:`${mT(-m, n)} = ${ms > .5 ? vs(-v) : "?"}`, drop:sm > .9 || sm <= 0 }); }
    const p = sm > .8 ? -v : v, o = sm > .8 ? seg(sm, .8, 1) : seg(a1, .9, 1) * (1 - seg(sm, 0, .3)); if(o > 0){ const c = sm > .8 ? COL.ans : colS(v); sp.push(dotS("d1", F.P(p), c, u * .34, { o })); numC(sp, "n1", F, p, vs(p), c, sm > .8 ? "#dcfce7" : filS(v), o); }
  }

  /* ---------------- a chain: each negative number turns the arrow round ----------------
     cn: the negative numbers are counted; tn: the arrow turns, once for each of them; sz: the size is there */
  function pChn(sp, k, b, L0){
    const u = G.u, q = L0 || S.q, { L, O } = q, n = negN(L), v = chV(L, O), cn = L0 ? 1 : rv(k, "tn"), tn = L0 ? clamp(q.tt == null ? 1 : q.tt, 0, 1) : rv(k, "sgn"), sz = L0 ? tn >= 1 ? 1 : 0 : rv(k, "siz");
    /* the chain; under each negative number its turn, and under every number which way the arrow faces after it */
    const T = L.map((x, i) => i || O[0] !== "/" ? numB(x) : vs(x)), W1 = T.map(t => txW(t, 1)), gap = 1.5, w1 = W1.reduce((a, w) => a + w, 0) + gap * (L.length - 1), E2 = `= ${vs(v)}`, wE = txW(E2, 1) + .5, fs = Math.min(u * 2.5, b.w * .94 / (w1 + wE)), y = b.y + Math.min(b.h * .2, u * 4.2); let x = b.x + b.w / 2 - (w1 + wE * sz) * fs / 2; const X = [];
    T.forEach((t, i) => { const w = W1[i] * fs, c = x + w / 2; X.push(c); sp.push(txS("c" + i, c, y, t, { fs, c:L[i] < 0 ? COL.step : COL.start, fix:true, own:true, halo:false })); if(i < L.length - 1) sp.push(txS("o" + i, x + w + gap * fs / 2, y, OPS(O[i]), { fs, c:COL.ink, fix:true, own:true, halo:false })); x += w + gap * fs; });
    if(sz > .01) sp.push(txS("eqr", x - gap * fs + (wE - .5) * fs / 2 + fs * .4, y, E2, { fs, c:COL.ans, fix:true, own:true, o:sz, halo:false }));
    const prog = tn * n, yT = y + fs * .3 + u * 1.5, y2 = yT + u * 1.25, aw = Math.min(u * 1.5, fs * .62); let seen = 0;
    L.forEach((z, i) => { const isN = z < 0; if(isN) seen++; const m = seen, d = m % 2 ? -1 : 1, c = d < 0 ? COL.step : COL.start, on = tn <= 0 ? 0 : n ? seg(prog - m, isN ? -.4 : -.3, 0) : tn; if(isN && cn > 0){ const o = seg(cn * n - (m - 1), 0, .6); if(o > .01) sp.push(txS("ft" + i, X[i], yT, L.length > 3 && !G.wide ? vs(m) : `turn ${m}`, { fs:u * .95, c:COL.live, cls:"ui", fix:true, own:true, o })); } if(on > .01) sp.push(linS("f" + i, [X[i] - d * aw, y2], [X[i] + d * aw, y2], c, { sw:Math.max(3.4, u * .26), h0:false, o:on })); });
    /* which way it faces: it starts to the right, and turns at zero */
    const yA = b.y + b.h - Math.min(b.h * .16, u * 3.6), yR = yA - u * 1.7, lw = b.w * .92, cx = b.x + b.w / 2, len = lw * .36, room = Math.max(u * 1.2, Math.min(len * .6, yR - (y2 + u * 1.8)));
    sp.push(rawS("ax", `<line x1="${f1(cx - lw / 2)}" y1="${f1(yA)}" x2="${f1(cx + lw / 2)}" y2="${f1(yA)}" stroke="${COL.line}" stroke-width="3"/><path d="M${f1(cx + lw / 2 + u * .5)} ${f1(yA)}l${f1(-u * .7)} ${f1(-u * .36)}v${f1(u * .72)}z M${f1(cx - lw / 2 - u * .5)} ${f1(yA)}l${f1(u * .7)} ${f1(-u * .36)}v${f1(u * .72)}z" fill="${COL.line}"/><path d="M${f1(cx)} ${f1(yA - u * .7)}V${f1(yA + u * .7)}" stroke="${COL.ink}" stroke-width="4" stroke-linecap="round"/><path d="M${f1(cx)} ${f1(yR)}V${f1(yA - u * .7)}" stroke="#94a3b8" stroke-width="1.6" stroke-dasharray="2 4"/>`, { z:0 }));
    capS(sp, "l0", cx, yA + u * 1.95, "0", { cls:"mt", c:COL.ink, fs:u * 1.1 }); capS(sp, "l1", cx - lw * .34, yA + u * 1.75, "negative", { c:COL.step, fs:u }); capS(sp, "l2", cx + lw * .34, yA + u * 1.75, "positive", { c:COL.start, fs:u });
    const full = Math.min(n, Math.floor(prog + 1e-9)), fr = prog - full, a0 = full % 2, A = Math.PI * (a0 + (fr > 0 ? ease(fr) : 0)), dr = Math.cos(A), up = absI(Math.sin(A)), t = [cx + len * dr, yR - room * up], cA = mixC(COL.start, COL.step, clamp((1 - dr) / 2, 0, 1)), dl = Math.hypot(t[0] - cx, t[1] - yR) || 1, e = [(t[0] - cx) / dl, (t[1] - yR) / dl], hl = u * 1.5, hw = u * .72, m = [t[0] - e[0] * hl, t[1] - e[1] * hl];
    if(fr > 0 && fr < 1){ const Q = []; for(let i = 0; i <= 24; i++){ const B = Math.PI * (a0 + i / 24); Q.push([cx + len * Math.cos(B), yR - room * absI(Math.sin(B))]); } sp.push(plS("arc", Q, "#94a3b8", { sw:2, dash:"3 6", z:1, soft:true, o:.8 })); }
    sp.push(rawS("big", `<path d="M${f1(cx)} ${f1(yR)}L${f1(m[0])} ${f1(m[1])}" stroke="${cA}" stroke-width="${f1(Math.max(5, u * .42))}" stroke-linecap="round"/><path d="M${f1(t[0])} ${f1(t[1])}L${f1(m[0] - e[1] * hw)} ${f1(m[1] + e[0] * hw)}L${f1(m[0] + e[1] * hw)} ${f1(m[1] - e[0] * hw)}Z" fill="${cA}"/><circle cx="${f1(cx)}" cy="${f1(yR)}" r="${f1(u * .4)}" fill="${cA}"/>`, { z:3 }));
    if(sz > .01) sp.push(txS("bv", cx + len * (v < 0 ? -1 : 1), yR - u * 1.3, vs(v), { fs:u * 1.6, c:COL.ans, bg:"#dcfce7", bc:COL.ans, fix:true, own:true, z:4, o:sz }));
  }

  /* ---------------- a sentence, tried with two numbers ---------------- */
  function pAsn(sp, k, b, L){
    const q = S.q, u = G.u, Z = AS[q.i], two_ = !L && atS(k, "two"), [a, c] = L ? [L.a, L.b] : Z.ex[two_ ? 1 : 0], p = L ? 1 : two_ ? pg(k, "two", 0, 1) : pg(k, "one", 0, 1), [h, v] = asE(Z, a, c), big = Math.max(absI(a), absI(c), absI(v), 9), r = L ? [-40, 40] : S.R.r, F = roomZ(b, r, { til:false, rows:2, top:u * 3.2 }), f = seg(p, .55, 1), y = Z.f(a, c); lineS(sp, F, f > 0 ? [[v, vs(v), f]] : []);
    rowT(sp, "eq", b.x + b.w / 2, F.top + u * .3, [[h, COL.ink], ["=", COL.ink, f], [vs(v), COL.ans, f]], u * 1.8);
    if(a) arrZ(sp, "xa", F, 0, a, 0, colS(a), { part:seg(p, 0, .25), lab:vs(a), lo:seg(p, .15, .25) }); const c2 = Z.x === "m" ? null : Z.one ? null : c; if(c2) arrZ(sp, "xb", F, Z.x === "+" ? a : 0, Z.x === "+" ? a + c2 : c2, 1, colS(c2), { part:seg(p, .25, .5), lab:vs(c2), lo:seg(p, .4, .5) }); ansI(sp, "rs", F, v, f);
    if(f > .5 && !L){ const t = y ? "true for this one" : "not true for this one"; capS(sp, "tf", b.x + b.w / 2, F.Z[1] + u * 4.6, t, { c:y ? COL.ans : "#be123c", fs:u * 1.1, o:seg(f, .5, 1) }); }
  }
  /* ---------------- the question card ---------------- */
  function cardParts(){
    const q = S.q, R = S.R, K = q.kind, T = h => `<div class="taskL">${h}</div>`, big = h => `<span class="eqn">${h}</span>`;
    if(K === "grp") return { t:"Put groups in", s:"Multiplying", slot:big(mH(q.m, q.n)), note:"Will the answer be positive or negative? Decide first." };
    if(K === "arr") return { t:"Turn the array", s:`Tiles of ${MINUS}1`, slot:big(`${q.m} rows of ${absI(q.n)}`), fig:arrFig(q), note:`Every tile is ${IN(-1)}. What does the array show?` };
    if(K === "rat") return { t:R.C.t, s:q.t < 0 ? "Before now" : "After now", slot:T(`${R.say}<br>${R.ask}`), note:"Don’t work it out yet. How would you write it?" };
    if(K === "mis") return { t:"What goes in the box?", s:"One number is missing", slot:big(senH(R.sen)), note:"Sign first, then size." };
    if(K === "neg") return { t:"Take groups out", s:"Multiplying by a negative number", slot:big(mH(q.m, q.n)), note:"Will the answer be positive or negative? Decide first." };
    if(K === "pat") return { t:"Follow the pattern", s:"One group fewer each time", slot:`<div class="pat">${[3, 2, 1, 0].map(m => `<span>${mH(m, q.n, m * q.n || 0)}</span>`).join("")}<span>${NW(`${mT(-1, q.n)} = ?`)}</span></div>`, note:"What comes next?" };
    if(K === "zer") return { t:"It has to be", s:"Two parts that make 0", slot:big(`${mH(q.m, q.n)} + ${mH(-q.m, q.n)}`), note:"How many groups is that altogether?" };
    if(K === "div") return { t:"Undo it", s:"Dividing", slot:big(dH(q.a, q.b)), note:"Will the answer be positive or negative? Decide first." };
    if(K === "dvm") return { t:"What goes in the box?", s:"One number is missing", slot:big(senH(R.sen)), note:`Which multiplication says the same?` };
    if(K === "chn") return { t:"Sign first, then size", s:`${cap(wN(q.L.length))} numbers`, slot:big(chH(q.L, q.O)), note:"Will the answer be positive or negative?" };
    if(K === "srt") return { t:"Two minus signs", s:"Four sentences", slot:`<div class="pat two">${R.X.map(x => `<span>${NW(x[0])}</span>`).join("")}</div>`, note:"Which of these are positive?" };
    return { t:"Always, sometimes or never?", s:R.Z.one ? "For any integer that isn’t 0" : "For any two integers that aren’t 0", slot:T(R.Z.t), note:"Try some numbers in your head first." };
  }
  function arrFig(q){ const m = q.m, N = absI(q.n), s = 26; let t = ""; for(let r = 0; r < m; r++) for(let c = 0; c < N; c++) t += `<rect x="${c * s + 2}" y="${r * s + 2}" width="${s - 4}" height="${s - 4}" rx="4" fill="#ffedd5" stroke="#c2410c" stroke-width="1.6"/><text class="mt" x="${c * s + s / 2}" y="${r * s + s / 2 + 4.2}" font-size="11.5" text-anchor="middle" fill="#c2410c">${MINUS}1</text>`; return `<svg viewBox="0 0 ${N * s} ${m * s}" style="width:${N * s}px;max-width:100%;height:auto" role="img" aria-label="${m} rows of ${N} tiles, each worth negative 1">${t}</svg>`; }

  /* =====================================================================
     EXPLORE
     ===================================================================== */
  const kin = () => { const K = S.q.kind; return ["grp", "arr", "neg", "mis", "pat", "zer"].includes(K) ? "grp" : ["div", "dvm"].includes(K) ? "div" : ["chn", "srt"].includes(K) ? "chn" : K; };
  function firstLive(){
    const q = S.q, R = S.R, k = kin(), sm = (v, mx) => absI(v) <= mx ? v : sgZ(v) * (mx - 1);
    if(k === "grp" || k === "div"){ let m = q.m, n = q.n; if(q.kind === "pat") m = -3; if(q.kind === "zer") m = -q.m; if(k === "div"){ m = R.c; n = q.b; if(R.cs === "share"){ m = q.b; n = R.c; } } return { m:sm(m, 5), n:sm(n, 6), t:1, sh:k === "div" && R.cs === "share" ? 1 : 0, ch:null }; }
    if(k === "rat"){ const c = q.c; return { c, r:c === "lift" ? sm(q.r, 3) : sm(q.r, 5), t:c === "lift" ? sgZ(q.t) * Math.min(absI(q.t), q.t * q.r > 0 ? 3 : 2) : sm(q.t, 5), ch:null }; }
    if(k === "chn"){ const L = q.kind === "srt" ? [-q.a, -q.b] : q.L.slice(0, 5); return { L:L.map(v => sm(v, 6)), O:L.slice(1).map(() => "*"), tt:1, ch:null }; }
    const [a, b] = R.Z.ex[1]; return { a, b:b || 2, tr:R.Z.ex.map(e => [e[0], e[1] || 0]), ch:null };
  }
  function needLive(){ if(S.live && S.live.key === qKey) return S.live; S.live = Object.assign({ key:qKey }, firstLive()); return S.live; }
  const gv = L => L.m * L.n || 0, NX = 6;
  const CH = {
    grp:[() => { const v = pick([6, 8, 10, 12, 15, 20, 18]); return { h:`Make ${v} with two negative numbers.`, ok:L => L.m < 0 && L.n < 0 && gv(L) === v }; }, () => { const v = -pick([6, 8, 10, 12, 15, 20]); return { h:`Make ${IN(v)} by putting groups in.`, ok:L => L.m > 0 && gv(L) === v }; }, () => { const v = -pick([6, 8, 10, 12, 15, 20]); return { h:`Make ${IN(v)} by taking groups out.`, ok:L => L.m < 0 && gv(L) === v }; }, () => { const n = pick([2, 3, 4, 5]), m = two(() => rnd(2, 5), z => z === n); return { h:`Use groups of ${n} to get to ${IN(-m * n)}.`, ok:L => L.n === n && L.m === -m }; }, () => ({ h:"Make 0. How many ways are there?", ok:L => gv(L) === 0 }), () => ({ h:"Take groups of a negative number out. Which side of zero do you get to?", ok:L => L.m < 0 && L.n < 0 }), () => { const m = rnd(2, 4); return { h:`Take out ${m} groups, and end at a number greater than ${m * 4 - 1}.`, ok:L => L.m === -m && gv(L) > m * 4 - 1 }; }],
    div:[() => ({ h:"Divide a positive number, and get a negative answer.", ok:L => gv(L) > 0 && (L.sh ? L.n : L.m) < 0 }), () => ({ h:"Divide a negative number, and get a positive answer.", ok:L => gv(L) < 0 && (L.sh ? L.n : L.m) > 0 }), () => { const m = -rnd(2, 5); return { h:`Make a division with the answer ${IN(m)}, where the number you divide is positive.`, ok:L => (L.sh ? L.n : L.m) === m && gv(L) > 0 }; }, () => { const [m, n] = two(() => [rnd(2, 5), rnd(2, 6)], z => z[0] === z[1]); return { h:`Make a sentence that starts ${NW(`${vs(-m * n)} ${DV}`)} and has the answer ${m}.`, ok:L => gv(L) === -m * n && (L.sh ? L.n : L.m) === m }; }],
    chn:[() => ({ h:"Use 3 negative numbers.", ok:L => negN(L.L) === 3 }), () => { const v = pick([-12, -24, -30, 24, 30, 36]); return { h:`Make ${IN(v)} with 3 numbers.`, ok:L => L.L.length === 3 && chV(L.L, L.O) === v }; }, () => { const v = pick([16, 24, 36]); return { h:`Make ${v} with 4 numbers, and at least one of them negative.`, ok:L => L.L.length === 4 && negN(L.L) > 0 && chV(L.L, L.O) === v }; }, () => ({ h:"Make a negative answer with 4 numbers.", ok:L => L.L.length === 4 && chV(L.L, L.O) < 0 }), () => ({ h:"Use 4 negative numbers. Which way does it face at the end?", ok:L => negN(L.L) === 4 })],
    rat:[() => ({ h:"Get to a place above 0 with something that goes down.", ok:L => L.r < 0 && L.t * L.r > 0 }), () => ({ h:"Get to a place below 0 with something that goes up.", ok:L => L.r > 0 && L.t * L.r < 0 }), () => { const v = pick([4, 6]) * pm(); return { h:`Get to ${IN(v)}, before now.`, ok:L => L.t < 0 && L.t * L.r === v }; }]
  };
  const okCh = (c, L) => !!(c && c.ok(L));
  function newChal(L){ const C = CH[kin()]; if(!C) return null; for(let i = 0; i < 60; i++){ const c = pick(C)(L); if(!okCh(c, L) && !(L.ch && L.ch.h === c.h)) return c; } return null; }

  const segB = (act, L, on) => `<div class="segB">${L.map(([v, t]) => `<button type="button" class="ovChip${v === on ? " on" : ""}" data-act="${act}" data-v="${v}" aria-pressed="${v === on}">${t}</button>`).join("")}</div>`;
  const stN = (v, d) => v + d === 0 ? 2 * d + v : v + d;   // never 0
  function liveCard(){
    const L = needLive(), k = kin(), c = L.ch, done = okCh(c, L), R = S.R;
    if(k === "grp"){
      const { m, n } = L, v = gv(L), a = absI(m), w = !m ? "No groups go in, so it is worth 0." : m > 0 ? `Put in ${gW(m, n)}.` : `The opposite of ${gW(a, n)}: take ${a === 1 ? "it" : "them"} out.`;
      return `<div class="bigN sm">${mH(m, n, v)}</div>${stepr("sm", "Groups", IN(m), m <= -5, m >= 5)}${stepr("sn", "In each", IN(n), n <= -NX, n >= NX)}${vsay(w, "ask")}<div class="ovBtns">${chip("play", 1, "▶ Play it", " go", !m)}</div>${chalB(L, c && c.h, done)}`;
    }
    if(k === "div"){
      const { m, n } = L, v = gv(L), F4 = [mH(m, n, v), mH(n, m, v), dH(v, n, m), dH(v, m, n)].filter((h, i, A) => A.indexOf(h) === i), sh = L.sh, now = sh ? dH(v, m, n) : dH(v, n, m);
      return `<div class="fam4">${F4.map((h, i) => `<span class="${h === now ? "on" : ""}">${h}</span>`).join("")}</div>${segB("shw", [["0", "Count"], ["1", "Share"]], String(sh))}${sh ? stepr("sm", "Share into", IN(m), m <= 1, m >= 5) + stepr("sn", "In each", IN(n), n <= -NX, n >= NX) : stepr("sn", "Groups of", IN(n), n <= -NX, n >= NX) + stepr("sm", "Answer", IN(m), m <= -5, m >= 5)}<div class="ovBtns">${chip("play", 1, "▶ Play it", " go")}</div>${chalB(L, c && c.h, done)}`;
    }
    if(k === "rat"){
      const v = L.t * L.r, C = CTX[L.c], [say] = RAT[L.c](Object.assign({ w:S.q.w }, L)), l = L.c === "lift", rm = l ? 3 : 5, lim = (t, r) => absI(t) > 5 || absI(r) > rm || l && (t * r > 10 || t * r < -6);
      return `<div class="stm">${nbT(say)}</div>${segB("ctx", [["temp", "°C"], ["lift", "Lift"], ["bank", "$"]], L.c)}${stepr("sr", `Each ${HR[L.c][0]}`, IN(L.r), lim(L.t, stN(L.r, -1)), lim(L.t, stN(L.r, 1)))}${stepr("st", "When", IN(L.t), lim(stN(L.t, -1), L.r), lim(stN(L.t, 1), L.r))}${vsay(`${cap(agoW(L, L.t))}: ${mH(L.t, L.r, v)}, so ${C.f(v)}.`, "ask")}${chalB(L, c && c.h, done)}`;
    }
    if(k === "chn"){
      const n = negN(L.L), v = chV(L.L, L.O);
      return `<div class="facs">${L.L.map((x, i) => `<div class="fac1"><button type="button" data-act="fu" data-v="${i}" aria-label="more"${x >= 6 ? " disabled" : ""}>+</button><b class="${x < 0 ? "cStep" : "cStart"}">${vs(x)}</b><button type="button" data-act="fd" data-v="${i}" aria-label="less"${x <= -6 ? " disabled" : ""}>−</button><button type="button" class="flp" data-act="ff" data-v="${i}" aria-label="change the sign">±</button></div>`).join("")}</div><div class="ovBtns">${chip("add", 1, "One more number", "", L.L.length >= 5)}${chip("less", 1, "One less", "", L.L.length <= 2)}</div>${vsay(`${n} negative ${n === 1 ? "number" : "numbers"}, so ${n} ${n === 1 ? "turn" : "turns"}: <b>${v < 0 ? "negative" : "positive"}</b>.`, "ask")}<div class="ovBtns">${chip("play", 1, "▶ Play it", " go", !n)}</div>${chalB(L, c && c.h, done)}`;
    }
    const Z = R.Z, y = Z.f(L.a, L.b), T = L.tr.map(([a, b]) => Z.f(a, b)), yes = T.filter(x => x === true).length, no = T.filter(x => x === false).length;
    return `<div class="taskL">${Z.t}</div>${stepr("sa", Z.one ? "Your number" : "First", IN(L.a), L.a <= -6, L.a >= 6)}${Z.one ? "" : stepr("sb", "Second", IN(L.b), L.b <= -6, L.b >= 6)}${vsay(y == null ? "It doesn’t say anything about these two." : y ? "It is <b>true</b> here." : "It <b>isn’t true</b> here.", y == null ? "ask" : y ? "good" : "bad")}<div class="tryL">Tried: true ${yes}, not true ${no}.</div>`;
  }

  /* ---------------- hands on the board ---------------- */
  const tipH = p => { const Z = G.H1; if(!Z || !Z.two) return null; return Z.two.map(h => ({ h, d:dist(p, h.d) })).filter(x => x.d < Math.max(G.u * 1.7, 26)).sort((a, b) => a.d - b.d || b.h.i - a.h.i).map(x => x.h)[0] || null; };
  function handDown(p){ if(!liveOn() || S.go) return false; const h = tipH(p), L = needLive(); if(!h) return false; const v = G.H1.F.V(p), s = L.m < 0 ? -1 : 1; S.drag = { i:h.i, s, dv:(h.i ? gv(L) : s * L.n) - v }; return true; }
  function handMove(p){
    const D = S.drag, Z = G.H1; if(!D || !Z) return; const L = needLive(), v = Z.F.V(p) + D.dv;
    if(!D.i){ const n = Math.round(D.s * v); if(n) L.n = clamp(n, -NX, NX); return; }
    const m = clamp(Math.round(v / L.n), L.sh ? 1 : -5, 5); if(m || kin() === "grp") L.m = m || 0;
  }
  function handUp(){}
  function handOver(p){ return liveOn() && tipH(p) ? "grab" : ""; }
  function onAct(act, v){
    if(!liveOn() || S.go) return; const L = needLive(), d = +v, k = kin();
    if(act === "sm") L.m = L.sh ? clamp(L.m + d, 1, 5) : k === "div" ? clamp(stN(L.m, d), -5, 5) : clamp(L.m + d, -5, 5); else if(act === "shw"){ L.sh = d; if(d) L.m = absI(L.m); }
    else if(act === "sn") L.n = clamp(stN(L.n, d), -NX, NX);
    else if(act === "sr") L.r = stN(L.r, d); else if(act === "st") L.t = stN(L.t, d);
    else if(act === "ctx"){ L.c = v; if(v === "lift"){ L.r = clamp(L.r, -3, 3); while(L.t * L.r > 10 || L.t * L.r < -6) L.t -= sgZ(L.t); } }
    else if(act === "sa" || act === "sb"){ L[act[1]] = clamp(stN(L[act[1]], d), -6, 6); if(!L.tr.some(z => z[0] === L.a && (S.R.Z.one || z[1] === L.b))) L.tr.push([L.a, L.b]); }
    else if(act === "fu" || act === "fd"){ L.L[d] = clamp(stN(L.L[d], act === "fu" ? 1 : -1), -6, 6); } else if(act === "ff") L.L[d] = -L.L[d];
    else if(act === "add"){ if(L.L.length < 5){ L.L.push(2); L.O.push("*"); } } else if(act === "less"){ if(L.L.length > 2){ L.L.pop(); L.O.pop(); } }
    else if(act === "play"){ if(k === "chn"){ const n = negN(L.L); L.tt = 0; goLive({ tt:1 }, 500 + 800 * n, () => { L.tt = 1; draw(); }); } else { L.t = 0; goLive({ t:1 }, L.m < 0 ? 4600 : 2600, () => { L.t = 1; draw(); }); } return; }
    else if(act === "chal") L.ch = newChal(L);
    draw();
  }
  function dynText(){ return null; }

  /* ---------------- which pictures: a switch on the board ---------------- */
  const PICS = [["both", "Both"], ["arr", "Arrows"], ["til", "Tiles"]], sw = document.createElement("div");
  sw.className = "picSw"; sw.setAttribute("role", "group"); sw.setAttribute("aria-label", "Pictures"); sw.innerHTML = PICS.map(([v, t]) => `<button type="button" data-p="${v}">${t}</button>`).join("");
  /* a step that the other picture hasn't got: the step there that does the same work */
  const SAME = { first:["zp"], trn:["out"], zp:["first"], out:["trn"] };
  function setPics(v){ if(v === S.set.pics) return; S.set.pics = v; delete urlKeep.pics; save(); $("picSel").value = v; const L = S.live, was = curId(); rework(); if(was !== "live" && IDX[was] == null){ const to = (SAME[was] || []).find(i => IDX[i] != null); if(to){ S.step = IDX[to]; draw(); } } if(was === "live" && L){ S.live = Object.assign({}, L, { key:qKey }); draw(); } }
  sw.addEventListener("pointerdown", e => e.stopPropagation());
  sw.addEventListener("click", e => { const b = e.target.closest("[data-p]"); if(b){ e.stopPropagation(); setPics(b.dataset.p); } });
  const picsOn = () => !!S.q && (PICK.includes(S.q.kind) || curId() === "live" && ["grp", "div"].includes(kin()));
  function onDraw(){ const on = G.wide && S.step > 0 && picsOn(); sw.hidden = !on; sw.dataset.on = S.set.pics; if(on) sw.querySelectorAll("button").forEach(b => b.setAttribute("aria-pressed", String(b.dataset.p === S.set.pics))); }
  return {
      reset(){ lastSvg = ""; REST.clear(); HOLD.clear(); },
      get $(){ return $; },
      get AO(){ return AO; },
      get AS(){ return AS; },
      get ASW(){ return ASW; },
      get BOX(){ return BOX; },
      get CC(){ return CC; },
      get CH(){ return CH; },
      get CODE(){ return CODE; },
      get COL(){ return COL; },
      get CTX(){ return CTX; },
      get DEFQ(){ return DEFQ; },
      get DN(){ return DN; },
      get DOT(){ return DOT; },
      get DV(){ return DV; },
      get EQ(){ return EQ; },
      get EXP(){ return EXP; },
      get F1(){ return F1; },
      get FIRST(){ return FIRST; },
      get FN(){ return FN; },
      get FONTS(){ return FONTS; },
      get FR(){ return FR; },
      get G(){ return G; },
      get GR(){ return GR; },
      get HC(){ return HC; },
      get HIDE(){ return HIDE; },
      get HOLD(){ return HOLD; },
      get HR(){ return HR; },
      get ICON(){ return ICON; },
      get IDX(){ return IDX; },
      get IN(){ return IN; },
      get LASTR(){ return LASTR; },
      get LINE(){ return LINE; },
      get LM(){ return LM; },
      get LMIX(){ return LMIX; },
      get LTGT(){ return LTGT; },
      get LV(){ return LV; },
      get MC(){ return MC; },
      get MINUS(){ return MINUS; },
      get MN(){ return MN; },
      get NAMES(){ return NAMES; },
      get NB(){ return NB; },
      get NUM(){ return NUM; },
      get NW(){ return NW; },
      get NX(){ return NX; },
      get N_(){ return N_; },
      get O(){ return O; },
      get OPS(){ return OPS; },
      get ORD(){ return ORD; },
      get OVS(){ return OVS; },
      get PCN(){ return PCN; },
      get PICK(){ return PICK; },
      get PICS(){ return PICS; },
      get PN(){ return PN; },
      get PT(){ return PT; },
      get PU(){ return PU; },
      get RAD(){ return RAD; },
      get RAT(){ return RAT; },
      get RC(){ return RC; },
      get REST(){ return REST; },
      get REVEAL(){ return REVEAL; },
      get RN(){ return RN; },
      get RRG(){ return RRG; },
      get RV(){ return RV; },
      get S(){ return S; },
      get SAME(){ return SAME; },
      get SENT(){ return SENT; },
      get SET0(){ return SET0; },
      get SGW(){ return SGW; },
      get SQ(){ return SQ; },
      get ST(){ return ST; },
      get STEPS(){ return STEPS; },
      get STEPS_I(){ return STEPS_I; },
      get STOP(){ return STOP; },
      get STORE(){ return STORE; },
      get TABS(){ return TABS; },
      get TAG(){ return TAG; },
      get TENS(){ return TENS; },
      get TI(){ return TI; },
      get TW(){ return TW; },
      get VF(){ return VF; },
      get WL(){ return WL; },
      get X01(){ return X01; },
      get Yes(){ return Yes; },
      get absI(){ return absI; },
      get absR(){ return absR; },
      get agoS(){ return agoS; },
      get agoW(){ return agoW; },
      get an(){ return an; },
      get ansI(){ return ansI; },
      get apartI(){ return apartI; },
      get archI(){ return archI; },
      get archP(){ return archP; },
      get archRoom(){ return archRoom; },
      get armI(){ return armI; },
      get arrFig(){ return arrFig; },
      get arrZ(){ return arrZ; },
      get asDec(){ return asDec; },
      get asE(){ return asE; },
      get askD(){ return askD; },
      get atLev(){ return atLev; },
      get atRest(){ return atRest; },
      get atS(){ return atS; },
      get barP(){ return barP; },
      get blend(){ return blend; },
      get boxAt(){ return boxAt; },
      get boxF(){ return boxF; },
      get boxOf(){ return boxOf; },
      get buildSteps(){ return buildSteps; },
      get calledBack(){ return calledBack; },
      get cand(){ return cand; },
      get cap(){ return cap; },
      get capS(){ return capS; },
      get cardFig(){ return cardFig; },
      get cardParts(){ return cardParts; },
      get cardWrap(){ return cardWrap; },
      get chH(){ return chH; },
      get chT(){ return chT; },
      get chV(){ return chV; },
      get chalB(){ return chalB; },
      get chip(){ return chip; },
      get chips(){ return chips; },
      get chipsOf(){ return chipsOf; },
      get clamp(){ return clamp; },
      get cmpQ(){ return cmpQ; },
      get cmpT(){ return cmpT; },
      get colS(){ return colS; },
      get curId(){ return curId; },
      get curveS(){ return curveS; },
      get dH(){ return dH; },
      get dSeg(){ return dSeg; },
      get dT(){ return dT; },
      get dashA(){ return dashA; },
      get decE(){ return decE; },
      get decOf(){ return decOf; },
      get decS(){ return decS; },
      get decT(){ return decT; },
      get declutter(){ return declutter; },
      get derive(){ return derive; },
      get dist(){ return dist; },
      get divAsk(){ return divAsk; },
      get doneS(){ return doneS; },
      get dotH(){ return dotH; },
      get dotS(){ return dotS; },
      get dots(){ return dots; },
      get draw(){ return draw; },
      get dtS(){ return dtS; },
      get duoS(){ return duoS; },
      get dynText(){ return dynText; },
      get ease(){ return ease; },
      get easeOf(){ return easeOf; },
      get eqP(){ return eqP; },
      get eqQ(){ return eqQ; },
      get esc(){ return esc; },
      get exact(){ return exact; },
      get f1(){ return f1; },
      get fH(){ return fH; },
      get facs(){ return facs; },
      get farZ(){ return farZ; },
      get filS(){ return filS; },
      get firstLive(){ return firstLive; },
      get fracS(){ return fracS; },
      get fracW(){ return fracW; },
      get frame(){ return frame; },
      get gBtn(){ return gBtn; },
      get gT(){ return gT; },
      get gW(){ return gW; },
      get gcd(){ return gcd; },
      get goneG(){ return goneG; },
      get grows(){ return grows; },
      get grpQ(){ return grpQ; },
      get grpS(){ return grpS; },
      get grpW(){ return grpW; },
      get gv(){ return gv; },
      get handDown(){ return handDown; },
      get handMove(){ return handMove; },
      get handOver(){ return handOver; },
      get handUp(){ return handUp; },
      get haveZ(){ return haveZ; },
      get hdlS(){ return hdlS; },
      get hex3(){ return hex3; },
      get hitB(){ return hitB; },
      get holdA(){ return holdA; },
      get hopsI(){ return hopsI; },
      get idAt(){ return idAt; },
      get inp(){ return inp; },
      get isHex(){ return isHex; },
      get isInt(){ return isInt; },
      get isS(){ return isS; },
      get kin(){ return kin; },
      get kindOf(){ return kindOf; },
      get kindT(){ return kindT; },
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
      get lineI(){ return lineI; },
      get lineS(){ return lineS; },
      get listAnd(){ return listAnd; },
      get liveAt(){ return liveAt; },
      get liveCard(){ return liveCard; },
      get liveD(){ return liveD; },
      get liveOn(){ return liveOn; },
      get liveS(){ return liveS; },
      get lnS(){ return lnS; },
      get lowF(){ return lowF; },
      get ltgt(){ return ltgt; },
      get lw(){ return lw; },
      get mH(){ return mH; },
      get mT(){ return mT; },
      get makeQ(){ return makeQ; },
      get markI(){ return markI; },
      get met(){ return met; },
      get mis(){ return mis; },
      get mixAdd(){ return mixAdd; },
      get mixC(){ return mixC; },
      get mixV(){ return mixV; },
      get mixW(){ return mixW; },
      get mk1(){ return mk1; },
      get mk2(){ return mk2; },
      get mk3(){ return mk3; },
      get mk4(){ return mk4; },
      get money(){ return money; },
      get mxH(){ return mxH; },
      get nbT(){ return nbT; },
      get needLive(){ return needLive; },
      get neg(){ return neg; },
      get negN(){ return negN; },
      get newChal(){ return newChal; },
      get nlF(){ return nlF; },
      get nlI(){ return nlI; },
      get nlS(){ return nlS; },
      get nmH(){ return nmH; },
      get nmS(){ return nmS; },
      get nmT(){ return nmT; },
      get nmW(){ return nmW; },
      get nnT(){ return nnT; },
      get noDot(){ return noDot; },
      get noOrph(){ return noOrph; },
      get numB(){ return numB; },
      get numC(){ return numC; },
      get numV(){ return numV; },
      get okCh(){ return okCh; },
      get okQ(){ return okQ; },
      get onAct(){ return onAct; },
      get onDraw(){ return onDraw; },
      get onLine(){ return onLine; },
      get onStepDone(){ return onStepDone; },
      get onVote(){ return onVote; },
      get oneText(){ return oneText; },
      get opZ(){ return opZ; },
      get oppV(){ return oppV; },
      get optsL(){ return optsL; },
      get outA(){ return outA; },
      get outT(){ return outT; },
      get outcomeOf(){ return outcomeOf; },
      get ovFor(){ return ovFor; },
      get pArr(){ return pArr; },
      get pAsn(){ return pAsn; },
      get pChn(){ return pChn; },
      get pGrp(){ return pGrp; },
      get pLive(){ return pLive; },
      get pN(){ return pN; },
      get pPat(){ return pPat; },
      get pRat(){ return pRat; },
      get pSrt(){ return pSrt; },
      get pZer(){ return pZer; },
      get partN(){ return partN; },
      get partW(){ return partW; },
      get pctT(){ return pctT; },
      get pg(){ return pg; },
      get pgS(){ return pgS; },
      get picA(){ return picA; },
      get picT(){ return picT; },
      get pick(){ return pick; },
      get picsOn(){ return picsOn; },
      get pinAt(){ return pinAt; },
      get pinF(){ return pinF; },
      get pinI(){ return pinI; },
      get pinW(){ return pinW; },
      get plS(){ return plS; },
      get plU(){ return plU; },
      get placeS(){ return placeS; },
      get plain(){ return plain; },
      get plotAt(){ return plotAt; },
      get pm(){ return pm; },
      get qSig(){ return qSig; },
      get r6(){ return r6; },
      get rat(){ return rat; },
      get ratH(){ return ratH; },
      get ratQ(){ return ratQ; },
      get ratT(){ return ratT; },
      get rawS(){ return rawS; },
      get readNum(){ return readNum; },
      get reduceMotion(){ return reduceMotion; },
      get renderBoard(){ return renderBoard; },
      get renderOverlay(){ return renderOverlay; },
      get renderSprite(){ return renderSprite; },
      get resFor(){ return resFor; },
      get rightA(){ return rightA; },
      get ringsI(){ return ringsI; },
      get rnd(){ return rnd; },
      get rodS(){ return rodS; },
      get roomK(){ return roomK; },
      get roomZ(){ return roomZ; },
      get rowT(){ return rowT; },
      get rowsS(){ return rowsS; },
      get rtW(){ return rtW; },
      get runStep(){ return runStep; },
      get rv(){ return rv; },
      get rv1(){ return rv1; },
      get sH(){ return sH; },
      get said(){ return said; },
      get save(){ return save; },
      get say2(){ return say2; },
      get sayIt(){ return sayIt; },
      get sayN(){ return sayN; },
      get sceneAt(){ return sceneAt; },
      get sceneRaw(){ return sceneRaw; },
      get seg(){ return seg; },
      get segB(){ return segB; },
      get senH(){ return senH; },
      get setChips(){ return setChips; },
      get setPics(){ return setPics; },
      get setTab(){ return setTab; },
      get sgK(){ return sgK; },
      get sgZ(){ return sgZ; },
      get shortZ(){ return shortZ; },
      get shufBy(){ return shufBy; },
      get shuffle(){ return shuffle; },
      get sideI(){ return sideI; },
      get sideOf(){ return sideOf; },
      get signed(){ return signed; },
      get sizeW(){ return sizeW; },
      get spanI(){ return spanI; },
      get spanZ(){ return spanZ; },
      get stN(){ return stN; },
      get stageG(){ return stageG; },
      get stepI(){ return stepI; },
      get stepr(){ return stepr; },
      get stepsArr(){ return stepsArr; },
      get stepsAsn(){ return stepsAsn; },
      get stepsChn(){ return stepsChn; },
      get stepsDiv(){ return stepsDiv; },
      get stepsDvm(){ return stepsDvm; },
      get stepsFor(){ return stepsFor; },
      get stepsGrp(){ return stepsGrp; },
      get stepsMis(){ return stepsMis; },
      get stepsNeg(){ return stepsNeg; },
      get stepsPat(){ return stepsPat; },
      get stepsRat(){ return stepsRat; },
      get stepsSrt(){ return stepsSrt; },
      get stepsZer(){ return stepsZer; },
      get stopLive(){ return stopLive; },
      get sumH(){ return sumH; },
      get sumS(){ return sumS; },
      get sw(){ return sw; },
      get swH(){ return swH; },
      get swOn(){ return swOn; },
      get symR(){ return symR; },
      get tabX(){ return tabX; },
      get tickI(){ return tickI; },
      get tile(){ return tile; },
      get tiles(){ return tiles; },
      get tilesI(){ return tilesI; },
      get tipH(){ return tipH; },
      get tipOf(){ return tipOf; },
      get tog(){ return tog; },
      get told(){ return told; },
      get topEq(){ return topEq; },
      get topHs(){ return topHs; },
      get topRes(){ return topRes; },
      get topSig(){ return topSig; },
      get trainZ(){ return trainZ; },
      get trayI(){ return trayI; },
      get tsp(){ return tsp; },
      get turnZ(){ return turnZ; },
      get two(){ return two; },
      get txS(){ return txS; },
      get txW(){ return txW; },
      get uni(){ return uni; },
      get unit2(){ return unit2; },
      get verdict(){ return verdict; },
      get voteQ(){ return voteQ; },
      get vs(){ return vs; },
      get vsay(){ return vsay; },
      get wN(){ return wN; },
      get wake(){ return wake; },
      get wayW(){ return wayW; },
      get wholeS(){ return wholeS; },
      get winZ(){ return winZ; },
      get zoomR(){ return zoomR; }
  };
})(HOOK);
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


  /* =====================================================================
     WHERE DO THE BRACKETS GO?: settings
     ===================================================================== */
  const STORE = "mmt.whereDoTheBracketsGo.v1";
  const TABS = [1, 2, 3, 4];
  const TAG = { 1:"Move brackets", 2:"Hidden brackets", 3:"Stories", 4:"Calculator" };
  const SET0 = { tab:1, lev:"mix", what:true, tem:false };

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
  function optsL(L, n){ const O2 = [], W = {}, seen = new Set(); L.forEach(z => { if(!z) return; const [h, why, svg] = z, key = String(h).replace(/<span class="fd">/g, "/").replace(/<span class="rd">/g, "^").replace(/<[^>]+>/g, "").replace(/\s/g, "") + (svg || ""); if(seen.has(key) || O2.length >= (n || 3)) return; seen.add(key); const id = "abcd"[O2.length]; O2.push(svg ? [id, String(h), svg] : [id, String(h)]); W[id] = why; }); return { ok:"a", opts:O2, why:W }; }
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


  /* ================= relate/ints.js: integers on a number line that stands up, lies flat, and swings over at zero (the Integers series) =================
     After stage.js, bits.js, steps.js and parts.js.
       the line   lineI(b, r, t, o) the frame: b the room, r = [a, b] the numbers at its ends, t from 0 (upright) to 1 (flat). F.P(v, off) the point beside v: off > 0 is the side the
                  numbers are on (right of an upright line, under a flat one), off < 0 the side for things and cards. F.V(p) the number level with a point. nlI draws it: st the marks,
                  nb the numbers (a step, a list or a function), turning keeps every mark and number on its own place; no, zo and z0 fade the numbers, zero and its number
       on it      armI an arrow from zero (its length is the size, the way it points is the direction) · pinI a number on a card, joined to its place · archI v going over zero to −v
       words      CTX the six situations: temp, sea, lift, bank, golf, time. Each has its zero, its two directions, and how a number (f for the page, ft for the board), a size and a comparison are said
       numbers    symR(m) an even range that holds ±m · stepI(F) how often a number fits beside the line, tickI(F) a mark · zoomR closing in on part of the line · IN a number in the text, never broken from its sign · oppV(v) the opposite */
  const IN = v => `<span class="nw">${vs(v)}</span>`, oppV = v => v === 0 ? 0 : -v, absI = Math.abs, wayW = v => v > 0 ? "positive" : v < 0 ? "negative" : "zero", LTGT = (a, b) => a < b ? "&lt;" : a > b ? "&gt;" : "=", ltgt = (a, b) => a < b ? "<" : a > b ? ">" : "=";
  const plU = (n, one, many) => `${vs(n)}\u00a0${n === 1 ? one : many}`;
  const CTX = {
    temp:{ t:"Temperature", zero:"0°C", z2:"zero", up:"Above zero", dn:"Below zero", u1:"degree", ft:v => vs(v) + "°C", size:n => plU(n, "degree", "degrees"), more:"warmer", less:"colder", mst:"warmest", lst:"coldest", what:"temperature" },
    sea:{ t:"Sea level", zero:"sea level", z2:"sea level", up:"Above sea level", dn:"Below sea level", u1:"m", ft:v => vs(v) + "\u00a0m", size:n => `${vs(n)}\u00a0m`, more:"higher", less:"lower", mst:"highest", lst:"lowest", what:"height" },
    lift:{ t:"In a lift", zero:"the ground floor", z2:"the ground floor", up:"Above the ground floor", dn:"Below the ground floor", u1:"floor", ft:v => "floor\u00a0" + vs(v), size:n => plU(n, "floor", "floors"), more:"higher", less:"lower", mst:"highest", lst:"lowest", what:"floor" },
    bank:{ t:"Money", zero:"$0", z2:"$0", up:"Money to spend", dn:"Money owed", u1:"$1", ft:v => money(v), size:n => `$${vs(n)}`, more:"has more money", less:"has less money", mst:"most money", lst:"least money", what:"balance" },
    golf:{ t:"Golf", zero:"par", z2:"par", up:"Over par", dn:"Under par", u1:"shot", ft:v => vs(v), size:n => plU(n, "shot", "shots"), more:"took more shots", less:"took fewer shots", mst:"most shots", lst:"fewest shots", what:"score" },
    time:{ t:"A rocket launch", zero:"lift-off", z2:"lift-off", up:"After lift-off", dn:"Before lift-off", u1:"second", ft:v => vs(v) + "\u00a0s", size:n => plU(n, "second", "seconds"), more:"later", less:"earlier", mst:"latest", lst:"earliest", what:"time", flat:true }
  };
  Object.values(CTX).forEach(c => { c.f = v => `<span class="nw">${c.ft(v)}</span>`; });
  const symR = m => { const M = [6, 8, 10, 12, 15, 20, 25, 30, 40, 50, 60, 80, 100, 120, 150, 200, 250, 300, 400, 500, 600, 800, 1000, 1200].find(x => x >= m * 1.02) || Math.ceil(m * 1.1 / 100) * 100; return [-M, M]; };
  /* closing in on part of the line: t from 0 (all of it) to 1, at an even rate of zoom */
  function zoomR(w0, w1, t){ if(!w1 || t <= 0) return w0; if(t >= 1) return w1; const a = w0[1] - w0[0], z = w1[1] - w1[0], w = a * Math.pow(z / a, t), l = lerp(w0[0], w1[0], (a - w) / (a - z || 1)); return [l, l + w]; }
  const STEPS_I = [1, 2, 5, 10, 20, 25, 50, 100, 200, 250, 500];

  function lineI(b, r, t, o){
    o = o || {}; const u = G.u, e = t, L0 = Math.max(60, b.h - u * 2.6), L1 = Math.max(60, b.w - u * 3), n = r[1] - r[0], s = lerp(L0 / n, L1 / n, e), th = e * Math.PI / 2, d = [Math.sin(th), -Math.cos(th)], m = [Math.cos(th), Math.sin(th)], c = (r[0] + r[1]) / 2;
    const C0 = [b.x + b.w * (o.fx == null ? .5 : o.fx), b.y + b.h / 2], C1 = [b.x + b.w / 2, b.y + b.h * (o.fy == null ? .56 : o.fy)], C = lerp2(C0, C1, e), Z = [C[0] - d[0] * c * s, C[1] - d[1] * c * s];
    return { Z, d, m, s, t:e, a:r[0], b:r[1], s0:L0 / n, s1:L1 / n, box:b, P:(v, off) => [Z[0] + d[0] * v * s + m[0] * (off || 0), Z[1] + d[1] * v * s + m[1] * (off || 0)], V:p => ((p[0] - Z[0]) * d[0] + (p[1] - Z[1]) * d[1]) / s, off:p => (p[0] - Z[0]) * m[0] + (p[1] - Z[1]) * m[1] };
  }
  /* how often a number fits beside the line: for the way it lies now, or for both ways when it is going to turn */
  function stepI(F, o){ o = o || {}; const fs = o.fs || G.u * .92, w = Math.max(txW(vs(F.a), fs), txW(vs(F.b), fs)), up = F.t < 1 || o.both, fl = F.t > 0 || o.both; return STEPS_I.find(k => (!up || k * F.s0 >= fs * 1.3) && (!fl || k * F.s1 >= w + fs * .55) && (!o.of || k % o.of === 0)) || STEPS_I[STEPS_I.length - 1]; }
  const tickI = (F, k) => [1, 2, 5, 10, 20, 50, 100].find(x => x >= (k || 1) && x * Math.min(F.s0, F.s1) >= 5) || 100;
  /* where the middle of a word goes, so that it clears the line whichever way the line lies */
  const sideI = (F, v, h, fs, off, cls) => { const w = txW(h, fs, cls), g = off < 0 ? -1 : 1, k = absI(off), p = F.P(v, g * lerp(k + w / 2, k + fs * .5, F.t)); return [p[0], p[1] + fs * .34]; };
  function nlI(sp, key, F, o){
    o = o || {}; const u = G.u, op = o.o == null ? 1 : o.o, fs = o.fs || u * .92, st = o.st || 1, nb = o.nb == null ? stepI(F) : o.nb, L = [], q = (v, z) => { const a = F.P(v, -z), c = F.P(v, z); return `M${f1(a[0])} ${f1(a[1])}L${f1(c[0])} ${f1(c[1])}`; }, e0 = F.P(F.a - u * .85 / F.s), e1 = F.P(F.b + u * .85 / F.s);
    const on = typeof nb === "function" ? nb : Array.isArray(nb) ? v => nb.includes(v) : v => nb > 0 && isInt(v / nb); let mi = "", ma = "";
    for(let i = Math.ceil(F.a / st - 1e-9); i * st <= F.b + 1e-9; i++){ const v = i * st; if(v === 0) continue; if(on(v)){ L.push(v); ma += q(v, u * .46); } else mi += q(v, u * .27); }
    if(Array.isArray(nb)) nb.forEach(v => { if(v && !L.includes(v)){ L.push(v); ma += q(v, u * .46); } });
    const tip = (p, g) => { const h = u * .62, w = u * .34; return `M${f1(p[0] + g * F.d[0] * h)} ${f1(p[1] + g * F.d[1] * h)}L${f1(p[0] + F.m[0] * w)} ${f1(p[1] + F.m[1] * w)}L${f1(p[0] - F.m[0] * w)} ${f1(p[1] - F.m[1] * w)}Z`; };
    sp.push(rawS(key, `<path class="tk" d="${mi || "M0 0"}" stroke="${COL.soft}" stroke-width="1.6" fill="none"/><path class="tk" d="${ma || "M0 0"}" stroke="${COL.line}" stroke-width="2.3" fill="none"/><line x1="${f1(e0[0])}" y1="${f1(e0[1])}" x2="${f1(e1[0])}" y2="${f1(e1[1])}" stroke="${COL.line}" stroke-width="3"/><path d="${tip(e1, 1)}${tip(e0, -1)}" fill="${COL.line}"/>`, { z:1, o:op, lines:[{ x1:e0[0], y1:e0[1], x2:e1[0], y2:e1[1] }] }));
    const no = o.no == null ? 1 : o.no, lab = o.lab || vs, zo = o.zo == null ? 1 : o.zo;
    const in0 = F.a <= 0 && F.b >= 0; if(in0) sp.push(rawS(key + "z", `<path class="tk" d="${q(0, u * .72)}" stroke="${COL.ink}" stroke-width="4" stroke-linecap="round"/>`, { z:1, o:op * zo }));
    /* av: [[v, words, opacity], …] cards that sit among the numbers. A number they cover gives way */
    const under = (v, w) => 1 - Math.max(0, ...(o.av || []).map(([x, h, z]) => absI(x - v) * F.s < lerp(fs * 1.55, (txW(h, u * 1.18) + w) / 2 + u * .5, F.t) ? z == null ? 1 : z : 0));
    L.concat(in0 ? [0] : []).forEach(v => { const h = lab(v), z = v === 0, f = z ? fs * 1.12 : fs, p = sideI(F, v, h, f, u * .78), gv = under(v, txW(h, f)); if(gv <= .02) return; sp.push(txS(key + "n" + v, p[0], p[1], h, { fs:f, c:z ? COL.ink : COL.muted, fix:true, own:true, z:2, o:op * gv * (z ? zo * (o.z0 == null ? 1 : o.z0) : no) })); });
  }
  /* an arrow from zero to v, beside the line. part: how much of it is there; lab: what is written beside it */
  function armI(sp, key, F, v, off, c, o){
    o = o || {}; const part = o.part == null ? 1 : o.part, op = o.o == null ? 1 : o.o; if(!v || part <= .01 || op <= .01) return; const a = F.P(0, off), z = F.P(v * part, off);
    sp.push(linS(key, a, z, c, { sw:o.sw || Math.max(3.4, G.u * .26), h0:false, z:2, o:op }));
    if(o.lab){ const fs = o.fs || G.u * 1.02, p = sideI(F, v * part / 2, plain(o.lab), fs, off + (off < 0 ? -1 : 1) * G.u * .42, "ui"); sp.push(txS(key + "t", p[0], p[1], o.lab, { fs, c, cls:"ui", fix:!o.alts, own:true, z:3, o:op * (o.lo == null ? 1 : o.lo) })); }
  }
  /* a number on a card, joined to its place on the line. lv: how far out it sits (0, 1, 2) */
  const pinW = (h, fs, cls) => txW(h, fs, cls) + fs * .9, pinF = o => (o && o.fs) || G.u * 1.18;
  function pinAt(F, v, h, o){ o = o || {}; const fs = pinF(o), w = pinW(h, fs, o.cls), hh = fs * 1.55, g = o.gap == null ? G.u * 1.25 : o.gap, lv = o.lv || 0, st = lerp(w + G.u * .5, hh + G.u * .4, F.t), off = o.at == null ? g + lerp(w, hh, F.t) / 2 + lv * st : o.at; return { p:F.P(v, -off), w, h:hh, fs, off }; }
  function pinI(sp, key, F, v, h, c, o){
    o = o || {}; const op = o.o == null ? 1 : o.o; if(op <= .01) return null; const Q = pinAt(F, v, h, o), p = o.p || Q.p, q = F.P(v), dv = [q[0] - p[0], q[1] - p[1]], k = Math.min(1, Math.min(Q.w / 2 / Math.max(1e-6, absI(dv[0])), Q.h / 2 / Math.max(1e-6, absI(dv[1])))), a = [p[0] + dv[0] * k, p[1] + dv[1] * k];
    if(o.stem !== 0) sp.push(lnS(key + "s", a, q, c, { sw:2.2, z:2, o:op * (o.stem == null ? 1 : o.stem), dash:o.dash }), dotS(key + "d", q, c, G.u * .3, { z:3, o:op * (o.stem == null ? 1 : o.stem) }));
    sp.push(rawS(key + "b", `<rect x="${f1(p[0] - Q.w / 2)}" y="${f1(p[1] - Q.h / 2)}" width="${f1(Q.w)}" height="${f1(Q.h)}" rx="${f1(Q.h * .26)}" fill="${o.f || "#fff"}" stroke="${o.sc || c}" stroke-width="${o.sel ? 3.6 : 2.3}"${o.dash ? ` stroke-dasharray="${o.dash}"` : ""}/>`, { z:3, o:op, keep:{ x0:p[0] - Q.w / 2, x1:p[0] + Q.w / 2, y0:p[1] - Q.h / 2, y1:p[1] + Q.h / 2 } }), txS(key + "t", p[0], p[1] + Q.fs * .34, h, { fs:Q.fs, c, cls:o.cls, halo:false, fix:true, own:true, z:4, o:op }));
    return { x:p[0], y:p[1], w:Q.w, h:Q.h, tip:q };
  }
  /* two pins that would touch: the one further out goes to the next row */
  const apartI = (F, a, b, wa, wb, fs) => absI(a - b) * F.s < lerp(fs * 1.8, (wa + wb) / 2 + G.u * .3, F.t);
  /* v goes over zero to −v, a part t of the way. The arch is as wide as the trip and no taller than the room */
  function archP(F, v, t, room){ const A = Math.PI * t, w = absI(v), h = Math.min(w * F.s, room); return F.P(v * Math.cos(A), -h * Math.sin(A)); }
  function archI(sp, key, F, v, t, c, room, o){
    o = o || {}; if(!v || t <= .005) return; const P = []; for(let i = 0; i <= 30; i++) P.push(archP(F, v, t * i / 30, room)); sp.push(plS(key, P, c, { sw:2.4, dash:"7 6", z:1, soft:true, o:o.o == null ? .75 : o.o }));
    if(t < .995) sp.push(dotS(key + "d", P[30], c, G.u * .32, { z:4 })); else sp.push(dotS(key + "e", F.P(-v), c, G.u * .3, { z:3 }));
  }
  const archRoom = F => Math.max(G.u * 2, lerp(Math.min(F.Z[0] - F.box.x, F.box.w * .46), F.Z[1] - F.box.y, F.t) - G.u * .9);
  /* equal jumps along the line, each with what it is worth. part: how many of them are there yet */
  function hopsI(sp, key, F, from, step, n, c, part, lab){
    const h = Math.min(absI(step) * F.s * .5, G.u * 1.5), fs = G.u * .82, T = n * (part == null ? 1 : part); let d = ""; const A = v => { const p = F.P(v); return `${f1(p[0])} ${f1(p[1])}`; };
    for(let i = 0; i < n; i++){ const t = clamp(T - i, 0, 1); if(t <= 0) break; const a = from + i * step, z = a + step * t, m = F.P((a + z) / 2, -h * 1.9 * Math.min(1, t * 1.2)); d += `M${A(a)}Q${f1(m[0])} ${f1(m[1])} ${A(z)}`; if(lab && t >= 1){ const p = sideI(F, a + step / 2, lab, fs, -h - G.u * .2); if(absI(step) * F.s > lerp(fs * 1.15, txW(lab, fs) + 4, F.t)) sp.push(txS(key + "t" + i, p[0], p[1], lab, { fs, c, fix:true, own:true, z:3 })); } }
    if(d) sp.push(rawS(key, `<path d="${d}" fill="none" stroke="${c}" stroke-width="2.6" stroke-linecap="round"/>`, { z:2 }));
  }
  /* from a to b, with how far it is */
  function spanI(sp, key, F, a, b, off, c, lab, o){
    o = o || {}; const op = o.o == null ? 1 : o.o, part = o.part == null ? 1 : o.part; if(op <= .01 || part <= .01) return; const z = lerp(a, b, part), e = G.u * .42, A = F.P(a, off - e), B = F.P(a, off + e), C = F.P(z, off - e), D = F.P(z, off + e);
    sp.push(lnS(key, F.P(a, off), F.P(z, off), c, { sw:2.8, z:2, o:op }), lnS(key + "a", A, B, c, { sw:2.8, z:2, o:op }), lnS(key + "b", C, D, c, { sw:2.8, z:2, o:op }));
    if(lab){ const fs = o.fs || G.u * 1.12, p = sideI(F, (a + z) / 2, plain(lab), fs, off + (off < 0 ? -1 : 1) * G.u * .5, "ui"); sp.push(txS(key + "t", p[0], p[1], lab, { fs, c, cls:"ui", fix:true, own:true, z:3, o:op * (o.lo == null ? 1 : o.lo) })); }
  }


  /* ================= relate/zpairs.js: adding and subtracting integers as arrows on a flat line, and as tiles under the steps they match (the Integers series) =================
     After ints.js. One tile is one step of the line, and sits right under it: 1s in the top row, −1s in the bottom row. A 1 over a −1 is a zero pair, and on the line it is one step there and one step back.
       numbers    sgZ(v) its sign · colS(v) blue above zero, orange below · filS(v) the same, pale · opZ(q) q.a + q.b or q.a − q.b · shortZ(q) how many zero pairs a subtraction needs, haveZ(q) how many tiles of the right kind are there already · spanZ(q) every place the arrows go
       the room   roomZ(b, r, o) the frame (a lineI) with rows of arrows over the line and tiles under it: o = { arr, til, rows, top, bot }. F.ay(row) and F.ty(row) are the heights of an arrow and of a row of tiles
       pieces     tilesI(sp, key, F, from, to, sign, o) a run of tiles, laid from one number towards another: part how much of it, gh from 0 (there) to 1 (taken out: only a dashed edge), dx, dy, seam a line between runs · ringsI round zero pairs ·
                  arrZ an arrow in a row above the line · turnZ an arrow that turns round on its tail · rowT(sp, key, x, y, [[words, colour, opacity] …], fs) one line of maths, each part with its own colour
       the whole  duoS(sp, F, q, P) a sum at any moment. P = { a1, b1 how much of each number is in, ring zero pairs marked, zp zero pairs put in, tk taken out, fin the answer, arr, til, cap words under the tiles } */
  const sgZ = v => v < 0 ? -1 : v > 0 ? 1 : 0, colS = v => v < 0 ? COL.step : COL.start, filS = v => v < 0 ? "#ffedd5" : "#dbeafe";
  const opZ = q => q.op === "+" ? q.a + q.b : q.a - q.b, haveZ = q => sgZ(q.a) === sgZ(q.b) ? absI(q.a) : 0, shortZ = q => Math.max(0, absI(q.b) - haveZ(q));
  /* a subtraction that is short: the zero pairs go from a to here and back */
  const farZ = q => { const s = sgZ(q.b), n = shortZ(q); return haveZ(q) ? q.a + s * n : q.a - s * n; };
  const spanZ = q => { const P = [0, q.a, opZ(q)]; if(q.op === "-"){ if(shortZ(q)) P.push(farZ(q)); P.push(q.a + q.b); } return [Math.min(...P), Math.max(...P)]; };
  function winZ(lo, hi, least){ const n = hi - lo, p = Math.max(1, Math.round(n * .05)); lo -= p; hi += p; const m = least || 10; while(hi - lo < m) hi - 0 <= 0 - lo ? hi++ : lo--; return [lo, hi]; }
  function roomZ(b, r, o){
    o = o || {}; const u = G.u, s0 = Math.max(60, b.w - u * 3) / (r[1] - r[0]), th = o.til === false ? 0 : clamp(s0 * .92, u * 1.05, u * 1.95), g = u * .3, rows = o.arr === false ? 0 : o.rows || 2, top = o.top == null ? u * 2.7 : o.top, bot = o.bot || 0, up0 = rows ? u * 1.1 + rows * u * 2.05 : u * 1, dn = th ? u * 2.35 + th * 2 + g + u * 1.5 : u * 2.2, T = top + up0 + dn + bot, k = T > b.h && rows ? clamp((b.h - top - dn - bot - u * 1.1) / (rows * u * 2.05), .6, 1) : 1, up = rows ? u * 1.1 + rows * u * 2.05 * k : up0, free = Math.max(0, b.h - top - up - dn - bot), y = b.y + top + up + free * .5;
    const F = lineI(b, r, 1, { fy:(y - b.y) / b.h }); return Object.assign(F, { th, tg:g, k, ay:row => -(u * 1.35 + row * u * 2.05 * k), ty:row => u * 2.35 + row * (th + g), top:b.y + top * .5 + free * .22 });
  }
  function tilesI(sp, key, F, a, z, s, o){
    o = o || {}; const n = absI(z - a), part = o.part == null ? 1 : o.part, op = o.o == null ? 1 : o.o, gh = o.gh || 0; if(n < 1e-6 || part <= .005 || op <= .01 || !F.th) return;
    const d = sgZ(z - a), row = o.row == null ? s > 0 ? 0 : 1 : o.row, h = F.th, y = F.Z[1] + F.ty(row) + (o.dy || 0), c = colS(s), f = filS(s), big = F.s >= 17, each = F.s >= 9, X = v => F.Z[0] + v * F.s + (o.dx || 0); let a1 = "", a2 = "", tx = "";
    const box = (x0, w, oq) => { const i = Math.min(1.6, w * .07); a1 += `<rect class="tz" x="${f1(x0 + i)}" y="${f1(y)}" width="${f1(Math.max(.5, w - 2 * i))}" height="${f1(h)}" rx="${f1(Math.min(h, w) * .2)}"${oq < 1 ? ` opacity="${oq.toFixed(2)}"` : ""}/>`; };
    if(each) for(let i = 0; i < Math.round(n); i++){ const t = clamp(part * n - i, 0, 1); if(t <= 0) break; const L = Math.min(a + d * i, a + d * (i + 1)); box(X(L), F.s, t); if(big && t > .5) tx += `<text class="mt" x="${f1(X(L + .5))}" y="${f1(y + h * .5 + Math.min(h * .5, F.s * .46) * .34)}" font-size="${f1(Math.min(h * .5, F.s * .46))}" text-anchor="middle" fill="${c}">${s < 0 ? MINUS + "1" : "1"}</text>`; }
    else box(X(Math.min(a, a + d * n * part)), n * part * F.s, 1);
    a2 = a1;
    sp.push(rawS(key, `${gh < 1 ? `<g fill="${f}" stroke="${c}" stroke-width="${each ? 1.7 : 2.2}" opacity="${(1 - gh).toFixed(3)}">${a1}</g><g opacity="${(1 - gh).toFixed(3)}">${tx}</g>` : ""}${gh > 0 ? `<g fill="none" stroke="${c}" stroke-width="1.4" stroke-dasharray="3 3" opacity="${(gh * .55).toFixed(3)}">${a2}</g>` : ""}`, { z:2, o:op }));
    if(!each && gh < .5 && n * part * F.s > G.u * 1.6) sp.push(txS(key + "n", X(a + d * n * part / 2), y + h * .5 + G.u * .36, vs(s * Math.round(n * part)), { fs:G.u * 1.02, c, halo:false, fix:true, own:true, z:3, o:op * (1 - gh * 2) }));
  }
  function ringsI(sp, key, F, a, z, o){
    o = o || {}; const op = o.o == null ? 1 : o.o, n = Math.round(absI(z - a)); if(!n || op <= .01 || !F.th) return; const u = G.u, y0 = F.Z[1] + F.ty(0) - u * .22, h = 2 * F.th + F.tg + u * .44, lo = Math.min(a, z), one = F.s >= 14; let d = "";
    for(let i = 0; i < (one ? n : 1); i++){ const x = F.Z[0] + (lo + i) * F.s, w = one ? F.s : n * F.s, g = one ? Math.min(1.2, w * .04) : -2; d += `<rect class="rz" x="${f1(x + g)}" y="${f1(y0)}" width="${f1(w - 2 * g)}" height="${f1(h)}" rx="${f1(Math.min(w * .3, u * .5))}"/>`; }
    sp.push(rawS(key, `<g fill="#ccfbf1" stroke="${COL.tealD}" stroke-width="2.2">${d}</g>`, { z:1, o:op }));
    if(o.cap){ const fs = u * .98, w = txW(o.cap, fs, "ui"), x = clamp(F.Z[0] + (lo + n / 2) * F.s, F.box.x + w / 2 + 2, F.box.x + F.box.w - w / 2 - 2); sp.push(txS(key + "t", x, y0 + h + u * 1.12, o.cap, { fs, c:COL.tealD, cls:"ui", fix:true, own:true, o:op })); }
  }
  /* from x0 to x1 in a row above the line */
  function arrZ(sp, key, F, x0, x1, row, c, o){
    o = o || {}; const part = o.part == null ? 1 : o.part, op = o.o == null ? 1 : o.o; if(x0 === x1 || part <= .01 || op <= .01) return; const u = G.u, off = typeof row === "number" ? F.ay(row) : row[0], x = lerp(x0, x1, part), a = F.P(x0, off), z = F.P(x, off);
    if(o.drop !== false) sp.push(lnS(key + "d", F.P(x, off), F.P(x, -u * .3), "#94a3b8", { sw:1.6, dash:"2 4", z:1, o:op * .8 }));
    sp.push(linS(key, a, z, c, { sw:o.sw || Math.max(3.2, u * .24), h0:false, dash:o.dash, z:2, o:op }), dotS(key + "o", a, c, u * .2, { z:2, o:op }));
    if(o.lab){ const fs = o.fs || u * 1.05, w = txW(o.lab, fs), m = clamp((a[0] + z[0]) / 2, F.box.x + w / 2, F.box.x + F.box.w - w / 2); sp.push(txS(key + "t", m, a[1] - u * .42, o.lab, { fs, c, fix:true, own:true, z:3, o:op * (o.lo == null ? 1 : o.lo) })); }
  }
  /* an arrow of v that stands at x turns round on its tail: t from 0 (v) to 1 (−v) */
  function turnZ(sp, key, F, x, v, t, row, o){
    o = o || {}; const u = G.u, off = F.ay(row), A = Math.PI * t, w = absI(v) * F.s, h = Math.min(w, o.room || u * 5), a = F.P(x, off), z = [a[0] + sgZ(v) * w * Math.cos(A), a[1] - h * Math.sin(A)], c = mixC(colS(v), colS(-v), seg(t, .35, .65)), P = []; for(let i = 0; i <= 24; i++){ const B = A * i / 24; P.push([a[0] + sgZ(v) * w * Math.cos(B), a[1] - h * Math.sin(B)]); }
    if(t > .02) sp.push(plS(key + "p", P, "#94a3b8", { sw:2, dash:"3 6", z:1, soft:true, o:.8 })); sp.push(linS(key, a, z, c, { sw:Math.max(3.2, u * .24), h0:false, z:3 }), dotS(key + "o", a, c, u * .24, { z:3 }));
    return { a, z, c };
  }
  function rowT(sp, key, x, y, L, fs, o){
    o = o || {}; const g = fs * .26, W = L.map(z => txW(z[0], fs, z[3])), w = W.reduce((a, v) => a + v, 0) + g * (L.length - 1); let at = x - w / 2; const B = [];
    L.forEach((z, i) => { const c = at + W[i] / 2; if((z[2] == null ? 1 : z[2]) > .01) sp.push(txS(key + i, c, y, z[0], { fs, c:z[1] || COL.ink, cls:z[3], fix:true, own:true, z:3, o:(z[2] == null ? 1 : z[2]) * (o.o == null ? 1 : o.o) })); B.push({ x:c, y, w:W[i] }); at += W[i] + g; }); return B;
  }

  /* ---------------- a sum at any moment ---------------- */
  function duoS(sp, F, q, P){
    const u = G.u, { a, b, op } = q, r = opZ(q), s1 = sgZ(a), s2 = sgZ(b), A = P.arr !== false, T = P.til !== false, f = P.fin || 0, a1 = P.a1 == null ? 1 : P.a1, b1 = P.b1 || 0, zp = P.zp || 0, tk = P.tk || 0, rg = P.ring || 0, dim = 1 - .62 * f, K = P.key || "";
    /* two runs end to end, that go in one after the other */
    const run2 = (key, x0, xm, x1, s, part, g0, g1, o) => { const n0 = absI(xm - x0), n1 = absI(x1 - xm), t = part * (n0 + n1); if(n0) tilesI(sp, K + key + "0", F, x0, xm, s, Object.assign({ part:clamp(t / n0, 0, 1), gh:g0 }, o)); if(n1) tilesI(sp, K + key + "1", F, xm, x1, s, Object.assign({ part:clamp((t - n0) / n1, 0, 1), gh:g1 }, o)); };
    if(op === "+"){
      const p = s1 * s2 < 0 ? Math.min(absI(a), absI(b)) : 0;
      if(T){ if(p) ringsI(sp, K + "rg", F, a, a - s1 * p, { o:rg * (1 - f * .75), cap:P.cap === false ? "" : `${p} zero ${p === 1 ? "pair" : "pairs"}` }); run2("ta", 0, a - s1 * p, a, s1, a1, 0, f); run2("tb", a, a + s2 * p, a + b, s2, b1, f, 0); }
      if(A){ arrZ(sp, K + "aa", F, 0, a, 0, colS(a), { part:a1, lab:vs(a), lo:seg(a1, .6, 1), o:dim }); arrZ(sp, K + "ab", F, a, a + b, 1, colS(b), { part:b1, lab:vs(b), lo:seg(b1, .6, 1), o:dim }); }
    } else {
      const n = shortZ(q), hv = haveZ(q), m = farZ(q);
      if(!n){
        if(T){ run2("ta", 0, r, a, s1, a1, 0, tk); if(P.mark && r !== a) markI(sp, K + "mk", F, r, a, s1, P.mark * (1 - tk)); }
        if(A){ arrZ(sp, K + "aa", F, 0, tk > 0 ? lerp(a, r, tk) : a, 0, colS(a), { part:a1, lab:tk < .5 ? vs(a) : r ? vs(r) : "", lo:tk > 0 ? absI(tk - .5) * 2 : seg(a1, .6, 1), o:r === 0 && tk > .9 ? 0 : 1 }); if(tk > 0) arrZ(sp, K + "at", F, r, a, 1, colS(b), { dash:"6 5", lab:P.out || "", o:tk * .75, drop:false }); }
      } else {
        const stay = -s2, go = hv ? 1 : 0, sl = go ? seg(tk, .45, 1) : 0, gt = go ? seg(tk, 0, .5) : tk, o1 = seg(zp, 0, .5), o2 = seg(zp, .5, 1);
        if(T){
          if(zp > 0) ringsI(sp, K + "rg", F, a, m, { o:seg(zp, .7, 1) * (1 - seg(tk, 0, .3)), cap:P.cap === false ? "" : `${n} zero ${n === 1 ? "pair" : "pairs"}` });
          if(a) tilesI(sp, K + "ta", F, 0, a, s1, { part:a1, gh:go ? gt : 0 });
          if(P.mark && hv) markI(sp, K + "mk", F, 0, a, s1, P.mark * (1 - gt));
          tilesI(sp, K + "to", F, a, m, go ? s2 : stay, { part:o1, gh:go ? gt : 0 });
          tilesI(sp, K + "tk", F, m, a, go ? stay : s2, { part:o2, gh:go ? 0 : gt, dx:-m * F.s * sl });
        }
        if(A){
          if(a) arrZ(sp, K + "aa", F, 0, a, 0, colS(a), { part:a1, lab:vs(a), lo:seg(a1, .6, 1) * (go ? 1 - gt * .4 : 1), dash:go && gt > .5 ? "6 5" : "", o:go ? 1 - gt * .55 : 1 });
          arrZ(sp, K + "ao", F, a, m, 1, colS(go ? s2 : stay), { part:o1, lab:vs((go ? s2 : stay) * n), lo:seg(o1, .6, 1), dash:go && gt > .5 ? "6 5" : "", o:go ? 1 - gt * .55 : 1 });
          const d = -m * sl; arrZ(sp, K + "ak", F, m + d, a + d, [lerp(F.ay(2), F.ay(0), sl)], colS(go ? stay : s2), { part:o2, lab:vs((go ? stay : s2) * n), lo:seg(o2, .6, 1), dash:!go && gt > .5 ? "6 5" : "", o:go ? 1 : 1 - gt * .55 });
        }
      }
    }
    if(f > 0){ if(r) sp.push(linS(K + "rs", F.P(0), F.P(r * f), COL.ans, { sw:Math.max(5, u * .34), h0:false, z:3 })); sp.push(dotS(K + "rd", F.P(r * f), COL.ans, u * .36, { z:4, o:seg(f, .3, .8) })); const h = vs(r), fs = u * 1.28, p = sideI(F, r, h, fs, u * .72); sp.push(txS(K + "rn", p[0], p[1], h, { fs, c:COL.ans, bg:"#dcfce7", bc:COL.ans, fix:true, own:true, z:4, o:seg(f, .6, 1) })); }
  }
  /* the tiles that could be taken out, marked */
  function markI(sp, key, F, a, z, s, op){ if(op <= .01 || !F.th || a === z) return; const u = G.u, lo = Math.min(a, z), y = F.Z[1] + F.ty(s > 0 ? 0 : 1); sp.push(rawS(key, `<rect x="${f1(F.Z[0] + lo * F.s - 2)}" y="${f1(y - 3)}" width="${f1(absI(z - a) * F.s + 4)}" height="${f1(F.th + 6)}" rx="${f1(u * .4)}" fill="none" stroke="${COL.live}" stroke-width="3" stroke-dasharray="7 5"/>`, { z:3, o:op })); }


  /* ================= relate/brk.js: a row of numbers and signs, and where its brackets are (the Integers series) =================
     After parts.js and ints.js.  A row is E = { N:[−3, 5, −2, 4], O:["+", "*", "-"], B:[[0, 1]] }: the numbers, what is between them, and the pairs of brackets (from number 0 to number 1). A value
     is exact: a whole number, or { n, d }. Dividing by 0 gives null. A negative number’s own brackets are not in B; they are written when they are needed.
       what it says   bkTree(E) which two parts are joined, and when: a join is { i, j, k, op, a, b, lv } · bkJoins(E) the joins in the order they are done · bkV(E) its value · bkFold(E, join) the row with that join done
                      bkRows(E) every row down to the answer · bkSame(E, F) are they equal whatever the numbers are? · bkNeed(E, m) does it need pair m? · bkPlaces(n, most) every way to put brackets in
       writing        bkT(E) on the board · bkH(E, value) in a card, with the brackets in purple, and a line may break before a sign · bkTuck(html) keeps a full stop with its row · bkVT, bkVH a value · bkTok(E) the pieces, one by one · bkRead("(−8 + 2) / −3") → E or { err }
       the picture    bkLay(E, x, y, fs) where each piece goes · bkRowS draws them, bkMix(A, L, t) glides from one row to another · joinS the joins under them: o.t how many are done, o.ask the one with a ? */
  const BK = { "+":"+", "-":MINUS, "*":"×", "/":"÷" }, bkF = (n, d) => { if(!d) return null; if(d < 0){ n = -n; d = -d; } const g = gcd(absI(n), d) || 1; return { n:n / g || 0, d:d / g }; }, bkQ = v => typeof v === "number" ? { n:v, d:1 } : v, bkN = q => q && q.d === 1 ? q.n : q;
  const bkDo = (op, x, y) => { x = bkQ(x); y = bkQ(y); return !x || !y ? null : bkN(op === "+" ? bkF(x.n * y.d + y.n * x.d, x.d * y.d) : op === "-" ? bkF(x.n * y.d - y.n * x.d, x.d * y.d) : op === "*" ? bkF(x.n * y.n, x.d * y.d) : bkF(x.n * y.d, x.d * y.n)); };
  const bkNum = v => typeof v === "number" ? v : v ? v.n / v.d : NaN, bkEq = (a, b) => a == null || b == null ? a == b : bkNum(a) === bkNum(b);
  /* a pair that says nothing: round one number, or round the whole row */
  const bkTidy = E => { const n = E.N.length, seen = new Set(); return { N:E.N, O:E.O, B:(E.B || []).filter(([a, b]) => { const k = a + "," + b; if(a >= b || a === 0 && b === n - 1 || seen.has(k)) return false; seen.add(k); return true; }) }; };
  function bkTree(E){
    const go = (lo, hi, whole) => {
      const it = [], op = []; let i = lo;
      while(i <= hi){ const g = E.B.filter(b => b[0] === i && b[1] <= hi && !(b[0] === lo && b[1] === hi && whole)).sort((a, b) => b[1] - a[1])[0]; if(g){ it.push(go(g[0], g[1], true)); i = g[1] + 1; } else { it.push({ i, j:i, leaf:true, lv:0, v:E.N[i] }); i++; } if(i <= hi) op.push(i - 1); }
      const run = S1 => { for(let z = 0; z < op.length;){ if(S1.includes(E.O[op[z]])){ const a = it[z], b = it[z + 1], k = op[z], o = E.O[k]; it.splice(z, 2, { i:a.i, j:b.j, k, op:o, a, b, lv:1 + Math.max(a.lv, b.lv), v:bkDo(o, a.v, b.v) }); op.splice(z, 1); } else z++; } };
      run(["*", "/"]); run(["+", "-"]); return it[0];
    };
    return go(0, E.N.length - 1, true);
  }
  const bkJoins = E => { const L = [], go = t => { if(t.leaf) return; go(t.a); go(t.b); L.push(t); }; go(bkTree(E)); return L; }, bkV = E => bkTree(E).v;
  const bkFold = (E, t) => { const d = t.j - t.i, mv = x => x <= t.i ? x : x >= t.j ? x - d : t.i; return bkTidy({ N:[...E.N.slice(0, t.i), t.v, ...E.N.slice(t.j + 1)], O:[...E.O.slice(0, t.i), ...E.O.slice(t.j)], B:E.B.map(([a, b]) => [mv(a), mv(b)]) }); };
  const bkRows = E => { const L = [E]; let x = E; while(x.N.length > 1){ const J = bkJoins(x)[0]; if(J.v == null) break; x = bkFold(x, J); L.push(x); } return L; };
  /* equal whatever the numbers are: tried with three sets of numbers, worked out mod a prime */
  const BKP = 1000003, bkMul = (a, b) => a * b % BKP, bkInv = a => { let r = 1, e = BKP - 2; a %= BKP; while(e){ if(e & 1) r = bkMul(r, a); a = bkMul(a, a); e >>= 1; } return r; }, BKR = [[7, 31, 113, 577, 1009, 40009], [90001, 17, 5003, 271, 65537, 11], [401, 77777, 19, 30011, 5, 123457]];
  const bkMod = (E, R) => { const go = t => { if(t.leaf) return R[t.i]; const x = go(t.a), y = go(t.b); return t.op === "+" ? (x + y) % BKP : t.op === "-" ? (x - y + BKP) % BKP : t.op === "*" ? bkMul(x, y) : bkMul(x, bkInv(y)); }; return go(bkTree(E)); };
  const bkSame = (E, F) => E.N.length === F.N.length && BKR.every(R => bkMod(E, R) === bkMod(F, R)), bkOff = (E, m) => ({ N:E.N, O:E.O, B:E.B.filter((x, i) => i !== m) }), bkNeed = (E, m) => !bkSame(E, bkOff(E, m)), bkOn = (E, B) => ({ N:E.N, O:E.O, B });
  const bkX = (a, b) => a[0] < b[0] && b[0] <= a[1] && a[1] < b[1] || b[0] < a[0] && a[0] <= b[1] && b[1] < a[1];   // two pairs that cross
  const PLM = new Map();
  function bkPlaces(n, most){
    const key = n + "/" + most; if(PLM.has(key)) return PLM.get(key); const P = []; for(let i = 0; i < n; i++) for(let j = i + 1; j < n; j++) if(j - i < n - 1) P.push([i, j]);
    const out = [[]], go = (from, B) => { if(B.length >= most) return; for(let z = from; z < P.length; z++){ if(B.some(b => bkX(b, P[z]))) continue; const C = B.concat([P[z]]); out.push(C); go(z + 1, C); } }; go(0, []); PLM.set(key, out); return out;
  }

  /* ---------------- writing it ---------------- */
  const bkVT = v => v == null ? "?" : typeof v === "number" ? vs(v) : ratT({ n:v.n, d:v.d, v:v.n / v.d }), bkVH = v => v == null ? "?" : typeof v === "number" ? IN(v) : `<span class="nw">${v.n < 0 ? MINUS : ""}${absI(v.n) > v.d ? vs(Math.floor(absI(v.n) / v.d)) : ""}${FR(vs(absI(v.n) % v.d), vs(v.d))}</span>`;
  /* the pieces in order: { t the words, k "(" ")" "n" or "o", i which number or sign, p which pair }. A pair with another pair inside it is written [ ] */
  function bkTok(E){
    const T = [], big = E.B.map(b => E.B.some(c => c !== b && c[0] >= b[0] && c[1] <= b[1])), L = E.B.map((b, p) => ({ b, p, w:b[1] - b[0] }));
    E.N.forEach((v, i) => {
      const op = L.filter(z => z.b[0] === i).sort((a, b) => b.w - a.w), cl = L.filter(z => z.b[1] === i).sort((a, b) => a.w - b.w); op.forEach(z => T.push({ t:big[z.p] ? "[" : "(", k:"(", p:z.p, i }));
      const own = bkNum(v) < 0 && i > 0 && !op.length; T.push({ t:own ? `(${bkVT(v)})` : bkVT(v), k:"n", i, own }); cl.forEach(z => T.push({ t:big[z.p] ? "]" : ")", k:")", p:z.p, i })); if(i < E.O.length) T.push({ t:BK[E.O[i]], k:"o", i });
    }); return T;
  }
  const bkT = E => bkTok(E).map(z => z.k === "o" ? ` ${z.t} ` : z.t).join("");
  function bkH(E, r, o){
    o = o || {}; let out = "", cur = ""; const end = () => { if(cur) out += (out ? " " : "") + `<span class="nw">${cur}</span>`; cur = ""; };
    bkTok(E).forEach(z => { if(z.k === "o"){ end(); cur = z.t + " "; } else cur += z.k === "n" ? z.t : `<b class="gb${o.dim === z.p ? " dm" : ""}">${z.t}</b>`; }); end(); return `<span class="eqn bkx">${o.eq ? out.replace(/^<span class="nw">/, `<span class="nw">= `) : out}${r === undefined ? "" : ` <span class="nw">= ${bkVH(r)}</span>`}<!--e--></span>`;
  }
  /* a full stop or a question mark after a row goes inside it, so that it never starts the next line */
  const bkTuck = s => typeof s === "string" ? s.replace(/((?:<\/span>)*)<!--e--><\/span>([.,?;:]+)/g, (m, a, p) => a ? `${`<b class="pu">${p}</b>`}${a}</span>` : m) : s;
  /* as it is typed: 1 to 8 numbers with + − × ÷ between them, and brackets. Brackets round one number are its own */
  function bkRead(txt){
    const s = String(txt || "").replace(/[\u2212\u2013\u2014]/g, "-").replace(/[×xX·∙]/g, "*").replace(/[÷:]/g, "/").replace(/[\[{]/g, "(").replace(/[\]}]/g, ")").replace(/\s+/g, ""), bad = m => ({ err:m }); let i = 0; const N = [], O = [], B = []; let fail = "";
    const item = () => {
      if(s[i] === "("){ i++; const a = N.length; expr(); if(fail) return; if(s[i] !== ")"){ fail = "A bracket isn’t closed."; return; } i++; if(N.length - 1 > a) B.push([a, N.length - 1]); return; }
      const m = s.slice(i).match(/^[+-]?\d{1,6}(?!\d)/); if(!m){ fail = i >= s.length ? "Something is missing at the end." : s[i] === ")" ? "There is a bracket with nothing to close." : /^[+-]\(/.test(s.slice(i)) ? "Put a number in front of that bracket." : `I can’t read this part: ${s.slice(i, i + 6).replace(/-/g, MINUS)}`; return; } N.push(+m[0] || 0); i += m[0].length;
    };
    const expr = () => { item(); while(!fail && i < s.length && s[i] !== ")"){ if(s[i] === "(") O.push("*"); else if(/[-+*/]/.test(s[i])) O.push(s[i++]); else { fail = `I can’t read this part: ${s.slice(i, i + 6).replace(/-/g, MINUS)}`; return; } item(); } };
    if(!s) return bad("Type some numbers with signs between them."); if(/\d\s+\d/.test(String(txt))) return bad("There is no sign between two of the numbers."); expr(); if(!fail && i < s.length) fail = "There is a bracket with nothing to close."; if(fail) return bad(fail); return bkTidy({ N, O, B });
  }

  /* ---------------- the picture: the row, and the joins under it ----------------
     bkLay gives each piece its place: { T, X:[the middle of each piece], xn:[the middle of each number], w } */
  const bkGap = z => z.k === "o" ? .3 : 0;
  function bkW(E, fs){ return bkTok(E).reduce((a, z) => a + txW(z.t, fs) + 2 * bkGap(z) * fs, 0); }
  function bkLay(E, x, y, fs){ const T = bkTok(E), w = bkW(E, fs), X = [], xn = [], xo = []; let at = x - w / 2; T.forEach(z => { const g = bkGap(z) * fs, zw = txW(z.t, fs); at += g; const c = at + zw / 2; X.push(c); if(z.k === "n") xn[z.i] = c; if(z.k === "o") xo[z.i] = c; at += zw + g; }); return { T, X, xn, xo, w, x, y, fs, E }; }
  /* part of the way from one row to another with the same numbers: the numbers and signs glide, and new brackets fade in */
  const bkId = (E, z) => z.k === "n" || z.k === "o" ? z.k + z.i : z.k + E2k(E.B[z.p]);
  function bkMix(A, L, t){ if(!A || t >= 1 || A.E.N.length !== L.E.N.length) return L; const at = new Map(A.T.map((z, i) => [bkId(A.E, z), A.X[i]])), X = [], xn = [], xo = [], op = []; L.T.forEach((z, i) => { const a = at.get(bkId(L.E, z)), x = a == null ? L.X[i] : lerp(a, L.X[i], t); X.push(x); op.push(a == null ? t : 1); if(z.k === "n") xn[z.i] = x; if(z.k === "o") xo[z.i] = x; }); return Object.assign({}, L, { X, xn, xo, op, x:lerp(A.x, L.x, t), w:lerp(A.w, L.w, t), y:lerp(A.y, L.y, t) }); }
  function bkRowS(sp, key, L, o){
    o = o || {}; const op = o.o == null ? 1 : o.o; if(op <= .01) return; L.T.forEach((z, i) => { const id = bkId(L.E, z), br = z.k === "(" || z.k === ")", d = o.pin && br && o.pin(L.E.B[z.p]); sp.push(txS(`${key}${id}`, L.X[i], L.y, z.t, { fs:L.fs, c:o.col ? o.col(z) : br ? d || COL.times : COL.ink, fix:true, own:true, halo:false, z:3, o:op * (L.op ? L.op[i] : 1) })); });
  }
  const E2k = b => b[0] + "_" + b[1];
  /* the joins: a line from each part, the sign where they meet, and what they make. o.dy between levels, o.t how many joins are done (2.5: the third is half way), o.ask shows a ? for the join being done, o.last the colour of the last one */
  function joinS(sp, key, L, o){
    const u = G.u, J = bkJoins(L.E), dy = o.dy, fs = o.fs || Math.min(L.fs * .92, u * 1.35), t = o.t == null ? J.length : o.t, op = o.o == null ? 1 : o.o, P = new Map(), shp = n => n.leaf ? n.i : `(${shp(n.a)}${shp(n.b)})`, at = n => n.leaf ? [L.xn[n.i], L.y + L.fs * .34] : P.get(n); if(op <= .01) return P;
    J.forEach((n, m) => { const x = (at(n.a)[0] + at(n.b)[0]) / 2; P.set(n, [x, L.y + L.fs * .34 + n.lv * dy]); });
    const r = Math.min(u * .62, dy * .24), sg = dy >= u * 2.1;
    J.forEach((n, m) => {
      const p = clamp(t - m, 0, 1); if(p <= .01) return; const [x, y] = P.get(n), k = shp(n), A = at(n.a), Bp = at(n.b), ya = A[1] + (n.a.leaf ? 0 : fs * .42), yb = Bp[1] + (n.b.leaf ? 0 : fs * .42), ym = y - fs * 1.02 - (sg ? r : 0), on = m === Math.ceil(t) - 1 && o.live !== false, c = on ? COL.live : "#94a3b8", w = ease(seg(p, 0, .55)), f = seg(p, .55, 1), z = m === J.length - 1 ? o.last || COL.ans : colS(bkNum(n.v) || 0);
      const leg = (X, Y) => { const y2 = lerp(Y, ym, w); return `M${f1(X)} ${f1(Y)}C${f1(X)} ${f1(lerp(Y, y2, .6))} ${f1(lerp(X, x, w * .9))} ${f1(lerp(Y, y2, .55))} ${f1(lerp(X, x, w))} ${f1(y2)}`; };
      sp.push(rawS(`${key}l${k}`, `<path d="${leg(A[0], ya)}${leg(Bp[0], yb)}" fill="none" stroke="${c}" stroke-width="${f1(on ? Math.max(2.8, u * .19) : 2)}" stroke-linecap="round"/>`, { z:1, o:op }));
      if(sg) sp.push(rawS(`${key}s${k}`, `<circle cx="${f1(x)}" cy="${f1(ym)}" r="${f1(r)}" fill="#fff" stroke="${c}" stroke-width="2"/><text class="mt" x="${f1(x)}" y="${f1(ym + r * .62)}" font-size="${f1(r * 1.75)}" text-anchor="middle" fill="${on ? COL.live : COL.line}">${BK[n.op]}</text>`, { z:2, o:op * seg(p, .35, .6) }));
      const h = o.ask && on ? "?" : bkVT(n.v); if(f > .01 || o.ask && on) sp.push(txS(`${key}v${k}`, x, y + fs * .3, h, { fs, c:h === "?" ? COL.unk : z, bg:h === "?" ? "#fce7f3" : m === J.length - 1 ? o.lastB || "#dcfce7" : filS(bkNum(n.v) || 1), bc:h === "?" ? COL.unk : z, fix:true, own:true, z:3, o:op * (h === "?" ? w : f) }));
    });
    return P;
  }


  /* =====================================================================
     WORDS AND SYMBOLS
     ===================================================================== */
  const NAMES = ["Ana", "Ben", "Cleo", "Dan", "Ella", "Finn", "Grace", "Hugo", "Isla", "Jack", "Kiri", "Leo", "Mia", "Noah", "Omar", "Priya"];
  const NW = t => `<span class="nw">${t}</span>`, numB = v => v < 0 ? `(${vs(v)})` : vs(v), EX = (N, O, B) => ({ N, O, B:B || [] }), H = (E, r) => bkH(E, r), eqW = (a, op, b, r) => NW(`${vs(a)} ${BK[op]} ${numB(b)}${r == null ? "" : ` = ${bkVT(r)}`}`);
  /* part of a row, from number i to number j, with the brackets inside it */
  const partE = (E, i, j) => bkTidy({ N:E.N.slice(i, j + 1), O:E.O.slice(i, j), B:E.B.filter(b => b[0] >= i && b[1] <= j && !(b[0] === i && b[1] === j)).map(b => [b[0] - i, b[1] - i]) }), PH = (E, i, j) => bkH(partE(E, i, j)), isMD = o => o === "*" || o === "/", isI = v => typeof v === "number";
  /* a fraction with a row of numbers on top and one below; pre = [c, op] goes in front of it */
  const barH = q => { const t = bkH(q.T), d = bkH(q.D), f = `<span class="fr"><span class="fn">\u2063${t}</span><span class="fd">${d}\u2063</span></span>`;   /* the marks (they can’t be seen) say where the top starts and where the bottom ends, so that 6 − 14/2 and (6 − 14)/2 are two different choices */ return q.pre ? `<span class="nw eqn">${vs(q.pre[0])} ${BK[q.pre[1]]} ${f}</span>` : f; };
  /* the same thing on one line: E, with the brackets that the bar stands for */
  function lineOf(q){ const p = q.pre ? 1 : 0, t = q.T.N.length, d = q.D.N.length, N = [...(p ? [q.pre[0]] : []), ...q.T.N, ...q.D.N], O = [...(p ? [q.pre[1]] : []), ...q.T.O, "/", ...q.D.O], B = []; if(t > 1) B.push([p, p + t - 1]); if(d > 1) B.push([p + t, p + t + d - 1]); return { N, O, B }; }
  const same2 = (E, F) => E.N.length === F.N.length && E.N.every((v, i) => bkEq(v, F.N[i])) && E.O.join() === F.O.join();
  const BOX = `<span class="bx">?</span>`;

  /* =====================================================================
     THE QUESTIONS
     ===================================================================== */
  const LMIX = ["sweet", "mild", "mild", "med", "med", "spicy"], pm = p => Math.random() < (p == null ? .5 : p) ? 1 : -1, two = (f, bad) => { for(let i = 0; i < 900; i++){ const z = f(); if(!bad(z)) return z; } return null; };
  const nz = (a, b) => { let v; do v = rnd(a, b); while(!v); return v; }, negs = N => N.filter(v => v < 0).length, vals = (N, O, mx) => bkPlaces(N.length, mx).map(B => bkV(EX(N, O, B)));
  /* ---------------- tab 1: move the brackets ---------------- */
  const FORMS = { a:[["+", "-"], ["*"], 0], b:[["*"], ["+", "-"], 1], c:[["-"], ["+", "-"], 1], d:[["/"], ["*"], 1], e:[["/"], ["+", "-"], 1], f:[["+", "-"], ["/"], 0] };
  function twoQ(fs, ng, mx){
    return () => { const q = two(() => { const [o1, o2, at] = FORMS[pick(fs)], O = [pick(o1), pick(o2)], N = [nz(-9, 9), nz(-9, 9), nz(-9, 9)]; if(O[0] === "/") N[0] = nz(-6, 6) * N[1]; if(O[1] === "/") N[1] = nz(-6, 6) * N[2]; return { kind:"two", N, O, b:[at, at + 1] }; },
      q => { const n = negs(q.N), A = bkV(EX(q.N, q.O)), B = bkV(EX(q.N, q.O, [q.b])), C = q.N.map(absI); return !ng.includes(n) || !isI(A) || !isI(B) || A === B || A === -B || absI(A) > mx || absI(B) > mx || C[0] === C[1] || C[1] === C[2] || Math.max(...C) > 24 || C.includes(1) || !A || !B || q.O[0] === "/" && q.O[1] === "*" && C[1] === C[0]; }); return q || { kind:"two", N:[2, 3, -4], O:["+", "*"], b:[0, 1] }; };
  }
  /* make a number: n numbers, up to two pairs of brackets. need: how many pairs it takes */
  function tarQ(n, need){
    return () => {
      const q = two(() => {
        const O = Array.from({ length:n - 1 }, () => pick(["+", "-", "*", "*", n > 4 ? "+" : "-"])), N = Array.from({ length:n }, () => nz(-6, 9)); if(Math.random() < .25){ const k = rnd(0, n - 2); O[k] = "/"; N[k] = nz(-5, 5) * N[k + 1]; }
        const P = bkPlaces(n, 2), V = P.map(B => bkV(EX(N, O, B))), v0 = V[0], one = new Set(V.filter((v, i) => P[i].length <= 1)); let I = P.map((B, i) => i).filter(i => P[i].length === need && V[i] !== v0 && (need < 2 || !one.has(V[i])) && absI(V[i]) <= 60); if(!I.length || !P.every((B, i) => isI(V[i]) && absI(V[i]) <= 200)) return null; const i = pick(I);
        const red = P.filter(B => B.length === need + 1 && P[i].every(b => B.some(c => c[0] === b[0] && c[1] === b[1]))).map(B => B.find(c => !P[i].some(b => c[0] === b[0] && c[1] === b[1]))).filter(r => { const E = EX(N, O, [...P[i], r]); return !bkNeed(E, E.B.length - 1) && P[i].every((b, m) => bkNeed(E, m) && !bkEq(bkV(bkOff(E, m)), V[i])); });
        return { kind:"tar", N, O, t:V[i], sol:P[i], red:red.length ? pick(red) : null };
      }, z => !z || negs(z.N) < 1 || negs(z.N) > 2 || z.N.filter(v => absI(v) === 1).length > 0 || new Set(z.O).size < 2 || !z.O.some(isMD) || new Set(z.N.map(absI)).size < n || Math.max(...z.N.map(absI)) > 20 || new Set(vals(z.N, z.O, 2)).size < 4 || need < 2 && !z.red);
      return q || (need < 2 ? FIRST[1].med : FIRST[1].spicy);
    };
  }
  const mk1 = l => ({ sweet:[twoQ(["a", "a", "b"], [1], 60)], mild:[twoQ(["a", "b", "c", "d", "e", "f"], [1, 2], 80), twoQ(["c", "d"], [1, 2], 80)], med:[tarQ(4, 1)], spicy:[tarQ(4, 2), tarQ(5, 2)] })[l];
  /* ---------------- tab 2: brackets you can’t see ---------------- */
  function barQ(o){
    return () => two(() => {
      const c = nz(-9, 9), r = nz(-9, 9), dbl = o.D === 2; let D = EX([c], []);
      if(dbl){ const op = pick(["+", "-", "*"]), a = nz(-9, 9), b = nz(-9, 9); D = EX([a, b], [op]); }
      const dv = bkV(D), v = dv * r; let T; if(o.T === 1) T = EX([v], []); else { const op = pick(o.tx ? ["*", "+", "-"] : ["+", "-"]), b = nz(-12, 12); if(op === "*"){ if(v % b) return null; T = EX([v / b, b], ["*"]); } else T = EX([op === "+" ? v - b : v + b, b], [op]); }
      return { kind:"bar", T, D, wr:!!o.wr, pre:o.pre ? [nz(-9, 12), pick(["-", "-", "+"])] : null };
    }, q => {
      if(!q) return true; const N = [...q.T.N, ...q.D.N], dv = bkV(q.D), tv = bkV(q.T), E = lineOf(q), E0 = bkOn(E, []), x = bkV(E), y = bkV(E0), n = negs(N), A = N.map(absI); if(!dv || !tv || absI(dv) < 2 || absI(dv) > 12 || absI(tv) > 60 || absI(tv) === absI(dv) || A.some(a => a < 2 || a > 40) || new Set(A).size < A.length || y == null || bkEq(x, y) || !isI(x) || !x || absI(x) > 12 || n < (o.ng || [1])[0] || n > (o.ng || [1, 1])[1]) return true;
      if(o.int && !isI(y)) return true; if(q.T.O[0] === "*" && q.D.N.length < 2) return true; if(q.pre && (absI(x) === absI(q.pre[0]) || !bkV(E))) return true; return bkSame(E, E0) || absI(bkNum(y)) === absI(x) || barWrong(q, { E }).some(z => bkEq(bkV(z[0]), x));
    });
  }
  /* from one line to a fraction */
  function revQ(){ return two(() => { const f = pick([0, 0, 1, 1, 2]), c = nz(-6, 6), a = nz(-30, 30), b = nz(-20, 20); return { kind:"rev", f, E:f === 0 ? EX([a, b, c], [pick(["+", "-"]), "/"], [[0, 1]]) : f === 1 ? EX([a, b, c], [pick(["+", "-"]), "/"]) : EX([a, b, c], ["/", "*"], [[1, 2]]) }; }, q => { const E = q.E, x = bkV(E), y = bkV(q.f === 1 ? bkOn(E, [[0, 1]]) : bkOn(E, [])), A = E.N.map(absI), n = negs(E.N); return !isI(x) || !isI(y) || x === y || absI(x) < 2 || absI(x) > 30 || absI(y) > 60 || !x || !y || A.some(a => a < 2) || new Set(A).size < 3 || n < 1 || n > 2; }); }
  const mk2 = l => ({ sweet:[barQ({ T:2, D:1, ng:[1, 1], int:1 })], mild:[barQ({ T:2, D:2, ng:[1, 2], tx:0 }), barQ({ T:2, D:1, ng:[2, 3] })], med:[barQ({ T:2, D:1, ng:[1, 3], wr:1 }), barQ({ T:2, D:2, ng:[1, 3], wr:1, tx:1 }), barQ({ T:1, D:2, ng:[1, 2], wr:1 })], spicy:[barQ({ T:2, D:1, ng:[1, 2], wr:1, pre:1 }), revQ, revQ] })[l];
  /* ---------------- tab 3: two-step stories ----------------
     onc: s once, then r every time, n times · evr: a and b every time · mix: s once, a and b every time · avg: the mean of L */
  const styQ = f => () => {
    let q; if(f === "onc"){ do { const c = pick(["temp", "temp", "bank", "sea", "lift"]); q = two(() => ({ c, n:rnd(3, 6), ...(c === "temp" ? { s:nz(-6, 12), r:pick([-1, -1, 1]) * rnd(2, 5) } : c === "bank" ? { s:rnd(4, 24), r:-rnd(3, 9) } : c === "sea" ? { s:-rnd(2, 9), r:pick([-1, -1, 1]) * rnd(2, 6) } : { s:rnd(3, 10), r:-rnd(2, 3) }) }), z => { const v = z.s + z.r * z.n, A = [absI(z.s), absI(z.r), z.n]; return new Set(A).size < 3 || !v || A[0] < 2 || z.c === "lift" && v < -6 || z.c === "sea" && v > 0 || z.c === "temp" && z.r > 0 && z.s > 0 || z.c === "bank" && v > 0 || absI(v) > 30; }); } while(!q); }
    if(f === "evr"){ const c = pick(["bank", "temp", "game"]); q = two(() => ({ c, a:rnd(2, 12), b:rnd(3, 16), n:rnd(3, 6) }), z => z.a >= z.b || new Set([z.a, z.b, z.n]).size < 3 || (z.b - z.a) * z.n > 40 || z.b - z.a < 2 || c === "temp" && z.b > 12); }
    if(f === "mix"){ const c = pick(["bank", "temp", "game"]); q = two(() => ({ c, s:rnd(4, 24), a:rnd(2, 12), b:rnd(3, 16), n:rnd(3, 5) }), z => z.a >= z.b || new Set([z.a, z.b, z.n, z.s]).size < 4 || z.b - z.a < 2 || z.s + (z.a - z.b) * z.n >= 0 || z.s + (z.a - z.b) * z.n < -30 || c === "temp" && (z.b > 12 || z.s > 14)); }
    if(f === "avg"){ const c = pick(["temp", "temp", "game"]), k = pick([3, 3, 4]); q = two(() => { const L = Array.from({ length:k }, () => nz(-9, 6)), t = L.reduce((a, b) => a + b, 0); return { c, L, t }; }, z => z.t % k || !z.t || z.t > 0 || new Set(z.L.map(absI)).size < k || negs(z.L) < 2 || negs(z.L) === k || z.L.some(v => absI(v) < 2 || absI(v) === k) || z.L.includes(z.t / k)); if(q) delete q.t; }
    return q ? Object.assign({ kind:"sty", f, w:pick(NAMES) }, q) : JSON.parse(JSON.stringify(FIRST[3].sweet));
  };
  const fitQ = () => { const q = two(() => ({ c:pick(["bank", "game"]), a:rnd(4, 14), b:rnd(5, 18), n:rnd(3, 6) }), z => z.a >= z.b || new Set([z.a, z.b, z.n]).size < 3 || (z.b - z.a) * z.n > 40 || z.a - z.b + z.n === 0); return Object.assign({ kind:"fit", f:pick(["onc", "evr"]), w:pick(NAMES) }, q); };
  const mk3 = l => ({ sweet:[styQ("onc")], mild:[styQ("evr"), styQ("evr"), styQ("onc")], med:[styQ("avg"), styQ("mix"), styQ("mix")], spicy:[fitQ] })[l];
  /* ---------------- tab 4: on the calculator ----------------
     N the numbers, R the same numbers made rough. form: "m" (a ± b) × c, "b" (a ± b) over c, "d" (a ± b) over (c ± d) */
  const near = (r, k) => { const s = sgZ(r), a = absI(r), p = a >= 100 ? 100 : 10; let v; do v = a + rnd(-k, k); while(v % p === 0 || absI(v - a) < 1 || Math.round(v / p) * p !== a); return s * v; };
  function calQ(form, big){
    return () => two(() => {
      const op = pick(["+", "+", "-"]); let N, R, O, B;
      if(form === "m"){ R = [pick([-1, -1, 1]) * rnd(3, 9) * 10, pick([1, 1, -1]) * rnd(1, 6) * 10, pick([1, -1]) * rnd(2, 6)]; N = [near(R[0], 4), near(R[1], 4), R[2]]; O = [op, "*"]; B = [[0, 1]]; }
      else if(form === "b"){ const p = big ? 100 : 10; R = [pick([-1, -1, 1]) * rnd(big ? 2 : 4, 9) * p, pick([1, 1, -1]) * rnd(1, 9) * (big ? pick([10, 100]) : 10), pick([1, -1, -1]) * rnd(2, 8)]; N = [near(R[0], big ? 24 : 4), near(R[1], absI(R[1]) >= 100 ? 24 : 4), R[2]]; O = [op, "/"]; B = [[0, 1]]; }
      else { R = [pick([-1, 1]) * rnd(2, 9) * 100, pick([1, -1]) * rnd(1, 9) * 10, pick([-1, 1]) * rnd(3, 9) * 10, rnd(1, 5) * 10]; N = [near(R[0], 24), near(R[1], 4), near(R[2], 4), near(R[3], 4)]; O = [op, "/", pick(["+", "-"])]; B = [[0, 1], [2, 3]]; }
      return { kind:"cal", form, N, R, O, B };
    }, q => {
      const x = bkV(q), r = bkV(EX(q.R, q.O, q.B)), y = bkV(EX(q.N, q.O)), n = negs(q.N), t = bkV(partE(q, 0, 1)), rt = bkV(partE(EX(q.R, q.O), 0, 1)); if(!isI(x) || !isI(r) || !x || !r || sgZ(x) !== sgZ(r) || absI(x - r) > absI(r) * .22 || absI(r) < 4 || n < 1 || n > 2 || y == null || bkEq(x, y) || !t || absI(rt) < 30 && form !== "b" || absI(rt) < 20 || bkEq(x, -bkNum(y))) return true;
      if(form === "m" && absI(r) < 60) return true; if(form === "d"){ const d = bkV(EX(q.N.slice(2), [q.O[2]])); if(absI(d) < 8 || absI(r) < 3) return true; } if(form !== "d" && absI(r) % 10 && absI(r) > 100) return true; return sgZ(t) !== sgZ(rt);
    });
  }
  /* what someone pressed: no the brackets were left out, ng a (−) was left out, sw the brackets were in the wrong place */
  function slpQ(){ return two(() => { const c = pick([1, -1, -1]) * rnd(2, 9), a = pick([-1, -1, 1]) * rnd(12, 60) * absI(c), b = pick([1, 1, -1]) * rnd(3, 20) * absI(c), op = pick(["+", "-"]); return { kind:"slp", N:[a, b, c], O:[op, "/"], B:[[0, 1]], s:pick(["no", "no", "ng"]) }; }, q => { const [a, b, c] = q.N, x = bkV(q), y = bkV(EX(q.N, q.O)), z = bkV({ N:[a < 0 ? -a : a, b, a < 0 ? c : -c], O:q.O, B:q.B }), n = negs(q.N), W = [x, y, z]; return W.some(v => !isI(v) || !v) || new Set(W.map(absI)).size < 3 || n < 1 || n > 2 || absI(a) > 400 || absI(a) < 60 || absI(b) < 15 || !(a < 0 || c < 0) || absI(x) < 10 || absI(absI(y) - absI(x)) < 20 || absI(absI(z) - absI(x)) < 6 || a % 10 === 0 && b % 10 === 0; }); }
  const mk4 = l => ({ sweet:[calQ("m")], mild:[calQ("b"), calQ("b"), calQ("m")], med:[calQ("b", 1), calQ("d"), calQ("d")], spicy:[slpQ] })[l];

  let lastL = "", lastK = "";
  const FIRST = {
    1:{ sweet:{ kind:"two", N:[2, 3, -4], O:["+", "*"], b:[0, 1] }, mild:{ kind:"two", N:[8, 5, -3], O:["-", "-"], b:[1, 2] }, med:{ kind:"tar", N:[-3, 5, -2, 4], O:["+", "*", "-"], t:-8, sol:[[0, 1]], red:[0, 2] }, spicy:{ kind:"tar", N:[6, 2, 5, -3], O:["-", "*", "+"], t:8, sol:[[0, 1], [2, 3]], red:null } },
    2:{ sweet:{ kind:"bar", T:{ N:[-10, 4], O:["+"], B:[] }, D:{ N:[2], O:[], B:[] }, wr:false, pre:null }, mild:{ kind:"bar", T:{ N:[-20, 5], O:["+"], B:[] }, D:{ N:[2, 7], O:["-"], B:[] }, wr:false, pre:null }, med:{ kind:"bar", T:{ N:[-8, 2], O:["+"], B:[] }, D:{ N:[-3], O:[], B:[] }, wr:true, pre:null }, spicy:{ kind:"rev", f:1, E:{ N:[6, 14, -2], O:["-", "/"], B:[] } } },
    3:{ sweet:{ kind:"sty", f:"onc", c:"temp", s:5, r:-3, n:4, w:"Mia" }, mild:{ kind:"sty", f:"evr", c:"bank", a:10, b:16, n:5, w:"Mia" }, med:{ kind:"sty", f:"avg", c:"temp", L:[-4, 2, -7], w:"Mia" }, spicy:{ kind:"fit", f:"evr", c:"bank", a:8, b:12, n:3, w:"Noah" } },
    4:{ sweet:{ kind:"cal", form:"m", N:[-48, 19, 3], R:[-50, 20, 3], O:["+", "*"], B:[[0, 1]] }, mild:{ kind:"cal", form:"b", N:[-78, 22, -4], R:[-80, 20, -4], O:["+", "/"], B:[[0, 1]] }, med:{ kind:"cal", form:"b", N:[-387, 52, -5], R:[-400, 50, -5], O:["+", "/"], B:[[0, 1]] }, spicy:{ kind:"slp", N:[-385, 55, -5], O:["+", "/"], B:[[0, 1]], s:"no" } }
  };
  const cp = o => JSON.parse(JSON.stringify(o));
  function atLev(t, l, i){ if(!["sweet", "mild", "med", "spicy"].includes(l)) l = "sweet"; const q = i === 0 ? cp(FIRST[t][l]) : pick({ 1:mk1, 2:mk2, 3:mk3, 4:mk4 }[t](l))() || cp(FIRST[t][l]); return Object.assign({ tab:t, l }, cp(q)); }
  const kindOf = q => q.kind + (q.f || "") + (q.c || "") + (q.form || "") + (q.O ? q.O.join("") : q.T ? q.T.O.join("") + q.D.O.join("") : "");
  function makeQ(t, set){ let l = set.lev; if(l === "mix"){ do l = pick(LMIX); while(l === lastL && Math.random() < .8); } lastL = l; let q; for(let i = 0; i < 4; i++){ q = atLev(t, l); if(kindOf(q) !== lastK) break; } lastK = kindOf(q); return q; }
  const DEFQ = {}; TABS.forEach(t => { DEFQ[t] = () => atLev(t, S.set.lev === "mix" ? { 1:"sweet", 2:"sweet", 3:"sweet", 4:"sweet" }[t] : S.set.lev, 0); });
  const qSig = q => JSON.stringify([q.kind, q.N, q.O, q.B, q.b, q.t, q.sol, q.T, q.D, q.pre, q.wr, q.E, q.f, q.c, q.s, q.r, q.n, q.a, q.L, q.w, q.form]);
  const okQ = () => ({ ok:true, msg:"" }), outcomeOf = () => ["MA4-INT-C-01", "Compares, orders and calculates with integers to solve problems", false];

  /* ---------------- the words of a story ----------------
     ev what happens every time, st what is there once, tm how often */
  const listO = L => L.slice(0, -1).join(", ") + " and " + L[L.length - 1], NN = t => `<span class="nw">${t}</span>`, deg = n => plU(absI(n), "degree", "degrees"), dol = n => NN("$" + vs(absI(n))), ptsW = n => plU(absI(n), "point", "points");
  const SC = {
    temp:{ t:"Temperature", ft:v => vs(v) + "°C", ch:v => plU(v, "degree", "degrees"), dn:v => `it goes ${v < 0 ? "down" : "up"} ${deg(v)}` },
    bank:{ t:"Money", ft:v => money(v), ch:v => money(v), dn:v => `the balance goes ${v < 0 ? "down" : "up"} ${dol(v)}` },
    sea:{ t:"Under water", ft:v => vs(v) + "\u00a0m", ch:v => vs(v) + "\u00a0m", dn:v => "" },
    lift:{ t:"In a lift", ft:v => "floor\u00a0" + vs(v), ch:v => plU(v, "floor", "floors"), dn:v => "" },
    game:{ t:"A game", ft:v => plU(v, "point", "points"), ch:v => plU(v, "point", "points"), dn:v => `the score goes ${v < 0 ? "down" : "up"} ${ptsW(v)}` }
  };
  Object.values(SC).forEach(c => { c.f = v => NN(c.ft(v)); c.g = v => NN(c.ch(v)); });
  const ONC = {
    temp:q => ({ say:`It is ${SC.temp.f(q.s)} now. The temperature ${q.r < 0 ? "falls" : "rises"} ${deg(q.r)} every hour.`, ask:`What will it be in ${q.n} hours?`, ev:`the ${q.r < 0 ? "fall" : "rise"} of ${deg(q.r)}`, st:`the ${SC.temp.f(q.s)}`, tm:"hour" }),
    bank:q => ({ say:`${q.w} has ${dol(q.s)}, and spends ${dol(q.r)} every day.`, ask:`What is the balance after ${q.n} days?`, ev:`spending ${dol(q.r)}`, st:`the ${dol(q.s)}`, tm:"day" }),
    sea:q => ({ say:`A diver is at ${SC.sea.f(q.s)}, and goes ${q.r < 0 ? "down" : "up"} ${NN(vs(absI(q.r)) + "\u00a0m")} every minute.`, ask:`Where is the diver after ${q.n} minutes?`, ev:`going ${q.r < 0 ? "down" : "up"} ${NN(vs(absI(q.r)) + "\u00a0m")}`, st:`the ${SC.sea.f(q.s)}`, tm:"minute" }),
    lift:q => ({ say:`A lift is at floor ${vs(q.s)}. It goes ${q.r < 0 ? "down" : "up"} ${plU(absI(q.r), "floor", "floors")} every second.`, ask:`Which floor is it at after ${q.n} seconds?`, ev:`going ${q.r < 0 ? "down" : "up"} ${plU(absI(q.r), "floor", "floors")}`, st:`floor ${vs(q.s)}`, tm:"second" })
  };
  const EVR = {
    bank:q => ({ say:`Every week, ${q.w} earns ${dol(q.a)} and spends ${dol(q.b)}.`, ask:`How does the balance change in ${q.n} weeks?`, x:`earning ${dol(q.a)}`, y:`spending ${dol(q.b)}`, y1:`spends ${dol(q.b)}`, x1:`earns ${dol(q.a)}`, who:q.w, tm:"week", st:`the ${dol(q.s || 0)}`, s0:`${q.w} has ${dol(q.s || 0)}.`, a2:`What is the balance after ${q.n} weeks?` }),
    temp:q => ({ say:`Every day the temperature rises ${deg(q.a)}, and every night it falls ${deg(q.b)}.`, ask:`How much does it change in ${q.n} days and nights?`, x:`the rise of ${deg(q.a)}`, y:`the fall of ${deg(q.b)}`, y1:`falls ${deg(q.b)}`, x1:`rises ${deg(q.a)}`, who:"the temperature", tm:"day and night", st:`the ${SC.temp.f(q.s || 0)}`, s0:`It is ${SC.temp.f(q.s || 0)}.`, a2:`What is it after ${q.n} days and nights?` }),
    game:q => ({ say:`In every round of a game, ${q.w} wins ${ptsW(q.a)} and loses ${ptsW(q.b)}.`, ask:`How does the score change in ${q.n} rounds?`, x:`winning ${ptsW(q.a)}`, y:`losing ${ptsW(q.b)}`, y1:`loses ${ptsW(q.b)}`, x1:`wins ${ptsW(q.a)}`, who:q.w, tm:"round", st:`the ${ptsW(q.s || 0)}`, s0:`${q.w} has ${ptsW(q.s || 0)}.`, a2:`What is the score after ${q.n} rounds?` })
  };
  const FIT = {   // three stories with the same numbers: e every time, o the first one only once, p all of them once
    bank:q => ({ e:`${q.w} earns ${dol(q.a)} and spends ${dol(q.b)} every day, for ${q.n} days.`, o:`${q.w} has ${dol(q.a)}, and spends ${dol(q.b)} every day for ${q.n} days.`, p:`${q.w} has ${dol(q.a)}, spends ${dol(q.b)}, and then earns ${dol(q.n)}.` }),
    game:q => ({ e:`${q.w} wins ${ptsW(q.a)} and loses ${ptsW(q.b)} in every round, for ${q.n} rounds.`, o:`${q.w} has ${ptsW(q.a)}, and loses ${ptsW(q.b)} in each of ${q.n} rounds.`, p:`${q.w} has ${ptsW(q.a)}, loses ${ptsW(q.b)}, and then wins ${ptsW(q.n)}.` })
  };
  /* the row for a story, and what it is worth */
  const styE = q => q.f === "onc" ? EX([q.s, q.n, q.r], ["+", "*"]) : q.f === "evr" ? EX([q.a, q.b, q.n], ["-", "*"], [[0, 1]]) : q.f === "mix" ? EX([q.s, q.n, q.a, q.b], ["+", "*", "-"], [[2, 3]]) : EX([...q.L, q.L.length], [...q.L.slice(1).map(() => "+"), "/"], [[0, q.L.length - 1]]);

  /* ---------------- what follows from the question ---------------- */
  function derive(q){
    const R = {}, K = q.kind;
    if(K === "two"){ R.E0 = EX(q.N, q.O); R.E1 = EX(q.N, q.O, [q.b]); R.o = q.b[0] ? [0, 1] : [1, 2]; R.E2 = EX(q.N, q.O, [R.o]); R.X0 = bkV(R.E0); R.X1 = bkV(R.E1); R.mx = 1; }
    if(K === "tar"){ R.E0 = EX(q.N, q.O); R.X0 = bkV(R.E0); R.E1 = EX(q.N, q.O, q.sol); R.mx = 2; }
    if(K === "row"){ R.E0 = EX(q.N, q.O); R.E = EX(q.N, q.O, q.B); R.X = bkV(R.E); R.mx = q.N.length > 3 ? 2 : 1; }
    if(K === "bar"){ R.E = lineOf(q); R.E0 = bkOn(R.E, []); R.X = bkV(R.E); R.X0 = bkV(R.E0); R.t = bkV(q.T); R.d = bkV(q.D); R.f = bkDo("/", R.t, R.d); }
    if(K === "rev"){ R.E = q.E; R.X = bkV(q.E); const [a, b, c] = q.E.N, o = q.E.O; q.T = q.f === 0 ? EX([a, b], [o[0]]) : q.f === 1 ? EX([b], []) : EX([a], []); q.D = q.f === 2 ? EX([b, c], [o[1]]) : EX([c], []); q.pre = q.f === 1 ? [a, o[0]] : null; R.t = bkV(q.T); R.d = bkV(q.D); R.f = bkDo("/", R.t, R.d); }
    if(K === "sty"){ R.E = styE(q); R.X = bkV(R.E); R.C = SC[q.c]; const W = q.f === "onc" ? ONC[q.c](q) : q.f === "avg" ? { say:q.c === "temp" ? `At 6 am on ${wN(q.L.length)} mornings it was ${listO(q.L.map(SC.temp.f))}.` : `In ${wN(q.L.length)} rounds of a game, ${q.w} scored ${listO(q.L.map(IN))} points.`, ask:q.c === "temp" ? "What is the mean temperature?" : "What is the mean score?" } : EVR[q.c](q); R.W = W; R.say = q.f === "mix" ? `${W.s0} ${W.say}` : W.say; R.ask = q.f === "mix" ? W.a2 : W.ask; R.u = q.f === "evr" ? R.C.g : R.C.f; R.ut = q.f === "evr" ? R.C.ch : R.C.ft; }
    if(K === "fit"){ R.F = FIT[q.c](q); R.Eo = EX([q.a, q.b, q.n], ["-", "*"]); R.Ee = bkOn(R.Eo, [[0, 1]]); R.Ep = EX([q.a, q.b, q.n], ["-", "+"]); R.E = q.f === "evr" ? R.Ee : R.Eo; R.X = bkV(R.E); R.C = SC[q.c]; }
    if(K === "cal" || K === "slp"){ R.E = EX(q.N, q.O, q.B); R.E0 = bkOn(R.E, []); R.X = bkV(R.E); const fr = K === "slp" || q.form !== "m"; if(fr){ q.T = partE(R.E, 0, 1); q.D = partE(R.E, 2, q.N.length - 1); } R.bar = fr; R.h = fr ? barH(q) : H(R.E); if(q.R){ R.RE = EX(q.R, q.O, q.B); R.r = bkV(R.RE); R.rh = fr ? barH({ T:partE(R.RE, 0, 1), D:partE(R.RE, 2, q.N.length - 1) }) : H(R.RE); } if(fr) R.t2 = bkV(q.T); R.r1 = rngB(K === "slp" ? [R.X, slpV(q, q.s)] : [R.X, R.r]); }
    /* the ends of the line along the bottom */
    if(["two", "tar", "row"].includes(K)){ R.all = []; bkPlaces(q.N.length, R.mx).forEach(B => { const v = bkV(EX(q.N, q.O, B)); if(v != null && !R.all.some(x => bkEq(x, v))) R.all.push(v); }); R.r = rngB([...R.all, q.t == null ? 0 : q.t]); }
    if(K === "bar" || K === "rev") R.r = rngB([R.X, bkV(bkOn(R.E, [])), q.kind === "rev" && q.f === 1 ? bkV(bkOn(R.E, [[0, 1]])) : 0]);
    if(K === "sty") R.r = q.f === "avg" ? rngB([q.L.reduce((a, b) => a + b, 0), R.X]) : rngB([R.X, q.s || 0]); if(K === "fit") R.r = rngB([bkV(R.Ee), bkV(R.Eo), q.a]);
    return R;
  }
  /* ---------------- the question card ---------------- */
  function cardParts(){
    const q = S.q, R = S.R, K = q.kind, T = h => `<div class="taskL">${h}</div>`, big = h => `<span class="eqn">${h}</span>`;
    if(K === "two") return { t:"Move the brackets", s:"The same numbers, in the same order", slot:big(H(R.E0)), note:"What do we do first? What if we put brackets in?" };
    if(K === "tar") return { t:"Make a number", s:q.sol.length > 1 ? "You may need two pairs of brackets" : "Put brackets in", slot:big(`${H(R.E0)} <span class="nw">= ${BOX}</span>`), note:`Where can brackets go, to make ${IN(q.t)}?` };
    if(K === "row") return { t:"What comes first?", s:`${cap(wN(q.N.length))} numbers`, slot:big(H(R.E)), note:"Which part do we do first?" };
    if(K === "bar") return { t:"Brackets you can’t see", s:q.pre ? "A fraction in a longer row" : "A fraction bar", slot:big(barH(q)), note:"What does the bar tell us to do first?" };
    if(K === "rev") return { t:"From one line to a fraction", s:"Where does the bar go?", slot:big(H(q.E)), note:"What is divided here, and by what?" };
    if(K === "sty") return { t:R.C.t, s:"A two-step story", slot:T(`${R.say} ${R.ask}`), note:"Don’t work it out yet. How would you write it?" };
    if(K === "fit") return { t:"Which story fits?", s:"The same three numbers", slot:big(H(R.E)), note:"What happens once, and what happens every time?" };
    if(K === "cal") return { t:"On the calculator", s:"Sign and size first", slot:big(R.h), note:"Will the answer be positive or negative? About how big is it?" };
    return { t:"What did they press?", s:"Something isn’t right", slot:big(`${R.h}`), note:`Someone’s calculator says ${IN(slpV(q, q.s))}.` };
  }
  /* the row that the wrong keys work out: no brackets, or a (−) left out */
  const slpE = (q, s) => s === "no" ? EX(q.N, q.O) : { N:slpN(q), O:q.O, B:q.B }, slpN = q => q.N[0] < 0 ? [-q.N[0], ...q.N.slice(1)] : [...q.N.slice(0, -1), -q.N[q.N.length - 1]], slpV = (q, s) => bkV(slpE(q, s));

  /* =====================================================================
     THE STEPS
     ===================================================================== */
  const REVEAL = ["f0", "v0", "v1", "ans", "top", "bot", "frc", "lin", "pic", "evy", "sen", "val", "wch", "rg", "ky"];
  const STEPS = { two:stepsTwo, tar:stepsTar, row:stepsRow, bar:stepsBar, rev:stepsRev, sty:stepsSty, fit:stepsFit, cal:stepsCal, slp:stepsSlp };
  /* a right answer that starts with "No" is met with "Right:", not with "Yes:" */
  function stepsFor(add0, q, R, set){ const add = mixAdd(add0, q); STEPS[q.kind]((id, t, tip, o) => { if(o && o.ask && o.ask.why) o.ask.opts.forEach(z => { if(/^No\b/.test(plain(String(z[1]).replace(/<[^>]+>/g, ""))) && o.ask.why[z[0]]) o.ask.why[z[0]] = o.ask.why[z[0]].replace(/^Yes: /, "Right: "); }); if(o && o.ask){ const a = o.ask; a.q = bkTuck(a.q); Object.keys(a.why || {}).forEach(k => { a.why[k] = bkTuck(a.why[k]); }); a.opts = a.opts.map(z => [z[0], bkTuck(z[1]), ...z.slice(2)]); } if(o && typeof o.say === "string") o.say = bkTuck(o.say); if(o && o.w) o.w.forEach(x => { if(typeof x.sent === "string") x.sent = bkTuck(x.sent); }); add(id, t, bkTuck(tip), o); }, q, R, set); }
  const holdA = (q1, opts) => ({ q:q1, opts, ok:"", hold:true, why:{} }), liveS = () => liveD({}), SGW = { p:"positive", n:"negative", z:"zero" }, sgK = v => v > 0 ? "p" : v < 0 ? "n" : "z", voteQ = h => ({ ask:holdA(`Will ${h} be positive or negative?`, [["p", "Positive"], ["n", "Negative"]]) });
  const handS = (id, card, o) => Object.assign({ dur:900, hands:true, side:card, sideKey:id }, o || {});

  /* ---------------- reasons ---------------- */
  const lvlE = E => bkJoins(E).filter(t => t.lv === 1), partT = (E, t) => PH(E, t.i, t.j);
  /* why the part t of the row E is done before the rest */
  function firstW(E, t){ if(E.B.some(b => b[0] <= t.i && b[1] >= t.j)) return "the brackets say so."; const nb = [E.O[t.i - 1], E.O[t.j]].filter(Boolean); return isMD(t.op) && nb.some(o => !isMD(o)) ? `${partT(E, t)} is one amount. Make it before you add or subtract.` : isMD(t.op) ? `with ${BK["*"]} and ${BK["/"]}, go from left to right.` : `with + and ${MINUS}, go from left to right.`; }
  /* why another part is not: s is the pair of numbers someone chose */
  function notW(E, s){ const o = E.O[s], L = E.O[s - 1], r = E.O[s + 1], T = lvlE(E).find(t => t.i === s + 1 || t.j === s); if(E.B.some(b => b[0] === s + 1 || b[1] === s)) return "That goes across a bracket."; if(!isMD(o) && T && isMD(T.op)) return `That splits up ${partT(E, T)}, and it is one amount.`; return "Nothing says that this part goes first. Start from the left."; }
  /* the working after the first line, for a reason */
  const chainH = E => bkRows(E).slice(1).map((x, i) => bkH(x, undefined, { eq:i > 0 })).join(" "), evalW = (E, m, f) => { let i = 0; const go = t => { if(t.leaf) return t.v; const a = go(t.a), b = go(t.b), v = bkDo(t.op, a, b); return i++ === m ? f(v, a, b, t.op) : v; }; return go(bkTree(E)); };
  /* values that a slip gives, each with its reason */
  function slipsV(E, most){
    const v = bkV(E), J = bkJoins(E), W = [], put = (x, h) => { if(isI(x) && !bkEq(x, v) && !W.some(w => w[0] === x)) W.push([x, h]); };
    if(E.B.length) put(bkV(bkOn(E, [])), "That is the answer without the brackets.");
    bkPlaces(E.N.length, 1).filter(B => B.length).forEach(B => { const F = bkOn(E, B); if(!E.B.length) { const w = PH(F, B[0][0], B[0][1]), l = B[0][1] - B[0][0], two = E.N.some((x, i) => i < B[0][0] && PH(F, i, i + l) === w); put(bkV(F), `That does ${two ? "the second " : ""}${w} first.`); }; });
    J.forEach((t, m) => { const at = () => { const X = bkRows(E)[m], n = bkJoins(X)[0]; return partT(X, n); }; if(isMD(t.op)) put(evalW(E, m, x => bkDo("*", x, -1)), `Check the sign of ${at()}.`); else put(evalW(E, m, (x, a, b, o) => isI(a) && isI(b) ? (sgZ(a) || 1) * (absI(a) + absI(b)) : x), `Check ${at()}.`); });
    put(isI(v) ? -v : null, "Check the sign."); if(J.length === 1 && E.O[0] === "*") put(bkDo("+", E.N[0], E.N[1]), "That adds them."); if(J.length === 1 && !isMD(E.O[0])) put(bkDo(E.O[0] === "+" ? "-" : "+", E.N[0], E.N[1]), `Look at the sign in the middle: ${BK[E.O[0]]}.`); J.slice(0, -1).reverse().forEach((t, i) => put(t.v, !i && t.i === 0 && J[J.length - 1].op === "/" ? "Now divide it." : "That is only part of it.")); if(most !== 9 && J.length > 1 && W.length < 2) put(bkNum(v) + (v > 0 ? 1 : -1), "Close. Work it out one part at a time."); return W.slice(0, most || 4);
  }
  const valQ = (q1, E, yes, o) => { const v = bkV(E); o = o || {}; return askD(q1, [[(o.f || bkVH)(v), Yes(yes)], ...slipsV(E).map(([x, h]) => [(o.f || bkVH)(x), h])], { ms:o.ms || clamp(700 + 700 * bkJoins(E).length, 1300, 3400) }); };
  const rowsW = (E, gate) => bkRows(E).slice(1).map((x, i, A) => LINE(`= ${H(x)}`, i === A.length - 1 ? { ans:true, gate } : { gate }));

  /* ---------------- tab 1: move the brackets ---------------- */
  const pairW = (E, m) => `the pair round ${PH(E, E.B[m][0], E.B[m][1])}`;
  function stepsTwo(add, q, R, set){
    const { E0, E1, E2, X0, X1, o } = R, b = q.b, a0 = PH(E0, o[0], o[1]), b0 = PH(E0, b[0], b[1]), t0 = lvlE(E0)[0], sw = q.l === "sweet";
    add("f0", "No brackets yet", "Look for a part that is one amount.", { tipNow:() => S.votes.f0 == null ? isMD(q.O[0]) === isMD(q.O[1]) ? "Which way do we read it?" : "Look for a part that is one amount." : "Do that part first.", ask:askD(`What do we do first in ${H(E0)}?`, [[a0, Yes(firstW(E0, t0))], [b0, notW(E0, b[0])], ["It doesn’t matter", `The answers are different: ${bkVT(X0)} and ${bkVT(X1)}.`]], { ms:1100 }), w:[LINE(H(E0))] });
    add("v0", "What is it worth?", "One part at a time.", { ask:valQ(`So what is ${H(E0)}?`, E0, `${chainH(E0)}.`), w:rowsW(E0, "v0") });
    add("v1", `Put brackets round ${b0}`, "Brackets say: do this part first.", { ask:valQ(`Now what is ${H(E1)}?`, E1, `the brackets say so: ${chainH(E1)}.`), w:[LINE(H(E1)), ...rowsW(E1, "v1")] });
    if(set.what) add("wht", "What changed?", "Same numbers, same signs, same order.", { ask:askD("What did the brackets change?", [["Which part we do first", Yes("so the same numbers land in a different place.")], ["The numbers", "Look again. The same three numbers are there, in the same order."], ["Nothing", `${bkVT(X0)} and ${bkVT(X1)} are different.`]]), w:[SENT("Brackets say which part to do first.", { gate:"wht" })] });
    if(set.what && !sw) add("nod", `What about ${a0}?`, "We did that part first before.", { ask:askD(`What if the brackets go round ${a0}: ${H(E2)}?`, [[`${bkVH(X0)} again`, Yes("we do that part first anyway, so these brackets aren’t needed.")], [`${bkVH(X1)} again`, `That has brackets round ${b0}.`], ["A new answer", `Do ${a0} first, as we did with no brackets.`]]), w:[LINE(H(E2, X0), { gate:"nod" }), SENT("These brackets aren’t needed.", { gate:"nod" })] });
    if(set.tem) add("tem", "A tempting mistake", "What would you say to them?", { ask:askD(`Someone says ${H(E0, X1)}. What went wrong?`, [[`They did ${b0} first`, Yes("we need brackets to say that.")], ["Nothing. It is right", `We made ${bkVT(X0)}. ${bkVT(X1)} needs brackets.`], [`They did ${a0} first`, `That is what we did, and it makes ${bkVT(X0)}.`]]) });
    add("live", "Explore", "Put brackets in. How many different numbers can you make?", liveS());
  }
  const madeE = () => { const h = S.hd && S.hd.key === qKey && S.hd.mk; return h && h.ok ? bkOn(S.R.E0, h.ok) : S.R.E1; };
  function stepsTar(add, q, R, set){
    const { E0, E1 } = R, t = IN(q.t), one = q.sol.length === 1;
    add("v0", "No brackets yet", "One part at a time.", { ask:valQ(`First, with no brackets. What is ${H(E0)}?`, E0, `${chainH(E0)}.`), w:[LINE(H(E0)), ...rowsW(E0, "v0")] });
    add("mk", `Now make ${t}`, `Choose the first number and the last number in the brackets.${one ? "" : " You can use two pairs."}`, handS("mk", placeCard, { w:[{ h:() => bkH(madeE()), gate:"mk" }, { h:() => bkRows(madeE()).slice(1).map(x => `= ${H(x)}`).join("<br>"), gate:"mk", ans:true }] }));
    if(set.what && q.red){
      const F = bkOn(E0, [...q.sol, q.red]), n = q.sol.length, S1 = bkOn(E0, q.sol), J = bkJoins(F).map(z => z.i + "/" + z.j + "/" + z.a.j).join(), K = bkJoins(S1).map(z => z.i + "/" + z.j + "/" + z.a.j).join();
      add("nd", "Do we need them all?", "Take a pair off, and see if the answer changes.", { ask:askD(`${H(F)} makes ${t} too. Which brackets aren’t needed?`, [[cap(pairW(F, n)), Yes(J === K ? "we do that part next anyway." : `the answer is the same without them.`)], ...q.sol.map((b, m) => [cap(pairW(F, m)), `Take that pair off, and it makes ${bkVT(bkV(bkOff(F, m)))}.`]), ["We need them all", `Take off ${pairW(F, n)}. It still makes ${t}.`]], { n:n + 2 }), w:[SENT(`We don’t need ${pairW(F, n)}.`, { gate:"nd" })] });
    }
    add("live", "Explore", "How many different numbers can you make?", liveS());
  }
  function stepsRow(add, q, R, set){
    const E = R.E, L = lvlE(E), t = L[0], okF = i => !E.B.some(b => bkX(b, [i, i + 1])) && bkSame(bkOn(E, E.B.concat([[i, i + 1]])), E), bad = E.O.map((o, i) => i).filter(i => !L.some(z => z.i <= i && z.j > i && z.lv === 1) && !bkJoins(E).some(z => z.i === i && z.j === i + 1)).filter(i => !okF(i) && PH(bkOn(E, []), i, i + 1) !== partT(E, t)), cr = i => E.B.some(b => bkX(b, [i, i + 1])), v1 = bad.length === 1 && !cr(bad[0]) ? bkV(bkOn(E, E.B.concat([[bad[0], bad[0] + 1]]))) : null;
    if(v1 != null && bkEq(v1, R.X)) bad.length = 0;
    if(bad.length) add("f0", "What comes first?", "Look for brackets, then for a part that is one amount.", { ask:askD(`What can we do first in ${H(E)}?`, [[partT(E, t), Yes(firstW(E, t))], ...bad.slice(0, 2).map(i => [PH(bkOn(E, []), i, i + 1), notW(E, i)]), ...(bad.length < 2 ? [["It doesn’t matter", v1 != null ? `The answers are different: ${bkVT(R.X)} and ${bkVT(v1)}.` : E.B.length ? "The brackets say which part goes first." : `Try both ways. Only one of them makes ${bkVT(R.X)}.`]] : [])], { ms:1100 }), w:[LINE(H(E))] });
    add("v0", "What is it worth?", "One part at a time.", { ask:valQ(`${bad.length ? "So what" : "What"} is ${H(E)}?`, E, `${chainH(E)}.`), w:[...(bad.length ? [] : [LINE(H(E))]), ...rowsW(E, "v0")] });
    add("live", "Explore", "Put brackets in. How many different numbers can you make?", liveS());
  }

  /* ---------------- tab 2: brackets you can’t see ---------------- */
  /* without its brackets, is the top split up? −8 + 2 is: only the 2 is divided. −4 × 2 isn’t: × and ÷ go from left to right */
  const lastN = E => E.N[E.N.length - 1], splitT = q => q.T.N.length > 1 && !isMD(q.T.O[q.T.O.length - 1]);
  function barWrong(q, R){   // other rows with the same numbers and signs, each with its reason
    const E = R.E, p = q.pre ? 1 : 0, t = q.T.N.length, d = q.D.N.length, W = [], n = E.N.length, put = (B, h) => { const F = bkTidy(bkOn(E, B)); if(!bkSame(F, E) && !(S.q && S.q.own && bkEq(bkV(F), bkV(E))) && !W.some(w => bkT(w[0]) === bkT(F))) W.push([F, h]); }, tl = lastN(q.T), d0 = q.D.N[0];
    put([], splitT(q) ? `Here only ${IN(tl)} is divided${d > 1 ? `, and only by ${IN(d0)}` : ""}.` : `Here we divide only by ${IN(d0)}.`);
    if(t > 1 && d > 1){ put([[p, p + t - 1]], `The top is held together. The bottom isn’t: it divides only by ${IN(d0)}.`); if(splitT(q)) put([[p + t, n - 1]], `The bottom is held together. The top isn’t: only ${IN(tl)} is divided.`); }
    if(t === 1) W.push([EX([...(p ? [q.pre[0]] : []), ...q.D.N, ...q.T.N], [...(p ? [q.pre[1]] : []), ...q.D.O, "/", ...q.T.O], [[p, p + d - 1]]), "That is upside down. The bar divides the top by the bottom."]);
    if(t > 1) put([[p + t - 1, p + t]], `The brackets are round ${PH(bkOn(E, []), p + t - 1, p + t)}, not round the top.`); if(p) put([[0, t]], `That puts ${IN(q.pre[0])} on the top too.`);
    return W;
  }
  function sayBar(q, R){
    const t = q.T.N.length, d = q.D.N.length, f = [d > 1 ? t > 1 ? "Work out the top and the bottom, then divide" : "Work out the bottom, then divide" : "Work out the top, then divide", Yes(d > 1 && t > 1 ? "the bar holds the top together, and it holds the bottom together." : `the bar holds the ${t > 1 ? "top" : "bottom"} together.`)], tl = lastN(q.T), d0 = q.D.N[0];
    return [f, [`Divide ${IN(tl)} by ${IN(d0)} first`, t > 1 ? "The bar goes under all of the top, not only under the last number." : "The bar goes over all of the bottom, not only over the first number."], ["Go from left to right", "There is a top and a bottom. The bar keeps each of them together."]];
  }
  function stepsBar(add, q, R, set){
    const { E, E0, X, X0, t, d, f } = R, h = barH(q), T1 = splitT(q), T2 = q.T.N.length > 1, D2 = q.D.N.length > 1, F = (a, b) => FR(bkVH(a), bkVH(b));
    add("say", "What does the bar do?", "Look at how long the bar is.", { ask:askD(q.pre ? "What does the bar tell us to do?" : `What does the bar tell us to do in ${h}?`, sayBar(q, R)), w:[LINE(h)] });
    if(T2) add("top", "The top", "Do the top first, all of it.", { ask:valQ(`What is the top, ${H(q.T)}?`, q.T, `${H(q.T, t)}.`), w:D2 ? [] : [LINE(`= ${q.pre ? `${vs(q.pre[0])} ${BK[q.pre[1]]} ` : ""}${F(t, d)}`, { gate:"top" })] });
    if(D2) add("bot", "The bottom", "Now all of the bottom.", { ask:valQ(`What is the bottom, ${H(q.D)}?`, q.D, `${H(q.D, d)}.`), w:[LINE(`= ${q.pre ? `${vs(q.pre[0])} ${BK[q.pre[1]]} ` : ""}${F(t, d)}`, { gate:"bot" })] });
    const dv = EX([t, d], ["/"]), sl = [[bkDo("*", f, -1), "Check the sign."], [bkDo("+", t, d), "That adds them. The bar divides."], [bkDo("-", t, d), "That subtracts. The bar divides."]].filter(z => !bkEq(z[0], f));
    add(q.pre ? "frc" : "ans", "Divide", "Sign first, then size.", { ask:askD(`What is ${eqW(t, "/", d)}?`, [[bkVH(f), Yes(eqW(f, "*", d, t) + ".")], ...sl.map(z => [bkVH(z[0]), z[1]])], { ms:900 }), w:[LINE(q.pre ? `= ${eqW(q.pre[0], q.pre[1], f)}` : `= ${bkVH(f)}`, { ans:!q.pre, gate:q.pre ? "frc" : "ans" })] });
    if(q.pre){ const P = EX([q.pre[0], f], [q.pre[1]]); add("ans", "Now the rest", "The fraction is one amount.", { ask:valQ(`What is ${H(P)}?`, P, `${H(P, X)}.`, { ms:900 }), w:[LINE(`= ${bkVH(X)}`, { ans:true, gate:"ans" })] }); }
    if(q.wr) add("wr", "Write it on one line", "The bar groups the top and the bottom. What can do that on one line?", handS("wr", writeCard, { w:[{ h:() => bkH(wroteE(), X), gate:"wr" }] }));
    else add("lin", "Write it on one line", "The bar groups the top and the bottom. What can do that on one line?", { ask:askD(`Which one is the same as ${h}?`, [[H(E), Yes("the brackets do what the bar did.")], ...barWrong(q, R).map(z => [H(z[0]), z[1]])], { ms:2200, n:4 }), w:[LINE(H(E, X), { gate:"lin" })] });
    if(set.what) add("wht", "Take the brackets off", "The same numbers and the same signs.", { ask:askD(`What changes in ${H(E0)}?`, [[T1 ? `Only ${IN(lastN(q.T))} is divided${D2 ? "" : ` by ${IN(q.D.N[0])}`}` : `We divide only by ${IN(q.D.N[0])}`, Yes(isI(X0) ? `now it makes ${IN(X0)}.` : "nothing holds the rest together now.")], ["Nothing", isI(X0) ? `${H(E)} makes ${bkVT(X)}, and this makes ${bkVT(X0)}.` : `This doesn’t make ${bkVT(X)} any more.`], ["The order of the numbers", "Look again. They are in the same order."]]), w:isI(X0) ? [LINE(H(E0, X0), { gate:"wht" })] : [] });
    if(set.tem && isI(X0) && absI(X0) !== absI(X)) add("tem", "A tempting mistake", "What would you say to them?", { ask:askD(`Someone says ${h} is ${bkVH(X0)}. What went wrong?`, [[T1 ? `They divided only ${IN(lastN(q.T))}` : `They divided only by ${IN(q.D.N[0])}`, Yes(T1 ? "the bar goes under all of the top." : "the bar goes over all of the bottom.")], ["Nothing. It is right", `We made ${bkVT(X)}.`], ["Only the sign is wrong", `${bkVT(X)} and ${bkVT(X0)} are not the same distance from zero.`]]) });
    add("live", "Explore", "Change the numbers, and take the brackets off.", liveS());
  }
  function stepsRev(add, q, R, set){
    const { E, X } = R, [a, b, c] = E.N, o = E.O[0], sA = vs(a), P = (T, D, pre, post) => barH({ T, D, pre }) + (post || ""), one = v => EX([v], []);
    const right = barH(q), ab = EX([a, b], [o]);
    const W = q.f === 0 ? [[barH({ T:one(b), D:one(c), pre:[a, o] }), `That is ${H(bkOn(E, []))}. Only ${IN(b)} is divided.`], [barH({ T:one(c), D:ab }), `That is upside down. ${IN(c)} is what we divide by.`]]
      : q.f === 1 ? [[barH({ T:ab, D:one(c) }), `That needs brackets: ${H(bkOn(E, [[0, 1]]))}.`], [barH({ T:one(c), D:one(b), pre:[a, o] }), `That is upside down. ${IN(c)} is what we divide by.`]]
      : [[`<span class="nw eqn">${FR("\u2063" + vs(a), vs(b) + "\u2063")} × ${numB(c)}</span>`, `That is ${H(bkOn(E, []))}. We have to divide by all of ${PH(E, 1, 2)}.`], [barH({ T:EX([b, c], ["*"]), D:one(a) }), `That is upside down. ${IN(a)} is what is divided.`]];
    add("pic", "Draw the bar", "What goes on the top, and what goes under it?", { ask:askD(`Which one is the same as ${H(E)}?`, [[right, Yes(q.f === 0 ? "the brackets hold the top together, and so does the bar." : q.f === 1 ? `there are no brackets, so only ${IN(b)} is divided.` : "the brackets hold the bottom together, and so does the bar.")], ...W], { ms:2200 }), w:[LINE(H(E)), LINE(`= ${right}`, { gate:"pic" })] });
    const M = q.f === 0 ? [`= ${FR(bkVH(R.t), vs(c))}`] : q.f === 1 ? [`= ${eqW(a, o, R.f)}`] : [`= ${FR(vs(a), bkVH(R.d))}`];
    add("ans", "What is it worth?", q.f === 1 ? "The fraction is one amount." : "One part at a time.", { ask:valQ(`What is ${H(E)}?`, E, `${chainH(E)}.`), w:[...M.map(h => LINE(h, { gate:"ans" })), LINE(`= ${bkVH(X)}`, { ans:true, gate:"ans" })] });
    if(set.what){ const F = q.f === 1 ? bkOn(E, [[0, 1]]) : bkOn(E, []), y = bkV(F), w2 = q.f === 0 ? barH({ T:one(b), D:one(c), pre:[a, o] }) : q.f === 1 ? barH({ T:ab, D:one(c) }) : W[0][0]; add("oth", "Now the other one", "The same numbers and the same signs.", { ask:askD(`So which one is ${w2}?`, [[H(F), Yes(`that makes ${bkVT(y)}.`)], [H(E), `That is the one we had. It makes ${bkVT(X)}.`], ["They are both the same", `One makes ${bkVT(X)}, and the other one makes ${bkVT(y)}.`]]), w:[LINE(`${w2} = ${H(F)}`, { gate:"oth" })] }); }
    add("live", "Explore", "Change the numbers, and take the brackets off.", liveS());
  }

  /* ---------------- tab 3: two-step stories ---------------- */
  function styAlts(q, R){
    const E = R.E, W = R.W;
    if(q.f === "onc") return [[bkOn(E, [[0, 1]]), `That puts ${W.st} together with the ${q.n} ${W.tm}s first.`], [EX([q.s, q.r, q.n], ["+", "+"]), `That has ${W.ev} only once.`], [EX([q.s, q.n, -q.r], ["+", "*"]), `Which way does it go?`]];
    if(q.f === "evr") return [[EX([q.a, q.b, q.n], ["-", "*"]), `There ${W.who} ${W.x1} only once.`], [EX([q.a, q.b, q.n], ["-", "+"]), `That adds the ${q.c === "temp" ? "days" : W.tm + "s"} on at the end.`], [EX([q.b, q.a, q.n], ["-", "*"], [[0, 1]]), "Which one goes up, and which one goes down?"]];
    if(q.f === "mix") return [[EX([q.s, q.n, q.a, q.b], ["+", "*", "-"]), `There ${W.who} ${W.y1} only once.`], [EX([q.s, q.a, q.b, q.n], ["+", "-", "*"], [[0, 2]]), `That counts ${W.st} every time too.`], [EX([q.s, q.a, q.b], ["+", "-"]), `That is after one ${W.tm} only.`]];
    const k = q.L.length; return [[bkOn(E, []), `Here only ${IN(q.L[k - 1])} is divided by ${k}.`], [EX([...q.L, k - 1], E.O, E.B), `There are ${wN(k)} numbers, not ${wN(k - 1)}.`], [EX(q.L, E.O.slice(0, -1)), "That is the total. The mean shares it out equally."]];
  }
  function stepsSty(add, q, R, set){
    const { E, X, W, u } = R, sty = `<span class="sty">${R.say} ${R.ask}</span>`, A = styAlts(q, R), av = q.f === "avg";
    if(av) add("evy", "What does the mean ask?", "All of them count, and they share it out equally.", { ask:askD(`${sty}What do we do to find the mean?`, [[`Add them all, then divide by ${q.L.length}`, Yes("so all of the adding goes in the brackets.")], ["Find the one in the middle", "That is the median."], ["Add them all", "That is the total. The mean shares it out equally."]]), w:[SENT(`${R.say} ${R.ask}`)] });
    else if(q.f === "onc") add("evy", "Once, or every time?", "Look for the word “every”.", { ask:askD(`${sty}What happens more than once?`, [[`Only ${W.ev}`, Yes(`${W.st} is there once, at the start.`)], [`${cap(W.st)} and ${W.ev}`, `It starts at ${W.st.replace(/^the /, "")} only once.`], ["Nothing", "Look for the word “every”."]]), w:[SENT(`${R.say} ${R.ask}`)] });
    else if(q.f === "evr") add("evy", "Once, or every time?", "Look for the word “every”.", { ask:askD(`${sty}What happens more than once?`, [[`Both ${W.x} and ${W.y}`, Yes("so they go in the brackets together.")], [`Only ${W.y}`, `${cap(W.x)} happens every time too.`], [`Only ${W.x}`, `${cap(W.y)} happens every time too.`]]), w:[SENT(`${R.say} ${R.ask}`)] });
    else add("evy", "Once, or every time?", "Look for the word “every”.", { ask:askD(`${sty}What happens more than once?`, [[`Both ${W.x} and ${W.y}`, Yes(`so they go in the brackets together. ${cap(W.st)} is there once.`)], [`Only ${W.y}`, `${cap(W.x)} happens every time too.`], ["All three of them", `${cap(W.st)} is there once, at the start.`]]), w:[SENT(`${R.say} ${R.ask}`)] });
    add("sen", "Write it", av || q.f === "evr" || q.f === "mix" ? "What has to stay together?" : "What is there once, and what comes again and again?", { ask:askD(`${sty}Which one says it?`, [[H(E), Yes(av ? "the brackets hold the total together." : q.f === "onc" ? `${W.st} once, and ${W.ev} ${wN(q.n)} times.` : `the brackets hold what happens every time.`)], ...A.map(z => [H(z[0]), z[1]])], { ms:1200 }), w:[LINE(H(E), { gate:"sen" })] });
    add("val", "What is the answer?", E.B.length ? "Do the brackets first." : "Which part is one amount?", { ask:valQ(R.ask, E, `${chainH(E)}${q.f === "evr" ? `, so ${R.C.dn(X)}` : ""}.`, { f:u, ms:av ? 2400 : clamp(700 + 450 * q.n, 1600, 3400) }), w:[...rowsW(E, "val").slice(0, -1), LINE(`= ${u(X)}`, { ans:true, gate:"val" })] });
    if(set.what && q.f === "onc") add("oth", "Do we need brackets?", "Which part is done first anyway?", { ask:askD(`Does ${H(E)} need brackets?`, [["No", Yes(`${PH(E, 1, 2)} is one amount, so we do it first anyway.`)], [`Yes, round ${PH(E, 0, 1)}`, `That puts ${W.st} together with the ${q.n} ${W.tm}s first.`], [`Yes, round ${PH(E, 1, 2)}`, "They would do no harm, but we do that part first anyway."]]) });
    else if(set.what && !av){ const F = A[0][0], y = bkV(F); add("oth", "Take the brackets off", "The same numbers, but another story.", { ask:askD(`What would ${H(F)} say?`, q.f === "evr" ? [[`${cap(W.who)} ${W.x1} only once`, Yes(`it makes ${bkVT(y)}.`)], [`${cap(W.who)} ${W.y1} only once`, `${PH(F, 1, 2)} says that it happens ${q.n} times.`], ["The same story", `This makes ${bkVT(y)}, not ${bkVT(X)}.`]] : [[`${cap(W.who)} ${W.y1} only once`, Yes(`it makes ${bkVT(y)}.`)], [`${cap(W.who)} ${W.x1} only once`, `${PH(F, 1, 2)} says that it happens ${q.n} times.`], ["The same story", `This makes ${bkVT(y)}, not ${bkVT(X)}.`]]), w:[LINE(H(F, y), { gate:"oth" })] }); }
    else if(set.what){ const F = A[0][0]; add("oth", "Take the brackets off", "The same numbers and the same signs.", { ask:askD(`What is divided by ${q.L.length} in ${H(F)}?`, [[`Only ${IN(q.L[q.L.length - 1])}`, Yes("nothing holds the total together now.")], ["All of them", "The brackets did that. They aren’t here any more."], ["None of them", `Look for the ${BK["/"]} sign. What is just in front of it?`]]) }); }
    if(set.tem && q.f === "evr" && absI(bkV(A[0][0])) !== absI(X)){ const y = bkV(A[0][0]); add("tem", "A tempting mistake", "What would you say to them?", { ask:askD(`Someone says the answer is ${u(y)}. What went wrong?`, [["They left out the brackets", Yes(`${H(A[0][0], y)}.`)], ["Nothing. It is right", `We made ${R.u(X)}.`], ["Only the sign is wrong", `${bkVT(X)} and ${bkVT(y)} are not the same distance from zero.`]]) }); }
    add("live", "Explore", "Once, or every time? Change the story, and watch the brackets.", liveS());
  }
  function stepsFit(add, q, R, set){
    const { E, F, X } = R, ev = q.f === "evr", y1 = q.c === "bank" ? `the ${dol(q.a)}` : `the ${ptsW(q.a)}`;
    const o1 = ev ? F.o : F.e, Eo = ev ? R.Eo : R.Ee;
    add("wch", "Which story fits?", ev ? "What do the brackets hold together?" : "Which number belongs to what happens again and again?", { ask:askD(`Which story does ${H(E)} tell?`, [[ev ? F.e : F.o, Yes(ev ? "the brackets hold what happens every time." : `${y1} ${q.c === "bank" ? "is" : "are"} there once, because there are no brackets.`)], [o1, `That is ${H(Eo)}: ${y1} ${ev ? q.c === "bank" ? "is there only once" : "are there only once" : q.c === "bank" ? "comes every time" : "come every time"}.`], [F.p, `That is ${H(R.Ep)}: everything happens once.`]]), w:[LINE(H(E)), SENT(ev ? F.e : F.o, { gate:"wch" })] });
    add("val", "What is the answer?", E.B.length ? "Do the brackets first." : "Which part is one amount?", { ask:valQ(`What is ${H(E)}?`, E, `${chainH(E)}.`, { ms:clamp(700 + 450 * q.n, 1600, 3400) }), w:rowsW(E, "val") });
    add("oth", "Now the other story", "The same three numbers.", { ask:askD(`<span class="sty">${o1}</span>Which one says that?`, [[H(Eo), Yes(`it makes ${bkVT(bkV(Eo))}.`)], [H(E), `That is the first story. It makes ${bkVT(X)}.`], [H(R.Ep), "There everything happens once."]]), w:[SENT(o1), LINE(H(Eo, bkV(Eo)), { gate:"oth" })] });
    add("live", "Explore", "Once, or every time? Change the story, and watch the brackets.", liveS());
  }

  /* ---------------- tab 4: on the calculator ---------------- */
  /* the keys for a row, as the MMT-100AU has them: frac uses its fraction key */
  function keysOf(E, o){
    o = o || {}; const K = [], num = v => { if(v < 0) K.push(["neg", `(${MINUS})`]); String(absI(v)).split("").forEach(d => K.push([d, d])); };
    if(o.frac){ K.push(["frac", "▯⁄▯"]); [0, 1].forEach(s => { const P = s ? o.D : o.T; if(s) K.push(["down", "▼"]); P.N.forEach((v, i) => { num(v); if(i < P.O.length) K.push([{ "+":"add", "-":"sub", "*":"mul", "/":"div" }[P.O[i]], BK[P.O[i]]]); }); }); K.push(["eq", "="]); return K; }
    bkTok(E).forEach(z => { if(z.k === "(") K.push(["po", "("]); else if(z.k === ")") K.push(["pc", ")"]); else if(z.k === "n") num(E.N[z.i]); else K.push([{ "+":"add", "-":"sub", "*":"mul", "/":"div" }[E.O[z.i]], BK[E.O[z.i]]]); }); K.push(["eq", "="]); return K;
  }
  /* the digits of one number share a key cap, so a row is short enough to read */
  const capsOf = K => { const L = []; K.forEach(([k, t]) => { const l = L[L.length - 1]; if(/^\d$/.test(k) && l && l.d) l.t += t; else L.push({ t, d:/^\d$/.test(k), k }); }); return L; }, kcls = z => z.d ? "d" : z.k === "eq" ? "e" : z.k === "po" || z.k === "pc" ? "b" : z.k === "neg" ? "g" : "";
  const keysH = K => `<span class="kys">${capsOf(K).map(z => `<kbd class="${kcls(z)}">${z.k === "frac" ? `<span class="fk"><i></i><i></i></span>` : z.t}</kbd>`).join("")}</span>`, kE = E => keysH(keysOf(E));
  function keyWrong(q, R){   // rows someone could key in by mistake, each with what it does
    const E = R.E, W = [], put = (F, h) => { const v = bkV(F); if(v == null || bkEq(v, R.X) || W.some(w => kE(w[0]) === kE(F))) return; W.push([F, h]); }, n = q.N.length, i = q.N.findIndex(v => v < 0);
    put(bkOn(E, []), R.bar ? n > 3 ? `There are no brackets, so only ${IN(q.N[1])} is divided, and only by ${IN(q.N[2])}.` : `There are no brackets, so only ${IN(q.N[1])} is divided.` : `There are no brackets, so it does ${PH(bkOn(E, []), 1, 2)} first.`);
    if(n > 3) put(bkOn(E, [[0, 1]]), `The bottom has no brackets, so it divides only by ${IN(q.N[2])}.`); else put(bkOn(E, [[1, 2]]), `The brackets are round ${PH(bkOn(E, []), 1, 2)}.`);
    if(i >= 0) put({ N:q.N.map((v, j) => j === i ? -v : v), O:q.O, B:q.B }, `There is no (${MINUS}) in front of ${absI(q.N[i])}.`); return W;
  }
  const about = v => `about ${bkVT(v)}`;
  function stepsCal(add, q, R, set){
    const { E, X, r, h } = R, T0 = PH(R.RE, 0, 1), rt = bkV(partE(R.RE, 0, 1)), ten = absI(r) % 10 === 0 && absI(r) >= 40 ? r / 10 : r * 10;
    add("sg", "The sign", "Work out the sign of each part first.", voteQ(h));
    add("rg", "About how big?", "Make the numbers easier first.", { tipNow:() => "Make the numbers easier first." + (S.votes.rg == null ? "" : verdict("sg", SGW, sgK(X))), ask:askD(`With easier numbers it is ${R.rh}. What is that?`, [[bkVH(r), Yes(`${chainH(R.RE)}.`)], [bkVH(-r), "The size is right. Check the sign."], [bkVH(ten), "Check the zeros."], [bkVH(r * 2), "Check the size."]], { ms:900 }), back:calledBack("sg", SGW, sgK(X)), w:[LINE(h), LINE(`≈ ${R.rh}`), LINE(`= ${bkVH(r)}`, { gate:"rg" })] });
    add("ky", "Which keys?", "The calculator does what you press, not what you mean.", { ask:askD(`Which keys say ${h}?`, [[kE(E), Yes(R.bar ? q.N.length > 3 ? "one pair for the top, and one pair for the bottom." : "the brackets do what the bar did." : "the brackets are in the same places.")], ...keyWrong(q, R).map(z => [kE(z[0]), z[1]])], { ms:900 }) });
    add("prs", "Press them", "Does it agree with what we said?", handS("prs", pressCard, { w:[LINE(H(E, X), { ans:true, gate:"prs" })] }));
    if(set.what && R.bar) add("frk", "The fraction key", "Look at the shape of the fraction on the screen.", { ask:askD(`The fraction key has a box for the top, and a box for the bottom. Do we need brackets with it?`, [["No", Yes("each box holds its numbers together, as the bar does.")], ["Yes, round the top", "The top box already holds all of the top."], ["Yes, round both", "Each box already holds its numbers together."]]), w:[SENT("With the fraction key we don’t need brackets.", { gate:"frk" })] });
    if(set.tem){ const a = q.N[0]; if(a < 0) add("tem", "A tempting mistake", "What would you say to them?", { ask:askD(`Someone has just worked something out. Now they start with the ${MINUS} key, not the (${MINUS}) key: ${keysH([["sub", MINUS], ...keysOf(EX([-a], []))])} What does the calculator do?`, [[`It takes ${absI(a)} away from the last answer`, Yes(`it writes “Ans ${MINUS} ${absI(a)}”. For a negative number, press (${MINUS}).`)], [`It works out ${IN(a)}`, `Straight after an answer, ${MINUS} means “take away from it”.`], ["Nothing", "It does something, but not what they want."]]) }); }
    add("live", "Explore", "Take something out, and see what the calculator does.", liveS());
  }
  function stepsSlp(add, q, R, set){
    const { E, X, h } = R, bad = slpV(q, q.s), Bd = slpE(q, q.s), O2 = q.s === "no" ? "ng" : "no", Od = slpE(q, O2), i = q.N[0] < 0 ? 0 : 2, m0 = Bd.N[i];
    add("sg", "The sign", "Work out the sign of each part first.", voteQ(h));
    add("can", `Can ${IN(bad)} be right?`, "Think about the sign, then the size.", { tipNow:() => "Think about the sign, then the size." + (S.votes.can == null ? "" : verdict("sg", SGW, sgK(X))), ask:askD(`Someone’s calculator says ${IN(bad)}. Can that be right?`, sgZ(bad) !== sgZ(X) ? [[`No. It has to be ${SGW[sgK(X)]}`, Yes(`the top is ${bkVT(R.t2)}, and ${eqW(R.t2, "/", q.N[2])} is ${SGW[sgK(X)]}.`)], [`No. It has to be ${SGW[sgK(bad)]}`, `The top is ${SGW[sgK(R.t2)]}, and we divide by a ${SGW[sgK(q.N[2])]} number.`], ["Yes", `The top is ${bkVT(R.t2)}. Divide that by ${bkVT(q.N[2])}: which side of zero?`]] : [[`No. The size is wrong`, Yes(`the top is ${bkVT(R.t2)}, and ${eqW(R.t2, "/", q.N[2])} is much ${absI(bad) > absI(X) ? "closer to" : "further from"} zero.`)], ["No. The sign is wrong", `The top is ${SGW[sgK(R.t2)]}, and we divide by a ${SGW[sgK(q.N[2])]} number.`], ["Yes", `The top is ${bkVT(R.t2)}. Divide that by ${bkVT(q.N[2])}.`]]), back:calledBack("sg", SGW, sgK(X)), w:[LINE(h), SENT(`The calculator said ${IN(bad)}.`)] });
    add("ky", "What did they press?", "Work out what each row of keys does.", { ask:askD(`It says ${IN(bad)}. Which keys did they press?`, [[kE(Bd), Yes(q.s === "no" ? `with no brackets, only ${IN(q.N[1])} is divided.` : `there is no (${MINUS}) in front of ${absI(m0)}.`)], [kE(E), `Those keys are right. They make ${bkVT(X)}.`], [kE(Od), `Those keys make ${bkVT(bkV(Od))}.`]], { ms:900 }), w:[LINE(H(Bd, bad), { gate:"ky" })] });
    add("fix", "How do we fix it?", q.s === "no" ? "What does the bar do that their keys didn’t?" : "Look at each number.", { ask:askD("What do they need to put in?", [[q.s === "no" ? "Brackets round the top" : `(${MINUS}) in front of ${absI(m0)}`, Yes(`that makes ${bkVT(X)}.`)], [q.s === "no" ? `Brackets round ${PH(bkOn(E, []), 1, 2)}` : "Brackets round the top", q.s === "no" ? "We do that part first anyway, so nothing changes." : "They have those already."], [`Brackets round ${IN(q.s === "no" ? q.N[2] : absI(m0))}`, "Brackets round one number don’t change anything."]]), w:[LINE(H(E, X), { ans:true, gate:"fix" })] });
    add("prs", "Press them", "Does it agree with what we said?", handS("prs", pressCard));
    add("live", "Explore", "Take something out, and see what the calculator does.", liveS());
  }

  /* =====================================================================
     THE PICTURES
     ===================================================================== */
  function sceneRaw(k){
    const q = S.q, sp = [], b = roomK(k), L = liveAt(k); G.hits = []; G.BR = null; if(G.card) return sp;
    if(L){ ({ row:lRow, bar:lBar, sty:lSty, cal:lCal })[kin()](sp, k, b, L); if(kin() !== "row") sp.forEach(s => { s.k = "L" + s.k; }); return sp; }
    ({ two:pRow, tar:pRow, row:pRow, bar:pBar, rev:pBar, sty:pSty, fit:pSty, cal:pCal, slp:pCal })[q.kind](sp, k, b); return sp;
  }
  const kin = () => ({ two:"row", tar:"row", row:"row", bar:"bar", rev:"bar", sty:"sty", fit:"sty", cal:"cal", slp:"cal" })[S.q.kind];
  /* the line along the bottom, and the numbers that have been made: each is a chip over its place. Chips that would touch move apart */
  function lineB(b, r, up){ const u = G.u, y = b.y + b.h - u * 2.1; return lineI({ x:b.x, y:y - u * 3, w:b.w, h:u * 5 }, r, 1, { fy:.6 }); }
  STEPS_I.push(1000, 2000, 5000);   // your own numbers can be bigger than the bank’s
  /* where values land. Past the end of the line: an arrow, never a dot in the wrong place */
  function landS(sp, F, L, o){
    o = o || {}; const u = G.u; L = L.filter(z => z.v != null && (z.o == null ? 1 : z.o) > .01); const nb0 = stepI(F); nlI(sp, "ln", F, { st:nb0 > 500 ? nb0 : tickI(F), nb:nb0, av:[] }); if(!L.length) return;
    const A0 = G.e < 1 ? REST.get(S.step - 1) : null, wt = z => (z.o == null ? 1 : z.o) * (A0 && !A0.some(s => s.k === "d" + (z.k || r6(bkNum(z.v))) + "t") ? G.e : 1); let fs = u * 1.12; const P = L.map((z, i) => { const v = bkNum(z.v), off = v > F.b + 1e-9 ? 1 : v < F.a - 1e-9 ? -1 : 0, t = z.h || bkVT(z.v); return { z, i, q:wt(z), off, x:F.P(clamp(v, F.a, F.b))[0], t:off > 0 ? `${t} →` : off < 0 ? `← ${t}` : t }; }).sort((a, b) => a.x - b.x || a.i - b.i), tot = f => P.reduce((a, p) => a + (txW(p.t, f, p.z.ui ? "ui" : "mt") + f * 1.25) * p.q, 0); if(tot(fs) > F.box.w) fs = Math.max(u * .72, fs * F.box.w / tot(fs));
    P.forEach(p => { p.w = (txW(p.t, fs, p.z.ui ? "ui" : "mt") + fs * 1.15); p.c = p.x; }); for(let k = 0; k < 60; k++){ let mv = 0; for(let i = 1; i < P.length; i++){ const g = (P[i - 1].w + P[i].w) / 2 * P[i - 1].q * P[i].q - (P[i].c - P[i - 1].c); if(g > .1){ P[i - 1].c -= g / 2; P[i].c += g / 2; mv = 1; } } P.forEach(p => { p.c = clamp(p.c, F.box.x + p.w / 2, F.box.x + F.box.w - p.w / 2); }); if(!mv) break; }
    P.forEach(p => { const z = p.z, op = z.o == null ? 1 : z.o, y = F.Z[1] - u * 1.95, k = "d" + (z.k || r6(bkNum(z.v))), c = z.c || COL.line; if(!p.off) sp.push(rawS(k + "l", `<path d="M${f1(p.x)} ${f1(F.Z[1])}L${f1(p.c)} ${f1(y + fs * .3)}" stroke="${c}" stroke-width="2"${z.dash ? ` stroke-dasharray="4 4"` : ""}/>`, { z:1, o:op })); if(!z.dash && !p.off) sp.push(dotS(k + "d", [p.x, F.Z[1]], c, u * .33, { o:op })); sp.push(txS(k + "t", p.c, y, p.t, { fs, c, cls:z.ui ? "ui" : "mt", bg:z.bg || "#fff", bc:c, fix:true, own:true, z:4, o:op })); });
  }
  const GOOD = { c:COL.ans, bg:"#dcfce7" }, OLD = { c:COL.start, bg:"#dbeafe" }, BAD = { c:"#be123c", bg:"#ffe4e6" }, rngB = V => symR(Math.max(5, ...V.filter(v => v != null).map(v => absI(bkNum(v)))) * 1.12);   // the same distance each way, or the line would give the sign away

  /* ---------------- a row, its joins, and where it lands ---------------- */
  const wideW = (E, mx) => E.N.reduce((a, v, i) => a + txW(i ? numB(v) : vs(v), 1), 0) + E.O.reduce((a, o) => a + txW(BK[o], 1) + .6, 0) + mx * txW("()", 1);
  /* o: E, jt how many joins, ask, land, sel [i, j] being chosen, lab words beside the row, res what it is worth, at the end of the row */
  function brkS(sp, b, F, o){
    const u = G.u, E = o.E, n = E.N.length, mx = S.R.mx || 1, eq = o.res == null ? 0 : .9 + txW(bkVT(o.res), 1), fs = Math.min(u * 2.15, b.w * .95 / (wideW(E, mx) + (o.eqw || 0))), y = b.y + u * 1.05 + fs * .6, L = bkMix(o.from ? bkLay(o.from, b.x + b.w / 2, y, fs) : null, bkLay(E, b.x + b.w / 2, y, fs), gl()), yL = F.Z[1] - u * 3.2, dy = clamp((yL - y - fs * .34 - u * .5) / (n - 1), u * 1.5, u * 4);
    if(o.sel){ const [i, j] = o.sel[0] <= o.sel[1] ? o.sel : [o.sel[1], o.sel[0]], x0 = L.xn[i] - txW(i ? numB(E.N[i]) : vs(E.N[i]), fs) / 2 - fs * .2, x1 = L.xn[j] + txW(j ? numB(E.N[j]) : vs(E.N[j]), fs) / 2 + fs * .2; sp.push(rawS("sel", `<rect x="${f1(x0)}" y="${f1(y - fs * .92)}" width="${f1(x1 - x0)}" height="${f1(fs * 1.25)}" rx="${f1(fs * .28)}" fill="#ede9fe" stroke="${COL.live}" stroke-width="2.4"${i === j ? ` stroke-dasharray="5 4"` : ""}/>`, { z:0 })); }
    bkRowS(sp, "r", L, {}); if(o.jt > 0) joinS(sp, "j", L, { t:o.jt, dy, ask:o.ask, live:o.live, last:o.last, lastB:o.lastB }); return L;
  }
  /* the row on step k at rest: which brackets, and how many joins are done */
  const mkS = () => S.hd && S.hd.key === qKey && S.hd.mk || null;
  function rowAt(k){
    const q = S.q, R = S.R, id = idAt(k), n0 = q.N.length - 1, told1 = S.votes[id] != null || k < S.step; let E = q.kind === "row" ? R.E : R.E0, jt = n0, live = true, ask = false;
    if(id === "card") jt = 0;   // the picture behind the first card must not give the answer away
    if(id === "f0"){ jt = rv(k, "f0"); ask = true; } if(id === "v0"){ const j0 = IDX.f0 != null ? 1 : 0; ask = !told1; jt = ask ? j0 : lerp(j0, n0, rv(k, "v0")); }
    if(id === "v1"){ E = R.E1; jt = rv(k, "v1") * n0; } if(id === "wht") E = R.E1; if(id === "nod"){ E = R.E2; jt = told1 ? n0 : 0; } if(id === "tem"){ E = R.E0; live = false; }
    if(id === "mk"){ const m = mkS(); E = m ? bkOn(R.E0, m.B) : R.E1; jt = m ? m.t * n0 : n0; } if(id === "nd"){ E = bkOn(R.E0, [...q.sol, q.red]); jt = told1 ? n0 : 0; } if(id === "live"){ const m = S.hd && S.hd.key === qKey && S.hd.live; E = bkOn(R.E0, m ? m.B : R.E1 ? madeE().B : R.E.B); }
    return { E, jt, ask, live };
  }
  const gl = () => ease(seg(G.e, 0, .75)), prevE = k => G.e < 1 && k > 1 && k === S.step ? rowAt(k - 1).E : null;
  function pRow(sp, k, b){
    const q = S.q, R = S.R, F = lineB(b, R.r), id = idAt(k), a0 = rv(k, "v0"), land = [];
    if(atS(k, "v0") && a0 > .85) land.push(Object.assign({ v:q.kind === "row" ? R.X : R.X0, k:"a", o:seg(a0, .85, 1) }, q.kind === "row" ? GOOD : OLD));
    if(q.kind === "two"){ const a1 = rv(k, "v1"); if(a1 > .85) land.push(Object.assign({ v:R.X1, k:"b", o:seg(a1, .85, 1) }, GOOD)); }
    if(q.kind === "tar"){ land.push(atS(k, "nd") ? Object.assign({ v:q.t, k:"t" }, GOOD) : TARG(q.t)); if(id === "mk"){ const m = k === S.step ? needLive("mk") : mkS(); if(m){ lPlace(sp, k, b, F, m, land); return; } Object.assign(land[land.length - 1], GOOD, { dash:false }); } }
    landS(sp, F, land); brkS(sp, b, F, Object.assign(rowAt(k), { from:prevE(k) }));
  }
  const TARG = v => ({ v, k:"t", c:COL.unk, bg:"#fce7f3", dash:true });
  /* brackets put in by hand: L.B the pairs, L.sel the first number chosen, L.t how much has been worked out */
  function lPlace(sp, k, b, F, L, land){
    const E = bkOn(S.R.E0, L.B), D = k === S.step ? S.drag : null, sel = D && D.j != null ? [D.i, D.j] : L.sel != null ? [L.sel, L.sel] : null, n0 = E.N.length - 1, LD = (land || []).slice(); L.found.forEach(v => { const z = LD.find(x => bkEq(x.v, v)); if(!z) LD.push(Object.assign({ v, k:"f" + bkVT(v) }, OLD)); else if(z.dash) Object.assign(z, OLD, { dash:false }); });
    const v = bkV(E), miss = L.id === "mk" && !bkEq(v, S.q.t); if(L.t >= 1 && !miss){ const z = LD.find(x => bkEq(x.v, v)); if(z) Object.assign(z, GOOD); } landS(sp, F, LD); const Y = brkS(sp, b, F, { E, jt:L.t * n0, sel, from:prevE(k), last:miss ? COL.start : null, lastB:miss ? "#dbeafe" : null }); if(k === S.step) G.BR = Y;
  }
  function lRow(sp, k, b, L){ lPlace(sp, k, b, lineB(b, S.R.r), L, L.ch && L.ch.t != null ? [TARG(L.ch.t)] : []); }

  /* ---------------- a fraction, and the same thing on one line ----------------
     o: T, D, pre · hold the dashed boxes round the top and the bottom · t, d how much of each value is there · f, x the answers · hi which part is being asked about
        one the row on one line: { E, p from 0 (still in the fraction) to 1, from:"bar", v its value, vo } */
  function barS(sp, b, F, o){
    const u = G.u, Tt = bkT(o.T), Dt = bkT(o.D), t = bkV(o.T), d = bkV(o.D), f = bkDo("/", t, d), T2 = o.T.N.length > 1, D2 = o.D.N.length > 1, P = o.pre, x = P ? bkDo(P[1], P[0], f) : null, pt = P ? `${vs(P[0])} ${BK[P[1]]}` : "", chain = o.chain !== false;
    const W1 = Math.max(bkW(o.T, 1), bkW(o.D, 1)) + .9, W2 = Math.max(txW(bkVT(t), 1), txW(bkVT(d), 1)) + .6, W3 = txW(P ? `${numB(isI(f) ? f : 0)}` : bkVT(f), 1), Wp = P ? txW(pt, 1) + .35 : 0, eqw = txW("=", 1) + .7, red = T2 || D2, tot = Wp + W1 + (chain ? (red ? eqw + Wp + W2 : 0) + (P ? eqw + Wp + W3 : 0) + eqw + (P ? txW(bkVT(x), 1) : W3) : 0);
    const H0 = F.Z[1] - u * 3.4 - b.y, two_ = !!o.two, fs = Math.min(u * 2, b.w * .95 / tot, (two_ ? H0 * .52 : H0 * .8) / 2.9), y = b.y + (two_ ? H0 * .3 : H0 * .5) + fs * .1, yt = y - fs * .5, yd = y + fs * 1.18; let at = b.x + b.w / 2 - tot * fs / 2; const A = {};
    const put = (key, h, w, c, op) => { if(op > .01) sp.push(txS(key, at + w * fs / 2, y + fs * .34, h, { fs, c, fix:true, own:true, z:3, o:op })); at += w * fs; };
    if(P) put("p0", pt, Wp, COL.ink, o.frac == null ? 1 : o.frac); const cx = at + W1 * fs / 2, LT = bkLay(o.T, cx, yt, fs), LD = bkLay(o.D, cx, yd, fs);
    if(o.frac == null || o.frac > .01){ const op = o.frac == null ? 1 : o.frac; sp.push(rawS("bl", `<path d="M${f1(at)} ${f1(y)}H${f1(at + W1 * fs)}" stroke="${COL.ink}" stroke-width="${f1(Math.max(2.6, fs * .1))}" stroke-linecap="round"/>`, { z:2, o:op })); if(!o.fly) [[LT, "T"], [LD, "D"]].forEach(([Z, c]) => bkRowS(sp, "b" + c, Z, { o:op }));
      const bx = (Z, key, on, hi) => { const w = Z.w + fs * .5, yy = Z.y - fs * .86; if(hi) sp.push(rawS(key + "h", `<rect x="${f1(cx - w / 2)}" y="${f1(yy)}" width="${f1(w)}" height="${f1(fs * 1.2)}" rx="${f1(fs * .3)}" fill="#fef9c3"/>`, { z:0 })); if(on > .01) sp.push(rawS(key, `<rect x="${f1(cx - w / 2)}" y="${f1(yy)}" width="${f1(w)}" height="${f1(fs * 1.2)}" rx="${f1(fs * .34)}" fill="none" stroke="${COL.times}" stroke-width="2.2" stroke-dasharray="6 5"/>`, { z:1, o:on })); };
      if(T2) bx(LT, "ht", (o.hold || 0) * op, o.hi === "T"); if(D2) bx(LD, "hb", (o.hold || 0) * op, o.hi === "D"); }
    at += W1 * fs; A.cx = cx; A.y = y; A.fs = fs; A.LT = LT; A.LD = LD; A.px = cx - W1 * fs / 2 - Wp * fs / 2;
    if(chain){
      const e = (key, op) => put(key, "=", eqw, COL.ink, op);
      if(red){ const m = Math.max(T2 ? o.t : 0, D2 ? o.d : 0); e("e1", m); if(P) put("p1", pt, Wp, COL.ink, m); const c2 = at + W2 * fs / 2; if(m > .01) sp.push(rawS("bl2", `<path d="M${f1(at)} ${f1(y)}H${f1(at + W2 * fs)}" stroke="${COL.ink}" stroke-width="${f1(Math.max(2.6, fs * .1))}" stroke-linecap="round"/>`, { z:2, o:m })); const vv = (key, v, yy, op, q1) => { if(op > .01) sp.push(txS(key, c2, yy, q1 ? "?" : bkVT(v), { fs, c:q1 ? COL.unk : colS(bkNum(v) || 0), fix:true, own:true, z:3, o:op })); }; vv("vt", t, yt, T2 ? Math.max(o.t, o.t <= 0 && m > 0 ? m : 0) : m, T2 && o.t <= 0); vv("vd", d, yd, D2 ? Math.max(o.d, o.d <= 0 && m > 0 ? m : 0) : m, D2 && o.d <= 0); at += W2 * fs; }
      if(P){ e("e2", o.f || 0); put("p2", pt, Wp, COL.ink, o.f || 0); put("vf", numB(isI(f) ? f : 0), W3, COL.ink, o.f || 0); e("e3", o.x || 0); put("vx", bkVT(x), txW(bkVT(x), 1), COL.ans, o.x || 0); } else { e("e2", o.f || 0); put("vf", bkVT(f), W3, COL.ans, o.f || 0); }
    }
    /* on one line: each number and sign comes down from its place in the fraction, the bar turns into ÷, and the brackets take over */
    const O1 = o.one; if(O1){
      const E = O1.E, vT = O1.v === undefined ? "" : ` = ${bkVT(O1.v)}`, wv = txW(vT, 1), wr = Math.max(wv, ...(O1.room || []).map(v => txW(` = ${bkVT(v)}`, 1))) + .1, f2 = Math.min(u * 2, b.w * .95 / (wideW(E, 2) + wr)), y2 = b.y + H0 * .82 + f2 * .3, xL = b.x + b.w / 2 - wr * f2 / 2, Lo = bkMix(O1.from ? bkLay(O1.from, xL, y2, f2) : null, bkLay(E, xL, y2, f2), gl()), p = O1.p, np = P ? 1 : 0, nT = o.T.N.length;
      Lo.T.forEach((z, i) => {
        const br = z.k === "(" || z.k === ")"; let x1 = Lo.X[i], y1 = y2, f3 = f2, op = 1; const bar = z.k === "o" && z.i === np + nT - 1;
        if(p < 1){ const e = ease(seg(p, 0, .72)); let s = null; if(z.k === "n") s = z.i < np ? [A.px, y + fs * .34] : z.i < np + nT ? [LT.xn[z.i - np], yt] : [LD.xn[z.i - np - nT], yd]; else if(bar) s = [cx, y + fs * .3]; else if(z.k === "o") s = z.i < np ? [A.px, y + fs * .34] : z.i < np + nT ? [LT.xo[z.i - np], yt] : [LD.xo[z.i - np - nT], yd]; if(br) op = seg(p, .72, 1); else { x1 = lerp(s[0], x1, e); y1 = lerp(s[1], y1, e); f3 = lerp(fs, f2, e); op = bar ? seg(p, .1, .5) : z.k === "n" && z.i >= np + nT || z.k === "o" && z.i >= np + nT ? seg(p, 0, .12) : seg(e, .55, .9); } }
        sp.push(txS("l" + (br ? z.k + E2k(E.B[z.p]) : z.k + z.i), x1, y1, z.t, { fs:f3, c:br ? COL.times : COL.ink, fix:true, own:true, halo:false, z:3, o:op * (Lo.op ? Lo.op[i] : 1) }));
      });
      /* the dashed boxes come down too, and turn into brackets */
      if(p > 0 && p < 1){ const e = ease(seg(p, 0, .72)), o1 = seg(p, 0, .1) * (1 - seg(p, .72, .95)), mv = (Z, i0, key) => { const n = Z.E.N.length; if(n < 2) return; const c1 = (Lo.xn[i0] + Lo.xn[i0 + n - 1]) / 2, f3 = lerp(fs, f2, e), w = Z.w / fs * f3 + f3 * .5, x = lerp(cx, c1, e), yy = lerp(Z.y, y2, e); sp.push(rawS(key, `<rect x="${f1(x - w / 2)}" y="${f1(yy - f3 * .86)}" width="${f1(w)}" height="${f1(f3 * 1.2)}" rx="${f1(f3 * .34)}" fill="none" stroke="${COL.times}" stroke-width="2.2" stroke-dasharray="6 5"/>`, { z:2, o:o1 })); }; mv(LT, np, "mvT"); mv(LD, np + nT, "mvD"); }
      if(vT) sp.push(txS("lv" + bkVT(O1.v), Lo.x + Lo.w / 2 + (wv / 2 + .1) * f2, y2, vT.trim(), { fs:f2, c:O1.c || COL.ans, fix:true, own:true, halo:false, z:3, o:O1.vo == null ? 1 : O1.vo }));
    }
    return A;
  }
  const wrS = () => S.hd && S.hd.key === qKey && S.hd.wr, wroteE = () => { const h = wrS(); return h && h.ok || S.R.E; };
  function pBar(sp, k, b){
    const q = S.q, R = S.R, F = lineB(b, R.r), id = idAt(k), rev = q.kind === "rev", land = [], told1 = (i, n) => atS(k, i) && (k > IDX[i] || S.votes[i] != null) ? 1 : 0, o = { T:q.T, D:q.D, pre:q.pre, two:true };
    if(rev){
      const p = rv(k, "pic"), an = rv(k, "ans"); Object.assign(o, { hold:seg(p, .8, 1), frac:seg(p, .5, .8), t:seg(an, .1, .35), d:seg(an, .1, .35), f:q.pre ? seg(an, .4, .6) : seg(an, .55, .85), x:seg(an, .75, .95), one:{ E:R.E, p:1 } });
      if(IDX.oth != null && k === IDX.oth && told1("oth")){ const E2 = q.f === 1 ? bkOn(R.E, [[0, 1]]) : bkOn(R.E, []); o.one = { E:E2, p:1, v:bkV(E2), c:COL.start }; land.push(Object.assign({ v:bkV(E2), k:"o" }, OLD)); } else if(an > .8) o.one = { E:R.E, p:1, v:R.X, vo:seg(an, .8, 1) };
      if(an > .85) land.push(Object.assign({ v:R.X, k:"a", o:seg(an, .85, 1) }, GOOD));
    } else {
      const t2 = q.T.N.length > 1, d2 = q.D.N.length > 1, tp = rv(k, "top"), bt = rv(k, "bot"), fr = q.pre ? rv(k, "frc") : rv(k, "ans"), xx = q.pre ? rv(k, "ans") : 0, wid = q.wr ? "wr" : "lin", h = wrS(), wk = q.wr && isS(k, "wr") && k === S.step, p = q.wr ? atS(k, "wr") ? wk ? h && h.ok ? h.t : 0 : 1 : 0 : rv(k, "lin");
      Object.assign(o, { hold:told1("say"), hi:id === "top" && !tp ? "T" : id === "bot" && !bt ? "D" : "", t:t2 ? tp : bt, d:d2 ? bt : tp, f:fr, x:xx }); const done = q.pre ? xx : fr;
      if(p > 0){ const E = q.wr ? wroteE() : R.E; o.one = { E, p }; if(p >= 1 || p > .85) Object.assign(o.one, { v:R.X, vo:seg(p, .85, 1) }); }
      if(wk && h && !h.ok && h.bad) o.one = { E:h.bad, p:1, v:bkV(h.bad), c:"#be123c" };
      if(atS(k, "wht") && id === "wht" && (told1("wht") || true)){ const s = told1("wht"); o.one = Object.assign({ E:R.E0, p:1 }, s ? { v:R.X0, c:COL.start } : {}); if(s) land.push(Object.assign({ v:R.X0, k:"o" }, OLD)); }
      if(id === "tem"){ o.one = { E:R.E, p:1, v:R.X }; land.push(Object.assign({ v:R.X0, k:"o" }, OLD)); }
      if(done > .85) land.push(Object.assign({ v:R.X, k:"a", o:seg(done, .85, 1) }, GOOD)); if(wk && h && !h.ok && h.bad && bkV(h.bad) != null) land.push(Object.assign({ v:bkV(h.bad), k:"w" }, BAD));
    }
    if(o.one){ o.one.room = [R.X, bkV(rev && q.f === 1 ? bkOn(R.E, [[0, 1]]) : bkOn(R.E, []))]; if(k === S.step && G.e < 1){ const w = idAt(k - 1); if(id === "wht") o.one.from = q.wr ? wroteE() : R.E; if(id === "tem" && w === "wht") o.one.from = R.E0; } }
    landS(sp, F, land); barS(sp, b, F, o);
  }
  function lBar(sp, k, b, L){
    const q = lvQ(L), E = lineOf(q), E1 = L.br ? E : bkOn(E, []), x = bkV(E), y = bkV(E1), F = lineB(b, rngB([x, bkV(bkOn(E, [])), 12, -12].map(v => v == null ? 0 : v))), same = bkEq(x, y), land = []; if(x != null) land.push(Object.assign({ v:x, k:"a" }, GOOD)); if(y != null && !same) land.push(Object.assign({ v:y, k:"o" }, BAD));
    landS(sp, F, land); barS(sp, b, F, { T:q.T, D:q.D, two:true, hold:1, t:1, d:1, f:1, one:{ E:E1, p:1, v:y, c:same ? COL.ans : "#be123c" } });
  }

  /* ---------------- a story: what is there once, and a box for each time ----------------
     Q = { s (or null), a, b (or null), n, tm }: every box holds a, or a and −b. o: box how many boxes are there, once, eq the row at the top, run how far along the line */
  function boxS(sp, b, F, Q, o){
    const u = G.u, C = o.C, net = Q.b == null ? Q.a : Q.a - Q.b, n = Q.n, has = Q.s != null, top = b.y + u * .5, wR = o.vt == null ? 0 : txW(`= ${o.vt}`, 1) + .45, fE = o.E ? Math.min(u * 1.95, b.w * .95 / (wideW(o.E, 1) + wR)) : u * 1.95, K = (o.key || "") + (Q.b == null ? "o" : "e");
    if(o.E){ const vT = o.v == null ? "" : `= ${o.vt}`, wv = wR, Lo = bkLay(o.E, b.x + b.w / 2 - wv * fE / 2, top + u * 1.6, fE); bkRowS(sp, "r", Lo, { o:o.eo == null ? 1 : o.eo }); if(vT) sp.push(txS("rv", Lo.x + Lo.w / 2 + wv * fE / 2 + fE * .1, top + u * 1.6, vT, { fs:fE, c:o.vc || COL.ans, fix:true, own:true, halo:false, o:o.vo == null ? 1 : o.vo })); }
    const y0 = top + u * 3.1, y1 = F.Z[1] - u * 3.5, sw = has ? Math.max(u * 3.2, txW(C.ft(Q.s), u * 1.1) + u * .9) : 0, g = u * .5, W = b.w * .96, bw = Math.min(u * (Q.b == null ? 4.4 : 6.6), (W - (has ? sw + g * 2.4 : 0)) / n - g), tot = (has ? sw + g * 2.4 : 0) + n * (bw + g) - g, bh = Math.min(u * 2.9, y1 - y0 - u * 2.4), yb = y0 + Math.max(u * 1.1, (y1 - y0 - bh) / 2), x0 = b.x + b.w / 2 - tot / 2, run = o.run || 0;
    if(has){ const x = x0 + sw / 2; sp.push(txS(K + "s0", x, yb + bh / 2 + u * .4, C.ft(Q.s), { fs:Math.min(u * 1.15, sw / (txW(C.ft(Q.s), 1) + .5)), c:colS(Q.s), bg:filS(Q.s), bc:colS(Q.s), fix:true, own:true, z:3 })); capS(sp, K + "s1", x, yb - u * .55, "once", { c:COL.muted, fs:u * .92, o:o.once == null ? 1 : o.once }); }
    const xb = x0 + (has ? sw + g * 2.4 : 0), bo = o.box == null ? n : o.box, one = Q.b == null ? (Q.a > 0 ? "+" : MINUS) + (C.t === SC.bank.t ? "$" : "") + vs(absI(Q.a)) : `${vs(Q.a)} ${MINUS} ${vs(Q.b)}`, fs = Math.min(u * 1.25, (bw - u * .5) / txW(one, 1));
    for(let i = 0; i < n; i++){
      const p = i ? clamp(bo - i, 0, 1) : bo > 0 ? 1 : 0, x = xb + i * (bw + g), on = run > i && run <= i + 1 && o.live !== false; if(i && p <= .01) continue; if(!i && bo <= 0){ sp.push(txS(K + "bt0", x + bw / 2, yb + bh / 2 + fs * .34, one, { fs, c:COL.ink, fix:true, own:true, z:3 })); continue; }
      sp.push(rawS(K + "bx" + i, `<rect x="${f1(x)}" y="${f1(yb)}" width="${f1(bw)}" height="${f1(bh)}" rx="${f1(u * .5)}" fill="${on ? "#ede9fe" : "#faf5ff"}" stroke="${COL.times}" stroke-width="${on ? 3.4 : 2.4}"/>`, { z:1, o:p })); sp.push(txS(K + "bt" + i, x + bw / 2, yb + bh / 2 + fs * .34, one, { fs, c:COL.ink, fix:true, own:true, halo:false, z:3, o:p }));
      const d = clamp(run - i, 0, 1); if(Q.b != null && d > .3) sp.push(txS(K + "bn" + i, x + bw / 2, yb + bh + u * 1.25, vs(net), { fs:u * 1.1, c:colS(net), fix:true, own:true, z:3, o:seg(d, .3, .6) }));
    }
    if(bo >= n) capS(sp, K + "bc", xb + (n * (bw + g) - g) / 2, yb - u * .55, `${n} ${o.tms}`, { c:COL.times, fs:u * .92 });
    /* along the line: from the start, one step for each box */
    const at0 = has ? Q.s : 0, off = -u * 1.05; let x = at0; for(let i = 0; i < n; i++){ const d = seg(clamp(run - i, 0, 1), .35, 1); if(d <= .01) break; const e = x + net * d; sp.push(linS(K + "ar" + i, F.P(x, off), F.P(e, off), colS(net), { sw:Math.max(3, u * .22), h0:false, z:3 }), dotS(K + "ao" + i, F.P(x, off), colS(net), u * .17, { z:3 })); x += net; }
  }
  const styQ_ = q => q.f === "onc" ? { s:q.s, a:q.r, b:null, n:q.n } : q.f === "evr" ? { s:null, a:q.a, b:q.b, n:q.n } : { s:q.s, a:q.a, b:q.b, n:q.n }, tmsW = (q, n) => q.c === "temp" && q.f !== "onc" ? "days and nights" : { temp:"hours", bank:q.f === "onc" || q.kind === "fit" ? "days" : "weeks", sea:"minutes", lift:"seconds", game:"rounds" }[q.c];
  function pSty(sp, k, b){
    const q = S.q, R = S.R, F = lineB(b, R.r), id = idAt(k), C = R.C; if(q.f === "avg"){ pAvg(sp, k, b, F); return; } const fit = q.kind === "fit";
    let E = R.E, Q, box, once = 1, run = rv(k, "val") * 1, vo = 0, land = [], eo = 1; const y1 = id === "oth" && fit;
    if(fit){ const f = y1 ? q.f === "evr" ? "onc" : "evr" : q.f; Q = f === "evr" ? { s:null, a:q.a, b:q.b, n:q.n } : { s:q.a, a:-q.b, b:null, n:q.n }; box = y1 ? q.n : rv(k, "wch") * q.n; if(y1){ E = q.f === "evr" ? R.Eo : R.Ee; run = 0; eo = S.votes.oth == null && k === S.step ? 0 : 1; } }
    else { Q = styQ_(q); box = rv(k, "evy") * Q.n; eo = rv(k, "sen"); once = rv(k, "evy") > 0 ? 1 : 0; }
    const v = bkV(E), rn = run * Q.n; if(run > .9 && !y1){ vo = seg(run, .9, 1); land.push(Object.assign({ v, h:R.ut ? R.ut(v) : C.ch(v), k:"a", o:vo }, GOOD)); } if(y1 && eo) land.push(Object.assign({ v, h:C.ch(v), k:"o" }, OLD));
    if(Q.s != null && !(run > .9 && Q.s === v)) land.push({ v:Q.s, h:C.ft(Q.s), k:"s", c:COL.line, bg:"#f1f5f9" });
    if(fit && box <= 0){ brkRowTop(sp, b, E); landS(sp, F, []); return; }
    landS(sp, F, land); boxS(sp, b, F, Q, { C, box, once, E:eo > .01 ? E : null, eo, v:vo > 0 || y1 && eo ? v : null, vt:R.ut && !y1 ? R.ut(v) : bkVT(v), vo:y1 ? 1 : vo, vc:y1 ? COL.start : COL.ans, run:rn, tms:tmsW(q) });
  }
  function brkRowTop(sp, b, E){ const u = G.u, fs = Math.min(u * 1.95, b.w * .95 / wideW(E, 1)); bkRowS(sp, "r", bkLay(E, b.x + b.w / 2, b.y + u * 2.1, fs), {}); }
  /* the mean: all of them together, then shared out equally */
  function pAvg(sp, k, b, F){
    const q = S.q, R = S.R, u = G.u, C = R.C, L = q.L, n = L.length, tot = L.reduce((a, c) => a + c, 0), v = R.X, e = rv(k, "evy"), s = rv(k, "sen"), p = rv(k, "val"), sm = seg(p, 0, .4), sh = seg(p, .45, .9), top = b.y + u * .5, oth = isS(k, "oth");
    if(s > .01){ const E = oth ? bkOn(R.E, []) : R.E, vT = p > .85 && !oth ? `= ${C.ft(v)}` : "", wv = vT ? txW(vT, 1) + .45 : 0, fs = Math.min(u * 1.9, b.w * .95 / (wideW(R.E, 1) + (txW(`= ${C.ft(v)}`, 1) + .45))), xL = b.x + b.w / 2 - (txW(`= ${C.ft(v)}`, 1) + .45) * fs / 2, Lo = bkMix(oth && k === S.step ? bkLay(R.E, xL, top + u * 1.6, fs) : null, bkLay(E, xL, top + u * 1.6, fs), gl()); bkRowS(sp, "r", Lo, { o:s }); if(vT) sp.push(txS("rv", Lo.x + Lo.w / 2 + wv * fs / 2 + fs * .1, top + u * 1.6, vT, { fs, c:COL.ans, fix:true, own:true, halo:false, o:seg(p, .85, 1) })); }
    const y0 = top + u * 3.1, y1 = F.Z[1] - u * 3.6, w1 = Math.min(u * 4.4, b.w * .9 / n), yb = y0 + Math.max(u * .8, (y1 - y0 - u * 3) / 2), x0 = b.x + b.w / 2 - n * w1 / 2, bh = u * 2.6;
    if(e > .01) sp.push(rawS("ab", `<rect x="${f1(x0 - u * .4)}" y="${f1(yb)}" width="${f1(n * w1 + u * .8)}" height="${f1(bh)}" rx="${f1(u * .5)}" fill="#faf5ff" stroke="${COL.times}" stroke-width="2.6"/>`, { z:0, o:e })); L.forEach((x, i) => { const h = C.ft(x).replace(/ points?$/, "").replace("\u00a0points", "").replace("\u00a0point", ""), fs = Math.min(u * 1.25, (w1 - u * .5) / txW(h, 1)); sp.push(txS("av" + i, x0 + (i + .5) * w1, yb + bh / 2 + fs * .34, h, { fs, c:colS(x), fix:true, own:true, halo:false, z:3 })); });
    if(sm > .5) capS(sp, "at", b.x + b.w / 2, yb + bh + u * 1.35, `${vs(tot)} altogether`, { c:COL.line, fs:u, o:seg(sm, .5, 1) });
    const off = -u * .95, land = []; if(p > .9) land.push(Object.assign({ v, h:C.ft(v), k:"a", o:seg(p, .9, 1) }, GOOD));
    landS(sp, F, land); if(sm > 0 && sh <= 0) sp.push(linS("tt", F.P(0, off), F.P(tot * sm, off), colS(tot), { sw:Math.max(3.4, u * .26), h0:false, z:3 })); if(sh > 0) for(let i = 0; i < n; i++) sp.push(linS("tp" + i, F.P(i * v, off), F.P((i + 1) * v, off), i ? mixC(colS(tot), "#cbd5e1", sh) : mixC(colS(tot), COL.ans, sh), { sw:Math.max(3.4, u * .26), h0:false, z:3 }), dotS("to" + i, F.P(i * v, off), i ? mixC(colS(tot), "#cbd5e1", sh) : mixC(colS(tot), COL.ans, sh), u * .2, { z:3 }));
  }
  function lSty(sp, k, b, L){
    const Q = L.ev ? { s:null, a:L.a, b:L.b, n:L.n } : { s:L.a, a:-L.b, b:null, n:L.n }, E = lvE(L), v = bkV(E), C = SC[L.c], F = lineB(b, [-62, 58]), run = L.t * L.n, done = L.t >= 1, land = []; if(done) land.push(Object.assign({ v, h:C.ch(v), k:"a" }, GOOD)); if(!L.ev && !(done && L.a === v)) land.push({ v:L.a, h:C.ch(L.a), k:"s", c:COL.line, bg:"#f1f5f9" });
    landS(sp, F, land); boxS(sp, b, F, Q, { C:Object.assign({}, C, { ft:C.ch }), E, v:done ? v : null, vt:C.ch(v), run, tms:{ bank:"days", game:"rounds" }[L.c] });
  }

  /* ---------------- on the calculator: the sum, a rough one, the keys, and where it lands ---------------- */
  function capsS(sp, key, x, y, w, K, o){
    const u = G.u, L = capsOf(K), op = o && o.o != null ? o.o : 1, most = (o && o.n) == null ? L.length : o.n; let fs = u * 1.08; const W = f => L.map(z => Math.max(f * 1.75, z.k === "frac" ? f * 1.9 : txW(z.t, f, "ui") + f * .95)), rowsF = f => { const R1 = [[]]; let at = 0; W(f).forEach((c, i) => { if(at + c > w && R1[R1.length - 1].length){ R1.push([]); at = 0; } R1[R1.length - 1].push([i, c]); at += c + f * .28; }); return R1; }; let R1 = rowsF(fs); for(let i = 0; i < 8 && R1.length > ((o && o.rows) || 2); i++){ fs *= .92; R1 = rowsF(fs); }
    const kh = fs * 1.75; let s = ""; const T = []; R1.forEach((r, j) => { let at = x - (r.reduce((a, z) => a + z[1] + fs * .28, 0) - fs * .28) / 2; r.forEach(([i, c]) => { const z = L[i], cl = kcls(z), on = i < most, yy = y + j * (kh + fs * .32), f = cl === "d" ? "#ffffff" : cl === "e" ? "#2563eb" : cl === "b" ? "#6d28d9" : cl === "g" ? "#c2410c" : "#1e3a5f", tx = cl === "d" ? COL.ink : "#ffffff"; if(on){ s += `<rect x="${f1(at)}" y="${f1(yy)}" width="${f1(c)}" height="${f1(kh)}" rx="${f1(fs * .4)}" fill="${f}" stroke="${cl === "d" ? "#94a3b8" : f}" stroke-width="1.6"/>`; if(z.k === "frac") s += `<path d="M${f1(at + c / 2 - fs * .36)} ${f1(yy + kh / 2)}h${f1(fs * .72)}" stroke="#fff" stroke-width="2"/><rect x="${f1(at + c / 2 - fs * .2)}" y="${f1(yy + kh / 2 - fs * .62)}" width="${f1(fs * .4)}" height="${f1(fs * .42)}" fill="none" stroke="#fff" stroke-width="1.6"/><rect x="${f1(at + c / 2 - fs * .2)}" y="${f1(yy + kh / 2 + fs * .2)}" width="${f1(fs * .4)}" height="${f1(fs * .42)}" fill="none" stroke="#fff" stroke-width="1.6"/>`; else s += `<text class="ui" x="${f1(at + c / 2)}" y="${f1(yy + kh / 2 + fs * .36)}" font-size="${f1(fs)}" text-anchor="middle" fill="${tx}">${z.t}</text>`; } at += c + fs * .28; }); });
    sp.push(rawS(key, s, { z:2, o:op })); return R1.length * (kh + fs * .32);
  }
  /* o: K the keys, Kn how many of them, lab, rough (1 when it is there), land */
  function calB(sp, b, F, o){
    const u = G.u, q = S.q, R = S.R, H0 = F.Z[1] - u * 3.4 - b.y, bar = o.T && !o.flat, big = Math.min(u * 1.8, H0 * (bar ? .17 : .16)); let y = b.y;
    const frac = (key, T, D, x, yy, fs, c, op) => { const w = Math.max(bkW(T, fs), bkW(D, fs)) + fs * .8, st = { o:op, col:() => c }; bkRowS(sp, key + "T", bkLay(T, x, yy - fs * .48, fs), st); bkRowS(sp, key + "D", bkLay(D, x, yy + fs * 1.14, fs), st); sp.push(rawS(key + "b", `<path d="M${f1(x - w / 2)} ${f1(yy)}H${f1(x + w / 2)}" stroke="${c}" stroke-width="${f1(Math.max(2.4, fs * .09))}" stroke-linecap="round"/>`, { z:2, o:op })); return w; };
    const cx = b.x + b.w / 2;
    if(bar){
      const fs = Math.min(big, b.w * .43 / Math.max(bkW(o.T, 1), bkW(o.D, 1)), b.w * .4 / (o.RT ? Math.max(bkW(o.RT, 1), bkW(o.RD, 1)) + 2 : 1)), yy = b.y + fs * 1.7, two_ = o.rough != null; frac("e", o.T, o.D, two_ ? b.x + b.w * .25 : cx, yy, fs, COL.ink, 1); if(two_ && o.rough > .01){ const x = b.x + b.w * .7, w = frac("g", o.RT, o.RD, x, yy, fs, COL.tealD, o.rough); sp.push(txS("ap", x - w / 2 - fs * .7, yy + fs * .34, "≈", { fs, c:COL.tealD, fix:true, own:true, o:o.rough })); } y = yy + fs * 1.5;
    } else if(o.E){ const fs = Math.min(big * 1.05, b.w * .92 / Math.max(bkW(o.E, 1), o.RE ? bkW(o.RE, 1) + 1.2 : 0)); y = b.y + fs * 1.3; bkRowS(sp, "e", bkLay(o.E, cx, y, fs), {}); if(o.rough != null){ y += fs * 1.55; if(o.rough > .01){ bkRowS(sp, "g", bkLay(o.RE, cx, y, fs), { o:o.rough, col:() => COL.tealD }); sp.push(txS("ap", cx - bkW(o.RE, fs) / 2 - fs * .7, y, "≈", { fs, c:COL.tealD, fix:true, own:true, o:o.rough })); } } y += fs * .5; }
    const y1 = F.Z[1] - u * 3.3; (o.keys || []).forEach((z, i, A) => { if(!z || z.o <= .01) return; const hh = (y1 - y) / A.length, yy = y + i * hh + Math.max(u * .9, hh * .3); if(z.lab) capS(sp, "kl" + i, cx, yy - u * .25, z.lab, { c:z.c || COL.muted, fs:u * .9, o:z.o == null ? 1 : z.o }); capsS(sp, `k${A.length}_${i}` + z.K.map(x => x[0]).join(""), cx, yy + u * .25, b.w * .96, z.K, { o:z.o == null ? 1 : z.o, n:z.n, rows:A.length > 1 ? 1 : 2 }); });
    landS(sp, F, o.land || []);
  }
  function pCal(sp, k, b){
    const q = S.q, R = S.R, F = lineB(b, R.r1), id = idAt(k), slp = q.kind === "slp", o = { land:[], keys:[] }; if(R.bar) Object.assign(o, { T:q.T, D:q.D }); else o.E = R.E;
    const pr = S.hd && S.hd.key === qKey && S.hd.prs, seen = atS(k, "prs") && (k > IDX.prs || k === S.step && pr && pr.done), KE = keysOf(R.E);
    if(slp){ const bad = slpV(q, q.s), ky = rv(k, "ky"), fx = atS(k, "fix") && (k > IDX.fix || S.votes.fix != null); if(atS(k, "can")) o.land.push(Object.assign({ v:bad, k:"b", h:`it said ${bkVT(bad)}`, ui:1 }, BAD)); if(!fx) o.keys = [{ K:keysOf(slpE(q, q.s)), o:ky, lab:"what they pressed", c:"#be123c" }]; else o.keys = [{ K:KE, o:1, lab:"what to press", c:COL.ans }]; if(seen) o.land.push(Object.assign({ v:R.X, k:"a" }, GOOD)); calB(sp, b, F, o); return; }
    const rg = rv(k, "rg"); o.rough = atS(k, "rg") ? 1 : 0; if(R.bar) Object.assign(o, { RT:partE(R.RE, 0, 1), RD:partE(R.RE, 2, q.N.length - 1) }); else o.RE = R.RE; if(rg > .5) o.land.push({ v:R.r, k:"g", h:`about ${bkVT(R.r)}`, ui:1, c:COL.tealD, bg:"#ccfbf1", dash:true, o:seg(rg, .5, 1) });
    const ky = rv(k, "ky"); if(ky > 0) o.keys = [{ K:KE, o:Math.min(1, ky * 3), n:Math.ceil(ky * capsOf(KE).length) }]; if(id === "frk" && (k < S.step || S.votes.frk != null)) o.keys = [{ K:KE, o:1, lab:"with brackets" }, { K:keysOf(R.E, { frac:1, T:q.T, D:q.D }), o:1, lab:"with the fraction key" }]; if(seen) o.land.push(Object.assign({ v:R.X, k:"a" }, GOOD)); calB(sp, b, F, o);
  }
  function lCal(sp, k, b, L){
    const q = S.q, R = S.R, E = lvK(L), y = bkV(E), x = R.X, F = lineB(b, R.r1), land = [Object.assign({ v:x, k:"a", h:`right: ${bkVT(x)}`, ui:1 }, GOOD)]; if(L.seen && !bkEq(x, y) && y != null) land.push(Object.assign({ v:y, k:"b", h:bkVT(y) }, BAD));
    calB(sp, b, F, Object.assign({ land, keys:[{ K:keysOf(E), o:1 }] }, R.bar ? { T:q.T, D:q.D } : { E:R.E }));
  }

  /* =====================================================================
     HANDS ON: put brackets in, write a row, press the keys, and Explore
     ===================================================================== */
  /* what a step is holding: each step with something to do keeps its own, for as long as the question is there */
  function needLive(id){
    id = id || (curId() === "mk" || curId() === "wr" || curId() === "prs" ? curId() : "live"); if(S.live && S.live.key === qKey && S.live.id === id) return S.live; if(!S.hd || S.hd.key !== qKey) S.hd = { key:qKey };
    if(!S.hd[id]) S.hd[id] = Object.assign({ key:qKey, id }, id === "mk" ? { B:[], sel:null, t:0, found:[S.R.X0], ok:null, msg:"", tr:0, ch:null } : id === "wr" ? { txt:"", ok:null, bad:null, msg:"", t:0, tr:0 } : id === "prs" ? { done:false } : firstLive()); return S.live = S.hd[id];
  }
  function firstLive(){
    const q = S.q, R = S.R, k = kin(), mk = S.hd && S.hd.mk;
    if(k === "row"){ const f = q.kind === "two" ? [R.X0, R.X1] : q.kind === "row" ? [R.X] : (mk ? mk.found : [R.X0]).concat([q.t]).filter((v, i, A) => A.findIndex(x => bkEq(x, v)) === i); return { B:cp(q.kind === "row" ? q.B : q.kind === "two" ? [q.b] : madeE().B), sel:null, t:1, found:f.slice(), msg:"", ch:null }; }
    if(k === "bar"){ let a = -8, b = 2, op = "+", c = -3; if(q.kind === "bar" && q.T.N.length === 2){ [a, b] = q.T.N; op = q.T.O[0]; c = R.d; } else if(q.kind === "rev" && q.f < 2){ [a, b, c] = q.E.N; op = q.E.O[0]; } const ok = isI(c) && absI(a) <= 40 && absI(b) <= 40 && absI(c) <= 12 && c; return ok ? { a, b, op, c, br:1, ch:null } : { a:-8, b:2, op:"+", c:-3, br:1, ch:null }; }
    if(k === "sty"){ const ev = q.kind === "fit" ? q.f === "evr" : q.f !== "onc", c = q.c === "game" ? "game" : "bank"; let a = q.kind === "fit" || q.f === "evr" || q.f === "mix" ? q.a : 8, b = q.kind === "fit" || q.f === "evr" || q.f === "mix" ? q.b : 5, n = q.n || 3; return { c, a:clamp(a, 1, 12), b:clamp(b, 1, 12), n:clamp(n, 1, 5), ev:ev ? 1 : 0, t:1, w:q.w || "Mia", ch:null }; }
    return { br:q.B.map(() => 1), ng:q.N.map(() => 1), seen:0, ch:null };
  }
  /* ---------------- brackets, by hand ---------------- */
  function addPair(L, a, b){
    if(a > b) [a, b] = [b, a]; const n = S.q.N.length, mx = S.R.mx; L.msg = ""; L.sel = null; if(a === b) return;
    const at = L.B.findIndex(p => p[0] === a && p[1] === b); if(at >= 0){ L.B.splice(at, 1); L.t = 0; return; } if(a === 0 && b === n - 1){ L.msg = "Brackets round everything don’t change anything."; return; }
    if(mx === 1) L.B = []; else if(L.B.some(p => bkX(p, [a, b]))){ L.msg = "Two pairs can’t cross. Take one off first."; return; } else if(L.B.length >= mx){ L.msg = "That is enough brackets. Take a pair off first."; return; } L.B.push([a, b]); L.t = 0;
  }
  /* the row on the card, with a button for each number */
  const nbRow = L => { const E = bkOn(S.R.E0, L.B); return `<div class="nbs"><span>${bkTok(E).map(z => z.k === "n" ? `<button type="button" class="nb${L.sel === z.i ? " on" : ""}" data-act="nb" data-v="${z.i}" aria-pressed="${L.sel === z.i}">${z.t}</button>` : z.k === "o" ? `</span><span><i>${z.t}</i>` : `<b class="gb">${z.t}</b>`).join("")}</span></div>`; };
  const offRow = L => L.B.length ? `<div class="ovBtns">${L.B.map((p, i) => chip("rm", i, `✕ ${L.B.length > 1 ? `the pair round ${PH(bkOn(S.R.E0, L.B), p[0], p[1])}` : "take the brackets off"}`)).join("")}</div>` : "";
  const extraP = B => { const E = bkOn(S.R.E0, B); return B.findIndex((p, i) => !bkNeed(E, i)); };
  const placeCard = () => bkTuck(placeCard0()), writeCard = () => bkTuck(writeCard0()), pressCard = () => bkTuck(pressCard0());
  function placeCard0(){
    const L = needLive("mk"), t = S.q.t, E = bkOn(S.R.E0, L.B), v = bkV(E), dn = L.t >= 1, hit = dn && bkEq(v, t), x = hit ? extraP(L.B) : -1;
    return `<div class="taskL">Make ${IN(t)}.</div>${nbRow(L)}${L.msg ? vsay(L.msg, "ask") : hit ? vsay(`It makes ${IN(t)}.${x >= 0 ? ` Is ${pairW(E, x)} needed? Take it off and see.` : ""}`, "good") : dn && S.go == null ? vsay(`That makes ${bkVH(v)}. Try another place.`, "bad") : `<div class="tryL">${L.sel == null ? "Choose the first number in the brackets." : "Now the last number in the brackets."}</div>`}${offRow(L)}<div class="ovBtns">${chip("play", 1, "▶ Work it out", hit ? "" : " go", dn || L.t > 0)}${L.tr > 1 && !L.ok ? chip("show", 1, "Show me one") : ""}</div>`;
  }
  /* ---------------- a row to write ---------------- */
  function writeCard0(){
    const L = needLive("wr"), q = S.q, n = lineOf(q).N, un = L.ok ? L.ok.B.findIndex((p, i) => !bkNeed(L.ok, i)) : -1, key = (v, t, c) => `<button type="button" class="wk${c || ""}" data-act="wk" data-v="${v}">${t}</button>`;
    return `<div class="taskL">Write ${barH(q)} on one line.</div><input id="wrIn" class="wrIn" value="${esc(L.txt)}" autocomplete="off" autocapitalize="off" spellcheck="false" inputmode="none" aria-label="The same thing on one line"${L.ok ? " readonly" : ""}>${L.ok ? "" : `<div class="wks">${n.map(v => key("n" + v, vs(v), " n")).join("")}${key("(", "(", " p")}${key(")", ")", " p")}${["+", "-", "*", "/"].map(o => key(o, BK[o])).join("")}<button type="button" class="wk" data-act="wk" data-v="del" aria-label="delete">⌫</button></div>`}${L.ok ? vsay(`Yes: the brackets do what the bar did.${un >= 0 ? ` You could take off ${pairW(L.ok, un)}. It is the same without them.` : ""}`, "good") : L.msg ? vsay(L.msg, "bad") : ""}${L.ok ? "" : `<div class="ovBtns">${chip("chk", 1, "Check it", " go")}${L.tr > 1 ? chip("show", 1, "Show me") : ""}</div>`}`;
  }
  function checkW(){
    const L = needLive("wr"), q = S.q, E = S.R.E, i = $("wrIn"); if(i) L.txt = i.value; const F = bkRead(L.txt); L.bad = null; L.msg = ""; if(F.err){ L.msg = F.err; return; } L.tr++;
    if(F.N.length !== E.N.length || F.N.some((v, j) => v !== E.N[j])){ L.msg = `Use the same numbers, in the same order: ${E.N.map(IN).join(", ")}.`; return; } const at = (q.pre ? 1 : 0) + q.T.N.length - 1; if(F.O[at] !== "/"){ L.msg = `The bar says “divide”. Which sign says that?`; return; } if(F.O.join() !== E.O.join()){ L.msg = "Keep the other signs as they are."; return; }
    if(!bkSame(F, E)){ L.bad = F; const w = barWrong(q, S.R).find(z => bkSame(z[0], F)); L.msg = w ? w[1] : `That makes ${bkVH(bkV(F))}. The bar holds the ${q.T.N.length > 1 ? q.D.N.length > 1 ? "top and the bottom" : "top" : "bottom"} together.`; return; }
    L.ok = F; S.votes.wr = "ok"; L.t = 0; goLive({ t:1 }, 2000, () => draw());
  }
  function typeW(v){
    const L = needLive("wr"), i = $("wrIn"); let t = i ? i.value : L.txt, a = i && i.selectionStart != null ? i.selectionStart : t.length, z = i && i.selectionEnd != null ? i.selectionEnd : a; if(document.activeElement !== i && L.pos != null && L.txt === t) a = z = Math.min(L.pos, t.length);
    if(v === "del"){ if(a === z){ const c0 = t.slice(0, a), m = c0.match(/(^|[-+*\/\u2212×÷x(]\s*)-\d+$/), c = m ? c0.slice(0, m.index + m[1].length) : c0.replace(/( [-+\u2212×÷] |\([-\u2212]\d+\)|\u2212?\d+|.)$/, ""); t = c + t.slice(z); a = c.length; } else t = t.slice(0, a) + t.slice(z); }
    else { let h = v[0] === "n" ? vs(+v.slice(1)) : v === "(" || v === ")" ? v : ` ${BK[v]} `; if(v[0] === "n" && +v.slice(1) < 0 && /[-+\u2212×÷]\s*$/.test(t.slice(0, a))) h = `(${h})`; if(h[0] === " " && !t.slice(0, a).trim()) h = h.trimStart(); t = t.slice(0, a) + h + t.slice(z); a += h.length; }
    L.txt = t; L.pos = a; L.msg = ""; L.bad = null;
  }
  /* the caret stays where it was when the keypad on the card is used, and the arrow keys still belong to the box */
  function caretW(){ const i = $("wrIn"), L = S.live; if(!i || i.readOnly || !L || L.id !== "wr") return; const p = Math.min(L.pos == null ? i.value.length : L.pos, i.value.length); i.focus({ preventScroll:true }); i.setSelectionRange(p, p); }
  /* ---------------- the calculator ---------------- */
  function whenCalc(f){ const fr = $("calcFrame"), go = () => { try { const w = fr.contentWindow; if(w && w.MMTCalc){ f(w); return true; } } catch(e){} return false; }; if(go()) return; let n = 0; const t = setInterval(() => { if(go() || ++n > 80) clearInterval(t); }, 100); }
  function playOn(K, then){ const ks = K.map(z => z[0]), key = qKey, end = () => { if(then && key === qKey){ const f = then; then = null; f(); } }; setTimeout(end, dockOk() ? 1800 + 460 * ks.length : 60); if(!dockOk()){ const url = CALC_URL + "?play=" + Date.now() + "#keys=" + ks.join(","); let w = null; try { w = window.open(url, "mmtCalculator", "width=430,height=820,resizable=yes"); } catch(e){} if(!w) window.open(url, "_blank"); return; } if(!S.calc) setCalc(true); whenCalc(w => w.MMTCalc.play(ks, { clear:true, deg:false }).then(ok => { if(ok) end(); })); }
  function pressCard0(){
    const L = needLive("prs"), R = S.R, q = S.q, X = R.X, vt = S.votes.sg, sg = SGW[sgK(X)], cal = q.kind === "cal";
    return `<div class="taskL">${cal ? "Now press them on the MMT-100AU." : "Press the right keys on the MMT-100AU."}</div>${kE(R.E)}<div class="ovBtns">${chip("press", 1, L.done ? "▶ Press them again" : L.go ? "Pressing …" : "▶ Press them", L.done ? "" : " go", !!L.go)}</div>${L.done ? vsay(cal ? `It says ${bkVH(X)}. The answer had to be ${sg}, and about ${bkVH(R.r)}, so that makes sense.` : `It says ${bkVH(X)}. That is ${sg}, as it has to be.`, "good") : `<div class="tryL">${cal ? `We are looking for something ${sg}, and about ${bkVH(R.r)}.` : `We are looking for something ${sg}.`}</div>`}`;
  }

  /* ---------------- Explore ---------------- */
  const lvQ = L => ({ T:EX([L.a, L.b], [L.op]), D:EX([L.c], []), pre:null }), lvE = L => EX([L.a, L.b, L.n], ["-", "*"], L.ev ? [[0, 1]] : []), lvK = L => ({ N:S.q.N.map((v, i) => v < 0 && !L.ng[i] ? -v : v), O:S.q.O, B:S.q.B.filter((b, i) => L.br[i]) });
  const segB = (act, L, on) => `<div class="segB">${L.map(([v, t]) => `<button type="button" class="ovChip${v === on ? " on" : ""}" data-act="${act}" data-v="${v}" aria-pressed="${v === on}">${t}</button>`).join("")}</div>`, stN = (v, d) => v + d === 0 ? 2 * d + v : v + d;   // never 0
  const lx = L => { const E = lineOf(lvQ(L)); return [bkV(E), bkV(bkOn(E, []))]; };
  /* everything the calculator can say when brackets or a (−) are left out */
  const outs = () => { const q = S.q, V = [], nb = q.B.length; for(let m = 1; m < 1 << (nb + q.N.length); m++) V.push(bkV(lvK({ br:q.B.map((b, i) => m >> i & 1 ? 0 : 1), ng:q.N.map((v, i) => v < 0 && m >> (nb + i) & 1 ? 0 : 1) }))); return V; }, wrongS = v => v != null && bkNum(v) !== 0 && sgZ(bkNum(v)) !== sgZ(bkNum(S.R.X));
  const CH = {
    row:[L => { const A = S.R.all.filter(v => !L.found.some(x => bkEq(x, v))); if(!A.length) return null; const t = pick(A); return { h:`Make ${bkVH(t)}.`, t, ok:Z => Z.t >= 1 && bkEq(rowV(Z), t) }; }, () => ({ h:"Make the greatest number you can.", ok:L => L.t >= 1 && bkNum(rowV(L)) === Math.max(...S.R.all.map(bkNum)) }), () => ({ h:"Make the least number you can.", ok:L => L.t >= 1 && bkNum(rowV(L)) === Math.min(...S.R.all.map(bkNum)) }), () => S.R.all.length > 2 ? { h:`Find all ${wN(S.R.all.length)} numbers.`, ok:L => L.found.length >= S.R.all.length } : null, () => bkPlaces(S.q.N.length, S.R.mx).some(B => B.length && B.every((b, i) => !bkNeed(bkOn(S.R.E0, B), i))) ? { h:"Put in brackets that aren’t needed.", ok:L => L.t >= 1 && L.B.length > 0 && bkSame(bkOn(S.R.E0, L.B), S.R.E0) } : null],
    bar:[() => { const v = pick([-6, -5, -4, 4, 5, 6]); return { h:`Make the fraction equal to ${IN(v)}.`, ok:L => bkEq(lx(L)[0], v) }; }, () => ({ h:"Make a positive answer with a negative top.", ok:L => bkNum(bkV(lvQ(L).T)) < 0 && bkNum(lx(L)[0]) > 0 }), () => ({ h:"Take the brackets off, and still get the same answer. There is more than one way.", ok:L => !L.br && bkEq(...lx(L)) }), () => ({ h:"Take the brackets off, and make the answer greater.", ok:L => !L.br && bkNum(lx(L)[1]) > bkNum(lx(L)[0]) }), () => ({ h:"Make a negative answer with a negative bottom.", ok:L => L.c < 0 && bkNum(lx(L)[0]) < 0 })],
    sty:[() => ({ h:"End at 0, with no brackets.", ok:L => !L.ev && bkV(lvE(L)) === 0 }), () => ({ h:"Choose numbers so that the brackets make no difference.", ok:L => bkV(EX([L.a, L.b, L.n], ["-", "*"])) === bkV(EX([L.a, L.b, L.n], ["-", "*"], [[0, 1]])) }), () => { const v = -pick([6, 8, 10, 12, 15]); return { h:`Make ${IN(v)}, with brackets.`, ok:L => L.ev && bkV(lvE(L)) === v }; }, () => { const v = -pick([5, 7, 10, 13]); return { h:`Make ${IN(v)}, with no brackets.`, ok:L => !L.ev && bkV(lvE(L)) === v }; }, () => ({ h:"Make a positive answer, with brackets.", ok:L => L.ev && bkV(lvE(L)) > 0 })],
    cal:[() => { const V = outs().filter(v => isI(v) && !bkEq(v, S.R.X)); if(!V.length) return null; const t = pick(V); return { h:`Take something out, so that the calculator says ${IN(t)}.`, ok:Z => bkEq(bkV(lvK(Z)), t) }; }, () => outs().some(wrongS) ? { h:"Take something out, so that the sign is wrong.", ok:Z => wrongS(bkV(lvK(Z))) } : null, () => outs().some(v => v != null && !isI(v)) ? { h:"Take something out, so that the calculator doesn’t give an integer.", ok:Z => { const v = bkV(lvK(Z)); return v != null && !isI(v); } } : null]
  };
  const rowV = L => bkV(bkOn(S.R.E0, L.B)), okCh = (c, L) => !!(c && c.ok(L));
  function newChal(L){ const C = CH[kin()]; for(let i = 0; i < 80; i++){ const c = pick(C)(L); if(c && !okCh(c, L) && !(L.ch && L.ch.h === c.h)) return c; } return null; }
  const liveCard = () => bkTuck(liveCard0());
  function liveCard0(){
    const L = needLive("live"), k = kin(), c = L.ch, done = okCh(c, L), R = S.R, q = S.q;
    if(k === "row"){ const E = bkOn(R.E0, L.B), dn = L.t >= 1; return `${nbRow(L)}${L.msg ? vsay(L.msg, "ask") : dn ? vsay(`It makes <b>${bkVH(bkV(E))}</b>.`, "good") : `<div class="tryL">${L.sel == null ? "Choose the first number in the brackets." : "Now the last number in the brackets."}</div>`}${offRow(L)}<div class="ovBtns">${chip("play", 1, "▶ Work it out", dn ? "" : " go", dn || L.t > 0)}</div><div class="tryL">${L.found.length} of ${R.all.length} different numbers found.</div>${chalB(L, c && c.h, done)}`; }
    if(k === "bar"){ const Q = lvQ(L), [x, y] = lx(L), w = isI(y) || y == null ? bkVH(y) : bkVH(y); return `${stepr("sa", "First", IN(L.a), L.a <= -40, L.a >= 40)}${segB("op", [["+", "+"], ["-", MINUS], ["*", "×"]], L.op)}${stepr("sb", "Second", IN(L.b), L.b <= -40, L.b >= 40)}${stepr("sc", "Under the bar", IN(L.c), L.c <= -12, L.c >= 12)}<div class="ovBtns">${tog("br", L.br, "Brackets on the one line")}</div>${vsay(L.br ? `The fraction is ${bkVH(x)}, and so is the row.` : bkEq(x, y) ? `They are still the same: ${bkVH(x)}.` : `Now only ${IN(L.b)} is divided. The row is ${w}, and the fraction is ${bkVH(x)}.`, L.br ? "ask" : bkEq(x, y) ? "good" : "bad")}${chalB(L, c && c.h, done)}`; }
    if(k === "sty"){ const F = FIT[L.c]({ w:L.w, a:L.a, b:L.b, n:L.n }), g = L.c === "game"; return `<div class="stm">${L.ev ? F.e : F.o}</div>${segB("ev", [["0", "Once"], ["1", g ? "Every round" : "Every day"]], String(L.ev))}${stepr("sa", g ? "Wins" : L.ev ? "Earns" : "Has", IN(L.a), L.a <= 1, L.a >= 12).replace("Wins", L.ev ? "Wins" : "Has")}${stepr("sb", g ? "Loses" : "Spends", IN(L.b), L.b <= 1, L.b >= 12)}${stepr("sn", g ? "Rounds" : "Days", IN(L.n), L.n <= 1, L.n >= 5)}<div class="ovBtns">${chip("play", 1, "▶ Play it", " go")}</div>${chalB(L, c && c.h, done)}`; }
    const E = lvK(L), y = bkV(E), nm = q.B.length > 1 ? ["Brackets round the top", "Brackets round the bottom"] : R.bar ? ["Brackets round the top"] : [`Brackets round ${PH(R.E0, q.B[0][0], q.B[0][1])}`];
    return `<div class="taskL">What if something is left out?</div>${kE(E)}<div class="ovBtns">${q.B.map((b, i) => tog("tb" + i, L.br[i], nm[i])).join("")}${q.N.map((v, i) => v < 0 ? tog("tn" + i, L.ng[i], `(${MINUS}) in front of ${absI(v)}`) : "").join("")}</div>${L.seen ? vsay(bkEq(y, R.X) ? `It says ${bkVH(y)}. That is right.` : `It says ${bkVH(y)}. The right answer is ${bkVH(R.X)}.`, bkEq(y, R.X) ? "good" : "bad") : ""}<div class="ovBtns">${chip("see", 1, "What will it say?", " go", !!L.seen)}${chip("press", 1, "▶ On the calculator")}</div>${chalB(L, c && c.h, done)}`;
  }

  /* ---------------- hands on the board: from one number to another ---------------- */
  const nearN = (p, all) => { const Y = G.BR; if(!Y) return null; if(!all && (p[1] < Y.y - Y.fs * 1.35 || p[1] > Y.y + Y.fs * .75)) return null; const h = Y.xn.map((x, i) => ({ i, d:absI(x - p[0]) })).sort((a, b) => a.d - b.d)[0]; return all || h.d < Math.max(Y.fs * 1.2, 26) ? h.i : null; };
  const placing = () => curId() === "mk" || curId() === "live" && kin() === "row";
  function handDown(p){ if(!liveOn() || S.go || !placing()) return false; const i = nearN(p); if(i == null) return false; S.drag = { i, j:null, x:p[0] }; return true; }
  function handMove(p){ const D = S.drag; if(!D || !G.BR) return; if(D.j == null && absI(p[0] - D.x) < 9) return; const j = nearN(p, true); D.j = j === D.i ? null : j; if(D.j == null && absI(p[0] - D.x) >= 9) D.mv = 1; }
  function handUp(){ const D = S.drag; if(!D) return; const L = needLive(); if(D.j != null) addPair(L, D.i, D.j); else if(!D.mv) tapN(L, D.i); }
  function tapN(L, i){ L.msg = ""; if(L.sel == null) L.sel = i; else if(L.sel === i) L.sel = null; else addPair(L, L.sel, i); }
  function handOver(p){ return liveOn() && placing() && nearN(p) != null ? "pointer" : ""; }
  function onAct(act, v){
    if(!liveOn() || S.go) return; const id = curId(), L = needLive(), d = +v, k = kin(), n = S.q.N ? S.q.N.length : 0; if(L.id === "wr" && L.keep != null){ L.txt = L.keep; L.keep = null; }
    if(act === "nb") tapN(L, d); else if(act === "rm"){ L.B.splice(d, 1); L.t = 0; L.sel = null; L.msg = ""; }
    else if(act === "show"){ if(id === "mk"){ L.B = cp(S.q.sol); L.t = 0; L.sel = null; L.msg = ""; onAct("play"); return; } L.ok = S.R.E; L.txt = bkT(S.R.E); L.bad = null; L.msg = ""; S.votes.wr = "ok"; L.t = 0; goLive({ t:1 }, 2000, () => draw()); }
    else if(act === "chk") checkW(); else if(act === "wk") typeW(v);
    else if(act === "press"){ if(id === "prs"){ L.done = false; L.go = 1; playOn(keysOf(S.R.E), () => { L.done = true; L.go = 0; S.votes.prs = "ok"; workFit = ""; draw(); }); } else { L.seen = 0; const s = JSON.stringify([L.br, L.ng]); playOn(keysOf(lvK(L)), () => { if(JSON.stringify([L.br, L.ng]) === s) L.seen = 1; draw(); }); } }
    else if(act === "see") L.seen = 1; else if(/^t[bn]\d$/.test(act)){ const A = act[1] === "b" ? L.br : L.ng, i = +act[2]; A[i] = A[i] ? 0 : 1; L.seen = 0; }
    else if(act === "op") L.op = v; else if(act === "br") L.br = L.br ? 0 : 1; else if(act === "ev") L.ev = d;
    else if(act === "sa") L.a = k === "bar" ? clamp(stN(L.a, d), -40, 40) : clamp(L.a + d, 1, 12); else if(act === "sb") L.b = k === "bar" ? clamp(stN(L.b, d), -40, 40) : clamp(L.b + d, 1, 12); else if(act === "sc") L.c = clamp(stN(L.c, d), -12, 12); else if(act === "sn") L.n = clamp(L.n + d, 1, 5);
    else if(act === "play"){
      if(k === "sty"){ L.t = 0; goLive({ t:1 }, 700 + 420 * L.n, () => { L.t = 1; draw(); }); return; }
      L.sel = null; L.msg = ""; L.t = 0; goLive({ t:1 }, 500 + 650 * (n - 1), () => { L.t = 1; const x = rowV(L); if(x != null && !L.found.some(y => bkEq(y, x))) L.found.push(x); if(id === "mk"){ L.tr++; if(bkEq(x, S.q.t)){ L.ok = cp(L.B); S.votes.mk = "ok"; workFit = ""; } } draw(); }); return;
    }
    else if(act === "chal") L.ch = newChal(L);
    workFit = ""; draw(); if(act === "wk" || act === "chk") caretW();
  }
  function dynText(){ return null; }
  return {
      reset(){ lastSvg = ""; REST.clear(); HOLD.clear(); },
      get $(){ return $; },
      get BAD(){ return BAD; },
      get BK(){ return BK; },
      get BKP(){ return BKP; },
      get BKR(){ return BKR; },
      get BOX(){ return BOX; },
      get CC(){ return CC; },
      get CH(){ return CH; },
      get CODE(){ return CODE; },
      get COL(){ return COL; },
      get CTX(){ return CTX; },
      get DEFQ(){ return DEFQ; },
      get DN(){ return DN; },
      get DOT(){ return DOT; },
      get E2k(){ return E2k; },
      get EQ(){ return EQ; },
      get EVR(){ return EVR; },
      get EX(){ return EX; },
      get F1(){ return F1; },
      get FIRST(){ return FIRST; },
      get FIT(){ return FIT; },
      get FN(){ return FN; },
      get FONTS(){ return FONTS; },
      get FORMS(){ return FORMS; },
      get FR(){ return FR; },
      get G(){ return G; },
      get GOOD(){ return GOOD; },
      get GR(){ return GR; },
      get H(){ return H; },
      get HC(){ return HC; },
      get HIDE(){ return HIDE; },
      get HOLD(){ return HOLD; },
      get IDX(){ return IDX; },
      get IN(){ return IN; },
      get LASTR(){ return LASTR; },
      get LINE(){ return LINE; },
      get LM(){ return LM; },
      get LMIX(){ return LMIX; },
      get LTGT(){ return LTGT; },
      get LV(){ return LV; },
      get MC(){ return MC; },
      get MINUS(){ return MINUS; },
      get MN(){ return MN; },
      get NAMES(){ return NAMES; },
      get NB(){ return NB; },
      get NN(){ return NN; },
      get NUM(){ return NUM; },
      get NW(){ return NW; },
      get N_(){ return N_; },
      get O(){ return O; },
      get OLD(){ return OLD; },
      get ONC(){ return ONC; },
      get ORD(){ return ORD; },
      get OVS(){ return OVS; },
      get PCN(){ return PCN; },
      get PH(){ return PH; },
      get PLM(){ return PLM; },
      get PN(){ return PN; },
      get PT(){ return PT; },
      get PU(){ return PU; },
      get RAD(){ return RAD; },
      get REST(){ return REST; },
      get REVEAL(){ return REVEAL; },
      get RN(){ return RN; },
      get RV(){ return RV; },
      get S(){ return S; },
      get SC(){ return SC; },
      get SENT(){ return SENT; },
      get SET0(){ return SET0; },
      get SGW(){ return SGW; },
      get SQ(){ return SQ; },
      get ST(){ return ST; },
      get STEPS(){ return STEPS; },
      get STEPS_I(){ return STEPS_I; },
      get STOP(){ return STOP; },
      get STORE(){ return STORE; },
      get TABS(){ return TABS; },
      get TAG(){ return TAG; },
      get TARG(){ return TARG; },
      get TENS(){ return TENS; },
      get TW(){ return TW; },
      get VF(){ return VF; },
      get WL(){ return WL; },
      get Yes(){ return Yes; },
      get about(){ return about; },
      get absI(){ return absI; },
      get absR(){ return absR; },
      get addPair(){ return addPair; },
      get an(){ return an; },
      get apartI(){ return apartI; },
      get archI(){ return archI; },
      get archP(){ return archP; },
      get archRoom(){ return archRoom; },
      get armI(){ return armI; },
      get arrZ(){ return arrZ; },
      get asDec(){ return asDec; },
      get askD(){ return askD; },
      get atLev(){ return atLev; },
      get atRest(){ return atRest; },
      get atS(){ return atS; },
      get barH(){ return barH; },
      get barP(){ return barP; },
      get barQ(){ return barQ; },
      get barS(){ return barS; },
      get barWrong(){ return barWrong; },
      get bkDo(){ return bkDo; },
      get bkEq(){ return bkEq; },
      get bkF(){ return bkF; },
      get bkFold(){ return bkFold; },
      get bkGap(){ return bkGap; },
      get bkH(){ return bkH; },
      get bkId(){ return bkId; },
      get bkInv(){ return bkInv; },
      get bkJoins(){ return bkJoins; },
      get bkLay(){ return bkLay; },
      get bkMix(){ return bkMix; },
      get bkMod(){ return bkMod; },
      get bkMul(){ return bkMul; },
      get bkN(){ return bkN; },
      get bkNeed(){ return bkNeed; },
      get bkNum(){ return bkNum; },
      get bkOff(){ return bkOff; },
      get bkOn(){ return bkOn; },
      get bkPlaces(){ return bkPlaces; },
      get bkQ(){ return bkQ; },
      get bkRead(){ return bkRead; },
      get bkRowS(){ return bkRowS; },
      get bkRows(){ return bkRows; },
      get bkSame(){ return bkSame; },
      get bkT(){ return bkT; },
      get bkTidy(){ return bkTidy; },
      get bkTok(){ return bkTok; },
      get bkTree(){ return bkTree; },
      get bkTuck(){ return bkTuck; },
      get bkV(){ return bkV; },
      get bkVH(){ return bkVH; },
      get bkVT(){ return bkVT; },
      get bkW(){ return bkW; },
      get bkX(){ return bkX; },
      get blend(){ return blend; },
      get boxAt(){ return boxAt; },
      get boxOf(){ return boxOf; },
      get boxS(){ return boxS; },
      get brkRowTop(){ return brkRowTop; },
      get brkS(){ return brkS; },
      get buildSteps(){ return buildSteps; },
      get calB(){ return calB; },
      get calQ(){ return calQ; },
      get calledBack(){ return calledBack; },
      get cand(){ return cand; },
      get cap(){ return cap; },
      get capS(){ return capS; },
      get capsOf(){ return capsOf; },
      get capsS(){ return capsS; },
      get cardFig(){ return cardFig; },
      get cardParts(){ return cardParts; },
      get cardWrap(){ return cardWrap; },
      get caretW(){ return caretW; },
      get chainH(){ return chainH; },
      get chalB(){ return chalB; },
      get checkW(){ return checkW; },
      get chip(){ return chip; },
      get chips(){ return chips; },
      get chipsOf(){ return chipsOf; },
      get clamp(){ return clamp; },
      get cmpQ(){ return cmpQ; },
      get cmpT(){ return cmpT; },
      get colS(){ return colS; },
      get cp(){ return cp; },
      get curId(){ return curId; },
      get curveS(){ return curveS; },
      get dSeg(){ return dSeg; },
      get dashA(){ return dashA; },
      get decE(){ return decE; },
      get decOf(){ return decOf; },
      get decS(){ return decS; },
      get decT(){ return decT; },
      get declutter(){ return declutter; },
      get deg(){ return deg; },
      get derive(){ return derive; },
      get dist(){ return dist; },
      get dol(){ return dol; },
      get doneS(){ return doneS; },
      get dotH(){ return dotH; },
      get dotS(){ return dotS; },
      get dots(){ return dots; },
      get draw(){ return draw; },
      get dtS(){ return dtS; },
      get duoS(){ return duoS; },
      get dynText(){ return dynText; },
      get ease(){ return ease; },
      get easeOf(){ return easeOf; },
      get eqP(){ return eqP; },
      get eqQ(){ return eqQ; },
      get eqW(){ return eqW; },
      get esc(){ return esc; },
      get evalW(){ return evalW; },
      get exact(){ return exact; },
      get extraP(){ return extraP; },
      get f1(){ return f1; },
      get fH(){ return fH; },
      get facs(){ return facs; },
      get farZ(){ return farZ; },
      get filS(){ return filS; },
      get firstLive(){ return firstLive; },
      get firstW(){ return firstW; },
      get fitQ(){ return fitQ; },
      get fracS(){ return fracS; },
      get fracW(){ return fracW; },
      get frame(){ return frame; },
      get gBtn(){ return gBtn; },
      get gcd(){ return gcd; },
      get gl(){ return gl; },
      get grows(){ return grows; },
      get handDown(){ return handDown; },
      get handMove(){ return handMove; },
      get handOver(){ return handOver; },
      get handS(){ return handS; },
      get handUp(){ return handUp; },
      get haveZ(){ return haveZ; },
      get hdlS(){ return hdlS; },
      get hex3(){ return hex3; },
      get hitB(){ return hitB; },
      get holdA(){ return holdA; },
      get hopsI(){ return hopsI; },
      get idAt(){ return idAt; },
      get inp(){ return inp; },
      get isHex(){ return isHex; },
      get isI(){ return isI; },
      get isInt(){ return isInt; },
      get isMD(){ return isMD; },
      get isS(){ return isS; },
      get joinS(){ return joinS; },
      get kE(){ return kE; },
      get kcls(){ return kcls; },
      get keyWrong(){ return keyWrong; },
      get keysH(){ return keysH; },
      get keysOf(){ return keysOf; },
      get kin(){ return kin; },
      get kindOf(){ return kindOf; },
      get lBar(){ return lBar; },
      get lCal(){ return lCal; },
      get lPlace(){ return lPlace; },
      get lRow(){ return lRow; },
      get lSty(){ return lSty; },
      get landS(){ return landS; },
      get lastK(){ return lastK; },
      get lastL(){ return lastL; },
      get lastN(){ return lastN; },
      get lastStep(){ return lastStep; },
      get lastSvg(){ return lastSvg; },
      get layoutBoard(){ return layoutBoard; },
      get lcm(){ return lcm; },
      get leftM(){ return leftM; },
      get lerp(){ return lerp; },
      get lerp2(){ return lerp2; },
      get linS(){ return linS; },
      get lineB(){ return lineB; },
      get lineI(){ return lineI; },
      get lineOf(){ return lineOf; },
      get listAnd(){ return listAnd; },
      get listO(){ return listO; },
      get liveAt(){ return liveAt; },
      get liveCard(){ return liveCard; },
      get liveCard0(){ return liveCard0; },
      get liveD(){ return liveD; },
      get liveOn(){ return liveOn; },
      get liveS(){ return liveS; },
      get lnS(){ return lnS; },
      get ltgt(){ return ltgt; },
      get lvE(){ return lvE; },
      get lvK(){ return lvK; },
      get lvQ(){ return lvQ; },
      get lvlE(){ return lvlE; },
      get lw(){ return lw; },
      get lx(){ return lx; },
      get madeE(){ return madeE; },
      get makeQ(){ return makeQ; },
      get markI(){ return markI; },
      get met(){ return met; },
      get mixAdd(){ return mixAdd; },
      get mixC(){ return mixC; },
      get mixV(){ return mixV; },
      get mixW(){ return mixW; },
      get mk1(){ return mk1; },
      get mk2(){ return mk2; },
      get mk3(){ return mk3; },
      get mk4(){ return mk4; },
      get mkS(){ return mkS; },
      get money(){ return money; },
      get mxH(){ return mxH; },
      get nbRow(){ return nbRow; },
      get near(){ return near; },
      get nearN(){ return nearN; },
      get needLive(){ return needLive; },
      get neg(){ return neg; },
      get negs(){ return negs; },
      get newChal(){ return newChal; },
      get nlF(){ return nlF; },
      get nlI(){ return nlI; },
      get nlS(){ return nlS; },
      get nmH(){ return nmH; },
      get nmS(){ return nmS; },
      get nmT(){ return nmT; },
      get nmW(){ return nmW; },
      get noDot(){ return noDot; },
      get noOrph(){ return noOrph; },
      get notW(){ return notW; },
      get numB(){ return numB; },
      get numV(){ return numV; },
      get nz(){ return nz; },
      get offRow(){ return offRow; },
      get okCh(){ return okCh; },
      get okQ(){ return okQ; },
      get onAct(){ return onAct; },
      get onLine(){ return onLine; },
      get onStepDone(){ return onStepDone; },
      get onVote(){ return onVote; },
      get oneText(){ return oneText; },
      get opZ(){ return opZ; },
      get oppV(){ return oppV; },
      get optsL(){ return optsL; },
      get outcomeOf(){ return outcomeOf; },
      get outs(){ return outs; },
      get ovFor(){ return ovFor; },
      get pAvg(){ return pAvg; },
      get pBar(){ return pBar; },
      get pCal(){ return pCal; },
      get pN(){ return pN; },
      get pRow(){ return pRow; },
      get pSty(){ return pSty; },
      get pairW(){ return pairW; },
      get partE(){ return partE; },
      get partN(){ return partN; },
      get partT(){ return partT; },
      get partW(){ return partW; },
      get pctT(){ return pctT; },
      get pg(){ return pg; },
      get pgS(){ return pgS; },
      get pick(){ return pick; },
      get pinAt(){ return pinAt; },
      get pinF(){ return pinF; },
      get pinI(){ return pinI; },
      get pinW(){ return pinW; },
      get plS(){ return plS; },
      get plU(){ return plU; },
      get placeCard(){ return placeCard; },
      get placeCard0(){ return placeCard0; },
      get placing(){ return placing; },
      get plain(){ return plain; },
      get playOn(){ return playOn; },
      get plotAt(){ return plotAt; },
      get pm(){ return pm; },
      get pressCard(){ return pressCard; },
      get pressCard0(){ return pressCard0; },
      get prevE(){ return prevE; },
      get ptsW(){ return ptsW; },
      get qSig(){ return qSig; },
      get r6(){ return r6; },
      get rat(){ return rat; },
      get ratH(){ return ratH; },
      get ratT(){ return ratT; },
      get rawS(){ return rawS; },
      get readNum(){ return readNum; },
      get reduceMotion(){ return reduceMotion; },
      get renderBoard(){ return renderBoard; },
      get renderOverlay(){ return renderOverlay; },
      get renderSprite(){ return renderSprite; },
      get resFor(){ return resFor; },
      get revQ(){ return revQ; },
      get rightA(){ return rightA; },
      get ringsI(){ return ringsI; },
      get rnd(){ return rnd; },
      get rngB(){ return rngB; },
      get rodS(){ return rodS; },
      get roomK(){ return roomK; },
      get roomZ(){ return roomZ; },
      get rowAt(){ return rowAt; },
      get rowT(){ return rowT; },
      get rowV(){ return rowV; },
      get rowsW(){ return rowsW; },
      get runStep(){ return runStep; },
      get rv(){ return rv; },
      get same2(){ return same2; },
      get save(){ return save; },
      get sayBar(){ return sayBar; },
      get sayIt(){ return sayIt; },
      get sceneAt(){ return sceneAt; },
      get sceneRaw(){ return sceneRaw; },
      get seg(){ return seg; },
      get segB(){ return segB; },
      get setChips(){ return setChips; },
      get setTab(){ return setTab; },
      get sgK(){ return sgK; },
      get sgZ(){ return sgZ; },
      get shortZ(){ return shortZ; },
      get shufBy(){ return shufBy; },
      get shuffle(){ return shuffle; },
      get sideI(){ return sideI; },
      get signed(){ return signed; },
      get slipsV(){ return slipsV; },
      get slpE(){ return slpE; },
      get slpN(){ return slpN; },
      get slpQ(){ return slpQ; },
      get slpV(){ return slpV; },
      get spanI(){ return spanI; },
      get spanZ(){ return spanZ; },
      get splitT(){ return splitT; },
      get stN(){ return stN; },
      get stepI(){ return stepI; },
      get stepr(){ return stepr; },
      get stepsBar(){ return stepsBar; },
      get stepsCal(){ return stepsCal; },
      get stepsFit(){ return stepsFit; },
      get stepsFor(){ return stepsFor; },
      get stepsRev(){ return stepsRev; },
      get stepsRow(){ return stepsRow; },
      get stepsSlp(){ return stepsSlp; },
      get stepsSty(){ return stepsSty; },
      get stepsTar(){ return stepsTar; },
      get stepsTwo(){ return stepsTwo; },
      get stopLive(){ return stopLive; },
      get styAlts(){ return styAlts; },
      get styE(){ return styE; },
      get styQ(){ return styQ; },
      get styQ_(){ return styQ_; },
      get sumS(){ return sumS; },
      get symR(){ return symR; },
      get tabX(){ return tabX; },
      get tapN(){ return tapN; },
      get tarQ(){ return tarQ; },
      get tickI(){ return tickI; },
      get tile(){ return tile; },
      get tiles(){ return tiles; },
      get tilesI(){ return tilesI; },
      get tipOf(){ return tipOf; },
      get tmsW(){ return tmsW; },
      get tog(){ return tog; },
      get told(){ return told; },
      get topHs(){ return topHs; },
      get topRes(){ return topRes; },
      get topSig(){ return topSig; },
      get tsp(){ return tsp; },
      get turnZ(){ return turnZ; },
      get two(){ return two; },
      get twoQ(){ return twoQ; },
      get txS(){ return txS; },
      get txW(){ return txW; },
      get typeW(){ return typeW; },
      get uni(){ return uni; },
      get unit2(){ return unit2; },
      get valQ(){ return valQ; },
      get vals(){ return vals; },
      get verdict(){ return verdict; },
      get voteQ(){ return voteQ; },
      get vs(){ return vs; },
      get vsay(){ return vsay; },
      get wN(){ return wN; },
      get wake(){ return wake; },
      get wayW(){ return wayW; },
      get whenCalc(){ return whenCalc; },
      get wholeS(){ return wholeS; },
      get wideW(){ return wideW; },
      get winZ(){ return winZ; },
      get wrS(){ return wrS; },
      get writeCard(){ return writeCard; },
      get writeCard0(){ return writeCard0; },
      get wrongS(){ return wrongS; },
      get wroteE(){ return wroteE; },
      get zoomR(){ return zoomR; }
  };
})(HOOK);
/* @WS@ */
const r10 = x => Math.round(x * 1e9) / 1e9;
const rd = (x, dp) => { const f = Math.pow(10, dp); return Math.round(x * f + (x >= 0 ? 1e-9 : -1e-9)) / f; };
const MINUS = "−";
const HF = ENG.hf, WM = ENG.wm, WP = ENG.wp, WD = ENG.wd;
/* the kit's small helpers: numbers, fractions, points */
const { vs, money, r6, NB:NB0, LV, isInt, listAnd, rat, ratH, ratT, absR, FR, RAD, SQ, PT, PN, neg, decS } = ENG.bits;
/* a sum, an equation or a measurement doesn't break across lines */
const NB = t => bkTuck(NB0(String(t))).replace(/ (−|\+) (?=\d|<)/g, "\u00a0$1\u00a0").replace(/((?:<i class="lv">[xy]<\/i>|\b[xy])-axis)(?![^<]*<\/span><!--ax-->)/g, `<span class="nb">$1</span>`);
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
  } catch(e){ if(window.__ITQ_DEBUG__) console.error(e); out = ""; }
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
const UNIT_RE = /\s*(?:km\/h|m\/s|m each (?:second|minute)|km an hour|metres? (?:per|each) (?:second|minute)|°\s*[CF]?|degrees?|floors?|points?|%|cm|mm|km|kL|mL|kJ|MB|kg|m|L|g|s|h|c|V|volts?|metres?|centimetres?|kilometres?|litres?|grams?|units?|squares?|blocks?|seconds?|minutes?|mins?|hours?|hrs?|days?|weeks?|nights?|pages?|times|cents?|dollars?)\.?$/i;
function readNum(raw){
  let s = String(raw == null ? "" : raw).replace(CLEAN_MINUS, "-").trim().replace(/^\(\s*([^()]*?)\s*\)$/, "$1").replace(/^floor\s+/i, "").replace(/^(?:≈|=|about|[a-z]\s*=)\s*/i, "").replace(/^(-?)\s*\$\s*/, "$1");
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
const PARSE_MSG = { empty:"Type your answer first.", num:"Type a number, like 12 or −3.", zero:"You can’t divide by 0.", vals:"Fill in every box first.", cf:"Choose for every one, then check.", eqn:"Type an equation." };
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
  return { cat:o.cat, eng:o.mq ? o.eng : null, mq:o.mq || null, stop:o.stop || o.start, start:o.start || null, land:o.land || null, help:o.help || null, pic2:o.pic2 || null, keys:o.keys || null, sig:o.sig || "", only:o.only || null, only2:o.only2 || null, scn:o.scn || null, scn2:o.scn2 || null, stepT:o.stepT || null, tips:o.tips || null, extra:o.extra || null, set:o.set || null, q:NB(o.q), pic:o.pic || "", steps:[step],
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
const SORTQ = (o, rows, labs) => itemOf(Object.assign({ sig:rows.map(z => z[0]).join() }, o), stepOf(o.cat, "cf", { rows:(o.keep ? rows : shuffle(rows)).map(([h, a]) => ({ h, a })), labs, picks:{}, nudge:o.nudge || "", why:o.why }));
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
const noYes = h => String(h || "").replace(/^(Yes|Right)[:.]\s*(.)/, (m, a, c) => upX(c)).replace(/^<b>(Yes|Right)[:.]<\/b>\s*/, "");
function fromAsk(o, s){ const a = s.ask, ok = a.opts.find(x => String(x[0]) === String(a.ok)), rest = a.opts.filter(x => x !== ok); return MC(Object.assign({ q:a.q, opts:[ok].concat(rest).map(x => cap(x[1])), whys:[null].concat(rest.map(x => a.why ? a.why[x[0]] : null)), why:() => noYes(a.why && a.why[a.ok]) }, o)); }
/* =====================================================================
   WHAT THE FIVE PAPERS SHARE: rows of integers worked out exactly
   (ENG.bk: tools/relate/brk.js), the pictures on a card (a number line,
   an upright line, tiles, tables), and the words.
   ===================================================================== */
const { BK, bkDo, bkNum, bkEq, bkTree, bkJoins, bkV, bkRows, bkSame, bkNeed, bkOn, bkX, bkPlaces, bkVT, bkVH, bkTok, bkT, bkH, bkTuck, bkRead } = ENG.bk;
const FX = HF || WM || WP || WD;
const COLI = { pos:"#1d4ed8", posF:"#dbeafe", neg:"#c2410c", negF:"#ffedd5", t:"#0f766e", tF:"#ccfbf1", p:"#6d28d9", pF:"#ede9fe", ok:"#15803d", okF:"#dcfce7", bad:"#dc2626", badF:"#fee2e2", q:"#db2777", qF:"#fdf2f8", ink:"#0f172a", line:"#334155", soft:"#94a3b8", mut:"#475569" };
const upX = c => c.toUpperCase();
const f1n = v => v.toFixed(1), LVE = { sweet:"sweet", mild:"mild", medium:"med", spicy:"spicy" }, lowL = l => l === "sweet" || l === "mild", upTo = n => [...Array(n).keys()], half = p => Math.random() < (p == null ? .5 : p);
const absI = Math.abs, sgI = v => v < 0 ? -1 : v > 0 ? 1 : 0, opI = v => v ? -v : 0, sgW = v => v < 0 ? "negative" : v > 0 ? "positive" : "zero", nz = (a, b) => { let v; do v = rnd(a, b); while(!v); return v; };
/* keep trying until it fits; null when nothing does */
const until = (f, ok, n) => { for(let i = 0; i < (n || 3000); i++){ const z = f(); if(z && (!ok || ok(z))) return z; } return null; };
/* n different whole numbers from a to b, by size when sz */
const some = (n, a, b, ok) => until(() => { const L = []; for(let i = 0; i < 90 && L.length < n; i++){ const v = rnd(a, b); if(!L.includes(v)) L.push(v); } return L.length === n ? L : null; }, ok);

/* ---------- writing it ---------- */
const IN = v => `<span class="nw">${vs(v)}</span>`, nB = v => v < 0 ? `(${vs(v)})` : vs(v), sayN = v => v < 0 ? `negative ${vs(-v)}` : vs(v);
const EX = (N, O, B) => ({ N, O:Array.isArray(O) ? O : [O], B:B || [] }), RH = (E, r) => bkH(E, r), sH = (a, op, b, r) => `<span class="nw">${bkH(EX([a, b], op), r)}</span>`;
/* the whole working on one line: = 5 × (−3) = −15 */
const workH = (E, z) => { const L = bkRows(E); return (z === 0 ? L : L.slice(1)).map((x, i) => i || z !== 0 ? bkH(x, undefined, { eq:true }) : bkH(x)).join(" "); };
const plainM = h => plainT(String(h).replace(/<span class="fd">/g, "/").replace(/<!--e-->/g, "")).replace(/\u2063/g, "").replace(/\s/g, "");
/* a fraction with a row on the top and a row on the bottom; pre = [c, op] in front of it */
const frcH = (T, D, pre) => { const f = `<span class="fr"><span class="fn">\u2063${bkH(T)}</span><span class="fd">${bkH(D)}\u2063</span></span>`; return `<span class="nw eqn">${pre ? `${vs(pre[0])} ${BK[pre[1]]} ` : ""}${f}</span>`; };
/* the same fraction on one line, with the brackets that the bar stands for */
const lineE = (T, D, pre) => { const p = pre ? 1 : 0, t = T.N.length, d = D.N.length, B = []; if(t > 1) B.push([p, p + t - 1]); if(d > 1) B.push([p + t, p + t + d - 1]); return EX([...(p ? [pre[0]] : []), ...T.N, ...D.N], [...(p ? [pre[1]] : []), ...T.O, "/", ...D.O], B); };
const BOXI = `<span class="bxI">?</span>`;
const listOr = L => L.length < 2 ? L.join("") : L.slice(0, -1).join(", ") + " or " + L[L.length - 1], isA = n => n === 1 ? "is" : "are", pl_ = (n, a, b) => `<span class="nb">${vs(n)} ${n === 1 || n === -1 ? a : b || a + "s"}</span>`;
const degI = n => pl_(n, "degree"), tmpI = v => `<span class="nb">${vs(v)}°C</span>`, dolI = n => `<span class="nb">$${vs(n)}</span>`, balI = v => `<span class="nb">${v < 0 ? MINUS : ""}$${vs(absI(v))}</span>`, mI = n => `<span class="nb">${vs(n)}\u00a0m</span>`, flI = v => `<span class="nb">floor ${vs(v)}</span>`;
const LT_ = (a, b) => a < b ? "&lt;" : a > b ? "&gt;" : "=";
/* a minus sign stays with its number */
const nbI = t => String(t).replace(/−\$?\d+(?:°C)?(?![^<]*<\/span>)/g, m => `<span class="nb">${m}</span>`);

/* ---------- fields and choices ---------- */
/* an integer; slips as [[value, message], …]. The keyboard with letters is asked for every time, so it never says that the answer is negative */
const Fi = (ans, L, o) => F(ans, Object.assign({ al:"Your answer", neg:true, slips:slipL(ans, (L || []).filter(z => z && z[0] != null && isFinite(z[0]))) }, o || {}));
const rowPick = (lab, list, keep) => { const seen = new Set(), L = []; list.filter(Boolean).forEach(z => { const k = plainM(z[0]); if(!seen.has(k)){ seen.add(k); L.push(["abcdef"[L.length], z[0], z[1]]); } }); return { lab, opts:(keep ? keep.map(i => L[i]).filter(Boolean) : shuffle(L)).map(z => [z[0], z[1]]), ans:"a", whys:Object.fromEntries(L.map(z => [z[0], z[2] || null])) }; };
/* choices that keep their order: L = [[words, why not]…], ok which one is right */
const rowOrd = (lab, L, ok) => ({ lab, opts:L.map((z, i) => ["abcdef"[i], z[0]]), ans:"abcdef"[ok], whys:Object.fromEntries(L.map((z, i) => ["abcdef"[i], z[1] || null])) });
const rowYN = (lab, ok, why, Y, N) => ({ lab, opts:[["y", Y || "Yes"], ["n", N || "No"]], ans:ok ? "y" : "n", whys:{ y:why, n:why } });
const rowF = (lab, field, r) => Object.assign({ lab, field:Object.assign(field, { al:plainT(lab) }) }, r || {});
const rowSg = (lab, v, why) => rowOrd(lab, [["positive", why], ["negative", why]], v < 0 ? 1 : 0);
const optsD = (L, n) => { const seen = new Set(), out = []; L.filter(Boolean).forEach(z => { const k = typeof z[0] === "string" ? plainM(z[0]) : z[0].svg; if(seen.has(k) || out.length >= (n || 4)) return; seen.add(k); out.push(z); }); return { opts:out.map(z => z[0]), whys:out.map(z => z[1] || null) }; };
/* a choice: L = [[the right one], [wrong, why]…], n of them */
const CH = (o, L, n) => MC(Object.assign({}, o, optsD(L, n || 3)));
/* somebody says something that isn’t right. M[k](level) = { q, L:[[right reason], [wrong, why]…], w, pic, o } */
const misQ = (cat, M, L) => level => { const k = pick(L[level]), z = M[k](level); if(!z) return null; return MC(Object.assign({ cat, key:"m" + k, q:`${CLAIM(pick(PEOPLE), z.q)}That isn’t right. What went wrong?`, pic:z.pic || "", why:() => z.w }, z.o || {}, optsD(z.L))); };
/* is it always true, sometimes true or never true? B = [[words, "a" | "s" | "n", why]…] */
const AS_N = [["a", "Always"], ["s", "Sometimes"], ["n", "Never"]];
const asnQ = (o, B, n) => { const G3 = ["a", "s", "n"].map(k => shuffle(B.filter(z => z[1] === k))), L = shuffle([G3[0][0], G3[1][0], G3[2][0]].concat(n > 3 ? [pick(G3.flatMap(g => g.slice(1)))] : [])); return SORTQ(Object.assign({ keep:true, sig:L.map(z => z[0]).join(), why:() => L.map((z, i) => `<b>${i + 1}.</b> ${z[2]}`).join(" "), nudge:"Try some numbers of your own." }, o), L.map((z, i) => [`<b class="nR">${i + 1}.</b> ${z[0]}`, z[1]]), AS_N); };
/* numbers that a student finds: they are tested together. chk([{ x, … }]) → true, a message, or { nudge } */
const MAKEQ = (o, fields, tpl, chk, sol) => { const it = NUMQ(o, fields, tpl); it.steps[0].chk = chk; it.steps[0].solV = sol || null; it.calc = false; return it; };
function markMake(it, s){
  const one = s.vals.map(raw => { if(empty(raw)) return { invalid:PARSE_MSG.vals }; const r = readNum(raw); if(r.err) return { invalid:"Type a number in every box." }; return Object.assign({ raw }, r); }), bad = one.find(r => r.invalid); if(bad) return bad;
  if(one.some(r => !isInt(r.x))) return { nudge:"Use integers: whole numbers, positive, negative or 0." };
  const c = s.chk(one.map(r => r.x)); return c === true ? { ok:true, marks:one.map(() => true) } : c && c.nudge ? { nudge:c.nudge } : { ok:false, marks:one.map(() => false), fix:`${c ? c + " " : ""}${s.why()}` };
}

/* ---------- the model: one of the four tools’ own questions ---------- */
const TABI = { hf:{ read:1, word:1, zero:1, scale:1, six:1, apart:1, gap:1, half:1, cmp:2, owe:2, chain:2, pq:2, ord:3, fix:3, clue:4, asn:4 }, wm:{ sgn:1, hear:1, opp:1, both:1, cnt:1, lett:1, add:2, addm:2, sub:3, patt:3, subm:3, sto:4, wri:4, pair:5 }, wp:{ grp:1, arr:1, neg:2, pat:2, zer:2, div:3, dvm:3, chn:4, srt:4, asn:4 }, wd:{ two:1, tar:1, row:1, bar:2, rev:2, sty:3, fit:3, cal:4, slp:4 } };
const VIEW = { hf:"How Far, Which Way?", wm:"What Is the Minus Doing?", wp:"Why Is It Positive?", wd:"Where Do the Brackets Go?" };
const mqI = (eng, q, o) => Object.assign({ eng, view:VIEW[eng], mq:Object.assign({ l:"sweet", tab:q.kind === "rat" ? q.t < 0 ? 2 : 1 : q.kind === "mis" ? q.m < 0 ? 2 : 1 : TABI[eng][q.kind] }, q) }, o || {});
const hfQ = (q, o) => mqI("hf", q, o), wmQ = (q, o) => mqI("wm", q, o), wpQ = (q, o) => mqI("wp", q, o), wdQ = (q, o) => mqI("wd", q, o);
/* one of the tool’s own questions at this level that suits this question */
const levI = (E0, tab, level, ok) => tryQ(() => { const q = E0.atLev(tab, LVE[level] || level, 1); return q; }, q => { if(!ok) return true; return ok(q, E0.derive(q)); }, 900);
/* what isn’t right about a sum: the usual slips, each with its reason */
const slipAS = (a, op, b) => { const v = op === "+" ? a + b : a - b; return [[-v, "The size is right. Check which side of zero it is."], [op === "+" ? a - b : a + b, op === "+" ? `That takes ${IN(b)} out. The sign in the middle says put it in.` : `That puts ${IN(b)} in. The sign in the middle says take it out.`], [absI(a) + absI(b), "That adds the two sizes. Look at the signs again."], [-(absI(a) + absI(b)), "That adds the two sizes. Look at the signs again."]]; };
const slipMD = (a, op, b) => { const v = op === "*" ? a * b : a / b; return [[-v, "The size is right. Check the sign."], [a + b, op === "*" ? "That adds them." : "That adds them. The sign says divide."], [op === "*" ? null : a * b, "That multiplies them. The sign says divide."]]; };

/* ---------- pictures ---------- */
const chW = (t, fs) => [...plainT(String(t))].reduce((a, c) => a + (/[0-9]/.test(c) ? .56 : /[.,:]/.test(c) ? .28 : c === " " || c === "\u202f" || c === "\u00a0" ? .28 : /[−+=<>×÷?$]/.test(c) ? .6 : /[ilj()]/.test(c) ? .34 : /[mwMW°]/.test(c) ? .84 : .56), 0) * fs;
const txG = (x, y, t, fs, c, a, cls) => `<text x="${f1n(x)}" y="${f1n(y)}" font-size="${f1n(fs)}" text-anchor="${a || "middle"}" fill="${c || COLI.ink}"${cls ? ` class="${cls}"` : ""}>${t}</text>`;
const lnG = (x1, y1, x2, y2, c, w, d) => `<line x1="${f1n(x1)}" y1="${f1n(y1)}" x2="${f1n(x2)}" y2="${f1n(y2)}" stroke="${c}" stroke-width="${w}"${d ? ` stroke-dasharray="${d}"` : ""} stroke-linecap="round"/>`;
const svgQ = (W, H, h, cls, aria, a) => `<svg class="pcPic fqP ${cls || ""}" viewBox="0 0 ${f1n(W)} ${f1n(H)}" role="img" aria-label="${esc(plainT(aria || "A picture for this question"))}"${a || ""}>${h}</svg>`;
/* a label in a pill, its middle at (x, y) */
const pillI = (x, y, t, c, fs, f) => { const z = fs || 18, w = chW(t, z) + z * .9; return `<rect x="${f1n(x - w / 2)}" y="${f1n(y - z * .82)}" width="${f1n(w)}" height="${f1n(z * 1.64)}" rx="${f1n(z * .46)}" fill="${f || "#fff"}" stroke="${c}" stroke-width="2"/>` + txG(x, y + z * .35, t, z, c); };
/* a number line. o: { a, b, st a mark every so often, nb a number every so often (or lab: [the numbers written]), at:[[value, words, colour, colour inside]], pin:[value] arrows that point at the line, hops:[[from, to, words, colour, row]] } */
function lineGI(o, W, y){
  const x0 = 28, x1 = W - 28, X = v => x0 + (v - o.a) / (o.b - o.a) * (x1 - x0), V = x => o.a + (x - x0) / (x1 - x0) * (o.b - o.a), st = o.st || 1, nb = o.nb || 1; let s = lnG(x0 - 18, y, x1 + 18, y, COLI.line, 2.8) + `<path d="M${x0 - 24} ${y}l9 -5.500v11zM${x1 + 24} ${y}l-9 -5.500v11z" fill="${COLI.line}"/>`;
  for(let i = Math.ceil(o.a / st - 1e-6); i * st <= o.b + 1e-6; i++){ const v = i * st, big = o.lab ? o.lab.includes(v) : v % nb === 0; s += lnG(X(v), y - (v === 0 ? 14 : big ? 9 : 6), X(v), y + (v === 0 ? 14 : big ? 9 : 6), v === 0 ? COLI.ink : COLI.line, v === 0 ? 3.6 : big ? 2.4 : 1.5); if(big) s += txG(X(v), y + 34, vs(v), 17, v === 0 ? COLI.ink : COLI.mut); }
  return { X, V, s };
}
function lineI_(o){
  const W = o.W || 480, hp = o.hops || [], rows = hp.length ? 1 + Math.max(...hp.map(h => h[4] || 0)) : 0, up = Math.max(rows ? 24 + rows * 30 : 0, (o.at || []).length ? 60 : 0, o.pin ? 50 : 0, 20), y = up, g = lineGI(o, W, y); let s = g.s;
  s += '<g class="hopG">'; hp.forEach(([a, b, t, c, r]) => { const Y = y - 22 - (r || 0) * 30, x1 = g.X(a), x2 = g.X(b), d = x2 > x1 ? 1 : -1; s += lnG(x1, Y, x2 - d * 7, Y, c, 4.4) + `<path d="M${f1n(x2)} ${f1n(Y)}l${-d * 11} -6.500v13z" fill="${c}"/><circle cx="${f1n(x1)}" cy="${f1n(Y)}" r="3.6" fill="${c}"/>`; if(t) s += txG((x1 + x2) / 2, Y - 8, t, 15, c, "middle", "halo"); }); s += "</g>";
  (o.pin || []).forEach((v, i) => { const x = g.X(v), c = i ? COLI.neg : COLI.p; s += `<path d="M${f1n(x)} ${y - 12}l-8 -13h5v-17h6v17h5z" fill="${c}"/>`; });
  (o.at || []).forEach(([v, t, c, f]) => { const x = g.X(v); s += lnG(x, y, x, y - 24, c || COLI.pos, 2.2) + `<circle cx="${f1n(x)}" cy="${y}" r="5.6" fill="${c || COLI.pos}" stroke="#fff" stroke-width="1.6"/>` + pillI(clamp(x, chW(t, 18) / 2 + 12, W - chW(t, 18) / 2 - 12), y - 40, t, c || COLI.pos, 18, f); });
  return svgQ(W, y + 46, s, "lineP" + (o.cls ? " " + o.cls : ""), o.aria || "A number line");
}
/* an upright line, with where it is. o: { c "temp" | "sea" | "lift" | "bank", a, b, st, nb, at:[[value, words, colour, colour inside]] } */
function upQ(o){
  const W = 330, H = o.H || 290, y0 = 16, y1 = H - 16, xL = 150, Y = v => y1 - (v - o.a) / (o.b - o.a) * (y1 - y0), st = o.st || 1, nb = o.nb || 1; let s = "";
  if(o.c === "sea"){ const z = Y(0); s += `<rect x="6" y="6" width="${W - 12}" height="${f1n(z - 6)}" rx="10" fill="#f0f9ff"/><rect x="6" y="${f1n(z)}" width="${W - 12}" height="${f1n(H - 6 - z)}" rx="10" fill="#bfe3f7"/>`; let d = `M6 ${f1n(z)}`; for(let i = 0; i < 10; i++) d += `q${f1n((W - 12) / 40)} -4 ${f1n((W - 12) / 20)} 0t${f1n((W - 12) / 20)} 0`; s += `<path d="${d}" fill="none" stroke="#0284c7" stroke-width="2.4"/>` + txG(20, z - 9, "sea level", 14, "#0369a1", "start", "ui"); }
  if(o.c === "temp"){ const m = o.at && o.at[0] ? Y(o.at[0][0]) : Y(0), cold = o.at && o.at[0] && o.at[0][0] < 0; s += `<rect x="${xL - 38}" y="6" width="20" height="${H - 12}" rx="10" fill="#fff" stroke="${COLI.soft}" stroke-width="2"/><rect x="${xL - 33}" y="${f1n(m)}" width="10" height="${f1n(H - 12 - m)}" rx="5" fill="${cold ? "#2563eb" : "#dc2626"}"/>`; }
  if(o.c === "lift"){ for(let v = o.a; v < o.b; v++){ const a = Y(v + .5), z = Y(v - .5); s += `<rect x="12" y="${f1n(Math.max(a, 4))}" width="${xL - 46}" height="${f1n(Math.min(z, H - 4) - Math.max(a, 4))}" fill="${v < 0 ? "#e7d9c9" : v ? "#eef2ff" : "#fef9c3"}" stroke="#cbd5e1" stroke-width="1.2"/>`; } s += lnG(4, Y(-.5), xL - 26, Y(-.5), "#92400e", 3); }
  s += lnG(xL, y0 - 8, xL, y1 + 8, COLI.line, 2.8); for(let i = Math.ceil(o.a / st); i * st <= o.b; i++){ const v = i * st, big = v % nb === 0; s += lnG(xL - (v ? 6 : 12), Y(v), xL + (v ? 6 : 12), Y(v), v ? COLI.line : COLI.ink, v ? big ? 2.4 : 1.5 : 3.6); if(big && !(o.at || []).some(z => absI(Y(z[0]) - Y(v)) < 15)) s += txG(xL + 18, Y(v) + 5.5, vs(v), 16.5, v ? COLI.mut : COLI.ink, "start"); }
  (o.at || []).forEach(([v, t, c, f], i) => { const w = chW(t, 19) + 18, nr = i && o.at.some((z, j) => j < i && absI(Y(z[0]) - Y(v)) < 34) ? 62 : 0; s += `<circle cx="${xL}" cy="${f1n(Y(v))}" r="6.500" fill="${c || COLI.p}" stroke="#fff" stroke-width="1.8"/>` + lnG(xL + 8, Y(v), xL + 34 + nr, Y(v), c || COLI.p, 2.2) + pillI(xL + 36 + nr + w / 2, Y(v), t, c || COLI.p, 19, f); });
  return svgQ(W, H, s, "upP", o.aria || "An upright number line");
}
/* tiles: p ones and n negative ones, in pairs as far as they go. o.per how many in a row; o.x how many of the negative ones (or ones, when o.xp) have a line through them */
function tilesQ(p, n, o){
  o = o || {}; const u = 38, per = o.per || 10, R = [], put = (k, sg) => { for(let i = 0; i < k; i += per) R.push([sg, Math.min(per, k - i), i]); }; put(p, 1); put(n, -1); let s = ""; const W = Math.max(...R.map(r => r[1]), 4) * u + 10;
  R.forEach(([sg, k, i0], j) => { for(let i = 0; i < k; i++){ const x = 5 + i * u, y = 5 + j * u, c = sg < 0 ? COLI.neg : COLI.pos, cut = (o.xp ? sg > 0 : sg < 0) && i0 + i < (o.x || 0); s += `<rect x="${x + 2}" y="${y + 2}" width="${u - 4}" height="${u - 4}" rx="6" fill="${sg < 0 ? COLI.negF : COLI.posF}" stroke="${c}" stroke-width="2"/>` + txG(x + u / 2, y + u / 2 + 6, sg < 0 ? MINUS + "1" : "1", 17, c) + (cut ? lnG(x + 5, y + u - 5, x + u - 5, y + 5, COLI.bad, 3) : ""); } });
  return svgQ(W, R.length * u + 10, s, "tileP", o.aria || `${pl_(p, "tile")} worth 1 and ${pl_(n, "tile")} worth ${vs(-1)}`);
}
/* m rows of n tiles worth −1 (or 1) */
const arrayQ = (m, n, o) => { const u = 36, sg = o && o.pos ? 1 : -1, c = sg < 0 ? COLI.neg : COLI.pos; let s = ""; upTo(m).forEach(i => upTo(n).forEach(j => { const x = 5 + j * u, y = 5 + i * u; s += `<rect x="${x + 2}" y="${y + 2}" width="${u - 4}" height="${u - 4}" rx="6" fill="${sg < 0 ? COLI.negF : COLI.posF}" stroke="${c}" stroke-width="2"/>` + txG(x + u / 2, y + u / 2 + 6, sg < 0 ? MINUS + "1" : "1", 16, c); })); return svgQ(n * u + 10, m * u + 10, s, "tileP", `${m} rows of ${n} tiles, each worth ${vs(sg)}`); };
/* bricks: each one is made from the two under it. rows from the top; null an empty brick, "?" or a letter the ones to find */
function pyrQ(R, op){ const bw = 88, bh = 46, W = R.length * (bw + 6) + 10; let s = ""; R.forEach((r, i) => { const x0 = (W - r.length * (bw + 6) + 6) / 2, y = 6 + i * (bh + 6); r.forEach((z, j) => { const x = x0 + j * (bw + 6), qm = typeof z === "string"; s += `<rect x="${f1n(x)}" y="${y}" width="${bw}" height="${bh}" rx="8" fill="${qm ? COLI.qF : z != null ? "#eff6ff" : "#fff"}" stroke="${qm ? COLI.q : COLI.soft}" stroke-width="${qm ? 2.6 : 1.8}"${z != null ? "" : ' stroke-dasharray="6 4"'}/>` + (qm ? txG(x + bw / 2, y + bh / 2 + 8, z, 24, COLI.q) : z != null ? txG(x + bw / 2, y + bh / 2 + 7.5, vs(z), 22, COLI.ink) : ""); }); }); return svgQ(W, 6 + R.length * (bh + 6) + 2, s, "pyrP", `Bricks. Each one is the ${op === "*" ? "product" : "sum"} of the two bricks under it`); }
/* a table. A cell "?" is the one to find */
const tabH = (heads, rows, cls) => `<table class="itT${cls ? " " + cls : ""}">${heads ? `<tr>${heads.map(h => `<th>${h}</th>`).join("")}</tr>` : ""}${rows.map(r => `<tr>${r.map((c, i) => i || cls === "plain" ? `<td${c === "?" ? ' class="qm"' : ""}>${typeof c === "number" ? vs(c) : c}</td>` : `<th>${typeof c === "number" ? vs(c) : c}</th>`).join("")}</tr>`).join("")}</table>`;
/* the keys that say a row, as the MMT-100AU has them · the same as a string for the calculator: ~ is the (−) key */
const keyL = E => { const L = []; bkTok(E).forEach(z => { if(z.k === "(" || z.k === ")") L.push([z.k, "b"]); else if(z.k === "o") L.push([BK[E.O[z.i]], "o"]); else { if(E.N[z.i] < 0) L.push([`(${MINUS})`, "g"]); L.push([String(absI(E.N[z.i])), "d"]); } }); L.push(["=", "e"]); return L; };
const keysH_ = E => `<span class="kyR">${keyL(E).map(([t, c]) => `<kbd class="${c}">${t}</kbd>`).join("")}</span>`, keysS = E => bkTok(E).map(z => z.k === "n" ? (E.N[z.i] < 0 ? "~" : "") + absI(E.N[z.i]) : z.k === "o" ? E.O[z.i] : z.k).join("") + "=";
/* =====================================================================
   AN ANSWER THAT IS MADE
     bd line   put integers on a number line
     bd pick   choose every integer that fits, from a row of them
     bd ord    click cards in order, the least first
     row       write a number sentence or a row: typed, or with the keys
     brk       put brackets in, from one number to another
   What is made is tested (chk), never compared with ours. sol is one that
   works, shown when it is wrong or skipped.
   ===================================================================== */
const BDQ = (o, z) => { const it = itemOf(o, stepOf(o.cat, "bd", Object.assign({ why:o.why, say:"", W:520 }, z))), s = it.steps[0]; if(s.mode === "line") s.at = s.X.map(() => null); if(s.mode === "ord") s.seq = []; if(s.mode === "pick") s.on = []; s.sel1 = null; it.calc = false; it.sig = o.sig || (s.X ? s.X.map(x => x.v).join() : s.L ? s.L.map(x => x.v + plainM(x.h)).join() : [s.a, s.b].join()); return it; };
const lineB = s => { const y = 148, H = 192, x0 = 30, x1 = s.W - 30, X = v => x0 + (v - s.a) / (s.b - s.a) * (x1 - x0), V = x => s.a + (x - x0) / (x1 - x0) * (s.b - s.a); return { y, H, x0, x1, X, V, tray:i => [s.W * (i + 1) / (s.X.length + 1), 28] }; };
/* where the labels stand: on the line above their numbers, and higher when they would cover each other */
function lineSpots(s, at){ const g = lineB(s), P = s.X.map((z, i) => ({ i, on:at[i] != null, x:at[i] == null ? g.tray(i)[0] : g.X(at[i]), y:28, w:chW(z.t || vs(z.v), 21) + 22 })), L = P.filter(p => p.on).sort((a, b) => a.x - b.x), rows = [[], []]; L.forEach(p => { const cx = clamp(p.x, p.w / 2 + 3, s.W - p.w / 2 - 3); let r = rows.findIndex(R => R.every(q => absI(q.cx - cx) > (q.w + p.w) / 2 + 4)); if(r < 0) r = 1; p.cx = cx; p.y = r ? 58 : 104; p.r = r; rows[r].push(p); }); P.forEach(p => { if(!p.on) p.cx = p.x; }); return P; }
const PCOL = [["#1d4ed8", "#eff6ff"], ["#c2410c", "#fff7ed"], ["#6d28d9", "#f5f3ff"], ["#0f766e", "#f0fdfa"], ["#9d174d", "#fdf2f8"]];
function bdG(s){
  const done = isDone(s), ok = !!s.last, g = lineB(s), at = done && !ok ? s.X.map(z => z.v) : s.at, P = lineSpots(s, at); let h = lineGI({ a:s.a, b:s.b, st:s.st, nb:s.nb, lab:s.lab }, s.W, g.y).s;
  const cOf = i => done ? [COLI.ok, "#f0fdf4"] : s.mk && s.mk[i] === false ? [COLI.bad, "#fef2f2"] : PCOL[i % 5];
  P.forEach(p => { if(p.on){ const c = cOf(p.i); h += `<line x1="${f1n(p.x)}" x2="${f1n(p.x)}" y1="${f1n(p.y + 20)}" y2="${g.y}" stroke="${c[0]}" stroke-width="2.2"/><circle cx="${f1n(p.x)}" cy="${g.y}" r="6" fill="${c[0]}" stroke="#fff" stroke-width="1.8"/>`; } });
  P.forEach(p => { const z = s.X[p.i], c = cOf(p.i), t = z.t || vs(z.v); h += `<g class="bdH" data-h="${p.i}" tabindex="0" role="slider" aria-label="${esc(t)}${at[p.i] == null ? "" : `, at ${vs(at[p.i])}`}" aria-valuenow="${at[p.i] == null ? s.a : at[p.i]}" aria-valuemin="${s.a}" aria-valuemax="${s.b}" transform="translate(${f1n(p.cx)} ${f1n(p.y)})"><rect x="${f1n(-p.w / 2)}" y="-20" width="${f1n(p.w)}" height="40" rx="11" fill="${c[1]}" stroke="${c[0]}" stroke-width="${s.sel1 === p.i ? 3.4 : 2.2}"/>${txG(0, 7.5, t, 21, c[0])}</g>`; });
  return h;
}
const bdMsg = s => { if(s.say) return `<span class="nSay">${s.say}</span>`; const k = s.at.filter(v => v == null).length; return k ? s.X.length === 1 ? "Drag it onto the line." : `Drag ${k === s.X.length ? "each one" : k === 1 ? "the last one" : `the other ${wordN(k)}`} onto the line.` : "Drag one again to move it."; };
/* cards in order: the ones not used yet, then the row they make */
const cdH = z => z.h || IN(z.v);
function ordHTML(s){
  const done = isDone(s), ok = !!s.last, seq = done && !ok ? s.L.map((z, i) => i).sort((a, b) => s.L[a].v - s.L[b].v) : s.seq, C = (i, k) => `<button type="button" class="oC${k != null ? " in" : ""}${done ? " right" : s.mk && k != null && s.mk[k] === false ? " wrong" : ""}" data-o="${i}"${done ? " disabled" : ""} aria-label="${esc(plainT(cdH(s.L[i])))}${k != null ? `, number ${k + 1}. Click to take it back` : ""}">${cdH(s.L[i])}</button>`;
  return `${done ? "" : `<div class="oT">${s.L.map((z, i) => seq.includes(i) ? `<span class="oC gone">${cdH(z)}</span>` : C(i)).join("")}</div>`}<div class="oR">${s.L.map((z, k) => (k ? `<span class="oS">&lt;</span>` : "") + (k < seq.length ? C(seq[k], k) : `<span class="oE">${k === 0 ? "least" : k === s.L.length - 1 ? "greatest" : ""}</span>`)).join("")}</div>`;
}
/* every integer that fits: a row of numbers to click */
function pickHTML(s){ const done = isDone(s), ok = !!s.last, on = done && !ok ? s.sol : s.on; return `<div class="pkR" role="group" aria-label="Integers from ${vs(s.a)} to ${vs(s.b)}">${upTo(s.b - s.a + 1).map(i => { const v = s.a + i, z = on.includes(v), c = done ? z ? " right" : "" : z ? s.mk && s.mk[v] === false ? " on wrong" : " on" : ""; return `<button type="button" class="pkB${v === 0 ? " zr" : ""}${c}" data-pk="${v}" aria-pressed="${z}"${done ? " disabled" : ""}>${vs(v)}</button>`; }).join("")}</div>`; }
const bdHTML = (it, s) => { const done = isDone(s); if(s.mode === "ord") return `<div class="plotQ ordQ${done ? " done" : ""}" id="ordQ">${ordHTML(s)}</div>`; if(s.mode === "pick") return `<div class="plotQ pkQ${done ? " done" : ""}" id="pkQ">${pickHTML(s)}</div>`;
  return `<div class="plotQ bdQ m-line${done ? " done" : ""}"><svg class="pcPic fqP bdS" id="bdS" viewBox="0 0 ${s.W} ${f1n(lineB(s).H)}" role="group" aria-label="A number line. Drag each number onto it, or use the arrow keys."><g id="bdG">${bdG(s)}</g>${done ? "" : `<rect id="bdHit" width="${s.W}" height="${f1n(lineB(s).H)}" fill="transparent"/>`}</svg>${done ? "" : `<div class="plotF bdF"><span id="bdM" aria-live="polite">${bdMsg(s)}</span><button type="button" class="plotX" id="bdC">Clear</button></div>`}</div>`; };
function bindBd(s){
  if(s.mode === "ord"){ const box = $("ordQ"); box.addEventListener("click", e => { const b = e.target.closest("button[data-o]"); if(!b) return; const i = +b.dataset.o, k = s.seq.indexOf(i); s.mk = null; if(k >= 0) s.seq.splice(k, 1); else s.seq.push(i); box.innerHTML = ordHTML(s); const f = box.querySelector(k >= 0 ? `.oT button[data-o="${i}"]` : ".oT button"); if(f && e.detail === 0) f.focus({ preventScroll:true }); }); return; }
  if(s.mode === "pick"){ const box = $("pkQ"); box.addEventListener("click", e => { const b = e.target.closest("button[data-pk]"); if(!b) return; const v = +b.dataset.pk, k = s.on.indexOf(v); s.mk = null; if(k >= 0) s.on.splice(k, 1); else s.on.push(v); box.innerHTML = pickHTML(s); if(e.detail === 0){ const f = box.querySelector(`[data-pk="${v}"]`); if(f) f.focus({ preventScroll:true }); } });
    box.addEventListener("keydown", e => { const b = e.target.closest("button[data-pk]"), d = { ArrowLeft:-1, ArrowRight:1 }[e.key]; if(!b || !d) return; e.preventDefault(); e.stopPropagation(); const f = box.querySelector(`[data-pk="${+b.dataset.pk + d}"]`); if(f) f.focus({ preventScroll:true }); }); return; }
  const svg = $("bdS"), G1 = $("bdG"), Ht = lineB(s).H; let D = null;
  const draw = keep => { G1.innerHTML = bdG(s); $("bdM").innerHTML = bdMsg(s); if(keep != null){ const e = G1.querySelector(`[data-h="${keep}"]`); if(e) e.focus({ preventScroll:true }); } };
  const at = e => { const r = svg.getBoundingClientRect(), z = Math.min(r.width / s.W, r.height / Ht); return [(e.clientX - r.left - (r.width - s.W * z) / 2) / z, (e.clientY - r.top - (r.height - Ht * z) / 2) / z]; };
  const pillAt = p => { let b = null; lineSpots(s, s.at).forEach(q => { const dx = Math.max(absI(p[0] - q.cx) - q.w / 2, 0), dy = Math.max(absI(p[1] - q.y) - 20, 0), d = Math.hypot(dx, dy); if(d < 14 && (!b || d < b[1])) b = [q.i, d]; if(q.on){ const e = Math.hypot(p[0] - q.x, p[1] - lineB(s).y); if(e < 18 && (!b || e < b[1])) b = [q.i, e]; } }); return b ? b[0] : null; };
  const snapV = v => { const z = s.snap ? Math.round(v / s.snap) * s.snap : v; return r6(clamp(z, s.a, s.b)); };
  svg.addEventListener("pointerdown", e => {
    if(e.button) return; const p = at(e), h = pillAt(p); if(h == null){ if(s.sel1 != null && absI(p[1] - lineB(s).y) < 46){ s.at[s.sel1] = snapV(lineB(s).V(p[0])); s.sel1 = null; s.mk = null; s.say = ""; draw(); } return; }
    e.preventDefault(); try{ svg.setPointerCapture(e.pointerId); } catch(z){} s.mk = null; s.say = ""; const q = lineSpots(s, s.at)[h]; D = { h, dx:(s.at[h] == null ? q.cx : q.x) - p[0], from:p, mv:false }; svg.classList.add("drag");
  });
  svg.addEventListener("pointermove", e => {
    const p = at(e); if(!D){ if(e.pointerType === "mouse") svg.style.cursor = pillAt(p) != null ? "grab" : ""; return; }
    if(!D.mv && Math.hypot(p[0] - D.from[0], p[1] - D.from[1]) < 6) return; D.mv = true; s.sel1 = null; const v = snapV(lineB(s).V(p[0] + D.dx)); if(v !== s.at[D.h]){ s.at[D.h] = v; draw(); }
  });
  const up = () => { const d = D; D = null; svg.classList.remove("drag"); if(d && !d.mv){ s.sel1 = s.sel1 === d.h ? null : d.h; s.say = s.sel1 == null ? "" : "Now click where it goes on the line."; draw(); } };
  svg.addEventListener("pointerup", up); svg.addEventListener("pointercancel", up);
  /* a finger that starts on something to move works the picture; anywhere else it scrolls the page */
  svg.addEventListener("touchstart", e => { if(e.touches.length === 1 && e.cancelable && pillAt(at(e.touches[0])) != null) e.preventDefault(); }, { passive:false });
  svg.addEventListener("keydown", e => { const dir = { ArrowLeft:-1, ArrowRight:1, ArrowUp:1, ArrowDown:-1 }[e.key], h = e.target.closest && e.target.closest("[data-h]"); if(!h || !dir) return; e.preventDefault(); e.stopPropagation(); s.mk = null; s.say = ""; const i = +h.dataset.h; s.at[i] = snapV((s.at[i] == null ? 0 : s.at[i]) + dir * (s.snap || (s.b - s.a) / 100)); draw(i); });
  $("bdC").addEventListener("click", () => { s.at = s.X.map(() => null); s.sel1 = null; s.mk = null; s.say = ""; draw(); });
}
function markBd(it, s){
  const bad = m => ({ ok:false, fix:`${m ? m + " " : ""}${s.why()}` });
  if(s.mode === "line"){ if(s.at.some(v => v == null)) return { invalid:s.X.length === 1 ? "Drag it onto the line first." : "Put every number on the line first." };
    const mk = s.X.map((z, i) => absI(s.at[i] - z.v) <= (s.tol || 0) + 1e-9), w = mk.indexOf(false); if(w < 0) return { ok:true }; s.mk = mk; return bad(s.whyX && s.whyX(w, s.at[w]) || `${s.X[w].t ? cap(s.X[w].t) : IN(s.X[w].v)} is further to the ${s.at[w] < s.X[w].v ? "right" : "left"}.`); }
  if(s.mode === "pick"){ if(!s.on.length) return { invalid:"Click every integer that fits first." }; const F0 = s.sol, ex = s.on.filter(v => !F0.includes(v)), ms = F0.filter(v => !s.on.includes(v)); if(!ex.length && !ms.length) return { ok:true };
    s.mk = {}; ex.forEach(v => { s.mk[v] = false; }); return bad(ex.length ? s.whyP(ex.slice().sort((a, b) => absI(a) - absI(b))[0]) : `Everything you chose fits, but ${ms.length === 1 ? "one more does" : `${wordN(ms.length)} more do`} as well.`); }
  if(s.seq.length < s.L.length) return { invalid:"Click every card, the least first." }; const sq = s.seq.map(i => s.L[i]), k = sq.findIndex((z, i) => i && sq[i - 1].v > z.v); if(k < 0) return { ok:true };
  if(sq.every((z, i) => !i || sq[i - 1].v >= z.v)) return { nudge:"That is from the greatest to the least. Turn it round: the least goes first." }; s.mk = sq.map((z, i) => !(i === k || i === k - 1)); return bad(`${cdH(sq[k - 1])} isn’t less than ${cdH(sq[k])}.`);
}

/* =====================================================================
   A ROW THAT IS WRITTEN. chk(E, values) → true, a message, or { nudge }.
   keys: the numbers on the keypad (null: the ten digits); ops, br: which
   signs, and whether there are brackets. sol: a row that is right.
   ===================================================================== */
const ROWQ = (o, z) => { const it = itemOf(o, stepOf(o.cat, "row", Object.assign({ why:o.why, vals:[""], ops:["+", "-", "*", "/"], br:true, lab:"" }, z))); it.calc = false; it.sig = o.sig || bkT(z.sol); return it; };
function rowHTML(it, s){
  const lock = isDone(s), m = s.marks ? s.marks[0] ? " right" : " wrong" : "", k = (v, t, c) => `<button type="button" class="wkB${c ? " " + c : ""}" data-wk="${v}"${v === "del" ? ' aria-label="delete"' : ""}>${t}</button>`;
  return `<div class="rowQ">${s.lab ? `<div class="rwL">${s.lab}</div>` : ""}<div class="eqLine"><input class="cell ans rowI${m}" id="rowI" data-v="0" inputmode="none" autocapitalize="none" autocomplete="off" autocorrect="off" spellcheck="false" value="${esc(s.vals[0] || "")}"${lock ? " readonly" : ""} aria-label="Your row">${s.tail ? `<span class="unitS">${s.tail}</span>` : ""}</div>${lock ? s.last ? "" : `<div class="rwS">One that works: ${RH(s.sol)}</div>` : `<div class="wkP${s.keys ? "" : " dg"}">${(s.keys ? s.keys.map(v => k("n" + v, vs(v), "n")) : [7, 8, 9, 4, 5, 6, 1, 2, 3, 0].map(v => k("d" + v, v, "n"))).join("")}${s.br ? k("(", "(", "p") + k(")", ")", "p") : ""}${s.ops.map(o => k(o, BK[o], "o")).join("")}${k("del", "⌫")}</div>`}</div>`;
}
function bindRow(s){
  const i = $("rowI"), P = document.querySelector("#qCard .wkP"); if(!P) return; let pos = i.value.length; i.addEventListener("focusout", () => { pos = i.selectionStart; });
  P.addEventListener("pointerdown", e => { if(document.activeElement === i) pos = i.selectionStart; }); 
  P.addEventListener("click", e => {
    const b = e.target.closest("[data-wk]"); if(!b) return; const v = b.dataset.wk; let t = i.value, a = Math.min(document.activeElement === i ? i.selectionStart : pos, t.length), z = document.activeElement === i && i.selectionEnd > a ? i.selectionEnd : a;
    if(v === "del"){ if(a === z){ const c0 = t.slice(0, a), m = c0.match(/(^|[-+*\/\u2212×÷x(]\s*)-\d+$/), c = s.keys && m ? c0.slice(0, m.index + m[1].length) : s.keys ? c0.replace(/( [-+\u2212×÷] |\([-\u2212]\d+\)|\u2212?\d+|.)$/, "") : c0.replace(/( [-+\u2212×÷] |.)$/, ""); t = c + t.slice(z); a = c.length; } else t = t.slice(0, a) + t.slice(z); }
    else { const L = t.slice(0, a), n = v[0] === "n" && v.length > 1; let h = n ? vs(+v.slice(1)) : v[0] === "d" ? v.slice(1) : v === "(" || v === ")" ? v : v === "-" && (!L.trim() || /[-+\u2212×÷(]\s*$/.test(L)) ? MINUS : ` ${BK[v]} `; if(n && +v.slice(1) < 0 && /[-+\u2212×÷]\s*$/.test(L)) h = `(${h})`; if(h[0] === " " && !L.trim()) h = h.trimStart(); t = L + h + t.slice(z); a += h.length; }
    i.value = t; s.vals[0] = t; pos = a; i.classList.remove("right", "wrong"); i.focus({ preventScroll:true }); i.setSelectionRange(a, a);
  });
}
function markRow(it, s){
  const raw = String(s.vals[0] || "").replace(/=.*$/, "").replace(/\$/g, ""); if(empty(raw)) return { invalid:"Write it first." }; const E0 = bkRead(raw); if(E0.err) return { invalid:E0.err };
  const c = s.chk(E0, bkV(E0)); if(c === true) return { ok:true, marks:[true] }; if(c && c.nudge) return { nudge:c.nudge }; return { ok:false, marks:[false], fix:`${c ? c + " " : ""}${s.why()}` };
}

/* =====================================================================
   BRACKETS TO PUT IN: click the first number, then the last one. chk(B,
   the row with them, what it makes) → true or a message. mx pairs
   ===================================================================== */
const BRKQ = (o, z) => { const it = itemOf(o, stepOf(o.cat, "brk", Object.assign({ why:o.why, B:[], mx:1, selN:null, say:"" }, z))); it.calc = false; it.sig = o.sig || bkT(z.E) + "|" + z.sol.join(";"); return it; };
function brkIn(s){
  const done = isDone(s), ok = !!s.last, B = done && !ok ? s.sol : s.B, E0 = bkOn(s.E, B), T = bkTok(E0), bad = !done && s.marks && !s.marks[0];
  const row = `<div class="bkQ${done ? " right" : bad ? " wrong" : ""}"><span class="bkG">${T.map(z => z.k === "n" ? `<button type="button" class="bkN${s.selN === z.i ? " on" : ""}" data-bn="${z.i}"${done ? " disabled" : ""} aria-pressed="${s.selN === z.i}">${z.t}</button>` : z.k === "o" ? `</span><span class="bkG"><i>${z.t}</i>` : `<b class="gb">${z.t}</b>`).join("")}</span></div>`;
  if(done) return row; const p = (b, i) => `<button type="button" class="plotX" data-br="${i}">✕ ${s.B.length > 1 ? `the pair round ${bkH(EX(s.E.N.slice(b[0], b[1] + 1), s.E.O.slice(b[0], b[1])))}` : "take the brackets off"}</button>`;
  return row + `<div class="plotF bkF"><span aria-live="polite">${s.say ? `<span class="nSay">${s.say}</span>` : s.selN == null ? s.B.length && s.B.length >= s.mx ? "Click two numbers to move them." : "Click the first number in the brackets." : "Now click the last number in the brackets."}</span><span class="bkX">${s.B.map(p).join("")}</span></div>`;
}
const brkHTML = (it, s) => `<div class="plotQ brkQ${isDone(s) ? " done" : ""}" id="brkQ">${brkIn(s)}</div>`;
function bindBrk(s){
  const box = $("brkQ"), draw = f => { box.innerHTML = brkIn(s); if(f != null){ const e = box.querySelector(`[data-bn="${f}"]`); if(e) e.focus({ preventScroll:true }); } };
  box.addEventListener("click", e => {
    const r = e.target.closest("[data-br]"), b = e.target.closest("[data-bn]"); if(!r && !b) return; s.marks = null; s.say = ""; if(r){ s.B.splice(+r.dataset.br, 1); draw(); return; }
    const i = +b.dataset.bn, n = s.E.N.length; if(s.selN == null) s.selN = i; else if(s.selN === i) s.selN = null; else {
      const p = [Math.min(i, s.selN), Math.max(i, s.selN)], k = s.B.findIndex(q => q[0] === p[0] && q[1] === p[1]); s.selN = null;
      if(k >= 0) s.B.splice(k, 1); else if(p[0] === 0 && p[1] === n - 1) s.say = "Brackets round everything don’t change anything."; else if(s.mx === 1) s.B = [p]; else if(s.B.some(q => bkX(q, p))) s.say = "Two pairs can’t cross. Take one off first."; else if(s.B.length >= s.mx) s.say = "That is enough brackets. Take a pair off first."; else s.B.push(p); }
    draw(e.detail === 0 ? i : null);
  });
}
function markBrk(it, s){
  if(!s.B.length && !s.none) return { invalid:"Put some brackets in first." }; const E0 = bkOn(s.E, s.B), v = bkV(E0), c = s.chk(s.B, E0, v); if(c === true) return { ok:true, marks:[true] }; if(c && c.nudge) return { nudge:c.nudge };
  return { ok:false, marks:[false], fix:`${c ? c + " " : ""}${s.why()}` };
}

/* a form. rows: { lab, opts:[[key, words or { svg, name }]], ans, whys:{ key: why not } } or { lab, field:F(…), pre:(picks) => what stands before the box, post } ; also:(picks, i) → a message when the parts don't agree */
const FORMQ = (o, rows) => { const it = itemOf(o, stepOf(o.cat, "form", { rows, fields:rows.map(r => r.field || null), picks:{}, vals:rows.map(() => ""), why:o.why, tip:o.tip || "" })); it.calc = !!o.calc; return it; };
const optW = z => typeof z[1] === "string" ? z[1] : z[1].svg;
function formHTML(it, s){
  const lock = isDone(s);
  /* numbers with short names stand side by side */
  const short = r => !!(r && r.field) && !r.full && plainT(r.lab).length <= 14, run = i => short(s.rows[i]) && (short(s.rows[i - 1]) || short(s.rows[i + 1]));
  return `<div class="fmQ">${s.rows.map((r, i) => {
    const m = s.marks && s.marks[i] != null ? (s.marks[i] ? " right" : " wrong") : "";
    if(r.field){ const f = r.field, v = s.vals[i] == null ? "" : esc(s.vals[i]); return `${run(i) && !(i && run(i - 1)) ? '<div class="fmG">' : ""}<div class="fmR num"><span class="fmL">${r.lab}</span><span class="fmN eqLine"><span class="fmP" data-pre="${i}">${r.pre ? r.pre(s.picks) : ""}</span><input class="cell ans ${f.w || ""}${m}" data-v="${i}" inputmode="text" autocomplete="off" autocorrect="off" spellcheck="false" value="${v}"${lock ? " readonly" : ""} aria-label="${esc(f.al || plainT(r.lab))}">${f.unit ? `<span class="unitS">${f.unit}</span>` : ""}</span></div>${run(i) && !run(i + 1) ? "</div>" : ""}`; }
    const gph = r.opts.some(z => typeof z[1] !== "string"), long = !gph && Math.max(...r.opts.map(z => plainT(z[1]).length)) > (r.opts.length > 2 ? 15 : 26);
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
   MULTIPLYING AND DIVIDING (md) — groups of a negative number, the
   opposite of groups, and undoing a multiplication: always the reason
   for the sign, never only a rule. From Why Is It Positive? NESA dot
   points 8 to 10.
   ===================================================================== */
const { mT, dT, RAT, AS, HR, plU } = WP;
const mH = (a, b, r) => `<span class="nw eqn">${mT(a, b)}${r == null ? "" : ` = ${vs(r)}`}</span>`, dH = (a, b, r) => `<span class="nw eqn">${dT(a, b)}${r == null ? "" : ` = ${vs(r)}`}</span>`;
const twoM = (f, mx) => until(f, z => absI(z[0]) !== absI(z[1]) && absI(z[0] * z[1]) <= (mx || 60));
/* why the product is what it is: m says how many groups, and a minus says the opposite */
const whyM = (m, n) => m > 0 ? `${mH(m, n)} is ${pl_(m, "group")} of ${IN(n)}: ${IN(m * n)}.` : `${pl_(-m, "group")} of ${IN(n)} ${isA(-m)} ${IN(-m * n)}. ${mH(m, n)} is the opposite of that: ${IN(m * n)}.`;
const whyD = (a, b) => `${dH(a, b)} asks: what times ${IN(b)} makes ${IN(a)}? ${mH(a / b, b, a)}, so the answer is ${IN(a / b)}.`;
const grpM = (m, n, o) => wpQ({ kind:"grp", m, n }, Object.assign({ start:"say", stop:"put", help:["say"], land:"ans" }, o || {})), negM = (m, n, o) => wpQ({ kind:"neg", m, n }, Object.assign({ start:"say", stop:"first", help:["say"], land:"trn" }, o || {})), divM = (a, b, o) => wpQ({ kind:"div", a, b }, Object.assign({ start:"say", stop:"say", help:["say"], land:"chk" }, o || {}));
const mulM = (m, n, o) => m > 0 ? n < 0 ? grpM(m, n, o) : {} : negM(m, n, o);

/* ---------- what does it say? ---------- */
function mdSay(level){
  const [m, n] = twoM(() => [rnd(2, 5), rnd(2, 6)], 24), g = half(), M = g ? m : -m, N = g ? -n : n;
  return CH({ cat:"md-grp", key:"say", q:`What does ${mH(M, N)} say?`, ...mulM(M, N, { after:true, land:"say" }), sig:[M, N].join(), why:() => g ? `The first number says how many groups: ${pl_(m, "group")} of ${IN(-n)}.` : `The minus in front of the ${m} says the opposite: work out ${m} groups of ${n}, then find the opposite of it.` }, g ? [[`${m} groups of ${IN(-n)}`], [`${m} groups of ${n}`, `What happened to the minus in front of ${n}?`], [`${m} and ${IN(-n)} together`, "That adds them."]] : [[`The opposite of ${m} groups of ${n}`], [`${m} groups of ${n}`, `What does the minus in front of ${m} say?`], [`${n} less than ${IN(-m)}`, "That is a subtraction."]]);
}
function mdGrp(level){ const [m, n] = twoM(() => level === "sweet" ? [rnd(2, 5), rnd(2, 5)] : [rnd(3, 9), rnd(3, 9)], level === "sweet" ? 16 : 63); return NUMQ({ cat:"md-grp", key:"grp", q:"What is the answer?", ...grpM(m, -n), calc:false, sig:[m, n].join(), why:() => whyM(m, -n) }, [Fi(-m * n, slipMD(m, "*", -n))], `${mH(m, -n)} = @0@`); }
function mdNeg(level){ const mild = level !== "sweet", s = mild ? half(.7) ? -1 : 1 : half(.35) ? -1 : 1, [m, n] = twoM(() => mild ? [rnd(2, 6), rnd(2, 6)] : [rnd(2, 4), rnd(2, 5)], mild ? 30 : 16), M = -m, N = s * n; return NUMQ({ cat:"md-neg", key:"neg", q:"What is the answer?", ...negM(M, N), calc:false, sig:[M, N].join(), why:() => whyM(M, N) }, [Fi(M * N, [[-M * N, `That is ${pl_(m, "group")} of ${IN(N)}. What does the minus in front of ${m} do to it?`], ...slipMD(M, "*", N)])], `${mH(M, N)} = @0@`); }
function mdAdd(level){
  const [m, n] = twoM(() => [rnd(3, 5), rnd(2, 6)], 24);
  return NUMQ({ cat:"md-grp", key:"rep", q:`Write ${bkH(EX(upTo(m).map(() => -n), upTo(m - 1).map(() => "+")))} as a multiplication, and work it out.`, ...grpM(m, -n, { after:true }), calc:false, sig:[m, n].join(), why:() => `There are ${m} groups of ${IN(-n)}: ${mH(m, -n, -m * n)}.` }, [Fi(m, [[-m, "The number of groups is a count: how many are there?"], [m - 1, "Count the numbers, not the plus signs."]], { al:"How many groups" }), Fi(-m * n, [[m * n, "Every group goes to the left."]], { al:"The answer" })], `@0@ ${BK["*"]} ${nB(-n)} = @1@`);
}
function mdArr(level){
  const [m, n] = twoM(() => [rnd(2, 4), rnd(3, 6)], 24);
  return FORMQ({ cat:"md-grp", key:"arr", q:`Each tile is worth ${IN(-1)}.`, pic:arrayQ(m, n), ...wpQ({ kind:"arr", m, n:-n }, { after:true, land:"ans" }), same:false, sig:[m, n].join(), why:() => `${m} rows, and each row is worth ${IN(-n)}: ${mH(m, -n, -m * n)}.` }, [rowF("What is one row worth?", Fi(-n, [[n, `It has ${n} tiles, but each one is worth ${IN(-1)}.`], [-m, "That is one column."]])), rowF("What are all the tiles worth?", Fi(-m * n, [[m * n, `That counts the tiles. Each one is worth ${IN(-1)}.`], [-m - n, "That adds. Count the rows, and use what each one is worth."]])), rowPick("Which one says it?", [[mH(m, -n)], [mH(-m, -n), `There are ${m} rows, not ${IN(-m)}.`], [sH(m, "-", n), "That takes away. There are several rows that are all the same."]])]);
}
function mdMark(level){
  const [m, n] = until(() => [rnd(2, 5), rnd(2, 5)], z => z[0] * z[1] <= 15 && z[0] !== z[1]), M = half(.6) ? m : -m, N = M < 0 ? n : -n;
  return BDQ({ cat:M > 0 ? "md-grp" : "md-neg", key:"mark", q:`Where does ${mH(M, N)} end up? Put the marker there.`, ...mulM(M, N, { after:true }), sig:[M, N].join(), why:() => whyM(M, N) }, { mode:"line", X:[{ v:M * N, t:"end" }], a:-20, b:20, st:1, nb:5, snap:1, whyX:(i, w) => w === -M * N ? M < 0 ? `That is ${pl_(m, "group")} of ${n}. What does the minus in front of ${m} say?` : "Every group goes to the left." : `You put it at ${IN(w)}. How big is ${m} × ${n}?` });
}
function mdSort(level){
  const T = () => rnd(2, 9), big = level !== "sweet", L = shuffle([() => { const a = T(), b = T(); return [mH(-a, b), "n"]; }, () => { const a = T(), b = T(); return [mH(-a, -b), "p"]; }, () => { const a = T(), b = T(); return [mH(a, -b), "n"]; }, () => { const b = T(), c = T(); return [dH(-b * c, -b), "p"]; }, () => { const b = T(), c = T(); return [dH(b * c, -b), "n"]; }, () => { const b = T(), c = T(); return [dH(-b * c, b), "n"]; }]), P = shuffle(L.map(f => f())), K = shuffle([...P.filter(z => z[1] === "p").slice(0, 2), ...P.filter(z => z[1] === "n").slice(0, 2)]); void big;
  return SORTQ({ cat:"md-neg", key:"sort", keep:true, sig:K.map(z => z[0]).join(), q:"Is the answer positive or negative? Don’t work it out.", nudge:"Each negative number turns it round once.", why:() => "One negative number turns it round once, to the other side of zero. Two of them turn it round and back again." }, K, [["p", "Positive"], ["n", "Negative"]]);
}

/* ---------- divide ---------- */
function mdDiv(level){
  const [b, c] = twoM(() => level === "sweet" ? [rnd(2, 5), rnd(2, 5)] : level === "mild" ? [rnd(2, 6), rnd(2, 6)] : [rnd(3, 9), rnd(12, 25)], level === "sweet" ? 16 : level === "mild" ? 30 : 180), [B, C] = level === "sweet" ? [b, -c] : pick([[-b, c], [-b, -c], [b, -c]]), a = B * C;
  return NUMQ({ cat:"md-div", key:"div", q:"What is the answer?", ...divM(a, B, level === "medium" ? { start:null, stop:null, after:true } : {}), calc:false, sig:[a, B].join(), why:() => whyD(a, B) }, [Fi(C, [[-C, `Check: ${mH(-C, B, -a)}. We need ${IN(a)}.`], ...slipMD(a, "/", B)])], `${dH(a, B)} = @0@`);
}
function mdAsk(level){
  const [b, c] = twoM(() => [rnd(2, 6), rnd(2, 6)], 30), [B, C] = pick([[-b, -c], [-b, c]]), a = B * C;
  return FORMQ({ cat:"md-div", key:"ask", q:`${dH(a, B)}`, ...divM(a, B, { after:true }), sig:[a, B].join(), why:() => whyD(a, B) }, [rowPick("What does it ask?", [[`What times ${IN(B)} makes ${IN(a)}?`], [`What times ${IN(a)} makes ${IN(B)}?`, "Dividing undoes multiplying. What were we multiplying to get the first number?"], [`What is ${IN(a)} less ${IN(b)}?`, "That is a subtraction."]]), rowF("The answer", Fi(C, [[-C, `Check: ${mH(-C, B, -a)}. We need ${IN(a)}.`], ...slipMD(a, "/", B)]))]);
}
function mdFam(level){
  const [m, n] = twoM(() => [rnd(2, 6), rnd(2, 7)], 36), [M, N] = level === "sweet" ? [m, -n] : pick([[-m, -n], [-m, n]]), p = M * N;
  return FORMQ({ cat:"md-div", key:"fam", q:`${mH(M, N, p)}. Use it to work out these two.`, ...divM(p, N, { after:true }), sig:[M, N].join(), why:() => `Dividing undoes multiplying. ${dH(p, N, M)}, and ${dH(p, M, N)}.` }, [rowF(`${dH(p, N)}`, Fi(M, [[-M, `Check: ${mH(-M, N, -p)}. We need ${IN(p)}.`], [N, "That is the number you are dividing by."]])), rowF(`${dH(p, M)}`, Fi(N, [[-N, `Check: ${mH(M, -N, -p)}. We need ${IN(p)}.`], [M, "That is the number you are dividing by."]]))]);
}

/* ---------- several at once ---------- */
function mdFour(level){
  const g = () => pick([2, 3, 4, 5, 6, 7, 8, 9]), T = until(() => [[-g(), -g()], [g(), -g()]], z => z.every(x => absI(x[0]) !== absI(x[1])) && z[0][0] * z[0][1] !== -z[1][0] * z[1][1]), D = until(() => [[-g(), -g()], pick([[-g(), g()], [g(), -g()]])], z => z.every(x => absI(x[0]) !== absI(x[1]))), F1 = shuffle([...T.map(([a, b]) => [mH(a, b), a * b, slipMD(a, "*", b), whyM(a, b)]), ...D.map(([b, c]) => [dH(b * c, b), c, slipMD(b * c, "/", b), whyD(b * c, b)])]);
  return FORMQ({ cat:"md-neg", key:"four", q:"Work out all four.", sig:F1.map(z => z[0]).join(), why:() => F1.map(z => `${z[0].replace(/<\/span>$/, "")} = ${vs(z[1])}</span>`).join(", ") + "." }, F1.map(z => rowF(z[0], Fi(z[1], z[2]))));
}
function mdPatt(level){
  const n = -rnd(2, 6), R = [2, 1, 0, -1, -2], V = R.map(m => m === 0 ? 0 : m * n);
  return FORMQ({ cat:"md-neg", key:"patt", q:"The first number gets 1 less each time. Follow the pattern.", pic:tabH(["", "="], R.map((m, i) => [mH(m, n), i < 3 ? V[i] : "?"]), "patt"), ...wpQ({ kind:"pat", n }, { after:true, land:"x3" }), same:false, sig:String(n), why:() => `Each step has one group of ${IN(n)} fewer, so the answer goes up ${-n}: ${V.map(IN).join(", ")}.` }, [rowOrd("Each time, the answer is", [[`${-n} more`, "Look at the first three answers."], [`${-n} less`, "Look at the first three answers."]], 0), rowF(mH(-1, n), Fi(V[3], [[n, "Keep following the pattern: is it going up or down?"]])), rowF(mH(-2, n), Fi(V[4], [[2 * n, "Keep following the pattern: is it going up or down?"]]))]);
}
const sgnL = L => L.filter(v => v < 0).length % 2 ? -1 : 1, prodL = L => L.reduce((a, b) => a * b, 1), chH = (L, r) => `<span class="nw eqn">${L.map(nB).join(` ${BK["*"]} `)}${r == null ? "" : ` = ${vs(r)}`}</span>`;
function mdChain(level){
  const n = level === "mild" ? 3 : 4, L = until(() => upTo(n).map(() => pick([-1, -1, 1]) * rnd(n > 3 ? 1 : 2, n > 3 ? 5 : 6)), L => L.filter(v => v < 0).length >= 2 && absI(prodL(L)) <= (n > 3 ? 120 : 90) && L.filter(v => absI(v) === 1).length < 2), k = L.filter(v => v < 0).length, p = prodL(L);
  return FORMQ({ cat:"md-chn", key:"chain" + n, q:chH(L), ...wpQ({ kind:"chn", L, O:L.slice(1).map(() => "*") }, { after:true, land:"siz" }), sig:L.join(), why:() => `There are ${wordN(k)} negative numbers, so it turns round ${wordN(k)} times: ${sgW(p)}. ${L.map(absI).join(" × ")} = ${absI(p)}, so it is ${IN(p)}.` }, [rowF("How many times does it turn round?", Fi(k, [[n, "Only a negative number turns it round."], [n - k, "Those are the positive numbers. Count the negative ones."]])), rowF("The answer", Fi(p, [[-p, `It turns round ${wordN(k)} times. Which side of zero is that?`], [L.reduce((a, b) => a + b, 0), "That adds them."]]))]);
}
function mdMany(level){
  const k = pick([rnd(9, 24), rnd(25, 60), 99, 100, 101]), p = k % 2 ? -1 : 1, z = half();
  return z ? FORMQ({ cat:"md-chn", key:"many", q:`What do you get when you multiply ${k} factors together, and every one of them is ${IN(-1)}?`, sig:String(k), why:() => `Every factor turns it round once. ${k} is ${k % 2 ? "odd, so it ends up on the negative side" : "even, so it ends up back on the positive side"}: ${IN(p)}.` }, [rowF("The answer", Fi(p, [[-p, "Try 2 factors, 3 factors and 4 factors. What do you notice?"], [-k, "That adds them. They are multiplied."], [k, "The size stays 1: 1 × 1 × 1 is still 1."]])), rowOrd("Because it turns round", [["an even number of times", `Is ${k} even or odd?`], ["an odd number of times", `Is ${k} even or odd?`]], k % 2)])
    : FORMQ({ cat:"md-chn", key:"odd", q:"Several integers are multiplied together. None of them is 0, and the product is negative. What could be true?", sig:"odd" + k, why:() => "Each negative number turns it round once. A negative product needs an odd number of turns." }, [rowYN(`${cap(wordN(pick([1, 3, 5])))} of them are negative`.replace("One of them are", "One of them is"), true, "An odd number of turns ends on the negative side.", "It could be", "It can’t be"), rowYN(`${cap(wordN(pick([2, 4])))} of them are negative`, false, "An even number of turns ends back on the positive side.", "It could be", "It can’t be"), rowYN("All of them are negative", true, "It can be, when there is an odd number of them.", "It could be", "It can’t be")]);
}

/* ---------- rates ---------- */
const ratW = q => RAT[q.c](q).map(nbI), ratU = { temp:tmpI, lift:flI, bank:balI };
const ratMk = (level, back) => until(() => { const c = pick(["temp", "temp", "lift", "bank"]), t = rnd(2, level === "medium" ? 9 : 5), r = c === "lift" ? rnd(2, 3) : c === "bank" ? rnd(3, 9) : rnd(2, 6); return { kind:"rat", c, t:back ? -t : t, r:pick(back ? [-1, -1, 1] : [-1, -1, -1, 1]) * r, w:pick(PEOPLE) }; }, q => absI(q.t) !== absI(q.r) && absI(q.t * q.r) <= (q.c === "lift" ? 10 : 45) && q.t * q.r !== q.t + q.r);
function mdRat(level){
  const q = ratMk(level, level !== "sweet"), [t, ask] = ratW(q), v = q.t * q.r, [h1, hs] = HR[q.c];
  return FORMQ({ cat:"md-rat", key:"rat" + q.c + (q.t < 0 ? "b" : ""), q:`${t} ${ask}`, ...wpQ(q, { after:true, land:"ans" }), sig:[q.c, q.t, q.r].join(), why:() => `${q.t < 0 ? `${cap(hs)} ago are negative: ${IN(q.t)}. ` : ""}Going ${q.r < 0 ? "down" : "up"} is ${q.r < 0 ? "negative" : "positive"}: ${IN(q.r)} each ${h1}. ${mH(q.t, q.r, v)}, so it ${q.t < 0 ? "was" : "will be"} ${ratU[q.c](v)}.` },
    [rowPick("Which one says it?", [[mH(q.t, q.r)], [mH(q.t, -q.r), `It goes ${q.r < 0 ? "down" : "up"}. Which sign says that?`], [q.t < 0 ? mH(-q.t, q.r) : mH(-q.t, q.r), q.t < 0 ? `That is ${absI(q.t)} ${hs} from now.` : `That is ${absI(q.t)} ${hs} ago.`]]), rowF(q.c === "temp" ? "The temperature (°C)" : q.c === "lift" ? "The floor" : "The balance ($)", Fi(v, [[-v, q.t < 0 ? `It is going ${q.r < 0 ? "down" : "up"}, and it is 0 now. Was it ${q.r < 0 ? "higher or lower" : "lower or higher"} before?` : `Does it go up or down from 0?`], [q.t + q.r, "That adds. It happens again and again."]]))]);
}
function mdRate2(level){
  const c = pick(["temp", "tank", "sub"]), t = rnd(3, 8), r = until(() => rnd(2, 9), x => x !== t), fw = half(), v = c === "tank" || c === "sub" ? -1 : pick([-1, -1, 1]), R = v * r, T = fw ? t : -t, V = T * R, Z = { temp:[`The temperature has been changing at an even rate. It is 0°C now${fw ? `, and ${t} hours from now it will be ${tmpI(V)}` : `. ${cap(wordN(t))} hours ago it was ${tmpI(V)}`}.`, "How many degrees does it change each hour?", "each hour"], tank:[`The water in a tank goes down at an even rate. It is level with a mark now, at 0 cm${fw ? `, and in ${t} days it will be at ${IN(V)} cm` : `. ${cap(wordN(t))} days ago it was at ${IN(V)} cm`}.`, "How many centimetres does it change each day?", "each day"], sub:[`A submarine moves at an even rate. It is at sea level now, at 0 m${fw ? `, and ${t} minutes from now it will be at ${IN(V)} m` : `. ${cap(wordN(t))} minutes ago it was at ${IN(V)} m`}.`, "How many metres does it change each minute?", "each minute"] }[c];
  if(c === "sub" && !fw) return null; return FORMQ({ cat:"md-rat", key:"rate2" + c, q:`${Z[0]} ${Z[1]} Write it as an integer.`, ...divM(V, T, { after:true }), sig:[c, V, T].join(), why:() => `${fw ? "From now" : "Ago"} is ${fw ? "positive" : "negative"}, so the time is ${IN(T)}. ${dH(V, T, R)} ${Z[2]}. It goes ${R < 0 ? "down" : "up"}.` },
    [rowPick("Which one says it?", [[dH(V, T)], [dH(V, -T), `That is ${t} ${fw ? "units of time ago" : "units of time from now"}.`.replace("units of time", { temp:"hours", tank:"days", sub:"minutes" }[c])], [mH(V, T), "That multiplies. The change in all of the time has to be shared out."]]), rowF("The change " + Z[2], Fi(R, [[-R, "Is it going up or down?"], [V * T, "That multiplies them."]]))]);
}

/* ---------- something is missing ---------- */
function mdMiss(level){
  if(level === "mild" || level === "medium" && half(.4)){ const at = pick([0, 1]), [m, n] = twoM(() => [nz(-9, 9), nz(-9, 9)].map(v => absI(v) < 2 ? 3 * sgI(v) : v), 63), z = m > 0 && n > 0 ? [-m, n] : [m, n], [M, N] = z, p = M * N, x = at ? N : M; return NUMQ({ cat:"md-miss", key:"mism" + at, q:"What is the missing number?", ...wpQ({ kind:"mis", m:M, n:N, at }, { after:true, land:"who" }), calc:false, sig:[M, N, at].join(), why:() => `${dH(p, at ? M : N, x)}. Check: ${mH(M, N, p)}.` }, [Fi(x, [[-x, `Try it: ${at ? mH(M, -N, -p) : mH(-M, N, -p)}.`], [p - (at ? M : N), "That would be right for adding."], [p * (at ? M : N), "Multiplying again goes the wrong way. Divide."]])], at ? `<span class="nw eqn">${nB(M)} ${BK["*"]} @0@ = ${vs(p)}</span>` : `<span class="nw eqn">@0@ ${BK["*"]} ${nB(N)} = ${vs(p)}</span>`); }
  const at = pick([0, 1]), [b, c] = twoM(() => [nz(-9, 9), nz(-9, 9)].map(v => absI(v) < 2 ? 4 * sgI(v) : v), 63), [B, C] = b > 0 && c > 0 ? [b, -c] : [b, c], a = B * C, x = at ? B : a;
  return NUMQ({ cat:"md-miss", key:"misd" + at, q:"What is the missing number?", ...wpQ({ kind:"dvm", a, b:B, at }, { after:true, land:"who" }), calc:false, sig:[a, B, at].join(), why:() => at ? `${mH(C, B, a)}, so the missing number is ${IN(B)}. Check: ${dH(a, B, C)}.` : `Undo the division: ${mH(C, B, a)}. Check: ${dH(a, B, C)}.` }, [Fi(x, [[-x, `Try it: ${at ? dH(a, -B, -C) : dH(-a, B, -C)}.`], at ? [a * C, "Multiplying goes the wrong way here."] : [C % B === 0 ? C / B : null, "Dividing again goes the wrong way. Multiply."]])], at ? `<span class="nw eqn">${vs(a)} ${BK["/"]} @0@ = ${vs(C)}</span>` : `<span class="nw eqn">@0@ ${BK["/"]} ${nB(B)} = ${vs(C)}</span>`);
}
function mdGrid(level){
  const hard = level === "medium", Z = until(() => { const T = some(3, -9, 9, L => L.every(v => absI(v) > 1) && new Set(L.map(absI)).size === 3 && L.some(v => v < 0) && L.some(v => v > 0)), S1 = some(2, -9, 9, L => L.every(v => absI(v) > 1) && absI(L[0]) !== absI(L[1]) && L.some(v => v < 0)); return T && S1 ? { T, S:S1 } : null; }), { T, S:S1 } = Z, V = S1.map(s => T.map(t => s * t));
  if(!hard){ const H1 = [[0, 0], [1, 1], [0, 2]], l = "ABC", at = (i, j) => H1.findIndex(z => z[0] === i && z[1] === j); return FORMQ({ cat:"md-neg", key:"grid", q:"Multiply the number at the side by the number at the top.", pic:tabH([BK["*"], ...T.map(vs)], S1.map((s, i) => [s, ...T.map((t, j) => at(i, j) >= 0 ? `<b class="qm">${l[at(i, j)]}</b>` : V[i][j])])), sig:[...T, ...S1].join(), why:() => H1.map(([i, j], k) => `<b>${l[k]}</b>: ${mH(S1[i], T[j], V[i][j])}.`).join(" ") }, H1.map(([i, j], k) => rowF(`<b>${l[k]}</b>`, Fi(V[i][j], slipMD(S1[i], "*", T[j]))))); }
  const g = [[0, 1], [1, 0]]; void g; return FORMQ({ cat:"md-miss", key:"gridX", q:"Each number inside is the one at the side times the one at the top. Find the numbers that are missing.", pic:tabH([BK["*"], vs(T[0]), '<b class="qm">A</b>', vs(T[2])], [[S1[0], V[0][0], V[0][1], '<b class="qm">B</b>'], ['<b class="qm">C</b>', V[1][0], V[1][1], V[1][2]]]), sig:[...T, ...S1].join(), why:() => `<b>A</b>: ${dH(V[0][1], S1[0], T[1])}. <b>B</b>: ${mH(S1[0], T[2], V[0][2])}. <b>C</b>: ${dH(V[1][0], T[0], S1[1])}.` }, [rowF("<b>A</b>", Fi(T[1], [[-T[1], `Try it: ${mH(S1[0], -T[1], -V[0][1])}.`]])), rowF("<b>B</b>", Fi(V[0][2], slipMD(S1[0], "*", T[2]))), rowF("<b>C</b>", Fi(S1[1], [[-S1[1], `Try it: ${mH(-S1[1], T[0], -V[1][0])}.`]]))]);
}

/* ---------- say why ---------- */
function mdWhy(level){
  const [m, n] = twoM(() => [rnd(3, 12), rnd(3, 12)], 132), k = rnd(0, 3), [h, v, ok, no] = [
    [mH(-m, -n), 1, `it is the opposite of ${m} groups of ${IN(-n)}`, [[`two minus signs always make a plus`, `They don’t: ${sH(-m, "-", n, -m - n)}. That rule isn’t true for every sentence.`], [`${m} and ${n} are both positive`, "The two numbers here are negative."]]],
    [mH(m, -n), -1, `it is ${m} groups that all go to the left`, [[`${n} is more than ${m}`, "The sizes don’t decide which side of zero it is on."], ["one minus sign always makes the answer negative", `It doesn’t: ${sH(-2, "+", 9, 7)}.`]]],
    [dH(-m * n, -m), 1, `a positive number times ${IN(-m)} is negative`, [["two minus signs always make a plus", `They don’t: ${sH(-m, "-", n, -m - n)}. That rule isn’t true for every sentence.`], [`${m * n} is more than ${m}`, "The sizes don’t decide which side of zero it is on."]]],
    [dH(m * n, -m), -1, `only a negative number times ${IN(-m)} is positive`, [[`${m * n} is more than ${m}`, "The sizes don’t decide which side of zero it is on."], ["dividing always makes it less", `It doesn’t: ${dH(-12, 3, -4)}, and ${sL2(-12, -4)}.`]]]][k];
  return FORMQ({ cat:"md-neg", key:"why" + k, q:h, ...(k === 0 ? negM(-m, -n, { after:true }) : k === 1 ? grpM(m, -n, { after:true }) : divM(k === 2 ? -m * n : m * n, -m, { after:true })), sig:[k, m, n].join(), why:() => k === 0 ? whyM(-m, -n) : k === 1 ? whyM(m, -n) : whyD(k === 2 ? -m * n : m * n, -m) }, [rowSg("The answer is", v, k > 1 ? `Which number times ${IN(-m)} makes ${IN(k === 2 ? -m * n : m * n)}?` : "Think of the groups. Which side of zero do they end up on?"), rowPick("Because", [[ok], ...no])]);
}
const sL2 = (a, b) => `<span class="nw">${vs(a)} ${LT_(a, b)} ${vs(b)}</span>`;
function mdSrt(level){
  const [a, b] = until(() => [rnd(2, 9), rnd(2, 9)], z => z[0] !== z[1]), L = shuffle([[sH(-a, "-", b), "n"], [mH(-a, -b), "p"], [sH(-a, "+", -b), "n"], [sH(a, "-", -b), "p"], [dH(-a * b, -b), "p"]]).slice(0, 4); if(new Set(L.map(z => z[1])).size < 2) return null;
  return SORTQ({ cat:"md-mis", key:"srt", keep:true, sig:L.map(z => z[0]).join(), q:"Every one of these has two minus signs. Is the answer positive or negative?", ...wpQ({ kind:"srt", a, b }, { after:true, land:"when" }), nudge:"What is each minus sign doing? Is it part of a number, or does it say subtract?", why:() => `It depends on what each minus sign is doing. ${sH(-a, "-", b)} goes left twice, but ${mH(-a, -b)} turns round twice.` }, L, [["p", "Positive"], ["n", "Negative"]]);
}
function mdSame(level){
  const v = pick([-12, -24, -18, 12, 24, -36, 36]), F1 = [2, 3, 4, 6].filter(f => v % f === 0), O_ = shuffle([...F1.flatMap(f => { const g = absI(v / f); return [[mH(-f, g), -f * g], [mH(-f, -g), f * g], [mH(f, -g), -f * g]]; }), [dH(-absI(v) * 2, -2), absI(v)], [dH(absI(v) * 3, -3), -absI(v)], [dH(-absI(v) * 2, 2), -absI(v)]]), Y = O_.filter(z => z[1] === v).slice(0, 2), N = O_.filter(z => z[1] !== v).slice(0, 2); if(Y.length < 2 || N.length < 2) return null; const L = shuffle([...Y, ...N]);
  return SORTQ({ cat:"md-neg", key:"same", keep:true, sig:v + L.map(z => z[0]).join(), q:`Which of these are equal to ${IN(v)}?`, nudge:"Find the sign first, and then the size.", why:() => L.map(z => `${z[0].replace(/<\/span>$/, "")} = ${vs(z[1])}</span>`).join(", ") + "." }, L.map(z => [z[0], z[1] === v ? "s" : "d"]), [["s", "Equal"], ["d", "Not equal"]]);
}
function mdCalc(level){
  const d = half(.4), [m, n] = until(() => [rnd(21, 89), rnd(21, 89)], z => z.every(v => v % 10 > 0 && v % 10 !== 5) && z[0] !== z[1]), [M, N] = pick([[-m, n], [-m, -n], [m, -n]]), r10 = v => sgI(v) * Math.round(absI(v) / 10) * 10, p = M * N; if(d && (absI(p) < 1000 || r10(p) % r10(N))) return null; const E0 = d ? EX([p, N], "/") : EX([M, N], "*"), v = d ? M : p, a = d ? r10(p) / r10(N) : r10(M) * r10(N); if(d && (!isInt(a) || absI(a - v) > 14)) return null;
  return FORMQ({ cat:"md-neg", key:d ? "calcd" : "calcm", q:`Estimate first, then use the calculator: <span class="nw">${d ? dT(p, N) : mT(M, N)}</span>`, calc:true, keys:keysS(E0), sig:[M, N, d].join(), why:() => `${d ? dH(r10(p), r10(N), a) : mH(r10(M), r10(N), a)}, so it is about ${IN(a)}. Exactly: ${IN(v)}.` }, [rowPick("About how much is it?", [[IN(a)], [IN(-a), "Check the sign: how many times does it turn round?"], [IN(a * 10), "Count the zeros again."]]), rowF("The exact answer", Fi(v, [[-v, "Did you press the (−) key for each negative number?"]]))]);
}

/* ---------- make it ---------- */
const FPAIR = n => upTo(n).map(i => i + 1).filter(d => n % d === 0 && d * d <= n).map(d => [d, n / d]);
function mdMake(level){
  const V = [() => { const [a, b] = until(() => [rnd(2, 8), rnd(2, 8)], z => z[0] !== z[1]), x = a, y = -b; return { q:`Find two integers with a <b>product</b> of ${IN(x * y)} and a <b>sum</b> of ${IN(x + y)}.`, c:([p, q]) => p * q !== x * y ? `${mH(p, q, p * q)}.` : p + q !== x + y ? `The product is right. The sum is ${IN(p + q)}.` : true, s:[x, y], w:`${mH(x, y, x * y)}, and ${sH(x, "+", y, x + y)}.` }; },
    () => { const [a, b] = until(() => [rnd(2, 9), rnd(2, 9)], z => z[0] !== z[1]); return { q:`Find two integers with a <b>product</b> of ${a * b} and a <b>sum</b> of ${IN(-a - b)}.`, c:([p, q]) => p * q !== a * b ? `${mH(p, q, p * q)}.` : p + q !== -a - b ? `The product is right. The sum is ${IN(p + q)}.` : true, s:[-a, -b], w:`The product is positive, so they are on the same side of zero. The sum is negative, so both are negative: ${IN(-a)} and ${IN(-b)}.` }; },
    () => { const c = -rnd(3, 9); return { q:`Fill the boxes with two integers, to make it true. The <b>first</b> one has to be positive.`, c:([p, q]) => p <= 0 ? "The first one has to be positive." : q === 0 ? "You can’t divide by 0." : p % q ? `${dH(p, q)} isn’t an integer.` : p / q !== c ? `${dH(p, q, p / q)}.` : true, s:[-c * 2, -2], w:`The second one has to be negative. ${dH(-c * 2, -2, c)} works, and so do many others.`, t:`<span class="nw">@0@ ${BK["/"]} @1@ = ${vs(c)}</span>` }; }], z = pick(V)();
  return MAKEQ({ cat:"md-make", key:"make", sig:z.q, q:z.q, why:() => z.w }, z.s.map((v, i) => Fi(v, [], { al:i ? "The second integer" : "The first integer" })), z.t || "@0@ and @1@", z.c, z.s);
}
function mdPairs(level){
  const n = pick([12, 18, 20, 28, 24, 30, 16]), s = pick([-1, 1]), P = FPAIR(n), k = s < 0 ? P.reduce((a, [x, y]) => a + (x === y ? 1 : 2), 0) : 2 * P.length;
  return NUMQ({ cat:"md-make", key:"pairs", q:`How many different pairs of integers have a product of ${IN(s * n)}? A pair and the same pair the other way round only count once.`, calc:false, sig:String(s * n), why:() => `The sizes can be ${listAnd(P.map(([a, b]) => `<span class="nw">${a} × ${b}</span>`))}. ${s > 0 ? "Both are positive or both are negative, so there are two for each." : `One of the two is negative. It can be either one${n === 16 ? ", but for 4 × 4 it makes no difference" : ""}.`} That makes ${k}.` }, [Fi(k, [[P.length, s > 0 ? "Those are the positive ones. Can both be negative?" : "Either one of the two numbers can be the negative one."], [2 * k, "A pair and the same pair the other way round only count once."]])], "@0@");
}
function mdPyr(level){
  const Z = until(() => { const c = [nz(-4, 4), nz(-3, 3), nz(-4, 4)]; return { c, m:[c[0] * c[1], c[1] * c[2]], t:c[0] * c[1] * c[1] * c[2] }; }, z => z.c.filter(v => v < 0).length >= 2 && z.c.every(v => absI(v) > 1) && absI(z.c[0]) !== absI(z.c[2]) && absI(z.t) < 150), { c, m, t } = Z;
  return FORMQ({ cat:"md-miss", key:"pyr", q:"Each brick is the <b>product</b> of the two bricks under it.", pic:pyrQ([[t], [m[0], "A"], [c[0], "B", "C"]], "*"), sig:c.join(), why:() => `<b>A</b>: ${dH(t, m[0], m[1])}. <b>B</b>: ${dH(m[0], c[0], c[1])}. <b>C</b>: ${dH(m[1], c[1], c[2])}.` }, [rowF("<b>A</b>", Fi(m[1], [[-m[1], `Try it: ${mH(m[0], -m[1], -t)}.`], [t - m[0], "That would be right for adding."]])), rowF("<b>B</b>", Fi(c[1], [[-c[1], `Try it: ${mH(c[0], -c[1], -m[0])}.`], [m[0] - c[0], "That would be right for adding."]])), rowF("<b>C</b>", Fi(c[2], [[-c[2], `Try it: ${mH(c[1], -c[2], -m[1])}.`], [m[1] - c[1], "That would be right for adding."]]))]);
}
function mdCards(level){
  const L = until(() => some(5, -9, 9, z => !z.includes(0) && new Set(z.map(absI)).size === 5 && [2, 3].includes(z.filter(v => v < 0).length)), z => { const P = trip(z); return P[0][1] !== P[1][1] && P[P.length - 1][1] !== P[P.length - 2][1]; }), P = trip(L), big = half(.6), best = big ? P[0] : P[P.length - 1], top3 = L.slice().sort((a, b) => b - a).slice(0, 3);
  return MAKEQ({ cat:"md-make", key:"cards", sig:L.join() + big, q:`Choose three different cards. Make the ${big ? "greatest" : "least"} <b>product</b> you can.`, pic:`<div class="cdR">${L.map(x => `<span>${vs(x)}</span>`).join("")}</div>`, why:() => `${big ? "A great product has to be positive, so use two negative cards or none." : "The least product is negative and far from zero, so use one negative card or three."} ${chH(best[0], best[1])}.` }, best[0].map((v, i) => Fi(v, [], { al:["The first card", "The second card", "The third card"][i] })), `@0@ ${BK["*"]} @1@ ${BK["*"]} @2@`,
    V => { if(V.some(v => !L.includes(v)) || new Set(V).size < 3) return { nudge:"Use three different cards from the row." }; const p = prodL(V); return p === best[1] ? true : `${chH(V, p)}. There is a ${big ? "greater" : "lesser"} one.${big && V.slice().sort((a, b) => b - a).join() === top3.join() ? " The three greatest cards don’t always make the greatest product." : ""}`; }, best[0]);
}
const trip = L => { const o = []; for(let i = 0; i < L.length; i++) for(let j = i + 1; j < L.length; j++) for(let k = j + 1; k < L.length; k++) o.push([[L[i], L[j], L[k]], L[i] * L[j] * L[k]]); return o.sort((a, b) => b[1] - a[1]); };
function mdLett(level){
  const P = '<i class="lv">p</i>', Q0 = '<i class="lv">q</i>', B = [[`${P} × ${Q0}`, "n", "One turn: a negative number times a positive one."], [`${P} × ${P}`, "p", "Two turns: a negative number times a negative one."], [`${P} × ${P} × ${P}`, "n", "Three turns."], [`${Q0} ${MINUS} ${P}`, "p", "Taking out a negative number goes further to the right."], [`${P} ${MINUS} ${Q0}`, "n", "It starts to the left of zero and goes further left."], [`${MINUS}${P}`, "p", "The opposite of a negative number is positive."], [`${P} × ${Q0} × ${Q0}`, "n", `There is only one turn, from ${P}.`], [`${P} ÷ ${Q0}`, "n", "One turn."], [`${P} + ${Q0}`, "e", `It depends on which one is further from zero: try ${sH(-2, "+", 5)} and ${sH(-5, "+", 2)}.`]], L = shuffle([B[8], ...shuffle(B.filter(z => z[1] === "p")).slice(0, 2), ...shuffle(B.filter(z => z[1] === "n")).slice(0, 1)]);
  return SORTQ({ cat:"md-neg", key:"lett", keep:true, sig:L.map(z => z[0]).join(), q:`${P} is a negative integer, and ${Q0} is a positive integer. What do we know about each one?`, nudge:`Choose a number for ${P} and a number for ${Q0}, and try it. Then try some others.`, why:() => L.map(z => `<span class="nw">${z[0]}</span>: ${z[2]}`).join(" ") }, L.map(z => [`<span class="nw">${z[0]}</span>`, z[1]]), [["p", "Positive"], ["n", "Negative"], ["e", "Could be either"]]);
}
function mdZer(level){
  const [m, n] = twoM(() => [rnd(2, 6), rnd(2, 6)], 30);
  return FORMQ({ cat:"md-neg", key:"zer", q:`Why does ${mH(-m, -n)} have to be positive? Fill in the gaps.`, ...wpQ({ kind:"zer", m, n:-n }, { after:true, land:"must" }), sig:[m, n].join(), why:() => `${sH(n, "+", -n, 0)}, and ${mH(-m, 0, 0)}. So the two parts have to add up to 0. One of them is ${IN(-m * n)}, so the other one has to be ${m * n}.` }, [rowF(`${sH(n, "+", -n)}`, Fi(0, [[2 * n, "They are opposites."], [-2 * n, "They are opposites."]])), rowF(`So ${mH(-m, n)} and ${mH(-m, -n)} have to add up to`, Fi(0, [[-m * n, "Together they are the opposite of " + m + " groups of 0."]])), rowF(mH(-m, n), Fi(-m * n, slipMD(-m, "*", n))), rowF(`So ${mH(-m, -n)}`, Fi(m * n, [[-m * n, `Then the two would add up to ${IN(-2 * m * n)}, not 0.`]]))]);
}

/* ---------- is it right? ---------- */
const mdMis = misQ("md-mis", {
  add:() => { const [a, b] = until(() => [rnd(2, 9), rnd(2, 9)], z => z[0] !== z[1]); return { q:`${sH(-a, "-", b, a + b)}, because two negatives make a positive.`, L:[["That is only about multiplying and dividing. Here the second sign says subtract"], [`The answer should be ${IN(b - a)}`, `That puts ${b} in. It should be taken out.`], ["Two negatives never make a positive", `${mH(-a, -b, a * b)} is positive.`]], w:`Start at ${IN(-a)}, and go ${b} further to the left: ${sH(-a, "-", b, -a - b)}.`, o:wpQ({ kind:"srt", a, b }, { after:true, land:"p1" }) }; },
  sum:() => { const [a, b] = until(() => [rnd(2, 9), rnd(2, 9)], z => z[0] !== z[1]); return { q:`${mH(-a, -b, -a * b)}, because both numbers are negative.`, L:[["That is for adding. Multiplying by a negative number turns it round"], [`The answer should be ${IN(-a - b)}`, "That adds them."], ["Two negative numbers can’t be multiplied", `They can: the opposite of ${a} groups of ${IN(-b)}.`]], w:whyM(-a, -b), o:negM(-a, -b, { after:true }) }; },
  div:() => { const [b, c] = until(() => [rnd(2, 6), rnd(3, 9)], z => z[0] !== z[1]); return { q:`${dH(-b * c, -b, -c)}, because there are negative numbers in it.`, L:[[`${mH(-c, -b)} is ${b * c}, so it doesn’t go back to ${IN(-b * c)}`], [`The answer should be ${IN(-b * c + b)}`, "That is a subtraction."], [`${IN(-b * c)} can’t be shared by ${IN(-b)}`, `It asks how many groups of ${IN(-b)} make ${IN(-b * c)}.`]], w:whyD(-b * c, -b), o:divM(-b * c, -b, { after:true }) }; },
  thr:() => { const L = shuffle([-rnd(2, 4), -rnd(2, 5), -rnd(2, 5)]); if(new Set(L).size < 3) return null; const p = prodL(L); return { q:`${chH(L, -p)}, because there are lots of negative numbers.`, L:[["Three negative numbers turn it round three times, so it ends on the negative side"], ["The size is wrong", `${L.map(absI).join(" × ")} is ${absI(p)}.`], ["You can’t multiply three numbers", `You can, two at a time: ${mH(L[0], L[1], L[0] * L[1])}, and then ${mH(L[0] * L[1], L[2])}.`]], w:`${mH(L[0], L[1], L[0] * L[1])}, and ${mH(L[0] * L[1], L[2], p)}.`, o:wpQ({ kind:"chn", L, O:["*", "*"] }, { after:true, land:"siz" }) }; },
  ago:() => { const r = rnd(2, 6), t = until(() => rnd(2, 6), x => x !== r); return { q:`The temperature is falling ${degI(r)} every hour, and it is 0°C now. So ${t} hours ago it was ${tmpI(-r * t)}.`, L:[["It is falling, so before now it was warmer"], ["It should be 0°C, because it is 0°C now", "It has been falling all the time."], [`${r} × ${t} isn’t ${r * t}`, "It is. The size is right."]], w:`${t} hours ago is ${IN(-t)}, and falling is ${IN(-r)}: ${mH(-t, -r, r * t)}. It was ${tmpI(r * t)}.`, o:wpQ({ kind:"rat", c:"temp", t:-t, r:-r, w:"Mia" }, { after:true, land:"ans" }) }; },
  sq:() => { const a = rnd(3, 9); return { q:`${mH(-a, -a, -a * a)}, because it is the same negative number twice.`, L:[["It turns round twice, so it ends on the positive side"], [`The answer should be ${IN(-2 * a)}`, "That adds them."], [`${a} × ${a} isn’t ${a * a}`, "It is. The size is right."]], w:`${whyM(-a, -a)} An integer times itself is never negative.`, o:negM(-a, -a, { after:true }) }; }
}, { mild:["sum", "div", "add"], medium:["add", "thr", "ago", "sq"], spicy:["thr", "ago"] });
const ASM = AS.map(z => [nbI(z.t), z.an, nbI(z.why)]).concat([["A positive integer divided by a negative integer is negative.", "a", "Only a negative number times a negative number is positive."], ["The product of three negative integers is positive.", "n", "Three turns end on the negative side."]]);
const mdAsn = level => asnQ({ cat:"md-mis", key:"asn", q:"Is each one always true, sometimes true or never true?" }, ASM, 4);
/* =====================================================================
   ORDER OF OPERATIONS (bo) — a multiplication or a division is one
   amount, brackets say what to do first, and a fraction bar holds the
   top together. Brackets to put in (every placement that works is
   right), one line for a story, and the calculator. From Where Do the
   Brackets Go? NESA dot points 11 to 13.
   ===================================================================== */
const { derive:drB, slipsV, barWrong, styAlts, barH, lineOf, slpE, slpV, partE, firstW, notW, lvlE } = WD;
const ofE = q => EX(q.N, q.O, q.B), H1 = E => RH(E), HV = E => bkH(E, bkV(E)), whyE = E => `${RH(E)} ${workH(E)}.`, sgE = E => sgI(bkNum(bkV(E))), slipE = (E, n) => slipsV(E, n || 5).filter(z => isInt(z[0])), PHq = (E, i, j) => bkH(partE(E, i, j));
const levB = (tab, level, ok) => levI(WD, tab, level, ok);
/* the rows that a story doesn’t say, each with its reason */
const styA = (q, R) => styAlts(q, R).map(([E, h]) => [E, nbI(h).replace(/^That has (.*) only once\.$/, "There, $1 happens only once.")]);
const okTwo = q => q.kind === "two";
/* why the first part comes first, as a sentence */
const whyF = E => { const w = firstW(E, lvlE(E)[0]); return w === "the brackets say so." ? "The brackets come first." : cap(w); };
/* the first part to do, and the others that somebody might choose */
const firstRow = E => { const t = lvlE(E)[0], L = [[PHq(E, t.i, t.j)]]; for(let s = 0; s < E.N.length - 1; s++){ if(s === t.i) continue; if(lvlE(E).some(x => x.i === s && x.j === s + 1)) continue; const F = { N:E.N.slice(s, s + 2), O:[E.O[s]], B:[] }; L.push([bkH(F), notW(E, s)]); } return rowPick("What do we do first?", L.slice(0, 3)); };

function boFirst(level){
  const q = levB(1, level === "medium" ? "mild" : level, z => okTwo(z) && z.O.some(o => "*/".includes(o)) && lvlE(EX(z.N, z.O)).length === 1), E = EX(q.N, q.O);
  return FORMQ({ cat:"bo-first", key:"first", q:`<span class="bigE">${RH(E)}</span>`, ...wdQ(q, { after:true, land:"v0" }), sig:bkT(E), why:() => `${whyF(E)} ${whyE(E)}` }, [firstRow(E), rowF("The answer", Fi(bkV(E), slipE(E)))]);
}
function boTwo(level){
  const q = levB(1, level, okTwo), R = drB(q);
  return FORMQ({ cat:"bo-first", key:"two", q:"The same numbers, with and without brackets.", ...wdQ(q, { after:true, land:"v1" }), sig:bkT(R.E1), why:() => `${whyE(R.E0)} With the brackets: ${whyE(R.E1)}` }, [rowF(RH(R.E0), Fi(R.X0, slipE(R.E0)), { full:true }), rowF(RH(R.E1), Fi(R.X1, slipE(R.E1)), { full:true })]);
}
/* a longer row to work out: 4 numbers, or 3 */
const rowE = (n, B, o) => until(() => { const O = upTo(n - 1).map(() => pick(o.ops || ["+", "-", "*", "*"])), N = upTo(n).map(() => nz(-9, 9)); if(half(.35)){ const k = rnd(0, n - 2); O[k] = "/"; N[k] = nz(-6, 6) * N[k + 1]; } return EX(N, O, B); }, E => { const v = bkV(E), A = E.N.map(absI), J = bkJoins(E); return isInt(v) && v && absI(v) <= (o.mx || 60) && A.every(a => a > 1 && a < 37) && new Set(A).size === n && E.N.filter(x => x < 0).length >= 1 && E.N.filter(x => x < 0).length <= 2 && J.every(t => isInt(t.v) && t.v && absI(t.v) < 100) && new Set(E.O).size > 1 && E.O.some(x => "*/".includes(x)) && (!E.B.length || E.B.every((b, m) => bkNeed(E, m) && !bkEq(bkV(EX(E.N, E.O, E.B.filter((c, i) => i !== m))), v))) && slipE(E).length > 1; });
function boVal(level){
  const E = level === "sweet" ? rowE(3, [], { mx:40 }) : level === "mild" ? rowE(4, pick([[], [[0, 1]], [[1, 2]], [[2, 3]]]), {}) : level === "medium" ? rowE(4, pick([[[0, 1], [0, 2]], [[1, 2], [1, 3]], [[2, 3], [1, 3]], [[1, 2], [0, 2]]]), { mx:90 }) : rowE(5, pick([[[0, 1], [3, 4]], [[1, 2], [3, 4]], [[1, 3]], [[2, 3], [1, 3]]]), { mx:120 }); if(!E) return null;
  return NUMQ({ cat:"bo-first", key:"val" + E.N.length + (E.B.length || ""), q:E.B.length > 1 && E.B[0][0] !== undefined && E.B.some(b => E.B.some(c => c !== b && c[0] <= b[0] && c[1] >= b[1])) ? "What is the answer? Start with the inside brackets." : "What is the answer?", calc:false, sig:bkT(E), why:() => `${whyF(E)} ${whyE(E)}` }, [Fi(bkV(E), slipE(E))], `${RH(E)} = @0@`);
}

/* ---------- where do the brackets go? ---------- */
function boPut(level){
  let E, t, sol, q = null, mx = 1;
  if(level === "sweet" || level === "mild" && half(.3)){ q = levB(1, level, z => okTwo(z) && absI(drB(z).X1) < 60); const R = drB(q); E = R.E0; t = R.X1; sol = [q.b]; }
  else { q = levB(1, level === "spicy" ? "spicy" : "medium", z => z.kind === "tar" && z.sol.length === (level === "spicy" ? 2 : 1)); if(!q) return null; E = EX(q.N, q.O); t = q.t; sol = q.sol; mx = level === "spicy" ? 2 : 1; }
  const v0 = bkV(E); return BRKQ({ cat:"bo-put", key:"put" + E.N.length + mx, q:`Put brackets in, to make ${IN(t)}.${mx > 1 ? " You may need two pairs." : ""}`, ...(level === "sweet" ? wdQ(q, { after:true, land:"v1" }) : {}), why:() => `Without brackets it makes ${IN(v0)}. ${RH(EX(E.N, E.O, sol))} ${workH(EX(E.N, E.O, sol))}.` }, { E, mx, sol, chk:(B, F, v) => bkEq(v, t) ? true : `${bkH(F, v)}.` });
}
function boGreat(level){
  const big = half(.6), Z = until(() => { const E = rowE(4, [], { mx:80 }); if(!E) return null; const P = bkPlaces(4, 1).map(B => [B, bkV(EX(E.N, E.O, B))]); if(!P.every(z => isInt(z[1]))) return null; P.sort((a, b) => big ? b[1] - a[1] : a[1] - b[1]); return P[0][0].length && P[0][1] !== P[1][1] && absI(P[0][1]) < 150 ? { E, B:P[0][0], v:P[0][1] } : null; }); if(!Z) return null;
  return BRKQ({ cat:"bo-put", key:"great", q:`Put in <b>one</b> pair of brackets, to make the ${big ? "greatest" : "least"} number you can.`, sig:bkT(Z.E) + big, why:() => `${RH(EX(Z.E.N, Z.E.O, Z.B))} ${workH(EX(Z.E.N, Z.E.O, Z.B))}.` }, { E:Z.E, mx:1, sol:Z.B, chk:(B, F, v) => bkEq(v, Z.v) ? true : `${bkH(F, v)}. There is a ${big ? "greater" : "lesser"} one.` });
}
function boNeed(level){
  const n = level === "sweet" ? 3 : 4, mk = need => until(() => { const E = rowE0(n); if(!E) return null; const B = pick(bkPlaces(n, 1).filter(b => b.length)); return EX(E.N, E.O, B); }, E => { const v = bkV(E), w = bkV(EX(E.N, E.O)); return isInt(v) && isInt(w) && bkNeed(E, 0) === need && bkEq(v, w) !== need && absI(v) < 200 && !(E.B[0][1] - E.B[0][0] > 1 && level === "sweet"); });
  const k = pick([[true, true, false], [true, false, false], level === "sweet" ? [true, true, false] : [true, false, true]]), L = shuffle(k.map(mk)); if(L.some(z => !z)) return null;
  return SORTQ({ cat:"bo-need", key:"need", keep:true, sig:L.map(bkT).join("|"), q:"Do the brackets change the answer, or could you leave them out?", nudge:"What would you do first if the brackets weren’t there?", why:() => L.map(E => { const w = bkV(EX(E.N, E.O)), v = bkV(E); return bkEq(w, v) ? `${RH(E)} makes ${IN(v)} with the brackets, and without them as well.` : `${bkH(E, v)}, but without the brackets it makes ${IN(w)}.`; }).join(" ") }, L.map(E => [RH(E), bkNeed(E, 0) ? "y" : "n"]), [["y", "They change it"], ["n", "Leave them out"]]);
}
const rowE0 = n => { const O = upTo(n - 1).map(() => pick(["+", "-", "*", "+", "-"])), N = upTo(n).map(() => nz(-8, 9)), A = N.map(absI); return A.includes(1) || new Set(A).size < n || N.filter(v => v < 0).length > 1 || !O.some(o => o !== "*") ? null : EX(N, O); };

/* ---------- the fraction bar ---------- */
const barL = (level, ok) => levB(2, level, z => z.kind === "bar" && (!ok || ok(z)));
const whyB = (q, R) => { const p = (T, w) => T.N.length > 1 ? `The ${w} is ${bkH(T, bkV(T))}. ` : ""; return `${p(q.T, "top")}${p(q.D, "bottom")}${sH(bkNum(R.t), "/", bkNum(R.d), bkNum(R.f))}.${q.pre ? ` Then ${sH(q.pre[0], q.pre[1], bkNum(R.f), bkNum(R.X))}.` : ""}`; };
const slipB = (q, R) => [...barWrong(q, R).map(([E, h]) => [bkNum(bkV(E)), h]), ...slipE(R.E), [R.t && bkNum(R.t), "That is only the top. Now divide it."]].filter(z => isInt(z[0]) && !bkEq(z[0], R.X));
function boBar(level){
  const q = level === "spicy" ? barL("spicy") : level === "medium" ? levI(WD, 2, "spicy", z => z.kind === "bar" && !!z.pre) : barL(level), R = drB(q);
  return NUMQ({ cat:"bo-bar", key:"bar" + (q.pre ? "p" : q.D.N.length), q:"What is the answer?", ...wdQ(Object.assign({}, q, { wr:false }), lowL(level) ? { start:"say", stop:"say", help:["say"], land:"ans" } : { after:true, land:"ans" }), calc:false, sig:bkT(R.E), why:() => whyB(q, R) }, [Fi(bkNum(R.X), slipB(q, R))], `${barH(q)} = @0@`);
}
function boLine(level){
  const q = barL(level === "sweet" ? "sweet" : "mild"), R = drB(q);
  return CH({ cat:"bo-bar", key:"line", q:`Which one is the same as ${barH(q)}?`, ...wdQ(q, { after:true, land:"lin" }), sig:bkT(R.E), why:() => `The bar holds the ${q.T.N.length > 1 ? q.D.N.length > 1 ? "top together, and it holds the bottom" : "top" : "bottom"} together. On one line, brackets have to do that: ${RH(R.E)}.` }, [[RH(R.E)], ...barWrong(q, R).map(([E, h]) => [RH(E), h])]);
}
const mset = N => N.slice().sort((a, b) => a - b).join();
function boRow(level){
  const q = level === "spicy" ? levI(WD, 2, "spicy", z => z.kind === "bar" && !!z.pre) : barL("medium"), R = drB(q), K = [...new Set(R.E.N)].sort((a, b) => a - b);
  return ROWQ({ cat:"bo-bar", key:"row", q:`Write ${barH(q)} on one line. Use ÷, and put in the brackets that it needs.`, ...wdQ(q, { after:true, land:"ans" }), why:() => `The bar holds the ${q.T.N.length > 1 ? q.D.N.length > 1 ? "top together, and it holds the bottom" : "top" : "bottom"} together: ${RH(R.E)}.` },
    { sol:R.E, keys:K, chk:(E, v) => { if(mset(E.N) !== mset(R.E.N)) return { nudge:"Use the same numbers that are in the fraction, with their signs." }; if(!E.O.includes("/")) return { nudge:"Use ÷ for the fraction bar." }; return bkEq(v, R.X) ? true : `${bkH(E, v)}, but the fraction makes ${bkVH(R.X)}.`; } });
}
function boRev(level){
  const q = levB(2, "spicy", z => z.kind === "rev"), R = drB(q), [a, b, c] = q.E.N, o = q.E.O[0], one = v => EX([v], []), F2 = (T, D, pre) => frcH(T, D, pre), ab = EX([a, b], [o]);
  const L = q.f === 0 ? [[F2(ab, one(c))], [F2(one(b), one(c), [a, o]), `There only ${IN(b)} is divided.`], [F2(one(c), ab), "That is upside down."]] : q.f === 1 ? [[F2(one(b), one(c), [a, o])], [F2(ab, one(c)), "There the whole top is divided. That needs brackets on one line."], [F2(one(c), one(b), [a, o]), "That is upside down."]] : [[F2(one(a), EX([b, c], ["*"]))], [F2(EX([a, c], ["*"]), one(b)), `There ${IN(a)} is multiplied by ${IN(c)}. We divide by all of ${sH(b, "*", c)}.`], [F2(EX([b, c], ["*"]), one(a)), "That is upside down."]];
  return CH({ cat:"bo-bar", key:"rev", q:`Which fraction is the same as ${RH(q.E)}?`, ...wdQ(q, { after:true, land:"ans" }), sig:bkT(q.E), why:() => q.f === 0 ? `The brackets hold ${bkH(ab)} together, so all of it goes on the top.` : q.f === 1 ? `There are no brackets, so only ${IN(b)} is divided by ${IN(c)}.` : `The brackets hold ${sH(b, "*", c)} together, so all of it goes under the bar.` }, L);
}

/* ---------- one line for a story ---------- */
const styL = (level, f) => levI(WD, 3, level, z => z.kind === "sty" && f.includes(z.f) && styAlts(z, drB(z)).slice(0, 2).every(a => !bkEq(bkV(a[0]), drB(z).X)));
const styU = (q, R) => { const u = q.f === "evr" ? "The change" : q.f === "avg" ? "The mean" : "The answer", s = { temp:" (°C)", bank:" ($)", sea:" (m)", lift:"", game:" (points)" }[q.c]; return u + s; };
function boSto(level){
  const f = { sweet:["onc"], mild:["evr"], medium:["mix"], spicy:["mix"] }[level], q = styL(level === "spicy" ? "med" : level, f); if(!q) return null; const R = drB(q), A = styA(q, R);
  return FORMQ({ cat:"bo-sto", key:"sto" + q.f, q:nbI(`${R.say} ${R.ask}`), ...wdQ(q, { after:true, land:"val" }), sig:bkT(R.E) + q.c, why:() => `${cap(nbI(styW(q, R)))}: ${whyE(R.E)}` }, [rowPick("Which one says it?", [[RH(R.E)], ...A.slice(0, 2).map(([E, h]) => [RH(E), h])]), rowF(styU(q, R), Fi(bkNum(R.X), [...A.map(([E, h]) => [bkNum(bkV(E)), h]), ...slipE(R.E, 3)].filter(z => isInt(z[0]) && z[0] !== R.X)))]);
}
const stIs = R => /points/.test(R.W.st) ? "are" : "is";
const styW = (q, R) => q.f === "onc" ? `${R.W.ev} happens ${q.n} times, and ${R.W.st} ${stIs(R)} there only once` : q.f === "evr" ? `the brackets hold what happens every ${R.W.tm}` : q.f === "mix" ? `the brackets hold what happens every ${R.W.tm}, and ${R.W.st} ${stIs(R)} there only once` : "the brackets hold the total, and then it is shared out";
function boMean(level){
  const q = styL("med", ["avg"]); if(!q) return null; const R = drB(q), A = styA(q, R), k = q.L.length, tot = q.L.reduce((a, b) => a + b, 0);
  return FORMQ({ cat:"bo-sto", key:"mean", q:nbI(`${R.say} ${R.ask}`), ...wdQ(q, { after:true, land:"val" }), sig:q.L.join(), why:() => `The total is ${IN(tot)}, and there are ${wordN(k)} numbers: ${sH(tot, "/", k, tot / k)}.` }, [rowPick("Which one says it?", [[RH(R.E)], ...A.slice(0, 2).map(([E, h]) => [RH(E), h])]), rowF(styU(q, R), Fi(tot / k, [[tot, "That is the total. Share it out equally."], [-tot / k, "Which side of zero is the total?"], [bkV(A[0][0]), A[0][1]]].filter(z => isInt(z[0]))))]);
}
function boWrite(level){
  const q = styL(level === "spicy" ? "med" : pick(["mild", "med", "sweet"]), level === "spicy" ? ["mix"] : ["evr", "onc", "mix"]); if(!q) return null; const R = drB(q), A = styA(q, R), S0 = q.f === "onc" ? [q.s, q.n, q.r] : q.f === "evr" ? [q.a, q.b, q.n] : [q.s, q.n, q.a, q.b], ab = new Set(S0.map(absI)), K = [...new Set(q.f === "onc" ? [q.s, q.n, q.r, absI(q.r)] : S0)].sort((a, b) => a - b);
  return ROWQ({ cat:"bo-sto", key:"write" + q.f, q:nbI(`${R.say} ${R.ask}`) + " Write it on one line. Don’t work it out.", ...wdQ(q, { after:true, land:"val" }), sig:bkT(R.E) + q.c, why:() => `${cap(nbI(styW(q, R)))}: ${RH(R.E)}, which is ${bkVH(R.X)}.` },
    { sol:R.E, keys:K, chk:(E, v) => { const M = new Set(E.N.map(absI)); if(E.N.length < 2) return { nudge:"That is only one number. Write what happens as well." }; if([...M].some(x => !ab.has(x))) return { nudge:`Use the numbers in the story: ${listAnd([...ab].map(x => vs(x)))}.` }; const a = A.find(z => bkEq(bkV(z[0]), v)); if(bkEq(v, R.X)) return M.size === ab.size ? true : { nudge:`Use all of the numbers in the story: ${listAnd([...ab].map(x => vs(x)))}.` }; return `${bkH(E, v)}. ${a ? a[1] : "What happens once, and what happens every time?"}`; } });
}
function boFit(level){
  const q = levB(3, "spicy", z => z.kind === "fit"), R = drB(q), ev = q.f === "evr", ch = [[nbI(ev ? R.F.e : R.F.o)], [nbI(ev ? R.F.o : R.F.e), `That is ${RH(ev ? R.Eo : R.Ee)}.`], [nbI(R.F.p), `That is ${RH(R.Ep)}: everything happens once.`]];
  return CH({ cat:"bo-sto", key:"fit" + q.f, q:`Which story goes with ${RH(R.E)}?`, ...wdQ(q, { after:true, land:"wch" }), sig:bkT(R.E) + q.c, why:() => ev ? `The brackets hold what happens every time, and it happens ${q.n} times.` : `Without brackets, only ${sH(q.b, "*", q.n)} happens again and again. The ${q.a} is there once.` }, ch);
}

/* ---------- estimate, and the calculator ---------- */
function boRough(level){
  const q = levB(4, "sweet", z => z.kind === "cal" && z.form === "m"), R = drB(q), r = R.r, E = R.E;
  return FORMQ({ cat:"bo-cal", key:"rough", q:`Don’t work it out exactly: ${RH(E)}`, ...wdQ(q, { after:true, land:"rg" }), sig:bkT(E), why:() => `The brackets make about ${bkVH(bkV(partE(R.RE, 0, 1)))}. So it is about ${bkH(R.RE, r)}.` }, [rowSg("The answer is", bkNum(R.X), "Do the brackets first. Which side of zero are they?"), rowPick("About how much is it?", [[IN(r)], [IN(-r), "Check the sign of each part."], [IN(r * 10), "Count the zeros again."], [IN(bkNum(bkV(EX(q.R, q.O)))), "That is without the brackets."]].slice(0, 3))]);
}
function boCal(level){
  const q = levB(4, level === "spicy" ? "med" : level === "medium" ? "med" : "mild", z => z.kind === "cal" && z.form !== "m" && (level !== "spicy" || z.form === "d")), R = drB(q), E = R.E, r = R.r;
  return FORMQ({ cat:"bo-cal", key:"cal" + q.form, q:`Estimate first, then use the calculator: ${R.h}`, calc:true, keys:keysS(E), ...wdQ(q, { after:true, land:"rg" }), sig:bkT(E), why:() => `It is about ${R.rh} = ${IN(r)}. The keys need the brackets that the bar stands for: ${RH(E)} = ${IN(R.X)}.` }, [rowPick("About how much is it?", [[IN(r)], [IN(-r), "Check the sign of the top, and then of the bottom."], [IN(r * 10), "Count the zeros again."]]), rowF("The exact answer", Fi(R.X, [[-R.X, "Check each (−)."], [bkNum(R.t2), "That is only the top. Now divide it."], [isInt(bkNum(bkV(R.E0))) ? bkV(R.E0) : null, "That is without brackets round the top."]]))]);
}
function boKeys(level){
  const q = levB(4, "mild", z => z.kind === "cal" && z.form === "b"), R = drB(q), E = R.E, i = q.N[0] < 0 ? 0 : 2, W = { N:q.N.map((v, j) => j === i ? -v : v), O:q.O, B:q.B }; if(q.N[i] > 0) return null;
  return CH({ cat:"bo-cal", key:"keys", q:`Which keys work out ${R.h}?`, ...wdQ(q, { after:true, land:"ky" }), sig:bkT(E), why:() => `The bar holds the top together, so the keys need brackets round it. The (−) key makes a number negative.` }, [[keysH_(E)], [keysH_(EX(q.N, q.O)), `With no brackets, only ${IN(q.N[1])} is divided by ${IN(q.N[2])}.`], [keysH_(W), `There is no (−) in front of ${absI(q.N[i])}.`]]);
}
function boSlp(level){
  const q = levB(4, "spicy", z => z.kind === "slp"), R = drB(q), bad = slpV(q, q.s), i = q.N[0] < 0 ? 0 : 2, O2 = q.s === "no" ? "ng" : "no", t = R.X;
  return FORMQ({ cat:"bo-cal", key:"slp", q:`Someone worked out ${R.h} on a calculator. It says ${IN(bad)}.`, calc:true, keys:keysS(R.E), ...wdQ(q, { after:true, land:"ky" }), sig:bkT(R.E) + q.s, why:() => `${q.s === "no" ? `With no brackets, only ${IN(q.N[1])} is divided: ${bkH(slpE(q, "no"), bad)}.` : `Without the (−) in front of ${absI(q.N[i])}, it is ${bkH(slpE(q, "ng"), bad)}.`} It should be ${bkH(R.E, t)}.` },
    [rowPick("What did they leave out?", [[q.s === "no" ? "the brackets" : `the (−) in front of ${absI(q.N[i])}`], [O2 === "no" ? "the brackets" : `the (−) in front of ${absI(q.N[i])}`, `That would make ${bkVH(slpV(q, O2))}.`], ["nothing: it is right", "Estimate it. Can that be right?"]]), rowF("What should it say?", Fi(t, [[bad, "That is what it says now."], [-t, "Check each (−)."], [slpV(q, O2), "Check the brackets, and every (−)."]]))]);
}

/* ---------- make a number, and find one ---------- */
function boMakeN(level){
  const Z = until(() => { const n = 3, E = rowE(n, pick([[], [[0, 1]], [[1, 2]]]), { mx:60 }); return E; }, E => absI(bkV(E)) > 9 && !E.N.includes(bkV(E))); if(!Z) return null; const t = bkV(Z), K = Z.N.slice().sort((a, b) => a - b);
  return ROWQ({ cat:"bo-make", key:"make", q:`Use ${listAnd(K.map(IN))} <b>once each</b>, to make ${IN(t)}. You can use +, −, ×, ÷ and brackets.`, sig:K.join() + t, why:() => `${bkH(Z, t)}. There may be other ways.` }, { sol:Z, keys:K, chk:(E, v) => mset(E.N) !== mset(K) ? { nudge:`Use each of the numbers once: ${listAnd(K.map(IN))}.` } : bkEq(v, t) ? true : `${bkH(E, v)}.` });
}
function boMissN(level){
  const f = rnd(0, 3), Z = until(() => { const a = nz(-12, 12), b = pick([-6, -5, -4, -3, -2, 2, 3, 4, 5, 6]), x = nz(-9, 9), v = f === 0 ? a + b * x : f === 1 ? (a + x) * b : f === 2 ? a - b * x : (x + a) / b; return { a, b, x, v }; }, z => isInt(z.v) && z.v && absI(z.x) > 1 && absI(z.a) > 1 && new Set([z.a, z.b, z.x, z.v].map(absI)).size === 4 && absI(z.v) < 70 && [z.a, z.b, z.v].some(v => v < 0) && (f !== 1 && f !== 3 || z.a + z.x)), { a, b, x, v } = Z, X = "@0@";
  const tpl = f === 0 ? `${vs(a)} + ${nB(b)} × ${X} = ${vs(v)}` : f === 1 ? `(${vs(a)} + ${X}) × ${nB(b)} = ${vs(v)}` : f === 2 ? `${vs(a)} ${MINUS} ${nB(b)} × ${X} = ${vs(v)}` : `(${X} + ${nB(a)}) ÷ ${nB(b)} = ${vs(v)}`, sol = f === 0 ? EX([a, b, x], ["+", "*"]) : f === 1 ? EX([a, x, b], ["+", "*"], [[0, 1]]) : f === 2 ? EX([a, b, x], ["-", "*"]) : EX([x, a, b], ["+", "/"], [[0, 1]]);
  const w = f === 0 ? `${sH(b, "*", x)} has to make ${sH(v, "-", a, v - a)}. Then ${sH(v - a, "/", b, x)}.` : f === 1 ? `The brackets have to make ${sH(v, "/", b, v / b)}. Then ${sH(v / b, "-", a, x)}.` : f === 2 ? `${sH(b, "*", x)} has to make ${sH(a, "-", v, a - v)}. Then ${sH(a - v, "/", b, x)}.` : `The brackets have to make ${sH(v, "*", b, v * b)}. Then ${sH(v * b, "-", a, x)}.`;
  return NUMQ({ cat:"bo-make", key:"miss" + f, q:"What is the missing number?", calc:false, sig:bkT(sol), why:() => `Work backwards. ${w} Check: ${bkH(sol, v)}.` }, [Fi(x, [[-x, "Put it in, and check the sign."], [f === 0 ? v - a : f === 1 ? v / b : f === 2 ? a - v : v * b, f % 2 ? "That is what the brackets make. Go one step further back." : `That is what ${IN(b)} times the number has to make. Go one step further back.`]])], `<span class="nw eqn">${tpl}</span>`);
}

/* ---------- is it right? ---------- */
const boMis = misQ("bo-mis", {
  left:() => { const [a, b, c] = until(() => [-rnd(2, 9), rnd(2, 6), -rnd(2, 5)], z => new Set(z.map(absI)).size === 3 && z[0] + z[1] && z[0] + z[1] * z[2]), E = EX([a, b, c], ["+", "*"]), F = EX([a, b, c], ["+", "*"], [[0, 1]]); return { q:`${bkH(E, bkV(F))}, because we go from left to right.`, L:[[`${sH(b, "*", c)} is one amount, so it comes before the adding`], [`${sH(a, "+", b)} isn’t ${IN(a + b)}`, "It is. But it isn’t the first part to do."], ["Nothing. We always go from left to right", "Only when the signs are all + and −, or all × and ÷."]], w:whyE(E), o:wdQ({ kind:"two", N:[a, b, c], O:["+", "*"], b:[0, 1] }, { after:true, land:"v0" }) }; },
  bar:() => { const [a, b, c] = until(() => { const c = rnd(2, 5), b = c * rnd(2, 5), a = -c * rnd(2, 9); return [a, b, c]; }, z => new Set(z.map(absI)).size === 3 && z[0] + z[1]), T = EX([a, b], ["+"]), D = EX([c], []); return { q:`${frcH(T, D)} = ${IN(a + b / c)}, because ${sH(b, "/", c, b / c)} and ${sH(a, "+", b / c, a + b / c)}.`, L:[["The bar holds the top together, so all of it is divided"], [`${sH(b, "/", c)} isn’t ${b / c}`, `It is. But the bar goes under ${IN(a)} as well.`], ["The top has to be divided by itself", "The top is divided by the bottom."]], w:`The top is ${sH(a, "+", b, a + b)}. ${sH(a + b, "/", c, (a + b) / c)}.`, o:wdQ({ kind:"bar", T, D, wr:false, pre:null }, { after:true, land:"ans" }) }; },
  add:() => { const [a, b, c] = until(() => [rnd(3, 9), rnd(4, 12), rnd(2, 6)], z => new Set(z).size === 3 && z[0] - z[1] + z[2]), E = EX([a, b, c], ["-", "+"]), F = EX([a, b, c], ["-", "+"], [[1, 2]]); return { q:`${bkH(E, bkV(F))}, because we add before we subtract.`, L:[["With + and −, we go from left to right"], [`${sH(b, "+", c)} isn’t ${b + c}`, "It is. But it isn’t the first part to do."], ["We subtract before we add, every time", `Not every time. In ${sH(2, "+", 5)} − 3 the adding comes first, because it is on the left.`]], w:whyE(E), o:wdQ({ kind:"two", N:[a, b, c], O:["-", "+"], b:[1, 2] }, { after:true, land:"v0" }) }; },
  mul:() => { const [a, b, c] = until(() => { const b = rnd(2, 4), c = rnd(2, 4), k = rnd(1, 3); return [-b * c * k, b, c]; }, z => new Set(z.map(absI)).size === 3), E = EX([a, b, c], ["/", "*"]), F = EX([a, b, c], ["/", "*"], [[1, 2]]); return { q:`${bkH(E, bkV(F))}, because we multiply before we divide.`, L:[["With × and ÷, we go from left to right"], [`${sH(b, "*", c)} isn’t ${b * c}`, "It is. But it isn’t the first part to do."], ["We divide before we multiply, every time", "Not every time. We do the one on the left first."]], w:whyE(E), o:wdQ({ kind:"two", N:[a, b, c], O:["/", "*"], b:[1, 2] }, { after:true, land:"v0" }) }; },
  off:() => { const [a, b, c] = until(() => [rnd(3, 12), rnd(4, 12), rnd(2, 6)], z => new Set(z).size === 3 && z[0] - z[1] - z[2] && z[0] - z[1] + z[2]), E = EX([a, b, c], ["-", "-"], [[1, 2]]), F = EX([a, b, c], ["-", "-"]); return { q:`${RH(E)} is the same as ${RH(F)}. The brackets make no difference.`, L:[[`The brackets take ${b} less ${c} away, not ${b} and then ${c} as well`], ["You have to do the first subtraction first", "Not here: the brackets say what comes first."], ["Brackets always change the answer", `Not always: ${RH(EX([a, b, c], ["+", "+"], [[1, 2]]))} doesn’t need them.`]], w:`${bkH(E, bkV(E))}, but ${bkH(F, bkV(F))}.`, o:wdQ({ kind:"two", N:[a, b, c], O:["-", "-"], b:[1, 2] }, { after:true, land:"v1" }) }; },
  mean:() => { const L = until(() => [-rnd(2, 9), rnd(2, 7), -rnd(3, 9)], z => { const t = z.reduce((a, b) => a + b, 0); return t && t % 3 === 0 && z[2] % 3 === 0 && new Set(z.map(absI)).size === 3; }), t = L.reduce((a, b) => a + b, 0), E = EX(L.concat(3), ["+", "+", "/"]); return { q:`The mean of ${listAnd(L.map(IN))} is ${RH(E)} = ${IN(bkV(E))}.`, L:[[`Without brackets, only ${IN(L[2])} is divided by 3`], ["We should divide by 2", "There are three numbers."], ["The mean can’t be negative", "It can. It is somewhere between the least number and the greatest."]], w:`${RH(EX(L.concat(3), ["+", "+", "/"], [[0, 2]]))}: the total is ${IN(t)}, and ${sH(t, "/", 3, t / 3)}.` }; }
}, { sweet:["left", "bar"], mild:["add", "mul", "left", "bar"], medium:["off", "mean", "mul", "add"], spicy:["off", "mean"] });
const AL = ['<i class="lv">a</i>', '<i class="lv">b</i>', '<i class="lv">c</i>'], lE = t => `<span class="nw">${t.replace(/[abc]/g, m => AL["abc".indexOf(m)]).replace(/-/g, MINUS)}</span>`;
const ASB = [["Putting brackets in changes the answer.", "s", "It does when it changes which part comes first."], [`Brackets round a multiplication, such as ${RH(EX([5, 2, 3], ["+", "*"], [[1, 2]]))}, can be left out when the rest is adding.`, "a", "The multiplication is one amount already."], ["We have to add before we subtract.", "n", "With + and −, we go from left to right."], ["We have to multiply before we divide.", "n", "With × and ÷, we go from left to right."], [`${lE("a - (b - c)")} is the same as ${lE("a - b + c")}.`, "a", "It takes away too much, so the extra goes back on."], [`${lE("a - (b + c)")} is the same as ${lE("a - b + c")}.`, "s", `Only when ${lE("c")} is 0.`], [`${lE("a + (b - c)")} is the same as ${lE("a + b - c")}.`, "a", "The same amounts go in and come out."], [`${lE("(a + b) × c")} is the same as ${lE("a + b × c")}.`, "s", `Only when ${lE("c")} is 1, or ${lE("a")} is 0.`], ["In a fraction with a sum on the top, only the last number is divided.", "n", "The bar holds all of the top together."], ["A row with only + and − is done from left to right.", "a", "There is no part that is one amount already."], ["Brackets round only one number, such as (−3), change the answer.", "n", "They only show which number the minus belongs to."]];
const boAsn = level => asnQ({ cat:"bo-mis", key:"asn", q:"Is each one always true, sometimes true or never true?" }, ASB, 4);
/* =====================================================================
   ONLY IN MIXED (mx) — integers in other parts of the syllabus: points
   on the number plane, number patterns, the mean and the range, a rule
   and its table, substituting, profit and loss, and equations.
   ===================================================================== */
const ptI = (x, y) => `<span class="nw">(${vs(x)}, ${vs(y)})</span>`, lvI = t => `<i class="lv">${t}</i>`;
const F2xy = (x, y, sx, sy) => [Fi(x, sx, { al:"The x-coordinate" }), Fi(y, sy, { al:"The y-coordinate" })];
function mxPln(level){
  const [x, y, a, b] = until(() => { const x = nz(-5, 5), y = nz(-4, 4), a = nz(-8, 8), b = nz(-7, 7); return [x, y, a, b]; }, ([x, y, a, b]) => absI(a) > 2 && absI(b) > 1 && x + a >= -6 && x + a <= 6 && y + b >= -5 && y + b <= 5 && (sgI(x) !== sgI(x + a) || sgI(y) !== sgI(y + b)) && x + a !== y + b && x !== y && x + a && y + b), X = x + a, Y = y + b, wx = `${absI(a)} to the ${a < 0 ? "left" : "right"}`, wy = `${absI(b)} ${b < 0 ? "down" : "up"}`, base = { win:[-6, 6, -6, 6], sq:21, xe:2, ye:2 };
  if(level === "medium" || level === "mild" && half(.5)) return NUMQ({ cat:"mx-pln", key:"back", q:`A point moves ${wx} and ${wy}. Now it is at ${ptI(X, Y)}. Where was it before?`, pic:planeSVG(Object.assign({}, base, { pts:[[X, Y, "now", PLN.purple, X > 3 ? -9 : 9, Y > 3 ? 18 : -7]], aria:`A number plane with a point at (${X}, ${Y})` })), calc:false, sig:[x, y, a, b].join(), why:() => `Go back: ${sH(X, a < 0 ? "+" : "-", absI(a), x)}, and ${sH(Y, b < 0 ? "+" : "-", absI(b), y)}. It was at ${ptI(x, y)}.` }, F2xy(x, y, [[X + a, "Go back the other way."], [y, "The x-coordinate comes first."]], [[Y + b, "Go back the other way."], [x, "The y-coordinate comes second."]]), "( @0@ , @1@ )");
  return NUMQ({ cat:"mx-pln", key:"move", q:`<b>P</b> is at ${ptI(x, y)}. It moves ${wx} and ${wy}. Where is it now?`, pic:planeSVG(Object.assign({}, base, { pts:[[x, y, "P", PLN.purple, x > 3 ? -9 : 9, y > 3 ? 18 : -7]], aria:`A number plane with P at (${x}, ${y})` })), calc:false, sig:[x, y, a, b].join(), why:() => `Left and right changes the first number: ${sH(x, a < 0 ? "-" : "+", absI(a), X)}. Up and down changes the second: ${sH(y, b < 0 ? "-" : "+", absI(b), Y)}.` }, F2xy(X, Y, [[x - a, `Which way is ${a < 0 ? "left" : "right"} on the x-axis?`], [Y, "The x-coordinate comes first."], [x + b, "Left and right changes the first number."]], [[y - b, `Which way is ${b < 0 ? "down" : "up"} on the y-axis?`], [X, "The y-coordinate comes second."], [y + a, "Up and down changes the second number."]]), "( @0@ , @1@ )");
}
function mxSeq(level){
  const d = level === "sweet" ? pick([-1, -1, 1]) * rnd(2, 5) : pick([-1, 1]) * rnd(4, 9), s = d < 0 ? rnd(4, 11) : -rnd(6, 14) - 3 * d + 6, L = upTo(5).map(i => s + i * d); if(!L.slice(0, 3).some(v => v > 0) && d < 0 || L.includes(0) && half(.7)) return null; if(L.every(v => v > 0) || L[3] >= 0 && L[4] >= 0 && d < 0) return null;
  return NUMQ({ cat:"mx-rule", key:"seq", q:"The pattern goes on in the same way. What are the next two numbers?", calc:false, sig:L.join(), why:() => `It goes ${d < 0 ? "down" : "up"} ${absI(d)} each time: ${sH(L[2], d < 0 ? "-" : "+", absI(d), L[3])}, and ${sH(L[3], d < 0 ? "-" : "+", absI(d), L[4])}.` }, [Fi(L[3], [[-L[3], "Which side of zero is it on?"], [L[2] - d, "Is the pattern going up or down?"]], { al:"The next number" }), Fi(L[4], [[-L[4], "Which side of zero is it on?"], [L[3] - d, "Is the pattern going up or down?"], [-(absI(L[3]) - absI(d)), `Going down from ${IN(L[3])} takes it further from zero.`]].filter(z => d < 0 || z[0] !== -(absI(L[3]) - absI(d))), { al:"The number after that" })], `<span class="nw eqn">${L.slice(0, 3).map(vs).join(", ")}, @0@, @1@</span>`);
}
function mxRange(level){
  const D = shuffle(["Mon", "Tue", "Wed", "Thu", "Fri"]).slice(0, 4), V = some(4, -9, 9, L => L.filter(v => v < 0).length >= 2 && L.some(v => v > 0) && new Set(L.map(absI)).size === 4 && !L.includes(0)), hi = Math.max(...V), lo = Math.min(...V);
  return FORMQ({ cat:"mx-money", key:"range", q:"The temperature at 6 am on four mornings.", pic:tabH(["Day", ...D], [["°C", ...V]]), sig:V.join(), why:() => `The highest is ${tmpI(hi)}, and the lowest is ${tmpI(lo)}. ${sH(hi, "-", lo, hi - lo)}.` }, [rowF("The lowest temperature (°C)", Fi(lo, [[Math.max(...V.filter(v => v < 0)), "Below zero, the one further from zero is lower."], [V.slice().sort((a, b) => absI(a) - absI(b))[0], "That is the one closest to zero."]])), rowF("How many degrees from the lowest to the highest?", Fi(hi - lo, [[hi + lo, "They are on different sides of zero. Count up to 0, and then keep going."], [absI(hi + lo), "They are on different sides of zero. Count up to 0, and then keep going."], [lo - hi, "The question asks how many degrees. That is a size."]]))]);
}
function mxMean(level){
  const k = level === "mild" ? 4 : 5, V = until(() => upTo(k).map(() => rnd(-9, 7)), L => { const t = L.reduce((a, b) => a + b, 0); return t < 0 && t % k === 0 && new Set(L).size === k && L.filter(v => v > 0).length >= 1 && !L.includes(0) && !L.includes(t / k) && L.filter(v => v < 0).length >= 2; }), t = V.reduce((a, b) => a + b, 0), m = t / k;
  if(level === "spicy" || level === "medium"){ const x = V[k - 1], r = t - x; return FORMQ({ cat:"mx-mean", key:"meanx", q:`The mean of five integers is ${IN(m)}. Four of them are ${listAnd(V.slice(0, 4).map(IN))}.`, sig:V.join(), why:() => `The total has to be ${sH(5, "*", m, t)}. The four numbers add up to ${IN(r)}, so the last one is ${sH(t, "-", r, x)}.` }, [rowF("What is the total of all five?", Fi(t, [[m + 5, "The mean shares the total out equally. Go back the other way."], [4 * m, "There are five numbers altogether."], [r, "That is only the four that we know."]])), rowF("What is the fifth integer?", Fi(x, [[r - t, "Which way round is the subtraction?"], [m, "That is the mean."], [t + r, "The four numbers are part of the total already."]]))]); }
  return FORMQ({ cat:"mx-mean", key:"mean", q:`The temperature at 6 am on ${wordN(k)} mornings was ${listAnd(V.map(tmpI))}.`, sig:V.join(), why:() => `The total is ${IN(t)}. Share it out equally: ${sH(t, "/", k, m)}.` }, [rowF("The total", Fi(t, [[-t, "Check the sign."], [V.reduce((a, b) => a + absI(b), 0), "Some of them are below zero."]])), rowF("The mean temperature (°C)", Fi(m, [[-m, "Which side of zero is the total?"], [t, "That is the total. Share it out equally."]]))]);
}
function mxSub(level){
  const [a, b] = until(() => [-rnd(2, 8), nz(-8, 8)], z => absI(z[0]) !== absI(z[1]) && absI(z[1]) > 1 && (level === "spicy" ? z[1] < 0 : true)), A = lvI("a"), B = lvI("b"), P = level === "mild" ? [[`${A} + ${B}`, a + b, sH(a, "+", b), slipAS(a, "+", b)], [`${B} ${MINUS} ${A}`, b - a, sH(b, "-", a), slipAS(b, "-", a)], [`${A}${B}`, a * b, sH(a, "*", b), slipMD(a, "*", b)]] : level === "medium" ? [[`${B} ${MINUS} ${A}`, b - a, sH(b, "-", a), slipAS(b, "-", a)], [`3${A} + ${B}`, 3 * a + b, RH(EX([3, a, b], ["*", "+"])), slipsV0(EX([3, a, b], ["*", "+"]))], [`5 ${MINUS} 2${A}`, 5 - 2 * a, RH(EX([5, 2, a], ["-", "*"])), slipsV0(EX([5, 2, a], ["-", "*"]))]] : [[`2(${A} ${MINUS} ${B})`, 2 * (a - b), RH(EX([2, a, b], ["*", "-"], [[1, 2]])), slipsV0(EX([2, a, b], ["*", "-"], [[1, 2]]))], [`${A}${B} ${MINUS} ${A}`, a * b - a, RH(EX([a, b, a], ["*", "-"])), slipsV0(EX([a, b, a], ["*", "-"]))], [`<span class="nw">${MINUS}${A} ${MINUS} ${B}</span>`, -a - b, sH(-a, "-", b), slipAS(-a, "-", b)]];
  if(P.some(z => !z[1])) return null; return FORMQ({ cat:"mx-sub", key:"sub", q:`${A} = ${IN(a)} and ${B} = ${IN(b)}. What is each one worth?`, sig:[a, b, level].join(), why:() => P.map(z => `<span class="nw">${z[0]}</span> is ${z[2]} = ${IN(z[1])}.`).join(" ") }, P.map(z => rowF(`<span class="nw">${z[0]}</span>`, Fi(z[1], z[3].filter(w => w[0] !== z[1])))));
}
const slipsV0 = E => WD ? WD.slipsV(E, 5).filter(z => isInt(z[0])) : [];
function mxRule(level){
  const [m, c] = until(() => [-rnd(2, 5), nz(-7, 9)], z => absI(z[0]) !== absI(z[1]) && absI(z[1]) > 1), X = level === "mild" ? [-2, 0, 3] : [-3, -1, 4], f = x => m * x + c, x_ = lvI("x"), y_ = lvI("y"), rule = level === "mild" ? `${y_} = ${vs(m)}${x_} ${c < 0 ? MINUS : "+"} ${absI(c)}` : `${y_} = ${vs(c)} ${MINUS} ${-m}${x_}`, E = x => level === "mild" ? EX([m, x, absI(c)], ["*", c < 0 ? "-" : "+"]) : EX([c, -m, x], ["-", "*"]);
  if(X.some(x => !f(x))) return null; return FORMQ({ cat:"mx-rule", key:"tab", q:`Use the rule <span class="nw">${rule}</span> to complete the table.`, pic:tabH([x_, ...X.map(vs)], [[y_, ...X.map((x, i) => `<b class="qm">${"ABC"[i]}</b>`)]]), sig:[m, c].join(), why:() => X.map((x, i) => `<b>${"ABC"[i]}</b>: ${bkH(E(x), f(x))}.`).join(" ") }, X.map((x, i) => rowF(`<b>${"ABC"[i]}</b>`, Fi(f(x), x ? slipsV0(E(x)) : [[m, `${IN(m)} times 0 is 0.`], [m + c, `${IN(m)} times 0 is 0.`]]))));
}
function mxMoney(level){
  const N = level === "mild" ? 3 : 4, W = upTo(N).map(i => "Week " + (i + 1)), Z = until(() => { const I = upTo(N).map(() => rnd(4, 30) * 5), C = upTo(N).map(() => rnd(6, 28) * 5), P = I.map((v, i) => v - C[i]); return { I, C, P, t:P.reduce((a, b) => a + b, 0) }; }, z => z.P.filter(v => v < 0).length >= 2 && z.P.some(v => v > 0) && z.t < 0 && z.t % N === 0 && new Set(z.P.map(absI)).size === N && z.P.every(v => v && absI(v) < 80) && !z.P.includes(z.t)), i = Z.P.findIndex(v => v < 0), w = Z.P.indexOf(Math.min(...Z.P)), k = level === "mild";
  return FORMQ({ cat:"mx-money", key:"loss" + N, q:"A school canteen writes a profit as a positive integer, and a loss as a negative integer.", pic:tabH(["", ...W], k ? [["Money in ($)", ...Z.I], ["Money out ($)", ...Z.C]] : [["Profit or loss ($)", ...Z.P]], k ? "" : "wide"), sig:Z.P.join(), why:() => k ? `${W[i]}: ${sH(Z.I[i], "-", Z.C[i], Z.P[i])}. The three weeks are ${listAnd(Z.P.map(IN))}, and they add up to ${IN(Z.t)}.` : `Add them all: ${IN(Z.t)}. Share it out over ${wordN(N)} weeks: ${sH(Z.t, "/", N, Z.t / N)}. The least number is ${IN(Z.P[w])}.` },
    k ? [rowF(`Profit or loss in ${W[i]} ($)`, Fi(Z.P[i], [[-Z.P[i], "More went out than came in. Is that a profit or a loss?"], [Z.I[i] + Z.C[i], "Take the money out away from the money in."]])), rowF("All three weeks together ($)", Fi(Z.t, [[-Z.t, "Is it a profit or a loss?"], [Z.P.reduce((a, b) => a + absI(b), 0), "Some of the weeks are losses."]]))]
      : [rowOrd("The greatest loss", W.map(x => [x, "Look for the least number."]), w), rowF("All four weeks together ($)", Fi(Z.t, [[-Z.t, "Is it a profit or a loss?"], [Z.P.reduce((a, b) => a + absI(b), 0), "Some of the weeks are losses."]])), rowF("The mean for one week ($)", Fi(Z.t / N, [[-Z.t / N, "Is it a profit or a loss?"], [Z.t, "That is the total. Share it out equally."]]))]);
}
function mxEqn(level){
  const X = lvI("x"), V = { medium:[() => { const [x, a] = [nz(-9, 9), rnd(3, 12)]; return { l:`${X} + ${a}`, r:x + a, x, w:`${sH(x + a, "-", a, x)}`, s:[[x + 2 * a, `Take ${a} away from both sides.`]] }; }, () => { const x = nz(-9, 9), a = rnd(3, 12); return { l:`${X} ${MINUS} ${a}`, r:x - a, x, w:`${sH(x - a, "+", a, x)}`, s:[[x - 2 * a, `Add ${a} to both sides.`]] }; }, () => { const x = nz(-9, 9), a = -rnd(2, 8); return { l:`${vs(a)}${X}`, r:a * x, x, w:`${sH(a * x, "/", a, x)}`, s:[[a * x - a, `${vs(a)}${X} means ${IN(a)} times ${X}.`]] }; }],
    spicy:[() => { const x = nz(-9, 9), a = rnd(2, 6), b = rnd(3, 15); return { l:`${a}${X} + ${b}`, r:a * x + b, x, w:`${sH(a * x + b, "-", b, a * x)}, then ${sH(a * x, "/", a, x)}`, s:[[a * x, `That is ${a}${X}. Divide by ${a}.`]] }; }, () => { const x = nz(-9, 9), a = rnd(2, 6), b = rnd(3, 15); return { l:`${b} ${MINUS} ${a}${X}`, r:b - a * x, x, w:`${a}${X} has to be ${sH(b, "-", b - a * x, a * x)}, then ${sH(a * x, "/", a, x)}`, s:[[a * x, `That is ${a}${X}. Divide by ${a}.`]] }; }, () => { const x = nz(-9, 9), a = rnd(2, 6), b = nz(-8, 8); return { l:`${a}(${X} ${b < 0 ? MINUS : "+"} ${absI(b)})`, r:a * (x + b), x, w:`The brackets have to be ${sH(a * (x + b), "/", a, x + b)}, then ${sH(x + b, b < 0 ? "+" : "-", absI(b), x)}`, s:[[x + b, "That is what the brackets are worth."]] }; }] }[level], z = until(() => pick(V)(), z => z.r && absI(z.x) > 1 && absI(z.r) !== absI(z.x) && (z.x < 0 || z.r < 0));
  return NUMQ({ cat:"mx-sub", key:"eqn", q:`Solve <span class="nw">${z.l} = ${vs(z.r)}</span>.`, calc:false, sig:plainT(z.l) + z.r, why:() => `${z.w}. Check it: put ${IN(z.x)} in for ${X}.` }, [Fi(z.x, [[-z.x, `Check it: put your number in for ${X}.`], ...z.s])], `<span class="nw">${X} = @0@</span>`);
}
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
  const FRSL = (a, b, key) => key ? `<b class="gK">${FR(a, b)}</b>` : `<span class="fr big"><span class="fn">${BX("n1")}</span><span class="fd">${BX("n1")}</span></span>`;
  /* ---------- the card ---------- */
  const HEAD = (q0, n, html) => `<div class="qHead"><span class="qNum ${q0.cls}">${n}</span><div class="qTx">${html}</div></div>`;
  const wls = k => k ? `<div class="say ind">${'<div class="wl"></div>'.repeat(k)}</div>` : "";
  const BX = c => `<span class="bx${c ? " " + c : ""}"></span>`;
  const PRE = w => !w ? "" : /^([A-Za-z]|<span class="chW")/.test(w) ? `<span class="wd">${w}</span>` : `<span class="mpre">${w}</span>`;
  const ALINE = w => `<div class="mrow ind"><span class="wd">${w}</span><span class="ln"></span></div>`;
  const PLINE = (w, tail) => `<div class="mrow ind">${PRE(w)}<span class="ln"></span>${tail ? `<span class="wd tl">${tail}</span>` : ""}</div>`;
  const keyLine = h => `<div class="keyAns ind">${h}</div>`;
  /* a sentence that ends in a number, then one that starts with a number, would read as a decimal: the second goes on a line of its own */
  const gapP = h => String(h).replace(/(\d[°Cm%]*(?:<\/[a-z]+>|<!--e-->)*(?:<b class="pu">)?\.(?:<\/[a-z]+>)*) (?=(?:<\/?[a-z][^>]*>|<!--e-->|[−(\[])*\d)/g, (m, a) => /^\d[^\d]*<b>/.test(a) ? m : a + "<br>");
  const whyLine = h => `<div class="keyWhy ind">${gapP(h)}</div>`;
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
        cardEl.querySelectorAll(".ptAns, .mrow, .keyAns, .mcP, .stp, .rBank, .solL, .tblP, .valT, .fQ, .fGrid, .sen, .lets, .tkR").forEach(el => {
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
     THE PAPER, FRACTIONS AND DECIMALS (tools/fractions-quiz/ws/frc.js):
     what Comparing and Ordering Fractions and Decimals and Operating with
     Mixed Numbers, Fractions and Decimals share on paper: a place to write
     a fraction, bars to shade, a number line to mark, and the quizzes'
     questions set out for a pencil. The card, the scaffolds and the key
     are the linear family's (tools/linear-quiz/ws/common.js) with the
     functions family's tables (ws/fcom.js).
     ===================================================================== */
  const li_ = l => LVI[l], OUTQ = { out:true };
  /* one that isn't on the paper yet. When there are no more, the section stops there */
  const uq = (used, f, key) => { for(let t = 0; t < 900; t++){ const z = f(); if(!z) continue; const k = key(z); if(used.has(k)) continue; used.add(k); return z; } throw OUTQ; };
  /* the same, but a different k1 each time while there are any left (a new fraction, not only a new question) */
  const uq2 = (used, f, k1, k2) => { for(let t = 0; t < 1200; t++){ const z = f(); if(!z) continue; const a = "1:" + k1(z), b = k2(z); if(used.has(b) || t < 300 && used.has(a)) continue; used.add(a); used.add(b); return z; } throw OUTQ; };
  const SAFE = f => (...a) => { try{ return f(...a); } catch(e){ if(e === OUTQ) return null; throw e; } };
  /* an exact value from the number a question keeps */
  const exQ = v => { for(let d = 1; d <= 600; d++){ const n = Math.round(v * d); if(Math.abs(n / d - v) < 1e-9) return rat(n, d); } return null; };
  const ansH = f => { if(f.show) return f.show; if(f.fr){ const r = exQ(f.ans); if(f.den) return `${fH(Math.round(f.ans * f.den), f.den)}`; if(f.imp && r.d > 1) return fH(r.n, r.d); return vH(r); } return vs(f.ans, 6); };
  /* places to write: a fraction or a mixed number in boxes, a line */
  const FBX = (key, n, d) => key ? gK(n === "" ? "" : fH(n, d)) : `<span class="fr big"><span class="fn">${BX("n1")}</span><span class="fd">${BX("n1")}</span></span>`;
  const MBX = (key, r, w0) => key ? gK(vH(r)) : `<span class="mxB">${w0 === false ? "" : BX("n1 wB")}<span class="fr big"><span class="fn">${BX("n1")}</span><span class="fd">${BX("n1")}</span></span></span>`;
  /* a fraction with one number to write: top or bottom may be a box */
  const FB1 = (n, d, w, key) => FRB_(w === "n" ? key ? gK(n) : BX("n1") : n, w === "d" ? key ? gK(d) : BX("n1") : d), FRB_ = (a, b) => `<span class="fr${/bx n1/.test(a + b) ? " big" : ""}"><span class="fn">${a}</span><span class="fd">${b}</span></span>`;
  const LNF = c => `<span class="ln sh frLn${c ? " " + c : ""}"></span>`, WD0 = t => `<span class="wt">${t}</span>`, BXK = (v, key, c) => key ? gK(v) : `<span class="bx${c ? " " + c : ""}"></span>`;
  const SENP = (...L) => `<div class="stp ind sen">${L.map(h => `<span class="nwf">${h}</span>`).join("")}</div>`;
  /* a question on a page to do, with a line under it */
  const QL = (h, a, key) => `<div class="prfH ind">${h}</div>` + (key ? row(`<b class="gK wdK">${a}</b>`) : wls(1));
  /* a label and its answer */
  const ANS = (lab, h, key, tail) => `<div class="stp ind">${lab ? WD0(lab) : ""}${key ? gK(h) : LNF("w")}${tail ? `<span class="wd tl">${tail}</span>` : ""}</div>`;
  /* the pictures at the paper's size: a half-width card takes 76 mm */
  const HALFW = 76, picS = (svg, k, mx) => svg ? mmW(svg, (k || .172) * DK(), mx || (OPTS.density === "roomy" ? 150 : HALFW)) : "";
  const BARS = (L, o) => picS(barsQ(L, Object.assign({ h:40 }, o || {})), (o || {}).k, (o || {}).mx);
  /* ---------- the screen's words, for a pencil ---------- */
  const PWORDS = [[/ ?Click the <b>smallest<\/b> first\./, " Start with the smallest."], [/ Drag the marker there\./, " Mark it on the line."], [/in the pink brick\?/, "in the brick marked with a question mark?"], [/is blue\?/, "is shaded?"], [/The blue rectangle/, "The shaded rectangle"], [/that are blue/, "that are shaded"], [/Put .* on it\. Close is good enough\./, "Mark each number on it with a dot, and write its letter above it."], [/^Put .* on the number line\.( Close is good enough\.)?$/, "Mark each number on the line with a dot, and write its letter above it."], [/The pink piece/, "The small corner piece"]];
  const pTx = h => PWORDS.reduce((s, [a, b]) => s.replace(a, b), String(h || ""));
  /* ---------- a question from the quizzes ---------- */
  const tplP = (s, key) => { let t = s.tpl; const one = s.fields.length === 1 ? s.fields[0] : null; t = t.replace(/(<span class="f[nd]">)@(\d)@/g, (m, a, i) => a + (key ? gK(ansH(s.fields[+i])) : BX("n1"))).replace(/@(\d)@/g, (m, i) => key ? gK(ansH(s.fields[+i])) : LNF()); if(/bx n1/.test(t)) t = t.replace(/class="fr frT0"/g, 'class="fr big frT0"'); return `<div class="stp ind">${/^\s*(@0@)\s*$/.test(s.tpl) ? WD0("Answer:") : ""}<span class="nwf">${t}</span>${one && one.unit ? `<span class="wd tl">${one.unit}</span>` : ""}</div>`; };
  const TICKS = (lab, L, ok, key) => `<div class="tkL ind">${lab ? `<div class="wt">${lab}</div>` : ""}${L.map((h, i) => `<div class="tkR"><span class="tkB${key && i === ok ? " on" : ""}"></span><span>${h}</span></div>`).join("")}</div>`;
  function rowP(r, L, key){
    const lab = pTx(r.lab); if(r.field) return /class="fn">\?</.test(lab) ? `<div class="stp ind"><span class="nwf">${lab.replace(/\?(<\/span>)/, (m, a) => (key ? gK(ansH(r.field)) : BX("n1")) + a).replace(/class="fr frT0"/, 'class="fr big frT0"').replace(/\. The missing number$/, "")}</span></div>` : ANS(lab.replace(/\?$/, "?") + (/[?:=]$/.test(lab) ? "" : ":"), ansH(r.field), key, r.field.unit);
    const O = r.opts.map(z => z[1]), ok = r.opts.findIndex(z => z[0] === r.ans), W = O.map(h => stripT(h).length), long = Math.max(...W) > 26 || W.reduce((a, b) => a + b, 0) > 46;
    /* the reason: chosen at Sweet and Mild, written from Medium */
    if(/^Because$|^Why\??$/.test(stripT(lab)) && L >= 2) return key ? row(WD0("Because"), `<b class="gK wdK">${O[ok]}</b>`) : `<div class="mrow ind"><span class="wd">Because</span><span class="ln"></span></div>` + wls(1);
    return long ? TICKS(lab + (/[?:]$/.test(lab) ? "" : ":"), O, ok, key) : RING(lab + (/[?:]$/.test(lab) ? "" : ":"), O, ok, key);
  }
  /* answers that are made: a bar, a line, cards in order */
  const LTR = "ABCDEFGH", DOTL = (L, o, key) => picS(lineQ(Object.assign({}, o, { at:key ? L.map((z, i) => [z.q.v, LTR[i], COLF.ok]) : [], arrow:null })).replace(/viewBox="0 0 (\d+\.?\d*) (\d+\.?\d*)"/, (m, w, h) => key ? m : `viewBox="0 -30 ${w} ${+h + 30}"`), .172, 150);
  const LETS = L => `<div class="ind lets">${L.map((z, i) => `<span class="nb"><b>${LTR[i]}</b> ${nmH(z)}</span>`).join("")}</div>`;
  const ORDP = (L, key) => { const S = L.slice().sort((a, b) => a.q.v - b.q.v); return (key ? "" : `<div class="rBank ind">${L.map(z => `<span class="rbI frI0">${nmH(z)}</span>`).join("")}</div>`) + `<div class="stp ind ordP">${S.map((z, i) => (i ? `<span class="lt">${key && sameQ(z.q, S[i - 1].q) ? "=" : S.some((y, j) => j && sameQ(y.q, S[j - 1].q)) && !key ? "" : "&lt;"}</span>` : "") + (key ? gK(nmH(z)) : LNF("xs"))).join("")}</div>`; };
  function bdP(s, key){
    if(s.mode === "ord") return ORDP(s.L, key);
    if(s.mode === "bar") return `<div class="figRow ind">${BARS([key ? { d:s.d, n:0, on:s.sol, f:COLF.okF } : { d:s.d, n:0, no:true }], { h:46, W:Math.max(440, s.d * 21) })}</div>`;
    const X = s.fix ? s.X.filter((z, i) => s.fix[i] == null) : s.X, F0 = s.fix ? s.X.map((z, i) => s.fix[i] == null ? null : [s.fix[i], z, COLF.a]).filter(Boolean) : [];
    if(s.fix) return `<div class="figRow ind">${picS(lineQ({ a:s.a, b:s.b, small:s.small, at:F0.concat(key ? [[X[0].q.v, "here", COLF.ok]] : []) }), .172, 150)}</div>`;
    return LETS(X) + `<div class="figRow ind">${DOTL(X, Object.assign({ a:s.a, b:s.b, small:s.small }, s.b - s.a < 1 ? { big:[s.a, s.b] } : {}), key)}</div>`;
  }
  const labsT = L => L.map(z => z[1]);
  function fromQ(it, sig, o){
    if(!it) return null; const s = it.steps[0], f = Object.assign({ fig:() => it.pic ? picS(it.pic) : "", why:s.why() }, o || {}), ask = f.ask || pTx(it.q), long = s.opts && s.opts.some(z => stripT(z.h).length > 44) || s.t === "form" && s.rows.some(r => r.opts && r.opts.some(z => stripT(z[1]).length > 52)) || s.t === "cf" && s.rows.some(r => stripT(r.h).length > 34), base = Object.assign({ full:f.full != null ? f.full : long, ask }, f);
    /* a sum on its own is the question; the answer goes under the working */
    const sum = s.t === "num" && !f.ask && stripT(it.q) === "What is the answer?" && /= @0@$/.test(s.tpl) && s.tpl.slice(0, -5); if(sum) base.ask = `<span class="nw">${sum}</span>`;
    const st = s.t === "ctx" ? (L, key) => (key ? "" : `<div class="ind wt0">${L <= 1 ? "Write them the same way, or say how you can tell:" : "Show how you know:"}</div>` + wls(L <= 1 ? 1 : 2)) + ANS("Answer:", s.ans, key) : s.t === "mc" ? (L, key) => TICKS("", s.opts.map(z => z.h), s.opts.findIndex(z => z.ok), key) : s.t === "num" ? (L, key) => { const w = key ? "" : wls(f.n != null ? f.n : L >= 2 ? 2 : 1), t = tplP(sum ? Object.assign({}, s, { tpl:"= @0@" }) : s, key); return sum || /^\s*@0@\s*$/.test(s.tpl) ? w + t : t + w; } : s.t === "form" ? (L, key) => s.rows.map(r => rowP(r, L, key)).join("") : s.t === "cf" ? (L, key) => sortT(s.rows.map(r => [r.h, r.a]), s.labs, key, "", "", L) : (L, key) => bdP(s, key);
    return drawnQ(sig + (s.X ? s.X.map(nmT).sort().join() : stripT(it.q)) + "|" + (it.pic || "").length + "|" + (s.tpl || "") + (s.rows ? s.rows.map(r => stripT(r.h || r.lab)).join() : "") + (s.L ? s.L.map(nmT).join() : ""), Object.assign(base, { steps:f.steps || st }));
  }
  /* one from these makers that isn't on the paper yet, a different kind each time while there are any left */
  function quizQ(used, F, level, sig, o){
    const L = Array.isArray(F) ? F : [F]; for(let t = 0; t < 260; t++){ let it = null; try{ it = L[(nth0(used, sig) + t) % L.length](level); } catch(e){ it = null; } if(!it) continue; if(t < 60 && it.key && used.has(sig + "k:" + it.key) && L.length > 1) continue; const q = fromI(it, sig, o); if(used.has(q.sigK)) continue; used.add(q.sigK); if(it.key) used.add(sig + "k:" + it.key); used.add(sig + "n" + (nth0(used, sig))); return q; } throw OUTQ;
  }
  const nth0 = (used, sig) => { let c = 0; while(used.has(sig + "n" + c)) c++; return c; };
  /* a table with a line for each question; the cells to fill in are { a:… } */
  const TQF = (heads, rows, key, cls) => TQ(heads, rows, key, "frT " + (cls || ""));
  const exS = (fig, head, rows) => `<div class="exStrip">${fig}<div class="exBody"><div class="exHead">Worked example: <span style="text-transform:none;letter-spacing:0">${head}</span></div>${rows.map(([a, m, w]) => `<div class="exLine"><span class="k wk">${a}</span><span class="nw">${m}</span><span class="w">&ensp;${w || ""}</span></div>`).join("")}</div></div>`;
  const ytQ = (P, G) => n => { const L = P.filter(p => [...p[0]].some(onT)).map(p => p[1]); G.forEach(t => { if(!L.includes(t)) L.push(t); }); return L[n % L.length]; };
  const LO = o => !(o.levels || []).some(l => LVI[l] >= 2);
  /* words with fractions in them, set as fractions */
  const FRZ = h => String(h).replace(/(?:(\d+) )?(\d+)\/(\d+)/g, (m, w, n, d) => wH(w ? +w : 0, +n, +d)).replace(/(−)(<span class="nw">|<span class="fr">)/g, '<span class="nb">$1</span>$2');
  /* =====================================================================
     THE PAPER, INTEGERS (tools/integers-quiz/ws/icom.js): what Integers:
     Size, Order and Stories and Multiplying and Dividing Integers share on
     paper: a number line to mark or to draw on, integers to ring, a row to
     write, and brackets to put in. The card, the scaffolds and the key are
     the linear family's (tools/linear-quiz/ws/common.js), with ws/fcom.js of
     the functions family and ws/frc.js of the fractions family.
     ===================================================================== */
  /* the screen's words, for a pencil */
  const IWORDS = [[/Click <b>every<\/b> integer/g, "Put a ring round <b>every</b> integer"], [/ Click the <b>least<\/b> first\./g, " Start with the <b>least</b>."], [/ Put the marker there\./g, " Mark it on the line."], [/^Put .* on the number line\.$/, "Mark each integer on the number line with a dot, and write its letter above it."], [/^Choose &lt; or &gt; to make each one true\.$/, "Circle &lt; or &gt; to make each one true."], [/in the pink brick\?/, "in the brick with the question mark?"], [/ Fill in the gaps\./, " Fill in the gaps."]];
  const iTx = h => IWORDS.reduce((s, [a, b]) => s.replace(a, b), pTx(String(h || "")));
  const PIN = (sig, o) => drawnQ(sig, o), LTI = "ABCDEFGH";
  /* a number line at the paper's size: k mm for each unit of the picture */
  const LNI = (o, k, mx) => picS(lineI_(Object.assign({ W:520 }, o)), k || .172, mx || 150);
  /* the letters over a line: room is left above it, and the key puts them there */
  const lineL = (s, key) => LNI({ a:s.a, b:s.b, st:s.st, nb:s.nb, lab:s.lab, at:key ? s.X.map((z, i) => [z.v, s.X.length > 1 ? LTI[i] : z.t || vs(z.v), COLI.ok, COLI.okF]) : [], pad:!key }, s.X.length > 1 ? .3 : .172, s.X.length > 1 ? 150 : 76).replace(/viewBox="0 0 (\d+\.?\d*) (\d+\.?\d*)" width="([\d.]+)mm" height="([\d.]+)mm"/, (m, w, h, a, b) => key ? m : `viewBox="0 -36 ${w} ${+h + 36}" width="${a}mm" height="${(+b * (+h + 36) / +h).toFixed(1)}mm"`);
  const LETI = L => `<div class="ind lets">${L.map((z, i) => `<span class="nb"><b>${LTI[i]}</b> ${vs(z.v)}</span>`).join("")}</div>`;
  const RINGS = (a, b, sol, key) => `<div class="ptAns ind ring rgI"><span class="rgC">${upTo(b - a + 1).map(i => `<span class="cw${key && sol.includes(a + i) ? " hitC" : ""}">${vs(a + i)}</span>`).join("")}</span></div>`;
  const ORDI = (L, key) => { const S = L.slice().sort((a, b) => a.v - b.v), h = z => z.h || vs(z.v); return (key ? "" : `<div class="rBank ind">${L.map(z => `<span class="rbI frI0">${h(z)}</span>`).join("")}</div>`) + `<div class="stp ind ordP">${S.map((z, i) => (i ? '<span class="lt">&lt;</span>' : "") + (key ? gK(h(z)) : LNF("xs"))).join("")}</div>`; };
  /* a row with room for brackets, or with them in the key */
  const BRKP = (s, key) => `<div class="stp ind bkP"><span class="nwf">${bkH(key ? bkOn(s.E, s.sol) : s.E)}</span></div>`;
  /* a question from these quizzes */
  function fromI(it, sig, o){
    if(!it) return null; const s = it.steps[0], f = Object.assign({}, o || {}), ask = f.ask || iTx(it.q), why = iTx(s.why()), k = sig + it.key + "|" + stripT(it.q) + "|" + (it.sig || ""), P0 = () => it.pic ? /itT/.test(it.pic) ? `<div class="itP">${it.pic}</div>` : /cdR/.test(it.pic) ? it.pic : picS(it.pic, /upP/.test(it.pic) ? .15 : /plnS/.test(it.pic) ? .19 : .172, 90) : "", B = x => drawnQ(k, Object.assign({ ask, why, fig:P0, it }, f, x));
    /* a table that is nearly as wide as the page goes over its questions */
    if(/itT/.test(it.pic || "") && (/itT wide/.test(it.pic) || (it.pic.split("</tr>")[0].match(/<t[hd]/g) || []).length > 4)){ f.fig = ""; f.body = P0(); f.full = true; }
    if(s.t === "bd" && s.mode === "line") return B({ full:s.X.length > 1 || s.b - s.a > 24 * s.st, fig:() => lineL(s, false), figKey:() => lineL(s, true), body:s.X.length > 1 ? LETI(s.X) : "", steps:() => "<span></span>" });
    if(s.t === "bd" && s.mode === "pick") return B({ full:true, steps:(L, key) => RINGS(s.a, s.b, s.sol, key) });
    if(s.t === "bd") return B({ full:s.L.length > 4 || s.L.some(z => z.h), steps:(L, key) => ORDI(s.L, key) });
    if(s.t === "row") return B({ full:true, steps:(L, key) => (L <= 1 && !key ? `<div class="rBank ind"><span class="rbH">Use:</span> ${(s.keys || []).map(v => `<span class="rbI frI0">${vs(v)}</span>`).join("")}</div>` : "") + (key ? row(WD0("On one line:"), gK(bkH(s.sol))) : PLINE("On one line:")) });
    if(s.t === "brk") return B({ steps:(L, key) => BRKP(s, key) + (key ? "" : wls(1)), why:(s.many === false ? "" : "One way is shown. ") + why });
    if(s.t === "cf" && f.full == null && (s.labs.map(z => z[1]).join("").length > 20 || s.rows.some(r => stripT(r.h).length > 22))) f.full = true;
    if(s.t === "form") s.rows.forEach(r => { r.lab = String(r.lab).replace(/\.$/, "").replace(/ ?=<\/span>$/, "</span> ="); if(r.opts && L4(r)) f.full = f.full == null ? true : f.full; });
    if(s.t === "form" && it.pic && /itT|pyrP|plnS/.test(it.pic) && f.full == null) f.full = true;
    if(s.t === "num" && it.pic && f.full == null && /plnS|cdR/.test(it.pic)) f.full = true;
    const q = fromQ(Object.assign({}, it, { q:iTx(it.q) }), sig, Object.assign({ fig:P0 }, f)); if(q) q.sigK = k; return q;
  }
  const L4 = r => r.opts.some(z => stripT(z[1]).length > 24);
  const iq = (used, L, level, sig, o) => quizQ(used, L, level, sig, o), dnI = (l, m) => LVI[l] > LVI[m] ? m : l, upI = (l, m) => LVI[l] < LVI[m] ? m : l, asI = (f, l) => () => f(l);
  /* one of these makers for each level */
  const oneI = (L, k, o) => (level, i, o0, used) => iq(used, L[level], level, k, o);
  /* a window for a line that is drawn on: at least n wide, with 0 in it */
  const winI = (L, n) => { let a = Math.min(0, ...L) - 1, b = Math.max(0, ...L) + 1; while(b - a < n){ if(-a <= b) a--; else b++; } return [a, b]; };
  /* room over a line to draw the arrows, and the arrows in the key */
  const ARWL = (hops, w, key) => { const p = lineI_({ W:520, a:w[0], b:w[1], st:1, nb:w[1] - w[0] > 24 ? 5 : w[1] - w[0] > 16 ? 2 : 1, hops:hops.map((h, i) => [h[0], h[1], h[2], h[3], h[4] == null ? i : h[4]]), aria:"A number line" }); return picS(key ? p : p.replace(/<g class="hopG">.*?<\/g>/s, ""), .172, 150); };
  const DFR = (s, key) => key ? gK(s) : BX("n1 wI");
  /* one row for each sum: its parts are cells, and { a } is for the student */
  const ROWS = (heads, rows, key, cls) => TQF(heads, rows, key, cls || "");
  /* =====================================================================
     MULTIPLYING AND DIVIDING INTEGERS (tools/integers-quiz/ws/mdi.js): the
     sections and their questions. Multiplying and dividing first, then
     brackets and stories.
     ===================================================================== */
  /* ---------- A: groups of a negative number ---------- */
  function wGrp(level, i, o, used){
    const li = li_(level); if(li >= 2){ if(i % 2) return iq(used, li > 2 ? [asI(mdRat, "medium"), asI(mdGrp, "medium")] : [asI(mdGrp, "medium"), asI(mdRat, "medium")], level, "A");
      const [m, n, t] = uq(used, () => { const m = rnd(li > 2 ? 6 : 3, 9), n = rnd(li > 2 ? 21 : 11, li > 2 ? 79 : 29), t = Math.floor(n / 10) * 10; return n - t > 1 && n - t !== m ? [m, n, t] : null; }, z => "A" + z.join()), r = n - t;
      return PIN("sp" + m + "|" + n, { ask:`Split ${IN(-n)} into ${IN(-t)} and ${IN(-r)}, to work out ${mH(m, -n)}.`, steps:(L, key) => row(`<span class="nwf">${mT(m, -t)} = ${DFR(vs(-m * t), key)}</span>`) + row(`<span class="nwf">${mT(m, -r)} = ${DFR(vs(-m * r), key)}</span>`) + row(`<span class="nwf">so ${mT(m, -n)} = ${DFR(vs(-m * n), key)}</span>`), why:"" }); }
    if(i % 3 === 2) return iq(used, [mdArr, asI(mdSay, "mild")], level, "A");
    const [m, n] = uq(used, () => { const m = rnd(2, li ? 6 : 4), n = rnd(2, li ? 6 : 5); return m !== n && m * n <= (li ? 24 : 16) ? [m, n] : null; }, z => "A" + z.join()), w = winI([-m * n], 13), hops = upTo(m).map(j => [-n * j, -n * (j + 1), vs(-n), COLI.neg, 0]);
    return PIN("gr" + m + "|" + n, { ask:`Draw ${m} jumps of ${IN(-n)}, starting at 0.`, fig:() => ARWL(hops, w, false), figKey:() => ARWL(hops, w, true), steps:(L, key) => (L === 0 ? row(`<span class="nwf">${key ? gK(bkH(EX(upTo(m).map(() => -n), upTo(m - 1).map(() => "+")))) : LNF("w")}</span>`) : "") + row(`<span class="nwf">${mT(m, -n)} = ${DFR(vs(-m * n), key)}</span>`), why:"" });
  }
  /* ---------- B: the opposite of groups ---------- */
  function wOpp(level, i, o, used){
    const li = li_(level); if(li === 3) return iq(used, [mdZer, asI(mdWhy, "medium")], level, "B"); if(i % 2) return iq(used, { sweet:[mdSay, mdNeg], mild:[mdNeg], medium:[mdWhy] }[level], level, "B");
    const n = uq(used, () => pick([-1, -1, 1]) * rnd(li ? 3 : 2, li > 1 ? 12 : li ? 9 : 5), z => "B" + z), R = [3, 2, 1, 0, -1, -2, -3], give = li > 1 ? 1 : 3;
    return PIN("pt" + n, { ask:"Follow the pattern down the table.", steps:(L, key) => ROWS(["", "Answer"], R.map((m, j) => [mH(m, n), j < give ? vs(m * n) : { a:m ? vs(m * n) : "0" }]), key, "ptT") + (key ? row(WD0("Each time it goes"), gK(`${n < 0 ? "up" : "down"} ${absI(n)}`)) : PLINE("Each time it goes")), why:"" });
  }
  /* ---------- C: multiplication grids ---------- */
  function wGrid(level, i, o, used){
    const li = li_(level), hard = li >= 2, z = uq(used, () => { const f = (n, a) => some(n, -a, a, L => L.every(v => absI(v) > 1) && new Set(L.map(absI)).size === n && L.filter(v => v < 0).length >= 2 && L.some(v => v > 0)), T = f(5, li ? 12 : 6), S1 = f(3, li ? 9 : 5); return T && S1 ? { T, S:S1 } : null; }, y => "C" + y.T + "|" + y.S), { T, S:S1 } = z;
    if(!hard) return PIN("gd" + T + S1, { full:true, ask:"Multiply the number at the side by the number at the top.", steps:(L, key) => ROWS(["×", ...T.map(vs)], S1.map(s => [vs(s), ...T.map(t => ({ a:vs(s * t) }))]), key, "mgT"), why:"" });
    /* the headers are missing: enough is printed to find each one in turn */
    const g = [[0, 0], [1, 0], [2, 1], [0, 1], [1, 2], [2, 3], [0, 4]], on = (r, c) => g.some(x => x[0] === r && x[1] === c);
    return PIN("gx" + T + S1, { full:true, ask:"Each number inside is the one at the side times the one at the top. Fill in everything that is missing.", steps:(L, key) => `<table class="tblP ind frT mgT"><tr><th class="tq">×</th>${T.map((t, j) => `<th>${j ? key ? gK(vs(t)) : "" : vs(t)}</th>`).join("")}</tr>${S1.map((s, r) => `<tr><td class="tq">${key ? gK(vs(s)) : ""}</td>${T.map((t, c) => `<td>${on(r, c) ? vs(s * t) : key ? gK(vs(s * t)) : ""}</td>`).join("")}</tr>`).join("")}</table>`, why:"Divide a number inside by the header you know." });
  }
  /* ---------- D: divide by undoing a multiplication ---------- */
  function wDiv(level, i, o, used){
    const li = li_(level); if(i % 2) return iq(used, { sweet:[mdDiv, mdAsk], mild:[mdAsk, mdDiv], medium:[mdDiv], spicy:[asI(mdDiv, "medium")] }[level], level, "D");
    const mx = [6, 9, 12, 25][li], R = uq(used, () => { const L = upTo(4).map(j => { const m = nz(-mx, mx), n = nz(-9, 9); return absI(m) > 1 && absI(n) > 1 && absI(m) !== absI(n) && (m < 0 || n < 0) ? [m, n] : null; }); return L.every(Boolean) && L.some(z => z[0] < 0 && z[1] < 0) && new Set(L.map(z => absI(z[0] * z[1]))).size === 4 ? L : null; }, L => "D" + L.join("|"));
    return PIN("fm" + R.join("|"), { full:true, ask:li ? "Fill in the product. Then use it for the two divisions." : "Use each multiplication to work out the two divisions.", steps:(L, key) => ROWS(["Multiply", "Then divide", "And divide"], R.map(([m, n]) => { const p = m * n, f = (h, v) => `${h.replace(/<\/span>$/, "")} = ${key ? gK(vs(v)) : ""}</span>`; return [li ? f(mH(m, n), p) : mH(m, n, p), li ? key ? f(dH(p, m), n) : `<span class="dvB">${" ".repeat(1)}÷ ${nB(m)} =</span>` : f(dH(p, m), n), li ? key ? f(dH(p, n), m) : `<span class="dvB">${" ".repeat(1)}÷ ${nB(n)} =</span>` : f(dH(p, n), m)]; }), key, "fmT"), why:"Dividing undoes multiplying." });
  }
  /* ---------- E: the sign first ---------- */
  function wSgn(level, i, o, used){
    const li = li_(level); if(li === 3 && i % 2) return iq(used, [mdMany, mdLett], level, "E");
    const R = uq(used, () => { const f = n => until(() => upTo(n).map(() => pick([-1, -1, 1]) * rnd(n > 3 ? 1 : 2, n > 3 ? 4 : li ? 6 : 9)), L => L.some(v => v < 0) && absI(prodL(L)) <= 120 && L.filter(v => absI(v) === 1).length < 2 && !(n === 2 && absI(L[0]) === absI(L[1]))); const K = [[2, 2, 2, 2, 2], [2, 3, 3, 3, 3], [3, 3, 4, 4, 4], [4, 4, 4, 5, 5]][li].map(f); return [2, 3].includes(K.filter(L => sgnL(L) < 0).length) ? K : null; }, L => "E" + L.join("|"));
    return PIN("ch" + R.join("|"), { full:true, ask:"Decide the sign first. Then work out the size.", steps:(L, key) => ROWS(["", "How many are negative?", "Positive or negative?", "Answer"], R.map(L1 => [chH(L1), { a:L1.filter(v => v < 0).length }, { a:cap(sgW(prodL(L1))) }, { a:vs(prodL(L1)) }]), key, "chT"), why:"Every negative number turns it round once. An even number of turns ends on the positive side." });
  }
  /* ---------- F: missing numbers · G: rates · H: two minus signs ---------- */
  const wMissM = oneI({ sweet:[asI(mdMiss, "mild")], mild:[mdMiss], medium:[mdMiss, asI(mdPyr, "spicy")], spicy:[mdPyr, mdMiss, mdPairs] }, "F");
  const wRate = oneI({ sweet:[mdRat], mild:[mdRat], medium:[asI(mdRat, "medium"), mdRate2], spicy:[mdRate2] }, "G", { full:true });
  const wTwoM = oneI({ sweet:[mdSort], mild:[asI(mdSrt, "medium"), mdSort], medium:[mdSrt, mdSame], spicy:[mdLett, asI(mdSame, "medium")] }, "H");
  /* ---------- I: what comes first? ---------- */
  const wFirst = oneI({ sweet:[boFirst, boVal], mild:[boVal, boFirst], medium:[boVal], spicy:[boVal, boMissN] }, "I");
  /* ---------- J: brackets ---------- */
  const wBrk = oneI({ sweet:[boTwo, boPut, boNeed], mild:[boPut, boNeed, boTwo], medium:[boPut, boNeed], spicy:[boPut, boGreat] }, "J");
  /* ---------- K: the fraction bar ---------- */
  const wBar = oneI({ sweet:[boBar, boLine], mild:[boBar, boLine], medium:[boRow, boBar], spicy:[boRev, asI(boBar, "medium"), boRow] }, "K");
  /* ---------- L: one line for a story ---------- */
  const wSto = oneI({ sweet:[boSto], mild:[boSto], medium:[boSto, boMean, boWrite], spicy:[boFit, boWrite, asI(boMean, "medium")] }, "L", { full:true });
  /* ---------- M: estimate, then the calculator ---------- */
  const wCal = oneI({ sweet:[boRough], mild:[boRough, boKeys], medium:[mdCalc, boCal], spicy:[boCal, boSlp] }, "M", { full:true });
  /* ---------- N: spot the mistake · O: always, sometimes, never · P: make one · Q: in other topics ---------- */
  const wMisM = oneI({ sweet:[boMis, asI(mdMis, "mild")], mild:[mdMis, boMis], medium:[mdMis, boMis], spicy:[mdMis, boMis] }, "N", { full:true });
  const wAsnM = (level, i, o, used) => iq(used, [asI(mdAsn, "spicy"), asI(boAsn, "spicy")], level, "O", { full:true });
  const wMakeM = (level, i, o, used) => iq(used, [asI(mdMake, "spicy"), asI(boMakeN, "spicy"), asI(mdCards, "spicy")], level, "P", { full:true });
  const wTop = oneI({ sweet:[mxPln, mxSeq], mild:[mxSub, mxPln, mxRule, asI(mxMean, "mild")], medium:[mxSub, mxPln, mxMoney, mxEqn], spicy:[mxEqn, mxSub, mxRule, mxMean] }, "Q", { full:true });
  /* ---------- R: fluency ---------- */
  function wFluM(level, i, o, used){
    const m = [6, 9, 12, 12][li_(level)], z = uq(used, () => { const L = upTo(12).map(() => rnd(2, m)); return L[0] !== L[1] && L[2] !== L[3] && L[4] !== L[5] && L[6] !== L[7] && L[9] * L[10] !== L[8] ? L : null; }, y => "R" + y.join()), [a, b, c, d, e, f, g, h, j, k, l, p] = z, e_ = h1 => h1.replace(/<\/span>$/, " =</span>"), li = li_(level);
    const Q = [[e_(mH(-a, b)), vs(-a * b)], [e_(mH(-c, -d)), vs(c * d)], [e_(dH(-e * f, f)), vs(-e)], [e_(dH(-g * h, -h)), vs(g)], [`${bkH(EX([j, -k, l], ["+", "*"]))} =`, vs(j - k * l)], [`${bkH(EX([j, -k - j, l], ["+", "*"], [[0, 1]]))} =`, vs(-k * l)], li ? [e_(chH([-2, -p, -3])), vs(-6 * p)] : [e_(mH(p, -p)), vs(-p * p)], [`<span class="nw eqn">? ${BK["*"]} ${nB(-l)} = ${vs(l * p)}</span>`, vs(-p)]];
    return PIN("fl" + z.join(), { full:true, cc:"wsFlu", ask:"Quick ones.", steps:(L, key) => PARTS(Q, key), why:"" });
  }

  /* ---------- the page ---------- */
  const TYPES = [
    T_("A", "#1d4ed8", "#eff6ff", 2, "Groups of a negative number", "Jumps to draw, and tiles. Larger numbers are split into two parts.", "4 × (−3) is 4 groups of −3: −12", "How many groups?", SAFE(wGrp), { max:15 }),
    T_("B", "#6d28d9", "#faf5ff", 2, "The opposite of groups", "Follow a pattern past zero, and say why the sign changes.", "(−3) × (−4) is the opposite of 3 groups of −4: 12", "What does the first minus say?", SAFE(wOpp), { max:12 }),
    T_("C", "#c2410c", "#fff7ed", 1, "Multiplication grids", "A grid to fill in. From Medium, most of the headers are missing too.", "side × top", "The sign, then the size.", SAFE(wGrid), { max:6 }),
    T_("D", "#0f766e", "#f0fdfa", 1, "Divide: undo a multiplication", "One multiplication gives two divisions.", "(−3) × (−4) = 12, so 12 ÷ (−3) = −4", "What times it makes it?", SAFE(wDiv), { max:12 }),
    T_("E", "#0369a1", "#f0f9ff", 1, "The sign first", "Two to five factors: how many of them are negative?", "(−2) × 3 × (−5): two turns, so it is positive", "How many turns?", SAFE(wSgn), { max:8 }),
    T_("F", "#4338ca", "#eef2ff", 2, "Missing numbers", "A gap in a × or ÷ sentence, and walls of products.", "? × (−6) = 42", "Undo it.", SAFE(wMissM), { max:16 }),
    T_("G", "#b45309", "#fffbeb", 1, "Rates: from now, and ago", "Going up or down evenly, before now and after.", "falling 3 each hour, 4 hours ago: (−4) × (−3) = 12", "Which sign says ago?", SAFE(wRate), { max:12 }),
    T_("H", "#dc2626", "#fef2f2", 1, "Two minus signs", "When is it positive? It depends on what each sign is doing.", "−3 − 4 = −7, but (−3) × (−4) = 12", "What is each sign doing?", SAFE(wTwoM), { max:8 }),
    T_("I", "#15803d", "#f0fdf4", 2, "What comes first?", "A multiplication or a division is one amount. Work it out before you add.", "−6 + 4 × (−2) = −6 + (−8) = −14", "Which part is one amount?", SAFE(wFirst), { max:20 }),
    T_("J", "#be185d", "#fdf2f8", 2, "Where do the brackets go?", "With and without, needed or not, and brackets to put in.", "(2 + 3) × (−4) = −20", "What has to come first?", SAFE(wBrk), { max:18 }),
    T_("K", "#7c3aed", "#f5f3ff", 2, "The fraction bar", "It holds the top together, and the bottom too. Then write it on one line.", "(−10 + 4) ÷ 2 = −3", "What does the bar do?", SAFE(wBar), { max:16 }),
    T_("L", "#7c2d12", "#fff7ed", 1, "One line for a story", "What happens once, and what happens every time? The mean as well.", "$20, then $6 less each day: 20 + 5 × (−6)", "Once, or every time?", SAFE(wSto), { max:12 }),
    T_("M", "#0e7490", "#ecfeff", 1, "Estimate, then calculate", "The sign and the size first. With a calculator from Medium.", "about (−80 + 20) ÷ (−4) = 15", "About how much?", SAFE(wCal), { max:12 }),
    T_("N", "#b91c1c", "#fef2f2", 1, "Spot the mistake", "Somebody’s reasoning to put right.", "“we multiply before we divide”", "What went wrong?", SAFE(wMisM), { max:8 }),
    T_("O", "#1e40af", "#eff6ff", 1, "Always, sometimes or never?", "Statements to test with integers of your own.", "“A product is greater than its first number”: sometimes", "Can you find one that breaks it?", SAFE(wAsnM), { max:4, na:LO, naWhy:"Medium and Spicy" }),
    T_("P", "#a16207", "#fefce8", 1, "Make one to fit", "The answer is given. Find integers, signs and brackets that make it.", "a product of −24 and a sum of 5", "Try, then change one.", SAFE(wMakeM), { max:6, na:LO, naWhy:"Medium and Spicy" }),
    T_("Q", "#166534", "#f0fdf4", 1, "In other topics", "Substituting, points on the number plane, rules, equations, profit and loss.", "a = −3: 5 − 2a = 11", "The same four operations.", SAFE(wTop), { max:12 }),
    T_("R", "#475569", "#f8fafc", 1, "Fluency", "Eight quick ones from the whole topic.", "(−7) × (−6) = 42", "Quick ones.", SAFE(wFluM), { max:12, off:true, tag:"extra", tagCls:"extra" })
  ];
  function example(o){
    OPTS = o; if(!"ABCDEFGHIJKLMNOPQR".split("").some(onT)) return "";
    if("IJKLM".split("").some(onT) && !"ABCDEFGH".split("").some(onT)) return exS("", "5 − (−3 + 9) ÷ 2", [["Brackets", "−3 + 9 = 6", "they say what comes first"], ["One amount", "6 ÷ 2 = 3", "a division, so before the −"], ["So", "5 − 3 = 2", ""], ["Without them", "5 − (−3) + 9 ÷ 2 = 12.5", "a different answer"]]);
    return exS(ARWL([[0, -4, vs(-4), "#fdba74", 0], [-4, -8, vs(-4), "#fdba74", 0], [-8, -12, vs(-4), "#fdba74", 0], [0, 4, "4", COLI.pos, 0], [4, 8, "4", COLI.pos, 0], [8, 12, "4", COLI.pos, 0]], [-13, 13], true).replace(/width="[\d.]+mm" height="[\d.]+mm"/, 'width="86mm" height="16.500mm"'), "(−3) × (−4)", [["It says", "the opposite of 3 groups of −4", ""], ["3 groups", "3 × (−4) = −12", ""], ["The opposite", "12", "the other side of zero"], ["So", "(−3) × (−4) = 12", ""]]);
  }
  startPage({ title:"Multiplying and Dividing Integers", paper:"Multiplying and Dividing Integers", code:() => "Stage 4 · MA4\u2011INT\u2011C\u201101",
    types:TYPES, levels:LV_(["jumps, patterns and tables, and one thing first", "both signs, three factors, and which brackets are needed", "larger numbers, reasons, and brackets to put in", "work backwards, two pairs of brackets, and explain"]), example,
    yourTurn:ytQ([["AB", "Explain (−5) × (−2) to a friend with a number line. Don’t say “two negatives make a positive”."], ["C", "Make a 2 by 2 multiplication grid with −24 in it twice."], ["D", "Write three different divisions with an answer of −6."], ["EF", "Write four integers with a product of −36."], ["G", "Write a story for (−4) × (−3), and say what each number means."], ["H", "Write a sentence with two minus signs that is negative, and one that is positive."], ["IJ", "Use 2, −3 and 5 once each. How many different answers can you make?"], ["K", "Write a fraction with an integer sum on the top that is worth −4."], ["L", "Write a story that needs brackets, and the same story without them."], ["MN", "How can an estimate tell you that somebody left out the brackets on a calculator?"]], ["Which question did you check in a second way? Say how.", "Write a question like one of these for a friend, and its answer."]),
    api:{} });
