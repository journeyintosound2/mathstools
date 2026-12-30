  /* =====================================================================
     UNITS AND HEIGHTS: THE WORKSHEET'S BANK (built file: do not edit)
     Written by tools/area-4-quiz/build.py: the engines of the teaching tools, cut from their pages and
     wrapped; the quizzes' question makers; then the linear, functions, fractions and ratios families' ws
     files, and this family's ws/uah.js. Change a tool's maths or these files, then re-run build.py
     and tools/worksheet-frame/rebuild.py . units-and-heights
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
ENG.un = (function(){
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

  /* ================= relate/units.js: units of area as squares that cover something, true to scale (Stage 4 Area, 30 December 2026) =================
     After stage.js, bits.js, steps.js and parts.js.
       units      UL ["mm", "cm", "m", "ha", "km"] · UN what each is called · sdU the side of the square in metres · nAl(U, s) how many along one side, nIn how many in one square · cvA(v, "m", "cm") an area in another unit (powers of ten only, so it is exact) · nV a number of any size as it is written · aT / aH an area for the board and for a sentence · lnT(3, "cm") 3 cm, lnT(3, "ha") 300 m
                  rdA("4500 cm²"), rdR("3 m by 2 m") read what is typed, or null
       things     TH: things with their sides in metres (sq: only the area is known, so it is drawn as a square) · thA the area in m² · inU(id, u) the area in a unit
       picture    unS  { m:"un", W, H, … } and [lines over it] in tx
         W, H     the object in metres · sh "r" a rectangle, "e" an ellipse · art what is drawn in it (an id in ART) · ao how clearly
         u        the small unit: gd:1 its grid (it fades out by itself when the squares are too small to see) · nb:1 the first row numbered · U the big unit: its lines are heavier · one:1 one small square picked out, with its name
         fb       how many big squares are covered, from the bottom row up (0.45, 2.5) · hr the first row, orange, and how far along · cv the whole object covered
         fu       a unit whose square is bigger than the object, drawn round it · rf a unit whose square stands beside it · tc, tr squares laid over the object, along and up, whole ones (they can hang over)
         zc:1     closed in on the corner, zk squares wide · ln:1 a lens on squares that are too small to see
         pk       { th, c, r, n, rot } n things in rows of c
         lb, ls, rr, mid  words along the bottom, up the side (lh: only that many metres up), beside the first row, in the middle · wl, wr the longest words at the sides, kept free, so nothing moves when they change
         gq       [{ s:side in metres, c:"o" | "p", lab, on }] squares made by hand, beside the object · mx the biggest side that can be made · cp [words, words] under the object and under the square beside it
         bl:1     the first big square has its name on it · sqn:1 a real place, drawn as a square with the same area
         hf       a handle on the right edge, that many metres up */
  const UN = { mm:{ e:-3, sq:"mm²", one:"1 mm square", many:"1 mm squares", nm:"a square millimetre" }, cm:{ e:-2, sq:"cm²", one:"1 cm square", many:"1 cm squares", nm:"a square centimetre" }, m:{ e:0, sq:"m²", one:"1 m square", many:"1 m squares", nm:"a square metre" }, ha:{ e:2, sq:"ha", one:"hectare", many:"hectares", nm:"a hectare" }, km:{ e:3, sq:"km²", one:"1 km square", many:"1 km squares", nm:"a square kilometre" } }, UL = ["mm", "cm", "m", "ha", "km"];
  const p10 = (v, k) => +(k >= 0 ? v * Math.pow(10, k) : v / Math.pow(10, -k)).toPrecision(12), sdU = u => p10(1, UN[u].e), nAl = (U, s) => p10(1, UN[U].e - UN[s].e), nIn = (U, s) => p10(1, 2 * (UN[U].e - UN[s].e)), cvA = (v, a, b) => p10(v, 2 * (UN[a].e - UN[b].e));
  /* any size: 801 150 and 0.000 0105 */
  function nV(v){ v = +(+v).toPrecision(12); if(Math.abs(v) >= 1 || !v) return vs(v, 6); return v.toFixed(Math.min(16, 9 - Math.floor(Math.log10(Math.abs(v))))).replace(/0+$/, "").replace("-", MINUS); }
  const aT = (v, u) => `${nV(v)}\u00a0${UN[u].sq}`, aH = aT, lnT = (k, U) => U === "ha" ? `${nV(k * 100)}\u00a0m` : `${nV(k)}\u00a0${U}`, lnH = lnT;
  const UW = "(mm|millimet(?:re|er)s?|cm|centimet(?:re|er)s?|km|kilomet(?:re|er)s?|m|met(?:re|er)s?)", uK = w => /^k/.test(w) ? "km" : /^c/.test(w) ? "cm" : /^(mm|mil)/.test(w) ? "mm" : "m", numR = s => /^\d{1,3}(?:[ ,\u202f]\d{3})+(?:\.\d+)?$|^\d*\.?\d+$|^\d+\.$/.test(s) ? +s.replace(/[ ,\u202f]/g, "") : null, clR = s => String(s).toLowerCase().replace(/[\u00a0\u202f]/g, " ").replace(/\^\{?2\}?/g, "²").replace(/\s+/g, " ").trim();
  function rdA(src){ const s = clR(src), a = /^([\d., ]*\d\.?) ?(ha|hectares?)$/.exec(s), b = new RegExp(`^([\\d., ]*\\d\\.?) ?(?:(?:square|sq\\.?) ${UW}|${UW} ?(?:²|2|squared))$`).exec(s), n = a || b ? numR((a || b)[1].trim()) : null; return n == null ? null : { v:n, u:a ? "ha" : uK(b[2] || b[3]) }; }
  function rdR(src){ const m = new RegExp(`^([\\d., ]*\\d\\.?) ?${UW}? ?(?:by|x|×|\\*) ?([\\d., ]*\\d\\.?) ?${UW}$`).exec(clR(src)); if(!m) return null; const a = numR(m[1].trim()), b = numR(m[3].trim()); return a == null || b == null ? null : { a, b, ua:m[2] ? uK(m[2]) : uK(m[4]), ub:uK(m[4]), same:!m[2] }; }

  /* things to cover. Sizes of made-up things are what you would usually find; the last ones are real places, and only their area is given */
  const TH = {
    sim:{ n:"a tiny phone SIM card", w:.012, h:.009 }, stamp:{ n:"a stamp", w:.04, h:.03 }, card:{ n:"a bank card", w:.085, h:.054 }, phone:{ n:"a phone", w:.07, h:.15 }, a4:{ n:"a sheet of A4 paper", w:.21, h:.297 }, desk:{ n:"a desk top", w:1.2, h:.6 }, door:{ n:"a door", w:.8, h:2 }, wboard:{ n:"a whiteboard", w:2.4, h:1.2 }, rug:{ n:"a rug", w:3, h:2 }, room:{ n:"a classroom floor", w:9, h:7 },
    court:{ n:"a netball court", w:30.5, h:15.25 }, pool:{ n:"an Olympic pool", w:50, h:25 }, block:{ n:"a house block", w:25, h:20 }, oval:{ n:"the MCG’s playing field", w:160, h:141, sh:"e" }, school:{ n:"a school’s grounds", w:250, h:200 }, farm:{ n:"a paddock", w:400, h:250 },
    cpark:{ n:"Centennial Park in Sydney", sq:1.89e6 }, lhi:{ n:"Lord Howe Island", sq:1.455e7 }, rnp:{ n:"the Royal National Park", sq:1.5094e8 }, nsw:{ n:"New South Wales", sq:8.0115e11 } };
  const thA = t => t.sq || (t.sh === "e" ? Math.PI / 4 : 1) * t.w * t.h, thW = t => t.sq ? Math.sqrt(t.sq) : t.w, thH = t => t.sq ? Math.sqrt(t.sq) : t.h, inU = (id, u) => cvA(+thA(TH[id]).toPrecision(12), "m", u), exA = id => TH[id].sh !== "e";
  return { FR, GR, LV, MINUS, NB, NUM, O, PN, PT, PU, RAD, SENT, SQ, TH, UL, UN, UW, VF, aH, aT, absR, asDec, cap, clR, clamp, cvA, decE, decS, dist, ease, eqP, esc, exA, exact, gcd, inU, isInt, lerp, lerp2, listAnd, lnH, lnT, mixV, money, nAl, nIn, nV, neg, numR, p10, pick, r6, rat, ratH, ratT, rdA, rdR, reduceMotion, rnd, sdU, seg, shuffle, signed, tabX, thA, thH, thW, uK, vs };
})();
ENG.hb = (function(HOOK){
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
     HOW BIG IS A HECTARE?: settings
     ===================================================================== */
  const STORE = "mmt.hectare.v1";
  const TABS = [1, 2, 3, 4];
  const TAG = { 1:"Fill it", 2:"Sides first", 3:"Which unit?", 4:"How big is it?" };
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


  /* ================= relate/units.js: units of area as squares that cover something, true to scale (Stage 4 Area, 30 December 2026) =================
     After stage.js, bits.js, steps.js and parts.js.
       units      UL ["mm", "cm", "m", "ha", "km"] · UN what each is called · sdU the side of the square in metres · nAl(U, s) how many along one side, nIn how many in one square · cvA(v, "m", "cm") an area in another unit (powers of ten only, so it is exact) · nV a number of any size as it is written · aT / aH an area for the board and for a sentence · lnT(3, "cm") 3 cm, lnT(3, "ha") 300 m
                  rdA("4500 cm²"), rdR("3 m by 2 m") read what is typed, or null
       things     TH: things with their sides in metres (sq: only the area is known, so it is drawn as a square) · thA the area in m² · inU(id, u) the area in a unit
       picture    unS  { m:"un", W, H, … } and [lines over it] in tx
         W, H     the object in metres · sh "r" a rectangle, "e" an ellipse · art what is drawn in it (an id in ART) · ao how clearly
         u        the small unit: gd:1 its grid (it fades out by itself when the squares are too small to see) · nb:1 the first row numbered · U the big unit: its lines are heavier · one:1 one small square picked out, with its name
         fb       how many big squares are covered, from the bottom row up (0.45, 2.5) · hr the first row, orange, and how far along · cv the whole object covered
         fu       a unit whose square is bigger than the object, drawn round it · rf a unit whose square stands beside it · tc, tr squares laid over the object, along and up, whole ones (they can hang over)
         zc:1     closed in on the corner, zk squares wide · ln:1 a lens on squares that are too small to see
         pk       { th, c, r, n, rot } n things in rows of c
         lb, ls, rr, mid  words along the bottom, up the side (lh: only that many metres up), beside the first row, in the middle · wl, wr the longest words at the sides, kept free, so nothing moves when they change
         gq       [{ s:side in metres, c:"o" | "p", lab, on }] squares made by hand, beside the object · mx the biggest side that can be made · cp [words, words] under the object and under the square beside it
         bl:1     the first big square has its name on it · sqn:1 a real place, drawn as a square with the same area
         hf       a handle on the right edge, that many metres up */
  const UN = { mm:{ e:-3, sq:"mm²", one:"1 mm square", many:"1 mm squares", nm:"a square millimetre" }, cm:{ e:-2, sq:"cm²", one:"1 cm square", many:"1 cm squares", nm:"a square centimetre" }, m:{ e:0, sq:"m²", one:"1 m square", many:"1 m squares", nm:"a square metre" }, ha:{ e:2, sq:"ha", one:"hectare", many:"hectares", nm:"a hectare" }, km:{ e:3, sq:"km²", one:"1 km square", many:"1 km squares", nm:"a square kilometre" } }, UL = ["mm", "cm", "m", "ha", "km"];
  const p10 = (v, k) => +(k >= 0 ? v * Math.pow(10, k) : v / Math.pow(10, -k)).toPrecision(12), sdU = u => p10(1, UN[u].e), nAl = (U, s) => p10(1, UN[U].e - UN[s].e), nIn = (U, s) => p10(1, 2 * (UN[U].e - UN[s].e)), cvA = (v, a, b) => p10(v, 2 * (UN[a].e - UN[b].e));
  /* any size: 801 150 and 0.000 0105 */
  function nV(v){ v = +(+v).toPrecision(12); if(Math.abs(v) >= 1 || !v) return vs(v, 6); return v.toFixed(Math.min(16, 9 - Math.floor(Math.log10(Math.abs(v))))).replace(/0+$/, "").replace("-", MINUS); }
  const aT = (v, u) => `${nV(v)}\u00a0${UN[u].sq}`, aH = aT, lnT = (k, U) => U === "ha" ? `${nV(k * 100)}\u00a0m` : `${nV(k)}\u00a0${U}`, lnH = lnT;
  const UW = "(mm|millimet(?:re|er)s?|cm|centimet(?:re|er)s?|km|kilomet(?:re|er)s?|m|met(?:re|er)s?)", uK = w => /^k/.test(w) ? "km" : /^c/.test(w) ? "cm" : /^(mm|mil)/.test(w) ? "mm" : "m", numR = s => /^\d{1,3}(?:[ ,\u202f]\d{3})+(?:\.\d+)?$|^\d*\.?\d+$|^\d+\.$/.test(s) ? +s.replace(/[ ,\u202f]/g, "") : null, clR = s => String(s).toLowerCase().replace(/[\u00a0\u202f]/g, " ").replace(/\^\{?2\}?/g, "²").replace(/\s+/g, " ").trim();
  function rdA(src){ const s = clR(src), a = /^([\d., ]*\d\.?) ?(ha|hectares?)$/.exec(s), b = new RegExp(`^([\\d., ]*\\d\\.?) ?(?:(?:square|sq\\.?) ${UW}|${UW} ?(?:²|2|squared))$`).exec(s), n = a || b ? numR((a || b)[1].trim()) : null; return n == null ? null : { v:n, u:a ? "ha" : uK(b[2] || b[3]) }; }
  function rdR(src){ const m = new RegExp(`^([\\d., ]*\\d\\.?) ?${UW}? ?(?:by|x|×|\\*) ?([\\d., ]*\\d\\.?) ?${UW}$`).exec(clR(src)); if(!m) return null; const a = numR(m[1].trim()), b = numR(m[3].trim()); return a == null || b == null ? null : { a, b, ua:m[2] ? uK(m[2]) : uK(m[4]), ub:uK(m[4]), same:!m[2] }; }

  /* things to cover. Sizes of made-up things are what you would usually find; the last ones are real places, and only their area is given */
  const TH = {
    sim:{ n:"a tiny phone SIM card", w:.012, h:.009 }, stamp:{ n:"a stamp", w:.04, h:.03 }, card:{ n:"a bank card", w:.085, h:.054 }, phone:{ n:"a phone", w:.07, h:.15 }, a4:{ n:"a sheet of A4 paper", w:.21, h:.297 }, desk:{ n:"a desk top", w:1.2, h:.6 }, door:{ n:"a door", w:.8, h:2 }, wboard:{ n:"a whiteboard", w:2.4, h:1.2 }, rug:{ n:"a rug", w:3, h:2 }, room:{ n:"a classroom floor", w:9, h:7 },
    court:{ n:"a netball court", w:30.5, h:15.25 }, pool:{ n:"an Olympic pool", w:50, h:25 }, block:{ n:"a house block", w:25, h:20 }, oval:{ n:"the MCG’s playing field", w:160, h:141, sh:"e" }, school:{ n:"a school’s grounds", w:250, h:200 }, farm:{ n:"a paddock", w:400, h:250 },
    cpark:{ n:"Centennial Park in Sydney", sq:1.89e6 }, lhi:{ n:"Lord Howe Island", sq:1.455e7 }, rnp:{ n:"the Royal National Park", sq:1.5094e8 }, nsw:{ n:"New South Wales", sq:8.0115e11 } };
  const thA = t => t.sq || (t.sh === "e" ? Math.PI / 4 : 1) * t.w * t.h, thW = t => t.sq ? Math.sqrt(t.sq) : t.w, thH = t => t.sq ? Math.sqrt(t.sq) : t.h, inU = (id, u) => cvA(+thA(TH[id]).toPrecision(12), "m", u), exA = id => TH[id].sh !== "e";
  /* the thing as an object in the picture */
  const thS = (id, o) => { const t = TH[id]; return Object.assign({ m:"un", W:thW(t), H:thH(t), sh:t.sh || "r", art:id, tx:[""] }, t.sq ? { sqn:1 } : {}, o || {}); };

  /* ---------------- what is drawn in the object: (left, top, width, height) in pixels ---------------- */
  const rcA = (x, y, w, h, f, s, o) => `<rect x="${f1(x)}" y="${f1(y)}" width="${f1(Math.max(.1, w))}" height="${f1(Math.max(.1, h))}"${o && o.r ? ` rx="${f1(o.r)}"` : ""} fill="${f || "none"}"${s ? ` stroke="${s}" stroke-width="${(o && o.sw) || 1.4}"` : ""}/>`, lnA = (x1, y1, x2, y2, s, w) => `<line x1="${f1(x1)}" y1="${f1(y1)}" x2="${f1(x2)}" y2="${f1(y2)}" stroke="${s}" stroke-width="${w || 1.4}"/>`, elA = (x, y, a, b, f, s, w) => `<ellipse cx="${f1(x)}" cy="${f1(y)}" rx="${f1(a)}" ry="${f1(b)}" fill="${f || "none"}"${s ? ` stroke="${s}" stroke-width="${w || 1.4}"` : ""}/>`, wdA = (x, y, s, fs, o) => fs < 9.8 ? "" : `<text x="${f1(x)}" y="${f1(y)}" font-size="${f1(fs)}" text-anchor="${(o && o.a) || "middle"}" fill="${(o && o.c) || COL.muted}" style="font-family:var(--uiFont);font-weight:800">${s}</text>`;
  const ART = {
    sim:(x, y, w, h) => rcA(x, y, w, h, "#f1f5f9") + rcA(x + w * .22, y + h * .2, w * .56, h * .6, "#fcd34d", "#b45309", { r:w * .05 }) + [.4, .6].map(k => lnA(x + w * k, y + h * .2, x + w * k, y + h * .8, "#b45309", 1.2)).join("") + lnA(x + w * .22, y + h * .5, x + w * .78, y + h * .5, "#b45309", 1.2),
    stamp:(x, y, w, h) => rcA(x, y, w, h, "#fff7ed") + rcA(x + w * .08, y + h * .1, w * .84, h * .8, "#bae6fd", "#0369a1") + `<path d="M${f1(x + w * .08)} ${f1(y + h * .9)}L${f1(x + w * .36)} ${f1(y + h * .45)}L${f1(x + w * .55)} ${f1(y + h * .7)}L${f1(x + w * .7)} ${f1(y + h * .5)}L${f1(x + w * .92)} ${f1(y + h * .9)}Z" fill="#4d7c0f" opacity=".6"/>`,
    card:(x, y, w, h) => rcA(x, y, w, h, "#e0e7ff") + rcA(x, y + h * .16, w, h * .17, "#475569") + rcA(x + w * .09, y + h * .48, w * .15, h * .2, "#fcd34d", "#b45309", { r:3 }) + lnA(x + w * .09, y + h * .83, x + w * .62, y + h * .83, "#6366f1", 3),
    phone:(x, y, w, h) => rcA(x, y, w, h, "#1e293b") + rcA(x + w * .05, y + h * .04, w * .9, h * .92, "#dbeafe") + [0, 1, 2, 3, 4, 5, 6, 7, 8].map(i => rcA(x + w * (.14 + .27 * (i % 3)), y + h * (.12 + .13 * Math.floor(i / 3)), w * .18, w * .18, ["#93c5fd", "#fca5a5", "#86efac", "#fde68a", "#c4b5fd"][i % 5], null, { r:w * .04 })).join(""),
    a4:(x, y, w, h) => rcA(x, y, w, h, "#ffffff") + [...Array(9).keys()].map(i => lnA(x + w * .12, y + h * (.14 + i * .085), x + w * (i % 4 === 3 ? .6 : .88), y + h * (.14 + i * .085), "#cbd5e1", 2)).join(""),
    desk:(x, y, w, h) => rcA(x, y, w, h, "#fde8c8") + rcA(x + w * .1, y + h * .3, w * .22, h * .4, "#fff", "#94a3b8") + rcA(x + w * .5, y + h * .25, w * .28, h * .42, "#64748b", null, { r:3 }),
    door:(x, y, w, h) => rcA(x, y, w, h, "#e7d3bb") + [.08, .54].map(k => rcA(x + w * .16, y + h * k, w * .68, h * .38, "none", "#a16207", { sw:1.8 })).join("") + elA(x + w * .9, y + h * .52, w * .045, w * .045, "#a16207"),
    wboard:(x, y, w, h) => rcA(x, y, w, h, "#ffffff") + `<path d="M${f1(x + w * .1)} ${f1(y + h * .4)}q${f1(w * .06)} ${f1(-h * .25)} ${f1(w * .12)} 0t${f1(w * .12)} 0t${f1(w * .12)} 0" fill="none" stroke="#2563eb" stroke-width="3"/>` + lnA(x + w * .1, y + h * .65, x + w * .4, y + h * .65, "#dc2626", 3),
    rug:(x, y, w, h) => rcA(x, y, w, h, "#fce7f3") + rcA(x + w * .05, y + h * .075, w * .9, h * .85, "none", "#be185d", { sw:2.4 }) + `<path d="M${f1(x + w / 2)} ${f1(y + h * .2)}L${f1(x + w * .8)} ${f1(y + h / 2)}L${f1(x + w / 2)} ${f1(y + h * .8)}L${f1(x + w * .2)} ${f1(y + h / 2)}Z" fill="#fbcfe8" stroke="#be185d" stroke-width="1.6"/>`,
    room:(x, y, w, h) => rcA(x, y, w, h, "#f8fafc") + [...Array(12).keys()].map(i => rcA(x + w * (.1 + .22 * (i % 4)), y + h * (.3 + .23 * Math.floor(i / 4)), w * 1.2 / 9, h * .6 / 7, "#fde8c8", "#c2a878", { r:2 })).join("") + rcA(x + w * .36, y + h * .05, w * 2.4 / 9, h * .025, "#94a3b8"),
    court:(x, y, w, h) => rcA(x, y, w, h, "#bfe3f5") + [1 / 3, 2 / 3].map(k => lnA(x + w * k, y, x + w * k, y + h, "#fff", 2.2)).join("") + elA(x + w / 2, y + h / 2, w * .015, w * .015, "none", "#fff", 2) + `<path d="M${f1(x)} ${f1(y + h / 2 - h * .321)}A${f1(h * .321)} ${f1(h * .321)} 0 0 1 ${f1(x)} ${f1(y + h / 2 + h * .321)}M${f1(x + w)} ${f1(y + h / 2 - h * .321)}A${f1(h * .321)} ${f1(h * .321)} 0 0 0 ${f1(x + w)} ${f1(y + h / 2 + h * .321)}" fill="none" stroke="#fff" stroke-width="2.2"/>`,
    pool:(x, y, w, h) => rcA(x, y, w, h, "#7dd3fc") + [...Array(9).keys()].map(i => lnA(x, y + h * (i + 1) / 10, x + w, y + h * (i + 1) / 10, "#fff", 1.4)).join(""),
    block:(x, y, w, h) => rcA(x, y, w, h, "#dcfce7") + rcA(x + w * .16, y + h * .2, w * .52, h * .5, "#fecaca", "#b91c1c") + lnA(x + w * .16, y + h * .45, x + w * .68, y + h * .45, "#b91c1c", 1.2) + rcA(x + w * .76, y + h * .5, w * .15, h * .5, "#e2e8f0") + elA(x + w * .85, y + h * .22, w * .06, w * .06, "#4ade80"),
    oval:(x, y, w, h) => elA(x + w / 2, y + h / 2, w / 2, h / 2, "#bbf7d0") + rcA(x + w / 2 - w * 25 / 160, y + h / 2 - w * 25 / 160, w * 50 / 160, w * 50 / 160, "none", "#fff", { sw:2 }) + rcA(x + w * .45, y + h * .485, w * .1, h * .03, "#e7d3a8"),
    school:(x, y, w, h) => rcA(x, y, w, h, "#dcfce7") + rcA(x + w * .08, y + h * .1, w * .34, h * .16, "#fed7aa", "#c2410c") + rcA(x + w * .08, y + h * .34, w * .14, h * .24, "#fed7aa", "#c2410c") + rcA(x + w * .28, y + h * .34, w * .14, h * .24, "#fed7aa", "#c2410c") + elA(x + w * .7, y + h * .62, w * .22, h * .28, "#bbf7d0", "#4d7c0f") + rcA(x + w * .1, y + h * .72, w * 30.5 / 250, h * 15.25 / 200, "#7dd3fc", "#fff") + rcA(x + w * .25, y + h * .72, w * 30.5 / 250, h * 15.25 / 200, "#7dd3fc", "#fff"),
    farm:(x, y, w, h) => rcA(x, y, w, h, "#ecfccb") + [...Array(5).keys()].map(i => lnA(x, y + h * (.18 + i * .16), x + w, y + h * (.12 + i * .16), "#bef264", 2)).join("") + elA(x + w * .74, y + h * .7, w * .09, h * .1, "#7dd3fc", "#0284c7") + [[.2, .3], [.26, .36], [.4, .24]].map(p => elA(x + w * p[0], y + h * p[1], w * .02, w * .02, "#4d7c0f")).join(""),
    cpark:(x, y, w, h) => rcA(x, y, w, h, "#dcfce7") + elA(x + w * .5, y + h * .5, w * .38, h * .38, "none", "#a8a29e", 3) + elA(x + w * .36, y + h * .6, w * .11, h * .07, "#7dd3fc") + elA(x + w * .6, y + h * .4, w * .09, h * .1, "#7dd3fc") + elA(x + w * .62, y + h * .68, w * .08, h * .05, "#7dd3fc"),
    lhi:(x, y, w, h) => rcA(x, y, w, h, "#d9f99d") + `<path d="M${f1(x + w * .15)} ${f1(y + h * .85)}L${f1(x + w * .4)} ${f1(y + h * .4)}L${f1(x + w * .55)} ${f1(y + h * .66)}L${f1(x + w * .7)} ${f1(y + h * .46)}L${f1(x + w * .88)} ${f1(y + h * .85)}Z" fill="#4d7c0f" opacity=".5"/>`,
    rnp:(x, y, w, h) => rcA(x, y, w, h, "#bbf7d0") + [[.2, .3], [.4, .5], [.66, .28], [.76, .66], [.3, .76]].map(p => `<path d="M${f1(x + w * p[0])} ${f1(y + h * (p[1] - .1))}l${f1(w * .06)} ${f1(h * .14)}h${f1(-w * .12)}z" fill="#15803d" opacity=".6"/>`).join(""),
    nsw:(x, y, w, h) => rcA(x, y, w, h, "#fef3c7") + `<path d="M${f1(x + w)} ${f1(y)}q${f1(-w * .12)} ${f1(h * .5)} 0 ${f1(h)}" fill="#bae6fd"/>`,
    /* something small inside one square of each unit, at its true size */
    s_mm:(x, y, w, h, z) => elA(x + w * .5, y + h * .5, w * .25, w * .25, "#cbd5e1") + wdA(x + w * .5, y + h * .5 + w * .25 + z * 1.2, "a grain of sand", z),
    s_cm:(x, y, w, h, z) => `<g transform="rotate(-24 ${f1(x + w * .56)} ${f1(y + h * .4)})">${elA(x + w * .56, y + h * .4, w * .3, w * .1, "#f5e6c8", "#c2a878")}</g>` + wdA(x + w * .56, y + h * .66, "a grain of rice", z),
    s_m:(x, y, w, h, z) => rcA(x + w * .46, y + h * .3, w * .21, h * .297, "#fff", "#94a3b8") + [...Array(6).keys()].map(i => lnA(x + w * .485, y + h * (.34 + i * .04), x + w * .645, y + h * (.34 + i * .04), "#cbd5e1", 1.6)).join("") + wdA(x + w * .565, y + h * .6 + z * 1.3, "a sheet of A4", z),
    s_km:(x, y, w, h, z) => [.2, .4, .6, .8].map(k => lnA(x, y + h * k, x + w, y + h * k, "#e2e8f0", 4) + lnA(x + w * k, y, x + w * k, y + h, "#e2e8f0", 4)).join("") + elA(x + w * .5, y + h * .5, w * .08, h * .0705, "#bbf7d0", "#4d7c0f") + wdA(x + w * .5, y + h * .5 + h * .0705 + z * 1.2, "the MCG", z)
  };
  ART.s_ha = (x, y, w, h, z) => ART.court(x + w * .14, y + h * .28, w * .305, h * .1525) + wdA(x + w * .2925, y + h * .4325 + z * 1.2, "a netball court", z) + ART.block(x + w * .6, y + h * .5, w * .25, h * .2) + wdA(x + w * .725, y + h * .7 + z * 1.2, "a house block", z);

  /* ---------------- where everything in one state stands ---------------- */
  const wdU = (s, fs) => txW(s, fs, "ui"), lbF = u => u * 1.2;
  function unL(Z, b, u){
    const s = Z.u ? sdU(Z.u) : 1, big = Z.fu ? sdU(Z.fu) : 0, tw = Z.tc ? Math.ceil(Z.tm ? Z.tm[0] : Z.tc) * s : 0, th = Z.tr ? Math.ceil(Z.tm ? Z.tm[1] : Z.tr) * s : 0; let bw = Math.max(Z.W, big, tw), bh = Math.max(Z.H, big, th), rx = 0; const rs = Z.rf ? sdU(Z.rf) : Z.gq ? Z.mx : 0;
    if(rs){ const g = Math.max(Z.W, rs) * .14; rx = bw + g; bw = rx + rs; bh = Math.max(bh, rs); }
    const wL = Z.wl || Z.ls ? txW(Z.wl || Z.ls, lbF(u)) + u * 1.3 : u * .7, nar = b.w < 440, wR = !nar && (Z.wr || Z.rr) ? txW(Z.wr || Z.rr, lbF(u)) + u * 1.5 : u * .7, bot0 = Z.lb || Z.cp || Z.sqn || nar && Z.rr ? u * 2.1 : u * .6, top = u * .4;
    const aw = Math.max(40, b.w - wL - wR), bot = !Z.zc && Z.gd && Z.u && s * Math.min(aw / bw, (b.h - bot0 - top) / bh) < 1.76 ? Math.max(bot0, u * (Z.sqn ? 3 : 2.2)) : bot0, ah = Math.max(40, b.h - bot - top);   // room to say how far apart the lines are
    if(Z.zc){ const k = Z.zk || 12, q = Math.min(aw, ah), S = q / (k * s * .97); return { S, x:b.x + wL + (aw - q) / 2, y:b.y + top + (ah + q) / 2, vw:q, vh:q, rx, s, wL }; }
    const S = Math.min(aw / bw, ah / bh); return { S, x:b.x + wL + (aw - bw * S) / 2, y:b.y + top + (ah + bh * S) / 2, vw:bw * S, vh:bh * S, rx, s, wL };
  }
  /* the lines over the picture */
  function unTx(sp, b, A, B, t, op){
    const u = Math.min(G.u, b.h / 11), fs = u * 1.42, n = Math.max((A.tx || []).length, (B.tx || []).length), lh = fs * 1.36; if(!n) return b; const z = (L, i) => { const q = (L.tx || [])[i]; return q == null ? ["", ""] : Array.isArray(q) ? q : [q, ""]; };
    for(let i = 0; i < n; i++){ const a = z(A, i), c = z(B, i), y = b.y + fs * .95 + i * lh, sm = a[0] === c[0], put = (q, k, o) => { if(q[0] && o > .02) sp.push(txS(k + i, b.x + b.w / 2, y, q[0], { fs:Math.min(fs, (b.w - u) / Math.max(1, txW(q[0], 1))), c:q[1] === "g" ? COL.ans : q[1] === "r" ? COL.red : COL.ink, fix:true, own:true, z:4, o:op * o })); }; if(sm) put(c, "ut", 1); else { if(t < 1) put(a, "ut", 1 - seg(t, 0, .4)); put(c, t < 1 ? "utn" : "ut", t < 1 ? seg(t, .6, 1) : 1); } }
    const h = n * lh + fs * .15; return { x:b.x, y:b.y + h, w:b.w, h:b.h - h };
  }
  const gridP = (x0, y0, x1, y1, X, Y, s, S) => { const p = s * S; let d = ""; const i0 = Math.max(1, Math.ceil(x0 / s - 1e-9)), i1 = Math.floor(x1 / s + 1e-9), j0 = Math.max(1, Math.ceil(y0 / s - 1e-9)), j1 = Math.floor(y1 / s + 1e-9); if(p < 2 || i1 - i0 > 900 || j1 - j0 > 900) return ""; for(let i = i0; i <= i1; i++) d += `M${f1(X(i * s))} ${f1(Y(y0))}V${f1(Y(y1))}`; for(let j = j0; j <= j1; j++) d += `M${f1(X(x0))} ${f1(Y(j * s))}H${f1(X(x1))}`; return d; };
  const GQC = { o:["#ffedd5", "#ea580c", "#9a3412"], p:["#ede9fe", "#7c3aed", "#5b21b6"] };
  function unS(sp, b0, A, B, t, o){
    const op = o && o.o != null ? o.o : 1; if(op < .02) return; const b1 = unTx(sp, b0, A, B, t, op), u = Math.min(G.u, b1.h / 11), a = unL(A, b1, u), c = A === B ? a : unL(B, b1, u), mx = k => lerp(a[k], c[k], t), n = (k, d) => lerp(A[k] == null ? d || 0 : +A[k], B[k] == null ? d || 0 : +B[k], t), id = `u${G.W | 0}x${G.card ? 1 : 0}${(o && o.k) || ""}`;
    const S = Math.exp(lerp(Math.log(a.S), Math.log(c.S), t)), x0 = mx("x"), y0 = mx("y"), vw = mx("vw"), vh = mx("vh"), X = x => x0 + x * S, Y = y => y0 - y * S, W = n("W"), H = n("H"), wx = Math.min(W, vw / S), wy = Math.min(H, vh / S), sh = B.sh || "r", zc = n("zc"), swp = (k, f) => { const p = A[k], q = B[k]; if(p === q || JSON.stringify(p) === JSON.stringify(q)) { if(q) f(q, 1, "", B); } else { if(p && t < 1) f(p, 1 - seg(t, 0, .4), "", A); if(q) f(q, t < 1 ? seg(t, .55, 1) : 1, t < 1 ? "n" : "", B); } };   // what goes keeps its name, so that the stage doesn’t put the new words in its place
    const shp = sh === "e" ? `<ellipse cx="${f1(X(W / 2))}" cy="${f1(Y(H / 2))}" rx="${f1(W * S / 2)}" ry="${f1(H * S / 2)}"` : `<rect x="${f1(X(0))}" y="${f1(Y(H))}" width="${f1(W * S)}" height="${f1(H * S)}"`, zF = Math.max(9.8, u * .82);
    let g = `<defs><clipPath id="${id}v"><rect x="${f1(x0 - 2)}" y="${f1(y0 - vh - 2)}" width="${f1(vw + 4)}" height="${f1(vh + 4)}"/></clipPath><clipPath id="${id}s">${shp}/></clipPath></defs><g clip-path="url(#${id}v)">`;
    /* the big square round something small */
    swp("fu", (U, on) => { const s = sdU(U); g += `<g opacity="${on.toFixed(2)}">${rcA(X(0), Y(s), s * S, s * S, "#eff6ff", "#2563eb", { sw:2.6 })}</g>`; sp.push(txS("ufu", X(0) + s * S - u * .5, Y(s) + u * 1.4, `1 ${UN[U].sq}`, { fs:u * 1.15, a:"end", cls:"ui", c:"#1e40af", fix:true, own:true, halo:false, z:3, o:op * on })); });
    g += `${shp} fill="#fff"/><g clip-path="url(#${id}s)">`;
    const ao = n("ao", 1); if(ao > .02) swp("art", (k, on) => { if(ART[k]) g += `<g opacity="${(on * ao).toFixed(2)}">${ART[k](X(0), Y(H), W * S, H * S, zF)}</g>`; });
    /* covered: big square by big square, a row at a time */
    const cv = n("cv"); if(cv > .02) g += `<g opacity="${(cv * .42).toFixed(2)}">${shp} fill="#3b82f6"/></g>`;
    const s1 = B.u ? sdU(B.u) : A.u ? sdU(A.u) : 0, sU = B.U ? sdU(B.U) : A.U ? sdU(A.U) : 0, fb = n("fb"); if(fb > 1e-9 && sU && s1){ const nx = Math.max(1, Math.round(W / sU - 1e-9)), N = Math.round(sU / s1); let r = ""; for(let j = 0; j < Math.ceil(fb - 1e-9); j++){ const f = clamp(fb - j, 0, 1) * N, fl = Math.floor(f + 1e-6), pt = f - fl, bx = (j % nx) * sU, by = Math.floor(j / nx) * sU; if(fl) r += rcA(X(bx), Y(by + fl * s1), sU * S, fl * s1 * S, "#bfdbfe"); if(pt > 1e-4) r += rcA(X(bx), Y(by + (fl + 1) * s1), pt * sU * S, s1 * S, "#bfdbfe"); } g += `<g opacity=".92">${r}</g>`; }
    const hr = n("hr"); if(hr > .001 && s1) g += rcA(X(0), Y(s1) - Math.max(0, 3.4 - s1 * S), hr * (sU || W) * S, Math.max(3.4, s1 * S), "#fdba74");
    /* the grid, for as long as the squares can be seen; every tenth line is darker */
    const gd = n("gd"); if(gd > .02 && s1){
      /* like graph paper: every line is there for as long as it can be seen, and every tenth one is only a little darker, so that nobody counts the big ones */
      const p = s1 * S, x9 = Math.min(wx, vw / S), y9 = Math.min(wy, vh / S), ln = (s, c, w, o) => { const d = o > .02 ? gridP(0, 0, x9, y9, X, Y, s, S) : ""; if(d) g += `<path d="${d}" stroke="${c}" stroke-width="${w}" fill="none" opacity="${(o * gd).toFixed(2)}"/>`; };
      ln(s1, "#2563eb", p > 14 ? 1.3 : p > 6 ? .9 : .55, p < 1.6 ? 0 : lerp(.42, .62, seg(p, 3, 9))); if(p < 14 && x9 / s1 > 19) ln(s1 * 10, "#1d4ed8", p < 1.6 ? 1 : .9, p < 1.6 ? .34 * seg(p * 10, 4, 12) : .42); if(p < .5) ln(s1 * 100, "#1d4ed8", 1.1, .5);
    }
    /* when the small lines are too close to see, the ones that are left say how far apart they are */
    const apO = s1 ? gd * (1 - seg(s1 * S, 1.45, 1.75)) * (1 - zc) : 0; if(apO > .02 && !G.card){ const s = s1 * S * 10 >= 5 ? s1 * 10 : s1 * 100; const lf = b1.w < 440 && (B.rr || A.rr); sp.push(txS("uap", lf || B.sqn ? X(0) : Math.min(X(W), x0 + vw), y0 + u * (B.sqn ? 2.65 : 2), `Lines are ${s < .01 ? p10(s, 3) + " mm" : s < 1 ? p10(s, 2) + " cm" : s < 1000 ? nV(s) + " m" : nV(s / 1000) + " km"} apart`, { fs:Math.max(9.8, u * .8), a:lf || B.sqn ? "start" : "end", cls:"ui", c:COL.muted, fix:true, own:true, halo:false, z:3, o:op * apO })); }
    if(sU && (W / sU > 1.01 || H / sU > 1.01)){ const d = gridP(0, 0, W, H, X, Y, sU, S); if(d) g += `<path d="${d}" stroke="${COL.line}" stroke-width="2.2" fill="none"/>`; }
    /* the first row counted, when the squares are big enough to hold a number */
    const nb = n("nb"); if(nb > .02 && s1 && s1 * S > 17){ const p = s1 * S, fs = Math.min(p * .5, u * 1.05); for(let i = 0; (i + .97) * s1 < Math.min(wx, vw / S) + 1e-9; i++) g += `<g opacity="${(nb * seg(p, 17, 24)).toFixed(2)}">${wdA(X((i + .5) * s1), Y(s1 * .5) + fs * .35, i + 1, Math.max(9.8, fs), { c:"#7c2d12" })}</g>`; }
    g += "</g>";
    /* things laid in rows inside a big square */
    const PK = B.pk || A.pk; if(PK){ const N = Math.max(0, lerp(A.pk ? A.pk.n : 0, B.pk ? B.pk.n : 0, t)), T = TH[PK.th], w = PK.rot ? T.h : T.w, h = PK.rot ? T.w : T.h; for(let i = 0; i < Math.ceil(N - 1e-6); i++){ const on = clamp(N - i, 0, 1), x = (i % PK.c) * w, y = Math.floor(i / PK.c) * h; g += `<g opacity="${on.toFixed(2)}">${ART[PK.th](X(x), Y(y + h), w * S, h * S, zF)}${rcA(X(x), Y(y + h), w * S, h * S, "none", COL.line, { sw:1.2 })}</g>`; } }
    g += `${shp} fill="none" stroke="${COL.ink}" stroke-width="2.6"/>`;
    /* whole squares laid over it, which can hang over the edge */
    const tc = n("tc"), tr = n("tr"); if(tc > .02 && s1){ const nr = Math.max(1, Math.ceil(tr - 1e-6)), nc = Math.ceil(tc - 1e-6); for(let j = 0; j < nr; j++) for(let i = 0; i < nc; i++){ const on = j ? clamp(tr - j, 0, 1) * clamp(tc - i, 0, 1) : clamp(tc - i, 0, 1); if(on < .02) continue; g += `<g opacity="${on.toFixed(2)}">${rcA(X(i * s1), Y((j + 1) * s1), s1 * S, s1 * S, "rgba(59,130,246,.26)", "#1d4ed8", { sw:2 })}</g>`; } }
    if(zc > .5) g += `<g opacity="${seg(zc, .5, 1).toFixed(2)}">${rcA(x0, y0 - vh, vw, vh, "none", COL.soft, { sw:1.4 })}</g>`;
    g += "</g>";
    /* one small square, picked out */
    const one = n("one"); if(one > .02 && s1){ const p = s1 * S, q = Math.max(p, 5), ex = X(0) + q, ey = Y(0) - q; g += `<g opacity="${one.toFixed(2)}">${rcA(X(0), ey, q, q, p < 9 ? COL.unk : "#fbcfe8", COL.unk, { sw:2.4 })}`; if(p < u * 4.6){ const w = wdU(`1 ${UN[B.u || A.u].sq}`, u * 1.05), tx = Math.min(ex + u * 1.5, x0 + vw - w - 6); g += `<path d="M${f1(tx - u * .15)} ${f1(ey - u * 1.05)}L${f1(ex + 3)} ${f1(ey - 3)}" stroke="${COL.unk}" stroke-width="2.2" fill="none"/>`; sp.push(txS("u1", tx, ey - u * .95, `1 ${UN[B.u || A.u].sq}`, { fs:u * 1.05, a:"start", cls:"ui", c:COL.unk, fix:true, own:true, z:3, bg:"rgba(255,255,255,.9)", o:op * one })); } else sp.push(txS("u1", X(0) + p / 2, Y(0) - p / 2 + u * .4, `1 ${UN[B.u || A.u].sq}`, { fs:u * 1.05, cls:"ui", c:"#9d174d", fix:true, own:true, halo:false, z:3, o:op * one })); g += "</g>"; }
    /* a square of the unit beside it, or squares made by hand */
    swp("rf", (U, on) => { const s = sdU(U), x = X(lerp(a.rx, c.rx, t)); g += `<g opacity="${on.toFixed(2)}">${rcA(x, Y(s), s * S, s * S, "#dbeafe", "#1d4ed8", { sw:2.4 })}</g>`; const w = `1 ${UN[U].sq}`, p = s * S, inn = p > wdU(w, u * 1.15) + 10 && p > u * 2; sp.push(txS("urf", x + p / 2, inn ? Y(s / 2) + u * .4 : Y(s) - u * .5, w, { fs:u * 1.15, cls:"ui", c:"#1e3a8a", fix:true, own:true, halo:!inn, z:3, o:op * on })); });
    G.gk = null; if(B.gq){ const x = X(c.rx); B.gq.forEach((q, i) => { if(!q) return; const p = Math.max(2, q.s * S), C = GQC[q.c]; g += rcA(x, Y(0) - p, p, p, q.on ? C[0] : "none", C[1], { sw:q.on ? 2.8 : 2.4 }); if(q.lab) sp.push(txS("uq" + i, x + p - 5, Y(0) - p + u * 1.15 + (q.dn || 0) * u * 1.3, q.lab, { fs:u * .98, a:"end", cls:"ui", c:C[2], fix:true, own:true, z:3, o:op })); if(q.hand){ G.gk = { x, y:Y(0), S, mx:B.mx }; sp.push(hdlS("gk", [x + p, Y(0) - p], C[1], u * .55)); } }); }
    sp.push(rawS("un", g, { z:1, o:op }));
    /* the lens: squares too small to see */
    const ln = n("ln"); if(ln > .02 && s1){ const r = Math.min(u * 3.1, b1.h * .2), rx = Math.min(X(W) + r + u * 1.1, b1.x + b1.w - r - 4), ry = Y(0) - r - 4, q = 13; let d = ""; for(let i = -r; i <= r; i += q) d += `M${f1(rx + i)} ${f1(ry - r)}V${f1(ry + r)}M${f1(rx - r)} ${f1(ry + i)}H${f1(rx + r)}`; const L = `<defs><clipPath id="${id}l"><circle cx="${f1(rx)}" cy="${f1(ry)}" r="${f1(r)}"/></clipPath></defs><path d="M${f1(X(W) - 3)} ${f1(Y(0) - 3)}L${f1(rx - r * .7)} ${f1(ry + r * .7)}" stroke="${COL.line}" stroke-width="2"/>${rcA(X(W) - 6, Y(0) - 6, 6, 6, "#1d4ed8")}<circle cx="${f1(rx)}" cy="${f1(ry)}" r="${f1(r)}" fill="#bfdbfe"/><g clip-path="url(#${id}l)"><path d="${d}" stroke="#1d4ed8" stroke-width="1.2"/></g><circle cx="${f1(rx)}" cy="${f1(ry)}" r="${f1(r)}" fill="none" stroke="${COL.line}" stroke-width="3"/>`; sp.push(rawS("uln", L, { z:2, o:op * ln })); sp.push(txS("ulw", rx, ry - r - u * .5, "much closer", { fs:Math.max(9.8, u * .86), cls:"ui", c:COL.muted, fix:true, own:true, z:3, o:op * ln })); }
    /* words round the picture */
    const xr = Math.min(X(W), x0 + vw), yt = Math.max(Y(H), y0 - vh), br = (x1, y1, x2, y2) => `M${f1(x1)} ${f1(y1)}L${f1(x2)} ${f1(y2)}`;
    swp("lb", (w, on, k) => { const y = y0 + u * .62, x1 = X(0), x2 = xr, l = lbF(u), tw = txW(w, l) + u * .8, xm = (x1 + x2) / 2, sm = x2 - x1 < tw + u * 1.6; sp.push(rawS("ulb" + k, `<path d="${br(x1, y - u * .3, x1, y + u * .3)}${br(x2, y - u * .3, x2, y + u * .3)}${sm ? br(x1, y, x2, y) : br(x1, y, xm - tw / 2, y) + br(xm + tw / 2, y, x2, y)}" stroke="${COL.soft}" stroke-width="2" fill="none"/>`, { z:1, o:op * on })); sp.push(txS("ulx" + k, xm, y + (sm ? u * 1.4 : l * .34), w, { fs:l, fix:true, own:true, z:3, o:op * on })); });
    swp("ls", (w, on, k, Z) => { const lh = Z.lh, x = X(0) - u * .62, y1 = y0, y2 = lh ? Math.max(yt, Y(lh)) : yt, l = lbF(u); sp.push(rawS("uls" + k, `<path d="${br(x - u * .3, y1, x + u * .3, y1)}${br(x - u * .3, y2, x + u * .3, y2)}${br(x, y1, x, y2)}" stroke="${COL.soft}" stroke-width="2" fill="none"/>`, { z:1, o:op * on })); sp.push(txS("uly" + k, x - u * .5, (y1 + y2) / 2 + l * .34, w, { fs:l, a:"end", fix:true, own:true, z:3, o:op * on })); });
    swp("rr", (w, on, k) => { if(b1.w < 440){ sp.push(txS("urx" + k, xr, y0 + u * 2, w, { fs:u * 1.05, a:"end", cls:"ui", c:"#9a3412", fix:true, own:true, z:3, o:op * on })); return; } const x = xr + u * .3, y = Y(0) - Math.max(1.7, s1 * S / 2), l = lbF(u) * .94; sp.push(rawS("urr" + k, `<path d="${br(x, y, x + u * .8, y - u * .2)}" stroke="#ea580c" stroke-width="2.4" fill="none"/>`, { z:1, o:op * on })); sp.push(txS("urx" + k, x + u * 1.05, y + l * .1, w, { fs:l, a:"start", cls:"ui", c:"#9a3412", fix:true, own:true, z:3, o:op * on })); });
    swp("mid", (w, on, k) => { const L = [].concat(w), l = Math.min(u * 1.7, (xr - X(0)) * .86 / Math.max(...L.map(q => txW(q, 1)))), f = Math.max(l, 10.5); L.forEach((q, i) => sp.push(txS("umd" + k + i, (X(0) + xr) / 2, (y0 + yt) / 2 + f * .35 + (i - (L.length - 1) / 2) * f * 1.5, q, { fs:f, c:"#1e3a8a", fix:true, own:true, bg:"rgba(255,255,255,.88)", z:3, o:op * on }))); });
    swp("cp", (C, on, k) => C.forEach((w, i) => { const x = i ? X(lerp(a.rx, c.rx, t)) + (B.gq || A.gq)[0].s * S / 2 : X(W / 2); sp.push(txS("ucp" + i + k, x, y0 + u * 1.7, w, { fs:u * 1.15, c:i ? GQC.p[2] : "#1e3a8a", fix:true, own:true, z:3, o:op * on })); }));
    const bl = n("bl"); if(bl > .02 && sU){ const p = sU * S, w = `1 ${UN[B.U || A.U].sq}`, inn = p > u * 3.4; if(!inn) sp.push(rawS("ubk", `<path d="M${f1(X(sU) + u * 1.1)} ${f1(Y(sU) - u * .9)}L${f1(X(sU) - 2)} ${f1(Y(sU) + 2)}" stroke="#1e3a8a" stroke-width="2.4"/>`, { z:2, o:op * bl })); sp.push(txS("ubl", inn ? X(sU / 2) : X(sU) + u * 1.2, inn ? Y(sU / 2) + u * .4 : Y(sU) - u * .8, w, { fs:u * 1.2, a:inn ? "middle" : "start", c:"#1e3a8a", fix:true, own:true, bg:"rgba(255,255,255,.92)", z:3, o:op * bl })); }
    const sqn = n("sqn"); if(sqn > .02 && !G.card) sp.push(txS("usq", X(0), y0 + u * 1.45, "Drawn as a square with the same area", { fs:Math.max(9.8, u * .84), a:"start", cls:"ui", c:COL.muted, fix:true, own:true, halo:false, z:3, o:op * sqn }));
    if(B.hf != null){ const y = Y(B.hf); G.hf = { y0:Y(0), y1:Y(B.H), x:X(B.W), S }; if(!G.card && t >= 1) sp.push(hdlS("hf", [X(B.W), y], "#1d4ed8", u * .55)); } else G.hf = null;
  }


  /* =====================================================================
     WORDS AND SMALL PARTS
     ===================================================================== */
  const until = (f, ok, alt) => { for(let i = 0; i < 600; i++){ const q = f(); if(q && ok(q)) return q; } return alt; };
  const hsh = s => { let h = 7; for(const c of String(s)) h = (h * 31 + c.charCodeAt(0)) >>> 0; return h; }, near = (a, b) => Math.abs(a - b) < 1e-9 * Math.max(1, Math.abs(a)), up1 = z => z.charAt(0).toUpperCase() + z.slice(1), jcp = z => JSON.parse(JSON.stringify(z));
  /* a short sum stays on one line */
  const nwS = h => String(h).split(/(<[^>]*>)/).map(z => z[0] === "<" ? z : z.replace(/\d[\d\u202F.]*(?: [+\u2212×÷=≈] \d[\d\u202F.]*)+/g, m => m.length < 24 ? `<span class="nw0">${m}</span>` : m)).join("");
  /* how far, in the unit people would use · one line of working · how many of a unit */
  const fL = v => v < .01 ? `${nV(p10(v, 3))}\u00a0mm` : v < 1 ? `${nV(p10(v, 2))}\u00a0cm` : v < 1000 ? `${nV(v)}\u00a0m` : `${nV(p10(v, -3))}\u00a0km`, EL = t => `<span class="nw eqn eqE">${String(t).replace(" = ", " = <wbr>")}</span>`, mny = u => UN[u].many, N = nV;
  const PRS = ["cm|mm", "m|cm", "ha|m", "km|ha", "km|m"], prP = p => p.split("|"), sdW = U => U === "ha" ? "a hectare is 100\u00a0m along each side" : `1 ${U} is ${{ cm:"10\u00a0mm", m:"100\u00a0cm", km:"1000\u00a0m" }[U]}`, sdH = (U, u) => U === "km" && u === "ha" ? "1\u00a0km is 1000\u00a0m, and a hectare is 100\u00a0m along each side" : sdW(U);
  const UWD = { mm:"millimetres", cm:"centimetres", m:"metres", km:"kilometres" };
  const sqW = u => u === "ha" ? "hectares" : UN[u].sq;   // in a sentence
  /* the two sides of a thing, in one unit */
  const dimT = th => { const t = TH[th], u = Math.max(t.w, t.h) >= 1 ? "m" : "cm", f = x => nV(+(x / sdU(u)).toPrecision(9)); return `${f(t.w)}\u00a0${u} by ${f(t.h)}\u00a0${u}`; };
  const rwW = k => k === 1 ? "1 row" : `${nV(k)} rows`;
  /* in a sentence: a hectare, not 1\u00a0ha */
  const bgW = U => U === "ha" ? "a hectare" : `1 ${UN[U].sq}`, sqs = u => u === "ha" ? "hectares" : "squares";
  /* the squares of a drawing on a choice: c across, r up */
  const sqT = (c, r, k) => { const z = Math.min(k || 12, 108 / c, 60 / r), w = c * z, h = r * z, x0 = (120 - w) / 2, y0 = (66 - h) / 2; let d = ""; for(let i = 0; i <= c; i++) d += `M${(x0 + i * z).toFixed(1)} ${y0.toFixed(1)}v${h.toFixed(1)}`; for(let j = 0; j <= r; j++) d += `M${x0.toFixed(1)} ${(y0 + j * z).toFixed(1)}h${w.toFixed(1)}`; return `<svg viewBox="0 0 120 66" aria-hidden="true"><rect x="${x0.toFixed(1)}" y="${y0.toFixed(1)}" width="${w.toFixed(1)}" height="${h.toFixed(1)}" fill="#bfdbfe"/><path d="${d}" stroke="#1d4ed8" stroke-width="1.3" fill="none" stroke-linecap="square"/></svg>`; };
  const FRW = { .5:"half", .25:"a quarter", .75:"three quarters", .1:"a tenth", .2:"a fifth" }, F2W = { .25:"a quarter", .0625:"a sixteenth", .01:"a hundredth", .04:"a twenty-fifth" };

  /* =====================================================================
     THE QUESTIONS. Every number is worked out from the sides or from the units, never typed in
     1  { k:"fi", U, u } how many small squares fill the big one? · { k:"sr", u, n, c, r } which one is 6\u00a0cm²? · { k:"pt", U, u, f } a part of it is covered · { k:"on", U, u } what did they count?
     2  { k:"dn", o, a, b, U, u } the sides, then the area in a smaller unit · { k:"up", o, a, b, u, U } or { k:"up", A, u, U } into a bigger unit · { k:"cd", v, U, u } an area with no sides · { k:"mx", o, a, U, b, u } two units · { k:"wr", i } what went wrong? · { k:"mk", o, U, u, a } a side is missing
     3  { k:"pu", i } which unit? · { k:"wu", i } the same thing three ways · { k:"rs", i } can it be right? · { k:"cp", A:[v, u], B:[v, u] } which is bigger?
     4  { k:"ho", th, u } about how many squares? · { k:"pk", th, U } how many fit? · { k:"pl", th } a real place
     ===================================================================== */
  const SR = [["cm", 6, 3, 2], ["cm", 8, 4, 2], ["m", 6, 3, 2], ["m", 10, 5, 2], ["cm", 10, 5, 2]];
  const DNL = { sweet:[["a sticker", 3, 2], ["an eraser", 5, 2], ["a name tag", 8, 5], ["a ticket", 6, 3], ["a label", 4, 3]], mild:[["a rug", 3, 2], ["a garden bed", 4, 2], ["a banner", 5, 1], ["a stage", 6, 4], ["a mat", 3, 1]], med:[["a table top", 1.5, .8], ["a window", 1.2, .9], ["a whiteboard", 2.4, 1.2], ["a notice board", 1.8, 1.1]] };
  const UP = { mild:[["a mat", 200, 150], ["a notice board", 200, 100], ["a banner", 400, 50], ["a rug", 300, 200]], med:[["a poster", 90, 50], ["a desk", 120, 60], ["a towel", 150, 80], ["a tray", 50, 40], ["a window", 80, 60]], spicy:[["a paddock", 400, 250], ["a school’s grounds", 250, 200], ["an orchard", 300, 150], ["a park", 150, 80], ["a sports field", 120, 70]] };
  const MX = [["a shelf", 2, "m", 45, "cm"], ["a ribbon", 3, "m", 5, "cm"], ["a hallway", 6, "m", 120, "cm"], ["a bench top", 3, "m", 60, "cm"], ["a bookmark", 15, "cm", 40, "mm"]];
  const MK = [["a paddock", "ha", "m", 50], ["a field", "ha", "m", 80], ["a vineyard", "ha", "m", 40], ["a table top", "m", "cm", 80], ["a garden bed", "m", "cm", 50]];
  /* slips. v and w: what it was and what was written; the right answer is worked out · se: what the wrong answer would look like */
  const WR = [
    { d:1, o:"a rug", a:3, b:2, U:"m", u:"cm", w:600, se:"600\u00a0cm² is a bit less than one sheet of A4 paper" },
    { v:5000, u:"m", U:"ha", w:50, se:"50\u00a0ha would be a square with sides of more than 700\u00a0m" },
    { d:1, v:4, U:"cm", u:"mm", w:40, se:"40\u00a0mm² isn’t even half of 1\u00a0cm²" },
    { d:1, v:2.5, U:"km", u:"ha", w:25, se:"25\u00a0ha is only a quarter of 1\u00a0km²" },
    { v:30000, u:"cm", U:"m", w:300, se:"300\u00a0m² is bigger than four classrooms" },
    { d:1, v:3, U:"ha", u:"m", w:300, se:"300\u00a0m² is smaller than a netball court" } ];
  /* which unit? ok: the ones people would use · bu: one that is far too big or too small */
  const PUh = [{ th:"door", C:["cm", "m", "ha"], ok:["m"], bu:"ha" }, { th:"stamp", C:["mm", "cm", "m"], ok:["cm", "mm"], bu:"m" }, { th:"room", C:["cm", "m", "km"], ok:["m"], bu:"km" }, { th:"card", C:["cm", "m", "ha"], ok:["cm"], bu:"m" }, { th:"rug", C:["mm", "m", "ha"], ok:["m"], bu:"ha" }, { th:"cpark", C:["cm", "ha", "km"], ok:["ha", "km"], bu:"cm" }, { th:"nsw", C:["m", "ha", "km"], ok:["km"], bu:"ha", y:"it is still a big number, but the others are much bigger." }, { th:"court", C:["cm", "m", "km"], ok:["m"], bu:"km" }];
  /* the same thing three ways, and two people who need it. The reason is about the person */
  const WU = [
    { th:"phone", C:["mm", "cm", "m"], A:{ t:"You are telling a friend how big it is", ok:["cm"], w:{ cm:"about 100 small squares, and you can picture that.", mm:"It is right, but 10\u202F500 of anything is hard to picture.", m:"It is right, but such a small part of 1 is hard to picture." } }, B:{ t:"You are ordering glass for 10\u202F000 phones, and the glass is sold in square metres", ok:["m"], w:{ m:"10\u202F000 × 0.0105 = 105, so you need 105\u00a0m².", cm:"You could, but then you would have to change it to square metres to order it.", mm:"You could, but then you would have to change it to square metres to order it." } } },
    { th:"card", C:["mm", "cm", "m"], l:"mild", A:{ t:"You are telling someone how much room it takes up in a wallet", ok:["cm"], w:{ cm:"about 46 small squares, and you can picture that.", mm:"It is right, but 4590 of anything is hard to picture.", m:"It is right, but such a small part of 1 is hard to picture." } }, B:{ t:"You are designing a picture for it, and the printer works in millimetres", ok:["mm"], w:{ mm:"it matches the measurements that the printer uses.", cm:"It would work, but the printer’s measurements are all in millimetres.", m:"It would work, but the printer’s measurements are all in millimetres." } } },
    { th:"desk", C:["mm", "cm", "m"], l:"mild", A:{ t:"You are choosing between two desks in a shop", ok:["cm", "m"], w:{ cm:"as long as both desks are in the same unit, you can compare them.", m:"as long as both desks are in the same unit, you can compare them.", mm:"It is right, but 720\u202F000 is hard to picture, and hard to say." } }, B:{ t:"You are painting 50 desks, and a tin of paint covers 12\u00a0m²", ok:["m"], w:{ m:"50 × 0.72 = 36, so you need 3 tins.", cm:"You could, but then you would have to change it to square metres to see how many tins.", mm:"You could, but then you would have to change it to square metres to see how many tins." } } },
    { th:"block", C:["cm", "m", "ha"], A:{ t:"You are selling the house block", ok:["m"], w:{ m:"500 squares that are 1\u00a0m along each side. People can pace that out.", cm:"It is right, but nobody can picture 5 million of anything.", ha:"It is right, but such a small part of 1 is hard to picture." } }, B:{ t:"You are planning a new suburb, and all of the land is measured in hectares", ok:["ha"], w:{ ha:"each block is 0.05\u00a0ha, so 20 of them make 1 ha.", m:"You could, but then you would have to change it to hectares to compare.", cm:"You could, but then you would have to change it to hectares to compare." } } },
    { th:"farm", C:["m", "ha", "km"], l:"spicy", A:{ t:"You are selling the paddock", ok:["ha"], w:{ ha:"10 is easy to say, and farm land is usually sold in hectares.", m:"It is right, but 100\u202F000 of anything is hard to picture.", km:"It is right, but a hectare gives a whole number that is easier to picture." } }, B:{ t:"You are spreading fertiliser, and the bag says 20 g for each square metre", ok:["m"], w:{ m:"100\u202F000 × 20 g = 2\u202F000\u202F000 g, and that is 2 tonnes.", ha:"You could, but the bag gives an amount for each square metre.", km:"You could, but the bag gives an amount for each square metre." } } },
    { th:"cpark", C:["m", "ha", "km"], l:"spicy", A:{ t:"You are writing a sign for the park gate", ok:["ha", "km"], w:{ ha:"189 is a number that people can read at a glance.", km:"1.89 is short, and people know how far a kilometre is.", m:"It is right, but nearly 2 million of anything is hard to picture." } }, B:{ t:"You are comparing it with a city, and the city’s area is in square kilometres", ok:["km"], w:{ km:"then both of them are in the same unit.", ha:"You could, but then one of them would have to be changed first.", m:"You could, but then one of them would have to be changed first." } } } ];
  /* can it be right? r: the unit it should be · is: what would be that size */
  const RS = [{ th:"door", w:"cm", r:"m", sm:1, is:"a small button" }, { th:"stamp", w:"m", r:"cm", is:"a small bedroom" }, { th:"desk", w:"ha", r:"m", is:"a school’s sports field" }, { th:"court", w:"cm", r:"m", sm:1, is:"a tea tray" }, { th:"a4", w:"m", r:"cm", is:"a big house block" }, { th:"farm", w:"m", r:"ha", sm:1, is:"a small bedroom" }];
  const CP = { med:[[[2, "m"], [15000, "cm"]], [[5, "cm"], [450, "mm"]], [[.3, "m"], [4000, "cm"]], [[1.2, "m"], [9500, "cm"]], [[60, "cm"], [6000, "mm"]]], spicy:[[[3, "ha"], [25000, "m"]], [[.2, "km"], [25, "ha"]], [[120, "ha"], [1.5, "km"]], [[.5, "km"], [50, "ha"]], [[.8, "ha"], [9000, "m"]]] };
  const HO = { sweet:[["rug", "m"], ["room", "m"], ["stamp", "cm"]], mild:[["a4", "cm"], ["door", "m"], ["card", "cm"], ["court", "m"], ["phone", "cm"]] };
  function mk1(l){
    if(l === "sweet") return Math.random() < .4 ? { k:"fi", U:"cm", u:"mm" } : (([u, n, c, r]) => ({ k:"sr", u, n, c, r }))(pick(SR)); if(l === "mild"){ const z = rnd(0, 3); return z === 0 ? { k:"fi", U:"m", u:"cm" } : z === 1 ? { k:"on", U:"m", u:"cm" } : z === 2 ? { k:"on", U:"cm", u:"mm" } : { k:"pt", U:"cm", u:"mm", f:pick([.5, .1, .2]) }; }
    if(l === "med"){ const z = rnd(0, 3); return z === 0 ? { k:"fi", U:"ha", u:"m" } : z === 1 ? { k:"fi", U:"km", u:"ha" } : { k:"pt", U:"m", u:"cm", f:pick([.5, .25, .75, .1, .2]) }; }
    const z = rnd(0, 3); return z === 0 ? { k:"fi", U:"km", u:"m" } : z === 1 ? { k:"on", U:"ha", u:"m" } : z === 2 ? { k:"pt", U:"ha", u:"m", f:pick([.5, .25, .75, .1, .2]) } : { k:"pt", U:"km", u:"ha", f:pick([.5, .1, .2]) };
  }
  const dnQ = (z, U, u) => ({ k:"dn", o:z[0], a:z[1], b:z[2], U, u }), upQ = (z, u, U) => ({ k:"up", o:z[0], a:z[1], b:z[2], u, U }), mxQ = z => ({ k:"mx", o:z[0], a:z[1], U:z[2], b:z[3], u:z[4] }), mkQ = z => ({ k:"mk", o:z[0], U:z[1], u:z[2], a:z[3] });
  function mk2(l){
    if(l === "sweet") return Math.random() < .6 ? dnQ(pick(DNL.sweet), "cm", "mm") : { k:"up", A:pick([200, 400, 700, 900, 1200]), u:"mm", U:"cm" }; if(l === "mild") return Math.random() < .6 ? dnQ(pick(DNL.mild), "m", "cm") : upQ(pick(UP.mild), "cm", "m");
    if(l === "med"){ const z = rnd(0, 4); return z === 0 ? dnQ(pick(DNL.med), "m", "cm") : z === 1 ? mxQ(pick(MX)) : z === 2 ? { k:"wr", i:pick([0, 2, 4]) } : z === 3 ? { k:"up", A:pick([25000, 6000, 4500, 12000, 3500]), u:"cm", U:"m" } : upQ(pick(UP.med), "cm", "m"); }
    const z = rnd(0, 4); return z === 0 ? upQ(pick(UP.spicy), "m", "ha") : z === 1 ? { k:"cd", v:pick([3.2, .8, 1.5, .25]), U:"km", u:"ha" } : z === 2 ? { k:"cd", v:pick([2.5, .4, 3.6, .06]), U:"ha", u:"m" } : z === 3 ? { k:"wr", i:pick([1, 3, 5]) } : mkQ(pick(MK));
  }
  function mk3(l){
    if(l === "sweet") return { k:"pu", i:rnd(0, PUh.length - 1) }; if(l === "mild") return Math.random() < .6 ? { k:"rs", i:rnd(0, RS.length - 1) } : { k:"wu", i:pick([1, 2]) }; const cp = z => ({ k:"cp", A:z[0].slice(), B:z[1].slice() });
    return l === "med" ? Math.random() < .5 ? { k:"wu", i:pick([0, 3]) } : cp(pick(CP.med)) : Math.random() < .45 ? { k:"wu", i:pick([4, 5]) } : cp(pick(CP.spicy));
  }
  function mk4(l){ if(l === "sweet" || l === "mild"){ const z = pick(HO[l]); return { k:"ho", th:z[0], u:z[1] }; } return l === "med" ? pick([{ k:"pk", th:"court", U:"ha" }, { k:"pk", th:"block", U:"ha" }, { k:"pk", th:"pool", U:"ha" }, { k:"pk", th:"a4", U:"m" }]) : { k:"pl", th:pick(["cpark", "lhi", "rnp"]) }; }
  const LEVS = ["sweet", "mild", "med", "spicy"];
  function makeQ(tab, set){ const l = set.lev === "mix" ? pick(LEVS) : set.lev, q = [mk1, mk2, mk3, mk4][tab - 1](l, set); q.tab = tab; q.l = l; return q; }
  const FIRST = {
    1:{ sweet:{ k:"sr", u:"cm", n:6, c:3, r:2 }, mild:{ k:"fi", U:"m", u:"cm" }, med:{ k:"fi", U:"ha", u:"m" }, spicy:{ k:"pt", U:"ha", u:"m", f:.25 } },
    2:{ sweet:dnQ(DNL.sweet[0], "cm", "mm"), mild:dnQ(DNL.mild[0], "m", "cm"), med:upQ(UP.med[0], "cm", "m"), spicy:mkQ(MK[0]) },
    3:{ sweet:{ k:"pu", i:0 }, mild:{ k:"rs", i:0 }, med:{ k:"wu", i:0 }, spicy:{ k:"cp", A:[3, "ha"], B:[25000, "m"] } },
    4:{ sweet:{ k:"ho", th:"rug", u:"m" }, mild:{ k:"ho", th:"a4", u:"cm" }, med:{ k:"pk", th:"court", U:"ha" }, spicy:{ k:"pl", th:"cpark" } } };
  const OPEN = { 1:"mild", 2:"mild", 3:"med", 4:"med" }, DEFQ = {}; TABS.forEach(t => { DEFQ[t] = () => { const l = S.set.lev === "mix" ? OPEN[t] : S.set.lev; return Object.assign(jcp(FIRST[t][l]), { tab:t, l }); }; });
  const qSig = q => JSON.stringify(Object.assign({}, q, { l:0, own:0 })), okQ = () => ({ ok:true });
  const ST3 = false, outcomeOf = () => ST3 ? ["MA3-2DS-02", "Selects and uses the appropriate unit to calculate areas, including areas of rectangles"] : ["MA4-ARE-C-01", "Applies knowledge of area and composite area involving triangles, quadrilaterals and circles to solve problems"];
  /* what a question comes to: every picture, answer and check uses these */
  function derive(q){
    const R = {}, U = q.U, u = q.u; if(U && u){ R.n = nAl(U, u); R.N = nIn(U, u); R.sU = sdU(U); R.su = sdU(u); }
    switch(q.k){
      case "pt": R.rows = r6(q.f * R.n); R.c = r6(q.f * R.N); break;
      case "dn": R.a2 = p10(q.a * R.n, 0); R.b2 = p10(q.b * R.n, 0); R.A = p10(q.a * q.b, 0); R.A2 = p10(R.a2 * R.b2, 0); break;
      case "up": R.A = q.a ? p10(q.a * q.b, 0) : q.A; R.V = cvA(R.A, u, U); if(q.a){ R.a2 = +(q.a / R.n).toPrecision(12); R.b2 = +(q.b / R.n).toPrecision(12); } R.rows = +(R.A / R.n).toPrecision(12); break;
      case "cd": R.V = p10(q.v * R.N, 0); break;
      case "mx": R.a2 = p10(q.a * R.n, 0); R.b2 = +(q.b / R.n).toPrecision(12); R.As = p10(R.a2 * q.b, 0); R.Ab = p10(q.a * R.b2, 0); break;
      case "mk": R.b = +(R.N / q.a).toPrecision(12); break;
      case "wr": { const z = WR[q.i]; R.z = z; R.dn = !!z.d; R.A = z.a ? z.a * z.b : z.v; R.n = nAl(z.U, z.u); R.N = nIn(z.U, z.u); R.from = R.dn ? z.U : z.u; R.to = R.dn ? z.u : z.U; R.V = cvA(R.A, R.from, R.to); break; }
      case "pu": R.z = PUh[q.i]; R.th = R.z.th; break; case "wu": R.z = WU[q.i]; R.th = R.z.th; break; case "rs": R.z = RS[q.i]; R.th = R.z.th; R.v = inU(R.th, R.z.r); break;
      case "cp": { const [a, b] = [q.A, q.B]; R.u = UN[a[1]].e < UN[b[1]].e ? a[1] : b[1]; R.U = R.u === a[1] ? b[1] : a[1]; R.a = cvA(a[0], a[1], R.u); R.b = cvA(b[0], b[1], R.u); R.w = near(R.a, R.b) ? "c" : R.a > R.b ? "a" : "b"; R.ch = R.u === a[1] ? "B" : "A"; break; }
      case "ho": { const t = TH[q.th]; R.su = sdU(u); R.x = +(t.w / R.su).toPrecision(9); R.y = +(t.h / R.su).toPrecision(9); R.c = Math.max(1, Math.round(R.x)); R.r = Math.max(1, Math.round(R.y)); R.v = inU(q.th, u); R.ex = isInt(R.x) && isInt(R.y); break; }
      case "pk": { const t = TH[q.th]; R.sU = sdU(U); R.c = Math.floor(R.sU / t.w + 1e-9); R.r = Math.floor(R.sU / t.h + 1e-9); R.wh = R.c * R.r; R.v = R.sU * R.sU / thA(t); R.ex = near(R.v, R.wh); break; }
      case "pl": R.v = inU(q.th, "ha"); R.km = inU(q.th, "km"); R.mc = 1.8; R.t = R.v / R.mc; break;
    }
    return R;
  }
  const sig1 = v => { const p = Math.pow(10, Math.floor(Math.log10(v))); return Math.round(v / p) * p; };

  /* =====================================================================
     THE STEPS. st0: the picture when a step arrives (else as it was) · stV(v): the picture after that choice · fin: the picture when nobody chose
     ===================================================================== */
  const REVEAL = [], fdOf = (id, z) => { if(!S.fd || S.fd.key !== qKey) S.fd = { key:qKey }; return S.fd[id] || (S.fd[id] = Object.assign({}, z || {})); };
  const Y = (words, why) => [words, Yes(why)];
  const live = (add, tip) => add("live", "Explore", tip, liveD()), ms = (n, o) => Object.assign(o, { ms:n });
  const callS = (add, q0, tip, st0, q, W) => add("gs", "What do you think?", tip || "There is no need to be sure yet.", { dur:700, st0, ask:{ q, keep:true, hold:true, ok:"a", why:{}, opts:shufBy(q0, Object.keys(W).map(k => [k, W[k]]), "gs") } });
  const temS = (add, q, opts, o) => add("tm", "What would you say?", "A student has a reason.", Object.assign({ ask:askD(q, opts) }, o || {}));

  /* ---------------- pictures ---------------- */
  /* one big square, and what fills it */
  const BG = (U, u, o) => Object.assign({ m:"un", W:sdU(U), H:sdU(U), U, u, one:1, art:"s_" + U, lb:lnT(1, U), ls:lnT(1, U), wl:`${nAl(U, u)} rows`, wr:`${nAl(U, u)} in a row`, tx:[""] }, o || {});
  /* v big squares, side by side and then up: whole numbers and parts */
  function TL(v, U, u, o){ const s = sdU(U), c = Math.max(1, Math.ceil(v - 1e-9)); if(c > 24) return Object.assign({ m:"un", W:Math.sqrt(v) * s, H:Math.sqrt(v) * s, u:U, gd:1, cv:1, tx:[""] }, o || {}); const nx = c <= 3 ? c : c <= 8 ? Math.ceil(c / 2) : Math.ceil(Math.sqrt(c * 1.5)); return Object.assign({ m:"un", W:nx * s, H:Math.ceil(c / nx) * s, U, u, gd:1, fb:v, tx:[""] }, o || {}); }
  /* a rectangle with its sides in U; the lines of the big squares are heavier */
  const longer = A => A.reduce((a, b) => txW(b, 1) > txW(a, 1) ? b : a, "");
  const RC = (a, b, U, u, o) => Object.assign({ m:"un", W:a * sdU(U), H:b * sdU(U), U, u, lb:lnT(a, U), ls:lnT(b, U), tx:[""] }, o || {});

  /* ---------------- tab 1: how many small squares fill the big one? ---------------- */
  function stepsFi(add, q, R, set){
    const { U, u } = q, { n, N:T } = R, M = mny(u), F = o => BG(U, u, o), W = { a:N(T), b:N(n === 1000 ? 10000 : n === 100 ? 1000 : 10), c:N(n === 10 ? 1000 : n) }, bg = `1 ${UN[U].sq}`, bw = bgW(U), lo = n / 10, half = `${n} in a row`, Z0 = n < 100 ? F({ gd:1, nb:1, one:0 }) : F({ zc:1, zk:12, gd:1, nb:1, one:0, lb:null, ls:null, art:null });
    if(set.what) callS(add, q, "", F(), `How many ${M} fill ${bw}?`, W);
    add("r1", "Fill one row", n < 100 ? `Start in the corner. Each square is ${lnT(1, u)} along the bottom.` : `This is one corner of it, up close. Each square is ${lnT(1, u)} along the bottom.`, { dur:n < 100 ? 700 : 1500, st0:Z0, ask:ms(2000, askD(`How many ${M} fit along the bottom of ${bw}?`, [Y(N(n), `${sdH(U, u)}.`), [N(lo), `${lo === 1 ? "One" : N(lo)} would only reach ${fL(lo * R.su)}.`], [N(n * 10), `${N(n * 10)} would reach ${fL(n * 10 * R.su)}. That is too far.`]])), stV:z => z === "a" ? F({ hr:1, gd:1, rr:half }) : Z0, fin:() => F({ hr:1, gd:1, rr:half }), w:[LINE(`One row: ${N(n)}`, { gate:"r1" })] });
    add("rw", "Now the rows", "Put another row on top, and another.", { ask:ms(2600, askD(`How many rows like this one will fill it?`, [Y(N(n), "it is a square, so it is as tall as it is wide."), [N(lo), `${lo === 1 ? "One row would" : `${N(lo)} rows would`} only reach ${fL(lo * R.su)} up the side.`], [N(n * 10), `${N(n * 10)} rows would go up ${fL(n * 10 * R.su)}. That is too far.`]])), stV:z => z === "a" ? F({ hr:1, gd:1, rr:half, fb:1, ls:`${n} rows` }) : F({ hr:1, gd:1, rr:half }), fin:() => F({ hr:1, gd:1, rr:half, fb:1, ls:`${n} rows` }), w:[LINE(`Rows: ${N(n)}`, { gate:"rw" })] });
    const E = `${bg} = ${aT(T, u)}`, AL = F({ hr:1, gd:1, rr:half, fb:1, ls:`${n} rows`, tx:[[E, "g"]] });
    add("al", "Count them all", `${n} rows of ${n}.`, { back:set.what ? calledBack("gs", W, "a") : undefined, ask:ms(700, askD(`So how many ${M} fill ${bw}?`, [Y(N(T), `${N(n)} rows of ${N(n)}: ${N(n)} × ${N(n)}.`), [N(2 * n), `That adds ${n} and ${n}. There are ${n} rows with ${n} in each, so multiply.`], [N(n), "That is only the first row."]])), stV:z => z === "a" ? AL : F({ hr:1, gd:1, rr:half, fb:1, ls:`${n} rows` }), fin:() => AL, w:[LINE(`${N(n)} × ${N(n)} = ${N(T)}`, { gate:"al" }), LINE(EL(`${bg} = ${aH(T, u)}`), { gate:"al", ans:true })] });
    if(set.what) add("wy", "Why isn’t it the same number?", `Look at one row, and at all of them.`, { dur:900, st0:F({ hr:1, gd:1, rr:half, tx:[""] }), ask:askD(U === "ha" ? `A hectare is 100\u00a0m along each side. So why isn’t it 100\u00a0m²?` : u === "ha" ? "10 hectares fit along 1 km. So why isn’t 1\u00a0km² the same as 10\u00a0ha?" : `1 ${U} = ${N(n)} ${u}. So why isn’t ${bg} = ${aH(n, u)}?`, [Y(`${N(n)} ${sqs(u)} only make the first row`, `there are ${N(n)} rows like it.`), ["Because you have to double it", `Twice ${N(n)} is only two rows.`], ["It is. They are the same", `${N(n)} ${sqs(u)} are only one ${n > 10 ? "thin " : ""}row of the picture.`]]), w:[SENT(U === "ha" || u === "ha" ? `A row is ${N(n)}, and there are ${N(n)} rows.` : `Along a side it is × ${N(n)}. For an area it is × ${N(n)} twice: once along, and once up.`, { gate:"wy" })] });
    if(set.tem){ const D = Object.assign(F({ W:2 * R.sU, H:2 * R.sU, one:0, art:null, lb:lnT(2, U), ls:lnT(2, U), wr:"" })); temS(add, U === "ha" ? "A student says that a square paddock with sides of 200\u00a0m is 2 ha. What would you say?" : `A student says that a square with sides of ${lnT(2, U)} is 2 ${UN[U].sq}. What would you say?`, [Y(`It is 4 ${UN[U].sq}: 2 rows of 2`, "both sides are twice as long."), ["That is right", `2 ${UN[U].sq} is only one of the two rows.`], [`It is 8 ${UN[U].sq}`, "Count the big squares: 2 rows of 2 makes 4."]], { st0:D }); }
    live(add, `Drag the blue dot to fill a big square, row by row.`);
  }
  /* ---------------- tab 1, Sweet: which one is 6\u00a0cm²? ---------------- */
  function stepsSr(add, q, R, set){
    const { u, n, c, r } = q, s = sdU(u), un = UN[u].sq, F = (a, b, o) => Object.assign({ m:"un", W:a * s, H:b * s, u, gd:1, tx:[""], wl:lnT(n, u) }, o || {}), O = { W:s, H:s, u, m:"un", one:1, tx:[""], wl:lnT(n, u) };
    add("wh", `Which one is ${n} ${un}?`, "Count the squares. More than one can be right.", { dur:700, st0:O, ask:Object.assign(ms(900, askD(`Each small square is 1 ${un}. Which one is ${n} ${un}? More than one can be right.`, [[`${n} squares in a row`, `Yes: ${n} squares. It is ${lnT(n, u)} by ${lnT(1, u)}.`, sqT(n, 1)], [`${r} rows of ${c} squares`, `Yes: ${n} squares. It is ${lnT(c, u)} by ${lnT(r, u)}.`, sqT(c, r)], [`${n} rows of ${n} squares`, `Count one row, and then the rows. That is ${n} rows of ${n}, so it is ${n * n} ${un}.`, sqT(n, n)]])), { also:["b"] }), stV:z => z === "a" ? F(n, 1, { cv:1 }) : z === "b" ? F(c, r, { cv:1 }) : F(n, n), fin:() => F(c, r, { cv:1 }), w:[LINE(`${n} squares: ${n} ${un}`, { gate:"wh" })] });
    add("nx", `What does ${n} ${un} tell you?`, "The little 2 says that you are counting squares.", { ask:askD(`What does “${n} ${un}” tell you?`, [Y(`${n} squares would cover it, and each one is ${lnT(1, u)} by ${lnT(1, u)}`, "it says how much is covered, not what shape it is."), [`It is ${lnT(n, u)} along each side`, `That is a length. A square with sides of ${lnT(n, u)} has ${n} rows of ${n}.`], ["It is a rectangle", `It could be any shape. ${n} squares can go anywhere, and they can be cut up.`]]), w:[SENT(`${n} ${un} means as much as ${n} squares cover, in any shape.`, { gate:"nx" })] });
    add("sq", "And the big square?", `Its sides are ${lnT(n, u)}.`, { dur:900, st0:F(n, n, { lb:lnT(n, u), ls:lnT(n, u) }), ask:ms(900, askD(`What is the area of a square with sides of ${lnT(n, u)}?`, [Y(`${n * n} ${un}`, `${n} rows of ${n}.`), [`${n} ${un}`, `That is only the first row.`], [`${4 * n} ${un}`, `${4 * n} ${u} is the distance round the edge. Count the squares that cover it.`]])), stV:z => F(n, n, { lb:lnT(n, u), ls:lnT(n, u), cv:z === "a" ? 1 : 0, tx:[z === "a" ? [`${n} × ${n} = ${n * n} ${un}`, "g"] : ""] }), fin:() => F(n, n, { lb:lnT(n, u), ls:lnT(n, u), cv:1, tx:[[`${n} × ${n} = ${n * n} ${un}`, "g"]] }), w:[LINE(EL(`${n} × ${n} = ${n * n} ${un}`), { gate:"sq", ans:true })] });
    if(set.tem) temS(add, `A student says that a shape with an area of ${n} ${un} has to have straight sides. What would you say?`, [Y("Any shape can have that area", "a puddle has an area. You can cut squares up to cover it."), ["That is right", "Squares can be cut up, so they can cover a shape with curved sides."], ["It has to be a square", `${n} squares can go in a row, or in ${r} rows of ${c}.`]]);
    live(add, "Drag the blue dot to fill a big square, row by row.");
  }
  /* ---------------- tab 1: part of it is covered ---------------- */
  function stepsPt(add, q, R, set){
    const { U, u, f } = q, { n, N:T, rows:k, c } = R, M = mny(u), bg = `1 ${UN[U].sq}`, bw = bgW(U), fw = FRW[f], F = o => BG(U, u, Object.assign({ art:null, one:0, gd:1 }, o || {})), P0 = F({ fb:f }), P1 = F({ fb:f, ls:`${rwW(k)}`, lh:f * R.sU, wl:`${n} rows` });
    add("wh", "All of it first", `Fill the whole of ${bw}.`, { dur:700, st0:P0, ask:ms(900, askD(`How many ${M} would cover all of ${bw}?`, [Y(N(T), `${N(n)} rows of ${N(n)}.`), [N(n), "That is only one row."], [N(2 * n), `That adds. There are ${N(n)} rows with ${N(n)} in each, so multiply.`]])), w:[LINE(EL(`${bg} = ${aH(T, u)}`), { gate:"wh" })] });
    add("rw", "Which rows?", `${up1(fw)} of the rows are covered.`, { ask:ms(900, askD(`How many rows is ${fw} of it?`, [Y(N(k), `${fw} of ${N(n)} rows.`), [N(n), "That is all of the rows."], [N(c), `That is how many squares. There are only ${N(n)} rows.`], [N(2 * k), `${N(2 * k)} rows would be twice as much.`]])), stV:z => z === "a" ? P1 : P0, fin:() => P1, w:[LINE(`${rwW(k)} of ${N(n)}`, { gate:"rw" })] });
    const E = `${N(f)} ${UN[U].sq} = ${aT(c, u)}`, A = Object.assign({}, P1, { tx:[[E, "g"]] }); add("al", "Count the squares", `${rwW(k)}, with ${N(n)} in each.`, { ask:ms(700, askD(`So how many ${M} is ${fw} of ${bw}?`, [Y(N(c), `${rwW(k)} of ${N(n)}.`), [N(k), `That is how many rows. There are ${N(n)} squares in each one.`], [N(k * k), `That is ${rwW(k)} of ${N(k)}. Every row still has ${N(n)}.`], [N(2 * c), `That would be ${N(2 * k)} rows.`]])), stV:z => z === "a" ? A : P1, fin:() => A, w:[LINE(EL(`${N(f)} ${UN[U].sq} = ${aH(c, u)}`), { gate:"al", ans:true })] });
    if(set.what && F2W[r6(f * f)]){ const w = lnT(f, U), d = r6(f * f), Q = F({ W:f * R.sU, H:f * R.sU, U:null, fu:U, lb:w, ls:w, gd:1 }), Q2 = Object.assign({}, Q, { cv:1 }); add("hs", f === .5 ? "What if you halve the sides?" : "What if you do that to the sides?", `Each side is ${fw} as long.`, { dur:1000, st0:Q, ask:ms(900, askD(`Is a square with sides of ${w} ${fw} of ${bw} as well?`, [Y(`No, it is ${F2W[d]}`, `it is ${fw} as wide and ${fw} as tall.`), [`Yes, because ${w} is ${fw} of ${lnT(1, U)}`, `Both sides are shorter, so it is less than ${fw} of the big square.`], ["You can’t tell", `You can. It is ${rwW(k)} of ${N(k)}, and ${bw} is ${N(n)} rows of ${N(n)}.`]])), stV:z => z === "a" ? Q2 : Q, fin:() => Q2, w:[SENT(`Sides of ${w} make ${aH(k * k, u)}. That is ${F2W[d]} of ${bw}.`, { gate:"hs" })] }); }
    if(set.tem) temS(add, `A student says ${fw} of ${bw} has to be a rectangle like the one in the picture. What would you say?`, [Y(`Any ${N(c)} of the squares would do`, "it is how many squares that matters, not where they are."), ["That is right", "Move some of the squares. It still takes the same number."], [`It has to be a square`, `${N(c)} squares can be in any shape.`]], { st0:A });
    live(add, "Drag the blue dot to fill a big square, row by row.");
  }
  /* ---------------- tab 1: someone counted only one row ---------------- */
  function stepsOn(add, q, R, set){
    const { U, u } = q, { n, N:T } = R, M = mny(u), bg = `1 ${UN[U].sq}`, F = o => BG(U, u, o), half = `${n} in a row`, H1 = F({ hr:1, gd:1, rr:half }), E = `${bg} = ${aT(T, u)}`, H2 = F({ hr:1, gd:1, rr:half, fb:1, ls:`${n} rows` }), H3 = Object.assign({}, H2, { tx:[[E, "g"]] });
    add("ct", "What did they count?", `They wrote ${bg} = ${aH(n, u)}.`, { dur:700, st0:F({ gd:1 }), ask:ms(1400, askD(`What did they count to get ${N(n)}?`, [Y("Only the squares along the bottom", `that is one row of ${N(n)}.`), ["All of the squares", `Cover the rest as well. There are many more than ${N(n)}.`], ["The squares round the edge", `There are ${N(4 * n - 4)} of those.`]])), stV:z => z === "a" ? H1 : F({ gd:1 }), fin:() => H1, w:[LINE(`One row: ${N(n)}`, { gate:"ct" })] });
    add("rw", "What did they miss?", "Look above the first row.", { ask:ms(2200, askD("How many rows are there altogether?", [Y(N(n), "it is as tall as it is wide."), [N(n / 10), n === 10 ? "That is the row they counted. Look above it." : `They would only reach ${fL(n / 10 * R.su)} up the side.`], [N(2), "Look how thin one row is. Two rows leave most of it empty."]])), stV:z => z === "a" ? H2 : H1, fin:() => H2, w:[LINE(`Rows: ${N(n)}`, { gate:"rw" })] });
    add("fx", "Put it right", `${N(n)} rows of ${N(n)}.`, { ask:ms(700, askD("What should they have written?", [Y(EL(`${bg} = ${aH(T, u)}`), `${N(n)} × ${N(n)} = ${N(T)}.`), [EL(`${bg} = ${aH(2 * n, u)}`), `That adds ${N(n)} and ${N(n)}. It is ${N(n)} rows of ${N(n)}.`], [EL(`${bg} = ${aH(T * 10, u)}`), `${N(n)} × ${N(n)} is ${N(T)}.`]])), stV:z => z === "a" ? H3 : H2, fin:() => H3, w:[LINE(EL(`${bg} = ${aH(T, u)}`), { gate:"fx", ans:true })] });
    if(set.what) add("wy", `Where is ${N(n)} right?`, "Think about lengths.", { ask:askD(`What is ${N(n)} the right number for?`, [Y(U === "ha" ? "The length of one side, in metres" : `A length: ${lnT(1, U)} = ${N(n)} ${u}`, "that is a line, not a square."), ["Nothing. It is just wrong", "It is right for the length of one side."], ["Half of the square", `Half of it is ${N(T / 2)} squares.`]]), w:[SENT(`Lengths: × ${N(n)}. Areas: × ${N(n)}, and × ${N(n)} again.`, { gate:"wy" })] });
    live(add, "Drag the blue dot to fill a big square, row by row.");
  }

  /* ---------------- tab 2: the sides first, then the area in a smaller unit ---------------- */
  function stepsDn(add, q, R, set){
    const { o, a, b, U, u } = q, { n, N:T, a2, b2, A, A2 } = R, ob = up1(o), th = o.replace(/^an? /, ""), wl = longer([lnT(b, U), lnT(b2, u)]), whl = isInt(a) && isInt(b), F = z => RC(a, b, U, u, Object.assign({ wl }, z || {})), P1 = F({ lb:lnT(a2, u), ls:lnT(b2, u), gd:1 }), P2 = Object.assign({}, P1, { cv:1, tx:[[`${N(a2)} × ${N(b2)} = ${aT(A2, u)}`, "g"]] }), P3 = F({ gd:1, tx:[`${N(a)} × ${N(b)} = ${aT(A, U)}`] }), P4 = Object.assign({}, P3, whl ? { fb:A } : { cv:1 }, { tx:[[`${aT(A, U)} = ${aT(A2, u)}`, "g"]] });
    if(set.what) add("gu", "More, or fewer?", "Think about the size of the squares.", { dur:700, st0:F(), ask:askD(`You are going to cover it with ${mny(u)}, not ${mny(U)}. Will the number be bigger or smaller?`, [Y("Bigger", "the squares are smaller, so it takes more of them."), [`Smaller, because ${UN[u].sq} is smaller`, "The squares are smaller, so you need more of them to cover it."], [`The same, because it is the same ${th}`, `The ${th} is the same size, but you are counting smaller squares.`]]), w:[SENT("Smaller squares, so more of them.", { gate:"gu" })] });
    add("sd", "Change the sides first", `${up1(sdW(U))}.`, { dur:700, st0:F(), ask:ms(1300, askD(`What are the sides in ${UWD[u]}?`, [Y(`${lnH(a2, u)} by ${lnH(b2, u)}`, `${lnH(1, U)} is ${lnH(n, u)}.`), [n === 10 ? `${lnH(a * 100, u)} by ${lnH(b * 100, u)}` : `${lnH(r6(a * 10), u)} by ${lnH(r6(b * 10), u)}`, `${lnH(1, U)} is ${lnH(n, u)}, not ${lnH(n === 10 ? 100 : 10, u)}.`], [`${lnH(a2, u)} by ${lnH(b, u)}`, "Both sides have to change."]])), stV:z => z === "a" ? P1 : F(), fin:() => P1, w:[LINE(EL(`${lnH(a, U)} by ${lnH(b, U)}`)), LINE(EL(`${lnH(a2, u)} by ${lnH(b2, u)}`), { gate:"sd" })] });
    add("ar", "Now the area", `${lnT(a2, u)} along, and ${lnT(b2, u)} up.`, { ask:ms(900, askD(`What is the area in ${UN[u].sq}?`, [Y(aH(A2, u), `${N(a2)} × ${N(b2)}.`), [aH(p10(A * n, 0), u), `That is ${N(A)} × ${N(n)}. Both sides changed, so it is × ${N(n)}, and × ${N(n)} again.`], [aH(p10(a2 + b2, 0), u), "That adds the sides. The area is rows of squares, so multiply."]])), stV:z => z === "a" ? P2 : P1, fin:() => P2, w:[LINE(EL(`${N(a2)} × ${N(b2)} = ${aH(A2, u)}`), { gate:"ar", ans:true })] });
    add("ot", "Check it the other way", `Find the area in ${UN[U].sq}, and change that.`, { dur:900, st0:P3, ask:ms(whl ? 2200 : 900, askD(`It is ${aH(A, U)}. How many ${UN[u].sq} is that?`, [Y(EL(`${N(A)} × ${N(T)} = ${N(A2)}`), `1 ${UN[U].sq} holds ${N(n)} rows of ${N(n)}.`), [EL(`${N(A)} × ${N(n)} = ${N(p10(A * n, 0))}`), `${N(n)} is only one row of 1 ${UN[U].sq}.`], [EL(`${N(A)} ÷ ${N(T)} = ${N(+(A / T).toPrecision(9))}`), "Smaller squares, so there are more of them. Multiply."]])), stV:z => z === "a" ? P4 : P3, fin:() => P4, w:[LINE(EL(`${N(A)} × ${N(T)} = ${N(A2)}`), { gate:"ot" }), LINE(EL(`${aH(A, U)} = ${aH(A2, u)}`), { gate:"ot" })] });
    if(set.tem) temS(add, `A student says you only have to change one side, because ${lnT(a2, u)} by ${lnT(b, U)} is the same ${th}. What would you say?`, [Y(`It is the same ${th}, but you can’t multiply ${N(a2)} by ${N(b)}`, `the pieces would be ${lnH(1, u)} by ${lnH(1, U)}, and they aren’t squares.`), [`That is right, so the area is ${aH(p10(a2 * b, 0), u)}`, `Those pieces are ${lnH(1, u)} by ${lnH(1, U)}. They aren’t ${mny(u)}.`], [`${lnT(a2, u)} by ${lnT(b, U)} is a different ${th}`, `It is the same size: ${lnH(a2, u)} is ${lnH(a, U)}.`]]);
    live(add, "Make a rectangle, and see it in both units.");
  }
  /* ---------------- tab 2: into a bigger unit ---------------- */
  function stepsUp(add, q, R, set){
    const { a, b, u, U } = q, { n, N:T, A, V, rows:k } = R, sided = !!a, o = q.o || "a shape", ob = sided ? up1(o) : "It", less = V < 1, wl = sided ? longer([lnT(b, u), lnT(R.b2, U === "ha" ? "m" : U), `${n} rows`]) : `${n} rows`, fits = sided && a * R.su <= R.sU + 1e-9 && b * R.su <= R.sU + 1e-9, F = z => sided ? Object.assign({ m:"un", W:a * R.su, H:b * R.su, u, gd:1, lb:lnT(a, u), ls:lnT(b, u), wl, tx:[""] }, z || {}) : BG(U, u, Object.assign({ art:null, gd:1, wl, fb:0 }, z || {})), T1 = o2 => TL(V, U, u, Object.assign({ wl, lb:V <= 1 ? lnT(1, U) : null }, o2 || {})), big = `1 ${UN[U].sq}`, cmpP = sided ? F(fits ? { fu:U } : { rf:U }) : BG(U, u, { art:null, gd:1, wl }), VA = [[`${aT(A, u)} = ${aT(V, U)}`, "g"]], P9 = T1({ tx:VA, ls:less && isInt(k) ? `${rwW(k)}` : null, lh:less ? V * R.sU : 0 });
    if(sided) add("ar", "The area first", `Use the sides that you have.`, { dur:700, st0:F(), ask:ms(700, askD(`What is the area in ${UN[u].sq}?`, [Y(aH(A, u), `${N(a)} × ${N(b)}.`), [aH(a + b, u), "That adds the sides. Multiply to count the squares."], [aH(2 * (a + b), u), `${N(2 * (a + b))} ${u} is the distance round the edge.`]])), stV:z => z === "a" ? F({ cv:1, tx:[`${N(a)} × ${N(b)} = ${aT(A, u)}`] }) : F(), fin:() => F({ cv:1, tx:[`${N(a)} × ${N(b)} = ${aT(A, u)}`] }), w:[LINE(EL(`${N(a)} × ${N(b)} = ${aH(A, u)}`), { gate:"ar" })] });
    if(set.what || !sided) add("gu", `More, or less, than ${big}?`, `${big} is ${aH(T, u)}.`, { dur:900, st0:cmpP, ask:askD(`Is ${aH(A, u)} more or less than ${big}?`, near(V, 1) ? [Y("It is the same", `${big} is ${aH(T, u)}.`), ["More", `${big} is ${aH(T, u)} too.`], ["Less", `${big} is ${aH(T, u)} too.`]] : [Y(less ? "Less" : "More", `${big} is ${aH(T, u)}, and ${N(A)} is ${less ? "less" : "more"} than that.`), [less ? "More" : "Less", `${big} is ${aH(T, u)}. ${N(A)} is ${less ? "less" : "more"} than that.`], [`You can’t tell from ${N(A)}`, `You can, if you know that ${big} is ${aH(T, u)}.`]]), w:[LINE(EL(`${big} = ${aH(T, u)}`), { gate:"gu" })] });
    if(less && isInt(k) && k >= 1) add("rw", `Put them in rows of ${N(n)}`, `One row of ${big} holds ${N(n)}.`, { ask:ms(1700, askD(`Put the ${N(A)} squares into ${big}, in rows of ${N(n)}. How many rows do they fill?`, [Y(N(k), `${N(A)} ÷ ${N(n)} = ${N(k)}.`), [N(p10(k * 10, 0)), `${N(p10(k * 10, 0))} rows of ${N(n)} would be ${N(p10(A * 10, 0))} squares.`], [N(+(k / 10).toPrecision(9)), `${N(+(k / 10).toPrecision(9))} rows of ${N(n)} would only be ${N(+(A / 10).toPrecision(9))} squares.`]])), stV:z => z === "a" ? T1({ ls:`${rwW(k)}`, lh:V * R.sU }) : cmpP, fin:() => T1({ ls:`${rwW(k)}`, lh:V * R.sU }), w:[LINE(`${rwW(k)} out of ${N(n)}`, { gate:"rw" })] });
    add("de", `So how many ${sqW(U)}?`, less ? `All ${N(n)} rows would be ${big}.` : `${big} takes ${N(T)}.`, { ask:ms(1500, askD(`What is ${aH(A, u)} in ${sqW(U)}?`, [Y(aH(V, U), less && isInt(k) && k >= 1 ? `${N(k)} of the ${N(n)} rows: ${N(A)} ÷ ${N(T)}.` : `${N(A)} ÷ ${N(T)}.`), [aH(+(A / n).toPrecision(9), U), `That is ÷ ${N(n)}, and ${N(n)} is only one row of ${big}. Divide by ${N(T)}.`], [aH(p10(V * 10, 0), U), `${aH(p10(V * 10, 0), U)} would be ${aH(p10(A * 10, 0), u)}.`], [aH(A, U), "The number can’t stay the same. The squares are bigger, so it takes fewer."]])), stV:z => z === "a" ? P9 : less && isInt(k) && k >= 1 ? T1({ ls:`${rwW(k)}`, lh:V * R.sU }) : cmpP, fin:() => P9, w:[LINE(EL(`${N(A)} ÷ ${N(T)} = ${N(V)}`), { gate:"de" }), LINE(EL(`${aH(A, u)} = ${aH(V, U)}`), { gate:"de", ans:true })] });
    if(sided && set.what){ const ha = U === "ha", x = R.a2, y = R.b2, G2 = F({ lb:ha ? `${N(x)} squares` : lnT(x, U), ls:ha ? N(y) : lnT(y, U), U, gd:0, wl:"", tx:[""] }), G3 = Object.assign({}, G2, { cv:1, tx:[[`${N(x)} × ${N(y)} = ${aT(V, U)}`, "g"]] }), bad = +(x * b).toPrecision(9); add("ck", "Check it with the sides", ha ? "A hectare is 100\u00a0m along each side." : `Change the sides to ${UWD[U]} first.`, { dur:900, st0:G2, ask:ms(800, askD(ha ? `${lnH(a, u)} is ${N(x)} hectares along, and ${lnH(b, u)} is ${N(y)} up. What does that make?` : `The sides are ${lnH(x, U)} and ${lnH(y, U)}. What does that make?`, [Y(EL(`${N(x)} × ${N(y)} = ${N(V)}`), `that is ${aH(V, U)} again.`), [EL(`${N(x)} × ${N(b)} = ${N(bad)}`), "Both sides have to be in the same unit."], [EL(`${N(x)} + ${N(y)} = ${N(+(x + y).toPrecision(9))}`), "Multiply the sides. Adding gives half of the distance round the edge."]])), stV:z => z === "a" ? G3 : G2, fin:() => G3, w:[LINE(EL(`${N(x)} × ${N(y)} = ${aH(V, U)}`), { gate:"ck" })] }); }
    if(!sided && set.what) add("ck", "Does it make sense?", "Think about the size of the squares.", { ask:askD("Why is the number smaller now?", [Y("The squares are bigger, so it takes fewer of them", "nothing was taken away. The area is the same."), ["The shape got smaller", "The shape is the same. Only the squares have changed."], ["It isn’t. It should be bigger", "Bigger squares, so fewer of them."]]) });
    if(set.tem) temS(add, `A student says ${aH(A, u)} must be big, because ${N(A)} is a big number. What would you say?`, [Y("It depends on how big the squares are", `it is only ${aH(V, U)}.`), ["That is right", `It is the same as ${aH(V, U)}. The number changes with the unit.`], [`${N(A)} isn’t a big number`, "It can be. But you can’t say how big the shape is until you know the unit."]]);
    live(add, "Make a rectangle, and see it in both units.");
  }
  /* ---------------- tab 2, Spicy: an area with no sides, into a smaller unit ---------------- */
  function stepsCd(add, q, R, set){
    const { v, U, u } = q, { n, N:T, V } = R, big = `1 ${UN[U].sq}`, P0 = TL(v, U, u, { fb:0, gd:0, one:1 }), P1 = TL(v, U, u, {}), P2 = Object.assign({}, P1, { tx:[[`${aT(v, U)} = ${aT(V, u)}`, "g"]] });
    if(set.what) add("gu", "More, or fewer?", "Think about the size of the squares.", { dur:700, st0:P0, ask:askD(`Change ${aH(v, U)} to ${sqW(u)}. Will the number be bigger or smaller?`, [Y("Bigger", `${UN[u].nm} is smaller than ${UN[U].nm}, so it takes more of them.`), ["Smaller", `${up1(UN[u].nm)} is smaller, so you need more of them.`], ["The same", "The land is the same size, but the squares aren’t."]]), w:[SENT("Smaller squares, so more of them.", { gate:"gu" })] });
    add("in", `What is in ${big}?`, `${up1(sdH(U, u))}.`, { dur:500, st0:P0, ask:ms(500, askD(`How many ${sqW(u)} are in ${big}?`, [Y(N(T), `${N(n)} rows of ${N(n)}.`), [N(n), "That is only one row."], [N(T * 10), `${N(n)} × ${N(n)} is ${N(T)}.`]])), w:[LINE(EL(`${big} = ${aH(T, u)}`), { gate:"in" })] });
    add("al", "Now all of it", `${v < 1 ? "Part of one of them" : `${N(v)} of them`}.`, { ask:ms(1700, askD(`So what is ${aH(v, U)} in ${sqW(u)}?`, [Y(aH(V, u), `${N(v)} × ${N(T)}.`), [aH(p10(v * n, 0), u), `That is × ${N(n)}, for one row. Multiply by ${N(T)}.`], [aH(+(v / T).toPrecision(9), u), "That divides. Smaller squares, so there are more of them."]])), stV:z => z === "a" ? P2 : P0, fin:() => P2, w:[LINE(EL(`${N(v)} × ${N(T)} = ${N(V)}`), { gate:"al" }), LINE(EL(`${aH(v, U)} = ${aH(V, u)}`), { gate:"al", ans:true })] });
    if(set.what) add("ck", "Check it backwards", `Start with ${aH(V, u)}.`, { ask:askD(`How can you check that ${aH(V, u)} is right?`, [Y(`Divide it by ${N(T)}, and see if you get ${N(v)}`, "changing back undoes it."), [`Divide it by ${N(n)}`, `That gives ${N(+(V / n).toPrecision(9))}. There are ${N(T)} in ${big}, not ${N(n)}.`], ["You can’t check it", "You can. Change it back again."]]), w:[LINE(EL(`${N(V)} ÷ ${N(T)} = ${N(v)}`), { gate:"ck" })] });
    if(set.tem) temS(add, `A student says ${big} = ${N(n)} ${UN[u].sq}, because there are ${N(n)} along a side. What would you say?`, [Y(`${N(n)} is only the first row`, `there are ${N(n)} rows, so it is ${N(T)}.`), ["That is right", `Fill the rest of the square: there are ${N(n)} rows.`], [`It should be ${N(2 * n)}`, `Two sides don’t make a square full. ${N(n)} rows of ${N(n)} do.`]]);
    live(add, "Make a rectangle, and see it in both units.");
  }
  /* ---------------- tab 2, Medium: two different units ---------------- */
  function stepsMx(add, q, R, set){
    const { o, a, U, b, u } = q, { n, N:T, a2, b2, As, Ab } = R, ob = up1(o), wl = longer([lnT(b, u), lnT(b2, U)]), F = z => Object.assign({ m:"un", W:a * R.sU, H:b * R.su, u, lb:lnT(a, U), ls:lnT(b, u), wl, tx:[""] }, z || {}), pu = F({ lb:lnT(a2, u), gd:1 }), pU = F({ ls:lnT(b2, U) }), bw = z => z === "a" ? pu : z === "b" ? pU : F(), un1 = () => S.votes.un === "b" ? pU : pu, AN = () => Object.assign({}, un1(), { cv:1, tx:[[S.votes.un === "b" ? `${N(a)} × ${N(b2)} = ${aT(Ab, U)}` : `${N(a2)} × ${N(b)} = ${aT(As, u)}`, "g"]] });
    add("mu", "Look at the units first", "One side is in one unit, and the other side is in another.", { dur:700, st0:F(), ask:askD(`Can you multiply ${N(a)} by ${N(b)} to get the area?`, [Y("No. The two sides are in different units", `each piece would be ${lnH(1, U)} by ${lnH(1, u)}, and that isn’t a square.`), [`Yes. It is ${aH(p10(a * b, 0), U)}`, `That would be ${lnH(a, U)} by ${lnH(b, U)}.`], [`Yes. It is ${aH(p10(a * b, 0), u)}`, `That would be ${lnH(a, u)} by ${lnH(b, u)}.`]]), w:[SENT("Both sides have to be in the same unit, so that the pieces are squares.", { gate:"mu" })] });
    add("un", "Choose a unit", "Either one will do, if both sides use it.", { ask:Object.assign(ms(900, askD("Which sides could you use? More than one can be right.", [Y(`${lnH(a2, u)} and ${lnH(b, u)}`, `both sides are in ${UWD[u]}.`), Y(`${lnH(a, U)} and ${lnH(b2, U)}`, `both sides are in ${UWD[U]}.`), [`${lnH(n === 100 ? p10(a * 10, 0) : p10(a * 100, 0), u)} and ${lnH(b, u)}`, `${lnH(1, U)} is ${lnH(n, u)}, so ${lnH(a, U)} is ${lnH(a2, u)}.`]])), { also:["b"] }), stV:bw, fin:() => pu, w:[LINE(() => S.votes.un === "b" ? EL(`${lnH(a, U)} by ${lnH(b2, U)}`) : EL(`${lnH(a2, u)} by ${lnH(b, u)}`), { gate:"un" })] });
    add("ar", "Now the area", "Multiply the two sides.", { dur:500, st0:un1, ask:Object.assign(ms(900, askD(`What is the area of the ${o.replace(/^an? /, "")}? More than one can be right.`, [Y(aH(As, u), `${N(a2)} × ${N(b)}, in ${mny(u)}.`), Y(aH(Ab, U), `${N(a)} × ${N(b2)}, in ${mny(U)}.`), [aH(As, U), `${N(As)} is how many ${mny(u)}.`]])), { also:["b"] }), stV:z => z === "a" || z === "b" ? AN() : un1(), fin:AN, w:[LINE(EL(`${N(a2)} × ${N(b)} = ${aH(As, u)}`), { gate:"ar", ans:true }), LINE(EL(`${N(a)} × ${N(b2)} = ${aH(Ab, U)}`), { gate:"ar", ans:true })] });
    add("eq", "Are they the same?", `${aH(As, u)}, and ${aH(Ab, U)}.`, { ask:askD(`Are ${aH(As, u)} and ${aH(Ab, U)} the same area?`, [Y("Yes", `1 ${UN[U].sq} is ${aH(T, u)}, and ${N(As)} ÷ ${N(T)} = ${N(Ab)}.`), [`No. ${N(As)} is much more`, `There are more of them because the squares are smaller.`], [`No. It should be ${aH(+(As / n).toPrecision(9), U)}`, `That is ÷ ${N(n)}. There are ${N(T)} in 1 ${UN[U].sq}.`]]), w:[LINE(EL(`${aH(As, u)} = ${aH(Ab, U)}`), { gate:"eq" })] });
    if(set.tem) temS(add, `A student says the area is ${N(p10(a * b, 0))} “${U}-${u}”. What would you say?`, [Y(`You could count pieces that are ${lnH(1, U)} by ${lnH(1, u)}, but nobody measures area like that`, "squares are used so that everyone means the same thing."), [`That is right, so it is ${aH(p10(a * b, 0), u)}`, `Those pieces aren’t ${mny(u)}. Each one is ${lnH(1, U)} long.`], ["You can’t cover it with pieces like that", `You can. They just aren’t squares.`]]);
    live(add, "Make a rectangle, and see it in both units.");
  }
  /* ---------------- tab 2: what went wrong? ---------------- */
  function stepsWr(add, q, R, set){
    const { z, n, N:T, A, V, dn, from, to } = R, U = z.U, u = z.u, big = `1 ${UN[U].sq}`, S0 = `${aT(A, from)} = ${aT(z.w, to)}`, E = `${aT(A, from)} = ${aT(V, to)}`, B = dn ? A : V, P = o => z.a ? RC(z.a, z.b, U, u, o) : TL(B, U, u, Object.assign({ lb:null }, o || {})), P0 = P({ gd:0, fb:0, tx:[[S0, "r"]] }), P1 = P({ gd:1, fb:z.a ? 0 : 0, tx:[[S0, "r"]] }), P2 = P({ gd:1, fb:B, tx:[[E, "g"]] }), one = BG(U, u, { art:null, hr:1, gd:1, rr:`${n} in a row` });
    add("se", "Could it be right?", "Think about how big the answer would be.", { dur:700, st0:P0, ask:askD(`They wrote ${EL(`${aH(A, from)} = ${aH(z.w, to)}`)}. Does it make sense?`, [Y("No", `${z.se}.`), ["Yes, it makes sense", `${up1(z.se)}.`], ["You can’t tell without a calculator", `You can. ${up1(z.se)}.`]]) });
    add("wh", "What did they do?", `${big} is ${N(n)} rows of ${N(n)}.`, { dur:800, st0:Object.assign({}, one, { hr:0, rr:null }), ask:ms(1200, askD("What went wrong?", [Y(`They used ${N(n)}, and that is only one row`, dn ? `each ${UN[U].sq} has ${N(n)} rows of ${N(n)}, so it is × ${N(T)}.` : `each ${UN[U].sq} takes ${N(n)} rows of ${N(n)}, so it is ÷ ${N(T)}.`), [dn ? "They should have divided" : "They should have multiplied", dn ? "Smaller squares, so there are more of them. Multiplying was right." : "Bigger squares, so there are fewer of them. Dividing was right."], ["They left out the sides", `You don’t need the sides if you know what is in ${big}.`]])), stV:v => v === "a" ? one : Object.assign({}, one, { hr:0, rr:null }), fin:() => one, w:[LINE(EL(`${big} = ${aH(T, u)}`), { gate:"wh" })] });
    add("fx", "Put it right", dn ? `Multiply by ${N(T)}.` : `Divide by ${N(T)}.`, { dur:700, st0:P1, ask:ms(1600, askD(`What is ${aH(A, from)} in ${UN[to].sq}?`, [Y(aH(V, to), `${N(A)} ${dn ? "×" : "÷"} ${N(T)}.`), [aH(p10(V * 10, 0), to), `Count the zeros again: it is ${dn ? "×" : "÷"} ${N(T)}.`], [aH(+(V / 10).toPrecision(9), to), `Count the zeros again: it is ${dn ? "×" : "÷"} ${N(T)}.`]])), stV:v => v === "a" ? P2 : P1, fin:() => P2, w:[LINE(EL(`${N(A)} ${dn ? "×" : "÷"} ${N(T)} = ${N(V)}`), { gate:"fx" }), LINE(EL(`${aH(A, from)} = ${aH(V, to)}`), { gate:"fx", ans:true })] });
    if(set.what) add("wy", `Where does ${N(n)} belong?`, "Think about lengths.", { ask:askD(`When would you ${dn ? "multiply" : "divide"} by ${N(n)}?`, [Y(U === "ha" ? "For one row of a hectare, not all of it" : u === "ha" ? "For one row of 1\u00a0km², not all of it" : `For a length: ${lnT(1, U)} = ${lnT(n, u)}`, U === "ha" || u === "ha" ? `there are ${N(n)} rows.` : "a line, not a square."), ["Never", U === "ha" || u === "ha" ? `It is right for one row.` : `It is right for lengths: ${lnT(1, U)} = ${lnT(n, u)}.`], ["For half of the area", `Half of ${big} is ${N(T / 2)} squares.`]]) });
    live(add, "Make a rectangle, and see it in both units.");
  }
  /* ---------------- tab 2, Spicy: one side is missing ---------------- */
  function stepsMk(add, q, R, set){
    const { o, U, u, a } = q, { N:T, n, b } = R, big = `1 ${UN[U].sq}`, bw = bgW(U), th = o.replace(/^an? /, ""), wl = longer([lnT(n, u), lnT(a, u)]), P0 = BG(U, u, { art:null, one:0, gd:1, cv:1, wl, wr:"", lb:lnT(n, u), ls:lnT(n, u) }), F = z => Object.assign({ m:"un", W:b * R.su, H:a * R.su, u, gd:1, cv:1, lb:"?", ls:lnT(a, u), wl, tx:[""] }, z || {}), F2 = F({ lb:lnT(b, u), tx:[[`${N(a)} × ${N(b)} = ${aT(T, u)}`, "g"]] }), oth = (h => [[25, 400], [20, 500], [40, 250], [80, 125], [50, 200]].filter(z => !z.includes(a) && !z.includes(b))[h % 3])(hsh(o + a));
    add("hm", `What is ${bw}?`, `Think of a square with sides of ${lnT(n, u)}.`, { dur:700, st0:P0, ask:askD(`How many ${UN[u].sq} is ${bw}?`, [Y(N(T), `${N(n)} rows of ${N(n)}.`), [N(n), "That is only one row."], [N(4 * n), `${N(4 * n)} ${u} is the distance round a square that size.`]]), w:[LINE(EL(`${big} = ${aH(T, u)}`), { gate:"hm" })] });
    add("ln", "Now the other side", `Keep the same area, and make it ${lnT(a, u)} wide.`, { dur:1300, st0:F(), ask:ms(700, askD(`${N(a)} × what makes ${N(T)}?`, [Y(lnH(b, u), `${N(T)} ÷ ${N(a)} = ${N(b)}.`), [lnH(n, u), `${N(a)} × ${N(n)} is only ${N(a * n)}.`], [lnH(2 * n - a, u), `${N(a)} × ${N(2 * n - a)} is ${N(a * (2 * n - a))}. That isn’t ${N(T)}.`]])), stV:z => z === "a" ? F2 : F(), fin:() => F2, w:[LINE(EL(`${N(T)} ÷ ${N(a)} = ${N(b)}`), { gate:"ln" }), LINE(EL(`${lnH(b, u)} by ${lnH(a, u)}`), { gate:"ln", ans:true })] });
    add("sh", `Is it still ${bw}?`, "It isn’t a square now.", { ask:askD(`It isn’t a square. Is it still ${bw}?`, [Y("Yes", `${big} is ${aH(T, u)}, in any shape.`), [`No. ${up1(U === "ha" ? "a hectare" : big)} is ${lnH(n, u)} by ${lnH(n, u)}`, `That is one way to make it. ${N(b)} × ${N(a)} is ${N(T)} as well.`], ["No. It is longer, so it is bigger", "It is longer, but it is narrower too."]]), w:[SENT(`${up1(bw)} is an amount, not a shape.`, { gate:"sh" })] });
    if(set.what){ const [x, y] = oth; add("an", "Another one", `Which of these is ${bw} too?`, { dur:300, ask:ms(1200, askD(`Which one is ${bw} as well?`, [Y(`${lnH(y, u)} by ${lnH(x, u)}`, `${N(y)} × ${N(x)} = ${N(T)}.`), [`${lnH(n + 10, u)} by ${lnH(n - 10, u)}`, `${N(n + 10)} × ${N(n - 10)} is ${N((n + 10) * (n - 10))}. That is close, but not quite.`], [`${lnH(2 * n, u)} by ${lnH(2 * n, u)}`, `That is ${N(4)} times as much.`]])), stV:z => z === "a" ? Object.assign({}, F2, { W:y * R.su, H:x * R.su, lb:lnT(y, u), ls:lnT(x, u), tx:[[`${N(x)} × ${N(y)} = ${aT(T, u)}`, "g"]] }) : F2, fin:() => Object.assign({}, F2, { W:y * R.su, H:x * R.su, lb:lnT(y, u), ls:lnT(x, u), tx:[[`${N(x)} × ${N(y)} = ${aT(T, u)}`, "g"]] }), w:[LINE(EL(`${lnH(y, u)} by ${lnH(x, u)}`), { gate:"an" })] }); }
    if(set.tem) temS(add, `A student says the ${th} needs the same amount of fence as a square that is ${bw}. What would you say?`, [Y("It has the same area, but it is further round", `round the square is ${N(4 * n)} ${u}. Round this one is ${N(2 * (a + b))} ${u}.`), ["That is right, because the area is the same", `Work it out: ${N(4 * n)} ${u} round the square, and ${N(2 * (a + b))} ${u} round this one.`], ["It needs less, because it is narrower", `It is narrower, but it is longer. It is ${N(2 * (a + b))} ${u} round.`]]);
    live(add, "Make a rectangle, and see it in both units.");
  }

  /* ---------------- tab 3: which unit, and why? ---------------- */
  const rvh = v => v >= 100 ? Math.round(v) : +v.toPrecision(3), VAL = (th, u) => inU(th, u), nmTh = th => TH[th].n, theT = th => { const n = TH[th].n; return /^an? /.test(n) ? "the " + n.replace(/^an? /, "") : n; };
  /* the thing, with a square of the unit beside it, on it, or round it */
  function unP(th, u, o){ const t = TH[th], w = thW(t), h = thH(t), s = sdU(u), r = s / Math.max(w, h); const z = thS(th, { u:null, tx:[""] }); if(r > 40) z.mid = `1 ${UN[u].sq} is far bigger`; else if(r > 1.02) z.fu = u; else { z.u = u; z.ao = .55; const x = w / s, y = h / s, hang = (Math.abs(x - Math.round(x)) > 1e-9 || Math.abs(y - Math.round(y)) > 1e-9) && x < 6 && y < 6 && !t.sq; if(hang){ z.tc = Math.ceil(x - 1e-9); z.tr = Math.ceil(y - 1e-9); z.tm = [z.tc, z.tr]; z.ao = .8; } else z.gd = 1; z.one = r < .5 && !hang ? 1 : 0; if(r < 1 / 2000) z.ln = 1; } return Object.assign(z, o || {}); }
  function stepsPu(add, q, R, set){
    const z = R.z, th = z.th, T = theT(th), ok = z.ok, C = z.C, best = ok[0], v = VAL(th, best), F = thS(th), sm = u => UN[u].e < UN[best].e, A = u => { const x = VAL(th, u); return ok.includes(u) ? z.y || `it is ${aH(rvh(x), u)}, and you can picture that.` : sm(u) ? `It would be ${aH(rvh(x), u)}. That is right, but it is too many to picture.` : `The square is far too big. ${up1(T)} is only ${aH(+x.toPrecision(2), u)}.`; }, L = [...ok, ...C.filter(c => !ok.includes(c))], id = u => "abc"[L.indexOf(u)], U1 = v2 => unP(th, L["abc".indexOf(v2)]), two = ok.length > 1, sides = !TH[th].sq, vv = rvh(v);
    add("wh", "Which unit?", two ? "More than one can be right." : "Which square would you use to cover it?", { dur:700, st0:F, ask:Object.assign(ms(900, askD(`Which unit would you use for ${nmTh(th)}?${two ? " More than one can be right." : ""}`, L.map(u => ok.includes(u) ? Y(UN[u].sq, A(u)) : [UN[u].sq, A(u)]))), two ? { also:[id(ok[1])] } : {}), stV:U1, fin:() => U1("a"), w:[SENT(() => `Use ${UN[L["abc".indexOf(S.votes.wh)]] && ok.includes(L["abc".indexOf(S.votes.wh)]) ? UN[L["abc".indexOf(S.votes.wh)]].sq : UN[best].sq} for ${nmTh(th)}.`, { gate:"wh" })] });
    add("hm", "How many squares?", sides ? `${up1(T)} is ${dimT(th)}.` : "Think about how big one square is.", { dur:500, st0:() => U1("a"), ask:ms(500, askD(`Which is right for ${nmTh(th)}?`, [Y(aH(vv, best), sides ? `${N(+(TH[th].w / sdU(best)).toPrecision(9))} × ${N(+(TH[th].h / sdU(best)).toPrecision(9))}${near(vv, VAL(th, best)) ? ` = ${N(vv)}` : ` is about ${N(vv)}`}.` : `${N(vv)} squares that are ${lnT(1, best)} along each side.`), [aH(p10(vv * 100, 0), best), "That is 100 times too much."], [aH(+(vv / 100).toPrecision(9), best), "That is only a hundredth of it."]])), stV:v2 => unP(th, best, v2 === "a" ? { tx:[[aT(vv, best), "g"]] } : {}), fin:() => unP(th, best, { tx:[[aT(vv, best), "g"]] }), w:[LINE(EL(aH(vv, best)), { gate:"hm", ans:true })] });
    const bu = z.bu, inB = cvA(vv, bu, best), big = UN[bu].e > UN[best].e; add("bu", `What if they write ${UN[bu].sq}?`, "The number is the same. Only the unit is wrong.", { ask:askD(`Someone writes that ${T} is ${aH(vv, bu)}. What would that mean?`, [Y(big ? "It would be far too big" : "It would be far too small", `${aH(vv, bu)} is ${aH(inB, best)}.`), ["The same thing. It is the number that matters", `${aH(vv, bu)} is ${aH(inB, best)}, not ${aH(vv, best)}.`], [big ? "It would be too small" : "It would be too big", `${up1(UN[bu].nm)} is ${big ? "bigger" : "smaller"} than ${UN[best].nm}, so it would be much ${big ? "bigger" : "smaller"}.`]]), w:[SENT(`An area needs its unit: ${N(vv)} on its own could be any size.`, { gate:"bu" })] });
    if(set.tem) temS(add, "A student says the smallest unit is always the best, because it is the most exact. What would you say?", [Y("Use the unit that people can picture, and that fits the job", "a small unit gives a big number, and most of its figures don’t help."), ["That is right", `A door would be ${aH(VAL("door", "mm"), "mm")}. Would that help anyone?`], ["The biggest unit is always the best", "A stamp would be a tiny part of 1\u00a0km²."]]);
    live(add, "Choose a thing, and a unit to measure it with.");
  }
  /* ---------------- tab 3: the same thing three ways ---------------- */
  function stepsWu(add, q, R, set){
    const z = R.z, th = z.th, T = theT(th), C = z.C, vals = C.map(u => aH(VAL(th, u), u)), F = thS(th), mid = C.map(u => aT(VAL(th, u), u)), bigN = vals[0], bigU = vals[2];
    add("sm", "Three ways to say it", `Each one is the area of ${T}.`, { dur:700, st0:F, ask:ms(700, askD(`${vals[0]}, ${vals[1]} and ${vals[2]}. Which is the biggest?`, [Y("None of them. They are the same", `it is the same ${/^the /.test(T) ? T.slice(4) : "place"}, covered with squares of different sizes.`), [bigN, "The number is the biggest, but the squares are the smallest."], [bigU, "The square is the biggest, but there is only a part of one."].map((s, i) => i && VAL(th, C[2]) >= 1 ? "The square is the biggest, but there are fewer of them." : s)])), stV:v => v === "a" ? thS(th, { mid }) : F, fin:() => thS(th, { mid }), w:[LINE(EL(`${vals[0]} = ${vals[1]}`), { gate:"sm" }), LINE(EL(`${vals[1]} = ${vals[2]}`), { gate:"sm" })] });
    const who = (id, t, P, tip) => { const L = [...P.ok, ...C.filter(c => !P.ok.includes(c))], idx = v => L["abc".indexOf(v)]; add(id, t, tip, { dur:500, st0:F, ask:Object.assign(ms(900, askD(`${P.t}. Which would you use?${P.ok.length > 1 ? " More than one can be right." : ""}`, L.map(u => P.ok.includes(u) ? Y(aH(VAL(th, u), u), P.w[u]) : [aH(VAL(th, u), u), P.w[u]]))), P.ok.length > 1 ? { also:["b"] } : {}), stV:v => unP(th, idx(v), { tx:[[aT(VAL(th, idx(v)), idx(v)), P.ok.includes(idx(v)) ? "g" : ""]] }), fin:() => unP(th, L[0], { tx:[[aT(VAL(th, L[0]), L[0]), "g"]] }), w:[SENT(() => { const x = idx(S.votes[id]); const y = P.ok.includes(x) ? x : L[0]; return `${id === "s1" ? "To describe it" : "For the job"}: ${aH(VAL(th, y), y)}`; }, { gate:id, ans:id === "s2" })] }); };
    who("s1", "Who is it for?", z.A, "Say why, not just which one."); who("s2", "Now it is for a job", z.B, "The best unit can change.");
    add("wy", "So how do you choose?", "All three were right.", { ask:askD("How do you choose a unit for an area?", [Y("Think about who it is for, and what they will do with it", "then choose the unit that makes it easy for them."), ["Always use the one with the smallest number", `Then it would be ${vals[2]} every time, whoever it is for.`], ["There is only one right unit for each thing", "All three were right. The reason decides which one is best."]]), w:[SENT("The reason decides the unit.", { gate:"wy" })] });
    if(set.tem) temS(add, `A student says ${vals[0]} is more exact than ${vals[1]}. What would you say?`, [Y("They are exactly the same area", "a bigger number doesn’t make it more exact."), ["That is right", `Change one into the other. You get the same area.`], [`${vals[1]} is more exact`, "Neither one is. They are the same."]]);
    live(add, "Choose a thing, and a unit to measure it with.");
  }
  /* ---------------- tab 3: can it be right? ---------------- */
  function stepsRs(add, q, R, set){
    const z = R.z, th = z.th, T = theT(th), v = rvh(R.v), W = `${N(v)} ${UN[z.w].sq}`, F = thS(th), other = ["mm", "cm", "m", "ha", "km"].find(u => u !== z.w && u !== z.r && UN[u].e < UN[z.r].e) || "km", oth2 = other === "mm" && z.w === "cm" ? "mm" : other, far = z.sm ? "small" : "big", sq2 = VAL(th, z.r);
    add("cn", "Could it be right?", `Picture ${UN[z.w].nm}.`, { dur:700, st0:F, ask:askD(`Can ${T} be ${N(v)}\u00a0${UN[z.w].sq}?`, [Y(`No. That is far too ${far}`, `${N(v)}\u00a0${UN[z.w].sq} is about the size of ${z.is}.`), [`No. That is far too ${z.sm ? "big" : "small"}`, `${N(v)}\u00a0${UN[z.w].sq} is about the size of ${z.is}, and ${T} is much ${z.sm ? "bigger" : "smaller"}.`], ["Yes, that is about right", `${N(v)}\u00a0${UN[z.w].sq} is about the size of ${z.is}, and ${T} is much ${z.sm ? "bigger" : "smaller"}.`]]), w:[SENT(`${N(v)}\u00a0${UN[z.w].sq} is about the size of ${z.is}.`, { gate:"cn" })] });
    add("fx", "Which unit makes it right?", `Keep the ${N(v)}.`, { ask:ms(900, askD(`${N(v)} what? Which unit makes it right?`, [Y(UN[z.r].sq, `cover it with ${mny(z.r)}, and it takes about ${N(v)}.`), [UN[oth2].sq, `That would be far too ${UN[oth2].e < UN[z.r].e ? "small" : "big"}: ${aH(cvA(v, oth2, z.r), z.r)}.`], ["No unit does. The number is wrong", `Try ${UN[z.r].sq}, and picture the squares on it.`]])), stV:x => x === "a" ? unP(th, z.r, { tx:[[aT(v, z.r), "g"]] }) : F, fin:() => unP(th, z.r, { tx:[[aT(v, z.r), "g"]] }), w:[LINE(EL(aH(v, z.r)), { gate:"fx", ans:true })] });
    if(!TH[th].sq){ const x = +(TH[th].w / sdU(z.r)).toPrecision(9), y = +(TH[th].h / sdU(z.r)).toPrecision(9), ha = z.r === "ha"; add("ck", "Check it with the sides", `${up1(T)} is ${dimT(th)}.`, { ask:askD(ha ? `${dimT(th)}. How many hectares is that?` : `What do you multiply to check it in ${UN[z.r].sq}?`, [Y(EL(`${N(x)} × ${N(y)}`), `that is ${near(x * y, v) ? "" : "about "}${N(v)}${ha ? ", because a hectare is 100\u00a0m along each side" : ""}.`), [EL(`${N(p10(x * 100, 0))} × ${N(y)}`), "The two sides have to be in the same unit."], [EL(`${N(x)} + ${N(y)}`), "Adding the sides doesn’t count squares."]]), w:[LINE(EL(`${N(x)} × ${N(y)} ${near(x * y, v) ? "=" : "≈"} ${aH(v, z.r)}`), { gate:"ck" })] }); }
    if(set.what) add("hw", "How can you tell?", "You don’t need to measure.", { ask:askD("How can you check that an area makes sense, without measuring?", [Y("Picture one square of that unit next to the thing", "then ask if that many of them would cover it."), ["Look at how big the number is", `${N(v)} was the right number. It was the unit that was wrong.`], ["You can’t", "You can. You know about how big one square is."]]) });
    if(set.tem) temS(add, `A student says the unit doesn’t matter, because ${N(v)} is right. What would you say?`, [Y(`${aH(v, z.w)} and ${aH(v, z.r)} are very different`, "the unit says how big each square is."), ["That is right", `Then ${T} would be about the size of ${z.is}.`], ["It only matters in maths", "It matters to anyone who has to paint it, buy it or build it."]]);
    live(add, "Choose a thing, and a unit to measure it with.");
  }
  /* ---------------- tab 3: which is bigger? ---------------- */
  function stepsCp(add, q, R, set){
    const [a, b] = [q.A, q.B], { u, U, w } = R, tA = aH(a[0], a[1]), tB = aH(b[0], b[1]), n = nAl(U, u), T = nIn(U, u), chg = a[1] === U ? a : b, oth = chg === a ? b : a, V = cvA(chg[0], U, u), W = { a:tA, b:tB, c:"They are the same" }, sA = Math.sqrt(cvA(a[0], a[1], "m")), sB = Math.sqrt(cvA(b[0], b[1], "m")), mx = Math.max(sA, sB), P0 = BG(U, u, { art:null, gd:1, one:1, wr:"", wl:lnT(1, U) }), inA = aT(R.a, u), inB = aT(R.b, u);
    if(set.what) add("gs", "What do you think?", "There is no need to be sure yet.", { dur:700, st0:P0, ask:{ q:`Which is bigger?`, keep:true, hold:true, ok:w, why:{}, opts:[["a", tA], ["b", tB], ["c", "They are the same"]] } });
    add("un", "Use the same unit", `Change ${aH(chg[0], U)} to ${UN[u].sq}.`, { dur:500, st0:P0, ask:ms(700, askD(`What is ${aH(chg[0], U)} in ${UN[u].sq}?`, [Y(aH(V, u), `1 ${UN[U].sq} is ${aH(T, u)}, and ${N(chg[0])} × ${N(T)} = ${N(V)}.`), [aH(p10(chg[0] * n, 0), u), `That is × ${N(n)}, for one row. 1 ${UN[U].sq} is ${N(n)} rows of ${N(n)}.`], [aH(p10(V * 10, 0), u), `Count the zeros again: ${N(chg[0])} × ${N(T)}.`]])), w:[LINE(EL(`${aH(chg[0], U)} = ${aH(V, u)}`), { gate:"un" })] });
    const PZ = () => ({ m:"un", W:sA, H:sA, cv:1, tx:[""], cp:[inA, inB], gq:[{ s:sB, c:"p", on:1 }], mx }), PF = () => Object.assign(PZ(), { tx:[[w === "c" ? `${aT(a[0], a[1])} = ${aT(b[0], b[1])}` : `${aT((w === "a" ? a : b)[0], (w === "a" ? a : b)[1])} is bigger`, "g"]] });
    add("bi", "Now compare", `${N(R.a)} and ${N(R.b)}, in the same squares.`, { dur:900, st0:PZ(), back:set.what ? long => { const v = S.votes.gs; return long ? ` Your call: ${W.c}.` : v == null ? "" : v === w ? " You called it." : ` Your call: ${W[v]}.`; } : undefined, ask:Object.assign({ q:"So which is bigger?", keep:true, ms:700, opts:[["a", tA], ["b", tB], ["c", "They are the same"]], ok:w, why:Object.fromEntries(["a", "b", "c"].map(k => [k, `${k === w ? "Yes: it" : "It"} is ${aH(R.a, u)} and ${aH(R.b, u)}.`])) }), stV:v => v === w ? PF() : PZ(), fin:PF, w:[LINE(EL(w === "c" ? `${tA} = ${tB}` : w === "a" ? `${tA} > ${tB}` : `${tB} > ${tA}`), { gate:"bi", ans:true })] });
    const a3 = cvA(a[0], a[1], U), b3 = cvA(b[0], b[1], U); if(set.what) add("ot", "Try the other unit", `Put them both in ${UN[U].sq}.`, { ask:askD(`If you had used ${UN[U].sq}, would the answer change?`, [Y("No", `${aH(a3, U)} and ${aH(b3, U)}. ${w === "c" ? "They are still the same." : "The same one is bigger."}`), ["Yes, because the numbers would be smaller", `Both numbers get smaller: ${N(a3)} and ${N(b3)}.`], [`You can’t use ${UN[U].sq}`, `You can: ${aH(a3, U)} and ${aH(b3, U)}.`]]), w:[LINE(EL(`${aH(a3, U)} and ${aH(b3, U)}`), { gate:"ot" })] });
    if(set.tem){ const hi = a[0] > b[0] ? a : b, wins = hi === (w === "a" ? a : w === "b" ? b : null); temS(add, `A student says ${aH(hi[0], hi[1])} has to be bigger, because ${N(hi[0])} is a bigger number. What would you say?`, [Y(wins ? "It is bigger, but not for that reason" : "The number only helps if the units are the same", "look at how big each square is as well."), ["That is right", "Then 100\u00a0mm² would be bigger than 1\u00a0cm², and they are the same."], ["The bigger unit always wins", `Then ${aH(1, U)} would be bigger than ${aH(T * 2, u)}, and that is 2 ${UN[U].sq}.`]]); }
    live(add, "Choose a thing, and a unit to measure it with.");
  }

  /* ---------------- tab 4: about how many squares? ---------------- */
  function stepsHo(add, q, R, set){
    const { th, u } = q, { c, r, x, y, v, ex } = R, T = theT(th), M = mny(u), F = o => thS(th, Object.assign({ u, tm:[c, r], ao:.8, one:1, wr:"" }, o || {})), est = c * r, W = { a:`About ${N(est < 20 ? est : sig1(est))}`, b:`About ${N(est < 20 ? est * 5 : sig1(est) * 5)}`, c:`About ${N(Math.max(1, Math.round((est < 20 ? est : sig1(est)) / 5)))}` }, R1 = F({ tc:c, tr:1, one:0 }), R2 = F({ tc:c, tr:r, one:0 }), e1 = isInt(x), e2 = isInt(y);
    if(set.what) callS(add, q, "A good guess is close, not perfect.", F(), `About how many ${M} would cover ${T}?`, W);
    add("rw", "One row first", `Put ${M} along the bottom.`, { dur:700, st0:F(), ask:ms(1400, askD(`${up1(T)} is ${fL(TH[th].w)} along the bottom. ${e1 ? "How many" : "About how many"} ${M} fit in a row?`, [Y(N(c), e1 ? `${fL(TH[th].w)} is ${N(c)} of them.` : `it is ${N(x)} ${u}, so ${N(c)} is close.`), [N(c * 10), `That row would be ${fL(c * 10 * R.su)} long.`], [N(c > 9 ? Math.round(c / 10) : c + r), c > 9 ? `That row would only be ${fL(Math.round(c / 10) * R.su)} long.` : `That adds the two sides. Look along the bottom only.`]])), stV:z => z === "a" ? R1 : F(), fin:() => R1, w:[LINE(`One row: ${e1 ? "" : "about "}${N(c)}`, { gate:"rw" })] });
    add("up", "How many rows?", `It is ${fL(TH[th].h)} the other way.`, { ask:ms(1700, askD(`${e2 ? "How many" : "About how many"} rows does it take?`, [Y(N(r), e2 ? `${fL(TH[th].h)} is ${N(r)} of them.` : `it is ${N(y)} ${u}, so ${N(r)} is close.`), [N(r * 10), `That would go up ${fL(r * 10 * R.su)}.`], [N(r > 9 ? Math.round(r / 10) : r + 3), `That would go up ${fL((r > 9 ? Math.round(r / 10) : r + 3) * R.su)}.`]])), stV:z => z === "a" ? R2 : R1, fin:() => R2, w:[LINE(`Rows: ${e2 ? "" : "about "}${N(r)}`, { gate:"up" })] });
    const E2 = Object.assign({}, R2, { tx:[[ex ? `${N(c)} × ${N(r)} = ${aT(est, u)}` : `${N(c)} × ${N(r)} = ${N(est)}, so about ${aT(est, u)}`, "g"]] }); add("es", ex ? "How many altogether?" : "Your estimate", `${N(r)} rows of ${N(c)}.`, { back:set.what ? calledBack("gs", W, "a") : undefined, ask:ms(600, askD(`So ${ex ? "how many" : "about how many"} ${M} cover ${T}?`, [Y(`${ex ? "" : "About "}${N(est)}`, `${N(r)} rows of ${N(c)}.`), [`${ex ? "" : "About "}${N(c + r)}`, c === 1 && r === 1 ? "Look again." : "That adds the sides. Count the squares in the rows."], [`${ex ? "" : "About "}${N(2 * (c + r))}`, "That goes round the edge. Count the squares that cover it."]].filter(z2 => +String(z2[0]).replace(/\D/g, "") !== est || /^Yes/.test(z2[1])))), stV:z => z === "a" ? E2 : R2, fin:() => E2, w:[LINE(EL(`${N(c)} × ${N(r)} = ${N(est)}`), { gate:"es", ans:ex })] });
    if(!ex){ const err = v > est, dif = Math.abs(v - est), pd = dif / v; add("ck", "How close was it?", `Work it out with the real sides: ${N(x)} and ${N(y)}.`, { ask:ms(700, askD(`${EL(`${N(x)} × ${N(y)} = ${N(+(x * y).toPrecision(9))}`)}. Was ${N(est)} a good estimate?`, [Y(pd < .1 ? "Yes, it is very close" : "It is near enough to picture it", `it is only ${N(+dif.toPrecision(3))} ${err ? "less" : "more"}.`), ["No. An estimate should be exact", "An estimate is meant to be quick and close, not exact."], [`No. It should have been ${N(p10(est * 10, 0))}`, `${N(p10(est * 10, 0))} would be ${pd < .1 ? "about 10 of them" : "far too many"}.`]])), stV:() => unP(th, u, { ao:.8, tx:[[`${N(x)} × ${N(y)} = ${aT(+(x * y).toPrecision(9), u)}`, "g"]] }), fin:() => unP(th, u, { ao:.8, tx:[[`${N(x)} × ${N(y)} = ${aT(+(x * y).toPrecision(9), u)}`, "g"]] }), w:[LINE(EL(`${N(x)} × ${N(y)} = ${aH(+(x * y).toPrecision(9), u)}`), { gate:"ck", ans:true })] }); }
    if(set.what) add("un", "Was that a good unit?", `You used ${mny(u)}.`, { ask:askD(`Why is ${UN[u].sq} a good unit for ${nmTh(th)}?`, [Y("The number is easy to picture", `${ex ? "" : "about "}${N(est)} squares, and you know how big each one is.`), [`Because ${u === "m" ? "big" : "small"} units are always better`, "It depends on what you are measuring."], ["Because the answer has to be a whole number", "It doesn’t have to be. Squares can be cut up."]]) });
    if(set.tem) temS(add, "A student says you can’t estimate an area without a ruler. What would you say?", [Y("You can use something that you know", `a finger is about 1\u00a0cm wide, and a big step is about 1 m.`), ["That is right", "You can use your hands or your steps, and count rows."], ["Any guess is as good as another", "Counting a row, and then the rows, gets you much closer."]]);
    live(add, "Play Closest. Two teams each make a square with the same area.");
  }
  /* ---------------- tab 4, Medium: how many fit in it? ---------------- */
  function stepsPk(add, q, R, set){
    const { th, U } = q, { c, r, wh, v, ex } = R, t = TH[th], T = theT(th), nm = t.n.replace(/^an? /, ""), pl = { court:"netball courts", pool:"Olympic pools", block:"house blocks", a4:"sheets of A4" }[th], bg = U === "ha" ? "1 hectare" : `1 ${UN[U].sq}`, G0 = o => ({ m:"un", W:R.sU, H:R.sU, tx:[""], lb:lnT(1, U), ls:lnT(1, U), wl:lnT(1, U), pk:{ th, c, n:0 }, ...(o || {}) }), pk = n => ({ pk:{ th, c, n } }), one = G0(pk(1)), row = G0(pk(c)), all = G0(pk(wh)), near2 = Math.round(v), W = { a:`About ${N(near2 < 15 || ex ? near2 : th === "a4" ? 16 : 20)}`, b:th === "a4" ? "About 4" : "About 5", c:"About 100" }, S1 = dimT(th).split(" by ")[0], S2 = dimT(th).split(" by ")[1], sd = R.sU, inU2 = U === "ha" ? "m" : "cm", w1 = +(t.w / sdU(inU2)).toPrecision(9), h1 = +(t.h / sdU(inU2)).toPrecision(9), sN = sd / sdU(inU2), a1 = +(w1 * h1).toPrecision(9), pc = (sd - c * t.w) / sd;
    if(set.what) callS(add, q, `${up1(nmTh(th))} is ${S1} by ${S2}.`, one, `About how many ${pl} fit in ${bg}?`, W); else add("lk", "Look first", "One of them is in the corner.", { dur:700, st0:one, say:`${bg} is ${lnT(1, U)} along each side. ${up1(T)} is ${S1} by ${S2}.` });
    add("al", "Along the bottom", `${S1} each, and ${lnT(1, U)} to fill.`, { dur:500, st0:one, ask:ms(1200, askD(`How many whole ones fit along the bottom?`, [Y(N(c), `${N(c)} × ${N(w1)} = ${N(+(c * w1).toPrecision(9))} ${inU2}${c * w1 < sN - 1e-9 ? ", and there isn’t room for another" : ""}.`), [N(c + 1), `${N(c + 1)} × ${N(w1)} = ${N(+((c + 1) * w1).toPrecision(9))} ${inU2}. That is too long.`], [N(Math.max(1, c - 1)), `There is room for one more: ${N(c)} × ${N(w1)} = ${N(+(c * w1).toPrecision(9))} ${inU2}.`]])), stV:z => z === "a" ? row : one, fin:() => row, w:[LINE(`In a row: ${N(c)}`, { gate:"al" })] });
    add("up", "How many rows?", `${S2} each, and ${lnT(1, U)} to fill.`, { ask:ms(1800, askD("How many rows fit?", [Y(N(r), `${N(r)} × ${N(h1)} = ${N(+(r * h1).toPrecision(9))} ${inU2}${r * h1 < sN - 1e-9 ? ", and there isn’t room for another" : ""}.`), [N(r + 1), `${N(r + 1)} × ${N(h1)} = ${N(+((r + 1) * h1).toPrecision(9))} ${inU2}. That is too far.`], [N(Math.max(1, r - 1)), `There is room for one more: ${N(r)} × ${N(h1)} = ${N(+(r * h1).toPrecision(9))} ${inU2}.`]])), stV:z => z === "a" ? all : row, fin:() => all, w:[LINE(`Rows: ${N(r)}`, { gate:"up" }), LINE(EL(`${N(c)} × ${N(r)} = ${N(wh)}`), { gate:"up", ans:ex })] });
    const ends = Object.assign({}, all, { tx:[[ex ? `${N(wh)} ${pl} make ${bg}` : `About ${N(near2)} ${pl} make ${bg}`, "g"]] }), vS = N(+v.toFixed(1));
    if(!ex) add("ga", "What about the gaps?", `${N(wh)} whole ones fit. There is some room left.`, { back:set.what ? calledBack("gs", W, "a") : undefined, ask:ms(500, askD(`${bg} is ${aH(sN * sN, inU2)}, and ${nmTh(th)} is ${a1 === Math.round(a1) ? "" : "about "}${aH(Math.round(a1), inU2)}. If you cut some up to fill the gaps, about how many is that?`, [Y(`About ${N(near2)}`, `${N(sN * sN)} ÷ ${N(Math.round(a1))} is about ${vS}.`), [`Still ${N(wh)}`, `${N(wh)} × ${N(Math.round(a1))} is only ${N(wh * Math.round(a1))}. The gaps have area too.`], [`About ${N(near2 * 5)}`, `${N(near2 * 5)} × ${N(Math.round(a1))} is ${N(near2 * 5 * Math.round(a1))}. That is far too much.`]])), stV:z => z === "a" ? ends : all, fin:() => ends, w:[LINE(EL(`${N(sN * sN)} ÷ ${N(Math.round(a1))} ≈ ${vS}`), { gate:"ga" }), LINE(`About ${N(near2)} ${pl}`, { gate:"ga", ans:true })] });
    else add("ck", "Check it with the areas", `${nmTh(th).charAt(0).toUpperCase() + nmTh(th).slice(1)} is ${aT(a1, inU2)}.`, { back:set.what ? calledBack("gs", W, "a") : undefined, ask:ms(500, askD(`Which one checks that ${N(wh)} is right?`, [Y(EL(`${N(sN * sN)} ÷ ${N(a1)} = ${N(wh)}`), `${bg} is ${aH(sN * sN, inU2)}.`), [EL(`${N(sN)} ÷ ${N(w1)} = ${N(+(sN / w1).toPrecision(4))}`), "That only gives how many in one row."], [EL(`${N(a1)} ÷ ${N(wh)} = ${N(+(a1 / wh).toPrecision(4))}`), "That shares one of them out. Divide the big area by the small one."]])), stV:z => z === "a" ? ends : all, fin:() => ends, w:[LINE(EL(`${N(sN * sN)} ÷ ${N(a1)} = ${N(wh)}`), { gate:"ck" })] });
    if(set.what) add("us", "Use it", `Now you have a way to picture ${bg}.`, { ask:askD(U === "ha" ? `A farm is for sale. It is 3 hectares. About how many ${pl} is that?` : `A big poster has an area of 2\u00a0m². About how many ${pl} would cover it?`, [Y(`About ${N(Math.round((U === "ha" ? 3 : 2) * v / (v > 15 ? 5 : 1)) * (v > 15 ? 5 : 1))}`, `${U === "ha" ? 3 : 2} groups of about ${vS}.`), [`About ${N(near2)}`, `That is only ${bg}.`], [`About ${N(near2 + (U === "ha" ? 3 : 2))}`, `That adds. Every ${U === "ha" ? "hectare" : "square metre"} takes about ${N(near2)}.`]]) });
    if(set.tem) temS(add, `A student says ${bg} is a square, so only square things can fit in it exactly. What would you say?`, [Y(`${bg} can be any shape, and so can the things in it`, "it is the areas that have to match."), ["That is right", "Rectangles can fill a square with no gaps, and pieces can be cut up."], [`${up1(bg)} can’t be a square`, `It can: ${lnT(1, U)} by ${lnT(1, U)}. It can be other shapes as well.`]]);
    live(add, "Play Closest. Two teams each make a square with the same area.");
  }
  /* ---------------- tab 4, Spicy: a real place ---------------- */
  function stepsPl(add, q, R, set){
    const { th } = q, { v, km, t } = R, T = theT(th), r1 = x => sig1(x), ab = r1(t), P0 = thS(th, { tx:[""] }), P1 = thS(th, { u:"ha", U:"km", gd:1, ao:.45, tx:[""], one:0 }), P1b = Object.assign({}, P1, { fb:1, bl:1 }), P2 = Object.assign({}, P1, { tx:[[`${aT(v, "ha")} = ${aT(km, "km")}`, "g"]] });
    add("hm", "Hectares and square kilometres", "Think of 1\u00a0km². It is 10 hectares along, and 10 up.", { dur:700, st0:P0, ask:ms(900, askD("How many hectares are in 1\u00a0km²?", [Y("100", "10 rows of 10."), ["10", "That is only one row."], ["1000", "1\u00a0km is 1000\u00a0m, but a hectare is 100\u00a0m along each side. So 10 rows of 10."]])), stV:z => z === "a" ? P1b : P0, fin:() => P1b, w:[LINE(EL(`1\u00a0km² = 100\u00a0ha`), { gate:"hm" })] });
    add("km", "Change it", `${up1(T)} is ${aT(v, "ha")}.`, { ask:ms(700, askD(`What is ${aH(v, "ha")} in km²?`, [Y(aH(km, "km"), `${N(v)} ÷ 100.`), [aH(p10(km * 10, 0), "km"), `That is ÷ 10, for one row. 1\u00a0km² is 100 ha.`], [aH(p10(v * 100, 0), "km"), "Bigger squares, so there are fewer of them. Divide."]])), stV:z => z === "a" ? P2 : P1, fin:() => P2, w:[LINE(EL(`${N(v)} ÷ 100 = ${N(km)}`), { gate:"km" }), LINE(EL(`${aH(v, "ha")} = ${aH(km, "km")}`), { gate:"km", ans:true })] });
    add("pi", "How big is that?", "The MCG’s playing field is about 1.8 ha.", { dur:900, st0:Object.assign({}, P1, { tx:[""] }), ask:ms(600, askD(`The MCG’s playing field is about 1.8 ha. About how many of them would cover ${T}?`, [Y(`About ${N(ab)}`, `${N(v)} ÷ 1.8 is about ${N(Math.round(t))}.`), [`About ${N(ab / 10)}`, `${N(ab / 10)} × 1.8 is only ${N(p10(ab / 10 * 1.8, 0))} ha.`], [`About ${N(ab * 10)}`, `${N(ab * 10)} × 1.8 is ${N(p10(ab * 10 * 1.8, 0))} ha.`]])), stV:z => Object.assign({}, P1, { tx:[z === "a" ? [`About ${N(ab)} MCGs`, "g"] : ""] }), fin:() => Object.assign({}, P1, { tx:[[`About ${N(ab)} MCGs`, "g"]] }), w:[LINE(EL(`${N(v)} ÷ 1.8 ≈ ${N(Math.round(t))}`), { gate:"pi" })] });
    add("sy", "Which would you say?", "They are all right. Give a reason.", { ask:Object.assign(askD(`You are telling people how big ${T} is. Which would you say? They are all right.`, [Y(aH(v, "ha"), "land is often measured in hectares, so people can compare it with other places."), Y(aH(km, "km"), "it is a short number, and people know how long a kilometre is."), Y(`About ${N(ab)} MCGs`, "people can picture a big sports ground. But it is only about right, and not everyone has seen the MCG.")]), { also:["b", "c"] }), w:[SENT("Choose a unit for the people who will read it.", { gate:"sy" })] });
    if(set.what) add("jb", "Now it is for a job", "Someone has to use the number.", { ask:askD("A ranger is mapping the whole of it, and needs to add other areas in hectares. Which one is the best now?", [Y(aH(v, "ha"), "it is exact, and it is in the same unit as the others."), [`About ${N(ab)} MCGs`, "That is only about right, and you can’t add it to hectares."], [aH(km, "km"), "It is exact, but it would have to be changed to hectares first."]]) });
    if(set.tem) temS(add, `A student says 1\u00a0km² must be 10\u00a0ha, because 1\u00a0km is 10 groups of 100 m. What would you say?`, [Y("10 hectares only make the first row", "there are 10 rows, so it is 100 ha."), ["That is right", "Fill the rest of the square kilometre: there are 10 rows."], ["It is 1000\u00a0ha", "10 rows of 10 is 100."]]);
    live(add, "Play Closest. Two teams each make a square with the same area.");
  }
  const STEPS = { fi:stepsFi, sr:stepsSr, pt:stepsPt, on:stepsOn, dn:stepsDn, up:stepsUp, cd:stepsCd, mx:stepsMx, wr:stepsWr, mk:stepsMk, pu:stepsPu, wu:stepsWu, rs:stepsRs, cp:stepsCp, ho:stepsHo, pk:stepsPk, pl:stepsPl };
  const NU = z => typeof z === "string" ? z.replace(/(\d) (mm|cm|m|ha|km)(?=²|\b)/g, "$1\u00a0$2") : z;      // a number stays on the same line as its unit
  function stepsFor(add0, q, R, set){ const add1 = mixAdd(add0, q), add = (id, t, tip, o) => { const a = o && o.ask; if(a){ const nd = z => NU(nwS(z)).replace(/<\/span><\/span>([.,?])/g, "$1</span></span>"); a.q = nd(a.q); if(a.why) Object.keys(a.why).forEach(k => { a.why[k] = nd(a.why[k]); }); } add1(id, NU(t), NU(tip), o); }; STEPS[q.k](add, q, R, set); }

  /* ---------------- which picture, on which step ---------------- */
  const askOf = (s, v) => s.ask && s.stV && v != null ? s.stV(v) : null, f0 = z => typeof z === "function" ? z() : z;
  const cardSt = () => { const s = ST[1]; return s && s.st0 ? f0(s.st0) : BG("m", "cm"); };
  const preS = k => k <= 0 ? cardSt() : ST[k].st0 ? f0(ST[k].st0) : finS(k - 1), finS = k => k <= 0 ? cardSt() : ST[k].fin ? ST[k].fin() : askOf(ST[k], ST[k].ask && ST[k].ask.ok) || preS(k), disS = k => k <= 0 ? cardSt() : askOf(ST[k], S.votes[ST[k].id]) || preS(k);
  function sceneRaw(k){
    G.hf = null; G.gk = null; const sp = [], b = G.card ? { x:G.u * .5, y:G.u * .3, w:G.W - G.u, h:G.H - G.u * .6 } : roomK(k); if(innerHeight < 500 && !G.card) b.h = Math.min(b.h, Math.max(230, innerHeight - 40));
    if(G.card || k === 0){ G.rc = { x0:b.x, x1:b.x + b.w, y0:b.y, y1:b.y + b.h }; const c = cardSt(); unS(sp, b, c, c, 1); return sp; }
    const s = ST[k]; if(G.e < 1){ unS(sp, b, disS(k - 1), isS(k, "live") ? liveSt(needLive()) : preS(k), G.e); return sp; }
    const L = liveAt(k); if(L){ const B = liveSt(L), lm = S.lm && S.run && S.run.lm ? S.lm : null; unS(sp, b, lm ? lm.A : B, B, lm ? ease(lm.t) : 1); return sp; }
    const B = preS(k);
    const v = S.votes[s.id], C = askOf(s, v); if(!C){ unS(sp, b, B, B, 1); return sp; }
    const t = RV.id === s.id && RV.key === qKey ? RV.t : 1; if(t < 1) unS(sp, b, RV.st || (RV.from != null ? askOf(s, RV.from) || B : B), C, ease(t)); else unS(sp, b, C, C, 1); return sp;
  }

  /* ---------------- hands: a handle that fills the square, and squares made by hand ---------------- */
  const moved = () => { REST.clear(); topSig = ""; };
  const nearH = p => { if(!liveOn() || !isS(S.step, "live") || !atRest() || S.run && S.run.lm) return null; const H = G.handles.find(h => dist(p, [h.x, h.y]) < Math.max(26, G.u * 1.5)); if(H) return { w:H.k, dx:H.x - p[0], dy:H.y - p[1] }; if(G.gk && S.set.tab === 4 && p[0] > G.gk.x - 6 && p[1] < G.gk.y + 8) return { w:"gk", dx:0, dy:0 }; return null; };
  function handDown(p){ const h = nearH(p); if(!h) return false; S.lm = null; S.drag = h; if(h.w === "gk" && !h.dx && !h.dy) handMove(p); return true; }
  function handMove(p){
    if(!S.drag) return; const L = needLive(); if(S.drag.w === "hf" && G.hf){ const { n } = lvU(L), v = (G.hf.y0 - (p[1] + S.drag.dy)) / Math.max(1, G.hf.y0 - G.hf.y1); L.r = clamp(Math.round(v * n), 0, n); moved(); }
    if(S.drag.w === "gk" && G.gk && L.ph < 2){ const q = Math.max((p[0] + S.drag.dx - G.gk.x), (G.gk.y - p[1] - S.drag.dy)) / G.gk.S; L[L.ph ? "p" : "o"] = clamp(q, L.mx * .02, L.mx); moved(); }
  }
  function handUp(){} function handOver(p){ return nearH(p) ? "grab" : ""; }
  const glide = (A, B, ms) => { moved(); if(!reduceMotion && JSON.stringify(A) !== JSON.stringify(B)){ S.lm = { A, t:0, ms }; S.run = { lm:true }; wake(); } };

  /* ---------------- the question card, and the line across the top ---------------- */
  const sQ = h => `<b class="stQ">${h}</b>`, sides2 = (a, ua, b, ub) => `${lnH(a, ua)} by ${lnH(b, ub)}`;
  function qLine(q, R){
    const U = q.U, u = q.u, big = U ? `1 ${UN[U].sq}` : ""; switch(q.k){
      case "fi": return U === "ha" ? `A hectare is a square with sides of 100 m. ${sQ("How many square metres is that?")}` : `This is ${big}. ${sQ(`How many ${mny(u)} fill it?`)}`; case "sr": return `${aH(q.n, u)}. ${sQ("What does it look like?")}`;
      case "pt": return `${up1(FRW[q.f])} of ${bgW(U)} is covered. ${sQ(`How many ${UN[u].sq} is that?`)}`; case "on": return `Someone wrote ${EL(`${big} = ${aH(R.n, u)}`)}. ${sQ("What did they count?")}`;
      case "dn": return `${up1(q.o)} is ${sides2(q.a, U, q.b, U)}. ${sQ(`What is its area in ${UN[u].sq}?`)}`; case "up": return q.a ? `${up1(q.o)} is ${sides2(q.a, u, q.b, u)}. ${sQ(`What is its area in ${UN[U].sq}?`)}` : `${aH(q.A, u)}. ${sQ(`How many ${sqW(U)} is that?`)}`; case "cd": return `${aH(q.v, U)}. ${sQ(`How many ${sqW(u)} is that?`)}`;
      case "mx": return `${up1(q.o)} is ${sides2(q.a, U, q.b, u)}. ${sQ("What is its area?")}`; case "wr": return `${R.z.a ? `${up1(R.z.o)} is ${sides2(R.z.a, R.z.U, R.z.b, R.z.U)}. ` : ""}Someone wrote ${EL(`${aH(R.A, R.from)} = ${aH(R.z.w, R.to)}`)}. ${sQ("What went wrong?")}`; case "mk": return `${up1(q.o)} is exactly ${U === "ha" ? "1 hectare" : big}. It is ${lnH(q.a, u)} wide. ${sQ("How long is it?")}`;
      case "pu": return `${up1(nmTh(R.th))}. ${sQ("Which unit would you use for its area?")}`; case "wu": return `${up1(nmTh(R.th))}. ${sQ("How would you describe its area?")}`; case "rs": return `Someone says ${nmTh(R.th)} is ${aH(rvh(R.v), R.z.w)}. ${sQ("Can that be right?")}`; case "cp": return `${aH(q.A[0], q.A[1])}, or ${aH(q.B[0], q.B[1])}. ${sQ("Which is bigger?")}`;
      case "ho": return `${up1(nmTh(q.th))}. ${sQ(`About how many ${mny(u)} would cover it?`)}`; case "pk": return `${U === "ha" ? "One hectare" : `One square metre`}. ${sQ(`How many ${{ court:"netball courts", pool:"Olympic pools", block:"house blocks", a4:"sheets of A4 paper" }[q.th]} fit in it?`)}`; case "pl": return `${up1(nmTh(q.th))} is ${aH(R.v, "ha")}. ${sQ("How big is that?")}`;
    } return "";
  }
  const CT = { fi:["One row, then all of them", "Do one row first."], sr:["What does it mean?", "Count the squares."], pt:["Part of it", "Think about the rows."], on:["What did they count?", "Look at the picture, not only the numbers."], dn:["Change the sides first", "Smaller squares. Will you need more, or fewer?"], up:["Into a bigger unit", "Is it more or less than one of them?"], cd:["Change the unit", "How many are in one of them?"], mx:["Two different units", "Look at the units before you multiply."], wr:["Find the slip", "Think about how big the answer would be."], mk:["The same area, another shape", "How many square metres is it?"], pu:["Choose a unit", "Say why."], wu:["Three ways to say it", "The reason decides."], rs:["Can it be right?", "Picture one square of that unit."], cp:["Compare", "They have to be in the same unit."], ho:["Estimate it", "Do one row first, and then the rows."], pk:["Find a way to picture it", "Say what you think, and then find out."], pl:["A real place", "Find a way to picture it."] };
  function cardParts(){ const q = S.q, R = S.R, T = CT[q.k]; return { t:q.k === "mk" && q.U === "m" ? "The same area, another shape" : T[0], s:TAG[q.tab], slot:`<div class="prb">${qLine(q, R)}</div>`, fig:cardFig(440, 200, 10.5), note:q.k === "mk" ? `How many ${q.U === "ha" ? "square metres" : "square centimetres"} is it?` : T[1] }; }
  let stSig = "";
  function showStory(){ const live = isS(S.step, "live"), h = live ? liveStory() : qLine(S.q, S.R); if(h === stSig) return; stSig = h; $("storyBar").innerHTML = `<div class="stV on">${NB(h)}</div>`; }

  /* =====================================================================
     EXPLORE
     1 { p:"m|cm", r } rows filled · 2 { p, a, b, v } sides in the big unit, v:1 the small unit · 3 { th, u } · 4 the game: { th, o, p } the sides of two squares, ph 0 orange, 1 purple, 2 shown
     ===================================================================== */
  const lvU = L => { const [U, u] = prP(L.p); return { U, u, n:nAl(U, u), T:nIn(U, u) }; }, LP2 = ["cm|mm", "m|cm", "km|m"], TL3 = ["sim", "stamp", "card", "phone", "a4", "desk", "door", "wboard", "rug", "room", "court", "block", "pool", "oval", "school", "farm", "cpark", "lhi", "rnp", "nsw"], TL4 = ["stamp", "card", "phone", "a4", "desk", "door", "wboard", "rug", "room", "court", "block", "pool", "oval", "school", "farm"];
  const gmU = th => { const a = thA(TH[th]); return a < .5 ? "cm" : a < 2e4 ? "m" : "ha"; };
  function firstLive(){
    const q = S.q, R = S.R, t = q.tab; if(t === 1) return { p:q.U && PRS.includes(`${q.U}|${q.u}`) ? `${q.U}|${q.u}` : "m|cm", r:0, ch:null };
    if(t === 2){ const p = q.U && LP2.includes(`${q.U}|${q.u}`) ? `${q.U}|${q.u}` : q.U === "ha" || q.U === "km" ? "km|m" : "m|cm", ok = x => x >= .5 && x <= 8 && isInt(x * 2), use = q.k === "dn" && ok(q.a) && ok(q.b); return { p, a:use ? q.a : 3, b:use ? q.b : 2, v:0, ch:null }; }
    if(t === 3) return { th:R.th && TL3.includes(R.th) ? R.th : "phone", u:R.z && R.z.C ? R.z.C[1] : "cm", ch:null }; return newGame({ th:q.th && TL4.includes(q.th) ? q.th : "door" });
  }
  /* the longest side that can be drawn doesn’t give the size away */
  function newGame(L){ const s = Math.sqrt(thA(TH[L.th])); L.mx = s * (1.45 + (hsh(L.th + (L.g || 0)) % 60) / 100); L.o = L.p = L.mx * .16; L.ph = 0; L.ch = null; return L; }
  function needLive(){ if(S.live && S.live.key === qKey) return S.live; S.live = Object.assign({ key:qKey }, firstLive()); return S.live; }
  const SC = { o:0, p:0 }, gmR = L => { const A = thA(TH[L.th]), d = k => Math.abs(L[k] * L[k] - A), e = Math.abs(d("o") - d("p")) < A * 1e-9; return { A, w:e ? "" : d("o") < d("p") ? "o" : "p" }; }, gv = (m2, u) => N(+cvA(m2, "m", u).toPrecision(3));
  function liveSt(L){
    const t = S.set.tab;
    if(t === 1){ const { U, u, n } = lvU(L), c = p10(L.r * n, 0); return BG(U, u, { gd:1, one:0, art:L.r ? null : "s_" + U, wl:lnT(1, U), wr:"", fb:L.r / n, hf:L.r / n * sdU(U), tx:[[L.r ? `${aT(c, u)} = ${aT(cvA(c, u, U), U)}` : "", L.r === n ? "g" : ""]]}); }
    if(t === 2){ const { U, u, n } = lvU(L), a2 = p10(L.a * n, 0), b2 = p10(L.b * n, 0); return RC(L.a, L.b, U, u, { gd:1, cv:1, wl:lnT(8000, "km"), lb:L.v ? lnT(a2, u) : lnT(L.a, U), ls:L.v ? lnT(b2, u) : lnT(L.b, U), tx:[L.v ? `${N(a2)} × ${N(b2)} = ${aT(p10(a2 * b2, 0), u)}` : `${N(L.a)} × ${N(L.b)} = ${aT(p10(L.a * L.b, 0), U)}`] }); }
    if(t === 3) return unP(L.th, L.u, { tx:[`${shV(L.th, L.u)} ${UN[L.u].sq}`] });
    const un = gmU(L.th), R = gmR(L), sq = k => ({ s:L[k], c:k, on:L.ph < 2 || R.w === k || !R.w, hand:L.ph < 2 && (L.ph ? "p" : "o") === k ? 1 : 0, lab:L.ph === 2 ? `${gv(L[k] * L[k], un)} ${UN[un].sq}` : "" });
    const big = L.o >= L.p ? ["o", "p"] : ["p", "o"], cl = Math.abs(L.o - L.p) < L.mx * .14; return thS(L.th, { mx:L.mx, gq:L.ph === 0 ? [sq("o")] : L.ph === 1 ? [sq("p")] : big.map((k, i) => Object.assign(sq(k), { dn:i && cl ? 1 : 0 })), mid:L.ph === 2 ? [`${gv(R.A, un)} ${UN[un].sq}`] : null, tx:[L.ph === 2 ? [R.w ? `${R.w === "o" ? "Orange" : "Purple"} is closer` : "It’s a tie", "g"] : ""] });
  }
  /* the MCG is worked out as an oval, so it is only about right */
  const shV = (th, u) => th === "oval" ? `about ${nV(+VAL(th, u).toPrecision(3))}` : nV(VAL(th, u));
  function liveStory(){ const L = needLive(), t = S.set.tab; if(t === 1){ const { U, u } = lvU(L); return `${up1(bgW(U))}. ${sQ(`How much of it can you fill with ${mny(u)}?`)}`; } if(t === 2){ const { U, u } = lvU(L); return `${sides2(L.a, U, L.b, U)}. ${sQ(`What is it in ${UN[U].sq}, and in ${UN[u].sq}?`)}`; } if(t === 3) return `${up1(nmTh(L.th))}. ${sQ("Which unit would you use?")}`; return `${up1(nmTh(L.th))}. ${sQ("Make a square with the same area.")}`; }
  const seg2 = (act, opts, cur, cls) => `<div class="${cls || "sgB"}">${opts.map(([v, w]) => `<button type="button" class="ovChip${v === cur ? " on" : ""}" data-act="${act}" data-v="${v}" aria-pressed="${v === cur}">${w}</button>`).join("")}</div>`;
  const gchip = (act, words, on, dis, v) => `<button type="button" class="ovChip${on ? " on" : ""}" data-act="${act}" data-v="${v == null ? 1 : v}" aria-pressed="${!!on}"${dis ? " disabled" : ""}>${words}</button>`;
  function liveCard(){
    const L = needLive(), t = S.set.tab, c = L.ch, done = !!(c && c.chk(L)); let h = "";
    if(t === 1){ const { U, u, n } = lvU(L), v = p10(L.r * n, 0); h = `${seg2("p1", PRS.map(p => [p, prP(p).map(x => UN[x].sq).join(" · ")]), L.p, "prG")}${stepr("r", "Rows", N(L.r), L.r <= 0, L.r >= n)}${seg2("rf", [.25, .5, .75, 1].map(f => [String(f), { .25:"¼", .5:"½", .75:"¾", 1:"All" }[f]]), String(L.r / n), "sgB")}${vsay(L.r ? `${N(L.r)} ${L.r === 1 ? "row" : "rows"} of ${N(n)}: ${aH(v, u)}, or ${aH(cvA(v, u, U), U)}.` : `Drag the blue dot up. Each row holds ${N(n)}.`, L.r === n ? "good" : "")}`; }
    else if(t === 2){ const { U, u, n, T } = lvU(L), A = p10(L.a * L.b, 0); h = `${seg2("p2", LP2.map(p => [p, prP(p).join(" and ")]), L.p, "sgB sm3")}${stepr("a", "Along", lnH(L.a, U), L.a <= .5, L.a >= 8)}${stepr("b", "Up", lnH(L.b, U), L.b <= .5, L.b >= 8)}${seg2("v", [[0, `In ${U}`], [1, `In ${u}`]], L.v)}${vsay(`Each side is × ${N(n)}, so the area is × ${N(n)} and × ${N(n)} again: × ${N(T)}.`)}${vsay(EL(`${aH(A, U)} = ${aH(p10(A * T, 0), u)}`), "good")}`; }
    else if(t === 3){ const i = TL3.indexOf(L.th), v = VAL(L.th, L.u), w = v >= 1 && v <= 1000 ? ["Easy to picture.", "good"] : v > 1000 && v <= 1e5 ? ["That is a lot of squares to picture.", ""] : v > 1e5 ? L.u === "km" ? ["Still a big number, but people don’t use a bigger unit than this for land.", ""] : ["Nobody can picture that many. Try a bigger unit.", ""] : v >= .1 ? ["Part of one square. That can be useful.", ""] : ["Only a tiny part of one square. Try a smaller unit.", ""]; h = `<div class="stepr thS"><button type="button" data-act="th" data-v="-1" aria-label="something smaller"${i <= 0 ? " disabled" : ""}>◀</button><b>${up1(nmTh(L.th))}</b><button type="button" data-act="th" data-v="1" aria-label="something bigger"${i >= TL3.length - 1 ? " disabled" : ""}>▶</button></div>${TH[L.th].sq ? "" : `<div class="lab4 c">${L.th === "oval" ? "160\u00a0m long and 141\u00a0m wide, an oval" : dimT(L.th)}</div>`}${seg2("u", UL.map(u => [u, UN[u].sq]), L.u, "sgB sm3")}<div class="eqBig${shV(L.th, L.u).length > 13 ? " sm" : ""}">${shV(L.th, L.u)}\u00a0${UN[L.u].sq}</div>${vsay(w[0], w[1])}`; }
    else { const un = gmU(L.th), R = gmR(L), nm = { o:"Orange", p:"Purple" }; h = `<div class="scr"><span class="tO">Orange <b>${SC.o}</b></span><span class="tP">Purple <b>${SC.p}</b></span></div>${L.ph < 2 ? `${vsay(`<b class="${L.ph ? "tP" : "tO"}">${nm[L.ph ? "p" : "o"]}’s turn.</b> Drag the corner until your square has the same area as ${theT(L.th)}.`)}<div class="ovBtns">${gchip("sz", "Smaller", 0, 0, -1)}${gchip("sz", "Bigger", 0, 0, 1)}${gchip("lk", L.ph ? "Show both" : "Lock it in", 1)}</div>` : `${vsay(`${up1(theT(L.th))}: <b>${gv(R.A, un)}\u00a0${UN[un].sq}</b>.${L.th === "oval" ? " It is worked out as an oval." : ""}<br><span class="tO">Orange: ${gv(L.o * L.o, un)}\u00a0${UN[un].sq}</span>, with sides of ${fL(+L.o.toPrecision(2))}.<br><span class="tP">Purple: ${gv(L.p * L.p, un)}\u00a0${UN[un].sq}</span>, with sides of ${fL(+L.p.toPrecision(2))}.`)}${vsay(R.w ? `<b class="t${R.w.toUpperCase()}">${nm[R.w]}</b> is closer.` : "It’s a tie.", "good")}<div class="ovBtns">${gchip("ng", "Next one", 1)}${SC.o + SC.p ? gchip("z0", "Start the score again", 0) : ""}</div>`}`; return h; }
    return `${h}${chalB(L, c && c.h, done, "")}`;
  }
  /* things to do. Every one can be met: the test plays them all */
  const CH = {
    1:[() => { const [p, r, w] = pick([["m|cm", 25, "2500\u00a0cm²"], ["m|cm", 40, "0.4\u00a0m²"], ["ha|m", 30, "3000\u00a0m²"], ["ha|m", 65, "0.65\u00a0ha"], ["cm|mm", 7, "70\u00a0mm²"], ["km|ha", 4, "40\u00a0ha"]]), [U] = prP(p); return { h:`Use 1 ${UN[U].sq}, and cover <b>${NB(w)}</b> of it.`, chk:L => L.p === p && L.r === r }; }, () => ({ h:"Find the pair where <b>one row holds 1000</b>, and fill one row.", chk:L => L.p === "km|m" && L.r === 1 }), () => ({ h:"Cover <b>half a hectare</b>.", chk:L => L.p === "ha|m" && L.r === 50 }), () => ({ h:"Cover <b>a tenth</b> of any big square.", chk:L => L.r > 0 && near(L.r / lvU(L).n, .1) })],
    2:[() => { const [p, A] = pick([["m|cm", 20000], ["m|cm", 60000], ["cm|mm", 600], ["cm|mm", 1200], ["m|cm", 45000]]), u = prP(p)[1]; return { h:`Make <b>${aH(A, u)}</b>.`, chk:L => L.p === p && near(L.a * L.b * lvU(L).T, A) }; }, () => ({ h:"Make <b>1\u00a0m²</b> that <b>isn’t a square</b>.", chk:L => L.p === "m|cm" && near(L.a * L.b, 1) && L.a !== L.b }), () => { const [A, s] = pick([[6, 1.5], [12, 2], [9, 1.5], [10, 2.5]]); return { h:`Make <b>${A} cm²</b> with one side of <b>${s} cm</b>.`, chk:L => L.p === "cm|mm" && near(L.a * L.b, A) && (L.a === s || L.b === s) }; }, () => ({ h:"Make a park that is <b>half a square kilometre</b>.", chk:L => L.p === "km|m" && near(L.a * L.b, .5) })],
    3:[() => ({ h:"Find something that is <b>between 10 and 100\u00a0m²</b>.", chk:L => L.u === "m" && VAL(L.th, "m") >= 10 && VAL(L.th, "m") <= 100 }), () => ({ h:"Find something <b>bigger than 1000\u00a0m²</b> but <b>smaller than 1\u00a0ha</b>. Show it in hectares.", chk:L => L.u === "ha" && VAL(L.th, "m") > 1000 && VAL(L.th, "ha") < 1 }), () => ({ h:"Find something that is about <b>half a square metre</b> or a bit more, but less than 1\u00a0m².", chk:L => L.u === "m" && VAL(L.th, "m") >= .5 && VAL(L.th, "m") < 1 }), () => ({ h:"Find a place where <b>km²</b> gives a number that is easy to picture.", chk:L => L.u === "km" && VAL(L.th, "km") >= 1 && VAL(L.th, "km") <= 1000 }), () => ({ h:"Find something <b>smaller than 5\u00a0cm²</b>.", chk:L => (L.u === "cm" || L.u === "mm") && VAL(L.th, "cm") < 5 })], 4:[]
  };
  function newChal(L){ const P = CH[S.set.tab]; for(let i = 0; i < 60 && P.length; i++){ const c = pick(P)(L); if(c && c.h && !(L.ch && L.ch.h === c.h) && !c.chk(L)) return c; } return null; }
  function onAct(act, v){
    if(!liveOn() || !isS(S.step, "live")) return; const t = S.set.tab, L = needLive(), A = liveSt(L); REST.clear(); S.lm = null; let ms = 700; const st = (k, d, a, b) => { L[k] = clamp(r6(L[k] + +v * d), a, b); };
    if(act === "chal") L.ch = newChal(L);
    else if(t === 1){ const { n } = lvU(L); if(act === "p1"){ const f = L.r / n; L.p = v; L.r = Math.round(f * lvU(L).n); ms = 1100; } else if(act === "r"){ st("r", 1, 0, n); ms = 300; } else if(act === "rf"){ L.r = Math.round(+v * n); ms = 1000; } }
    else if(t === 2){ if(act === "p2"){ L.p = v; ms = 500; } else if(act === "v") L.v = +v; else if(act === "a" || act === "b"){ st(act, .5, .5, 8); ms = 450; } }
    else if(t === 3){ if(act === "th") L.th = TL3[clamp(TL3.indexOf(L.th) + +v, 0, TL3.length - 1)]; else if(act === "u") L.u = v; }
    else { const k = L.ph ? "p" : "o"; if(act === "sz"){ L[k] = clamp(L[k] + +v * L.mx * .02, L.mx * .02, L.mx); ms = 150; } else if(act === "lk"){ if(L.ph === 0) L.ph = 1; else { L.ph = 2; const w = gmR(L).w; if(w) SC[w]++; } ms = 800; } else if(act === "ng"){ L.g = (L.g || 0) + 1; const P = TL4.filter(x => x !== L.th && !(L.seen || []).includes(x)); L.seen = (P.length ? L.seen || [] : []).concat([L.th]); L.th = pick(P.length ? P : TL4.filter(x => x !== L.th)); newGame(L); ms = 1; } else if(act === "z0") SC.o = SC.p = 0; }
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
     YOUR OWN: an area to change, or two sides
     ===================================================================== */
  return {
      reset(){ lastSvg = ""; REST.clear(); HOLD.clear(); },
      get $(){ return $; },
      get ART(){ return ART; },
      get BG(){ return BG; },
      get CC(){ return CC; },
      get CH(){ return CH; },
      get CODE(){ return CODE; },
      get COL(){ return COL; },
      get CP(){ return CP; },
      get CT(){ return CT; },
      get DEFQ(){ return DEFQ; },
      get DN(){ return DN; },
      get DNL(){ return DNL; },
      get DOT(){ return DOT; },
      get EL(){ return EL; },
      get EQ(){ return EQ; },
      get F1(){ return F1; },
      get F2W(){ return F2W; },
      get FIRST(){ return FIRST; },
      get FN(){ return FN; },
      get FONTS(){ return FONTS; },
      get FR(){ return FR; },
      get FRW(){ return FRW; },
      get G(){ return G; },
      get GQC(){ return GQC; },
      get GR(){ return GR; },
      get HC(){ return HC; },
      get HIDE(){ return HIDE; },
      get HO(){ return HO; },
      get HOLD(){ return HOLD; },
      get IDX(){ return IDX; },
      get LASTR(){ return LASTR; },
      get LEVS(){ return LEVS; },
      get LINE(){ return LINE; },
      get LM(){ return LM; },
      get LP2(){ return LP2; },
      get LV(){ return LV; },
      get MC(){ return MC; },
      get MINUS(){ return MINUS; },
      get MK(){ return MK; },
      get MN(){ return MN; },
      get MX(){ return MX; },
      get N(){ return N; },
      get NB(){ return NB; },
      get NU(){ return NU; },
      get NUM(){ return NUM; },
      get N_(){ return N_; },
      get O(){ return O; },
      get OPEN(){ return OPEN; },
      get ORD(){ return ORD; },
      get OVS(){ return OVS; },
      get PCN(){ return PCN; },
      get PN(){ return PN; },
      get PRS(){ return PRS; },
      get PT(){ return PT; },
      get PU(){ return PU; },
      get PUh(){ return PUh; },
      get RAD(){ return RAD; },
      get RC(){ return RC; },
      get REST(){ return REST; },
      get REVEAL(){ return REVEAL; },
      get RN(){ return RN; },
      get RS(){ return RS; },
      get RV(){ return RV; },
      get S(){ return S; },
      get SC(){ return SC; },
      get SENT(){ return SENT; },
      get SET0(){ return SET0; },
      get SQ(){ return SQ; },
      get SR(){ return SR; },
      get ST(){ return ST; },
      get ST3(){ return ST3; },
      get STEPS(){ return STEPS; },
      get STOP(){ return STOP; },
      get STORE(){ return STORE; },
      get TABS(){ return TABS; },
      get TAG(){ return TAG; },
      get TENS(){ return TENS; },
      get TH(){ return TH; },
      get TL(){ return TL; },
      get TL3(){ return TL3; },
      get TL4(){ return TL4; },
      get TW(){ return TW; },
      get UL(){ return UL; },
      get UN(){ return UN; },
      get UP(){ return UP; },
      get UW(){ return UW; },
      get UWD(){ return UWD; },
      get VAL(){ return VAL; },
      get VF(){ return VF; },
      get WL(){ return WL; },
      get WR(){ return WR; },
      get WU(){ return WU; },
      get Y(){ return Y; },
      get Yes(){ return Yes; },
      get aH(){ return aH; },
      get aT(){ return aT; },
      get absR(){ return absR; },
      get an(){ return an; },
      get asDec(){ return asDec; },
      get askD(){ return askD; },
      get askOf(){ return askOf; },
      get atRest(){ return atRest; },
      get atS(){ return atS; },
      get barP(){ return barP; },
      get bgW(){ return bgW; },
      get blend(){ return blend; },
      get boxAt(){ return boxAt; },
      get boxOf(){ return boxOf; },
      get buildSteps(){ return buildSteps; },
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
      get clR(){ return clR; },
      get clamp(){ return clamp; },
      get cmpQ(){ return cmpQ; },
      get cmpT(){ return cmpT; },
      get curId(){ return curId; },
      get curveS(){ return curveS; },
      get cvA(){ return cvA; },
      get dSeg(){ return dSeg; },
      get dashA(){ return dashA; },
      get decE(){ return decE; },
      get decOf(){ return decOf; },
      get decS(){ return decS; },
      get decT(){ return decT; },
      get declutter(){ return declutter; },
      get derive(){ return derive; },
      get dimT(){ return dimT; },
      get disS(){ return disS; },
      get dist(){ return dist; },
      get dnQ(){ return dnQ; },
      get doneS(){ return doneS; },
      get dotH(){ return dotH; },
      get dotS(){ return dotS; },
      get dots(){ return dots; },
      get draw(){ return draw; },
      get dtS(){ return dtS; },
      get dynText(){ return dynText; },
      get ease(){ return ease; },
      get easeOf(){ return easeOf; },
      get elA(){ return elA; },
      get eqP(){ return eqP; },
      get eqQ(){ return eqQ; },
      get esc(){ return esc; },
      get exA(){ return exA; },
      get exact(){ return exact; },
      get f0(){ return f0; },
      get f1(){ return f1; },
      get fH(){ return fH; },
      get fL(){ return fL; },
      get facs(){ return facs; },
      get fdOf(){ return fdOf; },
      get finS(){ return finS; },
      get firstLive(){ return firstLive; },
      get fracS(){ return fracS; },
      get fracW(){ return fracW; },
      get frame(){ return frame; },
      get gBtn(){ return gBtn; },
      get gcd(){ return gcd; },
      get gchip(){ return gchip; },
      get glide(){ return glide; },
      get gmR(){ return gmR; },
      get gmU(){ return gmU; },
      get gridP(){ return gridP; },
      get grows(){ return grows; },
      get gv(){ return gv; },
      get handDown(){ return handDown; },
      get handMove(){ return handMove; },
      get handUp(){ return handUp; },
      get hdlS(){ return hdlS; },
      get hex3(){ return hex3; },
      get hitB(){ return hitB; },
      get hsh(){ return hsh; },
      get idAt(){ return idAt; },
      get inU(){ return inU; },
      get inp(){ return inp; },
      get isHex(){ return isHex; },
      get isInt(){ return isInt; },
      get isS(){ return isS; },
      get jcp(){ return jcp; },
      get lastStep(){ return lastStep; },
      get lastSvg(){ return lastSvg; },
      get layoutBoard(){ return layoutBoard; },
      get lbF(){ return lbF; },
      get lcm(){ return lcm; },
      get leftM(){ return leftM; },
      get lerp(){ return lerp; },
      get lerp2(){ return lerp2; },
      get linS(){ return linS; },
      get listAnd(){ return listAnd; },
      get live(){ return live; },
      get liveAt(){ return liveAt; },
      get liveCard(){ return liveCard; },
      get liveD(){ return liveD; },
      get liveOn(){ return liveOn; },
      get liveSt(){ return liveSt; },
      get liveStory(){ return liveStory; },
      get lnA(){ return lnA; },
      get lnH(){ return lnH; },
      get lnS(){ return lnS; },
      get lnT(){ return lnT; },
      get longer(){ return longer; },
      get lvU(){ return lvU; },
      get lw(){ return lw; },
      get makeQ(){ return makeQ; },
      get met(){ return met; },
      get mixAdd(){ return mixAdd; },
      get mixC(){ return mixC; },
      get mixV(){ return mixV; },
      get mixW(){ return mixW; },
      get mk1(){ return mk1; },
      get mk2(){ return mk2; },
      get mk3(){ return mk3; },
      get mk4(){ return mk4; },
      get mkQ(){ return mkQ; },
      get mny(){ return mny; },
      get money(){ return money; },
      get moved(){ return moved; },
      get ms(){ return ms; },
      get mxH(){ return mxH; },
      get mxQ(){ return mxQ; },
      get nAl(){ return nAl; },
      get nIn(){ return nIn; },
      get nV(){ return nV; },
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
      get nmTh(){ return nmTh; },
      get nmW(){ return nmW; },
      get noDot(){ return noDot; },
      get noOrph(){ return noOrph; },
      get numR(){ return numR; },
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
      get outcomeOf(){ return outcomeOf; },
      get ovFor(){ return ovFor; },
      get p10(){ return p10; },
      get pN(){ return pN; },
      get partN(){ return partN; },
      get partW(){ return partW; },
      get pctT(){ return pctT; },
      get pg(){ return pg; },
      get pgS(){ return pgS; },
      get pick(){ return pick; },
      get plS(){ return plS; },
      get plain(){ return plain; },
      get plotAt(){ return plotAt; },
      get prP(){ return prP; },
      get preS(){ return preS; },
      get qLine(){ return qLine; },
      get qSig(){ return qSig; },
      get r6(){ return r6; },
      get rat(){ return rat; },
      get ratH(){ return ratH; },
      get ratT(){ return ratT; },
      get rawS(){ return rawS; },
      get rcA(){ return rcA; },
      get rdA(){ return rdA; },
      get rdR(){ return rdR; },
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
      get runStep(){ return runStep; },
      get rv(){ return rv; },
      get rvh(){ return rvh; },
      get rwW(){ return rwW; },
      get sQ(){ return sQ; },
      get save(){ return save; },
      get sayIt(){ return sayIt; },
      get sceneAt(){ return sceneAt; },
      get sceneRaw(){ return sceneRaw; },
      get sdH(){ return sdH; },
      get sdU(){ return sdU; },
      get sdW(){ return sdW; },
      get seg(){ return seg; },
      get seg2(){ return seg2; },
      get setChips(){ return setChips; },
      get setTab(){ return setTab; },
      get shV(){ return shV; },
      get showStory(){ return showStory; },
      get shufBy(){ return shufBy; },
      get shuffle(){ return shuffle; },
      get sides2(){ return sides2; },
      get sig1(){ return sig1; },
      get signed(){ return signed; },
      get sqT(){ return sqT; },
      get sqW(){ return sqW; },
      get sqs(){ return sqs; },
      get stSig(){ return stSig; },
      get stepr(){ return stepr; },
      get stepsCd(){ return stepsCd; },
      get stepsCp(){ return stepsCp; },
      get stepsDn(){ return stepsDn; },
      get stepsFi(){ return stepsFi; },
      get stepsFor(){ return stepsFor; },
      get stepsHo(){ return stepsHo; },
      get stepsMk(){ return stepsMk; },
      get stepsMx(){ return stepsMx; },
      get stepsOn(){ return stepsOn; },
      get stepsPk(){ return stepsPk; },
      get stepsPl(){ return stepsPl; },
      get stepsPt(){ return stepsPt; },
      get stepsPu(){ return stepsPu; },
      get stepsRs(){ return stepsRs; },
      get stepsSr(){ return stepsSr; },
      get stepsUp(){ return stepsUp; },
      get stepsWr(){ return stepsWr; },
      get stepsWu(){ return stepsWu; },
      get stopLive(){ return stopLive; },
      get sumS(){ return sumS; },
      get tabX(){ return tabX; },
      get temS(){ return temS; },
      get thA(){ return thA; },
      get thH(){ return thH; },
      get thS(){ return thS; },
      get thW(){ return thW; },
      get theT(){ return theT; },
      get tile(){ return tile; },
      get tiles(){ return tiles; },
      get tipOf(){ return tipOf; },
      get tog(){ return tog; },
      get told(){ return told; },
      get topHs(){ return topHs; },
      get topRes(){ return topRes; },
      get topSig(){ return topSig; },
      get tsp(){ return tsp; },
      get txS(){ return txS; },
      get txW(){ return txW; },
      get uK(){ return uK; },
      get unL(){ return unL; },
      get unP(){ return unP; },
      get unS(){ return unS; },
      get unTx(){ return unTx; },
      get uni(){ return uni; },
      get unit2(){ return unit2; },
      get until(){ return until; },
      get up1(){ return up1; },
      get upQ(){ return upQ; },
      get verdict(){ return verdict; },
      get voteWas(){ return voteWas; },
      get vs(){ return vs; },
      get vsay(){ return vsay; },
      get wN(){ return wN; },
      get wake(){ return wake; },
      get wdA(){ return wdA; },
      get wdU(){ return wdU; },
      get wholeS(){ return wholeS; }
  };
})(HOOK);
ENG.wh = (function(HOOK){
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
     WHICH HEIGHT GOES WITH IT?: settings
     ===================================================================== */
  const STORE = "mmt.whichHeight.v1";
  const TABS = [1, 2, 3, 4];
  const TAG = { 1:"Lean it", 2:"Any side", 3:"Same area", 4:"What do you need?" };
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
  /* base × height, with the half for a triangle */
  const BHs = (t, b, h) => t === "t" ? `½ × ${N(b)} × ${N(h)}` : `${N(b)} × ${N(h)}`, ARv = (t, b, h) => t === "t" ? b * h / 2 : b * h, nmSh = t => t === "t" ? "triangle" : "parallelogram";
  const ARq = (t, b, h) => { const v = ARv(t, b, h); return `${BHs(t, b, h)} ${exN(b) && exN(h) ? eqW(v) : "≈"} ${cm2(v)}`; };

  /* =====================================================================
     THE QUESTIONS. Every length is worked out from the corners, never typed in
     1  { k:"fr", w, s, h } a frame pushed down until it is h high · { k:"pk", w, h, d } a stack that slides d across · { k:"bo", w, s, h, d } both, from the same size · { k:"st", w, q, h } what was it before? · { k:"ha", w, s } half of its area
     2  { k:"hl", t, b, h, x } which line is the height? · { k:"an", p, q, hp } two sides, two heights · { k:"ou", t, b, h, x } a height outside · { k:"th", s:[a, b, c] } three sides, three heights
     3  { k:"pr", A, a:[b, h], b:[b, h] } which would do? · { k:"tp", b, h, out } where can the top corner go? · { k:"db", t, b, h } double it · { k:"tb", b, h } a triangle and a parallelogram
     4  { k:"nd", t, b, h, x } a length you don’t need · { k:"nr", s:[c, b, a], r } a right-angled triangle, turned · { k:"nt", p, q, hp, r } a parallelogram, turned · { k:"bk", p, q, hp } backwards · { k:"bt", a, b, ha } backwards, with a triangle · { k:"pa", W, off, al } a path across a lawn
     t: "t" a triangle, "p" a parallelogram
     ===================================================================== */
  const BANK = {
    fr:[[8, 5, 4], [6, 5, 4], [9, 5, 3], [10, 5, 4], [7, 5, 3]], pk:[[8, 4, 3], [6, 4, 3], [7, 3, 4], [9, 4, 3], [5, 3, 4]],
    bo:[[10, 6, 3, 8], [9, 8, 6, 6], [12, 4, 3, 3], [10, 8, 4, 6], [12, 6, 4, 8], [8, 4, 2, 3], [10, 12, 9, 5]],
    st:[[10, 5, 4], [12, 5, 3], [8, 10, 6], [9, 10, 8], [6, 5, 4], [12, 13, 5]], ha:[[10, 6], [12, 8], [8, 5], [10, 10], [9, 4]],
    hl:[["t", 8, 5, 3], ["t", 10, 6, 4], ["t", 9, 4, 6], ["p", 8, 4, 2], ["p", 9, 5, 3], ["t", 7, 6, 5], ["p", 7, 6, 2]],
    an:[[15, 10, 8], [12, 9, 6], [15, 12, 8], [12, 8, 6], [20, 15, 12], [18, 15, 10], [18, 12, 10]],
    ou:[["t", 6, 4, 9], ["t", 5, 6, 13], ["t", 4, 3, 8], ["t", 6, 8, 12], ["p", 4, 6, 8], ["p", 3, 3, 4], ["p", 5, 8, 6]],
    thm:[[12, 10, 10], [25, 20, 15], [18, 15, 15], [10, 8, 6], [6, 5, 5], [15, 12, 9], [50, 40, 30]], ths:[[16, 10, 10], [30, 25, 11], [24, 15, 15], [8, 5, 5], [40, 39, 25]],
    pr:[[12, [4, 3], [6, 2]], [20, [5, 4], [10, 2]], [18, [6, 3], [9, 2]], [24, [6, 4], [8, 3]], [16, [4, 4], [8, 2]]],
    tp:[[6, 4], [8, 3], [10, 4], [5, 4], [12, 3]], db:[["t", 6, 4], ["p", 5, 3], ["t", 8, 3], ["p", 4, 3], ["t", 4, 5]], tb:[[8, 5], [6, 4], [10, 3], [5, 4], [12, 4.5]],
    nd:[["p", 8, 4, 3], ["t", 9, 4, 3], ["p", 10, 3, 4], ["p", 12, 8, 6], ["t", 14, 8, 6], ["t", 12, 4, 3], ["p", 7, 4, 3]],
    nr:[[10, 8, 6], [5, 4, 3], [13, 12, 5], [25, 20, 15], [15, 12, 9]], nt:[[12, 9, 6], [15, 10, 8], [20, 15, 12], [15, 12, 8]],
    bk:[[15, 10, 8], [12, 10, 8], [12, 8, 6], [6, 5, 4], [20, 15, 12], [10, 8, 6], [9, 6, 5]], bt:[[15, 12, 8], [12, 10, 8], [10, 8, 6], [20, 15, 12], [14, 10, 8]],
    pa:[[8, 6, 5], [12, 9, 5], [4, 3, 2.5], [20, 15, 5], [12, 16, 5], [12, 5, 2.6]] };
  const RT = [90, 200, -60, 130, -90], MKQ = {
    fr:z => ({ k:"fr", w:z[0], s:z[1], h:z[2] }), pk:z => ({ k:"pk", w:z[0], h:z[1], d:z[2] }), bo:z => ({ k:"bo", w:z[0], s:z[1], h:z[2], d:z[3] }), st:z => ({ k:"st", w:z[0], q:z[1], h:z[2] }), ha:z => ({ k:"ha", w:z[0], s:z[1] }),
    hl:z => ({ k:"hl", t:z[0], b:z[1], h:z[2], x:z[3] }), an:z => ({ k:"an", p:z[0], q:z[1], hp:z[2] }), ou:z => ({ k:"ou", t:z[0], b:z[1], h:z[2], x:z[3] }), th:z => ({ k:"th", s:z.slice() }),
    pr:z => ({ k:"pr", A:z[0], a:z[1].slice(), b:z[2].slice() }), tp:z => ({ k:"tp", b:z[0], h:z[1], out:0 }), db:z => ({ k:"db", t:z[0], b:z[1], h:z[2] }), tb:z => ({ k:"tb", b:z[0], h:z[1] }),
    nd:z => ({ k:"nd", t:z[0], b:z[1], h:z[2], x:z[3] }), nr:z => ({ k:"nr", s:z.slice(), r:pick(RT) }), nt:z => ({ k:"nt", p:z[0], q:z[1], hp:z[2], r:pick(RT) }), bk:z => ({ k:"bk", p:z[0], q:z[1], hp:z[2] }), bt:z => ({ k:"bt", a:z[0], b:z[1], ha:z[2] }), pa:z => ({ k:"pa", W:z[0], off:z[1], al:z[2] }) };
  const from = (k, bank) => MKQ[k](pick(BANK[bank || k]));
  const MIX = {
    1:{ sweet:() => from(pick(["fr", "pk"])), mild:() => from("bo"), med:() => from("st"), spicy:() => from("ha") },
    2:{ sweet:() => from("hl"), mild:() => from("an"), med:() => Math.random() < .5 ? from("ou") : from("th", "thm"), spicy:() => from("th", "ths") },
    3:{ sweet:() => from("pr"), mild:() => from("tp"), med:() => Math.random() < .5 ? from("db") : Object.assign(from("tp"), { out:1 }), spicy:() => from("tb") },
    4:{ sweet:() => from("nd"), mild:() => from(pick(["nr", "nt"])), med:() => from("bk"), spicy:() => from(pick(["bt", "pa"])) } };
  const LEVS = ["sweet", "mild", "med", "spicy"];
  function makeQ(tab, set){ const l = set.lev === "mix" ? pick(LEVS) : set.lev, q = MIX[tab][l](); q.tab = tab; q.l = l; return q; }
  const FIRST = {
    1:{ sweet:MKQ.fr(BANK.fr[0]), mild:MKQ.bo(BANK.bo[0]), med:MKQ.st(BANK.st[0]), spicy:MKQ.ha(BANK.ha[0]) },
    2:{ sweet:MKQ.hl(BANK.hl[0]), mild:MKQ.an(BANK.an[0]), med:MKQ.ou(BANK.ou[0]), spicy:MKQ.th(BANK.ths[0]) },
    3:{ sweet:MKQ.pr(BANK.pr[0]), mild:MKQ.tp(BANK.tp[0]), med:MKQ.db(BANK.db[0]), spicy:MKQ.tb(BANK.tb[0]) },
    4:{ sweet:MKQ.nd(BANK.nd[0]), mild:Object.assign(MKQ.nr(BANK.nr[0]), { r:200 }), med:MKQ.bk(BANK.bk[0]), spicy:MKQ.pa(BANK.pa[0]) } };
  const OPEN = { 1:"mild", 2:"mild", 3:"mild", 4:"med" }, DEFQ = {}; TABS.forEach(t => { DEFQ[t] = () => { const l = S.set.lev === "mix" ? OPEN[t] : S.set.lev; return Object.assign(jcp(FIRST[t][l]), { tab:t, l }); }; });
  const qSig = q => JSON.stringify(Object.assign({}, q, { l:0, own:0, r:0 })), okQ = () => ({ ok:true });
  const outcomeOf = () => ["MA4-ARE-C-01", "Applies knowledge of area and composite area involving triangles, quadrilaterals and circles to solve problems"];
  /* a triangle with sides a and b that meet at the bottom right corner, ha high above a */
  const triAB = (a, b, ha) => [[0, 0], [a, 0], [a - Math.sqrt(Math.max(0, b * b - ha * ha)), ha]];
  /* what a question comes to: every picture, answer and check uses these */
  function derive(q){
    const R = {}; UL_ = q.k === "pa" ? "m" : "cm";
    switch(q.k){
      case "fr": R.E = 2 * (q.w + q.s); R.A0 = q.w * q.s; R.A1 = q.w * q.h; R.mx = Math.sqrt(q.s * q.s - q.h * q.h); break;
      case "pk": R.q1 = r6(hyp(q.h, q.d)); R.E0 = 2 * (q.w + q.h); R.E1 = 2 * (q.w + R.q1); R.A = q.w * q.h; break;
      case "bo": R.E = 2 * (q.w + q.s); R.A0 = q.w * q.s; R.A1 = q.w * q.h; R.mx = Math.sqrt(q.s * q.s - q.h * q.h); R.q1 = r6(hyp(q.s, q.d)); R.E1 = 2 * (q.w + R.q1); break;
      case "st": R.x = r6(Math.sqrt(q.q * q.q - q.h * q.h)); R.P = parB(q.w, q.h, R.x); R.A = q.w * q.h; R.A0 = q.w * q.q; break;
      case "ha": R.A0 = q.w * q.s; R.h = q.s / 2; R.A = R.A0 / 2; R.E = 2 * (q.w + q.s); R.mx = q.s; break;
      case "hl": case "ou": case "nd": { R.P = q.t === "t" ? triB(q.b, q.h, q.x) : parB(q.b, q.h, q.x); R.A = ARv(q.t, q.b, q.h); R.sl = r6(q.t === "t" ? q.k === "ou" ? hyp(q.x - q.b, q.h) : hyp(q.x, q.h) : hyp(q.x, q.h)); break; }
      case "an": case "nt": case "bk": R.P = parS(q.p, q.q, q.hp); R.A = q.p * q.hp; R.hq = R.A / q.q; R.r1 = rtP(R.P, 1); break;
      case "th": R.P = triS3(q.s); R.A = areaP(R.P); R.H = [0, 1, 2].map(i => hiP(R.P, i)); R.r = [0, 1, 2].map(i => { let z = rtP(R.P, i); if(i === 2 && z > 0) z -= 360; return z; }); R.o = [0, 1, 2].map(i => { const f = ftP(R.P, i); return f < -1e-6 || f > q.s[i] + 1e-6; }); { const s = q.s, m = Math.max(...s); R.rt = near(2 * m * m, s[0] * s[0] + s[1] * s[1] + s[2] * s[2]); } break;
      case "pr": R.a = q.a; R.b = q.b; R.big = q.A / 2; break;
      case "tp": R.A = q.b * q.h / 2; { const b = q.b, h = q.h; R.p = q.out ? [[r6(b * .3), h], [b + 3, h], [r6(b * .6), h + 1]] : [[1, h], [b - 1, h], [Math.round(b / 2), h + 1]]; } break;
      case "db": R.A = ARv(q.t, q.b, q.h); break;
      case "tb": R.A = q.b * q.h; break;
      case "nr": R.P = triS3(q.s); R.A = q.s[1] * q.s[2] / 2; R.h = r6(2 * R.A / q.s[0]); break;
      case "bt": R.P = triAB(q.a, q.b, q.ha); R.A = q.a * q.ha / 2; R.hb = q.a * q.ha / q.b; R.r1 = rtP(R.P, 1); break;
      case "pa": R.e = r6(hyp(q.W, q.off)); R.P = parB(q.al, q.W, q.off); R.A = q.al * q.W; R.w = R.A / R.e; R.r1 = rtP(R.P, 1); break;
    }
    return R;
  }

  /* =====================================================================
     THE STEPS. st0: the picture when a step arrives (else as it was) · stV(v): the picture after that choice · fin: the picture when nobody chose
     ===================================================================== */
  const REVEAL = [];
  const Y = (words, why, svg) => svg ? [words, Yes(why), svg] : [words, Yes(why)];
  const live = (add, tip) => add("live", "Explore", tip, liveD()), ms = (n, o) => Object.assign(o, { ms:n });
  const callS = (add, q0, tip, st0, q, W) => add("gs", "What do you think?", tip || "There is no need to be sure yet.", { dur:700, st0, ask:{ q, keep:true, hold:true, ok:"a", why:{}, opts:shufBy(q0, Object.keys(W).map(k => [k, W[k]]), "gs") } });
  const temS = (add, q, opts, o) => add("tm", "What would you say?", "A student has a reason.", Object.assign({ ask:askD(q, opts) }, o || {}));
  const TIP = { 1:"Push the frame over, and slide the stack.", 2:"Drag the corners. Any side can be the base.", 3:"Drag the top corner, and look for the same area.", 4:"Play Enough? Two teams uncover as few lengths as they can." };
  /* one or two words before the answer: right goes green */
  const gd = (v, z) => v === "a" ? z : null;

  /* ---------------- the pictures of tab 1 ---------------- */
  const fA = (s, h) => Math.asin(clamp(h / s, 0, 1)) * 180 / Math.PI;
  const FRw = (w, s, mx, o) => Object.assign({ s, h0:s, a:90, mx, bl:cm(w), sl:cm(s), we:`${N(2 * (w + s))} cm round`, wk:`${N(w * s)} cm² inside`, wh:cm(12.5), slw:1 }, o || {}), SK = (w, h, mx, o) => Object.assign({ h0:h, d:0, mx, bl:cm(w), sl:cm(h), we:`${N(2 * (w + hyp(h, mx)))} cm round`, wk:`${N(w * h)} cm² inside`, wh:cm(12.5), slw:1 }, o || {}), LE = (w, o) => Object.assign({ m:"le", w, tx:[""] }, o);
  const rd = v => `${N(v)} cm round`, ins = v => `${N(v)} cm² inside`;

  /* ---------------- tab 1, Mild: both of them lean ---------------- */
  function stepsBo(add, q, R, set){
    const { w, s, h, d } = q, { E, A0, A1, q1, E1 } = R, F0 = FRw(w, s, R.mx, { e:rd(E), k:ins(A0) }), S0 = SK(w, s, d, { e:rd(E), k:ins(A0) }), P0 = LE(w, { fr:F0, st:S0 }), a = fA(s, h), F1 = o => Object.assign({}, F0, { a, e:null, k:null }, o || {}), S1 = o => Object.assign({}, S0, { d, sl:cm(q1), e:null, k:null }, o || {}), W = { a:"Only the stack", b:"Only the frame", c:"Both of them", d:"Neither of them" }, G1 = [rd(E), "g"], K1 = [ins(A0), "g"], f2 = F1({ e:G1, k:ins(A1), hl:cm(h) });
    if(set.what) callS(add, q, `They are both ${cm(w)} by ${cm(s)}.`, P0, "Push the frame over, and slide the stack so that it leans. Which one still has the same area?", W);
    add("pf", "Push the frame over", "The strips don’t bend or stretch.", { dur:1300, st0:LE(w, { fr:F1(), st:S0 }), ask:askD("The frame leans now. What is the same as before?", [Y("The distance round it: its perimeter", `it is the same four strips: ${N(w)} + ${N(s)} + ${N(w)} + ${N(s)} = ${cm(E)}.`), ["The area inside it", "Look under the dashed line. There is a gap that used to be inside."], ["How high it is", `The top has come down. It was ${cm(s)} high.`]]), stV:v => LE(w, { fr:F1(v === "a" ? { e:G1 } : {}), st:S0 }), fin:() => LE(w, { fr:F1({ e:G1 }), st:S0 }), w:[LINE(`Frame: perimeter ${cm(E)}, before and after`, { gate:"pf" })] });
    add("af", "How much is inside it now?", `It is ${cm(w)} along the bottom, and ${cm(h)} high.`, { dur:500, st0:LE(w, { fr:F1({ e:G1, hl:cm(h) }), st:S0 }), ask:askD("What is the area inside the frame now?", [Y(cm2(A1), `${N(w)} × ${N(h)}. It isn’t as high as it was.`), [cm2(A0), `That was before, when it was ${cm(s)} high.`], [cm2(E), `${cm(E)} is the distance round it.`]]), stV:v => LE(w, { fr:v === "a" ? f2 : F1({ e:G1, hl:cm(h) }), st:S0 }), fin:() => LE(w, { fr:f2, st:S0 }), w:[LINE(EL(`${N(w)} × ${N(h)} = ${cm2(A1)}`), { gate:"af" })] });
    add("ss", "Now slide the stack", "Push the top sheets across, and leave the bottom one where it is.", { dur:1300, st0:LE(w, { fr:f2, st:S1() }), ask:askD("The stack leans now. What is the same as before?", [Y("Its area", "it is the same sheets of paper. Nothing was added or taken away."), ["The distance round it", "The two sides lean now, so they are longer."], ["Nothing", "Count the sheets. They are all still there."]]), stV:v => LE(w, { fr:f2, st:S1(v === "a" ? { k:K1, hl:cm(s) } : {}) }), fin:() => LE(w, { fr:f2, st:S1({ k:K1, hl:cm(s) }) }), w:[LINE(`Stack: ${cm2(A0)}, before and after`, { gate:"ss" })] });
    const s2 = S1({ k:K1, hl:cm(s), e:rd(E1) }); if(set.what) add("es", "How far is it round the stack?", `Its sloping sides are ${cm(q1)} now.`, { st0:LE(w, { fr:f2, st:S1({ k:K1, hl:cm(s) }) }), ask:askD("How far is it round the stack now?", [Y(cm(E1), `${N(w)} + ${N(q1)} + ${N(w)} + ${N(q1)}.`), [cm(E), `That was before, when the sides were ${cm(s)}.`], [cm(w + q1), "That is only two of the sides."]]), stV:v => LE(w, { fr:f2, st:v === "a" ? s2 : S1({ k:K1, hl:cm(s) }) }), fin:() => LE(w, { fr:f2, st:s2 }), w:[LINE(`Perimeter: ${EL(`${N(w)} + ${N(q1)} + ${N(w)} + ${N(q1)} = ${cm(E1)}`)}`, { gate:"es" })] });
    const last = LE(w, { fr:f2, st:set.what ? s2 : S1({ k:K1, hl:cm(s) }) }); add("wy", "Why?", "Look at how high each one is.", { st0:last, back:set.what ? calledBack("gs", W, "a") : undefined, ask:askD("They both lean. Why does only the stack keep its area?", [Y("It is as high as it was at the start", "the base and the height are the same, so the area is the same."), ["It doesn’t lean as much", "It could lean much more than this, and still be as high."], ["Its sides are longer now", "They are, but that isn’t why. The area is the base × the height."]]), w:[SENT("Same base and same height, so the same area.", { gate:"wy", ans:true })] });
    if(set.tem) temS(add, "A student says that if the distance round a shape stays the same, its area stays the same too. What would you say?", [Y(`The frame shows that isn’t true`, `it was ${cm(E)} round both times, and its area went from ${cm2(A0)} to ${cm2(A1)}.`), ["That is right", `Look at the frame. It is still ${cm(E)} round. Is its area the same?`], ["It is only true for stacks", "It is the area that stays the same for the stack. The distance round it changed."]]);
    live(add, TIP[1]);
  }
  /* ---------------- tab 1, Sweet: a frame ---------------- */
  function stepsFr(add, q, R, set){
    const { w, s, h } = q, { E, A0, A1 } = R, a = fA(s, h), F = (o, g) => LE(w, Object.assign({ fr:FRw(w, s, R.mx, o) }, g || {})), P0 = F({ e:rd(E), k:ins(A0), hl:cm(s) }, { gr:1 }), L = (o, g) => F(Object.assign({ a, e:[rd(E), "g"], hl:cm(h) }, o || {}), g), W = { a:"Less", b:"The same", c:"More" };
    if(set.what) callS(add, q, `It has ${N(s)} rows of ${N(w)} squares inside it.`, P0, "Push the frame over. What will happen to the area inside it?", { a:"There will be less", b:"It will stay the same", c:"There will be more" });
    add("ed", "Push it over", "The strips don’t bend or stretch.", { dur:1300, st0:L({ e:null, hl:null }), ask:askD("What is the same as before?", [Y("The distance round it: its perimeter", `it is the same four strips: ${N(w)} + ${N(s)} + ${N(w)} + ${N(s)} = ${cm(E)}.`), ["How high it is", `The top has come down. It was ${cm(s)} high.`], ["The corners", "They were square corners. They aren’t now."]]), stV:v => L(v === "a" ? { hl:null } : { e:null, hl:null }), fin:() => L({ hl:null }), w:[LINE(`Perimeter: ${cm(E)}, before and after`, { gate:"ed" })] });
    add("ct", "Cut and slide", "Cut off the end, and slide it across. Then count the squares.", { dur:1700, st0:L({ sl:null }, { cut:1, gr:1 }), ask:askD("How many squares are there now?", [Y(N(A1), `${N(h)} rows of ${N(w)}.`), [N(A0), `That was before. There are only ${N(h)} rows now.`], [N(E), `${N(E)} is the distance round the frame.`]]), stV:v => L({ sl:null, k:v === "a" ? ins(A1) : null }, { cut:1, gr:1 }), fin:() => L({ sl:null, k:ins(A1) }, { cut:1, gr:1 }), w:[LINE(EL(`${N(w)} × ${N(h)} = ${cm2(A1)}`), { gate:"ct", ans:true })] });
    add("wy", "Where did it go?", `It had ${N(A0)} squares inside, and now it has ${N(A1)}.`, { dur:900, st0:L({ k:ins(A1) }), back:set.what ? calledBack("gs", { a:"There will be less", b:"It will stay the same", c:"There will be more" }, "a") : undefined, ask:askD("The strips are all still there. So why is there less inside?", [Y("It isn’t as high as it was", `there are ${N(h)} rows now, not ${N(s)}.`), ["Some of it was cut off", "The end was only moved across. It was all counted."], ["The strips got shorter", "They are the same strips."]]), w:[SENT("Same edge, but not as high, so less area.", { gate:"wy" })] });
    if(set.what) add("mr", "How can you get it back?", "Think about when there is the most inside.", { ask:askD("When does the frame have the most area inside it?", [Y("When it stands straight up", "then it is as high as it can be."), ["When it leans a little", "Every time it leans, the top comes down."], ["It is always the same", `It was ${cm2(A0)}, and now it is ${cm2(A1)}.`]]) });
    if(set.tem) temS(add, "A student says the area can’t change, because the frame is the same frame. What would you say?", [Y("The strips are the same, but the space inside isn’t", "the top came down, so there is less room."), ["That is right", `Count the squares: ${N(A0)} before, and ${N(A1)} now.`], ["The frame isn’t the same", "It is the same four strips."]]);
    live(add, TIP[1]);
  }
  /* ---------------- tab 1, Sweet: a stack ---------------- */
  function stepsPk(add, q, R, set){
    const { w, h, d } = q, { q1, E0, E1, A } = R, F = (o, g) => LE(w, Object.assign({ st:SK(w, h, d, o) }, g || {})), P0 = F({ e:rd(E0), k:ins(A), hl:cm(h) }, { gr:1 }), L = (o, g) => F(Object.assign({ d, sl:cm(q1), hl:cm(h) }, o || {}), g), W = { a:"It will stay the same", b:"There will be more", c:"There will be less" }, K = [ins(A), "g"];
    if(set.what) callS(add, q, `This is the front of a stack of paper. It has ${N(h)} rows of ${N(w)} squares on it.`, P0, "Slide the stack so that it leans. What will happen to the area?", W);
    add("sm", "Slide it over", "Push the top sheets across, and leave the bottom one where it is.", { dur:1300, st0:L({ hl:null }), ask:askD("What is the same as before?", [Y("How high it is", `it is the same sheets, one on top of the other: ${cm(h)}.`), ["The distance round it", "The two sides lean now, so they are longer."], ["The corners", "They were square corners. They aren’t now."]]), stV:v => L(v === "a" ? {} : { hl:null }), fin:() => L(), w:[LINE(`${cm(h)} high, before and after`, { gate:"sm" })] });
    add("ct", "Cut and slide", "Cut off the end, and slide it across. Then count the squares.", { dur:1700, st0:L({ sl:null }, { cut:1, gr:1 }), back:set.what ? calledBack("gs", W, "a") : undefined, ask:askD("How many squares are there now?", [Y(N(A), `${N(h)} rows of ${N(w)}, the same as before.`), [N(w * q1), `That is ${N(w)} × ${N(q1)}. The sloping side isn’t how high it is.`], [N(E1), `${N(E1)} is the distance round it now.`]]), stV:v => L({ sl:null, k:v === "a" ? K : null }, { cut:1, gr:1 }), fin:() => L({ sl:null, k:K }, { cut:1, gr:1 }), w:[LINE(EL(`${N(w)} × ${N(h)} = ${cm2(A)}`), { gate:"ct", ans:true })] });
    add("ed", "What about the edge?", `Its sloping sides are ${cm(q1)} now. They were ${cm(h)}.`, { dur:900, st0:L({ k:K }), ask:askD("How far is it round the stack now?", [Y(cm(E1), `${N(w)} + ${N(q1)} + ${N(w)} + ${N(q1)}. It was ${cm(E0)}.`), [cm(E0), `That was before, when the sides were ${cm(h)}.`], [cm(w + q1), "That is only two of the sides."]]), stV:v => L({ k:K, e:v === "a" ? rd(E1) : null }), fin:() => L({ k:K, e:rd(E1) }), w:[LINE(`Perimeter: ${EL(`${N(w)} + ${N(q1)} + ${N(w)} + ${N(q1)} = ${cm(E1)}`)}`, { gate:"ed" })] });
    if(set.what) add("fu", "What if it slides further?", "Imagine pushing the top a long way across.", { ask:askD("If you slide it even further, what happens to the area?", [Y("It stays the same", "the base and the height don’t change, however far it leans."), ["It gets bigger", "It gets longer round the edge. The same sheets cover the same area."], ["It gets smaller", "The same sheets are all still there."]]), w:[SENT("Same base and same height, so the same area.", { gate:"fu" })] });
    if(set.tem) temS(add, `A student says the area is ${N(w)} × ${N(q1)}, because those are its two sides. What would you say?`, [Y(`Use how high it is: ${cm(h)}`, "the sloping side is longer than the height."), ["That is right", `${N(w)} × ${N(q1)} is ${N(w * q1)}. It only had ${N(A)} squares.`], ["Add the sides instead", "That gives half of the distance round it."]]);
    live(add, TIP[1]);
  }
  /* ---------------- tab 1, Medium: what was it before? ---------------- */
  function stepsSt(add, q, R, set){
    const { w, q:sd, h } = q, { P, A, A0, x } = R, u1 = [[0, 0], [w, 0], [w, sd], [0, sd]], u2 = [[0, 0], [w, 0], [w, h], [0, h]], F = o => Object.assign({ m:"bh", P, b:0, h:1, hl:cm(h), sl:[cm(w), cm(sd)], wl:cm(12.5), inc:[[0, 0], [w + x, Math.max(sd, h)]], tx:[""] }, o || {});
    add("ar", "Its area now", "Base × height.", { dur:700, st0:F(), ask:askD("What is the area of this parallelogram?", [Y(cm2(A), `${N(w)} × ${N(h)}.`), [cm2(w * sd), `${cm(sd)} is the sloping side. It is only ${cm(h)} high.`], [cm2(2 * (w + sd)), `${cm(2 * (w + sd))} is its perimeter: the distance round it.`]]), stV:v => F({ mid:v === "a" ? cm2(A) : null }), fin:() => F({ mid:cm2(A) }), w:[LINE(EL(`${N(w)} × ${N(h)} = ${cm2(A)}`), { gate:"ar" })] });
    add("fr", "If it was a frame", "A frame keeps its strips.", { ask:askD("Someone pushed a frame over to make this. What size was it before?", [Y(`${cm(w)} by ${cm(sd)}`, "the strips don’t change their length."), [`${cm(w)} by ${cm(h)}`, `The strips at the sides are ${cm(sd)} long, so it was ${cm(sd)} high.`], [`${cm(w + x)} by ${cm(h)}`, `The bottom strip is ${cm(w)} long.`]]), stV:v => F({ mid:cm2(A), gh:v === "a" ? [u1] : null }), fin:() => F({ mid:cm2(A), gh:[u1] }), w:[LINE(EL(`Frame: ${N(w)} × ${N(sd)} = ${cm2(A0)} before`), { gate:"fr" })] });
    add("pk", "If it was a stack", "A stack keeps its sheets.", { st0:F({ mid:cm2(A) }), ask:askD("Someone slid a stack of paper to make this. What size was it before?", [Y(`${cm(w)} by ${cm(h)}`, "the stack is as high as it was."), [`${cm(w)} by ${cm(sd)}`, `Then it would still be ${cm(sd)} high. Sliding doesn’t change the height.`], [`${cm(w + x)} by ${cm(h)}`, `Each sheet is ${cm(w)} long.`]]), stV:v => F({ mid:cm2(A), gh:v === "a" ? [u2] : null }), fin:() => F({ mid:cm2(A), gh:[u2] }), w:[LINE(EL(`Stack: ${N(w)} × ${N(h)} = ${cm2(A)} before`), { gate:"pk" })] });
    add("ch", "Which one changed?", `The frame was ${cm2(A0)}, and the stack was ${cm2(A)}.`, { st0:F({ mid:cm2(A), gh:[u1, u2] }), ask:askD("Which one has a different area now?", [Y("The frame", `it lost ${cm2(A0 - A)}. The stack is the same as it was.`), ["The stack", `It was ${N(w)} × ${N(h)}, and it is ${N(w)} × ${N(h)} now.`], ["Both of them", `The stack is still ${cm(h)} high.`]]), w:[SENT(`The frame lost ${cm2(A0 - A)}. The stack lost nothing.`, { gate:"ch", ans:true })] });
    if(set.what) add("tl", "Can you tell which it was?", "Nobody told you how it was made.", { ask:askD("You only see the leaning shape. Can you tell if it was a frame or a stack?", [Y("No. Either one can make it", "they started at different heights, and they look the same now."), ["Yes. It was a stack, because the area is the same", "The same as what? You didn’t see it before."], ["Yes. It was a frame, because it leans", "A stack can lean as well."]]) });
    if(set.tem) temS(add, `A student says a parallelogram with sides of ${cm(w)} and ${cm(sd)} always has an area of ${cm2(A0)}. What would you say?`, [Y(`Only when it stands straight up`, "the more it leans, the lower it is, and the less area it has."), ["That is right", `This one has those sides, and its area is ${cm2(A)}.`], [`It is always ${cm2(A)}`, "Lean it more and it gets lower. The sides don’t tell you how high it is."]]);
    live(add, TIP[1]);
  }
  /* ---------------- tab 1, Spicy: half of its area ---------------- */
  function stepsHa(add, q, R, set){
    const { w, s } = q, { A0, A, h, E } = R, F = o => LE(w, { fr:FRw(w, s, s, Object.assign({ we:rd(E), wk:`≈ ${ins(99.9)}` }, o || {})) }), P0 = F({ e:rd(E), k:ins(A0), hl:cm(s) }), W = { a:"More than halfway to the ground", b:"Exactly halfway to the ground, at 45°", c:"Less than halfway to the ground" }, H = F({ a:30, e:rd(E), k:[ins(A), "g"], hl:cm(h) }), s45 = Math.round(A0 * Math.SQRT1_2 * 10) / 10;
    if(set.what) callS(add, q, `It is ${cm(w)} by ${cm(s)}.`, P0, "You push the frame over until it has half of its area. How far over is it?", W);
    add("hi", "How high is it then?", `Half of ${cm2(A0)} is ${cm2(A)}.`, { dur:700, st0:P0, ask:ms(1500, askD(`The base is still ${cm(w)}. How high is it when the area is ${cm2(A)}?`, [Y(cm(h), `${N(w)} × ${N(h)} = ${N(A)}.`), [cm(s), `${N(w)} × ${N(s)} is all of the area.`], [cm(h / 2), `${N(w)} × ${N(h / 2)} is only ${N(w * h / 2)}.`]])), stV:v => v === "a" ? H : P0, fin:() => H, w:[LINE(EL(`${N(A)} ÷ ${N(w)} = ${cm(h)}`), { gate:"hi", ans:true })] });
    add("an", "How far over is that?", "The side makes an angle with the ground.", { st0:F({ a:30, e:rd(E), k:ins(A), hl:cm(h), ag:"30°" }), back:set.what ? calledBack("gs", W, "a") : undefined, ask:askD("Now its side makes 30° with the ground. It started at 90°. Is that halfway over?", [Y("No, it is further than halfway", "it was pushed through 60°. Halfway is 45°."), ["Yes, because half of the area is left", "Half of the height is left. The angle went from 90° to 30°."], ["No, it isn’t halfway yet", "Halfway is 45°. At 30° it is closer to the ground than that."]]), w:[LINE("Half of the area: 30° from the ground", { gate:"an" })] });
    if(set.what) add("hf", "What about halfway?", "Now its side makes 45° with the ground.", { dur:1100, st0:F({ a:45, e:rd(E), ag:"45°" }), ask:askD("Halfway over, at 45°, how much of its area does it still have?", [Y("More than half", `about ${cm2(s45)} of the ${cm2(A0)}.`), ["Half", `It is still about ${cm(Math.round(s * Math.SQRT1_2 * 10) / 10)} high, and that is more than half of ${cm(s)}.`], ["Less than half", `It is still about ${cm(Math.round(s * Math.SQRT1_2 * 10) / 10)} high.`]]), stV:v => F({ a:45, e:rd(E), ag:"45°", k:v === "a" ? `≈ ${cm2(s45)} inside` : null }), fin:() => F({ a:45, e:rd(E), ag:"45°", k:`≈ ${cm2(s45)} inside` }), w:[LINE(`At 45°: about ${cm2(s45)}`, { gate:"hf" })] });
    add("fl", "All the way down", "Push it until it is flat.", { dur:1200, st0:F({ a:0, hl:null, sl:null }), ask:askD("The frame is flat on the ground. What are its area and the distance round it?", [Y(`No area, and ${cm(E)} round`, "the strips are all still there, but there is no room between them."), [`No area, and nothing round it`, `The four strips are still ${cm(E)} long altogether.`], [`${cm2(A0)}, and ${cm(E)} round`, "It has no height, so there is nothing inside it."]]), stV:v => F({ a:0, hl:null, sl:null, e:v === "a" ? [rd(E), "g"] : null, k:v === "a" ? ins(0) : null }), fin:() => F({ a:0, hl:null, sl:null, e:[rd(E), "g"], k:ins(0) }), w:[SENT(`It is ${cm(E)} round the whole time. The area goes from ${cm2(A0)} to 0.`, { gate:"fl" })] });
    if(set.tem) temS(add, "A student says two shapes that are the same distance round must have the same area. What would you say?", [Y(`This frame is always ${cm(E)} round, and its area can be anything up to ${cm2(A0)}`, "the area depends on how high it is."), ["That is right", "Push the frame flat. The distance round it hasn’t changed."], ["That is only true for rectangles", `Rectangles can be different too. ${cm(1)} by ${cm(E / 2 - 1)} is ${cm(E)} round.`]]);
    live(add, TIP[1]);
  }

  /* ---------------- the pictures of the other tabs ---------------- */
  const BH = (P, o) => Object.assign({ m:"bh", P, b:0, rot:0, h:0, sl:null, hl:null, wl:cm(12.5), tx:[""] }, o || {});
  /* the height for side i as a line that can be labelled */
  const hLn = (P, i, w, c) => { const s = bsP(P, i), f = ftP(P, i), H = hiP(P, i), F = [s.p[0] + s.d[0] * f, s.p[1] + s.d[1] * f], sd = f > s.L * .6 ? -1 : 1, e = f < -1e-6 ? [s.p, F] : f > s.L + 1e-6 ? [s.q, F] : null; return { e, p:F, q:[F[0] + s.n[0] * H, F[1] + s.n[1] * H], w, c, r:{ p:F, d:[s.d[0] * sd, s.d[1] * sd], n:s.n }, sg:f > s.L * .5 ? 1 : -1 }; };
  const sq0 = (P, i) => ({ at:0 }), sqF = (P, i) => ({ at:ftP(P, i) });

  /* ---------------- tab 2, Sweet: which line is the height? ---------------- */
  function stepsHl(add, q, R, set){
    const { t, b, h, x } = q, { P, A, sl } = R, nm = nmSh(t), T = [x, h], side = x > b / 2 ? [b, 0] : [0, 0], sF = t === "p" ? [0, 0] : side, fx = r6(clamp(x + (x > b / 2 ? -1 : 1) * Math.max(1.6, h * .42), .5, b - .5)), perm = [[0, 1, 2], [1, 2, 0], [2, 0, 1], [1, 0, 2]][hsh(t + b + h + x) % 4], LT = ["A", "B", "C"], ends = [[x, 0], [fx, 0], sF];
    /* line perm[i] has letter i: 0 the height, 1 a line that leans, 2 a side */
    const let_ = k => LT[perm.indexOf(k)], idk = k => "abc"[perm.indexOf(k)], ofV = v => perm["abc".indexOf(v)], rots = [90, 180, -60, 140], r1 = rots[hsh("r" + b + h + x) % 4], F = o => BH(P, Object.assign({ fit:[0, r1], inc:[[x, 0]] }, o || {})), X = LT.map((n, i) => { const e = ends[perm[i]]; return { p:e, q:T, n, k:perm[i] === 2 ? .36 : .5, sd:perm[i] === 2 ? 1 : 0 }; }), P0 = F({ xl:X }), PV = v => { const k = ofV(v); return k === 0 ? F({ h:1, xl:X.map((z, i) => perm[i] === 0 ? null : z), sq:{ at:x } }) : F({ xl:X, sq:{ at:ends[k][0] } }); }, WY = { 0:Yes("it goes straight up from the base, at a right angle."), 1:"That line leans. The edge of the set square goes straight up, and the line doesn’t follow it.", 2:"That is a side, and it leans. Hold the set square against it." };
    add("ln", "Which line is the height?", "The base is blue. Use the set square to check.", { dur:700, st0:P0, ask:{ q:"Which line is the height for the blue base?", keep:true, ms:1500, ok:idk(0), opts:LT.map((n, i) => ["abc"[i], `Line ${n}`]), why:Object.fromEntries([0, 1, 2].map(i => ["abc"[i], WY[perm[i]]])) }, stV:PV, fin:() => PV(idk(0)), w:[LINE(`Line ${let_(0)} is the height`, { gate:"ln" })] });
    if(set.what) add("wh", "How do you know?", "Look at where each line meets the base.", { ask:askD("What makes a line the height?", [Y("It meets the base at a right angle", "so it says how far the top is from the base."), ["It goes from the base to the top", "All three lines do that."], ["It is inside the shape", `Line ${let_(1)} is inside it too, but it leans.`]]), w:[SENT("The height meets the base at a right angle.", { gate:"wh" })] });
    const H1 = o => F(Object.assign({ h:1 }, o || {})); add("tu", "Turn the page", "The triangle hasn’t changed. Only the page has.".replace("triangle", nm), { dur:1300, st0:H1({ rot:r1 }), ask:askD("Is the orange line still the height for the blue base?", [Y("Yes", "it still meets the base at a right angle."), ["No, because the base has to be at the bottom", "Turn your head. It is the same shape, and the same base."], ["No, because the height has to go up the page", "It has to meet the base at a right angle. That can be in any direction."]]), w:[SENT("Turning the page doesn’t change the height.", { gate:"tu" })] });
    add("ar", "Now the area", `The base is ${cm(b)}, and the height is ${cm(h)}.`, { dur:1200, st0:H1({ sl:[cm(b)], hl:cm(h) }), ask:askD(`What is the area of the ${nm}?`, t === "t" ? [Y(cm2(A), `half of ${N(b)} × ${N(h)}.`), [cm2(b * h), `That is ${N(b)} × ${N(h)}. The triangle is half of that.`], [cm2(b + h), "That adds the two lengths. Multiply, and then halve it."]] : [Y(cm2(A), `${N(b)} × ${N(h)}.`), [cm2(A / 2), "That would be a triangle. This is all of the parallelogram."], [cm2(b + h), "That adds the two lengths. Multiply them."]]), stV:v => H1({ sl:[cm(b)], hl:cm(h), mid:v === "a" ? cm2(A) : null }), fin:() => H1({ sl:[cm(b)], hl:cm(h), mid:cm2(A) }), w:[LINE(EL(ARq(t, b, h)), { gate:"ar", ans:true })] });
    if(set.tem) temS(add, `A student used line ${let_(2)}, because it goes along the edge of the ${nm}. What would you say?`, [Y(`That line leans, so it is longer than the height`, `the height is ${cm(h)}, and that side is ${exN(sl) ? "" : "about "}${cm(+sl.toFixed(1))}.`), ["That is right", "Hold the corner of a page against the base. The side doesn’t follow it."], ["You can use any of the three lines", "They are different lengths, so they would give different areas."]]);
    live(add, TIP[2]);
  }
  /* ---------------- tab 2, Mild: two sides, two heights ---------------- */
  function stepsAn(add, q, R, set){
    const { p, q:s, hp } = q, { P, A, hq, r1 } = R, sl = [cm(p), cm(s)], ap = !exN(hq), F = o => BH(P, Object.assign({ fit:[0, r1], sl }, o || {})), L0 = c => hLn(P, 0, cm(hp), c), L1 = c => hLn(P, 1, cm(hq), c), G = "#64748b", A0 = F({ xl:[L0(), L1()] }), A1 = o => F(Object.assign({ h:1, hl:cm(hp), xl:[null, L1(G)] }, o || {})), B0 = F({ b:1, rot:r1, xl:[L0(), L1()] }), B1 = o => F(Object.assign({ b:1, rot:r1, h:1, hl:cm(hq), xl:[L0(G), null] }, o || {}));
    add("b1", "Choose a base", "The base is blue. Two heights are marked.", { dur:700, st0:A0, ask:ms(1500, askD("Which height goes with the blue base?", [Y(cm(hp), "it meets the blue side at a right angle."), [cm(hq), "It meets the other side at a right angle, not the blue one."], [cm(s), "That is a side, and it leans. It isn’t a height."]])), stV:v => v === "a" ? A1({ sq:sqF(P, 0) }) : A0, fin:() => A1({ sq:sqF(P, 0) }), w:[LINE(`Base ${cm(p)}, height ${cm(hp)}`, { gate:"b1" })] });
    add("a1", "The area", "Base × height.", { st0:A1(), ask:askD("What is the area?", [Y(cm2(A), `${N(p)} × ${N(hp)}.`), [cm2(p * s), `That is ${N(p)} × ${N(s)}. ${cm(s)} is a side, not a height.`], [cm2(p * hq), `${cm(hq)} goes with the other side.`], ...(near(p, s) ? [[cm2(A / 2), "That would be a triangle. This is all of the parallelogram."]] : [])]), stV:v => A1({ mid:v === "a" ? cm2(A) : null }), fin:() => A1({ mid:cm2(A) }), w:[LINE(EL(ARq("p", p, hp)), { gate:"a1" })] });
    add("b2", "Now use the other side", "Turn the page, so that the other side is at the bottom.", { dur:1500, st0:B0, ask:ms(1500, askD("The base is the other side now. Which height goes with it?", [Y(cm(hq), "it meets the blue side at a right angle."), [cm(hp), "That one goes with the other side."], [cm(p), "That is a side, and it leans. It isn’t a height."]])), stV:v => v === "a" ? B1({ sq:sqF(P, 1) }) : B0, fin:() => B1({ sq:sqF(P, 1) }), w:[LINE(`Base ${cm(s)}, height ${cm(hq)}`, { gate:"b2" })] });
    add("a2", "The area again", `This time it is ${N(s)} × ${N(hq)}.`, { st0:B1(), ask:askD("What is the area this time?", [Y(cm2(A), `${N(s)} × ${N(hq)}. It is the same as before.`), [cm2(s * hp), `${cm(hp)} goes with the other side.`], [cm2(p * hq), `${cm(p)} isn’t the base now.`], ...(near(p, s) ? [[cm2(p * s), `That is ${N(p)} × ${N(s)}. One of them is a side that leans.`], [cm2(A / 2), "That would be a triangle. This is all of the parallelogram."]] : [])]), stV:v => B1({ mid:v === "a" ? cm2(A) : null }), fin:() => B1({ mid:cm2(A) }), w:[LINE(EL(ARq("p", s, hq)), { gate:"a2", ans:true })] });
    if(set.what) add("wy", "Why is it the same?", `${N(p)} × ${N(hp)}, and ${N(s)} × ${N(hq)}.`, { ask:askD(`Both of them make ${cm2(A)}. Why?`, [Y("It is the same shape", "it covers the same amount, whichever side you call the base."), ["It is only luck", "Try another one in Explore. It happens every time."], near(p, s) ? ["Each one is half of the shape", "Each of them covers all of it."] : ["The two heights are the same", `One is ${cm(hp)}, and the other is ${cm(hq)}.`]]), w:[SENT("Any side can be the base. Then use the height that meets it at a right angle.", { gate:"wy" })] });
    if(set.tem) temS(add, "A student says the base is always the side at the bottom of the page. What would you say?", [Y("Any side can be the base", "turn the page, and another side is at the bottom."), ["That is right", "Then the area would depend on how you hold the page."], ["The base is always the longest side", `You used ${cm(p)} and then ${cm(s)}. Both of them worked.`]]);
    live(add, TIP[2]);
  }
  /* ---------------- tab 2, Medium: the height is outside ---------------- */
  function stepsOu(add, q, R, set){
    const { t, b, h, x } = q, { P, A, sl } = R, nm = nmSh(t), xb = t === "t" ? x : x, SL = t === "t" ? [cm(b), cm(sl)] : [cm(b), null, null, cm(sl)], F = o => BH(P, Object.assign({ inc:[[0, 0], [x + (t === "t" ? 1 : 0), 0], [-h * .66, 0]], sl:[cm(b)] }, o || {})), ar = ARv(t, b, x), up = t === "t" ? triB(b, h, r6(b * .4)) : parB(b, h, 0), S1 = at => F({ sq:{ at } }), E1 = F({ h:1, sq:{ at:x } }), L = o => F(Object.assign({ h:1, sl:SL, hl:cm(h) }, o || {}));
    add("sq", "Slide the set square", "Slide it along the base, until its upright edge touches the top corner.", { dur:700, st0:F({ sq:{ at:0 } }), ask:ms(1700, askD(`Where will the set square be when it touches the top corner${t === "p" ? " on the left" : ""}?`, [Y("Past the end of the base", "the top corner isn’t above the base."), ["At the end of the base", "The top corner is further along than that."], ["In the middle of the base", "The top corner is a long way past the middle."]])), stV:v => v === "a" ? S1(x) : v === "b" ? S1(b) : S1(b / 2), fin:() => S1(x), w:[SENT("It goes past the end of the base.", { gate:"sq" })] });
    add("he", "Is that the height?", "Make the base line longer with a dashed line, so that they meet.", { dur:1100, st0:E1, ask:askD(`The orange line is outside the ${nm}. Is it the height?`, [Y("Yes. It is how far the top is from the base line", "it meets the line that the base is on at a right angle."), [`No. The height has to be inside the ${nm}`, "It doesn’t. It says how high the top is, wherever the top is."], [`No. The height is the ${cm(+sl.toFixed(1))} side`, "That side leans, so it is longer than the height."]]), w:[SENT("A height can be outside the shape.", { gate:"he" })] });
    add("ar", "Now the area", `The base is still ${cm(b)}.`, { st0:L(), ask:askD(`What is the area of the ${nm}?`, [Y(EL(ARq(t, b, h)), "the base, and the height that goes with it."), [EL(ARq(t, x, h)), `The base is only the side of the ${nm}: ${cm(b)}. The dashed part isn’t part of it.`], [EL(ARq(t, b, +sl.toFixed(1))), `${cm(+sl.toFixed(1))} is a side that leans. The height is ${cm(h)}.`]]), stV:v => L({ mid:v === "a" ? cm2(A) : null }), fin:() => L({ mid:cm2(A) }), w:[LINE(EL(ARq(t, b, h)), { gate:"ar", ans:true })] });
    if(set.what) add("cm", "Compare", `The dashed ${t === "t" ? "triangle" : "rectangle"} has the same base and the same height.`, { dur:800, st0:L({ mid:cm2(A), gh:[up] }), ask:askD(`Is the area of the dashed ${t === "t" ? "triangle" : "rectangle"} more, less or the same?`, [Y("The same", "same base and same height."), ["More, because its height is inside", "It doesn’t matter where the height is."], ["Less, because it isn’t as long", `It isn’t as long, but it has the same base and is as high.`]]), w:[SENT("Same base and same height, so the same area.", { gate:"cm" })] });
    if(set.tem) temS(add, `A student says that this ${nm} is ${cm(x)} along the bottom, because that is how far the dashed line goes. What would you say?`, [Y(`The base is a side of the ${nm}, so it is ${cm(b)}`, "the dashed line only shows where the height is."), ["That is right", `Put your finger on the ${nm}. How much of the line does it touch?`], [`The base is the ${cm(+sl.toFixed(1))} side`, "It could be, but then you would need the height that goes with it."]]);
    live(add, TIP[2]);
  }
  /* ---------------- tab 2, Medium and Spicy: three sides, three heights ---------------- */
  function stepsTh(add, q, R, set){
    const ab = v => exN(v) ? "" : "about ";
    const s = q.s, { P, A, H, r, o, rt } = R, D = 2 * A, sl = s.map(cm), fit = r.slice(), F = (i, z) => BH(P, Object.assign({ b:i, rot:r[i], fit, sl }, z || {})), same = i => [0, 1, 2].find(j => j < i && near(s[j], s[i])), big = s.indexOf(Math.max(...s)), low = s.indexOf(Math.min(...s)), hside = i => rt && i !== big ? [0, 1, 2].find(j => j !== big && j !== i) : null, Z = (i, z) => F(i, Object.assign({ h:1, hl:hside(i) != null ? null : cm(H[i]), hs:hside(i) }, z || {})), q0 = i => `${N(s[i])} × ${N(H[i])}`;
    const cmpW = (a, b) => near(a, b) ? "c" : b < a ? "a" : "b";
    add("t1", "The first side", `The base is ${cm(s[0])}, and the height is ${cm(H[0])}.`, { dur:700, st0:Z(0), ask:askD("What is the area of the triangle?", [Y(cm2(A), `half of ${q0(0)}.`), [cm2(D), `That is ${q0(0)}. The triangle is half of that.`], [cm2(s[0] * s[1] / 2), `That uses the ${cm(s[1])} side. It leans, so it isn’t the height.`]]), stV:v => Z(0, { mid:v === "a" ? cm2(A) : null }), fin:() => Z(0, { mid:cm2(A) }), w:[LINE(EL(ARq("t", s[0], H[0])), { gate:"t1" })] });
    const w1 = cmpW(s[0], s[1]), rz = { a:"A shorter base needs a longer height to make the same area.", b:"A longer base needs a shorter height to make the same area.", c:"The same base and the same area need the same height." }, op = [["a", `More than ${cm(H[0])}`], ["b", `Less than ${cm(H[0])}`], ["c", `${cm(H[0])}, the same as before`]];
    add("p2", "Another side", "It is the same triangle, with another side at the bottom.", { dur:1500, st0:F(1), ask:{ q:`Now the base is ${cm(s[1])}. What will its height be?`, keep:true, ok:w1, opts:op, why:Object.fromEntries(["a", "b", "c"].map(k => [k, k === w1 ? `Yes: ${rz[w1].charAt(0).toLowerCase() + rz[w1].slice(1)}` : rz[w1]])) } });
    const fd = (id, i, t, pre) => { const sm = same(i), hh = hside(i), b1 = N(s[i]); add(id, t, o[i] ? "Its height is outside the triangle this time." : hh != null ? "Look at how the other sides meet it." : `The area is still ${ab(A)}${cm2(A)}.`, { dur:i === 1 ? 900 : 1500, st0:hh != null ? F(i) : F(i, { hl:"?", h:1 }), ask:ms(1700, askD(`${EL(`½ × ${b1} × ? ${exN(A) ? "=" : "≈"} ${AR(A)}`)}. What is the height for this side?`, [Y(cm(H[i]), hh != null ? `half of ${b1} × ${N(H[i])}. It is the other side, because those two sides meet at a right angle.` : sm != null ? `this side is ${cm(s[i])}, the same as ${sm === 0 ? "the first one" : "the one before"}, so its height is the same too.` : `half of ${b1} × ${N(H[i])}.`), [cm(H[i] / 2), `Half of ${b1} × ${N(H[i] / 2)} is only ${exN(H[i]) ? ab(A / 2) : "about "}${cm2(A / 2)}. Remember the half.`], [cm(near(H[big], H[i]) ? H[i] * 2 : H[i === big ? low : big]), near(H[big], H[i]) ? `That would make twice the area.` : `That one goes with the ${cm(s[i === big ? low : big])} side.`]])), stV:v => v === "a" ? Z(i, { sq:sqF(P, i) }) : hh != null ? F(i) : F(i, { hl:"?", h:1 }), fin:() => Z(i, { sq:sqF(P, i) }), w:[LINE(EL(ARq("t", s[i], H[i])), { gate:id, ans:i === 2 })] }); };
    fd("h2", 1, "Find its height"); fd("h3", 2, "And the last side");
    if(set.what) add("pt", "Three bases, three heights", `The area is ${ab(A)}${cm2(A)} each time.`, { st0:Z(2, { mid:cm2(A) }), ask:askD("What do you notice about the three bases and their heights?", [Y("The longest side has the shortest height", `base × height is ${exN(D) ? "" : "about "}${AR(D)} every time, so when one is longer the other is shorter.`), ["The longest side has the longest height", `The longest side is ${cm(s[big])}, and its height is only ${cm(H[big])}.`], ["All of the heights are the same", `They are ${listAnd([...new Set(H.map(z => cm(z)))])}.`].map((z, i) => near(H[0], H[1]) && near(H[1], H[2]) && i ? "They are here, because the sides are all the same too." : z)]), w:[SENT("One triangle has three bases, three heights and one area.", { gate:"pt" })] });
    if(set.tem) temS(add, rt ? "A student says a right-angled triangle only has two heights, because two of them are its sides. What would you say?" : o.some(z => z) ? "A student says two of these sides can’t be the base, because their heights are outside. What would you say?" : "A student says a triangle has only one height, because it is as tall as it is. What would you say?", rt ? [Y("It has three. Each side has its own height", "two of them are sides, and the third one is inside."), ["That is right", `The ${cm(s[big])} side is a base too. Its height is ${cm(H[big])}.`], ["It only has one", "Turn the page, and another side is at the bottom."]] : o.some(z => z) ? [Y("They can. The height is still how far the top is from the base line", "make the base line longer, and they meet at a right angle."), ["That is right", "You used them, and the area came out the same."], ["Only the longest side can be the base", `All three gave ${cm2(A)}.`]] : [Y("It depends on which side is the base", `this one has heights of ${listAnd([...new Set(H.map(z => cm(z)))])}.`), ["That is right", "Turn it onto another side. Is it as tall as before?"], ["It has as many as you like", "It has three sides, so it has three heights."]]);
    live(add, TIP[2]);
  }

  /* ---------------- tab 3, Sweet: which ones make 12? ---------------- */
  function stepsPr(add, q, R, set){
    const { A, a, b } = q, g = R.big, [w, h] = a, mx = Math.max(a[0], b[0], g), Pz = (z, x) => parB(z[0], z[1], x == null ? 1 : x), inc = [[0, 0], [mx + 2, Math.max(2 * h, b[1])]], F = (P, o) => BH(P, Object.assign({ gr:1, h:1, inc }, o || {})), one = (z, x, o) => F(Pz(z, x), Object.assign({ sl:[cm(z[0])], hl:cm(z[1]) }, o || {})), pV = v => v === "b" ? one(b) : v === "c" ? BH(Pz([g, g]), { gr:1, h:1, inc:[[0, 0], [Math.max(mx + 2, g + 1), Math.max(2 * h, g)]], sl:[cm(g)], hl:cm(g) }) : one(a), T = (k, o) => F(triB(w, k, w - 1), Object.assign({ sl:[cm(w)], hl:cm(k) }, o || {}));
    add("wh", `Which ones make ${cm2(A)}?`, "More than one can be right.", { dur:700, st0:BH(Pz(a), { gr:1, inc }), ask:Object.assign(ms(900, askD(`You want a parallelogram with an area of ${cm2(A)}. Which base and height would you use? More than one can be right.`, [Y(`${cm(a[0])} and ${cm(a[1])}`, `${N(a[0])} × ${N(a[1])} = ${N(A)}.`, shT(Pz(a), { h:1, lb:cm(a[0]), lh:cm(a[1]) })), Y(`${cm(b[0])} and ${cm(b[1])}`, `${N(b[0])} × ${N(b[1])} = ${N(A)}.`, shT(Pz(b), { h:1, lb:cm(b[0]), lh:cm(b[1]) })), [`${cm(g)} and ${cm(g)}`, `${N(g)} + ${N(g)} = ${N(A)}, but the area is ${N(g)} × ${N(g)}, and that is ${N(g * g)}.`, shT(Pz([g, g]), { h:1, lb:cm(g), lh:cm(g) })]])), { also:["b"] }), stV:pV, fin:() => one(a), w:[LINE(() => { const z = S.votes.wh === "b" ? b : a; return EL(`${N(z[0])} × ${N(z[1])} = ${cm2(A)}`); }, { gate:"wh" })] });
    add("ln", "Make it lean more", `Take the one with a base of ${cm(w)}. Slide its top across.`, { dur:1400, st0:one(a, w, { gh:[Pz(a)] }), ask:askD("The top slides across. Does the area change?", [Y("No", "the base and the height are the same."), ["Yes, it gets bigger", "Its sides are longer now, but the base and the height are the same."], ["Yes, it gets smaller", "It leans more, but the base and the height are the same."]]), w:[SENT("Same base and same height, so the same area.", { gate:"ln" })] });
    add("tr", "Now a triangle", "It has the same base and the same height.", { dur:900, st0:T(h, { gh:[Pz(a, w - 1)] }), ask:askD("What is the area of the triangle?", [Y(cm2(A / 2), "it is half of the parallelogram."), [cm2(A), "That is the parallelogram. Two of these triangles would make it."], [cm2(A * 2), "Then it would be bigger than the parallelogram."]]), stV:v => T(h, { gh:[Pz(a, w - 1)], mid:v === "a" ? cm2(A / 2) : null }), fin:() => T(h, { gh:[Pz(a, w - 1)], mid:cm2(A / 2) }), w:[LINE(EL(ARq("t", w, h)), { gate:"tr" })] });
    if(set.what) add("tw", `A triangle that makes ${cm2(A)}`, `Keep the base of ${cm(w)}.`, { st0:T(h), ask:ms(1500, askD(`How high does the triangle have to be, to make ${cm2(A)}?`, [Y(cm(2 * h), `half of ${N(w)} × ${N(2 * h)} is ${N(A)}. It has to be twice as high as the parallelogram.`), [cm(h), `Half of ${N(w)} × ${N(h)} is only ${N(A / 2)}.`], [cm(4 * h), `Half of ${N(w)} × ${N(4 * h)} is ${N(2 * A)}.`]])), stV:v => v === "a" ? T(2 * h, { mid:cm2(A) }) : T(h), fin:() => T(2 * h, { mid:cm2(A) }), w:[LINE(EL(ARq("t", w, 2 * h)), { gate:"tw", ans:true })] });
    if(set.tem) temS(add, `A student says every parallelogram with an area of ${cm2(A)} is the same shape. What would you say?`, [Y("They can look very different", "they can be long or short, and lean a little or a lot."), ["That is right", "You have made two already that look different."], ["They are all the same distance round", "The more it leans, the further it is round it."]]);
    live(add, TIP[3]);
  }
  /* ---------------- tab 3: where can the top corner go? ---------------- */
  function stepsTp(add, q, R, set){
    const { b, h, out } = q, { A, p } = R, inc = [[Math.min(0, -1), -h], [b + (out ? 3 : 1), h + 1]], F = (x, y, o) => BH([[0, 0], [b, 0], [x, y]], Object.assign({ gr:1, inc, sl:[cm(b)] }, o || {})), T0 = p[0], pt = (g, z) => p.map((c, i) => ({ p:c, n:"ABC"[i], st:g ? i < 2 ? "g" : z === "c" && i === 2 ? "r" : "" : "" })), mark = Math.floor(b / 2), LT = o => F(T0[0], T0[1], Object.assign({ h:1, hl:cm(h) }, o || {}));
    /* with nothing chosen yet the board shows only the base */
    const Z0 = BH([[0, 0], [b, 0], [T0[0], .02]], { gr:1, inc, sl:[cm(b)] });
    add("hi", "How high is it?", `The base is ${cm(b)}. The area has to be ${cm2(A)}.`, { dur:700, st0:Z0, ask:ms(1200, askD(`${EL(`½ × ${N(b)} × ? = ${N(A)}`)}. How high does the triangle have to be?`, [Y(cm(h), `half of ${N(b)} × ${N(h)} is ${N(A)}.`), [cm(h / 2), `${N(b)} × ${N(h / 2)} is ${N(A)}, but the triangle is only half of that.`], [cm(h * 2), `Half of ${N(b)} × ${N(2 * h)} is ${N(2 * A)}.`]])), stV:v => v === "a" ? LT() : Z0, fin:() => LT(), w:[LINE(EL(ARq("t", b, h)), { gate:"hi", ans:true })] });
    add("wh", "Where can the top corner go?", `It has to make ${cm2(A)}.`, { dur:800, st0:F(T0[0], T0[1], { pt:pt(0) }), ask:Object.assign(ms(1100, { q:"The top corner is at A now. Where could you move it, and still have the same area?", keep:true, ok:"b", opts:[["b", "To B only"], ["c", "To C only"], ["d", "To B or C"], ["n", "Nowhere else"]], why:{ b:Yes(`B is ${cm(h)} from the base${out ? ". The height is outside, and that is fine" : ""}. C is ${cm(h + 1)} from it.`), c:`C is ${cm(h + 1)} from the base, so the area is ${cm2(b * (h + 1) / 2)}.`, d:`B is right. But C is ${cm(h + 1)} from the base, so the area is ${cm2(b * (h + 1) / 2)}.`, n:`Try B. It is ${cm(h)} from the base too.` } })), stV:v => v === "b" ? F(p[1][0], p[1][1], { h:1, hl:cm(h), pt:pt(1) }) : v === "c" ? F(p[2][0], p[2][1], { h:1, hl:cm(h + 1), pt:pt(1, "c") }) : F(T0[0], T0[1], { pt:pt(0) }), fin:() => F(p[1][0], p[1][1], { h:1, hl:cm(h), pt:pt(1) }), w:[LINE(`A and B: ${cm2(A)}`, { gate:"wh" }), LINE(EL(`C: ½ × ${N(b)} × ${N(h + 1)} = ${cm2(b * (h + 1) / 2)}`), { gate:"wh" })] });
    const M = [[-.5, h], [b * .5, h], [b + (out ? 1.6 : .4), h]].map(c => ({ p:c, st:"g", sm:1 })), AB = p.slice(0, 2).map((c, i) => ({ p:c, n:"AB"[i], st:"g" }));
    add("al", "Where else?", "Think of every place that would work.", { st0:F(p[1][0], p[1][1], { pt:AB }), ask:ms(1300, askD(`Where are all of the places that make ${cm2(A)}?`, [Y("Anywhere on a line that is level with the base", `then it is always ${cm(h)} from it.`), ["Only above the middle of the base", "A and B aren’t above the middle, and they both work."], ["Anywhere on a circle", `Then it wouldn’t always be ${cm(h)} from the base.`]])), stV:v => F(p[1][0], p[1][1], { pt:AB.concat(v === "a" ? M : []), loc:v === "a" ? [h] : null }), fin:() => F(p[1][0], p[1][1], { pt:AB.concat(M), loc:[h] }), w:[SENT(`Anywhere on the line, ${cm(h)} from the base.`, { gate:"al" })] });
    if(set.what){ add("be", "What about the other side?", "The triangle could go under the base.", { st0:F(p[1][0], p[1][1], { loc:[h] }), ask:ms(1500, askD(`Is there anywhere under the base that makes ${cm2(A)}?`, [Y(`Yes, on a line ${cm(h)} under it`, "turn the page round, and it is the same triangle."), ["No, because the height would be less than 0", `The height is a distance. It is ${cm(h)} from the base, on the other side.`], ["Yes, but only right under the base", `It can go further along as well. It only has to be ${cm(h)} from the line that the base is on.`]])), stV:v => v === "a" ? BH([[0, 0], [b, 0], [r6(b * .6), -h]], { gr:1, inc, sl:[cm(b)], loc:[h, -h], h:1, hl:cm(h) }) : F(p[1][0], p[1][1], { loc:[h] }), fin:() => BH([[0, 0], [b, 0], [r6(b * .6), -h]], { gr:1, inc, sl:[cm(b)], loc:[h, -h], h:1, hl:cm(h) }), w:[LINE("There are two lines: one on each side.", { gate:"be" })] }); }
    if(set.tem) temS(add, "A student says that the triangle gets bigger as its top corner moves further along the line, because it gets longer. What would you say?", [Y("It gets longer, but it gets thinner too", "the base and the height don’t change, so the area doesn’t."), ["That is right", `Work it out: half of ${N(b)} × ${N(h)}, wherever the top is.`], ["It gets smaller", "The base and the height don’t change."]]);
    live(add, TIP[3]);
  }
  /* ---------------- tab 3, Medium: double it ---------------- */
  function stepsDb(add, q, R, set){
    const { t, b, h } = q, { A } = R, x = t === "t" ? r6(b * .3) : 1, sh = (B, H, X) => t === "t" ? triB(B, H, X) : parB(B, H, X), nm = nmSh(t), x2 = 2 * x, inc = [[0, 0], [2 * b + (t === "t" ? 0 : x2), 2 * h]], F = (P, o) => BH(P, Object.assign({ inc, h:1 }, o || {})), P1 = sh(b, h, x), Pb = sh(2 * b, h, x), Ph = sh(b, 2 * h, x2), P4 = sh(2 * b, 2 * h, x2), lb = (B, H, o) => Object.assign({ sl:[cm(B)], hl:cm(H) }, o || {}), W = { a:"4 times as big", b:"Twice as big", c:"8 times as big" }, mv = (P, d) => P.map(p => [p[0] + d[0], p[1] + d[1]]);
    const dvB = t === "t" ? [[[b, 0], [x, h]]] : [[[b, 0], [b + x, h]]], dvH = t === "t" ? null : [[[x, h], [b + x, h]]], dv4 = t === "t" ? [[[b, 0], [x, h]], [[x, h], [b + x, h]], [[b, 0], [b + x, h]]] : [[[b, 0], [b + x2, 2 * h]], [[x, h], [2 * b + x, h]]];
    if(set.what) callS(add, q, "", F(P1, lb(b, h)), "You double the base, and you double the height. What happens to the area?", W);
    add("db", "Double the base", "Keep the same height.", { dur:1200, st0:F(Pb, lb(2 * b, h)), ask:askD("What happens to the area?", [Y("It is twice as big", t === "t" ? "the line cuts it into two triangles. They have the same base and the same height." : "two of the old ones fit in it, side by side."), ["It is 4 times as big", `Work it out: ${BHs(t, 2 * b, h)} = ${cm2(2 * A)}. It was ${cm2(A)}.`], [`It is ${cm2(b)} bigger`, `Work it out: ${BHs(t, 2 * b, h)} = ${cm2(2 * A)}. It was ${cm2(A)}.`]]), stV:v => F(Pb, lb(2 * b, h, { dv:v === "a" ? dvB : null })), fin:() => F(Pb, lb(2 * b, h, { dv:dvB })), w:[LINE(EL(ARq(t, b, h))), LINE(EL(ARq(t, 2 * b, h)), { gate:"db" })] });
    add("dh", "Double the height", "Go back to the first base.", { dur:1200, st0:F(Ph, lb(b, 2 * h)), ask:askD("What happens to the area this time?", [Y("It is twice as big", t === "t" ? `${BHs(t, b, 2 * h)} = ${cm2(2 * A)}.` : "two of the old ones fit in it, one on top of the other."), ["It stays the same", `It is twice as high now: ${BHs(t, b, 2 * h)} = ${cm2(2 * A)}.`], ["It is 4 times as big", `Work it out: ${BHs(t, b, 2 * h)} = ${cm2(2 * A)}. It was ${cm2(A)}.`]]), stV:v => F(Ph, lb(b, 2 * h, { dv:v === "a" ? dvH : null })), fin:() => F(Ph, lb(b, 2 * h, { dv:dvH })), w:[LINE(EL(ARq(t, b, 2 * h)), { gate:"dh" })] });
    add("bo", "Double both", "Twice the base, and twice the height.", { dur:1200, st0:F(P4, lb(2 * b, 2 * h)), back:set.what ? calledBack("gs", W, "a") : undefined, ask:askD("And now?", [Y("It is 4 times as big", "twice as big, and then twice as big again. 4 of the old ones fit in it."), ["It is twice as big", `Work it out: ${BHs(t, 2 * b, 2 * h)} = ${cm2(4 * A)}. It was ${cm2(A)}.`], ["It is 8 times as big", `Work it out: ${BHs(t, 2 * b, 2 * h)} = ${cm2(4 * A)}. It was ${cm2(A)}.`]]), stV:v => F(P4, lb(2 * b, 2 * h, { dv:v === "a" ? dv4 : null })), fin:() => F(P4, lb(2 * b, 2 * h, { dv:dv4 })), w:[LINE(EL(ARq(t, 2 * b, 2 * h)), { gate:"bo", ans:true })] });
    if(set.what){ const P5 = sh(2 * b, h / 2, x); add("on", "Double one, halve the other", "Twice the base, and half of the height.", { dur:1200, st0:F(P5, lb(2 * b, h / 2)), ask:askD(`Compare it with the first ${nm}. What has happened to the area?`, [Y("It stays the same", `${BHs(t, 2 * b, h / 2)} = ${cm2(A)}.`), ["It is twice as big", `The base is, but the height is only half: ${BHs(t, 2 * b, h / 2)} = ${cm2(A)}.`], ["It is half as big", `The height is, but the base is twice as long: ${BHs(t, 2 * b, h / 2)} = ${cm2(A)}.`]]), w:[LINE(EL(ARq(t, 2 * b, h / 2)), { gate:"on" })] }); }
    if(set.tem) temS(add, `A student wants twice the area, so they double every length of the ${nm}. What would you say?`, [Y("That makes 4 times the area", "double the base or the height, but not both."), ["That is right", "Look at the big one. 4 of the old ones fit in it."], ["That doesn’t change the area", "It does. It is longer and higher."]]);
    live(add, TIP[3]);
  }
  /* ---------------- tab 3, Spicy: a triangle and a parallelogram ---------------- */
  function stepsTb(add, q, R, set){
    const { b, h } = q, { A } = R, Q = parB(b, h, 1), inc = [[0, 0], [2 * b, 2 * h]], F = (P, o) => BH(P, Object.assign({ inc, h:1 }, o || {})), T = (B, H, o) => F(triB(B, H, r6(B * .3)), Object.assign({ sl:[cm(B)], hl:cm(H) }, o || {})), P0 = F(Q, { sl:[cm(b)], hl:cm(h) });
    add("ar", "The parallelogram first", "Base × height.", { dur:700, st0:P0, ask:askD("What is its area?", [Y(cm2(A), `${N(b)} × ${N(h)}.`), [cm2(A / 2), "That would be a triangle with this base and height."], [cm2(b + h), "That adds the two lengths. Multiply them."]]), stV:v => F(Q, { sl:[cm(b)], hl:cm(h), mid:v === "a" ? cm2(A) : null }), fin:() => F(Q, { sl:[cm(b)], hl:cm(h), mid:cm2(A) }), w:[LINE(EL(ARq("p", b, h)), { gate:"ar" })] });
    add("hi", "A triangle on the same base", `Its area is ${cm2(A)} too.`, { dur:900, st0:T(b, h, { gh:[Q], hl:"?" }), ask:ms(1500, askD(`A triangle has the same base, ${cm(b)}, and the same area, ${cm2(A)}. How high is it?`, [Y(cm(2 * h), `half of ${N(b)} × ${N(2 * h)} is ${N(A)}.`), [cm(h), `Half of ${N(b)} × ${N(h)} is only ${N(A / 2)}.`], [cm(h / 2), "Then it would be even smaller."]])), stV:v => v === "a" ? T(b, 2 * h, { gh:[Q], mid:cm2(A) }) : T(b, h, { gh:[Q], hl:"?" }), fin:() => T(b, 2 * h, { gh:[Q], mid:cm2(A) }), w:[LINE(EL(ARq("t", b, 2 * h)), { gate:"hi", ans:true })] });
    add("ba", "Or with the same height", `Now it is ${cm(h)} high, and its area is still ${cm2(A)}.`, { dur:900, st0:T(b, h, { gh:[Q], sl:["?"] }), ask:ms(1500, askD(`A triangle has the same height, ${cm(h)}, and the same area, ${cm2(A)}. How long is its base?`, [Y(cm(2 * b), `half of ${N(2 * b)} × ${N(h)} is ${N(A)}.`), [cm(b), `Half of ${N(b)} × ${N(h)} is only ${N(A / 2)}.`], [cm(4 * b), `Half of ${N(4 * b)} × ${N(h)} is ${N(2 * A)}.`]])), stV:v => v === "a" ? T(2 * b, h, { gh:[Q], mid:cm2(A) }) : T(b, h, { gh:[Q], sl:["?"] }), fin:() => T(2 * b, h, { gh:[Q], mid:cm2(A) }), w:[LINE(EL(ARq("t", 2 * b, h)), { gate:"ba", ans:true })] });
    if(set.what) add("wy", "Does it always work?", "Try it with other numbers.", { ask:askD("A triangle and a parallelogram have the same area and the same base. What is always true?", [Y("The triangle is twice as high", "a triangle is half of its base × its height, so it needs twice the height."), ["The triangle is half as high", "Then its area would be a quarter of the other one."], ["They are the same height", "Then the triangle would have half of the area."]]), w:[SENT("Same base and same area: the triangle is twice as high.", { gate:"wy" })] });
    if(set.tem) temS(add, "A student says the triangle has to be half as high, because its rule has a half in it. What would you say?", [Y("It has to be twice as high, to make up for the half", `half of ${N(b)} × ${N(2 * h)} is ${N(A)}.`), ["That is right", `Work it out: half of ${N(b)} × ${N(h / 2)} is only ${N(A / 4)}.`], ["It should be the same height", `Half of ${N(b)} × ${N(h)} is ${N(A / 2)}.`]]);
    live(add, TIP[3]);
  }

  /* ---------------- tab 4, Sweet: a length you don’t need ---------------- */
  function stepsNd(add, q, R, set){
    const { t, b, h, x } = q, { P, A, sl } = R, nm = nmSh(t), F = o => BH(P, Object.assign({ b:null, sl:t === "t" ? [cm(b), null, cm(sl)] : [cm(b), null, null, cm(sl)], xl:[hLn(P, 0, cm(h), "#475569")] }, o || {})), Hh = o => BH(P, Object.assign({ h:1, hl:cm(h), sl:t === "t" ? [cm(b), null, cm(sl)] : [cm(b), null, null, cm(sl)] }, o || {})), E = 2 * (b + sl);
    add("wh", "Which two lengths?", "There are three lengths, and you only need two.", { dur:700, st0:F(), ask:ms(900, askD(`Which two lengths do you need for the area of the ${nm}?`, [Y(`${cm(b)} and ${cm(h)}`, "they meet at a right angle: the base, and its height."), [`${cm(b)} and ${cm(sl)}`, `The ${cm(sl)} side leans. It isn’t how high the ${nm} is.`], [`${cm(h)} and ${cm(sl)}`, "They don’t meet at a right angle."]])), stV:v => v === "a" ? Hh() : F(), fin:() => Hh(), w:[LINE(`Base ${cm(b)}, height ${cm(h)}`, { gate:"wh" })] });
    add("ar", "Now the area", t === "t" ? "Half of the base × the height." : "Base × height.", { st0:Hh(), ask:askD(`What is the area of the ${nm}?`, t === "t" ? [Y(cm2(A), `half of ${N(b)} × ${N(h)}.`), [cm2(b * h), `That is ${N(b)} × ${N(h)}. The triangle is half of that.`], [cm2(b * sl / 2), `That uses the ${cm(sl)} side, and it leans.`]] : [Y(cm2(A), `${N(b)} × ${N(h)}.`), [cm2(b * sl), `That uses the ${cm(sl)} side, and it leans.`], [cm2(A / 2), "That would be a triangle."]]), stV:v => Hh({ mid:v === "a" ? cm2(A) : null }), fin:() => Hh({ mid:cm2(A) }), w:[LINE(EL(ARq(t, b, h)), { gate:"ar", ans:true })] });
    add("ex", `What is the ${cm(sl)} for?`, "It is a real length. You just didn’t need it for the area.", { st0:Hh({ mid:cm2(A) }), ask:askD(`When would you need the ${cm(sl)} side?`, [Y(`To find how far it is round the ${nm}`, t === "p" ? `its perimeter is ${N(b)} + ${N(sl)} + ${N(b)} + ${N(sl)} = ${cm(E)}.` : "the edge goes along that side."), ["To find the area more exactly", `${BHs(t, b, h)} is exact already.`], ["Never. It is a mistake", "It is a real length of the shape. It is for a different question."]]), w:t === "p" ? [LINE(EL(`${N(b)} + ${N(sl)} + ${N(b)} + ${N(sl)} = ${cm(E)}`), { gate:"ex" })] : [] });
    if(set.what) add("sp", "How can you spot them?", "Next time, there might be more than one extra length.", { ask:askD("How can you spot the two lengths that you need?", [Y("Look for a right angle", "the base and its height always meet at one."), ["Choose the two biggest numbers", `Here that is ${cm(Math.max(b, sl))} and ${cm(sl === Math.max(b, sl) ? b : Math.max(sl, h))}, and that doesn’t work.`], ["Choose the two sides", "The sides are for the distance round it."]]) });
    if(set.tem) temS(add, `A student multiplies all three lengths. What would you say?`, [Y("An area only needs two: the base and its height", "it is how long, and how high."), ["That is right, because they are all there", "You can be given more than you need."], ["Add them instead", "That doesn’t count squares."]]);
    live(add, TIP[4]);
  }
  /* ---------------- tab 4, Mild: a right-angled triangle, turned ---------------- */
  function stepsNr(add, q, R, set){
    const [c, a, b] = q.s, { P, A, h } = R, r2 = rtP(P, 1), r0 = q.r, F = o => BH(P, Object.assign({ b:null, rot:r0, fit:[r0, r2, 0], sl:[cm(c), cm(a), cm(b)], ra:[2] }, o || {})), T = o => F(Object.assign({ rot:r2, b:1, h:1, hs:2 }, o || {})), k = hsh(q.s.join() + "k") % 2, H0 = o => F(Object.assign({ rot:0, b:0, h:1, hl:"?" }, o || {}));
    add("wh", "Which two lengths?", "You know all three sides, and you only need two of them.", { dur:700, st0:F(), ask:ms(1500, askD("Which two sides are a base and its height?", [Y(`${cm(a)} and ${cm(b)}`, "they meet at the right angle."), [`${cm(c)} and ${cm(a)}`, "They don’t meet at a right angle."], [`${cm(c)} and ${cm(b)}`, "They don’t meet at a right angle."]])), stV:v => v === "a" ? T() : F(), fin:() => T(), w:[LINE(`Base ${cm(a)}, height ${cm(b)}`, { gate:"wh" })] });
    add("ar", "Now the area", "Half of the base × the height.", { st0:T(), ask:askD("What is the area of the triangle?", [Y(cm2(A), `half of ${N(a)} × ${N(b)}.`), [cm2(a * b), `That is ${N(a)} × ${N(b)}. The triangle is half of that.`], [cm2(c * a / 2), `That uses the ${cm(c)} side. It doesn’t meet the ${cm(a)} side at a right angle.`]]), stV:v => T({ mid:v === "a" ? cm2(A) : null }), fin:() => T({ mid:cm2(A) }), w:[LINE(EL(ARq("t", a, b)), { gate:"ar", ans:true })] });
    if(set.what){ add("sw", "Swap them", "Turn the page, so that the other one is at the bottom.", { dur:1400, st0:F({ rot:rtP(P, 2), fit:[r0, r2, 0], b:2, h:1, hs:1, mid:cm2(A) }), ask:askD(`Now ${cm(b)} is the base, and ${cm(a)} is the height. Does the area change?`, [Y("No", `half of ${N(b)} × ${N(a)} is the same as half of ${N(a)} × ${N(b)}.`), ["Yes, because the triangle is taller now", "It is taller, but its base is shorter."], ["Yes, because the base is different", "The base is different, and so is the height. The triangle is the same."]]) });
      add("lo", "What about the longest side?", `The base is ${cm(c)} now.`, { dur:1400, st0:H0(), ask:ms(1300, askD(`Can the ${cm(c)} side be the base as well?`, [Y("Yes, but its height isn’t one of the sides", `it is inside, and it is ${exN(h) ? "" : "about "}${cm(h)}. Half of ${N(c)} × ${N(h)} is ${exN(h) ? "" : "about "}${N(A)} too.`), ["No, because it leans", "Turn the page, and it is at the bottom."], [`Yes, and its height is ${cm(a)}`, `The ${cm(a)} side doesn’t meet it at a right angle.`]])), stV:v => H0(v === "a" ? { hl:cm(h), sq:sqF(P, 0) } : {}), fin:() => H0({ hl:cm(h), sq:sqF(P, 0) }), w:[LINE(EL(ARq("t", c, h)), { gate:"lo" })] }); }
    if(set.tem) temS(add, `A student says the base is ${cm(c)}, because it is the longest side. What would you say?`, [Y("It can be, but then you need the height that goes with it", `the other two sides are easier, because they meet at a right angle.`), ["That is right, and the height is the next longest side", "Do they meet at a right angle?"], ["The longest side can’t be the base", "Any side can be the base."]]);
    live(add, TIP[4]);
  }
  /* ---------------- tab 4, Mild: a parallelogram, turned ---------------- */
  function stepsNt(add, q, R, set){
    const { p, q:s, hp, r:r0 } = q, { P, A, hq, r1 } = R, sl = [cm(p), cm(s)], F = o => BH(P, Object.assign({ b:null, rot:r0, fit:[r0, 0, r1], sl, xl:[hLn(P, 0, cm(hp), "#475569")] }, o || {})), T = o => BH(P, Object.assign({ fit:[r0, 0, r1], sl, h:1, hl:cm(hp) }, o || {})), U = o => BH(P, Object.assign({ fit:[r0, 0, r1], sl, b:1, rot:r1 }, o || {}));
    add("wh", "Which two lengths?", "There are three lengths, and you only need two.", { dur:700, st0:F(), ask:ms(1400, askD("Which two lengths do you need for the area?", [Y(`${cm(p)} and ${cm(hp)}`, "they meet at a right angle: a base, and its height."), [`${cm(p)} and ${cm(s)}`, "Those are the two sides. They don’t meet at a right angle."], [`${cm(s)} and ${cm(hp)}`, `The ${cm(hp)} line meets the ${cm(p)} side at a right angle, not the ${cm(s)} side.`]])), stV:v => v === "a" ? T() : F(), fin:() => T(), w:[LINE(`Base ${cm(p)}, height ${cm(hp)}`, { gate:"wh" })] });
    add("ar", "Now the area", "Base × height.", { st0:T(), ask:askD("What is the area of the parallelogram?", [Y(cm2(A), `${N(p)} × ${N(hp)}.`), [cm2(p * s), `That is ${N(p)} × ${N(s)}, and those are the two sides.`], [cm2(s * hp), `The ${cm(hp)} height doesn’t go with the ${cm(s)} side.`]]), stV:v => T({ mid:v === "a" ? cm2(A) : null }), fin:() => T({ mid:cm2(A) }), w:[LINE(EL(ARq("p", p, hp)), { gate:"ar", ans:true })] });
    if(set.what) add("ot", `What if ${cm(s)} is the base?`, "Turn the page, so that it is at the bottom.", { dur:1400, st0:U(), ask:ms(1300, askD(`Can you use the ${cm(s)} side as the base?`, [Y("Yes, with a different height", `its height is ${cm(hq)}, and ${N(s)} × ${N(hq)} is ${N(A)} as well.`), [`Yes, with the same height, ${cm(hp)}`, `Then the area would be ${cm2(s * hp)}. The ${cm(hp)} height goes with the other side.`], ["No. There is only one base", "Any side can be the base."]])), stV:v => U(v === "a" ? { h:1, hl:cm(hq), sq:sqF(P, 1) } : {}), fin:() => U({ h:1, hl:cm(hq), sq:sqF(P, 1) }), w:[LINE(EL(ARq("p", s, hq)), { gate:"ot" })] });
    if(set.tem) temS(add, "A student says you can’t tell which one is the height, because the page has been turned. What would you say?", [Y("Look for the right angle", "it doesn’t move when you turn the page."), ["That is right", "Turn your head, or turn the page back."], ["It is always the shortest length", `Here it is. But for the ${cm(s)} side the height is ${cm(hq)}, and that is longer than ${cm(hp)}.`]]);
    live(add, TIP[4]);
  }
  /* ---------------- tab 4, Medium: backwards ---------------- */
  function stepsBk(add, q, R, set){
    const { p, q:s, hp } = q, { P, A, hq, r1 } = R, sl = [cm(p), cm(s)], F = o => BH(P, Object.assign({ fit:[0, r1], sl, h:1, hl:cm(hp) }, o || {})), T = o => BH(P, Object.assign({ fit:[0, r1], sl, b:1, rot:r1, h:1, hl:"?" }, o || {})), qE = eqW(hq);
    add("ar", "Start with the pair you know", `The ${cm(p)} side has a height of ${cm(hp)}.`, { dur:700, st0:F(), ask:askD("What is the area?", [Y(cm2(A), `${N(p)} × ${N(hp)}.`), [cm2(p * s), `That is ${N(p)} × ${N(s)}, and those are the two sides.`], [cm2(s * hp), `The ${cm(hp)} height goes with the ${cm(p)} side.`]]), stV:v => F({ mid:v === "a" ? cm2(A) : null }), fin:() => F({ mid:cm2(A) }), w:[LINE(EL(ARq("p", p, hp)), { gate:"ar" })] });
    if(set.what) add("mo", "Longer, or shorter?", `The ${cm(s)} side is shorter than the ${cm(p)} side.`, { dur:1400, st0:T({ mid:cm2(A) }), ask:askD(`Now the ${cm(s)} side is the base. Will its height be more or less than ${cm(hp)}?`, [Y("More", "the base is shorter, so it needs a longer height to make the same area."), ["Less, because this side is shorter", "Then the area would be smaller. It is the same shape."], ["The same", `Then the area would be only ${cm2(s * hp)}.`]]) });
    add("hq", "Same area, other base", `${N(p)} × ${N(hp)} and ${N(s)} × ? make the same area.`, { dur:1400, st0:T({ mid:cm2(A) }), ask:ms(1600, askD(`${EL(`${N(p)} × ${N(hp)} = ${N(s)} × ?`)}. How long is the other height?`, [Y(cm(hq), `${N(s)} × ${N(hq)} ${qE} ${N(A)}.`), [cm(hp), `${N(s)} × ${N(hp)} is only ${N(s * hp)}. It has to make ${N(A)}.`], [cm(hp + (p - s)), `That adds the difference. ${N(s)} × ${N(hp + p - s)} is ${N(s * (hp + p - s))}, not ${N(A)}.`]])), stV:v => v === "a" ? T({ h:1, hl:cm(hq), sq:sqF(P, 1), mid:cm2(A) }) : T({ mid:cm2(A) }), fin:() => T({ h:1, hl:cm(hq), sq:sqF(P, 1), mid:cm2(A) }), w:[LINE(EL(`${N(s)} × ? = ${N(A)}`)), LINE(EL(`${N(A)} ÷ ${N(s)} ${qE} ${cm(hq)}`), { gate:"hq", ans:true })] });
    if(set.what) add("wy", "Why does it work?", "You didn’t need a new formula.", { st0:T({ h:1, hl:cm(hq), mid:cm2(A) }), ask:askD(`Why does ${N(p)} × ${N(hp)} have to equal ${N(s)} × ${N(hq)}?`, [Y("They are both the area of the same shape", "it has two bases, and only one area."), ["The numbers happen to work out", "They always do. Try your own."], ["The two sides are the same length", `One is ${cm(p)}, and the other is ${cm(s)}.`]]), w:[SENT("One shape has one area, whichever side is the base.", { gate:"wy" })] });
    if(set.tem) temS(add, `A student says the other height is ${cm(hp)} as well, because it is the same parallelogram. What would you say?`, [Y("The area is the same, but the height goes with the base", "change the base, and the height changes too."), ["That is right", `Then the area would be ${cm2(p * hp)} one way, and ${cm2(s * hp)} the other way.`], [`The other height is ${cm(p)}`, `${cm(p)} is a side, and it leans.`]]);
    live(add, TIP[4]);
  }
  /* ---------------- tab 4, Spicy: backwards, with a triangle ---------------- */
  function stepsBt(add, q, R, set){
    const { a, b, ha } = q, { P, A, hb, r1 } = R, sl = [cm(a), cm(b)], F = o => BH(P, Object.assign({ fit:[0, r1], sl, h:1, hl:cm(ha) }, o || {})), T = o => BH(P, Object.assign({ fit:[0, r1], sl, b:1, rot:r1, h:1, hl:"?" }, o || {})), D = a * ha;
    add("ar", "Start with the pair you know", `The ${cm(a)} side has a height of ${cm(ha)}.`, { dur:700, st0:F(), ask:askD("What is the area?", [Y(cm2(A), `half of ${N(a)} × ${N(ha)}.`), [cm2(D), `That is ${N(a)} × ${N(ha)}. The triangle is half of that.`], [cm2(a * b / 2), `That uses the ${cm(b)} side, and it leans.`]]), stV:v => F({ mid:v === "a" ? cm2(A) : null }), fin:() => F({ mid:cm2(A) }), w:[LINE(EL(ARq("t", a, ha)), { gate:"ar" })] });
    add("hb", "Same area, other base", `Now the ${cm(b)} side is the base.`, { dur:1400, st0:T({ mid:cm2(A) }), ask:ms(1600, askD(`${EL(`½ × ${N(b)} × ? = ${N(A)}`)}. How long is the other height?`, [Y(cm(hb), `half of ${N(b)} × ${N(hb)} is ${N(A)}.`), [cm(hb / 2), `Half of ${N(b)} × ${N(hb / 2)} is only ${N(A / 2)}. Remember the half.`], [cm(ha), `That one goes with the ${cm(a)} side.`]])), stV:v => v === "a" ? T({ h:1, hl:cm(hb), sq:sqF(P, 1), mid:cm2(A) }) : T({ mid:cm2(A) }), fin:() => T({ h:1, hl:cm(hb), sq:sqF(P, 1), mid:cm2(A) }), w:[LINE(EL(`½ × ${N(b)} × ? = ${N(A)}`)), LINE(`Other height: ${cm(hb)}`, { gate:"hb", ans:true })] });
    if(set.what) add("hf", "Do you need the half?", `${`½ × ${N(a)} × ${N(ha)} = ½ × ${N(b)} × ?`}`, { st0:T({ h:1, hl:cm(hb), mid:cm2(A) }), ask:askD("Could you find the other height without the ½?", [Y(`Yes. ${EL(`${N(a)} × ${N(ha)} = ${N(b)} × ?`)}`, `if the halves are the same, the wholes are the same. ${N(D)} ÷ ${N(b)} = ${N(hb)}.`), ["No. A triangle always needs the half", "It does for its area. Here both sides are halved, so the wholes are equal as well."], [`Yes. ${EL(`${N(a)} + ${N(ha)} = ${N(b)} + ?`)}`, "The base and the height are multiplied, not added."]]), w:[LINE(EL(`${N(a)} × ${N(ha)} = ${N(b)} × ${N(hb)}`), { gate:"hf" })] });
    if(set.what) add("ck", "Does it make sense?", `${cm(b)} is shorter than ${cm(a)}.`, { ask:askD(`The base is shorter, and its height is ${cm(hb)}, not ${cm(ha)}. Does that make sense?`, [Y("Yes. A shorter base needs a longer height", "the area has to stay the same."), ["No. A shorter base should have a shorter height", "Then the area would be smaller, and it is the same triangle."], ["No. A triangle has only one height", "It has three: one for each side."]]) });
    if(set.tem) temS(add, "A student says you have to know the third side too. What would you say?", [Y("You don’t need it", "one base and its height give the area, and that is enough to work back."), ["That is right", "You found the other height without it."], ["You need all three angles", "You found the other height without any angles."]]);
    live(add, TIP[4]);
  }
  /* ---------------- tab 4, Spicy: a path across a lawn ---------------- */
  function stepsPa(add, q, R, set){
    const { W, off, al } = q, { e, P, A, w, r1 } = R, m1 = Math.max(.6, W * .13), LW = [[-m1, 0], [al + off + m1, 0], [al + off + m1, W], [-m1, W]], F = o => BH(P, Object.assign({ fc:"path", lawn:LW, inc:LW, fit:[0, r1], sl:[cm(al), cm(e)], wl:cm(12.5) }, o || {})), a1 = F({ h:1, hl:cm(W) }), T = o => F(Object.assign({ b:1, rot:r1, h:1, hl:"?" }, o || {}));
    add("wh", "Which two lengths?", `The lawn is ${cm(W)} wide. The path cuts across it.`, { dur:700, st0:F({ b:null, xl:[hLn(P, 0, cm(W), "#475569")] }), ask:ms(1000, askD("Which two lengths give the area of the path?", [Y(`${cm(al)} and ${cm(W)}`, "the part along the edge of the lawn is a base, and the width of the lawn is its height."), [`${cm(al)} and ${cm(e)}`, "Those are the two sides of the path. They don’t meet at a right angle."], [`${cm(e)} and ${cm(W)}`, `The width of the lawn doesn’t meet the ${cm(e)} side at a right angle.`]])), stV:v => v === "a" ? a1 : F({ b:null, xl:[hLn(P, 0, cm(W), "#475569")] }), fin:() => a1, w:[LINE(`Base ${cm(al)}, height ${cm(W)}`, { gate:"wh" })] });
    add("ar", "The area of the path", "It is a parallelogram.", { st0:a1, ask:askD("What is the area of the path?", [Y(cm2(A), `${N(al)} × ${N(W)}.`), [cm2(al * e), `That is ${N(al)} × ${N(e)}, and those are its two sides.`], [cm2(A / 2), "That would be a triangle."]]), stV:v => F({ h:1, hl:cm(W), tx:[v === "a" ? [ARq("p", al, W), "g"] : ""] }), fin:() => F({ h:1, hl:cm(W), tx:[[ARq("p", al, W), "g"]] }), w:[LINE(EL(ARq("p", al, W)), { gate:"ar", ans:true })] });
    add("wi", "How wide is the path?", "Measure straight across it, the way you would walk over it.", { dur:1500, st0:T(), ask:ms(1500, askD(`The path is ${cm(e)} along each edge. ${EL(`${N(e)} × ? = ${N(A)}`)}. How wide is it, straight across?`, [Y(cm(w), `${N(A)} ÷ ${N(e)}.`), [cm(al), `${cm(al)} is along the edge of the lawn. That cuts across the path on a slant.`], [cm(W), "That is the width of the lawn."]])), stV:v => v === "a" ? T({ hl:cm(w), sq:sqF(P, 1), tx:[[`${N(e)} × ${N(w)} = ${cm2(A)}`, "g"]] }) : T(), fin:() => T({ hl:cm(w), sq:sqF(P, 1), tx:[[`${N(e)} × ${N(w)} = ${cm2(A)}`, "g"]] }), w:[LINE(EL(`${N(A)} ÷ ${N(e)} = ${cm(w)}`), { gate:"wi", ans:true })] });
    if(set.what) add("st", "What if it went straight across?", `A path that is ${cm(al)} wide, and goes straight across the lawn.`, { dur:1400, st0:F({ P:parB(al, W, 0).map(p => [p[0] + off / 2, p[1]]), gh:[P], sl:[cm(al)], h:1, hl:cm(W) }), ask:askD("Would a straight path need more paving, less, or the same?", [Y("The same", `it is ${cm(al)} along the edge and ${cm(W)} across, like the first one.`), ["Less, because it is shorter", "It is shorter, but it is wider: they have the same base and the same height."], ["More, because it is wider", "It is wider, but it is shorter: they have the same base and the same height."]]), w:[SENT("Same base and same height, so the same area.", { gate:"st" })] });
    if(set.tem) temS(add, `A student says a path that is ${cm(al)} along the edge of the lawn is ${cm(al)} wide. What would you say?`, [Y("Only if it goes straight across", "the more it slants, the narrower it is to walk on."), ["That is right", `Measure straight across it. It is ${cm(w)}.`], [`It is wider than ${cm(al)}`, `Straight across is the shortest way, so it is less than ${cm(al)}.`]]);
    live(add, TIP[4]);
  }
  const STEPS = { fr:stepsFr, pk:stepsPk, bo:stepsBo, st:stepsSt, ha:stepsHa, hl:stepsHl, an:stepsAn, ou:stepsOu, th:stepsTh, pr:stepsPr, tp:stepsTp, db:stepsDb, tb:stepsTb, nd:stepsNd, nr:stepsNr, nt:stepsNt, bk:stepsBk, bt:stepsBt, pa:stepsPa };
  function stepsFor(add0, q, R, set){ const add1 = mixAdd(add0, q), nd = z => NU(nwS(z)).replace(/<\/span><\/span>([.,?])/g, "$1</span></span>"), add = (id, t, tip, o) => { const a = o && o.ask; if(a){ a.q = nd(a.q); if(a.why) Object.keys(a.why).forEach(k => { a.why[k] = nd(a.why[k]); }); } add1(id, NU(t), NU(tip), o); }; UL_ = q.k === "pa" ? "m" : "cm"; STEPS[q.k](add, q, R, set); }

  /* ---------------- which picture, on which step ---------------- */
  const askOf = (s, v) => s.ask && s.stV && v != null ? s.stV(v) : null, f0 = z => typeof z === "function" ? z() : z;
  const cardSt = () => { const s = ST[1]; return s && s.st0 ? f0(s.st0) : BH(triB(8, 5, 3)); };
  const preS = k => k <= 0 ? cardSt() : ST[k].st0 ? f0(ST[k].st0) : finS(k - 1), finS = k => k <= 0 ? cardSt() : ST[k].fin ? ST[k].fin() : askOf(ST[k], ST[k].ask && ST[k].ask.ok) || preS(k), disS = k => k <= 0 ? cardSt() : askOf(ST[k], S.votes[ST[k].id]) || preS(k);
  /* one picture on its way to the next. Two of different kinds fade; between two steps the stage does the fading */
  function shS(sp, b, A, B, t){ const D = Z => Z.m === "le" ? leS : bhS; if(A.m === B.m) return D(B)(sp, b, A, B, t); if(G.e >= 1 && t < 1) D(A)(sp, b, A, A, 1, { o:1 - seg(t, 0, .45) }); D(B)(sp, b, B, B, 1, G.e >= 1 && t < 1 ? { o:seg(t, .5, 1) } : null); }
  function sceneRaw(k){
    G.bh = G.le = null; const sp = [], b = G.card ? { x:G.u * .5, y:G.u * .3, w:G.W - G.u, h:G.H - G.u * .6 } : roomK(k); if(innerHeight < 500 && !G.card) b.h = Math.min(b.h, Math.max(230, innerHeight - 40));
    if(G.card || k === 0){ G.rc = { x0:b.x, x1:b.x + b.w, y0:b.y, y1:b.y + b.h }; const c = cardSt(); shS(sp, b, c, c, 1); return sp; }
    const s = ST[k]; G.rc = { x0:b.x - 2, x1:b.x + b.w + 2, y0:b.y, y1:b.y + b.h }; if(G.e < 1){ shS(sp, b, disS(k - 1), isS(k, "live") ? liveSt(needLive()) : preS(k), G.e); return sp; }
    const L = liveAt(k); if(L){ const B = liveSt(L), lm = S.lm && S.run && S.run.lm ? S.lm : null; shS(sp, b, lm ? lm.A : B, B, lm ? ease(lm.t) : 1); return sp; }
    const B = preS(k);
    const v = S.votes[s.id], C = askOf(s, v); if(!C){ shS(sp, b, B, B, 1); return sp; }
    const t = RV.id === s.id && RV.key === qKey ? RV.t : 1; if(t < 1) shS(sp, b, RV.st || (RV.from != null ? askOf(s, RV.from) || B : B), C, ease(t)); else shS(sp, b, C, C, 1); return sp;
  }

  /* ---------------- hands ---------------- */
  const moved = () => { REST.clear(); topSig = ""; };
  const nearH = p => {
    if(!liveOn() || !isS(S.step, "live") || !atRest() || S.run && S.run.lm) return null; const H = G.handles.find(h => dist(p, [h.x, h.y]) < Math.max(26, G.u * 1.5)); if(H) return { w:H.k, dx:H.x - p[0], dy:H.y - p[1] };
    if(S.set.tab === 4 && G.bh){ const L = needLive(); if(L.ph < 1){ const D = L.it.map((z, j) => L.up.includes(j) ? 1e9 : dist(p, G.bh.M(itM(L, z)))), i = D.indexOf(Math.min(...D)); if(D[i] < Math.max(30, G.u * 2)) return { w:"un" + i, tap:1 }; } }
    if(S.set.tab === 2 && G.bh){ const L = needLive(), n = L.t === "t" ? 3 : 2, D = [...Array(n).keys()].map(i => { const s = bsP(L.P, i), a = G.bh.M(s.p), b = G.bh.M(s.q), l = dist(a, b) || 1, t = clamp(((p[0] - a[0]) * (b[0] - a[0]) + (p[1] - a[1]) * (b[1] - a[1])) / l / l, 0, 1); return dist(p, [lerp(a[0], b[0], t), lerp(a[1], b[1], t)]); }), i = D.indexOf(Math.min(...D)); if(D[i] < Math.max(18, G.u)) return { w:"sd" + i, tap:1 }; }
    return null;
  };
  function handDown(p){ const h = nearH(p); if(!h) return false; S.lm = null; if(h.tap){ if(h.w.slice(0, 2) === "un") onAct("un", h.w.slice(2)); else onAct("bs", h.w.slice(2)); return true; } S.drag = h; return true; }
  function handMove(p){
    if(!S.drag) return; const L = needLive(), w = S.drag.w, x = p[0] + S.drag.dx, y = p[1] + S.drag.dy;
    if(w === "lgfr" && G.le && G.le.fr){ const z = G.le.fr, a = clamp(Math.atan2(z.y0 - y, Math.max(.001, x - z.x0)), 0, Math.PI / 2); L.hf = clamp(Math.round(L.s * Math.sin(a) * 2) / 2, 0, L.s); moved(); }
    if(w === "lgst" && G.le && G.le.st){ const z = G.le.st; L.ds = clamp(Math.round((x - z.x0) / z.S * 2) / 2, 0, L.dm); moved(); }
    if(!G.bh) return; const q = G.bh.inv([x, y]).map(Math.round);
    if(w === "bdv0" || w === "bdv1" || w === "bdv2" || w === "bdv3"){ const i = +w[3]; setC(L, i, [clamp(q[0], 0, 12), clamp(q[1], 0, 8)]); moved(); }
    if(w === "bdt"){ top3(L, q[0], q[1]); moved(); } if(w === "bdb"){ const b = clamp(q[0], 1, 10); if(b !== L.b){ L.b = b; L.tr = []; if(L.t === "p") L.x = clamp(L.x, -3, 11 - b); note3(L); moved(); } }
  }
  function handUp(){} function handOver(p){ const h = nearH(p); return h ? "grab" : ""; }
  const glide = (A, B, ms) => { moved(); if(!reduceMotion && JSON.stringify(A) !== JSON.stringify(B)){ S.lm = { A, t:0, ms }; S.run = { lm:true }; wake(); } };

  /* ---------------- the question card, and the line across the top ---------------- */
  const sQ = h => `<b class="stQ">${h}</b>`, by = (a, b) => `${cm(a)} by ${cm(b)}`;
  function qLine(q, R){
    switch(q.k){
      case "bo": return `A frame and a stack of paper, both ${by(q.w, q.s)}. ${sQ("What changes when they lean?")}`; case "fr": return `A frame is ${by(q.w, q.s)}. ${sQ("What happens to its area when you push it over?")}`; case "pk": return `The front of a stack of paper is ${by(q.w, q.h)}. ${sQ("What happens to its area when it slides?")}`;
      case "st": return `A leaning shape. ${sQ("What was it before it leaned?")}`; case "ha": return `A frame is ${by(q.w, q.s)}. ${sQ("How far do you push it to halve its area?")}`;
      case "hl": return `A ${nmSh(q.t)}, and three lines. ${sQ("Which one is the height for the blue base?")}`; case "an": return `A parallelogram has sides of ${cm(q.p)} and ${cm(q.q)}. ${sQ("Which height goes with which side?")}`; case "ou": return `A ${nmSh(q.t)} that leans a long way. ${sQ("Where is its height?")}`; case "th": return `A triangle has sides of ${cm(q.s[0])}, ${cm(q.s[1])} and ${cm(q.s[2])}. ${sQ("What if you use each side as the base?")}`;
      case "pr": return `A shape has an area of ${cm2(q.A)}. ${sQ("What could it look like?")}`; case "tp": return `A triangle has a base of ${cm(q.b)} and an area of ${cm2(R.A)}. ${sQ("Where can its top corner go?")}`; case "db": return `A ${nmSh(q.t)} has a base of ${cm(q.b)} and a height of ${cm(q.h)}. ${sQ("What if you double them?")}`; case "tb": return `A parallelogram has a base of ${cm(q.b)} and a height of ${cm(q.h)}. ${sQ("Which triangles have the same area?")}`;
      case "nd": case "nr": case "nt": return `A ${q.k === "nr" ? "triangle" : q.k === "nt" ? "parallelogram" : nmSh(q.t)} with three lengths. ${sQ("Which two do you need for its area?")}`; case "bk": return `A parallelogram has sides of ${cm(q.p)} and ${cm(q.q)}. The height for the ${cm(q.p)} side is ${cm(q.hp)}. ${sQ("What is the other height?")}`; case "bt": return `A triangle has sides of ${cm(q.a)} and ${cm(q.b)}. The height for the ${cm(q.a)} side is ${cm(q.ha)}. ${sQ(`What is the height for the ${cm(q.b)} side?`)}`; case "pa": return `A path cuts across a lawn that is ${cm(q.W)} wide. ${sQ("How wide is the path?")}`;
    } return "";
  }
  const CT = { bo:["Push one, slide the other", "What stays the same?"], fr:["Push it over", "What stays the same, and what changes?"], pk:["Slide it over", "What stays the same, and what changes?"], st:["What was it before?", "Two different things can make this shape."], ha:["Half of the area", "Think about how high it is."], hl:["Three lines", "Look at where each one meets the base."], an:["Two sides, two heights", "Look for the right angles."], ou:["Slide the set square", "How far along the base does it go?"], th:["Every side has a turn", "It is the same triangle each time."], pr:["More than one answer", "Think about the base and the height."], tp:["Move the top corner", "The area has to stay the same."], db:["Double it", "Say what you think first."], tb:["A triangle and a parallelogram", "Remember the half."], nd:["Three lengths", "You don’t need all of them."], nr:["Three lengths", "Look for the right angle."], nt:["Three lengths", "Look for the right angle."], bk:["Work backwards", "One shape has one area."], bt:["Work backwards", "One triangle has one area."], pa:["A path across a lawn", "What shape is the path?"] };
  function cardParts(){ const q = S.q, R = S.R, T = CT[q.k]; return { t:T[0], s:TAG[q.tab], slot:`<div class="prb">${qLine(q, R)}</div>`, fig:cardFig(440, 200, 10.5), note:T[1] }; }
  let stSig = "";
  function showStory(){ const live = isS(S.step, "live"), h = live ? liveStory() : qLine(S.q, S.R); if(h === stSig) return; stSig = h; $("storyBar").innerHTML = `<div class="stV on">${NB(h)}</div>`; if(Math.abs($("boardWrap").clientHeight - G.H) > 1) requestAnimationFrame(() => draw()); }      // a longer or shorter line changes the room for the board

  /* =====================================================================
     EXPLORE
     1 { w, s, hf, ds } the frame is hf high, the stack has slid ds · 2 { t, P, b, up } corners on a grid, base b, up: turned so that it is at the bottom · 3 { t, b, x, h, A, tr } the top corner, the area to look for, and the places found · 4 the game: { t, P, r, it, up, pk, ph, tm }
     ===================================================================== */
  const inCm = f => { const u = UL_; UL_ = "cm"; try { return f(); } finally { UL_ = u; } };
  const about = v => `${exN(v) ? "" : "≈ "}${N(+v.toFixed(1))}`, aCm = v => { const z = +v.toFixed(1); return `${near(z, v) ? "" : "≈ "}${N(z)}\u00a0cm`; };
  const AL3 = [6, 8, 10, 12, 15, 16, 18, 20, 24];
  function firstLive(){
    const q = S.q, R = S.R, t = q.tab;
    if(t === 1){ const w = q.w || 10, s = q.s || q.q || q.h || 6; const s2 = Math.min(s, 12), w2 = Math.min(w, 12); return { w:w2, s:s2, hf:s2, ds:0, dm:Math.max(6, Math.min(12, Math.round(s2 * 1.4))), ch:null }; }
    if(t === 2) return q.k === "an" || q.t === "p" ? { t:"p", P:[[1, 1], [8, 1], [11, 5], [4, 5]], b:0, up:0, ch:null } : { t:"t", P:[[1, 1], [9, 1], [4, 7]], b:0, up:0, ch:null };
    if(t === 3){ const A = R.A && AL3.includes(R.A) ? R.A : 12, L = { t:q.k === "pr" || q.t === "p" ? "p" : "t", b:q.b >= 1 && q.b <= 10 && isInt(q.b) ? q.b : 6, x:2, h:3, A, tr:[], ch:null }; if(L.t === "p") L.x = clamp(2, -3, 11 - L.b); note3(L); return L; }
    return newGame({ g:0 });
  }
  function needLive(){ if(S.live && S.live.key === qKey) return S.live; S.live = Object.assign({ key:qKey }, inCm(firstLive)); return S.live; }
  /* tab 2: move a corner, and keep it a shape */
  function setC(L, i, c){ const P = L.P.map(p => p.slice()); if(L.t === "t") P[i] = c; else { if(i === 0){ const d = [c[0] - P[0][0], c[1] - P[0][1]]; P[0] = c; P[1] = [P[1][0], P[1][1]]; P[2] = [P[1][0] + P[3][0] - c[0], P[1][1] + P[3][1] - c[1]]; } else if(i === 1) { P[1] = c; P[2] = [P[3][0] + c[0] - P[0][0], P[3][1] + c[1] - P[0][1]]; } else if(i === 3){ P[3] = c; P[2] = [P[1][0] + c[0] - P[0][0], P[1][1] + c[1] - P[0][1]]; } } let s = 0; P.forEach((p, j) => { const z = P[(j + 1) % P.length]; s += p[0] * z[1] - z[0] * p[1]; }); if(s / 2 < (L.t === "t" ? 2 : 4) - 1e-9 || P.some(p => p[0] < 0 || p[0] > 12 || p[1] < 0 || p[1] > 8)) return; L.P = P; }
  /* tab 3: the top corner. It can be under the base, but not on it */
  function top3(L, x, h){ h = clamp(h, -6, 6); if(h === 0) h = L.h > 0 ? 1 : -1; L.x = clamp(x, -3, L.t === "p" ? 11 - L.b : 11); L.h = h; note3(L); }
  const ar3 = L => ARv(L.t, L.b, Math.abs(L.h)), note3 = L => { if(near(ar3(L), L.A) && !L.tr.some(z => z[0] === L.x && z[1] === L.h)) L.tr.push([L.x, L.h]); };
  const P3 = L => L.t === "t" ? [[0, 0], [L.b, 0], [L.x, L.h]] : [[0, 0], [L.b, 0], [L.b + L.x, L.h], [L.x, L.h]];
  /* the game: a shape with every length covered. The base and its height are the two that you need */
  const SC = { p:0, t:0 }, GS = [["t", 12, 10, 10], ["p", 15, 10, 8], ["t", 25, 20, 15], ["p", 12, 9, 6], ["t", 16, 10, 10], ["p", 12, 10, 8], ["t", 10, 8, 6], ["p", 20, 15, 12], ["t", 18, 15, 15], ["p", 16, 12, 9], ["t", 15, 12, 9], ["p", 15, 12, 8], ["t", 24, 15, 15]];
  function newGame(L){ let i = rnd(0, GS.length - 1); const seen = L.seen || []; const F = GS.map((_, j) => j).filter(j => !seen.includes(j)); if(F.length) i = pick(F); L.seen = F.length > 1 ? seen.concat([i]) : [i]; const z = GS[i]; L.t = z[0]; L.P = z[0] === "t" ? triS3(z.slice(1)) : parS(z[1], z[2], z[3]); L.r = pick([0, 90, -60, 150, 200, 40]); const rt = z[0] === "t" && near(z[1] * z[1], z[2] * z[2] + z[3] * z[3]); L.rt = rt;
    const it = z[0] === "t" ? rt ? [["s", 0], ["s", 1], ["s", 2], ["h", 0]] : [["s", 0], ["s", 1], ["s", 2], ["h", 0], ["h", 1]] : [["s", 0], ["s", 1], ["h", 0], ["h", 1]]; L.it = shuffle(it.slice()); L.up = []; L.pk = []; L.ph = 0; L.g = (L.g || 0) + 1; L.tm = L.tm ? L.tm === "p" ? "t" : "p" : "p"; L.ch = null; return L; }
  const itV = (L, z) => z[0] === "s" ? bsP(L.P, z[1]).L : hiP(L.P, z[1]), itM = (L, z) => { const s = bsP(L.P, z[1]); if(z[0] === "s") return [(s.p[0] + s.q[0]) / 2, (s.p[1] + s.q[1]) / 2]; const l = hLn(L.P, z[1], ""); return [(l.p[0] + l.q[0]) / 2, (l.p[1] + l.q[1]) / 2]; };
  /* do these two go together? gives the base, or null */
  const goes = (L, a, b) => { const x = L.it[a], y = L.it[b]; if(!x || !y) return null; if(x[0] !== y[0]) return x[1] === y[1] ? x[1] : null; if(x[0] === "s" && L.rt && x[1] !== 0 && y[1] !== 0) return x[1]; return null; };
  function liveSt(L){ return inCm(() => liveS0(L)); }
  function liveS0(L){
    const t = S.set.tab, wl = "≈ 12.5\u00a0cm";
    if(t === 1){ const e = 2 * (L.w + L.s), q1 = hyp(L.s, L.ds), e1 = 2 * (L.w + q1); return LE(L.w, { hd:1, fr:FRw(L.w, L.s, L.s, { a:fA(L.s, L.hf), sl:null, slw:0, e:rd(e), k:ins(L.w * L.hf), hl:cm(L.hf), we:`≈ ${N(99.9)} cm round` }), st:SK(L.w, L.s, L.dm, { d:L.ds, sl:null, slw:0, e:`${near(+e1.toFixed(1), e1) ? "" : "≈ "}${N(+e1.toFixed(1))} cm round`, k:ins(L.w * L.s), hl:cm(L.s), we:`≈ ${N(99.9)} cm round` }) }); }
    if(t === 2){ const n = L.t === "t" ? 3 : 2, P = L.P, r = L.up ? rtP(P, L.b) : 0, c = P.reduce((s, p) => [s[0] + p[0] / P.length, s[1] + p[1] / P.length], [0, 0]), wn = [[0, 0], [12, 8]], inc = L.up ? [[-6, -4], [6, -4], [6, 4], [-6, 4]].map(p => { const z = roP(p, -r); return [z[0] + c[0], z[1] + c[1]]; }) : wn; return BH(P, { b:L.b, h:1, rot:r, gr:1, inc, wl, sl:[0, 1, 2].map(i => i < n ? `~${"abc"[i]}~${i === L.b ? ` ${near(+bsP(P, i).L.toFixed(1), bsP(P, i).L) ? "=" : "≈"} ${N(+bsP(P, i).L.toFixed(1))}\u00a0cm` : ""}` : null), hl:aCm(hiP(P, L.b)), hd:L.up ? [] : (L.t === "t" ? [0, 1, 2] : [0, 1, 3]).map(i => ({ k:"v" + i, p:P[i] })), fit:[r] }); }
    if(t === 3){ const P = P3(L), A = ar3(L), ok = near(A, L.A); return BH(P, { b:0, h:1, gr:1, wl, inc:[[-3, -6], [11, 6]], sl:[cm(L.b)], hl:cm(Math.abs(L.h)), pt:L.tr.map(z => ({ p:z, st:"g", sm:1 })), hd:[{ k:"t", p:[L.x, L.h] }, { k:"b", p:[L.b, 0], c:HTC.base }], tx:[[ARq(L.t, L.b, Math.abs(L.h)), ok ? "g" : ""]] }); }
    const lb = (z, j) => `${"ABCDE"[j]}: ${L.up.includes(j) || L.ph > 1 ? cm(itV(L, z)) : "?"}`, sl = [null, null, null], xl = [null, null], B = L.ph > 1 ? goes(L, L.pk[0], L.pk[1]) : null, A = areaP(L.P); L.it.forEach((z, j) => { if(z[0] === "s") sl[z[1]] = lb(z, j); else if(!(B === z[1])) xl[z[1]] = hLn(L.P, z[1], lb(z, j), HTC.oth); });
    const hj = B == null ? -1 : L.it.findIndex(z => z[0] === "h" && z[1] === B); return BH(L.P, { b:B, h:B == null ? 0 : 1, hl:hj >= 0 ? lb(L.it[hj], hj) : null, hs:B != null && hj < 0 ? (B === 1 ? 2 : 1) : null, rot:L.r, fit:[L.r], wl:"A: 12.5\u00a0cm", sl, xl, ra:L.rt ? [2] : null, mid:B == null ? null : cm2(A) });
  }
  function liveStory(){ const L = needLive(), t = S.set.tab; return inCm(() => t === 1 ? `A frame and a stack, both ${by(L.w, L.s)}. ${sQ("Lean them. What changes?")}` : t === 2 ? `Any ${nmSh(L.t)}. ${sQ("What if another side is the base?")}` : t === 3 ? `An area of ${cm2(L.A)}. ${sQ("Where can the top corner go?")}` : `Enough? ${sQ("How few lengths do you need?")}`); }
  const seg2 = (act, opts, cur, cls) => `<div class="${cls || "sgB"}">${opts.map(([v, w]) => `<button type="button" class="ovChip${v === cur ? " on" : ""}" data-act="${act}" data-v="${v}" aria-pressed="${v === cur}">${w}</button>`).join("")}</div>`;
  const gchip = (act, words, on, dis, v) => `<button type="button" class="ovChip${on ? " on" : ""}" data-act="${act}" data-v="${v == null ? 1 : v}" aria-pressed="${!!on}"${dis ? " disabled" : ""}>${words}</button>`;
  const NMT = { p:"Purple", t:"Teal" };
  function liveCard(){ return inCm(liveC0); }
  function liveC0(){
    const L = needLive(), t = S.set.tab, c = L.ch, done = !!(c && c.chk(L)); let h = "";
    if(t === 1){ const e = 2 * (L.w + L.s); h = `${stepr("hf", "Frame: height", cm(L.hf), L.hf <= 0, L.hf >= L.s)}${stepr("ds", "Stack: slide", cm(L.ds), L.ds <= 0, L.ds >= L.dm)}${vsay(L.hf >= L.s && !L.ds ? "Drag a pink dot to push the frame over, or to slide the stack." : `The frame is always ${cm(e)} round. The stack always has ${cm2(L.w * L.s)}.`)}`; }
    else if(t === 2){ const n = L.t === "t" ? 3 : 2, s = bsP(L.P, L.b), H = hiP(L.P, L.b), f = ftP(L.P, L.b), A = areaP(L.P), r1 = v => +v.toFixed(1), ex = near(r1(s.L), s.L) && near(r1(H), H), out = f < -1e-6 || f > s.L + 1e-6; h = `${seg2("sh", [["t", "Triangle"], ["p", "Parallelogram"]], L.t, "sgB sm3")}<div class="lab4">Base</div>${seg2("bs", [...Array(n).keys()].map(i => [i, `<i class="upR">${"abc"[i]}</i>`]), L.b)}${vsay(EL(`${L.t === "t" ? "½ × " : ""}${N(r1(s.L))} × ${N(r1(H))} ${ex ? "=" : "≈"} ${cm2(A)}`), "good")}${out ? vsay("The height is outside the shape.") : ""}<div class="ovBtns">${gchip("up", L.up ? "Turn it back" : "Turn the page", L.up)}</div>`; }
    else if(t === 3){ const A = ar3(L), ok = near(A, L.A), n = L.tr.length, i = AL3.indexOf(L.A); h = `${seg2("sh", [["t", "Triangle"], ["p", "Parallelogram"]], L.t, "sgB sm3")}${stepr("A", "Area", cm2(L.A), i <= 0, i >= AL3.length - 1)}${stepr("b", "Base", cm(L.b), L.b <= 1, L.b >= 10)}${vsay(ok ? `That makes ${cm2(L.A)}. ${n === 1 ? "1 place" : `${n} places`} so far.` : `This is ${cm2(A)}, not ${cm2(L.A)} yet.${n ? ` ${n === 1 ? "1 place" : `${n} places`} so far.` : ""}`, ok ? "good" : "")}`; }
    else {
      const nm = `<b class="t${L.tm.toUpperCase()}">${NMT[L.tm]}</b>`, LT = j => "ABCDE"[j]; h = `<div class="scr"><span class="tP">Purple <b>${SC.p}</b></span><span class="tT">Teal <b>${SC.t}</b></span></div>`;
      if(L.ph === 0) h += `${vsay(`${nm}: uncover as few lengths as you can. Stop when you have enough to find the area.`)}<div class="tkR">${L.it.map((z, j) => L.up.includes(j) ? `<button type="button" class="ovChip on" disabled>${LT(j)}: ${cm(itV(L, z))}</button>` : gchip("un", LT(j), 0, 0, j)).join("")}</div><div class="ovBtns">${gchip("en", "That’s enough", 1, L.up.length < 2)}</div>`;
      else if(L.ph === 1) h += `${vsay(`${nm}: which two go together? ${L.t === "t" ? "The half is done for you." : ""}`)}<div class="tkR">${L.up.slice().sort().map(j => gchip("pk", `${LT(j)}: ${cm(itV(L, L.it[j]))}`, L.pk.includes(j), 0, j)).join("")}</div><div class="ovBtns">${gchip("ck", "Check", 1, L.pk.length !== 2)}${L.up.length < L.it.length ? gchip("bk", "Uncover another", 0) : ""}</div>`;
      else { const a = L.pk[0], b = L.pk[1], B = goes(L, a, b), x = itV(L, L.it[a]), y = itV(L, L.it[b]), ps = ptsG(L), sb = L.it[a][0] === "s" ? [x, y] : [y, x]; h += `${B != null ? `${vsay(`${EL(ARq(L.t, sb[0], sb[1]))}<br>They meet at a right angle.`, "good")}${vsay(`${nm} used ${L.up.length} lengths: <b>${ps} ${ps === 1 ? "point" : "points"}</b>.`)}` : `${vsay(`${LT(a)} and ${LT(b)} don’t go together. ${L.it[a][0] === "s" && L.it[b][0] === "s" ? "They are two sides, and they don’t meet at a right angle." : L.it[a][0] === "h" && L.it[b][0] === "h" ? "They are two heights. You need a base." : `That height goes with side ${LT(L.it.findIndex(z => z[0] === "s" && z[1] === (L.it[a][0] === "h" ? L.it[a] : L.it[b])[1]))}.`}`)}${vsay("No points this time.")}`}<div class="ovBtns">${gchip("ng", `Next one: ${NMT[L.tm === "p" ? "t" : "p"]}`, 1)}${SC.p + SC.t ? gchip("z0", "Start the score again", 0) : ""}</div>`; }
      return h;
    }
    return `${h}${chalB(L, c && c.h, done, "")}`;
  }
  const ptsG = L => L.up.length <= 2 ? 3 : L.up.length === 3 ? 2 : 1;
  /* things to do. Every one can be met: the test plays them all */
  const outL = L => { const s = bsP(L.P, L.b), f = ftP(L.P, L.b); return f < -1e-6 || f > s.L + 1e-6; }, rtL = P => P.length === 3 && [0, 1, 2].some(i => { const a = P[(i + 1) % 3], b = P[(i + 2) % 3], p = P[i]; return (a[0] - p[0]) * (b[0] - p[0]) + (a[1] - p[1]) * (b[1] - p[1]) === 0; }), isL = P => P.length === 3 && [0, 1, 2].some(i => near(bsP(P, i).L, bsP(P, (i + 1) % 3).L));
  const CH = {
    1:[L => ({ h:"Push the frame until it has <b>half of its area</b>.", chk:z => near(z.hf, z.s / 2) }), L => { const k = pick([.25, .75]); const v = L.s * k; return isInt(v * 2) ? { h:`Make the area of the frame <b>${cm2(L.w * v)}</b>.`, chk:z => near(z.hf, v) } : null; }, L => { const g = Math.ceil(2 * (L.w + hyp(L.s, L.dm * .7))); return { h:`Slide the stack until it is more than <b>${cm(g)}</b> round.`, chk:z => 2 * (z.w + hyp(z.s, z.ds)) > g }; }, () => ({ h:"Make the area of the frame <b>0</b>. How far is it round it then?", chk:z => z.hf === 0 })],
    2:[() => ({ h:"Find a base with its height <b>outside</b> the shape.", chk:outL }), () => ({ h:"Make a triangle where <b>two of the heights are sides</b>.", chk:L => rtL(L.P) }), () => ({ h:"Make a triangle with <b>two heights that are the same</b>.", chk:L => isL(L.P) }), () => ({ h:"Make a <b>parallelogram</b> with an area of <b>20\u00a0cm²</b>.", chk:L => L.t === "p" && near(areaP(L.P), 20) }), () => ({ h:"Make a <b>triangle</b> with an area of <b>12\u00a0cm²</b>, and use a base that isn’t level.", chk:L => L.t === "t" && near(areaP(L.P), 12) && Math.abs(bsP(L.P, L.b).d[1]) > 1e-9 })],
    3:[() => ({ h:"Find <b>4 places</b> for the top corner that make the same area.", chk:L => L.tr.length >= 4 }), L => { const b = pick([3, 4, 6, 8].filter(b => b !== L.b && isInt((L.t === "t" ? 2 : 1) * L.A / b) && (L.t === "t" ? 2 : 1) * L.A / b <= 6)); return b ? { h:`Make <b>${cm2(L.A)}</b> with a base of <b>${cm(b)}</b>.`, chk:z => z.b === b && near(ar3(z), z.A) } : null; }, () => ({ h:"Make the right area with the height <b>outside</b>.", chk:L => near(ar3(L), L.A) && (L.x < 0 || L.x > L.b) }), () => ({ h:"Make the right area with the top corner <b>under</b> the base.", chk:L => near(ar3(L), L.A) && L.h < 0 })], 4:[]
  };
  function newChal(L){ const P = CH[S.set.tab]; for(let i = 0; i < 60 && P.length; i++){ const c = inCm(() => pick(P)(L)); if(c && c.h && !(L.ch && L.ch.h === c.h) && !c.chk(L)) return c; } return null; }
  function onAct(act, v){
    if(!liveOn() || !isS(S.step, "live")) return; const t = S.set.tab, L = needLive(), A = liveSt(L); REST.clear(); S.lm = null; let ms = 700;
    if(act === "chal") L.ch = newChal(L);
    else if(t === 1){ if(act === "hf"){ L.hf = clamp(L.hf + +v * .5, 0, L.s); ms = 350; } else if(act === "ds"){ L.ds = clamp(L.ds + +v * .5, 0, L.dm); ms = 350; } }
    else if(t === 2){ if(act === "sh" && v !== L.t){ L.t = v; L.P = v === "t" ? [[1, 1], [9, 1], [4, 7]] : [[1, 1], [8, 1], [11, 5], [4, 5]]; L.b = 0; L.up = 0; } else if(act === "bs"){ L.b = +v; ms = L.up ? 1200 : 600; } else if(act === "up"){ L.up = L.up ? 0 : 1; ms = 1200; } }
    else if(t === 3){ if(act === "sh" && v !== L.t){ L.t = v; L.tr = []; L.x = clamp(L.x, -3, v === "p" ? 11 - L.b : 11); note3(L); } else if(act === "A"){ L.A = AL3[clamp(AL3.indexOf(L.A) + +v, 0, AL3.length - 1)]; L.tr = []; note3(L); } else if(act === "b"){ L.b = clamp(L.b + +v, 1, 10); L.tr = []; if(L.t === "p") L.x = clamp(L.x, -3, 11 - L.b); note3(L); ms = 400; } }
    else {
      if(act === "un" && L.ph === 0 && !L.up.includes(+v)) L.up.push(+v); else if(act === "en" && L.up.length >= 2){ L.ph = 1; L.pk = L.up.length === 2 ? L.up.slice() : []; } else if(act === "bk") { L.ph = 0; L.pk = []; } else if(act === "pk"){ const j = +v; L.pk = L.pk.includes(j) ? L.pk.filter(z => z !== j) : L.pk.concat([j]).slice(-2); } else if(act === "ck" && L.pk.length === 2 && L.ph === 1){ L.ph = 2; if(goes(L, L.pk[0], L.pk[1]) != null) SC[L.tm] += ptsG(L); } else if(act === "ng"){ newGame(L); ms = 1; } else if(act === "z0") SC.p = SC.t = 0;
    }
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
     YOUR OWN: a triangle from three sides, or a parallelogram from two sides and a height
     ===================================================================== */
  return {
      reset(){ lastSvg = ""; REST.clear(); HOLD.clear(); },
      get $(){ return $; },
      get AL3(){ return AL3; },
      get AR(){ return AR; },
      get ARq(){ return ARq; },
      get ARv(){ return ARv; },
      get BANK(){ return BANK; },
      get BH(){ return BH; },
      get BHs(){ return BHs; },
      get CC(){ return CC; },
      get CH(){ return CH; },
      get CODE(){ return CODE; },
      get COL(){ return COL; },
      get CT(){ return CT; },
      get DEFQ(){ return DEFQ; },
      get DN(){ return DN; },
      get DOT(){ return DOT; },
      get EL(){ return EL; },
      get EQ(){ return EQ; },
      get F1(){ return F1; },
      get FIRST(){ return FIRST; },
      get FN(){ return FN; },
      get FONTS(){ return FONTS; },
      get FR(){ return FR; },
      get FRw(){ return FRw; },
      get G(){ return G; },
      get GR(){ return GR; },
      get GS(){ return GS; },
      get HC(){ return HC; },
      get HIDE(){ return HIDE; },
      get HOLD(){ return HOLD; },
      get HTC(){ return HTC; },
      get IDX(){ return IDX; },
      get LASTR(){ return LASTR; },
      get LE(){ return LE; },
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
      get NMT(){ return NMT; },
      get NU(){ return NU; },
      get NUM(){ return NUM; },
      get N_(){ return N_; },
      get O(){ return O; },
      get OPEN(){ return OPEN; },
      get ORD(){ return ORD; },
      get OVS(){ return OVS; },
      get P3(){ return P3; },
      get PCN(){ return PCN; },
      get PN(){ return PN; },
      get PT(){ return PT; },
      get PU(){ return PU; },
      get RAD(){ return RAD; },
      get REST(){ return REST; },
      get REVEAL(){ return REVEAL; },
      get RN(){ return RN; },
      get RT(){ return RT; },
      get RV(){ return RV; },
      get S(){ return S; },
      get SC(){ return SC; },
      get SENT(){ return SENT; },
      get SET0(){ return SET0; },
      get SK(){ return SK; },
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
      get UL_(){ return UL_; },
      get VF(){ return VF; },
      get WL(){ return WL; },
      get Y(){ return Y; },
      get Yes(){ return Yes; },
      get aCm(){ return aCm; },
      get about(){ return about; },
      get absR(){ return absR; },
      get alP(){ return alP; },
      get an(){ return an; },
      get apP(){ return apP; },
      get ar3(){ return ar3; },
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
      get eqP(){ return eqP; },
      get eqQ(){ return eqQ; },
      get eqW(){ return eqW; },
      get esc(){ return esc; },
      get exN(){ return exN; },
      get exact(){ return exact; },
      get f0(){ return f0; },
      get f1(){ return f1; },
      get fA(){ return fA; },
      get fH(){ return fH; },
      get facs(){ return facs; },
      get finS(){ return finS; },
      get firstLive(){ return firstLive; },
      get fracS(){ return fracS; },
      get fracW(){ return fracW; },
      get frame(){ return frame; },
      get from(){ return from; },
      get ftP(){ return ftP; },
      get gBtn(){ return gBtn; },
      get gcd(){ return gcd; },
      get gchip(){ return gchip; },
      get gd(){ return gd; },
      get glide(){ return glide; },
      get goes(){ return goes; },
      get grows(){ return grows; },
      get hLn(){ return hLn; },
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
      get ins(){ return ins; },
      get isHex(){ return isHex; },
      get isInt(){ return isInt; },
      get isL(){ return isL; },
      get isS(){ return isS; },
      get itM(){ return itM; },
      get itV(){ return itV; },
      get jcp(){ return jcp; },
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
      get lnS(){ return lnS; },
      get lw(){ return lw; },
      get makeQ(){ return makeQ; },
      get met(){ return met; },
      get mixAdd(){ return mixAdd; },
      get mixC(){ return mixC; },
      get mixV(){ return mixV; },
      get mixW(){ return mixW; },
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
      get nmH(){ return nmH; },
      get nmS(){ return nmS; },
      get nmSh(){ return nmSh; },
      get nmT(){ return nmT; },
      get nmW(){ return nmW; },
      get noDot(){ return noDot; },
      get noOrph(){ return noOrph; },
      get note3(){ return note3; },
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
      get outL(){ return outL; },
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
      get ptsG(){ return ptsG; },
      get putL(){ return putL; },
      get qLine(){ return qLine; },
      get qSig(){ return qSig; },
      get r6(){ return r6; },
      get raS(){ return raS; },
      get rat(){ return rat; },
      get ratH(){ return ratH; },
      get ratT(){ return ratT; },
      get rawS(){ return rawS; },
      get rd(){ return rd; },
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
      get rtL(){ return rtL; },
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
      get setC(){ return setC; },
      get setChips(){ return setChips; },
      get setTab(){ return setTab; },
      get shS(){ return shS; },
      get shT(){ return shT; },
      get showStory(){ return showStory; },
      get shufBy(){ return shufBy; },
      get shuffle(){ return shuffle; },
      get signed(){ return signed; },
      get sq0(){ return sq0; },
      get sqD(){ return sqD; },
      get sqF(){ return sqF; },
      get sqP(){ return sqP; },
      get stSig(){ return stSig; },
      get stepr(){ return stepr; },
      get stepsAn(){ return stepsAn; },
      get stepsBk(){ return stepsBk; },
      get stepsBo(){ return stepsBo; },
      get stepsBt(){ return stepsBt; },
      get stepsDb(){ return stepsDb; },
      get stepsFor(){ return stepsFor; },
      get stepsFr(){ return stepsFr; },
      get stepsHa(){ return stepsHa; },
      get stepsHl(){ return stepsHl; },
      get stepsNd(){ return stepsNd; },
      get stepsNr(){ return stepsNr; },
      get stepsNt(){ return stepsNt; },
      get stepsOu(){ return stepsOu; },
      get stepsPa(){ return stepsPa; },
      get stepsPk(){ return stepsPk; },
      get stepsPr(){ return stepsPr; },
      get stepsSt(){ return stepsSt; },
      get stepsTb(){ return stepsTb; },
      get stepsTh(){ return stepsTh; },
      get stepsTp(){ return stepsTp; },
      get stopLive(){ return stopLive; },
      get sumS(){ return sumS; },
      get tabX(){ return tabX; },
      get temS(){ return temS; },
      get tile(){ return tile; },
      get tiles(){ return tiles; },
      get tipOf(){ return tipOf; },
      get tog(){ return tog; },
      get told(){ return told; },
      get top3(){ return top3; },
      get topHs(){ return topHs; },
      get topRes(){ return topRes; },
      get topSig(){ return topSig; },
      get topT(){ return topT; },
      get triAB(){ return triAB; },
      get triB(){ return triB; },
      get triS3(){ return triS3; },
      get tsp(){ return tsp; },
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
      get wholeS(){ return wholeS; }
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
   UNITS OF AREA: an area is a number of squares. The names, the sizes and
   the changes are the tool's own (relate/units.js), so they are exact.
     UA(4500, "cm")  4500 cm² · nU(v) a number of any size · sqU("ha") ha, sqU("m") m²
     SQS(cells, o)   squares drawn from a list of [across, up]; o.u the unit, o.big a side to label
     a unit and a reason: UWY, a table. U: [unit, how it is written, why not (null: it can be right)] · R: [reason, the units it fits, why it doesn't do]
   ===================================================================== */
const { UN, cvA, nAl, nIn, nV, TH, inU } = UNE, nU = v => nV(v), sqU = u => UN[u].sq, UA = (v, u) => `${nV(v)}\u00a0${UN[u].sq}`, lnU = (v, u) => `${nV(v)}\u00a0${u}`, FU = (ans, u, L, o) => Fr_(ans, L, Object.assign({ unit:sqU(u), al:`The area in ${sqU(u)}`, w:ans >= 1e5 || ans < .01 ? "wd" : "" }, o || {}));
const SUMU = s => `<span class="nw eqn">${s}</span>`, xU = (...L) => L.map(v => nV(v)).join(" × ");
function SQS(C, o){
  o = o || {}; if(SQS.paper) o = Object.assign({}, o, { paper:true }); const z = o.z || 17, X = C.map(p => p[0]), Y = C.map(p => p[1]), w = Math.max(...X) + 1, h = Math.max(...Y) + 1, W = w * z + 4, H = h * z + 4, f = o.paper ? "#fff" : "#bfdbfe", s = o.paper ? "#000" : "#1d4ed8";
  return `<svg class="sqD" viewBox="0 0 ${W} ${H}" style="--sw:${W}" role="img" aria-label="${esc(o.aria || `${C.length} squares`)}">${C.map(p => `<rect x="${2 + p[0] * z}" y="${2 + (h - 1 - p[1]) * z}" width="${z}" height="${z}" fill="${f}" stroke="${s}" stroke-width="1.5"/>`).join("")}</svg>`;
}
const rcC = (c, r) => upTo(c * r).map(i => [i % c, Math.floor(i / c)]);
/* n squares joined edge to edge, not a rectangle */
const blob = n => { for(let k = 0; k < 60; k++){ const L = [[3, 2]]; while(L.length < n){ const b = pick(L), d = pick([[1, 0], [-1, 0], [0, 1], [0, -1]]), q = [b[0] + d[0], b[1] + d[1]]; if(q[0] < 0 || q[1] < 0 || q[0] > 5 || q[1] > 3 || L.some(p => p[0] === q[0] && p[1] === q[1])) continue; L.push(q); } const x = Math.min(...L.map(p => p[0])), y = Math.min(...L.map(p => p[1])), M_1 = L.map(p => [p[0] - x, p[1] - y]), w = Math.max(...M_1.map(p => p[0])) + 1, h = Math.max(...M_1.map(p => p[1])) + 1; if(w * h > n + 1) return M_1; } return rcC(n, 1); };
const NOP = "That isn’t a reason to choose a unit.", UWY = {
  sweet:[
    { k:"stamp", q:"You want to say how big a <b>stamp</b> is.", U:[["cm", "cm²"], ["mm", "mm²"], ["m", "m²", "More than 800 stamps fit in one square metre, so a stamp is a tiny part of 1."]], R:[["It is about 12 squares, and you can picture that", ["cm"]], ["Its sides were measured in millimetres", ["mm"]], ["Big units are always better", [], "It depends on what you are measuring."], ["A stamp is thin", [], "The unit is for how much it covers, not for how thick it is."]] },
    { k:"door", q:"You want to say how big a <b>door</b> is.", U:[["m", "m²"], ["cm", "cm²"], ["ha", "ha", "A hectare is 100\u00a0m along each side. A door is a tiny part of 1."]], R:[["It is about one and a half squares, and you can picture that", ["m"]], ["Its sides were measured in centimetres", ["cm"]], ["Small squares are always more exact", [], "Any unit can be exact. It depends on how well you measure."], ["A door is tall", [], NOP]] },
    { k:"room", q:"You are buying carpet for a <b>classroom floor</b>.", U:[["m", "m²"], ["cm", "cm²", "It would take 630\u202F000 of them, and nobody sells carpet that way."], ["km", "km²", "One square kilometre would cover the whole suburb."]], R:[["Carpet is sold by the square metre", ["m"]], ["It is about 60 squares, and you can picture that", ["m"]], ["It has the biggest number", [], "A big number doesn’t make it a better unit."], ["It is the biggest unit, so it is the best", [], "Then the floor would be a tiny part of 1."]] },
    { k:"card", q:"You want to say how big a <b>bank card</b> is.", U:[["cm", "cm²"], ["mm", "mm²"], ["m", "m²", "More than 200 bank cards fit in one square metre, so a card is a tiny part of 1."]], R:[["It is about 46 squares, and you can picture that", ["cm"]], ["Its sides were measured in millimetres", ["mm"]], ["Area is always in square metres", [], "It can be in any square unit."], ["A card is small, so any unit will do", [], "In square metres it is less than 0.01, and that is hard to picture."]] },
    { k:"court", q:"You are painting a <b>netball court</b>, and each tin of paint covers 10\u00a0m².", U:[["m", "m²"], ["cm", "cm²", "Then you would have to change it to square metres to see how many tins you need."], ["km", "km²", "A square kilometre is 1000\u00a0m along each side. The court is a tiny part of 1."]], R:[["The tin of paint is in square metres too", ["m"]], ["It is a few hundred squares, not millions", ["m"]], ["It is the unit in the middle", [], NOP], ["Small squares are always more exact", [], "Any unit can be exact. It depends on how well you measure."]] } ],
  mild:[
    { k:"desk", q:"A desk top is 720\u202F000\u00a0mm², or 7200\u00a0cm², or 0.72\u00a0m². You are <b>choosing between two desks</b> in a shop.", U:[["cm", "cm²"], ["m", "m²"], ["mm", "mm²"]], R:[["The other desk is in the same unit, so you can compare them", ["cm", "m", "mm"]], ["The number isn’t too long to say", ["cm", "m"]], ["The biggest number means the biggest desk", [], "All three numbers are the same desk."], ["Area is always in square metres", [], "It can be in any square unit."]] },
    { k:"paint", q:"A desk top is 720\u202F000\u00a0mm², or 7200\u00a0cm², or 0.72\u00a0m². You are <b>painting 50 desks</b>, and one tin covers 12\u00a0m².", U:[["m", "m²"], ["cm", "cm²", "You could, but then you would have to change it to square metres to see how many tins."], ["mm", "mm²", "You could, but then you would have to change it to square metres to see how many tins."]], R:[["The tin of paint is in square metres too", ["m"]], ["7200 is a whole number, so it is more exact", [], "0.72\u00a0m² is just as exact. It is the same area."], ["It has the smallest number", [], "A small number doesn’t make it a better unit. What is it for?"], ["Desks are measured in centimetres", [], "Their sides might be. But the paint is sold by the square metre."]] },
    { k:"print", q:"A bank card is 4590\u00a0mm², or 45.9\u00a0cm², or 0.00459\u00a0m². You are <b>making a picture</b> for it, and the printer works in millimetres.", U:[["mm", "mm²"], ["cm", "cm²", "It would work, but the printer’s measurements are in millimetres."], ["m", "m²", "It would work, but the printer’s measurements are in millimetres."]], R:[["It goes with the measurements that the printer uses", ["mm"]], ["The biggest number is the most exact", [], "All three are exact. They are the same area."], ["You can picture 46 squares", [], "That is true, but the printer needs millimetres."], ["Pictures are always in square centimetres", [], NOP]] },
    { k:"wallet", q:"A bank card is 4590\u00a0mm², or 45.9\u00a0cm², or 0.00459\u00a0m². You are <b>telling a friend</b> how much room it takes up.", U:[["cm", "cm²"], ["mm", "mm²", "It is right, but 4590 of anything is hard to picture."], ["m", "m²", "It is right, but such a small part of 1 is hard to picture."]], R:[["It is about 46 squares, and your friend can picture that", ["cm"]], ["The biggest number sounds the best", [], "Your friend has to picture it."], ["Square metres are the proper unit", [], "Any square unit is a proper unit."], ["The three numbers are different, so only one is right", [], "They are all the same area."]] } ],
  medium:[
    { k:"glass", q:"The front of a phone is 10\u202F500\u00a0mm², or 105\u00a0cm², or 0.0105\u00a0m². You are <b>ordering glass for 10\u202F000 phones</b>, and it is sold by the square metre.", U:[["m", "m²"], ["cm", "cm²", "You could, but then you would have to change it to square metres to order it."], ["mm", "mm²", "You could, but then you would have to change it to square metres to order it."]], R:[["It matches how the glass is sold", ["m"]], ["About 100 squares is easy to picture", [], "That is true, but the order has to be in square metres."], ["0.0105 is too small to be right", [], "It is the same area as 105\u00a0cm²."], ["It has the most digits, so it is the most exact", [], "All three are exact. They are the same area."]] },
    { k:"friend", q:"The front of a phone is 10\u202F500\u00a0mm², or 105\u00a0cm², or 0.0105\u00a0m². You are <b>telling a friend</b> how big it is.", U:[["cm", "cm²"], ["mm", "mm²", "It is right, but 10\u202F500 of anything is hard to picture."], ["m", "m²", "It is right, but such a small part of 1 is hard to picture."]], R:[["It is about 100 squares, and your friend can picture that", ["cm"]], ["Glass is sold by the square metre", [], "Your friend isn’t buying glass."], ["The biggest number is the most exact", [], "All three are exact. They are the same area."], ["Phones are always in square millimetres", [], "Any square unit can be right. Who is it for?"]] },
    { k:"block", q:"A house block is 500\u00a0m², or 0.05\u00a0ha, or 5\u202F000\u202F000\u00a0cm². You are <b>selling it</b>.", U:[["m", "m²"], ["ha", "ha", "It is right, but 0.05 of something is hard to picture."], ["cm", "cm²", "It is right, but nobody can picture 5 million of anything."]], R:[["A buyer can pace out one square, and picture 500 of them", ["m"]], ["Land is always in hectares", [], "Big pieces of land often are. This one is only a small part of a hectare."], ["5\u202F000\u202F000 sounds bigger, and that is more honest", [], "It is the same block, and the number is hard to picture."], ["It has the smallest number", [], "A small number doesn’t make it a better unit."]] },
    { k:"suburb", q:"A house block is 500\u00a0m², or 0.05\u00a0ha, or 5\u202F000\u202F000\u00a0cm². You are <b>planning a suburb</b>, and all of the land is in hectares.", U:[["ha", "ha"], ["m", "m²", "You could, but then you would have to change it to compare it with the rest."], ["cm", "cm²", "You could, but then you would have to change it to compare it with the rest."]], R:[["It is in the same unit as the rest of the land", ["ha"]], ["A buyer can picture 500 squares", [], "That is true, but nobody is buying it yet."], ["Hectares are always best for land", [], "Not always. Here it is because all the other land is in hectares."], ["It has the biggest number", [], NOP]] } ],
  spicy:[
    { k:"farm", q:"A paddock is 100\u202F000\u00a0m², or 10\u00a0ha, or 0.1\u00a0km². You are <b>selling it</b>.", U:[["ha", "ha"], ["m", "m²", "It is right, but 100\u202F000 of anything is hard to picture."], ["km", "km²", "It is right, but a whole number is easier to picture than 0.1."]], R:[["10 is easy to say, and other farms are sold that way", ["ha"]], ["It has the biggest number, so it sounds better", [], "A buyer has to picture it."], ["Land is always in square kilometres", [], "Countries and states are. A paddock is much smaller."], ["Only one of the three is right", [], "They are all the same area."]] },
    { k:"bag", q:"A paddock is 100\u202F000\u00a0m², or 10\u00a0ha, or 0.1\u00a0km². You are <b>spreading fertiliser</b>, and the bag says 20\u00a0g for each square metre.", U:[["m", "m²"], ["ha", "ha", "You could, but the bag gives an amount for each square metre."], ["km", "km²", "You could, but the bag gives an amount for each square metre."]], R:[["The bag gives an amount for each square metre", ["m"]], ["10 is easy to say", [], "That is true. But which number do you multiply by 20\u00a0g?"], ["Farms are always in hectares", [], "They often are, but the bag isn’t."], ["The biggest number is the most exact", [], "All three are exact. They are the same area."]] },
    { k:"sign", q:"A park is 1\u202F890\u202F000\u00a0m², or 189\u00a0ha, or 1.89\u00a0km². You are <b>writing the sign</b> for its gate.", U:[["ha", "ha"], ["km", "km²"], ["m", "m²", "It is right, but nearly 2 million of anything is hard to picture."]], R:[["189 is a whole number that people can read at a glance", ["ha"]], ["People know how far a kilometre is, so they can picture the squares", ["km"]], ["A sign should use the biggest number", [], "People have to picture it."], ["The unit doesn’t matter, because they are the same area", [], "They are the same area. But who is going to read it?"]] },
    { k:"city", q:"A park is 1\u202F890\u202F000\u00a0m², or 189\u00a0ha, or 1.89\u00a0km². You are <b>comparing it with a city</b>, and the city’s area is in square kilometres.", U:[["km", "km²"], ["ha", "ha", "You could, but then one of them would have to be changed first."], ["m", "m²", "You could, but then one of them would have to be changed first."]], R:[["Then both of them are in the same unit", ["km"]], ["189 is a whole number", [], "That is true, but the city isn’t in hectares."], ["Parks are always in hectares", [], "They often are. What are you comparing it with?"], ["1.89 is a small number, so the park looks small", [], NOP]] } ] };
/* =====================================================================
   UNITS OF AREA (un) — an area is a number of squares.
   From How Big Is a Hectare? NESA MA4-ARE-C-01, dot points 12 and 13.
   ===================================================================== */
const HBT = { fi:1, sr:1, pt:1, on:1, dn:2, up:2, cd:2, mx:2, wr:2, mk:2, pu:3, wu:3, rs:3, cp:3, ho:4, pk:4, pl:4 };
const hbM = (q, o) => Object.assign({ eng:"hb", view:VIEW.hb, mq:Object.assign({ l:"sweet" }, q, { tab:HBT[q.k] }) }, o || {}), hbA = (level, q, o) => hbM(q, Object.assign({ view:"How Big? Another one", stop:"last", same:false }, level === "spicy" ? { after:true } : {}, o || {}));
const DNq = (o, a, b, U, u) => ({ k:"dn", o, a, b, U, u }), UPq = (A, u, U) => ({ k:"up", A, u, U }), otherU = (L, f) => pick(L.filter(f));
const sdT = { cm:"10\u00a0mm", m:"100\u00a0cm", ha:"100\u00a0m", km:"1000\u00a0m" }, rowsW = (U, u) => U === "km" && u === "ha" ? "10 rows of 10" : U === "cm" ? "10 rows of 10" : `${nU(nAl(U, u))} rows of ${nU(nAl(U, u))}`, oneB = U => U === "ha" ? "1\u00a0hectare" : `1\u00a0${sqU(U)}`;
const facW = (U, u) => `${oneB(U)} is ${rowsW(U, u)}: ${UA(nIn(U, u), u)}`;

/* ---------- what 6 cm² looks like ---------- */
function unSee(level){
  const n = pick([6, 8, 10, 12]), u = pick(["cm", "m"]), F0 = { 6:[[3, 2]], 8:[[4, 2]], 10:[[5, 2]], 12:[[4, 3], [6, 2]] }[n], ok = [[rcC(...pick(F0)), "r"], [blob(n), "b"]], no = [[rcC(...{ 6:[6, 6], 8:[8, 8], 10:[10, 10], 12:[12, 12] }[n]), `Its sides are ${n}\u00a0${u}, but it has ${n * n} squares.`], [blob(n + pick([-1, 1])), `Count the squares again. It isn’t ${n}.`]], z = 12;
  const L = shuffle(ok.map(q => ({ h:SQS(q[0], { z, aria:`${q[0].length} squares${q[1] === "b" ? " in an odd shape" : ""}` }), ok:true, z:q[0].length })).concat(no.map(q => ({ h:SQS(q[0], { z, aria:`${q[0].length} squares` }), ok:false, why:q[1], z:q[0].length }))));
  return BDQ(hbA(level, { k:"sr", u, n:n === 6 ? 8 : 6, c:n === 6 ? 4 : 3, r:2 }, { cat:"un-see", key:"see", start:"wh", land:"nx", sig:"s" + n + u + L.map(q => q.z).join(), q:`Each small square is 1\u00a0${sqU(u)}. Choose <b>every</b> drawing with an area of <b>${n}\u00a0${sqU(u)}</b>.`, why:() => `${n}\u00a0${sqU(u)} means ${n} of the squares, in any shape at all.` }), { mode:"many", L });
}
/* ---------- how many small squares fill a big one? ---------- */
function unFill(level){
  const [U, u] = level === "sweet" ? ["cm", "mm"] : level === "mild" ? ["m", "cm"] : pick([["ha", "m"], ["km", "ha"]]), a = nAl(U, u), N = nIn(U, u);
  if(level === "medium") return NUMQ(hbA(level, U === "ha" ? { k:"fi", U:"km", u:"ha" } : { k:"fi", U:"ha", u:"m" }, { cat:"un-fill", key:"fill", calc:false, start:"r1", land:"al", sig:"fm" + U, q:U === "ha" ? "A hectare is 100\u00a0m along each side. How many square metres are in 1\u00a0hectare?" : "A hectare is 100\u00a0m along each side. How many hectares are in 1\u00a0km²?", why:() => U === "ha" ? `A row along the bottom is 100 squares, and there are 100 rows: ${SUMU(`100 × 100 = ${nU(1e4)}`)}.` : `1\u00a0km is 1000\u00a0m, so 10 hectares fit along each side: ${SUMU("10 × 10 = 100")}.` }), [FU(N, u, [[a, "That is only one row of them."], [U === "ha" ? 1000 : 1000, "How many fit along the bottom, and how many rows are there?"], [2 * a, "Multiply the two sides. Don’t add them."], [4 * a, "That is how many go round the edge."]])]);
  return FORMQ(hbM({ k:"fi", U, u }, { cat:"un-fill", key:"fill", start:"r1", stop:"r1", land:"wy", scn:{ skip:["bn*", "lb*"] }, sig:"f" + U, q:`Fill 1\u00a0${sqU(U)} with squares that are 1\u00a0${u} along each side. How many are there?`, why:() => `${facW(U, u)}. ${nU(a)} is only the first row.` }), [rowF("Along the bottom", Fr_(a, [[N, "That is how many there are altogether."], [U === "m" ? 10 : 100, `1\u00a0${U} is ${sdT[U]}.`]], { al:"Along the bottom" })), rowF("How many rows", Fr_(a, [[1, "One row doesn’t fill it. How high is it?"], [N, "That is how many there are altogether."]], { al:"How many rows" })), rowF("Altogether", Fr_(N, [[a, "That is only one row."], [2 * a, `There are ${nU(a)} rows of ${nU(a)}: multiply them.`], [4 * a, "That is how many go round the edge."]], { al:"Altogether" }))]);
}
/* ---------- a unit, and a reason. More than one can be right ---------- */
function unWhy(level){
  const Z = pick(UWY[level]), un = k => Z.U.find(z => z[0] === k), fits = r => Z.R[+r][1], good = Z.R.findIndex(r => r[1].length), sU = L => L.slice().sort((a, b) => UNE.UL.indexOf(a) - UNE.UL.indexOf(b)).map(k => un(k)[1]).join(", ").replace(/, ([^,]*)$/, " or $1"), mq = { sweet:{ k:"pu", i:HBE.PUh.findIndex(z => z.th !== Z.k && z.th === pick(["rug", "court", "door"])) }, mild:{ k:"wu", i:3 }, medium:{ k:"wu", i:1 }, spicy:{ k:"wu", i:4 } }[level]; if(mq.i < 0) mq.i = Z.k === "court" ? 0 : 7;
  return FORMC(hbA(level, mq, { cat:"un-why", key:"why", start:level === "sweet" ? "wh" : "sm", land:level === "sweet" ? "hm" : "wy", sig:"w" + Z.k, q:`${Z.q} Choose a unit, and a reason that goes with it.${level === "sweet" ? " <span class=\"tipS\">More than one answer can be right.</span>" : ""}`, why:() => { const G = Z.R.filter(r => r[1].length); return G.map(r => `<b>${sU(r[1])}</b>: ${lc(r[0]).replace(/^(it) /, "it ")}.`).join(" "); } }), [
    { lab:"The unit", opts:(level === "sweet" ? Z.U.slice().sort((a, b) => UNE.UL.indexOf(a[0]) - UNE.UL.indexOf(b[0])) : Z.U.slice().sort((a, b) => UNE.UL.indexOf(a[0]) - UNE.UL.indexOf(b[0]))).map(z => [z[0], z[1]]), ans:Z.R[good][1][0], whys:{} },
    { lab:"The reason", opts:shuffle(Z.R.map((r, i) => [String(i), r[0]])), ans:String(good), whys:{} }], P => { const u = P[0], r = P[1]; if(fits(r).includes(u)) return true; if(!fits(r).length){ const m = Z.R[+r][2]; return { bad:un(u)[2] ? [0, 1] : [1], say:m }; } if(un(u)[2]) return { bad:[0], say:un(u)[2] }; return { bad:[1], say:`That reason goes with ${sU(fits(r))}, and you chose ${un(u)[1]}.` }; });
}
/* ---------- change the sides first ---------- */
function unSides(level){
  if(level === "medium"){ const [o, a, b, d] = pick([["a table top", 1.5, .8, "73\u00a0cm high"], ["a window", 1.2, .9, "2\u00a0m from the ground"], ["a whiteboard", 2.4, 1.2, "3\u00a0cm thick"], ["a notice board", 1.8, 1.1, "2\u00a0cm thick"], ["a rug", 2.5, 1.6, "1\u00a0cm thick"]]), A = r6(a * b), N = r6(A * 1e4); return NUMQ(hbA(level, DNq("a banner", 5, 1, "m", "cm"), { cat:"un-sides", key:"sides" + o, calc:true, keys:`${a * 100}*${r6(b * 100)}=`, start:"sd", land:"ar", sig:"sd" + o, q:`${cap(o)} is ${lnU(a, "m")} by ${lnU(b, "m")}, and it is ${d}. What is its area in cm²?`, why:() => `Its sides are ${lnU(r6(a * 100), "cm")} and ${lnU(r6(b * 100), "cm")}: ${SUMU(`${nU(r6(a * 100))} × ${nU(r6(b * 100))} = ${nU(N)}`)}. That isn’t ${nU(r6(A * 100))}, because 1\u00a0m² is ${UA(1e4, "cm")}.` }), [FU(N, "cm", [[r6(A * 100), "That is × 100. There are 100 rows of 100 in a square metre."], [A, "That is its area in square metres."], [r6((a + b) * 100), "That adds the sides. Multiply them."], [r6(A * 1000), "1\u00a0m² isn’t 1000\u00a0cm². It is 100 rows of 100."]])]); }
  const sw = level === "sweet", [U, u, k] = sw ? ["cm", "mm", 10] : ["m", "cm", 100], [o, a, b, x] = pick(sw ? [["a sticker", 3, 2], ["an eraser", 5, 2], ["a name tag", 8, 5], ["a ticket", 6, 3], ["a label", 4, 3]] : [["a garden bed", 4, 2, "the soil is 30\u00a0cm deep"], ["a stage", 6, 4, "it is 80\u00a0cm high"], ["a mattress", 2, 1, "it is 25\u00a0cm thick"], ["a rug", 3, 2, "it is 2\u00a0cm thick"], ["a pool", 5, 3, "it is 90\u00a0cm deep"]]);
  return FORMQ(hbA(level, sw ? DNq(...otherU([["a sticker", 3, 2], ["a ticket", 6, 3]], z => z[0] !== o), "cm", "mm") : DNq(...otherU([["a rug", 3, 2], ["a mat", 3, 1], ["a stage", 6, 4]], z => z[0] !== o), "m", "cm"), { cat:"un-sides", key:"sides", start:"sd", land:"ot", sig:"sd" + o, q:sw ? `${cap(o)} is ${a}\u00a0cm by ${b}\u00a0cm. What is its area in mm²? Change the sides first.` : `${cap(o)} is ${a}\u00a0m by ${b}\u00a0m, and ${x}. What is the area of its ${o === "a pool" ? "surface" : "top"} in cm²? Change the sides first.`, why:() => `1\u00a0${U} is ${sdT[U]}, so ${SUMU(`${nU(a * k)} × ${nU(b * k)} = ${nU(a * b * k * k)}`)}. There are ${nU(k * k)} small squares in 1\u00a0${sqU(U)}, so it is ${a * b} × ${nU(k * k)}.` }), [
    rowF("One side", Fr_(a * k, [[a, `That is in ${U}. How many ${u} is it?`], [a * k * 10, `1\u00a0${U} is ${sdT[U]}.`], [a * k / 10, `1\u00a0${U} is ${sdT[U]}.`]], { unit:u, al:"One side" })), rowF("The other side", Fr_(b * k, [[b, `That is in ${U}. How many ${u} is it?`], [b * k * 10, `1\u00a0${U} is ${sdT[U]}.`], [b * k / 10, `1\u00a0${U} is ${sdT[U]}.`]], { unit:u, al:"The other side" })), rowF("The area", FU(a * b * k * k, u, [[a * b * k, `Both sides changed, so it is × ${k} twice.`], [a * b, `That is in ${sqU(U)}.`], [(a + b) * k, "That adds the sides. Multiply them."]], { al:"The area" }))]);
}
/* ---------- more squares, or fewer? ---------- */
function unMore(level){
  const [o, U, u] = pick([["a stamp", "cm", "mm"], ["a desk top", "m", "cm"], ["a rug", "m", "cm"], ["a bank card", "cm", "mm"]]), up = half(), [f, t] = up ? [U, u] : [u, U];
  return CH(hbA(level, DNq(...pick([["a ticket", 6, 3], ["a label", 4, 3]]), "cm", "mm"), { cat:"un-more", key:"more", start:"gu", land:"ar", sig:"mo" + o + up, q:`You know the area of ${o} in ${sqU(f)}, and you change it to ${sqU(t)}. What happens to the number?`, why:() => `A ${sqU(t)} is a ${up ? "smaller" : "bigger"} square, so it takes ${up ? "more" : "fewer"} of them to cover the same thing.` }), up ? [["It gets bigger"], ["It gets smaller, because the squares are smaller", "The squares are smaller, so you need more of them."], ["It stays the same, because it is the same thing", "It covers the same amount. But count the squares: is it the same number?"]] : [["It gets smaller"], ["It gets bigger, because the squares are bigger", "The squares are bigger, so you need fewer of them."], ["It stays the same, because it is the same thing", "It covers the same amount. But count the squares: is it the same number?"]]);
}
/* ---------- the same area, or not? ---------- */
function unTrue(level){
  const P = level === "sweet" ? [["cm", "mm", [1, 2, 3, 5, 6]]] : [["cm", "mm", [4, 7]], ["m", "cm", [1, 2, 3, 5, .5]]], T = P.flatMap(([U, u, L]) => L.flatMap(v => [[`${UA(v, U)} and ${UA(cvA(v, U, u), u)}`, "s", v, U], [`${UA(v, U)} and ${UA(r6(v * nAl(U, u)), u)}`, "d", v, U]])), L = until(() => { const a = shuffle(T.filter(z => z[1] === "s")).slice(0, 2), b = shuffle(T.filter(z => z[1] === "d")).slice(0, 2); return a.concat(b); }, Z => new Set(Z.map(z => z[2] + z[3])).size > 2);
  return SORTQ(hbA(level, level === "sweet" ? { k:"on", U:"cm", u:"mm" } : { k:"on", U:"m", u:"cm" }, { cat:"un-true", key:"true", start:"ct", land:"fx", sig:"tr" + L.map(z => z[0]).join(), q:"Are these two areas the same?", nudge:level === "sweet" ? "How many squares of 1\u00a0mm fill 1\u00a0cm²? Fill one row, then all of the rows." : "How many small squares fill one big one? Fill one row, then all of the rows.", why:() => level === "sweet" ? `${facW("cm", "mm")}. So multiply by 100, not by 10.` : `${facW("cm", "mm")}. And ${facW("m", "cm")}.` }), L.map(z => [z[0], z[1]]), [["s", "The same"], ["d", "Different"]]);
}
/* ---------- from smallest to largest ---------- */
function unOrd(level){
  const V = { sweet:() => shuffle([[1, "mm"], [1, "cm"], [1, "m"], [1, "ha"], [1, "km"]]).slice(0, 4), mild:() => pick([[[50, "mm"], [2, "cm"], [300, "mm"], [1, "m"]], [[1, "m"], [5000, "cm"], [90, "cm"], [2, "m"]], [[400, "mm"], [5, "cm"], [1000, "cm"], [.5, "m"]], [[30, "mm"], [1, "cm"], [500, "cm"], [1, "m"]]]), medium:() => pick([[[.3, "m"], [4000, "cm"], [500, "cm"], [2, "m"]], [[1, "ha"], [5000, "m"], [2, "km"], [30, "ha"]], [[60, "cm"], [5000, "mm"], [.01, "m"], [9, "cm"]], [[8000, "m"], [2, "ha"], [.5, "km"], [1, "ha"]]]), spicy:() => [] }[level](), W = V.map(z => ({ h:UA(z[0], z[1]), v:cvA(z[0], z[1], "mm"), z })), us = [...new Set(V.map(z => z[1]))], ck = level === "sweet" ? "" : (() => { const u = V.map(z => z[1]).sort((a, b) => UNE.UL.indexOf(a) - UNE.UL.indexOf(b))[0]; return u; })();
  return BDQ(hbA(level, level === "sweet" ? { k:"pu", i:1 } : level === "mild" ? { k:"cp", A:[5, "cm"], B:[450, "mm"] } : { k:"cp", A:[.8, "ha"], B:[9000, "m"] }, { cat:"un-ord", key:"ord", start:level === "sweet" ? "wh" : "un", land:level === "sweet" ? "bu" : "ot", sig:"or" + V.join(), q:"Put these areas in order, from the smallest to the largest.", why:() => level === "sweet" ? `The longer the side, the bigger the square. ${us.includes("ha") ? "A hectare is 100\u00a0m along each side" : "A square kilometre is 1000\u00a0m along each side"}.` : `Put them all in ${sqU(ck)}: ${W.slice().sort((a, b) => a.v - b.v).map(q => `${q.h}${q.z[1] === ck ? "" : ` is ${UA(cvA(q.z[0], q.z[1], ck), ck)}`}`).join(", ")}.` }), { mode:"ord", L:shuffle(W), ends:["smallest", "largest"], whyO:(a, b) => `${b.h} is smaller than ${a.h}.` });
}
/* ---------- about how big is it? ---------- */
const ABT = { sweet:[["a stamp", 12, "cm", "4\u00a0cm by 3\u00a0cm"], ["a bank card", 46, "cm", "about 8.5\u00a0cm by 5.4\u00a0cm"], ["a rug", 6, "m", "3\u00a0m by 2\u00a0m"], ["a classroom floor", 63, "m", "9\u00a0m by 7\u00a0m"], ["a phone", 105, "cm", "7\u00a0cm by 15\u00a0cm"]], mild:[["a sheet of A4 paper", 620, "cm", "21\u00a0cm by 29.7\u00a0cm"], ["a netball court", 465, "m", "30.5\u00a0m by 15.25\u00a0m"], ["a door", 1.6, "m", "80\u00a0cm by 2\u00a0m"], ["an Olympic pool", 1250, "m", "50\u00a0m by 25\u00a0m"], ["a house block", 500, "m", "25\u00a0m by 20\u00a0m"]] };
function unAbout(level){
  const [o, v, u, d] = pick(ABT[level]), sm = v * u.length > 0, up = u === "cm" ? "m" : "km", dn = u === "cm" ? "mm" : "cm"; void sm;
  const byU = half(), L = byU ? [[UA(v, u)], [UA(v, up), `One square of 1\u00a0${sqU(up)} is ${up === "m" ? "a big step" : "a long walk"} along each side. That is far too big.`], [UA(v, dn), `${UA(v, dn)} is ${dn === "mm" ? "smaller than a fingernail or two" : v < 100 ? "smaller than your hand" : "about as big as a book, or smaller"}. That is far too small.`]] : [[UA(v, u)], [UA(r6(v * 100), u), `That is 100 times too big. It is ${d}.`], [UA(r6(v / 100), u), `That is 100 times too small. It is ${d}.`]];
  return CH(hbA(level, { k:"pu", i:level === "sweet" ? 0 : 2 }, { cat:"un-about", key:"about", row:true, start:"hm", land:"bu", sig:"ab" + o + byU, q:`About how big is ${o}?`, why:() => `It is ${d}, so it is about ${UA(v, u)}.` }), L);
}
/* ---------- into a bigger unit ---------- */
function unUp(level){
  if(level === "spicy"){ const [o, a, b, x] = pick([["A paddock", 400, 250, "It has a gate 4\u00a0m wide."], ["An orchard", 300, 150, "The trees are 5\u00a0m apart."], ["A park", 150, 80, "The path round it is 460\u00a0m long."], ["A sports field", 120, 70, "The lights are 15\u00a0m high."], ["A school", 250, 160, "Its fence is 1.8\u00a0m high."], ["A vineyard", 600, 350, "The rows are 3\u00a0m apart."]]), A = a * b, V = A / 1e4; return NUMQ(hbA(level, { k:"up", o:"a paddock", a:200, b:150, u:"m", U:"ha" }, { cat:"un-up", key:"up", calc:true, keys:`${a}*${b}/10000=`, start:"ar", land:"de", sig:"up" + o, q:`${o} is ${a}\u00a0m by ${b}\u00a0m. ${x} What is its area in hectares?`, why:() => `${SUMU(`${a} × ${b} = ${nU(A)}`)}, and 1\u00a0ha is ${UA(1e4, "m")}. So it is ${SUMU(`${nU(A)} ÷ ${nU(1e4)} = ${nU(V)}`)}\u00a0ha.` }), [FU(V, "ha", [[A, "That is in square metres."], [A / 1000, "1\u00a0ha isn’t 1000\u00a0m². It is 100 rows of 100."], [A / 100, "1\u00a0ha isn’t 100\u00a0m². It is 100 rows of 100."], [(a + b) * 2 / 1e4, "That uses the distance round it."]])]); }
  const [u, U, A] = level === "sweet" ? ["mm", "cm", pick([200, 300, 400, 700, 900, 1200])] : level === "mild" ? ["cm", "m", pick([20000, 30000, 50000, 80000])] : ["cm", "m", pick([4500, 25000, 6000, 12000, 3500, 7200])], V = cvA(A, u, U), n = nIn(U, u), a = nAl(U, u);
  return NUMQ(hbA(level, UPq({ sweet:pick([200, 400, 900].filter(z => z !== A)), mild:pick([20000, 40000].filter(z => z !== A)), medium:pick([25000, 6000].filter(z => z !== A)) }[level], u, U), { cat:"un-up", key:"up", calc:false, start:"rw", land:"de", sig:"up" + A, q:`What is <b>${UA(A, u)}</b> in ${sqU(U)}?`, why:() => `${UA(n, u)} make 1\u00a0${sqU(U)}, so ${SUMU(`${nU(A)} ÷ ${nU(n)} = ${nU(V)}`)}.` }), [FU(V, U, [[r6(A / a), `${nU(a)} squares are only one row of 1\u00a0${sqU(U)}. It takes ${nU(a)} rows.`], [A * n, `The squares are bigger, so you need fewer of them. Divide.`], [A * a, "The squares are bigger, so you need fewer of them. Divide."], [r6(A / 1000), `1\u00a0${sqU(U)} is ${UA(n, u)}.`], [r6(V * 10), `1\u00a0${sqU(U)} is ${UA(n, u)}.`], [r6(V / 10), `1\u00a0${sqU(U)} is ${UA(n, u)}.`]].filter(z => !near(z[0], V)))]);
}
/* ---------- a part of a big square ---------- */
const FRn = { .5:"Half", .25:"A quarter", .75:"Three quarters", .1:"A tenth", .2:"A fifth" };
function unPart(level){
  const [U, u, f] = level === "mild" ? ["cm", "mm", pick([.5, .25, .1, .2, .75])] : pick([["m", "cm", pick([.5, .25, .75, .1, .2])], ["ha", "m", pick([.5, .25, .1, .2])]]), n = nIn(U, u), V = r6(f * n), a = nAl(U, u);
  return NUMQ(hbA(level, { k:"pt", U:level === "mild" ? "m" : U === "m" ? "ha" : "m", u:level === "mild" ? "cm" : U === "m" ? "m" : "cm", f:pick([.5, .1, .2].filter(z => z !== f)) }, { cat:"un-part", key:"part", calc:false, start:"wh", land:"al", sig:"pt" + U + f, q:`${FRn[f]} of ${U === "ha" ? "a hectare" : `1\u00a0${sqU(U)}`} is covered. How many ${sqU(u)} is that?`, why:() => `${facW(U, u)}. ${FRn[f]} of ${nU(n)} is ${nU(V)}.` }), [FU(V, u, [[r6(f * a), `That is ${FRn[f].toLowerCase()} of one row. There are ${nU(a)} rows.`], [n, "That is all of it."], [r6(f * f * n), `That is what you get when both sides are ${FRn[f].toLowerCase()} as long. Here ${FRn[f].toLowerCase()} of the area is covered.`], [r6(n - V), "That is the part that isn’t covered."]].filter(z => !near(z[0], V)))]);
}
/* ---------- can that be right? ---------- */
const CAN = [["a door", 1.6, ["mm", "cm", "ha"], "m", "0.8\u00a0m by 2\u00a0m"], ["a stamp", 12, ["mm", "m", "ha"], "cm", "4\u00a0cm by 3\u00a0cm"], ["a desk top", .72, ["cm", "ha", "km"], "m", "1.2\u00a0m by 0.6\u00a0m"], ["a netball court", 465, ["cm", "ha", "km"], "m", "30.5\u00a0m by 15.25\u00a0m"], ["a sheet of A4 paper", 624, ["mm", "m", "ha"], "cm", "21\u00a0cm by 29.7\u00a0cm"], ["a paddock", 10, ["cm", "m", "km"], "ha", "400\u00a0m by 250\u00a0m"], ["a phone", 105, ["mm", "m", "ha"], "cm", "7\u00a0cm by 15\u00a0cm"]];
function unCan(level){
  const [o, v, W, r, d] = pick(CAN), w = pick(W), big = UNE.UL.indexOf(w) > UNE.UL.indexOf(r), who = pick(PEOPLE), rest = W.filter(z => z !== w), i = pick([0, 2, 3, 4, 5].filter(k => HBE.RS[k].th !== { "a door":"door", "a stamp":"stamp", "a desk top":"desk", "a netball court":"court", "a sheet of A4 paper":"a4", "a paddock":"farm" }[o]));
  return CH(hbA(level, { k:"rs", i }, { cat:"un-can", key:"can", row:true, start:"cn", land:"hw", sig:"cn" + o + w, q:`${who} says that ${o} is ${UA(v, w)}. The number is right, but the unit isn’t. What should it be?`, why:() => `${cap(o)} is ${d}${o === "a sheet of A4 paper" ? ", about" : ":"} ${UA(v, r)}. ${UA(v, w)} would be far too ${big ? "big" : "small"}.` }), [[UA(v, r)]].concat(rest.map(k => [UA(v, k), `That is far too ${UNE.UL.indexOf(k) > UNE.UL.indexOf(r) ? "big" : "small"}. Picture one square of that unit next to it.`])));
}
/* ---------- two different units ---------- */
function unTwo(level){
  const T = level === "medium" ? [["A bookmark", 15, "cm", 40, "mm", ["mm", "cm"]], ["A ribbon", 3, "m", 5, "cm", ["cm", "m"]], ["A shelf", 2, "m", 45, "cm", ["cm", "m"]], ["A hallway", 6, "m", 120, "cm", ["cm", "m"]], ["A bench top", 3, "m", 60, "cm", ["cm", "m"]]].map(z => [z[0], "", z[1], z[2], z[3], z[4], z[5], ""]) : [["A shelf", "the top of ", 1.8, "m", 35, "cm", ["cm", "m"], ", and 25\u00a0mm thick"], ["A road", "", 2.5, "km", 8, "m", ["m", "ha"], ", and its white lines are 10\u00a0cm wide"], ["A bench top", "the top of ", 2.4, "m", 65, "cm", ["cm", "m"], ", and 40\u00a0mm thick"], ["A strip of land", "", .4, "km", 50, "m", ["m", "ha"], ", with a fence 1.5\u00a0m high"], ["A glass shelf", "the top of ", 1.2, "m", 250, "mm", ["mm", "cm", "m"], ", and 6\u00a0mm thick"]];
  const [o, top, a, ua, b, ub, US, x] = pick(T), sd = (v, u) => v * { mm:1e-3, cm:1e-2, m:1, km:1e3 }[u], A = +(sd(a, ua) * sd(b, ub)).toPrecision(9), val = u => cvA(A, "m", u), best = US[US.length - 1], bad = r6(a * b), OPT = UNE.UL.filter(u => US.includes(u) || u === "m" || u === "cm").slice(0, 4);
  return FORMC(hbA(level, { k:"mx", o:"a bench top", a:2, U:"m", b:50, u:"cm" }, { cat:"un-two", key:"two", calc:true, start:"mu", land:"eq", sig:"tw" + o, q:`${o} is ${lnU(a, ua)} long and ${lnU(b, ub)} wide${x}. ${top ? "What is the area of its top" : "What is its area"}? <span class="tipS">Choose any unit that you like.</span>`, why:() => `Put both sides in the same unit first. It is ${US.map(u => UA(val(u), u)).join(", or ").replace(/, or ([^,]*), or /, ", $1, or ")}.` }), [rowF("The area", Fr_(val(best), [], { al:"The area", w:"wd" })), { lab:"The unit", opts:OPT.map(u => [u, sqU(u)]), ans:best, whys:{} }], (P, V) => { const u = P[1], v = V[0]; if(near(v, val(u))) return true; if(near(v, bad)) return { bad:[0], say:`That multiplies ${nU(a)} by ${nU(b)}, but one of them is in ${ua} and the other one is in ${ub}.` }; const k = UNE.UL.find(q => near(v, val(q))); if(k) return { bad:[1], say:`${nU(v)} is right for ${sqU(k)}, but you chose ${sqU(u)}.` }; return { bad:[0], say:"" }; });
}
/* ---------- which is bigger, and why? ---------- */
function unCmp(level){
  const T = level === "medium" ? [[1.2, "m", 9500, "cm"], [2, "m", 15000, "cm"], [5, "cm", 450, "mm"], [60, "cm", 7000, "mm"], [.4, "m", 3500, "cm"]] : [[3, "ha", 25000, "m"], [1.5, "km", 120, "ha"], [.8, "ha", 9000, "m"], [.25, "km", 30, "ha"], [2.4, "km", 200, "ha"]], [a, U, b, u] = pick(T), c = cvA(a, U, u), A = UA(a, U), B = UA(b, u), aW_ = c > b, sl = r6(a * nAl(U, u));
  return CH(hbA(level, level === "medium" ? { k:"cp", A:[.3, "m"], B:[4000, "cm"] } : { k:"cp", A:[.2, "km"], B:[25, "ha"] }, { cat:"un-cmp", key:"cmp", start:"un", land:"ot", sig:"cp" + a + U, q:`Which is bigger, <b>${A}</b> or <b>${B}</b>? Choose the answer with the right reason.`, why:() => `${A} is ${UA(c, u)}, and that is ${aW_ ? "more" : "less"} than ${B}.` }), aW_ ? [[`${A}, because it is ${UA(c, u)}`], [`${B}, because ${nU(b)} is more than ${nU(a)}`, "The numbers count different squares. Put them in the same unit first."], [`${B}, because ${A} is only ${UA(sl, u)}`, `${nU(nAl(U, u))} is only one row of ${oneB(U)}.`], [`${A}, because it is the bigger unit`, "That isn’t enough. A big number of small squares can be more."]] : [[`${B}, because ${A} is only ${UA(c, u)}`], [`${A}, because it is the bigger unit`, "A big number of small squares can be more. Put them in the same unit first."], [`${A}, because it is ${UA(r6(c * 10), u)}`, `Check it: ${facW(U, u)}.`], [`${B}, because ${nU(b)} is more than ${nU(a)}`, "It is bigger, but that isn’t why. The numbers count different squares."]], 4);
}
/* ---------- how many fit? ---------- */
function unFit(level){
  const [q, n, w, L, mq] = pick([
    ["A house block is 25\u00a0m by 20\u00a0m. How many of them make 1\u00a0hectare?", 20, `Each block is 500\u00a0m², and 1\u00a0ha is ${UA(1e4, "m")}: ${SUMU(`${nU(1e4)} ÷ 500 = 20`)}.`, [[500, "That is the area of one block, in square metres."], [2, "1\u00a0hectare isn’t 1000\u00a0m². It is 100 rows of 100."], [.2, "1\u00a0hectare isn’t 100\u00a0m². It is 100 rows of 100."]], "pool"],
    ["An Olympic pool is 50\u00a0m by 25\u00a0m. How many of them fit in 1\u00a0hectare?", 8, `2 fit along the 100\u00a0m side, and there are 4 rows. Or ${SUMU(`${nU(1e4)} ÷ ${nU(1250)} = 8`)}.`, [[1250, "That is the area of one pool, in square metres."], [6, "That adds 2 and 4. There are 4 rows of 2."], [4, "That is only one row."]], "block"],
    ["A paving tile is 50\u00a0cm by 50\u00a0cm. How many of them cover 1\u00a0m²?", 4, "2 fit along the bottom, and there are 2 rows.", [[2, "That is only one row."], [2500, "That is the area of one tile, in cm²."], [.04, "1\u00a0m² isn’t 100\u00a0cm². It is 100 rows of 100."]], "a4"],
    ["A wall tile is 20\u00a0cm by 10\u00a0cm. How many of them cover 1\u00a0m²?", 50, `5 fit along the bottom, and there are 10 rows. Or ${SUMU(`${nU(1e4)} ÷ 200 = 50`)}.`, [[5, "That is only one row."], [15, "That adds 5 and 10. There are 10 rows of 5."], [.5, "1\u00a0m² isn’t 100\u00a0cm². It is 100 rows of 100."], [200, "That is the area of one tile, in cm²."]], "a4"],
    ["A car space is 5\u00a0m by 2.5\u00a0m. How many of them would cover 1\u00a0hectare?", 800, `20 fit along one side, and there are 40 rows. Or ${SUMU(`${nU(1e4)} ÷ 12.5 = 800`)}.`, [[12.5, "That is the area of one car space, in square metres."], [60, "That adds 20 and 40. There are 40 rows of 20."], [8, "1\u00a0hectare isn’t 100\u00a0m². It is 100 rows of 100."], [80, "1\u00a0hectare isn’t 1000\u00a0m². It is 100 rows of 100."]], "pool"]]);
  return NUMQ(hbA(level, { k:"pk", th:mq, U:mq === "a4" ? "m" : "ha" }, { cat:"un-fit", key:"fit", calc:true, start:"al", land:"up", sig:"ft" + n, q, why:() => w }), [Fr_(n, L, { al:"How many" })]);
}
/* ---------- into a smaller unit, at Spicy ---------- */
function unDown(level){
  const [v, U, u] = pick([[.06, "ha", "m"], [2.5, "ha", "m"], [.4, "ha", "m"], [3.2, "km", "ha"], [.25, "km", "ha"], [.8, "km", "ha"], [.0105, "m", "cm"], [.35, "m", "cm"], [1.05, "m", "cm"], [.02, "km", "m"]]), V = cvA(v, U, u), a = nAl(U, u);
  return NUMQ(hbA(level, u === "m" ? { k:"cd", v:3.6, U:"ha", u:"m" } : { k:"cd", v:1.5, U:"km", u:"ha" }, { cat:"un-down", key:"down", calc:false, start:"in", land:"ck", sig:"dn" + v + U, q:`What is <b>${UA(v, U)}</b> in ${sqU(u)}?`, why:() => `${facW(U, u)}. So ${SUMU(`${nU(v)} × ${nU(nIn(U, u))} = ${nU(V)}`)}.` }), [FU(V, u, [[r6(v * a), `${nU(a)} is only one row of ${oneB(U)}. There are ${nU(a)} rows.`], [+(v / nIn(U, u)).toPrecision(9), "The squares are smaller, so you need more of them. Multiply."], [r6(V / 10), `Check it: ${facW(U, u)}.`], [r6(V * 10), `Check it: ${facW(U, u)}.`]].filter(z => !near(z[0], V)))]);
}
/* ---------- one side is missing ---------- */
function unSide(level){
  const [o, A, U, a, x] = pick([["A field", 1, "ha", 80, ""], ["A field", 1, "ha", 50, ""], ["A paddock", 3, "ha", 150, ", and its fence has 4 wires"], ["A vineyard", .5, "ha", 40, ", and its rows are 3\u00a0m apart"], ["A car park", .6, "ha", 75, ""], ["A forest", 2, "km", 800, ""], ["A table top", 1, "m", 80, ", and it is 75\u00a0cm high"], ["A garden bed", 2, "m", 40, ", and the soil is 30\u00a0cm deep"]]), u = U === "m" ? "cm" : "m", N = cvA(A, U, u), b = +(N / a).toPrecision(9);
  return NUMQ(hbA(level, U === "m" ? { k:"mk", o:"a garden bed", U:"m", u:"cm", a:50 } : { k:"mk", o:"a field", U:"ha", u:"m", a:a === 80 ? 40 : 80 }, { cat:"un-side", key:"side", calc:true, keys:`${N}/${a}=`, start:"hm", land:"sh", sig:"sd" + o + a, q:`${o} is a rectangle with an area of <b>${UA(A, U)}</b>. It is ${lnU(a, u)} wide${x}. How long is the ${o.replace(/^An? /, "")}, in ${u}?`, why:() => `${UA(A, U)} is ${UA(N, u)}, and ${SUMU(`${nU(N)} ÷ ${nU(a)} = ${nU(b)}`)}.` }), [Fr_(b, [[+(A * nAl(U, u) / a).toPrecision(6), `${UA(A, U)} is ${UA(N, u)}.`], [+(A * 1000 / a).toPrecision(9), `${UA(A, U)} is ${UA(N, u)}.`], [a, "Then it would be a square. Check its area."], [N, `That is its area, in ${sqU(u)}.`]].filter(z => !near(z[0], b)), { unit:u, al:"How long it is" })]);
}
/* ---------- real places ---------- */
function unPlace(level){
  const [o, id] = pick([["Centennial Park in Sydney", "cpark"], ["Lord Howe Island", "lhi"], ["The Royal National Park", "rnp"]]), toKm = half(.6), ha = inU(id, "ha"), km = inU(id, "km"), V = toKm ? km : ha;
  return NUMQ(hbA(level, { k:"pl", th:id === "cpark" ? "lhi" : "cpark" }, { cat:"un-place", key:"place", calc:false, start:"hm", land:"pi", sig:"pl" + id + toKm, q:`${o} has an area of ${toKm ? UA(ha, "ha") : UA(km, "km")}. What is that in ${toKm ? "km²" : "hectares"}?`, why:() => `1\u00a0km² is 10 rows of 10 hectares, so it is ${UA(100, "ha")}. ${SUMU(toKm ? `${nU(ha)} ÷ 100 = ${nU(km)}` : `${nU(km)} × 100 = ${nU(ha)}`)}.` }), [FU(V, toKm ? "km" : "ha", toKm ? [[r6(ha / 10), "10 hectares are only one row of 1\u00a0km²."], [ha * 100, "The squares are bigger, so you need fewer of them. Divide."], [r6(ha / 1000), "1\u00a0km² is 10 hectares along and 10 up. How many is that?"], [r6(ha / 1e4), `${nU(1e4)} is for m² and hectares.`]] : [[r6(km * 10), "10 hectares are only one row of 1\u00a0km²."], [r6(km / 100), "The squares are smaller, so you need more of them. Multiply."], [r6(km * 1000), "1\u00a0km² is 10 hectares along and 10 up. How many is that?"], [r6(km * 1e4), `${nU(1e4)} is for m² and hectares.`]])]);
}
/* ---------- areas in a job ---------- */
function unJob(level){
  const Z = pick([
    { k:"tile", q:"A wall is 3\u00a0m by 2\u00a0m, and 10\u00a0cm thick. You cover it with tiles that are 20\u00a0cm by 25\u00a0cm. How many tiles do you need?", n:120, un:"", w:`In cm², the wall is ${SUMU(`300 × 200 = ${nU(6e4)}`)} and a tile is ${SUMU("20 × 25 = 500")}. ${SUMU(`${nU(6e4)} ÷ 500 = 120`)}.`, L:[[.012, "One of those is in m², and the other one is in cm²."], [1.2, "1\u00a0m² is 100 rows of 100, so it is more than 100\u00a0cm²."], [500, "That is the area of one tile, in cm²."]] },
    { k:"seed", q:"One kilogram of grass seed covers 50\u00a0m². An oval is 0.3\u00a0ha. How many kilograms do you need?", n:60, un:"kg", w:`0.3\u00a0ha is ${UA(3000, "m")}, and ${SUMU(`${nU(3000)} ÷ 50 = 60`)}.`, L:[[150000, "That is what you get by multiplying. Each kilogram covers 50\u00a0m²: how many 50s are there?"], [6, "0.3\u00a0ha isn’t 300\u00a0m². A hectare is 100 rows of 100."], [.6, "0.3\u00a0ha isn’t 30\u00a0m². A hectare is 100 rows of 100."]] },
    { k:"desk", q:"You are painting 50 desk tops. Each one is 120\u00a0cm by 60\u00a0cm, and 3\u00a0cm thick. One tin of paint covers 12\u00a0m². How many tins do you need?", n:3, un:"", w:`One desk top is ${SUMU("1.2 × 0.6 = 0.72")}\u00a0m², so 50 of them are 36\u00a0m². ${SUMU("36 ÷ 12 = 3")}.`, L:[[.06, "That is for one desk. There are 50."], [300, "1\u00a0m² isn’t 100\u00a0cm². It is 100 rows of 100."], [36, "That is how many square metres there are to paint. How many tins is that?"]] },
    { k:"glass", q:"The glass for one phone is 105\u00a0cm². Glass is sold by the square metre. How many square metres do you need for 2000 phones?", n:21, un:"m²", w:`${SUMU(`2000 × 105 = ${nU(210000)}`)}\u00a0cm², and 1\u00a0m² is ${UA(1e4, "cm")}. ${SUMU(`${nU(210000)} ÷ ${nU(1e4)} = 21`)}.`, L:[[210000, "That is in cm². How many m² is it?"], [2100, "1\u00a0m² isn’t 100\u00a0cm². It is 100 rows of 100."]] },
    { k:"trees", q:"A farmer plants one tree for every 20\u00a0m². How many trees go in a paddock of 1.5\u00a0ha?", n:750, un:"", w:`1.5\u00a0ha is ${UA(15000, "m")}, and ${SUMU(`${nU(15000)} ÷ 20 = 750`)}.`, L:[[300000, "That is what you get by multiplying. How many 20s are there?"], [7.5, "1.5\u00a0ha isn’t 150\u00a0m². A hectare is 100 rows of 100."], [75, "1.5\u00a0ha isn’t 1500\u00a0m². A hectare is 100 rows of 100."]] } ]);
  return NUMQ(hbA(level, { k:"wu", i:4 }, { cat:"un-job", key:"job" + Z.k, calc:true, start:"sm", land:"s2", sig:"jb" + Z.k, q:Z.q, why:() => Z.w }), [Fr_(Z.n, Z.L, { unit:Z.un, al:"Your answer" })]);
}
/* ---------- make a hectare ---------- */
function unMake(level){
  const [A, U, u, S0] = pick([[1, "ha", "m", [200, 50]], [2, "ha", "m", [200, 100]], [.5, "ha", "m", [100, 50]], [1, "m", "cm", [200, 50]], [10, "ha", "m", [500, 200]]]), N = cvA(A, U, u), sq = near(Math.sqrt(N) % 1, 0) || isInt(r6(Math.sqrt(N)));
  return MAKEQ(hbA(level, { k:"mk", o:"a field", U:"ha", u:"m", a:80 }, { cat:"un-make", key:"make", start:"ln", land:"an", sig:"mk" + A + U, q:`Give the two sides of a rectangle with an area of exactly <b>${UA(A, U)}</b>${sq ? ", <b>but not a square</b>" : ""}.`, why:() => `The two sides have to make ${nU(N)}, because ${UA(A, U)} is ${UA(N, u)}. One answer is ${lnU(S0[0], u)} by ${lnU(S0[1], u)}.` }), [Fr_(S0[0], [], { unit:u, al:"One side" }), Fr_(S0[1], [], { unit:u, al:"The other side" })], "@0@ by @1@", ([a, b]) => { if(a <= 0 || b <= 0) return "A length has to be more than 0."; if(near(a * b, N)) return sq && near(a, b) ? { nudge:"That is right for a square. Now find one that isn’t a square." } : true; return near(a * b, A * nAl(U, u)) ? `Those make ${UA(r6(a * b), u)}, and that is only ${A === 1 ? "one row" : "a few rows"} of it.` : `Those make ${UA(+(a * b).toPrecision(9), u)}. You need ${nU(N)}.`; }, S0);
}
/* ---------- always, sometimes or never? ---------- */
const UNASN = [
  ["The same area is a bigger number in mm² than it is in cm².", "a", "The squares are smaller, so it takes more of them."],
  ["Two rectangles that are both 1\u00a0m² cover the same amount.", "a", "1\u00a0m² is an amount, whatever the shape is."],
  ["There are 100 hectares in 1\u00a0km².", "a", "10 rows of 10 hectares fill it."],
  ["A hectare is 100\u00a0m by 100\u00a0m.", "s", "It can be, but 200\u00a0m by 50\u00a0m is a hectare too."],
  ["Something with an area of 1\u00a0m² is 1\u00a0m wide.", "s", "It can be, but 2\u00a0m by 50\u00a0cm is 1\u00a0m² as well."],
  ["m² is the best unit for an area.", "s", "It depends on what you are measuring, and who it is for."],
  ["A rectangle that is 10\u00a0cm longer has 10\u00a0cm² more area.", "s", "Only if it is 1\u00a0cm wide."],
  ["There are 100\u00a0cm² in 1\u00a0m².", "n", `100 is only the first row. There are 100 rows, so it is ${nU(1e4)}.`],
  ["When you change an area from m² to ha, it covers less ground.", "n", "The number is smaller, but the ground is the same."],
  ["6\u00a0cm² is a square that is 6\u00a0cm along each side.", "n", "That would be 36\u00a0cm². 6\u00a0cm² is 6 small squares."] ];
const unAsn = () => asnQ({ cat:"un-asn", key:"asn", q:"Is each one always true, sometimes true or never true?" }, UNASN, 4);
/* ---------- what went wrong? ---------- */
const UNM = {
  row:() => ({ q:"“1\u00a0cm² = 10\u00a0mm².”", w:`10 is only the squares along the bottom. There are 10 rows, so it is ${UA(100, "mm")}.`, L:[["They only counted one row"], ["They counted the squares round the edge", "That would be 36."], ["They should have written 1000", "10 rows of 10 is 100."]], o:hbA("sweet", { k:"on", U:"m", u:"cm" }, { start:"ct", land:"fx" }) }),
  side:() => { const n = pick([4, 5, 6]); return { q:`“${UA(n, "cm")} is a square with sides of ${n}\u00a0cm.”`, w:`A square with sides of ${n}\u00a0cm has ${n} rows of ${n}: ${UA(n * n, "cm")}. ${UA(n, "cm")} is only ${n} small squares.`, L:[[`${UA(n, "cm")} is ${n} small squares`], [`The sides should be ${n * 2}\u00a0cm`, `Then there would be even more squares: ${n * 2} rows of ${n * 2}.`], [`It should say ${n}\u00a0mm`, "The unit isn’t the problem. What does the little 2 tell you?"]], o:hbA("sweet", { k:"sr", u:"m", n:6, c:3, r:2 }, { start:"wh", land:"sq" }) }; },
  row2:() => ({ q:"“1\u00a0m² = 100\u00a0cm².”", w:`100 is only the squares along the bottom. There are 100 rows, so it is ${UA(1e4, "cm")}.`, L:[["They only counted one row"], ["They should have written 1000", "100 rows of 100 is more than that."], ["1\u00a0m is only 10\u00a0cm", "1\u00a0m is 100\u00a0cm. That part was right."]], o:hbA("mild", { k:"on", U:"cm", u:"mm" }, { start:"ct", land:"wy" }) }),
  ten:() => { const [o, a, b] = pick([["A rug", 3, 2], ["A mat", 4, 1], ["A stage", 5, 3]]); return { q:`“${o} is ${a}\u00a0m by ${b}\u00a0m. That is ${UA(a * b, "m")}, or ${UA(a * b * 100, "cm")}.”`, w:`In cm it is ${SUMU(`${a * 100} × ${b * 100} = ${nU(a * b * 1e4)}`)}. ${UA(a * b * 100, "cm")} is less than ${a * b === 4 ? "one sheet" : a * b === 6 ? "one sheet" : "three sheets"} of A4 paper.`, L:[["Both sides have to be changed, not only one"], [`${UA(a * b, "m")} is wrong`, "That part is right."], ["They should have divided by 100", "The squares are smaller, so you need more of them."]], o:hbA("mild", { k:"wr", i:0 }, { start:"wh", land:"fx" }) }; },
  hect:() => { const A = pick([5000, 20000, 8000]); return { q:`“${UA(A, "m")} ÷ 100 = ${UA(A / 100, "ha")}.”`, w:`1\u00a0ha is ${UA(1e4, "m")}, so it is ${SUMU(`${nU(A)} ÷ ${nU(1e4)} = ${nU(A / 1e4)}`)}\u00a0ha.`, L:[["100 squares are only one row of a hectare"], ["They should have multiplied", "The squares are bigger, so you need fewer of them."], ["It should be ÷ 1000", "A hectare is 100 rows of 100."]], o:hbA("medium", { k:"wr", i:1 }, { start:"wh", land:"fx" }) }; },
  mix:() => { const [o, a, b] = pick([["A shelf", 2, 45], ["A ribbon", 3, 5], ["A bench top", 3, 60]]); return { q:`“${o} is ${a}\u00a0m by ${b}\u00a0cm. ${SUMU(`${a} × ${b} = ${a * b}`)}, so it is ${UA(a * b, "cm")}.”`, w:`Put both sides in cm: ${SUMU(`${a * 100} × ${b} = ${nU(a * b * 100)}`)}\u00a0cm².`, L:[["The two sides are in different units"], [`It should be ${UA(a * b, "m")}`, `That is much too big. ${a} × ${b} mixes the units.`], ["They should have added", "Multiply the sides. But put them in the same unit first."]], o:hbA("medium", { k:"mx", o:"a hallway", a:6, U:"m", b:120, u:"cm" }, { start:"mu", land:"eq" }) }; },
  two:() => { const v = pick([2, 3, 2.5]); return { q:`“${UA(v, "km")} = ${UA(v * 10, "ha")}.”`, w:`10 hectares are only the first row of 1\u00a0km². There are 10 rows, so it is ${UA(v * 100, "ha")}.`, L:[["10 hectares are only one row of 1\u00a0km²"], ["They should have divided by 10", "Hectares are smaller, so you need more of them."], ["They should have multiplied by 1000", "1\u00a0km is 1000\u00a0m, but only 10 hectares fit along it."]], o:hbA("medium", { k:"wr", i:3 }, { start:"wh", land:"fx" }) }; },
};
const unMis = misQ("un-mis", UNM, { sweet:["row", "side"], mild:["row2", "ten"], medium:["hect", "mix", "two"], spicy:["hect", "two"] });
/* =====================================================================
   BASE, HEIGHT AND ANY SIDE (bh) — the height goes with the side you choose.
   From Which Height Goes with It? NESA MA4-ARE-C-01, dot points 2 and 3.
   ===================================================================== */
const WHT = { fr:1, pk:1, bo:1, st:1, ha:1, hl:2, an:2, ou:2, th:2, pr:3, tp:3, db:3, tb:3, nd:4, nr:4, nt:4, bk:4, bt:4, pa:4 };
const whM = (k, z, o) => Object.assign({ eng:"wh", view:VIEW.wh, mq:Object.assign({ l:"sweet" }, WHE.MKQ[k](z), { tab:WHT[k] }, k === "nr" || k === "nt" ? { r:0 } : {}) }, o || {});
/* the same kind of thing with other numbers: all of it can be looked at. At Spicy it comes after the check */
const whA = (level, k, z, o) => whM(k, z, Object.assign({ view:`${VIEW.wh} Another one`, stop:"last", same:false }, level === "spicy" ? { after:true } : {}, o || {}));
const other = (L, x) => pick(L.filter(z => JSON.stringify(z) !== JSON.stringify(x)));
const cmL = v => NLab(v), cm2 = v => `${nLen(v)}\u00a0cm²`, tW = t => t === "t" ? "triangle" : "parallelogram", aW = (t, b, h) => t === "t" ? r6(b * h / 2) : r6(b * h), sumA = (t, b, h) => `${t === "t" ? "½ × " : ""}${nLen(b)} × ${nLen(h)}`, SUMQ = s => `<span class="nw eqn">${s}</span>`, F2 = (ans, L, o) => Fr_(ans, L, Object.assign({ unit:"cm²", al:"The area" }, o || {})), F1 = (ans, L, o) => Fr_(ans, L, Object.assign({ unit:"cm", al:"The length" }, o || {}));
/* a place for a height of a parallelogram where its foot is on the side: how far along the opposite side */
const tIn = (P, i) => { const L = sdQ(P, i).L, a = alQ(P, i, P[(i + 3) % 4]), b = alQ(P, i, P[(i + 2) % 4]), lo = Math.max(0, Math.min(a, b)), hi = Math.min(L, Math.max(a, b)); if(hi - lo < L * .12) return null; return ((lo + hi) / 2 - a) / (b - a); };
const TURNS = [0, 25, -30, 65, -70, 115, 155, 200, -115, 180];
/* triangles with whole sides, and the sides whose height ends inside, with a neat length: [sides, side] */
const TRB = [[12, 10, 10], [15, 13, 14], [14, 13, 15], [25, 20, 15], [18, 15, 15], [10, 8, 6], [6, 5, 5], [15, 12, 9], [21, 17, 10], [28, 17, 25], [20, 15, 7], [13, 12, 5]];
const TRSLD = TRB.flatMap(s => [0, 1, 2].map(i => ({ s, i, P:TR3(s) }))).filter(z => { const L = sdQ(z.P, z.i).L, f = ftQ(z.P, z.i), h = htQ(z.P, z.i); return f > L * .16 && f < L * .84 && isInt(r6(h * 10)) && h > L * .28; });

/* ---------- slide the set square ---------- */
function bhSlide(level){
  let P, i = 0, rot = 0, t = pick(["t", "p"]), o = { cat:"bh-slide", key:"slide" + t };
  if(level === "sweet"){ const [b, h] = pick([[8, 5], [9, 6], [10, 6], [7, 5], [8, 6], [10, 7]]); P = t === "t" ? TRI(b, h, pick(upTo(b - 1).slice(1).filter(x => absI(x - b / 2) > .9))) : PAR(b, h, pick([2, 3, 4])); }
  else if(t === "t"){ const z = pick(TRSLD.filter(q => q.i > 0 || half())); P = z.P; i = z.i; rot = pick(TURNS); if(absI(toQ(P, i) + rot) % 360 < 20) rot += 70; }
  else { const [p, q, hp] = pick([[12, 10, 8], [15, 12, 9.6], [14, 10, 8], [20, 15, 12], [10, 8, 6], [18, 15, 12]]); P = PRS(p, q, hp); i = pick([0, 1]); if(tIn(P, i) == null) i = 0; rot = pick(TURNS.filter(r => r)); }
  const h = htQ(P, i);
  return SQQ(whA(level, "hl", other(WHE.BANK.hl.filter(z => z[0] === t), null), Object.assign(o, { start:"wh", land:"tu", q:level === "sweet" ? "The <b class=\"cB\">blue</b> side is the base. Slide the set square until it shows the height." : "Any side can be the base. Here it is the <b class=\"cB\">blue</b> side. Slide the set square until it shows the height that goes with it.", why:() => t === "t" ? `The height starts at the base, at a right angle, and ends at the opposite corner. Here it is ${cmL(h)}.` : `The height starts at the base, at a right angle, and ends at the opposite side. Here it is ${cmL(h)}, all the way along.` })), { P, i, rot });
}
/* ---------- three lines: which one is the height? ---------- */
function bhWhich(level){
  const mild = level !== "sweet", t = half(.65) ? "t" : "p", rot = mild ? pick([90, 180, -90, 150, 205, -60]) : 0; let P, b, h, x, L;
  if(t === "t"){ [b, h, x] = pick([[8, 5, 2], [10, 6, 3], [9, 6, 7], [8, 6, 6], [10, 7, 7], [9, 5, 2]]); P = TRI(b, h, x); const m = b / 2 + (x < b / 2 ? .9 : -.9), lo = x < b / 2, sx = lo ? x + (b - x) * .55 : x * .45, sy = lo ? h * (b - sx) / (b - x) : h * sx / x; L = [["ok", [x, 0], [x, h]], ["md", [m, 0], [x, h]], ["sh", [sx, 0], [sx, sy]]]; if(mild){ const j = lo ? 1 : 2, s = sdQ(P, j), f = ftQ(P, j); L[half() ? 1 : 2] = ["ot", [s.p[0] + s.d[0] * f, s.p[1] + s.d[1] * f], P[apQ(P, j)]]; } }
  else { [b, h, x] = pick([[9, 5, 3], [8, 5, 3], [10, 6, 4], [8, 6, 2]]); P = PAR(b, h, x); L = [["ok", [x + 1.2, 0], [x + 1.2, h]], ["md", [b * .72, 0], [b * .72 + x * .9 + .3, h]], ["dg", [0, 0], [b * .82 + x, h]]]; if(!mild) L[2] = ["sl", [b * .96, 0], [b * .5 + x * .4, h]]; }
  const K = shuffle([0, 1, 2]), LT = "ABC", ltr = {}; K.forEach((k, j) => { ltr[L[k][0]] = LT[j]; }); const wy = { md:`Line ${ltr.md} goes from the base to the ${t === "t" ? "top corner" : "opposite side"}, but it leans. It doesn’t meet the base at a right angle.`, sh:`Line ${ltr.sh} meets the base at a right angle, but it stops before it gets to the opposite corner.`, ot:`Line ${ltr.ot} is a height, but it goes with another side.`, dg:`Line ${ltr.dg} leans a long way. It doesn’t meet the base at a right angle.`, sl:`Line ${ltr.sl} leans. It doesn’t meet the base at a right angle.` };
  return MC(whA(level, "hl", other(WHE.BANK.hl, [t, b, h, x]), { cat:"bh-which", key:"which" + t, start:"wh", land:"tu", keep:true, right:LT.indexOf(ltr.ok), row:true, q:"Which line is the height for the <b class=\"cB\">blue</b> base?", pic:SHP(P, { rot, base:0, ln:K.map(k => ({ p:L[k][1], q:L[k][2], b:ltr[L[k][0]], c:SC_.ht, d:"" })), fs:19, H:240, aria:`A ${tW(t)} with a blue base, and three lines drawn on it, A, B and C` }), opts:["Line A", "Line B", "Line C"], whys:[0, 1, 2].map(j => { const k = K[j]; return L[k][0] === "ok" ? null : wy[L[k][0]]; }), why:() => `Line ${ltr.ok} meets the base at a right angle, and it goes all the way to the ${t === "t" ? "opposite corner" : "opposite side"}.` }));
}
/* ---------- the page is turned ---------- */
function bhTurn(level){
  const yes = half(.55), t = pick(["t", "p"]), [b, h, x] = t === "t" ? pick([[8, 5, 2], [10, 6, 3], [9, 6, 6]]) : pick([[9, 5, 2], [8, 5, 3], [10, 6, 3]]), P = t === "t" ? TRI(b, h, x) : PAR(b, h, x), rot = pick([90, -90, 180, 135, -125]);
  const ln = yes ? null : t === "t" ? [[x + (x < b / 2 ? 2.6 : -2.6), 0], [x, h]] : [[b * .45, 0], [b * .45 + 2.4, h]], N = t === "t" ? "opposite corner" : "opposite side";
  return MC(whA(level, "hl", other(WHE.BANK.hl.filter(z => z[0] === t), [t, b, h, x]), { cat:"bh-turn", key:"turn", start:"tu", land:"tu", keep:true, right:yes ? 0 : 1, q:`The base is <b class="cB">blue</b>. Is the <b class="cO">orange</b> line the height that goes with it?`, sig:`${yes}${b}${h}${x}${rot}`, pic:SHP(P, Object.assign({ rot, base:0, H:230, aria:`A ${tW(t)}, turned. Its base is blue, and an orange line goes from the base to the ${N}${yes ? ", at a right angle to the base" : ", but not at a right angle to the base"}` }, yes ? { ht:[{ i:0, t:t === "t" ? null : .3 }] } : { ln:[{ p:ln[0], q:ln[1], c:SC_.ht, d:SHP.paper ? "7 5" : "" }] })),
    opts:["Yes", "No, because it doesn’t meet the base at a right angle", "No, because the base isn’t at the bottom"], whys:[yes ? null : "Look at the corner where it meets the base. It isn’t a right angle.", yes ? "There is a right angle where the orange line meets the base." : null, "The base can be anywhere. Turn the page, and nothing about the shape changes."], why:() => yes ? `It meets the base at a right angle, and it ends at the ${N}. Turning the page doesn’t change that.` : `It gets to the ${N}, but it leans. A height meets the base at a right angle.` }));
}
/* ---------- the area. From Mild, there is a length that you don’t need ---------- */
const THG = (t, un, A) => un === "cm" ? t === "t" ? ["a flag", "a piece of glass", "a tile"] : ["a tile", "a piece of paper", "a piece of glass"] : t === "t" ? A > 30 ? ["a lawn", "a block of land"] : ["a sail", "a garden bed", "a roof panel"] : A > 15 ? ["a lawn", "a car park"] : ["a garden bed", "a wall panel"];
function bhArea(level){
  const t = pick(["t", "p"]), T = tW(t); let b, h, x, rot = 0, extra = [], P, un = "cm", i = 0, q = `What is the area of this ${T}?`, r2 = false;
  if(level === "sweet"){ [b, h] = until(() => [rnd(4, 10), rnd(3, 8)], z => (t === "p" || z[0] * z[1] % 2 === 0) && !near(aW(t, z[0], z[1]), z[0] + z[1])); x = t === "t" ? pick([1, 2, 3].filter(k => k < b)) : pick([1, 2, 3]); P = t === "t" ? TRI(b, h, x) : PAR(b, h, x); }
  else if(level === "mild"){ if(t === "t" && half(.5)){ r2 = true; const [c, a, d] = pick([[25, 20, 15], [5, 4, 3], [25, 24, 7], [15, 12, 9], [17, 15, 8], [20, 16, 12]]); b = a; h = d; P = [[0, 0], [a, 0], [0, d]]; rot = [0, 90, 180, -90, 155, 215]; extra = [c]; } else { [b, h, x] = t === "t" ? pick([[14, 8, 6], [9, 4, 3], [12, 12, 5], [16, 8, 6], [11, 8, 6]]) : pick([[8, 4, 3], [11, 3, 4], [12, 8, 6], [9, 12, 5], [7, 4, 3], [15, 6, 8]]); P = t === "t" ? TRI(b, h, x) : PAR(b, h, x); rot = [0, 0, 180, 90, 30, -40]; extra = [Math.hypot(x, h)]; } }
  else if(level === "medium"){ un = pick(["cm", "m"]); if(t === "t"){ const z = half(.6) ? pick([[6, 8, 21], [4, 3, 8], [6, 4, 9], [11, 8, 17], [5, 12, 14], [7, 24, 25]].filter(w => isInt(Math.hypot(w[2] - w[0], w[1])))) : null; if(z){ [b, h, x] = z; P = TRI(b, h, x); extra = [Math.hypot(x - b, h)]; } else { const s = pick([[21, 17, 10], [14, 13, 15], [28, 17, 25], [25, 17, 12]].filter(w => isInt(r6(htQ(TR3(w), 0))))); P = TR3(s); b = s[0]; h = r6(htQ(P, 0)); extra = [s[1], s[2]]; rot = [0, 180, 90, -50]; } } else { [b, h, x] = pick([[4.5, 4, 3], [7.5, 8, 6], [2.5, 1.2, .5], [6.5, 12, 5], [3.5, 2.4, .7], [12.5, 8, 6]]); P = PAR(b, h, x); extra = [Math.hypot(x, h)]; rot = [0, 180, 90, 35]; } }
  else { un = "m"; if(t === "t"){ const s = pick([[4.2, 4, 2.6], [5.6, 3.9, 2.5], [2.5, 1.7, 1.2], [6.3, 5.1, 3], [2.8, 2.5, 1.7], [2.1, 2, 1.3], [4.4, 3.7, 1.5], [5.2, 4.1, 1.5], [1.4, 1.5, 1.3]]); P = TR3(s); b = s[0]; h = r6(htQ(P, 0)); extra = [s[1], s[2]]; rot = [0, 200, 180, 90, -60, 15]; } else { const [p, q1, hp] = pick([[4.5, 3.9, 3.6], [3.5, 2.5, 2.4], [6.5, 5.1, 4.5], [2.4, 2.6, 2.4], [5.2, 4.1, 4], [2.8, 3.5, 2.1], [7.5, 4.5, 3.6], [3.2, 2.9, 2.1]]); P = PRS(p, q1, hp); b = p; h = hp; x = P[3][0]; extra = [q1]; rot = [180, 90, 40]; } }
  const A = aW(t, b, h), oth = extra[0], u2 = `${un}²`, sd = P.map((p, k) => { const L = r6(sdQ(P, k).L); if(k === 0) return `${nLen(b)}\u00a0${un}`; if(r2 && k === 2) return `${nLen(h)}\u00a0${un}`; return level !== "sweet" && extra.some(e => absI(e - L) < 1e-6) && !(t === "p" && k > 1) && isInt(r6(L * 10)) ? `${nLen(L)}\u00a0${un}` : null; });
  const nm = level === "medium" && half(.7) || level === "spicy" ? pick(THG(t, un, A)) : null; if(nm) q = `${cap(nm)} is a ${T}. What is its area?`; const ex = sd.filter(Boolean).length - (r2 ? 2 : 1);
  const L = [t === "t" ? [r6(b * h), `That is ${SUMQ(`${nLen(b)} × ${nLen(h)}`)}, a parallelogram with the same base and height. The triangle is half of it.`] : [r6(b * h / 2), "That is half of it. Only a triangle needs the half."]].concat(ex > 0 ? extra.flatMap(e => [[r6(t === "t" ? b * e / 2 : b * e), `That uses ${nLen(e)}\u00a0${un}, and that side leans. It isn’t the height.`], [r6(t === "t" ? h * e / 2 : h * e), `${nLen(h)}\u00a0${un} is the height for the ${nLen(b)}\u00a0${un} side, not for the ${nLen(e)}\u00a0${un} side.`]]) : [], [[r6(b + h), "That adds the lengths. Multiply the base by the height."], [r6(P.reduce((s, p, k) => s + sdQ(P, k).L, 0)), "That is how far it is round the edge."]]);
  const k1 = r2 ? "nr" : "nd", m1 = r2 ? whA(level, "nr", other(WHE.BANK.nr, [oth, b, h]), { start:"wh", land:"ar" }) : level === "medium" && t === "t" && x > b ? whA(level, "ou", other(WHE.BANK.ou.filter(z => z[0] === "t"), [t, b, h, x]), { start:"sq", land:"ar" }) : whA(level, "nd", other(WHE.BANK.nd.filter(z => z[0] === t), [t, b, h, x]), { start:"wh", land:"ar" }); void k1;
  return NUMQ(Object.assign(m1, { cat:t === "t" ? "bh-atri" : "bh-apar", key:"area" + t + (r2 ? "r" : "") + (nm || ""), calc:level === "medium" || level === "spicy", keys:`${t === "t" ? "0.5*" : ""}${nLen(b)}*${nLen(h)}=`, q, pic:SHP(P, { rot, sd, H:level === "sweet" ? 230 : 250, ht:r2 ? [] : [{ i:0, w:`${nLen(h)}\u00a0${un}`, t:t === "p" ? clamp((b * .5 - x) / b, .06, .9) : null }], ln:[], more:r2 ? (M, S) => { const a = M([0, 0]), z = 13 / S, p = M([z, 0]), q2 = M([z, z]), r = M([0, z]); void a; return `<path d="M${pxQ(p[0])} ${pxQ(p[1])}L${pxQ(q2[0])} ${pxQ(q2[1])}L${pxQ(r[0])} ${pxQ(r[1])}" fill="none" stroke="#0f172a" stroke-width="2"/>`; } : null, aria:`A ${T}. Its base is ${nLen(b)} ${un} and its height is ${nLen(h)} ${un}${ex > 0 ? `. It also has a side of ${extra.map(nLen).join(" and ")} ${un}` : ""}` }), why:() => `${r2 ? "The two sides at the right angle are a base and its height. " : ex > 0 ? `The height is ${nLen(h)}\u00a0${un}, because it meets the base at a right angle. ` : ""}${SUMQ(`${sumA(t, b, h)} = ${nLen(A)}`)}, so the area is ${nLen(A)}\u00a0${u2}.` }), [F2(A, L, { unit:u2 })]);
}
/* ---------- which lengths do you need? ---------- */
function bhPick(level){
  if(level === "mild"){ const t = pick(["t", "p"]), z = other(WHE.BANK.nd.filter(q => q[0] === t), null), [, b, h, x] = z, P = t === "t" ? TRI(b, h, x) : PAR(b, h, x), c = r6(Math.hypot(x, h)), rot = [0, 180, 90, -35];
    return CH(whA(level, "nd", other(WHE.BANK.nd.filter(q => q[0] === t), z), { cat:"bh-pick", row:true, key:"pick" + t, start:"wh", land:"wh", q:`There are three lengths here. Which two do you need for the area of the ${tW(t)}?`, sig:"p" + z.join(), pic:SHP(P, { rot, sd:[cmL(b), null, null, null].slice(0, P.length).map((w, k) => k === P.length - 1 ? cmL(c) : w), ht:[{ i:0, w:cmL(h), t:t === "p" ? clamp((b * .55 - x) / b, .06, .9) : null }], aria:`A ${tW(t)} with a base of ${b} cm, a height of ${h} cm and a sloping side of ${nLen(c)} cm` }), why:() => `The height meets the base at a right angle, so ${cmL(b)} and ${cmL(h)} go together. The ${cmL(c)} side leans.` }), [[`${cmL(b)} and ${cmL(h)}`], [`${cmL(b)} and ${cmL(c)}`, `The ${cmL(c)} side leans, so it doesn’t say how high the ${tW(t)} is.`], [`${cmL(h)} and ${cmL(c)}`, "Those two don’t meet at a right angle."]]); }
  const tri = level === "spicy" || half(.35); if(!tri){ const [p, q, hp] = pick(WHE.BANK.an), hq = r6(p * hp / q), P = PRS(p, q, hp), a = half(), s = a ? q : p, g = a ? hq : hp, w = a ? hp : hq, rot = [0, 180, 90, -60], t0 = tIn(P, 0), t1 = tIn(P, 1);
    return CH(whA(level, "an", other(WHE.BANK.an, [p, q, hp]), { cat:"bh-pick", row:true, key:"pickh", start:"b1", land:"b2", q:`The base is the <b class="cB">${cmL(s)}</b> side. How high is the parallelogram then?`, sig:"h" + [p, q, a].join(), pic:SHP(P, { rot, base:a ? 1 : 0, H:260, sd:[cmL(p), cmL(q), null, null], ht:[{ i:0, w:cmL(hp), t:t0 == null ? .2 : clamp(t0 - .12, .04, .9) }, { i:1, w:cmL(hq), t:t1 == null ? .5 : t1, c:"#6d28d9", k0:.3 }], aria:`A parallelogram with sides of ${p} cm and ${q} cm, and two heights drawn, ${nLen(hp)} cm and ${nLen(hq)} cm` }), why:() => `The height has to meet the ${cmL(s)} side at a right angle: that one is ${cmL(g)}. Check it: ${SUMQ(`${p} × ${nLen(hp)}`)} and ${SUMQ(`${q} × ${nLen(hq)}`)} are both ${r6(p * hp)}.` }), [[cmL(g)], [cmL(w), `That one meets the ${cmL(a ? p : q)} side at a right angle. It goes with that side.`], [cmL(a ? p : q), "That is the other side. It leans when this one is the base."]]); }
  const S = pick([[25, 20, 15], [15, 12, 9], [10, 8, 6], [50, 40, 30]].concat(level === "spicy" ? [[30, 25, 11], [39, 25, 40]] : [])), P = TR3(S), H = [0, 1, 2].map(i => r6(htQ(P, i))), i = pick([0, 1, 2]), A = r6(arQ(P)), sm = (j, h) => SUMQ(`½ × ${nLen(S[j])} × ${nLen(h)}`), o2 = [0, 1, 2].filter(j => j !== i);
  return CH(whA(level, "th", other(WHE.BANK[level === "spicy" ? "ths" : "thm"], S), { cat:"bh-pick", row:true, key:"pickt", start:"t1", land:"pt", q:`A triangle has sides of ${S.map(cmL).join(", ").replace(/, ([^,]*)$/, " and $1")}. The height for the ${cmL(S[0])} side is ${cmL(H[0])}. Which sum also gives its area?`, sig:"t" + S.join() + i, pic:SHP(P, { sd:S.map(cmL), ht:[{ i:0, w:cmL(H[0]) }], rot:[0, 180, 0], aria:`A triangle with sides of ${S.join(", ")} cm, and the height for the ${S[0]} cm side` }), why:() => `Each side has its own height, and the area is always ${cm2(A)}. ${sm(o2[0] === 0 ? o2[1] : o2[0], H[o2[0] === 0 ? o2[1] : o2[0]])} is ${nLen(A)}, the same as ${sm(0, H[0])}.` }), (() => { const j = o2[0] === 0 ? o2[1] : o2[0], k = [1, 2].find(q => q !== j); return [[sm(j, H[j])], [sm(j, H[0]), `${cmL(H[0])} is the height for the ${cmL(S[0])} side. The ${cmL(S[j])} side has another one.`], near(S[0] * S[k], S[j] * H[j]) ? null : [sm(0, S[k]), `The ${cmL(S[k])} side isn’t at a right angle to the ${cmL(S[0])} side.`], [sm(j, H[k]), `${cmL(H[k])} is the height for the ${cmL(S[k])} side.`]].filter(Boolean); })());
}
/* ---------- two sides, two heights ---------- */
function bhPair(level){
  const [p, q, hp] = pick(WHE.BANK.an.concat([[14, 10, 8], [18, 12, 8]])), hq = r6(p * hp / q), P = PRS(p, q, hp), rot = [0, 180, 90], O = (a, b, ok) => ({ opts:shuffle([["h", cmL(a)], ["o", cmL(b)]]), ans:"h", whys:{ o:ok } });
  return FORMQ(whA(level, "an", other(WHE.BANK.an, [p, q, hp]), { cat:"bh-pair", key:"pair", start:"b1", land:"wy", q:"This parallelogram has two heights drawn on it. Which height goes with each side?", sig:"pr" + [p, q].join(), pic:SHP(P, { rot, H:260, sd:[cmL(p), cmL(q), null, null], ht:[{ i:0, w:cmL(hp), t:clamp((tIn(P, 0) == null ? .3 : tIn(P, 0)) - .1, .04, .9) }, { i:1, w:cmL(hq), t:tIn(P, 1) == null ? .5 : tIn(P, 1), c:"#6d28d9", k0:.3 }], aria:`A parallelogram with sides of ${p} cm and ${q} cm, and two heights drawn, ${nLen(hp)} cm and ${nLen(hq)} cm` }), why:() => `Look for the right angle. Both pairs make the same area: ${SUMQ(`${p} × ${nLen(hp)} = ${r6(p * hp)}`)} and ${SUMQ(`${q} × ${nLen(hq)} = ${r6(p * hp)}`)}.` }), [Object.assign({ lab:`The height for the ${cmL(p)} side` }, O(hp, hq, `The ${cmL(hq)} line meets the ${cmL(q)} side at a right angle.`)), Object.assign({ lab:`The height for the ${cmL(q)} side` }, O(hq, hp, `The ${cmL(hp)} line meets the ${cmL(p)} side at a right angle.`))]);
}
/* ---------- a frame that is pushed over, a stack that slides ---------- */
function bhLean(level){
  const fr = half();
  if(level === "sweet"){ const z = pick(WHE.BANK[fr ? "fr" : "pk"]), [w, a] = z, ask = half(.7); return CH(whM(fr ? "fr" : "pk", z, { cat:"bh-lean", key:"lean", start:fr ? "ed" : "sm", stop:fr ? "ed" : "sm", land:fr ? "wy" : "ct", sig:"l" + z.join() + ask, q:fr ? `Four strips make a frame, ${w}\u00a0cm by ${a}\u00a0cm. You push it over, so that it leans. What happens to ${ask ? "the area inside it" : "the distance round it"}?` : `The front of a stack of paper is ${w}\u00a0cm by ${a}\u00a0cm. You slide it, so that it leans. What happens to ${ask ? "the area of the front" : "the distance round the front"}?`, why:() => fr ? ask ? "The strips are as long as they were, but the frame isn’t as high now. So there is less inside it." : "The strips don’t bend or stretch, so it is just as far round as before." : ask ? "Every sheet is still there, and the stack is just as high. So the front covers the same amount." : "The top and the bottom are the same, but the sloping sides are longer than they were." }), fr ? ask ? [["There is less"], ["It stays the same", "The edge stays the same. But look at how high the frame is now."], ["There is more", "Imagine pushing it until it is flat. How much would be inside it then?"]] : [["It stays the same"], ["It is shorter", "The strips haven’t changed. Only the corners have."], ["It is longer", "The strips haven’t changed. Only the corners have."]] : ask ? [["It stays the same"], ["There is less", "No paper has been taken away, and the stack is just as high."], ["There is more", "No paper has been added, and the stack is just as high."]] : [["It is longer"], ["It stays the same", "The area does. But look at the sloping sides now."], ["It is shorter", "A side that leans is longer than one that goes straight up."]]); }
  if(level === "mild"){ const z = pick(WHE.BANK.bo), [w, s] = z, L = [["s", "The same"], ["l", "Less"], ["m", "More"]]; return SORTQ(whM("bo", z, { cat:"bh-lean", key:"leanS", start:fr ? "pf" : "ss", stop:fr ? "gs" : "gs", land:"wy", labs:L, keep:true, sig:"b" + z.join() + fr, q:fr ? `A frame is made of strips, ${w}\u00a0cm by ${s}\u00a0cm. You push it over, so that it leans. What happens to each of these?` : `A stack of paper is ${w}\u00a0cm by ${s}\u00a0cm at the front. You slide it, so that it leans. What happens to each of these?`, nudge:fr ? "The strips don’t bend or stretch." : "No sheets are added or taken away.", why:() => fr ? "The strips don’t change, so the distance round is the same. But it isn’t as high, so there is less area inside." : "It is just as high, so the area is the same. But the sloping sides are longer, so it is further round." }), [["How high it is", fr ? "l" : "s"], ["Its area", fr ? "l" : "s"], ["The distance round it", fr ? "s" : "m"]], L); }
  if(level === "medium"){ const z = pick(WHE.BANK.fr.concat([[12, 7, 5], [10, 6, 3]])), [w, s, h] = z; return FORMQ(whM("fr", z, { cat:"bh-lean", key:"leanN", start:"ed", stop:"ed", land:"ct", sig:"n" + z.join(), q:`A frame is ${w}\u00a0cm by ${s}\u00a0cm. You push it over until it is ${h}\u00a0cm high. How big are these now?`, why:() => `The base is still ${w}\u00a0cm, and the height is ${h}\u00a0cm: ${SUMQ(`${w} × ${h} = ${w * h}`)}. The strips are the same length, so it is still ${SUMQ(`2 × (${w} + ${s}) = ${2 * (w + s)}`)}\u00a0cm round.` }), [rowF("The area inside it", F2(w * h, [[w * s, `That was its area before. It is only ${h}\u00a0cm high now.`], [w * h / 2, "That is a triangle. The frame is a parallelogram."]])), rowF("The distance round it", F1(2 * (w + s), [[2 * (w + h), `The sloping strips are still ${s}\u00a0cm long.`], [w + s, "That is only two of the strips."]], { al:"The distance round it" }))]); }
  const [w, s] = pick([[10, 6], [12, 8], [9, 4], [15, 6], [8, 12]]), k = pick([[2, "half"], [4, "a quarter"]].filter(z => isInt(s / z[0] * 2))), h = s / k[0];
  return NUMQ(whM("ha", [w, s], { cat:"bh-lean", key:"leanH", calc:false, start:"hi", land:k[0] === 2 ? "an" : "hi", stop:"hi", sig:"q" + [w, s, k[0]].join(), q:`A frame is ${w}\u00a0cm by ${s}\u00a0cm, standing on its ${w}\u00a0cm side. You push it over until it has <b>${k[1]}</b> of its area. How high is it then?`, why:() => `The base doesn’t change, so the height has to be ${k[1]} of what it was: ${SUMQ(`${s} ÷ ${k[0]} = ${nLen(h)}`)}.` }), [F1(h, [[w * h, `That is its area now. How high is it, if the base is ${w}\u00a0cm?`], [w * s / k[0], "That is its area now. How high is it?"], [s, "That is how long the sloping strips are."], [w / k[0], "The base doesn’t change. Only the height does."]], { al:"The height" })]);
}
/* ---------- every shape with this area ---------- */
function bhMany(level){
  const A = pick([12, 18, 24, 20]), ok = { 12:[["p", 4, 3], ["p", 6, 2], ["t", 6, 4], ["t", 8, 3], ["t", 3, 8], ["t", 4, 6]], 18:[["p", 6, 3], ["p", 9, 2], ["t", 9, 4], ["t", 6, 6], ["t", 12, 3]], 24:[["p", 6, 4], ["p", 8, 3], ["t", 8, 6], ["t", 12, 4], ["t", 6, 8]], 20:[["p", 5, 4], ["p", 10, 2], ["t", 10, 4], ["t", 8, 5], ["t", 5, 8]] }[A], no = { 12:[["t", 4, 3], ["t", 6, 2], ["p", 6, 4], ["p", 8, 3], ["p", 4, 6]], 18:[["t", 6, 3], ["t", 9, 2], ["p", 9, 4], ["p", 6, 6]], 24:[["t", 6, 4], ["t", 8, 3], ["p", 8, 6], ["p", 12, 4]], 20:[["t", 5, 4], ["p", 10, 4], ["p", 8, 5], ["t", 10, 2]] }[A];
  const n = level === "sweet" ? 2 : pick([2, 3, 3]), G = shuffle(ok.filter(z => z[0] === "p")).slice(0, 1).concat(shuffle(ok.filter(z => z[0] === "t")).slice(0, n - 1)), B = shuffle([pick(no.filter(z => z[0] === "t")), pick(no.filter(z => z[0] === "p"))]).slice(0, 4 - n), dr = (z, u) => { const [t, b, h] = z, lean = level !== "sweet", x = t === "t" ? pick([b * .25, b * .6]) : 1.5, P = t === "t" ? TRI(b, h, x) : PAR(b, h, x); return SM(P, { sd:[cmL(b)].concat(P.slice(1).map(() => null)), ht:[{ i:0, w:cmL(h), t:t === "p" ? clamp((b * .5 - x) / b, .05, .9) : null }], rot:lean ? pick([0, 0, 180, 90]) : 0, aria:`A ${tW(t)} with a base of ${b} cm and a height of ${h} cm` }); };
  const L = shuffle(G.map(z => ({ h:dr(z), ok:true, z })).concat(B.map(z => ({ h:dr(z), ok:false, z, why:z[0] === "t" ? `${SUMQ(`${z[1]} × ${z[2]}`)} is ${z[1] * z[2]}, but a triangle is half of that.` : `That parallelogram is ${SUMQ(`${z[1]} × ${z[2]} = ${z[1] * z[2]}`)}. Only a triangle needs the half.` }))));
  return BDQ(whA(level, "pr", other(WHE.BANK.pr, null), { cat:"bh-many", key:"many", start:"wh", land:"tr", sig:"m" + A + L.map(z => z.z.join("")).join(), q:`Choose <b>every</b> shape with an area of <b>${A}\u00a0cm²</b>.`, why:() => `A parallelogram is base × height, and a triangle is half of that: ${G.map(z => SUMQ(`${sumA(...z)} = ${A}`)).join(", ").replace(/, ([^,]*)$/, " and $1")}.` }), { mode:"many", L, cards:true });
}
/* ---------- drag the top corner ---------- */
function bhDrag(level){
  const past = level === "medium", [b, h] = pick(level === "sweet" ? [[6, 4], [4, 5], [6, 5], [8, 3], [4, 3], [6, 3]] : [[6, 5], [8, 4], [4, 6], [5, 4], [8, 3], [5, 6], [6, 4]]), A = b * h / 2, n = past ? b + 5 : Math.max(9, b + 2), x0 = past ? 1 : 1, m = 7, v0 = [x0 + 1, h === 2 ? 5 : pick([1, 2, 6].filter(y => y !== h && y * b !== A))];
  return DGQ(whA(level, "tp", other(WHE.BANK.tp, [b, h]), { cat:"bh-drag", key:"drag", start:"wh", land:"al", q:past ? `Drag the ring to make a triangle with an area of <b>${A}\u00a0cm²</b>, and with its top corner <b>past the end</b> of the blue base.` : `Drag the ring to make a triangle with an area of <b>${A}\u00a0cm²</b>.`, why:() => `The base is ${b}\u00a0cm. ${SUMQ(`½ × ${b} × ${h} = ${A}`)}, so the top corner has to be ${h} squares up. ${past ? "It can be past the end: the height is still straight up from the line of the base." : "Anywhere along that row works."}` }), { n, m, ax:"xy", lim:[[0, n], [1, m]], v0, base:[[x0, 0], [x0 + b, 0]], mk:v => [[x0, 0], [x0 + b, 0], v], sol:past ? [x0 + b + 2, h] : [x0 + 1, h], words:`A triangle on a grid, with a blue base of ${b} cm`,
    more:v => v[0] > x0 + b || v[0] < x0 ? [[[v[0] > x0 + b ? x0 + b : x0, 0], [v[0], 0], "#94a3b8"], [[v[0], 0], v]] : [[[v[0], 0], v]],
    chk:v => { const a = b * v[1] / 2; if(!near(a, A)) return near(b * v[1], A) ? `Its base × its height is ${A} now, and a triangle is half of that.` : `Now it has an area of ${nLen(a)}\u00a0cm².`; if(past && v[0] <= x0 + b && v[0] >= x0) return { nudge:"The area is right. Now move the top corner past the end of the base." }; return true; } });
}
/* ---------- a triangle and a parallelogram ---------- */
function bhTwice(level){
  if(level === "sweet"){ const [b, h] = pick([[8, 5], [6, 4], [10, 3], [6, 5], [8, 3]]), A = b * h, up = half(); return NUMQ(whA(level, "pr", other(WHE.BANK.pr, null), { cat:"bh-twice", key:"twice", calc:false, start:"ln", land:"tr", sig:"tw" + [b, h, up].join(), q:`This triangle and this parallelogram have the same base and the same height. The ${up ? "triangle" : "parallelogram"} has an area of ${up ? A / 2 : A}\u00a0cm². What is the area of the ${up ? "parallelogram" : "triangle"}?`, pic:`<div class="pairP">${SM(TRI(b, h, b * .3), { W:215, H:170, base:0, ht:[{ i:0 }], aria:"A triangle with a blue base, and its height" })}${SM(PAR(b, h, 1.5), { W:235, H:170, base:0, ht:[{ i:0, t:.25 }], fc:"#ede9fe", aria:"A parallelogram with a blue base that is just as long, and just as high" })}</div>`, why:() => `Two of the triangles fit together to make the parallelogram, so it is twice as big: ${up ? SUMQ(`2 × ${A / 2} = ${A}`) : SUMQ(`${A} ÷ 2 = ${A / 2}`)}.` }), [F2(up ? A : A / 2, [[up ? A / 2 : A, "They have the same base and height, but not the same area. How many of the triangles make the parallelogram?"], [up ? A / 4 : 2 * A, "That is the wrong way round. Which one is bigger?"]])]); }
  const [b, h] = pick([[8, 5], [6, 4], [10, 3], [5, 4], [12, 4.5], [7, 6], [9, 2.5]]), A = r6(b * h), k = pick(["h", "b"]);
  return NUMQ(whM("tb", [b, h], { cat:"bh-twice", key:"same", calc:false, start:"ar", land:k === "h" ? "hi" : "ba", stop:"ar", sig:"tb" + [b, h, k].join(), q:`A parallelogram has a base of ${cmL(b)} and a height of ${cmL(h)}. A triangle has the <b>same area</b>, and the same ${k === "h" ? "base" : "height"}. ${k === "h" ? "How high is the triangle?" : "How long is its base?"}`, why:() => `A triangle needs the half, so it has to be twice as ${k === "h" ? "high" : "long"}: ${SUMQ(k === "h" ? `½ × ${nLen(b)} × ${nLen(2 * h)}` : `½ × ${nLen(2 * b)} × ${nLen(h)}`)} is ${nLen(A)}, and so is ${SUMQ(`${nLen(b)} × ${nLen(h)}`)}.` }), [F1(k === "h" ? 2 * h : 2 * b, [[k === "h" ? h : b, "Then the triangle would have only half of the area."], [k === "h" ? h / 2 : b / 2, `That makes the triangle even smaller. It needs to be bigger.`], [A, "That is the area. How long is the length?"]], { al:k === "h" ? "The height" : "The base" })]);
}
/* ---------- backwards ---------- */
function bhBack(level){
  const tri = level === "spicy" && half(.6);
  if(!tri){ const z = pick(WHE.BANK.bk.concat([[20, 16, 12], [15, 10, 6], [18, 12, 10]])), [p, q, hp] = z, hq = r6(p * hp / q), P = PRS(p, q, hp), t1 = tIn(P, 1); return NUMQ(whA(level, "bk", other(WHE.BANK.bk, z), { cat:"bh-back", key:"back", calc:true, keys:`${p}*${nLen(hp)}/${q}=`, start:"ar", land:"hq", sig:"bk" + z.join(), q:"What is the missing height of this parallelogram?", pic:SHP(P, { H:260, rot:[0, 180, 0], sd:[cmL(p), cmL(q), null, null], ht:[{ i:0, w:cmL(hp), t:clamp((tIn(P, 0) == null ? .3 : tIn(P, 0)) - .1, .04, .9) }, { i:1, w:"?", t:t1 == null ? .5 : t1, c:"#6d28d9", k0:.3 }], aria:`A parallelogram with sides of ${p} cm and ${q} cm. The height for the ${p} cm side is ${hp} cm. The height for the ${q} cm side is missing` }), why:() => `The area is ${SUMQ(`${p} × ${nLen(hp)} = ${r6(p * hp)}`)}, whichever side is the base. ${SUMQ(`${r6(p * hp)} ÷ ${q} = ${nLen(hq)}`)}.` }), [F1(hq, [[hp, `That is the height for the ${cmL(p)} side. This one goes with the ${cmL(q)} side.`], [r6(p * hp), `That is the area. Now divide by ${q}.`], [p, "That is a side. The missing line is shorter than a side that leans."], [r6(q * hp / p), `The height goes with the ${cmL(q)} side: divide the area by ${q}.`], [r6(2 * hq), "A parallelogram doesn’t need the half."], [r6(hq / 2), "A parallelogram doesn’t need the half."]], { al:"The missing height" })]); }
  const z = pick(WHE.BANK.bt.concat([[18, 12, 8], [16, 10, 5]])), [a, b, ha] = z, hb = r6(a * ha / b), P = [[0, 0], [a, 0], [a - Math.sqrt(Math.max(0, b * b - ha * ha)), ha]], A = r6(a * ha / 2), rot = pick([0, 180, 0]);
  return NUMQ(whA(level, "bt", other(WHE.BANK.bt, z), { cat:"bh-back", key:"backt", calc:true, keys:`${a}*${ha}/${b}=`, start:"ar", land:"hb", sig:"bt" + z.join(), q:"Two of the heights of this triangle are drawn. What is the missing one?", pic:SHP(P, { H:270, rot, sd:[cmL(a), cmL(b), null], ht:[{ i:0, w:cmL(ha) }, { i:1, w:"?", c:"#6d28d9", k0:.3 }], aria:`A triangle with sides of ${a} cm and ${b} cm. The height for the ${a} cm side is ${ha} cm. The height for the ${b} cm side is missing` }), why:() => `The area is ${SUMQ(`½ × ${a} × ${ha} = ${nLen(A)}`)}, and it is also ${SUMQ(`½ × ${b} × ?`)}. So ${SUMQ(`${a} × ${ha} = ${b} × ?`)}, and the height is ${cmL(hb)}.` }), [F1(hb, [[ha, `That is the height for the ${cmL(a)} side.`], [A, "That is the area."], [r6(A / b), `Both of them need the half: ${SUMQ(`½ × ${b} × ? = ${nLen(A)}`)}.`], [a, "That is one of the sides."], [r6(b * ha / a), `The height goes with the ${cmL(b)} side, and that side is shorter. So its height is longer than ${cmL(ha)}.`]], { al:"The missing height" })]);
}
/* ---------- the area and one length ---------- */
function bhMiss(level){
  const t = pick(["t", "p"]), wh = pick(["h", "b"]), [b, h] = until(() => [rnd(4, 15), rnd(3, 12)], z => z[0] !== z[1] && (t === "p" || z[0] * z[1] % 2 === 0) && z[0] * z[1] > 23), A = aW(t, b, h), g = wh === "h" ? b : h, a = wh === "h" ? h : b, wd = wh === "h" ? "height" : "base", wg = wh === "h" ? "base" : "height";
  return NUMQ(whA(level, "tp", other(WHE.BANK.tp, [b, h]), { cat:"bh-miss", key:"miss" + t, calc:false, start:"hi", land:"hi", sig:"ms" + [t, b, h, wh].join(), q:`A ${tW(t)} has an area of ${A}\u00a0cm², and a ${wg} of ${g}\u00a0cm. What is its ${wd}?`, why:() => t === "t" ? `${SUMQ(`½ × ${g} × ? = ${A}`)}, so ${SUMQ(`${g} × ? = ${2 * A}`)}. It is ${SUMQ(`${2 * A} ÷ ${g} = ${a}`)}.` : `${SUMQ(`${g} × ? = ${A}`)}, so it is ${SUMQ(`${A} ÷ ${g} = ${a}`)}.` }), [F1(a, t === "t" ? [[A / g, `${SUMQ(`${g} × ${nLen(A / g)}`)} is ${A}, but a triangle is only half of that.`], [A / g / 2, "Double the area first, then divide."], [A - g, "Undo the × with a ÷."]] : [[2 * A / g, "Only a triangle needs the half."], [A / g / 2, "Only a triangle needs the half."], [A - g, "Undo the × with a ÷."]], { al:`The ${wd}` })]);
}
/* ---------- three sides, three heights ---------- */
function bhThree(level){
  if(level === "medium"){ const S = pick([[12, 10, 9], [25, 20, 15], [15, 12, 9], [10, 8, 6], [16, 10, 14], [9, 7, 5], [14, 13, 15]]), P = TR3(S), hi = pick([true, false]), srt = [0, 1, 2].sort((a, b) => S[a] - S[b]), ok = hi ? srt[0] : srt[2], A = r6(arQ(P)); return MC(whA(level, "th", other(WHE.BANK.thm, S), { cat:"bh-three", key:"three", start:"t1", land:"pt", keep:true, right:[0, 1, 2].indexOf(ok), sig:"3" + S.join() + hi, q:`Each side of this triangle can be the base. Which side has the <b>${hi ? "longest" : "shortest"}</b> height?`, pic:SHP(P, { rot:[0, 180, 90, -40], sd:S.map(cmL), aria:`A triangle with sides of ${S.join(", ")} cm` }), opts:S.map(s => `The ${cmL(s)} side`).concat(["All three heights are the same"]), whys:[0, 1, 2].map(i => i === ok ? null : `½ × that side × its height is always the same area. So which side needs the ${hi ? "longest" : "shortest"} height?`).concat(["The area is the same, but the sides aren’t. So the heights can’t all be the same."]), why:() => `The area is the same whichever side is the base. A ${hi ? "shorter" : "longer"} base needs a ${hi ? "longer" : "shorter"} height, so it is the ${cmL(S[ok])} side.` })); }
  const S = pick([[25, 20, 15], [15, 12, 9], [10, 8, 6], [50, 40, 30], [20, 16, 12]]), P = TR3(S), H = [0, 1, 2].map(i => r6(htQ(P, i))), A = r6(arQ(P));
  return FORMQ(whA(level, "th", other(WHE.BANK.ths, S), { cat:"bh-three", key:"threeN", calc:true, start:"t1", land:"pt", sig:"3n" + S.join(), q:`A triangle has sides of ${cmL(S[0])}, ${cmL(S[1])} and ${cmL(S[2])}. The height for the ${cmL(S[0])} side is ${cmL(H[0])}. What are the other two heights?`, pic:SHP(P, { sd:S.map(cmL), ht:[{ i:0, w:cmL(H[0]) }], aria:`A triangle with sides of ${S.join(", ")} cm, and a height of ${nLen(H[0])} cm for the ${S[0]} cm side` }), why:() => `The area is ${SUMQ(`½ × ${S[0]} × ${nLen(H[0])} = ${nLen(A)}`)}. Then ${SUMQ(`½ × ${S[1]} × ${nLen(H[1])}`)} and ${SUMQ(`½ × ${S[2]} × ${nLen(H[2])}`)} are ${nLen(A)} too. This triangle has a right angle, so two of its sides are heights for each other.` }), [1, 2].map(i => rowF(`The height for the ${cmL(S[i])} side`, F1(H[i], [[H[0], `That goes with the ${cmL(S[0])} side.`], [r6(A / S[i]), "Both of them need the half."], [r6(H[i] * 2), "That is twice too long. Work out the area first."]], { al:`The height for the ${S[i]} cm side` }))));
}
/* ---------- twice as long, twice as high ---------- */
function bhDouble(level){
  const t = pick(["t", "p"]), K = level === "medium" ? [["You double the base. The height stays the same.", 2], ["You double the base, and you double the height.", 4], ["You double the base, and you halve the height.", 1], ["You halve the height. The base stays the same.", .5]] : [["You make the base 3 times as long, and the height twice as long.", 6], ["You make the base 4 times as long, and you halve the height.", 2], ["You make both of them 3 times as long.", 9], ["You make the base 3 times as long, and the height a third as long.", 1], ["You halve the base, and you halve the height.", .25]], [w, k] = pick(K), say = { .25:"It is a quarter as big", .5:"It is half as big", 1:"It stays the same", 2:"It is twice as big", 4:"It is 4 times as big", 6:"It is 6 times as big", 9:"It is 9 times as big", 5:"It is 5 times as big", 3:"It is 3 times as big", 8:"It is 8 times as big" }, bad = { 2:[4, 1], 4:[2, 8], 1:[2, 4], .5:[.25, 1], 6:[5, 3], 9:[3, 6], .25:[.5, 1] }[k];
  return CH(whA(level, "db", other(WHE.BANK.db.filter(z => z[0] === t), null), { cat:"bh-double", key:"double", start:"db", land:"on", sig:"db" + t + w, q:`You have a ${tW(t)}. ${w} What happens to its area?`, why:() => `Multiply what you did to the base by what you did to the height: ${SUMQ({ 2:level === "medium" ? "2 × 1 = 2" : "4 × ½ = 2", 4:"2 × 2 = 4", 1:level === "medium" ? "2 × ½ = 1" : "3 × ⅓ = 1", .5:"1 × ½ = ½", 6:"3 × 2 = 6", 9:"3 × 3 = 9", .25:"½ × ½ = ¼" }[k])}. ${say[k]}${k === 1 ? "" : " as before"}.` }), [[say[k]], [say[bad[0]], "Try it with a base of 4 and a height of 6. What is the area before, and after?"], [say[bad[1]], "Try it with a base of 4 and a height of 6. What is the area before, and after?"]]);
}
/* ---------- a path across a lawn ---------- */
function bhPath(level){
  const z = pick(WHE.BANK.pa.concat([[8, 15, 3.4], [24, 7, 5], [12, 16, 4]]).filter(q => isInt(r6(Math.hypot(q[0], q[1]))) && isInt(r6(q[2] * q[0] / Math.hypot(q[0], q[1]) * 10)))), [W, off, al] = z, e = r6(Math.hypot(W, off)), A = r6(al * W), w = r6(A / e), P = PAR(al, W, off * .999999), wd = half(.6), m = 1.5;
  return NUMQ(whA(level, "pa", other(WHE.BANK.pa, z), { cat:"bh-path", key:"path" + wd, calc:true, keys:wd ? `${nLen(al)}*${W}/${nLen(e)}=` : `${nLen(al)}*${W}=`, start:"wh", land:wd ? "wi" : "ar", sig:"pa" + z.join() + wd, q:wd ? `A path crosses a lawn. What is the shortest distance across the path, from one edge to the other?` : "A path crosses a lawn. What is the area of the path?", pic:SHP(P, { H:270, W:420, fc:"#fef3c7", inc:[[-m, 0], [al + off + m, W]], sd:[`${nLen(al)}\u00a0m`, `${nLen(e)}\u00a0m`, null, null], ln:[{ p:[-m * .5, 0], q:[-m * .5, W], w:`${W}\u00a0m`, d:"", sw:1.8, c:"#475569" }], more:(M, S) => { const a = M([-m, 0]), b = M([al + off + m, 0]), c = M([-m, W]), d = M([al + off + m, W]); return `<path d="M${a.map(pxQ).join(" ")}L${b.map(pxQ).join(" ")}M${c.map(pxQ).join(" ")}L${d.map(pxQ).join(" ")}" stroke="#15803d" stroke-width="3" fill="none"/>`; }, aria:`A path that crosses a lawn at an angle. The lawn is ${W} m wide. The path is ${nLen(al)} m along the edge of the lawn, and ${nLen(e)} m along its own edge` }), why:() => `The path is a parallelogram, ${nLen(al)}\u00a0m along the lawn and ${W}\u00a0m across it: ${SUMQ(`${nLen(al)} × ${W} = ${nLen(A)}`)}\u00a0m².${wd ? ` Its other side is ${nLen(e)}\u00a0m, so ${SUMQ(`${nLen(e)} × ? = ${nLen(A)}`)}, and it is ${nLen(w)}\u00a0m across.` : ""}` }), [wd ? F1(w, [[al, `That is along the edge of the lawn. Straight across the path is shorter.`], [A, "That is the area of the path, in square metres."], [W, "That is how wide the lawn is."], [r6(al * e / W), `Find the area first. Then divide by ${nLen(e)}, the edge of the path.`]], { unit:"m", al:"How far across the path" }) : F2(A, [[r6(al * e), `The ${nLen(e)}\u00a0m edge leans. How far is it straight across the lawn?`], [r6(W * e), "Those two don’t go together. Which side of the path is on the edge of the lawn?"], [A / 2, "Only a triangle needs the half."]], { unit:"m²" })]);
}
/* ---------- make one ---------- */
function bhMake(level){
  const A = pick([18, 24, 30, 20, 36]), k = pick(["tall", "same"]), t = pick(["t", "p"]), sol = t === "t" ? { 18:[4, 9], 24:[6, 8], 30:[5, 12], 20:[5, 8], 36:[8, 9] }[A] : { 18:[3, 6], 24:[4, 6], 30:[5, 6], 20:[4, 5], 36:[4, 9] }[A];
  return MAKEQ(whA(level, "tb", other(WHE.BANK.tb, null), { cat:"bh-make", key:"make", start:"ar", land:"wy", sig:"mk" + A + t + k, q:k === "tall" ? `A ${tW(t)} has an area of <b>${A}\u00a0cm²</b>, and its height is <b>longer</b> than its base. Give a base and a height that work.` : `A ${tW(t)} has an area of <b>${A}\u00a0cm²</b>. Its base and its height are both whole numbers, and <b>neither of them is 1 or 2</b>. Give a base and a height that work.`, why:() => `There are many answers. One is a base of ${sol[0]}\u00a0cm and a height of ${sol[1]}\u00a0cm: ${SUMQ(`${sumA(t, sol[0], sol[1])} = ${A}`)}.` }), [Fr_(sol[0], [], { al:"The base", unit:"cm" }), Fr_(sol[1], [], { al:"The height", unit:"cm" })], "Base @0@|Height @1@", ([b, h]) => { if(b <= 0 || h <= 0) return "A length has to be more than 0."; const a = aW(t, b, h); if(!near(a, A)) return near(b * h, 2 * A) && t === "p" ? `${SUMQ(`${nLen(b)} × ${nLen(h)}`)} is ${nLen(b * h)}. Only a triangle needs the half.` : near(b * h, A) && t === "t" ? `${SUMQ(`${nLen(b)} × ${nLen(h)}`)} is ${A}, but a triangle is half of that.` : `That has an area of ${nLen(a)}\u00a0cm².`; if(k === "tall" && h <= b) return { nudge:"The area is right. But the height has to be longer than the base." }; if(k === "same" && !(isInt(b) && isInt(h))) return { nudge:"The area is right. Now find two whole numbers." }; if(k === "same" && Math.min(b, h) < 3) return { nudge:"The area is right. Now find a pair without a 1 or a 2." }; return true; }, sol);
}
/* ---------- always, sometimes or never? ---------- */
const BHASN = [
  ["You can use any side of a triangle as the base.", "a", "Every side has a height that goes with it."],
  ["A parallelogram has twice the area of a triangle with the same base and the same height.", "a", "Two copies of the triangle make the parallelogram."],
  ["When one side of a triangle is longer than another one, its height is shorter.", "a", "½ × side × height is the same area each time, so a longer side needs a shorter height."],
  ["The height of a triangle is inside the triangle.", "s", "If the top corner is past the end of the base, the height is outside."],
  ["The height of a triangle is one of its sides.", "s", "Only when the triangle has a right angle."],
  ["Two triangles with the same area have the same base.", "s", "They can, but a base of 6 and a height of 4 has the same area as a base of 8 and a height of 3."],
  ["When two parallelograms have the same sides, they have the same area.", "s", "Only if they lean by the same amount. Push a frame over, and its sides don’t change, but its area does."],
  ["The height of a parallelogram is longer than its sloping side.", "n", "Straight across is the shortest way, so the height is never longer than the sloping side."],
  ["You halve the base and halve the height of a triangle, and its area stays the same.", "n", "½ × ½ is ¼, so only a quarter of the area is left."],
  ["When you push a rectangular frame over, there is more area inside it.", "n", "It isn’t as high any more, so there is less inside it."] ];
const bhAsn = () => asnQ({ cat:"bh-asn", key:"asn", q:"Is each one always true, sometimes true or never true?" }, BHASN, 4);
/* ---------- what went wrong? ---------- */
const parPic = (b, h, x, o) => { const c = r6(Math.hypot(x, h)); return SHP(PAR(b, h, x), Object.assign({ H:220, sd:[cmL(b), null, null, cmL(c)], ht:[{ i:0, w:cmL(h), t:clamp((b * .5 - x) / b, .06, .9) }], aria:`A parallelogram with a base of ${b} cm, a height of ${h} cm and a sloping side of ${nLen(c)} cm` }, o || {})); };
const BHM = {
  half:() => { const [b, h] = pick([[8, 5], [6, 7], [10, 4], [9, 6]]); return { pic:triP(b, h, 2), q:`“The area is ${SUMQ(`${b} × ${h} = ${b * h}`)}\u00a0cm².”`, w:`${SUMQ(`${b} × ${h}`)} is a parallelogram. The triangle is half of it: ${SUMQ(`½ × ${b} × ${h} = ${b * h / 2}`)}.`, L:[["That is twice as big as the triangle"], ["They should have added the lengths", "Adding gives a length, not an area."], ["They used the wrong side as the base", `${cmL(h)} is the height for that side, so those two do go together.`]], o:whA("sweet", "pr", other(WHE.BANK.pr, null), { start:"tr", land:"tr" }) }; },
  lean:() => { const [b, h, x] = pick([[8, 4, 3], [10, 3, 4], [12, 8, 6], [7, 4, 3]]), c = r6(Math.hypot(x, h)); return { pic:parPic(b, h, x), q:`“The area is ${SUMQ(`${b} × ${c} = ${b * c}`)}\u00a0cm².”`, w:`The ${cmL(c)} side leans, so the parallelogram is only ${cmL(h)} high. Its area is ${SUMQ(`${b} × ${h} = ${b * h}`)}\u00a0cm².`, L:[["The height isn’t the side that leans"], ["They should have halved it", "Only a triangle needs the half."], ["They should have multiplied all three lengths", "An area needs only two lengths, at a right angle to each other."]], o:whA("sweet", "nd", other(WHE.BANK.nd.filter(z => z[0] === "p"), ["p", b, h, x]), { start:"wh", land:"ar" }) }; },
  bott:() => { const S = pick([[15, 12, 9], [10, 8, 6], [25, 20, 15]]); return { pic:SHP(TR3(S), { rot:[90, 160], base:0, W:310, H:210, sd:S.map(cmL), aria:`A triangle with sides of ${S.join(", ")} cm. It is turned, and one side is blue` }), q:"“The blue side can’t be the base, because it isn’t at the bottom.”", ask:" That isn’t right. What would you say?", w:"Turn the page, and the blue side is at the bottom. The triangle hasn’t changed.", L:[["Turn the page, and it is"], ["That is right for triangles, but not for parallelograms", "It isn’t right for either of them. Any side can be the base."], ["Only the longest side can be the base", "Any side can be. Each one has its own height."]], o:whA("mild", "th", other(WHE.BANK.thm, S), { start:"t1", land:"pt" }) }; },
  same:() => { const [p, q, hp] = pick(WHE.BANK.an); return { pic:SHP(PRS(p, q, hp), { sd:[cmL(p), cmL(q), null, null], ht:[{ i:0, w:cmL(hp), t:.1 }], H:240, aria:`A parallelogram with sides of ${p} cm and ${q} cm, and a height of ${hp} cm for the ${p} cm side` }), q:`“I used the ${cmL(q)} side as the base, so the area is ${SUMQ(`${q} × ${hp}`)}.”`, w:`${cmL(hp)} is the height for the ${cmL(p)} side. The ${cmL(q)} side has another one.`, L:[[`${cmL(hp)} doesn’t go with that side`], [`The ${cmL(q)} side can’t be the base`, "Any side can be the base, but it needs its own height."], ["They forgot to halve it", "Only a triangle needs the half."]], o:whA("mild", "an", other(WHE.BANK.an, [p, q, hp]), { start:"b1", land:"wy" }) }; },
  edge:() => { const [w, s, h] = pick(WHE.BANK.fr); return { q:`“I pushed a ${w} by ${s} frame over. It is still ${2 * (w + s)}\u00a0cm round, so it still has the same area.”`, w:"Two shapes can be just as far round, and have different areas. The frame isn’t as high now, so there is less inside it.", L:[["The distance round doesn’t tell you the area"], [`It isn’t ${2 * (w + s)}\u00a0cm round any more`, "The strips are still the same length, so it is."], ["The area got bigger", "It isn’t as high now, so there is less inside it."]], o:whA("mild", "fr", other(WHE.BANK.fr, [w, s, h]), { start:"ed", land:"wy" }) }; },
  out:() => { const [b, h, x] = pick([[6, 4, 9], [5, 6, 13], [4, 3, 8]]); return { pic:triP(b, h, x, { base:0 }), q:"“You can’t find its area, because the height isn’t inside the triangle.”", ask:" That isn’t right. What would you say?", w:`The height says how far the top corner is from the line of the base. ${SUMQ(`½ × ${b} × ${h} = ${b * h / 2}`)}.`, L:[["The height can be outside"], ["Use the sloping side", "The sloping side isn’t at a right angle to the base."], ["Make the base longer, up to the height", `That would be another triangle. The base is still ${cmL(b)}.`]], o:whA("medium", "ou", other(WHE.BANK.ou.filter(z => z[0] === "t"), ["t", b, h, x]), { start:"sq", land:"ar" }) }; },
  back:() => { const [A, b] = pick([[24, 8], [30, 10], [18, 6], [20, 5]]); return { q:`“A triangle has an area of ${A}\u00a0cm² and a base of ${b}\u00a0cm. So its height is ${SUMQ(`${A} ÷ ${b} = ${A / b}`)}\u00a0cm.”`, w:`${SUMQ(`½ × ${b} × ${A / b}`)} is only ${A / 2}. Double the area first: ${SUMQ(`${2 * A} ÷ ${b} = ${2 * A / b}`)}.`, L:[["They forgot that a triangle is half of base × height"], [`They should have multiplied by ${b}`, "Then the height would be much too long. Check it with ½ × base × height."], [`They should have taken away ${b}`, "Undo the × with a ÷."]], o:whA("medium", "tp", other(WHE.BANK.tp, null), { start:"hi", land:"hi" }) }; },
};
const bhMis = misQ("bh-mis", BHM, { sweet:["half", "lean"], mild:["bott", "same", "edge", "lean"], medium:["out", "back", "same", "edge"], spicy:["out", "back"] });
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
     UNITS AND HEIGHTS (tools/area-4-quiz/ws/uah.js): the sections and
     their questions. Units of area (A to I): fill a big square, draw an
     area on centimetre squares, the same or different, change the sides
     first, change the unit, a unit with a reason, about how big, compare,
     jobs. Heights (J to Q): draw a height with a real set square, which
     line, which lengths, any side as the base, a frame and a stack, triangles on
     a grid, backwards, twice as big. U is a page to cut out and fold.
     B, J, M, O and U are drawn at their TRUE SIZE (TS: 1 cm is 10 mm on
     the paper), so that a ruler and a set square work. Everything else
     follows the page's spacing. Pictures are in black: the base is thick,
     a height is dashed.
     ===================================================================== */
  /* ---------- A: how many small squares fill a big one? ---------- */
  function wFillU(level, i, o, used){
    const li = li_(level); uq(used, () => 1, () => "A" + li);
    const C1 = ["1\u00a0cm²", "10\u00a0mm", "1\u00a0mm²", 10], M1 = ["1\u00a0m²", "100\u00a0cm", "1\u00a0cm²", 100], R = [[C1], [C1, M1], [M1, ["1\u00a0hectare", "100\u00a0m", "1\u00a0m²", 100], ["1\u00a0km²", "1000\u00a0m", "1\u00a0ha", 10]], [["3\u00a0cm by 3\u00a0cm", "30\u00a0mm", "1\u00a0mm²", 30], ["half a metre by half a metre", "50\u00a0cm", "1\u00a0cm²", 50], ["200\u00a0m by 200\u00a0m", "200\u00a0m", "1\u00a0m²", 200], ["500\u00a0m by 500\u00a0m", "500\u00a0m", "1\u00a0ha", 5]]][li];
    const g10 = (mm, n, sc) => { const s = mm / .172, W = s + 4; let d = ""; for(let k = 0; k <= n; k++) d += `M${f1n(2 + k * s / n)} 2V${f1n(2 + s)}M2 ${f1n(2 + k * s / n)}H${f1n(2 + s)}`; return `<svg class="pcPic inkI" viewBox="0 0 ${f1n(W)} ${f1n(W)}" role="img" aria-label="${sc}"><path d="${d}" stroke="${INKX}" stroke-width="${mm < 12 ? .8 : 1.1}" fill="none"/><rect x="2" y="2" width="${f1n(s)}" height="${f1n(s)}" fill="none" stroke="${INKX}" stroke-width="2.4"/></svg>`; };
    const fig = li > 1 ? "" : () => `<div class="fil2"><span>${mmW(g10(10, 10, "One square centimetre at its true size, cut into square millimetres"), .172)}<i>1\u00a0cm² at its true size</i></span><span>${mmW(g10(48, 10, "The same square, made bigger"), .172)}<i>The same square, made bigger</i></span></div>`;
    return PRQ("fl" + li + i, { full:true, cc:"wsWide wsFil", ask:li < 2 ? "Each big square is full of small squares. How many are there?" : li < 3 ? "How many small squares fill each big one?" : "How many small squares fill each of these?", fig, figKey:fig, steps:(L, key) => TA(["Big square", "Each side", "Small square", "Along the bottom", "Rows", "Altogether"], R.map(([w, s, u, n]) => [w, L === 0 || li === 3 ? s : { a:s }, u, { a:nU(n) }, { a:nU(n) }, { a:`${nU(n * n)}\u00a0${u.split("\u00a0")[1]}` }]), key, "filT"), why:"The number along the bottom is only one row. Multiply it by the number of rows." });
  }
  /* ---------- B: draw it on centimetre squares, at its true size ---------- */
  function wDrawU(level, i, o, used){
    const li = li_(level), G = (n, m, ask, sol, why, st) => { const fig = () => TS(gridC(n, m)), figKey = () => TS(gridC(n, m, sol)); return PRQ("dr" + ask, { cc:"wsTrue", ask, fig, figKey, steps:(L, key) => (st ? st(key) : "") || NIL, why }); };
    if(li === 0){ const n = uq(used, () => pick([6, 8, 5, 7, 4]), z => "B" + z); return G(7, 6, `Each square is 1\u00a0cm². Draw two shapes with an area of ${n}\u00a0cm² that don’t look the same.`, [KG(n % 2 ? bxQ(0, 0, n, 1) : bxQ(0, 0, n / 2, 2)), KG([[0, 3], [n - 1, 3], [n - 1, 4], [1, 4], [1, 5], [0, 5]])], `One way is shown. Count the squares: any shape made of ${n} squares is right.`); }
    if(li === 1){ const n = uq(used, () => pick([3, 2, 4]), z => "B" + z); return G(7, 6, `Draw a square with sides of ${n}\u00a0cm. Beside it, draw a shape with an area of ${n}\u00a0cm². Why aren’t they the same size?`, [KG(bxQ(0, 0, n, n)), KG(n === 4 ? bxQ(5, 0, 1, 4) : bxQ(n + 1, 0, n === 3 ? 3 : 2, 1))], `Sides of ${n}\u00a0cm make ${n} rows of ${n}, and that is ${n * n}\u00a0cm². An area of ${n}\u00a0cm² is only ${n} squares.`, key => key ? "" : wls(1)); }
    if(li === 2){ const [A, w, h] = uq(used, () => pick([[600, 3, 2], [800, 4, 2], [1200, 4, 3], [1500, 5, 3], [900, 3, 3], [1000, 5, 2]]), z => "B" + z[0]); return G(7, 6, `Draw a rectangle with an area of ${nU(A)}\u00a0mm². Write its area in cm² inside it.`, [KG(bxQ(0, 0, w, h))], `${nU(A)}\u00a0mm² is ${A / 100}\u00a0cm², because 100\u00a0mm² make 1\u00a0cm². One way is ${w}\u00a0cm by ${h}\u00a0cm.`); }
    const [A, w, h] = uq(used, () => pick([[750, 3, 2.5], [450, 3, 1.5], [1050, 3, 3.5], [350, 3.5, 1], [250, 2.5, 1], [1350, 4.5, 3]]), z => "B" + z[0]); return G(7, 6, `Draw a rectangle with an area of ${nU(A)}\u00a0mm² that isn’t 1\u00a0cm or 10\u00a0cm wide. Write its sides in millimetres.`.replace(" that isn’t 1\u00a0cm or 10\u00a0cm wide", h === 1 ? "" : " that isn’t 1\u00a0cm wide"), [KG(bxQ(0, 0, w, h))], `${nU(A)}\u00a0mm² is ${nU(A / 100)}\u00a0cm². One way is ${w * 10}\u00a0mm by ${h * 10}\u00a0mm: ${SUM_(`${w * 10} × ${h * 10} = ${nU(A)}`)}.`);
  }
  /* ---------- C: the same area, or not? ---------- */
  function wSameU(level, i, o, used){
    const li = li_(level), P = [[["cm", "mm", [1, 2, 3, 5, 6, 8]]], [["cm", "mm", [4, 7, 9]], ["m", "cm", [1, 2, 3, 5]]], [["m", "cm", [.5, 1.5, 2, .2]], ["ha", "m", [1, 3, 2]], ["cm", "mm", [2.5, 12]]], [["ha", "m", [.5, .06, 2.5]], ["km", "ha", [1, 3, .5]], ["m", "cm", [.35, 1.2]]]][li], R = uq(used, () => { const Z = shuffle(P.flatMap(([U, u, L]) => L.map(v => [v, U, u]))).slice(0, 5), k = shuffle(["s", "s", "d", "d", pick(["s", "d"])]); return Z.map((z, j) => z.concat(k[j])); }, z => "C" + JSON.stringify(z));
    const bad = ([v, U, u]) => r6(v * nAl(U, u) * (li && nAl(U, u) === 100 && half() ? 10 : 1)), T = R.map(z => z[3] === "s" ? [`${uV(z[0], z[1])} and ${uV(cvA(z[0], z[1], z[2]), z[2])}`, "same", ""] : [`${uV(z[0], z[1])} and ${uV(bad(z), z[2])}`, "not the same", uV(cvA(z[0], z[1], z[2]), z[2])]);
    return PRQ("sm" + JSON.stringify(T), { full:true, cc:"wsWide", ask:"Are they the same size? Tick a box. If they aren’t, change the second one so that they are.", steps:(L, key) => TA(["", "The same", "Not the same", "Change it to"], T.map(t => [t[0], { a:t[1] === "same" ? "✓" : "" }, { a:t[1] === "same" ? "" : "✓" }, t[2] ? { a:t[2] } : { a:"–" }]), key, "samT"), why:li < 2 ? `${facW("cm", "mm")}${li ? `. ${facW("m", "cm")}` : ""}.` : `Each time, ask how many squares fit along the bottom, and how many rows there are.` });
  }
  /* ---------- D: change the sides first ---------- */
  const wSidesU = oneA({ sweet:[unSides], mild:[unSides], medium:[unSides], spicy:[asR(unTwo, "medium"), unTwo] }, "D", (it, level) => it.key === "two" ? { steps:(L, key) => (key ? "" : wls(2)) + ANS("Area:", key ? XU(it.steps[0].why()).replace(/^.*It is /, "").replace(/\.$/, "") : "", key), why:"Put both sides in the same unit first. Any of these is right." } : level === "medium" ? { full:true } : { full:true });
  /* ---------- E: change the unit ---------- */
  function wChangeU(level, i, o, used){
    const li = li_(level), P = [[["cm", "mm", [2, 4, 7, 9, 12, 15, 20], [300, 500, 800, 1000, 1200, 2500]]], [["m", "cm", [2, 3, 6, 10], [20000, 50000, 70000, 40000]], ["cm", "mm", [30, 45, 8], [600, 1700]]], [["ha", "m", [2, 5, 12, 1.5], [30000, 80000, 45000]], ["km", "ha", [2, 4, 1.5], [300, 700, 250]], ["m", "cm", [.5, 1.2, 2.5], [6000, 15000, 7500]]], [["ha", "m", [.4, .06, 2.25, .035], [2500, 600, 18500]], ["km", "ha", [.8, 3.2, .05], [35, 145, 8]], ["m", "cm", [.35, .08, 1.05], [450, 90, 3200]], ["km", "m", [.5, .02], [250000, 40000]]]][li];
    const S = uq(used, () => { const L = []; let t = 0; while(L.length < 6 && t++ < 90){ const [U, u, dn, up] = pick(P), d = L.length % 2 ? 0 : 1, v = pick(d ? dn : up), z = d ? [v, U, u] : [v, u, U]; if(!L.some(y => y.join() === z.join() || y[0] === z[0]) && (t > 45 || !used.has("Ev" + z.join()))) L.push(z); } return L.length === 6 ? L : null; }, z => "E" + JSON.stringify(z)); S.forEach(z => used.add("Ev" + z.join()));
    return PRQ("ch" + JSON.stringify(S), { full:true, cc:"wsLong", ask:"Change the unit. Will the number get bigger or smaller?", steps:(L, key) => `<div class="fGrid ind">${S.map(([v, a, b], j) => `<div class="fPart"><span class="dL">${"abcdef"[j]}</span><span class="fQ">${uV(v, a)} =</span>${key ? `<span class="dA">${uV(cvA(v, a, b), b)}</span>` : `<span class="ln sh"></span><span class="wd tl">${sqU(b)}</span>`}</div>`).join("")}</div>`, why:"A smaller square: more of them, so multiply. A bigger square: fewer of them, so divide." });
  }
  /* ---------- F: a unit, and a reason ---------- */
  const wWhyU = oneA({ sweet:[unWhy], mild:[unWhy], medium:[unWhy], spicy:[unWhy] }, "F", (it, level) => { const s = it.steps[0]; return level === "sweet" || level === "mild" ? { full:true, steps:(L, key) => { const r0 = s.rows[0], r1 = s.rows[1], ok = (a, b) => s.chkF([a, b]) === true; return `<div class="ptAns ind"><span class="wt">The unit:</span>${r0.opts.map(z => `<span class="cw${key && r1.opts.some(q => ok(z[0], q[0])) ? " hitC" : ""}">${z[1]}</span>`).join("")}</div>` + `<div class="ind rsnL">${r1.opts.map(q => { const y = r0.opts.filter(z => ok(z[0], q[0])).map(z => z[1]); return `<div class="rsn"><span class="tkB">${key && y.length ? "✓" : ""}</span><span>${q[1]}${key && y.length ? ` <b class="gK">(${y.join(" or ")})</b>` : ""}</span></div>`; }).join("")}</div>`; }, why:"" } : { full:true, ask:it.q.replace(/ Ring a unit, and tick a reason that goes with it\./, " Which unit would you use, and why?"), steps:(L, key) => ANS("The unit:", s.rows[0].opts.filter(z => s.rows[1].opts.some(q => s.chkF([z[0], q[0]]) === true)).map(z => z[1]).join(" or "), key).replace('class="ln sh frLn w"', 'class="ln sh frLn s"') + (key ? `<div class="keyWhy ind">One reason for each unit. ${XU(s.why())}</div>` : `<div class="ind wt0">Because</div>` + wls(2)), why:"" }; });
  /* ---------- G: about how big? · H: compare and order ---------- */
  const wAboutU = oneA({ sweet:[unAbout], mild:[unAbout, unCan], medium:[asR(unCan, "mild"), asR(unAbout, "mild")], spicy:[asR(unCan, "mild")] }, "G"), wCmpU = oneA({ sweet:[unOrd, unMore], mild:[unOrd, asR(unCmp, "medium")], medium:[unCmp, unOrd], spicy:[unCmp, asR(unOrd, "medium")] }, "H", it => it.steps[0].mode === "ord" ? { full:true, steps:(L, key) => { const h = ORDR(it.steps[0], key), j = h.indexOf('<div class="stp ind ordR">'); return key ? h : h.slice(0, j) + wls(L ? 2 : 1) + h.slice(j); } } : {});
  /* ---------- I: units in a job ---------- */
  const JOBS = [
    ["A page of a book has an area of 300\u00a0cm². What is the area of 8 pages?", "2400\u00a0cm²", `${SUM_("8 × 300 = 2400")}.`],
    ["A coin covers about 3\u00a0cm². About how many cm² do 50 coins cover?", "about 150\u00a0cm²", `${SUM_("50 × 3 = 150")}.`],
    ["A square tile has an area of 1\u00a0m². How long is each side, in centimetres?", "100\u00a0cm", "1\u00a0m along each side, and 1\u00a0m is 100\u00a0cm."],
    ["A sticker has an area of 12\u00a0cm². A sheet has 20 stickers. What is the area of all of them, in cm²?", "240\u00a0cm²", `${SUM_("20 × 12 = 240")}.`],
    ["A floor tile is 10\u00a0cm along each side. How many of them cover 1\u00a0m²?", "100 tiles", "10 fit along the bottom, and there are 10 rows."],
    ["One packet of seed covers 5\u00a0m². A garden bed is 4\u00a0m by 5\u00a0m. How many packets do you need?", "4 packets", `The garden bed is ${SUM_("4 × 5 = 20")}\u00a0m², and ${SUM_("20 ÷ 5 = 4")}.`],
    ["A stamp is 30\u00a0mm by 40\u00a0mm. What is its area in mm²? What is it in cm²?", "1200\u00a0mm², or 12\u00a0cm²", `${SUM_("30 × 40 = 1200")}, and 100\u00a0mm² make 1\u00a0cm².`],
    ["A poster is 60\u00a0cm by 90\u00a0cm. Is that more than half of 1\u00a0m²?", "yes: 5400\u00a0cm²", "1\u00a0m² is 10\u202F000\u00a0cm², and half of that is 5000\u00a0cm²."],
    ["A carton of paint covers 12\u00a0m². A wall is 3\u00a0m high and 8\u00a0m long. How many cartons is that?", "2 cartons", `The wall is ${SUM_("3 × 8 = 24")}\u00a0m².`],
    ["A phone screen is 7\u00a0cm by 15\u00a0cm. How many square millimetres is that?", "10\u202F500\u00a0mm²", `${SUM_("70 × 150 = 10\u202F500")}. Or 105\u00a0cm², and each one is 100\u00a0mm².`],
    ["A mat is 200\u00a0cm by 150\u00a0cm. What is its area in m²?", "3\u00a0m²", `Its sides are 2\u00a0m and 1.5\u00a0m: ${SUM_("2 × 1.5 = 3")}.`]];
  const wJobQ = oneA({ sweet:[unPart], mild:[asR(unFit, "medium"), unPart], medium:[unFit, unPart, unUp], spicy:[unJob, unSide, unPlace, unUp] }, "I");
  function wJobU(level, i, o, used){
    const li = li_(level); if(li > 1) return wJobQ(level, i, o, used); if(li === 1 && i % 2) return wJobQ(level, i, o, used);
    const z = uq(used, () => pick(li ? JOBS.slice(5) : JOBS.slice(0, 9)), y => "I" + y[0]); return PRQ("jb" + z[0], { ask:z[0], steps:(L, key) => (key ? "" : wls(2)) + ANS("Answer:", z[1], key), why:z[2] });
  }

  /* ---------- J: draw the height, at its true size ---------- */
  const HTS = [ // [shape, turned]
    [[["t", 6, 3.5, 2], 0], [["t", 7, 3, 5], 0], [["t", 5, 4, 3], 0], [["p", 5, 3, 1.5], 0], [["t", 6.5, 4, 1.5], 0], [["p", 4, 3.5, 2], 0], [["t", 5.5, 4.5, 4], 0], [["p", 4.5, 2.5, 2], 0]],
    [[["t", 6, 3.5, 2], 90], [["t", 5, 4, 3.5], 180], [["t", 6, 3, 4], -60], [["p", 5, 3, 1.5], 90], [["p", 4, 3.5, 1.5], 25], [["t", 5.5, 4, 2], 150], [["t", 6.5, 3, 2.5], -30], [["p", 4.5, 2.5, 1.5], 200]],
    [[["t", 3.5, 3, 5.5], 0], [["t", 3, 4, 5], 0], [["t", 4, 2.5, 6.5], 180], [["t", 3, 3.5, 5], 90], [["p", 2.5, 4, 4], 0], [["t", 4, 3, -1.5], 0], [["t", 3.5, 4, 5], 25], [["p", 3, 3, 3.5], 180]],
    [[[7, 6, 5], 0], [[6, 6, 5], 20], [[7, 6.5, 6], 0], [[6.5, 6, 5.5], 180], [[6, 5.5, 5], 90], [[7, 5.5, 6.5], -20]]];
  const shQ = z => z[0] === "t" ? TRI(z[1], z[2], z[3]) : PAR(z[1], z[2], z[3]);
  function wHeightU(level, i, o, used){
    const li = li_(level), z = uq(used, () => pick(HTS[li]), y => "J" + JSON.stringify(y));
    if(li === 3){ const P = TR3(z[0]), fig = () => TS(SHP(P, { S:SCM, rot:z[1], mx:12, my:12, aria:`A triangle with sides of ${z[0].join(", ")} cm, at its true size` })), figKey = () => TS(SHP(P, { S:SCM, rot:z[1], mx:12, my:12, ht:[0, 1, 2].map(k => ({ i:k })), aria:"The same triangle with its three heights" })); return PRQ("h3" + z[0], { cc:"wsTrue", ask:"Draw all three heights with a set square, one from each corner. What do you notice?", fig, figKey, steps:(L, key) => key ? NIL : wls(2), why:"They all go through one point. In a triangle where every angle is less than a right angle, the point is inside." }); }
    const P = shQ(z[0]), b = z[0][1], h = z[0][2], A = aW(z[0][0], b, h), t = z[0][0], far = t === "t" && (z[0][3] > b || z[0][3] < 0), pic = ht => TS(SHP(P, Object.assign({ S:SCM, rot:z[1], base:0, mx:12, my:12, aria:`A ${tW(t)} with one thick side, at its true size` }, ht ? { ht:[{ i:0, w:cmL(h), t:t === "p" ? clamp((b * .5 - z[0][3]) / b, .1, .9) : null }] } : { inc:[...(far ? [[z[0][3], 0]] : [])] })));
    return PRQ("ht" + JSON.stringify(z), { cc:"wsTrue", ask:li === 0 ? "The thick side is the base. Draw the height with a set square, and measure it." : li === 1 ? "The thick side is the base. Turn the page until it is at the bottom. Draw its height with a set square, and measure it." : t === "t" ? "The thick side is the base. Make it longer with a ruler. Then draw the height, and measure it." : "The thick side is the base. Draw its height with a set square, and measure it.", fig:() => pic(false), figKey:() => pic(true),
      steps:(L, key) => (li ? row(WD0("Base:"), `<span class="nwf">${key ? GU(cmL(b)) : LNF("xs") + '<span class="wd tl">cm</span>'}</span>`, WD0("Height:"), `<span class="nwf">${key ? GU(cmL(h)) : LNF("xs") + '<span class="wd tl">cm</span>'}</span>`) + ANS("Area:", cm2(A), key) : ANS("Height:", cmL(h), key).replace("frLn w", "frLn s")), why:li ? `Your lengths may be 1\u00a0mm out. ${SUM_(sumA(t, b, h))} is ${cm2(A)}.` : "Your length may be 1\u00a0mm out. The height meets the base at a right angle." });
  }
  /* ---------- K: which line? · L: which lengths? ---------- */
  const wLineU = oneA({ sweet:[bhWhich, bhTurn], mild:[bhWhich, bhTurn], medium:[bhPick, asR(bhTurn, "mild")], spicy:[bhPick] }, "K"), wAreaU = oneA({ sweet:[bhArea], mild:[bhArea, bhPick], medium:[bhArea], spicy:[bhArea] }, "L");
  /* ---------- M: any side can be the base ---------- */
  const TRM = [[7.5, 6, 4.5], [6, 5, 5], [7, 6.5, 7.5], [8, 5, 5], [6.5, 7, 7.5], [7.5, 5, 6.5]], TRO = [[8, 5, 4.1], [8.5, 5, 4.5], [7.5, 5, 3.5]];
  function wAnyU(level, i, o, used){
    const li = li_(level), S = uq(used, () => pick(li < 2 ? TRM : li === 2 ? TRO.concat(TRM.slice(2, 4)) : TRO), z => "M" + z), P = TR3(S), H = [0, 1, 2].map(k => htQ(P, k)), A = arQ(P), nm = ["A", "B", "C"], base = { S:SCM, fs:24, sd:nm, mx:32, my:34, aria:`A triangle at its true size. Its sides are named A, B and C` }, hts = [0, 1, 2].map(k => ({ i:k }));
    const fig = () => TS(SHP(P, Object.assign({}, base, li === 0 ? { ht:hts } : { ht:[] }))), figKey = () => TS(SHP(P, Object.assign({}, base, { ht:hts })));
    return PRQ("an" + S, { full:true, cc:"wsWide wsAny", ask:li === 0 ? "Each side has its own height. Measure each side and its height, and work out the area three times." : li < 3 ? "Use each side as the base. Draw its height with a set square, measure both, and work out the area three times." : "Work out the area three times, with a different side as the base each time. Which side would you trust the least? Why?", fig, figKey, steps:(L, key) => TA(["Side", "How long", "Its height", "The area"], nm.map((n, k) => [n, { a:abt(S[k]) + "\u00a0cm" }, { a:abt(H[k]) + "\u00a0cm" }, { a:abt(A) + "\u00a0cm²" }]), key, "anyT") + (li === 3 && !key ? wls(2) : ""), why:`The three areas should be nearly the same, about ${nLen(Math.round(A * 10) / 10)}\u00a0cm². Measuring is never exact.${li === 3 ? " A length that is 1\u00a0mm out matters most when the length is short. Side A has the shortest height, so trust that one the least." : ""}` });
  }
  /* ---------- N: a frame that leans, a stack that slides ---------- */
  const wLeanU = oneA({ sweet:[bhLean], mild:[bhLean], medium:[bhLean, asR(bhLean, "mild")], spicy:[bhLean, asR(bhLean, "medium")] }, "N", it => it.key === "leanS" ? { full:true } : {});
  /* ---------- O: triangles on centimetre squares ---------- */
  function wGridU(level, i, o, used){
    const li = li_(level), n = 7, m = 6; if(li === 3){ const [A, t, p] = uq(used, () => pick([[8, [4, 4], [4, 2]], [6, [4, 3], [3, 2]], [10, [5, 4], [5, 2]], [9, [6, 3], [3, 3]], [7.5, [5, 3], [3, 2.5]]]), z => "O" + z[0]); return PRQ("gr" + A, { cc:"wsTrue", ask:`Draw a triangle and a parallelogram that each have an area of ${cm2(A)}. The parallelogram can’t be a rectangle.`, fig:() => TS(gridC(n, m)), figKey:() => TS(gridC(n, m, [KG([[0, 0], [t[0], 0], [1, t[1]]]), KG([[2.5, 6 - p[1]], [2.5 + p[0], 6 - p[1]], [3.5 + p[0], 6], [3.5, 6]].map(q => [q[0] + (p[0] > 3 ? -1.5 : 0), q[1]]))])), steps:() => NIL, why:`One way is shown: ${SUM_(sumA("t", ...t))} and ${SUM_(sumA("p", ...p))} are both ${nLen(A)}.` }); }
    const [b, h] = uq(used, () => pick(li === 0 ? [[4, 4], [6, 3], [4, 3], [5, 4], [6, 4], [4, 5]] : li === 1 ? [[5, 4], [6, 5], [4, 5], [3, 4], [5, 2], [6, 2]] : [[3, 4], [4, 3], [3, 2], [4, 5], [2, 5], [4, 2]]), z => "O" + z), A = b * h / 2, x0 = li === 2 ? 1 : 0, B = { p:[x0, 0], q:[x0 + b, 0], w:7 }, T = (li === 2 ? [x0 + 1, x0 + b, Math.min(7, x0 + b + 2)] : [x0 + 1, x0, x0 + b - 1]).map(x => KG([[x0, 0], [x0 + b, 0], [x, h]], "none"));
    return PRQ("gt" + [li, b, h], { cc:"wsTrue", ask:`The thick line is the base. Draw three different triangles on it, each with an area of ${cm2(A)}.${li === 1 ? " One of them must have a right angle." : li === 2 ? " In one of them, the height must be outside the triangle." : ""}`, fig:() => TS(gridC(n, m, [B])), figKey:() => TS(gridC(n, m, T.concat(B))), steps:() => NIL, why:`${SUM_(`½ × ${b} × ${h} = ${nLen(A)}`)}, so the top corner is always ${h} squares up. It can be anywhere on that row${li === 1 ? ", and it makes a right angle above either end of the base" : li === 2 ? ", even past the end of the base" : ""}.` });
  }
  /* ---------- P: backwards · Q: twice as big? ---------- */
  const wBackU = oneA({ sweet:[asR(bhMiss, "medium")], mild:[asR(bhMiss, "medium"), asR(bhPair, "mild")], medium:[bhBack, bhMiss, bhThree], spicy:[bhBack, bhThree, bhPath] }, "P"), wTwiceU = oneA({ sweet:[bhTwice, bhMany], mild:[bhMany, asR(bhTwice, "spicy")], medium:[bhDouble, asR(bhMany, "mild")], spicy:[bhDouble, bhTwice] }, "Q", it => it.key === "many" ? { full:true } : {});
  /* ---------- R: spot the mistake · S: make one to fit ---------- */
  const wMisU = oneA({ sweet:[unMis, bhMis], mild:[unMis, bhMis], medium:[unMis, bhMis], spicy:[unMis, bhMis, unAsn, bhAsn] }, "R", { full:true });
  const wMakeU = oneA({ sweet:[bhMake], mild:[bhMake], medium:[bhMake, unMake], spicy:[unMake, bhMake] }, "S", it => { const s = it.steps[0], c = it.eng === "hb"; return { steps:(L, key) => (key ? "" : wls(2)) + (c ? row(WD0("Sides:"), key ? GU(`one way: ${lnU(s.solV[0], s.fields[0].unit)} by ${lnU(s.solV[1], s.fields[0].unit)}`) : `<span class="nwf">${LNF("s")}<span class="wd">by</span>${LNF("s")}</span>`) : row(WD0("Base:"), key ? GU(cmL(s.solV[0])) : LNF("s"), WD0("Height:"), key ? GU(cmL(s.solV[1])) : LNF("s"))), why:XU(s.why()) }; });
  /* ---------- T: fluency ---------- */
  function wFluU(level, i, o, used){
    const li = li_(level), S = uq(used, () => { const L = []; let t = 0; while(L.length < 8 && t++ < 120){ const k = L.length % 2 ? "t" : "p", b = li < 2 ? rnd(3, 12) : r6(rnd(5, 30) / 2), h = rnd(2, li < 2 ? 9 : 14); if(k === "t" && li < 2 && b * h % 2) continue; if(b === h || L.some(y => y[1] === b && y[2] === h)) continue; L.push([k, b, h]); } return L.length === 8 ? L : null; }, z => "T" + JSON.stringify(z));
    return PRQ("fu" + JSON.stringify(S), { full:true, cc:"wsFlu", ask:"What is the area of each shape?", steps:(L, key) => PARTS(S.map(([k, b, h]) => [`${cap(tW(k))}: base ${cmL(b)}, height ${cmL(h)}`, cm2(aW(k, b, h)), "m"]), key, OPTS.density === "roomy"), why:"A parallelogram is base × height. A triangle is half of that." });
  }
  /* ---------- U: a page to cut out and fold ---------- */
  function wFoldU(level, i, o, used){
    uq(used, () => 1, () => "U"); const A = TR3([11.5, 10.5, 9.5]), B = TRI(12, 8, 5), nm = ["A", "B", "C"], one = (P, n, o) => TS(SHP(P, Object.assign({ S:SCM, fs:26, mx:14, my:14, mid:n }, o))), rul = () => { const s = SCM, W = 5 * s + 8; let d = `M4 6H${f1n(W - 4)}`; for(let k = 0; k <= 5; k++) d += `M${f1n(4 + k * s)} 1V13`; return mmW(`<svg class="pcPic inkI" viewBox="0 0 ${f1n(W)} 16" role="img" aria-label="A line that is 5 cm long"><path d="${d}" stroke="${INKX}" stroke-width="1.8" fill="none"/></svg>`, .172); };
    return PRQ("fold", { full:true, cc:"wsCut wsFold", ask:"Cut out both triangles.", fig:() => `<div class="fldR"><div class="fldT">${one(A, "1", { aria:"Triangle 1, at its true size" })}<ol><li>Fold one side of triangle 1 back along itself, so that the fold goes through the opposite corner. The fold is the height for that side.</li><li>Unfold it, and do the same with the other two sides.</li><li>What do you notice about the three folds?</li></ol></div><div class="fldT">${one(B, "2", { base:0, aria:"Triangle 2, at its true size, with a thick base" })}<ol><li>Fold the top corner of triangle 2 straight down to the thick base.</li><li>Fold the other two corners in to meet it. It is a rectangle now, and it is two layers thick.</li><li>How wide is it, and how high? Why is the area of the triangle ½ × base × height?</li></ol></div><p class="fldN">Printed at 100%, this line is 5\u00a0cm long: ${rul()}</p></div>`, figKey:() => "", steps:(L, key) => key ? `<div class="keyWhy ind">Triangle 1: the three folds all go through one point. Triangle 2: the rectangle is half as wide as the base (6\u00a0cm) and half as high as the triangle (4\u00a0cm). It is two layers thick, so the triangle is ${SUM_("2 × 6 × 4 = 48")}\u00a0cm², and that is ${SUM_("½ × 12 × 8")}.</div>` : NIL, why:"" });
  }

  /* ---------- the page ---------- */
  const TYPES = [
    T_("A", "#1d4ed8", "#eff6ff", 1, "Fill a big square", "How many small squares: along the bottom, the rows, altogether.", "1 cm² is 10 rows of 10: 100 mm²", "One row is only the start.", SAFE(wFillU), { max:1 }),
    T_("B", "#6d28d9", "#faf5ff", 2, "Draw the area", "Centimetre squares at their true size, to draw on.", "6 cm² is six of the squares", "How many squares is that?", SAFE(wDrawU), { max:3 }),
    T_("C", "#0f766e", "#f0fdfa", 1, "The same, or not?", "Five pairs of areas. Put right the ones that don’t match.", "3 m² is 30 000 cm², not 300 cm²", "Did they count one row, or all of them?", SAFE(wSameU), { max:4 }),
    T_("D", "#b45309", "#fffbeb", 1, "Change the sides first", "Real things with an area in a smaller unit.", "4 m by 2 m is 400 cm by 200 cm", "Put both sides in the new unit first.", SAFE(wSidesU), { max:4 }),
    T_("E", "#be185d", "#fdf2f8", 1, "Change the unit", "Six areas to change, up and down.", "2500 mm² = 25 cm²", "Bigger squares, or smaller ones?", SAFE(wChangeU), { max:4 }),
    T_("F", "#0369a1", "#f0f9ff", 1, "Choose a unit, and say why", "More than one unit can be right. The reason is what counts.", "a door in m²: about one and a half squares", "What is it for? Who is going to read it?", SAFE(wWhyU), { max:4 }),
    T_("G", "#7c2d12", "#fff7ed", 2, "About how big is it?", "Everyday things, and claims that can’t be right.", "a stamp is about 12 cm²", "Picture one square next to it.", SAFE(wAboutU), { max:8 }),
    T_("H", "#15803d", "#f0fdf4", 2, "Compare them", "Areas in different units, to compare or to put in order.", "5 cm² is more than 450 mm²", "Put them in the same unit first.", SAFE(wCmpU), { max:8 }),
    T_("I", "#a16207", "#fefce8", 2, "Units in a job", "Tiles, seed, paint, fields and parks.", "How many tiles cover 1 m²?", "Which unit does the job need?", SAFE(wJobU), { max:8 }),
    T_("J", "#7c3aed", "#f5f3ff", 2, "Draw the height", "Shapes at their true size, for a set square and a ruler.", "from the base, at a right angle, to the opposite corner", "Use a set square, not only your eyes.", SAFE(wHeightU), { max:6 }),
    T_("K", "#4338ca", "#eef2ff", 2, "Which line is the height?", "Three lines on a shape, or two heights to choose from.", "Line B, because it meets the base at a right angle", "Look for the right angle.", SAFE(wLineU), { max:10 }),
    T_("L", "#0e7490", "#ecfeff", 2, "Which lengths do you need?", "Areas of triangles and parallelograms. From Mild, there is a length that you don’t need.", "½ × 14 × 8, not ½ × 14 × 10", "Which two meet at a right angle?", SAFE(wAreaU), { max:12 }),
    T_("M", "#1e40af", "#eff6ff", 1, "Any side can be the base", "Measure a triangle three ways, and work out its area each time.", "three bases, three heights, one area", "Turn the page if it helps.", SAFE(wAnyU), { max:3 }),
    T_("N", "#166534", "#f0fdf4", 2, "A frame and a stack", "What changes when a shape leans, and what doesn’t.", "Push a frame over: the same edge, less area", "Which lengths stay the same?", SAFE(wLeanU), { max:6 }),
    T_("O", "#0f766e", "#f0fdfa", 2, "Triangles on a grid", "Draw triangles with a given area on centimetre squares.", "same base, same height, same area", "How many squares up does it have to be?", SAFE(wGridU), { max:4 }),
    T_("P", "#9a3412", "#fff7ed", 2, "Work backwards", "The area is given. Find a base or a height.", "½ × 8 × ? = 24", "What do you know? What is missing?", SAFE(wBackU), { max:8 }),
    T_("Q", "#86198f", "#fdf4ff", 2, "Twice as big?", "A triangle beside a parallelogram, and what happens when lengths change.", "same base, same height: twice the area", "Try it with numbers.", SAFE(wTwiceU), { max:8 }),
    T_("R", "#b91c1c", "#fef2f2", 1, "Spot the mistake", "Somebody’s reasoning to put right. At Spicy: always, sometimes or never.", "“1 cm² = 10 mm²”", "What went wrong?", SAFE(wMisU), { max:8 }),
    T_("S", "#334155", "#f8fafc", 2, "Make one to fit", "Lengths to choose, with more than one answer.", "a triangle with an area of 24 cm²", "Start with what it has to have.", SAFE(wMakeU), { max:6 }),
    T_("T", "#475569", "#f8fafc", 1, "Fluency: areas", "Eight areas from a base and a height.", "½ × 6 × 4 = 12", "Quick ones.", SAFE(wFluU), { max:6, off:true, tag:"extra", tagCls:"extra" }),
    T_("U", "#334155", "#f8fafc", 1, "Cut out and fold the heights", "A page to do: two triangles to fold.", "a fold through the corner is a height", "What do the folds show you?", SAFE(wFoldU), { max:1, off:true, tag:"scissors", tagCls:"extra" })
  ];
  function example(o){
    OPTS = o; const S = "ABCDEFGHIJKLMNOPQRS".split("").filter(onT); if(!S.length) return ""; const u = S.some(k => "ABCDEFGHI".includes(k)), h = S.some(k => "JKLMNOPQ".includes(k));
    const A = [["The sides", "3\u00a0m = 300\u00a0cm, 2\u00a0m = 200\u00a0cm", "change them first"], ["The area", SUM_("300 × 200 = 60\u202F000"), "so it is 60\u202F000\u00a0cm²"], ["Check", SUM_("6 × 10\u202F000 = 60\u202F000"), "1\u00a0m² is 100 rows of 100"]], B = [["The base", "9\u00a0cm", "any side can be the base"], ["Its height", "4\u00a0cm", "it meets the base at a right angle"], ["The area", SUM_("½ × 9 × 4 = 18"), "18\u00a0cm². You don’t need the 5\u00a0cm"]];
    const E1 = exS("", "a rug is 3\u00a0m by 2\u00a0m. What is its area in cm²?", A), E2 = exS(picS(PCV(SHP(TRI(9, 4, 3), { W:300, H:170, sd:["9\u00a0cm", null, "5\u00a0cm"], ht:[{ i:0, w:"4\u00a0cm" }], aria:"A triangle with a base of 9 cm, a height of 4 cm and a side of 5 cm" })), .15, 46), "what is the area of this triangle?", B); return u && h ? `<div class="ex2">${E1}${E2}</div>` : u ? E1 : E2;
  }
  startPage({ title:"Units and Heights", paper:"Units and Heights", code:() => "Stage 4 · MA4‑ARE‑C‑01",
    types:TYPES, levels:LV_(["squares that you can count, and only the lengths that you need", "cm² and m², turned shapes, and a length that you don’t need", "hectares and km², heights outside the shape, and working backwards", "no pictures to start from, three heights, and “explain it”"]), example,
    yourTurn:ytR([["AB", "Cut out a square that is 10\u00a0cm along each side. How many of them would cover your desk? How many cm² is that?"], ["CDE", "A friend says that 1\u00a0m² is 100\u00a0cm². What would you draw to show them?"], ["F", "Find an area on a label, a map or a website. Why did they choose that unit?"], ["G", "Name something with an area of about 1\u00a0cm², something of about 1\u00a0m² and something of about 1\u00a0hectare."], ["HI", "How many of your classroom would fit in 1\u00a0hectare? How did you work it out?"], ["JK", "Draw a triangle with a height that is outside it. Then draw one with a height that is one of its sides."], ["LM", "Draw a triangle, and measure what you need for its area. Did you measure anything that you didn’t need?"], ["N", "Four strips make a frame. How would you push it over so that it has half of its area?"], ["OP", "Draw four different triangles that all have an area of 12\u00a0cm²."], ["Q", "Fold a sheet of paper from corner to corner. What does it show you about a triangle and a rectangle?"], ["R", "Write a mistake that somebody could make here. What would you say to them?"]], ["Which question made you think the most? Why?", "Write a question like one of these for a friend, and its answer."]),
    api:{ gridC, SHP, SQS } });
