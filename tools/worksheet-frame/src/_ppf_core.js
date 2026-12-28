  /* =====================================================================
     POWERS AND PRIME FACTORS: THE WORKSHEET'S BANK (built file: do not edit)
     Written by tools/indices-quiz/build.py: the engines of the teaching tools, cut from their tool-shell
     sources and wrapped; the quizzes' question makers; then the linear, functions, fractions, ratios and
     equations families' ws files, and this family's ws/pws.js. Change a tool's maths or these files,
     then re-run build.py and tools/worksheet-frame/rebuild.py . powers-and-prime-factors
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
const SETQ = { what:false, tem:false, lev:"mix" };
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
ENG.ln = (function(HOOK){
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
     WHAT IS THE LITTLE NUMBER DOING?: settings
     ===================================================================== */
  const STORE = "mmt.littleNumber.v1";
  const TABS = [1, 2, 3, 4];
  const TAG = { 1:"Grow it", 2:"Row, square, cube", 3:"Powers of 10", 4:"What does it belong to?" };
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


  /* ================= relate/sqline.js: a square on the number line (Stage 4 Equations, 28 December 2026) =================
     After parts.js. x is a place on the line. The square stands on the stretch between 0 and x, so its side is how far x is from 0 and its area is x². Both are true to scale.
     Every picture is a state, and is drawn on its way from one state to another: f(sp, b, A, B, t, o).
       sqS  { m:"sq", R, mx, x, al, sl, hd, two, pts, gh, tg }   R: the line goes from −R to R (or lo, hi) · mx the longest side there has to be room for · x where the square is (null: none) · al its area, as words · sl its side
              hd: x can be dragged (G.sl is then the line under the hand) · two:[−3, 3] a square on each side · pts:[{ x, lab, no }] answers under the line · gh:[{ s, lab, at }] dashed squares · tg:{ s, lab } a square of a wanted area
       zmS  { m:"zm", c, rows:[[0, 5], [3, 4], [3.1, 3.2]], n, x, tr, sg, tg, hf, sq }   closing in on a root: one line under another, x below each line and x² above it · n how many rows there will be · tr places tried on the last row
              xq the square of x on the first line · sg:[a, b] the part it is in · tg the wanted area's mark, on every row · hf the halfway mark · sq squares on the first line · nm its name
       cpS  { m:"cp", a, d, lab, tot, one }   a equal squares (or a part 1/d of one) with their area, and one of them picked out · miniC(kind, a) small pictures to choose from
       cvS  { m:"cv", c, R }   the areas stood up side by side: their tops make a curve, and a flat line at c meets it twice, once or never */
  const n9 = v => Math.round(v * 1e9) / 1e9, sqA = v => n9(v * v), nS = v => vs(v, 9), SQC = { f:"#ede9fe", s:"#7c3aed", k:"#5b21b6", t:"#fce7f3", ts:"#db2777", tk:"#9d174d", g:"#dcfce7", gs:"#16a34a", gk:"#14532d" };
  /* pieces with keys: what is in both pictures stays, the rest fades */
  function mixK(sp, A, B, t, op){ const sg = E => JSON.stringify(E.map(s => [s.svg, s.h, s.x, s.y, s.list, s.c])); op = op == null ? 1 : op; Object.keys(A).forEach(k => { if(t < 1 && (!B[k] || sg(A[k]) !== sg(B[k]))) A[k].forEach(s => sp.push(Object.assign({}, s, { k:s.k + "~", o:(s.o == null ? 1 : s.o) * op * (1 - seg(t, 0, .45)), hide:null }))); }); Object.keys(B).forEach(k => { const same = t >= 1 || A[k] && sg(A[k]) === sg(B[k]); B[k].forEach(s => sp.push(Object.assign({}, s, { o:(s.o == null ? 1 : s.o) * op * (same ? 1 : seg(t, .45, 1)) }))); }); }
  const boxR = (x, y, w, h, f, c, sw, d, rx) => `<rect x="${f1(x)}" y="${f1(y)}" width="${f1(Math.max(0, w))}" height="${f1(Math.max(0, h))}" fill="${f}" stroke="${c}" stroke-width="${sw}"${d ? ` stroke-dasharray="${d}"` : ""}${rx ? ` rx="${rx}"` : ""}/>`;
  const pillS = (k, x, y, h, fs, f, s, c, o) => { const p = txS(k, x, y, h, Object.assign({ fs, bg:f, bc:s, c, fix:true, own:true, z:4 }, o || {})), b = boxOf(p); p.hide = { x0:b.x0 - 5, x1:b.x1 + 5, y0:b.y0, y1:b.y1 }; return p; };

  function sqF(b, M){
    const u = G.u, lo = M.lo == null ? -M.R : M.lo, hi = M.hi == null ? M.R : M.hi, bot = u * 3.6, top = u * 1.7, U = Math.min((b.w - u * 1.4) / (hi - lo), (b.h - bot - top) / M.mx), w = U * (hi - lo), x0 = b.x + (b.w - w) / 2, y = b.y + b.h - bot - Math.max(0, b.h - bot - top - M.mx * U) * .45;
    return { U, lo, hi, y, x0, x1:x0 + w, X:v => x0 + (v - lo) * U, V:x => lo + (x - x0) / U };
  }
  /* the square itself, with its unit squares */
  function oneSq(F, x, f, c, k, dash){
    const s = Math.abs(x) * F.U, X0 = F.X(0), l = x < 0 ? X0 - s : X0; if(s < .6) return "";
    let g = ""; if(F.U > 5 && !dash) for(let i = 1; i < Math.abs(x) - 1e-9; i++){ const q = i * F.U, xx = x < 0 ? X0 - q : X0 + q; g += `M${f1(xx)} ${f1(F.y)}V${f1(F.y - s)}M${f1(l)} ${f1(F.y - q)}H${f1(l + s)}`; }
    return boxR(l, F.y - s, s, s, f, c, dash ? 2 : 2.6, dash) + (g ? `<path d="${g}" stroke="${c}" stroke-opacity=".34" stroke-width="1.2" fill="none"/>` : "");
  }
  function sqLab(sp, key, F, x, al, col, op, small, pair){
    if(!al || op < .02) return; const u = G.u, s = Math.abs(x) * F.U, cx = F.X(x / 2), num = al.replace(/^area /, ""), fit = w => s > w + u * .7; let fs = Math.min(u * (small ? 1.15 : 1.4), 30), h = al; if(!fit(txW(h, fs)) || s < fs * 1.5) h = num;
    const ins = fit(txW(h, fs)) && s > fs * 1.5; if(!ins) h = al; const sd = pair && !ins && txW(h, u * 1.05) > s - 2; sp.push(txS(key, sd ? F.X(0) + (x < 0 ? -4 : 4) : cx, ins ? F.y - s / 2 + fs * .34 : F.y - s - u * .55, h, { fs:ins ? fs : u * 1.05, c:col, a:sd ? x < 0 ? "end" : "start" : "middle", fix:true, own:true, z:3, o:op, halo:!ins }));
  }
  function lineNums(F, fs, sm){ const w = Math.max(txW(nS(Math.ceil(F.lo)), fs), txW(nS(Math.floor(F.hi)), fs)) + 7, st = [1, 2, 5, 10, 20, 50].find(z => z * F.U > w) || 100, L = []; let s = ""; for(let i = Math.ceil(F.lo); i <= F.hi + 1e-9; i++){ const x = F.X(i), big = i % st === 0; s += `<path d="M${f1(x)} ${f1(F.y - (i === 0 ? G.u * .75 : G.u * .3))}V${f1(F.y + (i === 0 ? G.u * .75 : big ? G.u * .42 : G.u * .25))}" stroke="${i === 0 ? COL.ink : COL.line}" stroke-width="${i === 0 ? 3 : 1.8}"/>`; if(big) L.push({ x, y:F.y + G.u * 1.72, h:nS(i), a:"middle" }); if(sm && F.U * sm > 7) for(let j = sm; j < 1 - 1e-9; j += sm) if(i + j < F.hi) s += `<path d="M${f1(F.X(i + j))} ${f1(F.y)}V${f1(F.y + G.u * .2)}" stroke="${COL.soft}" stroke-width="1.3"/>`; } return [s, L]; }
  function sqS(sp, b, A, B, t, o){
    o = o || {}; const op = o.o == null ? 1 : o.o, u = G.u, mv = (k, d) => A[k] == null && B[k] == null ? d : lerp(A[k] == null ? B[k] : A[k], B[k] == null ? A[k] : B[k], t), M = { R:mv("R", 5), mx:mv("mx", 5) }; if(A.lo != null || B.lo != null) Object.assign(M, { lo:mv("lo", 0), hi:mv("hi", 5) }); const F = sqF(b, M), ky = o.key || "";
    const [ln, L] = lineNums(F, u * .95, B.sm); sp.push(rawS(ky + "sqL", `<path d="M${f1(F.x0 - u * .5)} ${f1(F.y)}H${f1(F.x1 + u * .5)}" stroke="${COL.line}" stroke-width="3" stroke-linecap="round"/>${ln}`, { z:2, o:op }), { t:"nums", k:ky + "sqN", list:L, fs:u * .95, o:op, z:1 });
    const parts_ = S1 => { const E = {}; (S1.gh || []).forEach((g, i) => { const s = g.s * F.U, sm = i === 0; E["g" + r6(g.s)] = [rawS(ky + "gh" + r6(g.s), oneSq(F, g.s, "none", COL.soft, 0, "7 5"), { z:1 }), txS(ky + "gl" + r6(g.s), sm ? F.X(0) + u * .55 : F.X(g.s), sm ? F.y - u * .75 : F.y - s - u * .5, g.lab, { fs:u * 1.05, c:"#475569", a:sm ? "start" : "end", fix:true, own:true, z:3 })]; });
      if(S1.tg){ const g = S1.tg, q = []; sqLab(q, ky + "tgl", F, g.s, g.lab, SQC.tk, 1); E.tg = [rawS(ky + "tg", oneSq(F, g.s, SQC.t, SQC.ts, 0), { z:0 })].concat(q); }
      if(S1.two) S1.two.forEach(v => { const q = []; sqLab(q, ky + "twl" + (v < 0 ? "n" : "p"), F, v, S1.al2, SQC.gk, 1, false, S1.two.length > 1); E["w" + r6(v)] = [rawS(ky + "tw" + (v < 0 ? "n" : "p"), oneSq(F, v, SQC.g, SQC.gs, 0), { z:0 })].concat(q); });
      const P = S1.pts || [], close = P.length > 1 && F.X(P[1].x) - F.X(P[0].x) < txW(P[0].lab, u * 1.05) / 2 + txW(P[1].lab, u * 1.05) / 2 + u * 1.3; P.forEach((p, i) => { const x = F.X(p.x), no = p.no, dx = close ? (i ? 1 : -1) * (txW(p.lab, u * 1.05) / 2 + u * .5 - Math.min(u, Math.abs(p.x) * F.U)) : 0; E["p" + r6(p.x) + p.lab + (no ? "n" : "")] = [no ? rawS(ky + "pd" + i, `<path d="M${f1(x - u * .42)} ${f1(F.y - u * .42)}l${f1(u * .84)} ${f1(u * .84)}m0 ${f1(-u * .84)}l${f1(-u * .84)} ${f1(u * .84)}" stroke="#dc2626" stroke-width="3.4" stroke-linecap="round"/>`, { z:3 }) : dotS(ky + "pd" + i, [x, F.y], COL.ans, u * .42, { z:3 }), pillS(ky + "pl" + i, (w => clamp(x + dx, b.x + w, b.x + b.w - w))(txW(p.lab, u * 1.05) / 2 + u * .4), F.y + u * 2, p.lab, u * 1.05, no ? "#f1f5f9" : "#dcfce7", no ? "#cbd5e1" : "#86efac", no ? "#64748b" : "#14532d")]; });
      if(S1.say) E.say = [txS(ky + "say", b.x + b.w / 2, b.y + u * 1.25, S1.say, { cls:"ui", fs:u * 1.02, c:COL.muted, fix:true, own:true, z:3 })];
      return E; };
    mixK(sp, A === B ? {} : parts_(A), parts_(B), A === B ? 1 : t, op);
    /* the square at x: it slides from one place to the other, and its numbers are only there when it is still */
    const xa = A.x == null ? B.x : A.x, xb = B.x == null ? A.x : B.x; if(xb != null){
      const x = lerp(xa, xb, t), qa = A.x == null ? seg(t, .3, .9) : B.x == null ? 1 - seg(t, .1, .7) : 1, go = Math.abs(xa - xb) > 1e-9, la = go ? 1 - seg(t, 0, .15) : 1, lb = go ? seg(t, .85, 1) : 1; sp.push(rawS(ky + "sq", oneSq(F, x, SQC.f, SQC.s, 0), { z:0, o:op * qa }));
      const lab = (M1, xx, q, z) => { if(q < .02) return; sqLab(sp, ky + "sqA" + z, F, xx, M1.al, SQC.k, op * q * qa); if(M1.sl && Math.abs(xx) * F.U > u * 1.5) sp.push(txS(ky + "sqS" + z, F.X(xx) + (xx < 0 ? -1 : 1) * u * .5, F.y - Math.abs(xx) * F.U / 2 + u * .35, M1.sl, { fs:u * 1.05, c:SQC.k, a:xx < 0 ? "end" : "start", fix:true, own:true, z:3, o:op * q * qa })); if(M1.xl !== false) { const h = M1.xl || `~x~ = ${nS(xx)}`, w = txW(h, u * 1.05) / 2 + u * .4, px = clamp(F.X(xx), b.x + w, b.x + b.w - w), low = (M1.pts || []).some(p => Math.abs(F.X(p.x) - px) < w + txW(p.lab, u * 1.05) / 2 + u * .5); sp.push(pillS(ky + "sqX" + z, px, F.y + u * (low ? 3.2 : 1.86), h, u * 1.05, "#f5f3ff", "#c4b5fd", SQC.k, { o:op * q * qa })); } };
      if(!go) { const same = A.al === B.al && A.sl === B.sl; if(same || t >= 1) lab(B, xb, 1, ""); else { lab(A, xa, 1 - seg(t, 0, .5), "a"); lab(B, xb, seg(t, .5, 1), ""); } } else { lab(A, xa, la, "a"); lab(B, xb, lb, ""); }
      if(B.hd && t >= 1){ sp.push(hdlS(ky + "sqH", [F.X(xb), F.y], COL.live, u * .56)); } else sp.push(dotS(ky + "sqD", [F.X(x), F.y], SQC.s, u * .42, { o:op * qa, z:4 }));
    }
    if(B.hd && t >= 1 && op === 1) G.sl = { F, y:F.y, x:xb, h:Math.abs(xb) * F.U };
    return F;
  }

  /* ---------------- closing in: rows of lines, each one ten times closer ---------------- */
  const dpR = r => { const w = r[1] - r[0]; return w > 1.5 ? 0 : w > .5 ? 1 : w > .05 ? 2 : w > .005 ? 3 : 4; }, stR = r => { const w = r[1] - r[0]; return w > 1.5 ? 1 : n9(w / 10); }, fxT = (v, r) => { const d = dpR(r), s = Math.abs(v).toFixed(d); return (v < 0 ? MINUS : "") + (Math.abs(v - r[0]) < 1e-9 || Math.abs(v - r[1]) < 1e-9 ? String(+s) : s); };
  function zmG(b, M){
    const u = G.u, n = M.rows.length, big = M.sq ? b.h * (n > 2 ? .3 : n > 1 ? .42 : .64) : 0, rh = (b.h - big) / n, mL = u * 3.7, mR = u * 1.7, x0 = b.x + mL, x1 = b.x + b.w - mR;
    return M.rows.map((r, i) => { let X0 = x0, X1 = x1; const y = b.y + big + rh * i + (i === 0 && M.sq ? Math.min(rh - u * 2.1, u * (n > 1 ? 1.4 : 2)) : Math.min(rh - u * 2.1, Math.max(u * 3.7, rh * .6))); if(i === 0 && M.sq){ const U = Math.min((x1 - x0) / (r[1] - r[0]), (y - b.y - u * 1.9) / Math.sqrt(M.c) * (Math.sqrt(M.c) / Math.max(Math.sqrt(M.c), M.gm || 0))), w = U * (r[1] - r[0]); X0 = x0 + (x1 - x0 - w) / 2; X1 = X0 + w; } return { r, i, y, x0:X0, x1:X1, U:(X1 - X0) / (r[1] - r[0]), X:v => X0 + (v - r[0]) / (r[1] - r[0]) * (X1 - X0), V:x => r[0] + (x - X0) / (X1 - X0) * (r[1] - r[0]) }; });
  }
  const zmR = f => Object.assign(f, { U:(f.x1 - f.x0) / (f.r[1] - f.r[0]), X:v => f.x0 + (v - f.r[0]) / (f.r[1] - f.r[0]) * (f.x1 - f.x0), V:x => f.r[0] + (x - f.x0) / (f.x1 - f.x0) * (f.r[1] - f.r[0]) });
  function zmE(b, M, F){
    F = F || zmG(b, M); const u = G.u, E = {}, rt = (M.neg ? -1 : 1) * Math.sqrt(M.c), fs = u * .92, cA = v => sqA(v) < M.c ? "#1d4ed8" : sqA(v) > M.c ? "#c2410c" : COL.ans;
    F.forEach((f, i) => {
      const last = i === F.length - 1, st = stR(f.r), N = Math.round((f.r[1] - f.r[0]) / st), px = f.U * st, wL = Math.max(...[f.r[0], f.r[1]].map(v => txW(fxT(v + (dpR(f.r) ? st : 0), f.r), fs))) + 5, every = px > wL ? 1 : px * 2 > wL ? 2 : 5; let s = `<path d="M${f1(f.x0 - u * .35)} ${f1(f.y)}H${f1(f.x1 + u * .35)}" stroke="${COL.line}" stroke-width="3" stroke-linecap="round"/>`; const L = [];
      for(let j = 0; j <= N; j++){ const v = n9(f.r[0] + j * st), x = f.X(v), e = j === 0 || j === N || v === 0; s += `<path d="M${f1(x)} ${f1(f.y - u * (e ? .5 : .28))}V${f1(f.y + u * (e ? .5 : .28))}" stroke="${e ? COL.line : COL.soft}" stroke-width="${e ? 2.6 : 1.6}"/>`; if(j % every === 0 && (N - j >= every || j === N) || j === N) L.push({ x, y:f.y + u * 1.55, h:fxT(v, f.r), a:"middle" }); }
      E["r" + i] = [rawS("zr" + i, s, { z:2 }), { t:"nums", k:"zn" + i, list:L, fs, z:1, x:f.x0 }, txS("zx" + i, i === 0 && M.sq ? f.x0 - u * 1.1 : b.x + u * 1.6, f.y + u * 1.55, "~x~", { fs:u * 1.02, c:COL.times, a:"end", fix:true, own:true, z:3 }), ...(i === 0 && M.sq ? [] : [txS("zA" + i, b.x + u * 1.9, f.y - u * .95, "~x~^{2}", { fs:u * 1.02, c:COL.tealD, a:"end", fix:true, own:true, z:3 })])];
      /* the areas above the line: the two ends, and every place that was tried */
      const T = i === 0 && M.sq ? [] : [...new Set([f.r[0], f.r[1]].concat(last ? (M.tr || []).concat(M.x == null ? [] : [M.x], M.sg || []) : F[i + 1] ? F[i + 1].r : []).map(n9))].filter(v => !(last && M.hf === v) && v >= f.r[0] - 1e-9 && v <= f.r[1] + 1e-9).sort((a, c) => a - c); let pv = -1e9, up = 0;
      T.forEach(v => { const h = nS(sqA(v)), w = txW(h, fs), sd = last && M.sg ? v === n9(M.sg[0]) ? -1 : v === n9(M.sg[1]) ? 1 : 0 : last && M.tg && Math.abs(f.X(v) - f.X(rt)) < w / 2 + 5 ? Math.sign(v - rt) : 0, x = f.X(v) + sd * (w / 2 - u * .25); if(x - w / 2 < pv + 5){ up = up ? 0 : 1; } else up = 0; if(!up) pv = x + w / 2; if(up && last && M.hf != null) return; E["a" + i + "_" + v + (up ? "u" : "")] = [txS("za" + i + "_" + v, x, f.y - u * (.95 + up * 1.1), h, { fs, c:cA(v), fix:true, own:true, z:3 })].concat(up ? [rawS("zq" + i + "_" + v, `<path d="M${f1(x)} ${f1(f.y - u * 1.9)}V${f1(f.y - u * .5)}" stroke="#cbd5e1" stroke-width="1.2"/>`, { z:0 })] : []); });
      const sg = last ? M.sg : F[i + 1] && F[i + 1].r; if(sg) E["s" + i + "_" + sg[0] + "_" + sg[1]] = [rawS("zs" + i, `<path d="M${f1(f.X(sg[0]))} ${f1(f.y)}H${f1(f.X(sg[1]))}" stroke="${SQC.ts}" stroke-opacity=".5" stroke-width="${f1(u * .62)}"/>`, { z:1 })];
      if(!last){ const g = F[i + 1], a = f.X(g.r[0]), c = f.X(g.r[1]), y1 = f.y + u * 2, y2 = g.y - u * 2.1; if(y2 > y1 + 3) E["z" + i] = [rawS("zz" + i, `<path d="M${f1(a)} ${f1(y1)}L${f1(g.x0)} ${f1(y2)}H${f1(g.x1)}L${f1(c)} ${f1(y1)}Z" fill="${SQC.ts}" fill-opacity=".07"/><path d="M${f1(a)} ${f1(y1)}L${f1(g.x0)} ${f1(y2)}M${f1(c)} ${f1(y1)}L${f1(g.x1)} ${f1(y2)}" stroke="${SQC.ts}" stroke-opacity=".45" stroke-width="1.6" stroke-dasharray="5 5" fill="none"/>`, { z:0 })]; }
      if(M.tg && rt >= f.r[0] - 1e-9 && rt <= f.r[1] + 1e-9 && !(i === 0 && M.sq)){ const x = f.X(rt), h = M.nm && last ? M.nm : null; E["t" + i + (h || "")] = [rawS("zt" + i, `<path d="M${f1(x)} ${f1(f.y - u * 2.75)}V${f1(f.y + u * .55)}" stroke="${SQC.ts}" stroke-width="2.8"/>`, { z:3 }), pillS("zp" + i, clamp(x, f.x0, f.x1), f.y - u * 3, nS(M.c), u * .98, SQC.t, "#f9a8d4", SQC.tk)].concat(h ? [pillS("zh" + i, x, f.y + u * 1.72, h, u * 1.02, SQC.t, "#f9a8d4", SQC.tk)] : []); }
      if(last && M.hf != null){ const x = f.X(M.hf), h = nS(sqA(M.hf)); E["h" + i] = [rawS("zf" + i, `<path d="M${f1(x)} ${f1(f.y - u * 1.75)}V${f1(f.y + u * .7)}" stroke="${COL.times}" stroke-width="2.6" stroke-dasharray="4 3"/>`, { z:3 }), pillS("zg" + i, x, f.y - u * 2.02, h, u * .92, "#f5f3ff", "#c4b5fd", SQC.k), pillS("zk" + i, x, f.y + u * 1.62, nS(M.hf), u * .92, "#f5f3ff", "#c4b5fd", SQC.k)]; }
      if(last && M.mk) M.mk.forEach((v, j) => { E["m" + v] = [dotS("zm" + j, [f.X(v), f.y], COL.times, u * .36, { z:3 })]; });
      if(last && M.x != null){ const x = f.X(M.x); E["x"] = [M.hd ? hdlS("zH", [x, f.y], COL.live, u * .52) : dotS("zD", [x, f.y], SQC.s, u * .4, { z:4 }), pillS("zX", x, f.y + u * 1.62, fxT(M.x, f.r), u * .98, "#f5f3ff", "#c4b5fd", SQC.k)]; if(M.hd) G.sl = { F:f, y:f.y, x:M.x, h:0 }; }
      if(i === 0 && M.sq && M.xq && M.x != null && !(M.tq && M.x === 0)){ const S0 = Object.assign({}, f, { lo:f.r[0], hi:f.r[1] }), q = []; sqLab(q, "zXl", S0, M.x, `area ${nS(sqA(M.x))}`, SQC.k, 1); E.xq = [rawS("zXq", oneSq(S0, M.x, SQC.f, SQC.s, 0), { z:0 })].concat(q); }
      if(i === 0 && M.sq){ const S0 = Object.assign({}, f, { lo:f.r[0], hi:f.r[1] }), q = []; (M.gh || []).forEach((g, j) => { E["g" + g.s] = [rawS("zgh" + j, oneSq(S0, g.s, "none", COL.soft, 0, "7 5"), { z:1 }), j === 0 ? txS("zgl0", S0.X(0) + u * .45, f.y - u * .55, g.lab, { fs, c:"#475569", a:"start", fix:true, own:true, z:3 }) : txS("zgl1", S0.X(g.s) + u * .4, f.y - g.s * S0.U + u * .75, g.lab, { fs, c:"#475569", a:"start", fix:true, own:true, z:3 })]; }); if(M.tq && M.xq && M.x != null) E.tq = [rawS("ztq", oneSq(S0, Math.sqrt(M.c), "none", SQC.ts, 0, "7 5"), { z:1 })]; else if(M.tq){ sqLab(q, "zql", S0, Math.sqrt(M.c), `area ${nS(M.c)}`, SQC.tk, 1, true); E.tq = [rawS("ztq", oneSq(S0, Math.sqrt(M.c), SQC.t, SQC.ts, 0), { z:0 })].concat(q); } }
    });
    return E;
  }
  /* the rows that are in both pictures glide to their new places */
  function zmS(sp, b, A, B, t, o){
    if(A === B || t >= 1){ mixK(sp, {}, zmE(b, B), 1, o && o.o); return; }
    const FA = zmG(b, A), FB = zmG(b, B), mix = (P, Q) => P.map((f, i) => { const g = Q[i]; if(!g || g.r[0] !== f.r[0] || g.r[1] !== f.r[1]) return f; const [a, c] = P === FA ? [f, g] : [g, f]; return zmR(Object.assign({}, f, { y:lerp(a.y, c.y, t), x0:lerp(a.x0, c.x0, t), x1:lerp(a.x1, c.x1, t) })); }); mixK(sp, zmE(b, Object.assign({}, A, { hd:false }), mix(FA, FB)), zmE(b, B, mix(FB, FA)), t, o && o.o);
  }

  /* ---------------- equal squares ---------------- */
  function cpG(b, M){ const u = G.u, d = M.d || 0, n = d ? 1 : M.a, cols = n <= 5 ? n : Math.ceil(n / 2), rows = n <= 5 ? 1 : 2, s = Math.min((b.w - u * 2) / (cols * 1.1), (b.h - u * 6.4) / (rows * 1.1), u * (d ? 15 : 9.5)), g = s * .1, w = cols * s + (cols - 1) * g, h = rows * s + (rows - 1) * g, x0 = b.x + (b.w - w) / 2, y0 = b.y + u * 3.2 + Math.max(0, (b.h - u * 6.4 - h) / 2); return { s, g, w, h, x0, y0, n, d, P:Array.from({ length:n }, (_, i) => [x0 + (i % cols) * (s + g), y0 + Math.floor(i / cols) * (s + g)]) }; }
  function cpE(b, M){
    const u = G.u, g = cpG(b, M), E = {}, fs = Math.min(u * 1.7, g.s * .34);
    if(g.d){ const w = g.s / g.d, all = M.one, [x, y] = g.P[0]; E["d" + (all ? 1 : 0)] = [rawS("cd", boxR(x, y, g.s, g.s, all ? SQC.f : "#fff", SQC.s, 2.6, all ? "" : "7 5") + boxR(x, y, w, g.s, SQC.f, SQC.s, 2.6) + Array.from({ length:g.d - 1 }, (_, i) => `<path d="M${f1(x + w * (i + 1))} ${f1(y)}V${f1(y + g.s)}" stroke="${SQC.s}" stroke-opacity=".5" stroke-width="1.6" stroke-dasharray="6 5"/>`).join(""), { z:1 }), all ? txS("cl", x + g.s / 2, y + g.s / 2 + fs * .35, M.lab, { fs, c:SQC.k, fix:true, own:true, z:3, bg:"#ede9fe" }) : txS("cl", x + w / 2, y + g.s / 2 + fs * .35, M.lab, { fs:Math.min(fs, w * .5), c:SQC.k, fix:true, own:true, z:3 })]; }
    else g.P.forEach(([x, y], i) => { const off = M.one && i > 0; E["c" + i + (off ? "o" : "") + M.lab] = [rawS("cq" + i, boxR(x, y, g.s, g.s, off ? "#f8fafc" : SQC.f, off ? COL.faint : SQC.s, off ? 2 : 2.6, off ? "6 5" : ""), { z:1 }), txS("ct" + i, x + g.s / 2, y + g.s / 2 + fs * .35, M.lab, { fs, c:off ? COL.soft : SQC.k, fix:true, own:true, z:3, halo:false })]; });
    if(M.tot){ const y = g.y0 - u * .75, x0 = g.x0, x1 = g.d && !M.one ? g.x0 + g.s / g.d : g.x0 + (M.one && !g.d ? g.s : g.w); E["t" + M.tot + (M.one ? 1 : 0)] = [rawS("cb", `<path d="M${f1(x0)} ${f1(y + u * .4)}V${f1(y)}H${f1(x1)}V${f1(y + u * .4)}" stroke="${COL.soft}" stroke-width="2.2" fill="none"/>`, { z:1 }), txS("cT", Math.max((x0 + x1) / 2, b.x + txW(M.tot, u * 1.25) / 2 + 4), y - u * .55, M.tot, { fs:u * 1.25, c:COL.ink, fix:true, own:true, z:3 })]; }
    if(M.cap) E["k" + M.cap] = [txS("cC", b.x + b.w / 2, g.y0 + g.h + u * 1.9, M.cap, { cls:"ui", fs:u * 1.02, c:COL.muted, fix:true, own:true, z:3 })];
    return E;
  }
  const cpS = (sp, b, A, B, t, o) => mixK(sp, A === B || t >= 1 ? {} : cpE(b, A), cpE(b, B), A === B ? 1 : t, o && o.o);
  /* small ones to choose from: n equal squares, one square n times as wide, a strip n wide and x high, part of a square */
  function miniC(kind, n, w, h){
    w = w || 210; h = h || 74; const c = SQC.s, T = (x, y, s, fs) => `<text x="${f1(x)}" y="${f1(y)}" font-size="${fs}" text-anchor="middle" style="font-family:var(--mathFont);font-weight:700" fill="${SQC.k}">${s}</text>`, x2 = `<tspan font-style="italic">x</tspan><tspan dy="-.42em" font-size=".66em">2</tspan>`, xi = `<tspan font-style="italic">x</tspan>`; let s = "";
    if(kind === "sqs"){ const a = Math.min(h * .62, (w - 12) / (n * 1.14)), W = n * a * 1.14 - a * .14, x0 = (w - W) / 2, y = (h - a) / 2; for(let i = 0; i < n; i++) s += boxR(x0 + i * a * 1.14, y, a, a, SQC.f, c, 2) + (a > 17 ? T(x0 + i * a * 1.14 + a / 2, y + a / 2 + 5, x2, Math.min(16, a * .52).toFixed(1)) : ""); }
    else if(kind === "big"){ const a = h * .8, x = (w - a) / 2, y = h * .06; s += boxR(x, y, a, a, SQC.f, c, 2); for(let i = 1; i < n; i++) s += `<path d="M${f1(x + a * i / n)} ${f1(y)}V${f1(y + a)}M${f1(x)} ${f1(y + a * i / n)}H${f1(x + a)}" stroke="${c}" stroke-opacity=".4" stroke-width="1.2"/>`; s += T(x + a / 2, h - 1, n + xi, 13) + T(x + a + 14, y + a / 2 + 4, n + xi, 13); }
    else if(kind === "strip"){ const W = Math.min(w * .7, 26 * n), a = h * .2, x = (w - W) / 2, y = h * .32; s += boxR(x, y, W, a, SQC.f, c, 2); for(let i = 1; i < n; i++) s += `<path d="M${f1(x + W * i / n)} ${f1(y)}V${f1(y + a)}" stroke="${c}" stroke-opacity=".4" stroke-width="1.2"/>`; for(let i = 0; i < n; i++) s += T(x + W * (i + .5) / n, y + a + 15, xi, 14); s += T(x - 10, y + a / 2 + 5, "1", 13); }
    else if(kind === "part"){ const a = h * .8, x = (w - a) / 2, y = h * .06; s += boxR(x, y, a, a, "#fff", c, 1.8, "5 4") + boxR(x, y, a / n, a, SQC.f, c, 2) + T(x + a / 2, h - 1, xi, 14) + T(x + a + 9, y + a / 2 + 4, xi, 14); }
    else { const a = h * .8, x = (w - a) / 2, y = h * .06; s += boxR(x, y, a, a, "#fff", c, 1.8, "5 4") + boxR(x, y + a - a / n, a / n, a / n, SQC.f, c, 2) + T(x + a / 2, h - 1, xi, 14) + T(x + a + 9, y + a / 2 + 4, xi, 14); }
    return `<svg viewBox="0 0 ${w} ${h}" aria-hidden="true">${s}</svg>`;
  }

  /* ---------------- the areas stood up ---------------- */
  function cvS(sp, b, A, B, t, o){
    const op = o && o.o != null ? o.o : 1, u = G.u, M = B, R = M.R, top = Math.max(R * R, M.c * 1.08), lo = Math.min(0, M.c * 1.5), H = b.h - u * 4.6, k = H / (top - lo), U = (b.w - u * 3.4) / (2 * R), cx = b.x + b.w / 2 + u * .4, y0 = b.y + u * 1.8 + top * k, X = v => cx + v * U, Y = a => y0 - a * k, n = Math.floor(R), st = U * 1 > u * 1.7 ? 1 : 2; let s = "";
    for(let i = -n; i <= n; i++){ const h = i * i * k * seg(t, .1 + .3 * Math.abs(i) / (n + 1), .6 + .3 * Math.abs(i) / (n + 1)); if(i) s += boxR(X(i) - U * .3, y0 - h, U * .6, h, SQC.f, SQC.s, 1.8); }
    s += `<path d="M${f1(X(-R))} ${f1(y0)}H${f1(X(R))}" stroke="${COL.line}" stroke-width="3" stroke-linecap="round"/>`; sp.push(rawS("cvB", s, { z:0, o:op })); const L = []; for(let i = -n; i <= n; i++) if(i % st === 0) L.push({ x:X(i), y:y0 + u * 1.5, h:nS(i), a:"middle" }); sp.push({ t:"nums", k:"cvN", list:L, fs:u * .95, o:op, z:1 });
    const q = seg(t, .6, 1), P = []; for(let i = 0; i <= 80; i++){ const x = lerp(-R, R, i / 80); P.push([X(x), Y(x * x)]); } sp.push(plS("cvC", P, COL.times, { sw:3.4, z:2, soft:true, o:op * q }));
    sp.push(rawS("cvL", `<path d="M${f1(X(-R))} ${f1(Y(M.c))}H${f1(X(R))}" stroke="${SQC.ts}" stroke-width="3"/>`, { z:2, o:op * q }), txS("cvT", M.c < 0 ? X(-R) : X(0), Y(M.c) - u * (M.c ? .55 : 1.5), `area ${nS(M.c)}`, { fs:u * 1.05, c:SQC.tk, a:M.c < 0 ? "start" : "middle", fix:true, own:true, z:3, o:op * q }));
    if(M.c >= 0){ const r = Math.sqrt(M.c); (r > 1e-9 ? [-r, r] : [0]).forEach((v, i) => { const lb = M.labs ? M.labs[i] : nS(v); sp.push(dotS("cvD" + i, [X(v), Y(M.c)], COL.ans, u * .42, { z:3, o:op * q }), rawS("cvG" + i, `<path d="M${f1(X(v))} ${f1(Y(M.c))}V${f1(y0)}" stroke="${COL.ans}" stroke-width="2" stroke-dasharray="4 4"/>`, { z:2, o:op * q }), pillS("cvP" + i, X(v) + (r > 1e-9 && 2 * r * U < txW(lb, u * 1.02) + u * 1.4 ? (i ? 1 : -1) * (txW(lb, u * 1.02) / 2 + u * .5 - r * U) : 0), y0 + u * 1.6, lb, u * 1.02, "#dcfce7", "#86efac", "#14532d", { o:op * q })); }); }
  }


  /* ================= relate/powers.js: what an index does (Stage 4 Indices, 28 December 2026) =================
     After parts.js and sqline.js. Every picture is a state, and is drawn on its way from one state to another: f(sp, b, A, B, t, o).
       H("2 × 3^2") a row of maths as HTML (^2 or ^{12} an index, ? an empty box) · TB("2^3") the same for the board · pwV(b, n) its value · timesS(b, n) "2 × 2 × 2"
       gcS  { m:"gc", P:[panel, …] }   rings that grow. A panel is { b, n, rg, cap }: b^n dots, b in each ring, b rings in each ring after that; rg:[2, 4] only some of the rings (four 2s ringed in pairs is two 4s)
              or { add:true, b, k, cap }: k rings of b dots side by side, none inside another. From n to n + 1 the whole picture shrinks into the first ring, and the others come out of it
       rsS  { m:"rs", b, n, a, mx, h, d, cap }   b^n small cubes: n = 1 a row, 2 a square, 3 a cube, 4 a row of those cubes, 5 a square of them, 6 a cube of them. mx the highest n there has to be room for (so the size stays the same)
              h, d: how many rows, how many layers there are so far (while a class stacks them) · a copies of it (3 × 10^4) · g:[2, 2, 2] cubes of b^3 in another arrangement
       pvS  { m:"pv", D:[ones, tens, hundreds, thousands], on, cap }   a number in place value blocks, with the power of 10 under each column
       bsS  { m:"bs", P:[panel, …], ex, hl }   squares made of tiles, all to one scale. A panel is { L:[part, …], cap }: part ["sq", n, k] a square with a side of n, cut into squares with a side of k · ["lo", c] c loose tiles · ["sp", a, n] a square with a side of a + n, in its four parts · ["tk", c, n] c tiles with a square of n × n taken away
              ex:[[words, kind], …] the expression above them (kind i: an index), hl:[from, to] what the index belongs to
     mini(kind, b) small pictures to choose from: "row", "sq", "cube", "rowc", "sqc", "cubec" */
  const PWK = { b:"#6d28d9", i:"#c2410c" }, RNG = [["#fef3c7", "#d97706"], ["#ccfbf1", "#0d9488"], ["#ede9fe", "#7c3aed"], ["#dbeafe", "#2563eb"], ["#fce7f3", "#db2777"], ["#dcfce7", "#16a34a"], ["#f1f5f9", "#64748b"]];
  const pwV = (b, n) => Math.round(Math.pow(b, n)), timesS = (b, n) => n < 1 ? "1" : Array(n).fill(nS(b)).join(" × ");
  const H = s => `<span class="nw eqn">${String(s).replace(/-/g, MINUS).replace(/([\d\u202F]+|\)|\?)\^(\{[^}]*\}|\d+|\?)/g, (m, a, n) => { const q = n.replace(/[{}]/g, ""); return `${a === ")" ? a : a === "?" ? '<i class="gapB"></i>' : `<span class="pB">${a}</span>`}<sup class="pI">${q === "?" ? '<i class="gapB sm"></i>' : q}</sup>`; }).replace(/(^|[\s(])\?(?=$|[\s^)])/g, '$1<i class="gapB"></i>')}</span>`;
  const TB = s => String(s).replace(/-/g, MINUS).replace(/\^(\{[^}]*\}|\d+)/g, (m, n) => `^{${n.replace(/[{}]/g, "")}}`);
  /* words on the board that shrink to fit a width */
  const fitS = (sp, key, x, y, h, w, fs, o) => { const f = Math.min(fs, w / Math.max(.5, txW(h, 1, o && o.cls))); sp.push(txS(key, x, y, h, Object.assign({ fs:f, fix:true, own:true, z:3 }, o || {}))); return f; };
  /* two sets of words in one place: the old ones go, then the new ones come */
  const swapC = (a, b, t, f) => { if(a === b || t >= 1){ if(b) f(b, 1, ""); return; } if(a) f(a, 1 - seg(t, 0, .3), "~"); if(b) f(b, seg(t, .6, 1), ""); };

  /* ---------------- rings that grow ---------------- */
  /* b circles that fit in a circle with a radius of 1: their radius and their middles */
  function packC(b){
    if(b === 1) return { r:.72, p:[[0, 0]] };
    const c = b > 6, m = c ? b - 1 : b, s = Math.sin(Math.PI / m), r = s / (1 + s), p = c ? [[0, 0]] : []; for(let i = 0; i < m; i++){ const a = -Math.PI / 2 + i * 2 * Math.PI / m + (b === 4 ? Math.PI / 4 : 0); p.push([(1 - r) * Math.cos(a), (1 - r) * Math.sin(a)]); } return { r, p };
  }
  /* twos are long rings, side by side and then one above the other, so that 64 dots still fit. Sizes with a dot's place as 1 */
  const padB = l => .13 + .06 * l, SZB = [[1, 1]]; for(let l = 1; l < 8; l++){ const [w, h] = SZB[l - 1], p = padB(l); SZB.push(l % 2 ? [2 * w + 3 * p, h + 2 * p] : [w + 2 * p, 2 * h + 3 * p]); }
  const unB = l => 2 / Math.max(...SZB[l]), KDC = new Map(), LAYC = new Map(), dotF = n => n < 4 ? .5 : n === 4 ? .58 : .68;   // dots a little larger when there are many
  /* the b things inside a ring of level l: f how large each one is, p where its middle is. A ring's long side goes from −1 to 1 */
  function kidC(b, l){ const key = b + "/" + l; let k = KDC.get(key); if(k) return k; if(b === 2){ const p = padB(l), [w, h] = SZB[l - 1], u = unB(l), d = ((l % 2 ? w : h) + p) / 2 * u; k = { f:u / unB(l - 1), p:l % 2 ? [[-d, 0], [d, 0]] : [[0, -d], [0, d]] }; } else { const q = packC(b); k = { f:q.r * .92, p:q.p }; } KDC.set(key, k); return k; }
  const extC = (b, n) => b === 2 ? SZB[n].map(v => v * unB(n) / 2) : [1, 1];   // half its width and half its height
  /* everything in a ring: rings by level (1 is the smallest) and dots */
  function layC(b, n){
    const key = b + "/" + n; let L = LAYC.get(key); if(L) return L; L = { rings:{}, dots:[] };
    const rec = (l, x, y, r) => { if(l === 0){ L.dots.push([x, y, r * .5]); L.cr = r; return; } (L.rings[l] = L.rings[l] || []).push([x, y, r]); const k = kidC(b, l); k.p.forEach(q => rec(l - 1, x + q[0] * r, y + q[1] * r, k.f * r)); }; rec(n, 0, 0, 1);
    const f = v => +v.toFixed(5), c = (q, z) => `<circle cx="${f(q[0])}" cy="${f(q[1])}" r="${f(q[2])}"${z}/>`; L.sv = {}; Object.keys(L.rings).forEach(l => { L.sv[l] = L.rings[l].map(q => shpC(b, +l, q)).join(""); }); L.ds = L.dots.map(q => c(q, "")).join(""); LAYC.set(key, L); return L;
  }
  const shpC = (b, l, q, z) => { const f = v => +v.toFixed(5); if(b !== 2) return `<circle cx="${f(q[0])}" cy="${f(q[1])}" r="${f(q[2])}" vector-effect="non-scaling-stroke"/>`; const [w, h] = extC(b, l).map(v => v * q[2]); return `<rect x="${f(q[0] - w)}" y="${f(q[1] - h)}" width="${f(2 * w)}" height="${f(2 * h)}" rx="${f(Math.min(w, h) * (l === 1 ? 1 : .5))}" vector-effect="non-scaling-stroke"/>`; };
  const grpC = (x, y, r, inn) => `<g transform="translate(${f1(x)} ${f1(y)}) scale(${r.toFixed(3)})">${inn}</g>`;
  /* one picture of b^n dots, its middle at x, y */
  function oneC(sp, key, x, y, R, b, n, rg, op, rb, tr, df){
    const L = layC(b, n), sw = l => (l === n ? 2.6 : 2).toFixed(1); for(let l = n; l >= 1; l--){ const on = !rg || rg.includes(l) ? 1 : 0, was = !rb || rb.includes(l) ? 1 : 0, o = op * lerp(was, on, tr == null ? 1 : tr); if(o > .01) sp.push(rawS(`${key}r${l}`, grpC(x, y, R, `<g fill="${RNG[l - 1][0]}" stroke="${RNG[l - 1][1]}" stroke-width="${sw(l)}">${L.sv[l]}</g>`), { z:1, o })); }
    const f = (df || dotF(n)) - .5; sp.push(rawS(key + "d", grpC(x, y, R, `<g fill="#1e293b"${f > .001 ? ` stroke="#1e293b" stroke-width="${(f * L.cr).toFixed(5)}"` : ""}>${L.ds}</g>`), { z:1, o:op }));
  }
  const gcBox = (b, P) => { const u = G.u, cp = u * 2.5, n = P.length; if(n === 1) return [{ x:b.x, y:b.y, w:b.w, h:b.h - cp, cy:b.y + b.h - cp }]; const row = b.w > b.h * .72, g = u * 1.2; return P.map((p, i) => row ? { x:b.x + i * (b.w + g) / n, y:b.y, w:(b.w + g) / n - g, h:b.h - cp, cy:b.y + b.h - cp } : { x:b.x, y:b.y + i * b.h / n, w:b.w, h:b.h / n - cp, cy:b.y + (i + 1) * b.h / n - cp }); };
  /* one ring of 2 or 3 on its own is as large as it will be when there are 2 or 3 of them, so nothing shrinks (and two very large dots in a ring look like a face) */
  const cirIn = (q, b, n) => { const e = b ? extC(b, n) : [1, 1], R0 = Math.min(q.w / 2 / e[0], q.h / 2 / e[1]) * .97, R = n === 1 && (b === 2 || b === 3) ? Math.min(R0, cirIn(q, b, 2).R * kidC(b, 2).f) : R0; return { x:q.x + q.w / 2, y:q.y + q.h / 2, R }; };
  const capC = (sp, key, q, a, b, t, op) => swapC(a, b, t, (h, p, k) => { if(p > .02) fitS(sp, key + "c" + k, q.x + q.w / 2, q.cy + G.u * 1.6, TB(h), q.w, G.u * 1.45, { c:COL.ink, o:op * p }); });
  /* k rings of b dots, none inside another: like the smallest rings of the picture beside it, when there is one */
  function addC(sp, key, q, b, k, op, like, ka, t){
    const n = Math.max(k, ka || 0), hy = extC(b, 1)[1], dw = 2.14, dh = 2.14 * hy, fit = c => Math.min(q.w / (c * dw), q.h / (Math.ceil(n / c) * dh)); let best = 0; for(let c = 1; c <= n; c++) best = Math.max(best, fit(c)); let r = Math.min(best, like || 1e9, G.u * 4.4); if(like && r < G.u * .9) r = Math.min(best, G.u * .9);
    const OK = []; for(let c = 1; c <= n; c++) if(fit(c) >= r - 1e-6) OK.push(c); let c = OK[0]; OK.forEach(z => { const a = z => Math.abs(Math.log(z * dw / (Math.ceil(n / z) * dh))) + (n % z ? .35 : 0); if(a(z) < a(c)) c = z; }); if(n <= 5 && OK.includes(n) && hy > .8) c = n; const rw = Math.ceil(n / c), D = r * dw, E = r * dh, y0 = q.y + q.h / 2 - rw * E / 2;
    for(let i = 0; i < n; i++){ const j = Math.floor(i / c), m = j === rw - 1 ? n - j * c : c, x = q.x + q.w / 2 - m * D / 2 + (i % c + .5) * D, y = y0 + (j + .5) * E, o = i < k ? i < (ka == null ? k : ka) ? 1 : seg(t, .3, 1) : 1 - seg(t, 0, .5); if(o > .01) oneC(sp, `${key}a${i}`, x, y, r, b, 1, null, op * o); }
  }
  function gcS(sp, b, A, B, t, o){
    const op = (o && o.o) == null ? 1 : o.o, Pa = A.P, Pb = B.P, Qa = gcBox(b, Pa), Qb = gcBox(b, Pb), z = t >= 1, small = (P, Q) => { const i = P.findIndex(p => !p.add); return i < 0 ? null : cirIn(Q[i], P[i].b, P[i].n).R * layC(P[i].b, P[i].n).rings[1][0][2]; };
    const one = (key, q, p, o1, rb, tr) => { const C = cirIn(q, p.b, p.n); oneC(sp, key, C.x, C.y, C.R, p.b, p.n, p.rg, o1, rb, tr); };
    Pb.forEach((p, i) => {
      const w = Pa[i], qb = Qb[i], qa = w ? Qa[i] : qb, q = z ? qb : { x:lerp(qa.x, qb.x, t), y:lerp(qa.y, qb.y, t), w:lerp(qa.w, qb.w, t), h:lerp(qa.h, qb.h, t), cy:lerp(qa.cy, qb.cy, t) }, key = "g" + i, nw = w ? 1 : seg(t, .4, 1); if(!w && nw < .01) return;
      if(p.add){ if(w && w.add && w.b === p.b) addC(sp, key, q, p.b, p.k, op, small(Pb, Qb), w.k, z ? 1 : t); else { if(w && !z) one(key + "o", q, w, op * (1 - seg(t, 0, .4))); addC(sp, key, q, p.b, p.k, op * (w && !z ? seg(t, .4, 1) : nw), small(Pb, Qb)); } }
      else if(z || !w || w.add || w.b !== p.b || Math.abs(w.n - p.n) > 1){ if(w && !z){ if(w.add) addC(sp, key + "o", q, w.b, w.k, op * (1 - seg(t, 0, .4)), null); else one(key + "o", q, w, op * (1 - seg(t, 0, .4))); } one(key, q, p, op * (w && !z ? seg(t, .4, 1) : nw)); }
      else if(w.n === p.n) one(key, q, p, op, w.rg, seg(t, .1, .9));
      else { const up = p.n > w.n, lo = up ? w.n : p.n, e = up ? t : 1 - t, k = kidC(p.b, lo + 1), Ca = cirIn(q, p.b, lo), Cb = cirIn(q, p.b, lo + 1), a = ease(seg(e, 0, .62)), f = Cb.R * k.f, at = j => [Cb.x + k.p[j][0] * Cb.R, Cb.y + k.p[j][1] * Cb.R], T0 = [lerp(Ca.x, at(0)[0], a), lerp(Ca.y, at(0)[1], a), lerp(Ca.R, f, a)], ro = seg(e, .5, .9);   // the whole picture goes into the first ring, and the others come out of it
        if(ro > .01) sp.push(rawS(`${key}r${lo + 1}`, grpC(Cb.x, Cb.y, Cb.R, `<g fill="${RNG[lo][0]}" stroke="${RNG[lo][1]}" stroke-width="2.6">${shpC(p.b, lo + 1, [0, 0, 1])}</g>`), { z:1, o:op * ro }));
        k.p.forEach((q0, j) => { const m = ease(seg(e, .3, .95)), P = j ? at(j) : null, x = j ? lerp(T0[0], P[0], m) : T0[0], y = j ? lerp(T0[1], P[1], m) : T0[1], r = j ? lerp(T0[2], f, m) : T0[2], oo = j ? seg(e, .3, .5) : 1; if(oo > .01) oneC(sp, `${key}k${j}`, x, y, r, p.b, lo, null, op * oo, null, null, lerp(dotF(lo), dotF(lo + 1), e)); }); }
      capC(sp, key, q, w && w.cap, p.cap, z ? 1 : t, op * nw);
    });
    if(!z) Pa.slice(Pb.length).forEach((w, i) => { const q = Qa[Pb.length + i], oo = op * (1 - seg(t, 0, .4)); if(w.add) addC(sp, "gx" + i, q, w.b, w.k, oo, small(Pa, Qa)); else one("gx" + i, q, w, oo); capC(sp, "gx" + i, q, w.cap, w.cap, 1, oo); });
  }

  /* ---------------- a row, a square, a cube ---------------- */
  const DX = .4, DY = .34, CB = { f:"#ddd6fe", t:"#f5f3ff", s:"#c4b5fd", l:"#6d28d9" };
  /* a block w across, h up and d back, its front corner at x, y (the bottom left); U is the size of a small cube. cells: lines round every small cube */
  function blkO(x, y, U, w, h, d, cells, C){
    C = C || CB; const W = w * U, h1 = h * U, dx = d * U * DX, dy = d * U * DY, p = (a, b) => `${f1(a)} ${f1(b)}`; let s = `<path d="M${p(x, y - h1)}L${p(x + dx, y - h1 - dy)}L${p(x + W + dx, y - h1 - dy)}L${p(x + W, y - h1)}Z" fill="${C.t}" stroke="${C.l}" stroke-width="1.8" stroke-linejoin="round"/><path d="M${p(x + W, y)}L${p(x + W + dx, y - dy)}L${p(x + W + dx, y - h1 - dy)}L${p(x + W, y - h1)}Z" fill="${C.s}" stroke="${C.l}" stroke-width="1.8" stroke-linejoin="round"/><rect x="${f1(x)}" y="${f1(y - h1)}" width="${f1(W)}" height="${f1(h1)}" fill="${C.f}" stroke="${C.l}" stroke-width="1.8" stroke-linejoin="round"/>`;
    if(cells && U >= 2.6){ let g = ""; for(let i = 1; i < w - 1e-6; i++) g += `M${p(x + i * U, y)}V${f1(y - h1)}l${p(dx, -dy)}`; for(let i = 1; i < h - 1e-6; i++) g += `M${p(x, y - i * U)}H${f1(x + W)}l${p(dx, -dy)}`; for(let i = 1; i < d - 1e-6; i++){ const a = i * U * DX, c = i * U * DY; g += `M${p(x + a, y - h1 - c)}h${f1(W)}v${f1(h1)}`; } if(g) s += `<path d="${g}" fill="none" stroke="${C.l}" stroke-opacity="${U < 7 ? .32 : .62}" stroke-width="${U < 7 ? .8 : 1.2}"/>`; }
    return s;
  }
  const spanO = (w, h, d) => [w + d * DX, h + d * DY], tierO = n => n > 3 ? 2 : 1, shpO = (n, b) => { const k = n < 1 ? 0 : (n - 1) % 3 + 1; return [k > 0 ? b : 1, k > 1 ? b : 1, k > 2 ? b : 1]; }, GAPO = .16;
  /* copies of one shape: the arrangement that lets them be largest */
  function copO(a, w, h, W, H){ let best = null; const g = Math.max(w, h) * .12 + .3; for(let c = 1; c <= a; c++){ const r = Math.ceil(a / c), U = Math.min(W / (c * w + (c - 1) * g), H / (r * h + (r - 1) * g)); if(!best || U > best.U + 1e-9) best = { U, c, r, g }; } return best; }
  function rsF(b, M){
    const u = G.u, cap_ = u * 2.5, H = b.h - cap_, W = b.w - u * .6, mx = Math.max(M.mx || M.n, M.n), T = tierO(M.n), S1 = M.b, a = M.a || 1; let w, h, U, full;
    if(M.g){ const big = M.b; full = spanO(M.g[0] * (1 + GAPO) - GAPO, M.g[1] * (1 + GAPO) - GAPO, M.g[2] * (1 + GAPO) - GAPO).map(v => v * big); }
    else if(T === 1){ const e = shpO(Math.min(3, mx), S1); full = spanO(...e); if(a > 1) full = spanO(...shpO(M.n, S1)); }
    else { const e = shpO(M.n, S1); full = spanO(...e.map(v => v * (1 + GAPO) - GAPO)).map(v => v * S1); }
    const C = copO(a, full[0], full[1], W, H * .98); U = Math.min(C.U, u * (T === 1 && a === 1 ? 4.2 : 9)); return { U, C, full, x:b.x + b.w / 2, y:b.y + H / 2, cy:b.y + H, W:b.w };
  }
  /* the picture itself, as [svg, …] pieces with their opacity. e: 0 → 1 the last kind of growth */
  function rsP(F, M, x0, y0, from, e){
    const S1 = M.b, U = F.U, out = [];
    if(M.g || tierO(M.n) === 2){ const g = M.g || shpO(M.n, S1), D = S1 * U * (1 + GAPO), was = from || g, cells = S1 * S1 * S1 <= 1000 && U >= 2.6 && g[0] * g[1] * g[2] <= 100; for(let k = g[2] - 1; k >= 0; k--) for(let j = 0; j < g[1]; j++) for(let i = 0; i < g[0]; i++){ const nw = i >= was[0] || j >= was[1] || k >= was[2], q = nw ? (i >= was[0] ? i : j >= was[1] ? j : k) / Math.max(1, (i >= was[0] ? g[0] : j >= was[1] ? g[1] : g[2])) : 0, o = nw ? seg(e, q * .7, q * .7 + .3) : 1; if(o > .01) out.push([blkO(x0 + i * D + k * D * DX, y0 - j * D - k * D * DY, U, S1, S1, S1, cells), o]); } return out; }
    const s = shpO(M.n, S1), h = M.h == null ? s[1] : M.h, d = M.d == null ? s[2] : M.d, f = from || [s[0], h, d]; out.push([blkO(x0, y0, U, lerp(f[0], s[0], e), lerp(f[1], h, e), lerp(f[2], d, e), true), 1]); return out;
  }
  const sizO = (F, M) => { const S1 = M.b; if(M.g || tierO(M.n) === 2) return F.full; const s = shpO(M.n, S1); return spanO(s[0], M.h == null ? s[1] : Math.max(1, M.h), M.d == null ? s[2] : Math.max(1, M.d)); };
  function rsS(sp, b, A, B, t, o){
    const op = (o && o.o) == null ? 1 : o.o, z = t >= 1, F = rsF(b, B), Fa = rsF(b, A), a = B.a || 1, put = (key, M, F1, from, e, q) => { const n = M.a || 1, sz = sizO(F1, M), w = sz[0] * F1.U, h = sz[1] * F1.U, C = F1.C, gx = C.g * F1.U, cw = F1.full[0] * F1.U, ch = F1.full[1] * F1.U; let sv = new Map(); for(let i = 0; i < n; i++){ const c = i % C.c, r = Math.floor(i / C.c), m = r === C.r - 1 ? n - r * C.c : C.c, x = n === 1 ? F1.x - w / 2 : F1.x - (m * cw + (m - 1) * gx) / 2 + c * (cw + gx) + (cw - w) / 2, y = n === 1 ? F1.y + h / 2 : F1.y - (C.r * ch + (C.r - 1) * gx) / 2 + r * (ch + gx) + (ch + h) / 2; rsP(F1, M, x, y, from, e).forEach(([s, oo]) => { const k = oo.toFixed(2); sv.set(k, (sv.get(k) || "") + s); }); } let j = 0; sv.forEach((s, k) => { sp.push(rawS(`${key}${j++}`, s, { z:1, o:op * q * +k })); }); };
    const same = JSON.stringify([A.b, A.n, A.a, A.h, A.d, A.g]) === JSON.stringify([B.b, B.n, B.a, B.h, B.d, B.g]);
    if(z || same) put("rs", B, F, null, 1, 1);
    else if(A.b === B.b && !A.g && !B.g && (A.a || 1) === 1 && a === 1 && tierO(A.n) === tierO(B.n) && Math.abs(F.U - Fa.U) < .01 && tierO(B.n) === 1){ const s = shpO(A.n, A.b), f = [s[0], A.h == null ? s[1] : A.h, A.d == null ? s[2] : A.d]; const M = Object.assign({}, B, { h:lerp(f[1], B.h == null ? shpO(B.n, B.b)[1] : B.h, t), d:lerp(f[2], B.d == null ? shpO(B.n, B.b)[2] : B.d, t) }), S0 = Object.assign({}, B, { n:3 }), w = shpO(B.n, B.b)[0], sz = spanO(lerp(f[0], w, t), Math.max(M.h, .01), Math.max(M.d, .01)); sp.push(rawS("rs0", blkO(F.x - sz[0] * F.U / 2, F.y + sz[1] * F.U / 2, F.U, lerp(f[0], w, t), M.h, M.d, true), { z:1, o:op })); }
    else if(A.b === B.b && !A.g && !B.g && (A.a || 1) === 1 && a === 1 && A.n === 3 && B.n === 4 && A.h == null && A.d == null){   // the cube shrinks into the first of a row of them
      const S1 = B.b, e = ease(seg(t, 0, .55)), sa = sizO(Fa, A), sb = F.full, xa = Fa.x - sa[0] * Fa.U / 2, ya = Fa.y + sa[1] * Fa.U / 2, xb = F.x - sb[0] * F.U / 2, yb = F.y + sb[1] * F.U / 2; if(t < .55) sp.push(rawS("rs0", blkO(lerp(xa, xb, e), lerp(ya, yb, e), lerp(Fa.U, F.U, e), S1, S1, S1, true), { z:1, o:op })); else put("rs", B, F, [1, 1, 1], seg(t, .55, 1), 1); }
    else if(A.b === B.b && !A.g && !B.g && (A.a || 1) === 1 && a === 1 && tierO(A.n) === 2 && B.n === A.n + 1) { const e = seg(t, .3, 1); if(t < .3) put("rsa", A, Fa, null, 1, 1 - seg(t, .1, .3)); put("rs", B, F, shpO(A.n, A.b), e, seg(t, .1, .3)); }
    else { put("rsa", A, Fa, null, 1, 1 - seg(t, 0, .4)); put("rs", B, F, null, 1, seg(t, .4, .9)); }
    swapC(A.cap, B.cap, z ? 1 : t, (h, p, k) => { if(p > .02) fitS(sp, "rsC" + k, F.x, F.cy + G.u * 1.6, TB(h), F.W, G.u * 1.45, { c:COL.ink, o:op * p }); });
  }
  /* a number in place value blocks */
  function pvS(sp, b, A, B, t, o){
    const op = (o && o.o) == null ? 1 : o.o, u = G.u, D = B.D, n = D.length, z = t >= 1, cp = u * 2.6, bw = b.w - u * .6, P = []; const sh = [[1, 1, 1], [1, 10, 1], [10, 10, 1], [10, 10, 10]], sz = sh.map(s => spanO(...s)), ws = D.map((d, i) => i >= 3 ? 2.3 : i === 2 ? 2 : 1.25), tot = ws.reduce((a, v) => a + v, 0); let x = b.x + u * .3; for(let i = n - 1; i >= 0; i--){ const w = bw * ws[i] / tot; P[i] = { x, w }; x += w; }
    const hh = b.h - cp - u * .4, U = Math.min(...D.map((d, i) => d ? i === 0 ? 1e9 : copO(d, sz[i][0], sz[i][1], P[i].w - u * .9, hh).U : 1e9), u * 1.2);
    D.forEach((d, i) => { const q = P[i], on = B.on == null || B.on === i, oa = A.on == null || A.on === i, f = lerp(oa ? 1 : .22, on ? 1 : .22, z ? 1 : t); if(d){ const U1 = i === 0 ? Math.min(U * 1, 40) : U, C = i === 0 ? { c:Math.min(3, d), r:Math.ceil(d / Math.min(3, d)), g:.7 } : copO(d, sz[i][0], sz[i][1], (q.w - u * .9), hh), w = sz[i][0] * U1, h = sz[i][1] * U1, g = C.g * U1; let s = ""; for(let k = 0; k < d; k++){ const c = k % C.c, r = Math.floor(k / C.c), m = r === C.r - 1 ? d - r * C.c : C.c; s += blkO(q.x + q.w / 2 - (m * w + (m - 1) * g) / 2 + c * (w + g), b.y + hh / 2 + (C.r * h + (C.r - 1) * g) / 2 - (C.r - 1 - r) * (h + g), U1, ...sh[i], true); } sp.push(rawS("pv" + i, s, { z:1, o:op * f })); }
      const lab = i === 0 ? nS(d) : `${nS(d)} × 10${i === 1 ? "" : `^{${i}}`}`; fitS(sp, "pvl" + i, q.x + q.w / 2, b.y + hh + u * 1.75, d ? lab : "0", q.w - u * .35, u * 1.3, { c:on && B.on != null ? PWK.i : COL.ink, o:op * Math.max(f, .35) }); });
  }

  /* ---------------- squares made of tiles, and the expression above them ---------------- */
  const loW = c => c > 12 ? 5 : c > 6 ? 4 : c > 3 ? 2 : 1, TL = [["#ede9fe", "#7c3aed"], ["#fef3c7", "#d97706"], ["#ccfbf1", "#0d9488"], ["#fce7f3", "#db2777"]];
  const parW = p => p[0] === "sq" ? [p[1], p[1]] : p[0] === "sp" ? [p[1] + p[2], p[1] + p[2]] : p[0] === "tk" ? [tkW(p[1], p[2]), Math.max(p[2], Math.ceil(p[1] / tkW(p[1], p[2])))] : [loW(p[1]) * 1.14, Math.ceil(p[1] / loW(p[1])) * 1.14], tkW = (c, n) => { for(let w = Math.max(n, Math.ceil(Math.sqrt(c))); w <= c; w++){ const r = Math.ceil(c / w); if(r >= n && c - (r - 1) * w >= (r > n ? 0 : n)) return w; } return c; };
  function tilesO(x, y, U, w, h, C, sw){ let g = ""; for(let i = 1; i < w - 1e-9; i++) g += `M${f1(x + i * U)} ${f1(y)}v${f1(h * U)}`; for(let i = 1; i < h - 1e-9; i++) g += `M${f1(x)} ${f1(y + i * U)}h${f1(w * U)}`; return boxR(x, y, w * U, h * U, C[0], C[1], sw || 2.4) + (g && U > 4 ? `<path d="${g}" stroke="${C[1]}" stroke-opacity=".45" stroke-width="1.2" fill="none"/>` : ""); }
  function parO(p, x, y, U){   // y is the bottom
    const k = p[0]; if(k === "sq"){ let s = tilesO(x, y - p[1] * U, U, p[1], p[1], TL[p[3] || 0]); if(p[2]){ const m = p[1] / p[2]; let g = ""; for(let i = 1; i < m; i++) g += `M${f1(x + i * p[2] * U)} ${f1(y)}v${f1(-p[1] * U)}M${f1(x)} ${f1(y - i * p[2] * U)}h${f1(p[1] * U)}`; s += `<path d="${g}" stroke="#4c1d95" stroke-width="3.4" fill="none"/>`; } return s; }
    if(k === "sp"){ const [, a, n] = p, A1 = a * U, N1 = n * U, y0 = y - A1 - N1; return tilesO(x, y0, U, a, a, TL[1]) + tilesO(x + A1, y0, U, n, a, TL[3]) + tilesO(x, y0 + A1, U, a, n, TL[3]) + tilesO(x + A1, y0 + A1, U, n, n, TL[0]); }
    if(k === "tk"){ const [, c, n] = p, w = tkW(c, n), r = Math.ceil(c / w); let s = ""; for(let i = 0; i < c; i++){ const cx = i % w, cy = Math.floor(i / w), out = cx < n && cy < n; s += `<rect x="${f1(x + cx * U + U * .06)}" y="${f1(y - (r - cy) * U + U * .06)}" width="${f1(U * .88)}" height="${f1(U * .88)}" rx="${f1(U * .12)}" fill="${out ? "none" : TL[1][0]}" stroke="${out ? "#dc2626" : TL[1][1]}" stroke-width="${out ? 1.6 : 1.8}"${out ? ' stroke-dasharray="4 3"' : ""}/>`; } return s; }
    const c = p[1], w = loW(c), r = Math.ceil(c / w); let s = ""; for(let i = 0; i < c; i++) s += `<rect x="${f1(x + (i % w) * U * 1.14 + U * .06)}" y="${f1(y - (Math.floor(i / w) + 1) * U * 1.14 + U * .1)}" width="${f1(U * .94)}" height="${f1(U * .94)}" rx="${f1(U * .12)}" fill="${TL[1][0]}" stroke="${TL[1][1]}" stroke-width="1.8"/>`; return s;
  }
  const rowsP = P => { const k = P.L.filter(z => z[0] === "sq").length, m = P.L.length; if(k < 5) return [P.L]; const c = Math.ceil(m / 2); return [P.L.slice(0, c), P.L.slice(c)]; };   // five or more squares go in two rows
  const rowW = L => { const W = L.map(parW); return [W.reduce((a, v) => a + v[0], 0) + (L.length - 1) * 1.1, Math.max(...W.map(v => v[1]))]; }, panW = P => { if(!P.L.length) return [0, 0]; const R = rowsP(P).map(rowW); return [Math.max(...R.map(v => v[0])), R.reduce((a, v) => a + v[1], 0) + (R.length - 1) * .8]; };
  /* the row of maths at the top, and a pill round what the index belongs to */
  function exprS(sp, x, y, w, L, hl, op, key){
    const u = G.u, at = k => k === "i" ? .66 : 1, unit = L.map(z => txW(z[0], at(z[1])) + (z[1] === "o" ? .52 : z[1] === "p" ? .04 : z[1] === "i" ? .06 : .02)), tot = unit.reduce((a, v) => a + v, 0), fs = Math.min(u * 2.7, w / tot); let cx = x - tot * fs / 2; const X = [];
    L.forEach((z, i) => { const q = unit[i] * fs; X.push([cx, cx + q]); sp.push(txS(`${key}${i}`, cx + q / 2, y - (z[1] === "i" ? fs * .42 : 0), z[0], { fs:fs * at(z[1]), c:z[1] === "i" ? PWK.i : COL.ink, fix:true, own:true, z:3, o:op })); cx += q; });
    if(hl){ const a = X[hl[0]][0] - fs * .1, c = X[hl[1]][1] + fs * .02; sp.push(rawS(key + "h", `<rect x="${f1(a)}" y="${f1(y - fs * .86)}" width="${f1(c - a)}" height="${f1(fs * 1.12)}" rx="${f1(fs * .26)}" fill="#ffedd5" stroke="#f97316" stroke-width="2.4"/>`, { z:0, o:op * (hl[2] == null ? 1 : hl[2]) })); }
    return fs;
  }
  /* where each panel goes: one scale for all of them, in a row or one under another, whichever lets the tiles be larger */
  function bsL(b, M, top){
    const u = G.u, P = M.P || [], n = P.length; if(!n) return []; const cp = u * 2.5, sz = P.map(panW), W = b.w - u, H = b.h - top, gap = u * 1.6, sw = sz.reduce((a, v) => a + v[0], 0), sh = sz.reduce((a, v) => a + v[1], 0), mh = Math.max(...sz.map(v => v[1])), mw = Math.max(...sz.map(v => v[0])), rowU = Math.min((W - (n - 1) * gap) / sw, (H - cp) / mh), colU = n > 1 ? Math.min(W / mw, (H - n * cp) / sh) : 0, row = rowU >= colU, U = Math.max(2, Math.min(row ? rowU : colU, u * 2.7));
    if(row){ const tot = sw * U + (n - 1) * gap, by = b.y + top + (H - cp - mh * U) / 2 + mh * U; let x = b.x + (b.w - tot) / 2; return sz.map((v, i) => { const w = v[0] * U, cx = x + w / 2; x += w + gap; return { cx, by, U, cw:n > 1 ? Math.max(w + u * 1.3, W / n - u * .4) : W }; }); }
    let y = b.y + top + Math.max(0, H - n * cp - sh * U) / 2; return sz.map(v => { y += v[1] * U; const r = { cx:b.x + b.w / 2, by:y, U, cw:W }; y += cp; return r; });
  }
  function bsS(sp, b, A, B, t, o){
    const op = (o && o.o) == null ? 1 : o.o, u = G.u, z = t >= 1, top = u * 3.9, sig = L => JSON.stringify(L || null), X = b.x + b.w / 2, Y = b.y + u * 2.7, W = b.w - u;
    if(!z && sig(A.ex) !== sig(B.ex)){ if(A.ex) exprS(sp, X, Y, W, A.ex, A.hl, op * (1 - seg(t, 0, .4)), "xa"); if(B.ex) exprS(sp, X, Y, W, B.ex, B.hl, op * seg(t, .5, 1), "xb"); } else if(B.ex) exprS(sp, X, Y, W, B.ex, z || sig(A.hl) === sig(B.hl) ? B.hl : t < .5 ? A.hl && A.hl.slice(0, 2).concat(1 - seg(t, 0, .4)) : B.hl && B.hl.slice(0, 2).concat(seg(t, .5, 1)), op, "xb");
    const PA = A.P || [], PB = B.P || [], LA = bsL(b, A, top), LB = bsL(b, B, top), e = ease(seg(t, 0, .7)), L0 = P => sig(P && P.L);
    const put = (P, l, q, key, cap, q2) => { if(q < .02) return; if(P.L.length){ const R = rowsP(P), pw = panW(P); let py = l.by - pw[1] * l.U, j = 0; R.forEach(L => { const [w, h] = rowW(L); py += h * l.U; let px = l.cx - (R.length > 1 ? pw[0] : w) * l.U / 2; L.forEach(k => { sp.push(rawS(`bs${key}${j++}`, parO(k, px, py, l.U), { z:1, o:op * q })); px += (parW(k)[0] + 1.1) * l.U; }); py += .8 * l.U; }); } if(cap && q2 > .02){ const w = Math.min(l.cw, b.w), fs = Math.min(u * 1.4, w / Math.max(.5, txW(TB(cap), 1))), hw = txW(TB(cap), fs) / 2 + 3; fitS(sp, "bsc" + key, clamp(l.cx, b.x + hw, b.x + b.w - hw), l.by + u * 1.75, TB(cap), w, u * 1.4, { c:COL.ink, o:op * q * q2 }); } };
    PB.forEach((p, i) => { const w = PA[i], l = LB[i]; if(z || !w || L0(w) !== L0(p)){ put(p, l, z ? 1 : seg(t, .45, .95), "b" + i, p.cap, 1); return; } const a = LA[i], m = { cx:lerp(a.cx, l.cx, e), by:lerp(a.by, l.by, e), U:lerp(a.U, l.U, e), cw:lerp(a.cw, l.cw, e) }; put(p, m, 1, "b" + i, null, 0); if(w.cap === p.cap) put({ L:[], cap:p.cap }, m, 1, "c" + i, p.cap, 1); else swapC(w.cap, p.cap, t, (h, q, k) => put({ L:[], cap:h }, m, 1, "c" + i + k, h, q)); });
    if(!z) PA.forEach((w, i) => { if(!PB[i] || L0(w) !== L0(PB[i])) put(w, LA[i], 1 - seg(t, 0, .45), "a" + i, w.cap, 1); });
  }
  /* small pictures to choose from */
  function mini(kind, b){
    const W = 150, Hh = 74, big = /c$/.test(kind) && kind !== "sqc0", n = { row:1, sq:2, cube:3, rowc:4, sqc:5, cubec:6 }[kind], e = shpO(n, b), full = n > 3 ? spanO(...e.map(v => v * (1 + GAPO) - GAPO)).map(v => v * b) : spanO(...e), U = Math.min((W - 10) / full[0], (Hh - 8) / full[1], 15), x = (W - full[0] * U) / 2, y = (Hh + full[1] * U) / 2; return `<svg viewBox="0 0 ${W} ${Hh}" aria-hidden="true">${rsP({ U }, { b, n }, x, y, null, 1).map(z => z[0]).join("")}</svg>`;
  }


  /* =====================================================================
     WORDS AND SMALL PARTS
     ===================================================================== */
  const until = (f, ok, alt) => { for(let i = 0; i < 600; i++){ const q = f(); if(q && ok(q)) return q; } return alt; };
  const hsh = s => { let h = 7; for(const c of String(s)) h = (h * 31 + c.charCodeAt(0)) >>> 0; return h; }, WHO = ["Ben", "Priya", "Noah", "Zara", "Leo", "Isla"];
  const pw = (b, n) => H(`${b}^{${n}}`), T_ = (b, n) => n > 4 ? LG(H(timesS(b, n))) : H(timesS(b, n)), LG = h => h.replace('class="nw eqn"', 'class="eqn lg"').replace(/ ([×+]) /g, " $1 \u200b"), V_ = (b, n) => nS(pwV(b, n)), low1 = z => z.charAt(0).toLowerCase() + z.slice(1), tms = n => n === 1 ? "once" : n === 2 ? "twice" : `${wN(n)} times`;
  /* a question with numbers for answers: the right one, then wrong ones; any that come to the same number are left out */
  function askN(q, v, yes, L, o){ const seen = new Set([v]), out = [[nS(v), Yes(yes)]]; L.forEach(z => { if(!z || !isFinite(z[0]) || z[0] < 0 || seen.has(z[0]) || out.length > 2) return; seen.add(z[0]); out.push([nS(z[0]), z[1]]); }); return askD(q, out, o); }
  const okd = id => { const s = ST[IDX[id]]; return IDX[id] != null && (S.step > IDX[id] || S.step === IDX[id] && (s.ask ? S.votes[id] != null && rightA(s.ask, S.votes[id]) : S.pr > .6)); };
  /* a short sum stays on one line */
  const nwS = h => String(h).split(/(<[^>]*>)/).map(z => z[0] === "<" ? z : z.replace(/\d[\d\u202F.]*(?: [+\u2212×÷=] \d[\d\u202F.]*)+/g, m => m.length < 21 ? `<span class="nw0">${m}</span>` : m.replace(/ = (?=[^=]*$)/, " =\u00a0"))).join("");
  /* the two parts of a power, named */
  const nameP = (b, n) => `<span class="nmP"><span class="b">base<small>what is multiplied</small></span><span class="p">${pw(b, n)}</span><span class="i">index<small>how many of them</small></span></span>`;
  /* the calculator's keys: a line of them, and a button that presses them on the MMT-100AU */
  const KC = { pow:["xʸ"], sq:["x²"], mul:["×"], eq:["=", "eq"], add:["+"], sub:[MINUS], po:["("], pc:[")"] }, keysOf = s => [...String(s)].map(z => z === "×" ? "mul" : z), keysH = K => `<span class="keys">${K.map(k => `<span class="kc ${KC[k] ? KC[k][1] || "" : "d"}">${KC[k] ? KC[k][0] : k}</span>`).join("")}</span>`;
  const keyRow = (K, res) => `<div class="kRow">${keysH(K)}${res ? `<span class="lcdR">${res}</span>` : ""}<button type="button" class="kplay" data-act="keys" data-v="${K.join(",")}">&#9654; Press</button></div>`;

  /* =====================================================================
     THE QUESTIONS
     1  { k:"gw", b, n, nt } grow b^n (nt: the short way of writing it comes first) · { k:"cmp", a:[b, n], c:[b, n] } which is bigger? · { k:"ways", b, n } a number that is a power in more than one way · { k:"mis", b, n, z:"b" | "n" } one number is missing
     2  { k:"st", b } stack it · { k:"pk", b } which picture, and how many · { k:"cal", b, n } from one index to the next, and the calculator · { k:"sh", b } which shape comes next
     3  { k:"ten", n } · { k:"nm", n } a number with a name · { k:"ax", a, n } a × 10^n · { k:"ex", N } a number written out · { k:"sp", a, n } (a × 10)^n, such as 20³
     4  { k:"tm", a, n } a × n² · { k:"pl", c, n } c + n² · { k:"mi", c, n } c − n² · { k:"mix", c, a, n, o } c ± a × n² · { k:"put", c, a, n } put the brackets in
     ===================================================================== */
  const NM = { 2:"one hundred", 3:"one thousand", 4:"ten thousand", 5:"one hundred thousand", 6:"one million" };
  const PAIRS = [[2, 5, 5, 2], [2, 3, 3, 2], [3, 4, 4, 3], [2, 6, 6, 2], [2, 4, 4, 2], [2, 5, 3, 3], [2, 6, 4, 3], [3, 3, 5, 2], [2, 5, 6, 2], [3, 4, 9, 2], [7, 2, 2, 6], [3, 4, 7, 2], [10, 2, 3, 4], [4, 3, 7, 2], [5, 3, 10, 2], [2, 5, 5, 2]];
  const NEED = [[5, 3, "b"], [4, 3, "b"], [3, 3, "b"], [7, 2, "b"], [9, 2, "b"], [11, 2, "b"], [2, 5, "n"], [3, 4, "n"], [2, 6, "n"], [5, 3, "n"], [4, 3, "n"], [3, 4, "b"], [8, 2, "b"]];
  function mk1(l){
    if(l === "sweet"){ const [b, n] = pick([[2, 3], [2, 4], [3, 3], [4, 3], [3, 2], [5, 2], [2, 3], [4, 2]]); return { k:"gw", b, n }; }
    if(l === "mild"){ const [b, n] = pick([[3, 4], [2, 5], [4, 3], [5, 3], [2, 4], [3, 3], [6, 2], [7, 2], [10, 2], [2, 6]]); return { k:"gw", b, n, nt:1 }; }
    if(l === "med"){ const p = pick(PAIRS), sw = Math.random() < .5; return { k:"cmp", a:sw ? [p[2], p[3]] : [p[0], p[1]], c:sw ? [p[0], p[1]] : [p[2], p[3]] }; }
    if(Math.random() < .35){ const [b, n] = pick([[2, 6], [3, 4], [2, 4]]); return { k:"ways", b, n }; } const [b, n, z] = pick(NEED); return { k:"mis", b, n, z };
  }
  const mk2 = l => l === "sweet" ? { k:"st", b:rnd(3, 5) } : l === "mild" ? { k:"pk", b:rnd(4, 10) } : l === "med" ? (([b, n]) => ({ k:"cal", b, n }))(pick([[7, 3], [6, 3], [8, 3], [9, 3], [5, 4], [4, 4], [4, 5], [3, 5], [6, 4], [2, 6], [3, 6]])) : { k:"sh", b:pick([2, 3, 4]) };
  const mk3 = l => l === "sweet" ? { k:"ten", n:3 } : l === "mild" ? { k:"nm", n:rnd(4, 6) } : l === "med" ? Math.random() < .5 ? { k:"ax", a:rnd(2, 6), n:rnd(3, 5) } : { k:"ex", N:until(() => rnd(2, 6) * 1000 + rnd(2, 6) * 100 + rnd(2, 6) * 10 + rnd(1, 9), n => new Set(String(n)).size === 4, 4325) } : (([a, n]) => ({ k:"sp", a, n }))(pick([[2, 3], [3, 2], [4, 2], [3, 3], [5, 2], [2, 2], [6, 2]]));
  function mk4(l){
    if(l === "sweet") return until(() => ({ k:"tm", a:rnd(2, 3), n:rnd(3, 5) }), q => q.a !== q.n, { k:"tm", a:2, n:4 }); if(l === "mild"){ if(Math.random() < .55) return until(() => ({ k:"pl", c:rnd(2, 7), n:rnd(3, 5) }), q => q.c !== q.n && q.c + q.n !== q.n * q.n, { k:"pl", c:4, n:3 }); const n = rnd(3, 4); return { k:"mi", c:n * n + rnd(1, n === 3 ? 6 : 4), n }; }
    if(l === "med"){ if(Math.random() < .6) return until(() => ({ k:"mix", c:rnd(2, 9), a:rnd(2, 4), n:rnd(3, 5), o:"+" }), q => (q.c + q.a) * q.n * q.n < 250 && new Set([q.c, q.a, q.n]).size === 3 && q.c !== q.n * q.n * (q.a - 1) && q.c + q.a !== q.n * q.n, { k:"mix", c:5, a:2, n:3, o:"+" }); return until(() => ({ k:"mix", c:pick([20, 24, 30, 32, 40, 50, 60]), a:rnd(2, 4), n:rnd(3, 4), o:"-" }), q => q.a !== q.n && q.c > q.a * q.n * q.n && q.c - q.a * q.n * q.n < 40 && q.c - q.a !== q.a * q.n * q.n && q.c - q.a !== q.n * q.n, { k:"mix", c:20, a:2, n:3, o:"-" }); }
    return until(() => ({ k:"put", c:rnd(2, 6), a:rnd(2, 3), n:rnd(3, 4) }), q => new Set(putV(q)).size === 4 && Math.max(...putV(q)) <= 400 && new Set([q.c, q.a, q.n]).size === 3, { k:"put", c:5, a:2, n:3 });
  }
  const putV = q => [q.c + q.a * q.n * q.n, (q.c + q.a) * q.n * q.n, q.c + (q.a * q.n) ** 2, (q.c + q.a * q.n) ** 2];
  function derive(q){
    const k = q.k; if(q.tab === 1){ if(k === "cmp"){ const v = pwV(...q.a), w = pwV(...q.c); return { v, w, big:v > w ? "a" : v < w ? "c" : "s" }; } const v = pwV(q.b, q.n); return { v, m:q.b * q.n, dr:pwV(q.b, q.n + 1) <= 130 }; }
    if(q.tab === 2){ const n = q.n || 3; return { s:q.b * q.b, c:pwV(q.b, 3), v:pwV(q.b, n), p:pwV(q.b, n - 1) }; }
    if(q.tab === 3){ if(k === "ex") return { D:[...String(q.N)].reverse().map(Number) }; return { v:k === "ax" ? q.a * pwV(10, q.n) : k === "sp" ? pwV(q.a * 10, q.n) : pwV(10, q.n) }; }
    const s = q.n * q.n; if(k === "tm") return { s, v:q.a * s, w:(q.a * q.n) ** 2 }; if(k === "pl") return { s, v:q.c + s, w:(q.c + q.n) ** 2 }; if(k === "mi") return { s, v:q.c - s, w:(q.c - q.n) ** 2 }; if(k === "mix") return { s, p:q.a * s, v:q.o === "+" ? q.c + q.a * s : q.c - q.a * s, w:q.o === "+" ? (q.c + q.a) * s : (q.c - q.a) * s }; return { s, V:putV(q), v:putV(q)[0] };
  }
  const qSig = q => JSON.stringify([q.tab, q.k, q.b, q.n, q.nt, q.z, q.a, q.c, q.o, q.N]);
  const okQ = () => ({ ok:true });
  const LMIX = ["sweet", "mild", "mild", "med", "med", "spicy"];
  const FIRST = {
    1:{ sweet:{ k:"gw", b:2, n:3 }, mild:{ k:"gw", b:3, n:4, nt:1 }, med:{ k:"cmp", a:[2, 5], c:[5, 2] }, spicy:{ k:"ways", b:2, n:6 } },
    2:{ sweet:{ k:"st", b:4 }, mild:{ k:"pk", b:5 }, med:{ k:"cal", b:7, n:3 }, spicy:{ k:"sh", b:3 } },
    3:{ sweet:{ k:"ten", n:3 }, mild:{ k:"nm", n:6 }, med:{ k:"ax", a:3, n:4 }, spicy:{ k:"sp", a:2, n:3 } },
    4:{ sweet:{ k:"tm", a:2, n:3 }, mild:{ k:"pl", c:5, n:3 }, med:{ k:"mix", c:5, a:2, n:3, o:"+" }, spicy:{ k:"put", c:5, a:2, n:3 } }
  };
  function atLev(t, l, i){ if(!FIRST[1][l]) l = "sweet"; const q = i === 0 ? JSON.parse(JSON.stringify(FIRST[t][l])) : [mk1, mk2, mk3, mk4][t - 1](l); return Object.assign({ tab:t, l }, q); }
  const makeQ = (t, set) => atLev(t, set.lev === "mix" ? pick(LMIX) : set.lev);
  const DEFQ = {}; TABS.forEach(t => { DEFQ[t] = () => atLev(t, S.set.lev === "mix" ? "sweet" : S.set.lev, 0); });
  const outcomeOf = () => ["MA4-IND-C-01", "Index notation: base, index, power and exponent"];

  /* =====================================================================
     THE STEPS. st0 the picture before the answer, stV(v) after it, fin() at the end of the step
     ===================================================================== */
  function stepsFor(add0, q, R, set){ const add1 = mixAdd(add0, q), add = (id, t, tip, o) => { const a = o && o.ask; if(a && a.why) Object.keys(a.why).forEach(k => { a.why[k] = nwS(a.why[k]); }); if(o && typeof o.say === "string") o.say = nwS(o.say); add1(id, t, tip, o); }; [steps1, steps2, steps3, steps4][q.tab - 1](add, q, R, set); add("live", "Explore", ["Change the base, then the index. Which one makes it grow faster?", "Change the base and the index. Which shape comes next?", "Change the index. What happens to the shape, and to the zeros?", "Move the brackets, or change the numbers. What is squared?"][q.tab - 1], liveD()); }
  const gc = (...P) => ({ m:"gc", P }), gp = (b, n, cap, rg) => ({ b, n, cap, rg }), ad = (b, k, cap) => ({ add:true, b, k, cap });
  const eqC = (b, n) => `${timesS(b, n)} = ${V_(b, n)}`;

  /* ---------------- 1: grow it ---------------- */
  function steps1(add, q, R, set){ ({ gw:growS, cmp:cmpS1, ways:waysS, mis:misS })[q.k](add, q, R, set); }
  function growQ(add, b, j, o){   // from j − 1 to j
    const v = pwV(b, j), p = pwV(b, j - 1), P0 = gc(gp(b, j - 1, j > 2 ? eqC(b, j - 1) : `${b} dots`)), P1 = gc(gp(b, j, eqC(b, j)));
    add("g" + j, j === 2 ? `Make ${b} of it` : `Make ${b} of all of that`, j === 2 ? "Think first, then count." : "Everything on the board, not just the last part.", { st0:P0, dur:900, ask:Object.assign(askN(j === 2 ? `Here is a ring with ${b} dots. Make ${b} of these rings. How many dots will there be?` : `Now make ${b} of <b>all of that</b>. How many dots will there be?`, v, `${b} × ${nS(p)} = ${nS(v)}.`, [[p + b, j === 2 ? `Make ${b} rings, with ${b} dots in each one.` : `That is only ${b} more dots. This is ${b} of everything: ${b} × ${nS(p)}.`], [b * j, `That is ${j} rings of ${b}. This is ${b} of everything: ${b} × ${nS(p)}.`], [p + 1, `That is one more dot. This is ${b} of everything: ${b} × ${nS(p)}.`], [b * (j + 1), `That is ${j + 1} rings of ${b}. This is ${b} × ${nS(p)}.`], [v + b, `Count again: ${b} × ${nS(p)}.`]]), { ms:1900 }), stV:x => x === "a" ? P1 : P0, w:[LINE(`${T_(b, j)} = ${nS(v)}`, { gate:"g" + j })] });
  }
  function growS(add, q, R, set){
    const { b, n } = q, { v, m } = R, big = gc(gp(b, n, eqC(b, n))), who = WHO[hsh(b + "/" + n) % 6], same = v === m;
    if(q.nt) add("rd", "Write it in full", "What does the little number tell you?", { st0:gc(gp(b, 1, `${b} dots`)), ask:askD(`What is ${pw(b, n)}, written in full?`, [[T_(b, n), Yes(`${wN(n)} ${b}s, multiplied.`)], same ? null : [H(`${b} × ${n}`), `That is ${wN(n)} ${b}s <b>added</b>. The little ${n} counts ${b}s that are multiplied.`], n !== b && pwV(n, b) !== v ? [T_(n, b), `That has ${wN(b)} ${n}s in it. The large number, ${b}, is the one that is multiplied.`] : n > 2 ? [T_(b, n - 1), `That is only ${wN(n - 1)} ${b}s. The little ${n} says there are ${wN(n)}.`] : [H(`${b} + ${n}`), `Nothing is added. The little ${n} counts ${b}s that are multiplied.`], [H(Array(n).fill(b).join(" + ")), `Those ${b}s are added. In ${pw(b, n)} they are multiplied.`], [T_(b, n + 1), `That is ${wN(n + 1)} ${b}s. The little ${n} says there are ${wN(n)}.`]]), w:[LINE(`${pw(b, n)} = ${T_(b, n)}`, { gate:"rd" })] });
    for(let j = 2; j <= n; j++){ if(j === 2 && !q.nt || j === 3 && !(q.nt && n > 3) || j === n) growQ(add, b, j); else add("g" + j, j === 2 ? `Make ${b} of it` : `Make ${b} of all of that`, `${b} × ${V_(b, j - 1)} = ${V_(b, j)}`, { st0:gc(gp(b, j, eqC(b, j))), dur:1900, say:`${j === 2 ? `${b} rings, with ${b} dots in each one` : `${b} of everything: ${b} × ${V_(b, j - 1)}`}. That is ${V_(b, j)} dots.`, w:[LINE(`${T_(b, j)} = ${V_(b, j)}`)] }); }
    if(!same) add("cmp", "Put them side by side", "One of them multiplies. What does the other one do?", { dur:1500, st0:gc(gp(b, n, eqC(b, n)), ad(b, n, `${b} × ${n} = ${m}`)), ask:askD(`Beside it is ${H(`${b} × ${n}`)}. What is the difference?`, [[`One multiplies by ${b} each time. The other adds ${b} each time`, Yes(`${b} × ${n} is ${Array(n).fill(b).join(" + ")}.`)], [`Nothing. They both use ${b} and ${n}`, `Count the dots: ${nS(v)} and ${m}.`], ["One is only drawn larger", `The size of the picture isn’t the point. Count the dots: ${nS(v)} and ${m}.`]]), w:[LINE(`${H(`${b} × ${n}`)} = ${m}`, { gate:"cmp" })] });
    const sg = n - 1; if(!q.nt) add("nm", "A short way to write it", "Count the numbers, then count the × signs.", { st0:big, dur:800, ask:askD(`${T_(b, n)} is long to write, so we write ${pw(b, n)}. What does the little ${n} count?`, [[`How many ${b}s are multiplied`, Yes(`there are ${wN(n)} of them.`)], ["How many times we multiplied", `Count the × signs. There ${sg === 1 ? "is only one" : `are only ${wN(sg)}`}. The little ${n} counts the ${b}s.`], ["How many dots are in each small ring", `That is ${b}, the number that is written large.`]]), w:[LINE(`${T_(b, n)} = ${pw(b, n)}`, { gate:"nm", ans:true })] });
    const x = [5, 7, 6, 8].find(z => z !== b), y = [2, 3, 4].find(z => z !== n && z !== b); add("wd", "The two parts have names", "Which one is multiplied? Which one counts?", { st0:big, dur:600, ask:askN(`${b} is the <b>base</b>. The little ${n} is the <b>index</b>. It is also called the <b>power</b> or the <b>exponent</b>. Which number is the base in ${pw(x, y)}?`, x, `${pw(x, y)} is ${wN(y)} ${x}s, multiplied.`, [[y, `That is the index. It counts the ${x}s.`], [pwV(x, y), `That is what ${pw(x, y)} is worth.`]]), w:[LINE(nameP(b, n))] });
    const g1 = R.dr ? gc(gp(b, n + 1, `${b}^{${n + 1}} = ${V_(b, n + 1)}`)) : null; add("nx", "One more on the index", "What happens to all of the dots?", { st0:gc(gp(b, n, `${b}^{${n}} = ${nS(v)}`)), dur:700, ask:Object.assign(askD(`The index goes up by 1, from ${pw(b, n)} to ${pw(b, n + 1)}. What happens to the number of dots?`, [[`There are ${b} times as many`, Yes(`${b} × ${nS(v)} = ${V_(b, n + 1)}.`)], [`There are ${b} more`, `${b} more would be ${nS(v)} + ${b} = ${nS(v + b)}. One more ${b} is <b>multiplied</b>.`], ["There is 1 more", `The index has 1 more. That means one more ${b} to multiply by.`]]), { ms:1900 }), stV:g1 ? z => z === "a" ? g1 : gc(gp(b, n, `${b}^{${n}} = ${nS(v)}`)) : null, w:[LINE(`${pw(b, n + 1)} = ${H(`${b} × ${nS(v)}`)} = ${V_(b, n + 1)}`, { gate:"nx" })] });
    if(set.what) add("one", "And an index of 1?", `How many ${b}s are there?`, { st0:gc(gp(b, 1)), dur:1300, ask:askN(`What is ${pw(b, 1)}?`, b, `there is one ${b}, and nothing to multiply it by.`, [[1, `The index counts the ${b}s. There is one ${b}, so it is worth ${b}.`], [b + 1, `Nothing is added. There is one ${b}.`], [0, `There is one ${b}.`]]) });
    if(set.tem && !same) add("bad", "A tempting answer", "Write it in full and see.", { st0:gc(gp(b, n, eqC(b, n)), ad(b, n, `${b} × ${n} = ${m}`)), dur:900, ask:askD(`${who} says: “${pw(b, n)} is ${m}.” What went wrong?`, [[`${who} worked out ${H(`${b} × ${n}`)}`, Yes(`${pw(b, n)} = ${T_(b, n)} = ${nS(v)}.`)], [`It should be ${b + n}`, `That is ${b} + ${n}. ${pw(b, n)} is ${T_(b, n)}.`], ["Nothing", `Count the dots: ${pw(b, n)} is ${nS(v)}, not ${m}.`]]) });
  }
  function cmpS1(add, q, R, set){
    const [b, n] = q.a, [c, m] = q.c, { v, w, big } = R, A = pw(b, n), C = pw(c, m), two = gc(gp(b, n, `${b}^{${n}} = ${nS(v)}`), gp(c, m, `${c}^{${m}} = ${nS(w)}`)), W3 = { a:A, b:C, c:"the same" }, rt = big === "a" ? "a" : big === "c" ? "b" : "c", swp = b === m && n === c;
    add("call", "Say what you think", "No working yet.", { st0:gc(gp(b, 1, `${b} dots`), gp(c, 1, `${c} dots`)), dur:700, ask:{ q:`Which is bigger, ${A} or ${C}?`, opts:[["a", A], ["b", C], ["c", "They are the same"]], ok:rt, hold:true, keep:true, why:{} } });
    add("wa", "Write the first one in full", "Which number is multiplied, and how many of them are there?", { ask:askD(`What is ${A}, written in full?`, [[T_(b, n), Yes(`${wN(n)} ${b}s, multiplied.`)], b * n !== v ? [H(`${b} × ${n}`), `That is ${wN(n)} ${b}s added. Here they are multiplied.`] : null, n !== b && pwV(n, b) !== v ? [T_(n, b), `That has ${n}s in it. The large number is the one that is multiplied.`] : n > 2 ? [T_(b, n - 1), `That is only ${wN(n - 1)} ${b}s. The little ${n} says there are ${wN(n)}.`] : null, [H(Array(n).fill(b).join(" + ")), "Here they are multiplied, not added."], [T_(b, n + 1), `That is ${wN(n + 1)} ${b}s. The little ${n} says there are ${wN(n)}.`]]), w:[LINE(`${A} = ${T_(b, n)}`, { gate:"wa" })] });
    const wr = (b, n, v) => [[b * n, `That is ${b} × ${n}. This is ${T_(b, n)}.`], [pwV(b, n - 1), `That is ${pw(b, n - 1)}. There is one more ${b} to multiply by.`], [v + b, `Work it out in steps: ${n > 2 ? `${b} × ${b} = ${b * b}, then × ${b} again` : `${b} × ${b}`}.`], [v * b, `That is ${pw(b, n + 1)}: one ${b} too many.`]];
    add("va", "Grow it", `Multiply by ${b}, again and again.`, { st0:gc(gp(b, 1, `${b} dots`)), dur:900, ask:Object.assign(askN(`What is ${A} worth?`, v, `${T_(b, n)} = ${nS(v)}.`, wr(b, n, v)), { ms:900 }), stV:z => z === "a" ? gc(gp(b, n, eqC(b, n))) : gc(gp(b, 1, `${b} dots`)), w:[LINE(`${A} = ${nS(v)}`, { gate:"va" })] });
    add("vb", "Now the other one", `Multiply by ${c} this time.`, { st0:gc(gp(c, 1, `${c} dots`)), dur:900, ask:Object.assign(askN(`What is ${C} worth?`, w, `${T_(c, m)} = ${nS(w)}.`, wr(c, m, w)), { ms:900 }), stV:z => z === "a" ? gc(gp(c, m, eqC(c, m))) : gc(gp(c, 1, `${c} dots`)), w:[LINE(`${C} = ${T_(c, m)}`, { gate:"vb" }), LINE(`${C} = ${nS(w)}`, { gate:"vb" })] });
    const e = v > w ? "&gt;" : v < w ? "&lt;" : "="; add("who", "Which is bigger?", "Compare the dots.", { st0:two, dur:1200, back:calledBack("call", W3, rt), say:() => `${nS(v)} ${v === w ? "and" : v > w ? "is more than" : "is less than"} ${nS(w)}${v === w ? " are the same" : ""}, so ${v === w ? `${A} and ${C} are the same` : `${v > w ? A : C} is bigger`}.${verdict("call", W3, rt)}`, w:[LINE(`${A} ${e} ${C}`, { ans:true })] });
    if(v === w){ const [sb, sn, lb, ln] = b < c ? [b, n, c, m] : [c, m, b, n], j = Math.round(Math.log(lb) / Math.log(sb)), rg = []; for(let i = j; i <= sn; i += j) rg.push(i); add("sm", "Why are they the same?", "Some of the rings have been rubbed out.", { st0:gc(gp(sb, sn, eqC(sb, sn))), dur:900, ask:askD(`Look inside ${pw(sb, sn)}. Where are the ${lb}s?`, [[`Each ${lb} is ${T_(sb, j)}`, Yes(`${wN(sn)} ${sb}s make ${wN(ln)} ${lb}s.`)], ["Swapping the two numbers never changes the answer", `Try ${pw(2, 3)} and ${pw(3, 2)}: 8 and 9.`], [`There aren’t any`, `Rub out some of the rings. Then each small ring holds ${lb} dots.`]]), stV:() => gc(gp(sb, sn, `${sb}^{${sn}} = ${lb}^{${ln}} = ${nS(v)}`, rg)), w:[LINE(`${pw(sb, sn)} = ${pw(lb, ln)}`, { gate:"sm" })] }); }
    if(set.what){ const v1 = pwV(b, n + 1), w1 = pwV(c, m + 1), up = v1 > w1, A1 = pw(b, n + 1), C1 = pw(c, m + 1); if(v1 !== w1) add("up", "One more on each index", "What is each one multiplied by?", { st0:two, dur:800, ask:askD(`Both indices go up by 1: ${A1} and ${C1}. Which is bigger now?`, [[up ? A1 : C1, Yes(`${nS(v)} × ${b} = ${nS(v1)}, and ${nS(w)} × ${c} = ${nS(w1)}.`)], [up ? C1 : A1, `${A1} is ${b} × ${nS(v)} = ${nS(v1)}. ${C1} is ${c} × ${nS(w)} = ${nS(w1)}.`], ["They are the same", `${A1} is ${b} × ${nS(v)} = ${nS(v1)}. ${C1} is ${c} × ${nS(w)} = ${nS(w1)}.`]]) }); if(!(swp && v === w)) add("sw", "Does the order matter?", "Swap the base and the index.", { st0:two, dur:500, ask:askD(`${pw(2, 3)} and ${pw(3, 2)}: are they the same?`, [["No: 8 and 9", Yes(`the base and the index have different jobs. ${pw(2, 4)} and ${pw(4, 2)} are the same, but that is unusual.`)], ["Yes: both are 6", `${pw(2, 3)} = 2 × 2 × 2 and ${pw(3, 2)} = 3 × 3.`], ["Yes, because 2 × 3 = 3 × 2", "That is true when you multiply them. An index isn’t multiplied by the base."]]) }); }
    if(set.tem && b * n !== v) add("bad", "A tempting answer", "Write it in full and see.", { st0:two, dur:500, ask:askD(`${WHO[hsh(v) % 6]} says: “${A} is ${b * n}.” What went wrong?`, [[`That is ${H(`${b} × ${n}`)}`, Yes(`${A} = ${T_(b, n)}.`)], [`It should be ${b + n}`, `That is ${b} + ${n}.`], ["Nothing", `${A} = ${T_(b, n)} = ${nS(v)}.`]]) });
  }
  function waysS(add, q, R, set){
    const { b, n } = q, { v } = R, V = nS(v), all = Array.from({ length:n }, (x, i) => i + 1), ev = j => { const L = []; for(let i = j; i <= n; i += j) L.push(i); return L; }, bare = gc(gp(b, n, `${V} dots`, []));
    add("w1", `Start with ${b}s`, `Divide by ${b} until you get to 1.`, { st0:bare, dur:700, ask:Object.assign(askN(`How many ${b}s are <b>multiplied</b> to make ${V}?`, n, `${T_(b, n)} = ${V}.`, [[v / b, `That is how many ${b}s are <b>added</b> to make ${V}.`], [n - 1, `${pw(b, n - 1)} = ${V_(b, n - 1)}. One more ${b} is needed.`], [n + 1, `${pw(b, n + 1)} = ${V_(b, n + 1)}. That is one ${b} too many.`]]), { ms:1100 }), stV:z => z === "a" ? gc(gp(b, n, eqC(b, n), all)) : bare, fin:() => gc(gp(b, n, eqC(b, n), all)), w:[LINE(`${V} = ${T_(b, n)}`, { gate:"w1" }), LINE(`${V} = ${pw(b, n)}`, { gate:"w1", ans:true })] });
    [2, 3].filter(j => n % j === 0 && n / j > 1).forEach(j => { const B = pwV(b, j), N = n / j; add("j" + j, j === 2 ? "Rub out every second ring" : "Leave every third ring", `Each small ring holds ${B} dots now.`, { st0:gc(gp(b, n, `${V} dots`, ev(j))), dur:1200, ask:askN(`The dots haven’t moved. Now each small ring holds ${B}. How many ${B}s are multiplied to make ${V}?`, N, `each ${B} uses up ${wN(j)} of the ${b}s, and ${n} ÷ ${j} = ${N}.`, [[v / B, `That is how many ${B}s are <b>added</b>.`], [n, `That is how many ${b}s there are. Each ${B} is ${T_(b, j)}.`], [N + 1, `${pw(B, N + 1)} = ${V_(B, N + 1)}. That is too many.`]]), stV:z => gc(gp(b, n, z === "a" ? eqC(B, N) : `${V} dots`, ev(j))), w:[LINE(`${V} = ${pw(B, N)}`, { gate:"j" + j, ans:true })] }); });
    const j = n === 6 ? 4 : 3, B = pwV(b, j); add("no", `What about ${B}s?`, `Each ${B} needs ${wN(j)} ${b}s.`, { st0:gc(gp(b, n, eqC(b, n), all)), dur:900, ask:askD(`${B} is a power of ${b} too: ${pw(b, j)}. Is ${V} a power of ${B}?`, [[`No: ${wN(n)} ${b}s can’t be shared into groups of ${wN(j)}`, Yes(`${pw(B, 1)} is ${B}, and ${pw(B, 2)} is already ${V_(B, 2)}.`)], [`Yes: ${B} × ${v / B} = ${V}`, `That is true, but ${B} and ${v / B} are different numbers. A power multiplies the same number.`], [`Yes: ${pw(B, 2)} = ${V}`, `${B} × ${B} = ${V_(B, 2)}.`]]) });
    if(set.what){ const G = v === 81 ? ["64", `${pw(2, 6)}, ${pw(4, 3)} and ${pw(8, 2)}`] : ["81", `${pw(3, 4)} and ${pw(9, 2)}`]; add("wh", "Which others do this?", "How many equal factors does each one have?", { st0:gc(gp(b, n, eqC(b, n), all)), dur:500, ask:askD("Which of these can also be written as a power in more than one way, with an index of 2 or more?", [[G[0], Yes(`${G[1]}.`)], ["32", `32 is five 2s, and five can’t be shared into equal groups. It is only ${pw(2, 5)}.`], ["27", `27 is three 3s, and three can’t be shared into equal groups. It is only ${pw(3, 3)}.`]]) }); }
  }
  function misS(add, q, R, set){
    const { b, n, z } = q, { v } = R, V = nS(v), eq = z === "b" ? H(`?^{${n}} = ${V}`) : H(`${b}^? = ${V}`), D = gc(gp(b, n, `${V} dots`, [])), full = gc(gp(b, n, eqC(b, n)));
    if(z === "b"){
      add("m1", "What does it ask?", "What does the little number count?", { st0:D, dur:700, ask:askD(`${eq}. What are we looking for?`, [[`A number that makes ${V} when ${wN(n)} of them are multiplied`, Yes(`the index says there are ${wN(n)} of them.`)], [`A number that makes ${V} when it is multiplied by ${n}`, `That would be ? × ${n} = ${V}. The index isn’t multiplied by the base.`], [`${V} multiplied by itself`, `${V} is the answer already. We want the number it was made from.`]]), w:[LINE(eq)] });
      const t = b - 1; if(t > 1) add("m2", "Try one", "Too small, or too big?", { st0:D, dur:500, ask:askD(`Try ${t}. ${pw(t, n)} = ${V_(t, n)}. What does that tell you?`, [[`${t} is too small`, Yes(`${V_(t, n)} is less than ${V}.`)], [`${t} is too big`, `${V_(t, n)} is less than ${V}.`], [`It must be ${t}`, `${pw(t, n)} is ${V_(t, n)}, not ${V}.`]]), w:[LINE(`${pw(t, n)} = ${V_(t, n)}, too small`, { gate:"m2" })] });
      add("m3", "Which number is it?", "Multiply to check.", { st0:D, dur:500, ask:Object.assign(askN(`So which number is it?`, b, `${T_(b, n)} = ${V}.`, [[b + 1, `${pw(b + 1, n)} = ${V_(b + 1, n)}. That is too big.`], isInt(v / n * 2) && [v / n, `That is ${V} ÷ ${n}. ${n === 2 ? "Dividing by 2" : `Dividing by ${n}`} doesn’t undo an index.`], [b + 2, `${pw(b + 2, n)} = ${V_(b + 2, n)}. That is too big.`]]), { ms:1100 }), stV:x => x === "a" ? full : D, fin:() => full, w:[LINE(`${pw(b, n)} = ${T_(b, n)} = ${V}`, { gate:"m3", ans:true })] });
    } else {
      add("m1", "What does it ask?", "What does the little number count?", { st0:D, dur:700, ask:askD(`${eq}. What are we looking for?`, [[`How many ${b}s are multiplied to make ${V}`, Yes("that is what an index counts.")], [`How many ${b}s are added to make ${V}`, `That would be ? × ${b} = ${V}, and there would be ${nS(v / b)} of them.`], [`${V} ÷ ${b}`, `That is ${nS(v / b)}. It is only the first step: keep dividing by ${b}.`]]), w:[LINE(eq)] });
      const k = Math.max(2, n - 1), P = pwV(b, k); add("m2", "Build up to it", `Multiply by ${b} each time.`, { st0:D, dur:500, ask:askD(`${T_(b, k)} = ${nS(P)}. What next?`, [[`Multiply by ${b} once more`, Yes(`${nS(P)} × ${b} = ${V}.`)], [`Add ${b}`, `${nS(P)} + ${b} = ${nS(P + b)}. An index counts numbers that are multiplied.`], [`Multiply by ${nS(P)}`, `${nS(P)} × ${nS(P)} = ${nS(P * P)}. Multiply by ${b}, the base.`]]), w:[LINE(`${T_(b, k)} = ${nS(P)}`)] });
      add("m3", "So what is the index?", `Count the ${b}s.`, { st0:D, dur:500, ask:Object.assign(askN(`How many ${b}s is that altogether?`, n, `${T_(b, n)} = ${V}.`, [[n - 1, `Count the ${b}s, not the × signs.`], [v / b, `That is how many ${b}s are added.`], [n + 1, `${pw(b, n + 1)} = ${V_(b, n + 1)}.`]]), { ms:1100 }), stV:x => x === "a" ? full : D, fin:() => full, w:[LINE(`${pw(b, n)} = ${V}`, { gate:"m3", ans:true })] });
    }
    if(set.what){ const o = v === 64 ? [[2, 6], [4, 3], [8, 2]].filter(x => !(x[0] === b && x[1] === n)) : v === 81 ? [[3, 4], [9, 2]].filter(x => x[0] !== b) : null; if(o) add("mo", "Is there another way?", "Share the numbers into equal groups.", { st0:full, dur:500, ask:askD(`${V} is also a power in another way. Which one?`, [[pw(...o[0]), Yes(`${T_(...o[0])} = ${V}.`)], [pw(o[0][1], o[0][0]), `${pw(o[0][1], o[0][0])} = ${V_(o[0][1], o[0][0])}.`], [H(`${v / 2}^{2}`), `${nS(v / 2)} × ${nS(v / 2)} is much more than ${V}.`]].filter(x => x[0] !== pw(b, n))) }); else add("ml", "Not the same question", "One multiplies equal numbers. The other doesn’t.", { st0:full, dur:500, ask:askD(z === "b" ? `And ${H(`? × ${n} = ${v + (n - v % n) % n}`)}? How would you find that number?` : `And ${H(`${b} × ? = ${V}`)}? How would you find that number?`, [[`Divide by ${z === "b" ? n : b}`, Yes("dividing undoes multiplying. It doesn’t undo an index.")], ["The same way as before", `There is no index in this one. It is one multiplication.`], [`Take away ${z === "b" ? n : b}`, "Taking away undoes adding."]]) }); }
  }

  /* ---------------- 2: row, square, cube ---------------- */
  const rs = (b, n, o) => Object.assign({ m:"rs", b, n, mx:3 }, o || {});
  function steps2(add, q, R, set){ ({ st:stackS, pk:pickS, cal:calS, sh:shapeS })[q.k](add, q, R, set); }
  /* the class stacks rows, then layers: S.bd = { key, [step]: { v, msg } } */
  const bdOf = id => { if(!S.bd || S.bd.key !== qKey) S.bd = { key:qKey }; return S.bd[id] || (S.bd[id] = { v:1, msg:"" }); };
  const oth = b => b === 2 ? 3 : b === 3 ? 4 : b - 1;
  function buildAsk(id, b, words){
    const A = { ms:300, keep:true, ok:"done", opts:[["done", "Show me"]], why:{ done:Yes(words.yes) } };
    Object.defineProperty(A, "q", { get(){ if(S.votes[id] != null) return words.q; const d = bdOf(id); return `${words.q}${stepr("bd", words.unit, String(d.v), d.v <= 1, d.v > b)}${d.msg ? `<div class="bMsg">${d.msg}</div>` : `<div class="bTip">Press + to add one more.</div>`}<div class="ovBtns bBtn">${chip("bdone", 1, words.btn, " go")}</div>`; }, set(){}, enumerable:true }); return A;
  }
  function r4Ask(b){ return askD(`There are no more directions to build in. So what could ${pw(b, 4)} look like?`, [["x", Yes(`${b} of the cubes, in a row: ${b} × ${V_(b, 3)} = ${V_(b, 4)}.`), mini("rowc", b)], ["x", `The next cube up is ${pw(b + 1, 3)}. That is ${V_(b + 1, 3)} small cubes, and ${pw(b, 4)} is ${V_(b, 4)}.`, mini("cube", b + 1)], ["x", `That is ${pw(b, 2)}. ${pw(b, 4)} is ${b} times as many as ${pw(b, 3)}.`, mini("sq", b)]]); }
  const noW = A => { A.opts.forEach(o => { o[1] = ""; }); return A; };
  function stackS(add, q, R, set){
    const { b } = q, { s, c } = R, P2 = o => rs(b, 2, o), P3 = o => rs(b, 3, o);
    add("sq", "Make a square", "How many rows does it need?", { bd:"h", st0:() => P2({ h:bdOf("sq").v }), dur:700, ask:buildAsk("sq", b, { q:`Here is a row of ${b} small cubes. Stack more rows, until the front is a square.`, unit:"Rows", btn:"That is a square", yes:`${b} rows of ${b}. It is as high as it is wide.` }), stV:() => P2(), fin:() => P2() });
    add("ns", "How many in the square?", "Count one row, then multiply.", { st0:P2(), dur:500, ask:askN(`${b} rows, with ${b} in each row. How many small cubes is that?`, s, `${b} × ${b} = ${s}.`, [[2 * b, `That is only 2 rows of ${b}.`], [s - b, `That is ${b - 1} rows. There are ${b}.`], [s + b, `That is ${b + 1} rows. There are ${b}.`]]), stV:z => z === "a" ? P2({ cap:`${b} × ${b} = ${b}^{2} = ${s}` }) : P2(), fin:() => P2({ cap:`${b} × ${b} = ${b}^{2} = ${s}` }), w:[LINE(`${H(`${b} × ${b}`)} = ${pw(b, 2)} = ${s}`, { gate:"ns" })] });
    add("ws", "Why “squared”?", "Look at the front of the picture.", { dur:500, ask:askD(`We say “${b} squared” for ${pw(b, 2)}. Why?`, [[`${b} rows of ${b} make a square`, Yes("a number multiplied by itself always makes a square.")], ["A little 2 means double", `Double ${b} is ${2 * b}. ${pw(b, 2)} is ${s}${2 * b === s ? ", and that is only by chance: try 3" : ""}.`], ["A square has 4 sides", `${pw(oth(b), 2)} is “${oth(b)} squared” too. It is about the shape that the rows make.`]]) });
    add("cu", "Make a cube", "How many of these squares does it need?", { bd:"d", st0:() => P3({ d:bdOf("cu").v }), dur:900, ask:buildAsk("cu", b, { q:`Now put more squares behind this one, until you have a cube.`, unit:"Squares", btn:"That is a cube", yes:`${b} squares of ${b} × ${b}. It is as deep as it is high and wide.` }), stV:() => P3(), fin:() => P3() });
    add("nc", "How many in the cube?", "Count one square, then multiply.", { st0:P3(), dur:500, ask:askN(`${b} squares, with ${s} small cubes in each. How many small cubes altogether?`, c, `${b} × ${b} × ${b} = ${c}.`, [[3 * s, `That is 3 of the squares. There are ${b}.`], [3 * b, `That is ${b} + ${b} + ${b}.`], [s + b, `That is one square and one more row.`], [c - s, `That is ${b - 1} squares. There are ${b}.`]]), stV:z => z === "a" ? P3({ cap:`${b} × ${b} × ${b} = ${b}^{3} = ${c}` }) : P3(), fin:() => P3({ cap:`${b} × ${b} × ${b} = ${b}^{3} = ${c}` }), w:[LINE(`${T_(b, 3)} = ${pw(b, 3)} = ${c}`, { gate:"nc", ans:true })] });
    add("wc", "How do we say it?", "There are two ways.", { dur:500, ask:askD(`How do you read ${pw(b, 3)}?`, [[`“${b} cubed”, or “${b} to the power of 3”`, Yes(`and ${pw(b, 2)} is “${b} squared”, or “${b} to the power of 2”.`)], [`“${b} times 3”`, `That is ${3 * b}. ${pw(b, 3)} is ${c}.`], [`“${b} threes”`, `That is ${b} × 3 = ${3 * b}. ${pw(b, 3)} is ${c}.`]]), w:[LINE(nameP(b, 3))] });
    if(set.what) add("r4", "And an index of 4?", `Make ${b} of what you have.`, { dur:500, ask:Object.assign(noW(r4Ask(b)), { ms:1900 }), stV:z => z === "a" ? rs(b, 4, { cap:`${b}^{4} = ${V_(b, 4)}` }) : P3({ cap:`${b}^{3} = ${c}` }), w:[LINE(`${pw(b, 4)} = ${H(`${b} × ${c}`)} = ${V_(b, 4)}`, { gate:"r4" })] });
    if(set.tem) add("bad", "A tempting answer", "Look at one square of the cube.", { st0:P3({ cap:`${b}^{3} = ${c}` }), dur:700, ask:askD(`${WHO[b % 6]} says: “${pw(b, 3)} is ${3 * b}.” What went wrong?`, [[`That is only three rows of ${b}`, Yes(`${H(`${b} × 3`)} = ${3 * b}. ${pw(b, 3)} is ${T_(b, 3)}.`)], [`It should be ${b + 3}`, `That is ${b} + 3.`], ["Nothing", `The cube has ${b} squares, with ${s} in each one.`]]) });
  }
  function pickS(add, q, R, set){
    const { b } = q, { s, c } = R, P1 = rs(b, 1), P2 = rs(b, 2, { cap:`${b}^{2} = ${s}` }), P3 = rs(b, 3, { cap:`${b}^{3} = ${nS(c)}` });
    add("p1", `What does ${pw(b, 2)} look like?`, `${wN(b)} rows of ${b}.`.replace(/^./, z => z.toUpperCase()), { st0:P1, dur:600, ask:Object.assign(noW(askD(`Which picture is ${pw(b, 2)}?`, [["x", Yes(`${b} rows of ${b} make a square, so we say “${b} squared”.`), mini("sq", b)], ["x", `That is one row of ${b}: ${pw(b, 1)}.`, mini("row", b)], ["x", `That is ${pw(b, 3)}: ${b} of the squares.`, mini("cube", b)]])), { ms:1500 }), stV:z => z === "a" ? rs(b, 2) : P1, fin:() => rs(b, 2) });
    add("n1", "How many small cubes?", "Count one row, then multiply.", { st0:rs(b, 2), dur:400, ask:askN(`How many small cubes are in ${pw(b, 2)}?`, s, `${b} × ${b} = ${s}.`, [[2 * b, `That is 2 × ${b}. There are ${b} rows, not 2.`], [s - b, `That is ${b - 1} rows. There are ${b}.`], [4 * b, `There are ${b} rows of ${b}.`]]), stV:z => z === "a" ? P2 : rs(b, 2), fin:() => P2, w:[LINE(`${pw(b, 2)} = ${H(`${b} × ${b}`)} = ${s}`, { gate:"n1" })] });
    add("p2", `Now ${pw(b, 3)}`, "Use what you know already.", { st0:P2, dur:400, ask:Object.assign(askD(`${pw(b, 2)} is ${s}. How do you get ${pw(b, 3)}?`, [[H(`${b} × ${s}`), Yes(`${b} of the squares, one behind another. They make a cube.`)], b !== 3 ? [H(`3 × ${s}`), `That is only 3 of the squares. A cube is ${b} deep.`] : null, [H(`${s} + ${b}`), `That is only one more row.`], [H(`${s} × ${s}`), `That is ${b} × ${b} × ${b} × ${b}: ${pw(b, 4)}.`]]), { ms:1500 }), stV:z => z === "a" ? rs(b, 3) : P2, fin:() => rs(b, 3), w:[LINE(`${pw(b, 3)} = ${H(`${b} × ${s}`)}`, { gate:"p2" })] });
    add("n2", "How many now?", `${wN(b)} squares, with ${s} in each.`.replace(/^./, z => z.toUpperCase()), { st0:rs(b, 3), dur:400, ask:askN(`What is ${H(`${b} × ${s}`)}?`, c, `so ${pw(b, 3)} = ${nS(c)}.`, [[3 * s, `That is 3 × ${s}.`], [c - s, `That is ${b - 1} × ${s}.`], [3 * b, `That is 3 × ${b}.`]]), stV:z => z === "a" ? P3 : rs(b, 3), fin:() => P3, w:[LINE(`${pw(b, 3)} = ${nS(c)}`, { gate:"n2", ans:true })] });
    const g = b === 7 ? 6 : 7; add("sqn", "Which one makes a square?", "Every row must be as long as the square is high.", { dur:400, ask:askD("Which of these numbers of tiles makes a square, with none left over?", [[String(g * g), Yes(`${g} × ${g} = ${g * g}. It is a square number.`)], [String(g * g + 1), `${g} × ${g} = ${g * g}, so there is one left over.`], [String(g * 2 + 6), `${Math.floor(Math.sqrt(g * 2 + 6))} × ${Math.floor(Math.sqrt(g * 2 + 6))} = ${Math.floor(Math.sqrt(g * 2 + 6)) ** 2}, so there are some left over.`]]) });
    if(set.what) add("r4", "And an index of 4?", `Make ${b} of what you have.`, { dur:500, ask:Object.assign(noW(r4Ask(b)), { ms:1900 }), stV:z => z === "a" ? rs(b, 4, { cap:`${b}^{4} = ${V_(b, 4)}` }) : P3, w:[LINE(`${pw(b, 4)} = ${H(`${b} × ${nS(c)}`)} = ${V_(b, 4)}`, { gate:"r4" })] });
    if(set.tem) add("bad", "A tempting answer", "Look at the picture.", { st0:P2, dur:700, ask:askD(`${WHO[b % 6]} says: “${pw(b, 2)} is ${2 * b}.” What went wrong?`, [[`That is 2 rows of ${b}, not ${b} rows`, Yes(`${pw(b, 2)} is ${b} × ${b} = ${s}.`)], [`It should be ${b + 2}`, `That is ${b} + 2.`], ["Nothing", `Count the rows: there are ${b} of them.`]]) });
  }
  function calS(add, q, R, set){
    const { b, n } = q, { v, p } = R, V = nS(v), P0 = rs(b, n - 1, { cap:`${b}^{${n - 1}} = ${nS(p)}` }), P1 = rs(b, n), P2 = rs(b, n, { cap:`${b}^{${n}} = ${V}` }), K = [...String(b), "pow", ...String(n), "eq"];
    add("c1", "Use the one before", `One more ${b} to multiply by.`, { st0:P0, dur:600, ask:Object.assign(askD(`${pw(b, n - 1)} is ${nS(p)}. How do you get ${pw(b, n)}?`, [[H(`${nS(p)} × ${b}`), Yes(`the index goes up by 1, so there is one more ${b}.`)], n !== b ? [H(`${nS(p)} × ${n}`), `${n} is the index. It counts the ${b}s. Multiply by ${b}, the base.`] : null, [H(`${nS(p)} + ${b}`), `That adds ${b}. One more ${b} is multiplied.`], [H(`${nS(p)} + 1`), "Only the index goes up by 1."]]), { ms:1700 }), stV:z => z === "a" ? P1 : P0, fin:() => P1, w:[LINE(`${pw(b, n)} = ${H(`${nS(p)} × ${b}`)}`, { gate:"c1" })] });
    add("c2", "Work it out", "No calculator yet.", { st0:P1, dur:400, ask:askN(`What is ${H(`${nS(p)} × ${b}`)}?`, v, `so ${pw(b, n)} = ${V}.`, [[p * n, `That is ${nS(p)} × ${n}.`], [p + b, `That is ${nS(p)} + ${b}.`], [v - p, `That is ${nS(p)} × ${b - 1}.`], [v + 10, "Check the last digit."]]), stV:z => z === "a" ? P2 : P1, fin:() => P2, w:[LINE(`${pw(b, n)} = ${V}`, { gate:"c2", ans:true })] });
    add("c3", "Check it on the calculator", `${b * n} is ${b} × ${n}, not ${pw(b, n)}.`, { st0:P2, dur:400, ask:askD(`${WHO[v % 6]} pressed ${keysH([...String(b), "mul", ...String(n), "eq"])} and got ${b * n}. Which key should go in place of ${keysH(["mul"])}?`, [[keysH(["pow"]), Yes(`it means “to the power of”.${keyRow(K, V)}`)], [keysH(["mul"]), `That multiplies ${b} by ${n}. An index isn’t multiplied by the base.`], [keysH(["sq"]), `That key only does an index of 2.${n === 2 ? " It would work here, but not for the next one." : ""}`]]) });
    if(set.what) add("c4", "Two more on the index", "One at a time.", { st0:P2, dur:400, ask:askD(`From ${pw(b, n)} to ${pw(b, n + 2)}, the index goes up by 2. What do you multiply by?`, [[String(b * b), Yes(`two more ${b}s: ${b} × ${b} = ${b * b}.`)], b > 2 ? [String(2 * b), `That is ${b} + ${b}. Two more ${b}s are multiplied: ${b} × ${b}.`] : ["2", `That is one more ${b}. There are two more.`], [String(b === 2 ? 3 : 2), `The index goes up by 2, but each step multiplies by ${b}.`]]), w:[LINE(`${pw(b, n + 2)} = ${H(`${V} × ${b * b}`)} = ${V_(b, n + 2)}`, { gate:"c4" })] });
    if(set.tem) add("bad", "A tempting answer", "Which number is multiplied?", { st0:P2, dur:500, ask:askD(`${WHO[(v + 1) % 6]} says: “${pw(b, n)} is ${n} multiplied by itself, ${b} times.” What went wrong?`, [["The base and the index are the wrong way round", Yes(`it is ${wN(n)} ${b}s, multiplied: ${T_(b, n)}.`)], [`It should be ${b} × ${n}`, `That is ${b * n}. ${pw(b, n)} is ${V}.`], ["Nothing", `${pw(b, n)} is ${wN(n)} ${b}s, multiplied.`]]) });
  }
  function shapeS(add, q, R, set){
    const { b } = q, C = k => `${b}^{${k}} = ${V_(b, k)}`, S3 = rs(b, 3, { cap:C(3) }), X = [["rowc", "a row of cubes"], ["sqc", "a square of cubes"], ["cubec", "a cube made of cubes"]], Q = (k, i) => { const L = [i, (i + 1) % 3, (i + 2) % 3].map((j, z) => ["x", z ? `That is ${pw(b, 4 + j)}: ${X[j][1]}.` : Yes(`${b} of what we had: ${X[j][1]}.`), mini(X[j][0], b)]); return Object.assign(noW(askD(k === 4 ? `${pw(b, 3)} is a cube. Make ${b} of it. What does ${pw(b, 4)} look like?` : `Make ${b} of that. What does ${pw(b, k)} look like?`, L)), { ms:1900 }); };
    [4, 5, 6].forEach((k, i) => add("s" + k, k === 4 ? "Start again with a row" : k === 5 ? "Then a square" : "Then a cube", `${b} × ${V_(b, k - 1)} = ${V_(b, k)}`, { st0:k === 4 ? S3 : rs(b, k - 1, { cap:C(k - 1) }), dur:600, ask:Q(k, i), stV:z => z === "a" ? rs(b, k, { cap:C(k) }) : k === 4 ? S3 : rs(b, k - 1, { cap:C(k - 1) }), fin:() => rs(b, k, { cap:C(k) }), w:[LINE(`${pw(b, k)} = ${V_(b, k)}`, { gate:"s" + k })] }));
    add("ed", "How long is its edge?", "Count along the bottom, in small cubes.", { st0:rs(b, 6, { cap:C(6) }), dur:500, ask:askN(`${pw(b, 6)} makes one large cube. How many <b>small</b> cubes long is each edge?`, b * b, `${b} cubes, and each one is ${b} long. So ${pw(b, 6)} is ${pw(b * b, 3)} as well.`, [[2 * b, `${b} cubes along the edge, and each one is ${b} small cubes long: ${b} × ${b}.`], [b, `That is how many of the middle-sized cubes there are along the edge.`], [pwV(b, 3), `That is how many small cubes are in each middle-sized cube.`], [6, "That is the index."]]), w:[LINE(`${pw(b, 6)} = ${pw(b * b, 3)}`, { gate:"ed", ans:true })] });
    add("rl", "Find the pattern", "Row, square, cube, row, square, cube.", { dur:400, ask:askD(`Which of these numbers of small cubes makes a cube?`, [[pw(b, 9), Yes("the shapes repeat every three. An index of 3, 6, 9 or 12 makes a cube.")], [pw(b, 8), "After the cube at 6 there is a row at 7 and a square at 8."], [pw(b, 10), "There is a cube at 9, so 10 starts a new row."]]) });
    if(set.what) add("sqr", "And flat squares?", "Can the numbers be shared into two equal groups?", { dur:400, ask:askD(`Which of these numbers of tiles makes one flat square, like ${pw(b, 2)}?`, [[pw(b, 10), Yes(`ten ${b}s share into two groups of five, so it is ${H(`${b}^5 × ${b}^5`)}.`)], [pw(b, 9), `Nine ${b}s can’t be shared into two equal groups.`], [pw(b, 7), `Seven ${b}s can’t be shared into two equal groups.`]].map((z, i) => z[0] === pw(4, 9) || z[0] === pw(4, 7) ? null : z).concat(b === 4 ? [[pw(3, 7), "Seven 3s can’t be shared into two equal groups."], [pw(2, 5), "Five 2s can’t be shared into two equal groups."]] : [])) });
  }

  /* ---------------- 3: powers of 10 ---------------- */
  const shW = n => ["one small cube", "a row", "a square", "a cube", "a row of cubes", "a square of cubes", "a cube of cubes"][n], tn = (n, o) => Object.assign({ m:"rs", b:10, n, mx:n > 3 ? n : 3 }, o || {}), tc = n => `10^{${n}} = ${V_(10, n)}`;
  function steps3(add, q, R, set){ ({ ten:tenS, nm:nameS3, ax:axS, ex:exS3, sp:spS })[q.k](add, q, R, set); }
  function tenS(add, q, R, set){
    const T = k => tn(k, { cap:tc(k) });
    add("t2", "Ten rows of 10", "The same as before, with 10.", { st0:tn(1, { cap:"10" }), dur:600, ask:Object.assign(askN("Here is a row of 10 small cubes. How many are in 10 of these rows?", 100, "10 × 10 = 100.", [[20, "That is only 2 rows."], [110, "That is 11 rows."], [1000, "That is 100 rows."]]), { ms:1500 }), stV:z => z === "a" ? T(2) : tn(1, { cap:"10" }), fin:() => T(2), w:[LINE(`${pw(10, 2)} = ${H("10 × 10")} = 100`, { gate:"t2" })] });
    add("t3", "Ten of those", "One square behind another.", { st0:T(2), dur:500, ask:Object.assign(askN("Now 10 of those squares, one behind another. How many small cubes?", 1000, "10 × 100 = 1000. It is a cube.", [[110, "That is only one more row."], [200, "That is only 2 squares."], [300, "That is 3 squares. There are 10."]]), { ms:1500 }), stV:z => z === "a" ? T(3) : T(2), fin:() => T(3), w:[LINE(`${pw(10, 3)} = ${T_(10, 3)} = 1000`, { gate:"t3", ans:true })] });
    add("ix", "What does the index count?", `Look at ${pw(10, 2)} = 100 and ${pw(10, 3)} = 1000.`, { dur:400, ask:askD(`${pw(10, 3)} is 1000. What can you see in 1000 that there are three of?`, [["Zeros", Yes(`${pw(10, 2)} = 100 has two, and ${pw(10, 3)} = 1000 has three.`)], ["Digits", "1000 has four digits: 1, 0, 0 and 0."], ["Tens", "1000 is a hundred tens added. Three tens are <b>multiplied</b> to make it, but you can’t see them in 1000."]]) });
    add("wy", "Why?", "Think of a place value chart.", { dur:400, ask:askD("Why is there one more zero each time?", [["× 10 moves every digit one place, and a zero fills the empty place", Yes("so each 10 that is multiplied brings one more zero.")], ["We add a zero each time", "Adding zero changes nothing: 100 + 0 = 100."], ["10 has two digits", `12 has two digits as well, and ${pw(12, 2)} = 144 has no zeros.`]]) });
    add("t5", "Now you don’t need the picture", "How many zeros?", { dur:400, ask:askN(`What is ${pw(10, 5)}?`, 100000, "a 1 and five zeros: one hundred thousand.", [[50, "That is 10 × 5."], [10000, `That has four zeros, so it is ${pw(10, 4)}.`], [1000000, `That has six zeros, so it is ${pw(10, 6)}.`]]), w:[LINE(`${pw(10, 5)} = ${nS(100000)}`, { gate:"t5" })] });
    add("no", "Does it always work?", "Write it in full.", { st0:rs(5, 3), dur:900, ask:askD(`Does counting zeros work for ${pw(5, 3)} too?`, [[`No: ${pw(5, 3)} is 125`, Yes("5 × 5 × 5 = 125. The zeros come from multiplying by 10, so it only works for 10.")], ["Yes: it is 5000", `That is ${H("5 × 10^3")}. ${pw(5, 3)} is 5 × 5 × 5.`], ["Yes: it is 500", `That is ${H("5 × 10^2")}. ${pw(5, 3)} is 5 × 5 × 5.`]]), stV:z => z === "a" ? rs(5, 3, { cap:"5^{3} = 125" }) : rs(5, 3) });
    if(set.what) add("bk", "The other way", "Count the zeros.", { st0:T(3), dur:700, ask:askD(`Which power of 10 is ${nS(10000)}?`, [[pw(10, 4), Yes("a 1 and four zeros.")], [pw(10, 5), "It has five digits, but only four zeros."], [pw(4, 10), "The 10 is what is multiplied, so it is the base."]]) });
    if(set.tem) add("bad", "A tempting answer", "Write it in full.", { st0:T(3), dur:500, ask:askD(`${WHO[2]} says: “${pw(10, 3)} is 30.” What went wrong?`, [["That is three 10s added", Yes("10 + 10 + 10 = 30. An index counts 10s that are multiplied.")], ["It should be 13", "That is 10 + 3."], ["Nothing", "10 × 10 × 10 = 1000."]]) });
  }
  function nameS3(add, q, R, set){
    const { n } = q, nm = NM[n], V = nS(R.v), T = k => tn(k, { cap:tc(k) }), up = pwV(10, n - 3), Cm = z => z.charAt(0).toUpperCase() + z.slice(1);
    add("z1", "Which power of 10?", "Write it in digits, and count the zeros.", { st0:tn(3, { cap:tc(3) }), dur:600, ask:askD(`${Cm(nm)} is ${V}. Which power of 10 is that?`, [[pw(10, n), Yes(`a 1 and ${wN(n)} zeros.`)], [pw(10, n + 1), `It has ${wN(n + 1)} digits, but only ${wN(n)} zeros.`], [pw(n, 10), "The 10 is what is multiplied, so it is the base."]]), w:[LINE(`${V} = ${pw(10, n)}`, { gate:"z1", ans:true })] });
    for(let k = 4; k <= n; k++) add("s" + k, k === 4 ? "Ten thousand-cubes" : k === 5 ? "Ten of those rows" : "Ten of those squares", `10 × ${V_(10, k - 1)} = ${V_(10, k)}`, { st0:tn(k - 1, { mx:k, cap:tc(k - 1) }), dur:600, ask:Object.assign(askN(k === 4 ? `This cube is ${pw(10, 3)} = 1000. How much are 10 of them, in a row?` : `How much are 10 of ${k === 5 ? "those rows" : "those squares"}?`, pwV(10, k), `${pw(10, k)}. It is ${shW(k)}.`, [[pwV(10, k - 1) + 10, "That is only 10 more small cubes."], [pwV(10, k - 1) * 2, `That is only 2 of them.`], [pwV(10, k + 1), `That is 100 of them.`]]), { ms:1900 }), stV:z => z === "a" ? tn(k, { cap:tc(k) }) : tn(k - 1, { mx:k, cap:tc(k - 1) }), fin:() => tn(k, { cap:tc(k) }), w:[LINE(`${pw(10, k)} = ${H(`10 × ${V_(10, k - 1)}`)} = ${V_(10, k)}`, { gate:"s" + k })] });
    add("tm", "How many times as much?", "Count the 10s that are left.", { st0:T(n), dur:500, ask:askN(`How many times as much as ${pw(10, 3)} is ${pw(10, n)}?`, up, `${pw(10, n)} has ${n - 3 === 1 ? "one more 10" : `${wN(n - 3)} more 10s`} to multiply by${n - 3 > 1 ? `: ${T_(10, n - 3)}` : ""}.`, [[n - 3, `The index goes up by ${n - 3}. Each step multiplies by 10.`], [10 * (n - 3), `Each step multiplies by 10. ${T_(10, n - 3)} isn’t ${10 * (n - 3)}.`], [pwV(10, n), `That is ${pw(10, n)} itself.`], [up * 10, "That is one 10 too many."]]) });
    if(set.what) add("nx", "Ten times more", "What happens to the index?", { dur:400, ask:askD(`What is 10 times as much as ${pw(10, n)}?`, [[pw(10, n + 1), Yes("one more 10 to multiply by.")], [pw(10, n * 10), "The index counts the 10s. There is only one more."], [pw(100, n), `That makes every one of the ${wN(n)} 10s ten times as big.`]]) });
    if(set.tem) add("bad", "A tempting answer", "Zeros or digits?", { dur:400, ask:askD(`${WHO[n % 6]} says: “${V} has ${wN(n + 1)} digits, so it is ${pw(10, n + 1)}.” What went wrong?`, [["The index counts the zeros, not the digits", Yes(`there are ${wN(n)} zeros.`)], [`It should be ${pw(10, n + 2)}`, "That is further away. Count the zeros."], ["Nothing", `${pw(10, n + 1)} is ${V_(10, n + 1)}.`]]) });
  }
  function axS(add, q, R, set){
    const { a, n } = q, v = R.v, V = nS(v), E = `${a} × 10^${n}`, one = tn(n, { cap:tc(n) }), P = tn(n, { a, cap:`${a} × 10^{${n}} = ${V}` }), d = a === 6 ? 7 : a + 3, m = n === 5 ? 4 : n + 1;
    add("ow", "What does it belong to?", "The index sits on one number.", { st0:one, dur:600, ask:askD(`In ${H(E)}, what does the little ${n} belong to?`, [["Only the 10", Yes(`there are ${wN(n)} 10s, multiplied, and only one ${a}.`)], [`${H(`${a} × 10`)}, all of it`, `That would need brackets: ${H(`(${a} × 10)^${n}`)}.`], [`Only the ${a}`, `The little ${n} is on the 10.`]]), w:[LINE(H(E)), LINE(`= ${H(`${a} × ${timesS(10, n)}`)}`, { gate:"ow" })] });
    add("va", `Make ${a} of them`, `${pw(10, n)} is ${shW(n)}.`, { st0:one, dur:400, ask:Object.assign(askN(`What is ${H(E)} worth?`, v, `${a} × ${V_(10, n)} = ${V}.`, [[a * 10 * n, `That is ${a} × 10 × ${n}.`], [v / 10, `That is ${H(`${a} × 10^${n - 1}`)}. Count the zeros.`], [v * 10, `That is ${H(`${a} × 10^${n + 1}`)}. Count the zeros.`]]), { ms:1500 }), stV:z => z === "a" ? P : one, fin:() => P, w:[LINE(`= ${H(`${a} × ${V_(10, n)}`)}`, { gate:"va" }), LINE(`= ${V}`, { gate:"va", ans:true })] });
    add("bk", "The other way", "First digit, then the zeros.", { dur:400, ask:askD(`How would you write ${nS(d * pwV(10, m))} in the same way?`, [[H(`${d} × 10^${m}`), Yes(`${wN(m)} zeros after the ${d}.`)], [H(`${d} × 10^${m + 1}`), `That has ${wN(m + 1)} zeros. Don’t count the ${d}.`], [H(`${d}^${m}`), `That is ${wN(m)} ${d}s, multiplied. There is no 10 in it.`]]) });
    if(set.what) add("br", "With brackets", "What does the index belong to now?", { dur:400, ask:askD(`What changes in ${H(`(${a} × 10)^${n}`)}?`, [[`The ${a} is used ${wN(n)} times as well`, Yes(`it is ${H(`${a * 10}^${n}`)}: ${wN(n)} ${a}s and ${wN(n)} 10s, all multiplied.`)], ["Nothing", `Without brackets there is only one ${a}.`], [`The 10 is only used once`, `The index belongs to everything in the brackets, so there are ${wN(n)} 10s.`]]) });
    if(set.tem) add("bad", "A tempting answer", "Which number has the index?", { dur:400, ask:askD(`${WHO[a % 6]} says: “${H(E)} is ${H(`${a * 10}^${n}`)}.” What went wrong?`, [[`The ${a} and the 10 were put together first`, Yes(`the index belongs to the 10 only, so ${pw(10, n)} comes first.`)], [`It should be ${H(`${a}^${n} × 10`)}`, `The index is on the 10, not on the ${a}.`], ["Nothing", `${H(`${a * 10}^${n}`)} has ${wN(n)} ${a}s in it. There is only one here.`]]) });
  }
  function exS3(add, q, R, set){
    const D = R.D, [o, t, h, th] = D, N = q.N, pv = on => ({ m:"pv", D, on }), full = `${th} × 10^3 + ${h} × 10^2 + ${t} × 10 + ${o}`;
    add("e1", "The hundreds", "How much is that digit worth?", { st0:pv(2), dur:600, ask:askD(`In ${N}, the ${h} is worth ${h * 100}. How do you write that with a power of 10?`, [[H(`${h} × 10^2`), Yes(`${pw(10, 2)} is 100.`)], [H(`${h} × 10^3`), `${pw(10, 3)} is 1000. The ${h} is in the hundreds place.`], h > 1 ? [H(`${h * 10}^2`), `That is ${h * 10} × ${h * 10} = ${nS(h * h * 100)}.`] : [H(`${h} × 10`), `That is only 10. ${pw(10, 2)} is 100.`]]), w:[LINE(`${h * 100} = ${H(`${h} × 10^2`)}`, { gate:"e1" })] });
    add("e2", "The thousands", "Count the zeros in 1000.", { st0:pv(3), dur:600, ask:askD(`And the ${th}, in the thousands place?`, [[H(`${th} × 10^3`), Yes(`${pw(10, 3)} is 1000.`)], [H(`${th} × 10^4`), `It is the fourth digit from the right, but 1000 has three zeros.`], [H(`${th}^3`), `That is ${th} × ${th} × ${th}. There is no 10 in it.`]]), w:[LINE(`${th * 1000} = ${H(`${th} × 10^3`)}`, { gate:"e2" })] });
    add("e3", "The tens", "How many 10s are multiplied?", { st0:pv(1), dur:600, ask:askD(`And the ${t}, in the tens place?`, [[H(`${t} × 10`), Yes(`one 10. You can write ${H(`${t} × 10^1`)}, but nobody needs the 1.`)], [H(`${t} × 10^2`), `${pw(10, 2)} is 100.`], [H(`${t}^{10}`), `That is ten ${t}s, multiplied.`]]), w:[LINE(`${t * 10} = ${H(`${t} × 10`)}`, { gate:"e3" })] });
    add("e4", "Put it together", `${o} ${o === 1 ? "one is" : "ones are"} left.`, { st0:pv(null), dur:700, say:`${N} = ${LG(H(full))}. Each place is worth 10 times the place on its right, so the index goes up by 1.`, w:[LINE(`${N} = ${H(full)}`, { ans:true })] });
    const Z = th * 1000 + t * 10 + o; add("e5", "A zero in the middle", "What is in the hundreds place?", { st0:{ m:"pv", D:[o, t, 0, th], on:null }, dur:900, ask:askD(`Now the number is ${Z}. Which part goes?`, [[H(`${h} × 10^2`), Yes(`there are no hundreds, so it is ${H(`${th} × 10^3 + ${t} × 10 + ${o}`)}.`)], [H(`${th} × 10^3`), `The ${th} is still in the thousands place. The 0 holds the hundreds place.`], [H(`${t} × 10`), `The ${t} is still in the tens place.`]]) });
    if(set.what){ const [A, C, E] = [(th % 6) + 2, (t % 7) + 2, (o % 8) + 1], G = A * 1000 + C * 10 + E; add("e6", "The other way", "Which place is empty?", { st0:{ m:"pv", D, on:null }, dur:700, ask:askD(`Which number is ${H(`${A} × 10^3 + ${C} × 10 + ${E}`)}?`, [[String(G), Yes("there are no hundreds, so a 0 holds that place.")], [String(A * 100 + C * 10 + E), `That has ${A} hundreds. ${pw(10, 3)} is 1000.`], [String(A * 1000 + C * 100 + E * 10), `${C} × 10 is ${C * 10}, not ${C * 100}.`]]) }); }
  }
  function spS(add, q, R, set){
    const { a, n } = q, b = a * 10, V = nS(R.v), g = n === 3 ? [a, a, a] : [a, a, 1], one = tn(n, { cap:tc(n) }), P = { m:"rs", b:10, n, g, cap:`${b}^{${n}} = ${V}` }, all = pwV(a, n);
    add("p1", `Write ${b} as ${a} × 10`, "What does the index belong to?", { st0:one, dur:600, ask:askD(`${pw(b, n)} is ${T_(b, n)}. What is that, with ${H(`${a} × 10`)} in place of each ${b}?`, [[LG(H(Array(n).fill(`(${a} × 10)`).join(" × "))), Yes(`${wN(n)} of them.`)], [H(`${a} × ${timesS(10, n)}`), `There is only one ${a} in that. Each ${b} has its own ${a}.`], [H(`${a} × 10 × ${n}`), `That is ${b} × ${n}. There are ${wN(n)} ${b}s, multiplied.`]]), w:[LINE(`${pw(b, n)} = ${T_(b, n)}`), LINE(`= ${H(Array(n).fill(`(${a} × 10)`).join(" × "))}`, { gate:"p1" })] });
    add("p2", "Sort them", "You can multiply in any order.", { dur:400, ask:askD(`Put the ${a}s together and the 10s together. What do you get?`, [[H(`${a}^${n} × 10^${n}`), Yes(`${wN(n)} ${a}s and ${wN(n)} 10s.`)], [H(`${a} × 10^${n}`), `Count the ${a}s. There are ${wN(n)}.`], [H(`${a}^${n} × 10`), `Count the 10s. There are ${wN(n)}.`]]), w:[LINE(`= ${H(`${a}^${n} × 10^${n}`)}`, { gate:"p2" })] });
    add("p3", "What is it worth?", `${pw(a, n)} is ${all}.`, { dur:400, ask:Object.assign(askN(`So what is ${pw(b, n)}?`, R.v, `${all} × ${V_(10, n)} = ${V}. That is ${all} of ${n === 3 ? "the cubes" : "the squares"}.`, [[a * pwV(10, n), `That has only one ${a} in it.`], [b * n, `That is ${b} × ${n}.`], [a * n * pwV(10, n), `${pw(a, n)} is ${all}, not ${a * n}.`], [R.v / 10, "Count the zeros."]]), { ms:1500 }), stV:z => z === "a" ? P : one, fin:() => P, w:[LINE(`= ${H(`${all} × ${V_(10, n)}`)}`, { gate:"p3" }), LINE(`= ${V}`, { gate:"p3", ans:true })] });
    add("p4", "How many zeros?", "Each number brings its own.", { dur:400, ask:askN(`${H("300^2")}: how many zeros are at the end?`, 4, `300 × 300 = ${nS(90000)}. Each 300 brings two.`, [[2, "One 300 has two zeros. There are two of them, multiplied."], [3, "Each 300 brings two zeros."], [6, `That would be ${H("300^3")}.`]]) });
    if(set.what) add("p5", "One more", "Sort the numbers first.", { dur:400, ask:askN(`${a === 2 && n === 3 ? H("40^2") : H("20^3")}: what is it worth?`, a === 2 && n === 3 ? 1600 : 8000, a === 2 && n === 3 ? "4 × 4 = 16, and 10 × 10 = 100." : "2 × 2 × 2 = 8, and 10 × 10 × 10 = 1000.", a === 2 && n === 3 ? [[160, "Two 10s are multiplied, so there are two zeros."], [80, "That is 40 × 2."], [400, "There are two 4s as well."]] : [[2000, "There are three 2s as well."], [60, "That is 20 × 3."], [800, "Three 10s are multiplied, so there are three zeros."]]) });
    if(set.tem) add("bad", "A tempting answer", `Count the ${a}s.`, { dur:400, ask:askD(`${WHO[b % 6]} says: “${pw(b, n)} is ${nS(a * pwV(10, n))}: just add the zeros.” What went wrong?`, [[`The ${a} has to be used ${wN(n)} times as well`, Yes(`${pw(a, n)} is ${all}, so it is ${V}.`)], ["There are too many zeros", `There are ${wN(n)} 10s, so ${wN(n)} zeros is right.`], ["Nothing", `${T_(b, n)} = ${V}.`]]) });
  }

  /* ---------------- 4: what does it belong to? ---------------- */
  /* the row of maths at the top of the board, and what the index belongs to */
  const toks = s => s.replace(/-/g, MINUS).match(/\d+|[()×+−]|\^\d/g).map(z => z[0] === "^" ? [z.slice(1), "i"] : /\d/.test(z) ? [z, "n"] : /[()]/.test(z) ? [z, "p"] : [z, "o"]);
  function belong(L){ const i = L.findIndex(z => z[1] === "i"); if(L[i - 1][0] !== ")") return [i - 1, i - 1]; let d = 0; for(let j = i - 1; j >= 0; j--){ if(L[j][0] === ")") d++; if(L[j][0] === "(" && !--d) return [j, i - 1]; } return [0, i - 1]; }
  const bs = (e, P, hl) => { const L = toks(e); return { m:"bs", ex:L, hl:hl ? belong(L) : null, P:P || [] }; }, pnl = (L, cap) => ({ L, cap });
  const onlyW = (x, y) => x === y ? [`Only the last ${y}`, `Only the first ${x}`] : [`Only the ${y}`, `Only the ${x}`];
  const ownAsk = (e, whole, part, xs) => askD(`In ${H(e)}, what does the little 2 belong to?`, [[whole, Yes(xs[0])], [part, xs[1]], xs[2] ? [xs[2], xs[3]] : null]);
  function steps4(add, q, R, set){ ({ tm:tmS, pl:plS4, mi:miS, mix:mixS4, put:putS })[q.k](add, q, R, set); }
  function tmS(add, q, R, set){
    const { a, n } = q, { s, v, w } = R, E = `${a} × ${n}^2`, B = `(${a} × ${n})^2`, m = a * n, A1 = pnl(Array.from({ length:a }, () => ["sq", n]), `${a} × ${n}^{2} = ${v}`), B1 = d => pnl([["sq", m, d ? n : 0, 2]], `(${a} × ${n})^{2} = ${w}`);
    add("ow", "What is squared?", "The index sits on one number.", { st0:bs(E), dur:500, ask:ownAsk(E, onlyW(a, n)[0], `${H(`${a} × ${n}`)}, all of it`, [`it is right beside the ${n}, and there are no brackets.`, `That needs brackets: ${H(B)}.`, onlyW(a, n)[1], `The little 2 is on the ${a === n ? `last ${n}` : n}.`]), stV:() => bs(E, [], true), w:[LINE(H(E))] });
    add("ex", "Write it in full", `How many ${n}s? How many ${a}s?`, { dur:400, st0:bs(E, [], true), ask:askD(`What is ${H(E)}, written in full?`, [[H(`${a} × ${n} × ${n}`), Yes(`${pw(n, 2)} is one square, and there are ${wN(a)} of them.`)], [H(`${a} × ${n} × ${a} × ${n}`), `That has two ${a}s in it. The index doesn’t belong to the ${a}.`], n !== 2 || a !== 2 ? [H(`${a} × ${n} × 2`), `That doubles the ${n}. ${pw(n, 2)} is ${n} × ${n}.`] : [H(`${a} + ${n} × ${n}`), "Nothing is added here."]]), stV:z => z === "a" ? bs(E, [pnl(A1.L, `${a} × ${n}^{2}`)], true) : bs(E, [], true), w:[LINE(`= ${H(`${a} × ${n} × ${n}`)}`, { gate:"ex" })] });
    add("va", "What is it worth?", "One square first, then all of them.", { dur:400, st0:bs(E, [pnl(A1.L, `${a} × ${n}^{2}`)], true), ask:askN(`How many tiles is that?`, v, `${a} × ${s} = ${v}.`, [[w, `That is ${m} × ${m}. Only the ${n} is squared.`], [2 * m, `${pw(n, 2)} is ${s}, not ${2 * n}.`], [s + a, `There are ${wN(a)} squares of ${s}.`], [v + n, `Count one square: ${n} × ${n} = ${s}.`]]), stV:z => z === "a" ? bs(E, [A1], true) : bs(E, [pnl(A1.L, `${a} × ${n}^{2}`)], true), fin:() => bs(E, [A1], true), w:[LINE(`= ${H(`${a} × ${s}`)}`, { gate:"va" }), LINE(`= ${v}`, { gate:"va", ans:true })] });
    add("br", "Now with brackets", "What is squared this time?", { dur:900, st0:bs(B, [A1]), ask:askD(`In ${H(B)}, what does the little 2 belong to?`, [["Everything in the brackets", Yes(`${H(`${a} × ${n}`)} is ${m}, so it is ${pw(m, 2)}.`)], [onlyW(a, n)[0], "It is on the bracket, not on a number."], [onlyW(a, n)[1], "It is on the bracket, not on a number."]]), stV:() => bs(B, [A1], true), w:[LINE(H(B), { gate:"br" })] });
    add("bv", "What is it worth?", `The side of the square is ${m}.`, { dur:500, st0:bs(B, [A1], true), ask:askN(`What is ${H(B)} worth?`, w, `${m} × ${m} = ${w}.`, [[v, `That is ${H(E)}, without the brackets.`], [2 * m, `That is ${m} × 2. ${pw(m, 2)} is ${m} × ${m}.`], [a * a + n * n, `${a} and ${n} are multiplied before they are squared.`], [w - m, `Count the rows: there are ${m}.`]]), stV:z => bs(B, z === "a" ? [A1, B1()] : [A1], true), fin:() => bs(B, [A1, B1()], true), w:[LINE(`= ${H(`${m}^2`)} = ${w}`, { gate:"bv", ans:true })] });
    add("ct", "How many times as much?", `Look for squares of ${n} by ${n}.`, { dur:500, st0:bs(B, [A1, B1()], true), ask:askN(`How many ${n} by ${n} squares fit in the large one?`, a * a, `${a} rows of ${a}. The ${a} is squared as well.`, [[a, `Fill it: ${a} across, and ${a} up.`], [2 * a, a === 2 ? "" : `Fill it: ${a} across, and ${a} up.`], [a * a + a, `Fill it: ${a} across, and ${a} up.`], [n, `Fill it: ${a} across, and ${a} up.`], [1, "That would only fill one corner."]]), stV:z => bs(B, [A1, B1(z === "a")], true), fin:() => bs(B, [A1, B1(true)], true) });
    if(set.what) add("or", "So what comes first?", "Brackets, or none?", { dur:400, ask:askD(`What do you do first in ${H(`5 × 4^2`)}?`, [["4 × 4", Yes(`the index belongs to the 4 only. 5 × 16 = 80.`)], ["5 × 4", `That would be ${H("(5 × 4)^2")}. There are no brackets here.`], ["4 × 2", `${pw(4, 2)} is 4 × 4.`]]) });
    if(set.tem) add("bad", "A tempting answer", "What does the index belong to?", { st0:bs(E, [A1], true), dur:700, ask:askD(`${WHO[(a + n) % 6]} says: “${H(E)} is ${w}.” What went wrong?`, [[`The ${a} and the ${n} were multiplied first`, Yes(`that is ${H(B)}. The square comes before the ×.`)], [`${pw(n, 2)} should be ${2 * n}`, `${pw(n, 2)} is ${n} × ${n} = ${s}.`], ["Nothing", `Count the tiles: ${wN(a)} squares of ${s} is ${v}.`]]) });
  }
  function plS4(add, q, R, set){
    const { c, n } = q, { s, v, w } = R, E = `${c} + ${n}^2`, B = `(${c} + ${n})^2`, m = c + n, A1 = x => pnl([["lo", c], ["sq", n]], x ? `${c} + ${n}^{2} = ${v}` : `${c} + ${n}^{2}`), B0 = pnl([["sq", m, 0, 2]], `(${c} + ${n})^{2} = ${w}`), B1 = pnl([["sp", c, n]], `(${c} + ${n})^{2} = ${w}`);
    add("ow", "What is squared?", "The index sits on one number.", { st0:bs(E), dur:500, ask:ownAsk(E, onlyW(c, n)[0], `${H(`${c} + ${n}`)}, all of it`, [`there are no brackets.`, `That needs brackets: ${H(B)}.`, onlyW(c, n)[1], `The little 2 is on the ${c === n ? `last ${n}` : n}.`]), stV:() => bs(E, [], true), w:[LINE(H(E))] });
    add("fi", "What comes first?", "Look at what the index belongs to.", { st0:bs(E, [], true), dur:400, ask:askD(`So what do you work out first?`, [[pw(n, 2), Yes(`${n} × ${n} = ${s}. Then add ${c}.`)], [H(`${c} + ${n}`), `That would square the ${c} as well. There are no brackets.`], [H(`${c} × 2`), `The 2 is an index, and it is on the ${n}.`]]), stV:z => bs(E, z === "a" ? [A1()] : [], true), fin:() => bs(E, [A1()], true), w:[LINE(`= ${H(`${c} + ${s}`)}`, { gate:"fi" })] });
    add("va", "What is it worth?", `${c} loose tiles and one square.`, { st0:bs(E, [A1()], true), dur:400, ask:askN("How many tiles is that?", v, `${c} + ${s} = ${v}.`, [[w, `That is ${m} × ${m}. Only the ${n} is squared.`], [c + 2 * n, `${pw(n, 2)} is ${s}, not ${2 * n}.`], [c * s, "The tiles are added, not multiplied."], [v + 1, "Count again."]]), stV:z => bs(E, [A1(z === "a")], true), fin:() => bs(E, [A1(1)], true), w:[LINE(`= ${v}`, { gate:"va", ans:true })] });
    add("bv", "Now with brackets", "Brackets first, then the index.", { st0:bs(B, [A1(1)], true), dur:900, ask:askN(`The little 2 belongs to everything in the brackets now. What is ${H(B)} worth?`, w, `${m} × ${m} = ${w}.`, [[v, `That is ${H(E)}, without the brackets.`], [c * c + n * n, `That is ${H(`${c}^2 + ${n}^2`)}. Add inside the brackets first.`], [2 * m, `That is ${m} × 2. ${pw(m, 2)} is ${m} × ${m}.`]]), stV:z => bs(B, z === "a" ? [A1(1), B0] : [A1(1)], true), fin:() => bs(B, [A1(1), B0], true), w:[LINE(`${H(B)} = ${H(`${m}^2`)} = ${w}`, { gate:"bv", ans:true })] });
    add("sp", "Can you square them one at a time?", "Look at the four parts of the square.", { st0:bs(B, [B1], true), dur:800, ask:askD(`${H(`${c}^2 + ${n}^2`)} is ${c * c} + ${s} = ${c * c + s}. What does that miss?`, [[`Two rectangles, ${c} by ${n}`, Yes(`${c * n} + ${c * n} = ${2 * c * n}, and ${c * c + s} + ${2 * c * n} = ${w}.`)], ["Nothing", `The whole square is ${w}. The two smaller squares are ${c * c + s}.`], [`One more square of ${n} by ${n}`, `Look at the corners. The two parts that are left are ${c} by ${n}.`]]) });
    if(set.what) add("or", "Try another", "What does the index belong to?", { st0:bs(E, [A1(1)], true), dur:600, ask:askN(`What is ${H("10 + 3^2")}?`, 19, "3 × 3 = 9, and 10 + 9 = 19.", [[169, `That is ${H("(10 + 3)^2")}.`], [16, `${pw(3, 2)} is 9, not 6.`], [90, "The 10 is added."]]) });
    if(set.tem) add("bad", "A tempting answer", "Left to right?", { st0:bs(E, [A1(1)], true), dur:600, ask:askD(`${WHO[(c + n) % 6]} says: “${H(E)} is ${w}.” What went wrong?`, [["The adding was done first", Yes(`that is ${H(B)}. Work out the index before you add.`)], [`${pw(n, 2)} should be ${2 * n}`, `${pw(n, 2)} is ${n} × ${n} = ${s}.`], ["Nothing", `Count the tiles: ${c} and ${s} is ${v}.`]]) });
  }
  function miS(add, q, R, set){
    const { c, n } = q, { s, v, w } = R, E = `${c} - ${n}^2`, B = `(${c} - ${n})^2`, m = c - n, A1 = x => pnl([["tk", c, n]], x ? `${c} ${MINUS} ${n}^{2} = ${v}` : `${c} ${MINUS} ${n}^{2}`), B0 = pnl([["sq", m, 0, 2]], `(${c} ${MINUS} ${n})^{2} = ${w}`);
    add("ow", "What is squared?", "The index sits on one number.", { st0:bs(E), dur:500, ask:ownAsk(E, `Only the ${n}`, `${H(`${c} - ${n}`)}, all of it`, ["there are no brackets.", `That needs brackets: ${H(B)}.`, `Only the ${c}`, `The little 2 is on the ${n}.`]), stV:() => bs(E, [], true), w:[LINE(H(E))] });
    add("fi", "What comes first?", "Look at what the index belongs to.", { st0:bs(E, [], true), dur:400, ask:askD("So what do you work out first?", [[pw(n, 2), Yes(`${n} × ${n} = ${s}. Then take it away from ${c}.`)], [H(`${c} - ${n}`), `That would square the ${c} as well. There are no brackets.`], [H(`${c} × 2`), `The 2 is an index, and it is on the ${n}.`]]), stV:z => bs(E, z === "a" ? [A1()] : [], true), fin:() => bs(E, [A1()], true), w:[LINE(`= ${H(`${c} - ${s}`)}`, { gate:"fi" })] });
    add("va", "What is it worth?", `A ${n} by ${n} square is taken away.`, { st0:bs(E, [A1()], true), dur:400, ask:askN("How many tiles are left?", v, `${c} ${MINUS} ${s} = ${v}.`, [[w, `That is ${m} × ${m}. Only the ${n} is squared.`], [c - 2 * n, `${pw(n, 2)} is ${s}, not ${2 * n}.`], [c - n, `That only takes away ${n}.`], [v + 1, "Count again."]]), stV:z => bs(E, [A1(z === "a")], true), fin:() => bs(E, [A1(1)], true), w:[LINE(`= ${v}`, { gate:"va", ans:true })] });
    add("bv", "Now with brackets", "Brackets first, then the index.", { st0:bs(B, [A1(1)], true), dur:900, ask:askN(`The little 2 belongs to everything in the brackets now. What is ${H(B)} worth?`, w, `${m} × ${m} = ${w}.`, [[v, `That is ${H(E)}, without the brackets.`], [c * c - s, `That is ${H(`${c}^2 - ${n}^2`)}. Take away inside the brackets first.`], [2 * m, `That is ${m} × 2. ${pw(m, 2)} is ${m} × ${m}.`]]), stV:z => bs(B, z === "a" ? [A1(1), B0] : [A1(1)], true), fin:() => bs(B, [A1(1), B0], true), w:[LINE(`${H(B)} = ${H(`${m}^2`)} = ${w}`, { gate:"bv", ans:true })] });
    if(set.what) add("or", "Try another", "What does the index belong to?", { st0:bs(E, [A1(1)], true), dur:600, ask:askN(`What is ${H("20 - 4^2")}?`, 4, "4 × 4 = 16, and 20 − 16 = 4.", [[256, `That is ${H("(20 - 4)^2")}.`], [12, `${pw(4, 2)} is 16, not 8.`], [16, "That is the part that is taken away."]]) });
    if(set.tem) add("bad", "A tempting answer", "Left to right?", { st0:bs(E, [A1(1)], true), dur:600, ask:askD(`${WHO[(c + n) % 6]} says: “${H(E)} is ${w}.” What went wrong?`, [["The taking away was done first", Yes(`that is ${H(B)}. Work out the index before you take away.`)], [`${pw(n, 2)} should be ${2 * n}`, `${pw(n, 2)} is ${n} × ${n} = ${s}.`], ["Nothing", `Count the tiles that are left: ${v}.`]]) });
  }
  function mixS4(add, q, R, set){
    const { c, a, n, o } = q, { s, p, v, w } = R, pl = o === "+", E = `${c} ${o} ${a} × ${n}^2`, B = `(${c} ${o} ${a}) × ${n}^2`, sq = k => Array.from({ length:k }, () => ["sq", n]), sg = pl ? "+" : MINUS, PA = x => pl ? pnl([["lo", c]].concat(sq(a)), `${c} + ${a} × ${n}^{2}${x ? ` = ${v}` : ""}`) : pnl(sq(a), `${a} × ${n}^{2} = ${p}`), fit = pl ? c + a <= 7 : false, PB = pnl(sq(c + a), `(${c} + ${a}) × ${n}^{2} = ${w}`), m = pl ? c + a : c - a;
    add("f1", "What comes first?", "There are three things to do.", { st0:bs(E), dur:500, ask:askD(`${H(E)}: what do you work out first?`, [[pw(n, 2), Yes(`the index belongs to the ${n} only.`)], [H(`${c} ${o} ${a}`), `× comes before ${sg}, and the index comes before ×.`], [H(`${a} × ${n}`), `That would square the ${a} as well. The index belongs to the ${n} only.`]]), stV:() => bs(E, [], true), w:[LINE(H(E)), LINE(`= ${H(`${c} ${o} ${a} × ${s}`)}`, { gate:"f1" })] });
    add("f2", "What next?", `${pw(n, 2)} is one square of ${s}.`, { st0:bs(E, [], true), dur:400, ask:askD(`Now it is ${H(`${c} ${o} ${a} × ${s}`)}. What next?`, [[H(`${a} × ${s}`), Yes(`× comes before ${sg}. ${a} × ${s} = ${p}.`)], [H(`${c} ${o} ${a}`), `There are ${wN(a)} squares of ${s}. The ${c} ${pl ? "is added" : "comes in"} at the end.`], [H(`${c} ${o} ${s}`), `The ${s} is multiplied by ${a} first.`]]), stV:z => bs(E, z === "a" ? [PA()] : [], true), fin:() => bs(E, [PA()], true), w:[LINE(`= ${H(`${c} ${o} ${p}`)}`, { gate:"f2" })] });
    add("va", "What is it worth?", pl ? `${c} loose tiles and ${wN(a)} squares.` : `Start with ${c}, and take away ${wN(a)} squares.`, { st0:bs(E, [PA()], true), dur:400, ask:askN(`So what is ${H(E)}?`, v, `${c} ${sg} ${p} = ${v}.`, [[w, `That is ${H(B)}, with brackets.`], pl ? [c + (a * n) ** 2, `That is ${H(`${c} + (${a} × ${n})^2`)}. The ${a} isn’t squared.`] : [p - 1 > 0 ? p : 0, `That is the part that is taken away.`], [Math.abs(pl ? c + a * 2 * n : c - a * 2 * n), `${pw(n, 2)} is ${s}, not ${2 * n}.`], [v + 2, "Check the last step."]]), stV:z => bs(E, [z === "a" ? PA(1) : PA()], true), fin:() => bs(E, [PA(1)], true), w:[LINE(`= ${v}`, { gate:"va", ans:true })] });
    const Pb = fit ? [PA(1), PB] : [PA(1)]; add("b1", "Put brackets in", "Now what comes first?", { st0:bs(B, [PA(1)], true), dur:900, ask:askD(`${H(B)}: what does each part tell you?`, [[`There are ${m} squares of ${pw(n, 2)}`, Yes(`${m} × ${s} = ${w}.`)], [`${m} is squared`, `The index is still on the ${n}, not on the bracket.`], ["Nothing has changed", `Before, there were ${wN(a)} squares. Now there are ${m}.`]]), stV:z => bs(B, z === "a" ? Pb : [PA(1)], true), fin:() => bs(B, Pb, true), w:[LINE(`${H(B)} = ${H(`${m} × ${s}`)} = ${w}`, { gate:"b1", ans:true })] });
    if(set.what) add("or", "Put them in order", "What comes before what?", { dur:400, ask:askD("Which order is right, when there are no brackets?", [["Index, then × and ÷, then + and −", Yes("and anything in brackets comes before all of them.")], ["Left to right, always", `Then ${H(`${c} ${o} ${a}`)} would come first. It doesn’t.`], ["× and ÷, then index, then + and −", `Then ${H(`${a} × ${n}`)} would come first, and the ${a} would be squared.`]]) });
    if(set.tem){ const x = (pl ? c + (a * n) ** 2 : Math.abs(c - (a * n) ** 2)), z = pl ? "" : (c - (a * n) ** 2 < 0 ? MINUS : ""); add("bad", "A tempting answer", "What does the index belong to?", { st0:bs(E, [PA(1)], true), dur:600, ask:askD(`${WHO[(c + a + n) % 6]} says: “${H(E)} is ${z}${x}.” What went wrong?`, [[`${H(`${a} × ${n}`)} was worked out before the index`, Yes(`${H(`${c} ${o} (${a} × ${n})^2`)} is ${z}${x}. Without brackets, only the ${n} is squared.`)], [`The ${sg === "+" ? "adding" : "taking away"} was done first`, `That would give ${w}.`], ["Nothing", `${pw(n, 2)} = ${s}, then ${a} × ${s} = ${p}, then ${c} ${sg} ${p} = ${v}.`]]) }); }
  }
  const PUT = q => { const { c, a, n } = q; return [`${c} + ${a} × ${n}^2`, `(${c} + ${a}) × ${n}^2`, `${c} + (${a} × ${n})^2`, `(${c} + ${a} × ${n})^2`]; };
  const putP = (q, i, V) => { const { c, a, n } = q, sq = k => Array.from({ length:k }, () => ["sq", n]), e = PUT(q)[i].replace("^2", "^{2}"); return pnl(i === 0 ? [["lo", c]].concat(sq(a)) : i === 1 ? sq(c + a) : i === 2 ? [["lo", c], ["sq", a * n, n, 2]] : [["sq", c + a * n, 0, 2]], `${e} = ${V[i]}`); };
  function putS(add, q, R, set){
    const { c, a, n } = q, { s, V } = R, E = PUT(q), P = i => putP(q, i, V), why = i => [`Without brackets it is ${c} + ${a} × ${s} = ${V[0]}.`, `That is ${c + a} × ${s} = ${V[1]}.`, `That is ${c} + ${a * n} × ${a * n} = ${V[2]}.`, `That is ${c + a * n} × ${c + a * n} = ${V[3]}.`][i];
    add("v0", "With no brackets", "Index, then ×, then +.", { st0:bs(E[0]), dur:500, ask:askN(`What is ${H(E[0])} worth?`, V[0], `${c} + ${a} × ${s} = ${c} + ${a * s} = ${V[0]}.`, [[V[1], `That is ${H(E[1])}. × comes before +.`], [V[2], `That is ${H(E[2])}. Only the ${n} is squared.`], [V[3], `That is ${H(E[3])}. Only the ${n} is squared.`]]), stV:z => bs(E[0], z === "a" ? [P(0)] : [], true), fin:() => bs(E[0], [P(0)], true), w:[LINE(`${H(E[0])} = ${V[0]}`, { gate:"v0" })] });
    [2, 1, 3].forEach((i, k) => { const O = [i].concat([1, 2, 3].filter(j => j !== i)); add("b" + i, `Make ${V[i]}`, "One pair of brackets. Try each place.", { st0:bs(E[0], [P(0)], true), dur:600, ask:askD(`Put in one pair of brackets to make <b>${V[i]}</b>.`, O.map((j, z) => [H(E[j]), z ? why(j) : Yes(low1(why(j)))])), stV:z => { const j = O["abc".indexOf(z)]; return bs(E[j], [P(j)], true); }, fin:() => bs(E[i], [P(i)], true), w:[LINE(`${H(E[i])} = ${V[i]}`, { gate:"b" + i, ans:true })] }); });
    add("nc", "Brackets that change nothing", "Which part is done first anyway?", { st0:bs(E[0], [P(0)], true), dur:700, ask:askD(`Which pair of brackets doesn’t change ${H(E[0])}?`, [[H(`${c} + (${a} × ${n}^2)`), Yes(`${H(`${a} × ${n}^2`)} is worked out before the + anyway.`)], [H(E[1]), why(1)], [H(E[2]), why(2)]]) });
    if(set.what) add("mx", "The most tiles", "What makes a number grow the most?", { st0:bs(E[3], [P(3)], true), dur:700, ask:askD(`Why does ${H(E[3])} make the most?`, [["Everything is squared", Yes("the index belongs to all of it.")], ["It has the most brackets", "They all have one pair."], ["The adding comes last", `The adding comes before the index here.`]]) });
  }

  /* =====================================================================
     THE PICTURES
     ===================================================================== */
  const askOf = (s, v) => s.ask && s.stV && v != null ? s.stV(v) : null, f0 = z => typeof z === "function" ? z() : z;
  const cardSt = () => { const q = S.q, k = q.k; return q.tab === 1 ? k === "gw" ? gc(gp(q.b, 1, `${q.b} dots`)) : k === "cmp" ? gc(gp(q.a[0], 1, `${q.a[0]} dots`), gp(q.c[0], 1, `${q.c[0]} dots`)) : gc(gp(q.b, q.n, `${nS(S.R.v)} dots`, [])) : q.tab === 2 ? k === "cal" ? rs(q.b, q.n - 1) : k === "sh" ? rs(q.b, 3) : rs(q.b, 1) : q.tab === 3 ? k === "ex" ? { m:"pv", D:S.R.D, on:null } : k === "ten" ? tn(1) : k === "nm" ? tn(3) : tn(q.n) : bs(k === "tm" ? `${q.a} × ${q.n}^2` : k === "pl" ? `${q.c} + ${q.n}^2` : k === "mi" ? `${q.c} - ${q.n}^2` : k === "put" ? PUT(q)[0] : `${q.c} ${q.o} ${q.a} × ${q.n}^2`); };
  const preS = k => k <= 0 ? cardSt() : ST[k].st0 ? f0(ST[k].st0) : finS(k - 1), finS = k => k <= 0 ? cardSt() : ST[k].fin ? ST[k].fin() : askOf(ST[k], ST[k].ask && ST[k].ask.ok) || preS(k), disS = k => k <= 0 ? cardSt() : askOf(ST[k], S.votes[ST[k].id]) || preS(k);
  const M1 = { gc:gcS, rs:rsS, pv:pvS, bs:bsS };
  function drawS(sp, b, A, B, t, o){
    if(A.m !== B.m || A.m === "pv" && JSON.stringify(A.D) !== JSON.stringify(B.D)){ if(t < 1) M1[A.m](sp, b, A, A, 1, { o:1 - seg(t, 0, .4) }); M1[B.m](sp, b, B, B, 1, { o:t < 1 ? seg(t, .35, .9) : 1 }); return; }
    M1[B.m](sp, b, A, B, t, o);
  }
  function handDown(){ return false; } function handMove(){} function handUp(){} function handOver(){ return ""; }
  function sceneRaw(k){
    const sp = [], b = G.card ? { x:G.u * .5, y:G.u * .3, w:G.W - G.u, h:G.H - G.u * .6 } : roomK(k); if(innerHeight < 500 && !G.card) b.h = Math.min(b.h, Math.max(210, innerHeight - 40));
    if(G.card || k === 0){ G.rc = { x0:b.x, x1:b.x + b.w, y0:b.y, y1:b.y + b.h }; const c = cardSt(); drawS(sp, b, c, c, 1); return sp; }
    const L = liveAt(k), s = ST[k]; if(L){ const B = liveSt(L), lm = S.lm && S.run && S.run.lm ? S.lm : null; drawS(sp, b, lm ? lm.A : B, B, lm ? ease(lm.t) : 1); return sp; }
    const A = disS(k - 1), B = preS(k); if(G.e < 1){ drawS(sp, b, A, isS(k, "live") ? liveSt(needLive()) : B, G.e); return sp; }
    const v = S.votes[s.id], C = askOf(s, v); if(!C){ const lm = S.lm && S.run && S.run.lm ? S.lm : null; drawS(sp, b, lm ? lm.A : B, B, lm ? ease(lm.t) : 1); return sp; }
    const t = RV.id === s.id && RV.key === qKey ? RV.t : 1; if(t < 1) drawS(sp, b, RV.st || (RV.from != null ? askOf(s, RV.from) || B : B), C, ease(t)); else drawS(sp, b, C, C, 1); return sp;
  }

  /* ---------------- the question card, and the line across the top ---------------- */
  const sQ = h => `<b class="stQ">${h}</b>`;
  function qLine(q, R){
    const k = q.k; if(q.tab === 1) return k === "gw" ? q.nt ? `${pw(q.b, q.n)} and ${H(`${q.b} × ${q.n}`)}. ${sQ("Are they the same?")}` : `Start with ${q.b} dots. Make ${q.b} of everything, again and again. ${sQ(`Is that the same as ${H(`${q.b} × ${q.n}`)}?`)}` : k === "cmp" ? `${pw(...q.a)} and ${pw(...q.c)}. ${sQ("Which is bigger?")}` : k === "ways" ? `${nS(R.v)} dots. ${sQ("How many ways can you write it as a power?")}` : `${q.z === "b" ? H(`?^{${q.n}} = ${nS(R.v)}`) : H(`${q.b}^? = ${nS(R.v)}`)}. ${sQ("What is the missing number?")}`;
    if(q.tab === 2) return k === "st" ? `A row of ${q.b} small cubes. ${sQ(`What do ${pw(q.b, 2)} and ${pw(q.b, 3)} look like?`)}` : k === "pk" ? `${pw(q.b, 2)} and ${pw(q.b, 3)}. ${sQ("What do they look like, and how many small cubes are there?")}` : k === "cal" ? `You know that ${pw(q.b, q.n - 1)} = ${nS(R.p)}. ${sQ(`What is ${pw(q.b, q.n)}?`)}` : `${pw(q.b, 3)} is a cube. ${sQ(`What do ${pw(q.b, 4)}, ${pw(q.b, 5)} and ${pw(q.b, 6)} look like?`)}`;
    if(q.tab === 3) return k === "ten" ? `A row of 10 small cubes. ${sQ(`What do ${pw(10, 2)} and ${pw(10, 3)} look like?`)}` : k === "nm" ? `${NM[q.n].replace(/^./, z => z.toUpperCase())}. ${sQ("Which power of 10 is it, and what does it look like?")}` : k === "ax" ? `${H(`${q.a} × 10^${q.n}`)}. ${sQ("What is it worth?")}` : k === "ex" ? `${q.N}. ${sQ("How do you write it with powers of 10?")}` : `${pw(q.a * 10, q.n)}. ${sQ("What is it worth, with no calculator?")}`;
    return k === "tm" ? `${H(`${q.a} × ${q.n}^2`)} and ${H(`(${q.a} × ${q.n})^2`)}. ${sQ("Are they the same?")}` : k === "pl" ? `${H(`${q.c} + ${q.n}^2`)} and ${H(`(${q.c} + ${q.n})^2`)}. ${sQ("Are they the same?")}` : k === "mi" ? `${H(`${q.c} - ${q.n}^2`)} and ${H(`(${q.c} - ${q.n})^2`)}. ${sQ("Are they the same?")}` : k === "mix" ? `${H(`${q.c} ${q.o} ${q.a} × ${q.n}^2`)}. ${sQ("What is it worth?")}` : `${H(PUT(q)[0])}. ${sQ(`Where do brackets make it ${[R.V[2], R.V[1]].map(nS).join(", ")} and ${nS(R.V[3])}?`)}`;
  }
  function cardParts(){
    const q = S.q, R = S.R, k = q.k, T = { gw:["Again and again", `Think of ${q.b} dots. What happens to the number of dots each time?`], cmp:["Which is bigger?", "Which number is multiplied? How many of them are there?"], ways:["The same dots, another way", "Which numbers could you multiply, all of them the same?"], mis:["A number is missing", "What does the little number count?"],
      st:["Stack them up", "How many rows make a square? How many squares make a cube?"], pk:["What does it look like?", "A row, a square or a cube?"], cal:["Use what you know", "How many more numbers are there to multiply by?"], sh:["What comes next?", "After a row, a square and a cube, which way can you build?"],
      ten:["Tens and tens", "What happens to the number each time?"], nm:["A very large number", "How would you write it in digits?"], ax:["Which number has the index?", "What does the little number belong to?"], ex:["Thousands, hundreds, tens and ones", "What is each digit worth?"], sp:["Tens hiding inside", "What is each number made of?"],
      tm:["Brackets, or no brackets", "What is squared in each one?"], pl:["Brackets, or no brackets", "What is squared in each one?"], mi:["Brackets, or no brackets", "What is squared in each one?"], mix:["What comes first?", "What does the little number belong to?"], put:["Put the brackets in", "Each time, one pair of brackets."] }[k];
    const h = qLine(q, R), m = h.match(/^(.*?)(\.?) (<b class="stQ">.*<\/b>)$/), big = /class="nw eqn"/.test(m[1]) && m[1].replace(/<[^>]+>/g, "").length < 26; return { t:T[0], s:TAG[q.tab], slot:big ? `<div class="prb bigE">${m[1]}</div><div class="prb">${m[3]}</div>` : `<div class="prb">${h}</div>`, fig:q.tab === 4 ? "" : cardFig(440, 180, 10.5), note:T[1] };
  }
  let stSig = "";
  function showStory(){ const live = isS(S.step, "live"), h = live ? liveStory() : qLine(S.q, S.R); if(h === stSig) return; stSig = h; $("storyBar").innerHTML = `<div class="stV on">${NB(h)}</div>`; }

  /* =====================================================================
     EXPLORE
     ===================================================================== */
  const MAXD = 128, topN = b => { let n = 1; while(pwV(b, n + 1) <= MAXD && n < 7) n++; return n; }, topR = b => b > 6 ? 4 : 6;
  function firstLive(){
    const q = S.q, k = q.k; if(q.tab === 1){ const [b, n] = k === "cmp" ? q.a : [q.b, q.n]; return { b, n, ad:false, ch:null }; }
    if(q.tab === 2) return { b:q.b, n:k === "cal" ? Math.min(q.n, topR(q.b)) : 3, ch:null }; if(q.tab === 3) return { a:k === "ax" ? q.a : 1, n:k === "ex" ? 3 : Math.min(q.n, 6), ch:null };
    return { f:k === "tm" ? "tm" : k === "pl" || k === "mi" ? "pl" : k === "put" ? "bm" : "mp", c:k === "tm" ? 3 : Math.min(q.c, 9), a:q.a || 2, n:Math.min(q.n, 6), ch:null };
  }
  function needLive(){ if(S.live && S.live.key === qKey) return S.live; S.live = Object.assign({ key:qKey }, firstLive()); return S.live; }
  /* the six ways to place an index and brackets */
  const FF = { tm:["a × n²", L => `${L.a} × ${L.n}^2`, L => L.a * L.n ** 2], tb:["(a × n)²", L => `(${L.a} × ${L.n})^2`, L => (L.a * L.n) ** 2], pl:["c + n²", L => `${L.c} + ${L.n}^2`, L => L.c + L.n ** 2], pb:["(c + n)²", L => `(${L.c} + ${L.n})^2`, L => (L.c + L.n) ** 2], mp:["c + a × n²", L => `${L.c} + ${L.a} × ${L.n}^2`, L => L.c + L.a * L.n ** 2], bm:["(c + a) × n²", L => `(${L.c} + ${L.a}) × ${L.n}^2`, L => (L.c + L.a) * L.n ** 2] };
  const ffP = L => { const sq = k => Array.from({ length:k }, () => ["sq", L.n]), f = L.f; return f === "tm" ? sq(L.a) : f === "tb" ? [["sq", L.a * L.n, L.n, 2]] : f === "pl" ? [["lo", L.c], ["sq", L.n]] : f === "pb" ? [["sp", L.c, L.n]] : f === "mp" ? [["lo", L.c]].concat(sq(L.a)) : sq(L.c + L.a); };
  const ffHas = (f, z) => z === "n" || (z === "a" ? /tm|tb|mp|bm/ : /pl|pb|mp|bm/).test(f), ffLim = f => ({ a:f === "bm" ? 4 : 5, c:f === "bm" ? 5 : 9, n:6 });
  function liveSt(L){
    const t = S.set.tab; if(t === 1) return L.ad ? gc(gp(L.b, L.n, `${L.b}^{${L.n}} = ${V_(L.b, L.n)}`), ad(L.b, L.n, `${L.b} × ${L.n} = ${L.b * L.n}`)) : gc(gp(L.b, L.n, `${L.b}^{${L.n}} = ${V_(L.b, L.n)}`));
    if(t === 2) return rs(L.b, L.n, { cap:`${L.b}^{${L.n}} = ${V_(L.b, L.n)}` }); if(t === 3) return tn(L.n, { a:L.a, cap:L.a > 1 ? `${L.a} × 10^{${L.n}} = ${nS(L.a * pwV(10, L.n))}` : tc(L.n) });
    return bs(FF[L.f][1](L), [pnl(ffP(L), `${TB(FF[L.f][1](L))} = ${nS(FF[L.f][2](L))}`)], true);
  }
  function liveStory(){ const L = needLive(), t = S.set.tab; return t === 1 ? `${pw(L.b, L.n)}. ${sQ("What happens when the index goes up by 1? When the base does?")}` : t === 2 ? `${pw(L.b, L.n)}. ${sQ("Is it a row, a square or a cube?")}` : t === 3 ? `${L.a > 1 ? H(`${L.a} × 10^${L.n}`) : pw(10, L.n)}. ${sQ("How many zeros? What shape is it?")}` : `${H(FF[L.f][1](L))}. ${sQ("What does the little 2 belong to?")}`; }
  const seg2 = (act, opts, cur) => `<div class="sgB">${opts.map(([v, w]) => `<button type="button" class="ovChip${v === cur ? " on" : ""}" data-act="${act}" data-v="${v}" aria-pressed="${v === cur}">${w}</button>`).join("")}</div>`;
  function liveCard(){
    const L = needLive(), t = S.set.tab, c = L.ch, done = !!(c && c.chk(L)); let h = "", go = "";
    if(t === 1){ const v = pwV(L.b, L.n), m = L.b * L.n; h = `<div class="bigP">${pw(L.b, L.n)}</div>${stepr("b", "Base", String(L.b), L.b <= 2, L.b >= 11 || pwV(L.b + 1, 1) > MAXD)}${stepr("n", "Index", String(L.n), L.n <= 1, L.n >= topN(L.b))}${vsay(L.n === 1 ? `One ${L.b}, and nothing to multiply it by.` : `${T_(L.b, L.n)} = <b>${v}</b>`, "good")}${L.ad ? vsay(`${H(`${L.b} × ${L.n}`)} = ${m}. ${v === m ? "These two are the same." : `The dots differ by ${Math.abs(v - m)}.`}`, "ask") : ""}`; go = chip("ad", 1, L.ad ? `Hide ${H(`${L.b} × ${L.n}`)}` : `Show ${H(`${L.b} × ${L.n}`)}`); }
    else if(t === 2){ const v = pwV(L.b, L.n), sw = ["", `One row of ${L.b}.`, `A square: ${L.b} rows of ${L.b}. “${L.b} squared.”`, `A cube: ${L.b} squares of ${L.b * L.b}. “${L.b} cubed.”`, `A row of ${L.b} cubes.`, `A square of cubes: ${L.b} rows of ${L.b}.`, `A cube of cubes. Its edge is ${L.b * L.b} small cubes long.`][L.n]; h = `<div class="bigP">${pw(L.b, L.n)}</div>${stepr("b", "Base", String(L.b), L.b <= 2, L.b >= 10)}${stepr("n", "Index", String(L.n), L.n <= 1, L.n >= topR(L.b))}${vsay(sw, "ask")}${vsay(`${L.n > 1 ? `${T_(L.b, L.n)} = ` : ""}<b>${nS(v)}</b>`, "good")}`; }
    else if(t === 3){ const v = L.a * pwV(10, L.n); h = `<div class="bigP">${L.a > 1 ? H(`${L.a} × 10^${L.n}`) : pw(10, L.n)}</div>${stepr("n", "Index", String(L.n), L.n <= 0, L.n >= 6)}${stepr("a", "How many of them", String(L.a), L.a <= 1, L.a >= 9)}${vsay(`<b>${nS(v)}</b>: ${L.a} and ${L.n === 0 ? "no zeros" : L.n === 1 ? "one zero" : `${wN(L.n)} zeros`}.`, "good")}${vsay(L.n === 0 ? `${pw(10, 0)} is one small cube. Each step down divides by 10, so after 10 comes 1.` : `${L.a > 1 ? `${wN(L.a).replace(/^./, z => z.toUpperCase())} of these, each one ` : "It is "}${shW(L.n)}.`, "ask")}`; }
    else { const f = L.f, lim = ffLim(f), st = (z, w) => ffHas(f, z) ? stepr("v_" + z, w, String(L[z]), L[z] <= 1, L[z] >= lim[z]) : ""; h = `<div class="sgF">${["tm", "tb", "pl", "pb", "mp", "bm"].map(k => `<button type="button" class="ovChip${k === f ? " on" : ""}" data-act="ff" data-v="${k}" aria-pressed="${k === f}">${FFh(k)}</button>`).join("")}</div><div class="eqBig">${H(FF[f][1](L))} = <b>${nS(FF[f][2](L))}</b></div>${st("c", LV("c"))}${st("a", LV("a"))}${st("n", LV("n"))}${vsay(f === "tb" || f === "pb" ? `Everything in the brackets is squared: ${H(`${f === "tb" ? L.a * L.n : L.c + L.n}^2`)}.` : `Only the ${L.n} is squared: ${H(`${L.n}^2`)} = ${L.n * L.n}.${f === "bm" ? ` There are ${L.c + L.a} of those squares.` : ""}`, "ask")}`; }
    return `${h}${chalB(L, c && c.h, done, go)}`;
  }
  const FFh = k => `<span class="nw eqn">${FF[k][0].replace(/[acn]/g, z => `<i class="lv">${z}</i>`).replace("²", '<sup class="pI">2</sup>')}</span>`;
  /* things to do */
  const CH = {
    1:[() => { const v = pick([8, 9, 16, 25, 27, 32, 36, 49, 64, 81, 100, 125]); return { h:`Make exactly <b>${v}</b> dots, with an index of 2 or more.`, chk:L => pwV(L.b, L.n) === v && L.n > 1 }; }, () => ({ h:`Find a power that is the <b>same</b> as its base × its index, with an index of 2 or more.`, chk:L => L.n > 1 && pwV(L.b, L.n) === L.b * L.n }), () => ({ h:"Make <b>64</b> dots with an index of <b>3</b>.", chk:L => pwV(L.b, L.n) === 64 && L.n === 3 }), () => ({ h:`Make <b>more than 100</b> dots with the smallest base you can.`, chk:L => L.b === 2 && L.n === 7 }), () => ({ h:`Find a power that is worth the same when you <b>swap</b> its base and its index. The two numbers must be different.`, chk:L => L.b !== L.n && L.n > 1 && pwV(L.b, L.n) === pwV(L.n, L.b) }), () => { const a = rnd(3, 9); return { h:`Make <b>${a}</b> squared.`, chk:L => L.b === a && L.n === 2 }; }],
    2:[() => { const k = rnd(3, 9); return { h:`Make a square with <b>between ${k * k - k + 1} and ${k * k + k - 1}</b> tiles.`, chk:L => L.n === 2 && L.b === k }; }, () => { const v = pick([27, 64, 125, 216, 343, 512]); return { h:`Make a <b>cube</b> with ${v} small cubes.`, chk:L => L.n === 3 && pwV(L.b, 3) === v }; }, () => ({ h:"Make <b>64</b> small cubes in a flat <b>square</b>.", chk:L => L.n === 2 && L.b === 8 }), () => ({ h:"Make the <b>smallest</b> cube with more than 500 small cubes, using an index of 3.", chk:L => L.n === 3 && L.b === 8 }), () => ({ h:"Make a <b>square of cubes</b>.", chk:L => L.n === 5 }), () => ({ h:`Make a <b>cube of cubes</b> with an edge of <b>9</b> small cubes.`, chk:L => L.n === 6 && L.b === 3 })],
    3:[() => { const n = rnd(2, 6), a = rnd(1, 9); return { h:`Make <b>${nS(a * pwV(10, n))}</b>.`, chk:L => L.a === a && L.n === n }; }, () => ({ h:"Make <b>half a million</b>.", chk:L => L.a === 5 && L.n === 5 }), () => ({ h:"Make a number with <b>seven</b> digits.", chk:L => L.n === 6 }), () => { const a = rnd(2, 9); return { h:`Make <b>${a * 10} thousand</b>.`, chk:L => L.a === a && L.n === 4 }; }],
    4:[L => { const f = pick(["tm", "pl", "mp", "bm"]), M = { a:rnd(2, 4), c:rnd(1, f === "bm" ? 4 : 9), n:rnd(2, 6) }, v = FF[f][2](M); return { h:`Make <b>${v}</b>.`, chk:Z => FF[Z.f][2](Z) === v }; }, () => ({ h:"Make <b>36</b> with brackets.", chk:Z => /tb|pb|bm/.test(Z.f) && FF[Z.f][2](Z) === 36 }), () => ({ h:`Find numbers where the <b>brackets make no difference</b>: ${H("a × n^2").replace("a", "a")} is the same as ${FFh("tb")}.`.replace(/<span class="nw eqn">.*?<\/span>(?= is the same)/, FFh("tm")), chk:Z => /tm|tb/.test(Z.f) && Z.a === 1 }), () => ({ h:"Make <b>100</b> with no brackets.", chk:Z => /tm|pl|mp/.test(Z.f) && FF[Z.f][2](Z) === 100 }), () => { const k = rnd(5, 12); return { h:`Make <b>${k * k}</b> as one large square.`, chk:Z => /tb|pb/.test(Z.f) && FF[Z.f][2](Z) === k * k }; }]
  };
  function newChal(L){ const P = CH[S.set.tab]; for(let i = 0; i < 60; i++){ const c = pick(P)(L); if(c && c.h && !(L.ch && L.ch.h === c.h) && !c.chk(L)) return c; } return null; }

  const bdStep = () => { const s = ST[S.step]; return s && s.bd && S.votes[s.id] == null && atRest() ? s : null; };
  function glide(A, ms){ topSig = ""; if(!reduceMotion){ S.lm = { A, t:0, ms }; S.run = { lm:true }; wake(); } draw(); }
  function onAct(act, v){
    if(act === "keys"){ playOn(String(v).split(",")); return; }
    const s = bdStep(); if((act === "bd" || act === "bdone") && s){ const d = bdOf(s.id), b = S.q.b, A = f0(s.st0); REST.clear(); if(act === "bd"){ d.v = clamp(d.v + +v, 1, b + 1); d.msg = ""; glide(A, 420); return; } if(d.v === b){ vote("done"); return; } d.msg = s.bd === "h" ? `It is ${b} across and ${d.v} up. That isn’t a square${d.v < b ? " yet" : ": there are too many rows"}.` : `It is ${b} across, ${b} up and ${d.v} back. That isn’t a cube${d.v < b ? " yet" : ": there are too many squares"}.`; topSig = ""; draw(); return; }
    if(!liveOn() || !isS(S.step, "live")) return; const t = S.set.tab, L = needLive(), A = liveSt(L); REST.clear(); S.lm = null;
    if(act === "chal") L.ch = newChal(L); else if(act === "ad") L.ad = !L.ad;
    else if(act === "b"){ L.b = clamp(L.b + +v, 2, t === 1 ? 11 : 10); L.n = Math.min(L.n, t === 1 ? topN(L.b) : topR(L.b)); }
    else if(act === "n") L.n = clamp(L.n + +v, t === 3 ? 0 : 1, t === 1 ? topN(L.b) : t === 2 ? topR(L.b) : 6);
    else if(act === "a") L.a = clamp(L.a + +v, 1, 9);
    else if(act === "ff"){ L.f = v; const m = ffLim(v); L.a = Math.min(L.a, m.a); L.c = Math.min(L.c, m.c); }
    else if(act.startsWith("v_")){ const z = act.slice(2); L[z] = clamp(L[z] + +v, 1, ffLim(L.f)[z]); }
    const B = liveSt(L); topSig = ""; if(!reduceMotion && JSON.stringify(A) !== JSON.stringify(B)){ S.lm = { A, t:0, ms:t === 1 || t === 2 && act === "n" ? 1200 : 620 }; S.run = { lm:true }; wake(); } draw();
  }
  let voteWas = {}; const runStep0 = runStep;
  onVote = function(id, v, first){
    const w = voteWas[id + qKey]; workFit = ""; voteWas = { [id + qKey]:v }; const s = ST[IDX[id]]; if(!s) return; topSig = ""; let st = null; if(first && s.st0) st = Object.assign({}, f0(s.st0));
    if(!reduceMotion && s.stV){ RV = { id, key:qKey, t:0, from:first ? null : w, st }; S.run = { rv:true }; wake(); } else RV = { id, key:qKey, t:1 };
  };
  runStep = function(dt){ if(S.run && S.run.lm){ if(!S.lm) return false; S.lm.t = Math.min(1, S.lm.t + dt / S.lm.ms); REST.clear(); if(S.lm.t >= 1){ S.lm = null; return false; } return true; } return runStep0(dt); };
  function onDraw(){ showStory(); }
  function dynText(){ return null; }

  /* ---------------- the calculator presses its own keys ---------------- */
  function whenCalc(f){ const fr = $("calcFrame"), go = () => { try { const w = fr.contentWindow; if(w && w.MMTCalc){ f(w); return true; } } catch(e){} return false; }; if(go()) return; let n = 0; const t = setInterval(() => { if(go() || ++n > 80) clearInterval(t); }, 100); }
  function playOn(keys){ if(!dockOk()){ const url = CALC_URL + "?play=" + Date.now() + "#keys=" + keys.join(","); let w = null; try { w = window.open(url, "mmtCalculator", "width=430,height=820,resizable=yes"); } catch(e){} if(!w) window.open(url, "_blank"); return; } if(!S.calc) setCalc(true); whenCalc(w => w.MMTCalc.play(keys, { clear:true })); }

  /* =====================================================================
     YOUR OWN
     ===================================================================== */
  return {
      reset(){ lastSvg = ""; REST.clear(); HOLD.clear(); },
      get $(){ return $; },
      get CB(){ return CB; },
      get CC(){ return CC; },
      get CH(){ return CH; },
      get CODE(){ return CODE; },
      get COL(){ return COL; },
      get DEFQ(){ return DEFQ; },
      get DN(){ return DN; },
      get DOT(){ return DOT; },
      get DX(){ return DX; },
      get DY(){ return DY; },
      get EQ(){ return EQ; },
      get F1(){ return F1; },
      get FF(){ return FF; },
      get FFh(){ return FFh; },
      get FIRST(){ return FIRST; },
      get FN(){ return FN; },
      get FONTS(){ return FONTS; },
      get FR(){ return FR; },
      get G(){ return G; },
      get GAPO(){ return GAPO; },
      get GR(){ return GR; },
      get H(){ return H; },
      get HC(){ return HC; },
      get HIDE(){ return HIDE; },
      get HOLD(){ return HOLD; },
      get IDX(){ return IDX; },
      get KC(){ return KC; },
      get KDC(){ return KDC; },
      get LASTR(){ return LASTR; },
      get LAYC(){ return LAYC; },
      get LG(){ return LG; },
      get LINE(){ return LINE; },
      get LM(){ return LM; },
      get LMIX(){ return LMIX; },
      get LV(){ return LV; },
      get M1(){ return M1; },
      get MAXD(){ return MAXD; },
      get MC(){ return MC; },
      get MINUS(){ return MINUS; },
      get MN(){ return MN; },
      get NB(){ return NB; },
      get NEED(){ return NEED; },
      get NM(){ return NM; },
      get NUM(){ return NUM; },
      get N_(){ return N_; },
      get O(){ return O; },
      get ORD(){ return ORD; },
      get OVS(){ return OVS; },
      get PAIRS(){ return PAIRS; },
      get PCN(){ return PCN; },
      get PN(){ return PN; },
      get PT(){ return PT; },
      get PU(){ return PU; },
      get PUT(){ return PUT; },
      get PWK(){ return PWK; },
      get RAD(){ return RAD; },
      get REST(){ return REST; },
      get RN(){ return RN; },
      get RNG(){ return RNG; },
      get RV(){ return RV; },
      get S(){ return S; },
      get SENT(){ return SENT; },
      get SET0(){ return SET0; },
      get SQ(){ return SQ; },
      get SQC(){ return SQC; },
      get ST(){ return ST; },
      get STOP(){ return STOP; },
      get STORE(){ return STORE; },
      get SZB(){ return SZB; },
      get TABS(){ return TABS; },
      get TAG(){ return TAG; },
      get TB(){ return TB; },
      get TENS(){ return TENS; },
      get TL(){ return TL; },
      get TW(){ return TW; },
      get T_(){ return T_; },
      get VF(){ return VF; },
      get V_(){ return V_; },
      get WHO(){ return WHO; },
      get WL(){ return WL; },
      get Yes(){ return Yes; },
      get absR(){ return absR; },
      get ad(){ return ad; },
      get addC(){ return addC; },
      get an(){ return an; },
      get asDec(){ return asDec; },
      get askD(){ return askD; },
      get askN(){ return askN; },
      get askOf(){ return askOf; },
      get atLev(){ return atLev; },
      get atRest(){ return atRest; },
      get atS(){ return atS; },
      get axS(){ return axS; },
      get barP(){ return barP; },
      get bdOf(){ return bdOf; },
      get bdStep(){ return bdStep; },
      get belong(){ return belong; },
      get blend(){ return blend; },
      get blkO(){ return blkO; },
      get boxAt(){ return boxAt; },
      get boxOf(){ return boxOf; },
      get boxR(){ return boxR; },
      get bs(){ return bs; },
      get bsL(){ return bsL; },
      get bsS(){ return bsS; },
      get buildAsk(){ return buildAsk; },
      get buildSteps(){ return buildSteps; },
      get calS(){ return calS; },
      get calledBack(){ return calledBack; },
      get cand(){ return cand; },
      get cap(){ return cap; },
      get capC(){ return capC; },
      get capS(){ return capS; },
      get cardFig(){ return cardFig; },
      get cardParts(){ return cardParts; },
      get cardSt(){ return cardSt; },
      get cardWrap(){ return cardWrap; },
      get chalB(){ return chalB; },
      get chip(){ return chip; },
      get chips(){ return chips; },
      get chipsOf(){ return chipsOf; },
      get cirIn(){ return cirIn; },
      get clamp(){ return clamp; },
      get cmpQ(){ return cmpQ; },
      get cmpS1(){ return cmpS1; },
      get cmpT(){ return cmpT; },
      get copO(){ return copO; },
      get cpE(){ return cpE; },
      get cpG(){ return cpG; },
      get cpS(){ return cpS; },
      get curId(){ return curId; },
      get curveS(){ return curveS; },
      get cvS(){ return cvS; },
      get dSeg(){ return dSeg; },
      get dashA(){ return dashA; },
      get decE(){ return decE; },
      get decOf(){ return decOf; },
      get decS(){ return decS; },
      get decT(){ return decT; },
      get declutter(){ return declutter; },
      get derive(){ return derive; },
      get disS(){ return disS; },
      get dist(){ return dist; },
      get doneS(){ return doneS; },
      get dotF(){ return dotF; },
      get dotH(){ return dotH; },
      get dotS(){ return dotS; },
      get dots(){ return dots; },
      get dpR(){ return dpR; },
      get draw(){ return draw; },
      get drawS(){ return drawS; },
      get dtS(){ return dtS; },
      get dynText(){ return dynText; },
      get ease(){ return ease; },
      get easeOf(){ return easeOf; },
      get eqC(){ return eqC; },
      get eqP(){ return eqP; },
      get eqQ(){ return eqQ; },
      get esc(){ return esc; },
      get exS3(){ return exS3; },
      get exact(){ return exact; },
      get exprS(){ return exprS; },
      get extC(){ return extC; },
      get f0(){ return f0; },
      get f1(){ return f1; },
      get fH(){ return fH; },
      get facs(){ return facs; },
      get ffHas(){ return ffHas; },
      get ffLim(){ return ffLim; },
      get ffP(){ return ffP; },
      get finS(){ return finS; },
      get firstLive(){ return firstLive; },
      get fitS(){ return fitS; },
      get fracS(){ return fracS; },
      get fracW(){ return fracW; },
      get frame(){ return frame; },
      get fxT(){ return fxT; },
      get gBtn(){ return gBtn; },
      get gc(){ return gc; },
      get gcBox(){ return gcBox; },
      get gcS(){ return gcS; },
      get gcd(){ return gcd; },
      get glide(){ return glide; },
      get gp(){ return gp; },
      get growQ(){ return growQ; },
      get growS(){ return growS; },
      get grows(){ return grows; },
      get grpC(){ return grpC; },
      get handDown(){ return handDown; },
      get hdlS(){ return hdlS; },
      get hex3(){ return hex3; },
      get hitB(){ return hitB; },
      get hsh(){ return hsh; },
      get idAt(){ return idAt; },
      get inp(){ return inp; },
      get isHex(){ return isHex; },
      get isInt(){ return isInt; },
      get isS(){ return isS; },
      get keyRow(){ return keyRow; },
      get keysH(){ return keysH; },
      get keysOf(){ return keysOf; },
      get kidC(){ return kidC; },
      get lastStep(){ return lastStep; },
      get lastSvg(){ return lastSvg; },
      get layC(){ return layC; },
      get layoutBoard(){ return layoutBoard; },
      get lcm(){ return lcm; },
      get leftM(){ return leftM; },
      get lerp(){ return lerp; },
      get lerp2(){ return lerp2; },
      get linS(){ return linS; },
      get lineNums(){ return lineNums; },
      get listAnd(){ return listAnd; },
      get liveAt(){ return liveAt; },
      get liveCard(){ return liveCard; },
      get liveD(){ return liveD; },
      get liveOn(){ return liveOn; },
      get liveSt(){ return liveSt; },
      get liveStory(){ return liveStory; },
      get lnS(){ return lnS; },
      get loW(){ return loW; },
      get low1(){ return low1; },
      get lw(){ return lw; },
      get makeQ(){ return makeQ; },
      get met(){ return met; },
      get miS(){ return miS; },
      get mini(){ return mini; },
      get miniC(){ return miniC; },
      get misS(){ return misS; },
      get mixAdd(){ return mixAdd; },
      get mixC(){ return mixC; },
      get mixK(){ return mixK; },
      get mixS4(){ return mixS4; },
      get mixV(){ return mixV; },
      get mixW(){ return mixW; },
      get mk1(){ return mk1; },
      get mk2(){ return mk2; },
      get mk3(){ return mk3; },
      get mk4(){ return mk4; },
      get money(){ return money; },
      get mxH(){ return mxH; },
      get n9(){ return n9; },
      get nS(){ return nS; },
      get nameP(){ return nameP; },
      get nameS3(){ return nameS3; },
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
      get noW(){ return noW; },
      get numV(){ return numV; },
      get nwS(){ return nwS; },
      get okQ(){ return okQ; },
      get okd(){ return okd; },
      get onAct(){ return onAct; },
      get onDraw(){ return onDraw; },
      get onLine(){ return onLine; },
      get onStepDone(){ return onStepDone; },
      get onVote(){ return onVote; },
      get oneC(){ return oneC; },
      get oneSq(){ return oneSq; },
      get oneText(){ return oneText; },
      get onlyW(){ return onlyW; },
      get optsL(){ return optsL; },
      get oth(){ return oth; },
      get outcomeOf(){ return outcomeOf; },
      get ovFor(){ return ovFor; },
      get ownAsk(){ return ownAsk; },
      get pN(){ return pN; },
      get packC(){ return packC; },
      get padB(){ return padB; },
      get panW(){ return panW; },
      get parO(){ return parO; },
      get parW(){ return parW; },
      get partN(){ return partN; },
      get partW(){ return partW; },
      get pctT(){ return pctT; },
      get pg(){ return pg; },
      get pgS(){ return pgS; },
      get pick(){ return pick; },
      get pickS(){ return pickS; },
      get pillS(){ return pillS; },
      get plS(){ return plS; },
      get plS4(){ return plS4; },
      get plain(){ return plain; },
      get playOn(){ return playOn; },
      get plotAt(){ return plotAt; },
      get pnl(){ return pnl; },
      get preS(){ return preS; },
      get putP(){ return putP; },
      get putS(){ return putS; },
      get putV(){ return putV; },
      get pvS(){ return pvS; },
      get pw(){ return pw; },
      get pwV(){ return pwV; },
      get qLine(){ return qLine; },
      get qSig(){ return qSig; },
      get r4Ask(){ return r4Ask; },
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
      get rightA(){ return rightA; },
      get rnd(){ return rnd; },
      get rodS(){ return rodS; },
      get roomK(){ return roomK; },
      get rowW(){ return rowW; },
      get rowsP(){ return rowsP; },
      get rs(){ return rs; },
      get rsF(){ return rsF; },
      get rsP(){ return rsP; },
      get rsS(){ return rsS; },
      get runStep(){ return runStep; },
      get rv(){ return rv; },
      get sQ(){ return sQ; },
      get save(){ return save; },
      get sayIt(){ return sayIt; },
      get sceneAt(){ return sceneAt; },
      get sceneRaw(){ return sceneRaw; },
      get seg(){ return seg; },
      get seg2(){ return seg2; },
      get setChips(){ return setChips; },
      get setTab(){ return setTab; },
      get shW(){ return shW; },
      get shapeS(){ return shapeS; },
      get showStory(){ return showStory; },
      get shpC(){ return shpC; },
      get shpO(){ return shpO; },
      get shufBy(){ return shufBy; },
      get shuffle(){ return shuffle; },
      get signed(){ return signed; },
      get sizO(){ return sizO; },
      get spS(){ return spS; },
      get spanO(){ return spanO; },
      get sqA(){ return sqA; },
      get sqF(){ return sqF; },
      get sqLab(){ return sqLab; },
      get sqS(){ return sqS; },
      get stR(){ return stR; },
      get stSig(){ return stSig; },
      get stackS(){ return stackS; },
      get stepr(){ return stepr; },
      get steps1(){ return steps1; },
      get steps2(){ return steps2; },
      get steps3(){ return steps3; },
      get steps4(){ return steps4; },
      get stepsFor(){ return stepsFor; },
      get stopLive(){ return stopLive; },
      get sumS(){ return sumS; },
      get swapC(){ return swapC; },
      get tabX(){ return tabX; },
      get tc(){ return tc; },
      get tenS(){ return tenS; },
      get tierO(){ return tierO; },
      get tile(){ return tile; },
      get tiles(){ return tiles; },
      get tilesO(){ return tilesO; },
      get timesS(){ return timesS; },
      get tipOf(){ return tipOf; },
      get tkW(){ return tkW; },
      get tmS(){ return tmS; },
      get tms(){ return tms; },
      get tn(){ return tn; },
      get tog(){ return tog; },
      get toks(){ return toks; },
      get told(){ return told; },
      get topHs(){ return topHs; },
      get topN(){ return topN; },
      get topR(){ return topR; },
      get topRes(){ return topRes; },
      get topSig(){ return topSig; },
      get tsp(){ return tsp; },
      get txS(){ return txS; },
      get txW(){ return txW; },
      get unB(){ return unB; },
      get uni(){ return uni; },
      get unit2(){ return unit2; },
      get until(){ return until; },
      get verdict(){ return verdict; },
      get voteWas(){ return voteWas; },
      get vs(){ return vs; },
      get vsay(){ return vsay; },
      get wN(){ return wN; },
      get wake(){ return wake; },
      get waysS(){ return waysS; },
      get whenCalc(){ return whenCalc; },
      get wholeS(){ return wholeS; },
      get zmE(){ return zmE; },
      get zmG(){ return zmG; },
      get zmR(){ return zmR; },
      get zmS(){ return zmS; }
  };
})(HOOK);
ENG.mo = (function(HOOK){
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
     WHAT IS IT MADE OF?: settings
     ===================================================================== */
  const STORE = "mmt.madeOf.v1";
  const TABS = [1, 2, 3, 4];
  const vdt = (id, words, ok) => { const v = S.votes[id]; return v == null || !words[v] ? "" : ` You said ${words[v]}${v === ok ? ", and that is right." : ". Look again."}`; };
  const TAG = { 1:"Does it go in?", 2:"Break it down", 3:"Read it", 4:"Square or cube?" };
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


  /* ================= relate/sqline.js: a square on the number line (Stage 4 Equations, 28 December 2026) =================
     After parts.js. x is a place on the line. The square stands on the stretch between 0 and x, so its side is how far x is from 0 and its area is x². Both are true to scale.
     Every picture is a state, and is drawn on its way from one state to another: f(sp, b, A, B, t, o).
       sqS  { m:"sq", R, mx, x, al, sl, hd, two, pts, gh, tg }   R: the line goes from −R to R (or lo, hi) · mx the longest side there has to be room for · x where the square is (null: none) · al its area, as words · sl its side
              hd: x can be dragged (G.sl is then the line under the hand) · two:[−3, 3] a square on each side · pts:[{ x, lab, no }] answers under the line · gh:[{ s, lab, at }] dashed squares · tg:{ s, lab } a square of a wanted area
       zmS  { m:"zm", c, rows:[[0, 5], [3, 4], [3.1, 3.2]], n, x, tr, sg, tg, hf, sq }   closing in on a root: one line under another, x below each line and x² above it · n how many rows there will be · tr places tried on the last row
              xq the square of x on the first line · sg:[a, b] the part it is in · tg the wanted area's mark, on every row · hf the halfway mark · sq squares on the first line · nm its name
       cpS  { m:"cp", a, d, lab, tot, one }   a equal squares (or a part 1/d of one) with their area, and one of them picked out · miniC(kind, a) small pictures to choose from
       cvS  { m:"cv", c, R }   the areas stood up side by side: their tops make a curve, and a flat line at c meets it twice, once or never */
  const n9 = v => Math.round(v * 1e9) / 1e9, sqA = v => n9(v * v), nS = v => vs(v, 9), SQC = { f:"#ede9fe", s:"#7c3aed", k:"#5b21b6", t:"#fce7f3", ts:"#db2777", tk:"#9d174d", g:"#dcfce7", gs:"#16a34a", gk:"#14532d" };
  /* pieces with keys: what is in both pictures stays, the rest fades */
  function mixK(sp, A, B, t, op){ const sg = E => JSON.stringify(E.map(s => [s.svg, s.h, s.x, s.y, s.list, s.c])); op = op == null ? 1 : op; Object.keys(A).forEach(k => { if(t < 1 && (!B[k] || sg(A[k]) !== sg(B[k]))) A[k].forEach(s => sp.push(Object.assign({}, s, { k:s.k + "~", o:(s.o == null ? 1 : s.o) * op * (1 - seg(t, 0, .45)), hide:null }))); }); Object.keys(B).forEach(k => { const same = t >= 1 || A[k] && sg(A[k]) === sg(B[k]); B[k].forEach(s => sp.push(Object.assign({}, s, { o:(s.o == null ? 1 : s.o) * op * (same ? 1 : seg(t, .45, 1)) }))); }); }
  const boxR = (x, y, w, h, f, c, sw, d, rx) => `<rect x="${f1(x)}" y="${f1(y)}" width="${f1(Math.max(0, w))}" height="${f1(Math.max(0, h))}" fill="${f}" stroke="${c}" stroke-width="${sw}"${d ? ` stroke-dasharray="${d}"` : ""}${rx ? ` rx="${rx}"` : ""}/>`;
  const pillS = (k, x, y, h, fs, f, s, c, o) => { const p = txS(k, x, y, h, Object.assign({ fs, bg:f, bc:s, c, fix:true, own:true, z:4 }, o || {})), b = boxOf(p); p.hide = { x0:b.x0 - 5, x1:b.x1 + 5, y0:b.y0, y1:b.y1 }; return p; };

  function sqF(b, M){
    const u = G.u, lo = M.lo == null ? -M.R : M.lo, hi = M.hi == null ? M.R : M.hi, bot = u * 3.6, top = u * 1.7, U = Math.min((b.w - u * 1.4) / (hi - lo), (b.h - bot - top) / M.mx), w = U * (hi - lo), x0 = b.x + (b.w - w) / 2, y = b.y + b.h - bot - Math.max(0, b.h - bot - top - M.mx * U) * .45;
    return { U, lo, hi, y, x0, x1:x0 + w, X:v => x0 + (v - lo) * U, V:x => lo + (x - x0) / U };
  }
  /* the square itself, with its unit squares */
  function oneSq(F, x, f, c, k, dash){
    const s = Math.abs(x) * F.U, X0 = F.X(0), l = x < 0 ? X0 - s : X0; if(s < .6) return "";
    let g = ""; if(F.U > 5 && !dash) for(let i = 1; i < Math.abs(x) - 1e-9; i++){ const q = i * F.U, xx = x < 0 ? X0 - q : X0 + q; g += `M${f1(xx)} ${f1(F.y)}V${f1(F.y - s)}M${f1(l)} ${f1(F.y - q)}H${f1(l + s)}`; }
    return boxR(l, F.y - s, s, s, f, c, dash ? 2 : 2.6, dash) + (g ? `<path d="${g}" stroke="${c}" stroke-opacity=".34" stroke-width="1.2" fill="none"/>` : "");
  }
  function sqLab(sp, key, F, x, al, col, op, small, pair){
    if(!al || op < .02) return; const u = G.u, s = Math.abs(x) * F.U, cx = F.X(x / 2), num = al.replace(/^area /, ""), fit = w => s > w + u * .7; let fs = Math.min(u * (small ? 1.15 : 1.4), 30), h = al; if(!fit(txW(h, fs)) || s < fs * 1.5) h = num;
    const ins = fit(txW(h, fs)) && s > fs * 1.5; if(!ins) h = al; const sd = pair && !ins && txW(h, u * 1.05) > s - 2; sp.push(txS(key, sd ? F.X(0) + (x < 0 ? -4 : 4) : cx, ins ? F.y - s / 2 + fs * .34 : F.y - s - u * .55, h, { fs:ins ? fs : u * 1.05, c:col, a:sd ? x < 0 ? "end" : "start" : "middle", fix:true, own:true, z:3, o:op, halo:!ins }));
  }
  function lineNums(F, fs, sm){ const w = Math.max(txW(nS(Math.ceil(F.lo)), fs), txW(nS(Math.floor(F.hi)), fs)) + 7, st = [1, 2, 5, 10, 20, 50].find(z => z * F.U > w) || 100, L = []; let s = ""; for(let i = Math.ceil(F.lo); i <= F.hi + 1e-9; i++){ const x = F.X(i), big = i % st === 0; s += `<path d="M${f1(x)} ${f1(F.y - (i === 0 ? G.u * .75 : G.u * .3))}V${f1(F.y + (i === 0 ? G.u * .75 : big ? G.u * .42 : G.u * .25))}" stroke="${i === 0 ? COL.ink : COL.line}" stroke-width="${i === 0 ? 3 : 1.8}"/>`; if(big) L.push({ x, y:F.y + G.u * 1.72, h:nS(i), a:"middle" }); if(sm && F.U * sm > 7) for(let j = sm; j < 1 - 1e-9; j += sm) if(i + j < F.hi) s += `<path d="M${f1(F.X(i + j))} ${f1(F.y)}V${f1(F.y + G.u * .2)}" stroke="${COL.soft}" stroke-width="1.3"/>`; } return [s, L]; }
  function sqS(sp, b, A, B, t, o){
    o = o || {}; const op = o.o == null ? 1 : o.o, u = G.u, mv = (k, d) => A[k] == null && B[k] == null ? d : lerp(A[k] == null ? B[k] : A[k], B[k] == null ? A[k] : B[k], t), M = { R:mv("R", 5), mx:mv("mx", 5) }; if(A.lo != null || B.lo != null) Object.assign(M, { lo:mv("lo", 0), hi:mv("hi", 5) }); const F = sqF(b, M), ky = o.key || "";
    const [ln, L] = lineNums(F, u * .95, B.sm); sp.push(rawS(ky + "sqL", `<path d="M${f1(F.x0 - u * .5)} ${f1(F.y)}H${f1(F.x1 + u * .5)}" stroke="${COL.line}" stroke-width="3" stroke-linecap="round"/>${ln}`, { z:2, o:op }), { t:"nums", k:ky + "sqN", list:L, fs:u * .95, o:op, z:1 });
    const parts_ = S1 => { const E = {}; (S1.gh || []).forEach((g, i) => { const s = g.s * F.U, sm = i === 0; E["g" + r6(g.s)] = [rawS(ky + "gh" + r6(g.s), oneSq(F, g.s, "none", COL.soft, 0, "7 5"), { z:1 }), txS(ky + "gl" + r6(g.s), sm ? F.X(0) + u * .55 : F.X(g.s), sm ? F.y - u * .75 : F.y - s - u * .5, g.lab, { fs:u * 1.05, c:"#475569", a:sm ? "start" : "end", fix:true, own:true, z:3 })]; });
      if(S1.tg){ const g = S1.tg, q = []; sqLab(q, ky + "tgl", F, g.s, g.lab, SQC.tk, 1); E.tg = [rawS(ky + "tg", oneSq(F, g.s, SQC.t, SQC.ts, 0), { z:0 })].concat(q); }
      if(S1.two) S1.two.forEach(v => { const q = []; sqLab(q, ky + "twl" + (v < 0 ? "n" : "p"), F, v, S1.al2, SQC.gk, 1, false, S1.two.length > 1); E["w" + r6(v)] = [rawS(ky + "tw" + (v < 0 ? "n" : "p"), oneSq(F, v, SQC.g, SQC.gs, 0), { z:0 })].concat(q); });
      const P = S1.pts || [], close = P.length > 1 && F.X(P[1].x) - F.X(P[0].x) < txW(P[0].lab, u * 1.05) / 2 + txW(P[1].lab, u * 1.05) / 2 + u * 1.3; P.forEach((p, i) => { const x = F.X(p.x), no = p.no, dx = close ? (i ? 1 : -1) * (txW(p.lab, u * 1.05) / 2 + u * .5 - Math.min(u, Math.abs(p.x) * F.U)) : 0; E["p" + r6(p.x) + p.lab + (no ? "n" : "")] = [no ? rawS(ky + "pd" + i, `<path d="M${f1(x - u * .42)} ${f1(F.y - u * .42)}l${f1(u * .84)} ${f1(u * .84)}m0 ${f1(-u * .84)}l${f1(-u * .84)} ${f1(u * .84)}" stroke="#dc2626" stroke-width="3.4" stroke-linecap="round"/>`, { z:3 }) : dotS(ky + "pd" + i, [x, F.y], COL.ans, u * .42, { z:3 }), pillS(ky + "pl" + i, (w => clamp(x + dx, b.x + w, b.x + b.w - w))(txW(p.lab, u * 1.05) / 2 + u * .4), F.y + u * 2, p.lab, u * 1.05, no ? "#f1f5f9" : "#dcfce7", no ? "#cbd5e1" : "#86efac", no ? "#64748b" : "#14532d")]; });
      if(S1.say) E.say = [txS(ky + "say", b.x + b.w / 2, b.y + u * 1.25, S1.say, { cls:"ui", fs:u * 1.02, c:COL.muted, fix:true, own:true, z:3 })];
      return E; };
    mixK(sp, A === B ? {} : parts_(A), parts_(B), A === B ? 1 : t, op);
    /* the square at x: it slides from one place to the other, and its numbers are only there when it is still */
    const xa = A.x == null ? B.x : A.x, xb = B.x == null ? A.x : B.x; if(xb != null){
      const x = lerp(xa, xb, t), qa = A.x == null ? seg(t, .3, .9) : B.x == null ? 1 - seg(t, .1, .7) : 1, go = Math.abs(xa - xb) > 1e-9, la = go ? 1 - seg(t, 0, .15) : 1, lb = go ? seg(t, .85, 1) : 1; sp.push(rawS(ky + "sq", oneSq(F, x, SQC.f, SQC.s, 0), { z:0, o:op * qa }));
      const lab = (M1, xx, q, z) => { if(q < .02) return; sqLab(sp, ky + "sqA" + z, F, xx, M1.al, SQC.k, op * q * qa); if(M1.sl && Math.abs(xx) * F.U > u * 1.5) sp.push(txS(ky + "sqS" + z, F.X(xx) + (xx < 0 ? -1 : 1) * u * .5, F.y - Math.abs(xx) * F.U / 2 + u * .35, M1.sl, { fs:u * 1.05, c:SQC.k, a:xx < 0 ? "end" : "start", fix:true, own:true, z:3, o:op * q * qa })); if(M1.xl !== false) { const h = M1.xl || `~x~ = ${nS(xx)}`, w = txW(h, u * 1.05) / 2 + u * .4, px = clamp(F.X(xx), b.x + w, b.x + b.w - w), low = (M1.pts || []).some(p => Math.abs(F.X(p.x) - px) < w + txW(p.lab, u * 1.05) / 2 + u * .5); sp.push(pillS(ky + "sqX" + z, px, F.y + u * (low ? 3.2 : 1.86), h, u * 1.05, "#f5f3ff", "#c4b5fd", SQC.k, { o:op * q * qa })); } };
      if(!go) { const same = A.al === B.al && A.sl === B.sl; if(same || t >= 1) lab(B, xb, 1, ""); else { lab(A, xa, 1 - seg(t, 0, .5), "a"); lab(B, xb, seg(t, .5, 1), ""); } } else { lab(A, xa, la, "a"); lab(B, xb, lb, ""); }
      if(B.hd && t >= 1){ sp.push(hdlS(ky + "sqH", [F.X(xb), F.y], COL.live, u * .56)); } else sp.push(dotS(ky + "sqD", [F.X(x), F.y], SQC.s, u * .42, { o:op * qa, z:4 }));
    }
    if(B.hd && t >= 1 && op === 1) G.sl = { F, y:F.y, x:xb, h:Math.abs(xb) * F.U };
    return F;
  }

  /* ---------------- closing in: rows of lines, each one ten times closer ---------------- */
  const dpR = r => { const w = r[1] - r[0]; return w > 1.5 ? 0 : w > .5 ? 1 : w > .05 ? 2 : w > .005 ? 3 : 4; }, stR = r => { const w = r[1] - r[0]; return w > 1.5 ? 1 : n9(w / 10); }, fxT = (v, r) => { const d = dpR(r), s = Math.abs(v).toFixed(d); return (v < 0 ? MINUS : "") + (Math.abs(v - r[0]) < 1e-9 || Math.abs(v - r[1]) < 1e-9 ? String(+s) : s); };
  function zmG(b, M){
    const u = G.u, n = M.rows.length, big = M.sq ? b.h * (n > 2 ? .3 : n > 1 ? .42 : .64) : 0, rh = (b.h - big) / n, mL = u * 3.7, mR = u * 1.7, x0 = b.x + mL, x1 = b.x + b.w - mR;
    return M.rows.map((r, i) => { let X0 = x0, X1 = x1; const y = b.y + big + rh * i + (i === 0 && M.sq ? Math.min(rh - u * 2.1, u * (n > 1 ? 1.4 : 2)) : Math.min(rh - u * 2.1, Math.max(u * 3.7, rh * .6))); if(i === 0 && M.sq){ const U = Math.min((x1 - x0) / (r[1] - r[0]), (y - b.y - u * 1.9) / Math.sqrt(M.c) * (Math.sqrt(M.c) / Math.max(Math.sqrt(M.c), M.gm || 0))), w = U * (r[1] - r[0]); X0 = x0 + (x1 - x0 - w) / 2; X1 = X0 + w; } return { r, i, y, x0:X0, x1:X1, U:(X1 - X0) / (r[1] - r[0]), X:v => X0 + (v - r[0]) / (r[1] - r[0]) * (X1 - X0), V:x => r[0] + (x - X0) / (X1 - X0) * (r[1] - r[0]) }; });
  }
  const zmR = f => Object.assign(f, { U:(f.x1 - f.x0) / (f.r[1] - f.r[0]), X:v => f.x0 + (v - f.r[0]) / (f.r[1] - f.r[0]) * (f.x1 - f.x0), V:x => f.r[0] + (x - f.x0) / (f.x1 - f.x0) * (f.r[1] - f.r[0]) });
  function zmE(b, M, F){
    F = F || zmG(b, M); const u = G.u, E = {}, rt = (M.neg ? -1 : 1) * Math.sqrt(M.c), fs = u * .92, cA = v => sqA(v) < M.c ? "#1d4ed8" : sqA(v) > M.c ? "#c2410c" : COL.ans;
    F.forEach((f, i) => {
      const last = i === F.length - 1, st = stR(f.r), N = Math.round((f.r[1] - f.r[0]) / st), px = f.U * st, wL = Math.max(...[f.r[0], f.r[1]].map(v => txW(fxT(v + (dpR(f.r) ? st : 0), f.r), fs))) + 5, every = px > wL ? 1 : px * 2 > wL ? 2 : 5; let s = `<path d="M${f1(f.x0 - u * .35)} ${f1(f.y)}H${f1(f.x1 + u * .35)}" stroke="${COL.line}" stroke-width="3" stroke-linecap="round"/>`; const L = [];
      for(let j = 0; j <= N; j++){ const v = n9(f.r[0] + j * st), x = f.X(v), e = j === 0 || j === N || v === 0; s += `<path d="M${f1(x)} ${f1(f.y - u * (e ? .5 : .28))}V${f1(f.y + u * (e ? .5 : .28))}" stroke="${e ? COL.line : COL.soft}" stroke-width="${e ? 2.6 : 1.6}"/>`; if(j % every === 0 && (N - j >= every || j === N) || j === N) L.push({ x, y:f.y + u * 1.55, h:fxT(v, f.r), a:"middle" }); }
      E["r" + i] = [rawS("zr" + i, s, { z:2 }), { t:"nums", k:"zn" + i, list:L, fs, z:1, x:f.x0 }, txS("zx" + i, i === 0 && M.sq ? f.x0 - u * 1.1 : b.x + u * 1.6, f.y + u * 1.55, "~x~", { fs:u * 1.02, c:COL.times, a:"end", fix:true, own:true, z:3 }), ...(i === 0 && M.sq ? [] : [txS("zA" + i, b.x + u * 1.9, f.y - u * .95, "~x~^{2}", { fs:u * 1.02, c:COL.tealD, a:"end", fix:true, own:true, z:3 })])];
      /* the areas above the line: the two ends, and every place that was tried */
      const T = i === 0 && M.sq ? [] : [...new Set([f.r[0], f.r[1]].concat(last ? (M.tr || []).concat(M.x == null ? [] : [M.x], M.sg || []) : F[i + 1] ? F[i + 1].r : []).map(n9))].filter(v => !(last && M.hf === v) && v >= f.r[0] - 1e-9 && v <= f.r[1] + 1e-9).sort((a, c) => a - c); let pv = -1e9, up = 0;
      T.forEach(v => { const h = nS(sqA(v)), w = txW(h, fs), sd = last && M.sg ? v === n9(M.sg[0]) ? -1 : v === n9(M.sg[1]) ? 1 : 0 : last && M.tg && Math.abs(f.X(v) - f.X(rt)) < w / 2 + 5 ? Math.sign(v - rt) : 0, x = f.X(v) + sd * (w / 2 - u * .25); if(x - w / 2 < pv + 5){ up = up ? 0 : 1; } else up = 0; if(!up) pv = x + w / 2; if(up && last && M.hf != null) return; E["a" + i + "_" + v + (up ? "u" : "")] = [txS("za" + i + "_" + v, x, f.y - u * (.95 + up * 1.1), h, { fs, c:cA(v), fix:true, own:true, z:3 })].concat(up ? [rawS("zq" + i + "_" + v, `<path d="M${f1(x)} ${f1(f.y - u * 1.9)}V${f1(f.y - u * .5)}" stroke="#cbd5e1" stroke-width="1.2"/>`, { z:0 })] : []); });
      const sg = last ? M.sg : F[i + 1] && F[i + 1].r; if(sg) E["s" + i + "_" + sg[0] + "_" + sg[1]] = [rawS("zs" + i, `<path d="M${f1(f.X(sg[0]))} ${f1(f.y)}H${f1(f.X(sg[1]))}" stroke="${SQC.ts}" stroke-opacity=".5" stroke-width="${f1(u * .62)}"/>`, { z:1 })];
      if(!last){ const g = F[i + 1], a = f.X(g.r[0]), c = f.X(g.r[1]), y1 = f.y + u * 2, y2 = g.y - u * 2.1; if(y2 > y1 + 3) E["z" + i] = [rawS("zz" + i, `<path d="M${f1(a)} ${f1(y1)}L${f1(g.x0)} ${f1(y2)}H${f1(g.x1)}L${f1(c)} ${f1(y1)}Z" fill="${SQC.ts}" fill-opacity=".07"/><path d="M${f1(a)} ${f1(y1)}L${f1(g.x0)} ${f1(y2)}M${f1(c)} ${f1(y1)}L${f1(g.x1)} ${f1(y2)}" stroke="${SQC.ts}" stroke-opacity=".45" stroke-width="1.6" stroke-dasharray="5 5" fill="none"/>`, { z:0 })]; }
      if(M.tg && rt >= f.r[0] - 1e-9 && rt <= f.r[1] + 1e-9 && !(i === 0 && M.sq)){ const x = f.X(rt), h = M.nm && last ? M.nm : null; E["t" + i + (h || "")] = [rawS("zt" + i, `<path d="M${f1(x)} ${f1(f.y - u * 2.75)}V${f1(f.y + u * .55)}" stroke="${SQC.ts}" stroke-width="2.8"/>`, { z:3 }), pillS("zp" + i, clamp(x, f.x0, f.x1), f.y - u * 3, nS(M.c), u * .98, SQC.t, "#f9a8d4", SQC.tk)].concat(h ? [pillS("zh" + i, x, f.y + u * 1.72, h, u * 1.02, SQC.t, "#f9a8d4", SQC.tk)] : []); }
      if(last && M.hf != null){ const x = f.X(M.hf), h = nS(sqA(M.hf)); E["h" + i] = [rawS("zf" + i, `<path d="M${f1(x)} ${f1(f.y - u * 1.75)}V${f1(f.y + u * .7)}" stroke="${COL.times}" stroke-width="2.6" stroke-dasharray="4 3"/>`, { z:3 }), pillS("zg" + i, x, f.y - u * 2.02, h, u * .92, "#f5f3ff", "#c4b5fd", SQC.k), pillS("zk" + i, x, f.y + u * 1.62, nS(M.hf), u * .92, "#f5f3ff", "#c4b5fd", SQC.k)]; }
      if(last && M.mk) M.mk.forEach((v, j) => { E["m" + v] = [dotS("zm" + j, [f.X(v), f.y], COL.times, u * .36, { z:3 })]; });
      if(last && M.x != null){ const x = f.X(M.x); E["x"] = [M.hd ? hdlS("zH", [x, f.y], COL.live, u * .52) : dotS("zD", [x, f.y], SQC.s, u * .4, { z:4 }), pillS("zX", x, f.y + u * 1.62, fxT(M.x, f.r), u * .98, "#f5f3ff", "#c4b5fd", SQC.k)]; if(M.hd) G.sl = { F:f, y:f.y, x:M.x, h:0 }; }
      if(i === 0 && M.sq && M.xq && M.x != null && !(M.tq && M.x === 0)){ const S0 = Object.assign({}, f, { lo:f.r[0], hi:f.r[1] }), q = []; sqLab(q, "zXl", S0, M.x, `area ${nS(sqA(M.x))}`, SQC.k, 1); E.xq = [rawS("zXq", oneSq(S0, M.x, SQC.f, SQC.s, 0), { z:0 })].concat(q); }
      if(i === 0 && M.sq){ const S0 = Object.assign({}, f, { lo:f.r[0], hi:f.r[1] }), q = []; (M.gh || []).forEach((g, j) => { E["g" + g.s] = [rawS("zgh" + j, oneSq(S0, g.s, "none", COL.soft, 0, "7 5"), { z:1 }), j === 0 ? txS("zgl0", S0.X(0) + u * .45, f.y - u * .55, g.lab, { fs, c:"#475569", a:"start", fix:true, own:true, z:3 }) : txS("zgl1", S0.X(g.s) + u * .4, f.y - g.s * S0.U + u * .75, g.lab, { fs, c:"#475569", a:"start", fix:true, own:true, z:3 })]; }); if(M.tq && M.xq && M.x != null) E.tq = [rawS("ztq", oneSq(S0, Math.sqrt(M.c), "none", SQC.ts, 0, "7 5"), { z:1 })]; else if(M.tq){ sqLab(q, "zql", S0, Math.sqrt(M.c), `area ${nS(M.c)}`, SQC.tk, 1, true); E.tq = [rawS("ztq", oneSq(S0, Math.sqrt(M.c), SQC.t, SQC.ts, 0), { z:0 })].concat(q); } }
    });
    return E;
  }
  /* the rows that are in both pictures glide to their new places */
  function zmS(sp, b, A, B, t, o){
    if(A === B || t >= 1){ mixK(sp, {}, zmE(b, B), 1, o && o.o); return; }
    const FA = zmG(b, A), FB = zmG(b, B), mix = (P, Q) => P.map((f, i) => { const g = Q[i]; if(!g || g.r[0] !== f.r[0] || g.r[1] !== f.r[1]) return f; const [a, c] = P === FA ? [f, g] : [g, f]; return zmR(Object.assign({}, f, { y:lerp(a.y, c.y, t), x0:lerp(a.x0, c.x0, t), x1:lerp(a.x1, c.x1, t) })); }); mixK(sp, zmE(b, Object.assign({}, A, { hd:false }), mix(FA, FB)), zmE(b, B, mix(FB, FA)), t, o && o.o);
  }

  /* ---------------- equal squares ---------------- */
  function cpG(b, M){ const u = G.u, d = M.d || 0, n = d ? 1 : M.a, cols = n <= 5 ? n : Math.ceil(n / 2), rows = n <= 5 ? 1 : 2, s = Math.min((b.w - u * 2) / (cols * 1.1), (b.h - u * 6.4) / (rows * 1.1), u * (d ? 15 : 9.5)), g = s * .1, w = cols * s + (cols - 1) * g, h = rows * s + (rows - 1) * g, x0 = b.x + (b.w - w) / 2, y0 = b.y + u * 3.2 + Math.max(0, (b.h - u * 6.4 - h) / 2); return { s, g, w, h, x0, y0, n, d, P:Array.from({ length:n }, (_, i) => [x0 + (i % cols) * (s + g), y0 + Math.floor(i / cols) * (s + g)]) }; }
  function cpE(b, M){
    const u = G.u, g = cpG(b, M), E = {}, fs = Math.min(u * 1.7, g.s * .34);
    if(g.d){ const w = g.s / g.d, all = M.one, [x, y] = g.P[0]; E["d" + (all ? 1 : 0)] = [rawS("cd", boxR(x, y, g.s, g.s, all ? SQC.f : "#fff", SQC.s, 2.6, all ? "" : "7 5") + boxR(x, y, w, g.s, SQC.f, SQC.s, 2.6) + Array.from({ length:g.d - 1 }, (_, i) => `<path d="M${f1(x + w * (i + 1))} ${f1(y)}V${f1(y + g.s)}" stroke="${SQC.s}" stroke-opacity=".5" stroke-width="1.6" stroke-dasharray="6 5"/>`).join(""), { z:1 }), all ? txS("cl", x + g.s / 2, y + g.s / 2 + fs * .35, M.lab, { fs, c:SQC.k, fix:true, own:true, z:3, bg:"#ede9fe" }) : txS("cl", x + w / 2, y + g.s / 2 + fs * .35, M.lab, { fs:Math.min(fs, w * .5), c:SQC.k, fix:true, own:true, z:3 })]; }
    else g.P.forEach(([x, y], i) => { const off = M.one && i > 0; E["c" + i + (off ? "o" : "") + M.lab] = [rawS("cq" + i, boxR(x, y, g.s, g.s, off ? "#f8fafc" : SQC.f, off ? COL.faint : SQC.s, off ? 2 : 2.6, off ? "6 5" : ""), { z:1 }), txS("ct" + i, x + g.s / 2, y + g.s / 2 + fs * .35, M.lab, { fs, c:off ? COL.soft : SQC.k, fix:true, own:true, z:3, halo:false })]; });
    if(M.tot){ const y = g.y0 - u * .75, x0 = g.x0, x1 = g.d && !M.one ? g.x0 + g.s / g.d : g.x0 + (M.one && !g.d ? g.s : g.w); E["t" + M.tot + (M.one ? 1 : 0)] = [rawS("cb", `<path d="M${f1(x0)} ${f1(y + u * .4)}V${f1(y)}H${f1(x1)}V${f1(y + u * .4)}" stroke="${COL.soft}" stroke-width="2.2" fill="none"/>`, { z:1 }), txS("cT", Math.max((x0 + x1) / 2, b.x + txW(M.tot, u * 1.25) / 2 + 4), y - u * .55, M.tot, { fs:u * 1.25, c:COL.ink, fix:true, own:true, z:3 })]; }
    if(M.cap) E["k" + M.cap] = [txS("cC", b.x + b.w / 2, g.y0 + g.h + u * 1.9, M.cap, { cls:"ui", fs:u * 1.02, c:COL.muted, fix:true, own:true, z:3 })];
    return E;
  }
  const cpS = (sp, b, A, B, t, o) => mixK(sp, A === B || t >= 1 ? {} : cpE(b, A), cpE(b, B), A === B ? 1 : t, o && o.o);
  /* small ones to choose from: n equal squares, one square n times as wide, a strip n wide and x high, part of a square */
  function miniC(kind, n, w, h){
    w = w || 210; h = h || 74; const c = SQC.s, T = (x, y, s, fs) => `<text x="${f1(x)}" y="${f1(y)}" font-size="${fs}" text-anchor="middle" style="font-family:var(--mathFont);font-weight:700" fill="${SQC.k}">${s}</text>`, x2 = `<tspan font-style="italic">x</tspan><tspan dy="-.42em" font-size=".66em">2</tspan>`, xi = `<tspan font-style="italic">x</tspan>`; let s = "";
    if(kind === "sqs"){ const a = Math.min(h * .62, (w - 12) / (n * 1.14)), W = n * a * 1.14 - a * .14, x0 = (w - W) / 2, y = (h - a) / 2; for(let i = 0; i < n; i++) s += boxR(x0 + i * a * 1.14, y, a, a, SQC.f, c, 2) + (a > 17 ? T(x0 + i * a * 1.14 + a / 2, y + a / 2 + 5, x2, Math.min(16, a * .52).toFixed(1)) : ""); }
    else if(kind === "big"){ const a = h * .8, x = (w - a) / 2, y = h * .06; s += boxR(x, y, a, a, SQC.f, c, 2); for(let i = 1; i < n; i++) s += `<path d="M${f1(x + a * i / n)} ${f1(y)}V${f1(y + a)}M${f1(x)} ${f1(y + a * i / n)}H${f1(x + a)}" stroke="${c}" stroke-opacity=".4" stroke-width="1.2"/>`; s += T(x + a / 2, h - 1, n + xi, 13) + T(x + a + 14, y + a / 2 + 4, n + xi, 13); }
    else if(kind === "strip"){ const W = Math.min(w * .7, 26 * n), a = h * .2, x = (w - W) / 2, y = h * .32; s += boxR(x, y, W, a, SQC.f, c, 2); for(let i = 1; i < n; i++) s += `<path d="M${f1(x + W * i / n)} ${f1(y)}V${f1(y + a)}" stroke="${c}" stroke-opacity=".4" stroke-width="1.2"/>`; for(let i = 0; i < n; i++) s += T(x + W * (i + .5) / n, y + a + 15, xi, 14); s += T(x - 10, y + a / 2 + 5, "1", 13); }
    else if(kind === "part"){ const a = h * .8, x = (w - a) / 2, y = h * .06; s += boxR(x, y, a, a, "#fff", c, 1.8, "5 4") + boxR(x, y, a / n, a, SQC.f, c, 2) + T(x + a / 2, h - 1, xi, 14) + T(x + a + 9, y + a / 2 + 4, xi, 14); }
    else { const a = h * .8, x = (w - a) / 2, y = h * .06; s += boxR(x, y, a, a, "#fff", c, 1.8, "5 4") + boxR(x, y + a - a / n, a / n, a / n, SQC.f, c, 2) + T(x + a / 2, h - 1, xi, 14) + T(x + a + 9, y + a / 2 + 4, xi, 14); }
    return `<svg viewBox="0 0 ${w} ${h}" aria-hidden="true">${s}</svg>`;
  }

  /* ---------------- the areas stood up ---------------- */
  function cvS(sp, b, A, B, t, o){
    const op = o && o.o != null ? o.o : 1, u = G.u, M = B, R = M.R, top = Math.max(R * R, M.c * 1.08), lo = Math.min(0, M.c * 1.5), H = b.h - u * 4.6, k = H / (top - lo), U = (b.w - u * 3.4) / (2 * R), cx = b.x + b.w / 2 + u * .4, y0 = b.y + u * 1.8 + top * k, X = v => cx + v * U, Y = a => y0 - a * k, n = Math.floor(R), st = U * 1 > u * 1.7 ? 1 : 2; let s = "";
    for(let i = -n; i <= n; i++){ const h = i * i * k * seg(t, .1 + .3 * Math.abs(i) / (n + 1), .6 + .3 * Math.abs(i) / (n + 1)); if(i) s += boxR(X(i) - U * .3, y0 - h, U * .6, h, SQC.f, SQC.s, 1.8); }
    s += `<path d="M${f1(X(-R))} ${f1(y0)}H${f1(X(R))}" stroke="${COL.line}" stroke-width="3" stroke-linecap="round"/>`; sp.push(rawS("cvB", s, { z:0, o:op })); const L = []; for(let i = -n; i <= n; i++) if(i % st === 0) L.push({ x:X(i), y:y0 + u * 1.5, h:nS(i), a:"middle" }); sp.push({ t:"nums", k:"cvN", list:L, fs:u * .95, o:op, z:1 });
    const q = seg(t, .6, 1), P = []; for(let i = 0; i <= 80; i++){ const x = lerp(-R, R, i / 80); P.push([X(x), Y(x * x)]); } sp.push(plS("cvC", P, COL.times, { sw:3.4, z:2, soft:true, o:op * q }));
    sp.push(rawS("cvL", `<path d="M${f1(X(-R))} ${f1(Y(M.c))}H${f1(X(R))}" stroke="${SQC.ts}" stroke-width="3"/>`, { z:2, o:op * q }), txS("cvT", M.c < 0 ? X(-R) : X(0), Y(M.c) - u * (M.c ? .55 : 1.5), `area ${nS(M.c)}`, { fs:u * 1.05, c:SQC.tk, a:M.c < 0 ? "start" : "middle", fix:true, own:true, z:3, o:op * q }));
    if(M.c >= 0){ const r = Math.sqrt(M.c); (r > 1e-9 ? [-r, r] : [0]).forEach((v, i) => { const lb = M.labs ? M.labs[i] : nS(v); sp.push(dotS("cvD" + i, [X(v), Y(M.c)], COL.ans, u * .42, { z:3, o:op * q }), rawS("cvG" + i, `<path d="M${f1(X(v))} ${f1(Y(M.c))}V${f1(y0)}" stroke="${COL.ans}" stroke-width="2" stroke-dasharray="4 4"/>`, { z:2, o:op * q }), pillS("cvP" + i, X(v) + (r > 1e-9 && 2 * r * U < txW(lb, u * 1.02) + u * 1.4 ? (i ? 1 : -1) * (txW(lb, u * 1.02) / 2 + u * .5 - r * U) : 0), y0 + u * 1.6, lb, u * 1.02, "#dcfce7", "#86efac", "#14532d", { o:op * q })); }); }
  }


  /* ================= relate/powers.js: what an index does (Stage 4 Indices, 28 December 2026) =================
     After parts.js and sqline.js. Every picture is a state, and is drawn on its way from one state to another: f(sp, b, A, B, t, o).
       H("2 × 3^2") a row of maths as HTML (^2 or ^{12} an index, ? an empty box) · TB("2^3") the same for the board · pwV(b, n) its value · timesS(b, n) "2 × 2 × 2"
       gcS  { m:"gc", P:[panel, …] }   rings that grow. A panel is { b, n, rg, cap }: b^n dots, b in each ring, b rings in each ring after that; rg:[2, 4] only some of the rings (four 2s ringed in pairs is two 4s)
              or { add:true, b, k, cap }: k rings of b dots side by side, none inside another. From n to n + 1 the whole picture shrinks into the first ring, and the others come out of it
       rsS  { m:"rs", b, n, a, mx, h, d, cap }   b^n small cubes: n = 1 a row, 2 a square, 3 a cube, 4 a row of those cubes, 5 a square of them, 6 a cube of them. mx the highest n there has to be room for (so the size stays the same)
              h, d: how many rows, how many layers there are so far (while a class stacks them) · a copies of it (3 × 10^4) · g:[2, 2, 2] cubes of b^3 in another arrangement
       pvS  { m:"pv", D:[ones, tens, hundreds, thousands], on, cap }   a number in place value blocks, with the power of 10 under each column
       bsS  { m:"bs", P:[panel, …], ex, hl }   squares made of tiles, all to one scale. A panel is { L:[part, …], cap }: part ["sq", n, k] a square with a side of n, cut into squares with a side of k · ["lo", c] c loose tiles · ["sp", a, n] a square with a side of a + n, in its four parts · ["tk", c, n] c tiles with a square of n × n taken away
              ex:[[words, kind], …] the expression above them (kind i: an index), hl:[from, to] what the index belongs to
     mini(kind, b) small pictures to choose from: "row", "sq", "cube", "rowc", "sqc", "cubec" */
  const PWK = { b:"#6d28d9", i:"#c2410c" }, RNG = [["#fef3c7", "#d97706"], ["#ccfbf1", "#0d9488"], ["#ede9fe", "#7c3aed"], ["#dbeafe", "#2563eb"], ["#fce7f3", "#db2777"], ["#dcfce7", "#16a34a"], ["#f1f5f9", "#64748b"]];
  const pwV = (b, n) => Math.round(Math.pow(b, n)), timesS = (b, n) => n < 1 ? "1" : Array(n).fill(nS(b)).join(" × ");
  const H = s => `<span class="nw eqn">${String(s).replace(/-/g, MINUS).replace(/([\d\u202F]+|\)|\?)\^(\{[^}]*\}|\d+|\?)/g, (m, a, n) => { const q = n.replace(/[{}]/g, ""); return `${a === ")" ? a : a === "?" ? '<i class="gapB"></i>' : `<span class="pB">${a}</span>`}<sup class="pI">${q === "?" ? '<i class="gapB sm"></i>' : q}</sup>`; }).replace(/(^|[\s(])\?(?=$|[\s^)])/g, '$1<i class="gapB"></i>')}</span>`;
  const TB = s => String(s).replace(/-/g, MINUS).replace(/\^(\{[^}]*\}|\d+)/g, (m, n) => `^{${n.replace(/[{}]/g, "")}}`);
  /* words on the board that shrink to fit a width */
  const fitS = (sp, key, x, y, h, w, fs, o) => { const f = Math.min(fs, w / Math.max(.5, txW(h, 1, o && o.cls))); sp.push(txS(key, x, y, h, Object.assign({ fs:f, fix:true, own:true, z:3 }, o || {}))); return f; };
  /* two sets of words in one place: the old ones go, then the new ones come */
  const swapC = (a, b, t, f) => { if(a === b || t >= 1){ if(b) f(b, 1, ""); return; } if(a) f(a, 1 - seg(t, 0, .3), "~"); if(b) f(b, seg(t, .6, 1), ""); };

  /* ---------------- rings that grow ---------------- */
  /* b circles that fit in a circle with a radius of 1: their radius and their middles */
  function packC(b){
    if(b === 1) return { r:.72, p:[[0, 0]] };
    const c = b > 6, m = c ? b - 1 : b, s = Math.sin(Math.PI / m), r = s / (1 + s), p = c ? [[0, 0]] : []; for(let i = 0; i < m; i++){ const a = -Math.PI / 2 + i * 2 * Math.PI / m + (b === 4 ? Math.PI / 4 : 0); p.push([(1 - r) * Math.cos(a), (1 - r) * Math.sin(a)]); } return { r, p };
  }
  /* twos are long rings, side by side and then one above the other, so that 64 dots still fit. Sizes with a dot's place as 1 */
  const padB = l => .13 + .06 * l, SZB = [[1, 1]]; for(let l = 1; l < 8; l++){ const [w, h] = SZB[l - 1], p = padB(l); SZB.push(l % 2 ? [2 * w + 3 * p, h + 2 * p] : [w + 2 * p, 2 * h + 3 * p]); }
  const unB = l => 2 / Math.max(...SZB[l]), KDC = new Map(), LAYC = new Map(), dotF = n => n < 4 ? .5 : n === 4 ? .58 : .68;   // dots a little larger when there are many
  /* the b things inside a ring of level l: f how large each one is, p where its middle is. A ring's long side goes from −1 to 1 */
  function kidC(b, l){ const key = b + "/" + l; let k = KDC.get(key); if(k) return k; if(b === 2){ const p = padB(l), [w, h] = SZB[l - 1], u = unB(l), d = ((l % 2 ? w : h) + p) / 2 * u; k = { f:u / unB(l - 1), p:l % 2 ? [[-d, 0], [d, 0]] : [[0, -d], [0, d]] }; } else { const q = packC(b); k = { f:q.r * .92, p:q.p }; } KDC.set(key, k); return k; }
  const extC = (b, n) => b === 2 ? SZB[n].map(v => v * unB(n) / 2) : [1, 1];   // half its width and half its height
  /* everything in a ring: rings by level (1 is the smallest) and dots */
  function layC(b, n){
    const key = b + "/" + n; let L = LAYC.get(key); if(L) return L; L = { rings:{}, dots:[] };
    const rec = (l, x, y, r) => { if(l === 0){ L.dots.push([x, y, r * .5]); L.cr = r; return; } (L.rings[l] = L.rings[l] || []).push([x, y, r]); const k = kidC(b, l); k.p.forEach(q => rec(l - 1, x + q[0] * r, y + q[1] * r, k.f * r)); }; rec(n, 0, 0, 1);
    const f = v => +v.toFixed(5), c = (q, z) => `<circle cx="${f(q[0])}" cy="${f(q[1])}" r="${f(q[2])}"${z}/>`; L.sv = {}; Object.keys(L.rings).forEach(l => { L.sv[l] = L.rings[l].map(q => shpC(b, +l, q)).join(""); }); L.ds = L.dots.map(q => c(q, "")).join(""); LAYC.set(key, L); return L;
  }
  const shpC = (b, l, q, z) => { const f = v => +v.toFixed(5); if(b !== 2) return `<circle cx="${f(q[0])}" cy="${f(q[1])}" r="${f(q[2])}" vector-effect="non-scaling-stroke"/>`; const [w, h] = extC(b, l).map(v => v * q[2]); return `<rect x="${f(q[0] - w)}" y="${f(q[1] - h)}" width="${f(2 * w)}" height="${f(2 * h)}" rx="${f(Math.min(w, h) * (l === 1 ? 1 : .5))}" vector-effect="non-scaling-stroke"/>`; };
  const grpC = (x, y, r, inn) => `<g transform="translate(${f1(x)} ${f1(y)}) scale(${r.toFixed(3)})">${inn}</g>`;
  /* one picture of b^n dots, its middle at x, y */
  function oneC(sp, key, x, y, R, b, n, rg, op, rb, tr, df){
    const L = layC(b, n), sw = l => (l === n ? 2.6 : 2).toFixed(1); for(let l = n; l >= 1; l--){ const on = !rg || rg.includes(l) ? 1 : 0, was = !rb || rb.includes(l) ? 1 : 0, o = op * lerp(was, on, tr == null ? 1 : tr); if(o > .01) sp.push(rawS(`${key}r${l}`, grpC(x, y, R, `<g fill="${RNG[l - 1][0]}" stroke="${RNG[l - 1][1]}" stroke-width="${sw(l)}">${L.sv[l]}</g>`), { z:1, o })); }
    const f = (df || dotF(n)) - .5; sp.push(rawS(key + "d", grpC(x, y, R, `<g fill="#1e293b"${f > .001 ? ` stroke="#1e293b" stroke-width="${(f * L.cr).toFixed(5)}"` : ""}>${L.ds}</g>`), { z:1, o:op }));
  }
  const gcBox = (b, P) => { const u = G.u, cp = u * 2.5, n = P.length; if(n === 1) return [{ x:b.x, y:b.y, w:b.w, h:b.h - cp, cy:b.y + b.h - cp }]; const row = b.w > b.h * .72, g = u * 1.2; return P.map((p, i) => row ? { x:b.x + i * (b.w + g) / n, y:b.y, w:(b.w + g) / n - g, h:b.h - cp, cy:b.y + b.h - cp } : { x:b.x, y:b.y + i * b.h / n, w:b.w, h:b.h / n - cp, cy:b.y + (i + 1) * b.h / n - cp }); };
  /* one ring of 2 or 3 on its own is as large as it will be when there are 2 or 3 of them, so nothing shrinks (and two very large dots in a ring look like a face) */
  const cirIn = (q, b, n) => { const e = b ? extC(b, n) : [1, 1], R0 = Math.min(q.w / 2 / e[0], q.h / 2 / e[1]) * .97, R = n === 1 && (b === 2 || b === 3) ? Math.min(R0, cirIn(q, b, 2).R * kidC(b, 2).f) : R0; return { x:q.x + q.w / 2, y:q.y + q.h / 2, R }; };
  const capC = (sp, key, q, a, b, t, op) => swapC(a, b, t, (h, p, k) => { if(p > .02) fitS(sp, key + "c" + k, q.x + q.w / 2, q.cy + G.u * 1.6, TB(h), q.w, G.u * 1.45, { c:COL.ink, o:op * p }); });
  /* k rings of b dots, none inside another: like the smallest rings of the picture beside it, when there is one */
  function addC(sp, key, q, b, k, op, like, ka, t){
    const n = Math.max(k, ka || 0), hy = extC(b, 1)[1], dw = 2.14, dh = 2.14 * hy, fit = c => Math.min(q.w / (c * dw), q.h / (Math.ceil(n / c) * dh)); let best = 0; for(let c = 1; c <= n; c++) best = Math.max(best, fit(c)); let r = Math.min(best, like || 1e9, G.u * 4.4); if(like && r < G.u * .9) r = Math.min(best, G.u * .9);
    const OK = []; for(let c = 1; c <= n; c++) if(fit(c) >= r - 1e-6) OK.push(c); let c = OK[0]; OK.forEach(z => { const a = z => Math.abs(Math.log(z * dw / (Math.ceil(n / z) * dh))) + (n % z ? .35 : 0); if(a(z) < a(c)) c = z; }); if(n <= 5 && OK.includes(n) && hy > .8) c = n; const rw = Math.ceil(n / c), D = r * dw, E = r * dh, y0 = q.y + q.h / 2 - rw * E / 2;
    for(let i = 0; i < n; i++){ const j = Math.floor(i / c), m = j === rw - 1 ? n - j * c : c, x = q.x + q.w / 2 - m * D / 2 + (i % c + .5) * D, y = y0 + (j + .5) * E, o = i < k ? i < (ka == null ? k : ka) ? 1 : seg(t, .3, 1) : 1 - seg(t, 0, .5); if(o > .01) oneC(sp, `${key}a${i}`, x, y, r, b, 1, null, op * o); }
  }
  function gcS(sp, b, A, B, t, o){
    const op = (o && o.o) == null ? 1 : o.o, Pa = A.P, Pb = B.P, Qa = gcBox(b, Pa), Qb = gcBox(b, Pb), z = t >= 1, small = (P, Q) => { const i = P.findIndex(p => !p.add); return i < 0 ? null : cirIn(Q[i], P[i].b, P[i].n).R * layC(P[i].b, P[i].n).rings[1][0][2]; };
    const one = (key, q, p, o1, rb, tr) => { const C = cirIn(q, p.b, p.n); oneC(sp, key, C.x, C.y, C.R, p.b, p.n, p.rg, o1, rb, tr); };
    Pb.forEach((p, i) => {
      const w = Pa[i], qb = Qb[i], qa = w ? Qa[i] : qb, q = z ? qb : { x:lerp(qa.x, qb.x, t), y:lerp(qa.y, qb.y, t), w:lerp(qa.w, qb.w, t), h:lerp(qa.h, qb.h, t), cy:lerp(qa.cy, qb.cy, t) }, key = "g" + i, nw = w ? 1 : seg(t, .4, 1); if(!w && nw < .01) return;
      if(p.add){ if(w && w.add && w.b === p.b) addC(sp, key, q, p.b, p.k, op, small(Pb, Qb), w.k, z ? 1 : t); else { if(w && !z) one(key + "o", q, w, op * (1 - seg(t, 0, .4))); addC(sp, key, q, p.b, p.k, op * (w && !z ? seg(t, .4, 1) : nw), small(Pb, Qb)); } }
      else if(z || !w || w.add || w.b !== p.b || Math.abs(w.n - p.n) > 1){ if(w && !z){ if(w.add) addC(sp, key + "o", q, w.b, w.k, op * (1 - seg(t, 0, .4)), null); else one(key + "o", q, w, op * (1 - seg(t, 0, .4))); } one(key, q, p, op * (w && !z ? seg(t, .4, 1) : nw)); }
      else if(w.n === p.n) one(key, q, p, op, w.rg, seg(t, .1, .9));
      else { const up = p.n > w.n, lo = up ? w.n : p.n, e = up ? t : 1 - t, k = kidC(p.b, lo + 1), Ca = cirIn(q, p.b, lo), Cb = cirIn(q, p.b, lo + 1), a = ease(seg(e, 0, .62)), f = Cb.R * k.f, at = j => [Cb.x + k.p[j][0] * Cb.R, Cb.y + k.p[j][1] * Cb.R], T0 = [lerp(Ca.x, at(0)[0], a), lerp(Ca.y, at(0)[1], a), lerp(Ca.R, f, a)], ro = seg(e, .5, .9);   // the whole picture goes into the first ring, and the others come out of it
        if(ro > .01) sp.push(rawS(`${key}r${lo + 1}`, grpC(Cb.x, Cb.y, Cb.R, `<g fill="${RNG[lo][0]}" stroke="${RNG[lo][1]}" stroke-width="2.6">${shpC(p.b, lo + 1, [0, 0, 1])}</g>`), { z:1, o:op * ro }));
        k.p.forEach((q0, j) => { const m = ease(seg(e, .3, .95)), P = j ? at(j) : null, x = j ? lerp(T0[0], P[0], m) : T0[0], y = j ? lerp(T0[1], P[1], m) : T0[1], r = j ? lerp(T0[2], f, m) : T0[2], oo = j ? seg(e, .3, .5) : 1; if(oo > .01) oneC(sp, `${key}k${j}`, x, y, r, p.b, lo, null, op * oo, null, null, lerp(dotF(lo), dotF(lo + 1), e)); }); }
      capC(sp, key, q, w && w.cap, p.cap, z ? 1 : t, op * nw);
    });
    if(!z) Pa.slice(Pb.length).forEach((w, i) => { const q = Qa[Pb.length + i], oo = op * (1 - seg(t, 0, .4)); if(w.add) addC(sp, "gx" + i, q, w.b, w.k, oo, small(Pa, Qa)); else one("gx" + i, q, w, oo); capC(sp, "gx" + i, q, w.cap, w.cap, 1, oo); });
  }

  /* ---------------- a row, a square, a cube ---------------- */
  const DX = .4, DY = .34, CB = { f:"#ddd6fe", t:"#f5f3ff", s:"#c4b5fd", l:"#6d28d9" };
  /* a block w across, h up and d back, its front corner at x, y (the bottom left); U is the size of a small cube. cells: lines round every small cube */
  function blkO(x, y, U, w, h, d, cells, C){
    C = C || CB; const W = w * U, h1 = h * U, dx = d * U * DX, dy = d * U * DY, p = (a, b) => `${f1(a)} ${f1(b)}`; let s = `<path d="M${p(x, y - h1)}L${p(x + dx, y - h1 - dy)}L${p(x + W + dx, y - h1 - dy)}L${p(x + W, y - h1)}Z" fill="${C.t}" stroke="${C.l}" stroke-width="1.8" stroke-linejoin="round"/><path d="M${p(x + W, y)}L${p(x + W + dx, y - dy)}L${p(x + W + dx, y - h1 - dy)}L${p(x + W, y - h1)}Z" fill="${C.s}" stroke="${C.l}" stroke-width="1.8" stroke-linejoin="round"/><rect x="${f1(x)}" y="${f1(y - h1)}" width="${f1(W)}" height="${f1(h1)}" fill="${C.f}" stroke="${C.l}" stroke-width="1.8" stroke-linejoin="round"/>`;
    if(cells && U >= 2.6){ let g = ""; for(let i = 1; i < w - 1e-6; i++) g += `M${p(x + i * U, y)}V${f1(y - h1)}l${p(dx, -dy)}`; for(let i = 1; i < h - 1e-6; i++) g += `M${p(x, y - i * U)}H${f1(x + W)}l${p(dx, -dy)}`; for(let i = 1; i < d - 1e-6; i++){ const a = i * U * DX, c = i * U * DY; g += `M${p(x + a, y - h1 - c)}h${f1(W)}v${f1(h1)}`; } if(g) s += `<path d="${g}" fill="none" stroke="${C.l}" stroke-opacity="${U < 7 ? .32 : .62}" stroke-width="${U < 7 ? .8 : 1.2}"/>`; }
    return s;
  }
  const spanO = (w, h, d) => [w + d * DX, h + d * DY], tierO = n => n > 3 ? 2 : 1, shpO = (n, b) => { const k = n < 1 ? 0 : (n - 1) % 3 + 1; return [k > 0 ? b : 1, k > 1 ? b : 1, k > 2 ? b : 1]; }, GAPO = .16;
  /* copies of one shape: the arrangement that lets them be largest */
  function copO(a, w, h, W, H){ let best = null; const g = Math.max(w, h) * .12 + .3; for(let c = 1; c <= a; c++){ const r = Math.ceil(a / c), U = Math.min(W / (c * w + (c - 1) * g), H / (r * h + (r - 1) * g)); if(!best || U > best.U + 1e-9) best = { U, c, r, g }; } return best; }
  function rsF(b, M){
    const u = G.u, cap_ = u * 2.5, H = b.h - cap_, W = b.w - u * .6, mx = Math.max(M.mx || M.n, M.n), T = tierO(M.n), S1 = M.b, a = M.a || 1; let w, h, U, full;
    if(M.g){ const big = M.b; full = spanO(M.g[0] * (1 + GAPO) - GAPO, M.g[1] * (1 + GAPO) - GAPO, M.g[2] * (1 + GAPO) - GAPO).map(v => v * big); }
    else if(T === 1){ const e = shpO(Math.min(3, mx), S1); full = spanO(...e); if(a > 1) full = spanO(...shpO(M.n, S1)); }
    else { const e = shpO(M.n, S1); full = spanO(...e.map(v => v * (1 + GAPO) - GAPO)).map(v => v * S1); }
    const C = copO(a, full[0], full[1], W, H * .98); U = Math.min(C.U, u * (T === 1 && a === 1 ? 4.2 : 9)); return { U, C, full, x:b.x + b.w / 2, y:b.y + H / 2, cy:b.y + H, W:b.w };
  }
  /* the picture itself, as [svg, …] pieces with their opacity. e: 0 → 1 the last kind of growth */
  function rsP(F, M, x0, y0, from, e){
    const S1 = M.b, U = F.U, out = [];
    if(M.g || tierO(M.n) === 2){ const g = M.g || shpO(M.n, S1), D = S1 * U * (1 + GAPO), was = from || g, cells = S1 * S1 * S1 <= 1000 && U >= 2.6 && g[0] * g[1] * g[2] <= 100; for(let k = g[2] - 1; k >= 0; k--) for(let j = 0; j < g[1]; j++) for(let i = 0; i < g[0]; i++){ const nw = i >= was[0] || j >= was[1] || k >= was[2], q = nw ? (i >= was[0] ? i : j >= was[1] ? j : k) / Math.max(1, (i >= was[0] ? g[0] : j >= was[1] ? g[1] : g[2])) : 0, o = nw ? seg(e, q * .7, q * .7 + .3) : 1; if(o > .01) out.push([blkO(x0 + i * D + k * D * DX, y0 - j * D - k * D * DY, U, S1, S1, S1, cells), o]); } return out; }
    const s = shpO(M.n, S1), h = M.h == null ? s[1] : M.h, d = M.d == null ? s[2] : M.d, f = from || [s[0], h, d]; out.push([blkO(x0, y0, U, lerp(f[0], s[0], e), lerp(f[1], h, e), lerp(f[2], d, e), true), 1]); return out;
  }
  const sizO = (F, M) => { const S1 = M.b; if(M.g || tierO(M.n) === 2) return F.full; const s = shpO(M.n, S1); return spanO(s[0], M.h == null ? s[1] : Math.max(1, M.h), M.d == null ? s[2] : Math.max(1, M.d)); };
  function rsS(sp, b, A, B, t, o){
    const op = (o && o.o) == null ? 1 : o.o, z = t >= 1, F = rsF(b, B), Fa = rsF(b, A), a = B.a || 1, put = (key, M, F1, from, e, q) => { const n = M.a || 1, sz = sizO(F1, M), w = sz[0] * F1.U, h = sz[1] * F1.U, C = F1.C, gx = C.g * F1.U, cw = F1.full[0] * F1.U, ch = F1.full[1] * F1.U; let sv = new Map(); for(let i = 0; i < n; i++){ const c = i % C.c, r = Math.floor(i / C.c), m = r === C.r - 1 ? n - r * C.c : C.c, x = n === 1 ? F1.x - w / 2 : F1.x - (m * cw + (m - 1) * gx) / 2 + c * (cw + gx) + (cw - w) / 2, y = n === 1 ? F1.y + h / 2 : F1.y - (C.r * ch + (C.r - 1) * gx) / 2 + r * (ch + gx) + (ch + h) / 2; rsP(F1, M, x, y, from, e).forEach(([s, oo]) => { const k = oo.toFixed(2); sv.set(k, (sv.get(k) || "") + s); }); } let j = 0; sv.forEach((s, k) => { sp.push(rawS(`${key}${j++}`, s, { z:1, o:op * q * +k })); }); };
    const same = JSON.stringify([A.b, A.n, A.a, A.h, A.d, A.g]) === JSON.stringify([B.b, B.n, B.a, B.h, B.d, B.g]);
    if(z || same) put("rs", B, F, null, 1, 1);
    else if(A.b === B.b && !A.g && !B.g && (A.a || 1) === 1 && a === 1 && tierO(A.n) === tierO(B.n) && Math.abs(F.U - Fa.U) < .01 && tierO(B.n) === 1){ const s = shpO(A.n, A.b), f = [s[0], A.h == null ? s[1] : A.h, A.d == null ? s[2] : A.d]; const M = Object.assign({}, B, { h:lerp(f[1], B.h == null ? shpO(B.n, B.b)[1] : B.h, t), d:lerp(f[2], B.d == null ? shpO(B.n, B.b)[2] : B.d, t) }), S0 = Object.assign({}, B, { n:3 }), w = shpO(B.n, B.b)[0], sz = spanO(lerp(f[0], w, t), Math.max(M.h, .01), Math.max(M.d, .01)); sp.push(rawS("rs0", blkO(F.x - sz[0] * F.U / 2, F.y + sz[1] * F.U / 2, F.U, lerp(f[0], w, t), M.h, M.d, true), { z:1, o:op })); }
    else if(A.b === B.b && !A.g && !B.g && (A.a || 1) === 1 && a === 1 && A.n === 3 && B.n === 4 && A.h == null && A.d == null){   // the cube shrinks into the first of a row of them
      const S1 = B.b, e = ease(seg(t, 0, .55)), sa = sizO(Fa, A), sb = F.full, xa = Fa.x - sa[0] * Fa.U / 2, ya = Fa.y + sa[1] * Fa.U / 2, xb = F.x - sb[0] * F.U / 2, yb = F.y + sb[1] * F.U / 2; if(t < .55) sp.push(rawS("rs0", blkO(lerp(xa, xb, e), lerp(ya, yb, e), lerp(Fa.U, F.U, e), S1, S1, S1, true), { z:1, o:op })); else put("rs", B, F, [1, 1, 1], seg(t, .55, 1), 1); }
    else if(A.b === B.b && !A.g && !B.g && (A.a || 1) === 1 && a === 1 && tierO(A.n) === 2 && B.n === A.n + 1) { const e = seg(t, .3, 1); if(t < .3) put("rsa", A, Fa, null, 1, 1 - seg(t, .1, .3)); put("rs", B, F, shpO(A.n, A.b), e, seg(t, .1, .3)); }
    else { put("rsa", A, Fa, null, 1, 1 - seg(t, 0, .4)); put("rs", B, F, null, 1, seg(t, .4, .9)); }
    swapC(A.cap, B.cap, z ? 1 : t, (h, p, k) => { if(p > .02) fitS(sp, "rsC" + k, F.x, F.cy + G.u * 1.6, TB(h), F.W, G.u * 1.45, { c:COL.ink, o:op * p }); });
  }
  /* a number in place value blocks */
  function pvS(sp, b, A, B, t, o){
    const op = (o && o.o) == null ? 1 : o.o, u = G.u, D = B.D, n = D.length, z = t >= 1, cp = u * 2.6, bw = b.w - u * .6, P = []; const sh = [[1, 1, 1], [1, 10, 1], [10, 10, 1], [10, 10, 10]], sz = sh.map(s => spanO(...s)), ws = D.map((d, i) => i >= 3 ? 2.3 : i === 2 ? 2 : 1.25), tot = ws.reduce((a, v) => a + v, 0); let x = b.x + u * .3; for(let i = n - 1; i >= 0; i--){ const w = bw * ws[i] / tot; P[i] = { x, w }; x += w; }
    const hh = b.h - cp - u * .4, U = Math.min(...D.map((d, i) => d ? i === 0 ? 1e9 : copO(d, sz[i][0], sz[i][1], P[i].w - u * .9, hh).U : 1e9), u * 1.2);
    D.forEach((d, i) => { const q = P[i], on = B.on == null || B.on === i, oa = A.on == null || A.on === i, f = lerp(oa ? 1 : .22, on ? 1 : .22, z ? 1 : t); if(d){ const U1 = i === 0 ? Math.min(U * 1, 40) : U, C = i === 0 ? { c:Math.min(3, d), r:Math.ceil(d / Math.min(3, d)), g:.7 } : copO(d, sz[i][0], sz[i][1], (q.w - u * .9), hh), w = sz[i][0] * U1, h = sz[i][1] * U1, g = C.g * U1; let s = ""; for(let k = 0; k < d; k++){ const c = k % C.c, r = Math.floor(k / C.c), m = r === C.r - 1 ? d - r * C.c : C.c; s += blkO(q.x + q.w / 2 - (m * w + (m - 1) * g) / 2 + c * (w + g), b.y + hh / 2 + (C.r * h + (C.r - 1) * g) / 2 - (C.r - 1 - r) * (h + g), U1, ...sh[i], true); } sp.push(rawS("pv" + i, s, { z:1, o:op * f })); }
      const lab = i === 0 ? nS(d) : `${nS(d)} × 10${i === 1 ? "" : `^{${i}}`}`; fitS(sp, "pvl" + i, q.x + q.w / 2, b.y + hh + u * 1.75, d ? lab : "0", q.w - u * .35, u * 1.3, { c:on && B.on != null ? PWK.i : COL.ink, o:op * Math.max(f, .35) }); });
  }

  /* ---------------- squares made of tiles, and the expression above them ---------------- */
  const loW = c => c > 12 ? 5 : c > 6 ? 4 : c > 3 ? 2 : 1, TL = [["#ede9fe", "#7c3aed"], ["#fef3c7", "#d97706"], ["#ccfbf1", "#0d9488"], ["#fce7f3", "#db2777"]];
  const parW = p => p[0] === "sq" ? [p[1], p[1]] : p[0] === "sp" ? [p[1] + p[2], p[1] + p[2]] : p[0] === "tk" ? [tkW(p[1], p[2]), Math.max(p[2], Math.ceil(p[1] / tkW(p[1], p[2])))] : [loW(p[1]) * 1.14, Math.ceil(p[1] / loW(p[1])) * 1.14], tkW = (c, n) => { for(let w = Math.max(n, Math.ceil(Math.sqrt(c))); w <= c; w++){ const r = Math.ceil(c / w); if(r >= n && c - (r - 1) * w >= (r > n ? 0 : n)) return w; } return c; };
  function tilesO(x, y, U, w, h, C, sw){ let g = ""; for(let i = 1; i < w - 1e-9; i++) g += `M${f1(x + i * U)} ${f1(y)}v${f1(h * U)}`; for(let i = 1; i < h - 1e-9; i++) g += `M${f1(x)} ${f1(y + i * U)}h${f1(w * U)}`; return boxR(x, y, w * U, h * U, C[0], C[1], sw || 2.4) + (g && U > 4 ? `<path d="${g}" stroke="${C[1]}" stroke-opacity=".45" stroke-width="1.2" fill="none"/>` : ""); }
  function parO(p, x, y, U){   // y is the bottom
    const k = p[0]; if(k === "sq"){ let s = tilesO(x, y - p[1] * U, U, p[1], p[1], TL[p[3] || 0]); if(p[2]){ const m = p[1] / p[2]; let g = ""; for(let i = 1; i < m; i++) g += `M${f1(x + i * p[2] * U)} ${f1(y)}v${f1(-p[1] * U)}M${f1(x)} ${f1(y - i * p[2] * U)}h${f1(p[1] * U)}`; s += `<path d="${g}" stroke="#4c1d95" stroke-width="3.4" fill="none"/>`; } return s; }
    if(k === "sp"){ const [, a, n] = p, A1 = a * U, N1 = n * U, y0 = y - A1 - N1; return tilesO(x, y0, U, a, a, TL[1]) + tilesO(x + A1, y0, U, n, a, TL[3]) + tilesO(x, y0 + A1, U, a, n, TL[3]) + tilesO(x + A1, y0 + A1, U, n, n, TL[0]); }
    if(k === "tk"){ const [, c, n] = p, w = tkW(c, n), r = Math.ceil(c / w); let s = ""; for(let i = 0; i < c; i++){ const cx = i % w, cy = Math.floor(i / w), out = cx < n && cy < n; s += `<rect x="${f1(x + cx * U + U * .06)}" y="${f1(y - (r - cy) * U + U * .06)}" width="${f1(U * .88)}" height="${f1(U * .88)}" rx="${f1(U * .12)}" fill="${out ? "none" : TL[1][0]}" stroke="${out ? "#dc2626" : TL[1][1]}" stroke-width="${out ? 1.6 : 1.8}"${out ? ' stroke-dasharray="4 3"' : ""}/>`; } return s; }
    const c = p[1], w = loW(c), r = Math.ceil(c / w); let s = ""; for(let i = 0; i < c; i++) s += `<rect x="${f1(x + (i % w) * U * 1.14 + U * .06)}" y="${f1(y - (Math.floor(i / w) + 1) * U * 1.14 + U * .1)}" width="${f1(U * .94)}" height="${f1(U * .94)}" rx="${f1(U * .12)}" fill="${TL[1][0]}" stroke="${TL[1][1]}" stroke-width="1.8"/>`; return s;
  }
  const rowsP = P => { const k = P.L.filter(z => z[0] === "sq").length, m = P.L.length; if(k < 5) return [P.L]; const c = Math.ceil(m / 2); return [P.L.slice(0, c), P.L.slice(c)]; };   // five or more squares go in two rows
  const rowW = L => { const W = L.map(parW); return [W.reduce((a, v) => a + v[0], 0) + (L.length - 1) * 1.1, Math.max(...W.map(v => v[1]))]; }, panW = P => { if(!P.L.length) return [0, 0]; const R = rowsP(P).map(rowW); return [Math.max(...R.map(v => v[0])), R.reduce((a, v) => a + v[1], 0) + (R.length - 1) * .8]; };
  /* the row of maths at the top, and a pill round what the index belongs to */
  function exprS(sp, x, y, w, L, hl, op, key){
    const u = G.u, at = k => k === "i" ? .66 : 1, unit = L.map(z => txW(z[0], at(z[1])) + (z[1] === "o" ? .52 : z[1] === "p" ? .04 : z[1] === "i" ? .06 : .02)), tot = unit.reduce((a, v) => a + v, 0), fs = Math.min(u * 2.7, w / tot); let cx = x - tot * fs / 2; const X = [];
    L.forEach((z, i) => { const q = unit[i] * fs; X.push([cx, cx + q]); sp.push(txS(`${key}${i}`, cx + q / 2, y - (z[1] === "i" ? fs * .42 : 0), z[0], { fs:fs * at(z[1]), c:z[1] === "i" ? PWK.i : COL.ink, fix:true, own:true, z:3, o:op })); cx += q; });
    if(hl){ const a = X[hl[0]][0] - fs * .1, c = X[hl[1]][1] + fs * .02; sp.push(rawS(key + "h", `<rect x="${f1(a)}" y="${f1(y - fs * .86)}" width="${f1(c - a)}" height="${f1(fs * 1.12)}" rx="${f1(fs * .26)}" fill="#ffedd5" stroke="#f97316" stroke-width="2.4"/>`, { z:0, o:op * (hl[2] == null ? 1 : hl[2]) })); }
    return fs;
  }
  /* where each panel goes: one scale for all of them, in a row or one under another, whichever lets the tiles be larger */
  function bsL(b, M, top){
    const u = G.u, P = M.P || [], n = P.length; if(!n) return []; const cp = u * 2.5, sz = P.map(panW), W = b.w - u, H = b.h - top, gap = u * 1.6, sw = sz.reduce((a, v) => a + v[0], 0), sh = sz.reduce((a, v) => a + v[1], 0), mh = Math.max(...sz.map(v => v[1])), mw = Math.max(...sz.map(v => v[0])), rowU = Math.min((W - (n - 1) * gap) / sw, (H - cp) / mh), colU = n > 1 ? Math.min(W / mw, (H - n * cp) / sh) : 0, row = rowU >= colU, U = Math.max(2, Math.min(row ? rowU : colU, u * 2.7));
    if(row){ const tot = sw * U + (n - 1) * gap, by = b.y + top + (H - cp - mh * U) / 2 + mh * U; let x = b.x + (b.w - tot) / 2; return sz.map((v, i) => { const w = v[0] * U, cx = x + w / 2; x += w + gap; return { cx, by, U, cw:n > 1 ? Math.max(w + u * 1.3, W / n - u * .4) : W }; }); }
    let y = b.y + top + Math.max(0, H - n * cp - sh * U) / 2; return sz.map(v => { y += v[1] * U; const r = { cx:b.x + b.w / 2, by:y, U, cw:W }; y += cp; return r; });
  }
  function bsS(sp, b, A, B, t, o){
    const op = (o && o.o) == null ? 1 : o.o, u = G.u, z = t >= 1, top = u * 3.9, sig = L => JSON.stringify(L || null), X = b.x + b.w / 2, Y = b.y + u * 2.7, W = b.w - u;
    if(!z && sig(A.ex) !== sig(B.ex)){ if(A.ex) exprS(sp, X, Y, W, A.ex, A.hl, op * (1 - seg(t, 0, .4)), "xa"); if(B.ex) exprS(sp, X, Y, W, B.ex, B.hl, op * seg(t, .5, 1), "xb"); } else if(B.ex) exprS(sp, X, Y, W, B.ex, z || sig(A.hl) === sig(B.hl) ? B.hl : t < .5 ? A.hl && A.hl.slice(0, 2).concat(1 - seg(t, 0, .4)) : B.hl && B.hl.slice(0, 2).concat(seg(t, .5, 1)), op, "xb");
    const PA = A.P || [], PB = B.P || [], LA = bsL(b, A, top), LB = bsL(b, B, top), e = ease(seg(t, 0, .7)), L0 = P => sig(P && P.L);
    const put = (P, l, q, key, cap, q2) => { if(q < .02) return; if(P.L.length){ const R = rowsP(P), pw = panW(P); let py = l.by - pw[1] * l.U, j = 0; R.forEach(L => { const [w, h] = rowW(L); py += h * l.U; let px = l.cx - (R.length > 1 ? pw[0] : w) * l.U / 2; L.forEach(k => { sp.push(rawS(`bs${key}${j++}`, parO(k, px, py, l.U), { z:1, o:op * q })); px += (parW(k)[0] + 1.1) * l.U; }); py += .8 * l.U; }); } if(cap && q2 > .02){ const w = Math.min(l.cw, b.w), fs = Math.min(u * 1.4, w / Math.max(.5, txW(TB(cap), 1))), hw = txW(TB(cap), fs) / 2 + 3; fitS(sp, "bsc" + key, clamp(l.cx, b.x + hw, b.x + b.w - hw), l.by + u * 1.75, TB(cap), w, u * 1.4, { c:COL.ink, o:op * q * q2 }); } };
    PB.forEach((p, i) => { const w = PA[i], l = LB[i]; if(z || !w || L0(w) !== L0(p)){ put(p, l, z ? 1 : seg(t, .45, .95), "b" + i, p.cap, 1); return; } const a = LA[i], m = { cx:lerp(a.cx, l.cx, e), by:lerp(a.by, l.by, e), U:lerp(a.U, l.U, e), cw:lerp(a.cw, l.cw, e) }; put(p, m, 1, "b" + i, null, 0); if(w.cap === p.cap) put({ L:[], cap:p.cap }, m, 1, "c" + i, p.cap, 1); else swapC(w.cap, p.cap, t, (h, q, k) => put({ L:[], cap:h }, m, 1, "c" + i + k, h, q)); });
    if(!z) PA.forEach((w, i) => { if(!PB[i] || L0(w) !== L0(PB[i])) put(w, LA[i], 1 - seg(t, 0, .45), "a" + i, w.cap, 1); });
  }
  /* small pictures to choose from */
  function mini(kind, b){
    const W = 150, Hh = 74, big = /c$/.test(kind) && kind !== "sqc0", n = { row:1, sq:2, cube:3, rowc:4, sqc:5, cubec:6 }[kind], e = shpO(n, b), full = n > 3 ? spanO(...e.map(v => v * (1 + GAPO) - GAPO)).map(v => v * b) : spanO(...e), U = Math.min((W - 10) / full[0], (Hh - 8) / full[1], 15), x = (W - full[0] * U) / 2, y = (Hh + full[1] * U) / 2; return `<svg viewBox="0 0 ${W} ${Hh}" aria-hidden="true">${rsP({ U }, { b, n }, x, y, null, 1).map(z => z[0]).join("")}</svg>`;
  }


  /* ================= relate/primes.js: what a whole number is made of (Stage 4 Indices, 28 December 2026) =================
     After parts.js, sqline.js and powers.js. Every picture is a state, drawn on its way from one state to another: f(sp, b, A, B, t, o).
       numbers   pfs(n) [2, 2, 3] · isP(n) · expo(n) [[2, 2], [3, 1]] · ixT(n) "2^2 × 3" for H() · prT(n) "2 × 2 × 3" · pairsN(n) its factor pairs, not 1 × n · facsN(n) every factor
       trees     mkT(n, id, how, first) the whole tree, { id, v, c:[left, right] }: how "bal" (closest pair first), "min" (smallest prime first) or a list of pairs { 24:[4, 6] } · leavesT(t), allT(t)
       pfS   { m:"pf", T:[{ t, ex, pc, hd, cap, q, hl }, …], G:[{ id, L:[[tile, prime, what], …], box, hd, cap, line, cols }, …], cap }
             T: trees. ex: which numbers have been broken up (ids, or "all") · pc: which primes are shown as tiles ("all", a list of ids, or none) · q ids shown as ? · hl an id with a ring
             G: tiles in groups, a row for each prime (line:true all in one row). what: "g" an empty place a tile has left, "m" a tile that is missing. A tile, or a number in a tree, with the same id glides from one state to the next
       dvS   { m:"dv", D:[ones, tens, hundreds], k, s, pile, cap }   blocks cut into groups of k. s 0 plain, 1 cut (what is left over is orange), 2 the groups fade · pile 1 what is left over comes together, 2 in groups of k
       dgS   { m:"dg", D:["1", "3", null, "4"], on:[places from the right], cap, tk:[[3, true], …] }   the digits on cards (null: a missing one), and a row of ticks
       tkS   { m:"tk", L:[3, 6, …], hl:[…], cap }   a row of numbers, some of them ringed
       gdS   { m:"gd", p, a, q, c, f, cap }   every number that can be made from a 2s … : p^i down, q^j across. f 0 nothing yet, 1 the corner, 2 all */
  const PCO = { 2:"#c2570c", 3:"#2e7d32", 5:"#2563eb", 7:"#7c3aed", 11:"#0f766e", 13:"#dc2626", 17:"#be185d", 19:"#4338ca", 23:"#a16207" }, pcO = p => PCO[p] || "#475569";
  const pfs = n => { const L = []; let m = n; for(let d = 2; d * d <= m; d++) while(m % d === 0){ L.push(d); m /= d; } if(m > 1) L.push(m); return L; }, isP = n => n > 1 && pfs(n).length === 1;
  const expo = n => { const O = []; pfs(n).forEach(p => { const z = O[O.length - 1]; if(z && z[0] === p) z[1]++; else O.push([p, 1]); }); return O; }, prodE = E => E.reduce((a, [p, e]) => a * pwV(p, e), 1);
  const ixE = E => E.filter(z => z[1]).map(([p, e]) => e > 1 ? `${p}^${e}` : String(p)).join(" × ") || "1", ixT = n => ixE(expo(n)), prT = n => pfs(n).join(" × ");
  const pairsN = n => { const L = []; for(let a = 2; a * a <= n; a++) if(n % a === 0) L.push([a, n / a]); return L; }, facsN = n => { const L = []; for(let a = 1; a <= n; a++) if(n % a === 0) L.push(a); return L; };
  function mkT(n, id, how, first){ const P = pairsN(n); if(!P.length) return { id, v:n }; const q = first || (how && typeof how === "object" ? how[n] : null) || (how === "min" ? P[0] : P[P.length - 1]); return { id, v:n, c:[mkT(q[0], id + "0", how), mkT(q[1], id + "1", how)] }; }
  const allT = t => t.c ? [t, ...allT(t.c[0]), ...allT(t.c[1])] : [t], leavesT = t => t.c ? [...leavesT(t.c[0]), ...leavesT(t.c[1])] : [t], depT = t => t.c ? 1 + Math.max(...t.c.map(depT)) : 0;
  const tileIds = (n, k) => { const C = {}; return pfs(n).map(p => { C[p] = (C[p] || 0) + 1; return [`${k || "t"}${p}.${C[p]}`, p]; }); };

  /* one number in a tree, or one tile */
  function nodS(sp, key, z, o){
    const fs = z.s * (String(z.v).length > 2 ? .5 : .6), txt = z.q ? "?" : nS(z.v), w = Math.max(z.s, txW(txt, fs) + z.s * (txt.length > 2 ? .5 : .34)), h = z.s, x = f1(z.x - w / 2), y = f1(z.y - h / 2), rx = f1(h * .24), T = c => `<text x="${f1(z.x)}" y="${f1(z.y + fs * .35)}" text-anchor="middle" font-size="${f1(fs)}" fill="${c}" class="mt" stroke="none">${txt}</text>`, R = (f, c, d, sw) => `<rect x="${x}" y="${y}" width="${f1(w)}" height="${f1(h)}" rx="${rx}" fill="${f}" stroke="${c}" stroke-width="${sw || 2}"${d ? ` stroke-dasharray="${d}"` : ""}/>`;
    let s = z.w === "g" ? R("none", "#cbd5e1", "4 4", 1.6) : z.w === "m" ? R("#fff1f2", "#e11d48", "5 4", 2.2) + T("#e11d48") : "";
    if(!s){ if(z.pr < 1) s += (z.q ? R("#fdf2f8", "#db2777", "5 4", 2.2) : R("#fff", "#475569")) + T(z.q ? "#db2777" : COL.ink); if(z.pr > 0) s += `<g opacity="${z.pr.toFixed(2)}">${R(pcO(z.v), pcO(z.v))}${T("#fff")}</g>`; }
    if(z.hl) s = `<rect x="${f1(z.x - w / 2 - 5)}" y="${f1(z.y - h / 2 - 5)}" width="${f1(w + 10)}" height="${f1(h + 10)}" rx="${f1(h * .24 + 5)}" fill="none" stroke="#f59e0b" stroke-width="3.4" opacity="${(+z.hl).toFixed(2)}"/>` + s;
    if(o > .01) sp.push(rawS(key, s, { z:2, o }));
  }
  function layPf(M, b){
    let yb = b.y; const u = G.u, N = new Map(), E = [], X = [], C = [], T = M.T || [], Gs = M.G || [], cp = M.cap ? u * 2 : 0, H0 = b.h - cp; let bt = b.y, hT = Gs.length && T.length ? H0 * .66 : H0;
    if(T.length){
      const L = T.map(z => ({ n:leavesT(z.t).length, d:depT(z.t) })), side = T.length < 2 || b.w > hT * 1.05 || L.some(z => z.d > 2), hd = T.some(z => z.hd) ? u * 1.7 : u * .3, ct = T.some(z => z.cap) ? u * 1.9 : u * .2, tn = L.reduce((a, z) => a + z.n + .5, 0), S0 = Math.min(...T.map((z, i) => { const w = side ? b.w * (L[i].n + .5) / tn : b.w, h = (side ? hT : hT / T.length) - hd - ct; return Math.min(w / (L[i].n + .3) * .86, h / (L[i].d * 1.42 + 1), u * (L[i].d ? 2.7 : 4)); })); let x0 = b.x;
      T.forEach((z, i) => { const w = side ? b.w * (L[i].n + .5) / tn : b.w, y0 = side ? bt : bt + i * hT / T.length, h = side ? hT : hT / T.length, ga = Math.min((h - hd - ct - S0) / Math.max(1, L[i].d), S0 * 1.75), st = Math.min(w / (L[i].n + .3), S0 * 1.6), xs = x0 + w / 2 - (L[i].n - 1) * st / 2, dn = L[i].d ? 0 : Math.max(0, (h - hd - ct - S0) / 2); let j = 0;
        const all = z.ex === "all", ex = v => all || (z.ex || []).includes(v.id), pc = v => z.pc === "all" || Array.isArray(z.pc) && z.pc.includes(v.id), P = {}, pos = (v, d) => { const x = v.c ? (pos(v.c[0], d + 1) + pos(v.c[1], d + 1)) / 2 : xs + st * j++; P[v.id] = [x, y0 + dn + hd + S0 / 2 + d * ga]; return x; }; pos(z.t, 0);
        const put = (v, fr, g) => { N.set(v.id, { v:v.v, x:P[v.id][0], y:P[v.id][1], s:S0, pr:pc(v) && isP(v.v) ? 1 : 0, q:(z.q || []).includes(v.id), hl:z.hl === v.id, fr, g }); if(v.c && ex(v)) v.c.forEach(c => { E.push([v.id, c.id]); put(c, v.id, g + 1); }); }; put(z.t, null, 0);
        if(z.hd) C.push(["hd" + z.t.id, clamp(P[z.t.id][0], x0 + u * 2.4, x0 + w - u * 2.4), y0 + dn + u * 1.05, z.hd, u * 5.4, 1.12, true]); if(z.cap) C.push(["cp" + z.t.id, x0 + w / 2, Math.min(y0 + dn + hd + S0 + L[i].d * ga + u * 1.75, y0 + h - u * .3), z.cap, w - u * .5, 1.3]); if(side) x0 += w; });
    }
    if(Gs.length){
      const y0 = T.length ? bt + hT : bt, h = T.length ? H0 - hT : H0, rowsG = g => { if(g.line) return [g.L]; const R = []; g.L.forEach(z => { const r = R.find(x => x[0][1] === z[1]); if(r) r.push(z); else R.push([z]); }); return R; }, I = Gs.map(g => { const R = rowsG(g), c = Math.max(g.cols || 1, ...R.map(r => r.length)), n = Math.max(g.rows || 1, R.length); return { R, c, n }; });
      const hd = Gs.some(g => g.hd) ? u * 1.8 : u * .2, ct = Gs.some(g => g.cap) ? u * 2 : u * .2, pd = Gs.some(g => g.box) ? u * .75 : u * .1, gp = u * .9, fit = across => across ? Math.min((b.w - gp * (Gs.length - 1) - 2 * pd * Gs.length) / I.reduce((a, z) => a + z.c * 1.14, 0), (h - hd - ct - 2 * pd) / (Math.max(...I.map(z => z.n)) * 1.14), u * 3) : Math.min((b.w - 2 * pd) / (Math.max(...I.map(z => z.c)) * 1.14), (h - Gs.length * (hd + ct + 2 * pd)) / (I.reduce((a, z) => a + z.n, 0) * 1.14), u * 3), sa = fit(true), sd = Gs.length > 1 ? fit(false) : 0, ac = M.up ? false : M.across || sa >= sd * .9, s = Math.max(6, ac ? sa : sd), q = s * 1.14;
      const minW = g => Math.max(u * 4.4, g.cap ? Math.min(txW(g.cap, u * 1.2) + u * .6, ac ? (b.w - gp * (Gs.length - 1)) / Gs.length : b.w) : 0), W = I.map((z, i) => Math.max(z.c * q + 2 * pd, Math.min(minW(Gs[i]), b.w))), Hh = I.map(z => z.n * q + 2 * pd), tw = W.reduce((a, v) => a + v, 0) + gp * (Gs.length - 1), th = Hh.reduce((a, v) => a + v, 0) + Gs.length * (hd + ct), mh = Math.max(...Hh); let x = b.x + (b.w - tw) / 2, y = y0 + (h - (ac ? mh + hd + ct : th)) / 2;
      Gs.forEach((g, i) => { const w = W[i], bx = ac ? x : b.x + (b.w - w) / 2, by = y + hd, bh = ac ? mh : Hh[i]; if(g.box) X.push([g.id, bx, by, w, bh, g.box]); const R = I[i].R, ty = by + (bh - R.length * q) / 2;
        R.forEach((r, a) => { const c0 = g.line || g.mid ? bx + (w - r.length * q) / 2 : bx + (w - I[i].c * q) / 2; r.forEach((z, k) => N.set(z[0], { v:z[1], x:c0 + (k + .5) * q, y:ty + (a + .5) * q, s, pr:1, w:z[2], fr:z[3] })); });
        if(g.hd) C.push(["hd" + g.id, bx + w / 2, y + u * 1.15, g.hd, w + gp * .6, 1.12, true]); if(g.cap) C.push(["cp" + g.id, bx + w / 2, by + bh + u * 1.6, g.cap, ac ? Math.max(w, Math.min(w + gp * .7, b.w)) : b.w, 1.2]); yb = Math.max(yb, by + bh + ct); if(ac) x += w + gp; else y += hd + bh + ct; });
    }
    if(T.length) yb = b.y + b.h; if(M.cap) C.push(["cap", b.x + b.w / 2, Math.min(b.y + b.h - u * .55, yb + u * 1.9), M.cap, b.w - u * .5, 1.45]); return { N, E, X, C };
  }
  function pfS(sp, b, A, B, t, o){
    const op = (o && o.o) == null ? 1 : o.o, z1 = t >= 1, a = z1 || A === B ? null : layPf(A, b), c = layPf(B, b), P = new Map(), kx = c.X.concat(a ? a.X.filter(z => !c.X.some(y => y[0] === z[0])) : []);
    kx.forEach(z => { const p = a && a.X.find(y => y[0] === z[0]), q = c.X.find(y => y[0] === z[0]), f = q ? p || !a ? 1 : seg(t, .3, .8) : 1 - seg(t, 0, .4), r = p && q ? [1, 2, 3, 4].map(i => lerp(p[i], q[i], ease(t))) : z.slice(1, 5), K = z[5] === "bag" ? ["#fffbeb", "#d97706"] : z[5] === "out" ? ["#eef2ff", "#6366f1"] : ["#f8fafc", "#94a3b8"]; if(f > .01) sp.push(rawS("bx" + z[0], `<rect x="${f1(r[0])}" y="${f1(r[1])}" width="${f1(r[2])}" height="${f1(r[3])}" rx="${f1(G.u * .8)}" fill="${K[0]}" stroke="${K[1]}" stroke-width="2.2"/>`, { z:0, o:op * f })); });
    const gm = a ? Math.max(1, ...[...c.N].filter(([k, v]) => !a.N.has(k)).map(([, v]) => v.g || 0)) : 1, g0 = a ? Math.min(gm, ...[...c.N].filter(([k]) => !a.N.has(k)).map(([, v]) => v.g || 0)) : 0;
    c.N.forEach((v, k) => { const w = a && a.N.get(k); if(!a){ P.set(k, [v.x, v.y, 1]); nodS(sp, "n" + k, v, op); return; }
      if(w){ const e = ease(seg(t, .04, .84)), n = Object.assign({}, v, { x:lerp(w.x, v.x, e), y:lerp(w.y, v.y, e), s:lerp(w.s, v.s, e), pr:w.w || v.w ? v.pr : lerp(w.pr, v.pr, seg(t, .3, .9)), q:t < .55 ? w.q : v.q, hl:lerp(w.hl ? 1 : 0, v.hl ? 1 : 0, t) || false }); P.set(k, [n.x, n.y, 1]); nodS(sp, "n" + k, n, op); return; }
      const m = gm - g0 + 1, i = (v.g || 0) - g0, e = v.g ? ease(seg(t, i / m * .86, (i + 1) / m * .86 + .12)) : seg(t, .4, .9), f = v.fr && (P.get(v.fr) || a.N.has(v.fr) && [a.N.get(v.fr).x, a.N.get(v.fr).y, 1]), n = Object.assign({}, v, f ? { x:lerp(f[0], v.x, e), y:lerp(f[1], v.y, e) } : {}), q = v.g ? Math.min(1, e * 2.5) : e; if(v.g) n.pr = v.pr * seg(e, .7, 1); P.set(k, [n.x, n.y, q]); nodS(sp, "n" + k, n, op * q); });
    if(a) a.N.forEach((v, k) => { if(!c.N.has(k)){ P.set(k, [v.x, v.y, 1 - seg(t, 0, .35)]); nodS(sp, "n" + k, v, op * (1 - seg(t, 0, .35))); } });
    let s = ""; const ln = ([i, j], f) => { const p = P.get(i), q = P.get(j); if(p && q && f * q[2] > .01) s += `<line x1="${f1(p[0])}" y1="${f1(p[1])}" x2="${f1(q[0])}" y2="${f1(q[1])}" stroke="#94a3b8" stroke-width="2.4" opacity="${(f * q[2]).toFixed(2)}"/>`; }; c.E.forEach(e => ln(e, 1)); if(a) a.E.forEach(e => { if(!c.E.some(y => y[0] === e[0] && y[1] === e[1])) ln(e, 1 - seg(t, 0, .3)); }); if(s) sp.push(rawS("pfe", s, { z:1, o:op }));
    const cc = (z, f, k) => { const h2 = Math.min(z[4], txW(z[3], G.u * z[5], z[6] ? "ui" : "mt")) / 2; if(f > .02) fitS(sp, "pc" + z[0] + k, clamp(z[1], b.x + h2, Math.max(b.x + h2, b.x + b.w - h2)), z[2], z[3], z[4], G.u * z[5], { c:z[6] ? COL.muted : COL.ink, cls:z[6] ? "ui" : "mt", o:op * f }); };
    if(!a) c.C.forEach(z => cc(z, 1, "")); else new Set(c.C.concat(a.C).map(z => z[0])).forEach(k => { const p = a.C.find(z => z[0] === k), q = c.C.find(z => z[0] === k), e = ease(t); if(p && q && p[3] === q[3]) cc([k, lerp(p[1], q[1], e), lerp(p[2], q[2], e), q[3], lerp(p[4], q[4], e), q[5], q[6]], 1, ""); else { if(p) cc(p, 1 - seg(t, 0, .3), "~"); if(q) cc(q, seg(t, .65, 1), ""); } });
  }

  /* ---------------- blocks, cut into groups of k ---------------- */
  const CUT = new Map();
  /* the groups of k in one ten (a row of 10) or one hundred (10 rows of 10): boxes [x, y, w, h], and the cells that are left over */
  function cutB(p, k){
    const key = p + "/" + k; let z = CUT.get(key); if(z) return z; const g = [], l = [];
    if(p === 1){ const m = Math.floor(10 / k); for(let i = 0; i < m; i++) g.push([i * k, 0, k, 1]); for(let i = m * k; i < 10; i++) l.push([i, 0]); }
    else if(k === 4) for(let i = 0; i < 25; i++) g.push([i % 5 * 2, Math.floor(i / 5) * 2, 2, 2]);
    else { const m = Math.floor(10 / k), w = m * k; for(let r = 0; r < 10; r++) for(let i = 0; i < m; i++) g.push([i * k, r, k, 1]); for(let c = w; c < 10; c++){ for(let i = 0; i < m; i++) g.push([c, i * k, 1, k]); for(let r = w; r < 10; r++) l.push([c, r]); } }
    z = { g, l }; CUT.set(key, z); return z;
  }
  const VI = { f:"#ede9fe", l:"#7c3aed", d:"#6d28d9" }, ORL = { f:"#fdba74", l:"#c2410c" }, colR = (n, w) => { const c = Math.min(n, w); return [c, Math.ceil(n / Math.max(1, c))]; };
  function layDv(M, b){
    const u = G.u, D = M.D, nz = D.map((d, i) => d ? i : -1).filter(i => i >= 0), one = D.reduce((a, d) => a + d, 0) === 1 && !D[0], ct = u * (M.cap || M.rc ? 2.2 : .4), lb = u * 1.9, H = b.h - ct - lb, W = b.w - u * .4, P = [];
    if(one){ const i = nz[0], U = i === 1 ? Math.min(W / 10.2, u * 3.4, H * .5) : Math.min(W / 10.2, H / 10.2); P.push({ i, x:b.x + b.w / 2 - 5 * U, y:b.y + (H - (i === 1 ? U : 10 * U)) / 2, U, rot:false }); return { P, U, L:[[i, b.x + b.w / 2, P[0].y + (i === 1 ? U : 10 * U) + u * 1.55, W]], ct }; }
    /* hundreds in rows, tens standing up beside each other, ones in threes; each column is at least as wide as its name */
    const h = D[2] || 0, tn = D[1] || 0, on = D[0], nw = i => txW(plc(D[i], i), u * 1.02, "ui") + u * .7, tr0 = r => tn > 5 && r > 1 ? 2 : 1, cols = (c, U) => { const r = Math.ceil(h / c), tc = Math.ceil(tn / tr0(r)); return [h ? Math.max((c * 10.7 - .7) * U, nw(2)) : 0, tn ? Math.max((tc * 1.45 - .45) * U, nw(1)) : 0, Math.max(3.6 * U, nw(0))]; }; let best = null;
    for(let c = 1; c <= Math.max(1, h); c++){ const r = Math.ceil(h / c) || 1, tr = tr0(r), hh = Math.max(h ? r * 10.7 : 0, tn ? tr * 10.7 : 0, 3.9); let U = Math.min(H / hh, u * 1.5); for(let i = 0; i < 60 && cols(c, U).reduce((a, v) => a + v, 0) + 1.8 * U > W; i++) U *= .95; if(!best || U > best.U + 1e-6) best = { U, c, tr }; }
    const { U, c, tr } = best, cw = cols(c, U), gp = .9 * U, tw = cw.filter(v => v).reduce((a, v) => a + v, 0) + gp * (cw.filter(v => v).length - 1), L = [], y0 = b.y, col = rows => y0 + (H - rows * U) / 2; let x = b.x + (b.w - tw) / 2;
    if(h){ const r = Math.ceil(h / c), y = col(r * 10.7 - .7), x0 = x + (cw[0] - (c * 10.7 - .7) * U) / 2; for(let i = 0; i < h; i++){ const rr = Math.floor(i / c), m = rr === r - 1 ? h - rr * c : c; P.push({ i:2, x:x0 + ((c - m) * 5.35 + (i % c) * 10.7) * U, y:y + rr * 10.7 * U, U }); } L.push([2, x + cw[0] / 2, 0, cw[0]]); x += cw[0] + gp; }
    if(tn){ const tc = Math.ceil(tn / tr), y = col(tr * 10.7 - .7), x0 = x + (cw[1] - (tc * 1.45 - .45) * U) / 2; for(let i = 0; i < tn; i++) P.push({ i:1, x:x0 + (i % tc) * 1.45 * U, y:y + Math.floor(i / tc) * 10.7 * U, U, rot:true }); L.push([1, x + cw[1] / 2, 0, cw[1]]); x += cw[1] + gp; }
    { const [cc, rr] = colR(on, 3), y = col(rr * 1.3 - .3), x0 = x + (cw[2] - 3.6 * U) / 2; for(let i = 0; i < on; i++) P.push({ i:0, x:x0 + ((3 - cc) * .65 + (i % cc) * 1.3) * U, y:y + Math.floor(i / cc) * 1.3 * U, U }); L.push([0, x + cw[2] / 2, 0, cw[2]]); }
    const yb = Math.max(b.y + H * .3, ...P.map(q => q.y + (q.i === 0 ? 1 : 10) * q.U)); L.forEach(z => { z[2] = Math.min(b.y + H + u * 1.5, yb + u * 1.75); }); return { P, U, L, ct };
  }
  const PLN = ["one", "ten", "hundred"], plc = (n, i) => `${n} ${PLN[i]}${n === 1 ? "" : "s"}`;
  function dvS(sp, b, A, B, t, o){
    const op = (o && o.o) == null ? 1 : o.o, u = G.u, z = t >= 1, D = B.D, k = B.k, F = layDv(B, b), sv = (M, i) => (Array.isArray(M.s) ? M.s[i] : M.s) || 0, lv = i => z ? sv(B, i) : lerp(sv(A, i), sv(B, i), t), pa = A.pile || 0, pb = B.pile || 0, pq = z ? pb : lerp(pa, pb, t), pl = Math.min(1, pq), left = []; let s0 = "", s1 = "";
    F.P.forEach(q => { const U = q.U, a = lv(q.i), ct = Math.min(1, a), fd = Math.max(0, a - 1) * .86, ox = 1 - pl; const px = (c, r) => q.rot ? [q.x + r * U, q.y + (9 - c) * U] : [q.x + c * U, q.y + r * U], bx = q.i === 0 ? [1, 1] : q.i === 1 ? q.rot ? [1, 10] : [10, 1] : [10, 10];
      const base = (f, l, sw, oo) => `<rect x="${f1(q.x)}" y="${f1(q.y)}" width="${f1(bx[0] * U)}" height="${f1(bx[1] * U)}" fill="${f}" stroke="${l}" stroke-width="${sw}" opacity="${oo.toFixed(2)}"/>`;
      if(q.i === 0){ left.push([q.x, q.y, U, ct]); return; }
      let gr = ""; if(U > 2.4){ for(let i = 1; i < 10; i++){ if(bx[0] === 10) gr += `M${f1(q.x + i * U)} ${f1(q.y)}v${f1(bx[1] * U)}`; if(bx[1] === 10) gr += `M${f1(q.x)} ${f1(q.y + i * U)}h${f1(bx[0] * U)}`; } }
      const C = cutB(q.i, k), vis = (1 - fd) * ox; s0 += base(VI.f, VI.l, 1.6, Math.max(vis, ox * .12)) + (gr ? `<path d="${gr}" stroke="${VI.l}" stroke-opacity="${(.4 * vis).toFixed(2)}" stroke-width="${U < 6 ? .7 : 1}" fill="none"/>` : "");
      if(ct > .01){ let g1 = "", g2 = ""; C.g.forEach((g, j) => { const [x, y] = q.rot ? [q.x, q.y + (10 - g[0] - g[2]) * U] : [q.x + g[0] * U, q.y + g[1] * U], w = (q.rot ? g[3] : g[2]) * U, h = (q.rot ? g[2] : g[3]) * U, e = Math.min(1.2, U * .09), p = `M${f1(x + e)} ${f1(y + e)}h${f1(w - 2 * e)}v${f1(h - 2 * e)}h${f1(-(w - 2 * e))}Z`; if((k === 4 && q.i === 2 ? g[0] / 2 + g[1] / 2 : g[2] === 1 && q.i === 2 && k !== 1 ? g[1] / k : Math.floor(g[0] / k) + g[1]) % 2) g1 += p; else g2 += p; }); const sw = U < 7 ? 1.2 : 2; s0 += `<g opacity="${(ct * vis).toFixed(2)}"><path d="${g1}" fill="#c4b5fd" stroke="${VI.d}" stroke-width="${sw}"/><path d="${g2}" fill="#f5f3ff" stroke="${VI.d}" stroke-width="${sw}"/>${gr ? `<path d="${gr}" stroke="${VI.l}" stroke-opacity=".45" stroke-width="${U < 6 ? .6 : 1}" fill="none"/>` : ""}</g>`; }
      C.l.forEach(c => { const [x, y] = px(c[0], c[1]); left.push([x, y, U, ct, true]); }); });
    if(s0) sp.push(rawS("dvb", s0, { z:0, o:op }));
    /* what is left over: where it is, and its place in the pile */
    const n = left.length, uu = Math.min(u * 1.5, (b.w - u) / 10.5), Hp = b.h - F.ct - u * .5, gN = Math.ceil(n / k) || 1, line = i => { const c = Math.min(10, n), r = Math.ceil(n / c), U = Math.min(uu, Hp / (r * 1.25)); return [b.x + b.w / 2 - c * 1.2 * U / 2 + (i % c) * 1.2 * U, b.y + Hp / 2 - r * 1.2 * U / 2 + Math.floor(i / c) * 1.2 * U, U]; };
    let cb = null; for(let c = 1; c <= gN; c++){ const r = Math.ceil(gN / c), U = Math.min(b.w / (c * (k * 1.12 + 1.1)), Hp / (r * 1.95), u * 2.3); if(!cb || U > cb.U + 1e-6) cb = { U, c, r }; }
    const gx = i => { const { U, c, r } = cb, g = Math.floor(i / k), q = Math.floor(g / c), m = q === r - 1 ? gN - q * c : c, w = k * 1.12 + 1.1; return [b.x + b.w / 2 - m * w * U / 2 + ((g % c) * w + .55 + (i % k) * 1.12) * U, b.y + Hp / 2 - r * 1.95 * U / 2 + (q * 1.95 + .45) * U, U]; }, g2 = clamp(pq - 1, 0, 1);
    if(g2 > .01 && n){ let s = ""; const full = Math.floor(n / k); for(let g = 0; g < gN; g++){ const [x, y, U] = gx(g * k), ok = g < full; s += `<rect x="${f1(x - U * .22)}" y="${f1(y - U * .22)}" width="${f1((k * 1.12 + .32) * U)}" height="${f1(1.44 * U)}" rx="${f1(U * .3)}" fill="${ok ? "#ecfdf5" : "#fff1f2"}" stroke="${ok ? "#059669" : "#e11d48"}" stroke-width="2.4"${ok ? "" : ' stroke-dasharray="6 5"'}/>`; } sp.push(rawS("dvg", s, { z:1, o:op * seg(g2, .4, 1) })); }
    left.forEach((q, i) => { const p1 = line(i), p2 = gx(i), e = z ? pl : ease(clamp(pl * 1.35 - (n > 1 ? i / (n - 1) : 0) * .35, 0, 1)), x = lerp(lerp(q[0], p1[0], e), p2[0], g2), y = lerp(lerp(q[1], p1[1], e), p2[1], g2), U = lerp(lerp(q[2], p1[2], e), p2[2], g2), c = q[3], vis = q[4] ? c : 1; const R = (f, l, oo) => `<rect x="${f1(x)}" y="${f1(y)}" width="${f1(U)}" height="${f1(U)}" fill="${f}" stroke="${l}" stroke-width="${U < 6 ? 1.2 : 1.8}" opacity="${oo.toFixed(2)}"/>`; if(!q[4] && c < 1) s1 += R(VI.f, VI.l, 1 - c); if(vis * c > .01) s1 += R(ORL.f, ORL.l, c); });
    if(s1) sp.push(rawS("dvl", s1, { z:2, o:op }));
    F.L.forEach(q => { const f = 1 - pl; if(f > .02) fitS(sp, "dvn" + q[0], q[1], q[2], plc(D[q[0]], q[0]), q[3] + u * .1, u * 1.02, { cls:"ui", c:COL.muted, o:op * f }); });
    swapC(A.cap, B.cap, z ? 1 : t, (h, p, kk) => { if(p > .02) fitS(sp, "dvC" + kk, b.x + b.w / 2, b.y + b.h - u * .55, h, b.w - u * .5, u * 1.45, { o:op * p }); });
  }

  /* ---------------- the digits on cards ---------------- */
  const PLW = ["ones", "tens", "hundreds", "thousands"];
  function dgS(sp, b, A, B, t, o){
    const op = (o && o.o) == null ? 1 : o.o, u = G.u, z = t >= 1, D = B.D, n = D.length, tk = B.tk || A.tk ? u * 3 : 0, w = Math.min(u * 6, (b.w - u) / n), h = Math.min(w * 1.12, b.h - u * 5.2 - tk), ch = Math.min(h, u * 6.2), cw = Math.min(w * .88, ch * .96), y = b.y + Math.max(0, (b.h - ch - u * 5 - tk) / 2), x0 = b.x + b.w / 2 - n * w / 2, on = M => i => !M.on || M.on.includes(n - 1 - i);
    D.forEach((d, i) => { const e = lerp(on(A)(i) ? 1 : 0, on(B)(i) ? 1 : 0, z ? 1 : t), lit = lerp(A.on && on(A)(i) ? 1 : 0, B.on && on(B)(i) ? 1 : 0, z ? 1 : t), x = x0 + (i + .5) * w, f = lerp(.32, 1, e), R = (fl, l, da) => `<rect x="${f1(x - cw / 2)}" y="${f1(y)}" width="${f1(cw)}" height="${f1(ch)}" rx="${f1(cw * .14)}" fill="${fl}" stroke="${l}" stroke-width="2.4"${da ? ' stroke-dasharray="7 6"' : ""}/>`;
      sp.push(rawS("dg" + i, (d == null ? R("#fdf2f8", "#db2777", true) : R("#fff", "#475569")) + (lit > .01 && d != null ? `<g opacity="${lit.toFixed(2)}">${R("#fff7ed", "#c2410c")}</g>` : ""), { z:1, o:op * f })); const fs = Math.min(ch * .62, cw * .8); sp.push(txS("dgt" + i, x, y + ch / 2 + fs * .34, d == null ? "?" : d, { fs, fix:true, own:true, halo:false, z:2, c:d == null ? "#db2777" : lit > .5 ? ORL.l : COL.ink, o:op * f })); fitS(sp, "dgw" + i, x, y + ch + u * 1.4, PLW[n - 1 - i], w - u * .2, u * .95, { cls:"ui", c:COL.muted, o:op * f }); });
    swapC(A.cap, B.cap, z ? 1 : t, (hh, p, k) => { if(p > .02) fitS(sp, "dgC" + k, b.x + b.w / 2, y + ch + u * 3.8, hh, b.w - u * .5, u * 1.45, { o:op * p }); });
    const Tk = B.tk || A.tk; if(Tk){ const f = z || B.tk && A.tk ? 1 : B.tk ? seg(t, .3, 1) : 1 - seg(t, 0, .4), m = Tk.length, q = Math.min(u * 4.2, (b.w - u * .4) / m), yy = y + ch + u * 5; Tk.forEach(([k, ok], i) => { const x = b.x + b.w / 2 + (i - (m - 1) / 2) * q; sp.push(rawS("tk" + i, `<rect x="${f1(x - q * .46)}" y="${f1(yy)}" width="${f1(q * .92)}" height="${f1(u * 2.1)}" rx="${f1(u * .5)}" fill="${ok ? "#dcfce7" : "#f1f5f9"}" stroke="${ok ? "#16a34a" : "#94a3b8"}" stroke-width="2"/>`, { z:1, o:op * f })); fitS(sp, "tkt" + i, x, yy + u * 1.45, `${k} ${ok ? "✓" : "✗"}`, q * .84, u * 1.15, { c:ok ? "#15803d" : COL.muted, halo:false, o:op * f }); }); }
  }
  /* ---------------- a row of numbers, some of them ringed ---------------- */
  function tkS(sp, b, A, B, t, o){
    const op = (o && o.o) == null ? 1 : o.o, u = G.u, z = t >= 1, L = B.L, n = L.length, ct = u * 2.2; let bs = null; for(let c = 1; c <= n; c++) if(n % c === 0){ const r = n / c, s = Math.min((b.w - u) / (c * 1.14), (b.h - ct) / (r * 1.2), u * 3.6); if(!bs || s > bs.s + 1e-6) bs = { s, c, r }; }
    const { s, c, r } = bs, x0 = b.x + b.w / 2 - c * 1.14 * s / 2, y0 = b.y + (b.h - ct - r * 1.2 * s) / 2, hi = (M, v) => (M.hl || []).includes(v) ? 1 : 0;
    L.forEach((v, i) => { const x = x0 + (i % c + .5) * 1.14 * s, y = y0 + (Math.floor(i / c) + .5) * 1.2 * s, f = lerp(hi(A, v), hi(B, v), z ? 1 : seg(t, i / n * .5, i / n * .5 + .5)), R = (fl, l) => `<rect x="${f1(x - s / 2)}" y="${f1(y - s / 2)}" width="${f1(s)}" height="${f1(s)}" rx="${f1(s * .22)}" fill="${fl}" stroke="${l}" stroke-width="2.4"/>`; sp.push(rawS("tr" + i, R("#fff", "#94a3b8") + (f > .01 ? `<g opacity="${f.toFixed(2)}">${R("#ccfbf1", "#0f766e")}</g>` : ""), { z:1, o:op })); sp.push(txS("trt" + i, x, y + s * .18, String(v), { fs:s * .5, fix:true, own:true, halo:false, z:2, c:f > .5 ? "#0f766e" : COL.ink, o:op })); });
    swapC(A.cap, B.cap, z ? 1 : t, (h, p, k) => { if(p > .02) fitS(sp, "trC" + k, b.x + b.w / 2, y0 + r * 1.2 * s + u * 1.7, h, b.w - u * .5, u * 1.35, { o:op * p }); });
  }
  /* ---------------- every number that some tiles can make ---------------- */
  function gdS(sp, b, A, B, t, o){
    const op = (o && o.o) == null ? 1 : o.o, u = G.u, z = t >= 1, { p, a, q, c } = B, ct = u * 2.2, W = a + 1, R = c + 1, hw = Math.min(b.w * .24, u * 5.4), hh = u * 2.6, sw = Math.min((b.w - hw - u * .4) / W, u * 6), sh = Math.min((b.h - hh - ct) / R, sw * .8, u * 3.6), x0 = b.x + (b.w - hw - W * sw) / 2 + hw, y0 = b.y + (b.h - ct - hh - R * sh) / 2 + hh, wd = (k, v) => v === 0 ? `no ${k}s` : v === 1 ? `one ${k}` : `${wN(v)} ${k}s`;
    for(let i = 0; i < W; i++){ fitS(sp, "gdh" + i, x0 + (i + .5) * sw, y0 - u * .75, wd(p, i), sw - u * .3, u, { cls:"ui", c:pcO(p), o:op }); } for(let j = 0; j < R; j++) fitS(sp, "gdv" + j, x0 - hw / 2, y0 + (j + .5) * sh + u * .35, wd(q, j), hw - u * .4, u, { cls:"ui", c:pcO(q), o:op });
    const sh1 = (M, i, j) => M.f === 2 || M.f === 1 && i + j === 0 ? 1 : 0; let s = ""; for(let j = 0; j < R; j++) for(let i = 0; i < W; i++){ const f = z ? sh1(B, i, j) : lerp(sh1(A, i, j), sh1(B, i, j), seg(t, (i + j * W) / (W * R) * .6, (i + j * W) / (W * R) * .6 + .4)), x = x0 + i * sw, y = y0 + j * sh; s += `<rect x="${f1(x + 2)}" y="${f1(y + 2)}" width="${f1(sw - 4)}" height="${f1(sh - 4)}" rx="${f1(u * .45)}" fill="${f > .5 ? "#eef2ff" : "#fff"}" stroke="${f > .5 ? "#6366f1" : "#cbd5e1"}" stroke-width="2"/>`; if(f > .02) sp.push(txS(`gdt${i}.${j}`, x + sw / 2, y + sh / 2 + Math.min(sh * .5, u * 1.5) * .34, nS(pwV(p, i) * pwV(q, j)), { fs:Math.min(sh * .5, u * 1.5), fix:true, own:true, halo:false, z:2, o:op * f })); } sp.push(rawS("gdr", s, { z:0, o:op }));
    swapC(A.cap, B.cap, z ? 1 : t, (h, v, k) => { if(v > .02) fitS(sp, "gdC" + k, b.x + b.w / 2, y0 + R * sh + u * 1.8, h, b.w - u * .5, u * 1.35, { o:op * v }); });
  }


  /* =====================================================================
     WORDS AND SMALL PARTS
     ===================================================================== */
  const until = (f, ok, alt) => { for(let i = 0; i < 600; i++){ const q = f(); if(q && ok(q)) return q; } return alt; };
  const hsh = s => { let h = 7; for(const c of String(s)) h = (h * 31 + c.charCodeAt(0)) >>> 0; return h; }, WHO = ["Ben", "Priya", "Noah", "Zara", "Leo", "Isla"];
  const LG = h => h.replace('class="nw eqn"', 'class="eqn lg"').replace(/ ([×+]) /g, " $1 \u200b"), HP = s => String(s).length > 22 ? LG(H(s)) : H(s), up1 = z => z.charAt(0).toUpperCase() + z.slice(1);
  /* a question with numbers for answers: the right one, then wrong ones; any that come to the same number are left out */
  function askN(q, v, yes, L, o){ const seen = new Set([v]), out = [[nS(v), Yes(yes)]]; L.forEach(z => { if(!z || !isFinite(z[0]) || !isInt(z[0]) || z[0] < 0 || seen.has(z[0]) || out.length > 2) return; seen.add(z[0]); out.push([nS(z[0]), z[1]]); }); return askD(q, out, o); }
  /* a short sum stays on one line */
  const nwS = h => String(h).split(/(<[^>]*>)/).map(z => z[0] === "<" ? z : z.replace(/\d[\d\u202F.]*(?: [+\u2212×÷=] \d[\d\u202F.]*)+/g, m => m.length < 21 ? `<span class="nw0">${m}</span>` : m.replace(/ = (?=[^=]*$)/, " =\u00a0"))).join("");
  /* primes as small tiles in a line of words */
  const pt = (p, m) => `<span class="pt${m ? " m" : ""}" style="background:${pcO(p)}">${p}</span>`, pts = L => `<span class="pts${L.length > 5 ? " lg" : ""}">${L.map(p => pt(p)).join(L.length > 5 ? "\u200b" : "")}</span>`;
  const nTm = (n, p) => `${n === 0 ? "no" : wN(n)} ${p}${n === 1 ? "" : "s"}`, isAre = n => n === 1 ? "is" : "are", gcdN = (a, b) => b ? gcdN(b, a % b) : a, eN = (n, p) => { let e = 0; while(n > 0 && n % p === 0){ n /= p; e++; } return e; };
  const dvd = (n, d) => { const r = n % d, a = (n - r) / d; return a === 0 ? `${nS(n)} is less than ${d}` : `${nS(n)} = ${nS(a)} × ${d}${r ? ` + ${r}` : ""}`; };

  /* =====================================================================
     THE QUESTIONS
     1  { k:"dv", N, d } does d go into N (2, 3, 4, 5 or 10) · { k:"six", N } the test for 6 · { k:"all", N } which of the six go in · { k:"gap", D, d } a digit is missing; d is 6 or 12
     2  { k:"tr", N, A:[a, b], mn } two teams (mn: Team B takes the smallest prime each time) · { k:"er", m, x } a tree that stopped too soon, at x · { k:"up", N, hd } numbers are missing from the tree
     3  { k:"gi", N, d, e, rv } d goes in and e doesn’t · { k:"go", N, d } one number to try · { k:"fc", N } every number the tiles can make · { k:"pr", p, q } is p × q prime? · { k:"ad", N, d } which tiles are missing?
     4  { k:"bag", N, m } share the tiles into m bags · { k:"fx", N } what is needed to make a square number
     ===================================================================== */
  const TR = { sweet:[12, 18, 20, 24, 28, 36, 40, 45, 50, 54, 56, 60], mild:[72, 80, 84, 90, 96, 100, 108, 120, 126, 132, 140, 144, 150, 160, 168, 180, 200], med:[216, 225, 240, 252, 270, 280, 300, 336, 360, 400, 420, 450, 500] };
  const LOOK = [51, 57, 87, 91, 93, 69, 39, 49, 119, 133], FC = [12, 18, 20, 24, 28, 36, 40, 45, 48, 50, 54, 56, 72, 80, 100, 108, 144];
  const BAG = { sweet:[[36, 100, 16, 81, 64, 225], [12, 18, 20, 45, 28, 50]], mild:[[144, 196, 225, 400, 324, 441], [72, 90, 180, 200, 150, 108]], med:[[216, 64, 27, 1000, 125, 343, 512], [72, 108, 144, 24, 54, 200]] }, FX = [12, 18, 20, 45, 50, 72, 60, 28, 24, 54, 75, 98, 90, 32, 27];
  const dg = (n, i) => Math.floor(n / pwV(10, i)) % 10, sumD = n => [...String(n)].reduce((a, z) => a + +z, 0);
  function mk1(l){
    if(l === "sweet" || l === "mild"){ const d = pick(l === "sweet" ? [2, 5, 10] : [3, 4]), y = Math.random() < .5; return until(() => ({ k:"dv", N:rnd(1, 3) * 100 + rnd(1, 6) * 10 + rnd(0, 9), d }), q => (q.N % d === 0) === y && (d === 10 && y || q.N % 10 > 0), { k:"dv", N:374, d }); }
    if(l === "med"){ if(Math.random() < .5) return until(() => ({ k:"six", N:rnd(102, 998) }), q => { const s = q.N % 6; return !/0/.test(q.N) && (s === 0 || q.N % 2 === 0 || q.N % 3 === 0) && (s === 0) === (hsh(q.N) % 2 === 0); }, { k:"six", N:234 }); return until(() => ({ k:"all", N:rnd(1111, 9999) }), q => !/0.*[1-9]$/.test(q.N) && [2, 3, 4, 5, 10].filter(d => q.N % d === 0).length > (hsh(q.N) % 3 ? 1 : 0), { k:"all", N:1374 }); }
    if(Math.random() < .55) return until(() => ({ k:"gap", D:[String(rnd(1, 9)), String(rnd(1, 9)), null], d:6 }), q => gapR(q).ok, { k:"gap", D:["4", "7", null], d:6 }); return until(() => ({ k:"gap", D:[String(rnd(1, 9)), null, String(pick([2, 4, 6, 8]))], d:12 }), q => gapR(q).ok, { k:"gap", D:["5", null, "4"], d:12 });
  }
  /* the digits that would fit: a after the first test, b after both */
  function gapR(q){ const L = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9], n = x => +q.D.map(z => z == null ? x : z).join(""), t1 = q.d === 6 ? 3 : 4, t2 = q.d === 6 ? 2 : 3, a = L.filter(x => n(x) % t1 === 0), b = a.filter(x => n(x) % t2 === 0); return { a, b, n, t1, t2, ok:a.length > 1 && b.length > 0 && b.length < a.length, s:q.D.reduce((s, z) => s + (z == null ? 0 : +z), 0) }; }
  function mk2(l){
    if(l === "sweet" || l === "mild" || l === "med" && Math.random() < .55){ const N = pick(TR[l]), P = pairsN(N); return Object.assign({ k:"tr", N, A:P[P.length - 1 - (P.length > 2 && Math.random() < .3 ? 1 : 0)] }, l === "med" ? { mn:1 } : {}); }
    if(l === "med") return { k:"er", m:pick([2, 3, 4, 6]), x:pick(LOOK) }; return { k:"up", N:pick([36, 60, 72, 84, 90, 100, 120, 126, 132, 140, 150, 180]), hd:rnd(0, 1) };
  }
  const goodD = (N, x) => x > 3 && x < N && !isP(x) && pfs(x).length < 5;
  function giQ(N){ const D = facsN(N).filter(x => goodD(N, x) && x <= 60), E = []; for(let x = 4; x <= 48; x++) if(N % x && !isP(x) && pfs(x).length < 5 && expo(x).filter(([p, e]) => eN(N, p) < e).length === 1 && expo(x).some(([p]) => N % p === 0) && Math.max(...pfs(x)) < 12) E.push(x); return { k:"gi", N, d:pick(D), e:pick(E), rv:rnd(0, 1) }; }
  function mk3(l){
    if(l === "sweet") return giQ(pick([30, 42, 60, 66, 70, 84, 90])); if(l === "mild") return giQ(pick([72, 100, 108, 120, 126, 140, 150, 180, 200, 132])); if(l === "med") return Math.random() < .45 ? giQ(pick([240, 252, 300, 360, 420, 450, 504])) : { k:"fc", N:pick(FC) };
    if(Math.random() < .5) return until(() => ({ k:"pr", p:pick([7, 11, 13, 17]), q:pick([11, 13, 17, 19, 23]) }), q => q.p < q.q && q.p * q.q < 400, { k:"pr", p:13, q:17 }); return until(() => ({ k:"ad", N:pick([30, 42, 60, 70, 84, 90, 45, 50, 66, 100, 20]), d:pick([8, 9, 12, 16, 18, 24, 27, 36, 40]) }), q => { const m = q.d / gcdN(q.N, q.d); return m > 1 && m < 7 && gcdN(q.N, q.d) > 1; }, { k:"ad", N:60, d:8 });
  }
  const mk4 = l => l === "spicy" ? { k:"fx", N:pick(FX) } : { k:"bag", N:pick(BAG[l][Math.random() < .6 ? 0 : 1]), m:l === "med" ? 3 : 2 };
  function derive(q){
    const k = q.k; if(q.tab === 1){ if(k === "gap") return gapR(q); const N = q.N, L = [...String(N)].map(Number).reverse(); return { D:L, s:sumD(N), l1:L[0], l2:N % 100, r:N % (q.d || 6) }; }
    if(q.tab === 2){ const N = k === "er" ? q.m * q.x : q.N, P = pairsN(N); if(k === "tr"){ const o = P.filter(z => z[0] !== q.A[0]); return { N, P, o, tA:mkT(N, "A", "bal", q.A) }; } if(k === "er"){ const t = { id:"A", v:N, c:[mkT(q.m, "A0", "bal"), mkT(q.x, "A1", "bal")] }; return { N, P, t, y:pfs(q.x) }; } const t = mkT(N, "A", q.hd ? "bal" : { [N]:P[Math.max(0, P.length - 2)] }), I = allT(t).filter(z => z.c && z.id !== "A"); return { N, P, t, h:I.sort((a, b) => b.id.length - a.id.length || b.v - a.v)[0] }; }
    if(q.tab === 3){ const N = k === "pr" ? q.p * q.q : q.N; return { N, E:expo(N), T:tileIds(N), m:k === "ad" ? q.d / gcdN(N, q.d) : 0 }; }
    const m = q.m || 2, E = expo(q.N), lo = E.reduce((a, [p, e]) => a * pwV(p, e % m), 1), ro = E.reduce((a, [p, e]) => a * pwV(p, Math.floor(e / m)), 1), fx = E.reduce((a, [p, e]) => a * (e % m ? pwV(p, m - e % m) : 1), 1); return { N:q.N, m, E, T:tileIds(q.N), lo, ro, ok:lo === 1, fx, r2:Math.round(Math.pow(q.N * fx, 1 / m)) };
  }
  const qSig = q => JSON.stringify([q.tab, q.k, q.N, q.d, q.e, q.rv, q.D, q.A, q.mn, q.m, q.x, q.hd, q.p, q.q]);
  const okQ = () => ({ ok:true });
  const LMIX = ["sweet", "mild", "mild", "med", "med", "spicy"];
  const FIRST = {
    1:{ sweet:{ k:"dv", N:374, d:5 }, mild:{ k:"dv", N:237, d:3 }, med:{ k:"six", N:234 }, spicy:{ k:"gap", D:["4", "7", null], d:6 } },
    2:{ sweet:{ k:"tr", N:24, A:[4, 6] }, mild:{ k:"tr", N:72, A:[8, 9] }, med:{ k:"tr", N:360, A:[18, 20], mn:1 }, spicy:{ k:"up", N:84, hd:1 } },
    3:{ sweet:{ k:"gi", N:60, d:12, e:8, rv:0 }, mild:{ k:"gi", N:180, d:12, e:8, rv:1 }, med:{ k:"fc", N:72 }, spicy:{ k:"pr", p:13, q:17 } },
    4:{ sweet:{ k:"bag", N:36, m:2 }, mild:{ k:"bag", N:144, m:2 }, med:{ k:"bag", N:216, m:3 }, spicy:{ k:"fx", N:72 } }
  };
  function atLev(t, l, i){ if(!FIRST[1][l]) l = "sweet"; const q = i === 0 ? JSON.parse(JSON.stringify(FIRST[t][l])) : [mk1, mk2, mk3, mk4][t - 1](l); return Object.assign({ tab:t, l }, q); }
  const makeQ = (t, set) => atLev(t, set.lev === "mix" ? pick(LMIX) : set.lev);
  const DEFQ = {}; TABS.forEach(t => { DEFQ[t] = () => atLev(t, S.set.lev === "mix" ? "sweet" : S.set.lev, 0); });
  const outcomeOf = () => ["MA4-IND-C-01", "Divisibility tests, prime factors in index form, and square and cube numbers from their primes"];

  /* =====================================================================
     THE STEPS. st0 the picture before the answer, stV(v) after it, fin() at the end of the step
     ===================================================================== */
  function stepsFor(add0, q, R, set){ const add1 = mixAdd(add0, q), add = (id, t, tip, o) => { const a = o && o.ask; if(a && a.why) Object.keys(a.why).forEach(k => { a.why[k] = nwS(a.why[k]); }); if(o && typeof o.say === "string") o.say = nwS(o.say); add1(id, t, tip, o); }; [steps1, steps2, steps3, steps4][q.tab - 1](add, q, R, set); add("live", "Explore", ["Change the digits, or what goes in. What is left over?", "Break the numbers up, one at a time, until every number is prime.", "Add or take away a tile. What goes into the number now?", "Add or take away a tile. When can the bags be equal?"][q.tab - 1], liveD()); }
  const GO = (d, V, y) => y ? `${d} goes into ${V}` : `${d} doesn’t go into ${V}`;

  /* ---------------- 1: does it go in? ---------------- */
  function steps1(add, q, R, set){ ({ dv:goS, six:sixS, all:allS, gap:gapS })[q.k](add, q, R, set); }
  const dv = (D, k, s, o) => Object.assign({ m:"dv", D, k, s }, o || {});
  /* numbers to try the test on: [one it goes into, two it doesn't] */
  const TRY = { 2:[[1358, 2190, 734, 5576], [1223, 2221, 4067, 2225]], 5:[[1235, 4170, 2385, 7640], [553, 5551, 1508, 5052]], 10:[[1340, 2950, 4070, 3210], [1003, 2105, 3001, 1015]], 4:[[1316, 2532, 1908, 3524], [1814, 4442, 2434, 3034]], 3:[[1245, 2571, 4017, 5112], [1333, 3413, 1036, 2369]] };
  const whyT = (n, d) => { const l = n % 10, y = n % d === 0; return d === 3 ? `The digits add to ${sumD(n)}, and ${GO(3, sumD(n), y)}.` : d === 4 ? `The last two digits are ${String(n).slice(-2)}, and ${GO(4, n % 100, y)}.` : `The last digit is ${l}${d === 10 ? "." : `, and ${GO(d, l, y)}.`}`; };
  const RULE = {
    2:[["The last digit is 0, 2, 4, 6 or 8", "every ten and every hundred is used up, so only the ones matter."], ["The digits add to an even number", "Try 13: 1 + 3 = 4, but 13 is odd. 1 is left over."], ["There is a 2 in the number", "Try 21: 1 is left over."]],
    5:[["The last digit is 0 or 5", "every ten and every hundred is used up, so only the ones matter."], ["The last digit is 5", "That misses 20, which is four 5s."], ["The digits add to 5", "Try 23: 2 + 3 = 5, but 3 are left over."]],
    10:[["The last digit is 0", "every ten and every hundred is used up, so there can’t be any ones."], ["The last digit is 0 or 5", "Try 15: 5 are left over."], ["There is a 0 in the number", "Try 103: 3 are left over."]],
    4:[["4 goes into the last two digits", "every hundred is used up, so only the tens and the ones matter."], ["The last digit is 4", "Try 14: 2 are left over. And 12 is three 4s, but it doesn’t end in 4."], ["The last digit is even", "Try 10: 2 are left over."]],
    3:[["3 goes into the sum of the digits", "each hundred, each ten and each one leaves 1, so the digits count what is left over."], ["The last digit is 3, 6 or 9", "Try 13: 1 is left over."], ["The last two digits are in the 3 times table", "Try 109: 9 is in it, but 109 = 36 × 3 + 1. The hundred leaves 1 as well."]]
  };
  const RW = { 2:"the last digit is 0, 2, 4, 6 or 8", 5:"the last digit is 0 or 5", 10:"the last digit is 0", 4:"4 goes into the last two digits", 3:"3 goes into the sum of the digits" };
  function goS(add, q, R, set){
    const { N, d } = q, { D, r, s } = R, [o, t, h] = D, V = nS(N), r1 = 10 % d, r2 = 100 % d, n1 = (10 - r1) / d, n2 = (100 - r2) / d, y = r === 0, ty = r1 === 0 ? "o" : r2 === 0 ? "t" : "s", who = WHO[hsh(N + "/" + d) % 6], l2 = N % 100, L4 = 2 * t + o, W3 = { y:"yes", n:"no" };
    add("call", "Say what you think", "No dividing yet.", { st0:dv(D, d, 0), dur:700, ask:{ q:`Does ${d} go into ${V} exactly, with nothing left over?`, opts:[["y", "Yes"], ["n", "No"]], ok:y ? "y" : "n", hold:true, keep:true, why:{} } });
    const T1 = [0, 1], T2 = [0, 0, 1]; add("ten", "Start with one ten", `How many ${d}s come out of it?`, { st0:dv(T1, d, 0), dur:800, ask:Object.assign(askN(`Take as many ${d}s as you can out of one ten. How many small blocks are left over?`, r1, `10 = ${n1} × ${d}${r1 ? ` + ${r1}` : ", with nothing left over"}.`, r1 ? [[0, `${n1} × ${d} = ${n1 * d}. That isn’t all 10 of them.`], d === 4 ? [6, "One more 4 comes out of those 6."] : [n1, `That is how many ${d}s come out: ${n1} × ${d} = ${n1 * d}.`], [n1, `That is how many ${d}s come out.`]] : [[d, d === 10 ? "All 10 blocks come out. They make one 10." : `Those ${d} make another ${d}, so they come out too.`], [n1, `That is how many ${d}s come out.`], [1, `${n1} × ${d} = 10. Nothing is left over.`]]), { ms:900 }), stV:() => dv(T1, d, 1), w:[LINE(`10 = ${n1} × ${d}${r1 ? ` + <b class="lft">${r1}</b>` : ""}`, { gate:"ten" })] });
    add("hun", "Now one hundred", "It is ten tens.", { st0:dv(T2, d, 0), dur:900, ask:Object.assign(askN(`Take as many ${d}s as you can out of one hundred. How many are left over?`, r2, `100 = ${n2} × ${d}${r2 ? ` + ${r2}` : ", with nothing left over"}.`, r1 === 0 ? [[10, `One hundred is ten tens, and each ten leaves nothing.`], [d, `Those ${d} make another ${d}, so they come out too.`], [1, `One hundred is ten tens, and each ten leaves nothing.`]] : r2 === 0 ? [[20, "Each ten leaves 2, and ten of those make 20. But 20 is five more 4s."], [2, "One ten leaves 2. One hundred is ten tens, so 20 would be left, and that is five more 4s."]] : [[10, "Each ten leaves 1, and ten of those make 10. But three more 3s come out of those 10."], [0, `${n2} × 3 = 99. There is still 1 block.`]]), { ms:900 }), stV:() => dv(T2, d, 1), w:[LINE(`100 = ${n2} × ${d}${r2 ? ` + <b class="lft">${r2}</b>` : ""}`, { gate:"hun" })] });
    if(ty === "s"){
      const cp = `${h} + ${t} + ${o} = ${s}`; add("so", `Back to ${V}`, "What does each hundred leave? Each ten? Each one?", { st0:dv(D, d, 1), dur:900, ask:Object.assign(askN(`Take all the 3s out of every hundred and every ten in ${V}. How many small blocks are left over?`, s, `${h} from the hundreds, ${t} from the tens, and ${o === 1 ? "the 1 one" : `the ${o} ones`}.`, [[o, `Those are only the ones. Each ten and each hundred leaves 1 as well.`], [h + t, `Don’t forget the ${plc(o, 0)}.`], [s + 1, `Count again: ${h} + ${t} + ${o}.`], [s - 1, `Count again: ${h} + ${t} + ${o}.`]]), { ms:1500 }), stV:() => dv(D, d, [1, 2, 2], { cap:cp }), w:[LINE(`<span class="nw eqn">${cp}</span> left over`, { gate:"so" })] });
      add("ans", "Now look at what is left", `Those are the digits of ${V}.`, { dur:400, ask:Object.assign(goAsk(s, d, null), { ms:1200 }), stV:() => dv(D, d, 1, { pile:2, cap:cp }) });
    } else if(ty === "o"){
      add("so", `Back to ${V}`, `The ${d}s use up every ten.`, { st0:dv(D, d, [0, 1, 1]), dur:900, ask:Object.assign(askD(`Which part of ${V} do you still need to check?`, [[`Only the ones: ${o}`, Yes(`the ${d}s use up every ten and every hundred.`)], [`Only the hundreds: ${h}`, `100 = ${n2} × ${d}. Nothing is left over from a hundred.`], [`All of it`, `The ${d}s use up every ten and every hundred. Nothing is left over from them.`]]), { ms:900 }), stV:() => dv(D, d, [1, 2, 2]), w:[LINE(`<span class="nw eqn">${V} = ${N - o} + ${o}</span>`, { gate:"so" })] });
      add("ans", "Now look at the ones", o ? "Is that enough for another one?" : "There aren’t any.", { dur:400, ask:Object.assign(goAsk(o, d, o ? null : `There are no ones in ${V}. Is anything left over?`), { ms:1200 }), stV:o ? () => dv(D, d, [1, 2, 2], { pile:2 }) : null });
    } else {
      add("so", `Back to ${V}`, "What did a hundred leave? What did a ten leave?", { st0:dv(D, d, [0, 0, 1]), dur:900, ask:Object.assign(askD(`Which part of ${V} do you still need to check?`, [[`The last two digits: ${String(l2).padStart(2, "0")}`, Yes("the 4s use up every hundred, but a ten leaves 2.")], [`Only the ones: ${o}`, "One ten leaves 2 over, so the tens matter as well."], [`All of it`, "100 = 25 × 4. Nothing is left over from a hundred."]]), { ms:900 }), stV:() => dv(D, d, [0, 0, 2]), w:[LINE(`<span class="nw eqn">${V} = ${N - l2} + ${l2}</span>`, { gate:"so" })] });
      add("ans", `Now look at ${l2}`, `Each ten leaves 2.`, { st0:dv(D, d, [1, 1, 2]), dur:900, ask:Object.assign(goAsk(l2, d, null, t ? `${plc(t, 1)} leave${t === 1 ? "s" : ""} ${2 * t}, so ${L4} are left over, and ${dvd(L4, 4)}` : null), { ms:1500 }), stV:() => dv(D, d, [1, 1, 2], { pile:2, cap:t ? `${t} × 2 + ${o} = ${L4} left over from ${l2}` : null }) });
    }
    const m = ty === "s" ? s : ty === "o" ? o : l2; add("end", "So what is the answer?", "Nothing left over means yes.", { dur:300, back:calledBack("call", W3, y ? "y" : "n"), say:() => `${y ? `${ty === "o" && !o ? "There is nothing left over" : `${GO(d, m, true)}, so nothing is left over`}. We say that ${V} is <b>divisible by</b> ${d}.` : `${m % d} ${isAre(m % d)} left over, so ${V} is <b>not divisible by</b> ${d}.`}${vdt("call", W3, y ? "y" : "n")}`, w:[LINE(`<span class="nw eqn">${V} = ${nS((N - r) / d)} × ${d}${r ? ` + <b class="lft">${r}</b>` : ""}</span>`, { ans:true })] });
    add("rule", "A quick test", "It must work for every number.", { st0:{ m:"dg", D:[...String(N)], on:ty === "s" ? [0, 1, 2] : ty === "o" ? [0] : [0, 1], cap:ty === "s" ? `${h} + ${t} + ${o} = ${s}` : null }, dur:800, ask:askD(`How can you tell, just from its digits, that ${d} goes into a number?`, RULE[d].map((z, i) => [z[0], i ? z[1] : Yes(z[1])])), w:[SENT(`${d} goes in when ${RW[d]}.`, { gate:"rule" })] });
    const i = hsh(N) % 4, [G1, B1] = TRY[d], a = G1[i], b = B1[i], c = B1[(i + 1) % 4]; add("use", "Use the test", "No dividing.", { dur:200, ask:askD(`Which of these numbers does ${d} go into?`, [[nS(a), Yes(whyT(a, d).replace(/^./, z => z.toLowerCase()))], [nS(b), whyT(b, d)], [nS(c), whyT(c, d)]]) });
    if(set.what) ({ 2:() => add("wh", "Would it work for 3?", "Think about one ten.", { st0:dv(T1, 3, 0), dur:700, ask:Object.assign(askD("Could you test for 3 by looking only at the last digit?", [["No", Yes("3 × 3 = 9, so each ten leaves 1 over. The tens matter for 3.").replace("Yes: ", "That’s right: ")], ["Yes", "Try 13. The last digit is 3, but 13 = 4 × 3 + 1. Each ten leaves 1 over."]]), { ms:900 }), stV:() => dv(T1, 3, 1) }), 5:() => add("wh", "And 10?", "10 = 2 × 5", { dur:300, ask:askD("5 goes into a number, and 2 goes into it as well. What else must go in?", [["10", Yes("the last digit is 0 or 5, and it is even. So it is 0.")], ["7", "Try 10: 2 and 5 go in, but 7 doesn’t."], ["25", "Try 10: 2 and 5 go in, but 25 doesn’t."]]) }), 10:() => add("wh", "What else goes in?", "10 = 2 × 5", { dur:300, ask:askD("10 goes into a number. What else must go into it?", [["2 and 5", Yes("each 10 is five 2s, or two 5s.")], ["20 and 30", "Try 10: 10 goes in, but 20 and 30 don’t."], ["3 and 4", "Try 10: 3 leaves 1 over, and 4 leaves 2 over."]]) }), 4:() => add("wh", "What about 8?", "Think about one hundred.", { dur:300, ask:askD("Could you test for 8 by looking only at the last two digits?", [["No", "That’s right: 100 = 12 × 8 + 4, so each hundred leaves 4 over. The hundreds matter for 8."], ["Yes, because 8 is 4 + 4", "Try 116: 8 goes into 16, but 116 = 14 × 8 + 4."]]) }), 3:() => add("wh", "What about 9?", "10 = 9 + 1", { st0:dv(T1, 9, 0), dur:700, ask:Object.assign(askD("Would adding the digits work for 9 as well?", [["Yes", Yes("10 = 9 + 1 and 100 = 99 + 1, so each ten and each hundred leaves 1.")], ["No, only for 3", "Take a 9 out of one ten. 1 is left over, the same as for 3."]]), { ms:900 }), stV:() => dv(T1, 9, 1) }) })[d]();
    if(set.tem){ const x = { 2:[221, "it has 2s in it"], 5:[553, "it has 5s in it"], 10:[104, "it has a 0 in it"], 4:[314, "it ends in 4"], 3:[413, "it ends in 3"] }[d]; add("bad", "A tempting answer", "Use the test.", { dur:200, ask:askD(`${who} says: “${d} goes into ${x[0]}, because ${x[1]}.” Is ${who} right?`, [["No", `That’s right: ${whyT(x[0], d).replace(/^./, z => z.toLowerCase())}`], ["Yes", whyT(x[0], d)]]) }); }
  }
  /* does d go into n? yes, or no with the right number left over */
  function goAsk(n, d, q1, wy){ const r = n % d, D_ = wy || dvd(n, d), w = r === 0 ? [] : [[`Yes, with nothing left over`, `${D_}.`]], alt = [1, 2, 3, 4, 5, 6, 7, 8, 9].filter(x => x < d && x !== r); if(r === 0) return askD(q1 || `Does ${d} go into ${n}?`, [["Yes, with nothing left over", Yes(n === 0 ? `the ${d}s use up every ten and every hundred.` : `${D_}.`)], ...alt.slice(0, 2).map(x => [`No: ${x} left over`, n === 0 ? `The ${d}s use up every ten and every hundred, and there are no ones.` : `${wy ? D_ : `${D_}, with nothing left over`}.`])]); return askD(q1 || `Does ${d} go into ${n}?`, [[`No: ${r} left over`, `That’s right: ${D_}.`], w[0], alt.length ? [`No: ${alt[alt.length - 1]} left over`, `${D_}.`] : null]); }

  /* the test for 6 */
  function sixS(add, q, R, set){
    const { N } = q, { s, l1 } = R, V = nS(N), D = [...String(N)], y2 = N % 2 === 0, y3 = N % 3 === 0, y = y2 && y3, W3 = { y:"yes", n:"no" }, T3 = [3, 6, 9, 12, 15, 18, 21, 24], dgs = (on, cap) => ({ m:"dg", D, on, cap }), who = WHO[hsh(N) % 6];
    add("call", "Say what you think", "No dividing yet.", { st0:dgs(null), dur:600, ask:{ q:`Does 6 go into ${V} exactly?`, opts:[["y", "Yes"], ["n", "No"]], ok:y ? "y" : "n", hold:true, keep:true, why:{} } });
    add("tr", "Start with the 3s", "Which of them are even?", { st0:{ m:"tk", L:T3, cap:"3 goes into all of these" }, dur:800, ask:Object.assign(askD("3 goes into all of these numbers. Which of them does 2 go into as well?", [["6, 12, 18 and 24", Yes("those are the even ones.")], ["3, 9, 15 and 21", "Those are odd. 1 is left over when you take out the 2s."], ["Only 24", "6, 12 and 18 are even too."]]), { ms:1000 }), stV:() => ({ m:"tk", L:T3, hl:[6, 12, 18, 24], cap:"2 and 3 both go into these" }) });
    add("nm", "What are they?", "Look at every second 3.", { st0:{ m:"tk", L:T3, hl:[6, 12, 18, 24], cap:"2 and 3 both go into these" }, dur:200, ask:askD("6, 12, 18, 24: which times table is that?", [["The 6 times table", Yes("two 3s make a 6, so every second 3 is a 6.")], ["The 12 times table", "6 and 18 aren’t in the 12 times table."], ["The 4 times table", "6 and 18 aren’t in the 4 times table."]]), w:[SENT("6 goes in when 2 <b>and</b> 3 go in.", { gate:"nm" })] });
    add("t2", "Test for 2", "The last digit.", { st0:dgs([0]), dur:800, ask:askD(`Does 2 go into ${V}?`, y2 ? [["Yes", Yes(`it ends in ${l1}, which is even.`)], ["No", `It ends in ${l1}, which is even.`]] : [["No", `That’s right: it ends in ${l1}, which is odd.`], ["Yes", `It ends in ${l1}, which is odd.`]]), w:[LINE(`test for 2: last digit ${l1} ${tkh(y2)}`, { gate:"t2" })] });
    const cp = `${D.join(" + ")} = ${s}`; add("t3", "Test for 3", "Add the digits.", { st0:dgs([0, 1, 2], null), dur:800, ask:Object.assign(askD(`Does 3 go into ${V}?`, [[y3 ? "Yes" : "No", (y3 ? Yes : z => `That’s right: ${z}`)(`the digits add to ${s}, and ${dvd(s, 3)}.`)], [y3 ? "No" : "Yes", `The digits add to ${s}, and ${dvd(s, 3)}.`]]), { ms:700 }), stV:() => dgs([0, 1, 2], cp), w:[LINE(`test for 3: ${cp} ${tkh(y3)}`, { gate:"t3" })] });
    add("ans", "So what about 6?", "It needs both.", { st0:Object.assign(dgs(null, cp), { tk:[[2, y2], [3, y3]] }), dur:700, ask:Object.assign(askD(`So does 6 go into ${V}?`, y ? [["Yes: 2 and 3 both go in", Yes(`${V} = ${N / 6} × 6.`)], ["No: 3 doesn’t go in", `The digits add to ${s}, so 3 does go in.`], ["No: it doesn’t end in 6", l1 === 6 ? `It does end in 6, but that isn’t the test: 16 ends in 6 too.` : "12 doesn’t end in 6, and it is two 6s."]] : [[y2 ? "No: 3 doesn’t go in" : "No: 2 doesn’t go in", `That’s right: ${dvd(N, 6)}.`], ["Yes: one of them is enough", y2 ? "Try 4: 2 goes in, but 6 doesn’t." : "Try 9: 3 goes in, but 6 doesn’t."], ["Yes: 2 and 3 both go in", y2 ? `The digits add to ${s}, so 3 doesn’t go in.` : `${V} is odd, so 2 doesn’t go in.`]]), { ms:700 }), stV:() => Object.assign(dgs(null, cp), { tk:[[2, y2], [3, y3], [6, y]] }), back:calledBack("call", W3, y ? "y" : "n"), w:[LINE(`so 6: ${y ? "both go in" : "one of them doesn’t"} ${tkh(y)}`, { gate:"ans" }), LINE(`<span class="nw eqn">${V} = ${(N - N % 6) / 6} × 6${N % 6 ? ` + ${N % 6}` : ""}</span>`, { gate:"ans", ans:true })] });
    if(set.what){ const T8 = need(12, 8); add("wh", "Does that always work?", "Try it with 2 and 4.", { st0:takeSt(12, 4), dur:900, ask:Object.assign(askD("2 goes into 12, and 4 goes into 12. So does 8 go into 12?", [["No", "That’s right: 4 already has a 2 inside it. 8 needs three 2s, and 12 has only two."], ["Yes, because 2 × 4 = 8", "12 = 8 + 4, so 4 are left over. The 2 was used twice."]]), { ms:900 }), stV:() => takeSt(12, 8), w:[SENT("It works for 2 and 3 because they share no prime.", { gate:"wh" })] }); }
    if(set.tem) add("bad", "A tempting answer", "Test for 2, then for 3.", { st0:{ m:"dg", D:["3", "4", "6"] }, dur:700, ask:askD(`${who} says: “6 goes into 346, because it ends in 6.” Is ${who} right?`, [["No", "That’s right: 3 + 4 + 6 = 13, so 3 doesn’t go in. Then 6 can’t."], ["Yes", "346 is even, but 3 + 4 + 6 = 13, so 3 doesn’t go in."]]) });
  }
  const tkh = y => `<b class="${y ? "tkY" : "tkN"}">${y ? "✓" : "✗"}</b>`;

  /* all six tests on one number */
  function allS(add, q, R, set){
    const { N } = q, { s, l1, l2 } = R, V = nS(N), D = [...String(N)], Y = {}; [2, 3, 4, 5, 6, 10].forEach(d => { Y[d] = N % d === 0; }); const dgs = (on, cap, tk) => ({ m:"dg", D, on, cap, tk }), t1 = [[2, Y[2]], [5, Y[5]], [10, Y[10]]], set1 = Y[10] ? "2, 5 and 10" : Y[2] ? "Only 2" : Y[5] ? "Only 5" : "None of them", w1 = { "2, 5 and 10":"The last digit isn’t 0, so 10 doesn’t go in.", "Only 2":Y[10] ? "It ends in 0, so 5 and 10 go in as well." : `It ends in ${l1}, which is odd.`, "Only 5":Y[10] ? "It ends in 0, so 2 and 10 go in as well." : `It ends in ${l1}. It would need to end in 5 or 0.`, "None of them":`It ends in ${l1}. ${Y[2] ? "That is even, so 2 goes in." : "So 5 goes in."}` }, cp = `${D.join(" + ")} = ${s}`, l2w = String(l2).padStart(2, "0");
    add("a1", "The last digit", "Three tests at once.", { st0:dgs([0]), dur:700, ask:Object.assign(askD(`Look at the last digit. Which of 2, 5 and 10 go into ${V}?`, [[set1, Yes(`it ends in ${l1}.`)], ...["Only 2", "2, 5 and 10", "Only 5", "None of them"].filter(z => z !== set1).slice(0, 2).map(z => [z, w1[z]])]), { ms:700 }), stV:() => dgs([0], null, t1), w:[LINE(`2 ${tkh(Y[2])} &nbsp; 5 ${tkh(Y[5])} &nbsp; 10 ${tkh(Y[10])}`, { gate:"a1" })] });
    add("a4", "The last two digits", "100 = 25 × 4", { st0:dgs([0, 1], null, t1), dur:700, ask:Object.assign(askD(`Now ${l2w}. Does 4 go into ${V}?`, [[Y[4] ? "Yes" : "No", (Y[4] ? Yes : z => `That’s right: ${z}`)(`${dvd(l2, 4)}.`)], [Y[4] ? "No" : "Yes", `${dvd(l2, 4)}.`]]), { ms:700 }), stV:() => dgs([0, 1], null, t1.concat([[4, Y[4]]])), w:[LINE(`4 ${tkh(Y[4])}`, { gate:"a4" })] });
    add("a3", "All of the digits", "Add them.", { st0:dgs(null, null, t1.concat([[4, Y[4]]])), dur:700, ask:Object.assign(askD(`Does 3 go into ${V}?`, [[Y[3] ? "Yes" : "No", (Y[3] ? Yes : z => `That’s right: ${z}`)(`${cp}, and ${dvd(s, 3)}.`)], [Y[3] ? "No" : "Yes", `${cp}, and ${dvd(s, 3)}.`]]), { ms:700 }), stV:() => dgs(null, cp, t1.concat([[4, Y[4]], [3, Y[3]]])), w:[LINE(`3 ${tkh(Y[3])}`, { gate:"a3" })] });
    const tA = [2, 3, 4, 5, 6, 10].map(d => [d, Y[d]]); add("a6", "Two answers you know", "What does 6 need?", { st0:dgs(null, cp, t1.concat([[4, Y[4]], [3, Y[3]]])), dur:300, ask:Object.assign(askD(`Does 6 go into ${V}? Use what you know.`, Y[6] ? [["Yes: 2 and 3 both go in", Yes(`${V} = ${N / 6} × 6.`)], ["No: it doesn’t end in 6", "The last digit isn’t the test for 6."], ["You can’t tell yet", "2 and 3 both go in. That is the test."]] : [[Y[2] ? "No: 3 doesn’t go in" : Y[3] ? "No: 2 doesn’t go in" : "No: 2 and 3 don’t go in", "That’s right: 6 needs both of them."], ["Yes", Y[2] ? "2 goes in, but 3 doesn’t." : Y[3] ? "3 goes in, but 2 doesn’t." : "2 doesn’t go in, and 3 doesn’t."], ["You can’t tell yet", "6 needs both 2 and 3."]]), { ms:800 }), stV:() => dgs(null, cp, tA), w:[LINE(`6 ${tkh(Y[6])}`, { gate:"a6" })] });
    const G1 = [2, 3, 4, 5, 6, 10].filter(d => Y[d]); add("end", "All six", "", { st0:dgs(null, null, tA), dur:400, say:G1.length ? `${up1(listAnd(G1.map(String)))} ${G1.length === 1 ? "goes" : "go"} into ${V}. Nobody had to divide.` : `None of the six goes into ${V}. Nobody had to divide.`, w:[LINE(`${V}: ${G1.length ? listAnd(G1.map(String)) : "none"}`, { ans:true })] });
    if(set.what){ const r5 = l1 % 5; add("wh", "What is left over?", "Every ten is used up by the 5s.", { st0:dgs([0]), dur:400, ask:askN(`Share ${V} into groups of 5. How many are left over? Look at the last digit.`, r5, `every ten is used up, and ${dvd(l1, 5)}.`, [[l1, `5 more come out of those ${l1}.`], [(r5 + 1) % 5, `The last digit is ${l1}, and ${dvd(l1, 5)}.`], [(r5 + 2) % 5, `The last digit is ${l1}, and ${dvd(l1, 5)}.`]]) }); }
    if(set.tem) add("bad", "A tempting answer", "Which test did they use?", { st0:{ m:"dg", D:["3", "4", "2", "6"] }, dur:500, ask:askD(`${WHO[hsh(N) % 6]} says: “4 goes into 3426, because 3 + 4 + 2 + 6 = 15.” What went wrong?`, [["That is the test for 3", "That’s right: for 4, look at the last two digits. 26 = 6 × 4 + 2, so 2 are left over."], ["15 should be 16", "The sum is right. But adding the digits isn’t the test for 4."], ["Nothing", "Adding the digits tests for 3. For 4, look at 26."]]) });
  }
  /* a digit is missing */
  function gapS(add, q, R, set){
    const { D, d } = q, { a, b, n, s, t1, t2 } = R, V = D.map(z => z == null ? '<i class="gapB"></i>' : z).join(""), VH = `<span class="nw eqn">${V}</span>`, dgs = (on, cap) => ({ m:"dg", D, on, cap }), six = d === 6, lo = L => L.length === 1 ? `Only ${L[0]}` : listOr(L), ox = +D[2], who = WHO[hsh(D.join()) % 6];
    if(six) add("g1", "Test for 3 first", "What do the digits you know add to?", { st0:dgs([1, 2], `${D[0]} + ${D[1]} = ${s}`), dur:700, ask:askD(`3 must go into ${VH}. What could the missing digit be?`, [[lo(a), Yes(`the digits you know add to ${s}, so the sum could be ${listOr(a.map(x => s + x))}.`)], a.join() !== "0,3,6,9" ? [listOr([0, 3, 6, 9]), `${s} + 3 = ${s + 3}, and 3 doesn’t go into ${s + 3}. Add the missing digit to the others.`] : [listOr([3, 6, 9]), `0 works too: ${s} is already in the 3 times table.`], [`Only ${a[0]}`, `${a[1]} works too: ${s} + ${a[1]} = ${s + a[1]}.`]]), w:[LINE(`test for 3: ${s} + <i class="gapB sm"></i> = ${listOr(a.map(x => s + x))}`, { gate:"g1" }), LINE(`missing digit: ${listOr(a)}`, { gate:"g1" })] });
    else { const no = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9].filter(x => !a.includes(x)); add("g1", "Test for 4 first", "Which digits does that test use?", { st0:dgs([0, 1]), dur:700, ask:askD(`4 must go into ${VH}. What could the missing digit be?`, [[listOr(a), Yes(`4 goes into ${listAnd(a.slice(0, 3).map(x => (x ? "" : "") + (x * 10 + ox)))}, and so on.`)], [listOr(no), `Try ${no[0]}: ${dvd(no[0] * 10 + ox, 4)}.`], ["Any digit", `Try ${no[0]}: ${dvd(no[0] * 10 + ox, 4)}.`]]), w:[LINE(`test for 4: missing digit ${listOr(a)}`, { gate:"g1" })] }); }
    const bw = a.filter(x => !b.includes(x)); add("g2", six ? "Now 2 as well" : "Now 3 as well", six ? "6 needs both." : "12 needs both.", { st0:dgs(six ? [0] : [0, 1, 2], six ? null : `${D[0]} + ${D[2]} = ${s}`), dur:700, ask:askD(`${six ? "6" : "12"} must go in, so ${six ? "2" : "3"} must go in as well. Which of ${listAnd(a.map(String))} still work?`, [[lo(b), Yes(six ? `the last digit has to be even.` : `the digits add to ${listOr(b.map(x => s + x))}.`)], [lo(bw), six ? `${bw.length === 1 ? "That is" : "Those are"} odd, so 2 doesn’t go in.` : `Try ${bw[0]}: the digits add to ${s + bw[0]}, and 3 doesn’t go into ${s + bw[0]}.`], ["All of them", six ? `${bw[0]} is odd, so 2 doesn’t go in.` : `Try ${bw[0]}: the digits add to ${s + bw[0]}, and 3 doesn’t go into ${s + bw[0]}.`]]), w:[LINE(`and ${six ? "2" : "3"} as well: ${listOr(b)}`, { gate:"g2" })] });
    const F = n(b[0]), FD = [...String(F)]; add("ck", "Check one", `${six ? "2 and 3" : "3 and 4"} both go in.`, { st0:{ m:"dg", D:FD, tk:six ? [[2, true], [3, true], [6, true]] : [[3, true], [4, true], [12, true]] }, dur:700, say:`${F} = ${F / d} × ${d}${b.length > 1 ? `, and ${listAnd(b.slice(1).map(x => String(n(x))))} work${b.length > 2 ? "" : "s"} too.` : ". There is no other answer."}`, w:[LINE(`<span class="nw eqn">${F} = ${F / d} × ${d}</span>`, { ans:true })] });
    if(!six) add("w12", "Why 3 and 4?", "Look at their primes.", { st0:takeSt(12, 4), dur:700, ask:askD("Why is testing 3 and 4 enough for 12?", [["3 and 4 share no prime, and 3 × 4 = 12", Yes("12 needs two 2s and a 3. The 4 checks the 2s, and the 3 checks the 3.")], ["Any two numbers that multiply to 12 will do", "2 × 6 = 12 as well. Try 18: 2 and 6 go in, but 12 doesn’t."]]) });
    if(set.what){ const z = six ? [1, 3, 5, 7, 9].filter(x => a.includes(x)) : []; add("wh", "Could any other number go in?", "Use what you found.", { st0:{ m:"dg", D:FD }, dur:300, ask:askD(`${six ? "6" : "12"} goes into ${F}. Which of these must go in too?`, six ? [["2 and 3", Yes("they are inside every 6.")], ["9", "Try 6: 6 goes in, but 9 doesn’t."], ["12", "Try 6: 6 goes in, but 12 doesn’t."]] : [["2, 3, 4 and 6", Yes("they are inside every 12.")], ["24", "Try 12: 12 goes in, but 24 doesn’t."], ["8", "Try 12: 12 goes in, but 8 doesn’t."]]) }); }
    if(set.tem) add("bad", "A tempting answer", "What has to be in the 3 times table?", { dur:300, ask:askD(`${who} says: “For 3, the missing digit must be 0, 3, 6 or 9, because those are in the 3 times table.” What went wrong?`, [["It is the sum that must be in the 3 times table", "That’s right: try 11. The digits add to 2, so 1 more is needed."], ["0 isn’t in the 3 times table", "0 × 3 = 0, so it is. But it is the sum of all the digits that matters."], ["Nothing", "Try 13: it ends in 3, but the digits add to 4."]]) });
  }
  const listOr = a => a.length < 2 ? a.join("") : a.slice(0, -1).join(", ") + " or " + a[a.length - 1];

  /* ---------------- tiles: what x needs, and what N has ---------------- */
  function need(N, x){ const H1 = expo(N), T = tileIds(N), tk = [], ms = []; expo(x).forEach(([p, e]) => { const h = eN(N, p); for(let i = 1; i <= e; i++) i <= h ? tk.push([`t${p}.${h - i + 1}`, p]) : ms.push([`m${p}.${i}`, p]); }); tk.sort((a, b) => a[1] - b[1]); return { T, tk, ms, ok:!ms.length, short:ms.length ? ms[0][1] : 0, H1 }; }
  const trayL = (N, L, o) => Object.assign({ m:"pf", G:[{ id:"n", box:"tray", L, hd:nS(N) }] }, o || {});   // the tiles keep the names they had in a tree, so that they glide
  const trayS = (N, o) => Object.assign({ m:"pf", G:[{ id:"n", box:"tray", L:tileIds(N), hd:nS(N) }] }, o || {});
  function takeSt(N, x, cap){ const Z = need(N, x), tk = Z.tk.map(z => z[0]); return { m:"pf", G:[{ id:"n", box:"tray", L:Z.T.map(z => tk.includes(z[0]) ? ["g" + z[0], z[1], "g"] : z), hd:nS(N) }, { id:"x", box:"out", L:Z.tk.concat(Z.ms.map(z => [z[0], z[1], "m"])).sort((a, b) => a[1] - b[1]), hd:nS(x) }], cap }; }

  /* ---------------- 2: break it down ---------------- */
  function steps2(add, q, R, set){ ({ tr:treeS, er:errS, up:upS2 })[q.k](add, q, R, set); }
  const srt = t => leavesT(t).map(z => [z.id, z.v]).sort((a, b) => a[1] - b[1]);
  const treeB = () => { const q = S.q, R = S.R; if(q.mn) return mkT(R.N, "B", "min"); const v = S.votes.b0, i = "abc".indexOf(v || "a"), L = R.bp || R.o; return mkT(R.N, "B", "bal", L[i] || L[0]); };
  /* choices for writing N with indices: the right one, and three slips */
  function ixAsk(N, q1){
    const E = expo(N), z = E.find(([p, e]) => e > 1), rest = E.filter(y => y !== z).map(([p, e]) => e > 1 ? `${p}^${e}` : String(p)), W = [], put = (h, v, w) => { if(v !== N && !W.some(y => y[0] === h || y[2] === v)) W.push([h, w, v]); }; if(!z) return null; const [p, e] = z, ot = N / pwV(p, e), J = a => HP([a, ...rest].join(" × "));
    put(J(`${e}^${p}`), pwV(e, p) * ot, `That swaps the base and the index. There are ${nTm(e, p)}, so it is ${H(`${p}^${e}`)}.`); put(J(`${p} × ${e}`), p * e * ot, `The index isn’t multiplied by the base. ${up1(nTm(e, p))} multiplied make ${H(`${p}^${e}`)}.`); if(rest.length) put(HP([`${p}^${e}`, ...rest].join(" + ")), E.reduce((a, [x, y]) => a + pwV(x, y), 0), "The primes are multiplied, not added."); put(J(e - 1 > 1 ? `${p}^${e - 1}` : String(p)), pwV(p, e - 1) * ot, `Count the ${p}s again. There are ${wN(e)}.`);
    return askD(q1 || `How do you write ${nS(N)} with indices?`, [[HP(ixT(N)), Yes(`${listAnd(E.map(([a, b]) => nTm(b, a)))}.`)], ...W.map(y => y.slice(0, 2))]);
  }
  function ixStep(add, N, L){ const A = ixAsk(N), c = TB(`${N} = ${ixT(N)}`), trayS = (n, o) => trayL(n, L, o); if(A) add("ix", "Write it with indices", "How many of each prime?", { st0:trayS(N), dur:1100, ask:Object.assign(A, { ms:500 }), stV:v => trayS(N, v === "a" ? { cap:c } : null), w:[LINE(H(`${N} = ${ixT(N)}`), { gate:"ix", ans:true })] }); else add("ix", "Do you need any indices?", "How many of each prime?", { st0:trayS(N, { cap:c }), dur:1100, say:`Each prime is used only once, so there is nothing to shorten: ${H(`${N} = ${ixT(N)}`)}.`, w:[LINE(H(`${N} = ${ixT(N)}`), { ans:true })] }); }
  function treeS(add, q, R, set){
    const { N, A, mn } = q, { tA, o } = R, V = nS(N), W3 = { a:"yes", b:"no", c:"sometimes" }, B0 = { id:"B", v:N }, who = WHO[hsh(N) % 6], pA = A.map(isP), tw = (a, b) => ({ m:"pf", T:[Object.assign({ t:tA, hd:"Team A" }, a), Object.assign({ t:treeB(), hd:"Team B" }, b)] }), prB = o.slice().sort((a, b) => b[0] - a[0]).slice(0, 3); R.bp = prB;
    add("call", "Say what you think", "No working yet.", { st0:() => tw({ ex:[] }, { ex:[] }), dur:600, ask:{ q:`Two teams break ${V} up in different ways, until nothing can be broken up any more. Will they finish with the same numbers?`, opts:[["a", "Yes, always"], ["b", "No"], ["c", "Only sometimes"]], ok:"a", hold:true, keep:true, why:{} } });
    const bo = pA[0] && !pA[1] ? 1 : pA[1] && !pA[0] ? 0 : pA[0] ? -1 : 2, wp = x => isP(x) ? `${x} is prime` : `${x} = ${mkT(x, "z", "bal").c.map(z => z.v).join(" × ")}`, wb = A[0] === A[1] ? `${wp(A[0])}.` : `${wp(A[0])}, and ${wp(A[1])}.`, op = { 2:A[0] === A[1] ? `Yes, both of them` : "Both of them", 0:`Only ${A[0]}`, 1:`Only ${A[1]}`, "-1":"Neither of them" };
    add("a0", "Team A starts", `${V} = ${A[0]} × ${A[1]}`, { st0:() => tw({ ex:["A"] }, { ex:[] }), dur:900, ask:Object.assign(askD(`Team A starts with ${H(`${A[0]} × ${A[1]}`)}. Which of those can be broken up again?`, [[op[bo], Yes(wb)], ...[2, 1, 0, -1].filter(z => z !== bo && !(A[0] === A[1] && (z === 0 || z === 1))).slice(0, 2).map(z => [op[z], up1(wb)])]), { ms:2200 }), stV:() => tw({ ex:"all", pc:"all" }, { ex:[] }), w:[LINE(`A: ${H(`${N} = ${A[0]} × ${A[1]}`)}`), LINE(`A: ${LGw(`${N} = ${leavesT(tA).map(z => z.v).join(" × ")}`)}`, { gate:"a0" })] });
    add("a1", "Why stop there?", "Try to break one of them up.", { dur:200, ask:askD("Team A stops here. Why can’t they go any further?", [["Every number is prime now", Yes("only 1 and the number itself go into a prime number.")], ["The numbers are all small", srt(tA).some(z => z[1] === 4) ? "" : "4 is small, but it can be broken up: 2 × 2."], ["The numbers are all different", "It doesn’t matter if some are the same. What matters is that nothing else goes into them."]]) });
    if(mn) add("b0", "Team B has a plan", "Smallest prime first, every time.", { st0:() => tw({ ex:"all", pc:"all" }, { ex:["B"] }), dur:900, say:`Team B takes out the smallest prime that goes in, every time. First it is ${pfs(N)[0]}: ${V} = ${pfs(N)[0]} × ${nS(N / pfs(N)[0])}.`, w:[LINE(`B: ${H(`${N} = ${pfs(N)[0]} × ${N / pfs(N)[0]}`)}`)] });
    else { const x = prB.length < 2 ? [[prB[0][0], prB[0][1] + 1], [prB[0][0] + 1, prB[0][1]]].filter(z => z[0] * z[1] !== N) : [], O2 = prB.map((z, i) => ["abc"[i], H(`${z[0]} × ${z[1]}`)]).concat(x.slice(0, 1).map(z => ["w", H(`${z[0]} × ${z[1]}`)])), why = {}; prB.forEach((z, i) => { why["abc"[i]] = Yes(`${z[0]} × ${z[1]} = ${V}.`); }); if(x.length) why.w = `${x[0][0]} × ${x[0][1]} = ${x[0][0] * x[0][1]}, not ${V}.`; add("b0", "You are Team B", "Choose any start that works.", { dur:300, st0:() => tw({ ex:"all", pc:"all" }, { ex:[] }), ask:{ q:`Start in a different way from Team A. What will your first step be?`, opts:O2, ok:"a", also:prB.map((z, i) => "abc"[i]), why, keep:true, ms:900 }, stV:v => tw({ ex:"all", pc:"all" }, { ex:v === "w" ? [] : ["B"] }), w:[LINE(() => `B: ${H(`${N} = ${treeB().c.map(z => z.v).join(" × ")}`)}`, { gate:"b0" })] }); }
    add("b1", "Keep going", "Until every number is prime.", { st0:() => tw({ ex:"all", pc:"all" }, { ex:"all", pc:"all" }), dur:2600, say:"Team B breaks up every number that isn’t prime.", w:[LINE(() => `B: ${LGw(`${N} = ${leavesT(treeB()).map(z => z.v).join(" × ")}`)}`)] });
    const rows = () => ({ m:"pf", up:true, G:[{ id:"ga", line:true, L:srt(tA), hd:"Team A" }, { id:"gb", line:true, L:srt(treeB()), hd:"Team B" }] });
    add("cmp", "Put them in order", "Smallest first.", { st0:rows, dur:1500, back:calledBack("call", W3, "a"), ask:askD("The primes from each tree are in order now. What do you notice?", [["The same primes, and the same number of each", Yes("the trees looked different, but they end in the same place.")], ["The same primes, but not the same number of each", "Count them again, one prime at a time."], ["Team B has more", `Each team has ${wN(pfs(N).length)}.`]]) });
    add("law", "Is it always like that?", "Any number, any first step.", { st0:rows, dur:200, say:() => `Yes. Every whole number from 2 up is made from primes in <b>only one way</b>. The order can change, but the primes can’t.${vdt("call", W3, "a")}` });
    ixStep(add, N, srt(tA));
    if(set.what) add("one", "What about 1?", "Try to put a 1 in the tree.", { st0:trayL(N, srt(tA), { cap:TB(`${N} = ${ixT(N)}`) }), dur:200, ask:askD(`${V} = 1 × ${V}. Why don’t we put 1 in a tree?`, [["1 isn’t prime, and the tree would never stop", Yes(`you could write × 1 for ever, and still have ${V}.`)], ["1 is prime, but it is too small", `A prime has exactly two numbers that go into it. Only 1 goes into 1.`], ["1 doesn’t go into " + V, `1 goes into every whole number.`]]) });
    if(set.tem){ const L = pfs(N), i = L.findIndex((p, j) => L[j + 1] === p), c = i >= 0 ? L[i] * L[i] : 0; if(c) add("bad", "A tempting stop", "Is every number prime?", { dur:200, ask:askD(`${who} stops at ${HP([...L.slice(0, i), ...L.slice(i + 2), c].sort((a, b) => a - b).join(" × "))}. What went wrong?`, [[`${c} can be broken up again`, `That’s right: ${c} = ${L[i]} × ${L[i]}.`], [`It doesn’t multiply to ${V}`, "It does. But not every number in it is prime."], ["Nothing", `${c} isn’t prime: ${c} = ${L[i]} × ${L[i]}.`]]) }); }
  }
  const LGw = s => String(s).length > 24 ? LG(H(s)) : H(s);
  /* a tree that stopped too soon */
  function errS(add, q, R, set){
    const { m, x } = q, { N, t, y } = R, V = nS(N), mi = allT(t).filter(z => z.c && z.id !== "A1").map(z => z.id), one = (ex, pc, hl) => ({ m:"pf", T:[{ t, ex, pc, hl }] }), W3 = { y:"yes", n:"no" }, p = y[0], wy = d => d === 2 ? `${x} is odd.` : d === 5 ? `${x} doesn’t end in 0 or 5.` : d === 3 ? `The digits add to ${sumD(x)}, and ${dvd(sumD(x), 3)}.` : `${dvd(x, 7)}.`, big = y[1], ts = [2, 3, 5, 7].filter(z => z * z <= big), s1 = isP(m) ? [["A0", 1]] : [];
    add("call", "Say what you think", "Look at the numbers at the ends.", { st0:one(mi), dur:700, ask:{ q:`Somebody broke up ${V} and stopped here. Have they finished?`, opts:[["y", "Yes"], ["n", "No"]], ok:"n", hold:true, keep:true, why:{} } });
    add("wh1", `Is ${x} prime?`, p === 3 ? "Which quick test could help?" : "The quick tests don’t cover 7.", { st0:one(mi, null, "A1"), dur:500, back:calledBack("call", W3, "n"), ask:Object.assign(askD(`Which of these goes into ${x}?`, [[String(p), Yes(p === 3 ? `the digits add to ${sumD(x)}, and ${x} = 3 × ${x / 3}.` : `${x} = 7 × ${x / 7}.`)], ["None of them, so it is prime", p === 3 ? `Add the digits: ${sumD(x)}. So 3 goes in.` : `Try 7: 7 × ${x / 7} = ${x}.`], ...[2, 5, 3].filter(z => z !== p).map(z => [String(z), wy(z)])], { n:4 }), { ms:1300 }), stV:v => v === "a" ? one("all", "all") : one(mi, null, "A1"), w:[LINE(H(`${x} = ${p} × ${x / p}`), { gate:"wh1" }), LINE(LGw(`${N} = ${leavesT(t).map(z => z.v).join(" × ")}`), { gate:"wh1" })] });
    add("vd", "Now it is finished", "Every end is prime.", { dur:200, say:() => `They hadn’t finished: ${x} looks prime, but it isn’t.${vdt("call", W3, "n")}` });
    if(big > 7) add("sq", `How do you know that ${big} is prime?`, "If a number goes in, its partner goes in too.", { st0:one("all", "all", "A11"), dur:400, ask:askD(`You are testing ${big}. Which primes do you need to try?`, [[listAnd(ts.map(String)) + (ts.length > 1 ? "" : " only"), Yes(`the next prime is ${nextP(ts[ts.length - 1])}, and ${nextP(ts[ts.length - 1])} × ${nextP(ts[ts.length - 1])} = ${nextP(ts[ts.length - 1]) ** 2}, which is past ${big}. A larger one would need a smaller partner, and you have tried those.`)], [`Every number up to ${big}`, `That works, but it is far more than you need. If a large number goes in, its smaller partner goes in as well.`], ["Only 2", `9 is odd, and it isn’t prime. Try 3 as well.`]]), w:[SENT(`To test ${big}, try ${listAnd(ts.map(String))}.`, { gate:"sq" })] });
    ixStep(add, N, srt(t));
    if(set.what){ const o = [[51, 53], [57, 59], [91, 97], [87, 89], [69, 67], [39, 37], [93, 83]].filter(z => z[0] !== x), [c, d] = o[hsh(N) % o.length], f = pfs(c)[0], c2 = o[(hsh(N) + 1) % o.length][0], f2 = pfs(c2)[0]; add("wh", "Another one that looks prime", "Try 3, then 7.", { st0:trayS(N), dur:400, ask:askD("One of these is prime. Which one?", [[String(d), Yes(`2, 3, 5 and 7 don’t go into ${d}.`)], [String(c), `${c} = ${f} × ${c / f}.`], [String(c2), `${c2} = ${f2} × ${c2 / f2}.`]]) }); }
    if(set.tem) add("bad", "A tempting answer", "Is every odd number prime?", { dur:200, ask:askD(`${WHO[hsh(N) % 6]} says: “${x} is odd, so it must be prime.” Is that right?`, [["No", `That’s right: an odd number can still have ${p} going into it. ${x} = ${p} × ${x / p}.`], ["Yes", `9 is odd, and it is 3 × 3. In the same way, ${x} = ${p} × ${x / p}.`]]) });
  }
  const nextP = p => { let n = p + 1; while(!isP(n)) n++; return n; };
  /* numbers are missing from the tree */
  function upS2(add, q, R, set){
    const { N, t, h } = R, V = nS(N), one = (qs, hl, cap) => ({ m:"pf", T:[{ t, ex:"all", pc:"all", q:qs, hl }], cap }), [a, b] = h.c.map(z => z.v), tp = t.c.map(z => z.v), L = pfs(N), I = allT(t).filter(z => z.c && z.id !== "A" && z !== h).map(z => z.id);
    add("m1", "Work up the tree", "What do the two numbers under it make?", { st0:one(["A", h.id], h.id), dur:700, ask:Object.assign(askN(`Two numbers are missing. What goes in the ringed place?`, a * b, `${a} × ${b} = ${a * b}.`, [[a + b, `The numbers under it are multiplied: ${a} × ${b}.`], [a * b + a, `Work it out again: ${a} × ${b}.`], [Math.max(a, b), `That is one of the two under it. Multiply them.`]]), { ms:700 }), stV:v => one(v === "a" ? ["A"] : ["A", h.id], h.id), w:[LINE(H(`${a} × ${b} = ${a * b}`), { gate:"m1" })] });
    add("m2", "Now the top", "Its two branches multiply to make it.", { st0:one(["A"], "A"), dur:500, ask:Object.assign(askN("What number did the tree start with?", N, `${tp[0]} × ${tp[1]} = ${V}.`, [[tp[0] + tp[1], `Multiply the two branches: ${tp[0]} × ${tp[1]}.`], [L.reduce((x, y) => x + y, 0), "That adds the primes. They are multiplied."], [N + tp[0], `Work it out again: ${tp[0]} × ${tp[1]}.`]]), { ms:700 }), stV:v => one(v === "a" ? [] : ["A"], "A"), w:[LINE(H(`${tp[0]} × ${tp[1]} = ${N}`), { gate:"m2" })] });
    ixStep(add, N, srt(t));
    const P = pairsN(N).filter(z => z[0] !== tp[0] && z[0] !== tp[1]), g = P[hsh(N) % P.length], Z = need(N, g[0]); let w1 = null; for(let x = g[0]; x < g[0] + 9 && !w1; x++) if(N % (x + 1)) w1 = [x + 1, Math.round(N / (x + 1))]; const mk = x => { const z = expo(x).find(([p, e]) => eN(N, p) < e); return `${x} needs ${nTm(z[1], z[0])}, and ${V} has ${eN(N, z[0]) ? `only ${wN(eN(N, z[0]))}` : "none"}.`; }; let x2 = w1[0] + 1; while(N % x2 === 0) x2++;
    add("ot", "Another first step", "Which tiles could go together?", { st0:trayS(N), dur:300, ask:Object.assign(askD(`Which of these could also be a first step for ${V}? Use the tiles.`, [[H(`${g[0]} × ${g[1]}`), Yes(`${g[0]} takes ${pts(pfs(g[0]))} and leaves ${pts(pfs(g[1]))}.`)], [H(`${w1[0]} × ${w1[1]}`), mk(w1[0])], [H(`${x2} × ${Math.round(N / x2)}`), mk(x2)]]), { ms:900 }), stV:v => v === "a" ? takeSt(N, g[0]) : trayS(N), w:[LINE(H(`${N} = ${g[0]} × ${g[1]}`), { gate:"ot" })] });
    if(set.what) add("wh", "How many first steps are there?", "Not counting 1 × " + V + ".", { st0:trayS(N), dur:300, ask:askN(`${V} has ${pairsN(N).length} different first steps. How many different sets of primes can they end with?`, 1, "the primes are always the same.", [[pairsN(N).length, "Try two of them. They end with the same primes."], [2, "Try any two first steps. They end with the same primes."]]) });
    if(set.tem) add("bad", "A tempting answer", "What does a tree do at each step?", { st0:one([], h.id), dur:400, ask:a + b === a * b ? askD(`${WHO[hsh(N) % 6]} puts ${a} in the ringed place. What went wrong?`, [["The number under it was only copied", `That’s right: ${a} × ${b} = ${a * b}.`], ["It should be 0", "Nothing is taken away. The two numbers under it are multiplied."], ["Nothing", `Multiply the two numbers under it: ${a} × ${b} = ${a * b}.`]]) : askD(`${WHO[hsh(N) % 6]} puts ${a + b} in the ringed place. What went wrong?`, [["The two numbers were added", `That’s right: ${a} × ${b} = ${a * b}.`], ["It should be " + Math.abs(a - b), "Nothing is taken away. The two numbers under it are multiplied."], ["Nothing", `${a} + ${b} = ${a + b}, but a tree breaks a number up by multiplying.`]]) });
  }

  /* ---------------- 3: read it ---------------- */
  function steps3(add, q, R, set){ ({ gi:readS, go:readS, fc:facS, pr:priS, ad:addS3 })[q.k](add, q, R, set); }
  /* which tiles make x */
  function tileAsk(x){ const P = pfs(x), W = [], put = (L, w) => { const v = L.reduce((a, b) => a * b, 1); if(v !== x || w.k) W.push([pts2(L), w.k || (L.length > 1 ? `${L.join(" × ")} = ${v}.` : `That is only a ${v}.`)]); }, c = pairsN(x).find(([a, b]) => !isP(a) || !isP(b)); if(c) put(c, { k:`${c.filter(z => !isP(z)).filter((z, i, a) => a.indexOf(z) === i).map(z => `${z} isn’t prime, so it isn’t one tile`).join(", and ")}.` }); put(P.slice(1), {}); put(P.concat([P[0]]), {}); put(P.slice(0, -1).concat([P[P.length - 1] === 2 ? 3 : 2]), {}); return askD(`Which prime tiles make ${x}?`, [[pts2(P), Yes(`${P.join(" × ")} = ${x}.`)], ...W]); }
  const pts2 = L => `<span class="pts">${L.map(p => pt(p)).join("")}</span>`;
  const shortW = (N, x) => { const Z = need(N, x), p = Z.short, e = eN(x, p), h = eN(N, p); return h ? `${x} needs ${nTm(e, p)}, and ${nS(N)} has only ${wN(h)}` : `${nS(N)} has no ${p}`; };
  function readS(add, q, R, set){
    const { N, d, e, rv } = q, V = nS(N), sg = q.k === "go", yd = N % d === 0, O2 = sg ? [d] : rv ? [e, d] : [d, e], W3 = sg ? { y:"yes", n:"no" } : { d:String(d), e:String(e) }, ck = sg ? yd ? "y" : "n" : "d", tr = trayS(N, { cap:TB(`${N} = ${ixT(N)}`) });
    add("call", "Say what you think", "No dividing.", { st0:tr, dur:600, ask:{ q:sg ? `Does ${d} go into ${V} exactly?` : `Only one of these goes into ${V} exactly. Which one?`, opts:sg ? [["y", "Yes"], ["n", "No"]] : O2.map(x => [x === d ? "d" : "e", String(x)]), ok:ck, hold:true, keep:true, why:{} } });
    O2.forEach((x, i) => { const Z = need(N, x), n = i + 1, y = N % x === 0, rs = N / x, tk = takeSt(N, x); add("t" + n, i ? `Now ${x}` : `Start with ${x}`, "Break it into primes.", { st0:tr, dur:i ? 900 : 300, ask:tileAsk(x), w:[LINE(H(`${x} = ${ixT(x)}`), { gate:"t" + n })] });
      const cw = expo(x).map(([p, k]) => `${nTm(eN(N, p), p)}`), sh = Z.short; add("g" + n, `Look for them in ${V}`, "Are there enough of each prime?", { st0:tr, dur:200, ask:Object.assign(askD(`Can you take the tiles for ${x} out of ${V}?`, y ? [["Yes, they are all there", Yes(`${V} has ${listAnd(cw)}. ${expo(x).length === 1 && Z.tk.length === eN(N, pfs(x)[0]) ? "That is just enough." : "That is enough."}`)], [`No, there aren’t enough ${expo(x).slice().sort((a, b) => b[1] - a[1])[0][0]}s`, `${x} needs ${listAnd(expo(x).map(([p, k]) => nTm(k, p)))}, and ${V} has ${listAnd(cw)}.`], ["You can’t tell without dividing", `The tiles tell you. Look for ${pts2(pfs(x))}.`]] : [[eN(N, sh) ? `No, there aren’t enough ${sh}s` : `No, there is no ${sh}`, `That’s right: ${shortW(N, x)}.`], ["Yes, they are all there", `${up1(shortW(N, x))}.`], ["You can’t tell without dividing", `The tiles tell you. ${up1(shortW(N, x))}.`]]), { ms:1200 }), stV:v => v === "a" ? tk : tr, w:y ? [] : [LINE(`${x} doesn’t go into ${V} ${tkh(false)}`, { gate:"g" + n })] });
      if(y) add("r" + n, "What is left?", "Multiply the tiles that stayed.", { st0:tk, dur:200, ask:Object.assign(askN(`${x} has been taken out. What do the tiles that are left make?`, rs, pfs(rs).length > 1 ? `${pfs(rs).join(" × ")} = ${rs}, so ${V} = ${x} × ${rs}.` : `only a ${rs} is left, so ${V} = ${x} × ${rs}.`, [[pfs(rs).reduce((a, b) => a + b, 0), "The tiles are multiplied, not added."], [N - x, "The tiles aren’t taken away by subtracting. Multiply the ones that are left."], [rs * 2, pfs(rs).length > 1 ? `Multiply the ones that are left: ${pfs(rs).join(" × ")}.` : `Only one tile is left. It is a ${rs}.`]]), { ms:500 }), stV:v => v === "a" ? takeSt(N, x, `${V} = ${x} × ${rs}`) : tk, w:[LINE(`<span class="nw eqn">${V} = ${x} × ${rs}</span> ${tkh(true)}`, { gate:"r" + n, ans:true })] }); });
    add("end", sg ? "So does it go in?" : "So which one goes in?", "Nobody had to divide.", { st0:tr, dur:700, back:calledBack("call", W3, ck), say:() => `${sg && !yd ? "" : `${d} goes into ${V}, because all of its tiles are there. `}${sg ? yd ? "" : `${d} doesn’t go into ${V}: ${shortW(N, d)}.` : `${e} doesn’t: ${shortW(N, e)}.`}${vdt("call", W3, ck)}` });
    if(set.what && N % d === 0){ const p = [7, 11, 5].find(z => N % z) || 13; add("wh", `Now multiply ${V} by ${p}`, "What happens to the tiles?", { st0:tr, dur:300, ask:Object.assign(askD(`Put in one more tile, a ${p}. Does ${d} still go in?`, [["Yes", Yes(`the tiles for ${d} are still there.`)], [`No, because ${p} isn’t in ${d}`, `The new tile doesn’t take any away. The tiles for ${d} are still there.`], ["Only sometimes", `It always does. The tiles for ${d} are still there.`]]), { ms:800 }), stV:() => trayS(N * p, { cap:TB(`${N * p} = ${ixT(N * p)}`) }) }); }
    if(set.tem){ let z = null; const F = facsN(N).filter(x => x > 1 && x < 20); F.forEach(a => F.forEach(b => { if(!z && a < b && N % (a * b) && a * b < 200) z = [a, b]; })); if(z) add("bad", "A tempting answer", "Which tiles did they use?", { st0:tr, dur:300, ask:askD(`${WHO[hsh(N) % 6]} says: “${z[0]} goes into ${V}, and ${z[1]} goes into ${V}. So ${z[0] * z[1]} goes into ${V}.” What went wrong?`, [["A tile was used twice", `That’s right: ${shortW(N, z[0] * z[1])}.`], [`${z[0]} doesn’t go into ${V}`, `It does: ${V} = ${z[0]} × ${N / z[0]}.`], ["Nothing", `${up1(shortW(N, z[0] * z[1]))}.`]]) }); }
  }
  /* every number the tiles can make */
  function facS(add, q, R, set){
    const { N } = q, [[p, a], [r, c]] = R.E, V = nS(N), g = (f, cap) => ({ m:"gd", p, a, q:r, c, f, cap }), T = (a + 1) * (c + 1);
    add("a1", `How many ${p}s?`, "You don’t have to use any.", { st0:trayS(N, { cap:TB(`${N} = ${ixT(N)}`) }), dur:500, ask:askN(`You choose some of these tiles and multiply them. How many choices do you have for the number of ${p}s?`, a + 1, `${listOr(["none", ...Array.from({ length:a }, (x, i) => wN(i + 1))])}.`, [[a, `You could use no ${p}s at all. That is a choice too.`], [a + 2, `There ${isAre(a)} only ${wN(a)} of them.`]]), w:[LINE(`${p}s: ${listOr(["none", ...Array.from({ length:a }, (x, i) => i + 1)])}`, { gate:"a1" })] });
    add("b1", `How many ${r}s?`, "Think the same way.", { dur:200, ask:askN(`And how many choices for the number of ${r}s?`, c + 1, `${listOr(["none", ...Array.from({ length:c }, (x, i) => wN(i + 1))])}.`, [[c, `You could use no ${r}s at all.`], [c + 2, `There ${isAre(c)} only ${wN(c)}.`]]), w:[LINE(`${r}s: ${listOr(["none", ...Array.from({ length:c }, (x, i) => i + 1)])}`, { gate:"b1" })] });
    add("cn", "No tiles at all", "The first corner of the table.", { st0:g(0), dur:900, ask:Object.assign(askN(`No ${p}s and no ${r}s. What number goes there?`, 1, `1 goes into every number, and it needs no tiles. That is why ${H(`${p}^0`)} is 1.`, [[0, `0 doesn’t go into ${V}. If you take no tiles out, all of ${V} is left: ${V} = 1 × ${V}.`], [p, `That is one ${p}.`]]), { ms:500 }), stV:v => g(v === "a" ? 1 : 0) });
    add("al", "Fill the table", "Rows and columns.", { st0:g(1), dur:300, ask:Object.assign(askN(`Each place in the table is a different number. How many numbers can the tiles make?`, T, `${c + 1} rows of ${a + 1}.`, [[a + c, `That is how many tiles there are. The table has ${c + 1} rows of ${a + 1}.`], [a + c + 2, `The table has ${c + 1} rows of ${a + 1}. Multiply.`], [a * c, `Don’t leave out “none”. The table has ${c + 1} rows of ${a + 1}.`]]), { ms:1700 }), stV:v => g(v === "a" ? 2 : 1), w:[LINE(`${c + 1} × ${a + 1} = ${T}`, { gate:"al" })] });
    add("end", "What are they?", `They all go into ${V}.`, { st0:g(2), dur:200, say:`These are all the numbers that go into ${V}: its <b>factors</b>. There are ${T}, and there can’t be any others, because there are no other tiles.`, w:[SENT(`The factors of ${V} are ${listAnd(facsN(N).map(String))}.`)] });
    if(set.what){ const sq = T % 2 === 1, rt = Math.round(Math.sqrt(N)); add("wh", "Do they pair up?", `1 × ${V}, and so on.`, { st0:g(2), dur:200, ask:sq ? askD(`Match them in pairs that multiply to make ${V}. One is left without a partner. Which one?`, [[String(rt), Yes(`${rt} × ${rt} = ${V}, so its partner is itself.`)], ["1", `1 × ${V} = ${V}.`], [String(p), `${p} × ${N / p} = ${V}.`]]) : askD(`Match them in pairs that multiply to make ${V}. Is any of them left without a partner?`, [["No", `That’s right: there are ${wN(T / 2)} pairs. Taking some tiles out always leaves the others.`], ["Yes", `Each one has a partner: 1 × ${V}, ${p} × ${N / p}, and so on.`]]) }); }
    if(set.tem) add("bad", "A tempting answer", "What can one tile do?", { st0:g(2), dur:200, ask:askD(`${WHO[hsh(N) % 6]} says: “${V} has ${wN(a + c)} primes in it, so it has ${wN(a + c)} factors.” What went wrong?`, [["Tiles can be multiplied together, or left out", `That’s right: that is how ${T} different numbers are made.`], ["It should be two", `Two factors means a prime number. ${V} isn’t prime.`], ["Nothing", `Count the numbers in the table. There are ${T}.`]]) });
  }
  /* p × q: is it prime? */
  function priS(add, q, R, set){
    const { p, q:r } = q, { N } = R, V = nS(N), tr = trayS(N, { cap:`${p} × ${r}` }), W3 = { y:"yes", n:"no" }, x3 = [3, 7, 11, 13].filter(z => N % z), k = x3[hsh(N) % 2];
    add("call", "Say what you think", "Look at the tiles.", { st0:tr, dur:500, ask:{ q:`${p} × ${r} = ${V}. Is ${V} a prime number?`, opts:[["y", "Yes"], ["n", "No"]], ok:"n", hold:true, keep:true, why:{} }, w:[LINE(`<span class="nw eqn">${V} = ${p} × ${r}</span>`)] });
    add("mk", "What can the tiles make?", "None, one or both of them.", { dur:200, ask:askD(`Which numbers go into ${V}?`, [[`1, ${p}, ${r} and ${V}`, Yes(`no tiles, one tile, the other tile, or both.`)], [`1 and ${V}`, `${p} goes in as well: ${V} = ${p} × ${r}.`], [`Only ${p} and ${r}`, `1 and ${V} go into it too.`]]), w:[LINE(`factors of ${V}: 1, ${p}, ${r}, ${V}`, { gate:"mk" })] });
    add("so", "So is it prime?", "A prime has exactly two factors.", { dur:200, back:calledBack("call", W3, "n"), ask:askD(`So is ${V} prime?`, [["No: it has four factors", `That’s right: a prime has only 1 and itself.`], [`Yes: ${p} and ${r} are prime`, `Two primes multiplied are never prime. Both of them go in.`], ["Yes: it is odd", `15 is odd, and it isn’t prime.`]]), w:[LINE(`${V} isn’t prime`, { gate:"so", ans:true })] });
    add("th", `What about ${k}?`, "Look, don’t divide.", { dur:200, ask:askD(`Does ${k} go into ${V}?`, [[`No: there is no ${k} tile`, `That’s right: ${V} is made from primes in only one way, and ${k} isn’t there.`], ["You have to divide to find out", `The tiles are ${pts2([p, r])}. There is no other way to make ${V} from primes, so ${k} can’t go in.`], ["Yes", `There is no ${k} tile. ${dvd(N, k)}.`]]) });
    if(set.what) add("wh", "The same prime twice", `What do the tiles ${p} and ${p} make?`, { st0:trayS(p * p, { cap:`${p} × ${p}` }), dur:700, ask:askN(`${p} × ${p} = ${p * p}. How many factors does ${p * p} have?`, 3, `1, ${p} and ${p * p}.`, [[2, `${p} goes in as well as 1 and ${p * p}.`], [4, `1, ${p}, ${p * p}. The two tiles are the same, so ${p} is only counted once.`]]) });
    if(set.tem) add("bad", "A tempting answer", "Do the quick tests cover every prime?", { st0:tr, dur:300, ask:askD(`${WHO[hsh(N) % 6]} says: “2, 3, 5 and 10 don’t go into ${V}, so it is prime.” What went wrong?`, [["Other primes could go in", `That’s right: ${p} and ${r} do.`], ["3 does go in", `The digits add to ${sumD(N)}, and ${dvd(sumD(N), 3)}.`], ["Nothing", `${p} goes in: ${V} = ${p} × ${r}.`]]) });
  }
  /* which tiles are missing? */
  function addS3(add, q, R, set){
    const { N, d } = q, m = R.m, V = nS(N), Z = need(N, d), M = N * m, tr = trayS(N, { cap:TB(`${N} = ${ixT(N)}`) }), tk = takeSt(N, d), ms = Z.ms.map(z => z[1]), full = takeSt(M, d);
    add("t1", `What does ${d} need?`, "Break it into primes.", { st0:tr, dur:500, ask:tileAsk(d), w:[LINE(H(`${d} = ${ixT(d)}`), { gate:"t1" })] });
    const W = [2, 3, 5, 7].filter(p => p !== ms[0]).map(p => [pts2([p]), eN(d, p) ? `${d} needs ${nTm(eN(d, p), p)}, and ${V} already has ${wN(eN(N, p))}.` : `${d} doesn’t need a ${p}.`]); add("g1", `Look for them in ${V}`, "Which ones aren’t there?", { dur:200, st0:tr, ask:Object.assign(askD(`Which tiles does ${V} still need, so that ${d} goes in?`, [[pts2(ms), Yes(`${shortW(N, d)}.`)], ms.length > 1 ? [pts2(ms.slice(1)), `One isn’t enough: ${shortW(N, d)}.`] : null, [pts2(pfs(d)), `Some of those are there already. ${up1(shortW(N, d))}.`], ...W]), { ms:1200 }), stV:v => v === "a" ? tk : tr, w:[LINE(`${V} needs ${pts2(ms)}`, { gate:"g1" })] });
    add("m1", "Put them in", "Adding a tile multiplies the number.", { st0:tk, dur:200, ask:Object.assign(askN(`Put ${ms.length === 1 ? "that tile" : "those tiles"} in. What is the number now?`, M, `${V} × ${m} = ${nS(M)}.`, [[N + m, `A new tile multiplies the number: ${V} × ${m}.`], [N * d, `That puts in all of ${d}. Only ${ms.length === 1 ? "one tile was" : "those tiles were"} missing.`]]), { ms:900 }), stV:v => v === "a" ? Object.assign({}, full, { cap:TB(`${M} = ${ixT(M)}`) }) : tk, w:[LINE(`<span class="nw eqn">${V} × ${m} = ${nS(M)}</span>`, { gate:"m1", ans:true })] });
    add("end", "What have you found?", "", { st0:Object.assign({}, full, { cap:TB(`${M} = ${ixT(M)}`) }), dur:200, say:`${nS(M)} is the smallest number that ${V} and ${d} both go into. Any fewer tiles, and one of them wouldn’t go in.`, w:[LINE(`<span class="nw eqn">${nS(M)} = ${d} × ${M / d}</span>`)] });
    if(set.what){ const e = [8, 9, 16, 25, 12, 18, 27].find(x => x !== d && M % x && eN(M, pfs(x)[0])); if(e){ const z = need(M, e).ms.map(y => y[1]), mm = z.reduce((a, b) => a * b, 1); add("wh", `And for ${e}?`, `${e} = ${pfs(e).join(" × ")}`, { st0:trayS(M, { cap:TB(`${M} = ${ixT(M)}`) }), dur:500, ask:askD(`Now make ${e} go into ${nS(M)} too. What is the smallest number you can multiply by?`, [[String(mm), Yes(`${shortW(M, e)}.`)], mm !== e ? [String(e), `That works, but it is more than you need. Some of its tiles are there already.`] : null, [String(mm === 2 ? 3 : 2), `${up1(shortW(M, e))}.`], [String(mm * 2), "That works, but a smaller number is enough."]]) }); } }
    if(set.tem) add("bad", "A tempting answer", "Which tiles are there already?", { st0:tr, dur:300, ask:askD(`${WHO[hsh(N) % 6]} says: “To make ${d} go in, you have to multiply ${V} by ${d}.” Is that the smallest?`, [["No", `That’s right: only ${pts2(ms)} ${ms.length === 1 ? "is" : "are"} missing, so × ${m} is enough.`], ["Yes", `Some of the tiles for ${d} are there already. × ${m} is enough.`]]) });
  }

  /* ---------------- 4: square or cube? ---------------- */
  function steps4(add, q, R, set){ ({ bag:bagS, fx:fixS })[q.k](add, q, R, set); }
  const SQW = { 2:["square", "squared", "two"], 3:["cube", "cubed", "three"] };
  /* the tiles, shared for the first k primes. x: tiles that have been put in */
  function bagSt(N, m, k, o){
    o = o || {}; const E = expo(N), left = [], B = Array.from({ length:m }, () => []); E.forEach(([p, e], i) => { const ids = Array.from({ length:e }, (x, j) => [`t${p}.${j + 1}`, p]); if(i >= k){ left.push(...ids); return; } const n = Math.floor(e / m); for(let j = 0; j < n * m; j++) B[Math.floor(j / n)].push(ids[j]); left.push(...ids.slice(n * m)); });
    const c = Math.max(1, ...E.map(z => Math.ceil(z[1] / m))), rw = E.length, done = k >= E.length, G2 = B.map((L, i) => ({ id:"b" + i, box:"bag", L, hd:`Bag ${i + 1}`, cols:c, rows:rw, cap:o.val ? `${L.map(z => z[1]).join(" × ") || "1"}${L.length > 1 ? ` = ${nS(L.reduce((a, z) => a * z[1], 1))}` : ""}` : null })); return { m:"pf", G:(left.length || !done ? [{ id:"n", box:"tray", L:left, hd:done ? "Left over" : nS(N), rows:done ? 1 : rw }] : []).concat(G2), cap:o.cap };
  }
  function dealS(add, N, m, E, o){   // a question for each prime
    E.forEach(([p, e], i) => { const n = Math.floor(e / m), l = e % m, id = "d" + p; add(id, i ? `Now the ${p}s` : `Share the ${p}s`, "Every bag must be the same.", { st0:bagSt(N, m, i), dur:i ? 200 : 900, ask:Object.assign(askN(`There ${isAre(e)} ${nTm(e, p)}. Share ${e === 1 ? "it" : "them"} equally between ${wN(m)} bags. How many ${p}s does each bag get?`, n, n === 0 ? `there aren’t enough to give one to each bag. ${up1(nTm(l, p))} ${isAre(l)} left over.` : `${n} in each of ${wN(m)} bags${l ? `, and ${nTm(l, p)} left over` : ""}.`, [[n + 1, `That would need ${m * (n + 1)} of them. There ${isAre(e)} only ${e}.`], [e, `That is all of them. ${m === 2 ? "Both" : "All three"} bags must be the same.`], [n - 1, `One more can go in each bag.`], [n + 2, `That would need ${m * (n + 2)} of them. There ${isAre(e)} only ${e}.`]]), { ms:1300 }), stV:v => v === "a" ? bagSt(N, m, i + 1) : bagSt(N, m, i), w:[LINE(`${nTm(e, p)}: ${n ? `${n} in each bag` : "not enough to share"}${l ? `, ${l} left over` : ""}`, { gate:id })] }); });
  }
  const shapeSt = (r, m) => m === 2 ? { m:"bs", ex:null, hl:null, P:[{ L:[["sq", r]], cap:TB(`${r} × ${r} = ${r}^2 = ${r * r}`) }] } : { m:"rs", b:r, n:3, mx:3, cap:TB(`${r} × ${r} × ${r} = ${r}^3 = ${nS(r * r * r)}`) };
  function bagS(add, q, R, set){
    const { N, m } = q, { E, ok, ro, lo } = R, V = nS(N), [sq, sqd, mw] = SQW[m], W3 = { y:"yes", n:"no" }, L = E.length, all = o => bagSt(N, m, L, o), tms = z => Array(m).fill(z).join(" × "), who = WHO[hsh(N) % 6];
    add("call", "Say what you think", "Look at the tiles.", { st0:trayS(N, { cap:TB(`${N} = ${ixT(N)}`) }), dur:500, ask:{ q:`Is ${V} a ${sq} number? That means a whole number ${m === 2 ? `multiplied by itself, such as ${ro === 5 ? "3 × 3" : "5 × 5"}` : `used three times, such as ${ro === 2 ? "3 × 3 × 3" : "2 × 2 × 2"}`}.`, opts:[["y", "Yes"], ["n", "No"]], ok:ok ? "y" : "n", hold:true, keep:true, why:{} }, w:[LINE(H(`${N} = ${ixT(N)}`))] });
    dealS(add, N, m, E);
    if(ok){
      add("bw", "What is in each bag?", "Multiply its tiles.", { st0:all(), dur:200, ask:Object.assign(askN("What number does each bag make?", ro, pfs(ro).length > 1 ? `${pfs(ro).join(" × ")} = ${ro}.` : `there is only one tile in it, a ${ro}.`, [[pfs(ro).reduce((a, b) => a + b, 0), "The tiles are multiplied, not added."], [N / m, `The bags are multiplied, so each bag isn’t ${m === 2 ? "half" : "a third"} of ${V}. Multiply the tiles in one bag.`], [ro * 2, pfs(ro).length > 1 ? `Multiply the tiles in one bag: ${pfs(ro).join(" × ")}.` : `There is only one tile in each bag, a ${ro}.`]]), { ms:500 }), stV:v => all({ val:v === "a" }), w:[LINE(`each bag: ${pfs(ro).join(" × ")}${pfs(ro).length > 1 ? ` = ${ro}` : ""}`, { gate:"bw" })] });
      add("an", `So is ${V} a ${sq} number?`, `${up1(mw)} bags, all the same.`, { st0:all({ val:true }), dur:200, back:calledBack("call", W3, "y"), ask:askD(`What does that tell you about ${V}?`, [[H(`${N} = ${tms(ro)}`), Yes(`so ${V} is a ${sq} number.`)], m * ro === N ? null : [H(`${N} = ${Array(m).fill(ro).join(" + ")}`), `The bags are multiplied, not added. ${Array(m).fill(ro).join(" + ")} = ${m * ro}.`], [`${V} isn’t a ${sq} number`, `Nothing is left over, and the bags are the same.`]]), w:[LINE(H(`${N} = ${tms(ro)} = ${ro}^${m}`), { gate:"an", ans:true })] });
      add("pic", "What does it look like?", m === 2 ? "Rows of tiles." : "Layers of small cubes.", { st0:ro <= (m === 2 ? 25 : 12) ? shapeSt(ro, m) : all({ val:true }), dur:900, say:() => m === 2 ? `${V} tiles make a square with ${ro} rows of ${ro}. We say that ${ro} is the <b>square root</b> of ${V}.${vdt("call", W3, "y")}` : `${V} small cubes make a cube with an edge of ${ro}. We say that ${ro} is the <b>cube root</b> of ${V}.${vdt("call", W3, "y")}` });
    } else {
      const lw = E.filter(([p, e]) => e % m).map(([p, e]) => nTm(e % m, p)); add("an", "Can you finish it?", "What is left over?", { st0:all(), dur:200, back:calledBack("call", W3, "n"), ask:askD(`${up1(listAnd(lw))} ${lw.length > 1 || /s$/.test(lw[0]) ? "are" : "is"} left over. So is ${V} a ${sq} number?`, [["No", `That’s right: the ${wN(m)} bags can’t be the same and use every tile.`], [`Yes, if you leave ${lw.length > 1 || /s$/.test(lw[0]) ? "those" : "that one"} out`, `Without ${lw.length > 1 || /s$/.test(lw[0]) ? "them" : "it"} the number is ${nS(N / lo)}, not ${V}.`], ["Yes, if you cut the tile up", `The bags must make whole numbers. A prime tile can’t be cut up.`]]), w:[LINE(`${V} isn’t a ${sq} number`, { gate:"an", ans:true })] });
      const r = Math.floor(Math.pow(N, 1 / m) + 1e-9); add("pic", "Check it another way", `Which ${sq} numbers are near ${V}?`, { dur:200, say:() => `${H(`${r}^${m}`)} = ${nS(pwV(r, m))} and ${H(`${r + 1}^${m}`)} = ${nS(pwV(r + 1, m))}, and ${V} is between them. So no whole number works.${vdt("call", W3, "n")}`, w:[LINE(`${nS(pwV(r, m))} &lt; ${V} &lt; ${nS(pwV(r + 1, m))}`)] });
    }
    add("rule", "How can you tell from the indices?", `Look at ${ixT(N).replace(/\^(\d+)/g, (z, a) => ({ 2:"²", 3:"³", 4:"⁴", 5:"⁵", 6:"⁶", 7:"⁷", 8:"⁸", 9:"⁹" })[a] || z)}.`, { st0:trayS(N, { cap:TB(`${N} = ${ixT(N)}`) }), dur:900, ask:m === 2 ? askD("How can you tell a square number from its indices?", [["Every index is even", Yes("then each prime shares equally into two bags.")], ["Every index is 2", `That misses ${H("2^4")} = 16, which is 4 × 4.`], ["The number is even", "9 is odd, and it is 3 × 3."]]) : askD("How can you tell a cube number from its indices?", [["3 goes into every index", Yes("then each prime shares equally into three bags.")], ["Every index is 3", `That misses ${H("2^6")} = 64, which is 4 × 4 × 4.`], ["Every index is odd", `${H("2^5")} = 32, and 5 tiles can’t be shared into three equal bags.`]]), w:[SENT(m === 2 ? "Square number: every index is even." : "Cube number: 3 goes into every index.", { gate:"rule" })] });
    if(set.what){ const m2 = m === 2 ? 3 : 2, [s2] = SQW[m2], y2 = E.every(([p, e]) => e % m2 === 0), b = E.find(([p, e]) => e % m2); add("wh", m2 === 3 ? "Is it a cube number as well?" : "Is it a square number as well?", `Now share between ${wN(m2)} bags.`, { st0:trayS(N, { cap:TB(`${N} = ${ixT(N)}`) }), dur:300, ask:Object.assign(askD(`Is ${V} a ${s2} number${ok ? " as well" : ""}?`, y2 ? [["Yes", Yes(`every prime shares into ${wN(m2)} bags. Each bag makes ${Math.round(Math.pow(N, 1 / m2))}.`)], ["No", `Every prime shares into ${wN(m2)} bags, with nothing left over.`]] : [["No", `That’s right: there ${isAre(b[1])} ${nTm(b[1], b[0])}, and ${b[1]} can’t be shared equally between ${wN(m2)}.`], ["Yes", `There ${isAre(b[1])} ${nTm(b[1], b[0])}, and ${b[1]} can’t be shared equally between ${wN(m2)}.`]]), { ms:1300 }), stV:() => bagSt(N, m2, L) }); }
    if(set.tem) add("bad", "A tempting answer", `${up1(mw)} bags are multiplied, not added.`, { st0:trayS(N), dur:300, ask:m === 2 ? askD(`${who} says: “Half of ${V} is ${vs(N / 2)}, so ${V} is ${vs(N / 2)} squared.” What went wrong?`, [["Halving shares by adding", `That’s right: ${vs(N / 2)} + ${vs(N / 2)} = ${V}, but ${vs(N / 2)} × ${vs(N / 2)} = ${vs(N * N / 4)}.`], [`Half of ${V} isn’t ${vs(N / 2)}`, "It is. But squared means multiplied by itself."], ["Nothing", `${vs(N / 2)} × ${vs(N / 2)} = ${vs(N * N / 4)}, not ${V}.`]]) : askD(`${who} says: “A cube has three 3s in it, so a cube number is always in the 3 times table.” What went wrong?`, [["It is the index that 3 goes into", "That’s right: 8 is 2 × 2 × 2, and it isn’t in the 3 times table."], ["It should be the 6 times table", "8 is a cube number, and it isn’t in the 6 times table."], ["Nothing", "8 is a cube number: 2 × 2 × 2. It isn’t in the 3 times table."]]) });
  }
  function fixS(add, q, R, set){
    const { N } = q, { E, lo, fx, r2 } = R, V = nS(N), m = 2, L = E.length, M = N * fx, lp = E.filter(([p, e]) => e % 2).map(z => z[0]);
    add("t0", "Share the tiles", "Two bags, exactly the same.", { st0:trayS(N, { cap:TB(`${N} = ${ixT(N)}`) }), dur:500, ask:Object.assign(askD(`Share the tiles for ${V} into two equal bags. Which tiles are left over?`, [[pts2(lp), Yes(`${listAnd(E.map(([p, e]) => `${nTm(e, p)}`))}. ${up1(listAnd(lp.map(p => `one ${p}`)))} ${lp.length > 1 ? "have" : "has"} no partner.`)], ["None of them", `Count each prime. ${up1(nTm(eN(N, lp[0]), lp[0]))} can’t be shared equally between two bags.`], ...E.filter(([p]) => !lp.includes(p)).map(([p, e]) => [pts2([p]), `There are ${nTm(e, p)}, so ${wN(e / 2)} can go in each bag.`]), [pts2([lp[0], lp[0]]), "Those two could go in one bag each."]]), { ms:1700 }), stV:v => v === "a" ? bagSt(N, 2, L) : trayS(N, { cap:TB(`${N} = ${ixT(N)}`) }), w:[LINE(H(`${N} = ${ixT(N)}`)), LINE(`left over: ${pts2(lp)}`, { gate:"t0" })] });
    add("f1", "What would fix it?", "Every tile needs a partner.", { st0:bagSt(N, 2, L), dur:200, ask:askN(`What is the smallest number you could multiply ${V} by, to make a square number?`, fx, `${lp.length === 1 ? `one more ${lp[0]} pairs up with the one that is left` : `each tile that is left needs a partner: ${lp.join(" × ")}${lp.length > 1 ? ` = ${fx}` : ""}`}.`, [[fx * 4, "That works, but a smaller number is enough."], [2, `That puts in a 2. Look at which ${lp.length > 1 ? "tiles are" : "tile is"} left over.`], [N, `${V} × ${V} is a square number, but a smaller number is enough.`], [fx === 3 ? 5 : 3, `That puts in a ${fx === 3 ? 5 : 3}, and then it is left over too.`]]), w:[LINE(`<span class="nw eqn">${V} × ${fx} = ${nS(M)}</span>`, { gate:"f1" })] });
    add("f2", "Now share again", `${V} × ${fx} = ${nS(M)}`, { st0:bagSt(M, 2, L), dur:1500, ask:Object.assign(askN("What does each bag make now?", r2, `${pfs(r2).join(" × ")}${pfs(r2).length > 1 ? ` = ${r2}` : ""}.`, [[M / 2, `The bags are multiplied, so each one isn’t half of ${nS(M)}. Multiply the tiles in one bag.`], [pfs(r2).reduce((a, b) => a + b, 0), "The tiles are multiplied, not added."], [r2 * 2, "Multiply the tiles in one bag."]]), { ms:500 }), stV:v => bagSt(M, 2, L, { val:v === "a" }), w:[LINE(H(`${M} = ${r2} × ${r2} = ${r2}^2`), { gate:"f2", ans:true })] });
    if(r2 <= 30) add("pic", "What does it look like?", "Rows of tiles.", { st0:shapeSt(r2, 2), dur:900, say:`${nS(M)} tiles make a square with ${r2} rows of ${r2}, but ${V} tiles don’t make a square.` });
    { const dn = lo, r3 = Math.round(Math.sqrt(N / dn)); add("dv", "Or take a tile out", "Dividing takes tiles away.", { st0:bagSt(N, 2, L), dur:900, ask:askN(`What is the smallest number you could <b>divide</b> ${V} by, to make a square number?`, dn, `take out what is left over: ${V} ÷ ${dn} = ${nS(N / dn)} = ${H(`${r3}^2`)}.`, [[dn * 4, `That works too, but a smaller number is enough.`], [2, "Look at which tiles are left over."], [N, `${V} ÷ ${V} = 1, and 1 is a square number. But a smaller number is enough.`], [dn + 1, `Take out only what is left over: ${pts2(lp)}.`]]), w:[LINE(`<span class="nw eqn">${V} ÷ ${dn} = ${nS(N / dn)}</span> = ${H(`${r3}^2`)}`, { gate:"dv" })] }); }
    if(set.what){ const f3 = E.reduce((a, [p, e]) => a * (e % 3 ? pwV(p, 3 - e % 3) : 1), 1), M3 = N * f3, r = Math.round(Math.pow(M3, 1 / 3)); add("wh", "And a cube number?", "Three bags this time.", { st0:trayS(N, { cap:TB(`${N} = ${ixT(N)}`) }), dur:500, ask:Object.assign(askN(`What is the smallest number you could multiply ${V} by, to make a <b>cube</b> number?`, f3, f3 === 1 ? `it is a cube number already. Each bag makes ${r}.` : `${V} × ${f3} = ${nS(M3)} = ${H(`${r}^3`)}.`, [[fx, fx === f3 ? "" : `That makes a square number. Now each prime has to share into three bags.`], [f3 * 8, "That works, but a smaller number is enough."], [N, "A smaller number is enough. Look at each prime by itself."], [2, "Look at how many of each prime there are."]]), { ms:1500 }), stV:v => v === "a" ? bagSt(M3, 3, L) : trayS(N, { cap:TB(`${N} = ${ixT(N)}`) }) }); }
    if(set.tem) add("bad", "A tempting answer", "Which tiles need a partner?", { st0:bagSt(N, 2, L), dur:300, ask:askD(`${WHO[hsh(N) % 6]} says: “Multiply ${V} by ${V}. That is the only way to make a square number.” Is that right?`, [["No", `That’s right: only ${pts2(lp)} ${lp.length > 1 ? "need partners" : "needs a partner"}, so × ${fx} is enough.`], ["Yes", `${V} × ${V} does work. But × ${fx} is enough: ${nS(M)} = ${H(`${r2}^2`)}.`]]) });
  }

  /* =====================================================================
     THE PICTURES
     ===================================================================== */
  const askOf = (s, v) => s.ask && s.stV && v != null ? s.stV(v) : null, f0 = z => typeof z === "function" ? z() : z;
  const dgSt = D => ({ m:"dg", D }), oneT = (t, ex, qs) => ({ m:"pf", T:[{ t, ex, pc:"none", q:qs }] });
  const cardSt = () => { const q = S.q, R = S.R, k = q.k; return k === "dv" ? dv(R.D, q.d, 0) : k === "gap" ? dgSt(q.D) : q.tab === 1 ? dgSt([...String(q.N)]) : k === "tr" ? { m:"pf", T:[{ t:{ id:"A", v:R.N }, hd:"Team A" }, { t:{ id:"B", v:R.N }, hd:"Team B" }] } : k === "er" ? oneT(R.t, allT(R.t).filter(z => z.c && z.id !== "A1").map(z => z.id)) : k === "up" ? { m:"pf", T:[{ t:R.t, ex:"all", pc:"all", q:["A", R.h.id] }] } : k === "pr" ? trayS(R.N, { cap:`${q.p} × ${q.q}` }) : trayS(R.N, { cap:TB(`${R.N} = ${ixT(R.N)}`) }); };
  const preS = k => k <= 0 ? cardSt() : ST[k].st0 ? f0(ST[k].st0) : finS(k - 1), finS = k => k <= 0 ? cardSt() : ST[k].fin ? ST[k].fin() : askOf(ST[k], ST[k].ask && ST[k].ask.ok) || preS(k), disS = k => k <= 0 ? cardSt() : askOf(ST[k], S.votes[ST[k].id]) || preS(k);
  const M1 = { pf:pfS, dv:dvS, dg:dgS, tk:tkS, gd:gdS, bs:bsS, rs:rsS };
  const same = (A, B) => A.m === B.m && (A.m !== "dv" || A.D.join() === B.D.join() && A.k === B.k) && (A.m !== "dg" || A.D.join() === B.D.join());
  function drawS(sp, b, A, B, t, o){
    if(!same(A, B)){ if(t < 1) M1[A.m](sp, b, A, A, 1, { o:1 - seg(t, 0, .4) }); M1[B.m](sp, b, B, B, 1, { o:t < 1 ? seg(t, .35, .9) : 1 }); return; }
    M1[B.m](sp, b, A, B, t, o);
  }
  /* on Explore, a number in the tree can be pressed to break it up */
  let TAP = null;
  const tapAt = p => TAP && liveOn() && isS(S.step, "live") && S.set.tab === 2 ? [...TAP].filter(([id, z]) => !isP(z.v) && z.v > 1 && !needLive().sp[id] && Math.abs(p[0] - z.x) < z.s * .8 + 4 && Math.abs(p[1] - z.y) < z.s * .6 + 6).map(z => z[0])[0] : null;
  function handDown(p){ const id = tapAt(p); if(id) onAct("sel", id); return false; } function handMove(){} function handUp(){} function handOver(p){ return tapAt(p) ? "pointer" : ""; }
  function sceneRaw(k){
    const sp = [], b = G.card ? { x:G.u * .5, y:G.u * .3, w:G.W - G.u, h:G.H - G.u * .6 } : roomK(k); if(innerHeight < 500 && !G.card) b.h = Math.min(b.h, Math.max(210, innerHeight - 40));
    if(G.card || k === 0){ G.rc = { x0:b.x, x1:b.x + b.w, y0:b.y, y1:b.y + b.h }; const c = cardSt(); drawS(sp, b, c, c, 1); return sp; }
    const L = liveAt(k), s = ST[k]; if(L){ const B = liveSt(L), lm = S.lm && S.run && S.run.lm ? S.lm : null; TAP = S.set.tab === 2 && !lm ? layPf(B, b).N : null; drawS(sp, b, lm ? lm.A : B, B, lm ? ease(lm.t) : 1); return sp; }
    const A = disS(k - 1), B = preS(k); if(G.e < 1){ drawS(sp, b, A, isS(k, "live") ? liveSt(needLive()) : B, G.e); return sp; }
    const v = S.votes[s.id], C = askOf(s, v); if(!C){ drawS(sp, b, B, B, 1); return sp; }
    const t = RV.id === s.id && RV.key === qKey ? RV.t : 1; if(t < 1) drawS(sp, b, RV.st || (RV.from != null ? askOf(s, RV.from) || B : B), C, ease(t)); else drawS(sp, b, C, C, 1); return sp;
  }

  /* ---------------- the question card, and the line across the top ---------------- */
  const sQ = h => `<b class="stQ">${h}</b>`, NX = n => { const h = `${n} = ${ixT(n)}`; return h.length > 21 ? LG(H(h)) : H(h); }, GAP = D => `<span class="nw eqn">${D.map(z => z == null ? '<i class="gapB"></i>' : z).join("")}</span>`;
  function qLine(q, R){
    const k = q.k, V = R.N ? nS(R.N) : q.N ? nS(q.N) : "";
    if(q.tab === 1) return k === "dv" ? `${H(V)}. ${sQ(`Does ${q.d} go into it, with nothing left over?`)}` : k === "six" ? `${H(V)}. ${sQ("Does 6 go into it, with nothing left over?")}` : k === "all" ? `${H(V)}. ${sQ("Which of 2, 3, 4, 5, 6 and 10 go into it?")}` : `${GAP(q.D)}. ${sQ(`What could the missing digit be, so that ${q.d} goes in?`)}`;
    if(q.tab === 2) return k === "tr" ? `${H(V)}. ${sQ("Two teams break it up in different ways. Will they finish with the same numbers?")}` : k === "er" ? `${H(`${V} = ${leavesT(R.t.c[0]).map(z => z.v).join(" × ")} × ${q.x}`)}. ${sQ("Can it be broken up any more?")}` : `Two numbers are missing from this tree. ${sQ("What did it start with?")}`;
    if(q.tab === 3) return k === "gi" ? `${NX(q.N)}. ${sQ(`Which goes into it, ${q.rv ? `${q.e} or ${q.d}` : `${q.d} or ${q.e}`}?`)}` : k === "go" ? `${NX(q.N)}. ${sQ(`Does ${q.d} go into it?`)}` : k === "fc" ? `${NX(q.N)}. ${sQ("Which numbers go into it?")}` : k === "pr" ? `${H(`${q.p} × ${q.q} = ${R.N}`)}. ${sQ(`Is ${V} a prime number?`)}` : `${NX(q.N)}. ${sQ(`What is missing, so that ${q.d} goes in?`)}`;
    return k === "bag" ? `${NX(q.N)}. ${sQ(q.m === 2 ? "Is it a square number?" : "Is it a cube number?")}` : `${NX(q.N)}. ${sQ("What would make it a square number?")}`;
  }
  function cardParts(){
    const q = S.q, R = S.R, k = q.k, T = { dv:[`Take out the ${q.d}s`, "Don’t divide. Start with one ten."], six:["Does 6 go in?", "Which smaller numbers go into 6?"], all:["Six tests, one number", "Which digits does each test need?"], gap:["A digit is missing", "There may be more than one answer."],
      tr:["Two teams, one number", "How would you break it up?"], er:["Is this finished?", "Look at the numbers at the ends."], up:["Upside down", "Work from the ends back to the top."],
      gi:["Read the tiles", "Don’t divide. Which primes does each one need?"], go:["Read the tiles", "Don’t divide. Which primes does it need?"], fc:["What can the tiles make?", "Use some of them, all of them, or none."], pr:["Is it prime?", "What does the multiplication tell you?"], ad:["Something is missing", "Which tiles are there already?"],
      bag:[q.m === 3 ? "Three equal bags" : "Two equal bags", "Can you share the tiles equally?"], fx:["Make it a square number", "Which tiles have no partner?"] }[k];
    const h = qLine(q, R), m = h.match(/^(.*?)(\.?) (<b class="stQ">.*<\/b>)$/), big = /class="nw eqn"/.test(m[1]) && m[1].replace(/<[^>]+>/g, "").length < 26; return { t:T[0], s:TAG[q.tab], slot:big ? `<div class="prb bigE">${m[1]}</div><div class="prb">${m[3]}</div>` : `<div class="prb">${h}</div>`, fig:cardFig(440, q.tab === 1 && k !== "dv" ? 130 : 170, 10.5), note:T[1] };
  }
  let stSig = "";
  function showStory(){ const live = isS(S.step, "live"), h = live ? liveStory() : qLine(S.q, S.R); if(h === stSig) return; stSig = h; $("storyBar").innerHTML = `<div class="stV on">${NB(h)}</div>`; }

  /* =====================================================================
     EXPLORE
     ===================================================================== */
  const RK = [2, 3, 5, 7], RMAX = { 2:6, 3:4, 5:3, 7:2 }, CAPN = 20000, DS = [4, 6, 8, 9, 10, 12, 15, 16, 18, 20], rkN = L => RK.reduce((a, p) => a * pwV(p, L.e[p]), 1), okRk = n => n === RK.reduce((a, p) => a * pwV(p, Math.min(RMAX[p], eN(n, p))), 1), nF = n => expo(n).reduce((a, z) => a * (z[1] + 1), 1);
  function firstLive(){
    const q = S.q, R = S.R, t = q.tab; if(t === 1){ const D = q.k === "gap" ? [0, 0, 0] : R.D, N = q.k === "dv" || q.k === "six" ? q.N : q.k === "gap" ? R.n(R.b[0]) : q.N % 1000, z = [...String(N).padStart(3, "0")].map(Number); return { h:Math.min(5, z[0]), t:z[1], o:z[2] || (z[0] || z[1] ? 0 : 1), d:q.k === "dv" ? q.d : q.k === "six" ? 6 : 3, g:false, ch:null }; }
    if(t === 2) return { N:clamp(R.N, 4, 200) === R.N ? R.N : 96, sp:{}, sel:"A", ch:null }; const n = okRk(R.N) && R.N <= CAPN ? R.N : 60, e = {}; RK.forEach(p => { e[p] = eN(n, p); }); return t === 3 ? { e, d:DS.includes(q.d) ? q.d : 12, ch:null } : { e, m:R.m, ch:null };
  }
  function needLive(){ if(S.live && S.live.key === qKey) return S.live; S.live = Object.assign({ key:qKey }, firstLive()); return S.live; }
  const tN = L => L.h * 100 + L.t * 10 + L.o, bld = (L, v, id) => { const s = L.sp[id]; return s ? { id, v, c:[bld(L, s[0], id + "0"), bld(L, s[1], id + "1")] } : { id, v }; }, opn = L => leavesT(bld(L, L.N, "A")).filter(z => z.v > 1 && !isP(z.v)), endL = L => leavesT(bld(L, L.N, "A")).map(z => z.v).sort((a, b) => a - b);
  function liveSt(L){
    const t = S.set.tab; if(t === 1){ const N = tN(L); return L.d === 6 ? { m:"dg", D:[...String(N)], cap:`${[...String(N)].join(" + ")}${N > 9 ? ` = ${sumD(N)}` : ""}`, tk:[[2, N % 2 === 0], [3, N % 3 === 0], [6, N % 6 === 0]] } : dv([L.o, L.t, L.h], L.d, 1, L.g ? { pile:2 } : null); }
    if(t === 2){ const T = bld(L, L.N, "A"), o = opn(L); return { m:"pf", T:[{ t:T, ex:"all", pc:"all", hl:o.length > 1 && o.some(z => z.id === L.sel) ? L.sel : null }], cap:!o.length && L.N > 1 ? TB(`${L.N} = ${ixT(L.N)}`) : null }; }
    const n = rkN(L); if(n === 1) return { m:"pf", G:[{ id:"n", box:"tray", L:[], hd:"1" }], cap:"no tiles" }; if(t === 3) return takeSt(n, L.d, TB(`${n} = ${ixT(n)}`)); return bagSt(n, L.m, 9, { val:true, cap:TB(`${n} = ${ixT(n)}`) });
  }
  function liveStory(){ const L = needLive(), t = S.set.tab; return t === 1 ? `${H(nS(tN(L)))}. ${sQ(`Does ${L.d} go into it?`)}` : t === 2 ? `${H(nS(L.N))}. ${sQ("Can you break it up another way?")}` : t === 3 ? `${H(nS(rkN(L)))}. ${sQ(`Are the tiles for ${L.d} there?`)}` : `${H(nS(rkN(L)))}. ${sQ(`Can you share its tiles equally between ${wN(L.m)} bags?`)}`; }
  const seg2 = (act, opts, cur, cls) => `<div class="${cls || "sgB"}">${opts.map(([v, w]) => `<button type="button" class="ovChip${v === cur ? " on" : ""}" data-act="${act}" data-v="${v}" aria-pressed="${v === cur}">${w}</button>`).join("")}</div>`;
  const rackB = L => `<div class="rack">${RK.map(p => stepr("e" + p, `${pt(p)}s`, String(L.e[p]), L.e[p] <= 0, L.e[p] >= RMAX[p] || rkN(L) * p > CAPN)).join("")}</div>`;
  function liveCard(){
    const L = needLive(), t = S.set.tab, c = L.ch, done = !!(c && c.chk(L)); let h = "", go = "";
    if(t === 1){ const N = tN(L), d = L.d, r = N % d, sm = sumD(N), lo = d === 3 || d === 9 ? sm : d === 4 ? L.t * 2 + L.o : L.o, w = d === 6 ? `2 ${N % 2 ? "doesn’t go" : "goes"} in, and 3 ${N % 3 ? "doesn’t go" : "goes"} in.` : d === 3 || d === 9 ? `Left over: ${L.h} + ${L.t} + ${L.o} = ${sm}.` : d === 4 ? `A hundred leaves nothing, and a ten leaves 2. Left over: ${L.t * 2} + ${L.o} = ${lo}.` : `Only the ones are left over: ${L.o}.`; h = `<div class="bigP">${H(nS(N))}</div>${stepr("dh", "Hundreds", String(L.h), L.h <= 0 || N - 100 < 1, L.h >= 5)}${stepr("dt", "Tens", String(L.t), L.t <= 0 || N - 10 < 1, L.t >= 9)}${stepr("do", "Ones", String(L.o), L.o <= 0 || N - 1 < 1, L.o >= 9)}${seg2("d", [2, 3, 4, 5, 6, 9, 10].map(x => [x, String(x)]), d, "prG k")}${vsay(w, "ask")}${vsay(r ? `${d} doesn’t go in: ${r} left over.` : `${d} goes in: ${nS(N)} = ${N / d} × ${d}.`, r ? "" : "good")}`; if(d !== 6) go = chip("g", 1, L.g ? "Back to the blocks" : "Gather what is left over"); }
    else if(t === 2){ const o = opn(L), s = o.find(z => z.id === L.sel) || o[0], F = endL(L); h = `${stepr("N", "Number", String(L.N), L.N <= 2, L.N >= 200)}${s ? `${vsay(o.length > 1 ? `Press a number to break it up. Now: <b>${s.v}</b>.` : `Break up <b>${s.v}</b>:`, "ask")}${seg2("sp", pairsN(s.v).map(([a, b]) => [`${s.id}|${a}`, `${a} × ${b}`]), null, "prG")}` : vsay(isP(L.N) ? `${L.N} is prime. It can’t be broken up.` : `Finished: ${H(`${L.N} = ${F.join(" × ")}`.length > 24 ? `${L.N} = ${ixT(L.N)}` : `${L.N} = ${F.join(" × ")}`)}`, "good")}`; if(Object.keys(L.sp).length) go = chip("rs", 1, "Start again"); }
    else { const n = rkN(L); h = `<div class="bigP">${H(nS(n))}</div>${rackB(L)}`; if(t === 3){ const y = n % L.d === 0; h += `${seg2("dd", DS.map(x => [x, String(x)]), L.d, "prG k")}${vsay(n === 1 ? "No tiles make 1." : `${nS(n)} has ${nF(n)} factors.`, "ask")}${vsay(y ? `${L.d} goes in: ${nS(n)} = ${L.d} × ${nS(n / L.d)}.` : `${up1(shortW(n, L.d))}.`, y ? "good" : "")}`; }
      else { const E = expo(n), lo = E.reduce((a, [p, e]) => a + e % L.m, 0), r = E.reduce((a, [p, e]) => a * pwV(p, Math.floor(e / L.m)), 1), nm = L.m === 2 ? "square" : "cube"; h += `${seg2("m", [[2, "Two bags"], [3, "Three bags"]], L.m)}${vsay(lo ? `${up1(wN(lo))} left over, so ${nS(n)} isn’t a ${nm} number.` : `${nS(n)} = ${Array(L.m).fill(r).join(" × ")}, a ${nm} number.`, lo ? "" : "good")}`; } }
    return `${h}${chalB(L, c && c.h, done, go)}`;
  }
  /* things to do */
  const CH = {
    1:[() => { const [a, b] = pick([[3, 4], [2, 9], [4, 5], [3, 10], [4, 9], [5, 9]]); return { h:`Make a three-digit number that <b>${a}</b> and <b>${b}</b> both go into.`, chk:L => tN(L) > 99 && tN(L) % a === 0 && tN(L) % b === 0 }; }, () => { const d = pick([3, 4, 6, 9]); return { h:`Make the <b>smallest</b> three-digit number that <b>${d}</b> goes into.`, chk:L => tN(L) === Math.ceil(100 / d) * d }; }, () => { const [a, b] = pick([[5, 10], [2, 4], [3, 9], [3, 6], [2, 6]]); return { h:`Make a three-digit number that <b>${a}</b> goes into, but <b>${b}</b> doesn’t.`, chk:L => tN(L) > 99 && tN(L) % a === 0 && tN(L) % b !== 0 }; }, () => { const D = pick(["126", "234", "135", "148", "257", "368"]), d = { 126:4, 234:4, 135:5, 148:4, 257:4, 368:4 }[D]; return { h:`Use the digits <b>${D[0]}, ${D[1]} and ${D[2]}</b>, once each. Make a number that <b>${d}</b> goes into.`, chk:L => [L.h, L.t, L.o].sort().join("") === D && tN(L) % d === 0 }; }, () => { const r = rnd(1, 2); return { h:`Make a number over 200 that leaves <b>${r}</b> over when you take out the 3s.`, chk:L => tN(L) > 200 && tN(L) % 3 === r }; }, () => ({ h:"Make a three-digit number that <b>5</b> goes into, with digits that add to <b>9</b>.", chk:L => tN(L) > 99 && tN(L) % 5 === 0 && sumD(tN(L)) === 9 })],
    2:[() => { const [n, a, b] = pick([[96, 8, 12], [60, 5, 12], [84, 7, 12], [100, 4, 25], [120, 8, 15], [72, 6, 12]]); return { h:`Break up <b>${n}</b>. Make the first step <b>${a} × ${b}</b>, then finish it.`, chk:L => L.N === n && !!L.sp.A && L.sp.A.includes(a) && !opn(L).length }; }, () => { const [a, b, L0] = pick([[90, 100, [97]], [50, 60, [53, 59]], [80, 90, [83, 89]], [110, 120, [113]]]); return { h:`Find a number between <b>${a} and ${b}</b> that can’t be broken up.`, chk:L => L0.includes(L.N) }; }, () => { const k = rnd(4, 6); return { h:`Find a number whose tree ends in exactly <b>${wN(k)}</b> primes, and finish it.`, chk:L => !opn(L).length && endL(L).length === k }; }, () => ({ h:"Find the <b>smallest</b> number whose tree ends in three <b>different</b> primes, and finish it.", chk:L => L.N === 30 && !opn(L).length }), () => ({ h:"Find a number over 50 whose tree ends only in <b>2s</b>, and finish it.", chk:L => (L.N === 64 || L.N === 128) && !opn(L).length }), () => { const P = pick([[2, 2, 3, 5], [2, 3, 3], [2, 2, 2, 7], [3, 3, 5], [2, 5, 7], [2, 2, 3, 3], [3, 5, 7]]); return { h:`Make a tree that ends in ${pts(P)}.`, chk:L => !opn(L).length && endL(L).join() === P.join() }; }],
    3:[() => { const n = pick([84, 90, 72, 126, 140, 150, 168, 180, 270, 350]); return { h:`Make <b>${n}</b>.`, chk:L => rkN(L) === n }; }, () => { const [a, b] = pick([[8, 9], [12, 18], [9, 10], [12, 20], [16, 6], [14, 15], [4, 18]]); return { h:`Make a number that <b>${a}</b> and <b>${b}</b> both go into. Use as few tiles as you can.`, chk:L => { const l = a * b / gcdN(a, b); return rkN(L) === l; } }; }, () => { const k = pick([4, 6, 8, 9, 10, 12]); return { h:`Make a number with exactly <b>${k}</b> factors.`, chk:L => nF(rkN(L)) === k }; }, () => ({ h:"Make a number that <b>4</b> and <b>5</b> go into, but <b>8</b> doesn’t.", chk:L => rkN(L) % 20 === 0 && rkN(L) % 8 !== 0 }), () => ({ h:"Make an <b>odd</b> number with exactly <b>four</b> tiles.", chk:L => L.e[2] === 0 && L.e[3] + L.e[5] + L.e[7] === 4 }), () => ({ h:"Make a number with exactly <b>three</b> factors.", chk:L => nF(rkN(L)) === 3 })],
    4:[() => ({ h:"Make a square number with <b>three different</b> primes.", chk:L => { const E = expo(rkN(L)); return E.length === 3 && E.every(z => z[1] % 2 === 0); } }), () => ({ h:"Make a number that is a <b>square</b> number and a <b>cube</b> number. It must be more than 1.", chk:L => rkN(L) > 1 && expo(rkN(L)).every(z => z[1] % 6 === 0) }), () => ({ h:"Make a <b>cube</b> number that is more than 200.", chk:L => rkN(L) > 200 && expo(rkN(L)).every(z => z[1] % 3 === 0) }), () => ({ h:"Make a <b>square</b> number between 150 and 200.", chk:L => rkN(L) === 196 }), () => ({ h:"Make an <b>odd</b> square number with four tiles.", chk:L => { const E = expo(rkN(L)); return L.e[2] === 0 && E.reduce((a, z) => a + z[1], 0) === 4 && E.every(z => z[1] % 2 === 0); } }), () => ({ h:"Make a number that leaves <b>one</b> tile over with two bags, and <b>none</b> with three.", chk:L => { const E = expo(rkN(L)); return E.length > 0 && E.every(z => z[1] % 3 === 0) && E.reduce((a, z) => a + z[1] % 2, 0) === 1; } })]
  };
  function newChal(L){ const P = CH[S.set.tab]; for(let i = 0; i < 60; i++){ const c = pick(P)(L); if(c && c.h && !(L.ch && L.ch.h === c.h) && !c.chk(L)) return c; } return null; }

  function onAct(act, v){
    if(!liveOn() || !isS(S.step, "live")) return; const t = S.set.tab, L = needLive(), A = liveSt(L); REST.clear(); S.lm = null;
    if(act === "chal") L.ch = newChal(L); else if(act === "g") L.g = !L.g; else if(act === "d") L.d = +v; else if(act === "dd") L.d = +v; else if(act === "m") L.m = +v;
    else if(act === "dh") L.h = clamp(L.h + +v, 0, 5); else if(act === "dt") L.t = clamp(L.t + +v, 0, 9); else if(act === "do") L.o = clamp(L.o + +v, 0, 9);
    else if(/^e\d$/.test(act)){ const p = +act[1]; L.e[p] = clamp(L.e[p] + +v, 0, RMAX[p]); }
    else if(act === "N"){ L.N = clamp(L.N + +v, 2, 200); L.sp = {}; L.sel = "A"; } else if(act === "rs"){ L.sp = {}; L.sel = "A"; } else if(act === "sel") L.sel = v;
    else if(act === "sp"){ const [id, a] = v.split("|"), z = opn(L).find(y => y.id === id); if(z && z.v % +a === 0){ L.sp[id] = [+a, z.v / +a]; const o = opn(L); L.sel = (o.find(y => y.id.startsWith(id)) || o[0] || { id:"A" }).id; } }
    const B = liveSt(L); topSig = ""; if(!reduceMotion && JSON.stringify(A) !== JSON.stringify(B)){ S.lm = { A, t:0, ms:act === "g" ? 1300 : 700 }; S.run = { lm:true }; wake(); } draw();
  }
  let voteWas = {}; const runStep0 = runStep;
  onVote = function(id, v, first){
    const w = voteWas[id + qKey]; workFit = ""; voteWas = { [id + qKey]:v }; const s = ST[IDX[id]]; if(!s) return; topSig = ""; let st = null; if(first && s.st0) st = Object.assign({}, f0(s.st0));
    if(!reduceMotion && s.stV){ RV = { id, key:qKey, t:0, from:first ? null : w, st }; S.run = { rv:true }; wake(); } else RV = { id, key:qKey, t:1 };
  };
  runStep = function(dt){ if(S.run && S.run.lm){ if(!S.lm) return false; S.lm.t = Math.min(1, S.lm.t + dt / S.lm.ms); REST.clear(); if(S.lm.t >= 1){ S.lm = null; return false; } return true; } return runStep0(dt); };
  function onDraw(){ showStory(); }
  function dynText(){ return null; }

  /* =====================================================================
     YOUR OWN
     ===================================================================== */
  return {
      reset(){ lastSvg = ""; REST.clear(); HOLD.clear(); },
      get $(){ return $; },
      get BAG(){ return BAG; },
      get CAPN(){ return CAPN; },
      get CB(){ return CB; },
      get CC(){ return CC; },
      get CH(){ return CH; },
      get CODE(){ return CODE; },
      get COL(){ return COL; },
      get CUT(){ return CUT; },
      get DEFQ(){ return DEFQ; },
      get DN(){ return DN; },
      get DOT(){ return DOT; },
      get DS(){ return DS; },
      get DX(){ return DX; },
      get DY(){ return DY; },
      get EQ(){ return EQ; },
      get F1(){ return F1; },
      get FC(){ return FC; },
      get FIRST(){ return FIRST; },
      get FN(){ return FN; },
      get FONTS(){ return FONTS; },
      get FR(){ return FR; },
      get FX(){ return FX; },
      get G(){ return G; },
      get GAP(){ return GAP; },
      get GAPO(){ return GAPO; },
      get GO(){ return GO; },
      get GR(){ return GR; },
      get H(){ return H; },
      get HC(){ return HC; },
      get HIDE(){ return HIDE; },
      get HOLD(){ return HOLD; },
      get HP(){ return HP; },
      get IDX(){ return IDX; },
      get KDC(){ return KDC; },
      get LASTR(){ return LASTR; },
      get LAYC(){ return LAYC; },
      get LG(){ return LG; },
      get LGw(){ return LGw; },
      get LINE(){ return LINE; },
      get LM(){ return LM; },
      get LMIX(){ return LMIX; },
      get LOOK(){ return LOOK; },
      get LV(){ return LV; },
      get M1(){ return M1; },
      get MC(){ return MC; },
      get MINUS(){ return MINUS; },
      get MN(){ return MN; },
      get NB(){ return NB; },
      get NUM(){ return NUM; },
      get NX(){ return NX; },
      get N_(){ return N_; },
      get O(){ return O; },
      get ORD(){ return ORD; },
      get ORL(){ return ORL; },
      get OVS(){ return OVS; },
      get PCN(){ return PCN; },
      get PCO(){ return PCO; },
      get PLN(){ return PLN; },
      get PLW(){ return PLW; },
      get PN(){ return PN; },
      get PT(){ return PT; },
      get PU(){ return PU; },
      get PWK(){ return PWK; },
      get RAD(){ return RAD; },
      get REST(){ return REST; },
      get RK(){ return RK; },
      get RMAX(){ return RMAX; },
      get RN(){ return RN; },
      get RNG(){ return RNG; },
      get RULE(){ return RULE; },
      get RV(){ return RV; },
      get RW(){ return RW; },
      get S(){ return S; },
      get SENT(){ return SENT; },
      get SET0(){ return SET0; },
      get SQ(){ return SQ; },
      get SQC(){ return SQC; },
      get SQW(){ return SQW; },
      get ST(){ return ST; },
      get STOP(){ return STOP; },
      get STORE(){ return STORE; },
      get SZB(){ return SZB; },
      get TABS(){ return TABS; },
      get TAG(){ return TAG; },
      get TAP(){ return TAP; },
      get TB(){ return TB; },
      get TENS(){ return TENS; },
      get TL(){ return TL; },
      get TR(){ return TR; },
      get TRY(){ return TRY; },
      get TW(){ return TW; },
      get VF(){ return VF; },
      get VI(){ return VI; },
      get WHO(){ return WHO; },
      get WL(){ return WL; },
      get Yes(){ return Yes; },
      get absR(){ return absR; },
      get addC(){ return addC; },
      get addS3(){ return addS3; },
      get allS(){ return allS; },
      get allT(){ return allT; },
      get an(){ return an; },
      get asDec(){ return asDec; },
      get askD(){ return askD; },
      get askN(){ return askN; },
      get askOf(){ return askOf; },
      get atLev(){ return atLev; },
      get atRest(){ return atRest; },
      get atS(){ return atS; },
      get bagS(){ return bagS; },
      get bagSt(){ return bagSt; },
      get barP(){ return barP; },
      get bld(){ return bld; },
      get blend(){ return blend; },
      get blkO(){ return blkO; },
      get boxAt(){ return boxAt; },
      get boxOf(){ return boxOf; },
      get boxR(){ return boxR; },
      get bsL(){ return bsL; },
      get bsS(){ return bsS; },
      get buildSteps(){ return buildSteps; },
      get calledBack(){ return calledBack; },
      get cand(){ return cand; },
      get cap(){ return cap; },
      get capC(){ return capC; },
      get capS(){ return capS; },
      get cardFig(){ return cardFig; },
      get cardParts(){ return cardParts; },
      get cardSt(){ return cardSt; },
      get cardWrap(){ return cardWrap; },
      get chalB(){ return chalB; },
      get chip(){ return chip; },
      get chips(){ return chips; },
      get chipsOf(){ return chipsOf; },
      get cirIn(){ return cirIn; },
      get clamp(){ return clamp; },
      get cmpQ(){ return cmpQ; },
      get cmpT(){ return cmpT; },
      get colR(){ return colR; },
      get copO(){ return copO; },
      get cpE(){ return cpE; },
      get cpG(){ return cpG; },
      get cpS(){ return cpS; },
      get curId(){ return curId; },
      get curveS(){ return curveS; },
      get cutB(){ return cutB; },
      get cvS(){ return cvS; },
      get dSeg(){ return dSeg; },
      get dashA(){ return dashA; },
      get dealS(){ return dealS; },
      get decE(){ return decE; },
      get decOf(){ return decOf; },
      get decS(){ return decS; },
      get decT(){ return decT; },
      get declutter(){ return declutter; },
      get depT(){ return depT; },
      get derive(){ return derive; },
      get dg(){ return dg; },
      get dgS(){ return dgS; },
      get dgSt(){ return dgSt; },
      get disS(){ return disS; },
      get dist(){ return dist; },
      get doneS(){ return doneS; },
      get dotF(){ return dotF; },
      get dotH(){ return dotH; },
      get dotS(){ return dotS; },
      get dots(){ return dots; },
      get dpR(){ return dpR; },
      get draw(){ return draw; },
      get drawS(){ return drawS; },
      get dtS(){ return dtS; },
      get dv(){ return dv; },
      get dvS(){ return dvS; },
      get dvd(){ return dvd; },
      get dynText(){ return dynText; },
      get eN(){ return eN; },
      get ease(){ return ease; },
      get easeOf(){ return easeOf; },
      get endL(){ return endL; },
      get eqP(){ return eqP; },
      get eqQ(){ return eqQ; },
      get errS(){ return errS; },
      get esc(){ return esc; },
      get exact(){ return exact; },
      get expo(){ return expo; },
      get exprS(){ return exprS; },
      get extC(){ return extC; },
      get f0(){ return f0; },
      get f1(){ return f1; },
      get fH(){ return fH; },
      get facS(){ return facS; },
      get facs(){ return facs; },
      get facsN(){ return facsN; },
      get finS(){ return finS; },
      get firstLive(){ return firstLive; },
      get fitS(){ return fitS; },
      get fixS(){ return fixS; },
      get fracS(){ return fracS; },
      get fracW(){ return fracW; },
      get frame(){ return frame; },
      get fxT(){ return fxT; },
      get gBtn(){ return gBtn; },
      get gapR(){ return gapR; },
      get gapS(){ return gapS; },
      get gcBox(){ return gcBox; },
      get gcS(){ return gcS; },
      get gcd(){ return gcd; },
      get gcdN(){ return gcdN; },
      get gdS(){ return gdS; },
      get giQ(){ return giQ; },
      get goAsk(){ return goAsk; },
      get goS(){ return goS; },
      get goodD(){ return goodD; },
      get grows(){ return grows; },
      get grpC(){ return grpC; },
      get handDown(){ return handDown; },
      get hdlS(){ return hdlS; },
      get hex3(){ return hex3; },
      get hitB(){ return hitB; },
      get hsh(){ return hsh; },
      get idAt(){ return idAt; },
      get inp(){ return inp; },
      get isAre(){ return isAre; },
      get isHex(){ return isHex; },
      get isInt(){ return isInt; },
      get isP(){ return isP; },
      get isS(){ return isS; },
      get ixAsk(){ return ixAsk; },
      get ixE(){ return ixE; },
      get ixStep(){ return ixStep; },
      get ixT(){ return ixT; },
      get kidC(){ return kidC; },
      get lastStep(){ return lastStep; },
      get lastSvg(){ return lastSvg; },
      get layC(){ return layC; },
      get layDv(){ return layDv; },
      get layPf(){ return layPf; },
      get layoutBoard(){ return layoutBoard; },
      get lcm(){ return lcm; },
      get leavesT(){ return leavesT; },
      get leftM(){ return leftM; },
      get lerp(){ return lerp; },
      get lerp2(){ return lerp2; },
      get linS(){ return linS; },
      get lineNums(){ return lineNums; },
      get listAnd(){ return listAnd; },
      get listOr(){ return listOr; },
      get liveAt(){ return liveAt; },
      get liveCard(){ return liveCard; },
      get liveD(){ return liveD; },
      get liveOn(){ return liveOn; },
      get liveSt(){ return liveSt; },
      get liveStory(){ return liveStory; },
      get lnS(){ return lnS; },
      get loW(){ return loW; },
      get lw(){ return lw; },
      get makeQ(){ return makeQ; },
      get met(){ return met; },
      get mini(){ return mini; },
      get miniC(){ return miniC; },
      get mixAdd(){ return mixAdd; },
      get mixC(){ return mixC; },
      get mixK(){ return mixK; },
      get mixV(){ return mixV; },
      get mixW(){ return mixW; },
      get mk1(){ return mk1; },
      get mk2(){ return mk2; },
      get mk3(){ return mk3; },
      get mk4(){ return mk4; },
      get mkT(){ return mkT; },
      get money(){ return money; },
      get mxH(){ return mxH; },
      get n9(){ return n9; },
      get nF(){ return nF; },
      get nS(){ return nS; },
      get nTm(){ return nTm; },
      get need(){ return need; },
      get needLive(){ return needLive; },
      get neg(){ return neg; },
      get newChal(){ return newChal; },
      get nextP(){ return nextP; },
      get nlF(){ return nlF; },
      get nlS(){ return nlS; },
      get nmH(){ return nmH; },
      get nmS(){ return nmS; },
      get nmT(){ return nmT; },
      get nmW(){ return nmW; },
      get noDot(){ return noDot; },
      get noOrph(){ return noOrph; },
      get nodS(){ return nodS; },
      get numV(){ return numV; },
      get nwS(){ return nwS; },
      get okQ(){ return okQ; },
      get okRk(){ return okRk; },
      get onAct(){ return onAct; },
      get onDraw(){ return onDraw; },
      get onLine(){ return onLine; },
      get onStepDone(){ return onStepDone; },
      get onVote(){ return onVote; },
      get oneC(){ return oneC; },
      get oneSq(){ return oneSq; },
      get oneT(){ return oneT; },
      get oneText(){ return oneText; },
      get opn(){ return opn; },
      get optsL(){ return optsL; },
      get outcomeOf(){ return outcomeOf; },
      get ovFor(){ return ovFor; },
      get pN(){ return pN; },
      get packC(){ return packC; },
      get padB(){ return padB; },
      get pairsN(){ return pairsN; },
      get panW(){ return panW; },
      get parO(){ return parO; },
      get parW(){ return parW; },
      get partN(){ return partN; },
      get partW(){ return partW; },
      get pcO(){ return pcO; },
      get pctT(){ return pctT; },
      get pfS(){ return pfS; },
      get pfs(){ return pfs; },
      get pg(){ return pg; },
      get pgS(){ return pgS; },
      get pick(){ return pick; },
      get pillS(){ return pillS; },
      get plS(){ return plS; },
      get plain(){ return plain; },
      get plc(){ return plc; },
      get plotAt(){ return plotAt; },
      get prT(){ return prT; },
      get preS(){ return preS; },
      get priS(){ return priS; },
      get prodE(){ return prodE; },
      get pt(){ return pt; },
      get pts(){ return pts; },
      get pts2(){ return pts2; },
      get pvS(){ return pvS; },
      get pwV(){ return pwV; },
      get qLine(){ return qLine; },
      get qSig(){ return qSig; },
      get r6(){ return r6; },
      get rackB(){ return rackB; },
      get rat(){ return rat; },
      get ratH(){ return ratH; },
      get ratT(){ return ratT; },
      get rawS(){ return rawS; },
      get readNum(){ return readNum; },
      get readS(){ return readS; },
      get reduceMotion(){ return reduceMotion; },
      get renderBoard(){ return renderBoard; },
      get renderOverlay(){ return renderOverlay; },
      get renderSprite(){ return renderSprite; },
      get resFor(){ return resFor; },
      get rightA(){ return rightA; },
      get rkN(){ return rkN; },
      get rnd(){ return rnd; },
      get rodS(){ return rodS; },
      get roomK(){ return roomK; },
      get rowW(){ return rowW; },
      get rowsP(){ return rowsP; },
      get rsF(){ return rsF; },
      get rsP(){ return rsP; },
      get rsS(){ return rsS; },
      get runStep(){ return runStep; },
      get rv(){ return rv; },
      get sQ(){ return sQ; },
      get same(){ return same; },
      get save(){ return save; },
      get sayIt(){ return sayIt; },
      get sceneAt(){ return sceneAt; },
      get sceneRaw(){ return sceneRaw; },
      get seg(){ return seg; },
      get seg2(){ return seg2; },
      get setChips(){ return setChips; },
      get setTab(){ return setTab; },
      get shapeSt(){ return shapeSt; },
      get shortW(){ return shortW; },
      get showStory(){ return showStory; },
      get shpC(){ return shpC; },
      get shpO(){ return shpO; },
      get shufBy(){ return shufBy; },
      get shuffle(){ return shuffle; },
      get signed(){ return signed; },
      get sixS(){ return sixS; },
      get sizO(){ return sizO; },
      get spanO(){ return spanO; },
      get sqA(){ return sqA; },
      get sqF(){ return sqF; },
      get sqLab(){ return sqLab; },
      get sqS(){ return sqS; },
      get srt(){ return srt; },
      get stR(){ return stR; },
      get stSig(){ return stSig; },
      get stepr(){ return stepr; },
      get steps1(){ return steps1; },
      get steps2(){ return steps2; },
      get steps3(){ return steps3; },
      get steps4(){ return steps4; },
      get stepsFor(){ return stepsFor; },
      get stopLive(){ return stopLive; },
      get sumD(){ return sumD; },
      get sumS(){ return sumS; },
      get swapC(){ return swapC; },
      get tN(){ return tN; },
      get tabX(){ return tabX; },
      get takeSt(){ return takeSt; },
      get tapAt(){ return tapAt; },
      get tierO(){ return tierO; },
      get tile(){ return tile; },
      get tileAsk(){ return tileAsk; },
      get tileIds(){ return tileIds; },
      get tiles(){ return tiles; },
      get tilesO(){ return tilesO; },
      get timesS(){ return timesS; },
      get tipOf(){ return tipOf; },
      get tkS(){ return tkS; },
      get tkW(){ return tkW; },
      get tkh(){ return tkh; },
      get tog(){ return tog; },
      get told(){ return told; },
      get topHs(){ return topHs; },
      get topRes(){ return topRes; },
      get topSig(){ return topSig; },
      get trayL(){ return trayL; },
      get trayS(){ return trayS; },
      get treeB(){ return treeB; },
      get treeS(){ return treeS; },
      get tsp(){ return tsp; },
      get txS(){ return txS; },
      get txW(){ return txW; },
      get unB(){ return unB; },
      get uni(){ return uni; },
      get unit2(){ return unit2; },
      get until(){ return until; },
      get up1(){ return up1; },
      get upS2(){ return upS2; },
      get vdt(){ return vdt; },
      get verdict(){ return verdict; },
      get voteWas(){ return voteWas; },
      get vs(){ return vs; },
      get vsay(){ return vsay; },
      get wN(){ return wN; },
      get wake(){ return wake; },
      get wholeS(){ return wholeS; },
      get whyT(){ return whyT; },
      get zmE(){ return zmE; },
      get zmG(){ return zmG; },
      get zmR(){ return zmR; },
      get zmS(){ return zmS; }
  };
})(HOOK);
/* @WS@ */
const r10 = x => Math.round(x * 1e9) / 1e9;
const rd = (x, dp) => { const f = Math.pow(10, dp); return Math.round(x * f + (x >= 0 ? 1e-9 : -1e-9)) / f; };
const MINUS = "−";
const LND = ENG.ln, MOF = ENG.mo, HLD = ENG.hl, ILD = ENG.il, PLD = ENG.pl;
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
  } catch(e){ if(window.__IXQ_DEBUG__) console.error(e); out = ""; }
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
const VIEW = { ln:"What Is the Little Number Doing?", mo:"What Is It Made Of?", hl:"How Long Is the Edge?", il:"Index Laws with Numbers", pl:"The Powers Ladder" };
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
const bdHTML = (it, s) => { const d = isDone(s) ? " done" : ""; if(s.mode === "scale") return scHTML(it, s); if(s.mode === "tree") return trHTML(it, s); if(s.mode === "chart") return chHTML(it, s); return s.mode === "ord" ? `<div class="plotQ ordQ${d}" id="ordQ">${ordHTML(s)}</div>` : `<div class="plotQ mnQ${d}" id="mnQ">${manyHTML(s)}</div>`; };
function bindBd(it, s){
  if(s.mode === "scale") return bindSc(it, s); if(s.mode === "tree") return bindTr(it, s); if(s.mode === "chart") return bindCh(it, s);
  if(s.mode === "ord"){ const box = $("ordQ"); box.addEventListener("click", e => { const b = e.target.closest("button[data-o]"); if(!b) return; const i = +b.dataset.o, k = s.seq.indexOf(i); s.mk = null; if(k >= 0) s.seq.splice(k, 1); else s.seq.push(i); box.innerHTML = ordHTML(s); const f = box.querySelector(k >= 0 ? `.oT button[data-o="${i}"]` : ".oT button"); if(f && e.detail === 0) f.focus({ preventScroll:true }); }); return; }
  const box = $("mnQ"); box.addEventListener("click", e => { const b = e.target.closest("button[data-mn]"); if(!b) return; const i = +b.dataset.mn, k = s.on.indexOf(i); s.mk = null; if(k >= 0) s.on.splice(k, 1); else s.on.push(i); box.innerHTML = manyHTML(s); if(e.detail === 0){ const f = box.querySelector(`[data-mn="${i}"]`); if(f) f.focus({ preventScroll:true }); } });
}
function markBd(it, s){
  const bad = m => ({ ok:false, marks:[false], fix:`${m ? m + " " : ""}${s.why()}` }); if(s.mode === "scale") return markSc(it, s); if(s.mode === "tree") return markTr(it, s); if(s.mode === "chart") return markCh(it, s);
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
  card.querySelectorAll("input[data-mb]").forEach(inp => { const i = +inp.dataset.mb, f = s.F[i], sol = doneW(s) && s.sol; MMT_MATHBOX(inp, { row:sol ? null : s.rows[i], letters:f.letters || "x", noEq:!!f.noEq, root:!!f.root, pow:!!f.pow, or:!!f.or, also:f.also || "", change:(R, t) => { s.rows[i] = R; s.txt[i] = t; }, bad:BADK(f), enter:() => { if(isDone(s)) return next(); const j = s.txt.findIndex((t, k) => k > i && empty(t)); if(j > 0){ card.querySelector(`input[data-mb="${j}"]`).focus(); return; } check(); } });
    if(sol){ const a = MMT_MATHBOX.of(inp); a.E.R = MMT_MATHBOX.row([].concat(s.sol)[i], { letters:f.letters || "x", root:!!f.root, pow:!!f.pow, or:!!f.or, also:f.also || "" }); a.draw(); } });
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
   POWERS, as they are written and as they are read. A base is purple and
   an index is orange, everywhere.
     Hq("2^3 × 5")     the words on a page (the tools' own writer)
     rdT(text)         → { v what it is worth, T [[base, index]…] as typed }
                         for 2^3×3^2×5, or { err }
     IXB(o)            a maths box for powers and × only
   ===================================================================== */
const PXE = LND || MOF || HLD || ILD, { pwV, timesS, nS } = PXE, Hq = s => PXE.H(s), pwQ = (b, n) => Hq(`${b}^{${n}}`), xs = L => Hq(L.map(nS).join(" × ")), SG = s => `<span class="nw">${s}</span>`;
const pF = n => { const L = []; let m = n; for(let d = 2; d * d <= m; d++) while(m % d === 0){ L.push(d); m /= d; } if(m > 1) L.push(m); return L; }, isPr = n => n > 1 && pF(n).length === 1, xpo = n => { const O = []; pF(n).forEach(p => { const z = O[O.length - 1]; if(z && z[0] === p) z[1]++; else O.push([p, 1]); }); return O; };
const sumL = L => L.reduce((a, v) => a + v, 0), prdL = L => L.reduce((a, v) => a * v, 1), facsQ = n => { const L = []; for(let a = 1; a <= n; a++) if(n % a === 0) L.push(a); return L; }, prsQ = n => { const L = []; for(let a = 2; a * a <= n; a++) if(n % a === 0) L.push([a, n / a]); return L; }, digS = n => sumL([...String(n)].map(Number));
/* 72 → "2^3 × 3^2", and the same for the page */
const ixS = E => E.map(([p, e]) => e === 1 ? nS(p) : `${nS(p)}^${e > 9 ? `{${e}}` : e}`).join(" × "), IXH = n => Hq(ixS(typeof n === "number" ? xpo(n) : n)), IXT = n => xpo(n).map(([p, e]) => e === 1 ? String(p) : `${p}^(${e})`).join("×");
const NTH = ["", "", "twice", "three times", "four times", "five times", "six times", "seven times", "eight times", "nine times", "ten times"], tmsW = n => NTH[n] || `${n} times`, manyOf = (n, b) => n === 1 ? `one ${b}` : `${wordN(n)} ${b}s`, unitP = (b, n) => n === 1 ? nS(b) : `${nS(b)}^{${n}}`, whV = (b, n) => n > 6 ? `${Array(n).fill(0).map((z, i) => `<span class="nw eqn">${nS(b)}${i < n - 1 ? " ×" : ` = ${nS(pwV(b, n))}`}</span>`).join(" ")}` : `${Hq(timesS(b, n))} = ${nS(pwV(b, n))}`; /* a long one may break after a × */
/* the usual slips for b^n */
const slipP = (b, n) => { const v = pwV(b, n); return [[b * n, `That is ${b} × ${n}. But ${pwQ(b, n)} is ${manyOf(n, b)} <b>multiplied</b>: ${Hq(timesS(b, Math.min(n, 6)))}${n > 6 ? " and so on" : ""}.`], [b + n, `That is ${b} + ${n}. But ${pwQ(b, n)} is ${manyOf(n, b)} multiplied.`], n > 1 ? [v / b, `That is ${pwQ(b, n - 1)}. There is one more ${b} to multiply by.`] : null, [v * b, `That is ${pwQ(b, n + 1)}, one ${b} too many.`], b !== n ? [pwV(n, b), `That is ${pwQ(n, b)}. In ${pwQ(b, n)}, the ${b} is the number that is multiplied.`] : null].filter(z => z && z[0] !== v && isInt(z[0]) && Math.abs(z[0]) < 1e12); };
/* what the student typed: powers of whole numbers, multiplied */
function rdT(t){
  if(empty(t)) return { err:"empty" }; if(/☐/.test(t)) return { err:HOLE }; const S = String(t).replace(/[×·*]/g, "*").replace(/\s+/g, ""); if(/[+\-−=÷/.]/.test(S)) return { err:`Use numbers, × and powers only, such as ${Hq("7^2 × 11")}.` };
  const P = S.split("*"); if(P.some(z => !z)) return { err:"Something is missing next to a ×." }; const T = P.map(z => { const m = /^\(?(\d+)\)?(?:\^\(?(\d+)\)?)?$/.exec(z); return m ? [+m[1], m[2] == null ? 1 : +m[2]] : null; });
  if(T.some(z => !z)) return { err:"I can’t read that. Check the powers and the × signs." }; const v = prdL(T.map(([b, n]) => pwV(b, n))); return { v, T, own:P.length };
}
const IXB = o => Object.assign({ al:"In index form", letters:"", pow:true, also:"×", noEq:true, rd:rdT, keys:["^", "²", "×"], ask:"Type your answer first.", hint:"Type it, or use the keys. <b>^</b> goes up to the index, and → comes back down." }, o || {});
/* is it the product of its prime factors, in index form? */
const ixOK = N => ([A]) => {
  const { v, T } = A, W = nS(N); if(T.length === 1 && T[0][1] === 1 && v === N) return { nudge:`That is ${W} itself. Write it with prime numbers multiplied.` };
  const bad = T.find(([b]) => b > 1 && !isPr(b)); if(T.some(([b]) => b === 1)) return v === N ? { nudge:"Leave the 1 out. It isn’t prime, and it changes nothing." } : "1 isn’t a prime number, so it isn’t in the answer.";
  if(v !== N) return `That is worth ${nS(v)}, not ${W}.`; if(bad) return `${nS(bad[0])} isn’t prime: ${nS(bad[0])} = ${xs(pF(bad[0]))}.`;
  const B = T.map(z => z[0]); if(new Set(B).size < B.length) return { nudge:`That is ${W}. Now write each prime number once, with an index.` }; return true;
};
const lnM = (q, o) => Object.assign({ eng:"ln", view:VIEW.ln, mq:Object.assign({ l:"sweet" }, q) }, o || {}), moM = (q, o) => Object.assign({ eng:"mo", view:VIEW.mo, mq:Object.assign({ l:"sweet" }, q) }, o || {});
/* a power with a box for the base and a box for the index */
const PWBOX = (i, j) => `<span class="pwB">@${i}@<sup>@${j}@</sup></span>`;
/* numbers as cards */
const kLn = (i, t) => `<span class="kL"><b>${i + 1}.</b>&nbsp;${t}</span>`;
/* =====================================================================
   A FACTOR TREE BUILT ON THE SCREEN (bd tree). Click a number, then say
   how it breaks up: from a list of pairs (Sweet), or by typing two
   numbers (Mild). It is right when every number at the end of a branch is
   prime, whichever way it was broken up.
     TRN(v)            a tree that is one number: { v, id, c:null | [two trees] }
     trLay(T)          where everything goes: { N:[{ t, x (0 to 1), d }…], E:[[from, to]…], n, h }
     trSvg(T, o)       the tree as a still picture. o.q { id: words } numbers left out, o.big
     trAll(T)          the same tree, finished
   ===================================================================== */
const TRN = (v, id) => ({ v, id:id || "r", c:null }), trEnds = T => T.c ? T.c.flatMap(trEnds) : [T], trAt = (T, id) => T.id === id ? T : T.c ? trAt(T.c[0], id) || trAt(T.c[1], id) : null;
const trCut = (T, a) => { T.c = [TRN(a, T.id + "0"), TRN(T.v / a, T.id + "1")]; return T; }, trAll = (T, how) => { const t = { v:T.v, id:T.id, c:null }; if(T.c && T.c.every(z => z.v > 1)) t.c = T.c.map(z => trAll(z, how)); else if(!isPr(T.v) && T.v > 1){ const P = prsQ(T.v), p = how === "min" ? P[0] : P[P.length - 1]; t.c = p.map((z, i) => trAll(TRN(z, T.id + i), how)); } return t; };
function trLay(T){ let k = 0, h = 0; const N = [], E = [], go = (t, d) => { h = Math.max(h, d); let x; if(t.c){ const [a, b] = t.c.map(z => go(z, d + 1)); E.push([t, t.c[0]], [t, t.c[1]]); x = (a + b) / 2; } else x = k++ + .5; N.push({ t, x, d }); t._x = x; t._d = d; return x; }; go(T, 0); N.forEach(z => { z.x /= k; }); return { N, E, n:k, h }; }
const trCol = t => t.v === 1 ? "one" : isPr(t.v) ? "pr" : "co";
function trSvg(T, o){
  o = o || {}; const L = trLay(T), cw = 58, rh = 54, r = 19, W = Math.max(L.n * cw, 120), H_ = L.h * rh + 2 * r + 6, P = z => [z._x * cw + (W - L.n * cw) / 2, z._d * rh + r + 3];
  return `<svg class="trS" viewBox="0 0 ${W} ${H_}" style="max-width:${Math.round(W * (o.k || 1))}px" role="img" aria-label="${esc(o.al || `A factor tree for ${T.v}`)}">${L.E.map(([a, b]) => { const p = P(a), q = P(b); return `<path d="M${p[0]} ${p[1]}L${q[0]} ${q[1]}" stroke="#94a3b8" stroke-width="2.400"/>`; }).join("")}${L.N.map(({ t }) => { const [x, y] = P(t), q = o.q && o.q[t.id], e = !t.c, pr = isPr(t.v) && e && !q, tx = q || nS(t.v), fs = tx.length > 3 ? 13 : tx.length > 2 ? 16 : 19; return `<circle cx="${x}" cy="${y}" r="${r}" fill="${q ? "#fdf2f8" : pr ? "#ede9fe" : "#fff"}" stroke="${q ? "#db2777" : pr ? "#6d28d9" : "#475569"}" stroke-width="${pr || q ? 2.6 : 1.8}"${q ? ' stroke-dasharray="4 3"' : ""}/><text x="${x}" y="${y + fs * .35}" text-anchor="middle" font-size="${fs}" font-weight="700" fill="${q ? "#be185d" : "#0f172a"}" class="mtx">${tx}</text>`; }).join("")}</svg>`;
}
/* ---------- the tree on a card ---------- */
const trDone = s => doneW(s) ? trAll(s.T) : s.T;
function trBody(it, s){
  const done = isDone(s), T = trDone(s), L = trLay(T), rh = L.h > 3 ? 50 : 58, H_ = Math.max(1, L.h) * rh + 52, sel = !done && s.at ? trAt(T, s.at) : null;
  const nodes = L.N.map(({ t, x, d }) => { const c = trCol(t), bad = s.badT && s.badT.includes(t.id), y = d * rh + 26; return `<button type="button" class="trN ${done && !t.c ? c : ""}${t.c ? " up" : " end"}${sel && sel.id === t.id ? " sel" : ""}${bad ? " bad" : ""}${String(t.v).length > 3 ? " l4" : ""}" data-t="${t.id}" style="left:${(x * 100).toFixed(2)}%;top:${y}px"${done ? " disabled" : ""} aria-label="${t.v}${t.c ? `, broken into ${t.c[0].v} and ${t.c[1].v}. Click to undo` : ". Click to break it up"}" aria-pressed="${!!(sel && sel.id === t.id)}">${nS(t.v)}</button>`; }).join("");
  const lines = L.E.map(([a, b]) => `<line x1="${(a._x / L.n * 100).toFixed(2)}%" y1="${a._d * rh + 26}" x2="${(b._x / L.n * 100).toFixed(2)}%" y2="${b._d * rh + 26}"/>`).join("");
  let bar; if(done) bar = `<div class="trBar fin">${Hq(`${nS(T.v)} = ${ixS(xpo(T.v))}`)}</div>`;
  else if(!sel) bar = `<div class="trBar"><span>${T.c ? "Click a number to break it up. Stop when they are all prime." : `Click ${nS(T.v)} to start.`}</span></div>`;
  else if(sel.c) bar = `<div class="trBar"><span>${nS(sel.v)} is ${nS(sel.c[0].v)} × ${nS(sel.c[1].v)}.</span><button type="button" class="plotX" data-tu="${sel.id}">Undo this</button></div>`;
  else if(s.how === "pick") bar = `<div class="trBar"><span>${nS(sel.v)} =</span>${s.prs(sel.v).map(([a, b]) => `<button type="button" class="trP" data-tp="${a}">${a} × ${b}</button>`).join("")}</div>`;
  else bar = `<div class="trBar"><span>${nS(sel.v)} =</span><input class="cell ans trI" inputmode="numeric" maxlength="4" data-ti="0" aria-label="One number" autocomplete="off"><span>×</span><input class="cell ans trI" inputmode="numeric" maxlength="4" data-ti="1" aria-label="The other number" autocomplete="off"><button type="button" class="trP" data-tg="1">Break it</button></div>`;
  return `<div class="trB" style="height:${H_}px;--n:${L.n}"><svg aria-hidden="true">${lines}</svg>${nodes}</div>${bar}`;
}
const trHTML = (it, s) => `<div class="plotQ trQ${isDone(s) ? " done" : ""}" id="trQ">${trBody(it, s)}</div>`;
function bindTr(it, s){
  const box = $("trQ"), T = s.T, again = f => { box.innerHTML = trBody(it, s); wire(); const e = f && box.querySelector(f); if(e) e.focus({ preventScroll:true }); fitTree(box); };
  /* what to look at next: the first end that isn't prime */
  const cut = a => { const t = trAt(T, s.at); trCut(t, a); s.badT = null; s.at = null; setPrompt("", ""); again(`[data-t="${t.c[0].id}"]`); };
  const typed = () => { const [a, b] = [0, 1].map(i => box.querySelector(`[data-ti="${i}"]`)), t = trAt(T, s.at), x = +a.value, y = +b.value; if(!/^\d+$/.test(a.value.trim()) || !/^\d+$/.test(b.value.trim())){ setPrompt("Type a whole number in each box.", "warn"); return; } if(x * y !== t.v){ setPrompt(`${nS(x)} × ${nS(y)} = ${nS(x * y)}, not ${nS(t.v)}. Try again.`, "warn"); a.focus(); a.select(); return; } cut(x); };
  const wire = () => { box.querySelectorAll("[data-ti]").forEach(e => { e.addEventListener("keydown", v => { v.stopPropagation(); if(v.key === "Enter"){ v.preventDefault(); const o = box.querySelector(`[data-ti="${1 - +e.dataset.ti}"]`); if(!o.value.trim()) o.focus(); else typed(); } }); }); };
  box.addEventListener("click", e => {
    const n = e.target.closest("[data-t]"), p = e.target.closest("[data-tp]"), g = e.target.closest("[data-tg]"), u = e.target.closest("[data-tu]");
    if(n){ s.at = s.at === n.dataset.t ? null : n.dataset.t; const t = s.at && trAt(T, s.at); again(t && !t.c ? s.how === "pick" ? "[data-tp]" : '[data-ti="0"]' : `[data-t="${n.dataset.t}"]`); }
    else if(p) cut(+p.dataset.tp); else if(g) typed(); else if(u){ const t = trAt(T, u.dataset.tu); t.c = null; s.badT = null; again(s.how === "pick" ? "[data-tp]" : '[data-ti="0"]'); }
  });
  wire(); fitTree(box);
}
/* a wide tree on a narrow card: smaller circles */
function fitTree(box){ const b = box.querySelector(".trB"); if(!b) return; const w = b.clientWidth / +b.style.getPropertyValue("--n"); b.classList.toggle("tight", w < 50); b.classList.toggle("tighter", w < 40); }
function markTr(it, s){
  const E = trEnds(s.T); if(!s.T.c) return { invalid:`Click ${nS(s.T.v)}, and break it up first.` }; const one = E.find(t => t.v === 1), c = E.filter(t => t.v > 1 && !isPr(t.v)); s.at = null;
  if(one){ s.badT = E.filter(t => t.v === 1).map(t => t.id); return { ok:false, marks:[false], fix:`1 isn’t prime, and × 1 doesn’t break a number up. ${s.why()}` }; }
  if(c.length){ s.badT = c.map(t => t.id); const v = c[0].v, p = prsQ(v)[0]; return { ok:false, marks:[false], fix:`${nS(v)} isn’t prime: ${nS(v)} = ${p[0]} × ${p[1]}. ${s.why()}` }; }
  return { ok:true, marks:[true] };
}
/* =====================================================================
   POWERS AND INDEX NOTATION (pw) — the little number counts how many of
   the base are multiplied. From What Is the Little Number Doing? NESA dot
   points 1 to 4.
   ===================================================================== */
const gwM = (b, n, o) => pwV(b, n) <= 125 && n < 7 ? lnM({ tab:1, k:"gw", b, n, nt:1 }, o) : Object.assign({}, o);
const PWL = { sweet:[[2, 3], [3, 2], [4, 2], [2, 4], [3, 3], [5, 2], [4, 3]], mild:[[2, 5], [3, 4], [5, 3], [4, 3], [6, 2], [2, 4], [10, 2], [7, 2], [8, 2]], medium:[[5, 4], [4, 4], [6, 3], [2, 7], [9, 3], [7, 3], [8, 3], [3, 5], [2, 8]], spicy:[[2, 9], [3, 6], [6, 4], [11, 3], [12, 3], [4, 5], [5, 5]] };

/* ---------- index notation ---------- */
function pwFull(level){
  const [b, n] = pick([[4, 3], [5, 3], [3, 4], [5, 2], [2, 5], [2, 3], [6, 2], [4, 2]]), v = pwV(b, n); return CH(gwM(b, n, { cat:"pw-note", key:"full", start:"rd", stop:"rd", land:"g" + n, q:`What does ${pwQ(b, n)} mean?`, sig:b + "^" + n, why:() => `The little ${n} counts the ${b}s: ${manyOf(n, b)}, multiplied. ${pwQ(b, n)} = ${whV(b, n)}.` }),
    [[xs(Array(n).fill(b))], b * n !== v ? [Hq(`${b} × ${n}`), `That is ${manyOf(n, b)} <b>added</b>. Here they are multiplied.`] : null, [Hq(Array(n).fill(b).join(" + ")), "Those are added. In a power they are multiplied."], b !== n ? [xs(Array(b).fill(n)), `The large number, ${b}, is the one that is multiplied.`] : null, [xs(Array(n + 1).fill(b)), `The little ${n} says that there are ${wordN(n)} of them.`]], 3);
}
function pwWordQ(level){
  const [b, n] = pick(level === "sweet" ? [[7, 4], [9, 3], [5, 6], [8, 2], [6, 5]] : [[12, 4], [3, 10], [15, 2], [4, 7], [20, 3]]), v = whV(b, n);
  const R = [rowF("The base is", Fr_(b, [[n, `That is the index. The base is the number that is multiplied.`]])), rowF("The index is", Fr_(n, [[b, `That is the base. The index counts how many of them there are.`]]))];
  if(level !== "sweet") R.push(rowPick("Another word for the index is", [["exponent"], ["base", "The base is the number that is multiplied."], ["product", "A product is the answer when numbers are multiplied."]]));
  return FORMQ(lnM({ tab:1, k:"gw", b:2, n:3 }, { cat:"pw-word", key:"word", view:`${VIEW.ln} Another one`, start:"nm", stop:"wd", help:["nm"], land:"wd", q:`Look at ${pwQ(b, n)}.`, sig:"w" + b + n, why:() => `${b} is the base: it is the number that is multiplied. ${n} is the index: it counts how many ${b}s there are. The index is also called the power or the exponent.` }), R);
}
function pwWrite(level){
  if(level === "sweet"){ const [b, n] = pick([[7, 4], [6, 3], [9, 4], [5, 4], [8, 3], [3, 5]]); return CH(lnM({ tab:1, k:"gw", b:2, n:3 }, { cat:"pw-note", key:"write", view:`${VIEW.ln} Another one`, start:"g2", stop:"nm", help:["g2", "g3"], q:`Which one is ${xs(Array(n).fill(b))}?`, sig:"s" + b + n, why:() => `There are ${manyOf(n, b)}, multiplied, so the base is ${b} and the index is ${n}: ${pwQ(b, n)}.` }), [[pwQ(b, n)], [pwQ(n, b), `That is ${manyOf(b, n)} multiplied.`], [Hq(`${b} × ${n}`), `That is ${manyOf(n, b)} added.`], [pwQ(b, n - 1), `Count the ${b}s. The × signs aren’t what you count.`]], 4); }
  if(level === "mild"){ const [b, n] = pick([[7, 5], [6, 4], [10, 6], [5, 6], [8, 4], [11, 3], [4, 7]]); return NUMQ(lnM({ tab:1, k:"gw", b:3, n:3 }, { cat:"pw-note", key:"write", view:`${VIEW.ln} Another one`, start:"g2", stop:"nm", help:["g2", "g3"], calc:false, q:`Write ${xs(Array(n).fill(b))} as a power.`, sig:"s" + b + n, why:() => `The base is the number that is multiplied, ${b}. There are ${wordN(n)} of them, so the index is ${n}: ${pwQ(b, n)}.` }), [Fr_(b, [[n, `The base is the number that is multiplied. There are ${wordN(n)} of them.`]], { al:"The base", w:"sm" }), Fr_(n, [[n - 1, `That counts the × signs. Count the ${b}s.`], [b, `The index counts how many ${b}s there are.`]], { al:"The index", w:"sm" })], PWBOX(0, 1)); }
  const [L, E] = until(() => { const P = shuffle(level === "medium" ? [2, 3, 5, 7] : [2, 3, 5, 7, 11]).slice(0, level === "medium" ? 2 : pick([2, 3])).sort((a, b) => a - b), E = P.map(p => [p, rnd(1, 4)]), L = E.flatMap(([p, e]) => Array(e).fill(p)); return [L, E]; }, ([L, E]) => L.length > 3 && L.length < 7 && E.filter(z => z[1] > 1).length > 1) || [[2, 2, 5, 5, 5], [[2, 2], [5, 3]]];
  const M = level === "medium" ? L : until(() => shuffle(L), z => z.join() !== L.join(), 50) || L, N = prdL(L), one = E.find(z => z[1] === 1);
  return MBQ({ cat:"pw-note", key:"write", q:`Write this in index notation. <span class="wds eqD">${M.map((v, i) => `<span class="nw eqn">${nS(v)}${i < M.length - 1 ? " ×" : ""}</span>`).join(" ")}</span>`, sig:"m" + M.join(""), why:() => `${E.map(([p, e]) => `${cap(manyOf(e, p))}`).join(", ").replace(/, ([^,]*)$/, " and $1").replace(/ and (.)/, (m, c) => " and " + c.toLowerCase())}: ${IXH(E)}.` }, [IXB()], "@0@", ([A]) => {
    const { v, T } = A, ok = E.length === T.length && E.every(([p, e]) => T.some(z => z[0] === p && z[1] === e)); if(ok) return true; if(v === N && T.length > E.length) return { nudge:"That is worth the same. Now write each base once, with an index." }; if(v === N) return `That is worth the same, but keep the bases as they are: ${E.map(z => z[0]).join(", ").replace(/, ([^,]*)$/, " and $1")}.`;
    const k = E.find(([p, e]) => { const z = T.find(q => q[0] === p); return !z || z[1] !== e; }); return k ? T.some(z => z[0] === k[0]) ? `Count the ${k[0]}s again. There ${k[1] === 1 ? "is" : "are"} ${wordN(k[1])}.` : `There is a ${k[0]} in it too.` : ""; }, { sol:E.map(([p, e]) => e === 1 ? String(p) : `${p}^(${e})`).join("×"), one });
}
/* every card that is worth the same */
function pwMany(level){
  const [b, n] = pick(level === "mild" ? [[3, 4], [2, 4], [5, 3], [2, 5]] : [[3, 4], [2, 6], [5, 4], [4, 3], [10, 4]]), v = pwV(b, n), sq = n % 2 === 0 && level !== "mild" ? [Hq(`${b * b}^${n / 2}`), `${Hq(`${b * b}^${n / 2}`)} = ${nS(v)}`] : null;
  const G = [[xs(Array(n).fill(b))], [nS(v)], [Hq(`${unitP(b, n - 1)} × ${b}`)], sq].filter(Boolean).map(z => ({ h:z[0], ok:true })), W = [[Hq(`${b} × ${n}`), `${Hq(`${b} × ${n}`)} is ${b * n}.`], b !== n && pwV(n, b) !== v ? [pwQ(n, b), `${pwQ(n, b)} is ${nS(pwV(n, b))}, not ${nS(v)}.`] : null, [Hq(Array(n).fill(b).join(" + ")), `Those are added. They come to ${b * n}.`]].filter(Boolean).map(z => ({ h:z[0], ok:false, why:z[1] }));
  const L = shuffle(shuffle(G).slice(0, 3).concat(shuffle(W).slice(0, 2)));
  return BDQ(gwM(b, n, { cat:"pw-note", key:"many", start:"rd", stop:"rd", land:"g" + n, q:`Choose every card that is worth the same as ${pwQ(b, n)}.`, sig:"y" + b + n, why:() => `${pwQ(b, n)} = ${whV(b, n)}${sq && L.some(z => z.h === sq[0]) ? `, and ${sq[1]} as well` : ""}. But ${b} × ${n} is ${manyOf(n, b)} added.` }), { mode:"many", L });
}

/* ---------- what it is worth ---------- */
function pwVal(level){
  const [b, n] = pick(PWL[level]), v = pwV(b, n), calc = level === "medium" && v > 500 || level === "spicy";
  return NUMQ(gwM(b, n, { cat:"pw-val", key:"val", start:"rd", stop:"g" + n, help:["rd"].concat(upTo(n - 2).map(i => "g" + (i + 2))), land:"g" + n, calc, keys:calc ? `${b}^${n}=` : null, q:`What is ${pwQ(b, n)}?`, sig:"v" + b + n, why:() => `${pwQ(b, n)} = ${whV(b, n)}.` }), [Fr_(v, slipP(b, n))]);
}
function pwNext(level){
  if(level === "spicy"){ const [b, n] = pick([[2, 10], [3, 6], [2, 8], [5, 4]]), v = pwV(b, n); return FORMQ({ cat:"pw-next", key:"next", q:`${Hq(`${b}^{${n}} = ${nS(v)}`)}. Use it to find these.`, sig:"n" + b + n, why:() => `One more on the index multiplies by ${b}, and one less divides by ${b}. So ${Hq(`${nS(v)} × ${b} × ${b} = ${nS(v * b * b)}`)}, and ${Hq(`${nS(v)} ÷ ${b} = ${nS(v / b)}`)}.` }, [rowF(`${pwQ(b, n + 2)} =`, Fr_(v * b * b, [[v + 2, "The index goes up by 2. The number is multiplied."], [v * 2 * b, `Multiply by ${b}, and then by ${b} again.`], [v * b, `That is ${pwQ(b, n + 1)}.`], [v + 2 * b, `Each step multiplies by ${b}. Nothing is added.`]])), rowF(`${pwQ(b, n - 1)} =`, Fr_(v / b, [[v - b, `One less on the index divides by ${b}.`], [v - 1, `One less on the index divides by ${b}.`]]))]); }
  if(level === "medium"){ const [b, n] = pick([[5, 4], [3, 5], [10, 3], [4, 3], [2, 6]]); return NUMQ({ cat:"pw-next", key:"next", calc:false, q:`How many times as large as ${pwQ(b, n)} is ${pwQ(b, n + 2)}?`, sig:"t" + b + n, why:() => `${pwQ(b, n + 2)} has two more ${b}s multiplied, so it is ${Hq(`${b} × ${b} = ${b * b}`)} times as large.` }, [Fr_(b * b, [[2, "The index is 2 more. That means two more numbers to multiply by."], [2 * b, `Two more ${b}s are multiplied: ${b} × ${b}.`], [b, `That is one more ${b}. The index goes up by 2.`]])]); }
  const dn = level === "mild" && half(), [b, n] = pick(level === "sweet" ? [[2, 4], [3, 3], [2, 5], [4, 2], [5, 2], [2, 3]] : [[3, 4], [2, 6], [5, 3], [4, 3], [10, 4], [2, 7]]), v = pwV(b, n), a = dn ? v / b : v * b, k = dn ? n - 1 : n + 1;
  return NUMQ(gwM(b, Math.min(n, 3), { cat:"pw-next", key:"next", start:"nx", stop:"nx", calc:false, view:VIEW.ln, q:`${Hq(`${b}^${n} = ${nS(v)}`)}. What is ${pwQ(b, k)}?`, sig:"x" + b + k, why:() => dn ? `One less on the index means one ${b} fewer to multiply by, so divide by ${b}: ${Hq(`${nS(v)} ÷ ${b} = ${nS(a)}`)}.` : `One more on the index means one more ${b} to multiply by: ${Hq(`${nS(v)} × ${b} = ${nS(a)}`)}.` }), [Fr_(a, dn ? [[v - b, `That takes ${b} away. One less on the index divides by ${b}.`], [v - 1, `The index is 1 less. The number is divided by ${b}.`], [v * b, `That is ${pwQ(b, n + 1)}. The index went down.`]] : [[v + b, `That adds ${b}. One more ${b} is <b>multiplied</b>.`], [v + 1, `The index is 1 more. The number is multiplied by ${b}.`], [v * 2, `That doubles it. Multiply by the base, ${b}.`]])]);
}
function pwShape(level){
  const T = (r, c, m) => `<svg class="grdS" viewBox="0 0 ${m * 14 + 2} ${m * 14 + 2}" aria-hidden="true">${upTo(r).flatMap(i => upTo(c).map(j => `<rect x="${j * 14 + 2 + (m - c) * 7}" y="${i * 14 + 2 + (m - r) * 7}" width="12" height="12" rx="2" fill="#c7d2fe" stroke="#4338ca" stroke-width="1.200"/>`)).join("")}</svg>`;
  if(level === "sweet"){ const b = rnd(3, 5); return MC(lnM({ tab:2, k:"st", b:b === 3 ? 4 : 3 }, { cat:"pw-shape", key:"shape", gph:true, view:`${VIEW.ln} With ${b === 3 ? 4 : 3}`, start:"sq", stop:"ns", help:["sq"], land:"ws", q:`Which picture shows ${pwQ(b, 2)}, <b>${b} squared</b>?`, sig:"sh" + b, why:() => `${pwQ(b, 2)} = ${Hq(`${b} × ${b}`)}: ${b} rows of ${b}. They make a square, and that is why we say “squared”.`, ...optsD([[{ svg:T(b, b, b), name:`${b} rows of ${b} tiles` }], [{ svg:T(2, b, b), name:`2 rows of ${b} tiles` }, `That is ${b} × 2. But ${pwQ(b, 2)} is ${b} × ${b}.`], [{ svg:T(1, b, b), name:`one row of ${b} tiles` }, `That is one row of ${b}. But ${pwQ(b, 2)} is ${b} of those rows.`]]) })); }
  const b = pick([3, 4, 5, 6, 10]), c = pick([2, 3, 4, 5].filter(z => z !== b)), o = lnM({ tab:2, k:"pk", b:b === 4 ? 5 : 4 }, { cat:"pw-shape", key:"shape", view:`${VIEW.ln} With ${b === 4 ? 5 : 4}`, start:"p1", stop:"n2", help:["p1", "n1", "p2"], land:"n2" });
  return FORMQ(Object.assign(o, { q:"Squares and cubes.", sig:"sc" + b + c, why:() => `Squared means an index of 2: ${Hq(`${b}^2 = ${b} × ${b} = ${b * b}`)}. Cubed means an index of 3: ${Hq(`${c}^3 = ${c} × ${c} × ${c} = ${c * c * c}`)}.` }), [rowF(`${b} squared is`, Fr_(b * b, slipP(b, 2))), rowF(`${c} cubed is`, Fr_(c * c * c, slipP(c, 3)))]);
}

/* ---------- powers of 10 ---------- */
const TENW = { 2:"one hundred", 3:"one thousand", 4:"ten thousand", 5:"one hundred thousand", 6:"one million" };
function pwTen(level){
  if(level === "sweet"){ const n = pick([3, 4]), v = pwV(10, n); return NUMQ(lnM({ tab:3, k:"ten", n:3 }, { cat:"pw-ten", key:"ten", start:"t2", stop:n === 3 ? "t3" : "no", help:n === 3 ? ["t2"] : ["t2", "t3", "ix", "wy", "t5"], calc:false, q:`What is ${pwQ(10, n)}?`, sig:"t" + n, why:() => `${Hq(timesS(10, n))} = ${nS(v)}. Each × 10 puts one more 0 on the end, so there are ${wordN(n)} zeros.` }), [Fr_(v, [[10 * n, `That is 10 × ${n}. But ${pwQ(10, n)} is ${manyOf(n, 10)} multiplied.`], [v / 10, `That is ${pwQ(10, n - 1)}.`], [v * 10, `That is ${pwQ(10, n + 1)}.`], [pwV(n, 10), "The base is 10."]])]); }
  if(level === "mild"){ const n = pick([2, 3, 4, 5, 6]), v = pwV(10, n); return NUMQ(lnM({ tab:3, k:"nm", n:n === 6 ? 5 : 6 }, { cat:"pw-ten", key:"ten", view:`${VIEW.ln} Another one`, start:"z1", stop:"z1", land:"tm", calc:false, q:`Write <b>${TENW[n]}</b> as a power of 10.`, sig:"u" + n, why:() => `${cap(TENW[n])} is ${nS(v)}: a 1 and ${wordN(n)} zeros. So it is ${wordN(n)} 10s multiplied, ${pwQ(10, n)}.` }), [Fr_(n, [[n + 1, `Count the zeros in ${nS(v)}, not all of the digits.`], [n - 1, `Count the zeros in ${nS(v)} again.`]], { al:"The index", w:"sm" })], `<span class="pwB"><span class="pB ansW">10</span><sup>@0@</sup></span>`); }
  return pwTenA(level);
}
function pwTenA(level){
  if(level === "spicy"){ const [a, n] = pick([[2, 3], [3, 3], [4, 2], [5, 3], [3, 2], [2, 4]]), v = pwV(a * 10, n), p = pwV(a, n); return NUMQ({ cat:"pw-ten", key:"tenA", calc:false, q:`What is ${pwQ(a * 10, n)}? Think of ${a * 10} as ${a} × 10.`, sig:"p" + a + n, why:() => `${pwQ(a * 10, n)} is ${xs(Array(n).fill(a * 10))}. The ${a}s give ${Hq(`${a}^${n} = ${p}`)}, and the 10s give ${Hq(`10^${n} = ${nS(pwV(10, n))}`)}. That is ${nS(v)}.` }, [Fr_(v, [[p * 10, `The index belongs to all of ${a * 10}, so there are ${wordN(n)} 10s as well.`], [a * pwV(10, n), `The index belongs to the ${a} as well: ${Hq(`${a}^${n}`)} is ${p}.`], [a * 10 * n, `That is ${a * 10} × ${n}.`], [v / 10, "Count the zeros again."], [v * 10, "Count the zeros again."]])]); }
  const a = rnd(2, 9), n = rnd(3, 5), v = a * pwV(10, n), bk = half(.45); if(bk) return NUMQ({ cat:"pw-ten", key:"tenA", calc:false, q:`${nS(v)} = ${a} × a power of 10. What is the index?`, sig:"q" + a + n, why:() => `${nS(v)} is ${a} lots of ${nS(v / a)}, and ${Hq(`${nS(v / a)} = 10^${n}`)}.` }, [Fr_(n, [[n + 1, `Count the zeros in ${nS(v)}.`], [n - 1, `Count the zeros in ${nS(v)}.`]], { al:"The index", w:"sm" })], `<span class="ansW">${a} ×</span> <span class="pwB"><span class="pB ansW">10</span><sup>@0@</sup></span>`);
  return NUMQ(lnM({ tab:3, k:"ax", a, n }, { cat:"pw-ten", key:"tenA", after:true, land:"va", calc:false, q:`What is ${Hq(`${a} × 10^${n}`)}?`, sig:"r" + a + n, why:() => `The index belongs only to the 10. So ${Hq(`10^${n} = ${nS(pwV(10, n))}`)}, and ${a} lots of it is ${nS(v)}.` }), [Fr_(v, [[a * 10 * n, `${pwQ(10, n)} is ${manyOf(n, 10)} multiplied, not 10 × ${n}.`], [pwV(a * 10, n), `That is ${pwQ(a * 10, n)}. The index belongs only to the 10.`], [v / 10, "Count the zeros again."], [v * 10, "Count the zeros again."], [pwV(10, n) + a, `The ${a} is multiplied, not added.`]])]);
}

/* ---------- what does the index belong to? ---------- */
function pwOrd(level){
  if(level === "sweet"){ const [a, n] = pick([[2, 3], [2, 4], [2, 5], [3, 4], [3, 5], [3, 2], [4, 3]]), v = a * n * n; return NUMQ(lnM({ tab:4, k:"tm", a:a > 3 ? 3 : a, n:Math.max(3, n) }, { mq:a > 3 || n < 3 ? null : { tab:4, l:"sweet", k:"tm", a, n }, cat:"pw-ord", key:"ord", start:"ow", stop:"ex", help:["ow"], land:"va", calc:false, q:`What is ${Hq(`${a} × ${n}^2`)}?`, sig:"o" + a + n, why:() => `The 2 belongs only to the ${n}, so square first: ${Hq(`${n}^2 = ${n * n}`)}. Then ${a} × ${n * n} = ${v}.` }), [Fr_(v, [[(a * n) ** 2, `That multiplies first, then squares. The index belongs only to the ${n}.`], [a * n * 2, `${pwQ(n, 2)} is ${n} × ${n}, not ${n} × 2.`], [a + n * n, `The ${a} is multiplied, not added.`]])]); }
  if(level === "mild"){ const pl = half(.55), n = rnd(3, 5), c = pl ? pick([2, 3, 4, 6, 7].filter(z => z !== n)) : n * n + rnd(1, 9), v = pl ? c + n * n : c - n * n, mm = pl ? { tab:4, l:"mild", k:"pl", c, n } : n < 5 && c - n * n < 7 ? { tab:4, l:"mild", k:"mi", c, n } : null; return NUMQ(Object.assign({ cat:"pw-ord", key:"ord", start:"ow", stop:"fi", help:["ow"], land:"va", calc:false, q:`What is ${Hq(`${c} ${pl ? "+" : "−"} ${n}^2`)}?`, sig:"o" + c + n + pl, why:() => `Powers come before ${pl ? "adding" : "subtracting"}. ${Hq(`${n}^2 = ${n * n}`)}, and ${c} ${pl ? "+" : "−"} ${n * n} = ${v}.` }, mm ? { eng:"ln", view:VIEW.ln, mq:mm } : {}), [Fr_(v, [[(pl ? c + n : c - n) ** 2, `That ${pl ? "adds" : "subtracts"} first. The 2 belongs only to the ${n}.`], [pl ? c + 2 * n : c - 2 * n, `${pwQ(n, 2)} is ${n} × ${n}, not ${n} × 2.`]])]); }
  if(level === "medium"){ const q = until(() => ({ c:rnd(2, 40), a:rnd(2, 4), n:rnd(3, 5), o:pick(["+", "-"]) }), q => (q.o === "+" ? q.c < 10 && q.c !== q.n && q.c !== q.a : q.c > q.a * q.n * q.n) && q.a !== q.n) || { c:5, a:2, n:3, o:"+" }, s = q.n * q.n, p = q.o === "+", v = p ? q.c + q.a * s : q.c - q.a * s, sg = p ? "+" : "−";
    return NUMQ(lnM({ tab:4, l:"med", k:"mix", c:q.c, a:q.a, n:q.n, o:q.o }, { cat:"pw-ord", key:"ord", start:"f1", stop:"f2", help:["f1"], land:"va", calc:false, q:`What is ${Hq(`${q.c} ${sg} ${q.a} × ${q.n}^2`)}?`, sig:"o" + JSON.stringify(q), why:() => `The power first: ${Hq(`${q.n}^2 = ${s}`)}. Then multiply: ${q.a} × ${s} = ${q.a * s}. Then ${p ? "add" : "subtract"}: ${q.c} ${sg} ${q.a * s} = ${v}.` }), [Fr_(v, [[p ? (q.c + q.a) * s : (q.c - q.a) * s, `That ${p ? "adds" : "subtracts"} too soon. Multiply before you ${p ? "add" : "subtract"}.`], [p ? q.c + (q.a * q.n) ** 2 : q.c - (q.a * q.n) ** 2, `The index belongs only to the ${q.n}. Square before you multiply.`], [p ? q.c + q.a * q.n * 2 : q.c - q.a * q.n * 2, `${pwQ(q.n, 2)} is ${q.n} × ${q.n}, not ${q.n} × 2.`]])]); }
  const Z = pick([() => { const a = rnd(5, 9), b = rnd(1, 3), c = rnd(2, 5), d = a - b; return [`(${a} − ${b})^2 × ${c}`, d * d * c, `The brackets first: ${a} − ${b} = ${d}. Then the power: ${Hq(`${d}^2 = ${d * d}`)}. Then ${d * d} × ${c} = ${d * d * c}.`, [[(d * c) ** 2, "The index comes before the ×."], [(a * a - b * b) * c, "Work out the brackets before you square."], [d * 2 * c, `${pwQ(d, 2)} is ${d} × ${d}.`]]]; },
    () => { const [a, b] = pick([[2, 3], [3, 2], [2, 4], [4, 2], [2, 5]]), x = a ** 3, y = b ** 2; return [`${a}^3 + ${b}^2`, x + y, `Each power first: ${Hq(`${a}^3 = ${x}`)} and ${Hq(`${b}^2 = ${y}`)}. Then ${x} + ${y} = ${x + y}.`, [[(a + b) ** 3, "Don’t add the bases. Work out each power first."], [(a + b) ** 5, "Don’t add the bases. Work out each power first."], [a * 3 + b * 2, "An index isn’t a number to multiply by."], [x * y, "The powers are added."]]]; },
    () => { const n = pick([2, 3, 4]), k = pick([3, 5, 2]), t = n ** 3 * k; return [`${t} ÷ ${n}^3`, k, `The power first: ${Hq(`${n}^3 = ${n ** 3}`)}. Then ${t} ÷ ${n ** 3} = ${k}.`, [[(t / n) ** 3, "The index comes before the ÷."], [t / (n * 3), `${pwQ(n, 3)} is ${xs([n, n, n])}, not ${n} × 3.`]]]; },
    () => { const a = pick([10, 12, 9]), b = pick([2, 3]), c = pick([2, 3]), v = a * a - b * c ** 2; return [`${a}^2 − ${b} × ${c}^2`, v, `The powers first: ${a * a} and ${c * c}. Then multiply: ${b} × ${c * c} = ${b * c * c}. Then ${a * a} − ${b * c * c} = ${v}.`, [[(a * a - b) * c * c, "Multiply before you subtract."], [a * a - (b * c) ** 2, `The index belongs only to the ${c}.`]]]; }])();
  return NUMQ({ cat:"pw-ord", key:"ord", calc:false, q:`What is ${Hq(Z[0])}?`, sig:"z" + Z[0], why:() => Z[2] }, [Fr_(Z[1], Z[3])]);
}
function pwBr(level){
  const { c, a, n } = until(() => ({ c:rnd(2, 6), a:rnd(2, 3), n:rnd(3, 4) }), q => new Set(LND.putV(q)).size === 4 && Math.max(...LND.putV(q)) <= 400 && new Set([q.c, q.a, q.n]).size === 3) || { c:5, a:2, n:3 }, V = LND.putV({ c, a, n }), F4 = [`${c} + ${a} × ${n}^2`, `(${c} + ${a}) × ${n}^2`, `${c} + (${a} × ${n})^2`, `(${c} + ${a} × ${n})^2`], i = rnd(1, 3), w = k => `${Hq(F4[k])} = ${V[k]}.`;
  return CH(lnM({ tab:4, l:"spicy", k:"put", c, a, n }, { cat:"pw-ord", key:"br", after:true, land:"nc", q:`Which one is worth <b>${V[i]}</b>?`, sig:"b" + c + a + n + i, why:() => `${i === 1 ? `The brackets first: ${c} + ${a} = ${c + a}. Then ${Hq(`${n}^2 = ${n * n}`)}, and ${c + a} × ${n * n} = ${V[1]}` : i === 2 ? `The brackets first: ${a} × ${n} = ${a * n}. Then ${Hq(`${a * n}^2 = ${(a * n) ** 2}`)}, and ${c} + ${(a * n) ** 2} = ${V[2]}` : `Everything in the brackets first: ${c} + ${a} × ${n} = ${c + a * n}. Then ${Hq(`${c + a * n}^2 = ${V[3]}`)}`}.` }), [[Hq(F4[i])], ...[0, 1, 2, 3].filter(k => k !== i).map(k => [Hq(F4[k]), w(k)])], 4);
}

/* ---------- which is larger, and what is missing ---------- */
function pwCmp(level){
  const P = pick(level === "sweet" ? [[2, 3, 3, 2], [2, 4, 4, 2], [2, 5, 5, 2]] : [[3, 4, 4, 3], [2, 6, 6, 2], [2, 5, 3, 3], [2, 4, 4, 2], [7, 2, 2, 6], [3, 3, 5, 2]]), sw = half(), a = sw ? [P[2], P[3]] : [P[0], P[1]], c = sw ? [P[0], P[1]] : [P[2], P[3]], x = pwV(...a), y = pwV(...c), g = x > y ? 0 : x < y ? 1 : 2, nm = [pwQ(...a), pwQ(...c), "They are the same"], w = `${Hq(`${a[0]}^${a[1]} = ${x}`)}, and ${Hq(`${c[0]}^${c[1]} = ${y}`)}.`;
  return MC(lnM({ tab:1, l:"med", k:"cmp", a, c }, { cat:"pw-cmp", key:"cmp", keep:true, right:g, opts:nm, whys:nm.map((z, i) => i === g ? null : w), start:"wa", stop:"va", help:["wa"], land:"who", q:`Which is larger, ${nm[0]} or ${nm[1]}?`, sig:"c" + P.join("") + sw, why:() => `${pwQ(...a)} = ${whV(...a)}, and ${pwQ(...c)} = ${whV(...c)}. ${g === 2 ? "They are the same." : `So ${nm[g]} is larger.`}` }));
}
function pwOrder(level){
  const L = until(() => shuffle(level === "medium" ? [[2, 5], [3, 3], [5, 2], [2, 6], [3, 4], [4, 3], [7, 2], [10, 2], [2, 7], [6, 2], [2, 3], [3, 2]] : [[2, 8], [3, 5], [6, 3], [5, 3], [2, 7], [11, 2], [10, 3], [2, 10], [3, 6], [4, 5], [5, 4], [12, 2]]).slice(0, 4), L => new Set(L.map(z => pwV(...z))).size === 4) || [[2, 5], [3, 3], [5, 2], [10, 2]];
  return BDQ({ cat:"pw-cmp", key:"order", q:"Put these in order, smallest first.", sig:"or" + L.join("|"), why:() => `${L.slice().sort((a, b) => pwV(...a) - pwV(...b)).map(z => Hq(`${z[0]}^${z[1]} = ${nS(pwV(...z))}`)).join(", ")}.` }, { mode:"ord", ends:["smallest", "largest"], L:L.map(z => ({ h:pwQ(...z), v:pwV(...z) })), whyO:(a, b) => `Check ${a.h} and ${b.h}.` });
}
function pwMiss(level){
  const [b, n] = pick(level === "medium" ? [[2, 5], [3, 4], [2, 6], [5, 3], [10, 5]] : [[3, 5], [2, 8], [4, 4], [6, 3], [5, 4]]), [c, m] = pick(level === "medium" ? [[5, 3], [4, 3], [7, 2], [9, 2], [10, 3]] : [[10, 4], [3, 4], [6, 3], [2, 5], [8, 3]].filter(z => z[0] !== b)), N = [[4, 3], [5, 3], [3, 3], [7, 2], [9, 2]].filter(z => z[0] !== c), [d, e] = pick(N), v = pwV(b, n), w = pwV(c, m);
  return FORMQ(lnM({ tab:1, l:"spicy", k:"mis", b:d, n:e, z:"b" }, { cat:"pw-miss", key:"miss", view:`${VIEW.ln} Another one`, start:"m1", stop:"last", land:"m3", q:"Find each missing number.", sig:"i" + b + n + c + m, why:() => `${whV(b, n)}, so the index is ${n}. For the second one, ${whV(c, m)}, so the base is ${c}.` }), [rowF(`${Hq(`${b}^? = ${nS(v)}`)}. The index is`, Fr_(n, [[v / b, `${b} × ${nS(v / b)} = ${nS(v)}, but the index counts how many ${b}s are multiplied.`], [n - 1, `${Hq(`${b}^${n - 1} = ${nS(v / b)}`)}. One more.`], [n + 1, `${Hq(`${b}^${n + 1} = ${nS(v * b)}`)}. One too many.`]])), rowF(`${Hq(`?^${m} = ${nS(w)}`)}. The base is`, Fr_(c, [[w % m ? NaN : w / m, `${nS(w / m)} × ${m} = ${nS(w)}, but you need ${wordN(m)} equal numbers <b>multiplied</b>.`], [c + 1, `${Hq(`${c + 1}^${m} = ${nS(pwV(c + 1, m))}`)}. That is too large.`], [c - 1, `${Hq(`${c - 1}^${m} = ${nS(pwV(c - 1, m))}`)}. That is too small.`]]))]);
}

/* ---------- make one, and explain one ---------- */
function pwMake(level){
  const [v, S1, S2] = pick([[64, [2, 6], [8, 2]], [81, [3, 4], [9, 2]], [16, [2, 4], [4, 2]], [256, [2, 8], [16, 2]], [625, [5, 4], [25, 2]], [729, [3, 6], [9, 3]]]), rd = t => { const r = rdT(t); return r.err ? r : r.T.length > 1 ? { err:"Use one base and one index in each box." } : r; };
  return MBQ({ cat:"pw-make", key:"make", q:`Write <b>${v}</b> as a power in <b>two</b> different ways. Each index must be 2 or more.`, sig:"k" + v, why:() => { const [b, n] = S1, [c, m] = S2, k = n / m; return `${pwQ(b, n)} = ${nS(v)}. Join the ${b}s in groups of ${k}, and each group is ${c}, so ${pwQ(c, m)} = ${nS(v)} too.`; } }, [IXB({ al:"One way", sm:true, rd }), IXB({ al:"Another way", sm:true, rd })], `@0@ <span class="ansW">and</span> @1@`, V => {
    const Z = V.map(z => z.T[0]), ok = V.map(z => z.v === v); if(Z.some(z => z[1] < 2)) return { nudge:"Each index must be 2 or more." }; const i = ok.indexOf(false); if(i >= 0) return { marks:ok, say:`${pwQ(...Z[i])} is ${nS(V[i].v)}, not ${nS(v)}.` }; return Z[0][0] === Z[1][0] ? { nudge:"Those are the same. Try a different base." } : true; }, { sol:[`${S1[0]}^(${S1[1]})`, `${S2[0]}^(${S2[1]})`] });
}
const ASNP = [
  ["The square of a whole number is larger than the number.", "s", `${Hq("5^2 = 25")} is larger than 5, but ${Hq("1^2 = 1")} isn’t larger than 1.`], ["Swapping the base and the index gives the same answer.", "s", `${Hq("2^4")} and ${Hq("4^2")} are both 16, but ${Hq("2^3 = 8")} and ${Hq("3^2 = 9")}.`], ["Squaring a number gives the same answer as doubling it.", "s", `It does for 2: ${Hq("2^2 = 4")}. It doesn’t for 3: ${Hq("3^2 = 9")}, and 3 × 2 = 6.`],
  ["An odd number to the power of 3 is odd.", "a", "Odd × odd × odd is always odd."], ["The cube of a whole number that is more than 1 is larger than its square.", "a", `There is one more of the number to multiply by: ${Hq("4^3 = 64")}, and ${Hq("4^2 = 16")}.`], [`A power of 10, such as ${Hq("10^3")}, has the same number of zeros as its index.`, "a", "Each × 10 puts one more 0 on the end."],
  [`A power of 2, such as ${Hq("2^5")}, is odd.`, "n", "Every one of them is 2 × something, so it is even."], ["The index is the number that is multiplied.", "n", "The base is multiplied. The index counts how many of them there are."], [`A power of 5, such as ${Hq("5^3")}, ends in 0.`, "n", "They all end in 5: 5, 25, 125, 625."]];
const pwAsn = level => asnQ({ cat:"pw-asn", key:"asn", q:"Is each one always, sometimes or never true?" }, ASNP, 3);
const MISP = {
  mul:l => { const [b, n] = pick([[2, 3], [5, 2], [3, 4], [4, 3], [2, 5]]); return { q:`${pwQ(b, n)} is ${b * n}.`, w:`${pwQ(b, n)} = ${whV(b, n)}.`, L:[[`The base was multiplied by the index`], [`The numbers were added`, `${b} + ${n} is ${b + n}.`], [`The base and the index were swapped`, `${pwQ(n, b)} is ${nS(pwV(n, b))}.`]], o:{ sig:"mul" + b + n } }; },
  swap:l => { const [b, n] = pick([[3, 5], [2, 4], [5, 3], [4, 2], [7, 3]].filter(z => pwV(...z) !== pwV(z[1], z[0]))); return { q:`${pwQ(b, n)} means ${xs(Array(b).fill(n))}.`, w:`The base, ${b}, is the number that is multiplied: ${xs(Array(n).fill(b))}.`, L:[["The base and the index were swapped"], ["The base was multiplied by the index", `That would be ${b} × ${n}.`], [`There should be ${wordN(n + 1)} of them`, `The index is ${n}, so there are ${wordN(n)}.`]], o:{ sig:"sw" + b + n } }; },
  first:l => { const [a, n] = pick([[2, 3], [2, 5], [3, 4], [4, 5]]); return { q:`${Hq(`${a} × ${n}^2`)} is ${(a * n) ** 2}.`, w:`${Hq(`${n}^2 = ${n * n}`)}, and ${a} × ${n * n} = ${a * n * n}.`, L:[[`${a} × ${n} was worked out before squaring`], [`${n} was doubled instead of squared`, `That would be ${a} × ${n * 2} = ${a * n * 2}.`], [`The ${a} was added`, `That would be ${a} + ${n * n} = ${a + n * n}.`]], o:{ sig:"fi" + a + n } }; },
  add:l => { const [c, n] = pick([[5, 2], [4, 3], [6, 4], [2, 5]]); return { q:`${Hq(`${c} + ${n}^2`)} is ${(c + n) ** 2}.`, w:`The power comes first: ${Hq(`${n}^2 = ${n * n}`)}, and ${c} + ${n * n} = ${c + n * n}.`, L:[["The numbers were added before squaring"], [`${n} was doubled instead of squared`, `That would be ${c} + ${2 * n} = ${c + 2 * n}.`], ["Both numbers were squared, then added", `That would be ${c * c} + ${n * n} = ${c * c + n * n}.`]], o:{ sig:"ad" + c + n } }; },
  ten:l => { const n = pick([4, 5, 6]); return { q:`${pwQ(10, n)} is ${10 * n}.`, w:`${pwQ(10, n)} is ${manyOf(n, 10)} multiplied: ${nS(pwV(10, n))}.`, L:[[`10 was multiplied by ${n}`], ["One zero is missing", `${nS(pwV(10, n))} has ${wordN(n)} zeros. ${10 * n} isn’t one zero away from it.`], [`${n} was multiplied by itself`, `The base is 10.`]], o:{ sig:"te" + n } }; },
  signs:l => { const [b, n] = pick([[6, 4], [5, 3], [3, 5]]); return { q:`${pwQ(b, n)} has ${wordN(n)} × signs in it, so it is ${xs(Array(n + 1).fill(b))}.`, w:`The index counts the numbers, not the × signs: ${xs(Array(n).fill(b))}.`, L:[[`The index counts the ${b}s, not the × signs`], ["The index counts the × signs, but there are too many", `Count the × signs: there are ${wordN(n)}. The index counts the ${b}s.`], [`The ${b}s should be added`, "A power multiplies."]], o:{ sig:"si" + b + n } }; },
  part:l => { const [a, n] = pick([[2, 3], [3, 2], [5, 2], [4, 2]]); return { q:`${pwQ(a * 10, n)} is ${pwV(a, n) * 10}.`, w:`The index belongs to all of ${a * 10}: ${xs(Array(n).fill(a * 10))} = ${nS(pwV(a * 10, n))}.`, L:[[`The 0 was left out: there are ${wordN(n)} 10s as well`], [`${a * 10} was multiplied by ${n}`, `That would be ${a * 10 * n}.`], [`${pwQ(a, n)} was worked out wrongly`, `${Hq(`${a}^${n} = ${pwV(a, n)}`)} is right.`]], o:{ sig:"pa" + a + n } }; }
};
const pwMis = misQ("pw-mis", MISP, { sweet:["mul", "swap", "signs"], mild:["mul", "swap", "add", "ten", "signs"], medium:["first", "add", "ten"], spicy:["part", "first", "add"] });
/* =====================================================================
   DIVISIBILITY AND PRIME FACTORS (pf) — what goes into a number, without
   dividing, and what it is made of. From What Is It Made Of? NESA dot
   points 5, 6 and part of 8.
   ===================================================================== */
const goesT = (d, n) => n % d === 0 ? `${d} goes into ${nS(n)}` : `${d} doesn’t go into ${nS(n)}`, dN = (n, i) => Math.floor(n / pwV(10, i)) % 10, l2 = n => String(n).slice(-2);
const whyD = (d, n) => { const l = n % 10, s = digS(n), y = n % d === 0; return d === 2 ? `the last digit is ${l}, which is ${y ? "even" : "odd"}` : d === 5 ? `the last digit is ${l}${y ? "" : ", not 0 or 5"}` : d === 10 ? `the last digit is ${l}${y ? "" : ", not 0"}` : d === 3 ? `the digits add to ${s}, and ${goesT(3, s)}` : d === 4 ? `the last two digits are ${l2(n)}, and ${goesT(4, n % 100)}` : y ? "2 and 3 both go in" : n % 2 ? "2 doesn’t go in" : "3 doesn’t go in"; };
const YN = [["y", "Goes in"], ["n", "Doesn’t"]];
function pfDiv(level){
  const D = level === "sweet" ? [2, 5, 10] : level === "mild" ? [3, 4, 6] : [2, 3, 4, 5, 6, 10], N = until(() => level === "sweet" ? pick([rnd(12, 98) * 10, rnd(20, 99) * 5, rnd(101, 989)]) : level === "mild" ? rnd(102, 996) : level === "medium" ? rnd(1002, 9996) : rnd(10002, 99996), n => { const k = D.filter(d => n % d === 0).length; return level === "sweet" ? k > 0 && !(k === 3 && half(.7)) : level === "mild" ? k > 0 && k < 3 : k > 1 && k < 6 && !/00$/.test(n); }) || 374;
  if(D.length === 3){ const d = level === "sweet" ? 5 : 3, M = level === "sweet" ? 374 : 237; return SORTQ(moM({ tab:1, l:level, k:"dv", N:M, d }, { cat:"pf-test", key:"div", keep:true, view:`${VIEW.mo} With ${M} and ${d}`, start:"ten", stop:"last", q:`Which of these go into <b>${nS(N)}</b> exactly? Try not to divide.`, sig:"d" + N, why:() => D.map((d, i) => kLn(i, `${goesT(d, N)}: ${whyD(d, N)}.`)).join(""), nudge:"Look at the digits." }), D.map((d, i) => [`<b class="nR">${i + 1}.</b> ${d}`, N % d === 0 ? "y" : "n"]), YN); }
  return BDQ({ cat:"pf-test", key:"div", q:`Choose <b>every</b> number that goes into <b>${nS(N)}</b> exactly. Try not to divide.`, sig:"d" + N, why:() => D.map(d => `<span class="kL"><b>${d}</b>&nbsp;${N % d ? "doesn’t go in" : "goes in"}: ${whyD(d, N)}.</span>`).join("") }, { mode:"many", L:D.map(d => ({ h:`<b>${d}</b>`, ok:N % d === 0, why:`${cap(goesT(d, N))}: ${whyD(d, N)}.` })) });
}
function pfWhy(level){
  const d = pick(level === "sweet" ? [2, 5, 10] : [3, 4, 6]), y = d === 6 || half(.65), N = until(() => rnd(102, level === "sweet" ? 989 : 9989), n => (n % d === 0) === y && (d !== 3 || ![3, 6, 9].includes(n % 10) || half(.3)) && (d !== 10 || y || /0/.test(String(n).slice(1, -1))) && (d !== 4 || n % 100 > 11)) || 372, s = digS(N), l = N % 10;
  const L = { 2:[[`The last digit is ${l}, which is ${y ? "even" : "odd"}`], [`The first digit is ${String(N)[0]}`, "The hundreds always share by 2. Look at the ones."], [`The digits add to ${s}`, "That is the test for 3."]], 5:[[`The last digit is ${l}`], [`The digits add to ${s}`, "That is the test for 3."], [`There ${/5/.test(N) ? "is" : "isn’t"} a 5 in it`, "It is the last digit that matters."]], 10:[[`The last digit is ${l}`], [`There ${/0/.test(N) ? "is" : "isn’t"} a 0 in it`, "It is the last digit that matters."], [`The digits add to ${s}`, "That is the test for 3."]],
    3:[[`The digits add to ${s}, and ${goesT(3, s)}`], [`The last digit is ${l}`, "The last digit tells you about 2, 5 and 10, not 3."], [`The last two digits are ${l2(N)}`, "That is the test for 4."]], 4:[[`The last two digits are ${l2(N)}, and ${goesT(4, N % 100)}`], [`The last digit is ${l}, which is ${l % 2 ? "odd" : "even"}`, l % 2 ? `That is enough to say no to 2 and to 4. But the test for 4 uses two digits.` : "That is the test for 2. It isn’t enough: 14 is even, and 4 doesn’t go into it."], [`The digits add to ${s}`, "That is the test for 3."]], 6:[["2 and 3 both go into it"], [`The last digit is ${l}, which is even`, "That is only half of the test. 3 has to go in as well."], [`The digits add to ${s}, and ${goesT(3, s)}`, "That is only half of the test. 2 has to go in as well."]] }[d];
  if(d === 4 && l % 2) return null; if(d === 5 && !y && !/5/.test(N)) return null; if(d === 10 && !y && !/0/.test(N)) return null;
  const M = { 2:373, 5:374, 10:450, 3:237, 4:316 }[d]; return CH(d === 6 ? moM({ tab:1, l:"med", k:"six", N:234 }, { cat:"pf-test", key:"why", view:`${VIEW.mo} With 234 and 6`, start:"tr", stop:"last", q:`6 goes into ${nS(N)}. How do you know, without dividing?`, sig:"w" + N, why:() => `2 goes in, because the last digit is ${l}. And 3 goes in, because the digits add to ${s}. So 6 goes in as well.` }) : moM({ tab:1, l:level === "sweet" ? "sweet" : "mild", k:"dv", N:M, d }, { cat:"pf-test", key:"why", view:`${VIEW.mo} With ${M} and ${d}`, start:"ten", stop:"last", q:`${cap(goesT(d, N))}. How do you know, without dividing?`, sig:"w" + N + d, why:() => `${cap(whyD(d, N))}. ${d === 3 ? "Each ten and each hundred leaves 1 over, so the digits count what is left to share." : d === 4 ? "And 4 goes into every hundred, so only the last two digits matter." : `And ${d} goes into every ten, so only the ones matter.`}` }), L, 3);
}
function pfGap(level){
  const d = level === "medium" ? pick([3, 4]) : pick([6, 6, 12]), q = until(() => { const D = [String(rnd(1, 9)), String(rnd(1, 9)), String(rnd(0, 9))], i = d === 12 || d === 4 ? 1 : level === "medium" ? rnd(0, 1) : 2; if(i === 0) D[0] = null; else D[i] = null; return { D, d }; }, q => { const f = [...Array(10).keys()].filter(x => (q.D[0] != null || x) && +q.D.map(z => z == null ? x : z).join("") % d === 0); return f.length > 0 && f.length < 5 && (d !== 6 || f.length > 0); }); if(!q) return null;
  const n = x => +q.D.map(z => z == null ? x : z).join(""), F_ = upTo(10).filter(x => q.D[0] != null || x), ok = F_.filter(x => n(x) % d === 0), show = `<span class="nw eqn gN">${q.D.map(z => z == null ? GAPI : z).join("")}</span>`, s0 = sumL(q.D.map(z => z == null ? 0 : +z));
  const okN = ok.map(n).join(", ").replace(/, ([^,]*)$/, " and $1"), okW = ok.length === 1 ? `Only ${okN} works.` : `The ones that work are ${okN}.`;
  const rs = x => { const v = n(x); return d === 3 ? `The digits of ${v} add to ${digS(v)}, and ${goesT(3, digS(v))}.` : d === 4 ? `The last two digits are ${l2(v)}, and ${goesT(4, v % 100)}.` : `${d === 6 ? (v % 2 ? `${v} is odd, so 2 doesn’t go in.` : `The digits of ${v} add to ${digS(v)}, so 3 doesn’t go in.`) : v % 4 ? `The last two digits are ${l2(v)}, so 4 doesn’t go in.` : `The digits of ${v} add to ${digS(v)}, so 3 doesn’t go in.`}`; };
  return BDQ(d === 6 || d === 12 ? moM(d === 6 ? { tab:1, l:"spicy", k:"gap", D:["4", "7", null], d:6 } : { tab:1, l:"spicy", k:"gap", D:["5", null, "4"], d:12 }, { cat:"pf-gap", key:"gap", after:true, view:`${VIEW.mo} Another one`, q:`${show} is a three-digit number with a digit missing. ${d} goes into it. Choose <b>every</b> digit that fits.`, sig:"g" + q.D.join("_") + d, why:() => `${d === 6 ? `2 and 3 both have to go in. The digits you can see add to ${s0}.` : `4 and 3 both have to go in.`} ${okW}` }) : { cat:"pf-gap", key:"gap", q:`${show} is a three-digit number with a digit missing. ${d} goes into it. Choose <b>every</b> digit that fits.`, sig:"g" + q.D.join("_") + d, why:() => `${d === 3 ? `The digits you can see add to ${s0}, and the sum of all three has to be in the 3 times table.` : "4 has to go into the last two digits."} ${okW}` }, { mode:"many", L:F_.map(x => ({ h:String(x), ok:ok.includes(x), why:rs(x) })), wide:true });
}

/* ---------- prime, composite or neither ---------- */
function pfPrime(level){
  const A = { sweet:[[2, 5, 7, 11, 13], [4, 9, 15, 6, 12], [1]], mild:[[17, 19, 23, 29, 2, 31], [21, 27, 33, 25, 49, 39], [1]], medium:[[37, 41, 43, 53, 59, 61], [51, 57, 49, 87, 63, 77], []], spicy:[[67, 71, 73, 79, 83, 89, 97, 101], [91, 87, 57, 119, 133, 51, 93], []] }[level], one = A[2].length && half(.7), k = pick([1, 2]), L = shuffle(shuffle(A[0]).slice(0, k).concat(shuffle(A[1]).slice(0, (level === "medium" || level === "spicy" ? 4 : one ? 3 : 4) - k), one ? [1] : []));
  return SORTQ({ cat:"pf-prime", key:"prime", keep:true, q:one ? "Prime, composite or neither?" : "Prime or composite?", sig:"p" + L.join(), nudge:"Try 2, 3, 5 and 7. Do any of them go in?", why:() => L.map((n, i) => kLn(i, n === 1 ? "1 is neither: it has only one factor." : isPr(n) ? `${n} is prime: only 1 and ${n} go into it.` : `${n} is composite: ${n} = ${prsQ(n)[0].join(" × ")}.`)).join("") }, L.map((n, i) => [`<b class="nR">${i + 1}.</b> ${n}`, n === 1 ? "x" : isPr(n) ? "p" : "c"]), [["p", "Prime"], ["c", "Composite"]].concat(one ? [["x", "Neither"]] : []));
}

/* ---------- factor trees ---------- */
const TREES = { sweet:[12, 18, 20, 24, 28, 30, 36, 40, 42, 45, 50, 54, 60, 63, 66, 70], mild:[72, 80, 84, 90, 98, 100, 108, 120, 126, 132, 140, 150] };
function pfTree(level){
  const N = pick(TREES[level]), M = pick((level === "sweet" ? [24, 36, 40, 48, 54, 56, 60] : [72, 96, 108, 126, 144, 150, 168, 180]).filter(z => z !== N && gcdQ(z, N) < Math.min(z, N))), P = prsQ(M), E = xpo(N);
  return BDQ(moM({ tab:2, l:level, k:"tr", N:M, A:P[P.length - 1] }, { cat:"pf-tree", key:"tree", view:`${VIEW.mo} With ${M}`, start:"a0", stop:"last", q:`Build a factor tree for <b>${N}</b>. Keep going until every number at the end of a branch is prime.`, sig:"t" + N, why:() => `However you start, ${N} ends with ${xs(pF(N))}. That is ${IXH(E)}.` }), { mode:"tree", T:TRN(N), how:level === "sweet" ? "pick" : "type", prs:v => { const L = prsQ(v).slice(0, 4); return L.concat([[1, v]]); }, at:null });
}
/* the numbers that are missing from a tree */
function pfPart(level){
  const N = pick(level === "medium" ? [60, 72, 84, 90, 100, 120, 126, 132, 140, 150] : [168, 180, 210, 252, 264, 300, 330, 360, 420]), P = prsQ(N).filter(z => !isPr(z[1]) || !isPr(z[0])), p = pick(P.slice(-3)), T = trAll({ v:N, id:"r", c:[TRN(p[0], "r0"), TRN(p[1], "r1")] }, half() ? "min" : null), I = [], E = trEnds(T); (function go(t){ if(t.c){ if(t.id !== "r") I.push(t); t.c.forEach(go); } })(T); if(!I.length) return null;
  const a = pick(I), rest = E.filter(t => !t.id.startsWith(a.id)), b = rest.length ? pick(rest) : pick(E.filter(t => t.id.startsWith(a.id) && t.id !== a.id)); if(b.id.slice(0, -1) === "r" && a.id.slice(0, -1) === "r" && level !== "spicy") return null; if(b.id.startsWith(a.id)) return null;
  const top = level === "spicy", q = { [a.id]:"a", [b.id]:"b" }; if(top){ q.r = "c"; } const known = t => t && !q[t.id], sib = t => { const p = trAt(T, t.id.slice(0, -1)); return p.c.find(z => z.id !== t.id); };
  if(!top && !known(sib(b)) && !known(sib(a))) return null;
  return FORMQ({ cat:"pf-tree", key:"part", q:`Some numbers are missing from this factor tree.`, sig:"u" + N + a.id + b.id, pic:trSvg(T, { q, k:1.35, al:`A factor tree with ${top ? "three" : "two"} numbers missing` }), pic2:trSvg(T, { k:1.35 }), why:() => `${top ? "Work up from the ends of the branches. " : ""}a is ${a.c[0].v} × ${a.c[1].v} = ${a.v}. ${top ? `c is ${T.c[0].v} × ${T.c[1].v} = ${N}, and ` : ""}b is ${b.v}, because ${(x => `${x.v} = ${b.v} × ${sib(b).v}`)(trAt(T, b.id.slice(0, -1)))}.` }, [rowF("a =", Fr_(a.v, [[a.c[0].v + a.c[1].v, `The two numbers under it are multiplied, not added.`]])), rowF("b =", Fr_(b.v, [[trAt(T, b.id.slice(0, -1)).v - sib(b).v, "Think of multiplying, not adding."]]))].concat(top ? [rowF("c =", Fr_(N, [[T.c[0].v + T.c[1].v, "The two numbers under it are multiplied, not added."]]))] : []));
}

/* ---------- index form ---------- */
function pfIdx(level){
  if(level === "sweet"){ const N = pick([12, 18, 20, 24, 28, 36, 40, 45, 50, 54, 60, 63]), E = xpo(N), W = []; const e1 = E.map(z => z.slice()), i = e1.findIndex(z => z[1] > 1); if(E.reduce((t, [p, e]) => t * (e > 1 ? p * e : p), 1) !== N) W.push([Hq(E.map(([p, e]) => e > 1 ? `${p} × ${e}` : p).join(" × ")), "An index isn’t a number to multiply by."]); else W.push([Hq(xs2(E.map(z => z[0]))), `The index is missing: there are ${wordN(E[i][1])} ${E[i][0]}s, not one.`]); if(E[i][1] > 1){ const z = E.map(q => q.slice()); z[i][1] += 1; W.push([IXH(z), `Count the ${E[i][0]}s: there are ${wordN(E[i][1])}.`]); } if(E.length > 1) W.push([Hq(`(${xs2(E.map(z => z[0]))})^${sumL(E.map(z => z[1]))}`), "An index counts one number only. These aren’t all the same."]); return CH({ cat:"pf-idx", key:"idx", q:`${Hq(`${N} = ${pF(N).join(" × ")}`)}. What is that in index form?`, sig:"i" + N, pic:trSvg(trAll(TRN(N)), { k:1.2 }), why:() => `Count how many of each prime number there are: ${E.map(([p, e]) => manyOf(e, p)).join(", ").replace(/, ([^,]*)$/, " and $1")}. So ${Hq(`${N} = ${ixS(E)}`)}.` }, [[IXH(E)], ...W], 4); }
  if(level === "mild"){ const N = pick([72, 108, 200, 144, 400, 500, 324, 392, 225, 675, 432, 196]), E = xpo(N); return NUMQ({ cat:"pf-idx", key:"idx", calc:false, q:`Here is a factor tree for ${N}. Write ${N} in index form.`, sig:"i" + N, pic:trSvg(trAll(TRN(N)), { k:1.2 }), why:() => `The ends of the branches are ${xs(pF(N))}. That is ${E.map(([p, e]) => manyOf(e, p)).join(" and ")}: ${Hq(`${N} = ${ixS(E)}`)}.` }, E.map(([p, e]) => Fr_(e, [[p * e, `The index counts how many ${p}s there are.`], [pwV(p, e), `That is what the ${p}s are worth. The index counts them.`]], { al:`The index of ${p}`, w:"sm" })), `<span class="ansW">${N} =</span> ${E.map(([p], i) => `<span class="pwB"><span class="pB ansW">${p}</span><sup>@${i}@</sup></span>`).join(' <span class="ansW">×</span> ')}`); }
  const N = pick(level === "medium" ? [48, 56, 60, 72, 75, 80, 84, 90, 98, 100, 108, 120, 126, 150] : [180, 252, 300, 360, 392, 450, 504, 540, 600, 675, 700, 1000, 1125]), P = prsQ(N);
  return MBQ(moM({ tab:2, l:"med", k:"tr", N, A:P[P.length - 1], mn:1 }, { cat:"pf-idx", key:"idx", after:true, land:"ix", q:`Write <b>${nS(N)}</b> as a product of its prime factors, in index form.`, sig:"i" + N, why:() => `Break it up until every number is prime: ${xs(pF(N))}. So ${Hq(`${nS(N)} = ${ixS(xpo(N))}`)}.` }), [IXB()], `<span class="ansW">${nS(N)} =</span> @0@`, ixOK(N), { sol:IXT(N) });
}
const xs2 = L => L.join(" × ");
function pfBack(level){
  const N = pick(level === "sweet" ? [12, 18, 20, 24, 28, 45, 50, 60] : [72, 90, 100, 108, 200, 84, 140, 150, 75]), E = xpo(N), W = prdL(E.map(([p, e]) => e > 1 ? p * e : p)); return NUMQ({ cat:"pf-idx", key:"back", calc:false, q:`Which number is ${IXH(E)}?`, sig:"b" + N, why:() => `${E.filter(z => z[1] > 1).map(([p, e]) => Hq(`${p}^${e} = ${pwV(p, e)}`)).join(" and ")}. ${E.length > 1 ? `Then ${xs(E.map(([p, e]) => pwV(p, e)))} = ${N}.` : ""}` }, [Fr_(N, [[W, "An index isn’t a number to multiply by. It counts how many there are."], [sumL(E.map(([p, e]) => pwV(p, e))), "The parts are multiplied, not added."], [prdL(E.map(z => z[0])), "That leaves the indices out."]])]);
}

/* ---------- reading a number from its prime factors ---------- */
const partOf = (d, N) => xpo(d).every(([p, e]) => N % pwV(p, e) === 0), whyR = (d, N) => { const z = xpo(d).find(([p, e]) => N % pwV(p, e)); if(!z) return `${d} = ${ixS(xpo(d))}, and all of that is there`; const [p, e] = z, h = (xpo(N).find(q => q[0] === p) || [p, 0])[1]; return `${d} = ${ixS(xpo(d))}, but ${h ? `there ${h === 1 ? "is only one" : `are only ${wordN(h)}`} ${p}${h === 1 ? "" : "s"}` : `there is no ${p}`}`; };
function pfRead(level){
  const N = pick({ sweet:[30, 42, 60, 66, 70, 84, 90], mild:[72, 100, 108, 120, 126, 140, 150, 180, 200], medium:[240, 252, 300, 360, 420, 450, 504], spicy:[1260, 1800, 2520, 4500, 1400, 3960] }[level]), D = until(() => { const G = facsQ(N).filter(x => x > 3 && x < N && x < (level === "spicy" ? 130 : 61) && !isPr(x)), B = upTo(level === "spicy" ? 100 : 50).filter(x => x > 5 && N % x && !isPr(x) && xpo(x).some(([p]) => N % p === 0) && Math.max(...pF(x)) < 12), k = pick([1, 2]); return shuffle(shuffle(G).slice(0, k).concat(shuffle(B).slice(0, 3 - k))); }, L => L.length === 3) || [12, 8, 15], E = xpo(N);
  const Mq = level === "sweet" ? { tab:3, l:"sweet", k:"gi", N:N === 60 ? 84 : 60, d:12, e:8, rv:0 } : { tab:3, l:"mild", k:"gi", N:N === 180 ? 120 : 180, d:12, e:N === 180 ? 9 : 8, rv:0 };
  return SORTQ(moM(Mq, { cat:"pf-read", key:"read", keep:true, view:`${VIEW.mo} With ${Mq.N}`, start:"t1", stop:level === "sweet" || level === "mild" ? "last" : "t1", q:`${Hq(`${nS(N)} = ${ixS(E)}`)}. Which of these go into ${nS(N)}? Use its prime factors.`, sig:"r" + N + D.join(), nudge:"Break each one up. Are all of its prime factors there?", why:() => D.map((d, i) => kLn(i, `${N % d ? "No" : "Yes"}: ${Hq(whyR(d, N).replace(/^(\d+ = [^,]*)(, .*)$/, "$1"))}${whyR(d, N).replace(/^(\d+ = [^,]*)(, .*)$/, "$2")}.`)).join("") }), D.map((d, i) => [`<b class="nR">${i + 1}.</b> ${d}`, N % d === 0 ? "y" : "n"]), YN);
}

/* ---------- square and cube numbers ---------- */
function pfSq(level){
  if(level === "sweet"){ const N = pick([36, 100, 196, 225, 144, 81]), r = Math.round(Math.sqrt(N)), M = N === 36 ? 100 : 36; return NUMQ(moM({ tab:4, l:"sweet", k:"bag", N:M, m:2 }, { cat:"pf-sq", key:"sq", view:`${VIEW.mo} With ${M}`, start:"d2", stop:"last", calc:false, q:`${Hq(`${N} = ${pF(N).join(" × ")}`)}. Share these prime factors into <b>two equal groups</b>. What is each group worth?`, sig:"s" + N, why:() => `Each group is ${xs(pF(r))} = ${r}. So ${N} = ${r} × ${r}, and ${N} is a square number.` }), [Fr_(r, [[sumL(pF(r)), "The numbers in a group are multiplied, not added."], [N / 2, `That is half of ${N}. The two groups are multiplied: something × itself = ${N}.`], [r * 2, "That is the two groups added."]])]); }
  if(level === "mild" || level === "medium" && half(.4)){ const G = shuffle([[[2, 2], [3, 2]], [[2, 4], [5, 2]], [[3, 4]], [[2, 2], [7, 2]], [[2, 6], [3, 2]], [[3, 2], [5, 2]]]).slice(0, pick([1, 2])), B = shuffle([[[2, 3], [3, 2]], [[2, 2], [3, 1]], [[2, 5]], [[3, 3], [5, 2]], [[2, 2], [5, 1], [7, 2]], [[2, 1], [3, 4]]]).slice(0, 4 - G.length - 1), L = shuffle(G.concat(B)), ok = E => E.every(z => z[1] % 2 === 0), rt = E => prdL(E.map(([p, e]) => pwV(p, e / 2))), M = 144; return SORTQ(moM({ tab:4, l:"mild", k:"bag", N:M, m:2 }, { cat:"pf-sq", key:"sq", keep:true, view:`${VIEW.mo} With ${M}`, start:"d2", stop:"last", q:"Which of these are square numbers?", sig:"q" + JSON.stringify(L), nudge:"Can the prime factors be shared into two equal groups?", why:() => L.map((E, i) => kLn(i, ok(E) ? `Yes: two equal groups, ${Hq(ixS(E.map(([p, e]) => [p, e / 2])))} each. It is ${Hq(`${rt(E)}^2`)}.` : `No: there ${E.find(z => z[1] % 2)[1] === 1 ? "is" : "are"} ${manyOf(E.find(z => z[1] % 2)[1], E.find(z => z[1] % 2)[0])}, so the groups can’t be equal.`)).join("") }), L.map((E, i) => [`<b class="nR">${i + 1}.</b> ${IXH(E)}`, ok(E) ? "y" : "n"]), [["y", "Square"], ["n", "Not square"]]); }
  if(level === "medium"){ const [r, m] = pick([[12, 2], [14, 2], [18, 2], [15, 2], [20, 2], [6, 3], [10, 3], [12, 3], [15, 3]]), N = pwV(r, m), E = xpo(N), M = m === 2 ? 144 : 216; return NUMQ(moM({ tab:4, l:m === 2 ? "mild" : "med", k:"bag", N:N === M ? (m === 2 ? 196 : 1000) : M, m }, { cat:"pf-sq", key:"sq", start:"d2", stop:"d2", view:`${VIEW.mo} Another one`, calc:false, q:`${Hq(`${nS(N)} = ${ixS(E)}`)}. Use the prime factors: what number ${m === 2 ? "squared" : "cubed"} is ${nS(N)}?`, sig:"s" + N, why:() => `Share the prime factors into ${wordN(m)} equal groups. Each group is ${Hq(`${ixS(xpo(r))} = ${r}`)}, so ${Hq(`${r}^${m} = ${nS(N)}`)}.` }), [Fr_(r, [[N / m, `That is ${nS(N)} ÷ ${m}. The groups are multiplied, not added.`], [r * r, "Share them again: that is too large."]].concat(m === 3 ? [[Math.round(Math.sqrt(N)), "Three equal groups, not two."]] : []))]); }
  const N = pick([12, 18, 20, 45, 50, 72, 28, 24, 54, 75, 98, 90, 60]), E = xpo(N), k = prdL(E.map(([p, e]) => e % 2 ? p : 1)), r = Math.round(Math.sqrt(N * k)); return NUMQ(moM({ tab:4, l:"spicy", k:"fx", N }, { cat:"pf-sq", key:"sq", after:true, land:"pic", calc:false, q:`${Hq(`${N} = ${ixS(E)}`)}. What is the <b>smallest</b> number you can multiply ${N} by to make a square number?`, sig:"f" + N, why:() => `In a square number, every prime factor has a partner. Here ${E.filter(z => z[1] % 2).map(z => `a ${z[0]}`).join(" and ")} ${E.filter(z => z[1] % 2).length > 1 ? "need partners" : "needs a partner"}, so multiply by ${k}: ${N} × ${k} = ${N * k} = ${Hq(`${r}^2`)}.` }), [Fr_(k, [[N, `${N} × ${N} is a square number, but a smaller number works.`], [k * 4, `${N} × ${k * 4} is a square number, but a smaller number works.`], [2, `${N} × 2 = ${N * 2}. Is that a square number?`]])]);
}

/* ---------- make one, and explain one ---------- */
function pfMake(level){
  const Z = pick(level === "medium" ? [() => { const [a, b] = pick([[4, 3], [4, 5], [3, 5], [4, 9]]), lo = pick([100, 200, 300]); return { q:`Type a number between ${lo} and ${lo + 100} that ${a} and ${b} <b>both</b> go into.`, sig:[a, b, lo], ok:v => v <= lo || v >= lo + 100 ? { nudge:`It has to be between ${lo} and ${lo + 100}.` } : v % a ? `${a} doesn’t go into ${v}.` : v % b ? `${b} doesn’t go into ${v}.` : true, s:Math.ceil((lo + 1) / (a * b)) * a * b, w:s => `One that works is ${s}: ${s} = ${a} × ${s / a}, and ${s} = ${b} × ${s / b}.` }; },
      () => { const d = pick([3, 6]), D = pick([5, 10, 4].filter(z => gcdQ(z, d) === 1 || z === 5)); return { q:`Type a three-digit number that ${d} goes into, but ${D} <b>doesn’t</b>.`, sig:["n", d, D], ok:v => v < 100 || v > 999 ? { nudge:"It has to have three digits." } : v % d ? `${d} doesn’t go into ${v}.` : v % D === 0 ? `${D} goes into ${v} as well.` : true, s:d === 3 ? 111 : 102, w:s => `One that works is ${s}: ${s} = ${d} × ${s / d}, and ${D} doesn’t go into it.` }; }]
    : [() => ({ q:"Type a number less than 100 that has <b>three different</b> prime factors.", sig:["three"], ok:v => v >= 100 ? { nudge:"It has to be less than 100." } : new Set(pF(v)).size === 3 ? true : v > 1 ? `${v} = ${xs(pF(v))}. It has ${wordN(new Set(pF(v)).size)} different prime factor${new Set(pF(v)).size === 1 ? "" : "s"}.` : "", s:30, w:() => `One that works is 30 = 2 × 3 × 5.` }),
      () => { const d = pick([6, 10, 15]); return { q:`Type a <b>square number</b> that ${d} goes into.`, sig:["sq", d], ok:v => !isInt(Math.sqrt(v)) ? `${nS(v)} isn’t a square number.` : v % d ? `${d} doesn’t go into ${nS(v)}.` : v === 0 ? { nudge:"Try a number that is more than 0." } : true, s:d * d, w:s => `Every prime factor needs a partner, so ${xs(pF(d))} becomes ${xs(pF(d).flatMap(p => [p, p]))} = ${s}.` }; },
      () => { const p = pick([3, 5, 7]); return { q:`Type a number between 50 and 150 whose <b>only</b> prime factors are 2 and ${p}. It can have more than one of each.`, sig:["only", p], ok:v => v <= 50 || v >= 150 ? { nudge:"It has to be between 50 and 150." } : (S => S.size === 2 && S.has(2) && S.has(p))(new Set(pF(v))) ? true : `${v} = ${xs(pF(v))}.`, s:{ 3:72, 5:80, 7:56 }[p], w:s => `One that works is ${Hq(`${s} = ${ixS(xpo(s))}`)}.` }; }])();
  return MAKEQ({ cat:"pf-make", key:"make", q:Z.q, sig:"m" + Z.sig.join(), why:() => Z.w(Z.s) }, [F(Z.s, { al:"Your number", int:true })], "@0@", ([v]) => !isInt(v) || v < 0 ? { nudge:"Type a whole number." } : v < 2 ? { nudge:"Try a larger number." } : Z.ok(v), [Z.s]);
}
const ASNF = [["An even number is composite.", "s", "4 is composite, but 2 is even and prime."], ["If 2 and 4 both go into a number, 8 goes into it.", "s", "Into 16, yes. Into 12, no: 2 and 4 go into 12, but 8 doesn’t."], ["An odd number is prime.", "s", "7 is prime, but 9 = 3 × 3."], ["If 3 goes into a number, its last digit is 3, 6 or 9.", "s", "Into 33, yes. But 3 goes into 12 as well."],
  ["If 2 and 3 both go into a number, 6 goes into it.", "a", "A 2 and a 3 are both there, and 2 × 3 = 6."], ["If 10 goes into a number, 5 goes into it.", "a", "10 = 2 × 5, so the 5 is there."], ["Two factor trees for the same number end with the same prime numbers.", "a", "You can break it up in a different order, but the ends are the same."], ["In a square number, every prime factor has a partner.", "a", "The prime factors share into two equal groups."],
  ["1 is a prime number.", "n", "1 has only one factor. A prime number has exactly two."], ["Two prime numbers multiplied together make a prime number.", "n", "The two prime numbers both go into it, so it is composite."], ["5 goes into a number whose last digit is 4.", "n", "The last digit would have to be 0 or 5."]];
const pfAsn = level => asnQ({ cat:"pf-asn", key:"asn", q:"Is each one always, sometimes or never true?" }, ASNF, 3);
const MISF = {
  odd:l => { const n = pick(l === "sweet" ? [9, 15, 21] : [51, 57, 87, 91, 49]), p = prsQ(n)[0]; return { q:`${n} is prime, because it is odd.`, w:`${n} = ${p[0]} × ${p[1]}, so it is composite.`, L:[["An odd number can be composite"], [`${n} is even`, "It is odd. But that isn’t enough."], ["No odd number is prime", "7 is odd and prime."]], o:{ sig:"odd" + n } }; },
  one:l => ({ q:"1 is prime, because only 1 goes into it.", w:"A prime number has exactly two factors, 1 and itself. 1 has only one.", L:[["A prime number has two factors, and 1 has only one"], ["1 is composite", "It isn’t composite either. It has only one factor."], ["Other numbers go into 1", "None of the whole numbers do, except 1."]], o:{ sig:"one" } }),
  stop:l => { const [n, a, b] = pick([[24, 4, 6], [36, 6, 6], [40, 4, 10], [72, 8, 9], [60, 6, 10]]); return { q:`The prime factors of ${n} are ${a} and ${b}, because ${a} × ${b} = ${n}.`, w:`${Hq(`${n} = ${ixS(xpo(n))}`)}.`, L:[[`${a === b ? `${a} isn’t prime` : `${a} and ${b} aren’t prime`}, so there is more to do`], [`${a} × ${b} isn’t ${n}`, "It is. But look at the two numbers."], [`${n} is prime`, `${a} × ${b} = ${n}, so it isn’t.`]], o:{ sig:"stop" + n } }; },
  last:l => { const n = pick([43, 73, 143, 253, 83, 323]); return { q:`3 goes into ${n}, because its last digit is 3.`, w:`The digits add to ${digS(n)}, and ${goesT(3, digS(n))}. So 3 doesn’t go into ${n}.`, L:[["For 3, you add the digits"], ["The last digit isn’t 3", "It is. But that isn’t the test for 3."], ["For 3, you look at the last two digits", "That is the test for 4."]], o:{ sig:"last" + n } }; },
  eight:l => { const n = pick([12, 20, 28, 36, 44]); return { q:`2 and 4 both go into ${n}, so 8 goes into ${n}.`, w:`${Hq(`${n} = ${ixS(xpo(n))}`)}. For 8 you need three 2s, and there are only two.`, L:[["The 2 is one of the 2s inside the 4, so it was counted twice"], [`4 doesn’t go into ${n}`, `${n} = 4 × ${n / 4}.`], [`2 doesn’t go into ${n}`, `${n} is even.`]], o:{ sig:"eight" + n } }; },
  six:l => { const n = pick([134, 220, 346, 452, 158]); return { q:`6 goes into ${n}, because ${n} is even.`, w:`The digits of ${n} add to ${digS(n)}, so 3 doesn’t go in, and 6 doesn’t either.`, L:[["3 has to go in as well"], [`${n} is odd`, "It is even. But that is only half of the test."], ["4 has to go in as well", "6 = 2 × 3, so the test is 2 and 3."]], o:{ sig:"six" + n } }; },
  idx:l => { const [n, s] = pick([[12, "2^2 × 3"], [18, "2 × 3^2"], [50, "2 × 5^2"], [20, "2^2 × 5"]]), w = { 12:12, 18:12, 50:20, 20:20 }[n]; return n === w ? null : { q:`${Hq(s)} is ${w}.`, w:`${Hq(`${s} = ${n}`)}, because ${pF(n).join(" × ")} = ${n}.`, L:[["The index was used as a number to multiply by"], ["The prime factors were added", `They are multiplied.`], ["The base and the index were swapped", "Look at the little 2: it counts how many there are."]], o:{ sig:"idx" + n } }; }
};
const pfMis = misQ("pf-mis", MISF, { sweet:["odd", "stop", "last", "one"], mild:["odd", "stop", "last", "six", "one"], medium:["odd", "stop", "eight", "six", "idx"], spicy:["odd", "eight", "idx", "six"] });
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
  const NBW = t => typeof t === "string" ? t.replace(/<span class="nb">(\d[^<]*)<\/span>/g, '<span class="nw">$1</span>') : t, PRQ = (sig, o) => drawnQ(sig, Object.assign({}, o, { ask:NBW(o.ask), steps:(L, key) => NBW(o.steps(L, key)) })), KOK = "#15803d", INKB = { f:"#fff", c:"#334155", i:"#111827" }, HATB = { f:"#e2e8f0", c:"#334155", i:"#111827" };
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
    if(s.t === "mb") s.rows = null; if(s.t === "mb" && !f.steps) f.steps = (L, key) => (key || !f.n ? "" : wls(f.n)) + s.tpl.split("|").map(t => `<div class="stp ind"><span class="nwf mbL">${t.replace(/@(\d)@/g, (m, i) => key ? gK(EQ([].concat(s.sol)[+i])) : LNF("wm"))}</span></div>`).join("");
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
     WHAT THE TWO INDICES WORKSHEETS SHARE (tools/indices-quiz/ws/icom.js):
     a power with a box for its base and a box for its index, tables, the
     quizzes' questions with choices to ring, and the powers to work out.
     ===================================================================== */
  const INKX = "#111827", GRX = "#e5e7eb", GN = v => gK(typeof v === "number" ? nS(v) : v), XF = (b, n) => xs(Array(n).fill(b)), XU = s => String(s || "").replace(/\bType a\b/g, "Write a").replace(/\bType (the|two|an)\b/g, "Write $1").replace(/\bChoose (<b>every<\/b>|every) (card|digit|number|one)\b/g, (m, a, b) => `Put a ring round ${a} ${b}`);
  /* black and white paints every circle black, so pictures use ellipses. A question from the quizzes, with its choices to ring and its words for a pencil */
  const paperX = f => l => { const it = f(l); if(!it) return it; it.q = XU(it.q); return it; }, oneX = (L, k, o) => oneR(Object.fromEntries(Object.entries(L).map(([l, F]) => [l, F.map(paperX)])), k, o);
  /* a power with a box for its base and a box for its index */
  const PWX = (b, n, key) => key ? GN(pwQ(b, n)) : `<span class="pwX"><span class="bx n1"></span><span class="bx up"></span></span>`, IXX = (b, n, key) => key ? GN(pwQ(b, n)) : `<span class="pwX"><span class="pwN">${b}</span><span class="bx up"></span></span>`;
  /* 3 → □ → □, each arrow × 3 */
  const CHN = (b, n, key) => `<div class="stp ind chn">${upTo(n).map(i => i ? `<span class="chA"><i>× ${b}</i>→</span>${key ? GN(pwV(b, i + 1)) : `<span class="bx ch${n > 5 ? " s" : ""}"></span>`}` : `<span class="chN">${b}</span>`).join("")}</div>`;
  const TX = (heads, rows, key, cls) => TQF(heads, rows, key, "pxT " + (cls || ""));
  const PWX_ = [[[2, 3], [3, 3], [2, 4], [5, 2], [4, 3], [2, 5], [6, 2], [3, 4], [8, 2], [5, 3], [7, 2], [9, 2]], [[2, 6], [3, 4], [5, 3], [10, 4], [2, 5], [4, 4], [6, 3], [12, 2], [11, 2], [3, 5], [4, 3], [10, 3]], [[2, 7], [5, 4], [3, 5], [7, 3], [15, 2], [2, 8], [6, 4], [9, 3], [20, 3], [8, 3], [4, 5], [13, 2]], [[2, 10], [3, 6], [12, 3], [5, 5], [7, 4], [30, 3], [25, 2], [2, 9], [6, 5], [11, 3], [50, 3], [4, 6]]];
  /* the cards to put in order stand before the lines for working */
  const ordX = f => (...a) => { const q = f(...a), g = q && q.steps; if(g) q.steps = (L, key) => g(L, key).replace(/^(<div class="say ind">(?:<div class="wl"><\/div>)+<\/div>)(<div class="rBank ind">.*?<\/div>)/, "$2$1"); return q; };
  const sqG = n => { const s = 26, W = n * s + 4; let d = ""; for(let k = 0; k <= n; k++) d += `M2 ${2 + k * s}H${2 + n * s}M${2 + k * s} 2V${2 + n * s}`; return `<svg class="pcPic fqP inkI" viewBox="0 0 ${W} ${W}" role="img" aria-label="A square made of small squares, ${n} in each row"><path d="${d}" stroke="${INKX}" stroke-width="1.7" fill="none"/></svg>`; };
  const cuG = n => { const s = 27, q = 12, S = n * s, Q = n * q, W = S + Q + 4, X = (x, z) => 2 + x * s + z * q, Y = (y, z) => 2 + Q + y * s - z * q; let d = ""; for(let k = 0; k <= n; k++){ d += `M${X(0, 0)} ${Y(k, 0)}H${X(n, 0)}M${X(k, 0)} ${Y(0, 0)}V${Y(n, 0)}M${X(0, k)} ${Y(0, k)}H${X(n, k)}M${X(k, 0)} ${Y(0, 0)}L${X(k, n)} ${Y(0, n)}M${X(n, k)} ${Y(0, k)}V${Y(n, k)}M${X(n, 0)} ${Y(k, 0)}L${X(n, n)} ${Y(k, n)}`; } return `<svg class="pcPic fqP inkI" viewBox="0 0 ${W} ${W}" role="img" aria-label="A cube made of small cubes, ${n} along each edge"><rect x="2" y="${2 + Q}" width="${S}" height="${S}" fill="#fff"/><path d="M2 ${2 + Q}L${2 + Q} 2H${W - 2}L${W - 2 - Q} ${2 + Q}Z" fill="${GRX}"/><path d="M${W - 2 - Q} ${2 + Q}L${W - 2} 2V${2 + S}L${W - 2 - Q} ${W - 2}Z" fill="#cbd5e1"/><path d="${d}" stroke="${INKX}" stroke-width="1.6" fill="none" stroke-linejoin="round"/></svg>`; };
  /* =====================================================================
     POWERS AND PRIME FACTORS (tools/indices-quiz/ws/pws.js): the sections
     and their questions. Powers (A to H): what an index says, writing a
     power, working it out, squares and cubes, powers of 10, what comes
     first, comparing, missing numbers. Prime factors (I to N): tests,
     primes, factor trees, reading what goes in, square and cube numbers.
     R is a page of cards to cut out and match. The quizzes' own questions
     come through ratios-quiz's ws/rcom.js.
     ===================================================================== */
  const SQC = n => n === 2 ? "squared" : n === 3 ? "cubed" : "", sayP = (b, n) => SQC(n) ? `${b} ${SQC(n)}` : `${b} to the power of ${n}`;

  /* ---------- A: the table: base, index, in full, in words ---------- */
  function wSayX(level, i, o, used){
    const li = li_(level), R = uq(used, () => { const S = shuffle(li === 0 ? [[5, 3], [2, 4], [7, 2], [4, 3], [3, 4], [6, 2], [9, 2], [3, 5], [8, 3]] : li === 1 ? [[7, 4], [2, 6], [9, 3], [10, 5], [5, 4], [12, 2], [6, 3], [8, 5]] : li === 2 ? [[11, 3], [2, 7], [15, 2], [6, 5], [20, 3], [3, 6], [12, 4], [9, 5]] : [[13, 4], [25, 3], [2, 8], [100, 2], [7, 6], [30, 3], [16, 4]]), T = []; for(const z of S){ if(!T.some(y => y[0] === z[0] || y[1] === z[1] && li < 2)) T.push(z); if(T.length === 4) break; } return T.length < 4 ? null : T; }, z => "A" + JSON.stringify(z));
    /* what is given in each row: p the power, f in full, b the base and the index, w the words */
    const g = [["p", "p", "f", "p"], ["p", "f", "p", "b"], ["f", "b", "w", "p"], ["w", "f", "b", "w"]][li], a = (h, on) => on ? h : { a:h };
    return PRQ("sy" + JSON.stringify(R), { full:true, cc:"wsWide", ask:"Fill in the table.", steps:(L, key) => TX(["Power", "Base", "Index", "Written in full", "In words"], R.map(([b, n], j) => [a(pwQ(b, n), g[j] === "p"), a(String(b), g[j] === "b"), a(String(n), g[j] === "b"), a(XF(b, n), g[j] === "f"), a(sayP(b, n), g[j] === "w")]), key, "say"), why:"The index counts how many of the base are multiplied." });
  }
  /* ---------- B: write it as a power ---------- */
  function wWriteX(level, i, o, used){
    const li = li_(level), one = () => { if(li < 2) return [[pick(li ? [7, 9, 10, 12, 11, 6] : [2, 3, 4, 5, 6, 8]), rnd(2, li ? 6 : 5)]]; const B = shuffle(li === 2 ? [2, 3, 5, 7, 11] : [2, 3, 5, 7]), k = li === 2 ? 2 : 3; return B.slice(0, k).sort((x, y) => x - y).map(b => [b, rnd(1, k === 2 ? 4 : 3)]); }, nice = E => sumL(E.map(z => z[1])) < 7 && (li < 2 || E.some(z => z[1] > 1));
    const S = uq(used, () => { const Z = []; let t = 0; while(Z.length < 4 && t++ < 90){ const E = one(); if(nice(E) && !Z.some(y => JSON.stringify(y) === JSON.stringify(E) || li < 2 && y[0][0] === E[0][0])) Z.push(E); } return Z.length < 4 ? null : Z; }, z => "B" + JSON.stringify(z)), M = S.map(E => { const L = E.flatMap(([b, n]) => Array(n).fill(b)); return li > 2 ? until(() => shuffle(L), y => y.join() !== L.join()) || L : L; });
    return PRQ("wr" + JSON.stringify(S), { full:true, cc:"wsLong", ask:li < 2 ? "Write each one as a power." : "Write each one in index notation. Use each base once.", steps:(L, key) => PARTS(S.map((E, j) => [`${xs(M[j])} =`, li < 2 && L <= 1 && !key ? "" : Hq(ixS(E)), "m"]), key).replace(/<span class="ln sh m"><\/span>/g, li < 2 && L <= 1 ? PWX(0, 0) : '<span class="ln sh m"></span>'), why:"" });
  }
  /* ---------- C: work it out ---------- */
  function wValX(level, i, o, used){
    const [b, n] = uq(used, () => pick(PWX_[li_(level)]), z => "C" + z), v = pwV(b, n);
    return PRQ("vl" + b + "|" + n, { ask:`Work out ${pwQ(b, n)}.`, steps:(L, key) => (L >= 3 ? key ? "" : wls(2) : `<div class="stp ind">${WD0("In full:")}${L === 0 && !key ? `<span class="nwf">${XF(b, n)}</span>` : key ? GN(XF(b, n)) : LNF("wm")}</div>`) + (L <= 1 ? CHN(b, n, key) : "") + (L === 2 && !key ? wls(1) : "") + row(`<span class="nwf">${pwQ(b, n)} = ${key ? GN(v) : LNF("s")}</span>`), why:"" });
  }
  /* ---------- D: square numbers and cube numbers ---------- */
  function wSqCu(level, i, o, used){
    const li = li_(level), sec = i % 2;
    if(li < 2){ const n = uq(used, () => sec ? rnd(2, li ? 5 : 4) : rnd(3, li ? 9 : 7), z => "D" + sec + z), P = () => picS(sec ? cuG(n) : sqG(n), .172, 42); return PRQ((sec ? "cu" : "sq") + n, { cc:"wsSolid", ask:sec ? "How many small cubes are in this cube? Write it as a power first." : "How many small squares are there? Write it as a power first.", fig:P, figKey:P, steps:(L, key) => `<div class="stp ind">${PWX(n, sec ? 3 : 2, key)}<span class="wt">=</span>${key ? GN(pwV(n, sec ? 3 : 2)) : LNF("s")}</div>` + (li ? `<div class="stp ind">${WD0("In words:")}${key ? GN(sayP(n, sec ? 3 : 2)) : LNF("w")}</div>` : ""), why:sec ? `${n} layers of ${n} rows of ${n}.` : `${n} rows of ${n}.` }); }
    if(li === 2){ const z = uq(used, () => { const S = shuffle(upTo(15).map(k => k + 1).filter(k => k > 5)), C = shuffle([3, 4, 5, 6, 10]); return [[S[0], 2], [C[0], 3], [S[1], 2], [C[1], 3]]; }, y => "D" + JSON.stringify(y)); return PRQ("dd" + JSON.stringify(z), { full:true, cc:"wsLong", ask:"Work these out.", steps:(L, key) => PARTS(z.map(([b, n], j) => [j < 2 ? `${sayP(b, n)} =` : `${pwQ(b, n)} =`, nS(pwV(b, n)), "m"]), key), why:"" }); }
    const z = uq(used, () => { const a = rnd(11, 19), c = rnd(4, 9), lo = a * a - rnd(4, 2 * a - 4), hi = a * a + rnd(4, 2 * a - 2), L = c ** 3 - rnd(5, 40), H = c ** 3 + rnd(5, 50); return { a, c, lo, hi, L, H }; }, y => "D" + y.a + y.c), one = (x, y, p) => upTo(60).filter(k => k ** p > x && k ** p < y).length === 1; if(!one(z.lo, z.hi, 2) || !one(z.L, z.H, 3)) return wSqCu(level, i, o, used);
    return PRQ("db" + JSON.stringify(z), { full:true, cc:"wsLong", ask:"Find each number.", steps:(L, key) => PARTS([[`The square number between ${z.lo} and ${z.hi}`, `${z.a * z.a} = ${pwQ(z.a, 2)}`, "m"], [`The cube number between ${z.L} and ${z.H}`, `${z.c ** 3} = ${pwQ(z.c, 3)}`, "m"]], key, true), why:"" });
  }
  /* ---------- E: powers of 10 ---------- */
  function wTenX(level, i, o, used){
    const li = li_(level), wd = n => TENW[n] || "", a = (h, on) => on ? h : { a:h };
    if(li < 2 && i % 2 === 0){ const R = uq(used, () => { const N = shuffle([2, 3, 4, 5, 6]).slice(0, 4), G = shuffle(["p", "f", "v", "w"]); return N.map((n, j) => [n, li ? G[j] : ["p", "p", "v", "f"][j]]).filter(z => z[1] !== "f" || z[0] < 6); }, z => "E" + JSON.stringify(z)); return PRQ("tn" + JSON.stringify(R), { full:true, cc:"wsWide", ask:"Fill in the table.", steps:(L, key) => TX(["Power", "Written in full", "Number", "In words"], R.map(([n, g]) => [a(pwQ(10, n), g === "p"), a(XF(10, n), g === "f"), a(nS(pwV(10, n)), g === "v"), a(wd(n), g === "w")]), key, "ten"), why:"The index is the number of zeros after the 1." }); }
    const Z = uq(used, () => { const D = shuffle([2, 3, 4, 5, 6, 7, 8, 9]), N = shuffle(li < 2 ? [2, 3, 4, 5] : [3, 4, 5, 6]); return li === 3 ? [[25, N[0], 0], [12, N[1], 1], [D[0], N[2], 1], [D[1] * 10 + D[2], N[3] - 1, 0]] : [[D[0], N[0], 0], [D[1], N[1], 0], [D[2], N[2], li > 1 ? 1 : 0], [D[3], N[3], li > 1 ? 1 : 0]]; }, z => "E" + JSON.stringify(z));
    return PRQ("ta" + JSON.stringify(Z), { full:li > 1, cc:li > 1 ? "wsLong" : "", ask:li > 1 ? "Write the number, or the missing index." : "Write each one as a number.", steps:(L, key) => `<div class="fGrid ind">${Z.map(([d, n, r], j) => `<div class="fPart"><span class="dL">${"abcd"[j]}</span><span class="fQ">${r ? `${nS(d * pwV(10, n))} = ${d} ×` : Hq(`${d} × 10^${n}`) + " ="}</span>${r ? IXX(10, n, key) : key ? `<span class="dA">${nS(d * pwV(10, n))}</span>` : '<span class="ln sh m"></span>'}</div>`).join("")}</div>`, why:"The index belongs only to the 10." });
  }
  /* ---------- F: what comes first? ---------- */
  function wOrdX(level, i, o, used){
    const li = li_(level); if(li === 3 && i % 3 === 2) return rq(used, [paperX(pwBr)], level, "F"); let last = null; const q = rq(used, [paperX(l => (last = pwOrd(l)))], level, "F"), s = last && last.steps[0]; if(!q) return q; const P = [...String(last.q).matchAll(/<span class="pB">(\d+)<\/span><sup class="pI">(\d+)<\/sup>/g)].map(m => [+m[1], +m[2]]).filter((z, j, L) => L.findIndex(y => y.join() === z.join()) === j), br = /\(/.test(plainT(last.q));
    q.steps = (L, key) => (L === 0 && !br ? P.map(([b, n]) => row(WD0("The power first:"), `<span class="nwf">${pwQ(b, n)} = ${key ? GN(pwV(b, n)) : LNF("xs")}</span>`)).join("") + (key ? "" : wls(1)) : key ? "" : wls(L <= 1 ? 2 : 3)) + ANS("Answer:", nS(s.fields[0].ans), key); return q;
  }
  /* ---------- G: compare · H: missing numbers ---------- */
  const wCmpX = ordX(oneX({ sweet:[pwCmp, asR(pwMany, "mild")], mild:[pwCmp, pwMany], medium:[pwOrder, pwMany, asR(pwCmp, "mild")], spicy:[pwOrder, asR(pwMany, "medium")] }, "G"));
  function wMissX(level, i, o, used){
    const li = li_(level);     if(i % 2){ return rq(used, [paperX(pwNext)], level, "H"); }
    const Z = uq(used, () => { const S = shuffle(PWX_[li].concat(li > 2 ? PWX_[2] : [])).filter(z => pwV(...z) < 2000 && ![[2, 4], [4, 2]].some(y => y.join() === z.join())), k = [0, 1, 0, 1]; return S.slice(0, 4).map((z, j) => [z[0], z[1], k[j]]); }, z => "H" + JSON.stringify(z));
    return PRQ("ms" + JSON.stringify(Z), { ask:"Write each missing number.", steps:(L, key) => `<div class="fGrid ind">${Z.map(([b, n, w], j) => `<div class="fPart"><span class="dL">${"abcd"[j]}</span>${key ? GN(pwQ(b, n)) : w ? `<span class="pwX"><span class="bx n1"></span><span class="pwU">${n}</span></span>` : IXX(b, n)}<span class="fQ">= ${nS(pwV(b, n))}</span></div>`).join("")}</div>`, why:"" });
  }

  /* ---------- I: which numbers go in? ---------- */
  const dvs = [[2, 5, 10], [2, 3, 4, 5, 10], [2, 3, 4, 5, 6, 10], [2, 3, 4, 5, 6, 10]];
  function wDivX(level, i, o, used){
    const li = li_(level), D = dvs[li], N = uq(used, () => { const L = []; let t = 0; const one = () => li === 0 ? pick([rnd(12, 98) * 10, rnd(21, 98) * 5, rnd(101, 989), rnd(51, 480) * 2]) : li === 1 ? rnd(102, 996) : li === 2 ? rnd(1002, 9990) : rnd(10002, 99990), n = li ? 5 : 4; while(L.length < n && t++ < 400){ const v = one(), k = D.filter(d => v % d === 0).length; if(!L.includes(v) && (L.length < n - 1 ? k > 0 : true) && (li === 0 || k < D.length)) L.push(v); } return L.length === n && D.every(d => L.some(v => v % d === 0) && L.some(v => v % d)) ? L : null; }, z => "I" + z);
    return PRQ("dv" + N, { full:true, cc:"wsWide", ask:`Tick every number that goes in exactly. Use the tests${li < 2 ? "" : ", and don’t divide"}.`, steps:(L, key) => TX([""].concat(D.map(String)), N.map(v => [nS(v)].concat(D.map(d => ({ a:v % d ? "–" : "✓" })))), key, "div") + (li > 1 ? `<div class="stp ind">${WD0(li > 2 ? `Write a ${"five"}-digit number that all six go into:` : "Write a number that all six go into:")}${key ? GN(li > 2 ? "one way: 12 000" : "one way: 60") : LNF("s")}</div>` : ""), why:li > 1 ? "All six go in when 3, 4 and 5 do: any number in the 60 times table." : "" });
  }
  /* ---------- J: how do you know? ---------- */
  const wWhyX = oneX({ sweet:[pfWhy], mild:[pfWhy, asR(pfGap, "medium")], medium:[pfGap, asR(pfWhy, "mild")], spicy:[pfGap] }, "J");
  /* ---------- K: prime, or two numbers multiplied? ---------- */
  function wPrimeX(level, i, o, used){
    const li = li_(level), pr = upTo(180).filter(isPr), pool = li === 0 ? [2, 29, 9, 15, 21, 25, 27, 14] : li === 1 ? [49, 33, 35, 39, 45, 26, 51] : li === 2 ? [51, 57, 87, 91, 77, 69, 63, 93, 81] : [119, 133, 143, 111, 117, 123, 129, 141, 159, 161, 169, 153], PL = pr.filter(p => li === 0 ? p < 30 : li === 1 ? p > 10 && p < 50 : li === 2 ? p > 40 && p < 100 : p > 100 && p < 170);
    const S = uq(used, () => { const fresh = (L, n) => { const N = shuffle(L), A = N.filter(v => !used.has("Kn" + v)); return A.concat(N.filter(v => !A.includes(v))).slice(0, n); }; return shuffle(fresh(PL, 3).concat(fresh(pool.filter(v => !isPr(v)), 3))); }, z => "K" + z.slice().sort((a, b) => a - b)), _ = S.forEach(v => used.add("Kn" + v)), f = v => isPr(v) ? "prime" : ((p => `${p[0]} × ${p[1]}`)(prsQ(v)[0]));
    return PRQ("pr" + S, { full:li > 1, cc:li > 1 ? "wsLong" : "", ask:"Which are prime? Write “prime”, or write the number as two smaller numbers multiplied.", steps:(L, key) => PARTS(S.map(v => [String(v), f(v), "m"]), key), why:S.some(v => !isPr(v) && prsQ(v).length > 1) ? "There can be other ways to break up a number that isn’t prime." : "" });
  }

  /* ---------- L: factor trees ---------- */
  function treeP(T, o){
    o = o || {}; const L = trLay(T), cw = 66, rh = 62, r = 25, W = Math.max(L.n * cw, 130), H = L.h * rh + 2 * r + 6, P = z => [z._x * cw + (W - L.n * cw) / 2, z._d * rh + r + 3];
    return `<svg class="pcPic fqP inkI" viewBox="0 0 ${f1n(W)} ${H}" role="img" aria-label="A factor tree for ${T.v}${o.q ? ", with some of the numbers missing" : ""}">${L.E.map(([a, b]) => { const p = P(a), q = P(b); return `<path d="M${f1n(p[0])} ${f1n(p[1])}L${f1n(q[0])} ${f1n(q[1])}" stroke="#64748b" stroke-width="2"/>`; }).join("")}${L.N.map(({ t }) => { const [x, y] = P(t), hid = o.q && o.q.includes(t.id), end = !t.c, f = String(t.v).length > 3 ? 17 : 21; return `<ellipse cx="${f1n(x)}" cy="${f1n(y)}" rx="${r}" ry="${r}" fill="#fff" stroke="${INKX}" stroke-width="${end ? 2.8 : 1.6}"/>${hid && !o.key ? "" : `<text x="${f1n(x)}" y="${f1n(y + f * .34)}" font-size="${f}" text-anchor="middle" fill="${hid || o.all && t.id !== "r" ? KOK : INKX}">${t.v}</text>`}`; }).join("")}</svg>`;
  }
  const TRX = [[12, 18, 20, 24, 28, 30, 36, 40, 42, 45, 50, 54, 60, 63, 66, 70], [48, 56, 72, 75, 80, 84, 90, 96, 98, 100, 108, 120, 126, 132, 140, 150], [144, 162, 168, 176, 180, 196, 200, 216, 225, 240, 252, 264, 270, 280, 294, 300], [324, 360, 392, 396, 420, 432, 450, 500, 504, 540, 588, 600, 630, 675, 720, 756, 792, 900]];
  function wTreeX(level, i, o, used){
    const li = li_(level), N = uq(used, () => pick(TRX[li]), z => "L" + z), pr = prsQ(N), p = pick(pr.slice(-2)), T = trAll(p.every(isPr) ? TRN(N) : { v:N, id:"r", c:[TRN(p[0], "r0"), TRN(p[1], "r1")] }), all = []; (function go(t){ if(t.id !== "r") all.push(t); if(t.c) t.c.forEach(go); })(T);
    /* Sweet: the first number of each pair is there. Mild: only the first split is there. */
    const hid = li === 0 ? all.filter(t => t.id.endsWith("1")).map(t => t.id) : all.filter(t => t.id.length > 2).map(t => t.id), q = hid.length ? hid : all.map(t => t.id), E = xpo(N), fr = L => L <= 1;
    const box = `<div class="drawBox sb ind" style="height:calc(${li > 2 ? 52 : 44}mm * var(--fs))"></div>`;
    return PRQ("tr" + N, { cc:"wsTree", ask:li < 2 ? `Finish the factor tree for ${nS(N)}. Then write ${nS(N)} in index form.` : `Draw a factor tree for ${nS(N)}. Then write ${nS(N)} in index form.`, fig:L => fr(L) || li < 2 ? picS(treeP(T, { q }), .172, HALFW) : box, figKey:L => fr(L) || li < 2 ? picS(treeP(T, { q, key:true }), .172, HALFW) : picS(treeP(T, { all:true }), .155, 62),
      steps:(L, key) => `<div class="stp ind"><span class="nwf">${nS(N)} = ${key ? GN(IXH(E)) : L === 0 ? E.map(([p]) => IXX(p, 1)).join('<span class="wt">×</span>') : LNF("wm")}</span></div>`, why:li > 1 ? "This is one tree. Every tree ends with the same primes." : "" });
  }
  /* ---------- M: read the prime factors ---------- */
  const wReadX = oneX({ sweet:[pfRead, pfBack], mild:[pfRead, pfBack], medium:[pfRead, asR(pfBack, "mild")], spicy:[pfRead] }, "M");
  /* ---------- N: square numbers and cube numbers ---------- */
  const wSqPf = oneX({ sweet:[pfSq], mild:[pfSq], medium:[pfSq], spicy:[pfSq] }, "N");
  /* ---------- O: spot the mistake · P: make one ---------- */
  const wMisX = oneX({ sweet:[pwMis, pfMis], mild:[pwMis, pfMis], medium:[pwMis, pfMis], spicy:[pwMis, pfMis, pwAsn, pfAsn] }, "O", { full:true });
  function wMakeX(level, i, o, used){
    const li = li_(level), H = (sig, ask, h, why, n) => PRQ(sig, { full:true, ask, steps:(L, key) => (key ? "" : wls(n || 1)) + ANS("Answer:", h, key), why });
    const F = [() => { const [a, b] = uq(used, () => pick([[5, 2], [3, 2], [2, 5], [2, 3], [3, 5], [4, 5]]), z => "P1" + z), v = upTo(990).find(k => k > 100 && k % a === 0 && k % b); return H("mk" + a + b, `Write a three-digit number that ${a} goes into, but ${b} doesn’t.`, `one way: ${v}`, `Check: ${a} goes into ${v}, and ${b} doesn’t.`); },
      () => { const v = uq(used, () => pick([16, 64, 81, 256, 625, 729]), z => "P2" + z), W = upTo(30).flatMap(b => upTo(11).filter(n => n > 1 && b > 1 && pwV(b, n) === v).map(n => [b, n])); return H("mv" + v, `Write ${v} as a power in two different ways. Each index must be 2 or more.`, W.map(z => pwQ(...z)).join(" and "), `Each one is worth ${v}.`); },
      () => { const [a, b] = uq(used, () => pick([[2, 3], [2, 5], [3, 5], [2, 7]]), z => "P3" + z), v = a * a * b, w = a * b * b; return H("mp" + a + b, `Write two different numbers whose only prime factors are ${a} and ${b}. Write each one in index form as well.`, `one way: ${v} = ${IXH(v)} and ${w} = ${IXH(w)}`, "", 2); }];
    if(li < 2) return F[i % 3](); return i % 2 ? F[i % 4 === 1 ? 2 : 1]() : rq(used, [paperX(pfMake), paperX(asR(pfMake, "medium"))], level, "P", { full:true, n:2 });
  }
  /* ---------- Q: fluency ---------- */
  function wFluX(level, i, o, used){
    const li = li_(level), S = uq(used, () => shuffle(li < 2 ? PWX_[li] : PWX_[1].concat(PWX_[2])).slice(0, 8), z => "Q" + JSON.stringify(z)); return PRQ("fl" + JSON.stringify(S), { full:true, cc:"wsFlu", ask:"Work these out.", steps:(L, key) => PARTS(S.map(([b, n]) => [`${pwQ(b, n)} =`, nS(pwV(b, n)), "m"]), key), why:"" });
  }
  /* ---------- R: cards to cut out and match ---------- */
  function wCardsX(level, i, o, used){
    const S = shuffle([[2, 3], [3, 2], [2, 5], [5, 2]]), ord = () => shuffle([0, 1, 2, 3]), B = ord(), C = ord(), D = ord(), card1 = (n, h, c) => `<span class="cuC cdS pxC ${c || ""}"><b class="cdN">${n}</b>${h}</span>`, big = h => `<span class="cdE">${h}</span>`;
    const pic = ([b, n]) => { const v = pwV(b, n), per = b === 2 ? n === 3 ? 4 : 8 : b, rows = v / per, s = 17; let h = ""; upTo(rows).forEach(y => upTo(per).forEach(x => { h += `<ellipse cx="${10 + x * s}" cy="${10 + y * s}" rx="6.4" ry="6.4" fill="#fff" stroke="${INKX}" stroke-width="1.7"/>`; })); return picS(`<svg class="pcPic fqP inkI" viewBox="0 0 ${per * s + 4} ${rows * s + 4}" role="img" aria-label="${v} dots">${h}</svg>`, .172, 30); };
    const G = `<div class="cuG cdG">${[0, 1, 2, 3].map(r => card1(r + 1, big(pwQ(...S[r]))) + card1("ABCD"[r], big(XF(...S[B[r]]))) + card1("PQRS"[r], big(nS(pwV(...S[C[r]])))) + card1("WXYZ"[r], pic(S[D[r]]))).join("")}</div>`;
    return PRQ("cards" + S.join() + B + C + D, { full:true, cc:"wsCut", ask:"Cut out the cards and shuffle them. Match each power with how it is written in full, what it is worth and its dots. Two pairs of powers use the same two numbers. Why aren’t they worth the same?", fig:() => G, figKey:() => "", steps:(L, key) => key ? S.map((z, r) => row(gK(`${r + 1}: ${"ABCD"[B.indexOf(r)]}, ${"PQRS"[C.indexOf(r)]}, ${"WXYZ"[D.indexOf(r)]}`), WD0(`${pwQ(...z)} = ${nS(pwV(...z))}`))).join("") : `<div class="stp ind">${WD0("They aren’t worth the same because")}</div>` + wls(1), why:"The base is the number that is multiplied, and the index counts how many of them there are. Swap them and you multiply different numbers." });
  }

  /* ---------- the page ---------- */
  const TYPES = [
    T_("A", "#1d4ed8", "#eff6ff", 1, "What does an index say?", "A table: base, index, written in full, in words.", "4³ is 4 × 4 × 4: “4 cubed”", "What is multiplied, and how many of them?", SAFE(wSayX), { max:6 }),
    T_("B", "#6d28d9", "#faf5ff", 2, "Write it as a power", "Four products to write in index notation.", "5 × 5 × 5 = 5³", "Count the numbers, not the × signs.", SAFE(wWriteX), { max:12 }),
    T_("C", "#0f766e", "#f0fdfa", 2, "Work it out", "In full, then one step at a time.", "2⁴: 2, 4, 8, 16", "Multiply, again and again.", SAFE(wValX), { max:12 }),
    T_("D", "#b45309", "#fffbeb", 2, "Square numbers and cube numbers", "Squares and cubes to count. Then without the picture.", "4 rows of 4: 4² = 16", "Why do we say “squared” and “cubed”?", SAFE(wSqCu), { max:8 }),
    T_("E", "#be185d", "#fdf2f8", 1, "Powers of 10", "A table, then numbers such as 7 × 10⁴.", "10⁴ = 10 000: four zeros", "What does the index tell you?", SAFE(wTenX), { max:6 }),
    T_("F", "#0369a1", "#f0f9ff", 2, "What comes first?", "Powers with +, −, × and brackets.", "2 × 3² = 2 × 9 = 18", "What does the index belong to?", SAFE(wOrdX), { max:12 }),
    T_("G", "#a16207", "#fefce8", 2, "Larger, smaller or the same?", "Compare powers, put them in order, find the ones that match.", "2⁵ = 32 and 5² = 25", "Work them out if you aren’t sure.", SAFE(wCmpX), { max:8 }),
    T_("H", "#15803d", "#f0fdf4", 2, "Missing numbers", "Find the base or the index, and use one power to find the next.", "2 to what power is 32?", "Multiply until you get there.", SAFE(wMissX), { max:8 }),
    T_("I", "#7c2d12", "#fff7ed", 1, "Which numbers go in?", "A table to tick, with the tests for 2, 3, 4, 5, 6 and 10.", "372: 3 + 7 + 2 = 12, so 3 goes in", "Which digits do you need to look at?", SAFE(wDivX), { max:5 }),
    T_("J", "#7c3aed", "#f5f3ff", 2, "How do you know?", "Choose the reason, or find the missing digit.", "4 goes into 316, because 4 goes into 16", "Say why, without dividing.", SAFE(wWhyX), { max:10 }),
    T_("K", "#4338ca", "#eef2ff", 2, "Prime, or not?", "Six numbers. Break up the ones that aren’t prime.", "51 = 3 × 17, so it isn’t prime", "Try 2, 3, 5, 7 and 11.", SAFE(wPrimeX), { max:6 }),
    T_("L", "#0e7490", "#ecfeff", 2, "Factor trees", "Finish a tree, or draw one. Then write the number in index form.", "60 = 2² × 3 × 5", "Stop when every end is prime.", SAFE(wTreeX), { max:12 }),
    T_("M", "#1e40af", "#eff6ff", 2, "Use the prime factors", "What goes into a number, read from its prime factors.", "60 = 2² × 3 × 5, so 12 goes in", "Are they all there?", SAFE(wReadX), { max:12 }),
    T_("N", "#166534", "#f0fdf4", 2, "Is it a square number?", "Share the prime factors into equal groups.", "2² × 3²: 6 and 6, so 6²", "Can they be shared equally?", SAFE(wSqPf), { max:8 }),
    T_("O", "#b91c1c", "#fef2f2", 1, "Spot the mistake", "Somebody’s reasoning to put right. At Spicy: always, sometimes or never.", "“3⁴ is 12”", "What went wrong?", SAFE(wMisX), { max:10 }),
    T_("P", "#334155", "#f8fafc", 1, "Make one to fit", "Numbers to find, with more than one answer.", "3 goes in, 5 doesn’t", "Start with what it has to have.", SAFE(wMakeX), { max:5 }),
    T_("Q", "#475569", "#f8fafc", 1, "Fluency: powers", "Eight powers to work out.", "3⁴ = 81", "Quick ones.", SAFE(wFluX), { max:8, off:true, tag:"extra", tagCls:"extra" }),
    T_("R", "#334155", "#f8fafc", 1, "Cards to cut out and match", "A page to do: four powers, written in full, worked out and in dots.", "2³ or 3²?", "What is the same? What is different?", SAFE(wCardsX), { max:1, off:true, tag:"scissors", tagCls:"extra" })
  ];
  function example(o){
    OPTS = o; const S = "ABCDEFGHIJKLMNOPQ".split("").filter(onT); if(!S.length) return ""; const pw = S.some(k => "ABCDEFGHQ".includes(k)), pf = S.some(k => "IJKLMN".includes(k)), A = [["Say it", "five 2s, multiplied", "2 is the base, 5 is the index"], ["In full", XF(2, 5), ""], ["Work it out", Hq("2, 4, 8, 16, 32"), "multiply by 2 each time"], ["Answer", Hq("2^5 = 32"), "not 2 × 5, which is 10"]];
    const T = trAll({ v:60, id:"r", c:[TRN(6, "r0"), TRN(10, "r1")] }), B = [["Break it up", Hq("60 = 6 × 10"), "any two numbers will do"], ["Keep going", `${Hq("6 = 2 × 3")}, ${Hq("10 = 2 × 5")}`, "stop when every end is prime"], ["Index form", Hq("60 = 2^2 × 3 × 5"), "two 2s, one 3, one 5"]];
    if(pf && !pw) return exS(picS(treeP(T), .13, 46), "write 60 as a product of its prime factors", B); const E1 = exS("", `work out ${pwQ(2, 5)}`, A); return pf ? `<div class="ex2">${E1}${exS(picS(treeP(T), .13, 46), "write 60 as a product of its prime factors", B)}</div>` : E1;
  }
  startPage({ title:"Powers and Prime Factors", paper:"Powers and Prime Factors", code:() => "Stage 4 · MA4‑IND‑C‑01",
    types:TYPES, levels:LV_(["powers written in full for you, trees with some of the numbers in", "the same frames, with less filled in", "write it in full, and draw the tree yourself", "larger numbers, blank lines, and “explain it”"]), example,
    yourTurn:ytR([["AB", `Write ${pwQ(6, 4)} in three different ways.`], ["C", `A friend says ${pwQ(3, 4)} is 12. What would you draw or write to show them?`], ["D", "How many small squares do you add to go from a 5 by 5 square to a 6 by 6 square? Try the next one."], ["E", "Write three things in the world that you would count with a power of 10."], ["F", `Put brackets in ${Hq("2 + 3 × 4^2")} to make it as large as you can.`], ["GH", "Find two different powers that are worth the same."], ["IJ", "Write a four-digit number that 2, 3, 4, 5, 6 and 10 all go into. How did you know?"], ["K", "Is there a prime number that ends in 5? Is there another one?"], ["L", "Draw three different factor trees for 72. What is the same at the end?"], ["MN", `A number is ${Hq("2^3 × 3^2")}. Write everything you can say about it without working it out.`], ["O", "Write a mistake that somebody could make here. What would you say to them?"]], ["Which question made you think the most? Why?", "Write a question like one of these for a friend, and its answer."]),
    api:{ treeP, sqG, cuG } });
