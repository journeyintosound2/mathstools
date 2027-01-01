  /* =====================================================================
     MULTIPLYING AND DIVIDING ALGEBRAIC FRACTIONS: THE WORKSHEET'S BANK (built file: do not edit)
     Written by tools/algebraic-fractions-md-quiz/build.py: the engine of the teaching tool, cut from its
     tool-shell source and wrapped; the quizzes' question makers; then the linear, functions, fractions,
     ratios, equations and algebra families' ws files, and this family's ws/mda.js. Change the tool's
     maths or these files, then re-run build.py and tools/worksheet-frame/rebuild.py . multiplying-and-dividing-algebraic-fractions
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
const SETQ = { what:false, tem:false, pred:false, lev:"mix" };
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
ENG.eq = (function(){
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

  /* ================= relate/equ.js: expressions and equations with one letter, kept as they are written (Stage 4 Equations) =================
     After stage.js, bits.js, steps.js and parts.js. An expression is written the way a class types it: "3x + 2", "2(x + 4)", "x/2 + 1", "8 + ?" (? is a gap).
       E_("3x + 2")    reads one (kept, so it is read once) → a tree, or { err } · Q_E("3x + 2 = 14") → [left, right] as strings, or { err }
       valE(e, x)      what it is worth. x: a number for the letter (and the gap), or { S:12, T:2 }
       linE(e)         [a, b] when it is ax + b, or null · letE(e) the letters in it, and "?" for a gap · solE(l, r) the number that makes l = r true, "all" or "none"
       exH(e, o)       written for the page, eqH(l, r, o) an equation. o.x puts a number in place of the letter: 3 × 4 + 2 · o.gap words in the gap
       exK(e, o)       the same as pieces for the board, rowE(sp, key, x, y, pieces, fs, o) draws them with their middle at x, rowW their width
       txE(e)          plain text, with a real minus */
  const isL = c => /[a-zA-Z]/.test(c), ECACHE = new Map();
  function readE(src){
    const s = String(src).replace(/[\u2212\u2013\u2014]/g, "-").replace(/[×✕]/g, "*").replace(/÷/g, ":").replace(/[☐□_]/g, "?").replace(/\s+/g, " ").trim(); let i = 0; const bad = m => { throw { m }; }, sk = () => { while(s[i] === " ") i++; };
    const num = () => { const m = /^\d+(?:\.\d+)?|^\.\d+/.exec(s.slice(i)); if(!m) return null; i += m[0].length; return { t:"n", v:+m[0] }; };
    function atom(){ sk(); const c = s[i]; if(c == null) bad("It stops too early."); if(/[\d.]/.test(c)) return num() || bad("Check the number."); if(c === "?"){ i++; return { t:"g" }; } if(isL(c)){ i++; return { t:"x", s:c }; } if(c === "("){ i++; const e = sum(); sk(); if(s[i] !== ")") bad("A bracket is still open."); i++; return { t:"b", e }; } bad(c === ")" ? "There is a bracket too many." : `“${c}” doesn’t fit there.`); }
    function fac(){ sk(); if(s[i] === "-"){ i++; return { t:"m", e:fac() }; } let a = atom(); for(;;){ const c = s[i]; if(c != null && (isL(c) || c === "(" || c === "?" ) && (a.t !== "x" || c === "(")){ a = { t:"*", a, b:atom(), im:true }; continue; } if(c != null && isL(c) && a.t === "x") bad("Use one letter, not a word."); if(c === "²" || c === "^") bad("Powers aren’t used here."); break; } return a; }
    function term(){ let a = fac(); for(;;){ sk(); const c = s[i]; if(c === "*"){ i++; a = { t:"*", a, b:fac() }; } else if(c === "/"){ i++; a = { t:"/", a, b:fac() }; } else if(c === ":"){ i++; a = { t:":", a, b:fac() }; } else return a; } }
    function sum(){ const L = [{ s:1, e:term() }]; for(;;){ sk(); const c = s[i]; if(c === "+" || c === "-"){ i++; L.push({ s:c === "+" ? 1 : -1, e:term() }); } else break; } return L.length > 1 ? { t:"+", L } : L[0].e; }
    try { if(!s) bad("Type something first."); const e = sum(); sk(); if(i < s.length) bad(`“${s[i]}” doesn’t fit there.`); return e; } catch(x){ if(x && x.m) return { err:x.m }; throw x; }
  }
  function E_(e){ if(typeof e !== "string") return e; let r = ECACHE.get(e); if(!r){ r = readE(e); ECACHE.set(e, r); } return r; }
  function Q_E(src){ const p = String(src).split("="); if(p.length < 2) return { err:"An equation needs an = sign." }; if(p.length > 2) return { err:"Use one = sign." }; if(!p[0].trim() || !p[1].trim()) return { err:"Something is missing on one side of the = sign." }; for(const s of p){ const e = E_(s.trim()); if(e.err) return e; } return p.map(s => s.trim()); }
  function valE(e, x){
    e = E_(e); switch(e.t){ case "n": return e.v; case "x": return x && typeof x === "object" ? x[e.s] : x; case "g": return x && typeof x === "object" ? x["?"] : x; case "b": return valE(e.e, x); case "m": return r6(-valE(e.e, x)); case "*": return r6(valE(e.a, x) * valE(e.b, x)); case "/": case ":": return r6(valE(e.a, x) / valE(e.b, x)); case "+": return r6(e.L.reduce((a, z) => a + z.s * valE(z.e, x), 0)); } return NaN;
  }
  function letE(e, S){ e = E_(e); S = S || new Set(); if(e.t === "x") S.add(e.s); else if(e.t === "g") S.add("?"); else if(e.L) e.L.forEach(z => letE(z.e, S)); else ["a", "b", "e"].forEach(k => { if(e[k]) letE(e[k], S); }); return S; }
  /* exact enough for anything typed: a and b are found at two places and tried at three more */
  const rawV = (e, x) => { e = E_(e); switch(e.t){ case "n": return e.v; case "x": case "g": return x; case "b": return rawV(e.e, x); case "m": return -rawV(e.e, x); case "*": return rawV(e.a, x) * rawV(e.b, x); case "/": case ":": return rawV(e.a, x) / rawV(e.b, x); case "+": return e.L.reduce((a, z) => a + z.s * rawV(z.e, x), 0); } return NaN; };
  function linE(e){ const b = rawV(e, 0), a = rawV(e, 1) - b; return isFinite(a) && isFinite(b) && [2, -3, 7].every(x => Math.abs(rawV(e, x) - a * x - b) < 1e-9 * (1 + Math.abs(a) + Math.abs(b))) ? [a, b] : null; }
  function solE(l, r){ const p = linE(l), q = linE(r); if(!p || !q) return null; const a = p[0] - q[0], b = q[1] - p[1]; return Math.abs(a) < 1e-9 ? Math.abs(b) < 1e-9 ? "all" : "none" : r6(b / a); }

  /* ---------------- written out ---------------- */
  /* pieces: ["t", words], ["x", letter], ["v", a number put in for a letter], ["f", pieces above, pieces below], ["g"] a gap. o.x a number in place of the letter */
  function exK(e, o){
    e = E_(e); o = o || {}; const K = []; let first = true; const T = s => { const z = K[K.length - 1]; if(z && z[0] === "t") z[1] += s; else K.push(["t", s]); }, has = o.x != null, val = s => typeof o.x === "object" ? o.x[s] : o.x, V = s => { const v = val(s), t = vs(v, 4); if(!isInt(r6(v * 1e4)) && typeof frV === "function"){ const q = frV(Math.abs(v)); if(v < 0) T(first ? MINUS : `(${MINUS}`); K.push(["f", [["v", String(q.n)]], [["v", String(q.d)]]]); if(v < 0 && !first) T(")"); return; } if(v < 0 && !first){ T("("); K.push(["v", t]); T(")"); } else K.push(["v", t]); };
    const isX = z => z.t === "x" || z.t === "g", put = z => isX(z) && has && val(z.t === "g" ? "?" : z.s) != null;
    function go(e){
      switch(e.t){
        case "n": T(vs(e.v, 4)); break;
        case "x": if(put(e)) V(e.s); else K.push(["x", e.s]); break;
        case "g": if(put(e)) V("?"); else K.push(["g"]); break;
        case "b": T("("); first = true; go(e.e); T(")"); break;
        case "m": T(MINUS); first = false; go(e.e); break;
        case "*": go(e.a); first = false; if(!e.im || put(e.b) || has && e.b.t === "b" && e.a.t !== "n") T(" × "); else if(put(e.a)) T(" × "); go(e.b); break;
        case ":": go(e.a); first = false; T(" ÷ "); go(e.b); break;
        case "/": { const u = z => z.t === "b" ? z.e : z; K.push(["f", exK(u(e.a), o), exK(u(e.b), o)]); break; }
        case "+": e.L.forEach((z, i) => { if(i) T(z.s > 0 ? " + " : ` ${MINUS} `); else if(z.s < 0) T(MINUS); if(i) first = false; go(z.e); }); break;
      } first = false;
    }
    go(e); return K;
  }
  const kH = K => K.map(z => z[0] === "t" ? esc(z[1]) : z[0] === "x" ? `<i class="lv xL">${z[1]}</i>` : z[0] === "v" ? `<b class="xV">${z[1]}</b>` : z[0] === "g" ? `<span class="gapB"></span>` : `<span class="fr"><span class="fn">${kH(z[1])}</span><span class="fd">${kH(z[2])}</span></span>`).join("");
  const exH0 = (e, o) => kH(exK(e, o)), exH = (e, o) => `<span class="nw eqn">${exH0(e, o)}</span>`, eqH0 = (l, r, o) => `${exH0(l, o)} ${o && o.s || "="} ${exH0(r, o)}`, eqH = (l, r, o) => `<span class="nw eqn">${eqH0(l, r, o)}</span>`;
  const kT = K => K.map(z => z[0] === "f" ? `${kT(z[1])}/${kT(z[2])}` : z[0] === "g" ? "☐" : z[1]).join(""), txE = (e, o) => kT(exK(e, o));
  /* on the board */
  const eqG = (K, c) => K.map(z => z[0] === "f" ? { f:[kB(z[1]), kB(z[2])] } : z[0] === "g" ? { g:1 } : { t:kB([z]) }), kB = K => K.map(z => z[0] === "x" ? `[p]~${z[1]}~[/]` : z[0] === "v" ? `[p]${z[1]}[/]` : z[0] === "t" ? z[1] : "").join("");
  const adjW = (a, fs) => a.g ? fs * 1.05 : a.f ? fracW(a.f[0], a.f[1], fs * .8) + fs * .12 : txW(a.t, fs);
  /* neighbouring words are joined, so that spaces are kept */
  function joinK(K){ const A = []; eqG(K).forEach(z => { const p = A[A.length - 1]; if(z.t != null && p && p.t != null) p.t += z.t; else A.push(Object.assign({}, z)); }); return A; }
  const rowW = (K, fs) => joinK(K).reduce((w, z) => w + adjW(z, fs), 0);
  function rowE(sp, key, x, y, K, fs, o){
    o = o || {}; const op = o.o == null ? 1 : o.o; if(op < .01) return 0; const A = joinK(K), W = A.reduce((w, z) => w + adjW(z, fs), 0); let cx = o.a === "start" ? x : o.a === "end" ? x - W : x - W / 2; const T = { fs, c:o.c || COL.ink, fix:true, own:true, halo:o.halo, o:op, z:o.z == null ? 3 : o.z };
    A.forEach((z, i) => { const w = adjW(z, fs), m = cx + w / 2; if(z.f) fracS(sp, key + i, m, y - fs * .3, z.f[0], z.f[1], { fs:fs * .8, c:T.c, o:op, halo:o.halo, z:T.z }); else if(z.g) sp.push(rawS(key + i, `<rect x="${f1(cx + fs * .12)}" y="${f1(y - fs * .76)}" width="${f1(fs * .8)}" height="${f1(fs * .92)}" rx="${f1(fs * .14)}" fill="#faf5ff" stroke="${COL.times}" stroke-width="${f1(Math.max(1.6, fs * .08))}"/>`, { z:T.z, o:op })); else { const q = plain(z.t), d = (/^ /.test(q) ? 1 : 0) - (/ $/.test(q) ? 1 : 0); sp.push(txS(key + i, m + d * (txW("1 1", fs) - txW("11", fs)) / 2, y, z.t, T)); } cx += w; }); return W;   // a space at the end of a piece isn't drawn, so its place is kept
  }
  return { ECACHE, E_, FR, GR, LV, MINUS, NB, NUM, O, PN, PT, PU, Q_E, RAD, SENT, SQ, VF, absR, adjW, asDec, cap, clamp, decE, decS, dist, ease, eqG, eqH, eqH0, eqP, esc, exH, exH0, exK, exact, gcd, isInt, isL, joinK, kB, kH, kT, lerp, lerp2, letE, linE, listAnd, mixV, money, neg, pick, r6, rat, ratH, ratT, rawV, readE, reduceMotion, rnd, rowE, rowW, seg, shuffle, signed, solE, tabX, txE, valE, vs };
})();
ENG.al = (function(){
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

  const up1 = z => z.charAt(0).toUpperCase() + z.slice(1);
  /* ================= relate/letters.js: a letter stands for a number (Stage 4 Algebraic Techniques, 29 December 2026) =================
     After stage.js, bits.js, steps.js and parts.js. An expression is a string, as a class writes it: "3n + 2", "2n^2", "n/4", "{n + 3}/{2}", "4(n + 1)", "3 × n".
     Unlike equ.js it knows powers, two letters side by side (ab) and an expression written in full (3 × a × b).
       writing    AX(s) for the page, AX(s, { L:{ n:5 } }) with numbers put in: 3 × 5 + 2 · axT(s) plain words · axB(s) for a board label, axS(sp, key, x, y, s, fs, o) on the board (with fractions), axW its width
                  the first letter of a question is purple; the letters in LET2 are teal
       values     vA(s, { n:5 }) what it is worth · letA(s) its letters · chkA(s) null, or what is wrong with something typed
       pictures   a state is a plain object, drawn on its way from A to B:
         stS   strips on a number line, to scale: { m:"st", L:{ n:5 }, lo, hi, M, rows:["n + 3", "8"], tr:[tried numbers], cmp, vals, scan:[from, to] }. A knob with the letter in it slides along the line; ✓ and ✗ stay under every number tried
         arS   rows of a letter: { m:"ar", S:[{ r:3, c:"n", cp:1, cut:0, t:"3n" }], L, W, H }: 3 rows of n, n rows of n, a bar of n cut into 4, with a line to slide n along when sl:{ lo, hi } is there
         shS   an expression that is written shorter: { m:"sh", T:"3:c ×:o n:a", ar }. Each sign has a name after the colon, so it knows where to go: "3:c n:a". A power is ^2:b, a fraction [n:a|4:d]:bar
         caS   the terms of an expression on cards: { m:"ca", T:["5x", "−3", "+2y"], cut, hi:"t" | "c" | "k", L }
       hands      G.sl = the line and its knobs, set by the picture that has one · slAt(p) the letter and its place under a finger */
  const LET2 = new Set(), ATC = new Map(), HALF = { "½":.5, "¼":.25, "¾":.75, "⅓":1 / 3, "⅕":.2 };
  function AT(src){
    if(Array.isArray(src)) return src; let r = ATC.get(src); if(r) return r;
    const s = String(src).replace(/[\u2013\u2014-]/g, "\u2212").replace(/\*/g, "×"); let i = 0;
    const one = () => { const c = s[i]; if(HALF[c]){ i++; return { k:"n", s:c }; } if(/[\d.]/.test(c)){ const m = /^\d*\.?\d+/.exec(s.slice(i)); i += m ? m[0].length : 1; return { k:"n", s:m ? m[0] : "0" }; } if(/[a-zA-Z]/.test(c)){ i++; return { k:"x", s:c }; } if(c === "^"){ i += 2; return { k:"^", s:s[i - 1] }; } return null; };
    const den = () => { if(s[i] === "{"){ i++; const b = seq("}"); i++; return b; } const b = []; while(i < s.length && /[\d.a-zA-Z^]/.test(s[i])) b.push(one()); return b; };
    function seq(stop){ const O = []; while(i < s.length && s[i] !== stop){ const c = s[i]; if(c === " "){ i++; continue; } const t = one(); if(t){ O.push(t); continue; } i++;
      if(c === "{"){ const a = seq("}"); i++; if(s[i] === "/"){ i++; O.push({ k:"f", a, b:den() }); } else O.push(...a); }
      else if(c === "/"){ const a = []; while(O.length && /[nx^]/.test(O[O.length - 1].k)) a.unshift(O.pop()); O.push({ k:"f", a, b:den() }); }
      else if(c === "(" || c === ")") O.push({ k:c }); else if(c === "?") O.push({ k:"?" }); else O.push({ k:"o", s:c }); } return O; }
    r = seq(""); ATC.set(src, r); return r;
  }
  const isBin = (T, i) => { const p = T[i - 1]; return !!p && p.k !== "o" && p.k !== "("; }, endsF = z => z && /[nxvf^)]/.test(z.k), startsF = z => z && /[xvf(]/.test(z.k);
  /* numbers in place of the letters: the × that wasn’t written comes back */
  function putA(src, L){
    const T = AT(src).map(z => z.k === "x" && L[z.s] != null ? { k:"v", s:vs(L[z.s], 4), n:L[z.s], of:z.s } : z.k === "f" ? { k:"f", a:putA(z.a, L), b:putA(z.b, L) } : z), O = [];
    /* what is written side by side after a ÷ is one number: 6x ÷ 2x is 6 × 5 ÷ (2 × 5) */
    const op1 = {}, cl1 = {}; T.forEach((z, i) => { if(z.k !== "o" || z.s !== "÷") return; let j = i + 1, d = 0, n = 0; for(; j < T.length; j++){ const y = T[j]; if(y.k === ")" && !d || y.k === "o" && !d) break; if(!d && y.k !== "^" && y.k !== ")") n++; if(y.k === "(") d++; if(y.k === ")") d--; } if(n > 1){ op1[i + 1] = 1; cl1[j - 1] = 1; } });
    T.forEach((z, i) => { const p = T[i - 1]; if(op1[i]) O.push({ k:"(" }); if(p && endsF(p) && (startsF(z) || z.k === "n" && p.k !== "n")) O.push({ k:"o", s:"×" }); O.push(z.k === "v" && z.n < 0 && (i || T[1] && T[1].k === "^") ? { k:"v", s:`(${z.s})`, of:z.of } : z); if(cl1[i]) O.push({ k:")" }); }); return O;
  }
  const lc = l => LET2.has(l) ? "yL" : "xL", lcB = l => LET2.has(l) ? "t" : "p";
  const axH0 = T => T.map((z, i) => z.k === "x" ? `<i class="lv ${lc(z.s)}">${z.s}</i>` : z.k === "v" ? `<b class="xV ${lc(z.of)}">${z.s}</b>` : z.k === "^" ? `<sup>\u200b${z.s}</sup>` : z.k === "f" ? FR((z.a.length > 1 ? "\u200b" : "") + axH0(z.a), (z.b.length > 1 ? "\u200b" : "") + axH0(z.b)) : z.k === "?" ? `<span class="gapB"></span>` : z.k === "o" ? isBin(T, i) ? ` ${esc(z.s)} ` : esc(z.s) : z.k === "n" ? z.s : z.k).join("");
  const AXc = new Map(), AX = (s, o) => { if(o && o.L) return `<span class="nw eqn">${axH0(putA(s, o.L))}</span>`; const k = s + "|" + [...LET2].join(""); let h = AXc.get(k); if(!h){ h = `<span class="nw eqn">${axH0(AT(s))}</span>`; AXc.set(k, h); } return h; };
  const axT0 = T => T.map((z, i) => z.k === "^" ? { 2:"²", 3:"³" }[z.s] || "^" + z.s : z.k === "f" ? `${z.a.length > 1 && z.a.some(y => y.k === "o") ? `(${axT0(z.a)})` : axT0(z.a)}/${axT0(z.b)}` : z.k === "?" ? "☐" : z.k === "o" ? isBin(T, i) ? ` ${z.s} ` : z.s : z.s || z.k).join(""), axT = s => axT0(AT(s));
  /* what it is worth */
  function vA(src, L){
    const T = AT(src); let i = 0; L = L || {};
    const atom = () => { const z = T[i++]; if(!z) return NaN; if(z.k === "n") return HALF[z.s] || +z.s; if(z.k === "x") return L[z.s] == null ? NaN : L[z.s]; if(z.k === "f") return vA(z.a, L) / vA(z.b, L); if(z.k === "("){ const v = sum(); i++; return v; } return NaN; };
    const pow = () => { let v = atom(); while(T[i] && T[i].k === "^") v = Math.pow(v, +T[i++].s); return v; };
    const prod = () => { let v = pow(); for(;;){ const z = T[i]; if(!z) break; if(z.k === "o" && z.s === "×"){ i++; v *= pow(); } else if(z.k === "o" && z.s === "÷"){ i++; let d = pow(); while(T[i] && /[xf(n]/.test(T[i].k)) d *= pow(); v /= d; } else if(/[xf(n]/.test(z.k)) v *= pow(); else break; } return v; };
    const sum = () => { let s = 1, v; if(T[i] && T[i].k === "o" && /[\u2212+]/.test(T[i].s)) s = T[i++].s === "+" ? 1 : -1; v = s * prod(); while(T[i] && T[i].k === "o" && /[\u2212+]/.test(T[i].s)){ const g = T[i++].s === "+" ? 1 : -1; v += g * prod(); } return v; };
    return r6(sum());
  }
  function letA(src, S1){ S1 = S1 || []; AT(src).forEach(z => { if(z.k === "x" && !S1.includes(z.s)) S1.push(z.s); if(z.k === "f"){ letA(z.a, S1); letA(z.b, S1); } }); return S1; }
  /* something a class typed: null when it can be read */
  function chkA(src){
    const s = String(src).trim(), D = "Something is missing. Check the signs and the brackets."; if(!s) return "Type something first."; const bad = /[^\da-zA-Z\s+\-\u2212\u2013×*÷/().^²³]/.exec(s); if(bad) return `“${bad[0]}” can’t be used here. Use letters, numbers, + − × ÷ and brackets.`; if(/[a-zA-Z]{3,}/.test(s)) return "Use a letter for each number, not a word."; if(/\^(?![2-9])/.test(s) || /\^\d\d/.test(s)) return "Use a power from 2 to 9.";
    let d = 0; for(const c of s){ if(c === "(") d++; if(c === ")" && --d < 0) return "There is a bracket too many."; } if(d) return "A bracket isn’t closed."; if(/\(\s*\)/.test(s)) return D; const T = AT(tidyA(s)), Z = {}; letA(T).forEach(l => { Z[l] = 1.37; });
    for(let i = 0; i < T.length; i++){ const z = T[i], p = T[i - 1], n = T[i + 1]; if(z.k === "o" && (!n || n.k === "o" || n.k === ")")) return D; if(z.k === "o" && !isBin(T, i) && !/[\u2212+]/.test(z.s)) return D; if(z.k === "^" && !endsF(p)) return D; if(z.k === "f" && (!z.a.length || !z.b.length)) return D; if(z.k === "n" && p && p.k === "n") return "Put a sign between the numbers, such as × or +."; } if(!isFinite(vA(T, Z))) return D; return null;
  }
  /* ² and ³ as ^2 and ^3, and / in a sum as a fraction bar */
  const tidyA = s => String(s).trim().replace(/²/g, "^2").replace(/³/g, "^3").replace(/\*/g, "×").replace(/[-\u2013]/g, "\u2212").replace(/\)\s*\/\s*\(/g, ")÷(").replace(/\(([^()]*)\)\s*\/\s*(\d+|[a-zA-Z])/g, "{$1}/{$2}").replace(/\s*\/\s*/g, "/");


  /* ================= relate/words.js: words that say what happens to a number, and the expression for them (Stage 4 Algebraic Techniques, 29 December 2026) =================
     After letters.js. A sentence is read into a tree; the tree is written as an expression, worked out, or drawn.
       trees      a leaf { v:5 | "n", w:[words] } · a node { o:"+" | "−" | "×" | "÷", a, b, w:[words] }, in the order the maths is written: “5 less than n” is − with a = n and b = 5. w is where it was said
       reading    readW("5 less than n") → { T:[trees that mean different things], K:[words] } or { err }. Two trees: the sentence can be read in two ways
       writing    exW(tree) the short way, for AX: "3(n + 5)" · fuW(tree) in full: "3 × (n + 5)" · tkW2(tree, { full, L }) for the board: each part keeps the name of its word · evW(tree, L) what it is worth
       saying     PH: the ways to say one step · sayW(kind, c, b, l) every clear way to say an + b, a(n + b), n/a + b …, for a letter l
       pictures   a state is a plain object, drawn on its way from A to B:
         wdS   a sentence, the expression under it with a thread from each word to its part, and strips under that: { m:"wd", s:"5 less than n", i:0 (which reading), L:{ n:20 }, nm:1 numbers in place of the letter, x:0 | 1 the expression is there, full:1, rows:[{ e:"n" }, { e:"n − 5", v:1, cut }], M, sl:{ lo, hi } }
         odS   the same two steps in two orders: { m:"od", c:3, b:2, s:"+" | "−", dv, L, nm, up:[0..2, 0..2] how far each chain has come, rw, ex, df, sl }
         scS   sentences on cards: { m:"sc", S:[…], V:[expressions] or null, L, out:[…], hi }
         ptS   an expression as a pattern, a column for each n: { m:"pt", E:["3n + 2"], N:4, up:4, df, far:10, T:1 } */
  const NUMW = ["zero", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten", "eleven", "twelve"], PARTN = { half:2, third:3, quarter:4, fifth:5, sixth:6, eighth:8, tenth:10 }, MULN = { double:2, twice:2, triple:3 };
  const leafW = (v, i) => ({ v, w:[i] }), nodeW = (o, a, b, ...w) => ({ o, a, b, w }), isLf = e => e.v != null;
  const evW = (e, L) => isLf(e) ? typeof e.v === "number" ? e.v : L[e.v] : ((a, b) => e.o === "+" ? a + b : e.o === "−" ? a - b : e.o === "×" ? a * b : a / b)(evW(e.a, L), evW(e.b, L));
  const numW = e => isLf(e) && typeof e.v === "number", sumW = e => !isLf(e) && /[+−]/.test(e.o), letsW = (e, S1) => { S1 = S1 || []; if(isLf(e)){ if(typeof e.v !== "number" && !S1.includes(e.v)) S1.push(e.v); } else { letsW(e.a, S1); letsW(e.b, S1); } return S1; };
  const opsW = e => isLf(e) ? 0 : 1 + opsW(e.a) + opsW(e.b), hasD = e => !isLf(e) && (e.o === "÷" || hasD(e.a) || hasD(e.b));

  /* ---------------- reading a sentence ---------------- */
  function readW(src){
    const K = String(src).trim().replace(/[.!?]+$/, "").replace(/’/g, "'").split(/\s+|(?=,)/).filter(Boolean), W = K.map(k => k.toLowerCase()), N = W.length, wd = i => W[i];
    if(!N) return { err:"Type a sentence first." };
    const bad = K.find(k => /[^\w.,'%$-]/.test(k)); if(bad) return { err:`Use words here, not “${esc(bad)}”. For example, 5 less than n.` };
    const val = i => { const w = wd(i); if(/^\d+(\.\d+)?$/.test(w)) return +w; const n = NUMW.indexOf(w); return n > 0 ? n : /^[a-z]$/.test(w) && !(w === "a" && /^(half|third|quarter|fifth|sixth|eighth|tenth|number)$/.test(wd(i + 1) || "")) ? w : null; };
    const at = (i, ...w) => w.every((z, j) => wd(i + j) === z), memo = new Map();
    /* the ways to read words i to j as a number. weak: it has a “more than” or a “less than” that isn’t inside anything */
    function ex(i, j){
      if(i >= j) return []; const key = i + "/" + j; if(memo.has(key)) return memo.get(key); const O = []; memo.set(key, O); const put = (t, weak) => O.push({ t, weak:!!weak });
      if(j - i === 1){ const v = val(i); if(v != null) put(leafW(v, i)); return O; }
      if(at(i, "the") || at(i, "a") && !/^(sum|product)$/.test(wd(i + 1)) && PARTN[wd(i + 1)]) ex(i + 1, j).forEach(z => put(z.t, z.weak));
      if(MULN[wd(i)]) ex(at(i + 1, "of") ? i + 2 : i + 1, j).forEach(z => put(nodeW("×", { v:MULN[wd(i)], w:[i] }, z.t, i), 0));
      { const k = at(i, "one") && PARTN[wd(i + 1)] ? i + 1 : i, p = PARTN[wd(k)]; if(p && (at(k + 1, "of") || p === 2 && k === i)) ex(at(k + 1, "of") ? k + 2 : k + 1, j).forEach(z => put(nodeW("÷", z.t, { v:p, w:[k] }, k), 0)); }
      if((at(i, "sum") || at(i, "product")) && at(i + 1, "of")) for(let k = i + 3; k < j - 1; k++) if(wd(k) === "and") ex(i + 2, k).forEach(a => ex(k + 1, j).forEach(b => put(nodeW(at(i, "sum") ? "+" : "×", a.t, b.t, i), 0)));
      const inf = (k, n, f, lw, rw) => { const A = ex(i, k), B = A.length ? ex(k + n, j) : []; A.forEach(a => { if(a.weak && !lw) return; B.forEach(b => put(f(a.t, b.t, k), rw || b.weak)); }); };
      for(let k = i + 1; k < j - 1; k++){
        const w = wd(k), w2 = wd(k + 1);
        if(w === "plus") inf(k, 1, (a, b, q) => nodeW("+", a, b, q)); if(w === "minus") inf(k, 1, (a, b, q) => nodeW("−", a, b, q)); if(w === "times") inf(k, 1, (a, b, q) => nodeW("×", a, b, q));
        if(w === "take" && w2 === "away") inf(k, 2, (a, b, q) => nodeW("−", a, b, q, q + 1));
        if((w === "lots" || w === "groups") && w2 === "of") inf(k, 2, (a, b, q) => nodeW("×", a, b, q, q + 1));
        if(w === "multiplied" && w2 === "by") inf(k, 2, (a, b, q) => nodeW("×", a, b, q, q + 1)); if(w === "divided" && w2 === "by") inf(k, 2, (a, b, q) => nodeW("÷", a, b, q, q + 1));
        if(w === "increased" && w2 === "by") inf(k, 2, (a, b, q) => nodeW("+", a, b, q, q + 1)); if((w === "decreased" || w === "reduced") && w2 === "by") inf(k, 2, (a, b, q) => nodeW("−", a, b, q, q + 1));
        if(w === "more" && w2 === "than") inf(k, 2, (a, b, q) => nodeW("+", b, a, q, q + 1), 0, 1); if((w === "less" || w === "fewer") && w2 === "than") inf(k, 2, (a, b, q) => nodeW("−", b, a, q, q + 1), 0, 1);
        if(w === "added" && w2 === "to") inf(k, 2, (a, b, q) => nodeW("+", b, a, q, q + 1)); if(w === "subtracted" && w2 === "from") inf(k, 2, (a, b, q) => nodeW("−", b, a, q, q + 1));
      }
      return O;
    }
    const T = z => z.map(y => y.t), pairs = (i, j, sep, f) => { const O = []; for(let k = i + 1; k < j - 1; k++) if(wd(k) === sep) T(ex(i, k)).forEach(a => T(ex(k + 1, j)).forEach(b => O.push(f(a, b)))); return O; };
    /* an instruction: add 5 to n */
    function imp(i, j){
      if(at(i, "add")) return pairs(i + 1, j, "to", (a, b) => nodeW("+", b, a, i)); if(at(i, "subtract")) return pairs(i + 1, j, "from", (a, b) => nodeW("−", b, a, i));
      if(at(i, "take", "away")) return pairs(i + 2, j, "from", (a, b) => nodeW("−", b, a, i, i + 1));
      if(at(i, "take")){ const O = []; for(let k = i + 2; k < j - 1; k++) if(wd(k) === "from"){ const aw = wd(k - 1) === "away"; T(ex(i + 1, aw ? k - 1 : k)).forEach(a => T(ex(k + 1, j)).forEach(b => O.push(nodeW("−", b, a, i, ...(aw ? [k - 1] : []))))); } return O; }
      if(at(i, "multiply")) return pairs(i + 1, j, "by", (a, b) => nodeW("×", a, b, i)); if(at(i, "divide")) return pairs(i + 1, j, "by", (a, b) => nodeW("÷", a, b, i));
      if(at(i, "increase")) return pairs(i + 1, j, "by", (a, b) => nodeW("+", a, b, i)); if(at(i, "decrease") || at(i, "reduce")) return pairs(i + 1, j, "by", (a, b) => nodeW("−", a, b, i));
      if(at(i, "share")){ const O = []; for(let k = i + 2; k < j - 1; k++) if(/^(between|among)$/.test(wd(k))){ const e = /^(people|friends|students)$/.test(wd(j - 1)) ? j - 1 : j, q = wd(k - 1) === "equally" ? k - 1 : k; T(ex(i + 1, q)).forEach(a => T(ex(k + 1, e)).forEach(b => O.push(nodeW("÷", a, b, i)))); } return O; }
      if(at(i, "halve")) return T(ex(i + 1, j)).map(a => nodeW("÷", a, { v:2, w:[i] }, i)); return [];
    }
    /* what happens next: then add 2 */
    function nxt(i, j, P){
      const X = (a, f) => T(ex(a, j)).flatMap(b => P.map(p => f(p, b))), it = wd(i + 1) === "it" ? 1 : 0;
      if(at(i, "add") || at(i, "plus")) return X(i + 1, (p, b) => nodeW("+", p, b, i)); if(at(i, "subtract") || at(i, "minus")) return X(i + 1, (p, b) => nodeW("−", p, b, i));
      if(at(i, "take", "away")) return X(i + 2, (p, b) => nodeW("−", p, b, i, i + 1)); if(at(i, "take") && wd(j - 1) === "away"){ return T(ex(i + 1, j - 1)).flatMap(b => P.map(p => nodeW("−", p, b, i, j - 1))); }
      if(at(i, "multiply") && wd(i + 1 + it) === "by") return X(i + 2 + it, (p, b) => nodeW("×", p, b, i)); if(at(i, "times")) return X(i + 1, (p, b) => nodeW("×", p, b, i));
      if(at(i, "divide") && wd(i + 1 + it) === "by") return X(i + 2 + it, (p, b) => nodeW("÷", p, b, i)); if(at(i, "divided", "by")) return X(i + 2, (p, b) => nodeW("÷", p, b, i, i + 1));
      if((at(i, "double") || at(i, "triple") || at(i, "halve")) && (j === i + 1 || j === i + 2 && it)) return P.map(p => nodeW(at(i, "halve") ? "÷" : "×", p, { v:at(i, "triple") ? 3 : 2, w:[i] }, i)); return [];
    }
    /* cut at commas and at “then” */
    const S1 = []; let s0 = 0, i = 0; while(i <= N){ if(i === N || wd(i) === "," || wd(i) === "then" || wd(i) === "and" && wd(i + 1) === "then"){ if(i > s0) S1.push([s0, i]); while(i < N && (wd(i) === "," || wd(i) === "then" || wd(i) === "and")) i++; s0 = i; if(i >= N) break; continue; } i++; }
    if(!S1.length) return { err:"Type a sentence first." };
    let P = T(ex(...S1[0])).concat(imp(...S1[0])); for(const [a, b] of S1.slice(1)){ if(!P.length) break; P = nxt(a, b, P); }
    if(!P.length) return { err:null };
    const L1 = {}, L2 = {}, U = []; P.forEach(t => letsW(t).forEach((l, q) => { L1[l] = 7.31 + q * 3.17; L2[l] = 2.93 + q * 1.71; })); const sg = t => [evW(t, L1), evW(t, L2)].map(v => isFinite(v) ? v.toFixed(6) : "x").join(); const seen = new Set(); P.sort((a, b) => opsW(a) - opsW(b)).forEach(t => { const k = sg(t); if(!seen.has(k)){ seen.add(k); U.push(t); } });
    return { T:U, K };
  }

  /* ---------------- writing it ---------------- */
  const lfW = (e, L) => typeof e.v === "number" ? vs(e.v) : L ? vs(L[e.v]) : e.v;
  /* the number in front, then the letter */
  const cxW = e => numW(e.b) && !numW(e.a) ? [e.b, e.a] : [e.a, e.b];
  function exW(e){
    if(isLf(e)) return lfW(e); if(e.o === "+") return `${exW(e.a)} + ${exW(e.b)}`; if(e.o === "−") return `${exW(e.a)} − ${sumW(e.b) ? `(${exW(e.b)})` : exW(e.b)}`;
    if(e.o === "÷"){ const a = exW(e.a), b = exW(e.b); return sumW(e.a) || !isLf(e.b) || a.length > 1 && !/^\d+$/.test(a) ? `{${a}}/{${b}}` : `${a}/${b}`; }
    const [c, x] = cxW(e); if(numW(c) && numW(x)) return `${exW(c)} × ${exW(x)}`; if(sumW(x)) return `${sumW(c) ? `(${exW(c)})` : exW(c)}(${exW(x)})`; if(sumW(c)) return `${exW(x)}(${exW(c)})`; if(isLf(c) && isLf(x)) return c.v === x.v ? `${c.v}^2` : exW(c) + exW(x); return `${exW(c)} × ${exW(x)}`;
  }
  const brW = (e, p) => !isLf(e) && (p === "×" ? sumW(e) || e.o === "÷" : p === "÷1" ? sumW(e) : p === "÷2" ? !isLf(e) : p === "−2" ? sumW(e) : false);
  function fuW(e, L){ if(isLf(e)) return lfW(e, L); const f = (z, p) => brW(z, p) ? `(${fuW(z, L)})` : fuW(z, L); return e.o === "+" || e.o === "−" ? `${fuW(e.a, L)} ${e.o} ${f(e.b, e.o === "−" ? "−2" : "")}` : e.o === "×" ? `${f(e.a, "×")} × ${f(e.b, "×")}` : `${f(e.a, "÷1")} ÷ ${f(e.b, "÷2")}`; }
  /* for the board: every part has the place of its word in its name. full: every sign is written, in the order it was said */
  function tkW2(e, o){
    o = o || {}; const lf = z => `${lfW(z, o.L)}:v${z.w[0]}`, op = z => `o${z.w[0]}`, br = (z, go) => go ? `(:l${op(z)} ${f(z)} ):r${op(z)}` : f(z);
    function f(z){
      if(isLf(z)) return lf(z); if(z.o === "+" || z.o === "−") return `${f(z.a)} ${z.o}:${op(z)} ${br(z.b, z.o === "−" && sumW(z.b))}`;
      if(z.o === "÷") return o.full ? `${br(z.a, brW(z.a, "÷1"))} ÷:${op(z)} ${br(z.b, brW(z.b, "÷2"))}` : `[${f(z.a)}|${f(z.b)}]:${op(z)}`;
      if(o.full) return `${br(z.a, brW(z.a, "×"))} ×:${op(z)} ${br(z.b, brW(z.b, "×"))}`; const [c, x] = cxW(z), s = isLf(c) && isLf(x) && !(numW(c) && numW(x)) || sumW(x) || sumW(c); return sumW(c) ? `${f(x)} ${br(c, 1)}` : s ? `${f(c)} ${br(x, sumW(x))}` : `${f(c)} ×:${op(z)} ${f(x)}`;
    }
    return f(e);
  }

  /* ---------------- the ways to say one step. {c} a number, {n} the letter ---------------- */
  const PH = {
    "+":["{c} more than {n}", "add {c} to {n}", "{n} plus {c}", "the sum of {n} and {c}", "{n} increased by {c}"],
    "−":["{c} less than {n}", "{n} take away {c}", "take {c} away from {n}", "subtract {c} from {n}", "{n} minus {c}", "{n} decreased by {c}"],
    "r−":["{n} less than {c}", "{c} take away {n}", "take {n} away from {c}", "subtract {n} from {c}", "{c} minus {n}"],
    "×":["{c} times {n}", "multiply {n} by {c}", "{c} groups of {n}", "the product of {c} and {n}"],
    "÷":["{n} divided by {c}", "divide {n} by {c}"],
    "r÷":["{c} divided by {n}", "divide {c} by {n}"] }, PARTW2 = { 2:"half", 3:"third", 4:"quarter", 5:"fifth", 10:"tenth" };
  const fillW = (s, c, l) => s.replace(/\{c\}/g, vs(c)).replace(/\{n\}/g, l), ptW = c => PARTW2[c] ? c === 2 ? "half of {n}" : `a ${PARTW2[c]} of {n}` : null;
  const phW = (o, c) => [...(o === "×" && c === 2 ? ["double {n}", "twice {n}"] : o === "×" && c === 3 ? ["triple {n}"] : o === "÷" && PARTW2[c] ? [ptW(c)] : []), ...PH[o]];
  /* every clear way to say it. kind: "ab" an + b · "a(b" a(n + b) · "d+b" n/a + b · "(d" (n + b)/a · "r" b − an. b < 0 takes away */
  function sayW(kind, a, b, l){
    const B = Math.abs(b), pl = b > 0, x = s => fillW(s, a, l), t1 = x(`multiply {n} by {c}`), dv = x("divide {n} by {c}"), an = a === 2 ? `double ${l}` : `${a} times ${l}`, pn = PARTW2[a] ? x(ptW(a)) : null, ad = pl ? `add ${B}` : `take away ${B}`, st = pl ? `add ${B} to ${l}` : `take ${B} away from ${l}`;
    if(kind === "ab") return !b ? phW("×", a).map(x) : a === 1 ? phW(pl ? "+" : "−", B).map(s => fillW(s, B, l)) : [`${t1}, then ${ad}`, `${B} ${pl ? "more" : "less"} than ${an}`, `${an}, ${pl ? "plus" : "minus"} ${B}`, ...(a === 2 ? [`double ${l}, then ${ad}`] : [])];
    if(kind === "a(b") return [`${st}, then multiply by ${a}`, ...(a === 2 ? [`${st}, then double it`] : []), ...(pl ? [`${a === 2 ? "double" : `${a} times`} the sum of ${l} and ${B}`] : []), `${l} ${pl ? "plus" : "minus"} ${B}, times ${a}`];
    if(kind === "d+b") return [`${dv}, then ${ad}`, ...(pn ? [`${B} ${pl ? "more" : "less"} than ${pn}`, `${pn}, ${pl ? "plus" : "minus"} ${B}`] : [])];
    if(kind === "(d") return [`${st}, then divide by ${a}`, ...(a === 2 ? [`${st}, then halve it`] : []), ...(pl && pn ? [`${PARTW2[a] === "half" ? "half" : "a " + PARTW2[a]} of the sum of ${l} and ${B}`] : []), `${l} ${pl ? "plus" : "minus"} ${B}, divided by ${a}`];
    return [`take ${an} away from ${B}`, `subtract ${an} from ${B}`, `${B} minus ${an}`].slice(0, 2);   /* "r": b − an */
  }
  /* a sentence at the start of a line, and in a sentence with its letter as a letter */
  const upW = s => /^[a-z] /.test(s) && !/^a (half|third|quarter|fifth|sixth|eighth|tenth)/.test(s) ? s : up1(s), htW = s => String(s).split(/(\b[a-z]\b)/).map((z, i, A) => i % 2 && !(z === "a" && /^ (half|third|quarter|fifth|sixth|eighth|tenth|number|sentence|letter)/.test(A[i + 1] || "")) ? AX(z) : z).join("");

  /* ================= relate/terms.js: terms that are swapped, grouped, multiplied and divided (Stage 4 Algebraic Techniques, 29 December 2026) =================
     After letters.js. A term is { p, q, v }: the fraction p/q in lowest terms, times the letters in v with their powers ({ a:1, b:2 } is ab²).
       working    tmN makes one · tmM, tmD multiply and divide two · tmS writes it short ("12ab", "{3y}/{2}") · readT("3a × 2 + 4a") its terms, each with its factors, or null · trV what one of those is worth as a term · colT like terms joined · poS a list of terms written out
       pictures   every state may have tx:[lines under the picture; [line, "g"] is an answer, [line, "r"] is a slip]
         rcS   a rectangle of squares that turns, or a bar of two parts that turns round: { m:"rc", op:"×" | "+", a, b, th:0 | 1, lt:["a", "b"] letters in place of numbers }
         prS   the same two things in both orders, side by side: { m:"pr", E:["a − b", "b − a"], L:{ a, b }, n:0 letters | 1 with numbers | 2 with values, sl:{ lo, hi }, tr:[pairs tried] }
         bxS   a box of cubes cut into slices: { m:"bx", d:[p, q, r], cut:0 | 1 | 2, gp:0 | 1 }
         blS   blocks that move: { m:"bl", l:"x", at:[[row, column] …], k:"xxg…" (x a block, g taken away, o ringed, . gone), rows, cols, num, L, lb:[[row, column, words]], bc:[[row, from, to, words]], sl }
         tiS   a rectangle cut into tiles: { m:"ti", p:3, q:2, la:"a", lb:"b", L, cut, nm:1 small squares, pl:1 the strips of 3a + 2a under it }
         faS   factors on tiles, in a row or over each other: { m:"fa", T:["4", "3", "x", "y"], B:["4", "2", "x"], pT, pB the places, mg:["12", "8"] before the numbers are split, dn:[pairs that are 1], rm, gr:[[from, to, words]] } */
  const gcdT = (a, b) => { a = Math.abs(a); b = Math.abs(b); while(b){ const c = a % b; a = b; b = c; } return a || 1; };
  const tmN = (p, q, v) => { if(q < 0){ p = -p; q = -q; } const g = gcdT(p, q), V = {}; Object.keys(v || {}).sort().forEach(k => { if(v[k] && p) V[k] = v[k]; }); return { p:p / g, q:q / g, v:V }; };
  const tmX = (a, b, s) => { const v = Object.assign({}, a.v); Object.keys(b.v).forEach(k => { v[k] = (v[k] || 0) + s * b.v[k]; }); return s > 0 ? tmN(a.p * b.p, a.q * b.q, v) : tmN(a.p * b.q, a.q * b.p, v); }, tmM = (a, b) => tmX(a, b, 1), tmD = (a, b) => tmX(a, b, -1);
  const tmK = t => Object.keys(t.v).map(k => k + t.v[k]).join(""), ltS = v => Object.keys(v).map(k => v[k] === 1 ? k : `${k}^${v[k]}`).join("");
  function tmS(t, ns){ const P = {}, Q = {}; Object.keys(t.v).forEach(k => { if(t.v[k] > 0) P[k] = t.v[k]; else Q[k] = -t.v[k]; }); const n = Math.abs(t.p), a = ltS(P), b = ltS(Q), top = (n === 1 && a ? "" : n) + a, bot = (t.q === 1 ? "" : t.q) + b, s = t.p < 0 && !ns ? MINUS : ""; return bot ? `${s}{${top}}/{${bot}}` : s + top; }
  const stA = T => T.map(z => z.k === "f" ? `{${stA(z.a)}}/{${stA(z.b)}}` : z.k === "^" ? "^" + z.s : z.k === "o" ? ` ${z.s} ` : z.s || z.k).join("");
  function readT(src){
    const T = Array.isArray(src) ? src : AT(tidyA(src)), O = []; let sg = 1, F = null, op = "×", cur = null, ok = true;
    const endF = () => { if(cur){ F.push({ op, t:cur.t, s:cur.s }); cur = null; } };
    T.forEach((z, i) => { if(!ok) return;
      if(z.k === "o" && /[+\u2212]/.test(z.s)){ if(!isBin(T, i)){ if(cur || F && F.length) ok = false; if(z.s !== "+") sg = -sg; return; } endF(); if(!F || !F.length){ ok = false; return; } O.push({ sg, F }); F = null; op = "×"; sg = z.s === "+" ? 1 : -1; return; }
      if(z.k === "o"){ endF(); if(!/[×÷]/.test(z.s) || !F){ ok = false; return; } op = z.s; return; }
      if(!F) F = []; let m = null;
      if(z.k === "n" && /^\d+$/.test(z.s)) m = tmN(+z.s, 1); else if(z.k === "x") m = tmN(1, 1, { [z.s]:1 }); else if(z.k === "^" && cur){ let r = cur.l; for(let k = 1; k < +z.s; k++) cur.t = tmM(cur.t, r); cur.s += "^" + z.s; return; } else if(z.k === "f"){ const a = readT(z.a), b = readT(z.b); if(a && b && a.length === 1 && b.length === 1 && trV(b[0]).p) m = tmD(trV(a[0]), trV(b[0])); }
      if(!m){ ok = false; return; } const s = stA([z]); cur = cur ? { t:tmM(cur.t, m), s:cur.s + s, l:m } : { t:m, s, l:m }; });
    if(!ok) return null; endF(); if(!F || !F.length) return null; O.push({ sg, F }); return O;
  }
  const trV = z => { const t = z.F.reduce((a, f) => a ? f.op === "÷" ? tmD(a, f.t) : tmM(a, f.t) : f.t, null); return tmN(z.sg * t.p, t.q, t.v); };
  const colT = L => { const O = []; L.forEach(t => { const o = O.find(z => tmK(z) === tmK(t)); if(o){ const s = tmN(o.p * t.q + t.p * o.q, o.q * t.q, o.v); o.p = s.p; o.q = s.q; } else O.push(Object.assign({}, t)); }); return O.filter(t => t.p); };
  const poS = L => L.length ? L.map((t, i) => i ? `${t.p < 0 ? MINUS : "+"} ${tmS(t, 1)}` : tmS(t)).join(" ") : "0";


  /* ================= relate/rows.js: groups of a sum, as rows of bars that can be counted across or down (Stage 4 Algebraic Techniques, 29 December 2026) =================
     After letters.js and terms.js.
       working    readB("2(x + 3) + 4x") the parts of an expression with brackets: [{ sg, o:term outside or null, P:[terms inside], t:term with no bracket }], or null when it can’t be read (one bracket in each part, none inside another) · exB its terms, expanded and not joined yet · vB what it is worth
       picture    rwS  { m:"rw", P:[pieces], k:"xxg…", L:{ x:10 }, … } and [lines under it] in tx
         a piece   { r:row, c:column, l:"x" } a bar as long as the letter · { r, c, n:4 } a bar of 4 · { r, c, n:2, neg:1 } a bar that is taken off the end of its row
         k         one character a piece: x there · g taken away · m missing (a dashed gap) · o ringed · . gone
         num       numbers in place of the letters · ga:1 the columns pulled apart (what was taken comes out on its own) · cl:1 the rows closed up into a rectangle, true to scale
         H         "x" or "3": one rectangle that high, in place of rows (x groups can’t be counted, so they are drawn closed)
         fl:1      turned round to the other side of 0: every bar is its opposite (zr:1 draws the 0 from the start)
         lb, rb    braces: [[first row, last row, words]] on the left and on the right · cb [[column, words, "g" | "r"]] under a column · ct [[column, words]] over it, hl the height · ar ["3x", "12"] what each column is, written across it when the rows are closed · gr:[rows with a ring]
         M         the longest the letter can be, so that nothing changes size when it slides · wl, wr the longest words beside it, kept free · W lengths that aren’t to scale · sl, hand a line to slide the letter on */
  function readB(src){
    const T = AT(tidyA(src)), C = [[]], G = [1]; let d = 0, bad = false; T.forEach((z, i) => { if(z.k === "(") d++; if(z.k === ")") d--; if(d < 0 || d > 1) bad = true; if(!d && z.k === "o" && /[+\u2212]/.test(z.s)){ if(isBin(T, i)){ C.push([]); G.push(z.s === "+" ? 1 : -1); } else if(z.s !== "+") G[G.length - 1] *= -1; } else C[C.length - 1].push(z); }); if(bad || d) return null; const O = [];
    for(let i = 0; i < C.length; i++){ const g = C[i]; if(!g.length) return null; const a = g.findIndex(z => z.k === "("); if(a < 0){ const t = readT(g); if(!t || t.length !== 1) return null; O.push({ sg:G[i], o:null, P:null, t:trV(t[0]) }); continue; }
      const e = g.findIndex(z => z.k === ")"), P = readT(g.slice(a + 1, e)), pre = g.slice(0, a), post = g.slice(e + 1); if(!P || g.slice(e + 1).some(z => z.k === "(")) return null; if(pre.length && pre[pre.length - 1].k === "o") { if(pre.pop().s !== "×") return null; } if(post.length && post[0].k === "^") return null; if(post.length && post[0].k === "o"){ if(post.shift().s !== "×") return null; }
      const oT = pre.concat(pre.length && post.length ? [{ k:"o", s:"×" }] : [], post); let o = tmN(1, 1); if(oT.length){ const t = readT(oT); if(!t || t.length !== 1 || t[0].F.some((f, j) => j && f.op === "÷")) return null; o = trV(t[0]); } O.push({ sg:G[i], o, P:P.map(trV), t:null }); }
    return O;
  }
  const tmC = (t, c) => tmN(t.p * c, t.q, t.v), exB = B => B.flatMap(z => z.P ? z.P.map(p => tmC(tmM(z.o, p), z.sg)) : [tmC(z.t, z.sg)]), vT1 = (t, L) => Object.keys(t.v).reduce((a, k) => a * Math.pow(L[k], t.v[k]), t.p / t.q), vB = (B, L) => r6(exB(B).reduce((a, t) => a + vT1(t, L), 0));

  /* where everything in one state stands. L is given, because it may be part-way */

  /* ================= relate/takeout.js: what every term is made of, and what can be taken out (Stage 4 Algebraic Techniques, 29 December 2026) =================
     After letters.js, terms.js and rows.js.
       working    pfN(12) its prime factors · tlT("12x" as a term) its tiles · hcT(terms) the highest common factor · dvE(a, b) what is left when b is taken out of a, or null · shT(tiles, tiles of the factor) which tiles they are, and which are missing · fcL(term) every factor · fzE("12x + 18") { T, h, L, s:"6(2x + 3)" } · doneF("2(6x + 9)") is there nothing but 1 left in every term?
       pictures   every state may have tx:[lines under the picture; [line, "g"] is an answer, [line, "r"] is a slip]
         tlS   terms as rows of tiles: { m:"tl", Q:[["2", "2", "3", "x"], …] the tiles, lab:["12x", …] what they make, sg:["", "+"], f:[[0, 1], …] which tiles are the factor, st:0 laid out | 1 the factor ringed | 2 the factor lined up at the front | 3 written once, in front of the brackets, ms:[["2"], …] tiles that aren’t there, fl what is under the factor, rr:["6 × 2x", …] at the right, wr the longest of those }
         pkS   a pile that is dealt into equal rows: { m:"pk", K:[[12, "x"], [18, ""]], X:{ x:3 } how long a letter is, r:0 a pile (pr: how many deep) | rows, Wm the widest row and Rm the most rows in the question (so that nothing changes size), num, L, lb:"3 rows of `4x + 6`" }
         lsS   factor pairs, one under the other: { m:"ls", P:[["2", "3x"], …], on:how many are showing, hi:[ringed], q:1 the next one is a gap } */
  const pfN = n => { const O = []; for(let d = 2; d * d <= n; d++) while(n % d === 0){ O.push(d); n /= d; } if(n > 1) O.push(n); return O; };
  const tlT = t => { const O = pfN(Math.abs(t.p)).map(String); Object.keys(t.v).forEach(k => { for(let i = 0; i < t.v[k]; i++) O.push(k); }); return O.length ? O : ["1"]; };
  const hcT = T => { const g = T.reduce((a, t) => gcdT(a, t.p), 0), v = {}; Object.keys(T[0].v).forEach(k => { const m = Math.min(...T.map(t => t.v[k] || 0)); if(m > 0) v[k] = m; }); return tmN(g, 1, v); };
  const dvE = (a, b) => { const q = tmD(a, b); return q.q === 1 && Object.values(q.v).every(n => n > 0) ? q : null; };
  const shT = (Q, F) => { const U = Q.map(() => 0), I = [], M = []; F.forEach(s => { if(s === "1") return; const j = Q.findIndex((z, i) => !U[i] && z === s); if(j < 0) M.push(s); else { U[j] = 1; I.push(j); } }); return { f:I, ms:M }; };
  const fcL = t => { let L = [tmN(1, 1)]; const n = Math.abs(t.p), D = []; for(let d = 1; d <= n; d++) if(n % d === 0) D.push(d); L = D.map(d => tmN(d, 1)); Object.keys(t.v).forEach(k => { const O = []; for(let i = 0; i <= t.v[k]; i++) L.forEach(z => O.push(tmM(z, tmN(1, 1, { [k]:i })))); L = O; }); return L; };
  const pcE = (h, L) => `${tmS(h)}(${poS(L)})`;
  function fzE(e){ const R = readT(e); if(!R) return null; const T = R.map(trV), h = hcT(T), L = T.map(t => dvE(t, h)); return { T, h, L, one:h.p === 1 && !Object.keys(h.v).length, s:pcE(h, L) }; }
  const doneF = f => { const B = readB(f); if(!B || B.length !== 1 || !B[0].P) return false; const h = hcT(B[0].P); return h.p === 1 && !Object.keys(h.v).length; };
  return {
    get AT(){ return AT; },
    get ATC(){ return ATC; },
    get AX(){ return AX; },
    get AXc(){ return AXc; },
    get FR(){ return FR; },
    get GR(){ return GR; },
    get HALF(){ return HALF; },
    get LET2(){ return LET2; },
    get LV(){ return LV; },
    get MINUS(){ return MINUS; },
    get MULN(){ return MULN; },
    get NB(){ return NB; },
    get NUM(){ return NUM; },
    get NUMW(){ return NUMW; },
    get O(){ return O; },
    get PARTN(){ return PARTN; },
    get PH(){ return PH; },
    get PN(){ return PN; },
    get PT(){ return PT; },
    get PU(){ return PU; },
    get RAD(){ return RAD; },
    get SENT(){ return SENT; },
    get SQ(){ return SQ; },
    get VF(){ return VF; },
    get absR(){ return absR; },
    get asDec(){ return asDec; },
    get axH0(){ return axH0; },
    get axT(){ return axT; },
    get axT0(){ return axT0; },
    get brW(){ return brW; },
    get cap(){ return cap; },
    get chkA(){ return chkA; },
    get clamp(){ return clamp; },
    get colT(){ return colT; },
    get cxW(){ return cxW; },
    get decE(){ return decE; },
    get decS(){ return decS; },
    get dist(){ return dist; },
    get doneF(){ return doneF; },
    get dvE(){ return dvE; },
    get ease(){ return ease; },
    get endsF(){ return endsF; },
    get eqP(){ return eqP; },
    get esc(){ return esc; },
    get evW(){ return evW; },
    get exB(){ return exB; },
    get exW(){ return exW; },
    get exact(){ return exact; },
    get fcL(){ return fcL; },
    get fillW(){ return fillW; },
    get fuW(){ return fuW; },
    get fzE(){ return fzE; },
    get gcd(){ return gcd; },
    get gcdT(){ return gcdT; },
    get hasD(){ return hasD; },
    get hcT(){ return hcT; },
    get htW(){ return htW; },
    get isBin(){ return isBin; },
    get isInt(){ return isInt; },
    get isLf(){ return isLf; },
    get lc(){ return lc; },
    get lcB(){ return lcB; },
    get leafW(){ return leafW; },
    get lerp(){ return lerp; },
    get lerp2(){ return lerp2; },
    get letA(){ return letA; },
    get letsW(){ return letsW; },
    get lfW(){ return lfW; },
    get listAnd(){ return listAnd; },
    get ltS(){ return ltS; },
    get mixV(){ return mixV; },
    get money(){ return money; },
    get neg(){ return neg; },
    get nodeW(){ return nodeW; },
    get numW(){ return numW; },
    get opsW(){ return opsW; },
    get pcE(){ return pcE; },
    get pfN(){ return pfN; },
    get phW(){ return phW; },
    get pick(){ return pick; },
    get poS(){ return poS; },
    get ptW(){ return ptW; },
    get putA(){ return putA; },
    get r6(){ return r6; },
    get rat(){ return rat; },
    get ratH(){ return ratH; },
    get ratT(){ return ratT; },
    get readB(){ return readB; },
    get readT(){ return readT; },
    get readW(){ return readW; },
    get reduceMotion(){ return reduceMotion; },
    get rnd(){ return rnd; },
    get sayW(){ return sayW; },
    get seg(){ return seg; },
    get shT(){ return shT; },
    get shuffle(){ return shuffle; },
    get signed(){ return signed; },
    get stA(){ return stA; },
    get sumW(){ return sumW; },
    get tabX(){ return tabX; },
    get tidyA(){ return tidyA; },
    get tkW2(){ return tkW2; },
    get tlT(){ return tlT; },
    get tmC(){ return tmC; },
    get tmD(){ return tmD; },
    get tmK(){ return tmK; },
    get tmM(){ return tmM; },
    get tmN(){ return tmN; },
    get tmS(){ return tmS; },
    get tmX(){ return tmX; },
    get trV(){ return trV; },
    get up1(){ return up1; },
    get upW(){ return upW; },
    get vA(){ return vA; },
    get vB(){ return vB; },
    get vT1(){ return vT1; },
    get vs(){ return vs; } };
})();
ENG.wx = (function(HOOK){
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
     WHERE DID THE x GO?: settings
     ===================================================================== */
  const STORE = "mmt.whereXGo.v1";
  const TABS = [1, 2, 3, 4, 5];
  const TAG = { 1:"A part of a part", 2:"x times x", 3:"How many fit?", 4:"Find the whole", 5:"All four" };
  const SET0 = { tab:1, lev:"mix", pred:true, what:true, tem:false };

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


  /* =====================================================================
     AMOUNTS OF x: n/d of v, kept the way they are written (6x/12 stays 6x/12). v is "" (a number), "x", "y", "xx" (x²) or "xy"
     ===================================================================== */
  const X_ = LV("x"), Y_ = LV("y"), S2 = "<sup>2</sup>";
  const VH = { "":"", x:X_, y:Y_, xx:X_ + S2, xy:X_ + Y_ }, VB = { "":"", x:"~x~", y:"~y~", xx:"~x~^{2}", xy:"~xy~" };
  const topH = (n, v) => v ? (n === 1 ? "" : vs(n)) + VH[v] : vs(n), topB = (n, v) => v ? (n === 1 ? "" : vs(n)) + VB[v] : vs(n);
  const tH = (n, d, v) => d === 1 ? `<span class="nw">${topH(n, v)}</span>` : FR(topH(n, v), vs(d)), tS = (r, v) => tH(r.n, r.d, v || "");
  /* what an amount is worth for numbers nobody would choose: two choices worth the same can't both be offered */
  const VN = { "":1, x:7.3, y:5.1, xx:53.29, xy:37.23 }, tV = (n, d, v) => n / d * VN[v || ""];
  const rM = (a, b) => rat(a.n * b.n, a.d * b.d), rD = (a, b) => rat(a.n * b.d, a.d * b.n), rAdd = (a, b) => rat(a.n * b.d + b.n * a.d, a.d * b.d), rSub = (a, b) => rat(a.n * b.d - b.n * a.d, a.d * b.d), R1 = n => rat(n, 1), rF = z => rat(z[0], z[1]);
  const ex = (a, op, b) => `<span class="nw">${a} ${op} ${b}</span>`, eqX = (...L) => L.join(" = ");
  /* a full stop after a fraction with an x in it never starts the next line */
  const IN1 = `(?:[^<]|<i[^>]*>[^<]*</i>|<sup>[^<]*</sup>)*`, FX = `<span class="fr"><span class="fn">${IN1}</span><span class="fd">${IN1}</span></span>`, STOPX = new RegExp(`((?:<span class="nw">(?:[^<]|<i[^>]*>[^<]*</i>|<sup>[^<]*</sup>|${FX})*</span>)|${FX}|<i class="lv">[^<]*</i>(?:<sup>[^<]*</sup>)?)([.,?;:]+)`, "g"), noX = s => typeof s === "string" ? s.replace(STOPX, `<span class="nw">$1$2</span>`) : s;

  /* =====================================================================
     THE QUESTIONS
     ===================================================================== */
  const LMIX = ["sweet", "mild", "mild", "med", "med", "spicy"], F_A = "#bfdbfe", F_B = "#fed7aa", F_T = "#5eead4";
  const fr = (lo, hi, ok) => { for(;;){ const d = rnd(lo, hi), n = rnd(1, d - 1); if(gcd(n, d) === 1 && (!ok || ok(n, d))) return [n, d]; } };
  const tryF = (make, ok, or) => { for(let i = 0; i < 900; i++){ const q = make(); if(ok(q)) return q; } return or; };
  const NN = q => (q.f || q.b)[0] * q.a[0], DD = q => (q.f || q.b)[1] * q.a[1], GG = q => gcd(NN(q), DD(q));

  /* ---------------- tab 1: a part of a part of x, or some lots of it ---------------- */
  function mkPart(l){
    const P = (f, a) => ({ kind:"part", f, a });
    if(l === "sweet") return tryF(() => P([1, rnd(2, 5)], [1, rnd(2, 5)]), q => DD(q) <= 20, P([1, 2], [1, 3]));
    const lots = simp => tryF(() => ({ kind:"lots", k:rnd(2, 5), a:fr(3, 8) }), q => { const g = gcd(q.k, q.a[1]), v = q.k * q.a[0] / q.a[1]; return (simp ? g > 1 && v % 1 : g === 1) && v <= 2.6; }, simp ? { kind:"lots", k:4, a:[3, 8] } : { kind:"lots", k:3, a:[2, 5] });
    if(l === "mild") return Math.random() < .4 ? lots(false) : tryF(() => P(fr(2, 6), fr(2, 5)), q => GG(q) === 1 && DD(q) <= 30 && NN(q) > 1, P([2, 5], [2, 3]));
    if(l === "med") return Math.random() < .25 ? lots(true) : tryF(() => P(fr(2, 6), fr(2, 8)), q => GG(q) > 1 && DD(q) <= 40, P([3, 4], [2, 3]));
    return tryF(() => ({ kind:"swap", f:fr(3, 8), a:fr(3, 8) }), q => (q.f[0] === q.a[1]) !== (q.a[0] === q.f[1]) && q.f[1] !== q.a[1] && DD(q) <= 48 && q.f[0] > 1 && q.a[0] > 1, { kind:"swap", f:[5, 6], a:[3, 5] });
  }
  /* ---------------- tab 2: the area of a rectangle with sides that are parts of x (and of y). a goes across, b goes down ---------------- */
  function mkArea(l){
    const A = (a, b, v) => ({ kind:"area", a, b, v }), v = () => pick(["xx", "xx", "xy"]);
    if(l === "sweet") return tryF(() => A([1, rnd(2, 5)], [1, rnd(2, 5)], "xx"), q => DD(q) <= 20, A([1, 3], [1, 2], "xx"));
    if(l === "mild") return tryF(() => A(fr(2, 6), fr(2, 6), v()), q => GG(q) === 1 && DD(q) <= 30 && NN(q) > 1, A([1, 2], [3, 5], "xy"));
    if(l === "med") return tryF(() => A(fr(2, 6), fr(2, 6), v()), q => GG(q) > 1 && DD(q) <= 36, A([2, 3], [3, 4], "xy"));
    return tryF(() => ({ kind:"side", a:fr(2, 5), b:fr(2, 5), v:v() }), q => DD(q) <= 20, { kind:"side", a:[1, 3], b:[1, 2], v:"xx" });
  }
  /* ---------------- tab 3: how many pieces of b fit along a ---------------- */
  function fitQ(a, b){ const L = lcm(a[1], b[1]); return { L, N:a[0] * L / a[1], M:b[0] * L / b[1] }; }
  function mkFit(l){
    const go = (F, ok, or) => { const q = tryF(() => { const [a, b] = F(); return { kind:"fit", a, b }; }, q => { const Z = fitQ(q.a, q.b); return Z.N !== Z.M && Z.L <= 24 && Z.N <= 40 && Z.N / Z.M <= 8 && ok(Z); }, or); return q; }, up = () => pick([[3, 2], [1, 1], [4, 3], [5, 4]]);
    if(l === "sweet") return go(() => [Math.random() < .2 ? [1, 1] : fr(2, 5), [1, rnd(3, 12)]], Z => Z.N % Z.M === 0 && Z.N > Z.M && Z.L <= 12, { kind:"fit", a:[1, 2], b:[1, 6] });
    if(l === "mild") return go(() => [Math.random() < .3 ? pick([up(), [2, 1]]) : fr(2, 8), fr(3, 12, n => n > 1)], Z => Z.N % Z.M === 0 && Z.N > Z.M, { kind:"fit", a:[3, 4], b:[3, 8] });
    if(l === "med") return go(() => [Math.random() < .25 ? up() : fr(2, 8), fr(3, 8)], Z => Z.N % Z.M && Z.N > Z.M && Z.N / Z.M <= 6, { kind:"fit", a:[1, 2], b:[1, 3] });
    return go(() => [fr(2, 8), Math.random() < .3 ? up() : fr(2, 6)], Z => Z.N < Z.M && Z.M <= 30 && Z.M / gcd(Z.N, Z.M) <= 9, { kind:"fit", a:[1, 3], b:[1, 2] });
  }
  /* ---------------- tab 4: f of a bar is a. How long is the whole bar? (f = 2/1: two bars) ---------------- */
  function mkWhole(l){
    const W = (a, f) => ({ kind:"whole", a, f }), V = q => q.a[0] * q.f[1] / (q.a[1] * q.f[0]);
    if(l === "sweet") return tryF(() => W(Math.random() < .5 ? [1, rnd(2, 5)] : fr(2, 6), [rnd(2, 4), 1]), q => q.a[1] * q.f[0] <= 20, W([1, 3], [2, 1]));
    if(l === "mild") return tryF(() => W(fr(2, 6), [1, rnd(2, 5)]), q => V(q) <= 3 && V(q) !== 1, W([1, 2], [1, 3]));
    if(l === "med") return tryF(() => W(fr(2, 6), fr(3, 6, n => n > 1)), q => V(q) <= 2.4 && V(q) !== 1 && q.a[1] * q.f[0] <= 24, W([1, 3], [2, 5]));
    return tryF(() => W(pick([[3, 4], [2, 3], [4, 5], [5, 6], [5, 4], [3, 2], [5, 3], [3, 5]]), pick([[3, 2], [5, 2], [4, 3], [5, 3], [5, 4]])), q => V(q) <= 1.3 && V(q) !== 1 && q.a[1] * q.f[0] <= 24, W([3, 4], [3, 2]));
  }
  /* ---------------- tab 5: the same two, four ways; two operations together; always, sometimes or never? ---------------- */
  const P4 = { sweet:[[[1, 2], [1, 3]], [[1, 2], [1, 4]], [[1, 3], [1, 4]], [[1, 2], [1, 5]], [[1, 3], [1, 6]], [[1, 2], [1, 6]]], mild:[[[2, 3], [1, 4]], [[3, 4], [1, 3]], [[3, 4], [2, 3]], [[4, 5], [1, 2]], [[2, 3], [1, 2]], [[3, 5], [1, 2]], [[3, 4], [2, 5]], [[5, 6], [1, 4]]] };
  const STL = ["mulLess", "sumProd", "divMore", "addBot", "numLess", "divX"];
  function mkFour(l){
    if(l === "sweet" || l === "mild"){ const [a, b] = pick(P4[l]); return { kind:"four", a, b }; }
    if(l === "med") return tryF(() => ({ kind:"mix", form:rnd(1, 3), a:fr(2, 6), f:fr(2, 4), b:fr(2, 6) }), q => { const R = mixR(q); return R.v.n > 0 && R.v.d <= 24 && R.L <= 24 && R.v.v <= 2 && (q.form < 3 || q.a[1] !== q.b[1]) && R.p.d <= 18 && (q.form !== 2 || R.a.v > R.p.v); }, { kind:"mix", form:1, a:[1, 2], f:[2, 3], b:[1, 4] });
    const [a, b] = pick(P4.sweet.concat(P4.mild.slice(0, 3))); return { kind:"asn", st:pick(STL), a, b, f:fr(2, 4) };
  }
  /* A + f × B, A − f × B, or f × (A + B) */
  function mixR(q){ const a = rF(q.a), b = rF(q.b), f = rF(q.f); if(q.form === 3){ const s = rAdd(a, b); return { a, b, f, s, p:s, L:lcm(a.d, b.d), v:rM(f, s), alt:rAdd(rM(f, a), b) }; } const p = rM(f, b); return { a, b, f, p, L:lcm(a.d, p.d), v:q.form === 1 ? rAdd(a, p) : rSub(a, p), alt:null }; }

  let lastL = "", lastK = "";
  const FIRST = {
    1:{ sweet:{ kind:"part", f:[1, 2], a:[1, 3] }, mild:{ kind:"part", f:[2, 5], a:[2, 3] }, med:{ kind:"part", f:[3, 4], a:[2, 3] }, spicy:{ kind:"swap", f:[5, 6], a:[3, 5] } },
    2:{ sweet:{ kind:"area", a:[1, 3], b:[1, 2], v:"xx" }, mild:{ kind:"area", a:[1, 2], b:[3, 5], v:"xy" }, med:{ kind:"area", a:[2, 3], b:[3, 4], v:"xy" }, spicy:{ kind:"side", a:[1, 3], b:[1, 2], v:"xx" } },
    3:{ sweet:{ kind:"fit", a:[1, 2], b:[1, 6] }, mild:{ kind:"fit", a:[3, 4], b:[3, 8] }, med:{ kind:"fit", a:[1, 2], b:[1, 3] }, spicy:{ kind:"fit", a:[1, 3], b:[1, 2] } },
    4:{ sweet:{ kind:"whole", a:[1, 3], f:[2, 1] }, mild:{ kind:"whole", a:[1, 2], f:[1, 3] }, med:{ kind:"whole", a:[1, 3], f:[2, 5] }, spicy:{ kind:"whole", a:[3, 4], f:[3, 2] } },
    5:{ sweet:{ kind:"four", a:[1, 2], b:[1, 3] }, mild:{ kind:"four", a:[2, 3], b:[1, 4] }, med:{ kind:"mix", form:1, a:[1, 2], f:[2, 3], b:[1, 4] }, spicy:{ kind:"asn", st:"mulLess", a:[1, 2], b:[1, 3], f:[1, 2] } }
  };
  function atLev(t, l, i){
    if(!["sweet", "mild", "med", "spicy"].includes(l)) l = "sweet";
    const q = i === 0 ? JSON.parse(JSON.stringify(FIRST[t][l])) : [mkPart, mkArea, mkFit, mkWhole, mkFour][t - 1](l);
    return Object.assign({ tab:t, l }, q);
  }
  function makeQ(t, set){ let l = set.lev; if(l === "mix"){ do l = pick(LMIX); while(l === lastL && Math.random() < .8); } lastL = l; let q; for(let i = 0; i < 6; i++){ q = atLev(t, l); if(q.kind + (q.st || q.form || "") !== lastK) break; } lastK = q.kind + (q.st || q.form || ""); return q; }
  const DEFQ = {}; TABS.forEach(t => { DEFQ[t] = () => atLev(t, S.set.lev === "mix" ? "sweet" : S.set.lev, 0); });
  const qSig = q => q.kind + JSON.stringify([q.f, q.a, q.b, q.k, q.v, q.form, q.st]);
  const okQ = q => ({ ok:true, msg:"" });
  const outcomeOf = () => ["MA5-ALG-C-01", "Simplifies algebraic fractions with numerical denominators and expands algebraic expressions", false];

  /* ---------------- what follows from the question ---------------- */
  function derive(q){
    const K = q.kind, R = {};
    if(K === "part" || K === "swap" || K === "area" || K === "side"){ const f = q.f || q.b; R.N = f[0] * q.a[0]; R.D = f[1] * q.a[1]; R.g = gcd(R.N, R.D); R.v = rat(R.N, R.D); R.vv = K === "part" || K === "swap" ? "x" : q.v; return R; }
    if(K === "lots"){ R.N = q.k * q.a[0]; R.D = q.a[1]; R.g = gcd(R.N, R.D); R.v = rat(R.N, R.D); return R; }
    if(K === "fit"){ Object.assign(R, fitQ(q.a, q.b)); R.w = Math.floor(R.N / R.M); R.r = R.N % R.M; R.v = rat(R.N, R.M); return R; }
    if(K === "whole"){ R.a = rF(q.a); R.f = rF(q.f); R.one = rD(R.a, R1(q.f[0])); R.v = rM(R.one, R1(q.f[1])); R.share = q.f[1] === 1; return R; }
    if(K === "mix") return mixR(q);
    /* two amounts, four ways */
    const Z = fitQ(q.a, q.b); Object.assign(R, Z); R.a = rF(q.a); R.b = rF(q.b); R.add = rAdd(R.a, R.b); R.sub = rSub(R.a, R.b); R.mul = rM(R.a, R.b); R.div = rD(R.a, R.b); R.eq = rD(R.add, R.mul); if(q.f) R.f = rF(q.f); if(K === "asn") R.T = stmOf(q, R); return R;
  }

  /* =====================================================================
     THE STEPS
     ===================================================================== */
  const REVEAL = ["cut", "cnt", "simp", "xq", "lay", "same", "fit", "left", "one", "all", "add", "sub", "mul", "div", "prod", "res", "sum", "strip", "frac", "sd", "same2", "cmp"];
  const STEPS = { part:stepsPart, swap:stepsSwap, lots:stepsLots, area:stepsArea, side:stepsSide, fit:stepsFit, whole:stepsWhole, four:stepsFour, mix:stepsMix, asn:stepsAsn };
  const fixX = o => { if(!o) return; const a = o.ask; if(a){ a.q = noX(a.q); if(a.why) Object.keys(a.why).forEach(k => { a.why[k] = noX(a.why[k]); }); a.opts = a.opts.map(z => [z[0], noX(z[1]), ...z.slice(2)]); } if(typeof o.say === "string") o.say = noX(o.say); if(o.w) o.w.forEach(x => { if(typeof x.sent === "string") x.sent = noX(x.sent); }); };
  function stepsFor(add0, q, R, set){ const add1 = mixAdd(add0, q); STEPS[q.kind]((id, t, tip, o) => { fixX(o); if(o && o.tipNow){ const f = o.tipNow; o.tipNow = () => noX(f()); } add1(id, t, noX(tip), o); }, q, R, set); }
  /* the wrong choices, without any that are worth the same as the right one or as each other. L = [[words, reason, value], …] */
  const holdA = (q1, opts) => ({ q:q1, opts, ok:"", hold:true, why:{} });
  function wrongs(v, L){ const seen = [v]; return L.filter(z => z && isFinite(z[2]) && z[2] > 0 && !seen.some(x => Math.abs(x - z[2]) < 1e-9 * Math.max(1, Math.abs(x))) && seen.push(z[2])).map(z => [z[0], z[1]]); }
  const askV = (q1, right, v, L, o) => askD(q1, [right].concat(wrongs(v, L)), o);
  const am = (z, v) => tH(z[0], z[1], v), nF = z => tH(z[0], z[1], ""), am2 = (n, d, v) => { const r = rat(n, d); return tH(r.n, r.d, v); };

  /* the question that comes back on every tab: what happens to the x? */
  const PW = { n:"only a number", x:"an x", y:"a y", xx:`an ${X_}${S2}`, xy:`an ${X_} and a ${Y_}` };
  const predA = v2 => holdA("What will be on top of the answer?", [["n", "Only a number"], ["x", `An ${X_}`], v2 === "xy" ? ["xy", `An ${X_} and a ${Y_}`] : ["xx", `An ${X_}${S2}`]]);
  const addPred = (add, v2) => add("pred", "Decide first", "No working yet. What do you think?", { ask:predA(v2) });
  const callX = ok => verdict("pred", PW, ok), PIC = (n, w) => `${n} ${w}${n === 1 ? "" : "s"}`;

  /* ---------------- tab 1: a part of a part ---------------- */
  function sameTop(q){ const f = q.f || q.b, a = q.a; return { c1:gcd(f[0], a[1]), c2:gcd(a[0], f[1]) }; }
  function addRule(add, id, X, N, D, tops, bots, v){
    add(id, "Look at the tops and the bottoms", "Compare the question with the answer.", { ask:askD(`What happened to the tops and the bottoms?`, [[`Both are multiplied`, Yes(`${tops}, and ${bots}.`)], ["Both are added", `Check the bottoms: ${bots}.`], ["They get the same bottom first", `That is for adding and subtracting. When you multiply, you don’t need it.`]]), w:[SENT("Multiply the tops (numerators). Multiply the bottoms (denominators).", { gate:id })] });
  }
  const oneX = v => v === "xx" ? `${X_} × ${X_}` : v === "xy" ? `${X_} × ${Y_}` : X_;
  function addSimp(add, R, v, w){
    const r = R.v, g = R.g, A = tS(r, v); add("simp", "Simplest form", `${R.g} goes into ${R.N} and into ${R.D}.`, { ask:askV(`${R.N} of the ${R.D} pieces. What is ${tH(R.N, R.D, v)} in simplest form?`, [A, Yes(`put the pieces in groups of ${g}: ${r.n} of the ${r.d} ${r.d === 1 ? "group" : "groups"}.`)], tV(r.n, r.d, v), [[tH(R.N / g, R.D, v), `Divide the bottom by ${g} as well.`, tV(R.N / g, R.D, v)], [tH(R.N, R.D / g, v), `Divide the top by ${g} as well.`, tV(R.N, R.D / g, v)], R.N > g && R.D > g ? [tH(R.N - g, R.D - g, v), `Divide by ${g}. Taking away changes the amount.`, tV(R.N - g, R.D - g, v)] : null, r.n !== 1 ? [tH(1, r.d, v), `That is one group. There are ${r.n}.`, tV(1, r.d, v)] : [tH(r.n, r.d + 1, v), "Count the groups again.", tV(r.n, r.d + 1, v)]], { ms:1700 }), w:[LINE(`${tH(R.N, R.D, v)} = ${A}`, { gate:"simp", ans:true })] });
  }
  /* simplify first: a number on top of one and on the bottom of the other */
  function addFirst(add, q, R, v){
    const f = q.f || q.b, a = q.a, { c1, c2 } = sameTop(q), vf = q.v ? q.v[1] : "", va = "x"; if(c1 < 2 && c2 < 2) return;
    const c = c1 > 1 ? c1 : c2, ord = (p, r) => q.v ? ex(r, "×", p) : ex(p, "×", r), X = ord(tH(f[0], f[1], vf), tH(a[0], a[1], va)), X2 = ord(tH(f[0] / c1, f[1] / c2, vf), tH(a[0] / c2, a[1] / c1, va));
    add("first", "Can you simplify first?", `Look for a number that goes into a top and a bottom.`, { ask:askD(`${X}: ${c} goes into a top and a bottom. Why can we divide both by ${c} first?`, [["You can multiply in any order", Yes(`${FR(c, c)} is 1, and × 1 changes nothing.`)], [`${c} take away ${c} is 0`, `We divide, and ${c} ÷ ${c} is 1.`], ["The bottoms are the same", `They don’t: the bottoms are ${f[1]} and ${a[1]}.`]]), w:[LINE(`${X} = ${X2} = ${tS(R.v, v)}`, { gate:"first" })] });
  }
  const stretchTip = "Drag the end of " + X_ + " at any time.";
  function stepsPart(add, q, R, set){
    const [n2, d2] = q.f, [n1, d1] = q.a, F = nF(q.f), A = am(q.a, "x"), X = ex(F, "×", A), { N, D } = R, V = tH(N, D, "x");
    if(set.pred) addPred(add, "xx");
    add("a", `Start with ${A}`, stretchTip, { dur:1500, say:`The strip is ${X_} long. It could be any length. Cut it into ${d1} equal parts: ${n1 === 1 ? "one of them is" : `${n1} of them make`} ${A}.`, w:[LINE(A)] });
    add("cut", `Now take ${F} of it`, `Cut it the other way, into ${d2} rows.`, { ask:askV(`To take ${F} of the blue part, cut the strip into ${d2} rows. How many equal pieces is the <b>whole strip</b> in now?`, [String(D), Yes(`${d2} rows, with ${d1} in each.`)], D, [[String(d1 + d2), `${d2} rows of ${d1}. Multiply.`, d1 + d2], n1 > 1 || d1 !== n1 ? [String(n1 * d2), `Those are the pieces in the blue part. Count the whole strip.`, n1 * d2] : null, [String(d2), `Each row is cut into ${d1} as well.`, d2], [String(D + d1), `Count the rows again: ${d2}.`, D + d1]], { ms:1500 }) });
    add("cnt", "Count what you took", `${n2} ${n2 === 1 ? "row" : "rows"} of the blue part.`, { ask:askV(`So what is ${F} of ${A}?`, [V, Yes(`${N} of the ${D} equal pieces of ${X_}.`)], tV(N, D, "x"), [[tH(n1 + n2, d1 + d2, "x"), `That adds the tops and the bottoms. Count the pieces: ${N} out of ${D}.`, tV(n1 + n2, d1 + d2, "x")], [tH(N, n1 * d2, "x"), `That compares it with the blue part. Compare it with the whole strip, ${X_}.`, N === n1 * d2 ? NaN : tV(N, n1 * d2, "x")], [tH(N, D, ""), `That is a number. How much of ${X_} is it?`, tV(N, D, "")], [tH(N, D, "xx"), `There is only one ${X_} here. ${F} is just a number.`, tV(N, D, "xx")]], { ms:1500 }), w:[LINE(`${X} = ${V}`, { gate:"cnt", ans:R.g === 1 })] });
    if(set.what || R.g === 1) addRule(add, "rule", X, N, D, `${n2} × ${topH(n1, "x")} = ${topH(N, "x")}`, `${d2} × ${d1} = ${D}`, "x");
    if(R.g > 1){ addSimp(add, R, "x"); if(set.what) addFirst(add, q, R, "x"); }
    if(set.tem) addTemPart(add, q, R);
    addStay(add, tS(R.v, "x"), ofX(R.v), "x");
    add("live", "Explore", "Change the numbers. Drag the end of " + X_ + ".", liveD());
  }
  function addTemPart(add, q, R){
    const [n2, d2] = q.f, [n1, d1] = q.a, L = lcm(d1, d2), F = nF(q.f), A = am(q.a, "x"); if(L === d1 && L === d2) return;
    add("tem", "A tempting mistake", "Think about what the picture shows.", { ask:askD(`Someone writes ${ex(FR(n2 * L / d2, L), "×", FR(topH(n1 * L / d1, "x"), L))} = ${FR(topH(n1 * n2 * L * L / d1 / d2, "x"), L)}. What went wrong?`, [[`The bottoms weren’t multiplied`, Yes(`${L} × ${L} is ${L * L}. And they didn’t need the same bottom.`)], ["Nothing. That is right", `That is ${tS(rat(n1 * n2 * L, d1 * d2), "x")}. A part of ${A} has to be less than ${A}.`], ["They should have added", `${F} <b>of</b> ${A} is multiplying.`]]) });
  }
  const ofX = r => r.n === r.d ? "exactly 1 times" : r.n > r.d ? mxH(r.n, r.d) + " times" : fH(r.n, r.d) + " of";
  /* the last question on tab 1: a part of a length is a length */
  function addStay(add, V, r, v){
    add("xq", `Where did the ${X_} go?`, "", { ask:askD(`${X_} gets longer, then shorter. What stays the same?`, [[`The answer is always ${r} ${X_}`, Yes(`every piece stretches with ${X_}.`)], ["The answer is always the same length", `Watch the bar underneath when ${X_} stretches.`], ["Nothing stays the same", `Count the pieces. Do they change?`]], { ms:3800 }), tipNow:() => `A part of a length is still a length, so the ${X_} stays on top.${callX("x")}`, w:[SENT(`${V} is ${r} ${X_}, for any ${X_}.`, { gate:"xq" })] });
  }
  function stepsSwap(add, q, R, set){
    const [n2, d2] = q.f, [n1, d1] = q.a, F = nF(q.f), A = am(q.a, "x"), X = ex(F, "×", A), c = n2 === d1 ? n2 : n1, up = n2 === d1, { N, D } = R, V = tS(R.v, "x"), f2 = up ? FR(c, c) : FR(n2, d1), a2 = up ? FR(topH(n1, "x"), d2) : FR(topH(c, "x"), c), rest = up ? rat(n1, d2) : rat(n2, d1), rs = up ? tH(n1, d2, "x") : tH(n2, d1, "x");
    add("look", "Look before you multiply", "You could multiply straight away. Is there something quicker?", { ask:askD(`${X}. What do you notice?`, [[`There is a ${c} on top and a ${c} underneath`, Yes(`${c} ÷ ${c} is 1. That will help.`)], [`The bottoms are different, so they must be made the same`, `Only for adding and subtracting.`], [`Nothing will simplify`, `Look at the ${c}s.`]]), w:[LINE(X)] });
    add("why", "The bottoms can change places", "You can multiply in any order.", { say:`Both have ${ex(n2, "×", topH(n1, "x"))} on top and ${ex(d2, "×", d1)} underneath, so they are equal: ${X} = ${ex(f2, "×", a2)}.`, w:[LINE(`${X} = ${ex(f2, "×", a2)}`)] });
    add("res", `${FR(c, c)} is 1`, "Multiplying by 1 changes nothing.", { ask:askV(`So what is ${ex(f2, "×", a2)}, in simplest form?`, [V, Yes(rs === V ? `1 × ${V}.` : `1 × ${rs}, and ${rs} = ${V}.`)], tV(R.v.n, R.v.d, "x"), [["0", `${FR(c, c)} is 1, not 0.`, 1e-7], [tH(R.v.n, R.v.d, ""), `Where did the ${X_} go?`, tV(R.v.n, R.v.d, "")], [tH(c, 1, "x"), `${FR(c, c)} is 1. What is left?`, tV(c, 1, "x")], [tH(rest.n, rest.d * 2, "x"), `1 × ${rs} is ${rs}.`, tV(rest.n, rest.d * 2, "x")]]), w:[LINE(`= ${rs === V ? V : `${rs} = ${V}`}`, { gate:"res", ans:true })] });
    add("a", "Check it with the strip", stretchTip, { dur:1400, say:`${A} is ${n1} of the ${d1} parts of ${X_}. Take ${F} of it: ${N} of the ${D} pieces.` });
    add("simp", "Slide the pieces together", `Groups of ${R.g}.`, { ask:askD(`What do the ${N} pieces make?`, [[V, Yes(`the same answer, and the quick way needed smaller numbers.`)], [tH(N, D, "x") === V ? tH(1, D, "x") : tH(1, D, "x"), `That is one piece. There are ${N}.`], [A, `That is what you started with.`]], { ms:1700 }), w:[LINE(`${tH(N, D, "x")} = ${V}`, { gate:"simp" })] });
    if(set.what) add("way", "Which would you choose?", "Both are right.", { say:`Multiply first: ${tH(N, D, "x")}, then divide the top and the bottom by ${R.g}. Or simplify first: ${ex(f2, "×", a2)}. Try both on the next one.` });
    addStay(add, V, ofX(R.v), "x");
    add("live", "Explore", "Change the numbers. Drag the end of " + X_ + ".", liveD());
  }
  function stepsLots(add, q, R, set){
    const k = q.k, [n, d] = q.a, A = am(q.a, "x"), X = ex(k, "×", A), P = tH(1, d, "x"), { N } = R, V = tH(N, d, "x");
    if(set.pred) addPred(add, "xx");
    add("a", `One lot of ${A}`, stretchTip, { dur:1500, say:`${X_} is cut into ${d} equal parts. ${n === 1 ? "One of them is" : `${n} of them make`} ${A}.`, w:[LINE(A)] });
    add("lay", `${k} lots, end to end`, `Every piece is ${P}.`, { ask:askV(`${k} lots of ${A}. How many pieces of ${P} is that?`, [String(N), Yes(`${k} lots of ${n}.`)], N, [[String(k + n), `Each lot has ${n}. That is ${k} × ${n}.`, k + n], [String(k * d), `Each lot has ${n} pieces, not ${d}.`, k * d], [String(k), `That is how many lots. Each lot has ${n}.`, n === 1 ? NaN : k], [String(N + n), "Count them again.", N + n]], { ms:1900 }) });
    add("cnt", "Write it", `${N} pieces, and each one is ${P}.`, { ask:askV(`So what is ${X}?`, [V, Yes(`${N} pieces of ${P}.`)], tV(N, d, "x"), [[tH(N, k * d, "x"), `That is ${A} again: only one lot. The pieces are still ${P}.`, tV(N, k * d, "x")], [tH(k + n, d, "x"), `${k} lots of ${n} is ${N}, not ${k + n}.`, tV(k + n, d, "x")], [tH(N, d, ""), `Each piece is a part of ${X_}.`, tV(N, d, "")], [tH(n, k * d, "x"), `That is less than one lot.`, tV(n, k * d, "x")]]), w:[LINE(`${X} = ${V}`, { gate:"cnt", ans:R.g === 1 })] });
    if(set.what) add("rule", "Why doesn’t the bottom change?", `Compare ${A} and ${V}.`, { ask:askD(`There are ${k} times as many. Why is it still over ${d}?`, [["The pieces are the same size. There are just more of them", Yes(`${k} is ${FR(k, 1)}, so the bottoms make 1 × ${d} = ${d}.`)], ["Because you only multiply one of the numbers", `Why the top one? Look at the pieces.`], [`Because ${d} is bigger than ${k}`, "It would be the same for any number of lots."]]) });
    if(R.g > 1){ const r = R.v; add("simp", "Simplest form", `${R.g} goes into ${N} and into ${d}.`, { ask:askV(`What is ${V} in simplest form?`, [tS(r, "x"), Yes(`groups of ${R.g}: each group is ${tH(1, r.d, "x")}, and there are ${r.n}.`)], tV(r.n, r.d, "x"), [[tH(N / R.g, d, "x"), `Divide the bottom by ${R.g} as well.`, tV(N / R.g, d, "x")], [tH(N, d / R.g, "x"), `Divide the top by ${R.g} as well.`, tV(N, d / R.g, "x")], [tH(1, r.d, "x"), `That is one group. There are ${r.n}.`, tV(1, r.d, "x")]], { ms:1500 }), w:[LINE(`${V} = ${tS(r, "x")}`, { gate:"simp", ans:true })] }); }
    addStay(add, tS(R.v, "x"), ofX(R.v), "x");
    add("live", "Explore", "Change the numbers. Drag the end of " + X_ + ".", liveD());
  }

  /* ---------------- tab 2: x times x ---------------- */
  function stepsArea(add, q, R, set){
    const [n1, d1] = q.a, [n2, d2] = q.b, v = q.v, y = v === "xy", Y = y ? Y_ : X_, vb = y ? "y" : "x", A = am(q.a, "x"), B = am(q.b, vb), X = ex(A, "×", B), { N, D } = R, V = tH(N, D, v), big = y ? `${X_} by ${Y_} rectangle` : `${X_} by ${X_} square`, BV = VH[v], one = ex(tH(1, d1, "x"), "by", tH(1, d2, vb));
    if(set.pred) addPred(add, v);
    add("a", "Two lengths make a rectangle", "Drag the corner to change " + (y ? `${X_} and ${Y_}` : X_) + ".", { dur:1500, say:`The dashed ${y ? "rectangle" : "square"} is ${X_} by ${Y}, so its area is ${BV}. The blue rectangle is ${A} by ${B}. Its area is ${X}.`, w:[LINE(X)] });
    add("cut", `Cut the whole ${y ? "rectangle" : "square"}`, `Into pieces that are all ${one}.`, { ask:askV(`Keep cutting the same way, right across and right down. How many equal pieces are in the <b>whole</b> ${y ? "rectangle" : "square"}?`, [String(D), Yes(`${d1} across and ${d2} down.`)], D, [[String(d1 + d2), `${d2} rows of ${d1}. Multiply.`, d1 + d2], [String(N), `That is the blue part.`, N], [String(D + d2), `Count across: ${d1}. Count down: ${d2}.`, D + d2], [String(2 * D), "Count one row, then the rows.", 2 * D]], { ms:1500 }) });
    add("cnt", "Count the blue part", `${N} ${N === 1 ? "piece" : "pieces"} out of ${D}.`, { ask:askV(`The whole ${y ? "rectangle" : "square"} is ${BV}. So what is ${X}?`, [V, Yes(`${N} of the ${D} equal pieces of ${BV}.`)], tV(N, D, v), [[tH(N, D, "x"), y ? `That is a length. The whole rectangle is ${BV}.` : `That is a length. This is an area: ${X_} × ${X_} is ${X_}${S2}.`, tV(N, D, "x")], [tH(n1 + n2, d1 + d2, v), `Count the pieces: ${N} out of ${D}.`, tV(n1 + n2, d1 + d2, v)], [tH(N, d1 + d2, v), `The whole is cut into ${D}, not ${d1 + d2}.`, tV(N, d1 + d2, v)], [tH(n1 + n2, D, v), `Count the blue pieces: ${N}.`, tV(n1 + n2, D, v)]], { ms:1400 }), w:[LINE(`${X} = ${V}`, { gate:"cnt", ans:R.g === 1 })] });
    if(set.what || R.g === 1) addRule(add, "rule", X, N, D, `${topH(n1, "x")} × ${topH(n2, vb)} = ${topH(N, v)}`, `${d1} × ${d2} = ${D}`, v);
    if(R.g > 1){ addSimp(add, R, v); if(set.what) addFirst(add, { a:q.a, b:q.b, v }, R, v); }
    if(set.what) addNum(add, q, R);
    if(set.tem) add("tem", "A tempting mistake", `${y ? `${X_} and ${Y_} are different lengths.` : `Think of a square with sides of ${X_}.`}`, { ask:askD(y ? `Someone writes ${tS(R.v, "xx")} instead of ${tS(R.v, v)}. What went wrong?` : `Someone writes ${tH(2 * R.v.n, R.v.d, "x")} instead of ${tS(R.v, v)}. What went wrong?`, y ? [[`${X_} × ${Y_} is ${X_}${Y_}`, Yes(`it is only ${X_}${S2} when both sides are ${X_}.`)], ["Nothing. They are the same", `Only if ${Y_} is the same as ${X_}.`], ["They should have added", "The area of a rectangle is one side times the other."]] : [[`${X_} × ${X_} is ${X_}${S2}, not 2${X_}`, Yes(`2${X_} is ${X_} + ${X_}, not a square.`)], ["Nothing. They are the same", `Try ${X_} = 5. ${X_}${S2} is 25, and 2${X_} is 10.`], [`They forgot to divide`, `Look at the top, not the bottom.`]]) });
    const t = y ? 2 : 4; add("xq", `Where did the ${X_} go?`, "", { ask:askD(y ? `Make ${X_} twice as long, and leave ${Y_} alone. What happens to the area?` : `Make ${X_} twice as long. What happens to the area?`, [[`It is ${t} times as big`, Yes(y ? `twice as wide, and the same height.` : `twice as wide <b>and</b> twice as high.`)], [y ? "It is 4 times as big" : "It is twice as big", y ? `Only one side is twice as long.` : "It is twice as wide. What about the height?"], ["It stays the same", "Watch the coloured rectangle."]], { ms:2200 }), tipNow:() => `A length times a length is an area: ${X_} × ${Y} is ${BV}.${callX(v)}` });
    add("live", "Explore", "Change the sides. Drag the corner.", liveD());
  }
  /* try it with a number: a number that both bottoms go into, so that the sides are whole */
  function numOf(q){ const v = q.v, y = v === "xy", La = lcm(q.a[1], 1), Lb = q.b[1], x = y ? (La < 3 ? La * 2 : La) : lcm(La, Lb) < 4 ? lcm(La, Lb) * 2 : lcm(La, Lb), yy = y ? (Lb * 2 === x ? Lb * 3 : Lb < 4 ? Lb * 2 : Lb) : x; return { x, y:yy === x && y ? yy + Lb : yy }; }
  function addNum(add, q, R){
    const v = q.v, y = v === "xy", Z = numOf(q), s1 = q.a[0] * Z.x / q.a[1], s2 = q.b[0] * Z.y / q.b[1], ar = s1 * s2, V = tS(R.v, v), top = y ? `${Z.x} × ${Z.y}` : `${Z.x}${S2}`, bg = y ? Z.x * Z.y : Z.x * Z.x, r1 = am2(R.v.n, R.v.d, "x"), v1 = R.v.v * Z.x;
    add("num", "Check it with a number", `A quick way to test any answer.`, { ask:askD(`Let ${X_} = ${Z.x}${y ? ` and ${Y_} = ${Z.y}` : ""}. The sides are ${vs(s1)} and ${vs(s2)}, so the area is ${vs(ar)}. Which one gives ${vs(ar)}?`, [[V, Yes(`${R.v.n === 1 ? "" : `${R.v.n} × `}${bg}${R.v.d === 1 ? "" : ` ÷ ${R.v.d}`} = ${vs(ar)}.`)], Math.abs(v1 - ar) > 1e-9 ? [r1, `That gives ${vs(v1)}.`] : [am2(R.v.n, R.v.d * 2, v), `That gives ${vs(ar / 2)}.`], [am2(q.a[0] + q.b[0], q.a[1] + q.b[1], v), `That gives ${vs((q.a[0] + q.b[0]) / (q.a[1] + q.b[1]) * bg)}.`]]), w:[SENT(`${X_} = ${Z.x}${y ? `, ${Y_} = ${Z.y}` : ""}: ${vs(s1)} × ${vs(s2)} = ${vs(ar)} ✓`, { gate:"num" })] });
  }
  /* the area and one side are known */
  function stepsSide(add, q, R, set){
    const [n1, d1] = q.a, [n2, d2] = q.b, v = q.v, y = v === "xy", Y = y ? Y_ : X_, vb = y ? "y" : "x", A = am(q.a, "x"), B = am(q.b, vb), T = tS(R.v, v), X = ex(T, "÷", A), S_ = tH(n1, d1, v), F = nF(q.b), BV = VH[v], f1_ = R.v.n * d1, f2_ = R.v.d * n1, rv0 = v === "xy" ? "y" : "x";
    if(set.pred) addPred(add, v);
    add("a", "What do we know?", "Drag the corner to change " + (y ? `${X_} and ${Y_}` : X_) + ".", { dur:1500, say:`The blue rectangle has an area of ${T}. It is ${A} wide. How high is it? That is ${X}.`, w:[LINE(`${A} × ? = ${T}`), LINE(`? = ${X}`)] });
    add("strip", "Make it full height", `${A} wide, and ${Y} high.`, { ask:askV(`Make it as high as the whole ${y ? "rectangle" : "square"}: ${ex(A, "by", Y)}. What is the area of that strip?`, [S_, Yes(`${ex(A, "×", Y)}.`)], tV(n1, d1, v), [[A, `That is its width. Multiply by the height, ${Y}.`, tV(n1, d1, "x")], [BV, `That is the whole ${y ? "rectangle" : "square"}.`, tV(1, 1, v)], [T, "That is the blue part.", tV(R.v.n, R.v.d, v)], [tH(n1, d1 * 2, v), `${ex(A, "×", Y)} = ${S_}.`, tV(n1, d1 * 2, v)]], { ms:1300 }), w:[LINE(`Full strip: ${S_}`, { gate:"strip" })] });
    add("frac", "How much of the strip is blue?", `${T} out of ${S_}.`, { ask:askV(`The blue part is ${T}, and the strip is ${S_}. What fraction of the strip is blue?`, [F, Yes(`${F} of ${S_} is ${T}.`)], n2 / d2, [[tH(R.v.n, R.v.d, ""), `That is its part of the whole ${y ? "rectangle" : "square"}. Compare it with the strip.`, R.v.v], [tH(n1, d1, ""), `That is how much of the ${y ? "rectangle" : "square"} the strip is.`, n1 / d1], [tH(d2 - n2, d2, ""), "That is the part that isn’t blue.", (d2 - n2) / d2], [tH(n2, d2 + 1, ""), "Count the rows in the strip.", n2 / (d2 + 1)]], { ms:1300 }) });
    add("sd", "So how high is it?", `The strip is ${Y} high.`, { ask:askV(`The strip is ${Y} high, and ${F} of it is blue. How high is the blue part?`, [B, Yes(`${F} of ${Y}.`)], tV(n2, d2, vb), [[F, `That is a fraction. How much of ${Y} is it?`, tV(n2, d2, "")], [tH(n2, d2, v), "That is an area. A side is a length.", tV(n2, d2, v)], [A, "That is the other side.", y ? tV(n1, d1, "x") : n1 / d1 === n2 / d2 ? NaN : tV(n1, d1, "x")], [Y, "That is the height of the full strip.", tV(1, 1, vb)]], { ms:900 }), w:[LINE(`${X} = ${B}`, { gate:"sd", ans:true })] });
    add("turn", "Turn it over", `Dividing by ${A} is multiplying by its reciprocal.`, { ask:askD(`${X} = ${ex(T, "×", FR(d1, topH(n1, "x")))}. What is ${ex(BV, "÷", X_)}?`, [[Y, Yes(`${ex(X_, "×", Y)} = ${BV}. (${X_} isn’t 0.)`)], ["1", `${ex(X_, "÷", X_)} is 1. There is another ${Y} on top.`], [BV, `${ex(X_, "×", BV)} would be more than ${BV}.`]]), w:[LINE(`${ex(T, "×", FR(d1, topH(n1, "x")))} = ${B}`, { gate:"turn" })] });
    add("chk", "Check it", callX(vb === "y" ? "xy" : "x") ? "" : "Multiply the sides.", { say:`${ex(A, "×", B)} = ${tH(R.N, R.D, v)}${R.g > 1 ? ` = ${T}` : ""}. An area divided by a length is a length, so there is one letter on top.`, tipNow:() => { const g = S.votes.pred; return "Multiply the sides, and you should get the area back." + (g == null ? "" : y ? "" : callX("x")); }, w:[LINE(`${ex(A, "×", B)} = ${T}`)] });
    add("live", "Explore", "Change the sides. Drag the corner.", liveD());
  }

  /* ---------------- tab 3: how many fit? ---------------- */
  function stepsFit(add, q, R, set){
    const { L, N, M, w, r } = R, A = am(q.a, "x"), B = am(q.b, "x"), Bx = q.b[1] === 1 && q.b[0] > 1 ? `(${B})` : B, X = ex(A, "÷", Bx), P = tH(1, L, "x"), dA = q.a[1], dB = q.b[1], lf = r ? rat(r, M) : null, V = mxH(R.v.n, R.v.d), hi = Math.max(dA, dB), lo = Math.min(dA, dB), dd = dA + dB, nP = n => `${n} ${n === 1 ? "piece" : "pieces"} of ${P}`;
    if(set.pred) addPred(add, "xx");
    if(dA !== dB) add("same", "Cut both into the same parts", "So that you can count them together.", { ask:askV(`Which parts of ${X_} work for both ${A} and ${B}?`, [P, Yes(`${dA} and ${dB} both go into ${L}: ${[[A, N, dA], [B, M, dB]].filter(z => z[2] !== L).map(z => `${z[0]} is ${tH(z[1], L, "x")}`).join(", and ")}.`)], 1 / L, [[tH(1, dd, "x"), `You can’t cut ${dd % dA ? A : B} into pieces of ${tH(1, dd, "x")}.`, 1 / dd], [tH(1, L === hi ? lo : hi, "x"), `You can’t cut ${(L === hi ? lo : hi) === dA ? B : A} into pieces of ${tH(1, L === hi ? lo : hi, "x")}.`, 1 / (L === hi ? lo : hi)], [tH(1, L + lo, "x"), `${hi} doesn’t go into ${L + lo}.`, (L + lo) % hi || (L + lo) % lo ? 1 / (L + lo) : NaN]], { ms:1500 }), w:[LINE(`${X} = ${ex(tH(N, L, "x"), "÷", tH(M, L, "x"))}`, { gate:"same" })] });
    else add("same", "The same parts already", stretchTip, { dur:1400, say:`${A} is ${nP(N)}, and ${B} is ${M}. How many times does ${B} fit along ${A}?`, w:[LINE(X)] });
    add("fit", "How many whole ones fit?", `${N} parts, with ${M} in each piece.`, { ask:w ? askV(`How many <b>whole</b> pieces of ${B} fit along ${A}?`, [String(w), Yes(r ? `${w} × ${M} = ${w * M}, and ${r} ${r === 1 ? "part is" : "parts are"} left over.` : `${w} × ${M} = ${N}, with nothing left over.`)], w, [[String(w + 1), r ? "The last one isn’t whole. Look at what is left." : `That needs ${(w + 1) * M} parts, and there are only ${N}.`, w + 1], N - M > 0 ? [String(N - M), `That takes ${M} away once. How many ${M}s are in ${N}?`, N - M] : null, [String(N), `That is how many parts there are. Each piece uses ${M}.`, N], w > 1 ? [String(w - 1), "One more fits.", w - 1] : null, [String(N * M), "Divide: how many times does it fit?", N * M]], { ms:1700 }) : askD(`How many <b>whole</b> pieces of ${B} fit along ${A}?`, [["None", Yes(`it needs ${M} parts, and there ${N === 1 ? "is" : "are"} only ${N}.`)], ["1", `It needs ${M} parts. There ${N === 1 ? "is" : "are"} only ${N}.`], ["It can’t be done", "A whole one doesn’t fit, but part of one does."]]) });
    if(r) add("left", w ? "What about the bit left over?" : "How much of one fits?", `The dashed shape is one whole piece: ${M} parts.`, { ask:askV(w ? `${r} ${r === 1 ? "part is" : "parts are"} left. What fraction of a <b>piece</b> is that?` : `What fraction of a <b>piece</b> fits?`, [`${FR(r, M)}${lf.d !== M ? `, or ${FR(lf.n, lf.d)}` : ""}`, Yes(`${r} of the ${M} parts that a piece needs.`)], r / M, [[FR(r, L), `That is its part of ${X_}. How much of a <b>piece</b> is it?`, r / L], [FR(M - r, M), "That is what the piece is missing.", (M - r) / M], [FR(r, N), `A piece is ${M} parts, not ${N}.`, r / N], [FR(M, r), "That is more than one piece.", M / r]]) });
    const fr1 = R.v.d === 1 ? "" : R.v.n > R.v.d ? `, or ${FR(R.v.n, R.v.d)}` : "";
    add("res", "The answer", "Once the parts are the same size, divide the counts.", { say:`${PIC(N, "part")} ÷ ${PIC(M, "part")}: ${X} = <b>${V}</b>${fr1}. It says <b>how many fit</b>. It isn’t a length.`, w:[LINE(`${X} = ${N} ÷ ${M} = ${V}`, { ans:true })] });
    if(set.tem) add("tem", "A tempting mistake", "Is the answer a length, or how many?", { ask:askD(`Someone writes ${X} = ${R.v.d === 1 ? topH(R.v.n, "x") : FR(topH(R.v.n, "x"), R.v.d)}. What went wrong?`, [[`That is a length, not how many fit`, Yes(`${V} of them, however long ${X_} is.`)], ["Nothing. That is right", `Can “${V} pieces” have an ${X_} in it?`], [`It should be ${X_}${S2}`, `That is for ${ex(A, "×", B)}.`]]) });
    add("xq", `Where did the ${X_} go?`, "", { ask:askD(`${X_} gets longer, then shorter. What happens to how many fit?`, [[`Nothing. It is always ${V}`, Yes(`both lengths stretch together. ${X_} ÷ ${X_} is 1, as long as ${X_} isn’t 0.`)], [`More fit when ${X_} is longer`, "The pieces get longer too."], [`Fewer fit when ${X_} is longer`, "The length gets longer too."]], { ms:4200 }), tipNow:() => `A length ÷ a length is how many fit: just a number.${callX("n")}`, w:[SENT(`${ex(X_, "÷", X_)} = 1, not 0.`, { gate:"xq" })] });
    if(set.what && (q.l === "med" || q.l === "spicy" || q.l === "own")) addTurn(add, q, R, A, B, X, V);
    add("live", "Explore", "Change the length and the piece. Drag the end of " + X_ + ".", liveD());
  }
  function addTurn(add, q, R, A, B, X, V){
    const [n1, d1] = q.a, [n2, d2] = q.b, B2 = FR(d2, topH(n2, "x")), A2 = FR(d1, topH(n1, "x")), t = n1 * d2, s = d1 * n2;
    add("turn", "Turn it over", "Another way to get the same answer.", { ask:askD(`Which one gives the same answer as ${X}?`, [[ex(A, "×", B2), Yes(`${FR(`${vs(t)}${X_}`, `${s === 1 ? "" : vs(s)}${X_}`)}. ${FR(X_, X_)} is 1, and that leaves ${R.v.d === 1 ? V : FR(R.v.n, R.v.d)}.`)], [ex(A2, "×", B), `That turns over the wrong one. It gives ${mxH(R.v.d, R.v.n)}.`], [ex(A, "×", B), `That is an area: ${am2(n1 * n2, d1 * d2, "xx")}.`]]), w:[LINE(`${X} = ${ex(A, "×", B2)}`, { gate:"turn" }), LINE(`= ${FR(`${t === 1 ? "" : vs(t)}${X_}`, `${s === 1 ? "" : vs(s)}${X_}`)} = ${V}`, { gate:"turn" })] });
  }

  /* ---------------- tab 4: find the whole ---------------- */
  function stepsWhole(add, q, R, set){
    const [n, d] = q.f, { one, v, share } = R, A = am(q.a, "x"), F = share ? String(n) : nF(q.f), X = ex(A, "÷", F), O1 = tS(one, "x"), V = tS(v, "x"), pt = partN(d, 1), imp = n > d && !share, FW = imp ? mxH(n, d) : F, [a0, a1] = q.a, aR = rF(q.a), xx = (r, v2) => tS(r, v2 || "x");
    if(set.pred) addPred(add, "xx");
    if(share){
      add("one", `Share it between ${n}`, stretchTip, { ask:askV(`${A} is shared into ${n} equal parts. How long is each one?`, [V, Yes(a0 % n === 0 ? `${topH(a0, "x")} ÷ ${n} = ${topH(a0 / n, "x")}, and the pieces are still ${tH(1, a1, "x")}.` : `${tH(1, a1, "x")} cut into ${n} is ${tH(1, a1 * n, "x")}${a0 > 1 ? `, and there are ${a0} of them` : ""}.`)], tV(v.n, v.d, "x"), [[xx(rM(aR, R1(n))), `That is ${n} lots of ${A}. Each share is less than ${A}.`, tV(a0 * n, a1, "x")], a1 > n ? [am2(a0, a1 - n, "x"), `Smaller pieces have a bigger number underneath.`, tV(a0, a1 - n, "x")] : null, [tH(v.n, v.d, ""), `It is a part of ${X_}, so the ${X_} is still there.`, tV(v.n, v.d, "")], [tH(a0, a1 + n, "x"), `${ex(a1, "×", n)}, not ${a1} + ${n}. Look at how many of them make ${X_}.`, tV(a0, a1 + n, "x")]], { ms:1500 }), w:[LINE(`${X} = ${V}`, { gate:"one", ans:true })] });
      add("rule", "Another way to write it", `Sharing between ${n}.`, { ask:askD(`${X}. Which one is the same?`, [[ex(FR(1, n), "×", A), Yes(`one of ${n} equal shares is ${FR(1, n)} of it. ${FR(1, n)} is the <b>reciprocal</b> of ${n}.`)], [ex(n, "×", A), "That makes it longer. Sharing makes it shorter."], [ex(n, "÷", A), `That asks how many times ${A} fits in ${n}.`]]), w:[LINE(`${X} = ${ex(A, "×", FR(1, n))}`, { gate:"rule" })] });
    } else {
      const wn = imp ? "one bar" : "the whole bar", know = imp ? `${FW} bars are ${A} long` : `${F} of a bar is ${A} long`;
      if(n > 1) add("one", `One ${pt}`, `${A} is ${pN(n, d)} of a bar.`, { ask:askV(`${know}. How long is <b>one ${pt}</b> of a bar?`, [O1, Yes(`${A} ÷ ${n}.`)], tV(one.n, one.d, "x"), [[xx(rD(aR, R1(d))), `${A} is only ${n} of the ${partN(d, 2)}, not ${d}. Share it between ${n}.`, tV(a0, a1 * d, "x")], [xx(rM(aR, R1(n))), `That is longer than ${A}. One ${pt} is shorter.`, tV(a0 * n, a1, "x")], [A, `That is all ${n} of them.`, tV(a0, a1, "x")], [tH(a0, a1 + n, "x"), `${A} ÷ ${n}: multiply the bottom by ${n}.`, tV(a0, a1 + n, "x")]], { ms:1500 }), w:[LINE(`One ${pt}: ${ex(A, "÷", n)} = ${O1}`, { gate:"one" })] });
      add("all", imp ? "Now one bar" : "Now the whole bar", `${pN(d, d)} make a whole bar.`, { ask:askV(`${n === 1 ? `${know}. ` : ""}So how long is ${wn}?`, [V, Yes(`${d} × ${O1}${tH(one.n * d, one.d, "x") === V ? "" : ` = ${tH(one.n * d, one.d, "x")} = ${V}`}.`)], tV(v.n, v.d, "x"), [[xx(rM(one, R1(d + n))), `There are ${d} ${partN(d, 2)} in one bar, not ${d + n}.`, tV(one.n * (d + n), one.d, "x")], [xx(rM(aR, rF(q.f))), imp ? `${A} is more than one bar, so one bar is shorter.` : `That is shorter than ${A}. But ${A} is only part of the bar.`, tV(a0 * n, a1 * d, "x")], [tH(v.n, v.d, ""), `Every part is a part of ${X_}, so the ${X_} is still there.`, tV(v.n, v.d, "")], [xx(rAdd(v, one)), `Count the parts again: ${d}.`, tV(1, 1, "x") * rAdd(v, one).v]], { ms:1500 }), w:[LINE(`${cap(wn.replace("the ", ""))}: ${ex(d, "×", O1)} = ${V}`, { gate:"all" })] });
      add("name", "Which calculation is that?", imp ? `${FW} × ? = ${A}` : `${F} of ? = ${A}`, { ask:askD(`${cap(know)}. Which calculation finds ${wn}?`, [[X, Yes(`${ex(F, "×", V)} = ${A}, so ${X} = ${V}.`)], [ex(F, "×", A), imp ? `That makes it longer. One bar is shorter than ${A}.` : `That finds ${F} of ${A}. But ${A} is already ${F} of the bar.`], [ex(F, "÷", A), `That is the wrong way round. ${A} is what we have.`]]), w:[LINE(`${X} = ${V}`, { gate:"name", ans:true })] });
      add("rule", n > 1 ? "Two steps in one" : "Turn it over", n > 1 ? `Divide by ${n}, then multiply by ${d}.` : `All we did was multiply by ${d}.`, { ask:askD(n > 1 ? `We did ÷ ${n}, then × ${d}. Which one step is the same?` : `So ÷ ${F} is the same as…`, n > 1 ? [[`× ${FR(d, n)}`, Yes(`${FR(d, n)} is ${F} turned over: its <b>reciprocal</b>.`)], [`× ${F}`, `That is × ${n}, then ÷ ${d}.`], [`× ${FR(1, n * d)}`, `That divides by ${n} <b>and</b> by ${d}.`]] : [[`× ${d}`, Yes(`${pN(d, d)} make a whole one. ${d} is the <b>reciprocal</b> of ${F}.`)], [`÷ ${d}`, `That makes it shorter. The whole bar is longer than ${A}.`], [`× ${F}`, `That makes it shorter. The whole bar is longer than ${A}.`]]), w:[LINE(`${X} = ${ex(A, "×", n > 1 ? FR(d, n) : d)}`, { gate:"rule" })] });
      if(set.tem || q.l === "spicy") add("mend", "Find the mistake", "Which one is turned over?", { ask:askD(`Someone writes ${X} = ${ex(FR(a1, topH(a0, "x")), "×", F)}. What went wrong?`, [[`They turned over the wrong one`, Yes(`only the one you divide <b>by</b> is turned over.`)], ["Nothing. That is right", `That has ${X_} underneath. Is that ${V}?`], ["They should have turned over both", `Only the one you divide by.`]]), w:[SENT("To divide by a fraction, multiply by its reciprocal.", { gate:"mend" })] });
    }
    const wb = share ? "each share" : imp ? "one bar" : "the whole bar"; add("xq", `Where did the ${X_} go?`, "", { ask:askD(`${X_} gets longer, then shorter. What happens to ${wb}?`, [[`It stretches too. It is always ${ofX(R.v)} ${X_}`, Yes(`so the ${X_} is still in the answer.`)], ["It stays the same length", `${A} gets longer, so its parts do too.`], [share ? "There are more shares" : "It is cut into more parts", `Count them. Still ${share ? n : d}.`]], { ms:3800 }), tipNow:() => `A length ÷ a number is still a length, so the ${X_} stays on top.${callX("x")}` });
    add("live", "Explore", "Change the numbers. Drag the end of " + X_ + ".", liveD());
  }

  /* ---------------- tab 5 ---------------- */
  const OPS4 = ["add", "sub", "mul", "div"], SGN = { add:"+", sub:MINUS, mul:"×", div:"÷" }, NM4 = { add:`${SGN.add}`, sub:`${SGN.sub}`, mul:`${SGN.mul}`, div:`${SGN.div}` };
  const ansOf = (R, o) => o === "div" ? mxH(R.div.n, R.div.d) : tS(R[o], o === "mul" ? "xx" : "x"), valOf = (R, o, x) => o === "div" ? R.div.v : o === "mul" ? R.mul.v * x * x : R[o].v * x;
  function stepsFour(add, q, R, set){
    const [n1, d1] = q.a, [n2, d2] = q.b, A = am(q.a, "x"), B = am(q.b, "x"), { L, N, M } = R, E = o => ex(A, SGN[o], B), W = o => LINE(`${E(o)} = ${ansOf(R, o)}`, { gate:o }), sm = d1 !== d2 && L !== d1, tw = (n, d, v, why) => [am2(n, d, v), why, tV(n, d, v)];
    if(set.pred) add("pred", "Decide first", "The same two, four ways. No working yet.", { ask:holdA(`Which answer will have <b>no ${X_}</b> in it?`, OPS4.map(o => [o, E(o)])) });
    add("add", "Add them", "End to end. Cut both into the same parts.", { ask:askV(`${E("add")} = ?`, [ansOf(R, "add"), Yes(`${tH(N, L, "x")} + ${tH(M, L, "x")}.`)], tV(R.add.n, R.add.d, "x"), [tw(n1 + n2, d1 + d2, "x", `The parts are different sizes. Cut both into pieces of ${tH(1, L, "x")} first.`), tw(R.add.n, R.add.d, "xx", `Two lengths in a row make a length, not a square.`), tw(n1 + n2, L, "x", `${A} is ${tH(N, L, "x")}, and ${B} is ${tH(M, L, "x")}.`)], { ms:1500 }), w:[W("add")] });
    add("sub", "Take one away", "The same parts again.", { ask:askV(`${E("sub")} = ?`, [ansOf(R, "sub"), Yes(`${tH(N, L, "x")} ${MINUS} ${tH(M, L, "x")}.`)], tV(R.sub.n, R.sub.d, "x"), [tw(R.add.n, R.add.d, "x", "That is adding."), tw(Math.max(1, Math.abs(n1 - n2)), L, "x", `${A} is ${tH(N, L, "x")}, and ${B} is ${tH(M, L, "x")}.`), [tH(R.sub.n, R.sub.d, ""), `${N} ${MINUS} ${M} pieces of ${tH(1, L, "x")}.`, tV(R.sub.n, R.sub.d, "")], tw(1, L + 1, "x", `Count the parts: ${N} ${MINUS} ${M}.`)], { ms:1500 }), w:[W("sub")] });
    add("mul", "Multiply them", "A length × a length is an area.", { ask:askV(`${E("mul")} = ?`, [ansOf(R, "mul"), Yes(`${n1 * n2} of the ${d1 * d2} pieces of ${X_}${S2}${gcd(n1 * n2, d1 * d2) > 1 ? `, in simplest form` : ""}.`)], tV(R.mul.n, R.mul.d, "xx"), [tw(R.mul.n, R.mul.d, "x", `${X_} × ${X_} is ${X_}${S2}.`), tw(R.add.n, R.add.d, "xx", "Multiply the tops, and multiply the bottoms."), tw(n1 * n2, L === d1 * d2 ? d1 + d2 : L, "xx", `The bottoms are multiplied: ${d1} × ${d2}.`)], { ms:1400 }), w:[W("mul")] });
    add("div", "Divide them", `How many times does ${B} fit along ${A}?`, { ask:askV(`${E("div")} = ?`, [ansOf(R, "div"), Yes(`${N} parts ÷ ${M} parts.`)], tV(R.div.n, R.div.d, ""), [tw(R.div.n, R.div.d, "x", "How many fit is just a number."), [mxH(R.div.d, R.div.n), `That is ${ex(B, "÷", A)}.`, tV(R.div.d, R.div.n, "")], [tH(R.sub.n, R.sub.d, ""), "That is taking one away.", tV(R.sub.n, R.sub.d, "")], [String(Math.floor(R.div.v) + 1), "Part of a piece counts as well.", Math.floor(R.div.v) + 1]], { ms:1500 }), tipNow:() => `How many times does ${B} fit along ${A}?${S.votes.div != null ? verdict("pred", { add:E("add"), sub:E("sub"), mul:E("mul"), div:E("div") }, "div") : ""}`, w:[W("div")] });
    add("same2", "Which ones need the same parts?", `The same parts: a common denominator.`, { ask:askD("Which ones <b>can’t</b> be done until both are cut into the same parts?", [[`+ and ${MINUS}`, Yes(`you can only count pieces together when they are the same size. × never needs it. For ÷ it is one way, and turning over is another.`)], ["All four", `For ×, just multiply the tops and the bottoms.`], ["× and ÷", `Look at ${E("add")} again.`]]), w:[SENT(`+ and ${MINUS} need the same parts. × doesn’t.`, { gate:"same2" })] });
    const eqH = mxH(R.eq.n, R.eq.d), lo = Math.max(1, Math.ceil(R.eq.v) - 2), hi = Math.floor(R.eq.v) + 2; add("cmp", "Which is bigger?", `Try some numbers for ${X_}.`, { ask:askD(`Which is bigger: ${E("add")}, or ${E("mul")}?`, [[`It depends on ${X_}`, Yes(`when ${X_} = ${lo} the sum is bigger, and when ${X_} = ${hi} the product is. They are equal at ${X_} = ${eqH}.`)], ["The product", `Try ${X_} = ${lo}.`], ["The sum", `Try ${X_} = ${hi}.`]], { ms:2800 }) });
    add("live", "Explore", `Change ${X_}, and watch the four answers.`, liveD());
  }
  function stepsMix(add, q, R, set){
    const A = am(q.a, "x"), B = am(q.b, "x"), F = nF(q.f), { v, L, form = q.form } = R, V = tS(v, "x"), P = tS(R.p, "x"), sg = form === 1 ? "+" : MINUS, G1 = ex(F, "×", B);
    if(form < 3){
      const X = `<span class="nw">${A} ${sg} ${F} × ${B}</span>`, lr = rM(form === 1 ? rAdd(R.a, R.f) : rSub(R.a, R.f), R.b), na = R.a.n * L / R.a.d, np = R.p.n * L / R.p.d, nv = v.n * L / v.d;
      add("first", "What comes first?", "There are two operations here.", { ask:askD(`${X}. Which part do you do first?`, [[G1, Yes("× comes before " + (form === 1 ? "+" : MINUS) + ", because it is one amount.")], [`${ex(A, sg, F)}`, `${F} says how much of ${B} to take. It isn’t a length to ${form === 1 ? "add" : "take away"}.`], ["It doesn’t matter", "Try both ways with a number. They give different answers."]]), w:[LINE(X)] });
      add("prod", `${F} of ${B}`, stretchTip, { ask:askV(`What is ${G1}?`, [P, Yes(`${q.f[0]} × ${topH(q.b[0], "x")} = ${topH(q.f[0] * q.b[0], "x")}, and ${q.f[1]} × ${q.b[1]} = ${q.f[1] * q.b[1]}${gcd(q.f[0] * q.b[0], q.f[1] * q.b[1]) > 1 ? `. Then simplify` : ""}.`)], tV(R.p.n, R.p.d, "x"), [[am2(q.f[0] + q.b[0], q.f[1] + q.b[1], "x"), "That adds the tops and the bottoms.", tV(q.f[0] + q.b[0], q.f[1] + q.b[1], "x")], [tS(R.p, "xx"), `There is only one ${X_} here.`, tV(R.p.n, R.p.d, "xx")], [tS(rD(R.b, R.f), "x"), "That is dividing.", tV(1, 1, "x") * R.b.v / R.f.v], [tH(R.p.n, R.p.d, ""), `${F} of a length is a length.`, tV(R.p.n, R.p.d, "")]], { ms:1300 }), w:[LINE(`= <span class="nw">${A} ${sg} ${P}</span>`, { gate:"prod" })] });
      add("res", form === 1 ? "Now add" : "Now take it away", `Cut both into the same parts: ${tH(1, L, "x")}.`, { ask:askV(`What is <span class="nw">${A} ${sg} ${P}</span>, in simplest form?`, [V, Yes(`${tH(na, L, "x")} ${sg} ${tH(np, L, "x")} = ${tH(nv, L, "x")}${tH(nv, L, "x") === V ? "" : ` = ${V}`}.`)], tV(v.n, v.d, "x"), [[am2(q.a[0] + (form === 1 ? 1 : -1) * R.p.n || 1, q.a[1] + R.p.d, "x"), `The parts are different sizes. Use pieces of ${tH(1, L, "x")}.`, tV(q.a[0] + (form === 1 ? 1 : -1) * R.p.n || 1, q.a[1] + R.p.d, "x")], [am2(form === 1 ? Math.abs(na - np) || na : na + np, L, "x"), form === 1 ? "Add the parts." : "Take the second one away.", form === 1 && na === np ? NaN : tV(form === 1 ? Math.abs(na - np) : na + np, L, "x")], [tS(rAdd(v, rat(1, L)), "x"), `Count the parts: ${na} ${sg} ${np}.`, tV(1, 1, "x") * (v.v + 1 / L)]], { ms:1400 }), w:[LINE(`= ${tH(na, L, "x")} ${sg} ${tH(np, L, "x")}`, { gate:"res" }), LINE(`= ${V}`, { gate:"res", ans:true })] });
      addMixNum(add, q, R, X, V, L);
    } else {
      const X = `<span class="nw">${F} × (${A} + ${B})</span>`, s = R.s, Sx = tS(s, "x"), na = R.a.n * L / R.a.d, nb = R.b.n * L / R.b.d, fa = rM(R.f, R.a), fb = rM(R.f, R.b);
      add("first", "What do the brackets say?", "There are two operations here.", { ask:askD(`${X}. What are we taking ${F} of?`, [[`All of <span class="nw">${A} + ${B}</span>`, Yes("the brackets make it one amount.")], [`Only ${A}`, "The brackets hold both of them."], [`Only ${B}`, "The brackets hold both of them."]]), w:[LINE(X)] });
      add("sum", "The brackets first", stretchTip, { ask:askV(`What is <span class="nw">${A} + ${B}</span>?`, [Sx, Yes(`${tH(na, L, "x")} + ${tH(nb, L, "x")}${tH(na + nb, L, "x") === Sx ? "" : ` = ${tH(na + nb, L, "x")}`}.`)], tV(s.n, s.d, "x"), [[am2(q.a[0] + q.b[0], q.a[1] + q.b[1], "x"), `The parts are different sizes. Use pieces of ${tH(1, L, "x")}.`, tV(q.a[0] + q.b[0], q.a[1] + q.b[1], "x")], [tS(rM(R.a, R.b), "xx"), "That is multiplying.", tV(1, 1, "xx") * R.a.v * R.b.v], [tS(rAdd(s, rat(1, L)), "x"), `Count the parts: ${na} + ${nb}.`, tV(1, 1, "x") * (s.v + 1 / L)]], { ms:1300 }), w:[LINE(`= ${ex(F, "×", Sx)}`, { gate:"sum" })] });
      add("prod", `${F} of all of it`, `Tops × tops, bottoms × bottoms.`, { ask:askV(`What is ${ex(F, "×", Sx)}, in simplest form?`, [V, Yes(`${tH(q.f[0] * s.n, q.f[1] * s.d, "x")}${tH(q.f[0] * s.n, q.f[1] * s.d, "x") === V ? "" : ` = ${V}`}.`)], tV(v.n, v.d, "x"), [[tS(R.alt, "x"), `That takes ${F} of ${A} only, and then adds ${B}.`, tV(R.alt.n, R.alt.d, "x")], [am2(q.f[0] + s.n, q.f[1] + s.d, "x"), "That adds the tops and the bottoms.", tV(q.f[0] + s.n, q.f[1] + s.d, "x")], [tS(v, "xx"), `There is only one ${X_} here.`, tV(v.n, v.d, "xx")]], { ms:1300 }), w:[LINE(`= ${V}`, { gate:"prod", ans:true })] });
      if(set.what) add("alt", "Another way", `${F} of both parts.`, { say:`Or take ${F} of each one: ${ex(F, "×", A)} + ${ex(F, "×", B)} = <span class="nw">${tS(fa, "x")} + ${tS(fb, "x")}</span> = ${V}. The same answer, because ${F} of everything is ${F} of each part.`, w:[LINE(`<span class="nw">${tS(fa, "x")} + ${tS(fb, "x")}</span> = ${V}`)] });
      addMixNum(add, q, R, X, V, L);
    }
    add("live", "Explore", `Try different numbers for ${X_}.`, liveD());
  }
  const mixX = (R, q) => { const L = [R.a.d, R.b.d, R.p.d, R.v.d].reduce(lcm, 1) * (q.form === 3 ? 1 : 1); return L <= 60 ? L < 6 ? L * 2 : L : R.v.d; };
  function mixVal(q, x){ const a = q.a[0] / q.a[1] * x, b = q.b[0] / q.b[1] * x, f = q.f[0] / q.f[1]; return q.form === 1 ? a + f * b : q.form === 2 ? a - f * b : f * (a + b); }
  function addMixNum(add, q, R, X, V){
    const x = mixX(R, q), a = R.a.v * x, b = R.b.v * x, p = R.p.v * x, F = nF(q.f), v = R.v.v * x; add("num", "Check it with a number", `Let ${X_} = ${x}.`, { say:`${X_} = ${x}: ${q.form === 3 ? `${F} × (${vs(a)} + ${vs(b)}) = ${ex(F, "×", vs(a + b))} = ${vs(v)}` : `<span class="nw">${vs(a)} ${q.form === 1 ? "+" : MINUS} ${F} × ${vs(b)}</span> = <span class="nw">${vs(a)} ${q.form === 1 ? "+" : MINUS} ${vs(p)}</span> = ${vs(v)}`}. And ${V} is ${R.v.n === 1 ? "" : `${R.v.n} × `}${x}${R.v.d === 1 ? "" : ` ÷ ${R.v.d}`} = ${vs(v)}. ✓`, w:[SENT(`${X_} = ${x}: both are ${vs(v)} ✓`)] });
  }
  /* always, sometimes or never? x is any number more than 0 */
  function stmOf(q, R){
    const A = am(q.a, "x"), B = am(q.b, "x"), F = nF(q.f), a = R.a.v, b = R.b.v, f = R.f.v, L1 = v => ({ h:v[0], b:v[1], f:v[2] }), bA = amT(q.a[0], q.a[1], "x"), bB = amT(q.b[0], q.b[1], "x"), two = (o, c) => [bA(COL.start), ["t", SGN[o], COL.muted], bB(COL.step)], e = 1 / b, near = v => { const lo = Math.max(1, Math.ceil(v) - 1), hi = Math.floor(v) + 1; return isInt(v) ? [lo, v, hi + 1] : [Math.max(1, lo - 1), lo, hi + 1]; };
    switch(q.st){
      case "mulLess": return { ok:"s", h:`${ex(A, "×", B)} is less than ${A}`, l:L1([ex(A, "×", B), two("mul"), x => a * b * x * x]), r:L1([A, [bA(COL.start)], x => a * x]), rel:"<", xs:near(e), why:`It is less only when ${B} is less than 1. That is when ${X_} is less than ${mxH(R.b.d, R.b.n)}.`, tip:`Compare ${B} with 1.` };
      case "sumProd": return { ok:"s", h:`<span class="nw">${A} + ${B}</span> is more than ${ex(A, "×", B)}`, l:L1([`<span class="nw">${A} + ${B}</span>`, two("add"), x => (a + b) * x]), r:L1([ex(A, "×", B), two("mul"), x => a * b * x * x]), rel:">", xs:near(R.eq.v), why:`They are equal when ${X_} = ${mxH(R.eq.n, R.eq.d)}. After that the product is bigger, because ${X_}${S2} grows faster than ${X_}.`, tip:`One of them has ${X_}${S2} in it.` };
      case "divMore": return { ok:"a", h:`${ex(A, "÷", B)} is more than 1`, l:L1([ex(A, "÷", B), two("div"), () => a / b]), r:L1(["1", [["t", "1", COL.ink]], () => 1]), rel:">", xs:[1, 5, 12], why:`${A} is always longer than ${B}, so more than one fits. The answer is ${mxH(R.div.n, R.div.d)} for every ${X_}.`, tip:`Which is longer, ${A} or ${B}?` };
      case "addBot": { const n = q.a[0] + q.b[0], d = q.a[1] + q.b[1]; return { ok:"n", h:`<span class="nw">${A} + ${B}</span> = ${tH(n, d, "x")}`, l:L1([`<span class="nw">${A} + ${B}</span>`, two("add"), x => (a + b) * x]), r:L1([tH(n, d, "x"), [amT(n, d, "x")(COL.unk)], x => n / d * x]), rel:"=", xs:[1, 6, 12], why:`${tH(n, d, "x")} is less than ${A} on its own, so it can’t be the sum. The sum is ${tS(R.add, "x")}.`, tip:`Is ${tH(n, d, "x")} longer than ${A}?` }; }
      case "numLess": return { ok:"a", h:`${ex(F, "×", A)} is less than ${A}`, l:L1([ex(F, "×", A), [amT(q.f[0], q.f[1], "")(COL.step), ["t", "×", COL.muted], bA(COL.start)], x => f * a * x]), r:L1([A, [bA(COL.start)], x => a * x]), rel:"<", xs:[1, 6, 12], why:`${F} of a length is always less than all of it. Here it makes no difference how big ${X_} is.`, tip:`Compare ${F} with 1.` };
      default: return { ok:"n", h:`The answer to ${ex(A, "÷", B)} changes when ${X_} changes`, l:L1([ex(A, "÷", B), two("div"), () => a / b]), r:null, rel:"c", xs:[1, 6, 12], why:`Both lengths stretch together, so the same number always fits: ${mxH(R.div.n, R.div.d)}.`, tip:`What happens to ${A} and ${B} when ${X_} doubles?` };
    }
  }
  const amT = (n, d, v) => (c, from) => d === 1 ? ["t", topB(n, v), c, from] : ["f", topB(n, v), String(d), c, from];
  const trueAt = (T, x) => { const l = T.l.f(x), r = T.r ? T.r.f(x) : 0; return T.rel === "<" ? l < r - 1e-9 : T.rel === ">" ? l > r + 1e-9 : T.rel === "=" ? Math.abs(l - r) < 1e-9 : false; };
  const v2s = v => vs(v, isInt(v * 100) ? 2 : 2), ASN = [["a", "Always"], ["s", "Sometimes"], ["n", "Never"]], ASW = { a:"always", s:"sometimes", n:"never" };
  /* the right one first for askD, then put back in the order always, sometimes, never */
  function judgeA(T, L){ const a = askD(`<span class="stm">${T.h}.</span>`, L), at = w => ["Always", "Sometimes", "Never"].findIndex(z => w.startsWith(z)); a.opts.sort((p, q) => at(p[1]) - at(q[1])); a.keep = true; return a; }
  function stepsAsn(add, q, R, set){
    const T = R.T, W = x => T.r ? `${v2s(T.l.f(x))} and ${v2s(T.r.f(x))}` : `${v2s(T.l.f(x))}`, tf = x => T.rel === "c" ? "No change so far." : trueAt(T, x) ? "True this time." : "Not true this time.";
    add("pred", "Decide first", `${X_} is any number more than 0.`, { ask:Object.assign(holdA(`<span class="stm">${T.h}.</span> Is that always, sometimes or never true?`, ASN), { keep:true }) });
    T.xs.forEach((x, i) => add("t" + (i + 1), `Try ${X_} = ${vs(x)}`, i === 0 ? T.tip : i === 1 ? "One number can’t show that it is always true." : "Is that enough to decide?", { dur:1300, say:() => `When ${X_} = ${vs(x)}: ${T.r ? `${T.l.h} is <b>${v2s(T.l.f(x))}</b>, and ${T.r.h} is <b>${v2s(T.r.f(x))}</b>.` : `${T.l.h} is <b>${v2s(T.l.f(x))}</b>.`} ${tf(x)}`, w:[LINE(`${X_} = ${vs(x)}: ${W(x)}`)] }));
    const J = Yes(T.why.replace(/^(It|They) /, m => m.toLowerCase())), no = { a:T.ok === "s" ? "One of the tests wasn’t true." : "None of the tests was true.", s:T.ok === "a" ? "Every test was true. Is there a reason?" : "None of the tests was true. Is there a reason?", n:T.ok === "s" ? "One of the tests was true." : "Every test was true." };
    if(T.rel === "c"){ no.a = "It hasn’t changed yet."; no.s = "It hasn’t changed yet. Is there a reason?"; } if(T.ok === "s" && T.xs.every(x => !trueAt(T, x))) no.n = `Try a smaller ${X_}.`;
    add("judge", "Always, sometimes or never?", "Give a reason, not just examples.", { ask:judgeA(T, [[cap(ASW[T.ok]) + " true", J]].concat(["a", "s", "n"].filter(z => z !== T.ok).map(z => [cap(ASW[z]) + " true", no[z]]))) , tipNow:() => (S.votes.judge == null ? "Give a reason, not just examples." : T.why) + verdict("pred", ASW, T.ok), w:[SENT(`${T.h}: <b>${ASW[T.ok]} true</b>.`, { gate:"judge", ans:true })] });
    add("live", "Explore", `Try other numbers for ${X_}.`, liveD());
  }

  /* =====================================================================
     THE PICTURES. x is a length nobody knows: the end of x can be dragged on any step (XS), and every picture is worked out from it
     ===================================================================== */
  const XMAX = 1.25, XMIN = .45, YB = .78; let XS = { key:-1, x:1, y:1 };
  const xs_ = () => XS.key === qKey ? XS : (XS = { key:qKey, x:1, y:1 }), sweep = (x, t) => t >= 1 || t <= 0 ? x : t < .35 ? lerp(x, .5, ease(t / .35)) : t < .75 ? lerp(.5, XMAX, ease((t - .35) / .4)) : lerp(XMAX, x, ease((t - .75) / .25));
  const isAr = () => S.q.kind === "area", hasXq = k => isS(k, "xq");
  function xK(k){
    if(G.card) return { x:1, y:1 }; const z = xs_(); let x = z.x, y = S.q.v === "xy" ? z.y : z.x; const two = S.q.v !== "xy";
    if(hasXq(k) && isAr()){ x = lerp(x, .6, ease(pg(k, "xq", 0, .7))); x = lerp(x, 1.2, rv(k, "xq")); if(two) y = x; }
    else if(hasXq(k)) x = sweep(x, rawT(k, "xq"));
    else if(k > 0 && isAr() && hasXq(k - 1)){ const t = ease(seg(G.e, 0, .7)), was = S.votes.xq == null ? .6 : 1.2; x = lerp(was, x, t); if(two) y = x; }
    return { x, y };
  }
  /* how far the answer to a question has moved in, at an even speed (rv is eased) */
  const rawT = (k, id) => { const i = IDX[id]; if(i == null || k !== i || S.votes[id] == null) return 1; return RV.id === id && RV.key === qKey ? RV.t : 1; };
  const rt = (k, id) => G.card ? 0 : IDX[id] == null ? 0 : rv(k, id), pt_ = (k, id, a, b) => G.card ? 0 : pg(k, id, a, b), sw = (x, b) => Math.max(8.5, Math.min(G.u, x || 99, b || 99));
  function sceneRaw(k){ const q = S.q, sp = [], b = roomK(k); G.hx = null; G.vF = null; ({ part:pPart, swap:pSwap, lots:pLots, area:pArea, side:pArea, fit:pFit, whole:pWhole, four:pFour, mix:pMix, asn:pAsn })[q.kind](sp, k, b); return sp; }
  const rectS = (sp, key, x, y, w, h, f, c, o) => { o = o || {}; if(w > .3 && h > .3) sp.push(rawS(key, `<rect x="${f1(x)}" y="${f1(y)}" width="${f1(w)}" height="${f1(h)}" rx="${f1(o.r == null ? Math.min(5, h * .2, w * .3) : o.r)}" fill="${f}" stroke="${c}" stroke-width="${o.sw || 2}"${o.dash ? ` stroke-dasharray="${o.dash}"` : ""}/>`, { z:o.z == null ? 1 : o.z, o:o.o == null ? 1 : o.o })); };
  /* an amount such as 2x/3 with its middle at (x, y) */
  const amW = (n, d, v, fs) => d === 1 ? txW(topB(n, v), fs * 1.05) : fracW(topB(n, v), d, fs);
  function amS(sp, key, x, y, n, d, v, o){ o = o || {}; const fs = o.fs || G.u, w = amW(n, d, v, fs), xx = o.a === "start" ? x + w / 2 : o.a === "end" ? x - w / 2 : x; if(d === 1) sp.push(txS(key, xx, y + fs * .36, topB(n, v), { fs:fs * 1.05, c:o.c, o:o.o == null ? 1 : o.o, fix:true, own:true, z:o.z == null ? 3 : o.z, halo:o.halo })); else fracS(sp, key, xx, y, topB(n, v), String(d), { fs, c:o.c, o:o.o, z:o.z, halo:o.halo }); return w; }
  /* a bracket from xa to xb; dir −1 above, 1 below */
  const brS = (sp, key, xa, xb, y, dir, c, o, t) => sp.push(rawS(key, `<path d="M${f1(xa + 1)} ${f1(y - dir * Math.abs(t || 6))}V${f1(y)}H${f1(xb - 1)}V${f1(y - dir * Math.abs(t || 6))}" fill="none" stroke="${c}" stroke-width="2.3" stroke-linejoin="round"/>`, { z:1, o:o == null ? 1 : o }));
  const brV = (sp, key, ya, yb, x, dir, c, o, t) => sp.push(rawS(key, `<path d="M${f1(x - dir * Math.abs(t || 6))} ${f1(ya + 1)}H${f1(x)}V${f1(yb - 1)}H${f1(x - dir * Math.abs(t || 6))}" fill="none" stroke="${c}" stroke-width="2.3" stroke-linejoin="round"/>`, { z:1, o:o == null ? 1 : o }));
  /* the end of x, to drag */
  function endS(sp, x, y, x0, U, u, two){ if(G.card) return; if(!two || two === "c") sp.push(hdlS("hx", [x, y], COL.live, clamp(u * .5, 6.5, 11))); G.hx = Object.assign({ x, y, x0, U }, two ? { c:true } : {}); }
  /* x itself, as a thin bar with its end to drag. W = its length now */
  function xBar(sp, x0, y, W, h, U, u, o){ o = o || {}; rectS(sp, "xb", x0, y, W, h, "#ede9fe", COL.live, { sw:1.8 }); if(o.cut && o.t > .01){ let s = ""; for(let i = 1; i < o.cut; i++) s += `<line x1="${f1(x0 + i * W / o.cut)}" y1="${f1(y)}" x2="${f1(x0 + i * W / o.cut)}" y2="${f1(y + h * o.t)}"/>`; sp.push(rawS("xbc", `<g stroke="${COL.live}" stroke-width="1.1" opacity=".55">${s}</g>`, { z:1 })); } sp.push(txS("xbt", x0 + W / 2, y - u * .42, "~x~", { fs:u * 1.2, c:COL.live, fix:true, own:true })); if(!o.no) endS(sp, x0 + W, y + h / 2, x0, U, u); }
  /* a bar cut into n parts, the cuts coming down as t goes from 0 to 1 */
  function cutB(sp, key, x, y, w, h, n, f, c, t, o){ o = o || {}; const px = w / n; let s = ""; if(t > .01 && px > 2.4) for(let i = 1; i < n; i++) s += `<line x1="${f1(x + i * px)}" y1="${f1(y)}" x2="${f1(x + i * px)}" y2="${f1(y + h * t)}"/>`; sp.push(rawS(key, `<rect x="${f1(x)}" y="${f1(y)}" width="${f1(Math.max(.5, w))}" height="${f1(h)}" rx="${f1(Math.min(4, h * .2, w * .3))}" fill="${f}" stroke="${c}" stroke-width="${o.sw || 2.2}"${o.dash ? ` stroke-dasharray="${o.dash}"` : ""}/><g stroke="${c}" stroke-width="${px < 8 ? .9 : 1.4}" opacity=".8">${s}</g>`, { z:o.z == null ? 1 : o.z, o:o.o == null ? 1 : o.o })); }
  /* the line of maths at the foot of the picture, or beside it */
  function lineS(sp, key, x, y, L, fs, room){ const w = L.reduce((a, z) => a + (z[0] === "f" ? fracW(z[1], z[2], fs) : z[0] === "x" ? nmW(z[1], fs * 1.1) : txW(z[1], fs * 1.05) + (z[1].length < 2 ? fs * .5 : fs * .24)), 0), f = room && w > room ? fs * room / w : fs; sumS(sp, key, x, y, L, f, 9); }
  const Tm = (t, c) => ["t", t, c || COL.muted], Qm = ["t", "?", COL.unk], cntP = (r, c) => ["x", r.d === 1 ? DN(String(r.n)) : r.n > r.d ? MN(Math.floor(r.n / r.d), r.n % r.d, r.d) : FN(r.n, r.d), c];

  /* ---------------- tabs 1 and 2: a grid. a across, f down. o = { ta: a is marked, tc: cut the other way as well, tt: the answer is coloured, ts: its pieces slide together, rect: the part is a rectangle } ---------------- */
  function blocksOf(d1, d2, sd){ for(let X = d1; X >= 1; X--) if(d1 % X === 0 && sd % X === 0 && d2 % (sd / X) === 0) return [X, sd / X]; return null; }
  function gridP(sp, F, a, f, o){
    const [n1, d1] = a, [n2, d2] = f, cw = F.w / d1, rh = F.h / d2, D = d1 * d2, N = n1 * n2, g = gcd(N, D), ts = g > 1 ? o.ts || 0 : 0, u = o.u || G.u, hB = o.rect ? n2 * rh : F.h, { ta, tc, tt } = o, bl = ts > 0 ? blocksOf(d1, d2, D / g) : null, op = 1 - ts;
    rectS(sp, "gw", F.x, F.y, F.w, F.h, "#fff", o.rect ? COL.soft : COL.line, { r:2, sw:2.2, dash:o.rect ? "7 5" : "", z:0 });
    if(ta > 0) rectS(sp, "gb", F.x, F.y, n1 * cw * (o.rect ? 1 : ta), hB, F_A, COL.start, { r:2, sw:2.4, o:(o.rect ? ta : 1) * op, z:0 });
    let s = ""; const ln = (x1, y1, x2, y2, c, w, oo) => { s += `<line x1="${f1(x1)}" y1="${f1(y1)}" x2="${f1(x2)}" y2="${f1(y2)}" stroke="${c}" stroke-width="${w}"${oo < 1 ? ` opacity="${oo.toFixed(2)}"` : ""}/>`; }, fine = ts > 0 ? lerp(1, .3, ts) : 1;
    if(o.rect && ts > 0){ const al = .35 * ts; for(let i = 1; i < d1; i++) ln(F.x + i * cw, F.y, F.x + i * cw, F.y + F.h, COL.soft, 1.4, al); for(let j = 1; j < d2; j++) ln(F.x, F.y + j * rh, F.x + F.w, F.y + j * rh, COL.soft, 1.4, al); }
    const fineR = o.rect && ts > 0 ? 1 - ts : fine;
    for(let i = 1; i < d1; i++){ const x = F.x + i * cw; if(o.rect){ if(i < n1 && ta > .5) ln(x, F.y, x, F.y + hB, COL.start, 1.5, fineR); if(tc > 0) ln(x, F.y + (i <= n1 ? hB : 0), x, F.y + (i <= n1 ? hB : 0) + (F.h - (i <= n1 ? hB : 0)) * tc, COL.soft, 1.4, fineR); } else if(ta > 0) ln(x, F.y, x, F.y + F.h * ta, COL.line, 1.6, fine); }
    for(let j = 1; j < d2; j++){ const y = F.y + j * rh, xb = o.rect && j <= n2 ? n1 * cw : 0; if(o.rect && j < n2 && ta > .5) ln(F.x, y, F.x + n1 * cw, y, COL.start, 1.5, fineR); if(tc > 0) ln(F.x + xb, y, F.x + xb + (F.w - xb) * tc, y, o.rect ? COL.soft : COL.step, 1.5, fineR); }
    if(s) sp.push(rawS("gl", s, { z:1 }));
    if(tt > 0){
      const cells = []; for(let c = 0; c < n1; c++) for(let r = 0; r < n2; r++) cells.push([c, r]); let to = cells;
      if(bl){ const [X, Y] = bl, bw = d1 / X, bh = d2 / Y, T = [], key = z => z[0] + "," + z[1]; for(let m = 0; m < N / g; m++){ const bx = Math.floor(m / Y), by = m % Y; for(let c = 0; c < bw; c++) for(let r = 0; r < bh; r++) T.push([bx * bw + c, by * bh + r]); } const inT = new Set(T.map(key)), inS = new Set(cells.map(key)), rest = T.filter(z => !inS.has(key(z))); let i = 0; to = cells.map(z => inT.has(key(z)) ? z : rest[i++]); }
      const m = cells.length, num = N <= 15 && Math.min(cw, rh) > 15 && !o.big; let h = ""; const mv = ease(ts), pw = Math.min(cw, rh) < 9 ? .4 : .9;
      cells.forEach((z, i) => { const t = clamp(tt * (m + 2) / 3 * 1.0 - i / 3, 0, 1), x = F.x + lerp(z[0], to[i][0], mv) * cw, y = F.y + lerp(z[1], to[i][1], mv) * rh; if(t > .01) h += `<rect x="${f1(x + pw)}" y="${f1(y + pw)}" width="${f1(cw - 2 * pw)}" height="${f1(rh - 2 * pw)}" fill="${F_T}" stroke="${COL.tealD}" stroke-width="1.2" opacity="${t.toFixed(2)}"/>`; });
      sp.push(rawS("gc", h, { z:1 }));
      if(num && ts < .5) cells.forEach((z, i) => { const t = clamp(tt * (m + 2) / 3 - i / 3, 0, 1) * (1 - 2 * ts); if(t > .02) sp.push(txS("gn" + i, F.x + (z[0] + .5) * cw, F.y + (z[1] + .5) * rh + Math.min(u * .8, rh * .5) * .34, String(i + 1), { fs:Math.min(u * .8, rh * .55, cw * .55), c:"#115e59", o:t, fix:true, own:true, halo:false, cls:"ui" })); });
      if(bl && ts > .3){ const [X, Y] = bl, t = seg(ts, .3, 1); let b2 = ""; for(let i = 1; i < X; i++) b2 += `<line x1="${f1(F.x + i * F.w / X)}" y1="${f1(F.y)}" x2="${f1(F.x + i * F.w / X)}" y2="${f1(F.y + F.h)}"/>`; for(let j = 1; j < Y; j++) b2 += `<line x1="${f1(F.x)}" y1="${f1(F.y + j * F.h / Y)}" x2="${f1(F.x + F.w)}" y2="${f1(F.y + j * F.h / Y)}"/>`; sp.push(rawS("gB", `<g stroke="${COL.ink}" stroke-width="3">${b2}</g>`, { z:2, o:t })); }
    }
    sp.push(rawS("go", `<rect x="${f1(F.x)}" y="${f1(F.y)}" width="${f1(F.w)}" height="${f1(F.h)}" rx="2" fill="none" stroke="${o.rect && tc < .5 ? COL.soft : COL.line}" stroke-width="2.4"${o.rect && tc < .5 ? ` stroke-dasharray="7 5"` : ""}/>`, { z:2 }));
  }
  function pPart(sp, k, b){
    const q = S.q, R = S.R, L = liveAt(k), sc = G.card, sq = q.kind === "swap", f = L ? L.f : q.f, a = L ? L.a : q.a, N = f[0] * a[0], D = f[1] * a[1], v = rat(N, D), u = sc ? G.u : sw(b.h / (L ? 19 : 21.5), b.w / 21), X = xK(k).x, U = (b.w - u * 1.8) / XMAX, W = U * X, x0 = b.x + u * .8;
    const all = L ? 1 : null, ta = sc ? 1 : all || (sq ? pt_(k, "a", 0, .35) : pt_(k, "a", .1, .9)), tc = all || (sq ? pt_(k, "a", .3, .65) : rt(k, "cut")), tt = all || (sq ? pt_(k, "a", .6, 1) : rt(k, "cnt")), ts = L ? 0 : rt(k, "simp"), y0 = b.y + u * (sc ? 3.4 : 5.5), H = sc ? b.h - u * 4.4 : Math.min(b.h - u * (L ? 10.4 : 13.7), u * 11), yb = y0 + H + u * 1.1, r = ts >= .6 || L ? v : { n:N, d:D };
    /* x, and the part we start with */
    brS(sp, "bx", x0, x0 + W, y0 - u * (sc ? .6 : 3.7), -1, COL.live, 1, -u * .4); sp.push(txS("bxt", x0 + W / 2, y0 - u * (sc ? 1.1 : 4.15), "~x~", { fs:u * 1.25, c:COL.live, fix:true, own:true }));
    gridP(sp, { x:x0, y:y0, w:W, h:H }, a, f, { ta, tc, tt, ts, u });
    if(ta > .5 && !sc && ts < .7){ const o = seg(ta, .5, 1) * (1 - seg(ts, 0, .7)), xe = x0 + W * a[0] / a[1]; brS(sp, "ba", x0, xe, y0 - u * .55, -1, COL.start, o, -u * .35); amS(sp, "bat", (x0 + xe) / 2, y0 - u * 2.05, a[0], a[1], "x", { fs:u * .98, c:COL.start, o }); }
    endS(sp, x0 + W, y0 + H / 2, x0, U, u); if(sc) return;
    if(tt > .4){ const o = seg(tt, .4, 1), w = W * N / D; rectS(sp, "ab", x0, yb, w, u * .95, F_T, COL.tealD, { o, sw:2.2 }); const aw = amW(r.n, r.d, "x", u * 1.1); amS(sp, "abt", clamp(x0 + w / 2, x0 + aw / 2, b.x + b.w - aw / 2), yb + u * 2.35, r.n, r.d, "x", { fs:u * 1.05, c:COL.tealD, o }); }
    if(!L) lineS(sp, "sm", b.x + b.w / 2, b.y + b.h - u * 1.75, [amT(f[0], f[1], "")(COL.step), Tm("×"), amT(a[0], a[1], "x")(COL.start), Tm("="), tt > .5 ? amT(r.n, r.d, "x")(COL.ans) : Qm], u * 1.4, b.w - u);
  }
  /* simplify before multiplying: the bottoms change places */
  function pSwap(sp, k, b){
    if(G.card || k >= IDX.a) return pPart(sp, k, b);
    const q = S.q, R = S.R, u = sw(b.h / 15, b.w / 22), [n2, d2] = q.f, [n1, d1] = q.a, c = n2 === d1 ? n2 : n1, up = n2 === d1, t = isS(k, "why") ? ease(pg(k, "why", .1, .9)) : k > IDX.why ? 1 : 0, tr = rt(k, "res"), y = b.y + b.h * .36, fs = u * 2.3, xA = b.x + b.w / 2 - fs * 1.75, xB = b.x + b.w / 2 + fs * 1.75, hot = k >= IDX.look && (k > IDX.look || S.votes.look != null), z = (key, x, yy, h, on, col) => { if(on) sp.push(rawS(key + "h", `<circle cx="${f1(x)}" cy="${f1(yy - fs * .33)}" r="${f1(fs * .72)}" fill="#fef9c3" stroke="#eab308" stroke-width="1.8"/>`, { z:0, o:hot ? 1 : 0 })); sp.push(txS(key, x, yy, h, { fs, c:col || COL.ink, fix:true, own:true, halo:false })); }, yT = y - fs * .5, yB = y + fs * 1.2;
    z("st2", xA, yT, String(n2), n2 === c); z("st1", xB, yT, topB(n1, "x"), n1 === c && !up); const dx = xB - xA, arc = Math.sin(Math.PI * t) * fs * 1.3; z("sb2", xA + dx * t, yB + arc, String(d2), d2 === c && !up, COL.step); z("sb1", xB - dx * t, yB - (t > 0 && t < 1 ? -arc * .1 : 0), String(d1), d1 === c && up, COL.start);
    [xA, xB].forEach((x, i) => sp.push(lnS("sl" + i, [x - fs * .95, y], [x + fs * .95, y], COL.ink, { sw:3 }))); sp.push(txS("sx", (xA + xB) / 2, y + fs * .34, "×", { fs:fs * .95, c:COL.muted, fix:true, own:true }));
    if(tr > 0){ const v = R.v; lineS(sp, "sr", b.x + b.w / 2, Math.min(y + fs * 3.7, b.y + b.h - u * 2.4), [Tm("="), amT(v.n, v.d, "x")(COL.ans)], fs * .8 * (.8 + .2 * tr), b.w - u); const xo = up ? xA : xB; sp.push(txS("s1", xo, y - fs * 1.75, "= 1", { fs:fs * .75, c:COL.ans, fix:true, own:true, o:tr })); }
  }
  function pLots(sp, k, b){
    const q = S.q, L = liveAt(k), sc = G.card, n = L ? L.a[0] : q.a[0], d = L ? L.a[1] : q.a[1], m = L ? L.k : q.k, N = m * n, g = gcd(N, d), u = sc ? G.u : sw(b.h / (L ? 15 : 18), b.w / 21), tot = Math.max(1, N / d), X = xK(k).x, U = (b.w - u * 1.8) / XMAX / tot, W = U * X, x0 = b.x + u * .8, pw = W / d, h = Math.min(u * 2.6, b.h * .15), ta = sc || L ? 1 : pt_(k, "a", .1, .9), tl = L ? 1 : rt(k, "lay"), tn = L ? 1 : rt(k, "cnt"), ts = L ? 0 : rt(k, "simp"), y0 = b.y + u * 2.1, y1 = y0 + u * 1.1 + u * (sc ? 1.2 : 3), y2 = y1 + h + u * 1.3, r = ts > .6 || L ? rat(N, d) : { n:N, d };
    xBar(sp, x0, y0, W, u * 1.1, U, u, { cut:d, t:ta });
    if(sc){ cutB(sp, "l0", x0, y1, pw * n, h, n, F_A, COL.start, 1); return; }
    if(ta > .1){ cutB(sp, "l0", x0, y1, pw * n * ease(seg(ta, .1, 1)), h, n, F_A, COL.start, ta > .8 ? 1 : 0); if(ta > .6) amS(sp, "l0t", x0 + pw * n / 2, y1 - u * 1.35, n, d, "x", { fs:u, c:COL.start, o:seg(ta, .6, 1) }); }
    for(let i = 1; i < m; i++){ const t = clamp(tl * (m - 1) - (i - 1), 0, 1); if(t > 0){ const e = ease(t); cutB(sp, "l" + i, x0 + pw * n * i * e, y1 - Math.sin(Math.PI * e) * h * .5, pw * n, h, n, i % 2 ? "#dbeafe" : F_A, COL.start, 1, { o:Math.min(1, t * 3) }); } }
    if(tl > .9 && tn < 1 && !L){ const o = seg(tl, .9, 1) * (1 - tn), f = Math.min(u * .85, pw * .55); if(f > 6.5) for(let i = 0; i < N; i++) sp.push(txS("ln" + i, x0 + (i + .5) * pw, y1 + h / 2 + f * .34, String(i + 1), { fs:f, c:COL.start, o, fix:true, own:true, halo:false, cls:"ui" })); }
    if(tn > 0){ const w = pw * N; cutB(sp, "la", x0, y2, w, u * 1.1, N, F_T, COL.tealD, 1, { o:tn }); if(ts > .1){ let s = ""; const gr = g * pw; for(let i = 1; i < N / g; i++) s += `<line x1="${f1(x0 + i * gr)}" y1="${f1(y2 - u * .25)}" x2="${f1(x0 + i * gr)}" y2="${f1(y2 + u * 1.35)}"/>`; sp.push(rawS("lg", `<g stroke="${COL.ink}" stroke-width="3">${s}</g>`, { z:2, o:ts })); } const aw = amW(r.n, r.d, "x", u * 1.1); amS(sp, "lat", clamp(x0 + w / 2, x0 + aw / 2, b.x + b.w - aw / 2), y2 + u * 2.6, r.n, r.d, "x", { fs:u * 1.05, c:COL.tealD, o:tn }); }
    if(!L) lineS(sp, "sm", b.x + b.w / 2, b.y + b.h - u * 1.75, [Tm(String(m), COL.step), Tm("×"), amT(n, d, "x")(COL.start), Tm("="), tn > .5 ? amT(r.n, r.d, "x")(COL.ans) : Qm], u * 1.4, b.w - u);
  }

  /* ---------------- tab 2: x by x, or x by y ---------------- */
  /* the pieces slide together on the step that simplifies, and go back afterwards, so that the sides can be seen again */
  const tsK = k => { const i = IDX.simp; return i == null || k < i ? 0 : k === i ? rv(k, "simp") : k === i + 1 && !ST[k].side ? S.votes.simp == null ? 0 : 1 - ease(seg(G.e, 0, .7)) : 0; };
  function pArea(sp, k, b){
    const q = S.q, R = S.R, L = liveAt(k), sc = G.card, sd = q.kind === "side", v = q.v, y2 = v === "xy", a = L ? L.a : q.a, f = L ? L.b : q.b, N = a[0] * f[0], D = a[1] * f[1], u = sc ? G.u : sw(b.h / 19, b.w / 20), side = !L && !sc && G.wide && b.w > b.h * 1.12 + u * 4, so = L || sc || G.wide ? 1 : seg(b.h / u, 14, 20), lw = side ? u * 9.4 : 0, l = u * 3.1, t = u * (sc ? 2.8 : 3.1), rr = u * 2, bt = u * (sc || L || side ? 2.4 : lerp(2.4, 5.8, so)), Yb = y2 ? YB : 1;
    const U = Math.min((b.w - l - rr - lw) / XMAX, (b.h - t - bt) / XMAX / Yb), Z = xK(k), W = U * Z.x, H = U * Yb * Z.y, x0 = b.x + l + Math.max(0, (b.w - l - rr - lw - U * XMAX) / 2), y0 = b.y + t, F = { x:x0, y:y0, w:W, h:H }, cw = W / a[1], rh = H / f[1], vb = y2 ? "y" : "x", vv = ["bx", "by"];
    const ta = sc || L ? 1 : pt_(k, "a", .1, .9), sL = L || !sd, tc = L ? 1 : sd ? 0 : rt(k, "cut"), tt = L ? 1 : sd ? 0 : rt(k, "cnt"), ts = L || sd ? 0 : tsK(k), xq = !L && isAr() && hasXq(k), r = ts >= .6 || L || IDX.simp != null && k > IDX.simp ? rat(N, D) : { n:N, d:D };
    if(sd && !L){
      const tp = rt(k, "strip"), tf = rt(k, "frac"), ts2 = rt(k, "sd"), T = R.v; rectS(sp, "gw", x0, y0, W, H, "#fff", COL.soft, { r:2, sw:2.2, dash:"7 5", z:0 });
      if(tp > 0){ rectS(sp, "st", x0, y0, a[0] * cw, lerp(f[0] * rh, H, tp), "#ffedd5", COL.step, { r:2, sw:2.2, z:0 }); }
      rectS(sp, "gb", x0, y0, a[0] * cw, f[0] * rh, F_A, COL.start, { r:2, sw:2.6, o:sc ? 1 : Math.max(ta, 0) });
      if(tf > 0){ let s = ""; for(let j = 1; j < f[1]; j++) s += `<line x1="${f1(x0)}" y1="${f1(y0 + j * rh)}" x2="${f1(x0 + a[0] * cw * tf)}" y2="${f1(y0 + j * rh)}"/>`; sp.push(rawS("sr", `<g stroke="${COL.ink}" stroke-width="1.8">${s}</g>`, { z:2 })); }
      const ib = (key, cy, hh, n, d, c, o) => { const fs = Math.min(u * 1.15, a[0] * cw / (amW(n, d, v, 1) + .3), hh / 2.5); if(fs > 6.5) amS(sp, key, x0 + a[0] * cw / 2, cy, n, d, v, { fs, c, o, halo:false }); }; if(ta > .5 || sc) ib("ibl", y0 + f[0] * rh / 2, f[0] * rh, T.n, T.d, COL.start, (sc ? 1 : seg(ta, .5, 1)) * (1 - tf)); if(tp > .5 && !tf) ib("ist", y0 + (f[0] * rh + H) / 2, H - f[0] * rh, a[0], a[1], COL.step, 0);
      if(tp > .5){ brV(sp, "bst", y0, y0 + H, x0 - u * .5, -1, COL.step, 0, u * .3); }
    } else gridP(sp, F, a, f, { ta, tc, tt, ts, rect:true, u, big:xq });
    /* the sides */
    const oa = sc ? 1 : seg(ta, .3, 1), wa = a[0] * cw, hb = f[0] * rh; if(oa > 0 && ts < .7){ const o = oa * (1 - seg(ts, 0, .7)); brS(sp, "ba", x0, x0 + wa, y0 - u * .5, -1, COL.start, o, -u * .32); amS(sp, "bat", x0 + wa / 2, y0 - u * 1.8, a[0], a[1], "x", { fs:u * .95, c:COL.start, o }); brV(sp, "bb", y0, y0 + hb, x0 - u * .5, -1, COL.step, o, -u * .32); if(sd && !L && rt(k, "sd") < .5) sp.push(txS("bbq", x0 - u * 1.6, y0 + hb / 2 + u * .5, "?", { fs:u * 1.6, c:COL.unk, fix:true, own:true, o })); else amS(sp, "bbt", x0 - u * 1.65, y0 + hb / 2, f[0], f[1], vb, { fs:u * .95, c:COL.step, o }); }
    if(xq && rt(k, "xq") > .02){ const w0 = U * .6, h0 = y2 ? H : w0 * Yb, t2 = seg(rt(k, "xq"), .3, 1); const gw = w0 * a[0] / a[1], gh = h0 * f[0] / f[1]; [[1, 1], [1, 0], [0, 1], [0, 0]].forEach(([i, j]) => { if(y2 && j) return; rectS(sp, "gh" + i + j, x0 + i * gw, y0 + j * gh, gw, gh, "none", COL.unk, { sw:i || j ? 1.8 : 3.2, dash:i || j ? "4 5" : "7 4", z:3, o:t2 * (i || j ? .8 : 1), r:1 }); }); }
    /* x and y */
    brS(sp, "bx", x0, x0 + W, y0 + H + u * .55, 1, COL.live, 1, -u * .32); sp.push(txS("bxt", x0 + W / 2, y0 + H + u * 1.75, "~x~", { fs:u * 1.2, c:COL.live, fix:true, own:true })); brV(sp, "by", y0, y0 + H, x0 + W + u * .55, 1, COL.live, 1, -u * .32); sp.push(txS("byt", x0 + W + u * 1.35, y0 + H / 2 + u * .4, `~${vb}~`, { fs:u * 1.2, c:COL.live, fix:true, own:true }));
    if(!sc && !xq){ sp.push(hdlS("hx", [x0 + W, y0 + H], COL.live, clamp(u * .5, 6.5, 11))); G.hx = { x:x0 + W, y:y0 + H, x0, U, y0, UY:U * Yb, c:true, two:y2 }; }
    if(sc || L) return;
    const ans = sd ? rt(k, "sd") > .5 : tt > .5, A = sd ? [amT(R.v.n, R.v.d, v)(COL.start), Tm("÷"), amT(a[0], a[1], "x")(COL.start), Tm("="), ans ? amT(f[0], f[1], vb)(COL.ans) : Qm] : [amT(a[0], a[1], "x")(COL.start), Tm("×"), amT(f[0], f[1], vb)(COL.step), Tm("="), ans ? amT(r.n, r.d, v)(COL.ans) : Qm];
    if(side){ const cx = b.x + b.w - lw / 2 - u * .3; lineS(sp, "sm", cx, b.y + b.h * .36, A.slice(0, 3), u * 1.35, lw); lineS(sp, "sn", cx, b.y + b.h * .36 + u * 3.9, A.slice(3), u * 1.5, lw); } else if(so > .4) lineS(sp, "sm", b.x + b.w / 2, b.y + b.h - u * 1.75, A, u * 1.35, b.w - u);
  }

  /* ---------------- tab 3 ---------------- */
  function pFit(sp, k, b){
    const q = S.q, R = S.R, L_ = liveAt(k), sc = G.card, L = R.L, N = L_ ? L_.N : R.N, M = L_ ? L_.M : R.M, w = Math.floor(N / M), r = N % M, u = sc ? G.u : sw(b.h / (L_ ? 17.5 : 20.5), b.w / 21), tot = Math.max(L, N, Math.ceil(N / M) * M), X = xK(k).x, U = (b.w - u * 1.8) / XMAX * L / tot, W = U * X, pw = W / L, x0 = b.x + u * .8, h = Math.min(u * 2.7, b.h * .14), A = L_ ? rat(N, L) : rF(q.a), B = L_ ? rat(M, L) : rF(q.b);
    const ct = sc ? 0 : L_ ? 1 : ST[IDX.same].ask ? rt(k, "same") : pt_(k, "same", .1, .9), ft = L_ ? 1 : rt(k, "fit"), g = !r ? 0 : L_ ? 1 : IDX.left != null && k >= IDX.left ? 1 : 0, lf = L_ ? 1 : IDX.left == null ? 0 : rt(k, "left"), y0 = b.y + u * 1.9, y1 = y0 + u + u * (sc ? 2.3 : 2.75), y2 = y1 + h + u * (sc ? 2.3 : 2.75), num = k > 0 && (L_ || k >= IDX.fit);
    xBar(sp, x0, y0, W, u, U, u, { cut:L, t:ct }); cutB(sp, "len", x0, y1, pw * N, h, N, F_A, COL.start, ct); amS(sp, "la", x0 + amW(A.n, A.d, "x", u) / 2, y1 - u * 1.3, A.n, A.d, "x", { fs:u, c:COL.start });
    const nP = ct > .5 && !sc; if(nP && pw * N > u * 8) capS(sp, "lan", x0 + pw * N, y1 - u * .5, `${N} ${N === 1 ? "part" : "parts"}`, { a:"end", c:COL.start, fs:u * .85, o:seg(ct, .5, 1) });
    const n = L_ ? w : w * ft; if(n <= 0 && !g) cutB(sp, "p0", x0, y2, pw * M, h, M, F_T, COL.tealD, ct); for(let i = 0; i < Math.ceil(n - 1e-9); i++) cutB(sp, "p" + i, x0 + i * M * pw, y2, pw * M, h, M, i % 2 ? "#99f6e4" : F_T, COL.tealD, ct, { o:clamp(n - i, 0, 1) });
    if(g){ const xg = x0 + w * M * pw; cutB(sp, "pg", xg, y2, pw * M, h, M, "#fff", COL.unk, 1, { dash:"7 5" }); cutB(sp, "ph", xg, y2, pw * r, h, r, "#fbcfe8", COL.unk, 1); }
    const wl = txW("One piece:", u * .9, "ui"); capS(sp, "lbw", x0, y2 - u * .85, "One piece:", { a:"start", c:COL.tealD, fs:u * .9 }); amS(sp, "lb", x0 + wl + u * .4, y2 - u * 1.25, B.n, B.d, "x", { fs:u * .95, c:COL.tealD, a:"start" }); if(nP){ const t = `= ${M} ${M === 1 ? "part" : "parts"}`, xx = x0 + wl + u + amW(B.n, B.d, "x", u); if(xx + txW(t, u * .85, "ui") < b.x + b.w) capS(sp, "lbn", xx, y2 - u * .85, t, { a:"start", c:COL.tealD, fs:u * .85, o:seg(ct, .5, 1) }); }
    if(num){ const f = Math.min(u * 1.1, M * pw * .6); if(f > 6.5) for(let i = 0; i < Math.ceil(n - 1e-9); i++) sp.push(txS("pn" + i, x0 + (i + .5) * M * pw, y2 + h + u * 1.25, String(i + 1), { fs:f, c:COL.tealD, fix:true, own:true, o:clamp(n - i, 0, 1), cls:"ui" })); if(g && lf > .02){ const z = rat(r, M), xg = x0 + (w + .5) * M * pw; fracS(sp, "pf", clamp(xg, x0 + u, b.x + b.w - u), y2 + h + u * 1.65, r, M, { fs:u * .95, c:COL.unk, o:lf }); } }
    if(sc || L_) return; const done = rt(k, "res") || pt_(k, "res", .2, .8); lineS(sp, "sm", b.x + b.w / 2, b.y + b.h - u * 1.7, [amT(q.a[0], q.a[1], "x")(COL.start), Tm("÷"), amT(q.b[0], q.b[1], "x")(COL.tealD), Tm("="), done > .5 ? cntP(R.v, COL.ans) : Qm], u * 1.4, b.w - u);
  }

  /* ---------------- tab 4 ---------------- */
  function pWhole(sp, k, b){
    const q = S.q, L = liveAt(k), sc = G.card, a = L ? L.a : q.a, f = L ? L.f : q.f, n = f[0], d = f[1], one = rat(a[0], a[1] * n), v = rat(a[0] * d, a[1] * n), share = d === 1, imp = n > d && !share, u = sc ? G.u : sw(b.h / (L ? 16.5 : 19.5), b.w / 21), P = Math.max(n, d), tot = Math.max(1, one.v * P), X = xK(k).x, U = (b.w - u * 1.8) / XMAX / tot, W = U * X, pw = W * one.v, x0 = b.x + u * .8, h = Math.min(u * 3.6, b.h * .19), y0 = b.y + u * 1.9, y = y0 + u + u * (sc ? 3 : 3.4);
    const t1 = sc ? 0 : L ? 1 : IDX.one == null ? n === 1 ? 1 : 0 : rt(k, "one"), t2 = sc ? 0 : L ? 1 : share ? t1 : rt(k, "all"), cut = share ? t1 : 1;
    xBar(sp, x0, y0, W, u, U, u); if(!share) cutB(sp, "wb", x0, y, pw * (imp ? n : d), h, imp ? n : d, "#fff", COL.soft, 1, { dash:imp ? "" : "7 5", z:0 });
    cutB(sp, "wa", x0, y, pw * n, h, n, F_A, COL.start, cut); if(t2 > 0 && !share && !imp && d > n) cutB(sp, "wr", x0 + pw * n, y, pw * (d - n) * t2, h, 1, "#dcfce7", COL.ans, 0, { o:t2 }); if(t2 > 0 && !share && d > n && !imp){ let s = ""; for(let i = n + 1; i < d; i++) if(i < n + (d - n) * t2) s += `<line x1="${f1(x0 + i * pw)}" y1="${f1(y)}" x2="${f1(x0 + i * pw)}" y2="${f1(y + h)}"/>`; sp.push(rawS("wrc", `<g stroke="${COL.ans}" stroke-width="1.5">${s}</g>`, { z:1, o:t2 })); }
    if(imp){ sp.push(lnS("w1", [x0 + pw * d, y - u * .2], [x0 + pw * d, y + h + u * .5], COL.ink, { sw:3.4 })); }
    brS(sp, "ka", x0, x0 + pw * n, y - u * .5, -1, COL.start, 1, -u * .35); amS(sp, "kat", x0 + pw * n / 2, y - u * 1.95, a[0], a[1], "x", { fs:u * 1.05, c:COL.start });
    const xe = x0 + pw * d, yb = y + h + u * .75; if(!sc && one.v * W > 12){ const fs = Math.min(u * .95, pw / (amW(one.n, one.d, "x", 1) + .35), h / 2.5); if(fs > 6.5 && t1 > 0) for(let i = 0; i < Math.max(n, Math.round(lerp(n, d, t2))); i++) amS(sp, "w" + i + "t", x0 + (i + .5) * pw, y + h / 2, one.n, one.d, "x", { fs, c:i < n ? COL.start : COL.ans, o:i < n ? t1 : seg(t2, .5, 1), halo:false }); }
    if(!sc || !share){ brS(sp, "kb", x0, xe, yb, 1, t2 > 0 ? COL.ans : COL.unk, share && !t1 ? 0 : 1, -u * .35); const w = share ? "each share" : "one whole bar", ww = txW(w, u * .92, "ui"), cx = clamp((x0 + xe) / 2, x0 + Math.min(ww / 2, u * 5), b.x + b.w - ww / 2); if(!(share && !t1)) capS(sp, "kbw", Math.max(cx, x0 + ww / 2), yb + u * 1.25, w, { c:t2 > 0 ? COL.ans : COL.unk, fs:u * .92 }); if(!sc){ if(t2 > .3) amS(sp, "kbt", Math.max((x0 + xe) / 2, x0 + u), yb + u * 3.1, v.n, v.d, "x", { fs:u * 1.2, c:COL.ans, o:seg(t2, .3, 1) }); else if(!share) sp.push(txS("kbq", (x0 + xe) / 2, yb + u * 3.4, "?", { fs:u * 1.7, c:COL.unk, fix:true, own:true })); } }
    if(sc || L) return; const nk = share ? k > IDX.one || k === IDX.one && t1 > .5 : k > IDX.name || k === IDX.name && S.votes.name != null; if(share || k >= IDX.name) lineS(sp, "sm", b.x + b.w / 2, b.y + b.h - u * 1.75, [amT(a[0], a[1], "x")(COL.start), Tm("÷"), amT(n, d, "")(COL.step), Tm("="), nk ? amT(v.n, v.d, "x")(COL.ans) : Qm], u * 1.4, b.w - u);
  }

  /* ---------------- tab 5 ---------------- */
  function pFour(sp, k, b){
    const q = S.q, R = S.R, L = liveAt(k), sc = G.card; if(L) return pBars(sp, b, items4(), L.x, { slide:true });
    if(sc){ const u = G.u, W = (b.w - u * 1.8) / XMAX, x0 = b.x + u * .8, h = Math.min(u * 2.2, b.h * .14), z = [[q.a, F_A, COL.start], [q.b, F_B, COL.step]]; xBar(sp, x0, b.y + u * 1.9, W, u, W, u); z.forEach(([v, f, c], i) => { const y = b.y + u * 5.2 + i * (h + u * 2.3); cutB(sp, "c" + i, x0, y, W * v[0] / v[1], h, 1, f, c, 0); amS(sp, "ct" + i, x0 + W * v[0] / v[1] + u * .7, y + h / 2, v[0], v[1], "x", { fs:u, c, a:"start" }); }); return; }
    if(isS(k, "cmp")){ const lo = Math.max(1, Math.ceil(R.eq.v) - 2), hi = Math.floor(R.eq.v) + 2, t = rt(k, "cmp") || 0; return pBars(sp, b, items4().filter(z => z.o === "add" || z.o === "mul"), S.votes.cmp == null ? null : lerp(lo, hi, cmpE()), { M:niceM(valOf(R, "mul", hi)) }); }
    const g = G.u * .5, pw = (b.w - g) / 2, ph = (b.h - g) / 2, u = sc ? G.u * .9 : sw(ph / 9.2, pw / 11.5), hot = rt(k, "same2") > .5; OPS4.forEach((o, i) => { const x = b.x + (i % 2) * (pw + g), y = b.y + (i > 1 ? 1 : 0) * (ph + g), on = !sc && k >= IDX[o], t = on ? rt(k, o) : 0, cur = isS(k, o), nd = hot && i < 2; rectS(sp, "bx" + o, x, y, pw, ph, nd ? "#f0fdf4" : cur ? "#fff" : "#f8fafc", nd ? COL.ans : cur ? COL.live : COL.faint, { r:8, sw:cur || nd ? 2.6 : 1.6, z:0 });
      const an = o === "div" ? cntP(R.div, COL.ans) : amT(R[o].n, R[o].d, o === "mul" ? "xx" : "x")(COL.ans); lineS(sp, "t" + o, x + pw / 2, y + u * 1.75, [amT(q.a[0], q.a[1], "x")(COL.start), Tm(SGN[o], COL.ink), amT(q.b[0], q.b[1], "x")(COL.step), Tm("="), t > .5 ? an : Qm], u * 1.02, pw - u); if(on) mini(sp, o, { x:x + u * .9, y:y + u * 3.5, w:pw - u * 1.8, h:ph - u * 4.2 }, t, u); });
  }
  const cmpE = () => { const t = RV.id === "cmp" && RV.key === qKey ? RV.t : 1; return ease(t); };
  /* the four small pictures: lengths for + and −, an area for ×, how many fit for ÷ */
  function mini(sp, o, F, t, u){
    const q = S.q, R = S.R, a = R.a.v, bb = R.b.v, { L, N, M } = R, K = s => o + s;
    if(o === "mul"){ const s = Math.min(F.h, F.w - u * 2), x = F.x + (F.w - s) / 2, w = s * a, h = s * bb, [n1, d1] = q.a, [n2, d2] = q.b; let g = ""; if(t > 0){ for(let i = 1; i < d1; i++) g += `<line x1="${f1(x + s * i / d1)}" y1="${f1(F.y)}" x2="${f1(x + s * i / d1)}" y2="${f1(F.y + s * t)}"/>`; for(let j = 1; j < d2; j++) g += `<line x1="${f1(x)}" y1="${f1(F.y + s * j / d2)}" x2="${f1(x + s * t)}" y2="${f1(F.y + s * j / d2)}"/>`; } rectS(sp, K("s"), x, F.y, s, s, "#fff", COL.soft, { r:1, sw:1.8, dash:"5 4" }); rectS(sp, K("r"), x, F.y, w, h, F_T, COL.tealD, { r:1 }); sp.push(rawS(K("g"), `<g stroke="${COL.soft}" stroke-width="1.1">${g}</g>`, { z:2 })); sp.push(txS(K("x"), x - u * .7, F.y + s / 2 + u * .3, "~x~", { fs:u, c:COL.live, fix:true, own:true }), txS(K("y"), x + s + u * .7, F.y + s / 2 + u * .3, "~x~", { fs:u, c:COL.live, fix:true, own:true, o:0 })); return; }
    const mx = o === "add" ? Math.max(1, a + bb) : 1, sx = F.w / mx, hx = u * .55, h = Math.min(u * 1.9, F.h * .32), y1 = F.y + hx + (F.h - hx - h * (o === "div" ? 2 : 1)) * .45, x = F.x; rectS(sp, K("x"), x, F.y, sx, hx, "#ede9fe", COL.live, { sw:1.3 });
    if(o === "add"){ cutB(sp, K("a"), x, y1, a * sx, h, N, F_A, COL.start, t); cutB(sp, K("b"), x + a * sx, y1, bb * sx, h, M, F_B, COL.step, t); }
    else if(o === "sub"){ cutB(sp, K("a"), x, y1, a * sx, h, N, t > .5 ? F_T : F_A, t > .5 ? COL.tealD : COL.start, t); cutB(sp, K("b"), x + (a - bb) * sx, y1, bb * sx, h, M, "#fff7ed", COL.step, t, { dash:"5 4", o:lerp(1, .8, t) }); }
    else { const w = Math.floor(N / M), r = N % M, pw = bb * sx; cutB(sp, K("a"), x, y1 - h * .1, a * sx, h, N, F_A, COL.start, t); const yy = y1 + h * 1.15; for(let i = 0; i < w; i++) if(i === 0 || t * w > i) cutB(sp, K("p" + i), x + i * pw, yy, pw, h, M, i % 2 ? "#ffedd5" : F_B, COL.step, t); if(r && t > .8) cutB(sp, K("pr"), x + w * pw, yy, pw * r / M, h, r, "#fbcfe8", COL.unk, 1, { o:seg(t, .8, 1), dash:"4 3" }); }
  }
  /* what each one is worth for one value of x. An item = { o, b: its words on the board, f(x), c } */
  const items4 = () => { const q = S.q, R = S.R, bA = amT(q.a[0], q.a[1], "x"), bB = amT(q.b[0], q.b[1], "x"), CO = { add:[F_A, COL.start], sub:["#e0e7ff", "#4338ca"], mul:[F_T, COL.tealD], div:[F_B, COL.step] }; return OPS4.map(o => ({ o, b:[bA(COL.ink), Tm(SGN[o], COL.ink), bB(COL.ink)], f:x => valOf(R, o, x), c:CO[o] })); };
  const niceM = m => { for(const s of [1, 2, 3, 4, 5, 6, 8, 10, 12, 15, 20, 25, 30, 40, 50, 60, 80, 100, 150, 200]) if(m <= s) return s; return Math.ceil(m / 100) * 100; };
  function pBars(sp, b, I, x, o){
    o = o || {}; const u = sw(b.h / (I.length * 3.4 + (o.slide ? 5.2 : 3.6)), b.w / 21), lw = Math.max(...I.map(z => z.b.reduce((a, t) => a + (t[0] === "f" ? fracW(t[1], t[2], u) : txW(t[1], u * 1.05) + (t[1].length < 2 ? u * .5 : u * .24)), 0))) + u * .9, M = o.M || niceM(Math.max(...I.filter(z => z.o !== "mul").map(z => z.f(12)))), x0 = b.x + lw, x1 = b.x + b.w - u * 3.4, foot = o.slide ? u * 5 : u * 2.6, F = nlF(x0, x1, b.y + b.h - foot, 0, M), rh = (F.y - b.y - u * .4) / I.length, h = Math.min(u * 1.7, rh * .6), st = niceM(M / 5) >= M / 2 ? M / 4 : niceM(M / 5), big = []; for(let i = 0; i * st <= M + 1e-9; i++) big.push(r6(i * st)); nlS(sp, "ax", F, { big, small:0 });
    I.forEach((z, i) => { const cy = b.y + u * .4 + (i + .5) * rh, v = x == null ? null : z.f(x), clip = v > M, w = v == null ? 0 : Math.min(v, M * 1.04) / M * (x1 - x0); sumS(sp, "bl" + z.o, x0 - lw / 2 - u * .1, cy, z.b, u, 9); if(v == null){ sp.push(txS("bq" + z.o, x0 + u * 1.2, cy + u * .5, "?", { fs:u * 1.6, c:COL.unk, fix:true, own:true })); return; } rectS(sp, "bb" + z.o, x0, cy - h / 2, w, h, z.c[0], z.c[1]); if(clip) sp.push(rawS("bc" + z.o, `<path d="M${f1(x0 + w)} ${f1(cy - h * .5)}l${f1(h * .55)} ${f1(h * .5)}l${f1(-h * .55)} ${f1(h * .5)}z" fill="${z.c[1]}"/>`, { z:2 })); const T = v2s(v), tw = txW(T, u * 1.05, "ui"); if(clip || x0 + w + tw + u > b.x + b.w) capS(sp, "bv" + z.o, x0 + w - u * .4, cy + u * .36, T, { a:"end", c:z.c[1], fs:u * 1.05 }); else capS(sp, "bv" + z.o, x0 + w + u * (clip ? 1.3 : .5), cy + u * .36, T, { a:"start", c:z.c[1], fs:u * 1.05 }); });
    if(o.slide){ const S_ = nlF(x0, x1, b.y + b.h - u * 1.7, 0, 12); nlS(sp, "sl", S_, { big:[0, 3, 6, 9, 12], small:1 }); sp.push(txS("slx", x0 - u * 1.3, S_.y + u * .4, "~x~", { fs:u * 1.35, c:COL.live, fix:true, own:true })); sp.push(hdlS("hv", [S_.X(x), S_.y], COL.live, clamp(u * .5, 6.5, 11))); G.vF = S_; }
    else if(x != null) lineS(sp, "xv", (x0 + x1) / 2, F.y + u * 2.4, [Tm("~x~", COL.live), Tm("=", COL.live), Tm(vs(x, 1), COL.live)], u * 1.15);
  }
  function mixItems(){ const q = S.q, R = S.R, bA = amT(q.a[0], q.a[1], "x"), bB = amT(q.b[0], q.b[1], "x"), V = amT(R.v.n, R.v.d, "x"); return [{ o:"a", b:[bA(COL.start)], f:x => R.a.v * x, c:[F_A, COL.start] }, { o:"b", b:[bB(COL.step)], f:x => R.b.v * x, c:[F_B, COL.step] }, { o:"v", b:[V(COL.ans)], f:x => R.v.v * x, c:["#dcfce7", COL.ans] }]; }
  function pMix(sp, k, b){
    const q = S.q, R = S.R, L_ = liveAt(k), sc = G.card; if(L_) return pBars(sp, b, mixItems(), L_.x, { slide:true });
    const f3 = q.form === 3, { L, a, b:B, p, v } = R, u = sc ? G.u : sw(b.h / 20.5, b.w / 21), tot = Math.max(1, f3 ? R.s.v : Math.max(a.v + (q.form === 1 ? p.v : 0), B.v)), X = xK(k).x, U = (b.w - u * 1.8) / XMAX / tot, W = U * X, x0 = b.x + u * .8, h = Math.min(u * 2.4, b.h * .125), y0 = b.y + u * 1.9, y1 = y0 + u * 3.9, y2 = y1 + h + u * 3.3, [f0, f1n] = q.f, na = a.n * L / a.d, nb = B.n * L / B.d, np = p.n * L / p.d;
    xBar(sp, x0, y0, W, u, U, u, { cut:L, t:f3 ? rt(k, "sum") : rt(k, "res") });
    if(f3){
      const t1 = rt(k, "sum"), t2 = rt(k, "prod"), s = R.s; cutB(sp, "ma", x0, y1, a.v * W, h, na, F_A, COL.start, t1); cutB(sp, "mb", x0 + a.v * W, y1, B.v * W, h, nb, F_B, COL.step, t1); amS(sp, "mat", x0 + a.v * W / 2, y1 - u * 1.3, a.n, a.d, "x", { fs:u, c:COL.start }); amS(sp, "mbt", x0 + (a.v + B.v / 2) * W, y1 - u * 1.3, B.n, B.d, "x", { fs:u, c:COL.step }); if(sc) return;
      if(t1 > .5){ const o = seg(t1, .5, 1); cutB(sp, "mt", x0, y2, s.v * W, h, f1n, "#fff", COL.line, t2, { o }); if(t2 > 0) cutB(sp, "mp", x0, y2, v.v * W * ease(t2), h, f0, F_T, COL.tealD, 1); amS(sp, "mtt", x0 + s.v * W, y2 - u * 1.3, s.n, s.d, "x", { fs:u, c:COL.line, o, a:"end" }); if(t2 > .5) amS(sp, "mpt", x0 + v.v * W / 2, y2 + h + u * 1.4, v.n, v.d, "x", { fs:u, c:COL.tealD, o:seg(t2, .5, 1) }); }
    } else {
      const t1 = rt(k, "prod"), t2 = rt(k, "res"); cutB(sp, "mb", x0, y1, B.v * W, h, f1n, "#fff7ed", COL.step, t1); amS(sp, "mbt", x0 + B.v * W / 2, y1 - u * 1.3, B.n, B.d, "x", { fs:u, c:COL.step }); if(t1 > 0) cutB(sp, "mf", x0, y1, p.v * W * ease(t1), h, f0, "#fdba74", COL.step, 1); if(t1 > .5 && B.v * W + u * 6 < b.w) { capS(sp, "mfw", x0 + B.v * W + u * .5, y1 + h * .5 + u * .3, "taken:", { a:"start", c:COL.step, fs:u * .85, o:seg(t1, .5, 1) }); amS(sp, "mft", x0 + B.v * W + u * .9 + txW("taken:", u * .85, "ui"), y1 + h * .5, p.n, p.d, "x", { fs:u * .95, c:COL.step, a:"start", o:seg(t1, .5, 1) }); }
      cutB(sp, "ma", x0, y2, a.v * W, h, na, F_A, COL.start, t2); amS(sp, "mat", x0 + a.v * W / 2, y2 - u * 1.3, a.n, a.d, "x", { fs:u, c:COL.start }); if(sc) return;
      if(t1 > .3){ const o = seg(t1, .3, 1); if(q.form === 1) cutB(sp, "mp", x0 + a.v * W, y2, p.v * W, h, np, "#fdba74", COL.step, t2, { o }); else cutB(sp, "mp", x0 + (a.v - p.v) * W, y2, p.v * W, h, np, "#fff7ed", COL.step, t2, { o, dash:"5 4" }); }
      if(t2 > .5){ const o = seg(t2, .5, 1); brS(sp, "mvb", x0, x0 + v.v * W, y2 + h + u * .5, 1, COL.ans, o, -u * .3); amS(sp, "mvt", Math.max(x0 + v.v * W / 2, x0 + u), y2 + h + u * 2, v.n, v.d, "x", { fs:u, c:COL.ans, o }); }
    }
    const bA = amT(a.n, a.d, "x"), bB = amT(B.n, B.d, "x"), fF = amT(f0, f1n, ""), done = f3 ? rt(k, "prod") > .5 : rt(k, "res") > .5, end = [Tm("="), done ? amT(v.n, v.d, "x")(COL.ans) : Qm]; lineS(sp, "sm", b.x + b.w / 2, b.y + b.h - u * 1.7, (f3 ? [fF(COL.tealD), Tm("×"), Tm("(", COL.ink), bA(COL.start), Tm("+"), bB(COL.step), Tm(")", COL.ink)] : [bA(COL.start), Tm(q.form === 1 ? "+" : MINUS), fF(COL.step), Tm("×"), bB(COL.step)]).concat(end), u * 1.35, b.w - u);
  }
  function pAsn(sp, k, b){
    const T = S.R.T, L = liveAt(k), I = [{ o:"l", b:T.l.b, f:T.l.f, c:[F_T, COL.tealD] }].concat(T.r ? [{ o:"r", b:T.r.b, f:T.r.f, c:[F_A, COL.start] }] : []), M = niceM(Math.max(...T.xs.map(x => Math.max(T.l.f(x), T.r ? T.r.f(x) : 0))) * 1.05), i = [1, 2, 3].findIndex(j => isS(k, "t" + j)); let x = null; if(L) return pBars(sp, b, I, L.x, { slide:true, M });
    if(!G.card){ if(i === 0) x = T.xs[0] * ease(G.e); else if(i > 0) x = lerp(T.xs[i - 1], T.xs[i], ease(G.e)); else if(k >= IDX.judge) x = T.xs[2]; if(x != null && G.e >= 1) x = i >= 0 ? T.xs[i] : x; } pBars(sp, b, I, x === 0 ? null : x, { M });
  }

  /* ---------------- the question card ---------------- */
  function cardParts(){
    const q = S.q, R = S.R, K = q.kind, fig = (w, h, u) => cardFig(w, h, u), lin = h => `<span class="eqn">${h}</span>`, A = am(q.a, "x"), F = q.f ? nF(q.f) : "";
    if(K === "part") return { t:`A part of a part of ${X_}`, s:"Multiply", slot:lin(ex(F, "×", A)), fig:fig(420, 150, 13), note:`The strip is ${X_} long. What is ${F} of the blue part?` };
    if(K === "swap") return { t:"Look before you multiply", s:"Multiply", slot:lin(ex(F, "×", A)), note:`You can multiply straight away. Can you find a quicker way first?` };
    if(K === "lots") return { t:`${q.k} lots of a part of ${X_}`, s:"Multiply", slot:lin(ex(q.k, "×", A)), fig:fig(420, 120, 13), note:`Put ${q.k} of the blue bars end to end. How long is that?` };
    if(K === "area"){ const y = q.v === "xy"; return { t:`${X_} times ${y ? Y_ : X_}`, s:"Multiply", slot:lin(ex(A, "×", am(q.b, y ? "y" : "x"))), fig:fig(330, 160, 10.4), note:"The two lengths are the sides of a rectangle. What is its area?" }; }
    if(K === "side") return { t:"The missing side", s:"Divide", slot:lin(ex(tS(R.v, q.v), "÷", A)), fig:fig(330, 160, 10.4), note:`The area is ${tS(R.v, q.v)}, and one side is ${A}. How long is the other side?` };
    if(K === "fit") return { t:"How many fit?", s:"Divide", slot:lin(ex(A, "÷", am(q.b, "x"))), fig:fig(420, 170, 13), note:R.N < R.M ? `One piece is ${am(q.b, "x")} long. How much of a piece fits along ${A}?` : `How many pieces ${am(q.b, "x")} long can you cut from a length of ${A}?` };
    if(K === "whole"){ const [n, d] = q.f, sh = d === 1, imp = n > d; return { t:sh ? "Share it" : imp ? "Find one bar" : "Find the whole bar", s:"Divide", slot:`<div class="stm">${sh ? `${A} is shared into ${n} equal parts.` : imp ? `${mxH(n, d)} bars are ${A} long.` : `${F} of a bar is ${A} long.`}</div>`, fig:fig(420, 180, 13), note:sh ? "How long is each part?" : imp ? "How long is one bar?" : "How long is the whole bar?" }; }
    if(K === "four") return { t:"The same two, four ways", s:"+ − × ÷", slot:lin(`${A} <small class="and">and</small> ${am(q.b, "x")}`), fig:fig(420, 170, 13), note:`Add them, take one away, multiply them, divide them. Which answer will have no ${X_} in it?` };
    if(K === "mix"){ const X = q.form === 3 ? `${F} × (${A} + ${am(q.b, "x")})` : `${A} ${q.form === 1 ? "+" : MINUS} ${F} × ${am(q.b, "x")}`; return { t:"Two operations", s:"What comes first?", slot:lin(`<span class="nw">${X}</span>`), fig:fig(420, 170, 13), note:"There are two operations. Which one do you do first?" }; }
    return { t:"Always, sometimes or never?", s:"Test it, then explain", slot:`<div class="stm">${R.T.h}.</div>`, note:`${X_} is any number more than 0. Is the statement always true, sometimes true, or never true?` };
  }

  /* =====================================================================
     EXPLORE
     ===================================================================== */
  const cp = z => z.slice();
  function firstLive(){
    const q = S.q, K = q.kind; if(K === "part" || K === "swap") return { f:cp(q.f), a:cp(q.a), ch:null }; if(K === "lots") return { k:q.k, a:cp(q.a), ch:null };
    if(K === "area" || K === "side") return { a:cp(q.a), b:cp(q.b), ch:null }; if(K === "fit") return { N:S.R.N, M:S.R.M, ch:null }; if(K === "whole") return { a:cp(q.a), f:cp(q.f), ch:null };
    return { x:K === "asn" ? S.R.T.xs[2] <= 12 ? S.R.T.xs[2] : 6 : 6, ch:null };
  }
  function needLive(){ if(S.live && S.live.key === qKey) return S.live; S.live = Object.assign({ key:qKey }, firstLive()); return S.live; }
  const valL = L => L.f && L.a && S.q.kind !== "whole" ? rat(L.f[0] * L.a[0], L.f[1] * L.a[1]) : L.k ? rat(L.k * L.a[0], L.a[1]) : S.q.kind === "whole" ? rat(L.a[0] * L.f[1], L.a[1] * L.f[0]) : rat(L.a[0] * L.b[0], L.a[1] * L.b[1]);
  const is = (r, n, d) => r.n * d === n * r.d, tgt = L => pick(L);
  /* things to make. Each one is found by looking through what the buttons can do, so it can be done */
  const CH = {
    part:[() => { const [n, d] = tgt([[1, 4], [1, 6], [1, 8], [1, 10], [1, 12], [3, 8], [2, 5], [5, 12], [3, 10]]); return { h:`Make exactly ${tH(n, d, "x")}.`, chk:L => is(valL(L), n, d) }; }, () => ({ h:`Make ${tH(1, 2, "x")} without a 2 underneath.`, chk:L => is(valL(L), 1, 2) && L.f[1] !== 2 && L.a[1] !== 2 }), () => { const d = tgt([10, 12, 15, 18, 20, 24]); return { h:`Cut ${X_} into ${d} equal pieces, and take 1 of them.`, chk:L => L.f[1] * L.a[1] === d && L.f[0] * L.a[0] === 1 }; }, () => ({ h:`Take less than half of something, and end up with more than ${tH(1, 3, "x")}.`, chk:L => 2 * L.f[0] < L.f[1] && valL(L).v > 1 / 3 }), () => { const [n, d] = tgt([[2, 3], [3, 4], [2, 5]]); return { h:`Take ${FR(n, d)} of something, and end up with ${tH(1, 2 * d, "x")}.`, chk:L => L.f[0] === n && L.f[1] === d && is(valL(L), 1, 2 * d) }; }],
    lots:[() => { const n = rnd(1, 3); return { h:`Make exactly ${topH(n, "x")}, with more than 2 lots.`, chk:L => is(valL(L), n, 1) && L.k > 2 }; }, () => { const [n, d] = tgt([[3, 2], [4, 3], [5, 4], [5, 2], [7, 3]]); return { h:`Make exactly ${tH(n, d, "x")}.`, chk:L => is(valL(L), n, d) }; }, () => ({ h:`Make just a little more than ${X_}.`, chk:L => valL(L).v > 1 && valL(L).v <= 1.15 }), () => ({ h:`Use 4 lots, and make less than ${X_}.`, chk:L => L.k === 4 && valL(L).v < 1 })],
    area:[() => { const [n, d] = tgt([[1, 4], [1, 6], [1, 9], [1, 12], [3, 8], [2, 9], [5, 12]]), v = S.q.v; return { h:`Make an area of exactly ${tH(n, d, v)}.`, chk:L => is(valL(L), n, d) }; }, () => ({ h:`Make an area of ${tH(1, 2, S.q.v)} without a 2 underneath.`, chk:L => is(valL(L), 1, 2) && L.a[1] !== 2 && L.b[1] !== 2 }), () => S.q.v === "xx" ? { h:`Make a square with an area that is less than ${tH(1, 4, "xx")}.`, chk:L => is(rF(L.a), ...L.b) && valL(L).v < .25 } : { h:`Make a rectangle with ${tH(2, 3, "x")} on one side and an area of ${tH(1, 3, "xy")}.`, chk:L => is(rF(L.a), 2, 3) && is(valL(L), 1, 3) }, () => ({ h:`Make an area of more than half of ${VH[S.q.v]}, without using a whole side.`, chk:L => valL(L).v > .5 && L.a[0] < L.a[1] && L.b[0] < L.b[1] })],
    fit:[() => { const j = rnd(2, 6); return { h:`Make exactly ${j} fit.`, chk:L => L.N === j * L.M }; }, () => { const j = rnd(1, 3); return { h:`Make ${j}${FR(1, 2)} fit.`, chk:L => 2 * L.N === (2 * j + 1) * L.M }; }, () => ({ h:"Make less than one whole piece fit.", chk:L => L.N < L.M }), () => ({ h:`Make ${FR(2, 3)} of a piece fit.`, chk:L => 3 * L.N === 2 * L.M }), () => ({ h:`Use a length of more than ${X_}, and make fewer than 2 fit.`, chk:L => L.N > S.R.L && L.N < 2 * L.M && L.N !== L.M })],
    whole:[() => ({ h:`Make the whole bar exactly ${X_}, starting from less than ${X_}.`, chk:L => is(valL(L), 1, 1) && L.a[0] < L.a[1] }), () => { const [n, d] = tgt([[3, 4], [5, 6], [3, 2], [4, 5], [2, 3]]); return { h:`Make one whole bar ${tH(n, d, "x")} long.`, chk:L => is(valL(L), n, d) }; }, () => ({ h:"Make one bar shorter than what you start with.", chk:L => L.f[0] > L.f[1] }), () => ({ h:"Make the whole bar 3 times as long as the part.", chk:L => L.f[1] === 3 * L.f[0] }), () => ({ h:"Make the whole bar one and a half times as long as the part.", chk:L => 2 * L.f[1] === 3 * L.f[0] })],
    four:[() => { const x0 = rnd(2, 24) / 2, o = pick(["add", "sub", "mul"]), v = valOf(S.R, o, x0), q = S.q; return isInt(v * 2) ? { h:`Make ${ex(am(q.a, "x"), SGN[o], am(q.b, "x"))} worth ${v2s(v)}.`, chk:L => Math.abs(valOf(S.R, o, L.x) - v) < 1e-9 } : null; }, () => { const q = S.q; return { h:`Find a number for ${X_} that makes <span class="nw">+ and ×</span> give the same answer.`, chk:L => Math.abs(valOf(S.R, "add", L.x) - valOf(S.R, "mul", L.x)) < 1e-9 }; }, () => ({ h:`Find a number for ${X_} that makes × give less than ${MINUS}.`, chk:L => valOf(S.R, "mul", L.x) < valOf(S.R, "sub", L.x) - 1e-9 }), () => ({ h:`Find a number for ${X_} that makes ÷ the biggest answer.`, chk:L => ["add", "sub", "mul"].every(o => valOf(S.R, o, L.x) < S.R.div.v - 1e-9) }), () => ({ h:`Find a number for ${X_} that makes × more than twice as big as +.`, chk:L => valOf(S.R, "mul", L.x) > 2 * valOf(S.R, "add", L.x) + 1e-9 }), () => ({ h:`Make ${MINUS} and ÷ give the same answer.`, chk:L => Math.abs(valOf(S.R, "sub", L.x) - S.R.div.v) < 1e-9 })],
    mix:[() => ({ h:`Make the answer less than 1.`, chk:L => S.R.v.v * L.x < 1 }), () => { const n = rnd(1, 6); return { h:`Find the number for ${X_} that makes the answer ${n}.`, chk:L => Math.abs(S.R.v.v * L.x - n) < 1e-9 }; }, () => ({ h:`Find a number for ${X_} that makes the answer a whole number.`, chk:L => isInt(S.R.v.v * L.x) && S.R.v.v * L.x > .5 }), () => { const n = rnd(2, 6); return { h:`Make the answer just a little more than ${n}.`, chk:L => S.R.v.v * L.x > n + 1e-9 && S.R.v.v * L.x <= n + .5 }; }],
    asn:[() => ({ h:"Find a number that makes it true.", chk:L => trueAt(S.R.T, L.x), s:1 }), () => ({ h:"Find a number that makes it not true.", chk:L => !trueAt(S.R.T, L.x), s:1 }), () => { const n = rnd(1, 6), a = am(S.q.a, "x"); return { h:`Make ${a} equal to ${n}.`, chk:L => Math.abs(S.R.a.v * L.x - n) < 1e-9 }; }, () => ({ h:"Find the number where the two sides are equal.", chk:L => S.R.T.r && Math.abs(S.R.T.l.f(L.x) - S.R.T.r.f(L.x)) < 1e-9, s:1 })]
  };
  const chK = () => ({ swap:"part", side:"area" })[S.q.kind] || S.q.kind, frL = (lo, hi, top) => { const o = []; for(let d = lo; d <= hi; d++) for(let n = 1; n <= (top ? top(d) : d); n++) o.push([n, d]); return o; };
  const aTop = d => S.q.kind === "whole" ? 2 * d : d;
  function eachL(f){   // every place the buttons can go
    const K = chK(); if(K === "part" || K === "area"){ const A = frL(2, 8); for(const a of A) for(const z of A) if(f(K === "part" ? { f:z, a } : { a, b:z })) return true; return false; }
    if(K === "lots"){ for(let k = 1; k <= 6; k++) for(const a of frL(2, 8)) if(k * a[0] <= 3 * a[1] && f({ k, a })) return true; return false; }
    if(K === "fit"){ const Z = fitLim(); for(let N = 1; N <= Z.N; N++) for(let M = 1; M <= Z.M; M++) if(f({ N, M })) return true; return false; }
    if(K === "whole"){ const sh = S.q.f[1] === 1; for(const a of frL(2, 8, aTop)) for(const z of sh ? [2, 3, 4, 5, 6].map(n => [n, 1]) : frL(2, 6, d => 2 * d)) if(okW(a, z) && f({ a, f:z })) return true; return false; }
    for(let i = 1; i <= 24; i++) if(f({ x:i / 2 })) return true; return false;
  }
  const okW = (a, f) => a[0] / a[1] * Math.max(1, f[1] / f[0]) <= 4;
  const fitLim = () => ({ N:Math.min(2 * S.R.L, 48), M:Math.min(2 * S.R.L, 48) });
  function newChal(L){ const T = CH[chK()]; for(let i = 0; i < 90; i++){ const c = pick(T)(); if(!c) continue; if(c.s && (S.R.T.ok !== "s" || !S.R.T.r)) continue; if(!c.chk(L) && !(L.ch && L.ch.h === c.h) && eachL(c.chk)) return c; } return null; }

  /* a fraction with − and + beside its top and its bottom */
  const frS_ = (id, z, v, lim) => { const b = (p, d, dis) => `<button type="button" data-act="${id}${p}" data-v="${d}" aria-label="${d < 0 ? "less" : "more"} ${p === "n" ? "on top" : "underneath"}"${dis ? " disabled" : ""}>${d < 0 ? "−" : "+"}</button>`; return `<div class="fst">${b("n", -1, lim[0])}<b>${topH(z[0], v)}</b>${b("n", 1, lim[1])}<i></i>${b("d", -1, lim[2])}<b>${z[1]}</b>${b("d", 1, lim[3])}</div>`; };
  const twoF = (l, sg, r) => `<div class="fs2">${l}<span class="sg">${sg}</span>${r}</div>`, limF = (z, hi, top) => [z[0] <= 1, z[0] >= top(z[1]), z[1] <= 2, z[1] >= hi];
  const numF = (id, v, lo, hi) => `<div class="fst one"><button type="button" data-act="${id}" data-v="-1" aria-label="less"${v <= lo ? " disabled" : ""}>−</button><b>${v}</b><button type="button" data-act="${id}" data-v="1" aria-label="more"${v >= hi ? " disabled" : ""}>+</button></div>`;
  function liveCard(){
    const L = needLive(), q = S.q, R = S.R, K = q.kind, c = L.ch, done = c && c.chk(L), ch = chalB(L, c && c.h, done), own1 = d => d;
    if(K === "part" || K === "swap"){ const N = L.f[0] * L.a[0], D = L.f[1] * L.a[1], v = rat(N, D); return `${twoF(frS_("f", L.f, "", limF(L.f, 8, own1)), "×", frS_("a", L.a, "x", limF(L.a, 8, own1)))}<div class="bigN"><span class="nw">= ${tH(N, D, "x")}${gcd(N, D) > 1 ? ` = ${tS(v, "x")}` : ""}</span></div>${vsay(`${N} of the ${D} equal pieces of ${X_}.`, "ask")}${ch}`; }
    if(K === "lots"){ const N = L.k * L.a[0], v = rat(N, L.a[1]); return `${twoF(numF("kk", L.k, 1, 6), "×", frS_("a", L.a, "x", limF(L.a, 8, own1)))}<div class="bigN"><span class="nw">= ${tH(N, L.a[1], "x")}${gcd(N, L.a[1]) > 1 ? ` = ${tS(v, "x")}` : ""}</span></div>${vsay(`${N} ${N === 1 ? "piece" : "pieces"} of ${tH(1, L.a[1], "x")}.`, "ask")}${ch}`; }
    if(K === "area" || K === "side"){ const N = L.a[0] * L.b[0], D = L.a[1] * L.b[1], v = rat(N, D), vb = q.v === "xy" ? "y" : "x"; return `${twoF(frS_("a", L.a, "x", limF(L.a, 8, own1)), "×", frS_("b", L.b, vb, limF(L.b, 8, own1)))}<div class="bigN"><span class="nw">= ${tH(N, D, q.v)}${gcd(N, D) > 1 ? ` = ${tS(v, q.v)}` : ""}</span></div>${vsay(`${N} of the ${D} equal pieces of ${VH[q.v]}.`, "ask")}${ch}`; }
    if(K === "fit"){ const Z = fitLim(), h = n => tS(rat(n, R.L), "x"), v = rat(L.N, L.M); return `${stepr("fn", "Length", h(L.N), L.N <= 1, L.N >= Z.N)}${stepr("fm", "One piece", h(L.M), L.M <= 1, L.M >= Z.M)}<div class="bigN">${ex(h(L.N), "÷", h(L.M))} <span class="nw">= ${mxH(v.n, v.d)}</span></div>${vsay(`${L.N} parts ÷ ${L.M} parts. No ${X_} left.`, "ask")}${ch}`; }
    if(K === "whole"){ const sh = q.f[1] === 1, v = valL(L); return `${twoF(frS_("a", L.a, "x", limF(L.a, 8, aTop)), "÷", sh ? numF("fk", L.f[0], 2, 6) : frS_("f", L.f, "", limF(L.f, 6, d => 2 * d)))}<div class="bigN"><span class="nw">= ${tS(v, "x")}</span></div>${vsay(sh ? `${ex("", "÷", L.f[0]).replace(/^(<[^>]+>) /, "$1")} is the same as × ${FR(1, L.f[0])}.` : `÷ ${tH(L.f[0], L.f[1], "")} is the same as × ${tH(L.f[1], L.f[0], "")}.`, "ask")}${ch}`; }
    const x = L.x, st = stepr("xv", `${X_} is`, vs(x, 1), x <= .5, x >= 12), row = (h, v) => `<tr><td>${h}</td><td>${v2s(v)}</td></tr>`;
    if(K === "four") return `${st}${G.wide ? `<table class="vals">${OPS4.map(o => row(ex(am(q.a, "x"), SGN[o], am(q.b, "x")), valOf(R, o, x))).join("")}</table>` : ""}${vsay(`The last one never changes. The third one grows fastest, because it has ${X_}${S2} in it.`, "ask")}${ch}`;
    if(K === "mix"){ const F = nF(q.f), A = am(q.a, "x"), B = am(q.b, "x"); return `${st}<table class="vals">${row(A, R.a.v * x)}${row(B, R.b.v * x)}${row(q.form === 3 ? `<span class="nw">${F} × (${A} + ${B})</span>` : `<span class="nw">${A} ${q.form === 1 ? "+" : MINUS} ${F} × ${B}</span>`, mixVal(q, x))}${row(tS(R.v, "x"), R.v.v * x)}</table>${vsay("The last two always match.", "ask")}${ch}`; }
    const T = R.T, t = trueAt(T, x); return `${st}<table class="vals">${row(T.l.h, T.l.f(x))}${T.r ? row(T.r.h, T.r.f(x)) : ""}</table>${T.rel === "c" ? vsay(`It is ${mxH(R.div.n, R.div.d)} for every ${X_}.`, "ask") : `<div class="vSay ask">${T.h}: <span class="tf ${t ? "y" : "n"}">${t ? "true" : "not true"}</span></div>`}${ch}`;
  }

  /* ---------------- hands on the board: the end of x, on any step ---------------- */
  function hxNow(){ const e = G.e; G.e = 1; const k = S.step; if(!k || !atRest()) return null; sceneRaw(k); G.e = e; return { h:G.hx, F:G.vF }; }
  const nearH = (p, h) => dist(p, [h.x, h.y]) < Math.max(26, G.u * 1.5);
  function handDown(p){
    const z = hxNow(); if(!z) return false;
    if(z.F && liveOn()){ const L = needLive(), F = z.F; if(Math.abs(p[1] - F.y) < G.u * 1.7 && p[0] > F.x0 - G.u && p[0] < F.x1 + G.u){ const x = F.X(L.x); S.drag = { v:true, F, dx:Math.abs(p[0] - x) < G.u * 1.6 ? x - p[0] : 0 }; setX(L, F.V(p[0] + S.drag.dx)); return true; } return false; }
    if(z.h && nearH(p, z.h)){ S.drag = { h:z.h, dx:z.h.x - p[0], dy:z.h.y - p[1] }; return true; } return false;
  }
  const setX = (L, v) => { L.x = clamp(Math.round(v * 2) / 2, .5, 12); };
  function handMove(p){
    const D = S.drag; if(!D) return; if(D.v){ setX(needLive(), D.F.V(p[0] + D.dx)); return; }
    const h = D.h, z = xs_(), X = (p[0] + D.dx - h.x0) / h.U; if(h.c && !h.two){ const Y = (p[1] + D.dy - h.y0) / h.UY; z.x = clamp((X + Y) / 2, XMIN, XMAX); } else { z.x = clamp(X, XMIN, XMAX); if(h.two) z.y = clamp((p[1] + D.dy - h.y0) / h.UY, XMIN, XMAX); } REST.clear();
  }
  function handUp(){ REST.clear(); }
  function handOver(p){ const z = hxNow(); if(!z) return ""; if(z.F && liveOn()) return Math.abs(p[1] - z.F.y) < G.u * 1.7 && p[0] > z.F.x0 - G.u && p[0] < z.F.x1 + G.u ? "grab" : ""; return z.h && nearH(p, z.h) ? "grab" : ""; }
  function onAct(act, v){
    if(!liveOn()) return; const L = needLive(), q = S.q, K = q.kind, d = +v, wh = K === "whole", stp = (z, p, hi, top) => { const w = cp(z); if(p === "n") w[0] = clamp(w[0] + d, 1, top(w[1])); else { w[1] = clamp(w[1] + d, 2, hi); w[0] = Math.min(w[0], top(w[1])); } return w; };
    if(act === "an" || act === "ad"){ const w = stp(L.a, act[1], 8, wh ? aTop : z => z); if(!wh || okW(w, L.f)) if(K !== "lots" || L.k * w[0] <= 3 * w[1]) L.a = w; }
    else if(act === "bn" || act === "bd") L.b = stp(L.b, act[1], 8, z => z); else if(act === "fn" && K !== "fit" || act === "fd"){ const w = stp(L.f, act[1], wh ? 6 : 8, wh ? z => 2 * z : z => z); if(!wh || okW(L.a, w)) L.f = w; }
    else if(act === "fk") L.f = [clamp(L.f[0] + d, 2, 6), 1]; else if(act === "kk"){ const k = clamp(L.k + d, 1, 6); if(k * L.a[0] <= 3 * L.a[1]) L.k = k; }
    else if(act === "fn" || act === "fm"){ const Z = fitLim(), k = act === "fn" ? "N" : "M"; L[k] = clamp(L[k] + d, 1, Z[k]); } else if(act === "xv") L.x = clamp(L.x + d * .5, .5, 12); else if(act === "chal") L.ch = newChal(L);
    draw();
  }
  function dynText(){ return null; }

  /* the steps of a typed question */
  return {
      reset(){ lastSvg = ""; REST.clear(); HOLD.clear(); },
      get $(){ return $; },
      get ASN(){ return ASN; },
      get ASW(){ return ASW; },
      get CC(){ return CC; },
      get CH(){ return CH; },
      get CODE(){ return CODE; },
      get COL(){ return COL; },
      get DD(){ return DD; },
      get DEFQ(){ return DEFQ; },
      get DN(){ return DN; },
      get DOT(){ return DOT; },
      get EQ(){ return EQ; },
      get F1(){ return F1; },
      get FIRST(){ return FIRST; },
      get FN(){ return FN; },
      get FONTS(){ return FONTS; },
      get FR(){ return FR; },
      get FX(){ return FX; },
      get F_A(){ return F_A; },
      get F_B(){ return F_B; },
      get F_T(){ return F_T; },
      get G(){ return G; },
      get GG(){ return GG; },
      get GR(){ return GR; },
      get HC(){ return HC; },
      get HIDE(){ return HIDE; },
      get HOLD(){ return HOLD; },
      get IDX(){ return IDX; },
      get IN1(){ return IN1; },
      get LASTR(){ return LASTR; },
      get LINE(){ return LINE; },
      get LM(){ return LM; },
      get LMIX(){ return LMIX; },
      get LV(){ return LV; },
      get MC(){ return MC; },
      get MINUS(){ return MINUS; },
      get MN(){ return MN; },
      get NB(){ return NB; },
      get NM4(){ return NM4; },
      get NN(){ return NN; },
      get NUM(){ return NUM; },
      get N_(){ return N_; },
      get O(){ return O; },
      get OPS4(){ return OPS4; },
      get ORD(){ return ORD; },
      get OVS(){ return OVS; },
      get P4(){ return P4; },
      get PCN(){ return PCN; },
      get PIC(){ return PIC; },
      get PN(){ return PN; },
      get PT(){ return PT; },
      get PU(){ return PU; },
      get PW(){ return PW; },
      get Qm(){ return Qm; },
      get R1(){ return R1; },
      get RAD(){ return RAD; },
      get REST(){ return REST; },
      get REVEAL(){ return REVEAL; },
      get RN(){ return RN; },
      get RV(){ return RV; },
      get S(){ return S; },
      get S2(){ return S2; },
      get SENT(){ return SENT; },
      get SET0(){ return SET0; },
      get SGN(){ return SGN; },
      get SQ(){ return SQ; },
      get ST(){ return ST; },
      get STEPS(){ return STEPS; },
      get STL(){ return STL; },
      get STOP(){ return STOP; },
      get STOPX(){ return STOPX; },
      get STORE(){ return STORE; },
      get TABS(){ return TABS; },
      get TAG(){ return TAG; },
      get TENS(){ return TENS; },
      get TW(){ return TW; },
      get Tm(){ return Tm; },
      get VB(){ return VB; },
      get VF(){ return VF; },
      get VH(){ return VH; },
      get VN(){ return VN; },
      get WL(){ return WL; },
      get XMAX(){ return XMAX; },
      get XMIN(){ return XMIN; },
      get X_(){ return X_; },
      get YB(){ return YB; },
      get Y_(){ return Y_; },
      get Yes(){ return Yes; },
      get aTop(){ return aTop; },
      get absR(){ return absR; },
      get addFirst(){ return addFirst; },
      get addMixNum(){ return addMixNum; },
      get addNum(){ return addNum; },
      get addPred(){ return addPred; },
      get addRule(){ return addRule; },
      get addSimp(){ return addSimp; },
      get addStay(){ return addStay; },
      get addTemPart(){ return addTemPart; },
      get addTurn(){ return addTurn; },
      get am(){ return am; },
      get am2(){ return am2; },
      get amS(){ return amS; },
      get amT(){ return amT; },
      get amW(){ return amW; },
      get an(){ return an; },
      get ansOf(){ return ansOf; },
      get asDec(){ return asDec; },
      get askD(){ return askD; },
      get askV(){ return askV; },
      get atLev(){ return atLev; },
      get atRest(){ return atRest; },
      get atS(){ return atS; },
      get barP(){ return barP; },
      get blend(){ return blend; },
      get blocksOf(){ return blocksOf; },
      get boxAt(){ return boxAt; },
      get boxOf(){ return boxOf; },
      get brS(){ return brS; },
      get brV(){ return brV; },
      get buildSteps(){ return buildSteps; },
      get callX(){ return callX; },
      get calledBack(){ return calledBack; },
      get cand(){ return cand; },
      get cap(){ return cap; },
      get capS(){ return capS; },
      get cardFig(){ return cardFig; },
      get cardParts(){ return cardParts; },
      get cardWrap(){ return cardWrap; },
      get chK(){ return chK; },
      get chalB(){ return chalB; },
      get chip(){ return chip; },
      get chips(){ return chips; },
      get chipsOf(){ return chipsOf; },
      get clamp(){ return clamp; },
      get cmpE(){ return cmpE; },
      get cmpQ(){ return cmpQ; },
      get cmpT(){ return cmpT; },
      get cntP(){ return cntP; },
      get cp(){ return cp; },
      get curId(){ return curId; },
      get curveS(){ return curveS; },
      get cutB(){ return cutB; },
      get dSeg(){ return dSeg; },
      get dashA(){ return dashA; },
      get decE(){ return decE; },
      get decOf(){ return decOf; },
      get decS(){ return decS; },
      get decT(){ return decT; },
      get declutter(){ return declutter; },
      get derive(){ return derive; },
      get dist(){ return dist; },
      get doneS(){ return doneS; },
      get dotH(){ return dotH; },
      get dotS(){ return dotS; },
      get dots(){ return dots; },
      get draw(){ return draw; },
      get dtS(){ return dtS; },
      get dynText(){ return dynText; },
      get eachL(){ return eachL; },
      get ease(){ return ease; },
      get easeOf(){ return easeOf; },
      get endS(){ return endS; },
      get eqP(){ return eqP; },
      get eqQ(){ return eqQ; },
      get eqX(){ return eqX; },
      get esc(){ return esc; },
      get ex(){ return ex; },
      get exact(){ return exact; },
      get f1(){ return f1; },
      get fH(){ return fH; },
      get facs(){ return facs; },
      get firstLive(){ return firstLive; },
      get fitLim(){ return fitLim; },
      get fitQ(){ return fitQ; },
      get fixX(){ return fixX; },
      get fr(){ return fr; },
      get frL(){ return frL; },
      get frS_(){ return frS_; },
      get fracS(){ return fracS; },
      get fracW(){ return fracW; },
      get frame(){ return frame; },
      get gBtn(){ return gBtn; },
      get gcd(){ return gcd; },
      get gridP(){ return gridP; },
      get grows(){ return grows; },
      get handDown(){ return handDown; },
      get handMove(){ return handMove; },
      get handOver(){ return handOver; },
      get handUp(){ return handUp; },
      get hasXq(){ return hasXq; },
      get hdlS(){ return hdlS; },
      get hex3(){ return hex3; },
      get hitB(){ return hitB; },
      get holdA(){ return holdA; },
      get hxNow(){ return hxNow; },
      get idAt(){ return idAt; },
      get inp(){ return inp; },
      get is(){ return is; },
      get isAr(){ return isAr; },
      get isHex(){ return isHex; },
      get isInt(){ return isInt; },
      get isS(){ return isS; },
      get items4(){ return items4; },
      get judgeA(){ return judgeA; },
      get lastK(){ return lastK; },
      get lastL(){ return lastL; },
      get lastStep(){ return lastStep; },
      get lastSvg(){ return lastSvg; },
      get layoutBoard(){ return layoutBoard; },
      get lcm(){ return lcm; },
      get leftM(){ return leftM; },
      get lerp(){ return lerp; },
      get lerp2(){ return lerp2; },
      get limF(){ return limF; },
      get linS(){ return linS; },
      get lineS(){ return lineS; },
      get listAnd(){ return listAnd; },
      get liveAt(){ return liveAt; },
      get liveCard(){ return liveCard; },
      get liveD(){ return liveD; },
      get liveOn(){ return liveOn; },
      get lnS(){ return lnS; },
      get lw(){ return lw; },
      get makeQ(){ return makeQ; },
      get met(){ return met; },
      get mini(){ return mini; },
      get mixAdd(){ return mixAdd; },
      get mixC(){ return mixC; },
      get mixItems(){ return mixItems; },
      get mixR(){ return mixR; },
      get mixV(){ return mixV; },
      get mixVal(){ return mixVal; },
      get mixW(){ return mixW; },
      get mixX(){ return mixX; },
      get mkArea(){ return mkArea; },
      get mkFit(){ return mkFit; },
      get mkFour(){ return mkFour; },
      get mkPart(){ return mkPart; },
      get mkWhole(){ return mkWhole; },
      get money(){ return money; },
      get mxH(){ return mxH; },
      get nF(){ return nF; },
      get nearH(){ return nearH; },
      get needLive(){ return needLive; },
      get neg(){ return neg; },
      get newChal(){ return newChal; },
      get niceM(){ return niceM; },
      get nlF(){ return nlF; },
      get nlS(){ return nlS; },
      get nmH(){ return nmH; },
      get nmS(){ return nmS; },
      get nmT(){ return nmT; },
      get nmW(){ return nmW; },
      get noDot(){ return noDot; },
      get noOrph(){ return noOrph; },
      get noX(){ return noX; },
      get numF(){ return numF; },
      get numOf(){ return numOf; },
      get numV(){ return numV; },
      get ofX(){ return ofX; },
      get okQ(){ return okQ; },
      get okW(){ return okW; },
      get onAct(){ return onAct; },
      get onLine(){ return onLine; },
      get onStepDone(){ return onStepDone; },
      get onVote(){ return onVote; },
      get oneText(){ return oneText; },
      get oneX(){ return oneX; },
      get optsL(){ return optsL; },
      get outcomeOf(){ return outcomeOf; },
      get ovFor(){ return ovFor; },
      get pArea(){ return pArea; },
      get pAsn(){ return pAsn; },
      get pBars(){ return pBars; },
      get pFit(){ return pFit; },
      get pFour(){ return pFour; },
      get pLots(){ return pLots; },
      get pMix(){ return pMix; },
      get pN(){ return pN; },
      get pPart(){ return pPart; },
      get pSwap(){ return pSwap; },
      get pWhole(){ return pWhole; },
      get partN(){ return partN; },
      get partW(){ return partW; },
      get pctT(){ return pctT; },
      get pg(){ return pg; },
      get pgS(){ return pgS; },
      get pick(){ return pick; },
      get plS(){ return plS; },
      get plain(){ return plain; },
      get plotAt(){ return plotAt; },
      get predA(){ return predA; },
      get pt_(){ return pt_; },
      get qSig(){ return qSig; },
      get r6(){ return r6; },
      get rAdd(){ return rAdd; },
      get rD(){ return rD; },
      get rF(){ return rF; },
      get rM(){ return rM; },
      get rSub(){ return rSub; },
      get rat(){ return rat; },
      get ratH(){ return ratH; },
      get ratT(){ return ratT; },
      get rawS(){ return rawS; },
      get rawT(){ return rawT; },
      get readNum(){ return readNum; },
      get rectS(){ return rectS; },
      get reduceMotion(){ return reduceMotion; },
      get renderBoard(){ return renderBoard; },
      get renderOverlay(){ return renderOverlay; },
      get renderSprite(){ return renderSprite; },
      get resFor(){ return resFor; },
      get rightA(){ return rightA; },
      get rnd(){ return rnd; },
      get rodS(){ return rodS; },
      get roomK(){ return roomK; },
      get rt(){ return rt; },
      get runStep(){ return runStep; },
      get rv(){ return rv; },
      get sameTop(){ return sameTop; },
      get save(){ return save; },
      get sayIt(){ return sayIt; },
      get sceneAt(){ return sceneAt; },
      get sceneRaw(){ return sceneRaw; },
      get seg(){ return seg; },
      get setChips(){ return setChips; },
      get setTab(){ return setTab; },
      get setX(){ return setX; },
      get shufBy(){ return shufBy; },
      get shuffle(){ return shuffle; },
      get signed(){ return signed; },
      get stepr(){ return stepr; },
      get stepsArea(){ return stepsArea; },
      get stepsAsn(){ return stepsAsn; },
      get stepsFit(){ return stepsFit; },
      get stepsFor(){ return stepsFor; },
      get stepsFour(){ return stepsFour; },
      get stepsLots(){ return stepsLots; },
      get stepsMix(){ return stepsMix; },
      get stepsPart(){ return stepsPart; },
      get stepsSide(){ return stepsSide; },
      get stepsSwap(){ return stepsSwap; },
      get stepsWhole(){ return stepsWhole; },
      get stmOf(){ return stmOf; },
      get stopLive(){ return stopLive; },
      get stretchTip(){ return stretchTip; },
      get sumS(){ return sumS; },
      get sw(){ return sw; },
      get sweep(){ return sweep; },
      get tH(){ return tH; },
      get tS(){ return tS; },
      get tV(){ return tV; },
      get tabX(){ return tabX; },
      get tgt(){ return tgt; },
      get tile(){ return tile; },
      get tiles(){ return tiles; },
      get tipOf(){ return tipOf; },
      get tog(){ return tog; },
      get told(){ return told; },
      get topB(){ return topB; },
      get topH(){ return topH; },
      get topHs(){ return topHs; },
      get topRes(){ return topRes; },
      get topSig(){ return topSig; },
      get trueAt(){ return trueAt; },
      get tryF(){ return tryF; },
      get tsK(){ return tsK; },
      get tsp(){ return tsp; },
      get twoF(){ return twoF; },
      get txS(){ return txS; },
      get txW(){ return txW; },
      get uni(){ return uni; },
      get unit2(){ return unit2; },
      get v2s(){ return v2s; },
      get valL(){ return valL; },
      get valOf(){ return valOf; },
      get verdict(){ return verdict; },
      get vs(){ return vs; },
      get vsay(){ return vsay; },
      get wN(){ return wN; },
      get wake(){ return wake; },
      get wholeS(){ return wholeS; },
      get wrongs(){ return wrongs; },
      get xBar(){ return xBar; },
      get xK(){ return xK; },
      get xs_(){ return xs_; }
  };
})(HOOK);
/* @WS@ */
const r10 = x => Math.round(x * 1e9) / 1e9;
const rd = (x, dp) => { const f = Math.pow(10, dp); return Math.round(x * f + (x >= 0 ? 1e-9 : -1e-9)) / f; };
const MINUS = "−";
const AL = ENG.al;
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
  } catch(e){ if(window.__WXQ_DEBUG__) console.error(e); out = ""; }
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
const UNIT_RE = /\s*(?:km\/h|m\/s|m each (?:second|minute)|km an hour|metres? (?:per|each) (?:second|minute)|°\s*[CF]?|degrees?|%|cm|mm|km|kL|mL|kJ|MB|kg|m|L|g|s|h|c|V|volts?|metres?|centimetres?|kilometres?|litres?|grams?|units?|squares?|blocks?|seconds?|minutes?|mins?|hours?|hrs?|days?|weeks?|nights?|pages?|times|cents?|dollars?)\.?$/i;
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
   WHAT THE PAPERS SHARE: equations as they are written and as they are
   read, fields and choices, and the words.
   ===================================================================== */
const FX = ENG.eq, { E_, Q_E, valE, letE, linE, solE, exH, exH0, eqH, eqH0, txE } = FX;
const COLR = { p:"#6d28d9", pF:"#ede9fe", ok:"#15803d", okF:"#dcfce7", bad:"#dc2626", badF:"#fee2e2", q:"#db2777", qF:"#fdf2f8", ink:"#0f172a", line:"#334155", soft:"#94a3b8", mut:"#475569" };
const upX = c => c.toUpperCase();
const f1n = v => v.toFixed(1), LVE = { sweet:"sweet", mild:"mild", medium:"med", spicy:"spicy" }, lowL = l => l === "sweet" || l === "mild", upTo = n => [...Array(n).keys()], half = p => Math.random() < (p == null ? .5 : p);
/* keep trying until it fits; null when nothing does */
const until = (f, ok, n) => { for(let i = 0; i < (n || 3000); i++){ const z = f(); if(z && (!ok || ok(z))) return z; } return null; };
const near = (a, b) => Math.abs(a - b) < 1e-6 * Math.max(1, Math.abs(b)), absI = Math.abs;

/* ---------- writing it ---------- */
const nbH = t => `<span class="nb">${t}</span>`, VN = v => `<span class="nw eqn">${vN0(v)}</span>`, vN0 = v => { if(isInt(r6(v * 1000))) return vs(v, 3); const q = rat1(v); return `${v < 0 ? MINUS : ""}<span class="fr"><span class="fn">${absI(q.n)}</span><span class="fd">${q.d}</span></span>`; };
const rat1 = v => { for(let d = 1; d <= 60; d++){ const n = Math.round(v * d); if(near(v * d, n)) return { n, d }; } return { n:v, d:1 }; };
/* "3x + 2" and "3x + 2 = 14" for the page · with a number in place of the letter */
const EX = e => exH(e), EQ = s => { const p = String(s).split("="); return p.length > 1 ? eqH(p[0].trim(), p[1].trim()) : exH(s); }, PUT = (e, x) => exH(e, { x }), LX = c => `<span class="nw eqn"><i class="lv xL">${c || "x"}</i></span>`, XV = (v, c) => `<span class="nw eqn"><i class="lv xL">${c || "x"}</i> = ${vN0(v)}</span>`, QEQ = s => s.split("=").map(z => z.trim());
const GAPI = `<span class="gapB"></span>`, plainM = h => plainT(String(h).replace(/<span class="gapB"><\/span>/g, "☐").replace(/<span class="fd">/g, "/").replace(/<!--e-->/g, "")).replace(/\s/g, "");
/* a side with its number put in, worked out: 3 × 4 + 2 = 14 */
const WK = (e, x) => { const s = exH0(e, { x }), v = r6(valE(e, x)); return `<span class="nw eqn">${plainM(s) === plainM(vN0(v)) ? "" : `${s} = `}${vN0(v)}</span>`; };
const axb = (a, b, c) => { const A = a === 1 ? c : a === -1 ? `-${c}` : `${a}${c}`; return a === 0 ? String(b) : b === 0 ? A : `${A} ${b < 0 ? "-" : "+"} ${absI(b)}`; };
const MV = m => `<span class="pl">${m}</span>`;

/* ---------- fields and choices ---------- */
const rowPick = (lab, list, keep) => { const seen = new Set(), L = []; list.filter(Boolean).forEach(z => { const k = plainM(z[0]); if(!seen.has(k)){ seen.add(k); L.push(["abcdef"[L.length], z[0], z[1]]); } }); return { lab, opts:(keep ? keep.map(i => L[i]).filter(Boolean) : shuffle(L)).map(z => [z[0], z[1]]), ans:"a", whys:Object.fromEntries(L.map(z => [z[0], z[2] || null])) }; };
const rowYN = (lab, ok, why, Y, N) => ({ lab, opts:[["y", Y || "Yes"], ["n", N || "No"]], ans:ok ? "y" : "n", whys:{ y:why, n:why } });
const rowF = (lab, field, r) => Object.assign({ lab, field:Object.assign(field, { al:plainT(lab) }) }, r || {});
const optsD = (L, n) => { const seen = new Set(), out = []; L.filter(Boolean).forEach(z => { const k = typeof z[0] === "string" ? plainM(z[0]) : z[0].svg; if(seen.has(k) || out.length >= (n || 4)) return; seen.add(k); out.push(z); }); return { opts:out.map(z => z[0]), whys:out.map(z => z[1] || null) }; };
/* a choice: L = [[the right one], [wrong, why]…], n of them */
const CH = (o, L, n) => MC(Object.assign({}, o, optsD(L, n || 3)));
/* somebody says something that isn’t right. M[k](level) = { q, L:[[right reason], [wrong, why]…], w, pic, o } */
const misQ = (cat, M, L) => level => { const k = pick(L[level]), z = M[k](level); if(!z) return null; const t0 = plainT(`${z.pre || ""} ${z.ask || ""} ${z.q}`), who = pick(PEOPLE.filter(n => !t0.includes(n))), P0 = z.pre ? z.pre + " " : ""; return MC(Object.assign({ cat, key:"m" + k, q:z.lines ? `${P0}${who} writes this.${z.lines} ${z.q || "What went wrong?"}` : `${P0}${CLAIM(who, z.q)}${z.ask || "That isn’t right. What went wrong?"}`, pic:z.pic || "", why:() => z.w }, z.o || {}, optsD(z.L))); };
/* is it always true, sometimes true or never true? B = [[words, "a" | "s" | "n", why]…] */
const AS_N = [["a", "Always"], ["s", "Sometimes"], ["n", "Never"]];
const asnQ = (o, B, n) => { const G3 = ["a", "s", "n"].map(k => shuffle(B.filter(z => z[1] === k))), L = shuffle([G3[0][0], G3[1][0], G3[2][0]].concat(n > 3 ? [pick(G3.flatMap(g => g.slice(1)))] : [])); return SORTQ(Object.assign({ keep:true, sig:L.map(z => z[0]).join(), why:() => L.map((z, i) => `<span class="kL"><b>${i + 1}.</b>&nbsp;${z[2]}</span>`).join(""), nudge:"Try some numbers of your own." }, o), L.map((z, i) => [`<b class="nR">${i + 1}.</b> ${z[0]}`, z[1]]), o.labs || AS_N); };
/* a number, and what the usual slips are: [[value, message], …] */
const Fr_ = (ans, L, o) => F(ans, Object.assign({ al:"Your answer", neg:true, slips:slipL(ans, (L || []).filter(z => z && z[0] != null && isFinite(z[0]))) }, o || {}));
/* numbers that a student finds: they are tested together. chk(numbers) → true, a message, or { nudge } */
const MAKEQ = (o, fields, tpl, chk, sol) => { const it = NUMQ(o, fields, tpl); it.steps[0].chk = chk; it.steps[0].solV = sol || null; it.calc = false; return it; };
function markMake(it, s){
  const one = s.vals.map(raw => { if(empty(raw)) return { invalid:s.vals.length > 1 ? PARSE_MSG.vals : PARSE_MSG.empty }; const r = readNum(raw); if(r.err) return { invalid:s.vals.length > 1 ? "Type a number in every box." : PARSE_MSG.num }; return Object.assign({ raw }, r); }), bad = one.find(r => r.invalid); if(bad) return bad;
  const c = s.chk(one.map(r => r.x), one); return c === true ? { ok:true, marks:one.map(() => true) } : c && c.nudge ? { nudge:c.nudge } : { ok:false, marks:one.map((r, i) => !!(c && c.marks && c.marks[i])), fix:`${c ? (c.say || c) + " " : ""}${s.why()}` };
}

/* ---------- the model: one of the tools’ own questions ---------- */
const VIEW = { wx:"Where Did the x Go?" };
const TABI = { gap:1, same:1, pack:1, mine:1, word:1, rev:1, sort:2, turn:2, twins:2, tip:3, said:3, both:3, half:3, one:3, many:3, grow:4, oops:4, plan:4 };
const itQ = (q, o) => Object.assign({ eng:"it", view:VIEW.it, mq:Object.assign({ l:"sweet" }, q, { tab:TABI[q.kind] }) }, o || {});
/* one of the tool’s own questions at this level that suits this question */
const levR = (E0, tab, level, ok) => tryQ(() => E0.atLev(tab, LVE[level] || level, 1), q => { if(!ok) return true; return ok(q, E0.derive(q)); }, 900);

/* =====================================================================
   READING WHAT IS TYPED in the maths box: "3x+2", "(x+3)/2=5", "(1/2)x".
     readX(text)  → { e as typed, a, b (it is ax + b), L its letters } or { err }
     readQ(text)  → { l, r (as typed), A, B (each side, from readX), v what makes it true: a number, "all" or "none" } or { err }
     tidyS(e)     is there anything left to work out on that side?
   ===================================================================== */
const HOLE = "One of the boxes inside it is still empty.";
function readX(t){
  if(empty(t)) return { err:"empty" }; if(/☐/.test(t)) return { err:HOLE }; const e = String(t).replace(/π|√|\^|±/g, "§"); if(/§/.test(e)) return { err:"That sign isn’t needed here." };
  const T = E_(e); if(T.err) return { err:T.err }; const L = [...letE(T)], p = linE(T); if(!p) return { err:"Check it: nothing can be divided by 0 or by a letter here." }; return { e, a:r10(p[0]), b:r10(p[1]), L };
}
function readQ(t){
  if(empty(t)) return { err:"empty" }; if(/☐/.test(t)) return { err:HOLE }; const p = String(t).split("="); if(p.length < 2) return { err:"An equation needs an = sign." }; if(p.length > 2) return { err:"Use one = sign." }; if(!p[0].trim() || !p[1].trim()) return { err:"Something is missing on one side of the = sign." };
  const A = readX(p[0]), B = readX(p[1]); if(A.err) return A; if(B.err) return B; const a = A.a - B.a, b = B.b - A.b, v = near(a, 0) && absI(a) < 1e-9 ? absI(b) < 1e-9 ? "all" : "none" : r10(b / a); return { l:A.e, r:B.e, A, B, v, L:[...new Set([...A.L, ...B.L])] };
}
const sameSd = (p, q) => absI(p.a - q.a) < 1e-7 && absI(p.b - q.b) < 1e-7, sameEq = (P, Q) => sameSd(P.A, Q.A) && sameSd(P.B, Q.B) || sameSd(P.A, Q.B) && sameSd(P.B, Q.A);
/* the numbers written in it, in order of size */
const numsIn = t => (String(t).match(/\d+(?:\.\d+)?|\.\d+/g) || []).map(Number).sort((a, b) => a - b), hasNums = (t, L) => { const N = numsIn(t); return L.every(v => { const i = N.findIndex(n => near(n, v)); if(i < 0) return false; N.splice(i, 1); return true; }); };
function tidyS(e){
  const T = E_(e), lit = z => { z = z.t === "m" ? z.e : z; z = z.t === "b" ? z.e : z; z = z.t === "m" ? z.e : z; if(z.t === "n") return true; return z.t === "/" && unb(z.a).t === "n" && unb(z.b).t === "n" && !isInt(unb(z.a).v / unb(z.b).v); }, unb = z => z.t === "b" ? z.e : z;
  const xt = z => { z = unb(z); if(z.t === "m") z = unb(z.e); if(z.t === "x") return true; if(z.t === "*") return lit(z.a) && unb(z.b).t === "x" && !(unb(z.a).t === "n" && unb(z.a).v === 1) || lit(z.b) && unb(z.a).t === "x"; return z.t === "/" && unb(z.b).t === "n" && unb(z.b).v !== 1 && (unb(z.a).t === "x" || xt(z.a) && !redX(z)); }, redX = z => { const n = unb(z.a), k = n.t === "*" && unb(n.a).t === "n" ? unb(n.a).v : 1; return isInt(k / unb(z.b).v); };
  const sum = z => { z = unb(z); if(z.t !== "+") return lit(z) || xt(z); if(z.L.length > 2) return false; const n = z.L.filter(q => lit(q.e)).length, x = z.L.filter(q => xt(q.e)).length; return n <= 1 && x <= 1 && n + x === z.L.length; };
  if(sum(T)) return true; const z = T; if(z.t === "*") return lit(z.a) && sum(z.b) && unb(z.b).t === "+"; return z.t === "/" && unb(z.b).t === "n" && sum(z.a) && unb(z.a).t === "+";
}

/* ---------- pictures ---------- */
const chW = (t, fs) => [...plainT(String(t))].reduce((a, c) => a + (/[0-9]/.test(c) ? .56 : /[.,:]/.test(c) ? .28 : c === " " || c === "\u202f" || c === "\u00a0" ? .28 : /[−+=<>×÷?$]/.test(c) ? .6 : /[iljt()f]/.test(c) ? .34 : /[mwMW°]/.test(c) ? .86 : .56), 0) * fs;
/* lines of working, the = signs under each other. L = [[left, right, move], …]; bad: the line that is wrong. cls "mini" on a card */
const LNS = (L, o) => { o = o || {}; return `<div class="lnS${o.cls ? " " + o.cls : ""}">${L.map((z, i) => { const c = o.on === i ? " on" : o.bad === i ? " bd" : "", n = o.num ? `<span class="lnN">${i + 1}</span>` : ""; return `${o.num ? n : ""}<span class="lL${c}">${exH0(z[0])}</span><span class="lE${c}">=</span><span class="lR${c}">${exH0(z[1])}</span>${z[2] ? `${o.num ? "<i></i>" : ""}<span class="lL pw">${MV(z[2])}</span><i></i><span class="lR pw">${MV(z[2])}</span>` : ""}`; }).join("")}</div>`; };
/* =====================================================================
   AN ANSWER THAT IS MADE
     bd many   choose every card that fits
     bd ord    put cards in order
     bd scale  make the moves on a pair of scales (p3_scales.js)
     bd bar    build a bar model from its boxes (p4_bars.js)
     mb        an equation or an expression typed in the maths box
     wk        lines of working, each in the maths box, the = signs under
               each other
   What is made is tested, never compared with ours. sol is one that works,
   shown when it is wrong or skipped.
   ===================================================================== */
const BDQ = (o, z) => { const it = itemOf(o, stepOf(o.cat, "bd", Object.assign({ why:o.why, say:"" }, z))), s = it.steps[0]; if(s.mode === "ord") s.seq = []; if(s.mode === "many") s.on = []; it.calc = false; it.sig = o.sig || (s.L ? s.L.map(x => plainM(x.h)).join() : s.mode); return it; };
const doneW = s => isDone(s) && !s.last;
function ordHTML(s){
  const done = isDone(s), seq = doneW(s) ? s.L.map((z, i) => i).sort((a, b) => s.L[a].v - s.L[b].v) : s.seq, E = s.ends || ["first", "last"], C = (i, k) => `<button type="button" class="oC${k != null ? " in" : ""}${done ? " right" : s.mk && k != null && s.mk[k] === false ? " wrong" : ""}" data-o="${i}"${done ? " disabled" : ""} aria-label="${esc(plainM(s.L[i].h))}${k != null ? `, number ${k + 1}. Click to take it back` : ""}">${s.L[i].h}</button>`;
  return `${done ? "" : `<div class="oT">${s.L.map((z, i) => seq.includes(i) ? `<span class="oC gone">${z.h}</span>` : C(i)).join("")}</div>`}<div class="oR dn">${s.L.map((z, k) => (k < seq.length ? C(seq[k], k) : `<span class="oE">${k === 0 ? E[0] : k === s.L.length - 1 ? E[1] : ""}</span>`)).join("")}</div>`;
}
const manyHTML = s => { const done = isDone(s); return `<div class="mnR" role="group" aria-label="Cards to choose from">${s.L.map((z, i) => { const on = doneW(s) ? !!z.ok : s.on.includes(i), c = done ? z.ok ? " right" : "" : on ? s.mk && s.mk[i] === false ? " on wrong" : " on" : ""; return `<button type="button" class="mnB${c}" data-mn="${i}" aria-pressed="${on}"${done ? " disabled" : ""}>${z.h}</button>`; }).join("")}</div>`; };
const bdHTML = (it, s) => { const d = isDone(s) ? " done" : ""; if(s.mode === "scale") return scHTML(it, s); if(s.mode === "bar") return brHTML(it, s); return s.mode === "ord" ? `<div class="plotQ ordQ${d}" id="ordQ">${ordHTML(s)}</div>` : `<div class="plotQ mnQ${d}" id="mnQ">${manyHTML(s)}</div>`; };
function bindBd(it, s){
  if(s.mode === "scale") return bindSc(it, s); if(s.mode === "bar") return bindBr(it, s);
  if(s.mode === "ord"){ const box = $("ordQ"); box.addEventListener("click", e => { const b = e.target.closest("button[data-o]"); if(!b) return; const i = +b.dataset.o, k = s.seq.indexOf(i); s.mk = null; if(k >= 0) s.seq.splice(k, 1); else s.seq.push(i); box.innerHTML = ordHTML(s); const f = box.querySelector(k >= 0 ? `.oT button[data-o="${i}"]` : ".oT button"); if(f && e.detail === 0) f.focus({ preventScroll:true }); }); return; }
  const box = $("mnQ"); box.addEventListener("click", e => { const b = e.target.closest("button[data-mn]"); if(!b) return; const i = +b.dataset.mn, k = s.on.indexOf(i); s.mk = null; if(k >= 0) s.on.splice(k, 1); else s.on.push(i); box.innerHTML = manyHTML(s); if(e.detail === 0){ const f = box.querySelector(`[data-mn="${i}"]`); if(f) f.focus({ preventScroll:true }); } });
}
function markBd(it, s){
  const bad = m => ({ ok:false, marks:[false], fix:`${m ? m + " " : ""}${s.why()}` }); if(s.mode === "scale") return markSc(it, s); if(s.mode === "bar") return markBr(it, s);
  if(s.mode === "many"){ if(!s.on.length) return { invalid:"Choose every card that fits first." }; const ex = s.on.filter(i => !s.L[i].ok), ms = s.L.map((z, i) => i).filter(i => s.L[i].ok && !s.on.includes(i)); if(!ex.length && !ms.length) return { ok:true, marks:[true] };
    s.mk = {}; ex.forEach(i => { s.mk[i] = false; }); return bad(ex.length ? s.L[ex[0]].why : `Everything you chose fits, but ${ms.length === 1 ? "one more does" : `${wordN(ms.length)} more do`} as well.`); }
  if(s.seq.length < s.L.length) return { invalid:`Click every line, the ${(s.ends || ["first"])[0]} one first.` }; const sq = s.seq.map(i => s.L[i]), k = sq.findIndex((z, i) => i && sq[i - 1].v > z.v + 1e-9); if(k < 0) return { ok:true, marks:[true] };
  s.mk = sq.map((z, i) => !(i === k || i === k - 1)); return bad(s.whyO ? s.whyO(sq[k - 1], sq[k]) : "");
}

/* ---------- the maths box: one or more answers. s.F = [{ al, letters, noEq, root, pow, or, also, keys, rd (how it is read), hint }], tpl "@0@" where they go, chk([what was read]) → true, a message, { nudge } or { invalid }, sol: a right answer, as text ---------- */
const MBQ = (o, F0, tpl, chk, z) => { const it = itemOf(o, stepOf(o.cat, "mb", Object.assign({ F:F0, tpl:tpl || "@0@", rows:F0.map(() => null), txt:F0.map(() => ""), chk, why:o.why }, z || {}))); it.calc = !!(z && z.calc); it.sig = o.sig || ""; return it; };
const keysOf = f => f.keys || [f.letters || "x", "(", ")", "/", "+", "−"].flatMap(c => c.length > 1 ? [...c] : [c]).concat(f.noEq ? [] : ["="]).concat(f.more || []);
const BADK = f => c => { const L = [...(f.letters || "x")]; setPrompt(f.or ? `Use ${LX(L[0])}, numbers and √ here. Between two answers, type <b>or</b>.` : f.letters === "" ? "A number goes in this box." : /[a-z]/i.test(c) ? `Use ${L.length > 1 ? `${L.slice(0, -1).map(LX).join(", ")} and ${LX(L[L.length - 1])}` : `${LX(L[0])} for the letter`} here.` : c === "=" ? "No = sign goes in this one." : "That sign isn’t needed here.", "warn"); };
function mbHTML(it, s){
  const lock = isDone(s), box = i => { const f = s.F[i]; return MMT_MATHBOX.html({ al:f.al, lock, cls:`big${f.sm ? " sm" : ""}${s.marks && s.marks[i] != null ? s.marks[i] ? " right" : " wrong" : ""}` }, i); };
  return s.tpl.split("|").map(L => `<div class="eqLine mbLine">${NB(L).replace(/@(\d)@/g, (m, d) => box(+d))}</div>`).join("") + (lock ? "" : MMT_MATHBOX.keys(keysOf(s.F[0])) + `<div class="typeHint">${s.F[0].hint || `Type it, or use the keys. ${NW("/")} makes a fraction.`}</div>`);
}
function bindMb(it, s){
  const card = $("qCard"), done = isDone(s); MMT_MATHBOX.wire(card);
  if(s.t === "wk") return bindWk(it, s);
  if(s.t !== "mb") return;
  card.querySelectorAll("input[data-mb]").forEach(inp => { const i = +inp.dataset.mb, f = s.F[i], sol = doneW(s) && s.sol; MMT_MATHBOX(inp, { row:sol ? null : s.rows[i], letters:f.letters || "x", low:!!f.low, noEq:!!f.noEq, root:!!f.root, pow:!!f.pow, or:!!f.or, also:f.also || "", change:(R, t) => { s.rows[i] = R; s.txt[i] = t; }, bad:BADK(f), enter:() => { if(isDone(s)) return next(); const j = s.txt.findIndex((t, k) => k > i && empty(t)); if(j > 0){ card.querySelector(`input[data-mb="${j}"]`).focus(); return; } check(); } });
    if(sol){ const a = MMT_MATHBOX.of(inp); a.E.R = MMT_MATHBOX.row([].concat(s.sol)[i], { letters:f.letters || "x", low:!!f.low, root:!!f.root, pow:!!f.pow, or:!!f.or, also:f.also || "" }); a.draw(); } });
}
function markMb(it, s){
  if(s.txt.some(empty)) return { invalid:s.F.length > 1 ? PARSE_MSG.vals : s.F[0].ask ? s.F[0].ask : s.F[0].noEq ? "Type your expression first." : "Type your equation first." };
  const V = s.txt.map((t, i) => s.F[i].rd ? s.F[i].rd(t) : s.F[i].noEq ? readX(t) : readQ(t)), e = V.find(v => v.err); if(e) return { invalid:e.err };
  const c = s.chk(V, s.txt); if(c === true) return { ok:true, marks:s.F.map(() => true) }; if(c && c.invalid) return c; if(c && c.nudge) return c; return { ok:false, marks:c && c.marks || s.F.map(() => false), fix:`${c && c.marks ? c.say + " " : c ? c + " " : ""}${s.why()}` };
}

/* ---------- lines of working. s.eq the equation, s.v what x is, s.min how many lines at least, s.best = [[left, right, move], …] one way to do it, s.slip(before, typed) a reason for a line that isn’t true. s.lt the letter (x), s.own1([what was read, as typed]) when the first line is theirs to write as well: true, a message or { nudge }, s.top what stands over the lines then ---------- */
const WKQ = (o, z) => { const it = itemOf(o, stepOf(o.cat, "wk", Object.assign({ why:o.why, L:[[null, null, "", ""]], mkL:null }, z))); it.calc = false; it.sig = o.sig || z.eq; return it; };
const wkRead = s => s.L.map(z => empty(z[2]) && empty(z[3]) ? null : empty(z[2]) || empty(z[3]) ? { err:"One side of it is empty." } : readQ(`${z[2]}=${z[3]}`));
const X_IS = q => { const one = (p, r) => p.L.length === 1 && near(p.a, 1) && near(p.b, 0) && !r.L.length, a = one(q.A, q.B) ? [q.l, q.r, q.B.b] : one(q.B, q.A) ? [q.r, q.l, q.A.b] : null; return a && /^\(*[a-z]\)*$/.test(a[0].replace(/\s/g, "")) ? { v:a[2], t:a[1] } : null; };
function wkHTML(it, s){
  const lock = isDone(s), [l, r] = QEQ(s.eq), sol = doneW(s); let h = `<div class="wkQ${lock ? " done" : ""}" id="wkQ">`; if(!s.own1 || sol) h += `<span class="wL${s.own1 ? " ok" : ""}">${exH0(l)}</span><span class="wE">=</span><span class="wR">${exH0(r)}</span><i></i>`;
  if(sol) h += s.best.map((z, i) => `<span class="wL pw">${MV(z[2])}</span><i></i><span class="wR pw">${MV(z[2])}</span><i></i><span class="wL ok">${exH0(z[0])}</span><span class="wE ok">=</span><span class="wR ok">${exH0(z[1])}</span><i></i>`).join("");
  else h += s.L.map((z, i) => { const m = s.mkL ? s.mkL[i] === true ? " right" : s.mkL[i] === false ? " wrong" : "" : lock ? " right" : ""; if(lock && empty(z[2]) && empty(z[3])) return ""; return `<span class="wL">${MMT_MATHBOX.html({ al:`Line ${i + 1}, left side`, lock, cls:"wkB" + m }, i * 2)}</span><span class="wE">=</span><span class="wR">${MMT_MATHBOX.html({ al:`Line ${i + 1}, right side`, lock, cls:"wkB" + m }, i * 2 + 1)}</span><span class="wX">${m === " wrong" ? "✗" : m === " right" ? "✓" : ""}</span>`; }).join("");
  h += `</div>`; return h + (lock ? "" : `<div class="wkF"><button type="button" class="plotX" id="wkAdd"${s.L.length >= 7 ? " disabled" : ""}>+ Another line</button></div>${MMT_MATHBOX.keys([s.lt || "x", "(", ")", "/", "+", "−", "="])}<div class="typeHint">${s.own1 ? "The equation first, then a line for each move. " : ""}Enter goes to the next side, then to a new line. ${NW("/")} makes a fraction.</div>`);
}
function bindWk(it, s){
  const card = $("qCard"), at = (i, sd) => card.querySelector(`input[data-mb="${i * 2 + sd}"]`), again = (i, sd) => { paint(); const e = at(i, sd); if(e) e.focus({ preventScroll:true }); };
  const more = () => { if(s.L.length < 7){ s.L.push([null, null, "", ""]); again(s.L.length - 1, 0); } }, gone = i => { if(s.L.length > 1 && empty(s.L[i][2]) && empty(s.L[i][3])){ s.L.splice(i, 1); s.mkL = null; again(Math.max(0, i - 1), 1); } };
  card.querySelectorAll("input[data-mb]").forEach(inp => {
    const n = +inp.dataset.mb, i = n >> 1, sd = n & 1; if(!s.L[i]) return;
    MMT_MATHBOX(inp, { row:s.L[i][sd], letters:s.lt || "x", bad:BADK({ letters:s.lt || "x" }), change:(R, t) => { s.L[i][sd] = R; s.L[i][2 + sd] = t; if(s.mkL && s.mkL[i] != null){ s.mkL[i] = null; const w = inp.closest(".wL, .wR"), row = [at(i, 0), at(i, 1)]; row.forEach(e => e && e.closest(".mbx").classList.remove("right", "wrong")); const x = card.querySelectorAll(".wX")[i]; if(x) x.textContent = ""; void w; } },
      eq:() => { if(!sd) at(i, 1).focus({ preventScroll:true }); }, gone:() => { if(sd) at(i, 0).focus({ preventScroll:true }); else gone(i); },
      leave:k => { const go = (j, q) => { const e = at(j, q); if(e) e.focus({ preventScroll:true }); }; if(k === "ArrowRight" && !sd) go(i, 1); else if(k === "ArrowLeft" && sd) go(i, 0); else if(k === "ArrowDown") go(i + 1, sd); else if(k === "ArrowUp" && i) go(i - 1, sd); },
      enter:() => { if(isDone(s)) return next(); if(empty(s.L[i][3]) && !sd){ at(i, 1).focus({ preventScroll:true }); return; } if(empty(s.L[i][2])){ at(i, 0).focus({ preventScroll:true }); return; } const q = wkRead(s)[i]; if(q && !q.err && X_IS(q) || empty(s.L[i][3])) return check(); if(i + 1 < s.L.length){ at(i + 1, 0).focus({ preventScroll:true }); return; } more(); } });
  });
  const b = $("wkAdd"); if(b){ b.addEventListener("mousedown", e => e.preventDefault()); b.addEventListener("click", more); }
}
/* every line has to be true for the number that works, and the last one has to say what x is */
function markWk(it, s){
  const V = wkRead(s), n = V.map((q, i) => q ? i : -1).filter(i => i >= 0); if(!n.length) return { invalid:s.own1 ? "Write the equation first." : "Write your first line of working." }; const e = n.find(i => V[i].err); if(e != null) return { invalid:`Line ${e + 1}: ${V[e].err === "empty" ? "it is empty." : lc(V[e].err)}` };
  const v = s.v, U = n.map(i => V[i]), tr = U.map(q => q.L.length > 0 && q.v !== "all" && q.v !== "none" && near(q.v, v)), bad = tr.indexOf(false), last = X_IS(U[U.length - 1]); s.mkL = s.L.map((z, i) => { const k = n.indexOf(i); return k < 0 ? null : k < (bad < 0 ? 99 : bad) ? true : k === bad ? false : null; });
  const no = m => { s.L = s.L.filter((z, i) => n.includes(i)); s.mkL = tr.map((t, k) => bad < 0 ? true : k < bad ? true : k === bad ? false : null); return { ok:false, fix:`${m} ${(s.whyW || s.why)()}` }; };
  /* the first line is the equation of the story */
  if(s.own1){ const c = s.own1(U[0], `${s.L[n[0]][2]}=${s.L[n[0]][3]}`); if(c !== true){ s.mkL = null; if(c && (c.nudge || c.invalid)) return c; s.mkL = s.L.map((z, i) => i === n[0] ? false : null); s.L = s.L.filter((z, i) => n.includes(i)); s.mkL = s.L.map((z, i) => i ? null : false); return { ok:false, fix:`${c ? c + " " : ""}${(s.whyW || s.why)()}` }; } }
  if(bad >= 0){ const q = U[bad], before = bad ? U[bad - 1] : readQ(s.eq.replace(/ /g, "")); if(q.v === "all"){ s.mkL = null; return { nudge:`Line ${bad + 1} is true for every number, so it doesn’t say what ${LX(s.lt)} is. What did you do to both sides?` }; }
    /* right at the end, with a slip on the way: look again, for nothing */
    if(last && near(last.v, v) && !s.oops){ s.oops = true; s.mkL = null; return { nudge:`${XV(v, s.lt)} is right. But look again at line ${bad + 1}: is it true when you put ${VN(v)} in?` }; }
    return no(`${(s.slip && s.slip(before, q)) || bad ? `Line ${bad + 1} isn’t true when ${XV(v, s.lt)}, but the line before it is.` : `Line 1 isn’t true when ${XV(v, s.lt)}, but the equation is.`}`); }
  const tidy = U.findIndex(q => !tidyS(q.l) || !tidyS(q.r)), end = U[U.length - 1]; if(!last) { s.mkL = null; return { nudge:tidy >= 0 && tidy === U.length - 1 ? `Line ${n[tidy] + 1} is true. Now work out each side, and write the next line.` : `${U.length === 1 ? "That line is" : "Every line is"} true. Keep going until ${LX(s.lt)} is by itself on one side.` }; }
  if(!tidyS(last.t)){ s.mkL = null; return { nudge:`That is right. Now work out ${EX(last.t)}, and write what ${LX(s.lt)} is.` }; }
  /* the equation copied out again isn’t a move */
  const [gl, gr] = QEQ(s.eq).map(z => z.replace(/[ *]/g, "")), same = q => { const a = q.l.replace(/[ *]/g, ""), b = q.r.replace(/[ *]/g, ""); return a === gl && b === gr || a === gr && b === gl; };
  if(U.filter((q, i) => s.own1 ? i > 0 && !(q.l === U[0].l && q.r === U[0].r) : !same(q)).length < s.min){ s.mkL = null; return { nudge:`${XV(v, s.lt)} is right. Write the ${s.min > 2 ? "lines" : "line"} before it as well, so that your working shows every move.` }; }
  s.L = s.L.filter((z, i) => n.includes(i)); s.mkL = tr.slice(); void end; return { ok:true, marks:null };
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
   EXPRESSIONS AND TERMS, as they are written and as they are read. They
   are strings, as in tools/relate/letters.js: "3n + 2", "{n + 3}/{2}",
   "3ab^2". The second letter of a pair is teal, as it is on the board.
     XE("3a × 2b", "b")     the words on a page
     PUTX("3n + 2", { n:5 }) with the numbers in: 3 × 5 + 2
     WKX(…)                 and worked out: 3 × 5 + 2 = 17
     rdX(text)              what is typed in the maths box → { T terms, L
                            its letters, v(values), M [what each term is
                            worth, as a term] or null } or { err }
     TYQ(o, { … })          an expression to type: any right one is right
   ===================================================================== */
const { axT, upW, htW, fillW, phW, readW, exW, sayW, readT, trV, tmN, tmM, tmD, tmS, tmK, colT, poS, gcdT } = AL;
const tallP = h => h.replace(/\((?=<span class="fr">)/g, '<span class="bP">(</span>').replace(/(<\/span><\/span>)\)/g, '$1<span class="bP">)</span>');
const XE = (s, two, o) => { AL.LET2.clear(); [...(two || "")].forEach(l => AL.LET2.add(l)); const h = AL.AX(s, o); AL.LET2.clear(); return tallP(h); };
const PUTX = (s, L, two) => XE(s, two, { L }), VX = v => `<span class="nw eqn">${vN0(v)}</span>`;
const WKX = (s, L, two) => { const h = PUTX(s, L, two), v = vA(s, L); return plainT(h).trim() === plainT(VX(v)).trim() ? VX(v) : `<span class="nb">${h} = ${VX(v)}</span>`; };
const EQX = (l, r, two) => `<span class="nb">${XE(l, two)} = ${XE(r, two)}</span>`, isX = (l, v, two) => `<span class="nwr">${XE(l, two)} is ${VX(v)}</span>`;
/* words with letters in them: “5 less than n” · the tools write `3n` for maths in a sentence */
const SAY = s => `“${htW(s)}”`, SAYB = s => `<span class="wds">${htW(upW(s))}.</span>`, BT = (s, two) => String(s).replace(/`([^`]+)`/g, (m, e) => XE(e, two)).replace(/`/g, "");
/* an x, a k */
const anX = (l, y) => `${"aefhilmnorsx".includes(l) ? "an" : "a"} ${XE(l, y)}`;
const LTRQ = ["n", "x", "k", "y", "t", "w"], PRSL = [["a", "b"], ["x", "y"], ["m", "n"], ["p", "q"]], another = v => `${v} Another one`;
const wnM = (tab, q, o) => Object.assign({ eng:"wn", view:VIEW.wn, mq:Object.assign({ tab, l:"sweet" }, q) }, o || {}), hwM = (tab, q, o) => Object.assign({ eng:"hw", view:VIEW.hw, mq:Object.assign({ tab, l:"sweet" }, q) }, o || {}), omM = (tab, q, o) => Object.assign({ eng:"om", view:VIEW.om, mq:Object.assign({ tab, l:"sweet" }, q) }, o || {});
/* one maker or another */
const oneOf = (...f) => level => pick(f)(level), kLx = (i, t) => `<span class="kL"><b>${i + 1}.</b>&nbsp;${t}</span>`, sumU = (n, w) => `${n} ${w}${n === 1 ? "" : "s"}`, numW1 = n => wordN(n);

/* ---------- reading what is typed ---------- */
function rdX(t){
  if(empty(t)) return { err:"empty" }; if(/☐/.test(t)) return { err:HOLE }; const S = String(t).replace(/[·*]/g, "×").replace(/[-–]/g, "−").replace(/\s+/g, ""); if(/[=√±π]/.test(S)) return { err:"Type an expression here, with no other signs." };
  let i = 0, bad = ""; const no = m => { bad = bad || m; return { k:"n", v:NaN }; };
  const fac = () => { const c = S[i]; let z; if(c === "("){ i++; const e = sum(); if(S[i] !== ")") return no("A bracket isn’t closed."); i++; z = { k:"(", e }; } else if(/[\d.]/.test(c || "")){ const m = /^(\d+(?:\.\d*)?|\.\d+)/.exec(S.slice(i)); if(!m) return no("Check the decimal point."); i += m[0].length; z = { k:"n", v:+m[0], s:m[0] }; } else if(/[a-zA-Z]/.test(c || "")){ i++; z = { k:"x", l:c }; } else return no(c === ")" ? "There is a bracket too many." : "Something is missing next to a sign."); if(S[i] === "^"){ const m = /^\^\(?(\d+)\)?/.exec(S.slice(i)); if(!m) return no("Check the little number."); i += m[0].length; z.p = +m[1]; } return z; };
  const prod = () => { const F = [{ op:"", z:fac() }]; while(i < S.length && !bad && !/[+−)]/.test(S[i])){ const c = S[i], w = /[×÷\/]/.test(c), last = F[F.length - 1].op, op = w ? c : last === "÷" ? "÷" : ""; if(w) i++; F.push({ op, z:fac() }); } return F; };      // what is side by side after a ÷ is one number: 6x ÷ 2x
  const sum = () => { const T = []; let g = 1; if(/[+−]/.test(S[i] || "")) g = S[i++] === "−" ? -1 : 1; T.push({ g, F:prod() }); while(i < S.length && !bad && /[+−]/.test(S[i])){ g = S[i++] === "−" ? -1 : 1; T.push({ g, F:prod() }); } return T; };
  const T = sum(); if(!bad && i < S.length) no(S[i] === ")" ? "There is a bracket too many." : "I can’t read that. Check the signs."); if(bad) return { err:bad };
  const Ls = new Set(), see = Q => Q.forEach(t1 => t1.F.forEach(f => { if(f.z.k === "x") Ls.add(f.z.l); if(f.z.k === "(") see(f.z.e); })); see(T);
  const vz = (z, L) => { const v = z.k === "n" ? z.v : z.k === "x" ? L[z.l] : vq(z.e, L); return z.p == null ? v : Math.pow(v, z.p); }, vq = (Q, L) => Q.reduce((a, t1) => a + t1.g * t1.F.reduce((b, f) => /[÷\/]/.test(f.op) ? b / vz(f.z, L) : b * vz(f.z, L), 1), 0);
  /* each term as a fraction times its letters, or null when there is a sum in it */
  const rat2 = v => { for(let d = 1; d <= 1000; d++) if(Math.abs(v * d - Math.round(v * d)) < 1e-9) return tmN(Math.round(v * d), d); return null; }, mz = z => { let m = z.k === "n" ? rat2(z.v) : z.k === "x" ? tmN(1, 1, { [z.l]:1 }) : z.e.length === 1 ? mt(z.e[0]) : null; if(!m) return null; if(z.p != null){ let r = tmN(1, 1); for(let k = 0; k < z.p; k++) r = tmM(r, m); m = r; } return m; }, mt = t1 => { let r = tmN(t1.g, 1); for(const f of t1.F){ const m = mz(f.z); if(!m || /[÷\/]/.test(f.op) && !m.p) return null; r = /[÷\/]/.test(f.op) ? tmD(r, m) : tmM(r, m); } return r; };
  return { S, T, L:[...Ls], v:L => vq(T, L), M:T.map(mt) };
}
/* the same number, whatever the letters are */
const TRYL = [2.37, 5.19, 3.41, 7.03, 1.83], valsX = (Ls, k) => Object.fromEntries(Ls.map((l, i) => [l, TRYL[(i * 2 + k) % 5] + k * .61])), sameX = (f, g, Ls) => [0, 1, 2].every(k => { const L = valsX(Ls, k), a = f(L), b = g(L); return isFinite(a) && isFinite(b) && near(a, b); });
const isE = (A, e) => sameX(A.v, L => vAx(e, L), [...new Set([...A.L, ...AL.letA(e)])]);
/* what an expression of ours is worth, not rounded (the kit’s vA stops at 6 places, and 0.333333 isn’t a third) */
function vAx(e, L){ const B = rdX(axText(e)); return B.err ? NaN : B.v(L); }
function vA(e, L){ return r10(vAx(e, L)); }
/* the tools’ writing as the box types it: {n + 3}/{2} → (n+3)/(2) */
const axText = e => { const w = T => T.map(z => z.k === "f" ? `(${w(z.a)})/(${w(z.b)})` : z.k === "^" ? `^(${z.s})` : z.k === "n" ? ({ "½":"(1/2)", "¼":"(1/4)", "¾":"(3/4)", "⅓":"(1/3)", "⅕":"(1/5)" }[z.s] || z.s) : z.s || z.k).join(""); const T = AL.AT(e); return w(T).replace(/ /g, "").replace(/(^|[+−×÷(])\(((?:[^()^]|\^\(\d+\))+)\)\/\(([^()]+)\)(?=$|[+−×÷)])/g, (m, a, n, d) => `${a}${/^[\d.]*[a-zA-Z]?$/.test(n) ? n : `(${n})`}/${/^([\d.]+|[a-zA-Z])$/.test(d) ? d : `(${d})`}`); };
/* is there anything left to do to it? null, or what to say. A sum may stay in its brackets */
function longX(A){
  const pr = t1 => { const top = [], bot = []; let nB = 0; for(const f of t1.F){ if(f.op === "×") return "Now write it the short way, with no × sign."; if(f.op === "÷") return "Now write it the short way, with a fraction bar in place of ÷."; const d = f.op === "/", z = f.z; if(z.k === "("){ if(z.e.length > 1){ const m = z.e.map(pr).find(Boolean); if(m) return m; nB++; if(z.e.length > 1 && t1.F.length === 1 && z.p == null) return "The brackets aren’t doing anything there. Leave them out."; (d ? bot : top).push(z); continue; } const m = pr(z.e[0]); if(m) return m; const q = []; z.e[0].F.forEach(g => q.push(g)); if(q.some(g => g.op === "/")){ if(t1.F.length === 1 && !(q.length === 2 && q.every(g => g.z.k === "n"))) return "The brackets aren’t needed there."; if(q.length === 2 && q.every(g => g.z.k === "n")){ top.push(q[0].z); bot.push(q[1].z); continue; } return "Write it as one fraction."; } if(!d && !t1.F.some(g => g.op === "/") && (t1.F.length === 1 || z.e[0].g > 0)) return "The brackets aren’t needed there."; q.forEach(g => (d ? bot : top).push(g.z)); continue; } (d ? bot : top).push(z); }
    for(const L of [top, bot]){ const N = L.filter(z => z.k === "n"), X = L.filter(z => z.k === "x"); if(N.length > 1) return "There are still numbers to multiply."; if(N.length && L.indexOf(N[0]) > 0) return "The number goes in front."; if(new Set(X.map(z => z.l)).size < X.length) return `The same letter twice is written with a little 2: ${XE("a^2")} is ${XE("a × a")}.`; if(X.some(z => z.p === 1 || z.p === 0)) return "That little number isn’t needed."; if(N.length && L.length > 1 && N[0].v === 1 && !(L === top && bot.length)) return "The 1 isn’t written."; if(N.length && N[0].p != null) return "Work out the number part."; }
    if(bot.length){ const n = L => { const z = L.find(q => q.k === "n"); return z ? z.v : 1; }, l = L => L.filter(z => z.k === "x").map(z => z.l), nb = [...top, ...bot].some(z => z.k === "("), a = n(top), b = n(bot); if(bot.length === 1 && b === 1 && bot[0].k === "n") return "Dividing by 1 changes nothing. Leave it out."; if(!nb && isInt(a) && isInt(b) && gcdT(a, b) > 1) return `The number on the top and the number on the bottom can both still be divided by ${gcdT(a, b)}.`; const c = !nb && l(top).find(q => l(bot).includes(q)); if(c) return `There is still ${XE(c)} on the top and on the bottom. That pair is 1.`; if(t1.F[0].z.k === "n" && t1.F[0].z.v === 1 && t1.F[1] && !t1.F[1].op) return "The 1 isn’t written."; } return null; };
  const m = A.T.map(pr).find(Boolean); if(m) return m; if(A.M.every(Boolean) && colT(A.M).length < A.M.length) return "There are still like terms to put together."; return null;
}

/* ---------- an expression to type ----------
   noAsk: a number by itself isn’t asked about again, because whether a letter is left is the question
   z: sol a right answer · al · lt the letters that can be typed · no [[a wrong one, why]…] · at numbers to try it with · free: it may be left long. The step keeps solX too, the same answer as the tools write it, for the worksheets · two the teal letters · also(A, text) → true, a message or { nudge } first */
const boxX = (lt, o) => Object.assign({ al:"Your expression", letters:lt, noEq:true, pow:true, rd:rdX, ask:"Type your expression first.", keys:[...lt, "(", ")", "/", "²", "+", "−"], hint:`Type it, or use the keys. ${NW("/")} makes a fraction, and → comes out of it.` }, o || {});
const tellX = (sol, A, at, two, w) => at ? `Test it with numbers: when ${Object.keys(at).map(l => isX(l, at[l], two)).join(" and ")}, ${w || "it"} should be ${VX(vA(sol, at))}, but yours is ${isFinite(A.v(at)) ? VX(r6(A.v(at))) : "not a number"}.` : "";
function chkE(A, z){
  const need = AL.letA(z.sol); if(need.length && !A.L.length && !z.noAsk) return { nudge:z.askL || `Use ${need.map(l => XE(l, z.two)).join(" and ")} in it.` }; if(z.also){ const c = z.also(A); if(c) return c; }
  if(isE(A, z.sol)){ const m = z.free ? null : longX(A); return m ? { nudge:`That is right so far. ${m}` } : true; } const w = (z.no || []).find(q => isE(A, q[0])); return w ? w[1] : tellX(z.sol, A, z.at, z.two, z.w);
}
const TYQ = (o, z) => MBQ(Object.assign({}, o), [boxX(z.lt || AL.letA(z.sol).join(""), z.box)], z.tpl || "@0@", ([A]) => chkE(A, z), { sol:axText(z.sol), solX:[z.sol], two:z.two || "" });
/* two of them: each is marked by itself */
const TYQ2 = (o, Z, tpl, box) => MBQ(Object.assign({}, o), Z.map(z => boxX(z.lt || AL.letA(z.sol).join(""), Object.assign({ al:z.al, sm:true }, z.box))), tpl, V => { const R = V.map((A, i) => chkE(A, Z[i])), bad = R.map(r => r !== true && !(r && r.nudge)), n = R.find(r => r && r.nudge); if(!bad.some(Boolean)) return n || true; const k = bad.indexOf(true); return { marks:bad.map(b => !b), say:R[k] || "" }; }, { sol:Z.map(z => axText(z.sol)), solX:Z.map(z => z.sol), two:Z[0].two || "" });
/* =====================================================================
   ALGEBRAIC FRACTIONS — an amount is n/d of v, written the way the tools
   write it: fx(2, 5, "x") is "{2x}/{5}". v is "" (a number), "x", "y",
   "xx" (x²) or "xy". What an answer is worth is worked out with whole
   numbers over whole numbers, never with decimals.
     frQ(o, …)      an answer to type: any right one is right. One that is
                    right but not in simplest form gets a nudge
     wxM(tab, q, o) one of the tool’s own questions as the model
     sqP, brP       a strip or a square cut up, and two bars, drawn small
   ===================================================================== */
const WXE = ENG.wx, { gcd:gcF, lcm:lcF, rF, rM, rD, rAdd, rSub, rat:rtF } = WXE;
const VSX = { "":"", x:"x", y:"y", xx:"x^2", xy:"xy" }, LTX = { "":"x", x:"x", y:"xy", xx:"x", xy:"xy" };
const tpX = (n, v) => v ? (n === 1 ? "" : n) + VSX[v] : String(n), fx = (n, d, v) => d === 1 ? tpX(n, v) : `{${tpX(n, v)}}/{${d}}`, fS = (r, v) => fx(r.n, r.d, v), fA = (z, v) => fx(z[0], z[1], v);
/* 1½ for the page */
const mxS = r => r.n > r.d && r.d > 1 ? `${Math.floor(r.n / r.d)}{${r.n % r.d}}/{${r.d}}` : fS(r, ""), CX = r => XE(mxS(r));
const T2 = (p, s, q) => `${p} ${s} ${q}`, X3 = (p, s, q) => XE(T2(p, s, q));
/* a right answer, then the wrong ones that aren’t worth the same as it or as each other, as the slip leaves them (2x/8, not x/4). W = [[n, d, v, why], …] */
const VTRY = { "":1, x:7.3, y:5.1, xx:53.29, xy:37.23 }, wV = z => z[0] / z[1] * VTRY[z[2] || ""];
const optF = (r, v, W) => { const seen = [r.v * VTRY[v || ""]]; return [[CXs(r, v)]].concat(W.filter(Boolean).filter(z => { if(typeof z[0] === "string") return true; if(!(z[0] > 0 && z[1] > 0)) return false; const w = wV(z); if(seen.some(s => near(s, w))) return false; seen.push(w); return true; }).map(z => typeof z[0] === "string" ? [XE(z[0]), z[1]] : [XE(fx(z[0], z[1], z[2])), z[3]])); };
const CXs = (r, v) => v ? XE(fS(r, v)) : CX(r);
const wxM = (tab, q, o) => Object.assign({ eng:"wx", view:"Where Did the x Go?", mq:Object.assign({ tab, l:"own" }, q) }, o || {}), VWX = "Where Did the x Go?";
const wxA = (tab, l, ok) => levR(WXE, tab, l, ok);
const listQ = L => L.map((z, i) => kLx(i, z)).join(""), cw = n => cap(wordN(n));

/* ---------- typed in the maths box ---------- */
/* is it one fraction in simplest form? A mixed number is fine for a number */
function tidyF(A, t){
  const s = String(t || "").replace(/\s/g, ""), m = /^\(?(\d+)\+(\d+)\/(\d+)\)?$/.exec(s); if(m) return +m[2] >= +m[3] ? "The fraction part should be less than 1." : gcF(+m[2], +m[3]) > 1 ? `${m[2]} and ${m[3]} can both still be divided by ${gcF(+m[2], +m[3])}.` : null;
  if(/\d\.\d|^\.\d/.test(s)) return "Write it as a fraction, not a decimal."; return longX(A);
}
/* r = the right amount, v what is on top. no = [[n, d, v, why] or [text, why], …], at = numbers to try it with */
function chkF(A, t, z){
  const L = LTX[z.v || ""], all = [...L], F0 = P => K => P[0] / P[1] * ({ "":1, x:K.x, y:K.y, xx:K.x * K.x, xy:K.x * K.y })[P[2] || ""], S0 = [...new Set([...A.L, ...all])], is = P => sameX(A.v, F0(P), S0);
  if(is([z.r.n, z.r.d, z.v])){ const m = tidyF(A, t); return m ? { nudge:`That is right so far. ${m}` } : true; }
  const w = (z.no || []).filter(Boolean).find(q => typeof q[0] === "string" ? isE(A, q[0]) : is(q)); if(w) return w[w.length - 1];
  const at = z.at || (z.v ? Object.fromEntries((z.v === "xy" ? ["x", "y"] : z.v === "y" ? ["y"] : ["x"]).map((l, i) => [l, z.r.d < 4 ? z.r.d * 2 : z.r.d])) : null); if(!z.v) return A.L.length ? `There is no ${XE(A.L[0])} in the answer.` : "";
  if(!A.L.length) return `There is no ${XE("x")} in yours.`; const V = F0([z.r.n, z.r.d, z.v])(at), Y = A.v(Object.assign({ x:1, y:1 }, at)); return `Test it with ${listAnd(Object.keys(at).map(l => EQX(l, String(at[l]))))}: it should be ${VX(V)}, but yours is ${isFinite(Y) ? VX(r6(Y)) : "not a number"}.`;
}
const bxF = (z, o) => Object.assign({ al:"Your answer", letters:LTX[z.v || ""], noEq:true, pow:true, rd:rdX, ask:"Type your answer first.", keys:[...LTX[z.v || ""], "/", "²", "(", ")", "×", "+", "−"], hint:`Type it, or use the keys. ${NW("/")} makes a fraction, and → comes out of it.` }, o || {});
const frQ = (o, z, tpl) => MBQ(Object.assign({}, o), [bxF(z, z.box)], tpl || "@0@", ([A], [t]) => chkF(A, t, z), { sol:axText(fS(z.r, z.v)), solX:[z.r.n > z.r.d && !z.v && z.r.d > 1 ? mxS(z.r) : fS(z.r, z.v)] });
/* more than one box: each is marked by itself */
const frQ2 = (o, Z, tpl) => MBQ(Object.assign({}, o), Z.map(z => bxF(z, Object.assign({ al:z.al, sm:true, letters:"x", keys:["x", "/", "²", "(", ")", "+", "−"] }, z.box))), tpl, (V, T) => { const R = V.map((A, i) => chkF(A, T[i], Z[i])), bad = R.map(r => r !== true && !(r && r.nudge)), n = R.find(r => r && r.nudge); if(!bad.some(Boolean)) return n || true; const k = bad.indexOf(true); return { marks:bad.map(b => !b), say:R[k] || "" }; }, { sol:Z.map(z => axText(fS(z.r, z.v))), solX:Z.map(z => z.r.n > z.r.d && !z.v && z.r.d > 1 ? mxS(z.r) : fS(z.r, z.v)) });

/* ---------- pictures on a card ---------- */
const PCX = { a:"#bfdbfe", aS:"#1d4ed8", t:"#5eead4", tS:"#0f766e", x:"#6d28d9", ln:"#334155", sf:"#94a3b8" };
const itX = s => `<tspan font-style="italic">${s}</tspan>`;
/* x across (cut into a[1], a[0] of them) and x or y down, or just rows (cut into f[1], f[0] of them). o.y: "x" or "y" when it is a rectangle · o.w, o.h */
function sqP(a, f, o){
  o = o || {}; const W = o.w || (o.y ? 190 : 250), H = o.h || (o.y ? 150 : 104), l = o.y ? 12 : 8, t = 30, r = o.y ? 34 : 8, cw2 = W / a[1], rh = H / f[1], X = i => l + i * cw2, Y = j => t + j * rh; let h = `<rect x="${l}" y="${t}" width="${W}" height="${H}" fill="#fff"/>`;
  h += `<rect x="${l}" y="${t}" width="${f1n(a[0] * cw2)}" height="${f1n(o.y ? f[0] * rh : H)}" fill="${PCX.a}"/>`; if(!o.y) h += `<rect x="${l}" y="${t}" width="${f1n(a[0] * cw2)}" height="${f1n(f[0] * rh)}" fill="${PCX.t}"/>`; else h += `<rect x="${l}" y="${t}" width="${f1n(a[0] * cw2)}" height="${f1n(f[0] * rh)}" fill="${PCX.t}"/>`;
  for(let i = 1; i < a[1]; i++) h += `<path d="M${f1n(X(i))} ${t}V${t + H}" stroke="${PCX.ln}" stroke-width="1.6"/>`; for(let j = 1; j < f[1]; j++) h += `<path d="M${l} ${f1n(Y(j))}H${l + W}" stroke="${PCX.ln}" stroke-width="1.6"/>`;
  h += `<rect x="${l}" y="${t}" width="${W}" height="${H}" fill="none" stroke="${PCX.ln}" stroke-width="2.4"/><path d="M${l + 1} ${t - 5}V${t - 10}H${l + W - 1}V${t - 5}" fill="none" stroke="${PCX.x}" stroke-width="2"/><text x="${l + W / 2}" y="${t - 15}" font-size="19" text-anchor="middle" fill="${PCX.x}">${itX("x")}</text>`;
  if(o.y) h += `<path d="M${l + W + 5} ${t + 1}H${l + W + 10}V${t + H - 1}H${l + W + 5}" fill="none" stroke="${PCX.x}" stroke-width="2"/><text x="${l + W + 23}" y="${t + H / 2 + 6}" font-size="19" text-anchor="middle" fill="${PCX.x}">${itX(o.y)}</text>`;
  return `<svg class="pcPic wxP" viewBox="0 0 ${l + W + r} ${t + H + 8}" role="img" aria-label="${o.y ? "A square" : "A strip"} cut into ${a[1]} across and ${f[1]} down. ${a[0]} by ${f[0]} of the pieces are green.">${h}</svg>`;
}
/* lines of working, one under the other, each with its number */
const WLN = L => `<span class="lnQ">${L.map((z, i) => `<span class="lnQn">Line ${i + 1}</span><span class="lnQe">${z}</span>`).join("")}</span>`;
/* =====================================================================
   MULTIPLYING (ml) — a part of a length is a length, and a length times a
   length is an area. From tabs 1 and 2 of Where Did the x Go?
   ===================================================================== */
const frF = WXE.fr, NNF = (a, b) => a[0] * b[0], DDF = (a, b) => a[1] * b[1], prF = (a, b) => rtF(NNF(a, b), DDF(a, b)), ROWS = (f, a) => `${f[1]} rows, with ${a[1]} pieces in each`;
const partOf = (f, a) => `${XE(fA(f, ""))} of ${XE(fA(a, "x"))}`, partM = (f, a, o) => wxM(1, { kind:"part", f, a }, o), areaM = (a, b, v, o) => wxM(2, { kind:"area", a, b, v }, o), lotsM = (k, a, o) => wxM(1, { kind:"lots", k, a }, o);
/* what each kind of multiplying says when it is explained */
const whyPart = (f, a) => { const N = NNF(f, a), D = DDF(f, a), r = rtF(N, D); return `The strip is cut into ${ROWS(f, a)}: ${D} equal pieces. ${N === 1 ? "One of them is" : `${cw(N)} of them are`} taken, so it is ${XE(fx(N, D, "x"))}${r.d === D ? "" : `, which is ${XE(fS(r, "x"))}`}.`; };
const whyTB = (p, q, v, w) => { const N = p[0] * q[0], D = p[1] * q[1], r = rtF(N, D), L = v === "xx" ? `${XE("x × x")} is ${XE("x^2")}` : v === "xy" ? `${XE("x × y")} is ${XE("xy")}` : ""; return `Tops: ${XE(`${tpX(p[0], w[0])} × ${tpX(q[0], w[1])} = ${tpX(N, v)}`)}. Bottoms: ${nbH(`${p[1]} × ${q[1]} = ${D}`)}. So it is ${XE(fx(N, D, v))}${r.d === D ? "" : `, and in simplest form ${XE(fS(r, v))}`}.${L && N === 1 ? ` ${L}.` : ""}`; };

/* ---------- a part of a part ---------- */
function mlPart(level){
  const sw = level === "sweet", q = wxA(1, sw ? "sweet" : "mild", z => z.kind === "part"); if(!q) return null; const { f, a } = q, N = NNF(f, a), D = DDF(f, a), r = rtF(N, D);
  return CH(partM(f, a, { cat:"ml-part", key:"part", start:"a", stop:"cut", help:["cut"], land:"cnt", q:sw ? `What is ${partOf(f, a)}?` : `What is ${X3(fA(f, ""), "×", fA(a, "x"))}?`, sig:"P" + f + a, why:() => whyPart(f, a) }), optF(r, "x", [[sw ? 1 : f[0] + a[0], f[1] + a[1], "x", `${sw ? "The bottoms were added" : "That adds"}. ${cw(f[1])} rows of ${a[1]} is ${D} pieces, not ${f[1] + a[1]}.`], [N, D, "", `It is a part of ${LX()}, so the ${LX()} is still there.`], sw ? [f[1] * a[0], a[1], "x", `That is ${f[1]} lots of ${XE(fA(a, "x"))}. ${XE(fA(f, ""))} of it is less than ${XE(fA(a, "x"))}.`] : [N, D, "xx", `There is only one ${LX()} here. ${XE(fA(f, ""))} is just a number.`], sw ? null : [N, a[0] * f[1], "x", `That is a part of the blue piece. What part of the whole strip is it?`]]), sw ? 3 : 4);
}
/* how many pieces, and how long is each one? */
function mlCut(level){
  const q = wxA(1, "sweet", z => z.kind === "part" && z.f[1] !== z.a[1]); if(!q) return null; const { f, a } = q, D = DDF(f, a); return FORMQ(partM(f, a, { cat:"ml-cut", key:"cut", start:"a", stop:"cut", help:["cut"], land:"cnt", q:`The strip is ${LX()} long. It is cut into ${a[1]} equal parts, and then into ${f[1]} rows.`, sig:"C" + f + a, why:() => `${cap(ROWS(f, a))}, make ${D} equal pieces. ${cw(D)} of them make ${LX()}, so each one is ${XE(fx(1, D, "x"))}.` }), [rowF("Pieces in the whole strip", Fr_(D, [[f[1] + a[1], `${f[1]} rows of ${a[1]}. Multiply.`]], { w:"sm" })), rowPick("Each piece is", [[XE(fx(1, D, "x"))], [XE(fx(1, f[1] + a[1], "x")), `How many of the pieces make ${LX()}?`], [XE(`${D}x`), `That is ${D} lots of ${LX()}. Each piece is only a part of ${LX()}.`]])]);
}
/* no working: what will be on top? */
const TOPL = { n:["n", "Only a number"], x:["x", `An ${LX()}`], xx:["xx", `An ${XE("x^2")}`], xy:["xy", `An ${XE("xy")}`] }, TOPW = { n:"only a number is left", x:"a length, so an x stays on top", xx:"a length × a length", xy:"two different lengths multiplied" };
function mlTop(level){
  const sw = level === "sweet", md = level === "medium", d = () => rnd(2, 9), P = [[`{1}/{${d()}} × {x}/{${d()}}`, "x"], [`{x}/{${d()}} × {x}/{${d()}}`, "xx"]], M = sw ? [[`${rnd(2, 5)} × {x}/{${rnd(6, 9)}}`, "x"], [`{x}/{${d()}} × {x}/{${d()}}`, "xx"]] : [[`{x}/{${d()}} × {y}/{${d()}}`, "xy"], [md ? `({x}/{${rnd(2, 5)}})^2` : `{2x}/{${pick([3, 5, 7])}} × {x}/{${d()}}`, "xx"], [`{${rnd(2, 4)}x}/{${pick([5, 7])}} × ${rnd(2, 4)}`, "x"]];
  const R = shuffle(sw ? P.concat([pick(M)]) : [P[0], P[1], M[0], half() ? M[1] : M[2]]); if(new Set(R.map(z => z[0])).size < R.length) return null;
  return SORTQ(areaM([1, 3], [1, 2], sw ? "xx" : "xy", { cat:"ml-top", key:"top", view:another(VWX), start:"a", stop:"a", land:"cnt", keep:true, q:"No working. What will be on top of the answer?", sig:"T" + R.map(z => z[0]).join(), nudge:`Is it a part of a length, or a length times a length?`, why:() => listQ(R.map(z => `${XE(z[0])}: ${({ x:`a number times a length is a length, so ${LX()}`, xx:`a length times a length, so ${XE("x^2")}`, xy:`two different lengths, so ${XE("xy")}` })[z[1]]}.`)) }), R.map((z, i) => [`<b class="nR">${i + 1}.</b> ${XE(z[0])}`, z[1]]), (sw ? ["x", "xx"] : ["x", "xx", "xy"]).map(k => TOPL[k]));
}
/* ---------- lots of it ---------- */
const lotsZ = (lev, simp) => until(() => ({ k:rnd(2, 5), a:lev === "sweet" ? [1, rnd(4, 9)] : frF(4, 9, n => n > 1) }), z => { const g = gcF(z.k, z.a[1]), v = z.k * z.a[0] / z.a[1]; return (simp ? g > 1 && v % 1 : g === 1) && v <= 2.4; });
function mlLots(level){
  const sw = level === "sweet", z = lotsZ(level, false); if(!z) return null; const { k, a } = z, N = k * a[0], d = a[1];
  return CH(lotsM(k, a, { cat:"ml-lots", key:"lots", start:"a", stop:"lay", help:["lay"], land:"cnt", q:sw ? `What are ${k} lots of ${XE(fA(a, "x"))}?` : `What is ${X3(k, "×", fA(a, "x"))}?`, sig:"L" + k + a, why:() => `Every piece is ${XE(fx(1, d, "x"))}, and there are ${a[0] === 1 ? k : `${nbH(`${k} × ${a[0]} = ${N}`)}`} of them. The pieces don’t change size, so the ${d} stays.` }), optF(rtF(N, d), "x", [[N, k * d, "x", `The bottom was multiplied as well. That is only one lot: ${XE(fA(a, "x"))}.`], [k + a[0], d, "x", `${cw(k)} lots of ${a[0]} is ${N}, not ${k + a[0]}.`], [a[0], k * d, "x", `That is smaller than one lot.`], [N, d, "", `Each piece is a part of ${LX()}.`]]), sw ? 3 : 4);
}
/* ---------- the area of a rectangle ---------- */
const recW = (a, b, y) => `A rectangle is ${XE(fA(a, "x"))} wide and ${XE(fA(b, y))} high. What is its area?`;
function mlArea(level){
  const sw = level === "sweet", q = wxA(2, sw ? "sweet" : "mild", z => z.kind === "area" && (sw || z.v === "xy" || half())); if(!q) return null; const { a, b, v } = q, y = v === "xy" ? "y" : "x", N = NNF(a, b), D = DDF(a, b), r = rtF(N, D);
  return CH(areaM(a, b, v, { cat:v === "xy" ? "ml-xy" : "ml-area", key:"area", start:"a", stop:"cut", help:["cut"], land:"cnt", q:recW(a, b, y), sig:"A" + a + b + v, why:() => `The whole ${v === "xy" ? "rectangle" : "square"} is ${XE(VSX[v])}. It is cut into ${a[1]} across and ${b[1]} down: ${D} equal pieces. ${N === 1 ? "One is" : `${cw(N)} are`} coloured, so the area is ${XE(fx(N, D, v))}.` }), optF(r, v, [[N, D, "x", `That is a length. ${v === "xy" ? `The two sides are multiplied: ${XE("x × y")} is ${XE("xy")}.` : `This is an area: ${XE("x × x")} is ${XE("x^2")}.`}`], [N, a[1] + b[1], v, `${a[1]} across and ${b[1]} down is ${D} pieces, not ${a[1] + b[1]}.`], v === "xy" ? [N, D, "xx", `One side is a part of ${LX("y")}, not ${LX()}.`] : [`{${2 * N}x}/{${D}}`, `${XE("x × x")} is ${XE("x^2")}. ${XE("2x")} is ${XE("x + x")}.`], [a[0] + b[0], a[1] + b[1], v, "The tops and the bottoms were added."]]), sw ? 3 : 4);
}
/* ---------- the same amount, written another way ---------- */
function mlSame(level){
  const sw = level === "sweet", [n, d] = sw ? pick([[2, 3], [2, 5], [3, 4], [3, 5]]) : pick([[3, 4], [2, 5], [4, 5], [3, 8], [5, 6]]), T = fx(n, d, "x"), G = [`{${n}}/{${d}} × x`, `${n} × {x}/{${d}}`, sw || n < 4 ? Array(n).fill(`{x}/{${d}}`).join(" + ") : null, `${n}x ÷ ${d}`, `{1}/{${d}} × ${n}x`, `{${2 * n}x}/{${2 * d}}`].filter(Boolean), W = [[`{${n}}/{${d}x}`, `There the ${LX()} is underneath, so it gets smaller when ${LX()} gets bigger.`], [`{${n}}/{${d}} + x`, `That adds ${LX()}. ${XE(T)} is a part of ${LX()}.`], [`{${n}x}/{${2 * d}}`, `The pieces are half as big there, and there are still ${n} of them.`], [`${n} + {x}/{${d}}`, `That adds ${n}. There are ${n} lots of ${XE(`{x}/{${d}}`)}.`]], g = shuffle(G).slice(0, 3), w = shuffle(W).slice(0, 2), C = shuffle(g.map(h => ({ h:XE(h), ok:true })).concat(w.map(z => ({ h:XE(z[0]), ok:false, why:z[1] }))));
  return BDQ(lotsM(n, [1, d], { cat:"ml-same", key:"same", start:"a", stop:"lay", help:["lay"], land:"cnt", q:`Choose every card that is always the same as ${XE(T)}.`, sig:"S" + n + d + C.map(z => plainT(z.h)).join(), why:() => `${XE(T)} is ${n} pieces, and each piece is ${XE(`{x}/{${d}}`)}. That is ${n} lots of ${XE(`{x}/{${d}}`)}, or ${XE(`{${n}}/{${d}}`)} of ${LX()}. Try ${XV(2 * d)}: it is ${2 * n}.` }), { mode:"many", L:C });
}
/* ---------- x gets longer ---------- */
function mlStretch(level){
  if(level === "sweet"){ const q = wxA(1, "sweet", z => z.kind === "part"); if(!q) return null; const { f, a } = q, D = DDF(f, a), k = pick([2, 3]), w = k === 2 ? "twice" : "3 times"; return CH(partM(f, a, { cat:"ml-x", key:"str", start:"a", stop:"cut", help:["cut"], land:"xq", q:`${LX()} gets ${w} as long. What happens to ${partOf(f, a)}?`, sig:"X" + f + a + k, why:() => `It is ${XE(fx(1, D, "x"))}: always ${XE(fx(1, D, ""))} of ${LX()}. When ${LX()} stretches, every piece stretches with it.` }), [[`It gets ${w} as long too`], ["It stays the same length", `Every piece is a part of ${LX()}. When ${LX()} stretches, the pieces do too.`], [`It gets ${f[1] * k} times as long`, `${XE(fx(1, D, "x"))} is one part of ${LX()}. If ${LX()} is ${w} as long, so is every part.`]], 3); }
  const y = half(.45), q = wxA(2, "mild", z => z.kind === "area" && (z.v === "xy") === y); if(!q) return null; const k = pick([2, 2, 3]), w = k === 2 ? "twice" : "3 times", { a, b, v } = q, ans = y ? k : k * k; return CH(areaM(a, b, v, { cat:"ml-x", key:"str", start:"a", stop:"a", land:"xq", q:`${LX()} gets ${w} as long${y ? `, and ${LX("y")} stays the same` : ""}. What happens to ${X3(fA(a, "x"), "×", fA(b, y ? "y" : "x"))}?`, sig:"X" + a + b + v + k, why:() => y ? `The answer has ${XE("xy")} on top. Only the width stretches, so the area is ${w} as big.` : `The answer has ${XE("x^2")} on top. The rectangle is ${w} as wide <b>and</b> ${w} as high, so its area is ${k} × ${k} = ${k * k} times as big.` }), [[`It gets ${ans === 2 ? "twice" : `${ans} times`} as big`], [`It gets ${y ? `${k * k} times` : w} as big`, y ? "Only one of the sides gets longer." : "It is wider. What about the height?"], ["It stays the same", "The rectangle grows."]], 3);
}
/* ---------- read the picture ---------- */
function mlPic(level){
  const sw = level === "sweet", y = !sw; if(sw){ const f = [1, rnd(2, 4)], a = [1, until(() => rnd(2, 5), z => z !== f[1])], D = DDF(f, a); return CH(partM(f, a, { cat:"ml-pic", key:"pic", after:true, land:"cnt", q:"The strip is " + LX() + " long. What does the green part show?", pic:sqP(a, f), sig:"I" + f + a, why:() => `The strip is cut into ${a[1]} parts, and one of them is ${XE(fA(a, "x"))}. The green is one of its ${f[1]} rows, so it is ${partOf(f, a)}: ${XE(fx(1, D, "x"))}.` }), [[partOf(f, a)], [`${XE(fA(f, ""))} + ${XE(fA(a, "x"))}`, "Nothing is added. The green is a part of the blue part."], [`${XE(fA([1, f[1] + 1], ""))} of ${XE(fA(a, "x"))}`, `Count the rows: there are ${f[1]}.`]], 3); }
  const v = pick(["xx", "xy"]), yy = v === "xy" ? "y" : "x", z = until(() => ({ a:frF(2, 5), b:frF(2, 4) }), q => NNF(q.a, q.b) > 1 && gcF(NNF(q.a, q.b), DDF(q.a, q.b)) === 1); if(!z) return null; const { a, b } = z, D = DDF(a, b), N = NNF(a, b);
  return CH(areaM(a, b, v, { cat:"ml-pic", key:"pic", after:true, land:"cnt", q:"Which multiplication does the green part show?", pic:sqP(a, b, { y:yy }), sig:"I" + a + b + v, why:() => `The green part is ${XE(fA(a, "x"))} wide and ${XE(fA(b, yy))} high. It is ${N} of the ${D} pieces: ${XE(fx(N, D, v))}.` }), [[X3(fA(a, "x"), "×", fA(b, yy))], [X3(fA(a, "x"), "×", fA(b, "")), `The height is a part of ${LX(yy)} too, so it needs its letter.`], [X3(fA(a, "x"), "+", fA(b, yy)), "An area is one side times the other."], a[0] > 1 && b[0] > 1 ? [X3(fx(1, a[1], "x"), "×", fx(1, b[1], yy)), "That is just one of the small pieces."] : [X3(fx(a[1] - a[0], a[1] + 1, "x"), "×", fA(b, yy)), `Count across again: ${a[0]} of ${a[1]}.`]], 3);
}
/* ---------- test it with a number ---------- */
const FITW = { yes:["It could be right"], must:["It must be right", `One number can’t prove it for every ${LX()}. But one number is enough to show that something is wrong.`], no:["It is wrong"] };
function mlNum(level){
  if(level === "sweet"){ const q = wxA(1, "sweet", z => z.kind === "part" && z.f[1] !== z.a[1]); if(!q) return null; const { f, a } = q, D = DDF(f, a), X = D * (D <= 6 ? 2 : 1) * (D <= 4 ? 2 : 1), s = X / a[1], v = s / f[1], bad = f[1] + a[1]; if(X % bad === 0 && X / bad === v) return null; return FORMQ(partM(f, a, { cat:"ml-num", key:"num", start:"a", stop:"cut", help:["cut"], land:"cnt", q:`Try ${partOf(f, a)} with ${XV(X)}.`, sig:"N" + f + a + X, why:() => `When ${XV(X)}, ${XE(fA(a, "x"))} is ${s}, and ${XE(fA(f, ""))} of ${s} is ${v}. ${XE(fx(1, D, "x"))} is ${nbH(`${X} ÷ ${D} = ${v}`)} as well.` }), [rowF(`${XE(fA(a, "x"))} is`, Fr_(s, [[X * a[1], `Divide by ${a[1]}.`]], { w:"sm" })), rowF(`${XE(fA(f, ""))} of that is`, Fr_(v, [[s * f[1], `Divide by ${f[1]}.`]], { w:"sm" })), rowPick("Which one gives that too?", [[XE(fx(1, D, "x"))], [XE(fx(1, bad, "x")), `${nbH(`${X} ÷ ${bad}`)} isn’t ${v}.`], [XE(fx(f[1], a[1], "x")), `That is ${f[1] * s}.`]])]); }
  if(level === "mild"){ const z = until(() => ({ a:frF(2, 5), b:frF(2, 5) }), q => { const X = lcF(q.a[1], q.b[1]), N = NNF(q.a, q.b), D = DDF(q.a, q.b); return q.a[1] !== q.b[1] && X <= 12 && X >= 6 && N > 1 && N * X * X / D <= 100; }); if(!z) return null; const { a, b } = z, X = lcF(a[1], b[1]), s1 = X * a[0] / a[1], s2 = X * b[0] / b[1], ar = s1 * s2, r = prF(a, b), W = [[r.n, r.d, "x"], [a[0] + b[0], a[1] + b[1], "xx"]].map(w => [w, w[0] / w[1] * (w[2] === "xx" ? X * X : X)]);
    if(W.some(w => near(w[1], ar))) return null; return FORMQ(areaM(a, b, "xx", { cat:"ml-num", key:"num", start:"a", stop:"cut", help:["cut"], land:"cnt", q:`Which answer to ${X3(fA(a, "x"), "×", fA(b, "x"))} is right? Test them with ${XV(X)}.`, sig:"N" + a + b, why:() => `${nbH(`${s1} × ${s2} = ${ar}`)}. When ${XV(X)}, ${XE("x^2")} is ${X * X}, and ${XE(fS(r, "xx"))} is ${ar}. The others give ${VX(r6(W[0][1]))} and ${VX(r6(W[1][1]))}.` }), [rowF(`${XE(fA(a, "x"))} is`, Fr_(s1, [], { w:"sm" })), rowF(`${XE(fA(b, "x"))} is`, Fr_(s2, [], { w:"sm" })), rowF("So the answer should be", Fr_(ar, [[s1 + s2, "Multiply them."]], { w:"sm" })), rowPick("Which one gives that?", [[XE(fS(r, "xx"))], [XE(fS(r, "x")), `That gives ${VX(r6(W[0][1]))}.`], [XE(fS(rtF(a[0] + b[0], a[1] + b[1]), "xx")), `That gives ${VX(r6(W[1][1]))}.`]])]); }
  const z = until(() => ({ a:frF(2, 6), b:frF(2, 6) }), q => { const X = lcF(q.a[1], q.b[1]), N = NNF(q.a, q.b); return X >= 6 && X <= 20 && N > 2 && q.a[1] !== q.b[1] && gcF(N, DDF(q.a, q.b)) > 1; }); if(!z) return null; const { a, b } = z, X = lcF(a[1], b[1]), s1 = X * a[0] / a[1], s2 = X * b[0] / b[1], ar = s1 * s2, r = prF(a, b), ok = half(), g = gcF(NNF(a, b), DDF(a, b)), w = ok ? r : rtF(NNF(a, b) / g, DDF(a, b)), wv = w.v * X * X, who = pick(PEOPLE);
  return FORMQ(areaM(a, b, "xx", { cat:"ml-num", key:"num", calc:true, start:"a", stop:"a", land:"simp", q:`${who} writes ${EQX(T2(fA(a, "x"), "×", fA(b, "x")), fS(w, "xx"))}. Test it with ${XV(X)}.`, sig:"N" + a + b + ok, why:() => `The sides are ${s1} and ${s2}, so it should be ${ar}. ${XE(fS(w, "xx"))} is ${VX(r6(wv))}${ok ? ". They match, so it passes this test." : `. They don’t match, so it is wrong. The right answer is ${XE(fS(r, "xx"))}.`}` }), [rowF(`${XE(fA(a, "x"))} is`, Fr_(s1, [], { w:"sm" })), rowF(`${XE(fA(b, "x"))} is`, Fr_(s2, [], { w:"sm" })), rowF("Multiply them", Fr_(ar, [[s1 + s2, "Multiply them."]], { w:"sm" })), rowF(`${XE(fS(w, "xx"))} is`, Fr_(r6(wv), [[r6(w.v * X), `${XE("x^2")} is ${X} × ${X}.`], [r6(w.v * 2 * X), `${XE("x^2")} is ${X} × ${X}, not ${X} × 2.`]], { w:"sm" })), rowPick("So", ok ? [FITW.yes, FITW.must, [FITW.no[0], "The two numbers are the same."]] : [FITW.no, [FITW.yes[0], "The two numbers aren’t the same."]])]);
}
/* ---------- simplest form ---------- */
function mlSimp(level){
  const q = wxA(1, "med", z => z.kind === "part"); if(!q) return null; const { f, a } = q, N = NNF(f, a), D = DDF(f, a), g = gcF(N, D), r = rtF(N, D);
  return FORMQ(partM(f, a, { cat:"ml-simp", key:"simp", start:"a", stop:"cut", help:["cut"], land:"simp", q:`Work out ${X3(fA(f, ""), "×", fA(a, "x"))} in simplest form.`, sig:"M" + f + a, why:() => `${nbH(`${f[0]} × ${tpX(a[0], "")} = ${N}`)} on top, and ${nbH(`${f[1]} × ${a[1]} = ${D}`)} underneath. ${g} goes into both: ${EQX(fx(N, D, "x"), fS(r, "x"))}.` }), [rowPick("Multiply the tops, and the bottoms", [[XE(fx(N, D, "x"))], [XE(fx(f[0] + a[0], f[1] + a[1], "x")), "That adds them."], [XE(fx(N, lcF(f[1], a[1]) === D ? f[1] + a[1] : lcF(f[1], a[1]), "x")), `${f[1]} × ${a[1]} is ${D}.`]]), rowPick("In simplest form", optF(r, "x", [[N / g, D, "x", `Divide the bottom by ${g} as well.`], [N, D / g, "x", `Divide the top by ${g} as well.`], N > g && D > g ? [N - g, D - g, "x", `Divide by ${g}. Taking ${g} away changes the amount.`] : null, [r.n, r.d + 1, "x", `Divide the top and the bottom by ${g}.`]]).slice(0, 3))]);
}
/* ---------- typed ---------- */
const slipM = (f, a, v, w) => { const N = NNF(f, a), D = DDF(f, a); return [[f[0] + a[0], f[1] + a[1], v, "That adds the tops and the bottoms. Multiply them."], [N, lcF(f[1], a[1]), v, `The bottoms are multiplied: ${nbH(`${f[1]} × ${a[1]} = ${D}`)}. They don’t need to be the same first.`], [f[0] * a[1], f[1] * a[0], v, "One of them has been turned over. That is for dividing."], v === "xx" ? [N, D, "x", `${XE("x × x")} is ${XE("x^2")}.`] : v === "xy" ? [N, D, "x", `The ${LX("y")} is multiplied too.`] : [N, D, "xx", `There is only one ${LX()} here.`], v === "xx" ? [2 * N, D, "x", `${XE("x × x")} is ${XE("x^2")}, not ${XE("2x")}.`] : null, [N, D, "", `Where did the ${LX()} go?`]]; };
function mlT(level){
  const z = until(() => ({ f:frF(3, 8, n => n > 1), a:frF(3, 8) }), q => NNF(q.f, q.a) > 2 && gcF(NNF(q.f, q.a), DDF(q.f, q.a)) === 1 && DDF(q.f, q.a) <= 48); if(!z) return null; const { f, a } = z, rv = half(.3);
  return frQ(partM(f, a, { cat:"ml-part", key:"T", start:"a", stop:"cut", help:["cut"], land:"cnt", q:`Work out ${rv ? X3(fA(a, "x"), "×", fA(f, "")) : X3(fA(f, ""), "×", fA(a, "x"))}.`, sig:"t" + f + a, why:() => whyTB(rv ? a : f, rv ? f : a, "x", rv ? ["x", ""] : ["", "x"]) }), { r:prF(f, a), v:"x", no:slipM(f, a, "x") });
}
function mlSimpT(level){
  const q = wxA(1, "med", z => z.kind === "part" && NNF(z.f, z.a) > 3); if(!q) return null; const { f, a } = q, g = gcF(NNF(f, a), DDF(f, a));
  return frQ(partM(f, a, { cat:"ml-simp", key:"ST", start:"a", stop:"cut", help:["cut"], land:"simp", q:`Work out ${X3(fA(f, ""), "×", fA(a, "x"))}. Give your answer in simplest form.`, sig:"s" + f + a, why:() => whyTB(f, a, "x", ["", "x"]) }), { r:prF(f, a), v:"x", no:slipM(f, a, "x") });
}
function mlLotsT(level){
  const z = until(() => ({ k:rnd(3, 9), a:frF(4, 12, n => n > 1) }), q => { const g = gcF(q.k, q.a[1]), r = rtF(q.k * q.a[0], q.a[1]); return g > 1 && r.d > 1 && r.v <= 6; }); if(!z) return null; const { k, a } = z, N = k * a[0], r = rtF(N, a[1]), M = N / a[1] <= 2.6 ? lotsM(k, a) : lotsM(4, [3, 8], { view:another(VWX) });
  return frQ(Object.assign(M, { cat:"ml-lots", key:"LT", start:"a", stop:"lay", help:["lay"], land:"simp", q:`Work out ${X3(k, "×", fA(a, "x"))} in simplest form.`, sig:"l" + k + a, why:() => `There are ${nbH(`${k} × ${a[0]} = ${N}`)} pieces of ${XE(fx(1, a[1], "x"))}, so it is ${EQX(fx(N, a[1], "x"), fS(r, "x"))}. The bottom isn’t multiplied, because ${k} is ${XE(`{${k}}/{1}`)}.` }), { r, v:"x", no:[[N, k * a[1], "x", `The bottom was multiplied by ${k} as well. That is only one lot.`], [a[0], k * a[1], "x", "That is dividing. There are more pieces, not smaller ones."], [k + a[0], a[1], "x", `Multiply the top by ${k}. Don’t add it.`], [N, a[1], "", `Where did the ${LX()} go?`], [N, a[1], "xx", `There is only one ${LX()} here.`]] });
}
function mlAreaT(level, xy){
  const v = xy ? "xy" : "xx", y = xy ? "y" : "x", q = wxA(2, "med", z => z.kind === "area" && NNF(z.a, z.b) > 2); if(!q) return null; const { a, b } = q, st = half(.4);
  return frQ(areaM(a, b, v, { cat:xy ? "ml-xy" : "ml-area", key:xy ? "XY" : "AT", start:"a", stop:"cut", help:["cut"], land:"simp", q:st ? `${recW(a, b, y)} Give your answer in simplest form.` : `Work out ${X3(fA(a, "x"), "×", fA(b, y))} in simplest form.`, sig:"a" + a + b + v, why:() => whyTB(a, b, v, ["x", y]) }), { r:prF(a, b), v, no:slipM(a, b, v).concat(xy ? [[NNF(a, b), DDF(a, b), "xx", `One of them has ${LX("y")} on top.`]] : []) });
}
const mlXyT = level => mlAreaT(level, true);
/* what is missing? */
function mlMissT(level){
  const sp = level === "spicy", k = sp ? pick(["xx", "xy"]) : pick(["n", "xx"]), z = until(() => ({ a:frF(sp ? 3 : 2, 6, sp ? n => n > 1 : null), b:frF(2, 6, sp ? n => n > 1 : null) }), q => { const N = NNF(q.a, q.b), D = DDF(q.a, q.b); return (gcF(N, D) > 1) === sp && D <= 36 && q.a[1] !== q.b[1]; }); if(!z) return null;
  const { a, b } = z, y = k === "xy" ? "y" : k === "n" ? "" : "x", v = k === "n" ? "x" : k, r = prF(a, b), T = fS(r, v), B = XE(fA(b, y)), o = k === "n" ? { kind:"part", f:b, a } : { kind:"side", a, b, v };
  return frQ(wxM(k === "n" ? 1 : 2, o, { cat:"ml-miss", key:"miss", start:"a", stop:k === "n" ? "a" : "strip", land:k === "n" ? "cnt" : "sd", after:sp, q:`What is missing?`, sig:"m" + a + b + k, why:() => sp ? `Dividing undoes it: ${EQX(T2(T, "÷", fA(a, "x")), fA(b, y))}. Check: ${EQX(T2(fA(a, "x"), "×", fA(b, y)), T)}.` : `On top, ${XE(tpX(a[0], "x"))} is multiplied by ${XE(tpX(b[0], y))} to make ${XE(tpX(a[0] * b[0], v))}. Underneath, ${nbH(`${a[1]} × ${b[1]} = ${DDF(a, b)}`)}. So it is ${B}.` }), { r:rF(b), v:y, no:[[r.n * a[0], r.d * a[1], v === "x" ? "x" : v, "That multiplies them again. What was it multiplied by?"], y ? [b[0], b[1], "", k === "xy" ? `Where does the ${LX("y")} come from?` : `Where does the second ${LX()} come from?`] : [b[0], b[1], "x", `There is only one ${LX()} on the other side, and ${XE(fA(a, "x"))} has it.`], y ? [b[0], b[1], v, `${XE(fA(a, "x"))} has an ${LX()} already.`] : null].filter(Boolean), box:{ letters:k === "xy" ? "xy" : "x", keys:[...(k === "xy" ? "xy" : "x"), "/", "²", "(", ")", "×", "+", "−"] } }, `<span class="ansW">${XE(fA(a, "x"))} ×</span> @0@ <span class="ansW">= ${XE(T)}</span>`);
}
/* simplify first */
function mlFirstT(level){
  const q = wxA(1, "spicy", z => z.kind === "swap"); if(!q) return null; const { f, a } = q, up = f[0] === a[1], c = up ? f[0] : a[0], rest = up ? [a[0], f[1]] : [f[0], a[1]], r = prF(f, a);
  return frQ(wxM(1, { kind:"swap", f, a }, { cat:"ml-first", key:"first", start:"look", stop:"why", help:["look"], land:"res", q:`Work out ${X3(fA(f, ""), "×", fA(a, "x"))}. Look for something to simplify first.`, sig:"f" + f + a, why:() => `There is a ${c} on top and a ${c} underneath, and ${XE(`{${c}}/{${c}}`)} is 1. That leaves ${XE(fx(rest[0], rest[1], "x"))}${r.d === rest[1] ? "" : `, which is ${XE(fS(r, "x"))}`}.` }), { r, v:"x", no:slipM(f, a, "x").concat([[rest[1], rest[0], "x", "That is upside down."]]) });
}
const BIGF = [[[14, 15], [5, 21]], [[9, 16], [8, 15]], [[15, 28], [7, 10]], [[8, 25], [15, 16]], [[12, 35], [7, 18]], [[21, 40], [16, 35]], [[25, 36], [9, 20]], [[27, 32], [8, 9]], [[16, 45], [9, 20]], [[33, 50], [10, 11]]];
function mlBigT(level){
  let [f, a] = pick(BIGF); if(half()) [f, a] = [a, f]; const v = pick(["x", "xx", "xy"]), p = v === "x" ? "" : "x", y = v === "xy" ? "y" : "x", c1 = gcF(f[0], a[1]), c2 = gcF(a[0], f[1]), r = prF(f, a), g = [c1, c2].filter(c => c > 1);
  return frQ(wxM(1, { kind:"swap", f:[5, 6], a:[3, 5] }, { cat:"ml-first", key:"big", view:another(VWX), after:true, land:"res", q:`Work out ${X3(fA(f, p), "×", fA(a, y))} in simplest form. You don’t need big numbers.`, sig:"b" + f + a + v, why:() => `Simplify first. ${c1 > 1 ? `${c1} goes into ${f[0]} and ${a[1]}. ` : ""}${c2 > 1 ? `${c2} goes into ${a[0]} and ${f[1]}. ` : ""}That leaves ${XE(T2(fx(f[0] / c1, f[1] / c2, p), "×", fx(a[0] / c2, a[1] / c1, y)))}, which is ${XE(fS(r, v))}.` }), { r, v, no:slipM(f, a, v) });
}
/* all of it squared */
function mlSqT(level){
  const [n, d] = pick([[2, 3], [2, 5], [3, 4], [3, 5], [4, 5], [5, 6], [2, 7], [3, 7]]), r = rtF(n * n, d * d); return frQ(areaM([n, d], [n, d], "xx", { cat:"ml-area", key:"sq", after:true, land:"cnt", q:`Work out ${XE(`({${n}x}/{${d}})^2`)}.`, sig:"q" + n + d, why:() => `It is ${X3(fx(n, d, "x"), "×", fx(n, d, "x"))}. The top is ${XE(`${n}x × ${n}x = ${n * n}x^2`)}, and the bottom is ${nbH(`${d} × ${d} = ${d * d}`)}.` }), { r, v:"xx", no:[[n * n, d, "xx", `The ${d} is squared as well: ${d} × ${d}.`], [n, d * d, "xx", `The ${n} is squared as well: ${n} × ${n}.`], [n, d, "xx", `The ${n} and the ${d} are squared as well.`], [2 * n, 2 * d, "x", "Squaring isn’t multiplying by 2."], [2 * n, d, "x", "Squaring isn’t multiplying by 2."], [n * n, d * d, "x", `The ${LX()} is squared as well.`], [2 * n, 2 * d, "xx", `${n} squared is ${n} × ${n}, not ${n} × 2.`]] });
}
function mlThreeT(level){
  const z = until(() => ({ f:frF(2, 5), a:frF(2, 6), b:frF(2, 6) }), q => { const N = q.f[0] * q.a[0] * q.b[0], D = q.f[1] * q.a[1] * q.b[1]; return D <= 72 && gcF(N, D) > 1 && N > 2 && rtF(N, D).d > 1; }); if(!z) return null; const { f, a, b } = z, v = pick(["xx", "xy"]), y = v === "xy" ? "y" : "x", N = f[0] * a[0] * b[0], D = f[1] * a[1] * b[1], r = rtF(N, D);
  return frQ(areaM([2, 3], [3, 4], v, { cat:"ml-first", key:"three", view:another(VWX), after:true, land:"simp", q:`Work out ${XE(`${fA(f, "")} × ${fA(a, "x")} × ${fA(b, y)}`)} in simplest form.`, sig:"3" + f + a + b + v, why:() => `Tops: ${XE(`${f[0]} × ${tpX(a[0], "x")} × ${tpX(b[0], y)} = ${tpX(N, v)}`)}. Bottoms: ${nbH(`${f[1]} × ${a[1]} × ${b[1]} = ${D}`)}. ${gcF(N, D)} goes into both, so it is ${XE(fS(r, v))}.` }), { r, v, no:[[a[0] * b[0], a[1] * b[1], v, `Multiply by ${XE(fA(f, ""))} as well.`], [N, D, "x", v === "xy" ? `The ${LX("y")} is multiplied too.` : `${XE("x × x")} is ${XE("x^2")}.`], [f[0] + a[0] + b[0], f[1] + a[1] + b[1], v, "Multiply them. Don’t add them."]] });
}
/* make two that multiply to this */
function mlMake(level){
  const [n, d] = pick([[1, 6], [1, 8], [1, 12], [2, 15], [3, 10], [3, 8], [5, 12], [1, 10], [3, 20]]), T = fx(n, d, "xx"), S = until(() => { const p = rnd(2, d - 1); return d % p === 0 ? [[n, p], [1, d / p]] : null; }, z => z.every(q => q[1] > 1 && gcF(q[0], q[1]) === 1)) || [[n, 2], [1, d / 2]], sg = z => `${XE(fA(z[0], "x"))} and ${XE(fA(z[1], "x"))}`, lin = A => A.L.length === 1 && A.L[0] === "x" && near(A.v({ x:2 }), 2 * A.v({ x:1 })) && near(A.v({ x:3 }), 3 * A.v({ x:1 }));
  return MBQ(areaM(S[0], S[1], "xx", { cat:"ml-make", key:"make", after:true, land:"cnt", q:`Write two fractions that multiply to make ${XE(T)}. Each one needs an ${LX()} on top, and a number bigger than 1 underneath.`, sig:"K" + n + d, why:() => `The tops have to make ${XE(tpX(n, "xx"))}, and the bottoms have to make ${d} (or it has to simplify to that). One way is ${sg(S)}.` }), [bxF({ v:"x" }, { al:"The first fraction", sm:true }), bxF({ v:"x" }, { al:"The second fraction", sm:true })], `@0@ <span class="ansW">×</span> @1@ <span class="ansW">= ${XE(T)}</span>`, (V, tx) => {
    const lone = V.findIndex(A => !A.L.length); if(lone >= 0) return { nudge:`Each one needs an ${LX()} on top.` }; if(V.some(A => !lin(A))) return { nudge:`Each one needs just one ${LX()}, on top.` }; if(tx.some(t => !/\//.test(t))) return { nudge:"Each one needs a number bigger than 1 underneath." };
    const g = V[0].v({ x:1 }) * V[1].v({ x:1 }); if(near(g, n / d)) return true; const q = rat1(g); return `Yours multiply to make ${XE(fx(q.n, q.d, "xx"))}.`; }, { sol:S.map(q => axText(fA(q, "x"))), solX:S.map(q => fA(q, "x")) });
}
function mlStory(level){
  const z = until(() => ({ a:frF(3, 6, n => n > 1), b:frF(3, 6, n => n > 1) }), q => gcF(NNF(q.a, q.b), DDF(q.a, q.b)) > 1 && q.a[1] !== q.b[1]); if(!z) return null; const { a, b } = z, sq = half(), v = sq ? "xx" : "xy", y = sq ? "x" : "y", who = pick(PEOPLE), S = pick([sq ? `A square paddock has sides of ${LX()} metres. ${who} fences off a rectangle that is ${XE(fA(a, ""))} of the way across and ${XE(fA(b, ""))} of the way up. What is its area?` : `A wall is ${LX()} metres long and ${LX("y")} metres high. ${who} paints a rectangle that is ${XE(fA(a, ""))} of the length and ${XE(fA(b, ""))} of the height. What area is painted?`, sq ? `A square sheet of metal has sides of ${LX()} cm. ${who} cuts out a rectangle that is ${XE(fA(a, ""))} of its width and ${XE(fA(b, ""))} of its height. What is the area of the rectangle?` : `A park is ${LX()} metres long and ${LX("y")} metres wide. A playground takes up ${XE(fA(a, ""))} of the length and ${XE(fA(b, ""))} of the width. What is its area?`]);
  return frQ(areaM(a, b, v, { cat:"ml-area", key:"story", after:true, land:"simp", q:`${S} Give your answer in simplest form.`, sig:"y" + a + b + v, why:() => `The sides are ${XE(fA(a, "x"))} and ${XE(fA(b, y))}. ${whyTB(a, b, v, ["x", y])}` }), { r:prF(a, b), v, no:slipM(a, b, v).concat([[NNF(a, b), DDF(a, b), "", `That is the fraction of the whole area. What is the whole area?`]]) });
}
/* for which x? */
function mlWhen(level){
  const z = until(() => ({ a:frF(2, 5), b:frF(2, 7) }), q => q.a[1] !== q.b[1]); if(!z) return null; const { a, b } = z, r = rtF(b[1], b[0]), A = fA(a, "x"), B = fA(b, "x");
  return NUMQ(wxM(5, { kind:"asn", st:"mulLess", a, b, f:[1, 2] }, { cat:"ml-x", key:"when", after:true, calc:false, land:"judge", q:`For one value of ${LX()} (not 0), ${X3(A, "×", B)} is the same as ${XE(A)}. What is ${LX()}?`, sig:"w" + a + b, why:() => `Multiplying by 1 changes nothing, so ${XE(B)} has to be 1. That is when ${LX()} is ${CX(r)}. If ${LX()} is less than that, the answer is smaller than ${XE(A)}. If it is more, the answer is bigger.` }), [Fr_(r.v, [[1, `When ${XV(1)}, ${XE(B)} is ${XE(fA(b, ""))}. What do you multiply by to change nothing?`], [a[1] / a[0], `That makes ${XE(A)} equal to 1. Which one do you multiply by?`], [1 / r.v, "That is upside down."]], { al:"What x is", w:"sm", frac:true })], `<span class="ansW">${LX()} =</span> @0@`);
}
/* the first line that is wrong */
function mlLine(level){
  const z = until(() => ({ a:frF(3, 6, n => n > 1), b:frF(3, 10, n => n > 1) }), q => { const N = NNF(q.a, q.b), D = DDF(q.a, q.b); return gcF(N, D) > 1 && D <= 60 && q.a[1] !== q.b[1]; }); if(!z) return null; const { a, b } = z, N = NNF(a, b), D = DDF(a, b), g = gcF(N, D), k = rnd(0, 2), v = "xx", A = tpX(a[0], "x"), B = tpX(b[0], "x"), who = pick(PEOPLE);
  const L = k === 0 ? [`{${A} × ${b[1]}}/{${a[1]} × ${B}}`, `{${a[0] * b[1]}x}/{${a[1] * b[0]}x}`, fS(rtF(a[0] * b[1], a[1] * b[0]), "")] : k === 1 ? [`{${A} × ${B}}/{${a[1]} × ${b[1]}}`, fx(N, D, "x"), fS(rtF(N, D), "x")] : [`{${A} × ${B}}/{${a[1]} × ${b[1]}}`, fx(N, D, v), fx(N / g, D, v)], W = [`Line 1 turns the second fraction over. That is for dividing.`, `In line 2, ${XE("x × x")} is ${XE("x^2")}, not ${LX()}.`, `In line 3, only the top was divided by ${g}. Divide the bottom as well.`], opt = i => [`Line ${i + 1}`, i === k ? null : i < k ? `Line ${i + 1} is right.` : `It was wrong before that. Look for the <b>first</b> mistake.`];
  const it = CH(areaM(a, b, v, { cat:"ml-mis", key:"line", after:true, land:"simp", row:true, q:`${who} works out ${X3(fA(a, "x"), "×", fA(b, "x"))}.${WLN(L.map(z2 => `= ${XE(z2)}`))}Which line has the first mistake?`, sig:"n" + a + b + k, why:() => `${W[k]} It should be ${EQX(fx(N, D, v), fS(rtF(N, D), v))}.` }), [opt(k)].concat([0, 1, 2].filter(i => i !== k).map(opt)), 3); it.steps[0].opts.sort((p, q) => plainT(p.h) < plainT(q.h) ? -1 : 1); return it;
}
/* always, sometimes or never? x is any number more than 0 */
function mlAsn(level){
  const a = [1, rnd(2, 5)], f = frF(3, 5, n => n > 1), b = [1, until(() => rnd(2, 6), z => z !== a[1])], A = fA(a, "x"), B = fA(b, "x"), F = fA(f, ""), D = DDF(a, b), B4 = [
    [`${X3(F, "×", A)} is less than ${XE(A)}.`, "a", `${XE(F)} is less than 1, so it is always a part of ${XE(A)}.`], [`${EQX(T2(F, "×", A), T2(A, "×", F))}.`, "a", "You can multiply in any order."], [`The answer to ${X3(A, "×", B)} has ${XE("x^2")} on top.`, "a", `${XE("x × x")} is ${XE("x^2")}.`],
    [`${X3(A, "×", B)} is less than ${XE(A)}.`, "s", `Only when ${XE(B)} is less than 1. That is when ${LX()} is less than ${b[1]}.`], [`${X3(A, "×", B)} is a whole number.`, "s", `It is when ${XV(D)}, but not when ${XV(1)}.`], [`${XE(fx(1, D, "xx"))} is more than ${XE(fx(1, D, "x"))}.`, "s", `Only when ${LX()} is more than 1.`],
    [`${EQX(T2(F, "×", A), fx(f[0] + a[0], f[1] + a[1], "x"))}.`, "n", "That adds the tops and the bottoms. Multiply them."].concat([]), [`${EQX(T2(A, "×", B), fx(1, D, "x"))}, when ${LX()} isn’t 0 or 1.`, "n", `${XE("x × x")} is ${XE("x^2")}, and that is ${LX()} only when ${LX()} is 0 or 1.`], [`${EQX(`3 × ${fx(1, 4, "x")}`, fx(3, 12, "x"))}.`, "n", `${XE(fx(3, 12, "x"))} is ${XE(fx(1, 4, "x"))}. That is only one lot.`]];
  if(near(f[0] * a[0] / (f[1] * a[1]), (f[0] + a[0]) / (f[1] + a[1]))) return null; return asnQ(wxM(5, { kind:"asn", st:"numLess", a, b, f }, { cat:"ml-asn", key:"asn", after:true, land:"judge", view:another(VWX), q:`${LX()} is any number more than 0. Is it always, sometimes or never true?` }), B4, 3);
}
/* somebody says something that isn’t right */
const ML_MIS = {
  add:l => { const q = wxA(1, "sweet", z => z.kind === "part" && z.f[1] + z.a[1] !== z.f[1] * z.a[1]), { f, a } = q, D = DDF(f, a), S = f[1] + a[1]; return { q:`“${XE(fA(f, ""))} of ${XE(fA(a, "x"))} is ${XE(fx(1, S, "x"))}.”`, L:[["The bottoms were added. They should be multiplied"], [`The ${LX()} should be left out`, `It is a part of ${LX()}, so the ${LX()} stays.`], ["The tops should have been added", "Nothing is added. It is a part of a part."]], w:`${cw(f[1])} rows of ${a[1]} make ${D} pieces, so it is ${XE(fx(1, D, "x"))}.`, o:partM(f, a, { start:"a", stop:"cut", help:["cut"], land:"cnt", sig:"add" + f + a }) }; },
  nox:l => { const q = wxA(1, "sweet", z => z.kind === "part"), { f, a } = q, D = DDF(f, a); return { q:`“${XE(fA(f, ""))} of ${XE(fA(a, "x"))} is ${XE(fx(1, D, ""))}.”`, L:[[`The ${LX()} was left out`], [`The bottom should be ${f[1] + a[1]}`, `${f[1]} rows of ${a[1]} make ${D} pieces.`], [`The ${LX()} should be on the bottom`, `Then it would get smaller when ${LX()} gets longer.`]], w:`${XE(fx(1, D, ""))} of <b>what</b>? It is ${XE(fx(1, D, ""))} of ${LX()}, so it is ${XE(fx(1, D, "x"))}.`, o:partM(f, a, { start:"a", stop:"cut", help:["cut"], land:"cnt", sig:"nox" + f + a }) }; },
  both:l => { const z = lotsZ(l === "sweet" ? "sweet" : "mild", false), { k, a } = z, N = k * a[0]; return { q:`“${EQX(T2(k, "×", fA(a, "x")), fx(N, k * a[1], "x"))}.”`, L:[[`The bottom was multiplied by ${k} as well`], [`The top should be ${tpX(k + a[0], "")}${LX()}`, `${k} lots of ${a[0]} is ${N}.`], [`The answer should have ${XE("x^2")} in it`, `There is only one ${LX()}.`]], w:`${XE(fx(N, k * a[1], "x"))} is ${XE(fA(a, "x"))} again: only one lot. There are ${N} pieces of ${XE(fx(1, a[1], "x"))}, so it is ${XE(fx(N, a[1], "x"))}.`, o:lotsM(k, a, { start:"a", stop:"lay", help:["lay"], land:"cnt", sig:"both" + k + a }) }; },
  sq:l => { const q = wxA(2, l === "sweet" ? "sweet" : "mild", z => z.kind === "area" && z.v === "xx"), { a, b } = q, N = NNF(a, b), D = DDF(a, b); return { q:`“${EQX(T2(fA(a, "x"), "×", fA(b, "x")), `{${2 * N}x}/{${D}}`)}.”`, L:[[`${XE("x × x")} is ${XE("x^2")}, not ${XE("2x")}`], ["The bottoms should have been added", `${a[1]} across and ${b[1]} down make ${D} pieces.`], ["Both need the same bottom first", "That is for adding. When you multiply, they don’t."]], w:`${XE("2x")} is ${XE("x + x")}. A length times a length is an area: ${XE(fx(N, D, "xx"))}.`, o:areaM(a, b, "xx", { start:"a", stop:"cut", help:["cut"], land:"cnt", sig:"sq" + a + b }) }; },
  com:l => { const z = until(() => ({ f:frF(3, 6), a:frF(2, 6) }), q => q.f[1] !== q.a[1] && lcF(q.f[1], q.a[1]) <= 20), { f, a } = z, L = lcF(f[1], a[1]), p = f[0] * L / f[1], q = a[0] * L / a[1], r = prF(f, a); return { q:`“${XE(fA(f, ""))} × ${XE(fA(a, "x"))} = ${XE(fx(p, L, ""))} × ${XE(fx(q, L, "x"))} = ${XE(fx(p * q, L, "x"))}.”`, L:[["The bottoms weren’t multiplied"], ["They should have added the tops", "It is multiplying, so multiply the tops."], ["The first step isn’t allowed", "It is allowed. It just isn’t needed."]], w:`${nbH(`${L} × ${L}`)} is ${L * L}, not ${L}. And they didn’t need the same bottom: ${EQX(T2(fA(f, ""), "×", fA(a, "x")), fS(r, "x"))}.`, o:partM(f, a, { start:"a", stop:"cut", help:["cut"], land:DDF(f, a) === r.d ? "cnt" : "simp", sig:"com" + f + a }) }; },
  half:l => { const q = wxA(1, "med", z => z.kind === "part"), { f, a } = q, N = NNF(f, a), D = DDF(f, a), g = gcF(N, D), r = rtF(N, D); return { q:`“${EQX(fx(N, D, "x"), fx(N / g, D, "x"))}, because ${g} goes into ${N}.”`, L:[[`The bottom has to be divided by ${g} as well`], [`${g} doesn’t go into ${N}`, `${nbH(`${N} ÷ ${g} = ${N / g}`)}.`], [`They should have taken ${g} away`, `Taking away from the top and the bottom changes the amount.`]], w:`Dividing only the top changes how much it is. Divide both by ${g}: ${EQX(fx(N, D, "x"), fS(r, "x"))}.`, o:partM(f, a, { start:"a", stop:"cut", help:["cut"], land:"simp", sig:"half" + f + a }) }; },
  sqb:l => { const [n, d] = pick([[2, 3], [2, 5], [3, 4], [3, 5]]); return { q:`“${EQX(`({${n}x}/{${d}})^2`, fx(n * n, d, "xx"))}.”`, L:[[`The ${d} should be squared as well`], [`The top should be ${2 * n}${LX()}`, `${XE(`${n}x × ${n}x`)} is ${XE(`${n * n}x^2`)}.`], [`Only the ${LX()} should be squared`, "The brackets mean all of it is squared."]], w:`${X3(fx(n, d, "x"), "×", fx(n, d, "x"))}: the bottoms make ${nbH(`${d} × ${d} = ${d * d}`)}. So it is ${XE(fx(n * n, d * d, "xx"))}.`, o:areaM([n, d], [n, d], "xx", { start:"a", stop:"cut", help:["cut"], land:"cnt", sig:"sqb" + n + d }) }; }
};
const mlMis = misQ("ml-mis", ML_MIS, { sweet:["add", "nox", "both", "sq"], mild:["both", "sq", "com", "half", "add"], medium:["com", "half", "sqb", "sq"], spicy:["com", "sqb", "half"] });
/* =====================================================================
   DIVIDING (dv) — how many fit first, then turning it over. A length ÷ a
   length is how many fit: a number. A length ÷ a number is still a length.
   From tabs 3, 4 and 2 of Where Did the x Go?
   ===================================================================== */
const fitM = (a, b, o) => wxM(3, { kind:"fit", a, b }, o), wholeM = (a, f, o) => wxM(4, { kind:"whole", a, f }, o), sideM = (a, b, v, o) => wxM(2, { kind:"side", a, b, v }, o);
const divF = (a, b) => rtF(a[0] * b[1], a[1] * b[0]), FTQ = (a, b) => WXE.fitQ(a, b), DV = (a, b) => `${fA(a, "x")} ÷ ${b[1] === 1 && b[0] > 1 ? `(${tpX(b[0], "x")})` : fA(b, "x")}`, PCS = (n, L) => `${sumU(n, "piece")} of ${XE(fx(1, L, "x"))}`;
const whyFit = (a, b) => { const { L, N, M } = FTQ(a, b), v = divF(a, b); return `Cut both into pieces of ${XE(fx(1, L, "x"))}. ${XE(fA(a, "x"))} is ${sumU(N, "piece")}, and ${XE(fA(b, "x"))} is ${sumU(M, "piece")}, so it is ${nbH(`${N} ÷ ${M}`)}${v.d === 1 || v.n > v.d ? ` = ${CX(v)}` : ` = ${XE(fS(v, ""))}`}.`; };
/* turn it over: f a number, or a part of x */
const whyTurn = (a, f, v) => { const r = v ? divF(a, f) : rtF(a[0] * f[1], a[1] * f[0]), rc = v ? `{${f[1]}}/{${tpX(f[0], "x")}}` : fx(f[1], f[0], ""), N = a[0] * f[1], D = a[1] * f[0]; return `Turn over the one you divide by: ${EQX(T2(fA(a, "x"), "÷", fA(f, v ? "x" : "")), T2(fA(a, "x"), "×", rc))}. ${v ? `That is ${XE(`{${N === 1 ? "" : N}x}/{${D === 1 ? "" : D}x}`)}, and ${XE("{x}/{x}")} is 1, so it is ${CX(r)}.` : `That is ${XE(fx(N, D, "x"))}${r.d === D ? "" : `, or ${XE(fS(r, "x"))}`}.`}`; };

/* ---------- how many fit? ---------- */
/* the strips are cut, and the number of parts isn’t written on them: counting them is the question */
const NOCT = { skip:["lan", "lbn"] };
function dvFit(level){
  const sw = level === "sweet", q = wxA(3, sw ? "sweet" : "mild", z => z.a[1] > 1 && z.a[1] !== z.b[1] || half(.2)); if(!q) return null; const { a, b } = q, { N, M } = FTQ(a, b), w = N / M; return CH(fitM(a, b, { cat:"dv-fit", key:"fit", start:"same", stop:"same", help:["same"], scn:NOCT, land:"res", q:sw ? `How many pieces that are ${XE(fA(b, "x"))} long fit along ${XE(fA(a, "x"))}?` : `What is ${XE(DV(a, b))}? How many fit?`, sig:"F" + a + b, why:() => whyFit(a, b) }), [[String(w)], [XE(tpX(w, "x")), `That is a length. “How many fit” is just a number.`], [XE(fS(prF(a, b), "xx")), "That multiplies them."], N - M > 0 && N - M !== w ? [String(N - M), `That takes one away. How many times does it fit?`] : [String(w + 1), "Count them again."], sw ? null : [XE(fx(1, w, "")), `That is how much of ${XE(fA(b, "x"))} fits… the other way round.`]].map(z => z && z[1] && /…/.test(z[1]) ? [z[0], "That is the other way round."] : z), sw ? 3 : 4);
}
/* cut both into the same parts */
function dvParts(level){
  const q = wxA(3, "med", z => { const Z = FTQ(z.a, z.b); return Z.L <= 15 && z.a[0] < z.a[1] && z.a[1] !== z.b[1] && Z.L !== z.a[1] && Z.L !== z.b[1]; }); if(!q) return null; const { a, b } = q, { L, N, M } = FTQ(a, b); return FORMQ(fitM(a, b, { cat:"dv-parts", key:"parts", start:"same", stop:"same", land:"same", q:`Cut ${XE(fA(a, "x"))} and ${XE(fA(b, "x"))} into pieces that are ${XE(fx(1, L, "x"))} long.`, sig:"P" + a + b, why:() => `${EQX(fA(a, "x"), fx(N, L, "x"))}, and ${EQX(fA(b, "x"), fx(M, L, "x"))}. The pieces are the same size now, so you can divide the counts: ${nbH(`${N} ÷ ${M}`)}.` }), [rowF(`${XE(fA(a, "x"))} is`, Fr_(N, [[a[0], `${XE(fx(1, a[1], "x"))} is ${L / a[1]} of these pieces.`]], { w:"sm", unit:"pieces" })), rowF(`${XE(fA(b, "x"))} is`, Fr_(M, [[b[0], `${XE(fx(1, b[1], "x"))} is ${L / b[1]} of these pieces.`]], { w:"sm", unit:"pieces" })), rowPick(`So ${XE(DV(a, b))} is`, [[nbH(`${N} ÷ ${M}`)], [nbH(`${N} − ${M}`), "It asks how many fit, not how much longer it is."], [nbH(`${N} × ${M}`), "It asks how many fit."]])]);
}
/* they are the same parts already */
function dvSameP(level){
  const d = pick([5, 7, 8, 9, 10]), m = rnd(1, 3), w = rnd(2, Math.floor((d - 1) / m)), n = m * w; if(gcF(n, d) > 1 || gcF(m, d) > 1 || w < 2 || w === m) return null; const a = [n, d], b = [m, d]; return CH(fitM(a, b, { cat:"dv-parts", key:"sameP", start:"same", stop:"same", scn:NOCT, land:"res", q:`What is ${XE(DV(a, b))}?`, sig:"S" + a + b, why:() => `Both are made of pieces that are ${XE(fx(1, d, "x"))} long. There are ${n} in one and ${m} in the other, and ${nbH(`${n} ÷ ${m} = ${w}`)}. So it fits ${w} times.` }), [[String(w)], [XE(fx(w, d, "x")), `That is a length. How many ${m === 1 ? "times does 1 piece" : `times do ${m} pieces`} fit into ${n}?`], [XE(tpX(w, "x")), "How many fit is just a number."], [XE(fx(w, d, "")), `The pieces are the same size, so just divide the counts: ${n} ÷ ${m}.`]], 4);
}
/* the bit that is left */
function dvLeft(level){
  const q = wxA(3, "med", z => { const Z = FTQ(z.a, z.b); return z.a[0] < z.a[1] && Z.L <= 15 && Z.N / Z.M < 4; }); if(!q) return null; const { a, b } = q, { L, N, M } = FTQ(a, b), w = Math.floor(N / M), r = N % M, lf = rtF(r, M), v = divF(a, b), bd = rtF(r, L);
  return FORMQ(fitM(a, b, { cat:"dv-left", key:"left", start:"same", stop:"same", help:["same"], land:"res", q:`How many times does ${XE(fA(b, "x"))} fit along ${XE(fA(a, "x"))}?`, sig:"L" + a + b, why:() => `${XE(fA(a, "x"))} is ${PCS(N, L)}, and each one that fits needs ${M}. ${cw(w)} ${w === 1 ? "fits" : "fit"}, and ${sumU(r, "piece")} ${r === 1 ? "is" : "are"} left. That is ${XE(fS(lf, ""))} of what one needs, so it is ${CX(v)}.` }), [rowF("Whole ones that fit", Fr_(w, [[w + 1, "The last one isn’t whole."], [N, `That is how many small pieces there are. Each one needs ${M}.`]], { w:"sm" })), rowPick("The bit left over is", [[`${XE(fS(lf, ""))} of one`], [`${XE(fS(bd, ""))} of one`, `It is ${XE(fS(bd, "x"))} long. But how much of ${XE(fA(b, "x"))} is that?`], near(bd.v, (M - r) / M) || near(lf.v, (M - r) / M) ? [`${XE(fS(rtF(1, M + 1), ""))} of one`, `One needs ${M} pieces. How many are left?`] : [`${XE(fS(rtF(M - r, M), ""))} of one`, "That is what is missing from the last one."]]), rowPick(`So ${XE(DV(a, b))} is`, [[CX(v)], [XE(`${w}{${bd.n}}/{${bd.d}}`), `The bit left over is ${XE(fS(lf, ""))} of one.`], [XE(`${mxS(v)}x`), "How many fit is just a number."]])]);
}
/* ---------- x gets longer ---------- */
function dvStretch(level){
  const q = wxA(3, "sweet", z => z.a[0] < z.a[1]); if(!q) return null; const { a, b } = q, { N, M } = FTQ(a, b), w = N / M; return CH(fitM(a, b, { cat:"dv-x", key:"str", start:"same", stop:"same", help:["same"], land:"xq", q:`${XE(fA(b, "x"))} fits ${w === 2 ? "twice" : `${w} times`} along ${XE(fA(a, "x"))}. Now ${LX()} gets twice as long. How many times does it fit?`, sig:"X" + a + b, why:() => `Both lengths get twice as long, so ${w} still fit. ${LX()} isn’t in the answer.` }), [[`Still ${w}`], [`${2 * w}`, `The length is longer. But the pieces that go along it are longer too.`], [w % 2 ? "Fewer than before" : String(w / 2), "The pieces are longer. But the length they go along is longer too."]], 3);
}
/* ---------- test it with numbers ---------- */
function dvNum(level){
  if(level === "sweet"){ const q = wxA(3, "sweet", z => z.a[0] < z.a[1] && FTQ(z.a, z.b).L <= 10); if(!q) return null; const { a, b } = q, { L } = FTQ(a, b), w = divF(a, b).n, X1 = L * (L < 5 ? 3 : 1), X2_ = X1 * pick([2, 3]), at = X => [X * a[0] / a[1], X * b[0] / b[1]], [p1, q1] = at(X1), [p2, q2] = at(X2_);
    return FORMQ(fitM(a, b, { cat:"dv-num", key:"num", start:"same", stop:"same", help:["same"], scn:NOCT, land:"xq", q:`Try ${XE(DV(a, b))} with two different values of ${LX()}.`, sig:"N" + a + b + X1 + X2_, why:() => `${nbH(`${p1} ÷ ${q1} = ${w}`)}, and ${nbH(`${p2} ÷ ${q2} = ${w}`)}. Both lengths stretch together, so the same number always fits.` }), [rowF(`${XV(X1)}: ${nbH(`${p1} ÷ ${q1} =`)}`, Fr_(w, [], { w:"sm" })), rowF(`${XV(X2_)}: ${nbH(`${p2} ÷ ${q2} =`)}`, Fr_(w, [], { w:"sm" })), rowPick("So the answer is", [[`${w}, for any ${LX()}`], [`bigger when ${LX()} is bigger`, "Look at your two answers."], [XE(tpX(w, "x")), `Then it would be ${w * X1} when ${XV(X1)}.`]])]); }
  const q = wxA(3, "med", z => z.a[0] < z.a[1] && FTQ(z.a, z.b).L <= 15); if(!q) return null; const { a, b } = q, { L } = FTQ(a, b), X = L < 7 ? 2 * L : L, p = X * a[0] / a[1], s = X * b[0] / b[1], v = divF(a, b), o = prF(a, b), who = pick(PEOPLE);
  return FORMQ(fitM(a, b, { cat:"dv-num", key:"num", start:"same", stop:"same", help:["same"], scn:NOCT, land:"res", q:`Which answer to ${XE(DV(a, b))} is right? Test them with ${XV(X)}.`, sig:"N" + a + b + who, why:() => `When ${XV(X)}, it is ${nbH(`${p} ÷ ${s}`)}, which is ${CX(v)}. The others are ${VX(r6(v.v * X))} and ${XE(fS(rtF(v.d, v.n), ""))}.` }), [rowF(`${XE(fA(a, "x"))} is`, Fr_(p, [], { w:"sm" })), rowF(`${XE(fA(b, "x"))} is`, Fr_(s, [], { w:"sm" })), rowPick("So the answer should be", [[nbH(`${p} ÷ ${s}`)], [nbH(`${s} ÷ ${p}`), "Which one comes first?"], [nbH(`${p} − ${s}`), "It is dividing."]]), rowPick("Which one gives that?", [[XE(fS(v, ""))], [XE(fS(v, "x")), `When ${XV(X)}, that is ${VX(r6(v.v * X))}.`], [XE(fS(rtF(v.d, v.n), "")), "That is the other way round."]])]);
}
/* ---------- share it ---------- */
const shareZ = lev => until(() => ({ a:lev === "sweet" ? [1, rnd(2, 6)] : frF(3, 8, n => n > 1), n:rnd(2, 5) }), z => z.a[1] * z.n <= 30 && (lev !== "mild" || true));
const whyShare = (a, n) => a[0] % n === 0 ? `There are ${a[0]} pieces of ${XE(fx(1, a[1], "x"))} to share between ${n}, so each share is ${sumU(a[0] / n, "piece")}: ${XE(fS(rtF(a[0], a[1] * n), "x"))}.` : `Cut each piece into ${n}. The pieces are ${XE(fx(1, a[1] * n, "x"))} now, and each share is ${a[0] === 1 ? "one of them" : `${a[0]} of them`}: ${XE(fx(a[0], a[1] * n, "x"))}${gcF(a[0], n) > 1 ? `, or ${XE(fS(rtF(a[0], a[1] * n), "x"))}` : ""}.`;
function dvShare(level){
  const z = shareZ(level); if(!z) return null; const { a, n } = z, r = rtF(a[0], a[1] * n); return CH(wholeM(a, [n, 1], { cat:"dv-share", key:"share", start:"one", stop:"one", land:"one", q:level === "sweet" ? `${XE(fA(a, "x"))} is shared equally between ${n}. How long is each share?` : `What is ${XE(`${fA(a, "x")} ÷ ${n}`)}?`, sig:"H" + a + n, why:() => whyShare(a, n) }), optF(r, "x", [[a[0] * n, a[1], "x", `That is ${n} lots of ${XE(fA(a, "x"))}. A share is shorter than ${XE(fA(a, "x"))}.`], [r.n, r.d, "", `It is still a part of ${LX()}, so the ${LX()} is still there.`], [a[0], a[1] + n, "x", `Multiply ${a[1]} by ${n}. Don’t add it.`], a[1] > n ? [a[0], a[1] - n, "x", "Smaller pieces have a bigger number underneath."] : null]), level === "sweet" ? 3 : 4);
}
/* ---------- find the whole ---------- */
const PTN = { 2:["half", "halves"], 3:["third", "thirds"], 4:["quarter", "quarters"], 5:["fifth", "fifths"], 6:["sixth", "sixths"], 7:["seventh", "sevenths"], 8:["eighth", "eighths"] };
function dvWhole(level){
  if(level === "sweet"){ const q = wxA(4, "mild", z => z.a[0] === 1); if(!q) return null; const { a, f } = q, d = f[1], r = rtF(d, a[1]); return CH(wholeM(a, f, { cat:"dv-whole", key:"whole", start:"all", stop:"all", land:"all", q:`${XE(fA(f, ""))} of a bar is ${XE(fA(a, "x"))} long. How long is the whole bar?`, sig:"W" + a + f, why:() => `${cw(d)} ${PTN[d][1]} make the whole bar, so it is ${EQX(`${d} × ${fA(a, "x")}`, fx(d, a[1], "x"))}${r.d === a[1] ? "" : `, or ${XE(fS(r, "x"))}`}.` }), optF(r, "x", [[1, a[1] * d, "x", `That is shorter than ${XE(fA(a, "x"))}. The whole bar is longer.`], [r.n, r.d, "", `Each part is a part of ${LX()}, so the ${LX()} is still there.`], [d + 1, a[1], "x", `There are ${d} ${PTN[d][1]} in the whole bar.`]]), 3); }
  const q = wxA(4, "med", z => rtF(z.a[0], z.a[1] * z.f[0]).d <= 24 && z.a[1] <= 6); if(!q) return null; const { a, f } = q, [n, d] = f, one = rtF(a[0], a[1] * n), v = rtF(a[0] * d, a[1] * n);
  return FORMQ(wholeM(a, f, { cat:"dv-whole", key:"whole", start:"one", stop:"one", land:"name", q:`${XE(fA(f, ""))} of a bar is ${XE(fA(a, "x"))} long. How long is the whole bar?`, sig:"W" + a + f, why:() => `${XE(fA(a, "x"))} is ${n} of the ${PTN[d][1]}, so one ${PTN[d][0]} is ${EQX(`${fA(a, "x")} ÷ ${n}`, fS(one, "x"))}. The whole bar is ${d} of them: ${XE(fS(v, "x"))}. That is ${XE(T2(fA(a, "x"), "÷", fA(f, "")))}.` }), [rowPick(`One ${PTN[d][0]} of the bar is`, optF(one, "x", [[a[0], a[1] * d, "x", `${XE(fA(a, "x"))} is ${n} of the ${PTN[d][1]}, not ${d}. Share it between ${n}.`], [a[0] * n, a[1], "x", `One ${PTN[d][0]} is shorter than ${XE(fA(a, "x"))}.`], [a[0], a[1] + n, "x", `Divide by ${n}.`]]).slice(0, 3)), rowPick("So the whole bar is", optF(v, "x", [[a[0] * n, a[1] * d, "x", `The whole bar is longer than ${XE(fA(a, "x"))}.`], [a[0] * (d - n), a[1] * n, "x", `That is just the rest of the bar.`], [a[0] * (d + n), a[1] * n, "x", `The whole bar is ${d} ${PTN[d][1]}.`]]).slice(0, 3)), rowPick("Which calculation is that?", [[XE(T2(fA(a, "x"), "÷", fA(f, "")))], [XE(T2(fA(a, "x"), "×", fA(f, ""))), `That finds ${XE(fA(f, ""))} <b>of</b> ${XE(fA(a, "x"))}.`], [XE(T2(fA(f, ""), "÷", fA(a, "x"))), `That is the wrong way round. ${XE(fA(a, "x"))} is what is divided.`]])]);
}
/* ---------- turn it over ---------- */
function dvRecip(level){
  const w = rnd(2, 9), [n, d] = frF(3, 8, k => k > 1), u = rnd(2, 9); return FORMQ(wholeM([1, 3], [2, 5], { cat:"dv-turn", key:"recip", view:another(VWX), start:"one", stop:"one", land:"rule", q:"Two numbers that multiply to make 1 are <b>reciprocals</b> of each other. Choose the reciprocal each time.", sig:"R" + w + n + d + u, why:() => `${EQX(`${w} × {1}/{${w}}`, "1")}, ${EQX(T2(fx(n, d, ""), "×", fx(d, n, "")), "1")}, and ${EQX(`{1}/{${u}} × ${u}`, "1")}.` }), [rowPick(`Reciprocal of ${w}`, [[XE(`{1}/{${w}}`)], [XE(`−${w}`), `${w} × ${VX(-w)} isn’t 1.`], [XE(`{${w}}/{1}`), `That is still ${w}.`]]), rowPick(`Reciprocal of ${XE(fx(n, d, ""))}`, [[XE(fx(d, n, ""))], [XE(fx(d - n, d, "")), `Those add to 1. They have to <b>multiply</b> to make 1.`], [XE(`−${fx(n, d, "")}`), "They have to multiply to make 1."]]), rowPick(`Reciprocal of ${XE(`{1}/{${u}}`)}`, [[String(u)], [XE(`{${u}}/{${u}}`), "That is 1 already."], [XE(fx(u - 1, u, "")), `Those add to 1. They have to <b>multiply</b> to make 1.`]])]);
}
function dvTurn(level){
  const q = wxA(4, "med", z => z.a[1] <= 7); if(!q) return null; const { a, f } = q, A = fA(a, "x"), Ar = `{${a[1]}}/{${tpX(a[0], "x")}}`; return CH(wholeM(a, f, { cat:"dv-turn", key:"turn", start:"one", stop:"all", help:["one"], land:"rule", q:`Which one has the same answer as ${XE(T2(A, "÷", fA(f, "")))}?`, sig:"T" + a + f, why:() => `Dividing by ${XE(fA(f, ""))} is dividing by ${f[0]}, then multiplying by ${f[1]}. That is the same as multiplying by ${XE(fx(f[1], f[0], ""))}, its reciprocal.` }), [[X3(A, "×", fx(f[1], f[0], ""))], [X3(Ar, "×", fA(f, "")), "The wrong one was turned over. Turn over the one you divide by."], [X3(A, "×", fA(f, "")), "Nothing was turned over. That makes it smaller."], [X3(Ar, "×", fx(f[1], f[0], "")), "Both were turned over. Only turn over the one you divide by."]], 4);
}
/* ---------- no working: what will be on top? ---------- */
function dvTop(level){
  const sw = level === "sweet", d = () => rnd(2, 9), n = [[`{x}/{${d()}} ÷ {x}/{${d()}}`, "n"], [`{${rnd(2, 4)}x}/{${pick([5, 7])}} ÷ {x}/{${d()}}`, "n"]], x = [[`{x}/{${d()}} ÷ ${rnd(2, 6)}`, "x"], [`{x}/{${d()}} ÷ {1}/{${d()}}`, "x"], [`{${rnd(2, 4)}x}/{${pick([5, 7])}} ÷ {2}/{3}`, "x"]], m = [[`{x^2}/{${d()}} ÷ {x}/{${d()}}`, "x"], [`{x}/{${d()}} × {x}/{${d()}}`, "xx"]], R = shuffle(sw ? [n[0], pick(x.slice(0, 2)), pick([n[1], x[2]])] : level === "mild" ? [n[0], n[1], x[0], x[2]] : [pick(n), pick(x), m[0], m[1]]); if(new Set(R.map(z => z[0])).size < R.length) return null;
  const W = { n:`a length ÷ a length is how many fit, so only a number`, x:`a length ÷ a number is still a length, so ${LX()}`, xx:`a length × a length is an area, so ${XE("x^2")}` }; return SORTQ(fitM([1, 2], [1, 6], { cat:"dv-top", key:"top", view:another(VWX), start:"same", stop:"same", help:["same"], land:"xq", keep:true, q:`No working. What will be on top of the answer? (${LX()} isn’t 0.)`, sig:"O" + R.map(z => z[0]).join(), nudge:level === "medium" ? "Is the answer a length, an area, or how many fit?" : "Is it asking how many fit, or sharing a length?", why:() => listQ(R.map(z => `${XE(z[0])}: ${/x\^2/.test(z[0]) ? `an area ÷ a length is a length, so ${LX()}` : W[z[1]]}.`)) }), R.map((z, i) => [`<b class="nR">${i + 1}.</b> ${XE(z[0])}`, z[1]]), (R.some(z => z[1] === "xx") ? ["n", "x", "xx"] : ["n", "x"]).map(k => TOPL[k]));
}
/* ---------- which calculation is it? ---------- */
function dvWhich(level){
  const sw = level === "sweet", q = wxA(3, sw ? "sweet" : "mild", z => z.a[0] < z.a[1]), z = shareZ(sw ? "sweet" : "mild"); if(!q || !z) return null; const { a, b } = q, who = pick(PEOPLE), A = fA(a, "x"), B = fA(b, "x");
  if(half(.55)){ const S = pick([[`A ribbon is ${XE(A)} metres long. ${who} cuts it into pieces that are ${XE(B)} metres long. How many pieces are there?`, "pieces"], [`A path is ${XE(A)} metres long. Each paver covers ${XE(B)} metres. How many pavers are needed?`, "pavers"], [`A jug holds ${XE(A)} litres. Each cup holds ${XE(B)} litres. How many cups does it fill?`, "cups"]]), w = divF(a, b); return CH(fitM(a, b, { cat:"dv-which", key:"which", start:"same", stop:"same", help:["same"], land:"res", q:`${S[0]} Which calculation tells you?`, sig:"Q" + a + b + S[1], why:() => `It asks how many times ${XE(B)} fits into ${XE(A)}. That is ${XE(DV(a, b))} = ${CX(w)} ${S[1]}, for any ${LX()}.` }), [[XE(DV(a, b))], [XE(DV(b, a)), "That is the wrong way round. What is being cut up?"], [X3(A, "×", B), `That would be an area.`], [X3(A, "−", B), "That takes away just one of them."]], 4); }
  const [n, d] = sw ? [1, rnd(3, 5)] : frF(3, 5, k => k > 1), a2 = z.a, A2 = fA(a2, "x"), S = pick([[`${XE(fx(n, d, ""))} of a rope is ${XE(A2)} metres long. How long is the whole rope?`], [`${who} has walked ${XE(A2)} km. That is ${XE(fx(n, d, ""))} of the track. How long is the track?`]]), v = rtF(a2[0] * d, a2[1] * n); return CH(wholeM(a2, [n, d], { cat:"dv-which", key:"which", start:sw ? "all" : "one", stop:sw ? "all" : "one", land:sw ? "all" : "name", q:`${S[0]} Which calculation tells you?`, sig:"Q" + a2 + n + d, why:() => `${XE(fx(n, d, ""))} × ? = ${XE(A2)}, so it is ${EQX(T2(A2, "÷", fx(n, d, "")), fS(v, "x"))}.` }), [[X3(A2, "÷", fx(n, d, ""))], [X3(A2, "×", fx(n, d, "")), `That finds ${XE(fx(n, d, ""))} of ${XE(A2)}. The whole is longer than that.`], [X3(fx(n, d, ""), "÷", A2), `Start with ${XE(A2)}.`], [X3(A2, "+", fx(n, d, "")), `${XE(fx(n, d, ""))} isn’t a length.`]], 4);
}

/* ---------- typed ---------- */
const slipD = (a, b, v) => { const r = v ? divF(a, b) : rtF(a[0] * b[1], a[1] * b[0]); return [[r.d, r.n, v ? "" : "x", v ? "That is the other way round: how much of the first one fits into the second." : "The wrong one was turned over."], [a[0] * b[0], a[1] * b[1], v ? "xx" : "x", "That multiplies. Turn over the one you divide by first."], [a[0] * b[0], a[1] * b[1], v ? "x" : "xx", "That multiplies. Turn over the one you divide by first."], v ? [r.n, r.d, "x", `${XE("{x}/{x}")} is 1, so no ${LX()} is left. How many fit is just a number.`] : [r.n, r.d, "", `Where did the ${LX()} go? A length ÷ a number is still a length.`], v ? [r.n, r.d, "xx", `${XE("{x}/{x}")} is 1. How many fit is just a number.`] : null, v ? null : [`{${r.d}}/{${tpX(r.n, "x")}}`, `Only turn over the one you divide <b>by</b>.`]]; };
function dvT(level){
  const q = wxA(3, "med"); if(!q) return null; const { a, b } = q; return frQ(fitM(a, b, { cat:"dv-fit", key:"T", start:"same", stop:"same", help:["same"], land:"res", q:`Work out ${XE(DV(a, b))}. (${LX()} isn’t 0.)`, sig:"t" + a + b, why:() => `${whyFit(a, b)} Or turn it over: ${XE(T2(fA(a, "x"), "×", `{${b[1]}}/{${tpX(b[0], "x")}}`))}.` }), { r:divF(a, b), v:"", no:slipD(a, b, "x"), box:{ hint:`Type it, or use the keys. ${NW("/")} makes a fraction. For a mixed number, leave a space: ${NW("2 1/3")}.` } });
}
function dvShareT(level){
  const z = until(() => ({ a:frF(3, 9, n => n > 1), n:rnd(3, 9) }), q => gcF(q.a[0], q.n) > 1 && q.a[1] * q.n <= 60); if(!z) return null; const { a, n } = z, r = rtF(a[0], a[1] * n); return frQ(wholeM(n <= 4 ? a : [2, 3], [n <= 4 ? n : 4, 1], { cat:"dv-share", key:"ST", view:n <= 4 ? VWX : another(VWX), start:"one", stop:"one", land:"one", q:`Work out ${XE(`${fA(a, "x")} ÷ ${n}`)} in simplest form.`, sig:"h" + a + n, why:() => `Dividing by ${n} is multiplying by ${XE(`{1}/{${n}}`)}: ${EQX(T2(fA(a, "x"), "×", `{1}/{${n}}`), fx(a[0], a[1] * n, "x"))}, which is ${XE(fS(r, "x"))}.` }), { r, v:"x", no:[[a[0] * n, a[1], "x", `That multiplies by ${n}. A share is smaller than ${XE(fA(a, "x"))}.`], [a[0], a[1] * n, "", `Where did the ${LX()} go?`], [a[0], a[1] + n, "x", `Multiply the bottom by ${n}. Don’t add it.`], a[0] % n === 0 ? [a[0] / n, a[1] * n, "x", `Divide the top by ${n}, or multiply the bottom by ${n}. Not both.`] : null] });
}
function dvByT(level){
  const q = wxA(4, "med", z => !(z.a[0] * z.f[1] / (z.a[1] * z.f[0]) % 1 === 0)); if(!q) return null; const { a, f } = q; return frQ(wholeM(a, f, { cat:"dv-turn", key:"BT", start:"one", stop:"one", land:"rule", q:`Work out ${X3(fA(a, "x"), "÷", fA(f, ""))}. Give your answer in simplest form.`, sig:"y" + a + f, why:() => whyTurn(a, f, "") }), { r:rtF(a[0] * f[1], a[1] * f[0]), v:"x", no:slipD(a, f, "") });
}
/* the sign and the fraction change together */
function dvTurnT(level){
  const v = half(.4) ? "x" : "", z = v ? wxA(3, "med", q => q.b[0] > 1 && q.a[0] > 1) : wxA(4, "med", q => q.a[0] > 1); if(!z) return null; const a = z.a, b = v ? z.b : z.f, A = fA(a, "x"), sol = v ? `{${b[1]}}/{${tpX(b[0], "x")}}` : fx(b[1], b[0], "");
  return MBQ((v ? fitM : wholeM)(a, b, { cat:"dv-turn", key:"TT", set:{ what:true }, start:v ? "same" : "one", stop:v ? "same" : "one", land:v ? "res" : "rule", q:"Write the division as a multiplication.", sig:"u" + a + b + v, why:() => `Turn over the one you divide by. The reciprocal of ${XE(fA(b, v))} is ${XE(sol)}, because ${EQX(T2(fA(b, v), "×", sol), "1")}.` }), [bxF({ v:"" }, { al:"The missing fraction", letters:"x", low:!!v, keys:["x", "/", "(", ")", "×", "+", "−"] })], `<span class="ansW">${XE(T2(A, "÷", fA(b, v)))} = ${XE(A)} ×</span> @0@`, ([V], [t]) => {
    if(isE(V, sol)){ if(v && /^\(?\d+\)?\/\(*\d+x\)*$/.test(String(t).replace(/\s/g, ""))) return true; const m = tidyF(V, t); return m ? { nudge:`That is right so far. ${m}` } : true; } if(isE(V, fA(b, v))) return "The ÷ has become ×, so that fraction has to be turned over."; if(v && isE(V, fx(b[1], b[0], ""))) return `The ${LX()} is turned over as well, so it goes underneath.`; if(v && isE(V, fx(b[1], b[0], "x"))) return `The ${LX()} is on top of ${XE(fA(b, "x"))}. When it is turned over, it goes underneath.`; return `What do you multiply ${XE(fA(b, v))} by to make 1?`; }, { sol:axText(sol).replace(/[()]/g, ""), solX:[sol] });
}
/* will it be more than 1, or less? */
function dvLess(level){
  const q = wxA(3, pick(["med", "spicy", "spicy"]), z => FTQ(z.a, z.b).L <= 20 && z.a[1] !== z.b[1]); if(!q) return null; const { a, b } = q, r = divF(a, b), les = r.v < 1; return FORMQ(fitM(a, b, { cat:"dv-left", key:"less", start:"same", stop:"same", help:["same"], land:"res", q:`Work out ${XE(DV(a, b))}. Say first how big it will be.`, sig:"e" + a + b, why:() => `${XE(fA(b, "x"))} is ${les ? "longer" : "shorter"} than ${XE(fA(a, "x"))}, so ${les ? "only a part of it fits: less than 1" : "more than one fits"}. ${whyFit(a, b)}` }), [rowPick("The answer will be", [["less than 1", les ? null : `Which is longer, ${XE(fA(a, "x"))} or ${XE(fA(b, "x"))}?`], ["more than 1", les ? `Which is longer, ${XE(fA(a, "x"))} or ${XE(fA(b, "x"))}?` : null]].sort(z => (z[1] ? 1 : -1))), rowF("It is", Fr_(r.v, [[1 / r.v, "That is the other way round."], [prF(a, b).v, "That multiplies them."], [Math.floor(r.v) || null, "Part of one counts as well."]], { w:"sm", frac:true, simp:true }))]);
}
function dvMissT(level){
  const sp = level === "spicy", k = pick(sp ? ["div", "by"] : ["div", "fit"]); let a, b, sol, r, v, tp, W, o; const z = until(() => ({ a:frF(sp ? 4 : 3, 9, n => sp ? n > 1 : true), n:rnd(2, 6), f:frF(3, 5, n => n > 1) }), q => gcF(q.a[0], q.n) === 1 && gcF(q.a[1], q.n) === 1 && q.a[1] * q.n <= 60); if(!z) return null; const n = z.n; a = z.a;
  if(k === "div"){ /* ☐ ÷ n = a, or ☐ ÷ f = a */ const by = sp ? z.f : [n, 1]; r = rtF(a[0] * by[0], a[1] * by[1]); v = "x"; W = `Multiplying undoes dividing: ${EQX(T2(fA(a, "x"), "×", fA(by, "")), fS(r, "x"))}.`; tp = `@0@ <span class="ansW">÷ ${XE(fA(by, ""))} = ${XE(fA(a, "x"))}</span>`; b = by; o = wholeM([r.n, r.d], [by[0], by[1]]); }
  else if(k === "fit"){ /* a ÷ ☐ = n */ r = rtF(a[0], a[1] * n); v = "x"; b = [n, 1]; W = `${n} of them fit along ${XE(fA(a, "x"))}, so each one is ${EQX(`${fA(a, "x")} ÷ ${n}`, fS(r, "x"))}.`; tp = `<span class="ansW">${XE(fA(a, "x"))} ÷</span> @0@ <span class="ansW">= ${n}</span>`; o = fitM(a, [r.n, r.d]); }
  else { /* a ÷ ☐ = c, both lengths: the answer is a number */ const f = z.f, c = rtF(a[0] * f[1], a[1] * f[0]); r = rF(f); v = ""; b = f; W = `${XE(fA(f, ""))} × ${XE(fS(c, "x"))} = ${XE(fA(a, "x"))}. A length ÷ a number is a length, so there is no ${LX()} in the box.`; tp = `<span class="ansW">${XE(fA(a, "x"))} ÷</span> @0@ <span class="ansW">= ${XE(fS(c, "x"))}</span>`; o = wholeM(a, f); }
  if(r.n === r.d) return null; const st = o.mq.kind === "fit" ? "same" : (o.mq.f[1] === 1 || o.mq.f[0] > 1) ? "one" : "all"; return frQ(Object.assign(o, { cat:"dv-miss", key:"miss", after:true, start:st, stop:st, land:o.mq.kind === "fit" ? "res" : o.mq.f[1] === 1 ? "one" : "name", q:"What is missing?", sig:"m" + a + b + k, why:() => W }), { r, v, no:[k === "div" ? [a[0] * b[1], a[1] * b[0], "x", "That divides again. What was there before it was divided?"] : k === "fit" ? [a[0] * n, a[1], "x", `Then only ${XE(fx(1, n * n, ""))} of one would fit.`] : [r.d, r.n, "", "That is upside down. Multiply back to check."], [r.n, r.d, v ? "" : "x", v ? `It has to be a length, so it needs an ${LX()}.` : `Then the answer would have no ${LX()}.`]], box:{ letters:"x" } }, tp);
}
/* an area and one side */
function dvSideT(level, xy){
  const v = xy == null ? level === "spicy" ? "xy" : "xx" : xy ? "xy" : "xx", y = v === "xy" ? "y" : "x", q = wxA(2, "spicy", z => z.kind === "side" && prF(z.a, z.b).d > 2); if(!q) return null; const { a, b } = q, T = prF(a, b);
  return frQ(sideM(a, b, v, { cat:"dv-side", key:"side", start:"a", stop:"strip", land:"sd", after:level === "spicy", q:half() ? `A rectangle has an area of ${XE(fS(T, v))}. It is ${XE(fA(a, "x"))} wide. How high is it?` : `Work out ${X3(fS(T, v), "÷", fA(a, "x"))}.`, sig:"d" + a + b + v, why:() => `${EQX(T2(fS(T, v), "÷", fA(a, "x")), T2(fS(T, v), "×", `{${a[1]}}/{${tpX(a[0], "x")}}`))}. ${EQX(T2(VSX[v], "÷", "x"), y)}, so it is ${XE(fA(b, y))}. Check: ${EQX(T2(fA(a, "x"), "×", fA(b, y)), fS(T, v))}.` }), { r:rF(b), v:y, no:[[b[0], b[1], "", `An area ÷ a length is a length, so there is still a letter on top.`], [b[0], b[1], v, "That is an area. A side is a length."], [T.n * a[0], T.d * a[1], v === "xx" ? "x" : v, "That multiplies. Turn over the one you divide by first."], v === "xy" ? [b[0], b[1], "x", `${EQX("xy ÷ x", "y")}.`] : null], box:{ letters:v === "xy" ? "xy" : "x", keys:[...(v === "xy" ? "xy" : "x"), "/", "²", "(", ")", "×", "+", "−"] } });
}
/* multiply back */
function dvChk(level){
  const q = wxA(4, "med"); if(!q) return null; const { a, f } = q, r = rtF(a[0] * f[1], a[1] * f[0]), ok = half(), w = ok ? r : rtF(a[0] * f[0], a[1] * f[1]), bk = rtF(w.n * f[0], w.d * f[1]), who = pick(PEOPLE); if(!ok && (near(w.v, r.v) || bk.d > 60)) return null;
  return FORMQ(wholeM(a, f, { cat:"dv-num", key:"chk", start:"one", stop:"one", land:"name", q:`${who} writes ${EQX(T2(fA(a, "x"), "÷", fA(f, "")), fS(w, "x"))}. Check it by multiplying back.`, sig:"c" + a + f + ok, why:() => `${EQX(T2(fS(w, "x"), "×", fA(f, "")), fS(bk, "x"))}. ${ok ? `That is what was divided, so ${who} is right.` : `It should be ${XE(fA(a, "x"))}, so it is wrong. ${who} didn’t turn over ${XE(fA(f, ""))}. The answer is ${XE(fS(r, "x"))}.`}` }), [rowPick("Multiply", [[X3(fS(w, "x"), "×", fA(f, ""))], [X3(fS(w, "x"), "×", fA(a, "x")), "Multiply the answer by the number you divided by."], [X3(fA(a, "x"), "×", fA(f, "")), "Start with the answer."]]), rowPick("That makes", optF(bk, "x", [[a[0] * (ok ? f[1] : 1), a[1] * (ok ? f[0] : 1), "x", "Multiply the tops, and multiply the bottoms."], [w.n * f[1], w.d * f[0], "x", "That divides again."], [bk.n, bk.d * 2, "x", "Multiply the tops, and multiply the bottoms."]]).slice(0, 3)), rowPick(`So ${who} is`, ok ? [["right"], ["wrong", `It makes ${XE(fA(a, "x"))} again.`]] : [["wrong"], ["right", `It should make ${XE(fA(a, "x"))}.`]], [0, 1])]);
}
const BIGD = [[[14, 15], [21, 10]], [[9, 16], [15, 8]], [[8, 25], [16, 15]], [[12, 35], [18, 7]], [[21, 40], [35, 16]], [[25, 36], [20, 9]], [[27, 32], [9, 8]], [[16, 45], [20, 9]], [[5, 6], [10, 9]], [[4, 9], [8, 15]], [[14, 25], [21, 20]]];
function dvBigT(level){
  const [a, b] = pick(BIGD), v = pick(["x", ""]), r = divF(a, b), rc = v ? `{${b[1]}}/{${tpX(b[0], "x")}}` : fx(b[1], b[0], ""), c1 = gcF(a[0], b[0]), c2 = gcF(a[1], b[1]);
  const W = () => `Turn it over: ${XE(T2(fA(a, "x"), "×", rc))}. ${c1 > 1 ? `${c1} goes into ${a[0]} and ${b[0]}. ` : ""}${c2 > 1 ? `${c2} goes into ${a[1]} and ${b[1]}. ` : ""}${v ? `${XE("{x}/{x}")} is 1. ` : ""}That leaves ${v ? CX(r) : XE(fS(r, "x"))}.`, sg = "b" + a + b + v, q = `Work out ${XE(T2(fA(a, "x"), "÷", fA(b, v)))} in simplest form.${v ? ` (${LX()} isn’t 0.)` : ""}`, o = { cat:"dv-turn", key:"big", view:another(VWX), after:true, set:{ what:true }, q, sig:sg, why:W };
  return frQ(v ? fitM([1, 3], [1, 2], Object.assign(o, { land:"res" })) : wholeM([1, 3], [2, 5], Object.assign(o, { land:"rule" })), { r, v:v ? "" : "x", no:slipD(a, b, v), box:{ letters:"x" } });
}
/* more than one bar */
function dvImpT(level){
  const q = wxA(4, "spicy"); if(!q) return null; const { a, f } = q, r = rtF(a[0] * f[1], a[1] * f[0]), S = pick([[`${XE(mxS(rF(f)))} identical bars are ${XE(fA(a, "x"))} metres long altogether. How long is one bar?`], [`A tap fills ${XE(fA(a, "x"))} litres in ${XE(mxS(rF(f)))} minutes. How much does it fill in 1 minute?`]]);
  return frQ(wholeM(a, f, { cat:"dv-whole", key:"imp", after:true, land:"name", q:`${S[0]} Give your answer in simplest form.`, sig:"i" + a + f, why:() => `${XE(mxS(rF(f)))} is ${XE(fA(f, ""))}. ${whyTurn(a, f, "")}` }), { r, v:"x", no:slipD(a, f, "") });
}
/* both ways round */
function dvPairT(level){
  const q = wxA(3, "med", z => z.a[1] !== z.b[1]); if(!q) return null; const { a, b } = q, r = divF(a, b), w = rtF(r.d, r.n); return frQ2(fitM(a, b, { cat:"dv-turn", key:"pair", after:true, set:{ what:true }, land:"res", q:`Work out both. (${LX()} isn’t 0.)`, sig:"2" + a + b, why:() => `${whyFit(a, b)} The other way round, it is ${XE(fS(w, ""))}. The two answers are reciprocals: they multiply to make 1.` }), [{ al:"The first answer", r, v:"", no:slipD(a, b, "x") }, { al:"The second answer", r:w, v:"", no:slipD(b, a, "x") }], `<span class="ansW">${XE(DV(a, b))} =</span> @0@|<span class="ansW">${XE(DV(b, a))} =</span> @1@`);
}
function dvMake(level){
  const r = pick([rtF(4, 1), rtF(3, 2), rtF(6, 1), rtF(5, 2), rtF(2, 3), rtF(3, 4), rtF(5, 1)]), S = r.d === 1 ? [[1, 2], [1, 2 * r.n]] : [[1, r.d === 2 ? 2 : r.d], [1, r.n]], T = CX(r), lin = A => A.L.length === 1 && near(A.v({ x:2 }), 2 * A.v({ x:1 })) && near(A.v({ x:3 }), 3 * A.v({ x:1 }));
  return MBQ(fitM(S[0], S[1], { cat:"dv-make", key:"make", after:true, land:"res", q:`Write a division with an answer of ${T}. Each fraction needs an ${LX()} on top, and a number bigger than 1 underneath.`, sig:"K" + r.n + "/" + r.d, why:() => `Choose the piece you divide by first, then make the other one ${r.v < 1 ? `${T} of that` : `${T} times as long`}. One way is ${EQX(DV(S[0], S[1]), mxS(r))}.` }), [bxF({ v:"x" }, { al:"The first fraction", sm:true }), bxF({ v:"x" }, { al:"The second fraction", sm:true })], `@0@ <span class="ansW">÷</span> @1@ <span class="ansW">= ${T}</span>`, (V, tx) => {
    if(V.some(A => !A.L.length)) return { nudge:`Each one needs an ${LX()} on top.` }; if(V.some(A => !lin(A))) return { nudge:`Each one needs just one ${LX()}, on top.` }; if(tx.some(t => !/\//.test(t))) return { nudge:"Each one needs a number bigger than 1 underneath." };
    const g = V[0].v({ x:1 }) / V[1].v({ x:1 }); if(near(g, r.v)) return true; if(near(g, 1 / r.v)) return "That is the other way round."; const q = rat1(g); return `Yours has an answer of ${CX(rtF(q.n, q.d))}.`; }, { sol:S.map(q => axText(fA(q, "x"))), solX:S.map(q => fA(q, "x")) });
}
function dvStoryT(level){
  if(half()){ const q = wxA(3, "med", z => FTQ(z.a, z.b).L <= 24); if(!q) return null; const { a, b } = q, who = pick(PEOPLE), S = pick([`A plank is ${XE(fA(a, "x"))} metres long. ${who} needs pieces that are ${XE(fA(b, "x"))} metres long. How many pieces is that, counting a part of a piece as a fraction?`, `A tank has ${XE(fA(a, "x"))} litres in it. A bucket holds ${XE(fA(b, "x"))} litres. How many buckets will the water fill? Count part of a bucket as a fraction.`]); return frQ(fitM(a, b, { cat:"dv-which", key:"story", after:true, land:"res", q:S, sig:"s" + a + b, why:() => `It asks how many times ${XE(fA(b, "x"))} fits: ${XE(DV(a, b))}. ${whyFit(a, b)}` }), { r:divF(a, b), v:"", no:slipD(a, b, "x"), box:{ letters:"x" } }); }
  const q = wxA(4, "med"); if(!q) return null; const { a, f } = q, who = pick(PEOPLE), S = pick([`${who} has painted ${XE(fA(a, "x"))} metres of a fence. That is ${XE(fA(f, ""))} of it. How long is the fence?`, `${XE(fA(f, ""))} of a tank is ${XE(fA(a, "x"))} litres. How much does the whole tank hold?`]); return frQ(wholeM(a, f, { cat:"dv-which", key:"story", after:true, land:"name", q:`${S} Give your answer in simplest form.`, sig:"s" + a + f, why:() => `${XE(fA(f, ""))} × ? = ${XE(fA(a, "x"))}, so divide. ${whyTurn(a, f, "")}` }), { r:rtF(a[0] * f[1], a[1] * f[0]), v:"x", no:slipD(a, f, "") });
}
function dvWhen(level){
  const [n, d] = frF(2, 5), k = until(() => rnd(2, 5), z => gcF(z, n) === 1), t = rnd(1, 3), r = rtF(t * k * d, n); return NUMQ(wholeM([n, d], [k, 1], { cat:"dv-x", key:"when", after:true, calc:false, land:"one", q:`${XE(`${fx(n, d, "x")} ÷ ${k}`)} is ${t}. What is ${LX()}?`, sig:"w" + n + d + k + t, why:() => `${EQX(`${fx(n, d, "x")} ÷ ${k}`, fx(n, d * k, "x"))}. If that is ${t}, then ${LX()} is ${nbH(`${t} × ${d * k}${n === 1 ? "" : ` ÷ ${n}`}`)} = ${CX(r)}.` }), [Fr_(r.v, [[t * d / (n * k), `Work backwards: before dividing by ${k}, it was ${t * k}.`], [t * k * n / d, `${XE(fx(n, d, "x"))} is ${t * k}. So what is ${LX()}?`], [t * k, `That is ${XE(fx(n, d, "x"))}, not ${LX()}.`]], { al:"What x is", w:"sm", frac:true })], `<span class="ansW">${LX()} =</span> @0@`);
}
function dvLine(level){
  const z = until(() => ({ a:frF(3, 8, n => n > 1), f:frF(3, 8, n => n > 1) }), q => { const N = q.a[0] * q.f[1], D = q.a[1] * q.f[0]; return gcF(N, D) > 1 && D <= 48 && rtF(N, D).d > 1 && q.a[1] !== q.f[1]; }); if(!z) return null; const { a, f } = z, N = a[0] * f[1], D = a[1] * f[0], g = gcF(N, D), k = rnd(0, 2), r = rtF(N, D), who = pick(PEOPLE), A = tpX(a[0], "x");
  const L = k === 0 ? [T2(`{${a[1]}}/{${A}}`, "×", fA(f, "")), `{${a[1] * f[0]}}/{${tpX(a[0] * f[1], "x")}}`, (q => `{${q.n}}/{${tpX(q.d, "x")}}`)(rtF(a[1] * f[0], a[0] * f[1]))] : k === 1 ? [T2(fA(a, "x"), "×", fx(f[1], f[0], "")), fx(N, D, ""), fS(r, "")] : [T2(fA(a, "x"), "×", fx(f[1], f[0], "")), fx(N, D, "x"), fx(N, D / g, "x")], W = ["Line 1 turns over the wrong one. Turn over the one you divide by.", `Line 2 has lost the ${LX()}.`, `In line 3, only the bottom was divided by ${g}. Divide the top as well.`], opt = i => [`Line ${i + 1}`, i === k ? null : i < k ? `Line ${i + 1} is right.` : "It was wrong before that. Look for the <b>first</b> mistake."];
  const it = CH(wholeM([1, 3], [2, 5], { cat:"dv-mis", key:"line", view:another(VWX), after:true, land:"rule", row:true, q:`${who} works out ${X3(fA(a, "x"), "÷", fA(f, ""))}.${WLN(L.map(z2 => `= ${XE(z2)}`))}Which line has the first mistake?`, sig:"n" + a + f + k, why:() => `${W[k]} It should be ${EQX(T2(fA(a, "x"), "×", fx(f[1], f[0], "")), fx(N, D, "x"))}, which is ${XE(fS(r, "x"))}.` }), [opt(k)].concat([0, 1, 2].filter(i => i !== k).map(opt)), 3); it.steps[0].opts.sort((p, q) => plainT(p.h) < plainT(q.h) ? -1 : 1); return it;
}
function dvAsn(level){
  const a = [1, rnd(2, 4)], b = [1, a[1] * rnd(2, 3)], c = [1, a[1] + 1], n = rnd(2, 5), A = fA(a, "x"), B = fA(b, "x"), C = fA(c, "x"), w = b[1] / a[1], [p, q] = frF(3, 5, k => k > 1), B4 = [
    [`${EQX(T2(A, "÷", B), String(w))}.`, "a", `Both lengths stretch together, so ${w} always fit.`], [`${XE(`${A} ÷ ${n}`)} is less than ${XE(A)}.`, "a", `Each share is only a part of ${XE(A)}.`], [`${X3(A, "÷", fx(p, q, ""))} is more than ${XE(A)}.`, "a", `${XE(A)} is only a part of the whole, so the whole is longer.`], [`${X3(A, "÷", C)} is more than 1.`, "a", `${XE(A)} is longer than ${XE(C)}, whatever ${LX()} is.`],
    [`${XE(`${A} ÷ ${n}`)} is a whole number.`, "s", `It is when ${XV(a[1] * n)}, but not when ${XV(1)}.`], [`${XE(`${A} ÷ ${n}`)} is less than 1.`, "s", `Only when ${LX()} is less than ${a[1] * n}.`],
    [`The answer to ${X3(A, "÷", B)} gets bigger when ${LX()} gets bigger.`, "n", `It is always ${w}.`], [`${EQX(T2(A, "÷", B), T2(B, "÷", A))}.`, "n", `One is ${w}, and the other is ${XE(`{1}/{${w}}`)}.`], [`${EQX(`${A} ÷ ${n}`, fx(1, a[1] * n, ""))}.`, "s", `Only when ${XV(1)}. The ${LX()} is still there.`]];
  return asnQ(wxM(5, { kind:"asn", st:"divMore", a:[1, 2], b:[1, 3], f:[1, 2] }, { cat:"dv-asn", key:"asn", after:true, land:"judge", view:another(VWX), q:`${LX()} is any number more than 0. Is it always, sometimes or never true?` }), B4, 3);
}
const DV_MIS = {
  keep:l => { const q = wxA(3, l === "sweet" ? "sweet" : "mild", z => z.a[0] < z.a[1]), { a, b } = q, w = divF(a, b).n; return { q:`“${EQX(DV(a, b), tpX(w, "x"))}.”`, L:[[`The answer is how many fit, so there is no ${LX()}`], [`It should be ${XE(tpX(w, "xx"))}`, `That would be for ×. ${XE("{x}/{x}")} is 1.`], ["The second one is too big to fit", `${XE(fA(b, "x"))} is shorter than ${XE(fA(a, "x"))}.`]], w:`${w} of them fit, however long ${LX()} is. ${EQX("x ÷ x", "1")}.`, o:fitM(a, b, { start:"same", stop:"same", help:["same"], land:"xq", sig:"keep" + a + b }) }; },
  lost:l => { const { a, n } = shareZ(l === "sweet" ? "sweet" : "mild"), r = rtF(a[0], a[1] * n); return { q:`“${EQX(`${fA(a, "x")} ÷ ${n}`, fS(r, ""))}.”`, L:[[`The ${LX()} was left out`], [`The bottom should be ${a[1] + n}`, `${a[1]} is multiplied by ${n}.`], [`A length ÷ a number is just a number`, `A share of a length is still a length.`]], w:`${XE(fA(a, "x"))} is shared between ${n}, and each share is a length: ${XE(fS(r, "x"))}.`, o:wholeM(a, [n, 1], { start:"one", stop:"one", land:"one", sig:"lost" + a + n }) }; },
  times:l => { const { a, n } = shareZ("sweet"); return { q:`“${EQX(`${fA(a, "x")} ÷ ${n}`, fx(n * a[0], a[1], "x"))}.”`, L:[[`The top was multiplied by ${n}. The bottom should be`], [`The ${LX()} should be left out`, "A share of a length is still a length."], [`They should have added ${n}`, "Nothing is added. It is shared."]], w:`${XE(fx(n * a[0], a[1], "x"))} is ${n} lots of ${XE(fA(a, "x"))}. Each share is ${XE(fS(rtF(a[0], a[1] * n), "x"))}.`, o:wholeM(a, [n, 1], { start:"one", stop:"one", land:"one", sig:"times" + a + n }) }; },
  wrong1:l => { const q = wxA(4, "med", z => z.a[1] <= 7), { a, f } = q, r = rtF(a[0] * f[1], a[1] * f[0]); return { q:`“${EQX(T2(fA(a, "x"), "÷", fA(f, "")), T2(`{${a[1]}}/{${tpX(a[0], "x")}}`, "×", fA(f, "")))}.”`, L:[["The wrong one was turned over"], ["Both should be turned over", "Only turn over the one you divide by."], ["The ÷ should stay as ÷", "It can change to ×, if the right one is turned over."]], w:`Turn over the one you divide <b>by</b>: ${XE(T2(fA(a, "x"), "×", fx(f[1], f[0], "")))}, which is ${XE(fS(r, "x"))}.`, o:wholeM(a, f, { start:"one", stop:"one", land:"rule", sig:"w1" + a + f }) }; },
  bit:l => { const q = wxA(3, "med", z => { const Z = FTQ(z.a, z.b); return z.a[0] < z.a[1] && Z.L <= 15 && Z.N / Z.M < 3; }), { a, b } = q, { L, N, M } = FTQ(a, b), w = Math.floor(N / M), e = rtF(N % M, L), v = divF(a, b); return { q:`“${XE(fA(b, "x"))} fits ${w === 1 ? "once" : `${w} times`} along ${XE(fA(a, "x"))}, and ${XE(fS(e, "x"))} is left over. So it is ${XE(`${w}{${e.n}}/{${e.d}}`)}.”`, L:[["The bit left over should be a fraction of one piece"], ["The bit left over shouldn’t count", "Part of a piece counts as well."], [`${XE(fS(e, "x"))} isn’t what is left`, `It is: ${sumU(N % M, "part")} of ${XE(fx(1, L, "x"))}.`]], w:`${XE(fS(e, "x"))} is ${XE(fS(rtF(N % M, M), ""))} of ${XE(fA(b, "x"))}, so it is ${CX(v)}.`, o:fitM(a, b, { start:"same", stop:"same", help:["same"], land:"res", sig:"bit" + a + b }) }; },
  noflip:l => { const q = wxA(4, "med", z => z.a[1] <= 7), { a, f } = q, r = rtF(a[0] * f[1], a[1] * f[0]), w = rtF(a[0] * f[0], a[1] * f[1]); return { q:`“${EQX(T2(fA(a, "x"), "÷", fA(f, "")), fS(w, "x"))}.”`, L:[["They multiplied, but didn’t turn anything over"], [`The ${LX()} should be left out`, "A length ÷ a number is still a length."], [`${XE(fA(a, "x"))} should be turned over`, "Turn over the one you divide by."]], w:`${XE(fS(w, "x"))} is less than ${XE(fA(a, "x"))}. But ${XE(fA(a, "x"))} is only ${XE(fA(f, ""))} of the whole, so the answer has to be bigger. It is ${XE(fS(r, "x"))}.`, o:wholeM(a, f, { start:"one", stop:"one", land:"rule", sig:"nf" + a + f }) }; }
};
const dvMis = misQ("dv-mis", DV_MIS, { sweet:["keep", "lost", "times"], mild:["keep", "bit", "wrong1", "times"], medium:["wrong1", "noflip", "bit"], spicy:["noflip", "bit", "wrong1"] });
/* =====================================================================
   ALL FOUR (af) — the same two amounts can be added, taken away,
   multiplied and divided. Which one is it, what will be on top, and what
   comes first? From tab 5 of Where Did the x Go?
   ===================================================================== */
const fourM = (a, b, o) => wxM(5, { kind:"four", a, b }, o), mixM = (q, o) => wxM(5, { kind:"mix", form:q.form, a:q.a, f:q.f, b:q.b }, o), adF = (a, b) => rAdd(rF(a), rF(b)), suF = (a, b) => rSub(rF(a), rF(b)), PSW = WXE.P4.sweet, PMI = WXE.P4.mild;
const AB = (a, s, b) => T2(fA(a, "x"), s, fA(b, "x")), partsOf = (a, b) => { const { L, N, M } = FTQ(a, b); return [fx(N, L, "x"), fx(M, L, "x"), L, N, M]; };
const whyOp = (a, b, s) => { const [p, q, L, N, M] = partsOf(a, b); if(s === "+") return `Cut both into the same parts: ${EQX(T2(p, "+", q), fx(N + M, L, "x"))}${gcF(N + M, L) > 1 ? `, or ${XE(fS(adF(a, b), "x"))}` : ""}.`; if(s === "−") return `Cut both into the same parts: ${EQX(T2(p, "−", q), fx(N - M, L, "x"))}${gcF(N - M, L) > 1 ? `, or ${XE(fS(suF(a, b), "x"))}` : ""}.`; if(s === "×") return `Multiply the tops, and multiply the bottoms: ${XE(fx(NNF(a, b), DDF(a, b), "xx"))}${gcF(NNF(a, b), DDF(a, b)) > 1 ? `, or ${XE(fS(prF(a, b), "xx"))}` : ""}.`; return `${N} parts ÷ ${M} parts is ${CX(divF(a, b))}.`; };
const optOp = (a, b, s) => { const S = adF(a, b), D = suF(a, b), P = prF(a, b), Q = divF(a, b), [, , L] = partsOf(a, b), tb = [a[0] + b[0], a[1] + b[1], "x", `The pieces are different sizes. Cut both into pieces of ${XE(fx(1, L, "x"))} first.`]; return (s === "+" ? optF(S, "x", [tb, [S.n, S.d, "xx", "Two lengths end to end make a length, not an area."], [P.n, P.d, "xx", "That multiplies them."]]) : s === "−" ? optF(D, "x", [[S.n, S.d, "x", "That adds them."], [D.n, D.d, "", `Where did the ${LX()} go?`], [1, L + 1, "x", "Cut both into the same parts, then count."]]) : s === "×" ? optF(P, "xx", [[P.n, P.d, "x", `${XE("x × x")} is ${XE("x^2")}.`], [S.n, S.d, "x", "That adds them."], [NNF(a, b), a[1] + b[1], "xx", `The bottoms are multiplied: ${nbH(`${a[1]} × ${b[1]}`)}.`]]) : optF(Q, "", [[Q.n, Q.d, "x", "How many fit is just a number."], [Q.d, Q.n, "", "That is the other way round."], [P.n, P.d, "xx", "That multiplies them."]])).slice(0, 3); };
/* the same four in one line each: the parts, then the answer */
const whyEq = (a, b, s) => { const [p, q, L, N, M] = partsOf(a, b), eq3 = (l, m, r) => plainT(XE(m)).trim() === plainT(XE(r)).trim() ? EQX(l, r) : `${EQX(l, m)} <span class="nb">= ${XE(r)}</span>`; return s === "+" ? eq3(T2(p, "+", q), fx(N + M, L, "x"), fS(adF(a, b), "x")) : s === "−" ? eq3(T2(p, "−", q), fx(N - M, L, "x"), fS(suF(a, b), "x")) : s === "×" ? eq3(AB(a, "×", b), fx(NNF(a, b), DDF(a, b), "xx"), fS(prF(a, b), "xx")) : `<span class="nb">${N} parts ÷ ${M} parts = ${CX(divF(a, b))}</span>`; };
function afFour(level){
  const sw = level === "sweet", [a, b] = pick(sw ? PSW : PMI), O = sw ? ["+", "×"] : ["+", "−", "×", "÷"]; if(level === "sweet" || level === "mild") return FORMQ(fourM(a, b, { cat:"af-four", key:"four", start:"add", stop:"add", land:sw ? "mul" : "div", q:sw ? `The same two lengths, two ways.` : `The same two lengths, four ways.`, sig:"4" + a + b, why:() => sw ? O.map(s => `<span class="kL">${whyOp(a, b, s)}</span>`).join("") : `<span class="k4">${O.map(s => `<span>${whyEq(a, b, s)}</span>`).join("")}</span>` }), O.map(s => rowPick(`<span class="opL">${XE(AB(a, s, b))} =</span>`, optOp(a, b, s))));
  const s1 = pick(["+", "−"]), s2 = pick(["×", "÷"]), R = { "+":[adF(a, b), "x"], "−":[suF(a, b), "x"], "×":[prF(a, b), "xx"], "÷":[divF(a, b), ""] }, no = s => { const S = R["+"][0], D = R["−"][0], P = R["×"][0], Q = R["÷"][0]; return s === "+" ? [[a[0] + b[0], a[1] + b[1], "x", "The bottoms aren’t added. Cut both into the same parts first."], [D.n, D.d, "x", "That takes one away."], [S.n, S.d, "xx", "Adding two lengths makes a length."], [P.n, P.d, "xx", "That multiplies."]] : s === "−" ? [[S.n, S.d, "x", "That adds them."], [D.n, D.d, "", `Where did the ${LX()} go?`]] : s === "×" ? slipM(a, b, "xx") : slipD(a, b, "x"); };
  return frQ2(fourM(a, b, { cat:"af-four", key:"four", start:"add", stop:"add", land:s2 === "×" ? "mul" : "div", q:`The same two lengths, two ways. Give each answer in simplest form.${s2 === "÷" ? ` (${LX()} isn’t 0.)` : ""}`, sig:"4" + a + b + s1 + s2, why:() => `<span class="kL">${whyOp(a, b, s1)}</span><span class="kL">${whyOp(a, b, s2)}</span>` }), [s1, s2].map((s, i) => ({ al:i ? "The second answer" : "The first answer", r:R[s][0], v:R[s][1], no:no(s) })), `<span class="ansW">${XE(AB(a, s1, b))} =</span> @0@|<span class="ansW">${XE(AB(a, s2, b))} =</span> @1@`);
}
/* what will be on top? */
function afTop(level){
  const d = () => rnd(2, 9), t = () => half(level === "sweet" ? 1 : .5) ? `{x}/{${d()}}` : `{${rnd(2, 4)}x}/{${pick([5, 7])}}`, P = { x1:[`${t()} + ${t()}`, "x", `two lengths end to end, so ${LX()}`], x2:[`${rnd(2, 5)} × ${t()}`, "x", `lots of a length, so ${LX()}`], x3:[`${t()} ÷ ${rnd(2, 6)}`, "x", `a share of a length, so ${LX()}`], x4:[`{2}/{3} × ${t()}`, "x", `a part of a length, so ${LX()}`], xx:[`${t()} × ${t()}`, "xx", `a length × a length, so ${XE("x^2")}`], n:[`${t()} ÷ ${t()}`, "n", `how many fit, so only a number`] }, K = shuffle(level === "sweet" ? ["x1", "xx", "n"] : ["xx", "n", ...shuffle(["x1", "x2", "x3", "x4"]).slice(0, 2)]), R = K.map(k => P[k]);
  const [a, b] = pick(PSW); return SORTQ(fourM(a, b, { cat:"af-top", key:"top", view:another(VWX), start:"add", stop:"add", land:"div", keep:true, q:`No working. What will be on top of the answer? (${LX()} isn’t 0.)`, sig:"T" + R.map(z => z[0]).join(), nudge:"Is it a length, an area, or how many fit?", why:() => listQ(R.map(z => `${XE(z[0])}: ${z[2]}.`)) }), R.map((z, i) => [`<b class="nR">${i + 1}.</b> ${XE(z[0])}`, z[1]]), ["n", "x", "xx"].map(k => TOPL[k]));
}
/* which ones need the same bottoms first? */
function afSameP(level){
  const p = () => { const a = rnd(2, 5), b = until(() => rnd(2, 7), z => z !== a); return [a, b]; }, [a, b] = p(), [c, d] = p(), [e, f] = p(), g = rnd(5, 9), n = rnd(2, 5), top = k => level === "sweet" || k < 4 ? "x" : "2x", G = [[`{x}/{${a}} + {x}/{${b}}`, true], [`{${top(c)}}/{${c}} − {x}/{${d}}`, true]], W = [[`{x}/{${e}} × {x}/{${f}}`, "For ×, just multiply the tops and multiply the bottoms."], [`{2x}/{${g}} + {x}/{${g}}`, "Those bottoms are the same already."], [`{x}/{${f}} ÷ ${n}`, `Dividing by ${n} just makes each piece smaller.`], [`{2}/{3} × {x}/{${d}}`, "For ×, just multiply the tops and multiply the bottoms."]], C = shuffle(G.map(z => ({ h:XE(z[0]), ok:true })).concat(shuffle(W).slice(0, 3).map(z => ({ h:XE(z[0]), ok:false, why:z[1] })))); if(new Set(C.map(z => plainT(z.h))).size < 5) return null;
  return BDQ(fourM([1, 2], [1, 3], { cat:"af-same", key:"same", view:another(VWX), start:"add", stop:"add", land:"same2", q:"Choose every one where you <b>have to</b> make the bottoms (denominators) the same first.", sig:"S" + C.map(z => plainT(z.h)).join(), why:() => `You can only count pieces together when they are the same size. So + and − need the same bottoms, and × never does.` }), { mode:"many", L:C });
}
/* which sign? */
function afGap(level){
  const [a, b] = pick(level === "sweet" ? PSW : PMI), R = { "+":fS(adF(a, b), "x"), "−":fS(suF(a, b), "x"), "×":fS(prF(a, b), "xx"), "÷":mxS(divF(a, b)) }, K = shuffle(["+", "−", "×", "÷"]).slice(0, level === "sweet" ? 3 : 4); if(R["+"] === R["−"] || suF(a, b).n === 0) return null;
  return SORTQ(fourM(a, b, { cat:"af-gap", key:"gap", start:"add", stop:"add", land:"div", keep:true, q:"Which sign goes in the box? Look at what is on top of each answer first.", sig:"G" + a + b + K.join(""), nudge:`${XE("x^2")}: multiplied. No ${LX()}: divided.`, why:() => `Only × makes ${XE("x^2")}, and only ÷ leaves no ${LX()}. The other two are lengths: + makes it longer than ${XE(fA(a, "x"))}, and − makes it shorter.` }), K.map((s, i) => [`<b class="nR">${i + 1}.</b> <span class="nb">${XE(fA(a, "x"))} ${GAPI} ${XE(fA(b, "x"))} = ${XE(R[s])}</span>`, s]), ["+", "−", "×", "÷"].map(s => [s, s]));
}
/* a story: which calculation? */
function afWhich(level){
  const [a, b] = pick(level === "sweet" ? PSW : PMI), A = XE(fA(a, "x")), B = XE(fA(b, "x")), who = pick(PEOPLE), s = pick(["+", "−", "×", "÷"]), Q = { "+":[`One plank is ${A} metres long. Another is ${B} metres long. They are laid end to end. How long is that altogether?`, `A bag has ${A} kg of sand in it. ${who} adds another ${B} kg. How much sand is in it now?`], "−":[`A rope is ${A} metres long. ${who} cuts off ${B} metres. How much is left?`, `${who} has ${A} litres of juice, and drinks ${B} litres. How much is left?`], "×":[`A rectangle is ${A} metres long and ${B} metres wide. What is its area?`, `A garden bed is ${A} metres by ${B} metres. What area does it cover?`], "÷":[`A ribbon is ${A} metres long. How many pieces that are ${B} metres long can be cut from it?`, `A jug holds ${A} litres. A cup holds ${B} litres. How many cups does the jug fill?`] }, W = { "+":"That puts them together.", "−":"That takes one away.", "×":"That is for an area.", "÷":"That is how many fit." }, R = { "+":[adF(a, b), "x"], "−":[suF(a, b), "x"], "×":[prF(a, b), "xx"], "÷":[divF(a, b), ""] }[s], st = { "+":"add", "−":"sub", "×":"mul", "÷":"div" }[s];
  return CH(fourM(a, b, { cat:"af-which", key:"which", after:true, land:st, q:`${pick(Q[s])} Which calculation tells you?`, sig:"W" + a + b + s, why:() => `${{ "+":"The two lengths or amounts are put together", "−":"Some is taken away", "×":"An area is one side times the other", "÷":`It asks how many times ${B} fits` }[s]}: ${XE(AB(a, s, b))}, which is ${CXs(...R)}.` }), [[XE(AB(a, s, b))]].concat(["+", "−", "×", "÷"].filter(z => z !== s).map(z => [XE(AB(a, z, b)), W[z]])), 4);
}
/* ---------- two operations ---------- */
const mixT = (q) => q.form === 3 ? `${fA(q.f, "")} × (${fA(q.a, "x")} + ${fA(q.b, "x")})` : `${fA(q.a, "x")} ${q.form === 1 ? "+" : "−"} ${fA(q.f, "")} × ${fA(q.b, "x")}`;
const whyMix = (q, R) => { const s = q.form === 1 ? "+" : "−"; if(q.form === 3) return `Brackets first: ${EQX(AB(q.a, "+", q.b), fS(R.s, "x"))}. Then ${EQX(T2(fA(q.f, ""), "×", fS(R.s, "x")), fS(R.v, "x"))}.`; const { L, N, M } = FTQ(q.a, [R.p.n, R.p.d]); return `Multiply first: ${EQX(T2(fA(q.f, ""), "×", fA(q.b, "x")), fS(R.p, "x"))}. Then ${EQX(T2(fA(q.a, "x"), s, fS(R.p, "x")), T2(fx(N, L, "x"), s, fx(M, L, "x")))}, which is ${XE(fS(R.v, "x"))}.`; };
function afTwo(level){
  const q = wxA(5, "med", z => z.form < 3); if(!q) return null; const R = WXE.mixR(q), s = q.form === 1 ? "+" : "−", G1 = T2(fA(q.f, ""), "×", fA(q.b, "x")), lr = rM(q.form === 1 ? rAdd(R.a, R.f) : rSub(R.a, R.f), R.b), o = { cat:"af-two", key:"two", start:"first", stop:level === "mild" ? "first" : "prod", help:level === "mild" ? null : ["first"], land:"res", q:`Work out ${XE(mixT(q))}${level === "mild" ? "" : " in simplest form"}.`, sig:"2" + JSON.stringify(q), why:() => whyMix(q, R) };
  if(level === "mild") return FORMQ(mixM(q, o), [rowPick("What comes first?", [[XE(G1)], [X3(fA(q.a, "x"), s, fA(q.f, "")), `× comes before ${s}. ${XE(fA(q.f, ""))} says how much of ${XE(fA(q.b, "x"))} to take.`]]), rowPick("That is", optF(R.p, "x", [[q.f[0] + q.b[0], q.f[1] + q.b[1], "x", "That adds the tops and the bottoms."], [R.p.n, R.p.d, "xx", `There is only one ${LX()} there.`], [q.f[0] * q.b[1], q.f[1] * q.b[0], "x", "That is for dividing."]]).slice(0, 3)), rowPick("So the answer is", optF(R.v, "x", [[q.a[0] + (s === "+" ? 1 : -1) * R.p.n, Math.max(1, s === "+" ? q.a[1] + R.p.d : q.a[1] - R.p.d), "x", "Cut both into the same parts first."], [...(z => [z.n, z.d])(s === "+" ? rSub(R.a, R.p).n > 0 ? rSub(R.a, R.p) : R.a : rAdd(R.a, R.p)), "x", s === "+" ? `Add ${XE(fS(R.p, "x"))}.` : `Take ${XE(fS(R.p, "x"))} away.`], [R.v.n, R.v.d, "", `Where did the ${LX()} go?`]]).slice(0, 3))]);
  void lr; return frQ(mixM(q, o), { r:R.v, v:"x", no:[[...(z => [z.n, z.d])(s === "+" ? (rSub(R.a, R.p).n > 0 ? rSub(R.a, R.p) : R.a) : rAdd(R.a, R.p)), "x", s === "+" ? `Add ${XE(fS(R.p, "x"))} to ${XE(fA(q.a, "x"))}.` : `Take ${XE(fS(R.p, "x"))} away from ${XE(fA(q.a, "x"))}.`], [R.p.n, R.p.d, "x", `That is ${XE(G1)}. There is one more thing to do.`], [...(z => [z.n, z.d])(rM(q.form === 1 ? rAdd(R.a, R.b) : rSub(R.a, R.b).n > 0 ? rSub(R.a, R.b) : R.a, R.f)), "x", `Only ${XE(fA(q.b, "x"))} is multiplied by ${XE(fA(q.f, ""))}. × comes before ${s}.`], [R.v.n, R.v.d, "xx", `There is no ${LX()} × ${LX()} here.`]] });
}
function afBr(level){
  const q = wxA(5, "med", z => z.form === 3); if(!q) return null; const R = WXE.mixR(q); return frQ(mixM(q, { cat:"af-two", key:"br", start:"first", stop:"sum", help:["first"], land:"prod", after:level === "spicy", q:`Work out ${XE(mixT(q))} in simplest form.`, sig:"B" + JSON.stringify(q), why:() => whyMix(q, R) }), { r:R.v, v:"x", no:[[R.alt.n, R.alt.d, "x", `That takes ${XE(fA(q.f, ""))} of ${XE(fA(q.a, "x"))} only. The brackets hold both of them.`], [R.s.n, R.s.d, "x", `That is what is in the brackets. Now take ${XE(fA(q.f, ""))} of it.`], [q.f[0] * (q.a[0] + q.b[0]), q.f[1] * (q.a[1] + q.b[1]), "x", "In the brackets, the bottoms aren’t added. Cut both into the same parts first."], [R.v.n, R.v.d, "xx", `There is no ${LX()} × ${LX()} here.`]] });
}
/* ---------- which is bigger? ---------- */
function afCmp(level){
  const [a, b] = pick(PSW.slice(0, 4)), e = rtF(a[1] + b[1], 1), S = adF(a, b), P = prF(a, b), lo = 1, hi = pick([2, 3]) * lcF(a[1], b[1]); if(hi <= e.v) return null; const sv = S.v * hi, pv = P.v * hi * hi; return FORMQ(fourM(a, b, { cat:"af-cmp", key:"cmp", after:true, land:"cmp", q:`Which is bigger: ${XE(AB(a, "+", b))}, or ${XE(AB(a, "×", b))}?`, sig:"C" + a + b + hi, why:() => `When ${XV(1)}, they are ${XE(fS(S, ""))} and ${XE(fS(P, ""))}. When ${XV(hi)}, they are ${VX(r6(sv))} and ${VX(r6(pv))}. ${XE("x^2")} grows faster than ${LX()}, so it depends. They are equal when ${XV(e.v)}.` }), [rowPick(`When ${XV(lo)}`, [["the sum"], ["the product", `They are ${XE(fS(S, ""))} and ${XE(fS(P, ""))}.`]], [0, 1]), rowPick(`When ${XV(hi)}`, [["the sum", `They are ${VX(r6(sv))} and ${VX(r6(pv))}.`], ["the product"]], [0, 1]), rowPick("So", [[`it depends on ${LX()}`], ["the sum is always bigger", `Look at ${XV(hi)}.`], ["the product is always bigger", `Look at ${XV(1)}.`]])].map((r, i) => i === 1 ? Object.assign(r, { ans:"b" }) : r));
}
function afEq(level){
  const [a, b] = pick([[[1, 2], [1, 3]], [[1, 2], [1, 4]], [[1, 3], [1, 4]], [[1, 2], [1, 5]], [[1, 3], [1, 6]], [[2, 3], [1, 2]], [[1, 4], [1, 5]]]), S = adF(a, b), P = prF(a, b), r = rD(S, P); return NUMQ(fourM(a, b, { cat:"af-cmp", key:"eq", after:true, calc:false, land:"cmp", q:`For one value of ${LX()} (not 0), ${XE(AB(a, "+", b))} and ${XE(AB(a, "×", b))} are the same. What is ${LX()}?`, sig:"E" + a + b, why:() => `The sum is ${XE(fS(S, "x"))}, and the product is ${XE(fS(P, "xx"))}. ${XE("x^2")} is ${LX()} lots of ${LX()}, so ${XE(fS(P, ""))} of ${LX()} has to be ${XE(fS(S, ""))}. That is when ${LX()} is ${CX(r)}.` }), [Fr_(r.v, [[P.v, "Work out the sum and the product first. When are they the same?"], [1 / r.v, "That is upside down."], [0, `${LX()} isn’t 0.`]], { al:"What x is", w:"sm", frac:true })], `<span class="ansW">${LX()} =</span> @0@`);
}
/* find the two */
function afPuz(level){
  const [a, b] = pick(PSW.concat(PMI.slice(0, 4))), S = adF(a, b), D = suF(a, b), k = half(), P = prF(a, b), t = k ? D : P; return MBQ(fourM(a, b, { cat:"af-make", key:"puz", after:true, land:"add", q:`Two algebraic fractions add to ${XE(fS(S, "x"))}. ${k ? `One take away the other is ${XE(fS(D, "x"))}.` : `They multiply to ${XE(fS(P, "xx"))}.`} What are they?`, sig:"Z" + a + b + k, why:() => `They are ${XE(fA(a, "x"))} and ${XE(fA(b, "x"))}. Check: ${EQX(AB(a, "+", b), fS(S, "x"))}, and ${k ? EQX(AB(a, "−", b), fS(D, "x")) : EQX(AB(a, "×", b), fS(P, "xx"))}.` }), [bxF({ v:"x" }, { al:"One of them", sm:true }), bxF({ v:"x" }, { al:"The other one", sm:true })], `@0@ <span class="ansW">and</span> @1@`, (V, T) => {
    if(V.some(A => !A.L.length)) return { nudge:`Each one needs an ${LX()} on top.` }; const p = V.map(A => A.v({ x:1 })), lin = V.every(A => near(A.v({ x:3 }), 3 * A.v({ x:1 }))); if(!lin) return { nudge:`Each one has just one ${LX()}, on top.` }; const okS = near(p[0] + p[1], S.v), okT = k ? near(Math.abs(p[0] - p[1]), D.v) : near(p[0] * p[1], P.v); if(okS && okT){ const m = V.map((A, i) => tidyF(A, T[i])).find(Boolean); return m ? { nudge:`That is right so far. ${m}` } : true; } void t; return okS ? `Yours do add to ${XE(fS(S, "x"))}, but they don’t ${k ? `have a difference of ${XE(fS(D, "x"))}` : `multiply to ${XE(fS(P, "xx"))}`}.` : `Yours don’t add to ${XE(fS(S, "x"))}.`; }, { sol:[a, b].map(q => axText(fA(q, "x"))), solX:[a, b].map(q => fA(q, "x")) });
}
/* make one */
function afMake(level){
  const [a, b] = pick(PSW.concat([[[1, 3], [1, 2]], [[1, 2], [1, 6]], [[3, 4], [1, 6]]])), S = adF(a, b), T = fS(S, "x"); return MBQ(fourM(rF(a).v > rF(b).v ? a : b, rF(a).v > rF(b).v ? b : a, { cat:"af-make", key:"make", after:true, land:"add", q:`Write two algebraic fractions with <b>different</b> bottoms (denominators) that add to ${XE(T)}.`, sig:"K" + a + b, why:() => `One way is ${EQX(AB(a, "+", b), T)}. There are many others.` }), [bxF({ v:"x" }, { al:"The first fraction", sm:true }), bxF({ v:"x" }, { al:"The second fraction", sm:true })], `@0@ <span class="ansW">+</span> @1@ <span class="ansW">= ${XE(T)}</span>`, (V, tx) => {
    if(V.some(A => !A.L.length)) return { nudge:`Each one needs an ${LX()} on top.` }; if(V.some(A => !near(A.v({ x:3 }), 3 * A.v({ x:1 })))) return { nudge:`Each one needs just one ${LX()}, on top.` }; if(tx.some(t => !/\//.test(t))) return { nudge:"Each one needs a number bigger than 1 underneath." }; const p = V.map(A => A.v({ x:1 })); if(p.some(v => v <= 0)) return { nudge:"Make both of them more than 0." }; const g = p[0] + p[1], bt = tx.map(t => (/\/\(?(\d+)\)?\)?[a-z]?$/.exec(t.replace(/\s/g, "")) || [])[1]); if(near(g, S.v)) return bt[0] && bt[0] === bt[1] ? { nudge:"They do add to that. Now make the two bottoms different." } : true; const q = rat1(g); return `Yours add to ${XE(fx(q.n, q.d, "x"))}.`; }, { sol:[a, b].map(q => axText(fA(q, "x"))), solX:[a, b].map(q => fA(q, "x")) });
}
function afStoryT(level){
  const k = rnd(0, 2), who = pick(PEOPLE); if(k === 0){ const z = until(() => ({ a:frF(2, 6, n => n > 1), f:frF(2, 5) }), q => { const v = rtF(q.a[0] * (q.f[1] - q.f[0]), q.a[1] * q.f[1]); return gcF(q.a[0] * (q.f[1] - q.f[0]), q.a[1] * q.f[1]) > 1 && v.d > 1; }); if(!z) return null; const { a, f } = z, u = [f[1] - f[0], f[1]], r = rtF(a[0] * u[0], a[1] * u[1]), out = rtF(a[0] * f[0], a[1] * f[1]); return frQ(partM(u, a, { cat:"af-two", key:"story", after:true, land:"simp", q:`A tank holds ${LX()} litres when it is full. It is ${XE(fA(a, ""))} full. ${who} uses ${XE(fA(f, ""))} of the water in it. How much water is left? Give your answer in simplest form.`, sig:"s0" + a + f, why:() => `There were ${XE(fA(a, "x"))} litres. ${who} uses ${XE(fA(f, ""))} of that, so ${XE(fA(u, ""))} of it is left: ${EQX(T2(fA(u, ""), "×", fA(a, "x")), fS(r, "x"))}.` }), { r, v:"x", no:[[out.n, out.d, "x", "That is how much was used. How much is left?"], [...(q => [q.n, q.d])(rSub(rF(a), rF(f)).n > 0 ? rSub(rF(a), rF(f)) : rtF(1, 97)), "x", `${who} uses ${XE(fA(f, ""))} <b>of the water in it</b>, not of the whole tank.`], [r.n, r.d, "", `That is the fraction of a full tank. How many litres?`]] }); }
  if(k === 1){ const [a, b] = pick(PMI), n = pick([2, 3]), S = adF(a, b), r = rtF(S.n, S.d * n); return frQ(fourM(a, b, { cat:"af-two", key:"story", after:true, land:"add", q:`${who} has two pieces of ribbon. One is ${XE(fA(a, "x"))} metres long, and the other is ${XE(fA(b, "x"))} metres long. They are sewn end to end, then cut into ${n} equal parts. How long is each part?`, sig:"s1" + a + b + n, why:() => `${whyOp(a, b, "+")} Then ${EQX(`${fS(S, "x")} ÷ ${n}`, fS(r, "x"))}.` }), { r, v:"x", no:[[S.n, S.d, "x", `That is the whole ribbon. Now cut it into ${n}.`], [S.n * n, S.d, "x", `That multiplies by ${n}. Each part is shorter.`], [...(q => [q.n, q.d])(rAdd(rF(a), rtF(b[0], b[1] * n))), "x", "Both pieces are cut, not just one."]] }); }
  const [a, b] = pick(PMI), S = adF(a, b), r = rtF(2 * S.n, S.d); return frQ(fourM(a, b, { cat:"af-two", key:"story", after:true, land:"add", q:`A rectangle is ${XE(fA(a, "x"))} metres long and ${XE(fA(b, "x"))} metres wide. What is its <b>perimeter</b>? Give your answer in simplest form.`, sig:"s2" + a + b, why:() => `One long side and one short side: ${EQX(AB(a, "+", b), fS(S, "x"))}. There are two of each, so it is ${EQX(`2 × ${fS(S, "x")}`, fS(r, "x"))}.` }), { r, v:"x", no:[[S.n, S.d, "x", "That is only half way round."], [prF(a, b).n, prF(a, b).d, "xx", "That is the area."], [2 * (a[0] + b[0]), a[1] + b[1], "x", "The bottoms aren’t added. Cut both into the same parts first."], [r.n, r.d, "xx", "A perimeter is a length."]] });
}
/* the first line that is wrong */
function afLine(level){
  const q = wxA(5, "med", z => z.form === 1 || z.form === 2 && true); if(!q || q.form === 3) return null; const R = WXE.mixR(q), s = q.form === 1 ? "+" : "−", who = pick(PEOPLE), A = fA(q.a, "x"), P = fS(R.p, "x"), { L, N, M } = FTQ(q.a, [R.p.n, R.p.d]), T = s === "+" ? N + M : N - M, k = rnd(0, 2); if(L === q.a[1] && L === R.p.d || T <= 0) return null; const bp = rtF(q.f[0] + q.b[0], q.f[1] + q.b[1]), Zb = FTQ(q.a, [bp.n, bp.d]);
  const LN = k === 0 ? [T2(A, s, fS(bp, "x")), T2(fx(Zb.N, Zb.L, "x"), s, fx(Zb.M, Zb.L, "x")), fS(rtF(s === "+" ? Zb.N + Zb.M : Zb.N - Zb.M, Zb.L), "x")] : k === 1 ? [T2(A, s, P), T2(fx(q.a[0], L, "x"), s, fx(R.p.n, L, "x")), fx(s === "+" ? q.a[0] + R.p.n : q.a[0] - R.p.n, L, "x")] : [T2(A, s, P), T2(fx(N, L, "x"), s, fx(M, L, "x")), fx(T, 2 * L, "x")]; if(k === 0 && (s === "−" && Zb.N - Zb.M <= 0 || Zb.L > 60 || near(bp.v, R.p.v)) || k === 1 && (q.a[0] - R.p.n <= 0 && s === "−" || near(q.a[0] / L, R.a.v) && near(R.p.n / L, R.p.v))) return null;
  const W = [`In line 1, the tops and the bottoms were added. ${EQX(T2(fA(q.f, ""), "×", fA(q.b, "x")), P)}.`, `In line 2, the bottoms were changed but the tops weren’t. ${EQX(T2(A, s, P), T2(fx(N, L, "x"), s, fx(M, L, "x")))}.`, `In line 3, the bottoms were added. The pieces are still ${XE(fx(1, L, "x"))}.`], opt = i => [`Line ${i + 1}`, i === k ? null : i < k ? `Line ${i + 1} is right.` : "It was wrong before that. Look for the <b>first</b> mistake."];
  const it = CH(mixM(q, { cat:"af-mis", key:"line", after:true, land:"res", row:true, q:`${who} works out ${XE(mixT(q))}.${WLN(LN.map(z => `= ${XE(z)}`))}Which line has the first mistake?`, sig:"L" + JSON.stringify(q) + k, why:() => `${W[k]} The answer is ${XE(fS(R.v, "x"))}.` }), [opt(k)].concat([0, 1, 2].filter(i => i !== k).map(opt)), 3); it.steps[0].opts.sort((x, y) => plainT(x.h) < plainT(y.h) ? -1 : 1); return it;
}
function afAsn(level){
  const [a, b] = pick(PSW.slice(0, 4)), A = fA(a, "x"), B = fA(b, "x"), e = a[1] + b[1], q = divF(a, b), B4 = [
    [`${XE(AB(a, "÷", b))} is more than 1.`, "a", `${XE(A)} is longer than ${XE(B)}, whatever ${LX()} is. The answer is always ${CX(q)}.`], [`${XE(AB(a, "+", b))} is more than ${XE(A)}.`, "a", `${XE(B)} is more than 0, so adding it makes it longer.`], [`${XE(AB(a, "−", b))} is less than ${XE(A)}.`, "a", `${XE(B)} is more than 0, so taking it away makes it shorter.`],
    [`${XE(AB(a, "+", b))} is more than ${XE(AB(a, "×", b))}.`, "s", `Only when ${LX()} is less than ${e}.`], [`${XE(AB(a, "×", b))} is less than ${XE(A)}.`, "s", `Only when ${XE(B)} is less than 1. That is when ${LX()} is less than ${b[1]}.`], [`${XE(AB(a, "+", b))} is a whole number.`, "s", `It is when ${XV(a[1] * b[1])}, but not when ${XV(1)}.`],
    [`${EQX(AB(a, "+", b), fx(2, a[1] + b[1], "x"))}.`, "n", `The bottoms aren’t added. It is ${XE(fS(adF(a, b), "x"))}.`], [`The answer to ${XE(AB(a, "÷", b))} changes when ${LX()} changes.`, "n", `It is ${CX(q)} for every ${LX()}.`], [`${EQX(AB(a, "+", b), fS(adF(a, b), "xx"))}, when ${LX()} isn’t 0 or 1.`, "n", `Two lengths end to end make a length: ${XE(fS(adF(a, b), "x"))}.`]];
  return asnQ(wxM(5, { kind:"asn", st:"sumProd", a, b, f:[1, 2] }, { cat:"af-asn", key:"asn", after:true, land:"judge", view:another(VWX), q:`${LX()} is any number more than 0. Is it always, sometimes or never true?` }), B4, 3);
}
const AF_MIS = {
  bot:l => { const [a, b] = pick(l === "sweet" ? PSW : PMI), r = adF(a, b), [p, q] = partsOf(a, b); return { q:`“${EQX(AB(a, "+", b), fx(a[0] + b[0], a[1] + b[1], "x"))}.”`, L:[["The bottoms were added. The pieces have to be the same size first"], [`The answer should have ${XE("x^2")} in it`, "Two lengths end to end make a length."], ["The tops should be multiplied", "It is adding."]], w:`${EQX(AB(a, "+", b), T2(p, "+", q))}, which is ${XE(fS(r, "x"))}.`, o:fourM(a, b, { start:"add", stop:"add", land:"add", sig:"bot" + a + b }) }; },
  sq:l => { const [a, b] = pick(l === "sweet" ? PSW : PMI), r = adF(a, b); return { q:`“${EQX(AB(a, "+", b), fS(r, "xx"))}.”`, L:[[`Adding two lengths makes a length, so it is ${LX()}, not ${XE("x^2")}`], ["The bottom is wrong", `The bottom is right: pieces of ${XE(fx(1, partsOf(a, b)[2], "x"))}.`], [`There should be no ${LX()} at all`, "That is for dividing."]], w:`${XE("x^2")} comes from ${XE("x × x")}. This is adding: ${XE(fS(r, "x"))}.`, o:fourM(a, b, { start:"add", stop:"add", land:"add", sig:"sq" + a + b }) }; },
  cross:l => { const [a, b] = pick(l === "sweet" ? PSW : PMI), [p, q, L, N, M] = partsOf(a, b), r = prF(a, b); return { q:`“${XE(AB(a, "×", b))} = ${XE(T2(p, "×", q))} = ${XE(fx(N * M, L, "xx"))}.”`, L:[["The bottoms weren’t multiplied"], ["The tops should have been added", "It is multiplying."], [`It should be ${LX()}, not ${XE("x^2")}`, `${XE("x × x")} is ${XE("x^2")}.`]], w:`For ×, you don’t need the same bottoms. Multiply the tops and the bottoms: ${XE(fS(r, "xx"))}.`, o:fourM(a, b, { start:"mul", stop:"mul", land:"mul", sig:"cr" + a + b }) }; },
  divx:l => { const [a, b] = pick(l === "sweet" ? PSW.slice(1, 2).concat(PSW.slice(4)) : PMI), r = divF(a, b); return { q:`“${EQX(AB(a, "÷", b), `${mxS(r)}x`)}.”`, L:[[`There is no ${LX()} in how many fit`], [`It should have ${XE("x^2")}`, "That is for ×."], ["They should have made the bottoms the same", "They could have. But the number is right."]], w:`${CX(r)} of them fit, however long ${LX()} is. ${EQX("x ÷ x", "1")}.`, o:fourM(a, b, { start:"add", stop:"add", land:"div", sig:"dx" + a + b }) }; },
  order:l => { const q = wxA(5, "med", z => z.form === 1 && z.a[1] !== z.f[1] || z.form === 1), R = WXE.mixR(q); const br = `${fA(q.a, "x")} + ${fA(q.f, "")} × ${fA(q.b, "x")}`; return { q:`“To work out ${XE(br)}, I add ${XE(fA(q.a, "x"))} and ${XE(fA(q.f, ""))} first.”`, L:[["× comes before +"], ["It doesn’t matter which comes first", "It does. The two ways give different answers."], ["They should add all three", `${XE(fA(q.f, ""))} multiplies ${XE(fA(q.b, "x"))}.`]], w:`${XE(fA(q.f, ""))} says how much of ${XE(fA(q.b, "x"))} to take. It isn’t a length to add. ${whyMix(q, R)}`, o:mixM(q, { start:"first", stop:"first", land:"res", sig:"ord" + JSON.stringify(q) }) }; }
};
const afMis = misQ("af-mis", AF_MIS, { sweet:["bot", "sq", "divx"], mild:["bot", "cross", "divx", "order"], medium:["cross", "order", "bot"], spicy:["cross", "order", "sq"] });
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
    const L = Array.isArray(F) ? F : [F]; for(let t = 0; t < 260; t++){ let it = null; try{ it = L[(nth0(used, sig) + t) % L.length](level); } catch(e){ it = null; } if(!it) continue; if(t < 60 && it.key && used.has(sig + "k:" + it.key) && L.length > 1) continue; const q = fromR(it, sig, o); if(used.has(q.sigK)) continue; used.add(q.sigK); if(it.key) used.add(sig + "k:" + it.key); used.add(sig + "n" + (nth0(used, sig))); return q; } throw OUTQ;
  }
  const nth0 = (used, sig) => { let c = 0; while(used.has(sig + "n" + c)) c++; return c; };
  /* a table with a line for each question; the cells to fill in are { a:… } */
  const TQF = (heads, rows, key, cls) => TQ(heads, rows, key, "frT " + (cls || ""));
  const exS = (fig, head, rows) => `<div class="exStrip">${fig}<div class="exBody"><div class="exHead">Worked example: <span style="text-transform:none;letter-spacing:0">${head}</span></div>${rows.map(([a, m, w]) => `<div class="exLine"><span class="k wk">${a}</span><span class="nw">${m}</span><span class="w">&ensp;${w || ""}</span></div>`).join("")}</div></div>`;
  const turnQ = (P, G) => n => { const L = P.filter(p => [...p[0]].some(onT)).map(p => p[1]); G.forEach(t => { if(!L.includes(t)) L.push(t); }); return L[n % L.length]; };
  const LO = o => !(o.levels || []).some(l => LVI[l] >= 2);
  /* words with fractions in them, set as fractions */
  const FRZ = h => String(h).replace(/(?:(\d+) )?(\d+)\/(\d+)/g, (m, w, n, d) => wH(w ? +w : 0, +n, +d)).replace(/(−)(<span class="nw">|<span class="fr">)/g, '<span class="nb">$1</span>$2');
  /* =====================================================================
     THE PAPER, RATIOS AND RATES (tools/ratios-quiz/ws/rcom.js): what the
     family's worksheets share: bars of boxes big enough to write in, a
     place for the amount, one line with values above and below it, a ratio
     to write, and the quizzes' questions set out for a pencil. The card,
     the scaffolds and the key are the linear family's
     (tools/linear-quiz/ws/common.js), with ws/fcom.js of the functions
     family and ws/frc.js of the fractions family.
     ===================================================================== */
  /* the screen's words, for a pencil */
  const RWORDS = [[/ Choose <b>every<\/b> pair that is the same rate\.$/, " Put a ring round <b>every</b> pair that is the same rate."], [/^Choose <b>every<\/b> ratio that is the same as (.*)\.$/, "Put a ring round <b>every</b> ratio that is the same as $1."], [/ Click them in order, from the <b>weakest<\/b> to the <b>strongest<\/b>\./, " Write them in order, from the <b>weakest</b> to the <b>strongest</b>."], [/^Colour the (\d+) boxes so that/, "Colour the $1 boxes (or write the first letter of the colour in each one) so that"], [/^Which story fits the picture\?$/, "Which story fits the picture? Tick one."], [/The blue bar/g, "The first bar"]];
  const rTx = h => RWORDS.reduce((s, [a, b]) => s.replace(a, b), pTx(String(h || "")));
  const nv = v => vs(v), fH = (n, d) => FR(n, d), vH = r => r.d === 1 ? vs(r.n) : FR(r.n, r.d);
  const NBW = t => typeof t === "string" ? t.replace(/<span class="nb">(\d[^<]*)<\/span>/g, '<span class="nw">$1</span>') : t, PRQ = (sig, o) => drawnQ(sig, Object.assign({}, o, { ask:NBW(o.ask).replace(/<\/i><\/span> (?=[a-z(])/g, '</i></span><b class="lsp"></b> '), steps:(L, key) => NBW(o.steps(L, key)) })), KOK = "#15803d", INKB = { f:"#fff", c:"#334155", i:"#111827" }, HATB = { f:"#e2e8f0", c:"#334155", i:"#111827" };
  /* bars to write in: 10 mm boxes when there is room for them, never less than 6.5 mm. o as in barG; o.w: how wide the card is, in mm */
  const BARP = (V, o) => { o = o || {}; const mx = Math.max(...V), nm = o.n ? Math.max(...o.n.map(t => chW(t, 19))) + 14 : 0, side = (o.brk || []).some(b => b[0] === "all") || o.sideR ? 104 : 20, W = (o.w || HALFW) / .172 - nm - side - 16, k = Math.min(60, W / mx); return picS(barsQ(V, Object.assign({ C:V.map(() => INKB), inC:KOK, k, h:o.h || 46, side }, o)), .172, o.w || HALFW); };
  /* a half-width card holds a bar of up to 6 boxes that can be written in */
  const wideV = V => Math.max(...V) > 5;
  /* how wide a figure is beside its working, in mm */
  const wF = () => OPTS.density === "roomy" ? 92 : 104;
  /* one line, values above it and below it; words in { a: … } are for the student */
  const LINP = (M, o, key) => { const c = z => z && z.a != null ? key ? z.a : "" : z, G = M.map(([f, a, b]) => [f, c(a), c(b)]); let p = dlineQ(G, o); M.forEach(([f, a, b]) => { [[a, 19], [b, 60]].forEach(([z, y]) => { if(z && z.a != null){ const x = 78 + f * 330; if(!key) p = p.replace("</svg>", `<rect x="${(x - 30).toFixed(1)}" y="${y - 8}" width="60" height="24" rx="5" fill="#fff" stroke="#334155" stroke-width="1.6"/></svg>`); else p = p.replace(`>${z.a}</text>`, ` style="fill:${KOK}">${z.a}</text>`); } }); }); return picS(p, .172, o.w || HALFW); };
  /* a ratio to write, a box for each number */
  const RBX = (V, key, w) => key ? gK(RT(...V)) : `<span class="rtP">${V.map(() => `<span class="bx n1${w ? " " + w : ""}"></span>`).join('<b class="rtC">:</b>')}</span>`;
  const LBX = (v, key, c) => key ? gK(v) : LNF(c || "s"), WU = R => R.u === "$" || !R.u ? "" : R.u === "°" ? "" : ` ${R.u}`;
  /* room to draw the bars */
  const DRB = h => `<div class="drawBox sb ind" style="height:calc(${h || 24}mm * var(--fs))"></div>`;
  /* cards to ring */
  const RINGR = (L, key) => `<div class="ptAns ind ring rgR"><span class="rgC">${L.map(z => `<span class="cw${key && z.ok ? " hitC" : ""}">${z.h}</span>`).join("")}</span></div>`;
  const ORDR = (s, key) => { const S = s.L.slice().sort((a, b) => a.v - b.v), E = s.ends || ["least", "greatest"]; return (key ? "" : `<div class="rBank ind">${s.L.map(z => `<span class="rbI frI0">${z.h}</span>`).join("")}</div>`) + `<div class="stp ind ordR"><span class="wt">${E[0]}</span>${S.map(z => key ? gK(z.h) : LNF("xs")).join('<span class="lt">→</span>')}<span class="wt">${E[1]}</span></div>`; };
  const PAINTR = (s, key) => { const T = s.sol.flatMap((n, i) => Array(n).fill(i)); return `<div class="ind pntR">${upTo(s.N).map(i => `<span class="pnB">${key ? `<b class="gK">${s.nm[T[i]][0]}</b>` : ""}</span>`).join("")}</div>`; };
  /* a distance–time graph in black, on a grid that prints */
  const inkG = s => s.replace(/#0d9488|#6d28d9/g, "#111827").replace(/stroke="#dbe3ee"/g, 'stroke="#b6c1d1"');
  /* a question from these quizzes */
  function fromR(it, sig, o){
    if(!it) return null; const s = it.steps[0], f = Object.assign({}, o || {}), ask = f.ask || rTx(it.q), why = rTx(s.why()), k = sig + it.key + "|" + stripT(it.q) + "|" + (it.sig || ""), P0 = () => it.pic ? /dtS/.test(it.pic) ? picS(inkG(it.pic), .172, 92) : /itT/.test(it.pic) ? `<div class="itP">${it.pic}</div>` : /cntP/.test(it.pic) ? picS(it.pic.replace(/fill="#(?!fff)[0-9a-f]{6}"/gi, 'fill="#fff"').replace(/stroke="#[0-9a-f]{6}"/gi, 'stroke="#334155"'), .15, 70) : picS(it.pic, .172, 90) : "", B = x => drawnQ(k, Object.assign({ ask, why, fig:P0, it }, f, x));
    /* something to write: a line for it, or the answer */
    if(s.t === "mb") s.rows = null; if(s.t === "mb" && !f.steps) f.steps = (L, key) => (key || !f.n ? "" : wls(f.n)) + s.tpl.split("|").map(t => `<div class="stp ind"><span class="nwf mbL">${t.replace(/@(\d)@/g, (m, i) => key ? gK(KX(s, +i)) : LNF("wm"))}</span></div>`).join("");
    if(s.t === "bd" && s.mode === "many") return B({ steps:(L, key) => RINGR(s.L, key) });
    if(s.t === "bd" && s.mode === "ord") return B({ full:true, steps:(L, key) => (key ? "" : wls(2)) + ORDR(s, key) });
    if(s.t === "bd" && s.mode === "paint") return B({ steps:(L, key) => PAINTR(s, key) });
    if(s.t === "cf" && f.full == null && (s.labs.map(z => z[1]).join("").length > 20 || s.rows.some(r => stripT(r.h).length > 22))) f.full = true;
    if(s.t === "form") s.rows.forEach(r => { r.lab = String(r.lab).replace(/\.$/, "").replace(/ ?=<\/span>$/, "</span> ="); if(r.opts && r.opts.some(z => stripT(z[1]).length > 24)) f.full = f.full == null ? true : f.full; });
    if(s.t === "form" && it.pic && f.full == null) f.full = true;
    const rowR1 = (r, L, key) => { const lab = rTx(r.lab), z = lab.match(/<span class="[^"]*bxI[^"]*">.*?<\/span>/); if(!r.field) return rowP(r, L, key); if(z) return `<div class="stp ind"><span class="nwf">${lab.replace(z[0], key ? gK(ansH(r.field)) : '<span class="bx n1"></span>')}</span></div>`; if(r.field.frac){ const q = exQ(r.field.ans); return row(WD0(lab + (/[?:]$/.test(lab) ? "" : ":")), FBX(key, q.n, q.d)); } return rowP(r, L, key); };
    if(s.t === "form" && s.rows.some(r => r.pre) && !f.steps) f.steps = (L, key) => (key || !f.n ? "" : wls(f.n)) + s.rows.map(r => r.pre ? ANS(stripT(r.lab) + (/[?:]$/.test(stripT(r.lab)) ? "" : ":"), "$" + ansH(r.field), key).replace('<span class="ln', '<span class="wt">$</span><span class="ln') : rowR1(r, L, key)).join("");
    else if(s.t === "form" && !f.steps) f.steps = (L, key) => (key || !f.n ? "" : wls(f.n)) + s.rows.map(r => rowR1(r, L, key)).join("");
    /* a ratio is written in boxes */
    if(s.t === "num" && /rtQ/.test(s.tpl)) f.steps = (L, key) => (key || L < 2 ? "" : wls(1)) + `<div class="stp ind">${/^<span class="rtQ">/.test(s.tpl) ? "" : ""}<span class="nwf rtL">${s.tpl.replace(/@(\d)@/g, (m, i) => key ? gK(vs(s.fields[+i].ans)) : '<span class="bx n1"></span>')}</span></div>`;
    const q = fromQ(Object.assign({}, it, { q:rTx(it.q) }), sig, Object.assign({ fig:P0, why }, f)); if(q) q.sigK = k; return q;
  }
  const rq = (used, L, level, sig, o) => quizQ(used, L, level, sig, o), asR = (f, l) => () => f(l);
  /* one of these makers for each level */
  const oneR = (L, k, o) => (level, i, o0, used) => rq(used, L[level], level, k, typeof o === "function" ? o(level) : o);
  const ytR = turnQ, ROWT = (heads, rows, key, cls) => TQF(heads, rows, key, cls || "");
  /* =====================================================================
     WHAT THE THREE ALGEBRA WORKSHEETS SHARE (tools/algebra-quiz/ws/acom.js):
     an answer as the tools write it, the quizzes' questions with their
     words for a pencil, tables, and pictures in black: a rectangle of
     squares, a rectangle to cut into tiles, rows of blocks, and factors
     over factors. Black and white paints every circle black, so pictures
     use rectangles and ellipses.
     ===================================================================== */
  const INKX = "#111827", GRX = "#e5e7eb", KX = (s, i) => { const L = s.solX || [].concat(s.sol), z = String(L[i]); return /=/.test(z) ? EQX(...z.split(" = "), s.two || "") : XE(z, s.two || ""); }, GX = (e, two) => gK(XE(e, two)), aX = (e, two) => ({ a:XE(e, two) }), nX = v => ({ a:VX(v) });
  const XU = s => String(s || "").replace(/\bType a\b/g, "Write a").replace(/\bChoose every card\b/g, "Put a ring round every one").replace(/\bChoose every number that will come up\b/, "Put a ring round every number that will come up").replace(/\bChoose the short way to write each one\b/, "Ring the short way to write each one").replace(/ Choose the expression for each\./, " Ring the expression for each.").replace(/“([^”]*)” is$/, "“$1” is").replace(/What goes in the box\?/, "Write what is missing.").replace(/What number goes in the box\?/, "Write the missing number.");
  /* window.__WSQ, when a test makes it, is given every question, so the answers on the key can be checked */
  const paperA = f => l => { const it = f(l); if(!it) return it; it.q = XU(it.q); const s = it.steps[0]; if(s.t === "mb" && s.tpl === "@0@") s.tpl = `<span class="wt">${/=/.test(String((s.solX || [].concat(s.sol))[0])) ? "Equation:" : "Expression:"}</span>@0@`; if(s.t === "form") s.rows.forEach(r => { if(r && r.lab) r.lab = String(r.lab).replace(/(<\/span>) is( worth)?$/, "$1 ="); }); if(window.__WSQ) window.__WSQ.push(it); return it; }, oneA = (L, k, o) => oneR(Object.fromEntries(Object.entries(L).map(([l, F]) => [l, F.map(paperA)])), k, o);
  const TA = (heads, rows, key, cls) => TQF(heads, rows, key, "pxT " + (cls || "")), nm1 = (n, w) => `${n} ${w}${n === 1 ? "" : "s"}`;
  /* parts a, b, c … each with a line for its answer: [what stands first, the answer, the line] · a fraction needs a taller line */
  const PA = (L, key, one, cls) => PARTS(L, key, one).replace('class="fGrid', `class="fGrid ${cls || ""}`);
  /* a different set each time: f makes one, n of them, no two alike by k */
  const setOf = (f, n, k, ok) => { const Z = []; let t = 0; while(Z.length < n && t++ < 260){ const z = f(Z.length); if(z && !Z.some(y => k(y) === k(z))) Z.push(z); } return Z.length === n && (!ok || ok(Z)) ? Z : null; };
  /* the number put into a sentence */
  const inS = (s, L, N) => s.replace(new RegExp(`\\b${L}\\b`, "g"), String(N)), qtS = s => `“${htW(upW(s))}”`;

  /* ---------- pictures ---------- */
  const svgA = (W, H, h, al) => `<svg class="pcPic fqP inkI" viewBox="0 0 ${f1n(W)} ${f1n(H)}" role="img" aria-label="${al}">${h}</svg>`, tA = (x, y, s, o) => `<text x="${f1n(x)}" y="${f1n(y)}" font-size="${(o || {}).f || 20}" text-anchor="${(o || {}).a || "middle"}" fill="${(o || {}).c || INKX}"${/^[a-z]$/.test(s) || (o || {}).i ? ' font-style="italic"' : ""}>${s}</text>`, itL = s => s.replace(/([a-z])/g, '<tspan font-style="italic">$1</tspan>');
  /* rows of squares, with the number at its side */
  const rcA = (r, c, o) => { const s = 24, l = 30, W = l + c * s + 6, H = r * s + 34; let h = ""; for(let i = 0; i < r; i++) for(let j = 0; j < c; j++) h += `<rect x="${l + j * s}" y="${3 + i * s}" width="${s}" height="${s}" fill="#fff" stroke="${INKX}" stroke-width="1.6"/>`; return svgA(W, H, h + ((o || {}).no ? "" : tA(14, 3 + r * s / 2 + 7, String(r)) + tA(l + c * s / 2, H - 6, String(c))), `${r} rows of ${c} squares`); };
  /* 3a along the top and 2b down the side: cut o.cut, tiles named o.nm */
  const tiA = (p, q, x, y, o) => { o = o || {}; const w = x === y ? 40 : 46, hh = x === y ? 40 : 34, l = 62, t = 48, W = l + p * w + 6, H = t + q * hh + 6; let h = `<rect x="${l}" y="${t}" width="${p * w}" height="${q * hh}" fill="#fff" stroke="${INKX}" stroke-width="2"/>`; for(let i = 0; i <= p; i++) h += `<path d="M${l + i * w} ${t - 5}v-7" stroke="${INKX}" stroke-width="1.6"/>`; for(let i = 0; i <= q; i++) h += `<path d="M${l - 5} ${t + i * hh}h-7" stroke="${INKX}" stroke-width="1.6"/>`; for(let i = 0; i < p; i++) h += tA(l + (i + .5) * w, t - 8, x, { f:17 }); for(let i = 0; i < q; i++) h += tA(l - 13, t + (i + .5) * hh + 6, y, { f:17 }); h += tA(l + p * w / 2, 17, itL(`${p === 1 ? "" : p}${x}`), { f:21 }) + tA(20, t + q * hh / 2 + 7, itL(`${q === 1 ? "" : q}${y}`), { f:21 });
    if(o.cut){ for(let i = 1; i < p; i++) h += `<path d="M${l + i * w} ${t}V${t + q * hh}" stroke="${INKX}" stroke-width="1.6"/>`; for(let i = 1; i < q; i++) h += `<path d="M${l} ${t + i * hh}H${l + p * w}" stroke="${INKX}" stroke-width="1.6"/>`; } if(o.nm) for(let i = 0; i < p; i++) for(let j = 0; j < q; j++) h += `<text x="${l + (i + .5) * w}" y="${t + (j + .5) * hh + 6}" font-size="17" text-anchor="middle" fill="${KOK}" font-style="italic">${x === y ? `${x}<tspan font-size="11" dy="-6">2</tspan>` : x + y}</text>`; return svgA(W, H, h, `A rectangle, ${p}${x} by ${q}${y}`); };
  /* rows of blocks of the same thing: R = [how many in each row], l what is on each block, lb a label after each row */
  const blA = (R, l, o) => { o = o || {}; const w = o.w || 34, hh = 28, g = o.g == null ? 7 : o.g, m = Math.max(...R), lb = o.lb ? 12 + Math.max(...o.lb.map(s => chW(s, 19))) : 0, W = m * w + 6 + lb, H = R.length * (hh + g) + 4; let h = ""; R.forEach((n, r) => { for(let i = 0; i < n; i++) h += `<rect x="${3 + i * w}" y="${2 + r * (hh + g)}" width="${w}" height="${hh}" fill="#fff" stroke="${INKX}" stroke-width="1.7"/>${l ? tA(3 + (i + .5) * w, 2 + r * (hh + g) + 20, l, { f:18 }) : ""}`; if(o.lb) h += tA(11 + n * w, 2 + r * (hh + g) + 20, itL(o.lb[r]), { f:19, a:"start" }); }); return svgA(W, H, h, `${R.length === 1 ? "A row" : `${R.length} rows`} of blocks${/^[a-z]$/.test(l || "") ? `, each one ${l}` : ""}`); };
  /* factors over factors, to cross off in pairs: T over B, x: the pairs that are 1, for the key */
  const faA = (T, B, x) => { const w = 40, hh = 36, W = Math.max(T.length, B.length) * (w + 6) + 10, H = 2 * hh + 26, X = (L, i) => (W - L.length * (w + 6)) / 2 + 3 + i * (w + 6); let h = `<path d="M3 ${hh + 11}H${W - 3}" stroke="${INKX}" stroke-width="2.4"/>`; const on = (L, y, r) => L.forEach((s, i) => { h += `<rect x="${f1n(X(L, i))}" y="${y}" width="${w}" height="${hh}" rx="5" fill="#fff" stroke="${INKX}" stroke-width="1.7"/>${tA(X(L, i) + w / 2, y + 25, s, { f:21 })}`; if(x && x.some(p => p[r] === i)) h += `<path d="M${f1n(X(L, i) + 4)} ${y + hh - 4}L${f1n(X(L, i) + w - 4)} ${y + 4}" stroke="${KOK}" stroke-width="3"/>`; }); on(T, 3, 0); on(B, hh + 19, 1); return svgA(W, H, h, `${T.join(" times ")}, over ${B.join(" times ")}`); };

  /* ---------- how do you know?, an expression with a gap in it ---------- */
  const HOWM = (key, n, t) => `<div class="ind wt0">${t || "How do you know?"}</div>` + (key ? "" : wls(n)), cf1 = (n, l) => (n === 1 && l ? "" : n) + l, SQ2 = l => l + "^2", GXa = (h, on, key, c) => on ? h : key ? gK(h) : LNF(c || "s"), prmS = n => { const o = []; for(let p = 2; n > 1; ) if(n % p === 0){ o.push(p); n /= p; } else p++; return o; };
  /* an expression with a gap (@) in it */
  const GAPX = (e, a, y, key) => { const [l, r] = e.split("@"), sd = t => { const m = /^([×÷=+−]?) ?(.*?) ?([×÷=]?)$/.exec(t.trim()); return (m[1] ? `<span>${m[1]}</span>` : "") + (m[2] ? XE(m[2], y) : "") + (m[3] ? `<span>${m[3]}</span>` : ""); }; return `<span class="nwf gpX">${l.trim() ? sd(l) : ""}${key ? gK(XE(a, y)) : '<span class="gapW"></span>'}${r.trim() ? sd(r) : ""}</span>`; };
  const GPS = (Z, key, cls) => `<div class="fGrid ind gpGr ${cls || ""}">${Z.map((z, j) => `<div class="fPart"><span class="dL">${"abcdef"[j]}</span>${GAPX(z[0], z[1], z[2] || "", key)}</div>`).join("")}</div>`;
  const nwE = s => `<span class="nw eqn">${s}</span>`;
  /* =====================================================================
     MULTIPLYING AND DIVIDING ALGEBRAIC FRACTIONS (tools/algebraic-fractions-
     md-quiz/ws/mda.js): the sections and their questions. Multiplying (A to
     E): a part of a part, lots of it, two lengths, the rule, simplify first.
     Dividing (F to J): how many fit, the bit left over, share it or find the
     whole, turn it over, an area and one side. All four (K to M). Then
     mistakes, always/sometimes/never, making one, fluency (Q) and cards to
     cut out (R). Every picture is a strip or a square that is x long, as in
     the teaching tool, so a student can cut it and shade it.
     ===================================================================== */
  /* a quiz question on paper: these answers are amounts, so the line is called "Answer" */
  const paperW = f => { const g = paperA(f); return l => { const it = g(l), s = it && it.steps && it.steps[0]; if(s && s.tpl) s.tpl = s.tpl.replace(">Expression:<", ">Answer:<"); return it; }; }, oneW = (L, k, o) => oneR(Object.fromEntries(Object.entries(L).map(([l, F]) => [l, F.map(paperW)])), k, o);
  /* a mistake: say what it was, then put it right */
  const fixQ = f => (...a) => { const q = f(...a), s = q.steps; if(typeof s === "function") q.steps = (L, key) => s(L, key) + (key ? "" : `<div class="stp ind">${WD0("What should it be?")}<span class="ln"></span></div>`); return q; };
  const STP = h => `<div class="stp ind">${h}</div>`;
  const NOT0 = `(${XE("x")} isn’t 0.)`, pairsQ = (T, B) => { const u = new Set(), o = []; B.forEach((s, j) => { const k = T.findIndex((t, q) => t === s && !u.has(q)); if(k >= 0){ u.add(k); o.push([k, j]); } }); return o; };
  const F1 = (n, d, v) => XE(fx(n, d, v)), FA = (z, v) => XE(fA(z, v)), RX = (r, v) => XE(fS(r, v)), rv = (z, v) => ({ a:RX(z, v) }), XEQ = (l, r) => `${XE(l)} <span>=</span> ${XE(r)}`;
  /* an empty fraction to write in, and one with the first step set out: top × top over bottom × bottom */
  const FRB = (key, h) => key ? gK(h) : '<span class="frB"><i></i><i></i></span>', FRX = (key, t, b) => key ? gK(`<span class="nw eqn"><span class="fr"><span class="fn">${t[0]} × ${t[1]}</span><span class="fd">${b[0]} × ${b[1]}</span></span></span>`) : '<span class="frB x2"><i><u></u>×<u></u></i><i><u></u>×<u></u></i></span>';
  const LNZ = (...L) => `<div class="stp ind frS">${L.join("")}</div>`, NWF = (...L) => `<span class="nwf">${L.join("")}</span>`, NBX = (key, v, c) => key ? gK(v) : LNF(c || "xs"), vX = t => t.replace(/x/g, '<i class="lv xL">x</i>').replace(/y/g, '<i class="lv yL">y</i>');
  const topH2 = (n, v) => vX(tpX(n, v).replace("^2", "<sup>2</sup>"));

  /* ---------- pictures: a strip and a square that are x long ---------- */
  const GR1 = "#e5e7eb", GR2 = "#86efac", frT = (x, y, n, d, v, o) => { const f = (o || {}).f || 21, c = (o || {}).c || INKX, t = itL(tpX(n, v).replace("^2", "")) + (/\^2/.test(tpX(n, v)) ? `<tspan font-size="${f * .62}" dy="${-f * .34}">2</tspan>` : ""); if(d === 1) return `<text x="${f1n(x)}" y="${f1n(y + f * .34)}" font-size="${f}" text-anchor="middle" fill="${c}">${t}</text>`; const w = Math.max(tpX(n, v).length * .54, String(d).length * .56) * f + 4; return `<text x="${f1n(x)}" y="${f1n(y - f * .2)}" font-size="${f}" text-anchor="middle" fill="${c}">${t}</text><path d="M${f1n(x - w / 2)} ${f1n(y)}h${f1n(w)}" stroke="${c}" stroke-width="1.5"/><text x="${f1n(x)}" y="${f1n(y + f * .86)}" font-size="${f}" text-anchor="middle" fill="${c}">${d}</text>`; };
  const spanH = (x0, x1, y, h) => `<path d="M${f1n(x0)} ${y + 7}V${y}H${f1n(x1)}v7" fill="none" stroke="${INKX}" stroke-width="1.5"/>${h}`, spanV = (y0, y1, x, h, r) => `<path d="M${x + (r ? -7 : 7)} ${f1n(y0)}H${x}V${f1n(y1)}h${r ? -7 : 7}" fill="none" stroke="${INKX}" stroke-width="1.5"/>${h}`;
  const RCT = (x, y, w, h, f, s, o) => `<rect x="${f1n(x)}" y="${f1n(y)}" width="${f1n(w)}" height="${f1n(h)}" fill="${f}" stroke="${s || INKX}" stroke-width="${(o || {}).w || 1.7}"${(o || {}).d ? ' stroke-dasharray="6 5"' : ""}/>`;
  /* the strip: a the part along it, f the part down it. o.col, o.row: cut that way · o.tick: marks at the edge · o.g1: the grey part · o.g2: what is taken (green on the key) */
  const strP = (a, f, o) => { o = o || {}; const [n1, d1] = a, [n2, d2] = f, W = o.W || 430, H = o.h || 104, l = 4, t = o.lab ? 66 : 36, cw_ = W / d1, rh = H / d2, w1 = cw_ * n1; let h = spanH(l, l + W, 24, `<text x="${l + W / 2}" y="17" font-size="21" text-anchor="middle" font-style="italic" fill="${INKX}">x</text>`); if(o.lab) h += spanH(l, l + w1, 58, frT(l + w1 / 2, 40, n1, d1, "x", { f:15 }));
    if(o.g1) h += RCT(l, t, w1, H, GR1, "none"); if(o.g2) h += RCT(l, t, w1, rh * n2, o.key ? GR2 : "#9ca3af", "none"); h += RCT(l, t, W, H, "none", INKX, { w:2 }); if(o.col) for(let i = 1; i < d1; i++) h += `<path d="M${f1n(l + i * cw_)} ${t}V${t + H}" stroke="${INKX}" stroke-width="1.5"/>`; if(o.row) for(let i = 1; i < d2; i++) h += `<path d="M${l} ${f1n(t + i * rh)}H${l + W}" stroke="${INKX}" stroke-width="1.5"/>`;
    if(o.tick){ for(let i = 1; i < d1 && !o.col; i++) h += `<path d="M${f1n(l + i * cw_)} ${t}v9M${f1n(l + i * cw_)} ${t + H}v-9" stroke="${INKX}" stroke-width="1.5"/>`; for(let i = 1; i < d2 && !o.row; i++) h += `<path d="M${l} ${f1n(t + i * rh)}h9M${l + W} ${f1n(t + i * rh)}h-9" stroke="${INKX}" stroke-width="1.5"/>`; } return svgA(W + 8, t + H + 4, h, "A strip that is x long"); };
  /* the square (x by x), or x by y */
  const sqrP = (a, b, o) => { o = o || {}; const v = o.y ? "y" : "x", S = o.S || 210, Hh = o.y ? 160 : S, l = 62, t = o.S ? 50 : 58, [n1, d1] = a, [n2, d2] = b, cw_ = S / d1, rh = Hh / d2, w = cw_ * n1, hh = rh * n2; let h = ""; if(o.g) h += RCT(l, t, w, hh, o.key ? GR2 : GR1, "none"); h += RCT(l, t, S, Hh, "none", INKX, { w:2, d:o.dash }); if(o.rect) h += RCT(l, t, w, hh, "none", INKX, { w:2.4 });
    if(o.cut){ for(let i = 1; i < d1; i++) h += `<path d="M${f1n(l + i * cw_)} ${t}V${t + Hh}" stroke="${INKX}" stroke-width="1.4"/>`; for(let i = 1; i < d2; i++) h += `<path d="M${l} ${f1n(t + i * rh)}H${l + S}" stroke="${INKX}" stroke-width="1.4"/>`; } if(o.tick){ for(let i = 1; i < d1; i++) h += `<path d="M${f1n(l + i * cw_)} ${t}v9M${f1n(l + i * cw_)} ${t + Hh}v-9" stroke="${INKX}" stroke-width="1.4"/>`; for(let i = 1; i < d2; i++) h += `<path d="M${l} ${f1n(t + i * rh)}h9M${l + S} ${f1n(t + i * rh)}h-9" stroke="${INKX}" stroke-width="1.4"/>`; }
    h += `<text x="${l + S / 2}" y="${t + Hh + 26}" font-size="22" text-anchor="middle" font-style="italic" fill="${INKX}">x</text><text x="${l + S + 16}" y="${t + Hh / 2 + 7}" font-size="22" text-anchor="middle" font-style="italic" fill="${INKX}">${v}</text>`; if(o.lab !== 0) h += spanH(l, l + w, t - 9, frT(l + w / 2, t - 32, n1, d1, "x", { f:o.S ? 15 : 18 })) + spanV(t, t + hh, l - 9, o.q ? `<text x="${l - 26}" y="${f1n(t + hh / 2 + 8)}" font-size="24" text-anchor="middle" fill="${INKX}">?</text>` : frT(l - 28, t + hh / 2, n2, d2, v, { f:o.S ? 15 : 18 }), 0); if(o.in) h += o.in(l + w / 2, t + hh / 2); return svgA(l + S + 30, t + Hh + 34, h, `A ${o.y ? "rectangle" : "square"} that is x wide`); };
  /* a length and one piece of another, cut into the same small parts: a is N of them, b is M, and x is L */
  const fitP = (a, b, o) => { o = o || {}; const { L, N, M } = FTQ(a, b), m = Math.max(L, N, M), u = (o.W || 430) / m, l = 4, H = o.W ? 28 : 36; let h = RCT(l, 26, u * L, 12, "none", INKX, { w:1.5 }) + `<text x="${f1n(l + u * L / 2)}" y="19" font-size="21" text-anchor="middle" font-style="italic" fill="${INKX}">x</text>`; for(let i = 1; i < L; i++) h += `<path d="M${f1n(l + i * u)} 26v12" stroke="${INKX}" stroke-width="1"/>`;
    const bar = (n, y, z, f, k) => { let s = RCT(l, y, u * n, H, f, INKX, { w:2 }); for(let i = 1; i < n; i++) s += o.cut ? `<path d="M${f1n(l + i * u)} ${y}v${H}" stroke="${INKX}" stroke-width="1.1"/>` : o.tick ? `<path d="M${f1n(l + i * u)} ${y}v7M${f1n(l + i * u)} ${y + H}v-7" stroke="${INKX}" stroke-width="1.1"/>` : ""; return s + frT(l + u * (o.ring && k ? Math.max(n, Math.ceil(N / M) * M) : n) + 22, y + H / 2, z[0], z[1], "x", { f:19 }); }; h += bar(N, 56, a, GR1, 1) + bar(M, 116, b, "#fff"); let H2 = 158;
    if(o.ring){ const w = Math.floor(N / M), r = N % M; for(let i = 0; i < w; i++) h += `<rect x="${f1n(l + i * u * M + 3)}" y="53" width="${f1n(u * M - 6)}" height="42" rx="12" fill="none" stroke="${KOK}" stroke-width="3"/>`; if(r) h += `<rect x="${f1n(l + w * u * M + 3)}" y="53" width="${f1n(u * M - 6)}" height="42" rx="12" fill="none" stroke="${KOK}" stroke-width="2.4" stroke-dasharray="7 5"/>`; } return svgA(Math.max(o.W ? l + u * L + 6 : 438, l + u * Math.max(N, M) + 48, l + u * (o.ring ? Math.ceil(N / M) * M : 0) + 48), H2, h, "Two strips"); };
  /* a bar in d equal parts, n of them known */
  const barP = (n, d, a, key, one, W0) => { const W = W0 || 430, u = W / d, l = 4; let h = spanH(l, l + u * n, 44, frT(l + u * n / 2, 22, a[0], a[1], "x", { f:18 })); for(let i = 0; i < d; i++) h += RCT(l + i * u, 54, u, 54, i < n ? GR1 : "#fff", INKX, { w:1.8, d:i >= n }) + (key ? frT(l + (i + .5) * u, 78, one.n, one.d, "x", { f:Math.min(20, u * .4), c:KOK }) : ""); h += `<path d="M${l} 116v7H${l + W}v-7" fill="none" stroke="${INKX}" stroke-width="1.5"/><text x="${l + W / 2}" y="142" font-size="17" text-anchor="middle" fill="${INKX}" style="font-family:var(--uiFont, Inter),sans-serif;font-weight:700">the whole bar</text>`; return svgA(W + 8, 148, h, `A bar in ${d} equal parts`); };
  /* pieces of x/d in a row, x marked, o.n of them shaded in lots */
  const rowX = (d, m, k, n, key) => { const T = Math.max(d, m), u = 430 / T, l = 4; let h = ""; for(let j = 0; (j + 1) * d <= T + .01; j++) h += spanH(l + j * d * u, l + (j + 1) * d * u, 26, `<text x="${f1n(l + (j + .5) * d * u)}" y="19" font-size="21" text-anchor="middle" font-style="italic" fill="${INKX}">x</text>`); for(let i = 0; i < T; i++) h += RCT(l + i * u, 42, u, 38, key && i < k * n ? Math.floor(i / n) % 2 ? "#bbf7d0" : "#4ade80" : "#fff", INKX, { w:1.5 }); return svgA(438, 84, h, `${T} pieces, each one x over ${d}`); };
  const PW = (svg, k, mx) => picS(svg, k || .172, mx || HALFW);

  /* ---------- A: a part of a part ---------- */
  const partZ = li => { const D = li === 0 ? [2, 3, 4, 5] : li === 1 ? [3, 4, 5] : [3, 4, 5, 6], d1 = pick(D), d2 = pick(li === 0 ? [2, 3, 4] : [2, 3, 4, 5]), a = li === 0 ? [1, d1] : frF(d1, d1), f = li === 0 ? [1, d2] : frF(d2, d2); return !a || !f || d1 * d2 > 24 || li === 1 && a[0] === 1 || li > 1 && a[0] * f[0] < 2 ? null : { a, f }; };
  function wPartD(level, i, o, used){
    const li = li_(level);
    if(li < 3){ const { a, f } = uq(used, () => { const z = partZ(li); return z && (li < 2 || gcF(NNF(z.a, z.f), DDF(z.a, z.f)) > 1) ? z : null; }, z => "A" + z.a + z.f), N = NNF(a, f), D = DDF(a, f), r = rtF(N, D);
      return PRQ("pt" + a + f, { cc:"wsFigA", ask:li === 0 ? `The strip is ${XE("x")} long. The grey part is ${FA(a, "x")}. Shade ${FA(f, "")} of the grey part.` : li === 1 ? `The strip is ${XE("x")} long. The grey part is ${FA(a, "x")}. Use a ruler to cut the strip into ${f[1]} rows. Then shade ${FA(f, "")} of the grey part.` : `The strip is ${XE("x")} long. Cut it up to show ${FA(f, "")} of ${FA(a, "x")}, and shade it. Use the marks.`,
        fig:() => PW(strP(a, f, li === 0 ? { col:1, row:1, g1:1 } : li === 1 ? { col:1, tick:1, g1:1 } : { tick:1 })), figKey:() => PW(strP(a, f, { col:1, row:1, g1:1, g2:1, key:1 })),
        steps:(L, key) => (li < 2 ? LNZ(NWF(WD0("Pieces in the whole strip:"), NBX(key, D)), li ? NWF(WD0("Pieces you shaded:"), NBX(key, N)) : "") : "") + LNZ(NWF(li ? XE(T2(fA(f, ""), "×", fA(a, "x"))) : partOf(f, a), "<span>=</span>", FRB(key, F1(N, D, "x"))), li > 1 ? NWF(WD0("Simplest form:"), FRB(key, RX(r, "x"))) : ""), why:`${ROWS(f, a)}, make ${D} equal pieces of ${XE("x")}. ${N === 1 ? "One is" : `${cw(N)} are`} taken.${li > 1 ? ` ${gcF(N, D)} goes into both.` : ""}` }); }
    const { a, b } = uq(used, () => { const z = partZ(2); return z && z.a[1] !== z.f[1] && z.a[0] / z.a[1] !== z.f[0] / z.f[1] ? { a:z.a, b:z.f } : null; }, z => "A" + z.a + z.b), N = NNF(a, b), D = DDF(a, b), two = key => `<div class="shR"><div>${PW(strP(a, b, key ? { col:1, row:1, g1:1, g2:1, key:1 } : { tick:1, h:84 }))}</div><div>${PW(strP(b, a, key ? { col:1, row:1, g1:1, g2:1, key:1 } : { tick:1, h:84 }))}</div></div>`;
    return PRQ("p2" + a + b, { full:true, cc:"wsShr", ask:`Ravi: “${partOf(b, a)} can’t be the same as ${partOf(a, b)}.” Show ${partOf(b, a)} on the first strip, and ${partOf(a, b)} on the second. Is Ravi right?`, fig:() => two(0), figKey:() => two(1), steps:(L, key) => LNZ(NWF(WD0("They are"), FRB(key, F1(N, D, "x")), WD0("and"), FRB(key, F1(N, D, "x")))) + HOWM(key, 2, "Would it be the same for any two fractions? How do you know?"), why:`No. Both are ${N} of the ${D} pieces of ${XE("x")}. The same tops are multiplied, and the same bottoms, so it always works.` });
  }
  /* ---------- B: lots of it ---------- */
  function wLotsD(level, i, o, used){
    const li = li_(level);
    if(li < 2){ const { k, a } = uq(used, () => { const d = pick(li ? [4, 5, 7, 8] : [3, 4, 5, 6]), n = li ? frF(d, d)[0] : 1, k = rnd(2, li ? 4 : 5), m = k * n; return n === d - 1 && n > 3 || m > 2 * d || m === d || li && n < 2 || li && gcF(m, d) > 1 ? null : { k, a:[n, d] }; }, z => "B" + z.k + z.a), m = k * a[0], d = a[1], T = m > d ? 2 * d : d; return PRQ("lt" + k + a, { cc:"wsFigA", ask:`Each piece is ${F1(1, d, "x")}. Shade ${k} lots of ${FA(a, "x")}.`, fig:() => PW(rowX(d, T, k, a[0])), figKey:() => PW(rowX(d, T, k, a[0], 1)), steps:(L, key) => LNZ(NWF(WD0("Pieces shaded:"), NBX(key, m)), NWF(XE(T2(k, "×", fA(a, "x"))), "<span>=</span>", FRB(key, F1(m, d, "x")))) + (li ? HOWM(key, 1, `Why is it not ${F1(m, k * d, "x")}?`) : RING("Altogether, they are", [`less than ${XE("x")}`, `more than ${XE("x")}`], m > d ? 1 : 0, key)), why:li ? `The pieces don’t get smaller. There are just more of them, and each one is still ${F1(1, d, "x")}.` : `${cw(m)} pieces of ${F1(1, d, "x")}, and ${d} of them make ${XE("x")}.` }); }
    if(li === 2){ const S = uq(used, () => setOf(() => { const z = lotsZ("medium", true), k = pick([z.k, z.a[1], 2 * z.a[1], rnd(2, 9)]); return NNF([k, 1], z.a) > 60 ? null : [k, z.a]; }, 4, z => String(z[0]) + z[1], Z => Z.some(z => gcF(z[0], z[1][1]) > 1 && z[0] % z[1][1])), z => "B" + JSON.stringify(z)); return PRQ("lm" + JSON.stringify(S), { full:true, cc:"wsLong", ask:"Write each answer in simplest form.", steps:(L, key) => PA(S.map(([k, a], j) => [`${XE(j % 2 ? T2(fA(a, "x"), "×", k) : T2(k, "×", fA(a, "x")))} =`, RX(rtF(k * a[0], a[1]), "x"), "m"]), key, false, "tall"), why:"The pieces stay the same size, so only the top is multiplied." }); }
    const { d, n, k, e, g } = uq(used, () => { const d = pick([5, 7, 8, 9]), n = rnd(2, 4), k = rnd(2, 4), e = pick([5, 7, 9]), g = rnd(2, 4); return gcF(n, d) > 1 || gcF(k * n, d) > 1 || k === g ? null : { d, n, k, e, g }; }, z => "B" + JSON.stringify(z)), S = [[`@ × {${n}x}/{${d}} = {${k * n}x}/{${d}}`, String(k)], [`${g} × @ = {${2 * g}x}/{${e}}`, `{2x}/{${e}}`], [`@ × {${n}x}/{${d}} = ${cf1(n, "x")}`, String(d)], [`@ × {x}/{${2 * g}} = {x}/{2}`, String(g)]]; return PRQ("ls" + JSON.stringify([d, n, k, e, g]), { full:true, cc:"wsLong", ask:"What is missing?", steps:(L, key) => GPS(S, key, "tall") + HOWM(key, 1, `Look at the third one. Which number always turns a fraction of ${XE("x")} into a whole number of ${XE("x")}s?`), why:`The bottom number, or any multiple of it: ${XE(T2(d, "×", `{${n}x}/{${d}}`))} is ${XE(cf1(n, "x"))}.` });
  }
  /* ---------- C: two lengths make an area ---------- */
  const recZ = (li, y) => until(() => { const D = li === 0 ? [2, 3, 4, 5] : [2, 3, 4, 5, 6], d1 = pick(D), d2 = pick(D), a = li === 0 ? [1, d1] : frF(d1, d1), b = li === 0 ? [1, d2] : frF(d2, d2); return a && b && d1 * d2 <= 30 ? { a, b } : null; }, z => li === 0 ? z.a[1] !== z.b[1] || half(.15) : z.a[0] * z.b[0] > 1 && !(z.a[0] === z.a[1] || z.b[0] === z.b[1]));
  function wRectD(level, i, o, used){
    const li = li_(level);
    if(li < 2){ const { a, b } = uq(used, () => recZ(li), z => "C" + z.a + z.b), N = NNF(a, b), D = DDF(a, b); return PRQ("rc" + a + b, { cc:"wsFigA", ask:li === 0 ? `The square is ${XE("x")} wide and ${XE("x")} high. Shade the rectangle that is ${FA(a, "x")} wide and ${FA(b, "x")} high.` : `The square is ${XE("x")} wide and ${XE("x")} high. Use the marks to cut it up. Then shade the rectangle that is ${FA(a, "x")} wide and ${FA(b, "x")} high.`, fig:() => PW(sqrP(a, b, li === 0 ? { cut:1 } : { tick:1 })), figKey:() => PW(sqrP(a, b, { cut:1, g:1, key:1 })),
        steps:(L, key) => LNZ(NWF(WD0("Pieces in the square:"), NBX(key, D)), li ? NWF(WD0("Pieces shaded:"), NBX(key, N)) : "") + LNZ(NWF(WD0("Area of the square:"), key ? GX("x^2") : LNF("xs")), NWF(WD0("Area of the rectangle:"), FRB(key, F1(N, D, "xx")))), why:`${XE("x × x")} is ${XE("x^2")}. The rectangle is ${N === 1 ? "one" : N} of the ${D} equal pieces.` }); }
    if(li === 2){ const y = i % 2 === 1, { a, b } = uq(used, () => recZ(2), z => "C" + z.a + z.b), v = y ? "xy" : "xx", r = prF(a, b), V = y ? { x:a[1] * 2, y:b[1] * 2 } : { x:lcF(a[1], b[1]) }, s1 = V.x * a[0] / a[1], s2 = (y ? V.y : V.x) * b[0] / b[1]; return PRQ("rm" + a + b + v, { cc:"wsFigA", ask:"Find the area of the rectangle in simplest form. Then test your answer with numbers.", fig:() => PW(sqrP(a, b, { rect:1, dash:1, g:1, y })), steps:(L, key) => LNZ(NWF(WD0("Area ="), FRB(key, RX(r, v)))) + LNZ(NWF(WD0(y ? `When ${isX("x", V.x)} and ${isX("y", V.y)},` : `When ${isX("x", V.x)},`)), NWF(WD0("the sides are"), NBX(key, s1), WD0("and"), NBX(key, s2))) + LNZ(NWF(WD0("The area is"), NBX(key, s1 * s2, "s")), NWF(WD0("Your answer gives"), NBX(key, s1 * s2, "s"))), why:`${XE(T2(fA(a, "x"), "×", fA(b, y ? "y" : "x")))} = ${F1(NNF(a, b), DDF(a, b), v)}${gcF(NNF(a, b), DDF(a, b)) > 1 ? ` = ${RX(r, v)}` : ""}. The two numbers should be the same.` }); }
    const [n, d] = uq(used, () => pick([[3, 8], [3, 10], [5, 12], [2, 15], [5, 6], [3, 20], [4, 15], [7, 12], [5, 18]]), z => "C" + z), P = upTo(d).map(k => k + 1).filter(k => k > 1 && k < d && d % k === 0), A1 = [[n, P[0]], [1, d / P[0]]], A2 = [[1, P[0]], [n, d / P[0]]]; return PRQ("rs" + n + d, { full:true, cc:"wsDrw", ask:`Sketch two different rectangles that both have an area of ${F1(n, d, "xx")}. Write an algebraic fraction on every side.`, steps:(L, key) => (key ? "" : DRB(36)) + LNZ(NWF(WD0("Sides:"), FRB(key, FA(A1[0], "x")), WD0("and"), FRB(key, FA(A1[1], "x"))), NWF(WD0("Sides:"), FRB(key, FA(A2[0], "x")), WD0("and"), FRB(key, FA(A2[1], "x")))), why:`One way. The tops have to multiply to make ${XE(tpX(n, "xx"))}, and the bottoms have to multiply to make ${d}.` });
  }
  /* ---------- D: multiply ---------- */
  const mulZ = (li, k) => { if(li === 0){ const z = until(() => ({ a:frF(3, 7), f:frF(2, 5) }), z => gcF(NNF(z.a, z.f), DDF(z.a, z.f)) === 1 && DDF(z.a, z.f) <= 35); return { p:z.f, pv:"", q:z.a, qv:"x", v:"x" }; } const sq = k % 2 === 1, xy = li > 2 && k % 4 === 3, z = until(() => ({ a:frF(3, li > 2 ? 9 : 7), f:frF(2, li > 2 ? 8 : 6) }), z => DDF(z.a, z.f) <= (li > 2 ? 72 : 42) && (k % 3 ? gcF(NNF(z.a, z.f), DDF(z.a, z.f)) > 1 : true)), v = xy ? "xy" : sq ? "xx" : "x"; return { p:z.f, pv:sq ? "x" : "", q:z.a, qv:xy ? "y" : "x", v }; };
  function wMulD(level, i, o, used){
    const li = li_(level), n = li < 2 ? 3 : 4, S = uq(used, () => setOf(k => mulZ(li, k), n, z => String(z.p) + z.q), z => "D" + JSON.stringify(z.map(y => [y.p, y.q])));
    const e = z => li > 1 && z.pv === "" && z.p[0] * z.q[0] % 2 ? T2(fA(z.q, z.qv), "×", fA(z.p, "")) : T2(fA(z.p, z.pv), "×", fA(z.q, z.qv)); if(li > 2){ const c = until(() => frF(3, 7), z => z[0] > 1); if(c) S[3] = { sq:c, v:"xx" }; }
    return PRQ("ml" + JSON.stringify(S), { full:li > 0, cc:li < 2 ? "wsMul" : "wsLong", ask:li < 2 ? "Multiply the tops, and multiply the bottoms." : "Work out each one in simplest form.", steps:(L, key) => li < 2 ? S.map((z, j) => { const N = NNF(z.p, z.q), D = DDF(z.p, z.q), r = prF(z.p, z.q); return `<div class="stp ind frS"><span class="dL">${"abc"[j]}</span><span class="nwf">${XE(e(z))}<span>=</span>${FRX(key, [topH2(z.p[0], z.pv), topH2(z.q[0], z.qv)], [z.p[1], z.q[1]])}<span>=</span>${FRB(key, F1(N, D, z.v))}${r.d === D ? "" : `<span>=</span>${FRB(key, RX(r, z.v))}`}</span></div>`; }).join("") : PA(S.map(z => z.sq ? [`${XE(`(${fA(z.sq, "x")})^2`)} =`, F1(z.sq[0] * z.sq[0], z.sq[1] * z.sq[1], "xx"), "m"] : [`${XE(e(z))} =`, RX(prF(z.p, z.q), z.v), "m"]), key, false, "tall"), why:li === 0 ? `A number times a length is a length, so ${XE("x")} is on top.` : li === 1 ? `Is it a part of a length, or a length times a length? Only then is it ${XE("x^2")}.` : "Look for something to simplify before you multiply." });
  }
  /* ---------- E: simplify first ---------- */
  const facL = (n, v) => (n === 1 ? [] : prmS(n).map(String)).concat(v === "xx" ? ["x", "x"] : v === "xy" ? ["x", "y"] : v ? [v] : []);
  function wFirstD(level, i, o, used){
    const li = li_(level);
    if(li < 3){ const { p, q } = uq(used, () => { const p = frF(2, li ? 9 : 5), q = frF(3, li ? 10 : 7), N = NNF(p, q), D = DDF(p, q), T = facL(p[0]).concat(facL(q[0], "x")), B = facL(p[1]).concat(facL(q[1])), P = pairsQ(T, B); return P.length !== (li === 0 ? 1 : 2) && !(li === 1 && P.length === 1 && T.length + B.length > 5) || T.length > 5 || B.length > 5 || li === 0 && T.length + B.length > 5 || N / D === 0 ? null : { p, q }; }, z => "E" + z.p + z.q), T = facL(p[0]).concat(facL(q[0], "x")), B = facL(p[1]).concat(facL(q[1])), P = pairsQ(T, B), r = prF(p, q); return PRQ("fi" + p + q, { cc:"wsFigA", ask:li < 2 ? `This is ${X3(fA(p, ""), "×", fA(q, "x"))}, with every top and every bottom as a multiplication. Cross out each pair that makes 1.` : `Write the tops and the bottoms of ${X3(fA(p, ""), "×", fA(q, "x"))} as multiplications. Cross out each pair that makes 1.`, fig:L => li < 2 || L < 2 ? PW(faA(T, B)) : "", figKey:() => PW(faA(T, B, P)), steps:(L, key) => (li === 2 && L >= 2 && !key ? `<div class="stp ind">${WD0("Tops:")}<span class="ln"></span></div><div class="stp ind">${WD0("Bottoms:")}<span class="ln"></span></div>` : "") + LNZ(NWF(WD0("What is left:"), FRB(key, RX(r, "x")))), why:`${cw(P.length)} ${P.length === 1 ? "pair makes" : "pairs make"} 1, and multiplying by 1 changes nothing.` }); }
    const S = uq(used, () => setOf(() => { const [a, b, c, d] = [rnd(2, 5), rnd(2, 5), rnd(4, 9), rnd(4, 9)], y = pick(["", "x", "x"]); return gcF(a, b) > 1 || c === d || gcF(c, d) > 1 || a === c || b === d ? null : { p:[a * c, b * d], q:[d, c], y, big:[a * c * d, b * d * c] }; }, 3, z => String(z.p) + z.q, Z => Z.every(z => z.p[0] !== z.p[1])), z => "E" + JSON.stringify(z)); return PRQ("fb" + JSON.stringify(S), { full:true, cc:"wsLong", ask:"Simplify first, so the numbers stay small. Show what you divided by.", steps:(L, key) => PA(S.map(z => [`${XE(T2(fA(z.p, z.y), "×", fA(z.q, "x")))} =`, RX(prF(z.p, z.q), z.y ? "xx" : "x"), "m"]), key, true, "tall one") + HOWM(key, 1, `What would the top and the bottom of the first one be if you multiplied first?`), why:`${XE(fx(S[0].big[0], S[0].big[1], S[0].y ? "xx" : "x"))}. It is the same amount, but it takes longer to simplify.` });
  }

  /* ---------- F: how many fit? ---------- */
  const fitZ = (li, ex) => { const a = frF(1, 9, null), b = frF(2, 12); if(!a || !b) return null; const { L, N, M } = FTQ(a, b), w = N / M; return a[1] === b[1] && half(.7) || L > (li ? 12 : 12) || L < 4 || a[0] > a[1] || String(a) === String(b) || (ex ? N % M || w < 2 || w > 6 : N % M === 0 || N < M || w > 4) || M > 5 ? null : { a, b, L, N, M, w, v:divF(a, b) }; };
  function wFitD(level, i, o, used){
    const li = li_(level);
    if(li < 2){ const z = uq(used, () => { const z = fitZ(li, true); return z && (li === 0 ? z.M > 1 || half(.2) : z.a[1] !== z.b[1]) ? z : null; }, z => "F" + z.a + z.b), { a, b, L, N, M } = z; return PRQ("ft" + a + b, { cc:"wsFigA", ask:li === 0 ? `Both strips are cut into pieces of ${F1(1, L, "x")}. How many times does ${FA(b, "x")} fit along ${FA(a, "x")}? Put a ring round each one.` : `Use the marks to cut both strips into pieces of ${F1(1, L, "x")}. Then put a ring round every ${FA(b, "x")} along ${FA(a, "x")}.`, fig:() => PW(fitP(a, b, li === 0 ? { cut:1 } : { tick:1 })), figKey:() => PW(fitP(a, b, { cut:1, ring:1 })), steps:(L_, key) => (li ? LNZ(NWF(WD0("Pieces:"), NBX(key, N), "<span>÷</span>", NBX(key, M))) : "") + LNZ(NWF(XE(DV(a, b)), "<span>=</span>", NBX(key, N / M, "s"))) + HOWM(key, 1, li ? `${XE("x")} gets twice as long. Does the answer change?` : `Why is there no ${XE("x")} in the answer?`), why:li ? "No. Both strips get twice as long, so the same number still fits." : `It says how many fit. That is a number, however long ${XE("x")} is.` }); }
    if(li === 2){ const S = uq(used, () => setOf(() => fitZ(2, false) || fitZ(2, true), 4, z => String(z.a) + z.b, Z => Z.filter(z => z.N % z.M).length > 1), z => "F" + JSON.stringify(z.map(y => [y.a, y.b]))); return PRQ("fm" + JSON.stringify(S.map(z => [z.a, z.b])), { full:true, cc:"wsWide", ask:`Cut both lengths into pieces of the same size. Then divide the counts. ${NOT0}`, steps:(L, key) => TA(["How many fit?", "Pieces of this size", "Divide the counts", "Answer"], S.map(z => [XE(DV(z.a, z.b)), { a:F1(1, z.L, "x") }, `<span class="nwf">${NBX(key, z.N)}<span>÷</span>${NBX(key, z.M)}</span>`, { a:CX(z.v) }]), key, "fitT"), why:"Any size that works for both bottoms will do. The answer comes out the same." }); }
    const z = uq(used, () => { const z = fitZ(3, false); return z && z.a[1] !== z.b[1] ? z : null; }, z => "F" + z.a + z.b), { a, b, L, N, M } = z; return PRQ("fr" + a + b, { full:true, cc:"wsLong", ask:`Work out both. ${NOT0}`, steps:(l, key) => PA([[`${XE(DV(a, b))} =`, RX(z.v, ""), "m"], [`${XE(DV(b, a))} =`, RX(rtF(z.v.d, z.v.n), ""), "m"]], key, false, "tall") + HOWM(key, 2, "What do you notice about the two answers? Will it happen every time? Use the counts to explain."), why:`Cut both into pieces of ${F1(1, L, "x")}: one is ${nbH(`${N} ÷ ${M}`)}, and the other is ${nbH(`${M} ÷ ${N}`)}. Swapping the two lengths swaps the top and the bottom, so the answers are always reciprocals.` });
  }
  /* ---------- G: the bit that is left over ---------- */
  function wLeftD(level, i, o, used){
    const li = li_(level);
    if(li < 2){ const z = uq(used, () => { const z = fitZ(li, false); return z && z.M > 1 && z.M <= 4 && z.w < 3.99 ? z : null; }, z => "G" + z.a + z.b), { a, b, L, N, M } = z, w = Math.floor(N / M), r = N % M; return PRQ("lf" + a + b, { cc:"wsFigA", ask:li === 0 ? `Both strips are cut into pieces of ${F1(1, L, "x")}. Put a ring round each whole ${FA(b, "x")} that fits along ${FA(a, "x")}.` : `Cut both strips into pieces of ${F1(1, L, "x")}. Put a ring round each whole ${FA(b, "x")} that fits along ${FA(a, "x")}.`, fig:() => PW(fitP(a, b, li === 0 ? { cut:1 } : { tick:1 })), figKey:() => PW(fitP(a, b, { cut:1, ring:1 })), steps:(L_, key) => LNZ(NWF(WD0("Whole ones:"), NBX(key, w)), NWF(WD0("Pieces left over:"), NBX(key, r))) + LNZ(NWF(WD0(`Pieces in one whole ${FA(b, "x")}:`), NBX(key, M))) + LNZ(NWF(WD0("What fraction of one is left over?"), FRB(key, F1(r, M, "")))) + LNZ(NWF(XE(DV(a, b)), "<span>=</span>", key ? gK(CX(z.v)) : LNF("s"))), why:`What is left is ${F1(r, L, "x")} long, but it is ${F1(r, M, "")} of a ${FA(b, "x")}. The answer counts how many ${FA(b, "x")}s there are.` }); }
    const z = uq(used, () => { const z = fitZ(2, false); return z && z.M > 1 && z.w < 3.99 ? z : null; }, z => "G" + z.a + z.b), { a, b, L, N, M, v } = z, w = Math.floor(N / M), r = N % M;
    if(li === 2) return PRQ("lt" + a + b, { full:true, cc:"wsDrw", ask:`${DV(a, b) && ""}Ava says ${XE(DV(a, b))} is ${XE(`${w}{${r}}/{${L}}`)}. Tom says it is ${CX(v)}. Draw two strips to find out who is right.`, steps:(l, key) => (key ? `<div class="gfig">${PW(fitP(a, b, { cut:1, ring:1 }))}</div>` : DRB(30)) + RING("Who is right?", ["Ava", "Tom"], 1, key) + HOWM(key, 1, "What did the other one get wrong?"), why:`${cap(sumU(r, "piece"))} of ${F1(1, L, "x")} ${r === 1 ? "is" : "are"} left. Ava wrote it as a part of ${XE("x")}. It should be a part of ${FA(b, "x")}, which is ${M} pieces: ${F1(r, M, "")}.` });
    const S = uq(used, () => setOf(() => { const z = fitZ(3, false); return z && z.M > 1 ? { a:z.b, b:z.a, v:rtF(z.M, z.N), L:z.L, N:z.M, M:z.N } : null; }, 2, z => String(z.a) + z.b), z => "G" + JSON.stringify(z.map(y => [y.a, y.b]))); return PRQ("ll" + JSON.stringify(S.map(z => [z.a, z.b])), { full:true, cc:"wsLong", ask:`Say if the answer will be more than 1 or less than 1. Then work it out. ${NOT0}`, steps:(l, key) => S.concat([{ a, b, v }]).map((q, j) => `<div class="stp ind frS"><span class="dL">${"abc"[j]}</span><span class="nwf">${XE(DV(q.a, q.b))}</span><span class="nwf">${CW(["less than 1", "more than 1"], key ? q.v.v > 1 ? 1 : 0 : -1)}</span><span class="nwf"><span>=</span>${key ? gK(CX(q.v)) : LNF("m")}</span></div>`).join("") + HOWM(key, 1, "How can you tell before you work it out?"), why:"Compare the two lengths. If the second one is longer, not even one whole one fits." });
  }
  /* ---------- H: share it, or find the whole ---------- */
  function wShareD(level, i, o, used){
    const li = li_(level);
    if(li === 0){ const { a, k } = uq(used, () => { const a = [pick([1, 1, 2]), pick([3, 4, 5])]; return gcF(...a) > 1 ? null : { a, k:rnd(2, 4) }; }, z => "H" + z.a + z.k), D = a[1] * k, N = a[0], r = rtF(N, D); return PRQ("sh" + a + k, { cc:"wsFigA", ask:`The strip is ${XE("x")} long. The grey part is ${FA(a, "x")}. It is shared equally between ${k}. Shade one share.`, fig:() => PW(strP(a, [1, k], { col:1, row:1, g1:1 })), figKey:() => PW(strP(a, [1, k], { col:1, row:1, g1:1, g2:1, key:1 })), steps:(L, key) => LNZ(NWF(XE(T2(fA(a, "x"), "÷", k)), "<span>=</span>", FRB(key, F1(N, D, "x")))) + LNZ(NWF(WD0(`It is the same as`), FRB(key, F1(1, k, "")), "<span>×</span>", FA(a, "x"))), why:`Sharing between ${k} is taking one of ${k} equal parts: ${F1(1, k, "")} of it.${r.d === D ? "" : ` ${F1(N, D, "x")} is ${RX(r, "x")}.`}` }); }
    if(li === 1){ const { a, f } = uq(used, () => { const f = frF(3, 6, n => n > 1), a = frF(2, 5); return { a, f }; }, z => "H" + z.a + z.f), one = rtF(a[0], a[1] * f[0]), v = rtF(a[0] * f[1], a[1] * f[0]); return PRQ("wh" + a + f, { cc:"wsFigA", ask:`${FA(f, "")} of a bar is ${FA(a, "x")} long. Write how long each part is, in the parts.`, fig:() => PW(barP(f[0], f[1], a)), figKey:() => PW(barP(f[0], f[1], a, 1, one)), steps:(L, key) => LNZ(NWF(WD0(`One ${PTN[f[1]][0]}:`), XE(T2(fA(a, "x"), "÷", f[0])), "<span>=</span>", FRB(key, RX(one, "x")))) + LNZ(NWF(WD0("The whole bar:"), XE(T2(f[1], "×", "")), FRB(key, RX(one, "x")), "<span>=</span>", FRB(key, RX(v, "x")))) + LNZ(NWF(WD0("So"), XE(T2(fA(a, "x"), "÷", fA(f, ""))), "<span>=</span>", FRB(key, RX(v, "x")))), why:`Divide by ${f[0]} to find one part. Then multiply by ${f[1]} to find all of them.` }); }
    if(li === 2){ const Z = uq(used, () => { const f = frF(3, 6, n => n > 1), a = frF(3, 7), b = frF(3, 6), k = rnd(2, 5); return { f, a, b, k }; }, z => "H" + JSON.stringify(z)), { f, a, b, k } = Z, who = pick(PEOPLE), S = [[`${FA(f, "")} of a rope is ${FA(a, "x")} metres long. How long is the whole rope?`, rtF(a[0] * f[1], a[1] * f[0])], [`${who} pours ${FA(b, "x")} litres of juice equally into ${k} cups. How much is in each cup?`, rtF(b[0], b[1] * k)]]; return PRQ("ws" + JSON.stringify(Z), { full:true, cc:"wsLong", ask:"Write the division. Then work it out.", steps:(L, key) => S.map(([s, r], j) => `<div class="ind wt0"><span class="dL">${"ab"[j]}</span> ${s}</div>` + LNZ(NWF(WD0("Division:"), key ? GX(j ? T2(fA(b, "x"), "÷", k) : T2(fA(a, "x"), "÷", fA(f, ""))) : LNF("m")), NWF(WD0("Answer:"), key ? `${gK(RX(r, "x"))}` : LNF("s"), WD0(j ? "litres" : "metres")))).join(""), why:"The whole rope is longer than the part you know. One cup is less than all the juice." }); }
    return rq(used, i % 2 ? [paperW(dvStoryT), paperW(dvImpT)] : [paperW(dvImpT), paperW(dvStoryT)], level, "H", { n:2, full:true });
  }
  /* ---------- I: turn it over ---------- */
  function wTurnD(level, i, o, used){
    const li = li_(level);
    if(li === 0){ const S = uq(used, () => { const f = frF(3, 7, n => n > 1), g = frF(5, 9, n => n > 1), u = rnd(3, 9), w = rnd(2, 8); return u === w || String(f) === String(g) ? null : [[f[0], f[1]], [1, u], [w, 1], [g[0], g[1]]]; }, z => "I" + JSON.stringify(z)); return PRQ("rp" + JSON.stringify(S), { full:true, cc:"wsWide", ask:"Two numbers that multiply to make 1 are <b>reciprocals</b> of each other. Fill in the table.", steps:(L, key) => TA(["Number", "What do you multiply it by to make 1?", "Check"], S.map(z => [XE(fx(z[0], z[1], "")), { a:XE(fx(z[1], z[0], "")) }, { a:EQX(T2(fx(z[0], z[1], ""), "×", fx(z[1], z[0], "")), "1") }]), key, "recT") + HOWM(key, 1, "Is there a number that hasn’t got one?"), why:"Yes: 0. Nothing times 0 makes 1." }); }
    if(li === 1){ const S = uq(used, () => setOf(k => { const a = frF(2, 6), f = k === 0 ? [rnd(2, 5), 1] : frF(3, 7, n => n > 1), v = rtF(a[0] * f[1], a[1] * f[0]); return v.d > 30 ? null : { a, f, v }; }, 3, z => String(z.a) + z.f), z => "I" + JSON.stringify(z)); return PRQ("tn" + JSON.stringify(S), { cc:"wsMul", ask:"Turn over the one you divide by. Then multiply.", steps:(L, key) => S.map((z, j) => `<div class="stp ind frS"><span class="dL">${"abc"[j]}</span><span class="nwf">${XE(T2(fA(z.a, "x"), "÷", fA(z.f, "")))}<span>=</span>${XE(fA(z.a, "x"))}<span>×</span>${FRB(key, XE(fx(z.f[1], z.f[0], "")))}<span>=</span>${FRB(key, RX(z.v, "x"))}</span></div>`).join(""), why:`Dividing by ${FA(S[1].f, "")} is dividing by ${S[1].f[0]}, then multiplying by ${S[1].f[1]}.` }); }
    const S = uq(used, () => setOf(k => { const v = k % 2 ? "x" : "", a = frF(3, li > 2 ? 10 : 8), f = k === 2 && li === 2 ? [rnd(2, 6), 1] : frF(3, li > 2 ? 10 : 7), r = rtF(a[0] * f[1], a[1] * f[0]); return r.v === 1 || String(a) === String(f) || r.d > 40 || li > 2 && gcF(a[0] * f[1], a[1] * f[0]) < 3 ? null : { a, f, v, r }; }, 4, z => String(z.a) + z.f + z.v), z => "I" + JSON.stringify(z)), top = li > 2 ? ["", "", "x", ""] : ["", "", "", ""];
    return PRQ("tm" + JSON.stringify(S), { full:true, cc:"wsLong", ask:`Work out each one in simplest form. ${NOT0}`, steps:(L, key) => PA(S.map((z, j) => { const sq = top[j] && !z.v; return sq ? [`${XE(T2(fA(z.a, "xx"), "÷", fA(z.f, "x")))} =`, RX(z.r, "x"), "m"] : [`${XE(T2(fA(z.a, "x"), "÷", z.v && z.f[1] === 1 ? `(${fA(z.f, z.v)})` : fA(z.f, z.v)))} =`, z.v ? CX(z.r) : RX(z.r, "x"), "m"]; }), key, false, "tall") + (li > 2 ? HOWM(key, 1, `Which answers have no ${XE("x")}? Why?`) : ""), why:li > 2 ? `The ones where a length is divided by a length: ${XE("x ÷ x")} is 1.` : `A length ÷ a number is a length. A length ÷ a length is only a number.` });
  }
  /* ---------- J: an area and one side ---------- */
  function wSideD(level, i, o, used){
    const li = li_(level);
    if(li < 2){ const { a, b } = uq(used, () => recZ(li), z => "J" + z.a + z.b), P = prF(a, b), N = NNF(a, b), D = DDF(a, b), A = li ? [P.n, P.d] : [N, D]; return PRQ("sd" + a + b, { cc:"wsFigA", ask:`The square is ${XE("x")} wide and ${XE("x")} high. The grey rectangle has an area of ${F1(A[0], A[1], "xx")}, and it is ${FA(a, "x")} wide. How high is it?`, fig:() => PW(sqrP(a, b, { g:1, rect:1, cut:li === 0, dash:li > 0, q:1, in:li ? (x, y) => frT(x, y, A[0], A[1], "xx", { f:18 }) : null })), figKey:() => PW(sqrP(a, b, { g:1, rect:1, cut:1, key:1 })), steps:(L, key) => LNZ(NWF(XE(T2(fx(A[0], A[1], "xx"), "÷", fA(a, "x"))), "<span>=</span>", FRB(key, FA(b, "x")))) + LNZ(NWF(WD0("Check:"), FA(a, "x"), "<span>×</span>", FRB(key, FA(b, "x")), "<span>=</span>", FRB(key, F1(N, D, "xx")))), why:`An area ÷ a length is a length: ${XE("x^2 ÷ x")} is ${XE("x")}.${li && P.d !== D ? ` ${F1(N, D, "xx")} is ${RX(P, "xx")}.` : ""}` }); }
    if(li === 2){ const S = uq(used, () => setOf(k => { const z = recZ(2), y = k % 2; return z && { a:z.a, b:z.b, y, P:prF(z.a, z.b) }; }, 4, z => String(z.a) + z.b), z => "J" + JSON.stringify(z.map(y => [y.a, y.b]))); return PRQ("st" + JSON.stringify(S.map(z => [z.a, z.b])), { full:true, cc:"wsWide", ask:"Each row is a rectangle. Fill in the table.", steps:(L, key) => TA(["Width", "Height", "Area, in simplest form"], S.map((z, k) => { const w = FA(z.a, "x"), h = FA(z.b, z.y ? "y" : "x"), A = RX(z.P, z.y ? "xy" : "xx"); return k === 0 ? [w, h, { a:A }] : k === 2 ? [{ a:w }, h, A] : [w, { a:h }, A]; }), key, "arT"), why:"Area ÷ one side = the other side. Multiply back to check." }); }
    const { a, b } = uq(used, () => { const z = recZ(2); return z && a_(z) ? z : null; }, z => "J" + z.a + z.b), P = prF(a, b), S = rAdd(rF(a), rF(b)), per = rtF(2 * S.n, S.d); return PRQ("sp" + a + b, { full:true, ask:`A rectangle has an area of ${RX(P, "xx")} square metres. One side is ${FA(a, "x")} metres long. Find the other side, and then the perimeter.`, steps:(L, key) => LNZ(NWF(WD0("Other side:"), key ? gK(FA(b, "x")) : LNF("s"), WD0("m")), NWF(WD0("Perimeter:"), key ? gK(RX(per, "x")) : LNF("m"), WD0("m"))) + (key ? "" : wls(2)) + HOWM(key, 1, `The area has ${XE("x^2")} in it. Why doesn’t the perimeter?`), why:`A perimeter is lengths end to end, so it is a length. ${XE(T2(fA(a, "x"), "+", fA(b, "x")))} = ${RX(S, "x")}, and twice that is ${RX(per, "x")}.` });
  }
  const a_ = z => z.a[1] !== z.b[1];

  /* ---------- K: the same two, four ways ---------- */
  const OPS4 = ["+", "−", "×", "÷"], op4 = (a, b) => ({ "+":[adF(a, b), "x"], "−":[suF(a, b), "x"], "×":[prF(a, b), "xx"], "÷":[divF(a, b), ""] }), TOPN = { x:XE("x"), xx:XE("x^2"), "":'<span class="wdK">only a number</span>' };
  function wFourD(level, i, o, used){
    const li = li_(level);
    if(li < 3){ const [a, b] = uq(used, () => li === 0 ? pick(PSW) : li === 1 ? pick(PMI) : until(() => [frF(3, 7), frF(2, 6)], z => z[0][1] !== z[1][1] && z[0][0] / z[0][1] > z[1][0] / z[1][1] && lcF(z[0][1], z[1][1]) <= 30), z => "K" + JSON.stringify(z)), R = op4(a, b), O = li === 0 ? ["+", "×", "÷"] : OPS4, X = lcF(a[1], b[1]), V = { "+":X * (a[0] / a[1] + b[0] / b[1]), "−":X * (a[0] / a[1] - b[0] / b[1]), "×":X * a[0] / a[1] * X * b[0] / b[1] }, num = s => s === "÷" ? CX(R[s][0]) : VX(r6(V[s]));
      return PRQ("fo" + a + b, { full:true, cc:"wsWide", ask:`The same two lengths, ${li ? "four" : "three"} ways. Fill in the table. ${NOT0}`, steps:(L, key) => TA(["Work it out", "Answer", "What is on top?", `When ${isX("x", X)}`], O.map(s => [XE(AB(a, s, b)), { a:R[s][1] ? RX(R[s][0], R[s][1]) : CX(R[s][0]) }, { a:TOPN[R[s][1]] }, { a:num(s) }]), key, "fouT") + HOWM(key, 1, li === 0 ? `Which one is an area? Which one says how many fit?` : `Which two needed the bottoms (denominators) to be the same first?`), why:li === 0 ? `× is an area, so it has ${XE("x^2")}. ÷ says how many fit, so it has no ${XE("x")}.` : "+ and −, because you can only count pieces together when they are the same size." }); }
    const [a, b] = uq(used, () => pick(PMI), z => "K" + JSON.stringify(z)), R = op4(a, b), S = shuffle(OPS4).map(s => [`${fA(a, "x")} @ ${fA(b, "x")} = ${R[s][1] ? fS(R[s][0], R[s][1]) : mxS(R[s][0])}`, s]); return PRQ("fs" + a + b, { full:true, cc:"wsLong", ask:"Write the sign that is missing. Do you need to work them all out?", steps:(L, key) => GPS(S, key, "tall") + HOWM(key, 2, "Which two can you tell just by looking? How do you tell the other two apart?"), why:`${XE("x^2")} means ×, and no ${XE("x")} means ÷. The other two are lengths: + is longer than ${FA(a, "x")}, and − is shorter.` });
  }
  /* ---------- L: what will be on top? ---------- */
  const wTopD = oneW({ sweet:[mlTop, afTop], mild:[afTop, mlTop], medium:[dvTop, afTop], spicy:[afTop, dvTop] }, "L", { full:true });
  /* ---------- M: two operations ---------- */
  const mixS = li => { const q = until(() => { const [a, b] = pick(li ? PMI : PSW), f = li ? pick([[1, 2], [2, 3], [1, 3], [3, 4]]) : pick([[1, 2], [1, 3]]), form = pick(li > 1 ? [1, 2, 3] : li ? [1, 2] : [1]); return { a, b, f, form }; }, q => { const R = WXE.mixR(q); return R.v.v > 0 && R.v.d <= 40; }); return q && { q, R:WXE.mixR(q) }; };
  const mixE = q => q.form === 3 ? `${fA(q.f, "")} × (${fA(q.a, "x")} + ${fA(q.b, "x")})` : `${fA(q.a, "x")} ${q.form === 1 ? "+" : "−"} ${fA(q.f, "")} × ${fA(q.b, "x")}`;
  function wTwoD(level, i, o, used){
    const li = li_(level), n = li < 2 ? 2 : 3, S = uq(used, () => setOf(k => { const z = mixS(li); return z && (li < 2 || k !== 2 || z.q.form === 3) ? z : null; }, n, z => JSON.stringify(z.q)), z => "M" + JSON.stringify(z.map(y => y.q))), fst = z => z.q.form === 3 ? T2(fA(z.q.a, "x"), "+", fA(z.q.b, "x")) : T2(fA(z.q.f, ""), "×", fA(z.q.b, "x")), fv = z => z.q.form === 3 ? rAdd(rF(z.q.a), rF(z.q.b)) : z.R.p;
    return PRQ("tw" + JSON.stringify(S.map(z => z.q)), { full:true, cc:"wsLong", ask:"Put a ring round the part you do first. Then work it out in simplest form.", steps:(L, key) => S.map((z, j) => `<div class="stp ind frS"><span class="dL">${"abc"[j]}</span><span class="nwf">${XE(mixE(z.q))}${L < 2 || key ? "" : "<span>=</span>"}</span>${L < 2 || key ? `<span class="nwf">${WD0("First:")}${key ? gK(XE(fst(z)) + " = " + RX(fv(z), "x")) : LNF("m")}</span>` : ""}<span class="nwf">${L < 2 || key ? WD0("Then:") : ""}${key ? gK(RX(z.R.v, "x")) : LNF("m")}</span></div>`).join(""), why:li > 1 ? "Brackets first. Then × before + and −." : `× comes before + and −: ${FA(S[0].q.f, "")} says how much of ${FA(S[0].q.b, "x")} to take. It isn’t a length to add.` });
  }

  /* ---------- N: spot the mistake · O: always, sometimes, never ---------- */
  const wMisD = fixQ(oneW({ sweet:[mlMis, dvMis, mlMis], mild:[dvMis, mlMis, afMis], medium:[mlMis, dvMis, afMis], spicy:[mlLine, dvLine, afLine] }, "N", { full:true }));
  const TSD = [[(a, b) => [T2(fA(a, "x"), "×", fA(b, "x")), fx(a[0] * b[0], a[1] * b[1], "x")], 0], [(a, b) => [T2(fA(a, "x"), "×", fA(b, "x")), fx(a[0] * b[0], a[1] * b[1], "xx")], 1], [(a, b) => [T2(fA(a, ""), "×", fA(b, "x")), fx(a[0] * b[0], a[1] * b[1], "x")], 1], [(a, b) => [T2(fA(a, ""), "×", fA(b, "x")), fx(a[0] * b[0], a[1] + b[1], "x")], 0], [(a, b) => [T2(fA(a, "x"), "÷", b[1]), fx(a[0], a[1] * b[1], "x")], 1], [(a, b) => [T2(fA(a, "x"), "÷", b[1]), fx(a[0] * b[1], a[1], "x")], 0], [(a, b) => [T2(b[1], "×", fA(a, "x")), fx(a[0] * b[1], a[1] * b[1], "x")], 0], [(a, b) => [T2(b[1], "×", fA(a, "x")), fx(a[0] * b[1], a[1], "x")], 1], [(a, b) => [T2(fA(a, "x"), "÷", fA(b, "x")), fx(a[0] * b[1], a[1] * b[0], "x")], 0], [(a, b) => [T2(fA(a, "x"), "÷", fA(b, "x")), fx(a[0] * b[1], a[1] * b[0], "")], 1]];
  function wTestD(level, i, o, used){
    const li = li_(level); if(li > 2) return rq(used, [paperW(mlAsn), paperW(dvAsn), paperW(afAsn)], level, "O", { full:true });
    const Z = uq(used, () => setOf(() => { const k = pick(li === 0 ? [2, 3, 4, 5, 6, 7] : li === 1 ? [0, 1, 3, 4, 5, 6, 8, 9] : [0, 1, 3, 5, 6, 8, 9]), a = li ? frF(2, 5) : [1, rnd(2, 5)], b = li ? frF(2, 5) : [1, rnd(2, 5)]; if(a[1] === b[1] || String(a) === String(b)) return null; const c = TSD[k][0](a, b), v = a[1] * b[1] * (a[1] * b[1] < 5 ? 2 : 1), A = vAx(c[0].replace(/÷ (.*)$/, "÷ ($1)"), { x:v }), B = vAx(c[1], { x:v }); return v > 24 || near(A, B) !== !!TSD[k][1] || Math.abs(A - Math.round(A)) > 1e-9 && k < 8 ? null : { c, v, A, B, ok:TSD[k][1], k }; }, 4, z => z.k, Z => Z.some(z => z.ok) && Z.some(z => !z.ok)), z => "O" + JSON.stringify(z.map(y => y.c))), nF_ = v => { const r = rat1(v); return CX(r); };
    return PRQ("ts" + JSON.stringify(Z.map(z => z.c)), { full:true, cc:"wsWide", ask:li === 2 ? `For each one, choose a number for ${XE("x")} that the bottoms (denominators) go into. Then test it.` : "Test each one with the number.", steps:(L, key) => TA(["Somebody says", li === 2 ? "Your number" : "Try", "Left side", "Right side", "Could it be right?"], Z.map(z => [EQX(...z.c), li === 2 ? { a:String(z.v) } : isX("x", z.v), { a:nF_(z.A) }, { a:nF_(z.B) }, { a:`<span class="wdK">${z.ok ? "Yes" : "No"}</span>` }]), key, "tsT frY") + HOWM(key, 1, "Is one number enough to be sure that something is wrong? Is it enough to be sure that it is right?"), why:"One number that doesn’t work is enough to say no. One that works isn’t enough to say yes every time." });
  }
  /* ---------- P: make one ---------- */
  function wMakeD(level, i, o, used){
    const li = li_(level), H = (sig, ask, h, why, n) => PRQ(sig, { full:true, ask, steps:(L, key) => (key ? "" : wls(n == null ? 1 : n)) + (h ? ANS("Answer:", h, key) : ""), why }), cd = () => pick([[1, 12], [1, 20], [3, 20], [1, 18], [2, 15], [1, 24], [5, 12]]);
    if(li < 2) return [() => { const [n, d] = uq(used, cd, z => "P1" + z), P = [2, 3, 4, 5, 6].filter(k => d % k === 0 && d / k > 1).slice(0, 3); return H("k1" + n + d, `Write ${li ? "three" : "two"} different multiplications that make ${F1(n, d, "x")}. Each one needs two fractions.`, "", `One way: ${P.slice(0, li ? 3 : 2).map(k => X3(fx(1, k, ""), "×", fx(n, d / k, "x"))).join(", ")}.`, 2); },
      () => { const [n, d] = uq(used, () => frF(3, 8), z => "P2" + z), k = pick([2, 3, 4]); return H("k2" + n + d + k, `Write a multiplication and a division that both have the answer ${F1(n, d, "x")}.`, "", `One way: ${X3(fx(1, k, ""), "×", fx(n * k, d, "x"))}, and ${XE(T2(fx(n * k, d, "x"), "÷", k))}.`, 2); },
      () => { const w = uq(used, () => rnd(2, 6), z => "P3" + z), d = pick([2, 3]); return H("k3" + w, `Write two divisions whose answer is ${w}. Both parts of each one need an ${XE("x")} on top.`, "", `One way: ${XE(T2(fx(1, d, "x"), "÷", fx(1, d * w, "x")))}, and ${XE(T2(fx(w, 7, "x"), "÷", fx(1, 7, "x")))}.`, 2); }][i % 3]();
    return i % 3 === 0 ? rq(used, [paperW(mlMake), paperW(dvMake)], level, "P", { full:true, n:1 }) : i % 3 === 1 ? rq(used, [paperW(afMake), paperW(dvMake), paperW(afPuz)], level, "P", { full:true, n:1 }) : (() => { const [n, d] = uq(used, cd, z => "P4" + z), p = [2, 3, 4, 5].find(k => d % k === 0); return H("k4" + n + d, `Write a story where the answer is ${F1(n, d, "x")}, and somebody has to multiply two fractions to get it.`, "", `One way: a rope is ${F1(n, d / p, "x")} metres long, and ${F1(1, p, "")} of it is cut off. ${XE(T2(fx(1, p, ""), "×", fx(n, d / p, "x")))} = ${F1(n, d, "x")} metres.`, 3); })();
  }
  /* ---------- Q: fluency ---------- */
  function wQuickD(level, i, o, used){
    const li = li_(level), f = (m, n) => frF(2, m, n), F = [() => { const a = f(6), k = rnd(2, 5); return [T2(k, "×", fA(a, "x")), rtF(k * a[0], a[1]), "x"]; }, () => { const a = f(li ? 7 : 5), g = f(5); return [T2(fA(g, ""), "×", fA(a, "x")), prF(g, a), "x"]; }, () => { const a = f(6), k = rnd(2, 5); return [T2(fA(a, "x"), "÷", k), rtF(a[0], a[1] * k), "x"]; }, () => { const a = f(6), b = f(5); return [T2(fA(a, "x"), "×", fA(b, "x")), prF(a, b), "xx"]; }, () => { const a = f(6), b = f(6); return String(a) === String(b) ? null : [T2(fA(a, "x"), "÷", fA(b, "x")), divF(a, b), ""]; }, () => { const a = f(6), g = f(5); return [T2(fA(a, "x"), "÷", fA(g, "")), rtF(a[0] * g[1], a[1] * g[0]), "x"]; }, () => { const a = f(7), b = f(6); return [T2(fA(a, "x"), "×", fA(b, "y")), prF(a, b), "xy"]; }, () => { const a = f(7), b = f(6), P = prF(a, b); return [T2(fS(P, "xx"), "÷", fA(a, "x")), rF(b), "x"]; }], K = [[0, 1, 2, 1, 0, 2, 1, 2], [0, 1, 2, 3, 4, 1, 5, 3], [3, 4, 5, 6, 1, 4, 3, 5], [7, 4, 6, 5, 7, 3, 4, 5]][li];
    const S = uq(used, () => { const Z = K.map(k => F[k]()); return Z.every(z => z && z[1].d <= 45) && new Set(Z.map(z => z[0])).size === 8 ? Z : null; }, z => "Q" + z.map(y => y[0]).join()); return PRQ("fl" + S.map(z => z[0]).join(), { full:true, cc:"wsFlu", ask:"Write each answer in simplest form.", steps:(L, key) => PA(S.map(z => [`${XE(z[0])} =`, z[2] ? RX(z[1], z[2]) : CX(z[1]), "m"]), key, false, "tall"), why:"" });
  }
  /* ---------- R: cards to match: a calculation, its picture, and its answer ---------- */
  function cardD(li){
    const mk = [() => { const z = partZ(li ? 1 : 0); return z && { e:T2(fA(z.f, ""), "×", fA(z.a, "x")), r:F1(NNF(z.a, z.f), DDF(z.a, z.f), "x"), k:"p" + (q => q.n + "/" + q.d)(prF(z.a, z.f)), pic:strP(z.a, z.f, { col:1, row:1, g1:1, g2:1, W:226, h:76 }) }; }, () => { const z = recZ(li ? 1 : 0); return z && { e:T2(fA(z.a, "x"), "×", fA(z.b, "x")), r:F1(NNF(z.a, z.b), DDF(z.a, z.b), "xx"), k:"s" + (q => q.n + "/" + q.d)(prF(z.a, z.b)), pic:sqrP(z.a, z.b, { cut:1, g:1, S:84 }) }; }, () => { const z = fitZ(1, li < 2 || half()); return z && z.a[1] !== z.b[1] ? { e:DV(z.a, z.b), r:CX(z.v), k:"f" + z.v.n + "/" + z.v.d, pic:fitP(z.a, z.b, { cut:1, W:180 }) } : null; }, () => { const f = frF(3, 5, n => n > 1), a = [1, pick([2, 3, 4])], v = rtF(a[0] * f[1], a[1] * f[0]); return { e:T2(fA(a, "x"), "÷", fA(f, "")), r:RX(v, "x"), k:"p" + v.n + "/" + v.d, pic:barP(f[0], f[1], a, 0, null, 226) }; }];
    const S = setOf(k => mk[k % 4](), 8, z => z.k); return S && new Set(S.map(z => z.e)).size === 8 ? S : null;
  }
  function wCardsD(level, i, o, used){
    const li = li_(level), Z = uq(used, () => { const S = cardD(li); return S && { S:shuffle(S), B:shuffle(upTo(8)), C:shuffle(upTo(8)) }; }, z => "R" + z.S.map(y => y.e).join()), { S, B, C } = Z, card1 = (n, h, c) => `<span class="cuC cdS alC${c || ""}"><b class="cdN">${n}</b>${h}</span>`, nA = "ABCDEFGH", nP = "PQRSTUVW", pc = s => s.replace('class="pcPic', 'class="cdPic pcPic');
    const G = `<div class="cuG cdG g6 mdG">${upTo(8).map(k => card1(k + 1, `<span class="cdE">${XE(S[k].e)}</span>`)).join("")}${upTo(8).map(k => card1(nA[k], pc(S[B[k]].pic), " pic")).join("")}${upTo(8).map(k => card1(nP[k], `<span class="cdE">${S[C[k]].r}</span>`)).join("")}</div>`;
    return PRQ("cards" + S.map(z => z.e).join(), { full:true, cc:"wsCut", ask:"Cut out the cards and shuffle them. Match each calculation to its picture and to its answer.", fig:() => G, figKey:() => "", steps:(L, key) => key ? TA(["Calculation", "Picture", "Answer"], S.map((z, r) => [`<b>${r + 1}</b>&ensp;${XE(z.e)}`, `<b>${nA[B.indexOf(r)]}</b>`, `<b>${nP[C.indexOf(r)]}</b>&ensp;${z.r}`]), key, "cdK") : STP(WD0("Sort your answers into three groups. How did you choose the groups?")) + wls(1), why:`One way: a length has ${XE("x")} on top, an area has ${XE("x^2")}, and “how many fit” is only a number.` });
  }

  /* ---------- the page ---------- */
  const TYPES = [
    T_("A", "#1d4ed8", "#eff6ff", 2, "A part of a part", "A strip that is x long: cut it, and shade a part of a part.", "¾ of ⅔ of x", "How many equal pieces does the whole strip have?", SAFE(wPartD), { max:8 }),
    T_("B", "#0f766e", "#f0fdfa", 2, "Lots of it", "Whole numbers of a fraction of x.", "4 lots of x/5 are 4x/5", "Do the pieces change size?", SAFE(wLotsD), { max:8 }),
    T_("C", "#6d28d9", "#faf5ff", 2, "Two lengths make an area", "A square that is x wide and x high: shade a rectangle in it.", "x/2 × x/3 = x²/6", "A length, or an area?", SAFE(wRectD), { max:8 }),
    T_("D", "#be185d", "#fdf2f8", 2, "Multiply", "Tops with tops, and bottoms with bottoms.", "2/3 × 4x/5 = 8x/15", "Is there one x on top, or two?", SAFE(wMulD), { max:10 }),
    T_("E", "#b45309", "#fffbeb", 2, "Simplify first", "Pairs that make 1, crossed out before you multiply.", "2/3 × 3x/5 = 2x/5", "Which pairs make 1?", SAFE(wFirstD), { max:8 }),
    T_("F", "#0369a1", "#f0f9ff", 2, "How many fit?", "Two strips, cut into pieces of the same size.", "x/2 ÷ x/6 = 3", "How many times does it fit along?", SAFE(wFitD), { max:8 }),
    T_("G", "#a16207", "#fefce8", 2, "The bit that is left over", "It doesn’t fit exactly. What fraction of one is left?", "x/2 ÷ x/3 = 1½, not 1⅙", "A fraction of what?", SAFE(wLeftD), { max:6 }),
    T_("H", "#15803d", "#f0fdf4", 2, "Share it, or find the whole", "A bar to share, or a part of a bar that you know.", "x/3 ÷ 2, and x/2 ÷ ⅔", "How long is one part?", SAFE(wShareD), { max:8 }),
    T_("I", "#7c2d12", "#fff7ed", 2, "Turn it over", "Reciprocals, then dividing by multiplying.", "x/3 ÷ 2/5 = x/3 × 5/2", "Which one do you turn over?", SAFE(wTurnD), { max:10 }),
    T_("J", "#4338ca", "#eef2ff", 2, "An area and one side", "Find the other side. Multiply back to check.", "x²/6 ÷ x/2 = x/3", "What times this side makes the area?", SAFE(wSideD), { max:8 }),
    T_("K", "#0e7490", "#ecfeff", 1, "The same two, four ways", "Add, take away, multiply and divide the same two lengths.", "x/2 and x/3: 5x/6, x/6, x²/6, 1½", "What does each answer tell you?", SAFE(wFourD), { max:5 }),
    T_("L", "#1e40af", "#eff6ff", 1, "What will be on top?", "No working: only a number, an x or an x²?", "x/4 ÷ x/9: only a number", "A length, an area, or how many fit?", SAFE(wTopD), { max:6 }),
    T_("M", "#9d174d", "#fdf2f8", 1, "Two operations", "× mixed with + and −, and brackets.", "x/2 + ⅔ × x/4", "What comes first?", SAFE(wTwoD), { max:6 }),
    T_("N", "#b91c1c", "#fef2f2", 1, "Spot the mistake", "Somebody’s reasoning to put right.", "“3 × x/5 = 3x/15”", "What went wrong?", SAFE(wMisD), { max:10 }),
    T_("O", "#166534", "#f0fdf4", 1, "Test it with a number", "A table of things people say. At Spicy: always, sometimes or never.", "x/2 × x/3 = x/6? Try 12: 24 isn’t 2", "Is one number enough?", SAFE(wTestD), { max:5 }),
    T_("P", "#334155", "#f8fafc", 1, "Make one to fit", "Questions to write, with more than one answer.", "two fractions that multiply to make x/12", "Is there another one?", SAFE(wMakeD), { max:6 }),
    T_("Q", "#475569", "#f8fafc", 1, "Fluency: × and ÷", "Eight quick ones.", "3 × 2x/7 = 6x/7", "Quick ones.", SAFE(wQuickD), { max:6, off:true, tag:"extra", tagCls:"extra" }),
    T_("R", "#334155", "#f8fafc", 1, "Cards to cut out and match", "A page to do: a calculation, its picture and its answer.", "x/2 × x/3, a square cut in 6, x²/6", "What does the picture show?", SAFE(wCardsD), { max:1, off:true, tag:"scissors", tagCls:"extra" })
  ];
  function example(o){
    OPTS = o; const S = "ABCDEFGHIJKLMNOPQR".split("").filter(onT); if(!S.length) return ""; const m = S.some(k => "ABCDE".includes(k)), d = S.some(k => "FGHIJ".includes(k)), x = S.some(k => "KLMO".includes(k)), E = [], sw = (o.levels || []).every(l => l === "sweet");
    if(m) E.push(exS(picS(strP([2, 3], [3, 4], { col:1, row:1, g1:1, g2:1, h:84 }), .12, 48), `${XE("{3}/{4}")} of ${XE("{2x}/{3}")}`, [["Count the pieces", "4 rows of 3 make 12", "3 rows are taken, with 2 in each"], ["Multiply", `${EQX("{3}/{4} × {2x}/{3}", "{6x}/{12}")}`, "tops, then bottoms"], ["Simplest form", EQX("{6x}/{12}", "{x}/{2}"), "6 goes into both"]]));
    if(d) E.push(exS(picS(fitP([1, 2], [1, 3], { cut:1 }), .12, 48), XE("{x}/{2} ÷ {x}/{3}"), sw ? [["Same pieces", `${XE("{x}/{6}")}: 3 of them and 2 of them`, ""], ["How many fit?", `${nbH("3 ÷ 2")} = ${CX(rtF(3, 2))}`, "one, and half of another one"]] : [["Same pieces", `3 pieces of ${XE("{x}/{6}")} ÷ 2 pieces = ${CX(rtF(3, 2))}`, "a number, because it is how many fit"], ["Or turn it over", EQX("{x}/{2} × {3}/{x}", "{3}/{2}"), "x ÷ x is 1"]]));
    if(x && E.length < 2 || !E.length) E.push(exS("", `${XE("{x}/{2}")} and ${XE("{x}/{3}")}`, [["Add", EQX("{x}/{2} + {x}/{3}", "{5x}/{6}"), "a length"], ["Multiply", EQX("{x}/{2} × {x}/{3}", "{x^2}/{6}"), "an area"], ["Divide", `${XE("{x}/{2} ÷ {x}/{3}")} = ${CX(rtF(3, 2))}`, "how many fit"]]));
    return E.length > 1 ? `<div class="ex2">${E.slice(0, 2).join("")}</div>` : E[0];
  }
  startPage({ title:"Multiplying and Dividing Algebraic Fractions", paper:"Multiplying and Dividing Algebraic Fractions", code:() => "Stage 5 · MA5‑ALG‑C‑01",
    types:TYPES, levels:LV_(["one part of x, with pictures to shade", "more than one part, with a ruler to cut the pictures up", "x² and xy, simplest form, and less to help", "undo it, compare, and “explain it”"]), example,
    yourTurn:ytR([["AB", `Draw your own strip that is ${XE("x")} long. Choose two fractions, and show one of the other.`], ["C", `A square is ${XE("x")} wide. How many different rectangles in it have an area of ${XE("{x^2}/{12}")}?`], ["DE", `Write a multiplication that looks hard, but is easy when you simplify first.`], ["FG", `Write three divisions that all have the answer ${CX(rtF(3, 2))}.`], ["H", `Write a story for ${XE("{x}/{2} ÷ 3")}, and one for ${XE("{x}/{2} ÷ {3}/{4}")}.`], ["IJ", `${EQX("{x^2}/{12} ÷ {x}/{4}", "{x}/{3}")}. Write another division that starts with ${XE("{x^2}/{12}")}.`], ["KL", `Two lengths have ${XE("x")} on top. How can you use them to get an answer with no ${XE("x")}? With ${XE("x^2")}?`], ["M", `Put brackets in ${XE("{x}/{2} + {1}/{3} × {x}/{4}")} so that something else comes first.`], ["NO", "Write a mistake that somebody could make here. What would you draw to show them?"], ["P", "Make up a question for a friend that has more than one answer."]], ["Which question made you think the most? Why?", "Write a question like one of these for a friend, and its answer."]),
    api:{ fitZ, partZ, recZ, op4, mixS } });
