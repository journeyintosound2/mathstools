  /* =====================================================================
     LAWS, MULTIPLYING AND DIVIDING: THE WORKSHEET'S BANK (built file: do not edit)
     Written by tools/algebra-quiz/build.py: the engines of the teaching tools, cut from their tool-shell
     sources and wrapped; the quizzes' question makers; then the linear, functions, fractions, ratios and
     equations families' ws files, and this family's ws/mds.js. Change a tool's maths or these files,
     then re-run build.py and tools/worksheet-frame/rebuild.py . laws-multiplying-and-dividing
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
ENG.om = (function(HOOK){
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
     DOES THE ORDER MATTER?: settings
     ===================================================================== */
  const STORE = "mmt.orderMatter.v1";
  const TABS = [1, 2, 3, 4, 5];
  const TAG = { 1:"Swap them", 2:"Group them", 3:"Multiply", 4:"Divide", 5:"All together" };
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

  /* ---------------- on the board ---------------- */
  const axB0 = T => T.map((z, i) => z.k === "x" ? `[${lcB(z.s)}]~${z.s}~[/]` : z.k === "v" ? `[${lcB(z.of)}]${z.s}[/]` : z.k === "^" ? `^{${z.s}}` : z.k === "o" ? isBin(T, i) ? ` ${z.s} ` : z.s : z.s || z.k).join(""), axB = s => axB0(AT(s));
  /* runs of words, with the fractions between them */
  const axR = src => { const O = []; let run = []; const T = AT(src), put = () => { if(run.length){ let t = axB0(run); O.push({ t }); run = []; } }; T.forEach((z, i) => { if(z.k === "f"){ put(); O.push({ f:[axB0(z.a), axB0(z.b)] }); } else if(z.k === "o" && isBin(T, i)){ if(T[i - 1].k === "f"){ O.push({ t:` ${z.s} ` }); } else { run.push(z); if(T[i + 1] && T[i + 1].k === "f"){ let t = axB0(run) + (run.length > 1 ? "" : " "); if(run.length === 1) t = ` ${z.s} `; O.push({ t:run.length > 1 ? axB0(run) : t }); run = []; } } } else run.push(z); }); put(); return O; };
  const spW = fs => fs * .25, axPw = (z, fs) => z.f ? fracW(z.f[0], z.f[1], fs * .8) + fs * .1 : txW(z.t.trim(), fs) + (z.t.match(/^ | $/g) || []).length * spW(fs), axW = (s, fs) => axR(s).reduce((w, z) => w + axPw(z, fs), 0);
  /* o = { a:"start" | "middle" | "end", c, o, L (numbers put in), halo } → { x0, x1 } */
  function axS(sp, key, x, y, src, fs, o){
    o = o || {}; const s = o.L ? putA(src, o.L) : src, R = axR(s), W = R.reduce((w, z) => w + axPw(z, fs), 0); let cx = o.a === "start" ? x : o.a === "end" ? x - W : x - W / 2; const x0 = cx, T = { fs, c:o.c || COL.ink, a:"start", fix:true, own:true, halo:o.halo, o:o.o == null ? 1 : o.o, z:o.z == null ? 3 : o.z }; if(T.o < .01) return { x0, x1:x0 + W };
    R.forEach((z, i) => { const w = axPw(z, fs); if(z.f) fracS(sp, key + i, cx + w / 2, y - fs * .32, z.f[0], z.f[1], { fs:fs * .8, c:T.c, o:T.o, halo:o.halo, z:T.z }); else sp.push(txS(key + i, cx + (/^ /.test(z.t) ? spW(fs) : 0), y, z.t.trim(), T)); cx += w; }); return { x0, x1:x0 + W };
  }

  /* colours: the first letter purple, the second teal, numbers blue, the other amount grey, what is taken away red */
  const LTC = { x:["#ede9fe", "#7c3aed", "#5b21b6"], y:["#ccfbf1", "#0d9488", "#115e59"], n:["#dbeafe", "#2563eb", "#1e3a8a"], k:["#e2e8f0", "#64748b", "#0f172a"], g:["#fff5f5", "#dc2626", "#b91c1c"] }, ltc = l => LET2.has(l) ? "y" : "x";
  /* the pieces of a strip: one for each lot of the letter, one for each number. What is taken away lies over the end */
  function pcsA(src, L){
    const T = AT(src), G2 = [[]]; let sg = [1]; T.forEach((z, i) => { if(z.k === "o" && /[\u2212+]/.test(z.s) && !depthA(T, i)){ if(isBin(T, i)){ G2.push([]); sg.push(z.s === "+" ? 1 : -1); } else sg[sg.length - 1] = z.s === "+" ? 1 : -1; } else G2[G2.length - 1].push(z); });
    const P = [], X = []; G2.forEach((g, gi) => { const lots = lotsA(g, L); (sg[gi] > 0 ? P : X).push(...lots); }); const sum = A => A.reduce((a, p) => a + p.v, 0); return { P, X, v:r6(sum(P) - sum(X)), full:sum(P) };
  }
  const depthA = (T, i) => { let d = 0; for(let j = 0; j < i; j++){ if(T[j].k === "(") d++; if(T[j].k === ")") d--; } return d; };
  function lotsA(g, L){
    const g1 = g.filter(z => !(z.k === "o" && z.s === "×")), X = z => ({ t:ltc(z.s), v:L[z.s], lab:`~${z.s}~`, let:z.s }), N = z => ({ t:"n", v:HALF[z.s] || +z.s, lab:z.s }), num = g1.find(z => z.k === "n"), c = num && isInt(+num.s) ? +num.s : 1;
    if(g1.length === 1) return g1[0].k === "x" ? [X(g1[0])] : g1[0].k === "n" ? [N(g1[0])] : [{ t:"x", v:vA(g, L), lab:"" }];
    if(g1.length === 2 && num){ const x = g1.find(z => z.k === "x"); if(x && isInt(c)) return Array.from({ length:c }, (_, i) => Object.assign(X(x), { g:i })); if(!x) return Array.from({ length:c }, () => N(g1.find(z => z !== num))); }
    if(num && g1[1] && g1[1].k === "("){ const inn = pcsA(g1.slice(2, -1), L); if(!inn.X.length) return Array.from({ length:c }, (_, i) => inn.P.map(p => Object.assign({}, p, { g:i }))).flat(); }
    return [{ t:g1.some(z => z.k === "x" && LET2.has(z.s)) ? "y" : "x", v:vA(g, L), lab:g1.length < 3 && g.every(z => z.k !== "f") ? axB0(g) : "" }];
  }
  const isNumA = s => /^\s*[\d.]+\s*$/.test(s), mixL = (A, B, t) => { const L = {}; Object.keys(B).forEach(k => { const v = lerp(A && A[k] != null ? A[k] : B[k], B[k], t); L[k] = t < 1 ? Math.round(v * 10) / 10 : B[k]; }); return L; };

  /* the line a letter slides along: ticks and numbers, a knob for each letter with the letter in it, and a mark under each number tried */
  function lineS(sp, key, F, o){
    const u = G.u, px = (F.x1 - F.x0) / (F.b - F.a), fs = F.b - F.a > 24 ? u * .86 : clamp(px * .62, Math.max(u * .62, 9.6), Math.max(u * .92, 9.6)), step = F.b - F.a > 24 ? 5 : px >= txW("20", fs) + 5 ? 1 : px * 2 >= txW("20", fs) + 5 ? 2 : 5, big = []; for(let v = Math.ceil(F.a); v <= F.b + 1e-9; v++) if(v % step === 0) big.push(v);
    let s = `<line x1="${f1(F.x0 - u * .4)}" y1="${f1(F.y)}" x2="${f1(F.x1 + u * .4)}" y2="${f1(F.y)}" stroke="${COL.line}" stroke-width="2.6" stroke-linecap="round"/>`; for(let v = Math.ceil(F.a); v <= F.b + 1e-9; v++) s += `<line x1="${f1(F.X(v))}" y1="${f1(F.y - u * .22)}" x2="${f1(F.X(v))}" y2="${f1(F.y + u * .26)}" stroke="${v % step ? COL.soft : COL.line}" stroke-width="${v % step ? 1.4 : 2}"/>`;
    const op = o.o == null ? 1 : o.o; sp.push(rawS(key, s, { z:0, o:op })); big.forEach(v => sp.push(txS(key + "b" + v, F.X(v), F.y + u * 1.25, vs(v), { fs, c:COL.muted, fix:true, own:true, halo:false, z:1, o:op })));
    const kn = [], r = Math.max(u * .72, 9.5); Object.keys(o.L).forEach((l, i) => { const x = F.X(o.L[l]), y = F.y - r * (1.55 + i * 2.35), c = LTC[ltc(l)]; kn.push({ k:l, x, y });
      sp.push(rawS(key + "k" + l, `<line x1="${f1(x)}" y1="${f1(y)}" x2="${f1(x)}" y2="${f1(F.y)}" stroke="${c[1]}" stroke-width="3"/><ellipse cx="${f1(x)}" cy="${f1(F.y)}" rx="4.6" ry="4.5" fill="${c[1]}"/>${o.hand ? `<ellipse cx="${f1(x)}" cy="${f1(y)}" rx="${f1(r * 1.45)}" ry="${f1(r * 1.44)}" fill="${c[1]}" opacity=".16"/>` : ""}<ellipse cx="${f1(x)}" cy="${f1(y)}" rx="${f1(r)}" ry="${f1(r * .999)}" fill="#fff" stroke="${c[1]}" stroke-width="3"/>`, { z:i ? 3 : 4, o:op }), txS(key + "l" + l, x, y + r * .42, `[${lcB(l)}]~${l}~[/]`, { fs:r * 1.35, fix:true, own:true, halo:false, z:4, o:op }));
      if(!o.hide){ const w = txW("= 10.5", u), e = x + r * 1.7 + w > F.x1 + u * 2.6; sp.push(txS(key + "v" + l, e ? x - r * 1.55 : x + r * 1.55, y + u * .35, e ? `${vs(o.L[l], 2)} =` : `= ${vs(o.L[l], 2)}`, { fs:u * .98, a:e ? "end" : "start", c:c[2], fix:true, own:true, z:4, o:op })); } });
    /* marks: ✓ true, ✗ not true, or the value */
    if(o.tr && o.tr.length){ const mf = clamp(px * .8, 8, u * 1.05), yM = F.y + u * 2.5; o.tr.forEach(v => { const m = o.mark(v); if(m == null) return; const X = F.X(v); if(m === true) sp.push(rawS(key + "m" + v, `<ellipse cx="${f1(X)}" cy="${f1(yM - mf * .1)}" rx="${f1(mf * .62)}" ry="${f1(mf * .619)}" fill="#dcfce7" stroke="${COL.ans}" stroke-width="1.6"/><path d="M${f1(X - mf * .3)} ${f1(yM - mf * .08)}l${f1(mf * .22)} ${f1(mf * .24)}l${f1(mf * .38)} ${f1(-mf * .46)}" fill="none" stroke="${COL.ans}" stroke-width="${f1(Math.max(1.8, mf * .16))}" stroke-linecap="round" stroke-linejoin="round"/>`, { z:2, o:op })); else if(m === false) sp.push(rawS(key + "m" + v, `<path d="M${f1(X - mf * .26)} ${f1(yM - mf * .36)}l${f1(mf * .52)} ${f1(mf * .52)}m0 ${f1(-mf * .52)}l${f1(-mf * .52)} ${f1(mf * .52)}" fill="none" stroke="${COL.red}" stroke-width="${f1(Math.max(1.6, mf * .14))}" stroke-linecap="round"/>`, { z:2, o:op })); else sp.push(txS(key + "m" + v, X, yM + mf * .25, String(m), { fs:clamp(Math.min(mf, px / (String(m).length * .56 + .25)), 7.5, u), c:COL.times, fix:true, own:true, halo:false, z:2, o:op })); }); }
    return kn;
  }
  /* the letter whose knob is under p, or the place on the line that was pressed */
  function slAt(p){ const Z = G.sl; if(!Z) return null; const r = Math.max(30, G.u * 1.9), n = Z.kn.map(k => ({ k, d:dist(p, [k.x, k.y]) })).sort((a, b) => a.d - b.d)[0]; if(n && n.d < r) return { l:n.k.k, off:n.k.x - p[0] }; if(Z.kn.length === 1 && Math.abs(p[1] - Z.F.y) < G.u * 2.4 && p[0] > Z.F.x0 - 14 && p[0] < Z.F.x1 + 14) return { l:Z.kn[0].k, off:0, jump:1 }; return null; }

  /* ---------------- strips on a line ---------------- */
  function stripS(sp, key, F, y, h, src, L, o){
    const Z = pcsA(src, L), op = o.o == null ? 1 : o.o, u = G.u; let x = 0; const kk = o.k; let s = "";
    Z.P.forEach((p, i) => { const c = LTC[o.grey ? "k" : p.t], X = F.X(x), w = p.v * F.s; s += `<rect x="${f1(X + .8)}" y="${f1(y)}" width="${f1(Math.max(.4, w - 1.6))}" height="${f1(h)}" rx="${f1(Math.min(5, h * .16, w * .2))}" fill="${c[0]}" stroke="${c[1]}" stroke-width="2"/>`; const fs = Math.min(h * .62, u * 1.2), t = p.t !== "n" && o.num ? `[${p.t === "y" ? "t" : "p"}]${vs(p.v)}[/]` : p.lab; if(Z.X.length && Z.P.length === 1){ const y1 = y - u * .22, fx = u * .98; s += `<path d="M${f1(X + 2)} ${f1(y1 + u * .1)}V${f1(y1 - u * .14)}H${f1(X + w - 2)}V${f1(y1 + u * .1)}" fill="none" stroke="${COL.soft}" stroke-width="1.5"/>`; sp.push(txS(`${kk}t${i}`, X + w / 2, y1 - u * .4, t, { fs:fx, c:c[2], fix:true, own:true, z:2, o:op })); } else if(t && w > txW(t, fs) * .9 + 3 && !(Z.X.length && x + p.v / 2 > Z.v - 1e-9)) sp.push(txS(`${kk}t${i}`, X + w / 2, y + h / 2 + fs * .34, t, { fs, c:c[2], fix:true, own:true, halo:false, z:2, o:op })); x += p.v; });
    let gx = x; Z.X.forEach((p, i) => { const X1 = F.X(gx), w = p.v * F.s, X = X1 - w, id = `h${kk}${i}${qKey}${G.card ? "c" : ""}`; s += `<clipPath id="${id}"><rect x="${f1(X)}" y="${f1(y - 1)}" width="${f1(Math.max(.4, w))}" height="${f1(h + 2)}"/></clipPath><g clip-path="url(#${id})"><rect x="${f1(X)}" y="${f1(y - 1)}" width="${f1(w)}" height="${f1(h + 2)}" fill="#fff" opacity=".86"/>`; for(let q = X - h; q < X + w; q += 9) s += `<line x1="${f1(q)}" y1="${f1(y + h)}" x2="${f1(q + h)}" y2="${f1(y)}" stroke="#fca5a5" stroke-width="1.3"/>`; s += `</g><rect x="${f1(X + .8)}" y="${f1(y)}" width="${f1(Math.max(.4, w - 1.6))}" height="${f1(h)}" rx="4" fill="none" stroke="${COL.red}" stroke-width="1.8" stroke-dasharray="5 3"/>`; const fs = Math.min(h * .58, u * 1.1), t = `${MINUS}${p.t !== "n" && o.num ? vs(p.v) : p.lab}`; if(w > txW(t, fs) + 4) sp.push(txS(`${kk}g${i}`, X + w / 2, y + h / 2 + fs * .34, t, { fs, c:COL.red, fix:true, own:true, z:2, o:op })); gx -= p.v; });
    sp.push(rawS(kk, s, { z:1, o:op })); return Z;
  }
  function stS(sp, b, A, B, t, o){
    const u = G.u, op = !o || o.o == null ? 1 : o.o; let L = mixL(A.L, B.L, t), tr = B.tr || []; const l0 = Object.keys(B.L)[0];
    /* a sweep along the whole line leaves its marks behind it */
    if(B.scan && t < 1){ const [f, g] = B.scan, s = seg(t, .08, .8), n = t < .08 ? lerp(A.L[l0], f, t / .08) : t < .8 ? lerp(f, g, s) : lerp(g, B.L[l0], ease(seg(t, .8, 1))); L[l0] = Math.round(n * 10) / 10; tr = tr.filter(v => (A.tr || []).includes(v) || t >= .8 || t >= .08 && v <= L[l0] + 1e-9); }
    const M = lerp(A.M || B.M, B.M, t), nR = B.rows.length, w = b.w, cmp = nR > 1 && B.cmp !== 0, vR = u * 1.2 + txW("= 10.5", u * 1.05), x0 = b.x + u * .8, x1 = b.x + w - vR, s = (x1 - x0) / M, F = Object.assign(nlF(x0, x0 + M * s, 0, 0, M), { s });
    const kns = Object.keys(L).length, kr = Math.max(u * .72, 9.5), below = u * lerp(A.marks === 0 ? 1.7 : 3.2, B.marks === 0 ? 1.7 : 3.2, t), above = kr * (2.75 + (kns - 1) * 2.35), capH = lerp(A.cap === 0 ? 0 : u * 2, B.cap === 0 ? 0 : u * 2, t), room = b.h - below - above - capH, num = B.rows.map(isNumA), cutR = B.rows.map(q => /[^(]\u2212/.test(String(q).replace(/\s/g, ""))), lbH = num.map((z, i) => z ? u * .55 : cutR[i] ? u * 3.2 : u * 1.75), hB = clamp((room - lbH.reduce((a, c) => a + c, 0)) / nR, u * 1.15, u * 2.8), H = capH + hB * nR + lbH.reduce((a, c) => a + c, 0) + above + below; let y = b.y + Math.max(0, (b.h - H) / 2) + capH; const y0 = y;
    const V = [];
    B.rows.forEach((r, i) => { const ys = y + (num[i] ? u * .25 : lbH[i] - u * .3), ro = op * (i && B.hide2 ? lerp(A.hide2 ? 0 : 1, 0, t) : i && A.hide2 ? t : 1); if(ro > .01){ if(!num[i]) axS(sp, "rl" + i, x0, y + u * 1.05, r, u * 1.2, { a:"start", o:ro }); const Z = stripS(sp, "s", F, ys, hB, r, L, { k:"st" + i, o:ro, grey:isNumA(r), num:B.num }); V.push({ v:Z.v, y:ys }); if(B.nv !== 1 && !isNumA(r)) sp.push(txS("rv" + i, F.X(Math.max(Z.full, 0)) + u * .5, ys + hB / 2 + u * .38, `= ${vs(Z.v, 2)}`, { fs:u * 1.08, a:"start", c:COL.ink, fix:true, own:true, o:ro })); } y += hB + lbH[i]; });
    /* the two strips beside each other: how much longer, or the same */
    if(cmp && !B.hide2 && V.length === 2){ const [p, q] = V, d = r6(p.v - q.v); if(Math.abs(d) < 1e-9){ const X = F.X(p.v); sp.push(rawS("eqL", `<line x1="${f1(X)}" y1="${f1(p.y - u * .25)}" x2="${f1(X)}" y2="${f1(q.y + hB + u * .25)}" stroke="${COL.ans}" stroke-width="3" stroke-dasharray="6 4"/>`, { z:2, o:op })); } else { const X = F.X(Math.min(p.v, q.v)); sp.push(rawS("eqL", `<line x1="${f1(X)}" y1="${f1(p.y - u * .1)}" x2="${f1(X)}" y2="${f1(q.y + hB + u * .1)}" stroke="${COL.red}" stroke-width="2" stroke-dasharray="4 4" opacity=".85"/>`, { z:1, o:op })); } }
    if(capH && B.cap !== 0 && nR > 1 && !B.hide2){ const [l, r] = B.rows, a = vA(l, L), c = vA(r, L), ok = Math.abs(a - c) < 1e-9, fs = u * 1.18, T1 = putA(l, L), T2 = putA(r, L), W1 = axW(T1, fs), sg = ok ? " = " : " ≠ ", ws = txW("=", fs) + fs * .6, W2 = axW(T2, fs), vd = ok ? "✓ true" : "✗ not true", wv = txW(vd, u * .92, "ui") + u, tot = W1 + ws + W2 + wv; let cx = b.x + Math.max(u * .8, (w - tot) / 2); const yc = y0 - capH + u * 1.15; axS(sp, "cL", cx, yc, T1, fs, { a:"start", o:op }); cx += W1; sp.push(txS("cE", cx + ws / 2, yc, sg.trim(), { fs, c:ok ? COL.ans : COL.red, fix:true, own:true, o:op })); cx += ws; axS(sp, "cR", cx, yc, T2, fs, { a:"start", o:op }); cx += W2; sp.push(txS("cV", cx + u, yc, vd, { fs:u * .92, a:"start", cls:"ui", c:ok ? COL.ans : COL.red, fix:true, own:true, o:op })); }
    F.y = y + above; const mk = B.vals ? v => vs(vA(B.rows[0], Object.assign({}, L, { [l0]:v })), 2) : v => { const Q = Object.assign({}, L, { [l0]:v }); return Math.abs(vA(B.rows[0], Q) - vA(B.rows[1], Q)) < 1e-9; }, kn = lineS(sp, "ln", F, { L, tr:kns > 1 || B.marks === 0 ? [] : tr, mark:mk, o:op, hand:!G.card && B.hand });
    if(B.vals && tr.length && !G.card){ } if(!G.card && t >= 1) G.sl = { F, kn, lo:B.lo, hi:B.hi, st:B.st || .5 };
  }

  /* ---------------- rows of a letter ---------------- */
  const nOf = (z, L) => typeof z === "number" ? z : vA(z, L);
  function arS(sp, b, A, B, t, o){
    const u = G.u, op = !o || o.o == null ? 1 : o.o; let L = mixL(A.L, B.L, t), tr = (B.sl && B.sl.tr) || []; const l0 = B.sl && B.sl.l || Object.keys(B.L)[0];
    if(B.sl && B.sl.scan && t < 1){ const [f, g] = B.sl.scan, n = t < .08 ? lerp(A.L[l0], f, t / .08) : t < .8 ? lerp(f, g, seg(t, .08, .8)) : lerp(g, B.L[l0], ease(seg(t, .8, 1))); L[l0] = Math.round(n * 10) / 10; const was = A.sl && A.sl.tr || []; tr = tr.filter(v => was.includes(v) || t >= .8 || t >= .08 && v <= L[l0] + 1e-9); }
    const N = B.S.length, gap = u * 2.2, cw = (b.w - gap * (N - 1)) / N, top = u * 1.75, lf = u * 1.7;
    /* the sizes of one state; they glide to the sizes of the next */
    const lay = Z => { const bot = Z.sl ? u * 3.2 + Math.max(u * .72, 9.5) * 2.75 : 0, H0 = b.h - bot, tl = Z.S.some(z => z.t) ? u * 2.1 : u * .3, cap2 = Math.max(...Z.S.map(z => z.cp || 1).map(c => typeof c === "number" ? c : 1)), W = Z.W || Math.max(...Z.S.map(z => nOf(z.c, Z.L))), H = Z.H || Math.max(...Z.S.map(z => nOf(z.r, Z.L))); return { H0, tl, H, s:Math.min((cw - lf * cap2 - u * .8 * (cap2 - 1) - u * .4) / (W * cap2), (H0 - top - tl - u * .3) / H, u * (Z.big || 2.7)) }; };
    const q0 = lay(A), q1 = lay(B), [H0, tl, H, s] = ["H0", "tl", "H", "s"].map(k => lerp(q0[k], q1[k], t));
    B.S.forEach((z, k) => { const zA = A.S[k] || z, r = lerp(nOf(zA.r, L), nOf(z.r, L), t), P = pcsA(String(z.c), L).P, cl = P.reduce((a, p) => a + p.v, 0), cp = typeof z.cp === "number" ? z.cp : z.cp ? nOf(z.cp, L) : 1, tw = cp * (cl * s + lf) + (cp - 1) * u * .8, x0 = b.x + k * (cw + gap) + Math.max(0, (cw - tw) / 2) + lf, y0 = b.y + top + Math.max(0, (H0 - top - tl - H * s) / 2); let g = "";
      for(let c = 0; c < cp; c++){ const X0 = x0 + c * (cl * s + lf + u * .8); let x = 0;
        P.forEach((p, i) => { const col = LTC[p.t], w = p.v * s; for(let j = 0; j < Math.ceil(r - 1e-6); j++){ const f = Math.min(1, r - j), y = y0 + j * s, g1 = Math.min(s * .07, 2.4); g += `<rect x="${f1(X0 + x * s + .8)}" y="${f1(y + g1)}" width="${f1(Math.max(.3, w - 1.6))}" height="${f1(Math.max(.3, s * f - 2 * g1))}" rx="${f1(Math.min(4, s * .14))}" fill="${z.cut && z.on ? "#fff" : col[0]}" stroke="${col[1]}" stroke-width="1.8" opacity="${f.toFixed(2)}"/>`; if(s > 9 && !z.cut) for(let q = 1; q < p.v - 1e-6; q++) g += `<line x1="${f1(X0 + (x + q) * s)}" y1="${f1(y + g1)}" x2="${f1(X0 + (x + q) * s)}" y2="${f1(y + s * f - g1)}" stroke="${col[1]}" stroke-width=".9" opacity="${(.38 * f).toFixed(2)}"/>`; } x += p.v; });
        if(z.cut){ const ct = lerp(zA.cut ? 1 : 0, 1, t), on = lerp(zA.on ? 1 : 0, z.on ? 1 : 0, t), pw = cl * s / z.cut; if(on > .01) g += `<rect x="${f1(X0 + 1)}" y="${f1(y0 + s * .07)}" width="${f1(Math.max(0, pw - 2))}" height="${f1(s * .86)}" fill="#bbf7d0" opacity="${on.toFixed(2)}"/>`; for(let q = 1; q < z.cut; q++) g += `<line x1="${f1(X0 + q * pw)}" y1="${f1(y0 - u * .35)}" x2="${f1(X0 + q * pw)}" y2="${f1(y0 - u * .35 + (s * r + u * .7) * ct)}" stroke="${COL.step}" stroke-width="2.4" stroke-dasharray="6 4"/>`; if(on > .3 && z.pt) axS(sp, `ap${k}`, X0 + pw / 2, y0 + s / 2 + u * .4, z.pt, Math.min(u * 1.25, pw * .5), { o:op * on }); }
        let xx = 0; P.forEach((p, i) => { const w = p.v * s, fs = u * 1.15, lab = p.t === "n" ? `[b]${p.lab}[/]` : B.num ? `[${p.t === "y" ? "t" : "p"}]${vs(p.v)}[/]` : `[${p.t === "y" ? "t" : "p"}]${p.lab}[/]`; const y = y0 - u * .5; if(w > 3){ g += `<path d="M${f1(X0 + xx * s + 2)} ${f1(y + u * .12)}V${f1(y - u * .12)}H${f1(X0 + (xx + p.v) * s - 2)}V${f1(y + u * .12)}" fill="none" stroke="${COL.soft}" stroke-width="1.5"/>`; sp.push(txS(`at${k}_${c}_${i}`, X0 + (xx + p.v / 2) * s, y - u * .3, lab, { fs, fix:true, own:true, z:3, o:op })); } xx += p.v; });
        if(!z.cut || r > 1){ const rl = typeof z.r === "number" ? vs(z.r) : B.num ? `[${lcB(z.r)}]${vs(nOf(z.r, L))}[/]` : axB(z.r), hh = r * s; if(hh > 4) g += `<path d="M${f1(X0 - u * .35)} ${f1(y0 + 2)}h${f1(-u * .22)}v${f1(hh - 4)}h${f1(u * .22)}" fill="none" stroke="${COL.soft}" stroke-width="1.5"/>`; sp.push(txS(`ar${k}_${c}`, X0 - u * .8, y0 + hh / 2 + u * .4, rl, { fs:u * 1.15, a:"end", fix:true, own:true, z:3, o:op })); }
      }
      sp.push(rawS("ag" + k, g, { z:1, o:op })); if(z.t) axS(sp, "ac" + k, x0 + (tw - lf) / 2, y0 + H * s + u * 1.65, z.t, u * 1.35, { o:op, c:COL.ink }); });
    if(B.sl){ const F = nlF(b.x + b.w * .12, b.x + b.w * .88, b.y + b.h - u * 3, B.sl.lo, B.sl.hi), Z = B.sl.eq, kn = lineS(sp, "sl", F, { L:{ [l0]:L[l0] }, tr, o:op, hand:!G.card && B.hand, mark:v => Z ? Math.abs(vA(Z[0], { [l0]:v }) - vA(Z[1], { [l0]:v })) < 1e-9 : vs(vA(B.sl.f, Object.assign({}, L, { [l0]:v }))) }); if(!G.card && t >= 1) G.sl = { F, kn, lo:B.sl.lo, hi:B.sl.hi, st:1 }; }
  }

  /* ---------------- an expression that gets shorter: every sign knows where to go ---------------- */
  const TKc = new Map();
  function TK(s){ let r = TKc.get(s); if(r) return r; const one = z => { const m = /^(.+):(\w+)$/.exec(z); return { s:m[1], id:m[2] }; }, lst = w => w.trim().split(/\s+/).filter(Boolean).map(one); r = []; let i = 0; while(i < s.length){ if(s[i] === " "){ i++; continue; } if(s[i] === "["){ const j = s.indexOf("]", i), [a, d] = s.slice(i + 1, j).split("|"), m = /^\]:(\w+)/.exec(s.slice(j)); r.push({ f:[lst(a), lst(d)], id:m[1] }); i = j + m[0].length; } else { let j = s.indexOf(" ", i); if(j < 0) j = s.length; r.push(one(s.slice(i, j))); i = j; } } TKc.set(s, r); return r; }
  const isOp = z => /^[+\u2212×÷=]$/.test(z.s || ""), tkM = z => /^[a-zA-Z]$/.test(z.s) ? `[${lcB(z.s)}]~${z.s}~[/]` : z.s.replace("^", "");
  function layT(str, fs){ const O = {}, row = (T, x, y, f) => { T.forEach((z, i) => { if(z.f){ const w = L2 => { let q = 0; L2.forEach((y1, j) => { q += tkW(y1, f * .84, j && isOp(y1) && L2[j - 1] && !isOp(L2[j - 1])); }); return q; }, wa = w(z.f[0]), wb = w(z.f[1]), W = Math.max(wa, wb) + f * .3; row(z.f[0], x + (W - wa) / 2, y - f * .52, f * .84); row(z.f[1], x + (W - wb) / 2, y + f * .62, f * .84); O[z.id] = { bar:1, x:x + W / 2, y:y - f * .3, w:W, fs:f }; x += W; return; } const pw = z.s[0] === "^", bin = isOp(z) && i && !isOp(T[i - 1]) && (T[i - 1].s || "") !== "(", w = tkW(z, f, bin); O[z.id] = { s:z.s, x:x + w / 2, y:pw ? y - f * .46 : y, fs:pw ? f * .66 : f }; x += w; }); return x; }; const W = row(TK(str), 0, 0, fs); return { O, W }; }
  const tkW = (z, f, bin) => z.s[0] === "^" ? txW(z.s.slice(1), f * .66) + f * .12 : txW(tkM(z), f) + (bin ? f * .56 : f * .05);
  function tokS(sp, key, x, y, A, B, t, fs, op){
    const a = layT(A, fs), z = layT(B, fs), ids = new Set([...Object.keys(a.O), ...Object.keys(z.O)]), ax = x - a.W / 2, zx = x - z.W / 2, e = ease(seg(t, .12, .92));
    ids.forEach(id => { const p = a.O[id], q = z.O[id]; let c, o = op; if(p && q){ c = { x:lerp(ax + p.x, zx + q.x, e), y:lerp(p.y, q.y, e) - (A !== B && Math.abs(p.x + ax - q.x - zx) > fs * .9 && p.s === q.s && !p.bar ? Math.sin(Math.PI * e) * fs * .75 * (q.x < p.x ? 1 : -.8) : 0), fs:lerp(p.fs, q.fs, e) }; } else if(p){ c = { x:ax + p.x, y:p.y, fs:p.fs }; o = op * (1 - seg(t, 0, .35)); } else { c = { x:zx + q.x, y:q.y, fs:q.fs }; o = op * seg(t, .7, 1); }
      if(o < .01) return; const w = q || p; if(q && q.bar || !q && p.bar){ const W = p && p.bar && q ? lerp(p.w, q.w, e) : w.w * (p && q ? lerp(.35, 1, e) : 1); if(p && !p.bar) sp.push(txS(key + id + "s", c.x, y + p.y + (c.y - p.y) * 0, p.s, { fs:p.fs, fix:true, own:true, o:o * (1 - seg(t, .1, .5)) })); sp.push(lnS(key + id, [c.x - W / 2, y + (q ? q.y : p.y)], [c.x + W / 2, y + (q ? q.y : p.y)], COL.ink, { sw:Math.max(2, fs * .075), o:p && !p.bar ? o * seg(t, .3, .8) : o, z:3 })); return; }
      const sA = p ? tkM(p) : null, sB = q ? tkM(q) : null; if(sA && sB && sA !== sB){ const m = seg(t, .4, .7); sp.push(txS(key + id + "a", c.x, y + c.y, sA, { fs:c.fs, fix:true, own:true, o:o * (1 - m) }), txS(key + id, c.x, y + c.y, sB, { fs:c.fs, fix:true, own:true, o:o * m })); } else sp.push(txS(key + id, c.x, y + c.y, sB || sA, { fs:c.fs, fix:true, own:true, o })); });
  }
  function shS(sp, b, A, B, t, o){
    const u = G.u, op = !o || o.o == null ? 1 : o.o, lay = Z => { const F = /\[/.test(Z.T), big = Math.min(u * 2.9, b.w / layT(Z.T, 1).W * .92), tall = Z.ar ? Math.min(big * (F ? 1.25 : 1) * 1.55, b.h * .34) : b.h * .55, fs = Math.min(big, tall / (F ? 2.2 : 1.35)), y = b.y + (F ? fs * 1.5 : fs * 1.12) + (Z.ar ? 0 : b.h * .2), yb = y + (F ? fs * 1.25 : fs * .45); return { fs, y, yb, yc:yb + (Z.rs || Z.sb ? u * (Z.rs || 2.1) : 0) }; }, q0 = lay(A), q1 = lay(B), [fs, y, yb, yc] = ["fs", "y", "yb", "yc"].map(k => lerp(q0[k], q1[k], t));
    tokS(sp, "tk", b.x + b.w / 2, y, A.T, B.T, t, fs, op);
    const vA2 = A.sb && B.sb && A.sb === B.sb && A.sv === B.sv ? 1 : t; if(B.sb || A.sb || B.rs){ const Z = B.sb ? B : A, vo = B.sb ? (A.sb ? 1 : t) : 1 - t; if(Z.sb){ const f2 = u * 1.35, T = putA(Z.sb, Z.sL), W = axW(T, f2), vv = vA(Z.sb, Z.sL), v = isInt(r6(vv * 1000)) ? ` = ${vs(vv, 3)}` : ` ≈ ${vs(vv, 2)}`, tot = W + txW(v.trim(), f2) + f2 * .3, x0 = b.x + (b.w - tot) / 2, ys = yb + f2 * (/f/.test(T.map(q => q.k).join("")) ? 1.4 : 1.05); axS(sp, "sb", x0, ys, T, f2, { a:"start", o:op * vo }); sp.push(txS("sbv", x0 + W + f2 * .3, ys, v.trim(), { fs:f2, a:"start", c:COL.ans, fix:true, own:true, o:op * vo * (Z.sv === 0 ? 0 : 1) })); } }
    if(B.ar){ const bb = { x:b.x, y:yc + u * .2, w:b.w, h:Math.max(u * 5, b.y + b.h - yc - u * .3) }; if(A.ar && A.ar.S.length === B.ar.S.length) arS(sp, bb, A.ar, B.ar, t, { o:op }); else arS(sp, bb, B.ar, B.ar, 1, { o:op * (A.ar ? 1 : seg(t, .4, 1)) }); }
  }

  /* ---------------- the terms of an expression, on cards ---------------- */
  /* a term is a string with its own sign: "5x", "−3", "+2y" */
  const tmA = s => { const g = /^[\u2212-]/.test(s) ? -1 : 1, bd = String(s).replace(/^[+\u2212-]/, ""), T = AT(bd), k = T.every(z => z.k === "n"), c = k ? null : T[0].k === "n" ? T[0].s : T[0].k === "f" ? null : ""; return { g, bd, k, c }; };
  const coefA = s => { const z = tmA(s); if(z.k) return null; const L = {}; letA(z.bd).forEach(l => { L[l] = 1; }); return r6(z.g * vA(z.bd, L)); };
  function caLay(M, u, wMax){
    const id = M.id || M.T.map((_, i) => i); let fs = u * 3.1, r; for(let i = 0; i < 14; i++){ const pad0 = fs * .42 * M.cut, gp = fs * .3 * M.cut; let x = 0; r = M.T.map((s, j) => { const z = tmA(s), lead = j === 0 && z.g > 0 ? 0 : txW(z.g < 0 ? "\u2212" : "+", fs) + fs * (j ? .26 : .05), nw = M.cut && M.nm && M.nm[id[j]] ? txW(M.nm[id[j]], u * .98, "ui") + u * .5 : 0, bw = lead + axW(z.bd, fs), pad = Math.max(pad0, (nw - bw) / 2), w = bw + 2 * pad, a = { x, w, lead, pad, z }; x += w + gp + (j < M.T.length - 1 ? fs * .2 * (1 - M.cut) : 0); return a; }); const W = x - gp; r.W = W; r.fs = fs; if(W <= wMax) break; fs *= Math.max(.8, wMax / W * .985); } return r;
  }
  function caS(sp, b, A, B, t, o){
    const u = G.u, op = !o || o.o == null ? 1 : o.o, a = caLay(A, u, b.w * .96), z = caLay(B, u, b.w * .96), fs = lerp(a.fs, z.fs, t), cut = lerp(A.cut, B.cut, t), ids = B.id || B.T.map((_, i) => i), idA = A.id || A.T.map((_, i) => i), L = B.L ? mixL(A.L || B.L, B.L, t) : null, vo = B.L ? (A.L ? 1 : seg(t, .3, 1)) : 0, y = b.y + b.h * (B.L ? .4 : .48), hC = fs * 1.62;
    B.T.forEach((s, j) => { const i0 = idA.indexOf(ids[j]), p = i0 < 0 ? z[j] : a[i0], q = z[j], xa = b.x + (b.w - a.W) / 2, xz = b.x + (b.w - z.W) / 2, x = lerp(xa + p.x, xz + q.x, t), w = lerp(p.w, q.w, t), pad = lerp(p.pad, q.pad, t), lead = lerp(p.lead, q.lead, t), up = i0 !== j && i0 >= 0 && t < 1 ? Math.sin(Math.PI * t) * fs * 1.1 * (i0 > j ? -1 : 1) : 0, yy = y + up, m = q.z, hot = B.hi === "k" ? m.k : B.hi === "c" ? !m.k : B.hi === "t", c = m.k ? LTC.n : LET2.has(letA(m.bd)[0]) ? LTC.y : LTC.x;
      if(cut > .01) sp.push(rawS("cb" + ids[j], `<rect x="${f1(x)}" y="${f1(yy - hC * .68)}" width="${f1(w)}" height="${f1(hC)}" rx="${f1(fs * .22)}" fill="${hot || !B.hi ? c[0] : "#f8fafc"}" stroke="${hot || !B.hi ? c[1] : COL.faint}" stroke-width="2.2"/>`, { z:1, o:op * cut }));
      const sg = m.g < 0 ? "\u2212" : "+", so = j === 0 && m.g > 0 ? (i0 > 0 ? 1 - t : 0) : i0 === 0 && m.g > 0 ? t : 1; if(so > .01) sp.push(txS("cs" + ids[j], x + pad + txW(sg, fs) / 2 + fs * .02, yy, sg, { fs, c:B.hi === "c" && !m.k && m.g < 0 && (!B.nm || B.nm[ids[j]]) ? COL.step : COL.ink, fix:true, own:true, halo:false, z:3, o:op * so }));
      const xb = x + pad + lead, ul = B.hi === "c" && !m.k && (!B.nm || B.nm[ids[j]]); if(ul && m.c){ axS(sp, "ct" + ids[j], xb, yy, m.bd, fs, { a:"start", o:op, halo:false }); const cw = txW(m.c, fs); sp.push(rawS("cu" + ids[j], `<rect x="${f1(xb - (m.g < 0 ? txW("\u2212", fs) + fs * .2 : fs * .06))}" y="${f1(yy + fs * .16)}" width="${f1(cw + (m.g < 0 ? txW("\u2212", fs) + fs * .2 : fs * .1))}" height="${f1(Math.max(3, fs * .1))}" rx="1.5" fill="${COL.step}"/>`, { z:3, o:op })); } else { axS(sp, "ct" + ids[j], xb, yy, m.bd, fs, { a:"start", o:op, halo:false }); if(ul && m.c === "") sp.push(rawS("cu" + ids[j], `<rect x="${f1(xb - fs * .06 - (m.g < 0 ? txW("\u2212", fs) + fs * .1 : 0))}" y="${f1(yy + fs * .16)}" width="${f1(fs * .16 + (m.g < 0 ? txW("\u2212", fs) + fs * .1 : 0))}" height="${f1(Math.max(3, fs * .1))}" rx="1.5" fill="${COL.step}"/>`, { z:3, o:op })); }
      const nm = B.nm && B.nm[ids[j]]; if(nm) sp.push(txS("cn" + ids[j], x + w / 2, yy - hC * .68 - u * .5, nm, { fs:u * .98, cls:"ui", c:m.k ? LTC.n[2] : COL.step, fix:true, own:true, o:op * (A.nm && A.nm[ids[j]] === nm ? 1 : seg(t, .4, 1)) }));
      if(L && vo > .01){ const v = r6(m.g * vA(m.bd, L)), yv = y + hC * .55 + u * 1.5; sp.push(lnS("cl" + ids[j], [x + w / 2, y + hC * .36], [x + w / 2, yv - u * 1.05], COL.faint, { sw:2, o:op * vo * cut })); sp.push(txS("cv" + ids[j], x + w / 2, yv, vs(v, 2), { fs:u * 1.35, c:c[2], fix:true, own:true, o:op * vo })); } });
    if(L && vo > .01){ const yv = y + hC * .55 + u * 3.6, tot = r6(B.T.reduce((s, q) => { const m = tmA(q); return s + m.g * vA(m.bd, L); }, 0)); sp.push(txS("cT", b.x + b.w / 2, yv, `${Object.keys(L).map(l => `[${lcB(l)}]~${l}~[/] = ${vs(L[l], 2)}`).join(",  ")}:  altogether ${vs(tot, 2)}`, { fs:u * 1.1, c:COL.ink, fix:true, own:true, o:op * vo })); }
  }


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

  /* ---------------- lines under a picture ---------------- */
  const txG = z => Array.isArray(z) ? z : [z, ""], hasFr = s => /[/{]/.test(s), txH = L => (L || []).reduce((a, z) => a + (hasFr(txG(z)[0]) ? 2.75 : 1.9), 0) + (L && L.length ? .5 : 0);
  function txR(sp, b, A, B, t, op){
    const u = Math.min(G.u, b.h / 15), a = A.tx || [], c = B.tx || [], n = Math.max(a.length, c.length); if(!n) return b; const h = lerp(txH(a), txH(c), t) * u, y0 = b.y + b.h - h, one = (z, i, L, o) => { if(o < .01) return; const [s, g] = txG(z), fs = Math.min(u * 1.4, b.w * .97 / axW(s, 1)); let y = y0 + u * .35; for(let j = 0; j < i; j++) y += (hasFr(txG(L[j])[0]) ? 2.75 : 1.9) * u; y += (hasFr(s) ? 1.7 : 1.35) * u; axS(sp, `tx${i}${L === a ? "a" : ""}`, b.x + b.w / 2, y, s, fs, { o:op * o, c:g === "g" ? COL.ans : g === "r" ? COL.red : COL.ink }); };
    for(let i = 0; i < n; i++){ const p = a[i], q = c[i], sm = p != null && q != null && txG(p).join() === txG(q).join(); if(sm) one(q, i, c, 1); else { if(p != null && t < 1) one(p, i, a, 1 - seg(t, 0, .4)); if(q != null) one(q, i, c, t < 1 ? seg(t, .5, .95) : 1); } }
    return { x:b.x, y:b.y, w:b.w, h:b.h - h };
  }
  const nrT = (a, b) => Math.abs(a - b) < 1e-9, opO = o => !o || o.o == null ? 1 : o.o, letB = l => `[${lcB(l)}]~${l}~[/]`, boxR = (x, y, w, h, c, o) => `<rect x="${f1(x + .8)}" y="${f1(y + .8)}" width="${f1(Math.max(.4, w - 1.6))}" height="${f1(Math.max(.4, h - 1.6))}" rx="${f1(Math.min(5, h * .16, w * .2))}" fill="${c[0]}" stroke="${c[1]}" stroke-width="${o && o.sw || 2}"${o && o.d ? ` stroke-dasharray="${o.d}"` : ""}/>`;

  /* ---------------- a rectangle that turns, a bar that turns round ---------------- */
  function rcS(sp, b0, A, B, t, o){
    const op = opO(o), b = txR(sp, b0, A, B, t, op), u = Math.min(G.u, b.h / 11), th = lerp(A.th || 0, B.th || 0, t), p = B.a, q = B.b, lt = B.lt, cx = b.x + b.w / 2, cy = b.y + b.h / 2, Pc = LTC.x, Qc = LTC.y;
    if(B.op === "+"){ const n = p + q, s = Math.min((b.w - u) / n, u * 2.6), h = lt ? u * 2.6 : s, W = n * s, an = th * Math.PI, ca = Math.cos(an); let g = `<g transform="rotate(${(th * 180).toFixed(2)} ${f1(cx)} ${f1(cy)})">`; if(lt) g += boxR(cx - W / 2, cy - h / 2, p * s, h, Pc) + boxR(cx - W / 2 + p * s, cy - h / 2, q * s, h, Qc); else for(let i = 0; i < n; i++) g += boxR(cx - W / 2 + i * s, cy - h / 2, s, h, i < p ? Pc : Qc); sp.push(rawS("rc", g + "</g>", { z:1, o:op }));
      [[(p / 2 - n / 2) * s, lt ? letB(lt[0]) : `[p]${p}[/]`, "a"], [(p + q / 2 - n / 2) * s, lt ? letB(lt[1]) : `[t]${q}[/]`, "b"]].forEach(z => { const lift = Math.sin(an) * u * 2 * (z[2] === "a" ? -1 : 1); sp.push(txS("rl" + z[2], cx + z[0] * ca, (lt ? cy + u * .5 : cy - h / 2 - u * .6) + lift, z[1], { fs:u * 1.5, fix:true, own:true, halo:!lt, z:3, o:op })); }); return; }
    const m = u * 2.1, fit = (r, c) => Math.min((b.w - 2 * m) / c, (b.h - 2 * m) / r), s = Math.min(lerp(fit(p, q), fit(q, p), th), u * 3), W = q * s, H = p * s, x0 = cx - W / 2, y0 = cy - H / 2; let g = `<g transform="rotate(${(th * 90).toFixed(2)} ${f1(cx)} ${f1(cy)})">`;
    if(lt) g += boxR(x0, y0, W, H, Pc); else { for(let i = 0; i < p; i++) for(let j = 0; j < q; j++) g += boxR(x0 + j * s + s * .06, y0 + i * s + s * .06, s * .88, s * .88, Pc, { sw:1.6 }); const rg = (x, y, w, h, k) => k < .02 ? "" : `<rect x="${f1(x)}" y="${f1(y)}" width="${f1(w)}" height="${f1(h)}" rx="6" fill="none" stroke="#ea580c" stroke-width="2.4" opacity="${k.toFixed(2)}"/>`; for(let i = 0; i < p; i++) g += rg(x0, y0 + i * s + 1.8, W, s - 3.6, 1 - seg(th, 0, .4)); for(let j = 0; j < q; j++) g += rg(x0 + j * s + 1.8, y0, s - 3.6, H, seg(th, .6, 1)); }
    sp.push(rawS("rc", g + "</g>", { z:1, o:op }));
    /* each number goes round with its own side */
    const an = th * Math.PI / 2, at = (dx, dy, key, h) => { const x = dx * Math.cos(an) - dy * Math.sin(an), y = dx * Math.sin(an) + dy * Math.cos(an); sp.push(txS(key, cx + x, cy + y + u * .5, h, { fs:u * 1.5, fix:true, own:true, z:3, o:op })); }; at(-W / 2 - u * 1.1, 0, "ra", lt ? letB(lt[0]) : `[p]${p}[/]`); at(0, H / 2 + u * 1.1, "rb", lt ? letB(lt[1]) : `[t]${q}[/]`);
    if(lt) sp.push(txS("rm", cx, cy + u * .6, letB(lt[0]) + letB(lt[1]), { fs:u * 1.9, fix:true, own:true, halo:false, z:3, o:op }));
  }

  /* ---------------- two orders, side by side ---------------- */
  const eqS = (sp, key, x, y, src, fs, o) => { const e = fs * 1.02, W = axW(src, fs) + e; sp.push(txS(key + "q", x - W / 2, y, "=", Object.assign({ fs, a:"start", fix:true, own:true, halo:false, z:3 }, { c:o.c, o:o.o }))); axS(sp, key, x - W / 2 + e, y, src, fs, Object.assign({ a:"start", halo:false }, o)); }, frN = v => { if(isInt(v)) return null; for(let d = 2; d < 13; d++) if(Math.abs(v * d - Math.round(v * d)) < 1e-4) return `${v < 0 ? "\u2212" : ""}${Math.abs(Math.round(v * d))}/${d}`; return null; };
  function prS(sp, b0, A, B, t, o){
    const op = opO(o), b = txR(sp, b0, A, B, t, op), L = mixL(A.L, B.L, t), so = lerp(A.sl ? 1 : 0, B.sl ? 1 : 0, t), k2 = Object.keys(B.L).length, nE = B.E.length, R = Math.ceil(nE / 2), kr = Math.max(G.u * .72, 9.5), hL = (kr * (k2 > 1 ? 5.4 : 3) + G.u * 1.7) * so, nn = lerp(A.n || 0, B.n || 0, t), trO = lerp(A.tr && A.tr.length ? 1 : 0, B.tr && B.tr.length ? 1 : 0, t), u = Math.min(G.u, (b.h - hL) / ((R > 1 ? 13.5 : 9.5) + 2.3 * trO)), trH = trO * u * 2.3, gp = R > 1 ? u * .9 : u * 2.4, gy = u * .8, w = Math.min((b.w - gp) / 2, u * 15), h = Math.min((b.h - hL - trH - u * .6 - gy * (R - 1)) / R, u * 8.6), x0 = b.x + (b.w - 2 * w - gp) / 2, y0 = b.y + Math.max(u * .2, (b.h - hL - trH - h * R - gy * (R - 1)) / 2), fr = B.E.some(hasFr), V = B.E.map(e => vA(e, L)), ok = nrT(V[0], V[1]), v2 = seg(nn, 1, 2), v1 = seg(nn, 0, 1), hd = lerp(A.hd ? 1 : 0, B.hd ? 1 : 0, t);
    B.E.forEach((e, i) => { const x = x0 + (i % 2) * (w + gp), y = y0 + Math.floor(i / 2) * (h + gy), sh = i === 1 ? 1 - hd : 1, hi = lerp(A.hi === i ? 1 : 0, B.hi === i ? 1 : 0, t), f = Math.min(u * 1.75, (w - u * (B.let ? 3 : 1)) / axW(e, 1), h * (fr ? .2 : .24)), Np = Math.min(u * 1.45, (w - u) / Math.max(axW(stN(e, L), 1), 1), h * (fr ? .17 : .2)); sp.push(rawS("pb" + i, `<rect x="${f1(x)}" y="${f1(y)}" width="${f1(w)}" height="${f1(h)}" rx="${f1(u * .7)}" fill="${hi > .5 ? "#fff7ed" : "#fff"}" stroke="${hi > .5 ? "#ea580c" : "#94a3b8"}" stroke-width="${hi > .5 ? 3.2 : 2}"/>${B.let ? `<rect x="${f1(x + u * .4)}" y="${f1(y + u * .35)}" width="${f1(u * 1.45)}" height="${f1(u * 1.3)}" rx="${f1(u * .35)}" fill="#ede9fe"/>` : ""}`, { z:0, o:op }));
      if(B.let) sp.push(txS("pL" + i, x + u * 1.12, y + u * 1.32, "ABCD"[i], { fs:u * .95, cls:"ui", c:"#5b21b6", fix:true, own:true, halo:false, z:3, o:op })); if(sh < .98) sp.push(txS("pH" + i, x + w / 2, y + h / 2 + u * .7, "?", { fs:u * 2, c:COL.red, fix:true, own:true, halo:false, z:3, o:op * (1 - sh) })); if(sh < .02) return;
      axS(sp, "pe" + i, x + w / 2, y + h * lerp(.56, .27, v1) + f * .3, e, f, { o:op * sh, halo:false }); if(v1 > .02) axS(sp, "pn" + i, x + w / 2, y + h * .55 + Np * .35, e, Np, { L, o:op * v1 * sh, halo:false, c:COL.muted }); const fq = B.fq && frN(V[i]); if(v2 > .02 && fq) eqS(sp, "pw" + i, x + w / 2, y + h * .84 + u * .3, fq, Math.min(u * 1.35, h * .16), { c:COL.ans, o:op * v2 * sh }); else if(v2 > .02) sp.push(txS("pv" + i, x + w / 2, y + h * .84 + u * .3, `${isInt(r6(V[i] * 100)) ? "=" : "≈"} ${vs(V[i], 2)}`, { fs:Math.min(u * 1.55, h * .2), c:COL.ans, fix:true, own:true, halo:false, z:3, o:op * v2 * sh })); });
    if(nE === 2 && v2 > .02 && hd < .98){ const X = b.x + b.w / 2, Yy = y0 + h / 2, r = u * 1.05; sp.push(rawS("pq", `<ellipse cx="${f1(X)}" cy="${f1(Yy)}" rx="${f1(r)}" ry="${f1(r * .999)}" fill="${ok ? "#dcfce7" : "#fee2e2"}" stroke="${ok ? COL.ans : COL.red}" stroke-width="2.4"/>`, { z:2, o:op * v2 * (1 - hd) }), txS("pq2", X, Yy + u * .5, ok ? "=" : "≠", { fs:u * 1.5, c:ok ? COL.ans : COL.red, fix:true, own:true, halo:false, z:4, o:op * v2 * (1 - hd) })); }
    if(trH > 1){ const T = (B.tr || A.tr).slice(-5), n = T.length, cw = Math.min((b.w - u) / 5, u * 5.4), xs = b.x + b.w / 2 - (n - 1) * cw / 2, yy = y0 + h * R + gy * (R - 1) + u * 1.7; T.forEach((q, i) => { const g = nrT(vA(B.E[0], q), vA(B.E[1], q)), ks = Object.keys(q).map(z => vs(q[z])).join(", "); sp.push(rawS("pt" + i, `<rect x="${f1(xs + i * cw - cw * .46)}" y="${f1(yy - u * 1.05)}" width="${f1(cw * .92)}" height="${f1(u * 1.55)}" rx="${f1(u * .7)}" fill="${g ? "#dcfce7" : "#fee2e2"}"/>`, { z:1, o:op * trO }), txS("pu" + i, xs + i * cw, yy, `${ks} ${g ? "✓" : "✗"}`, { fs:Math.max(Math.min(u * .98, cw * .24), 9.5), cls:"ui", c:g ? COL.ans : "#b91c1c", fix:true, own:true, halo:false, z:2, o:op * trO })); }); }
    if(so > .02){ const Z = B.sl || A.sl, W = Math.min(b.w - G.u * 4, G.u * 30), F = nlF(b.x + (b.w - W) / 2, b.x + (b.w + W) / 2, b.y + b.h - G.u * 1.6, Z.lo, Z.hi), kn = lineS(sp, "psl", F, { L, o:op * seg(so, .4, 1), hand:!G.card && B.hand }); if(!G.card && t >= 1 && B.sl) G.sl = { F, kn, lo:Z.lo, hi:Z.hi, st:Z.st || 1 }; }
  }
  const stN = (e, L) => axB0(putA(e, L)).replace(/\[[^\]]*\]|~/g, "");

  /* ---------------- a box of cubes, cut into slices ---------------- */
  function bxS(sp, b0, A, B, t, o){
    const op = opO(o), b = txR(sp, b0, A, B, t, op), [p, q, r] = B.d, gA = [0, 1, 2].map(i => A.cut === i ? A.gp || 0 : 0), gB = [0, 1, 2].map(i => B.cut === i ? B.gp || 0 : 0), g = gA.map((v, i) => lerp(v, gB[i], t) * .75), u = Math.min(G.u, b.h / 11), c3 = Math.cos(Math.PI / 6), ex = [p + g[0] * (p - 1), q + g[1] * (q - 1), r + g[2] * (r - 1)], hT = u * 2.2, W1 = (ex[0] + ex[1]) * c3, H1 = (ex[0] + ex[1]) / 2 + ex[2], s = Math.min((b.w - u * 5) / W1, (b.h - hT - u * .6) / H1, u * 3.2), cx = b.x + b.w / 2 + (ex[1] - ex[0]) * c3 * s / 2, y0 = b.y + hT + (b.h - hT - H1 * s) / 2 + ex[2] * s, P3 = (x, y, z) => [cx + (x - y) * c3 * s, y0 + (x + y) * s / 2 - z * s], cut = t < .5 ? A.cut : B.cut, one = cut == null ? -1 : cut === 2 ? r - 1 : [p, q][cut] - 1;
    let h = ""; const pg = (P, f, k) => `<path d="M${P.map(z => f1(z[0]) + " " + f1(z[1])).join("L")}z" fill="${f}" stroke="${k}" stroke-width="1.5" stroke-linejoin="round"/>`;
    for(let i = 0; i < p; i++) for(let j = 0; j < q; j++) for(let k = 0; k < r; k++){ const x = i * (1 + g[0]), y = j * (1 + g[1]), z = k * (1 + g[2]), hot = one >= 0 && [i, j, k][cut] === one, C = hot ? ["#fed7aa", "#fdba74", "#fb923c", "#9a3412"] : ["#ede9fe", "#ddd6fe", "#c4b5fd", "#6d28d9"];
      if(k === r - 1 || g[2] > .02) h += pg([P3(x, y, z + 1), P3(x + 1, y, z + 1), P3(x + 1, y + 1, z + 1), P3(x, y + 1, z + 1)], C[0], C[3]); if(j === q - 1 || g[1] > .02) h += pg([P3(x, y + 1, z), P3(x + 1, y + 1, z), P3(x + 1, y + 1, z + 1), P3(x, y + 1, z + 1)], C[1], C[3]); if(i === p - 1 || g[0] > .02) h += pg([P3(x + 1, y, z), P3(x + 1, y + 1, z), P3(x + 1, y + 1, z + 1), P3(x + 1, y, z + 1)], C[2], C[3]); }
    sp.push(rawS("bx", h, { z:1, o:op })); const lb = Z => { if(Z.cut == null || !Z.gp) return ""; const n = Z.d[Z.cut], e = Z.d.filter((_, i) => i !== Z.cut); return `${n} ${Z.cut === 2 ? "layers" : "slices"}, [o]${e[0]} × ${e[1]}[/] in each`; }, la = lb(A), lc2 = lb(B); if(la === lc2){ if(lc2) sp.push(txS("bl", b.x + b.w / 2, b.y + u * 1.5, lc2, { fs:u * 1.25, cls:"ui", fix:true, own:true, z:3, o:op })); } else { if(la && t < 1) sp.push(txS("bla", b.x + b.w / 2, b.y + u * 1.5, la, { fs:u * 1.25, cls:"ui", fix:true, own:true, z:3, o:op * (1 - seg(t, 0, .4)) })); if(lc2) sp.push(txS("bl", b.x + b.w / 2, b.y + u * 1.5, lc2, { fs:u * 1.25, cls:"ui", fix:true, own:true, z:3, o:op * seg(t, .5, 1) })); }
  }

  /* ---------------- blocks ---------------- */
  function blS(sp, b0, A, B, t, o){
    const op = opO(o), b = txR(sp, b0, A, B, t, op), L = mixL(A.L || { x:1 }, B.L || { x:1 }, t), so = lerp(A.sl ? 1 : 0, B.sl ? 1 : 0, t), kr = Math.max(G.u * .72, 9.5), hL = (kr * 3 + G.u * 1.7) * so, u = Math.min(G.u, (b.h - hL) / 9), lw = z => Math.max(z.ml ? axW(z.ml, u * 1.25) + u * .8 : 0, ...(z.lb || []).map(q => axW(q[2], u * 1.25) + u * .8)), rows = lerp(A.rows, B.rows, t), rs = lerp(A.rs || 1.25, B.rs || 1.25, t), bc = lerp(A.bc && A.bc.length ? 1 : 0, B.bc && B.bc.length ? 1 : 0, t), fw = Z => Math.min((b.w - u * .6 - lw(Z)) / Math.max(Z.cols, Z.mc || 0), u * 4.2) * (Z.vx ? (Z.L[Z.l] || 1) / Z.vx : 1), w = lerp(fw(A), fw(B), t), avail = b.h - hL - u * .6 - bc * u * 1.7, h = Math.min(avail / (rows * rs), u * 2.4), wt = Z => fw(Z) * Z.cols + lw(Z), x0 = b.x + (b.w - lerp(wt(A), wt(B), t)) / 2, y0 = b.y + u * .3 + Math.max(0, (avail - rows * rs * h) / 2), X = c => x0 + c * w, Yr = r => y0 + r * rs * h, num = B.num ? vs(L[B.l] != null ? L[B.l] : B.v, 1) : null, col = LTC[/^[a-z]$/.test(B.l) ? ltc(B.l) : "n"]; let g = "", gh = ""; const N = Math.max(A.at.length, B.at.length), fs = Math.min(h * .62, w * .62, u * 1.25);
    for(let i = 0; i < N; i++){ const p = A.at[i] || B.at[i], q = B.at[i] || A.at[i], ka = A.at[i] ? A.k[i] || "x" : ".", kb = B.at[i] ? B.k[i] || "x" : ".", on = lerp(ka === "." ? 0 : 1, kb === "." ? 0 : 1, t); if(on < .02) continue; const mv = Math.abs(p[0] - q[0]) > .01, tt = mv ? seg(t, i / N * .3, .7 + i / N * .3) : t, x = lerp(b.x + (b.w - wt(A)) / 2 + p[1] * w, b.x + (b.w - wt(B)) / 2 + q[1] * w, mv ? ease(tt) : tt), y = Yr(lerp(p[0], q[0], ease(tt))), gd = lerp(ka === "g" ? 1 : 0, kb === "g" ? 1 : 0, t), rg = lerp(ka === "o" ? 1 : 0, kb === "o" ? 1 : 0, t);
      g += `<g opacity="${on.toFixed(2)}"><g opacity="${(1 - gd).toFixed(2)}">${boxR(x, y, w, h, col)}</g>`; if(gd > .02){ let s = ""; for(let z = 4; z < w + h; z += 8){ const xa = Math.max(0, z - h), xb = Math.min(w, z); s += `<line x1="${f1(x + xb)}" y1="${f1(y + z - xb)}" x2="${f1(x + xa)}" y2="${f1(y + z - xa)}" stroke="#fca5a5" stroke-width="1.3"/>`; } g += `<g opacity="${gd.toFixed(2)}">${s}${boxR(x, y, w, h, ["none", COL.red], { d:"5 3", sw:1.8 })}</g>`; } if(rg > .02) gh += `<rect x="${f1(x - 1)}" y="${f1(y - 1)}" width="${f1(w + 2)}" height="${f1(h + 2)}" rx="5" fill="none" stroke="#ea580c" stroke-width="3.2" opacity="${rg.toFixed(2)}"/>`; g += "</g>"; const s = num != null ? num : /^[a-z]$/.test(B.l) ? letB(B.l) : B.l; if(fs >= 8.5 && txW(s, fs) < w - 2) sp.push(txS("bt" + i, x + w / 2, y + h / 2 + fs * .35, s, { fs, c:gd > .5 ? COL.red : num != null || !/^[a-z]$/.test(B.l) ? col[2] : null, fix:true, own:true, halo:false, z:3, o:op * on })); }
    sp.push(rawS("bk", g, { z:1, o:op })); if(gh) sp.push(rawS("bo", gh, { z:2, o:op }));
    const each = (Z, k, f) => (Z[k] || []).forEach(f), two = (k, f) => { const same = JSON.stringify(A[k] || []) === JSON.stringify(B[k] || []); if(same) each(B, k, (q, i) => f(q, i, 1, "")); else { if(t < 1) each(A, k, (q, i) => f(q, i, 1 - seg(t, 0, .35), "a")); each(B, k, (q, i) => f(q, i, t < 1 ? seg(t, .65, 1) : 1, "")); } };
    two("lb", (q, i, on, c) => axS(sp, `lb${c}${i}`, X(q[1]) + u * .5, Yr(q[0]) + h / 2 + u * .45, q[2], u * 1.25, { a:"start", o:op * on, c:q[3] === "g" ? COL.ans : COL.ink }));
    two("bc", (q, i, on, c) => { const xa = X(q[1]) + 2, xb = X(q[2]) - 2, y = Yr(q[0]) + h + u * .22; sp.push(rawS(`bc${c}${i}`, `<path d="M${f1(xa)} ${f1(y)}v${f1(u * .3)}H${f1(xb)}v${f1(-u * .3)}" fill="none" stroke="${q[4] === "r" ? COL.red : COL.soft}" stroke-width="1.8"/>`, { z:1, o:op * on })); axS(sp, `bd${c}${i}`, (xa + xb) / 2, y + u * 1.4, q[3], Math.min(u * 1.2, Math.max(u * .85, (xb - xa + u) / axW(q[3], 1))), { o:op * on, c:q[4] === "g" ? COL.ans : q[4] === "r" ? COL.red : COL.ink }); });
    if(so > .02){ const Z = B.sl || A.sl, W = Math.min(b.w - G.u * 4, G.u * 24), F = nlF(b.x + (b.w - W) / 2, b.x + (b.w + W) / 2, b.y + b.h - G.u * 1.6, Z.lo, Z.hi), kn = lineS(sp, "bsl", F, { L, o:op * seg(so, .4, 1), hand:!G.card && B.hand }); if(!G.card && t >= 1 && B.sl) G.sl = { F, kn, lo:Z.lo, hi:Z.hi, st:Z.st || 1 }; }
  }

  /* ---------------- a rectangle cut into tiles ---------------- */
  function tiS(sp, b0, A, B, t, o){
    const op = opO(o), b1 = txR(sp, b0, A, B, t, op), { p, q, la, lb } = B, sq = la === lb, L = B.L, av = L[la], bv = L[lb], u = Math.min(G.u, b1.h / 11), pl = lerp(A.pl ? 1 : 0, B.pl ? 1 : 0, t), hP = pl * u * 4.4, b = { x:b1.x, y:b1.y, w:b1.w, h:b1.h - hP }, mL = u * 4, mT = u * 2.9, s = Math.min((b.w - mL - u) / (p * av), (b.h - mT - u * .4) / (q * bv), u * 2.3, sq ? (b1.w - u * 2) / ((p + q) * av) : 99), cw = av * s, ch = bv * s, W = p * cw, H = q * ch, x0 = b.x + mL + (b.w - mL - u - W) / 2, y0 = b.y + mT + Math.max(0, (b.h - mT - u * .4 - H) / 2), cut = lerp(A.cut || 0, B.cut || 0, t), nm = lerp(A.nm || 0, B.nm || 0, t), lbO = lerp(A.lab || 0, B.lab || 0, t), hot = lerp(A.hot || 0, B.hot || 0, t), C = LTC.x, Cb = sq ? LTC.x : LTC.y;
    let g = `<rect x="${f1(x0)}" y="${f1(y0)}" width="${f1(W)}" height="${f1(H)}" rx="3" fill="${sq ? "#ede9fe" : "#eef2ff"}" stroke="${C[1]}" stroke-width="2.4"/>`; if(nm > .02 && s > 3.4) for(let i = 1; i < p * av; i++) g += `<line x1="${f1(x0 + i * s)}" y1="${f1(y0)}" x2="${f1(x0 + i * s)}" y2="${f1(y0 + H)}" stroke="#a5b4fc" stroke-width="1" opacity="${(nm * .8).toFixed(2)}"/>`; if(nm > .02 && s > 3.4) for(let i = 1; i < q * bv; i++) g += `<line x1="${f1(x0)}" y1="${f1(y0 + i * s)}" x2="${f1(x0 + W)}" y2="${f1(y0 + i * s)}" stroke="#a5b4fc" stroke-width="1" opacity="${(nm * .8).toFixed(2)}"/>`;
    if(hot > .02) g += `<rect x="${f1(x0 + 2)}" y="${f1(y0 + 2)}" width="${f1(cw - 4)}" height="${f1(ch - 4)}" fill="#fed7aa" opacity="${(hot * .85).toFixed(2)}"/>`; for(let i = 1; i < p; i++) g += `<line x1="${f1(x0 + i * cw)}" y1="${f1(y0)}" x2="${f1(x0 + i * cw)}" y2="${f1(y0 + H * Math.min(1, cut * 1.6))}" stroke="${C[1]}" stroke-width="2.4"/>`; for(let i = 1; i < q; i++) g += `<line x1="${f1(x0)}" y1="${f1(y0 + i * ch)}" x2="${f1(x0 + W * clamp(cut * 1.6 - .6, 0, 1))}" y2="${f1(y0 + i * ch)}" stroke="${Cb[1]}" stroke-width="2.4"/>`;
    const tk = (x1, y1, x2, y2, c) => `<line x1="${f1(x1)}" y1="${f1(y1)}" x2="${f1(x2)}" y2="${f1(y2)}" stroke="${c}" stroke-width="3" stroke-linecap="round"/>`; for(let i = 0; i < p; i++) g += tk(x0 + i * cw + 3, y0 - u * .35, x0 + (i + 1) * cw - 3, y0 - u * .35, C[1]); for(let i = 0; i < q; i++) g += tk(x0 - u * .35, y0 + i * ch + 3, x0 - u * .35, y0 + (i + 1) * ch - 3, Cb[1]); sp.push(rawS("ti", g, { z:1, o:op }));
    const f = u * 1.15, sm = (x, y, l, k, a) => sp.push(txS(k, x, y, nm > .5 ? `[${lcB(l)}]${vs(L[l])}[/]` : letB(l), { fs:Math.min(f, a || f), fix:true, own:true, z:3, o:op })); for(let i = 0; i < p; i++) sm(x0 + (i + .5) * cw, y0 - u * .75, la, "ta" + i, cw * .8); for(let i = 0; i < q; i++) sm(x0 - u * .95, y0 + (i + .5) * ch + f * .35, lb, "tb" + i, ch * .9);
    axS(sp, "tA", x0 + W / 2, y0 - u * 1.95, `${p === 1 ? "" : p}${la}`, u * 1.35, { o:op }); axS(sp, "tB", x0 - u * 2.65, y0 + H / 2 + u * .45, `${q === 1 ? "" : q}${lb}`, u * 1.35, { o:op });
    if(lbO > .02) for(let i = 0; i < p; i++) for(let j = 0; j < q; j++) axS(sp, `tc${i}_${j}`, x0 + (i + .5) * cw, y0 + (j + .5) * ch + u * .4, sq ? la + "^2" : [la, lb].sort().join(""), Math.min(u * 1.5, cw * .36, ch * .7), { o:op * lbO, halo:nm > .5 });
    if(pl > .02){ const y = b.y + b.h + u * 1.5, n = p + q, w = Math.min(cw, (b1.w - u * 2) / n), xs = b1.x + (b1.w - n * w) / 2; let z = ""; for(let i = 0; i < n; i++){ z += boxR(xs + i * w, y, w, u * 1.7, i < p ? LTC.x : LTC.k); sp.push(txS("tp" + i, xs + (i + .5) * w, y + u * 1.25, letB(la), { fs:u * 1.1, fix:true, own:true, halo:false, z:3, o:op * pl })); } sp.push(rawS("tps", z, { z:1, o:op * pl })); axS(sp, "tpe", b1.x + b1.w / 2, y - u * .45, `${p}${la} + ${q}${la}`, u * 1.2, { o:op * pl }); }
  }

  /* ---------------- factors on tiles ---------------- */
  function faS(sp, b0, A, B, t, o){
    const op = opO(o), b = txR(sp, b0, A, B, t, op), T = B.T, D = B.B || [], fr = D.length > 0, pt = Z => Z.pT || T.map((_, i) => i), pb = Z => Z.pB || D.map((_, i) => i), nc = Z => Math.max(...pt(Z), ...(fr ? pb(Z) : [0])) + 1, rmA = A.rm || 0, rmB = B.rm || 0, n0 = Math.max(T.length, D.length, nc(A), nc(B)), u = Math.min(G.u * 1.4, b.h / (fr ? 9.5 : 7), Math.max(G.u, b.w / (n0 * 4.7 + 1))), W = Math.min((b.w - u) / n0, u * (B.op && !fr ? 4.7 : 3.9)), w = W * (B.op && !fr ? .7 : .86), h = u * 2.5, cx = b.x + b.w / 2, x0 = cx - lerp(nc(A), nc(B), t) * W / 2, cy = b.y + b.h / 2 - (B.gr || A.gr ? u * .8 : 0), mg = lerp(A.mg ? 1 : 0, B.mg ? 1 : 0, t), mz = B.mg || A.mg;
    const dn = (Z, r, i) => (Z.dn || []).some(q => q[r] === i), sty = s => s === "?" ? LTC.g : /^[\u2212\d]/.test(s) ? LTC.n : LTC[ltc(s)], tile = (r, i, s, pa, pq) => { const off = lerp(dn(A, r, i) ? rmA ? 1 : .62 : 0, dn(B, r, i) ? rmB ? 1 : .62 : 0, t), on = 1 - off; if(on < .02) return; const x = x0 + (lerp(pa[i], pq[i], t) + .5) * W, y = cy + (fr ? r ? u * 1.75 : -u * 1.75 : 0), lft = Math.abs(pa[i] - pq[i]) > .01 ? Math.sin(Math.PI * t) * u * (i % 2 ? 1.5 : -1.5) * (fr ? 0 : 1) : 0, C = sty(s); let hid = 0; if(mz && i < 2 && mz[r]) hid = mg; if(1 - hid > .02) sp.push(rawS(`fa${r}${i}`, boxR(x - w / 2, y - h / 2 + lft, w, h, C), { z:1, o:op * on * (1 - hid) }), txS(`fb${r}${i}`, x, y + u * .52 + lft, /^[a-z]$/.test(s) ? letB(s) : axB(s), { fs:u * 1.5, c:/^[a-z]$/.test(s) ? null : C[2], fix:true, own:true, halo:false, z:3, o:op * on * (1 - hid) })); };
    if(!fr && B.op){ const n = T.length, go = JSON.stringify(pt(A)) === JSON.stringify(pt(B)) ? 1 : 1 - Math.sin(Math.PI * clamp(t, 0, 1)); for(let i = 1; i < n; i++) sp.push(txS("fo" + i, x0 + i * W, cy + u * .45, B.op, { fs:u * 1.35, c:COL.ink, fix:true, own:true, halo:false, z:4, o:op * go })); }
    if(fr && (A.nT || B.nT)) sp.push(txS("fT1", cx, cy - u * 1.2, "1", { fs:u * 1.6, c:LTC.n[2], fix:true, own:true, halo:false, z:3, o:op * lerp(A.nT ? 1 : 0, B.nT ? 1 : 0, t) }));
    T.forEach((s, i) => tile(0, i, s, pt(A), pt(B))); D.forEach((s, i) => tile(1, i, s, pb(A), pb(B)));
    if(mz && mg > .02) [0, 1].forEach(r => { if(!mz[r]) return; const pa = r ? pb(B) : pt(B), y = cy + (r ? u * 1.75 : -u * 1.75), xa = x0 + Math.min(pa[0], pa[1]) * W + (W - w) / 2, xb = x0 + (Math.max(pa[0], pa[1]) + 1) * W - (W - w) / 2; sp.push(rawS("fm" + r, boxR(xa, y - h / 2, xb - xa, h, LTC.n), { z:2, o:op * mg }), txS("fn" + r, (xa + xb) / 2, y + u * .52, mz[r], { fs:u * 1.5, c:LTC.n[2], fix:true, own:true, halo:false, z:4, o:op * mg })); });
    if(fr){ const wl = lerp(nc(A), nc(B), t) * W; sp.push(rawS("fl", `<line x1="${f1(cx - wl / 2)}" y1="${f1(cy)}" x2="${f1(cx + wl / 2)}" y2="${f1(cy)}" stroke="${COL.line}" stroke-width="3" stroke-linecap="round"/>`, { z:1, o:op * (1 - lerp(A.nB ? 1 : 0, B.nB ? 1 : 0, t)) })); (B.dn || []).concat((A.dn || []).filter(q => !(B.dn || []).some(z => z[0] === q[0]))).forEach(q => { const a = (A.dn || []).some(z => z[0] === q[0]) ? 1 - rmA : 0, c = (B.dn || []).some(z => z[0] === q[0]) ? 1 - rmB : 0, on = lerp(a, c, t); if(on < .02) return; const x = x0 + (lerp(pt(A)[q[0]], pt(B)[q[0]], t) + .5) * W; sp.push(rawS("f1" + q[0], `<rect x="${f1(x - w / 2 - 3)}" y="${f1(cy - u * 1.75 - h / 2 - 3)}" width="${f1(w + 6)}" height="${f1(u * 3.5 + h + 6)}" rx="9" fill="none" stroke="${COL.ans}" stroke-width="2.4" stroke-dasharray="6 4"/><ellipse cx="${f1(x)}" cy="${f1(cy)}" rx="${f1(u * .95)}" ry="${f1(u * .949)}" fill="#dcfce7" stroke="${COL.ans}" stroke-width="2.4"/>`, { z:4, o:op * on }), txS("f2" + q[0], x, cy + u * .5, "1", { fs:u * 1.4, c:COL.ans, fix:true, own:true, halo:false, z:5, o:op * on })); }); }
    const gr = (Z, on, c) => (Z.gr || []).forEach((q, i) => { const xa = x0 + q[0] * W + 4, xb = x0 + q[1] * W - 4, y = cy + h / 2 + u * .4; sp.push(rawS(`fg${c}${i}`, `<path d="M${f1(xa)} ${f1(y)}v${f1(u * .35)}H${f1(xb)}v${f1(-u * .35)}" fill="none" stroke="${COL.soft}" stroke-width="2"/>`, { z:1, o:op * on })); axS(sp, `fh${c}${i}`, (xa + xb) / 2, y + u * 1.75, q[2], u * 1.4, { o:op * on, c:COL.ans }); }); if(JSON.stringify(A.gr) === JSON.stringify(B.gr)) gr(B, 1, ""); else { if(t < 1) gr(A, 1 - seg(t, 0, .35), "a"); gr(B, t < 1 ? seg(t, .65, 1) : 1, ""); }
  }

  /* ---------------- the terms of an expression, each in a box: what it is made of, and what it is worth as one term ---------------- */
  /* { m:"ex", P:[[what is written, the one term, its sign, its letters]], v how many × and ÷ are done, j the last line } */
  function exS(sp, b0, A, B, t, o){
    const op = opO(o), b = b0, P = B.P, n = P.length, u = Math.min(G.u, b.h / 15), v = lerp(A.v || 0, B.v || 0, t), jo = lerp(A.j ? 1 : 0, B.j ? 1 : 0, t), f0 = u * 1.7, sw = u * 2.2, bw = P.map(p => Math.max(axW(p[0], f0), axW(p[1], f0)) + u * 1.6), tot = bw.reduce((a, c) => a + c, 0) + sw * P.filter(p => p[2]).length, k = Math.min(1, b.w / tot), f = f0 * k, y1 = b.y + b.h * .2, y2 = b.y + b.h * .53, y3 = b.y + b.h * .86, h = u * 3.4, ks = [...new Set(P.map(p => p[3]))]; let x = b.x + (b.w - tot * k) / 2, c = 0;
    P.forEach((p, i) => { if(p[2]){ [y1, y2].forEach((y, j) => sp.push(txS(`es${i}${j}`, x + sw * k / 2, y + f * .35, p[2], { fs:f, fix:true, own:true, halo:false, z:3, o:op * (j ? clamp(v, 0, 1) : 1) }))); x += sw * k; } const w = bw[i] * k, comp = p[0] !== p[1], on = comp ? clamp(v - c, 0, 1) : clamp(v, 0, 1) || (P.some(q => q[0] !== q[1]) ? 0 : 1), C = [LTC.x, LTC.n, LTC.y][ks.indexOf(p[3]) % 3]; if(comp) c++;
      sp.push(rawS("eb" + i, `<rect x="${f1(x)}" y="${f1(y1 - h / 2)}" width="${f1(w)}" height="${f1(h)}" rx="${f1(u * .6)}" fill="#fff" stroke="${comp ? "#ea580c" : "#94a3b8"}" stroke-width="${comp ? 3 : 2}"/>`, { z:0, o:op })); axS(sp, "ea" + i, x + w / 2, y1 + f * (hasFr(p[0]) ? .3 : .35), p[0], f, { o:op, halo:false });
      if(on > .02){ sp.push(rawS("ec" + i, `<path d="M${f1(x + w / 2)} ${f1(y1 + h / 2 + u * .3)}V${f1(y2 - h / 2 - u * .7)}m${f1(-u * .35)} ${f1(-u * .4)}l${f1(u * .35)} ${f1(u * .55)}l${f1(u * .35)} ${f1(-u * .55)}" fill="none" stroke="#94a3b8" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/><rect x="${f1(x)}" y="${f1(y2 - h / 2)}" width="${f1(w)}" height="${f1(h)}" rx="${f1(u * .6)}" fill="${C[0]}" stroke="${C[1]}" stroke-width="2.4"/>`, { z:0, o:op * on })); axS(sp, "ed" + i, x + w / 2, y2 + f * (hasFr(p[1]) ? .3 : .35), p[1], f, { o:op * on, halo:false }); } x += w; });
    if(jo > .02) eqS(sp, "ej", b.x + b.w / 2, y3 + f * .4, B.j || A.j, Math.min(u * 2, b.w / (axW(B.j || A.j, 1) + 1.4)), { o:op * jo, c:COL.ans });
  }


  /* =====================================================================
     WORDS AND SMALL PARTS
     ===================================================================== */
  const until = (f, ok, alt) => { for(let i = 0; i < 600; i++){ const q = f(); if(q && ok(q)) return q; } return alt; };
  const hsh = s => { let h = 7; for(const c of String(s)) h = (h * 31 + c.charCodeAt(0)) >>> 0; return h; }, near = (a, b) => Math.abs(a - b) < 1e-9, up1 = z => z.charAt(0).toUpperCase() + z.slice(1);
  /* a short sum stays on one line */
  const nwS = h => String(h).split(/(<[^>]*>)/).map(z => z[0] === "<" ? z : z.replace(/\d[\d\u202F.]*(?: [+\u2212×÷=] \d[\d\u202F.]*)+/g, m => m.length < 21 ? `<span class="nw0">${m}</span>` : m.replace(/ = (?=[^=]*$)/, " =\u00a0"))).join("");
  /* a prediction that is only judged later: the first choice is the right one */
  const callQ = (q, L, o) => ({ q, opts:L.map((z, i) => ["abc"[i], z]), ok:"a", hold:true, why:{}, ...(o || {}) });
  /* an equation, or two sides that aren’t the same; with numbers put in when L is there */
  const EQA = (l, r, L) => { const ok = L ? near(vA(l, L), vA(r, L)) : true; return `<span class="nw eqn eqE"><span class="nw0">${axH0(L ? putA(l, L) : AT(l))} ${ok ? "=" : "≠"}</span> <span class="nw0">${axH0(L ? putA(r, L) : AT(r))}</span></span>`; };
  /* worked out: 3n with 5 in it is 3 × 5 = 15 */
  /* a value that has to be rounded is written with ≈ on its own, and with “about” in a sentence */
  const exV = (v, dp) => isInt(r6(v * Math.pow(10, dp == null ? 2 : dp))), eqV = (v, dp) => exV(v, dp) ? `= ${vs(v, dp)}` : `≈ ${vs(v, dp)}`, abV = (v, dp) => exV(v, dp) ? vs(v, dp) : `about ${vs(v, dp)}`;
  const wkA = (e, L, dp) => `<span class="nw eqn eqE"><span class="nw0">${axH0(putA(e, L))}</span> <span class="nw0">${eqV(vA(e, L), dp == null ? 2 : dp)}</span></span>`, isV = (l, v) => `${AX(l)} is ${vs(v, 2)}`, when = L => Object.keys(L).map(l => isV(l, L[l])).join(" and ");
  const NW = ["no", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten", "eleven", "twelve"], wd = n => NW[n] || String(n), LETS = ["n", "x", "k", "t", "y", "w", "m", "h"], alph = l => "abcdefghijklmnopqrstuvwxyz".indexOf(l) + 1, nth = n => `${n}${n % 100 > 10 && n % 100 < 14 ? "th" : { 1:"st", 2:"nd", 3:"rd" }[n % 10] || "th"}`;
  const xx = (s, l) => s.replace(/n/g, l);
  /* a sentence with its maths between backticks; l is the letter that stands in for n */
  const mt = (s, l) => String(s).replace(/`([^`]+)`/g, (m, e) => AX(l ? xx(e, l) : e)), LX = l => AX(l), /* the numbers put in, in front of a line of working, and one side of an equation worked out */
    WN = L => `<span class="wnC">${Object.keys(L).map(k => EQA(k, vs(L[k], 2))).join(", ")}</span>`, sdW = (e, L) => /^[a-zA-Z]$/.test(e) ? `${AX(e)} is ${vs(L[e], 2)}` : wkA(e, L), lowS = s => /^[A-Z]/.test(s) ? s.charAt(0).toLowerCase() + s.slice(1) : s;

  /* =====================================================================
     THE QUESTIONS. What a term is worth is always worked out by relate/terms.js, never typed in
     1  { k:"sw", op, a, b } a rectangle turned, or a bar turned round · { k:"ct", op:"−" | "÷", a, b } one that fails · { k:"sl", A, B, an:"A" | "S" | "N", at, n, i } the same for every number? · { k:"mv", c, m, L } 8 − 3x · { k:"od", p, q, L, x } three the same, one different
     2  { k:"bx", d:[p, q, r] } a box cut two ways · { k:"ez", op, N } an easier order · { k:"tx", c, m, L } 2 × 3x · { k:"sg", op:"−" | "÷", N } where grouping matters
     3  { k:"ab", p, q, la, lb, a, b } 3a × 2b · { k:"aa", p, q, L, a } 3a × 2a and 3a + 2a · { k:"th", F, V } three terms · { k:"ms", T, F, V } what is missing?
     4  { k:"sh", n, d, L, v } 12x ÷ 4 · { k:"ft", n, d, L, v } 12x ÷ 4x · { k:"pr", n, d, vt, vb, V } 12xy over 8x · { k:"wm", i } what went wrong?
     5  { k:"nm" | "mx", f:"" | "×" | "÷", p, q, s:"+" | "−", r, fst, U (a number, or a letter), v } · { k:"nj", e, V } two letters, or terms that don’t join
     ===================================================================== */
  const pick2 = (A, B) => { const a = pick(A); return [a, until(() => pick(B || A), z => z !== a, (B || A)[0])]; }, LP = [["a", "b"], ["x", "y"], ["m", "n"], ["p", "q"]], LT1 = ["x", "n", "a", "y", "k", "m"];
  const PAIRS = {
    mild:[
      { l:"n + 7", r:"7 + n", an:"A", n:5, wy:["Adding two numbers can be done in either order", ["Because 7 is an odd number", "It would work with 8 as well."], ["Because it worked for 5", "One number that works isn’t every number."]] },
      { l:"5 − n", r:"n − 5", an:"S", at:5, n:8, wy:["Taking away starts from the first number, so swapping changes where you start", ["Because a letter can’t come first", "It can: n − 5 is fine."], ["Because 5 is smaller than n", "It isn’t always. Try n = 2: 3 and −3 aren’t the same either."]] },
      { l:"n × 4", r:"4n", an:"A", n:6, wy:["4n is 4 × n, and × can be done in either order", ["4n is 4 and n side by side, so 46", "With 6 it is 4 × 6 = 24."], ["Because 4 is an even number", "It would work with 5 as well."]] },
      { l:"n ÷ 2", r:"2 ÷ n", an:"S", at:2, n:8, wy:["One shares n into 2 parts, and the other shares 2 into n parts", ["Because 2 can’t be divided", "It can: 2 ÷ 8 is a quarter."], ["Because dividing makes numbers smaller", "That is not about the order."]] },
      { l:"3n + 2", r:"2 + 3n", an:"A", n:4, wy:["The two amounts that are added have changed places, and nothing else has", ["The 3 and the 2 have changed places", "They haven’t: there are still 3 groups of n."], ["Because 3 + 2 is 5 both times", "The 3 isn’t added. It says how many groups of n."]] },
      { l:"n − 4", r:"−4 + n", an:"A", n:9, wy:["Taking 4 away is the same as adding −4, and adding can be swapped", ["− can always be swapped", "9 − 4 isn’t 4 − 9. Here the minus sign moved with the 4."], ["Both have a 4 in them", "So does 4 − n, and that is different."]] },
      { l:"2 × n × 3", r:"3 × n × 2", an:"A", n:5, wy:["Everything is multiplied, so it can be done in any order", ["Both start and end with a number", "So do 2 × n + 3 and 3 × n + 2, and they are different."], ["Because 2 and 3 are next to each other", "Any two numbers would do."]] }
    ],
    spicy:[
      { l:"3n + 2", r:"2n + 3", an:"S", at:1, n:4, wy:["The 3 groups of n have become 2 groups, and the 2 that is added has become 3", ["The adding has been swapped", "Then it would be 2 + 3n."], ["They have the same numbers, so they are the same", "With 4 they are 14 and 11."]] },
      { l:"10 − 2n", r:"2n − 10", an:"S", at:5, n:3, wy:["Swapping what is taken away gives the opposite number, and only 0 is its own opposite", ["Because 10 is 5 times 2", "With 9 − 2n and 2n − 9 it happens too, at 4.5."], ["Because 2n is larger than 10", "Only when n is more than 5."]] },
      { l:"2(n + 3)", r:"(3 + n) × 2", an:"A", n:4, wy:["The adding is swapped inside the brackets, and the multiplying outside them", ["Brackets make the order not matter", "2(n + 3) isn’t 3(n + 2). It matters what is swapped."], ["Because 2 and 3 are both there", "They are in 2n + 3 as well, and that is different."]] },
      { l:"12 ÷ n", r:"n ÷ 12", an:"S", at:12, n:3, wy:["When n is 3 they are 4 and 1/4: one is the other turned upside down", ["Because 12 is larger than n", "Try 24: 0.5 and 2. They aren’t the same either."], ["Because dividing can be swapped", "One pair that fails shows that it can’t: 4 isn’t 1/4."]] }
    ] };
  /* a bank of pairs: the first and last go together */
  const EZ = [{ op:"×", N:[25, 7, 4] }, { op:"×", N:[5, 9, 2] }, { op:"×", N:[2, 17, 5] }, { op:"×", N:[4, 13, 25] }, { op:"×", N:[20, 8, 5] }, { op:"×", N:[50, 9, 2] }, { op:"+", N:[17, 36, 3] }, { op:"+", N:[28, 45, 72] }, { op:"+", N:[64, 19, 36] }, { op:"+", N:[125, 38, 75] }];
  const WM = [
    { E:"6x ÷ 2x", sd:"3x", V:{ x:5 }, wh:["The x’s make a pair that is 1, so no x is left", ["6 ÷ 2 isn’t 3", "It is. The number part is right."], ["You can’t divide by a letter", "You can, as long as it isn’t 0."]] },
    { E:"5a ÷ 5a", sd:"0", V:{ a:4 }, wh:["A number divided by itself is 1, not 0", ["5 ÷ 5 is 0", "How many 5s fit in 5? One."], ["The a should still be there", "The a’s make a pair that is 1 too."]] },
    { E:"6ab ÷ 3b", sd:"2ab", V:{ a:4, b:5 }, wh:["The b’s make a pair that is 1, so the b has gone", ["6 ÷ 3 isn’t 2", "It is. The number part is right."], ["The a should have gone too", "There is no a underneath to pair it with."]] },
    { E:"8x ÷ 16", sd:"2x", V:{ x:4 }, wh:["It was turned round: 16 ÷ 8 is 2, but 8 ÷ 16 is a half", ["The x should have gone", "There is no x in 16 to pair it with."], ["8 can’t be divided by 16", "It can: each share is a half."]] },
    { E:"10xy ÷ 4y", sd:"6x", V:{ x:3, y:2 }, wh:["10 − 4 is 6, but the numbers have to be divided", ["The y should still be there", "The y’s make a pair that is 1."], ["10 can’t be divided by 4", "It can: 10 ÷ 4 is 5/2."]] },
    { E:"12x ÷ 4x", sd:"8", V:{ x:5 }, wh:["12 − 4 is 8, but the numbers have to be divided", ["There should be an x: 8x", "The x’s make a pair that is 1. It is the 8 that is wrong."], ["12 ÷ 4 is 8", "4 × 8 is 32, not 12."]] } ];
  const NJ = [{ e:"3a × 2a + 4a", V:{ a:5 } }, { e:"3a × 2b + 4ab", V:{ a:5, b:2 } }, { e:"8ab ÷ 2b + 3a", V:{ a:5, b:2 } }, { e:"10x − 5x ÷ 2", V:{ x:4 } }, { e:"12xy ÷ 4x − y", V:{ x:5, y:4 } }, { e:"2n × 4n − 3n^2", V:{ n:3 } }, { e:"6ab ÷ 3a + 5a", V:{ a:3, b:4 } }, { e:"5m × 2n − 3m × n", V:{ m:4, n:3 } }];
  const jcp = z => JSON.parse(JSON.stringify(z));
  function mk1(l){
    if(l === "sweet"){ const o = Math.random(); if(o < .55){ const [a, b] = pick2([2, 3, 4, 5, 6], [3, 4, 5, 6, 7]); return { k:"sw", op:"×", a:Math.min(a, b), b:Math.max(a, b) }; } if(o < .7){ const [a, b] = pick2([3, 4, 5, 6, 7, 8], [2, 3, 4, 5]); return { k:"sw", op:"+", a:Math.max(a, b), b:Math.min(a, b) }; } const b = rnd(2, 4), a = b + rnd(2, 5); return { k:"ct", op:"−", a, b }; }
    if(l === "mild"){ if(Math.random() < .3){ const [a, b] = pick([[6, 2], [8, 2], [10, 2], [12, 2], [6, 3], [9, 3], [12, 3], [8, 4], [12, 4]]); return { k:"ct", op:"÷", a, b }; } const i = rnd(0, PAIRS.mild.length - 1), z = PAIRS.mild[i]; return { k:"sl", A:z.l, B:z.r, an:z.an, at:z.at, n:z.n, i, b:"mild" }; }
    if(l === "med"){ const m = rnd(2, 5), x = rnd(2, 4), c = m * x + rnd(1, 9); return { k:"mv", c, m, L:pick(LT1), n:x }; }
    if(Math.random() < .5){ const i = rnd(0, PAIRS.spicy.length - 1), z = PAIRS.spicy[i]; return { k:"sl", A:z.l, B:z.r, an:z.an, at:z.at, n:z.n, i, b:"spicy" }; }
    const [p, q] = pick2([2, 3, 4, 5, 6]); return { k:"od", p, q, L:pick(LT1), x:rnd(0, 3) };
  }
  function mk2(l){
    if(l === "sweet"){ const d = until(() => [rnd(2, 5), rnd(2, 4), rnd(2, 4)], z => z[0] !== z[2] && z[0] * z[1] * z[2] <= 48, [2, 3, 4]); return { k:"bx", d }; }
    if(l === "mild"){ const z = jcp(pick(EZ)); if(Math.random() < .5) z.N.reverse(); return { k:"ez", op:z.op, N:z.N }; }
    if(l === "med"){ const c = rnd(2, 5), m = until(() => rnd(2, 5), z => z * c <= 16 && !(z === 2 && c === 2), 3); return { k:"tx", c, m, L:pick(LT1), n:pick([4, 5, 10]) }; }
    return Math.random() < .55 ? { k:"sg", op:"−", N:pick([[20, 8, 5], [18, 7, 4], [15, 6, 2], [16, 9, 3], [20, 9, 6]]) } : { k:"sg", op:"÷", N:pick([[24, 4, 2], [12, 6, 2], [18, 6, 3], [24, 6, 2]]) };
  }
  function mk3(l){
    const [la, lb] = pick(LP);
    if(l === "sweet"){ const p = rnd(2, 4), q = rnd(1, 3); return { k:"ab", p, q, la, lb, a:4, b:3 }; }
    if(l === "mild"){ const p = rnd(2, 5), q = rnd(2, p === 2 ? 4 : 3); return { k:"aa", p, q, L:pick(LT1), a:p === 2 && q === 2 ? 5 : pick([3, 4]) }; }
    if(l === "med"){ const F = until(() => { const n = [rnd(2, 5), rnd(2, 5), rnd(2, 5)]; return n; }, z => z[0] * z[1] * z[2] <= 60 && new Set(z).size > 1, [2, 3, 4]), ng = Math.random() < .3, m = rnd(0, 2), t = [la, lb]; return { k:"th", F:[0, 1, 2].map(i => (ng && i === 0 ? "−" : "") + F[i] + (i === m ? "" : t.shift())), V:{ [la]:2, [lb]:5 } }; }
    const f = rnd(2, 5), g = until(() => rnd(2, 6), z => z !== f, f + 1), sq = Math.random() < .3; return sq ? { k:"ms", T:`${f * g}${la}^2`, F:`${f}${la}`, V:{ [la]:5 } } : { k:"ms", T:`${f * g}${la}${lb}`, F:`${f}${pick([la, lb])}`, V:{ [la]:2, [lb]:5 } };
  }
  function mk4(l){
    const L = pick(LT1);
    if(l === "sweet"){ const d = rnd(2, 5), m = until(() => rnd(2, 6), z => z * d <= 16 && z !== d, d === 2 ? 3 : 2); return { k:"sh", n:m * d, d, L, v:pick([5, 10]) }; }
    if(l === "mild"){ const d = rnd(2, 5), m = until(() => rnd(2, 6), z => z * d <= 16 && z !== d, d === 2 ? 3 : 2); return { k:"ft", n:m * d, d, L, v:5 }; }
    if(l === "med"){ const [x, y] = pick(LP), g = pick([2, 3, 4, 5]), [n1, d1] = until(() => [rnd(2, 7), rnd(1, 5)], z => gcdT(z[0], z[1]) === 1 && z[0] !== z[1], [3, 2]), o = Math.random(), top = o < .7 ? [x, y] : [x], bot = [o < .35 ? y : x]; return { k:"pr", n:g * n1, d:g * d1, vt:top, vb:bot, V:{ [x]:5, [y]:4 } }; }
    return { k:"wm", i:rnd(0, WM.length - 1) };
  }
  /* one term made by × or ÷, and one lot of the same thing: never fewer than 1 left, and never more than 14 */
  function mxq(k, f, U, v){ return until(() => { const q = rnd(2, 3), m = rnd(2, 6), p = f === "÷" ? m * q : m, w = f === "÷" ? m : f === "×" ? m * q : m, s = pick(["+", "−"]), r = rnd(2, 10), fst = s === "−" ? w > r ? 1 : 0 : rnd(0, 1); return { k, f, p, q, s, r, fst, U, v, w }; }, z => { const e = z.s === "+" ? z.r + z.w : Math.abs(z.r - z.w), lr = lrV(z); return z.r !== z.w && e >= 2 && e <= 13 && z.p <= 12 && z.r <= 10 && (!z.f || z.fst || !near(lr, e)) && z.w <= 12; }, { k, f:"÷", p:6, q:2, s:"−", r:10, fst:0, U, v, w:3 }); }
  /* what someone gets who works from left to right */
  const lrV = z => { const a = z.f === "÷" ? z.p / z.q : z.f === "×" ? z.p * z.q : z.p; if(z.fst) return z.s === "+" ? a + z.r : a - z.r; const b = z.s === "+" ? z.r + z.p : z.r - z.p; return z.f === "÷" ? b / z.q : z.f === "×" ? b * z.q : b; };
  function mk5(l){
    if(l === "sweet"){ const z = mxq("nm", "", rnd(3, 9), 0); delete z.w; return z; }
    if(l === "mild"){ const z = mxq("nm", pick(["×", "÷"]), pick([4, 5, 6, 7]), 0); delete z.w; return z; }
    if(l === "med"){ const z = mxq("mx", pick(["×", "÷", "÷"]), pick(LT1), 5); delete z.w; return z; }
    const z = jcp(pick(NJ)); return { k:"nj", e:z.e, V:z.V };
  }
  const LEVS = ["sweet", "mild", "med", "spicy"];
  function makeQ(tab, set){ const l = set.lev === "mix" ? pick(LEVS) : set.lev, q = [mk1, mk2, mk3, mk4, mk5][tab - 1](l); q.tab = tab; q.l = l; return q; }
  const P0 = (b, i) => { const z = PAIRS[b][i]; return { k:"sl", A:z.l, B:z.r, an:z.an, at:z.at, n:z.n, i, b }; };
  const FIRST = {
    1:{ sweet:{ k:"sw", op:"×", a:3, b:5 }, mild:P0("mild", 1), med:{ k:"mv", c:8, m:3, L:"x", n:2 }, spicy:{ k:"od", p:2, q:3, L:"n", x:3 } },
    2:{ sweet:{ k:"bx", d:[4, 3, 2] }, mild:{ k:"ez", op:"×", N:[25, 7, 4] }, med:{ k:"tx", c:2, m:3, L:"x", n:5 }, spicy:{ k:"sg", op:"−", N:[20, 8, 5] } },
    3:{ sweet:{ k:"ab", p:3, q:2, la:"a", lb:"b", a:4, b:3 }, mild:{ k:"aa", p:3, q:2, L:"a", a:4 }, med:{ k:"th", F:["2a", "3b", "4"], V:{ a:2, b:5 } }, spicy:{ k:"ms", T:"12ab", F:"3a", V:{ a:2, b:5 } } },
    4:{ sweet:{ k:"sh", n:12, d:4, L:"x", v:5 }, mild:{ k:"ft", n:12, d:4, L:"x", v:5 }, med:{ k:"pr", n:12, d:8, vt:["x", "y"], vb:["x"], V:{ x:5, y:4 } }, spicy:{ k:"wm", i:0 } },
    5:{ sweet:{ k:"nm", f:"", p:4, q:2, s:"+", r:3, fst:1, U:5, v:0 }, mild:{ k:"nm", f:"÷", p:6, q:2, s:"−", r:10, fst:0, U:4, v:0 }, med:{ k:"mx", f:"÷", p:6, q:2, s:"−", r:10, fst:0, U:"x", v:5 }, spicy:{ k:"nj", e:"3a × 2a + 4a", V:{ a:5 } } } };
  const DEFQ = {}; TABS.forEach(t => { DEFQ[t] = () => { const l = S.set.lev === "mix" ? "sweet" : S.set.lev; return Object.assign(jcp(FIRST[t][l]), { tab:t, l }); }; });
  const qSig = q => JSON.stringify(Object.assign({}, q, { l:0, own:0 })), okQ = () => ({ ok:true });
  const outcomeOf = () => ["MA4-ALG-C-01", "Generalises number properties to operate with algebraic expressions including expansion and factorisation"];
  /* the expression of a mixed question, and its parts */
  function mxE(q){
    const nm = typeof q.U === "number", lot = n => nm ? `${n} × ${q.U}` : `${n === 1 ? "" : n}${q.U}`, w = q.f === "÷" ? q.p / q.q : q.f === "×" ? q.p * q.q : q.p, C = q.f ? `${lot(q.p)} ${q.f} ${q.q}` : lot(q.p), O = lot(q.r), e = q.fst ? `${C} ${q.s} ${O}` : `${O} ${q.s} ${C}`, sg = q.s === "+" ? 1 : -1, tot = q.fst ? w + sg * q.r : q.r + sg * w; return { nm, lot, w, C, O, e, tot, W:lot(w), T:lot(tot), e2:q.fst ? `${lot(w)} ${q.s} ${O}` : `${O} ${q.s} ${lot(w)}` };
  }
  function derive(q){
    LET2.clear(); const R = {}, k = q.k;
    if(k === "ct"){ LET2.add("b"); R.L = "a"; R.L2 = "b"; R.E = [`a ${q.op} b`, `b ${q.op} a`]; } if(k === "sw") R.L = "a", LET2.add("b"); if(k === "sl"){ const Z = letA(q.A); letA(q.B, Z); R.L = Z[0]; if(Z[1]) LET2.add(Z[1]); }
    if(k === "mv" || k === "od" || k === "tx" || k === "aa" || k === "sh" || k === "ft") R.L = q.L; if(k === "bx"){ LET2.add("b"); R.L = "a"; }
    if(k === "ab"){ R.L = q.la; LET2.add(q.lb); } if(k === "pr"){ const z = q.vt.concat(q.vb); R.L = z[0]; z.forEach(l => { if(l !== z[0]) LET2.add(l); }); }
    if(k === "th" || k === "ms" || k === "nj" || k === "wm"){ const s = k === "th" ? q.F.join(" × ") : k === "ms" ? q.T : k === "wm" ? WM[q.i].E : q.e, Z = letA(s); R.L = Z[0]; Z.slice(1).forEach(l => LET2.add(l)); R.e = s; }
    if(k === "mx" || k === "nm"){ R.x = mxE(q); R.e = R.x.e; if(!R.x.nm) R.L = q.U; }
    if(k === "nj"){ R.T = readT(q.e); R.V1 = R.T.map(trV); R.J = colT(R.V1); }
    R.l2 = [...LET2]; return R;
  }
  /* the second letters of this question, again: Explore has its own */
  const letQ = () => { LET2.clear(); ((S.R || {}).l2 || []).forEach(l => LET2.add(l)); };
  /* =====================================================================
     THE STEPS. st0: the picture when a step arrives (else as it was) · stV(v): the picture after that choice · fin: the picture when nobody chose
     ===================================================================== */
  const REVEAL = [], fdOf = (id, z) => { if(!S.fd || S.fd.key !== qKey) S.fd = { key:qKey }; return S.fd[id] || (S.fd[id] = Object.assign({}, z || {})); };
  const Y = (words, why) => [words, Yes(why)];
  /* a step where a knob is slid: F keeps where it is and the numbers tried. end: where it stops */
  function slideD(id, F, z){
    const pls = (T, A) => { const o = T.slice(); (A || []).forEach(q => { if(!o.some(y => JSON.stringify(y) === JSON.stringify(q))) o.push(q); }); return o.slice(-5); }, f = () => fdOf(id, { L:Object.assign({}, z.L), tr:(z.tr || []).slice() }), T0 = () => pls(z.old ? z.old() : [], f().tr), S0 = () => F(f().L, { tr:T0(), hand:1 });
    return { st0:S0, hands:true, stV:v => v !== "a" || f().mv ? F(f().L, { tr:T0(), hand:1 }) : F(z.end || z.L, { tr:pls(T0(), z.add), hand:1 }), fin:() => F(z.end || z.L, { tr:pls(T0(), z.add), hand:1 }), onV:v => { f().mv = 0; if(v === "a" && z.end){ f().L = Object.assign({}, z.end); f().tr = pls(f().tr, z.add); } } };
  }
  const live = (add, tip) => add("live", "Explore", tip, liveD()), N = v => vs(v, 2), wkC = (e, L) => wkA(e, L), ltw = (A, m) => A.length < 2 ? A[0] : A.slice(0, -1).join(", ") + ` ${m || "and"} ` + A[A.length - 1];
  const callS = (add, id, tip, st0, q, opts, ok) => add(id, "What do you think?", tip || "There is no need to be sure yet.", { dur:700, st0, ask:{ q, keep:true, hold:true, ok, why:{}, opts } });
  const plE = (n, w) => n === 1 ? `1 ${w}` : `${n} ${w}s`, ms = (n, o) => Object.assign(o, { ms:n });

  const temS = (add, q, opts) => add("tm", "What would you say?", "A student has a reason.", { ask:askD(q, opts) });

  /* ---------------- tab 1: a rectangle turned ---------------- */
  function stepsSw(add, q, R, set){
    const { op, a, b } = q, tm = op === "×", tot = tm ? a * b : a + b, A = LX("a"), B = LX("b"), F = (th, tx, lt) => Object.assign({ m:"rc", op, a, b, th }, tx ? { tx } : {}, lt ? { lt:["a", "b"] } : {}), e1 = `${a} ${op} ${b} = ${tot}`, e2 = `${a} ${op} ${b} = ${b} ${op} ${a}`, wh = tm ? "rectangle" : "bar";
    if(tm){
      add("hm", "How many squares?", `${a} rows, with ${b} in each row.`, { dur:700, st0:F(0), ask:askD(`${a} rows of ${b}. How many squares?`, [Y(N(tot), `${e1}.`), [N(a + b), `That is ${a} + ${b}. There are ${a} rows, and each one has ${b}.`], [N(tot + b), `That would be ${a + 1} rows. Count the rows.`]]), stV:z => F(0, z === "a" ? [e1] : null), fin:() => F(0, [e1]), w:[LINE(e1, { gate:"hm" })] });
      add("tn", "Turn it", "A quarter turn. Nothing is added, and nothing is taken away.", { ask:ms(1500, askD("Turn the rectangle. What will it show?", [Y(`${b} rows of ${a}`, "each number goes round with its own side."), [`${a} rows of ${b}`, "That is before it turns. The rows become columns."], [`${b} rows of ${b}`, `Each row is as long as the ${a} was tall.`]])), stV:z => F(z === "a" ? 1 : 0, [e1]), fin:() => F(1, [e1]) });
    } else {
      add("hm", "How many squares?", `${a}, and then ${b} more.`, { dur:700, st0:F(0), ask:askD(`${a} and ${b}, end to end. How many squares?`, [Y(N(tot), `${e1}.`), [N(a * b), `That is ${a} × ${b}. Here they are end to end.`], [N(a - b), `That takes ${b} away.`]]), stV:z => F(0, z === "a" ? [e1] : null), fin:() => F(0, [e1]), w:[LINE(e1, { gate:"hm" })] });
      add("tn", "Turn it", "Right round. Nothing is added, and nothing is taken away.", { ask:ms(1500, askD("Turn the bar round. What will it show?", [Y(`${b}, and then ${a} more`, "the two parts have changed places."), [`${a}, and then ${b} more`, "That is before it turns."], [`${b}, and then ${a} fewer`, "Nothing is taken away."]])), stV:z => F(z === "a" ? 1 : 0, [e1]), fin:() => F(1, [e1]) });
    }
    add("sm", "How many now?", "Do you have to count again?", { ask:askD(`So how many squares are there now, in ${b} ${op} ${a}?`, [Y(`${tot}, the same as before`, "they are the same squares."), ["You can’t know until you count them", "You can count them, but nothing was added or taken away, so it has to be the same."], [tm ? "More, because there are more rows" : "Fewer, because the first part is smaller", tm ? "There are more rows, but each one is shorter." : "The first part is smaller, but the second part is larger."]]), stV:z => F(1, z === "a" ? [e2] : [e1]), fin:() => F(1, [e2]), w:[LINE(e2, { gate:"sm" })] });
    add("wy", "Does it work for any two numbers?", `${a} and ${b} are only one pair.`, { ask:askD("Why will it always work, whatever the two numbers are?", [Y(`Any ${wh} can be turned, and it still has the same squares in it`, "so it doesn’t matter what the two numbers are."), [`Because it worked for ${a} and ${b}`, "One pair that works isn’t every pair. You need a reason."], [tm ? "Because multiplying makes numbers larger" : "Because adding makes numbers larger", "That isn’t about the order. And it isn’t always true."]]) });
    add("lt", "Write it with letters", `${A} and ${B} stand for any two numbers.`, { dur:600, st0:F(0, null, 1), ask:ms(1500, askD(`${tm ? `${A} rows of ${B}, turned round` : `${A} and then ${B}, turned round`}. How do you write that they are the same?`, tm ? [Y(EQA("ab", "ba"), "any two numbers can be swapped when you multiply."), [EQA("ab", "a + b"), `Try ${a} and ${b}: ${a * b} isn’t ${a + b}.`], [EQA("ab", "b^2"), `Try ${a} and ${b}: ${a * b} isn’t ${b * b}.`]] : [Y(EQA("a + b", "b + a"), "any two numbers can be swapped when you add."), [EQA("a + b", "ab"), `Try ${a} and ${b}: ${a + b} isn’t ${a * b}.`], [EQA("a + b", "2a"), `Try ${a} and ${b}: ${a + b} isn’t ${2 * a}.`]])), stV:z => F(z === "a" ? 1 : 0, z === "a" ? [[tm ? "ab = ba" : "a + b = b + a", "g"]] : null, 1), fin:() => F(1, [[tm ? "ab = ba" : "a + b = b + a", "g"]], 1), w:[LINE(tm ? EQA("ab", "ba") : EQA("a + b", "b + a"), { gate:"lt", ans:true }), SENT(`This is the commutative property of ${tm ? "multiplication" : "addition"}: the numbers can be swapped.`, { gate:"lt" })] });
    live(add, "Choose a sign, slide the two numbers, and swap them.");
  }

  /* ---------------- tab 1: one that fails is enough ---------------- */
  function stepsCt(add, q, R, set){
    const { op, a, b } = q, mi = op === "−", E = R.E, A = LX("a"), B = LX("b"), L = { a, b }, v = mi ? a - b : a / b, w = mi ? b - a : b / a, T1 = `${a} ${op} ${b}`, T2 = `${b} ${op} ${a}`, wT = mi ? N(w) : `1/${v}`, F = (L1, o) => Object.assign({ m:"pr", E, L:L1 || L, n:2 }, mi ? {} : { fq:1 }, o || {}), lo = mi ? 0 : 1, hi = 12, e6 = { a:6, b:6 };
    if(q.l !== "sweet") callS(add, "gs", "", F(L, { n:0 }), `Is ${AX(E[0])} always the same as ${AX(E[1])}?`, shufBy(q, [["a", "Yes, always"], ["b", "Not always"], ["c", "No, never"]], "gs"), "b");
    add("on", "Try two numbers", `${A} is ${a} and ${B} is ${b}.`, { dur:700, st0:F(L, { n:1 }), ask:askD(`${T1} is ${v}. What is ${T2}?`, mi ? [Y(N(w), `go ${a} back from ${b}, past 0.`), [N(v), `That is ${T1}. Now you start at ${b}.`], ["You can’t do it", `You can. Go past 0, to ${N(w)}.`]] : [Y(FR("1", String(v)), `${b} shared into ${a} equal parts.`), [N(v), `That is ${T1}. Now it is ${b} that is shared.`], ["0", "Each part is small, but it isn’t nothing."]]), stV:z => F(L, { n:z === "a" ? 2 : 1 }), fin:() => F(L), w:[LINE(`${T1} = ${v}`, { gate:"on" }), LINE(`${T2} = ${mi ? N(w) : FR("1", String(v))}`, { gate:"on" })] });
    add("fd", "Find one of your own", `Slide ${A} and ${B} until you have two more numbers that give different answers.`, Object.assign({ dur:300, ask:askD("How many pairs like that do you need, to show that it isn’t always true?", [Y("One", "one pair that fails is enough."), ["Ten", "Ten would only say it ten times. The first one was enough."], ["Every pair there is", "You could never try them all, and you don’t need to."]]) }, slideD("fd", (Z, z) => F(Z, { sl:{ lo, hi }, tr:z.tr, hand:z.hand }), { L, tr:[Object.assign({}, L)] })));
    add("eq", "Is it ever the same?", "Slide until the two answers match.", Object.assign({ dur:300, back:q.l !== "sweet" ? calledBack("gs", { a:"yes, always", b:"not always", c:"no, never" }, "b") : null, ask:ms(900, askD(`When are ${AX(E[0])} and ${AX(E[1])} the same?`, [Y(`Only when ${A} and ${B} are the same number`, "then swapping them changes nothing."), ["Never", mi ? "Try 6 and 6: both are 0." : "Try 6 and 6: both are 1."], [mi ? `When ${B} is 0` : `When ${B} is 1`, mi ? "Try 5 and 0: 5 and −5." : "Try 4 and 1: 4 and a quarter."]])) }, slideD("eq", (Z, z) => F(Z, { sl:{ lo, hi }, tr:z.tr, hand:z.hand }), { L, tr:[Object.assign({}, L)], old:() => ((S.fd || {}).fd || { tr:[] }).tr, end:e6, add:[e6] })));
    if(set.tem) temS(add, `A student says ${AX(E[0])} can be swapped, “because 6 ${op} 6 is the same both ways”. What would you say?`, [Y(`One that works isn’t enough. Try ${a} and ${b}`, "it has to work for every pair."), ["That is right. It worked", `It worked for 6 and 6. It doesn’t for ${a} and ${b}.`], [`6 ${op} 6 isn’t the same both ways`, "It is. But that is only one pair."]]);
    if(set.what) add("wy", "What is the link between them?", `${T1} is ${v}, and ${T2} is ${wT}.`, { dur:300, st0:F(L), ask:askD("How are the two answers linked?", mi ? [Y("One is the opposite of the other", "they are the same distance from 0, on different sides."), [`They are always ${2 * v} apart`, `Here they are. With 6 and 5 they are only 2 apart.`], ["There is no link", `Look again at ${v} and ${N(w)}.`]] : [Y("One is the other turned upside down", `${v} is ${FR(String(v), "1")}, and the other is ${FR("1", String(v))}.`), ["One is the opposite of the other", `The opposite of ${v} is −${v}.`], ["There is no link", `Look again at ${v} and ${FR("1", String(v))}.`]]) });
    add("wh", "So what can you swap?", `Test each sign with ${a} and ${b}.`, { dur:300, st0:F(L), ask:askD("Which signs let you swap the two numbers?", [Y("+ and ×", "but not − or ÷."), ["All four", `${T1} isn’t the same as ${T2}.`], ["Only +", `${a} × ${b} and ${b} × ${a} are both ${a * b}. Turn a rectangle, and see.`]]), w:[SENT("You can swap the numbers when you add or multiply, but not when you take away or divide.", { gate:"wh" })] });
    live(add, "Choose a sign, slide the two numbers, and swap them.");
  }

  /* ---------------- tab 1: the same for every number? ---------------- */
  function stepsSl(add, q, R, set){
    const l = R.L, X = LX(l), Z = letA(q.A); letA(q.B, Z); const two = Z.length > 1, L = two ? { [Z[0]]:q.n, [Z[1]]:q.n2 } : { [l]:q.n }, E = [q.A, q.B], A = AX(q.A), B = AX(q.B), v = E.map(e => vA(e, L)), dv = /[÷/]/.test(q.A + q.B), lo = dv ? 1 : 0, hi = 12, F = (L1, o) => Object.assign({ m:"pr", E, L:L1 || L, n:2 }, o || {}), z = q.b ? PAIRS[q.b][q.i] : null, an = q.an, W = { a:"Yes, for every number", b:"Only for some numbers", c:"No, never" }, ok = { A:"a", S:"b", N:"c" }[an], same = near(v[0], v[1]), W0 = Object.keys(L).map(k => `${LX(k)} is ${N(L[k])}`).join(" and ");
    callS(add, "gs", "", F(L, { n:0 }), `Are ${A} and ${B} the same?`, shufBy(q, ["a", "b", "c"].map(k => [k, W[k]]), "gs"), ok);
    const vT = i => abV(v[i]), P2 = (x, y) => `${abV(x)} and ${abV(y)}`, wr = [[v[1], v[0]], [v[0], v[0]], [v[1], v[1]], [r6(v[0] + 1), v[1]], [v[0], r6(v[1] + 1)], [r6(v[0] + 2), r6(v[1] + 2)]].filter(y => !(near(y[0], v[0]) && near(y[1], v[1])));
    add("nu", "Try a number first", `${W0}.`, { dur:500, st0:F(L, { n:1 }), ask:askD(`${W0}. What are ${A} and ${B} worth?`, [Y(P2(v[0], v[1]), `${wkC(q.A, L)}, and ${wkC(q.B, L)}.`), ...wr.slice(0, 2).map(y => [P2(y[0], y[1]), near(y[0], v[0]) ? `Look at the second one again: ${wkC(q.B, L)}.` : `Look at the first one again: ${wkC(q.A, L)}.`])]), stV:y => F(L, { n:y === "a" ? 2 : 1 }), fin:() => F(L), w:[LINE(`${WN(L)} ${vT(0)} and ${vT(1)}`, { gate:"nu" })] });
    const at = q.at != null ? { [l]:q.at } : null, end = two ? null : an === "S" ? at : { [l]:q.n === 7 ? 8 : 7 };
    if(!two || q.lk) add("sl", "Try some more", `Slide ${ltw(Object.keys(L).map(LX))}.`, Object.assign({ dur:300, back:calledBack("gs", W, ok), ask:ms(900, askD(`What do you find?`, an === "A" ? [Y("They are the same every time", "for every number tried. Now it needs a reason."), ["They are different every time", `When ${W0}, they are both ${abV(v[0])}.`], [`They are the same only when ${W0}`, "Slide it to another number."]] : an === "S" ? [Y(q.at != null ? `They are the same only when ${X} is ${N(q.at)}` : "They are the same only for some numbers", "one number that fails is enough to show that they aren’t the same."), ["They are the same every time", `When ${W0}, they are ${P2(v[0], v[1])}.`], ["They are never the same", q.at != null ? `Try ${X} = ${N(q.at)}.` : "Slide it a little further."]] : [Y("They are never the same", "for every number tried."), ["They are the same every time", `When ${W0}, they are ${P2(v[0], v[1])}.`], ["They are the same for one number", "Slide all the way along and see."]])) }, slideD("sl", (Z1, y) => F(Z1, { sl:{ lo, hi }, tr:y.tr, hand:y.hand }), { L, tr:[Object.assign({}, L)], end, add:end ? [end] : [] })));
    if(z) add("wy", "Find the reason", an === "A" ? "You haven’t tried every number, so you need a reason." : "Look at what has changed places.", { ask:askD(an === "A" ? `Why are ${A} and ${B} the same, whatever ${X} is?` : `Why aren’t ${A} and ${B} always the same?`, [Y(lowQ(z.wy[0]), an === "A" ? "so they are two ways to write one expression." : `so they match only when ${X} is ${N(q.at)}.`), ...z.wy.slice(1)]), w:[an === "A" ? LINE(EQA(q.A, q.B), { gate:"wy", ans:true }) : SENT(`${A} and ${B} aren’t the same: they match only when ${X} is ${N(q.at)}.`, { gate:"wy" })] });
    else add("ed", "What can you say?", "", { ask:askD(`So what can you say about ${A} and ${B}?`, an === "A" ? [Y("They matched every time. Now find a reason", "numbers can’t test every number. Look for what has been swapped."), ["They matched, so that proves it", "It is strong evidence, but nobody can try every number."], ["You can’t say anything", "You can: no number that was tried makes them different."]] : [Y("They aren’t two ways to write the same thing", "one number that fails is enough."), ["They are the same", `When ${W0}, they are ${P2(v[0], v[1])}.`], ["You need to try every number first", "One that fails is enough."]]), w:[an === "A" ? SENT(`${A} and ${B} matched every time.`, { gate:"ed" }) : SENT(`${A} and ${B} aren’t the same.`, { gate:"ed" })] });
    live(add, "Choose a sign, slide the two numbers, and swap them.");
  }
  const lowQ = s => s;

  /* ---------------- tab 1: a term moves with its sign ---------------- */
  function stepsMv(add, q, R, set){
    const { c, m, L:l, n } = q, X = LX(l), t = `${m}${l}`, E0 = `${c} − ${t}`, E1 = `−${t} + ${c}`, A = { [l]:n }, v = c - m * n, F = o => Object.assign({ m:"pr", E:[E0, E1], L:A, n:0, hd:1 }, o || {}), T = AX(t);
    add("sy", "What goes with it?", `${AX(E0)}, but with the ${T} written first.`, { dur:700, st0:F(), ask:askD(`You want to write the ${T} first. What has to go with it?`, [Y("The minus sign", `the ${T} is what is taken away, wherever it is written.`), ["Nothing", `Then it would be ${AX(`${t} − ${c}`)}, and the ${c} would be taken away.`], [`The ${c}`, `The ${c} isn’t taken away, so it needs no minus sign.`]]) });
    add("nu", "Try a number first", `${X} is ${n}.`, { ask:askD(`${X} is ${n}. What is ${AX(E0)}?`, [Y(N(v), `${wkC(E0, A)}.`), [N(m * n - c), `That is ${AX(`${t} − ${c}`)}. Start with ${c}.`], [N((c - m) * n), `The × comes first: ${m} × ${n} = ${m * n}.`]]), stV:z => F(z === "a" ? { n:2 } : { n:1 }), fin:() => F({ n:2 }), w:[LINE(`${WN(A)} ${wkC(E0, A)}`, { gate:"nu" })] });
    add("wr", `Write the ${axT(t)} first`, `It has to be worth ${N(v)} as well.`, { ask:ms(900, askD(`Which one is the same as ${AX(E0)}?`, [Y(AX(E1), `with ${n} it is ${N(-m * n)} + ${c} = ${N(v)} too.`), [AX(`${t} − ${c}`), `With ${n} it is ${N(m * n - c)}, not ${N(v)}.`], [AX(`${c}${l} − ${m}`), `With ${n} it is ${N(c * n - m)}, not ${N(v)}. The numbers have been swapped, not the terms.`]])), stV:z => F({ n:2, hd:z === "a" ? 0 : 1 }), fin:() => F({ n:2, hd:0 }), w:[LINE(EQA(E0, E1), { gate:"wr", ans:true })] });
    add("wy", "Why is that allowed?", `${c} and ${axT(t)} can’t just change places, but this works.`, { ask:askD("Why does it work here?", [Y(`Taking ${T} away is the same as adding ${AX("−" + t)}, and adding can be swapped`, `${c} + (−${m * n}) is −${m * n} + ${c}.`), [`Because ${X} is a letter`, "A letter stands for a number, so the rules are the same."], [`It only works when ${X} is ${n}`, `Try ${X} = 1: ${N(c - m)} both times.`]]), w:[SENT("Each term takes its sign with it when it moves.", { gate:"wy" })] });
    if(set.tem) temS(add, `A student writes ${AX(`${c} − ${t}`)} as ${AX(`${t} − ${c}`)}, “because I only swapped them”. What would you say?`, [Y(`Try ${X} = ${n}`, `${N(v)} and ${N(m * n - c)} aren’t the same.`), ["That is right, because you can swap things", `You can swap what is added. Here the ${c} is now being taken away.`], ["You can never write it the other way round", `You can: ${AX(E1)}.`]]);
    live(add, "Choose a sign, slide the two numbers, and swap them.");
  }

  /* ---------------- tab 1: three the same, one different ---------------- */
  function stepsOd(add, q, R, set){
    const { p, q:m, L:l, x } = q, X = LX(l), S3 = [`${p} + ${m}${l}`, `${m}${l} + ${p}`, `${l} × ${m} + ${p}`], bad = `${m} + ${p}${l}`, E = S3.slice(); E.splice(x, 0, bad); const n = 10, A = { [l]:n }, V = E.map(e => vA(e, A)), v = p + m * n, w = m + p * n, CD = "ABCD", F = o => Object.assign({ m:"pr", E, L:A, n:0, let:1 }, o || {}), oth = [0, 1, 2, 3].filter(i => i !== x).map(i => CD[i]);
    callS(add, "cl", "Three of them are the same expression.", F(), "Three of these are the same. Which one is different?", [0, 1, 2, 3].map(i => [CD[i], CD[i]]), CD[x]);
    add("nu", "Try a number in all of them", `${X} is ${n}.`, { dur:300, st0:F({ n:1 }), ask:ms(900, askD(`${X} is ${n}. What is ${AX(S3[0])}?`, [Y(N(v), `${wkC(S3[0], A)}.`), [N((p + m) * n), `The × comes first: ${m} × ${n} = ${m * n}.`], [N(w), `That is ${AX(bad)}.`]])), stV:z => F({ n:z === "a" ? 2 : 1 }), fin:() => F({ n:2 }), w:[LINE(`${WN(A)} ${[0, 1, 2, 3].map(i => `${CD[i]} ${N(V[i])}`).join(", ")}`, { gate:"nu" })] });
    add("wh", "Which one is different?", "The number in each box is what it is worth.", { back:() => { const z = S.votes.cl; return z == null ? "" : ` You said ${z}.`; }, ask:{ q:"So which one is different?", ms:900, keep:true, ok:CD[x], opts:[0, 1, 2, 3].map(i => [CD[i], CD[i]]), why:Object.fromEntries([0, 1, 2, 3].map(i => [CD[i], i === x ? Yes(`it is ${w}, and the others are ${v}.`) : `${CD[i]} is ${v}, and so are two others.`])) }, stV:z => F(z === CD[x] ? { n:2, hi:x } : { n:2 }), fin:() => F({ n:2, hi:x }) });
    add("wy", "What went wrong in it?", `${AX(S3[0])}, and ${AX(bad)}.`, { ask:askD(`${ltw(oth)} have been swapped too. Why is that all right, and ${CD[x]} isn’t?`, [Y(`In ${CD[x]}, a number that is added has swapped with one that multiplies`, `now there are ${p} groups of ${X}, and not ${m}.`), [`In ${CD[x]}, the letter isn’t first`, `It isn’t first in ${AX(S3[0])} either.`], [`${CD[x]} should have a × sign in it`, `${AX(`${p}${l}`)} means ${p} × ${X} already.`]]) });
    add("ru", "Say the rule", "It has to fit all four.", { ask:askD("What can you swap?", [Y("The two things that are added, or the two things that are multiplied", "but never one with the other."), ["Any two numbers", `Swapping the ${p} and the ${m} changed it from ${v} to ${w}.`], ["Only the first and the last", `In ${AX(S3[2])} it is the ${m} and the ${X} that have been swapped.`]]), w:[LINE(`${AX(S3[0])} = ${AX(S3[1])} = ${AX(S3[2])}`, { gate:"ru", ans:true }), SENT("Swap what is added, or swap what is multiplied, but never one with the other.", { gate:"ru" })] });
    live(add, "Choose a sign, slide the two numbers, and swap them.");
  }

  /* ---------------- tab 2: a box of cubes ---------------- */
  function stepsBx(add, q, R, set){
    const [p, m, r] = q.d, tot = p * m * r, F = (cut, gp, tx) => Object.assign({ m:"bx", d:q.d, cut, gp }, tx ? { tx } : {}), a1 = `${p} × (${m} × ${r}) = ${tot}`, a2 = `(${p} × ${m}) × ${r} = ${tot}`;
    add("s1", "Cut it one way", `${p} slices, all the same.`, { dur:900, st0:F(null, 0), ask:ms(1200, askD(`Cut the box into ${p} slices, each ${m} by ${r}. How many cubes are in one slice?`, [Y(N(m * r), `${m} × ${r} = ${m * r}.`), m + r !== m * r ? [N(m + r), `That adds. A slice is ${m} rows of ${r}.`] : [[2 * m * r, "That is two slices."], [p, "That is how many slices there are."], [6, "Count one slice again."]].filter(z => z[0] !== m * r && z[0] !== tot).map(z => [N(z[0]), z[1]])[0], [N(tot), "That is the whole box."]])), stV:z => F(0, z === "a" ? 1 : 0), fin:() => F(0, 1) });
    add("t1", "How many altogether?", `${p} slices of ${m * r}.`, { ask:askD(`${p} slices, with ${m * r} cubes in each. How many cubes altogether?`, [Y(N(tot), `${p} × ${m * r} = ${tot}.`), [N(p + m * r), `That is ${p} + ${m * r}. There are ${p} slices.`], [N(tot + m * r), `That would be ${p + 1} slices.`]]), stV:z => F(0, 1, z === "a" ? [a1] : null), fin:() => F(0, 1, [a1]), w:[LINE(a1, { gate:"t1" })] });
    add("s2", "Cut it another way", "Put it back together, and cut it into layers.", { dur:900, st0:F(null, 0, [a1]), ask:ms(1400, askD(`Now ${r} layers, each ${p} by ${m}. How many cubes altogether?`, [Y(`${tot}, the same as before`, `${r} layers of ${p * m}: ${r} × ${p * m} = ${tot}.`), ["You can’t know until you count them", "You can count them, but it is the same box."], [N(p * m), "That is one layer."]])), stV:z => F(z === "a" ? 2 : null, z === "a" ? 1 : 0, z === "a" ? [a1, a2] : [a1]), fin:() => F(2, 1, [a1, a2]), w:[LINE(a2, { gate:"s2" })] });
    add("wy", "Why is it the same?", "Look at the two lines under the box.", { ask:askD(`Why do ${p} × (${m} × ${r}) and (${p} × ${m}) × ${r} have to be the same?`, [Y("It is the same box, cut in a different way", "so it works for a box of any size."), ["The two ways use different numbers", `They use the same three: ${p}, ${m} and ${r}.`], [`Because ${tot} is an even number`, "A box of 27 cubes works as well."]]) });
    add("br", "Do you need the brackets?", `${p} × ${m} × ${r}, with no brackets.`, { ask:askD(`${p} × ${m} × ${r}. Which two do you have to multiply first?`, [Y("It doesn’t matter", `so ${p} × ${m} × ${r} needs no brackets.`), ["The first two", `You can, but you can start with ${m} × ${r} as well.`], ["The two largest", "You can, but you don’t have to."]]) });
    add("lt", "Write it with letters", `${LX("a")}, ${LX("b")} and ${LX("c")} stand for any three numbers.`, { ask:askD("Which one says that the grouping doesn’t matter?", [Y(EQA("(ab)c", "a(bc)"), "multiply the first two first, or the last two first."), [EQA("(ab)c", "ab + c"), `Try 2, 3 and 4: 24 isn’t 10.`], [EQA("a(bc)", "ab + ac"), `Try 2, 3 and 4: 24 isn’t 14.`]]), w:[LINE(EQA("(ab)c", "a(bc)"), { gate:"lt", ans:true }), SENT("This is the associative property of multiplication: the grouping doesn’t matter. Addition has it too.", { gate:"lt" })] });
    live(add, "Change the box, and cut it in different ways.");
  }

  /* ---------------- tab 2: an easier order ---------------- */
  function stepsEz(add, q, R, set){
    const { op, N:M } = q, [a, b, c] = M, tm = op === "×", f = (x, y) => tm ? x * y : x + y, k = f(a, c), tot = f(k, b), w = tm ? "multiply" : "add", F = (sw, gr, tx) => Object.assign({ m:"fa", T:M.map(String), op, pT:sw ? [0, 2, 1] : [0, 1, 2] }, gr ? { gr:[[0, 2, String(k)]] } : {}, tx ? { tx } : {}), e = `${a} ${op} ${b} ${op} ${c}`, e2 = `${a} ${op} ${c} ${op} ${b}`;
    add("pk", "Look before you start", "Which two go well together?", { dur:700, st0:F(0), ask:askD(`${e}. Which two would you ${w} first, to make it easy?`, [Y(`${a} and ${c}`, `${a} ${op} ${c} = ${k}.`), [`${a} and ${b}`, `It works, but ${f(a, b)} ${op} ${c} is harder.`], [`${b} and ${c}`, `It works, but ${a} ${op} ${f(b, c)} is harder.`]]) });
    add("sw", `The ${b} is in the way`, `${a} and ${c} aren’t next to each other.`, { ask:ms(1200, askD(`How can you ${w} ${a} and ${c} first?`, [Y(`Swap the ${b} and the ${c}`, `you can swap when you ${w}, so the answer stays the same.`), [`Leave the ${b} out`, "Then it is a different question."], ["You can’t. You have to go from left to right", `You can, but you don’t have to. When you ${w}, you can swap and group.`]])), stV:z => F(z === "a" ? 1 : 0), fin:() => F(1), w:[LINE(`${e} = ${e2}`, { gate:"sw" })] });
    add("vl", "Work it out", `${a} ${op} ${c} first.`, { ask:askD(`So what is ${e}?`, [Y(N(tot), `${k} ${op} ${b} = ${tot}.`), [N(k), `That is only ${a} ${op} ${c}. The ${b} is still to come.`], [N(tm ? k + b : k * 1 + b + 10), tm ? `That adds the ${b}. It should be multiplied.` : `${k} + ${b} is ${tot}.`]]), stV:z => F(1, z === "a" ? 1 : 0, z === "a" ? [[`${k} ${op} ${b} = ${tot}`, "g"]] : null), fin:() => F(1, 1, [[`${k} ${op} ${b} = ${tot}`, "g"]]), w:[LINE(`${k} ${op} ${b} = ${tot}`, { gate:"vl", ans:true })] });
    add("wy", "What did you use?", "You did two things to it.", { ask:askD("Why were you allowed to do that?", [Y("The numbers can be swapped, and then grouped", `when you ${w}, neither one changes the answer.`), [`Because ${k} is easy to use`, "That is why you wanted to. It isn’t why it is allowed."], ["You can always change the order", `Not always. 8 − 3 isn’t 3 − 8.`]]) });
    if(set.what) add("no", "Would it work here?", tm ? "The same idea, with ÷." : "The same idea, with −.", { ask:tm ? askD("40 ÷ 4 ÷ 2. Can you do the 4 ÷ 2 first?", [Y("No. It would be 20, not 5", "40 ÷ 4 is 10, and 10 ÷ 2 is 5."), ["Yes. It is 20 both ways", "Go from left to right: 40 ÷ 4 = 10, and 10 ÷ 2 = 5."], ["Yes, because 4 ÷ 2 is easy", "It is easy, but it changes the answer: 40 ÷ 2 is 20, not 5."]]) : askD("50 − 20 − 10. Can you do the 20 − 10 first?", [Y("No. It would be 40, not 20", "50 − 20 is 30, and 30 − 10 is 20."), ["Yes. It is 40 both ways", "Go from left to right: 50 − 20 = 30, and 30 − 10 = 20."], ["Yes, because 20 − 10 is easy", "It is easy, but it changes the answer: 50 − 10 is 40, not 20."]]), w:[SENT(`You can’t group ${tm ? "÷" : "−"} like that.`, { gate:"no" })] });
    live(add, "Change the box, and cut it in different ways.");
  }

  /* ---------------- blocks: where they stand ---------------- */
  const inRows = (n, k, r0, c0) => Array.from({ length:n }, (_, i) => [(r0 || 0) + Math.floor(i / k), (c0 || 0) + i % k]);
  const bl = (l, at, rows, cols, o) => Object.assign({ m:"bl", l, at, k:"x".repeat(at.length), rows, cols }, o || {});

  /* ---------------- tab 2: 2 lots of 3x ---------------- */
  function stepsTx(add, q, R, set){
    const { c, m, L:l, n } = q, X = LX(l), t = c * m, A = { [l]:n }, M = `${m}${l}`, E = `${c} × ${M}`, F = (one, o) => bl(l, one ? inRows(t, t) : inRows(t, m), one ? 1 : c, one ? t : m, Object.assign({ mc:Math.max(t, 6), ml:M }, one ? {} : { lb:Array.from({ length:c }, (_, i) => [i, m, M]) }, o || {})), T = AX(`${t}${l}`);
    add("sy", "What does it mean?", `${AX(E)} is ${c} rows. Each row is ${AX(M)}.`, { dur:700, st0:F(0), ask:askD(`${AX(E)}. How many groups of ${X} is that?`, [Y(N(t), `${c} rows of ${m}.`), [N(c + m), `That is ${c} + ${m}. Count the blocks: ${c} rows, with ${m} in each.`], [N(t * c), `The ${c} has been used twice.`]]) });
    add("nu", "Try a number first", `${X} is ${n}.`, { dur:400, st0:F(0, { num:1, L:A }), ask:askD(`${X} is ${n}. What is ${AX(E)} worth?`, [Y(N(t * n), `${wkC(E, A)}.`), [N(c * m * c * n), `The ${c} has been used twice. ${AX(M)} is only ${m * n}.`], [N((c + m) * n), `That is ${c + m} groups of ${n}.`]]), stV:z => F(0, Object.assign({ num:1, L:A }, z === "a" ? { tx:[`${c} × ${m * n} = ${t * n}`] } : {})), fin:() => F(0, { num:1, L:A, tx:[`${c} × ${m * n} = ${t * n}`] }), w:[LINE(`${WN(A)} ${wkC(E, A)}`, { gate:"nu" })] });
    add("wr", "Put them in one row", "The same blocks, moved.", { dur:300, st0:F(0), ask:ms(1300, askD(`So what is the short way to write ${AX(E)}?`, [Y(T, `with ${n} it is ${t * n} too.`), [AX(`${c + m}${l}`), `With ${n} it would be ${(c + m) * n}, not ${t * n}.`], [AX(`${t} × ${c}${l}`), `The ${c} would be used twice.`]])), stV:z => F(z === "a" ? 1 : 0, z === "a" ? { tx:[[`${E} = ${t}${l}`, "g"]] } : {}), fin:() => F(1, { tx:[[`${E} = ${t}${l}`, "g"]] }), w:[LINE(`${AX(E)} = ${T}`, { gate:"wr", ans:true })] });
    add("gp", "What did you group?", `${AX(M)} is ${m} × ${X}.`, { ask:askD(`${c} × (${m} × ${X}) became (${c} × ${m}) × ${X}. What changed?`, [Y(`The two numbers are multiplied first, and then ${X}`, "the grouping changed, and the answer didn’t."), ["The order of the letters and numbers", `They are in the same order: ${c}, ${m}, ${X}.`], [`The ${c} went into the ${X} as well`, `Then it would be used twice. Only the ${m} is multiplied by it.`]]), w:[LINE(`${c} × (${m} × ${X}) = (${c} × ${m}) × ${X}`, { gate:"gp" })] });
    if(set.what) add("rv", "And the other way round?", `${AX(`${M} × ${c}`)}.`, { ask:askD(`What is ${AX(`${M} × ${c}`)}?`, [Y(`${T} as well`, "swap first, and then group."), [AX(`${m}${l}^2`), `That is ${X} times itself. Here ${X} is there only once.`], [AX(`${m * 10 + c}${l}`), "That puts the numbers side by side."]]) });
    live(add, "Change the box, and cut it in different ways.");
  }

  /* ---------------- tab 2: where the grouping matters ---------------- */
  function stepsSg(add, q, R, set){
    const { op, N:M } = q, [a, b, c] = M, mi = op === "−", v1 = mi ? a - b - c : a / b / c, in2 = mi ? b - c : b / c, v2 = mi ? a - in2 : a / in2, j = mi ? b + c : b * c, e = `${a} ${op} ${b} ${op} ${c}`, g1 = `(${a} ${op} ${b}) ${op} ${c}`, g2 = `${a} ${op} (${b} ${op} ${c})`;
    const kk = w => Array.from({ length:a }, (_, i) => w === 1 ? i >= a - b - c ? "g" : "x" : w === 2 ? i >= a - in2 ? "g" : i >= a - b ? "o" : "x" : "x").join(""), F = mi ? (w, tx) => bl("1", inRows(a, 10), Math.ceil(a / 10), 10, Object.assign({ k:kk(w), l:"1" }, tx ? { tx } : {})) : (w, tx) => bl("1", w === 2 ? inRows(a, a / in2) : inRows(a, a / b), w === 2 ? in2 : b, w === 2 ? a / in2 : a / b, Object.assign({ k:Array.from({ length:a }, (_, i) => w && i < (w === 1 ? v1 : v2) ? "o" : "x").join(""), l:"1" }, tx ? { tx } : {}));
    add("g1", "The first two first", `${a} ${op} ${b} is ${mi ? a - b : a / b}.`, { dur:700, st0:F(0), ask:askD(`${g1}. What is it?`, [Y(N(v1), `${mi ? a - b : a / b} ${op} ${c} = ${v1}.`), [N(v2), `That is ${b} ${op} ${c} first.`], [N(mi ? a - b : a / b), `That is only the first step.`]]), stV:z => F(z === "a" ? 1 : 0, z === "a" ? [`${g1} = ${v1}`] : null), fin:() => F(1, [`${g1} = ${v1}`]), w:[LINE(`${g1} = ${v1}`, { gate:"g1" })] });
    add("g2", "The last two first", `${b} ${op} ${c} is ${in2}.`, { dur:500, st0:F(0, [`${g1} = ${v1}`]), ask:askD(`${g2}. What is it?`, [Y(N(v2), `${a} ${op} ${in2} = ${v2}.`), [N(v1), "That is the first one again. Do the brackets first."], [N(in2), "That is only what is in the brackets."]]), stV:z => F(z === "a" ? 2 : 0, z === "a" ? [`${g1} = ${v1}`, `${g2} = ${v2}`] : [`${g1} = ${v1}`]), fin:() => F(2, [`${g1} = ${v1}`, `${g2} = ${v2}`]), w:[LINE(`${g2} = ${v2}`, { gate:"g2" })] });
    add("wy", "Why are they different?", mi ? `The ${c} with an orange edge come off the ${b}, so they stay.` : `One row is ringed. ${b} ÷ ${c} = ${in2}, so there are only ${in2} rows.`, { ask:askD("Why is the second one larger?", mi ? [Y(`Only ${in2} is taken away, and not ${b} and ${c}`, `the ${c} is taken off the ${b}, so less comes off the ${a}.`), [`Because ${a} is larger`, `Both of them start with ${a}.`], [`It takes ${b} and ${c} away`, `That is the first one. It leaves only ${v1}.`]] : [Y(`${a} is divided by only ${in2}`, `the ${c} divides the ${b}, and not the ${a}.`), [`Because ${a} is larger`, `Both of them start with ${a}.`], [`It is divided by ${b} and then by ${c}`, `That is the first one. It is only ${v1}.`]]) });
    add("wh", "With no brackets", `${e}.`, { ask:askD(`So which one does ${e} mean?`, [Y(`${g1}`, "with only − or only ÷, go from left to right."), [`${g2}`, "Then it needs the brackets, to say so."], ["Either one, because it doesn’t matter", `${v1} isn’t ${v2}.`]]), w:[LINE(`${e} = ${v1}`, { gate:"wh", ans:true })] });
    if(set.what) add("tg", mi ? "How much comes off?" : "In one go", `${e}.`, { dur:300, st0:F(1, [`${g1} = ${v1}`, `${g2} = ${v2}`]), ask:askD(mi ? `${e}. How much is taken away altogether?` : `${e}. What one number could you divide ${a} by?`, [Y(N(j), mi ? `${b} and then ${c} more: ${a} − (${b} + ${c}).` : `${b} × ${c}: ${a} ÷ (${b} × ${c}).`), [N(in2), mi ? `That is ${b} − ${c}. They both come off.` : `${a} ÷ ${in2} is ${v2}, not ${v1}.`], [mi ? N(v1) : N(b + c), mi ? "That is what is left." : `${a} ÷ ${b + c} isn’t ${v1}.`]]), w:[LINE(`${e} = ${a} ${op} (${b} ${mi ? "+" : "×"} ${c})`, { gate:"tg" })] });
    live(add, "Change the box, and cut it in different ways.");
  }

  /* ---------------- tab 3: 3a by 2b ---------------- */
  function stepsAb(add, q, R, set){
    const { p, q:m, la, lb, a, b } = q, A = LX(la), B = LX(lb), L = { [la]:a, [lb]:b }, c1 = `${p === 1 ? "" : p}${la}`, c2 = `${m === 1 ? "" : m}${lb}`, t = p * m, ab = [la, lb].sort().join(""), E = `${c1} × ${c2}`, F = o => Object.assign({ m:"ti", p, q:m, la, lb, L }, o || {}), T = AX(`${t}${ab}`), P1 = p * a, P2 = m * b, bg = (v, k, l) => k === 1 ? `${LX(l)} is ${v}` : `${AX(`${k}${l}`)} is ${v}`;
    add("nu", "Try numbers first", `${A} is ${a} and ${B} is ${b}.`, { dur:800, st0:F({ nm:1 }), ask:askD(`${bg(P1, p, la)}, and ${bg(P2, m, lb)}. How many small squares are there?`, [Y(N(P1 * P2), `${P1} × ${P2} = ${P1 * P2}.`), [N(P1 + P2), `That is ${P1} + ${P2}: along the top and down the side.`], [N(a * b), `That is only ${A} by ${B}.`]]), w:[LINE(`${WN(L)} ${P1} × ${P2} = ${P1 * P2}`, { gate:"nu" })] });
    add("tl", "Cut it into tiles", `Cut across at every ${A}, and down at every ${B}.`, { ask:ms(1400, askD(`${AX(c1)} along the top, and ${AX(c2)} down the side. How many tiles?`, [Y(N(t), `${m === 1 ? "1 row" : `${m} rows`} of ${p}.`), [N(p + m === t ? t + 1 : p + m), p + m === t ? "Count the tiles." : `That is ${p} + ${m}. There ${m === 1 ? "is 1 row" : `are ${m} rows`} of ${p}.`], [N(t * 2), `Count the rows: ${m}, with ${p} in each.`]])), stV:z => F(z === "a" ? { cut:1 } : { nm:1 }), fin:() => F({ cut:1 }) });
    add("on", "Look at one tile", `It is ${A} by ${B}.`, { dur:400, st0:F({ cut:1, hot:1 }), ask:askD("What is the area of one tile?", [Y(AX(ab), `${A} × ${B}.`), [AX(`${la} + ${lb}`), `That goes along one side and down the other. The area is ${A} × ${B}.`], [AX(`2${ab}`), "There is only one tile of this size here."]]), stV:z => F({ cut:1, hot:1, lab:z === "a" ? 1 : 0 }), fin:() => F({ cut:1, hot:1, lab:1 }) });
    add("wr", "Write it short", `${plE(t, "tile")} of ${AX(ab)}.`, { dur:300, st0:F({ cut:1, lab:1 }), ask:askD(`So what is ${AX(E)}?`, [Y(T, `with the numbers in, it is ${wkC(`${t}${ab}`, L)}.`), [AX(p + m === t ? `${p}${m}${ab}` : `${p + m}${ab}`), p + m === t ? "That puts the numbers side by side." : `That adds the ${p} and the ${m}. With the numbers in it is ${(p + m) * a * b}, not ${P1 * P2}.`], [AX(`${t}${la} + ${lb}`), `With the numbers in it is ${t * a + b}, not ${P1 * P2}.`]]), stV:z => F({ cut:1, lab:1, tx:z === "a" ? [[`${E} = ${t}${ab}`, "g"]] : null }), fin:() => F({ cut:1, lab:1, tx:[[`${E} = ${t}${ab}`, "g"]] }), w:[LINE(`${AX(E)} = ${T}`, { gate:"wr", ans:true })] });
    if(set.tem && p + m !== t) temS(add, `A student writes ${AX(`${E} = ${p + m}${ab}`)}, “because ${p} + ${m} is ${p + m}”. What would you say?`, [Y(`Count the tiles. There are ${t}`, `${m === 1 ? "1 row" : `${m} rows`} of ${p}.`), ["That is right. Add the numbers", `Adding is for ${AX(`${p === 1 ? "" : p}${ab} + ${m === 1 ? "" : m}${ab}`)}. This is a rectangle.`], ["You can’t write it in one term", `You can. Every tile is the same, ${AX(ab)}.`]]);
    if(set.what && p > 1) add("wy", "What did you swap and group?", `${AX(m === 1 ? `${p} × ${la} × ${lb}` : `${p} × ${la} × ${m} × ${lb}`)}.`, { ask:askD("How can you do it with no picture?", [Y("Multiply the numbers together, and the letters together", m === 1 ? "when you multiply, you can group any way." : `swap the ${A} and the ${m}, and then group.`), ["Add the numbers, and multiply the letters", `That gives ${AX(`${p + m}${ab}`)}. Count the tiles again.`], ["Go from left to right, and stop at the first letter", "Everything that is multiplied has to be used."]]), w:[LINE(m === 1 ? `${p} × ${A} × ${B}` : `(${p} × ${m}) × (${A} × ${B})`, { gate:"wy" })] });
    live(add, "Change the rectangle, and see its tiles.");
  }

  /* ---------------- tab 3: 3a × 2a and 3a + 2a ---------------- */
  function stepsAa(add, q, R, set){
    const { p, q:m, L:l, a } = q, A = LX(l), L = { [l]:a }, c1 = `${p}${l}`, c2 = `${m}${l}`, t = p * m, s = p + m, E = `${c1} × ${c2}`, F = o => Object.assign({ m:"ti", p, q:m, la:l, lb:l, L }, o || {}), T = AX(`${t}${l}^2`), W = { a:`${t}${l}^2`, b:`${t}${l}`, c:`${t === s ? 2 : s}${l}^2` };
    callS(add, "cl", "", F(), `What is ${AX(E)}?`, shufBy(q, ["a", "b", "c"].map(k => [k, AX(W[k])]), "cl"), "a");
    add("nu", "Try a number first", `${A} is ${a}.`, { dur:500, st0:F({ nm:1 }), ask:askD(`${A} is ${a}. What is ${AX(E)} worth?`, [Y(N(p * a * m * a), `${p * a} × ${m * a} = ${p * a * m * a}.`), t === s ? [N(p * a), "That is only the length of one side."] : [N(t * a), `That is ${t} × ${a}. It uses the ${a} only once.`], [N(s * a), `That is ${p * a} + ${m * a}.`]]), w:[LINE(`${WN(L)} ${p * a} × ${m * a} = ${p * a * m * a}`, { gate:"nu" })] });
    add("on", "Cut it into tiles", `${t} tiles. Each one is ${A} by ${A}.`, { dur:900, st0:F({ cut:1, hot:1 }), ask:askD("What is the area of one tile?", [Y(AX(`${l}^2`), `${A} × ${A}.`), [AX(`2${l}`), `That is ${A} + ${A}. When ${A} is ${a}, a tile has ${a * a} small squares, not ${2 * a}.`], [A, "That is only the length of one side."]]), stV:z => F({ cut:1, hot:1, lab:z === "a" ? 1 : 0 }), fin:() => F({ cut:1, hot:1, lab:1 }) });
    add("wr", "Write it short", `${t} tiles of ${AX(`${l}^2`)}.`, { dur:300, st0:F({ cut:1, lab:1 }), back:calledBack("cl", { a:AX(W.a), b:AX(W.b), c:AX(W.c) }, "a"), ask:askD(`So what is ${AX(E)}?`, [Y(T, `with ${a} it is ${t} × ${a * a} = ${t * a * a}.`), [AX(W.b), `With ${a} it is only ${t * a}, not ${t * a * a}.`], [AX(W.c), t === s ? `There are ${t} tiles, not 2.` : `That adds the ${p} and the ${m}. There are ${t} tiles, not ${s}.`]]), stV:z => F({ cut:1, lab:1, tx:z === "a" ? [[`${E} = ${t}${l}^2`, "g"]] : null }), fin:() => F({ cut:1, lab:1, tx:[[`${E} = ${t}${l}^2`, "g"]] }), w:[LINE(`${AX(E)} = ${T}`, { gate:"wr", ans:true })] });
    add("pl", "Now add them", `${AX(`${c1} + ${c2}`)}, end to end.`, { dur:700, st0:F({ cut:1, lab:1, pl:1 }), ask:askD(`What is ${AX(`${c1} + ${c2}`)}?`, [Y(AX(`${s}${l}`), `${s} groups of ${A}.`), [AX(`${s}${l}^2`), `They only make a longer strip. There is no ${AX(`${l}^2`)} in it.`], [t === s ? AX(`${t}${l}^2 + ${s}`) : AX(`${t}${l}`), t === s ? "Count the strips." : `That is ${p} × ${m}. Here there are ${p} and ${m} more.`]]), w:[LINE(`${AX(`${c1} + ${c2}`)} = ${AX(`${s}${l}`)}`, { gate:"pl" })] });
    add("wy", `Why ${axT(`${l}^2`)} in one of them?`, `${T} and ${AX(`${s}${l}`)}.`, { ask:askD(`Why is there an ${AX(`${l}^2`)} in one, and only an ${A} in the other?`.replace(/an (?=<span class="nw eqn"><i class="lv xL">[bcdgjkpqtuvwyz])/g, "a "), [Y("× makes a rectangle, and + makes a longer strip", `the rectangle is ${A} wide and ${A} high in every tile.`), [`Because ${t} is larger than ${s}`, "The number in front doesn’t decide that."], ["Because the letters are the same", "They are the same in both."]]) });
    live(add, "Change the rectangle, and see its tiles.");
  }

  /* ---------------- tab 3: three terms ---------------- */
  function stepsTh(add, q, R, set){
    const F0 = q.F, V = q.V, E = F0.join(" × "), T = readT(E), t = trV(T[0]), out = tmS(t), ps = []; F0.forEach(s => { const m = /^([−]?\d*)([a-z]*)$/.exec(s); if(m[1]) ps.push(m[1]); m[2].split("").forEach(c => ps.push(c)); });
    const nI = ps.map((s, i) => /\d/.test(s) ? i : -1).filter(i => i >= 0), lI = ps.map((s, i) => /\d/.test(s) ? -1 : i).filter(i => i >= 0), pos = []; nI.concat(lI).forEach((i, k) => { pos[i] = k; }); const nums = nI.map(i => ps[i]), lets = lI.map(i => ps[i]), nv = t.p, ls = tmS(tmN(1, 1, t.v)), neg = nv < 0, pr = nums.map(s => s.replace("−", "−")).join(" × "), sum = nums.reduce((a, s) => a + Math.abs(+s.replace("−", "-")), 0), F = (o, g, tx) => Object.assign({ m:"fa", T:ps, op:"×" }, o ? { pT:pos } : {}, g ? { gr:[[0, nI.length, g > 0 ? String(N(nv)) : "?"], ...(g > 1 ? [[nI.length, ps.length, ls]] : [])] } : {}, tx ? { tx } : {});
    add("sy", "What can go together?", "Everything here is multiplied.", { dur:700, st0:F(0), ask:ms(1400, askD(`${AX(E)}. What can you put together?`, [Y("The numbers together, and the letters together", "when you multiply, you can swap and group any way you like."), ["Only things that are next to each other", "You can swap them first, because everything is multiplied."], ["Nothing, because the letters are different", "They can’t be added into one term, but they can be multiplied."]])), stV:z => F(z === "a" ? 1 : 0), fin:() => F(1), w:[LINE(`${pr} × ${lets.map(LX).join(" × ")}`, { gate:"sy" })] });
    add("nb", "The numbers", `${pr}.`, { ask:askD(`What is ${pr}?`, [Y(N(nv), neg ? "one minus sign, so it is negative." : "in any order."), [N(neg ? -nv : sum), neg ? "There is one minus sign, and nothing to undo it." : "That adds them."], [N(neg ? -sum : nv * 2), neg ? "That adds them." : `Do it again: ${nums[0]} × ${nums[1]} = ${+nums[0] * +nums[1]}.`]]), stV:z => F(1, z === "a" ? 1 : 0), fin:() => F(1, 1) });
    add("lt", "The letters", `${lets.map(LX).join(" × ")}.`, { ask:askD(`How do you write ${lets.map(LX).join(" × ")}?`, [Y(AX(ls), "side by side means multiplied."), [AX(lets.join(" + ")), "That adds them."], [AX(`2${ls}`), "Each letter is there only once."]]), stV:z => F(1, z === "a" ? 2 : 1), fin:() => F(1, 2) });
    add("wr", "Put it together", `${N(nv)} and ${AX(ls)}.`, { ask:askD(`So what is ${AX(E)}?`, [Y(AX(out), `check it below with ${ltw(Object.keys(V).map(k => `${LX(k)} = ${V[k]}`))}.`), [AX(`${N(neg ? -sum : sum)}${ls}`), "That adds the numbers."], [AX(`${N(nv)} + ${ls}`), "The number and the letters are multiplied, not added."]]), stV:z => F(1, 2, z === "a" ? [[`${E} = ${out}`, "g"]] : null), fin:() => F(1, 2, [[`${E} = ${out}`, "g"]]), w:[LINE(`${AX(E)} = ${AX(out)}`, { gate:"wr", ans:true })] });
    if(set.tem && nums.length > 1) temS(add, `A student gets ${AX(`${N(neg ? -sum : sum)}${ls}`)}, “because ${nums.map(s => s.replace("−", "")).join(" + ")} is ${sum}”. What would you say?`, [Y("Everything is multiplied, so multiply the numbers too", `${pr} = ${N(nv)}.`), ["That is right. Put the numbers together", "Yes, together, but by multiplying."], ["You can’t put the numbers together", "You can. When you multiply, you can swap and group."]]);
    const v = vA(out, V), W0 = Object.keys(V).map(k => `${LX(k)} is ${V[k]}`).join(" and ");
    add("ck", "Check it with numbers", `${W0}.`, { ask:askD(`${W0}. What are ${AX(E)} and ${AX(out)} worth?`, [Y(`Both are ${N(v)}`, `${wkC(out, V)}.`), [`${N(v)} and ${N(r6(v / 2))}`, `Work the second one out again: ${wkC(out, V)}.`], [`Both are ${N(r6(v + nv))}`, `${wkC(out, V)}.`]]), w:[LINE(`${WN(V)} ${wkC(E, V)}`, { gate:"ck" })] });
    live(add, "Change the rectangle, and see its tiles.");
  }

  /* ---------------- tab 3: what is missing? ---------------- */
  function stepsMs(add, q, R, set){
    const T = trV(readT(q.T)[0]), A = trV(readT(q.F)[0]), M = tmD(T, A), ms_ = tmS(M), nT = T.p, nA = A.p, nM = M.p, lT = tmS(tmN(1, 1, T.v)), lA = tmS(tmN(1, 1, A.v)), lM = tmS(tmN(1, 1, M.v)), rest = lM.split(""), P = [String(nA), String(nM), ...lA.split(""), ...rest], hd = P.map((_, i) => i === 1 || i >= 2 + lA.length), F = (k, tx) => Object.assign({ m:"fa", T:P.map((s, i) => hd[i] && !(k > 0 && i === 1 || k > 1) ? "?" : s), op:"×", gr:[[0, 2, String(nT)], [2, P.length, lT]] }, tx ? { tx } : {});
    add("nb", "Start with the numbers", `${nA} × ☐ = ${nT}.`, { dur:700, st0:F(0), ask:ms(800, askD(`${nA} times what is ${nT}?`, [Y(N(nM), `${nA} × ${nM} = ${nT}.`), [N(nT - nA), `${nA} + ${nT - nA} is ${nT}, but here they are multiplied.`], [N(nT * nA), `That is ${nT} × ${nA}. Go back the other way.`]])), stV:z => F(z === "a" ? 1 : 0), fin:() => F(1), w:[LINE(`${nA} × ${nM} = ${nT}`, { gate:"nb" })] });
    add("lt", "Then the letters", `${AX(lA)} × ☐ = ${AX(lT)}.`, { ask:ms(800, askD(`${AX(lA)} times what is ${AX(lT)}?`, [Y(AX(lM), `${AX(lA)} × ${AX(lM)} is ${AX(lT)}.`), [lM === lA ? AX("2") : AX(lA), lM === lA ? `${AX(lA)} × 2 is ${AX(`2${lA}`)}.` : `${AX(lA)} × ${AX(lA)} is ${AX(`${lA}^2`)}.`], [AX(lT), `Then ${AX(lA)} would be there once too often.`]])), stV:z => F(z === "a" ? 2 : 1), fin:() => F(2), w:[LINE(`${AX(lA)} × ${AX(lM)} = ${AX(lT)}`, { gate:"lt" })] });
    add("wr", "What goes in the box?", `${AX(q.F)} × ☐ = ${AX(q.T)}.`, { ask:askD("So what goes in the box?", [Y(AX(ms_), `${AX(`${q.F} × ${ms_}`)} = ${AX(q.T)}.`), [AX(`${nT - nA}${lM}`), `${nA} × ${nT - nA} is ${nA * (nT - nA)}, not ${nT}.`], [AX(`${nM}${lT}`), `The ${AX(lA)} is there already.`]]), stV:z => F(2, z === "a" ? [[`${q.F} × ${ms_} = ${q.T}`, "g"]] : null), fin:() => F(2, [[`${q.F} × ${ms_} = ${q.T}`, "g"]]), w:[LINE(`${AX(q.F)} × ${AX(ms_)} = ${AX(q.T)}`, { gate:"wr", ans:true })] });
    const V = q.V, W0 = Object.keys(V).map(k => `${LX(k)} is ${V[k]}`).join(" and "), v = vA(q.T, V), va = vA(q.F, V), vm = vA(ms_, V);
    add("ck", "Check it with numbers", `${W0}.`, { ask:askD(`${W0}. ${AX(q.F)} is ${N(va)}. What does ${AX(ms_)} have to be, to make ${N(v)}?`, [Y(N(vm), `${N(va)} × ${N(vm)} = ${N(v)}, and ${wkC(ms_, V)}.`), [N(v - va), `${N(va)} × ${N(v - va)} is much more than ${N(v)}.`], [N(vm + nM), `${N(va)} × ${N(vm + nM)} isn’t ${N(v)}.`]]), w:[LINE(`${WN(V)} ${N(va)} × ${N(vm)} = ${N(v)}`, { gate:"ck" })] });
    /* another pair with the same product */
    const o1 = nT % 2 === 0 && nA !== 2 && nM !== 2 ? 2 : 1, x = lT.replace(/\^2/, ""), s1 = `${o1 === 1 ? "" : o1}${rest[0]}`, s2 = `${nT / o1}${lA}`;
    if(set.what) add("ot", "Is there another pair?", `It has to make ${AX(q.T)}.`, { ask:askD(`Which other pair multiplies to make ${AX(q.T)}?`, [Y(AX(`${s1} × ${s2}`), "there are many pairs."), lA === lM ? [AX(`${q.F} × ${nM}`), `That makes ${AX(`${nT}${lA}`)}. There is only one ${LX(lA)} in it.`] : [AX(`${s1} × ${nT}${rest[0]}`), `That makes ${AX(tmS(trV(readT(`${s1} × ${nT}${rest[0]}`)[0])))}.`], [AX(`${nT - 1}${lA} + ${rest[0]}`), "That adds."]]) });
    live(add, "Change the rectangle, and see its tiles.");
  }

  /* ---------------- tab 4: share ---------------- */
  function stepsSh(add, q, R, set){
    const { n, d, L:l, v } = q, X = LX(l), m = n / d, E = `${n}${l} ÷ ${d}`, A = { [l]:v }, M = `${m === 1 ? "" : m}${l}`, F = (o, z) => bl(l, o ? inRows(n, m) : inRows(n, n), o ? d : 1, o ? m : n, Object.assign({ mc:n }, o ? { lb:o > 1 ? Array.from({ length:d }, (_, i) => [i, m, M, i ? "" : "g"]) : [] } : {}, z || {}));
    add("nu", "Try a number first", `${X} is ${v}.`, { dur:700, st0:F(0), ask:askD(`${X} is ${v}. What is ${AX(E)} worth?`, [Y(N(m * v), `${n * v} ÷ ${d} = ${m * v}.`), [N(m), `That is ${n} ÷ ${d}. There are ${n} groups of ${v} to share.`], [N(n * v - d), `That takes ${d} away.`]]), w:[LINE(`${WN(A)} ${n * v} ÷ ${d} = ${m * v}`, { gate:"nu" })] });
    add("dl", "Share them out", `${n} blocks into ${d} equal rows.`, { ask:ms(1500, askD(`Share ${AX(`${n}${l}`)} into ${d} equal rows. How many blocks in each row?`, [Y(N(m), `${n} ÷ ${d} = ${m}.`), [N(d), `That is how many rows there are.`], n - d === d || n - d === m ? [N(n), "That is all of them, in one row."] : [N(n - d), `That takes ${d} away. They have to be shared.`]])), stV:z => F(z === "a" ? 1 : 0), fin:() => F(1) });
    add("wr", "What is one row worth?", `Each row has ${plE(m, "block")} of ${X}.`, { ask:askD(`So what is ${AX(E)}?`, [Y(AX(M), `with ${v} it is ${m * v} too.`), [N(m), `That is how many blocks. Each one is worth ${X}.`], [AX(`${n - d}${l}`), `With ${v} it is ${(n - d) * v}, not ${m * v}.`]]), stV:z => F(z === "a" ? 2 : 1, z === "a" ? { tx:[[`${E} = ${M}`, "g"]] } : {}), fin:() => F(2, { tx:[[`${E} = ${M}`, "g"]] }), w:[LINE(`${AX(E)} = ${AX(M)}`, { gate:"wr", ans:true })] });
    add("wy", `Why is the ${axT(l)} still there?`, "Look at one row.", { ask:askD(`The ${n} was divided by ${d}. Why wasn’t the ${X}?`, [Y(`The blocks were shared, and each block is still a whole ${X}`, "there are fewer of them, not smaller ones."), [`Because you can’t divide a letter`, "You can. Here there was no need to."], [`Because ${X} is 1`, `${X} can be any number. Here it was ${v}.`]]) });
    if(set.what) add("br", "Write it with a bar", `${AX(E)}.`, { ask:askD(`Which one is the same as ${AX(E)}?`, [Y(AX(`${n}${l}/${d}`), "the bar means ÷."), [AX(`${d}/${n}${l}`), `That is ${d} divided by ${AX(`${n}${l}`)}.`], [AX(`${n}/${d}${l}`), `Then the ${X} would be underneath, and it would divide too.`]]), w:[LINE(`${AX(`${n}${l}/${d}`)} = ${AX(M)}`, { gate:"br" })] });
    live(add, "Choose what to divide, and what to divide by.");
  }

  /* ---------------- tab 4: how many fit? ---------------- */
  function stepsFt(add, q, R, set){
    const { n, d, L:l, v } = q, X = LX(l), m = n / d, E = `${n}${l} ÷ ${d}${l}`, A = { [l]:v }, D = `${d}${l}`, bcs = Array.from({ length:m }, (_, i) => [0, i * d, (i + 1) * d, D]), F = (o, z) => bl(l, o ? inRows(n, d) : inRows(n, n), o ? m : 1, o ? d : n, Object.assign({ mc:n }, o > 1 ? { lb:Array.from({ length:m }, (_, i) => [i, d, D]) } : {}, z || {})), W = { a:N(m), b:AX(`${m}${l}`), c:AX(`${n - d}${l}`) };
    callS(add, "cl", "", F(0), `What is ${AX(E)}?`, shufBy(q, ["a", "b", "c"].map(k => [k, W[k]]), "cl"), "a");
    add("nu", "Try a number first", `${X} is ${v}.`, { ask:askD(`${X} is ${v}. What is ${n * v} ÷ ${d * v}?`, [Y(N(m), `${m} groups of ${d * v} make ${n * v}.`), [N(m * v), `That is ${n * v} ÷ ${d}. Here you divide by ${d * v}.`], [N(n * v - d * v), "That takes away."]]), w:[LINE(`${WN(A)} ${n * v} ÷ ${d * v} = ${m}`, { gate:"nu" })] });
    add("ft", "How many fit?", `Take the blocks ${d} at a time.`, { ask:ms(1500, askD(`How many groups of ${AX(D)} are there in ${AX(`${n}${l}`)}?`, [Y(N(m), `${m} rows of ${AX(D)}.`), [N(d), `That is how many blocks are in each group.`], n - d === d || n - d === m ? [N(n), "That is how many blocks there are."] : [N(n - d), `That takes one group away.`]])), stV:z => F(z === "a" ? 2 : 0), fin:() => F(2) });
    add("wr", "Write the answer", `${m} rows.`, { back:calledBack("cl", W, "a"), ask:askD(`So what is ${AX(E)}?`, [Y(N(m), "that is how many fit."), [AX(`${m}${l}`), `With ${v} it would be ${m * v}, and it should be ${m}.`], [AX(`${n - d}`), "That takes away. How many fit?"]]), stV:z => F(2, z === "a" ? { tx:[[`${E} = ${m}`, "g"]] } : {}), fin:() => F(2, { tx:[[`${E} = ${m}`, "g"]] }), w:[LINE(`${AX(E)} = ${m}`, { gate:"wr", ans:true })] });
    if(set.tem) temS(add, `A student writes ${AX(`${E} = ${m}${l}`)}, “because the ${LX(l)} has to go somewhere”. What would you say?`, [Y(`The answer counts how many fit. It is just ${m}`, `with ${X} = ${v}, ${n * v} ÷ ${d * v} is ${m}.`), [`That is right. Keep the ${LX(l)}`, `With ${X} = ${v} it would be ${m * v}, but ${n * v} ÷ ${d * v} is ${m}.`], [`It should be ${AX(`${m}${l}^2`)}`, "Dividing doesn’t multiply the letters."]]);
    add("sl", `Where did the ${axT(l)} go?`, `Slide ${X}. The blocks get longer and shorter.`, Object.assign({ dur:400, ask:ms(700, askD(`Slide ${X}. Why is the answer always ${m}?`, [Y(`However long ${X} is, ${m} groups of ${AX(D)} fit`, `both are made of the same ${X}.`), [`Because ${X} is ${v}`, "Slide it to another number and count the rows."], [`Because the ${X} is 0`, `If ${X} were 0 there would be nothing to divide by.`]])) }, slideD("sl", (Z, z) => F(2, { L:Z, vx:10, num:1, tx:[`${N(n * Z[l])} ÷ ${N(d * Z[l])} = ${m}`], sl:{ lo:1, hi:10 }, hand:z.hand }), { L:A, end:{ [l]:v === 8 ? 9 : 8 } })));
    add("cm", "Share, or how many fit?", `${AX(`${n}${l} ÷ ${d}`)} and ${AX(E)}.`, { dur:400, st0:F(2), ask:askD(`Which one is ${AX(`${m}${l}`)}?`, [Y(AX(`${n}${l} ÷ ${d}`), `shared into ${d}, each part is ${AX(`${m}${l}`)}.`), [AX(E), `That is ${m}: how many fit.`], ["Both of them", `With ${v} they are ${m * v} and ${m}.`]]), w:[LINE(`${AX(`${n}${l} ÷ ${d}`)} = ${AX(`${m}${l}`)}`, { gate:"cm" })] });
    live(add, "Choose what to divide, and what to divide by.");
  }

  /* ---------------- tab 4: pairs that make 1 ---------------- */
  function stepsPr(add, q, R, set){
    const { n, d, vt, vb, V } = q, g = gcdT(n, d), n1 = n / g, d1 = d / g, st = (c, v) => `${c === 1 && v.length ? "" : c}${v.slice().sort().join("")}`, top = st(n, vt), bot = st(d, vb), E = `{${top}}/{${bot}}`, res = trV(readT(E)[0]), out = tmS(res), W0 = Object.keys(V).filter(k => vt.concat(vb).includes(k)).map(k => `${LX(k)} is ${V[k]}`).join(" and ");
    /* the tiles: the shared number and its partners, then the letters. A letter over the same letter stands in the same column */
    const T = [], B = [], pT = [], pB = [], pr = []; let c = 0; if(g > 1){ T.push(String(g)); pT.push(c); B.push(String(g)); pB.push(c); pr.push([0, 0]); c++; } let ex = 0; if(n1 > 1 || g === 1 && n > 1){ T.push(String(n1)); pT.push(c); ex = 1; } if(d1 > 1 || g === 1 && d > 1){ B.push(String(d1)); pB.push(c); ex = 1; } c += ex; const vt2 = vt.slice(), sh = vb.filter(l => vt2.includes(l)), t2 = vt.filter(l => !sh.includes(l)), b2 = vb.filter(l => !sh.includes(l)); sh.forEach(l => { pr.push([T.length, B.length]); T.push(l); pT.push(c); B.push(l); pB.push(c); c++; }); for(let i = 0; i < Math.max(t2.length, b2.length); i++){ if(t2[i]){ T.push(t2[i]); pT.push(c); } if(b2[i]){ B.push(b2[i]); pB.push(c); } c++; }
    const fL = [n1 > 1 ? `${n} = ${g} × ${n1}` : "", d1 > 1 ? `${d} = ${g} × ${d1}` : ""].filter(Boolean), nP = g > 1 ? 1 : 0, mg = [n1 > 1 && g > 1 ? String(n) : null, d1 > 1 && g > 1 ? String(d) : null], F = (k, o) => Object.assign({ m:"fa", T, B, pT, pB, dn:pr.slice(0, k) }, o || {});
    /* what is left moves together */
    const left = () => { const kT = T.map((_, i) => !pr.some(z => z[0] === i)), kB = B.map((_, i) => !pr.some(z => z[1] === i)), a = [], b = []; let i1 = 0, j1 = 0; T.forEach((_, i) => { a[i] = kT[i] ? i1++ : 0; }); B.forEach((_, i) => { b[i] = kB[i] ? j1++ : 0; }); return F(pr.length, { rm:1, pT:a, pB:b, nB:j1 ? 0 : 1, nT:i1 ? 0 : 1 }); };
    add("sy", "What do they share?", "Look for something that is on the top and on the bottom.", { dur:700, st0:F(0, { mg }), ask:ms(900, askD(`What do ${AX(top)} and ${AX(bot)} both have in them?`, [Y(ltw([...(g > 1 ? [`A ${g}`] : []), ...sh.map(l => `${g > 1 ? "a" : "A"} ${LX(l)}`)]).replace(/\b([Aa]) (?=8|11|18)/g, "$1n ").replace(/\b([Aa]) (<span class="nw eqn"><i class="lv [xy]L">[aefhilmnorsx]<)/g, "$1n $2"), g > 1 && fL.length ? `${fL.map(z => z.replace("=", "is")).join(", and ")}.` : "they are multiplied in both."), [g > 1 ? "Only a letter" : "A number", g > 1 ? `${n} and ${d} are both in the ${g} times table.` : `Only 1 goes into ${n} and ${d}.`], ["Nothing, because they are different", "They are different, but some of their factors are the same."]])), stV:z => F(0, z === "a" ? {} : { mg }), fin:() => F(0), w:g > 1 && fL.length ? [LINE(fL.join(", "), { gate:"sy" })] : [] });
    if(g > 1) add("nb", "The first pair", `${g} on the top, and ${g} on the bottom.`, { ask:ms(800, askD(`What is ${FR(String(g), String(g))} worth?`, [Y("1", `${g} ÷ ${g} = 1.`), ["0", `How many ${g}s fit in ${g}? One.`], [String(g), `${g} ÷ 1 is ${g}.`]])), stV:z => F(z === "a" ? 1 : 0), fin:() => F(1) });
    if(sh.length){ const l = sh[0], X = LX(l); add("lt", g > 1 ? "The second pair" : "The pair", `${X} on the top, and ${X} on the bottom.`, { ask:ms(800, askD(`${X} isn’t 0. What is ${AX(`${l}/${l}`)} worth?`, [Y("1", `any number divided by itself is 1.`), ["0", `Try ${X} = ${V[l]}: ${V[l]} ÷ ${V[l]} is 1.`], [`It depends on ${X}`, `Try any two numbers: 5 ÷ 5 and 8 ÷ 8.`]])), stV:z => F(z === "a" ? pr.length : nP), fin:() => F(pr.length) }); }
    const wr0 = near(n - d, n / d) || n <= d ? [st(n, t2), `The numbers have to be divided too: ${n} ÷ ${d}.`] : [st(n - d, t2), `That takes ${d} from ${n}. The numbers have to be divided.`], wr1 = sh.length ? tmS(tmM(res, tmN(1, 1, { [sh[0]]:1 }))) : `{${st(d1, b2)}}/{${st(n1, t2)}}`;
    add("wr", "What is left?", "Each pair is only a × 1, so it changes nothing.", { ask:ms(1200, askD(`So what is ${AX(E)}?`, [Y(AX(out), `multiplying by 1 changes nothing.`), [AX(wr0[0]), wr0[1]], [AX(wr1), sh.length ? `The ${LX(sh[0])} was in a pair that is 1, so it has gone.` : "That is upside down."]])), stV:z => z === "a" ? Object.assign(left(), { tx:[[`${E} = ${out}`, "g"]] }) : F(pr.length), fin:() => Object.assign(left(), { tx:[[`${E} = ${out}`, "g"]] }), w:[LINE(`${AX(E)} = ${AX(out)}`, { gate:"wr", ans:true })] });
    const vt1 = vA(top, V), vb1 = vA(bot, V), v = r6(vt1 / vb1);
    add("ck", "Check it with numbers", `${W0}.`, { ask:askD(`${W0}. ${AX(E)} is ${N(vt1)} ÷ ${N(vb1)}, which is ${abV(v)}. What is ${AX(out)} worth?`, [Y(`${up1(abV(v))} too`, `${wkC(out, V)}.`), [up1(abV(r6(v * 2))), `Work it out again: ${wkC(out, V)}.`], [up1(abV(r6(v + (near(v, 1) ? 2 : 1)))), `Work it out again: ${wkC(out, V)}.`]]), w:[LINE(`${WN(Object.fromEntries(Object.entries(V).filter(z => vt.concat(vb).includes(z[0]))))} ${N(vt1)} ÷ ${N(vb1)} ${eqV(v)}`, { gate:"ck" })] });
    live(add, "Choose what to divide, and what to divide by.");
  }

  /* ---------------- tab 4: what went wrong? ---------------- */
  function stepsWm(add, q, R, set){
    const z = WM[q.i], E = z.E, sd = z.sd, res = trV(readT(E)[0]), out = tmS(res), V = z.V, W0 = Object.keys(V).map(k => `${LX(k)} is ${V[k]}`).join(" and "), [n0, d0] = E.split(" ÷ "), v = vA(out, V), vs0 = vA(sd, V), a0 = vA(n0, V), b0 = vA(d0, V), F = (o, e1) => Object.assign({ m:"pr", E:[E, e1 || sd], L:V, n:0 }, o || {}), noL = !letA(sd).length;
    add("ts", "Test it with numbers", `${W0}.`, { dur:700, st0:F(), ask:askD(`${W0}. What is ${AX(E)} really worth?`, [Y(up1(abV(v)), `${N(a0)} ÷ ${N(b0)} ${eqV(v)}.`), [N(a0 - b0), `That is ${N(a0)} − ${N(b0)}.`], [N(r6(b0 / a0)) === N(v) ? N(v + 1) : up1(abV(r6(b0 / a0))), N(r6(b0 / a0)) === N(v) ? `How many ${b0}s fit in ${a0}?` : `That is ${N(b0)} ÷ ${N(a0)}.`]]), stV:y => F({ n:1 }), fin:() => F({ n:1 }), w:[LINE(`${WN(V)} ${N(a0)} ÷ ${N(b0)} ${eqV(v)}`, { gate:"ts" })] });
    add("cl", "And the answer given?", `Someone wrote ${AX(`${E} = ${sd}`)}.`, { ask:askD(noL ? `They wrote ${AX(sd)}. Can that be right?` : `They wrote ${AX(sd)}. What is that worth?`, noL ? [Y("No", `it should be ${N(v)}.`), ["Yes", `It is worth ${N(v)}, not ${sd}.`], ["You can’t tell", `You can: ${N(a0)} ÷ ${N(b0)} is ${N(v)}.`]] : [Y(`${N(vs0)}, so it can’t be right`, `it should be ${abV(v)}.`), [`${up1(abV(v))}, so it is right`, `${wkC(sd, V)}.`], ["You can’t tell", `Put the numbers in: ${wkC(sd, V)}.`]]), stV:y => F({ n:y === "a" ? 2 : 1 }), fin:() => F({ n:2 }), w:[LINE(`${AX(E)} ≠ ${AX(sd)}`, { gate:"cl" })] });
    add("wh", "What went wrong?", "Find the step that isn’t right.", { ask:askD(`What went wrong in ${AX(`${E} = ${sd}`)}?`, [Y(z.wh[0], "that is the slip."), ...z.wh.slice(1)]) });
    const W = [tmS(tmM(res, tmN(1, 1, { [R.L]:1 }))), tmS(tmM(res, tmN(2, 1))), String(+N(vA("7", {})))].filter(s => s !== out && s !== sd);
    add("fx", "Put it right", `${AX(E)}.`, { ask:ms(900, askD(`So what is ${AX(E)}?`, [Y(AX(out), `with the numbers in, it is ${abV(v)}.`), [AX(sd), "That is the answer that failed the test."], [AX(W[0]), `With the numbers in it is ${abV(vA(W[0], V))}, not ${abV(v)}.`]])), stV:y => y === "a" ? F({ n:2 }, out) : F({ n:2 }), fin:() => F({ n:2 }, out), w:[LINE(`${AX(E)} = ${AX(out)}`, { gate:"fx", ans:true })] });
    add("ti", "What would have helped?", "One quick thing to do every time.", { ask:askD("What is a good way to catch a slip like that?", [Y("Put a number in for each letter, in the question and in the answer", "if they don’t match, something went wrong."), ["Do it again the same way", "The same slip can happen twice."], ["Check that there is a letter in the answer", "Sometimes there should be none, as in 12 groups of a number divided by 4 groups of it."]]) });
    live(add, "Choose what to divide, and what to divide by.");
  }

  /* ---------------- tab 5: × and ÷ first, and then join ---------------- */
  /* where the blocks stand. j: 0 as they are given · 1 the × or ÷ is done · 2 joined, or taken away */
  function mxS(q, j, o){
    const x = mxE(q), l = x.nm ? String(q.U) : q.U, r = q.r, w = x.w, P = q.f === "×" ? q.p * q.q : q.p, at = [], k = [], cw = q.f === "÷" ? q.p : q.p, top = q.fst && q.s === "+" ? 1 : 0; let rows, cols, lb = [], bc = [];
    const oth = i => k.push("x"), C0 = []; if(j === 0) for(let i = 0; i < P; i++) C0.push(q.f === "×" ? [Math.floor(i / q.p), i % q.p] : [0, i]); else for(let i = 0; i < P; i++) C0.push(q.f === "÷" && i >= w ? [0, i] : [0, i]);
    const cR = j === 0 ? q.f === "×" ? q.q : 1 : 1, first = q.fst, o0 = first ? cR : 0, c0 = first ? 0 : 1;
    if(j < 2){ for(let i = 0; i < r; i++){ at.push([o0, i]); k.push("x"); } C0.forEach((z, i) => { at.push([c0 + z[0], z[1]]); k.push(j === 1 && q.f === "÷" && i >= w ? "." : "x"); }); rows = cR + 1; cols = Math.max(r, ...C0.map(z => z[1] + 1).filter((_, i) => !(j === 1 && q.f === "÷" && i >= w)));
      lb.push([o0, r, x.O]); if(j === 1) lb.push([c0, w, x.W]); else if(q.f === "×") for(let i = 0; i < q.q; i++) lb.push([c0 + i, q.p, x.lot(q.p)]); else lb.push([c0, q.p, x.lot(q.p)]);
    } else if(q.s === "+"){ for(let i = 0; i < r; i++){ at.push([0, first ? w + i : i]); k.push("x"); } C0.forEach((z, i) => { at.push([0, (first ? 0 : r) + Math.min(i, w - 1)]); k.push(i < w ? "x" : "."); }); rows = 1; cols = r + w; lb.push([0, r + w, x.T, "g"]); }
    else { const big = first ? w : r, sm = first ? r : w, bi = [], tk = i => i >= big - sm ? "g" : "x"; for(let i = 0; i < r; i++){ at.push([0, i]); k.push(first ? "." : tk(i)); } C0.forEach((z, i) => { at.push([0, first ? Math.min(i, w - 1) : r - w + Math.min(i, w - 1)]); k.push(first ? i < w ? tk(i) : "." : "."); }); rows = 1; cols = big; bc = [[0, 0, big - sm, x.T, "g"]]; }
    return Object.assign({ m:"bl", l, at, k:k.join(""), rows, cols, lb, bc }, o || {});
  }
  const nmO = o => ({ "×":"multiplying", "÷":"dividing", "+":"adding", "−":"taking away" })[o], lotV = (x, n) => (n < 0 ? "−" : "") + x.lot(r6(Math.abs(n)));
  const mxC = q => Math.max(mxS(q, 0).cols, mxS(q, 1).cols, mxS(q, 2).cols, 6);
  function stepsMx(add, q, R, set){
    const mc = mxC(q), x = R.x, nm = x.nm, { p, q:m, r, s, f } = q, E = AX(x.e), U = nm ? String(q.U) : LX(q.U), us = nm ? `${q.U}s` : `groups of ${LX(q.U)}`, sg = s === "+" ? 1 : -1, F = (j, o) => mxS(q, j, Object.assign({ mc }, o)), W = AX(x.W), OO = AX(x.O), CC = AX(x.C), T = AX(x.T), tot = x.tot, jn = (a, b) => q.fst ? `${a} ${s} ${b}` : `${b} ${s} ${a}`, v = q.v, A = nm ? {} : { [q.U]:v }, val = nm ? tot * q.U : tot * v, u = nm ? q.U : v, cv = z => nm ? r6(vA(z, {})) : r6(vA(z, A)), lr = lrV(q);
    if(!f){
      add("hm", `How many ${axT(String(q.U))}s?`, `${E}.`, { dur:700, st0:F(0), ask:ms(1200, askD(`${q.fst ? CC : OO} and ${q.fst ? OO : CC}. ${s === "+" ? `Put them together. How many ${us}?` : `Take one from the other. How many ${us} are left?`}`, [Y(N(tot), `${q.fst ? p : r} ${s} ${q.fst ? r : p} = ${tot}.`), [N(tot * q.U), `That is what they are worth. How many ${us}?`], p * r === tot * q.U || p * r === tot ? [N(tot + 1), "Count the blocks."] : [N(p * r), `That is ${q.fst ? p : r} × ${q.fst ? r : p}.`]])), stV:z => F(z === "a" ? 2 : 0), fin:() => F(2), w:[LINE(`${E} = ${T}`, { gate:"hm" })] });
      add("vl", "What is it worth?", `${T}.`, { ask:askD(`So what is ${E}?`, [Y(N(tot * q.U), `${tot} × ${q.U} = ${tot * q.U}, in one go.`), [N(tot), `That is how many ${us}. Each one is worth ${q.U}.`], [N(lrN(q)), `That goes from left to right. Do each × first.`]]), w:[LINE(`${T} = ${tot * q.U}`, { gate:"vl", ans:true })] });
      add("an", `Is it only for ${q.U}?`, `Change every ${q.U} for a different number.`, { ask:askD(`${axT(x.e).replace(new RegExp(`× ${q.U}\\b`, "g"), "× 100")}. How many 100s is that?`, [Y(`${tot} as well`, "nothing changes but the number in each block."), ["You have to work it all out again", `The blocks don’t move. There are still ${tot}.`], ["More, because 100 is a larger number", "The number in each block doesn’t change how many there are."]]) });
      add("lt", "Any number at all", `Put ${LX("n")} in every block.`, { dur:500, st0:Object.assign(F(2), { l:"n", lb:F(2).lb.map(z => [z[0], z[1], `${tot === 1 ? "" : tot}n`, z[3]]), bc:F(2).bc.map(z => [z[0], z[1], z[2], `${tot === 1 ? "" : tot}n`, z[4]]) }), ask:askD(`${LX("n")} stands for any number. How do you write it now?`, [Y(EQA(`${q.fst ? p : r}n ${s} ${q.fst ? r : p}n`, `${tot === 1 ? "" : tot}n`), "the same blocks, with any number in them."), [EQA(`${q.fst ? p : r}n ${s} ${q.fst ? r : p}n`, `${tot}n^2`), `The blocks are still ${LX("n")}. They only went into one row.`], [EQA(`${q.fst ? p : r}n ${s} ${q.fst ? r : p}n`, String(tot)), `That is how many blocks. Each one is worth ${LX("n")}.`]]), w:[LINE(EQA(`${q.fst ? p : r}n ${s} ${q.fst ? r : p}n`, `${tot === 1 ? "" : tot}n`), { gate:"lt" })] });
    } else {
      add("wf", "What comes first?", "Look for a × or a ÷.", { dur:700, st0:F(0), ask:askD(`${E}. What has to be done first?`, [Y(CC, `${nmO(f)} comes before ${nmO(s)}.`), [AX(jn(q.fst ? x.lot(m) : x.lot(p), x.O).replace(/^(.*)$/, q.fst ? `${m} ${s} ${x.O}` : `${x.O} ${s} ${x.lot(p)}`)), `${up1(nmO(s))} comes after every × and ÷.`], ["It doesn’t matter", near(lr, tot) ? `It does. ${up1(nmO(f))} comes before ${nmO(s)}, wherever it is written.` : `It does. Going from left to right gives ${AX(lotV(x, lr))}, and that isn’t right.`]]) });
      add("t1", "Make it one term", `${CC}.`, { ask:ms(1300, askD(`${CC}. How many ${us} is that?`, [Y(N(x.w), f === "×" ? `${m} rows of ${p}.` : `${p} shared into ${m}, and one share is ${x.w}.`), near(f === "×" ? p + m : p - m, x.w) ? [N(p), f === "×" ? "That is only one row." : "That is all of them, before they are shared."] : [N(f === "×" ? p + m : p - m), f === "×" ? `That adds. There are ${m} rows of ${p}.` : `That takes ${m} away.`], [N(f === "×" ? p * m * 2 : p * m), f === "×" ? "Count the blocks again." : `That is ${p} × ${m}.`]])), stV:z => F(z === "a" ? 1 : 0), fin:() => F(1), w:[LINE(`${CC} = ${W}`, { gate:"t1" })] });
      add("jn", s === "+" ? "Now join them" : "Now take away", `${AX(x.e2)}.`, { ask:ms(1300, askD(nm ? `${AX(x.e2)}. What is that as groups of ${q.U}?` : `${AX(x.e2)}. What is that in one term?`, [Y(T, `${q.fst ? x.w : r} ${s} ${q.fst ? r : x.w} = ${tot}.`), nm ? [AX(x.lot(tot + 1 === x.w * r ? tot + 2 : tot + 1)), "Count the blocks."] : [AX(`${tot}${q.U}^2`), `They only ${s === "+" ? "go into one row" : "lose some blocks"}. There is no ${AX(`${q.U}^2`)}.`], [AX(x.lot(x.w * r)), `That multiplies them. The sign is ${s}.`]])), stV:z => F(z === "a" ? 2 : 1), fin:() => F(2), w:[LINE(`${AX(x.e2)} = ${T}`, { gate:"jn", ans:!nm })] });
      add("ck", nm ? "What is it worth?" : "Check it with a number", nm ? `${T}.` : `${U} is ${v}.`, { ask:nm ? askD(`So what is ${E}?`, [Y(N(val), `${tot} × ${q.U} = ${val}.`), near(lr, tot) || near(lr * q.U, tot) ? [N(val + q.U), `That is ${tot + 1} ${us}.`] : [N(r6(lr * q.U)), "That goes from left to right."], [N(tot), `That is how many ${us}.`]]) : askD(`${U} is ${v}. What should ${E} come to?`, [Y(N(val), `${T} is ${val} too.`), near(lr, tot) || near(lr * v, tot) ? [N(val + v), `That is ${tot + 1} ${us}.`] : [N(r6(lr * v)), "That goes from left to right."], [N(tot), `That is how many ${us}.`]]), w:[LINE(nm ? `${T} = ${val}` : `${WN(A)} ${wkC(x.e, A)}`, { gate:"ck", ans:nm })] });
      if(set.what && !near(lr, tot)) add("lr", "Go from left to right?", "Someone starts straight away.", { ask:askD(`Someone goes from left to right, and gets ${AX(lotV(x, lr))}. What would you say?`, [Y(`${CC} is one term. Work it out before you join anything`, `${nmO(f)} comes before ${nmO(s)}.`), ["That is right. You always go from left to right", `${nm ? "It is" : `When ${U} is ${v}, it is`} ${val}, not ${N(r6(lr * u))}.`], [`Do the ${s} first, because it is easier`, `That is what went wrong here.`]]), w:[SENT("Each × and ÷ makes one term. Then + and − join the terms.", { gate:"lr" })] });
    }
    live(add, "Change the numbers and the signs, and watch the terms.");
  }
  /* from left to right with only × and + or −: 4 × 5 + 3 × 5 */
  const lrN = q => { const a = (q.fst ? q.p : q.r) * q.U, b = q.fst ? q.r : q.p; return (q.s === "+" ? a + b : a - b) * q.U; };

  /* ---------------- tab 5: do they join? ---------------- */
  /* why 8ab ÷ 2b is 4a */
  const dvY = (a, b) => { const l = Object.keys(b.v).filter(k => a.v[k]), g = a.p % b.p === 0, n = b.p === 1 ? "" : g ? `${a.p} ÷ ${b.p} is ${a.p / b.p}` : `${a.p} ÷ ${b.p} isn’t a whole number, so it stays as a fraction`, z = l.map(k => `${LX(k)} ÷ ${LX(k)} is 1`).join(", and "); return n && z ? g ? `${n}, and ${z}.` : `${z}. ${n}.` : `${n || z}.`; };
  const lotW = t => Object.keys(t.v).length ? `groups of ${AX(tmS(tmN(1, 1, t.v)))}` : "just a number";
  function stepsNj(add, q, R, set){
    const E = AX(q.e), T = R.T, V1 = R.V1, J = R.J, V = q.V, src = z => z.F.map((f, i) => (i ? ` ${f.op} ` : "") + f.s).join(""), sS = V1.map((t, i) => tmS(t, 1)), sg = i => V1[i].p < 0 ? "−" : i ? "+" : "", cmp = T.map((z, i) => z.F.length > 1 ? i : -1).filter(i => i >= 0), P = T.map((z, i) => [src(z), sS[i], sg(i), tmK(V1[i])]), F = (vv, j) => ({ m:"ex", P, v:vv, j:j ? poS(J) : null }), out = poS(J), one = V1.map((t, i) => (i ? `${sg(i)} ` : V1[i].p < 0 ? "−" : "") + sS[i]).join(" "), all = J.length === 1, L0 = R.L;
    const i0 = cmp[0], c0 = src(T[i0]), t0 = sS[i0], F2 = T[i0].F, op0 = F2[1].op;
    const adj = T.length > 1 ? (() => { const i = i0 === 0 ? 0 : i0 - 1, a = T[i].F[T[i].F.length - 1].s, b = T[i + 1].F[0].s; return `${a} ${sg(i + 1)} ${b}`; })() : null;
    add("wf", "What comes first?", "Look for a × or a ÷.", { dur:700, st0:F(0), ask:askD(`${E}. What has to be done first?`, [Y(cmp.length > 1 ? "Every × and ÷" : AX(c0), "each × and ÷ makes one term."), [adj ? AX(adj) : "Nothing", "+ and − wait until every × and ÷ is done."], ["It doesn’t matter", "It does. Try both ways with numbers."]]) });
    cmp.forEach((i, n) => { const s = src(T[i]), t = sS[i], f = T[i].F, a = f[0].t, b = f[1].t, w1 = f[1].op === "×" ? tmS(tmN(Math.abs(a.p) + Math.abs(b.p), 1, tmM(a, b).v)) : tmS(tmN(Math.max(1, Math.abs(a.p - b.p)), 1, tmN(1, 1, V1[i].v).v)), w2 = f[1].op === "×" ? tmS(tmN(Math.abs(V1[i].p), V1[i].q, a.v)) : tmS(tmN(Math.abs(V1[i].p), V1[i].q, a.v)), nx = [w1, w2, tmS(tmM(V1[i], tmN(2, 1)), 1)].filter((z, k, Q) => z !== t && Q.indexOf(z) === k).slice(0, 2); add(`t${n}`, cmp.length > 1 ? `Term ${i + 1}` : "Make it one term", `${AX(s)}.`, { ask:askD(`What is ${AX(s)}?`, [Y(AX(t), f[1].op === "×" ? "the numbers together, and the letters together." : dvY(a, b)), ...nx.map(z => [AX(z), z === w1 ? f[1].op === "×" ? "That adds the numbers." : "That takes the numbers away from each other." : z === w2 ? "Look at the letters again." : "Look at the numbers again."])]), stV:z => F(z === "a" ? n + 1 : n), fin:() => F(n + 1) }); });
    add("jn", "Do they join?", `${AX(one)}.`, { st0:F(cmp.length), ask:ms(500, askD(`${AX(one)}. Can the terms go together?`, all ? [Y(`Yes. They are both groups of ${AX(tmS(tmN(1, 1, V1[0].v)))}`, "like terms go together."), ["No, because the first numbers are different", "The numbers say how many. It is the letters that have to match."], ["Only if the letters are 1", "They match whatever the letters are."]] : [Y(`No. One is ${lotW(V1[0])}, and the other is ${lotW(V1[1])}`, "unlike terms stay apart."), [`Yes. They both have ${/^[aeimnox]$/.test(L0) ? "an" : "a"} ${LX(L0)} in them`.replace(/^Yes\. They both.*$/, V1.every(t => t.v[L0]) ? `Yes. They both have ${LX(L0)} in them` : "Yes. You can always add two terms"), "They aren’t groups of the same thing."], ["Yes, because both are numbers in the end", "They are, but you can’t say how many groups of one thing there are."]])), stV:z => F(cmp.length), fin:() => F(cmp.length), w:all ? [LINE(`${E} = ${AX(one)}`, { gate:"jn" })] : [] });
    const mgL = {}; V1.forEach(t => Object.keys(t.v).forEach(k => { mgL[k] = Math.max(mgL[k] || 0, t.v[k]); }));
    const bad = all ? tmS(tmN(J[0].p, J[0].q, Object.fromEntries(Object.keys(J[0].v).map(k => [k, J[0].v[k] * 2])))) : tmS(tmN(V1[0].p * V1[1].q + V1[1].p * V1[0].q, V1[0].q * V1[1].q, mgL)), v = vA(out, V), W0 = Object.keys(V).map(k => `${LX(k)} is ${V[k]}`).join(" and "), vb = vA(bad, V);
    add("wr", "Finish it", all ? "Join them." : "It may be finished already.", { stV:z => F(cmp.length, z === "a" ? 1 : 0), fin:() => F(cmp.length, 1), ask:askD(`So what is ${E}?`, [Y(AX(out), all ? "one term is left." : "it is finished, with two terms."), [AX(bad), all ? "Joining terms doesn’t change the letters." : `With ${ltw(Object.keys(V).map(k => `${LX(k)} = ${V[k]}`))} it is ${abV(vb)}, not ${abV(v)}.`], [AX(tmS(tmN(Math.abs(V1[0].p * V1[1].p), V1[0].q * V1[1].q, mgL))), "That multiplies the numbers in front."]]), w:[LINE(`${E} = ${AX(out)}`, { gate:"wr", ans:true })] });
    add("ck", "Check it with numbers", `${W0}.`, { ask:askD(`${W0}. ${E} is ${abV(vA(q.e, V))}. What is ${AX(out)} worth?`, [Y(`${up1(abV(v))} too`, `${wkC(out, V)}.`), [up1(abV(r6(v + 1))), `Work it out again: ${wkC(out, V)}.`], [up1(abV(r6(v * 2))), `Work it out again: ${wkC(out, V)}.`]]), w:[LINE(`${WN(V)} ${wkC(q.e, V)}`, { gate:"ck" })] });
    live(add, "Change the numbers and the signs, and watch the terms.");
  }
  const STEPS = { sw:stepsSw, ct:stepsCt, sl:stepsSl, mv:stepsMv, od:stepsOd, bx:stepsBx, ez:stepsEz, tx:stepsTx, sg:stepsSg, ab:stepsAb, aa:stepsAa, th:stepsTh, ms:stepsMs, sh:stepsSh, ft:stepsFt, pr:stepsPr, wm:stepsWm, nm:stepsMx, mx:stepsMx, nj:stepsNj };
  function stepsFor(add0, q, R, set){ LET2.clear(); (R.l2 || []).forEach(l => LET2.add(l)); const add1 = mixAdd(add0, q), add = (id, t, tip, o) => { const a = o && o.ask; if(a){ a.q = nwS(a.q); if(a.why) Object.keys(a.why).forEach(k => { a.why[k] = nwS(a.why[k]); }); } if(a && o.hands) a.q += `<span class="knR">${(o.ks || Object.keys(o.st0().L).filter(l => { const z = o.st0().sl; return !z || !z.only || z.only === l; })).map(l => `<span class="knB"><button type="button" data-act="kn" data-v="${l},-1" aria-label="${l} less">−</button><span data-dyn="kn${l}"></span><button type="button" data-act="kn" data-v="${l},1" aria-label="${l} more">+</button></span>`).join("")}</span>`; add1(id, t, tip, o); }; STEPS[q.k](add, q, R, set); }

  /* ---------------- which picture, on which step ---------------- */
  const askOf = (s, v) => s.ask && s.stV && v != null ? s.stV(v) : null, f0 = z => typeof z === "function" ? z() : z;
  const cardSt = () => { const s = ST[1]; let z = s && s.st0 ? f0(s.st0) : { m:"rc", op:"×", a:3, b:5, th:0 }; if(z.hand) z = Object.assign({}, z, { hand:0 }); return z; };
  const preS = k => k <= 0 ? cardSt() : ST[k].st0 ? f0(ST[k].st0) : finS(k - 1), finS = k => k <= 0 ? cardSt() : ST[k].fin ? ST[k].fin() : askOf(ST[k], ST[k].ask && ST[k].ask.ok) || preS(k), disS = k => k <= 0 ? cardSt() : askOf(ST[k], S.votes[ST[k].id]) || preS(k);
  const M1 = { rc:rcS, pr:prS, bx:bxS, bl:blS, ti:tiS, fa:faS, ex:exS }, jn2 = z => (z || []).join("|");
  const same = (A, B) => A.m === B.m && (A.m === "rc" ? A.op === B.op && A.a === B.a && A.b === B.b && !!A.lt === !!B.lt : A.m === "pr" ? jn2(A.E) === jn2(B.E) && Object.keys(A.L).join() === Object.keys(B.L).join() : A.m === "bx" ? jn2(A.d) === jn2(B.d) : A.m === "bl" ? A.l === B.l && !!A.num === !!B.num && !!A.vx === !!B.vx : A.m === "ti" ? A.p === B.p && A.q === B.q && A.la === B.la && A.lb === B.lb && JSON.stringify(A.L) === JSON.stringify(B.L) : A.m === "fa" ? A.T.length === B.T.length && (A.B || []).length === (B.B || []).length : JSON.stringify(A.P) === JSON.stringify(B.P));
  function drawS(sp, b, A, B, t, o){
    if(!same(A, B)){ if(A.m === B.m && t < 1){ M1[A.m](sp, b, t < .45 ? A : B, t < .45 ? A : B, 1, { o:t < .45 ? 1 - seg(t, 0, .42) : seg(t, .48, .92) }); return; } if(t < 1) M1[A.m](sp, b, A, A, 1, { o:1 - seg(t, 0, .4) }); M1[B.m](sp, b, B, B, 1, { o:t < 1 ? seg(t, .35, .9) : 1 }); return; }
    M1[B.m](sp, b, A, B, t, o);
  }
  function sceneRaw(k){
    G.sl = null; const sp = [], b = G.card ? { x:G.u * .5, y:G.u * .3, w:G.W - G.u, h:G.H - G.u * .6 } : roomK(k); if(innerHeight < 500 && !G.card) b.h = Math.min(b.h, Math.max(230, innerHeight - 40));
    letQ(); if(G.card || k === 0){ G.rc = { x0:b.x, x1:b.x + b.w, y0:b.y, y1:b.y + b.h }; const c = cardSt(); drawS(sp, b, c, c, 1); return sp; }
    const L = liveAt(k), s = ST[k]; if(L){ const B = liveSt(L), lm = S.lm && S.run && S.run.lm ? S.lm : null; drawS(sp, b, lm ? lm.A : B, B, lm ? ease(lm.t) : 1); return sp; }
    const A = disS(k - 1), B = preS(k); if(G.e < 1){ drawS(sp, b, A, isS(k, "live") ? liveSt(needLive()) : B, G.e); return sp; }
    const v = S.votes[s.id], C = askOf(s, v); if(!C){ drawS(sp, b, B, B, 1); return sp; }
    const t = RV.id === s.id && RV.key === qKey ? RV.t : 1; if(t < 1) drawS(sp, b, RV.st || (RV.from != null ? askOf(s, RV.from) || B : B), C, C.scan || C.sl && C.sl.scan ? t : ease(t)); else drawS(sp, b, C, C, 1); return sp;
  }


  /* ---------------- hands: a knob slides along the line ---------------- */
  const canSl = () => { const s = ST[S.step]; return !!(s && atRest() && !(S.run && S.run.rv) && G.sl && (s.hands || isS(S.step, "live"))); };
  const moved = () => { REST.clear(); topSig = ""; };
  const note0 = f => { if(f.L){ const k = JSON.stringify(f.L); f.tr = (f.tr || []).filter(z => JSON.stringify(z) !== k).concat([Object.assign({}, f.L)]).slice(-5); } };
  function slTo(l, x){
    const Z = G.sl; if(!Z) return; const st = Z.st || .5, v = clamp(Math.round(x / st) * st, Z.lo, Z.hi), s = ST[S.step];
    if(isS(S.step, "live")){ const L = needLive(); liveTo(L, l, v); moved(); return; }
    const f = fdOf(s.id), sum = s.sl && s.sl.sum; if(!f.L) f0(s.st0); if(f.L[l] === v) return; if(S.votes[s.id] != null) f.mv = 1; f.L[l] = v; if(sum != null) Object.keys(f.L).forEach(k => { if(k !== l) f.L[k] = r6(sum - v); }); if(!S.drag) note0(f); moved();
  }
  function handDown(p){ if(!canSl()) return false; const h = slAt(p); if(!h) return false; S.lm = null; S.drag = { l:h.l, off:h.off }; if(h.jump) handMove(p); return true; }
  function handMove(p){ if(!S.drag || !G.sl) return; slTo(S.drag.l, G.sl.F.V(p[0] + S.drag.off)); }
  function handUp(){ if(!S.drag) return; if(isS(S.step, "live")){ if(S.set.tab === 1) note1(needLive()); } else { const f = fdOf(ST[S.step].id); note0(f); } moved(); } function handOver(p){ return canSl() && slAt(p) ? "grab" : ""; }
  const glide = (A, B, ms) => { moved(); if(!reduceMotion && JSON.stringify(A) !== JSON.stringify(B)){ S.lm = { A, t:0, ms }; S.run = { lm:true }; wake(); } };


  /* ---------------- the question card, and the line across the top ---------------- */
  const sQ = h => `<b class="stQ">${h}</b>`;
  function qLine(q, R){
    const k = q.k, E = R.e ? AX(R.e) : ""; switch(k){
      case "sw": return q.op === "×" ? `${q.a} rows of ${q.b}. ${sQ("What if you turn it?")}` : `${q.a}, and then ${q.b} more. ${sQ("What if you turn it round?")}`; case "ct": return `${AX(R.E[0])} and ${AX(R.E[1])}. ${sQ("Can you swap the two numbers?")}`;
      case "sl": return `${AX(q.A)} and ${AX(q.B)}. ${sQ("Are they the same?")}`; case "mv": return `${AX(`${q.c} − ${q.m}${q.L}`)}. ${sQ(`How do you write it with the ${axT(`${q.m}${q.L}`)} first?`)}`; case "od": return `Four expressions. ${sQ("Which one is different?")}`;
      case "bx": return `A box of cubes, ${q.d.join(" by ")}. ${sQ("Does it matter how you cut it?")}`; case "ez": return `${q.N.join(` ${q.op} `)}. ${sQ("What is the easy way?")}`; case "tx": return `${AX(`${q.c} × ${q.m}${q.L}`)}. ${sQ("What is it in one term?")}`; case "sg": return `${q.N.join(` ${q.op} `)}. ${sQ("Does the grouping matter?")}`;
      case "ab": return `${AX(`${q.p === 1 ? "" : q.p}${q.la} × ${q.q === 1 ? "" : q.q}${q.lb}`)}. ${sQ("What is it in one term?")}`; case "aa": return `${AX(`${q.p}${q.L} × ${q.q}${q.L}`)}, and ${AX(`${q.p}${q.L} + ${q.q}${q.L}`)}. ${sQ("What is the difference?")}`; case "th": return `${E}. ${sQ("What is it in one term?")}`; case "ms": return `${AX(q.F)} × ☐ = ${AX(q.T)}. ${sQ("What is missing?")}`;
      case "sh": return `${AX(`${q.n}${q.L} ÷ ${q.d}`)}. ${sQ("What is it in one term?")}`; case "ft": return `${AX(`${q.n}${q.L} ÷ ${q.d}${q.L}`)}. ${sQ("How many fit?")}`; case "pr": { const st = (c, v) => `${c === 1 && v.length ? "" : c}${v.slice().sort().join("")}`; return `${AX(`${st(q.n, q.vt)} ÷ ${st(q.d, q.vb)}`)}. ${sQ("What is left?")}`; } case "wm": return `Someone wrote ${AX(`${WM[q.i].E} = ${WM[q.i].sd}`)}. ${sQ("What went wrong?")}`;
      case "nm": return `${E}. ${sQ(`How many ${q.U}s?`)}`; case "mx": case "nj": return `${E}. ${sQ("What comes first?")}`;
    } return "";
  }
  const CT = { sw:["Turn it", "Nothing is added, and nothing is taken away."], ct:["Can you swap them?", "Try two numbers of your own."], sl:["The same, or not?", "Test it, and then find a reason."], mv:["Put the other term first", "What has to go with it?"], od:["Three the same, one different", "Put a number in all four."], bx:["One box, cut two ways", "Count the slices."], ez:["Look before you start", "Two of them go well together."], tx:["Groups of groups", "Count the blocks."], sg:["Two ways to group", "Work out both."], ab:["A rectangle of tiles", "Try numbers first."], aa:["Multiply, or add?", "They look alike."], th:["Three at once", "What can you put together?"], ms:["What is missing?", "Numbers first, and then letters."], sh:["Share it out", "Try a number first."], ft:["How many fit?", "Try a number first."], pr:["Pairs that make 1", "Look at the top and the bottom."], wm:["Find the slip", "Test it with a number."], nm:["Groups of a number", "Look for the blocks."], mx:["One term at a time", "Which part comes first?"], nj:["One term at a time", "Do they join at the end?"] };
  function cardParts(){
    const q = S.q, R = S.R, T = CT[q.k], h = qLine(q, R), E = q.k === "od" || q.k === "ct" || q.k === "sl"; return { t:T[0], s:TAG[q.tab], slot:`<div class="prb">${h}</div>`, fig:q.k === "sw" ? cardFig(440, 180, 10.5) : q.k === "bx" ? cardFig(440, 190, 10.5) : q.k === "od" ? cardFig(440, 180, 10.5) : "", note:T[1] };
  }
  let stSig = "";
  function showStory(){ const live = isS(S.step, "live"), h = live ? liveStory() : (letQ(), qLine(S.q, S.R)); if(h === stSig) return; stSig = h; $("storyBar").innerHTML = `<div class="stV on">${NB(h)}</div>`; }

  /* =====================================================================
     EXPLORE
     ===================================================================== */
  const gE1 = L => [`a ${L.op} b`, `b ${L.op} a`], rg1 = L => L.op === "÷" ? 1 : 0;
  const frH = v => { const z = frN(v); return z ? FR(...z.split("/")) : vs(v, 2); };
  const lt3 = L => ["a", L.sm ? "a" : "b"], e3 = L => { const [x, y] = lt3(L); return `${L.p === 1 ? "" : L.p}${x} × ${L.q === 1 ? "" : L.q}${y}`; }, o3 = L => { const [x, y] = lt3(L), t = L.p * L.q; return `${t === 1 ? "" : t}${x === y ? x + "^2" : x + y}`; };
  const dvs = n => { const O = []; for(let d = 1; d <= 6 && d <= n; d++) if(n % d === 0) O.push(d); return O; }, e4 = L => `${L.n === 1 ? "" : L.n}x ÷ ${L.w ? `${L.d === 1 ? "" : L.d}x` : L.d}`, o4 = L => { const m = L.n / L.d; return L.w ? String(m) : `${m === 1 ? "" : m}x`; };
  const q5 = L => ({ k:"mx", f:L.f, p:L.p, q:L.q, s:L.s, r:L.r, fst:L.fst, U:"x", v:5 }), w5 = L => L.f === "÷" ? L.p / L.q : L.p * L.q, t5 = L => { const w = w5(L), g = L.s === "+" ? 1 : -1; return L.fst ? w + g * L.r : L.r + g * w; };
  /* ÷ needs a whole share, nothing goes below 0, and the row has to fit on the board */
  function fix5(L, last){ if(L.f === "÷"){ L.p = clamp(Math.round(L.p / L.q) * L.q, L.q, 12); if(L.p % L.q) L.p = L.q * Math.floor(12 / L.q); } else while(L.p * L.q > 9) L.p--; if(L.p < 1) L.p = 1; if(L.s === "+") L.r = Math.min(L.r, 14 - w5(L)); if(L.s === "−" && t5(L) < 0) L.fst = L.fst ? 0 : 1; L.r = Math.max(1, L.r); return L; }
  function firstLive(){
    const q = S.q, t = q.tab;
    if(t === 1) return { op:q.op || ({ mv:"−", sl:/÷/.test(q.A || "") ? "÷" : "−", od:"+" })[q.k] || "×", a:clamp(q.a || 5, 1, 12), b:clamp(q.b && typeof q.b === "number" ? q.b : 3, 1, 12), tr:[], ch:null }; if(t === 2) return { d:q.d ? q.d.map(z => clamp(z, 1, 5)) : [4, 3, 2], cut:0, ch:null };
    if(t === 3) return { p:clamp(q.k === "ab" || q.k === "aa" ? q.p : 3, 1, 6), q:clamp(q.k === "ab" || q.k === "aa" ? q.q : 2, 1, 5), sm:q.k === "aa" ? 1 : 0, a:4, b:3, nm:0, ch:null }; if(t === 4) return q.k === "sh" || q.k === "ft" ? { n:q.n, d:q.d, w:q.k === "ft" ? 1 : 0, ch:null } : { n:12, d:4, w:0, ch:null };
    return fix5(q.k === "mx" || q.k === "nm" && q.f ? { f:q.f, p:q.p, q:clamp(q.q, 2, 4), s:q.s, r:clamp(q.r, 1, 12), fst:q.fst, j:2, ch:null } : { f:"÷", p:6, q:2, s:"−", r:10, fst:0, j:2, ch:null });
  }
  function needLive(){ if(S.live && S.live.key === qKey) return S.live; S.live = Object.assign({ key:qKey }, firstLive()); return S.live; }
  function liveSt(L){
    const t = S.set.tab; LET2.clear(); LET2.add("b");
    if(t === 1) return { m:"pr", E:gE1(L), L:{ a:L.a, b:L.b }, n:2, fq:L.op === "÷" ? 1 : 0, tr:L.tr, sl:{ lo:rg1(L), hi:12 }, hand:1 };
    if(t === 2){ const [p, q, r] = L.d, tot = p * q * r, n = L.d[L.cut], e = L.d.filter((_, i) => i !== L.cut); return { m:"bx", d:L.d, cut:L.cut, gp:1, tx:[`${n} × (${e[0]} × ${e[1]}) = ${tot}`] }; }
    if(t === 3){ const [x, y] = lt3(L); return { m:"ti", p:L.p, q:L.q, la:x, lb:y, L:x === y ? { [x]:L.a } : { [x]:L.a, [y]:L.b }, cut:1, lab:L.nm ? 0 : 1, nm:L.nm ? 1 : 0, tx:[[`${e3(L)} = ${o3(L)}`, "g"]] }; }
    if(t === 4){ const m = L.n / L.d; return L.w ? bl("x", inRows(L.n, L.d), m, L.d, { mc:Math.max(L.n, 8), lb:Array.from({ length:m }, (_, i) => [i, L.d, `${L.d === 1 ? "" : L.d}x`]), tx:[[`${e4(L)} = ${o4(L)}`, "g"]] }) : bl("x", inRows(L.n, m), L.d, m, { mc:Math.max(L.n, 8), lb:Array.from({ length:L.d }, (_, i) => [i, m, `${m === 1 ? "" : m}x`, i ? "" : "g"]), tx:[[`${e4(L)} = ${o4(L)}`, "g"]] }); }
    return mxS(q5(L), L.j, { mc:mxC(q5(L)) });
  }
  function liveStory(){ const L = needLive(), t = S.set.tab; LET2.clear(); LET2.add("b"); if(t === 1){ const E = gE1(L); return `${AX(E[0])} and ${AX(E[1])}. ${sQ("Are they the same?")}`; } if(t === 2) return `A box of cubes, ${L.d.join(" by ")}. ${sQ("Cut it a different way.")}`; return `${AX(t === 3 ? e3(L) : t === 4 ? e4(L) : mxE(q5(L)).e)}. ${sQ(t === 5 ? "What comes first?" : t === 4 && L.w ? "How many fit?" : "What is it in one term?")}`; }
  const seg2 = (act, opts, cur, cls) => `<div class="${cls || "sgB"}">${opts.map(([v, w]) => `<button type="button" class="ovChip${v === cur ? " on" : ""}" data-act="${act}" data-v="${v}" aria-pressed="${v === cur}">${w}</button>`).join("")}</div>`;
  const gchip = (act, words, on, dis) => `<button type="button" class="ovChip${on ? " on" : ""}" data-act="${act}" data-v="1" aria-pressed="${!!on}"${dis ? " disabled" : ""}>${words}</button>`;
  function liveCard(){
    const L = needLive(), t = S.set.tab, c = L.ch; LET2.clear(); LET2.add("b"); const done = !!(c && c.chk(L)), A = LX("a"), B = LX("b"); let h = "";
    if(t === 1){ const E = gE1(L), v = E.map(e => vA(e, L)), ok = near(v[0], v[1]); h = `${seg2("op", [["+", "+"], ["−", "−"], ["×", "×"], ["÷", "÷"]], L.op)}${stepr("a", `${A} is`, L.a, L.a <= rg1(L), L.a >= 12)}${stepr("b", `${B} is`, L.b, L.b <= rg1(L), L.b >= 12)}${vsay(ok ? `Both are ${frH(v[0])}` : `${frH(v[0])} and ${frH(v[1])}`, ok ? "good" : "ask")}`; }
    else if(t === 2){ const tot = L.d[0] * L.d[1] * L.d[2], n = L.d[L.cut]; h = `${["Along", "Deep", "High"].map((w, i) => stepr("d" + i, w, L.d[i], L.d[i] <= 1, L.d[i] >= 5)).join("")}${seg2("cut", [[0, "Along"], [1, "Back"], [2, "Layers"]], L.cut, "sgB sm3")}${vsay(`${plE(n, L.cut === 2 ? "layer" : "slice")} of ${tot / n}`, "ask")}${vsay(`${plE(tot, "cube")} altogether`, "good")}`; }
    else if(t === 3) h = `${stepr("p", "Across", L.p, L.p <= 1, L.p >= 6)}${stepr("q", "Down", L.q, L.q <= 1, L.q >= 5)}${seg2("sm", [[0, `${A} and ${B}`], [1, `${A} and ${A}`]], L.sm, "sgB sm3")}${seg2("nm", [[0, "Letters"], [1, "Numbers"]], L.nm, "sgB sm3")}${L.nm ? stepr("a", `${A} is`, L.a, L.a <= 1, L.a >= 6) + (L.sm ? "" : stepr("b", `${B} is`, L.b, L.b <= 1, L.b >= 6)) : ""}${vsay(L.nm ? `${N(L.p * L.a)} × ${N(L.q * (L.sm ? L.a : L.b))} = ${N(L.p * L.a * L.q * (L.sm ? L.a : L.b))}` : `${plE(L.p * L.q, "tile")}`, "ask")}`;
    else if(t === 4) h = `${stepr("n", `Blocks of ${LX("x")}`, L.n, L.n <= 1, L.n >= 16)}<div class="lab4">Divide by</div>${seg2("d", dvs(L.n).map(d => [d, String(d)]), L.d, "sgB sm3")}${seg2("w", [[0, `Share into ${L.d}`], [1, `Groups of ${AX(`${L.d === 1 ? "" : L.d}x`)}`]], L.w, "sgB sm3")}${vsay(L.w ? `${plE(L.n / L.d, "group")} of ${AX(`${L.d === 1 ? "" : L.d}x`)}` : `${AX(o4(L))} in each row`, "ask")}`;
    else { const x = mxE(q5(L)), lr = lrV(q5(L)); h = `${seg2("f", [["×", "×"], ["÷", "÷"]], L.f)}${stepr("p", "Blocks", L.p, L.f === "÷" ? L.p <= L.q : L.p <= 1, L.f === "÷" ? L.p + L.q > 12 : (L.p + 1) * L.q > 9 || L.s === "+" && (L.p + 1) * L.q + L.r > 14)}${stepr("q", L.f === "÷" ? "Divide by" : "Multiply by", L.q, L.q <= 2, L.q >= 4)}${seg2("s", [["+", "+"], ["−", "−"]], L.s)}${stepr("r", "Other blocks", L.r, L.r <= 1, L.r >= 12 || L.s === "+" && L.r + w5(L) >= 14)}${L.s === "+" ? `<div class="sgB sm3">${gchip("fst", "Swap the terms", 0)}</div>` : ""}${seg2("j", [[0, "As it is"], [1, "One term"], [2, "Joined"]], L.j, "sgB sm3")}${vsay(near(lr, t5(L)) ? "Left to right works here" : `Left to right gives ${AX((lr < 0 ? "−" : "") + x.lot(isInt(r6(lr)) ? Math.abs(r6(lr)) : vs(Math.abs(lr), 2)))}`, near(lr, t5(L)) ? "good" : "ask")}`; }
    return `${h}${chalB(L, c && c.h, done, "")}`;
  }
  /* things to do. Every one can be met: the test plays them all */
  const v1 = L => gE1(L).map(e => vA(e, L)), sl2 = L => L.d[0] * L.d[1] * L.d[2] / L.d[L.cut], tot2 = L => L.d[0] * L.d[1] * L.d[2];
  const CH = {
    1:[() => ({ h:"Use <b>−</b>, and make the two answers <b>the same</b>.", chk:L => L.op === "−" && L.a === L.b }), () => { const d = pick([6, 8, 10]); return { h:`Use <b>−</b>, and make the two answers <b>${d} apart</b>.`, chk:L => { const v = v1(L); return L.op === "−" && near(Math.abs(v[0] - v[1]), d); } }; }, () => ({ h:"Use <b>÷</b>, and make one of the answers <b>a half</b>.", chk:L => L.op === "÷" && v1(L).some(v => near(v, .5)) }), () => ({ h:"Find two numbers where <b>÷ can be swapped</b>.", chk:L => L.op === "÷" && L.a === L.b }), () => { const v = pick([12, 24, 36]); return { h:`Make <b>${v}</b> in both orders, with <b>×</b>.`, chk:L => L.op === "×" && L.a * L.b === v }; }],
    2:[() => { const v = pick([12, 24, 30, 36]); return { h:`Make a box of <b>${v} cubes</b>.`, chk:L => tot2(L) === v }; }, () => { const v = pick([6, 10, 12, 15]); return { h:`Cut a box so that there are <b>${v} cubes in each slice</b>, and at least 2 slices.`, chk:L => sl2(L) === v && L.d[L.cut] > 1 }; }, () => ({ h:"Make a box where <b>every cut</b> gives the same number of cubes in a slice. Use more than 1 cube.", chk:L => L.d[0] === L.d[1] && L.d[1] === L.d[2] && L.d[0] > 1 }), () => ({ h:"Cut <b>24 cubes</b> into <b>4</b> equal parts.", chk:L => tot2(L) === 24 && L.d[L.cut] === 4 })],
    3:[() => { const v = pick([6, 8, 10, 12]); return { h:`Make <b>${AX(`${v}ab`)}</b>.`, chk:L => !L.sm && L.p * L.q === v }; }, () => { const v = pick([4, 6, 12]); return { h:`Make <b>${AX(`${v}a^2`)}</b>.`, chk:L => !!L.sm && L.p * L.q === v }; }, () => ({ h:`Make a <b>square</b> out of tiles that are ${LX("a")} by ${LX("a")}. Use more than one tile.`, chk:L => !!L.sm && L.p === L.q && L.p > 1 }), () => { const v = pick([48, 60, 72]); return { h:`Turn on the numbers, and make a rectangle of <b>${v}</b> small squares.`, chk:L => !!L.nm && L.p * L.a * L.q * (L.sm ? L.a : L.b) === v }; }],
    4:[() => { const v = pick([2, 3, 4, 5]); return { h:`Make the answer <b>${AX(`${v}x`)}</b>, without dividing by 1.`, chk:L => !L.w && L.n / L.d === v && L.d > 1 }; }, () => { const v = pick([2, 3, 4, 5]); return { h:`Make the answer <b>${v}</b>, with no ${LX("x")} in it.`, chk:L => !!L.w && L.n / L.d === v }; }, () => ({ h:`Make the answer <b>1</b>.`, chk:L => !!L.w && L.n === L.d }), () => ({ h:`Make the answer just <b>${LX("x")}</b>.`, chk:L => !L.w && L.n === L.d })],
    5:[() => { const v = pick([5, 6, 7, 8]); return { h:`Make <b>${AX(`${v}x`)}</b>, with a <b>÷</b> in it.`, chk:L => L.f === "÷" && t5(L) === v }; }, () => ({ h:"Make the answer <b>0</b>.", chk:L => t5(L) === 0 }), () => ({ h:"Find one where <b>left to right</b> gives the wrong answer, with a <b>×</b> in it.", chk:L => L.f === "×" && !near(lrV(q5(L)), t5(L)) }), () => { const v = pick([10, 12]); return { h:`Use <b>+</b>, and make <b>${AX(`${v}x`)}</b>.`, chk:L => L.s === "+" && t5(L) === v }; }, () => ({ h:"Make a <b>÷</b> one where the term that is divided comes <b>first</b>.", chk:L => L.f === "÷" && !!L.fst })]
  };
  function newChal(L){ const P = CH[S.set.tab]; for(let i = 0; i < 60; i++){ const c = pick(P)(L); if(c && c.h && !(L.ch && L.ch.h === c.h) && !c.chk(L)) return c; } return null; }
  function liveTo(L, l, v){ if(L[l] === v) return; L[l] = v; if(!S.drag) note1(L); }
  const note1 = L => { const z = { a:L.a, b:L.b }; L.tr = L.tr.filter(q => q.a !== z.a || q.b !== z.b).concat([z]).slice(-5); };
  function onAct(act, v){
    if(act === "kn"){ if(!canSl()) return; const [l, d] = v.split(","), Z = G.sl, now = isS(S.step, "live") ? null : fdOf(ST[S.step].id).L[l]; if(now != null) slTo(l, now + +d * (Z.st || 1)); draw(); return; }
    if(!liveOn() || !isS(S.step, "live")) return; const t = S.set.tab, L = needLive(), A = liveSt(L); REST.clear(); S.lm = null; let ms = 450; const st = (k, a, b) => { L[k] = clamp(L[k] + +v, a, b); };
    if(act === "chal") L.ch = newChal(L);
    else if(t === 1){ if(act === "op"){ L.op = v; L.tr = []; if(v === "÷"){ L.a = Math.max(1, L.a); L.b = Math.max(1, L.b); } } else if(act === "a" || act === "b"){ st(act, rg1(L), 12); note1(L); ms = 260; } }
    else if(t === 2){ if(/^d[012]$/.test(act)){ const i = +act[1]; L.d = L.d.slice(); L.d[i] = clamp(L.d[i] + +v, 1, 5); } else if(act === "cut") L.cut = +v; ms = 600; }
    else if(t === 3){ if(act === "p") st("p", 1, 6); else if(act === "q") st("q", 1, 5); else if(act === "sm") L.sm = +v; else if(act === "nm") L.nm = +v; else if(act === "a" || act === "b") st(act, 1, 6); }
    else if(t === 4){ if(act === "n"){ st("n", 1, 16); const D = dvs(L.n); if(!D.includes(L.d)) L.d = D.filter(d => d < L.d).pop() || 1; } else if(act === "d") L.d = +v; else if(act === "w") L.w = +v; ms = 900; }
    else { if(act === "f"){ L.f = v; } else if(act === "p") L.p += +v * (L.f === "÷" ? L.q : 1); else if(act === "q"){ const w = L.p / (L.f === "÷" ? L.q : 1); st("q", 2, 4); if(L.f === "÷") L.p = Math.round(w) * L.q; } else if(act === "s") L.s = v; else if(act === "r") st("r", 1, 12); else if(act === "fst"){ if(L.s === "+") L.fst = L.fst ? 0 : 1; } else if(act === "j") L.j = +v; fix5(L); ms = 1000; }
    glide(A, liveSt(L), ms); draw();
  }
  let voteWas = {}; const runStep0 = runStep;
  onVote = function(id, v, first){
    const w = voteWas[id + qKey]; workFit = ""; voteWas = { [id + qKey]:v }; const s = ST[IDX[id]]; if(!s) return; topSig = ""; let st = null; if(first && s.st0) st = Object.assign({}, f0(s.st0)); if(s.onV){ if(!first && v === "a") st = s.stV(w == null ? "b" : w); s.onV(v); }
    if(!reduceMotion && s.stV){ RV = { id, key:qKey, t:0, from:first ? null : w, st }; S.run = { rv:true }; wake(); } else RV = { id, key:qKey, t:1 };
  };
  runStep = function(dt){ if(S.run && S.run.lm){ if(!S.lm) return false; S.lm.t = Math.min(1, S.lm.t + dt / S.lm.ms); REST.clear(); if(S.lm.t >= 1){ S.lm = null; return false; } return true; } return runStep0(dt); };
  /* with the calculator open on an iPad or a small laptop there isn't room for the board, the calculator and the working: the working steps aside, and comes back when the calculator is closed (the teacher's own choice of panel is kept) */
  function onDraw(){ showStory(); }
  /* the place of a knob, between the − and + under a question */
  function dynText(k){ if(!/^kn/.test(k)) return null; const s = ST[S.step], f = s && s.hands ? fdOf(s.id) : null; if(!f || !f.L){ return ""; } const l = k.slice(2); return `${LX(l)} = ${vs(f.L[l], 2)}`; }


  /* =====================================================================
     YOUR OWN
     ===================================================================== */
  return {
      reset(){ lastSvg = ""; REST.clear(); HOLD.clear(); },
      get $(){ return $; },
      get AT(){ return AT; },
      get ATC(){ return ATC; },
      get AX(){ return AX; },
      get AXc(){ return AXc; },
      get CC(){ return CC; },
      get CH(){ return CH; },
      get CODE(){ return CODE; },
      get COL(){ return COL; },
      get CT(){ return CT; },
      get DEFQ(){ return DEFQ; },
      get DN(){ return DN; },
      get DOT(){ return DOT; },
      get EQ(){ return EQ; },
      get EQA(){ return EQA; },
      get EZ(){ return EZ; },
      get F1(){ return F1; },
      get FIRST(){ return FIRST; },
      get FN(){ return FN; },
      get FONTS(){ return FONTS; },
      get FR(){ return FR; },
      get G(){ return G; },
      get GR(){ return GR; },
      get HALF(){ return HALF; },
      get HC(){ return HC; },
      get HIDE(){ return HIDE; },
      get HOLD(){ return HOLD; },
      get IDX(){ return IDX; },
      get LASTR(){ return LASTR; },
      get LET2(){ return LET2; },
      get LETS(){ return LETS; },
      get LEVS(){ return LEVS; },
      get LINE(){ return LINE; },
      get LM(){ return LM; },
      get LP(){ return LP; },
      get LT1(){ return LT1; },
      get LTC(){ return LTC; },
      get LV(){ return LV; },
      get M1(){ return M1; },
      get MC(){ return MC; },
      get MINUS(){ return MINUS; },
      get MN(){ return MN; },
      get N(){ return N; },
      get NB(){ return NB; },
      get NJ(){ return NJ; },
      get NUM(){ return NUM; },
      get NW(){ return NW; },
      get N_(){ return N_; },
      get O(){ return O; },
      get ORD(){ return ORD; },
      get OVS(){ return OVS; },
      get P0(){ return P0; },
      get PAIRS(){ return PAIRS; },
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
      get TK(){ return TK; },
      get TKc(){ return TKc; },
      get TW(){ return TW; },
      get VF(){ return VF; },
      get WL(){ return WL; },
      get WM(){ return WM; },
      get Y(){ return Y; },
      get Yes(){ return Yes; },
      get abV(){ return abV; },
      get absR(){ return absR; },
      get alph(){ return alph; },
      get an(){ return an; },
      get arS(){ return arS; },
      get asDec(){ return asDec; },
      get askD(){ return askD; },
      get askOf(){ return askOf; },
      get atRest(){ return atRest; },
      get atS(){ return atS; },
      get axB(){ return axB; },
      get axB0(){ return axB0; },
      get axH0(){ return axH0; },
      get axPw(){ return axPw; },
      get axR(){ return axR; },
      get axS(){ return axS; },
      get axT(){ return axT; },
      get axT0(){ return axT0; },
      get axW(){ return axW; },
      get barP(){ return barP; },
      get bl(){ return bl; },
      get blS(){ return blS; },
      get blend(){ return blend; },
      get boxAt(){ return boxAt; },
      get boxOf(){ return boxOf; },
      get boxR(){ return boxR; },
      get buildSteps(){ return buildSteps; },
      get bxS(){ return bxS; },
      get caLay(){ return caLay; },
      get caS(){ return caS; },
      get callQ(){ return callQ; },
      get callS(){ return callS; },
      get calledBack(){ return calledBack; },
      get canSl(){ return canSl; },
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
      get chkA(){ return chkA; },
      get clamp(){ return clamp; },
      get cmpQ(){ return cmpQ; },
      get cmpT(){ return cmpT; },
      get coefA(){ return coefA; },
      get colT(){ return colT; },
      get curId(){ return curId; },
      get curveS(){ return curveS; },
      get dSeg(){ return dSeg; },
      get dashA(){ return dashA; },
      get decE(){ return decE; },
      get decOf(){ return decOf; },
      get decS(){ return decS; },
      get decT(){ return decT; },
      get declutter(){ return declutter; },
      get depthA(){ return depthA; },
      get derive(){ return derive; },
      get disS(){ return disS; },
      get dist(){ return dist; },
      get doneS(){ return doneS; },
      get dotH(){ return dotH; },
      get dotS(){ return dotS; },
      get dots(){ return dots; },
      get draw(){ return draw; },
      get drawS(){ return drawS; },
      get dtS(){ return dtS; },
      get dvY(){ return dvY; },
      get dvs(){ return dvs; },
      get dynText(){ return dynText; },
      get e3(){ return e3; },
      get e4(){ return e4; },
      get ease(){ return ease; },
      get easeOf(){ return easeOf; },
      get endsF(){ return endsF; },
      get eqP(){ return eqP; },
      get eqQ(){ return eqQ; },
      get eqS(){ return eqS; },
      get eqV(){ return eqV; },
      get esc(){ return esc; },
      get exS(){ return exS; },
      get exV(){ return exV; },
      get exact(){ return exact; },
      get f0(){ return f0; },
      get f1(){ return f1; },
      get fH(){ return fH; },
      get faS(){ return faS; },
      get facs(){ return facs; },
      get fdOf(){ return fdOf; },
      get finS(){ return finS; },
      get firstLive(){ return firstLive; },
      get fix5(){ return fix5; },
      get frH(){ return frH; },
      get frN(){ return frN; },
      get fracS(){ return fracS; },
      get fracW(){ return fracW; },
      get frame(){ return frame; },
      get gBtn(){ return gBtn; },
      get gE1(){ return gE1; },
      get gcd(){ return gcd; },
      get gcdT(){ return gcdT; },
      get gchip(){ return gchip; },
      get glide(){ return glide; },
      get grows(){ return grows; },
      get handDown(){ return handDown; },
      get handMove(){ return handMove; },
      get handUp(){ return handUp; },
      get hasFr(){ return hasFr; },
      get hdlS(){ return hdlS; },
      get hex3(){ return hex3; },
      get hitB(){ return hitB; },
      get hsh(){ return hsh; },
      get idAt(){ return idAt; },
      get inRows(){ return inRows; },
      get inp(){ return inp; },
      get isBin(){ return isBin; },
      get isHex(){ return isHex; },
      get isInt(){ return isInt; },
      get isNumA(){ return isNumA; },
      get isOp(){ return isOp; },
      get isS(){ return isS; },
      get isV(){ return isV; },
      get jcp(){ return jcp; },
      get jn2(){ return jn2; },
      get lastStep(){ return lastStep; },
      get lastSvg(){ return lastSvg; },
      get layT(){ return layT; },
      get layoutBoard(){ return layoutBoard; },
      get lc(){ return lc; },
      get lcB(){ return lcB; },
      get lcm(){ return lcm; },
      get leftM(){ return leftM; },
      get lerp(){ return lerp; },
      get lerp2(){ return lerp2; },
      get letA(){ return letA; },
      get letB(){ return letB; },
      get letQ(){ return letQ; },
      get linS(){ return linS; },
      get lineS(){ return lineS; },
      get listAnd(){ return listAnd; },
      get live(){ return live; },
      get liveAt(){ return liveAt; },
      get liveCard(){ return liveCard; },
      get liveD(){ return liveD; },
      get liveOn(){ return liveOn; },
      get liveSt(){ return liveSt; },
      get liveStory(){ return liveStory; },
      get liveTo(){ return liveTo; },
      get lnS(){ return lnS; },
      get lotV(){ return lotV; },
      get lotW(){ return lotW; },
      get lotsA(){ return lotsA; },
      get lowQ(){ return lowQ; },
      get lrN(){ return lrN; },
      get lrV(){ return lrV; },
      get lt3(){ return lt3; },
      get ltS(){ return ltS; },
      get ltc(){ return ltc; },
      get ltw(){ return ltw; },
      get lw(){ return lw; },
      get makeQ(){ return makeQ; },
      get met(){ return met; },
      get mixAdd(){ return mixAdd; },
      get mixC(){ return mixC; },
      get mixL(){ return mixL; },
      get mixV(){ return mixV; },
      get mixW(){ return mixW; },
      get mk1(){ return mk1; },
      get mk2(){ return mk2; },
      get mk3(){ return mk3; },
      get mk4(){ return mk4; },
      get mk5(){ return mk5; },
      get money(){ return money; },
      get moved(){ return moved; },
      get ms(){ return ms; },
      get mt(){ return mt; },
      get mxC(){ return mxC; },
      get mxE(){ return mxE; },
      get mxH(){ return mxH; },
      get mxS(){ return mxS; },
      get mxq(){ return mxq; },
      get nOf(){ return nOf; },
      get near(){ return near; },
      get needLive(){ return needLive; },
      get neg(){ return neg; },
      get newChal(){ return newChal; },
      get nlF(){ return nlF; },
      get nlS(){ return nlS; },
      get nmH(){ return nmH; },
      get nmO(){ return nmO; },
      get nmS(){ return nmS; },
      get nmT(){ return nmT; },
      get nmW(){ return nmW; },
      get noDot(){ return noDot; },
      get noOrph(){ return noOrph; },
      get note0(){ return note0; },
      get note1(){ return note1; },
      get nrT(){ return nrT; },
      get nth(){ return nth; },
      get numV(){ return numV; },
      get nwS(){ return nwS; },
      get o3(){ return o3; },
      get o4(){ return o4; },
      get okQ(){ return okQ; },
      get onAct(){ return onAct; },
      get onDraw(){ return onDraw; },
      get onLine(){ return onLine; },
      get onStepDone(){ return onStepDone; },
      get onVote(){ return onVote; },
      get oneText(){ return oneText; },
      get opO(){ return opO; },
      get optsL(){ return optsL; },
      get outcomeOf(){ return outcomeOf; },
      get ovFor(){ return ovFor; },
      get pN(){ return pN; },
      get partN(){ return partN; },
      get partW(){ return partW; },
      get pcsA(){ return pcsA; },
      get pctT(){ return pctT; },
      get pg(){ return pg; },
      get pgS(){ return pgS; },
      get pick(){ return pick; },
      get pick2(){ return pick2; },
      get plE(){ return plE; },
      get plS(){ return plS; },
      get plain(){ return plain; },
      get plotAt(){ return plotAt; },
      get poS(){ return poS; },
      get prS(){ return prS; },
      get preS(){ return preS; },
      get putA(){ return putA; },
      get q5(){ return q5; },
      get qLine(){ return qLine; },
      get qSig(){ return qSig; },
      get r6(){ return r6; },
      get rat(){ return rat; },
      get ratH(){ return ratH; },
      get ratT(){ return ratT; },
      get rawS(){ return rawS; },
      get rcS(){ return rcS; },
      get readNum(){ return readNum; },
      get readT(){ return readT; },
      get reduceMotion(){ return reduceMotion; },
      get renderBoard(){ return renderBoard; },
      get renderOverlay(){ return renderOverlay; },
      get renderSprite(){ return renderSprite; },
      get resFor(){ return resFor; },
      get rg1(){ return rg1; },
      get rightA(){ return rightA; },
      get rnd(){ return rnd; },
      get rodS(){ return rodS; },
      get roomK(){ return roomK; },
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
      get shS(){ return shS; },
      get showStory(){ return showStory; },
      get shufBy(){ return shufBy; },
      get shuffle(){ return shuffle; },
      get signed(){ return signed; },
      get sl2(){ return sl2; },
      get slAt(){ return slAt; },
      get slTo(){ return slTo; },
      get slideD(){ return slideD; },
      get spW(){ return spW; },
      get stA(){ return stA; },
      get stN(){ return stN; },
      get stS(){ return stS; },
      get stSig(){ return stSig; },
      get stepr(){ return stepr; },
      get stepsAa(){ return stepsAa; },
      get stepsAb(){ return stepsAb; },
      get stepsBx(){ return stepsBx; },
      get stepsCt(){ return stepsCt; },
      get stepsEz(){ return stepsEz; },
      get stepsFor(){ return stepsFor; },
      get stepsFt(){ return stepsFt; },
      get stepsMs(){ return stepsMs; },
      get stepsMv(){ return stepsMv; },
      get stepsMx(){ return stepsMx; },
      get stepsNj(){ return stepsNj; },
      get stepsOd(){ return stepsOd; },
      get stepsPr(){ return stepsPr; },
      get stepsSg(){ return stepsSg; },
      get stepsSh(){ return stepsSh; },
      get stepsSl(){ return stepsSl; },
      get stepsSw(){ return stepsSw; },
      get stepsTh(){ return stepsTh; },
      get stepsTx(){ return stepsTx; },
      get stepsWm(){ return stepsWm; },
      get stopLive(){ return stopLive; },
      get stripS(){ return stripS; },
      get sumS(){ return sumS; },
      get t5(){ return t5; },
      get tabX(){ return tabX; },
      get temS(){ return temS; },
      get tiS(){ return tiS; },
      get tidyA(){ return tidyA; },
      get tile(){ return tile; },
      get tiles(){ return tiles; },
      get tipOf(){ return tipOf; },
      get tkM(){ return tkM; },
      get tkW(){ return tkW; },
      get tmA(){ return tmA; },
      get tmD(){ return tmD; },
      get tmK(){ return tmK; },
      get tmM(){ return tmM; },
      get tmN(){ return tmN; },
      get tmS(){ return tmS; },
      get tmX(){ return tmX; },
      get tog(){ return tog; },
      get tokS(){ return tokS; },
      get told(){ return told; },
      get topHs(){ return topHs; },
      get topRes(){ return topRes; },
      get topSig(){ return topSig; },
      get tot2(){ return tot2; },
      get trV(){ return trV; },
      get tsp(){ return tsp; },
      get txG(){ return txG; },
      get txR(){ return txR; },
      get txS(){ return txS; },
      get txW(){ return txW; },
      get uni(){ return uni; },
      get unit2(){ return unit2; },
      get until(){ return until; },
      get up1(){ return up1; },
      get v1(){ return v1; },
      get vA(){ return vA; },
      get verdict(){ return verdict; },
      get voteWas(){ return voteWas; },
      get vs(){ return vs; },
      get vsay(){ return vsay; },
      get w5(){ return w5; },
      get wN(){ return wN; },
      get wake(){ return wake; },
      get wd(){ return wd; },
      get when(){ return when; },
      get wholeS(){ return wholeS; },
      get wkA(){ return wkA; },
      get wkC(){ return wkC; },
      get xx(){ return xx; }
  };
})(HOOK);
/* @WS@ */
const r10 = x => Math.round(x * 1e9) / 1e9;
const rd = (x, dp) => { const f = Math.pow(10, dp); return Math.round(x * f + (x >= 0 ? 1e-9 : -1e-9)) / f; };
const MINUS = "−";
const WNE = ENG.wn, HWS = ENG.hw, OMD = ENG.om, GWX = ENG.gw, WGX = ENG.wg, AL = ENG.al;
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
  } catch(e){ if(window.__ATQ_DEBUG__) console.error(e); out = ""; }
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
const VIEW = { wn:"What Can n Be?", hw:"How Would You Say It?", om:"Does the Order Matter?", gw:"Groups of What?", wg:"What Goes Into Every Term?" };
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
const XE = (s, two, o) => { AL.LET2.clear(); [...(two || "")].forEach(l => AL.LET2.add(l)); const h = AL.AX(s, o); AL.LET2.clear(); return h; };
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
const axText = e => { const w = T => T.map(z => z.k === "f" ? `(${w(z.a)})/(${w(z.b)})` : z.k === "^" ? `^(${z.s})` : z.k === "n" ? ({ "½":"(1/2)", "¼":"(1/4)", "¾":"(3/4)", "⅓":"(1/3)", "⅕":"(1/5)" }[z.s] || z.s) : z.s || z.k).join(""); const T = AL.AT(e); return w(T).replace(/ /g, "").replace(/(^|[+−×÷(])\(([^()]+)\)\/\(([^()]+)\)(?=$|[+−×÷)])/g, (m, a, n, d) => `${a}${/^[\d.]*[a-zA-Z]?$/.test(n) ? n : `(${n})`}/${/^([\d.]+|[a-zA-Z])$/.test(d) ? d : `(${d})`}`); };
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
   MULTIPLYING, DIVIDING AND MIXED OPERATIONS (md) — what is true for
   every number is true for a letter. From Does the Order Matter? NESA dot
   points 7, 8, 10 and 11. Dividing stops at one or two matching pairs:
   a³ ÷ a is Stage 5.
   ===================================================================== */
const mdM = (tab, q, o) => omM(tab, q, Object.assign({ view:another(VIEW.om) }, o)), LTM = ["x", "n", "a", "y", "k", "m"], T1 = s => trV(readT(s)[0]), TS = s => tmS(T1(s)), sS = v => v < 0 ? `−${-v}` : String(v), NOT0 = "None of the letters is 0.", numQ = (l, r) => `<span class="nw eqn">${plainM(l)} = ${plainM(r)}</span>`;
const nw = s => `<span class="nw eqn">${s}</span>`, valsP = (L, two) => Object.keys(L).map(l => isX(l, L[l], two)).join(" and ");


/* ---------- swapping ---------- */
function mdSwap(level){
  const a = rnd(6, 12), b = rnd(2, 5), c = pick([[8, 2], [12, 3], [10, 5], [12, 4], [6, 2]]), R = shuffle([[`${a} + ${b} = ${b} + ${a}`, "y", `Both are ${a + b}.`], [`${a} × ${b} = ${b} × ${a}`, "y", `Both are ${a * b}.`], [`${a} − ${b} = ${b} − ${a}`, "n", `One is ${a - b}, and the other is ${VX(b - a)}.`], [`${c[0]} ÷ ${c[1]} = ${c[1]} ÷ ${c[0]}`, "n", `One is ${c[0] / c[1]}, and the other is ${VX(c[1] / c[0])}.`]]);
  return SORTQ(mdM(1, { k:"ct", op:"−", a:a === 7 ? 9 : 7, b:3 }, { cat:"md-swap", key:"swap", start:"on", stop:"on", land:"wh", keep:true, q:"The two numbers have been swapped. Is it still true?", sig:"s" + a + b + c[0], nudge:"Work out both sides.", why:() => `${R.map((z, i) => kLx(i, z[2])).join("")}Adding and multiplying can be swapped. Taking away and dividing can’t.` }), R.map((z, i) => [`<b class="nR">${i + 1}.</b> ${nw(z[0])}`, z[1]]), [["y", "True"], ["n", "Not true"]]);
}
function mdTurn(level){
  const k = half(), [x, y] = pick(PRSL), a = rnd(2, 5), b = until(() => rnd(3, 7), z => z !== a); if(k) return CH(mdM(1, { k:"sw", op:"×", a:a === 3 ? 4 : 3, b:a === 3 ? 6 : 5 }, { cat:"md-swap", key:"turn", start:"tn", stop:"wy", help:["tn", "sm"], land:"lt", q:`${XE(x, y)} and ${XE(y, y)} are any two numbers. Which one is always the same as ${XE(`${x} × ${y}`, y)}?`, sig:"t" + x, why:() => `${XE(x, y)} rows of ${XE(y, y)}, turned, are ${XE(y, y)} rows of ${XE(x, y)}. It is the same rectangle, so ${EQX(x + y, y + x, y)}.` }), [[XE(`${y} × ${x}`, y)], [XE(`${x} + ${y}`, y), `Try 3 and 5: ${nbH("3 × 5 = 15")}, but ${nbH("3 + 5 = 8")}.`], [XE(`${x} ÷ ${y}`, y), `Try 6 and 3: ${nbH("6 × 3 = 18")}, but ${nbH("6 ÷ 3 = 2")}.`]], 3);
  return CH(mdM(1, { k:"sw", op:"×", a:a === 3 ? 4 : 3, b:a === 3 ? 6 : 5 }, { cat:"md-swap", key:"turn", start:"hm", stop:"tn", help:["hm"], land:"wy", q:`${a} rows of ${b} is ${a * b}. The rectangle is turned, so now it is ${b} rows of ${a}. How many squares now?`, sig:"u" + a + b, why:() => `Turning it adds nothing and takes nothing away, so there are still ${a * b}: ${nbH(`${a} × ${b} = ${b} × ${a}`)}. That works for any two numbers, because any rectangle can be turned.` }), [[`${a * b}, the same as before`], [`More than ${a * b}`, "Nothing was added. It was only turned."], [`Fewer than ${a * b}`, "Nothing was taken away. It was only turned."]], 3);
}
/* the same for every number, or only for some? */
function mdSame(level){
  if(level === "spicy"){ const k = rnd(0, 2), L = pick(["n", "x"]), a = rnd(3, 6), b = until(() => rnd(1, 5), z => z !== a), d = rnd(2, 5), v = rnd(3, 6), Z = k === 0 ? { l:`${a}${L} + ${b}`, r:`${b}${b === 1 ? "" : ""}${L} + ${a}`, at:1, w:`The groups of ${XE(L)} and the number that is added have changed places. That isn’t a swap of two things that are added` } : k === 1 ? { l:`${d * v} − ${d}${L}`, r:`${d}${L} − ${d * v}`, at:v, w:`Swapping a − gives the opposite number, and only 0 is its own opposite. ${XE(d + L)} has to be ${d * v}` } : { l:`${v} − ${L}`, r:`${L} − ${v}`, at:v, w:"Swapping a − gives the opposite number, and only 0 is its own opposite" }; if(k === 0){ Z.r = `${b === 1 ? "" : b}${L} + ${a}`; }
    const t = Z.at + 2; return NUMQ(mdM(1, k === 0 ? { k:"sl", A:"10 − 2n", B:"2n − 10", an:"S", at:5, n:3, i:1, b:"spicy", l:"spicy" } : { k:"sl", A:"3n + 2", B:"2n + 3", an:"S", at:1, n:4, i:0, b:"spicy", l:"spicy" }, { cat:"md-swap", key:"same", after:true, calc:false, q:`${XE(Z.l)} and ${XE(Z.r)} are the same for just one number. Which one?`, sig:"S" + Z.l, why:() => `${Z.w}. When ${isX(L, Z.at)}, both are ${VX(vA(Z.l, { [L]:Z.at }))}. When ${isX(L, t)}, they are ${VX(vA(Z.l, { [L]:t }))} and ${VX(vA(Z.r, { [L]:t }))}.` }), [Fr_(Z.at, [[0, `Put 0 in: they are ${VX(vA(Z.l, { [L]:0 }))} and ${VX(vA(Z.r, { [L]:0 }))}.`], [Z.at + 1, `Put ${Z.at + 1} in: they are ${VX(vA(Z.l, { [L]:Z.at + 1 }))} and ${VX(vA(Z.r, { [L]:Z.at + 1 }))}.`]], { al:`What ${L} is`, w:"sm" })], `<span class="ansW">${XE(L)} is</span> @0@`); }
  const L = pick(["n", "x", "k"]), c = rnd(2, 9), k = rnd(0, 5), Z = [[`${L} + ${c}`, `${c} + ${L}`, 1, 5], [`${c} − ${L}`, `${L} − ${c}`, 0, c + 3], [`${L} × ${c}`, `${c}${L}`, 1, 4], [`${L} ÷ 2`, `2 ÷ ${L}`, 0, 8], [`${c}${L} + 2`, `2 + ${c}${L}`, 1, 3], [`${L} − ${c}`, `−${c} + ${L}`, 1, c + 4]][k], n = Z[3], A = vA(Z[0], { [L]:n }), B = vA(Z[1], { [L]:n });
  return FORMQ(mdM(1, { k:"sl", A:k === 1 ? "n ÷ 2" : "5 − n", B:k === 1 ? "2 ÷ n" : "n − 5", an:"S", at:k === 1 ? 2 : 5, n:8, i:k === 1 ? 3 : 1, b:"mild" }, { cat:"md-swap", key:"same", start:"nu", stop:"nu", land:"wy", q:`Look at ${XE(Z[0])} and ${XE(Z[1])}. Try ${n} for ${XE(L)}.`, sig:"q" + Z[0], why:() => Z[2] ? `Both are ${VX(A)}, and it works for every number: ${k === 5 ? `taking ${c} away is the same as adding ${VX(-c)}, and adding can be swapped` : k === 2 ? `${XE(c + L)} is ${XE(`${c} × ${L}`)}, and × can be swapped` : "the two things that are added have changed places, and nothing else has"}.` : `${VX(A)} and ${VX(B)} aren’t the same. ${k === 1 ? `Taking away starts from the first number, so swapping changes where you start. They match only when ${isX(L, c)}.` : `One shares ${XE(L)} into 2 parts, and the other shares 2 into ${XE(L)} parts. They match only when ${isX(L, 2)}.`}` }), [rowF(`${XE(Z[0])} is`, Fr_(A, [Z[2] ? null : [k === 1 ? -A : B, k === 1 ? "Which number do you start with?" : "It is the other way round."], [k === 2 ? +`${n}${c}` : null, "Multiply them."]], { w:"sm" })), rowF(`${XE(Z[1])} is`, Fr_(B, [k === 1 ? [-B, "Which number do you start with?"] : null, [k === 3 ? A : null, "It is the other way round: 2 shared into 8 parts."], [k === 2 ? +`${c}${n}` : null, "Side by side means multiply."]], { w:"sm" })), rowPick("So they are the same", [[Z[2] ? "for every number" : "only for some numbers"], [Z[2] ? "only for some numbers" : "for every number", Z[2] ? "Try another number. They match again." : "Look at your two answers."]], [0, 1])]);
}
/* the same thing in a different order */
function mdMany(level){
  const L = pick(LTM), a = rnd(2, 5), b = until(() => rnd(2, 6), z => z !== a), e = `${b} + ${a}${L}`, G = shuffle([`${a}${L} + ${b}`, `${L} × ${a} + ${b}`, `${b} + ${L} × ${a}`]).slice(0, 2), W = [[`${a} + ${b}${L}`, `There the ${b} is multiplied by ${XE(L)}, and the ${a} is added.`], [`${a + b}${L}`, `The ${b} isn’t a number of ${XE(L)}.`]], C = shuffle(G.map(h => ({ h:XE(h), ok:true })).concat(W.map(z => ({ h:XE(z[0]), ok:false, why:z[1] }))));
  return BDQ(mdM(1, { k:"od", p:a === 2 && b === 3 ? 4 : 2, q:a === 2 && b === 3 ? 5 : 3, L:"n", x:3 }, { cat:"md-swap", key:"many", start:"nu", stop:"nu", land:"ru", q:`Choose every card that is always the same as ${XE(e)}.`, sig:"m" + e, why:() => `The two things that are added can be swapped, and so can the two things that are multiplied. The ${a} and the ${b} can’t change jobs. Try 10: ${WKX(e, { [L]:10 })}, but ${WKX(W[0][0], { [L]:10 })}.` }), { mode:"many", L:C });
}
/* Medium: write the other term first */
function mdMove(level){
  const L = pick(LTM), m = rnd(2, 9), c = until(() => rnd(2, 12), z => z !== m), k = half(.75), e = k ? `${c} − ${m}${L}` : `−${c} + ${m}${L}`, s = k ? `−${m}${L} + ${c}` : `${m}${L} − ${c}`, v = 2, f = A => { const t = A.M[0]; return t && Object.keys(t.v).length > 0; };
  return MBQ(mdM(1, { k:"mv", c:m === 3 ? 9 : 8, m:m === 3 ? 2 : 3, L:"x", n:2, l:"med" }, { cat:"md-swap", key:"move", start:"sy", stop:"wr", help:["sy", "nu"], land:"wy", q:`Write ${XE(e)} with the ${XE(L)} term first.`, sig:"v" + e, why:() => `Each term takes the sign in front of it when it moves: ${XE(s)}. ${k ? `Taking ${XE(m + L)} away is the same as adding ${XE(`−${m}${L}`)}, and adding can be swapped. ` : ""}Try ${v}: both are ${VX(vA(e, { [L]:v }))}.` }), [boxX(L)], "@0@", ([A]) => {
    if(!A.L.length) return { nudge:`Keep ${XE(L)} in it.` }; if(isE(A, e)){ if(!A.M.every(Boolean) || A.M.length !== 2) return { nudge:`That is worth the same. Write it with two terms, the ${XE(L)} term first.` }; if(!f(A)) return { nudge:`That is right, but the ${XE(L)} term isn’t first.` }; const q = longX(A); return q ? { nudge:q } : true; }
    if(isE(A, k ? `${m}${L} − ${c}` : `${m}${L} + ${c}`)) return k ? `The minus sign belongs to ${XE(m + L)}. It has to move too.` : `The minus sign belongs to the ${c}. It has to move too.`; if(isE(A, `${c}${L} − ${m}`) || isE(A, `${m}${L} + ${c}`)) return `Try ${isX(L, v)}: ${XE(e)} is ${VX(vA(e, { [L]:v }))}, but yours is ${VX(r6(A.v({ [L]:v })))}.`; return tellX(e, A, { [L]:v }); }, { sol:axText(s), solX:[s] });
}

/* ---------- grouping ---------- */
const EZP = { sweet:[[2, 5, 10], [4, 5, 20], [2, 15, 30], [6, 5, 30]], mild:[[4, 25, 100], [2, 35, 70], [4, 15, 60], [2, 45, 90], [4, 25, 100]] };
function mdEasy(level){
  const ad = half(level === "sweet" ? .4 : .3); let x, y, m, r, op; if(ad){ op = "+"; const T = level === "sweet" ? pick([20, 40, 50]) : pick([100, 100, 70]); x = rnd(Math.ceil(T * .3), Math.floor(T * .8)); if(x % 10 === 0) x += 3; y = T - x; m = until(() => rnd(12, level === "sweet" ? 38 : 49), z => z % 10 && (z + x) % 10 && (z + y) % 10); r = T; if(!m || x === y) return null; } else { op = "×"; [x, y, r] = pick(EZP[level === "sweet" ? "sweet" : "mild"]); if(half()) [x, y] = [y, x]; m = pick(level === "sweet" ? [7, 9, 3] : [7, 9, 11, 3]); }
  const f = (p, q) => op === "+" ? p + q : p * q, ans = f(r, m), e = `${x} ${op} ${m} ${op} ${y}`; return FORMQ(mdM(2, op === "+" ? { k:"ez", op:"+", N:[17, 36, 3], l:"mild" } : { k:"ez", op:"×", N:m === 7 ? [2, 17, 5] : [25, 7, 4], l:"mild" }, { cat:"md-group", key:"easy", start:"pk", stop:"sw", help:["pk"], land:"wy", q:`${nw(e)}`, sig:"e" + e, why:() => `${nbH(`${x} ${op} ${y} = ${r}`)}, and ${nbH(`${r} ${op} ${m} = ${ans}`)}. Everything is ${op === "+" ? "added" : "multiplied"}, so you can swap and group it any way you like.` }), [rowPick("Which two go well together?", [[`${x} and ${y}`], [`${x} and ${m}`, `${nbH(`${x} ${op} ${m} = ${f(x, m)}`)}. Is there an easier pair?`], [`${m} and ${y}`, `${nbH(`${m} ${op} ${y} = ${f(m, y)}`)}. Is there an easier pair?`]]), rowF("So what is it?", Fr_(ans, [[r, `Now ${op === "+" ? "add" : "multiply by"} the ${m} as well.`], op === "×" ? [r + m, `Multiply by the ${m}. Don’t add it.`] : null]))]);
}
/* where the grouping does matter */
function mdGroupQ(level){
  const mn = half(.65), [a, b, c] = mn ? until(() => [rnd(14, 25), rnd(6, 10), rnd(2, 5)], z => z[0] - z[1] - z[2] > 1) : pick([[24, 4, 2], [12, 6, 2], [18, 6, 3], [36, 6, 2], [40, 4, 2]]), o = mn ? "−" : "÷", f = (p, q) => mn ? p - q : p / q, l = f(f(a, b), c), r = f(a, f(b, c));
  return FORMQ(mdM(2, { k:"sg", op:o, N:mn ? a === 18 ? [20, 8, 5] : [18, 7, 4] : a === 24 ? [12, 6, 2] : [24, 6, 2], l:"spicy" }, { cat:"md-group", key:"grp", start:"g1", stop:"g2", help:["g1"], land:"wh", q:"Do the brackets first.", sig:"g" + a + b + c, why:() => `They are ${l} and ${r}, so the grouping matters for ${o}. With no brackets, go from left to right: ${nbH(`${a} ${o} ${b} ${o} ${c} = ${l}`)}.` }), [rowF(nw(`(${a} ${o} ${b}) ${o} ${c} =`), Fr_(l, [[r, `Do ${nbH(`${a} ${o} ${b}`)} first.`]], { w:"sm" })), rowF(nw(`${a} ${o} (${b} ${o} ${c}) =`), Fr_(r, [[l, `Do ${nbH(`${b} ${o} ${c}`)} first.`]], { w:"sm" })), rowPick(`${nw(`${a} ${o} ${b} ${o} ${c}`)} is`, [["the same as the first one"], ["the same as the second one", "With no brackets, you work from left to right."]], [0, 1])]);
}
/* 2 × 3x is 6x */
function mdTimes(level){
  const L = pick(LTM), c = rnd(2, 5), m = until(() => rnd(2, 6), z => z !== c), rv = half(.35), e = rv ? `${m}${L} × ${c}` : `${c} × ${m}${L}`; return CH(mdM(2, { k:"tx", c:c === 2 ? 3 : 2, m:m === 3 ? 4 : 3, L:"x", n:5, l:"med" }, { cat:"md-mul", key:"times", start:"sy", stop:"nu", help:["sy"], land:"gp", q:`What is ${XE(e)}?`, sig:"x" + e, why:() => `${rv ? `That is the same as ${XE(`${c} × ${m}${L}`)}. ` : ""}${c} rows, with ${m} groups of ${XE(L)} in each row, are ${c * m} groups of ${XE(L)}: ${XE(c * m + L)}.` }), [[XE(c * m + L)], [XE(c + m + L), `That adds the ${c} and the ${m}. There are ${c} rows of ${XE(m + L)}.`], [XE(`${c * m}${L}^2`), `There is only one ${XE(L)} to multiply, so it isn’t squared.`], [XE(`${c}${m}${L}`), "The digits don’t go side by side. Multiply them."]], 4);
}

/* ---------- multiplying terms ---------- */
function mdMul(level){
  const [x, y] = pick(PRSL), sw = level === "sweet", p = rnd(2, sw ? 5 : 7), q = until(() => rnd(sw ? 2 : 3, sw ? 4 : 9), z => z !== p), one = sw && half(.25), Q = one ? 1 : q, e = `${p}${x} × ${Q === 1 ? "" : Q}${y}`;
  return CH(mdM(3, { k:"ab", p:p === 3 ? 4 : 3, q:2, la:"a", lb:"b", a:4, b:3 }, { cat:"md-mul", key:"mul", start:"tl", stop:"on", help:["tl"], land:"wy", q:`What is ${XE(e, y)}?`, sig:"M" + e, why:() => `Multiply the numbers together, and the letters together: ${one ? `there are ${p} tiles of ${XE(x + y, y)}` : `${nbH(`${p} × ${Q} = ${p * Q}`)}, and ${XE(`${x} × ${y}`, y)} is ${XE(x + y, y)}`}. So it is ${XE(`${p * Q}${x}${y}`, y)}.` }), [[XE(`${p * Q}${x}${y}`, y)], [XE(`${p + Q}${x}${y}`, y), `That adds the numbers. The sign is ×.`], [XE(one ? `${p}${x} + ${y}` : `${p * Q}(${x} + ${y})`, y), `The letters are multiplied too, not added.`], one ? null : [XE(`${p * Q}${x} + ${y}`, y), `The letters are multiplied too, not added.`]], 3);
}
function mdMulT(level){
  const [x, y] = pick(PRSL), k = rnd(0, 2), p = rnd(2, 9), q = rnd(3, 9), r = pick([2, 3, 4, 5]), e = k === 0 ? `${p}${x} × ${q}${y}` : k === 1 ? `${r} × ${p}${x} × ${rnd(2, 4)}` : `${p}${y} × ${q} × ${x}`, sol = TS(e), N = e.match(/\d+/g).map(Number); return TYQ(mdM(3, k === 1 ? { k:"th", F:["2", "3a", "4b"], V:{ a:2, b:5 }, l:"med" } : { k:"th", F:["2a", "3b", "4"], V:{ a:2, b:5 }, l:"med" }, { cat:"md-mul", key:"mulT", start:"sy", stop:"wr", help:["sy", "nb", "lt"], land:"ck", q:`Write ${XE(e, y)} as one short term.`, sig:"N" + e, why:() => `The numbers go together, and the letters go together: ${nbH(`${N.join(" × ")} = ${N.reduce((a, b) => a * b, 1)}`)}. So it is ${XE(sol, y)}.` }), { noAsk:true, sol, two:y, at:k === 1 ? { [x]:2 } : { [x]:2, [y]:3 }, no:[[`${N.reduce((a, b) => a + b, 0)}${k === 1 ? x : x + y}`, "That adds the numbers. The signs are ×."]].concat(k === 1 ? [[`${N.reduce((a, b) => a * b, 1)}${x}^3`, `There is only one ${XE(x, y)}.`]] : [[`${N.reduce((a, b) => a * b, 1)}(${x} + ${y})`, "The letters are multiplied too, not added."]]) });
}
/* × beside + */
function mdSq(level){
  const L = pick(LTM), p = rnd(2, 5), q = until(() => rnd(2, 6), z => p * z !== p + z); if(level === "mild") return FORMQ(mdM(3, { k:"aa", p:p === 3 ? 4 : 3, q:p === 3 ? 3 : 2, L:"a", a:4, l:"mild" }, { cat:"md-sq", key:"sq", start:"nu", stop:"on", help:["nu"], land:"wy", q:"One multiplies, and the other adds.", sig:"Q" + p + q + L, why:() => `${XE(`${p}${L} × ${q}${L}`)} is a rectangle: ${p * q} tiles, each ${XE(L)} by ${XE(L)}. ${XE(`${p}${L} + ${q}${L}`)} is a longer strip: ${p + q} groups of ${XE(L)}. When ${isX(L, 4)}, they are ${VX(p * q * 16)} and ${VX((p + q) * 4)}.` }), [rowPick(`${XE(`${p}${L} × ${q}${L}`)} is`, [[XE(`${p * q}${L}^2`)], [XE(p * q + L), `There are two ${XE(L)}’s multiplied.`], [XE(`${p + q}${L}^2`), "The numbers are multiplied as well."]]), rowPick(`${XE(`${p}${L} + ${q}${L}`)} is`, [[XE(p + q + L)], [XE(`${p + q}${L}^2`), `Adding makes more groups of ${XE(L)}. It doesn’t make ${XE(`${L}^2`)}.`], [XE(p * q + L), "That multiplies the numbers. Here they are added."]])]);
  const e1 = `${p}${L} × ${q}${L}`, e2 = `${p}${L} + ${q}${L}`; return TYQ2(mdM(3, { k:"aa", p:p === 3 ? 4 : 3, q:p === 3 ? 3 : 2, L:"a", a:4, l:"mild" }, { cat:"md-sq", key:"sq", start:"nu", stop:"wr", help:["nu", "on"], land:"wy", q:"Write each one as one short term.", sig:"q" + p + q + L, why:() => `× makes a rectangle: ${p * q} tiles, each ${XE(L)} by ${XE(L)}, so ${XE(`${p * q}${L}^2`)}. + makes a longer strip: ${XE(p + q + L)}.` }), [{ noAsk:true, al:plainT(XE(e1)), sol:`${p * q}${L}^2`, at:{ [L]:4 }, no:[[p * q + L, `Two ${XE(L)}’s are multiplied there, so ${XE(`${p * q}${L}^2`)}.`], [`${p + q}${L}^2`, "The numbers are multiplied as well."]] }, { noAsk:true, al:plainT(XE(e2)), sol:p + q + L, at:{ [L]:4 }, no:[[`${p + q}${L}^2`, `Adding makes more groups of ${XE(L)}. It doesn’t make ${XE(`${L}^2`)}.`], [p * q + L, "That multiplies the numbers. Here they are added."]] }], `<span class="ansW">${XE(e1)} =</span> @0@|<span class="ansW">${XE(e2)} =</span> @1@`);
}
/* every card that is worth the same */
function mdCards(level){
  const [x, y] = pick(PRSL), md = level === "medium", n = pick([12, 18, 20, 24]), D = [2, 3, 4, 5, 6, 8, 9].filter(d => n % d === 0 && n / d > 1), T = md ? `${n}${x}^2` : `${n}${x}${y}`, y2 = md ? x : y, G = shuffle(D.map(d => `${d}${x} × ${n / d}${y2}`).concat(md ? [] : D.slice(0, 2).map(d => `${d}${y} × ${n / d}${x}`), [`${D[0]} × ${n / D[0]}${x}${md ? "" : y}${md ? ` × ${x}` : ""}`])).slice(0, 3), s = pick(D.filter(d => d !== n / d).length ? D.filter(d => d !== n / d) : D), W = shuffle([[`${s}${x} + ${n / s}${y2}`, md ? `That adds, so it is ${XE(s + n / s + x, y)}.` : "That adds two different things. It doesn’t multiply them."], [`${n}${x} × ${n}${y2}`, `That is ${XE(TS(`${n}${x} × ${n}${y2}`), y)}.`], md ? [`${n / 2}${x} + ${n / 2}${x}`, `That is ${XE(n + x)}, not ${XE(T)}.`] : [`${n - 5}${x} × 5${y}`, `The numbers are multiplied, not added: ${n - 5} × 5 is ${(n - 5) * 5}.`]]).slice(0, 2), C = shuffle(G.map(h => ({ h:XE(h, y), ok:true })).concat(W.map(z => ({ h:XE(z[0], y), ok:false, why:z[1] }))));
  return BDQ(mdM(3, md ? { k:"aa", p:3, q:2, L:"a", a:4, l:"mild" } : { k:"ab", p:3, q:2, la:"a", lb:"b", a:4, b:3 }, { cat:"md-miss", key:"cards", start:md ? "nu" : "tl", stop:"on", help:md ? ["nu"] : ["tl"], land:"wr", q:`Choose every card that multiplies to make ${XE(T, y)}.`, sig:"C" + T + C.map(z => plainT(z.h)).join(), why:() => `The numbers have to multiply to make ${n}, and the letters have to make ${XE(md ? `${x}^2` : x + y, y)}.` }), { mode:"many", L:C });
}
function mdThree(level){
  const [x, y] = pick(PRSL), sp = level === "spicy", sq = sp && half(.6), F = until(() => [rnd(2, 5), rnd(2, 5), rnd(2, 5)], z => prodL(z) <= (sp ? 90 : 60) && new Set(z).size > 1), ng = sp ? !sq || half(.4) : half(.3), P = sq ? shuffle([x, x, y]) : shuffle([x, y, ""]), t = P.map((l, i) => F[i] + l), e = `${ng ? "−" : ""}${t.join(" × ")}`, sol = TS(e), n = prodL(F), lt = sq ? `${x}^2${y}` : x + y;
  return TYQ(mdM(3, { k:"th", F:["2a", "3b", "4"], V:{ a:2, b:5 }, l:"med" }, { cat:"md-mul", key:"three", start:"sy", stop:"wr", help:["sy", "nb", "lt"], land:"ck", after:sp, q:`Write ${XE(e, y)} as one short term.`, sig:"H" + e, why:() => `The numbers are ${nbH(`${ng ? "−" : ""}${F.join(" × ")} = ${ng ? "−" : ""}${n}`)}, and the letters are ${XE(lt, y)}${sq ? `, because ${XE(x, y)} is there twice` : ""}. So it is ${XE(sol, y)}.` }), { noAsk:true, sol, two:y, at:{ [x]:2, [y]:5 }, no:[[TS(e.replace("−", "")).replace(/^/, ng ? "" : "−"), ng ? "One of the numbers is negative, so the answer is negative." : "None of the numbers is negative."], [`${ng ? "−" : ""}${sumL0(F)}${lt}`, "That adds the numbers. The signs are ×."], sq ? [`${ng ? "−" : ""}${n}${x}${y}`, `${XE(x, y)} is multiplied twice, so it is squared.`] : [`${ng ? "−" : ""}${n}(${x} + ${y})`, "The letters are multiplied too."]] });
}
const prodL = L => L.reduce((a, v) => a * v, 1), sumL0 = L => L.reduce((a, v) => a + v, 0);

/* ---------- dividing terms ---------- */
function mdShare(level){
  const L = pick(LTM), d = rnd(2, 6), m = until(() => rnd(2, 7), z => z !== d), n = d * m; return CH(mdM(4, { k:"sh", n:d === 4 ? 15 : 12, d:d === 4 ? 3 : 4, L:"x", v:5 }, { cat:"md-div", key:"share", start:"nu", stop:"dl", help:["nu"], land:"wy", q:`What is ${XE(`${n}${L} ÷ ${d}`)}?`, sig:"h" + n + d + L, why:() => `Share ${n} groups of ${XE(L)} into ${d} equal rows. Each row has ${m} groups of ${XE(L)}: ${XE(m + L)}.` }), [[XE(m + L)], [String(m), `The groups were shared, and each one is still a whole ${XE(L)}.`], [XE(n - d + L), `That takes ${d} away. The sign is ÷.`], [XE(n * d + L), "That multiplies."]], 3);
}
function mdFit(level){
  const L = pick(LTM), d = rnd(2, 6), m = until(() => rnd(2, 7), z => z !== d), n = d * m; return CH(mdM(4, { k:"ft", n:d === 4 ? 15 : 12, d:d === 4 ? 3 : 4, L:"x", v:5, l:"mild" }, { cat:"md-div", key:"fit", start:"nu", stop:"ft", help:["nu"], land:"sl", q:`What is ${XE(`${n}${L} ÷ ${d}${L}`)}?`, sig:"f" + n + d + L, why:() => `How many groups of ${XE(d + L)} fit in ${XE(n + L)}? ${cap(numW1(m))}, however long ${XE(L)} is. So it is just ${m}.` }), [[String(m)], [XE(m + L), `The ${XE(L)}’s make a pair that is 1, so there is no ${XE(L)} left. It asks how many fit.`], [String(n - d), `That takes ${d} away. The sign is ÷.`], [XE(n - d + L), `That takes away. The sign is ÷.`]], 3);
}
function mdSF(level){
  const L = pick(LTM), d = rnd(2, 6), m = until(() => rnd(2, 9), z => z !== d), n = d * m, e1 = `${n}${L} ÷ ${d}`, e2 = `${n}${L} ÷ ${d}${L}`, w = () => `${XE(e1)} shares ${n} groups of ${XE(L)} into ${d} rows, so each row has ${XE(m + L)}. ${XE(e2)} asks how many groups of ${XE(d + L)} fit in ${XE(n + L)}: ${m}.`;
  if(level === "mild") return FORMQ(mdM(4, { k:"ft", n:d === 4 ? 15 : 12, d:d === 4 ? 3 : 4, L:"x", v:5, l:"mild" }, { cat:"md-div", key:"sf", start:"nu", stop:"ft", help:["nu"], land:"cm", q:"Share it, or see how many fit.", sig:"F" + n + d + L, why:w }), [rowPick(`${XE(e1)} is`, [[XE(m + L)], [String(m), `Each row still has whole ${XE(L)}’s in it.`], [XE(n - d + L), "That takes away. The sign is ÷."]]), rowPick(`${XE(e2)} is`, [[String(m)], [XE(m + L), `The ${XE(L)}’s make a pair that is 1, so no ${XE(L)} is left.`], [String(n - d), "That takes away. The sign is ÷."]])]);
  const one = half(.25), E1 = one ? `${n}${L} ÷ ${n}${L}` : e2, s2 = one ? "1" : String(m); return TYQ2(mdM(4, { k:"ft", n:d === 4 ? 15 : 12, d:d === 4 ? 3 : 4, L:"x", v:5, l:"mild" }, { cat:"md-div", key:"sf", start:"nu", stop:"wr", help:["nu", "ft"], land:"cm", q:`Write each answer as short as it can be. ${NOT0}`, sig:"g" + n + d + L + one, why:() => one ? `${XE(e1)} shares ${n} groups into ${d} rows, so each row has ${XE(m + L)}. Any number divided by itself is 1, and ${XE(n + L)} is a number.` : w() }), [{ noAsk:true, al:plainT(XE(e1)), sol:m + L, at:{ [L]:5 }, no:[[String(m), `Each row still has whole ${XE(L)}’s in it.`]], box:{ letters:L } }, { noAsk:true, al:plainT(XE(E1)), sol:s2, at:{ [L]:5 }, no:one ? [["0", "A number divided by itself is 1, not 0. How many fit into itself?"], [L, `The ${XE(L)}’s make a pair that is 1 too.`]] : [[m + L, `The ${XE(L)}’s make a pair that is 1, so no ${XE(L)} is left.`]], box:{ letters:L, keys:[L, "(", ")", "/", "²", "+", "−"] } }], `<span class="ansW">${XE(e1)} =</span> @0@|<span class="ansW">${XE(E1)} =</span> @1@`);
}
/* a simple algebraic fraction */
function mdFrac(level){
  const [x, y] = pick(PRSL), sp = level === "spicy", g = pick(sp ? [2, 3, 4, 5, 6] : [2, 3, 4, 5]), [n1, d1] = until(() => [rnd(sp ? 1 : 2, 7), rnd(1, 5)], z => gcdT(z[0], z[1]) === 1 && z[0] !== z[1] && (!sp || z[1] > 1)), k = rnd(0, 3), top = k === 3 ? x : x + y, bot = k === 0 ? y : k === 1 ? x : k === 2 ? (sp ? x + y : x) : x, both = top === bot, N = `${g * n1}${top}`, D = `${g * d1 === 1 ? "" : g * d1}${bot}`, e = `{${N}}/{${D}}`, rest = both ? "" : top.replace(bot, ""), sol = TS(`${N} ÷ ${D}`), bad1 = `{${n1}${top}}/{${d1 === 1 ? "" : d1}${bot}}`;
  const V = { [x]:5, [y]:4 }, no = [[`${g * n1 - g * d1}${rest || ""}` || "0", "The numbers are divided, not taken away."]]; if(rest) no.push([d1 === 1 ? `${n1}${top}` : `{${n1}${top}}/{${d1}}`, `The ${XE(bot, y)} on the top and the ${XE(bot, y)} on the bottom make a pair that is 1.`]); else no.push([d1 === 1 ? n1 + bot[0] : `{${n1}${bot[0]}}/{${d1}}`, "Every letter has made a pair that is 1, so there are none left."]);
  if(n1 !== d1) no.push([TS(`${d1}${rest} ÷ ${n1}`), "The numbers are upside down."]); void bad1;
  return TYQ(mdM(4, { k:"pr", n:12, d:8, vt:["x", "y"], vb:["x"], V:{ x:5, y:4 }, l:"med" }, { cat:"md-frac", key:"frac", start:"sy", stop:"wr", help:["sy", "nb", "lt"], land:"ck", after:sp, q:`Write ${XE(e, y)} in its simplest form. ${NOT0}`, sig:"R" + e, why:() => `${g * n1} and ${g * d1} are both groups of ${g}, and ${XE(bot, y)} is on the top and on the bottom. Each of those pairs is 1. What is left is ${XE(sol, y)}. When ${valsP(V, y)}, both are ${VX(vA(e, V))}.` }), { noAsk:true, sol, two:y, lt:x + y, at:V, no:no.filter(z => z[0] && z[0] !== sol && !/undefined/.test(z[0])) });
}

/* ---------- mixed operations ---------- */
function mdGroups(level){
  const U = rnd(3, 12), p = rnd(2, 9), q = until(() => rnd(2, 9), z => z !== p), mn = p > q + 1 && half(.45), s = mn ? "−" : "+", r = mn ? p - q : p + q, bg = half(.25) ? pick([99, 25, 100, 250]) : U; return NUMQ(mdM(5, { k:"nm", f:"", p:4, q:2, s:"+", r:3, fst:1, U:bg === 5 ? 6 : 5, v:0 }, { cat:"md-mix", key:"groups", start:"hm", stop:"hm", land:"an", calc:false, q:`${cap(numW1(p))} groups of ${bg} ${mn ? "take away" : "and"} ${numW1(q)} groups of ${bg}. What number goes in the box?`, sig:"G" + p + q + bg + s, why:() => `${p} groups ${mn ? `take away ${q} groups leaves` : `and ${q} groups make`} ${r} groups, whatever is in them. So ${nbH(`${p} × ${bg} ${s} ${q} × ${bg} = ${r} × ${bg}`)}. With a letter, ${EQX(`${p}n ${s} ${q}n`, `${r === 1 ? "" : r}n`)}.` }), [Fr_(r, [[p * q, `That multiplies the numbers of groups. ${mn ? "Take them away" : "Put them together"}.`], [mn ? p + q : p - q, mn ? "Some are taken away." : "They are put together."], [r * bg, `That is what it is all worth. How many groups of ${bg} is it?`]], { al:"The number in the box", w:"sm" })], `<span class="nw eqn">${p} × ${bg} ${s} ${q} × ${bg} = @0@ × ${bg}</span>`);
}
const mixZ = (lev, U) => until(() => { const f = pick(["×", "÷", "÷"]), q = rnd(2, 4), m = rnd(2, 6), p = f === "÷" ? m * q : m, w = f === "÷" ? m : m * q, s = pick(["+", "−"]), r = rnd(2, 12), fst = s === "−" ? w > r ? 1 : 0 : rnd(0, 1); return { f, p, q, s, r, w, fst, U }; }, z => { const e = z.s === "+" ? z.r + z.w : Math.abs(z.r - z.w), a = z.f === "÷" ? z.p / z.q : z.p * z.q, lr = z.fst ? null : z.f === "÷" ? (z.s === "+" ? z.r + z.p : z.r - z.p) / z.q : (z.s === "+" ? z.r + z.p : z.r - z.p) * z.q; return z.r !== z.w && e >= 2 && e <= 20 && z.p <= 24 && z.w <= 18 && z.r !== z.p && (z.fst || lr !== e) && a > 0; });
const mixP = z => { const u = String(z.U), g = n => /[a-z]/.test(u) ? `${n === 1 ? "" : n}${u}` : `${n} × ${u}`, T = `${g(z.p)} ${z.f} ${z.q}`; return { T, e:z.fst ? `${T} ${z.s} ${g(z.r)}` : `${g(z.r)} ${z.s} ${T}`, ans:z.s === "+" ? z.r + z.w : Math.abs(z.r - z.w), oth:g(z.r), g, lr:z.fst ? null : z.f === "÷" ? (z.s === "+" ? z.r + z.p : z.r - z.p) / z.q : (z.s === "+" ? z.r + z.p : z.r - z.p) * z.q, end:z.fst ? `${z.q} ${z.s} ${g(z.r)}` : `${g(z.r)} ${z.s} ${g(z.p)}` }; };
function mdFirst(level){
  const z = mixZ("mild", rnd(3, 9)); if(!z) return null; const P = mixP(z), H = s => nw(s); return CH(mdM(5, { k:"nm", f:z.f === "÷" ? "÷" : "×", p:z.f === "÷" ? 6 : 3, q:2, s:"+", r:4, fst:0, U:z.U === 5 ? 4 : 5, v:0, l:"mild" }, { cat:"md-mix", key:"first", start:"wf", stop:"wf", land:"jn", q:`${H(P.e)}. What do you have to do before you can ${z.s === "+" ? "add" : "take away"}?`, sig:"D" + P.e, why:() => `The ${z.f} belongs to its own piece. ${H(P.T)} is worked out first: it is ${H(`${z.w} × ${z.U}`)}. Then ${z.s === "+" ? "add" : "take away"}.` }), [[H(P.T)], [H(P.end), z.fst ? `The ${z.q} belongs to the ${z.f} in front of it.` : `The ${H(P.g(z.p))} belongs to the ${z.f} that comes after it.`], ["Nothing. Go from left to right", `× and ÷ come before + and −, wherever they are.`]], 3);
}
function mdMixN(level){
  const z = mixZ("mild", pick([4, 5, 6, 7, 8, 9])); if(!z) return null; const P = mixP(z); return NUMQ(mdM(5, { k:"nm", f:z.f === "÷" ? "÷" : "×", p:z.f === "÷" ? 6 : 3, q:2, s:"+", r:4, fst:0, U:z.U === 5 ? 4 : 5, v:0, l:"mild" }, { cat:"md-mix", key:"mixN", start:"wf", stop:"t1", help:["wf"], land:"jn", calc:false, q:"What number goes in the box?", sig:"E" + P.e, why:() => `Do the ${z.f} first: ${nw(P.T)} is ${nw(`${z.w} × ${z.U}`)}. Then ${z.fst ? `${z.w} groups ${z.s === "+" ? "and" : "take away"} ${z.r} groups` : `${z.r} groups ${z.s === "+" ? "and" : "take away"} ${z.w} groups`} ${z.s === "+" ? "make" : "leaves"} ${P.ans}.` }), [Fr_(P.ans, [[P.lr, `That goes from left to right. The ${z.f} comes first.`], [P.ans * z.U, `That is what it is all worth. How many groups of ${z.U} is it?`], [z.s === "+" ? Math.abs(z.r - z.w) : z.r + z.w, `Look at the ${z.s} sign.`]], { al:"The number in the box", w:"sm" })], `<span class="nw eqn">${P.e} = @0@ × ${z.U}</span>`);
}
function mdMixS(level){
  const L = pick(LTM), k = half(.6); let e, M, W, p, q, r, d, m; if(k){ p = rnd(2, 4); q = rnd(2, 4); d = rnd(2, 4); m = rnd(2, 5); r = rnd(2, 6); const s1 = pick(["+", "−"]), t = p * q - (s1 === "−" ? r : -r) + m; if(t < 2 || p * q <= r) return null; e = `${p}${L} × ${q} ${s1} ${r}${L} + ${d * m}${L} ÷ ${d}`; M = t; W = `${XE(`${p}${L} × ${q}`)} is ${XE(p * q + L)}, and ${XE(`${d * m}${L} ÷ ${d}`)} is ${XE(m + L)}. Then ${EQX(`${p * q}${L} ${s1} ${r}${L} + ${m}${L}`, t + L)}`; }
  else { d = 2; p = pick([3, 5, 7, 9]); r = rnd(Math.ceil(p / 2) + 1, 12); if(r === p) return null; const s1 = pick(["+", "−"]); e = `${r}${L} ${s1} ${p}${L} ÷ 2`; M = s1 === "+" ? r + p / 2 : r - p / 2; W = `${XE(`${p}${L} ÷ 2`)} is ${XE(`${p}${L}/2`)}, or ${vs(p / 2)} groups of ${XE(L)}. Then ${r} ${s1 === "+" ? "and" : "take away"} ${vs(p / 2)} is ${vs(M)} groups, which is ${XE(TS(`${2 * M}${L} ÷ 2`))}`; }
  const sol = k ? M + L : TS(`${2 * M}${L} ÷ 2`), lr = k ? null : e.includes("+") ? (r + p) / 2 : (r - p) / 2; return TYQ(mdM(5, { k:"mx", f:"÷", p:6, q:2, s:"−", r:10, fst:0, U:"x", v:5, l:"med" }, { cat:"md-mix", key:"mixT", after:true, q:`Write ${XE(e)} as one short term.`, sig:"X" + e, why:() => `${W}.` }), { noAsk:true, sol, at:{ [L]:4 }, no:[lr != null && lr > 0 ? [TS(`${2 * lr}${L} ÷ 2`), `That goes from left to right. ${XE(`${p}${L} ÷ 2`)} is one term, so it comes first.`] : null, [TS(`${rat1(M).n}${L}^2 ÷ ${rat1(M).d}`), `Adding and taking away groups of ${XE(L)} gives groups of ${XE(L)}, not ${XE(`${L}^2`)}.`]].filter(Boolean) });
}
function mdMixT(level){
  const L = pick(LTM), z = mixZ("medium", L); if(!z) return null; const P = mixP(z), sol = P.ans === 1 ? L : P.ans + L; return TYQ(mdM(5, { k:"mx", f:z.f, p:z.f === "÷" ? 6 : 3, q:2, s:z.s, r:10, fst:0, U:"x", v:5, l:"med" }, { cat:"md-mix", key:"mixT", start:"wf", stop:"jn", help:["wf", "t1"], land:"lr", q:`Write ${XE(P.e)} as one short term.`, sig:"X" + P.e, why:() => `${XE(P.T)} is one term, ${XE((z.w === 1 ? "" : z.w) + L)}. Work that out first. Then ${EQX(z.fst ? `${z.w}${L} ${z.s} ${z.r}${L}` : `${z.r}${L} ${z.s} ${z.w}${L}`, sol)}. When ${isX(L, 5)}, both are ${VX(P.ans * 5)}.` }), { noAsk:true, sol, at:{ [L]:5 }, no:[P.lr != null ? [TS(`${P.lr < 0 ? "−" : ""}${rat1(Math.abs(P.lr)).n}${L} ÷ ${rat1(Math.abs(P.lr)).d}`), `That goes from left to right. ${XE(P.T)} is one term, so it comes first.`] : null, [`${P.ans}${L}^2`, `Adding and taking away groups of ${XE(L)} gives groups of ${XE(L)}, not ${XE(`${L}^2`)}.`], [String(P.ans), `They are groups of ${XE(L)}. Keep the ${XE(L)}.`]].filter(Boolean) });
}
/* Spicy: two letters, and terms that may not join */
const NJQ = [
  () => { const L = pick(LTM), p = rnd(2, 5), q = rnd(2, 4), r = rnd(2, 9); return { e:`${p}${L} × ${q}${L} ${pick(["+", "−"])} ${r}${L}`, j:0 }; },
  () => { const L = pick(LTM), p = rnd(2, 5), q = rnd(2, 4), r = until(() => rnd(2, 9), z => z !== p * q); return { e:`${p}${L} × ${q}${L} ${r < p * q ? pick(["+", "−"]) : "+"} ${r}${L}^2`, j:1 }; },
  () => { const [x, y] = pick(PRSL), p = rnd(2, 5), q = rnd(2, 4), r = until(() => rnd(2, 9), z => z < p * q); return { e:`${p}${x} × ${q}${y} ${pick(["+", "−"])} ${r}${x}${y}`, j:1, two:y }; },
  () => { const [x, y] = pick(PRSL), d = rnd(2, 5), m = rnd(2, 6), r = until(() => rnd(2, 9), z => z !== m); return { e:`${d * m}${x}${y} ÷ ${d}${y} ${r < m ? pick(["+", "−"]) : "+"} ${r}${x}`, j:1, two:y }; },
  () => { const [x, y] = pick(PRSL), d = rnd(2, 5), m = rnd(2, 6), r = rnd(2, 9); return { e:`${d * m}${x}${y} ÷ ${d}${x} + ${r}${x}`, j:0, two:y }; },
  () => { const [x, y] = pick(PRSL), d = rnd(2, 4), m = rnd(2, 5), p = rnd(2, 4), q = rnd(2, 3), s = pick(["+", "−"]); if(s === "−" && p * q <= m) return null; return { e:`${p}${x} × ${q} ${s} ${d * m}${x}${y} ÷ ${d}${y}`, j:1, two:y }; }
];
function mdNj(level){
  const Z = until(() => pick(NJQ)()), R = readT(Z.e), M = R.map(trV), C = colT(M), sol = poS(C), x = AL.letA(Z.e), V = { [x[0]]:5 }; if(x[1]) V[x[1]] = 2; if(!C.length || C.some(t => t.q !== 1)) return null; const y = Z.two || "", p1 = Z.e.split(/ (?=[+−] )/), sgn = p1[1][0], b = p1[1].slice(2), M2 = M.map(t => tmS(t, 1));
  const no = []; if(!Z.j){ no.push([`${M[0].p + M[1].p}${ltP(M[0])}`, `${XE(tmS(M[0]), y)} and ${XE(M2[1], y)} aren’t the same kind of term, so they can’t be put together.`], [`${M[0].p + M[1].p}${ltP(M[1])}`, `${XE(tmS(M[0]), y)} and ${XE(M2[1], y)} aren’t the same kind of term, so they can’t be put together.`]); }
  return TYQ(mdM(5, { k:"nj", e:Z.j ? "3a × 2b + 4ab" : "3a × 2a + 4a", V:Z.j ? { a:5, b:2 } : { a:5 }, l:"spicy" }, { cat:"md-mix", key:"nj", after:true, q:`Write ${XE(Z.e, y)} as short as it can be.${y ? ` ${NOT0}` : ""}`, sig:"J" + Z.e, why:() => `Do the × and ÷ first. ${/[×÷]/.test(p1[0]) ? `${XE(p1[0], y)} is ${XE(tmS(M[0]), y)}` : ""}${/[×÷]/.test(p1[0]) && /[×÷]/.test(b) ? ", and " : ""}${/[×÷]/.test(b) ? `${XE(b, y)} is ${XE(M2[1], y)}` : ""}. ${Z.j ? `Both are groups of ${XE(ltP(M[0]), y)}, so they join: ${XE(sol, y)}.` : `One is groups of ${XE(ltP(M[0]), y)}, and the other is groups of ${XE(ltP(M[1]), y)}. They can’t be joined, so it stays as ${XE(sol, y)}.`}` }), { noAsk:true, sol, two:y, at:V, no }); void sgn;
}
const ltP = t => tmS(tmN(1, 1, t.v));
/* test a claim with a number */
function mdTest(level){
  const L = pick(LTM), v = pick([4, 5, 10]), d = rnd(2, 5), m = rnd(2, 5), p = rnd(2, 5), q = rnd(2, 4), Z = pick([
    [`${d * m}${L} ÷ ${d}${L}`, `${m}${L}`, 0, `The ${XE(L)}’s make a pair that is 1, so it is just ${m}`], [`${p}${L} × ${q}${L}`, `${p * q}${L}`, 0, `Two ${XE(L)}’s are multiplied, so it is ${XE(`${p * q}${L}^2`)}`], [`${p}${L} + ${q}${L}`, `${p + q}${L}^2`, 0, `Adding makes more groups of ${XE(L)}: ${XE(p + q + L)}`], [`${p} × ${q}${L}`, `${p * q}${L}`, 1, `${p} rows of ${XE(q + L)} are ${p * q} groups of ${XE(L)}, whatever ${XE(L)} is`], [`${d * m}${L} ÷ ${d}`, `${m}${L}`, 1, `${d * m} groups shared into ${d} rows is ${m} groups in each, whatever ${XE(L)} is`], [`${p}${L} × ${q}`, `${p + q}${L}`, p === 2 && q === 2 ? 1 : 0, `The numbers are multiplied: ${XE(p * q + L)}`]]), A = vA(Z[0], { [L]:v }), B = vA(Z[1], { [L]:v }); if(Z[2] === 0 && near(A, B)) return null;
  const same = near(A, B); return FORMQ(mdM(4, { k:"wm", i:Z[0].includes("÷") ? 1 : 0, l:"spicy" }, { cat:"md-test", key:"test", start:"ts", stop:"cl", help:["ts"], land:"ti", q:`${CLAIM(pick(PEOPLE), `${EQX(Z[0], Z[1])}`)}Test it with ${isX(L, v).replace(" is ", " as ")}.`, sig:"Y" + Z.slice(0, 2).join() + v, why:() => same ? `Both are ${VX(A)}. ${Z[3]}.` : `${VX(A)} isn’t ${VX(B)}, and one number that doesn’t work is enough. ${Z[3]}.` }), [rowF(`${XE(Z[0])} is worth`, Fr_(A, [[B, "Work out the left side by itself."], Z[0].includes("÷") && Z[0].endsWith(L) ? [d * m * v / d * v, `${XE(d + L)} is one number, ${d * v}. Divide by all of it.`] : null], { w:"sm" })), rowF(`${XE(Z[1])} is worth`, Fr_(B, [[+`${plainT(XE(Z[1])).replace(/\D/g, "")}${v}`, "Side by side means multiply."], [A, "Work out the right side by itself."]], { w:"sm" })), rowYN("So could it be right?", same, "", "Yes", "No")]);
}
/* which sign? */
function mdSign(level){
  const sp = level === "spicy", [x, y] = pick(PRSL), d = rnd(2, 4), m = until(() => rnd(2, 5), z => z !== d && !(z * d - d === z)), n = d * m, two = sp && half(), a = `${n}${x}`, b = two ? `${d}${y}` : `${d}${x}`, R = two ? [["×", TS(`${a} × ${b}`)], ["÷", TS(`${a} ÷ ${b}`)], ["+", `${a} + ${b}`]] : [["×", TS(`${a} × ${b}`)], ["÷", TS(`${a} ÷ ${b}`)], ["+", n + d + x], ["−", n - d + x]], P = shuffle(two ? R.slice(0, 2).concat([["×", `${d * n}${y}${x}`]]).slice(0, 2) : R).slice(0, 3); if(new Set(P.map(z => z[1])).size < P.length) return null; if(two) return null;
  return FORMQ(mdM(3, { k:"aa", p:3, q:2, L:"a", a:4, l:"mild" }, { cat:"md-sign", key:"sign", after:true, q:"Which sign goes in each box?", sig:"Z" + a + b + P.map(z => z[0]).join(), why:() => P.map((z, i) => kLx(i, `${XE(`${a} ${z[0]} ${b}`, y)} is ${XE(z[1], y)}.`)).join("") }), P.map(z => rowPick(`${XE(a, y)} ${GAPI} ${XE(b, y)} = ${XE(z[1], y)}`, [[z[0]]].concat(["+", "−", "×", "÷"].filter(s => s !== z[0]).map(s => [s, `${XE(`${a} ${s} ${b}`, y)} is ${XE({ "×":TS(`${a} × ${b}`), "÷":TS(`${a} ÷ ${b}`), "+":n + d + x, "−":n - d + x }[s], y)}.`])))).map(r => { r.opts.sort((p, q) => "+−×÷".indexOf(p[1]) - "+−×÷".indexOf(q[1])); return r; }));
}

/* ---------- what is missing? ---------- */
function mdMissT(level){
  const [x, y] = pick(PRSL), sp = level === "spicy", f = rnd(2, 6), g = until(() => rnd(2, 9), z => z !== f), sq = half(.35), T = sq ? `${f * g}${x}^2` : `${f * g}${x}${y}`, A = f + (sq ? x : pick([x, y])), k = sq ? x : A.endsWith(x) ? y : x, sol = g + k; void sp; return TYQ(mdM(3, { k:"ms", T:f === 3 && g === 4 ? "10ab" : "12ab", F:f === 3 && g === 4 ? "2a" : "3a", V:{ a:2, b:5 }, l:"spicy" }, { cat:"md-miss", key:"miss", after:level === "spicy", start:"nb", stop:"wr", help:["nb", "lt"], land:"ck", q:"What goes in the box?", sig:"U" + A + T, why:() => `${nbH(`${f} × ${g} = ${f * g}`)}, and ${XE(sq ? `${x} × ${x}` : `${A.slice(-1)} × ${k}`, y)} is ${XE(sq ? `${x}^2` : x + y, y)}. So it is ${XE(sol, y)}.` }), { noAsk:true, sol, two:y, lt:x + y, tpl:`<span class="ansW">${XE(A + " ×", y)}</span> @0@ <span class="ansW">= ${XE(T, y)}</span>`, at:null, no:[[`${f * g - f}${k}`, `The numbers multiply to make ${f * g}. They don’t add.`], [String(g), `The numbers are right. Which letter is still missing?`], [`${g}${sq ? `${x}^2` : x + y}`, `Then there would be ${sq ? `three ${XE(x, y)}’s` : `an extra ${XE(A.slice(-1), y)}`}.`], [k, `The letter is right. ${f} times what makes ${f * g}?`]], also:a => isE(a, sol) || (sol && [String(g), k, `${f * g - f}${k}`, `${g}${sq ? `${x}^2` : x + y}`].some(q => isE(a, q))) ? null : `Test it: multiply yours by ${XE(A, y)}. It should make ${XE(T, y)}.` });
}
function mdMissD(level){
  const [x, y] = pick(PRSL), d = rnd(2, 6), m = until(() => rnd(2, 7), z => z !== d), k = rnd(0, 2), Z = k === 0 ? { l:`${d * m}${x}${y} ÷`, r:`= ${XE(m + y, y)}`, sol:d + x, w:`What fits into ${XE(`${d * m}${x}${y}`, y)} and leaves ${XE(m + y, y)}? The ${d * m} has to be divided by ${d}, and the ${XE(x, y)} has to make a pair`, no:[[String(d), `Then the ${XE(x, y)} would still be there.`], [`${d}${x}${y}`, `Then the ${XE(y, y)} would be gone too.`], [d + y, `That takes out the ${XE(y, y)}. It is the ${XE(x, y)} that has gone.`]] } : k === 1 ? { l:"", r:`<span class="nw eqn">÷</span> ${XE(d + x, y)} = ${VX(m)}`, sol:d * m + x, w:`${m} groups of ${XE(d + x, y)} fit in it, so it is ${XE(`${m} × ${d}${x}`, y)}`, no:[[String(d * m), `There has to be ${anX(x, y)} in it, to make a pair with the ${XE(x, y)} underneath.`], [`${d * m}${x}^2`, `Then there would be ${anX(x, y)} left over.`]] } : { l:`${d * m}${x} ÷`, r:`= ${VX(m)}`, sol:d + x, w:`${m} of them make ${XE(d * m + x, y)}, so each one is ${XE(d + x, y)}`, no:[[String(d), `Then the ${XE(x, y)} would still be there: ${XE(m + x, y)}.`]] };
  return TYQ(mdM(4, { k:"ft", n:12, d:4, L:"x", v:5, l:"mild" }, { cat:"md-miss", key:"missD", after:true, q:`What goes in the box? ${NOT0}`, sig:"V" + Z.l + Z.sol + k, why:() => `${Z.w}. It is ${XE(Z.sol, y)}.` }), { noAsk:true, sol:Z.sol, two:y, lt:x + y, tpl:`${Z.l ? `<span class="ansW">${XE(Z.l, y)}</span> ` : ""}@0@ <span class="ansW">${Z.r}</span>`, no:Z.no, also:a => isE(a, Z.sol) || Z.no.some(q => isE(a, q[0])) ? null : "Test it with a number for each letter. Do the two sides match?" });
}
/* make one */
function mdMake(level){
  const [x, y] = pick(PRSL), n = pick([12, 18, 20, 24, 30, 36]), sq = half(.4), T = sq ? `${n}${x}^2` : `${n}${x}${y}`, d = pick([2, 3, 4, 5, 6].filter(q => n % q === 0 && n / q > 1)), S = [d + x, `${n / d}${sq ? x : y}`]; return MBQ({ cat:"md-miss", key:"make", q:`Find two terms that multiply to make ${XE(T, y)}. Each one has a letter, and a number that isn’t 1.`, sig:"K" + T, why:() => `One pair is ${XE(S[0], y)} and ${XE(S[1], y)}: ${nbH(`${d} × ${n / d} = ${n}`)}, and ${XE(`${x} × ${sq ? x : y}`, y)} is ${XE(sq ? `${x}^2` : x + y, y)}. There are others.` }, [boxX(sq ? x : x + y, { al:"The first term", sm:true }), boxX(sq ? x : x + y, { al:"The second term", sm:true })], `@0@ <span class="ansW">×</span> @1@ <span class="ansW">= ${XE(T, y)}</span>`, V => {
    if(V.some(A => A.M.length !== 1 || !A.M[0])) return { nudge:"Type one term in each box." }; const [a, b] = V.map(A => A.M[0]), P = tmM(a, b), W = T1(T); if(tmK(P) !== tmK(W) || !near(P.p / P.q, n)) return `${XE(tmS(a), y)} × ${XE(tmS(b), y)} is ${XE(tmS(P), y)}.`; const k = [a, b].findIndex(t => !Object.keys(t.v).length || t.q === 1 && Math.abs(t.p) === 1); if(k >= 0) return { nudge:!Object.keys([a, b][k].v).length ? "Those do multiply to make it, but each term needs a letter." : "Those do multiply to make it, but each term needs a number that isn’t 1." }; const m = V.map(longX).find(Boolean); return m ? { nudge:m } : true; }, { sol:S.map(axText), solX:S, two:y });
}
/* the first line that isn’t right */
function mdLine(level){
  const L = pick(LTM), k = rnd(0, 3), d = rnd(2, 4), m = rnd(2, 5), r = rnd(m + 2, 12), p = d * m, q = rnd(2, 4), who = pick(PEOPLE); let E, bad, why; if(k === 0 && r <= p + 1) return null;
  if(k === 0){ const A = `${r}${L} − ${p}${L} ÷ ${d}`; E = [A, `${r - p}${L} ÷ ${d}`, TS(`${r - p}${L} ÷ ${d}`)]; bad = 1; why = `${XE(`${p}${L} ÷ ${d}`)} is one term, and it comes first: ${XE(m + L)}. Then ${EQX(`${r}${L} − ${m}${L}`, r - m + L)}`; }
  else if(k === 1){ const c = rnd(2, 9), A = `${m}${L} × ${q}${L} + ${c}${L}`; E = [A, `${m * q}${L}^2 + ${c}${L}`, `${m * q + c}${L}^2`]; bad = 2; why = `${XE(`${m * q}${L}^2`)} and ${XE(c + L)} aren’t the same kind of term, so line 2 is as short as it gets`; }
  else if(k === 3){ const A = `${r}${L} − ${p}${L} ÷ ${d}`; E = [A, `${r}${L} − ${m}${L}`, `${r - m === 1 ? "" : r - m}${L}`]; bad = 0; why = `Every line is worth the same. Put 5 in: they are all ${VX((r - m) * 5)}`; }
  else { const A = `${p}${L} ÷ ${d}${L} + ${q}`; E = [A, `${m}${L} + ${q}`, `${m}${L} + ${q}`]; E.pop(); E.push(`${q} + ${m}${L}`); bad = 1; why = `The ${XE(L)}’s make a pair that is 1, so ${XE(`${p}${L} ÷ ${d}${L}`)} is just ${m}. Then ${nbH(`${m} + ${q} = ${m + q}`)}`; }
  const lines = `<div class="lnW">${E.map((e, i) => `<span class="lnN">${i + 1}</span><span>${i ? "= " : ""}${XE(e)}</span>`).join("")}</div>`, v = 5; return MC({ cat:"md-mix", key:"line", keep:true, right:bad ? bad - 1 : 2, opts:["Line 2", "Line 3", "They are all the same"], whys:[bad === 1 ? null : `Put 5 in: lines 1 and 2 are both ${VX(vA(E[0], { [L]:v }))}.`, bad === 2 ? null : bad ? "Line 3 isn’t right, but line 2 isn’t either." : `Put 5 in: lines 1 and 3 are both ${VX(vA(E[0], { [L]:v }))}.`, bad ? `Put 5 in: line 1 is ${VX(vA(E[0], { [L]:v }))}, and line ${bad + 1} is ${VX(vA(E[bad], { [L]:v }))}.` : null], q:`${who} writes this. Which is the first line that isn’t the same as line 1?${lines}`, sig:"L" + E.join(), why:() => `${why}.` });
}

/* ---------- always, sometimes or never ---------- */
const ASM = [
  ["a + b", "b + a", "a", "The two things that are added have changed places."], ["ab", "ba", "a", "A rectangle can be turned, and it still has the same squares in it."], ["(ab)c", "a(bc)", "a", "It is the same box, cut in a different way."], ["6n ÷ 2", "3n", "a", "6 groups shared into 2 rows is 3 groups in each."], ["2 × 3n", "6n", "a", "2 rows of 3 groups are 6 groups."],
  ["a − b", "b − a", "s", "Swapping a − gives the opposite number, so only when both letters are the same number."], ["a ÷ b", "b ÷ a", "s", "One is the other turned upside down. They match when both letters are the same number."], ["2n × 3n", "6n", "s", "It is 6n^2, so only when n is 1 or 0."], ["a − (b − c)", "(a − b) − c", "s", "One takes c away, and the other puts it back. They match only when c is 0."], ["3n + 2", "2n + 3", "s", "Only when n is 1."], ["5n ÷ 5", "5", "s", "It is n, so only when n is 5."], ["2n + 3n", "5n^2", "s", "It is 5n, so only when n is 1 or 0."],
  ["ab + 1", "ba", "n", "One side is always 1 more."], ["3n ÷ 3", "n + 2", "n", "It is n, and the other side is always 2 more."], ["8n ÷ 4", "2n + 1", "n", "It is 2n, and the other side is always 1 more."], ["2 × 4n", "8n + 4", "n", "It is 8n, and the other side is always 4 more."]
];
const inl = (s, two) => s.replace(/\b(\d*n\^2|\d+n|[nabc])\b(?!’)/g, (m, e, i, all) => e === "a" && !/(takes|when) $/.test(all.slice(0, i)) ? m : XE(e, two)).replace(/(?<=\S)\^2/g, "");
function mdAsn(level){
  const wt = s => s.split(" ").map((w, i, A) => { const c = w.replace(/[.,]$/, ""), e = w.slice(c.length); return /^(\d*n(\^2)?|\d+n|[bcn])$/.test(c) ? XE(c, "b") + e : w; }).join(" ");
  return asnQ({ cat:"md-asn", key:"asn", q:"Is each one always true, sometimes true or never true? You can’t divide by 0." }, ASM.map(z => [EQX(z[0], z[1], "b"), z[2], wt(z[3])]), 4);
}

/* ---------- somebody says something that isn’t right ---------- */
const DM = {
  swp(){ const a = rnd(6, 12), b = rnd(2, 5); return { q:`${nw(`${a} − ${b}`)} is the same as ${nw(`${b} − ${a}`)}, because you can swap the numbers.`, L:[[`Swapping changes the number you start with. One is ${a - b}, and the other is ${VX(b - a)}`], ["You can never swap two numbers", "You can when they are added or multiplied."], [`${nw(`${b} − ${a}`)} can’t be done`, `It can. It is ${VX(b - a)}.`]], w:`${nbH(`${a} − ${b} = ${a - b}`)}, but ${nbH(`${b} − ${a} = ${sS(b - a)}`)}. Adding and multiplying can be swapped. Taking away and dividing can’t.` }; },
  tms(){ const L = pick(LTM), c = rnd(2, 4), m = until(() => rnd(2, 5), z => z !== c); return { q:`${EQX(`${c} × ${m}${L}`, c + m + L)}.`, L:[[`${c} rows of ${m} groups are ${c * m} groups, so it is ${XE(c * m + L)}`], [`It should be ${XE(`${c * m}${L}^2`)}`, `There is only one ${XE(L)}.`], [`It should be ${XE(`${c}${m}${L}`)}`, "The digits don’t go side by side."]], w:`Try 10: ${c} × ${m * 10} is ${c * m * 10}, and so is ${XE(c * m + L)}.` }; },
  shr(){ const L = pick(LTM), d = rnd(2, 5), m = until(() => rnd(2, 6), z => z !== d); return { q:`${EQX(`${d * m}${L} ÷ ${d}`, String(m))}.`, L:[[`The ${XE(L)}’s haven’t gone anywhere. Each row has ${XE(m + L)}`], [`It should be ${XE(d * m - d + L)}`, "That takes away. The sign is ÷."], [`You can’t divide ${XE(d * m + L)}`, `You can. Share the ${d * m} groups into ${d} rows.`]], w:`Try 10: ${d * m * 10} ÷ ${d} is ${m * 10}. That is ${XE(m + L)}, not ${m}.` }; },
  sqr(){ const L = pick(LTM), p = rnd(2, 5), q = rnd(2, 4); return { q:`${EQX(`${p}${L} × ${q}${L}`, p * q + L)}.`, L:[[`The two ${XE(L)}’s are multiplied as well, so it is ${XE(`${p * q}${L}^2`)}`], [`It should be ${XE(p + q + L)}`, "That adds. The sign is ×."], [`It should be ${XE(`${p + q}${L}^2`)}`, "The numbers are multiplied, not added."]], w:`Try 10: ${nbH(`${p * 10} × ${q * 10} = ${vs(p * q * 100)}`)}, and ${XE(p * q + L)} is only ${p * q * 10}.` }; },
  add(){ const L = pick(LTM), p = rnd(2, 6), q = until(() => rnd(2, 6), z => z !== p); return { q:`${EQX(`${p}${L} + ${q}${L}`, `${p + q}${L}^2`)}, because there are two ${XE(L)}’s.`, L:[[`Adding makes more groups of ${XE(L)}, so it is ${XE(p + q + L)}`], [`It should be ${XE(p * q + L)}`, "That multiplies the numbers."], [`It should be ${XE(`${p * q}${L}^2`)}`, `That is ${XE(`${p}${L} × ${q}${L}`)}.`]], w:`Try 10: ${nbH(`${p * 10} + ${q * 10} = ${(p + q) * 10}`)}, and that is ${XE(p + q + L)}.` }; },
  fit(){ const L = pick(LTM), d = rnd(2, 5), m = until(() => rnd(2, 6), z => z !== d); return { q:`${EQX(`${d * m}${L} ÷ ${d}${L}`, m + L)}.`, L:[[`The ${XE(L)}’s make a pair that is 1, so no ${XE(L)} is left`], [`It should be ${XE(d * m - d + L)}`, "That takes away."], [`${d * m} ÷ ${d} isn’t ${m}`, "It is. The number part is right."]], w:`Try 10: ${nbH(`${d * m * 10} ÷ ${d * 10} = ${m}`)}. ${XE(d + L)} fits ${m} times, however long ${XE(L)} is.` }; },
  one(){ const L = pick(LTM), n = rnd(3, 12); return { q:`${EQX(`${n}${L} ÷ ${n}${L}`, "0")}, because everything is gone.`, L:[["A number divided by itself is 1. It fits into itself once"], [`It should be ${XE(L)}`, `The ${XE(L)}’s make a pair that is 1 too.`], [`It should be ${n}`, `${n} ÷ ${n} is 1.`]], w:`Try 10: ${nbH(`${n * 10} ÷ ${n * 10} = 1`)}. ${XE(`${n}${L} − ${n}${L}`)} is what makes 0.` }; },
  lft(){ const L = pick(LTM), d = 2, m = rnd(2, 4), p = d * m, r = until(() => rnd(p + 2, 14), z => (z - p) % 2 === 0); return { q:`${EQX(`${r}${L} − ${p}${L} ÷ 2`, `${(r - p) / 2 === 1 ? "" : (r - p) / 2}${L}`)}.`, L:[[`${XE(`${p}${L} ÷ 2`)} is one term, so it comes before the −`], ["It is right. Go from left to right", "÷ comes before −, wherever it is."], [`It should be ${XE(r - p + L)}`, "That leaves out the ÷ 2."]], w:`${XE(`${p}${L} ÷ 2`)} is ${XE(m + L)}, and ${EQX(`${r}${L} − ${m}${L}`, r - m + L)}. Try 10: ${nbH(`${r * 10} − ${m * 10} = ${(r - m) * 10}`)}.` }; },
  grp(){ const [a, b, c] = pick([[20, 8, 5], [18, 7, 4], [15, 6, 2], [16, 9, 3]]); return { q:`${nw(`${a} − ${b} − ${c}`)} is ${a - (b - c)}, because ${nw(`${b} − ${c} = ${b - c}`)} and ${nw(`${a} − ${b - c} = ${a - b + c}`)}.`, L:[[`Both the ${b} and the ${c} come off, so it is ${a - b - c}`], ["You can group a − any way you like", "That works for + and ×, not for −."], [`${nw(`${b} − ${c}`)} isn’t ${b - c}`, "It is. That isn’t where it went wrong."]], w:`${nbH(`${a} − ${b} = ${a - b}`)}, and ${nbH(`${a - b} − ${c} = ${a - b - c}`)}. Altogether ${b + c} comes off.` }; },
  mv(){ const L = pick(LTM), m = rnd(2, 6), c = until(() => rnd(5, 12), z => z !== m); return { q:`${EQX(`${c} − ${m}${L}`, `${m}${L} − ${c}`)}, because I moved the ${XE(m + L)} to the front.`, L:[[`The minus sign belongs to ${XE(m + L)}, so it moves too: ${XE(`−${m}${L} + ${c}`)}`], [`It should be ${XE(`${c}${L} − ${m}`)}`, `The ${c} isn’t a number of ${XE(L)}.`], [`${XE(m + L)} can never go first`, `It can, if its sign goes with it.`]], w:`Try 1: ${nbH(`${c} − ${m} = ${sS(c - m)}`)}, but ${nbH(`${m} − ${c} = ${sS(m - c)}`)}.` }; }
};
const mdMis = misQ("md-mis", DM, { sweet:["swp", "tms", "shr", "swp"], mild:["sqr", "add", "fit", "grp", "shr"], medium:["one", "lft", "mv", "fit", "sqr"], spicy:["one", "lft", "mv"] });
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
     LAWS, MULTIPLYING AND DIVIDING (tools/algebra-quiz/ws/mds.js): the
     sections and their questions. The laws (A to D): turn a rectangle, swap,
     an easier order, group. Multiplying (E to H): rows of a term, tiles,
     terms, × beside +. Dividing (I, J): share it or see how many fit, and
     pairs that are 1. Mixed operations (K). Then what is missing (L), test
     it (M), mistakes, making one, fluency (P). Dividing stops at one or two
     matching pairs: a³ ÷ a is Stage 5.
     ===================================================================== */

  /* ---------- A: turn it ---------- */
  function wTurnB(level, i, o, used){
    const li = li_(level);
    if(li < 2){ const [r, c] = uq(used, () => { const r = rnd(2, li ? 6 : 4), c = until(() => rnd(3, li ? 9 : 7), z => z !== r); return [r, c]; }, z => "A" + z), P = () => picS(rcA(r, c, { no:true }), .172, HALFW); return PRQ("tn" + r + c, { cc:"wsFigA", ask:li ? "Write it as a multiplication. Then turn the page on its side, and write what you see now." : "Count the squares in rows, then in columns.", fig:P, figKey:P, steps:(L, key) => { const f = (a, b) => key ? gK(nbH(`${a} × ${b} = ${a * b}`)) : `<span class="nwf">${LNF("xs")}<span>×</span>${LNF("xs")}<span>=</span>${LNF("xs")}</span>`; return li ? row(WD0("This way up:"), f(r, c)) + row(WD0("On its side:"), f(c, r)) + HOWM(key, 1, "What didn’t change? Why?") : row(WD0("Rows:"), f(r, c)) + row(WD0("Columns:"), f(c, r)) + `<div class="stp ind"><span class="nwf">${WD0("So")}${GXa(nbH(`${r} × ${c}`), true)}<span>=</span>${key ? gK(nbH(`${c} × ${r}`)) : `${LNF("xs")}<span>×</span>${LNF("xs")}`}</span></div>`; }, why:li ? "The number of squares. Nothing was added, and nothing was taken away." : "It is the same rectangle, so it has the same number of squares." }); }
    if(li === 2){ const [a, b] = uq(used, () => { const [x, y] = pick(PRSL); return pick([[x, y], [String(rnd(3, 9)), y], [x, String(rnd(3, 9))]]); }, z => "A" + z), y = /[a-z]/.test(a) && /[a-z]/.test(b) ? b : "", s = TS(`${a} × ${b}`); return PRQ("ar" + a + b, { ask:`A rectangle is ${XE(a, y)} cm wide and ${XE(b, y)} cm high. Write its area in two ways, with a × sign. Then write it the short way.`, steps:(L, key) => `<div class="stp ind"><span class="nwf">${key ? GX(`${a} × ${b}`, y) : LNF("m")}${WD0("or")}${key ? GX(`${b} × ${a}`, y) : LNF("m")}</span></div>` + `<div class="stp ind"><span class="nwf">${WD0("The short way:")}${key ? GX(s, y) : LNF("s")}</span></div>` + HOWM(key, 1, "Why does it work for any rectangle?"), why:"Any rectangle can be turned, and turning it doesn’t change its area." }); }
    const [a, b] = uq(used, () => { const a = rnd(2, 5), b = until(() => rnd(3, 7), z => z !== a); return [a, b]; }, z => "A" + z); return PRQ("dr" + a + b, { full:true, cc:"wsDrw", ask:`Draw one picture that shows ${nbH(`${a} × ${b}`)} and ${nbH(`${b} × ${a}`)} at the same time. Would your picture still work for ${XE(`${a} × n`)} and ${XE(`n × ${a}`)}? What would you change?`, steps:(L, key) => key ? "" : DRB(34) + wls(1), why:`One way: a rectangle of ${a} rows of ${b} squares. Read it in rows, then in columns. For ${XE("n")}, draw ${a} rows that are ${XE("n")} long. It can still be turned.` });
  }
  /* ---------- B: can you swap them? ---------- */
  const wSwapB = oneA({ sweet:[mdSwap], mild:[mdSame], medium:[mdMove], spicy:[mdSame, mdMove] }, "B", l => l === "medium" ? { n:1 } : null);
  /* ---------- C: an easier order ---------- */
  const EZL = [[[2, 5], [4, 5], [2, 15], [5, 6], [2, 50]], [[4, 25], [2, 35], [4, 15], [2, 45], [5, 12], [5, 20], [8, 125]]];
  function wEasyB(level, i, o, used){
    const li = li_(level), mix = L => shuffle(L);
    const f = k => { const ad = k % 2 === (li > 1 ? 1 : 0), t = pick(li === 0 ? [20, 30, 40, 50] : [100, 70, 80, 60]), x = until(() => rnd(Math.ceil(t * .2), Math.floor(t * .8)), z => z % 10 && z !== t - z), [p, q] = pick(EZL[Math.min(li, 1)]), m = pick([3, 7, 9, 11]), L = pick(LTM), [a, b] = pick(PRSL);
      if(li < 2){ if(ad){ const y = t - x, w = until(() => rnd(12, 48), z => z % 10 && (z + x) % 10 && (z + y) % 10); return w && [`${x} + ${w} + ${y}`, String(t + w), ""]; } return p * q > 200 && m > 7 ? null : [half() ? `${p} × ${m} × ${q}` : `${q} × ${m} × ${p}`, String(p * q * m), ""]; }
      if(li === 2) return ad ? [`${x} + ${L} + ${t - x}`, `${L} + ${t}`, ""] : pick([[`${p} × ${L} × ${q}`, cf1(p * q, L), ""], [`${L} × ${p} × ${q}`, cf1(p * q, L), ""], [`${q} × ${L} × ${p}`, cf1(p * q, L), ""]]);
      return ad ? [`${x} + ${L} + ${t - x} + ${L}`, `2${L} + ${t}`, ""] : pick([[`${p} × ${a} × ${q} × ${b}`, cf1(p * q, a + b), b], [`${p} × ${L} × ${q} × ${L}`, cf1(p * q, SQ2(L)), ""], [`${p} × ${m}${L} × ${q}`, cf1(p * q * m, L), ""]]); };
    const S = uq(used, () => setOf(f, 4, z => z[1]), z => "C" + JSON.stringify(z.map(y => y[1]))); return PRQ("ez" + JSON.stringify(S), { full:true, cc:"wsLong", ask:li < 2 ? "Put a ring round two numbers that go well together. Then work it out." : "Put a ring round two numbers that go well together. Then write it as short as you can.", steps:(L, key) => PA(S.map(z => [`${XE(z[0], z[2])} =`, XE(z[1], z[2]), "m"]), key), why:"When everything is added, or everything is multiplied, you can swap and group any way you like." });
  }
  /* ---------- D: does the grouping matter? ---------- */
  function wGroupB(level, i, o, used){
    const li = li_(level), T3 = { "+":() => [rnd(4, 15), rnd(3, 9), rnd(2, 6)], "−":() => { const c = rnd(2, 5), b = rnd(c + 2, 10); return [b + c + rnd(2, 12), b, c]; }, "×":() => [rnd(2, 5), rnd(2, 5), rnd(2, 6)], "÷":() => pick([[24, 4, 2], [12, 6, 2], [18, 6, 3], [36, 6, 2], [40, 4, 2], [48, 8, 2], [32, 8, 2], [54, 6, 3], [60, 6, 2], [16, 4, 2]]) }, F = { "+":(a, b) => a + b, "−":(a, b) => a - b, "×":(a, b) => a * b, "÷":(a, b) => a / b };
    if(li < 2){ const Z = uq(used, () => (li ? ["+", "−", "×", "÷"] : ["+", "−", "×"]).map(p => [p, T3[p]()]), z => "D" + JSON.stringify(z)), P = Z.map(([p, [a, b, c]]) => { const f = F[p]; return { l:`(${a} ${p} ${b}) ${p} ${c}`, r:`${a} ${p} (${b} ${p} ${c})`, x:f(f(a, b), c), y:f(a, f(b, c)) }; }); return PRQ("gr" + JSON.stringify(Z), { full:true, cc:"wsWide", ask:"Do the brackets first.", steps:(L, key) => TA(["These two first", "Or these two first", "The same?"], P.map(z => [`<span class="nwf">${XE(z.l)} =&nbsp;${key ? gK(VX(z.x)) : LNF("xs")}</span>`, `<span class="nwf">${XE(z.r)} =&nbsp;${key ? gK(VX(z.y)) : LNF("xs")}</span>`, { a:`<span class="wdK">${z.x === z.y ? "Yes" : "No"}</span>` }]), key, "grpT") + HOWM(key, 1, "For which signs does the grouping matter?"), why:li ? "It matters for − and for ÷. For + and for × it doesn’t." : "It matters for −. For + and for × it doesn’t." }); }
    if(li === 2){ const { L, b, c, n } = uq(used, () => { const c = rnd(2, 5), b = rnd(c + 1, 9); return { L:pick(["n", "x", "k"]), b, c, n:pick([20, 25, 30]) }; }, z => "D" + z.b + z.c), R = [[`(${L} − ${b}) − ${c}`, `${L} − ${b + c}`], [`${L} − (${b} − ${c})`, `${L} − ${b - c}`], [`(${L} + ${b}) + ${c}`, `${L} + ${b + c}`], [`${L} + (${b} + ${c})`, `${L} + ${b + c}`]]; return PRQ("gl" + b + c + L, { full:true, cc:"wsWide", ask:"Fill in the table.", steps:(l, key) => TA(["Expression", `When ${isX(L, n)}`, "As short as it can be"], R.map(z => [XE(z[0]), nX(vA(z[0], { [L]:n })), aX(z[1])]), key, "") + HOWM(key, 2, "Why do two of them match, and the other two not?"), why:`With +, everything is added, so the grouping doesn’t matter. In ${XE(R[0][0])}, both numbers come off. In ${XE(R[1][0])}, the brackets are worked out first, so only ${b - c} comes off.` }); }
    const G = [() => { const [a, b, c] = T3["−"](); return [`${a} − ${b} − ${c} = ${a - b + c}`, `${a} − (${b} − ${c}) = ${a - b + c}`]; }, () => { const [a, b, c] = T3["÷"](); return [`${a} ÷ ${b} ÷ ${c} = ${a / (b / c)}`, `${a} ÷ (${b} ÷ ${c}) = ${a / (b / c)}`]; }, () => { const b = rnd(2, 8), c = rnd(2, 8), a = b + c + rnd(2, 12); return [`${a} − ${b} + ${c} = ${a - b - c}`, `${a} − (${b} + ${c}) = ${a - b - c}`]; }, () => { const a = rnd(2, 6), b = rnd(2, 6), c = rnd(2, 6); return [`${a} × ${b} + ${c} = ${a * (b + c)}`, `${a} × (${b} + ${c}) = ${a * (b + c)}`]; }];
    const S = uq(used, () => shuffle(G).map(f => f()), z => "D" + z.map(y => y[0]).sort().join()), [p, q, r] = [rnd(12, 20), rnd(3, 9), rnd(2, 8)]; return PRQ("br" + S.join(), { full:true, cc:"wsLong", ask:"Each one is wrong as it stands. Put in one pair of brackets to make it true, and write it again.", steps:(L, key) => PA(S.map(z => [nwE(z[0]), nwE(z[1]), "w2"]), key, true) + HOWM(key, 1, `Why can brackets never change ${nwE(`${p} + ${q} + ${r}`)}?`), why:"Everything is added, so it doesn’t matter which two go first." });
  }

  /* ---------- E: rows of a term ---------- */
  function wRowsB(level, i, o, used){
    const li = li_(level), L = pick(LTM);
    if(li < 2){ const { c, m, x } = uq(used, () => { const c = rnd(2, 4), m = until(() => rnd(2, li ? 6 : 5), z => z !== c); return { c, m, x:pick(LTM) }; }, z => "E" + z.c + z.m + (used.size > 6 ? z.x : "")), P = () => picS(blA(Array(c).fill(m), x), .172, HALFW); return PRQ("rw" + c + m + x, { cc:"wsFigA", ask:`Each block is ${XE(x)}. What is ${XE(`${c} × ${m}${x}`)}?`, fig:P, figKey:P, steps:(l, key) => (li ? "" : `<div class="stp ind"><span class="nwf">${WD0("Rows:")}${key ? gK(c) : LNF("xs")}</span><span class="nwf">${WD0("Blocks in each row:")}${key ? gK(m) : LNF("xs")}</span></div>`) + `<div class="stp ind"><span class="nwf">${WD0("Blocks altogether:")}${key ? gK(c * m) : LNF("s")}</span></div><div class="stp ind"><span class="nwf">${XE(`${c} × ${m}${x}`)} <span>=</span> ${key ? GX(c * m + x) : LNF("s")}</span></div>` + (li ? `<div class="stp ind"><span class="nwf">${WD0(`When ${isX(x, 5)}:`)}${key ? gK(VX(c * m * 5)) : LNF("s")}</span></div>` : ""), why:`${c} rows of ${m} are ${c * m} groups of ${XE(x)}.` }); }
    if(li === 2){ const S = uq(used, () => { const [a, b, c, d] = [rnd(2, 6), rnd(3, 9), rnd(2, 5), rnd(3, 9)], h = 2 * rnd(2, 8), [x, y, z, w] = shuffle(LTM); return [[`${a} × ${b}${x}`, cf1(a * b, x)], [`${d}${y} × ${c}`, cf1(c * d, y)], [`{1}/{2} × ${h}${z}`, cf1(h / 2, z)], [`−${c} × ${b}${w}`, `−${b * c}${w}`]]; }, z => "E" + JSON.stringify(z)); return PRQ("rt" + JSON.stringify(S), { full:true, cc:"wsLong", ask:"Write each one as one short term.", steps:(l, key) => PA(S.map(z => [`${XE(z[0])} =`, XE(z[1]), "m"]), key, false, "tall"), why:`Think of rows: ${XE(S[0][0])} is ${S[0][0].split(" ")[0]} rows of ${XE(S[0][0].split(" ")[2])}.` }); }
    const [n, x] = uq(used, () => [pick([12, 16, 18, 20, 24, 28, 30, 36, 40]), pick(LTM)], z => "E" + z[0] + (used.size > 6 ? z[1] : "")), D = upTo(n).map(k => k + 1).filter(d => d > 1 && n % d === 0 && d < n), S = shuffle(D).slice(0, 3); return PRQ("rx" + n + x, { full:true, ask:`${XE(n + x)} can be cut into equal rows in many ways. Write three of them as a number times a term.`, steps:(l, key) => S.map(d => `<div class="stp ind"><span class="nwf">${XE(n + x)} <span>=</span> ${key ? GX(`${d} × ${cf1(n / d, x)}`) : `${LNF("s")}<span>×</span>${LNF("s")}`}</span></div>`).join("") + HOWM(key, 1, "How do you know when you have them all?"), why:`Any number that goes into ${n} works: ${D.join(", ")}, and 1 and ${n} as well.` });
  }
  /* ---------- F: cut it into tiles ---------- */
  function wTilesB(level, i, o, used){
    const li = li_(level);
    if(li < 3){ const { p, q, x, y } = uq(used, () => { const [x, y] = pick(PRSL), p = rnd(2, li ? 5 : 4), q = until(() => rnd(2, li ? 4 : 3), z => z !== p); return { p, q, x, y:li === 2 ? x : y }; }, z => "F" + z.p + z.q + (used.size > 3 ? z.x : "")), nm = x === y ? SQ2(x) : x + y, y2 = x === y ? "" : y, e = `${p}${x} × ${q}${y}`; return PRQ("tl" + e, { cc:"wsFigA", ask:li ? `Use a ruler to cut it into tiles that are ${XE(x)} by ${XE(y, y2)}.` : `It has been cut into tiles that are ${XE(x)} by ${XE(y, y2)}.`, fig:() => picS(tiA(p, q, x, y, { cut:li === 0 }), .172, HALFW), figKey:() => picS(tiA(p, q, x, y, { cut:true, nm:true }), .172, HALFW), steps:(L, key) => (L < 2 ? `<div class="stp ind"><span class="nwf">${WD0("Each tile is")}${key ? GX(nm, y2) : LNF("s")}</span><span class="nwf">${WD0("Tiles:")}${key ? gK(p * q) : LNF("xs")}</span></div>` : "") + `<div class="stp ind"><span class="nwf">${XE(e, y2)} <span>=</span> ${key ? GX(`${p * q}${nm}`, y2) : LNF("s")}</span></div>` + (li === 2 ? `<div class="stp ind"><span class="nwf">${WD0(`When ${isX(x, 3)}:`)}${key ? gK(VX(p * q * 9)) : LNF("s")}</span></div>` : ""), why:`${p} across and ${q} down are ${p * q} tiles.` }); }
    const [n, x, y] = uq(used, () => { const [x, y] = pick(PRSL); return [pick([6, 8, 10, 12]), x, y]; }, z => "F" + z), D = [2, 3, 4, 5, 6].filter(d => n % d === 0 && d < n); return PRQ("tm" + n + x, { full:true, cc:"wsDrw", ask:`Draw two different rectangles that are both worth ${XE(`${n}${x}${y}`, y)}. Cut them into tiles that are ${XE(x)} by ${XE(y, y)}, and write the sides of each one.`, steps:(L, key) => (key ? "" : DRB(40)) + `<div class="stp ind"><span class="nwf">${WD0("Sides:")}${key ? GX(`${D[0]}${x} × ${cf1(n / D[0], y)}`, y) : `${LNF("s")}<span>×</span>${LNF("s")}`}</span><span class="nwf">${WD0("Sides:")}${key ? GX(`${cf1(n / D[0], x)} × ${D[0]}${y}`, y) : `${LNF("s")}<span>×</span>${LNF("s")}`}</span></div>`, why:`One way. The two numbers have to multiply to make ${n}, one side has ${XE(x)} and the other has ${XE(y, y)}.` });
  }
  /* ---------- G: multiply terms ---------- */
  function wMulB(level, i, o, used){
    const li = li_(level);
    if(li < 2){ const Z = uq(used, () => { const [x, y] = pick(PRSL), p = rnd(2, li ? 7 : 5), q = until(() => rnd(2, li ? 9 : 4), z => z !== p), r = pick([2, 3, 4]); return li && half(.5) ? { F:shuffle([p + x, String(r), q + y]), y, N:0, x } : { F:[p + x, q + y], y, x }; }, z => "G" + z.F.join()), e = Z.F.join(" × "), N = e.match(/\d+/g).map(Number), v = prodL(N); if(v > 200) return wMulB(level, i, o, used); return PRQ("mu" + e, { ask:`Multiply ${XE(e, Z.y)}.`, steps:(L, key) => `<div class="stp ind"><span class="nwf">${WD0("The numbers:")}${L === 0 || key ? nwE(N.join(" × ")) + "<span>=</span>" : ""}${key ? gK(v) : LNF(L === 0 ? "s" : "m")}</span></div><div class="stp ind"><span class="nwf">${WD0("The letters:")}${L === 0 || key ? XE(`${Z.x} × ${Z.y}`, Z.y) + "<span>=</span>" : ""}${key ? GX(Z.x + Z.y, Z.y) : LNF(L === 0 ? "s" : "m")}</span></div><div class="stp ind"><span class="nwf">${WD0("So it is")}${key ? GX(`${v}${Z.x}${Z.y}`, Z.y) : LNF("m")}</span></div>`, why:"Everything is multiplied, so the numbers can go together and the letters can go together." }); }
    const F = li === 2 ? [() => { const [x, y] = pick(PRSL), p = rnd(3, 9), q = rnd(3, 9); return [`${p}${x} × ${q}${y}`, y]; }, () => { const L = pick(LTM), p = rnd(2, 7), q = rnd(2, 7); return [`${p}${L} × ${q}${L}`, ""]; }, () => { const [x, y] = pick(PRSL), p = rnd(2, 5), q = rnd(2, 5), r = rnd(2, 4); return [`${p}${x} × ${q} × ${r}${y}`, y]; }, () => { const L = pick(LTM), p = rnd(2, 9); return [`${p}${L} × ${L}`, ""]; }] : [() => { const [x, y] = pick(PRSL), p = rnd(2, 5), q = rnd(2, 5), r = rnd(2, 4); return [`${p}${x} × ${q}${y} × ${r}${x}`, y]; }, () => { const [x, y] = pick(PRSL), p = rnd(2, 6), q = rnd(3, 7); return [`−${p}${x} × ${q}${y}`, y]; }, () => { const L = pick(LTM), p = rnd(2, 9); return [`(${p}${L})^2`, "", `${p * p}${L}^2`]; }, () => { const [x, y] = pick(PRSL), p = rnd(2, 6), q = rnd(2, 6); return [`${p}${x}${y} × ${q}${y}`, y]; }];
    const S = uq(used, () => shuffle(F).map(f => { const z = f(); return [z[0], z[2] || TS(z[0]), z[1]]; }), z => "G" + z.map(y => y[1]).join()); return PRQ("mt" + JSON.stringify(S), { full:true, cc:"wsLong", ask:"Write each one as one short term.", steps:(L, key) => PA(S.map(z => [`${XE(z[0], z[2])} =`, XE(z[1], z[2]), "m"]), key), why:li > 2 ? `Look for a letter that is there twice, and for a minus sign.` : "" });
  }
  /* ---------- H: × beside + ---------- */
  function wSqB(level, i, o, used){
    const li = li_(level);
    if(li < 2){ const { p, q, L, V } = uq(used, () => { const p = rnd(2, li ? 6 : 4), q = until(() => rnd(2, li ? 5 : 3), z => z !== p && z * p !== z + p); return q && { p, q, L:pick(LTM), V:li ? [3, 10] : [2, 10] }; }, z => "H" + [z.p, z.q].sort().join() + (used.size > (li ? 5 : 2) ? z.L : "")), A = `${p}${L} × ${q}${L}`, B = `${p}${L} + ${q}${L}`; return PRQ("sq" + A, { full:true, cc:"wsWide", ask:"One multiplies, and the other adds. Fill in the table.", steps:(l, key) => TA(["", XE(A), XE(B)], V.map(v => [`When ${isX(L, v)}`, nX(vA(A, { [L]:v })), nX(vA(B, { [L]:v }))]).concat([["The short way", aX(`${p * q}${L}^2`), aX(p + q + L)]]), key, "sqT") + RING("Which one is the area of a rectangle?", [XE(A), XE(B)], 0, key), why:`${XE(A)} is ${p * q} tiles, each ${XE(L)} by ${XE(L)}. ${XE(B)} is ${p + q} groups of ${XE(L)} in a row.` }); }
    const Z = uq(used, () => { const L = pick(LTM), d = li === 2 ? 1 : rnd(2, 4), m = rnd(2, li === 2 ? 8 : 5), v = pick([2, 3, 5]); return m * d - d === d ? null : { L, d, m, v }; }, z => "H" + z.d + z.m), { L, d, m, v } = Z, a = d * m + L, b = cf1(d, L), R = shuffle([[`${a} × ${b}`, `${d * d * m}${L}^2`], [`${a} + ${b}`, cf1(d * m + d, L)], [`${a} − ${b}`, cf1(d * m - d, L)], [`${a} ÷ ${b}`, String(m)]]); return PRQ("sr" + a + b, { full:true, cc:"wsWide", ask:"The same two terms, and four signs.", steps:(l, key) => TA(["Expression", "The short way", `When ${isX(L, v)}`], R.map(z => [XE(z[0]), aX(z[1]), nX(vA(z[0], { [L]:v }))]), key, "") + HOWM(key, li > 2 ? 2 : 1, `Which one has no letter left? Why?`), why:`${XE(`${a} ÷ ${b}`)} asks how many times ${XE(b)} fits into ${XE(a)}. It is ${m}, whatever ${XE(L)} is.` });
  }

  /* ---------- I: share it, or see how many fit ---------- */
  const SHN = [[12, 3], [12, 4], [12, 2], [10, 2], [10, 5], [8, 2], [8, 4], [6, 2], [6, 3], [9, 3], [12, 6]];
  function wShareB(level, i, o, used){
    const li = li_(level);
    if(li < 2){ const [[n, d], x] = uq(used, () => [pick(li ? SHN.filter(z => z[0] !== z[1] * z[1]) : SHN), pick(LTM)], z => "I" + z[0] + (used.size > 40 ? z[1] : "")), m = n / d, st = () => picS(blA([n], x, { w:33 }), .172, HALFW); if(!li) return PRQ("sh" + n + d + x, { cc:"wsFigA", ask:`Here is ${XE(n + x)}. Share it into ${d} equal parts: put a ring round each part.`, fig:st, figKey:st, steps:(L, key) => `<div class="stp ind"><span class="nwf">${WD0("Blocks in each part:")}${key ? gK(m) : LNF("xs")}</span></div><div class="stp ind"><span class="nwf">${XE(`${n}${x} ÷ ${d}`)} <span>=</span> ${key ? GX(cf1(m, x)) : LNF("s")}</span></div>`, why:`Each part still has whole blocks in it, and each block is ${XE(x)}.` });
      const F = () => `<div class="shR"><div><b>Share it into ${d} equal parts.</b>${st()}</div><div><b>Ring groups of ${XE(d + x)}.</b>${st()}</div></div>`; return PRQ("sf" + n + d + x, { full:true, cc:"wsShr", ask:`Here is ${XE(n + x)}, twice.`, fig:F, figKey:F, steps:(L, key) => `<div class="stp ind shA"><span class="nwf">${XE(`${n}${x} ÷ ${d}`)} <span>=</span> ${key ? GX(cf1(m, x)) : LNF("s")}</span><span class="nwf">${XE(`${n}${x} ÷ ${d}${x}`)} <span>=</span> ${key ? gK(m) : LNF("s")}</span></div>` + HOWM(key, 1, `Why does one answer have ${anX(x)}, and the other doesn’t?`), why:`One says what is in each part: blocks of ${XE(x)}. The other counts how many groups there are.` }); }
    const Z = uq(used, () => { const L = pick(LTM), d = rnd(2, li > 2 ? 6 : 9), m = until(() => rnd(2, li > 2 ? 6 : 9), z => z !== d); return { L, d, m, n:d * m }; }, z => "I" + z.d + "," + z.m), { L, d, m, n } = Z;
    if(li === 2){ const S = [[`${n}${L} ÷ ${d}`, cf1(m, L)], [`${n}${L} ÷ ${d}${L}`, String(m)], [`${n}${L} ÷ ${n}${L}`, "1"], [`${n}${L} ÷ ${L}`, String(n)]]; return PRQ("dq" + n + d + L, { full:true, cc:"wsLong", ask:`Write each answer as short as it can be. ${NOT0}`, steps:(l, key) => PA(S.map(z => [`${XE(z[0])} =`, XE(z[1]), "m"]), key), why:`Is it shared, or are you asking how many fit? ${XE(n + L)} fits into itself once.` }); }
    const S = [[`${n}${L} ÷ @ = ${m}${L}`, String(d)], [`${n}${L} ÷ @ = ${m}`, d + L], [`${n}${L} ÷ @ = 1`, n + L], [`${n}${L} ÷ @ = ${L}`, String(n)], [`${n}${L} ÷ @ = ${n}`, L], [`${n}${L} ÷ @ = ${n}${L}`, "1"]]; return PRQ("dm" + n + d + L, { full:true, cc:"wsLong", ask:`What is ${XE(n + L)} divided by each time? ${NOT0}`, steps:(l, key) => GPS(S, key) + HOWM(key, 1, `How can you tell when there has to be ${anX(L)} in the box?`), why:`When ${XE(L)} has gone from the answer, it has made a pair, so it is in the box.` });
  }
  /* ---------- J: pairs that are 1 ---------- */
  const pairsOf = (T, B) => { const u = new Set(), o = []; B.forEach((s, j) => { const k = T.findIndex((t, q) => t === s && !u.has(q)); if(k >= 0){ u.add(k); o.push([k, j]); } }); return o; };
  function fracZ(li){
    const [x, y] = pick(PRSL), g = pick([2, 3, 4, 5, 6]), d1 = li === 0 ? 1 : rnd(1, 4), n1 = until(() => rnd(2, 7), z => gcdT(z, d1) === 1 && z !== d1), k = li === 0 ? pick([0, 1]) : rnd(1, 3); if(!n1) return null; const tl = li === 0 ? x : k === 3 ? x : x + y, bl = li === 0 ? k ? x : "" : k === 1 ? x : k === 2 ? y : x, N = `${g * n1}${tl}`, D = cf1(g * d1, bl) || "1", T = prmS(g * n1).map(String).concat([...tl]), B = prmS(g * d1).map(String).concat([...bl]); return T.length > 6 || B.length > 5 ? null : { e:`{${N}}/{${D}}`, sol:TS(`${N} ÷ ${D}`), T, B, y:/[a-z].*[a-z]/.test(tl) ? y : "", N, D, x };
  }
  function wFracB(level, i, o, used){
    const li = li_(level);
    if(li < 3){ const Z = uq(used, () => fracZ(li), z => "J" + z.e), P = pairsOf(Z.T, Z.B), F = L => L < 2 || li < 2 ? picS(faA(Z.T, Z.B), .172, HALFW) : ""; return PRQ("fr" + Z.e, { cc:"wsFigA", ask:li < 2 ? `This is ${XE(Z.e, Z.y)}, with the top and the bottom as multiplications. Cross out each pair that makes 1. ${NOT0}` : `Write the top and the bottom of ${XE(Z.e, Z.y)} as multiplications. Cross out each pair that makes 1. ${NOT0}`, fig:F, figKey:() => picS(faA(Z.T, Z.B, P), .172, HALFW), steps:(L, key) => (li === 2 && L >= 2 && !key ? `<div class="stp ind">${WD0("Top:")}<span class="ln"></span></div><div class="stp ind">${WD0("Bottom:")}<span class="ln"></span></div>` : "") + `<div class="stp ind frR"><span class="nwf">${WD0("What is left:")}${key ? GX(Z.sol, Z.y) : LNF("m")}</span></div>`, why:li === 0 ? `A number divided by itself is 1, and multiplying by 1 changes nothing.` : `${nm1(P.length, "pair")} ${P.length === 1 ? "makes" : "make"} 1.` }); }
    const S = uq(used, () => { const no = (() => { const [x, y] = pick(PRSL), [a, b] = pick([[3, 2], [5, 3], [4, 9], [7, 5], [2, 7], [8, 3]]); const e = `{${a}${x}}/{${b}${y}}`; return used.has("Jn" + e) ? null : { e, sol:"", y }; })(), G = setOf(() => fracZ(3), 3, z => z.sol); return G && no && shuffle(G.concat(no)); }, z => "J" + z.map(y => y.e).join()); used.add("Jn" + S.find(z => !z.sol).e); return PRQ("fs" + S.map(z => z.e).join(), { full:true, cc:"wsLong", ask:`Write each one in its simplest form. One of them can’t be made any simpler: write “no pairs”. ${NOT0}`, steps:(L, key) => PA(S.map(z => [`${XE(z.e, z.y)} =`, z.sol ? XE(z.sol, z.y) : `<span class="wdK">no pairs</span>`, "m"]), key, false, "tall"), why:"Look for a number that goes into both, and a letter that is on the top and on the bottom." });
  }

  /* ---------- K: what comes first? ---------- */
  function wMixB(level, i, o, used){
    const li = li_(level);
    if(li === 0){ const S = uq(used, () => setOf(() => { const z = mixZ("mild", 1); if(!z) return null; const f = `${z.p} ${z.f} ${z.q}`; return [z.fst ? `${f} ${z.s} ${z.r}` : `${z.r} ${z.s} ${f}`, z.s === "+" ? z.r + z.w : z.fst ? z.w - z.r : z.r - z.w, f]; }, 4, z => z[0]), z => "K" + JSON.stringify(z)); return S.some(z => z[1] < 0) ? wMixB(level, i, o, used) : PRQ("mx" + JSON.stringify(S), { full:true, cc:"wsLong", ask:"Underline what you do first. Then work it out.", steps:(L, key) => PA(S.map(z => [`${key ? nwE(z[0].replace(z[2], `<u>${z[2]}</u>`)) : nwE(z[0])} =`, VX(z[1]), "m"]), key), why:"× and ÷ come before + and −, wherever they are." }); }
    if(li === 1){ const U = pick([6, 7, 8, 9]), S = uq(used, () => setOf(() => { const z = mixZ("mild", U); return z && mixP(z); }, 3, z => z.e), z => "K" + z.map(y => y.e).join()); return PRQ("mg" + S.map(z => z.e).join(), { full:true, cc:"wsWide", ask:`Everything here is groups of ${U}. How many groups does it make?`, steps:(L, key) => TA(["Look at this", "Do this first", "Groups altogether"], S.map(z => [nwE(z.e), { a:nwE(z.T) }, `<span class="nwf">${key ? gK(z.ans) : LNF("xs")}&nbsp;× ${U}</span>`]), key, "mxG") + HOWM(key, 1, `Would the number of groups change if every ${U} was ${anX("n")} instead?`), why:`No. It counts the groups, whatever is in them: ${EQX(S[0].e.replace(new RegExp(`(\\d+) × ${U}`, "g"), "$1n"), cf1(S[0].ans, "n"))}.` }); }
    if(li === 2){ const L = pick(LTM), S = uq(used, () => setOf(() => { const z = mixZ("medium", L); return z && mixP(z); }, 3, z => z.e), z => "K" + z.map(y => y.e.replace(/[a-z]/g, "")).join()), v = pick([2, 5, 10]); return PRQ("mm" + S.map(z => z.e).join(), { full:true, cc:"wsWide", ask:"Fill in the table.", steps:(l, key) => TA(["Expression", "Do this first", "As one short term", `When ${isX(L, v)}`], S.map(z => [XE(z.e), aX(z.T), aX(cf1(z.ans, L)), nX(z.ans * v)]), key, "mxT"), why:"× and ÷ make one term. Do them first, then put the terms together." }); }
    return rq(used, [paperA(mdNj), paperA(mdMixS)], level, "K", { n:2, full:true });
  }

  /* ---------- L: what is missing? ---------- */
  function wMissB(level, i, o, used){
    const li = li_(level), L = () => pick(LTM), P2 = () => pick(PRSL), dm = () => { const d = rnd(2, 6), m = until(() => rnd(2, 7), z => z !== d); return [d, m, d * m]; };
    const F = li === 0 ? [() => { const [d, m, n] = dm(), x = L(); return [`@ × ${m}${x} = ${n}${x}`, String(d)]; }, () => { const [d, m, n] = dm(), x = L(); return [`${d} × @ = ${n}${x}`, m + x]; }, () => { const [d, m, n] = dm(), x = L(); return [`${n}${x} ÷ @ = ${m}${x}`, String(d)]; }, () => { const [d, m, n] = dm(), x = L(); return [`@ ÷ ${d} = ${m}${x}`, n + x]; }]
      : li === 1 ? [() => { const [d, m, n] = dm(), [x, y] = P2(); return [`${d}${x} × @ = ${n}${x}${y}`, m + y, y]; }, () => { const [d, m, n] = dm(), [x, y] = P2(); return [`@ × ${m}${y} = ${n}${x}${y}`, d + x, y]; }, () => { const [d, m, n] = dm(), x = L(); return [`${n}${x} ÷ @ = ${m}`, d + x]; }, () => { const [d, m, n] = dm(), x = L(); return [`@ ÷ ${d} = ${m}${x}`, n + x]; }]
      : li === 2 ? [() => { const [d, m, n] = dm(), x = L(); return [`${d}${x} × @ = ${n}${x}^2`, m + x]; }, () => { const [d, m, n] = dm(), [x, y] = P2(); return [`${n}${x}${y} ÷ @ = ${m}${y}`, d + x, y]; }, () => { const [d, m, n] = dm(), x = L(); return [`@ ÷ ${d}${x} = ${m}`, n + x]; }, () => { const [d, m, n] = dm(), [x, y] = P2(); return [`@ × ${d}${y} = ${n}${x}${y}`, m + x, y]; }]
      : [() => { const [d, m, n] = dm(), x = L(); return [`${n}${x} @ ${d}${x} = ${m}`, "÷", "", 1]; }, () => { const [d, m, n] = dm(), x = L(), s = pick(["+", "−", "×"]); return [`${n}${x} @ ${d}${x} = ${s === "+" ? n + d + x : s === "−" ? cf1(n - d, x) : `${n * d}${x}^2`}`, s, "", 1]; }, () => { const [d, m, n] = dm(), [x, y] = P2(); return [`${d}${x} × @ × ${x} = ${n}${x}^2${y}`, m + y, y]; }, () => { const [d, m, n] = dm(), [x, y] = P2(); return [`@ ÷ ${d}${x} = ${m}${y}`, `${n}${x}${y}`, y]; }];
    const S = uq(used, () => F.map(f => f()), z => "L" + z.map(y => y[0]).join()); return PRQ("ms" + S.join(), { full:true, cc:"wsLong", ask:li > 2 ? `Write the sign that is missing, then the terms. ${NOT0}` : `What goes in each box? ${li ? NOT0 : ""}`, steps:(l, key) => GPS(S, key), why:"Put your answer back in, and check that both sides are the same." });
  }
  /* ---------- M: test it with a number ---------- */
  const CLM = [[(p, q, L) => [`${p} × ${q}${L}`, cf1(p + q, L)], 0], [(p, q, L) => [`${p} × ${q}${L}`, cf1(p * q, L)], 1], [(p, q, L) => [`${p * q}${L} ÷ ${p}`, String(q)], 0], [(p, q, L) => [`${p * q}${L} ÷ ${p}`, cf1(q, L)], 1], [(p, q, L) => [`${p}${L} + ${q}`, `${q} + ${p}${L}`], 1], [(p, q, L) => [`${p}${L} + ${q}`, cf1(p + q, L)], 0], [(p, q, L) => [`${p}${L} × ${q}${L}`, cf1(p * q, L)], 0], [(p, q, L) => [`${p}${L} + ${q}${L}`, `${p + q}${L}^2`], 0], [(p, q, L) => [`${p * q}${L} ÷ ${p}${L}`, String(q)], 1], [(p, q, L) => [`${p * q}${L} ÷ ${p}${L}`, cf1(q, L)], 0], [(p, q, L) => [`${p}${L} × ${q}${L}`, `${p * q}${L}^2`], 1]];
  const SMT = [["n × n", "2n", 2, 3, "S"], ["2n × 3n", "6n", 1, 2, "S"], ["3n + 2", "2n + 3", 1, 4, "S"], ["2n + 3n", "5n^2", 1, 2, "S"], ["5n ÷ 5", "5", 5, 10, "S"], ["n + 4", "5n", 1, 3, "S"], ["6 − n", "n − 6", 6, 8, "S"], ["2n", "n + 3", 3, 5, "S"], ["4 × 2n", "8n", 3, 10, "A"], ["12n ÷ 4", "3n", 2, 5, "A"], ["n + n + n", "3n", 4, 10, "A"], ["8n ÷ 2n", "4", 3, 7, "A"], ["8n ÷ 4", "2n + 1", 2, 6, "N"], ["2 × 4n", "8n + 4", 1, 5, "N"], ["3n ÷ 3", "n + 2", 4, 7, "N"], ["5n − n", "4n + 1", 2, 6, "N"]];
  function wTestB(level, i, o, used){
    const li = li_(level);
    if(li < 3){ const G = li === 0 ? [0, 1, 2, 3, 4, 5] : [0, 2, 3, 6, 7, 8, 9, 10], S = uq(used, () => { const L = pick(LTM), Z = setOf(() => { const p = rnd(2, 5), q = until(() => rnd(2, 6), z => z !== p), k = pick(G), v = li === 2 ? 10 : pick([2, 3, 4, 5, 10]), c = CLM[k][0](p, q, L), A = vA(c[0], { [L]:v }), B = vA(c[1], { [L]:v }); return (A === B) === !!CLM[k][1] ? { c, v, A, B, ok:CLM[k][1], k } : null; }, 4, z => z.k); return Z && Z.some(z => z.ok) && Z.some(z => !z.ok) ? { L, Z } : null; }, z => "M" + JSON.stringify(z.Z.map(y => y.c))), { L, Z } = S; return PRQ("ts" + JSON.stringify(Z.map(z => z.c)), { full:true, cc:"wsWide", ask:li === 2 ? `Choose your own number for ${XE(L)}, and test each one. Don’t choose 0 or 1.` : "Test each one with the number.", steps:(l, key) => TA(["Somebody says", li === 2 ? "Your number" : "Try", "Left side", "Right side", "Could it be right?"], Z.map(z => [EQX(...z.c), li === 2 ? { a:String(z.v) } : isX(L, z.v), nX(z.A), nX(z.B), { a:`<span class="wdK">${z.ok ? "Yes" : "No"}</span>` }]), key, "tsT"), why:li === 2 ? "With 10 for the letter. One number that doesn’t work is enough to say no. 0 and 1 can make a wrong one look right." : "One number that doesn’t work is enough to say no." }); }
    const S = uq(used, () => { const Z = shuffle(SMT.filter(z => z[4] === "S")).slice(0, 2).concat(shuffle(SMT.filter(z => z[4] !== "S")).slice(0, 2)); return shuffle(Z); }, z => "M" + z.map(y => y[0]).sort().join()); return PRQ("tt" + S.map(z => z[0]).join(), { full:true, cc:"wsWide", ask:"Test each one with two numbers. Then decide: always, sometimes or never?", steps:(l, key) => TA(["Somebody says", "First try", "Both sides", "Then try", "Both sides", "Always, sometimes or never?"], S.map(z => [EQX(z[0], z[1]), String(z[2]), { a:`${VX(vA(z[0], { n:z[2] }))} and ${VX(vA(z[1], { n:z[2] }))}` }, String(z[3]), { a:`${VX(vA(z[0], { n:z[3] }))} and ${VX(vA(z[1], { n:z[3] }))}` }, { a:`<span class="wdK">${{ S:"Sometimes", A:"Always", N:"Never" }[z[4]]}</span>` }]), key, "ttT") + HOWM(key, 2, "Two numbers that work aren’t enough to be sure of “always”. What else do you need?"), why:"A reason that works for every number, such as a picture or a law." });
  }

  /* ---------- N: spot the mistake · O: make one ---------- */
  const wMisB = oneA({ sweet:[mdMis], mild:[mdMis], medium:[mdMis, mdLine], spicy:[mdLine, mdMis, mdAsn] }, "N", { full:true });
  function wMakeB(level, i, o, used){
    const li = li_(level), H = (sig, ask, h, why, n) => PRQ(sig, { full:true, ask, steps:(L, key) => (key ? "" : wls(n == null ? 1 : n)) + (h ? ANS("Answer:", h, key) : ""), why }), nq = () => pick([12, 16, 18, 20, 24, 30]);
    if(li < 2) return [() => { const [n, x, y] = uq(used, () => { const z = pick(PRSL); return [nq(), z[0], li ? z[1] : ""]; }, z => "O1" + z[0]), D = [2, 3, 4, 5].filter(d => n % d === 0); return H("o1" + n + x, `Write three different multiplications that make ${XE(`${n}${x}${y}`, y)}.`, "", `One way: ${[li ? `${D[0]}${x} × ${n / D[0]}${y}` : `${D[0]} × ${n / D[0]}${x}`, li ? `${D[1] || 1}${x} × ${n / (D[1] || 1)}${y}`.replace(/\b1([a-z])/g, "$1") : `${D[1] || n} × ${cf1(n / (D[1] || n), x)}`, li ? `${n} × ${x}${y}` : `${n} × ${x}`].map(e => XE(e, y)).join(", ")}.`, 2); },
      () => { const [m, x] = uq(used, () => [rnd(2, 9), pick(LTM)], z => "O2" + z[0]); return H("o2" + m + x, `Write a division whose answer is ${XE(m + x)}, and one whose answer is ${m}. Start both of them with ${XE(m * 4 + x)}.`, `${XE(`${m * 4}${x} ÷ 4`)} and ${XE(`${m * 4}${x} ÷ 4${x}`)}`, `One shares ${XE(m * 4 + x)} into 4 parts. The other asks how many groups of ${XE(`4${x}`)} fit.`, 0); },
      () => { const [a, b] = uq(used, () => { const a = rnd(2, 6), b = rnd(3, 9); return a === b ? null : [a, b]; }, z => "O3" + z); return H("o3" + a + b, `Write three expressions that are always the same as ${XE(`${a} × n + ${b}`)}.`, "", `One way: ${[`${a}n + ${b}`, `${b} + ${a}n`, `n × ${a} + ${b}`].map(e => XE(e)).join(", ")}. The ${a} and the ${b} can’t change jobs.`, 2); }][i % 3]();
    return i % 3 === 0 ? rq(used, [paperA(mdMake)], level, "O", { full:true, n:0 }) : i % 3 === 1 ? (() => { const v = uq(used, () => pick([1, 2, 3, 4, 5]), z => "O4" + z), x = { 1:["2n × 3n", "6n"], 2:["n × n", "2n"], 3:["n × n", "3n"], 4:["n + 8", "3n"], 5:["5n ÷ 5", "5"] }[v]; return H("o4" + v, `Write an equation with ${XE("n")} that is true when ${isX("n", v)}, but isn’t true for every number.`, `one way: ${EQX(...x)}`, `When ${isX("n", v)}, both sides are ${VX(vA(x[0], { n:v }))}. When ${isX("n", v + 1)}, they are ${VX(vA(x[0], { n:v + 1 }))} and ${VX(vA(x[1], { n:v + 1 }))}.`, 1); })()
      : (() => { const [m, x] = uq(used, () => [rnd(3, 9), pick(LTM)], z => "O5" + z[0]), k = 2 * rnd(1, 3); return H("o5" + m + x, `Write an expression with a ÷ sign and a − sign that is worth ${XE(m + x)}, but goes wrong if somebody works from left to right.`, `one way: ${XE(`${m + k}${x} − ${2 * k}${x} ÷ 2`)}`, `${XE(`${2 * k}${x} ÷ 2`)} is ${XE(cf1(k, x))}. From left to right it would be ${XE(TS(`${m + k - 2 * k > 0 ? m - k : `−${k - m}`}${x} ÷ 2`))}.`, 2); })();
  }
  /* ---------- P: fluency ---------- */
  function wQuickB(level, i, o, used){
    const li = li_(level), F = [() => { const L = pick(LTM), a = rnd(2, 6), b = rnd(2, 9); return [`${a} × ${b}${L}`, ""]; }, () => { const L = pick(LTM), d = rnd(2, 6), m = rnd(2, 8); return [`${d * m}${L} ÷ ${d}`, ""]; }, () => { const [x, y] = pick(PRSL), a = rnd(2, 7), b = rnd(2, 8); return [`${a}${x} × ${b}${y}`, y]; }, () => { const L = pick(LTM), d = rnd(2, 6), m = rnd(2, 8); return [`${d * m}${L} ÷ ${d}${L}`, ""]; }, () => { const L = pick(LTM), a = rnd(2, 6), b = rnd(2, 6); return [`${a}${L} × ${b}${L}`, ""]; }, () => { const [x, y] = pick(PRSL), d = rnd(2, 5), m = rnd(2, 7); return [`${d * m}${x}${y} ÷ ${d}${x}`, y]; }, () => { const [x, y] = pick(PRSL), a = rnd(2, 5), b = rnd(2, 4), c = rnd(2, 3); return [`${a}${x} × ${b}${y} × ${c}${x}`, y]; }, () => { const L = pick(LTM), a = rnd(2, 6), b = rnd(2, 6); return [`−${a} × ${b}${L}`, ""]; }], K = [[0, 1, 0, 1, 0, 1, 0, 3], [0, 1, 2, 3, 2, 1, 3, 2], [2, 3, 4, 5, 1, 4, 2, 7], [6, 5, 4, 7, 3, 6, 5, 2]][li];
    const S = uq(used, () => { const Z = K.map(k => F[k]()); return new Set(Z.map(z => z[0])).size === 8 ? Z.map(z => [z[0], TS(z[0]), z[1]]) : null; }, z => "P" + z.map(y => y[0]).join()); return PRQ("fl" + S.map(z => z[0]).join(), { full:true, cc:"wsFlu", ask:"Write each one as short as it can be.", steps:(L, key) => PA(S.map(z => [`${XE(z[0], z[2])} =`, XE(z[1], z[2]), "m"]), key), why:"" });
  }

  /* ---------- the page ---------- */
  const TYPES = [
    T_("A", "#1d4ed8", "#eff6ff", 2, "Turn it", "Rows and columns of the same rectangle, with numbers and then with letters.", "3 × 5 = 5 × 3", "What changes when you turn it? What doesn’t?", SAFE(wTurnB), { max:8 }),
    T_("B", "#6d28d9", "#faf5ff", 2, "Can you swap them?", "Which signs let you swap? The same for every number, or only for some?", "n + 3 and 3 + n, but not n − 3 and 3 − n", "Is it still worth the same?", SAFE(wSwapB), { max:8 }),
    T_("C", "#0f766e", "#f0fdfa", 1, "An easier order", "Find two numbers that go well together.", "4 × 7 × 25 = 100 × 7", "Which two would you do first?", SAFE(wEasyB), { max:6 }),
    T_("D", "#b45309", "#fffbeb", 1, "Does the grouping matter?", "The same three numbers, grouped in two ways.", "(18 − 7) − 4 or 18 − (7 − 4)", "Does it matter which two go first?", SAFE(wGroupB), { max:5 }),
    T_("E", "#be185d", "#fdf2f8", 2, "Rows of a term", "Rows of blocks. Each block is the letter.", "3 rows of 4x are 12x", "How many groups altogether?", SAFE(wRowsB), { max:10 }),
    T_("F", "#0369a1", "#f0f9ff", 2, "Cut it into tiles", "A rectangle with letters for its sides.", "3a × 2b is 6 tiles of ab", "How big is one tile? How many are there?", SAFE(wTilesB), { max:8 }),
    T_("G", "#7c2d12", "#fff7ed", 2, "Multiply terms", "The numbers together, and the letters together.", "3a × 4b = 12ab", "What can you put together?", SAFE(wMulB), { max:12 }),
    T_("H", "#15803d", "#f0fdf4", 1, "× beside +", "The same two terms, multiplied and added.", "3a × 2a = 6a², but 3a + 2a = 5a", "A rectangle, or a longer strip?", SAFE(wSqB), { max:6 }),
    T_("I", "#a16207", "#fefce8", 2, "Share it, or see how many fit", "Rings round the same blocks, in two ways.", "12x ÷ 4 = 3x, and 12x ÷ 4x = 3", "Is it shared, or are you counting groups?", SAFE(wShareB), { max:8 }),
    T_("J", "#4338ca", "#eef2ff", 2, "Pairs that are 1", "The top and the bottom of a fraction, as multiplications.", "6xy over 2x is 3y", "Which pairs make 1?", SAFE(wFracB), { max:8 }),
    T_("K", "#0e7490", "#ecfeff", 1, "What comes first?", "× and ÷ mixed with + and −.", "10x − 6x ÷ 2 = 10x − 3x", "What is one piece, and can’t be split?", SAFE(wMixB), { max:6 }),
    T_("L", "#1e40af", "#eff6ff", 1, "What is missing?", "A number, a term or a sign to find.", "3a × 4b = 12ab", "Work backwards, then check.", SAFE(wMissB), { max:6 }),
    T_("M", "#166534", "#f0fdf4", 1, "Test it with a number", "A table of things people say. Could they be right?", "2 × 3x = 5x? Try 10: 60 isn’t 50", "Is one number enough?", SAFE(wTestB), { max:5 }),
    T_("N", "#b91c1c", "#fef2f2", 1, "Spot the mistake", "Somebody’s reasoning to put right. At Spicy: always, sometimes or never.", "“12x ÷ 4x is 3x”", "What went wrong?", SAFE(wMisB), { max:10 }),
    T_("O", "#334155", "#f8fafc", 1, "Make one to fit", "Questions to write, with more than one answer.", "three multiplications that make 12ab", "Is there another one?", SAFE(wMakeB), { max:6 }),
    T_("P", "#475569", "#f8fafc", 1, "Fluency: × and ÷", "Eight quick ones.", "4 × 3x = 12x", "Quick ones.", SAFE(wQuickB), { max:6, off:true, tag:"extra", tagCls:"extra" })
  ];
  function example(o){
    OPTS = o; const S = "ABCDEFGHIJKLMNOP".split("").filter(onT); if(!S.length) return ""; const m = S.some(k => "EFGH".includes(k)), d = S.some(k => "IJ".includes(k)), x = S.includes("K"), l = S.some(k => "ABCD".includes(k)), E = [];
    if(m) E.push(exS(picS(tiA(3, 2, "a", "b", { cut:true }), .13, 34), `multiply ${XE("3a × 2b", "b")}`, [["The numbers", nbH("3 × 2 = 6"), "6 tiles"], ["The letters", EQX("a × b", "ab", "b"), "each tile"], ["Answer", XE("6ab", "b"), "in any order, because everything is multiplied"]]));
    if(d) E.push(exS(picS(blA([12], "x", { w:33 }), .11, 46), `${XE("12x ÷ 4")} and ${XE("12x ÷ 4x")}`, [["Share it", EQX("12x ÷ 4", "3x"), "4 parts, with 3 blocks in each"], ["How many fit?", EQX("12x ÷ 4x", "3"), "3 groups of 4 blocks"], ["Try 10", `${nbH("120 ÷ 4 = 30")}, ${nbH("120 ÷ 40 = 3")}`, ""]]));
    if(x && (o.levels || []).every(l => l === "sweet")) E.push(exS("", nbH("7 + 9 ÷ 3"), [["Do this first", nbH("9 ÷ 3 = 3"), "it is one piece"], ["Then", nbH("7 + 3 = 10"), "not 16 ÷ 3"]]));
    else if(x) E.push(exS("", XE("10x − 6x ÷ 2"), [["Do this first", EQX("6x ÷ 2", "3x"), "it is one piece"], ["Then", EQX("10x − 3x", "7x"), "groups of the same thing"], ["Try 10", nbH("100 − 60 ÷ 2 = 70"), ""]]));
    if(l || !E.length) E.unshift(exS("", nbH("4 × 7 × 25"), [["Swap", nbH("4 × 25 × 7"), "everything is multiplied"], ["Group", nbH("100 × 7 = 700"), ""], ["With a letter", EQX("4 × n × 25", "100n"), "a letter is a number too"]]));
    return E.length > 1 ? `<div class="ex2">${E.slice(0, 2).join("")}</div>` : E[0];
  }
  startPage({ title:"Laws, Multiplying and Dividing", paper:"Laws, Multiplying and Dividing", code:() => "Stage 4 · MA4‑ALG‑C‑01",
    types:TYPES, levels:LV_(["whole numbers first, then one letter, with pictures", "two letters, and a number to test it with", "squares, simple fractions, and less to help", "what is missing, terms that won’t join, and “explain it”"]), example,
    yourTurn:ytR([["AB", "Write three things in everyday life that you can do in either order, and three that you can’t."], ["C", `Write a long multiplication that looks hard, but is easy when you change the order.`], ["D", `Put brackets in ${nwE("30 − 12 − 6 − 2")} to make as many different answers as you can.`], ["EF", `Draw a rectangle that is worth ${XE("8ab", "b")}. How many different ones are there?`], ["GH", `A friend says ${EQX("3a + 2a", "5a^2")}. What would you draw or write to show them?`], ["I", `Write a story for ${XE("20x ÷ 5")}, and one for ${XE("20x ÷ 5x")}.`], ["J", `Write three fractions that are all worth ${XE("3y")}.`], ["K", `Put brackets in ${XE("10x − 6x ÷ 2")} to give it a different answer.`], ["LM", "Make up a missing term question for a friend. Is there only one answer?"], ["NO", "Write a mistake that somebody could make here. What would you say to them?"]], ["Which question made you think the most? Why?", "Write a question like one of these for a friend, and its answer."]),
    api:{ fracZ, pairsOf, prmS, CLM, SMT } });
