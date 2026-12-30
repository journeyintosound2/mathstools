  /* =====================================================================
     KITES AND COMPOSITE SHAPES: THE WORKSHEET'S BANK (built file: do not edit)
     Written by tools/area-4-quiz/build.py: the engines of the teaching tools, cut from their pages and
     wrapped; the quizzes' question makers; then the linear, functions, fractions and ratios families' ws
     files, and this family's ws/kcs.js. Change a tool's maths or these files, then re-run build.py
     and tools/worksheet-frame/rebuild.py . kites-and-composite-shapes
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
ENG.hf = (function(HOOK){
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
     HOW MANY FORMULAS DO YOU NEED?: settings
     ===================================================================== */
  const STORE = "mmt.howManyFormulas.v1";
  const TABS = [1, 2, 3, 4];
  const TAG = { 1:"Half the box", 2:"A rhombus", 3:"Shrink the top", 4:"One idea" };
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


  /* ================= relate/heights.js: a base and the height that goes with it (the Stage 4 Area series) =================
     After stage.js, bits.js, steps.js and parts.js. Shapes are lists of corners in cm, y up, in order (either way round). Side i runs from corner i to corner i + 1.
       facts      areaP(P) · bsP(P, i) side i: { p, q, L its length, d along it, n into the shape } · hiP(P, i) the height that goes with it, always worked out from the area · apP(P, i) the corner the height comes down from (one whose foot is on the side, if there is one) · ftP(P, i) how far along the side its foot is (less than 0 or more than L: outside) · rtP(P, i) the turn that puts side i at the bottom
       making     triB(b, h, x) base b, top corner x along and h up · parB(b, h, x) · triS3([a, b, c]) from three sides, a at the bottom · parS(p, q, hp) two sides and the height for p
       bhS        one shape. State: { m:"bh", P, b the base (null: none yet), rot, h 0..1 the height drawn up from its foot, sq:{ at, on } a set square that slides along the base, sl:[words for each side], hs:i a side that is a height, hl words for the height, ra:[corners with a right angle]
                    xl:[{ p, q, n letter, w words, c colour, r:{ p, d, n } right angle, e:[p, q] the base line made longer }] other lines · pt:[{ p, n, st "g" "r" }] places · loc:[distances from the base] lines level with it · gh:[P] dashed outlines · cp:[P] copies, cpo how strong · mid words in the middle · gr a grid that turns with the shape · lawn a rectangle behind it · fc "path"
                    fit:[turns] and inc:[points] and wl the widest label keep the scale the same all through a question · hd:[{ k, p }] handles · tx:[lines on top, or [words, "g"]] }
       leS        a frame that is pushed over and a stack that slides. State: { m:"le", w, fr:{ s, a the angle from the ground, mx }, st:{ h, d, mx }, for each: e, k its edge and its area in words, hl how high, sl its sloping side (slw: it has one somewhere in this question), ag the angle in words · cut 0..1 the end cut off and moved across · gr squares · hd handles, tx }
       shT(P, o)  a small one for a choice
     The scale is true: every length is drawn as long as it says. ================= */
  const HTC = { fill:"#9fdcb5", edge:"#14532d", base:"#1d4ed8", ht:"#c2410c", oth:"#475569", pale:"#dcfce7", xx:"#7c3aed" };
  const areaP = P => { let s = 0; P.forEach((p, i) => { const q = P[(i + 1) % P.length]; s += p[0] * q[1] - q[0] * p[1]; }); return Math.abs(s) / 2; };
  const cwP = P => { let s = 0; P.forEach((p, i) => { const q = P[(i + 1) % P.length]; s += p[0] * q[1] - q[0] * p[1]; }); return s < 0; };
  const bsP = (P, i) => { const p = P[i], q = P[(i + 1) % P.length], L = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1e-9, d = [(q[0] - p[0]) / L, (q[1] - p[1]) / L]; return { p, q, L, d, n:cwP(P) ? [d[1], -d[0]] : [-d[1], d[0]] }; };
  const hiP = (P, i) => areaP(P) * (P.length === 3 ? 2 : 1) / bsP(P, i).L;
  const alP = (P, i, z) => { const s = bsP(P, i); return (z[0] - s.p[0]) * s.d[0] + (z[1] - s.p[1]) * s.d[1]; };
  const apP = (P, i) => { if(P.length === 3) return (i + 2) % 3; const L = bsP(P, i).L, c = [(i + 3) % 4, (i + 2) % 4], out = j => { const x = alP(P, i, P[j]); return Math.max(0, -x, x - L); }; return out(c[0]) <= out(c[1]) + 1e-9 ? c[0] : c[1]; };
  const ftP = (P, i) => alP(P, i, P[apP(P, i)]);
  const rtP = (P, i) => { const s = bsP(P, i); return -Math.atan2(s.d[1], s.d[0]) * 180 / Math.PI; };
  const triB = (b, h, x) => [[0, 0], [b, 0], [x, h]], parB = (b, h, x) => [[0, 0], [b, 0], [b + x, h], [x, h]];
  const triS3 = s => { const [a, b, c] = s, x = (a * a + c * c - b * b) / (2 * a); return [[0, 0], [a, 0], [x, Math.sqrt(Math.max(0, c * c - x * x))]]; }, parS = (p, q, hp) => parB(p, hp, Math.sqrt(Math.max(0, q * q - hp * hp)));
  const roP = (p, r) => { const c = Math.cos(r * Math.PI / 180), s = Math.sin(r * Math.PI / 180); return [p[0] * c - p[1] * s, p[0] * s + p[1] * c]; };
  const ptL = L => L.map(p => `${f1(p[0])},${f1(p[1])}`).join(" ");

  /* the lines over the picture. What goes keeps its name; what comes has another until it is there */
  function topT(sp, b, A, B, t, op, key){
    const u = Math.min(G.u, b.h / 11), fs = u * 1.42, n = Math.max((A.tx || []).length, (B.tx || []).length), lh = fs * 1.36; if(!n) return b; const z = (L, i) => { const q = (L.tx || [])[i]; return q == null ? ["", ""] : Array.isArray(q) ? q : [q, ""]; };
    for(let i = 0; i < n; i++){ const a = z(A, i), c = z(B, i), y = b.y + fs * .95 + i * lh, put = (q, k, o) => { if(q[0] && o > .02) sp.push(txS(k + i, b.x + b.w / 2, y, q[0], { fs:Math.min(fs, (b.w - u) / Math.max(1, txW(q[0], 1))), c:q[1] === "g" ? COL.ans : q[1] === "r" ? COL.red : COL.ink, fix:true, own:true, z:4, o:op * o })); }; if(a[0] === c[0]) put(c, key, 1); else { if(t < 1) put(a, key, 1 - seg(t, 0, .4)); put(c, t < 1 ? key + "n" : key, t < 1 ? seg(t, .6, 1) : 1); } }
    const h = n * lh + fs * .15; return { x:b.x, y:b.y + h, w:b.w, h:b.h - h };
  }
  /* a label that keeps its name: between two steps the stage fades one into the other; after an answer it fades here */
  function putL(sp, key, wa, wb, t, x, y, o){
    if(G.e < 1 || t >= 1 || wa === wb){ if(wb) sp.push(txS(key, x, y, wb, o)); return; } const on = Math.abs(2 * t - 1), w = t < .5 ? wa : wb; if(w && on > .02) sp.push(txS(key, x, y, w, Object.assign({}, o, { o:(o.o == null ? 1 : o.o) * on })));
  }

  /* ---------------- one shape ---------------- */
  const bhPts = Z => Z.P.concat(Z.inc || []), bhBox = L => { const x = L.map(p => p[0]), y = L.map(p => p[1]); return [Math.min(...x), Math.min(...y), Math.max(...x), Math.max(...y)]; };
  function bhL(Z, b, u){
    const mx = Math.min(b.w * .17, txW(Z.wl || "10 cm", u * 1.18) * .8 + u * .8), mt = u * (Z.mt == null ? 1.5 : Z.mt), mb = u * 2.1, S = Math.min(...(Z.fit || [Z.rot || 0]).map(r => { const q = bhBox(bhPts(Z).map(p => roP(p, r))); return Math.min((b.w - 2 * mx) / Math.max(.01, q[2] - q[0]), (b.h - mt - mb) / Math.max(.01, q[3] - q[1])); }));
    const hi = Math.max(...(Z.fit || [Z.rot || 0]).map(r => { const q = bhBox(bhPts(Z).map(p => roP(p, r))); return q[3] - q[1]; })) * S;      // on a phone it sits right under the question
    return { S, cx:b.x + b.w / 2, cy:b.y + mt + (G.wide || G.card ? b.h - mt - mb : Math.min(hi + u * 1.2, b.h - mt - mb)) / 2 };
  }
  const sqD = (P, i) => ftP(P, i) < bsP(P, i).L * .03 ? 1 : -1;      // the set square slides point first, with its body behind it
  const sqP = (s, at, H, dir, M) => { const f = (a, h) => M([s.p[0] + s.d[0] * a + s.n[0] * h, s.p[1] + s.d[1] * a + s.n[1] * h]), z = dir, e0 = f(at, 0), eH = f(at, H), eW = f(at + z * H * .62, 0), nm9 = Math.max(0, ...[0, 1].map(j => { const hi9 = j ? G.H : G.W, v = eW[j], d9 = v - e0[j]; return v < 3 ? (3 - v) / Math.abs(d9) : v > hi9 - 3 ? (v - hi9 + 3) / Math.abs(d9) : 0; })), w = H * .62 * Math.max(.4, 1 - nm9); return { o:[e0, eH, f(at + z * w, 0)], i:[f(at + z * w * .17, H * .13), f(at + z * w * .17, H * .57), f(at + z * w * .61, H * .13)] }; };
  /* a right-angle box at z: along d, and up n */
  const raS = (M, z, d, n, k, c) => { const p = M(z), a = M([z[0] + d[0], z[1] + d[1]]), b = M([z[0] + n[0], z[1] + n[1]]), un = (v, w) => { const L = Math.hypot(w[0] - v[0], w[1] - v[1]) || 1; return [(w[0] - v[0]) / L * k, (w[1] - v[1]) / L * k]; }, e = un(p, a), f = un(p, b); return `<path d="M${f1(p[0] + e[0])} ${f1(p[1] + e[1])}l${f1(f[0])} ${f1(f[1])}l${f1(-e[0])} ${f1(-e[1])}" fill="none" stroke="${c}" stroke-width="2.2"/>`; };
  function bhS(sp, b0, A, B, t, o){
    const op = o && o.o != null ? o.o : 1; if(op < .02) return; const b1 = topT(sp, b0, A, B, t, op, "bt"), u = Math.min(G.u, b1.h / 11), a = bhL(A, b1, u), c = A === B ? a : bhL(B, b1, u), S = Math.exp(lerp(Math.log(a.S), Math.log(c.S), t)), n = (k, d) => lerp(A[k] == null ? d || 0 : +A[k], B[k] == null ? d || 0 : +B[k], t), r = n("rot"), same = A.P.length === B.P.length, P = same ? B.P.map((p, i) => [lerp(A.P[i][0], p[0], t), lerp(A.P[i][1], p[1], t)]) : B.P;
    const ct = Z => { const q = bhBox(P.concat(Z.inc || []).map(p => roP(p, r))); return [(q[0] + q[2]) / 2, (q[1] + q[3]) / 2]; }, m1 = ct(A), m2 = ct(B), m = [lerp(m1[0], m2[0], t), lerp(m1[1], m2[1], t)], cx = lerp(a.cx, c.cx, t), cy = lerp(a.cy, c.cy, t), M = p => { const q = roP(p, r); return [cx + (q[0] - m[0]) * S, cy - (q[1] - m[1]) * S]; }, inv = z => roP([(z[0] - cx) / S + m[0], (cy - z[1]) / S + m[1]], -r);
    const id = `h${G.W | 0}x${G.card ? 1 : 0}`, lines = [], lw = Math.max(3, u * .24), fs = u * 1.18, cen = P.reduce((s, p) => [s[0] + p[0] / P.length, s[1] + p[1] / P.length], [0, 0]);
    let g = `<defs><clipPath id="${id}"><rect x="${f1(b0.x)}" y="${f1(b1.y)}" width="${f1(b0.w)}" height="${f1(b1.h)}"/></clipPath></defs><g clip-path="url(#${id})">`;
    const pair = (k, f) => { const x = A[k], y = B[k]; if(JSON.stringify(x) === JSON.stringify(y)){ if(y) f(y, 1, B); } else { if(x) f(x, 1 - seg(t, 0, .4), A); if(y) f(y, seg(t, .5, 1), B); } }, pg = (Q, fill, st, sw, d, on) => `<polygon points="${ptL(Q.map(M))}" fill="${fill}" stroke="${st}" stroke-width="${sw}" stroke-linejoin="round"${d ? ` stroke-dasharray="${d}"` : ""}${on < 1 ? ` opacity="${on.toFixed(2)}"` : ""}/>`, ln = (p, q, st, sw, d, on) => { const e = M(p), f = M(q); return `<line x1="${f1(e[0])}" y1="${f1(e[1])}" x2="${f1(f[0])}" y2="${f1(f[1])}" stroke="${st}" stroke-width="${f1(sw)}" stroke-linecap="${d ? "butt" : "round"}"${d ? ` stroke-dasharray="${d}"` : ""}${on != null && on < 1 ? ` opacity="${on.toFixed(2)}"` : ""}/>`; }, seen = (p, q) => { const e = M(p), f = M(q); lines.push({ x1:e[0], y1:e[1], x2:f[0], y2:f[1] }); };
    pair("lawn", (Q, on) => { g += pg(Q, "#bbf7d0", "#15803d", 1.6, "", on); });
    const gr = n("gr"); if(gr > .02){ const q = bhBox(P.concat(B.inc || [])).map((v, i) => i < 2 ? Math.floor(v + 1e-6) - 1 : Math.ceil(v - 1e-6) + 1); let d = ""; for(let i = q[0]; i <= q[2]; i++){ const e = M([i, q[1]]), f = M([i, q[3]]); d += `M${f1(e[0])} ${f1(e[1])}L${f1(f[0])} ${f1(f[1])}`; } for(let j = q[1]; j <= q[3]; j++){ const e = M([q[0], j]), f = M([q[2], j]); d += `M${f1(e[0])} ${f1(e[1])}L${f1(f[0])} ${f1(f[1])}`; } g += `<path d="${d}" stroke="#94a3b8" stroke-width="1" fill="none" opacity="${(gr * .6).toFixed(2)}"/>`; }
    /* lines level with the base, where the top corner can go */
    pair("loc", (L, on, Z) => { const s = bsP(P, Z.b || 0); L.forEach(h => { const z = w => [s.p[0] + s.d[0] * w + s.n[0] * h, s.p[1] + s.d[1] * w + s.n[1] * h]; g += ln(z(-60), z(60), COL.ans, 2.6, "8 6", on); }); });
    const cpo = n("cpo"); if(cpo > .02) (B.cp || A.cp || []).forEach(Q => { g += pg(Q, "#bfe8cd", HTC.edge, 2, "", cpo); });
    const path = B.fc === "path"; g += pg(P, path ? "#fde9c8" : HTC.fill, path ? "#92400e" : HTC.edge, 2.6, "", 1); P.forEach((p, i) => seen(p, P[(i + 1) % P.length]));
    if(gr > .02 && !path) g += pg(P, "none", HTC.edge, 2.6, "", 1);
    pair("gh", (L, on) => { L.forEach(Q => { g += pg(Q, "none", "#64748b", 2.2, "7 5", on); }); });
    pair("dv", (L, on) => { L.forEach(z => { g += ln(z[0], z[1], HTC.edge, 1.8, "6 5", on); }); });
    /* the base, the base line where the height is outside, and the height */
    const drawB = (Z, on, hh) => {
      if(Z.b == null || on < .02) return; const s = bsP(P, Z.b), j = apP(P, Z.b), f = alP(P, Z.b, P[j]), H = hiP(P, Z.b), F = [s.p[0] + s.d[0] * f, s.p[1] + s.d[1] * f], out = f < -1e-6 || f > s.L + 1e-6;
      if(out && hh > .02) g += ln(f < 0 ? s.p : s.q, [F[0] + s.d[0] * (f < 0 ? -.35 : .35) * Math.min(1, 14 / S), F[1] + s.d[1] * (f < 0 ? -.35 : .35) * Math.min(1, 14 / S)], HTC.base, 2.4, "7 5", on * Math.min(1, hh * 3));
      g += ln(s.p, s.q, HTC.base, lw * 1.5, "", on);
      if(hh > .02){ const T = [F[0] + s.n[0] * H * hh, F[1] + s.n[1] * H * hh]; g += ln(F, T, HTC.ht, lw, Z.hs != null ? "" : "9 5", on); seen(F, T); g += `<g opacity="${(on * seg(hh, .1, .4)).toFixed(2)}">${raS(M, F, f > s.L * .6 ? [-s.d[0], -s.d[1]] : s.d, s.n, Math.min(u * .75, H * S * .3), HTC.ht)}</g>`; { const p0 = M(F), k = f > s.L * .6 ? -1 : 1, e = M([F[0] + s.d[0] * k, F[1] + s.d[1] * k]), L = Math.hypot(e[0] - p0[0], e[1] - p0[1]) || 1, w = u * .85, v = [(e[0] - p0[0]) / L * w, (e[1] - p0[1]) / L * w]; lines.push({ x1:p0[0], y1:p0[1], x2:p0[0] + v[0] + v[1], y2:p0[1] + v[1] - v[0] }); } }
    }, hA = +(A.h || 0), hB = +(B.h || 0);
    if(A.b === B.b) drawB(B, 1, lerp(hA, hB, t)); else { drawB(A, 1 - seg(t, 0, .45), hA); drawB(B, seg(t, .45, 1), hB); }
    pair("ra", (L, on) => { g += `<g opacity="${on.toFixed(2)}">${L.map(i => { const k = P.length, p = P[i], a1 = P[(i + 1) % k], a2 = P[(i + k - 1) % k]; return raS(M, p, [a1[0] - p[0], a1[1] - p[1]], [a2[0] - p[0], a2[1] - p[1]], u * .75, COL.ink); }).join("")}</g>`; });
    /* other lines: a letter or a length on each */
    { const xa = A.xl || [], xb = B.xl || [], one = (z, on) => { if(!z || on < .02) return; const col = z.c || HTC.xx; if(z.e) g += ln(z.e[0], z.e[1], col, 1.8, "3 4", on * .8); g += ln(z.p, z.q, col, z.sw || lw * .9, z.sd ? "" : "9 5", on); if(on > .5) seen(z.p, z.q); if(z.r) g += `<g opacity="${on.toFixed(2)}">${raS(M, z.r.p, z.r.d, z.r.n, u * .7, col)}</g>`; }; for(let i = 0; i < Math.max(xa.length, xb.length); i++){ const x = xa[i], y = xb[i]; if(JSON.stringify(x) === JSON.stringify(y)) one(y, 1); else { one(x, 1 - seg(t, 0, .4)); one(y, seg(t, .5, 1)); } } }
    /* the set square */
    const qA = A.sq, qB = B.sq; if((qA || qB) && !G.card){ const Z = qB ? B : A, s = bsP(P, Z.b), on = lerp(qA ? 1 : 0, qB ? 1 : 0, t), at = qA && qB && A.b === B.b ? lerp(qA.at, qB.at, t) : (qB || qA).at, H = Math.max(hiP(P, Z.b) * 1.1, 34 / S), dr = sqD(P, Z.b), k = sqP(s, at, H, dr, M); g += `<g opacity="${on.toFixed(2)}"><path d="M${k.o.map(p => p.map(f1).join(" ")).join("L")}ZM${k.i.map(p => p.map(f1).join(" ")).join("L")}Z" fill="rgba(250,204,21,.42)" fill-rule="evenodd" stroke="#a16207" stroke-width="2"/>${raS(M, [s.p[0] + s.d[0] * at, s.p[1] + s.d[1] * at], [s.d[0] * dr, s.d[1] * dr], s.n, u * .7, "#a16207")}</g>`; }
    pair("pt", (L, on) => { L.forEach(z => { const p = M(z.p), col = z.st === "g" ? COL.ans : z.st === "r" ? COL.red : HTC.xx; g += `<g opacity="${on.toFixed(2)}"><circle cx="${f1(p[0])}" cy="${f1(p[1])}" r="${f1(u * .36)}" fill="${z.sm ? "#fff" : col}" stroke="${col}" stroke-width="${z.sm ? 2.4 : 2}"/></g>`; }); });
    g += "</g>"; sp.push(rawS("bh", g, { z:1, o:op, lines }));
    /* the words. Each has a few places to go, so that none sits on a line or on another */
    const lab = (key, w0, w1, z, nx, col, o2) => { const w = w1 || w0; if(!w) return; const f = (o2 && o2.fs) || fs, W = txW(w, f), at = (q, k) => [q[0] + nx[0] * k * (Math.abs(nx[0]) * W / 2 + Math.abs(nx[1]) * f * .42 + u * .55), q[1] + nx[1] * k * (Math.abs(nx[0]) * W / 2 + Math.abs(nx[1]) * f * .42 + u * .55) + f * .34], q = at(z[0], 1), AL = []; z.forEach((p, i) => { if(i) { const x = at(p, 1); AL.push({ x:x[0], y:x[1], pen:i * 2 }); } }); z.forEach((p, i) => { const x = at(p, -1); AL.push({ x:x[0], y:x[1], pen:(o2 && o2.both ? 1 : 7) + i }); }); putL(sp, key, w0, w1, t, q[0], q[1], Object.assign({ fs:f, c:col, pri:4, alts:AL, o:op, bg:o2 && o2.bg }, o2 && o2.cls ? { cls:o2.cls } : {})); };
    const scr = (d, k) => { const e = M([0, 0]), f = M(d), L = Math.hypot(f[0] - e[0], f[1] - e[1]) || 1; return [(f[0] - e[0]) / L * (k || 1), (f[1] - e[1]) / L * (k || 1)]; };
    P.forEach((p, i) => { const w0 = (A.sl || [])[i], w1 = (B.sl || [])[i]; if(!w0 && !w1) return; const s = bsP(P, i), out = scr([-s.n[0], -s.n[1]]), z = [.5, .36, .64, .24, .76].map(k => M([lerp(s.p[0], s.q[0], k), lerp(s.p[1], s.q[1], k)])); lab("bs" + i, w0, w1, z, out, i === B.b ? HTC.base : i === B.hs ? HTC.ht : HTC.oth); });
    const Zh = B.hl ? B : A.hl ? A : null; if(Zh && Zh.b != null){ const s = bsP(P, Zh.b), f = ftP(P, Zh.b), H = hiP(P, Zh.b), F = k => M([s.p[0] + s.d[0] * f + s.n[0] * H * k, s.p[1] + s.d[1] * f + s.n[1] * H * k]), sd = f > s.L ? 1 : f < 0 ? -1 : f > s.L * .5 ? -1 : 1; lab("bh", A.hl, B.hl, [F(.45), F(.32), F(.6)], scr([s.d[0] * sd, s.d[1] * sd]), HTC.ht, { both:1 }); }
    (B.xl || []).forEach((z, i) => { if(!z) return; const zA = (A.xl || [])[i], w = z.w || z.n, w0 = zA ? zA.w || zA.n : ""; if(!w) return; const d = [z.q[0] - z.p[0], z.q[1] - z.p[1]], F = k => M([lerp(z.p[0], z.q[0], k), lerp(z.p[1], z.q[1], k)]), e = scr([-d[1], d[0]], z.sg || 1); if(z.n && !z.w){ const y = F(z.k || .5); putL(sp, "bx" + i, w0, w, t, y[0], y[1] + u * .42, { fs:u * 1.2, cls:"ui", c:z.c || HTC.xx, bg:"#fff", fix:true, own:true, o:op }); } else lab("bx" + i, w0, w, [F(z.k || .5), F(.38), F(.62)], e, z.c || HTC.xx, { both:1 }); });
    (B.pt || []).forEach((z, i) => { if(!z.n) return; const p = M(z.p); putL(sp, "bp" + i, ((A.pt || [])[i] || {}).n, z.n, t, p[0], p[1] - u * .75, { fs:u * 1.2, cls:"ui", c:z.st === "g" ? COL.ans : z.st === "r" ? COL.red : HTC.xx, pri:4, o:op, alts:[{ x:p[0] + u * 1.1, y:p[1] + u * .4 }, { x:p[0] - u * 1.1, y:p[1] + u * .4 }, { x:p[0], y:p[1] + u * 1.5 }] }); });
    if(A.mid || B.mid){
      /* somewhere inside the shape, off the height and off the other words, if there is such a place */
      const f = u * 1.45, w = txW(B.mid || A.mid, f) / 2 + f * .3, Q = P.map(M), inQ = p => { let c = false; for(let i = 0, j = Q.length - 1; i < Q.length; j = i++) if((Q[i][1] > p[1]) !== (Q[j][1] > p[1]) && p[0] < (Q[j][0] - Q[i][0]) * (p[1] - Q[i][1]) / (Q[j][1] - Q[i][1]) + Q[i][0]) c = !c; return c; }, mi = M(cen), W = [], K = Q.length, near0 = p => { const b = { x0:p[0] - w, x1:p[0] + w, y0:p[1] - f * .95, y1:p[1] + f * .6 }; let s = 0; [[b.x0, b.y0], [b.x1, b.y0], [b.x0, b.y1], [b.x1, b.y1]].forEach(z => { if(!inQ(z)) s += 60; }); lines.slice(K).forEach(l => { if(onLine(l, b)) s += 45; }); return s + Math.hypot(p[0] - mi[0], p[1] - mi[1]) * .05; };
      const bx = bhBox(Q); for(let i = 1; i < 12; i++) for(let j = 1; j < 10; j++){ const p = [lerp(bx[0], bx[2], i / 12), lerp(bx[1], bx[3], j / 10) + f * .3]; W.push([near0(p), p]); } W.push([near0([mi[0], mi[1] + f * .3]) - 2, [mi[0], mi[1] + f * .3]]); W.sort((x, y) => x[0] - y[0]); const T = []; W.forEach(z => { if(T.length < 26 && !T.some(y => Math.hypot(y[1][0] - z[1][0], y[1][1] - z[1][1]) < u * 1.1)) T.push(z); });
      putL(sp, "bm", A.mid, B.mid, t, T[0][1][0], T[0][1][1], { fs:f, c:HTC.edge, bg:"rgba(255,255,255,.86)", pri:2, o:op, alts:T.slice(1).map(z => ({ x:z[1][0], y:z[1][1], pen:z[0] - T[0][0] })) });
    }
    if(B.lw) putL(sp, "blw", A.lw, B.lw, t, ...(q => [q[0], q[1]])(M(B.lwp)), { fs:u * 1.02, cls:"ui", c:"#166534", fix:true, own:true, o:op });
    if(!G.card){ G.bh = { M, inv, S }; if(t >= 1) (B.hd || []).forEach(h => { const p = M(h.p); sp.push(hdlS("bd" + h.k, p, h.c || HTC.xx, u * .55)); }); }
  }

  /* ---------------- a frame that is pushed over, and a stack that slides ---------------- */
  const leR = Z => [["fr", "Frame"], ["st", "Stack"]].filter(z => Z[z[0]]);
  /* where everything stands: its own function, so that one layout can glide into another */
  function leL(Z, b1, u){
    const nar = b1.w < 440, w = Z.w, rows = leR(Z), Lr = rows.map(([k]) => Z[k]), fs = u * 1.12, tf = u * 1.05, wds = []; Lr.forEach(R => wds.push(R.we || "32 cm round", R.wk || "60 cm² inside"));
    const col = nar || G.card ? 0 : Math.max(...wds.map(z => txW(z, tf, "ui")), txW("Frame", tf * 1.15, "ui")) + u * 1.1, slW = Lr.some(R => R.slw) ? txW("12.5 cm", fs * .96) + u * 1.3 : 0, hR = Math.max(...Lr.map(R => txW(R.wh || "6 cm high", fs))) + u * 1.5 + slW * .55, hd = nar && !G.card ? u * 2 : u * .4, ft = u * 2.05;
    const W = Math.max(...Lr.map(R => w + R.mx)), Hs = Lr.reduce((a, R) => a + R.h0, 0), S = Math.min((b1.w - col - hR - u * .8) / W, (b1.h - rows.length * (hd + ft)) / Hs), tot = Hs * S + rows.length * (hd + ft), x0 = b1.x + (b1.w - col - hR - W * S) / 2 + col, yb = {}, xh = {};
    let y = b1.y + (G.wide || G.card ? (b1.h - tot) / 2 : Math.min(u * .4, (b1.h - tot) / 2)); rows.forEach(([k], i) => { y += hd; yb[k] = y + Lr[i].h0 * S; xh[k] = x0 + (w + Lr[i].mx) * S + u * .75 + Math.max(0, slW - Lr[i].mx * S / 2); y = yb[k] + ft; });
    return { S, x0, col, yb, xh, w, nar };
  }
  function leS(sp, b0, A, B, t, o){
    const op0 = o && o.o != null ? o.o : 1; if(op0 < .02) return; const b1 = topT(sp, b0, A, B, t, op0, "lt"), u = Math.min(G.u, b1.h / 11), n = (k, d) => lerp(A[k] == null ? d || 0 : +A[k], B[k] == null ? d || 0 : +B[k], t), fs = u * 1.12, tf = u * 1.05, la = leL(A, b1, u), lb = A === B ? la : leL(B, b1, u), S = lerp(la.S, lb.S, t), x0 = lerp(la.x0, lb.x0, t), col = lerp(la.col, lb.col, t), w = lerp(la.w, lb.w, t), nar = lb.nar, id = `l${G.W | 0}x${G.card ? 1 : 0}`;
    let g = ""; G.le = { S, fr:null, st:null }; const gr = n("gr"), cut = n("cut");
    [["fr", "Frame"], ["st", "Stack"]].forEach(([k, name]) => {
      const inA = !!A[k], inB = !!B[k]; if(!inA && !inB) return; const on9 = inA && inB ? 1 : inB ? seg(t, .45, 1) : 1 - seg(t, 0, .4), op = op0 * on9; if(op < .02) return;
      const a = A[k] || B[k], c = B[k] || A[k], F = k === "fr", m = (p, d) => lerp(p[k] == null ? d[k] : p[k], d[k] == null ? p[k] : d[k], t), yb = m(la.yb, lb.yb), xh = m(la.xh, lb.xh), h0 = lerp(a.h0, c.h0, t), mx = lerp(a.mx, c.mx, t), sd = F ? lerp(a.s, c.s, t) : 0, an = F ? lerp(a.a, c.a, t) * Math.PI / 180 : 0, h = F ? sd * Math.sin(an) : h0, x = F ? sd * Math.cos(an) : lerp(a.d, c.d, t), X = v => x0 + v * S, Y = v => yb - v * S, P = [[0, 0], [w, 0], [w + x, h], [x, h]], Q = P.map(p => [X(p[0]), Y(p[1])]), xl9 = c.hl || a.hl ? xh - u * .5 : X(w + mx) + u * .3;
      g += `<g opacity="${on9.toFixed(2)}">`;
      /* how high it was at the start */
      g += `<line x1="${f1(X(-.2))}" y1="${f1(Y(h0))}" x2="${f1(xl9)}" y2="${f1(Y(h0))}" stroke="${COL.soft}" stroke-width="2" stroke-dasharray="6 5"/><line x1="${f1(X(-.2))}" y1="${f1(Y(0) + (F ? u * .27 : 1.5))}" x2="${f1(xl9)}" y2="${f1(Y(0) + (F ? u * .27 : 1.5))}" stroke="${COL.soft}" stroke-width="2"/>`;
      if(cut > .001){ const T = [[0, 0], [x, 0], [x, h]].map(p => [X(p[0] + w * cut), Y(p[1])]), R = [[x, 0], [w, 0], [w + x, h], [x, h]].map(p => [X(p[0]), Y(p[1])]); g += `<polygon points="${ptL(R)}" fill="${HTC.fill}" stroke="${HTC.edge}" stroke-width="2"/><polygon points="${ptL(T)}" fill="#bfe8cd" stroke="${HTC.edge}" stroke-width="2"/><polygon points="${ptL(Q)}" fill="none" stroke="#64748b" stroke-width="2" stroke-dasharray="6 5"/>`; }
      else g += `<polygon points="${ptL(Q)}" fill="${F ? "#cdeed9" : HTC.fill}"/>`;
      const box = x < 1e-6 ? [0, w] : cut > .97 ? [x, w + x] : null; if(gr > .02 && box){ let d = ""; for(let v = 0; v <= Math.round(w); v++) d += `M${f1(X(box[0] + v))} ${f1(Y(0))}V${f1(Y(h))}`; for(let v = 0; v <= Math.round(h); v++) d += `M${f1(X(box[0]))} ${f1(Y(v))}H${f1(X(box[1]))}`; g += `<path d="${d}" stroke="${HTC.edge}" stroke-width="1.3" fill="none" opacity="${(gr * .75).toFixed(2)}"/>`; }
      if(!F && cut < .001){ const N = Math.max(14, Math.min(46, Math.round(h * S / 3.4))); let d = ""; for(let v = 1; v < N; v++) d += `M${f1(X(x * v / N))} ${f1(Y(h * v / N))}h${f1(w * S)}`; g += `<path d="${d}" stroke="#4d9e6c" stroke-width=".9" fill="none" opacity="${(1 - gr * .9).toFixed(2)}"/><polygon points="${ptL(Q)}" fill="none" stroke="${HTC.edge}" stroke-width="2.2"/>`; }
      if(F && cut < .5){ const sw = Math.max(6, u * .5), on = cut > .001 ? 1 - seg(cut, 0, .5) : 1, L = (p, q, c1) => `<line x1="${f1(p[0])}" y1="${f1(p[1])}" x2="${f1(q[0])}" y2="${f1(q[1])}" stroke="${c1}" stroke-width="${f1(sw)}" stroke-linecap="round"/>`; g += `<g opacity="${on.toFixed(2)}">${L(Q[3], Q[0], "#0f766e")}${L(Q[1], Q[2], "#0f766e")}${L(Q[0], Q[1], "#6d28d9")}${L(Q[2], Q[3], "#6d28d9")}${Q.map(p => `<circle cx="${f1(p[0])}" cy="${f1(p[1])}" r="${f1(sw * .3)}" fill="#fff" stroke="#1e293b" stroke-width="1.6"/>`).join("")}</g>`; }
      /* the angle its side makes with the ground */
      if(F && (c.ag || a.ag)){ const r = u * 2.5, e = [Q[0][0] + r * Math.cos(an), Q[0][1] - r * Math.sin(an)]; g += `<path d="M${f1(Q[0][0] + r)} ${f1(Q[0][1])}A${f1(r)} ${f1(r)} 0 0 0 ${f1(e[0])} ${f1(e[1])}" stroke="#be185d" stroke-width="2.6" fill="none"/>`; putL(sp, "la" + k, a.ag, c.ag, t, Q[0][0] + (r + u * 1.3) * Math.cos(an / 2), Q[0][1] - (r + u * .9) * Math.sin(an / 2) + fs * .2, { fs, a:"start", c:"#be185d", fix:true, own:true, o:op, bg:"rgba(255,255,255,.8)" }); }
      /* how high it is now */
      const br = `M${f1(xh - u * .28)} ${f1(Y(0))}h${f1(u * .56)}M${f1(xh)} ${f1(Y(0))}V${f1(Y(h))}M${f1(xh - u * .28)} ${f1(Y(h))}h${f1(u * .56)}`; if(c.hl || a.hl) g += `<path d="${br}" stroke="${HTC.ht}" stroke-width="2.4" fill="none"/>`;
      g += "</g>";
      putL(sp, "lh" + k, a.hl, c.hl, t, xh + u * .5, Y(h / 2) + fs * .34, { fs, a:"start", c:HTC.ht, fix:true, own:true, o:op });
      putL(sp, "lb" + k, a.bl, c.bl, t, X(w / 2), Y(0) + u * 1.62, { fs, c:HTC.base, fix:true, own:true, o:op });
      if((a.sl || c.sl) && cut < .02) putL(sp, "ls" + k, a.sl, c.sl, t, X(w + x / 2) + (x > .4 ? u * .75 : u * .55), Y(h / 2) + fs * (x > .4 ? .75 : .34), { fs:fs * .96, a:"start", c:HTC.oth, fix:true, own:true, o:op, bg:"rgba(255,255,255,.8)" });
      const ck = z => z ? Array.isArray(z) ? z : [z, ""] : ["", ""], cc = z => z === "g" ? COL.ans : z === "r" ? COL.red : COL.ink, e0 = ck(a.e), e1 = ck(c.e), k0 = ck(a.k), k1 = ck(c.k);
      if(!G.card){ if(!nar){ const xl = x0 - col, yt = yb - h0 * S / 2 - tf * .55; sp.push(txS("ln" + k, xl, yt, name, { fs:tf * 1.15, a:"start", cls:"ui", c:COL.ink, fix:true, own:true, o:op })); putL(sp, "le" + k, e0[0], e1[0], t, xl, yt + tf * 1.45, { fs:tf, a:"start", cls:"ui", c:cc(e1[1]), fix:true, own:true, o:op }); putL(sp, "lk" + k, k0[0], k1[0], t, xl, yt + tf * 2.75, { fs:tf, a:"start", cls:"ui", c:cc(k1[1]), fix:true, own:true, o:op }); }
        else { const yt = yb - h0 * S - u * .85, f = Math.max(10.5, u * .92); sp.push(txS("ln" + k, x0, yt, name, { fs:f, a:"start", cls:"ui", c:COL.ink, fix:true, own:true, o:op })); const w1 = txW("Stack", f, "ui") + u * .8, w2 = lerp(txW(a.we || "32 cm round", f, "ui"), txW(c.we || "32 cm round", f, "ui"), t) + u * .9; putL(sp, "le" + k, e0[0], e1[0], t, x0 + w1, yt, { fs:f, a:"start", cls:"ui", c:cc(e1[1]), fix:true, own:true, o:op }); putL(sp, "lk" + k, k0[0], k1[0], t, x0 + w1 + w2, yt, { fs:f, a:"start", cls:"ui", c:cc(k1[1]), fix:true, own:true, o:op }); } }
      else sp.push(txS("ln" + k, X(w / 2), Y(h / 2) + u * .4, name, { fs:u * 1.05, cls:"ui", c:HTC.edge, fix:true, own:true, o:op, bg:"rgba(255,255,255,.85)" }));
      if(!G.card && inB){ G.le[k] = { x:X(w + x), y:Y(h), x0:X(w), y0:Y(0), h0, s:sd, w, S, mx }; if(B.hd && t >= 1) sp.push(hdlS("lg" + k, [X(w + x), Y(h)], "#db2777", u * .58)); }
    });
    sp.push(rawS("le", g, { z:1, o:op0 }));
  }

  /* a small one for a choice, with its base and its height written on it (o.lb, o.lh). o.h: the height drawn */
  const shT = (P, o) => { o = o || {}; const q = bhBox(P.concat(o.inc || [])), k = Math.min(108 / (q[2] - q[0]), 50 / (q[3] - q[1]), o.k || 1e9), M = p => [64 + (p[0] - (q[0] + q[2]) / 2) * k, 28 - (p[1] - (q[1] + q[3]) / 2) * k], z = o.b == null ? 0 : o.b, s = bsP(P, z), f = ftP(P, z), H = hiP(P, z), F = [s.p[0] + s.d[0] * f, s.p[1] + s.d[1] * f], a = M(s.p), c = M(s.q), e = M(F), t = M([F[0] + s.n[0] * H, F[1] + s.n[1] * H]), tx = (x, y, v, c1, an) => `<text x="${f1(x)}" y="${f1(y)}" font-size="15" font-weight="700" fill="${c1}" text-anchor="${an}" style="font-family:var(--mathFont)">${v}</text>`; return `<svg viewBox="0 0 128 74" aria-hidden="true"><polygon points="${ptL(P.map(M))}" fill="${HTC.fill}" stroke="${HTC.edge}" stroke-width="2" stroke-linejoin="round"/><line x1="${f1(a[0])}" y1="${f1(a[1])}" x2="${f1(c[0])}" y2="${f1(c[1])}" stroke="${HTC.base}" stroke-width="3.4" stroke-linecap="round"/>${o.h ? `<line x1="${f1(e[0])}" y1="${f1(e[1])}" x2="${f1(t[0])}" y2="${f1(t[1])}" stroke="${HTC.ht}" stroke-width="2.6" stroke-dasharray="5 3"/>` : ""}${o.lb ? tx((a[0] + c[0]) / 2, a[1] + 16, o.lb, HTC.base, "middle") + tx(e[0] + 5, (e[1] + t[1]) / 2 + 5, o.lh, HTC.ht, "start") : ""}</svg>`; };


  /* ================= relate/halves.js: shapes that are half of a box, and shapes that are a middle width × a height (the Stage 4 Area series) =================
     After stage.js, bits.js, steps.js, parts.js and heights.js. Lengths are in cm (or m), y up, and the scale is true.
       kiS        a shape made by two lines that cross at a right angle, in its box. State: { m:"ki", x how far across, y how far up, cx, cy where they cross (from the left, from the bottom), fx, fy the biggest box in this question (it keeps the scale)
                    box 0..1 the box · tn 0..1 its corners turned half a turn, onto the shape · dg 0..1 the two diagonals · q 0..1 the four small boxes · gr squares · ra right angle at the crossing · tk equal sides marked
                    bw, bh words for the box: along the bottom, and up the side · xl, yl words on the diagonals · pl:[left, right, down, up] words on their parts · sl:[bottom left, bottom right, top right, top left] words on the sides · mid words in the middle · wl the widest label
                    gh:[[cx, cy]] outlines with another crossing · hd handles · tx lines on top }
       wiS        one or two shapes on one line, each of which can turn into a rectangle. State: { m:"wi", it:[…], ex:[[x0, y0, x1, y1] room for each], wl, hd, tx }. An item is
                    { k:"z", a the top, b the bottom, h, x how far along the top starts, tn 0..1 the corners cut at the middles of the sides and turned, mn 0..1 the line across the middle, hh 0..1 the height, gr, al bl hl ml rl(the rectangle’s width) sl sr mid nm words, gh:[[a, b, h, x]] }: a parallelogram when a = b, a triangle when a = 0
                    { k:"k", x, y, cy, mv 0..1 its left half flipped into the gaps on the right, dg, gr, xl yl rl hl mid nm words }
       kiP, zP    the corners · zM the middle width · kiN(z) the name of a kiS shape · rcT(w, h, k) a small rectangle for a choice, with its two lengths ================= */
  const HVC = { off:"#ddd6fe", offE:"#6d28d9", box:"#64748b", mid:"#7c3aed", pale:"#f5f3ff" };
  const kiP = z => [[z.cx, 0], [z.x, z.cy], [z.cx, z.y], [0, z.cy]], zP = z => z.a < 1e-9 ? [[0, 0], [z.b, 0], [z.x, z.h]] : [[0, 0], [z.b, 0], [z.x + z.a, z.h], [z.x, z.h]], zM = z => (z.a + z.b) / 2;
  const eqN = (a, b) => Math.abs(a - b) < 1e-7, kiN = z => { const e = eqN(z.cx, 0) || eqN(z.cx, z.x) || eqN(z.cy, 0) || eqN(z.cy, z.y), v = eqN(z.cx, z.x / 2), h = eqN(z.cy, z.y / 2); return e ? "triangle" : v && h ? eqN(z.x, z.y) ? "square" : "rhombus" : v || h ? "kite" : ""; };
  const turnA = (p, c, a) => { const d = [p[0] - c[0], p[1] - c[1]], s = Math.sin(a), k = Math.cos(a); return [c[0] + d[0] * k - d[1] * s, c[1] + d[0] * s + d[1] * k]; };
  /* words beside a line: P the places along it (px), n which way to step off it. The other side is there too, if this one is taken */
  function labS(sp, key, w0, w1, t, P, n, fs, col, o){ o = o || {}; const w = w1 || w0; if(!w) return; const W = txW(w, fs), k = Math.abs(n[0]) * W / 2 + Math.abs(n[1]) * fs * .42 + G.u * (o.gap == null ? .5 : o.gap), at = (q, s) => [q[0] + n[0] * k * s, q[1] + n[1] * k * s + fs * .34], q = at(P[0], 1), AL = []; P.forEach((p, i) => { if(i){ const z = at(p, 1); AL.push({ x:z[0], y:z[1], pen:i * 2 }); } }); P.forEach((p, i) => { const z = at(p, -1); AL.push({ x:z[0], y:z[1], pen:(o.both ? 1 : 9) + i }); }); putL(sp, key, w0, w1, t, q[0], q[1], Object.assign({ fs, c:col, pri:o.pri || 4, alts:AL, o:o.o == null ? 1 : o.o }, o.bg ? { bg:o.bg } : {}, o.fix ? { fix:true, own:true } : {})); }
  /* a clear place for words inside a shape: off the lines, and off its edges */
  function clearP(Q, lines, w, f){
    const inQ = p => { let c = false; for(let i = 0, j = Q.length - 1; i < Q.length; j = i++) if((Q[i][1] > p[1]) !== (Q[j][1] > p[1]) && p[0] < (Q[j][0] - Q[i][0]) * (p[1] - Q[i][1]) / (Q[j][1] - Q[i][1]) + Q[i][0]) c = !c; return c; }, bx = bhBox(Q), mi = [(bx[0] + bx[2]) / 2, (bx[1] + bx[3]) / 2], cost = p => { const b = { x0:p[0] - w, x1:p[0] + w, y0:p[1] - f * .95, y1:p[1] + f * .6 }; let s = 0; [[b.x0, b.y0], [b.x1, b.y0], [b.x0, b.y1], [b.x1, b.y1]].forEach(z => { if(!inQ(z)) s += 60; }); lines.forEach(l => { if(onLine(l, b)) s += 45; }); return s + Math.hypot(p[0] - mi[0], p[1] - mi[1]) * .05; }, W = [];
    for(let i = 1; i < 14; i++) for(let j = 1; j < 11; j++){ const p = [lerp(bx[0], bx[2], i / 14), lerp(bx[1], bx[3], j / 11) + f * .3]; W.push([cost(p), p]); } W.sort((a, b) => a[0] - b[0]); const T = []; W.forEach(z => { if(T.length < 26 && !T.some(y => Math.hypot(y[1][0] - z[1][0], y[1][1] - z[1][1]) < G.u * 1.1)) T.push(z); }); return T;
  }
  const midS = (sp, key, w0, w1, t, Q, lines, f, op, col) => { if(!w0 && !w1) return; const T = clearP(Q, lines, txW(w1 || w0, f) / 2 + f * .3, f); putL(sp, key, w0, w1, t, T[0][1][0], T[0][1][1], { fs:f, c:col || HTC.edge, bg:"rgba(255,255,255,.88)", pri:2, o:op, alts:T.slice(1).map(z => ({ x:z[1][0], y:z[1][1], pen:z[0] - T[0][0] })) }); };
  const mkD = (M) => ({ pg:(Q, fill, st, sw, d, on) => `<polygon points="${ptL(Q.map(M))}" fill="${fill}" stroke="${st}" stroke-width="${sw}" stroke-linejoin="round"${d ? ` stroke-dasharray="${d}"` : ""}${on != null && on < 1 ? ` opacity="${on.toFixed(2)}"` : ""}/>`, ln:(p, q, st, sw, d, on) => { const e = M(p), f = M(q); return `<line x1="${f1(e[0])}" y1="${f1(e[1])}" x2="${f1(f[0])}" y2="${f1(f[1])}" stroke="${st}" stroke-width="${f1(sw)}" stroke-linecap="${d ? "butt" : "round"}"${d ? ` stroke-dasharray="${d}"` : ""}${on != null && on < 1 ? ` opacity="${on.toFixed(2)}"` : ""}/>`; }, grid:(x0, y0, x1, y1, on) => { let d = ""; for(let i = Math.ceil(x0 - 1e-6); i <= x1 + 1e-6; i++){ const e = M([i, y0]), f = M([i, y1]); d += `M${f1(e[0])} ${f1(e[1])}V${f1(f[1])}`; } for(let j = Math.ceil(y0 - 1e-6); j <= y1 + 1e-6; j++){ const e = M([x0, j]), f = M([x1, j]); d += `M${f1(e[0])} ${f1(e[1])}H${f1(f[0])}`; } return `<path d="${d}" stroke="#475569" stroke-width="1.1" fill="none" opacity="${(on * .5).toFixed(2)}"/>`; } });
  const lnP = (M, p, q) => { const e = M(p), f = M(q); return { x1:e[0], y1:e[1], x2:f[0], y2:f[1] }; };

  /* ---------------- half of a box ---------------- */
  function kiL(Z, b, u){ const fs = u * 1.18, side = Z.bh || Z.sl || Z.sd, mx = Math.min(b.w * .2, side ? txW(Z.wl || "10 cm", fs) + u * 1.15 : u * 1.2), mt = u * 1.1, mb = u * (Z.bw || Z.lo ? 2.2 : 1.2), S = Math.min((b.w - 2 * mx) / Z.fx, (b.h - mt - mb) / Z.fy), hh = Z.fy * S; return { S, cx:b.x + b.w / 2, cy:b.y + mt + (G.wide || G.card ? b.h - mt - mb : Math.min(hh + u, b.h - mt - mb)) / 2 }; }
  function kiS(sp, b0, A, B, t, o){
    const op = o && o.o != null ? o.o : 1; if(op < .02) return; const b1 = topT(sp, b0, A, B, t, op, "kt"), u = Math.min(G.u, b1.h / 11), la = kiL(A, b1, u), lb = A === B ? la : kiL(B, b1, u), S = Math.exp(lerp(Math.log(la.S), Math.log(lb.S), t)), n = k => lerp(+(A[k] || 0), +(B[k] || 0), t), x = n("x"), y = n("y"), cx = n("cx"), cy = n("cy"), X0 = lerp(la.cx, lb.cx, t), Y0 = lerp(la.cy, lb.cy, t), M = p => [X0 + (p[0] - x / 2) * S, Y0 - (p[1] - y / 2) * S], inv = z => [(z[0] - X0) / S + x / 2, (Y0 - z[1]) / S + y / 2], fs = u * 1.18, D = mkD(M), id = `k${G.W | 0}x${G.card ? 1 : 0}`, Z = { x, y, cx, cy }, K = kiP(Z), C = [cx, cy], lines = [], bx = n("box"), tn = n("tn"), dg = n("dg"), gr = n("gr"), q = n("q");
    let g = `<defs><clipPath id="${id}"><rect x="${f1(b0.x)}" y="${f1(b1.y)}" width="${f1(b0.w)}" height="${f1(b1.h)}"/></clipPath></defs><g clip-path="url(#${id})">`; const box = [[0, 0], [x, 0], [x, y], [0, y]];
    const fade = (k, f) => { const a = A[k], c = B[k]; if(JSON.stringify(a) === JSON.stringify(c)){ if(c) f(c, 1); } else { if(a) f(a, 1 - seg(t, 0, .4)); if(c) f(c, seg(t, .5, 1)); } };
    if(bx > .02) g += D.pg(box, HVC.pale, HVC.box, 2.2, "", bx);
    g += D.pg(K, HTC.fill, HTC.edge, 2.4);
    if(gr > .02) g += D.grid(0, 0, x, y, gr);
    /* the four corners of the box: right-angled triangles that share a side with the shape */
    if(bx > .02) [[[0, 0], K[0], K[3], -1], [[x, 0], K[0], K[1], 1], [[x, y], K[2], K[1], -1], [[0, y], K[2], K[3], 1]].forEach(z => { const c = [(z[1][0] + z[2][0]) / 2, (z[1][1] + z[2][1]) / 2], T = z.slice(0, 3).map(p => turnA(p, c, z[3] * Math.PI * tn)); if(areaP(T) > 1e-6) g += D.pg(T, HVC.off, HVC.offE, 2, "", bx * (tn > .001 ? .8 : .72)); });
    if(gr > .02 && bx > .02 && tn < .999) g += `<g opacity="${(1 - tn).toFixed(2)}">${D.grid(0, 0, x, y, gr * .7)}</g>`;
    g += D.pg(K, "none", HTC.edge, 2.6); K.forEach((p, i) => lines.push(lnP(M, p, K[(i + 1) % 4]))); if(bx > .5) g += D.pg(box, "none", HVC.box, 2.2, "", bx);
    fade("gh", (L, on) => L.forEach(z => { g += D.pg(kiP({ x, y, cx:z[0], cy:z[1] }), "none", "#64748b", 2.2, "7 5", on); }));
    if(q > .02) [[0, 0, cx, cy], [cx, 0, x, cy], [cx, cy, x, y], [0, cy, cx, y]].forEach(z => { g += D.pg([[z[0], z[1]], [z[2], z[1]], [z[2], z[3]], [z[0], z[3]]], "none", HVC.offE, 3, "", q); });
    const lw = Math.max(3, u * .24); if(dg > .02){ g += D.ln([0, cy], [x, cy], HTC.base, lw, "", dg) + D.ln([cx, 0], [cx, y], HTC.ht, lw, "", dg); if(dg > .5) lines.push(lnP(M, [0, cy], [x, cy]), lnP(M, [cx, 0], [cx, y])); }
    fade("ra", (v, on) => { const l = cy < y * .5 ? 1 : -1; g += `<g opacity="${on.toFixed(2)}">${raS(M, C, [cx > x * .7 ? -1 : 1, 0], [0, l], u * .7, COL.ink)}</g>`; });
    fade("tk", (v, on) => { K.forEach((p, i) => { const e = M(p), f = M(K[(i + 1) % 4]), m = [(e[0] + f[0]) / 2, (e[1] + f[1]) / 2], l = Math.hypot(f[0] - e[0], f[1] - e[1]) || 1, d = [-(f[1] - e[1]) / l * u * .42, (f[0] - e[0]) / l * u * .42]; g += `<line x1="${f1(m[0] - d[0])}" y1="${f1(m[1] - d[1])}" x2="${f1(m[0] + d[0])}" y2="${f1(m[1] + d[1])}" stroke="${HTC.edge}" stroke-width="2.6" opacity="${on.toFixed(2)}"/>`; }); });
    g += "</g>"; sp.push(rawS("ki", g, { z:1, o:op, lines }));
    const pt = (a, c) => M([a, c]), row = (a, c, L) => L.map(k => pt(lerp(a[0], c[0], k), lerp(a[1], c[1], k)));
    const lo = Math.max(y - lb.cy * 0, 0); labS(sp, "kbw", A.bw, B.bw, t, [pt(x / 2, 0)], [0, 1], fs, HTC.base, { o:op, fix:true }); labS(sp, "kbh", A.bh, B.bh, t, [pt(x, y / 2)], [1, 0], fs, HTC.ht, { o:op, fix:true });
    labS(sp, "kxl", A.xl, B.xl, t, row([cx, cy], [x, cy], [.5, .36, .66]).concat(row([0, cy], [cx, cy], [.5, .36])), [0, cy > y * .5 ? 1 : -1], fs, HTC.base, { both:1, o:op }); labS(sp, "kyl", A.yl, B.yl, t, row([cx, cy > y * .5 ? 0 : cy], [cx, cy > y * .5 ? cy : y], [.5, .36, .64, .78, .24]), [1, 0], fs, HTC.ht, { both:1, o:op });
    const p0 = A.pl || [], p1 = B.pl || []; [[[0, cy], C, [0, -1], HTC.base], [C, [x, cy], [0, -1], HTC.base], [[cx, 0], C, [1, 0], HTC.ht], [C, [cx, y], [1, 0], HTC.ht]].forEach((z, i) => labS(sp, "kp" + i, p0[i], p1[i], t, row(z[0], z[1], [.5, .4, .6, .3, .7]), z[2], fs, z[3], { both:1, o:op }));
    const s0 = A.sl || [], s1 = B.sl || []; [[K[3], K[0], -1, 1], [K[0], K[1], 1, 1], [K[1], K[2], 1, -1], [K[2], K[3], -1, -1]].forEach((z, i) => { const e = M(z[0]), f = M(z[1]), l = Math.hypot(f[0] - e[0], f[1] - e[1]) || 1; labS(sp, "ks" + i, s0[i], s1[i], t, row(z[0], z[1], [.5, .4, .6, .3, .7]), [z[2] * Math.abs(f[1] - e[1]) / l, z[3] * Math.abs(f[0] - e[0]) / l], fs, HTC.oth, { gap:.35, o:op }); });
    midS(sp, "kmd", A.mid, B.mid, t, K.map(M), lines.slice(4), u * 1.45, op);
    if(!G.card){ G.ki = { M, inv, S, x, y }; if(t >= 1) (B.hd || []).forEach(h => { const p = M(h.p); sp.push(hdlS("kd" + h.k, p, h.c || HTC.xx, u * .58)); }); }
  }

  /* ---------------- a width × a height: shapes that turn into rectangles ---------------- */
  const wiK = Z => Z.it.map(z => z.k).join("");
  function wiL(Z, b, u){ const fs = u * 1.18, n = Z.ex.length, m = txW(Z.wl || "10 cm", fs), gp = n > 1 ? m * 1.15 + u * .9 : 0, mx = Math.min(b.w * .16, m + u * .7), mt = u * 1.75, mb = u * (Z.nm ? 3.9 : 2.3), W = Z.ex.reduce((s, e) => s + e[2] - e[0], 0), Hh = Math.max(...Z.ex.map(e => e[3] - e[1])), S = Math.min((b.w - 2 * mx - (n - 1) * gp) / W, (b.h - mt - mb) / Hh), tw = W * S + (n - 1) * gp, hh = Hh * S; let x = b.x + (b.w - tw) / 2; const cy = b.y + mt + (G.wide || G.card ? b.h - mt - mb : Math.min(hh + u, b.h - mt - mb)) / 2, y1 = cy + hh / 2, O = Z.ex.map(e => { const p = [x - e[0] * S, y1 + e[1] * S]; x += (e[2] - e[0]) * S + gp; return p; }); return { S, O }; }
  function wiS(sp, b0, A, B, t, o){
    const op = o && o.o != null ? o.o : 1; if(op < .02) return; const b1 = topT(sp, b0, A, B, t, op, "wt"), u = Math.min(G.u, b1.h / 11), la = wiL(A, b1, u), lb = A === B ? la : wiL(B, b1, u), S = Math.exp(lerp(Math.log(la.S), Math.log(lb.S), t)), fs = u * 1.18, lw = Math.max(3, u * .24), id = `w${G.W | 0}x${G.card ? 1 : 0}`; let g = `<defs><clipPath id="${id}"><rect x="${f1(b0.x)}" y="${f1(b1.y)}" width="${f1(b0.w)}" height="${f1(b1.h)}"/></clipPath></defs><g clip-path="url(#${id})">`; const lines = [], words = []; if(!G.card) G.wi = { S, it:[] };
    B.it.forEach((c, i) => {
      const a = A.it[i], n = k => lerp(+(a[k] || 0), +(c[k] || 0), t), O = [lerp(la.O[i][0], lb.O[i][0], t), lerp(la.O[i][1], lb.O[i][1], t)], M = p => [O[0] + p[0] * S, O[1] - p[1] * S], inv = z => [(z[0] - O[0]) / S, (O[1] - z[1]) / S], D = mkD(M), gr = n("gr"), row = (p, q, L) => L.map(k => M([lerp(p[0], q[0], k), lerp(p[1], q[1], k)])), fade = (k, f) => { const x = a[k], y = c[k]; if(JSON.stringify(x) === JSON.stringify(y)){ if(y) f(y, 1); } else { if(x) f(x, 1 - seg(t, 0, .4)); if(y) f(y, seg(t, .5, 1)); } }, L9 = []; if(!G.card) G.wi.it.push({ M, inv });
      const W = (key, z, ...r) => words.push(() => labS(sp, `w${key}${i}`, a[z], c[z], t, ...r));
      if(c.k === "k"){
        const x = n("x"), y = n("y"), cy = n("cy"), cx = x / 2, mv = n("mv"), dg = n("dg"), R = [[cx, 0], [x, cy], [cx, y]], go = (p, up) => { const m = up ? (cy + y) / 2 : cy / 2; return [p[0] + cx * mv, m + (p[1] - m) * Math.cos(Math.PI * mv)]; }, U = [[cx, cy], [cx, y], [0, cy]].map(p => go(p, 1)), L = [[cx, cy], [cx, 0], [0, cy]].map(p => go(p, 0));
        if(gr > .02) g += D.grid(0, 0, x, y, gr * .55); g += D.pg(R, HTC.fill, HTC.edge, 2.4) + D.pg(U, mv > .001 ? HVC.off : HTC.fill, mv > .001 ? HVC.offE : HTC.edge, 2.2) + D.pg(L, mv > .001 ? HVC.off : HTC.fill, mv > .001 ? HVC.offE : HTC.edge, 2.2);
        if(mv < .5){ const K = [[cx, 0], [x, cy], [cx, y], [0, cy]]; K.forEach((p, j) => L9.push(lnP(M, p, K[(j + 1) % 4]))); }
        if(gr > .02) g += `<g opacity="${gr.toFixed(2)}">${D.grid(cx, 0, x, y, .55)}</g>`;
        if(dg > .02){ g += D.ln([lerp(0, cx, mv), cy], [x, cy], HTC.base, lw, "", dg * (1 - mv)) + D.ln([cx, 0], [cx, y], HTC.ht, lw, "", dg); if(mv < .5) L9.push(lnP(M, [0, cy], [x, cy])); L9.push(lnP(M, [cx, 0], [cx, y])); fade("ra", (v, on) => { g += `<g opacity="${(on * (1 - mv)).toFixed(2)}">${raS(M, [cx, cy], [1, 0], [0, cy < y / 2 ? 1 : -1], u * .7, COL.ink)}</g>`; }); }
        W("xl", "xl", row([cx, cy], [x, cy], [.5, .36, .66]).concat(row([0, cy], [cx, cy], [.5])), [0, cy > y * .5 ? 1 : -1], fs, HTC.base, { both:1, o:op }); W("yl", "yl", row([cx, cy > y * .5 ? 0 : cy], [cx, cy > y * .5 ? cy : y], [.5, .36, .64, .78]), [1, 0], fs, HTC.ht, { both:1, o:op }); W("rl", "rl", [M([cx + cx / 2, 0])], [0, 1], fs, HVC.mid, { o:op }); W("hl", "hl", [M([x, y / 2])], [1, 0], fs, HTC.ht, { o:op });
        const s0 = a.sl || [], s1 = c.sl || [], K = [[cx, 0], [x, cy], [cx, y], [0, cy]]; [[K[3], K[0], -1, 1], [K[0], K[1], 1, 1], [K[1], K[2], 1, -1], [K[2], K[3], -1, -1]].forEach((z, j) => { const e = M(z[0]), f = M(z[1]), l = Math.hypot(f[0] - e[0], f[1] - e[1]) || 1; if(s0[j] || s1[j]) words.push(() => labS(sp, `ws${i}${j}`, s0[j], s1[j], t, row(z[0], z[1], [.5, .4, .6, .3, .7]), [z[2] * Math.abs(f[1] - e[1]) / l, z[3] * Math.abs(f[0] - e[0]) / l], fs, HTC.oth, { gap:.35, o:op })); });
        words.push(() => midS(sp, "wmd" + i, a.mid, c.mid, t, (mv > .5 ? [[cx, 0], [x, 0], [x, y], [cx, y]] : K).map(M), L9.slice(mv < .5 ? 4 : 0), u * 1.4, op)); words.push(() => { if(a.nm || c.nm){ const p = M([mv > .5 ? cx * 1.5 : cx, 0]); putL(sp, "wnm" + i, a.nm, c.nm, t, p[0], p[1] + u * 3.35, { fs:u * 1.15, cls:"ui", c:COL.ink, fix:true, own:true, o:op }); } });
      } else {
        const Z = { a:n("a"), b:n("b"), h:n("h"), x:n("x") }, { a:ta, b:bb, h, x } = Z, tn = n("tn"), mn = n("mn"), hh = n("hh"), P = zP(Z), dx = bb - x - ta, ML = [x / 2, h / 2], MR = [(bb + x + ta) / 2, h / 2], cut = tn > .001;
        fade("gh", (L, on) => L.forEach(z => { g += D.pg(zP({ a:z[0], b:z[1], h:z[2], x:z[3] }), "none", "#64748b", 2.2, "7 5", on); }));
        const ex = c.k === "z" ? B.ex[i] : null; if(gr > .02 && ex) g += D.grid(Math.floor(ex[0]), 0, Math.ceil(ex[2]), Math.ceil(ex[3]), gr * .5);
        if(!cut) g += D.pg(P, HTC.fill, HTC.edge, 2.4); else {
          const BL = x > 0 ? [x / 2, 0] : [0, 0], TL = x > 0 ? [x, h] : [x / 2, h], BR = dx > 0 ? [MR[0], 0] : [bb, 0], TR = dx > 0 ? [x + ta, h] : [MR[0], h], pcs = []; g += D.pg(P, "none", "#94a3b8", 1.8, "6 5", tn) + D.pg([BL, BR, MR, TR, TL, ML], HTC.fill, HTC.edge, 2.4);
          if(Math.abs(x) > 1e-6) pcs.push([x > 0 ? [[0, 0], [x / 2, 0], ML] : [[x, h], [x / 2, h], ML], ML, -1]); if(Math.abs(dx) > 1e-6) pcs.push([dx > 0 ? [[bb, 0], [MR[0], 0], MR] : [[x + ta, h], [MR[0], h], MR], MR, 1]);
          pcs.forEach(p => { g += D.pg(p[0].map(z => turnA(z, p[1], p[2] * Math.PI * tn)), HVC.off, HVC.offE, 2.2); });
        }
        if(gr > .02) g += `<g opacity="${gr.toFixed(2)}">${D.grid(Math.floor(tn > .5 ? ML[0] : Math.min(0, x)), 0, Math.ceil(tn > .5 ? MR[0] : Math.max(bb, x + ta)), h, .5)}</g>`;
        const E = tn > .5 ? [[ML[0], 0], [MR[0], 0], [MR[0], h], [ML[0], h]] : P; E.forEach((p, j) => L9.push(lnP(M, p, E[(j + 1) % E.length]))); const nE = E.length;
        fade("bs", (v, on) => { g += D.ln([0, 0], [bb, 0], HTC.base, lw * 1.3, "", on * (1 - tn)); if(ta > .01) g += D.ln([x, h], [x + ta, h], HTC.base, lw * 1.3, "", on * (1 - tn)); });
        const hx = clamp(x, 0, Math.min(bb, x + ta + 1e-9)), sd = eqN(hx, 0) && eqN(x, 0) && tn < .5; if(hh > .02){ g += D.ln([hx, 0], [hx, h * hh], HTC.ht, lw, sd ? "" : "9 5"); L9.push(lnP(M, [hx, 0], [hx, h])); g += raS(M, [hx, 0], [hx > bb * .6 ? -1 : 1, 0], [0, 1], Math.min(u * .75, h * S * .3), HTC.ht); }
        if(mn > .02){ const m = (ML[0] + MR[0]) / 2, w = (MR[0] - ML[0]) / 2 * mn; g += D.ln([m - w, h / 2], [m + w, h / 2], HVC.mid, lw * 1.2); L9.push(lnP(M, ML, MR)); if(tn < .98) [ML, MR].forEach(p => { const e = M(p); g += `<circle cx="${f1(e[0])}" cy="${f1(e[1])}" r="${f1(u * .26)}" fill="#fff" stroke="${HVC.mid}" stroke-width="2.4" opacity="${mn.toFixed(2)}"/>`; }); }
        W("bl", "bl", [M([bb / 2, 0])], [0, 1], fs, HTC.base, { o:op }); W("al", "al", [M([x + ta / 2, h])], [0, -1], fs, HTC.base, { o:op }); W("rl", "rl", [M([(ML[0] + MR[0]) / 2, 0])], [0, 1], fs, HVC.mid, { o:op });
        W("hl", "hl", row([hx, 0], [hx, h], [.28, .2, .72, .8]), [sd ? -1 : 1, 0], fs, HTC.ht, { both:sd ? 0 : 1, o:op }); W("ml", "ml", row(ML, MR, [.5, .62, .38, .74, .26]), [0, -1], fs, HVC.mid, { both:1, o:op, gap:.35 });
        { const e = M([0, 0]), f = M([x, h]), l = Math.hypot(f[0] - e[0], f[1] - e[1]) || 1; W("sl", "sl", row([0, 0], [x, h], [.5, .62, .38]), [-Math.abs(f[1] - e[1]) / l, -(x >= 0 ? 1 : -1) * Math.abs(f[0] - e[0]) / l], fs, HTC.oth, { gap:.35, o:op }); const e2 = M([bb, 0]), f2 = M([x + ta, h]), l2 = Math.hypot(f2[0] - e2[0], f2[1] - e2[1]) || 1; W("sr", "sr", row([bb, 0], [x + ta, h], [.5, .62, .38]), [Math.abs(f2[1] - e2[1]) / l2, -(dx >= 0 ? 1 : -1) * Math.abs(f2[0] - e2[0]) / l2], fs, HTC.oth, { gap:.35, o:op }); }
        words.push(() => midS(sp, "wmd" + i, a.mid, c.mid, t, E.map(M), L9.slice(nE), u * 1.4, op)); words.push(() => { if(a.nm || c.nm){ const p = M([tn > .5 ? (ML[0] + MR[0]) / 2 : bb / 2, 0]); putL(sp, "wnm" + i, a.nm, c.nm, t, p[0], p[1] + u * 3.35, { fs:u * 1.15, cls:"ui", c:COL.ink, fix:true, own:true, o:op }); } });
      }
      lines.push(...L9);
    });
    g += "</g>"; sp.push(rawS("wi", g, { z:1, o:op, lines })); words.forEach(f => f()); if(!G.card && t >= 1) (B.hd || []).forEach(h => { const p = G.wi.it[h.i || 0].M(h.p); sp.push(hdlS("wd" + h.k, p, h.c || HTC.xx, u * .58)); });
  }
  /* a small rectangle for a choice. k: pixels for 1 cm, the same for all the choices, so that they can be compared */
  const rcT = (w, h, k, lw, lh) => { const W = w * k, Hh = h * k, x = 58 - W / 2, y = 27 - Hh / 2, tx = (X, Y, v, c, a) => `<text x="${f1(X)}" y="${f1(Y)}" font-size="15" font-weight="700" fill="${c}" text-anchor="${a}" style="font-family:var(--mathFont)">${v}</text>`; return `<svg viewBox="0 0 128 74" aria-hidden="true"><rect x="${f1(x)}" y="${f1(y)}" width="${f1(W)}" height="${f1(Hh)}" fill="${HTC.fill}" stroke="${HTC.edge}" stroke-width="2"/>${tx(58, y + Hh + 16, lw, HVC.mid, "middle")}${tx(x + W + 5, y + Hh / 2 + 5, lh, HTC.ht, "start")}</svg>`; };


  /* =====================================================================
     WORDS AND SMALL PARTS
     ===================================================================== */
  const near = (a, b) => Math.abs(a - b) < 1e-6 * Math.max(1, Math.abs(a)), up1 = z => z.charAt(0).toUpperCase() + z.slice(1), jcp = z => JSON.parse(JSON.stringify(z)), hyp = Math.hypot;
  const hsh = s => { let h = 7; for(const c of String(s)) h = (h * 31 + c.charCodeAt(0)) >>> 0; return h; };
  /* a number to 2 decimal places. exN: is that all of it? eqW: the sign to put before it. AR: an area that isn’t exact goes to 3 figures */
  const N = v => { const s = String(+(+v).toFixed(2)), [a, b] = s.replace("-", "").split("."), q = a.length > 4 ? a.replace(/\B(?=(\d{3})+$)/g, "\u202F") : a; return (s[0] === "-" ? "\u2212" : "") + q + (b ? "." + b : ""); };
  const exN = v => Math.abs(v * 100 - Math.round(v * 100)) < 1e-6, AR = v => exN(v) ? N(v) : N(+(+v).toPrecision(3)), eqW = v => exN(v) ? "=" : "≈";
  let UL_ = "cm"; const cm = v => `${N(v)}\u00a0${UL_}`, cm2 = v => `${AR(v)}\u00a0${UL_}²`;
  /* a short sum stays on one line, and a number stays beside its unit */
  const nwS = h => String(h).split(/(<[^>]*>)/).map(z => z[0] === "<" ? z : z.replace(/[\d½][\d\u202F.]*(?: [+\u2212×÷=≈] [\d?][\d\u202F.]*)+/g, m => m.length < 24 ? `<span class="nw0">${m}</span>` : m)).join("");
  const NU = z => typeof z === "string" ? z.replace(/(\d) (cm|m)(?=²|\b)/g, "$1\u00a0$2") : z;
  const EL = t => `<span class="nw eqn eqE">${String(t).replace(" = ", " = <wbr>").replace(" ≈ ", " ≈ <wbr>")}</span>`;
  /* the three ways an area is written here: half of a box, a middle width × a height, and the usual formula for a trapezium */
  const HX = (x, y) => `½ × ${N(x)} × ${N(y)}`, HXq = (x, y) => `${HX(x, y)} ${eqW(x * y / 2)} ${cm2(x * y / 2)}`, WH = (w, h) => `${N(w)} × ${N(h)}`, WHq = (w, h) => `${WH(w, h)} ${exN(w) ? eqW(w * h) : "≈"} ${cm2(w * h)}`, FT = (a, b, h) => `½ × (${N(a)} + ${N(b)}) × ${N(h)}`;

  /* =====================================================================
     THE QUESTIONS. Every area is worked out from the lengths, never typed in
     1  { k:"kb", x, y, cy } a kite in its box · { k:"kd", x, y, cy } the parts of its diagonals · { k:"km", A, x } one diagonal is missing · { k:"kq", x, y, cx, cy, r:[w, h, d] } any shape with diagonals that meet at a right angle
     2  { k:"sk", x, y, cy } slide the crossing · { k:"sr", x, y, s } a rhombus, with a side you don’t need · { k:"sb", x, y, s } a rhombus, two ways · { k:"ss", d } a square from its diagonal
     3  { k:"tg", a, b, h, x } cut and turn · { k:"tm", a, b, h, s } the middle width · { k:"tf", b, h } shrink the top · { k:"tk", A, b, h } the top is missing
     4  { k:"or", t, … } which rectangle? · { k:"wl", t, … } too many lengths · { k:"sm", A, t:[h], z:[h, b], v:[x] } three shapes with one area · { k:"wk", x, y } a kite cut from a sheet · { k:"wb", a, b, h, c } a garden bed
     x across, y up, cy how far up they cross. a the top, b the bottom, h how high
     ===================================================================== */
  const BANK = {
    kb:[[6, 8, 5], [8, 10, 7], [4, 10, 7], [6, 10, 6], [8, 6, 4], [10, 8, 5], [4, 6, 4], [10, 6, 4]],
    kd:[[8, 12, 9], [6, 10, 8], [10, 9, 6], [12, 10, 7], [6, 12, 8], [8, 9, 6], [10, 14, 9], [14, 10, 6]],
    km:[[40, 8], [24, 6], [45, 9], [30, 10], [36, 8], [54, 12], [35, 7], [42, 12]],
    kq:[[10, 8, 3, 5, [8, 6, 10]], [12, 9, 4, 6, [8, 6, 10]], [9, 8, 6, 3, [4, 3, 5]], [14, 10, 5, 7, [12, 5, 13]], [8, 9, 2, 4, [15, 8, 17]], [11, 6, 4, 4, [4, 3, 5]]],
    sk:[[6, 8, 6], [8, 6, 5], [4, 8, 6], [6, 10, 8], [8, 10, 8], [10, 8, 6]],
    sr:[[6, 8, 5], [10, 24, 13], [16, 12, 10], [24, 18, 15], [16, 30, 17], [12, 16, 10]],
    sb:[[6, 8, 5], [12, 16, 10], [18, 24, 15], [30, 40, 25], [9, 12, 7.5], [24, 32, 20], [15, 20, 12.5]],
    ss:[[10], [6], [8], [12], [14], [20]],
    tg:[[4, 8, 4, 2], [6, 10, 4, 2], [4, 10, 4, 4], [5, 9, 4, 2], [2, 8, 4, 2], [6, 12, 4, 4], [3, 7, 4, 2], [2, 10, 6, 4]],
    tm:[[6, 12, 4, 5], [8, 14, 4, 5], [8, 20, 8, 10], [10, 16, 4, 5], [9, 21, 8, 10], [15, 25, 12, 13], [12, 22, 12, 13]],
    tf:[[12, 5], [8, 5], [16, 4], [20, 6], [12, 7], [10, 6]],
    tk:[[45, 12, 5], [36, 12, 4], [40, 11, 5], [42, 9, 6], [60, 13, 6], [54, 14, 6], [39, 8, 6]],
    or:[["t", 8, 5, 3], ["z", 4, 8, 4, 2], ["k", 8, 6, 4], ["p", 6, 4, 2], ["t", 10, 4, 6], ["z", 2, 8, 4, 4], ["k", 6, 8, 5], ["z", 6, 10, 4, 2], ["t", 12, 4, 4], ["k", 4, 8, 6], ["p", 5, 4, 3], ["t", 6, 6, 2]],
    wl:[["k", 24, 14, 5, [13, 15]], ["z", 8, 11, 4, 5], ["k", 16, 21, 6, [10, 17]], ["z", 6, 12, 8, 10], ["k", 30, 28, 8, [17, 25]], ["z", 10, 15, 12, 13], ["k", 24, 21, 5, [13, 20]], ["z", 5, 14, 12, 15]],
    sm:[[24, [6], [12], [4, 8]], [36, [8], [9], [4, 12]], [30, [5], [6], [5, 8]], [48, [8], [12], [6, 10]], [20, [5], [10], [4, 7]], [60, [8], [10], [6, 13]]],
    wk:[[60, 90], [50, 80], [40, 70], [80, 100], [44, 60]], wb:[[4, 6, 3, 2], [5, 8, 2, 2], [3, 6, 2, 2], [6, 9, 3, 4], [4, 7, 4, 3]] };
  const orQ = z => z[0] === "k" ? { k:"or", t:"k", x:z[1], y:z[2], cy:z[3] } : z[0] === "z" ? { k:"or", t:"z", a:z[1], b:z[2], h:z[3], x:z[4] } : { k:"or", t:z[0], b:z[1], h:z[2], x:z[3], a:z[0] === "t" ? 0 : z[1] };
  const MKQ = {
    kb:z => ({ k:"kb", x:z[0], y:z[1], cy:z[2] }), kd:z => ({ k:"kd", x:z[0], y:z[1], cy:z[2] }), km:z => ({ k:"km", A:z[0], x:z[1] }), kq:z => ({ k:"kq", x:z[0], y:z[1], cx:z[2], cy:z[3], r:z[4].slice() }),
    sk:z => ({ k:"sk", x:z[0], y:z[1], cy:z[2] }), sr:z => ({ k:"sr", x:z[0], y:z[1], s:z[2] }), sb:z => ({ k:"sb", x:z[0], y:z[1], s:z[2] }), ss:z => ({ k:"ss", d:z[0] }),
    tg:z => ({ k:"tg", a:z[0], b:z[1], h:z[2], x:z[3] }), tm:z => ({ k:"tm", a:z[0], b:z[1], h:z[2], s:z[3] }), tf:z => ({ k:"tf", b:z[0], h:z[1] }), tk:z => ({ k:"tk", A:z[0], b:z[1], h:z[2] }),
    or:orQ, wl:z => z[0] === "k" ? { k:"wl", t:"k", x:z[1], y:z[2], cy:z[3], s:z[4].slice() } : { k:"wl", t:"z", a:z[1], b:z[2], h:z[3], s:z[4] }, sm:z => ({ k:"sm", A:z[0], t:z[1].slice(), v:z[2].slice(), z:z[3].slice() }), wk:z => ({ k:"wk", x:z[0], y:z[1] }), wb:z => ({ k:"wb", a:z[0], b:z[1], h:z[2], c:z[3] }) };
  const from = (k, bank) => MKQ[k](pick(BANK[bank || k]));
  const MIX = {
    1:{ sweet:() => from("kb"), mild:() => from("kd"), med:() => from("km"), spicy:() => from("kq") },
    2:{ sweet:() => from("sk"), mild:() => from("sr"), med:() => from("sb"), spicy:() => from("ss") },
    3:{ sweet:() => from("tg"), mild:() => from("tm"), med:() => from("tf"), spicy:() => from("tk") },
    4:{ sweet:() => from("or"), mild:() => from("wl"), med:() => from("sm"), spicy:() => from(pick(["wk", "wb"])) } };
  const LEVS = ["sweet", "mild", "med", "spicy"];
  function makeQ(tab, set){ const l = set.lev === "mix" ? pick(LEVS) : set.lev, q = MIX[tab][l](); q.tab = tab; q.l = l; return q; }
  const FIRST = {
    1:{ sweet:MKQ.kb(BANK.kb[0]), mild:MKQ.kd(BANK.kd[0]), med:MKQ.km(BANK.km[0]), spicy:MKQ.kq(BANK.kq[0]) },
    2:{ sweet:MKQ.sk(BANK.sk[0]), mild:MKQ.sr(BANK.sr[0]), med:MKQ.sb(BANK.sb[0]), spicy:MKQ.ss(BANK.ss[0]) },
    3:{ sweet:MKQ.tg(BANK.tg[0]), mild:MKQ.tm(BANK.tm[0]), med:MKQ.tf(BANK.tf[0]), spicy:MKQ.tk(BANK.tk[0]) },
    4:{ sweet:MKQ.or(BANK.or[0]), mild:MKQ.wl(BANK.wl[0]), med:MKQ.sm(BANK.sm[0]), spicy:MKQ.wk(BANK.wk[0]) } };
  const OPEN = { 1:"sweet", 2:"sweet", 3:"med", 4:"sweet" }, DEFQ = {}; TABS.forEach(t => { DEFQ[t] = () => { const l = S.set.lev === "mix" ? OPEN[t] : S.set.lev; return Object.assign(jcp(FIRST[t][l]), { tab:t, l }); }; });
  const qSig = q => JSON.stringify(Object.assign({}, q, { l:0, own:0 })), okQ = () => ({ ok:true });
  const outcomeOf = () => ["MA4-ARE-C-01", "Applies knowledge of area and composite area involving triangles, quadrilaterals and circles to solve problems"];
  /* what a question comes to: every picture, answer and check uses these */
  function derive(q){
    const R = {}; UL_ = q.k === "wb" ? "m" : "cm";
    switch(q.k){
      case "kb": case "kd": R.A = q.x * q.y / 2; R.B = q.x * q.y; break;
      case "km": R.B = 2 * q.A; R.y = R.B / q.x; R.cy = Math.round(R.y * .65); if(near(R.cy, R.y / 2)) R.cy = Math.round(R.y * .65) + 1; break;
      case "kq": R.A = q.x * q.y / 2; R.B = q.x * q.y; R.s = [hyp(q.cx, q.cy), hyp(q.x - q.cx, q.cy), hyp(q.x - q.cx, q.y - q.cy), hyp(q.cx, q.y - q.cy)]; R.ra = q.r[0] * q.r[1]; R.rw = q.r[2] * q.r[2] / 2; break;
      case "sk": R.A = q.x * q.y / 2; R.B = q.x * q.y; break;
      case "sr": R.A = q.x * q.y / 2; R.E = 4 * q.s; break;
      case "sb": R.A = q.x * q.y / 2; R.h = R.A / q.s; R.P = parS(q.s, q.s, R.h); R.r0 = 90 - Math.atan2(R.P[2][1], R.P[2][0]) * 180 / Math.PI; break;
      case "ss": R.A = q.d * q.d / 2; R.lo = Math.floor(Math.sqrt(R.A) + 1e-9); R.d2 = [6, 8, 10, 12].filter(z => z !== q.d)[hsh("d" + q.d) % 3]; R.A2 = R.d2 * R.d2 / 2; break;
      case "tg": R.m = (q.a + q.b) / 2; R.A = R.m * q.h; break;
      case "tm": R.m = (q.a + q.b) / 2; R.A = R.m * q.h; R.x = (q.b - q.a) / 2; R.E = q.a + q.b + 2 * q.s; break;
      case "tf": R.v = [q.b, q.b / 2, 0].map(a => ({ a, m:(a + q.b) / 2, A:(a + q.b) / 2 * q.h })); R.xx = a => (q.b - a) * .4 + (a / q.b) * q.b * .25; break;
      case "tk": R.m = q.A / q.h; R.a = 2 * R.m - q.b; R.b2 = q.b - 2; R.a2 = 2 * R.m - R.b2; break;
      case "or": if(q.t === "k"){ R.W = q.x / 2; R.H = q.y; R.big = q.x; } else { R.W = (q.a + q.b) / 2; R.H = q.h; R.big = q.b; } R.A = R.W * R.H; break;
      case "wl": if(q.t === "k"){ R.A = q.x * q.y / 2; R.E = 2 * (q.s[0] + q.s[1]); } else { R.m = (q.a + q.b) / 2; R.A = R.m * q.h; R.E = q.a + q.b + q.h + q.s; } break;
      case "sm": R.b = 2 * q.A / q.t[0]; R.y = 2 * q.A / q.v[0]; R.m = q.A / q.z[0]; R.a = 2 * R.m - q.z[1]; break;
      case "wk": R.A = q.x * q.y / 2; R.B = q.x * q.y; R.cy = Math.round(q.y * .65); break;
      case "wb": R.m = (q.a + q.b) / 2; R.A = R.m * q.h; R.g = R.A / q.c; R.n = Math.ceil(R.g - 1e-9); break;
    }
    return R;
  }

  /* =====================================================================
     THE STEPS. st0: the picture when a step arrives (else as it was) · stV(v): the picture after that choice · fin: the picture when nobody chose
     ===================================================================== */
  const REVEAL = [];
  const Y = (words, why, svg) => svg ? [words, Yes(why), svg] : [words, Yes(why)];
  const live = (add, tip) => add("live", "Explore", tip, liveD()), ms = (n, o) => Object.assign(o, { ms:n });
  const callS = (add, q0, tip, st0, q, W, ok) => add("gs", "What do you think?", tip || "There is no need to be sure yet.", { dur:700, st0, ask:{ q, keep:true, hold:true, ok:ok || "a", why:{}, opts:shufBy(q0, Object.keys(W).map(k => [k, W[k]]), "gs") } });
  const temS = (add, q, opts, o) => add("tm", "What would you say?", "A student has a reason.", Object.assign({ ask:askD(q, opts) }, o || {}));
  const TIP = { 1:"Move the crossing, and change the size of the box.", 2:"Pull the corners of the rhombus, and read its area two ways.", 3:"Drag the corners. Turn it into other shapes.", 4:"Play Same or Not? Decide before you work it out." };
  const gd = (v, z) => v === "a" ? z : null;
  /* the pictures: a shape in its box, a trapezium (or two), a kite on a line, and a rhombus that turns */
  const KI = (x, y, cx, cy, o) => Object.assign({ m:"ki", x, y, cx, cy, fx:x, fy:y, box:1, dg:0, tn:0, gr:0, tx:[""] }, o || {});
  const WI = (it, ex, o) => Object.assign({ m:"wi", it, ex, tx:[""] }, o || {}), TZ = (a, b, h, x, o) => Object.assign({ k:"z", a, b, h, x, tn:0, mn:0, hh:1, gr:0, bs:1 }, o || {}), KT = (x, y, cy, o) => Object.assign({ k:"k", x, y, cy, mv:0, dg:1, gr:0, ra:1 }, o || {});
  const BH = (P, o) => Object.assign({ m:"bh", P, b:0, h:0, tx:[""] }, o || {});
  /* ---------------- tab 1, Sweet: a kite in its box ---------------- */
  const HALF = { a:"Half of it", b:"More than half of it", c:"Less than half of it" };
  function stepsKb(add, q, R, set){
    const { x, y, cy } = q, { A, B } = R, gr = [x, y, cy].every(isInt) && x <= 14 && y <= 14 ? 1 : 0, F = o => KI(x, y, x / 2, cy, Object.assign({ gr, bw:cm(x), bh:cm(y) }, o || {})), D = o => F(Object.assign({ dg:1, bw:null, bh:null, xl:cm(x), yl:cm(y), ra:1, mid:cm2(A) }, o || {})), nm = kiN({ x, y, cx:x / 2, cy });
    if(set.what) callS(add, q, `The ${nm} touches all four sides of the box.`, F(), `How much of the box does the ${nm} cover?`, HALF);
    add("cu", "Turn the corners in", `Turn each corner of the box half a turn, so that it lands on the ${nm}.`, { dur:1900, st0:F({ tn:1 }), back:set.what ? calledBack("gs", HALF, "a") : undefined, ask:askD(`The four corners of the box are on the ${nm} now. What does that tell you?`, [Y(`The ${nm} is half of the box`, "the corners cover it exactly, so there are two equal amounts."), [`The ${nm} is a quarter of the box`, `It takes all four corners to cover the ${nm} once.`], [`The ${nm} is as big as the box`, "The corners are part of the box as well."]]), w:[SENT(`The corners cover the ${nm}, so it is half of the box.`, { gate:"cu" })] });
    add("ar", "Now the area", `The box is ${cm(x)} by ${cm(y)}.`, { dur:1100, st0:F(), ask:askD(`What is the area of the ${nm}?`, [Y(cm2(A), `half of ${WH(x, y)}.`), [cm2(B), `That is ${WH(x, y)}: the whole box.`], [cm2(x + y), `That adds ${N(x)} and ${N(y)}. Multiply them to find the box.`], ...(near(x + y, A) || near(x + y, B) ? [[cm2(A / 2), "That halves it twice."]] : [])]), stV:v => F({ mid:v === "a" ? cm2(A) : null }), fin:() => F({ mid:cm2(A) }), w:[LINE(EL(HXq(x, y)), { gate:"ar", ans:true })] });
    add("dg", `Find them on the ${nm}`, `${cm(x)} and ${cm(y)} are lengths on the ${nm} too.`, { dur:900, st0:D(), ask:askD("What are these two lines called?", [Y("Its diagonals", "they go from corner to corner, so they are as long as the box is wide and high."), ["Its sides", "The sides are the edges. Nobody has measured them."], ["Its base and its height", `${up1(nm === "kite" ? "a kite" : "this one")} stands on a corner here. It isn’t standing on a side.`]]), w:[SENT(`Area of a ${nm} = ½ × one diagonal × the other`, { gate:"dg" })] });
    if(set.tem) temS(add, `A student says the area is ${WH(x, y)}, because those are its two lengths. What would you say?`, [Y("That is the whole box", `the ${nm} is only half of it.`), ["That is right", `The corners of the box aren’t part of the ${nm}.`], [`It is ${N(x)} + ${N(y)}`, "An area counts squares. Adding two lengths makes a longer line."]]);
    live(add, TIP[1]);
  }
  /* ---------------- tab 1, Mild: the parts of the diagonals ---------------- */
  function stepsKd(add, q, R, set){
    const { x, y, cy } = q, { A, B } = R, lg = Math.max(cy, y - cy), F = o => KI(x, y, x / 2, cy, Object.assign({ box:0, dg:1, ra:1 }, o || {})), P0 = F({ pl:[cm(x / 2), cm(x / 2), cm(cy), cm(y - cy)] }), L = o => F(Object.assign({ xl:cm(x), yl:cm(y) }, o || {}));
    add("di", "How long are the diagonals?", "Each one goes from corner to corner.", { dur:700, st0:P0, ask:askD("How long are the two diagonals?", [Y(`${cm(x)} and ${cm(y)}`, `${N(x / 2)} + ${N(x / 2)}, and ${N(cy)} + ${N(y - cy)}.`), [`${cm(x / 2)} and ${cm(y)}`, `${cm(x / 2)} is only halfway across.`], [`${cm(x)} and ${cm(lg)}`, `${cm(lg)} is only the longer part of it.`]]), stV:v => v === "a" ? L() : P0, fin:() => L(), w:[LINE(`Diagonals: ${cm(x)} and ${cm(y)}`, { gate:"di" })] });
    add("qu", "Put it in a box", "The diagonals cut the box into four small boxes.", { dur:900, st0:L({ box:1, q:1 }), ask:askD("How much of each small box is the kite?", [Y("Half of it", "a side of the kite goes from corner to corner of each small box."), ["It is different for each one", "They are different sizes, and the kite is still half of each one."], ["A quarter of it", "A side of the kite cuts each small box into two equal triangles."]]), w:[SENT("Half of each small box, so half of the whole box.", { gate:"qu" })] });
    add("ar", "Now the area", `The whole box is ${cm(x)} by ${cm(y)}.`, { dur:700, st0:L({ box:1 }), ask:askD("What is the area of the kite?", [Y(cm2(A), `half of ${WH(x, y)}.`), [cm2(B), `That is ${WH(x, y)}: the whole box.`], [cm2(A / 2), "That halves it twice."]]), stV:v => L({ box:1, mid:v === "a" ? cm2(A) : null }), fin:() => L({ box:1, mid:cm2(A) }), w:[LINE(EL(HXq(x, y)), { gate:"ar", ans:true })] });
    if(set.what) add("ez", "The easy way", "You can halve before you multiply.", { ask:askD(`What is an easy way to work out ${EL(HX(x, y))}?`, [Y(EL(WH(x / 2, y)), "halve one of them, and then multiply."), [EL(WH(x / 2, y / 2)), "That halves both of them, so it is only a quarter of the box."], [EL(`${N(x)} + ${N(y)}, then halve`), "The diagonals are multiplied, not added."]]), w:[LINE(EL(WHq(x / 2, y)), { gate:"ez" })] });
    if(set.tem) temS(add, "A student says you need the four sides to find the area of a kite. What would you say?", [Y("The two diagonals are enough", "they tell you the size of its box."), ["That is right", "You found the area, and nobody told you the sides."], ["You need the sides and the diagonals", "The sides are for how far it is round the kite."]]);
    live(add, TIP[1]);
  }
  /* ---------------- tab 1, Medium: one diagonal is missing ---------------- */
  function stepsKm(add, q, R, set){
    const { A, x } = q, { B, y, cy } = R, F = o => KI(x, y, x / 2, cy, Object.assign({ dg:1, ra:1, xl:cm(x), yl:"?", wl:cm(12.5), mid:cm2(A) }, o || {})), T = [`Box: ${cm2(B)}`, "g"], c2 = near(y - cy, y / 2) ? y * .25 : y - cy;
    add("bx", "Start with its box", "A kite is half of its box.", { dur:700, st0:F(), ask:askD("How big is the box around this kite?", [Y(cm2(B), "it is twice as big as the kite."), [cm2(A), "That is the kite."], [cm2(A / 2), "That is smaller than the kite, and the kite is inside the box."]]), stV:v => F({ tx:[v === "a" ? T : ""] }), fin:() => F({ tx:[T] }), w:[LINE(EL(`Box: 2 × ${N(A)} = ${cm2(B)}`), { gate:"bx" })] });
    add("di", "The other diagonal", `The box is ${cm(x)} wide.`, { st0:F({ tx:[T] }), ask:askD(`${EL(`${N(x)} × ? = ${N(B)}`)}. How long is the other diagonal?`, [Y(cm(y), `half of ${WH(x, y)} is ${N(A)}.`), [cm(y / 2), `${WH(x, y / 2)} is ${N(A)}. That is the kite, and you need its box.`], [cm(B - x), `That subtracts. ${N(x)} is multiplied by something to make ${N(B)}.`]]), stV:v => F({ tx:[T], yl:v === "a" ? cm(y) : "?" }), fin:() => F({ tx:[T], yl:cm(y) }), w:[LINE(EL(`${N(B)} ÷ ${N(x)} = ${cm(y)}`), { gate:"di", ans:true })] });
    if(set.what) add("an", "Is it the only one?", `Its diagonals are ${cm(x)} and ${cm(y)}.`, { st0:F({ yl:cm(y) }), ask:ms(1500, askD("Can a different kite have the same two diagonals?", [Y("Yes, and it has the same area", "move the place where they cross. The box stays the same."), ["Yes, but its area is different", "The box is the same, and a kite is always half of it."], ["No. The diagonals decide its shape", "They can cross in other places."]])), stV:v => v === "a" ? Object.assign(F({ yl:cm(y), gh:[[x / 2, cy]] }), { cy:c2 }) : F({ yl:cm(y) }), fin:() => Object.assign(F({ yl:cm(y), gh:[[x / 2, cy]] }), { cy:c2 }), w:[SENT("Same diagonals, so the same area.", { gate:"an" })] });
    if(set.tem) temS(add, `A student works out ${N(A)} ÷ ${N(x)}, and says the other diagonal is ${cm(A / x)}. What would you say?`, [Y("That is only half of it", `the box is twice as big as the kite, so start with ${N(B)}.`), ["That is right", `Check it: half of ${WH(x, A / x)} is only ${N(A / 2)}.`], [`It is ${N(A)} − ${N(x)}`, "The diagonals are multiplied, not added."]]);
    live(add, TIP[1]);
  }
  /* ---------------- tab 1, Spicy: past kites ---------------- */
  function stepsKq(add, q, R, set){
    const { x, y, cx, cy, r } = q, { A, B, ra, rw } = R, F = o => KI(x, y, cx, cy, Object.assign({ box:0, dg:1, ra:1, xl:cm(x), yl:cm(y) }, o || {})), Q = [[0, 0], [r[0], 0], [r[0], r[1]], [0, r[1]]], RC = o => BH(Q, Object.assign({ b:null, sl:[cm(r[0]), cm(r[1])], xl:[{ p:Q[0], q:Q[2], w:cm(r[2]), c:HTC.base, sd:1, k:.74 }, { p:Q[1], q:Q[3], w:cm(r[2]), c:HTC.ht, sd:1, k:.74 }] }, o || {}));
    add("nm", "Is it a kite?", "Its diagonals meet at a right angle.", { dur:700, st0:F(), ask:askD("Is this shape a kite?", [Y("No. None of its sides are equal", "a kite has two pairs of equal sides."), ["Yes, because its diagonals meet at a right angle", "A kite’s do, and one of them cuts the other in half as well."], ["Yes, because it has four corners", "Lots of shapes with four corners aren’t kites."]]), w:[SENT("It isn’t a kite.", { gate:"nm" })] });
    add("qu", "Put it in a box", "The diagonals still cut the box into four small boxes.", { dur:900, st0:F({ box:1, q:1 }), ask:ms(1900, askD("Is it still half of its box?", [Y("Yes", "each side cuts a small box in half, whatever its size."), ["No, because it isn’t a kite", "Look at one small box at a time. Where does the side go?"], ["You can’t tell without the sides", "You don’t need them. Look at one small box at a time."]])), stV:v => F({ box:1, q:v === "a" ? 0 : 1, tn:v === "a" ? 1 : 0 }), fin:() => F({ box:1, tn:1 }), w:[SENT("Half of each small box, so half of the whole box.", { gate:"qu" })] });
    add("ar", "Now the area", `The box is ${cm(x)} by ${cm(y)}.`, { dur:1100, st0:F({ box:1 }), ask:askD("What is the area of the shape?", [Y(cm2(A), `half of ${WH(x, y)}.`), [cm2(B), "That is the whole box."], [cm2(A / 2), "That halves it twice."]]), stV:v => F({ box:1, mid:v === "a" ? cm2(A) : null }), fin:() => F({ box:1, mid:cm2(A) }), w:[LINE(EL(HXq(x, y)), { gate:"ar", ans:true })] });
    add("rt", "What if they don’t meet at a right angle?", `This rectangle is ${cm(r[0])} by ${cm(r[1])}. Its diagonals are both ${cm(r[2])}.`, { dur:900, st0:RC(), ask:askD(`Does ${EL(HX(r[2], r[2]))} give the area of the rectangle?`, [Y(`No. That is ${cm2(rw)}, and its area is ${cm2(ra)}`, "its diagonals don’t meet at a right angle, so they aren’t the width and height of a box."), [`Yes. Its area is ${cm2(rw)}`, `The rectangle is ${WH(r[0], r[1])} = ${cm2(ra)}.`], ["Yes. It works for any two diagonals", `Work out ${WH(r[0], r[1])}, and compare.`]]), stV:v => RC({ mid:v === "a" ? cm2(ra) : null }), fin:() => RC({ mid:cm2(ra) }), w:[SENT("½ × one diagonal × the other only works when they meet at a right angle.", { gate:"rt" })] });
    if(set.tem) temS(add, "A student says ½ × one diagonal × the other is only for kites. What would you say?", [Y("It worked for a shape that isn’t a kite", "all it needs is two diagonals that meet at a right angle."), ["That is right", "The first shape wasn’t a kite, and it worked."], ["It works for every shape with four sides", "It didn’t work for the rectangle."]]);
    live(add, TIP[1]);
  }

  /* ---------------- tab 2, Sweet: slide the crossing ---------------- */
  function stepsSk(add, q, R, set){
    const { x, y, cy } = q, { A, B } = R, F = (c, o) => KI(x, y, x / 2, c, Object.assign({ gr:1, dg:1, xl:cm(x), yl:cm(y) }, o || {})), W = { a:"It stays the same", b:"It is biggest when they cross in the middle", c:"It is smallest when they cross in the middle" };
    if(set.what) callS(add, q, `The diagonals are ${cm(x)} and ${cm(y)}.`, F(cy), `Slide the ${cm(x)} diagonal up and down. What happens to the area?`, W);
    add("md", "Slide it to the middle", "Now the diagonals cut each other in half.", { dur:1400, st0:F(y / 2, { gh:[[x / 2, cy]] }), ask:askD("What else can you call this kite now?", [Y("A rhombus", "all four of its sides are the same length."), ["A square", "Its corners aren’t right angles. The diagonals of a square are the same length."], ["A rectangle", "Its corners aren’t right angles."]]), stV:v => F(y / 2, { gh:[[x / 2, cy]], tk:v === "a" ? 1 : null }), fin:() => F(y / 2, { gh:[[x / 2, cy]], tk:1 }), w:[SENT("Crossing in the middle: a rhombus.", { gate:"md" })] });
    add("ar", "Its area now", "The box hasn’t changed.", { st0:F(y / 2, { tk:1 }), back:set.what ? calledBack("gs", W, "a") : undefined, ask:askD("What is the area of the rhombus?", [Y(cm2(A), `it is still half of ${WH(x, y)}.`), [cm2(B), "That is the whole box."], [cm2(A / 2), "That halves it twice."]]), stV:v => F(y / 2, { tk:1, mid:v === "a" ? cm2(A) : null }), fin:() => F(y / 2, { tk:1, mid:cm2(A) }), w:[LINE(EL(HXq(x, y)), { gate:"ar", ans:true })] });
    add("en", "Slide it to the end", "Now they meet right at the bottom.", { dur:1500, st0:F(0), ask:askD("What shape is it now?", [Y("A triangle", `the two bottom sides make one straight line. ${EL(HXq(x, y))} again.`), ["A kite", "A kite has four corners, and this has three."], ["A rhombus", "A rhombus has four corners, and this has three."]]), stV:v => F(0, { mid:v === "a" ? cm2(A) : null }), fin:() => F(0, { mid:cm2(A) }), w:[LINE(`Triangle: ${EL(HXq(x, y))}`, { gate:"en" })] });
    if(set.what) add("wy", "Why?", "A kite, a rhombus and a triangle.", { ask:askD("Why does the area never change?", [Y("The box stays the same, and the shape is always half of it", "only the crossing moves."), ["The sides stay the same length", "They change as it slides. It is the diagonals that stay the same."], ["It does change, but only a little", `It is ${EL(HX(x, y))} every time.`]]), w:[SENT("Same diagonals, so the same area.", { gate:"wy" })] });
    if(set.tem) temS(add, "A student says a triangle and a kite need different formulas. What would you say?", [Y("It is the same formula here", `${EL(HX(x, y))} is half of the box for both of them.`), ["That is right", `Look at the working. It is ${EL(HX(x, y))} each time.`], ["A triangle doesn’t need the half", "It does. It covers half of its box."]]);
    live(add, TIP[2]);
  }
  /* ---------------- tab 2, Mild: a side you don’t need ---------------- */
  function stepsSr(add, q, R, set){
    const { x, y, s } = q, { A, E } = R, F = o => KI(x, y, x / 2, y / 2, Object.assign({ box:0, dg:1, ra:1, tk:1, xl:cm(x), yl:cm(y), sl:[null, cm(s)] }, o || {}));
    add("wh", "Which two lengths?", "There are three lengths, and you only need two.", { dur:700, st0:F(), ask:askD("Which two lengths give the area of this rhombus?", [Y(`${cm(x)} and ${cm(y)}`, "they are its diagonals, and they meet at a right angle."), [`${cm(s)} and ${cm(s)}`, "Its sides don’t meet at a right angle. If they did, it would be a square."], [`${cm(s)} and ${cm(y)}`, `${cm(s)} is a side, and ${cm(y)} is a diagonal. They don’t meet at a right angle.`]]), stV:v => F({ box:v === "a" ? 1 : 0 }), fin:() => F({ box:1 }), w:[LINE(`Diagonals: ${cm(x)} and ${cm(y)}`, { gate:"wh" })] });
    add("ar", "Now the area", "A rhombus is a kite as well.", { st0:F({ box:1 }), ask:askD("What is the area of the rhombus?", [Y(cm2(A), `half of ${WH(x, y)}.`), [cm2(x * y), "That is the whole box."], [cm2(s * s), `That is ${WH(s, s)}: a square with sides of ${cm(s)}.`]]), stV:v => F({ box:1, mid:v === "a" ? cm2(A) : null }), fin:() => F({ box:1, mid:cm2(A) }), w:[LINE(EL(HXq(x, y)), { gate:"ar", ans:true })] });
    add("fo", `What is the ${cm(s)} for?`, "All four sides are the same.", { ask:askD(`When would you need the ${cm(s)}?`, [Y("To find how far it is round the rhombus", `its perimeter is 4 × ${N(s)} = ${cm(E)}.`), ["To find the area more exactly", `${EL(HX(x, y))} is exact already.`], ["Never. It is a mistake", "It is a real length. It answers a different question."]]), w:[LINE(`Perimeter: ${EL(`4 × ${N(s)} = ${cm(E)}`)}`, { gate:"fo" })] });
    if(set.what) add("sq", `Why isn’t it ${WH(s, s)}?`, `A square with sides of ${cm(s)} has an area of ${cm2(s * s)}.`, { ask:askD("Why does the rhombus have less area than that square?", [Y(`It leans, so it isn’t ${cm(s)} high`, "push a square over, and its sides stay the same, but it gets lower."), ["Its sides are shorter", `All of its sides are ${cm(s)}, the same as the square.`], ["It has more area, not less", `The rhombus is ${cm2(A)}, and the square is ${cm2(s * s)}.`]]) });
    if(set.tem) temS(add, "A student multiplies all three lengths. What would you say?", [Y("An area only needs two of them", "one across and one up, and then the half."), ["That is right, because they are all there", "You can be given more than you need."], ["Add them instead", "That doesn’t count squares."]]);
    live(add, TIP[2]);
  }
  /* ---------------- tab 2, Medium: a rhombus, two ways ---------------- */
  function stepsSb(add, q, R, set){
    const { x, y, s } = q, { A, h, P, r0 } = R, mi = [(P[0][0] + P[2][0]) / 2, (P[0][1] + P[2][1]) / 2], un = (a, b) => { const l = hyp(b[0] - a[0], b[1] - a[1]); return [(b[0] - a[0]) / l, (b[1] - a[1]) / l]; }, sl = [cm(s)], D = o => BH(P, Object.assign({ b:null, rot:r0, fit:[r0, 0], sl, xl:[{ p:P[3], q:P[1], w:cm(x), c:HTC.base, sd:1, k:.74, r:{ p:mi, d:un(mi, P[1]), n:un(mi, P[2]) } }, { p:P[0], q:P[2], w:cm(y), c:HTC.ht, sd:1, k:.74 }] }, o || {})), T = o => BH(P, Object.assign({ fit:[r0, 0], sl, h:1, hl:"?", wl:cm(12.5), mid:cm2(A) }, o || {}));
    add("ar", "Start with its diagonals", "A rhombus is a kite.", { dur:700, st0:D({ wl:cm(12.5) }), ask:askD("What is the area of this rhombus?", [Y(cm2(A), `half of ${WH(x, y)}.`), [cm2(x * y), "That is the whole box."], [cm2(s * s), `That is a square with sides of ${cm(s)}.`]]), stV:v => D({ wl:cm(12.5), mid:v === "a" ? cm2(A) : null }), fin:() => D({ wl:cm(12.5), mid:cm2(A) }), w:[LINE(EL(HXq(x, y)), { gate:"ar" })] });
    add("ba", "It is a parallelogram too", "Turn the page, so that a side is at the bottom.", { dur:1500, st0:T({ h:0, hl:null }), ask:askD("What is the formula for the area of a parallelogram?", [Y("Base × height", `any side can be the base, and they are all ${cm(s)}.`), ["Side × side", "That only works when it stands straight up."], ["½ × base × height", "That is a triangle."]]), w:[SENT("Any parallelogram: base × height.", { gate:"ba" })] });
    add("hi", "Same shape, same area", `The base is ${cm(s)}.`, { st0:T(), ask:ms(1700, askD(`${EL(`${N(s)} × ? = ${N(A)}`)}. How high is it?`, [Y(cm(h), `${WH(s, h)} = ${N(A)}.`), [cm(s), `Then it would be a square: ${WH(s, s)} = ${N(s * s)}.`], [cm(h / 2), `${WH(s, h / 2)} is only ${N(A / 2)}.`]])), stV:v => v === "a" ? T({ hl:cm(h), sq:{ at:ftP(P, 0) } }) : T(), fin:() => T({ hl:cm(h), sq:{ at:ftP(P, 0) } }), w:[LINE(EL(`${N(A)} ÷ ${N(s)} = ${cm(h)}`), { gate:"hi", ans:true })] });
    if(set.what) add("wy", "Two formulas, one area", `${HX(x, y)}, and ${WH(s, h)}.`, { st0:T({ hl:cm(h) }), ask:askD("Which one is the right formula for a rhombus?", [Y("Both of them", "it is a kite and a parallelogram. Use the lengths that you have."), ["Only the one with the diagonals", `${WH(s, h)} is ${N(A)} as well.`], ["Only base × height", `${EL(HX(x, y))} is ${N(A)} as well.`]]), w:[SENT("One shape has one area. Use the lengths that you have.", { gate:"wy" })] });
    if(set.tem) temS(add, `A student says it is ${cm(s)} high, because all of its sides are ${cm(s)}. What would you say?`, [Y("That is only true for a square", `this one leans, so it is only ${cm(h)} high.`), ["That is right", `Then its area would be ${cm2(s * s)}, and it is ${cm2(A)}.`], [`It is ${cm(y)} high, like its diagonal`, `The ${cm(y)} diagonal leans now. It is longer than the height.`]]);
    live(add, TIP[2]);
  }
  /* ---------------- tab 2, Spicy: a square from its diagonal ---------------- */
  function stepsSs(add, q, R, set){
    const { d } = q, { A, lo, d2, A2 } = R, f = Math.max(d, d2), F = o => KI(d, d, d / 2, d / 2, Object.assign({ box:0, dg:1, ra:1, tk:1, xl:cm(d), fx:f, fy:f }, o || {})), E = o => KI(d2, d2, d2 / 2, d2 / 2, Object.assign({ box:0, dg:1, ra:1, tk:1, xl:"?", fx:f, fy:f, mid:cm2(A2) }, o || {}));
    add("kn", "A square on its corner", "Only one diagonal has been measured.", { dur:700, st0:F(), ask:askD("How long is the other diagonal?", [Y(cm(d), "a square looks the same when you give it a quarter turn."), [`More than ${cm(d)}`, "Give the square a quarter turn. Does it look different?"], ["You can’t tell", "You can, because it is a square. Give it a quarter turn."]]), stV:v => F({ yl:v === "a" ? cm(d) : null }), fin:() => F({ yl:cm(d) }), w:[LINE(`Both diagonals are ${cm(d)}`, { gate:"kn" })] });
    add("ar", "Now the area", "A square is a kite as well.", { st0:F({ yl:cm(d), box:1 }), ask:askD("What is the area of the square?", [Y(cm2(A), `it is half of its box, ${WH(d, d)}.`), [cm2(d * d), "That is the box around it."], [cm2(A / 2), `That is ${WH(d / 2, d / 2)}, and ${cm(d / 2)} is half of a diagonal. It isn’t a side.`]]), stV:v => F({ yl:cm(d), box:1, mid:v === "a" ? cm2(A) : null }), fin:() => F({ yl:cm(d), box:1, mid:cm2(A) }), w:[LINE(EL(HXq(d, d)), { gate:"ar", ans:true })] });
    if(set.what) add("sd", "How long are its sides?", `Side × side has to make ${N(A)}.`, { ask:askD("How long is each side of the square?", [Y(`Between ${cm(lo)} and ${cm(lo + 1)}`, `${WH(lo, lo)} = ${N(lo * lo)}, and ${WH(lo + 1, lo + 1)} = ${N((lo + 1) * (lo + 1))}.`), [`Exactly ${cm(d / 2)}`, `${WH(d / 2, d / 2)} is only ${N(d * d / 4)}.`], [`Exactly ${cm(A / 2)}`, `${WH(A / 2, A / 2)} is ${N(A * A / 4)}. The side is multiplied by itself, not by 2.`]]), w:[LINE(`Side: between ${cm(lo)} and ${cm(lo + 1)}`, { gate:"sd" })] });
    add("bk", "Now go backwards", `Another square has an area of ${cm2(A2)}.`, { dur:1100, st0:E(), ask:askD("How long is its diagonal?", [Y(cm(d2), `its box is ${N(2 * A2)}, and that is ${WH(d2, d2)}.`), [cm(d2 / 2), `Half of ${WH(d2 / 2, d2 / 2)} is only ${N(d2 * d2 / 8)}.`], [cm(A2 / 2), `Half of ${WH(A2 / 2, A2 / 2)} is ${N(A2 * A2 / 8)}.`]]), stV:v => E(v === "a" ? { xl:cm(d2), box:1 } : {}), fin:() => E({ xl:cm(d2), box:1 }), w:[LINE(EL(`2 × ${N(A2)} = ${N(2 * A2)} = ${WH(d2, d2)}`)), LINE(`Diagonal: ${cm(d2)}`, { gate:"bk", ans:true })] });
    if(set.tem) temS(add, "A student says you can’t find the area of a square without its side. What would you say?", [Y("One diagonal is enough", "it gives you the box, and the square is half of it."), ["That is right", `You found ${cm2(A)}, and nobody measured a side.`], ["You need both diagonals and a side", "The diagonals are equal, and you didn’t need the side."]]);
    live(add, TIP[2]);
  }

  /* ---------------- tab 3, Sweet: cut and turn ---------------- */
  const exT = (a, b, h, x) => [Math.min(0, x), 0, Math.max(b, x + a), h];
  function stepsTg(add, q, R, set){
    const { a, b, h, x } = q, { m, A } = R, gr = [a, b, h, x, m].every(isInt) && b <= 14 && h <= 10 ? 1 : 0, F = o => WI([TZ(a, b, h, x, Object.assign({ gr, al:cm(a), bl:cm(b), hl:cm(h) }, o || {}))], [exT(a, b, h, x)], { wl:cm(12.5) }), C = o => F(Object.assign({ tn:1, mn:1, al:null, bl:null }, o || {})), W = { a:`${cm(m)} by ${cm(h)}`, b:`${cm(b)} by ${cm(h)}`, c:`${cm(a)} by ${cm(h)}` };
    if(set.what) callS(add, q, `The top is ${cm(a)}, and the bottom is ${cm(b)}.`, F(), "Which rectangle has the same area as this trapezium?", W);
    add("cu", "Cut and turn", "Cut straight down from the middle of each sloping side. Turn the corners up.", { dur:1900, st0:C(), back:set.what ? calledBack("gs", W, "a") : undefined, ask:askD("It is a rectangle now. How wide is it?", [Y(cm(m), `halfway between ${N(a)} and ${N(b)}.`), [cm(b), "The corners came off the bottom, so it is narrower than that."], [cm(a), "The corners went on at the top, so it is wider than that."]]), stV:v => C({ rl:v === "a" ? cm(m) : null }), fin:() => C({ rl:cm(m) }), w:[LINE(`Middle width: ${cm(m)}`, { gate:"cu" })] });
    add("ar", "Now the area", `It is ${cm(h)} high.`, { st0:C({ rl:cm(m) }), ask:askD("What is the area?", [Y(cm2(A), `${WH(m, h)}.`), [cm2(b * h), `That is ${WH(b, h)}, as wide as the bottom.`], [cm2(a * h), `That is ${WH(a, h)}, as wide as the top.`]]), stV:v => C({ rl:cm(m), mid:v === "a" ? cm2(A) : null }), fin:() => C({ rl:cm(m), mid:cm2(A) }), w:[LINE(EL(WHq(m, h)), { gate:"ar", ans:true })] });
    add("wy", "Turn them back", `Halfway up, the trapezium is ${cm(m)} wide.`, { dur:1500, st0:F({ mn:1, ml:cm(m) }), ask:askD("Why is the middle halfway between the top and the bottom?", [Y("What came off the bottom went on at the top", "one end lost as much as the other end gained."), ["The two sloping sides are the same length", "It works when they are different as well. Try it in Explore."], ["The top is half of the bottom", "It doesn’t have to be. It works for any top and bottom."]]), w:[SENT("Area = the middle width × the height", { gate:"wy" })] });
    if(set.tem) temS(add, `A student says the area is ${WH(b, h)}, because it is ${cm(b)} long. What would you say?`, [Y("It is only that wide at the bottom", `it gets narrower as you go up. In the middle it is ${cm(m)}.`), ["That is right", "Put that rectangle around it. It has empty corners at the top."], [`It is ${WH(a, h)}`, "It is only that wide at the top."]]);
    live(add, TIP[3]);
  }
  /* ---------------- tab 3, Mild: the middle width, and the usual formula ---------------- */
  function stepsTm(add, q, R, set){
    const { a, b, h, s } = q, { m, A, x, E } = R, F = o => WI([TZ(a, b, h, x, Object.assign({ al:cm(a), bl:cm(b), hl:cm(h), sr:cm(s), mn:1 }, o || {}))], [exT(a, b, h, x)], { wl:cm(12.5) });
    add("mw", "The middle width", `Halfway up, its width is halfway between ${cm(a)} and ${cm(b)}.`, { dur:700, st0:F({ ml:"?" }), ask:askD("How wide is it halfway up?", [Y(cm(m), `add ${N(a)} and ${N(b)}, and halve.`), [cm(a + b), "That is the top and the bottom together. Halve it."], [cm(b - a), "That is how much longer the bottom is."]]), stV:v => F({ ml:v === "a" ? cm(m) : "?" }), fin:() => F({ ml:cm(m) }), w:[LINE(`Middle: ${EL(`(${N(a)} + ${N(b)}) ÷ 2 = ${cm(m)}`)}`, { gate:"mw" })] });
    add("ar", "Now the area", "The middle width × the height.", { st0:F({ ml:cm(m) }), ask:askD("What is the area of the trapezium?", [Y(cm2(A), `${WH(m, h)}.`), [cm2((a + b) * h), "That uses the top and the bottom together. Halve it."], [cm2(m * s), `${cm(s)} is the sloping side. It is only ${cm(h)} high.`]]), stV:v => F({ ml:cm(m), mid:v === "a" ? cm2(A) : null }), fin:() => F({ ml:cm(m), mid:cm2(A) }), w:[LINE(EL(WHq(m, h)), { gate:"ar", ans:true })] });
    add("fo", "The usual formula", `You will also see it written ${FT(a, b, h)}.`, { st0:F({ ml:cm(m), mid:cm2(A) }), ask:askD(`Which part of ${EL(FT(a, b, h))} is the middle width?`, [Y(EL(`½ × (${N(a)} + ${N(b)})`), `add them, and halve: ${N(m)}.`), [EL(`(${N(a)} + ${N(b)})`), `That is ${N(a + b)}: the top and the bottom together.`], [EL(`½ × ${N(h)}`), "That is half of the height."]]), w:[LINE(EL(`${FT(a, b, h)} = ${cm2(A)}`), { gate:"fo" }), SENT(`${EL("½(<i>a</i> + <i>b</i>)<i>h</i>")} is the middle width × the height.`, { gate:"fo" })] });
    if(set.what) add("pe", `What is the ${cm(s)} for?`, "Both sloping sides are the same here.", { ask:askD(`When would you need the ${cm(s)}?`, [Y("To find how far it is round the trapezium", `its perimeter is ${N(a)} + ${N(s)} + ${N(b)} + ${N(s)} = ${cm(E)}.`), ["To find the area more exactly", `${EL(WH(m, h))} is exact already.`], ["Never. It is a mistake", "It is a real length. It answers a different question."]]), w:[LINE(`Perimeter: ${cm(E)}`, { gate:"pe" })] });
    if(set.tem) temS(add, `A student says the area is ${WH(b, h)}, because the base is ${cm(b)}. What would you say?`, [Y("It is only that wide at the bottom", `it gets narrower as you go up. Its middle width is ${cm(m)}.`), ["That is right", "That is a parallelogram, with a top as long as its bottom."], [`It is ½ × ${WH(b, h)}`, "That is a triangle, with a top of 0."]]);
    live(add, TIP[3]);
  }
  /* ---------------- tab 3, Medium: shrink the top ---------------- */
  function stepsTf(add, q, R, set){
    const { b, h } = q, V = R.v, ex = [0, 0, b * 1.25, h], F = (i, o, g) => WI([TZ(V[i].a, b, h, R.xx(V[i].a), Object.assign({ al:i === 2 ? null : cm(V[i].a), bl:cm(b), hl:cm(h), mn:1 }, o || {}))], [ex], Object.assign({ wl:cm(12.5), tx:[""] }, g || {})), D = (i, o) => F(i, Object.assign({ ml:cm(V[i].m), mid:cm2(V[i].A) }, o || {})), wk = i => `Top ${cm(V[i].a)}: ${EL(WHq(V[i].m, h))}`;
    add("pa", "The top is as long as the bottom", "It is a parallelogram, and it is the same width all the way up.", { dur:700, st0:F(0, { ml:cm(b) }), ask:askD("What is its area?", [Y(cm2(V[0].A), `${WH(b, h)}.`), [cm2(V[2].A), "That halves it. A triangle would need the half."], [cm2(b + h), "That adds the two lengths. Multiply them."]]), stV:v => v === "a" ? D(0) : F(0, { ml:cm(b) }), fin:() => D(0), w:[LINE(wk(0), { gate:"pa" })] });
    add("hf", "Shrink the top", `Now the top is ${cm(b / 2)}, and it is a trapezium.`, { dur:1300, st0:F(1, { ml:"?" }), ask:askD("How wide is it in the middle now?", [Y(cm(V[1].m), `halfway between ${N(b / 2)} and ${N(b)}.`), [cm(b / 2), "That is the top. The middle is wider."], [cm(b), "That is the bottom. The middle is narrower."]]), stV:v => v === "a" ? D(1) : F(1, { ml:"?" }), fin:() => D(1), w:[LINE(wk(1), { gate:"hf" })] });
    if(set.what) add("ha", "Is that half?", `The top was ${cm(b)}. Now it is ${cm(b / 2)}, and that is half as long.`, { st0:D(1), ask:askD("Is the area half of what it was?", [Y("No, it is more than half", `it was ${cm2(V[0].A)}, and it is ${cm2(V[1].A)}. The bottom is as long as before.`), ["Yes, because the top is half as long", "Only the top has changed. The bottom is as long as before."], ["No, it is less than half", `Half of ${N(V[0].A)} is ${N(V[2].A)}, and it is ${N(V[1].A)} now.`]]) });
    add("ze", "Shrink it to nothing", "Now the top is 0, and it is a triangle.", { dur:1300, st0:F(2, { ml:"?" }), ask:askD("How wide is the triangle in the middle?", [Y(cm(V[2].m), `halfway between 0 and ${N(b)}.`), [cm(0), "That is the top. Halfway up it is wider than that."], [cm(b), "That is the bottom. The middle is narrower."]]), stV:v => v === "a" ? D(2) : F(2, { ml:"?" }), fin:() => D(2), w:[LINE(wk(2), { gate:"ze" })] });
    add("on", "How many formulas?", "A parallelogram, a trapezium and a triangle.", { st0:D(2), ask:askD("How many formulas did you need for the three shapes?", [Y("One: the middle width × the height", "you did the same thing every time."), ["Three: one for each shape", "Look at the working. It is the same each time."], ["Two: a triangle needs its own", `${EL(HX(b, h))} is ${N(V[2].A)} too, because half of the base is its middle width.`]]), w:[SENT("One idea: the middle width × the height", { gate:"on", ans:true })] });
    if(set.tem) temS(add, "A student says a triangle has no middle width, because it has no top. What would you say?", [Y("Its top is 0", `halfway between 0 and ${N(b)} is ${N(b / 2)}.`), ["That is right", "Look halfway up. It is still that wide."], ["Its middle width is the same as its base", "It gets narrower as you go up."]]);
    live(add, TIP[3]);
  }
  /* ---------------- tab 3, Spicy: the top is missing ---------------- */
  function stepsTk(add, q, R, set){
    const { A, b, h } = q, { m, a, b2, a2 } = R, x = (b - a) * .4, F = o => WI([TZ(a, b, h, x, Object.assign({ al:"?", bl:cm(b), hl:cm(h), mid:cm2(A) }, o || {}))], [exT(a, b, h, x)], { wl:cm(12.5) }), M = o => F(Object.assign({ mn:1, ml:cm(m) }, o || {})), x2 = (b2 - a2) * .4, Q = o => WI([TZ(a2, b2, h, x2, Object.assign({ al:"?", bl:cm(b2), hl:cm(h), mn:1, ml:cm(m), gh:[[a, b, h, x]] }, o || {}))], [exT(a, b, h, x)], { wl:cm(12.5) });
    add("mi", "The middle width first", "The middle width × the height is the area.", { dur:700, st0:F({ mn:1, ml:"?" }), ask:askD(`${EL(`? × ${N(h)} = ${N(A)}`)}. How wide is it in the middle?`, [Y(cm(m), `${N(A)} ÷ ${N(h)}.`), [cm(2 * m), "That is the top and the bottom together."], [cm(A - h), "That subtracts. The width is multiplied by the height."]]), stV:v => F({ mn:1, ml:v === "a" ? cm(m) : "?" }), fin:() => M(), w:[LINE(`Middle: ${EL(`${N(A)} ÷ ${N(h)} = ${cm(m)}`)}`, { gate:"mi" })] });
    add("to", "Now the top", `${cm(m)} is halfway between the top and the ${cm(b)} bottom.`, { st0:M(), ask:askD("How long is the top?", [Y(cm(a), `${N(b)} − ${N(b - m)} = ${N(m)}, and ${N(m)} − ${N(b - m)} = ${N(a)}.`), [cm(b - m), `That is how far it is from ${N(b)} to ${N(m)}. Go down by the same again from ${N(m)}.`], [cm((m + b) / 2), `That is halfway between ${N(m)} and ${N(b)}. The ${N(m)} has to be in the middle.`]]), stV:v => M({ al:v === "a" ? cm(a) : "?" }), fin:() => M({ al:cm(a) }), w:[LINE(`Top: ${cm(a)}`, { gate:"to", ans:true })] });
    add("fo", "With the usual formula", `${FT(1, b, h).replace("(1 ", "(? ")} = ${N(A)}`, { ask:askD(`${EL(`${FT(1, b, h).replace("(1 ", "(? ")} = ${N(A)}`)}. What does ? + ${N(b)} have to be?`, [Y(N(2 * m), `half of ${N(2 * m)} is ${N(m)}, and ${WH(m, h)} = ${N(A)}.`), [N(m), `Then half of it is only ${N(m / 2)}.`], [N(A), "That is the area."]]), w:[LINE(EL(`${FT(a, b, h)} = ${cm2(A)}`), { gate:"fo" })] });
    if(set.what) add("mo", "Another one with the same area", `Make the bottom ${cm(2)} shorter. Keep the height, and the area.`, { dur:1100, st0:Q(), ask:askD("How long does the top have to be now?", [Y(cm(a2), `the middle width stays ${cm(m)}, so one end gains what the other loses.`), [cm(a), `Then the middle would be ${cm(m - 1)}.`], [cm(a - 2), "Then both ends are shorter, and the area is less."]]), stV:v => Q({ al:v === "a" ? cm(a2) : "?" }), fin:() => Q({ al:cm(a2) }), w:[SENT("Same middle width and same height, so the same area.", { gate:"mo" })] });
    if(set.tem) temS(add, `A student works out ${N(A)} ÷ ${N(h)} = ${N(m)}, and says the top is ${cm(m)}. What would you say?`, [Y(`${cm(m)} is the middle width`, "the top is as far below it as the bottom is above it."), ["That is right", `Then the middle would be halfway between ${N(m)} and ${N(b)}.`], [`The top is ${cm(2 * m)}`, "That is the top and the bottom together."]]);
    live(add, TIP[3]);
  }

  /* ---------------- tab 4, Sweet: which rectangle? ---------------- */
  const NMS = { t:"triangle", z:"trapezium", p:"parallelogram", k:"kite" };
  function stepsOr(add, q, R, set){
    const t = q.t, { W, H, A } = R, nm = NMS[t], K = t === "k", ex = K ? [0, 0, q.x, q.y] : exT(q.a, q.b, q.h, q.x), S0 = o => WI([K ? KT(q.x, q.y, q.cy, Object.assign({ gr:1, xl:cm(q.x), yl:cm(q.y) }, o || {})) : TZ(q.a, q.b, q.h, q.x, Object.assign({ gr:1, bl:cm(q.b), al:t === "z" ? cm(q.a) : null, hl:cm(q.h) }, o || {}))], [ex], { wl:cm(12.5) }), S1 = o => S0(Object.assign(K ? { mv:1, xl:null, yl:null, hl:cm(H) } : { tn:1, al:null, bl:null }, { rl:cm(W) }, o || {}));
    const L = K ? [[q.x, H, "That is its box, and the kite is only half of it."], [W, H / 2, "That is only half as high as the kite."]] : t === "t" ? [[q.b, H, "That is as wide as the base. The triangle gets narrower as you go up."], [W, H / 2, "That is only half as high as the triangle."]] : t === "z" ? [[q.b, H, "That is as wide as the bottom. It is too big."], [q.a, H, "That is as wide as the top. It is too small."]] : [[q.b + q.x, H, "Leaning over doesn’t make it any wider. Look along the bottom."], [q.b / 2, H, "That is half of it. A triangle would need the half."]], k = Math.min(78 / Math.max(W, ...L.map(z => z[0])), 42 / H), by = (w, h) => `${cm(w)} by ${cm(h)}`, pic = (w, h) => rcT(w, h, k, N(w), N(h));
    const FROM = { t:["Half of its base", "halfway up, the triangle is that wide."], z:["Halfway between its top and its bottom", "it is the middle width."], p:["All of its base", "it is the same width all the way up."], k:["Half of the diagonal that goes across", "the left half filled the gaps on the right."] }, WR = { t:[["All of its base", "The rectangle is only half as wide as the base."], ["Half of its height", `It is still ${cm(H)} high.`]], z:[["All of the bottom", `The bottom is ${cm(q.b)}.`], ["The top and the bottom together", "That is twice as wide."]], p:[["Half of its base", `The base is ${cm(q.b)}, the same as the rectangle.`], ["Its sloping side", "Nobody measured the sloping side."]], k:[["All of the diagonal that goes across", `That diagonal is ${cm(q.x)}.`], ["Half of the diagonal that goes up", `The rectangle is still ${cm(H)} high.`]] };
    add("or", "Which rectangle?", `Cut the ${nm} up, and move the pieces.`, { dur:700, st0:S0(), ask:ms(2000, askD(`Which rectangle has the same area as this ${nm}?`, [Y(by(W, H), "the pieces fill it exactly.", pic(W, H))].concat(L.map(z => [by(z[0], z[1]), z[2], pic(z[0], z[1])])))), stV:v => v === "a" ? S1() : S0(), fin:() => S1(), w:[LINE(`Rectangle: ${cm(W)} by ${cm(H)}`, { gate:"or" })] });
    if(set.what) add("wy", "Is it the same amount?", "It has a different shape now.", { st0:S1(), ask:askD(`Why does the rectangle have the same area as the ${nm}?`, [Y("The pieces moved, and that is all", "nothing was added, and nothing was taken away."), ["They are the same height", "Two shapes can be the same height and have different areas."], ["All shapes have the same area as a rectangle that is as wide as they are", `The ${nm} was ${cm(K ? q.x : Math.max(q.b, q.x + q.a))} wide.`]]) });
    add("ar", "Now the area", "A rectangle is easy.", { st0:S1(), ask:askD(`What is the area of the ${nm}?`, [Y(cm2(A), `${WH(W, H)}.`), [cm2(L[0][0] * L[0][1]), `That is ${WH(L[0][0], L[0][1])}, and the rectangle is only ${cm(W)} wide.`], [cm2(W + H), "That adds the two lengths. Multiply them."], ...(near(W + H, A) || near(W + H, L[0][0] * L[0][1]) ? [[cm2(A / 2), "That halves it. It is a rectangle now."]] : [])]), stV:v => S1({ mid:v === "a" ? cm2(A) : null }), fin:() => S1({ mid:cm2(A) }), w:[LINE(EL(WHq(W, H)), { gate:"ar", ans:true })] });
    add("wd", "Turn it back", `The rectangle was ${cm(W)} wide.`, { dur:1500, st0:S0(Object.assign({ mid:cm2(A) }, K ? {} : { mn:1 })), ask:askD(`Where on the ${nm} does the ${cm(W)} come from?`, [Y(...FROM[t])].concat(WR[t])), w:[SENT({ t:"Triangle: half of the base × the height", z:"Trapezium: the middle width × the height", p:"Parallelogram: the base × the height", k:"Kite: half of one diagonal × the other" }[t], { gate:"wd" })] });
    if(set.tem) temS(add, "A student says every shape needs its own idea. What would you say?", [Y("Each one turns into a rectangle", "so the idea is always a width × a height."), ["That is right", "Try another shape. It turns into a rectangle too."], ["Only rectangles have a width and a height", `You found both of them for a ${nm}.`]]);
    live(add, TIP[4]);
  }
  /* ---------------- tab 4, Mild: too many lengths ---------------- */
  function stepsWl(add, q, R, set){
    const K = q.t === "k", { A, E, m } = R, nm = NMS[q.t], F = K ? o => KI(q.x, q.y, q.x / 2, q.cy, Object.assign({ box:0, dg:1, ra:1, xl:cm(q.x), yl:cm(q.y), sl:[null, cm(q.s[0]), cm(q.s[1])] }, o || {})) : o => WI([TZ(q.a, q.b, q.h, 0, Object.assign({ al:cm(q.a), bl:cm(q.b), hl:cm(q.h), sr:cm(q.s) }, o || {}))], [exT(q.a, q.b, q.h, 0)], { wl:cm(12.5) });
    const G1 = K ? { box:1 } : { mn:1, ml:cm(m) }, L3 = (...z) => listAnd(z.map(cm));
    add("wh", "Which lengths?", K ? "There are four lengths here." : "Four lengths, and you don’t need all of them.", { dur:700, st0:F(), ask:askD("Which lengths do you need for the area?", K ? [Y(L3(q.x, q.y), "they are its diagonals, and they meet at a right angle."), [L3(q.s[0], q.s[1]), "Those are two of its sides."], [L3(q.x, q.s[1]), "One is a diagonal, and one is a side."]] : [Y(L3(q.a, q.b, q.h), "the top, the bottom, and how high it is."), [L3(q.a, q.b, q.s), `${cm(q.s)} is the sloping side. It isn’t how high it is.`], ["All four of them", "You can be given more than you need."]]), stV:v => F(v === "a" ? G1 : {}), fin:() => F(G1), w:[LINE(K ? `Diagonals: ${cm(q.x)} and ${cm(q.y)}` : `Middle width ${cm(m)}, height ${cm(q.h)}`, { gate:"wh" })] });
    add("ar", "Now the area", K ? "Half of its box." : "The middle width × the height.", { st0:F(G1), ask:askD(`What is the area of the ${nm}?`, K ? [Y(cm2(A), `half of ${WH(q.x, q.y)}.`), [cm2(q.x * q.y), "That is the whole box."], [cm2(q.s[0] * q.s[1]), "That multiplies two of its sides."]] : [Y(cm2(A), `${WH(m, q.h)}.`), [cm2((q.a + q.b) * q.h), "That uses the top and the bottom together. Halve it."], [cm2(m * q.s), `That uses the sloping side, ${cm(q.s)}.`]]), stV:v => F(Object.assign({}, G1, { mid:v === "a" ? cm2(A) : null })), fin:() => F(Object.assign({}, G1, { mid:cm2(A) })), w:[LINE(EL(K ? HXq(q.x, q.y) : WHq(m, q.h)), { gate:"ar", ans:true })] });
    add("ot", K ? "What are the others for?" : "What is the other one for?", "You didn’t use every length.", { ask:askD(K ? `When would you need ${L3(q.s[0], q.s[1])}?` : `When would you need the ${cm(q.s)}?`, [Y(`To find how far it is round the ${nm}`, K ? `its perimeter is ${N(q.s[0])} + ${N(q.s[0])} + ${N(q.s[1])} + ${N(q.s[1])} = ${cm(E)}.` : `its perimeter is ${N(q.a)} + ${N(q.s)} + ${N(q.b)} + ${N(q.h)} = ${cm(E)}.`), ["To find the area more exactly", "The area is exact already."], ["Never. They are there to trick you", "They are real lengths. They answer a different question."]]), w:[LINE(`Perimeter: ${cm(E)}`, { gate:"ot" })] });
    if(set.what) add("sp", "How can you spot them?", "Next time it will be a different shape.", { ask:askD("How can you spot the lengths you need for an area?", [Y("Look for a right angle", "a width and a height always meet at one."), ["Choose the biggest ones", "A side that leans is often one of the biggest."], ["Choose the ones along the edge", "The edge is for the perimeter."]]) });
    if(set.tem) temS(add, "A student says you have to use every length in the picture. What would you say?", [Y("Use the ones that answer the question", "the others are true, but they are for something else."), ["That is right", "You found the area without all of them."], ["Use the first two you see", "Check that they meet at a right angle."]]);
    live(add, TIP[4]);
  }
  /* ---------------- tab 4, Medium: three shapes with one area ---------------- */
  function stepsSm(add, q, R, set){
    const { A } = q, { b, y, m, a } = R, h1 = q.t[0], x2 = q.v[0], [h3, b3] = q.z, cy = y * .65, xt = b * .35, xz = (b3 - a) * .4, TR = o => WI([TZ(0, b, h1, xt, Object.assign({ bl:"?", hl:cm(h1), mid:cm2(A) }, o || {}))], [exT(0, b, h1, xt)], { wl:cm(12.5) }), KQ = o => KI(x2, y, x2 / 2, cy, Object.assign({ box:0, dg:1, ra:1, xl:cm(x2), yl:"?", mid:cm2(A), wl:cm(12.5) }, o || {})), ZQ = o => WI([TZ(a, b3, h3, xz, Object.assign({ al:"?", bl:cm(b3), hl:cm(h3), mn:1, ml:cm(m), mid:cm2(A) }, o || {}))], [exT(a, b3, h3, xz)], { wl:cm(12.5) });
    add("t1", `A triangle, ${cm(h1)} high`, `Its area has to be ${cm2(A)}.`, { dur:700, st0:TR(), ask:askD(`${EL(`½ × ? × ${N(h1)} = ${N(A)}`)}. How long is its base?`, [Y(cm(b), `half of ${N(b)} is ${N(b / 2)}, and ${WH(b / 2, h1)} = ${N(A)}.`), [cm(b / 2), `${WH(b / 2, h1)} is ${N(A)}, but a triangle only uses half of its base.`], [cm(A - h1), "That subtracts. The base and the height are multiplied."]]), stV:v => TR({ bl:v === "a" ? cm(b) : "?" }), fin:() => TR({ bl:cm(b) }), w:[LINE(`Triangle: ${EL(HXq(b, h1))}`, { gate:"t1" })] });
    add("t2", `A kite, ${cm(x2)} across`, `Its area has to be ${cm2(A)} too.`, { dur:900, st0:KQ(), ask:askD(`${EL(`½ × ${N(x2)} × ? = ${N(A)}`)}. How long is its other diagonal?`, [Y(cm(y), `half of ${N(x2)} is ${N(x2 / 2)}, and ${WH(x2 / 2, y)} = ${N(A)}.`), [cm(y / 2), `${WH(x2, y / 2)} is ${N(A)}. That is all of its box, and a kite is only half.`], [cm(A - x2), "That subtracts. The diagonals are multiplied."]]), stV:v => KQ({ yl:v === "a" ? cm(y) : "?" }), fin:() => KQ({ yl:cm(y) }), w:[LINE(`Kite: ${EL(HXq(x2, y))}`, { gate:"t2" })] });
    add("t3", `A trapezium, ${cm(h3)} high`, `${N(A)} ÷ ${N(h3)} = ${N(m)}, so it is ${cm(m)} wide in the middle.`, { dur:900, st0:ZQ(), ask:askD(`Its bottom is ${cm(b3)}. How long is its top?`, [Y(cm(a), `${N(m)} is halfway between ${N(a)} and ${N(b3)}.`), [cm(m), "That is the middle width."], [cm(b3 - m), `That is how far it is from ${N(b3)} to ${N(m)}. Go down by the same again from ${N(m)}.`]]), stV:v => ZQ({ al:v === "a" ? cm(a) : "?" }), fin:() => ZQ({ al:cm(a) }), w:[LINE(`Trapezium: ${EL(WHq(m, h3))}`, { gate:"t3", ans:true })] });
    if(set.what) add("al", "What was the same each time?", "Three shapes, three formulas in the book.", { ask:askD(`What did you look for every time?`, [Y(`A width that makes ${N(A)} with the height`, "half a base, half a diagonal, or a middle width."), ["Two sides to multiply", "You didn’t use any of the sloping sides."], [`Two lengths that add up to ${N(A)}`, "A width and a height are multiplied."]]), w:[SENT("One idea: a width × a height", { gate:"al" })] });
    if(set.tem) temS(add, "A student says that if two shapes have the same area, they must have the same height. What would you say?", [Y("Look at these three", `they all make ${cm2(A)}, and their heights are different.`.replace("their heights are different", h1 === y && y === h3 ? "their widths are different" : "they aren’t all the same height")), ["That is right", `This triangle is ${cm(h1)} high, and the kite is ${cm(y)} high.`], ["They must have the same width", "A narrow one can be high, and a wide one can be low."]]);
    live(add, TIP[4]);
  }
  /* ---------------- tab 4, Spicy: a kite cut from a sheet ---------------- */
  function stepsWk(add, q, R, set){
    const { x, y } = q, { A, B, cy } = R, F = (c, o) => KI(x, y, x / 2, c, Object.assign({ bw:cm(x), bh:cm(y), wl:cm(100) }, o || {})), c2 = Math.round(y * .5);
    add("ar", "How much fabric is in the kite?", `The sheet is ${cm(x)} by ${cm(y)}.`, { dur:700, st0:F(cy), ask:askD("What is the area of the kite?", [Y(cm2(A), "half of the sheet."), [cm2(B), "That is the whole sheet."], [cm2(2 * (x + y)), "That is how far it is round the sheet."]]), stV:v => F(cy, { mid:v === "a" ? cm2(A) : null }), fin:() => F(cy, { mid:cm2(A) }), w:[LINE(`Kite: ${EL(HXq(x, y))}`, { gate:"ar", ans:true }), LINE(`Left over: ${cm2(A)}`, { gate:"ar" })] });
    add("mo", "Can you waste less?", `${cm2(A)} was cut off. Use the same sheet, and touch all four sides.`, { st0:F(cy), ask:ms(1500, askD("Could you cut out a kite that wastes less fabric?", [Y("No. It is always half", "move the crossing up or down, and the corners that are left still make half."), ["Yes, if the sticks cross in the middle", "Then it is a rhombus, and it is still half of the sheet."], ["Yes, if the sticks cross near the top", "The top corners get smaller, and the bottom ones get bigger."]])), stV:v => v === "a" ? F(c2, { gh:[[x / 2, cy]] }) : F(cy), fin:() => F(c2, { gh:[[x / 2, cy]] }), w:[SENT("Any kite that touches all four sides uses half of the sheet.", { gate:"mo" })] });
    add("an", "Use the corners", "Four pieces were cut off the first kite.", { dur:1900, st0:F(cy, { tn:1 }), ask:askD("What could you make if you sewed the four pieces together?", [Y("Another kite, the same size", "they cover the first one exactly."), ["Another kite, half as big", "Together they have as much fabric as the first kite."], ["A kite with a hole in the middle", "There are no gaps when they are turned in."]]), w:[SENT("The four corners make a second kite.", { gate:"an" })] });
    if(set.what) add("st", "How much stick?", "One stick goes along each diagonal.", { dur:1300, st0:F(cy, { dg:1, box:0, bw:null, bh:null, xl:cm(x), yl:cm(y), ra:1 }), ask:askD("How much stick does one kite need?", [Y(cm(x + y), `${N(x)} + ${N(y)}.`), [cm(2 * (x + y)), "That is how far it is round the sheet."], [cm((x + y) / 2), "Each stick goes all the way, from corner to corner."]]), w:[LINE(`Stick: ${EL(`${N(x)} + ${N(y)} = ${cm(x + y)}`)}`, { gate:"st" })] });
    if(set.tem) temS(add, "A student says a bigger kite always wastes more of its sheet. What would you say?", [Y("It wastes a bigger amount, but it is always half", "half of a big sheet is more than half of a small one."), ["That is right, so small kites are better", "A small kite uses half of its sheet as well."], ["A bigger kite wastes less", "It is always half of its own sheet."]]);
    live(add, TIP[4]);
  }
  /* ---------------- tab 4, Spicy: a garden bed ---------------- */
  function stepsWb(add, q, R, set){
    const { a, b, h, c } = q, { m, A, g, n } = R, x = (b - a) * .5, F = o => WI([TZ(a, b, h, x, Object.assign({ al:cm(a), bl:cm(b), hl:cm(h) }, o || {}))], [exT(a, b, h, x)], { wl:cm(12.5) }), eq = eqW(g);
    add("ar", "How big is the garden bed?", "It is a trapezium.", { dur:700, st0:F(), ask:askD("What is its area?", [Y(cm2(A), `the middle width is ${N(m)}, and ${WH(m, h)} = ${N(A)}.`), [cm2((a + b) * h), "That uses both ends together. Halve it."], [cm2(b * h), "It is only that wide at the bottom."]]), stV:v => F(v === "a" ? { mn:1, ml:cm(m), mid:cm2(A) } : {}), fin:() => F({ mn:1, ml:cm(m), mid:cm2(A) }), w:[LINE(EL(WHq(m, h)), { gate:"ar" })] });
    add("bg", "How many bags?", `One bag of mulch covers ${cm2(c)}.`, { st0:F({ mn:1, ml:cm(m), mid:cm2(A) }), ask:askD("How many bags do you have to buy?", [Y(`${n} bags`, `${N(A)} ÷ ${N(c)} ${eq} ${N(g)}, and you can’t buy part of a bag.`), [`${n - 1} bags`, `${n - 1} bags only cover ${cm2((n - 1) * c)}.`], [`${N(A * c)} bags`, `That multiplies. Each bag covers ${cm2(c)}, so you need fewer than ${N(A)} bags.`]]), w:[LINE(EL(`${N(A)} ÷ ${N(c)} ${eq} ${N(g)}`)), LINE(`${n} bags`, { gate:"bg", ans:true })] });
    if(set.what) add("re", "Make it a rectangle", `The gardener wants a rectangle instead. It is still ${cm(h)} from front to back.`, { st0:F({ mn:1, ml:cm(m), mid:cm2(A) }), ask:ms(1900, askD(`How long is a rectangle with the same area?`, [Y(cm(m), "it is as long as the middle of the trapezium."), [cm(b), `Then it would be ${cm2(b * h)}.`], [cm(a + b), `Then it would be ${cm2((a + b) * h)}: twice as big.`]])), stV:v => v === "a" ? F({ tn:1, mn:1, al:null, bl:null, rl:cm(m), mid:cm2(A) }) : F({ mn:1, ml:cm(m), mid:cm2(A) }), fin:() => F({ tn:1, mn:1, al:null, bl:null, rl:cm(m), mid:cm2(A) }), w:[SENT("Same middle width and same height, so the same area.", { gate:"re" })] });
    if(set.tem) temS(add, `A student rounds ${N(g)} down to ${n - 1} bags, to save money. What would you say?`, [Y("Then part of the bed has no mulch", `${n - 1} bags only cover ${cm2((n - 1) * c)} of the ${cm2(A)}.`), ["That is right", "Part of the bed would be bare."], ["Buy one bag for each metre", "The bags cover an area, not a length."]]);
    live(add, TIP[4]);
  }
  const STEPS = { kb:stepsKb, kd:stepsKd, km:stepsKm, kq:stepsKq, sk:stepsSk, sr:stepsSr, sb:stepsSb, ss:stepsSs, tg:stepsTg, tm:stepsTm, tf:stepsTf, tk:stepsTk, or:stepsOr, wl:stepsWl, sm:stepsSm, wk:stepsWk, wb:stepsWb };
  function stepsFor(add0, q, R, set){ const add1 = mixAdd(add0, q), nd = z => NU(nwS(z)).replace(/<\/span><\/span>([.,?])/g, "$1</span></span>"), add = (id, t, tip, o) => { const a = o && o.ask; if(a){ a.q = nd(a.q); if(a.why) Object.keys(a.why).forEach(k => { a.why[k] = nd(a.why[k]); }); } add1(id, NU(t), NU(tip), o); }; UL_ = q.k === "wb" ? "m" : "cm"; STEPS[q.k](add, q, R, set); }
  /* ---------------- which picture, on which step ---------------- */
  const askOf = (s, v) => s.ask && s.stV && v != null ? s.stV(v) : null, f0 = z => typeof z === "function" ? z() : z;
  const cardSt = () => { const s = ST[1]; return s && s.st0 ? f0(s.st0) : KI(6, 8, 3, 5); };
  const preS = k => k <= 0 ? cardSt() : ST[k].st0 ? f0(ST[k].st0) : finS(k - 1), finS = k => k <= 0 ? cardSt() : ST[k].fin ? ST[k].fin() : askOf(ST[k], ST[k].ask && ST[k].ask.ok) || preS(k), disS = k => k <= 0 ? cardSt() : askOf(ST[k], S.votes[ST[k].id]) || preS(k);
  /* one picture on its way to the next. Two of different kinds fade; between two steps the stage does the fading */
  const DRW = { ki:kiS, wi:wiS, bh:bhS };
  function shS(sp, b, A, B, t){ if(A.m === B.m && (A.m !== "wi" || wiK(A) === wiK(B))) return DRW[B.m](sp, b, A, B, t); if(G.e >= 1 && t < 1) DRW[A.m](sp, b, A, A, 1, { o:1 - seg(t, 0, .45) }); DRW[B.m](sp, b, B, B, 1, G.e >= 1 && t < 1 ? { o:seg(t, .5, 1) } : null); }
  function sceneRaw(k){
    G.bh = G.ki = G.wi = null; const sp = [], b = G.card ? { x:G.u * .5, y:G.u * .3, w:G.W - G.u, h:G.H - G.u * .6 } : roomK(k); if(innerHeight < 500 && !G.card) b.h = Math.min(b.h, Math.max(230, innerHeight - 40));
    if(G.card || k === 0){ G.rc = { x0:b.x, x1:b.x + b.w, y0:b.y, y1:b.y + b.h }; const c = cardSt(); shS(sp, b, c, c, 1); return sp; }
    const s = ST[k]; G.rc = { x0:b.x - 2, x1:b.x + b.w + 2, y0:b.y, y1:b.y + b.h }; if(G.e < 1){ shS(sp, b, disS(k - 1), isS(k, "live") ? liveSt(needLive()) : preS(k), G.e); return sp; }
    const L = liveAt(k); if(L){ const B = liveSt(L), lm = S.lm && S.run && S.run.lm ? S.lm : null; shS(sp, b, lm ? lm.A : B, B, lm ? ease(lm.t) : 1); return sp; }
    const B = preS(k);
    const v = S.votes[s.id], C = askOf(s, v); if(!C){ shS(sp, b, B, B, 1); return sp; }
    const t = RV.id === s.id && RV.key === qKey ? RV.t : 1; if(t < 1) shS(sp, b, RV.st || (RV.from != null ? askOf(s, RV.from) || B : B), C, ease(t)); else shS(sp, b, C, C, 1); return sp;
  }

  /* ---------------- hands ---------------- */
  const moved = () => { REST.clear(); topSig = ""; };
  const nearH = p => { if(!liveOn() || !isS(S.step, "live") || !atRest() || S.run && S.run.lm) return null; let best = null, D = Math.max(26, G.u * 1.5); G.handles.forEach(h => { const d = dist(p, [h.x, h.y]); if(d < D){ D = d; best = h; } }); return best ? { w:best.k, dx:best.x - p[0], dy:best.y - p[1] } : null; };
  function handDown(p){ const h = nearH(p); if(!h) return false; S.lm = null; S.drag = h; return true; }
  function handMove(p){
    if(!S.drag) return; const L = needLive(), w = S.drag.w, z = [p[0] + S.drag.dx, p[1] + S.drag.dy];
    if(w === "kdc" && G.ki){ const q = G.ki.inv(z).map(Math.round); L.cx = clamp(q[0], 0, L.x); L.cy = clamp(q[1], 0, L.y); moved(); }
    if((w === "bdr" || w === "bdt") && G.bh){ const q = G.bh.inv(z), v = c => clamp(Math.round(2 * Math.abs(c)), 2, 12); if(w === "bdr") L.x = v(q[0]); else L.y = v(q[1]); moved(); }
    if(w[0] === "w" && G.wi){ const q = G.wi.it[0].inv(z).map(Math.round); if(w === "wdl"){ L.x = clamp(q[0], 0, Math.min(L.b, 12 - L.a)); L.h = clamp(q[1], 1, 8); } if(w === "wdr"){ L.a = clamp(q[0] - L.x, 0, 12 - L.x); L.h = clamp(q[1], 1, 8); } if(w === "wdb") L.b = clamp(q[0], Math.max(1, L.x), 12); moved(); }
  }
  function handUp(){} function handOver(p){ const h = nearH(p); return h ? "grab" : ""; }
  const glide = (A, B, ms) => { moved(); if(!reduceMotion && JSON.stringify(A) !== JSON.stringify(B)){ S.lm = { A, t:0, ms }; S.run = { lm:true }; wake(); } };

  /* ---------------- the question card, and the line across the top ---------------- */
  const sQ = h => `<b class="stQ">${h}</b>`, by = (a, b) => `${cm(a)} by ${cm(b)}`;
  function qLine(q, R){
    switch(q.k){
      case "kb": return `A ${kiN({ x:q.x, y:q.y, cx:q.x / 2, cy:q.cy })} fits exactly inside a box that is ${by(q.x, q.y)}. ${sQ("What is its area?")}`; case "kd": return `The diagonals of a kite cross, and each part has been measured. ${sQ("What is its area?")}`; case "km": return `A kite has an area of ${cm2(q.A)}, and one of its diagonals is ${cm(q.x)}. ${sQ("How long is the other one?")}`; case "kq": return `The diagonals of this shape are ${cm(q.x)} and ${cm(q.y)}, and they meet at a right angle. ${sQ("What is its area?")}`;
      case "sk": return `A kite has diagonals of ${cm(q.x)} and ${cm(q.y)}. ${sQ("What if you slide the place where they cross?")}`; case "sr": return `A rhombus with three lengths. ${sQ("Which two do you need for its area?")}`; case "sb": return `A rhombus has diagonals of ${cm(q.x)} and ${cm(q.y)}, and sides of ${cm(q.s)}. ${sQ("How high is it when it stands on a side?")}`; case "ss": return `The diagonal of a square is ${cm(q.d)}. ${sQ("What is its area?")}`;
      case "tg": return `A trapezium is ${cm(q.a)} along the top, ${cm(q.b)} along the bottom, and ${cm(q.h)} high. ${sQ("What is its area?")}`; case "tm": return `A trapezium with four lengths. ${sQ("How wide is it in the middle, and what is its area?")}`; case "tf": return `The bottom is ${cm(q.b)}, and the height is ${cm(q.h)}. ${sQ("What happens when the top shrinks?")}`; case "tk": return `A trapezium has an area of ${cm2(q.A)}. It is ${cm(q.b)} along the bottom, and ${cm(q.h)} high. ${sQ("How long is its top?")}`;
      case "or": return `A ${NMS[q.t]}. ${sQ("Which rectangle has the same area?")}`; case "wl": return `A ${NMS[q.t]} with four lengths. ${sQ("Which ones do you need for its area?")}`; case "sm": return `Three shapes, and each one has an area of ${cm2(q.A)}. ${sQ("What are the missing lengths?")}`; case "wk": return `A kite is cut from a sheet of fabric that is ${by(q.x, q.y)}. It touches all four sides. ${sQ("How much is wasted?")}`; case "wb": return `A garden bed is ${cm(q.a)} along one edge, ${cm(q.b)} along the other, and ${cm(q.h)} from front to back. ${sQ("How many bags of mulch does it need?")}`;
    } return "";
  }
  const CT = { kb:["A kite in a box", "How much of the box is it?"], kd:["The parts of its diagonals", "Think about going from corner to corner."], km:["One is missing", "Think about its box."], kq:["Is this a kite?", "Look at where its diagonals cross."], sk:["Slide the crossing", "Say what you think will happen."], sr:["Three lengths", "Look for the right angle."], sb:["One rhombus, two ways", "It is more than one kind of shape."], ss:["Only the diagonal", "Nobody has measured a side."], tg:["Cut and turn", "It gets narrower as it goes up."], tm:["Four lengths", "You won’t need all of them."], tf:["Shrink the top", "The bottom and the height stay the same."], tk:["The top is missing", "Think about the middle first."], or:["A rectangle in disguise", "Imagine moving some of it."], wl:["Four lengths", "You don’t need all of them."], sm:["Make them all the same", "There is one idea behind all three."], wk:["Cut out a kite", "The rest of the sheet is left over."], wb:["A garden bed", "One edge is longer than the other."] };
  function cardParts(){ const q = S.q, R = S.R, T = CT[q.k]; return { t:T[0], s:TAG[q.tab], slot:`<div class="prb">${qLine(q, R)}</div>`, fig:cardFig(440, 200, 10.5), note:T[1] }; }
  let stSig = "";
  function showStory(){ const live = isS(S.step, "live"), h = live ? liveStory() : qLine(S.q, S.R); if(h === stSig) return; stSig = h; $("storyBar").innerHTML = `<div class="stV on">${NB(h)}</div>`; if(Math.abs($("boardWrap").clientHeight - G.H) > 1) requestAnimationFrame(() => draw()); }      // a longer or shorter line changes the room for the board

  /* =====================================================================
     EXPLORE
     1 { x, y, cx, cy, tn } a box, and the place where the diagonals cross · 2 { x, y, up } a rhombus, and is it standing on a side? · 3 { a, b, h, x, cut } a trapezium or its relatives on a grid · 4 the game: { it:[two shapes], v:{ p, t } the calls, ph }
     ===================================================================== */
  const inCm = f => { const u = UL_; UL_ = "cm"; try { return f(); } finally { UL_ = u; } };
  function firstLive(){
    const q = S.q, t = q.tab, i2 = (v, a, b, d) => isInt(v) && v >= a && v <= b ? v : d;
    if(t === 1){ const x = i2(q.x, 2, 12, 6), y = i2(q.y, 2, 10, 8), even = x % 2 ? x + 1 : x; return { x:Math.min(12, even), y, cx:Math.min(12, even) / 2, cy:i2(q.cy, 0, y, Math.round(y * .65)), tn:0, ch:null }; }
    if(t === 2) return { x:i2(q.x, 2, 12, 6), y:i2(q.y, 2, 12, 8), up:0, ch:null };
    if(t === 3){ const b = i2(q.b, 2, 12, 10), h = i2(q.h, 1, 8, 4), a = i2(q.a, 0, b, Math.round(b / 2)); return { a, b, h, x:clamp(Math.floor((b - a) / 2), 0, 12 - a), cut:0, ch:null }; }
    return newGame({ g:0 });
  }
  function needLive(){ if(S.live && S.live.key === qKey) return S.live; S.live = Object.assign({ key:qKey }, inCm(firstLive)); return S.live; }
  const nm3 = L => L.a === 0 ? "triangle" : L.a === L.b ? L.x === 0 ? L.h === L.b ? "square" : "rectangle" : "parallelogram" : "trapezium";
  /* the game: pairs of shapes, some with the same area and some that only look like it. k: x, y, cy · z: a, b, h, x (a = 0 a triangle, a = b a parallelogram) */
  const SC = { p:0, t:0 }, GS = [[["k", 8, 6, 4], ["z", 6, 6, 4, 0]], [["z", 0, 12, 4, 3], ["k", 8, 6, 2]], [["z", 4, 8, 4, 2], ["z", 6, 6, 4, 2]], [["z", 3, 9, 4, 3], ["z", 5, 7, 4, 1]], [["z", 0, 10, 6, 4], ["z", 5, 5, 6, 2]], [["k", 10, 6, 4], ["z", 0, 10, 6, 7]], [["k", 6, 8, 5], ["k", 6, 8, 2]], [["z", 2, 8, 5, 1], ["z", 0, 10, 5, 8]], [["k", 8, 8, 5], ["z", 4, 4, 8, 0]],
    [["k", 8, 6, 4], ["z", 8, 8, 6, 0]], [["z", 4, 8, 5, 2], ["z", 6, 6, 4, 0]], [["z", 2, 8, 6, 3], ["z", 0, 11, 6, 4]], [["k", 9, 6, 4], ["z", 0, 7, 8, 2]], [["k", 10, 5, 3], ["z", 4, 6, 4, 1]], [["z", 0, 8, 7, 3], ["z", 5, 5, 5, 2]], [["z", 3, 6, 6, 1], ["k", 10, 6, 3]], [["k", 7, 8, 5], ["z", 5, 5, 6, 0]], [["z", 1, 9, 6, 2], ["z", 4, 8, 5, 1]]];
  const gA = z => z[0] === "k" ? z[1] * z[2] / 2 : (z[1] + z[2]) / 2 * z[3], gW = z => z[0] === "k" ? z[1] / 2 : (z[1] + z[2]) / 2, gH = z => z[0] === "k" ? z[2] : z[3], gR = L => near(gA(L.it[0]), gA(L.it[1])) ? "s" : gA(L.it[0]) > gA(L.it[1]) ? "l" : "r";
  function newGame(L){ let F = GS.map((_, j) => j).filter(j => !(L.seen || []).includes(j)); if(!F.length){ F = GS.map((_, j) => j).filter(j => j !== L.i); L.seen = []; } L.i = pick(F); L.seen = (L.seen || []).concat([L.i]); L.it = jcp(GS[L.i]); if(Math.random() < .5) L.it.reverse(); L.v = { p:null, t:null }; L.ph = 0; L.g = (L.g || 0) + 1; L.ch = null; return L; }
  function liveSt(L){ return inCm(() => liveS0(L)); }
  const RING = [...Array(24).keys()].map(i => [6.1 * Math.cos(i * Math.PI / 12), 6.1 * Math.sin(i * Math.PI / 12)]);
  function liveS0(L){
    const t = S.set.tab;
    if(t === 1) return KI(L.x, L.y, L.cx, L.cy, { fx:12, fy:10, gr:1, dg:1, tn:L.tn, bw:cm(L.x), bh:cm(L.y), sd:1, hd:[{ k:"c", p:[L.cx, L.cy] }] });
    if(t === 2){ const a = L.x / 2, c = L.y / 2, P = [[0, -c], [a, 0], [0, c], [-a, 0]], s = hyp(a, c), H = L.x * L.y / 2 / s, ap = v => `${exN(v) ? "" : "≈ "}${cm(v)}`; return BH(P, { b:L.up ? 0 : null, h:L.up ? 1 : 0, rot:L.up ? rtP(P, 0) : 0, inc:RING, wl:"≈ 12.55\u00a0cm", hl:L.up ? ap(H) : null, sl:[ap(s)], xl:[{ p:P[3], q:P[1], w:cm(L.x), c:HTC.base, sd:1, k:.74 }, { p:P[0], q:P[2], w:cm(L.y), c:HTC.ht, sd:1, k:.74 }], hd:L.up ? [] : [{ k:"r", p:P[1] }, { k:"t", p:P[2] }] }); }
    if(t === 3){ const m = (L.a + L.b) / 2; return WI([TZ(L.a, L.b, L.h, L.x, { gr:1, mn:1, tn:L.cut, al:L.cut || !L.a ? null : cm(L.a), bl:L.cut ? null : cm(L.b), hl:cm(L.h), rl:L.cut ? cm(m) : null, ml:L.cut ? null : cm(m) })], [[0, 0, 12, 8]], { wl:cm(12.5), hd:L.cut ? [] : [{ k:"l", p:[L.x, L.h] }].concat(L.a ? [{ k:"r", p:[L.x + L.a, L.h] }] : [], [{ k:"b", p:[L.b, 0], c:HTC.base }]) }); }
    const on = L.ph ? 1 : 0; return WI(L.it.map((z, i) => { const o = on ? { rl:cm(gW(z)), hl:cm(gH(z)), mid:cm2(gA(z)) } : {}, nm = i ? "Right" : "Left"; return z[0] === "k" ? KT(z[1], z[2], z[3], Object.assign({ mv:on, xl:on ? null : cm(z[1]), yl:on ? null : cm(z[2]), nm }, o)) : TZ(z[1], z[2], z[3], z[4], Object.assign({ tn:on, al:on || !z[1] || z[1] === z[2] ? null : cm(z[1]), bl:on ? null : cm(z[2]), hl:cm(z[3]), nm }, o)); }), L.it.map(z => z[0] === "k" ? [0, 0, z[1], z[2]] : exT(z[1], z[2], z[3], z[4])), { nm:1, wl:cm(12) });
  }
  function liveStory(){ const L = needLive(), t = S.set.tab; return inCm(() => t === 1 ? `Two lines that cross at a right angle. ${sQ("How much of the box is the shape?")}` : t === 2 ? `Any rhombus. ${sQ("What do its diagonals tell you?")}` : t === 3 ? `A top, a bottom and a height. ${sQ("What shapes can you make?")}` : `Same or not? ${sQ("Decide before you work it out.")}`); }
  const seg2 = (act, opts, cur, cls, dis) => `<div class="${cls || "sgB"}">${opts.map(([v, w]) => `<button type="button" class="ovChip${v === cur ? " on" : ""}" data-act="${act}" data-v="${v}" aria-pressed="${v === cur}"${dis ? " disabled" : ""}>${w}</button>`).join("")}</div>`;
  const gchip = (act, words, on, dis, v) => `<button type="button" class="ovChip${on ? " on" : ""}" data-act="${act}" data-v="${v == null ? 1 : v}" aria-pressed="${!!on}"${dis ? " disabled" : ""}>${words}</button>`;
  const NMT = { p:"Purple", t:"Teal" }, CALL = [["l", "Left"], ["s", "Same"], ["r", "Right"]];
  function liveCard(){ return inCm(liveC0); }
  function liveC0(){
    const L = needLive(), t = S.set.tab, c = L.ch, done = !!(c && c.chk(L)); let h = "";
    if(t === 1){ const n = kiN(L), A = L.x * L.y / 2; h = `${stepr("x", "Across", cm(L.x), L.x <= 2, L.x >= 12)}${stepr("y", "Up", cm(L.y), L.y <= 2, L.y >= 10)}${vsay(`${n ? `A <b>${n}</b>.` : "Not a kite."} ${EL(HXq(L.x, L.y))}`, "good")}<div class="ovBtns">${gchip("tn", L.tn ? "Turn them back" : "Turn the corners in", L.tn)}</div>`; }
    else if(t === 2){ const s = hyp(L.x, L.y) / 2, A = L.x * L.y / 2, H = A / s, e = exN(s) && exN(H) ? "=" : "≈"; h = `${stepr("x", "Across", cm(L.x), L.x <= 2, L.x >= 12)}${stepr("y", "Up", cm(L.y), L.y <= 2, L.y >= 12)}${vsay(`${L.x === L.y ? "This one is a <b>square</b>. " : ""}${EL(HXq(L.x, L.y))}`, "good")}${L.up ? vsay(`Side × height: ${EL(`${N(s)} × ${N(H)} ${e} ${cm2(A)}`)}`) : ""}<div class="ovBtns">${gchip("up", L.up ? "Stand it on a corner" : "Stand it on a side", L.up)}</div>`; }
    else if(t === 3){ const m = (L.a + L.b) / 2; h = `${stepr("a", "Top", cm(L.a), L.a <= 0, L.a >= 12 - L.x)}${stepr("b", "Bottom", cm(L.b), L.b <= Math.max(1, L.x), L.b >= 12)}${stepr("h", "Height", cm(L.h), L.h <= 1, L.h >= 8)}${vsay(`A <b>${nm3(L)}</b>. ${EL(WHq(m, L.h))}`, "good")}<div class="ovBtns">${gchip("cut", L.cut ? "Turn them back" : "Cut and turn", L.cut)}</div>`; }
    else {
      const r = gR(L), W2 = i => EL(WHq(gW(L.it[i]), gH(L.it[i]))); h = `<div class="scr"><span class="tP">Purple <b>${SC.p}</b></span><span class="tT">Teal <b>${SC.t}</b></span></div>`;
      if(!L.ph) h += `${vsay("Which one has more area? Both teams write down a call first.")}${["p", "t"].map(k => `<div class="lab4 t${k.toUpperCase()}">${NMT[k]}</div>${seg2("v" + k, CALL, L.v[k])}`).join("")}<div class="ovBtns">${gchip("sh", "Show the areas", 1, !L.v.p || !L.v.t)}</div>`;
      else h += `${vsay(`Left: ${W2(0)}<br>Right: ${W2(1)}`, "good")}${vsay(`${r === "s" ? "They are the <b>same</b>." : `The <b>${r === "l" ? "left" : "right"}</b> one has more.`} ${["p", "t"].map(k => `${NMT[k]} ${L.v[k] === r ? "called it" : "didn’t"}`).join(", and ").replace("called it, and Teal called it", "and Teal both called it").replace("didn’t, and Teal didn’t", "and Teal both missed it")}.`)}<div class="ovBtns">${gchip("ng", "Next pair", 1)}${SC.p + SC.t ? gchip("z0", "Start the score again", 0) : ""}</div>`;
      return h;
    }
    return `${h}${chalB(L, c && c.h, done, "")}`;
  }
  /* things to do. Every one can be met: the test plays them all */
  const CH = {
    1:[() => ({ h:"Make a <b>rhombus</b>.", chk:L => ["rhombus", "square"].includes(kiN(L)) }), () => ({ h:"Make a <b>square</b>.", chk:L => kiN(L) === "square" }), () => ({ h:"Make a <b>triangle</b>.", chk:L => kiN(L) === "triangle" }), () => ({ h:"Make a <b>kite</b> with an area of <b>20\u00a0cm²</b>.", chk:L => ["kite", "rhombus", "square"].includes(kiN(L)) && L.x * L.y === 40 }), () => ({ h:"Make a shape that <b>isn’t a kite</b>, with four corners and an area of <b>18\u00a0cm²</b>.", chk:L => kiN(L) === "" && L.x * L.y === 36 })],
    2:[() => ({ h:"Make a <b>square</b>.", chk:L => L.x === L.y }), () => ({ h:"Make the sides exactly <b>5\u00a0cm</b>.", chk:L => L.x * L.x + L.y * L.y === 100 }), () => ({ h:"Make an area of <b>30\u00a0cm²</b>.", chk:L => L.x * L.y === 60 }), () => ({ h:"Make one diagonal <b>3 times</b> as long as the other, with an area of <b>24\u00a0cm²</b>.", chk:L => L.x * L.y === 48 && (L.x === 3 * L.y || L.y === 3 * L.x) })],
    3:[() => ({ h:"Make a <b>triangle</b> with an area of <b>20\u00a0cm²</b>.", chk:L => L.a === 0 && L.b * L.h === 40 }), () => ({ h:"Make a <b>parallelogram</b> that leans, with an area of <b>24\u00a0cm²</b>.", chk:L => L.a === L.b && L.x > 0 && L.b * L.h === 24 }), () => ({ h:"Make a trapezium with a middle width of <b>7\u00a0cm</b>.", chk:L => L.a !== L.b && L.a > 0 && L.a + L.b === 14 }), () => ({ h:"Make the <b>top longer</b> than the bottom, with an area of <b>30\u00a0cm²</b>.", chk:L => L.a > L.b && (L.a + L.b) * L.h === 60 })], 4:[]
  };
  function newChal(L){ const P = CH[S.set.tab]; for(let i = 0; i < 60 && P.length; i++){ const c = inCm(() => pick(P)(L)); if(c && c.h && !(L.ch && L.ch.h === c.h) && !c.chk(L)) return c; } return null; }
  function onAct(act, v){
    if(!liveOn() || !isS(S.step, "live")) return; const t = S.set.tab, L = needLive(), A = liveSt(L); REST.clear(); S.lm = null; let ms = 700;
    if(act === "chal") L.ch = newChal(L);
    else if(t === 1){ if(act === "x"){ L.x = clamp(L.x + +v, 2, 12); L.cx = Math.min(L.cx, L.x); ms = 400; } else if(act === "y"){ L.y = clamp(L.y + +v, 2, 10); L.cy = Math.min(L.cy, L.y); ms = 400; } else if(act === "tn"){ L.tn = L.tn ? 0 : 1; ms = 1700; } }
    else if(t === 2){ if(act === "x"){ L.x = clamp(L.x + +v, 2, 12); ms = 400; } else if(act === "y"){ L.y = clamp(L.y + +v, 2, 12); ms = 400; } else if(act === "up"){ L.up = L.up ? 0 : 1; ms = 1300; } }
    else if(t === 3){ if(act === "a"){ L.a = clamp(L.a + +v, 0, 12 - L.x); ms = 400; } else if(act === "b"){ L.b = clamp(L.b + +v, Math.max(1, L.x), 12); ms = 400; } else if(act === "h"){ L.h = clamp(L.h + +v, 1, 8); ms = 400; } else if(act === "cut"){ L.cut = L.cut ? 0 : 1; ms = 1700; } }
    else { if((act === "vp" || act === "vt") && !L.ph) L.v[act[1]] = v; else if(act === "sh" && !L.ph && L.v.p && L.v.t){ L.ph = 1; ms = 1700; const r = gR(L); ["p", "t"].forEach(k => { if(L.v[k] === r) SC[k]++; }); } else if(act === "ng"){ newGame(L); ms = 1; } else if(act === "z0") SC.p = SC.t = 0; }
    glide(A, liveSt(L), ms); draw();
  }
  let voteWas = {}; const runStep0 = runStep;
  onVote = function(id, v, first){
    const w = voteWas[id + qKey]; workFit = ""; voteWas = { [id + qKey]:v }; const s = ST[IDX[id]]; if(!s) return; topSig = ""; let st = null; if(first && s.st0) st = Object.assign({}, f0(s.st0));
    if(!reduceMotion && s.stV){ RV = { id, key:qKey, t:0, from:first ? null : w, st }; S.run = { rv:true }; wake(); } else RV = { id, key:qKey, t:1 };
  };
  runStep = function(dt){ if(S.run && S.run.lm){ if(!S.lm) return false; S.lm.t = Math.min(1, S.lm.t + dt / S.lm.ms); REST.clear(); if(S.lm.t >= 1){ S.lm = null; return false; } return true; } return runStep0(dt); };
  /* with the calculator open on an iPad or a small laptop there isn't room for the board, the calculator and the working: the working steps aside, and comes back when the calculator is closed (the teacher's own choice of panel is kept) */
  function onDraw(){ showStory(); }
  function dynText(){ return null; }

  /* =====================================================================
     YOUR OWN: a kite from its two diagonals, or a trapezium from its top, bottom and height
     ===================================================================== */
  return {
      reset(){ lastSvg = ""; REST.clear(); HOLD.clear(); },
      get $(){ return $; },
      get AR(){ return AR; },
      get BANK(){ return BANK; },
      get BH(){ return BH; },
      get CALL(){ return CALL; },
      get CC(){ return CC; },
      get CH(){ return CH; },
      get CODE(){ return CODE; },
      get COL(){ return COL; },
      get CT(){ return CT; },
      get DEFQ(){ return DEFQ; },
      get DN(){ return DN; },
      get DOT(){ return DOT; },
      get DRW(){ return DRW; },
      get EL(){ return EL; },
      get EQ(){ return EQ; },
      get F1(){ return F1; },
      get FIRST(){ return FIRST; },
      get FN(){ return FN; },
      get FONTS(){ return FONTS; },
      get FR(){ return FR; },
      get FT(){ return FT; },
      get G(){ return G; },
      get GR(){ return GR; },
      get GS(){ return GS; },
      get HALF(){ return HALF; },
      get HC(){ return HC; },
      get HIDE(){ return HIDE; },
      get HOLD(){ return HOLD; },
      get HTC(){ return HTC; },
      get HVC(){ return HVC; },
      get HX(){ return HX; },
      get HXq(){ return HXq; },
      get IDX(){ return IDX; },
      get KI(){ return KI; },
      get KT(){ return KT; },
      get LASTR(){ return LASTR; },
      get LEVS(){ return LEVS; },
      get LINE(){ return LINE; },
      get LM(){ return LM; },
      get LV(){ return LV; },
      get MC(){ return MC; },
      get MINUS(){ return MINUS; },
      get MIX(){ return MIX; },
      get MKQ(){ return MKQ; },
      get MN(){ return MN; },
      get N(){ return N; },
      get NB(){ return NB; },
      get NMS(){ return NMS; },
      get NMT(){ return NMT; },
      get NU(){ return NU; },
      get NUM(){ return NUM; },
      get N_(){ return N_; },
      get O(){ return O; },
      get OPEN(){ return OPEN; },
      get ORD(){ return ORD; },
      get OVS(){ return OVS; },
      get PCN(){ return PCN; },
      get PN(){ return PN; },
      get PT(){ return PT; },
      get PU(){ return PU; },
      get RAD(){ return RAD; },
      get REST(){ return REST; },
      get REVEAL(){ return REVEAL; },
      get RING(){ return RING; },
      get RN(){ return RN; },
      get RV(){ return RV; },
      get S(){ return S; },
      get SC(){ return SC; },
      get SENT(){ return SENT; },
      get SET0(){ return SET0; },
      get SQ(){ return SQ; },
      get ST(){ return ST; },
      get STEPS(){ return STEPS; },
      get STOP(){ return STOP; },
      get STORE(){ return STORE; },
      get TABS(){ return TABS; },
      get TAG(){ return TAG; },
      get TENS(){ return TENS; },
      get TIP(){ return TIP; },
      get TW(){ return TW; },
      get TZ(){ return TZ; },
      get UL_(){ return UL_; },
      get VF(){ return VF; },
      get WH(){ return WH; },
      get WHq(){ return WHq; },
      get WI(){ return WI; },
      get WL(){ return WL; },
      get Y(){ return Y; },
      get Yes(){ return Yes; },
      get absR(){ return absR; },
      get alP(){ return alP; },
      get an(){ return an; },
      get apP(){ return apP; },
      get areaP(){ return areaP; },
      get asDec(){ return asDec; },
      get askD(){ return askD; },
      get askOf(){ return askOf; },
      get atRest(){ return atRest; },
      get atS(){ return atS; },
      get barP(){ return barP; },
      get bhBox(){ return bhBox; },
      get bhL(){ return bhL; },
      get bhPts(){ return bhPts; },
      get bhS(){ return bhS; },
      get blend(){ return blend; },
      get boxAt(){ return boxAt; },
      get boxOf(){ return boxOf; },
      get bsP(){ return bsP; },
      get buildSteps(){ return buildSteps; },
      get by(){ return by; },
      get callS(){ return callS; },
      get calledBack(){ return calledBack; },
      get cand(){ return cand; },
      get cap(){ return cap; },
      get capS(){ return capS; },
      get cardFig(){ return cardFig; },
      get cardParts(){ return cardParts; },
      get cardSt(){ return cardSt; },
      get cardWrap(){ return cardWrap; },
      get chalB(){ return chalB; },
      get chip(){ return chip; },
      get chips(){ return chips; },
      get chipsOf(){ return chipsOf; },
      get clamp(){ return clamp; },
      get clearP(){ return clearP; },
      get cmpQ(){ return cmpQ; },
      get cmpT(){ return cmpT; },
      get curId(){ return curId; },
      get curveS(){ return curveS; },
      get cwP(){ return cwP; },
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
      get dotH(){ return dotH; },
      get dotS(){ return dotS; },
      get dots(){ return dots; },
      get draw(){ return draw; },
      get dtS(){ return dtS; },
      get dynText(){ return dynText; },
      get ease(){ return ease; },
      get easeOf(){ return easeOf; },
      get eqN(){ return eqN; },
      get eqP(){ return eqP; },
      get eqQ(){ return eqQ; },
      get eqW(){ return eqW; },
      get esc(){ return esc; },
      get exN(){ return exN; },
      get exT(){ return exT; },
      get exact(){ return exact; },
      get f0(){ return f0; },
      get f1(){ return f1; },
      get fH(){ return fH; },
      get facs(){ return facs; },
      get finS(){ return finS; },
      get firstLive(){ return firstLive; },
      get fracS(){ return fracS; },
      get fracW(){ return fracW; },
      get frame(){ return frame; },
      get from(){ return from; },
      get ftP(){ return ftP; },
      get gA(){ return gA; },
      get gBtn(){ return gBtn; },
      get gH(){ return gH; },
      get gR(){ return gR; },
      get gW(){ return gW; },
      get gcd(){ return gcd; },
      get gchip(){ return gchip; },
      get gd(){ return gd; },
      get glide(){ return glide; },
      get grows(){ return grows; },
      get handDown(){ return handDown; },
      get handMove(){ return handMove; },
      get handUp(){ return handUp; },
      get hdlS(){ return hdlS; },
      get hex3(){ return hex3; },
      get hiP(){ return hiP; },
      get hitB(){ return hitB; },
      get hsh(){ return hsh; },
      get hyp(){ return hyp; },
      get idAt(){ return idAt; },
      get inCm(){ return inCm; },
      get inp(){ return inp; },
      get isHex(){ return isHex; },
      get isInt(){ return isInt; },
      get isS(){ return isS; },
      get jcp(){ return jcp; },
      get kiL(){ return kiL; },
      get kiN(){ return kiN; },
      get kiP(){ return kiP; },
      get kiS(){ return kiS; },
      get labS(){ return labS; },
      get lastStep(){ return lastStep; },
      get lastSvg(){ return lastSvg; },
      get layoutBoard(){ return layoutBoard; },
      get lcm(){ return lcm; },
      get leL(){ return leL; },
      get leR(){ return leR; },
      get leS(){ return leS; },
      get leftM(){ return leftM; },
      get lerp(){ return lerp; },
      get lerp2(){ return lerp2; },
      get linS(){ return linS; },
      get listAnd(){ return listAnd; },
      get live(){ return live; },
      get liveAt(){ return liveAt; },
      get liveC0(){ return liveC0; },
      get liveCard(){ return liveCard; },
      get liveD(){ return liveD; },
      get liveOn(){ return liveOn; },
      get liveS0(){ return liveS0; },
      get liveSt(){ return liveSt; },
      get liveStory(){ return liveStory; },
      get lnP(){ return lnP; },
      get lnS(){ return lnS; },
      get lw(){ return lw; },
      get makeQ(){ return makeQ; },
      get met(){ return met; },
      get midS(){ return midS; },
      get mixAdd(){ return mixAdd; },
      get mixC(){ return mixC; },
      get mixV(){ return mixV; },
      get mixW(){ return mixW; },
      get mkD(){ return mkD; },
      get money(){ return money; },
      get moved(){ return moved; },
      get ms(){ return ms; },
      get mxH(){ return mxH; },
      get near(){ return near; },
      get nearH(){ return nearH; },
      get needLive(){ return needLive; },
      get neg(){ return neg; },
      get newChal(){ return newChal; },
      get newGame(){ return newGame; },
      get nlF(){ return nlF; },
      get nlS(){ return nlS; },
      get nm3(){ return nm3; },
      get nmH(){ return nmH; },
      get nmS(){ return nmS; },
      get nmT(){ return nmT; },
      get nmW(){ return nmW; },
      get noDot(){ return noDot; },
      get noOrph(){ return noOrph; },
      get numV(){ return numV; },
      get nwS(){ return nwS; },
      get okQ(){ return okQ; },
      get onAct(){ return onAct; },
      get onDraw(){ return onDraw; },
      get onLine(){ return onLine; },
      get onStepDone(){ return onStepDone; },
      get onVote(){ return onVote; },
      get oneText(){ return oneText; },
      get optsL(){ return optsL; },
      get orQ(){ return orQ; },
      get outcomeOf(){ return outcomeOf; },
      get ovFor(){ return ovFor; },
      get pN(){ return pN; },
      get parB(){ return parB; },
      get parS(){ return parS; },
      get partN(){ return partN; },
      get partW(){ return partW; },
      get pctT(){ return pctT; },
      get pg(){ return pg; },
      get pgS(){ return pgS; },
      get pick(){ return pick; },
      get plS(){ return plS; },
      get plain(){ return plain; },
      get plotAt(){ return plotAt; },
      get preS(){ return preS; },
      get ptL(){ return ptL; },
      get putL(){ return putL; },
      get qLine(){ return qLine; },
      get qSig(){ return qSig; },
      get r6(){ return r6; },
      get raS(){ return raS; },
      get rat(){ return rat; },
      get ratH(){ return ratH; },
      get ratT(){ return ratT; },
      get rawS(){ return rawS; },
      get rcT(){ return rcT; },
      get readNum(){ return readNum; },
      get reduceMotion(){ return reduceMotion; },
      get renderBoard(){ return renderBoard; },
      get renderOverlay(){ return renderOverlay; },
      get renderSprite(){ return renderSprite; },
      get resFor(){ return resFor; },
      get rightA(){ return rightA; },
      get rnd(){ return rnd; },
      get roP(){ return roP; },
      get rodS(){ return rodS; },
      get roomK(){ return roomK; },
      get rtP(){ return rtP; },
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
      get shS(){ return shS; },
      get shT(){ return shT; },
      get showStory(){ return showStory; },
      get shufBy(){ return shufBy; },
      get shuffle(){ return shuffle; },
      get signed(){ return signed; },
      get sqD(){ return sqD; },
      get sqP(){ return sqP; },
      get stSig(){ return stSig; },
      get stepr(){ return stepr; },
      get stepsFor(){ return stepsFor; },
      get stepsKb(){ return stepsKb; },
      get stepsKd(){ return stepsKd; },
      get stepsKm(){ return stepsKm; },
      get stepsKq(){ return stepsKq; },
      get stepsOr(){ return stepsOr; },
      get stepsSb(){ return stepsSb; },
      get stepsSk(){ return stepsSk; },
      get stepsSm(){ return stepsSm; },
      get stepsSr(){ return stepsSr; },
      get stepsSs(){ return stepsSs; },
      get stepsTf(){ return stepsTf; },
      get stepsTg(){ return stepsTg; },
      get stepsTk(){ return stepsTk; },
      get stepsTm(){ return stepsTm; },
      get stepsWb(){ return stepsWb; },
      get stepsWk(){ return stepsWk; },
      get stepsWl(){ return stepsWl; },
      get stopLive(){ return stopLive; },
      get sumS(){ return sumS; },
      get tabX(){ return tabX; },
      get temS(){ return temS; },
      get tile(){ return tile; },
      get tiles(){ return tiles; },
      get tipOf(){ return tipOf; },
      get tog(){ return tog; },
      get told(){ return told; },
      get topHs(){ return topHs; },
      get topRes(){ return topRes; },
      get topSig(){ return topSig; },
      get topT(){ return topT; },
      get triB(){ return triB; },
      get triS3(){ return triS3; },
      get tsp(){ return tsp; },
      get turnA(){ return turnA; },
      get txS(){ return txS; },
      get txW(){ return txW; },
      get uni(){ return uni; },
      get unit2(){ return unit2; },
      get up1(){ return up1; },
      get verdict(){ return verdict; },
      get voteWas(){ return voteWas; },
      get vs(){ return vs; },
      get vsay(){ return vsay; },
      get wN(){ return wN; },
      get wake(){ return wake; },
      get wholeS(){ return wholeS; },
      get wiK(){ return wiK; },
      get wiL(){ return wiL; },
      get wiS(){ return wiS; },
      get zM(){ return zM; },
      get zP(){ return zP; }
  };
})(HOOK);
ENG.hd = (function(HOOK){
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
     HOW DO YOU SEE IT?: settings
     ===================================================================== */
  const STORE = "mmt.howDoYouSeeIt.v1";
  const TABS = [1, 2, 3, 4];
  const TAG = { 1:"See it", 2:"Cut it", 3:"Move it", 4:"On the ground" };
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


  /* ================= relate/heights.js: a base and the height that goes with it (the Stage 4 Area series) =================
     After stage.js, bits.js, steps.js and parts.js. Shapes are lists of corners in cm, y up, in order (either way round). Side i runs from corner i to corner i + 1.
       facts      areaP(P) · bsP(P, i) side i: { p, q, L its length, d along it, n into the shape } · hiP(P, i) the height that goes with it, always worked out from the area · apP(P, i) the corner the height comes down from (one whose foot is on the side, if there is one) · ftP(P, i) how far along the side its foot is (less than 0 or more than L: outside) · rtP(P, i) the turn that puts side i at the bottom
       making     triB(b, h, x) base b, top corner x along and h up · parB(b, h, x) · triS3([a, b, c]) from three sides, a at the bottom · parS(p, q, hp) two sides and the height for p
       bhS        one shape. State: { m:"bh", P, b the base (null: none yet), rot, h 0..1 the height drawn up from its foot, sq:{ at, on } a set square that slides along the base, sl:[words for each side], hs:i a side that is a height, hl words for the height, ra:[corners with a right angle]
                    xl:[{ p, q, n letter, w words, c colour, r:{ p, d, n } right angle, e:[p, q] the base line made longer }] other lines · pt:[{ p, n, st "g" "r" }] places · loc:[distances from the base] lines level with it · gh:[P] dashed outlines · cp:[P] copies, cpo how strong · mid words in the middle · gr a grid that turns with the shape · lawn a rectangle behind it · fc "path"
                    fit:[turns] and inc:[points] and wl the widest label keep the scale the same all through a question · hd:[{ k, p }] handles · tx:[lines on top, or [words, "g"]] }
       leS        a frame that is pushed over and a stack that slides. State: { m:"le", w, fr:{ s, a the angle from the ground, mx }, st:{ h, d, mx }, for each: e, k its edge and its area in words, hl how high, sl its sloping side (slw: it has one somewhere in this question), ag the angle in words · cut 0..1 the end cut off and moved across · gr squares · hd handles, tx }
       shT(P, o)  a small one for a choice
     The scale is true: every length is drawn as long as it says. ================= */
  const HTC = { fill:"#9fdcb5", edge:"#14532d", base:"#1d4ed8", ht:"#c2410c", oth:"#475569", pale:"#dcfce7", xx:"#7c3aed" };
  const areaP = P => { let s = 0; P.forEach((p, i) => { const q = P[(i + 1) % P.length]; s += p[0] * q[1] - q[0] * p[1]; }); return Math.abs(s) / 2; };
  const cwP = P => { let s = 0; P.forEach((p, i) => { const q = P[(i + 1) % P.length]; s += p[0] * q[1] - q[0] * p[1]; }); return s < 0; };
  const bsP = (P, i) => { const p = P[i], q = P[(i + 1) % P.length], L = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1e-9, d = [(q[0] - p[0]) / L, (q[1] - p[1]) / L]; return { p, q, L, d, n:cwP(P) ? [d[1], -d[0]] : [-d[1], d[0]] }; };
  const hiP = (P, i) => areaP(P) * (P.length === 3 ? 2 : 1) / bsP(P, i).L;
  const alP = (P, i, z) => { const s = bsP(P, i); return (z[0] - s.p[0]) * s.d[0] + (z[1] - s.p[1]) * s.d[1]; };
  const apP = (P, i) => { if(P.length === 3) return (i + 2) % 3; const L = bsP(P, i).L, c = [(i + 3) % 4, (i + 2) % 4], out = j => { const x = alP(P, i, P[j]); return Math.max(0, -x, x - L); }; return out(c[0]) <= out(c[1]) + 1e-9 ? c[0] : c[1]; };
  const ftP = (P, i) => alP(P, i, P[apP(P, i)]);
  const rtP = (P, i) => { const s = bsP(P, i); return -Math.atan2(s.d[1], s.d[0]) * 180 / Math.PI; };
  const triB = (b, h, x) => [[0, 0], [b, 0], [x, h]], parB = (b, h, x) => [[0, 0], [b, 0], [b + x, h], [x, h]];
  const triS3 = s => { const [a, b, c] = s, x = (a * a + c * c - b * b) / (2 * a); return [[0, 0], [a, 0], [x, Math.sqrt(Math.max(0, c * c - x * x))]]; }, parS = (p, q, hp) => parB(p, hp, Math.sqrt(Math.max(0, q * q - hp * hp)));
  const roP = (p, r) => { const c = Math.cos(r * Math.PI / 180), s = Math.sin(r * Math.PI / 180); return [p[0] * c - p[1] * s, p[0] * s + p[1] * c]; };
  const ptL = L => L.map(p => `${f1(p[0])},${f1(p[1])}`).join(" ");

  /* the lines over the picture. What goes keeps its name; what comes has another until it is there */
  function topT(sp, b, A, B, t, op, key){
    const u = Math.min(G.u, b.h / 11), fs = u * 1.42, n = Math.max((A.tx || []).length, (B.tx || []).length), lh = fs * 1.36; if(!n) return b; const z = (L, i) => { const q = (L.tx || [])[i]; return q == null ? ["", ""] : Array.isArray(q) ? q : [q, ""]; };
    for(let i = 0; i < n; i++){ const a = z(A, i), c = z(B, i), y = b.y + fs * .95 + i * lh, put = (q, k, o) => { if(q[0] && o > .02) sp.push(txS(k + i, b.x + b.w / 2, y, q[0], { fs:Math.min(fs, (b.w - u) / Math.max(1, txW(q[0], 1))), c:q[1] === "g" ? COL.ans : q[1] === "r" ? COL.red : COL.ink, fix:true, own:true, z:4, o:op * o })); }; if(a[0] === c[0]) put(c, key, 1); else { if(t < 1) put(a, key, 1 - seg(t, 0, .4)); put(c, t < 1 ? key + "n" : key, t < 1 ? seg(t, .6, 1) : 1); } }
    const h = n * lh + fs * .15; return { x:b.x, y:b.y + h, w:b.w, h:b.h - h };
  }
  /* a label that keeps its name: between two steps the stage fades one into the other; after an answer it fades here */
  function putL(sp, key, wa, wb, t, x, y, o){
    if(G.e < 1 || t >= 1 || wa === wb){ if(wb) sp.push(txS(key, x, y, wb, o)); return; } const on = Math.abs(2 * t - 1), w = t < .5 ? wa : wb; if(w && on > .02) sp.push(txS(key, x, y, w, Object.assign({}, o, { o:(o.o == null ? 1 : o.o) * on })));
  }

  /* ---------------- one shape ---------------- */
  const bhPts = Z => Z.P.concat(Z.inc || []), bhBox = L => { const x = L.map(p => p[0]), y = L.map(p => p[1]); return [Math.min(...x), Math.min(...y), Math.max(...x), Math.max(...y)]; };
  function bhL(Z, b, u){
    const mx = Math.min(b.w * .17, txW(Z.wl || "10 cm", u * 1.18) * .8 + u * .8), mt = u * (Z.mt == null ? 1.5 : Z.mt), mb = u * 2.1, S = Math.min(...(Z.fit || [Z.rot || 0]).map(r => { const q = bhBox(bhPts(Z).map(p => roP(p, r))); return Math.min((b.w - 2 * mx) / Math.max(.01, q[2] - q[0]), (b.h - mt - mb) / Math.max(.01, q[3] - q[1])); }));
    const hi = Math.max(...(Z.fit || [Z.rot || 0]).map(r => { const q = bhBox(bhPts(Z).map(p => roP(p, r))); return q[3] - q[1]; })) * S;      // on a phone it sits right under the question
    return { S, cx:b.x + b.w / 2, cy:b.y + mt + (G.wide || G.card ? b.h - mt - mb : Math.min(hi + u * 1.2, b.h - mt - mb)) / 2 };
  }
  const sqD = (P, i) => ftP(P, i) < bsP(P, i).L * .03 ? 1 : -1;      // the set square slides point first, with its body behind it
  const sqP = (s, at, H, dir, M) => { const f = (a, h) => M([s.p[0] + s.d[0] * a + s.n[0] * h, s.p[1] + s.d[1] * a + s.n[1] * h]), z = dir, e0 = f(at, 0), eH = f(at, H), eW = f(at + z * H * .62, 0), nm9 = Math.max(0, ...[0, 1].map(j => { const hi9 = j ? G.H : G.W, v = eW[j], d9 = v - e0[j]; return v < 3 ? (3 - v) / Math.abs(d9) : v > hi9 - 3 ? (v - hi9 + 3) / Math.abs(d9) : 0; })), w = H * .62 * Math.max(.4, 1 - nm9); return { o:[e0, eH, f(at + z * w, 0)], i:[f(at + z * w * .17, H * .13), f(at + z * w * .17, H * .57), f(at + z * w * .61, H * .13)] }; };
  /* a right-angle box at z: along d, and up n */
  const raS = (M, z, d, n, k, c) => { const p = M(z), a = M([z[0] + d[0], z[1] + d[1]]), b = M([z[0] + n[0], z[1] + n[1]]), un = (v, w) => { const L = Math.hypot(w[0] - v[0], w[1] - v[1]) || 1; return [(w[0] - v[0]) / L * k, (w[1] - v[1]) / L * k]; }, e = un(p, a), f = un(p, b); return `<path d="M${f1(p[0] + e[0])} ${f1(p[1] + e[1])}l${f1(f[0])} ${f1(f[1])}l${f1(-e[0])} ${f1(-e[1])}" fill="none" stroke="${c}" stroke-width="2.2"/>`; };
  function bhS(sp, b0, A, B, t, o){
    const op = o && o.o != null ? o.o : 1; if(op < .02) return; const b1 = topT(sp, b0, A, B, t, op, "bt"), u = Math.min(G.u, b1.h / 11), a = bhL(A, b1, u), c = A === B ? a : bhL(B, b1, u), S = Math.exp(lerp(Math.log(a.S), Math.log(c.S), t)), n = (k, d) => lerp(A[k] == null ? d || 0 : +A[k], B[k] == null ? d || 0 : +B[k], t), r = n("rot"), same = A.P.length === B.P.length, P = same ? B.P.map((p, i) => [lerp(A.P[i][0], p[0], t), lerp(A.P[i][1], p[1], t)]) : B.P;
    const ct = Z => { const q = bhBox(P.concat(Z.inc || []).map(p => roP(p, r))); return [(q[0] + q[2]) / 2, (q[1] + q[3]) / 2]; }, m1 = ct(A), m2 = ct(B), m = [lerp(m1[0], m2[0], t), lerp(m1[1], m2[1], t)], cx = lerp(a.cx, c.cx, t), cy = lerp(a.cy, c.cy, t), M = p => { const q = roP(p, r); return [cx + (q[0] - m[0]) * S, cy - (q[1] - m[1]) * S]; }, inv = z => roP([(z[0] - cx) / S + m[0], (cy - z[1]) / S + m[1]], -r);
    const id = `h${G.W | 0}x${G.card ? 1 : 0}`, lines = [], lw = Math.max(3, u * .24), fs = u * 1.18, cen = P.reduce((s, p) => [s[0] + p[0] / P.length, s[1] + p[1] / P.length], [0, 0]);
    let g = `<defs><clipPath id="${id}"><rect x="${f1(b0.x)}" y="${f1(b1.y)}" width="${f1(b0.w)}" height="${f1(b1.h)}"/></clipPath></defs><g clip-path="url(#${id})">`;
    const pair = (k, f) => { const x = A[k], y = B[k]; if(JSON.stringify(x) === JSON.stringify(y)){ if(y) f(y, 1, B); } else { if(x) f(x, 1 - seg(t, 0, .4), A); if(y) f(y, seg(t, .5, 1), B); } }, pg = (Q, fill, st, sw, d, on) => `<polygon points="${ptL(Q.map(M))}" fill="${fill}" stroke="${st}" stroke-width="${sw}" stroke-linejoin="round"${d ? ` stroke-dasharray="${d}"` : ""}${on < 1 ? ` opacity="${on.toFixed(2)}"` : ""}/>`, ln = (p, q, st, sw, d, on) => { const e = M(p), f = M(q); return `<line x1="${f1(e[0])}" y1="${f1(e[1])}" x2="${f1(f[0])}" y2="${f1(f[1])}" stroke="${st}" stroke-width="${f1(sw)}" stroke-linecap="${d ? "butt" : "round"}"${d ? ` stroke-dasharray="${d}"` : ""}${on != null && on < 1 ? ` opacity="${on.toFixed(2)}"` : ""}/>`; }, seen = (p, q) => { const e = M(p), f = M(q); lines.push({ x1:e[0], y1:e[1], x2:f[0], y2:f[1] }); };
    pair("lawn", (Q, on) => { g += pg(Q, "#bbf7d0", "#15803d", 1.6, "", on); });
    const gr = n("gr"); if(gr > .02){ const q = bhBox(P.concat(B.inc || [])).map((v, i) => i < 2 ? Math.floor(v + 1e-6) - 1 : Math.ceil(v - 1e-6) + 1); let d = ""; for(let i = q[0]; i <= q[2]; i++){ const e = M([i, q[1]]), f = M([i, q[3]]); d += `M${f1(e[0])} ${f1(e[1])}L${f1(f[0])} ${f1(f[1])}`; } for(let j = q[1]; j <= q[3]; j++){ const e = M([q[0], j]), f = M([q[2], j]); d += `M${f1(e[0])} ${f1(e[1])}L${f1(f[0])} ${f1(f[1])}`; } g += `<path d="${d}" stroke="#94a3b8" stroke-width="1" fill="none" opacity="${(gr * .6).toFixed(2)}"/>`; }
    /* lines level with the base, where the top corner can go */
    pair("loc", (L, on, Z) => { const s = bsP(P, Z.b || 0); L.forEach(h => { const z = w => [s.p[0] + s.d[0] * w + s.n[0] * h, s.p[1] + s.d[1] * w + s.n[1] * h]; g += ln(z(-60), z(60), COL.ans, 2.6, "8 6", on); }); });
    const cpo = n("cpo"); if(cpo > .02) (B.cp || A.cp || []).forEach(Q => { g += pg(Q, "#bfe8cd", HTC.edge, 2, "", cpo); });
    const path = B.fc === "path"; g += pg(P, path ? "#fde9c8" : HTC.fill, path ? "#92400e" : HTC.edge, 2.6, "", 1); P.forEach((p, i) => seen(p, P[(i + 1) % P.length]));
    if(gr > .02 && !path) g += pg(P, "none", HTC.edge, 2.6, "", 1);
    pair("gh", (L, on) => { L.forEach(Q => { g += pg(Q, "none", "#64748b", 2.2, "7 5", on); }); });
    pair("dv", (L, on) => { L.forEach(z => { g += ln(z[0], z[1], HTC.edge, 1.8, "6 5", on); }); });
    /* the base, the base line where the height is outside, and the height */
    const drawB = (Z, on, hh) => {
      if(Z.b == null || on < .02) return; const s = bsP(P, Z.b), j = apP(P, Z.b), f = alP(P, Z.b, P[j]), H = hiP(P, Z.b), F = [s.p[0] + s.d[0] * f, s.p[1] + s.d[1] * f], out = f < -1e-6 || f > s.L + 1e-6;
      if(out && hh > .02) g += ln(f < 0 ? s.p : s.q, [F[0] + s.d[0] * (f < 0 ? -.35 : .35) * Math.min(1, 14 / S), F[1] + s.d[1] * (f < 0 ? -.35 : .35) * Math.min(1, 14 / S)], HTC.base, 2.4, "7 5", on * Math.min(1, hh * 3));
      g += ln(s.p, s.q, HTC.base, lw * 1.5, "", on);
      if(hh > .02){ const T = [F[0] + s.n[0] * H * hh, F[1] + s.n[1] * H * hh]; g += ln(F, T, HTC.ht, lw, Z.hs != null ? "" : "9 5", on); seen(F, T); g += `<g opacity="${(on * seg(hh, .1, .4)).toFixed(2)}">${raS(M, F, f > s.L * .6 ? [-s.d[0], -s.d[1]] : s.d, s.n, Math.min(u * .75, H * S * .3), HTC.ht)}</g>`; { const p0 = M(F), k = f > s.L * .6 ? -1 : 1, e = M([F[0] + s.d[0] * k, F[1] + s.d[1] * k]), L = Math.hypot(e[0] - p0[0], e[1] - p0[1]) || 1, w = u * .85, v = [(e[0] - p0[0]) / L * w, (e[1] - p0[1]) / L * w]; lines.push({ x1:p0[0], y1:p0[1], x2:p0[0] + v[0] + v[1], y2:p0[1] + v[1] - v[0] }); } }
    }, hA = +(A.h || 0), hB = +(B.h || 0);
    if(A.b === B.b) drawB(B, 1, lerp(hA, hB, t)); else { drawB(A, 1 - seg(t, 0, .45), hA); drawB(B, seg(t, .45, 1), hB); }
    pair("ra", (L, on) => { g += `<g opacity="${on.toFixed(2)}">${L.map(i => { const k = P.length, p = P[i], a1 = P[(i + 1) % k], a2 = P[(i + k - 1) % k]; return raS(M, p, [a1[0] - p[0], a1[1] - p[1]], [a2[0] - p[0], a2[1] - p[1]], u * .75, COL.ink); }).join("")}</g>`; });
    /* other lines: a letter or a length on each */
    { const xa = A.xl || [], xb = B.xl || [], one = (z, on) => { if(!z || on < .02) return; const col = z.c || HTC.xx; if(z.e) g += ln(z.e[0], z.e[1], col, 1.8, "3 4", on * .8); g += ln(z.p, z.q, col, z.sw || lw * .9, z.sd ? "" : "9 5", on); if(on > .5) seen(z.p, z.q); if(z.r) g += `<g opacity="${on.toFixed(2)}">${raS(M, z.r.p, z.r.d, z.r.n, u * .7, col)}</g>`; }; for(let i = 0; i < Math.max(xa.length, xb.length); i++){ const x = xa[i], y = xb[i]; if(JSON.stringify(x) === JSON.stringify(y)) one(y, 1); else { one(x, 1 - seg(t, 0, .4)); one(y, seg(t, .5, 1)); } } }
    /* the set square */
    const qA = A.sq, qB = B.sq; if((qA || qB) && !G.card){ const Z = qB ? B : A, s = bsP(P, Z.b), on = lerp(qA ? 1 : 0, qB ? 1 : 0, t), at = qA && qB && A.b === B.b ? lerp(qA.at, qB.at, t) : (qB || qA).at, H = Math.max(hiP(P, Z.b) * 1.1, 34 / S), dr = sqD(P, Z.b), k = sqP(s, at, H, dr, M); g += `<g opacity="${on.toFixed(2)}"><path d="M${k.o.map(p => p.map(f1).join(" ")).join("L")}ZM${k.i.map(p => p.map(f1).join(" ")).join("L")}Z" fill="rgba(250,204,21,.42)" fill-rule="evenodd" stroke="#a16207" stroke-width="2"/>${raS(M, [s.p[0] + s.d[0] * at, s.p[1] + s.d[1] * at], [s.d[0] * dr, s.d[1] * dr], s.n, u * .7, "#a16207")}</g>`; }
    pair("pt", (L, on) => { L.forEach(z => { const p = M(z.p), col = z.st === "g" ? COL.ans : z.st === "r" ? COL.red : HTC.xx; g += `<g opacity="${on.toFixed(2)}"><circle cx="${f1(p[0])}" cy="${f1(p[1])}" r="${f1(u * .36)}" fill="${z.sm ? "#fff" : col}" stroke="${col}" stroke-width="${z.sm ? 2.4 : 2}"/></g>`; }); });
    g += "</g>"; sp.push(rawS("bh", g, { z:1, o:op, lines }));
    /* the words. Each has a few places to go, so that none sits on a line or on another */
    const lab = (key, w0, w1, z, nx, col, o2) => { const w = w1 || w0; if(!w) return; const f = (o2 && o2.fs) || fs, W = txW(w, f), at = (q, k) => [q[0] + nx[0] * k * (Math.abs(nx[0]) * W / 2 + Math.abs(nx[1]) * f * .42 + u * .55), q[1] + nx[1] * k * (Math.abs(nx[0]) * W / 2 + Math.abs(nx[1]) * f * .42 + u * .55) + f * .34], q = at(z[0], 1), AL = []; z.forEach((p, i) => { if(i) { const x = at(p, 1); AL.push({ x:x[0], y:x[1], pen:i * 2 }); } }); z.forEach((p, i) => { const x = at(p, -1); AL.push({ x:x[0], y:x[1], pen:(o2 && o2.both ? 1 : 7) + i }); }); putL(sp, key, w0, w1, t, q[0], q[1], Object.assign({ fs:f, c:col, pri:4, alts:AL, o:op, bg:o2 && o2.bg }, o2 && o2.cls ? { cls:o2.cls } : {})); };
    const scr = (d, k) => { const e = M([0, 0]), f = M(d), L = Math.hypot(f[0] - e[0], f[1] - e[1]) || 1; return [(f[0] - e[0]) / L * (k || 1), (f[1] - e[1]) / L * (k || 1)]; };
    P.forEach((p, i) => { const w0 = (A.sl || [])[i], w1 = (B.sl || [])[i]; if(!w0 && !w1) return; const s = bsP(P, i), out = scr([-s.n[0], -s.n[1]]), z = [.5, .36, .64, .24, .76].map(k => M([lerp(s.p[0], s.q[0], k), lerp(s.p[1], s.q[1], k)])); lab("bs" + i, w0, w1, z, out, i === B.b ? HTC.base : i === B.hs ? HTC.ht : HTC.oth); });
    const Zh = B.hl ? B : A.hl ? A : null; if(Zh && Zh.b != null){ const s = bsP(P, Zh.b), f = ftP(P, Zh.b), H = hiP(P, Zh.b), F = k => M([s.p[0] + s.d[0] * f + s.n[0] * H * k, s.p[1] + s.d[1] * f + s.n[1] * H * k]), sd = f > s.L ? 1 : f < 0 ? -1 : f > s.L * .5 ? -1 : 1; lab("bh", A.hl, B.hl, [F(.45), F(.32), F(.6)], scr([s.d[0] * sd, s.d[1] * sd]), HTC.ht, { both:1 }); }
    (B.xl || []).forEach((z, i) => { if(!z) return; const zA = (A.xl || [])[i], w = z.w || z.n, w0 = zA ? zA.w || zA.n : ""; if(!w) return; const d = [z.q[0] - z.p[0], z.q[1] - z.p[1]], F = k => M([lerp(z.p[0], z.q[0], k), lerp(z.p[1], z.q[1], k)]), e = scr([-d[1], d[0]], z.sg || 1); if(z.n && !z.w){ const y = F(z.k || .5); putL(sp, "bx" + i, w0, w, t, y[0], y[1] + u * .42, { fs:u * 1.2, cls:"ui", c:z.c || HTC.xx, bg:"#fff", fix:true, own:true, o:op }); } else lab("bx" + i, w0, w, [F(z.k || .5), F(.38), F(.62)], e, z.c || HTC.xx, { both:1 }); });
    (B.pt || []).forEach((z, i) => { if(!z.n) return; const p = M(z.p); putL(sp, "bp" + i, ((A.pt || [])[i] || {}).n, z.n, t, p[0], p[1] - u * .75, { fs:u * 1.2, cls:"ui", c:z.st === "g" ? COL.ans : z.st === "r" ? COL.red : HTC.xx, pri:4, o:op, alts:[{ x:p[0] + u * 1.1, y:p[1] + u * .4 }, { x:p[0] - u * 1.1, y:p[1] + u * .4 }, { x:p[0], y:p[1] + u * 1.5 }] }); });
    if(A.mid || B.mid){
      /* somewhere inside the shape, off the height and off the other words, if there is such a place */
      const f = u * 1.45, w = txW(B.mid || A.mid, f) / 2 + f * .3, Q = P.map(M), inQ = p => { let c = false; for(let i = 0, j = Q.length - 1; i < Q.length; j = i++) if((Q[i][1] > p[1]) !== (Q[j][1] > p[1]) && p[0] < (Q[j][0] - Q[i][0]) * (p[1] - Q[i][1]) / (Q[j][1] - Q[i][1]) + Q[i][0]) c = !c; return c; }, mi = M(cen), W = [], K = Q.length, near0 = p => { const b = { x0:p[0] - w, x1:p[0] + w, y0:p[1] - f * .95, y1:p[1] + f * .6 }; let s = 0; [[b.x0, b.y0], [b.x1, b.y0], [b.x0, b.y1], [b.x1, b.y1]].forEach(z => { if(!inQ(z)) s += 60; }); lines.slice(K).forEach(l => { if(onLine(l, b)) s += 45; }); return s + Math.hypot(p[0] - mi[0], p[1] - mi[1]) * .05; };
      const bx = bhBox(Q); for(let i = 1; i < 12; i++) for(let j = 1; j < 10; j++){ const p = [lerp(bx[0], bx[2], i / 12), lerp(bx[1], bx[3], j / 10) + f * .3]; W.push([near0(p), p]); } W.push([near0([mi[0], mi[1] + f * .3]) - 2, [mi[0], mi[1] + f * .3]]); W.sort((x, y) => x[0] - y[0]); const T = []; W.forEach(z => { if(T.length < 26 && !T.some(y => Math.hypot(y[1][0] - z[1][0], y[1][1] - z[1][1]) < u * 1.1)) T.push(z); });
      putL(sp, "bm", A.mid, B.mid, t, T[0][1][0], T[0][1][1], { fs:f, c:HTC.edge, bg:"rgba(255,255,255,.86)", pri:2, o:op, alts:T.slice(1).map(z => ({ x:z[1][0], y:z[1][1], pen:z[0] - T[0][0] })) });
    }
    if(B.lw) putL(sp, "blw", A.lw, B.lw, t, ...(q => [q[0], q[1]])(M(B.lwp)), { fs:u * 1.02, cls:"ui", c:"#166534", fix:true, own:true, o:op });
    if(!G.card){ G.bh = { M, inv, S }; if(t >= 1) (B.hd || []).forEach(h => { const p = M(h.p); sp.push(hdlS("bd" + h.k, p, h.c || HTC.xx, u * .55)); }); }
  }

  /* ---------------- a frame that is pushed over, and a stack that slides ---------------- */
  const leR = Z => [["fr", "Frame"], ["st", "Stack"]].filter(z => Z[z[0]]);
  /* where everything stands: its own function, so that one layout can glide into another */
  function leL(Z, b1, u){
    const nar = b1.w < 440, w = Z.w, rows = leR(Z), Lr = rows.map(([k]) => Z[k]), fs = u * 1.12, tf = u * 1.05, wds = []; Lr.forEach(R => wds.push(R.we || "32 cm round", R.wk || "60 cm² inside"));
    const col = nar || G.card ? 0 : Math.max(...wds.map(z => txW(z, tf, "ui")), txW("Frame", tf * 1.15, "ui")) + u * 1.1, slW = Lr.some(R => R.slw) ? txW("12.5 cm", fs * .96) + u * 1.3 : 0, hR = Math.max(...Lr.map(R => txW(R.wh || "6 cm high", fs))) + u * 1.5 + slW * .55, hd = nar && !G.card ? u * 2 : u * .4, ft = u * 2.05;
    const W = Math.max(...Lr.map(R => w + R.mx)), Hs = Lr.reduce((a, R) => a + R.h0, 0), S = Math.min((b1.w - col - hR - u * .8) / W, (b1.h - rows.length * (hd + ft)) / Hs), tot = Hs * S + rows.length * (hd + ft), x0 = b1.x + (b1.w - col - hR - W * S) / 2 + col, yb = {}, xh = {};
    let y = b1.y + (G.wide || G.card ? (b1.h - tot) / 2 : Math.min(u * .4, (b1.h - tot) / 2)); rows.forEach(([k], i) => { y += hd; yb[k] = y + Lr[i].h0 * S; xh[k] = x0 + (w + Lr[i].mx) * S + u * .75 + Math.max(0, slW - Lr[i].mx * S / 2); y = yb[k] + ft; });
    return { S, x0, col, yb, xh, w, nar };
  }
  function leS(sp, b0, A, B, t, o){
    const op0 = o && o.o != null ? o.o : 1; if(op0 < .02) return; const b1 = topT(sp, b0, A, B, t, op0, "lt"), u = Math.min(G.u, b1.h / 11), n = (k, d) => lerp(A[k] == null ? d || 0 : +A[k], B[k] == null ? d || 0 : +B[k], t), fs = u * 1.12, tf = u * 1.05, la = leL(A, b1, u), lb = A === B ? la : leL(B, b1, u), S = lerp(la.S, lb.S, t), x0 = lerp(la.x0, lb.x0, t), col = lerp(la.col, lb.col, t), w = lerp(la.w, lb.w, t), nar = lb.nar, id = `l${G.W | 0}x${G.card ? 1 : 0}`;
    let g = ""; G.le = { S, fr:null, st:null }; const gr = n("gr"), cut = n("cut");
    [["fr", "Frame"], ["st", "Stack"]].forEach(([k, name]) => {
      const inA = !!A[k], inB = !!B[k]; if(!inA && !inB) return; const on9 = inA && inB ? 1 : inB ? seg(t, .45, 1) : 1 - seg(t, 0, .4), op = op0 * on9; if(op < .02) return;
      const a = A[k] || B[k], c = B[k] || A[k], F = k === "fr", m = (p, d) => lerp(p[k] == null ? d[k] : p[k], d[k] == null ? p[k] : d[k], t), yb = m(la.yb, lb.yb), xh = m(la.xh, lb.xh), h0 = lerp(a.h0, c.h0, t), mx = lerp(a.mx, c.mx, t), sd = F ? lerp(a.s, c.s, t) : 0, an = F ? lerp(a.a, c.a, t) * Math.PI / 180 : 0, h = F ? sd * Math.sin(an) : h0, x = F ? sd * Math.cos(an) : lerp(a.d, c.d, t), X = v => x0 + v * S, Y = v => yb - v * S, P = [[0, 0], [w, 0], [w + x, h], [x, h]], Q = P.map(p => [X(p[0]), Y(p[1])]), xl9 = c.hl || a.hl ? xh - u * .5 : X(w + mx) + u * .3;
      g += `<g opacity="${on9.toFixed(2)}">`;
      /* how high it was at the start */
      g += `<line x1="${f1(X(-.2))}" y1="${f1(Y(h0))}" x2="${f1(xl9)}" y2="${f1(Y(h0))}" stroke="${COL.soft}" stroke-width="2" stroke-dasharray="6 5"/><line x1="${f1(X(-.2))}" y1="${f1(Y(0) + (F ? u * .27 : 1.5))}" x2="${f1(xl9)}" y2="${f1(Y(0) + (F ? u * .27 : 1.5))}" stroke="${COL.soft}" stroke-width="2"/>`;
      if(cut > .001){ const T = [[0, 0], [x, 0], [x, h]].map(p => [X(p[0] + w * cut), Y(p[1])]), R = [[x, 0], [w, 0], [w + x, h], [x, h]].map(p => [X(p[0]), Y(p[1])]); g += `<polygon points="${ptL(R)}" fill="${HTC.fill}" stroke="${HTC.edge}" stroke-width="2"/><polygon points="${ptL(T)}" fill="#bfe8cd" stroke="${HTC.edge}" stroke-width="2"/><polygon points="${ptL(Q)}" fill="none" stroke="#64748b" stroke-width="2" stroke-dasharray="6 5"/>`; }
      else g += `<polygon points="${ptL(Q)}" fill="${F ? "#cdeed9" : HTC.fill}"/>`;
      const box = x < 1e-6 ? [0, w] : cut > .97 ? [x, w + x] : null; if(gr > .02 && box){ let d = ""; for(let v = 0; v <= Math.round(w); v++) d += `M${f1(X(box[0] + v))} ${f1(Y(0))}V${f1(Y(h))}`; for(let v = 0; v <= Math.round(h); v++) d += `M${f1(X(box[0]))} ${f1(Y(v))}H${f1(X(box[1]))}`; g += `<path d="${d}" stroke="${HTC.edge}" stroke-width="1.3" fill="none" opacity="${(gr * .75).toFixed(2)}"/>`; }
      if(!F && cut < .001){ const N = Math.max(14, Math.min(46, Math.round(h * S / 3.4))); let d = ""; for(let v = 1; v < N; v++) d += `M${f1(X(x * v / N))} ${f1(Y(h * v / N))}h${f1(w * S)}`; g += `<path d="${d}" stroke="#4d9e6c" stroke-width=".9" fill="none" opacity="${(1 - gr * .9).toFixed(2)}"/><polygon points="${ptL(Q)}" fill="none" stroke="${HTC.edge}" stroke-width="2.2"/>`; }
      if(F && cut < .5){ const sw = Math.max(6, u * .5), on = cut > .001 ? 1 - seg(cut, 0, .5) : 1, L = (p, q, c1) => `<line x1="${f1(p[0])}" y1="${f1(p[1])}" x2="${f1(q[0])}" y2="${f1(q[1])}" stroke="${c1}" stroke-width="${f1(sw)}" stroke-linecap="round"/>`; g += `<g opacity="${on.toFixed(2)}">${L(Q[3], Q[0], "#0f766e")}${L(Q[1], Q[2], "#0f766e")}${L(Q[0], Q[1], "#6d28d9")}${L(Q[2], Q[3], "#6d28d9")}${Q.map(p => `<circle cx="${f1(p[0])}" cy="${f1(p[1])}" r="${f1(sw * .3)}" fill="#fff" stroke="#1e293b" stroke-width="1.6"/>`).join("")}</g>`; }
      /* the angle its side makes with the ground */
      if(F && (c.ag || a.ag)){ const r = u * 2.5, e = [Q[0][0] + r * Math.cos(an), Q[0][1] - r * Math.sin(an)]; g += `<path d="M${f1(Q[0][0] + r)} ${f1(Q[0][1])}A${f1(r)} ${f1(r)} 0 0 0 ${f1(e[0])} ${f1(e[1])}" stroke="#be185d" stroke-width="2.6" fill="none"/>`; putL(sp, "la" + k, a.ag, c.ag, t, Q[0][0] + (r + u * 1.3) * Math.cos(an / 2), Q[0][1] - (r + u * .9) * Math.sin(an / 2) + fs * .2, { fs, a:"start", c:"#be185d", fix:true, own:true, o:op, bg:"rgba(255,255,255,.8)" }); }
      /* how high it is now */
      const br = `M${f1(xh - u * .28)} ${f1(Y(0))}h${f1(u * .56)}M${f1(xh)} ${f1(Y(0))}V${f1(Y(h))}M${f1(xh - u * .28)} ${f1(Y(h))}h${f1(u * .56)}`; if(c.hl || a.hl) g += `<path d="${br}" stroke="${HTC.ht}" stroke-width="2.4" fill="none"/>`;
      g += "</g>";
      putL(sp, "lh" + k, a.hl, c.hl, t, xh + u * .5, Y(h / 2) + fs * .34, { fs, a:"start", c:HTC.ht, fix:true, own:true, o:op });
      putL(sp, "lb" + k, a.bl, c.bl, t, X(w / 2), Y(0) + u * 1.62, { fs, c:HTC.base, fix:true, own:true, o:op });
      if((a.sl || c.sl) && cut < .02) putL(sp, "ls" + k, a.sl, c.sl, t, X(w + x / 2) + (x > .4 ? u * .75 : u * .55), Y(h / 2) + fs * (x > .4 ? .75 : .34), { fs:fs * .96, a:"start", c:HTC.oth, fix:true, own:true, o:op, bg:"rgba(255,255,255,.8)" });
      const ck = z => z ? Array.isArray(z) ? z : [z, ""] : ["", ""], cc = z => z === "g" ? COL.ans : z === "r" ? COL.red : COL.ink, e0 = ck(a.e), e1 = ck(c.e), k0 = ck(a.k), k1 = ck(c.k);
      if(!G.card){ if(!nar){ const xl = x0 - col, yt = yb - h0 * S / 2 - tf * .55; sp.push(txS("ln" + k, xl, yt, name, { fs:tf * 1.15, a:"start", cls:"ui", c:COL.ink, fix:true, own:true, o:op })); putL(sp, "le" + k, e0[0], e1[0], t, xl, yt + tf * 1.45, { fs:tf, a:"start", cls:"ui", c:cc(e1[1]), fix:true, own:true, o:op }); putL(sp, "lk" + k, k0[0], k1[0], t, xl, yt + tf * 2.75, { fs:tf, a:"start", cls:"ui", c:cc(k1[1]), fix:true, own:true, o:op }); }
        else { const yt = yb - h0 * S - u * .85, f = Math.max(10.5, u * .92); sp.push(txS("ln" + k, x0, yt, name, { fs:f, a:"start", cls:"ui", c:COL.ink, fix:true, own:true, o:op })); const w1 = txW("Stack", f, "ui") + u * .8, w2 = lerp(txW(a.we || "32 cm round", f, "ui"), txW(c.we || "32 cm round", f, "ui"), t) + u * .9; putL(sp, "le" + k, e0[0], e1[0], t, x0 + w1, yt, { fs:f, a:"start", cls:"ui", c:cc(e1[1]), fix:true, own:true, o:op }); putL(sp, "lk" + k, k0[0], k1[0], t, x0 + w1 + w2, yt, { fs:f, a:"start", cls:"ui", c:cc(k1[1]), fix:true, own:true, o:op }); } }
      else sp.push(txS("ln" + k, X(w / 2), Y(h / 2) + u * .4, name, { fs:u * 1.05, cls:"ui", c:HTC.edge, fix:true, own:true, o:op, bg:"rgba(255,255,255,.85)" }));
      if(!G.card && inB){ G.le[k] = { x:X(w + x), y:Y(h), x0:X(w), y0:Y(0), h0, s:sd, w, S, mx }; if(B.hd && t >= 1) sp.push(hdlS("lg" + k, [X(w + x), Y(h)], "#db2777", u * .58)); }
    });
    sp.push(rawS("le", g, { z:1, o:op0 }));
  }

  /* a small one for a choice, with its base and its height written on it (o.lb, o.lh). o.h: the height drawn */
  const shT = (P, o) => { o = o || {}; const q = bhBox(P.concat(o.inc || [])), k = Math.min(108 / (q[2] - q[0]), 50 / (q[3] - q[1]), o.k || 1e9), M = p => [64 + (p[0] - (q[0] + q[2]) / 2) * k, 28 - (p[1] - (q[1] + q[3]) / 2) * k], z = o.b == null ? 0 : o.b, s = bsP(P, z), f = ftP(P, z), H = hiP(P, z), F = [s.p[0] + s.d[0] * f, s.p[1] + s.d[1] * f], a = M(s.p), c = M(s.q), e = M(F), t = M([F[0] + s.n[0] * H, F[1] + s.n[1] * H]), tx = (x, y, v, c1, an) => `<text x="${f1(x)}" y="${f1(y)}" font-size="15" font-weight="700" fill="${c1}" text-anchor="${an}" style="font-family:var(--mathFont)">${v}</text>`; return `<svg viewBox="0 0 128 74" aria-hidden="true"><polygon points="${ptL(P.map(M))}" fill="${HTC.fill}" stroke="${HTC.edge}" stroke-width="2" stroke-linejoin="round"/><line x1="${f1(a[0])}" y1="${f1(a[1])}" x2="${f1(c[0])}" y2="${f1(c[1])}" stroke="${HTC.base}" stroke-width="3.4" stroke-linecap="round"/>${o.h ? `<line x1="${f1(e[0])}" y1="${f1(e[1])}" x2="${f1(t[0])}" y2="${f1(t[1])}" stroke="${HTC.ht}" stroke-width="2.6" stroke-dasharray="5 3"/>` : ""}${o.lb ? tx((a[0] + c[0]) / 2, a[1] + 16, o.lb, HTC.base, "middle") + tx(e[0] + 5, (e[1] + t[1]) / 2 + 5, o.lh, HTC.ht, "start") : ""}</svg>`; };


  /* ================= relate/halves.js: shapes that are half of a box, and shapes that are a middle width × a height (the Stage 4 Area series) =================
     After stage.js, bits.js, steps.js, parts.js and heights.js. Lengths are in cm (or m), y up, and the scale is true.
       kiS        a shape made by two lines that cross at a right angle, in its box. State: { m:"ki", x how far across, y how far up, cx, cy where they cross (from the left, from the bottom), fx, fy the biggest box in this question (it keeps the scale)
                    box 0..1 the box · tn 0..1 its corners turned half a turn, onto the shape · dg 0..1 the two diagonals · q 0..1 the four small boxes · gr squares · ra right angle at the crossing · tk equal sides marked
                    bw, bh words for the box: along the bottom, and up the side · xl, yl words on the diagonals · pl:[left, right, down, up] words on their parts · sl:[bottom left, bottom right, top right, top left] words on the sides · mid words in the middle · wl the widest label
                    gh:[[cx, cy]] outlines with another crossing · hd handles · tx lines on top }
       wiS        one or two shapes on one line, each of which can turn into a rectangle. State: { m:"wi", it:[…], ex:[[x0, y0, x1, y1] room for each], wl, hd, tx }. An item is
                    { k:"z", a the top, b the bottom, h, x how far along the top starts, tn 0..1 the corners cut at the middles of the sides and turned, mn 0..1 the line across the middle, hh 0..1 the height, gr, al bl hl ml rl(the rectangle’s width) sl sr mid nm words, gh:[[a, b, h, x]] }: a parallelogram when a = b, a triangle when a = 0
                    { k:"k", x, y, cy, mv 0..1 its left half flipped into the gaps on the right, dg, gr, xl yl rl hl mid nm words }
       kiP, zP    the corners · zM the middle width · kiN(z) the name of a kiS shape · rcT(w, h, k) a small rectangle for a choice, with its two lengths ================= */
  const HVC = { off:"#ddd6fe", offE:"#6d28d9", box:"#64748b", mid:"#7c3aed", pale:"#f5f3ff" };
  const kiP = z => [[z.cx, 0], [z.x, z.cy], [z.cx, z.y], [0, z.cy]], zP = z => z.a < 1e-9 ? [[0, 0], [z.b, 0], [z.x, z.h]] : [[0, 0], [z.b, 0], [z.x + z.a, z.h], [z.x, z.h]], zM = z => (z.a + z.b) / 2;
  const eqN = (a, b) => Math.abs(a - b) < 1e-7, kiN = z => { const e = eqN(z.cx, 0) || eqN(z.cx, z.x) || eqN(z.cy, 0) || eqN(z.cy, z.y), v = eqN(z.cx, z.x / 2), h = eqN(z.cy, z.y / 2); return e ? "triangle" : v && h ? eqN(z.x, z.y) ? "square" : "rhombus" : v || h ? "kite" : ""; };
  const turnA = (p, c, a) => { const d = [p[0] - c[0], p[1] - c[1]], s = Math.sin(a), k = Math.cos(a); return [c[0] + d[0] * k - d[1] * s, c[1] + d[0] * s + d[1] * k]; };
  /* words beside a line: P the places along it (px), n which way to step off it. The other side is there too, if this one is taken */
  function labS(sp, key, w0, w1, t, P, n, fs, col, o){ o = o || {}; const w = w1 || w0; if(!w) return; const W = txW(w, fs), k = Math.abs(n[0]) * W / 2 + Math.abs(n[1]) * fs * .42 + G.u * (o.gap == null ? .5 : o.gap), at = (q, s) => [q[0] + n[0] * k * s, q[1] + n[1] * k * s + fs * .34], q = at(P[0], 1), AL = []; P.forEach((p, i) => { if(i){ const z = at(p, 1); AL.push({ x:z[0], y:z[1], pen:i * 2 }); } }); P.forEach((p, i) => { const z = at(p, -1); AL.push({ x:z[0], y:z[1], pen:(o.both ? 1 : 9) + i }); }); putL(sp, key, w0, w1, t, q[0], q[1], Object.assign({ fs, c:col, pri:o.pri || 4, alts:AL, o:o.o == null ? 1 : o.o }, o.bg ? { bg:o.bg } : {}, o.fix ? { fix:true, own:true } : {})); }
  /* a clear place for words inside a shape: off the lines, and off its edges */
  function clearP(Q, lines, w, f){
    const inQ = p => { let c = false; for(let i = 0, j = Q.length - 1; i < Q.length; j = i++) if((Q[i][1] > p[1]) !== (Q[j][1] > p[1]) && p[0] < (Q[j][0] - Q[i][0]) * (p[1] - Q[i][1]) / (Q[j][1] - Q[i][1]) + Q[i][0]) c = !c; return c; }, bx = bhBox(Q), mi = [(bx[0] + bx[2]) / 2, (bx[1] + bx[3]) / 2], cost = p => { const b = { x0:p[0] - w, x1:p[0] + w, y0:p[1] - f * .95, y1:p[1] + f * .6 }; let s = 0; [[b.x0, b.y0], [b.x1, b.y0], [b.x0, b.y1], [b.x1, b.y1]].forEach(z => { if(!inQ(z)) s += 60; }); lines.forEach(l => { if(onLine(l, b)) s += 45; }); return s + Math.hypot(p[0] - mi[0], p[1] - mi[1]) * .05; }, W = [];
    for(let i = 1; i < 14; i++) for(let j = 1; j < 11; j++){ const p = [lerp(bx[0], bx[2], i / 14), lerp(bx[1], bx[3], j / 11) + f * .3]; W.push([cost(p), p]); } W.sort((a, b) => a[0] - b[0]); const T = []; W.forEach(z => { if(T.length < 26 && !T.some(y => Math.hypot(y[1][0] - z[1][0], y[1][1] - z[1][1]) < G.u * 1.1)) T.push(z); }); return T;
  }
  const midS = (sp, key, w0, w1, t, Q, lines, f, op, col) => { if(!w0 && !w1) return; const T = clearP(Q, lines, txW(w1 || w0, f) / 2 + f * .3, f); putL(sp, key, w0, w1, t, T[0][1][0], T[0][1][1], { fs:f, c:col || HTC.edge, bg:"rgba(255,255,255,.88)", pri:2, o:op, alts:T.slice(1).map(z => ({ x:z[1][0], y:z[1][1], pen:z[0] - T[0][0] })) }); };
  const mkD = (M) => ({ pg:(Q, fill, st, sw, d, on) => `<polygon points="${ptL(Q.map(M))}" fill="${fill}" stroke="${st}" stroke-width="${sw}" stroke-linejoin="round"${d ? ` stroke-dasharray="${d}"` : ""}${on != null && on < 1 ? ` opacity="${on.toFixed(2)}"` : ""}/>`, ln:(p, q, st, sw, d, on) => { const e = M(p), f = M(q); return `<line x1="${f1(e[0])}" y1="${f1(e[1])}" x2="${f1(f[0])}" y2="${f1(f[1])}" stroke="${st}" stroke-width="${f1(sw)}" stroke-linecap="${d ? "butt" : "round"}"${d ? ` stroke-dasharray="${d}"` : ""}${on != null && on < 1 ? ` opacity="${on.toFixed(2)}"` : ""}/>`; }, grid:(x0, y0, x1, y1, on) => { let d = ""; for(let i = Math.ceil(x0 - 1e-6); i <= x1 + 1e-6; i++){ const e = M([i, y0]), f = M([i, y1]); d += `M${f1(e[0])} ${f1(e[1])}V${f1(f[1])}`; } for(let j = Math.ceil(y0 - 1e-6); j <= y1 + 1e-6; j++){ const e = M([x0, j]), f = M([x1, j]); d += `M${f1(e[0])} ${f1(e[1])}H${f1(f[0])}`; } return `<path d="${d}" stroke="#475569" stroke-width="1.1" fill="none" opacity="${(on * .5).toFixed(2)}"/>`; } });
  const lnP = (M, p, q) => { const e = M(p), f = M(q); return { x1:e[0], y1:e[1], x2:f[0], y2:f[1] }; };

  /* ---------------- half of a box ---------------- */
  function kiL(Z, b, u){ const fs = u * 1.18, side = Z.bh || Z.sl || Z.sd, mx = Math.min(b.w * .2, side ? txW(Z.wl || "10 cm", fs) + u * 1.15 : u * 1.2), mt = u * 1.1, mb = u * (Z.bw || Z.lo ? 2.2 : 1.2), S = Math.min((b.w - 2 * mx) / Z.fx, (b.h - mt - mb) / Z.fy), hh = Z.fy * S; return { S, cx:b.x + b.w / 2, cy:b.y + mt + (G.wide || G.card ? b.h - mt - mb : Math.min(hh + u, b.h - mt - mb)) / 2 }; }
  function kiS(sp, b0, A, B, t, o){
    const op = o && o.o != null ? o.o : 1; if(op < .02) return; const b1 = topT(sp, b0, A, B, t, op, "kt"), u = Math.min(G.u, b1.h / 11), la = kiL(A, b1, u), lb = A === B ? la : kiL(B, b1, u), S = Math.exp(lerp(Math.log(la.S), Math.log(lb.S), t)), n = k => lerp(+(A[k] || 0), +(B[k] || 0), t), x = n("x"), y = n("y"), cx = n("cx"), cy = n("cy"), X0 = lerp(la.cx, lb.cx, t), Y0 = lerp(la.cy, lb.cy, t), M = p => [X0 + (p[0] - x / 2) * S, Y0 - (p[1] - y / 2) * S], inv = z => [(z[0] - X0) / S + x / 2, (Y0 - z[1]) / S + y / 2], fs = u * 1.18, D = mkD(M), id = `k${G.W | 0}x${G.card ? 1 : 0}`, Z = { x, y, cx, cy }, K = kiP(Z), C = [cx, cy], lines = [], bx = n("box"), tn = n("tn"), dg = n("dg"), gr = n("gr"), q = n("q");
    let g = `<defs><clipPath id="${id}"><rect x="${f1(b0.x)}" y="${f1(b1.y)}" width="${f1(b0.w)}" height="${f1(b1.h)}"/></clipPath></defs><g clip-path="url(#${id})">`; const box = [[0, 0], [x, 0], [x, y], [0, y]];
    const fade = (k, f) => { const a = A[k], c = B[k]; if(JSON.stringify(a) === JSON.stringify(c)){ if(c) f(c, 1); } else { if(a) f(a, 1 - seg(t, 0, .4)); if(c) f(c, seg(t, .5, 1)); } };
    if(bx > .02) g += D.pg(box, HVC.pale, HVC.box, 2.2, "", bx);
    g += D.pg(K, HTC.fill, HTC.edge, 2.4);
    if(gr > .02) g += D.grid(0, 0, x, y, gr);
    /* the four corners of the box: right-angled triangles that share a side with the shape */
    if(bx > .02) [[[0, 0], K[0], K[3], -1], [[x, 0], K[0], K[1], 1], [[x, y], K[2], K[1], -1], [[0, y], K[2], K[3], 1]].forEach(z => { const c = [(z[1][0] + z[2][0]) / 2, (z[1][1] + z[2][1]) / 2], T = z.slice(0, 3).map(p => turnA(p, c, z[3] * Math.PI * tn)); if(areaP(T) > 1e-6) g += D.pg(T, HVC.off, HVC.offE, 2, "", bx * (tn > .001 ? .8 : .72)); });
    if(gr > .02 && bx > .02 && tn < .999) g += `<g opacity="${(1 - tn).toFixed(2)}">${D.grid(0, 0, x, y, gr * .7)}</g>`;
    g += D.pg(K, "none", HTC.edge, 2.6); K.forEach((p, i) => lines.push(lnP(M, p, K[(i + 1) % 4]))); if(bx > .5) g += D.pg(box, "none", HVC.box, 2.2, "", bx);
    fade("gh", (L, on) => L.forEach(z => { g += D.pg(kiP({ x, y, cx:z[0], cy:z[1] }), "none", "#64748b", 2.2, "7 5", on); }));
    if(q > .02) [[0, 0, cx, cy], [cx, 0, x, cy], [cx, cy, x, y], [0, cy, cx, y]].forEach(z => { g += D.pg([[z[0], z[1]], [z[2], z[1]], [z[2], z[3]], [z[0], z[3]]], "none", HVC.offE, 3, "", q); });
    const lw = Math.max(3, u * .24); if(dg > .02){ g += D.ln([0, cy], [x, cy], HTC.base, lw, "", dg) + D.ln([cx, 0], [cx, y], HTC.ht, lw, "", dg); if(dg > .5) lines.push(lnP(M, [0, cy], [x, cy]), lnP(M, [cx, 0], [cx, y])); }
    fade("ra", (v, on) => { const l = cy < y * .5 ? 1 : -1; g += `<g opacity="${on.toFixed(2)}">${raS(M, C, [cx > x * .7 ? -1 : 1, 0], [0, l], u * .7, COL.ink)}</g>`; });
    fade("tk", (v, on) => { K.forEach((p, i) => { const e = M(p), f = M(K[(i + 1) % 4]), m = [(e[0] + f[0]) / 2, (e[1] + f[1]) / 2], l = Math.hypot(f[0] - e[0], f[1] - e[1]) || 1, d = [-(f[1] - e[1]) / l * u * .42, (f[0] - e[0]) / l * u * .42]; g += `<line x1="${f1(m[0] - d[0])}" y1="${f1(m[1] - d[1])}" x2="${f1(m[0] + d[0])}" y2="${f1(m[1] + d[1])}" stroke="${HTC.edge}" stroke-width="2.6" opacity="${on.toFixed(2)}"/>`; }); });
    g += "</g>"; sp.push(rawS("ki", g, { z:1, o:op, lines }));
    const pt = (a, c) => M([a, c]), row = (a, c, L) => L.map(k => pt(lerp(a[0], c[0], k), lerp(a[1], c[1], k)));
    const lo = Math.max(y - lb.cy * 0, 0); labS(sp, "kbw", A.bw, B.bw, t, [pt(x / 2, 0)], [0, 1], fs, HTC.base, { o:op, fix:true }); labS(sp, "kbh", A.bh, B.bh, t, [pt(x, y / 2)], [1, 0], fs, HTC.ht, { o:op, fix:true });
    labS(sp, "kxl", A.xl, B.xl, t, row([cx, cy], [x, cy], [.5, .36, .66]).concat(row([0, cy], [cx, cy], [.5, .36])), [0, cy > y * .5 ? 1 : -1], fs, HTC.base, { both:1, o:op }); labS(sp, "kyl", A.yl, B.yl, t, row([cx, cy > y * .5 ? 0 : cy], [cx, cy > y * .5 ? cy : y], [.5, .36, .64, .78, .24]), [1, 0], fs, HTC.ht, { both:1, o:op });
    const p0 = A.pl || [], p1 = B.pl || []; [[[0, cy], C, [0, -1], HTC.base], [C, [x, cy], [0, -1], HTC.base], [[cx, 0], C, [1, 0], HTC.ht], [C, [cx, y], [1, 0], HTC.ht]].forEach((z, i) => labS(sp, "kp" + i, p0[i], p1[i], t, row(z[0], z[1], [.5, .4, .6, .3, .7]), z[2], fs, z[3], { both:1, o:op }));
    const s0 = A.sl || [], s1 = B.sl || []; [[K[3], K[0], -1, 1], [K[0], K[1], 1, 1], [K[1], K[2], 1, -1], [K[2], K[3], -1, -1]].forEach((z, i) => { const e = M(z[0]), f = M(z[1]), l = Math.hypot(f[0] - e[0], f[1] - e[1]) || 1; labS(sp, "ks" + i, s0[i], s1[i], t, row(z[0], z[1], [.5, .4, .6, .3, .7]), [z[2] * Math.abs(f[1] - e[1]) / l, z[3] * Math.abs(f[0] - e[0]) / l], fs, HTC.oth, { gap:.35, o:op }); });
    midS(sp, "kmd", A.mid, B.mid, t, K.map(M), lines.slice(4), u * 1.45, op);
    if(!G.card){ G.ki = { M, inv, S, x, y }; if(t >= 1) (B.hd || []).forEach(h => { const p = M(h.p); sp.push(hdlS("kd" + h.k, p, h.c || HTC.xx, u * .58)); }); }
  }

  /* ---------------- a width × a height: shapes that turn into rectangles ---------------- */
  const wiK = Z => Z.it.map(z => z.k).join("");
  function wiL(Z, b, u){ const fs = u * 1.18, n = Z.ex.length, m = txW(Z.wl || "10 cm", fs), gp = n > 1 ? m * 1.15 + u * .9 : 0, mx = Math.min(b.w * .16, m + u * .7), mt = u * 1.75, mb = u * (Z.nm ? 3.9 : 2.3), W = Z.ex.reduce((s, e) => s + e[2] - e[0], 0), Hh = Math.max(...Z.ex.map(e => e[3] - e[1])), S = Math.min((b.w - 2 * mx - (n - 1) * gp) / W, (b.h - mt - mb) / Hh), tw = W * S + (n - 1) * gp, hh = Hh * S; let x = b.x + (b.w - tw) / 2; const cy = b.y + mt + (G.wide || G.card ? b.h - mt - mb : Math.min(hh + u, b.h - mt - mb)) / 2, y1 = cy + hh / 2, O = Z.ex.map(e => { const p = [x - e[0] * S, y1 + e[1] * S]; x += (e[2] - e[0]) * S + gp; return p; }); return { S, O }; }
  function wiS(sp, b0, A, B, t, o){
    const op = o && o.o != null ? o.o : 1; if(op < .02) return; const b1 = topT(sp, b0, A, B, t, op, "wt"), u = Math.min(G.u, b1.h / 11), la = wiL(A, b1, u), lb = A === B ? la : wiL(B, b1, u), S = Math.exp(lerp(Math.log(la.S), Math.log(lb.S), t)), fs = u * 1.18, lw = Math.max(3, u * .24), id = `w${G.W | 0}x${G.card ? 1 : 0}`; let g = `<defs><clipPath id="${id}"><rect x="${f1(b0.x)}" y="${f1(b1.y)}" width="${f1(b0.w)}" height="${f1(b1.h)}"/></clipPath></defs><g clip-path="url(#${id})">`; const lines = [], words = []; if(!G.card) G.wi = { S, it:[] };
    B.it.forEach((c, i) => {
      const a = A.it[i], n = k => lerp(+(a[k] || 0), +(c[k] || 0), t), O = [lerp(la.O[i][0], lb.O[i][0], t), lerp(la.O[i][1], lb.O[i][1], t)], M = p => [O[0] + p[0] * S, O[1] - p[1] * S], inv = z => [(z[0] - O[0]) / S, (O[1] - z[1]) / S], D = mkD(M), gr = n("gr"), row = (p, q, L) => L.map(k => M([lerp(p[0], q[0], k), lerp(p[1], q[1], k)])), fade = (k, f) => { const x = a[k], y = c[k]; if(JSON.stringify(x) === JSON.stringify(y)){ if(y) f(y, 1); } else { if(x) f(x, 1 - seg(t, 0, .4)); if(y) f(y, seg(t, .5, 1)); } }, L9 = []; if(!G.card) G.wi.it.push({ M, inv });
      const W = (key, z, ...r) => words.push(() => labS(sp, `w${key}${i}`, a[z], c[z], t, ...r));
      if(c.k === "k"){
        const x = n("x"), y = n("y"), cy = n("cy"), cx = x / 2, mv = n("mv"), dg = n("dg"), R = [[cx, 0], [x, cy], [cx, y]], go = (p, up) => { const m = up ? (cy + y) / 2 : cy / 2; return [p[0] + cx * mv, m + (p[1] - m) * Math.cos(Math.PI * mv)]; }, U = [[cx, cy], [cx, y], [0, cy]].map(p => go(p, 1)), L = [[cx, cy], [cx, 0], [0, cy]].map(p => go(p, 0));
        if(gr > .02) g += D.grid(0, 0, x, y, gr * .55); g += D.pg(R, HTC.fill, HTC.edge, 2.4) + D.pg(U, mv > .001 ? HVC.off : HTC.fill, mv > .001 ? HVC.offE : HTC.edge, 2.2) + D.pg(L, mv > .001 ? HVC.off : HTC.fill, mv > .001 ? HVC.offE : HTC.edge, 2.2);
        if(mv < .5){ const K = [[cx, 0], [x, cy], [cx, y], [0, cy]]; K.forEach((p, j) => L9.push(lnP(M, p, K[(j + 1) % 4]))); }
        if(gr > .02) g += `<g opacity="${gr.toFixed(2)}">${D.grid(cx, 0, x, y, .55)}</g>`;
        if(dg > .02){ g += D.ln([lerp(0, cx, mv), cy], [x, cy], HTC.base, lw, "", dg * (1 - mv)) + D.ln([cx, 0], [cx, y], HTC.ht, lw, "", dg); if(mv < .5) L9.push(lnP(M, [0, cy], [x, cy])); L9.push(lnP(M, [cx, 0], [cx, y])); fade("ra", (v, on) => { g += `<g opacity="${(on * (1 - mv)).toFixed(2)}">${raS(M, [cx, cy], [1, 0], [0, cy < y / 2 ? 1 : -1], u * .7, COL.ink)}</g>`; }); }
        W("xl", "xl", row([cx, cy], [x, cy], [.5, .36, .66]).concat(row([0, cy], [cx, cy], [.5])), [0, cy > y * .5 ? 1 : -1], fs, HTC.base, { both:1, o:op }); W("yl", "yl", row([cx, cy > y * .5 ? 0 : cy], [cx, cy > y * .5 ? cy : y], [.5, .36, .64, .78]), [1, 0], fs, HTC.ht, { both:1, o:op }); W("rl", "rl", [M([cx + cx / 2, 0])], [0, 1], fs, HVC.mid, { o:op }); W("hl", "hl", [M([x, y / 2])], [1, 0], fs, HTC.ht, { o:op });
        const s0 = a.sl || [], s1 = c.sl || [], K = [[cx, 0], [x, cy], [cx, y], [0, cy]]; [[K[3], K[0], -1, 1], [K[0], K[1], 1, 1], [K[1], K[2], 1, -1], [K[2], K[3], -1, -1]].forEach((z, j) => { const e = M(z[0]), f = M(z[1]), l = Math.hypot(f[0] - e[0], f[1] - e[1]) || 1; if(s0[j] || s1[j]) words.push(() => labS(sp, `ws${i}${j}`, s0[j], s1[j], t, row(z[0], z[1], [.5, .4, .6, .3, .7]), [z[2] * Math.abs(f[1] - e[1]) / l, z[3] * Math.abs(f[0] - e[0]) / l], fs, HTC.oth, { gap:.35, o:op })); });
        words.push(() => midS(sp, "wmd" + i, a.mid, c.mid, t, (mv > .5 ? [[cx, 0], [x, 0], [x, y], [cx, y]] : K).map(M), L9.slice(mv < .5 ? 4 : 0), u * 1.4, op)); words.push(() => { if(a.nm || c.nm){ const p = M([mv > .5 ? cx * 1.5 : cx, 0]); putL(sp, "wnm" + i, a.nm, c.nm, t, p[0], p[1] + u * 3.35, { fs:u * 1.15, cls:"ui", c:COL.ink, fix:true, own:true, o:op }); } });
      } else {
        const Z = { a:n("a"), b:n("b"), h:n("h"), x:n("x") }, { a:ta, b:bb, h, x } = Z, tn = n("tn"), mn = n("mn"), hh = n("hh"), P = zP(Z), dx = bb - x - ta, ML = [x / 2, h / 2], MR = [(bb + x + ta) / 2, h / 2], cut = tn > .001;
        fade("gh", (L, on) => L.forEach(z => { g += D.pg(zP({ a:z[0], b:z[1], h:z[2], x:z[3] }), "none", "#64748b", 2.2, "7 5", on); }));
        const ex = c.k === "z" ? B.ex[i] : null; if(gr > .02 && ex) g += D.grid(Math.floor(ex[0]), 0, Math.ceil(ex[2]), Math.ceil(ex[3]), gr * .5);
        if(!cut) g += D.pg(P, HTC.fill, HTC.edge, 2.4); else {
          const BL = x > 0 ? [x / 2, 0] : [0, 0], TL = x > 0 ? [x, h] : [x / 2, h], BR = dx > 0 ? [MR[0], 0] : [bb, 0], TR = dx > 0 ? [x + ta, h] : [MR[0], h], pcs = []; g += D.pg(P, "none", "#94a3b8", 1.8, "6 5", tn) + D.pg([BL, BR, MR, TR, TL, ML], HTC.fill, HTC.edge, 2.4);
          if(Math.abs(x) > 1e-6) pcs.push([x > 0 ? [[0, 0], [x / 2, 0], ML] : [[x, h], [x / 2, h], ML], ML, -1]); if(Math.abs(dx) > 1e-6) pcs.push([dx > 0 ? [[bb, 0], [MR[0], 0], MR] : [[x + ta, h], [MR[0], h], MR], MR, 1]);
          pcs.forEach(p => { g += D.pg(p[0].map(z => turnA(z, p[1], p[2] * Math.PI * tn)), HVC.off, HVC.offE, 2.2); });
        }
        if(gr > .02) g += `<g opacity="${gr.toFixed(2)}">${D.grid(Math.floor(tn > .5 ? ML[0] : Math.min(0, x)), 0, Math.ceil(tn > .5 ? MR[0] : Math.max(bb, x + ta)), h, .5)}</g>`;
        const E = tn > .5 ? [[ML[0], 0], [MR[0], 0], [MR[0], h], [ML[0], h]] : P; E.forEach((p, j) => L9.push(lnP(M, p, E[(j + 1) % E.length]))); const nE = E.length;
        fade("bs", (v, on) => { g += D.ln([0, 0], [bb, 0], HTC.base, lw * 1.3, "", on * (1 - tn)); if(ta > .01) g += D.ln([x, h], [x + ta, h], HTC.base, lw * 1.3, "", on * (1 - tn)); });
        const hx = clamp(x, 0, Math.min(bb, x + ta + 1e-9)), sd = eqN(hx, 0) && eqN(x, 0) && tn < .5; if(hh > .02){ g += D.ln([hx, 0], [hx, h * hh], HTC.ht, lw, sd ? "" : "9 5"); L9.push(lnP(M, [hx, 0], [hx, h])); g += raS(M, [hx, 0], [hx > bb * .6 ? -1 : 1, 0], [0, 1], Math.min(u * .75, h * S * .3), HTC.ht); }
        if(mn > .02){ const m = (ML[0] + MR[0]) / 2, w = (MR[0] - ML[0]) / 2 * mn; g += D.ln([m - w, h / 2], [m + w, h / 2], HVC.mid, lw * 1.2); L9.push(lnP(M, ML, MR)); if(tn < .98) [ML, MR].forEach(p => { const e = M(p); g += `<circle cx="${f1(e[0])}" cy="${f1(e[1])}" r="${f1(u * .26)}" fill="#fff" stroke="${HVC.mid}" stroke-width="2.4" opacity="${mn.toFixed(2)}"/>`; }); }
        W("bl", "bl", [M([bb / 2, 0])], [0, 1], fs, HTC.base, { o:op }); W("al", "al", [M([x + ta / 2, h])], [0, -1], fs, HTC.base, { o:op }); W("rl", "rl", [M([(ML[0] + MR[0]) / 2, 0])], [0, 1], fs, HVC.mid, { o:op });
        W("hl", "hl", row([hx, 0], [hx, h], [.28, .2, .72, .8]), [sd ? -1 : 1, 0], fs, HTC.ht, { both:sd ? 0 : 1, o:op }); W("ml", "ml", row(ML, MR, [.5, .62, .38, .74, .26]), [0, -1], fs, HVC.mid, { both:1, o:op, gap:.35 });
        { const e = M([0, 0]), f = M([x, h]), l = Math.hypot(f[0] - e[0], f[1] - e[1]) || 1; W("sl", "sl", row([0, 0], [x, h], [.5, .62, .38]), [-Math.abs(f[1] - e[1]) / l, -(x >= 0 ? 1 : -1) * Math.abs(f[0] - e[0]) / l], fs, HTC.oth, { gap:.35, o:op }); const e2 = M([bb, 0]), f2 = M([x + ta, h]), l2 = Math.hypot(f2[0] - e2[0], f2[1] - e2[1]) || 1; W("sr", "sr", row([bb, 0], [x + ta, h], [.5, .62, .38]), [Math.abs(f2[1] - e2[1]) / l2, -(dx >= 0 ? 1 : -1) * Math.abs(f2[0] - e2[0]) / l2], fs, HTC.oth, { gap:.35, o:op }); }
        words.push(() => midS(sp, "wmd" + i, a.mid, c.mid, t, E.map(M), L9.slice(nE), u * 1.4, op)); words.push(() => { if(a.nm || c.nm){ const p = M([tn > .5 ? (ML[0] + MR[0]) / 2 : bb / 2, 0]); putL(sp, "wnm" + i, a.nm, c.nm, t, p[0], p[1] + u * 3.35, { fs:u * 1.15, cls:"ui", c:COL.ink, fix:true, own:true, o:op }); } });
      }
      lines.push(...L9);
    });
    g += "</g>"; sp.push(rawS("wi", g, { z:1, o:op, lines })); words.forEach(f => f()); if(!G.card && t >= 1) (B.hd || []).forEach(h => { const p = G.wi.it[h.i || 0].M(h.p); sp.push(hdlS("wd" + h.k, p, h.c || HTC.xx, u * .58)); });
  }
  /* a small rectangle for a choice. k: pixels for 1 cm, the same for all the choices, so that they can be compared */
  const rcT = (w, h, k, lw, lh) => { const W = w * k, Hh = h * k, x = 58 - W / 2, y = 27 - Hh / 2, tx = (X, Y, v, c, a) => `<text x="${f1(X)}" y="${f1(Y)}" font-size="15" font-weight="700" fill="${c}" text-anchor="${a}" style="font-family:var(--mathFont)">${v}</text>`; return `<svg viewBox="0 0 128 74" aria-hidden="true"><rect x="${f1(x)}" y="${f1(y)}" width="${f1(W)}" height="${f1(Hh)}" fill="${HTC.fill}" stroke="${HTC.edge}" stroke-width="2"/>${tx(58, y + Hh + 16, lw, HVC.mid, "middle")}${tx(x + W + 5, y + Hh / 2 + 5, lh, HTC.ht, "start")}</svg>`; };


  /* ================= relate/cuts.js: shapes made of shapes, and cuts drawn by hand (the Stage 4 Area series) =================
     After stage.js, bits.js, steps.js, parts.js, heights.js and halves.js. A shape is a list of corners [x, y] in cm (or m), y up, in order. The scale is true.
       shapes     smP(P) corners that aren’t corners taken out · inP(P, z) inside? · sideP(P, i) · bbP(P) [x0, y0, x1, y1] · chOK(P, a, b) does the line from a to b, two places on the edge, stay inside? · splitP(P, a, b) → the two pieces
       naming     fmP(P, any) → { nm, n sides, A, ok a formula and lengths you can read, why (if not), ex "½ × 4 × 3", L:[lengths], ms:[{ p, q, v, h: a height }] what to measure }. any: a shape with diagonals that meet at a right angle counts too
                  exSum(F) the pieces as one sum · aP(nm) “a triangle”, “an …”
       cutting    candP(P) every level or upright cut from a corner · snapC(L, a, b, tol) the one a rough line means · freeC(L, a, b, near, sn) the line as it was drawn, its ends moved to the edge (to a corner when they are close, else to a whole number) → { i the piece, a, b } or { err }
       lengths    gvL(labs, p, q) is this length written on the shape already? · fnL(labs, p, q) → { v, how "7 − 4", big, oth } how to find one that isn’t (no how: it can’t be found). labs: [{ p, q }]
       coS        the picture. State: { m:"co", it:[…], ex:[x0, y0, x1, y1] room for everything in this question, … }. it: { k name, P, f colour (CUC), on 0..1, d:[dx, dy] moved, r turned (degrees) about c, t words in it (tp: where, or else a clear place is found), dash }, drawn in order, matched by k between two states
                    ln:[{ k, p, q, w words, c colour, n:[x, y] which way to put the words (else both ways are tried), sw how thick a line to draw (0: none), dash, ra, dm a dimension line with ends }] · cl:[[p, q]] cuts · bx a dashed box · gr squares, gz:[x0, y0, x1, y1] where · pt places · cv covered up · hd handles · tx lines on top · wl the widest label
       thS(it, ex, w, h)   a small one for a choice ================= */
  const CUC = { a:["#9fdcb5", "#14532d"], b:["#ddd6fe", "#6d28d9"], c:["#fde68a", "#92400e"], d:["#bae6fd", "#0369a1"], e:["#fed7aa", "#c2410c"], x:["#fdf2f8", "#be185d"], g:["#bbf7d0", "#15803d"], p:["#fde9c8", "#92400e"], w:["#ffffff", "#334155"], s:["#e2e8f0", "#475569"], n:["none", "#334155"], h:["#f5b0cb", "#9d174d"] }, CUL = ["a", "b", "c", "d", "e"], CUN = { a:"green", b:"purple", c:"yellow", d:"blue", e:"orange" };
  const EPS = 1e-6, eq2 = (p, q) => Math.abs(p[0] - q[0]) < 1e-6 && Math.abs(p[1] - q[1]) < 1e-6, crs = (a, b, c) => (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]), dsP = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1]);
  const smP = P => { let L = P.filter((p, i) => !eq2(p, P[(i + 1) % P.length])); for(let ch = true; ch && L.length > 3;){ ch = false; for(let i = 0; i < L.length; i++){ const a = L[(i + L.length - 1) % L.length], b = L[(i + 1) % L.length]; if(Math.abs(crs(a, L[i], b)) < 1e-7 * Math.max(1, dsP(a, b))){ L.splice(i, 1); ch = true; break; } } } return L; };
  const sideP = (P, i) => [P[i], P[(i + 1) % P.length]], bbP = P => { const x = P.map(p => p[0]), y = P.map(p => p[1]); return [Math.min(...x), Math.min(...y), Math.max(...x), Math.max(...y)]; };
  const nrS = (p, a, b) => { const dx = b[0] - a[0], dy = b[1] - a[1], L2 = dx * dx + dy * dy, t = L2 ? clamp(((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / L2, 0, 1) : 0, q = [a[0] + dx * t, a[1] + dy * t]; return { t, q, d:dsP(p, q) }; };
  const onE = (P, z) => { let B = null; P.forEach((p, i) => { const r = nrS(z, p, P[(i + 1) % P.length]); if(!B || r.d < B.d - 1e-9) B = Object.assign({ i }, r); }); return B; };
  const inP = (P, z) => { let c = false; for(let i = 0, j = P.length - 1; i < P.length; j = i++) if((P[i][1] > z[1]) !== (P[j][1] > z[1]) && z[0] < (P[j][0] - P[i][0]) * (z[1] - P[i][1]) / (P[j][1] - P[i][1]) + P[i][0]) c = !c; return c; };
  const chOK = (P, a, b) => { if(dsP(a, b) < 1e-3 || onE(P, a).d > 1e-5 || onE(P, b).d > 1e-5) return false; for(let k = 1; k < 40; k++){ const z = [lerp(a[0], b[0], k / 40), lerp(a[1], b[1], k / 40)]; if(!inP(P, z) || onE(P, z).d < 1e-5) return false; } return true; };
  function splitP(P, a, b){
    if(!chOK(P, a, b)) return null; const L = []; P.forEach((p, i) => { L.push(p); const q = P[(i + 1) % P.length], ad = [a, b].filter(z => !eq2(z, p) && !eq2(z, q) && nrS(z, p, q).d < 1e-5).sort((x, y) => dsP(p, x) - dsP(p, y)); L.push(...ad); });
    const i = L.findIndex(p => eq2(p, a)), j = L.findIndex(p => eq2(p, b)), run = (s, e) => { const o = []; for(let k = s; ; k = (k + 1) % L.length){ o.push(L[k]); if(k === e) break; } return o; }; return [smP(run(i, j)), smP(run(j, i))];
  }
  /* ---------------- names, and which lengths each one needs ---------------- */
  const lvl = (p, q) => Math.abs(p[1] - q[1]) < 1e-6, upr = (p, q) => Math.abs(p[0] - q[0]) < 1e-6, axS = (p, q) => lvl(p, q) || upr(p, q);
  const wdN = n => ["", "", "", "three", "four", "five", "six", "seven", "eight", "nine", "ten", "eleven", "twelve"][n] || String(n), aP = w => `${/^[aeiou]/.test(w) ? "an" : "a"} ${w}`;
  const cN = v => String(+(+v).toFixed(4));
  function fmP(P0, any){
    const P = smP(P0), n = P.length, A = areaP(P), S4 = P.map((_, i) => sideP(P, i)), cw = cwP(P), F = { P, n, A, ok:false, L:[], ms:[], ex:"", nm:`shape with ${wdN(n)} sides` };
    const foot = (z, s) => lvl(...s) ? [z[0], s[0][1]] : [s[0][0], z[1]], M = (p, q, h) => ({ p, q, v:r6(dsP(p, q)), h:h ? 1 : 0 }), done = (nm, L, ms, ex) => Object.assign(F, { nm, L, ms, ex, ok:true });
    if(n === 3){
      F.nm = "triangle"; const c = S4.map((s, i) => ({ s, i, z:P[(i + 2) % 3] })).filter(o => axS(...o.s)).sort((a, b) => { const oa = foot(a.z, a.s), ob = foot(b.z, b.s), ia = nrS(oa, ...a.s).d < 1e-6 ? 0 : 1, ib = nrS(ob, ...b.s).d < 1e-6 ? 0 : 1; return ia - ib || (lvl(...a.s) ? 0 : 1) - (lvl(...b.s) ? 0 : 1); })[0];
      if(!c){ F.why = "none of its sides is level or straight up, so you can’t read a base and a height"; return F; } const b = M(...c.s), h = M(c.z, foot(c.z, c.s), 1); return done("triangle", [b.v, h.v], [b, h], `½ × ${cN(b.v)} × ${cN(h.v)}`);
    }
    if(n === 4){
      if(P.some((_, i) => (crs(P[(i + 3) % 4], P[i], P[(i + 1) % 4]) > 0) === cw)){ F.nm = "shape with four sides"; F.why = "there is no formula for this one"; return F; }
      const pr = (a, b) => Math.abs((a[1][0] - a[0][0]) * (b[1][1] - b[0][1]) - (a[1][1] - a[0][1]) * (b[1][0] - b[0][0])) < 1e-6, p0 = pr(S4[0], S4[2]), p1 = pr(S4[1], S4[3]), rt = Math.abs((P[1][0] - P[0][0]) * (P[2][0] - P[1][0]) + (P[1][1] - P[0][1]) * (P[2][1] - P[1][1])) < 1e-6, eqS = Math.abs(dsP(...S4[0]) - dsP(...S4[1])) < 1e-6;
      if(p0 && p1){
        F.nm = rt ? eqS ? "square" : "rectangle" : "parallelogram"; if(rt && !axS(...S4[0])){ F.why = "its sides lean, so you can’t read how long they are"; return F; }
        if(rt){ const i = lvl(...S4[0]) ? 0 : 1, b = M(...S4[i]), h = M(...S4[i + 1]); return done(F.nm, [b.v, h.v], [b, h], `${cN(b.v)} × ${cN(h.v)}`); }
        const i = [0, 1].find(k => lvl(...S4[k])), j = i == null ? [0, 1].find(k => upr(...S4[k])) : i; if(j != null){ const s = S4[j], o = S4[j + 2], f = o.map(z => ({ z, q:foot(z, s) })).sort((x, y) => nrS(x.q, ...s).d - nrS(y.q, ...s).d)[0], b = M(...s), h = M(f.z, f.q, 1); return done("parallelogram", [b.v, h.v], [b, h], `${cN(b.v)} × ${cN(h.v)}`); }
      } else if(p0 || p1){
        F.nm = "trapezium"; const s = S4[p0 ? 0 : 1], o = S4[p0 ? 2 : 3]; if(axS(...s)){ const [bg, sm] = dsP(...s) >= dsP(...o) ? [s, o] : [o, s], f = sm.map(z => ({ z, q:foot(z, bg) })).sort((x, y) => nrS(x.q, ...bg).d - nrS(y.q, ...bg).d)[0], a = M(...sm), b = M(...bg), h = M(f.z, f.q, 1); return done("trapezium", [a.v, b.v, h.v], [a, b, h], `½ × (${cN(a.v)} + ${cN(b.v)}) × ${cN(h.v)}`); }
      }
      const d = [[P[0], P[2]], [P[1], P[3]]]; if(axS(...d[0]) && axS(...d[1])){ const k = [0, 1].some(i => { const m = [(d[i][0][0] + d[i][1][0]) / 2, (d[i][0][1] + d[i][1][1]) / 2]; return nrS(m, ...d[1 - i]).d < 1e-6 || Math.abs(crs(d[1 - i][0], d[1 - i][1], m)) < 1e-6; }), rh = k && S4.every(s => Math.abs(dsP(...s) - dsP(...S4[0])) < 1e-6), [x, y] = lvl(...d[0]) ? d : [d[1], d[0]], a = M(...x), b = M(...y); if(k || any) return done(rh ? "rhombus" : k ? "kite" : "shape with four sides", [a.v, b.v], [a, b], `½ × ${cN(a.v)} × ${cN(b.v)}`); }
      F.why = F.nm === "shape with four sides" ? "there is no formula for this one" : "its sides lean, so you can’t read the lengths it needs"; if(F.nm === "shape with four sides" && !p0 && !p1) F.why = "no two sides are parallel, and it isn’t a kite"; return F;
    }
    F.why = `it has ${wdN(n)} sides, and there is no formula for that`; return F;
  }
  const exSum = F => F.map(f => f.ex).join(" + ");
  /* ---------------- cuts ---------------- */
  function candP(P){
    const o = [], put = (a, b) => { if(chOK(P, a, b) && !o.some(z => eq2(z[0], a) && eq2(z[1], b) || eq2(z[0], b) && eq2(z[1], a))) o.push([a, b]); };
    P.forEach(v => [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(d => { let T = 1e9; P.forEach((p, i) => { const q = P[(i + 1) % P.length], den = d[0] * (q[1] - p[1]) - d[1] * (q[0] - p[0]); if(Math.abs(den) < 1e-9) return; const t = ((p[0] - v[0]) * (q[1] - p[1]) - (p[1] - v[1]) * (q[0] - p[0])) / den, s = ((p[0] - v[0]) * d[1] - (p[1] - v[1]) * d[0]) / den; if(t > 1e-6 && s > -1e-9 && s < 1 + 1e-9) T = Math.min(T, t); }); if(T < 1e8) put(v.slice(), [r6(v[0] + d[0] * T), r6(v[1] + d[1] * T)]); })); return o;
  }
  /* L: the pieces. a, b: where the hand started and stopped. A rough line means the closest cut that starts at a corner */
  function snapC(L, a, b, tol){ let B = null; if(dsP(a, b) < 1e-6) return { err:"short" }; L.forEach((P, i) => candP(P).forEach(c => { const mid = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], e = Math.min(Math.max(dsP(a, c[0]), dsP(b, c[1])), Math.max(dsP(a, c[1]), dsP(b, c[0]))), l = dsP(...c), far = Math.max(nrS(a, ...c).d, nrS(b, ...c).d), out = Math.max(0, dsP(a, b) - l) * .5, s = Math.min(e, far + out + Math.max(0, l - dsP(a, b)) * .4) + nrS(mid, ...c).d * .5; if(!B || s < B.s) B = { s, i, a:c[0], b:c[1] }; })); return B && B.s < tol ? B : { err:"off" }; }
  const whE = (p, s, sn) => { const [a, b] = s; if(eq2(a, b)) return a; const R = v => Math.round(v / sn) * sn, c = []; if(!upr(a, b)) c.push([0, R(p[0])], [0, R(p[0]) + sn], [0, R(p[0]) - sn]); if(!lvl(a, b)) c.push([1, R(p[1])], [1, R(p[1]) + sn], [1, R(p[1]) - sn]); let B = null; c.forEach(([k, v]) => { const t = (v - a[k]) / (b[k] - a[k]); if(t > 1e-6 && t < 1 - 1e-6){ const z = [r6(lerp(a[0], b[0], t)), r6(lerp(a[1], b[1], t))], w = [0, 1].filter(j => Math.abs(z[j] / sn - Math.round(z[j] / sn)) < 1e-6).length, d = dsP(p, z) - w * .12 * sn; if(!B || d < B.d) B = { d, z }; } }); return B ? B.z : dsP(p, a) < dsP(p, b) ? a : b; };
  function freeC(L, a, b, near, sn){
    if(dsP(a, b) < 1e-6) return { err:"short" }; const end = (P, z) => { const c = P.map(p => ({ p, d:dsP(p, z) })).sort((x, y) => x.d - y.d)[0]; if(c.d < near) return c.p; const e = onE(P, z); return whE(e.q, sideP(P, e.i), sn || 1); }; let B = null;
    L.forEach((P, i) => { const p = end(P, a), q = end(P, b), s = dsP(p, a) + dsP(q, b); if(chOK(P, p, q) && (!B || s < B.s)) B = { s, i, a:p, b:q }; }); if(B) return B;
    return { err:L.length > 1 ? "one" : "out" };
  }
  /* ---------------- lengths that are written on it, and lengths that have to be found ---------------- */
  const itv = (p, q) => lvl(p, q) ? [0, Math.min(p[0], q[0]), Math.max(p[0], q[0])] : upr(p, q) ? [1, Math.min(p[1], q[1]), Math.max(p[1], q[1])] : null;
  const gvL = (labs, p, q) => { const z = itv(p, q); return labs.some(s => { const y = itv(s.p, s.q); return z && y && y[0] === z[0] && Math.abs(y[1] - z[1]) < 1e-6 && Math.abs(y[2] - z[2]) < 1e-6 || eq2(s.p, p) && eq2(s.q, q) || eq2(s.p, q) && eq2(s.q, p); }); };
  /* the places along one direction are joined by the lengths that are written on it, so any two that are joined have a length that can be worked out: the shortest chain gives the sum. xk: [{ p, q, how, big }] lengths known another way */
  function fnL(labs, p, q, xk){
    const z = itv(p, q), v = r6(dsP(p, q)); if(!z) return { v }; const X = (xk || []).find(y => { const w = itv(y.p, y.q); return w && w[0] === z[0] && Math.abs(w[1] - z[1]) < 1e-6 && Math.abs(w[2] - z[2]) < 1e-6; }); if(X) return { v, how:X.how, big:X.big, oth:X.oth, cn:X.cn };
    const E = labs.map(s => itv(s.p, s.q)).filter(y => y && y[0] === z[0]), key = c => c.toFixed(4), Q = [[z[1], []]], seen = new Set([key(z[1])]); while(Q.length){ const [c, T] = Q.shift(); if(Math.abs(c - z[2]) < 1e-6){ if(!T.length) return { v }; const pos = T.filter(w => w > 0).sort((a, b) => b - a), neg = T.filter(w => w < 0).map(w => -w).sort((a, b) => b - a); return { v, how:pos.map(cN).join(" + ") + neg.map(w => " − " + cN(w)).join(""), big:pos[0], oth:neg.length ? neg[0] : pos[1], sub:neg.length > 0, n:T.length }; } E.forEach(y => [[y[1], y[2]], [y[2], y[1]]].forEach(([a, b]) => { if(Math.abs(a - c) < 1e-6 && !seen.has(key(b))){ seen.add(key(b)); Q.push([b, T.concat([r6(b - a)])]); } })); }
    return { v };
  }

  /* ---------------- the picture ---------------- */
  const mvP = (z, p) => { let q = p; if(z.r){ const a = z.r * Math.PI / 180, c = z.c || [0, 0], x = p[0] - c[0], y = p[1] - c[1], s = Math.sin(a), k = Math.cos(a); q = [c[0] + x * k - y * s, c[1] + x * s + y * k]; } return z.d ? [q[0] + z.d[0], q[1] + z.d[1]] : q; };
  const outN = (P, i) => { const s = bsP(P, i); return [-s.n[0], s.n[1]]; };      // which way is out, on the screen
  function coL(Z, b, u){ const fs = u * 1.12, w = txW(Z.wl || "10 cm", fs), e = Z.ex, mx = Math.min(b.w * .17, (Z.lr == null ? 1 : Z.lr) * (w + u * .5) + u * .3), mt = u * (Z.mt == null ? 1.7 : Z.mt), mb = u * (Z.mb == null ? 1.7 : Z.mb), S = Math.min((b.w - 2 * mx) / (e[2] - e[0]), (b.h - mt - mb) / (e[3] - e[1])), hh = (e[3] - e[1]) * S; return { S, x:b.x + b.w / 2 - (e[0] + e[2]) / 2 * S, y:b.y + mt + (G.wide || G.card ? b.h - mt - mb : Math.min(hh + u, b.h - mt - mb)) / 2 + (e[1] + e[3]) / 2 * S }; }
  const htch = (id, c) => `<pattern id="${id}" width="9" height="9" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="9" height="9" fill="#fff"/><path d="M0 0V9" stroke="${c}" stroke-width="3" opacity=".45"/></pattern>`;
  function coS(sp, b0, A, B, t, o){
    const op = o && o.o != null ? o.o : 1; if(op < .02) return; const b1 = topT(sp, b0, A, B, t, op, "ct"), u = Math.min(G.u, b1.h / 11), la = coL(A, b1, u), lb = A === B ? la : coL(B, b1, u), S = Math.exp(lerp(Math.log(la.S), Math.log(lb.S), t)), ox = lerp(la.x, lb.x, t), oy = lerp(la.y, lb.y, t), M = p => [ox + p[0] * S, oy - p[1] * S], inv = z => [(z[0] - ox) / S, (oy - z[1]) / S], fs = u * 1.12, D = mkD(M), id = `c${G.W | 0}x${G.card ? 1 : 0}`, lines = [], n = k => lerp(+(A[k] || 0), +(B[k] || 0), t);
    let g = `<defs><clipPath id="${id}"><rect x="${f1(b0.x)}" y="${f1(b1.y - u * .4)}" width="${f1(b0.w)}" height="${f1(b1.h + u * .4)}"/></clipPath>${htch("hx" + id, CUC.x[1])}${htch("hh" + id, CUC.h[1])}</defs><g clip-path="url(#${id})">`;
    const cv = n("cv"), fade = (k, f) => { const a = A[k], c = B[k]; if(JSON.stringify(a) === JSON.stringify(c)){ if(c) f(c, 1); } else { if(a) f(a, 1 - seg(t, 0, .45)); if(c) f(c, seg(t, .45, 1)); } };
    const ia = {}, ib = {}; (A.it || []).forEach(z => { ia[z.k] = z; }); (B.it || []).forEach(z => { ib[z.k] = z; }); const same = A === B || t >= 1, NOW = [], tw = (a, c) => a && a.P.length === c.P.length && Math.abs(areaP(a.P) - areaP(c.P)) < 1e-6;      // the same piece, on its way: anything else fades
    const mix = (a, c) => { if(a === c || t >= 1) return c; const q = Object.assign({}, c), l = k => lerp(a[k] == null ? k === "on" ? 1 : 0 : a[k], c[k] == null ? k === "on" ? 1 : 0 : c[k], t); if(a.P.length === c.P.length) q.P = c.P.map((p, i) => [lerp(a.P[i][0], p[0], t), lerp(a.P[i][1], p[1], t)]); q.on = l("on"); q.r = l("r"); q.c = c.c || a.c; const d0 = a.d || [0, 0], d1 = c.d || [0, 0]; q.d = [lerp(d0[0], d1[0], t), lerp(d0[1], d1[1], t)]; if(a.lift || c.lift) q.d[1] += Math.sin(Math.PI * t) * (c.lift || a.lift); return q; };
    if(!same) (A.it || []).forEach(z => { if(!ib[z.k] || !tw(z, ib[z.k])) NOW.push([Object.assign({}, z, { k:z.k + "~" }), (z.on == null ? 1 : z.on) * (1 - seg(t, .35, 1)), z]); });
    (B.it || []).forEach(z => { const a = ia[z.k]; if(tw(a, z)) NOW.push([mix(a, z), null, a]); else NOW.push([z, (z.on == null ? 1 : z.on) * (same ? 1 : seg(t, 0, .7)), null]); });
    const pc = NOW.map(([z, on, a]) => ({ z, on:on == null ? z.on == null ? 1 : z.on : on, a, Q:z.P.map(p => mvP(z, p)) }));
    const fillOf = f => f === "x" ? `url(#hx${id})` : f === "h" ? `url(#hh${id})` : CUC[f][0], gz = B.gz || A.gz || B.ex, gr = n("gr");
    if(gr > .02 && !(B.gu || 0)) g += D.grid(gz[0], gz[1], gz[2], gz[3], gr * .55);
    pc.forEach(x => { if(x.on < .02 || cv > .98) return; const f = x.z.f || "a", a = x.a && !same && x.a.f !== f ? x.a.f || "a" : null; if(a) g += D.pg(x.Q, fillOf(a), CUC[a][1], 2.4, "", x.on * (1 - cv)); g += D.pg(x.Q, fillOf(f), CUC[f][1], x.z.sw || 2.4, x.z.dash ? "7 5" : "", x.on * (1 - cv) * (a ? t : 1)); x.Q.forEach((p, i) => { if(x.on > .5) lines.push(lnP(M, p, x.Q[(i + 1) % x.Q.length])); }); });
    if(gr > .02 && B.gt) pc.forEach(x => { if(x.on > .5 && x.z.f !== "x"){ const q = bbP(x.Q); g += `<clipPath id="g${id}${esc(String(x.z.k))}"><polygon points="${ptL(x.Q.map(M))}"/></clipPath><g clip-path="url(#g${id}${esc(String(x.z.k))})">${D.grid(Math.floor(q[0]), Math.floor(q[1]), Math.ceil(q[2]), Math.ceil(q[3]), gr * (1 - cv) * .8)}</g>`; } });
    fade("bx", (P, on) => { g += D.pg(P, "none", CUC.x[1], 2.6, "9 6", on * (1 - cv)); P.forEach((p, i) => lines.push(lnP(M, p, P[(i + 1) % P.length]))); });
    fade("cl", (L, on) => L.forEach(z => { g += D.ln(z[0], z[1], "#fff", Math.max(5, u * .36), "", on * (1 - cv)) + D.ln(z[0], z[1], HVC.mid, Math.max(3, u * .2), "9 6", on * (1 - cv)); lines.push(lnP(M, z[0], z[1])); }));
    const na = {}, nb = {}; (A.ln || []).forEach(z => { na[z.k] = z; }); (B.ln || []).forEach(z => { nb[z.k] = z; }); const LL = []; if(!same) (A.ln || []).forEach(z => { if(!nb[z.k]) LL.push([z, z, null, 1 - seg(t, 0, .45)]); }); (B.ln || []).forEach(z => { const a = na[z.k]; LL.push([z, a || null, z, a ? 1 : same ? 1 : seg(t, .45, 1)]); });
    LL.forEach(L => { const [z, a, c, on] = L, y = a && c && a !== c && t < 1 ? { p:[lerp(a.p[0], c.p[0], t), lerp(a.p[1], c.p[1], t)], q:[lerp(a.q[0], c.q[0], t), lerp(a.q[1], c.q[1], t)] } : z; L.push(y); const s = z.sw == null ? 0 : z.sw, col = z.c || HTC.oth; if(s) g += D.ln(y.p, y.q, col, Math.max(2.6, u * s), z.dash ? "8 5" : "", on * (1 - cv)); if(z.dm){ const e = M(y.p), f = M(y.q), l = Math.hypot(f[0] - e[0], f[1] - e[1]) || 1, d = [-(f[1] - e[1]) / l * u * .38, (f[0] - e[0]) / l * u * .38]; g += `<path d="M${f1(e[0] - d[0])} ${f1(e[1] - d[1])}L${f1(e[0] + d[0])} ${f1(e[1] + d[1])}M${f1(e[0])} ${f1(e[1])}L${f1(f[0])} ${f1(f[1])}M${f1(f[0] - d[0])} ${f1(f[1] - d[1])}L${f1(f[0] + d[0])} ${f1(f[1] + d[1])}" stroke="${col}" stroke-width="1.8" fill="none" opacity="${(on * (1 - cv)).toFixed(2)}"/>`; lines.push(lnP(M, y.p, y.q)); } else if(s) lines.push(lnP(M, y.p, y.q)); if(z.ra){ const q = z.q, d = z.ra; g += `<g opacity="${(on * (1 - cv)).toFixed(2)}">${raS(M, q, d[0], d[1], Math.min(u * .7, dsP(z.p, z.q) * S * .3), col)}</g>`; } });
    fade("pt", (L, on) => L.forEach(z => { const e = M(z); g += `<circle cx="${f1(e[0])}" cy="${f1(e[1])}" r="${f1(u * .3)}" fill="#fff" stroke="${HVC.mid}" stroke-width="2.6" opacity="${(on * (1 - cv)).toFixed(2)}"/>`; }));
    if(cv > .02){ const e = B.ex, p = M([e[0], e[3]]), w = (e[2] - e[0]) * S, h = (e[3] - e[1]) * S; g += `<g opacity="${cv.toFixed(2)}"><rect x="${f1(p[0])}" y="${f1(p[1])}" width="${f1(w)}" height="${f1(h)}" rx="${f1(u)}" fill="#ede9fe" stroke="${HVC.mid}" stroke-width="2.6"/><g transform="translate(${f1(p[0] + w / 2)} ${f1(p[1] + h / 2)}) scale(${(u * .17).toFixed(2)})"><path d="M-17 0Q0 -15 17 0Q0 15 -17 0Z" fill="#fff" stroke="${HVC.mid}" stroke-width="2"/><circle r="5.500" fill="${HVC.mid}"/></g></g>`; }
    g += "</g>"; sp.push(rawS("co", g, { z:1, o:op, lines }));
    LL.forEach(([z, a, c, on, y]) => { const w0 = a ? a.w : null, w1 = c ? c.w : null; if(!w0 && !w1) return; const N = z.n, e = M(y.p), f = M(y.q), l = Math.hypot(f[0] - e[0], f[1] - e[1]) || 1, nn = N || [Math.abs(f[1] - e[1]) / l, -Math.abs(f[0] - e[0]) / l]; labS(sp, "cl" + z.k, c ? a ? w0 : w1 : w0, c ? w1 : w0, t, (z.at || [.5, .4, .6, .3, .7, .2, .8]).map(k => M([lerp(y.p[0], y.q[0], k), lerp(y.p[1], y.q[1], k)])), nn, fs * (z.fs || 1), z.c || HTC.oth, { both:N ? 0 : 1, o:op * on * (1 - cv), gap:z.gap == null ? .42 : z.gap }); });
    pc.forEach(x => { const w = x.z.t; if(!(w || x.a && x.a.t) || x.on < .3) return; if(x.z.tp){ const p = M(x.z.tp); putL(sp, "cm" + x.z.k, x.a ? x.a.t : w, w, t, p[0], p[1] + u * .42, { fs:u * 1.2, c:CUC[x.z.f || "a"][1], bg:"rgba(255,255,255,.9)", fix:true, own:true, o:op * x.on * (1 - cv) }); } else midS(sp, "cm" + x.z.k, x.a ? x.a.t : w, w, t, x.Q.map(M), lines, u * 1.25, op * x.on * (1 - cv), CUC[x.z.f || "a"][1]); });
    if(!G.card){ G.co = { M, inv, S }; if(t >= 1) (B.hd || []).forEach(h => { const p = M(h.p); sp.push(hdlS("cd" + h.k, p, h.c || HTC.xx, u * .58)); }); }
  }
  /* a small picture for a choice */
  function thS(it, ex, w, h, o){ o = o || {}; const k = Math.min((w - 6) / (ex[2] - ex[0]), (h - 6) / (ex[3] - ex[1])), X = p => [(w - (ex[2] - ex[0]) * k) / 2 + (p[0] - ex[0]) * k, h - (h - (ex[3] - ex[1]) * k) / 2 - (p[1] - ex[1]) * k], pg = (P, f, s, d) => `<polygon points="${ptL(P.map(X))}" fill="${f}" stroke="${s}" stroke-width="2" stroke-linejoin="round"${d ? ` stroke-dasharray="5 4"` : ""}/>`; return `<svg viewBox="0 0 ${w} ${h}" aria-hidden="true">${it.map(z => pg(z.P, CUC[z.f][0], CUC[z.f][1], z.dash)).join("")}</svg>`; }


  /* =====================================================================
     WORDS AND SMALL PARTS
     ===================================================================== */
  const near = (a, b) => Math.abs(a - b) < 1e-6 * Math.max(1, Math.abs(a)), up1 = z => z.charAt(0).toUpperCase() + z.slice(1), jcp = z => JSON.parse(JSON.stringify(z)), hyp = Math.hypot;
  const hsh = s => { let h = 7; for(const c of String(s)) h = (h * 31 + c.charCodeAt(0)) >>> 0; return h; };
  const N2 = v => N(+(+v).toFixed(2)), N = v => { const s = String(+(+v).toFixed(4)), [a, b] = s.replace("-", "").split("."), q = a.length > 4 ? a.replace(/\B(?=(\d{3})+$)/g, "\u202F") : a; return (s[0] === "-" ? "\u2212" : "") + q + (b ? "." + b : ""); };
  const exN = v => Math.abs(v * 100 - Math.round(v * 100)) < 1e-6, eqW = v => exN(v) ? "=" : "≈";
  let UL_ = "cm"; const cm = v => `${N(v)}\u00a0${UL_}`, cm2 = v => `${N(v)}\u00a0${UL_}²`, $$ = v => { const c = Math.round(v * 100); return "$" + (c % 100 ? (c / 100).toFixed(2) : N(c / 100)); };
  /* a short sum stays on one line, and a number stays beside its unit */
  const nwS = h => String(h).split(/(<[^>]*>)/).map(z => z[0] === "<" ? z : z.replace(/[\d½$][\d\u202F.]*(?: [+\u2212×÷=≈] [\d?$][\d\u202F.]*)+/g, m => m.length < 24 ? `<span class="nw0">${m}</span>` : m)).join("");
  const NU = z => typeof z === "string" ? z.replace(/(\d) (cm|m)(?=²|\b)/g, "$1\u00a0$2") : z;
  /* a long sum breaks before a + or a −, and never inside brackets */
  const EL = t => { let d = 0, o = "", c = "<span class=\"nw0\">"; const s = String(t); for(let i = 0; i < s.length; i++){ const h = s[i]; if(h === "(") d++; if(h === ")") d--; if(h === " " && !d && (/[+−=]/.test(s[i + 1]) && s[i + 2] === " " || s[i - 1] === ")")){ o += c + "</span> "; c = "<span class=\"nw0\">"; } else c += h; } return `<span class="eqn eqE">${o}${c}</span></span>`; };
  const WH = (w, h) => `${N(w)} × ${N(h)}`, HB = (b, h) => `½ × ${N(b)} × ${N(h)}`, FT = (a, b, h) => `½ × (${N(a)} + ${N(b)}) × ${N(h)}`;

  /* =====================================================================
     THE SHAPES. Corners in order from the bottom left, going round to the right. Every area is worked out from the corners
       lab: the sides whose lengths are written on it · dm: lengths written beside it, [p, q] · xk: lengths you can find another way, [p, q, how, the whole] · T: ways to cut it, each one a list of cuts, the first is the one we show
     ===================================================================== */
  const elP = (W, H, w, h, f) => { const L = [[0, 0], [W, 0], [W, H - h], [W - w, H - h], [W - w, H], [0, H]], x = p => f & 1 ? W - p[0] : p[0], y = p => f & 2 ? H - p[1] : p[1], Q = L.map(p => [x(p), y(p)]); return f === 1 || f === 2 ? Q.reverse() : Q; };
  const CS = {
    c1:[ { P:[[0, 0], [8, 0], [8, 3], [3, 3], [3, 7], [0, 7]], lab:[0, 1, 4, 5], T:[[[[0, 3], [3, 3]]], [[[3, 0], [3, 3]]]] },
      { P:[[3, 0], [6, 0], [6, 4], [9, 4], [9, 6], [0, 6], [0, 4], [3, 4]], lab:[0, 3, 4, 6], dm:[[[-1.8, 0], [-1.8, 6]]], T:[[[[3, 4], [6, 4]]], [[[3, 4], [3, 6]], [[6, 4], [6, 6]]]] },
      { P:[[0, 0], [9, 0], [9, 6], [5, 6], [5, 2], [0, 2]], lab:[0, 1, 2, 5], T:[[[[5, 2], [9, 2]]], [[[5, 0], [5, 2]]]] },
      { P:[[4, 0], [7, 0], [7, 7], [0, 7], [0, 5], [4, 5]], lab:[0, 1, 2, 3], T:[[[[4, 5], [7, 5]]], [[[4, 5], [4, 7]]]] },
      { P:[[0, 0], [6, 0], [6, 4], [10, 4], [10, 7], [0, 7]], lab:[0, 3, 4, 5], T:[[[[0, 4], [6, 4]]], [[[6, 4], [6, 7]]]] },
      { P:[[0, 0], [5, 0], [5, 3], [8, 3], [8, 6], [3, 6], [3, 3], [0, 3]], lab:[0, 4, 7], dm:[[[9.9, 0], [9.9, 6]], [[0, 8.7], [8, 8.7]]], T:[[[[3, 3], [5, 3]]], [[[3, 0], [3, 3]], [[5, 3], [5, 6]]]] } ],
    c2:[ { P:[[0, 0], [8, 0], [8, 4], [4, 7], [0, 4]], lab:[0, 1, 2], dm:[[[-1.9, 0], [-1.9, 7]]], xk:[[[0, 0], [4, 0], "8 ÷ 2", 8], [[4, 0], [8, 0], "8 ÷ 2", 8]], T:[[[[0, 4], [8, 4]]], [[[4, 0], [4, 7]]]] },
      { P:[[0, 0], [6, 0], [10, 3], [6, 6], [0, 6]], lab:[0, 1, 4], dm:[[[0, 7.1], [10, 7.1]]], xk:[[[0, 0], [0, 3], "6 ÷ 2", 6], [[0, 3], [0, 6], "6 ÷ 2", 6]], T:[[[[6, 0], [6, 6]]], [[[0, 3], [10, 3]]]] },
      { P:[[0, 0], [9, 0], [9, 4], [6, 8], [0, 8]], lab:[0, 1, 2, 3, 4], T:[[[[6, 0], [6, 8]]], [[[0, 4], [9, 4]]]] },
      { P:[[0, 0], [5, 0], [9, 4], [9, 7], [0, 7]], lab:[0, 2, 3, 4], T:[[[[0, 4], [9, 4]]], [[[5, 0], [5, 7]]]] },
      { P:[[0, 0], [5, 0], [5, 3], [8, 7], [3, 7], [0, 3]], lab:[0, 1, 2, 3], dm:[[[-1.9, 0], [-1.9, 7]], [[0, 9.9], [8, 9.9]]], T:[[[[0, 3], [5, 3]]], [[[3, 0], [3, 7]], [[5, 3], [5, 7]]]] },
      { P:[[0, 0], [12, 0], [12, 5], [8, 8], [0, 8]], lab:[0, 1, 2, 3, 4], T:[[[[8, 0], [8, 8]]], [[[0, 5], [12, 5]]]] } ],
    c3:[ { P:[[4, 0], [8, 5], [4, 8], [0, 8], [0, 5]], T:[[[[0, 5], [4, 8]]], [[[0, 5], [8, 5]]]] },
      { P:[[0, 0], [8, 0], [10, 4], [4, 7], [0, 4]], T:[[[[0, 4], [10, 4]]], [[[4, 0], [4, 7]], [[4, 4], [10, 4]]]] },
      { P:[[3, 0], [9, 0], [6, 4], [3, 8], [0, 4]], T:[[[[3, 0], [6, 4]]], [[[0, 4], [6, 4]]]] },
      { P:[[0, 0], [7, 0], [10, 4], [7, 8], [0, 8]], T:[[[[7, 0], [7, 8]]], [[[0, 4], [10, 4]]]] },
      { P:[[0, 0], [6, 0], [9, 6], [0, 4]], T:[[[[0, 4], [8, 4]]], [[[6, 0], [0, 4]], [[0, 4], [8, 4]]]] },
      { P:[[0, 0], [3, 2], [6, 0], [10, 3], [6, 6], [3, 4], [0, 6]], T:[[[[3, 2], [3, 4]], [[6, 0], [6, 6]]], [[[3, 2], [3, 4]], [[6, 0], [6, 6]], [[6, 3], [10, 3]]]] },
      { P:[[2, 0], [8, 0], [10, 3], [5, 3], [5, 9], [1, 3], [0, 3]], T:[[[[1, 3], [5, 3]]], [[[1, 3], [5, 3]], [[2, 0], [2, 3]], [[8, 0], [8, 3]]]] } ],
    c4:[ { P:[[6, 0], [10, 3], [4, 8], [0, 3]], T:[[[[0, 3], [10, 3]]]] }, { P:[[3, 0], [8, 4], [3, 10], [0, 6]], T:[[[[3, 0], [3, 10]]]] }, { P:[[3, 0], [9, 4], [7, 8], [0, 4]], T:[[[[0, 4], [9, 4]]]] }, { P:[[7, 0], [12, 2], [5, 7], [0, 2]], T:[[[[0, 2], [12, 2]]]] }, { P:[[5, 0], [9, 6], [5, 8], [0, 3]], T:[[[[5, 0], [5, 8]]]] }, { P:[[2, 0], [11, 5], [6, 9], [0, 5]], T:[[[[0, 5], [11, 5]]]] } ],
    s3:[ { P:[[0, 0], [8, 0], [5, 4], [0, 4]], T:[[[[5, 0], [5, 4]]], [[[8, 0], [0, 4]]]] }, { P:[[0, 0], [6, 0], [6, 4], [3, 7], [0, 4]], T:[[[[0, 4], [6, 4]]], [[[3, 0], [3, 7]]]] }, { P:[[0, 0], [6, 0], [9, 3], [6, 6], [0, 6]], T:[[[[6, 0], [6, 6]]], [[[0, 3], [9, 3]]]] },
      { P:[[0, 0], [10, 0], [7, 4], [2, 4]], T:[[[[2, 0], [2, 4]], [[7, 0], [7, 4]]], [[[0, 0], [7, 4]]]] }, { P:[[0, 0], [9, 0], [9, 5], [6, 8], [0, 8]], T:[[[[6, 0], [6, 8]]], [[[0, 5], [9, 5]]]] }, { P:[[0, 0], [7, 0], [7, 3], [4, 7], [0, 3]], T:[[[[0, 3], [7, 3]]], [[[4, 0], [4, 7]]]] } ] };

  /* =====================================================================
     THE QUESTIONS
     1  { k:"s1", W, H, w, h, f } an L, joined · { k:"s2", t:"L" or "U", … } take a piece from its box · { k:"s3", P, T } here is the sum: draw the cut · { k:"s4", W, H, x0, x1, y0, y1 } two bars that cross, counted twice
     2  { k:"c1" … "c4", P, lab, dm, xk, T } draw your own cut
     3  { k:"m1", w, h, a, b, c, d, t } a bump and a gap · { k:"m2", w, h, d } an arrow · { k:"m3", W, H, p, x, e, r, y } paths across a lawn · { k:"m4", s, j } a card turned about the centre of another
     4  { k:"gh", W, h, T, s } a house front · { k:"gw", W, h, T, dr, wn } take away the door and window · { k:"gp", n, b, d, e, c } parking bays · { k:"gk", W, H, x, y, c } a kite on a banner · { k:"gl", a, b, h, hs, dr, c } a block of land · { k:"gb", L, W, b, c, v } a path round a pool
     ===================================================================== */
  const BANK = {
    s1:[[8, 6, 5, 4, 0], [7, 6, 4, 3, 1], [9, 5, 6, 3, 0], [6, 7, 3, 5, 2], [8, 7, 5, 4, 3], [10, 6, 6, 4, 1], [9, 7, 5, 5, 2], [7, 8, 3, 6, 0]],
    s2:[["L", 9, 7, 4, 3, 0], ["U", 9, 6, 3, 4, 4], ["L", 10, 6, 3, 4, 1], ["U", 10, 7, 4, 3, 5], ["L", 8, 9, 5, 4, 2], ["U", 11, 5, 3, 5, 3]],
    s4:[[8, 6, 0, 3, 0, 2], [9, 9, 3, 6, 4, 6], [10, 7, 4, 6, 4, 7], [9, 8, 0, 4, 0, 3], [10, 8, 3, 6, 2, 4], [8, 7, 2, 5, 5, 7], [12, 9, 5, 7, 3, 6]],
    m1:[[8, 5, 1, 4, 3, 2, "t"], [7, 6, 1, 5, 2, 3, "t"], [9, 4, 1, 3, 2, 1, "r"], [10, 6, 2, 5, 3, 2, "t"], [6, 7, 2, 5, 4, 2, "r"], [8, 6, 0, 4, 2, 3, "t"]],
    m2:[[9, 6, 4], [7, 8, 3], [10, 6, 4], [12, 8, 3], [8, 10, 12], [11, 6, 4], [14, 10, 12]],
    m3:[[20, 12, 2, 7, 4, 0, 0], [18, 10, 3, 5, 5, 0, 0], [16, 12, 2, 6, 4, 2, 5], [24, 14, 2, 9, 5, 2, 6], [20, 15, 3, 6, 4, 3, 5], [15, 10, 1, 6, 3, 1, 4]],
    m4:[[8, 1], [12, 2], [8, 2], [20, 5], [16, 3], [12, 3]],
    gh:[[6, 3, 7, 5], [8, 4, 7, 5], [16, 5, 11, 10], [12, 5, 9.5, 7.5], [24, 4, 9, 13]],
    gw:[[8, 4, 7, [1, 1, 2], [[4, 1, 3, 2]]], [10, 4, 6, [2, 1, 2], [[5, 1, 3, 2]]], [12, 4, 7, [1, 2, 3], [[5, 1, 2, 2], [9, 1, 2, 2]]], [9, 3, 7, [1, 1, 2], [[4, 1, 4, 1]]]],
    gp:[[4, 3, 6, 2.5, 12], [5, 3, 6, 4.5, 8], [6, 3, 5.2, 3.9, 10], [3, 4, 6, 2.5, 9], [8, 3, 6, 4.5, 15]],
    gk:[[4, 3, 2, 3, 8], [5, 3, 4, 2, 12], [6, 4, 3, 4, 9], [3, 2, 2, 1, 15], [5, 4, 3, 4, 7]],
    gl:[[20, 30, 24, [3, 10, 10, 9], [12, 4, 3, 10], 12], [16, 24, 20, [2, 8, 9, 8], [10, 3, 2, 8], 9], [18, 28, 25, [4, 11, 9, 10], [11, 4, 2, 11], 11]],
    gb:[[8, 4, 1, 3, 95], [10, 5, 2, 4, 120], [12, 6, 1, 4, 80], [7, 4, 2, 5, 150], [9, 3, 1, 2, 60]] };
  const jS = (k, z) => Object.assign({ k }, jcp(z));
  const MKQ = { s1:z => ({ k:"s1", W:z[0], H:z[1], w:z[2], h:z[3], f:z[4] }), s2:z => z[0] === "L" ? { k:"s2", t:"L", W:z[1], H:z[2], w:z[3], h:z[4], f:z[5] } : { k:"s2", t:"U", W:z[1], H:z[2], x:z[3], w:z[4], h:z[5] }, s3:z => jS("s3", z), s4:z => ({ k:"s4", W:z[0], H:z[1], x0:z[2], x1:z[3], y0:z[4], y1:z[5] }),
    c1:z => jS("c1", z), c2:z => jS("c2", z), c3:z => jS("c3", z), c4:z => jS("c4", z), m1:z => ({ k:"m1", w:z[0], h:z[1], a:z[2], b:z[3], c:z[4], d:z[5], t:z[6] }), m2:z => ({ k:"m2", w:z[0], h:z[1], d:z[2] }), m3:z => ({ k:"m3", W:z[0], H:z[1], p:z[2], x:z[3], e:z[4], r:z[5], y:z[6] }), m4:z => ({ k:"m4", s:z[0], j:z[1] }),
    gh:z => ({ k:"gh", W:z[0], h:z[1], T:z[2], s:z[3] }), gw:z => ({ k:"gw", W:z[0], h:z[1], T:z[2], dr:z[3].slice(), wn:jcp(z[4]) }), gp:z => ({ k:"gp", n:z[0], b:z[1], d:z[2], e:z[3], c:z[4] }), gk:z => ({ k:"gk", W:z[0], H:z[1], x:z[2], y:z[3], c:z[4] }), gl:z => ({ k:"gl", a:z[0], b:z[1], h:z[2], hs:z[3].slice(), dr:z[4].slice(), c:z[5] }), gb:z => ({ k:"gb", L:z[0], W:z[1], b:z[2], c:z[3], v:z[4] }) };
  const LS = k => CS[k] || BANK[k], from = k => MKQ[k](pick(LS(k)));
  const MIX = { 1:{ sweet:["s1"], mild:["s2"], med:["s3"], spicy:["s4"] }, 2:{ sweet:["c1"], mild:["c2"], med:["c3"], spicy:["c4"] }, 3:{ sweet:["m1"], mild:["m2"], med:["m3"], spicy:["m4"] }, 4:{ sweet:["gh"], mild:["gw"], med:["gp", "gk"], spicy:["gl", "gb"] } };
  const LEVS = ["sweet", "mild", "med", "spicy"];
  function makeQ(tab, set){ const l = set.lev === "mix" ? pick(LEVS) : set.lev, q = from(pick(MIX[tab][l])); q.tab = tab; q.l = l; return q; }
  const FIRST = {}; TABS.forEach(t => { FIRST[t] = {}; LEVS.forEach(l => { const k = MIX[t][l][0]; FIRST[t][l] = MKQ[k](LS(k)[0]); }); });
  const OPEN = { 1:"sweet", 2:"sweet", 3:"sweet", 4:"sweet" }, DEFQ = {}; TABS.forEach(t => { DEFQ[t] = () => { const l = S.set.lev === "mix" ? OPEN[t] : S.set.lev; return Object.assign(jcp(FIRST[t][l]), { tab:t, l }); }; });
  const qSig = q => JSON.stringify(Object.assign({}, q, { l:0, own:0 })), okQ = () => ({ ok:true });
  const outcomeOf = () => ["MA4-ARE-C-01", "Applies knowledge of area and composite area involving triangles, quadrilaterals and circles to solve problems"];
  const isG = q => q.k[0] === "g" || q.k === "m3", cutsOf = (P, C) => { let L = [smP(P)]; C.forEach(c => { for(let i = 0; i < L.length; i++){ const s = splitP(L[i], c[0], c[1]); if(s){ L.splice(i, 1, ...s); return; } } }); return L; };
  const rcP = (x, y, w, h) => [[x, y], [x + w, y], [x + w, y + h], [x, y + h]], byP = (a, b) => { const p = bbP(a), q = bbP(b); return p[1] - q[1] || p[0] - q[0]; }, ways = (P, T) => T.map(C => cutsOf(P, C).sort(byP));
  /* the same sum in another order is the same sum: 4 × 3 is 3 × 4 */
  const sgF = f => f.nm === "triangle" ? "t" + f.L.slice().sort((a, b) => a - b) : f.nm === "trapezium" ? "z" + f.L.slice(0, 2).sort((a, b) => a - b) + ";" + f.L[2] : /kite|rhombus|four/.test(f.nm) ? "t" + f.L.slice().sort((a, b) => a - b) : "r" + f.L.slice().sort((a, b) => a - b), sgL = L => L.map(P => sgF(fmP(P, true))).sort().join("|");
  /* what a question comes to: every picture, answer and check uses these */
  function derive(q){
    const R = {}; UL_ = isG(q) ? "m" : "cm";
    switch(q.k){
      case "s1": { const P = R.P = elP(q.W, q.H, q.w, q.h, q.f), v = P.find((p, i) => (crs(P[(i + 5) % 6], p, P[(i + 1) % 6]) > 0) === cwP(P)), fx = q.f & 1, fy = q.f & 2; R.v = v; const X = [v, [fx ? q.W : 0, v[1]]], Y = [v, [v[0], fy ? q.H : 0]]; R.W3 = ways(P, [[X], [Y], [X, Y]]); R.A = q.W * q.H - q.w * q.h; R.F = R.W3.map(L => L.map(z => fmP(z))); break; }
      case "s2": { if(q.t === "L"){ const s = derive(Object.assign({}, q, { k:"s1" })); R.P = s.P; R.W3 = [s.W3[0], s.W3[1]]; const fx = q.f & 1, fy = q.f & 2; R.X = rcP(fx ? 0 : q.W - q.w, fy ? 0 : q.H - q.h, q.w, q.h); } else { const b = q.H - q.h, x1 = q.x + q.w; R.P = [[0, 0], [q.W, 0], [q.W, q.H], [x1, q.H], [x1, b], [q.x, b], [q.x, q.H], [0, q.H]]; R.X = rcP(q.x, b, q.w, q.h); R.W3 = ways(R.P, [[[[q.x, b], [0, b]], [[x1, b], [q.W, b]]], [[[q.x, 0], [q.x, b]], [[x1, 0], [x1, b]]]]); } R.A = q.W * q.H - q.w * q.h; R.F = R.W3.map(L => L.map(z => fmP(z))); break; }
      case "s3": case "c1": case "c2": case "c3": case "c4": R.P = q.P; R.A = areaP(q.P); R.W = ways(q.P, q.T); R.F = R.W.map(L => L.map(z => fmP(z, q.k === "c4"))); R.bb = bbP(q.P); break;
      case "s4": R.a = rcP(0, q.y0, q.W, q.y1 - q.y0); R.b = rcP(q.x0, 0, q.x1 - q.x0, q.H); R.o = rcP(q.x0, q.y0, q.x1 - q.x0, q.y1 - q.y0); R.ha = q.y1 - q.y0; R.wb = q.x1 - q.x0; R.S = q.W * R.ha + R.wb * q.H; R.O = R.ha * R.wb; R.A = R.S - R.O; { const { W, H, x0, x1, y0, y1 } = q; R.P = smP([[x0, 0], [x1, 0], [x1, y0], [W, y0], [W, y1], [x1, y1], [x1, H], [x0, H], [x0, y1], [0, y1], [0, y0], [x0, y0]]); } break;
      case "m1": { const { w, h, a, b, c, d, t } = q, bp = x => t === "t" ? [[x, a], [x + d, c], [x, b]] : [[x, a], [x + d, a], [x + d, b], [x, b]]; R.pc = bp(w); R.gp = bp(0); R.bd = smP([[0, 0], [w, 0], [w, h], [0, h]].concat(bp(0).slice().reverse())); R.P = smP([[0, 0], [w, 0]].concat(bp(w), [[w, h], [0, h]], bp(0).slice().reverse())); R.A = w * h; break; }
      case "m2": { const { w, h, d } = q; R.pc = [[w, 0], [w + d, h / 2], [w, h]]; R.gp = [[0, 0], [d, h / 2], [0, h]]; R.bd = [[0, 0], [w, 0], [w, h], [0, h], [d, h / 2]]; R.P = [[0, 0], [w, 0], [w + d, h / 2], [w, h], [0, h], [d, h / 2]]; R.s = hyp(d, h / 2); R.A = w * h; break; }
      case "m3": { const { W, H, p, x, e, r, y } = q, at = v => x + e * v / H, y1 = r ? y : H, y2 = r ? y + r : H, L = (a, b) => [[0, a], [at(a), a], [at(b), b], [0, b]], Rr = (a, b) => [[at(a) + p, a], [W, a], [W, b], [at(b) + p, b]]; R.pc = r ? [L(0, y1), Rr(0, y1), L(y2, H), Rr(y2, H)] : [L(0, H), Rr(0, H)]; R.w = W - p; R.h = H - r; R.A = R.w * R.h; R.pa = [[x, 0], [x + p, 0], [x + e + p, H], [x + e, H]]; R.wa = W * H - p * H - W * r; break; }
      case "m4": R.A = q.s * q.s / 4; R.m = q.s / 2; R.th = Math.atan2(q.j, R.m) * 180 / Math.PI; R.tr = R.m * q.j / 2; break;
      case "gh": R.r = q.T - q.h; R.wl = q.W * q.h; R.ro = q.W * R.r / 2; R.A = R.wl + R.ro; R.P = [[0, 0], [q.W, 0], [q.W, q.h], [q.W / 2, q.T], [0, q.h]]; break;
      case "gw": R.r = q.T - q.h; R.wl = q.W * q.h; R.ro = q.W * R.r / 2; R.fr = R.wl + R.ro; R.da = q.dr[1] * q.dr[2]; R.wa = q.wn.map(z => z[2] * z[3]); R.ho = R.da + R.wa.reduce((a, b) => a + b, 0); R.A = R.fr - R.ho; R.P = [[0, 0], [q.W, 0], [q.W, q.h], [q.W / 2, q.T], [0, q.h]]; break;
      case "gp": R.one = q.b * q.d; R.A = q.n * R.one; R.co = R.A * q.c; R.sl = hyp(q.e, q.d); R.W = q.n * q.b + q.e; R.tr = q.e * q.d; R.bay = [...Array(q.n).keys()].map(i => [[i * q.b, 0], [(i + 1) * q.b, 0], [(i + 1) * q.b + q.e, q.d], [i * q.b + q.e, q.d]]); R.T1 = [[0, 0], [q.e, q.d], [0, q.d]]; R.T2 = [[q.n * q.b, 0], [R.W, 0], [R.W, q.d]]; break;
      case "gk": R.bx = q.W * q.H; R.ka = q.x * q.y / 2; R.A = R.bx - R.ka; R.co = R.A * q.c; { const x = (q.W - q.x) / 2, y = (q.H - q.y) / 2, cy = q.y * .64; R.K = [[x + q.x / 2, y], [x + q.x, y + cy], [x + q.x / 2, y + q.y], [x, y + cy]]; } break;
      case "gl": { const { a, b, h, hs, dr } = q; R.P = [[0, 0], [b, 0], [a, h], [0, h]]; R.bk = (a + b) / 2 * h; R.H = rcP(...hs); R.D = [[dr[0], 0], [dr[0] + dr[1], 0], [dr[0] + dr[1] - dr[2], dr[3]], [dr[0] - dr[2], dr[3]]]; R.ha = hs[2] * hs[3]; R.da = dr[1] * dr[3]; R.A = R.bk - R.ha - R.da; R.co = R.A * q.c; break; }
      case "gb": R.ol = q.L + 2 * q.b; R.ow = q.W + 2 * q.b; R.ou = R.ol * R.ow; R.po = q.L * q.W; R.A = R.ou - R.po; R.g = R.A / q.c; R.n = Math.ceil(R.g - 1e-9); R.co = R.n * q.v; R.O = rcP(0, 0, R.ol, R.ow); R.I = rcP(q.b, q.b, q.L, q.W); break;
    }
    return R;
  }

  /* =====================================================================
     THE STEPS. st0: the picture when a step arrives (else as it was) · stV(v): the picture after that choice · fin: the picture when nobody chose
     hand: { show } something the class does on the board. show() does it for them
     ===================================================================== */
  const REVEAL = [];
  const Y = (words, why, svg) => svg ? [words, Yes(why), svg] : [words, Yes(why)];
  const live = (add, tip) => add("live", "Explore", tip, liveD()), ms = (n, o) => Object.assign(o, { ms:n }), gd = (v, z) => v === "a" ? z : null;
  const callS = (add, q0, tip, st0, q, W, ok) => add("gs", "What do you think?", tip || "There is no need to be sure yet.", { dur:700, st0, ask:{ q, keep:true, hold:true, ok:ok || "a", why:{}, opts:shufBy(q0, Object.keys(W).map(k => [k, W[k]]), "gs") } });
  const temS = (add, q, opts, o) => add("tm", "What would you say?", "A student has a reason.", Object.assign({ ask:askD(q, opts) }, o || {}));
  const nd = z => NU(nwS(z)).replace(/<\/span><\/span>([.,?])/g, "$1</span></span>");
  const TIP = { 1:"Drag the corner. Every way of seeing it gives the same area.", 2:"Two teams. Who can cut it into fewer pieces?", 3:"Make a tile, or build something from seven pieces.", 4:"Change the house front, and watch the cost." };
  /* a question that depends on the cut the class drew: it is made again when the cut changes */
  function dynA(id, make){ let K = null, V = null; const get = () => { const s = cutKey(); if(s !== K){ K = s; const D = make(), a = optsL(D.L.map(z => z && [noOrph(nd(z[0])), noOrph(nd(z[1]))])); V = { q:noOrph(nd(D.q)), opts:shufBy(S.q, a.opts, id + s), why:a.why, ok:"a" }; } return V; }, A = { keep:true, ms:1300 }; ["q", "opts", "why", "ok"].forEach(k => Object.defineProperty(A, k, { get:() => get()[k], set(){}, enumerable:true })); return A; }
  /* something the class does with its hands. body: what to do, until it is done · after: what the card says then · why: what it means */
  function handA(id, body, after, why){ const A = { ms:1200, keep:true, ok:"done" }, f = z => noOrph(nd(typeof z === "function" ? z() : z)); Object.defineProperty(A, "q", { get:() => S.votes[id] != null ? f(after) : f(body), set(){}, enumerable:true }); Object.defineProperty(A, "why", { get:() => ({ done:f(why) }), set(){}, enumerable:true }); Object.defineProperty(A, "opts", { get:() => [["done", "Show me"]], set(){}, enumerable:true }); return A; }
  const BT = (act, w, v, dis) => `<button type="button" class="ovChip" data-act="${act}" data-v="${v == null ? 1 : v}"${dis ? " disabled" : ""}>${w}</button>`, TIPB = t => `<div class="bTip">${t}</div>`, MSGB = t => `<div class="bMsg" role="status">${t}</div>`;

  /* ---------------- the cut that the class draws ---------------- */
  const cutQ = q => /^c\d|^s3$/.test(q.k), anyF = q => q.k === "c4", FM = P => fmP(P, S.q && anyF(S.q));
  /* S.fd keeps what the class has done on each step of this question. A drawing step is cu (tab 2), or d1 and d2 (here is the sum) */
  const WAY = { cu:0, d1:0, d2:1 }, hdId = () => ST[S.step] && ST[S.step].hand ? ST[S.step].id : "";
  function FD(id){ if(!S.fd || S.fd.q !== S.q) S.fd = { q:S.q, by:{} }; return S.fd.by[id] || (S.fd.by[id] = { pcs:id in WAY ? [{ P:smP(S.q.P), f:"a" }] : null, was:[], msg:"", st:null, d:0 }); }
  const pcsOf = L => L.map((P, i) => ({ P, f:CUL[i] })), modelP = i => pcsOf(S.R.W[i || 0]), cutKey = () => S.q.k[0] === "c" ? JSON.stringify(cutNow().map(z => z.P)) : S.q.k;
  const labsOf = q => (q.lab || []).map(i => { const s = sideP(q.P, i); return { p:s[0], q:s[1] }; }).concat((q.dm || []).map(z => ({ p:z[0], q:z[1] }))), xkOf = q => (q.xk || []).map(z => ({ p:z[0], q:z[1], how:z[2], big:z[3], cn:1 }));
  const gridQ = q => q.k !== "c2" && !q.ng, knows = (q, m) => q.lab ? gvL(labsOf(q), m.p, m.q) || !!fnL(labsOf(q), m.p, m.q, xkOf(q)).how : [m.v].every(v => Math.abs(v * 2 - Math.round(v * 2)) < 1e-6);
  const okP = (q, P) => { const F = FM(P); return F.ok && F.ms.every(m => knows(q, m)); }, doneF = (q, L) => L.length > 1 && L.every(z => okP(q, z.P));
  const cutNow = id => { id = id || "cu"; const F = FD(id); return doneF(S.q, F.pcs) && okWay(S.q, F.pcs, id) ? F.pcs : modelP(WAY[id]); };
  const okWay = (q, L, id) => q.k === "s3" ? sgL(L.map(z => z.P)) === sgL(S.R.W[WAY[id]]) : q.k === "c4" ? L.length === 2 : true;
  const lstP = L => { const c = {}; L.forEach(z => { const n = FM(z.P).nm; c[n] = (c[n] || 0) + 1; }); return listAnd(Object.keys(c).map(n => c[n] === 1 ? aP(n) : `${wdN2(c[n])} ${n.endsWith("s") ? n : n === "rhombus" ? "rhombuses" : n + "s"}`)); }, wdN2 = n => ["no", "one", "two", "three", "four", "five", "six"][n] || String(n);
  /* what a new cut means. → { done } or { msg } */
  function judge(q, L, id){
    const bad = L.find(z => !okP(q, z.P)); if(q.k === "c4" && L.length === 2 && bad) return { msg:"Two triangles, but no side is level or straight up, so you can’t count how long anything is. Take it back, and try the other way.", back:1 };
    if(bad){ const F = FM(bad.P); return { msg:F.ok ? `You know a formula for each piece, but nobody has measured all the lengths of the ${CUN[bad.f]} one. Take it back, and try a different cut.` : `The ${CUN[bad.f]} piece: ${F.why}. ${L.length >= 5 ? "That is a lot of pieces. Start again?" : "Cut it again."}`, back:F.ok ? 1 : 0 }; }
    if(!okWay(q, L, id)){ const t = S.R.W[WAY[id]].length; return { msg:L.length < t ? "Good so far. This sum has more pieces." : `That cut is ${EL(exSum(L.map(z => FM(z.P))))}. It is a good way, but it isn’t the one in the sum. Take it back.`, back:1 }; }
    return { done:1 };
  }
  /* a line has been drawn on a set of pieces, from a to b in centimetres. F: { pcs, was, msg } · snap: a rough line means the nearest level or upright cut from a corner */
  function addCut(F, a, b, snap, sz){
    const L = F.pcs.map(z => z.P), c = snap ? snapC(L, a, b, sz * .3) : freeC(L, a, b, Math.max(.45, 16 / ((G.co && G.co.S) || 30)), 1); if(c.err === "short") return 0;
    if(c.err){ F.msg = { off:"Start at a corner, and go straight across or straight up.", out:"Keep your line inside the shape, all the way from one edge to another.", one:"Cut one piece at a time, from edge to edge." }[c.err]; return 1; }
    if(L.length >= 6){ F.msg = "That is a lot of pieces. Take one back first."; return 1; } const s = splitP(L[c.i], c.a, c.b); if(!s) return 0;
    const old = F.pcs[c.i], f = CUL.concat(["s"]).find(k => !F.pcs.some(z => z.f === k)), w = s.sort(byP); F.was.push(jcp(F.pcs)); F.pcs = F.pcs.slice(); F.pcs.splice(c.i, 1, { P:w[0], f:old.f }); F.pcs.push({ P:w[1], f }); F.msg = ""; return 2;
  }
  function drawCut(a, b){ const id = hdId(), q = S.q, F = FD(id), sz = Math.max(S.R.bb[2] - S.R.bb[0], S.R.bb[3] - S.R.bb[1]), r = addCut(F, a, b, q.k === "c1" || q.k === "c2", sz); if(!r) return false; topSig = ""; REST.clear(); if(r === 2){ const J = judge(q, F.pcs, id); F.msg = J.msg || ""; if(J.done){ clrV(); vote("done"); } } return true; }
  /* a new cut makes the answers that came after it out of date */
  const clrV = () => { const i = S.step; ST.forEach((s, j) => { if(j > i && s.ask) delete S.votes[s.id]; }); };
  /* ---------------- the pictures of a shape and its pieces ---------------- */
  const CO = (it, ex, o) => Object.assign({ m:"co", it, ex, tx:[""] }, o || {}), sln = (P, i, w, o) => { const s = sideP(P, i); return Object.assign({ k:"s" + i, p:s[0], q:s[1], w, n:outN(P, i) }, o || {}); };
  const dmL = (z, i, w, B, o) => { const v = upr(z[0], z[1]), n = v ? [z[0][0] < (B[0] + B[2]) / 2 ? -1 : 1, 0] : [0, z[0][1] < (B[1] + B[3]) / 2 ? 1 : -1]; return Object.assign({ k:"d" + i, p:z[0], q:z[1], w, dm:1, n }, o || {}); }, exO = (P, dm) => bbP(P.concat(...(dm || [])));
  /* a side that a cut can start on has its length beside it, on a line of its own, so that it still means the whole side once it is in two pieces */
  function dimsOf(q){ const B = bbP(q.P), g = Math.max(B[2] - B[0], B[3] - B[1]) * .13, C = candP(smP(q.P)); return (q.lab || []).filter(i => { const s = sideP(q.P, i); return axS(...s) && C.some(c => c.some(z => nrS(z, ...s).d < 1e-6 && !eq2(z, s[0]) && !eq2(z, s[1]))); }).map(i => { const s = sideP(q.P, i), n = outN(q.P, i); return { i, z:s.map(p => [p[0] + n[0] * g * 1.55, p[1] - n[1] * g]) }; }); }
  const labLn = q => { const D = dimsOf(q), B = bbP(q.P); return (q.lab || []).map(i => { const d = D.find(y => y.i === i), w = cm(dsP(...sideP(q.P, i))); return d ? dmL(d.z, "s" + i, w, B) : sln(q.P, i, w); }).concat((q.dm || []).map((z, i) => dmL(z, i, cm(dsP(z[0], z[1])), B))); }, exC = q => exO(q.P, (q.dm || []).concat(dimsOf(q).map(d => d.z)));
  /* the lengths a piece needs, drawn in its colour. L: the pieces · any that is written on the shape already is left out */
  function msLn(L, P, labs, o){
    o = o || {}; const out = [], seen = [], ft = L.flatMap(z => { const F = fmP(z.P, o.any); return F.ok ? F.ms.filter(m => m.h).map(m => m.q) : []; }); L.forEach((z, j) => { const F = fmP(z.P, o.any); if(!F.ok) return; F.ms.forEach((m, i) => { if(labs && gvL(labs, m.p, m.q) || seen.some(y => eq2(y[0], m.p) && eq2(y[1], m.q) || eq2(y[0], m.q) && eq2(y[1], m.p))) return; seen.push([m.p, m.q]); const mid = [(m.p[0] + m.q[0]) / 2, (m.p[1] + m.q[1]) / 2], e = onE(P, mid), edge = e.d < 1e-5 && onE(P, m.p).d < 1e-5 && onE(P, m.q).d < 1e-5, inn = z.P.some((p, k) => { const s = sideP(z.P, k); return nrS(m.p, ...s).d < 1e-6 && nrS(m.q, ...s).d < 1e-6; }), c = bbP(z.P), hz = lvl(m.p, m.q);
      const T = ft.filter(y => nrS(y, m.p, m.q).d < 1e-6).map(y => nrS(y, m.p, m.q).t), at = [.5, .4, .6, .3, .7, .2, .8].map((t, x) => [t, x + (T.some(y => Math.abs(y - t) < .17) ? 10 : 0)]).sort((a, b) => a[1] - b[1]).map(y => y[0]); out.push(Object.assign({ k:`m${z.f}${i}`, at, p:m.p, q:m.q, w:o.w ? o.w(m) : cm(m.v), c:CUC[z.f][1] }, edge ? { n:outN(P, e.i) } : {}, !edge && !inn ? { sw:.15, dash:1 } : {}, !inn && m.h ? { ra:[hz ? [0, m.q[1] < (c[1] + c[3]) / 2 ? 1 : -1] : [m.q[0] < (c[0] + c[2]) / 2 - 1e-6 ? 1 : -1, 0], [Math.sign(r6(m.p[0] - m.q[0])), Math.sign(r6(m.p[1] - m.q[1]))]] } : {})); }); }); return out;
  }
  /* the shape in question 2 or the drawing questions. o: L the pieces, ar areas in them, ms their lengths, mk the length that is asked for */
  function cutSt(o){
    o = o || {}; const q = S.q, R = S.R, L = o.L || cutNow(), whole = o.whole, it = whole ? [{ k:"W", P:q.P, f:"a" }] : L.map((z, i) => ({ k:"p" + z.f, P:z.P, f:z.f, t:o.ar ? cm2(areaP(z.P)) : null })), ln = labLn(q); if(o.ms && !whole) ln.push(...msLn(L, q.P, labsOf(q), { any:anyF(q) })); if(o.mk){ const i = ln.findIndex(z => eq2(z.p, o.mk.p) && eq2(z.q, o.mk.q)); if(i >= 0) ln.splice(i, 1); const e = onE(q.P, [(o.mk.p[0] + o.mk.q[0]) / 2, (o.mk.p[1] + o.mk.q[1]) / 2]); ln.push(Object.assign({ k:"mk", p:o.mk.p, q:o.mk.q, w:o.mkw || "?", c:COL.unk, sw:.3 }, e.d < 1e-5 ? { n:outN(q.P, e.i) } : {})); }
    return CO(it, exC(q), Object.assign({ gr:gridQ(q) ? 1 : 0, gt:1, gz:bbP(q.P), ln, wl:cm(12) }, o.x || {}));
  }

  /* ================= TAB 1: SEE IT ================= */
  /* a shape is on the board for three seconds. S.fl: { q, t the milliseconds left, n how many times } */
  const flON = () => !!(S.fl && S.fl.q === S.q && S.fl.t > 0 && S.run && S.run.fl), flN = () => S.fl && S.fl.q === S.q ? S.fl.n : 0, FL = 3000;
  const lpc = (P, f, k) => ({ k:k || "p" + f, P, f });
  /* the shape, cut in one of the ways it can be seen: w = { it } */
  function seeSt(o){
    o = o || {}; const q = S.q, R = S.R, B = bbP(R.P), ln = (o.ln || []).concat(o.box ? [{ k:"bw", p:[B[0], B[1]], q:[B[2], B[1]], w:cm(q.W), n:[0, 1], c:HTC.oth }, { k:"bh", p:[B[2], B[1]], q:[B[2], B[3]], w:cm(q.H), n:[1, 0], c:HTC.oth }] : []);
    return CO(o.it || [lpc(R.P, "a", "W")], B, Object.assign({ gr:1, gt:1, ln, wl:cm(12) }, o.x || {}));
  }
  const colP = L => L.map((P, i) => lpc(P, CUL[i])), wLn = (L, P) => msLn(L.map((P2, i) => ({ P:P2, f:CUL[i] })), P, null);
  /* the choices come once the shape has been seen, or they would show it before anybody has looked */
  const lookA = (q0, words, L) => { const A = askD(words, L, { also:["b", "c"], keep:true }), O2 = shufBy(q0, A.opts, "ls"), w = nd(words); Object.defineProperty(A, "opts", { get:() => S.votes.ls != null || flN() && !flON() ? O2 : [], set(){}, enumerable:true }); Object.defineProperty(A, "q", { get:() => `${flON() ? "Look." : flN() || S.votes.ls != null ? w : "Is everybody ready?"}<div class="ovBtns bBtn">${BT("fl", flN() ? "Show it again" : "Show it for 3 seconds", 1, flON())}</div>`, set(){}, enumerable:true }); return A; };
  function wayPics(R, o){ const B = bbP(R.P); return L => thS(L, [B[0] - .15, B[1] - .15, B[2] + .15, B[3] + .15], 120, 78, o); }
  /* ---------------- Sweet: join two pieces ---------------- */
  function stepsS1(add, q, R, set){
    const pic = wayPics(R), W = R.W3.map(colP), th = W.map(L => pic(L)), ex = R.F.map(exSum), cut = (i, o) => seeSt(Object.assign({ it:W[i], ln:wLn(R.W3[i], R.P) }, o || {})), nmW = ["Two rectangles, one on top of the other", "Two rectangles, side by side", "Three rectangles"];
    add("ls", "Look for three seconds", "Then it is covered up.", { dur:700, flash:1, st0:() => seeSt({ nl:1, x:{ cv:flON() ? 0 : 1 } }), ask:lookA(q, "How did you see it?", [["Two rectangles, one on top of the other", "That is one way to see it. All three are right.", th[0]], ["Two rectangles, side by side", "That is one way to see it. All three are right.", th[1]], ["Three rectangles", "That is one way to see it. All three are right.", th[2]]]), stV:v => cut("abc".indexOf(v), { ln:[] }), fin:() => cut(0, { ln:[] }) });
    add("px", "A sum for a picture", `Someone wrote ${EL(ex[0])}.`, { dur:700, st0:() => seeSt(), ask:askD(`Which way of seeing it is ${EL(ex[0])}?`, [[nmW[0], Yes(`the green piece is ${R.F[0][0].ex}, and the purple one is ${R.F[0][1].ex}.`), th[0]], [nmW[1], `That is ${EL(ex[1])}.`, th[1]], [nmW[2], `That is ${EL(ex[2])}.`, th[2]]]), stV:v => cut("abc".indexOf(v)), fin:() => cut(0), w:[LINE(EL(ex[0]), { gate:"px" })] });
    add("ps", "A picture for a sum", "Now the other way round.", { dur:800, st0:() => cut(1), ask:askD("Which sum goes with this picture?", [Y(EL(ex[1]), `count the squares along each piece.`), [EL(ex[0]), "That is the first way, with one on top of the other. These are side by side."], [EL(`${N(R.F[1][0].L[0])} × ${N(R.F[1][0].L[1])} + ${N(q.W)} × ${N(R.F[1][1].L[1])}`), `${cm(q.W)} is all the way along. Each piece is only part of it.`]]), w:[LINE(EL(ex[1]), { gate:"ps" })] });
    add("ar", "What do they come to?", "Two sums for one shape.", { st0:() => cut(1), ask:askD("Work out both sums. What do you get?", [Y(`${cm2(R.A)}, both times`, `${N(R.F[0][0].A)} + ${N(R.F[0][1].A)} = ${N(R.A)}, and ${N(R.F[1][0].A)} + ${N(R.F[1][1].A)} = ${N(R.A)}.`), [`${cm2(R.A)}, and then ${cm2(R.A + 2)}`, "Check the second one. The shape didn’t change."], [cm2(q.W * q.H), `That is ${WH(q.W, q.H)}: the box around it. There is a corner missing.`]]), stV:v => cut(1, v === "a" ? { it:W[1].map((z, i) => Object.assign({ t:cm2(R.F[1][i].A) }, z)) } : {}), fin:() => cut(1, { it:W[1].map((z, i) => Object.assign({ t:cm2(R.F[1][i].A) }, z)) }), w:[LINE(EL(`${N(R.F[0][0].A)} + ${N(R.F[0][1].A)} = ${cm2(R.A)}`), { gate:"ar", ans:true }), LINE(EL(`${N(R.F[1][0].A)} + ${N(R.F[1][1].A)} = ${cm2(R.A)}`), { gate:"ar" })] });
    if(set.what) add("wy", "Why the same?", "Different pieces, and different sums.", { ask:askD("Why do both ways give the same area?", [Y("It is the same shape", "cutting it doesn’t add anything, and it doesn’t take anything away."), ["Both ways have two pieces", "Three pieces give the same area as well."], ["It is luck. Other shapes are different", "It works for every shape, because nothing is lost when you cut it."]]), w:[SENT("One shape has one area, however you see it.", { gate:"wy" })] });
    if(set.tem) temS(add, `A student works out ${EL(WH(q.W, q.H))}, because it is ${cm(q.W)} along and ${cm(q.H)} up. What would you say?`, [Y("That is the box around it", "the shape doesn’t fill its box."), ["That is right", "Count the squares in the corner that is missing."], [`It is ${EL(`${N(q.W)} + ${N(q.H)}`)}`, "That adds two lengths. An area counts squares."]]);
    live(add, TIP[1]);
  }
  /* ---------------- Mild: a box with a piece taken away ---------------- */
  function stepsS2(add, q, R, set){
    const pic = wayPics(R), W = R.W3.map(colP), B = rcP(0, 0, q.W, q.H), bxI = [{ k:"B", P:B, f:"a" }, { k:"X", P:R.X, f:"x", dash:1 }], th = [pic(W[0]), pic(W[1]), pic(bxI)], ex = R.F.map(exSum), U = q.t === "U", eb = `${WH(q.W, q.H)} − ${WH(q.w, q.h)}`, cut = (i, o) => seeSt(Object.assign({ it:W[i], ln:wLn(R.W3[i], R.P) }, o || {})), xl = () => { const x = bbP(R.X); return [{ k:"xw", p:[x[0], x[1]], q:[x[2], x[1]], w:cm(q.w), n:[0, 1], c:CUC.x[1] }, { k:"xh", p:[x[0], x[1]], q:[x[0], x[3]], w:cm(q.h), n:[-1, 0], c:CUC.x[1] }]; };
    const bx = o => seeSt(Object.assign({ it:bxI, box:1, ln:xl() }, o || {}));
    add("ls", "Look for three seconds", "Then it is covered up.", { dur:700, flash:1, st0:() => seeSt({ nl:1, x:{ cv:flON() ? 0 : 1 } }), ask:lookA(q, "How did you see it?", [["Pieces, joined one way", "That is one way to see it. All three are right.", th[0]], ["Pieces, joined another way", "That is one way to see it. All three are right.", th[1]], ["A box with a piece missing", "That is one way to see it. All three are right.", th[2]]]), stV:v => v === "c" ? bx({ ln:[], box:0 }) : cut("ab".indexOf(v), { ln:[] }), fin:() => bx({ ln:[], box:0 }) });
    add("px", "A sum for a picture", `Someone wrote ${EL(eb)}.`, { dur:700, st0:() => seeSt(), ask:askD(`Which way of seeing it is ${EL(eb)}?`, [["A box with a piece missing", Yes("a whole box, and then a piece is taken away."), th[2]], ["Pieces, joined one way", `That joins pieces: ${EL(ex[0])}.`, th[0]], ["Pieces, joined another way", `That joins pieces: ${EL(ex[1])}.`, th[1]]]), stV:v => v === "a" ? bx() : cut(v === "b" ? 0 : 1), fin:() => bx(), w:[LINE(EL(eb), { gate:"px" })] });
    add("mn", `What is the ${WH(q.w, q.h)}?`, "Look at the sum, and at the picture.", { st0:() => bx(), ask:askD(`What does ${EL(WH(q.w, q.h))} stand for?`, [Y("The piece that isn’t there", "it is part of the box, but it isn’t part of the shape."), ["A piece of the shape", "Look for it on the board. It is outside the shape."], ["The whole box", `The box is ${EL(WH(q.W, q.H))}.`]]) });
    add("ar", "Now the area", `The box is ${cm2(q.W * q.H)}.`, { st0:() => bx(), ask:askD("What is the area of the shape?", [Y(cm2(R.A), `${N(q.W * q.H)} − ${N(q.w * q.h)}.`), [cm2(q.W * q.H + q.w * q.h), "That adds the missing piece. The shape is smaller than its box."], [cm2(q.w * q.h), "That is the piece that isn’t there."]]), stV:v => bx({ it:v === "a" ? [bxI[0], bxI[1], { k:"T", P:R.P, f:"a", t:cm2(R.A) }] : bxI }), fin:() => bx({ it:[bxI[0], bxI[1], { k:"T", P:R.P, f:"a", t:cm2(R.A) }] }), w:[LINE(EL(`${N(q.W * q.H)} − ${N(q.w * q.h)} = ${cm2(R.A)}`), { gate:"ar", ans:true })] });
    if(set.what) add("sm", "Another class joined pieces", `They wrote ${EL(ex[0])}.`, { dur:900, st0:() => cut(0), ask:askD("What will they get?", [Y(`${cm2(R.A)} as well`, `${R.F[0].map(f => N(f.A)).join(" + ")} = ${N(R.A)}. It is the same shape.`), ["More, because they add", "They start with smaller pieces. You started with the whole box."], ["Less, because their pieces are smaller", "Together their pieces cover the same shape."]]), w:[LINE(EL(`${R.F[0].map(f => N(f.A)).join(" + ")} = ${cm2(R.A)}`), { gate:"sm" })] });
    if(set.tem) temS(add, "A student says you can only add areas, because a shape is made of its pieces. What would you say?", [Y("You can take away too", "start with a bigger shape that you know, and take off what isn’t there."), ["That is right", `You took ${cm2(q.w * q.h)} away, and it worked.`], ["You can only take away", "Joining the pieces gave the same area."]]);
    live(add, TIP[1]);
  }
  /* ---------------- Medium: here is the sum, now draw the cut ---------------- */
  const cutTip = q => q.k === "c1" || q.k === "c2" ? "Start at a corner, and go straight across or straight up." : "Drag from edge to edge. Each end goes to a corner, or to a whole number.";
  const cutBody = (id, words, tip) => () => { const F = FD(id); return `<b>${words}</b>${F.msg ? MSGB(F.msg) : TIPB(tip)}${F.was.length ? `<div class="ovBtns bBtn">${BT("undo", "Take it back")}</div>` : ""}`; };
  const handCut = (id, o) => Object.assign({ hands:true, hand:{ show:() => { const F = FD(id); F.was = [[{ P:smP(S.q.P), f:"a" }]]; F.pcs = modelP(WAY[id]); F.msg = ""; } }, st0:() => S.votes[id] == null ? cutSt({ L:FD(id).pcs, x:{ ln:gridQ(S.q) && !S.q.lab ? [] : labLn(S.q), pt:S.q.k === "c1" || S.q.k === "c2" ? smP(S.q.P) : null } }) : cutSt({ L:cutNow(id), ms:1 }), stV:() => cutSt({ L:cutNow(id), ms:1 }), fin:() => cutSt({ L:cutNow(id), ms:1 }) }, o || {});
  function stepsS3(add, q, R, set){
    const ex = R.F.map(exSum), AS = i => R.F[i].map(f => N(f.A)).join(" + "), D = i => o => cutSt(Object.assign({ L:cutNow(i ? "d2" : "d1"), ms:1 }, o || {})), d1 = D(0), d2 = D(1), nT = R.F[0].filter(f => f.nm === "triangle").length;
    add("d1", "Draw the cut", "Here is the sum. Where did they cut?", Object.assign({ dur:700 }, handCut("d1", { ask:handA("d1", cutBody("d1", `Someone wrote ${EL(ex[0])}. Draw where they cut.`, cutTip(q)), `${EL(ex[0])}`, () => Yes(`${lstP(cutNow("d1"))}.`)) }), { w:[LINE(EL(ex[0]), { gate:"d1" })] }));
    const W = R.F[0].map(f => f.nm === "triangle" ? 2 * f.A : f.A), w1 = W.reduce((a, b) => a + b, 0);
    add("a1", "What does it come to?", "Work out each piece.", { st0:() => d1(), ask:askD("What is the area of the shape?", [Y(cm2(R.A), `${AS(0)}.`), nT ? [cm2(w1), "That leaves out the ½. A triangle is half of its box."] : [cm2(R.A / 2), "That halves it twice."], [cm2(R.F[0][0].A), "That is only the green piece."], [cm2((R.bb[2] - R.bb[0]) * (R.bb[3] - R.bb[1])), "That is the box around it."]]), stV:v => d1({ ar:v === "a" }), fin:() => d1({ ar:1 }), w:[LINE(EL(`${AS(0)} = ${cm2(R.A)}`), { gate:"a1", ans:true })] });
    add("d2", "Another way", "The same shape, cut by someone else.", Object.assign({ dur:700 }, handCut("d2", { ask:handA("d2", cutBody("d2", `Someone else wrote ${EL(ex[1])}. Draw where they cut.`, cutTip(q)), `${EL(ex[1])}`, () => Yes(`${lstP(cutNow("d2"))}.`)) }), { w:[LINE(EL(ex[1]), { gate:"d2" })] }));
    add("a2", "Before you work it out", "The sums look very different.", { st0:() => d2(), ask:askD("What will the second sum come to?", [Y(`${cm2(R.A)} again`, `${AS(1)}. It is the same shape.`), ["Something different", "The numbers are different, but it is the same shape."], ["You can’t tell yet", "You can. Nobody added anything to the shape, or took anything away."]]), stV:v => d2({ ar:v === "a" }), fin:() => d2({ ar:1 }), w:[LINE(EL(`${AS(1)} = ${cm2(R.A)}`), { gate:"a2" })] });
    if(set.what) add("wh", "Reading a sum", "You found two pictures from two sums.", { ask:askD("What does a sum tell you about how somebody saw a shape?", [Y("Each part of the sum is one piece", "a ½ means a triangle or a trapezium, and a + joins two pieces."), ["Nothing. It is only for the answer", "You drew where they cut, and all you had was the sum."], ["The first number is always the longest side", "Look at the two sums again. It isn’t."]]) });
    if(set.tem) temS(add, "A student says there is only one correct way to cut a shape. What would you say?", [Y("Any cut works, if you know a formula for each piece", "some ways need fewer pieces, or fewer lengths."), ["That is right", "You drew two ways, and they came to the same area."], ["You have to use the longest cut", "Look for a cut that makes shapes you know."]]);
    live(add, TIP[1]);
  }
  /* ---------------- Spicy: counted twice ---------------- */
  function stepsS4(add, q, R, set){
    const { W, H } = q, el = q.x0 === 0 && q.y0 === 0, pa = { k:"pa", P:R.a, f:"a" }, pb = { k:"pb", P:R.b, f:"b" }, po = { k:"po", P:R.o, f:"h" }, S1 = `${WH(W, R.ha)} + ${WH(R.wb, H)}`, ln = [{ k:"aw", p:[0, q.y0], q:[W, q.y0], w:cm(W), n:[0, 1], c:CUC.a[1] }, { k:"ah", p:[W, q.y0], q:[W, q.y1], w:cm(R.ha), n:[1, 0], c:CUC.a[1] }, { k:"bw", p:[q.x0, H], q:[q.x1, H], w:cm(R.wb), n:[0, -1], c:CUC.b[1] }, { k:"bh", p:[q.x0, 0], q:[q.x0, H], w:cm(H), n:[-1, 0], c:CUC.b[1] }]; if(q.x0 > 0 && q.y0 === 0) ln[3].n = [-1, 0];
    const F = o => CO([{ k:"W", P:R.P, f:"a" }], [0, 0, W, H], Object.assign({ gr:1, gt:1, ln, wl:cm(12) }, o || {})), T = (o, i) => F(Object.assign({ it:i || [pa, pb] }, o || {})), TO = o => T(o, [pa, pb, po]);
    add("tw", "Is it right?", `Somebody wrote ${EL(S1)}.`, { dur:700, st0:F(), ask:ms(1200, askD(`Does ${EL(S1)} give the area of this shape?`, [Y("No. It is too much", "part of the shape is in both rectangles."), ["Yes. It is made of those two rectangles", "Both rectangles are there. Do they share any squares?"], ["No. It isn’t enough", "The two rectangles cover all of the shape, and more."]])), stV:v => v === "a" ? TO() : T(), fin:() => TO(), w:[LINE(EL(`${N(W * R.ha)} + ${N(R.wb * H)} = ${N(R.S)}`), { gate:"tw" })] });
    add("wh", "Which part?", "Look for the squares that are in both rectangles.", { st0:TO(), ask:askD("How much did they count twice?", [Y(cm2(R.O), `it is ${WH(R.wb, R.ha)}, where the two rectangles cross.`), [cm2(2 * R.O), `The part that they share is ${WH(R.wb, R.ha)}.`], [cm2(R.wb + R.ha), "That adds the two sides. Multiply them."], [cm2(R.O + 2), "Count the striped squares again."]]), stV:v => T({}, [pa, pb, Object.assign({}, po, { t:v === "a" ? cm2(R.O) : null })]), fin:() => T({}, [pa, pb, Object.assign({}, po, { t:cm2(R.O) })]), w:[LINE(`Counted twice: ${EL(`${WH(R.wb, R.ha)} = ${cm2(R.O)}`)}`, { gate:"wh" })] });
    add("fx", "Can you save it?", "They don’t want to start again.", { ask:askD(`What can they do to ${EL(S1)}, to make it right?`, [Y(`Take ${EL(WH(R.wb, R.ha))} away once`, "those squares were counted twice, and then they are counted once."), [`Take ${EL(WH(R.wb, R.ha))} away twice`, "Then those squares aren’t counted at all, and they are part of the shape."], ["Nothing. You have to cut it first", "You can mend a sum. Count the extra, and take it off."]]) });
    add("ar", "Now the area", `${EL(`${N(R.S)} − ${N(R.O)}`)}`, { st0:TO(), ask:askD("What is the area of the shape?", [Y(cm2(R.A), `${N(W * R.ha)} + ${N(R.wb * H)} − ${N(R.O)}.`), [cm2(R.S), "That still counts some squares twice."], [cm2(R.S - 2 * R.O), "That takes them away twice."]]), stV:v => F({ it:[{ k:"W", P:R.P, f:"a", t:v === "a" ? cm2(R.A) : null }] }), fin:() => F({ it:[{ k:"W", P:R.P, f:"a", t:cm2(R.A) }] }), w:[LINE(EL(`${N(R.S)} − ${N(R.O)} = ${cm2(R.A)}`), { gate:"ar", ans:true })] });
    const Z = cutsOf(R.P, el || q.y1 === H && q.x0 > 0 ? [[[q.x0, el ? q.y1 : q.y0], [q.x1, el ? q.y1 : q.y0]]] : [[[q.x0, q.y0], [q.x1, q.y0]], [[q.x0, q.y1], [q.x1, q.y1]]]).sort(byP), ZF = Z.map(z => fmP(z));
    if(set.what) add("ck", "Check it another way", "Cut it, so that nothing is shared.", { dur:900, st0:() => CO(colP(Z), [0, 0, W, H], { gr:1, gt:1, wl:cm(12), ln:wLn(Z, R.P) }), ask:askD(`What does ${EL(exSum(ZF))} come to?`, [Y(`${cm2(R.A)} as well`, `${ZF.map(f => N(f.A)).join(" + ")}. The pieces don’t overlap now.`), [`More than ${cm2(R.A)}`, `Work it out: ${ZF.map(f => N(f.A)).join(" + ")}.`], [`Less than ${cm2(R.A)}`, `Work it out: ${ZF.map(f => N(f.A)).join(" + ")}.`]]), w:[LINE(EL(`${ZF.map(f => N(f.A)).join(" + ")} = ${cm2(R.A)}`), { gate:"ck" })] });
    if(set.tem) temS(add, "A student says it doesn’t matter if pieces overlap, as long as they cover the shape. What would you say?", [Y("It matters when you add them", "every square in the overlap is counted twice."), ["That is right", `The two rectangles cover it, and they come to ${cm2(R.S)}. The shape is ${cm2(R.A)}.`], ["Pieces can never overlap", "They can, if you take the overlap away afterwards."]]);
    live(add, TIP[1]);
  }

  /* ================= TAB 2: CUT IT ================= */
  const boxOfQ = R => (R.bb[2] - R.bb[0]) * (R.bb[3] - R.bb[1]);
  /* wrong sums for a cut: a triangle without its half, one length used for the wrong piece, areas multiplied, the box */
  function wrongS(q, R, F, MS){
    const o = []; if(F.some(f => f.nm === "triangle")) o.push([F.map(f => f.nm === "triangle" ? WH(...f.L) : f.ex).join(" + "), "That leaves out the ½. A triangle is half of its box.", F.reduce((s, f) => s + (f.nm === "triangle" ? 2 : 1) * f.A, 0)]);
    if(MS && MS.big){ let ch = false; const T = F.map(f => { const i = f.L.findIndex(v => near(v, MS.v)); if(ch || i < 0 || !f.ms.some(m => eq2(m.p, MS.p) && eq2(m.q, MS.q))) return [f.ex, f.A]; ch = true; const L = f.L.slice(); L[f.ms.findIndex(m => eq2(m.p, MS.p) && eq2(m.q, MS.q))] = MS.big; const A = f.nm === "triangle" ? L[0] * L[1] / 2 : f.nm === "trapezium" ? (L[0] + L[1]) / 2 * L[2] : /kite|rhombus|four/.test(f.nm) ? L[0] * L[1] / 2 : L[0] * L[1]; return [f.nm === "triangle" || /kite|rhombus|four/.test(f.nm) ? HB(...L) : f.nm === "trapezium" ? FT(...L) : WH(...L), A]; }); if(ch) o.push([T.map(z => z[0]).join(" + "), `That uses all ${cm(MS.big)} for one piece. The piece is only ${cm(MS.v)}.`, T.reduce((s, z) => s + z[1], 0)]); }
    if(F.some(f => f.nm === "trapezium")) o.push([F.map(f => f.nm === "trapezium" ? `(${N(f.L[0])} + ${N(f.L[1])}) × ${N(f.L[2])}` : f.ex).join(" + "), "That leaves out the ½ for the trapezium.", F.reduce((s, f) => s + (f.nm === "trapezium" ? 2 : 1) * f.A, 0)]);
    o.push([F.map(f => `(${f.ex})`).join(" × "), "That multiplies the areas. Join pieces by adding.", null]); o.push([WH(R.bb[2] - R.bb[0], R.bb[3] - R.bb[1]), "That is the box around the shape.", boxOfQ(R)]); return o;
  }
  /* the first length that nobody has written on the shape */
  function missL(q, L){ const labs = labsOf(q), xk = xkOf(q); for(const z of L){ const F = FM(z.P); for(const m of F.ms){ if(gvL(labs, m.p, m.q)) continue; const w = fnL(labs, m.p, m.q, xk); if(w.how) return Object.assign({ f:z.f, p:m.p, q:m.q, hh:m.h }, w); } } return null; }
  function stepsC(add, q, R, set){
    const k = q.k, C = o => () => cutSt(Object.assign({ ms:1 }, typeof o === "function" ? o() : o || {})), FF = () => cutNow().map(z => FM(z.P)), AA = () => cutNow().map(z => N(areaP(z.P))).join(" + "), G9 = { c1:"Draw a line that cuts it into rectangles.", c2:"Draw a cut, so that you know a formula for every piece.", c3:"Draw cuts until you know a formula for every piece." }[k];
    add("cu", "Draw your cut", k === "c3" ? "There is more than one good way." : "Use your finger, or the mouse.", Object.assign({ dur:700 }, handCut("cu", { ask:handA("cu", cutBody("cu", G9, cutTip(q)), () => `${up1(wdN2(cutNow().length))} pieces.<div class="ovBtns bBtn">${BT("redo", "Draw a different one")}</div>`, () => Yes(`${lstP(cutNow())}.`)) }), k === "c3" ? { ms:0 } : {}, { w:[SENT(() => `Our cut: ${lstP(cutNow())}.`, { gate:"cu" })] }));
    if(k !== "c3") add("ml", "A length that isn’t written", "Look for lengths that you know.", { st0:() => { const M = missL(q, cutNow()); return cutSt({ mk:M, x:{} }); }, ask:dynA("ml", () => { const L = cutNow(), M = missL(q, L); if(!M){ const z = L[L.length - 1], F = FM(z.P); return { q:`Which lengths does the ${CUN[z.f]} piece need?`, L:[[listAnd(F.L.map(cm)), Yes(`it is ${aP(F.nm)}: ${EL(F.ex)}.`)], [listAnd(F.L.map(v => cm(v + 1))), "Look at the lengths beside that piece again."], [listAnd([R.bb[2] - R.bb[0], R.bb[3] - R.bb[1]].map(cm)), "Those are for the box around the whole shape."]] }; }
      const half = /÷/.test(M.how), alt = M.sub ? M.oth : half ? M.big + M.v : M.big; return { q:"How long is the pink line?", L:[[cm(M.v), Yes(`${M.how} = ${N(M.v)}.`)], [cm(M.sub || half ? M.big : M.big), M.sub ? `${cm(M.big)} goes all the way. The pink line is only part of it.` : half ? `That is all of it. The cut is in the middle.` : "That is only one part of it."], [cm(near(alt, M.big) ? M.oth : alt), M.sub ? "That is the other part." : half ? "It is shorter than the whole side." : "That is only one part of it."], [cm(M.v + 1), `Check: ${M.how}.`], [cm(M.v + 2), `Check: ${M.how}.`]] }; }),
      stV:v => { const M = missL(q, cutNow()); return cutSt({ mk:M, mkw:M && v === "a" ? cm(M.v) : "?" }); }, fin:() => { const M = missL(q, cutNow()); return cutSt({ mk:M, mkw:M ? cm(M.v) : "" }); }, w:[LINE(() => { const M = missL(q, cutNow()); return M ? EL(`${M.how} = ${cm(M.v)}`) : ""; }, { gate:"ml" })] });
    add("su", "Write the sum", "One part for each piece.", { st0:C(), ask:dynA("su", () => { const F = FF(), M = q.lab ? missL(q, cutNow()) : null; return { q:"Which sum goes with your cut?", L:[[EL(exSum(F)), Yes("one part of the sum for each piece.")]].concat(wrongS(q, R, F, M).map(z => [EL(z[0]), z[1]])) }; }), w:[LINE(() => EL(exSum(FF())), { gate:"su" })] });
    add("to", "The whole area", "Work out each piece, and join them.", { st0:C(), ask:dynA("to", () => { const F = FF(), M = q.lab ? missL(q, cutNow()) : null, W = wrongS(q, R, F, M).filter(z => z[2] != null && !near(z[2], R.A)); return { q:"What is the area of the shape?", L:[[cm2(R.A), Yes(`${AA()} = ${N(R.A)}.`)]].concat(W.map(z => [cm2(z[2]), z[1]]), [[cm2(F[0].A), `That is only the ${CUN[cutNow()[0].f]} piece.`], [cm2(F[1].A), `That is only the ${CUN[cutNow()[1].f]} piece.`]]) }; }), stV:v => cutSt({ ms:1, ar:v === "a" }), fin:() => cutSt({ ms:1, ar:1 }), w:[LINE(() => EL(`${AA()} = ${cm2(R.A)}`), { gate:"to", ans:true })] });
    const alt = () => { const s = sgL(cutNow().map(z => z.P)), i = R.W.findIndex(L => sgL(L) !== s); return pcsOf(R.W[i < 0 ? 0 : i]); };
    if(set.what) add("an", "Someone else’s cut", "They cut it a different way.", { dur:900, st0:() => { const L = alt(); return CO(L.map((z, i) => ({ k:"q" + z.f, P:z.P, f:z.f })), exC(q), { gz:bbP(q.P), gr:gridQ(q) ? 1 : 0, gt:1, wl:cm(12), ln:labLn(q).concat(msLn(L, q.P, labsOf(q))) }); }, ask:dynA("an", () => { const L = alt(), F = L.map(z => FM(z.P)); return { q:`They wrote<br>${EL(exSum(F))}<br>What will they get?`, L:[[`${cm2(R.A)}, the same as you`, Yes(`${F.map(f => N(f.A)).join(" + ")} = ${N(R.A)}. It is the same shape.`)], [L.length > cutNow().length ? "More, because they have more pieces" : L.length < cutNow().length ? "Less, because they have fewer pieces" : "Something different, because the pieces are different", "The pieces are different, and together they cover the same shape."], ["You can’t tell until you work it out", "You can. It is the same shape, so it has the same area."]] }; }), w:[LINE(() => EL(`${alt().map(z => N(areaP(z.P))).join(" + ")} = ${cm2(R.A)}`), { gate:"an" })] });
    if(set.tem) temS(add, k === "c1" ? "A student multiplies the two areas, because the pieces are joined. What would you say?" : "A student cuts it into ten pieces, to be safe. What would you say?", k === "c1" ? [Y("Join pieces by adding", "put one beside the other, and count all the squares."), ["That is right", `Then the area would be ${N(R.F[0][0].A * R.F[0][1].A)}, and its box is only ${cm2(boxOfQ(R))}.`], ["Take one away from the other", "Both pieces are part of the shape."]] : [Y("It works, but there is more to go wrong", "look for the cut that makes the fewest pieces."), ["That is right. More pieces are more exact", "Two pieces are exact too."], ["Ten pieces give a bigger area", "It is the same shape, so it has the same area."]]);
    live(add, TIP[2]);
  }
  /* ---------------- Spicy: no side is level ---------------- */
  function stepsC4(add, q, R, set){
    const lv = lvl(...q.T[0][0]), w = R.bb[2] - R.bb[0], h = R.bb[3] - R.bb[1], F = R.F[0], b = F[0].L[0], h1 = F[0].L[1], h2 = F[1].L[1], hs = h1 + h2, D = o => cutSt(Object.assign({ L:cutNow(), ms:1 }, o || {})), wd = lv ? "level" : "straight up", BX = rcP(R.bb[0], R.bb[1], w, h);
    add("cu", "Draw your cut", "None of its sides is level or straight up.", Object.assign({ dur:700 }, handCut("cu", { ask:handA("cu", cutBody("cu", "Draw one cut that makes two triangles you can measure.", "You need a base that lies along the squares."), `Two triangles, and they share a base of ${cm(b)}.`, () => Yes(`the cut is ${wd}, so you can count along it.`)) }), { w:[SENT(`Two triangles with the same base: ${cm(b)}.`, { gate:"cu" })] }));
    add("wy", "Why that cut?", "There was one other way to join two corners.", { st0:() => D(), ask:askD("What was wrong with the other cut?", [Y("It leans, so you can’t count how long it is", "neither triangle would have a base that you can read."), ["It makes triangles with a different area", "Together they still make the same shape. You just can’t measure them easily."], ["It makes the wrong number of triangles", "It makes two as well."]]) });
    add("su", "Write the sum", "Each triangle has its own height.", { st0:() => D(), ask:askD("Which sum goes with your cut?", [Y(EL(exSum(F)), `the heights are ${cm(h1)} and ${cm(h2)}.`), [EL(`${WH(b, h1)} + ${WH(b, h2)}`), "That leaves out the ½. Each triangle is half of its box."], [EL(WH(b, hs)), "That is the box around the whole shape."]]), w:[LINE(EL(exSum(F)), { gate:"su" })] });
    add("to", "The whole area", "Work out each piece, and join them.", { st0:() => D(), ask:askD("What is the area of the shape?", [Y(cm2(R.A), `${N(F[0].A)} + ${N(F[1].A)}.`), [cm2(2 * R.A), `That is ${WH(b, hs)}: the box around it.`], [cm2(Math.max(F[0].A, F[1].A)), "That is only one of the triangles."]]), stV:v => D({ ar:v === "a" }), fin:() => D({ ar:1 }), w:[LINE(EL(`${N(F[0].A)} + ${N(F[1].A)} = ${cm2(R.A)}`), { gate:"to", ans:true })] });
    add("bx", "Look at its box", `The box is ${cm(w)} by ${cm(h)}.`, { dur:900, st0:() => D({ x:{ bx:BX, ln:msLn(cutNow(), q.P, null) } }), ask:askD("How much of the box does the shape cover?", [Y("Half of it", `${cm2(R.A)} out of ${cm2(w * h)}.`), ["More than half of it", `The box is ${cm2(w * h)}, and the shape is ${cm2(R.A)}.`], ["Less than half of it", `The box is ${cm2(w * h)}, and the shape is ${cm2(R.A)}.`]]), w:[LINE(`Box: ${EL(`${WH(w, h)} = ${cm2(w * h)}`)}`, { gate:"bx" })] });
    if(set.what) add("al", "Is that luck?", "Its diagonals don’t meet at a right angle, and it isn’t a kite.", { ask:askD("Why is it exactly half?", [Y(`The two heights together go all the way across the box`, `${N(h1)} + ${N(h2)} = ${N(hs)}, so it is ½ × ${N(b)} × ${N(hs)}.`), ["Every shape with four sides is half of its box", "A rectangle that fills its box isn’t."], ["The two triangles are the same size", F[0].A === F[1].A ? "They are here, but it works when they aren’t as well." : `They aren’t: ${cm2(F[0].A)} and ${cm2(F[1].A)}.`]]), w:[LINE(EL(`½ × ${N(b)} × (${N(h1)} + ${N(h2)}) = ${cm2(R.A)}`), { gate:"al" })] });
    if(set.tem) temS(add, "A student says it can’t be done, because there is no formula for this shape. What would you say?", [Y("Cut it into shapes that have one", "one cut was enough."), ["That is right", `You found that it is ${cm2(R.A)}.`], ["Use base × height", "It isn’t a parallelogram. Which side would be the base?"]]);
    live(add, TIP[2]);
  }

  /* ================= TAB 3: MOVE IT ================= */
  /* a piece that the class drags. id: the step · to: how far it has to go · mk(d): the picture with the piece moved by d */
  const mvNow = (id, to) => S.votes[id] != null ? to : S.fd && S.fd.q === S.q && S.fd.by[id] && S.fd.by[id].d || [0, 0];
  const handMv = (id, to, mk, words, after, why) => ({ hands:true, hand:{ to }, st0:() => mk(mvNow(id, to), S.votes[id] == null && S.step === IDX[id]), stV:() => mk(to), fin:() => mk(to), ask:handA(id, `<b>${words}</b>${TIPB("Use your finger, or the mouse.")}`, after, () => Yes(why)) });
  /* ---------------- Sweet: a bump and a gap ---------------- */
  function stepsM1(add, q, R, set){
    const { w, h, d } = q, A = R.A, ex = [-1.2, 0, w + d, h], ln = [{ k:"w", p:[0, 0], q:[w, 0], w:cm(w), n:[0, 1] }, { k:"h", p:[-1.2, 0], q:[-1.2, h], w:cm(h), n:[-1, 0], dm:1 }], mk = (m, hd, t, f) => CO([{ k:"B", P:R.bd, f:"a" }, { k:"T", P:R.pc, f:f || "b", d:m }].concat(t ? [{ k:"A", P:rcP(0, 0, w, h), f:"n", t }] : []), ex, { gr:1, gt:1, ln, wl:cm(12), hd:hd ? [{ k:"T", p:cenP(R.pc, m) }] : [] }), P0 = () => CO([{ k:"W", P:R.P, f:"a" }], ex, { gr:1, gt:1, ln, wl:cm(12) }), nmP = q.t === "t" ? "triangle" : "rectangle", W = { a:`${cm(w)} by ${cm(h)}`, b:`${cm(w + d)} by ${cm(h)}`, c:`${cm(w - d)} by ${cm(h)}` };
    if(set.what) callS(add, q, `It is ${cm(w)} along the bottom, and ${cm(h)} high.`, P0, "Which rectangle has the same area as this shape?", W);
    add("mv", "Move a piece", `There is a gap on one side, and a bump on the other.`, Object.assign({ dur:700, back:set.what ? calledBack("gs", W, "a") : undefined, w:[SENT("The bump fills the gap, and it is a rectangle.", { gate:"mv" })] }, handMv("mv", [-w, 0], mk, "Drag the purple piece into the gap.", "It fits exactly.", "it is a rectangle now, and nothing was added or taken away.")));
    add("ar", "Now the area", "It is a rectangle.", { st0:() => mk([-w, 0]), ask:askD("What is the area of the shape?", [Y(cm2(A), `${WH(w, h)}.`), [cm2((w + d) * h), `That is ${cm(w + d)} long. The bump has moved, so it is only ${cm(w)} long.`], [cm2(2 * (w + h)), "That is how far it is round the rectangle."], [cm2((w - d) * h), "That leaves out the piece that you moved."]]), stV:v => mk([-w, 0], false, v === "a" ? cm2(A) : null), fin:() => mk([-w, 0], false, cm2(A)), w:[LINE(EL(`${WH(w, h)} = ${cm2(A)}`), { gate:"ar", ans:true })] });
    if(set.what) add("nd", "The piece that moved", `It is a ${nmP}.`, { st0:() => mk([0, 0], false, null, "b"), dur:1300, ask:askD(`Did you need to know how big the ${nmP} is?`, [Y("No, you only moved it", "what came off one side went on at the other."), ["Yes, to add it on", "You never added anything. You moved it."], ["Yes, to take it away", "Nothing was taken away. You moved it."]]), w:[SENT("Moving a piece doesn’t change the area.", { gate:"nd" })] });
    if(set.tem) temS(add, `A student says it has more area than the rectangle, because it sticks out. What would you say?`, [Y("It goes in by as much as it sticks out", "the bump fills the gap exactly."), ["That is right", "Look at the other side. There is a gap."], ["It has less area", "The bump makes up for the gap."]]);
    live(add, TIP[3]);
  }
  const cenP = (P, d) => { const n = P.length, x = P.reduce((a, p) => a + p[0], 0) / n, y = P.reduce((a, p) => a + p[1], 0) / n; return [x + (d ? d[0] : 0), y + (d ? d[1] : 0)]; };
  /* ---------------- Mild: an arrow ---------------- */
  function stepsM2(add, q, R, set){
    const { w, h, d } = q, { A, s } = R, m = Math.max(w + d, h), o1 = m * .1, ex = [-o1, 0, w + d, h + o1], ln = [{ k:"w", p:[0, 0], q:[w, 0], w:cm(w), n:[0, 1] }, { k:"h", p:[-o1, 0], q:[-o1, h], w:cm(h), n:[-1, 0], dm:1 }], E = R.pc;
    const mk = (mv, hd, t, f) => CO([{ k:"B", P:R.bd, f:"a" }, { k:"T", P:E, f:f || "b", d:mv }].concat(t ? [{ k:"A", P:rcP(0, 0, w, h), f:"n", t }] : []), ex, { ln:mv[0] ? ln : ln.concat([{ k:"s", p:[w, 0], q:[w + d, h / 2], w:cm(s), n:[.7, .7] }, { k:"t", p:[0, h + o1], q:[w + d, h + o1], w:cm(w + d), n:[0, -1], dm:1 }]), wl:cm(12), hd:hd ? [{ k:"T", p:cenP(E, mv) }] : [] });
    const W0 = () => { const Z = mk([0, 0], false, null, "a"); Z.it = [{ k:"W", P:R.P, f:"a" }]; return Z; };
    add("wp", "Which piece could you move?", "You want to finish with a rectangle.", { dur:700, st0:() => W0(), ask:askD("What could you move to make a rectangle?", [Y("The point, into the notch", "they are the same shape and the same size."), ["The top half, onto the bottom half", "Then you have two layers in one place. The area counts one layer."], ["Nothing. It can’t be done", "Look at the two ends. One goes in, and one sticks out."]]), stV:v => v === "a" ? mk([0, 0], false, null, "b") : W0(), fin:() => mk([0, 0], false, null, "b") });
    add("mv", "Move it", "The point is purple now.", Object.assign({ w:[SENT("The point fills the notch, and it is a rectangle.", { gate:"mv" })] }, handMv("mv", [-w, 0], (z, hd) => mk(z, hd), "Drag the point into the notch.", "It fits exactly.", "it is a rectangle now.")));
    add("wi", "How long is the rectangle?", `You have seen ${cm(w)}, ${cm(w + d)} and ${cm(s)}.`, { st0:() => mk([-w, 0]), ask:askD("How long is the rectangle?", [Y(cm(w), "it is as long as the bottom edge."), [cm(w + d), "That is all the way to the tip, and the tip has moved."], [cm(s), "That is one of the edges that lean."]]), stV:() => mk([-w, 0]), w:[LINE(`Rectangle: ${EL(`${cm(w)} by ${cm(h)}`)}`, { gate:"wi" })] });
    add("ar", "Now the area", `It is ${cm(h)} high.`, { st0:() => mk([-w, 0]), ask:askD("What is the area of the arrow?", [Y(cm2(A), `${WH(w, h)}.`), [cm2((w + d) * h), `That is ${WH(w + d, h)}, all the way to the tip.`], [cm2(w * s), `That uses the ${cm(s)} edge. It leans, so it isn’t the height.`], [cm2(w * h / 2), "That halves it. It is a rectangle, so there is no half."]]), stV:v => v === "a" ? mk([-w, 0], false, cm2(A)) : mk([-w, 0]), fin:() => mk([-w, 0], false, cm2(A)), w:[LINE(EL(`${WH(w, h)} = ${cm2(A)}`), { gate:"ar", ans:true })] });
    if(set.what) add("ot", "The long way", "Someone cuts it into pieces first.", { dur:1300, st0:() => mk([0, 0], false, null, "b"), ask:askD(`They work out the point on its own: ${EL(HB(h, d))}. Do they need it?`, [Y("No. The notch is the same size", `they would take ${cm2(h * d / 2)} away for the notch, and add ${cm2(h * d / 2)} for the point.`), ["Yes, to add it on", "Then they have to take the notch away as well."], ["Yes, because it is a triangle", "It is, but it only fills the notch."]]) });
    if(set.tem) temS(add, `A student says the area is ${EL(WH(w + d, h))}, because the arrow is ${cm(w + d)} long. What would you say?`, [Y("It isn’t that long everywhere", `level with the notch, it is ${cm(w)} from edge to edge. It is ${cm(w)} at the top and the bottom too.`), ["That is right", "Move the point into the notch, and measure it again."], [`It is ½ × ${EL(WH(w + d, h))}`, "Move the point into the notch. It is a whole rectangle."]]);
    live(add, TIP[3]);
  }
  /* ---------------- Medium: paths across a lawn ---------------- */
  function stepsM3(add, q, R, set){
    const { W, H, p, x, e, r, y } = q, { w, h, A } = R, ex = [-W * .06, 0, W, H], LW = rcP(0, 0, W, H), at = v => x + e * v / H;
    const mk = (d, hd, u, o) => { o = o || {}; u = u || 0; return CO([{ k:"L", P:LW, f:"p" }].concat(R.pc.map((P, i) => ({ k:"g" + i, P, f:"g", d:[i % 2 ? d[0] : 0, (i > 1 ? u : 0) + (i % 2 ? d[1] : 0)] })), o.t ? [{ k:"A", P:rcP(0, 0, w, h), f:"n", t:o.t }] : [], o.it || []), ex, { ln:[{ k:"W", p:[0, 0], q:o.wd ? [w, 0] : [W, 0], w:cm(o.wd ? w : W), n:[0, 1] }, { k:"H", p:[-W * .06, 0], q:[-W * .06, o.hd ? h : H], w:cm(o.hd ? h : H), n:[-1, 0], dm:1 }].concat(d[0] ? [] : [{ k:"p", p:[at(H), H], q:[at(H) + p, H], w:cm(p), n:[0, -1], c:CUC.p[1] }], r && !u ? [{ k:"r", p:[W, y], q:[W, y + r], w:cm(r), n:[1, 0], c:CUC.p[1] }] : []), wl:cm(24), hd:hd ? [{ k:"T", p:o.at ? [w / 2, y + r + (H - y - r) / 2 + u] : [W * .82 + d[0], (r ? y : H) / 2 + d[1]] }] : [] }); };
    add("mv", "Slide the lawn", r ? "Two paths cross the lawn." : "A path crosses the lawn.", Object.assign({ dur:700, w:[SENT("The lawn closes up, and there is no gap.", { gate:"mv" })] }, handMv("mv", [-p, 0], (z, hd) => mk(z, hd), "Drag the lawn on the right across the path.", "It fits exactly.", `the path is the same width all the way, so the two edges match.`)));
    add("wi", "How long is the lawn now?", `It was ${cm(W)} long, with the path.`, { st0:() => mk([-p, 0]), ask:askD("How long is the lawn now?", [Y(cm(w), `${N(W)} − ${N(p)}.`), [cm(W), "That was with the path."], [cm(w - p), `The lawn only moved ${cm(p)}.`]]), stV:v => mk([-p, 0], false, 0, { wd:v === "a" }), fin:() => mk([-p, 0], false, 0, { wd:1 }), w:[LINE(EL(`${N(W)} − ${N(p)} = ${cm(w)}`), { gate:"wi" })] });
    if(r) add("up", "Now the other path", `It is ${cm(r)} wide.`, Object.assign({ w:[LINE(EL(`${N(H)} − ${N(r)} = ${cm(h)}`), { gate:"up" })] }, handMv("up", [0, -r], (z, hd) => mk([-p, 0], hd, z[1], { wd:1, hd:z[1] <= -r, at:1 }), "Drag the top of the lawn down across the path.", `Now it is ${cm(h)} from front to back.`, `one rectangle, ${cm(w)} by ${cm(h)}. All of the path is at the edges.`)));
    const F = o => mk([-p, 0], false, r ? -r : 0, Object.assign({ wd:1, hd:r ? 1 : 0 }, o || {}));
    add("ar", "How much lawn is there?", "It is one rectangle.", { st0:() => F(), ask:askD("What is the area of the lawn?", [Y(cm2(A), `${WH(w, h)}.`), [cm2(W * H), "That is the lawn and the paths together."], [cm2(w * H === A ? W * H - p : w * H), w * H === A ? `That takes away ${cm(p)}. The path is an area: ${EL(WH(p, H))}.` : "That still has the second path in it."]]), stV:v => F({ t:v === "a" ? cm2(A) : null }), fin:() => F({ t:cm2(A) }), w:[LINE(EL(`${WH(w, h)} = ${cm2(A)}`), { gate:"ar", ans:true })] });
    if(r) add("ds", "Another way", "Take the paths away from the whole block.", { dur:1300, st0:() => mk([0, 0], false, 0, {}), ask:askD(`A student works out ${EL(`${WH(W, H)} − ${WH(p, H)} − ${WH(W, r)}`)}, and gets ${cm2(R.wa)}. What went wrong?`, [Y("Where the paths cross was taken away twice", `that is ${WH(p, r)} = ${N(p * r)}, and ${N(R.wa)} + ${N(p * r)} = ${N(A)}.`), ["The paths should be added", "The paths aren’t lawn, so they have to go."], ["The path that leans is longer", `It is still ${cm(p)} wide when you measure straight across, and ${cm(H)} from front to back.`]]), w:[LINE(EL(`${N(R.wa)} + ${N(p * r)} = ${cm2(A)}`), { gate:"ds" })] });
    else if(set.what) add("st", "What if the path went straight across?", `It is still ${cm(p)} wide.`, { dur:1300, st0:() => mk([0, 0], false, 0, {}), ask:askD("Would there be more lawn?", [Y("No, the same", `slide it together, and it is still ${cm(w)} by ${cm(h)}.`), ["Yes, because the path is shorter", "Slide the lawn together again. It only depends on how wide the path is, straight across."], ["No, there would be less", `It would still be ${cm(w)} by ${cm(h)}.`]]), w:[SENT("It doesn’t matter which way the path goes.", { gate:"st" })] });
    if(set.tem) temS(add, "A student says you need the length of the path. What would you say?", [Y(`Its width is enough`, `the lawn is ${cm(p)} shorter, wherever the path goes.`), ["That is right", "You slid the lawn together, and nobody measured along the path."], ["You need its area first", `You can find it, but you don’t need it: ${EL(WH(w, h))}.`]]);
    live(add, TIP[3]);
  }
  /* ---------------- Spicy: a card turned about the centre of another ---------------- */
  function stepsM4(add, q, R, set){
    const { s, j } = q, { m, A, th, tr } = R, L = s * .92, SQ = rcP(-m, -m, s, s), O0 = [0, 0], big = a => { const c = Math.cos(a * Math.PI / 180), k = Math.sin(a * Math.PI / 180); return [[0, 0], [L * c, L * k], [L * c - L * k, L * k + L * c], [-L * k, L * c]]; }, ov = z => [[0, 0], [m, z], [m, m], [-z, m]], T1 = [[0, 0], [m, 0], [m, j]], T2 = [[0, 0], [0, m], [-j, m]], ex = (B => [-m - s * .1, -m, B[2], B[3]])(bbP(SQ.concat(big(0), big(th)))), ln = [{ k:"s", p:[-m, -m], q:[m, -m], w:cm(s), n:[0, 1] }, { k:"t", p:[-m, -m], q:[-m, m], w:cm(s), n:[-1, 0] }];
    const F = (t, it, o) => CO([{ k:"S", P:SQ, f:"a" }, { k:"V", P:ov(t ? j : 0), f:"b" }].concat(it || [], [{ k:"C", P:big(t ? th : 0), f:"n", sw:3 }]), ex, Object.assign({ ln, wl:cm(12) }, o || {})), W = { a:"It stays the same", b:"It gets bigger", c:"It gets smaller" };
    const cv = (t, v) => F(t, [], {}).it.map(z => z.k === "V" ? Object.assign({}, z, { t:v }) : z), FV = (t, v, o) => Object.assign(F(t, [], o), { it:cv(t, v) });
    add("st", "Two cards", "One corner of the clear card is at the centre of the green one.", { dur:700, st0:F(0), ask:askD("How much of the green square is covered?", [Y("A quarter of it", `${WH(m, m)} = ${cm2(A)}, out of ${cm2(s * s)}.`), ["Half of it", `Half of it is ${cm2(s * s / 2)}. How many purple squares would fit?`], ["A third of it", "How many purple squares would fit on the green one?"]]), stV:v => v === "a" ? FV(0, cm2(A)) : F(0), fin:() => FV(0, cm2(A)), w:[LINE(EL(`${WH(m, m)} = ${cm2(A)}`), { gate:"st" })] });
    if(set.what) callS(add, q, "It turns about the centre of the green square.", () => FV(1, null), "The clear card has turned. What happens to the part that is covered?", W);
    add("tw", "What went, and what came?", "Compare it with where it was.", { dur:1200, st0:() => F(1, [{ k:"T1", P:T1, f:"x", dash:1 }, { k:"T2", P:T2, f:"c" }]), ask:ms(1500, askD("The pink triangle isn’t covered any more. The yellow one is covered now. Which is bigger?", [Y("They are the same size", "give the pink one a quarter turn, and it lands on the yellow one."), ["The pink one", `Each of them is ${cm(m)} along one side and ${cm(j)} along another, with a right angle between.`], ["The yellow one", `Each of them is ${cm(m)} along one side and ${cm(j)} along another, with a right angle between.`]])), stV:v => F(1, [{ k:"T1", P:T1, f:"x", dash:1, r:v === "a" ? 90 : 0, c:[0, 0] }, { k:"T2", P:T2, f:"c" }]), fin:() => F(1, [{ k:"T1", P:T1, f:"x", dash:1, r:90, c:[0, 0] }, { k:"T2", P:T2, f:"c" }]), w:[SENT("What came on is the same size as what went off.", { gate:"tw" })] });
    add("ar", "So how much is covered now?", "One piece went, and one piece came.", { dur:900, st0:() => FV(1, null), back:set.what ? calledBack("gs", W, "a") : undefined, ask:askD("What is the area of the purple shape?", [Y(cm2(A), `${N(A)} − ${N(tr)} + ${N(tr)}.`), [cm2(A - tr), "That only counts what went. The yellow piece came on."], [cm2(A + tr), "That only counts what came. The pink piece went."]]), stV:v => FV(1, v === "a" ? cm2(A) : null), fin:() => FV(1, cm2(A)), w:[LINE(EL(`${N(A)} − ${N(tr)} + ${N(tr)} = ${cm2(A)}`), { gate:"ar", ans:true })] });
    if(set.what) add("an", "Turn it any way you like", "The corner stays at the centre.", { ask:askD("Is it always a quarter?", [Y("Yes", "whatever goes off at one edge comes on at the next, a quarter turn away."), ["Only when the card is straight", "It has turned, and it is still a quarter."], ["No. It depends how far it turns", "The two triangles change together, so they are always the same size."]]), w:[SENT("Always a quarter of the green square.", { gate:"an" })] });
    if(set.tem) temS(add, "A student says there is no formula for the purple shape, so nobody can find its area. What would you say?", [Y("Move a piece, and it is a square", `then it is ${WH(m, m)}.`), ["That is right", `You found that it is ${cm2(A)}.`], ["Multiply its four sides", "That doesn’t give an area. Move a piece, and look again."]]);
    live(add, TIP[3]);
  }

  /* ================= TAB 4: ON THE GROUND ================= */
  const hsLn = (q, o) => { const u = q.W * .08; return [{ k:"W", p:[0, 0], q:[q.W, 0], w:cm(q.W), n:[0, 1] }, { k:"h", p:[q.W, 0], q:[q.W, q.h], w:cm(q.h), n:[1, 0] }, { k:"T", p:[-u, 0], q:[-u, q.T], w:cm(q.T), n:[-1, 0], dm:1 }].concat(q.s ? [{ k:"s", p:[q.W, q.h], q:[q.W / 2, q.T], w:cm(q.s), n:[.6, -.8] }] : [], o || []); }, hsX = q => [-q.W * .08, 0, q.W, q.T], hsR = (q, R, w) => ({ k:"rh", p:[q.W / 2, q.T], q:[q.W / 2, q.h], w, sw:.15, dash:1, c:CUC.b[1], ra:[[1, 0], [0, 1]] });
  /* ---------------- Sweet: a house front ---------------- */
  function stepsGh(add, q, R, set){
    const { W, h, T, s } = q, { r, wl, ro, A } = R, it2 = t => [{ k:"R", P:rcP(0, 0, W, h), f:"a", t:t ? cm2(wl) : null }, { k:"F", P:[[0, h], [W, h], [W / 2, T]], f:"b", t:t ? cm2(ro) : null }], F = (o, i, l) => CO(i || [{ k:"W", P:R.P, f:"a" }], hsX(q), Object.assign({ ln:hsLn(q, l), wl:cm(12.5) }, o || {}));
    add("pi", "How do you see it?", "It is the front of a house.", { dur:700, st0:F(), ask:askD("What shapes is it made of?", [Y("A rectangle, and a triangle on top", "the wall, and the part under the roof."), ["A square, and a kite on top", "Look at the top part. It has three sides."], ["Two triangles", "The walls go straight up, so the bottom part has four sides."]]), stV:v => v === "a" ? F({}, it2()) : F(), fin:() => F({}, it2()), w:[SENT("A rectangle and a triangle.", { gate:"pi" })] });
    add("hi", "How high is the triangle?", `The wall is ${cm(h)}, and it is ${cm(T)} to the very top.`, { st0:() => F({}, it2(), [hsR(q, R, "?")]), ask:askD("How high is the triangle?", [Y(cm(r), `${N(T)} − ${N(h)}.`), [cm(T), "That is all the way from the ground."], [cm(s), "That is the edge of the roof. It leans."], [cm(h), "That is the wall."]]), stV:v => F({}, it2(), [hsR(q, R, v === "a" ? cm(r) : "?")]), fin:() => F({}, it2(), [hsR(q, R, cm(r))]), w:[LINE(EL(`${N(T)} − ${N(h)} = ${cm(r)}`), { gate:"hi" })] });
    const G9 = o => F({}, it2(o), [hsR(q, R, cm(r))]);
    add("su", "Write the sum", "One part for each piece.", { st0:() => G9(), ask:askD("Which sum goes with it?", [Y(EL(`${WH(W, h)} + ${HB(W, r)}`), "a rectangle, and a triangle."), [EL(`${WH(W, h)} + ${WH(W, r)}`), "That leaves out the ½. A triangle is half of its box."], [EL(`${WH(W, h)} + ${HB(W, T)}`), `The triangle is only ${cm(r)} high.`]]), w:[LINE(EL(`${WH(W, h)} + ${HB(W, r)}`), { gate:"su" })] });
    add("to", "The whole front", "Work out each piece, and join them.", { st0:() => G9(), ask:askD("What is the area of the front?", [Y(cm2(A), `${N(wl)} + ${N(ro)}.`), [cm2(wl + 2 * ro), "That leaves out the ½ for the triangle."], [cm2(wl), "That is only the rectangle."]]), stV:v => G9(v === "a"), fin:() => G9(1), w:[LINE(EL(`${N(wl)} + ${N(ro)} = ${cm2(A)}`), { gate:"to", ans:true })] });
    if(set.what) add("sl", `What is the ${cm(s)} for?`, "You didn’t use it.", { ask:askD(`When would you need the ${cm(s)}?`, [Y("To put lights along the edge of the roof", `two edges: 2 × ${N(s)} = ${cm(2 * s)}.`), ["To paint the front", "Painting is an area. You found it without this length."], ["Never. It is a mistake", "It is a real length. It answers a different question."]]) });
    if(set.tem) temS(add, `A student says the area is ${EL(WH(W, T))}. What would you say?`, [Y("That is the box around the house", "it counts the sky on both sides of the roof."), ["That is right", "Draw that rectangle round the house. It has empty corners."], [`It is ½ × ${EL(WH(W, T))}`, "That is a triangle from the ground to the top."]]);
    live(add, TIP[4]);
  }
  /* ---------------- Mild: take away the door and the windows ---------------- */
  function stepsGw(add, q, R, set){
    const { W, h, T, dr, wn } = q, { r, wl, ro, fr, da, wa, ho, A } = R, OP = (f, wn) => [{ k:"D", P:rcP(dr[0], 0, dr[1], dr[2]), f, dash:0 }].concat(wn.map((z, i) => ({ k:"N" + i, P:rcP(...z), f, dash:0 }))), dl = wn => [{ k:"dw", p:[dr[0] + dr[1], 0], q:[dr[0] + dr[1], dr[2]], w:cm(dr[2]), n:[1, 0], c:CUC.x[1] }, { k:"dv", p:[dr[0], dr[2]], q:[dr[0] + dr[1], dr[2]], w:cm(dr[1]), n:[0, -1], c:CUC.x[1] }].concat(wn.length < 2 ? [{ k:"nw", p:[wn[0][0], wn[0][1] + wn[0][3]], q:[wn[0][0] + wn[0][2], wn[0][1] + wn[0][3]], w:cm(wn[0][2]), n:[0, -1], c:CUC.x[1] }, { k:"nh", p:[wn[0][0], wn[0][1]], q:[wn[0][0], wn[0][1] + wn[0][3]], w:cm(wn[0][3]), n:[-1, 0], c:CUC.x[1] }] : [{ k:"nw", p:[wn[1][0], wn[1][1] + wn[1][3]], q:[wn[1][0] + wn[1][2], wn[1][1] + wn[1][3]], w:cm(wn[1][2]), n:[0, -1], c:CUC.x[1] }, { k:"nh", p:[wn[1][0], wn[1][1]], q:[wn[1][0], wn[1][1] + wn[1][3]], w:cm(wn[1][3]), n:[-1, 0], c:CUC.x[1] }]);
    const F = (o, f, t, mv) => { const W2 = mv ? wn.map((z, i) => i ? z : [mv].concat(z.slice(1))) : wn; return CO([{ k:"W", P:R.P, f:"a", t:t || null, tp:[W / 2, h + r * .36] }].concat(OP(f || "w", W2)), hsX(q), Object.assign({ ln:hsLn(q, dl(W2).filter(z => !mv || nw > 1 || z.k[0] === "n").map(z => mv && nw < 2 && z.k === "nh" ? Object.assign(z, { p:[z.p[0] + W2[0][2], z.p[1]], q:[z.q[0] + W2[0][2], z.q[1]], n:[1, 0] }) : z)), wl:cm(12.5) }, o || {})); }, nx = dr[0] + dr[1] + (wn.length > 1 ? 1.1 : .6), nw = wn.length, two = nw > 1, HO = [WH(dr[1], dr[2])].concat(wn.map(z => WH(z[2], z[3]))).join(" + ");
    add("fr", "The whole front first", `Under the roof there is a triangle, ${N(T)} − ${N(h)} = ${cm(r)} high.`, { dur:700, st0:F(), ask:askD("What is the area of the whole front, with the door and the glass?", [Y(cm2(fr), `${WH(W, h)} + ${HB(W, r)} = ${N(wl)} + ${N(ro)}.`), [cm2(wl + 2 * ro), "That leaves out the ½ for the triangle."], [cm2(wl), "That is only the rectangle."]]), w:[LINE(EL(`${N(wl)} + ${N(ro)} = ${cm2(fr)}`), { gate:"fr" })] });
    add("ho", "What won’t you paint?", two ? "One door and two windows." : "One door and one window.", { st0:() => F({}, "x"), ask:askD(`How much of the front is door and glass?`, [Y(cm2(ho), `${HO}.`), [cm2(two ? da + wa[0] : wa[0] + da + 1), two ? "That is only one of the windows." : "Work out the door, and then the window."], [cm2(da), "That is only the door."]]), w:[LINE(EL(`${HO} = ${cm2(ho)}`), { gate:"ho" })] });
    add("to", "How much is there to paint?", "Take away what you don’t paint.", { st0:() => F({}, "x"), ask:askD("How much is there to paint?", [Y(cm2(A), `${N(fr)} − ${N(ho)}.`), [cm2(fr + ho), "That adds the door and the glass. They are part of the front already."], [cm2(fr), "That paints the door and the glass as well."]]), stV:v => F({}, "x", v === "a" ? cm2(A) : null), fin:() => F({}, "x", cm2(A)), w:[LINE(EL(`${N(fr)} − ${N(ho)} = ${cm2(A)}`), { gate:"to", ans:true })] });
    if(set.what) add("mo", "Move the window", "Somebody wants it closer to the door.", { ask:askD("How much is there to paint now?", [Y("The same", "the window takes away just as much, wherever it is."), ["More", "The window is the same size. It has only moved."], ["You have to measure everything again", "Nothing has changed size."]]), stV:v => F({}, "x", cm2(A), v === "a" ? nx : 0), fin:() => F({}, "x", cm2(A), nx), w:[SENT("It doesn’t matter where the piece that you take away is.", { gate:"mo" })] });
    if(set.tem) temS(add, "A student cuts the wall into eight rectangles, all round the door and the window. What would you say?", [Y("It works, but taking away is quicker", "you only need the whole front, the door and the window."), ["It gives a different answer", "It is the same wall, so it has the same area."], ["That is the only way to do it", `You did ${EL(`${N(fr)} − ${N(ho)}`)}.`]]);
    live(add, TIP[4]);
  }
  /* ---------------- Medium: parking bays ---------------- */
  function stepsGp(add, q, R, set){
    const { n, b, d, e, c } = q, { one, A, co, sl, tr } = R, W = R.W, ex = [0, 0, W, d], T = (k, P, o) => Object.assign({ k, P, f:"s" }, o || {}), F = (o, t, i2) => CO(R.bay.map((P, i) => ({ k:"y" + i, P, f:t && t.all || i === 0 && t && t.one ? "g" : "w", t:t && t.t && (t.all ? i === (n >> 1) : i === 0) ? t.t : null })).concat(i2 || [T("T1", R.T1), T("T2", R.T2)]), ex, Object.assign({ ln:[{ k:"b", p:[0, 0], q:[b, 0], w:cm(b), n:[0, 1] }, { k:"d", p:[W, 0], q:[W, d], w:cm(d), n:[1, 0] }, { k:"s", p:[(n - 1) * b, 0], q:[(n - 1) * b + e, d], w:cm(sl) }], wl:cm(12.5) }, o || {}));
    add("on", "One parking bay", `It is ${cm(b)} wide along the kerb.`, { dur:700, st0:F({}, { one:1 }), ask:askD("What is the area of one bay?", [Y(cm2(one), `it is a parallelogram: ${WH(b, d)}.`), [cm2(b * sl), `${cm(sl)} is the line that leans. The bay is ${cm(d)} from the kerb to the back.`], [cm2(one / 2), "That halves it. A triangle would need the half."]]), stV:v => F({}, { one:1, t:v === "a" ? cm2(one) : null }), fin:() => F({}, { one:1, t:cm2(one) }), w:[LINE(`One bay: ${EL(`${WH(b, d)} = ${cm2(one)}`)}`, { gate:"on" })] });
    add("al", `All ${wdN2(n) === String(n) ? n : wdN2(n)} of them`, "They are all the same.", { st0:F({}, { all:1 }), ask:askD(`What is the area of all ${n} bays?`, [Y(cm2(A), `${N(n)} × ${N(one)}.`), [cm2(W * d), "That is the whole strip. The two ends aren’t bays."], [cm2(A + one), "Count the bays again."]]), stV:v => F({}, { all:1, t:v === "a" ? cm2(A) : null }), fin:() => F({}, { all:1, t:cm2(A) }), w:[LINE(EL(`${N(n)} × ${N(one)} = ${cm2(A)}`), { gate:"al" })] });
    add("co", "What will it cost?", `Green paint for the ground costs ${$$(c)} for each square metre.`, { ask:askD("How much will it cost to paint the bays?", [Y($$(co), `${N(A)} × ${$$(c)}.`), [$$(n * c), `That is ${$$(c)} for each bay. It is ${$$(c)} for each square metre.`], [$$(A + c), "That adds the price. Every square metre costs the same, so multiply."]]), w:[LINE(EL(`${N(A)} × ${$$(c)} = ${$$(co)}`), { gate:"co", ans:true })] });
    if(set.what) add("en", "The two ends", "They aren’t painted. A garden could go there.", { dur:900, st0:F({}, { all:1 }, [T("T1", R.T1, { f:"c" }), T("T2", R.T2, { f:"c" })]), ask:ms(1700, askD("How much ground do the two ends take up together?", [Y(cm2(tr), `slide one of them along, and they make a rectangle: ${WH(e, d)}.`), [cm2(tr / 2), "That is only one of them."], [cm2(2 * tr), "Together they make one rectangle, not two."]])), stV:v => F({}, { all:1 }, [T("T1", R.T1, { f:"c", d:v === "a" ? [n * b, 0] : [0, 0], lift:v === "a" ? 0 : 0 }), T("T2", R.T2, { f:"c" })]), fin:() => F({}, { all:1 }, [T("T1", R.T1, { f:"c", d:[n * b, 0] }), T("T2", R.T2, { f:"c" })]), w:[LINE(`Both ends: ${EL(`${WH(e, d)} = ${cm2(tr)}`)}`, { gate:"en" })] });
    if(set.tem) temS(add, `A student uses ${cm(sl)}, because that is how long the painted line is. What would you say?`, [Y("Use the height, straight across from the kerb", `it is ${cm(d)}. The line leans, so it is longer.`), ["That is right", "Push a bay up straight, and it is only as deep as the height."], ["Use half of it", "Half is for triangles."]]);
    live(add, TIP[4]);
  }
  /* ---------------- Medium: a kite on a banner ---------------- */
  function stepsGk(add, q, R, set){
    const { W, H, x, y, c } = q, { bx, ka, A, co, K } = R, F = (f, t, tk) => CO([{ k:"B", P:rcP(0, 0, W, H), f:"d", t:t || null }, { k:"K", P:K, f:f || "c", t:tk || null }], [0, 0, W, H], { ln:[{ k:"W", p:[0, 0], q:[W, 0], w:cm(W), n:[0, 1] }, { k:"H", p:[W, 0], q:[W, H], w:cm(H), n:[1, 0] }, { k:"x", p:K[3], q:K[1], w:cm(x), c:CUC.c[1], sw:.15, dash:1 }, { k:"y", p:K[0], q:K[2], w:cm(y), c:CUC.c[1], sw:.15, dash:1 }], wl:cm(12.5) }), c2 = K.map((p, i) => i % 2 ? [p[0], K[0][1] + y * .4] : p);
    add("ka", "The kite first", "It is painted yellow already.", { dur:700, st0:F(), ask:askD("What is the area of the kite?", [Y(cm2(ka), `it is half of its box: ${HB(x, y)}.`), [cm2(2 * ka), `That is ${WH(x, y)}: the box around the kite.`], [cm2(x + y), "That adds the two diagonals."], [cm2(ka / 2), "That halves it twice."]]), stV:v => F("c", null, v === "a" ? cm2(ka) : null), fin:() => F("c", null, cm2(ka)), w:[LINE(`Kite: ${EL(`${HB(x, y)} = ${cm2(ka)}`)}`, { gate:"ka" })] });
    add("bg", "Now the blue", `The whole banner is ${WH(W, H)} = ${cm2(bx)}.`, { st0:F("c", null, cm2(ka)), ask:askD("How much blue can you see?", [Y(cm2(A), `${N(bx)} − ${N(ka)}.`), [cm2(bx), "That is the whole banner. The kite covers some of it."], [cm2(bx + ka), "That adds the kite. It is on top of the banner, not beside it."], [cm2(bx - 2 * ka), "That takes away the kite’s box. The kite is only half of it."]].filter(z => !/−|-\d/.test(z[0]))), stV:v => F("c", v === "a" ? cm2(A) : null, cm2(ka)), fin:() => F("c", cm2(A), cm2(ka)), w:[LINE(EL(`${N(bx)} − ${N(ka)} = ${cm2(A)}`), { gate:"bg" })] });
    add("co", "What will it cost?", `Blue paint costs ${$$(c)} for each square metre.`, { ask:askD("How much will the blue paint cost?", [Y($$(co), `${N(A)} × ${$$(c)}.`), [$$(bx * c), "That paints under the kite as well."], [$$(A + c), "That adds the price. Every square metre costs the same, so multiply."], [$$(ka * c), "That is for the kite."]]), w:[LINE(EL(`${N(A)} × ${$$(c)} = ${$$(co)}`), { gate:"co", ans:true })] });
    if(set.what) add("sh", "Change the kite", "Its diagonals stay the same, and they cross lower down.", { dur:1300, st0:() => { const Z = F("c"); Z.it[1] = Object.assign({}, Z.it[1], { P:c2 }); Z.ln[2] = Object.assign({}, Z.ln[2], { p:c2[3], q:c2[1] }); return Z; }, ask:askD("Do you need more blue paint now?", [Y("No, the same", `the kite is still ${HB(x, y)}, so it covers just as much.`), ["Yes, because the kite is shorter at the bottom", "It is longer at the top by the same amount."], ["No, you need less", "The kite covers the same amount as before."]]), w:[SENT("Same diagonals, so the same area.", { gate:"sh" })] });
    if(set.tem) temS(add, "A student cuts the blue into four pieces, one at each corner. What would you say?", [Y("You don’t know how to measure those pieces", "take the kite away from the whole banner instead."), ["That is the best way", "Which lengths would you need for them? Nobody has measured those."], ["There is no blue at the corners", "Look at the banner. All four corners are blue."]]);
    live(add, TIP[4]);
  }
  /* ---------------- Spicy: a block of land ---------------- */
  function stepsGl(add, q, R, set){
    const { a, b, h, hs, dr, c } = q, { bk, ha, da, A, co } = R, F = (o, t) => CO([{ k:"B", P:R.P, f:"g", t:t || null }, { k:"D", P:R.D, f:"s", t:o && o.t ? cm2(da) : null }, { k:"H", P:R.H, f:"e", t:o && o.t ? cm2(ha) : null }], [-b * .05, 0, b, h], { ln:[{ k:"b", p:[0, 0], q:[b, 0], w:cm(b), n:[0, 1] }, { k:"a", p:[0, h], q:[a, h], w:cm(a), n:[0, -1] }, { k:"h", p:[-b * .05, 0], q:[-b * .05, h], w:cm(h), n:[-1, 0], dm:1 }].concat(o && o.nl ? [] : [{ k:"x", p:[hs[0], hs[1] + hs[3]], q:[hs[0] + hs[2], hs[1] + hs[3]], w:cm(hs[2]), n:[0, -1], c:CUC.e[1] }, { k:"y", p:[hs[0], hs[1]], q:[hs[0], hs[1] + hs[3]], w:cm(hs[3]), n:[-1, 0], c:CUC.e[1] }, { k:"w", p:[dr[0], 0], q:[dr[0] + dr[1], 0], w:cm(dr[1]), n:[0, -1], c:CUC.s[1] }, { k:"d", p:[dr[0] + dr[1] + b * .05, 0], q:[dr[0] + dr[1] + b * .05, dr[3]], w:cm(dr[3]), n:[1, 0], dm:1, c:CUC.s[1] }]), wl:cm(12.5) });
    add("bk", "The whole block first", "The front and the back are parallel.", { dur:700, st0:F(), ask:askD("What is the area of the whole block?", [Y(cm2(bk), `it is a trapezium: ${FT(a, b, h)}.`), [cm2((a + b) * h), "That leaves out the ½. It uses the front and the back together."], [cm2(b * h), "It is only that wide at the front."]]), w:[LINE(`Block: ${EL(`${FT(a, b, h)} = ${cm2(bk)}`)}`, { gate:"bk" })] });
    add("dr", "The driveway", `It is ${cm(dr[1])} wide along the street, and it leans.`, { ask:askD("What is the area of the driveway?", [Y(cm2(da), `it is a parallelogram: ${WH(dr[1], dr[3])}.`), [cm2(da / 2), "That halves it. A triangle would need the half."], [cm2((dr[1] + dr[2]) * dr[3]), "Leaning doesn’t make it any wider."]]), stV:v => F({ t:v === "a" }), fin:() => F({ t:1 }), w:[LINE(`Driveway: ${EL(`${WH(dr[1], dr[3])} = ${cm2(da)}`)}`, { gate:"dr" }), LINE(`House: ${EL(`${WH(hs[2], hs[3])} = ${cm2(ha)}`)}`, { gate:"dr" })] });
    add("gr", "How much grass?", `The house is ${WH(hs[2], hs[3])} = ${cm2(ha)}.`, { st0:F({ t:1 }), ask:askD("How much grass is there?", [Y(cm2(A), `${N(bk)} − ${N(ha)} − ${N(da)}.`), [cm2(bk - ha), "There is no grass on the driveway."], [cm2(bk - ha + da), "The driveway was added. Take it away as well."]]), stV:v => F({ t:1 }, v === "a" ? cm2(A) : null), fin:() => F({ t:1 }, cm2(A)), w:[LINE(EL(`${N(bk)} − ${N(ha)} − ${N(da)} = ${cm2(A)}`), { gate:"gr" })] });
    add("co", "What will it cost?", `Turf costs ${$$(c)} for each square metre.`, { ask:askD("How much will the turf cost?", [Y($$(co), `${N(A)} × ${$$(c)}.`), [$$(bk * c), "That puts turf under the house and the driveway."], [$$(A + c), "That adds the price. Every square metre costs the same, so multiply."]]), w:[LINE(EL(`${N(A)} × ${$$(c)} = ${$$(co)}`), { gate:"co", ans:true })] });
    if(set.what) add("st", "A straight driveway", `It is still ${cm(dr[1])} wide, and it still goes back ${cm(dr[3])}.`, { ask:askD("Would you need more turf if the driveway went straight back?", [Y("No, the same", `${WH(dr[1], dr[3])} again. Leaning doesn’t change its area.`), ["Yes, because it is shorter", "Its edges are shorter, but its base and its height are the same."], ["No, you would need less", "The driveway takes up the same amount of ground."]]) });
    if(set.tem) temS(add, "A student cuts the grass into pieces, and finds each one. What would you say?", [Y("It can be done, but most of the pieces have lengths that nobody has measured", "take away what isn’t grass instead."), ["That is the only way", "You found it by taking two pieces away."], ["The answer would be different", "It is the same grass, so it has the same area."]]);
    live(add, TIP[4]);
  }
  /* ---------------- Spicy: a path round a pool ---------------- */
  function stepsGb(add, q, R, set){
    const { L, W, b, c, v } = q, { ol, ow, ou, po, A, g, n, co } = R, cn = [[ol, b, 0, 0], [ol, b, 0, W + b], [b, W, 0, b], [b, W, L + b, b]].map((z, i) => ({ k:"s" + i, P:rcP(z[2], z[3], z[0], z[1]), f:i < 2 ? "p" : "c", t:null })), F = (o, it, t) => CO((it || [{ k:"O", P:R.O, f:"p", t:t || null, tp:[ol / 2, ow - b / 2] }]).concat([{ k:"I", P:R.I, f:"d" }]), [0, 0, ol, ow], { ln:[{ k:"L", p:[b, b], q:[b + L, b], w:cm(L), n:[0, -1], c:CUC.d[1] }, { k:"W", p:[b, b], q:[b, b + W], w:cm(W), n:[1, 0], c:CUC.d[1] }, { k:"b", p:[ol, b + W / 2], q:[b + L, b + W / 2], w:cm(b), sw:.14, c:CUC.p[1] }].concat(o && o.o ? [{ k:"ol", p:[0, 0], q:[ol, 0], w:cm(ol), n:[0, 1] }, { k:"ow", p:[0, 0], q:[0, ow], w:cm(ow), n:[-1, 0] }] : []), wl:cm(12.5) });
    add("ou", "How big is the outside?", `The path is ${cm(b)} wide all the way round.`, { dur:700, st0:F(), ask:askD("How long and how wide is it, from outside to outside?", [Y(`${cm(ol)} by ${cm(ow)}`, `there is ${cm(b)} of path at both ends, so add ${N(2 * b)} each way.`), [`${cm(L + b)} by ${cm(W + b)}`, "There is path at both ends, not only at one."], [`${cm(L)} by ${cm(W)}`, "That is the pool."]]), stV:z => F({ o:z === "a" }), fin:() => F({ o:1 }), w:[LINE(`Outside: ${EL(`${cm(ol)} by ${cm(ow)}`)}`, { gate:"ou" })] });
    add("pa", "Now the path", "The outside, without the pool.", { st0:F({ o:1 }), ask:askD("What is the area of the path?", [Y(cm2(A), `${WH(ol, ow)} − ${WH(L, W)} = ${N(ou)} − ${N(po)}.`), [cm2(ou), "That is the path and the pool together."], [cm2(2 * (L + W) * b), "That forgets the four corners."], [cm2(po), "That is the pool."]]), stV:z => F({ o:1 }, null, z === "a" ? cm2(A) : null), fin:() => F({ o:1 }, null, cm2(A)), w:[LINE(EL(`${N(ou)} − ${N(po)} = ${cm2(A)}`), { gate:"pa" })] });
    add("bx", "How many boxes?", `One box of pavers covers ${cm2(c)}, and costs ${$$(v)}.`, { ask:askD("How many boxes do you have to buy?", [Y(`${n} boxes`, near(g, n) ? `${N(A)} ÷ ${N(c)} = ${N(n)}.` : `${N(A)} ÷ ${N(c)} ${eqW(g)} ${N2(g)}, and you can’t buy part of a box.`), [`${n - 1} boxes`, `${n - 1} boxes only cover ${cm2((n - 1) * c)}.`], [`${N(A)} boxes`, `That is one box for each square metre. Each box covers ${cm2(c)}.`]]), w:[LINE(EL(`${N(A)} ÷ ${N(c)} ${eqW(g)} ${N2(g)}`), { gate:"bx" })].concat(near(g, n) ? [] : [LINE(`${n} boxes`, { gate:"bx" })]) });
    add("co", "What will it cost?", `${n} boxes, at ${$$(v)} each.`, { ask:askD("How much will the pavers cost?", [Y($$(co), `${n} × ${$$(v)}.`), [$$(A * v), "That is one box for each square metre."], [$$(n + v), "That adds. Each box costs the same, so multiply."]]), w:[LINE(EL(`${n} × ${$$(v)} = ${$$(co)}`), { gate:"co", ans:true })] });
    if(set.what) add("ct", "Another way", "Cut the path into four strips.", { dur:900, st0:F({ o:1 }, cn), ask:askD("Which sum goes with these four strips?", [Y(EL(`2 × ${WH(ol, b)} + 2 × ${WH(W, b)}`), `${N(2 * ol * b)} + ${N(2 * W * b)} = ${N(A)} again.`), [EL(`2 × ${WH(ol, b)} + 2 × ${WH(ow, b)}`), "That counts the four corners twice."], [EL(`2 × ${WH(L, b)} + 2 × ${WH(W, b)}`), "That leaves out the four corners."]]), w:[LINE(EL(`${N(2 * ol * b)} + ${N(2 * W * b)} = ${cm2(A)}`), { gate:"ct" })] });
    if(set.tem) temS(add, `A student says the path is ${EL(`2 × (${N(L)} + ${N(W)}) × ${N(b)}`)}, because that is how far it is round the pool. What would you say?`, [Y("It misses the four corners", `each one is ${WH(b, b)}, so it is ${cm2(4 * b * b)} short.`), ["That is right", `Then it would be ${cm2(2 * (L + W) * b)}, and it is ${cm2(A)}.`], ["Use how far it is round the outside", "Then the corners are counted twice."]]);
    live(add, TIP[4]);
  }
  const STEPS = { s1:stepsS1, s2:stepsS2, s3:stepsS3, s4:stepsS4, c1:stepsC, c2:stepsC, c3:stepsC, c4:stepsC4, m1:stepsM1, m2:stepsM2, m3:stepsM3, m4:stepsM4, gh:stepsGh, gw:stepsGw, gp:stepsGp, gk:stepsGk, gl:stepsGl, gb:stepsGb };
  function stepsFor(add0, q, R, set){ const add1 = mixAdd(add0, q), add = (id, t, tip, o) => { const a = o && o.ask; if(a){ a.q = nd(a.q); if(a.why) Object.keys(a.why).forEach(k => { a.why[k] = nd(a.why[k]); }); } add1(id, NU(t), NU(tip), o); }; UL_ = isG(q) ? "m" : "cm"; STEPS[q.k](add, q, R, set); }
  /* ---------------- which picture, on which step ---------------- */
  const askOf = (s, v) => s.ask && s.stV && v != null ? s.stV(v) : null, f0 = z => typeof z === "function" ? z() : z;
  const cardSt = () => { const s = ST[1]; return s && s.st0 ? f0(s.st0) : CO([], [0, 0, 8, 6]); };
  const preS = k => k <= 0 ? cardSt() : ST[k].st0 ? f0(ST[k].st0) : finS(k - 1), finS = k => k <= 0 ? cardSt() : S.votes[ST[k].id] == null && ST[k].fin ? ST[k].fin() : ST[k].fin ? ST[k].fin() : askOf(ST[k], ST[k].ask && ST[k].ask.ok) || preS(k), disS = k => k <= 0 ? cardSt() : askOf(ST[k], S.votes[ST[k].id]) || preS(k);
  const shS = (sp, b, A, B, t) => coS(sp, b, A, B, t);
  function sceneRaw(k){
    G.co = null; const sp = [], b = G.card ? { x:G.u * .5, y:G.u * .3, w:G.W - G.u, h:G.H - G.u * .6 } : roomK(k); if(innerHeight < 500 && !G.card) b.h = Math.min(b.h, Math.max(230, innerHeight - 40));
    if(G.card || k === 0){ G.rc = { x0:b.x, x1:b.x + b.w, y0:b.y, y1:b.y + b.h }; const c = cardSt(); shS(sp, b, c, c, 1); return sp; }
    const s = ST[k]; G.rc = { x0:b.x - 2, x1:b.x + b.w + 2, y0:b.y, y1:b.y + b.h }; if(G.e < 1){ shS(sp, b, disS(k - 1), isS(k, "live") ? liveSt(needLive()) : preS(k), G.e); return sp; }
    const L = liveAt(k); if(L){ const B = liveSt(L), lm = S.lm && S.run && S.run.lm ? S.lm : null; shS(sp, b, lm ? lm.A : B, B, lm ? ease(lm.t) : 1); lineS(sp, L.F); return sp; }
    const B = preS(k), v = S.votes[s.id], C = askOf(s, v); if(!C){ shS(sp, b, B, B, 1); if(s.hand && WAY[s.id] != null) lineS(sp, FD(s.id)); return sp; }
    const t = RV.id === s.id && RV.key === qKey ? RV.t : 1; if(t < 1) shS(sp, b, RV.st || (RV.from != null ? askOf(s, RV.from) || B : B), C, ease(t)); else shS(sp, b, C, C, 1); return sp;
  }
  /* the line that is being drawn, and the place where one starts */
  function lineS(sp, F){ const D = S.drag; if(D && D.w === "cut") sp.push(rawS("dl", `<line x1="${f1(D.a[0])}" y1="${f1(D.a[1])}" x2="${f1(D.b[0])}" y2="${f1(D.b[1])}" stroke="#fff" stroke-width="8" stroke-linecap="round"/><line x1="${f1(D.a[0])}" y1="${f1(D.a[1])}" x2="${f1(D.b[0])}" y2="${f1(D.b[1])}" stroke="${HVC.mid}" stroke-width="4.5" stroke-linecap="round"/>`, { z:4 })); else if(F && F.st && G.co){ const p = G.co.M(F.st); sp.push(rawS("dl", `<circle cx="${f1(p[0])}" cy="${f1(p[1])}" r="9" fill="${HVC.mid}" opacity=".35"/><circle cx="${f1(p[0])}" cy="${f1(p[1])}" r="4.500" fill="${HVC.mid}"/>`, { z:4 })); } }

  /* ---------------- hands ---------------- */
  const moved = () => { REST.clear(); topSig = ""; }, handNow = () => { const s = ST[S.step]; return s && s.hand && atRest() && S.votes[s.id] == null && !(S.run && S.run.lm) ? s : null; }, gameOn = () => isS(S.step, "live") && S.set.tab === 2 && needLive().ph === "p";
  const nearH = p => { if(!liveOn() || !atRest() || S.run && S.run.lm) return null; let best = null, D = Math.max(28, G.u * 1.6); G.handles.forEach(h => { const d = dist(p, [h.x, h.y]); if(d < D){ D = d; best = h; } }); return best ? { w:best.k, dx:best.x - p[0], dy:best.y - p[1] } : null; };
  const tgHit = p => { const L = needLive(); if(!(S.set.tab === 3 && L.md === "p") || !G.co) return -1; const z = G.co.inv(p); let B = -1, D = .9; for(let i = L.pc.length - 1; i >= 0; i--){ const Q = tgP(L.pc[i]); if(inP(Q, z)) return i; const d = onE(Q, z).d; if(d < D){ D = d; B = i; } } return B; };
  function handDown(p){
    const s = handNow(); if(s && WAY[s.id] != null || gameOn() && !(S.run && S.run.lm)){ S.drag = { w:"cut", a:p, b:p }; return true; }
    if(s){ if(!G.co) return false; const F = FD(s.id), z = G.co.inv(p), h = nearH(p), pc = s.id === "up" ? S.R.pc.slice(2).some(P => inP(P.map(c => [c[0], c[1] + (F.d[1] || 0)]), z)) : S.q.k === "m3" ? S.R.pc.some((P, i) => i % 2 && inP(P, [z[0] - (F.d[0] || 0), z[1]])) : inP(S.R.pc, [z[0] - (F.d[0] || 0), z[1]]); if(!h && !pc) return false; S.drag = { w:"mv", z, d:(F.d || [0, 0]).slice(), id:s.id }; return true; }
    if(!liveOn() || !isS(S.step, "live")) return false; const t = tgHit(p); if(t >= 0){ const L = needLive(), z = G.co.inv(p); L.pc.push(L.pc.splice(t, 1)[0]); L.sel = L.pc[L.pc.length - 1].i; S.drag = { w:"tg", z, d:[L.pc[6].x, L.pc[6].y], at:p }; moved(); return true; }
    const h = nearH(p); if(!h) return false; S.lm = null; S.drag = h; return true;
  }
  function handMove(p){
    const D = S.drag; if(!D) return; if(D.w === "cut"){ D.b = p; moved(); return; } if(!G.co) return;
    if(D.w === "mv"){ const s = ST[IDX[D.id]], to = s.hand.to, z = G.co.inv(p), i = to[0] ? 0 : 1, F = FD(D.id), v = clamp(D.d[i] + z[i] - D.z[i], Math.min(0, to[i]), Math.max(0, to[i])); F.d = i ? [0, v] : [v, 0]; moved(); return; }
    if(D.w === "tg"){ const z = G.co.inv(p), L = needLive(), q = L.pc[6]; q.x = D.d[0] + z[0] - D.z[0]; q.y = D.d[1] + z[1] - D.z[1]; tgIn(q); moved(); return; }
    const L = needLive(), z = G.co.inv([p[0] + D.dx, p[1] + D.dy]), hf = v => Math.round(v * 2) / 2;
    if(D.w === "cdv"){ L.cx = clamp(Math.round(z[0]), 1, L.W - 1); L.cy = clamp(Math.round(z[1]), 1, L.H - 1); moved(); }
    const m = /^cd([lt])(\d)$/.exec(D.w); if(m){ const i = +m[2]; if(m[1] === "l") L.dx[i] = clamp(hf(z[0]), -1, 1); else L.dy[i] = clamp(hf(z[1] - 4), -1, 1); moved(); }
  }
  function handUp(){
    const D = S.drag; if(!D) return;
    if(D.w === "cut"){ const L = gameOn() ? needLive() : null, F = L ? L.F : FD(hdId()); if(!G.co || !F) return; let a = G.co.inv(D.a), b = G.co.inv(D.b); S.drag = null; if(dist(D.a, D.b) < 14){ if(F.st){ a = F.st; F.st = null; } else { F.st = b; F.msg = ""; moved(); return; } } else F.st = null; if(L){ const B = bbP(L.P); if(addCut(F, a, b, false, Math.max(B[2] - B[0], B[3] - B[1])) === 2){ const bad = F.pcs.find(z => !gOK(z.P)); F.msg = bad ? `The ${CUN[bad.f]} piece: ${fmP(bad.P).why || "you can’t count its lengths"}. Cut it again, or take it back.` : ""; } moved(); return; } drawCut(a, b); return; }
    if(D.w === "mv"){ const s = ST[IDX[D.id]], to = s.hand.to, F = FD(D.id), i = to[0] ? 0 : 1; if(Math.abs(F.d[i] - to[i]) < Math.max(.18 * Math.abs(to[i]), 9 / G.co.S)){ S.drag = null; vote("done"); } return; }
    if(D.w === "tg"){ tgSnap(needLive()); tgIn(needLive().pc[6]); moved(); }
  }
  function handOver(p){ const s = handNow(); if(s && WAY[s.id] != null || gameOn()) return "cross"; if(s || isS(S.step, "live") && liveOn()) return nearH(p) || !s && tgHit(p) >= 0 ? "grab" : ""; return ""; }
  const glide = (A, B, ms) => { moved(); if(!reduceMotion && JSON.stringify(A) !== JSON.stringify(B)){ S.lm = { A, t:0, ms }; S.run = { lm:true }; wake(); } };

  /* ---------------- the question card, and the line across the top ---------------- */
  const sQ = h => `<b class="stQ">${h}</b>`, by = (a, b) => `${cm(a)} by ${cm(b)}`;
  function qLine(q, R){
    switch(q.k){
      case "s1": case "s2": return `A shape comes up for three seconds. ${sQ("How do you see it?")}`; case "s3": return `Here are two sums for one shape: ${EL(exSum(R.F[0]))}, and ${EL(exSum(R.F[1]))}. ${sQ("Where did they cut?")}`; case "s4": return `Somebody writes ${EL(`${WH(q.W, R.ha)} + ${WH(R.wb, q.H)}`)} for the area of this shape. ${sQ("Is it right?")}`;
      case "c1": return `A shape made of rectangles. ${sQ("Where would you cut it, and what is its area?")}`; case "c2": return `A shape made of shapes that you know. ${sQ("Where would you cut it, and what is its area?")}`; case "c3": return `A shape on a grid of squares. ${sQ("Where would you cut it, and what is its area?")}`; case "c4": return `A shape with four sides, and none of them is level. ${sQ("Where would you cut it, and what is its area?")}`;
      case "m1": return `A shape with a bump on one side, and a gap on the other. ${sQ("What is its area?")}`; case "m2": return `An arrow is painted on the road. ${sQ("What is its area?")}`; case "m3": return `A lawn is ${by(q.W, q.H)}. ${q.r ? `Two paths cross it, ${cm(q.p)} and ${cm(q.r)} wide.` : `A path crosses it, ${cm(q.p)} wide.`} ${sQ("How much lawn is there to mow?")}`; case "m4": return `Two square cards. One turns about the centre of the other. ${sQ("How much of the green card does it cover?")}`;
      case "gh": return `The front of a house needs a coat of paint. ${sQ("How big is it?")}`; case "gw": return `The front of a house has a door and ${q.wn.length > 1 ? "two windows" : "a window"}. ${sQ("How much is there to paint?")}`; case "gp": return `${up1(wdN2(q.n) === String(q.n) ? wdN(q.n) : wdN2(q.n))} parking bays for electric cars will be painted green. ${sQ("What will the paint cost?")}`; case "gk": return `A yellow kite on a blue banner, ${by(q.W, q.H)}. ${sQ("What will the blue paint cost?")}`;
      case "gl": return `A block of land has a house and a driveway. The rest is grass. ${sQ("What will the turf cost?")}`; case "gb": return `A pool is ${by(q.L, q.W)}, with a path ${cm(q.b)} wide all round it. ${sQ("What will the pavers cost?")}`;
    } return "";
  }
  const CT = { s1:["Three seconds", "Get ready to look."], s2:["Three seconds", "Get ready to look."], s3:["Here is the sum", "You draw the cut."], s4:["Somebody’s sum", "Look at it carefully."], c1:["Your cut", "There is more than one way."], c2:["Your cut", "There is more than one way."], c3:["Your cut", "There is more than one way."], c4:["Four sides", "Only one cut is easy to measure."], m1:["Bump and gap", "You may not have to add anything."], m2:["An arrow", "You may not have to add anything."], m3:["Mow the lawn", "Nobody mows the path."], m4:["Turn the card", "Say what you think will happen."], gh:["A house front", "Look for shapes that you know."], gw:["Paint the front", "You don’t paint glass."], gp:["Green bays", "They all lean the same way."], gk:["A banner", "The kite is painted already."], gl:["Lay some turf", "Think about what isn’t grass."], gb:["Round the pool", "The path goes round all four sides."] };
  function cardParts(){ const q = S.q, R = S.R, T = CT[q.k]; return { t:T[0], s:TAG[q.tab], slot:`<div class="prb">${qLine(q, R)}</div>`, fig:cardFig(440, 200, 10.5), note:T[1] }; }
  let stSig = "";
  function showStory(){ const live = isS(S.step, "live"), h = live ? liveStory() : qLine(S.q, S.R); if(h === stSig) return; stSig = h; $("storyBar").innerHTML = `<div class="stV on">${NB(h)}</div>`; if(Math.abs($("boardWrap").clientHeight - G.H) > 1) requestAnimationFrame(() => draw()); }      // a longer or shorter line changes the room for the board

  /* =====================================================================
     EXPLORE
     1 { W, H, cx, cy, way } an L with a corner to drag, seen four ways · 2 the game: { P, T, F the cuts, tn whose turn, n:[pieces], ph } · 3 { md:"t", dx, dy, tl } a tile whose edges can be pulled, or { md:"p", pc, sel } seven pieces · 4 { W, h, r, n, c } a house front
     ===================================================================== */
  const inU = (u, f) => { const w = UL_; UL_ = u; try { return f(); } finally { UL_ = w; } }, unT = () => S.set.tab === 4 ? "m" : "cm";
  const TG0 = [[[0, 0], [6, 6], [0, 12]], [[0, 12], [6, 6], [12, 12]], [[6, 0], [12, 0], [12, 6]], [[3, 3], [6, 0], [9, 3], [6, 6]], [[9, 3], [12, 6], [12, 12], [9, 9]], [[0, 0], [6, 0], [3, 3]], [[6, 6], [9, 3], [9, 9]]], TGF = ["a", "d", "c", "e", "b", "h2", "h3"], TGX = [-8, -4, 20, 16];
  Object.assign(CUC, { h2:["#fbcfe8", "#be185d"], h3:["#e2e8f0", "#475569"] });
  const TGC = TG0.map(P => cenP(P)), TGL = TG0.map((P, i) => P.map(p => [p[0] - TGC[i][0], p[1] - TGC[i][1]])), tgP = z => { const L = z.f ? TGL[z.i].map(p => [-p[0], p[1]]) : TGL[z.i]; return L.map(p => mvP({ r:z.r, c:[0, 0], d:[z.x, z.y] }, p)); };
  const TGS = { s:() => TGC.map((c, i) => ({ i, x:c[0], y:c[1], r:0, f:0 })), p:() => TGC.map((c, i) => ({ i, x:c[0] + (i < 2 ? 6 : -6), y:c[1], r:0, f:0 })), t:() => TGC.map((c, i) => { if(i < 2) return { i, x:c[0] + 6, y:c[1], r:0, f:0 }; const q = [6 - c[1], c[0]]; return { i, x:q[0], y:q[1], r:90, f:0 }; }) };
  const tgIn = z => { const B = bbP(tgP(z)); z.x += Math.max(0, TGX[0] - B[0]) - Math.max(0, B[2] - TGX[2]); z.y += Math.max(0, TGX[1] - B[1]) - Math.max(0, B[3] - TGX[3]); };      // it stays on the board
  /* a piece that is let go close to another one moves until they touch */
  function tgSnap(L){ const m = L.pc[6], Q = tgP(m); let B = null; L.pc.slice(0, 6).forEach(z => { const P = tgP(z); Q.forEach(a => P.forEach(b => { const d = dsP(a, b); if(d < 1.1 && (!B || d < B.d)) B = { d, v:[b[0] - a[0], b[1] - a[1]] }; })); }); if(!B) L.pc.slice(0, 6).forEach(z => { const P = tgP(z); Q.forEach(a => { const e = onE(P, a); if(e.d < .8 && (!B || e.d < B.d)) B = { d:e.d, v:[e.q[0] - a[0], e.q[1] - a[1]] }; }); P.forEach(b => { const e = onE(Q, b); if(e.d < .8 && (!B || e.d < B.d)) B = { d:e.d, v:[b[0] - e.q[0], b[1] - e.q[1]] }; }); }); if(B){ m.x += B.v[0]; m.y += B.v[1]; } }
  /* do any two of them lie on top of each other? (every piece is convex) */
  const lap = (A, B) => ![[A, B], [B, A]].some(([P]) => P.some((p, i) => { const q = P[(i + 1) % P.length], n = [q[1] - p[1], p[0] - q[0]], l = hyp(...n), pr = L => L.map(z => (z[0] * n[0] + z[1] * n[1]) / l), a = pr(A), b = pr(B); return Math.min(Math.max(...a), Math.max(...b)) - Math.max(Math.min(...a), Math.min(...b)) < .12; }));
  const laps = L => { const Q = L.pc.map(tgP); return Q.some((a, i) => Q.some((b, j) => j > i && lap(a, b))); };
  const TLX = [1.5, 3, 4.5], tileP = L => [[0, 0]].concat(L.dy.map((d, i) => [TLX[i], d]), [[6, 0]], L.dx.map((d, i) => [6 + d, i + 1]), [[6, 4]], L.dy.map((d, i) => [TLX[i], 4 + d]).reverse(), [[0, 4]], L.dx.map((d, i) => [d, i + 1]).reverse()), perP = P => P.reduce((s, p, i) => s + dsP(p, P[(i + 1) % P.length]), 0);
  const GAME = ["c3", "c2", "c1"].flatMap(k => CS[k].map((z, i) => ({ id:k + i, P:z.P, T:z.T[0], m:z.T[0].length + 1 }))), gOK = P => { const F = fmP(P); return F.ok && F.ms.every(m => Math.abs(m.v * 2 - Math.round(m.v * 2)) < 1e-6); }, SC = { p:0, t:0 };
  function newGame(L){ const lv = GAME.map((_, j) => j).filter(j => S.q.l === "sweet" ? !/^c3/.test(GAME[j].id) : S.q.l === "mild" || !/^c1/.test(GAME[j].id)); let F = lv.filter(j => !(L.seen || []).includes(j)); if(!F.length){ F = lv.filter(j => j !== L.i); L.seen = []; } L.i = pick(F); L.seen = (L.seen || []).concat([L.i]); const g = GAME[L.i]; L.P = jcp(g.P); L.g = (L.g || 0) + 1; L.f1 = L.g % 2 ? "p" : "t"; L.tn = L.f1; L.n = { p:null, t:null }; L.ph = "p"; L.F = { pcs:[{ P:smP(g.P), f:"a" }], was:[], msg:"", st:null }; return L; }
  function firstLive(){
    const q = S.q, t = q.tab; if(t === 1){ const el = q.k === "s1" && !q.f || q.k === "s2" && q.t === "L" && !q.f; return { W:10, H:8, cx:el ? clamp(q.W - q.w, 1, 9) : 4, cy:el ? clamp(q.H - q.h, 1, 7) : 3, way:"a", ch:null }; }
    if(t === 2) return newGame({ g:0 }); if(t === 3) return { md:"t", dx:[1, 0, 0], dy:[0, .5, 0], tl:0, pc:TGS.s(), sel:6, ch:null };
    return { W:8, h:3, r:2, n:1, c:8, ch:null };
  }
  function needLive(){ if(S.live && S.live.key === qKey) return S.live; S.live = Object.assign({ key:qKey }, inU(unT(), firstLive)); return S.live; }
  function liveSt(L){ return inU(unT(), () => liveS0(L)); }
  const mir = L => { const m = L.W / 2; return [...Array(L.n).keys()].map(i => [2 + (i + .5) * (L.W - 2) / L.n - .5, 1, 1, 1]); };
  function liveS0(L){
    const t = S.set.tab, wd = { wl:cm(12) };
    if(t === 1){
      const { W, H, cx, cy, way } = L, P = elP(W, H, W - cx, H - cy, 0), B = rcP(0, 0, W, H), h1 = [{ k:"v", p:[cx, cy] }], c = CUC, hd = { hd:h1, gr:1, gt:1, wl:cm(12) }, l = (k, p, q, w, n, col) => ({ k, p, q, w:cm(w), n, c:c[col][1] });
      if(way === "a") return CO([lpc(rcP(0, 0, W, cy), "a"), lpc(rcP(0, cy, cx, H - cy), "b")], [0, 0, W, H], Object.assign({ ln:[l("1", [0, 0], [W, 0], W, [0, 1], "a"), l("2", [W, 0], [W, cy], cy, [1, 0], "a"), l("3", [0, H], [cx, H], cx, [0, -1], "b"), l("4", [0, cy], [0, H], H - cy, [-1, 0], "b")] }, hd));
      if(way === "u") return CO([lpc(rcP(0, 0, cx, H), "a"), lpc(rcP(cx, 0, W - cx, cy), "b")], [0, 0, W, H], Object.assign({ ln:[l("1", [cx, 0], [W, 0], W - cx, [0, 1], "b"), l("2", [W, 0], [W, cy], cy, [1, 0], "b"), l("3", [0, H], [cx, H], cx, [0, -1], "a"), l("4", [0, 0], [0, H], H, [-1, 0], "a")] }, hd));
      if(way === "b") return CO([{ k:"B", P:B, f:"a" }, { k:"X", P:rcP(cx, cy, W - cx, H - cy), f:"x", dash:1 }], [0, 0, W, H], Object.assign({ ln:[l("1", [0, 0], [W, 0], W, [0, 1], "a"), l("2", [W, cy], [W, H], H - cy, [1, 0], "x"), l("3", [cx, H], [W, H], W - cx, [0, -1], "x"), l("4", [0, 0], [0, H], H, [-1, 0], "a")] }, hd));
      return CO([lpc(rcP(0, 0, W, cy), "a"), lpc(rcP(0, 0, cx, H), "b"), { k:"po", P:rcP(0, 0, cx, cy), f:"h" }], [0, 0, W, H], Object.assign({ ln:[l("1", [0, 0], [W, 0], W, [0, 1], "a"), l("2", [W, 0], [W, cy], cy, [1, 0], "a"), l("3", [0, H], [cx, H], cx, [0, -1], "b"), l("4", [0, 0], [0, H], H, [-1, 0], "b")] }, hd));
    }
    if(t === 2){ const B = bbP(L.P); return CO(L.F.pcs.map(z => ({ k:"p" + z.f, P:z.P, f:z.f })), B, Object.assign({ gr:1, gt:1, ln:L.F.pcs.length > 1 ? msLn(L.F.pcs.filter(z => gOK(z.P)), L.P, null) : [] }, wd)); }
    if(t === 3 && L.md === "t"){ const P = tileP(L), it = []; if(L.tl) for(let j = -1; j < 2; j++) for(let i = -1; i < 2; i++) it.push({ k:`t${i}${j}`, P, f:(i + j) % 2 ? "b" : "a", d:[i * 6, j * 4] }); else it.push({ k:"t00", P, f:"a" }); return CO(it, L.tl ? [-7, -5, 13, 9] : [-1.2, -1.1, 7.2, 5.1], { gr:L.tl ? 0 : 1, gt:1, bx:L.tl ? null : rcP(0, 0, 6, 4), wl:cm(12), lr:0, mt:.9, mb:.9, hd:L.tl ? [] : L.dx.map((d, i) => ({ k:"l" + i, p:[d, i + 1] })).concat(L.dy.map((d, i) => ({ k:"t" + i, p:[TLX[i], 4 + d], c:HTC.ht }))) }); }
    if(t === 3) return CO(L.pc.map(z => ({ k:"g" + z.i, P:z.f ? TGL[z.i].map(p => [-p[0], p[1]]) : TGL[z.i], f:TGF[z.i], r:z.r, c:[0, 0], d:[z.x, z.y], sw:L.sel === z.i ? 5 : 2.4, t:N(areaP(TGL[z.i])) })), TGX, { lr:0, mt:.6, mb:.6, wl:cm(12) });
    const { W, h, r, n } = L, T = h + r, u = .6; return CO([{ k:"W", P:[[0, 0], [W, 0], [W, h], [W / 2, T], [0, h]], f:"a" }, { k:"D", P:rcP(.6, 0, 1, 2), f:"x", dash:0 }].concat(mir(L).map((z, i) => ({ k:"N" + i, P:rcP(...z), f:"x", dash:0 }))), [-u, 0, 12, 9], { ln:[{ k:"W", p:[0, 0], q:[W, 0], w:cm(W), n:[0, 1] }, { k:"h", p:[W, 0], q:[W, h], w:cm(h), n:[1, 0] }, { k:"r", p:[W / 2, T], q:[W / 2, h], w:cm(r), sw:.15, dash:1, c:CUC.b[1], ra:[[1, 0], [0, 1]] }], wl:cm(12) });
  }
  function liveStory(){ const L = needLive(), t = S.set.tab; return t === 1 ? `One shape, four ways to see it. ${sQ("Does the area ever change?")}` : t === 2 ? `Fewest pieces wins. ${sQ("Every piece needs a formula that you know.")}` : t === 3 ? L.md === "t" ? `What you push in at one edge comes out at the other. ${sQ("What happens to the area?")}` : `Seven pieces that make a square. ${sQ("What else can you make, and what is its area?")}` : `A house front, a door and some windows. ${sQ("How much paint does it need?")}`; }
  const seg2 = (act, opts, cur, cls, dis) => `<div class="${cls || "sgB"}">${opts.map(([v, w]) => `<button type="button" class="ovChip${v === cur ? " on" : ""}" data-act="${act}" data-v="${v}" aria-pressed="${v === cur}"${dis ? " disabled" : ""}>${w}</button>`).join("")}</div>`;
  const gchip = (act, words, on, dis, v) => `<button type="button" class="ovChip${on ? " on" : ""}" data-act="${act}" data-v="${v == null ? 1 : v}" aria-pressed="${!!on}"${dis ? " disabled" : ""}>${words}</button>`;
  const NMT = { p:"Purple", t:"Teal" }, WAYS = [["a", "Cut across"], ["u", "Cut up"], ["b", "Take away"], ["t", "Count twice"]], ls1 = L => ({ a:L.W * L.H - (L.W - L.cx) * (L.H - L.cy), a1:L.W * L.cy, a2:L.cx * (L.H - L.cy), u1:L.cx * L.H, u2:(L.W - L.cx) * L.cy, x:(L.W - L.cx) * (L.H - L.cy), o:L.cx * L.cy });
  const hsA = L => ({ wl:L.W * L.h, ro:L.W * L.r / 2, ho:2 + L.n, A:L.W * L.h + L.W * L.r / 2 - 2 - L.n });
  function liveCard(){ return inU(unT(), liveC0); }
  function liveC0(){
    const L = needLive(), t = S.set.tab, c = L.ch, done = !!(c && c.chk(L)); let h = "";
    if(t === 1){ const { W, H, cx, cy } = L, Z = ls1(L), s = { a:`${WH(W, cy)} + ${WH(cx, H - cy)}`, u:`${WH(cx, H)} + ${WH(W - cx, cy)}`, b:`${WH(W, H)} − ${WH(W - cx, H - cy)}`, t:`${WH(W, cy)} + ${WH(cx, H)} − ${WH(cx, cy)}` }[L.way]; h = `${seg2("way", WAYS, L.way, "prG")}${vsay(`${EL(s)}<br>= <b>${cm2(Z.a)}</b>`, "good")}${stepr("cx", "Across", cm(cx), cx <= 1, cx >= W - 1)}${stepr("cy", "Up", cm(cy), cy <= 1, cy >= H - 1)}`; }
    else if(t === 2){
      const o = L.tn === "p" ? "t" : "p", nm = NMT[L.tn], F = L.F, ok = F.pcs.length > 1 && F.pcs.every(z => gOK(z.P)), g = GAME[L.i]; h = `<div class="scr"><span class="tP">Purple <b>${SC.p}</b></span><span class="tT">Teal <b>${SC.t}</b></span></div>`;
      if(L.ph === "p") h += `<div class="lab4 t${L.tn.toUpperCase()}">${L.n[o] == null ? `${nm} goes first. Cut it into as few pieces as you can.` : `${NMT[o]} made ${L.n[o]} pieces. ${nm}, can you use fewer?`}</div>${F.msg ? MSGB(F.msg) : TIPB(ok ? `${F.pcs.length} pieces, and each one has a formula.` : "Drag from edge to edge. Each end goes to a corner, or to a whole number.")}<div class="ovBtns">${gchip("gu", "Take it back", 0, !F.was.length)}${gchip("gd", "We’re done", ok, !ok)}</div>`;
      else h += `${vsay(`Purple: <b>${L.n.p}</b> pieces. Teal: <b>${L.n.t}</b> pieces.<br>${L.n.p === L.n.t ? "Both teams get a point." : `${L.n.p < L.n.t ? "Purple" : "Teal"} gets the point.`}`, "good")}${vsay(Math.min(L.n.p, L.n.t) <= g.m ? `${g.m} is the fewest there can be.` : `It can be done with ${g.m}.`)}<div class="ovBtns">${gchip("gb", "Show the fewest", 0)}${gchip("ng", "Next shape", 1)}${SC.p + SC.t ? gchip("z0", "Start the score again", 0) : ""}</div>`;
      return h;
    }
    else if(t === 3){
      h = seg2("md", [["t", "A tile"], ["p", "Seven pieces"]], L.md);
      if(L.md === "t"){ const p = perP(tileP(L)); h += `${vsay(`Area: ${EL(`6 × 4 = ${cm2(24)}`)}`, "good")}${vsay(`Round the edge: ${exN(p) ? "" : "about "}<b>${N(+p.toFixed(1))}\u00a0cm</b>`)}<div class="ovBtns">${gchip("tl", L.tl ? "One tile" : "Tile the floor", L.tl)}${gchip("rn", "Surprise me", 0)}${gchip("fl0", "Straight edges", 0)}</div>`; }
      else { const o = laps(L), pg = L.sel === 4; h += `${vsay(o ? "Some pieces are on top of each other. Move them apart." : `<span class="nw0">36 + 36 + 18 + 18</span><br><span class="nw0">+ 18 + 9 + 9 = <b>${cm2(144)}</b></span>`, o ? "" : "good")}<div class="ovBtns">${gchip("tr", "Turn it", 0)}${gchip("tf", "Flip it", 0, !pg)}</div><div class="lab4">Show me</div>${seg2("ps", [["s", "Square"], ["t", "Triangle"], ["p", "Parallelogram"]], "", "sgB sm3")}`; return h; }
    }
    else { const Z = hsA(L); h = `${stepr("W", "Wide", cm(L.W), L.W <= 6, L.W >= 12)}${stepr("h", "Wall", cm(L.h), L.h <= 3, L.h >= 5)}${stepr("r", "Roof", cm(L.r), L.r <= 1, L.r >= 4)}${stepr("n", "Windows", N(L.n), L.n <= 0, L.n >= 4)}${vsay(`${EL(`${N(Z.wl)} + ${N(Z.ro)} − ${N(Z.ho)}`)}<br>= <b>${cm2(Z.A)}</b>`, "good")}${stepr("c", "Paint, 1\u00a0m²", $$(L.c), L.c <= 5, L.c >= 12)}${vsay(`Cost: <b>${$$(Z.A * L.c)}</b>`)}`; }
    return `${h}${chalB(L, c && c.h, done, "")}`;
  }
  /* things to do. Every one can be met: the test plays them all */
  const CH = {
    1:[() => ({ h:"Make the area <b>50\u00a0cm²</b>.", chk:L => ls1(L).a === 50 }), () => ({ h:"Cut across, and make both pieces the <b>same area</b>.", chk:L => L.way === "a" && ls1(L).a1 === ls1(L).a2 }), () => ({ h:"Make the missing corner <b>a quarter</b> of the box.", chk:L => 4 * ls1(L).x === L.W * L.H }), () => ({ h:"Make the shape <b>half</b> of its box.", chk:L => 2 * ls1(L).a === L.W * L.H }), () => ({ h:"Count twice, and make the part that is counted twice <b>6\u00a0cm²</b>.", chk:L => L.way === "t" && ls1(L).o === 6 })],
    2:[],
    3:[() => ({ h:"Move at least <b>four</b> of the dots.", chk:L => L.md === "t" && L.dx.concat(L.dy).filter(v => v).length >= 4 }), () => ({ h:"Make it at least <b>25\u00a0cm</b> round. What happens to the area?", chk:L => L.md === "t" && perP(tileP(L)) >= 25 }), () => ({ h:"Make the left edge go <b>in and out</b>.", chk:L => L.md === "t" && L.dx.some(v => v > 0) && L.dx.some(v => v < 0) }), () => ({ h:"Make a tile with <b>wavy</b> edges all round, and tile the floor with it.", chk:L => L.md === "t" && L.tl === 1 && L.dx.some(v => v) && L.dy.some(v => v) })],
    4:[() => ({ h:"Make <b>30\u00a0m²</b> to paint.", chk:L => hsA(L).A === 30 }), () => ({ h:"Spend exactly <b>$200</b>.", chk:L => hsA(L).A * L.c === 200 }), () => ({ h:"Make the roof part <b>half</b> as big as the wall.", chk:L => 2 * hsA(L).ro === hsA(L).wl }), () => ({ h:"Paint more than <b>50\u00a0m²</b>, for less than <b>$300</b>.", chk:L => hsA(L).A > 50 && hsA(L).A * L.c < 300 })]
  };
  function newChal(L){ const P = CH[S.set.tab]; for(let i = 0; i < 60 && P.length; i++){ const c = pick(P)(L); if(c && c.h && !(L.ch && L.ch.h === c.h) && !c.chk(L)) return c; } return null; }
  function onAct(act, v){
    if(act === "fl"){ S.fl = { q:S.q, t:FL, n:flN() + 1 }; delete S.votes.ls; S.run = { fl:true }; moved(); wake(); draw(); return; }
    const s = ST[S.step]; if(s && s.hand && WAY[s.id] != null){ const F = FD(s.id); if(act === "undo" && F.was.length){ F.pcs = F.was.pop(); F.msg = ""; F.st = null; } else if(act === "redo"){ F.pcs = [{ P:smP(S.q.P), f:"a" }]; F.was = []; F.msg = ""; F.st = null; delete S.votes[s.id]; clrV(); hintKey = ""; } else return; moved(); draw(); return; }
    if(!liveOn() || !isS(S.step, "live")) return; const t = S.set.tab, L = needLive(), A = liveSt(L); REST.clear(); S.lm = null; let ms = 700;
    if(act === "chal") L.ch = newChal(L);
    else if(t === 1){ if(act === "way") L.way = v; else if(act === "cx"){ L.cx = clamp(L.cx + +v, 1, L.W - 1); ms = 400; } else if(act === "cy"){ L.cy = clamp(L.cy + +v, 1, L.H - 1); ms = 400; } }
    else if(t === 2){
      const F = L.F, fresh = () => ({ pcs:[{ P:smP(L.P), f:"a" }], was:[], msg:"", st:null }); ms = 500;
      if(act === "gu" && F.was.length){ F.pcs = F.was.pop(); F.msg = ""; F.st = null; } else if(act === "gd" && L.ph === "p" && F.pcs.length > 1 && F.pcs.every(z => gOK(z.P))){ L.n[L.tn] = F.pcs.length; const o = L.tn === "p" ? "t" : "p"; if(L.n[o] == null){ L.tn = o; L.F = fresh(); } else { L.ph = "r"; if(L.n.p <= L.n.t) SC.p++; if(L.n.t <= L.n.p) SC.t++; } }
      else if(act === "gb" && L.ph === "r"){ L.F = fresh(); L.F.pcs = pcsOf(cutsOf(L.P, GAME[L.i].T).sort(byP)); } else if(act === "ng"){ newGame(L); ms = 1; } else if(act === "z0") SC.p = SC.t = 0;
    }
    else if(t === 3){ if(act === "md"){ L.md = v; ms = 1; } else if(act === "tl"){ L.tl = L.tl ? 0 : 1; ms = 900; } else if(act === "fl0"){ L.dx = [0, 0, 0]; L.dy = [0, 0, 0]; } else if(act === "rn"){ const z = (a, n) => [0, 1, 2].map(() => Math.round((Math.random() * 2 - 1) * n) / 2 * a); for(let i = 0; i < 20; i++){ L.dx = z(1, 2); L.dy = z(1, 2); if(L.dx.concat(L.dy).filter(w => w).length > 2) break; } } else if(act === "ps"){ L.pc = TGS[v](); L.sel = 6; ms = 1500; } else if(act === "tr" || act === "tf"){ const z = L.pc.find(y => y.i === L.sel); if(act === "tr") z.r += 45; else if(z.i === 4) z.f = z.f ? 0 : 1; tgIn(z); ms = act === "tr" ? 350 : 1; } }
    else { const lim = { W:[6, 12, 2], h:[3, 5, 1], r:[1, 4, 1], n:[0, 4, 1], c:[5, 12, 1] }[act]; if(lim){ L[act] = clamp(L[act] + +v * lim[2], lim[0], lim[1]); if(act === "W" || act === "n") L.n = Math.min(L.n, Math.floor((L.W - 2) / 1.5)); ms = 400; } }
    glide(A, liveSt(L), ms); draw();
  }
  let voteWas = {}; const runStep0 = runStep;
  onVote = function(id, v, first){
    const w = voteWas[id + qKey]; workFit = ""; voteWas = { [id + qKey]:v }; const s = ST[IDX[id]]; if(!s) return; topSig = ""; let st = null;
    /* something done by hand: from the picture just before it to the finished one */
    if(s.hand){ const F = FD(id), cut = WAY[id] != null, ok = cut && doneF(S.q, F.pcs) && okWay(S.q, F.pcs, id), pre = cut ? ok ? F.pre || [{ P:smP(S.q.P), f:"a" }] : F.pcs : null; if(cut && !ok){ s.hand.show(); clrV(); } const now = F.pcs; if(cut) F.pcs = pre; delete S.votes[id]; st = Object.assign({}, f0(s.st0), { hd:[], pt:null }); S.votes[id] = v; if(cut) F.pcs = now; F.pre = null; hintKey = ""; }
    else if(first && s.st0) st = Object.assign({}, f0(s.st0));
    if(!reduceMotion && s.stV){ RV = { id, key:qKey, t:0, from:first ? null : w, st }; S.run = { rv:true }; wake(); } else RV = { id, key:qKey, t:1 };
  };
  runStep = function(dt){
    if(S.run && S.run.fl){ S.fl.t -= dt; REST.clear(); if(S.fl.t <= 0){ S.fl.t = 0; topSig = ""; hintKey = ""; return false; } return true; }
    if(S.run && S.run.lm){ if(!S.lm) return false; S.lm.t = Math.min(1, S.lm.t + dt / S.lm.ms); REST.clear(); if(S.lm.t >= 1){ S.lm = null; return false; } return true; } return runStep0(dt);
  };
  /* with the calculator open on an iPad or a small laptop there isn't room for the board, the calculator and the working: the working steps aside, and comes back when the calculator is closed (the teacher's own choice of panel is kept) */
  function onDraw(){ showStory(); const h = !!(ST[S.step] && ST[S.step].hand); if($("app").classList.contains("handS") !== h){ $("app").classList.toggle("handS", h); if(Math.abs($("boardWrap").clientHeight - G.H) > 1) requestAnimationFrame(() => draw()); } }
  function dynText(){ return null; }

  /* =====================================================================
     YOUR OWN: an L with a corner cut from a rectangle, or a house front
     ===================================================================== */
  return {
      reset(){ lastSvg = ""; REST.clear(); HOLD.clear(); },
      get $(){ return $; },
      get BANK(){ return BANK; },
      get BT(){ return BT; },
      get CC(){ return CC; },
      get CH(){ return CH; },
      get CO(){ return CO; },
      get CODE(){ return CODE; },
      get COL(){ return COL; },
      get CS(){ return CS; },
      get CT(){ return CT; },
      get CUC(){ return CUC; },
      get CUL(){ return CUL; },
      get CUN(){ return CUN; },
      get DEFQ(){ return DEFQ; },
      get DN(){ return DN; },
      get DOT(){ return DOT; },
      get EL(){ return EL; },
      get EPS(){ return EPS; },
      get EQ(){ return EQ; },
      get F1(){ return F1; },
      get FD(){ return FD; },
      get FIRST(){ return FIRST; },
      get FL(){ return FL; },
      get FM(){ return FM; },
      get FN(){ return FN; },
      get FONTS(){ return FONTS; },
      get FR(){ return FR; },
      get FT(){ return FT; },
      get G(){ return G; },
      get GAME(){ return GAME; },
      get GR(){ return GR; },
      get HB(){ return HB; },
      get HC(){ return HC; },
      get HIDE(){ return HIDE; },
      get HOLD(){ return HOLD; },
      get HTC(){ return HTC; },
      get HVC(){ return HVC; },
      get IDX(){ return IDX; },
      get LASTR(){ return LASTR; },
      get LEVS(){ return LEVS; },
      get LINE(){ return LINE; },
      get LM(){ return LM; },
      get LS(){ return LS; },
      get LV(){ return LV; },
      get MC(){ return MC; },
      get MINUS(){ return MINUS; },
      get MIX(){ return MIX; },
      get MKQ(){ return MKQ; },
      get MN(){ return MN; },
      get MSGB(){ return MSGB; },
      get N(){ return N; },
      get N2(){ return N2; },
      get NB(){ return NB; },
      get NMT(){ return NMT; },
      get NU(){ return NU; },
      get NUM(){ return NUM; },
      get N_(){ return N_; },
      get O(){ return O; },
      get OPEN(){ return OPEN; },
      get ORD(){ return ORD; },
      get OVS(){ return OVS; },
      get PCN(){ return PCN; },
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
      get SQ(){ return SQ; },
      get ST(){ return ST; },
      get STEPS(){ return STEPS; },
      get STOP(){ return STOP; },
      get STORE(){ return STORE; },
      get TABS(){ return TABS; },
      get TAG(){ return TAG; },
      get TENS(){ return TENS; },
      get TG0(){ return TG0; },
      get TGC(){ return TGC; },
      get TGF(){ return TGF; },
      get TGL(){ return TGL; },
      get TGS(){ return TGS; },
      get TGX(){ return TGX; },
      get TIP(){ return TIP; },
      get TIPB(){ return TIPB; },
      get TLX(){ return TLX; },
      get TW(){ return TW; },
      get UL_(){ return UL_; },
      get VF(){ return VF; },
      get WAY(){ return WAY; },
      get WAYS(){ return WAYS; },
      get WH(){ return WH; },
      get WL(){ return WL; },
      get Y(){ return Y; },
      get Yes(){ return Yes; },
      get aP(){ return aP; },
      get absR(){ return absR; },
      get addCut(){ return addCut; },
      get alP(){ return alP; },
      get an(){ return an; },
      get anyF(){ return anyF; },
      get apP(){ return apP; },
      get areaP(){ return areaP; },
      get asDec(){ return asDec; },
      get askD(){ return askD; },
      get askOf(){ return askOf; },
      get atRest(){ return atRest; },
      get atS(){ return atS; },
      get axS(){ return axS; },
      get barP(){ return barP; },
      get bbP(){ return bbP; },
      get bhBox(){ return bhBox; },
      get bhL(){ return bhL; },
      get bhPts(){ return bhPts; },
      get bhS(){ return bhS; },
      get blend(){ return blend; },
      get boxAt(){ return boxAt; },
      get boxOf(){ return boxOf; },
      get boxOfQ(){ return boxOfQ; },
      get bsP(){ return bsP; },
      get buildSteps(){ return buildSteps; },
      get by(){ return by; },
      get byP(){ return byP; },
      get cN(){ return cN; },
      get callS(){ return callS; },
      get calledBack(){ return calledBack; },
      get cand(){ return cand; },
      get candP(){ return candP; },
      get cap(){ return cap; },
      get capS(){ return capS; },
      get cardFig(){ return cardFig; },
      get cardParts(){ return cardParts; },
      get cardSt(){ return cardSt; },
      get cardWrap(){ return cardWrap; },
      get cenP(){ return cenP; },
      get chOK(){ return chOK; },
      get chalB(){ return chalB; },
      get chip(){ return chip; },
      get chips(){ return chips; },
      get chipsOf(){ return chipsOf; },
      get clamp(){ return clamp; },
      get clearP(){ return clearP; },
      get clrV(){ return clrV; },
      get cmpQ(){ return cmpQ; },
      get cmpT(){ return cmpT; },
      get coL(){ return coL; },
      get coS(){ return coS; },
      get colP(){ return colP; },
      get crs(){ return crs; },
      get curId(){ return curId; },
      get curveS(){ return curveS; },
      get cutBody(){ return cutBody; },
      get cutKey(){ return cutKey; },
      get cutNow(){ return cutNow; },
      get cutQ(){ return cutQ; },
      get cutSt(){ return cutSt; },
      get cutTip(){ return cutTip; },
      get cutsOf(){ return cutsOf; },
      get cwP(){ return cwP; },
      get dSeg(){ return dSeg; },
      get dashA(){ return dashA; },
      get decE(){ return decE; },
      get decOf(){ return decOf; },
      get decS(){ return decS; },
      get decT(){ return decT; },
      get declutter(){ return declutter; },
      get derive(){ return derive; },
      get dimsOf(){ return dimsOf; },
      get disS(){ return disS; },
      get dist(){ return dist; },
      get dmL(){ return dmL; },
      get doneF(){ return doneF; },
      get doneS(){ return doneS; },
      get dotH(){ return dotH; },
      get dotS(){ return dotS; },
      get dots(){ return dots; },
      get draw(){ return draw; },
      get drawCut(){ return drawCut; },
      get dsP(){ return dsP; },
      get dtS(){ return dtS; },
      get dynA(){ return dynA; },
      get dynText(){ return dynText; },
      get ease(){ return ease; },
      get easeOf(){ return easeOf; },
      get elP(){ return elP; },
      get eq2(){ return eq2; },
      get eqN(){ return eqN; },
      get eqP(){ return eqP; },
      get eqQ(){ return eqQ; },
      get eqW(){ return eqW; },
      get esc(){ return esc; },
      get exC(){ return exC; },
      get exN(){ return exN; },
      get exO(){ return exO; },
      get exSum(){ return exSum; },
      get exact(){ return exact; },
      get f0(){ return f0; },
      get f1(){ return f1; },
      get fH(){ return fH; },
      get facs(){ return facs; },
      get finS(){ return finS; },
      get firstLive(){ return firstLive; },
      get flN(){ return flN; },
      get flON(){ return flON; },
      get fmP(){ return fmP; },
      get fnL(){ return fnL; },
      get fracS(){ return fracS; },
      get fracW(){ return fracW; },
      get frame(){ return frame; },
      get freeC(){ return freeC; },
      get from(){ return from; },
      get ftP(){ return ftP; },
      get gBtn(){ return gBtn; },
      get gOK(){ return gOK; },
      get gameOn(){ return gameOn; },
      get gcd(){ return gcd; },
      get gchip(){ return gchip; },
      get gd(){ return gd; },
      get glide(){ return glide; },
      get gridQ(){ return gridQ; },
      get grows(){ return grows; },
      get gvL(){ return gvL; },
      get handA(){ return handA; },
      get handCut(){ return handCut; },
      get handDown(){ return handDown; },
      get handMove(){ return handMove; },
      get handMv(){ return handMv; },
      get handNow(){ return handNow; },
      get handOver(){ return handOver; },
      get handUp(){ return handUp; },
      get hdId(){ return hdId; },
      get hdlS(){ return hdlS; },
      get hex3(){ return hex3; },
      get hiP(){ return hiP; },
      get hitB(){ return hitB; },
      get hsA(){ return hsA; },
      get hsLn(){ return hsLn; },
      get hsR(){ return hsR; },
      get hsX(){ return hsX; },
      get hsh(){ return hsh; },
      get htch(){ return htch; },
      get hyp(){ return hyp; },
      get idAt(){ return idAt; },
      get inP(){ return inP; },
      get inU(){ return inU; },
      get inp(){ return inp; },
      get isG(){ return isG; },
      get isHex(){ return isHex; },
      get isInt(){ return isInt; },
      get isS(){ return isS; },
      get itv(){ return itv; },
      get jS(){ return jS; },
      get jcp(){ return jcp; },
      get judge(){ return judge; },
      get kiL(){ return kiL; },
      get kiN(){ return kiN; },
      get kiP(){ return kiP; },
      get kiS(){ return kiS; },
      get knows(){ return knows; },
      get labLn(){ return labLn; },
      get labS(){ return labS; },
      get labsOf(){ return labsOf; },
      get lap(){ return lap; },
      get laps(){ return laps; },
      get lastStep(){ return lastStep; },
      get lastSvg(){ return lastSvg; },
      get layoutBoard(){ return layoutBoard; },
      get lcm(){ return lcm; },
      get leL(){ return leL; },
      get leR(){ return leR; },
      get leS(){ return leS; },
      get leftM(){ return leftM; },
      get lerp(){ return lerp; },
      get lerp2(){ return lerp2; },
      get linS(){ return linS; },
      get lineS(){ return lineS; },
      get listAnd(){ return listAnd; },
      get live(){ return live; },
      get liveAt(){ return liveAt; },
      get liveC0(){ return liveC0; },
      get liveCard(){ return liveCard; },
      get liveD(){ return liveD; },
      get liveOn(){ return liveOn; },
      get liveS0(){ return liveS0; },
      get liveSt(){ return liveSt; },
      get liveStory(){ return liveStory; },
      get lnP(){ return lnP; },
      get lnS(){ return lnS; },
      get lookA(){ return lookA; },
      get lpc(){ return lpc; },
      get ls1(){ return ls1; },
      get lstP(){ return lstP; },
      get lvl(){ return lvl; },
      get lw(){ return lw; },
      get makeQ(){ return makeQ; },
      get met(){ return met; },
      get midS(){ return midS; },
      get mir(){ return mir; },
      get missL(){ return missL; },
      get mixAdd(){ return mixAdd; },
      get mixC(){ return mixC; },
      get mixV(){ return mixV; },
      get mixW(){ return mixW; },
      get mkD(){ return mkD; },
      get modelP(){ return modelP; },
      get money(){ return money; },
      get moved(){ return moved; },
      get ms(){ return ms; },
      get msLn(){ return msLn; },
      get mvNow(){ return mvNow; },
      get mvP(){ return mvP; },
      get mxH(){ return mxH; },
      get nd(){ return nd; },
      get near(){ return near; },
      get nearH(){ return nearH; },
      get needLive(){ return needLive; },
      get neg(){ return neg; },
      get newChal(){ return newChal; },
      get newGame(){ return newGame; },
      get nlF(){ return nlF; },
      get nlS(){ return nlS; },
      get nmH(){ return nmH; },
      get nmS(){ return nmS; },
      get nmT(){ return nmT; },
      get nmW(){ return nmW; },
      get noDot(){ return noDot; },
      get noOrph(){ return noOrph; },
      get nrS(){ return nrS; },
      get numV(){ return numV; },
      get nwS(){ return nwS; },
      get okP(){ return okP; },
      get okQ(){ return okQ; },
      get okWay(){ return okWay; },
      get onAct(){ return onAct; },
      get onDraw(){ return onDraw; },
      get onE(){ return onE; },
      get onLine(){ return onLine; },
      get onStepDone(){ return onStepDone; },
      get onVote(){ return onVote; },
      get oneText(){ return oneText; },
      get optsL(){ return optsL; },
      get outN(){ return outN; },
      get outcomeOf(){ return outcomeOf; },
      get ovFor(){ return ovFor; },
      get pN(){ return pN; },
      get parB(){ return parB; },
      get parS(){ return parS; },
      get partN(){ return partN; },
      get partW(){ return partW; },
      get pcsOf(){ return pcsOf; },
      get pctT(){ return pctT; },
      get perP(){ return perP; },
      get pg(){ return pg; },
      get pgS(){ return pgS; },
      get pick(){ return pick; },
      get plS(){ return plS; },
      get plain(){ return plain; },
      get plotAt(){ return plotAt; },
      get preS(){ return preS; },
      get ptL(){ return ptL; },
      get putL(){ return putL; },
      get qLine(){ return qLine; },
      get qSig(){ return qSig; },
      get r6(){ return r6; },
      get raS(){ return raS; },
      get rat(){ return rat; },
      get ratH(){ return ratH; },
      get ratT(){ return ratT; },
      get rawS(){ return rawS; },
      get rcP(){ return rcP; },
      get rcT(){ return rcT; },
      get readNum(){ return readNum; },
      get reduceMotion(){ return reduceMotion; },
      get renderBoard(){ return renderBoard; },
      get renderOverlay(){ return renderOverlay; },
      get renderSprite(){ return renderSprite; },
      get resFor(){ return resFor; },
      get rightA(){ return rightA; },
      get rnd(){ return rnd; },
      get roP(){ return roP; },
      get rodS(){ return rodS; },
      get roomK(){ return roomK; },
      get rtP(){ return rtP; },
      get runStep(){ return runStep; },
      get rv(){ return rv; },
      get sQ(){ return sQ; },
      get save(){ return save; },
      get sayIt(){ return sayIt; },
      get sceneAt(){ return sceneAt; },
      get sceneRaw(){ return sceneRaw; },
      get seeSt(){ return seeSt; },
      get seg(){ return seg; },
      get seg2(){ return seg2; },
      get setChips(){ return setChips; },
      get setTab(){ return setTab; },
      get sgF(){ return sgF; },
      get sgL(){ return sgL; },
      get shS(){ return shS; },
      get shT(){ return shT; },
      get showStory(){ return showStory; },
      get shufBy(){ return shufBy; },
      get shuffle(){ return shuffle; },
      get sideP(){ return sideP; },
      get signed(){ return signed; },
      get sln(){ return sln; },
      get smP(){ return smP; },
      get snapC(){ return snapC; },
      get splitP(){ return splitP; },
      get sqD(){ return sqD; },
      get sqP(){ return sqP; },
      get stSig(){ return stSig; },
      get stepr(){ return stepr; },
      get stepsC(){ return stepsC; },
      get stepsC4(){ return stepsC4; },
      get stepsFor(){ return stepsFor; },
      get stepsGb(){ return stepsGb; },
      get stepsGh(){ return stepsGh; },
      get stepsGk(){ return stepsGk; },
      get stepsGl(){ return stepsGl; },
      get stepsGp(){ return stepsGp; },
      get stepsGw(){ return stepsGw; },
      get stepsM1(){ return stepsM1; },
      get stepsM2(){ return stepsM2; },
      get stepsM3(){ return stepsM3; },
      get stepsM4(){ return stepsM4; },
      get stepsS1(){ return stepsS1; },
      get stepsS2(){ return stepsS2; },
      get stepsS3(){ return stepsS3; },
      get stepsS4(){ return stepsS4; },
      get stopLive(){ return stopLive; },
      get sumS(){ return sumS; },
      get tabX(){ return tabX; },
      get temS(){ return temS; },
      get tgHit(){ return tgHit; },
      get tgIn(){ return tgIn; },
      get tgP(){ return tgP; },
      get tgSnap(){ return tgSnap; },
      get thS(){ return thS; },
      get tile(){ return tile; },
      get tileP(){ return tileP; },
      get tiles(){ return tiles; },
      get tipOf(){ return tipOf; },
      get tog(){ return tog; },
      get told(){ return told; },
      get topHs(){ return topHs; },
      get topRes(){ return topRes; },
      get topSig(){ return topSig; },
      get topT(){ return topT; },
      get triB(){ return triB; },
      get triS3(){ return triS3; },
      get tsp(){ return tsp; },
      get turnA(){ return turnA; },
      get txS(){ return txS; },
      get txW(){ return txW; },
      get unT(){ return unT; },
      get uni(){ return uni; },
      get unit2(){ return unit2; },
      get up1(){ return up1; },
      get upr(){ return upr; },
      get verdict(){ return verdict; },
      get voteWas(){ return voteWas; },
      get vs(){ return vs; },
      get vsay(){ return vsay; },
      get wLn(){ return wLn; },
      get wN(){ return wN; },
      get wake(){ return wake; },
      get wayPics(){ return wayPics; },
      get ways(){ return ways; },
      get wdN(){ return wdN; },
      get wdN2(){ return wdN2; },
      get whE(){ return whE; },
      get wholeS(){ return wholeS; },
      get wiK(){ return wiK; },
      get wiL(){ return wiL; },
      get wiS(){ return wiS; },
      get wrongS(){ return wrongS; },
      get xkOf(){ return xkOf; },
      get zM(){ return zM; },
      get zP(){ return zP; }
  };
})(HOOK);
/* @WS@ */
const r10 = x => Math.round(x * 1e9) / 1e9;
const rd = (x, dp) => { const f = Math.pow(10, dp); return Math.round(x * f + (x >= 0 ? 1e-9 : -1e-9)) / f; };
const MINUS = "−";
const HBE = ENG.hb, WHE = ENG.wh, HFE = ENG.hf, UNE = ENG.un, HDE = ENG.hd, HME = ENG.hm;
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
  } catch(e){ if(window.__ARQ_DEBUG__) console.error(e); out = ""; }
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
const UNIT_RE = /\s*(?:km\/h|m\/s|m each (?:second|minute)|km an hour|metres? (?:per|each) (?:second|minute)|°\s*[CF]?|degrees?|%|mm²|cm²|km²|m²|(?:mm|cm|km|m)\^?2|square (?:kilo|centi|milli)?metres?|(?:kilo|centi|milli)?metres? squared|(?:kilo|centi|milli)metres?|hectares?|ha|cm|mm|km|kL|mL|kJ|MB|kg|m|L|g|s|h|c|V|volts?|metres?|centimetres?|kilometres?|litres?|grams?|units?|squares?|blocks?|seconds?|minutes?|mins?|hours?|hrs?|days?|weeks?|nights?|pages?|times|cents?|dollars?)\.?$/i;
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
const VIEW = { hb:"How Big Is a Hectare?", wh:"Which Height Goes with It?", hf:"How Many Formulas Do You Need?", hd:"How Do You See It?", hm:"How Much of the Circle?" };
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
const bdHTML = (it, s) => { const d = isDone(s) ? " done" : ""; if(s.mode === "scale") return scHTML(it, s); if(s.mode === "sq") return sqHTML(it, s); if(s.mode === "dg") return dgHTML(it, s); if(s.mode === "cu") return cuHTML(it, s); return s.mode === "ord" ? `<div class="plotQ ordQ${d}" id="ordQ">${ordHTML(s)}</div>` : `<div class="plotQ mnQ${d}" id="mnQ">${manyHTML(s)}</div>`; };
function bindBd(it, s){
  if(s.mode === "scale") return bindSc(it, s); if(s.mode === "sq") return bindSq(it, s); if(s.mode === "dg") return bindDg(it, s); if(s.mode === "cu") return bindCu(it, s);
  if(s.mode === "ord"){ const box = $("ordQ"); box.addEventListener("click", e => { const b = e.target.closest("button[data-o]"); if(!b) return; const i = +b.dataset.o, k = s.seq.indexOf(i); s.mk = null; if(k >= 0) s.seq.splice(k, 1); else s.seq.push(i); box.innerHTML = ordHTML(s); const f = box.querySelector(k >= 0 ? `.oT button[data-o="${i}"]` : ".oT button"); if(f && e.detail === 0) f.focus({ preventScroll:true }); }); return; }
  const box = $("mnQ"); box.addEventListener("click", e => { const b = e.target.closest("button[data-mn]"); if(!b) return; const i = +b.dataset.mn, k = s.on.indexOf(i); s.mk = null; if(k >= 0) s.on.splice(k, 1); else s.on.push(i); box.innerHTML = manyHTML(s); if(e.detail === 0){ const f = box.querySelector(`[data-mn="${i}"]`); if(f) f.focus({ preventScroll:true }); } });
}
function markBd(it, s){
  const bad = m => ({ ok:false, marks:[false], fix:`${m ? m + " " : ""}${s.why()}` }); if(s.mode === "scale") return markSc(it, s); if(s.mode === "sq") return markSq(it, s); if(s.mode === "dg") return markDg(it, s); if(s.mode === "cu") return markCu(it, s);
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
  if(s.chkF) return markChk(it, s);
  const R0 = s.rows, res = R0.map((r, i) => r.field ? markNum(r.field, s.vals[i]) : s.picks[i] == null ? { invalid:PARSE_MSG.cf } : { ok:s.picks[i] === r.ans, why:(r.whys || {})[s.picks[i]] || null });
  const noPick = R0.findIndex((r, i) => !r.field && s.picks[i] == null), noNum = R0.findIndex((r, i) => r.field && empty(s.vals[i]));
  if(noPick >= 0 || noNum >= 0) return { invalid:R0.length === 1 ? PARSE_MSG.empty : `Finish every line first: ${plainT(R0[noPick >= 0 && (noNum < 0 || noPick < noNum) ? noPick : noNum].lab).replace(/[:?…]+$/, "").replace(/^(.)/, m => m.toLowerCase())}.` };
  const inv = res.find(r => r.invalid); if(inv) return { invalid:inv.invalid };
  const ok = res.every(r => r.ok), wr = res.map((r, i) => !r.ok && !r.nudge ? i : -1).filter(i => i >= 0), nu = res.find(r => r.nudge); if(!wr.length && nu) return { nudge:nu.nudge };
  const said = s.also ? s.also(s.picks, wr) : "", why = said || wr.map(i => res[i].why).find(Boolean) || "", part = !ok && wr.length < R0.length && !why ? `${wr.length === 1 ? `Look again at “${plainT(R0[wr[0]].lab).replace(/[:?…]+$/, "")}”.` : ""} ` : "";
  return { ok, marks:res.map(r => !!(r.ok || r.nudge)), fix:ok ? null : `${why || part}${why ? " " : ""}${s.why()}` };
}

/* =====================================================================
   SHAPES WITH THEIR LENGTHS WRITTEN ON THEM, for a card and for paper.
   A shape is a list of corners in cm (or m), y up. Side i runs from corner
   i to corner i + 1. The scale is true, so nothing is ever “not to scale”.
     arQ(P) its area · sdQ(P, i) side i · htQ(P, i) the height for it ·
     apQ(P, i) the corner that height comes down from · ftQ(P, i) how far
     along the side its foot is · toQ(P, i) the turn that puts it at the bottom
     TRI(b, h, x) · PAR(b, h, x) · TR3([a, b, c]) · PRS(p, q, hp) · KIT(x, y, cy, cx) · TRZ(a, b, h, x)
     SHP(P, o)    the picture. o: W, H the most room (px) · rot the page turned · sd words for each side · base:i a side in blue ·
                  ht:[{ i, w, c, t, l, no }] heights: for side i, words, how far along the opposite side (parallelogram), a letter, no right angle, k0 how far along it the words go ·
                  ln:[{ p, q, w, c, d, ra, l }] other lines · dg:[words across, words up] the diagonals of a kite, pa:[left, right, down, up] their parts ·
                  mw the middle width of a trapezium · box the box round it, bw its words · gr a grid of centimetres · mid words inside · tk ticks for each side ·
                  pal parallel marks on these sides · fc its colour · paper in black (SHP.paper: always) · S pixels for 1 cm, so that it can be drawn at its true size
     Words find their own place: beside their line, off every other line.
   ===================================================================== */
const arQ = P => { let s = 0; P.forEach((p, i) => { const q = P[(i + 1) % P.length]; s += p[0] * q[1] - q[0] * p[1]; }); return absI(s) / 2; };
const sdQ = (P, i) => { const p = P[i], q = P[(i + 1) % P.length], L = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1e-9, d = [(q[0] - p[0]) / L, (q[1] - p[1]) / L]; return { p, q, L, d, n:[-d[1], d[0]] }; };      // corners go anticlockwise, so n points into the shape
const alQ = (P, i, z) => { const s = sdQ(P, i); return (z[0] - s.p[0]) * s.d[0] + (z[1] - s.p[1]) * s.d[1]; }, upQ = (P, i, z) => { const s = sdQ(P, i); return (z[0] - s.p[0]) * s.n[0] + (z[1] - s.p[1]) * s.n[1]; };
const htQ = (P, i) => P.length === 3 ? 2 * arQ(P) / sdQ(P, i).L : upQ(P, i, P[(i + 2) % 4]);
const apQ = (P, i) => { if(P.length === 3) return (i + 2) % 3; const L = sdQ(P, i).L, c = [(i + 3) % 4, (i + 2) % 4], out = j => { const x = alQ(P, i, P[j]); return Math.max(0, -x, x - L); }; return out(c[0]) <= out(c[1]) + 1e-9 ? c[0] : c[1]; };
const ftQ = (P, i) => alQ(P, i, P[apQ(P, i)]), toQ = (P, i) => { const s = sdQ(P, i); return -Math.atan2(s.d[1], s.d[0]) * 180 / Math.PI; };
const pxQ = v => (Math.round(v * 10) / 10).toString();
const TRI = (b, h, x) => [[0, 0], [b, 0], [x, h]], PAR = (b, h, x) => [[0, 0], [b, 0], [b + x, h], [x, h]], TR3 = ([a, b, c]) => { const x = (a * a + c * c - b * b) / (2 * a); return [[0, 0], [a, 0], [x, Math.sqrt(Math.max(0, c * c - x * x))]]; }, PRS = (p, q, hp) => PAR(p, hp, Math.sqrt(Math.max(0, q * q - hp * hp)));
const KIT = (x, y, cy, cx) => [[cx == null ? x / 2 : cx, 0], [x, cy], [cx == null ? x / 2 : cx, y], [0, cy]], TRZ = (a, b, h, x) => [[0, 0], [b, 0], [x + a, h], [x, h]];
const roQ = (p, r) => { const c = Math.cos(r * Math.PI / 180), s = Math.sin(r * Math.PI / 180); return [p[0] * c - p[1] * s, p[0] * s + p[1] * c]; };
const SC_ = { fill:"#dcfce7", edge:"#14532d", base:"#1d4ed8", ht:"#c2410c", oth:"#475569", dg:"#6d28d9", da:"#1d4ed8", du:"#c2410c", box:"#64748b", ink:"#0f172a" };
const NLab = v => `${nLen(v)}\u00a0cm`, nLen = v => { const r = r6(v); return isInt(r6(r * 100)) ? String(r).replace("-", MINUS) : r.toFixed(1); };
/* how wide words are, near enough */
const wLab = (t, fs) => [...plainT(String(t))].reduce((a, c) => a + (/[0-9]/.test(c) ? .5 : /[.,:]/.test(c) ? .25 : /\s/.test(c) ? .25 : /[ilj]/.test(c) ? .28 : /[mwMW]/.test(c) ? .8 : .5), 0) * fs;
/* rot can be a list: the page is turned one of those ways, one where every length has a clear place if there is one */
function SHP(P, o){
  o = o || {}; if(SHP.paper) o = Object.assign({ fs:20 }, o, { paper:true }); if(Array.isArray(o.rot)){ let h = null, m = 1e9; for(const r of shuffle(o.rot)){ const s = SHP(P, Object.assign({}, o, { rot:r })); if(SHP.bad < m){ m = SHP.bad; h = s; } if(!m) break; } SHP.bad = m; return h; }
  const rot = o.rot || 0, fs = o.fs || 17, K = o.paper ? { fill:"#fff", edge:"#000", base:"#000", ht:"#000", oth:"#000", dg:"#000", da:"#000", du:"#000", box:"#000", ink:"#000" } : Object.assign({}, SC_, o.fc ? { fill:o.fc } : {}), R = p => roQ(p, rot), g1 = v => (Math.round(v * 10) / 10).toString();
  const seg = [], lab = [], RAB = [], pts = P.map(R); let ext = pts.slice();
  /* the heights: from the foot to the opposite side, with the base line made longer when the foot is off its end */
  const HT = (o.ht || []).map(z => { const s = sdQ(P, z.i), h = htQ(P, z.i); let x = ftQ(P, z.i); if(P.length === 4 && z.t != null){ const a = alQ(P, z.i, P[(z.i + 3) % 4]), b = alQ(P, z.i, P[(z.i + 2) % 4]); x = a + (b - a) * z.t; } const f = [s.p[0] + s.d[0] * x, s.p[1] + s.d[1] * x], t = [f[0] + s.n[0] * h, f[1] + s.n[1] * h], out = x < -1e-6 ? s.p : x > s.L + 1e-6 ? s.q : null; ext.push(R(f), R(t)); return Object.assign({}, z, { f, t, s, x, out }); });
  (o.ln || []).forEach(z => ext.push(R(z.p), R(z.q))); if(o.inc) ext = ext.concat(o.inc.map(R));
  const bb = o.box ? [[0, 0], [Math.max(...P.map(p => p[0])), 0], [Math.max(...P.map(p => p[0])), Math.max(...P.map(p => p[1]))], [0, Math.max(...P.map(p => p[1]))]] : null;
  const X = ext.map(p => p[0]), Y = ext.map(p => p[1]), x0 = Math.min(...X), x1 = Math.max(...X), y0 = Math.min(...Y), y1 = Math.max(...Y);
  const any = (o.sd || []).some(Boolean) || (o.bw || []).some(Boolean), longest = Math.max(0, ...[].concat(o.sd || [], o.bw || [], rot || HT.some(z => z.out && z.w) ? (o.ht || []).map(z => z.w) : []).filter(Boolean).map(t => wLab(t, fs))), mx = o.mx != null ? o.mx : longest && (rot % 180 || (o.sd || []).some((w, i) => w && Math.abs(sdQ(P, i).d[1]) > .3) || o.bw || HT.some(z => z.out && z.w)) ? Math.min(80, longest + 14) : 16, my = o.my != null ? o.my : any ? fs * 1.55 + 4 : 14, S = o.S || Math.min(((o.W || 380) - 2 * mx) / Math.max(.01, x1 - x0), ((o.H || 250) - 2 * my) / Math.max(.01, y1 - y0)), M = p => { const q = R(p); return [mx + (q[0] - x0) * S, my + (y1 - q[1]) * S]; }, W = (x1 - x0) * S + 2 * mx, H = (y1 - y0) * S + 2 * my;
  const pg = (Q, f, st, sw, d) => `<polygon points="${Q.map(M).map(p => p.map(g1).join(",")).join(" ")}" fill="${f}" stroke="${st}" stroke-width="${sw}" stroke-linejoin="round"${d ? ` stroke-dasharray="${d}"` : ""}/>`, lnS = (p, q, c, w, d, k) => { const a = M(p), b = M(q); if(k !== false) seg.push([a, b]); return `<line x1="${g1(a[0])}" y1="${g1(a[1])}" x2="${g1(b[0])}" y2="${g1(b[1])}" stroke="${c}" stroke-width="${w}" stroke-linecap="${d ? "butt" : "round"}"${d ? ` stroke-dasharray="${d}"` : ""}/>`; };
  /* a right angle at c, along d and up n (in cm) */
  const raS_ = (c, d, n, z, col) => { const e = z / S, a = M([c[0] + d[0] * e, c[1] + d[1] * e]), b = M([c[0] + (d[0] + n[0]) * e, c[1] + (d[1] + n[1]) * e]), f = M([c[0] + n[0] * e, c[1] + n[1] * e]), o_ = M(c), XX = [a, b, f, o_].map(p => p[0]), YY = [a, b, f, o_].map(p => p[1]); RAB.push([Math.min(...XX), Math.min(...YY), Math.max(...XX), Math.max(...YY)]); return `<path d="M${a.map(g1).join(" ")}L${b.map(g1).join(" ")}L${f.map(g1).join(" ")}" fill="none" stroke="${col}" stroke-width="1.8"/>`; };
  let g = ""; if(bb) g += pg(bb, o.paper ? "#fff" : "#f5f3ff", K.box, o.paper ? 1.4 : 1.8, o.boxD || "");
  g += pg(P, K.fill, K.edge, 2.2);
  if(o.gr){ let d = ""; const ax0 = Math.floor(Math.min(...P.map(p => p[0])) + 1e-9), ax1 = Math.ceil(Math.max(...P.map(p => p[0])) - 1e-9), ay1 = Math.ceil(Math.max(...P.map(p => p[1])) - 1e-9), ay0 = Math.floor(Math.min(...P.map(p => p[1])) + 1e-9); for(let i = ax0; i <= ax1; i++){ const a = M([i, ay0]), b = M([i, ay1]); d += `M${g1(a[0])} ${g1(a[1])}L${g1(b[0])} ${g1(b[1])}`; } for(let j = ay0; j <= ay1; j++){ const a = M([ax0, j]), b = M([ax1, j]); d += `M${g1(a[0])} ${g1(a[1])}L${g1(b[0])} ${g1(b[1])}`; } g += `<path d="${d}" stroke="${o.paper ? "#999" : "#94a3b8"}" stroke-width="1" fill="none" opacity=".8"/>` + pg(P, "none", K.edge, 2.4); }
  P.forEach((p, i) => seg.push([M(p), M(P[(i + 1) % P.length])])); if(bb) bb.forEach((p, i) => seg.push([M(p), M(bb[(i + 1) % 4])]));
  if(o.base != null){ const s = sdQ(P, o.base); g += lnS(s.p, s.q, K.base, o.paper ? 6 : 5.5); }
  /* ticks on equal sides, arrows on parallel ones */
  (o.tk || []).forEach((n, i) => { if(!n) return; const a = M(P[i]), b = M(P[(i + 1) % P.length]), m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], l = Math.hypot(b[0] - a[0], b[1] - a[1]), d = [(b[0] - a[0]) / l, (b[1] - a[1]) / l]; for(let k = 0; k < n; k++){ const z = (k - (n - 1) / 2) * 5, c = [m[0] + d[0] * z, m[1] + d[1] * z]; g += `<line x1="${g1(c[0] - d[1] * 6)}" y1="${g1(c[1] + d[0] * 6)}" x2="${g1(c[0] + d[1] * 6)}" y2="${g1(c[1] - d[0] * 6)}" stroke="${K.edge}" stroke-width="2"/>`; } });
  (o.pal || []).forEach(i => { let a = M(P[i]), b = M(P[(i + 1) % P.length]); if(b[0] < a[0]) [a, b] = [b, a]; const l = Math.hypot(b[0] - a[0], b[1] - a[1]), d = [(b[0] - a[0]) / l, (b[1] - a[1]) / l], k = .3, m = [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k]; g += `<path d="M${g1(m[0] - d[0] * 7 - d[1] * 5)} ${g1(m[1] - d[1] * 7 + d[0] * 5)}L${g1(m[0])} ${g1(m[1])}L${g1(m[0] - d[0] * 7 + d[1] * 5)} ${g1(m[1] - d[1] * 7 - d[0] * 5)}" fill="none" stroke="${K.edge}" stroke-width="2.200" stroke-linejoin="round" stroke-linecap="round"/>`; });
  const mdl = p => [(p[0]), (p[1])], add = (t, a, b, nn, c, pri, both, k0) => { if(!t) return; const A = M(a), B = M(b), n0 = nn ? (() => { const z = M([a[0] + nn[0], a[1] + nn[1]]), l = Math.hypot(z[0] - A[0], z[1] - A[1]) || 1; return [(z[0] - A[0]) / l, (z[1] - A[1]) / l]; })() : [0, -1]; lab.push({ t, A, B, n:n0, c, pri, both, k0:k0 || .5, ins:!!(o.dg && both) }); };
  /* the diagonals of a kite */
  if(o.dg){ const c = [P[0][0], P[1][1]]; g += lnS(P[3], P[1], K.da, 3) + lnS(P[0], P[2], K.du, 3) + (o.noRa ? "" : raS_(c, [c[0] > (P[1][0] + P[3][0]) / 2 + 1e-9 ? -1 : 1, 0], [0, 1], 11, K.ink)); if(o.dg[0]) add(o.dg[0], P[3], P[1], [0, -1], K.da, 1, true, .3); if(o.dg[1]) add(o.dg[1], P[0], P[2], [1, 0], K.du, 1, true, .36); if(o.pa){ const e = [[P[3], c, [0, -1]], [c, P[1], [0, -1]], [P[0], c, [1, 0]], [c, P[2], [1, 0]]]; o.pa.forEach((t, i) => t && add(t, e[i][0], e[i][1], e[i][2], i < 2 ? K.da : K.du, 1, true)); } }
  if(o.mw){ const h = Math.max(...P.map(p => p[1])), a = [(P[0][0] + P[3][0]) / 2, h / 2], b = [(P[1][0] + P[2][0]) / 2, h / 2]; g += lnS(a, b, K.dg, 2.8, "7 5"); add(o.mw === true ? "" : o.mw, a, b, [0, 1], K.dg, 1, true); }
  HT.forEach(z => { const c = o.paper ? K.ht : z.c || K.ht; if(z.out) g += lnS(z.out, z.f, K.oth, 1.8, "5 5", false); g += lnS(z.f, z.t, c, 2.8, z.w || z.l || o.paper ? "7 5" : ""); if(!z.no) g += raS_(z.f, z.out ? [Math.sign(z.x < 0 ? 1 : -1) * z.s.d[0], Math.sign(z.x < 0 ? 1 : -1) * z.s.d[1]] : z.x > z.s.L / 2 ? [-z.s.d[0], -z.s.d[1]] : z.s.d, z.s.n, 12, c); if(P.length === 4 && z.t != null && (z.x < alQ(P, z.i, P[(z.i + 3) % 4]) - 1e-6)) void 0; add(z.w, z.f, z.t, z.out ? z.x < 0 ? [-z.s.d[0], -z.s.d[1]] : z.s.d : z.x > z.s.L / 2 ? [-z.s.d[0], -z.s.d[1]] : z.s.d, c, 1, true, z.k0); });
  (o.ln || []).forEach(z => { const c = z.c && !o.paper ? z.c : o.paper ? "#000" : K.oth; g += lnS(z.p, z.q, c, z.sw || 2.6, z.d == null ? "7 5" : z.d); if(z.ra) g += raS_(z.ra[0], z.ra[1], z.ra[2], 12, c); add(z.w, z.p, z.q, [(z.q[1] - z.p[1]), -(z.q[0] - z.p[0])], c, 1, true, z.k0); });
  (o.sd || []).forEach((t, i) => { const s = sdQ(P, i); add(t, s.p, s.q, [-s.n[0], -s.n[1]], i === o.base ? K.base : K.ink, 0, false); });
  if(o.bw && bb){ add(o.bw[0], bb[0], bb[1], [0, -1], K.box, 0); add(o.bw[1], bb[1], bb[2], [1, 0], K.box, 0); }
  /* the words: outside labels first, then the ones inside, each in the clearest of its places */
  const put = RAB.slice(), hitS = (s, b) => { let t0 = 0, t1 = 1; const d = [s[1][0] - s[0][0], s[1][1] - s[0][1]]; for(const [p, q] of [[-d[0], s[0][0] - b[0]], [d[0], b[2] - s[0][0]], [-d[1], s[0][1] - b[1]], [d[1], b[3] - s[0][1]]]){ if(Math.abs(p) < 1e-9){ if(q < 0) return false; } else { const r = q / p; if(p < 0){ if(r > t1) return false; if(r > t0) t0 = r; } else { if(r < t0) return false; if(r < t1) t1 = r; } } } return t1 > t0; };
  const PX = P.map(M), inP = q => { let r = false; for(let i = 0, j = PX.length - 1; i < PX.length; j = i++){ const a = PX[i], b = PX[j]; if((a[1] > q[1]) !== (b[1] > q[1]) && q[0] < (b[0] - a[0]) * (q[1] - a[1]) / (b[1] - a[1]) + a[0]) r = !r; } return r; };
  let bad = 0; lab.sort((a, b) => a.pri - b.pri).forEach(z => {
    const w = wLab(z.t, fs), h = fs * .74, best = { c:1e9 };
    for(const side of z.both ? [1, -1] : [1]) for(const k of [.5, .42, .58, .34, .66, .26, .74, .18, .82]) for(const far of [0, 5, 11]){ const n = [z.n[0] * side, z.n[1] * side], e = Math.abs(n[0]) * w / 2 + Math.abs(n[1]) * h / 2 + 7 + far, c = [z.A[0] + (z.B[0] - z.A[0]) * k + n[0] * e, z.A[1] + (z.B[1] - z.A[1]) * k + n[1] * e], b = [c[0] - w / 2 - 2, c[1] - h / 2 - 2, c[0] + w / 2 + 2, c[1] + h / 2 + 2]; let cost = Math.abs(k - z.k0) * 20 + (side < 0 ? 5 : 0) + far * (z.ins ? 4 : 1); if(z.ins && !inP(c)) cost += 130; seg.forEach(s => { if(hitS(s, b)) cost += 100; }); put.forEach(q => { if(b[0] < q[2] && b[2] > q[0] && b[1] < q[3] && b[3] > q[1]) cost += 300; }); if(b[0] < 1 || b[1] < 1 || b[2] > W - 1 || b[3] > H - 1) cost += 120; if(cost < best.c) Object.assign(best, { c:cost, p:c, b }); }
    if(best.c >= 100) bad++; put.push(best.b); g += `<text x="${g1(best.p[0])}" y="${g1(best.p[1] + h / 2)}" font-size="${fs}" text-anchor="middle" fill="${z.c}" class="mtx halo">${z.t}</text>`;
  });
  /* letters on lines: at the far end */
  const LET = (t, p, q, c) => { const a = M(p), b = M(q), l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, x = b[0] + (b[0] - a[0]) / l * 14, y = b[1] + (b[1] - a[1]) / l * 14; g += `<text x="${g1(x)}" y="${g1(y + 6)}" font-size="${fs + 1}" text-anchor="middle" fill="${c}" font-weight="800" class="halo">${t}</text>`; };
  HT.forEach(z => z.l && LET(z.l, z.f, z.t, z.c || K.ht)); (o.ln || []).forEach(z => z.l && LET(z.l, z.p, z.q, o.paper ? "#000" : z.c || K.oth));
  /* a letter in a ring ON its line, as far as it can be from the other lines */
  const dSeg = (q, s) => { const d = [s[1][0] - s[0][0], s[1][1] - s[0][1]], l = d[0] * d[0] + d[1] * d[1] || 1, k = Math.max(0, Math.min(1, ((q[0] - s[0][0]) * d[0] + (q[1] - s[0][1]) * d[1]) / l)); return Math.hypot(q[0] - s[0][0] - d[0] * k, q[1] - s[0][1] - d[1] * k); }, LB = (o.ln || []).filter(z => z.b), RG = [];
  LB.forEach(z => { const s = [M(z.p), M(z.q)], oth = P.map((p, i) => [M(p), M(P[(i + 1) % P.length])]).concat(LB.filter(q => q !== z).map(q => [M(q.p), M(q.q)])); let b = null, f = -1; for(let k = .12; k < .9; k += .02){ const q = [s[0][0] + (s[1][0] - s[0][0]) * k, s[0][1] + (s[1][1] - s[0][1]) * k], m = Math.min(30, ...oth.map(e => dSeg(q, e)), ...RG.map(r => Math.hypot(q[0] - r[0], q[1] - r[1]) - 14)) - Math.abs(k - .5) * 4; if(m > f){ f = m; b = q; } } RG.push(b); if(f < 11) SHP.bad = ++bad; const c = o.paper ? "#000" : z.c || K.oth; g += `<circle cx="${g1(b[0])}" cy="${g1(b[1])}" r="${g1(fs * .66)}" fill="#fff" stroke="${c}" stroke-width="1.6"/><text x="${g1(b[0])}" y="${g1(b[1] + fs * .33)}" font-size="${g1(fs * .92)}" text-anchor="middle" fill="${c}" font-weight="800" class="mtx">${z.b}</text>`; });
  if(o.mid){ const c = M([P.reduce((s, p) => s + p[0], 0) / P.length, P.reduce((s, p) => s + p[1], 0) / P.length]); g += `<text x="${g1(c[0])}" y="${g1(c[1] + 6)}" font-size="${fs}" text-anchor="middle" fill="${K.edge}" font-weight="800" class="mtx halo">${o.mid}</text>`; }
  SHP.bad = bad; return `<svg class="shS${o.cls ? " " + o.cls : ""}" viewBox="0 0 ${g1(W)} ${g1(H)}" data-w="${g1(W)}"${bad ? ` data-bad="${bad}"` : ""} style="--ar:${(W / H).toFixed(3)}" role="img" aria-label="${esc(o.aria || "A shape with its lengths")}">${g}${o.more ? o.more(M, S) : ""}</svg>`;
}
/* what is said about a shape, for anyone who can’t see it */
const shSay = (n, L) => `${cap(n)}. ${L.filter(Boolean).join(". ")}`;
/* small shapes on answer cards */
const SM = (P, o) => SHP(P, Object.assign(SHP.paper ? { W:250, H:170, fs:21 } : { W:190, H:128, fs:18, my:22 }, o || {}));
/* a triangle with its base and height */
const triP = (b, h, x, o) => SHP(TRI(b, h, x), Object.assign({ H:210, sd:[NLab(b), null, null], ht:[{ i:0, w:NLab(h) }], aria:`A triangle with a base of ${b} cm and a height of ${h} cm` }, o || {}));
/* a form whose lines are tested together: chk(picks, numbers as read) → true, { say, bad:[lines that are wrong] } or { nudge } */
const FORMC = (o, rows, chk) => { const it = FORMQ(o, rows); it.steps[0].chkF = chk; return it; };
function markChk(it, s){
  const R0 = s.rows, miss = R0.findIndex((r, i) => r.field ? empty(s.vals[i]) : s.picks[i] == null); if(miss >= 0) return { invalid:`Finish every line first: ${plainT(R0[miss].lab).replace(/[:?…]+$/, "").replace(/^(.)/, m => m.toLowerCase())}.` };
  const V = R0.map((r, i) => r.field ? readNum(s.vals[i]) : null), e = V.find(v => v && v.err); if(e) return { invalid:PARSE_MSG[e.err] || PARSE_MSG.num };
  const c = s.chkF(s.picks, V.map(v => v && v.x), V); if(c && c.nudge) return c; if(c === true){ R0.forEach((r, i) => { if(!r.field) r.ans = s.picks[i]; }); return { ok:true, marks:R0.map(() => true) }; }
  return { ok:false, marks:R0.map((r, i) => !(c.bad || upTo(R0.length)).includes(i)), fix:`${c.say ? c.say + " " : ""}${s.why()}` };
}
/* a unit typed after the number that isn’t the one beside the box: a nudge, or null. An area needs its little 2, and a length has none */
const uKey = z => plainT(String(z)).toLowerCase().replace(/squared|square/g, "").replace(/[²2^.\s\u00a0]/g, "").replace(/millimetres?/, "mm").replace(/centimetres?/, "cm").replace(/kilometres?/, "km").replace(/hectares?/, "ha").replace(/metres?/, "m"), uSq = z => /²|2|square/i.test(plainT(String(z)));
const unitOff = (f, r) => { if(!f.unit || !r.unit) return null; const U = /^(mm|cm|m|km|ha)$/, a = uKey(r.unit), b = uKey(f.unit); if(!U.test(a) || !U.test(b)) return null; if(a !== b) return `The answer goes in ${f.unit} here. How many is that?`; if(a === "ha" || uSq(r.unit) === uSq(f.unit)) return null; return uSq(f.unit) ? `An area is a number of squares, so its unit is ${f.unit}. Look at the unit that you typed.` : `This is a length, so its unit is ${f.unit}. Look at the unit that you typed.`; };
/* =====================================================================
   A CORNER TO DRAG ON A GRID (bd dg). Each square is 1 cm by 1 cm.
     DGQ(o, { n, m, mk:v → corners, v0, lim:[[x0, x1], [y0, y1]], ax "x" "y" or "xy", chk:v → true, a message or { nudge }, sol, base, words, more:v → extra lines [[p, q, colour]] })
   v is where the ring is: it moves from one grid corner to the next.
   ===================================================================== */
const DGQ = (o, z) => BDQ(Object.assign({ sig:"dg" + JSON.stringify([z.n, z.m, z.v0, z.sol, z.ax]) }, o), { mode:"dg", z, v:z.v0.slice(), moved:false });
const dgC = 32, dgM = 14, dgP = (z, p) => [dgM + p[0] * dgC, dgM + (z.m - p[1]) * dgC];
function dgInner(s){
  const z = s.z, done = isDone(s), v = done && !s.last ? z.sol : s.v, P = z.mk(v), L = Q => Q.map(p => dgP(z, p).map(pxQ).join(",")).join(" "), c = dgP(z, v), good = done; let h = `<polygon points="${L(P)}" fill="${good ? "#bbf7d0" : "#ddd6fe"}" fill-opacity=".72" stroke="${good ? "#15803d" : "#6d28d9"}" stroke-width="3" stroke-linejoin="round"/>`;
  (z.more ? z.more(v) : []).forEach(q => { const a = dgP(z, q[0]), b = dgP(z, q[1]); h += `<path d="M${a.map(pxQ).join(" ")}L${b.map(pxQ).join(" ")}" stroke="${q[2] || "#c2410c"}" stroke-width="2.6" stroke-dasharray="6 5" fill="none"/>`; });
  if(z.base){ const a = dgP(z, z.base[0]), b = dgP(z, z.base[1]); h += `<path d="M${a.map(pxQ).join(" ")}L${b.map(pxQ).join(" ")}" stroke="#1d4ed8" stroke-width="6" stroke-linecap="round"/>`; }
  return done ? h : h + `<g id="dgH"><circle cx="${pxQ(c[0])}" cy="${pxQ(c[1])}" r="15" fill="#fdf2f8" fill-opacity=".7" stroke="#db2777" stroke-width="4"/><circle cx="${pxQ(c[0])}" cy="${pxQ(c[1])}" r="4" fill="#db2777"/></g>`;
}
function dgSvg(s){
  const z = s.z, W = z.n * dgC + 2 * dgM, H = z.m * dgC + 2 * dgM; let d = ""; for(let i = 0; i <= z.n; i++) d += `M${dgM + i * dgC} ${dgM}V${H - dgM}`; for(let j = 0; j <= z.m; j++) d += `M${dgM} ${dgM + j * dgC}H${W - dgM}`;
  return `<svg class="dgS" id="dgS" viewBox="0 0 ${W} ${H}" style="--w:${W}" role="group" ${isDone(s) ? "" : 'tabindex="0" '}aria-label="${esc(z.words)}. Each square is 1 cm by 1 cm. ${isDone(s) ? "" : "Use the arrow keys to move the pink ring."}"><rect x="${dgM}" y="${dgM}" width="${W - 2 * dgM}" height="${H - 2 * dgM}" fill="#fff"/><path d="${d}" stroke="#cbd5e1" stroke-width="1.3" fill="none"/><g id="dgG">${dgInner(s)}</g></svg>`;
}
const DGA = { x:[["-1,0", "←", "Left"], ["1,0", "→", "Right"]], y:[["0,-1", "↓", "Down"], ["0,1", "↑", "Up"]] };
const dgHTML = (it, s) => { const z = s.z, A = (z.ax === "xy" ? DGA.x.concat(DGA.y) : DGA[z.ax]); return `<div class="plotQ dgQ${isDone(s) ? " done" : ""}" id="dgQ">${dgSvg(s)}${isDone(s) ? "" : `<div class="chB">${A.slice(0, A.length / 2).map(a => `<button type="button" class="chT" data-dg="${a[0]}" aria-label="${a[2]}">${a[1]}</button>`).join("")}<span>Drag the ring</span>${A.slice(A.length / 2).map(a => `<button type="button" class="chT" data-dg="${a[0]}" aria-label="${a[2]}">${a[1]}</button>`).join("")}</div>`}</div>`; };
function bindDg(it, s){
  if(isDone(s)) return; const box = $("dgQ"), svg = $("dgS"), GG = $("dgG"), z = s.z; let D = null;
  const at = e => { const r = svg.getBoundingClientRect(), k = (z.n * dgC + 2 * dgM) / r.width; return [((e.clientX - r.left) * k - dgM) / dgC, z.m - ((e.clientY - r.top) * k - dgM) / dgC]; }, hit = p => Math.hypot(p[0] - s.v[0], p[1] - s.v[1]) < 1.35, lim = v => [z.ax === "y" ? z.v0[0] : clamp(Math.round(v[0]), z.lim[0][0], z.lim[0][1]), z.ax === "x" ? z.v0[1] : clamp(Math.round(v[1]), z.lim[1][0], z.lim[1][1])];
  const to = v => { v = lim(v); if(v[0] === s.v[0] && v[1] === s.v[1]) return; s.v = v; s.moved = true; GG.innerHTML = dgInner(s); }, clr = () => { const f = $("fb"); if(f && f.classList.contains("warn")) setPrompt("", ""); };
  svg.addEventListener("pointerdown", e => { if(e.button) return; const p = at(e); D = { p, h:hit(p), d:[s.v[0] - p[0], s.v[1] - p[1]], mv:false }; if(D.h){ e.preventDefault(); try{ svg.setPointerCapture(e.pointerId); } catch(q){} svg.classList.add("drag"); } });
  svg.addEventListener("pointermove", e => { if(!D || !D.h) return; const p = at(e); D.mv = true; to([p[0] + D.d[0], p[1] + D.d[1]]); });
  svg.addEventListener("pointerup", e => { if(D && !D.mv && !D.h){ const p = at(e); if(Math.hypot(p[0] - D.p[0], p[1] - D.p[1]) < .4) to(p); } D = null; svg.classList.remove("drag"); clr(); });
  svg.addEventListener("pointercancel", () => { D = null; svg.classList.remove("drag"); });
  svg.addEventListener("touchstart", e => { const t = e.touches[0]; if(e.touches.length === 1 && e.cancelable && hit(at(t))) e.preventDefault(); }, { passive:false });
  svg.addEventListener("keydown", e => { const k = { ArrowRight:[1, 0], ArrowLeft:[-1, 0], ArrowUp:[0, 1], ArrowDown:[0, -1] }[e.key]; if(!k) return; e.preventDefault(); e.stopPropagation(); to([s.v[0] + k[0], s.v[1] + k[1]]); clr(); });
  box.addEventListener("click", e => { const b = e.target.closest("[data-dg]"); if(b){ const k = b.dataset.dg.split(",").map(Number); to([s.v[0] + k[0], s.v[1] + k[1]]); clr(); } });
}
function markDg(it, s){
  if(!s.moved) return { invalid:"Drag the pink ring first." }; const c = s.z.chk(s.v); if(c === true) return { ok:true, marks:[true] }; if(c && c.nudge) return c;
  return { ok:false, marks:[false], fix:`${c ? c + " " : ""}${s.why()}` };
}
/* =====================================================================
   SHAPES MADE OF SHAPES, AND PARTS OF CIRCLES, for a card and for paper.
   Lengths are in cm (or m), y up, angles in degrees, anticlockwise from
   the right. The scale is true.
     CMP(o)       the picture. o.it, drawn in order: { P:[corners] or s:[cx, cy, r, a0, a1] (a sector; 0 to 360 is a whole circle), ri (a piece of a ring), f its colour: a green, b purple, c yellow, d blue, x taken away, w white, n none · t words in it, tp where · dash }
                  ln:[{ p, q, w words, c colour, sw how thick (0: not drawn), d dashed, n:[x, y] which way the words go (else the clearer side), dm:[x, y] a line with ends, that way out }] ·
                  ar:[{ c, r, a0, a1, w, col, sw, i the words inside }] a curved edge · an:[{ c, a0, a1, w, col }] an angle · ra:[[corner, d, n]] right angles · cl:[[p, q]] cuts · gr:[x0, y0, x1, y1] squares ·
                  W, H the most room (px) · rot the page turned (a list: one where every length has a clear place) · fs · S pixels for 1 cm · aria · more(M, S) lines on top
     Words find their own place, and the picture is cut to fit round them. data-bad: a length that has no clear place.
     CMP.last = { M, S, W, H }   where things went
   ===================================================================== */
const PIr = Math.PI, SXR_ = Math.PI / 180, onC = (c, r, a) => [c[0] + r * Math.cos(a * SXR_), c[1] + r * Math.sin(a * SXR_)], arcP = (c, r, a0, a1) => { const n = Math.max(1, Math.ceil(absI(a1 - a0) / 4)); return upTo(n + 1).map(i => onC(c, r, a0 + (a1 - a0) * i / n)); };
const secC = (s, ri) => { const [x, y, r, a, b] = s, c = [x, y], O = arcP(c, r, a, b), full = absI(b - a) >= 359.99; return ri ? O.concat(arcP(c, ri, b, a)) : full ? O.slice(0, -1) : [c].concat(O); };
const CMC = { a:["#bbf7d0", "#14532d"], b:["#ddd6fe", "#5b21b6"], c:["#fde68a", "#92400e"], d:["#bae6fd", "#075985"], x:["#fdf2f8", "#be185d"], w:["#fff", "#334155"], n:["none", "#334155"], e:["#fed7aa", "#c2410c"], g:["#dcfce7", "#14532d"] }, CMG = { a:"#fff", b:"#d9d9d9", c:"#f0f0f0", d:"#e6e6e6", x:"hatch", w:"#fff", n:"none", e:"#ececec", g:"#fff" };
let cmN = 0;
function CMP(o){
  o = o || {}; if(SHP.paper) o = Object.assign({ fs:20 }, o, { paper:true });
  if(Array.isArray(o.rot)){ let h = null, m = 1e9, last = null; for(const r of shuffle(o.rot)){ const s = CMP(Object.assign({}, o, { rot:r })); if(CMP.bad < m){ m = CMP.bad; h = s; last = CMP.last; } if(!m) break; } CMP.bad = m; CMP.last = last; return h; }
  const fs = o.fs || 17, rot = o.rot || 0, id = "cm" + (++cmN), W0 = o.W || 390, H0 = o.H || 250, g1 = v => (Math.round(v * 10) / 10).toString(), IT = (o.it || []).map(z => Object.assign({}, z, { Q:z.s ? secC(z.s, z.ri) : z.P })), ink = o.paper ? "#000" : "#334155";
  const mod = IT.flatMap(z => z.Q).concat((o.ln || []).flatMap(z => [z.p, z.q]), (o.cl || []).flat(), o.gr ? [[o.gr[0], o.gr[1]], [o.gr[2], o.gr[3]]] : [], o.inc || []).map(p => roQ(p, rot)), X = mod.map(p => p[0]), Y = mod.map(p => p[1]), x0 = Math.min(...X), x1 = Math.max(...X), y1 = Math.max(...Y), y0 = Math.min(...Y);
  const hitS = (s, b) => { let t0 = 0, t1 = 1; const d = [s[1][0] - s[0][0], s[1][1] - s[0][1]]; for(const [p, q] of [[-d[0], s[0][0] - b[0]], [d[0], b[2] - s[0][0]], [-d[1], s[0][1] - b[1]], [d[1], b[3] - s[0][1]]]){ if(absI(p) < 1e-9){ if(q < 0) return false; } else { const r = q / p; if(p < 0){ if(r > t1) return false; if(r > t0) t0 = r; } else { if(r < t0) return false; if(r < t1) t1 = r; } } } return t1 > t0; };
  const draw = S => {
    const M = p => { const q = roQ(p, rot); return [(q[0] - x0) * S, (y1 - q[1]) * S]; }, seg = [], put = []; let B = [1e9, 1e9, -1e9, -1e9], g = "", bad = 0; const ext = (a, b) => { B = [Math.min(B[0], a[0]), Math.min(B[1], a[1]), Math.max(B[2], b[0]), Math.max(B[3], b[1])]; }, pt = p => ext(p, p);
    if(o.gr){ let d = ""; const [a, b, c, e] = o.gr; for(let i = a; i <= c; i++){ const p = M([i, b]), q = M([i, e]); d += `M${g1(p[0])} ${g1(p[1])}L${g1(q[0])} ${g1(q[1])}`; } for(let j = b; j <= e; j++){ const p = M([a, j]), q = M([c, j]); d += `M${g1(p[0])} ${g1(p[1])}L${g1(q[0])} ${g1(q[1])}`; } g += `<path d="${d}" stroke="${o.paper ? "#bbb" : "#cbd5e1"}" stroke-width="1.1" fill="none"/>`; pt(M([a, b])); pt(M([c, e])); }
    const pg = (Q, z) => { const c = CMC[z.f || "a"], f = o.paper ? CMG[z.f || "a"] : c[0], fl = z.f === "x" ? `url(#${id}h)` : f; return `<polygon points="${Q.map(M).map(p => p.map(g1).join(",")).join(" ")}" fill="${fl}" stroke="${o.paper ? "#000" : c[1]}" stroke-width="${z.sw || 2.2}" stroke-linejoin="round"${z.dash ? ` stroke-dasharray="7 5"` : ""}${o.gr && !o.paper && z.f !== "n" ? ` fill-opacity=".62"` : o.gr && o.paper ? ` fill-opacity=".001"` : ""}/>`; };
    IT.forEach(z => { g += pg(z.Q, z); const R = z.Q.map(M); R.forEach((p, i) => { pt(p); seg.push([p, R[(i + 1) % R.length]]); }); });
    if(o.slot) g += `<g id="${o.slot}"></g>`;
    const lnS = (a, b, c, w, d) => `<line x1="${g1(a[0])}" y1="${g1(a[1])}" x2="${g1(b[0])}" y2="${g1(b[1])}" stroke="${c}" stroke-width="${w}" stroke-linecap="${d ? "butt" : "round"}"${d ? ` stroke-dasharray="${d}"` : ""}/>`;
    (o.cl || []).forEach(z => { const a = M(z[0]), b = M(z[1]); seg.push([a, b]); g += lnS(a, b, "#fff", 6) + lnS(a, b, o.paper ? "#000" : "#db2777", 3.4, "8 5"); });
    (o.ra || []).forEach(z => { const e = 11 / S, [c, d, n] = z, P = [[c[0] + d[0] * e, c[1] + d[1] * e], [c[0] + (d[0] + n[0]) * e, c[1] + (d[1] + n[1]) * e], [c[0] + n[0] * e, c[1] + n[1] * e]].map(M), A = P.concat([M(c)]); g += `<path d="M${P.map(p => p.map(g1).join(" ")).join("L")}" fill="none" stroke="${ink}" stroke-width="1.8"/>`; put.push([Math.min(...A.map(p => p[0])), Math.min(...A.map(p => p[1])), Math.max(...A.map(p => p[0])), Math.max(...A.map(p => p[1]))]); });
    const LB = []; (o.ln || []).forEach(z => { let a = M(z.p), b = M(z.q); const c = o.paper ? "#000" : z.c || "#0f172a", dir = v => { const q = roQ(v, rot); return [q[0], -q[1]]; };
      if(z.dm){ const n = dir(z.dm), k = z.off || 17, l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, u = [-(b[1] - a[1]) / l * 5, (b[0] - a[0]) / l * 5]; a = [a[0] + n[0] * k, a[1] + n[1] * k]; b = [b[0] + n[0] * k, b[1] + n[1] * k]; g += lnS(a, b, o.paper ? "#000" : z.c || "#64748b", 1.7) + [a, b].map(p => lnS([p[0] - u[0], p[1] - u[1]], [p[0] + u[0], p[1] + u[1]], o.paper ? "#000" : z.c || "#64748b", 1.7)).join(""); seg.push([a, b]); pt(a); pt(b); LB.push({ t:z.w, a, b, n, c, one:true }); }
      else { if(z.sw !== 0 && (z.sw || z.d)){ g += lnS(a, b, c, z.sw || 2.6, z.d ? "7 5" : ""); seg.push([a, b]); } LB.push({ t:z.w, a, b, n:z.n ? dir(z.n) : null, c, one:!!z.n, k0:z.k0, pri:z.d ? 1 : 0 }); } });
    (o.ar || []).forEach(z => { const P = arcP(z.c, z.r, z.a0, z.a1).map(M), c = o.paper ? "#000" : z.col || "#c2410c"; if(z.sw !== 0) g += `<path d="M${P.map(p => p.map(g1).join(" ")).join("L")}" fill="none" stroke="${c}" stroke-width="${z.sw || 4}" stroke-linecap="round"/>`; P.forEach(pt); if(z.w) LB.push({ t:z.w, arc:z, c }); });
    (o.an || []).forEach(z => { const h = absI(z.a1 - z.a0), R = (h < 35 ? 40 : 22) / S, c = o.paper ? "#000" : z.col || "#1d4ed8", rt = near(h, 90) && !z.w; if(rt) return; const P = arcP(z.c, R, z.a0, z.a1).map(M); g += `<path d="M${P.map(p => p.map(g1).join(" ")).join("L")}" fill="none" stroke="${c}" stroke-width="2.4"/>`; P.forEach((p, i) => i && seg.push([P[i - 1], p])); if(z.w) LB.push({ t:z.w, ang:z, R:R * S, c, pri:-1 }); });
    const word = (t, p, c) => `<text x="${g1(p[0])}" y="${g1(p[1] + fs * .33)}" font-size="${fs}" text-anchor="middle" fill="${c}" class="mtx halo">${t}</text>`;
    const best = (t, C) => { const w = wLab(t, fs), h = fs * .74; let b = null; C.forEach(([p, k]) => { const q = [p[0] - w / 2 - 2, p[1] - h / 2 - 2, p[0] + w / 2 + 2, p[1] + h / 2 + 2]; let c = k; seg.forEach(s => { if(hitS(s, q)) c += 100; }); put.forEach(r => { if(q[0] < r[2] && q[2] > r[0] && q[1] < r[3] && q[3] > r[1]) c += 300; }); if(!b || c < b.c) b = { c, p, q }; }); if(!b) return; if(b.c >= 100) bad++; put.push(b.q); ext([b.q[0], b.q[1]], [b.q[2], b.q[3]]); return b.p; };
    LB.filter(z => z.t).sort((a, b) => (a.pri || 0) - (b.pri || 0)).forEach(z => { const w = wLab(z.t, fs), h = fs * .74, C = [];
      if(z.arc){ const a = z.arc, s = a.i ? -1 : 1; [.5, .4, .6, .3, .7, .2, .8].forEach((k, i) => [0, 6, 13].forEach(f => { const q = a.a0 + (a.a1 - a.a0) * k, p = M(onC(a.c, a.r, q)), e = roQ([Math.cos(q * SXR_) * s, Math.sin(q * SXR_) * s], rot), n = [e[0], -e[1]], d = absI(n[0]) * w / 2 + absI(n[1]) * h / 2 + 8 + f; C.push([[p[0] + n[0] * d, p[1] + n[1] * d], i * 3 + f]); })); }
      else if(z.ang){ const a = z.ang, m = [.5, .4, .6, .3, .7]; m.forEach((k, i) => [0, 8, 16, 26, 38, 52].forEach(f => { const q = a.a0 + (a.a1 - a.a0) * k, e = roQ([Math.cos(q * SXR_), Math.sin(q * SXR_)], rot), n = [e[0], -e[1]], d = z.R + absI(n[0]) * w / 2 + absI(n[1]) * h / 2 + 5 + f, c = M(a.c); C.push([[c[0] + n[0] * d, c[1] + n[1] * d], i * 4 + f]); })); }
      else { const l = Math.hypot(z.b[0] - z.a[0], z.b[1] - z.a[1]) || 1, n0 = z.n || [-(z.b[1] - z.a[1]) / l, (z.b[0] - z.a[0]) / l]; (z.one ? [1] : [1, -1]).forEach(s => [.5, .42, .58, .34, .66, .26, .74, .18, .82].forEach(k => [0, 5, 11, 18].forEach(f => { const n = [n0[0] * s, n0[1] * s], d = absI(n[0]) * w / 2 + absI(n[1]) * h / 2 + 7 + f; C.push([[z.a[0] + (z.b[0] - z.a[0]) * k + n[0] * d, z.a[1] + (z.b[1] - z.a[1]) * k + n[1] * d], absI(k - (z.k0 || .5)) * 20 + f + (s < 0 ? 2 : 0)]); }))); }
      const p = best(z.t, C); if(p) g += word(z.t, p, z.c); });
    IT.forEach(z => { if(!z.t) return; const c = o.paper ? "#000" : CMC[z.f || "a"][1], R = z.Q.map(M), w = wLab(z.t, fs); let p = z.tp ? M(z.tp) : null; if(!p){ const xs = R.map(q => q[0]), ys = R.map(q => q[1]), inR = q => { let r = false; for(let i = 0, j = R.length - 1; i < R.length; j = i++){ const a = R[i], b = R[j]; if((a[1] > q[1]) !== (b[1] > q[1]) && q[0] < (b[0] - a[0]) * (q[1] - a[1]) / (b[1] - a[1]) + a[0]) r = !r; } return r; }, C = []; const cx = (Math.min(...xs) + Math.max(...xs)) / 2, cy = (Math.min(...ys) + Math.max(...ys)) / 2; for(let i = 1; i < 12; i++) for(let j = 1; j < 12; j++){ const q = [Math.min(...xs) + (Math.max(...xs) - Math.min(...xs)) * i / 12, Math.min(...ys) + (Math.max(...ys) - Math.min(...ys)) * j / 12]; if(inR(q)) C.push([q, Math.hypot(q[0] - cx, q[1] - cy) * .3]); } p = best(z.t, C); } if(p) g += word(z.t, p, c); });
    if(o.more) g += o.more(M, S); return { g, B, bad, M };
  };
  let S = o.S || Math.min(W0 / Math.max(.01, x1 - x0), H0 / Math.max(.01, y1 - y0)), D = null; for(let k = 0; k < 7; k++){ D = draw(S); if(o.S) break; const w = D.B[2] - D.B[0] + 8, h = D.B[3] - D.B[1] + 8; if(w <= W0 + .5 && h <= H0 + .5) break; const e = [w - (x1 - x0) * S, h - (y1 - y0) * S]; S = Math.min((W0 - e[0]) / Math.max(.01, x1 - x0), (H0 - e[1]) / Math.max(.01, y1 - y0), S * .995); if(!(S > 1)) S = 1; }
  const B = D.B, W = B[2] - B[0] + 8, H = B[3] - B[1] + 8; CMP.bad = D.bad; CMP.last = { M:D.M, S, W, H, x:B[0] - 4, y:B[1] - 4 };
  const hx = IT.some(z => z.f === "x") ? `<defs><pattern id="${id}h" width="8" height="8" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="8" height="8" fill="${o.paper ? "#fff" : "#fdf2f8"}"/><path d="M0 0V8" stroke="${o.paper ? "#000" : "#be185d"}" stroke-width="${o.paper ? 1.2 : 2.4}" opacity="${o.paper ? .7 : .4}"/></pattern></defs>` : "";
  return `<svg class="shS cmS${o.cls ? " " + o.cls : ""}" viewBox="${g1(B[0] - 4)} ${g1(B[1] - 4)} ${g1(W)} ${g1(H)}" data-w="${g1(W)}"${D.bad ? ` data-bad="${D.bad}"` : ""} style="--ar:${(W / H).toFixed(3)}" role="img" aria-label="${esc(o.aria || "A shape with its lengths")}">${hx}${D.g}</svg>`;
}
/* rounded to 1 decimal place, as it is written after ≈; the coefficient of π */
const R1_ = v => r6(Math.round((v + 1e-9) * 10) / 10), N1_ = v => R1_(v).toFixed(1).replace(/^(\d{5,})(?=\.)/, m => m.replace(/\B(?=(\d{3})+$)/g, "\u202f")), PIt = k => near(k, 1) ? "π" : `${nLen(k)}π`, U1 = (v, u) => `${nLen(v)}\u00a0${u}`, U2_ = (v, u) => `${nLen(v)}\u00a0${u}²`, AB2 = (v, u) => `about ${N1_(v)}\u00a0${u}²`, NWQ = s => `<span class="nw eqn">${s}</span>`;
/* a sum. A short one stays on one line; a long one may break in front of +, −, = or ≈, never inside a bracket */
const SQE = s => { if(plainT(s).length < 13) return NWQ(s); const L = [""]; let d = 0; s.split(" ").forEach(w => { if(!d && /^[+−=≈]$/.test(w) && L[L.length - 1]) L.push(w); else L[L.length - 1] += (L[L.length - 1] ? " " : "") + w; d += (w.match(/\(/g) || []).length - (w.match(/\)/g) || []).length; }); return L.map(NWQ).join(" <wbr>"); };
/* pieces joined with +: each one stays whole */
const plusQ = L => L.map((t, i) => NWQ((i ? "+ " : "") + t)).join(" <wbr>");
/* what a colour says on a screen, a letter or a shade says on paper */
const PW = (screen, paper) => SHP.paper ? paper : screen;
/* =====================================================================
   CUTS DRAWN BY HAND (bd cu). The shape is on a pad. Drag from one edge
   to another, or tap two places: each end goes to a corner, or to a whole
   number. The pieces, their names and their lengths come from the
   teaching tool's own cutting engine (ENG.hd).
     CUQ(o, { P, segs lengths written on it, gr squares, sn how far apart the places on an edge are, un, max cuts, sol:[cuts], need:"all" every piece has a formula · "sum" the pieces of sol, F a number box (the area) or null })
   With a number box, the mark is for the number: the cuts are there to help,
   unless need is given as well. Any cut that works is right.
   ===================================================================== */
const { smP, splitP, fmP, exSum, chOK, freeC, onE, inP, bbP, aP } = ENG.hd;
const CUK = ["a", "b", "c", "d", "e"], cutAll = (P, C) => { let L = [smP(P)]; for(const c of C){ let done = false; L = L.flatMap(p => { if(done) return [p]; const q = splitP(p, c[0], c[1]); if(q){ done = true; return q; } return [p]; }); if(!done) return null; } return L; };
const pcKey = f => f.nm + ":" + f.L.slice().sort((a, b) => a - b).map(v => r6(v)).join(), setKey = F => F.map(pcKey).sort().join("|"), exU = f => f.ex.replace(/\b\d{4,}\b/g, m => vs(+m)), arS = F => F.map(f => nLen(f.A)).join(" + ");
const CUQ = (o, z) => { const it = BDQ(Object.assign({ sig:"cu" + JSON.stringify([z.P, z.need, z.F && z.F.ans]) }, o), Object.assign({ mode:"cu", cuts:[], from:null, cur:null, vals:[""], sn:1, max:4, un:"cm" }, z)), s = it.steps[0], w0 = s.why; s.why = () => w0(isDone(s) && s.last && s.cuts.length ? cutAll(s.P, s.cuts).map(p => fmP(p)) : cutAll(s.P, s.sol).map(p => fmP(p)), isDone(s) && s.last && !!s.cuts.length); it.calc = !!o.calc; return it; };
const cuPts = s => { const L = []; s.P.forEach((p, i) => { const q = s.P[(i + 1) % s.P.length], d = Math.hypot(q[0] - p[0], q[1] - p[1]); L.push(p); const E = upTo(200).slice(1).map(k => [0, 1].map(j => ({ j, v:Math.min(p[j], q[j]) + k * s.sn }))).flat().filter(e => absI(q[e.j] - p[e.j]) > 1e-9 && e.v < Math.max(p[e.j], q[e.j]) - 1e-9 && near(e.v / s.sn, Math.round(e.v / s.sn))).map(e => (e.v - p[e.j]) / (q[e.j] - p[e.j])).filter(t => t > 1e-6 && t < 1 - 1e-6).sort((a, b) => a - b).filter((t, k, X) => !k || t - X[k - 1] > 1e-6); void d; E.forEach(t => L.push([r6(p[0] + (q[0] - p[0]) * t), r6(p[1] + (q[1] - p[1]) * t)])); }); return L; };
function cuSvg(s){
  const done = isDone(s), h = CMP({ it:[{ P:s.P, f:"g" }], ln:s.segs || [], gr:s.gr || null, W:430, H:s.gr ? 260 : 250, fs:18, slot:"cuP", aria:s.words, more:() => `<g id="cuG"></g>` }); s.M = CMP.last.M;
  return h.replace('<g id="cuP"></g>', () => `<g id="cuP">${cuIn(s)}</g>`).replace(/^<svg class="/, `<svg id="cuS" ${done ? "" : 'tabindex="0" '}class="cuS `).replace(/role="img" aria-label="([^"]*)"/, (m, a) => done ? m : `role="group" aria-label="${a}. Use the left and right arrow keys to go round the edge, and Enter to start and to finish a cut."`);
}
function cuIn(s){
  const done = isDone(s), own = !done || s.last && s.cuts.length, C = own ? s.cuts : s.sol, L = cutAll(s.P, C) || [s.P], M = s.M, pt = p => M(p).map(pxQ).join(","); if(!C.length) return "";
  let h = L.map((p, i) => `<polygon points="${p.map(pt).join(" ")}" fill="${CMC[CUK[i % 5]][0]}" fill-opacity="${s.gr ? .72 : 1}" stroke="${CMC[CUK[i % 5]][1]}" stroke-width="2.2" stroke-linejoin="round"/>`).join("") + C.map(c => `<path d="M${pt(c[0]).replace(",", " ")}L${pt(c[1]).replace(",", " ")}" stroke="#fff" stroke-width="6"/><path d="M${pt(c[0]).replace(",", " ")}L${pt(c[1]).replace(",", " ")}" stroke="${done ? "#15803d" : "#db2777"}" stroke-width="3.6" stroke-dasharray="8 5"/>`).join("");
  if(done) L.forEach((p, i) => { const f = fmP(p), c = cenP(p); if(f.ok && c) h += `<text x="${pxQ(M(c)[0])}" y="${pxQ(M(c)[1] + 6)}" font-size="17" text-anchor="middle" fill="${CMC[CUK[i % 5]][1]}" class="mtx halo">${nLen(f.A)}</text>`; });
  return h;
}
/* the middle of a piece, for a number: the place that is furthest from its edges */
const cenP = P => { const b = bbP(P); let B = null; for(let i = 1; i < 16; i++) for(let j = 1; j < 16; j++){ const z = [b[0] + (b[2] - b[0]) * i / 16, b[1] + (b[3] - b[1]) * j / 16]; if(!inP(P, z)) continue; const d = onE(P, z).d; if(!B || d > B.d + 1e-9) B = { d, z }; } return B && B.z; };
const cuHTML = (it, s) => { const done = isDone(s), m = s.marks && s.F ? s.marks[0] ? " right" : " wrong" : ""; return `<div class="plotQ cuQ${done ? " done" : ""}" id="cuQ">${cuSvg(s)}${done ? "" : `<div class="cuB"><span id="cuM">${s.F && !s.need ? "Draw your cuts here, if they help." : "Drag from edge to edge, or tap two places."}</span><button type="button" class="plotX" data-cu="u"${s.cuts.length ? "" : " disabled"}>Undo</button></div>`}${s.F ? `<div class="eqLine cuA"><span class="ansW">${s.F.al}</span><input class="cell ans${m}" data-v="0" inputmode="decimal" autocomplete="off" autocorrect="off" spellcheck="false" value="${esc(s.vals[0] || "")}"${done ? " readonly" : ""} aria-label="${esc(s.F.al)}"><span class="unitS">${s.F.unit}</span></div>` : ""}</div>`; };
/* what stops a piece: “has five sides, and there is no formula for that”, or “is a trapezium, and its sides lean, …” */
const noW = f => /^shape with /.test(f.nm) ? `has ${f.nm.slice(11)}, and ${String(f.why || "you can’t measure it").replace(/^it has \S+ sides, and /, "")}` : `is ${aP(f.nm)}, and ${f.why || "you can’t measure it"}`;
const CUERR = { one:"Cut one piece at a time: start and finish on the edge of the same piece.", out:"That line isn’t inside the shape. Start on one edge, and finish on another.", short:"Drag all the way from one edge to another." };
function bindCu(it, s){
  const box = $("cuQ"); if(!box) return; const svg = $("cuS"), GP = $("cuP"), GL = $("cuG"), fill = () => { GP.innerHTML = cuIn(s); const b = box.querySelector("[data-cu]"); if(b) b.disabled = !s.cuts.length; }; fill(); if(isDone(s)) return;
  const M = s.M, O = M([0, 0]), I = M([1, 0]), J = M([0, 1]), a = I[0] - O[0], b = J[0] - O[0], c = I[1] - O[1], d = J[1] - O[1], D = a * d - b * c, inv = q => { const x = q[0] - O[0], y = q[1] - O[1]; return [(d * x - b * y) / D, (a * y - c * x) / D]; };
  const at = e => { const p = new DOMPoint(e.clientX, e.clientY).matrixTransform(svg.getScreenCTM().inverse()); return inv([p.x, p.y]); }, px = () => { const r = svg.getScreenCTM(); return Math.hypot(a, c) * Math.hypot(r.a, r.b); }, PT = cuPts(s), hot = p => inP(s.P, p) || onE(s.P, p).d * px() < 34;
  const line = (p, q) => { const A = M(p), B = M(q); return `<path d="M${A.map(pxQ).join(" ")}L${B.map(pxQ).join(" ")}" stroke="#db2777" stroke-width="3.6" stroke-dasharray="8 5"/>`; }, ring = (p, r, f) => { const A = M(p); return `<circle cx="${pxQ(A[0])}" cy="${pxQ(A[1])}" r="${r}" fill="${f || "#fff"}" stroke="#db2777" stroke-width="3"/>`; }, show = h => { GL.innerHTML = h || ""; };
  const clr = () => { const f = $("fb"); if(f && f.classList.contains("warn")) setPrompt("", ""); }, idle = () => show((s.from ? ring(s.from, 7) : "") + (s.cur != null && document.activeElement === svg ? ring(PT[s.cur], 9, "none") : ""));
  const L0 = () => cutAll(s.P, s.cuts) || [s.P], nr = p => { let B = null; L0().forEach(P => { const e = onE(P, p); if(!B || e.d < B.d) B = Object.assign({ P }, e); }); return B; };
  const put = (p, q) => { const L = L0(), R = freeC(L, p, q, Math.min(.75 * s.sn, 26 / px()) , s.sn); if(R.err){ setPrompt(CUERR[R.err] || CUERR.out, "warn"); return false; } if(s.cuts.length >= s.max){ setPrompt(s.max === 1 ? "One cut is enough here. Press Undo to change it." : "That is enough cuts. Press Undo to change one.", "warn"); return false; } s.cuts.push([R.a, R.b]); s.marks = null; box.querySelectorAll("input").forEach(x => x.classList.remove("right", "wrong")); fill(); clr(); return true; };
  let G = null; svg.addEventListener("pointerdown", e => { if(e.button) return; const p = at(e); if(!hot(p)) return; G = { p, q:p, x:e.clientX, y:e.clientY, mv:false }; try{ svg.setPointerCapture(e.pointerId); } catch(z){} });
  svg.addEventListener("pointermove", e => { if(!G) return; if(Math.hypot(e.clientX - G.x, e.clientY - G.y) > 9) G.mv = true; G.q = at(e); if(G.mv){ s.from = null; show(line(G.p, G.q) + ring(G.p, 6)); } });
  svg.addEventListener("pointerup", e => { if(!G) return; const g = G; G = null; g.q = at(e); if(g.mv){ show(""); put(g.p, g.q); return; } const n = nr(g.q), z = PT.slice().sort((u, v) => Math.hypot(u[0] - n.q[0], u[1] - n.q[1]) - Math.hypot(v[0] - n.q[0], v[1] - n.q[1]))[0], onCut = s.cuts.some(k => k.some(w => Math.hypot(w[0] - g.q[0], w[1] - g.q[1]) * px() < 20)) ? s.cuts.flat().sort((u, v) => Math.hypot(u[0] - g.q[0], u[1] - g.q[1]) - Math.hypot(v[0] - g.q[0], v[1] - g.q[1]))[0] : null, w = onCut || (n.d * px() < 40 && Math.hypot(z[0] - n.q[0], z[1] - n.q[1]) < .8 * s.sn ? z : n.q); if(!s.from){ s.from = w; clr(); idle(); return; } const f = s.from; s.from = null; show(""); if(Math.hypot(f[0] - w[0], f[1] - w[1]) < 1e-6) return; put(f, w); });
  svg.addEventListener("pointercancel", () => { G = null; show(""); });
  svg.addEventListener("touchstart", e => { const t = e.touches[0]; if(e.touches.length === 1 && e.cancelable && hot(at(t))) e.preventDefault(); }, { passive:false });
  svg.addEventListener("keydown", e => { const k = { ArrowRight:1, ArrowDown:1, ArrowLeft:-1, ArrowUp:-1 }[e.key]; if(k){ e.preventDefault(); e.stopPropagation(); s.cur = s.cur == null ? 0 : (s.cur + k + PT.length) % PT.length; idle(); return; } if((e.key === "Enter" || e.key === " ") && s.cur != null){ e.preventDefault(); e.stopPropagation(); const p = PT[s.cur]; if(!s.from){ s.from = p; idle(); return; } const f = s.from; s.from = null; if(f !== p) put(f, p); idle(); } });
  svg.addEventListener("focus", idle); svg.addEventListener("blur", idle); box.querySelector("[data-cu]").addEventListener("click", () => { s.cuts.pop(); s.from = null; s.marks = null; show(""); fill(); clr(); }); idle();
}
function markCu(it, s){
  const bad = m => ({ ok:false, marks:[false], fix:`${m ? m + " " : ""}${s.why()}` }), L = s.cuts.length ? cutAll(s.P, s.cuts).map(p => fmP(p)) : null;
  if(s.need){ if(!L) return { invalid:"Draw a cut first: drag from one edge to another." };
    const no = L.find(f => !f.ok); if(s.need === "all" && no) return s.F ? { nudge:`One of your pieces ${noW(no)}. Undo it, or cut again.` } : bad(`One of your pieces ${noW(no)}.`);
    if(s.need === "sum"){ const want = cutAll(s.P, s.sol).map(p => fmP(p)); if(setKey(L) !== setKey(want)) return bad(no ? `One of your pieces ${noW(no)}.` : `Your cut goes with ${SQE(L.map(exU).join(" + "))}. It is another good way, but it isn’t this one.`); } }
  if(s.F){ const m = markNum(s.F, s.vals[0]); if(m.invalid || m.nudge) return m; return m.ok ? { ok:true, marks:[true] } : bad(m.why); }
  return { ok:true, marks:[true] };
}
/* =====================================================================
   KITES, RHOMBUSES AND TRAPEZIUMS (kt) — look for a rectangle with the
   same area. From How Many Formulas Do You Need? NESA MA4-ARE-C-01, dot
   points 9 and 10.
   ===================================================================== */
const HFT = { kb:1, kd:1, km:1, kq:1, sk:2, sr:2, sb:2, ss:2, tg:3, tm:3, tf:3, tk:3, or:4, wl:4, sm:4, wk:4, wb:4 };
const hfM = (k, z, o) => Object.assign({ eng:"hf", view:VIEW.hf, mq:Object.assign({ l:"sweet" }, HFE.MKQ[k](z), { tab:HFT[k] }) }, o || {});
const hfA = (level, k, z, o) => hfM(k, z, Object.assign({ view:"How Many Formulas? Another one", stop:"last", same:false }, level === "spicy" ? { after:true } : {}, o || {}));
const oth = (k, x) => pick(HFE.BANK[k].filter(z => JSON.stringify(z) !== JSON.stringify(x)));
const LCM = v => NLab(v), SQC = v => `${nLen(v)}\u00a0cm²`, SMQ = s => `<span class="nw eqn">${s}</span>`, HXS = (x, y) => `½ × ${nLen(x)} × ${nLen(y)}`, ARF = (ans, L, o) => Fr_(ans, L, Object.assign({ unit:"cm²", al:"The area" }, o || {})), LNK = (ans, L, o) => Fr_(ans, L, Object.assign({ unit:"cm", al:"The length" }, o || {}));
const kSay = (x, y) => `A kite with diagonals of ${nLen(x)} cm and ${nLen(y)} cm`, tSay = (a, b, h, s) => `A trapezium, ${nLen(a)} cm along the top, ${nLen(b)} cm along the bottom and ${nLen(h)} cm high${s ? `. Its sloping side is ${nLen(s)} cm` : ""}`;
/* a kite, its diagonals marked; a trapezium, its lengths marked */
const kPic = (x, y, cy, o) => SHP(KIT(x, y, cy), Object.assign({ dg:[LCM(x), LCM(y)], H:250, W:360, aria:kSay(x, y) }, o || {})), tPic = (a, b, h, x, o) => SHP(TRZ(a, b, h, x), Object.assign({ sd:[LCM(b), null, LCM(a), null], ht:[{ i:0, w:LCM(h), t:.5 }], pal:[0, 2], H:220, W:380, aria:tSay(a, b, h) }, o || {}));

/* ---------- half of its box ---------- */
function ktBox(level){
  const z = pick(HFE.BANK.kb.concat([[12, 6, 4], [6, 6, 4], [8, 4, 3], [10, 10, 7]])), [x, y, cy] = z, A = x * y / 2;
  return FORMQ(hfA(level, "kb", oth("kb", z), { cat:"kt-box", key:"box", start:"cu", land:"dg", sig:"bx" + z.join(), q:`A kite fits exactly inside a box that is ${LCM(x)} by ${LCM(y)}. What are the two areas?`, pic:SHP(KIT(x, y, cy), { box:true, bw:[LCM(x), LCM(y)], H:230, W:340, aria:`A kite in a box that is ${x} cm by ${y} cm. It touches all four sides of the box` }), why:() => `The four corners of the box turn in and cover the kite exactly. So the kite is half of the box: ${SMQ(`½ × ${x * y} = ${nLen(A)}`)}.` }), [
    rowF("The box", ARF(x * y, [[A, "That is half of it. The box is a whole rectangle."], [x + y, "Multiply the two sides. Don’t add them."], [2 * (x + y), "That is how far it is round the box."]], { al:"The area of the box" })),
    rowF("The kite", ARF(A, [[x * y, "That is the whole box. How much of it does the kite cover?"], [A / 2, "It covers more than a quarter of the box. Turn the corners in."]], { al:"The area of the kite" }))]);
}
/* ---------- which rectangle has the same area? ---------- */
function ktRect(level){
  const mild = level === "mild", t = pick(mild ? ["z", "k", "z"] : ["k", "z", "t"]), z = t === "k" ? pick([[8, 6, 4], [6, 8, 5], [10, 6, 4], [8, 10, 7]]) : t === "t" ? pick([[8, 5, 3], [10, 4, 6], [6, 6, 2], [12, 4, 4]]) : pick([[4, 8, 4, 2], [6, 10, 4, 2], [2, 8, 4, 2], [3, 7, 4, 2], [8, 12, 5, 1], [5, 9, 6, 2]]), R = (w, h) => `${LCM(w)} by ${LCM(h)}`;
  let P, w, h, bad, say, n;
  if(t === "z"){ const [a, b, hh, x] = z; w = (a + b) / 2; h = hh; P = tPic(a, b, h, x, { rot:mild ? [0, 180, 90] : 0 }); n = "trapezium"; bad = [[b, h, "It is only that wide at the bottom."], [a, h, "It is only that wide at the top."], [a + b, h, "That is the top and the bottom together. It is twice as wide as it should be."]]; say = `Turn the bottom corners up, and it is a rectangle: ${LCM(w)} wide, halfway between ${LCM(a)} and ${LCM(b)}, and ${LCM(h)} high.`; }
  else { const [x, y, cy] = z; w = x / 2; h = y; if(t === "k"){ P = kPic(x, y, cy, { rot:mild ? [0, 90, 30] : 0 }); n = "kite"; } else { P = triP(x, y, cy); n = "triangle"; } bad = [[x, y, `That is the whole box. The ${n} is half of it.`], [x / 2, y / 2, `That is only a quarter of the box. The ${n} is half of it.`], [x + 2, y - 1, "Cut it up and move the pieces. How wide is it then?"]]; say = `The ${n} is half of its box. A rectangle that is only half as wide as the box has the same area.`; }
  bad = bad.filter(q => !near(q[0] * q[1], w * h)); return CH(hfA(level, "or", pick(HFE.BANK.or.filter(q => q[0] === t && String(q.slice(1)) !== String(z))), { cat:"kt-rect", key:"rect" + t, row:true, start:"or", land:"wd", sig:"rc" + t + z.join(), q:`Which rectangle has the same area as this ${n}?`, pic:P, why:() => `${say} Both are ${SQC(w * h)}.` }), [[R(w, h)]].concat(bad.slice(0, 2).map(q => [R(q[0], q[1]), q[2]])));
}
/* ---------- the box and the diagonals ---------- */
function ktDiag(level){
  const [x, y, cy] = pick([[10, 6, 4], [8, 12, 9], [6, 10, 7], [12, 8, 5], [14, 6, 4], [4, 10, 7]]), k = pick(["len", "nm"]);
  if(k === "len") return CH(hfA(level, "kb", oth("kb", [x, y, cy]), { cat:"kt-diag", key:"diag", start:"cu", land:"dg", sig:"dl" + x + y, q:`This kite touches all four sides of its box. The box is ${LCM(x)} by ${LCM(y)}. How long are the kite’s two diagonals?`, pic:SHP(KIT(x, y, cy), { box:true, bw:[LCM(x), LCM(y)], dg:[null, null], H:230, W:340, aria:`A kite in a box that is ${x} cm by ${y} cm, with its two diagonals drawn` }), why:() => `One diagonal goes straight across the box, and the other one goes straight up it. So they are ${LCM(x)} and ${LCM(y)}.` }), [[`${LCM(x)} and ${LCM(y)}`], [`${LCM(x / 2)} and ${LCM(y / 2)}`, "The diagonals go all the way from side to side of the box."], ["You can’t tell without a ruler", "Look at where each diagonal starts and ends. How wide is the box there?"]]);
  const P = KIT(x, y, cy), L = shuffle([["dg", P[3], P[1]], ["sd", P[0], P[1]], ["up", P[0], P[2]]]), LT = "ABC", ok = [["dg", "up"].map(q => LT[L.findIndex(v => v[0] === q)])].map(v => v.sort().join(" and "))[0], s = LT[L.findIndex(v => v[0] === "sd")], o2 = ["dg", "up"].map(q => [LT[L.findIndex(v => v[0] === q)], s].sort().join(" and "));
  return CH(hfA(level, "kb", oth("kb", [x, y, cy]), { cat:"kt-diag", key:"diagn", row:true, start:"ar", land:"dg", sig:"dn" + x + y + ok, q:"Which two lines on this kite are its diagonals?", pic:SHP(P, { H:240, W:340, fs:19, ln:L.map((v, i) => ({ p:v[1], q:v[2], c:"#6d28d9", d:"", sw:v[0] === "sd" ? 5 : 3, w:LT[i] })), aria:"A kite with three lines marked, A, B and C. Two go from corner to opposite corner, and one is a side" }), why:() => `A diagonal goes from one corner to the opposite corner, across the inside. ${s} is a side.` }), [[ok]].concat(o2.map(v => [v, `${s} joins two corners that are next to each other. It is a side.`])));
}
/* ---------- turn the bottom corners up ---------- */
const TZ = [[4, 8, 4, 2], [6, 10, 4, 2], [4, 10, 4, 3], [5, 9, 4, 2], [2, 8, 4, 3], [6, 12, 4, 3], [3, 7, 4, 2], [7, 11, 5, 2], [8, 10, 5, 1], [3, 11, 6, 3]];
function ktTurn(level){
  const z = pick(TZ), [a, b, h, x] = z, w = (a + b) / 2, l = x / 2, r = b - (b - a - x) / 2;
  return NUMQ(hfA(level, "tg", oth("tg", z), { cat:"kt-turn", key:"turn", calc:false, start:"cu", stop:"wy", land:"ar", sig:"tn" + z.join(), q:"Cut straight down from the middle of each sloping side, and turn the corners up. It is a rectangle now. How wide is it?", pic:tPic(a, b, h, x, { ht:[], ln:[{ p:[l, 0], q:[l, h / 2], c:"#c2410c" }, { p:[r, 0], q:[r, h / 2], c:"#c2410c" }], aria:`${tSay(a, b, h)}. Two dashed lines show where to cut the bottom corners off` }), why:() => `What comes off the bottom goes on at the top. So the rectangle is halfway between ${LCM(a)} and ${LCM(b)}: ${LCM(w)} wide.` }), [LNK(w, [[b, "That is the bottom. The corners have gone from there."], [a, "That is the top. It has got longer."], [a + b, "That is the top and the bottom together. How wide is it halfway?"], [b - a, "That is how much longer the bottom is than the top."], [h, "That isn’t one of the two lengths on the picture. How wide is it halfway up?"]], { al:"How wide the rectangle is" })]);
}
/* ---------- slide the place where they cross ---------- */
function ktSlide(level){
  const z = pick(HFE.BANK.sk), [x, y, cy] = z, up = half(); void up; const P1 = SHP(KIT(x, y, cy), { dg:[null, null], W:200, H:180, aria:`A kite whose diagonals cross near the top` }), P2 = SHP(KIT(x, y, y * .3), { dg:[null, null], W:200, H:180, aria:`A kite with the same diagonals, but they cross near the bottom` });
  return CH(hfM("sk", z, { cat:"kt-slide", key:"slide", start:"gs", stop:"gs", land:"wy", sig:"sl" + z.join(), q:"One diagonal of this kite slides down, and it stays just as long. What happens to the area?", pic:`<div class="pairP">${P1}${P2}</div>`, why:() => `The box round it doesn’t change, and the kite is always half of the box: ${SMQ(`${HXS(x, y)} = ${x * y / 2}`)}.` }), [["It stays the same"], ["It gets bigger, because the kite is wider at the bottom", "It is wider at the bottom and narrower at the top. Think about the box."], ["It gets smaller, because the kite is flatter", "It is just as tall and just as wide. Think about the box."]]);
}
/* ---------- the area of a kite or a rhombus ---------- */
function ktArea(level){
  if(level === "sweet"){ const z = pick([[8, 6, 4], [6, 10, 7], [10, 6, 4], [9, 4, 3], [12, 5, 3], [6, 6, 3], [8, 10, 5], [10, 8, 4]]), [x, y, cy] = z, A = x * y / 2, rh = near(cy * 2, y); return NUMQ(hfA(level, "kb", oth("kb", z), { cat:"kt-area", key:"area", calc:false, start:"cu", land:"ar", sig:"a" + z.join(), q:`What is the area of this ${rh ? x === y ? "kite" : "rhombus" : "kite"}?`, pic:kPic(x, y, cy, { aria:`${rh ? "A rhombus" : "A kite"} with diagonals of ${x} cm and ${y} cm` }), why:() => `Its box is ${x} by ${y}, and it is half of that: ${SMQ(`${HXS(x, y)} = ${nLen(A)}`)}.` }), [ARF(A, [[x * y, "That is the whole box. This shape is half of it."], [x + y, "That adds the diagonals. Multiply them, and then halve."], [A / 2, "That halves twice. It is half of the box."]])]); }
  if(level === "mild" && half()){ const z = pick([[8, 12, 9], [6, 10, 8], [10, 9, 6], [12, 10, 7], [12, 6, 4], [8, 9, 6], [10, 14, 9]]), [x, y, cy] = z, A = x * y / 2; return NUMQ(hfA(level, "kd", oth("kd", z), { cat:"kt-area", key:"areap", calc:false, start:"di", land:"ar", sig:"ap" + z.join(), q:"The diagonals of this kite cross, and each part has been measured. What is its area?", pic:SHP(KIT(x, y, cy), { dg:[null, null], pa:[LCM(x / 2), LCM(x / 2), LCM(cy), LCM(y - cy)], H:270, W:380, aria:`A kite. One diagonal is cut into two parts of ${x / 2} cm. The other one is cut into ${cy} cm and ${y - cy} cm` }), why:() => `The diagonals are ${SMQ(`${x / 2} + ${x / 2} = ${x}`)} and ${SMQ(`${cy} + ${y - cy} = ${y}`)}. So the area is ${SMQ(`${HXS(x, y)} = ${nLen(A)}`)}\u00a0cm².` }), [ARF(A, [[x * y, "That is the whole box. The kite is half of it."], [x * y / 4, `Use the whole diagonal: ${LCM(x)}, not ${LCM(x / 2)}.`], [x / 2 * cy, `Use the whole of each diagonal, from corner to corner.`], [x / 2 * cy / 2, "That is only one of the four triangles."], [x + y, "That adds the diagonals. Multiply them, and then halve."]])]); }
  const m = level === "medium", rh = half(.6), nm = rh ? pick([["a tile", "cm"], ["a sign", "cm"], ["a window", "m"], ["a garden bed", "m"]]) : pick([["a sail", "m"], ["a kite", "cm"], ["a banner", "cm"], ["a garden bed", "m"]]);
  const z = rh ? m ? pick([[3, 4, 2.5], [2.4, 1.8, 1.5], [9, 12, 7.5], [1.6, 1.2, 1], [12, 5, 6.5], [.6, .8, .5]]) : pick([[6, 8, 5], [24, 10, 13], [16, 12, 10], [24, 18, 15], [30, 16, 17], [12, 16, 10]]) : m ? pick([[2.4, 1.4, .5, [1.3, 1.5]], [1.6, 2.1, .6, [1, 1.7]], [3, 2.8, .8, [1.7, 2.5]], [4.8, 4.2, 1, [2.6, 4]]]) : pick([[24, 14, 5, [13, 15]], [16, 21, 6, [10, 17]], [30, 28, 8, [17, 25]], [24, 21, 5, [13, 20]]]), un = m ? nm[1] : "cm", [x, y] = z, cy = rh ? y / 2 : z[2], S0 = rh ? [z[2]] : z[3], A = r6(x * y / 2), U2 = v => `${nLen(v)}\u00a0${un}`, sd = rh ? [U2(S0[0]), null, null, null] : [U2(S0[0]), U2(S0[1]), null, null], T = rh ? "rhombus" : "kite";
  return NUMQ(hfA(level, rh ? "sr" : "wl", rh ? oth("sr", z) : pick(HFE.BANK.wl.filter(q => q[0] === "k" && q[1] !== x)), { cat:"kt-area", key:"areas" + T, calc:true, keys:`0.5*${nLen(x)}*${nLen(y)}=`, start:"wh", land:"ar", sig:"as" + z.join(), q:m && nm[0] !== "a kite" ? `${cap(nm[0])} is a ${T}. What is its area?` : `What is the area of this ${T}?`, pic:SHP(KIT(x, y, cy), { dg:[U2(x), U2(y)], sd, tk:rh ? [1, 1, 1, 1] : null, H:270, W:400, rot:m ? [0, 0, 90, 25] : 0, aria:`A ${T} with diagonals of ${nLen(x)} ${un} and ${nLen(y)} ${un}, and ${rh ? `sides of ${nLen(S0[0])} ${un}` : `sides of ${nLen(S0[0])} ${un} and ${nLen(S0[1])} ${un}`}` }), why:() => `The diagonals are at a right angle to each other, so they are as long as its box: ${SMQ(`${HXS(x, y)} = ${nLen(A)}`)}. You don’t need the ${rh ? "side" : "sides"}.` }), [ARF(A, [[r6(x * y), "That is the whole box. This shape is half of it."], [r6(S0[0] * S0[0]), "The sides lean, so side × side is too big."], [r6(S0[0] * (S0[1] || S0[0])), "The sides aren’t at a right angle to each other."], [r6(S0[0] * x / 2), `${U2(S0[0])} is a side. Use the two diagonals.`], [r6(S0[0] * y / 2), `${U2(S0[0])} is a side. Use the two diagonals.`], [r6(4 * S0[0]), "That is how far it is round."]], { unit:`${un}²` })]);
}
/* ---------- half of its box, or not? ---------- */
function ktSort(level){
  if(level === "sweet"){ const w = pick([6, 8]), h = 4, D = (P, a) => SHP(P, { box:true, W:104, H:62, mx:4, my:4, cls:"inS", aria:a }), B = [[D(KIT(w, h, 2.8), "A kite in its box"), "Kite", "h"], [D(TRI(w, h, 2), "A triangle in its box"), "Triangle", "h"], [D(KIT(w, h, 2), "A rhombus in its box"), "Rhombus", "h"], [D(TRZ(w / 2, w, h, 1), "A trapezium in its box"), "Trapezium", "m"], [D([[0, 0], [w, 0], [w, h], [1.5, h], [0, h / 2]], "A shape with five sides in its box"), "Shape with five sides", "m"]], L = shuffle([B[3 + rnd(0, 1)]].concat(shuffle(B.slice(0, 3)).slice(0, 2)).concat(half() ? [] : [B[pick([3, 4])]])).filter((v, i, X) => X.findIndex(q => q[1] === v[1]) === i); return SORTQ(hfA(level, "sk", pick(HFE.BANK.sk), { cat:"kt-sort", key:"sort", start:"md", land:"wy", sig:"so" + L.map(v => v[1]).join(), q:"Each shape touches all four sides of its box. Does it cover half of the box, or more than half?", nudge:"Could the parts of the box that are left over cover the shape exactly?", why:() => `A kite, a rhombus and a triangle are always half of a box like this. ${L.some(v => v[1] === "Trapezium") ? "A trapezium is wider at the top than a triangle is, so it is more." : "The five-sided one has only one corner cut off, so it is more."}` }), L.map(v => [`<span class="inR">${v[0]}<span>${v[1]}</span></span>`, v[2]]), [["h", "Half"], ["m", "More"]]); }
  const [x, y] = pick([[8, 6], [10, 4], [6, 5], [12, 7], [9, 4]]), B = [[`A kite with diagonals of ${LCM(x)} and ${LCM(y)}`, "h"], [`A triangle, ${LCM(x)} along its base and ${LCM(y)} high`, "h"], [`A rhombus with diagonals of ${LCM(x)} and ${LCM(y)}`, "h"], [`A parallelogram, ${LCM(x)} along its base and ${LCM(y)} high`, "w"], [`A trapezium, ${LCM(x)} wide in the middle and ${LCM(y)} high`, "w"], [`A rhombus with sides of ${LCM(x)}, and ${LCM(y)} high`, "w"]], L = shuffle(shuffle(B.slice(0, 3)).slice(0, 2).concat(shuffle(B.slice(3)).slice(0, 2)));
  return SORTQ(hfA(level, "tf", pick(HFE.BANK.tf), { cat:"kt-sort", key:"sorts", start:"pa", land:"on", sig:"ss" + x + y + L.map(v => v[0]).join(), q:"Which sum gives the area of each shape?", nudge:`Does the shape fill a ${x} by ${y} rectangle when you cut it and move the pieces, or only half of it?`, why:() => `${SMQ(`${x} × ${y}`)} is a rectangle. A parallelogram makes a rectangle with its base and its height, and a trapezium makes one with its middle width and its height. A triangle is half of one, and so is a kite with those diagonals.` }), L, [["h", `½ × ${x} × ${y}`], ["w", `${x} × ${y}`]]);
}
/* ---------- drag until it has the right area ---------- */
function ktDrag(level){
  if(level === "sweet"){ const w = pick([4, 6, 8]), cy = 2, v = pick([4, 5, 6, 7].filter(k => k !== cy)), A = w * v / 2, c = 1 + w / 2, v0 = pick([3, 4, 5, 6, 7].filter(k => k !== v)); return DGQ(hfA(level, "kb", oth("kb", null), { cat:"kt-drag", key:"dragk", start:"cu", land:"ar", q:`Drag the ring to make a kite with an area of <b>${A}\u00a0cm²</b>.`, why:() => `It is ${LCM(w)} across. ${SMQ(`${HXS(w, v)} = ${A}`)}, so it has to be ${v} squares tall.` }), { n:w + 2, m:8, ax:"y", lim:[[c, c], [cy + 1, 8]], v0:[c, v0], mk:q => [[c, 0], [c + w / 2, cy], q, [c - w / 2, cy]], sol:[c, v], words:`A kite on a grid, ${w} cm across`, more:q => [[[c - w / 2, cy], [c + w / 2, cy], "#6d28d9"], [[c, 0], q, "#6d28d9"]], chk:q => { const a = w * q[1] / 2; return near(a, A) ? true : near(w * q[1], A) ? `Its box is ${A}\u00a0cm² now, and the kite is half of that.` : `Now it has an area of ${SQC(a)}.`; } }); }
  const md = level === "medium", h = pick([3, 4, 5]), b = pick([6, 7, 8]), tl = pick([1, 2]), a = pick([2, 3, 4, 5].filter(k => k !== b && isInt((k + b) * h / 2 * 2) && tl + 1 + k < 12)), A = (a + b) * h / 2, x0 = 1, X = x0 + tl, a0 = pick([1, 2, 3, 4, 5, 6].filter(k => k !== a)), n = Math.max(x0 + b, X + 7) + 1;
  return DGQ(hfA(level, "tg", oth("tg", null), { cat:"kt-drag", key:"dragt" + (md ? "2" : ""), start:"cu", land:"ar", q:md ? `Drag the ring to make a trapezium with an area of <b>${SQC(A)}</b>, and with a top that is <b>shorter than its bottom</b>.` : `Drag the ring to make a trapezium with an area of <b>${SQC(A)}</b>.`, why:() => `${md ? `There are many. In one of them, the top is ${LCM(a)} and the height is ${LCM(h)}` : `The top has to be ${LCM(a)}`}. Then it is ${LCM((a + b) / 2)} wide in the middle, and ${SMQ(`${nLen((a + b) / 2)} × ${h} = ${nLen(A)}`)}.` }), { n, m:md ? 7 : h + 1, ax:md ? "xy" : "x", lim:[[X + 1, n], md ? [1, 7] : [h, h]], v0:[X + a0, md ? pick([2, 3, 4, 5, 6].filter(k => k !== h && !near((a0 + b) * k / 2, A))) : h], base:[[x0, 0], [x0 + b, 0]], mk:q => [[x0, 0], [x0 + b, 0], q, [X, q[1]]], sol:[X + a, h], words:`A trapezium on a grid. The bottom is ${b} cm`,
    more:q => md ? [] : [[[(x0 + X) / 2, q[1] / 2], [(x0 + b + q[0]) / 2, q[1] / 2], "#6d28d9"]], chk:q => { const t = q[0] - X, ar = (t + b) * q[1] / 2; if(!near(ar, A)) return near((t + b) * q[1], A) ? `The top and the bottom together × the height is ${nLen(A)}. The area is half of that.` : `Now it has an area of ${SQC(ar)}.`; if(md && t >= b) return { nudge:"The area is right. But its top has to be shorter than its bottom." }; return true; } });
}
/* ---------- the area of a trapezium ---------- */
const TZS = [[6, 12, 4, 5], [8, 14, 4, 5], [8, 20, 8, 10], [10, 16, 4, 5], [9, 21, 8, 10], [15, 25, 12, 13], [12, 22, 12, 13], [4, 10, 4, 5], [5, 15, 12, 13]];
function ktTrap(level){
  if(level === "sweet"){ const z = pick(TZ), [a, b, h, x] = z, w = (a + b) / 2, A = w * h; return FORMQ(hfA(level, "tg", oth("tg", z), { cat:"kt-trap", key:"trap", start:"cu", land:"ar", sig:"tr" + z.join(), q:"How wide is this trapezium halfway up, and what is its area?", pic:tPic(a, b, h, x), why:() => `Halfway between ${a} and ${b} is ${nLen(w)}. So it has the same area as a rectangle ${LCM(w)} by ${LCM(h)}: ${SMQ(`${nLen(w)} × ${h} = ${nLen(A)}`)}.` }), [rowF("Halfway up", LNK(w, [[a + b, "That is the top and the bottom together. Halve it."], [b - a, "That is how much longer the bottom is."], [b, "It is narrower than its bottom halfway up."], [a, "It is wider than its top halfway up."]], { al:"How wide it is halfway up" })), rowF("The area", ARF(A, [[(a + b) * h, "That uses the top and the bottom together. Halve it."], [b * h, "That is a rectangle as wide as the bottom. The trapezium doesn’t fill it."], [a * h, "That is a rectangle as wide as the top. The trapezium is bigger."]]))]); }
  if(level === "mild"){ const z = pick(TZS), [a, b, h, s] = z, w = (a + b) / 2, A = w * h; return NUMQ(hfA(level, "tm", oth("tm", z), { cat:"kt-trap", key:"traps", calc:false, start:"mw", land:"fo", stop:"ar", sig:"ts" + z.join(), q:"What is the area of this trapezium?", pic:tPic(a, b, h, (b - a) / 2, { sd:[LCM(b), LCM(s), LCM(a), null], tk:[0, 1, 0, 1], rot:[0, 0, 180], H:240, W:400, aria:tSay(a, b, h, s) }), why:() => `Halfway up it is ${LCM(w)} wide, so its area is ${SMQ(`${nLen(w)} × ${h} = ${nLen(A)}`)}. Or ${SMQ(`½ × (${a} + ${b}) × ${h}`)}. You don’t need the ${LCM(s)}.` }), [ARF(A, [[(a + b) * h, "The top and the bottom together are twice as wide as the middle. Halve it."], [w * s, `The ${LCM(s)} side leans. How high is the trapezium?`], [(a + b) * s, `The ${LCM(s)} side leans. How high is the trapezium?`], [b * h, "That is a rectangle as wide as the bottom. The trapezium doesn’t fill it."], [a * h, "That is a rectangle as wide as the top. The trapezium is bigger."], [a + b + 2 * s, "That is how far it is round."]])]); }
  /* medium: sloping sides of two lengths, decimals, turned, real things */
  const z = pick([[8, 29, 8, 6, [17, 10], "cm"], [9, 23, 12, 5, [15, 13], "cm"], [4.5, 9, 3.6, 2.7, [4.024922, 4.5], "x"], [3, 5.1, 2, 1.5, [Math.sqrt(4.36), 2.5], "x"], [2.4, 4.5, .8, .6, [1.7, 1], "m"], [6, 12.3, 2.4, .7, [6.092618, 2.5], "x"], [10, 24, 12, 9, [13, 15], "cm"], [3.5, 5.6, 2, 0, [2.9, 2], "m"], [1.5, 4.7, 2.4, .7, [3.465545, 2.5], "x"], [12, 21, 12, 9, [12, 15], "cm"]].filter(q => q[5] !== "x")), [a, b, h, x, S, un] = z, w = r6((a + b) / 2), A = r6(w * h), U = v => `${nLen(v)}\u00a0${un}`, rt = x === 0 || near(b - a - x, 0), nm = pick(un === "m" ? ["A stage", "A garden bed", "A wall", "A roof panel"] : ["A lampshade panel", "A piece of glass", "A bag panel", "A tile"]);
  return NUMQ(hfA(level, "wl", pick(HFE.BANK.wl.filter(q => q[0] === "z")), { cat:"kt-trap", key:"trapm", calc:true, keys:`0.5*(${nLen(a)}+${nLen(b)})*${nLen(h)}=`, start:"wh", land:"ar", sig:"tm" + z.join(), q:`${nm} is a trapezium. What is its area?`, pic:SHP(TRZ(a, b, h, x), { sd:[U(b), near(S[0], h) && rt ? null : U(S[0]), U(a), near(S[1], h) && rt ? null : U(S[1])], ht:[{ i:0, w:U(h), t:rt ? .5 : .5 }], pal:[0, 2], rot:[0, 180, 90], H:260, W:410, aria:`A trapezium. Its parallel sides are ${nLen(a)} ${un} and ${nLen(b)} ${un}, and it is ${nLen(h)} ${un} from one to the other` }), why:() => `The arrows show which two sides are parallel. Halfway between ${nLen(a)} and ${nLen(b)} is ${nLen(w)}: ${SMQ(`${nLen(w)} × ${nLen(h)} = ${nLen(A)}`)}. You don’t need the sides that lean.` }), [ARF(A, [[r6((a + b) * h), "The two parallel sides together are twice the middle width. Halve it."]].concat(S.map(s => [r6(w * s), `The ${U(s)} side isn’t the height.`]), [[r6((S[0] + S[1]) / 2 * h), "Use the two sides that are parallel. The arrows show them."], [r6(b * h), "That is a rectangle as wide as the longest side."], [r6(a * h), "That is a rectangle as wide as the shorter parallel side."]]), { unit:`${un}²` })]);
}
/* ---------- which lengths do you need? ---------- */
function ktPick(level){
  const kite = level === "spicy" ? half(.35) : half(); if(kite){ const [x, y, cy, S] = pick([[24, 14, 5, [13, 15]], [16, 21, 6, [10, 17]], [30, 28, 8, [17, 25]], [24, 21, 5, [13, 20]]]); return CH(hfA(level, "wl", pick(HFE.BANK.wl.filter(q => q[0] === "k" && q[1] !== x)), { cat:"kt-pick", key:"pickk", row:true, start:"wh", land:"sp", sig:"pk" + x + y, q:"Which lengths do you need for the area of this kite?", pic:SHP(KIT(x, y, cy), { dg:[LCM(x), LCM(y)], sd:[LCM(S[0]), LCM(S[1]), null, null], H:240, W:390, rot:[0, 90, 180], aria:`A kite with diagonals of ${x} cm and ${y} cm, and sides of ${S.join(" cm and ")} cm` }), why:() => `The two diagonals are at a right angle to each other, so they tell you how wide and how high its box is: ${SMQ(HXS(x, y))}.` }), [[`${LCM(x)} and ${LCM(y)}`], [`${LCM(S[0])} and ${LCM(S[1])}`, "Those are two sides. They aren’t at a right angle to each other."], [`${LCM(S[1])} and ${LCM(x)}`, `${LCM(S[1])} is a side, and it leans.`]]); }
  const Z = level === "mild" ? pick(TZS.map(q => [q[0], q[1], q[2], (q[1] - q[0]) / 2, [q[3], q[3]]])) : pick([[8, 29, 8, 6, [17, 10]], [9, 23, 12, 5, [15, 13]], [10, 24, 12, 9, [13, 15]], [11, 32, 8, 6, [17, 10]]]), [a, b, h, x, S] = Z, two = S[0] !== S[1], spc = level === "spicy", sm = (p, q, r) => SMQ(`½ × (${p} + ${q}) × ${r}`);
  return CH(hfA(level, "wl", pick(HFE.BANK.wl.filter(q => q[0] === "z" && q[1] !== a)), { cat:"kt-pick", key:"pickz", start:"wh", land:"sp", sig:"pz" + Z.join(), q:spc ? "Which sum gives the area of this trapezium?" : "Which lengths do you need for the area of this trapezium?", pic:SHP(TRZ(a, b, h, x), { sd:[LCM(b), LCM(S[0]), LCM(a), two ? LCM(S[1]) : null], tk:two ? null : [0, 1, 0, 1], ht:[{ i:0, w:LCM(h), t:.5 }], pal:[0, 2], H:200, W:360, rot:level === "mild" ? 0 : [0, 90, 180], aria:tSay(a, b, h) + `. The sides that lean are ${S.join(" cm and ")} cm` }), why:() => `You need the two parallel sides, and the height, which is at a right angle to them: ${sm(a, b, h)}.` }), spc ? [[sm(a, b, h)], [sm(S[0], S[1], h), "Those two sides aren’t parallel. Look for the arrows."], [sm(a, b, S[1]), `The ${LCM(S[1])} side leans. It isn’t the height.`], [SMQ(`(${a} + ${b}) × ${h}`), "That is twice as big as it should be. The middle width is half of the two together."]] : [[`${LCM(a)}, ${LCM(b)} and ${LCM(h)}`], [`${LCM(a)}, ${LCM(b)} and ${LCM(S[0])}`, `The ${LCM(S[0])} side leans. It isn’t the height.`], [two ? `${LCM(S[0])}, ${LCM(S[1])} and ${LCM(h)}` : `${LCM(b)}, ${LCM(S[0])} and ${LCM(h)}`, "You need the two sides that are parallel."], ["All of them", "An area needs a width and a height. The sides that lean only tell you how far round it is."]], 3);
}
/* ---------- halfway up ---------- */
function ktMid(level){
  const [a, b, h, x] = pick([[6, 11, 4, 2], [4, 9, 4, 1], [7, 15, 5, 3], [3, 10, 4, 3], [5, 14, 5, 4], [8, 13, 5, 2], [2, 11, 5, 5], [9, 16, 6, 1]]), w = (a + b) / 2, bk = half(.4);
  return NUMQ(hfA(level, "tm", oth("tm", null), { cat:"kt-mid", key:"mid" + bk, calc:false, start:"mw", stop:"mw", land:"mw", sig:"md" + a + b + bk, q:bk ? "The dashed line is halfway up this trapezium. How long is the bottom?" : "The dashed line is halfway up this trapezium. How long is it?", pic:SHP(TRZ(a, b, h, x), { sd:[bk ? "?" : LCM(b), null, LCM(a), null], mw:bk ? LCM(w) : "?", pal:[0, 2], H:220, W:390, aria:`A trapezium. The top is ${a} cm${bk ? `, and it is ${nLen(w)} cm wide halfway up. The bottom is missing` : ` and the bottom is ${b} cm. The width halfway up is missing`}` }), why:() => bk ? `${nLen(w)} is ${nLen(w - a)} more than ${a}, so the bottom is ${nLen(w - a)} more again: ${LCM(b)}.` : `It is halfway between ${a} and ${b}: ${SMQ(`½ × (${a} + ${b}) = ${nLen(w)}`)}.` }), [LNK(bk ? b : w, bk ? [[(a + w) / 2, `That is between ${a} and ${nLen(w)}. The bottom is longer than the middle.`], [a + w, "The middle is halfway between the top and the bottom."], [w + 1, "How much longer is the middle than the top? The bottom is that much longer again."], [2 * w, "That is the top and the bottom together."]] : [[a + b, "That is the top and the bottom together. Halve it."], [b - a, "That is how much longer the bottom is than the top."], [(b - a) / 2, `That is how much longer it is than the top. Add it to ${a}.`], [a * b / 2, "Add them, and then halve."]], { al:bk ? "The bottom" : "The dashed line" })]);
}
/* ---------- what is this length for? ---------- */
function ktFor(level){
  const tz = half(), z = pick(tz ? TZS.filter(q => HFE.BANK.tm.some(v => String(v) === String(q))) : HFE.BANK.sr), s = tz ? z[3] : z[2], [a, b, h] = z, T = tz ? "trapezium" : "rhombus";
  return CH(hfM(tz ? "tm" : "sr", z, { cat:"kt-for", key:"for" + tz, start:"ar", stop:"ar", land:tz ? "pe" : "fo", sig:"fo" + z.join(), q:`You don’t need the ${LCM(s)} for the area of this ${T}. When would you need it?`, pic:tz ? tPic(a, b, h, (b - a) / 2, { sd:[LCM(b), LCM(s), LCM(a), null], tk:[0, 1, 0, 1], H:230, W:400, aria:tSay(a, b, h, s) }) : SHP(KIT(Math.max(a, b), Math.min(a, b), Math.min(a, b) / 2), { dg:[LCM(Math.max(a, b)), LCM(Math.min(a, b))], sd:[LCM(s), null, null, null], tk:[1, 1, 1, 1], H:260, W:380, aria:`A rhombus with diagonals of ${a} cm and ${b} cm, and sides of ${s} cm` }), why:() => tz ? `The two sloping sides are both ${LCM(s)}, so it is ${SMQ(`${a} + ${b} + ${s} + ${s} = ${a + b + 2 * s}`)}\u00a0cm round.` : `All four sides are ${LCM(s)}, so it is ${SMQ(`4 × ${s} = ${4 * s}`)}\u00a0cm round.` }), [[`To find how far it is round the ${T}`], ["To find the area more exactly", "The area is exact without it."], ["Never. Somebody made a mistake", `Imagine that you want to put tape round the edge of the ${T}.`]]);
}
/* ---------- one diagonal is missing ---------- */
function ktMissD(level){
  if(level === "medium"){ const z = pick(HFE.BANK.km.concat([[32, 8], [27, 6], [50, 20], [26, 13]])), [A, x] = z, y = 2 * A / x, cy = y * .62; return NUMQ(hfA(level, "km", oth("km", z), { cat:"kt-missd", key:"missd", calc:false, start:"bx", land:"di", sig:"mi" + z.join(), q:`A kite has an area of ${SQC(A)}. How long is its other diagonal?`, pic:SHP(KIT(x, y, cy), { dg:[LCM(x), "?"], H:240, W:360, aria:`A kite. One diagonal is ${x} cm, and the other one is missing` }), why:() => `Its box is twice as big: ${SQC(2 * A)}. ${SMQ(`${x} × ? = ${2 * A}`)}, so it is ${LCM(y)}.` }), [LNK(y, [[A / x, `${SMQ(`${x} × ${nLen(A / x)}`)} is ${A}, but the kite is only half of that.`], [A / x / 2, "Double the area first, to find the box."], [2 * A, "That is the area of the box."], [2 * A - x, "Undo the × with a ÷."]], { al:"The other diagonal" })]); }
  const Z = pick([[10, 60, 3], [8, 48, 4], [12, 90, 6], [7, 42, 4], [9, 63, 4], [16, 80, 3]]), [x, A, t] = Z, y = 2 * A / x, r = y - t;
  return NUMQ(hfA(level, "km", oth("km", null), { cat:"kt-missd", key:"missp", calc:true, keys:`2*${A}/${x}-${t}=`, start:"bx", land:"an", sig:"mp" + Z.join(), q:`This kite has an area of ${SQC(A)}. What is the missing length?`, pic:SHP(KIT(x, y, r), { dg:[LCM(x), null], pa:[null, null, "?", LCM(t)], H:280, W:360, aria:`A kite. One diagonal is ${x} cm. It cuts the other one into two parts. The top part is ${t} cm, and the bottom part is missing` }), why:() => `The box is ${SQC(2 * A)}, and ${SMQ(`${2 * A} ÷ ${x} = ${y}`)}. So the whole diagonal is ${LCM(y)}, and the missing part is ${SMQ(`${y} − ${t} = ${r}`)}.` }), [LNK(r, [[y, `That is the whole diagonal. ${LCM(t)} of it is above the other one.`], [A / x, "Double the area first, to find the box."], [r6(A / x - t), "Double the area first, to find the box."], [y + t, `The whole diagonal is ${LCM(y)}, and ${LCM(t)} is a part of it.`]].filter(q => q[0] > 0), { al:"The missing length" })]);
}
/* ---------- a rhombus, two ways ---------- */
function ktBoth(level){
  const z = pick(HFE.BANK.sb), [x, y, s] = z, A = x * y / 2, h = r6(A / s), P = KIT(x, y, y / 2), i = 0, f = ftQ(P, i), hgt = w => ({ i, w }); void f; void hgt;
  const flat = (o, w1, w2) => SHP(PRS(s, s, h), Object.assign({ sd:[LCM(s), null, null, null], tk:[1, 1, 1, 1], ht:[{ i:0, w:w1, t:.12 }], ln:w2 ? [{ p:[0, 0], q:PRS(s, s, h)[2], w:w2[0], c:"#6d28d9", d:"" }, { p:[s, 0], q:PRS(s, s, h)[3], w:w2[1], c:"#6d28d9", d:"" }] : [], H:270, W:420 }, o));
  if(level === "medium") return FORMQ(hfA(level, "sb", oth("sb", z), { cat:"kt-both", key:"both", calc:true, keys:`0.5*${x}*${y}/${nLen(s)}=`, start:"ar", land:"wy", sig:"bo" + z.join(), q:`This rhombus has diagonals of ${LCM(x)} and ${LCM(y)}, and sides of ${LCM(s)}. What is its area, and how high is it?`, pic:flat({ aria:`A rhombus standing on a side of ${nLen(s)} cm. Its diagonals are ${x} cm and ${y} cm, and its height is missing` }, "?", [LCM(Math.max(x, y)), LCM(Math.min(x, y))]), why:() => `Half of the box round its diagonals is ${SMQ(`${HXS(x, y)} = ${nLen(A)}`)}. It is a parallelogram too, so ${SMQ(`${nLen(s)} × ? = ${nLen(A)}`)}, and it is ${LCM(h)} high.` }), [rowF("The area", ARF(A, [[x * y, "That is the whole box. The rhombus is half of it."], [s * s, "It leans, so it is less than a square with the same sides."]])), rowF("The height", LNK(h, [[s, "It leans, so its height is less than its side."], [r6(x * y / s), "Halve the box first. Then divide by the side."], [r6(h / 2), "A parallelogram doesn’t need the half: base × height."]], { al:"The height" }))]);
  const [p, q] = half() ? [x, y] : [y, x]; return NUMQ(hfA(level, "sb", oth("sb", z), { cat:"kt-both", key:"bothb", calc:true, keys:`${nLen(s)}*${nLen(h)}*2/${p}=`, start:"ar", land:"wy", sig:"bb" + z.join() + p, q:`A rhombus has sides of ${LCM(s)}, and it is ${LCM(h)} high when it stands on one of them. One of its diagonals is ${LCM(p)}. How long is the other one?`, pic:flat({ aria:`A rhombus standing on a side of ${nLen(s)} cm. It is ${nLen(h)} cm high` }, LCM(h)), why:() => `As a parallelogram, its area is ${SMQ(`${nLen(s)} × ${nLen(h)} = ${nLen(A)}`)}. As a kite, ${SMQ(`½ × ${p} × ? = ${nLen(A)}`)}. So the other diagonal is ${SMQ(`${nLen(2 * A)} ÷ ${p} = ${q}`)}\u00a0cm.` }), [LNK(q, [[A, "That is its area, in cm²."], [r6(A / p), "½ × one diagonal × the other one is the area. Double the area first."], [p, "Then its diagonals would be the same length. It would be a square."], [r6(q * 2), "That is twice too long. Check it with ½ × one diagonal × the other one."]], { al:"The other diagonal" })]);
}
/* ---------- shrink the top ---------- */
function ktShrink(level){
  const [b, h] = pick([[12, 5], [8, 5], [16, 4], [20, 6], [12, 7], [10, 6], [8, 6], [12, 4]]), D = (a, w) => SHP(a ? TRZ(a, b, h, (b - a) / 2) : TRI(b, h, b / 2), { W:150, H:92, mx:4, my:4, cls:"inS", aria:w });
  void D; return FORMQ(hfM("tf", [b, h], { cat:"kt-shrink", key:"shrink", start:"pa", stop:"pa", land:"on", scn:{ skip:["ar*"] }, sig:"sh" + b + h, q:`A shape is ${LCM(b)} along the bottom and ${LCM(h)} high. Its top shrinks. What is its area each time?`, why:() => `Halfway up it is ${b}, then ${nLen(b * 3 / 4)}, then ${nLen(b / 2)}\u00a0cm wide, and it is always ${LCM(h)} high. Half of the top is gone in the second one, but not half of the area.` }), [
    rowF(`The top is ${LCM(b)}`, ARF(b * h, [[b * h / 2, "It is the same width all the way up, so it doesn’t need the half."], [2 * b * h, "That uses the top and the bottom together. How wide is it in the middle?"]], { al:`The area when the top is ${b} cm` })), rowF(`The top is ${LCM(b / 2)}`, ARF(b * 3 / 4 * h, [[b * h / 2, "It is more than half of the first one. How wide is it in the middle?"], [b * 1.5 * h, "That uses the top and the bottom together. Halve it."]], { al:`The area when the top is ${b / 2} cm` })), rowF("The top is 0\u00a0cm", ARF(b * h / 2, [[b * h, "It is a triangle now. How wide is it in the middle?"], [0, "The top is 0, but the shape isn’t. It is a triangle now."], [b * h / 4, "How wide is the triangle in the middle?"]], { al:"The area when the top is 0 cm" }))]);
}
/* ---------- the top is missing ---------- */
function ktTop(level){
  const sp = level === "spicy", z = pick(sp ? [[40, 11, 5, 5.2], [54, 14, 6, 6.5], [39, 8, 6, 6.5], [60, 13, 6, 6.5], [57, 13, 6, 6.5], [52.5, 16, 5, 6]] : HFE.BANK.tk.concat([[50, 13, 5], [28, 10, 4], [48, 11, 6]])), [A, b, h] = z, w = A / h, a = 2 * w - b, x = Math.max(0, (b - a) / 2);
  return NUMQ(hfA(level, "tk", oth("tk", z.slice(0, 3)), { cat:"kt-top", key:"top", calc:sp, keys:`2*${nLen(A)}/${h}-${b}=`, start:"mi", land:"to", sig:"to" + z.join(), q:`A trapezium has an area of ${SQC(A)}. It is ${LCM(b)} along the bottom, and ${LCM(h)} high. How long is its top?`, pic:SHP(TRZ(a, b, h, x), { sd:[LCM(b), null, "?", null], ht:[{ i:0, w:LCM(h), t:.5 }], pal:[0, 2], H:220, W:390, aria:`A trapezium. The bottom is ${b} cm and the height is ${h} cm. The top is missing` }), why:() => `It is ${SMQ(`${nLen(A)} ÷ ${h} = ${nLen(w)}`)}\u00a0cm wide in the middle. That is ${nLen(b - w)} less than the bottom, so the top is ${nLen(b - w)} less again: ${LCM(a)}.` }), [LNK(a, [[w, "That is how wide it is in the middle. The top is shorter than that."], [2 * w, "That is the top and the bottom together."], [r6(w / 2), "The area ÷ the height is the middle width. The top isn’t half of that."], [b, "Then it would be the same width all the way up. Check its area."], [r6(b - w), "That is how much shorter the middle is than the bottom."], [r6((w + b) / 2), "The middle is halfway between the top and the bottom."]], { al:"The top" })]);
}
/* ---------- three shapes with the same area ---------- */
function ktSame(level){
  const z = pick(HFE.BANK.sm.concat([[42, [7], [6], [6, 9]], [28, [4], [7], [4, 9]]])), [A, [th], [kx], [zh, zb]] = z, tb = 2 * A / th, ky = 2 * A / kx, za = 2 * A / zh - zb;
  return FORMQ(hfA(level, "sm", oth("sm", z), { cat:"kt-same", key:"same", calc:true, start:"t1", land:"al", sig:"sm" + z.join(), q:`Three shapes each have an area of <b>${SQC(A)}</b>. What are the missing lengths?`, why:() => `Each time, look for a width that makes ${A} with the height. ${SMQ(`${HXS(tb, th)}`)}, ${SMQ(`${HXS(kx, ky)}`)} and ${SMQ(`½ × (${nLen(za)} + ${zb}) × ${zh}`)} are all ${A}.` }), [
    rowF(`A triangle, ${LCM(th)} high. Its base`, LNK(tb, [[A / th, "A triangle is half of base × height. Double the area first."], [tb * 2, "Check it with ½ × base × height."]], { al:"The base of the triangle" })), rowF(`A kite with a diagonal of ${LCM(kx)}. The other diagonal`, LNK(ky, [[A / kx, "A kite is half of its box. Double the area first."], [ky * 2, "Check it with ½ × one diagonal × the other one."]], { al:"The other diagonal of the kite" })), rowF(`A trapezium, ${LCM(zh)} high and ${LCM(zb)} along the bottom. Its top`, LNK(za, [[r6(A / zh), "That is how wide it is in the middle."], [2 * A / zh, "That is the top and the bottom together."]], { al:"The top of the trapezium" }))]);
}
/* ---------- past kites ---------- */
function ktPast(level){
  if(half(.4)){ const [w, h, d] = pick([[8, 6, 10], [4, 3, 5], [12, 5, 13], [15, 8, 17], [24, 7, 25]]), half2 = r6(d * d / 2), P = [[0, 0], [w, 0], [w, h], [0, h]]; return CH(hfA(level, "kq", oth("kq", null), { cat:"kt-past", key:"pastr", start:"nm", land:"rt", sig:"pr" + w, q:`This rectangle has two diagonals, and both are ${LCM(d)}. Does ${SMQ(`½ × ${d} × ${d}`)} give its area?`, pic:SHP(P, { sd:[LCM(w), LCM(h), null, null], ln:[{ p:P[0], q:P[2], c:"#6d28d9", d:"" }, { p:P[3], q:P[1], c:"#6d28d9", d:"" }], H:240, W:380, aria:`A rectangle, ${w} cm by ${h} cm, with its two diagonals` }), why:() => `Its area is ${SMQ(`${w} × ${h} = ${w * h}`)}, and ${SMQ(`½ × ${d} × ${d} = ${nLen(half2)}`)}. Half of one × the other only works when the diagonals meet at a right angle.` }), [["No, because the diagonals don’t meet at a right angle"], ["Yes, because it has two diagonals", `Work out ${w} × ${h}. Is it the same?`], ["No, because a rectangle isn’t a kite", "Being a kite isn’t what matters. A square is a rectangle, and it works for a square."], ["Yes, because the diagonals are the same length", `Work out ${w} × ${h}. Is it the same?`]], 4); }
  const z = pick([[10, 8, 3, 5], [12, 9, 4, 6], [9, 8, 6, 3], [14, 10, 5, 7], [8, 9, 2, 4], [11, 6, 4, 4], [13, 10, 4, 6]]), [x, y, cx, cy] = z, P = KIT(x, y, cy, cx), A = x * y / 2, ex = r6(Math.hypot(cx, cy));
  return NUMQ(hfA(level, "kq", pick(HFE.BANK.kq.filter(q => q[0] !== x)), { cat:"kt-past", key:"past", calc:true, keys:`0.5*${x}*${y}=`, start:"nm", land:"rt", sig:"ps" + z.join(), q:"This shape isn’t a kite, but its diagonals meet at a right angle. What is its area?", pic:SHP(P, { dg:[LCM(x), LCM(y)], sd:[null, null, null, isInt(ex * 10) ? LCM(ex) : null], H:270, W:390, rot:[0, 90, 0], aria:`A shape with four different sides. Its diagonals are ${x} cm and ${y} cm, and they meet at a right angle` }), why:() => `The diagonals still cut its box into four small boxes, and the shape is half of each one: ${SMQ(`${HXS(x, y)} = ${nLen(A)}`)}.` }), [ARF(A, [[x * y, "That is the whole box. The shape is half of it."], [A / 2, "That halves twice. It is half of its box."], [x + y, "That adds the diagonals. Multiply them, and then halve."]])]);
}
/* ---------- a square from its diagonal ---------- */
function ktSquare(level){
  const d = pick([6, 18, 10, 12, 14, 16, 20, 5, 9]), A = d * d / 2, bk = half(.45);
  return NUMQ(hfA(level, "ss", oth("ss", [d]), { cat:"kt-square", key:"sq" + bk, calc:!bk, keys:`0.5*${d}*${d}=`, start:"kn", land:"bk", sig:"sq" + d + bk, q:bk ? `A square has an area of ${SQC(A)}. How long is its diagonal?` : `The diagonal of a square is ${LCM(d)}. What is its area?`, pic:bk ? "" : SHP(KIT(d, d, d / 2), { ln:[{ p:[0, d / 2], q:[d, d / 2], w:LCM(d), c:"#6d28d9", d:"" }], rot:45, H:220, W:300, aria:`A square with a diagonal of ${d} cm` }), why:() => `A square is a kite, and both of its diagonals are the same: ${SMQ(`${HXS(d, d)} = ${nLen(A)}`)}.` }), [bk ? LNK(d, [[r6(Math.sqrt(A)), "That is how long its side is. The diagonal is longer."], [A / 2, "½ × the diagonal × itself is the area. What number, times itself, makes twice the area?"], [2 * A, "That is the diagonal times itself."], [A / 4, "Side × side is the area. But how is the diagonal connected to it?"]], { al:"The diagonal" }) : ARF(A, [[d * d, `That would be a square with sides of ${LCM(d)}. Here it is the diagonal.`], [A / 2, "½ × one diagonal × the other one. Both of them are the same."], [4 * d, "That is a distance, not an area."], [2 * d, "That is the two diagonals together."]])]);
}
/* ---------- a kite cut from a sheet ---------- */
function ktCut(level){
  const [x, y] = pick(HFE.BANK.wk.concat([[60, 80], [90, 120], [30, 50]])), k = pick(["m2", "left", "many"]), A = x * y / 2, n = pick([10, 20, 25].filter(q => isInt(r6(A * q / 1e4 * 100)))) || 20;
  if(k === "many"){ const M2 = r6(A * n / 1e4); return NUMQ(hfA(level, "wk", oth("wk", [x, y]), { cat:"kt-cut", key:"cutn", calc:true, keys:`0.5*${x}*${y}*${n}/10000=`, start:"ar", land:"an", sig:"cn" + x + y + n, q:`A class makes ${n} kites. Each one has two sticks for its diagonals, ${LCM(x)} and ${LCM(y)}. How many square metres of kite is that altogether?`, why:() => `One kite is ${SMQ(`${HXS(x, y)} = ${nU4(A)}`)}\u00a0cm². ${n} of them are ${nU4(A * n)}\u00a0cm², and 1\u00a0m² is ${nU4(1e4)}\u00a0cm².` }), [ARF(M2, [[r6(M2 * 2), "That is twice too much. Each kite is half of its box."], [A * n, "That is in cm². How many m² is it?"], [r6(A / 1e4), `That is one kite. There are ${n}.`], [r6(A * n / 100), "1\u00a0m² isn’t 100\u00a0cm². It is 100 rows of 100."]], { unit:"m²" })]); }
  const st = k === "left"; return NUMQ(hfM("wk", [x, y], { cat:"kt-cut", key:"cut" + k, calc:true, after:true, land:"mo", sig:"cu" + x + y + k, q:st ? `You cut the biggest kite that you can from a sheet of fabric, ${LCM(x)} by ${LCM(y)}. Its sticks go straight across the sheet and straight up it. How much fabric is left over?` : `A kite has two sticks for its diagonals, ${LCM(x)} and ${LCM(y)}. The tail is 2\u00a0m long. What is the area of the kite, in cm²?`, why:() => `${st ? "The kite is half of the sheet, wherever the sticks cross, so the other half is left over" : "The kite is half of its box. You don’t need the tail"}: ${SMQ(`${HXS(x, y)} = ${nU4(A)}`)}.` }), [ARF(A, [[x * y, st ? "That is the whole sheet." : "That is its whole box. The kite is half of it."], [A / 2, st ? "The kite is half of the sheet. So how much is left?" : "That halves twice."], [x + y, "That is how long the sticks are together."], [A * 2 - x - y, "Work out the area of the kite first."]])]);
}
const nU4 = v => { const s = String(r6(v)), [a, b] = s.split("."); return (a.length > 4 ? a.replace(/\B(?=(\d{3})+$)/g, "\u202F") : a) + (b ? "." + b : ""); };
/* ---------- a trapezium in a job ---------- */
function ktBed(level){
  const Z = pick([
    { a:4, b:6, h:3, s:3.2, q:"A garden bed is a trapezium. One bag of mulch covers 2\u00a0m². How many bags do you have to buy?", n:8, un:"", w:`Its area is ${SMQ("½ × (4 + 6) × 3 = 15")}\u00a0m². 7 bags cover only 14\u00a0m², so buy 8.`, L:[[7.5, "You can’t buy half of a bag."], [7, "7 bags cover only 14\u00a0m²."], [15, "That is the area, in m². How many bags is that?"], [30, "Halve it to find the area. Then share it out into bags."]] },
    { a:3, b:7, h:4, s:4.5, q:"A deck is a trapezium. The wood costs $80 for each square metre. What does the wood for the deck cost?", n:1600, un:"dollars", w:`Its area is ${SMQ("½ × (3 + 7) × 4 = 20")}\u00a0m², and ${SMQ("20 × 80 = 1600")}.`, L:[[20, "That is the area, in m². What does it cost?"], [3200, "That is twice too much. How wide is the deck in the middle?"], [1800, "The 4.5\u00a0m side leans. How far is it from the top to the bottom?"]] },
    { a:8, b:12, h:5, s:5.4, q:"A stage is a trapezium. Its owner wants a rectangle with the same area instead, just as far from front to back. How long will the rectangle be?", n:10, un:"m", w:`It is ${SMQ("½ × (8 + 12) = 10")}\u00a0m wide in the middle, and that is the rectangle.`, L:[[50, "That is the area, in m². How long is the rectangle?"], [20, "That is the front and the back together."], [12, "Then the rectangle would be bigger than the stage."]] },
    { a:20, b:35, h:16, s:17.7, u:"cm", q:"A lampshade has 6 panels, and each one is a trapezium like this. How much fabric does it need?", n:2640, un:"cm²", w:`One panel is ${SMQ("½ × (20 + 35) × 16 = 440")}\u00a0cm², and ${SMQ("6 × 440 = 2640")}.`, L:[[440, "That is one panel. There are 6."], [5280, "That is twice too much. How wide is a panel in the middle?"], [2920.5, "The 17.7\u00a0cm side leans. How high is a panel?"]] },
    { a:9, b:15, h:7, s:7.6, q:"A wall is a trapezium. One litre of paint covers 12\u00a0m², and the wall gets two coats. How many litres is that?", n:14, un:"L", w:`The wall is ${SMQ("½ × (9 + 15) × 7 = 84")}\u00a0m². Two coats are 168\u00a0m², and ${SMQ("168 ÷ 12 = 14")}.`, L:[[7, "That is one coat. It gets two."], [84, "That is the area of the wall, in m²."], [28, "How wide is the wall in the middle?"]] } ]), u = Z.u || "m", U = v => `${nLen(v)}\u00a0${u}`, i = Z.a === 4 ? 1 : 0;
  return NUMQ(hfA(level, "wb", HFE.BANK.wb[i], { cat:"kt-bed", key:"bed" + Z.a, calc:true, keys:`0.5*(${Z.a}+${Z.b})*${Z.h}=`, start:"ar", land:"re", sig:"be" + Z.a, q:Z.q, pic:SHP(TRZ(Z.a, Z.b, Z.h, (Z.b - Z.a) / 2), { sd:[U(Z.b), U(Z.s), U(Z.a), null], ht:[{ i:0, w:U(Z.h), t:.5 }], pal:[0, 2], H:210, W:390, aria:`A trapezium. Its parallel sides are ${Z.a} ${u} and ${Z.b} ${u}, it is ${Z.h} ${u} from one to the other, and its sloping side is ${Z.s} ${u}` }), why:() => Z.w }), [Fr_(Z.n, Z.L, { unit:Z.un, al:"Your answer" })]);
}
/* ---------- make one ---------- */
function ktMake(level){
  if(half()){ const [A, S0] = pick([[24, [6, 8]], [30, [5, 12]], [18, [4, 9]], [20, [5, 8]], [36, [8, 9]], [42, [7, 12]]]), w = half(); return MAKEQ(hfA(level, "km", oth("km", null), { cat:"kt-make", key:"makek", start:"bx", land:"an", sig:"mk" + A + w, q:`A kite has an area of <b>${SQC(A)}</b>. ${w ? "Its two diagonals are whole numbers, and <b>neither of them is 1 or 2</b>." : "One diagonal is <b>more than 10\u00a0cm</b>."} Give two diagonals that work.`, why:() => `The two diagonals multiply to make ${2 * A}. One answer is ${w ? `${LCM(S0[0])} and ${LCM(S0[1])}` : `${LCM(A / 2 > 10 ? A : 2 * A)} and ${LCM(A / 2 > 10 ? 2 : 1)}`}.` }), [Fr_(S0[0], [], { al:"One diagonal", unit:"cm" }), Fr_(S0[1], [], { al:"The other diagonal", unit:"cm" })], "@0@ and @1@", ([p, q]) => { if(p <= 0 || q <= 0) return "A length has to be more than 0."; if(!near(p * q / 2, A)) return near(p * q, A) ? `Its box is ${SQC(A)} then. The kite is half of that.` : `That kite has an area of ${SQC(r6(p * q / 2))}.`; if(w && !(isInt(p) && isInt(q))) return { nudge:"The area is right. Now find two whole numbers." }; if(w && Math.min(p, q) < 3) return { nudge:"The area is right. Now find a pair without a 1 or a 2." }; if(!w && Math.max(p, q) <= 10) return { nudge:"The area is right. But one diagonal has to be more than 10\u00a0cm." }; return true; }, w ? S0 : [A / 2 > 10 ? A : 2 * A, A / 2 > 10 ? 2 : 1]); }
  const [A, h, S0] = pick([[24, 4, [5, 7]], [30, 5, [4, 8]], [36, 4, [7, 11]], [40, 5, [6, 10]], [21, 3, [5, 9]], [48, 6, [6, 10]]]), sm = 2 * A / h;
  return MAKEQ(hfA(level, "tk", oth("tk", null), { cat:"kt-make", key:"makez", start:"mi", land:"mo", sig:"mz" + A, q:`A trapezium has an area of <b>${SQC(A)}</b>, and it is ${LCM(h)} high. Its top is <b>shorter than its bottom</b>. Give a top and a bottom that work.`, why:() => `It has to be ${LCM(sm / 2)} wide in the middle, so the top and the bottom make ${sm}\u00a0cm together. One answer is ${LCM(S0[0])} and ${LCM(S0[1])}.` }), [Fr_(S0[0], [], { al:"The top", unit:"cm" }), Fr_(S0[1], [], { al:"The bottom", unit:"cm" })], "Top @0@|Bottom @1@", ([a, b]) => { if(a <= 0 || b <= 0) return "A length has to be more than 0."; if(!near((a + b) * h / 2, A)) return near((a + b) * h, A) ? `The top and the bottom together × the height is ${A}. The area is half of that.` : `That one has an area of ${SQC(r6((a + b) * h / 2))}.`; if(near(a, b)) return { nudge:"The area is right, but it is the same width all the way up. Make the top shorter than the bottom." }; if(a > b) return { nudge:"The area is right. Now turn it over, so that the top is the shorter one." }; return true; }, S0);
}
/* ---------- always, sometimes or never? ---------- */
const KTASN = [
  ["½ × one diagonal × the other diagonal gives the area of a kite.", "a", "The kite is half of the box that is as wide and as high as its diagonals."],
  ["Two kites with the same two diagonals have the same area.", "a", "They can look different, but each one is half of the same box."],
  ["You can find the area of a rhombus with base × height.", "a", "A rhombus is a parallelogram, and a kite as well."],
  ["The middle width × the height gives the area of a trapezium.", "a", "Turn the bottom corners up, and it is a rectangle with that width."],
  ["Two rhombuses with the same sides have the same area.", "s", "Only if they lean by the same amount. Push one over, and its area is less."],
  ["½ × one diagonal × the other diagonal gives the area of a rectangle.", "s", "Only for a square. In other rectangles the diagonals don’t meet at a right angle."],
  ["The diagonals of a kite are the same length.", "s", "They can be. In a square, they always are."],
  ["Side × side gives the area of a rhombus.", "s", "Only when it is a square. If it leans, its area is less."],
  ["You make the top of a trapezium half as long, and nothing else changes. Now its area is half as big.", "n", "The bottom hasn’t changed, so more than half of it is left."],
  ["The height of a trapezium is longer than its sloping sides.", "n", "Straight across is the shortest way from the top to the bottom."],
  ["A trapezium is wider halfway up than it is along its longer parallel side.", "n", "Halfway up, it is halfway between the two of them."] ];
const ktAsn = () => asnQ({ cat:"kt-asn", key:"asn", q:"Is each one always true, sometimes true or never true?" }, KTASN, 4);
/* ---------- what went wrong? ---------- */
const KTM = {
  full:() => { const z = pick([[8, 6, 4], [10, 6, 4], [12, 8, 5], [10, 8, 5]]), [x, y, cy] = z; return { pic:kPic(x, y, cy, { H:200 }), q:`“The area is ${SMQ(`${x} × ${y} = ${x * y}`)}\u00a0cm².”`, w:`${SMQ(`${x} × ${y}`)} is the whole box. The kite is half of it: ${SQC(x * y / 2)}.`, L:[["That is the box round the kite, not the kite"], ["They should have added the diagonals", "Adding gives a length, not an area."], ["They should have measured the sides", "The sides aren’t at a right angle to each other, so they don’t help."]], o:hfA("sweet", "kb", oth("kb", z), { start:"cu", land:"dg" }) }; },
  bott:() => { const z = pick(TZ), [a, b, h, x] = z; return { pic:tPic(a, b, h, x, { H:180 }), q:`“The area is ${SMQ(`${b} × ${h} = ${b * h}`)}\u00a0cm².”`, w:`It is only ${LCM(b)} wide at the bottom. Halfway up it is ${LCM((a + b) / 2)} wide, so its area is ${SQC((a + b) / 2 * h)}.`, L:[[`It isn’t ${LCM(b)} wide all the way up`], [`They should have used ${SMQ(`${a} × ${h}`)}`, "It is only that wide at the top. That would be too small."], ["They should have halved it", `Then it would be a triangle. How wide is it halfway up?`]], o:hfA("sweet", "tg", oth("tg", z), { start:"cu", land:"wy" }) }; },
  side:() => { const z = pick(HFE.BANK.sr), s = z[2], x = Math.max(z[0], z[1]), y = Math.min(z[0], z[1]); return { pic:SHP(KIT(x, y, y / 2), { dg:[LCM(x), LCM(y)], sd:[LCM(s), null, null, null], tk:[1, 1, 1, 1], H:220, W:360, aria:`A rhombus with diagonals of ${x} cm and ${y} cm, and sides of ${s} cm` }), q:`“All the sides are ${LCM(s)}, so the area is ${SMQ(`${s} × ${s} = ${s * s}`)}\u00a0cm².”`, w:`That is a square with the same sides. The rhombus leans, so it isn’t ${LCM(s)} high. Its area is ${SMQ(`${HXS(x, y)} = ${x * y / 2}`)}\u00a0cm².`, L:[["That is only right for a square"], ["The four sides aren’t the same", "They are. The marks show it."], ["They should have multiplied by 4", "That gives how far round it is."]], o:hfA("mild", "sr", oth("sr", z), { start:"wh", land:"sq" }) }; },
  slope:() => { const z = pick(HFE.BANK.tm), [a, b, h, s] = z, w = (a + b) / 2; return { pic:tPic(a, b, h, (b - a) / 2, { sd:[LCM(b), LCM(s), LCM(a), null], H:180, W:330, aria:tSay(a, b, h, s) }), q:`“It is ${LCM(w)} wide in the middle, so the area is ${SMQ(`${w} × ${s} = ${w * s}`)}\u00a0cm².”`, w:`The ${LCM(s)} side leans. The trapezium is only ${LCM(h)} high: ${SMQ(`${w} × ${h} = ${w * h}`)}.`, L:[[`${LCM(s)} isn’t its height`], [`It isn’t ${LCM(w)} wide in the middle`, `It is. ${w} is halfway between ${a} and ${b}.`], ["They should have halved it", "The middle width has been halved already."]], o:hfA("mild", "tm", oth("tm", z), { start:"mw", land:"pe" }) }; },
  part:() => { const z = pick([[8, 12, 9], [12, 10, 7], [12, 6, 4], [10, 14, 9]]), [x, y, cy] = z; return { pic:SHP(KIT(x, y, cy), { dg:[null, null], pa:[LCM(x / 2), LCM(x / 2), LCM(cy), LCM(y - cy)], H:230, W:360, aria:`A kite with the parts of its diagonals marked: ${x / 2} cm and ${x / 2} cm, and ${cy} cm and ${y - cy} cm` }), q:`“The area is ${SMQ(`½ × ${x / 2} × ${y} = ${x * y / 4}`)}\u00a0cm².”`, w:`${LCM(x / 2)} is only half of that diagonal. The whole of it is ${LCM(x)}, so the area is ${SMQ(`${HXS(x, y)} = ${x * y / 2}`)}\u00a0cm².`, L:[["They used only half of one diagonal"], ["They didn’t need the ½", "They do. The kite is half of its box."], [`The other diagonal isn’t ${LCM(y)}`, `It is: ${cy} + ${y - cy} = ${y}.`]], o:hfA("mild", "kd", oth("kd", z), { start:"di", land:"ez" }) }; },
  dback:() => { const z = pick([[40, 8], [24, 6], [30, 10], [36, 12], [45, 9]]), [A, x] = z; return { q:`“A kite has an area of ${SQC(A)}, and one diagonal is ${LCM(x)}. So the other one is ${SMQ(`${A} ÷ ${x} = ${A / x}`)}\u00a0cm.”`, w:`${SMQ(`½ × ${x} × ${A / x}`)} is only ${A / 2}. The box is ${2 * A}, so it is ${SMQ(`${2 * A} ÷ ${x} = ${2 * A / x}`)}\u00a0cm.`, L:[["They forgot that a kite is half of its box"], [`They should have multiplied by ${x}`, "Then the diagonal would be much too long."], ["You can’t find it without the sides", "You can. The two diagonals are enough for the area."]], o:hfA("medium", "km", oth("km", z), { start:"bx", land:"di" }) }; },
  tback:() => { const z = pick(HFE.BANK.tk), [A, b, h] = z, w = A / h, a = 2 * w - b; return { q:`“A trapezium has an area of ${SQC(A)}. It is ${LCM(b)} along the bottom and ${LCM(h)} high. ${SMQ(`${A} ÷ ${h} = ${nLen(w)}`)}, so the top is ${LCM(w)}.”`, w:`${LCM(w)} is halfway between the top and the bottom. So the top is ${LCM(a)}.`, L:[["That is how wide it is in the middle"], ["They should have doubled it", `That is the top and the bottom together.`], [`They should have divided by ${b}`, "The area ÷ the height gives a width."]], o:hfA("medium", "tk", oth("tk", z), { start:"mi", land:"to" }) }; },
  hlf:() => { const z = pick(HFE.BANK.tf), [b, h] = z; return { q:`“A parallelogram is ${LCM(b)} along the bottom and along the top. I make the top half as long, so now it has half the area.”`, w:`Halfway up, it was ${LCM(b)} wide. Now it is ${LCM(b * .75)} wide, so three quarters of the area is left.`, L:[["Only the top is half as long. The bottom isn’t"], ["The area hasn’t changed", "It is narrower than it was, all the way up to the top."], ["It has less than half the area now", "How wide is it in the middle now?"]], o:hfA("medium", "tf", oth("tf", z), { start:"pa", land:"ze" }) }; },
};
const ktMis = misQ("kt-mis", KTM, { sweet:["full", "bott"], mild:["side", "slope", "part"], medium:["dback", "tback", "hlf"], spicy:["dback", "tback"] });
/* =====================================================================
   COMPOSITE SHAPES (cs) — one shape has one area, however you see it.
   From How Do You See It? NESA MA4-ARE-C-01, dot points 4 and 11.
   Sweet and Mild choose from cuts that are drawn; from Medium the class
   draws its own, and any cut that works is right (Jeff, 30 Dec 2026).
   ===================================================================== */
const HDT = { s1:1, s2:1, s3:1, s4:1, c1:2, c2:2, c3:2, c4:2, m1:3, m2:3, m3:3, m4:3, gh:4, gw:4, gp:4, gk:4, gl:4, gb:4 };
const hdM = (k, z, o) => Object.assign({ eng:"hd", view:VIEW.hd, mq:Object.assign({ l:"sweet" }, HDE.MKQ[k](z), { tab:HDT[k] }) }, o || {});
const hdA = (level, k, z, o) => hdM(k, z, Object.assign({ view:"How Do You See It? Another one", stop:"last", same:false }, level === "spicy" ? { after:true } : {}, o || {}));
const othD = (k, x) => pick((HDE.CS[k] || HDE.BANK[k]).filter(z => JSON.stringify(z) !== JSON.stringify(x)));
const AF = (ans, L, un, o) => Fr_(ans, L, Object.assign({ unit:(un || "cm") + "²", al:"The area" }, o || {})), LGC = (ans, L, un, o) => Fr_(ans, L, Object.assign({ unit:un || "cm", al:"The length" }, o || {}));
/* ---------- a shape from the tool's own bank, turned over one of eight ways, at one of a few sizes ---------- */
function csV(z, o){
  o = o || {}; const tr = !o.up && half(), fx = half(), fy = !o.up && half(), k = o.k || 1, T = ([x, y]) => { if(fx) x = -x; if(fy) y = -y; return tr ? [y, x] : [x, y]; }, Q = z.P.map(T), x0 = Math.min(...Q.map(p => p[0])), y0 = Math.min(...Q.map(p => p[1])), G_ = p => { const q = T(p); return [r6((q[0] - x0) * k), r6((q[1] - y0) * k)]; };
  let P = z.P.map(G_); const sg = P.reduce((s, p, i) => { const q = P[(i + 1) % P.length]; return s + p[0] * q[1] - q[0] * p[1]; }, 0); const b = bbP(z.P), whole = (z.dm || []).map(([p, q]) => p[0] === q[0] ? [[clamp(p[0], b[0], b[2]), p[1]], [clamp(p[0], b[0], b[2]), q[1]]] : [[p[0], clamp(p[1], b[1], b[3])], [q[0], clamp(p[1], b[1], b[3])]]);
  const S = (z.lab || []).map(i => [G_(z.P[i]), G_(z.P[(i + 1) % z.P.length])]), W = whole.map(s => s.map(G_)); if(sg < 0) P = P.reverse(); return { P, S, W, T:z.T.map(C => C.map(c => c.map(G_))), xk:z.xk, k, un:o.un || "cm", src:z };
}
const outD = (P, p, q) => { const l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1, n = [-(q[1] - p[1]) / l, (q[0] - p[0]) / l], m = [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2], e = .02 * l; return inP(P, [m[0] + n[0] * e, m[1] + n[1] * e]) ? [-n[0], -n[1]] : n; };
/* the lengths written on it. A side that can be cut has its whole length on a line of its own, or it reads as the length of one piece */
const csLn = z => { const E = z.T.flat(2), b = bbP(z.P), mid = (p, a, c) => { const t = Math.hypot(p[0] - a[0], p[1] - a[1]) + Math.hypot(p[0] - c[0], p[1] - c[1]) - Math.hypot(a[0] - c[0], a[1] - c[1]); return absI(t) < 1e-6 && Math.hypot(p[0] - a[0], p[1] - a[1]) > 1e-6 && Math.hypot(p[0] - c[0], p[1] - c[1]) > 1e-6; };
  return z.S.map(([p, q]) => { const n = outD(z.P, p, q), v = Math.hypot(p[0] - q[0], p[1] - q[1]); return E.some(e => mid(e, p, q)) ? { p, q, w:U1(v, z.un), dm:n, sw:0 } : { p, q, w:U1(v, z.un), n, sw:0 }; }).concat(z.W.map(([p, q]) => { const v = near(p[0], q[0]), i = v ? 0 : 1, used = e => z.S.some(([c, d]) => near(c[i], b[i + e]) && near(d[i], b[i + e])), at0 = near(p[i], b[i]) ? 0 : 2, at = used(at0) && !used(2 - at0) ? 2 - at0 : at0, mv = c => v ? [b[at], c[1]] : [c[0], b[i + at]]; return { p:mv(p), q:mv(q), w:U1(Math.hypot(p[0] - q[0], p[1] - q[1]), z.un), sw:0, off:used(at) ? v ? 74 : 48 : 19, dm:v ? [at ? 1 : -1, 0] : [0, at ? 1 : -1] }; })); };
const fillC = (L, let_) => L.map((p, i) => ({ P:p, f:CUK[i % 5], t:let_ && SHP.paper ? "ABCDE"[i] : null }));
const csPic = (z, o) => { o = o || {}; const L = o.cuts ? cutAll(z.P, o.cuts) : null; return CMP(Object.assign({ it:L ? fillC(L, o.let_) : [{ P:z.P, f:"g" }], cl:o.cuts || [], ln:o.ln || csLn(z), W:390, H:240 }, o)); };
/* two rhombuses, two shapes with four sides */
const plN = s => /^shape /.test(s) ? s.replace("shape", "shapes") : s + (/s$/.test(s) ? "es" : "s");
const csF = (z, C) => cutAll(z.P, C).map(p => fmP(p)), arT = F => r6(F.reduce((s, f) => s + f.A, 0)), sumH = F => plusQ(F.map(exU)), rects = F => F.every(f => /^(rectangle|square)$/.test(f.nm)), nmL = F => { const N = F.map(f => f.nm), U = [...new Set(N)], L = U.map(u => { const n = N.filter(x => x === u).length; return n === 1 ? aP(u) : `${wordN(n)} ${plN(u)}`; }); return L.length < 2 ? L[0] : L.slice(0, -1).join(", ") + " and " + L[L.length - 1]; };
/* wrong sums for a cut: a whole side used for one piece, the areas multiplied, a half left out */
function wrSum(F, P, un){
  const u1 = v => U1(v, un || "cm");
  const b = bbP(P), W = r6(b[2] - b[0]), H = r6(b[3] - b[1]), O = [], A = arT(F), put = (h, why, v) => { if(!near(v, A) && !O.some(z => near(z[2], v))) O.push([h, why, v]); }, sw = (i, ex) => plusQ(F.map((f, j) => j === i ? ex : exU(f)));
  F.forEach((f, i) => { const [x, y] = f.L; if(/^(rectangle|square|parallelogram)$/.test(f.nm)){ if(y < H - 1e-6) put(sw(i, `${nLen(x)} × ${nLen(H)}`), `The ${u1(H)} goes all the way up. That piece only goes part of the way.`, A - f.A + x * H); if(x < W - 1e-6) put(sw(i, `${nLen(W)} × ${nLen(y)}`), `The ${u1(W)} goes all the way across. That piece only goes part of the way.`, A - f.A + W * y); }
    if(f.nm === "triangle") put(sw(i, `${nLen(x)} × ${nLen(y)}`), "A triangle is only half of its base × its height.", A + f.A); if(f.nm === "trapezium") put(sw(i, `(${nLen(x)} + ${nLen(y)}) × ${nLen(f.L[2])}`), "The two parallel sides together are twice the middle width. Halve it.", A + f.A); });
  if(F.length === 2) put(`${NWQ(`(${exU(F[0])})`)} <wbr>${NWQ(`× (${exU(F[1])})`)}`, "The two pieces are joined, so their areas are added.", F[0].A * F[1].A); return O;
}
/* a cut that doesn’t help: a piece with no formula, or not a rectangle */
const badCut = (z, ok, sn) => until(() => { const L = shuffle(cuPts({ P:z.P, sn:sn || z.k })).slice(0, 2); if(!chOK(z.P, L[0], L[1])) return null; const F = csF(z, [[L[0], L[1]]]); return F && F.length === 2 && !ok(F) && F.every(f => f.A > 2.4 * z.k * z.k) && !z.T.some(C => C.length === 1 && setKey(csF(z, C)) === setKey(F)) && { cut:[L[0], L[1]], F }; }, null, 400);
const EXB = z => ({ s1:0, F:csF(z, z.T[0]) });

/* ---------- which sum goes with this cut? ---------- */
function csSum(level){
  const swt = level === "sweet", z = csV(pick(HDE.CS[swt ? "c1" : "c2"])), C = pick(z.T), F = csF(z, C), W = shuffle(wrSum(F, z.P)); if(!F.every(f => f.ok) || W.length < 2) return null;
  return CH(hdA(level, swt ? "s1" : "s3", othD(swt ? "s1" : "s3"), { cat:"cs-sum", key:"sum", sideBy:true, start:swt ? "px" : "d1", land:swt ? "ps" : "wh", sig:"su" + JSON.stringify([z.P, C]), q:"Somebody cut this shape like this. Which sum goes with their cut?", pic:csPic(z, { cuts:C, W:280, H:240, aria:`A shape cut into ${nmL(F)}` }), why:() => `It is ${nmL(F)}: ${sumH(F)}. That is ${SQE(`${arS(F)} = ${nLen(arT(F))}`)}\u00a0${z.un}².` }), [[sumH(F)]].concat(W.slice(0, 2).map(w => [w[0], w[1]])));
}
/* ---------- which drawing goes with this sum? ---------- */
const miniP = (z, C, a) => ({ svg:CMP({ it:fillC(cutAll(z.P, C)), cl:C, W:170, H:118, cls:"inC", aria:a }), name:a });
function csWhich(level){
  const z = csV(pick(HDE.CS.c1)), i = pick([0, 1]), F = csF(z, z.T[i]), G = csF(z, z.T[1 - i]), bc = badCut(z, rects); if(!bc) return null;
  return CH(hdA(level, "s1", othD("s1"), { cat:"cs-sum", key:"which", gph:true, start:"px", land:"ps", sig:"wh" + JSON.stringify([z.P, i]), q:`Someone works out the area of this shape with ${sumH(F)}. Which drawing shows how they saw it?`, pic:csPic(z, { H:190, aria:"A shape made of rectangles, with its lengths" }), why:() => `Each part of the sum is one piece. ${F.map(f => SQE(exU(f))).join(" and ")} are the two rectangles.`.replace("the two", `the ${wordN(F.length)}`) }), [[miniP(z, z.T[i], `A cut that makes ${nmL(F)}, one way`)], [miniP(z, z.T[1 - i], `A cut that makes ${nmL(G)}, another way`), `Those pieces are ${sumH(G)}.`], [miniP(z, [bc.cut], `A cut that makes ${nmL(bc.F)}`), `One of those pieces is ${aP(bc.F.find(f => !/^(rect|squ)/.test(f.nm)).nm)}.`]]);
}
/* ---------- every cut that works ---------- */
function csWork(level){
  const swt = level === "sweet", z = csV(pick(HDE.CS[swt ? "c1" : "c2"])), okF = swt ? rects : F => F.every(f => f.ok), b1 = badCut(z, okF), b2 = b1 && until(() => { const b = badCut(z, okF); return b && setKey(b.F) !== setKey(b1.F) ? b : null; }, null, 40); if(!b2) return null;
  const bw = b => { const f = b.F.find(x => swt ? !/^(rect|squ)/.test(x.nm) : !x.ok); return swt ? `One of its pieces is ${aP(f.nm)}.` : `One of its pieces ${noW(f)}.`; }, L = shuffle(z.T.map(C => ({ h:miniP(z, C, `Cut into ${nmL(csF(z, C))}`).svg, ok:true })).concat([b1, b2].map(b => ({ h:miniP(z, [b.cut], `Cut into ${nmL(b.F)}`).svg, ok:false, why:bw(b) }))));
  return BDQ(hdA(level, swt ? "c1" : "c2", othD(swt ? "c1" : "c2"), { cat:"cs-cut", key:"work", start:"cu", land:"su", sig:"wk" + JSON.stringify(z.P), q:swt ? "Choose <b>every</b> cut that makes only rectangles." : "Choose <b>every</b> cut that makes only pieces you know a formula for.", why:() => `There are two here: ${z.T.map(C => nmL(csF(z, C))).join(", or ")}.` }), { mode:"many", L, cards:true });
}
/* ---------- a side that isn’t written ---------- */
const ELS = [[9, 7, 4, 3], [10, 8, 6, 5], [8, 6, 5, 2], [12, 9, 7, 4], [11, 7, 3, 4], [9, 8, 5, 5], [7, 9, 4, 6], [12, 7, 8, 3], [10, 9, 3, 5], [14, 8, 5, 3], [13, 9, 4, 5]];
/* an L: W by H, with w by h gone from the top right corner */
const EL_ = ([W, H, w, h]) => [[0, 0], [W, 0], [W, H - h], [W - w, H - h], [W - w, H], [0, H]];
const elZ = (b, o) => { const [W, H, w, h] = b; return csV({ P:EL_(b), lab:(o && o.lab) || [0, 1, 4, 5], T:[[[[0, H - h], [W - w, H - h]]], [[[W - w, 0], [W - w, H - h]]]] }, o); };
function csLen(level){
  const b = pick(ELS), [W, H, w, h] = b, two = level !== "sweet", z = csV({ P:EL_(b), lab:[0, 1, 4, 5, 3, 2], T:[] }), nm = [W, H - h, W - w, H, h, w], ask = two ? [4, 5] : [pick([4, 5])], cl = ["#db2777", "#1d4ed8"], cn = ["pink", "blue"];
  const Lz = csLn(z), ln = Lz.map((s, i) => ask.includes(i) ? Object.assign({}, s, { w:PW("?", "ab"[ask.indexOf(i)]), c:cl[ask.indexOf(i)], sw:5 }) : i > 3 && !two ? null : s).filter(Boolean), one = i => i === 5 ? { v:w, big:W, sm:W - w } : { v:h, big:H, sm:H - h }, fld = i => { const q = one(i); return LGC(q.v, [[q.big + q.sm, "It is shorter than the whole side, so take away. Don’t add."], [q.big, "That is the whole side. Part of it is already used."], [q.sm, "That is the other part of the side."], [i === 5 ? H - h : W - w, "That length goes the other way."]]); }, say = i => { const q = one(i); return SQE(`${q.big} − ${q.sm} = ${q.v}`); };
  const o = hdA(level, "c1", othD("c1"), { cat:"cs-len", key:"len" + (two ? 2 : 1), calc:false, start:"cu", stop:"ml", land:"ml", sig:"le" + b.join() + ask.join(), q:two ? PW("How long are the pink side and the blue side?", "How long are the thick sides, a and b?") : PW("How long is the pink side?", "How long is the thick side, a?"), pic:csPic(z, { ln, H:250, aria:`An L shape. The side${two ? "s" : ""} to find ${two ? "are pink and blue" : "is pink"}` }), why:() => two ? `Look along the same direction each time. ${PW("The pink side", "Side a")} is ${say(4)}\u00a0cm, and ${PW("the blue side", "side b")} is ${say(5)}\u00a0cm.` : `Look along the same direction: the whole side is ${one(ask[0]).big}\u00a0cm, and ${one(ask[0]).sm}\u00a0cm of it is used. ${say(ask[0])}.` });
  void nm; return two ? FORMQ(o, ask.map((i, j) => rowF(PW(`The ${cn[j]} side`, `Side ${"ab"[j]}:`), fld(i)))) : NUMQ(o, [fld(ask[0])]);
}
/* ---------- the lengths of the pieces themselves, each written once ---------- */
function pcLn(P, F, un){
  const out = [], onB = (p, q) => onE(P, [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2]).d < 1e-6 && onE(P, p).d < 1e-6 && onE(P, q).d < 1e-6, key = (p, q) => near(p[0], q[0]) ? "v" + [p[1], q[1]].sort((a, b) => a - b).map(r6).join() : near(p[1], q[1]) ? "h" + [p[0], q[0]].sort((a, b) => a - b).map(r6).join() : "s" + p + q, seen = new Set();
  F.forEach(f => f.ms.forEach(m => { let { p, q } = m; const k = key(p, q); if(seen.has(k)) return; seen.add(k); if(!m.h && /^(rectangle|square)$/.test(f.nm) && !onB(p, q)){ const i = f.P.findIndex((c, j) => { const d = f.P[(j + 1) % 4]; return c === p && d === q || c === q && d === p; }); if(i >= 0){ const c = f.P[(i + 2) % 4], d = f.P[(i + 3) % 4]; if(onB(c, d)){ p = c; q = d; } } }
    out.push(m.h ? { p, q, w:U1(m.v, un), d:!onB(p, q), sw:onB(p, q) ? 0 : 2.4, c:"#c2410c" } : onB(p, q) ? { p, q, w:U1(m.v, un), n:outD(P, p, q), sw:0 } : { p, q, w:U1(m.v, un), sw:0 }); })); return out;
}
/* ---------- join two pieces ---------- */
function csArea(level){
  const z = csV(pick(HDE.CS.c1.filter(q => q.T.some(C => C.length === 1)))), C = pick(z.T.filter(q => q.length === 1)), F = csF(z, C), A = arT(F), cn = ["green", "purple"], b = bbP(z.P), all = r6((b[2] - b[0]) * (b[3] - b[1]));
  return FORMQ(hdA(level, "c1", othD("c1"), { cat:"cs-join", key:"join", sideBy:true, start:"cu", land:"to", sig:"jo" + JSON.stringify([z.P, C]), q:"What is the area of each piece, and of the whole shape?", pic:csPic(z, { cuts:C, let_:true, ln:pcLn(z.P, F, "cm"), W:320, H:250, aria:`A shape cut into two rectangles, ${F.map(f => f.L.join(" cm by ")).join(" cm, and ")} cm` }), why:() => `${F.map(f => SQE(`${exU(f)} = ${nLen(f.A)}`)).join(" and ")}. Together they are ${SQE(`${arS(F)} = ${A}`)}\u00a0cm².` }), F.map((f, i) => rowF(PW(`The ${cn[i]} piece`, `Piece ${"AB"[i]}:`), AF(f.A, [[f.L[0] + f.L[1], "Multiply the two sides. Don’t add them."], [2 * (f.L[0] + f.L[1]), "That is how far it is round the piece."], [F[1 - i].A, "That is the other piece."]]))).concat([rowF(PW("The whole shape", "The whole shape:"), AF(A, [[F[0].A * F[1].A, "The pieces are joined, so add their areas."], [all, "That is the whole box round the shape. Part of it is missing."], [absI(F[0].A - F[1].A), "Nothing is taken away here. The pieces are joined."]]))]));
}
/* ---------- slide a piece across ---------- */
function csMove(level){
  const [w, h, a, b, d] = pick([[8, 6, 1, 4, 2], [7, 6, 2, 3, 2], [10, 5, 1, 3, 2], [9, 6, 1, 4, 3], [6, 8, 2, 4, 2], [12, 6, 1, 4, 3], [9, 4, 1, 2, 2]]), t = half(.6), tr = r6(t ? b * d / 2 : b * d), N0 = t ? [[0, a + b], [d, a + b / 2], [0, a]] : [[0, a + b], [d, a + b], [d, a], [0, a]], P = [[0, 0], [w, 0]].concat(N0.slice().reverse().map(p => [p[0] + w, p[1]]), [[w, h], [0, h]], N0), A = w * h, mild = level !== "sweet";
  return NUMQ(hdA(level, "m1", othD("m1"), { cat:"cs-move", key:"move" + t, calc:false, start:"gs", stop:"mv", land:"nd", sig:"mo" + [w, h, a, b, d, t].join(), q:"The bump on one side is the same as the gap on the other side. What is the area?", pic:CMP({ it:[{ P, f:"g" }], ln:[{ p:[0, 0], q:[w, 0], w:U1(w, "cm"), n:[0, -1], sw:0 }, { p:[0, 0], q:[0, h], w:U1(h, "cm"), dm:[-1, 0], sw:0 }].concat(mild ? [{ p:[0, h], q:[w + d, h], w:U1(w + d, "cm"), dm:[0, 1], sw:0 }] : []), W:390, H:230, aria:`A shape ${w} cm along the bottom and ${h} cm high, with a gap on the left and a bump on the right` }), why:() => `Slide the bump into the gap, and it is a rectangle: ${SQE(`${w} × ${h} = ${A}`)}\u00a0cm². Nothing was added, and nothing was thrown away.` }), [AF(A, [[A + tr, "The bump fills the gap. You don’t add it as well."], [A - tr, "The gap is filled by the bump. Nothing is missing then."], [(w + d) * h, "It is only that wide with the bump. What happens when the bump fills the gap?"], [2 * (w + h), "That is how far round a rectangle is."], [A + 2 * tr, "The bump fills the gap. You don’t add it as well."]])]);
}
/* ---------- the front of a shed: [width, wall, roof, slope] ---------- */
const FRT = [[6, 3, 4, 5], [8, 4, 3, 5], [16, 5, 6, 10], [12, 5, 8, 10], [24, 4, 5, 13], [12, 4, 2.5, 6.5], [8, 3, 3, 5], [16, 4, 6, 10], [18, 5, 12, 15], [9.6, 4, 2, 5.2]];
const frP = ([W, h, r]) => [[0, 0], [W, 0], [W, h], [W / 2, h + r], [0, h]];
function csFront(level){
  const swt = level === "sweet", b = pick(FRT.slice(0, swt ? 5 : 10).filter(q => isInt(q[0]) || !swt)), [W, h, r, s] = b, T = r6(h + r), wl = r6(W * h), tr = r6(W * r / 2), A = r6(wl + tr), P = frP(b), nm = pick(["shed", "barn", "house", "garage"]), top = [W / 2, T], ln = [{ p:[0, 0], q:[W, 0], w:U1(W, "m"), n:[0, -1], sw:0 }, { p:[0, 0], q:[0, h], w:U1(h, "m"), n:[-1, 0], sw:0 }].concat(swt ? [{ p:[W / 2, h], q:top, w:U1(r, "m"), d:true, c:"#c2410c", sw:2.4 }] : [{ p:[W, 0], q:[W, T], w:U1(T, "m"), dm:[1, 0], sw:0 }, { p:[0, h], q:top, w:U1(s, "m"), n:outD(P, [0, h], top), sw:0 }]);
  const pic = CMP({ it:swt ? [{ P:[[0, 0], [W, 0], [W, h], [0, h]], f:"a" }, { P:[[0, h], [W, h], top], f:"b" }] : [{ P, f:"g" }], ln, cl:swt ? [] : [[[0, h], [W, h]]], W:swt ? 310 : 400, H:235, aria:`The front of a ${nm}: a wall ${W} m by ${h} m, with a triangle on top. ${swt ? `The triangle is ${r} m high` : `It is ${T} m to the very top, and each side of the roof is ${s} m`}` });
  const why = () => `${swt ? "" : `The triangle is ${SQE(`${nLen(T)} − ${h} = ${nLen(r)}`)}\u00a0m high. `}The wall is ${SQE(`${nLen(W)} × ${h} = ${nLen(wl)}`)}, and the triangle is ${SQE(`½ × ${nLen(W)} × ${nLen(r)} = ${nLen(tr)}`)}. Together they are ${nLen(A)}\u00a0m².${swt ? "" : ` You don’t need the ${U1(s, "m")}.`}`;
  if(swt) return FORMQ(hdA(level, "gh", othD("gh"), { cat:"cs-front", key:"front", sideBy:true, start:"pi", land:"to", sig:"fr" + b.join(), q:`This is the front of a ${nm}. How big is each part, and the whole front?`, pic, why }), [rowF(PW("The wall", "The wall:"), AF(wl, [[W + h, "Multiply the two sides. Don’t add them."]], "m")), rowF(PW("The triangle", "The triangle:"), AF(tr, [[W * r, "That is a rectangle. The triangle is only half of it."]], "m")), rowF(PW("The whole front", "The whole front:"), AF(A, [[wl + W * r, "The triangle is only half of its base × its height."], [wl - tr, "The triangle is on top of the wall. Add it."]], "m"))]);
  return NUMQ(hdA(level, "gh", othD("gh"), { cat:"cs-front", key:"frontm", calc:false, start:"pi", land:"sl", sig:"fm" + b.join(), q:`This is the front of a ${nm}. What is its area?`, pic, why }), [AF(A, [[r6(wl + W * T / 2), `${U1(T, "m")} is from the ground to the very top. How high is the triangle?`], [r6(wl + W * s / 2), `${U1(s, "m")} is the slope of the roof. It isn’t the height of the triangle.`], [r6(wl + W * r), "The triangle is only half of its base × its height."], [wl, "That is only the wall."], [r6(W * T), "That is a rectangle all the way up. The roof slopes."], [r6(W * T / 2), "That is one big triangle. The wall goes straight up first."]], "m")]);
}
/* ---------- what are the pieces? ---------- */
function csName(level){
  const z = csV(pick(HDE.CS.c2.concat(HDE.CS.s3))), C = pick(z.T.filter(q => q.length === 1)), F = csF(z, C); if(F.some(f => !f.ok)) return null; const N = nmL(F), S3 = ["square", "rectangle", "parallelogram", "trapezium"], isA = (f, w) => f === w || S3.includes(f) && S3.indexOf(w) > S3.indexOf(f), alt = [["two rectangles", "rectangle", "rectangle"], ["a rectangle and a triangle", "rectangle", "triangle"], ["two triangles", "triangle", "triangle"], ["two trapeziums", "trapezium", "trapezium"], ["a rectangle and a trapezium", "rectangle", "trapezium"], ["a trapezium and a triangle", "trapezium", "triangle"], ["a rectangle and a parallelogram", "rectangle", "parallelogram"]], [f1, f2] = F.map(f => f.nm), W = shuffle(alt.filter(([, u, v]) => !(isA(f1, u) && isA(f2, v) || isA(f1, v) && isA(f2, u)))).map(a => a[0]); if(W.length < 2) return null;
  const tw = w => /trapezium/.test(w) && !/trapezium/.test(N) ? "A trapezium has four sides. Look at each piece again." : /two triangles/.test(w) ? "Count the sides of each piece." : /parallelogram/.test(w) ? "A parallelogram leans. Its opposite sides are parallel." : /triangle/.test(w) && !/triangle/.test(N) ? "A triangle has three sides. Count the sides of each piece." : /rectangle/.test(w) && !/rectangle/.test(N) ? "A rectangle has four right angles. Look at the corners." : "Look at each piece on its own, and count its sides.";
  return CH(hdA(level, "c2", othD("c2"), { cat:"cs-cut", key:"name", sideBy:true, start:"cu", land:"su", sig:"nm" + JSON.stringify([z.P, C]), q:"This shape has been cut into two pieces. What are they?", pic:csPic(z, { cuts:C, let_:true, ln:[], H:200, aria:PW("A shape cut into two pieces, green and purple", "A shape cut into two pieces, A and B") }), why:() => `${PW("The green piece", "Piece A")} is ${aP(F[0].nm)}, and ${PW("the purple piece", "piece B")} is ${aP(F[1].nm)}. You know a formula for each one.` }), [[cap(N)], [cap(W[0]), tw(W[0])], [cap(W[1]), tw(W[1])]]);
}
/* ---------- two ways, one area ---------- */
function csSame(level){
  const z = csV(pick(HDE.CS.c1)), i = pick([0, 1]), F = csF(z, z.T[i]), G = csF(z, z.T[1 - i]), A = arT(F), [p, q] = shuffle(PEOPLE).slice(0, 2), two = [0, 1].map(j => CMP({ it:fillC(cutAll(z.P, z.T[j ? 1 - i : i])), cl:z.T[j ? 1 - i : i], W:190, H:150, aria:`The same shape, cut ${j ? "another way" : "one way"}` }));
  return CH(hdA(level, "s1", othD("s1"), { cat:"cs-same", key:"same", start:"ps", land:"wy", sig:"sa" + JSON.stringify([z.P, i]), q:`${p} cuts a shape like the first picture, and gets ${A}\u00a0cm². ${q} cuts the same shape like the second picture. What will ${q} get?`, pic:`<div class="pairP">${two.join("")}</div>`, why:() => `It is the same shape, so it has the same area: ${sumH(G)} is ${A} too.` }), [[`${A}\u00a0cm² as well`], [F.length === G.length ? "A different area, because the pieces are different" : G.length > F.length ? "More, because there are more pieces" : "Less, because there are fewer pieces", "Cutting a shape doesn’t change how much of it there is."], ["You can’t tell until you work it out", "Nothing was added, and nothing was taken away. So what must it be?"]]);
}
/* ---------- take a piece away ---------- */
const UES = [[9, 6, 3, 4, 4], [10, 7, 4, 3, 5], [11, 5, 3, 5, 3], [8, 7, 2, 4, 3], [12, 8, 4, 5, 6], [10, 6, 3, 3, 4]];
function csTake(level){
  const u = half(), b = u ? pick(UES) : pick(ELS), [W, H] = b, w = u ? b[3] : b[2], h = u ? b[4] : b[3], P = u ? [[0, 0], [W, 0], [W, H], [b[2] + w, H], [b[2] + w, H - h], [b[2], H - h], [b[2], H], [0, H]] : EL_(b), Z = csV({ P, lab:[], T:[] }), box = W * H, pc = w * h, A = box - pc, bb = bbP(Z.P), miss = u ? csV : null; void miss;
  const src = u ? [[b[2], H - h], [b[2] + w, H]] : [[W - w, H - h], [W, H]]; void src;
  const pcP = (() => { const L = [[bb[0], bb[1]], [bb[2], bb[1]], [bb[2], bb[3]], [bb[0], bb[3]]], xs = [...new Set(Z.P.map(p => p[0]))].sort((a, c) => a - c), ys = [...new Set(Z.P.map(p => p[1]))].sort((a, c) => a - c); void L; for(let i = 0; i < xs.length - 1; i++) for(let j = 0; j < ys.length - 1; j++){ const m = [(xs[i] + xs[i + 1]) / 2, (ys[j] + ys[j + 1]) / 2]; if(!inP(Z.P, m)) return [[xs[i], ys[j]], [xs[i + 1], ys[j]], [xs[i + 1], ys[j + 1]], [xs[i], ys[j + 1]]]; } return null; })(); if(!pcP) return null;
  const free = d => { const c = d === "x" ? [bb[1], bb[3]] : [bb[0], bb[2]], onP = v => pcP.some(p => near(p[d === "x" ? 1 : 0], v)); return onP(c[0]) ? c[1] : c[0]; }, yy = free("x"), xx = free("y"), pb = bbP(pcP), py = near(pb[1], bb[1]) || near(pb[3], bb[3]) ? near(pb[3], bb[3]) ? pb[3] : pb[1] : pb[1], px = near(pb[2], bb[2]) ? pb[2] : near(pb[0], bb[0]) ? pb[0] : pb[2];
  const ln = [{ p:[bb[0], yy], q:[bb[2], yy], w:U1(bb[2] - bb[0], "cm"), dm:[0, near(yy, bb[1]) ? -1 : 1], sw:0 }, { p:[xx, bb[1]], q:[xx, bb[3]], w:U1(bb[3] - bb[1], "cm"), dm:[near(xx, bb[0]) ? -1 : 1, 0], sw:0 }, { p:[pb[0], py], q:[pb[2], py], w:U1(pb[2] - pb[0], "cm"), sw:0, c:"#be185d" }, { p:[px, pb[1]], q:[px, pb[3]], w:U1(pb[3] - pb[1], "cm"), sw:0, c:"#be185d" }];
  return FORMQ(hdA(level, "s2", othD("s2"), { cat:"cs-take", key:"take" + u, sideBy:true, start:"px", land:"sm", sig:"ta" + JSON.stringify(Z.P), q:"A piece was cut out of a rectangle. How big was the rectangle, how big is the piece, and what is left?", pic:CMP({ it:[{ P:Z.P, f:"g" }, { P:pcP, f:"x", dash:true }], ln, W:320, H:255, aria:`A rectangle, ${bb[2] - bb[0]} cm by ${bb[3] - bb[1]} cm, with a piece missing that is ${pb[2] - pb[0]} cm by ${pb[3] - pb[1]} cm` }), why:() => `${SQE(`${W} × ${H} = ${box}`)} and ${SQE(`${w} × ${h} = ${pc}`)}. Take the piece away: ${SQE(`${box} − ${pc} = ${A}`)}\u00a0cm².` }), [
    rowF(PW("The whole rectangle", "The whole rectangle:"), AF(box, [[A, "That is what is left. How big was the rectangle before?"], [2 * (W + H), "That is how far round it is."]])), rowF(PW("The missing piece", "The missing piece:"), AF(pc, [[w + h, "Multiply the two sides. Don’t add them."], [box, "That is the whole rectangle."]])), rowF(PW("What is left", "What is left:"), AF(A, [[box + pc, "The piece is gone, so take it away."], [pc, "That is the piece that is gone."]]))]);
}
/* ---------- which cut helps? ---------- */
function csPickC(level){
  const z = csV(pick(HDE.CS[level === "mild" ? "c2" : "c3"].filter(q => q.T[0].length === 1))), okF = F => F.every(f => f.ok), b1 = badCut(z, okF), b2 = b1 && until(() => { const b = badCut(z, okF); return b && setKey(b.F) !== setKey(b1.F) ? b : null; }, null, 40); if(!b2) return null; const F = csF(z, z.T[0]), w = b => { const f = b.F.find(x => !x.ok); return `One of those pieces ${noW(f)}.`; };
  return CH(hdA(level, "c2", othD("c2"), { cat:"cs-cut", key:"pickc", gph:true, start:"cu", land:"an", sig:"pc" + JSON.stringify(z.P), q:"You want to know a formula for every piece. Which cut will you choose?", why:() => `That one makes ${nmL(F)}, and you can read the lengths that you need.` }), [[miniP(z, z.T[0], `Cut into ${nmL(F)}`)]].concat([b1, b2].map(b => [miniP(z, [b.cut], `Cut into ${nmL(b.F)}`), w(b)])));
}
/* ---------- three sums that work, and one that doesn’t ---------- */
function csOdd(level){
  const b = pick(ELS), [W, H, w, h] = b, z = elZ(b), F = csF(z, z.T[0]), G = csF(z, z.T[1]), A = W * H - w * h, bb = bbP(z.P), X = bb[2] - bb[0], Y = bb[3] - bb[1], [a, c] = X === W && near(Y, H) ? [w, h] : [h, w], bad = pick(wrSum(F, z.P).filter(q => !/^\(|\) ×/.test(plainT(q[0]))).concat([[SQE(`${nLen(X)} × ${nLen(Y)} + ${a} × ${c}`), "", W * H + w * h]]));
  return CH(hdA(level, "s2", othD("s2"), { cat:"cs-same", key:"odd", start:"px", land:"sm", sig:"od" + JSON.stringify(z.P), q:"Three of these sums give the area of this shape. Which one <b>doesn’t</b>?", pic:csPic(z, { H:210, aria:"An L shape with its lengths" }), why:() => `The other three all come to ${A}\u00a0cm²: two ways to join pieces, and the whole box with a piece taken away. This one comes to ${nLen(bad[2])}.` }), [[bad[0]], [sumH(F), "That one works. It is one way to join two pieces."], [sumH(G), "That one works. It is another way to join two pieces."], [SQE(`${nLen(X)} × ${nLen(Y)} − ${a} × ${c}`), "That one works. It is the box, with the missing corner taken away."]], 4);
}
/* ---------- a wall with a door and a window ---------- */
function csWall(level){
  const b = pick([[8, 4, 3, [1, 2], [3, 2], 1], [10, 4, 2, [2, 2], [3, 1], 1], [9, 3, 4, [1, 2], [4, 1], 1], [12, 5, 4, [2, 3], [3, 2], 2], [6, 4, 3, [1, 2], [2, 1], 1], [14, 5, 4, [3, 3], [5, 2], 1]]), [W, h, r, d, w, up] = b, wall = W * h + W * r / 2, ho = d[0] * d[1] + w[0] * w[1], A = wall - ho, x1 = W - w[0] - 1, dr = [[1, 0], [1 + d[0], 0], [1 + d[0], d[1]], [1, d[1]]], wn = [[x1, up], [x1 + w[0], up], [x1 + w[0], up + w[1]], [x1, up + w[1]]];
  return NUMQ(hdA(level, "gw", othD("gw"), { cat:"cs-take", key:"wall", calc:false, start:"fr", land:"mo", sig:"wa" + b.flat().join(), q:`The front of a house is being painted, but not the door or the window. The door is ${d[0]}\u00a0m by ${d[1]}\u00a0m. The window is ${w[0]}\u00a0m by ${w[1]}\u00a0m, and it is ${up}\u00a0m above the ground. How much is there to paint?`, pic:CMP({ it:[{ P:frP([W, h, r]), f:"g" }, { P:dr, f:"w" }, { P:wn, f:"w" }], ln:[{ p:[0, 0], q:[W, 0], w:U1(W, "m"), n:[0, -1], sw:0 }, { p:[0, 0], q:[0, h], w:U1(h, "m"), n:[-1, 0], sw:0 }, { p:[W / 2, h], q:[W / 2, h + r], w:U1(r, "m"), d:true, c:"#c2410c", sw:2.4 }], W:390, H:215, aria:`The front of a house: a wall ${W} m by ${h} m with a triangle ${r} m high on top, a door and a window` }), why:() => `The whole front is ${SQE(`${W * h} + ${W * r / 2} = ${wall}`)}\u00a0m². The door and the window are ${SQE(`${d[0] * d[1]} + ${w[0] * w[1]} = ${ho}`)}\u00a0m², so there is ${SQE(`${wall} − ${ho} = ${A}`)}\u00a0m² to paint.` }), [AF(A, [[wall, "That is the whole front. The door and the window aren’t painted."], [wall + ho, "The door and the window aren’t painted, so take them away."], [W * h - ho, "Don’t forget the triangle at the top."], [W * h + W * r - ho, "The triangle is only half of its base × its height."], [ho, "That is the door and the window. They aren’t painted."], [wall - d[0] * d[1], "Take the window away as well."], [wall - w[0] * w[1], "Take the door away as well."]], "m")]);
}
/* ---------- an arrow on the road: [length, height, point, slope] ---------- */
const ARW = [[9, 6, 4, 5], [7, 8, 3, 5], [10, 6, 4, 5], [12, 8, 3, 5], [8, 10, 12, 13], [11, 6, 4, 5], [14, 16, 6, 10], [9, 12, 8, 10]];
const arrP = ([w, h, d]) => [[0, 0], [w, 0], [w + d, h / 2], [w, h], [0, h], [d, h / 2]];
function csArrow(level){
  const b = pick(ARW), [w, h, d, s] = b, P = arrP(b), A = w * h, pt = d * h / 2;
  return NUMQ(hdA(level, "m2", othD("m2"), { cat:"cs-move", key:"arrow", calc:false, start:"wp", stop:"mv", land:"ot", sig:"ar" + b.join(), q:"The point of this arrow is the same shape as the notch at its back. What is its area?", pic:CMP({ it:[{ P, f:"g" }], ln:[{ p:P[0], q:P[1], w:U1(w, "cm"), n:[0, -1], sw:0 }, { p:[0, 0], q:[0, h], w:U1(h, "cm"), dm:[-1, 0], sw:0 }, { p:P[1], q:P[2], w:U1(s, "cm"), n:outD(P, P[1], P[2]), sw:0 }, { p:[0, h], q:[w + d, h], w:U1(w + d, "cm"), dm:[0, 1], sw:0 }], W:400, H:230, rot:[0, 0, 180, 90], aria:`An arrow. Its long sides are ${w} cm, it is ${h} cm across, and ${w + d} cm from the back to the tip` }), why:() => `Slide the point into the notch, and it is a rectangle: ${SQE(`${w} × ${h} = ${A}`)}\u00a0cm². You don’t need the ${U1(s, "cm")} or the ${U1(w + d, "cm")}.` }), [AF(A, [[(w + d) * h, `The arrow doesn’t fill a rectangle that is ${U1(w + d, "cm")} long. Where could the point go?`], [A + pt, "The point fills the notch, so you don’t add it as well."], [A - pt, "The point fills the notch, so nothing is missing."], [w * s, `${U1(s, "cm")} is a sloping edge. How far is it across the arrow?`], [2 * A, "That is twice too much."]])]);
}
/* ---------- a rectangle and something that leans ---------- */
function csLean(level){
  const z = csV(pick([2, 3, 4, 5].map(i => HDE.CS.c2[i])).valueOf(), {}), C = z.T[0], F = csF(z, C), A = arT(F), W = wrSum(F, z.P); if(F.some(f => !f.ok)) return null;
  return NUMQ(hdA(level, "c2", othD("c2"), { cat:"cs-join", key:"lean", calc:false, start:"cu", land:"an", sig:"ln" + JSON.stringify(z.P), q:"What is the area of this shape?", pic:csPic(z, { cuts:C, aria:`A shape cut into ${nmL(F)}, with its lengths` }), why:() => `It is ${nmL(F)}: ${sumH(F)} = ${SQE(`${arS(F)} = ${nLen(A)}`)}\u00a0cm².` }), [AF(A, W.map(w => [r6(w[2]), w[1]]).concat([[F[0].A, "That is only the green piece."], [F[1].A, "That is only the purple piece."]]))]);
}
/* ---------- the length you don’t need ---------- */
function csUse(level){
  const b = pick(FRT.filter(q => q[2] !== q[3])), [W, h, r, s] = b, T = r6(h + r), P = frP(b), top = [W / 2, T], ar = half();
  if(ar){ const c = pick(ARW), [w, hh, d, sl] = c, Q = arrP(c); return CH(hdA(level, "m2", othD("m2"), { cat:"cs-use", key:"usea", row:true, start:"wp", land:"ot", sig:"ua" + c.join(), q:"Which two lengths do you need for the area of this arrow? Its point is the same shape as its notch.", pic:CMP({ it:[{ P:Q, f:"g" }], ln:[{ p:Q[0], q:Q[1], w:U1(w, "cm"), n:[0, -1], sw:0 }, { p:[0, 0], q:[0, hh], w:U1(hh, "cm"), dm:[-1, 0], sw:0 }, { p:Q[1], q:Q[2], w:U1(sl, "cm"), n:outD(Q, Q[1], Q[2]), sw:0 }, { p:[0, hh], q:[w + d, hh], w:U1(w + d, "cm"), dm:[0, 1], sw:0 }], W:400, H:215, aria:`An arrow with four lengths: ${w} cm, ${hh} cm, ${sl} cm and ${w + d} cm` }), why:() => `Slide the point into the notch. The rectangle is ${U1(w, "cm")} by ${U1(hh, "cm")}.` }), [[`${U1(w, "cm")} and ${U1(hh, "cm")}`], [`${U1(w + d, "cm")} and ${U1(hh, "cm")}`, "The arrow doesn’t fill a rectangle that long."], [`${U1(w, "cm")} and ${U1(sl, "cm")}`, "The sloping edge isn’t how far it is across the arrow."]]); }
  return CH(hdA(level, "gh", othD("gh"), { cat:"cs-use", key:"use", row:true, start:"pi", land:"sl", sig:"us" + b.join(), q:"You are painting the front of this shed. Which length <b>don’t</b> you need?", pic:CMP({ it:[{ P, f:"g" }], ln:[{ p:[0, 0], q:[W, 0], w:U1(W, "m"), n:[0, -1], sw:0 }, { p:[0, 0], q:[0, h], w:U1(h, "m"), n:[-1, 0], sw:0 }, { p:[W, 0], q:[W, T], w:U1(T, "m"), dm:[1, 0], sw:0 }, { p:[0, h], q:top, w:U1(s, "m"), n:outD(P, [0, h], top), sw:0 }], W:400, H:225, aria:`The front of a shed: ${W} m wide, a wall ${h} m high, ${T} m to the top, and a roof that slopes ${s} m` }), why:() => `The wall is ${nLen(W)} × ${h}. The triangle is ${SQE(`${nLen(T)} − ${h} = ${nLen(r)}`)}\u00a0m high. The ${U1(s, "m")} is the slope of the roof, and you would need it for lights along the edge.` }), [[U1(s, "m")], [U1(T, "m"), "You need it to find how high the triangle is."], [U1(h, "m"), "You need it for the wall, and to find how high the triangle is."]].concat(half() ? [] : []));
}

/* ---------- draw your own cuts ---------- */
const gridOf = P => { const b = bbP(P); return [Math.floor(b[0]) - 1, Math.floor(b[1]) - 1, Math.ceil(b[2]) + 1, Math.ceil(b[3]) + 1]; };
function csDraw(level){
  const z = csV(pick(HDE.CS.c3)), sol = z.T[0]; return CUQ(hdA(level, "c3", othD("c3"), { cat:"cs-draw", key:"draw", start:"cu", stop:"su", land:"an", q:"Draw cuts on this shape, until you know a formula for <b>every</b> piece. There is more than one good way.", why:(F, own) => `${own ? "Your pieces are" : "One way makes"} ${F.length > 3 ? `${wordN(F.length)} pieces` : nmL(F)}: ${sumH(F)} = ${nLen(arT(F))}\u00a0cm².` }), { P:z.P, gr:gridOf(z.P), sol, need:"all", max:5, words:"A shape on centimetre squares" });
}
function csFromS(level){
  const z = csV(pick(HDE.CS.s3.concat(HDE.CS.c3.slice(0, 4), HDE.CS.c1))), sol = pick(z.T), F = csF(z, sol); if(F.some(f => !f.ok)) return null;
  return CUQ(hdA(level, "s3", othD("s3"), { cat:"cs-draw", key:"froms", start:"d1", stop:"a1", land:"wh", q:`Someone works out the area with ${sumH(F)}. Draw their cut${sol.length > 1 ? "s" : ""}.`, why:() => `Each part of the sum is one piece: ${F.map(f => `${aP(f.nm)}, ${SQE(exU(f))}`).join("; ")}.` }), { P:z.P, gr:gridOf(z.P), sol, need:"sum", max:Math.max(2, sol.length), words:"A shape on centimetre squares" });
}
function csPad(level){
  const k = pick([1, 1, 2, .5]), un = k === 2 ? "cm" : pick(["cm", "m"]), z = csV(pick(HDE.CS.c2.concat(HDE.CS.c1)), { k, un }), F = csF(z, z.T[0]), A = arT(F), W = wrSum(F, z.P, un), b = bbP(z.P);
  return CUQ(hdA(level, "c2", othD("c2"), { cat:"cs-join", key:"pad", calc:true, keys:F.map(f => f.ex.replace(/½/g, "0.5").replace(/ × /g, "*").replace(/ /g, "")).join("+") + "=", start:"cu", stop:"su", land:"an", q:"What is the area of this shape? Cut it any way you like.", why:(L, own) => `${own ? "Your pieces are" : "One way is"} ${sumH(L)} = ${nLen(arT(L))}\u00a0${un}².` }), { P:z.P, segs:csLn(z), sn:k, un, sol:z.T[0], F:AF(A, W.map(w => [r6(w[2]), w[1]]).concat([[r6((b[2] - b[0]) * (b[3] - b[1])), "That is the whole box round the shape. It doesn’t fill the box."]]), un), words:"A shape with its lengths written on it" });
}
/* ---------- parking bays that lean: [how many, along the kerb, straight back, lean, slope] ---------- */
function csPark(level){
  const b = pick([[4, 3, 6, 2.5, 6.5], [5, 3, 6, 4.5, 7.5], [6, 3, 5.2, 3.9, 6.5], [3, 4, 6, 2.5, 6.5], [8, 3, 6, 4.5, 7.5], [7, 3, 4.8, 3.6, 6]]), [n, w, d, e, s] = b, one = r6(w * d), A = r6(n * one), m = Math.min(n, 5), bay = i => [[i * w, 0], [(i + 1) * w, 0], [(i + 1) * w + e, d], [i * w + e, d]], cost = half(), c = pick([8, 9, 12, 15]), last = bay(m - 1);
  return NUMQ(hdA(level, "gp", othD("gp"), { cat:"cs-job", key:"park" + cost, calc:true, keys:`${n}*${w}*${d}${cost ? `*${c}` : ""}=`, start:"on", land:"en", sig:"pk" + b.join() + cost, q:cost ? `${cap(wordN(n))} parking bays like these will be painted. The paint costs $${c} for each square metre. What will it cost?` : `A car park has ${wordN(n)} bays like these, side by side. How much ground do they cover?`, pic:CMP({ it:upTo(m).map(i => ({ P:bay(i), f:"d" })), ln:[{ p:[0, 0], q:[w, 0], w:U1(w, "m"), n:[0, -1], sw:0 }, { p:last[1], q:last[2], w:U1(s, "m"), n:outD(last, last[1], last[2]), sw:0 }, { p:[0, 0], q:[0, d], w:U1(d, "m"), sw:2.4, d:true, c:"#c2410c", n:[-1, 0] }], ra:[[[0, 0], [-1, 0], [0, 1]]], W:410, H:190, aria:`Parking bays that lean. Each one is ${w} m along the kerb and goes ${d} m straight back. The lines between them are ${s} m long` }), why:() => `Each bay is a parallelogram: ${SQE(`${w} × ${nLen(d)} = ${nLen(one)}`)}\u00a0m². ${cap(wordN(n))} of them are ${nLen(A)}\u00a0m²${cost ? `, and ${SQE(`${nLen(A)} × ${c} = ${nLen(r6(A * c))}`)}` : ""}. You don’t need the ${U1(s, "m")}.` }), [cost ? Fr_(r6(A * c), [[A, "That is the area, in m². What does it cost?"], [r6(one * c), "That is only one bay."], [r6(n * w * s * c), `The ${U1(s, "m")} line leans. The bay only goes ${U1(d, "m")} straight back.`], [n * c, "The cost is for each square metre, not for each bay."]], { unit:"dollars", al:"The cost" }) : AF(A, [[one, `That is one bay. There are ${wordN(n)}.`], [r6(n * w * s), `The ${U1(s, "m")} line leans. How far does the bay go straight back?`], [r6(A / 2), "A parallelogram doesn’t need the half."], [r6((n * w + e) * d), "That is the rectangle round all of them. The two ends aren’t part of the bays."]], "m")]);
}
/* ---------- a kite on a banner ---------- */
function csBanner(level){
  const b = pick([[4, 3, 2, 3], [5, 3, 4, 2], [6, 4, 3, 4], [3, 2, 2, 1], [5, 4, 3, 4], [2.4, 1.5, 1.2, 1], [3.5, 2, 1.6, 1.5]]), [W, H, x, y] = b, sq = r6(W * H), k = r6(x * y / 2), A = r6(sq - k), cx = W / 2, lo = (H - y) / 2, K = [[cx, lo], [cx + x / 2, lo + y * .62], [cx, lo + y], [cx - x / 2, lo + y * .62]];
  return NUMQ(hdA(level, "gk", othD("gk"), { cat:"cs-job", key:"banner", calc:true, keys:`${W}*${H}-0.5*${x}*${y}=`, start:"ka", land:"sh", sig:"bn" + b.join(), q:PW("A yellow kite is painted on a blue banner. How much blue can you see?", "A kite is painted on a banner. How much of the banner isn’t covered by the kite?"), pic:CMP({ it:[{ P:[[0, 0], [W, 0], [W, H], [0, H]], f:"d" }, { P:K, f:"c" }], ln:[{ p:[0, 0], q:[W, 0], w:U1(W, "m"), n:[0, -1], sw:0 }, { p:[0, 0], q:[0, H], w:U1(H, "m"), n:[-1, 0], sw:0 }, { p:K[3], q:K[1], w:U1(x, "m"), d:true, sw:2.2, c:"#1d4ed8", k0:.24 }, { p:K[0], q:K[2], w:U1(y, "m"), d:true, sw:2.2, c:"#c2410c", k0:.26 }], W:400, H:235, fs:16, aria:`A banner ${W} m by ${H} m, with a kite on it. The diagonals of the kite are ${x} m and ${y} m` }), why:() => `The banner is ${SQE(`${nLen(W)} × ${nLen(H)} = ${nLen(sq)}`)}, and the kite is ${SQE(`½ × ${nLen(x)} × ${nLen(y)} = ${nLen(k)}`)}. So there is ${SQE(`${nLen(sq)} − ${nLen(k)} = ${nLen(A)}`)}\u00a0m²${PW(" of blue", " that isn’t covered")}.` }), [AF(A, [[r6(sq - x * y), "The kite is only half of the box round it."], [r6(sq + k), "The kite covers part of the blue, so take it away."], [k, "That is the kite. How much blue is left?"], [sq, "That is the whole banner. The kite covers part of it."]], "m")]);
}
/* ---------- paths across a lawn: [long, wide, path, where, lean, other path, where] ---------- */
function csLawn(level){
  const b = pick([[20, 12, 2, 7, 4, 0, 0], [18, 10, 3, 5, 5, 0, 0], [16, 12, 2, 6, 4, 2, 5], [24, 14, 2, 9, 5, 2, 6], [20, 15, 3, 6, 4, 3, 5], [15, 10, 1, 6, 3, 1, 4], [30, 20, 2, 12, 6, 2, 9]]), [W, H, p, x, e, r, y] = b, two = r > 0, A = (W - p) * (H - r), path = [[x, 0], [x + p, 0], [x + p + e, H], [x + e, H]];
  return NUMQ(hdA(level, "m3", othD("m3"), { cat:"cs-move", key:"lawn" + two, calc:true, keys:`(${W}-${p})*(${H}-${r})=`, start:"mv", land:"ds", sig:"lw" + b.join(), q:`A lawn is ${W}\u00a0m by ${H}\u00a0m, with ${two ? "two paths" : "a path"} across it. How much lawn is there to mow?`, pic:CMP({ it:[{ P:[[0, 0], [W, 0], [W, H], [0, H]], f:"a" }, { P:path, f:"w" }].concat(two ? [{ P:[[0, y], [W, y], [W, y + r], [0, y + r]], f:"w" }] : []), ln:[{ p:[0, 0], q:[W, 0], w:U1(W, "m"), dm:[0, -1], off:34, sw:0 }, { p:[0, 0], q:[0, H], w:U1(H, "m"), dm:[-1, 0], off:two ? 46 : 18, sw:0 }, { p:[x, 0], q:[x + p, 0], w:U1(p, "m"), n:[0, -1], sw:0, c:"#92400e" }].concat(two ? [{ p:[0, y], q:[0, y + r], w:U1(r, "m"), n:[-1, 0], sw:0, c:"#92400e" }] : []), W:410, H:235, aria:`A lawn ${W} m by ${H} m. A path that leans crosses it, ${p} m wide along the edge${two ? `, and another path ${r} m wide goes straight across` : ""}` }), why:() => `Close up the ${two ? "paths" : "path"}, and the lawn is one rectangle: ${SQE(`${two ? `${W - p} × ${H - r}` : `${W - p} × ${H}`} = ${A}`)}\u00a0m². A path that leans takes just as much as a straight one.` }), [AF(A, [[W * H, `That is the lawn and the ${two ? "paths" : "path"} together.`], [W * H - p * H - (two ? W * r : 0), "The place where the paths cross has been taken away twice."], [W * H - p * H, "That takes away only one of the paths."], [W * H - W * r, "That takes away only one of the paths."], [p * H, "That is the path. How much lawn is there?"], [(W - 2 * p) * H, "The path is only that wide once. Close it up, and how long is the lawn?"]], "m")]);
}
/* ---------- what will it cost? ---------- */
function csCost(level){
  const [q, c, nm, unm] = pick([["Carpet for this room costs $40 for each square metre.", 40, "a room", "the carpet"], ["Tiles for this floor cost $65 for each square metre.", 65, "a floor", "the tiles"], ["Turf for this garden costs $12 for each square metre.", 12, "a garden", "the turf"], ["Concrete for this driveway costs $90 for each square metre.", 90, "a driveway", "the concrete"]]), b = pick([[7, 6, 3, 2], [8, 5, 3, 2], [6, 5, 2, 3], [9, 6, 4, 2], [8, 7, 5, 4], [10, 6, 6, 3]]), [W, H, w, h] = b, z = elZ(b, { un:"m" }), A = W * H - w * h, n = A * c;
  return NUMQ(hdA(level, "gk", othD("gk"), { cat:"cs-job", key:"cost", calc:true, keys:`(${W}*${H}-${w}*${h})*${c}=`, start:"ka", land:"co", sig:"co" + JSON.stringify(z.P) + c, q:`${q} What will ${unm} cost?`, pic:csPic(z, { H:225, aria:`The plan of ${nm}: an L shape with its lengths in metres` }), why:() => `The area is ${SQE(`${W} × ${H} − ${w} × ${h} = ${A}`)}\u00a0m², or join two pieces. Then ${SQE(`${A} × ${c} = ${nLen(n)}`)}.` }), [Fr_(n, [[A, "That is the area, in m². What does it cost?"], [W * H * c, "That is for the whole box. A corner of it is missing."], [2 * (W + H) * c, "That uses the distance round it. Cover the inside."], [(W * H + w * h) * c, "The corner is missing, so take it away."]], { unit:"dollars", al:"The cost" })]);
}
/* ---------- a missing length, from the area ---------- */
function csBack(level){
  if(level === "medium" && half()){ const [W, h, r] = pick([[8, 5, 4], [10, 4, 3], [12, 5, 3], [6, 4, 5], [9, 5, 4], [16, 6, 5]]), A = W * h + W * r / 2, P = frP([W, h, r]); return NUMQ(hdA(level, "gh", othD("gh"), { cat:"cs-back", key:"backf", calc:true, keys:`2*(${A}-${W}*${h})/${W}=`, start:"pi", land:"to", sig:"bf" + [W, h, r].join(), q:`This shape has an area of <b>${nLen(A)}\u00a0cm²</b>. How high is the triangle?`, pic:CMP({ it:[{ P:[[0, 0], [W, 0], [W, h], [0, h]], f:"a" }, { P:[[0, h], [W, h], [W / 2, h + r]], f:"b" }], ln:[{ p:[0, 0], q:[W, 0], w:U1(W, "cm"), n:[0, -1], sw:0 }, { p:[0, 0], q:[0, h], w:U1(h, "cm"), n:[-1, 0], sw:0 }, { p:[W / 2, h], q:[W / 2, h + r], w:"?", d:true, sw:2.4, c:"#db2777" }], W:390, H:225, aria:`A rectangle ${W} cm by ${h} cm with a triangle on top. The height of the triangle is missing` }), why:() => `The rectangle is ${W * h}\u00a0cm², so the triangle is ${SQE(`${nLen(A)} − ${W * h} = ${nLen(W * r / 2)}`)}\u00a0cm². ${SQE(`½ × ${W} × ? = ${nLen(W * r / 2)}`)}, so it is ${r}\u00a0cm.` }), [LGC(r, [[r / 2, "The triangle is half of its base × its height. Double its area first."], [h + r, "That is from the bottom to the very top. How high is the triangle?"], [W * r / 2, "That is the area of the triangle, in cm²."], [r6(A / W), "Take the rectangle away first."]], "cm", { al:"The height" })]); }
  const b = pick([[10, 7, 6, 4], [9, 8, 5, 5], [12, 7, 8, 4], [11, 9, 6, 5], [8, 9, 5, 6], [13, 8, 7, 5]]), [W, H, w, h] = b, z = csV({ P:EL_(b), lab:[0, 1, 4, 3], T:[] }), A = W * H - w * h, Lz = csLn(z).map((s, i) => i === 2 ? Object.assign({}, s, { w:"?", c:"#db2777", sw:5 }) : s), a = W - w;
  return NUMQ(hdA(level, "c1", othD("c1"), { cat:"cs-back", key:"backl", calc:true, keys:`(${A}-${W}*${H - h})/${h}=`, start:"cu", land:"to", sig:"bl" + JSON.stringify(z.P), q:`This shape has an area of <b>${A}\u00a0cm²</b>. How long is the ${PW("pink side", "thick side")}?`, pic:csPic(z, { ln:Lz, H:240, aria:"An L shape. Three lengths are written on it, and a side is missing" }), why:() => `The long piece is ${SQE(`${W} × ${H - h} = ${W * (H - h)}`)}\u00a0cm², so the other one is ${SQE(`${A} − ${W * (H - h)} = ${a * h}`)}\u00a0cm². It is ${h}\u00a0cm the other way, and ${SQE(`${a * h} ÷ ${h} = ${a}`)}.` }), [LGC(a, [[a * h, "That is the area of that piece, in cm²."], [w, "That is the rest of the long side. Which part is pink?"], [r6(A / h), "Take the long piece away first."], [W, "It is shorter than the long side."]], "cm", { al:"The pink side" })]);
}
/* ---------- decimals, a trapezium on a rectangle ---------- */
function csDec(level){
  const [W, h, t, r, u, nm] = pick([[2.4, 1.5, 1.6, .5, "m", "A sign"], [6, 2.5, 4, 1.2, "m", "The side of a boat"], [3.2, 2, 2, .8, "m", "A window"], [8, 4.5, 5, 2, "cm", "A badge"], [12, 7.5, 6, 4, "cm", "A label"], [4.5, 2, 2.5, 1.2, "m", "The end of a greenhouse"]]), x = (W - t) / 2, P = [[0, 0], [W, 0], [W, h], [x + t, h + r], [x, h + r], [0, h]], a1 = r6(W * h), a2 = r6((W + t) / 2 * r), A = r6(a1 + a2);
  return NUMQ(hdA(level, "c3", othD("c3"), { cat:"cs-join", key:"dec", calc:true, keys:`${W}*${h}+0.5*(${W}+${t})*${r}=`, start:"cu", stop:"su", land:"to", sig:"dc" + [W, h, t, r].join(), q:`${nm} is a rectangle with a trapezium on top. What is its area?`, pic:CMP({ it:[{ P:P.slice(0, 3).concat([P[5]]), f:"a" }, { P:P.slice(2), f:"b" }], ln:[{ p:P[0], q:P[1], w:U1(W, u), n:[0, -1], sw:0 }, { p:P[0], q:P[5], w:U1(h, u), n:[-1, 0], sw:0 }, { p:P[4], q:P[3], w:U1(t, u), n:[0, 1], sw:0 }, { p:[W, 0], q:[W, h + r], w:U1(r6(h + r), u), dm:[1, 0], sw:0 }], W:400, H:225, aria:`A rectangle ${W} by ${h} ${u}, with a trapezium on top. The top is ${t} ${u}, and the whole height is ${r6(h + r)} ${u}` }), why:() => `The trapezium is ${SQE(`${nLen(r6(h + r))} − ${nLen(h)} = ${nLen(r)}`)}\u00a0${u} high. ${SQE(`${nLen(W)} × ${nLen(h)} = ${nLen(a1)}`)} and ${SQE(`½ × (${nLen(W)} + ${nLen(t)}) × ${nLen(r)} = ${nLen(a2)}`)}. Together they are ${nLen(A)}\u00a0${u}².` }), [AF(A, [[r6(a1 + (W + t) * r), "Halve the two parallel sides together: that is the middle width."], [r6(a1 + (W + t) / 2 * (h + r)), `${U1(r6(h + r), u)} is the whole height. How high is the trapezium?`], [r6(W * (h + r)), "That is a rectangle all the way up. The top is narrower."], [a1, "That is only the rectangle."], [a2, "That is only the trapezium."]], u)]);
}

/* ---------- counted twice ---------- */
function csTwice(level){
  const Z = pick([[12, 4, 10, 3], [15, 5, 9, 4], [10, 3, 8, 2], [14, 4, 12, 5], [9, 2, 9, 3], [20, 6, 15, 5]]), [a, b, c, d] = Z, A = a * b + c * d - b * d;
  return NUMQ(hdA(level, "s4", othD("s4"), { cat:"cs-twice", key:"twice", calc:true, keys:`${a}*${b}+${c}*${d}-${b}*${d}=`, start:"tw", land:"ck", sig:"tw" + Z.join(), q:`Two strips of ribbon are glued down. They cross at a right angle. One is ${U1(a, "cm")} by ${U1(b, "cm")}, and the other one is ${U1(c, "cm")} by ${U1(d, "cm")}. How much of the page do they cover?`, why:() => `The strips are ${SQE(`${a * b} + ${c * d} = ${a * b + c * d}`)}\u00a0cm². But where they cross, ${SQE(`${b} × ${d} = ${b * d}`)}\u00a0cm² is counted twice, so take it away once: ${A}\u00a0cm².` }), [AF(A, [[a * b + c * d, "One part of the page is under both strips. It has been counted twice."], [a * b + c * d - 2 * b * d, "Take the part where they cross away only once. It is still covered."], [a * c, "They don’t cover the whole box round them."]])]);
}
/* ---------- a shape with no level side: one good cut, and its area ---------- */
function csSlant(level){
  const z = csV(pick(HDE.CS.c4)), F = csF(z, z.T[0]), A = arT(F), b = bbP(z.P), box = r6((b[2] - b[0]) * (b[3] - b[1]));
  return CUQ(hdA(level, "c4", othD("c4"), { cat:"cs-draw", key:"slant", calc:true, start:"cu", land:"al", q:"None of the sides of this shape is level or straight up. Draw <b>one</b> cut that makes two triangles you can measure. Then find the area.", why:L => `Cut along the squares, and count: ${sumH(L)} = ${nLen(arT(L))}\u00a0cm².` }), { P:z.P, gr:gridOf(z.P), sol:z.T[0], need:"all", max:1, F:AF(A, [[box, "That is the whole box round it."], [2 * A, "Each triangle is only half of its base × its height."], [F[0].A, "That is only one of the triangles."], [F[1].A, "That is only one of the triangles."]]), words:"A shape with four sides on centimetre squares. None of its sides is level" });
}
/* ---------- a block of land: a, b the parallel sides, h, the house, the driveway [along the street, back] ---------- */
function csLand(level){
  const Z = pick([[20, 30, 24, [10, 9], [4, 10], 13], [16, 24, 20, [9, 8], [3, 8], 10], [18, 28, 25, [9, 10], [4, 11], 12], [22, 30, 25, [12, 10], [3, 9], 10]]), [a, b, h, H, D, s] = Z, ld = (a + b) / 2 * h, hs = H[0] * H[1], dr = D[0] * D[1], A = ld - hs - dr, x = (b - a) / 2, hx = x + 3, hy = D[1], dx = hx + H[0] - D[0] + 3; void s;
  return NUMQ(hdA(level, "gl", othD("gl"), { cat:"cs-job", key:"land", calc:true, keys:`0.5*(${a}+${b})*${h}-${H[0]}*${H[1]}-${D[0]}*${D[1]}=`, start:"bk", land:"st", sig:"la" + Z.flat().join(), q:`A block of land has a house on it, ${U1(H[0], "m")} by ${U1(H[1], "m")}. The driveway leans: it is ${U1(D[0], "m")} wide along the street, and it goes ${U1(D[1], "m")} straight back to the house. The rest is grass. How much grass is there?`, pic:CMP({ it:[{ P:[[0, 0], [b, 0], [x + a, h], [x, h]], f:"a" }, { P:[[hx, hy], [hx + H[0], hy], [hx + H[0], hy + H[1]], [hx, hy + H[1]]], f:"w", t:"house" }, { P:[[dx, 0], [dx + D[0], 0], [dx + D[0] - 3, D[1]], [dx - 3, D[1]]], f:"w" }], ln:[{ p:[0, 0], q:[b, 0], w:U1(b, "m"), dm:[0, -1], off:14, sw:0 }, { p:[x, h], q:[x + a, h], w:U1(a, "m"), n:[0, 1], sw:0 }, { p:[b, 0], q:[b, h], w:U1(h, "m"), dm:[1, 0], sw:0 }], W:390, H:230, aria:`A block of land shaped like a trapezium. The front is ${b} m, the back is ${a} m, and it is ${h} m deep. It has a house and a driveway on it` }), why:() => `The block is ${SQE(`½ × (${a} + ${b}) × ${h} = ${ld}`)}, the house is ${hs}, and the driveway is a parallelogram: ${SQE(`${D[0]} × ${D[1]} = ${dr}`)}. So there is ${SQE(`${ld} − ${hs} − ${dr} = ${A}`)}\u00a0m² of grass.` }), [AF(A, [[ld, "That is the whole block. Take away the house and the driveway."], [ld - hs, "Take away the driveway as well."], [ld - dr, "Take away the house as well."], [2 * ld - hs - dr, "The front and the back together are twice the middle width of the block."], [ld - hs - dr / 2, "The driveway is a parallelogram, so it doesn’t need the half."], [b * h - hs - dr, "The block is narrower at the back."]], "m")]);
}
/* ---------- a path round a pool ---------- */
function csPool(level){
  const [L, W, b] = pick([[8, 4, 1], [10, 5, 2], [12, 6, 1], [7, 4, 2], [9, 3, 1], [15, 6, 2], [10, 4, 1.5]]), out = r6((L + 2 * b) * (W + 2 * b)), pl = L * W, A = r6(out - pl), pic = half();
  return NUMQ(hdA(level, "gb", othD("gb"), { cat:"cs-job", key:"pool", calc:true, keys:`(${L}+2*${b})*(${W}+2*${b})-${L}*${W}=`, start:"ou", land:"ct", sig:"po" + [L, W, b].join(), q:`A pool is ${U1(L, "m")} by ${U1(W, "m")}. A path goes all the way round it, and it is ${U1(b, "m")} wide. What is the area of the path?`, pic:pic ? CMP({ it:[{ P:[[-b, -b], [L + b, -b], [L + b, W + b], [-b, W + b]], f:"e" }, { P:[[0, 0], [L, 0], [L, W], [0, W]], f:"d" }], ln:[{ p:[0, W], q:[L, W], w:U1(L, "m"), n:[0, -1], sw:0 }, { p:[0, 0], q:[0, W], w:U1(W, "m"), n:[1, 0], sw:0 }, { p:[L, -b], q:[L + b, -b], w:U1(b, "m"), dm:[0, -1], off:12, sw:0, c:"#c2410c" }], W:380, H:215, aria:`A pool ${L} m by ${W} m with a path ${b} m wide round it` }) : "", why:() => `From outside to outside it is ${U1(r6(L + 2 * b), "m")} by ${U1(r6(W + 2 * b), "m")}, because there is path at both ends: ${SQE(`${nLen(out)} − ${pl} = ${nLen(A)}`)}\u00a0m².` }), [AF(A, [[r6((L + b) * (W + b) - pl), "There is path at both ends, so add its width twice each way."], [out, "That is the pool and the path together."], [pl, "That is the pool."], [r6(2 * (L + W) * b), "That misses the four corners."], [r6(2 * (L + 2 * b) * b + 2 * (W + 2 * b) * b), "That counts the four corners twice."]], "m")]);
}
/* ---------- only words ---------- */
function csWords(level){
  const Z = pick([
    { k:"gw", q:"A rectangle is 12\u00a0cm by 9\u00a0cm. A triangle is cut off at two of its corners. Each triangle has a right angle, and the two sides next to it are 4\u00a0cm and 3\u00a0cm. What area is left?", n:96, w:`${SQE("12 × 9 = 108")}. Each triangle is ${SQE("½ × 4 × 3 = 6")}, and there are two of them: ${SQE("108 − 12 = 96")}.`, L:[[102, "There are two triangles."], [84, "A triangle is only half of its base × its height."], [120, "The corners are gone, so take them away."], [108, "That is the whole rectangle."]] },
    { k:"gk", q:"A square has sides of 10\u00a0cm. A parallelogram is cut out of it, with a base of 6\u00a0cm and a height of 4\u00a0cm. Its sloping sides are 5\u00a0cm. What area is left?", n:76, w:`${SQE("10 × 10 = 100")}, and the parallelogram is ${SQE("6 × 4 = 24")}. You don’t need the 5\u00a0cm.`, L:[[70, "5\u00a0cm is the sloping side. Use the height."], [88, "A parallelogram doesn’t need the half."], [124, "The parallelogram is gone, so take it away."], [24, "That is the piece that is gone."]] },
    { k:"gk", q:"A card is 10\u00a0cm by 8\u00a0cm. A rhombus is printed in the middle of it, and its diagonals are 8\u00a0cm and 6\u00a0cm. How much of the card isn’t printed?", n:56, w:`The card is 80\u00a0cm², and the rhombus is ${SQE("½ × 8 × 6 = 24")}\u00a0cm².`, L:[[32, "The rhombus is only half of the box round its diagonals."], [104, "The rhombus covers part of the card, so take it away."], [24, "That is the rhombus. How much isn’t printed?"]] },
    { k:"c3", q:"A trapezium stands on top of a rectangle. The rectangle is 10\u00a0cm by 5\u00a0cm. The trapezium is 10\u00a0cm along the bottom, 6\u00a0cm along the top and 4\u00a0cm high. What is the area of the whole shape?", n:82, w:`The rectangle is 50, and the trapezium is ${SQE("½ × (10 + 6) × 4 = 32")}.`, L:[[114, "Halve the two parallel sides together: that is the middle width."], [90, "The trapezium is narrower at the top."], [32, "That is only the trapezium."], [50, "That is only the rectangle."]] },
    { k:"s4", q:"Two square cards have sides of 7\u00a0cm. They overlap, and the part that is in both of them is 3\u00a0cm by 2\u00a0cm. How much of the table do they cover?", n:92, w:`The cards are ${SQE("49 + 49 = 98")}\u00a0cm². The 6\u00a0cm² that is in both is counted twice, so take it away once.`, L:[[98, "The part that is in both cards has been counted twice."], [86, "Take the part that is in both away only once."], [6, "That is the part that is in both."]] },
    { k:"gh", q:"A flag is a rectangle, 9\u00a0cm by 6\u00a0cm, with a triangle cut out of its short side. The triangle goes 4\u00a0cm into the flag, and its base is the whole 6\u00a0cm side. What is the area of the flag?", n:42, w:`${SQE("9 × 6 = 54")}, and the triangle is ${SQE("½ × 6 × 4 = 12")}.`, L:[[30, "The triangle is only half of its base × its height."], [66, "The triangle is cut out, so take it away."], [36, "Which side of the rectangle is the base of the triangle?"], [12, "That is the piece that is gone."]] } ]);
  return NUMQ(hdA(level, Z.k, othD(Z.k), { cat:"cs-words", key:"words", calc:false, sig:"wd" + Z.n + Z.k, q:Z.q, why:() => `${Z.w} The answer is ${Z.n}\u00a0cm².` }), [AF(Z.n, Z.L)]);
}
/* ---------- make one ---------- */
function csMake(level){
  const [W, H, A, S0] = pick([[10, 8, 62, [6, 3]], [9, 7, 43, [5, 4]], [12, 6, 48, [6, 4]], [8, 8, 40, [6, 4]], [10, 6, 45, [5, 3]], [12, 8, 66, [6, 5]], [11, 7, 53, [6, 4]]]), pc = W * H - A;
  return MAKEQ(hdA(level, "s2", othD("s2"), { cat:"cs-make", key:"make", start:"px", land:"sm", sig:"mk" + W + H + A, q:`A rectangle is ${U1(W, "cm")} by ${U1(H, "cm")}. A smaller rectangle is cut from one corner, and now the area is <b>${A}\u00a0cm²</b>. Give two sides that the piece could have.`, why:() => `The piece has to be ${SQE(`${W * H} − ${A} = ${pc}`)}\u00a0cm². One answer is ${U1(S0[0], "cm")} by ${U1(S0[1], "cm")}.` }), [LGC(S0[0], [], "cm", { al:"One side of the piece" }), LGC(S0[1], [], "cm", { al:"The other side of the piece" })], "@0@ by @1@", ([p, q]) => { if(p <= 0 || q <= 0) return "A length has to be more than 0."; if(!near(p * q, pc)) return near(p * q, A) ? "That is what is left. How big is the piece that is gone?" : `That piece is ${nLen(r6(p * q))}\u00a0cm², so ${p * q < W * H ? `${nLen(r6(W * H - p * q))}\u00a0cm² would be left` : "it is too big to cut out"}.`; if(!(p < W && q < H || p < H && q < W)) return { nudge:`The area is right, but that piece doesn’t fit in a corner of a ${W} by ${H} rectangle. Try two other sides.` }; return true; }, S0);
}
/* ---------- a card turned about the middle of another ---------- */
function csQuarter(level){
  const s = pick([8, 12, 16, 20, 10]), q = s * s / 4, cov = 2 * s * s - q, bk = half(), t = 22, c = [s / 2, s / 2], R = a => onC([0, 0], 1, a), u = R(t), v = R(t + 90), B = [c, [c[0] + u[0] * s, c[1] + u[1] * s], [c[0] + (u[0] + v[0]) * s, c[1] + (u[1] + v[1]) * s], [c[0] + v[0] * s, c[1] + v[1] * s]];
  return NUMQ(hdA(level, "m4", othD("m4"), { cat:"cs-twice", key:"quart" + bk, calc:true, keys:bk ? `2*${s}*${s}-${s}*${s}/4=` : `${s}*${s}/4=`, start:"st", land:"an", sig:"qu" + s + bk, q:`Two square cards both have sides of ${U1(s, "cm")}. One corner of the clear card is at the centre of the ${PW("green", "shaded")} card. ${bk ? "How much of the table do the two cards cover?" : `How much of the ${PW("green", "shaded")} card is under the clear one?`}`, pic:CMP({ it:[{ P:[[0, 0], [s, 0], [s, s], [0, s]], f:PW("a", "b") }, { P:B, f:"n", sw:3 }], ln:[{ p:[0, 0], q:[s, 0], w:U1(s, "cm"), n:[0, -1], sw:0 }], W:330, H:235, aria:`Two square cards with sides of ${s} cm. The corner of one is at the centre of the other, and it is turned a little` }), why:() => `Turn the clear card straight, and it covers exactly a quarter of the ${PW("green", "shaded")} one. What it loses on one side, it gains on the other: ${SQE(`${s} × ${s} ÷ 4 = ${q}`)}\u00a0cm².${bk ? ` Both cards are ${2 * s * s}\u00a0cm², and that quarter is counted twice, so they cover ${cov}\u00a0cm².` : ""}` }), [AF(bk ? cov : q, bk ? [[2 * s * s, "Part of the table is under both cards. It has been counted twice."], [2 * s * s - 2 * q, "Take the part that is under both away only once."], [q, "That is the part that is under both cards."]] : [[s * s / 2, "Turn the clear card straight. How much of the green one does it cover then?"], [s * s, "That is the whole green card."], [s * s / 3, "Turn the clear card straight, and look again."]])]);
}
/* ---------- every sum that works ---------- */
function csSums(level){
  const b = pick(ELS.filter(q => q[2] !== q[0] - q[2] && q[3] !== q[1] - q[3])), [W, H, w, h] = b, z = csV({ P:EL_(b), lab:[0, 5, 3, 2], T:[] }), A = W * H - w * h, G = [[`${W} × ${H} − ${w} × ${h}`, "the box, with the corner taken away"], [`${W} × ${H - h} + ${W - w} × ${h}`, "two pieces, cut one way"], [`${W - w} × ${H} + ${w} × ${H - h}`, "two pieces, cut the other way"], [`${W - w} × ${H} + ${W} × ${H - h} − ${W - w} × ${H - h}`, "two long pieces, with the part that is in both taken away"]], B = [[`${W} × ${H - h} + ${W - w} × ${H}`, "The part that is in both pieces has been counted twice.", W * (H - h) + (W - w) * H], [`${W} × ${H} − ${W - w} × ${H - h}`, "The missing corner isn’t that big. Look at its sides again.", W * H - (W - w) * (H - h)], [`${W - w} × ${H} + ${w} × ${h}`, "The second piece isn’t that high. Look at where it stops.", (W - w) * H + w * h]].filter(q => !near(q[2], A));
  const L = shuffle(shuffle(G).slice(0, 2 + rnd(0, 1)).map(q => ({ h:SQE(q[0]), ok:true, z:q[1] }))); L.push(...shuffle(B).slice(0, 4 - L.length).map(q => ({ h:SQE(q[0]), ok:false, why:q[1] }))); const S = shuffle(L);
  return BDQ(hdA(level, "s4", othD("s4"), { cat:"cs-same", key:"sums", start:"tw", land:"ck", sig:"ss" + b.join() + S.map(q => plainT(q.h)).join(), q:"Choose <b>every</b> sum that gives the area of this shape.", pic:csPic(z, { H:200, aria:`An L shape. The whole box is ${W} cm by ${H} cm, and the missing corner is ${w} cm by ${h} cm` }), why:() => `It is ${A}\u00a0cm². ${S.filter(q => q.ok).map(q => `${q.h} is ${q.z}`).join("; ")}.` }), { mode:"many", L:S, cards:true });
}
/* ---------- always, sometimes or never? ---------- */
const CSASN = [
  ["You cut a shape into pieces. The areas of the pieces add up to the area of the shape.", "a", "Cutting doesn’t add anything, and it doesn’t throw anything away."],
  ["You cut a piece off a shape, and join it on somewhere else with no overlap. The area stays the same.", "a", "It is the same amount of paper."],
  ["A shape has a hole in it. Its area is less than the area inside its outside edge.", "a", "The hole is inside that edge, but it isn’t part of the shape."],
  ["Two people cut the same shape in different ways. They get the same area.", "a", "One shape has one area, however you see it."],
  ["A shape that is cut into three pieces has a bigger area than one that is cut into two.", "s", "The number of pieces tells you nothing about how big a shape is."],
  ["Two shapes fit exactly in the same box. They have the same area.", "s", "They can have, but one of them could have much more cut out of it."],
  ["You move a piece of a shape. The distance round it stays the same.", "s", "Its area stays the same, but its edge can get longer or shorter."],
  ["Taking a piece away from a box is quicker than joining pieces.", "s", "It depends on the shape, and on the lengths that you know."],
  ["Two rectangles cross. Adding their areas gives the area that they cover.", "n", "The part where they cross is counted twice, so the sum is too big."],
  ["Cutting a shape into more pieces makes its area bigger.", "n", "It is still the same shape."],
  ["A piece is cut out of a rectangle. What is left has the same area as the whole rectangle.", "n", "Some of it is gone, so there is less."] ];
const csAsn = () => asnQ({ cat:"cs-asn", key:"asn", q:"Is each one always true, sometimes true or never true?" }, CSASN, 4);
/* ---------- what went wrong? ---------- */
const CSM = {
  whole:() => { const b = pick(ELS), z = elZ(b), F = csF(z, z.T[0]), W = wrSum(F, z.P).find(q => /goes all the way (up|across)/.test(q[1])); if(!W) return null; const A = arT(F), num = plainT(W[1]).match(/The (\d+)/)[1]; return { pic:csPic(z, { cuts:z.T[0], H:195, aria:"An L shape cut into two rectangles, with its lengths" }), q:`“The area is ${W[0]} = ${nLen(W[2])}\u00a0cm².”`, w:`The ${num}\u00a0cm side is shared by the two pieces. The sum should be ${sumH(F)} = ${A}\u00a0cm².`, L:[[`They used the whole ${num}\u00a0cm for one piece`], ["They should have multiplied the two areas", "The pieces are joined, so their areas are added."], ["They should have cut it the other way", "Any cut works, if every length goes with its piece."]], o:hdA("sweet", "c1", othD("c1"), { start:"cu", land:"su" }) }; },
  mult:() => { const [a, b, c, d] = pick([[5, 3, 4, 2], [6, 2, 3, 3], [7, 2, 2, 4], [4, 4, 5, 2]]); return { q:`“My shape is made of two rectangles, ${a}\u00a0cm by ${b}\u00a0cm and ${c}\u00a0cm by ${d}\u00a0cm. So its area is ${SQE(`${a * b} × ${c * d} = ${a * b * c * d}`)}\u00a0cm².”`, w:`Put ${a * b} squares and ${c * d} squares together, and there are ${a * b + c * d}.`, L:[["The pieces are joined, so the areas should be added"], ["They should have added all the sides first", "Adding lengths gives a length, not an area."], ["You can’t find it without a picture", "You can. The two rectangles are all of it."]], o:hdA("sweet", "s1", othD("s1"), { start:"px", land:"ar" }) }; },
  add:() => { const b = pick(ELS), [W, H, w, h] = b, z = csV({ P:EL_(b), lab:[0, 5, 3, 2], T:[] }); return { pic:csPic(z, { H:200, aria:`An L shape. The box is ${W} cm by ${H} cm, and the missing corner is ${w} cm by ${h} cm` }), q:`“The area is ${SQE(`${W} × ${H} + ${w} × ${h} = ${W * H + w * h}`)}\u00a0cm².”`, w:`${SQE(`${W} × ${H}`)} is the whole box, and the ${w} by ${h} corner isn’t there. So take it away: ${W * H - w * h}\u00a0cm².`, L:[["The corner is missing, so it should be taken away"], [`The box isn’t ${W} by ${H}`, "It is, from edge to edge."], [`The missing corner isn’t ${w} by ${h}`, "It is. Look at the two sides next to it."]], o:hdA("mild", "s2", othD("s2"), { start:"px", land:"ar" }) }; },
  roof:() => { const b = pick(FRT.slice(0, 5)), [W, h, r] = b, T = h + r; return { pic:CMP({ it:[{ P:frP(b), f:"g" }], cl:[[[0, h], [W, h]]], ln:[{ p:[0, 0], q:[W, 0], w:U1(W, "m"), n:[0, -1], sw:0 }, { p:[0, 0], q:[0, h], w:U1(h, "m"), n:[-1, 0], sw:0 }, { p:[W, 0], q:[W, T], w:U1(T, "m"), dm:[1, 0], sw:0 }], W:360, H:185, aria:`The front of a shed: ${W} m wide, walls ${h} m high, and ${T} m to the very top` }), q:`“The front is ${SQE(`${W} × ${h} + ½ × ${W} × ${T} = ${W * h + W * T / 2}`)}\u00a0m².”`, w:`${U1(T, "m")} is from the ground to the very top. The triangle is only ${SQE(`${T} − ${h} = ${r}`)}\u00a0m high, so the front is ${W * h + W * r / 2}\u00a0m².`, L:[[`The triangle isn’t ${T}\u00a0m high`], ["The triangle doesn’t need the ½", "It does. It is half of its base × its height."], ["They should have taken the triangle away", "The triangle is part of the front, so it is added."]], o:hdA("mild", "gh", othD("gh"), { start:"pi", land:"hi" }) }; },
  cross:() => { const [W, H, p, r] = pick([[20, 15, 3, 2], [16, 12, 2, 2], [24, 14, 2, 3], [15, 10, 1, 2]]); return { q:`“A lawn is ${W}\u00a0m by ${H}\u00a0m. Two paths cross it, ${p}\u00a0m wide and ${r}\u00a0m wide. So the grass is ${SQE(`${W * H} − ${p * H} − ${W * r} = ${W * H - p * H - W * r}`)}\u00a0m².”`, w:`The ${p} by ${r} piece where they cross was taken away twice. The grass is ${SQE(`${W - p} × ${H - r} = ${(W - p) * (H - r)}`)}\u00a0m².`, L:[["The place where the paths cross was taken away twice"], ["The paths should have been added", "Nobody mows the paths."], ["They forgot the edges of the lawn", "The edges are part of the grass."]], o:hdA("medium", "m3", othD("m3"), { start:"mv", land:"ds" }) }; },
  bay:() => { const [w, d, s] = pick([[3, 6, 7.5], [3, 5.2, 6.5], [4, 6, 6.5]]), e = Math.sqrt(s * s - d * d), P = [[0, 0], [w, 0], [w + e, d], [e, d]]; return { pic:CMP({ it:[{ P, f:"d" }], ln:[{ p:P[0], q:P[1], w:U1(w, "m"), n:[0, -1], sw:0 }, { p:P[1], q:P[2], w:U1(s, "m"), n:outD(P, P[1], P[2]), sw:0 }, { p:[0, 0], q:[0, d], w:U1(d, "m"), d:true, sw:2.4, c:"#c2410c", n:[-1, 0] }], W:320, H:180, aria:`A parking bay that leans: ${w} m along the kerb, ${d} m straight back, and ${s} m along its line` }), q:`“The bay is ${SQE(`${w} × ${nLen(s)} = ${nLen(r6(w * s))}`)}\u00a0m².”`, w:`The ${U1(s, "m")} line leans. The bay goes ${U1(d, "m")} straight back, so it is ${SQE(`${w} × ${nLen(d)} = ${nLen(r6(w * d))}`)}\u00a0m².`, L:[[`${U1(s, "m")} isn’t the height`], ["They should have halved it", "A parallelogram doesn’t need the half."], ["They should have added the ends", "The ends aren’t part of the bay."]], o:hdA("medium", "gp", othD("gp"), { start:"on", land:"al" }) }; },
  pool:() => { const [L, W, b] = pick([[8, 4, 1], [10, 5, 2], [12, 6, 1], [9, 3, 2]]); return { q:`“A pool is ${L}\u00a0m by ${W}\u00a0m, and the path round it is ${b}\u00a0m wide. So from outside to outside it is ${L + b}\u00a0m by ${W + b}\u00a0m.”`, w:`There is path at both ends of the pool, so it is ${L + 2 * b}\u00a0m by ${W + 2 * b}\u00a0m.`, L:[["The path is at both ends, so its width is added twice"], ["The path shouldn’t be added", "From outside to outside means the pool and the path."], ["They should have multiplied by the width of the path", `Walk across: path, pool, path. That is ${b} + ${L} + ${b}.`]], o:hdA("medium", "gb", othD("gb"), { start:"ou", land:"pa" }) }; },
};
const csMis = misQ("cs-mis", CSM, { sweet:["whole", "mult"], mild:["add", "roof"], medium:["cross", "bay", "pool"], spicy:["cross", "pool"] });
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
     THE PAPER, AREA (tools/area-4-quiz/ws/acom.js): what the family's
     worksheet creators share. Pictures are in black: a base is thick, a
     height is dashed. TS draws a picture at its TRUE SIZE (1 cm is 10 mm on
     the paper), so that a ruler and a set square work; gridC is centimetre
     squares to draw on. oneA takes a question from the quizzes' makers and
     sets it out for a pencil.
     ===================================================================== */
  const INKX = "#111827", SCM = 10 / .172, TS = (svg, mx) => mmW(PCV(svg), .172, mx), PCV = h => String(h || "").replace(/<svg class="(shS|sqD)([^"]*)" viewBox="([^"]+)"[^>]*? role="img"/g, '<svg class="pcPic inkI $1$2" viewBox="$3" role="img"');
  SHP.paper = true; if(typeof SQS !== "undefined") SQS.paper = true;
  /* the screen's words, for a pencil */
  const XU = s => String(s || "").replace(/<b class="cB">blue<\/b>/g, "<b>thick</b>").replace(/<b class="cO">orange<\/b>/g, "<b>dashed</b>").replace(/\bblue side\b/g, "thick side").replace(/\bblue base\b/g, "thick base").replace(/Choose <b>every<\/b> (shape|drawing|cut|sum)/, "Put a ring round <b>every</b> $1").replace(/ Choose a unit, and a reason that goes with it\./, " Ring a unit, and tick a reason that goes with it.").replace(/ <span class="tipS">Choose any unit that you like\.<\/span>/, " Use any unit that you like.").replace(/ <span class="tipS">More than one answer can be right\.<\/span>/, " More than one answer can be right.").replace(/Choose the answer with the right reason\./, "Tick the answer with the right reason.");
  /* small pictures to ring */
  const RINGS = (L, key) => `<div class="ind smG">${L.map(z => `<span class="smC${key && z.ok ? " hitC" : ""}">${picS(PCV(z.h), .172, 40)}</span>`).join("")}</div>`;
  /* window.__WSQ, when a test makes it, is given every question, so the answers on the key can be checked */
  const paperA = f => l => { const it = f(l); if(!it) return it; it.q = XU(it.q); it.pic = it.pic ? PCV(it.pic).replace(/class="pairP"/, 'class="pairW"') : ""; const s = it.steps[0], w0 = s.why; s.why = () => XU(w0()); if(s.t === "cf") s.rows.forEach(r => { if(/<svg/.test(r.h)) r.h = String(r.h).replace(/<svg[\s\S]*?<\/svg>/g, m => picS(PCV(m), .172, 21)); }); if(window.__WSQ) window.__WSQ.push(it); return it; };
  const lookA = it => { const s = it.steps[0], o = {}; if(it.pic) o.fig = () => /pairW/.test(it.pic) ? `<div class="pairW">${it.pic.replace(/<\/?div[^>]*>/g, "").replace(/<svg[\s\S]*?<\/svg>/g, m => picS(m, .172, 36))}</div>` : picS(it.pic, .172, HALFW); if(s.mode === "many") o.steps = (L, key) => RINGS(s.L, key); if(s.t === "cf") o.full = true; return o; };
  /* one of the quizzes' questions, with its own picture. x: more for it */
/* no two alike: the same words with the same lengths are the same question, however the page is turned */
  const sayP = it => it.key + "|" + stripT(it.q) + "|" + (it.sig || "") + "|" + [...String(it.pic || "").matchAll(/aria-label="([^"]*)"/g)].map(m => m[1]).join("|") + (it.steps[0].L ? it.steps[0].L.map(z => z.z).sort().join() : "");
  const oneA = (L, k, x) => (level, i, o0, used) => {
    const F = L[level]; for(let t = 0; t < 400; t++){
      let it = null; try{ it = paperA(F[(nth0(used, k) + t) % F.length])(level); } catch(e){ it = null; } if(!it || t < 60 && F.length > 1 && used.has(k + "k:" + it.key)) continue;
      const id = k + sayP(it); if(used.has(id) || t < 200 && it.sig && used.has(k + "s:" + it.sig)) continue; used.add(id); if(it.sig) used.add(k + "s:" + it.sig); used.add(k + "k:" + it.key); used.add(k + "n" + nth0(used, k));
      const q = it.steps[0].t === "bd" ? drawnQ(id, { ask:it.q, why:it.steps[0].why(), fig:"" }) : fromQ(it, k); if(!q) continue; const m = Object.assign(lookA(it), typeof x === "function" ? x(it, level) : x || {}); return Object.assign(q, m, m.fig || it.pic ? {} : { fig:"" }, { sigK:id, src:it });
    }
    throw OUTQ;
  };
  const TA = (heads, rows, key, cls) => TQF(heads, rows, key, "pxT " + (cls || "")), GU = h => gK(h), abt = v => `about ${nLen(Math.round(v * 10) / 10)}`, uV = (v, u) => `${nU(v)}\u00a0${sqU(u)}`;
  const NIL = '<i class="nil"></i>', SUM_ = s => `<span class="nw eqn">${s}</span>`;
  /* centimetre squares, with what is drawn on them; KG is the key’s */
  const gridC = (n, m, inner) => { const s = SCM, W = n * s + 4, H = m * s + 4; let d = ""; for(let k = 0; k <= n; k++) d += `M${f1n(2 + k * s)} 2V${f1n(H - 2)}`; for(let k = 0; k <= m; k++) d += `M2 ${f1n(2 + k * s)}H${f1n(W - 2)}`; const at = p => `${f1n(2 + p[0] * s)},${f1n(2 + (m - p[1]) * s)}`; return `<svg class="pcPic inkI" viewBox="0 0 ${f1n(W)} ${f1n(H)}" role="img" aria-label="Centimetre squares, ${n} across and ${m} up"><path d="${d}" stroke="#9ca3af" stroke-width="1.6" fill="none"/>${(inner || []).map(z => z.pts ? `<polygon points="${z.pts.map(at).join(" ")}" fill="${z.f || "none"}" stroke="${z.c || INKX}" stroke-width="${z.w || 3}" stroke-linejoin="round"${z.d ? ` stroke-dasharray="${z.d}"` : ""}/>` : `<path d="M${at(z.p).replace(",", " ")}L${at(z.q).replace(",", " ")}" stroke="${z.c || INKX}" stroke-width="${z.w || 3}"${z.d ? ` stroke-dasharray="${z.d}"` : ""} stroke-linecap="${z.d ? "butt" : "round"}"/>`).join("")}</svg>`; };
  const bxQ = (x, y, w, h) => [[x, y], [x + w, y], [x + w, y + h], [x, y + h]], KG = (pts, f) => ({ pts, c:KOK, w:4, f:f || "rgba(21,128,61,.12)" });
  /* a line for an amount, with its unit; in the key, the amount */
  const ANU = (lab, v, u, key, c) => ANS(lab, `${nLen(v)}\u00a0${u}`, key, key ? "" : u).replace("frLn w", "frLn " + (c || "s"));

  /* =====================================================================
     KITES AND COMPOSITE SHAPES (tools/area-4-quiz/ws/kcs.js): the
     sections and their questions. Kites, rhombuses and trapeziums (A to
     H): half of its box, the same area in a different shape, areas, which
     lengths, which way, one to draw, a missing length. Shapes made of
     shapes (I to S): how did they see it, cuts to draw, the same shape cut
     two ways, a sum to draw the cut for, lengths that aren’t written, join,
     take away, move, jobs, backwards, counted twice. A, G, J, K, L, S and U
     are on centimetre squares at their TRUE SIZE. Any cut that works is
     right: the key shows one way.
     ===================================================================== */
  const { CS:HDCS } = HDE, cmL = v => NLab(v);
  const GN = 7, GM = 6, AK = v => `${nLen(v)}\u00a0cm²`, K0 = (n, m, inner) => () => TS(gridC(n, m, inner)), Lk = (p, q, o) => Object.assign({ p, q, c:KOK, w:4 }, o || {}), SHAPE = (P, f) => ({ pts:P, w:4, f:f || "rgba(17,24,39,.09)" }), CUTK = c => Lk(c[0], c[1], { d:"9 7", w:5 });
  /* pieces, their sum, and what they come to */
  const pcs = (P, C) => cutAll(P, C).map(p => fmP(p)), sumK = F => plusQ(F.map(exU)), eqK = F => `${sumK(F)} <wbr>${SUM_(`= ${nLen(arT(F))}`)}`, TWOL = (a, va, b, vb, key) => ANU(a, va, "cm²", key) + ANU(b, vb, "cm²", key);

  /* ---------- A: half of its box ---------- */
  const KTA = [[[6, 4, 2], [4, 6, 4], [6, 5, 3], [4, 5, 3], [6, 6, 4], [4, 4, 1]], [[6, 4, 2], [5, 4, 2], [3, 6, 4], [5, 6, 3], [6, 5, 1], [7, 4, 3], [3, 4, 2], [7, 6, 4]], [[6, 4, 2.5, 20], [5, 6, 4, -25], [7, 4, 2, 65], [4.5, 6, 4, 30], [6, 5, 3.5, -40], [5, 3, 1.5, 15]], [[6, 5, 2, 2], [7, 4, 1, 3], [6, 6, 4, 2], [5, 6, 1, 4], [7, 5, 3, 2], [6, 4, 1, 1]]];
  function wBoxK(level, i, o, used){
    const li = li_(level), z = uq(used, () => pick(KTA[li]), y => "A" + y);
    if(li === 2){ const [x, y, cy, r] = z, P = KIT(x, y, cy), b = { S:SCM, rot:r, mx:10, my:10, aria:"A kite at its true size" }; return PRQ("ka" + z, { cc:"wsTrue", ask:"Draw both diagonals, and measure them. What is the area of this kite?", fig:() => TS(SHP(P, b)), figKey:() => TS(SHP(P, Object.assign({}, b, { fs:22, dg:[cmL(x), cmL(y)] }))), steps:(L, key) => row(WD0("Diagonals:"), key ? GU(`${cmL(x)} and ${cmL(y)}`) : `<span class="nwf">${LNF("xs")}<span class="wd">and</span>${LNF("xs")}<span class="wd tl">cm</span></span>`) + ANU("Area:", x * y / 2, "cm²", key), why:`Your lengths may be 1\u00a0mm out. The kite is half of the box round its diagonals: ${SUM_(`½ × ${nLen(x)} × ${nLen(y)} = ${nLen(x * y / 2)}`)}.` }); }
    const P = li === 3 ? [[z[3], 0], [z[0], z[2]], [z[3], z[1]], [0, z[2]]] : KIT(z[0], z[1], z[2]), [x, y] = z, bx = [{ pts:bxQ(0, 0, x, y), c:KOK, w:4, d:"9 7" }], rh = li < 2 && near(z[2] * 2, y), nm = rh && x !== y ? "rhombus" : "kite";
    if(li === 3) return PRQ("ka" + z, { cc:"wsTrue", ask:"This isn’t a kite. Draw its diagonals, and the box round it. Is its area still half of the box? How do you know?", fig:K0(GN, GM, [SHAPE(P)]), figKey:K0(GN, GM, [SHAPE(P)].concat(bx, [Lk(P[0], P[2]), Lk(P[1], P[3])])), steps:(L, key) => (key ? "" : wls(2)) + ANU("Area:", x * y / 2, "cm²", key), why:`Yes. Its diagonals meet at a right angle, and they cut the box into four rectangles. The shape has half of each one: ${SUM_(`½ × ${x} × ${y} = ${nLen(x * y / 2)}`)}.` });
    return PRQ("ka" + z, { cc:"wsTrue", ask:`Draw a rectangle round this ${nm}, so that it touches all four corners of the ${nm}. How many squares are in each one?`, fig:K0(GN, GM, [SHAPE(P)]), figKey:K0(GN, GM, [SHAPE(P)].concat(bx)), steps:(L, key) => TWOL("The rectangle:", x * y, `The ${nm}:`, x * y / 2, key) + (li && !key ? `<div class="ind wt0">Why is it half?</div>` + wls(1) : ""), why:`The corners of the rectangle turn in and cover the ${nm}. So the ${nm} is half of it: ${SUM_(`½ × ${x} × ${y} = ${nLen(x * y / 2)}`)}.` });
  }
  /* ---------- B: the same area, a different shape · C: kites and rhombuses · D: trapeziums ---------- */
  const wSameK = oneA({ sweet:[ktRect], mild:[ktRect], medium:[ktShrink, asR(ktRect, "mild")], spicy:[asR(ktShrink, "medium"), asR(ktSame, "medium")] }, "B");
  const wAreaK = oneA({ sweet:[ktBox, ktArea], mild:[ktArea], medium:[ktArea], spicy:[ktCut, ktSquare, ktPast] }, "C"), wTrapK = oneA({ sweet:[ktTurn, ktTrap], mild:[ktTrap, ktMid], medium:[ktTrap, asR(ktMid, "mild")], spicy:[asR(ktTrap, "medium"), ktBed] }, "D");
  /* ---------- E: which lengths? · F: which way? ---------- */
  const wLensK = oneA({ sweet:[ktDiag], mild:[ktPick], medium:[ktPick], spicy:[ktPick] }, "E"), wWayK = oneA({ sweet:[ktSort], mild:[ktSort, ktFor], medium:[asR(ktSort, "mild"), asR(ktFor, "mild")], spicy:[asR(ktFor, "mild"), asR(ktSort, "mild")] }, "F");
  /* ---------- G: draw one with this area ---------- */
  function wDrawK(level, i, o, used){
    const li = li_(level), Z = [
      [["k", 6, "kite", [4, 3, 2]], ["k", 12, "kite", [6, 4, 3]], ["k", 8, "kite", [4, 4, 3]], ["k", 10, "kite", [4, 5, 4]], ["k", 15, "kite", [6, 5, 4]]],
      [["k", 8, "rhombus", [4, 4, 2]], ["k", 12, "rhombus", [6, 4, 2]], ["z", 15, "trapezium", [4, 6, 3, 1]], ["z", 12, "trapezium", [2, 6, 3, 1]], ["k", 9, "kite", [6, 3, 1]], ["z", 10, "trapezium", [3, 7, 2, 1]]],
      [["z", 14, "trapezium that has a right angle", [3, 4, 4, 0]], ["z", 16, "trapezium that has a right angle", [3, 5, 4, 0]], ["z", 15, "trapezium that has a right angle", [4, 6, 3, 0]], ["k", 10.5, "kite", [7, 3, 1]], ["k", 7.5, "kite", [5, 3, 1]]],
      [["2", 12, "kite and a trapezium", [6, 4, 3], [3, 5, 3]], ["2", 9, "kite and a trapezium", [6, 3, 2], [2, 4, 3]], ["2", 8, "kite and a trapezium", [4, 4, 3], [3, 5, 2]], ["2", 6, "kite and a trapezium", [4, 3, 2], [2, 4, 2]]]][li];
    const [t, A, nm, v, w] = uq(used, () => pick(Z), z => "G" + z[1] + z[2]), n = li === 3 ? 15 : GN, sol = t === "k" ? [KG(KIT(...v))] : t === "z" ? [KG(TRZ(...v))] : [KG(KIT(...v)), KG(TRZ(...w, 1).map(p => [p[0] + 8, p[1]]))];
    return PRQ("gd" + A + nm, { full:li === 3, cc:"wsTrue" + (li === 3 ? " wsWide" : ""), ask:`Draw a ${nm}${li === 3 ? " that each have" : / that has /.test(nm) ? " and" : " with"} an area of ${AK(A)}.${li === 0 ? " Think about its box first." : ""}`, fig:K0(n, GM), figKey:K0(n, GM, sol), steps:() => NIL, why:t === "k" ? `One way is shown: ${SUM_(`½ × ${v[0]} × ${v[1]} = ${nLen(A)}`)}. Any ${nm} is right if its two diagonals multiply to ${nLen(2 * A)}.` : t === "z" ? `One way is shown: ${SUM_(`½ × (${v[0]} + ${v[1]}) × ${v[2]} = ${nLen(A)}`)}. Its middle width × its height has to be ${nLen(A)}.` : `One way is shown: ${SUM_(`½ × ${v[0]} × ${v[1]}`)} and ${SUM_(`½ × (${w[0]} + ${w[1]}) × ${w[2]}`)} are both ${nLen(A)}.` });
  }
  /* ---------- H: a length is missing ---------- */
  const wMissK = oneA({ sweet:[asR(ktMissD, "medium")], mild:[asR(ktMissD, "medium"), asR(ktTop, "medium")], medium:[ktMissD, ktTop, ktSame, ktBoth], spicy:[ktMissD, ktTop, ktBoth] }, "H");

  /* ---------- I: how did they see it? ---------- */
  const wSeeK = oneA({ sweet:[csSum, csName, csWork], mild:[asR(csSum, "mild"), asR(csWork, "mild"), csName], medium:[asR(csWork, "mild"), asR(csSum, "mild")], spicy:[csSums, asR(csWork, "mild")] }, "I", it => it.key === "work" ? { full:true } : it.key === "sums" ? { full:true, steps:(L, key) => `<div class="ptAns ind ring rgR"><span class="rgC">${it.steps[0].L.map(z => `<span class="cw${key && z.ok ? " hitC" : ""}">${z.h}</span>`).join("")}</span></div>` } : {});
  /* ---------- shapes that fit on the squares, and cuts that work ---------- */
  const SQK = [
    [ // rectangles only
      [[[0, 0], [6, 0], [6, 2], [3, 2], [3, 5], [0, 5]], [[[0, 2], [3, 2]]], [[[3, 0], [3, 2]]]], [[[0, 0], [7, 0], [7, 3], [5, 3], [5, 6], [0, 6]], [[[0, 3], [5, 3]]], [[[5, 0], [5, 3]]]], [[[2, 0], [4, 0], [4, 4], [6, 4], [6, 6], [0, 6], [0, 4], [2, 4]], [[[2, 4], [4, 4]]], [[[2, 4], [2, 6]], [[4, 4], [4, 6]]]], [[[0, 0], [6, 0], [6, 5], [4, 5], [4, 2], [2, 2], [2, 5], [0, 5]], [[[2, 0], [2, 2]], [[4, 0], [4, 2]]], [[[0, 2], [2, 2]], [[4, 2], [6, 2]]]], [[[0, 0], [7, 0], [7, 2], [5, 2], [5, 4], [2, 4], [2, 2], [0, 2]], [[[2, 2], [5, 2]]], [[[2, 0], [2, 2]], [[5, 0], [5, 2]]]], [[[0, 0], [5, 0], [5, 6], [3, 6], [3, 4], [0, 4]], [[[3, 4], [5, 4]]], [[[3, 0], [3, 4]]]]],
    [ // a triangle, a trapezium or a parallelogram as well
      [[[0, 0], [6, 0], [6, 3], [3, 6], [0, 3]], [[[0, 3], [6, 3]]], [[[3, 0], [3, 6]]]], [[[0, 0], [4, 0], [7, 2], [4, 4], [0, 4]], [[[4, 0], [4, 4]]], [[[0, 2], [7, 2]]]], [[[0, 0], [6, 0], [6, 3], [4, 6], [0, 6]], [[[0, 3], [6, 3]]], [[[4, 0], [4, 6]]]], [[[1, 0], [5, 0], [6, 3], [6, 5], [0, 5], [0, 3]], [[[0, 3], [6, 3]]], [[[1, 0], [1, 5]], [[5, 0], [5, 5]]]], [[[0, 0], [5, 0], [7, 3], [7, 6], [2, 6], [2, 3]], [[[2, 3], [7, 3]]], [[[2, 0], [2, 3]], [[5, 0], [5, 6]]]], [[[0, 0], [7, 0], [5, 3], [5, 5], [2, 5], [2, 3]], [[[2, 3], [5, 3]]], [[[2, 0], [2, 3]], [[5, 0], [5, 3]]]]],
    [ // it takes some thinking
      [[[0, 3], [3, 0], [7, 3], [7, 6], [3, 6]], [[[3, 0], [3, 6]]], [[[0, 3], [7, 3]]]], [[[0, 2], [2, 0], [5, 0], [7, 2], [5, 6], [2, 6]], [[[0, 2], [7, 2]]], [[[2, 0], [2, 6]], [[5, 0], [5, 6]]]], [[[0, 0], [4, 1], [7, 0], [7, 5], [0, 5]], [[[4, 1], [4, 5]]], null], [[[0, 1], [4, 0], [4, 2], [7, 2], [4, 6], [0, 5]], [[[4, 2], [4, 6]]], null], [[[0, 0], [5, 0], [7, 4], [5, 6], [0, 4]], [[[0, 4], [7, 4]]], [[[5, 0], [5, 6]]]], [[[3, 0], [6, 3], [6, 6], [0, 6], [0, 3]], [[[0, 3], [6, 3]]], [[[3, 0], [3, 6]]]]],
    [ // no side is level or straight up
      [[[0, 2], [4, 0], [7, 2], [3, 6]], [[[0, 2], [7, 2]]], null], [[[1, 0], [6, 2], [1, 6], [0, 3]], [[[1, 0], [1, 6]]], null], [[[2, 0], [7, 3], [4, 6], [0, 3]], [[[0, 3], [7, 3]]], null], [[[3, 0], [7, 1], [3, 5], [0, 4]], [[[3, 0], [3, 5]]], null], [[[0, 1], [5, 0], [7, 5], [5, 6]], [[[5, 0], [5, 6]]], null], [[[1, 0], [6, 4], [3, 6], [0, 4]], [[[0, 4], [6, 4]]], null]]];
  /* one of these, turned over one of four ways. A shape comes back in another section only when there are no new ones left */
  function shpU(used, T, k, f){
    const z = (() => { for(let t = 0; t < 600; t++){ const q = pick(T), s = JSON.stringify(q[0]); if(used.has(k + s) || t < 400 && used.has("SQ" + s)) continue; used.add(k + s); used.add("SQ" + s); return q; } throw OUTQ; })(), b = bbP(z[0]), fx = half(), fy = half(), m = p => [fx ? b[2] - p[0] : p[0], fy ? b[3] - p[1] : p[1]], P = z[0].map(m); if(f) f(m);
    return [fx !== fy ? P.reverse() : P].concat(z.slice(1).map(C => C && C.map(c => c.map(m))));
  }
  /* ---------- J: draw your cuts ---------- */
  function wCutK(level, i, o, used){
    const li = li_(level), [P, C] = shpU(used, SQK[li], "J"), F = pcs(P, C);
    return PRQ("ct" + JSON.stringify(P), { cc:"wsTrue", ask:["Cut this shape into rectangles. Draw your cuts with a ruler. Then write a sum for its area.", "Cut this shape into pieces that you know a formula for. Draw your cuts, and write a sum.", "Draw cuts until you know a formula for <b>every</b> piece. Then find the area.", "None of the sides of this shape is level or straight up. Draw <b>one</b> cut that makes two triangles you can measure."][li], fig:K0(GN, GM, [SHAPE(P)]), figKey:K0(GN, GM, [SHAPE(P)].concat(C.map(CUTK))),
      steps:(L, key) => key ? ANS("One way:", eqK(F), key) : (li < 2 ? `<div class="ind wt0">My sum:</div>` : "") + wls(1) + ANU("Area:", 0, "cm²", key), why:`Any cut that works is right, and the area is always ${AK(arT(F))}.` });
  }
  /* ---------- K: cut it two ways ---------- */
  function wTwoK(level, i, o, used){
    const li = li_(level), T = li < 2 ? SQK[li] : li === 2 ? SQK[2].filter(z => z[2]) : SQK[0].concat(SQK[1].slice(2, 4)), [P, C, D] = shpU(used, T, "K"), F = pcs(P, C), G = D && pcs(P, D), away = li === 3, b = bbP(P), X = r6(b[2] - b[0]), Y = r6(b[3] - b[1]), A = arT(F);
    const two = (a, c) => `<div class="twoG">${[a, c].map((z, j) => `<span>${TS(gridC(GN, GM, z))}<i>${j ? "Another way" : "One way"}</i></span>`).join("")}</div>`, bx = { pts:bxQ(b[0], b[1], X, Y), c:KOK, w:4, d:"9 7" };
    return PRQ("k2" + JSON.stringify(P), { full:true, cc:"wsWide wsTwo", ask:away ? "Find the area in two ways. In the first picture, cut the shape and join the pieces. In the second one, draw the box round it and take away what is missing." : "Here is the same shape twice. Cut it in two different ways. Write a sum for each one.", fig:() => two([SHAPE(P)], [SHAPE(P)]), figKey:() => two([SHAPE(P)].concat(C.map(CUTK)), [SHAPE(P)].concat(away ? [bx] : D.map(CUTK))),
      steps:(L, key) => PLK("One way:", eqK(F), key) + PLK(away ? "Taking away:" : "Another way:", (away ? `${SUM_(`${X} × ${Y}`)} <wbr>${SUM_(`− ${nLen(r6(X * Y - A))}`)} <wbr>${SUM_(`= ${nLen(A)}`)}` : eqK(G)), key) + (away || key ? "" : `<div class="ind wt0">What do you notice about the two areas? Why does that have to happen?</div>` + wls(1)), why:away ? `The box is ${SUM_(`${X} × ${Y} = ${nLen(X * Y)}`)}, and ${AK(X * Y - A)} of it is missing. Both ways have to give ${AK(A)}.` : `Both are ${AK(A)}. It is one shape, so it has one area, however you cut it.` });
  }
  /* ---------- L: here is the sum. Draw the cut ---------- */
  const AWK = [[[[0, 0], [7, 0], [7, 3], [4, 3], [4, 5], [0, 5]], "7 × 5 − 3 × 2", [4, 3, 3, 2]], [[[0, 0], [6, 0], [6, 6], [4, 6], [4, 3], [2, 3], [2, 6], [0, 6]], "6 × 6 − 2 × 3", [2, 3, 2, 3]], [[[0, 0], [7, 0], [7, 4], [5, 4], [5, 6], [0, 6]], "7 × 6 − 2 × 2", [5, 4, 2, 2]], [[[1, 0], [7, 0], [7, 5], [1, 5], [1, 3], [3, 3], [3, 2], [1, 2]], "6 × 5 − 2 × 1", [1, 2, 2, 1]], [[[0, 2], [2, 2], [2, 0], [6, 0], [6, 6], [0, 6]], "6 × 6 − 2 × 2", [0, 0, 2, 2]]];
  function wSumK(level, i, o, used){
    const li = li_(level); if(li === 3 && i % 2 === 0){ const [P, s, w] = uq(used, () => pick(AWK), z => "L" + z[1]), W = bxQ(...w); return PRQ("lw" + s, { cc:"wsTrue", ask:`Someone works out the area of this shape with ${SUM_(s)}. Draw what they saw.`, fig:K0(GN, GM, [SHAPE(P)]), figKey:K0(GN, GM, [SHAPE(P), { pts:W, c:KOK, w:4, d:"9 7", f:"rgba(21,128,61,.12)" }]), steps:() => NIL, why:`They saw a box, ${SUM_(s.split(" − ")[0])}, with a piece missing: ${SUM_(s.split(" − ")[1])}.` }); }
    const T = li === 0 ? SQK[0] : li === 1 ? SQK[1] : SQK[2].concat(SQK[1].slice(3)), z0 = shpU(used, T, "L"), P = z0[0], C = half() && z0[2] ? z0[2] : z0[1], F = pcs(P, C);
    return PRQ("ls" + JSON.stringify([P, C]), { cc:"wsTrue", ask:`Someone works out the area of this shape with ${sumK(F)}. Draw their cut${C.length > 1 ? "s" : ""}.`, fig:K0(GN, GM, [SHAPE(P)]), figKey:K0(GN, GM, [SHAPE(P)].concat(C.map(CUTK))), steps:() => NIL, why:`Each part of the sum is one piece: ${F.map(f => `${aP(f.nm)}, ${SUM_(exU(f))}`).join("; ")}.` });
  }
  /* ---------- M: lengths that aren’t written ---------- */
  const STR = [[3, 4, 2], [4, 3, 2], [3, 5, 3], [5, 2, 2], [4, 5, 3], [3, 6, 4]];   // steps, how long each one is, how high
  function wLenK(level, i, o, used){
    const li = li_(level); if(li < 2) return wLenQ(level, i, o, used);
    if(li === 3 && i % 2 === 0){ const [n, a, b] = uq(used, () => pick(STR), z => "M" + z), W = n * a, H = n * b, P = [[0, 0], [W, 0]]; for(let k = 0; k < n; k++) P.push([W - k * a, (k + 1) * b], [W - (k + 1) * a, (k + 1) * b]); const Q = P.filter((p, k) => !(p[0] === 0 && p[1] === H && k < P.length - 1 && P[k + 1][0] === 0)), A = a * b * n * (n + 1) / 2; return PRQ("st" + [n, a, b], { ask:`These stairs have ${wordN(n)} steps, all the same size. How long and how high is each step? What is the area of the side of the stairs?`, fig:() => picS(PCV(CMP({ it:[{ P:Q, f:"g" }], ln:[{ p:[0, 0], q:[W, 0], w:U1(W * 10, "cm"), n:[0, -1], sw:0 }, { p:[0, 0], q:[0, H], w:U1(H * 10, "cm"), n:[-1, 0], sw:0 }], W:330, H:190, aria:`Stairs with ${n} steps. They are ${W * 10} cm along the bottom and ${H * 10} cm high` })), .172, HALFW), steps:(L, key) => row(WD0("Each step:"), key ? GU(`${U1(a * 10, "cm")} long and ${U1(b * 10, "cm")} high`) : `<span class="nwf">${LNF("xs")}<span class="wd">by</span>${LNF("xs")}<span class="wd tl">cm</span></span>`) + (key ? "" : wls(1)) + ANU("Area:", A * 100, "cm²", key, "m"), why:`${SUM_(`${W * 10} ÷ ${n} = ${a * 10}`)} and ${SUM_(`${H * 10} ÷ ${n} = ${b * 10}`)}. There are ${n * (n + 1) / 2} rectangles that are ${a * 10} by ${b * 10}: ${upTo(n).map(k => k + 1).join(" + ")} in the rows.` }); }
    const b = uq(used, () => pick(ELS), z => "M" + z), [W, H, w, h] = b, Z = csV({ P:EL_(b), lab:[0, 1, 4, 5, 3, 2], T:[] }), z = Object.assign({}, Z, { S:Z.S.slice(0, 4) }), A = W * H - w * h;
    return PRQ("ml" + b, { ask:"Write the two lengths that are missing on the picture. Then find the area.", fig:() => picS(PCV(csPic(z, { H:230, aria:"An L shape. Four of its six lengths are written on it" })), .172, HALFW), figKey:() => picS(PCV(csPic(Z, { H:230, aria:"The same L shape, with all six lengths" })), .172, HALFW), steps:(L, key) => row(WD0("The missing lengths:"), key ? GU(`${cmL(w)} and ${cmL(h)}`) : `<span class="nwf">${LNF("xs")}<span class="wd">and</span>${LNF("xs")}<span class="wd tl">cm</span></span>`) + (key ? "" : wls(1)) + ANU("Area:", A, "cm²", key), why:`Look along the same direction: ${SUM_(`${W} − ${W - w} = ${w}`)} and ${SUM_(`${H} − ${H - h} = ${h}`)}. Then ${SUM_(`${W} × ${H} − ${w} × ${h} = ${A}`)}.` });
  }
  const wLenQ = oneA({ sweet:[csLen], mild:[csLen], medium:[csLen], spicy:[csLen] }, "M");
  /* ---------- N: join the pieces ---------- */
  function csPadP(level){ const k = pick(level === "medium" ? [1, 1, .5] : [1, 2, .5]), un = k === 2 ? "cm" : pick(["cm", "m"]), z = csV(pick(HDCS.c2.concat(level === "medium" ? HDCS.c1 : [])), { k, un }), F = csF(z, z.T[0]), A = arT(F); if(F.some(f => !f.ok)) return null; return NUMQ(hdA(level, "c2", othD("c2"), { cat:"cs-join", key:"pad", sig:"pp" + JSON.stringify(z.P), q:"What is the area of this shape? Draw a cut on it first.", pic:csPic(z, { aria:"A shape with its lengths written on it" }), why:() => `One way is ${sumH(F)} = ${nLen(A)}\u00a0${un}².` }), [AF(A, [], un)]); }
  const wJoinK = oneA({ sweet:[csArea, csFront], mild:[csFront, csLean], medium:[csDec, csPadP], spicy:[csWords, csPadP] }, "N");
  /* ---------- O: take a piece away ---------- */
  function wAwayK(level, i, o, used){
    if(li_(level)) return wAwayQ(level, i, o, used);
    const [P, s, w] = uq(used, () => pick(AWK), z => "O" + z[1]), b = bbP(P), X = b[2] - b[0], Y = b[3] - b[1], c = w[2] * w[3], W = { pts:bxQ(b[0], b[1], X, Y), c:KOK, w:4, d:"9 7" }; return PRQ("ow" + s, { cc:"wsTrue", ask:"Draw the rectangle that this shape was cut from. How many squares were in it, and how many are missing?", fig:K0(GN, GM, [SHAPE(P)]), figKey:K0(GN, GM, [SHAPE(P), W]), steps:(L, key) => TWOL("The rectangle:", X * Y, "The missing piece:", c, key) + ANU("What is left:", X * Y - c, "cm²", key), why:`${SUM_(s)} is ${SUM_(`${X * Y} − ${c} = ${X * Y - c}`)}.` });
  }
  const wAwayQ = oneA({ sweet:[csTake], mild:[csTake, csWall], medium:[csBanner, csWall, csTake], spicy:[csLand, csBanner] }, "O");
  /* ---------- P: move a piece ---------- */
  const wMoveK = oneA({ sweet:[csMove], mild:[csArrow, asR(csMove, "mild"), csUse], medium:[csLawn, csArrow], spicy:[csLawn, csArrow] }, "P");
  /* ---------- Q: jobs ---------- */
  const JBK = [
    ["A garden bed is made of two rectangles, 4\u00a0m by 2\u00a0m and 3\u00a0m by 2\u00a0m. One bag of mulch covers 2\u00a0m². How many bags fill the bed?", "7 bags", `${SUM_("8 + 6 = 14")}\u00a0m², and ${SUM_("14 ÷ 2 = 7")}.`],
    ["An L-shaped mat is cut into a 60\u00a0cm by 50\u00a0cm piece and a 40\u00a0cm by 20\u00a0cm piece. What is the area of the mat?", "3800\u00a0cm²", `${SUM_("3000 + 800 = 3800")}.`],
    ["A kite needs two sticks, 60\u00a0cm and 40\u00a0cm long, for its diagonals. How much paper covers the kite?", "1200\u00a0cm²", `${SUM_("½ × 60 × 40 = 1200")}.`],
    ["A path is a parallelogram, 2\u00a0m along the kerb and 5\u00a0m straight across. Beside it is a square with sides of 2\u00a0m. How much concrete is that altogether, in m²?", "14\u00a0m²", `${SUM_("2 × 5 = 10")} and ${SUM_("2 × 2 = 4")}.`],
    ["The end of a barn is a rectangle, 8\u00a0m by 3\u00a0m, with a triangle on top that is 2\u00a0m high. One tin of paint covers 16\u00a0m². How many tins do you need?", "2 tins", `${SUM_("24 + 8 = 32")}\u00a0m², and ${SUM_("32 ÷ 16 = 2")}.`],
    ["A stage is a trapezium. It is 6\u00a0m along the front, 10\u00a0m along the back and 4\u00a0m deep. How many square metres of carpet cover it?", "32\u00a0m²", `Its middle width is 8\u00a0m, and ${SUM_("8 × 4 = 32")}.`],
    ["A flag is 90\u00a0cm by 60\u00a0cm. A rhombus with diagonals of 30\u00a0cm and 40\u00a0cm is printed on it. How much of the flag isn’t printed?", "4800\u00a0cm²", `${SUM_("5400 − 600 = 4800")}.`],
    ["A noticeboard is 120\u00a0cm by 80\u00a0cm. Two posters, each 40\u00a0cm by 30\u00a0cm, are pinned on it with no overlap. How much of the board can you still see?", "7200\u00a0cm²", `${SUM_("9600 − 2400 = 7200")}.`]];
  const wJobQ_ = oneA({ sweet:[csFront], mild:[csWall], medium:[csPark, csCost], spicy:[csPool, ktBed, csCost] }, "Q");
  function wJobK(level, i, o, used){ const li = li_(level); if(li > 1) return wJobQ_(level, i, o, used); const z = uq(used, () => pick(li ? JBK.slice(2) : JBK.slice(0, 6)), y => "Q" + y[0]); return PRQ("jk" + z[0], { ask:z[0], steps:(L, key) => (key ? "" : `<div class="drawBox sb ind" style="height:calc(20mm * var(--fs))"></div>` + wls(1)) + ANS("Answer:", z[1], key), why:z[2] }); }
  /* ---------- R: work backwards ---------- */
  function wBackK(level, i, o, used){
    const li = li_(level); if(li > 1) return wBackQ(level, i, o, used);
    const z = uq(used, () => { const q = csV(pick(HDCS.c1.filter(y => y.T.some(C => C.length === 1)))), C = pick(q.T.filter(y => y.length === 1)); return { q, C }; }, y => "R" + pcs(y.q.P, y.C).map(f => f.L.join()).join("|")), F = pcs(z.q.P, z.C), A = arT(F), [fa, fb] = F, side = fb.L[0], hid = fb.L[1];
    if(li === 0) return PRQ("rb" + JSON.stringify([z.q.P, z.C]), { ask:`This whole shape has an area of ${AK(A)}. Piece\u00a0A is ${AK(fa.A)}. What is the area of piece\u00a0B?`, fig:() => picS(PCV(csPic(z.q, { cuts:z.C, let_:true, ln:[], H:170, W:300, aria:"A shape cut into two pieces, A and B" })), .172, HALFW), steps:(L, key) => (key ? "" : wls(1)) + ANU("Piece B:", fb.A, "cm²", key), why:`${SUM_(`${A} − ${fa.A} = ${fb.A}`)}.` });
    return PRQ("rb" + JSON.stringify([z.q.P, z.C]), { ask:`This whole shape has an area of ${AK(A)}. Piece\u00a0A is ${AK(fa.A)}. Piece\u00a0B is ${cmL(side)} along one side. How long is its other side?`, fig:() => picS(PCV(csPic(z.q, { cuts:z.C, let_:true, ln:[], H:170, W:300, aria:"A shape cut into two pieces, A and B" })), .172, HALFW), steps:(L, key) => (key ? "" : wls(2)) + ANU("Its other side:", hid, "cm", key), why:`Piece B is ${SUM_(`${A} − ${fa.A} = ${fb.A}`)}\u00a0cm², and ${SUM_(`${fb.A} ÷ ${side} = ${hid}`)}.` });
  }
  const wBackQ = oneA({ sweet:[csBack], mild:[csBack], medium:[csBack], spicy:[csBack, asR(csBack, "medium")] }, "R");
  /* ---------- S: counted twice ---------- */
  const CRS = [[[0, 2, 7, 2], [2, 0, 2, 6]], [[0, 1, 6, 3], [3, 0, 2, 5]], [[0, 3, 7, 1], [4, 0, 2, 6]], [[1, 2, 6, 2], [2, 0, 3, 5]], [[0, 0, 5, 3], [3, 1, 4, 4]], [[0, 1, 4, 5], [2, 0, 5, 3]], [[0, 2, 5, 4], [3, 0, 4, 4]]];
  function wOverK(level, i, o, used){
    const li = li_(level); if(li > 1) return wOverQ(level, i, o, used);
    const [a, b] = uq(used, () => pick(li ? CRS.slice(3) : CRS.slice(0, 5)), z => "S" + z), x0 = Math.max(a[0], b[0]), y0 = Math.max(a[1], b[1]), x1 = Math.min(a[0] + a[2], b[0] + b[2]), y1 = Math.min(a[1] + a[3], b[1] + b[3]), v = (x1 - x0) * (y1 - y0), sa = a[2] * a[3], sb = b[2] * b[3], G = [{ pts:bxQ(...a), w:4, f:"rgba(17,24,39,.08)" }, { pts:bxQ(...b), w:4, f:"rgba(17,24,39,.08)" }];
    return PRQ("ov" + a + b, { cc:"wsTrue", ask:"Two rectangles overlap. How many squares are in each one? How many squares do they cover together?", fig:K0(GN, GM, G), figKey:K0(GN, GM, G.concat([KG(bxQ(x0, y0, x1 - x0, y1 - y0), "rgba(21,128,61,.28)")])), steps:(L, key) => row(WD0("The rectangles:"), key ? GU(`${AK(sa)} and ${AK(sb)}`) : `<span class="nwf">${LNF("xs")}<span class="wd">and</span>${LNF("xs")}<span class="wd tl">cm²</span></span>`) + TWOL("In both of them:", v, "Covered:", sa + sb - v, key), why:`${SUM_(`${sa} + ${sb} = ${sa + sb}`)} counts the overlap twice, so take it away once: ${SUM_(`${sa + sb} − ${v} = ${sa + sb - v}`)}.` });
  }
  const wOverQ = oneA({ sweet:[csTwice], mild:[csTwice], medium:[asR(csTwice, "spicy")], spicy:[csTwice, csQuarter] }, "S");

  /* ---------- T: spot the mistake · U: make one to fit ---------- */
  const wMisK = oneA({ sweet:[ktMis, csMis], mild:[ktMis, csMis], medium:[ktMis, csMis], spicy:[ktMis, csMis, ktAsn, csAsn] }, "T", { full:true });
  const MKG = [[[10, [[0, 0], [4, 0], [4, 2], [2, 2], [2, 3], [0, 3]]], [12, [[0, 0], [4, 0], [4, 2], [2, 2], [2, 4], [0, 4]]], [14, [[0, 0], [5, 0], [5, 2], [2, 2], [2, 4], [0, 4]]], [16, [[0, 0], [5, 0], [5, 2], [3, 2], [3, 4], [0, 4]]], [18, [[0, 0], [6, 0], [6, 2], [3, 2], [3, 4], [0, 4]]]], [[12, [[0, 0], [4, 0], [4, 2], [2, 4], [0, 2]]], [20, [[0, 0], [4, 0], [4, 4], [2, 6], [0, 4]]], [21, [[0, 0], [6, 0], [6, 2], [3, 5], [0, 2]]], [16, [[0, 0], [4, 0], [4, 3], [2, 5], [0, 3]]]]];
  function wMakeK(level, i, o, used){
    const li = li_(level); if(li > 1) return wMakeQ(level, i, o, used);
    const [A, P] = uq(used, () => pick(MKG[li].slice()), z => "U" + z[0]), h = P[2][1], F = pcs(P, li ? [[[0, h], [P[1][0], h]]] : [[[0, h], [P[3][0], h]]]);
    return PRQ("mk" + li + A, { cc:"wsTrue", ask:li ? `Draw a shape made of a rectangle and a triangle, with an area of ${AK(A)}. Show where they join.` : `Draw a shape made of two rectangles, with an area of ${AK(A)}. It can’t be a rectangle itself. Show where they join.`, fig:K0(GN, GM), figKey:K0(GN, GM, [KG(P), CUTK(li ? [[0, h], [P[1][0], h]] : [[0, h], [P[3][0], h]])]), steps:(L, key) => ANS("My sum:", key ? `one way: ${eqK(F)}` : "", key), why:"" });
  }
  const wMakeQ = oneA({ sweet:[csMake], mild:[csMake], medium:[asR(csMake, "spicy"), asR(ktMake, "spicy")], spicy:[ktMake, csMake] }, "U", it => { const s = it.steps[0], k = it.key; return { steps:(L, key) => (key ? "" : wls(2)) + (k === "makek" ? row(WD0("Diagonals:"), key ? GU(`one way: ${cmL(s.solV[0])} and ${cmL(s.solV[1])}`) : `<span class="nwf">${LNF("s")}<span class="wd">and</span>${LNF("s")}</span>`) : k === "make" ? row(WD0("The piece:"), key ? GU(`one way: ${cmL(s.solV[0])} by ${cmL(s.solV[1])}`) : `<span class="nwf">${LNF("s")}<span class="wd">by</span>${LNF("s")}</span>`) : row(WD0("Top and bottom:"), key ? GU(`one way: ${cmL(s.solV[0])} and ${cmL(s.solV[1])}`) : `<span class="nwf">${LNF("s")}<span class="wd">and</span>${LNF("s")}</span>`)), why:XU(s.why()) }; });
  /* ---------- V: fluency ---------- */
  function wFluK(level, i, o, used){
    const li = li_(level), S = uq(used, () => { const L = []; let t = 0; while(L.length < 8 && t++ < 160){ const k = L.length % 2 ? "z" : pick(["kite", "rhombus"]), m = li < 2 ? 1 : .5, a = r6(rnd(2, li < 2 ? 10 : 24) * m), b = r6(rnd(3, li < 2 ? 12 : 30) * m), h = rnd(2, li < 2 ? 6 : 12); if(k === "z" ? a >= b || (li < 2 && (a + b) % 2) || !isInt((a + b) * h) : a === b || li < 2 && a * b % 2 || !isInt(a * b)) continue; if(L.some(y => y[0] === k && y[1] === a && y[2] === b)) continue; L.push([k, a, b, h]); } return L.length === 8 ? L : null; }, z => "V" + JSON.stringify(z));
    return PRQ("fu" + JSON.stringify(S), { full:true, cc:"wsFlu", ask:"What is the area of each shape?", steps:(L, key) => PARTS(S.map(([k, a, b, h]) => k === "z" ? [`Trapezium: ${nLen(a)} and ${cmL(b)}, height ${cmL(h)}`, AK((a + b) / 2 * h), "m"] : [`${cap(k)}: diagonals ${nLen(a)} and ${cmL(b)}`, AK(a * b / 2), "m"]), key, true), why:"A kite or a rhombus is half of the box round its diagonals. A trapezium is its middle width × its height." });
  }

  /* ---------- the page ---------- */
  const TYPES = [
    T_("A", "#7c3aed", "#f5f3ff", 2, "Half of its box", "Kites on centimetre squares, with a rectangle to draw round them.", "a 6 by 4 box: 24 cm², so the kite is 12 cm²", "What would you see if you folded the corners in?", SAFE(wBoxK), { max:6 }),
    T_("B", "#0f766e", "#f0fdfa", 2, "The same area, a different shape", "Rectangles that match, and a top that shrinks.", "a kite 8 by 6 is a 4 by 6 rectangle", "Where could the pieces go?", SAFE(wSameK), { max:8 }),
    T_("C", "#1d4ed8", "#eff6ff", 2, "Kites and rhombuses", "Areas from the two diagonals.", "½ × 8 × 6 = 24", "Think about the box round it.", SAFE(wAreaK), { max:10 }),
    T_("D", "#be185d", "#fdf2f8", 2, "Trapeziums", "The width halfway up, and the area.", "halfway between 4 and 10 is 7", "How wide is it in the middle?", SAFE(wTrapK), { max:10 }),
    T_("E", "#0369a1", "#f0f9ff", 2, "Which lengths do you need?", "From Mild, there are lengths that you don’t need.", "the diagonals, and not the sides", "Which lengths belong to the box?", SAFE(wLensK), { max:8 }),
    T_("F", "#b45309", "#fffbeb", 1, "Which way will you use?", "Half of a rectangle, or all of it? And what is the other length for?", "½ × 8 × 6, or 8 × 6", "Does it fill the rectangle, or half of it?", SAFE(wWayK), { max:6 }),
    T_("G", "#15803d", "#f0fdf4", 2, "Draw one with this area", "Kites, rhombuses and trapeziums on centimetre squares.", "a kite with an area of 12 cm²", "Start with its box, or its middle width.", SAFE(wDrawK), { max:4 }),
    T_("H", "#9a3412", "#fff7ed", 2, "A length is missing", "The area is given. Find a diagonal, a top or a height.", "½ × 6 × ? = 12", "How big is the whole box?", SAFE(wMissK), { max:10 }),
    T_("I", "#4338ca", "#eef2ff", 1, "How did they see it?", "Match a sum with a cut, name the pieces, and find every cut that works.", "5 × 2 + 4 × 6", "Each part of the sum is one piece.", SAFE(wSeeK), { max:8 }),
    T_("J", "#6d28d9", "#faf5ff", 2, "Draw your cuts", "Shapes on centimetre squares. Any cut that works is right.", "a cut that makes two rectangles", "Do you know a formula for every piece?", SAFE(wCutK), { max:6 }),
    T_("K", "#0e7490", "#ecfeff", 1, "Cut it two ways", "The same shape twice, with a different cut in each.", "two cuts, two sums, one area", "Can you see it another way?", SAFE(wTwoK), { max:3 }),
    T_("L", "#1e40af", "#eff6ff", 2, "Here is the sum. Draw the cut", "Work out what somebody saw.", "6 × 3 + ½ × 6 × 3", "Find a piece for each part of the sum.", SAFE(wSumK), { max:6 }),
    T_("M", "#a16207", "#fefce8", 2, "Lengths that aren’t written", "Find them from the lengths that are.", "10 − 4 = 6", "Look along the same direction.", SAFE(wLenK), { max:8 }),
    T_("N", "#166534", "#f0fdf4", 2, "Join the pieces", "Areas of shapes made of rectangles, triangles, trapeziums and parallelograms.", "wall + roof", "What can you see in it?", SAFE(wJoinK), { max:10 }),
    T_("O", "#b91c1c", "#fef2f2", 2, "Take a piece away", "Missing corners, doors, windows and a kite on a banner.", "11 × 7 − 3 × 4", "What was it cut from?", SAFE(wAwayK), { max:8 }),
    T_("P", "#7c2d12", "#fff7ed", 2, "Move a piece", "A bump that fills a gap, arrows, and paths across a lawn.", "slide the point into the notch", "Where could that piece go?", SAFE(wMoveK), { max:8 }),
    T_("Q", "#a16207", "#fefce8", 2, "Jobs", "Mulch, paint, carpet, parking bays and a path round a pool.", "36 m² at $12 for each square metre", "What is the area for?", SAFE(wJobK), { max:8 }),
    T_("R", "#86198f", "#fdf4ff", 2, "Work backwards", "The area is given. Find a piece, or a length.", "69 − 54 = 15, so it is 5 cm", "Which part do you know?", SAFE(wBackK), { max:8 }),
    T_("S", "#0f766e", "#f0fdfa", 2, "Counted twice", "Rectangles, ribbons and cards that overlap.", "add them, then take the overlap away once", "Which part did you count two times?", SAFE(wOverK), { max:6 }),
    T_("T", "#b91c1c", "#fef2f2", 1, "Spot the mistake", "Somebody’s reasoning to put right. At Spicy: always, sometimes or never.", "“The roof is 7 m high”", "What went wrong?", SAFE(wMisK), { max:8 }),
    T_("U", "#334155", "#f8fafc", 2, "Make one to fit", "Shapes and lengths to choose, with more than one answer.", "two rectangles that make 14 cm²", "Start with what it has to have.", SAFE(wMakeK), { max:5 }),
    T_("V", "#475569", "#f8fafc", 1, "Fluency: areas", "Eight kites, rhombuses and trapeziums.", "½ × 8 × 5 = 20", "Quick ones.", SAFE(wFluK), { max:6, off:true, tag:"extra", tagCls:"extra" })
  ];
  function example(o){
    OPTS = o; const S = "ABCDEFGHIJKLMNOPQRSTU".split("").filter(onT); if(!S.length) return ""; const u = S.some(k => "ABCDEFGH".includes(k)), h = S.some(k => "IJKLMNOPQRS".includes(k));
    const E1 = exS(picS(PCV(SHP(KIT(9, 6, 4), { W:230, H:150, dg:["9\u00a0cm", "6\u00a0cm"], aria:"A kite with diagonals of 9 cm and 6 cm" })), .15, 40), "what is the area of this kite?", [["Its box", SUM_("9 × 6 = 54"), "as wide and as tall as the diagonals"], ["The kite", SUM_("½ × 54 = 27"), "the corners of the box fold in and cover it"], ["The area", "27\u00a0cm²", "the sides don’t matter"]]);
    const E2 = exS(picS(PCV(CMP({ it:[{ P:[[0, 0], [8, 0], [8, 3], [0, 3]], f:"a", t:"A" }, { P:[[0, 3], [8, 3], [4, 6]], f:"b", t:"B" }], cl:[[[0, 3], [8, 3]]], ln:[{ p:[0, 0], q:[8, 0], w:"8\u00a0cm", n:[0, -1], sw:0 }, { p:[0, 0], q:[0, 3], w:"3\u00a0cm", n:[-1, 0], sw:0 }, { p:[8, 0], q:[8, 6], w:"6\u00a0cm", dm:[1, 0], sw:0 }], W:270, H:165, aria:"A rectangle with a triangle on top, cut into two pieces" })), .15, 46), "what is the area of this shape?", [["Cut it", "a rectangle and a triangle", "you know a formula for both"], ["A", SUM_("8 × 3 = 24"), ""], ["B", SUM_("½ × 8 × 3 = 12"), "it is 6 − 3 = 3\u00a0cm high"], ["Join them", SUM_("24 + 12 = 36"), "36\u00a0cm²"]]);
    return u && h ? `<div class="ex2">${E1}${E2}</div>` : u ? E1 : E2;
  }
  startPage({ title:"Kites and Composite Shapes", paper:"Kites and Composite Shapes", code:() => "Stage 4 · MA4‑ARE‑C‑01",
    types:TYPES, levels:LV_(["shapes on squares, cuts that make rectangles, and only the lengths that you need", "triangles and trapeziums as pieces, a length that you don’t need, and pieces taken away", "cuts that take some thinking, costs, and working backwards", "shapes with no level side, parts counted twice, and “explain it”"]), example,
    yourTurn:ytR([["AC", "Draw any kite. Cut it out, and cut out its box. How can you cover the kite with the corners that are left over?"], ["BD", "Fold a paper trapezium in half, so that its top meets its bottom. What does the fold show you?"], ["EF", "Write down every length on one of these shapes. Which of them did you use? What are the others for?"], ["GH", "How many different kites can you draw with an area of 12\u00a0cm²? How do you know when to stop?"], ["IJKL", "Draw a shape for a friend to cut. Can they find a way that you didn’t?"], ["M", "What is the smallest number of lengths that you need for an L shape?"], ["NO", "Find a wall, a door or a window. Sketch it, and mark only the lengths that you need for its area."], ["P", "Draw a shape that turns into a rectangle when you move one piece."], ["Q", "What at home is priced by the square metre? Who works out how much to buy?"], ["RS", "Draw two shapes that overlap. How would you explain to somebody why you can’t just add them?"], ["T", "Write a mistake that somebody could make here. What would you say to them?"]], ["Which question made you think the most? Why?", "Write a question like one of these for a friend, and its answer."]),
    api:{ gridC, SHP, CMP, SQK, AWK, CRS, MKG, pcs, cutAll } });
