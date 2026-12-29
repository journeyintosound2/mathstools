  /* =====================================================================
     BRACKETS AND FACTORISING: THE WORKSHEET'S BANK (built file: do not edit)
     Written by tools/algebra-quiz/build.py: the engines of the teaching tools, cut from their tool-shell
     sources and wrapped; the quizzes' question makers; then the linear, functions, fractions, ratios and
     equations families' ws files, and this family's ws/bfs.js. Change a tool's maths or these files,
     then re-run build.py and tools/worksheet-frame/rebuild.py . brackets-and-factorising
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
ENG.gw = (function(HOOK){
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
     GROUPS OF WHAT?: settings
     ===================================================================== */
  const STORE = "mmt.groupsOfWhat.v1";
  const TABS = [1, 2, 3, 4];
  const TAG = { 1:"Brackets", 2:"More brackets", 3:"Then collect", 4:"One law" };
  const SET0 = { tab:1, lev:"mix", what:true, tem:false, neg:false };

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
  function rwL(Z, b, L, u){
    const Wd = p => p.l ? (Z.W && Z.W[p.l] != null ? Z.W[p.l] : L[p.l]) : p.n, big = Object.assign({}, L, Z.M || {}), Wm = p => p.l ? (Z.W && Z.W[p.l] != null ? Z.W[p.l] : big[p.l]) : p.n, P = Z.P, nR = Math.max(...P.map(p => p.r)) + 1, nC = Math.max(...P.map(p => p.c)) + 1, col = (w, neg) => Array.from({ length:nC }, (_, c) => Math.max(0, ...Array.from({ length:nR }, (_, r) => P.filter(p => p.r === r && p.c === c && !!p.neg === neg).reduce((a, p) => a + w(p), 0)))), own = Array.from({ length:nC }, (_, c) => P.some(p => p.c === c && !p.neg)), cw = Array.from({ length:nC }, (_, c) => own[c] ? col(Wd, false)[c] : col(Wd, true)[c]), cm = Array.from({ length:nC }, (_, c) => own[c] ? col(Wm, false)[c] : col(Wm, true)[c]);
    const gp = u * 2.6, wL = Z.wl ? txW(plain(Z.wl), u * 1.18, "ui") + u * 1.9 : Z.hl ? u * 2.6 : u * .6, wR = Z.wr ? txW(plain(Z.wr), u * 1.18, "ui") + u * 1.9 : u * .6, tW = cm.reduce((a, c) => a + c, 0), two = Z.zr ? 2 : 1, aw = (b.w - wL - wR) / two - gp * (nC - 1), top = Z.ctR || Z.ct ? u * (Z.hl || Z.H ? 2.3 : 1.9) : u * .3, bot = Z.cb || Z.cbR ? u * 2.2 : u * .3, ah = b.h - top - bot, Hv = Z.H ? /^\d+$/.test(Z.H) ? +Z.H : L[Z.H] : 0, Hm = Z.H ? /^\d+$/.test(Z.H) ? +Z.H : big[Z.H] : 0, px = Math.min(aw / tW, Z.H ? ah / Hm : 99, u * 2.9), ga = Z.ga || 0, cl = Z.cl || 0, ho = Math.min(ah / (nR + (nR - 1) * .3), u * (b.h > b.w ? 3 : 2.4)), hc = Math.min(Math.max(px, u * .9), ah / nR), h = Z.H ? px * Hv : lerp(ho, hc, cl), rg = Z.H ? 0 : lerp(ho * .3, 0, cl);
    /* columns: what is taken off stands on the end of the row, and comes out on its own when the columns are apart */
    const gx = c => own[c] ? 1 : ga; let x = 0; const cx = [], cW = cw.map(c => c * px); cw.forEach((_, c) => { if(c) x += gp * ga * gx(c); cx[c] = x; x += cW[c] * gx(c); }); const W = x, wT = lerp(W, tW * px, 0), tH = nR * h + (nR - 1) * rg, wl0 = Z.lb && Z.lb.length ? wL : Z.hl ? u * 2.6 : u * .6, x0 = Z.zr ? b.x + wL + (b.w - wL - wR) / 2 : b.x + wl0 + Math.max(0, (b.w - wl0 - wR - wT) / 2), y0 = b.y + top + Math.max(0, (ah - tH) / 2), Y = r => y0 + r * (h + rg), sf = Math.cos(Math.PI * (Z.fl || 0));
    const R = P.map((p, i) => { const pre = P.slice(0, i).filter(q => q.r === p.r && q.c === p.c && !!q.neg === !!p.neg).reduce((a, q) => a + Wd(q), 0) * px, w = Wd(p) * px; let xx = cx[p.c] + pre; if(p.neg){ const end = P.filter(q => q.r === p.r && !q.neg).reduce((a, q) => a + Wd(q), 0) * px; xx = lerp(end - w - pre, cx[p.c] + pre, ga); } const a = sf * xx, c = sf * (xx + w); return { x:x0 + Math.min(a, c), y:Y(p.r), w:Math.abs(c - a), h }; });
    const cxx = cx.map((c, i) => own[i] ? c : lerp(cx[i] - cW[i] - Math.max(0, cx[i] - W), c, ga)); return { R, x0, y0, W, tH, px, h, rg, Y, cx:cxx.map((c, i) => x0 + c * sf + (sf < 0 ? -cW[i] : 0)), cW, sf, own, u, nR, wL };
  }
  function rwS(sp, b0, A, B, t, o){
    const op = opO(o), b1 = txR(sp, b0, A, B, t, op), so = lerp(A.sl ? 1 : 0, B.sl ? 1 : 0, t), hL = (Math.max(G.u * .72, 9.5) * 3 + G.u * 1.7) * so, b = { x:b1.x, y:b1.y, w:b1.w, h:b1.h - hL }, u = Math.min(G.u, b.h / 11), L = mixL(A.L, B.L, t), a = rwL(A, b, A === B ? L : A.L, u), c = A === B ? a : rwL(B, b, B.L, u), mx = k => lerp(a[k], c[k], t), sf = Math.cos(Math.PI * lerp(A.fl || 0, B.fl || 0, t)), neg = sf < 0, num = B.num, P = B.P; let g = "", gh = "", hd = lerp(A.cl || A.H ? 1 : 0, B.cl || B.H ? 1 : 0, t), arO = A.ar && B.ar ? 1 : B.ar ? seg(t, .55, 1) : A.ar ? 1 - seg(t, 0, .4) : 0, rwO = A.ar && B.ar ? 0 : B.ar ? 1 - seg(t, 0, .45) : A.ar ? seg(t, .5, 1) : 1;
    if(B.zr){ const zx = mx("x0"), y1 = mx("y0") - u * .7, y2 = mx("y0") + mx("tH") + u * .7; g += `<line x1="${f1(zx)}" y1="${f1(y1)}" x2="${f1(zx)}" y2="${f1(y2)}" stroke="${COL.line}" stroke-width="2.4" stroke-dasharray="1 0"/>`; sp.push(txS("rz", zx, y1 - u * .4, "0", { fs:u * 1.05, c:COL.muted, fix:true, own:true, z:3, o:op })); }
    const gaT = lerp(A.ga || 0, B.ga || 0, t); P.forEach((p, i) => {
      const ka = A.k[i] || "x", kb = B.k[i] || "x", on = lerp(ka === "." ? 0 : 1, kb === "." ? 0 : 1, t); if(on < .02) return; const q = a.R[i], r = c.R[i]; let x = lerp(q.x, r.x, t), w = lerp(q.w, r.w, t); if((A.fl || 0) !== (B.fl || 0)){ const xx = Math.abs((A.fl ? c : a).R[i].x - (A.fl ? c : a).x0), s1 = sf * xx, s2 = sf * (xx + (A.fl ? c : a).R[i].w), z0 = mx("x0"); x = z0 + Math.min(s1, s2); w = Math.abs(s2 - s1); } const y = lerp(q.y, r.y, t), h = lerp(q.h, r.h, t), tk = v => p.neg ? v === "x" || v === "g" ? 1 : 0 : v === "g" ? 1 : 0, gd = lerp(tk(ka), tk(kb), t), ms = lerp(ka === "m" ? 1 : 0, kb === "m" ? 1 : 0, t), rn = lerp(ka === "o" ? 1 : 0, kb === "o" ? 1 : 0, t), C = neg ? ["#ffedd5", "#ea580c", "#9a3412"] : p.l ? LTC[ltc(p.l)] : LTC.n, sol = 1 - Math.max(gd, ms);
      g += `<g opacity="${on.toFixed(2)}">`; if(sol > .02) g += `<g opacity="${sol.toFixed(2)}">${boxR(x, y, w, h, C)}</g>`;
      /* one line for each 1, when it is numbers */
      const v = p.l ? L[p.l] : p.n; if((num || !p.l) && isInt(r6(v)) && w / v > 5 && !(B.W && p.l) && sol > .5) for(let j = 1; j < v; j++) g += `<line x1="${f1(x + w * j / v)}" y1="${f1(y + 2)}" x2="${f1(x + w * j / v)}" y2="${f1(y + h - 2)}" stroke="${C[1]}" stroke-width="1" opacity="${(.22 * on).toFixed(2)}"/>`;
      if(B.H && (num || /^\d+$/.test(B.H))){ const hv = /^\d+$/.test(B.H) ? +B.H : L[B.H]; if(isInt(r6(hv)) && h / hv > 5) for(let j = 1; j < hv; j++) g += `<line x1="${f1(x + 2)}" y1="${f1(y + h * j / hv)}" x2="${f1(x + w - 2)}" y2="${f1(y + h * j / hv)}" stroke="${C[1]}" stroke-width="1" opacity=".22"/>`; }
      if(gd > .02){ let s = ""; for(let z = 4; z < w + h; z += 8){ const xa = Math.max(0, z - h), xb = Math.min(w, z); s += `<line x1="${f1(x + xb)}" y1="${f1(y + z - xb)}" x2="${f1(x + xa)}" y2="${f1(y + z - xa)}" stroke="#f87171" stroke-width="1.4"/>`; } g += `<g opacity="${gd.toFixed(2)}">${p.neg ? `<rect x="${f1(x + 1)}" y="${f1(y + 1)}" width="${f1(Math.max(.5, w - 2))}" height="${f1(Math.max(.5, h - 2))}" fill="#fff5f5" opacity=".86"/>` : ""}${s}${boxR(x, y, w, h, ["none", COL.red], { d:"5 3", sw:2 })}</g>`; }
      if(ms > .02) g += `<g opacity="${ms.toFixed(2)}">${boxR(x, y, w, h, ["#fff5f5", COL.red], { d:"6 4", sw:2 })}</g>`; if(rn > .02) gh += `<rect x="${f1(x - 1)}" y="${f1(y - 1)}" width="${f1(w + 2)}" height="${f1(h + 2)}" rx="5" fill="none" stroke="#ea580c" stroke-width="3.2" opacity="${rn.toFixed(2)}"/>`; g += "</g>";
      const lo = on * rwO * (B.H || A.H ? 0 : 1), s0 = p.l ? num ? vs(L[p.l], 1) : `~${p.l}~` : vs(p.n), s = (neg ? MINUS : "") + s0, fs = Math.min(h * .66, u * 1.3, w * .62); const tw = txW(p.l && !num ? p.l : s, fs), ng = !p.neg && B.k[i] !== "m" && gaT < .6 && P.find((z, j) => z.neg && z.r === p.r && B.k[j] !== "."); let hid = false; if(ng){ const j = P.indexOf(ng), nx = lerp(a.R[j].x, c.R[j].x, t); hid = sf > 0 && x + w / 2 + tw / 2 > nx - 1 && nx >= x && nx < x + w; }
      if(lo > .02 && !hid && fs >= 8.6 && tw < w - 1) sp.push(txS("rt" + i, x + w / 2, y + h / 2 + fs * .35, p.l && !num ? `${neg ? MINUS : ""}~${p.l}~` : s, { fs, c:gd > .5 || ms > .5 ? COL.red : C[2], fix:true, own:true, halo:false, z:3, o:op * lo })); });
    const cl = lerp(A.H ? 0 : A.cl || 0, B.H ? 0 : B.cl || 0, t); if(cl > .6 && !B.H){ const on = seg(cl, .6, 1), y0 = mx("y0"), H = mx("tH"), n = c.nR; c.cW.forEach((_, i) => { if(!c.own[i]) return; const pc = P.find(p => p.c === i && !p.neg), C = pc.l ? LTC[ltc(pc.l)] : LTC.n, x = lerp(a.cx[i], c.cx[i], t), w = lerp(a.cW[i], c.cW[i], t); g += `<g opacity="${on.toFixed(2)}">${boxR(x, y0, w, H, C)}`; for(let j = 1; j < n; j++) g += `<line x1="${f1(x + 2)}" y1="${f1(y0 + H * j / n)}" x2="${f1(x + w - 2)}" y2="${f1(y0 + H * j / n)}" stroke="${C[1]}" stroke-width="1" opacity=".28"/>`; const v = pc.l ? 0 : pc.n; if(v && w / v > 5) for(let j = 1; j < v; j++) g += `<line x1="${f1(x + w * j / v)}" y1="${f1(y0 + 2)}" x2="${f1(x + w * j / v)}" y2="${f1(y0 + H - 2)}" stroke="${C[1]}" stroke-width="1" opacity=".22"/>`; g += "</g>"; }); P.forEach((p, i) => { if(!p.neg) return; const q = a.R[i], r = c.R[i], x = lerp(q.x, r.x, t), w = lerp(q.w, r.w, t); if(i && P.slice(0, i).some(z => z.neg)) return; let h2 = ""; for(let z = 4; z < w + H; z += 8){ const xa = Math.max(0, z - H), xb = Math.min(w, z); h2 += `<line x1="${f1(x + xb)}" y1="${f1(y0 + z - xb)}" x2="${f1(x + xa)}" y2="${f1(y0 + z - xa)}" stroke="#f87171" stroke-width="1.4"/>`; } g += `<g opacity="${on.toFixed(2)}"><rect x="${f1(x + 1)}" y="${f1(y0 + 1)}" width="${f1(Math.max(.5, w - 2))}" height="${f1(H - 2)}" fill="#fff5f5" opacity=".86"/>${h2}${boxR(x, y0, w, H, ["none", COL.red], { d:"5 3", sw:2 })}</g>`; }); }
    sp.push(rawS("rw", g, { z:1, o:op })); if(gh) sp.push(rawS("ro", gh, { z:2, o:op }));
    const two = (k, f) => { const z = Z => Z[k] || [], sm = JSON.stringify(z(A)) === JSON.stringify(z(B)); if(sm) z(B).forEach((q, i) => f(q, i, 1, "", null)); else { if(t < 1) z(A).forEach((q, i) => f(q, i, 1 - seg(t, 0, .35), "a", a)); z(B).forEach((q, i) => f(q, i, t < 1 ? seg(t, .65, 1) : 1, "", null)); } }, X0 = Math.min(a.x0, 9e9), xl = lerp(a.sf < 0 ? a.x0 - a.W : a.x0, c.sf < 0 ? c.x0 - c.W : c.x0, t), xr = xl + mx("W"), Yr = r => lerp(a.Y(r), c.Y(r), t), h = mx("h");
    const brace = (r0, r1, left, words, key, on) => { const y1 = Yr(r0) + 2, y2 = Yr(r1) + h - 2, ym = (y1 + y2) / 2, d = left ? -1 : 1, x = (left ? xl : xr) + d * u * .45, k = Math.min(u * .5, (y2 - y1) / 4); sp.push(rawS("rb" + key, `<path d="M${f1(x)} ${f1(y1)}q${f1(d * k)} 0 ${f1(d * k)} ${f1(k)}V${f1(ym - k)}q0 ${f1(k)} ${f1(d * k)} ${f1(k)}q${f1(-d * k)} 0 ${f1(-d * k)} ${f1(k)}V${f1(y2 - k)}q0 ${f1(k)} ${f1(-d * k)} ${f1(k)}" fill="none" stroke="${COL.soft}" stroke-width="2.2" stroke-linecap="round"/>`, { z:1, o:op * on })); axS2(sp, "rw" + key, x + d * u * 1.1, ym + u * .42, words, u * 1.25, { a:left ? "end" : "start", o:op * on }); };
    two("lb", (q, i, on, c1) => brace(q[0], q[1], true, q[2], "l" + c1 + i, on)); two("rb", (q, i, on, c1) => brace(q[0], q[1], false, q[2], "r" + c1 + i, on));
    const cxM = c1 => lerp(a.cx[c1] + a.cW[c1] / 2, c.cx[c1] + c.cW[c1] / 2, t), yB = mx("y0") + mx("tH"), yT = mx("y0");
    two("cb", (q, i, on, c1) => { const w = lerp(a.cW[q[0]], c.cW[q[0]], t), x = cxM(q[0]); sp.push(rawS("rcb" + c1 + i, `<path d="M${f1(x - w / 2 + 2)} ${f1(yB + u * .3)}v${f1(u * .3)}H${f1(x + w / 2 - 2)}v${f1(-u * .3)}" fill="none" stroke="${q[2] === "r" ? COL.red : COL.soft}" stroke-width="2"/>`, { z:1, o:op * on })); axS(sp, "rcw" + c1 + i, x, yB + u * 1.95, q[1], u * 1.3, { o:op * on, c:q[2] === "g" ? COL.ans : q[2] === "r" ? COL.red : COL.ink }); });
    two("ct", (q, i, on, c1) => { const w = lerp(a.cW[q[0]], c.cW[q[0]], t), x = cxM(q[0]), pc = P.find(p => p.c === q[0]), dn = q[2] === "r", yl = dn ? yB + u * .4 : yT - u * .4, C = dn ? COL.red : pc && pc.l ? LTC[ltc(pc.l)][1] : LTC.n[1]; sp.push(rawS("rtb" + c1 + i, `<line x1="${f1(x - w / 2 + 2)}" y1="${f1(yl)}" x2="${f1(x + w / 2 - 2)}" y2="${f1(yl)}" stroke="${C}" stroke-width="3" stroke-linecap="round"/>`, { z:1, o:op * on })); axS(sp, "rtw" + c1 + i, x, dn ? yB + u * 1.75 : yT - u * .85, q[1], u * 1.25, { o:op * on, c:dn ? COL.red : COL.ink }); });
    const hlO = lerp(A.hl ? 1 : 0, B.hl ? 1 : 0, t); if(hlO > .02) { const w = B.hl || A.hl, H = mx("tH"), C = /[a-z]/.test(w) ? LTC[ltc(/[a-z]/.exec(w)[0])][1] : COL.line; sp.push(rawS("rhb", `<line x1="${f1(xl - u * .45)}" y1="${f1(yT + 2)}" x2="${f1(xl - u * .45)}" y2="${f1(yT + H - 2)}" stroke="${C}" stroke-width="3" stroke-linecap="round"/>`, { z:1, o:op * hlO })); axS(sp, "rhw", xl - u * 1.35, yT + H / 2 + u * .45, w, u * 1.25, { o:op * hlO }); }
    if(arO > .02) (B.ar || A.ar).forEach((s, i) => { if(!s) return; const w = lerp(a.cW[i], c.cW[i], t), H = mx("tH"), rd = c.own[i] ? null : COL.red; let f = Math.min(u * 1.7, H * .7, (w - 4) / axW(s, 1)), xm = cxM(i); const ni = c.own[i] && gaT < .6 && !B.H ? c.own.indexOf(false) : c.own[i] && B.H && gaT < .6 ? c.own.indexOf(false) : -1; if(ni >= 0){ const nw = lerp(a.cW[ni], c.cW[ni], t), rem = w - nw; if(xm + axW(s, f) / 2 > xm - w / 2 + rem - 2){ xm = xm - nw / 2; f = Math.min(f, (rem - 4) / axW(s, 1)); } } if(f > 8.5) axS(sp, "rar" + i, xm, yT + H / 2 + f * .35, s, f, { o:op * arO, c:rd || COL.ink }); });
    (B.gr || []).forEach(r => { const on = (A.gr || []).includes(r) ? 1 : t; sp.push(rawS("rgr" + r, `<rect x="${f1(xl - 4)}" y="${f1(Yr(r) - 4)}" width="${f1(mx("W") + 8)}" height="${f1(h + 8)}" rx="8" fill="none" stroke="#ea580c" stroke-width="3.2"/>`, { z:2, o:op * on })); });
    if(B.W) sp.push(txS("rns", b.x + b.w - u * .3, b.y + b.h - u * .1, "Not to scale", { fs:Math.max(u * .78, 9.5), a:"end", cls:"ui", c:COL.muted, fix:true, own:true, halo:false, z:3, o:op }));
    if(so > .02){ const Z = B.sl || A.sl, W = Math.min(b.w - G.u * 4, G.u * 28), F = nlF(b.x + (b.w - W) / 2, b.x + (b.w + W) / 2, b1.y + b1.h - G.u * 1.6, Z.lo, Z.hi), kn = lineS(sp, "rsl", F, { L:Z.only ? { [Z.only]:L[Z.only] } : L, o:op * seg(so, .4, 1), hand:!G.card && B.hand }); if(!G.card && t >= 1 && B.sl) G.sl = { F, kn, lo:Z.lo, hi:Z.hi, st:Z.st || 1 }; }
  }
  /* words with some maths in them, beside a brace: "3 groups of `x`" */
  function axS2(sp, key, x, y, s, fs, o){ const P = String(s).split("`"), W = P.map((z, i) => !z ? 0 : i % 2 ? axW(z, fs) : txW(z.trim(), fs * .92, "ui") + (P.length > 1 ? fs * .3 : 0)), tot = W.reduce((a, c) => a + c, 0); let cx = o.a === "end" ? x - tot : x; P.forEach((z, i) => { if(!z) return; if(i % 2) axS(sp, key + i, cx, y, z, fs, { a:"start", o:o.o }); else sp.push(txS(key + i, cx, y, z.trim(), { fs:fs * .92, a:"start", cls:"ui", c:COL.ink, fix:true, own:true, z:3, o:o.o })); cx += W[i]; }); }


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
     THE QUESTIONS. What a bracket expands to is always worked out by relate/rows.js, never typed in
     1  { k:"gs", m, a, T, L } 3 groups of 14, and then of x + 4 · { k:"gm", e, V } which one is the same? · { k:"gw", e, V } what does the number outside multiply? · { k:"ws", b, i } what went wrong?
     2  { k:"ds", m, a, T, L } 3 groups of 18, as 20 less 2 · { k:"gm" } · { k:"lo", e, V } a letter outside · { k:"ng", m, a, L, n } −2(x + 3), only when it is switched on · { k:"ws" }
     3  { k:"ec", e, V } expand, then collect · { k:"em", e, V } which one is it in the end? · { k:"eo", d, m, a, L, n } what comes first? (af:1 puts the number last) · { k:"e2", p, a, r, b, L, n } two brackets
     4  { k:"tw", p, q, v, L, s, a } two rectangles that share a side · { k:"sr", z } what do the two parts share? · { k:"qk", m, a, L, x, y } which one is quicker? · { k:"mq", m, a, L } choose the number that makes it quick
     ===================================================================== */
  const pick2 = (A, B) => { const a = pick(A); return [a, until(() => pick(B || A), z => z !== a, (B || A)[0])]; }, LP = [["a", "b"], ["x", "y"], ["m", "n"], ["p", "q"]], LT1 = ["x", "n", "a", "y", "k", "m"], jcp = z => JSON.parse(JSON.stringify(z));
  /* slips. sk: what the slip leaves out, or puts in, on the picture · sd: what was written · wh: the reason, then two that aren’t */
  const WM = {
    a:[
      { E:"3(x + 4)", sd:"3x + 4", V:{ x:5 }, sk:"n1", wh:["Only the x was multiplied. The 4 is in every group too", ["It should have been 3 + x + 4", "3(x + 4) is 3 groups, so the 3 multiplies."], ["The 4 should have gone", "There is a 4 in every group, so it can’t go."]] },
      { E:"3(2x + 5)", sd:"6x + 8", V:{ x:4 }, sk:"n2", wh:["The 3 and the 5 were added: 3 groups of 5 is 15, not 8", ["The 6x is wrong", "3 groups of 2x is 6x. That part is right."], ["The 5 should have stayed as 5", "Then only one of the groups would have a 5."]] },
      { E:"4(x + 3)", sd:"16x", V:{ x:2 }, sk:"", wh:["The brackets were expanded, but then 4x and 12 were joined, and they aren’t like terms", ["4 groups of 3 isn’t 12", "It is. That part went well."], ["It should be 7x", "4 and 3 aren’t added, and the 12 has no x."]] },
      { E:"5(x + 2)", sd:"x + 10", V:{ x:3 }, sk:"x1", wh:["Only the 2 was multiplied. There is an x in every group too", ["The 10 is wrong", "5 groups of 2 is 10. That part is right."], ["It should be x + 7", "The 5 isn’t added to the 2: there are 5 groups."]] },
      { E:"2(3x + 4)", sd:"6x + 4", V:{ x:5 }, sk:"n1", wh:["The second group has lost its 4: there should be 8", ["2 groups of 3x is 5x", "2 × 3 is 6, so 6x is right."], ["The 6x and the 4 should have been joined", "They aren’t like terms, so they stay apart."]] },
      { E:"(x + 6) × 2", sd:"x + 12", V:{ x:4 }, sk:"x1", wh:["The 2 is next to the 6, but it multiplies everything in the brackets", ["The 2 should be written first", "It can go on either side: 2(x + 6) is the same."], ["6 × 2 isn’t 12", "It is. It is the x that was missed."]] }
    ],
    b:[
      { E:"4(x − 3)", sd:"4x − 3", V:{ x:10 }, sk:"n1", wh:["3 comes off every group, not only one of them", ["4 groups of x isn’t 4x", "It is. That part is right."], ["It should be 4x + 3", "Nothing is added: 3 is taken off each group."]] },
      { E:"x(x + 5)", sd:"2x + 5", V:{ x:4 }, sk:"", wh:["x × x was written as 2x, and the 5 wasn’t multiplied", ["The x’s should have been joined to make 7x", "The 5 has no x in 2x + 5, so it can’t be joined."], ["You can’t have a letter outside the brackets", "You can. It says how many groups there are."]] },
      { E:"x(x + 5)", sd:"x^2 + 5", V:{ x:4 }, sk:"", wh:["The 5 wasn’t multiplied: there are x groups of 5 as well", ["x × x isn’t x²", "It is. That part is right."], ["It should be x² + 10", "There are x groups of 5, not 2 groups."]] },
      { E:"5(x − 2)", sd:"5x + 10", V:{ x:8 }, sk:"", wh:["2 is taken off each group, so 10 is taken off, not added", ["5 groups of 2 isn’t 10", "It is. It is the sign that is wrong."], ["It should be 5x − 2", "2 comes off all 5 groups."]] },
      { E:"3(10 − x)", sd:"30 − x", V:{ x:4 }, sk:"x1", wh:["x is taken off every group, so it is taken off 3 times", ["The x should come first", "The order isn’t the slip. Look at how many x’s come off."], ["It should be 30 + 3x", "The x’s are taken off, not added."]] },
      { E:"n(n − 2)", sd:"n^2 − 2", V:{ n:6 }, sk:"", wh:["There are n groups, and 2 comes off each of them", ["n × n is 2n", "n × n is n². 2n is n + n."], ["You can’t take 2 off when you don’t know n", "You can write it: n groups with 2 off each is 2n off."]] }
    ] };
  /* two parts that share a side, read both ways. sh: what they share · j:1 joined into one, 0 cut into two */
  const SR = [
    { l:"5x + 2x", r:"7x", V:{ x:9 }, sh:"x", H:"x", W:[5, 2], j:1 }, { l:"4(x + 3)", r:"4x + 12", V:{ x:6 }, sh:"4", H:"4", W:["x", 3], j:0 }, { l:"6x + 18", r:"6(x + 3)", V:{ x:5 }, sh:"6", H:"6", W:["x", 3], j:1 }, { l:"8n + n", r:"9n", V:{ n:7 }, sh:"n", H:"n", W:[8, 1], j:1 },
    { l:"5(a + 2)", r:"5a + 10", V:{ a:7 }, sh:"5", H:"5", W:["a", 2], j:0 }, { l:"4k + 20", r:"4(k + 5)", V:{ k:6 }, sh:"4", H:"4", W:["k", 5], j:1 }, { l:"ab + 3a", r:"a(b + 3)", V:{ a:4, b:6 }, sh:"a", H:"a", W:["b", 3], j:1 }, { l:"x(x + 4)", r:"x^2 + 4x", V:{ x:5 }, sh:"x", H:"x", W:["x", 4], j:0 }
  ];
  const T10 = 10, sgA = a => a < 0 ? `− ${-a}` : `+ ${a}`, br1 = (m, l, a, c) => `${m === 1 ? "" : m}(${c > 1 ? c : ""}${l} ${sgA(a)})`;
  function mk1(l){
    const L = pick(LT1);
    if(l === "sweet"){ const [m, a] = until(() => [rnd(2, 5), rnd(2, 6)], z => z[0] !== z[1], [3, 4]); return { k:"gs", m, a, T:T10, L }; }
    if(l === "mild"){ const [m, a] = until(() => [rnd(2, 5), rnd(2, 6)], z => z[0] !== z[1] && z[0] * z[1] !== z[0] + z[1], [4, 5]); return { k:"gm", e:br1(m, L, a), V:{ [L]:rnd(3, 6) } }; }
    if(l === "med"){ const m = rnd(2, 4); if(Math.random() < .3){ const [x, y] = pick(LP), n = rnd(2, 5), c = rnd(1, 2); return { k:"gw", e:`${m}(${c > 1 ? c : ""}${x} + ${y} + ${n === m ? n + 1 : n})`, V:{ [x]:4, [y]:3 } }; } const a = until(() => rnd(1, 6), z => z !== m, 5), c = rnd(2, 3); return { k:"gw", e:br1(m, L, a, c), V:{ [L]:4 } }; }
    return { k:"ws", b:"a", i:rnd(0, WM.a.length - 1) };
  }
  const mkNg = () => ({ k:"ng", m:rnd(2, 3), a:until(() => rnd(1, 5), z => z !== 2, 3), L:pick(LT1), n:pick([4, 5, 6]) });
  function mk2(l, set){
    const L = pick(LT1); if((l === "med" || l === "spicy") && set.neg && Math.random() < .5) return mkNg();
    if(l === "sweet"){ const T = pick([10, 20, 20, 30]), a = T === 30 ? rnd(2, 3) : rnd(1, 3), m = until(() => rnd(2, 5), z => z !== a, 3); return { k:"ds", m, a, T, L }; }
    if(l === "mild"){ const [m, a] = until(() => [rnd(2, 5), rnd(2, 5)], z => z[0] !== z[1], [4, 3]); return { k:"gm", e:br1(m, L, -a), V:{ [L]:Math.min(12, 2 * a + rnd(1, 3)) } }; }
    if(l === "med"){ const o = Math.random(); if(o < .5) return { k:"lo", e:`${L}(${L} + ${rnd(3, 6)})`, V:{ [L]:pick([4, 5]) } }; if(o < .75) return { k:"lo", e:`${L}(${L} − ${rnd(1, 3)})`, V:{ [L]:pick([6, 7]) } }; const [x, y] = pick(LP); return { k:"lo", e:`${x}(${y} + ${pick([2, 3, 5])})`, V:{ [x]:4, [y]:6 } }; }
    return { k:"ws", b:"b", i:rnd(0, WM.b.length - 1) };
  }
  function mk3(l){
    const L = pick(LT1);
    if(l === "sweet"){ const m = rnd(2, 3), a = until(() => rnd(1, 4), z => z !== m, 1), c = rnd(2, m === 3 ? 3 : 4); return { k:"ec", e:`${br1(m, L, a)} + ${c}${L}`, V:{ [L]:5 } }; }
    if(l === "mild"){ if(Math.random() < .5){ const m = rnd(2, 3), a = until(() => rnd(1, 4), z => z !== m, 1), c = rnd(2, 3), d = rnd(1, 5); return { k:"em", e:`${br1(m, L, a)} + ${c}${L} + ${d}`, V:{ [L]:pick([2, 4]) } }; } const m = rnd(4, 6), a = rnd(1, 3), c = rnd(2, m - 2); return { k:"em", e:`${br1(m, L, a)} − ${c}${L}`, V:{ [L]:pick([3, 5]) } }; }
    if(l === "med"){ const m = rnd(2, 4), ng = Math.random() < .3, a = until(() => rnd(1, 4), z => z !== m, 1), d = ng ? m * a + rnd(1, 4) : rnd(2, 8); return { k:"eo", d, m, a:ng ? -a : a, L, n:ng ? 2 * a + rnd(2, 3) : pick([4, 5]) }; }
    const p = rnd(2, 4), r = rnd(2, p === 4 ? 3 : 4), a = rnd(2, 4), o = Math.random(), b = o < .3 ? a : o < .55 ? -rnd(1, 2) : until(() => rnd(1, 5), z => z !== a, 1); return { k:"e2", p, a, r, b:b < 0 && p * a + r * b < 1 ? 1 : b, L, n:5 };
  }
  function mk4(l){
    const L = pick(LT1);
    if(l === "sweet"){ const p = rnd(5, 8), q = 10 - p, v = until(() => rnd(6, 9), z => z !== p && z !== q, 9); const s = rnd(3, 5); return { k:"tw", p, q, v, L, s, a:until(() => rnd(2, 5), z => z !== s, 2) }; }
    if(l === "mild") return { k:"sr", z:jcp(pick(SR)) };
    if(l === "med"){ const a = rnd(2, 4), m = until(() => rnd(3, 6), z => z !== a, 6); return { k:"qk", m, a, L, x:100 - a, y:pick([100, 20]) }; }
    const a = rnd(2, 5); return { k:"mq", m:until(() => rnd(3, 8), z => z !== a, 7), a, L };
  }
  const LEVS = ["sweet", "mild", "med", "spicy"];
  function makeQ(tab, set){ const l = set.lev === "mix" ? pick(LEVS) : set.lev, q = [mk1, mk2, mk3, mk4][tab - 1](l, set); q.tab = tab; q.l = l; return q; }
  const FIRST = {
    1:{ sweet:{ k:"gs", m:3, a:4, T:10, L:"x" }, mild:{ k:"gm", e:"4(x + 5)", V:{ x:3 } }, med:{ k:"gw", e:"3(2x + 5)", V:{ x:4 } }, spicy:{ k:"ws", b:"a", i:0 } },
    2:{ sweet:{ k:"ds", m:3, a:2, T:20, L:"x" }, mild:{ k:"gm", e:"4(x − 3)", V:{ x:7 } }, med:{ k:"lo", e:"x(x + 5)", V:{ x:4 } }, spicy:{ k:"ws", b:"b", i:1 } },
    3:{ sweet:{ k:"ec", e:"2(x + 3) + 4x", V:{ x:5 } }, mild:{ k:"em", e:"3(x + 2) + 2x + 5", V:{ x:4 } }, med:{ k:"eo", d:8, m:2, a:3, L:"x", n:4 }, spicy:{ k:"e2", p:2, a:3, r:3, b:1, L:"x", n:5 } },
    4:{ sweet:{ k:"tw", p:7, q:3, v:8, L:"x", s:3, a:4 }, mild:{ k:"sr", z:jcp(SR[0]) }, med:{ k:"qk", m:3, a:4, L:"x", x:96, y:100 }, spicy:{ k:"mq", m:5, a:3, L:"x" } } };
  const DEFQ = {}; TABS.forEach(t => { DEFQ[t] = () => { const l = S.set.lev === "mix" ? "sweet" : S.set.lev; return Object.assign(jcp(FIRST[t][l]), { tab:t, l }); }; });
  const qSig = q => JSON.stringify(Object.assign({}, q, { l:0, own:0 })), okQ = () => ({ ok:true });
  const outcomeOf = () => ["MA4-ALG-C-01", "Generalises number properties to operate with algebraic expressions including expansion and factorisation"];
  /* the expression that a question is about */
  const exQ = q => ({ gs:() => br1(q.m, q.L, q.a), ds:() => br1(q.m, q.L, -q.a), ng:() => `−${br1(q.m, q.L, q.a)}`, eo:() => q.af ? `${br1(q.m, q.L, q.a)} + ${q.d}` : `${q.d} + ${br1(q.m, q.L, q.a)}`, e2:() => `${br1(q.p, q.L, q.a)} + ${br1(q.r, q.L, q.b)}`, ws:() => WM[q.b][q.i].E, qk:() => br1(q.m, q.L, q.a), mq:() => br1(q.m, q.L, q.a), tw:() => `${q.p}${q.L} + ${q.q}${q.L}`, sr:() => q.z.l })[q.k] || (() => q.e);
  /* an expression as rows of bars. Brackets with a number outside are that many rows; what is left over goes in rows of its own underneath */
  function rowG(e){
    const B = readB(e), K = [], kOf = t => { const k = tmK(t); if(!K.includes(k)) K.push(k); return K.indexOf(k); }, P = [], code = [], S1 = []; let r = 0, r9 = -1; B.filter(z => z.P).forEach(z => z.P.forEach(kOf)); B.forEach(z => z.t && kOf(z.t));
    const put = (row, t, n) => { const l = Object.keys(t.v)[0]; for(let i = 0; i < (l ? n : 1); i++){ P.push(Object.assign({ r:row, c:kOf(t) }, l ? { l } : { n:Math.abs(t.p) }, t.p < 0 ? { neg:1 } : {})); code.push("x"); } };
    B.forEach((z, bi) => {
      if(z.P){ const m = Math.abs(z.o.p), r0 = r; for(let i = 0; i < m; i++){ z.P.forEach(t => put(r, t, Math.abs(t.p))); r++; } S1.push({ r0, r1:r - 1, m, e:poS(z.P), b:1 }); r9 = -1; return; }
      const l = Object.keys(z.t.v)[0], n = Math.abs(z.t.p); if(l && z.sg < 0){ let left = n; for(let i = P.length - 1; i >= 0 && left; i--) if(P[i].l === l && code[i] === "x"){ code[i] = "g"; left--; } return; }
      if(l){ if(r9 < 0) r9 = r; const r0 = r; for(let i = 0; i < n; i++) put(r++, tmN(1, 1, z.t.v), 1); S1.push({ r0, r1:r - 1, e:tmS(z.t) }); } else { const row = r9 >= 0 ? r9 : r++; put(row, z.t, 1); if(r9 >= 0) S1[S1.length - 1].e += ` + ${tmS(z.t)}`; else S1.push({ r0:row, r1:row, e:tmS(z.t) }); } });
    const C = K.map(() => []); exB(B).forEach(t => C[K.indexOf(tmK(t))].push(t)); return { B, P, k:code.join(""), S:S1, nR:r, C:C.map(z => colT(z)[0] || tmN(0, 1)), neg:K.map((_, i) => P.filter(p => p.c === i).every(p => p.neg)) };
  }
  function derive(q){
    LET2.clear(); const R = {}, e = exQ(q)(); R.e = e; const Z = letA(e); if(q.k === "sr") letA(q.z.r, Z); R.L = Z[0]; Z.slice(1).forEach(l => LET2.add(l));
    if(q.k !== "tw" && q.k !== "sr"){ R.B = readB(e); R.T = exB(R.B); R.J = colT(R.T); R.x = poS(R.T); R.o = poS(R.J); if(q.k !== "lo" && !(q.k === "ws" && /^[a-z]\(/.test(e))) R.G = rowG(e); } R.l2 = [...LET2]; return R;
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

  /* ---------------- pictures of one expression ---------------- */
  const pS = (e, L) => stA(putA(e, L)), grp = (m, e) => `${m} groups of ${e}`, vL = (e, L) => N(vA(e, L));
  /* G: the rows, L: what the letters are worth, W: the longest words at the left */
  function rwQ(G, L, o){ return Object.assign({ m:"rw", P:G.P, k:G.k, L, cbR:1, tx:[""] }, o || {}); }
  const cbT = (G, L, o) => G.C.map((t, i) => { const s = G.neg[i] ? tmS(tmN(-t.p, t.q, t.v)) : tmS(t), a = Object.keys(t.v).length && L ? N(vA(s, L)) : s; return [i, G.neg[i] ? `${MINUS} ${a}` : a, G.neg[i] ? "r" : o || ""]; });
  /* what is taken off comes off the end of a bar, so the whole bar is marked along the top */
  const ctD = (G, L, o) => G.neg.some(z => z) && !o.ga && !o.cl && !o.ct ? { ct:G.C.flatMap((t, i) => G.neg[i] ? [] : (z => { const n = G.P.filter(p => p.c === i && p.r === z.r).length; return [[i, z.l ? o.num ? N(n * L[z.l]) : `${n > 1 ? n : ""}${z.l}` : N(z.n), ""]]; })(G.P.find(p => p.c === i))) } : {};
  /* what a slip leaves out: the words that go with it are in WM */
  const skK = (G, sk) => { if(!sk) return G.k; const seen = {}; return G.P.map((p, i) => { const num = !p.l, hit = sk === "n1" ? num && p.r > 0 : sk === "x1" ? !num && p.r > 0 : false; return hit ? "m" : G.k[i]; }).join(""); };
  /* the same bars, pushed together: what each side is, and what each part holds */
  const ctT = (P, L) => P.map((t, i) => [i, tmS(tmN(Math.abs(t.p), t.q, t.v)), t.p < 0 ? "r" : ""]);
  const arT = T => T.map(t => (t.p < 0 ? MINUS : "") + tmS(t, 1));
  /* a rectangle for a letter outside: H high, one piece for each term inside */
  function rcQ(e, L, o){ const B = readB(e)[0], H = tmS(B.o); return Object.assign({ m:"rw", P:B.P.map((t, i) => { const l = Object.keys(t.v)[0]; return Object.assign({ r:0, c:i }, l ? { l } : { n:Math.abs(t.p) }, t.p < 0 ? { neg:1 } : {}); }), k:"x".repeat(B.P.length), H, L, hl:H, ct:ctT(B.P), ctR:1, cbR:1, tx:[""] }, o || {}); }
  /* the letter in a sentence, written as maths */
  const mL = (s, l) => String(s).replace(new RegExp(`(^|[^A-Za-z])(\\d*)${l}(²)?(?![A-Za-z])`, "g"), (_, a, b, c) => a + AX(b + l + (c ? "^2" : "")));
  const aB = m => m === 2 ? "both" : `all ${m}`, tB = m => m === 2 ? "twice" : `${m} times`;
  const anL = l => `${/[aefhilmnorsx]/.test(l) ? "an" : "a"} ${LX(l)}`, okT = (e, x, L) => [`${e} = ${pS(e, L)} = ${vL(e, L)}`, `${x} = ${pS(x, L)} = ${vL(x, L)}`];
  const jnT = (e, x) => [[`${e} = ${x}`, "g"]];
  /* the letter as long as it was left, but long enough to write on */
  const wasL = (L, l, lo) => { const z = S.fd && S.fd.key === qKey && S.fd.sl && S.fd.sl.L; return Object.assign({}, z || L, { [l]:Math.max(lo || 5, (z || L)[l]) }); };
  /* the rows pushed together, at the end */
  function closeUp(add, G, L, e, x, m, o){
    const P = G.B[0].P, sd = poS(P), lw = P.every(t => t.p > 0), ar = arT(exB(G.B)), f0_ = P[0], w1 = tmS(tmN(f0_.p + Math.abs(P[1] ? P[1].p : 0), 1, f0_.v)), z = { gate:"cl" };
    add("cl", "Push the rows together", "Close the gaps between the rows.", { dur:700, ask:ms(1400, askD("The bars make a rectangle. How long are its sides?", [Y(`${m} and ${AX(sd)}`, `so its area is ${AX(e)}, and its parts add to ${AX(x)}.`), [`${m} and ${AX(w1)}`, lw ? `The parts are end to end, so the long side is ${AX(sd)}.` : `The long side is ${AX(tmS(f0_))} with ${N(Math.abs(P[1].p))} taken off.`], [ltw(ar.map(a => AX(a.replace(/^−/, "")))), `Those are how much is in each part, not how long the sides are.`]])), stV:v => v === "a" ? o.F({ cl:1, hl:String(m), ct:ctT(P), ar }) : o.F({ cl:1 }), fin:() => o.F({ cl:1, hl:String(m), ct:ctT(P), ar }), w:[SENT(`A rectangle ${m} high and ${AX(sd)} long holds ${AX(x)}.`, z)] });
  }
  /* slide the letter: both ways of counting come to the same */
  function slideX(add, q, R, L, F, o){
    const l = R.L, e = o.e || R.e, x = o.x || R.x, bw = o.rc ? "rectangle" : "bars", X = LX(l), W0 = isV(l, L[l]), v = vL(e, L), more = L[l] === o.hi ? L[l] - 2 : Math.min(o.hi, L[l] + 2), end = Object.assign({}, L, { [l]:more === L[l] ? o.lo : more });
    add("sl", "Try other numbers", `Slide ${X}. The ${bw} ${o.rc ? "changes" : "change"}, and so do both answers.`, Object.assign({ dur:400, back:o.back, ask:ms(900, askD("What do you find?", [Y("The two answers are always the same", o.rc ? "it is the same rectangle: its sides, and then its parts." : "they are the same bars, counted two ways."), [`They match only when ${W0}`, "Slide it to another number, and look again."], [`The answer is always ${v}`, `It was at the start. It changes when ${X} does, but the two still match.`]])) }, slideD("sl", (Z, y) => F({ tx:okT(e, x, Z), sl:{ lo:o.lo, hi:o.hi, only:l }, tr:y.tr, hand:y.hand }, Z), { L, end, add:[end] })));
  }

  /* ---------------- tab 1 and 2, Sweet: numbers, and then a letter in place of one of them ---------------- */
  function stepsGs(add, q, R, set){
    const { m, a, T, L:l } = q, df = q.k === "ds", s = df ? "−" : "+", X = LX(l), G = R.G, L = { [l]:T }, w = df ? T - a : T + a, tot = m * w, F = (o, L1) => rwQ(G, L1 || L, Object.assign({ ctR:1, wl:`${m} groups of ${l} + ${a}`, M:{ [l]:Math.max(12, T) } }, ctD(G, L1 || L, o || {}), o || {})), e = R.e, x = R.x, inn = `${l} ${s} ${a}`, gp = [[0, m - 1, `${m} groups of \`${inn}\``]], n1 = `${m} × ${w} = ${m * T} ${s} ${m * a} = ${tot}`, N1 = o => F(Object.assign({ num:1 }, o || {}));
    add("hm", "Start with numbers", df ? `${m} rows of ${w}. Each row is ${T}, with ${a} taken off.` : `${m} rows of ${w}. Each row is ${T} and ${a}.`, { dur:700, st0:N1({ lb:[[0, m - 1, `${m} groups of ${w}`]] }), ask:ms(1100, askD(`How can you work out ${m} × ${w} from these rows?`, [Y(`${m * T} ${s} ${m * a}`, `${m} groups of ${T} is ${m * T}, and ${m} groups of ${a} is ${m * a}, so it is ${m * T} ${s} ${m * a} = ${tot}.`), [`${m * T} ${s} ${a}`, df ? `${a} is taken off every row, and there are ${m} rows.` : `There is a ${a} in every row, and there are ${m} rows.`], [df ? `${m * T} + ${m * a}` : `${T} + ${m * a}`, df ? `The rows are shorter than ${T}, so the answer is less than ${m * T}.` : `There is a ${T} in every row, and there are ${m} rows.`]])), stV:z => z === "a" ? N1({ ga:1, cb:cbT(G, L), tx:[n1] }) : N1({ lb:[[0, m - 1, `${m} groups of ${w}`]] }), fin:() => N1({ ga:1, cb:cbT(G, L), tx:[n1] }), w:[LINE(`${m} × ${w} = ${m} × ${T} ${s} ${m} × ${a} = ${tot}`, { gate:"hm" })] });
    add("sw", `Let the ${T} be any number`, `Put ${X} where the ${T} was. Each row is now ${AX(inn)}.`, { dur:900, st0:F(), ask:askD(`How do you write ${m} groups of ${AX(inn)}?`, [Y(AX(e), `the brackets hold ${AX(inn)} together as one group, and there are ${m} of them.`), [AX(`${m}${l} ${s} ${a}`), df ? `That is ${m} groups of ${X}, with ${a} taken off only once.` : `That is ${m} groups of ${X}, and only one ${a}.`], [AX(`${l} ${s} ${m * a}`), `That has only one ${X}. There is ${anL(l)} in every row.`]]), stV:z => F(z === "a" ? { lb:gp } : {}), fin:() => F({ lb:gp }), w:[LINE(`${grp(m, AX(inn))} = ${AX(e)}`, { gate:"sw" })] });
    add("dn", "Count down the columns", "The same bars. This time, one column at a time.", { ask:ms(1200, askD(df ? `${grp(m, AX(inn))}. What do the columns hold?` : `${grp(m, AX(inn))}. What do the two columns hold?`, [Y(AX(x), df ? `${m} groups of ${X}, and ${m} groups of ${a} taken off.` : `${m} groups of ${X}, and ${m} groups of ${a}.`), [AX(`${m}${l} ${s} ${a}`), df ? `${a} comes off every row, so count ${aB(m)} of them.` : `There is a ${a} in every row, so count ${aB(m)} of them.`], [AX(df ? `${m}${l} + ${m * a}` : `${m}${l} + ${m + a}`), df ? `The ${a}s are taken off, not added.` : `${m} + ${a} is ${m + a}, but these are ${m} groups of ${a}.`]])), stV:z => z === "a" ? F({ ga:1, cb:cbT(G), tx:jnT(e, x) }) : z === "b" && !df ? F({ k:skK(G, "n1") }) : F({ lb:gp }), fin:() => F({ ga:1, cb:cbT(G), tx:jnT(e, x) }), w:[LINE(EQA(e, x), { gate:"dn", ans:true })] });
    if(set.tem) add("tm", "What would you say?", "A student has another answer.", { dur:600, st0:df ? F({ lb:gp }) : F({ k:skK(G, "n1"), lb:gp }), ask:askD(`A student writes ${AX(`${e} = ${m}${l} ${s} ${a}`)}. What would you say?`, [Y(df ? `You took ${a} off one row only. It comes off ${aB(m)}` : `Only one of your rows has its ${a}. The others are missing`, `it should be ${AX(x)}.`), ["That is right", `Try ${X} = ${T}: ${tot} and ${m * T + (df ? -a : a)} aren’t the same.`], [`It should be ${AX(`${m}${l} ${s} ${m + a}`)}`, `There are ${m} groups of ${a}, and that is ${m * a}.`]]) });
    slideX(add, q, R, { [l]:Math.min(T, 12) }, F, { lo:df ? a : 0, hi:12 });
    if(df) add("tr", "Use it", "It is a quick way to multiply by a number that is just under 100.", { dur:500, st0:F({ ga:1, cb:cbT(G), tx:jnT(e, x) }, { [l]:12 }), ask:askD(`What is the quick way to work out ${m} × ${100 - a}?`, [Y(`${m * 100} − ${m * a} = ${m * 100 - m * a}`, `${m} groups of 100, with ${m} groups of ${a} taken off.`), [`${m * 100} − ${a} = ${m * 100 - a}`, `${a} comes off each of the ${m} groups.`], [`${m * 100} + ${m * a} = ${m * 100 + m * a}`, `${100 - a} is less than 100, so the answer is less than ${m * 100}.`]]), w:[LINE(`${m} × ${100 - a} = ${m * 100} − ${m * a} = ${m * 100 - m * a}`, { gate:"tr" })] });
    else if(set.what) add("wy", "Will it always work?", `You tried some numbers for ${X}, but not every number.`, { ask:askD(`How do you know that ${AX(e)} is always ${AX(x)}?`, [Y(`Every row has one ${X} and one ${a}, so ${m} rows have ${m} of each`, `and that doesn’t depend on what ${X} is.`), ["It worked for every number that you tried", "You could never try them all. The rows show why it has to work."], [`Because ${m} and ${a} are small numbers`, "Any two numbers would do. Each row would still have one of each."]]) });
    closeUp(add, G, { [l]:Math.min(T, 12) }, e, x, m, { F:o => F(o, wasL({ [l]:12 }, l)) });
    live(add, df ? "Choose how many groups, and what is taken off." : "Choose how many groups, and what is in each one.");
  }

  /* ---------------- tab 1 and 2, Mild: which one is the same? Then test it ---------------- */
  function stepsGm(add, q, R, set){
    const e = R.e, x = R.x, G = R.G, B = R.B[0], m = B.o.p, l = R.L, X = LX(l), L = q.V, n = L[l], a = Math.abs(B.P[1].p), df = B.P[1].p < 0, s = df ? "−" : "+", inn = poS(B.P), F = (o, L1) => rwQ(G, L1 || L, Object.assign({ ctR:1, wl:`${m} groups of ${l} + ${a}`, M:{ [l]:Math.max(12, n) } }, ctD(G, L1 || L, o || {}), o || {})), gp = [[0, m - 1, `${m} groups of \`${inn}\``]], one = G.P.map(p => p.r ? "." : "x").join(""), W = { a:AX(x), b:AX(`${m}${l} ${s} ${a}`), c:AX(df ? `${m}${l} + ${m * a}` : `${m}${l} + ${m + a}`) }, wv = [m * n + (df ? -a : a), df ? m * n + m * a : m * n + m + a], v = vA(e, L), iV = vA(inn, L), W0 = isV(l, n), gn = [[0, m - 1, `${m} groups of ${vL(inn, L)}`]];
    callS(add, "gs", "This is one of the groups. There are more to come.", F({ k:one, lb:[[0, 0, `\`${inn}\``]] }), `Which one is the same as ${AX(e)}?`, shufBy(q, ["a", "b", "c"].map(k => [k, W[k]]), "gs"), "a");
    add("nu", "Test it with a number", `${up1(W0)}, so work out what is in the brackets first.`, { dur:600, st0:F({ num:1, k:one }), ask:ms(900, askD(`${W0}. What is ${AX(e)} worth?`, [Y(N(v), `${n} ${s} ${a} is ${vL(inn, L)}, and ${m} groups of ${vL(inn, L)} is ${N(v)}.`), [N(wv[0]), `That is ${m} × ${n} ${s} ${a}. The brackets come first.`], m + iV === v ? [N(v + iV), `That is ${m + 1} groups of ${iV}. There are ${m}.`] : [N(m + iV), `That is ${m} + ${iV}. There are ${m} groups, so multiply.`]])), stV:z => z === "a" ? F({ num:1, lb:gn }) : F({ num:1, k:one }), fin:() => F({ num:1, lb:gn }), w:[LINE(`${WN(L)} ${wkC(e, L)}`, { gate:"nu" })] });
    add("wh", "Which one matches?", `${up1(W0)} again. The right one has to be worth ${N(v)} too.`, { back:calledBack("gs", W, "a"), ask:ms(1200, askD(`Which one is worth ${N(v)} as well?`, [Y(W.a, `${wkC(x, L)}.`), [W.b, `${wkC(plain(axT(`${m}${l} ${s} ${a}`)), L)}. ${df ? `The ${a} was taken off only once.` : `Only one of the ${a}s has been counted.`}`], [W.c, `${wkC(df ? `${m}${l} + ${m * a}` : `${m}${l} + ${m + a}`, L)}. ${df ? "The part that is taken off has been added." : `There are ${m} groups of ${a}, not ${m} + ${a}.`}`]])), stV:z => z === "a" ? F({ ga:1, cb:cbT(G), tx:jnT(e, x) }) : z === "b" && !df ? F({ k:skK(G, "n1"), lb:gp }) : F({ lb:gp }), fin:() => F({ ga:1, cb:cbT(G), tx:jnT(e, x) }), w:[LINE(EQA(e, x), { gate:"wh", ans:true })] });
    if(set.tem) temS(add, `A student says, “${AX(e)} is ${W.b}, because the ${m} is next to the ${X}.” What would you say?`, [Y(`The brackets make ${AX(inn)} one group, and there are ${m} of those`, `so there are ${m} groups of ${a} as well.`), ["That is right", `Try ${X} = ${n}: ${N(v)} and ${N(wv[0])} aren’t the same.`], ["You can’t expand it until you know the number", `You can: ${AX(x)} is right for every number.`]]);
    add("wy", "One number isn’t every number", `It matched when ${W0}. Look at the rows to see why.`, { dur:600, st0:F({ lb:gp }), ask:ms(1200, askD(`Why will ${AX(e)} and ${AX(x)} match for every number?`, [Y(df ? `Every row is ${X} with ${a} taken off, and there are ${m} rows` : `Every row has one ${X} and one ${a}, and there are ${m} rows`, df ? `so there are ${m} groups of ${X}, with ${m} groups of ${a} taken off.` : `so there are ${m} groups of ${X} and ${m} groups of ${a}.`), [`Because it matched when ${W0}`, `One match could be luck. ${AX(`${l} + ${n}`)} and ${AX(`2${l}`)} match when ${W0}, and not for other numbers.`], ["Because both have the same letter in them", `So does ${W.b}, and that one doesn’t match.`]])), stV:z => z === "a" ? F({ ga:1, cb:cbT(G) }) : F({ lb:gp }), fin:() => F({ ga:1, cb:cbT(G) }) });
    if(set.what) slideX(add, q, R, L, F, { lo:df ? a : 0, hi:12 });
    closeUp(add, G, L, e, x, m, { F:o => F(o, wasL(L, l)) });
    live(add, df ? "Choose how many groups, and what is taken off." : "Choose how many groups, and what is in each one.");
  }

  /* ---------------- tab 1, Medium: say why first ---------------- */
  function stepsGw(add, q, R, set){
    const e = R.e, x = R.x, G = R.G, B = R.B[0], m = B.o.p, P = B.P, l = R.L, X = LX(l), L = q.V, inn = poS(P), T = R.T, nP = P.length, F = (o, L1) => rwQ(G, L1 || L, Object.assign({ ctR:1, wl:`${m} groups of ${plain(axT(inn))}` }, ctD(G, L1 || L, o || {}), o || {})), one = G.P.map(p => p.r ? "." : "x").join(""), gp = [[0, m - 1, `${m} groups of \`${inn}\``]], f = P[0], last = P[nP - 1], lw = tmS(tmN(Math.abs(last.p), 1, last.v)), W0 = when(L), v = vA(e, L), sl1 = T.map((t, i) => i ? P[i] : t), sl2 = T.map((t, i) => { const a = P[i]; return tmN(a.p < 0 ? a.p - m : a.p + m, 1, a.v); }), s1 = poS(sl1), s2 = poS(sl2), v1 = vA(s1, L), cF = tmS(f), oth = P.slice(1).map(t => AX(tmS(tmN(Math.abs(t.p), 1, t.v))));
    add("wy", "Before you expand", `This is one group of ${AX(inn)}.`, { dur:700, st0:F({ k:one, lb:[[0, 0, `\`${inn}\``]] }), ask:ms(900, askD(`What does the ${m} in ${AX(e)} multiply?`, [Y("Everything inside the brackets", `each of the ${m} groups has all of it in.`), [`Only ${AX(cF)}`, `Then only one of the groups would have ${ltw(oth)} in it.`], [`Only the last term, ${AX(lw)}`, `Then only one of the groups would have ${AX(cF)} in it.`]])), stV:z => F(z === "a" ? { lb:gp } : { k:one, lb:[[0, 0, `\`${inn}\``]] }), fin:() => F({ lb:gp }) });
    add("ct", `Count the ${axT(l)}’s`, `There are ${m} groups, and each one has ${AX(cF)} in it.`, { ask:askD(`How many ${X}’s are there altogether?`, f.p > 1 ? [Y(N(m * f.p), `${m} groups of ${f.p}, so that part is ${AX(tmS(T[0]))}.`), [N(m + f.p) === N(m * f.p) ? N(m * f.p + 1) : N(m + f.p), N(m + f.p) === N(m * f.p) ? "Count along the rows again." : `That is ${m} + ${f.p}. There are ${m} groups of ${f.p}.`], [N(f.p), `That is one group. There are ${m} of them.`]] : [Y(N(m), `one in each group, so that part is ${AX(tmS(T[0]))}.`), ["1", `That is one group. There are ${m} of them.`], [N(m + 1), "Count one for each row."]]), stV:z => F({ lb:gp, k:z === "a" ? G.P.map(p => p.l === l ? "o" : "x").join("") : G.k }), fin:() => F({ lb:gp, k:G.P.map(p => p.l === l ? "o" : "x").join("") }) });
    add("ex", "Expand it", "Multiply every term inside the brackets.", { ask:ms(1300, askD(`So what is ${AX(e)} without the brackets?`, [Y(AX(x), `${T.map((t, i) => `${m} × ${AX(tmS(tmN(Math.abs(P[i].p), 1, P[i].v)))} = ${AX(tmS(tmN(Math.abs(t.p), 1, t.v)))}`).reduce((A, c, i, Z) => A + (i ? i === Z.length - 1 ? " and " : ", " : "") + c, "")}.`), [AX(s1), `Only the first term was multiplied. The ${m} groups have ${ltw(oth)} in them too.`], [AX(s2), `The ${m} was added to each part. There are ${m} groups, so multiply.`]])), stV:z => z === "a" ? F({ ga:1, cb:cbT(G), tx:jnT(e, x) }) : z === "b" ? F({ lb:gp, k:G.P.map(p => p.c && p.r ? "m" : "x").join("") }) : F({ lb:gp }), fin:() => F({ ga:1, cb:cbT(G), tx:jnT(e, x) }), w:[LINE(EQA(e, x), { gate:"ex", ans:true })] });
    if(set.tem) temS(add, `A student writes ${EQA(e, s1)}. What would you say?`, [Y(`The ${m} has to multiply everything in the brackets`, `it should be ${AX(x)}.`), ["That is right", `When ${W0} they are ${N(v)} and ${N(v1)}.`], ["Work out the brackets first, and make them one term", `${AX(inn)} can’t be one term: the parts aren’t like terms.`]]);
    add("nu", "Check it with numbers", `${up1(W0)}.`, { dur:700, st0:F({ num:1, ga:1, cb:cbT(G, L) }), ask:askD(`${W0}. What should you get from both of them?`, [Y(N(v), `${wkC(e, L)}, and ${wkC(x, L)}.`), [N(v1), `That is ${wkC(s1, L)}, the slip. Work out the brackets first.`], [`Two different numbers`, "They are the same bars, so they have to be worth the same."]]), stV:z => F(z === "a" ? { num:1, ga:1, cb:cbT(G, L), tx:okT(e, x, L) } : { num:1, ga:1, cb:cbT(G, L) }), fin:() => F({ num:1, ga:1, cb:cbT(G, L), tx:okT(e, x, L) }), w:[LINE(`${WN(L)} ${wkC(e, L)}`, { gate:"nu" }), LINE(wkC(x, L), { gate:"nu" })] });
    if(set.what) add("bk", "Which one tells you more?", "Two ways to write the same thing.", { ask:askD(`Which one tells you how many groups there are, and how much is in each?`, [Y(AX(e), `${m} groups, with ${AX(inn)} in each one.`), [AX(x), "That one tells you how much there is of each kind."], ["Neither of them", `Look at ${AX(e)}: the ${m} outside, and what is in the brackets.`]]) });
    if(nP === 2) closeUp(add, G, L, e, x, m, { F:o => F(o) });
    live(add, "Choose how many groups, and what is in each one.");
  }

  /* ---------------- tab 1 and 2, Spicy: find the slip, and put it right ---------------- */
  function stepsWs(add, q, R, set){
    const z = WM[q.b][q.i], E = z.E, sd = z.sd, x = R.x, V = z.V, l = R.L, X = LX(l), W0 = when(V), v = vA(E, V), v2 = vA(sd, V), G = R.G, B = R.B[0], m = tmS(B.o), rect = !G, inn = poS(B.P), wl = rect ? "" : `${m} groups of ${inn}`, F = o => rect ? rcQ(E, V, o) : rwQ(G, V, Object.assign({ wl, ctR:1 }, ctD(G, V, o || {}), o || {})), gp = rect ? {} : { lb:[[0, G.nR - 1, `${m} groups of \`${inn}\``]] }, dn = rect ? { ar:arT(R.T), tx:jnT(E, x) } : { ga:1, cb:cbT(G), tx:jnT(E, x) }, bad = rect ? {} : Object.assign({}, gp, z.sk === "n1" || z.sk === "x1" ? { k:skK(G, z.sk) } : {}), iv = vL(inn, V);
    const w3 = [r6(v2 + 1), r6(v + v2), r6(v + 1)].find(a => !near(a, v) && !near(a, v2));
    add("ts", "Test it with a number", `Someone wrote ${AX(`${E} = ${sd}`)}.`, { dur:700, st0:F(Object.assign({ num:1 }, rect ? { hl:N(V[l]) } : { lb:[[0, G.nR - 1, `${m} groups of ${iv}`]] })), ask:askD(`${W0}. What is ${AX(E)} worth?`, [Y(N(v), `${wkC(E, V)}.`), [N(v2), `That is what ${AX(sd)} is worth. Work out the brackets first.`], [N(w3), `The brackets are ${iv}, and there are ${vL(m, V)} groups of them.`]]), w:[LINE(`${WN(V)} ${wkC(E, V)}`, { gate:"ts" })] });
    add("cl", "And the answer given?", `They wrote ${AX(sd)}.`, { ask:askD(`${W0} again. What is ${AX(sd)} worth?`, [Y(`${N(v2)}, so it isn’t the same`, `it should be ${N(v)}.`), [`${N(v)}, so it is the same`, `${wkC(sd, V)}.`], ["You can’t tell from one number", "One number that doesn’t match is enough to show that it is wrong."]]), w:[LINE(`${AX(E)} ≠ ${AX(sd)}`, { gate:"cl" })] });
    add("wh", "What went wrong?", "Find the step that isn’t right.", { dur:700, st0:F(bad), ask:askD(`What went wrong in ${EQA(E, sd)}?`, [Y(mL(z.wh[0], l), "that is the slip."), ...z.wh.slice(1).map(w => w.map(s => mL(s, l)))]) });
    const W = [poS(R.T.map((t, i) => i ? tmN(t.p < 0 ? t.p - 1 : t.p + 1, t.q, t.v) : t)), poS(R.T.map((t, i) => i ? tmN(-t.p, t.q, t.v) : t))].filter(s => s !== x && s !== sd && !near(vA(s, V), v));
    add("fx", "Put it right", `${AX(E)}.`, { dur:500, st0:F(gp), ask:ms(1300, askD(`So what is ${AX(E)}?`, [Y(AX(x), `when ${W0} it is ${N(v)}, as it should be.`), [AX(sd), "That is the answer that failed the test."], [AX(W[W.length - 1]), `When ${W0} it is ${vL(W[W.length - 1], V)}, not ${N(v)}.`]])), stV:y => F(y === "a" ? dn : gp), fin:() => F(dn), w:[LINE(EQA(E, x), { gate:"fx", ans:true })] });
    add("ti", "What would you tell them?", "Give them something that works every time.", { ask:askD("Which advice is the most useful?", [Y("Count what is in one group, then count every group", "then nothing in the brackets gets left out."), ["Always multiply the first thing after the bracket", "That is how the rest gets left out."], ["Join everything into one term at the end", "Only like terms can be joined."]]) });
    live(add, q.b === "a" ? "Choose how many groups, and what is in each one." : "Choose a number or a letter outside, and what is in the brackets.");
  }

  /* ---------------- tab 2, Medium: a letter outside, so a rectangle in place of rows ---------------- */
  function stepsLo(add, q, R, set){
    const e = R.e, x = R.x, B = R.B[0], P = B.P, H = tmS(B.o), l = H, X = LX(l), L = q.V, inn = poS(P), a = P[1], df = a.p < 0, aN = Math.abs(a.p), T = R.T, W0 = when(L), v = vA(e, L), F = (o, L1) => rcQ(e, L1 || L, o), sq = Object.keys(P[0].v)[0] === l, i1 = tmS(P[0]), vP = T.map(t => vA(tmS(tmN(Math.abs(t.p), 1, t.v)), L)), n = L[l], n2 = vA(i1, L), NM = o => F(Object.assign({ num:1, hl:N(n), ct:ctT(P).map((c, i) => [c[0], i ? c[1] : N(n2), c[2]]) }, o || {}));
    const w1 = sq ? `2${l} ${df ? "−" : "+"} ${aN}` : `${tmS(T[0])} ${df ? "−" : "+"} ${aN}`, w2 = sq ? `${l}^2 ${df ? "−" : "+"} ${aN}` : `${l} + ${i1} + ${aN}`;
    add("wy", "Before you draw it", `${AX(e)} is ${X} groups of ${AX(inn)}.`, { dur:700, st0:F({ hl:null, ct:null }), ask:ms(900, askD(`Why is this drawn as a rectangle, and not as rows to count?`, [Y(`${X} could be any number, so you don’t know how many rows to draw`, `so the side is ${X}, whatever it is.`), ["A letter can’t go in front of brackets", `It can. It says how many groups there are.`], [`There are 2 rows, one for each letter`, `${X} is how many groups there are, and it doesn’t have to be 2.`]])), stV:z => F(z === "a" ? {} : { hl:null, ct:null }), fin:() => F() });
    add("nu", "Numbers first", `${up1(W0)}. Look at the squares in each part.`, { dur:700, st0:NM(), ask:ms(900, askD(`The rectangle is ${N(n)} high. How many squares are in ${df ? "all of it, and in the part that is taken off" : "the two parts"}?`, [Y(`${vP[0]} and ${vP[1]}`, `${N(n)} × ${N(n2)} and ${N(n)} × ${aN}. Altogether, ${wkC(e, L)}.`), [`${vP[0]} and ${aN}`, `The second part is ${N(n)} high as well, so it is ${N(n)} × ${aN}.`], [`${N(n + n2)} and ${vP[1]}`, `${N(n + n2)} is ${N(n)} + ${N(n2)}. ${df ? "All of it" : "The first part"} is ${N(n)} rows of ${N(n2)}.`]])), stV:z => z === "a" ? NM({ ar:vP.map((c, i) => (T[i].p < 0 ? MINUS : "") + N(c)), tx:[`${N(n)} × ${vL(inn, L)} = ${vP[0]} ${df ? "−" : "+"} ${vP[1]} = ${N(v)}`] }) : NM(), fin:() => NM({ ar:vP.map((c, i) => (T[i].p < 0 ? MINUS : "") + N(c)), tx:[`${N(n)} × ${vL(inn, L)} = ${vP[0]} ${df ? "−" : "+"} ${vP[1]} = ${N(v)}`] }), w:[LINE(`${WN(L)} ${N(n)} × ${vL(inn, L)} = ${vP[0]} ${df ? "−" : "+"} ${vP[1]} = ${N(v)}`, { gate:"nu" })] });
    add("ex", "Now with letters", `Both parts are ${X} high.`, { dur:700, st0:F(), ask:ms(900, askD(`So what is ${AX(e)} without the brackets?`, [Y(AX(x), `${X} × ${AX(i1)} is ${AX(tmS(T[0]))}, and ${X} × ${aN} is ${AX(tmS(tmN(Math.abs(T[1].p), 1, T[1].v)))}.`), [AX(w1), sq ? `${X} × ${X} is ${AX(`${l}^2`)}, not ${AX(`2${l}`)}. And the ${aN} has to be multiplied as well.` : `The ${aN} has to be multiplied by ${X} as well.`], [AX(w2), sq ? `The second part is ${X} high as well, so it is ${AX(tmS(tmN(Math.abs(T[1].p), 1, T[1].v)))}.` : `There are ${X} groups, so multiply. Don’t add.`]])), stV:z => F(z === "a" ? { ar:arT(T), tx:jnT(e, x) } : {}), fin:() => F({ ar:arT(T), tx:jnT(e, x) }), w:[LINE(EQA(e, x), { gate:"ex", ans:true })] });
    if(set.tem) temS(add, `A student writes ${AX(`${e} = ${w1}`)}. What would you say?`, [Y(`Try it with numbers. When ${W0}, they are ${N(v)} and ${vL(w1, L)}`, `it should be ${AX(x)}.`), ["That is right", `When ${W0} they are ${N(v)} and ${vL(w1, L)}.`], ["You can’t expand it, because there is a letter outside", "A letter stands for a number, so it multiplies in the same way."]]);
    const hi = sq ? 8 : 8, lo = df ? aN : 1; slideX(add, q, R, L, (o, Z) => F(Object.assign({ M:Object.assign({}, L, { [l]:hi }), ar:arT(T) }, o), Z), { lo, hi, rc:1 });
    if(sq) add("jn", "Can they be joined?", `${AX(x)} has two terms.`, { dur:500, st0:F({ ar:arT(T), tx:jnT(e, x) }), ask:askD(`Can ${AX(x)} be written as one term?`, [Y(`No, ${AX(`${l}^2`)} and ${AX(l)} aren’t like terms`, `one part is as long as ${X}, and the other is ${aN} long whatever ${X} is.`), [`Yes, ${AX(df ? `${aN}${l}` : `${aN + 1}${l}^2`)}`, `When ${W0} that is ${vL(df ? `${aN}${l}` : `${aN + 1}${l}^2`, L)}, not ${N(v)}.`], [`Yes, ${AX(`${aN}${l}^3`)}`, `When ${W0} that is ${vL(`${aN}${l}^3`, L)}, not ${N(v)}.`]]) });
    else add("jn", "Swap them", "Multiplying can be done in either order.", { dur:500, st0:F({ ar:arT(T), tx:jnT(e, x) }), ask:askD(`The second part is ${X} × ${aN}. How is that written?`, [Y(AX(tmS(tmN(aN, 1, { [l]:1 }))), "the number goes first."), [AX(`${l}^${aN}`), `That is ${X} multiplied by itself, not by ${aN}.`], [AX(`${l} + ${aN}`), `That adds them. The part is ${X} high and ${aN} long.`]]) });
    live(add, "Choose a number or a letter outside, and what is in the brackets.");
  }

  /* ---------------- tab 2: a minus outside, only when it is switched on ---------------- */
  function stepsNg(add, q, R, set){
    const { m, a, L:l, n } = q, X = LX(l), e = R.e, x = R.x, G = R.G, L = { [l]:n }, inn = `${l} + ${a}`, pe = `${m}(${inn})`, F = o => rwQ(G, L, Object.assign({ zr:1 }, o || {})), W0 = isV(l, n), cb = [[0, `−${m}${l}`], [1, `−${m * a}`]], v = vA(e, L);
    add("mn", "What could it mean?", `${AX(pe)} is ${m} groups of ${AX(inn)}.`, { dur:700, st0:F(), ask:askD(`What could ${AX(e)} mean?`, [Y(`The opposite of ${m} groups of ${AX(inn)}`, "just as −6 is the opposite of 6."), [`${m} groups of ${AX(inn)}, with ${m} taken off`, `That is ${AX(`${pe} − ${m}`)}.`], [`${m} groups of ${AX(`−${l} + ${a}`)}`, `The minus is for the whole group, not only the ${X}.`]]) });
    add("fl", "Turn it over", "The opposite is the same distance from 0, on the other side.", { ask:ms(1700, askD(`Every row turns over to the other side of 0. What does each row become?`, [Y(`${AX(`−${l}`)} and −${a}`, "every bar in the row turns over."), [`${AX(`−${l}`)} and ${a}`, `The whole row turns over, so the ${a} does too.`], [`${X} and −${a}`, `The whole row turns over, so the ${X} does too.`]])), stV:z => F(z === "a" ? { fl:1 } : {}), fin:() => F({ fl:1 }) });
    add("ex", "Count down the columns", "On the other side of 0 now.", { ask:ms(1100, askD(`So what is ${AX(e)}?`, [Y(AX(x), `${m} groups of ${AX(`−${l}`)}, and ${m} groups of −${a}.`), [AX(`−${m}${l} + ${m * a}`), `The ${a}s are on the negative side as well: ${m} groups of −${a} is −${m * a}.`], [AX(`−${m}${l} + ${a}`), `There is a −${a} in every row, and there are ${m} rows.`]])), stV:z => F(z === "a" ? { fl:1, ga:1, cb, tx:jnT(e, x) } : { fl:1 }), fin:() => F({ fl:1, ga:1, cb, tx:jnT(e, x) }), w:[LINE(EQA(e, x), { gate:"ex", ans:true })] });
    if(set.tem) temS(add, `A student writes ${AX(`${e} = −${m}${l} + ${m * a}`)}, “because there is a plus in the brackets”. What would you say?`, [Y(`−${m} multiplies the ${a} as well, and −${m} × ${a} is −${m * a}`, `it should be ${AX(x)}.`), ["That is right, the plus has to stay", `When ${W0} they are ${N(v)} and ${N(-m * n + m * a)}.`], [`It should be ${AX(`${m}${l} − ${m * a}`)}`, `The ${X}’s are on the negative side too.`]]);
    add("nu", "Check it with a number", `${up1(W0)}.`, { dur:600, st0:F({ fl:1, ga:1, num:1 }), ask:askD(`${W0}. What is ${AX(e)} worth?`, [Y(N(v), `−${m} × ${n + a} is ${N(v)}, and ${N(-m * n)} − ${m * a} is ${N(v)} too.`), [N(-v), `That is ${AX(pe)}. This one is its opposite.`], [N(-m * n + m * a), `That is −${m * n} + ${m * a}. The ${a}s are on the negative side as well.`]]), w:[LINE(`${WN(L)} −${m} × ${n + a} = ${N(v)}`, { gate:"nu" })] });
    add("dt", "And with a minus inside?", `${AX(`−${m}(${l} − ${a})`)}. What happens to the −${a}?`, { ask:askD(`What is ${AX(`−${m}(${l} − ${a})`)}?`, [Y(AX(`−${m}${l} + ${m * a}`), `the opposite of −${a} is ${a}, and there are ${m} of them.`), [AX(`−${m}${l} − ${m * a}`), `That is for ${AX(inn)}. −${m} × −${a} is ${m * a}.`], [AX(`${m}${l} − ${m * a}`), `That is ${AX(`${m}(${l} − ${a})`)}. This one is its opposite.`]]), w:[LINE(EQA(`−${m}(${l} − ${a})`, `−${m}${l} + ${m * a}`), { gate:"dt" })] });
    live(add, "Choose a number or a letter outside, and what is in the brackets.");
  }
  /* ---------------- tab 3: the rows again, with loose terms underneath ---------------- */
  const lbS = (G, L) => G.S.map(s => [s.r0, s.r1, s.b ? `${s.m} groups of ${L ? vL(s.e, L) : `\`${s.e}\``}` : L ? pS(s.e, L) : `\`${s.e}\``]), wlS = (G, L) => [...lbS(G), ...lbS(G, L)].map(z => z[2].replace(/`/g, "")).reduce((a, b) => b.length > a.length ? b : a, "");
  /* a long expression can break after its first brackets */
  const AXB = e => { const z = /^(.*?\)) ([+−]) (.*)$/.exec(e) || /^(\w+) ([+−]) (.*\).*)$/.exec(e); return z ? `<span class="nw0">${AX(z[1])} ${z[2]}</span> ${AX(z[3])}` : AX(e); };
  const ringL = (G, l) => G.P.map((p, i) => G.k[i] === "x" && (l ? p.l === l : !p.l && !p.neg) ? "o" : G.k[i]).join("");
  function stepsEc(add, q, R, set){
    const e = R.e, x = R.x, o = R.o, G = R.G, L = q.V, l = R.L, X = LX(l), n = L[l], b = R.B.find(z => z.P), m = b.o.p, a = b.P[1].p, c = R.B.find(z => z.t).t.p, F = (z, L1) => rwQ(G, L1 || L, Object.assign({ wl:wlS(G, L), M:{ [l]:12 } }, z || {})), v = vA(e, L), W0 = isV(l, n), bx = br1(m, l, a), e1 = poS([tmN(m, 1, { [l]:1 }), tmN(m * a, 1)]), n1 = R.B[0].P ? `${m} × ${n + a} + ${c} × ${n} = ${m * (n + a)} + ${c * n} = ${v}` : `${c} × ${n} + ${m} × ${n + a} = ${c * n} + ${m * (n + a)} = ${v}`, jw = m * c === m + c ? m + c + 1 : m * c;
    add("nu", "Start with numbers", `${up1(W0)}: ${m} groups of ${n + a}, and ${c} more groups of ${n}.`, { dur:700, st0:F({ num:1, lb:lbS(G, L) }), ask:askD(`${W0}. What is ${AXB(e)} worth?`, [Y(N(v), `${n1}.`), [N(m * n + a + c * n), `The ${a} is in ${aB(m)} rows, so there are ${m} of them.`], m * (n + a) + c + n === m * n + a + c * n ? [N(m * (n + a) + c), `The ${c} means ${c} groups of ${n}, not ${c} on its own.`] : [N(m * (n + a) + c + n), `The second part is ${c} groups of ${n}: ${c} × ${n}, not ${c} + ${n}.`]]), stV:z => F({ num:1, lb:lbS(G, L), ...(z === "a" ? { tx:[n1] } : {}) }), fin:() => F({ num:1, lb:lbS(G, L), tx:[n1] }), w:[LINE(`${WN(L)} ${n1}`, { gate:"nu" })] });
    add("ex", "Expand the brackets", `Now ${X} can be any number.`, { dur:700, st0:F({ lb:lbS(G) }), ask:askD(`First, the ${m} groups. What is ${AX(bx)}?`, [Y(AX(e1), `${m} groups of ${X}, and ${m} groups of ${a}.`), [AX(`${m}${l} + ${a}`), `There is a ${a} in ${aB(m)} groups.`], [AX(`${m}${l} + ${m + a}`), `${m} groups of ${a} is ${m * a}, not ${m + a}.`]]), stV:z => F({ lb:lbS(G), ...(z === "a" ? { tx:[x] } : {}) }), fin:() => F({ lb:lbS(G), tx:[x] }), w:[LINE(EQA(e, x), { gate:"ex" })] });
    add("co", `Now count the ${axT(l)}’s`, "All the way down the first column.", { ask:ms(1200, askD(`How many ${X}’s are there altogether?`, [Y(N(m + c), `${m} in the groups, and ${c} more.`), [N(jw), jw === m * c ? `That is ${m} × ${c}. Count them: there are ${m}, and then ${c} more.` : "Count down the column again."], [N(c), `Those are the ${c} on their own. The groups have ${X}’s in them too.`]])), stV:z => z === "a" ? F({ ga:1, k:ringL(G, l), cb:[cbT(G)[0]], tx:[x] }) : F({ lb:lbS(G), tx:[x] }), fin:() => F({ ga:1, k:ringL(G, l), cb:[cbT(G)[0]], tx:[x] }) });
    add("wr", "Write it short", "Collect the like terms.", { dur:500, st0:F({ ga:1, cb:cbT(G), tx:[x] }), ask:ms(700, askD(`So what is ${AXB(e)}, as short as it can be?`, [Y(AX(o), `the ${X}’s are counted together, and the ${m * a} is on its own.`), [AX(`${m + c + m * a}${l}`), `${AX(`${m + c}${l}`)} and ${m * a} aren’t like terms, so they can’t be joined.`], [AX(`${m + c}${l} + ${a}`), `Count the numbers down the column too: ${m} groups of ${a}.`]])), stV:z => F({ ga:1, cb:cbT(G), tx:z === "a" ? jnT(e, o) : [x] }), fin:() => F({ ga:1, cb:cbT(G), tx:jnT(e, o) }), w:[LINE(EQA(e, o), { gate:"wr", ans:true })] });
    add("ck", `Check it with ${n}`, `${up1(W0)}, as it was at the start.`, { dur:600, st0:F({ num:1, ga:1, cb:cbT(G, L) }), ask:askD(`What should ${AX(o)} be worth when ${W0}?`, [Y(`${N(v)}, the same as at the start`, `${wkC(o, L)}.`), ["Less than before, because it is shorter", "It is shorter to write, but it is worth the same."], ["You can’t tell until you work it out", "You can: it is the same bars, so it has to be the same."]]), w:[LINE(`${WN(L)} ${wkC(o, L)}`, { gate:"ck" })] });
    if(set.what) slideX(add, q, R, L, F, { x:o, lo:0, hi:12 });
    live(add, "Choose the groups, and what is left over.");
  }
  function stepsEm(add, q, R, set){
    const e = R.e, x = R.x, o = R.o, G = R.G, L = q.V, l = R.L, X = LX(l), n = L[l], b = R.B[0], m = b.o.p, a = b.P[1].p, bx = br1(m, l, a), F = z => rwQ(G, L, Object.assign({ wl:wlS(G, L) }, z || {})), v = vA(e, L), W0 = isV(l, n), J = R.J, cx = J[0].p, k = J[1].p, s1 = `${cx === 1 ? "" : cx}${l} + ${k - m * a + a}`, s2 = `${cx + k}${l}`, W = { a:AX(o), b:AX(s1), c:AX(s2) }, tk = R.B[1].sg < 0, rest = e.slice(bx.length);
    callS(add, "gs", tk ? "Some of the groups lose a bar." : "", F({ lb:lbS(G) }), `Expand the brackets and collect. Which one is ${AXB(e)} in the end?`, shufBy(q, ["a", "b", "c"].map(z => [z, W[z]]), "gs"), "a");
    add("nu", "Test it with a number", `${up1(W0)}. Work out the brackets first.`, { dur:600, st0:F({ num:1, lb:lbS(G, L) }), ask:askD(`${W0}. What is ${AXB(e)} worth?`, [Y(N(v), `${pS(e, L)} = ${N(m * (n + a))}${pS(rest, L).replace(/^(?=[+−])/, " ")} = ${N(v)}.`), [N(vA(s1, L)), `The ${a} is in ${aB(m)} groups, so it is counted ${tB(m)}.`], [N(near(vA(s2, L), v) || near(vA(s2, L), vA(s1, L)) ? v + n + 1 : vA(s2, L)), "Do the brackets first, then the ×, and add or take away last."]]), w:[LINE(`${WN(L)} ${wkC(e, L)}`, { gate:"nu" })] });
    add("wh", "Which one matches?", `${up1(W0)} again. It has to be worth ${N(v)}.`, { back:calledBack("gs", W, "a"), ask:askD(`Which one is worth ${N(v)} as well?`, [Y(W.a, `${wkC(o, L)}.`), [W.b, `${wkC(s1, L)}. The ${a} was counted only once.`], [W.c, `${wkC(s2, L)}. The ${X}’s and the numbers aren’t like terms.`]]) });
    add("ex", "Now see why", `First, the ${m} groups.`, { dur:600, st0:F({ lb:lbS(G) }), ask:askD(`What do you get when you expand ${AX(bx)}?`, [Y(AX(poS(R.T.slice(0, 2))), `every group has one ${X} and one ${a}.`), [AX(`${m}${l} + ${a}`), `There is a ${a} in ${aB(m)} groups.`], [AX(`${l} + ${m * a}`), `There is ${anL(l)} in ${aB(m)} groups.`]]), stV:z => F({ lb:lbS(G), ...(z === "a" ? { tx:[x] } : {}) }), fin:() => F({ lb:lbS(G), tx:[x] }), w:[LINE(EQA(e, x), { gate:"ex" })] });
    add("co", "Count down the columns", tk ? "Leave out what has been taken away." : "Like terms are in the same column.", { ask:ms(1200, askD(`What is in the two columns altogether?`, [Y(AX(o), tk ? `${m} ${X}’s with ${Math.abs(R.B[1].t.p)} taken away, and ${m} groups of ${a}.` : `${X}’s with ${X}’s, and numbers with numbers.`), [AX(tk ? poS([tmN(m + Math.abs(R.B[1].t.p), 1, { [l]:1 }), J[1]]) : `${cx}${l} + ${m * a}`), tk ? `The ${Math.abs(R.B[1].t.p)} ${X}’s are taken away, not added.` : `The ${k - m * a} on its own is in the number column too.`], [W.c, `Test it again: ${wkC(s2, L)}, not ${N(v)}.`]])), stV:z => F(z === "a" ? { ga:1, cb:cbT(G), tx:jnT(e, o) } : { lb:lbS(G), tx:[x] }), fin:() => F({ ga:1, cb:cbT(G), tx:jnT(e, o) }), w:[LINE(EQA(e, o), { gate:"co", ans:true })] });
    if(set.tem) temS(add, `A student stops at ${AX(x)}. What would you say?`, [Y("It is right so far, but there are like terms to collect", `it becomes ${AX(o)}.`), ["That is wrong", `When ${W0} it is worth ${N(v)}, so it is right. It just isn’t as short as it can be.`], [`Now join them all to make ${W.c}`, `When ${W0} that is ${vL(s2, L)}, not ${N(v)}.`]]);
    if(set.what) add("al", "Is it always the same?", "You have tested one number.", { ask:askD(`Why does ${AX(o)} match for every number, and not only when ${W0}?`, [Y("They are the same bars, counted down in place of across", "no bar was added or lost."), ["Because one test is enough", "One test can show that something is wrong. It can’t show that it is always right."], ["It doesn’t. It only works for small numbers", `The picture is the same whatever ${X} is.`]]) });
    live(add, "Choose the groups, and what is left over.");
  }
  function stepsEo(add, q, R, set){
    const { d, m, a, L:l, n } = q, e = R.e, x = R.x, o = R.o, G = R.G, L = { [l]:n }, X = LX(l), bx = br1(m, l, a), inn = poS(R.B.find(z => z.P).P), slip = `${d + m}(${inn})`, F = z => rwQ(G, L, Object.assign({ wl:wlS(G, L) }, z || {})), v = vA(e, L), vs2 = vA(slip, L), W0 = isV(l, n), aN = Math.abs(a), sg = a < 0 ? "−" : "+", num = d + m * a;
    add("wy", "What comes first?", "Say why before you start.", { dur:700, st0:F(), ask:askD(`In ${AXB(e)}, what does the ${m} belong to?`, [Y(`The brackets: it is ${m} groups of ${AX(inn)}`, `and then there is ${d} as well.`), [`The ${d}: ${d} + ${m} is ${d + m}`, `Then there would be ${d + m} groups of ${AX(inn)}. There are only ${m}.`], ["Both of them, so it doesn’t matter", `It does. ${m} groups with ${d} more isn’t ${d + m} groups.`]]), stV:z => F(z === "a" ? { lb:lbS(G) } : {}), fin:() => F({ lb:lbS(G) }), w:[SENT(`${AXB(e)} is ${d}, and ${m} groups of ${AX(inn)}.`, { gate:"wy" })] });
    add("nu", "See what goes wrong", `${up1(W0)}, so ${AX(inn)} is ${n + a}.`, { dur:600, st0:F({ num:1, lb:lbS(G, L) }), ask:askD(`${W0}. What is ${AXB(e)} worth?`, [Y(N(v), `${d} + ${m} × ${n + a} = ${d} + ${m * (n + a)}.`), [N(vs2), `That is ${d + m} × ${n + a}, which is ${AX(slip)}. There are only ${m} groups.`], [N(d + m * n + a), `The ${aN} is in ${aB(m)} groups, so it counts ${tB(m)}.`]]), w:[LINE(`${WN(L)} ${d} + ${m} × ${n + a} = ${N(v)}`, { gate:"nu" })] });
    add("ex", "Expand the brackets", `Leave the ${d} where it is.`, { dur:600, st0:F({ lb:lbS(G) }), ask:askD(`What is ${AXB(e)} without the brackets?`, [Y(AX(x), `${m} groups of ${AX(inn)} is ${AX(poS([tmN(m, 1, { [l]:1 }), tmN(m * a, 1)]))}.`), [AX(`${d} + ${m}${l} ${sg} ${aN}`), `There are ${m} groups of ${aN}, so that is ${m * aN}.`], [AX(poS([tmN(d + m, 1, { [l]:1 }), tmN((d + m) * a, 1)])), `That is ${AX(slip)}. The ${d} isn’t part of the groups.`]]), stV:z => F({ lb:lbS(G), ...(z === "a" ? { tx:[x] } : {}) }), fin:() => F({ lb:lbS(G), tx:[x] }), w:[LINE(EQA(e, x), { gate:"ex" })] });
    add("co", "Collect the like terms", "Count down the columns.", { ask:ms(1200, askD(`Which of the terms can be collected?`, [Y(`${d} and ${a < 0 ? "−" : ""}${m * aN}, to make ${AX(o)}`, `the ${AX(`${m}${l}`)} is on its own.`), [`${d} and ${AX(`${m}${l}`)}, to make ${AX(poS([tmN(d + m, 1, { [l]:1 }), tmN(m * a, 1)]))}`, `${d} has no ${X} in it, so they aren’t like terms.`], ["None of them", `${d} and ${m * aN} are both numbers, so they are like terms.`]])), stV:z => F(z === "a" ? { ga:1, cb:cbT(G), tx:jnT(e, o) } : { lb:lbS(G), tx:[x] }), fin:() => F({ ga:1, cb:cbT(G), tx:jnT(e, o) }), w:[LINE(EQA(e, o), { gate:"co", ans:true })] });
    if(set.tem) temS(add, `A student writes ${EQA(e, slip)}. What would you say?`, [Y(`The ${m} belongs to the brackets, so work out ${AX(bx)} before you add the ${d}`, `it comes to ${AX(o)}.`), ["That is right, because you go from left to right", `Multiplying comes before adding. When ${W0} they are ${N(v)} and ${N(vs2)}.`], [`Work out ${AX(inn)} first, and make it one term`, "They aren’t like terms, so they can’t be joined."]]);
    add("ck", "Does it match?", `${up1(W0)} again.`, { dur:600, st0:F({ num:1, ga:1, cb:cbT(G, L) }), ask:askD(`What is ${AX(o)} worth when ${W0}?`, [Y(`${N(v)}, so it matches`, `${wkC(o, L)}.`), [`${N(m * (n + num))}, so something went wrong`, `That is ${m} × ${n + num}. Only the ${X} is multiplied by ${m}: ${wkC(o, L)}.`], ["It can’t be tested, because it is shorter now", "Shorter to write, but it still has to be worth the same."]]), w:[LINE(`${WN(L)} ${wkC(o, L)}`, { gate:"ck" })] });
    live(add, "Choose the groups, and what is left over.");
  }
  function stepsE2(add, q, R, set){
    const { p, a, r, b, L:l, n } = q, e = R.e, x = R.x, o = R.o, G = R.G, L = { [l]:n }, X = LX(l), A = `${l} + ${a}`, Bb = `${l} ${sgA(b)}`, F = z => rwQ(G, L, Object.assign({ wl:wlS(G, L) }, z || {})), v = vA(e, L), W0 = isV(l, n), k = p * a + r * b, bN = Math.abs(b), same2 = a === b, wx = p * r === p + r ? p + r + 1 : p * r, sl = `${p + r}(${l} ${sgA(a + b)})`, w2 = a + b === k || a + b < 1 ? k + 1 : a + b;
    add("xs", `Count the ${axT(l)}’s`, "Look at both sets of groups.", { dur:700, st0:F({ lb:lbS(G) }), ask:askD(`How many ${X}’s are there altogether?`, [Y(N(p + r), `${p} in the first groups and ${r} in the others.`), ["2", `That is one for each pair of brackets. There are ${p} groups, and then ${r} more.`], [N(wx), wx === p * r ? `That is ${p} × ${r}. They are ${p} groups and ${r} more groups.` : "Count along the rows again."]].filter((z, i) => i < 2 || true)), stV:z => F({ lb:lbS(G), k:z === "a" ? ringL(G, l) : G.k }), fin:() => F({ lb:lbS(G), k:ringL(G, l) }) });
    add("ns", "Then the numbers", b < 0 ? `Each of the last ${r} groups has ${bN} taken off.` : "Every group has a number in it.", { dur:500, st0:F({ lb:lbS(G) }), ask:askD(b < 0 ? "What do the numbers come to?" : "What do the numbers add to?", [Y(N(k), `${p} groups of ${a} is ${p * a}, and ${r} groups of ${bN} is ${r * bN}${b < 0 ? ` taken off` : ""}, so it is ${p * a} ${b < 0 ? "−" : "+"} ${r * bN} = ${k}.`), [N(w2), w2 === a + b ? `That counts each number once. There are ${p} groups of ${a} and ${r} groups of ${bN}.` : "Count what is in every group."], b < 0 ? [N(p * a + r * bN), `The ${bN}s are taken off, not added.`] : p * a !== w2 ? [N(p * a), `That is only the first ${p} groups.`] : r * b !== w2 ? [N(r * b), `That is only the last ${r} groups.`] : [N(k + 1), "Count what is in every group."]]), stV:z => F({ lb:lbS(G), k:z === "a" ? ringL(G, 0) : G.k }), fin:() => F({ lb:lbS(G), k:ringL(G, 0) }) });
    add("wr", "Put them together", "Count down the columns.", { dur:500, st0:F({ lb:lbS(G) }), ask:ms(1300, askD(`So what is ${AXB(e)}?`, [Y(AX(o), `it was ${AX(x)}, and then the like terms were collected.`), [AX(`${p + r}${l} + ${w2}`), w2 === a + b ? `The ${a} and the ${bN} are in every group, not only once.` : "Count the numbers in every group."], [AX(`${p + r + k}${l}`), `${AX(`${p + r}${l}`)} and ${k} aren’t like terms.`]])), stV:z => F(z === "a" ? { ga:1, cb:cbT(G), tx:jnT(e, o) } : { lb:lbS(G) }), fin:() => F({ ga:1, cb:cbT(G), tx:jnT(e, o) }), w:[LINE(EQA(e, x), { gate:"wr" }), LINE(EQA(e, o), { gate:"wr", ans:true })] });
    add("nu", "Check it with a number", `${up1(W0)}.`, { dur:600, st0:F({ num:1, ga:1, cb:cbT(G, L) }), ask:askD(`${W0}. What are ${AXB(e)} and ${AX(o)} worth?`, [Y(`Both are ${N(v)}`, `${pS(e, L)} = ${N(p * (n + a))} + ${N(r * (n + b))}, and ${pS(o, L)}.`), [`${N(v)} and ${N((p + r) * (n + k))}`, `Look at the second one again: ${wkC(o, L)}.`], [`${N(a + b === k ? p * (n + a) + r * (n + bN) : p * n + a + r * n + b)} and ${N(v)}`, "Look at the first one again. Work out the brackets first."]]), w:[LINE(`${WN(L)} ${wkC(e, L)}`, { gate:"nu" }), LINE(wkC(o, L), { gate:"nu" })] });
    if(same2) add("br", "Is there a quicker way?", `Both brackets hold ${AX(A)}.`, { dur:600, st0:F({ lb:[[0, p + r - 1, `${p + r} groups of \`${A}\``]] }), ask:askD(`${grp(p, AX(A))}, and ${grp(r, AX(A))}. How many groups is that?`, [Y(`${p + r} groups, so it is ${AX(`${p + r}(${A})`)}`, `the brackets are like terms here, and ${AX(`${p + r}(${A})`)} is ${AX(o)}.`), [`${wx} groups, so it is ${AX(`${wx}(${A})`)}`, `${p} groups and ${r} more groups.`], ["You can’t say until you expand them", "You can. The groups are all the same, so count the groups."]]), w:[LINE(EQA(e, `${p + r}(${A})`), { gate:"br" })] });
    else add("br", "Can you add the brackets first?", `There are ${p + r} groups, but they aren’t all the same.`, { dur:600, st0:F({ lb:lbS(G) }), ask:askD(`Someone writes ${AXB(e)} <span class="nw0">= ${AX(sl)}</span>. What would you say?`, [Y(`The groups aren’t the same. Only some have the ${a}, so expand them first`, `when ${W0}, ${wkC(sl, L)}, not ${N(v)}.`), ["That is right, and it is quicker", `When ${W0}, ${wkC(sl, L)}, not ${N(v)}.`], [`It should be ${AX(`${p * r}(${l} ${sgA(a + b)})`)}`, `When ${W0}, ${wkC(`${p * r}(${l} ${sgA(a + b)})`, L)}, not ${N(v)}.`]]) });
    if(set.what) add("mk", "Would it ever work?", "Adding the brackets first can be right.", { ask:askD("When could you count the groups without expanding?", [Y("When what is in the brackets is the same", `such as ${EQA(`${p}(${A}) + ${r}(${A})`, `${p + r}(${A})`)}.`), ["When the numbers outside are the same", `Try ${AX(`2(${l} + 1) + 2(${l} + 5)`)}. It isn’t ${AX(`4(${l} + 6)`)}.`], ["When the letter is the same", "It was here, and the groups still weren’t the same."]]) });
    live(add, "Choose the groups, and what is left over.");
  }

  /* ---------------- tab 4: two rectangles that share a side ---------------- */
  function rc2(H, W, L, o){ return Object.assign({ m:"rw", P:W.map((w, i) => Object.assign({ r:0, c:i }, typeof w === "string" ? { l:w } : { n:w })), k:"x".repeat(W.length), H:String(H), L, hl:String(H), ct:W.map((w, i) => [i, String(w), ""]), ctR:1, cbR:1, tx:[""] }, o || {}); }
  const p2x = (h, w) => /^\d+$/.test(h) ? typeof w === "string" ? `${h}${w}` : String(+h * w) : typeof w === "string" ? tmS(tmN(1, 1, h === w ? { [h]:2 } : { [h]:1, [w]:1 })) : `${w === 1 ? "" : w}${h}`, isN = s => /^\d+$/.test(String(s));
  function stepsTw(add, q, R, set){
    const { p, q:r, v, L:l, s, a } = q, X = LX(l), L = { [l]:v }, F = o => rc2(l, [p, r], L, o), NF = o => F(Object.assign({ num:1, hl:N(v) }, o || {})), t = p + r, sep = { ga:1, ar:[N(p * v), N(r * v)] }, F2 = o => rc2(s, [l, a], L, o), n1 = `${p} × ${v} + ${r} × ${v} = ${t} × ${v} = ${t * v}`, e2 = `${s}${l} + ${s * a}`, f2 = `${s}(${l} + ${a})`, js = r * s === r + s;
    add("hm", "Start with numbers", `${p} groups of ${v}, and ${r} more groups of ${v}.`, { dur:700, st0:NF({ ga:1 }), ask:ms(1400, askD(`${p} × ${v} + ${r} × ${v}. What is the quick way?`, [Y(`${t} × ${v} = ${t * v}`, `${p} groups of ${v} and ${r} groups of ${v} make ${t} groups of ${v}.`), [`${t} × ${2 * v} = ${t * 2 * v}`, `Both rectangles are ${v} high. Put side by side, they are still ${v} high.`], [`${p * r} × ${v} = ${p * r * v}`, `${p} groups and ${r} more groups. Add them.`]])), stV:z => z === "a" ? NF({ ct:[[0, N(p), ""], [1, N(r), ""]], tx:[n1] }) : NF({ ga:1 }), fin:() => NF({ tx:[n1] }), w:[LINE(n1, { gate:"hm" })] });
    add("lt", `Let the ${v} be any number`, `Now both rectangles are ${X} high.`, { dur:900, st0:F({ ga:1, ar:[`${p}${l}`, `${r === 1 ? "" : r}${l}`] }), ask:ms(1400, askD(`So what is ${AX(`${p}${l} + ${r}${l}`)}?`, [Y(AX(`${t}${l}`), `${p} groups of ${X} and ${r} groups of ${X} make ${t} groups of ${X}.`), [AX(`${t}${l}^2`), `Put side by side, they are still ${X} high. The ${X} doesn’t change.`], [AX(`${p * r}${l}`), `${p} groups and ${r} more groups. Add them.`]])), stV:z => z === "a" ? F({ tx:[[`${p}${l} + ${r}${l} = (${p} + ${r})${l} = ${t}${l}`, "g"]] }) : F({ ga:1, ar:[`${p}${l}`, `${r}${l}`] }), fin:() => F({ tx:[[`${p}${l} + ${r}${l} = (${p} + ${r})${l} = ${t}${l}`, "g"]] }), w:[LINE(`${AX(`${p}${l} + ${r}${l}`)} = ${AX(`(${p} + ${r})${l}`)} = ${AX(`${t}${l}`)}`, { gate:"lt" })] });
    add("sh", "Why do they fit together?", "Look at the edge where they meet.", { ask:askD("What do the two rectangles have to share, to make one rectangle?", [Y("A side of the same length", `here it is the side that is ${X}.`), ["The same area", `${AX(`${p}${l}`)} and ${AX(`${r}${l}`)} have different areas, and they fit.`], ["Nothing: any two will do", "If one were taller, there would be a step at the top."]]) });
    add("ot", "Share a number instead", `These two are both ${s} high.`, { dur:900, st0:F2({ ga:1, ar:[`${s}${l}`, N(s * a)] }), ask:ms(1400, askD(`Push them together. What is ${AX(e2)} as one rectangle?`, [Y(AX(f2), `${s} high, and ${AX(`${l} + ${a}`)} long.`), [AX(`${s + s}(${l} + ${a})`), `They are still ${s} high when they are side by side.`], [AX(`${s + s * a}${l}`), `${AX(`${s}${l}`)} and ${s * a} aren’t like terms. But they do share the side that is ${s}.`]])), stV:z => z === "a" ? F2({ tx:[[`${e2} = ${f2}`, "g"]] }) : F2({ ga:1, ar:[`${s}${l}`, N(s * a)] }), fin:() => F2({ tx:[[`${e2} = ${f2}`, "g"]] }), w:[LINE(EQA(e2, f2), { gate:"ot" })] });
    add("on", "What is the same about them?", `${AX(`${p}${l} + ${r}${l} = ${t}${l}`)}, and ${AX(`${e2} = ${f2}`)}.`, { ask:askD("What is the one idea in both of them?", [Y("Two rectangles that share a side make one rectangle", "whether the side that they share is a letter or a number."), ["Add the numbers, and keep the letter", `That works for the first one, but not for ${AX(e2)}.`], ["There isn’t one. They are different rules", "Look at the pictures: two parts, and one side that is the same."]]), w:[LINE(`${AX("ab + ac")} = ${AX("a(b + c)")}`, { gate:"on", ans:true }), SENT("This is the distributive law. Collecting, expanding and factorising all use it.", { gate:"on" })] });
    if(set.what) add("rd", "Read it the other way", "The same picture, starting from one rectangle.", { dur:600, st0:F2({ tx:[f2] }), ask:ms(1200, askD(`Start with ${AX(f2)} and cut it in two. What is that called?`, [Y("Expanding", `it becomes ${AX(e2)}.`), ["Factorising", "That is the other way: from two parts to one rectangle."], ["Solving", "Nothing is being solved. There is no equation to find a number for."]])), stV:z => z === "a" ? F2({ ga:1, ar:[`${s}${l}`, N(s * a)], tx:[[`${f2} = ${e2}`, "g"]] }) : F2({ tx:[f2] }), fin:() => F2({ ga:1, ar:[`${s}${l}`, N(s * a)], tx:[[`${f2} = ${e2}`, "g"]] }) });
    live(add, "Choose the side that they share, and join them or cut them.");
  }
  function stepsSr(add, q, R, set){
    const z = q.z, L = z.V, W0 = when(L), v = vA(z.l, L), A = AX(z.l), Bx = AX(z.r), F = o => rc2(z.H, z.W, L, o), ar = z.W.map(w => p2x(z.H, w)), sep = { ga:1, ar }, H = AX(z.sh), hN = isN(z.sh), two = z.j ? z.l : z.r, one = z.j ? z.r : z.l, col = z.W.every(w => typeof w === "number"), jb = col ? "Collecting like terms" : z.j ? "Factorising" : "Expanding", jbs = ["Collecting like terms", "Expanding", "Factorising"].filter(j => j !== jb), W1 = z.W.map(w => typeof w === "string" ? LX(w) : N(w)), wj = col ? `${z.W[0] * z.W[1] === z.W[0] + z.W[1] || z.W[1] === 1 ? z.W[0] + z.W[1] + 1 : z.W[0] * z.W[1]}${z.H}` : hN ? `${+z.H + +z.H * z.W[1]}${z.W[0]}` : `${z.W[1] + 1}${z.H === z.W[0] ? `${z.H}^2` : [z.H, z.W[0]].sort().join("")}`, sdV = w => typeof w === "string" ? L[w] : w, vw = r6((hN ? +z.H : L[z.H]) * sdV(z.W[0]) + sdV(z.W[1]));
    add("nu", "Is it true?", `${A} and ${Bx}. Test them with ${Object.keys(L).map(k => EQA(k, N(L[k]))).join(" and ")}.`, { dur:700, st0:F(z.j ? sep : {}), ask:askD(`When ${W0}, what are they worth?`, [Y(`Both are ${N(v)}`, `${wkC(z.l, L)}, and ${wkC(z.r, L)}.`), [`${N(v)} and ${N(vw)}`, `Look at the second one again: ${wkC(z.r, L)}.`], [`${N(vw)} and ${N(v)}`, `Look at the first one again: ${wkC(z.l, L)}.`]]), w:[LINE(`${WN(L)} both are ${N(v)}`, { gate:"nu" })] });
    add("sh", "What do they share?", `Look at the two parts of ${AX(two)}.`, { dur:700, st0:F(sep), ask:askD("Which side is the same in both rectangles?", [Y(`The side that is ${H}`, `${ltw(ar.map(AX))} both have ${H} as a side.`), [`The side that is ${W1[0] === H ? W1[1] : W1[0]}`, W1[0] === H ? `Only the second one has that side. Look at the height.` : `Only the first one has that side. Look at the height.`], ["No side is the same", "Look at how high they are."]]) });
    add("jo", z.j ? "Put them together" : "Which way was it done?", z.j ? "They have the same height." : `It starts with one rectangle: ${A}.`, { dur:600, st0:F(z.j ? sep : { tx:[z.l] }), ask:ms(1300, askD(z.j ? "Push them together. What is the one rectangle?" : "What happened to the rectangle?", z.j ? [Y(col ? `${AX(`(${z.W[0]} + ${z.W[1]})${z.H}`)}, which is ${Bx}` : Bx, `still ${H} high, and now ${AX(z.W.join(" + "))} long.`), [AX(hN ? `${2 * +z.H}(${z.W.join(" + ")})` : col ? `${z.W[0] + z.W[1]}${z.H}^2` : `2${z.H}(${z.W.join(" + ")})`), "The height doesn’t change when they are side by side."], [AX(wj), `When ${W0} that is ${vL(wj, L)}, not ${N(v)}.`]] : [Y(`It was cut into two parts, ${ltw(ar.map(AX))}`, "nothing was added, and nothing was taken away."), ["It got larger", `When ${W0}, both are ${N(v)}.`], [`Only the part that is ${AX(ar[0])} was kept`, "Both parts are still there."]])), stV:y => F(y === "a" ? z.j ? { tx:[[`${z.l} = ${z.r}`, "g"]] } : Object.assign({ tx:[[`${z.l} = ${z.r}`, "g"]] }, sep) : z.j ? sep : { tx:[z.l] }), fin:() => F(z.j ? { tx:[[`${z.l} = ${z.r}`, "g"]] } : Object.assign({ tx:[[`${z.l} = ${z.r}`, "g"]] }, sep)), w:[LINE(EQA(z.l, z.r), { gate:"jo", ans:true })] });
    add("nm", "What is that called?", `From ${A} to ${Bx}.`, { ask:askD(`Which word goes with ${AX(`${z.l} = ${z.r}`)}?`, [Y(jb, col ? "two parts that share a letter become one term." : z.j ? `two parts become one rectangle, with ${H} outside the brackets.` : "one rectangle becomes two parts, and the brackets go."), ...jbs.map(j => [j, { "Collecting like terms":`${ltw(ar.map(AX))} aren’t like terms.`, Expanding:"Expanding takes brackets away. It starts with one rectangle.", Factorising:col ? `It could be: ${AX(`(${z.W[0]} + ${z.W[1]})${z.H}`)}. But it ends as one term, so there is a better word.` : "Factorising puts brackets in. It ends with one rectangle." }[j]])]) });
    const sib = col ? ["4(x + 3)", "4x + 12"] : ["7x + 3x", "10x"], oth = [["5x × 2x", "10x^2"], ["x + 5", "5 + x"]];
    add("sm", "Find another one", "They don’t have to look the same.", { ask:askD("Which of these uses the same idea?", [Y(EQA(sib[0], sib[1]), col ? "one rectangle, cut into two parts that share a side of 4." : `two parts that share a side of ${LX("x")}, made into one.`), [EQA(oth[0][0], oth[0][1]), "That is true, but it is one rectangle and its area. There aren’t two parts."], [EQA(oth[1][0], oth[1][1]), "That is true, but it only swaps the order. Nothing is shared."]]), w:[SENT(`${AX("ab + ac")} is ${AX("a(b + c)")}: two parts that share a side make one rectangle.`, { gate:"sm" })] });
    live(add, "Choose the side that they share, and join them or cut them.");
  }
  function stepsQk(add, q, R, set){
    const { m, a, L:l, x:n, y } = q, X = LX(l), f = R.e, e = R.x, L = { [l]:n }, L2 = { [l]:y }, F = (o, L1) => rc2(m, [l, a], L1 || L, Object.assign({ W:{ [l]:15 } }, o || {})), W0 = isV(l, n), W1 = isV(l, y), v = vA(f, L), v2 = vA(e, L2), n3 = m * n, NM = (n4, o, L1) => F(Object.assign({ ct:[[0, N(n4), ""], [1, N(a), ""]] }, o || {}), L1), P_ = m === 7 ? 6 : 7, Q_ = 10 - P_, z = pick17(q);
    add("wy", "Say which one first", `${AX(f)} and ${AX(e)} are always worth the same.`, { dur:700, st0:F(), ask:askD(`${W0}. Which one is quicker to work out in your head?`, [Y(`${AX(f)}, because ${n} + ${a} is ${n + a}`, `and ${m} × ${n + a} is easy.`), [`${AX(e)}, because it has no brackets`, `Then you need ${m} × ${n}, and that is harder than ${m} × ${n + a}.`], ["It makes no difference", "The answers are the same, but one of them is quicker to do."]]), stV:v1 => v1 === "a" ? NM(n) : F(), fin:() => NM(n) });
    add("do", "Do it the quick way", `${up1(W0)}.`, { ask:ms(800, askD(`${W0}. So what is ${AX(f)}?`, [Y(N(v), `${m} × ${n + a}.`), [N(m * n + a), `That is ${m} × ${n} + ${a}. There are ${m} groups of ${a} as well.`], [N(v + m), `Work out the brackets: ${n} + ${a} = ${n + a}. Then ${m} × ${n + a}.`]])), stV:v1 => NM(n, v1 === "a" ? { tx:[`${m} × (${n} + ${a}) = ${m} × ${n + a} = ${v}`] } : {}), fin:() => NM(n, { tx:[`${m} × (${n} + ${a}) = ${m} × ${n + a} = ${v}`] }), w:[LINE(`${WN(L)} ${m} × ${n + a} = ${v}`, { gate:"do" })] });
    add("ot", "Now a different number", `${up1(W1)}.`, { dur:600, st0:F({}, L2), ask:ms(900, askD(`${W1}. Which one is quicker now?`, [Y(`${AX(e)}, because ${m} × ${y} is ${m * y}`, `then add ${m * a}: ${N(v2)}.`), [`${AX(f)}, because it was quicker last time`, `Now it is ${m} × ${y + a}, which is harder than ${m} × ${y}.`], [`${AX(f)}, because it has a smaller number in it`, `Look at what you have to multiply: ${m} × ${y + a}.`]])), stV:v1 => NM(y, v1 === "a" ? { ar:[N(m * y), N(m * a)], tx:[`${m} × ${y} + ${m * a} = ${m * y} + ${m * a} = ${v2}`] } : {}, L2), fin:() => NM(y, { ar:[N(m * y), N(m * a)], tx:[`${m} × ${y} + ${m * a} = ${m * y} + ${m * a} = ${v2}`] }, L2), w:[LINE(`${WN(L2)} ${m * y} + ${m * a} = ${v2}`, { gate:"ot" })] });
    add("eq", "Why can you choose?", "You can pick whichever one is quicker.", { dur:600, st0:F({ ar:[`${m}${l}`, N(m * a)], tx:[[`${f} = ${e}`, "g"]] }, L2), ask:askD("Why does it not matter which one you use?", [Y("They are the same rectangle", "one is its two sides, and the other is its two parts."), ["Because both have the same letter", `So does ${AX(`${m}${l} + ${a}`)}, and it isn’t the same.`], ["Because both numbers were large", `They match for small numbers too. Try ${X} = 1: both are ${m * (1 + a)}.`]]), w:[LINE(EQA(f, e), { gate:"eq", ans:true })] });
    add("cl", "And with like terms?", `${AX(`${P_}${l} + ${Q_}${l}`)}, and ${X} is ${z}.`, { dur:700, st0:rc2(l, [P_, Q_], { [l]:z }, { hl:N(z), ga:1, W:{ [l]:6 } }), ask:ms(1400, askD(`What is the quick way to work out ${P_} × ${z} + ${Q_} × ${z}?`, [Y(`10 × ${z} = ${10 * z}`, `${AX(`${P_}${l} + ${Q_}${l}`)} is ${AX(`10${l}`)}.`), [`${P_ * z} + ${Q_ * z} = ${10 * z}`, "That is right, but there is a quicker way. Join them first."], [`10 × ${2 * z} = ${20 * z}`, `Both are groups of ${z}, so together they are groups of ${z} too.`]])), stV:v1 => rc2(l, [P_, Q_], { [l]:z }, Object.assign({ hl:N(z), W:{ [l]:6 } }, v1 === "a" ? { tx:[`${P_} × ${z} + ${Q_} × ${z} = 10 × ${z} = ${10 * z}`] } : { ga:1 })), fin:() => rc2(l, [P_, Q_], { [l]:z }, { hl:N(z), W:{ [l]:6 }, tx:[`${P_} × ${z} + ${Q_} × ${z} = 10 × ${z} = ${10 * z}`] }), w:[LINE(`${P_} × ${z} + ${Q_} × ${z} = 10 × ${z} = ${10 * z}`, { gate:"cl" })] });
    live(add, "Choose the side that they share, and join them or cut them.");
  }
  const pick17 = q => [13, 17, 19, 23][(q.m * 3 + q.a) % 4];
  function stepsMq(add, q, R, set){
    const { m, a, L:l } = q, X = LX(l), f = R.e, e = R.x, n = 100 - a, F = o => rc2(m, [l, a], { [l]:n }, Object.assign({ W:{ [l]:15 } }, o || {})), NM = (k, o) => F(Object.assign({ L:{ [l]:k }, ct:[[0, N(k), ""], [1, N(a), ""]] }, o || {})), b = m === 9 ? 8 : 9;
    add("fb", "Make it easy", `You choose the number for ${X}.`, { dur:700, st0:F(), ask:ms(800, askD(`Which number for ${X} makes ${AX(f)} easy to work out?`, [Y(N(n), `${n} + ${a} is 100, and ${m} × 100 = ${m * 100}.`), ["100", `Then it is ${m} × ${100 + a}. 100 is a good number for the other one, ${AX(e)}.`], [N(n - 1), `Then it is ${m} × 99. That is close, but 100 would be easier.`]])), stV:z => z === "a" ? NM(n, { tx:[`${m} × (${n} + ${a}) = ${m} × 100 = ${m * 100}`] }) : F(), fin:() => NM(n, { tx:[`${m} × (${n} + ${a}) = ${m} × 100 = ${m * 100}`] }), w:[LINE(`${WN({ [l]:n })} ${m} × 100 = ${m * 100}`, { gate:"fb" })] });
    add("fe", "Now the other one", `${AX(e)} is the same rectangle, in two parts.`, { dur:600, st0:F({ ar:[`${m}${l}`, N(m * a)] }), ask:ms(800, askD(`Which number for ${X} makes ${AX(e)} easy to work out?`, [Y("100", `${m} × 100 + ${m * a} = ${m * 100 + m * a}.`), [N(n), `Then it is ${m} × ${n} + ${m * a}. That number is a good one for ${AX(f)}.`], [N(100 + a), `Then it is ${m} × ${100 + a} + ${m * a}, which is harder than ${m} × 100.`]])), stV:z => z === "a" ? NM(100, { ar:[N(m * 100), N(m * a)], tx:[`${m} × 100 + ${m * a} = ${m * 100 + m * a}`] }) : F({ ar:[`${m}${l}`, N(m * a)] }), fin:() => NM(100, { ar:[N(m * 100), N(m * a)], tx:[`${m} × 100 + ${m * a} = ${m * 100 + m * a}`] }), w:[LINE(`${WN({ [l]:100 })} ${m * 100} + ${m * a} = ${m * 100 + m * a}`, { gate:"fe" })] });
    add("wh", "Same rectangle?", "You used two ways of writing it.", { dur:600, st0:F({ ar:[`${m}${l}`, N(m * a)], tx:[[`${f} = ${e}`, "g"]] }), ask:askD(`How do you know that ${AX(f)} and ${AX(e)} are worth the same for every ${X}?`, [Y("One is the rectangle from its sides, and the other is from its parts", "so they have to match."), ["They matched for two numbers", "Two numbers aren’t every number. The rectangle works for all of them."], ["You don’t. It depends on the number", "Which one is quicker depends on the number, but not what they are worth."]]), w:[LINE(EQA(f, e), { gate:"wh", ans:true })] });
    add("bk", "Use it backwards", `${b} × 98 is hard, and ${b} × 100 is easy.`, { ask:askD(`How can you use the same idea for ${b} × 98?`, [Y(`${b} × 100 − ${b} × 2 = ${b * 98}`, `98 is 100 − 2, so take 2 off each of the ${b} groups.`), [`${b} × 100 − 2 = ${b * 100 - 2}`, `2 comes off each of the ${b} groups, not only once.`], [`${b} × 100 + ${b} × 2 = ${b * 102}`, "98 is less than 100, so take away."]]), w:[LINE(`${b} × 98 = ${b * 100} − ${b * 2} = ${b * 98}`, { gate:"bk" })] });
    add("on", "One law, or three rules?", "Collecting, expanding and factorising.", { ask:askD("A student says these are three different rules to learn. What would you say?", [Y("They are one law: two parts that share a side make one rectangle", "you go from parts to rectangle, or from rectangle to parts."), ["That is right, and each one has its own steps", `Look at ${AX(`7${l} + 3${l} = 10${l}`)} and ${AX(`3${l} + 12 = 3(${l} + 4)`)}. What do the two parts share?`], ["Only expanding and factorising go together", `Collecting does too: in ${AX(`7${l} + 3${l}`)} the parts share ${X}.`]]), w:[SENT(`${AX("ab + ac")} is ${AX("a(b + c)")}, read either way.`, { gate:"on" })] });
    live(add, "Choose the side that they share, and join them or cut them.");
  }

  const STEPS = { gs:stepsGs, ds:stepsGs, gm:stepsGm, gw:stepsGw, ws:stepsWs, lo:stepsLo, ng:stepsNg, ec:stepsEc, em:stepsEm, eo:stepsEo, e2:stepsE2, tw:stepsTw, sr:stepsSr, qk:stepsQk, mq:stepsMq };
  function stepsFor(add0, q, R, set){ LET2.clear(); (R.l2 || []).forEach(l => LET2.add(l)); const add1 = mixAdd(add0, q), add = (id, t, tip, o) => { const a = o && o.ask; if(a){ a.q = nwS(a.q); if(a.why) Object.keys(a.why).forEach(k => { a.why[k] = nwS(a.why[k]); }); } if(a && o.hands) a.q += `<span class="knR">${(o.ks || Object.keys(o.st0().L).filter(l => { const z = o.st0().sl; return !z || !z.only || z.only === l; })).map(l => `<span class="knB"><button type="button" data-act="kn" data-v="${l},-1" aria-label="${l} less">−</button><span data-dyn="kn${l}"></span><button type="button" data-act="kn" data-v="${l},1" aria-label="${l} more">+</button></span>`).join("")}</span>`; add1(id, t, tip, o); }; STEPS[q.k](add, q, R, set); }

  /* ---------------- which picture, on which step ---------------- */
  const askOf = (s, v) => s.ask && s.stV && v != null ? s.stV(v) : null, f0 = z => typeof z === "function" ? z() : z;
  const cardSt = () => { const s = ST[1]; let z = s && s.st0 ? f0(s.st0) : rc2("x", [7, 3], { x:8 }); if(z.hand) z = Object.assign({}, z, { hand:0 }); return z; };
  const preS = k => k <= 0 ? cardSt() : ST[k].st0 ? f0(ST[k].st0) : finS(k - 1), finS = k => k <= 0 ? cardSt() : ST[k].fin ? ST[k].fin() : askOf(ST[k], ST[k].ask && ST[k].ask.ok) || preS(k), disS = k => k <= 0 ? cardSt() : askOf(ST[k], S.votes[ST[k].id]) || preS(k);
  const M1 = { rw:rwS };
  const same = (A, B) => A.m === B.m && A.H === B.H && !!A.zr === !!B.zr && JSON.stringify(A.P) === JSON.stringify(B.P);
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
  function handUp(){ if(!S.drag) return; if(isS(S.step, "live")){ } else { const f = fdOf(ST[S.step].id); note0(f); } moved(); } function handOver(p){ return canSl() && slAt(p) ? "grab" : ""; }
  const glide = (A, B, ms) => { moved(); if(!reduceMotion && JSON.stringify(A) !== JSON.stringify(B)){ S.lm = { A, t:0, ms }; S.run = { lm:true }; wake(); } };


  /* ---------------- the question card, and the line across the top ---------------- */
  const sQ = h => `<b class="stQ">${h}</b>`;
  function qLine(q, R){
    const k = q.k, E = AX(R.e); switch(k){
      case "gs": return `${q.m} rows of ${q.T + q.a}, and then ${grp(q.m, AX(`${q.L} + ${q.a}`))}. ${sQ("How many ways can you count them?")}`; case "ds": return `${q.m} rows of ${q.T - q.a}, and then ${grp(q.m, AX(`${q.L} − ${q.a}`))}. ${sQ("What happens to what is taken off?")}`;
      case "gm": return `${E}. ${sQ("What is it without the brackets?")}`; case "gw": return `${E}. ${sQ(`What does the ${N(R.B[0].o.p)} multiply?`)}`; case "ws": return `Someone wrote ${AX(`${WM[q.b][q.i].E} = ${WM[q.b][q.i].sd}`)}. ${sQ("What went wrong?")}`;
      case "lo": return `${E}. ${sQ("How many groups is that?")}`; case "ng": return `${E}. ${sQ("What does the minus sign do?")}`; case "ec": return `${E}. ${sQ(`How many ${LX(R.L)}’s altogether?`)}`; case "em": return `${E}. ${sQ("What is it in the end?")}`; case "eo": return `${E}. ${sQ("What comes first?")}`; case "e2": return `${E}. ${sQ("How short can it be?")}`;
      case "tw": return `${AX(`${q.p}${q.L} + ${q.q}${q.L}`)}. ${sQ("Why can it be one term?")}`; case "sr": return `${AX(`${q.z.l} = ${q.z.r}`)}. ${sQ("What do the two parts share?")}`; case "qk": return `${E} and ${AX(R.x)}. ${sQ("Which one is quicker?")}`; case "mq": return `${E} and ${AX(R.x)}. ${sQ("Which number makes each one easy?")}`;
    } return "";
  }
  const CT = { gs:["Count them two ways", "Across, and then down."], ds:["Groups with some taken off", "How many times is it taken off?"], gm:["Which one is the same?", "Say what you think, and then test it."], gw:["What is in every group?", "Say why before you expand."], ws:["Find the slip", "Test it with a number."], lo:["A letter outside", "You can’t count the rows this time."], ng:["A minus outside", "Think about opposites."], ec:["Brackets, and then some more", "Look for like terms."], em:["Expand, then collect", "Say what you think, and then test it."], eo:["A number, and some groups", "Say why before you start."], e2:["Two sets of groups", "Count them all."], tw:["Two rectangles into one", "What do they share?"], sr:["Two parts, one rectangle", "Which side is the same?"], qk:["Two ways to work it out", "It depends on the number."], mq:["You choose the number", "Make each one easy to work out."] };
  function cardParts(){ const q = S.q, R = S.R, T = CT[q.k]; return { t:T[0], s:TAG[q.tab], slot:`<div class="prb">${qLine(q, R)}</div>`, fig:q.k === "gs" || q.k === "ds" ? cardFig(440, 170, 10.5) : "", note:T[1] }; }
  let stSig = "";
  function showStory(){ const live = isS(S.step, "live"), h = live ? liveStory() : (letQ(), qLine(S.q, S.R)); if(h === stSig) return; stSig = h; $("storyBar").innerHTML = `<div class="stV on">${NB(h)}</div>`; }

  /* =====================================================================
     EXPLORE
     ===================================================================== */
  const xOf = (c, l) => `${c === 1 ? "" : c}${l}`;
  /* the expression on the board in Explore, and what it comes to */
  function lvE(L){
    const t = S.set.tab; if(t === 1) return br1(L.m, "x", L.a, L.c); if(t === 2) return `${L.o === "x" ? "x" : L.o === "neg" ? `−${L.m}` : L.m === 1 ? "" : L.m}(x ${L.s} ${L.a})`;
    if(t === 3) return `${br1(L.m, "x", L.a)}${L.c ? ` + ${xOf(L.c, "x")}` : ""}${L.d ? ` + ${L.d}` : ""}`; return L.sh ? `${xOf(L.p, "x")} + ${xOf(L.q, "x")}` : `${L.n}x + ${L.n * L.a}`;
  }
  const lvX = L => poS(exB(readB(lvE(L)))), lvO = L => S.set.tab === 4 ? L.sh ? xOf(L.p + L.q, "x") : `${L.n}(x + ${L.a})` : poS(colT(exB(readB(lvE(L))))), lvV = L => vA(lvE(L), { x:L.x }), lvLo = L => S.set.tab === 2 ? L.s === "−" ? L.a : L.o === "x" ? 1 : 0 : S.set.tab === 4 && L.sh ? 1 : 0, lvHi = L => S.set.tab === 2 && L.o === "x" ? 8 : 10;
  /* nothing is taken off that isn’t there, and the rows have to fit */
  function fixL(L){ if(S.set.tab === 2){ if(L.o === "neg" && !S.set.neg) L.o = "n"; if(L.o === "neg"){ L.s = "+"; if(L.m > 3) L.m = 3; } } if(S.set.tab === 3){ while(L.m + Math.max(L.c, L.d ? 1 : 0) > 8) L.c--; if(!L.c && !L.d) L.d = 1; } if(S.set.tab === 4 && L.p + L.q > 12) L.q = Math.max(1, 12 - L.p); L.x = clamp(L.x, lvLo(L), lvHi(L)); return L; }
  function firstLive(){
    const q = S.q, t = q.tab, R = S.R, B = R.B && R.B.find(z => z.P), P = B && B.P, nb = B && !Object.keys(B.o.v).length, m = nb ? clamp(Math.abs(B.o.p), 1, 6) : 3, a = P && P[1] && !Object.keys(P[1].v).length ? P[1].p : 4, ax = clamp(Math.abs(a), 1, 9);
    if(t === 1) return fixL({ m, c:P && P[0].v ? clamp(P[0].p, 1, 3) : 1, a:ax, x:5, v:0, nm:0, ch:null }); if(t === 2) return fixL({ o:q.k === "ng" ? "neg" : nb ? "n" : "x", m, s:a < 0 ? "−" : "+", a:clamp(ax, 1, 6), x:q.k === "ng" ? 5 : 6, v:0, nm:0, ch:null });
    if(t === 3){ const lt = (R.B || []).filter(z => z.t && z.sg > 0), c = lt.find(z => Object.keys(z.t.v).length), d = lt.find(z => !Object.keys(z.t.v).length); if(q.k === "e2") return fixL({ m:clamp(q.p, 1, 4), a:ax, c:clamp(q.r, 1, 4), d:q.b > 0 && q.r * q.b <= 9 ? q.r * q.b : 0, x:5, v:0, nm:0, ch:null }); return fixL({ m:clamp(m, 1, 4), a:ax, c:c ? clamp(c.t.p, 0, 4) : 0, d:d ? clamp(d.t.p, 0, 9) : 0, x:5, v:0, nm:0, ch:null }); }
    const z = q.k === "sr" ? q.z : null, sh = z ? z.W.every(w => typeof w === "number") : q.k === "tw"; return fixL({ sh:sh ? 1 : 0, p:sh ? clamp(z ? z.W[0] : q.p, 1, 9) : 7, q:sh ? clamp(z ? z.W[1] : q.q, 1, 9) : 3, n:!sh && z && isN(z.H) ? clamp(+z.H, 1, 6) : clamp(q.m || q.s || 3, 1, 6), a:!sh && z && typeof z.W[1] === "number" ? clamp(z.W[1], 1, 9) : clamp(q.a || 4, 1, 9), x:5, v:0, nm:0, ch:null });
  }
  function needLive(){ if(S.live && S.live.key === qKey) return S.live; S.live = Object.assign({ key:qKey }, firstLive()); return S.live; }
  function liveSt(L){
    const t = S.set.tab, e = lvE(L), x = lvX(L), o = lvO(L), Z = { x:L.x }, hi = lvHi(L), ex = { M:{ x:hi }, num:L.nm ? 1 : 0, sl:{ lo:lvLo(L), hi }, hand:1, ctR:t === 3 ? 0 : 1 }, tv = (l, s) => L.nm ? [`${l} = ${pS(l, Z)} = ${N(lvV(L))}`, "g"] : s; LET2.clear();
    if(t === 4){ const W = L.sh ? [L.p, L.q] : ["x", L.a], H = L.sh ? "x" : String(L.n), nV = w => typeof w === "string" ? L.nm ? N(L.x) : w : N(w), ct = W.map((w, i) => [i, nV(w), ""]), ar = W.map(w => L.nm ? N((L.sh ? L.x : L.n) * (typeof w === "string" ? L.x : w)) : p2x(H, w)); return rc2(H, W, Z, Object.assign(ex, { hl:nV(L.sh ? "x" : L.n), ct }, L.v ? { tx:[tv(o, [`${e} = ${o}`, "g"])] } : { ga:1, ar, tx:[tv(e, e)] })); }
    if(t === 2 && L.o === "x"){ const T = exB(readB(e)), nV = s => L.nm ? N(vA(s, Z)) : s; return Object.assign(rcQ(e, Z, ex), { hl:nV("x"), ct:ctT(readB(e)[0].P).map(c => [c[0], nV(c[1]), c[2]]) }, L.v ? { ar:T.map(y => (y.p < 0 ? MINUS : "") + nV(tmS(y, 1))), tx:[tv(x, [`${e} = ${x}`, "g"])] } : { tx:[tv(e, e)] }); }
    if(t === 2 && L.o === "neg"){ const G = rowG(e); return rwQ(G, Z, Object.assign(ex, { zr:1, ctR:0 }, L.v ? { fl:1, ga:1, cb:L.nm ? [[0, N(-L.m * L.x)], [1, N(-L.m * L.a)]] : [[0, `−${xOf(L.m, "x")}`], [1, `−${L.m * L.a}`]], tx:[tv(x, [`${e} = ${x}`, "g"])] } : { tx:[`${br1(L.m, "x", L.a)}`] })); }
    const G = rowG(e), one = (L.nm ? lbS(G, Z) : lbS(G)), wl = wlS(G, { x:10 });
    if(t === 3) return rwQ(G, Z, Object.assign(ex, { wl }, L.v === 2 ? { ga:1, cb:cbT(G, L.nm ? Z : null), tx:[tv(o, [`${e} = ${o}`, "g"])] } : { lb:one, tx:[tv(L.v ? x : e, L.v ? [`${e} = ${x}`, "g"] : e)] }));
    return rwQ(G, Z, Object.assign(ex, { wl:"6 groups of 3x + 9" }, L.v ? {} : ctD(G, Z, { num:L.nm }), L.v === 1 ? { ga:1, cb:cbT(G, L.nm ? Z : null), tx:[tv(x, [`${e} = ${x}`, "g"])] } : L.v === 2 ? { cl:1, hl:String(L.m), ct:ctT(G.B[0].P).map(c => [c[0], L.nm ? N(vA(c[1], Z)) : c[1], c[2]]), ar:exB(G.B).map(y => (y.p < 0 ? MINUS : "") + (L.nm ? N(vA(tmS(y, 1), Z)) : tmS(y, 1))), tx:[tv(e, [`${e} = ${x}`, "g"])] } : { lb:one, tx:[tv(e, e)] }));
  }
  function liveStory(){ const L = needLive(), t = S.set.tab, e = lvE(L); LET2.clear(); return `${AX(e)}. ${sQ(t === 4 ? "What do the two parts share?" : t === 3 ? "How short can it be?" : t === 2 && L.o === "x" ? "What are the two parts?" : "How many ways can you count it?")}`; }
  const seg2 = (act, opts, cur, cls) => `<div class="${cls || "sgB"}">${opts.map(([v, w]) => `<button type="button" class="ovChip${v === cur ? " on" : ""}" data-act="${act}" data-v="${v}" aria-pressed="${v === cur}">${w}</button>`).join("")}</div>`;
  const gchip = (act, words, on, dis) => `<button type="button" class="ovChip${on ? " on" : ""}" data-act="${act}" data-v="1" aria-pressed="${!!on}"${dis ? " disabled" : ""}>${words}</button>`;
  function liveCard(){
    const L = needLive(), t = S.set.tab, c = L.ch; LET2.clear(); const done = !!(c && c.chk(L)), X = LX("x"), v = N(lvV(L)), lt = seg2("nm", [[0, "Letters"], [1, "Numbers"]], L.nm, "sgB sm3"), xs = stepr("x", `${X} is`, L.x, L.x <= lvLo(L), L.x >= lvHi(L)); let h = "";
    if(t === 1) h = `${stepr("m", "Groups", L.m, L.m <= 1, L.m >= 6)}${stepr("c", `${X}’s in each`, L.c, L.c <= 1, L.c >= 3)}${stepr("a", "Number in each", L.a, L.a <= 1, L.a >= 9)}${xs}${seg2("v", [[0, "Rows"], [1, "Columns"], [2, "Rectangle"]], L.v, "sgB sm3")}${lt}${vsay(`${AX(lvE(L))} and ${AX(lvX(L))} are both ${v}`, "good")}`;
    else if(t === 2) h = `<div class="lab4">Outside the brackets</div>${seg2("o", [["n", "A number"], ["x", X], ...(S.set.neg ? [["neg", "A minus"]] : [])], L.o, "sgB sm3")}${L.o === "x" ? "" : stepr("m", "Groups", L.m, L.m <= 1, L.m >= (L.o === "neg" ? 3 : 6))}${L.o === "neg" ? "" : seg2("s", [["+", "+"], ["−", "−"]], L.s)}${stepr("a", L.s === "−" ? "Taken off each" : "Number in each", L.a, L.a <= 1, L.a >= 6)}${xs}${seg2("v", L.o === "x" ? [[0, "The sides"], [1, "The parts"]] : L.o === "neg" ? [[0, "The groups"], [1, "The opposite"]] : [[0, "Rows"], [1, "Columns"], [2, "Rectangle"]], L.v, "sgB sm3")}${lt}${vsay(`${AX(lvE(L))} and ${AX(lvX(L))} are both ${v}`, "good")}`;
    else if(t === 3) h = `${stepr("m", "Groups", L.m, L.m <= 1, L.m >= 4)}${stepr("a", "Number in each", L.a, L.a <= 1, L.a >= 9)}${stepr("c", `More ${X}’s`, L.c, L.c <= 0 || L.c === 1 && !L.d, L.c >= 4)}${stepr("d", "Another number", L.d, L.d <= 0 || L.d === 1 && !L.c, L.d >= 9)}${xs}${seg2("v", [[0, "As it is"], [1, "Expanded"], [2, "Collected"]], L.v, "sgB sm3")}${lt}${vsay(`All three are ${v}`, "good")}`;
    else h = `${seg2("sh", [[1, `Share ${X}`], [0, "Share a number"]], L.sh, "sgB sm3")}${L.sh ? stepr("p", `First ${X}’s`, L.p, L.p <= 1, L.p >= 9 || L.p + L.q >= 12) + stepr("q", `More ${X}’s`, L.q, L.q <= 1, L.q >= 9 || L.p + L.q >= 12) : stepr("n", "Number they share", L.n, L.n <= 1, L.n >= 6) + stepr("a", "The other side", L.a, L.a <= 1, L.a >= 9)}${xs}${seg2("v", [[0, "Two parts"], [1, "One rectangle"]], L.v, "sgB sm3")}${lt}${vsay(`${AX(lvE(L))} and ${AX(lvO(L))} are both ${v}`, "good")}`;
    return `${h}${chalB(L, c && c.h, done, "")}`;
  }
  /* things to do. Every one can be met: the test plays them all */
  const CH = {
    1:[() => { const [p, k] = pick([[6, 12], [4, 12], [8, 16], [6, 18], [12, 12]]); return { h:`Find brackets that expand to <b>${AX(`${p}x + ${k}`)}</b>. There is more than one way.`, chk:L => L.m > 1 && L.m * L.c === p && L.m * L.a === k }; }, () => { const v = pick([24, 30, 36]); return { h:`Make both of them worth <b>${v}</b>, with more than 1 group.`, chk:L => L.m > 1 && lvV(L) === v }; }, () => ({ h:"Slide until the two columns are <b>worth the same</b>.", chk:L => L.c * L.x === L.a }), () => { const k = pick([15, 20, 24]); return { h:`Make a column of numbers that comes to <b>${k}</b>, with more than 1 group.`, chk:L => L.m > 1 && L.m * L.a === k }; }],
    2:[() => { const [p, k] = pick([[4, 12], [3, 6], [5, 20], [6, 6]]); return { h:`Make brackets that expand to <b>${AX(`${p}x − ${k}`)}</b>.`, chk:L => L.o === "n" && L.s === "−" && L.m === p && L.m * L.a === k }; }, () => { const k = pick([2, 3, 4, 6]); return { h:`Make brackets that expand to <b>${AX(`x^2 + ${k}x`)}</b>.`, chk:L => L.o === "x" && L.s === "+" && L.a === k }; }, () => ({ h:"Take some off each group, and make it all worth <b>0</b>.", chk:L => L.s === "−" && lvV(L) === 0 }), () => { const v = pick([24, 40]); return { h:`Put ${LX("x")} outside, and make it worth <b>${v}</b>.`, chk:L => L.o === "x" && lvV(L) === v }; }],
    3:[() => { const [p, k] = pick([[5, 9], [6, 10], [4, 11]]); return { h:`Make <b>${AX(`${p}x + ${k}`)}</b> in the end, with at least 2 groups.`, chk:L => L.m > 1 && L.m + L.c === p && L.m * L.a + L.d === k }; }, () => { const v = pick([30, 34, 40]); return { h:`Make it worth <b>${v}</b>, with at least 2 groups.`, chk:L => L.m > 1 && lvV(L) === v }; }, () => ({ h:`Make one where the number at the end is <b>12</b>, and none of it is on its own at the start.`, chk:L => !L.d && L.m * L.a === 12 }), () => { const p = pick([5, 6]); return { h:`Finish with <b>${p} ${LX("x")}’s</b>, and only <b>2</b> of them in the groups.`, chk:L => L.m === 2 && L.m + L.c === p }; }],
    4:[() => { const v = pick([10, 12]); return { h:`Make two parts that join to make <b>${AX(`${v}x`)}</b>.`, chk:L => !!L.sh && L.p + L.q === v }; }, () => { const [n, a] = pick([[4, 6], [5, 3], [6, 2], [3, 7]]); return { h:`Make <b>${AX(`${n}x + ${n * a}`)}</b>, and join it into one rectangle.`, chk:L => !L.sh && L.n === n && L.a === a && L.v === 1 }; }, () => ({ h:"Share a number, and slide until the two parts are <b>the same size</b>.", chk:L => !L.sh && L.x === L.a }), () => { const v = pick([36, 48, 60]); return { h:`Make a rectangle worth <b>${v}</b>.`, chk:L => lvV(L) === v }; }]
  };
  function newChal(L){ const P = CH[S.set.tab]; for(let i = 0; i < 60; i++){ const c = pick(P)(L); if(c && c.h && !(L.ch && L.ch.h === c.h) && !c.chk(L)) return c; } return null; }
  function liveTo(L, l, v){ if(L[l] === v) return; L[l] = v; }
  function onAct(act, v){
    if(act === "kn"){ if(!canSl()) return; const [l, d] = v.split(","), Z = G.sl, now = isS(S.step, "live") ? null : fdOf(ST[S.step].id).L[l]; if(now != null) slTo(l, now + +d * (Z.st || 1)); draw(); return; }
    if(!liveOn() || !isS(S.step, "live")) return; const t = S.set.tab, L = needLive(), A = liveSt(L); REST.clear(); S.lm = null; let ms = 450; const st = (k, a, b) => { L[k] = clamp(L[k] + +v, a, b); };
    if(act === "chal") L.ch = newChal(L); else if(act === "x"){ L.x = clamp(L.x + +v, lvLo(L), lvHi(L)); ms = 260; } else if(act === "nm") L.nm = +v; else if(act === "v"){ L.v = +v; ms = 1200; }
    else if(t === 1){ if(act === "m") st("m", 1, 6); else if(act === "c") st("c", 1, 3); else if(act === "a") st("a", 1, 9); }
    else if(t === 2){ if(act === "o"){ L.o = v; if(v !== "n" && L.v === 2) L.v = 1; } else if(act === "m") st("m", 1, 6); else if(act === "s") L.s = v; else if(act === "a") st("a", 1, 6); }
    else if(t === 3){ if(act === "m") st("m", 1, 4); else if(act === "a") st("a", 1, 9); else if(act === "c") st("c", 0, 4); else if(act === "d") st("d", 0, 9); }
    else { if(act === "sh") L.sh = +v; else if(act === "p") st("p", 1, 9); else if(act === "q") st("q", 1, 9); else if(act === "n") st("n", 1, 6); else if(act === "a") st("a", 1, 9); }
    fixL(L);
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
      get AXB(){ return AXB; },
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
      get NUM(){ return NUM; },
      get NW(){ return NW; },
      get N_(){ return N_; },
      get O(){ return O; },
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
      get SENT(){ return SENT; },
      get SET0(){ return SET0; },
      get SQ(){ return SQ; },
      get SR(){ return SR; },
      get ST(){ return ST; },
      get STEPS(){ return STEPS; },
      get STOP(){ return STOP; },
      get STORE(){ return STORE; },
      get T10(){ return T10; },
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
      get aB(){ return aB; },
      get abV(){ return abV; },
      get absR(){ return absR; },
      get alph(){ return alph; },
      get an(){ return an; },
      get anL(){ return anL; },
      get arS(){ return arS; },
      get arT(){ return arT; },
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
      get axS2(){ return axS2; },
      get axT(){ return axT; },
      get axT0(){ return axT0; },
      get axW(){ return axW; },
      get barP(){ return barP; },
      get blS(){ return blS; },
      get blend(){ return blend; },
      get boxAt(){ return boxAt; },
      get boxOf(){ return boxOf; },
      get boxR(){ return boxR; },
      get br1(){ return br1; },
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
      get cbT(){ return cbT; },
      get chalB(){ return chalB; },
      get chip(){ return chip; },
      get chips(){ return chips; },
      get chipsOf(){ return chipsOf; },
      get chkA(){ return chkA; },
      get clamp(){ return clamp; },
      get closeUp(){ return closeUp; },
      get cmpQ(){ return cmpQ; },
      get cmpT(){ return cmpT; },
      get coefA(){ return coefA; },
      get colT(){ return colT; },
      get ctD(){ return ctD; },
      get ctT(){ return ctT; },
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
      get dynText(){ return dynText; },
      get ease(){ return ease; },
      get easeOf(){ return easeOf; },
      get endsF(){ return endsF; },
      get eqP(){ return eqP; },
      get eqQ(){ return eqQ; },
      get eqS(){ return eqS; },
      get eqV(){ return eqV; },
      get esc(){ return esc; },
      get exB(){ return exB; },
      get exQ(){ return exQ; },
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
      get fixL(){ return fixL; },
      get frN(){ return frN; },
      get fracS(){ return fracS; },
      get fracW(){ return fracW; },
      get frame(){ return frame; },
      get gBtn(){ return gBtn; },
      get gcd(){ return gcd; },
      get gcdT(){ return gcdT; },
      get gchip(){ return gchip; },
      get glide(){ return glide; },
      get grows(){ return grows; },
      get grp(){ return grp; },
      get handDown(){ return handDown; },
      get handMove(){ return handMove; },
      get handUp(){ return handUp; },
      get hasFr(){ return hasFr; },
      get hdlS(){ return hdlS; },
      get hex3(){ return hex3; },
      get hitB(){ return hitB; },
      get hsh(){ return hsh; },
      get idAt(){ return idAt; },
      get inp(){ return inp; },
      get isBin(){ return isBin; },
      get isHex(){ return isHex; },
      get isInt(){ return isInt; },
      get isN(){ return isN; },
      get isNumA(){ return isNumA; },
      get isOp(){ return isOp; },
      get isS(){ return isS; },
      get isV(){ return isV; },
      get jcp(){ return jcp; },
      get jnT(){ return jnT; },
      get lastStep(){ return lastStep; },
      get lastSvg(){ return lastSvg; },
      get layT(){ return layT; },
      get layoutBoard(){ return layoutBoard; },
      get lbS(){ return lbS; },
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
      get lotsA(){ return lotsA; },
      get ltS(){ return ltS; },
      get ltc(){ return ltc; },
      get ltw(){ return ltw; },
      get lvE(){ return lvE; },
      get lvHi(){ return lvHi; },
      get lvLo(){ return lvLo; },
      get lvO(){ return lvO; },
      get lvV(){ return lvV; },
      get lvX(){ return lvX; },
      get lw(){ return lw; },
      get mL(){ return mL; },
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
      get mkNg(){ return mkNg; },
      get money(){ return money; },
      get moved(){ return moved; },
      get ms(){ return ms; },
      get mt(){ return mt; },
      get mxH(){ return mxH; },
      get nOf(){ return nOf; },
      get near(){ return near; },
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
      get note0(){ return note0; },
      get nrT(){ return nrT; },
      get nth(){ return nth; },
      get numV(){ return numV; },
      get nwS(){ return nwS; },
      get okQ(){ return okQ; },
      get okT(){ return okT; },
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
      get p2x(){ return p2x; },
      get pN(){ return pN; },
      get pS(){ return pS; },
      get partN(){ return partN; },
      get partW(){ return partW; },
      get pcsA(){ return pcsA; },
      get pctT(){ return pctT; },
      get pg(){ return pg; },
      get pgS(){ return pgS; },
      get pick(){ return pick; },
      get pick17(){ return pick17; },
      get pick2(){ return pick2; },
      get plE(){ return plE; },
      get plS(){ return plS; },
      get plain(){ return plain; },
      get plotAt(){ return plotAt; },
      get poS(){ return poS; },
      get prS(){ return prS; },
      get preS(){ return preS; },
      get putA(){ return putA; },
      get qLine(){ return qLine; },
      get qSig(){ return qSig; },
      get r6(){ return r6; },
      get rat(){ return rat; },
      get ratH(){ return ratH; },
      get ratT(){ return ratT; },
      get rawS(){ return rawS; },
      get rc2(){ return rc2; },
      get rcQ(){ return rcQ; },
      get rcS(){ return rcS; },
      get readB(){ return readB; },
      get readNum(){ return readNum; },
      get readT(){ return readT; },
      get reduceMotion(){ return reduceMotion; },
      get renderBoard(){ return renderBoard; },
      get renderOverlay(){ return renderOverlay; },
      get renderSprite(){ return renderSprite; },
      get resFor(){ return resFor; },
      get rightA(){ return rightA; },
      get ringL(){ return ringL; },
      get rnd(){ return rnd; },
      get rodS(){ return rodS; },
      get roomK(){ return roomK; },
      get rowG(){ return rowG; },
      get runStep(){ return runStep; },
      get rv(){ return rv; },
      get rwL(){ return rwL; },
      get rwQ(){ return rwQ; },
      get rwS(){ return rwS; },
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
      get sgA(){ return sgA; },
      get shS(){ return shS; },
      get showStory(){ return showStory; },
      get shufBy(){ return shufBy; },
      get shuffle(){ return shuffle; },
      get signed(){ return signed; },
      get skK(){ return skK; },
      get slAt(){ return slAt; },
      get slTo(){ return slTo; },
      get slideD(){ return slideD; },
      get slideX(){ return slideX; },
      get spW(){ return spW; },
      get stA(){ return stA; },
      get stN(){ return stN; },
      get stS(){ return stS; },
      get stSig(){ return stSig; },
      get stepr(){ return stepr; },
      get stepsE2(){ return stepsE2; },
      get stepsEc(){ return stepsEc; },
      get stepsEm(){ return stepsEm; },
      get stepsEo(){ return stepsEo; },
      get stepsFor(){ return stepsFor; },
      get stepsGm(){ return stepsGm; },
      get stepsGs(){ return stepsGs; },
      get stepsGw(){ return stepsGw; },
      get stepsLo(){ return stepsLo; },
      get stepsMq(){ return stepsMq; },
      get stepsNg(){ return stepsNg; },
      get stepsQk(){ return stepsQk; },
      get stepsSr(){ return stepsSr; },
      get stepsTw(){ return stepsTw; },
      get stepsWs(){ return stepsWs; },
      get stopLive(){ return stopLive; },
      get stripS(){ return stripS; },
      get sumS(){ return sumS; },
      get tB(){ return tB; },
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
      get tmC(){ return tmC; },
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
      get vA(){ return vA; },
      get vB(){ return vB; },
      get vL(){ return vL; },
      get vT1(){ return vT1; },
      get verdict(){ return verdict; },
      get voteWas(){ return voteWas; },
      get vs(){ return vs; },
      get vsay(){ return vsay; },
      get wN(){ return wN; },
      get wake(){ return wake; },
      get wasL(){ return wasL; },
      get wd(){ return wd; },
      get when(){ return when; },
      get wholeS(){ return wholeS; },
      get wkA(){ return wkA; },
      get wkC(){ return wkC; },
      get xOf(){ return xOf; },
      get xx(){ return xx; }
  };
})(HOOK);
ENG.wg = (function(HOOK){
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
     WHAT GOES INTO EVERY TERM?: settings
     ===================================================================== */
  const STORE = "mmt.whatGoesIn.v1";
  const TABS = [1, 2, 3, 4];
  const TAG = { 1:"Made of", 2:"Equal rows", 3:"A letter too", 4:"Finished?" };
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
  function rwL(Z, b, L, u){
    const Wd = p => p.l ? (Z.W && Z.W[p.l] != null ? Z.W[p.l] : L[p.l]) : p.n, big = Object.assign({}, L, Z.M || {}), Wm = p => p.l ? (Z.W && Z.W[p.l] != null ? Z.W[p.l] : big[p.l]) : p.n, P = Z.P, nR = Math.max(...P.map(p => p.r)) + 1, nC = Math.max(...P.map(p => p.c)) + 1, col = (w, neg) => Array.from({ length:nC }, (_, c) => Math.max(0, ...Array.from({ length:nR }, (_, r) => P.filter(p => p.r === r && p.c === c && !!p.neg === neg).reduce((a, p) => a + w(p), 0)))), own = Array.from({ length:nC }, (_, c) => P.some(p => p.c === c && !p.neg)), cw = Array.from({ length:nC }, (_, c) => own[c] ? col(Wd, false)[c] : col(Wd, true)[c]), cm = Array.from({ length:nC }, (_, c) => own[c] ? col(Wm, false)[c] : col(Wm, true)[c]);
    const gp = u * 2.6, wL = Z.wl ? txW(plain(Z.wl), u * 1.18, "ui") + u * 1.9 : Z.hl ? u * 2.6 : u * .6, wR = Z.wr ? txW(plain(Z.wr), u * 1.18, "ui") + u * 1.9 : u * .6, tW = cm.reduce((a, c) => a + c, 0), two = Z.zr ? 2 : 1, aw = (b.w - wL - wR) / two - gp * (nC - 1), top = Z.ctR || Z.ct ? u * (Z.hl || Z.H ? 2.3 : 1.9) : u * .3, bot = Z.cb || Z.cbR ? u * 2.2 : u * .3, ah = b.h - top - bot, Hv = Z.H ? /^\d+$/.test(Z.H) ? +Z.H : L[Z.H] : 0, Hm = Z.H ? /^\d+$/.test(Z.H) ? +Z.H : big[Z.H] : 0, px = Math.min(aw / tW, Z.H ? ah / Hm : 99, u * 2.9), ga = Z.ga || 0, cl = Z.cl || 0, ho = Math.min(ah / (nR + (nR - 1) * .3), u * (b.h > b.w ? 3 : 2.4)), hc = Math.min(Math.max(px, u * .9), ah / nR), h = Z.H ? px * Hv : lerp(ho, hc, cl), rg = Z.H ? 0 : lerp(ho * .3, 0, cl);
    /* columns: what is taken off stands on the end of the row, and comes out on its own when the columns are apart */
    const gx = c => own[c] ? 1 : ga; let x = 0; const cx = [], cW = cw.map(c => c * px); cw.forEach((_, c) => { if(c) x += gp * ga * gx(c); cx[c] = x; x += cW[c] * gx(c); }); const W = x, wT = lerp(W, tW * px, 0), tH = nR * h + (nR - 1) * rg, wl0 = Z.lb && Z.lb.length ? wL : Z.hl ? u * 2.6 : u * .6, x0 = Z.zr ? b.x + wL + (b.w - wL - wR) / 2 : b.x + wl0 + Math.max(0, (b.w - wl0 - wR - wT) / 2), y0 = b.y + top + Math.max(0, (ah - tH) / 2), Y = r => y0 + r * (h + rg), sf = Math.cos(Math.PI * (Z.fl || 0));
    const R = P.map((p, i) => { const pre = P.slice(0, i).filter(q => q.r === p.r && q.c === p.c && !!q.neg === !!p.neg).reduce((a, q) => a + Wd(q), 0) * px, w = Wd(p) * px; let xx = cx[p.c] + pre; if(p.neg){ const end = P.filter(q => q.r === p.r && !q.neg).reduce((a, q) => a + Wd(q), 0) * px; xx = lerp(end - w - pre, cx[p.c] + pre, ga); } const a = sf * xx, c = sf * (xx + w); return { x:x0 + Math.min(a, c), y:Y(p.r), w:Math.abs(c - a), h }; });
    const cxx = cx.map((c, i) => own[i] ? c : lerp(cx[i] - cW[i] - Math.max(0, cx[i] - W), c, ga)); return { R, x0, y0, W, tH, px, h, rg, Y, cx:cxx.map((c, i) => x0 + c * sf + (sf < 0 ? -cW[i] : 0)), cW, sf, own, u, nR, wL };
  }
  function rwS(sp, b0, A, B, t, o){
    const op = opO(o), b1 = txR(sp, b0, A, B, t, op), so = lerp(A.sl ? 1 : 0, B.sl ? 1 : 0, t), hL = (Math.max(G.u * .72, 9.5) * 3 + G.u * 1.7) * so, b = { x:b1.x, y:b1.y, w:b1.w, h:b1.h - hL }, u = Math.min(G.u, b.h / 11), L = mixL(A.L, B.L, t), a = rwL(A, b, A === B ? L : A.L, u), c = A === B ? a : rwL(B, b, B.L, u), mx = k => lerp(a[k], c[k], t), sf = Math.cos(Math.PI * lerp(A.fl || 0, B.fl || 0, t)), neg = sf < 0, num = B.num, P = B.P; let g = "", gh = "", hd = lerp(A.cl || A.H ? 1 : 0, B.cl || B.H ? 1 : 0, t), arO = A.ar && B.ar ? 1 : B.ar ? seg(t, .55, 1) : A.ar ? 1 - seg(t, 0, .4) : 0, rwO = A.ar && B.ar ? 0 : B.ar ? 1 - seg(t, 0, .45) : A.ar ? seg(t, .5, 1) : 1;
    if(B.zr){ const zx = mx("x0"), y1 = mx("y0") - u * .7, y2 = mx("y0") + mx("tH") + u * .7; g += `<line x1="${f1(zx)}" y1="${f1(y1)}" x2="${f1(zx)}" y2="${f1(y2)}" stroke="${COL.line}" stroke-width="2.4" stroke-dasharray="1 0"/>`; sp.push(txS("rz", zx, y1 - u * .4, "0", { fs:u * 1.05, c:COL.muted, fix:true, own:true, z:3, o:op })); }
    const gaT = lerp(A.ga || 0, B.ga || 0, t); P.forEach((p, i) => {
      const ka = A.k[i] || "x", kb = B.k[i] || "x", on = lerp(ka === "." ? 0 : 1, kb === "." ? 0 : 1, t); if(on < .02) return; const q = a.R[i], r = c.R[i]; let x = lerp(q.x, r.x, t), w = lerp(q.w, r.w, t); if((A.fl || 0) !== (B.fl || 0)){ const xx = Math.abs((A.fl ? c : a).R[i].x - (A.fl ? c : a).x0), s1 = sf * xx, s2 = sf * (xx + (A.fl ? c : a).R[i].w), z0 = mx("x0"); x = z0 + Math.min(s1, s2); w = Math.abs(s2 - s1); } const y = lerp(q.y, r.y, t), h = lerp(q.h, r.h, t), tk = v => p.neg ? v === "x" || v === "g" ? 1 : 0 : v === "g" ? 1 : 0, gd = lerp(tk(ka), tk(kb), t), ms = lerp(ka === "m" ? 1 : 0, kb === "m" ? 1 : 0, t), rn = lerp(ka === "o" ? 1 : 0, kb === "o" ? 1 : 0, t), C = neg ? ["#ffedd5", "#ea580c", "#9a3412"] : p.l ? LTC[ltc(p.l)] : LTC.n, sol = 1 - Math.max(gd, ms);
      g += `<g opacity="${on.toFixed(2)}">`; if(sol > .02) g += `<g opacity="${sol.toFixed(2)}">${boxR(x, y, w, h, C)}</g>`;
      /* one line for each 1, when it is numbers */
      const v = p.l ? L[p.l] : p.n; if((num || !p.l) && isInt(r6(v)) && w / v > 5 && !(B.W && p.l) && sol > .5) for(let j = 1; j < v; j++) g += `<line x1="${f1(x + w * j / v)}" y1="${f1(y + 2)}" x2="${f1(x + w * j / v)}" y2="${f1(y + h - 2)}" stroke="${C[1]}" stroke-width="1" opacity="${(.22 * on).toFixed(2)}"/>`;
      if(B.H && (num || /^\d+$/.test(B.H))){ const hv = /^\d+$/.test(B.H) ? +B.H : L[B.H]; if(isInt(r6(hv)) && h / hv > 5) for(let j = 1; j < hv; j++) g += `<line x1="${f1(x + 2)}" y1="${f1(y + h * j / hv)}" x2="${f1(x + w - 2)}" y2="${f1(y + h * j / hv)}" stroke="${C[1]}" stroke-width="1" opacity=".22"/>`; }
      if(gd > .02){ let s = ""; for(let z = 4; z < w + h; z += 8){ const xa = Math.max(0, z - h), xb = Math.min(w, z); s += `<line x1="${f1(x + xb)}" y1="${f1(y + z - xb)}" x2="${f1(x + xa)}" y2="${f1(y + z - xa)}" stroke="#f87171" stroke-width="1.4"/>`; } g += `<g opacity="${gd.toFixed(2)}">${p.neg ? `<rect x="${f1(x + 1)}" y="${f1(y + 1)}" width="${f1(Math.max(.5, w - 2))}" height="${f1(Math.max(.5, h - 2))}" fill="#fff5f5" opacity=".86"/>` : ""}${s}${boxR(x, y, w, h, ["none", COL.red], { d:"5 3", sw:2 })}</g>`; }
      if(ms > .02) g += `<g opacity="${ms.toFixed(2)}">${boxR(x, y, w, h, ["#fff5f5", COL.red], { d:"6 4", sw:2 })}</g>`; if(rn > .02) gh += `<rect x="${f1(x - 1)}" y="${f1(y - 1)}" width="${f1(w + 2)}" height="${f1(h + 2)}" rx="5" fill="none" stroke="#ea580c" stroke-width="3.2" opacity="${rn.toFixed(2)}"/>`; g += "</g>";
      const lo = on * rwO * (B.H || A.H ? 0 : 1), s0 = p.l ? num ? vs(L[p.l], 1) : `~${p.l}~` : vs(p.n), s = (neg ? MINUS : "") + s0, fs = Math.min(h * .66, u * 1.3, w * .62); const tw = txW(p.l && !num ? p.l : s, fs), ng = !p.neg && B.k[i] !== "m" && gaT < .6 && P.find((z, j) => z.neg && z.r === p.r && B.k[j] !== "."); let hid = false; if(ng){ const j = P.indexOf(ng), nx = lerp(a.R[j].x, c.R[j].x, t); hid = sf > 0 && x + w / 2 + tw / 2 > nx - 1 && nx >= x && nx < x + w; }
      if(lo > .02 && !hid && fs >= 8.6 && tw < w - 1) sp.push(txS("rt" + i, x + w / 2, y + h / 2 + fs * .35, p.l && !num ? `${neg ? MINUS : ""}~${p.l}~` : s, { fs, c:gd > .5 || ms > .5 ? COL.red : C[2], fix:true, own:true, halo:false, z:3, o:op * lo })); });
    const cl = lerp(A.H ? 0 : A.cl || 0, B.H ? 0 : B.cl || 0, t); if(cl > .6 && !B.H){ const on = seg(cl, .6, 1), y0 = mx("y0"), H = mx("tH"), n = c.nR; c.cW.forEach((_, i) => { if(!c.own[i]) return; const pc = P.find(p => p.c === i && !p.neg), C = pc.l ? LTC[ltc(pc.l)] : LTC.n, x = lerp(a.cx[i], c.cx[i], t), w = lerp(a.cW[i], c.cW[i], t); g += `<g opacity="${on.toFixed(2)}">${boxR(x, y0, w, H, C)}`; for(let j = 1; j < n; j++) g += `<line x1="${f1(x + 2)}" y1="${f1(y0 + H * j / n)}" x2="${f1(x + w - 2)}" y2="${f1(y0 + H * j / n)}" stroke="${C[1]}" stroke-width="1" opacity=".28"/>`; const v = pc.l ? 0 : pc.n; if(v && w / v > 5) for(let j = 1; j < v; j++) g += `<line x1="${f1(x + w * j / v)}" y1="${f1(y0 + 2)}" x2="${f1(x + w * j / v)}" y2="${f1(y0 + H - 2)}" stroke="${C[1]}" stroke-width="1" opacity=".22"/>`; g += "</g>"; }); P.forEach((p, i) => { if(!p.neg) return; const q = a.R[i], r = c.R[i], x = lerp(q.x, r.x, t), w = lerp(q.w, r.w, t); if(i && P.slice(0, i).some(z => z.neg)) return; let h2 = ""; for(let z = 4; z < w + H; z += 8){ const xa = Math.max(0, z - H), xb = Math.min(w, z); h2 += `<line x1="${f1(x + xb)}" y1="${f1(y0 + z - xb)}" x2="${f1(x + xa)}" y2="${f1(y0 + z - xa)}" stroke="#f87171" stroke-width="1.4"/>`; } g += `<g opacity="${on.toFixed(2)}"><rect x="${f1(x + 1)}" y="${f1(y0 + 1)}" width="${f1(Math.max(.5, w - 2))}" height="${f1(H - 2)}" fill="#fff5f5" opacity=".86"/>${h2}${boxR(x, y0, w, H, ["none", COL.red], { d:"5 3", sw:2 })}</g>`; }); }
    sp.push(rawS("rw", g, { z:1, o:op })); if(gh) sp.push(rawS("ro", gh, { z:2, o:op }));
    const two = (k, f) => { const z = Z => Z[k] || [], sm = JSON.stringify(z(A)) === JSON.stringify(z(B)); if(sm) z(B).forEach((q, i) => f(q, i, 1, "", null)); else { if(t < 1) z(A).forEach((q, i) => f(q, i, 1 - seg(t, 0, .35), "a", a)); z(B).forEach((q, i) => f(q, i, t < 1 ? seg(t, .65, 1) : 1, "", null)); } }, X0 = Math.min(a.x0, 9e9), xl = lerp(a.sf < 0 ? a.x0 - a.W : a.x0, c.sf < 0 ? c.x0 - c.W : c.x0, t), xr = xl + mx("W"), Yr = r => lerp(a.Y(r), c.Y(r), t), h = mx("h");
    const brace = (r0, r1, left, words, key, on) => { const y1 = Yr(r0) + 2, y2 = Yr(r1) + h - 2, ym = (y1 + y2) / 2, d = left ? -1 : 1, x = (left ? xl : xr) + d * u * .45, k = Math.min(u * .5, (y2 - y1) / 4); sp.push(rawS("rb" + key, `<path d="M${f1(x)} ${f1(y1)}q${f1(d * k)} 0 ${f1(d * k)} ${f1(k)}V${f1(ym - k)}q0 ${f1(k)} ${f1(d * k)} ${f1(k)}q${f1(-d * k)} 0 ${f1(-d * k)} ${f1(k)}V${f1(y2 - k)}q0 ${f1(k)} ${f1(-d * k)} ${f1(k)}" fill="none" stroke="${COL.soft}" stroke-width="2.2" stroke-linecap="round"/>`, { z:1, o:op * on })); axS2(sp, "rw" + key, x + d * u * 1.1, ym + u * .42, words, u * 1.25, { a:left ? "end" : "start", o:op * on }); };
    two("lb", (q, i, on, c1) => brace(q[0], q[1], true, q[2], "l" + c1 + i, on)); two("rb", (q, i, on, c1) => brace(q[0], q[1], false, q[2], "r" + c1 + i, on));
    const cxM = c1 => lerp(a.cx[c1] + a.cW[c1] / 2, c.cx[c1] + c.cW[c1] / 2, t), yB = mx("y0") + mx("tH"), yT = mx("y0");
    two("cb", (q, i, on, c1) => { const w = lerp(a.cW[q[0]], c.cW[q[0]], t), x = cxM(q[0]); sp.push(rawS("rcb" + c1 + i, `<path d="M${f1(x - w / 2 + 2)} ${f1(yB + u * .3)}v${f1(u * .3)}H${f1(x + w / 2 - 2)}v${f1(-u * .3)}" fill="none" stroke="${q[2] === "r" ? COL.red : COL.soft}" stroke-width="2"/>`, { z:1, o:op * on })); axS(sp, "rcw" + c1 + i, x, yB + u * 1.95, q[1], u * 1.3, { o:op * on, c:q[2] === "g" ? COL.ans : q[2] === "r" ? COL.red : COL.ink }); });
    two("ct", (q, i, on, c1) => { const w = lerp(a.cW[q[0]], c.cW[q[0]], t), x = cxM(q[0]), pc = P.find(p => p.c === q[0]), dn = q[2] === "r", yl = dn ? yB + u * .4 : yT - u * .4, C = dn ? COL.red : pc && pc.l ? LTC[ltc(pc.l)][1] : LTC.n[1]; sp.push(rawS("rtb" + c1 + i, `<line x1="${f1(x - w / 2 + 2)}" y1="${f1(yl)}" x2="${f1(x + w / 2 - 2)}" y2="${f1(yl)}" stroke="${C}" stroke-width="3" stroke-linecap="round"/>`, { z:1, o:op * on })); axS(sp, "rtw" + c1 + i, x, dn ? yB + u * 1.75 : yT - u * .85, q[1], u * 1.25, { o:op * on, c:dn ? COL.red : COL.ink }); });
    const hlO = lerp(A.hl ? 1 : 0, B.hl ? 1 : 0, t); if(hlO > .02) { const w = B.hl || A.hl, H = mx("tH"), C = /[a-z]/.test(w) ? LTC[ltc(/[a-z]/.exec(w)[0])][1] : COL.line; sp.push(rawS("rhb", `<line x1="${f1(xl - u * .45)}" y1="${f1(yT + 2)}" x2="${f1(xl - u * .45)}" y2="${f1(yT + H - 2)}" stroke="${C}" stroke-width="3" stroke-linecap="round"/>`, { z:1, o:op * hlO })); axS(sp, "rhw", xl - u * 1.35, yT + H / 2 + u * .45, w, u * 1.25, { o:op * hlO }); }
    if(arO > .02) (B.ar || A.ar).forEach((s, i) => { if(!s) return; const w = lerp(a.cW[i], c.cW[i], t), H = mx("tH"), rd = c.own[i] ? null : COL.red; let f = Math.min(u * 1.7, H * .7, (w - 4) / axW(s, 1)), xm = cxM(i); const ni = c.own[i] && gaT < .6 && !B.H ? c.own.indexOf(false) : c.own[i] && B.H && gaT < .6 ? c.own.indexOf(false) : -1; if(ni >= 0){ const nw = lerp(a.cW[ni], c.cW[ni], t), rem = w - nw; if(xm + axW(s, f) / 2 > xm - w / 2 + rem - 2){ xm = xm - nw / 2; f = Math.min(f, (rem - 4) / axW(s, 1)); } } if(f > 8.5) axS(sp, "rar" + i, xm, yT + H / 2 + f * .35, s, f, { o:op * arO, c:rd || COL.ink }); });
    (B.gr || []).forEach(r => { const on = (A.gr || []).includes(r) ? 1 : t; sp.push(rawS("rgr" + r, `<rect x="${f1(xl - 4)}" y="${f1(Yr(r) - 4)}" width="${f1(mx("W") + 8)}" height="${f1(h + 8)}" rx="8" fill="none" stroke="#ea580c" stroke-width="3.2"/>`, { z:2, o:op * on })); });
    if(B.W) sp.push(txS("rns", b.x + b.w - u * .3, b.y + b.h - u * .1, "Not to scale", { fs:Math.max(u * .78, 9.5), a:"end", cls:"ui", c:COL.muted, fix:true, own:true, halo:false, z:3, o:op }));
    if(so > .02){ const Z = B.sl || A.sl, W = Math.min(b.w - G.u * 4, G.u * 28), F = nlF(b.x + (b.w - W) / 2, b.x + (b.w + W) / 2, b1.y + b1.h - G.u * 1.6, Z.lo, Z.hi), kn = lineS(sp, "rsl", F, { L:Z.only ? { [Z.only]:L[Z.only] } : L, o:op * seg(so, .4, 1), hand:!G.card && B.hand }); if(!G.card && t >= 1 && B.sl) G.sl = { F, kn, lo:Z.lo, hi:Z.hi, st:Z.st || 1 }; }
  }
  /* words with some maths in them, beside a brace: "3 groups of `x`" */
  function axS2(sp, key, x, y, s, fs, o){ const P = String(s).split("`"), W = P.map((z, i) => !z ? 0 : i % 2 ? axW(z, fs) : txW(z.trim(), fs * .92, "ui") + (P.length > 1 ? fs * .3 : 0)), tot = W.reduce((a, c) => a + c, 0); let cx = o.a === "end" ? x - tot : x; P.forEach((z, i) => { if(!z) return; if(i % 2) axS(sp, key + i, cx, y, z, fs, { a:"start", o:o.o }); else sp.push(txS(key + i, cx, y, z.trim(), { fs:fs * .92, a:"start", cls:"ui", c:COL.ink, fix:true, own:true, z:3, o:o.o })); cx += W[i]; }); }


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

  const tileC = s => s === "1" ? ["#dcfce7", "#15803d", "#14532d"] : /^\d/.test(s) ? LTC.n : LTC[ltc(s)];
  function tlS(sp, b0, A, B, t, o){
    const op = opO(o), b = txR(sp, b0, A, B, t, op), Q = B.Q, n = Q.length, u = Math.min(G.u * (b.h > b.w ? 1.15 : n > 1 ? 1.4 : 1.6), b.h / (n * 3.6 + 2.4)), lab = B.lab || [], sg = B.sg || [], st = Z => Z.st || 0, F = Z => Z.f || Q.map(() => []), MS = Z => Z.ms || Q.map(() => []), kf = Z => Math.max(0, ...F(Z).map((f, i) => f.length + MS(Z)[i].length));
    /* on a narrow screen the words at each side give way before the tiles get too small to read */
    const n0 = Math.max(...Q.map(q => q.length)) + lerp(A.nb || 0, B.nb || 0, t) + (n > 1 ? 1.7 : 1.3), sz = fs => { const eqW = txW("=", fs) + u * .8, wS = n > 1 ? txW("+", fs) + u * .6 : 0, wL = lab.length ? Math.max(...lab.map(s => axW(s, fs))) + eqW + wS : 0, wr = Z => Z.wr ? axW(Z.wr, fs) + eqW + u * .4 : 0, wR = lerp(wr(A), wr(B), t), W = Math.min((b.w - wL - wR) / n0, u * 3.3); return { fs, eqW, wS, wL, wR, W }; };
    let Z0 = sz(u * 1.35); while(Z0.W * .7 * .84 < 10.4 && Z0.fs > 11.5) Z0 = sz(Z0.fs * .96);
    const { fs, eqW, wS, wL, wR, W } = Z0, h = Math.min(u * 2.5, W * .95), w = W * .7, fT = Math.min(fs, w * .84), gy = h + u * .85, lo = Z => Z.flR || Z.fl ? u * 2 : 0, cy = b.y + (b.h - lerp(lo(A), lo(B), t)) / 2, Y = i => cy + (i - (n - 1) / 2) * gy;
    const tot = n0 * W + wL + wR, xL = b.x + (b.w - tot) / 2 + wL, s3 = lerp(st(A) === 3 ? 1 : 0, st(B) === 3 ? 1 : 0, t), s2 = lerp(st(A) >= 2 ? 1 : 0, st(B) >= 2 ? 1 : 0, t), rg = lerp(st(A) === 1 || A.rgA ? 1 : 0, st(B) === 1 || B.rgA ? 1 : 0, t), gp = Z => st(Z) === 3 && n > 1 ? 1.35 : .95, gapF = lerp(gp(A), gp(B), t);
    const at = (Z, i, j) => { const f = F(Z)[i], k = kf(Z), a = f.indexOf(j); if(st(Z) < 2) return [j, i, a >= 0]; if(a >= 0) return [a, st(Z) === 3 ? (n - 1) / 2 : i, true]; let c = 0; for(let q = 0; q < j; q++) if(!f.includes(q)) c++; return [k + (k ? gp(Z) : 0) + c, i, false]; }, PX0 = c => xL + c * W + W / 2, E0 = Z => { const k = kf(Z), k1 = k + (k ? gp(Z) : 0), mx = Math.max(...Q.map((q, i) => Math.max(1, q.length - F(Z)[i].length))); return [PX0(k1) - W * (n > 1 ? 1.2 : .72), PX0(k1 + mx - 1) + W * .72]; }, mid = Z => { if(st(Z) !== 3) return 0; const e = E0(Z); return b.x + b.w / 2 - ((kf(Z) ? xL + W * .13 : e[0]) + e[1]) / 2; }, xS = lerp(mid(A), mid(B), t), PX = c => PX0(c) + xS;
    if(B.tap) G.tap = [];
    const tile = (key, s, x, y, on, z, dash) => { if(on < .02) return; const C = dash ? ["#fff5f5", COL.red, COL.red] : tileC(s); sp.push(rawS("tl" + key, boxR(x - w / 2, y - h / 2, w, h, C, dash ? { d:"6 4", sw:2 } : null), { z:z || 1, o:op * on }), txS("tm" + key, x, y + fT * .36, /^[a-z]$/.test(s) && !dash ? letB(s) : axB(s), { fs:fT, c:/^[a-z]$/.test(s) && !dash ? null : C[2], fix:true, own:true, halo:false, z:3, o:op * on })); };
    let ring = "";
    Q.forEach((q, i) => {
      q.forEach((s, j) => { const p = at(A, i, j), r = at(B, i, j), lift = Math.sin(Math.PI * t) * (Math.abs(p[0] - r[0]) > .3 && st(A) < 2 !== (st(B) < 2) ? r[2] || p[2] ? -.32 : .32 : 0), x = PX(lerp(p[0], r[0], t)), y = lerp(Y(p[1]), Y(r[1]), t) + lift * gy * (n > 1 ? .6 : 1); tile(`${i}_${j}`, s, x, y, 1, r[2] ? 2 : 1); if(B.tap) G.tap.push({ i, j, x, y, w:W, h }); const on = lerp(p[2] ? 1 : 0, r[2] ? 1 : 0, t) * Math.max(rg, s2); if(on > .02) ring += `<rect x="${f1(x - w / 2 - 1.5)}" y="${f1(y - h / 2 - 1.5)}" width="${f1(w + 3)}" height="${f1(h + 3)}" rx="7" fill="none" stroke="${COL.ans}" stroke-width="2.8" opacity="${on.toFixed(2)}"/>`; });
      /* tiles that a factor needs, and the term hasn’t got */
      const mA = MS(A)[i], mB = MS(B)[i]; (t < 1 && mA.length && !mB.length ? mA : mB).forEach((s, j) => { const Z = mB.length ? B : A, on = mA.length && mB.length ? 1 : mB.length ? seg(t, .5, 1) : 1 - seg(t, 0, .4), c = st(Z) < 2 ? q.length + .25 + j : F(Z)[i].length + j; tile(`m${i}_${j}`, s, PX(c), Y(i), on, 2, 1); });
      /* nothing left is 1 */
      const no = Z => st(Z) >= 2 && F(Z)[i].length === q.length && !MS(Z)[i].length ? 1 : 0, on = no(A) && no(B) ? 1 : no(B) ? seg(t, .55, 1) : no(A) ? 1 - seg(t, 0, .4) : 0; if(on > .02) tile(`o${i}`, "1", PX(kf(no(B) ? B : A) + gapF), Y(i), on, 1);
      /* × between the tiles of one term */
      const tO = (Z, on, k) => { if(on < .02) return; const P = q.map((_, j) => at(Z, i, j)).filter(p => p[1] === i || st(Z) === 3).map(p => p[0]).concat(no(Z) ? [kf(Z) + gp(Z)] : []).sort((a, c) => a - c); let S = ""; for(let c = 0; c + 1 < P.length; c++){ if(st(Z) === 3 && P[c] < kf(Z) && P[c + 1] >= kf(Z)) continue; if(st(Z) === 3 && P[c] < kf(Z) && i || st(Z) === 2 && MS(Z)[i].length && P[c] < kf(Z) && P[c + 1] >= kf(Z)) continue; const x = PX((P[c] + P[c + 1]) / 2), y = st(Z) === 3 && P[c] < kf(Z) ? Y((n - 1) / 2) : Y(i), a = Math.min(W * .055, 4.5); S += `<path d="M${f1(x - a)} ${f1(y - a)}l${f1(2 * a)} ${f1(2 * a)}M${f1(x + a)} ${f1(y - a)}l${f1(-2 * a)} ${f1(2 * a)}" stroke="${COL.line}" stroke-width="2" stroke-linecap="round" fill="none"/>`; } if(S) sp.push(rawS(`tx_${k}${i}`, S, { z:2, o:op * on })); };
      if(st(A) >= 2 === (st(B) >= 2) && st(A) === 3 === (st(B) === 3) && (st(B) < 2 || F(A)[i].join() === F(B)[i].join() && MS(A)[i].join() === MS(B)[i].join())) tO(B, 1, ""); else { if(t < 1) tO(A, 1 - seg(t, 0, .2), "a"); tO(B, t < 1 ? seg(t, .8, 1) : 1, ""); }
      const y = Y(i) + fs * .36, lo = 1 - Math.min(1, s3 * 2); if(lab[i] && lo > .02){ const x = xL - eqW - Math.max(...lab.map(s => axW(s, fs))); axS(sp, "tb" + i, x, y, lab[i], fs, { a:"start", o:op * lo }); sp.push(txS("te" + i, xL - eqW * .5 - u * .1, y, "=", { fs, c:COL.ink, fix:true, own:true, halo:false, z:3, o:op * lo })); if(i && sg[i]) sp.push(txS("ts" + i, x - wS * .62, y, sg[i], { fs, c:COL.ink, fix:true, own:true, halo:false, z:3, o:op * lo })); }
      if(s3 > .02 && i && sg[i]) sp.push(txS("tz" + i, (st(A) === 3 && st(B) === 3 ? lerp(PX(kf(A) + gp(A)), PX(kf(B) + gp(B)), t) : PX(kf(st(B) === 3 ? B : A) + gp(st(B) === 3 ? B : A))) - W * .8, Y(i) + fT * .36, sg[i], { fs:fT, c:COL.ink, fix:true, own:true, halo:false, z:4, o:op * seg(s3, .5, 1) }));
      const rA = (A.rr || [])[i], rB = (B.rr || [])[i], rx = xL + n0 * W + u * .2, one = (s, on, k) => { if(!s || on < .02) return; sp.push(txS("tq" + k + i, rx + eqW * .4, y, "=", { fs, c:COL.ink, fix:true, own:true, halo:false, z:3, o:op * on })); axS(sp, "tr" + k + i, rx + eqW, y, s, fs, { a:"start", o:op * on, c:COL.ans }); }; if(rA === rB) one(rB, 1, ""); else { if(t < 1) one(rA, 1 - seg(t, 0, .35), "a"); one(rB, t < 1 ? seg(t, .65, 1) : 1, ""); }
    });
    if(ring) sp.push(rawS("tring", ring, { z:3, o:op }));
    /* what is taken out is written once, and the brackets hold what is left of every term */
    if(s3 > .02){ const E1 = Z => E0(Z).map(x => x + xS), both = st(A) === 3 && st(B) === 3, e1 = E1(st(B) === 3 ? B : A), e0 = both ? E1(A) : e1, x1 = lerp(e0[0], e1[0], t), x2 = lerp(e0[1], e1[1], t), y1 = Y(0) - h * .72, y2 = Y(n - 1) + h * .72, c = W * .3; sp.push(rawS("tbr", `<path d="M${f1(x1 + c * .3)} ${f1(y1)}Q${f1(x1 - c)} ${f1((y1 + y2) / 2)} ${f1(x1 + c * .3)} ${f1(y2)}M${f1(x2 - c * .3)} ${f1(y1)}Q${f1(x2 + c)} ${f1((y1 + y2) / 2)} ${f1(x2 - c * .3)} ${f1(y2)}" fill="none" stroke="${COL.ink}" stroke-width="3" stroke-linecap="round"/>`, { z:1, o:op * seg(s3, .4, 1) })); }
    const fl = (Z, on, k) => { if(!Z.fl || on < .02) return; const K = kf(Z), xa = xL + xS + W * .13, xb = xL + xS + K * W - W * .13, yy = st(Z) === 3 ? Y((n - 1) / 2) + h * .72 : Y(n - 1) + h * .72; if(st(Z) < 2) return; sp.push(rawS("tfl" + k, `<path d="M${f1(xa)} ${f1(yy)}v${f1(u * .35)}H${f1(xb)}v${f1(-u * .35)}" fill="none" stroke="${COL.ans}" stroke-width="2.4"/>`, { z:1, o:op * on })); axS(sp, "tfw" + k, (xa + xb) / 2, yy + u * 1.95, Z.fl, fs, { o:op * on, c:COL.ans }); };
    if(A.fl === B.fl && st(A) === st(B)) fl(B, 1, ""); else { if(t < 1) fl(A, 1 - seg(t, 0, .35), "a"); fl(B, t < 1 ? seg(t, .65, 1) : 1, ""); }
  }

  /* where each piece of a pile stands: a pile, or dealt into r rows with what is left over underneath */
  const pkW = (K, X, r) => r ? K.reduce((a, [n, l]) => a + Math.floor(n / r) * (l ? X[l] : 1), 0) : 0;
  function pkL(Z){
    const O = [], K = Z.K, X = Z.X, w = l => l ? X[l] : 1, r = Z.r || 0; if(!r){ const R = Z.pr || Math.min(Z.Rm, 5); let x = 0; K.forEach(([n, l]) => { const c = Math.ceil(n / R), rr = Math.ceil(n / c); for(let i = 0; i < n; i++) O.push({ x:x + (i % c) * w(l), y:Math.floor(i / c) + (R - rr) / 2, w:w(l), l }); x += c * w(l) + 1.6; }); return { O, W:x - 1.6, R, lx:0 }; }
    let x = 0, lx = 0; K.forEach(([n, l]) => { const q = Math.floor(n / r); for(let i = 0; i < n; i++) if(i < q * r) O.push({ x:x + Math.floor(i / r) * w(l), y:i % r, w:w(l), l }); else { O.push({ x:lx, y:r + .55, w:w(l), l, left:1 }); lx += w(l) + (l ? .35 : .2); } x += q * w(l); }); return { O, W:Math.max(x, lx), R:r + (lx ? 1.55 : 0), lx, Wr:x };
  }
  function pkS(sp, b0, A, B, t, o){
    const op = opO(o), b = txR(sp, b0, A, B, t, op), u = Math.min(G.u, b.h / 11), a = pkL(A), c = pkL(B), wL = B.wl ? txW(plain(B.wl), u * 1.18, "ui") + u * 1.9 : u * .6, pX = Z => Math.min((b.w - wL - u * .6) / Z.Wm, u * 2.9), pa = pX(A), pc = pX(B), hZ = Z => Math.min(b.h / (Z.Rm * 1.26), u * (b.h > b.w ? 2.8 : 2.3)), ha = hZ(A), hc = hZ(B), h = lerp(ha, hc, t), x0 = (Z, q) => { const wl = Z.lb ? wL : u * .6; return b.x + wl + Math.max(0, (b.w - wl - u * .6 - q.W * pX(Z)) / 2); }, y0 = (q, hq) => b.y + (b.h - q.R * hq * 1.26 + hq * .26) / 2, xa = x0(A, a), xc = x0(B, c), ya = y0(a, ha), yc = y0(c, hc); let g = "";
    c.O.forEach((q, i) => { const p = a.O[i], x = lerp(xa + p.x * pa, xc + q.x * pc, t), lift = p.x !== q.x || p.y !== q.y ? Math.sin(Math.PI * t) * h * .12 : 0, y = lerp(ya + p.y * ha * 1.26, yc + q.y * hc * 1.26, t) - lift, w = lerp(p.w * pa, q.w * pc, t), lf = lerp(p.left ? 1 : 0, q.left ? 1 : 0, t), C = q.l ? LTC[ltc(q.l)] : LTC.n; g += boxR(x, y, w, h, lf > .5 ? ["#fff5f5", COL.red] : C, lf > .5 ? { d:"5 3", sw:2 } : { sw:q.l ? 2 : 1.4 }); if(!q.l) return; const s = B.num ? vs(B.L[q.l], 1) : `~${q.l}~`, fs = Math.min(h * .66, u * 1.3, w * .62); if(fs >= 8.6) sp.push(txS("pk" + i, x + w / 2, y + h / 2 + fs * .35, s, { fs, c:lf > .5 ? COL.red : C[2], fix:true, own:true, halo:false, z:3, o:op })); });
    sp.push(rawS("pk", g, { z:1, o:op }));
    const lft = (Z, q, on, k) => { if(!q.lx || on < .02) return; const X = x0(Z, q) + q.lx * pX(Z) + u * .5, hq = hZ(Z), Yy = y0(q, hq) + ((Z.r || 0) + .55) * hq * 1.26 + hq / 2 + u * .36, s = "left over", room = b.x + b.w - X > txW(s, u * 1.05, "ui"); sp.push(txS("pl" + k, room ? X : x0(Z, q) - u * .5, Yy, s, { fs:u * 1.05, a:room ? "start" : "end", cls:"ui", c:COL.red, fix:true, own:true, z:3, o:op * on })); };
    if((A.r || 0) === (B.r || 0)) lft(B, c, 1, ""); else { if(t < 1) lft(A, a, 1 - seg(t, 0, .35), "a"); lft(B, c, t < 1 ? seg(t, .65, 1) : 1, ""); }
    const lbs = (Z, q, on, k) => { if(!Z.lb || !Z.r || on < .02) return; const X = x0(Z, q), hq = hZ(Z), y1 = y0(q, hq) + 2, y2 = y0(q, hq) + (Z.r - 1) * hq * 1.26 + hq - 2, ym = (y1 + y2) / 2, x = X - u * .45, e = Math.min(u * .5, (y2 - y1) / 4); sp.push(rawS("pb" + k, `<path d="M${f1(x)} ${f1(y1)}q${f1(-e)} 0 ${f1(-e)} ${f1(e)}V${f1(ym - e)}q0 ${f1(e)} ${f1(-e)} ${f1(e)}q${f1(e)} 0 ${f1(e)} ${f1(e)}V${f1(y2 - e)}q0 ${f1(e)} ${f1(e)} ${f1(e)}" fill="none" stroke="${COL.soft}" stroke-width="2.2" stroke-linecap="round"/>`, { z:1, o:op * on })); axS2(sp, "pw" + k, x - u * 1.1, ym + u * .42, Z.lb, u * 1.25, { a:"end", o:op * on }); };
    if(A.lb === B.lb && A.r === B.r) lbs(B, c, 1, ""); else { if(t < 1) lbs(A, a, 1 - seg(t, 0, .35), "a"); lbs(B, c, t < 1 ? seg(t, .65, 1) : 1, ""); }
  }

  function lsS(sp, b0, A, B, t, o){
    const op = opO(o), b = txR(sp, b0, A, B, t, op), P = B.P, n = P.length, u = Math.min(G.u * 1.25, b.h / (n * 2.9 + .5)), fs = u * 1.35, w = Math.max(...P.flat().map(s => axW(s, fs))) + u * 1.7, h = u * 2.3, gy = u * 2.85, cx = b.x + b.w / 2, y0 = b.y + (b.h - n * gy + (gy - h)) / 2, sw = u * 2.2;
    P.forEach((p, i) => { const vis = Z => i < Z.on ? 1 : 0, gap = Z => Z.q && i === Z.on ? 1 : 0, on = lerp(vis(A), vis(B), t), gp = lerp(gap(A), gap(B), t), y = y0 + i * gy, hi = lerp((A.hi || []).includes(i) ? 1 : 0, (B.hi || []).includes(i) ? 1 : 0, t);
      [0, 1].forEach(j => { const x = cx + (j ? sw / 2 : -sw / 2 - w), s = p[j], l = /[a-z]/.exec(s), C = l ? LTC[ltc(l[0])] : LTC.n; if(on > .02){ sp.push(rawS(`ls${i}${j}`, boxR(x, y, w, h, C, hi > .5 ? { sw:3.4 } : null), { z:1, o:op * on })); axS(sp, `lt${i}${j}`, x + w / 2, y + h / 2 + fs * .36, s, fs, { o:op * on, halo:false }); } if(gp > .02) sp.push(rawS(`lg${i}${j}`, boxR(x, y, w, h, ["#fff", "#db2777"], { d:"6 4" }), { z:1, o:op * gp }), txS(`lh${i}${j}`, x + w / 2, y + h / 2 + fs * .36, "?", { fs, c:"#db2777", fix:true, own:true, halo:false, z:3, o:op * gp })); });
      const m = Math.max(on, gp); if(m > .02) sp.push(txS("lx" + i, cx, y + h / 2 + fs * .36, "×", { fs, c:COL.ink, fix:true, own:true, halo:false, z:3, o:op * m })); });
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
  const wkA = (e, L, dp) => `<span class="nw eqn eqE"><span class="nw0">${axH0(putA(e, L))}</span> <span class="nw0">${eqV(vA(e, L), dp == null ? 2 : dp)}</span></span>`, isV = (l, v) => `${AX(l)} is ${vs(v, 2)}`, when = L => { const A = Object.keys(L).map(l => isV(l, L[l])); return A.length > 2 ? `${A.slice(0, -1).join(", ")} and ${A[A.length - 1]}` : A.join(" and "); };
  const NW = ["no", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten", "eleven", "twelve"], wd = n => NW[n] || String(n), LETS = ["n", "x", "k", "t", "y", "w", "m", "h"], alph = l => "abcdefghijklmnopqrstuvwxyz".indexOf(l) + 1, nth = n => `${n}${n % 100 > 10 && n % 100 < 14 ? "th" : { 1:"st", 2:"nd", 3:"rd" }[n % 10] || "th"}`;
  const xx = (s, l) => s.replace(/n/g, l);
  /* a sentence with its maths between backticks; l is the letter that stands in for n */
  const mt = (s, l) => String(s).replace(/`([^`]+)`/g, (m, e) => AX(l ? xx(e, l) : e)), LX = l => AX(l), /* the numbers put in, in front of a line of working, and one side of an equation worked out */
    WN = L => `<span class="wnC">${Object.keys(L).map(k => EQA(k, vs(L[k], 2))).join(", ")}</span>`, sdW = (e, L) => /^[a-zA-Z]$/.test(e) ? `${AX(e)} is ${vs(L[e], 2)}` : wkA(e, L), lowS = s => /^[A-Z]/.test(s) ? s.charAt(0).toLowerCase() + s.slice(1) : s;

  /* =====================================================================
     THE QUESTIONS. Factors, what is left, and whether it is finished are always worked out by relate/takeout.js, never typed in
     1  { k:"mo", n, g, no, L } what is 12x made of? · { k:"fp", n, L } every factor of 6x · { k:"is", T, C:[one that is a factor, too many of a prime, too many of a letter] } · { k:"mk", F:[two terms], p } one term that both go into
     2  { k:"rg", m, p, q, L } 69, and then 6x + 9 · { k:"rc", c, k0, L } the class chooses the rows · { k:"rd", c, k0, L } a difference, say why first · { k:"r3", e, V } three terms
     3  { k:"sq", a, L, v } x² + 5x · { k:"ti", e, V } which one is the same? · { k:"tm", e, V } say why first · { k:"t3", e, V } three terms
     4  { k:"ck", m, p, q, L, w } is it right? · { k:"fi", c, k0, d, L } is it finished? · { k:"ch", e, O:[four], V } which one is finished? · { k:"wr", i } what went wrong?
     ===================================================================== */
  const pick2 = (A, B) => { const a = pick(A); return [a, until(() => pick(B || A), z => z !== a, (B || A)[0])]; }, LP = [["a", "b"], ["x", "y"], ["m", "n"], ["p", "q"]], LT1 = ["x", "n", "a", "y", "k", "m"], jcp = z => JSON.parse(JSON.stringify(z));
  /* questions are written with a, b and c, and x; other letters are put in */
  const reL = (s, M) => String(s).replace(/[a-z]/g, l => M[l] || l), swL = () => { const [x, y] = pick(LP); return { a:x, b:y, c:{ a:"c", x:"z", m:"p", p:"r" }[x], x:pick(LT1) }; }, reV = (V, M) => Object.fromEntries(Object.keys(V).map(k => [M[k] || k, V[k]]));
  const MO = [[12, 4, 8], [12, 6, 8], [18, 6, 4], [18, 9, 4], [20, 4, 8], [20, 10, 8], [10, 5, 4], [30, 6, 4], [30, 15, 9], [28, 14, 8]];
  const IS = [{ T:"12ab", C:["4a", "8a", "b^2"] }, { T:"18ab", C:["6b", "4a", "a^2"] }, { T:"20ab", C:["5ab", "8b", "b^2"] }, { T:"10x^2", C:["5x", "4x", "x^3"] }, { T:"6x^2", C:["2x^2", "4x", "x^3"] }, { T:"30ab", C:["10a", "9b", "a^2"] }];
  const MK = [{ F:["4a", "6b"], p:2 }, { F:["6a", "9b"], p:3 }, { F:["4x", "10x^2"], p:2 }, { F:["6a", "4ab"], p:2 }, { F:["8a", "12b"], p:2 }, { F:["9x", "6x^2"], p:3 }];
  const RC = [[12, 18], [8, 12], [12, 8], [6, 12], [12, 6], [18, 12], [12, 20]], RD = [[20, 12], [15, 10], [12, 8], [18, 12], [6, 3], [8, 4], [10, 5], [16, 12], [12, 4]];
  const R3 = [{ e:"6a + 9b + 3", V:{ a:4, b:5 } }, { e:"8a + 12b + 4", V:{ a:3, b:2 } }, { e:"10a + 5b + 15", V:{ a:2, b:4 } }, { e:"4a + 6b + 10", V:{ a:5, b:3 } }, { e:"6a + 3b + 9", V:{ a:5, b:4 } }, { e:"4a + 8b + 4", V:{ a:3, b:5 } }];
  const TI = [{ e:"4ab + 6a", V:{ a:2, b:5 } }, { e:"6ab + 9b", V:{ a:4, b:2 } }, { e:"10x^2 + 15x", V:{ x:3 } }, { e:"6ab + 10a", V:{ a:3, b:4 } }, { e:"4x^2 + 10x", V:{ x:5 } }, { e:"9ab + 12b", V:{ a:2, b:3 } }];
  const TM = [{ e:"6x^2 + 9x", V:{ x:4 } }, { e:"6x^2 + 3x", V:{ x:5 } }, { e:"8x^2 − 12x", V:{ x:5 } }, { e:"10ab + 5a", V:{ a:3, b:4 } }, { e:"4x^2 − 2x", V:{ x:6 } }, { e:"12x^2 + 18x", V:{ x:2 } }, { e:"8ab − 4b", V:{ a:5, b:3 } }];
  const T3 = [{ e:"4ab + 6a + 2ac", V:{ a:3, b:5, c:4 } }, { e:"6x^2 + 9x + 3xy", V:{ x:4, y:5 } }, { e:"5ab + 10a + 15ac", V:{ a:2, b:4, c:3 } }, { e:"4x^2 + 8xy + 4x", V:{ x:3, y:5 } }, { e:"6ab + 4b + 2b^2", V:{ a:5, b:3 } }];
  const CHQ = [{ e:"12a^2 + 8a", O:["4a(3a + 2)", "2a(6a + 4)", "4(3a^2 + 2a)"], V:{ a:3 } }, { e:"8x + 12", O:["4(2x + 3)", "2(4x + 6)", "4(2x + 12)"], V:{ x:5 } }, { e:"6ab + 12b", O:["6b(a + 2)", "3b(2a + 4)", "6(ab + 2b)"], V:{ a:3, b:4 } }, { e:"18x^2 + 6x", O:["6x(3x + 1)", "3x(6x + 2)", "6x(3x + 6)"], V:{ x:2 } }, { e:"10x + 20", O:["10(x + 2)", "5(2x + 4)", "10(x + 20)"], V:{ x:3 } }];
  /* slips. sd: what was written · wh: the reason, then two that aren’t */
  const WR = [
    { E:"6x + 3", sd:"3(2x)", V:{ x:5 }, wh:["The 3 at the end has gone. 3 taken out of 3 leaves 1, not 0", ["6 ÷ 3 isn’t 2", "It is. The 2x is right."], ["It should have been 6 in front", "6 doesn’t go into 3."]] },
    { E:"8x + 12", sd:"4(2x + 12)", V:{ x:3 }, wh:["The 4 was taken out of 8x, but not out of 12", ["4 doesn’t go into 12", "It does, 3 times."], ["8 ÷ 4 isn’t 2", "It is. The 2x is right."]] },
    { E:"10x^2 + 5x", sd:"5x(2x)", V:{ x:4 }, wh:["5x taken out of 5x leaves 1, and the 1 has been missed", ["5x doesn’t go into 10x²", "It does: 5x × 2x = 10x²."], ["Only the 5 can be taken out", "There is an x in both terms as well."]] },
    { E:"6a + 9ab", sd:"3a(2 + 9b)", V:{ a:2, b:4 }, wh:["The 3 was taken out of 6a, but not out of 9ab", ["There is no a in both terms", "There is: 6a and 9ab."], ["The 2 should be 2a", "The a has been taken out already."]] },
    { E:"x^2 + 4x", sd:"x(x + 4x)", V:{ x:5 }, wh:["The x was taken out of x², but not out of 4x", ["x² ÷ x isn’t x", "It is. The first part is right."], ["You can’t take out a letter", "You can, if it is in every term."]] },
    { E:"15x − 10", sd:"5(3x + 2)", V:{ x:4 }, wh:["The minus sign has been lost: it was 10 taken away", ["5 doesn’t go into 15", "It does, 3 times."], ["The 2 should still be 10", "10 ÷ 5 is 2. It is the sign that is wrong."]] } ];
  function mk1(l){
    const L = pick(LT1); if(l === "sweet"){ const [n, g, no] = pick(MO); return { k:"mo", n, g, no, L, v:5 }; } if(l === "mild") return { k:"fp", n:pick([6, 8, 10]), L };
    const M = swL(); if(l === "med"){ const z = pick(IS); return { k:"is", T:tmS(trV(readT(reL(z.T, M))[0])), C:z.C.map(c => reL(c, M)) }; } const z = pick(MK); return { k:"mk", F:z.F.map(c => tmS(trV(readT(reL(c, M))[0]))), p:z.p };
  }
  function mk2(l){
    const L = pick(LT1);
    if(l === "sweet"){ const [m, p, q] = until(() => [rnd(2, 4), rnd(1, 4), rnd(1, 4)], z => z[0] * z[1] <= 9 && z[0] * z[2] <= 9 && z[1] !== z[2] && gcdT(z[1], z[2]) === 1 && z[0] * z[1] > 3, [3, 2, 3]); return { k:"rg", m, p, q, L }; }
    if(l === "mild"){ const [c, k0] = pick(RC); return { k:"rc", c, k0, L }; } if(l === "med"){ const [c, k0] = pick(RD); return { k:"rd", c, k0, L }; } const z = pick(R3), M = swL(); return { k:"r3", e:reL(z.e, M), V:reV(z.V, M) };
  }
  const reQ = (z, k) => { const M = swL(); if(/y/.test(z.e || z.E) ) M.x = "x"; return Object.assign({ k }, { e:reL(z.e, M), V:reV(z.V, M) }, z.O ? { O:z.O.map(s => reL(s, M)) } : {}); };
  function mk3(l){
    if(l === "sweet"){ const v = pick([4, 5, 6]); return { k:"sq", a:until(() => rnd(2, 6), z => z !== v, 3), L:pick(LT1), v }; } return l === "mild" ? reQ(pick(TI), "ti") : l === "med" ? reQ(pick(TM), "tm") : reQ(pick(T3), "t3");
  }
  function mk4(l){
    const L = pick(LT1);
    if(l === "sweet"){ const [m, p, q] = until(() => [rnd(2, 5), rnd(1, 3), rnd(1, 6)], z => gcdT(z[1], z[2]) === 1 && z[1] !== z[2] && z[0] !== z[2], [3, 2, 5]); return { k:"ck", m, p, q, L, w:Math.random() < .5 ? 0 : 1 }; }
    if(l === "mild"){ const [c, k0, d] = pick([[12, 18, 2], [12, 18, 3], [8, 12, 2], [12, 8, 2], [6, 12, 2], [6, 12, 3], [18, 12, 3], [12, 20, 2]]); return { k:"fi", c, k0, d, L }; } if(l === "med") return reQ(pick(CHQ), "ch"); return { k:"wr", i:rnd(0, WR.length - 1) };
  }
  const LEVS = ["sweet", "mild", "med", "spicy"];
  function makeQ(tab, set){ const l = set.lev === "mix" ? pick(LEVS) : set.lev, q = [mk1, mk2, mk3, mk4][tab - 1](l, set); q.tab = tab; q.l = l; return q; }
  const FIRST = {
    1:{ sweet:{ k:"mo", n:12, g:4, no:8, L:"x", v:5 }, mild:{ k:"fp", n:6, L:"x" }, med:{ k:"is", T:"12ab", C:["4a", "8a", "b^2"] }, spicy:{ k:"mk", F:["4a", "6b"], p:2 } },
    2:{ sweet:{ k:"rg", m:3, p:2, q:3, L:"x" }, mild:{ k:"rc", c:12, k0:18, L:"x" }, med:{ k:"rd", c:20, k0:12, L:"x" }, spicy:{ k:"r3", e:"6x + 9y + 3", V:{ x:4, y:5 } } },
    3:{ sweet:{ k:"sq", a:5, L:"x", v:4 }, mild:{ k:"ti", e:"4ab + 6a", V:{ a:2, b:5 } }, med:{ k:"tm", e:"6x^2 + 9x", V:{ x:4 } }, spicy:{ k:"t3", e:"4ab + 6a + 2ac", V:{ a:3, b:5, c:4 } } },
    4:{ sweet:{ k:"ck", m:3, p:2, q:5, L:"x", w:0 }, mild:{ k:"fi", c:12, k0:18, d:2, L:"x" }, med:{ k:"ch", e:"12a^2 + 8a", O:["4a(3a + 2)", "2a(6a + 4)", "4(3a^2 + 2a)"], V:{ a:3 } }, spicy:{ k:"wr", i:0 } } };
  const DEFQ = {}; TABS.forEach(t => { DEFQ[t] = () => { const l = S.set.lev === "mix" ? "sweet" : S.set.lev; return Object.assign(jcp(FIRST[t][l]), { tab:t, l }); }; });
  const qSig = q => JSON.stringify(Object.assign({}, q, { l:0, own:0 })), okQ = () => ({ ok:true });
  const outcomeOf = () => ["MA4-ALG-C-01", "Generalises number properties to operate with algebraic expressions including expansion and factorisation"];
  /* the expression that a question is about */
  const xOf0 = (c, l) => `${c === 1 ? "" : c}${l}`, exQ = q => ({ mo:() => `${q.n}${q.L}`, fp:() => `${q.n}${q.L}`, is:() => q.T, mk:() => q.F.join(" + "), rg:() => `${xOf0(q.m * q.p, q.L)} + ${q.m * q.q}`, rc:() => `${q.c}${q.L} + ${q.k0}`, rd:() => `${q.c}${q.L} − ${q.k0}`, sq:() => `${q.L}^2 + ${q.a}${q.L}`, ck:() => `${xOf0(q.m * q.p, q.L)} + ${q.m * q.q}`, fi:() => `${q.c}${q.L} + ${q.k0}`, wr:() => WR[q.i].E })[q.k] || (() => q.e);
  function derive(q){
    LET2.clear(); const R = {}, e = exQ(q)(), Z = letA(e); R.e = e; R.L = Z[0]; Z.slice(1).forEach(l => LET2.add(l));
    if(q.tab !== 1 || q.k === "mk"){ R.F = fzE(e); R.f = R.F.s; } else R.T = trV(readT(e)[0]); R.l2 = [...LET2]; return R;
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

  /* ---------------- pictures of one expression ---------------- */
  const pS = (e, L) => stA(putA(e, L)), grp = (m, e) => `${m} groups of ${e}`, vL = (e, L) => N(vA(e, L));
  /* G: the rows, L: what the letters are worth, W: the longest words at the left */
  function rwQ(G, L, o){ return Object.assign({ m:"rw", P:G.P, k:G.k, L, cbR:1, tx:[""] }, o || {}); }
  const cbT = (G, L, o) => G.C.map((t, i) => { const s = G.neg[i] ? tmS(tmN(-t.p, t.q, t.v)) : tmS(t), a = Object.keys(t.v).length && L ? N(vA(s, L)) : s; return [i, G.neg[i] ? `${MINUS} ${a}` : a, G.neg[i] ? "r" : o || ""]; });
  /* what is taken off comes off the end of a bar, so the whole bar is marked along the top */
  const ctD = (G, L, o) => G.neg.some(z => z) && !o.ga && !o.cl && !o.ct ? { ct:G.C.flatMap((t, i) => G.neg[i] ? [] : (z => { const n = G.P.filter(p => p.c === i && p.r === z.r).length; return [[i, z.l ? o.num ? N(n * L[z.l]) : `${n > 1 ? n : ""}${z.l}` : N(z.n), ""]]; })(G.P.find(p => p.c === i))) } : {};
  /* what a slip leaves out: the words that go with it are in WM */
  const skK = (G, sk) => { if(!sk) return G.k; const seen = {}; return G.P.map((p, i) => { const num = !p.l, hit = sk === "n1" ? num && p.r > 0 : sk === "x1" ? !num && p.r > 0 : false; return hit ? "m" : G.k[i]; }).join(""); };
  /* the same bars, pushed together: what each side is, and what each part holds */
  const ctT = (P, L) => P.map((t, i) => [i, tmS(tmN(Math.abs(t.p), t.q, t.v)), t.p < 0 ? "r" : ""]);
  const arT = T => T.map(t => (t.p < 0 ? MINUS : "") + tmS(t, 1));
  /* a rectangle for a letter outside: H high, one piece for each term inside */
  function rcQ(e, L, o){ const B = readB(e)[0], H = tmS(B.o); return Object.assign({ m:"rw", P:B.P.map((t, i) => { const l = Object.keys(t.v)[0]; return Object.assign({ r:0, c:i }, l ? { l } : { n:Math.abs(t.p) }, t.p < 0 ? { neg:1 } : {}); }), k:"x".repeat(B.P.length), H, L, hl:H, ct:ctT(B.P), ctR:1, cbR:1, tx:[""] }, o || {}); }
  /* the letter in a sentence, written as maths */
  const mL = (s, l) => String(s).replace(new RegExp(`(^|[^A-Za-z])(\\d*)${l}(²)?(?![A-Za-z])`, "g"), (_, a, b, c) => a + AX(b + l + (c ? "^2" : "")));
  const aB = m => m === 2 ? "both" : `all ${m}`, tB = m => m === 2 ? "twice" : `${m} times`;
  const anL = l => `${/[aefhilmnorsx]/.test(l) ? "an" : "a"} ${LX(l)}`, okT = (e, x, L) => [`${e} = ${pS(e, L)} = ${vL(e, L)}`, `${x} = ${pS(x, L)} = ${vL(x, L)}`];
  const jnT = (e, x) => [[`${e} = ${x}`, "g"]];
  /* the letter as long as it was left, but long enough to write on */
  const wasL = (L, l, lo) => { const z = S.fd && S.fd.key === qKey && S.fd.sl && S.fd.sl.L; return Object.assign({}, z || L, { [l]:Math.max(lo || 5, (z || L)[l]) }); };
  /* the rows pushed together, at the end */
  function closeUp(add, G, L, e, x, m, o){
    const P = G.B[0].P, sd = poS(P), lw = P.every(t => t.p > 0), ar = arT(exB(G.B)), f0_ = P[0], w1 = tmS(tmN(f0_.p + Math.abs(P[1] ? P[1].p : 0), 1, f0_.v)), z = { gate:"cl" };
    add("cl", "Push the rows together", "Close the gaps between the rows.", { dur:700, ask:ms(1400, askD("The bars make a rectangle. How long are its sides?", [Y(`${m} and ${AX(sd)}`, `so its area is ${AX(e)}, and its parts add to ${AX(x)}.`), [`${m} and ${AX(w1)}`, lw ? `The parts are end to end, so the long side is ${AX(sd)}.` : `The long side is ${AX(tmS(f0_))} with ${N(Math.abs(P[1].p))} taken off.`], [ltw(ar.map(a => AX(a.replace(/^−/, "")))), `Those are how much is in each part, not how long the sides are.`]])), stV:v => v === "a" ? o.F({ cl:1, hl:String(m), ct:ctT(P), ar }) : o.F({ cl:1 }), fin:() => o.F({ cl:1, hl:String(m), ct:ctT(P), ar }), w:[SENT(`A rectangle ${m} high and ${AX(sd)} long holds ${AX(x)}.`, z)] });
  }
  /* slide the letter: both ways of counting come to the same */
  function slideX(add, q, R, L, F, o){
    const l = R.L, e = o.e || R.e, x = o.x || R.x, bw = o.rc ? "rectangle" : "bars", X = LX(l), W0 = isV(l, L[l]), v = vL(e, L), more = L[l] === o.hi ? L[l] - 2 : Math.min(o.hi, L[l] + 2), end = Object.assign({}, L, { [l]:more === L[l] ? o.lo : more });
    add("sl", "Try other numbers", `Slide ${X}. The ${bw} ${o.rc ? "changes" : "change"}, and so do both answers.`, Object.assign({ dur:400, back:o.back, ask:ms(900, askD("What do you find?", [Y("The two answers are always the same", o.rc ? "it is the same rectangle: its sides, and then its parts." : "they are the same bars, counted two ways."), [`They match only when ${W0}`, "Slide it to another number, and look again."], [`The answer is always ${v}`, `It was at the start. It changes when ${X} does, but the two still match.`]])) }, slideD("sl", (Z, y) => F({ tx:okT(e, x, Z), sl:{ lo:o.lo, hi:o.hi, only:l }, tr:y.tr, hand:y.hand }, Z), { L, end, add:[end] })));
  }


  const lbS = (G, L) => G.S.map(s => [s.r0, s.r1, s.b ? `${s.m} groups of ${L ? vL(s.e, L) : `\`${s.e}\``}` : L ? pS(s.e, L) : `\`${s.e}\``]), wlS = (G, L) => [...lbS(G), ...lbS(G, L)].map(z => z[2].replace(/`/g, "")).reduce((a, b) => b.length > a.length ? b : a, "");
  /* a long expression can break after its first brackets */
  const AXB = e => { const z = /^(.*?\)) ([+−]) (.*)$/.exec(e) || /^(\w+) ([+−]) (.*\).*)$/.exec(e); return z ? `<span class="nw0">${AX(z[1])} ${z[2]}</span> ${AX(z[3])}` : AX(e); };
  const ringL = (G, l) => G.P.map((p, i) => G.k[i] === "x" && (l ? p.l === l : !p.l && !p.neg) ? "o" : G.k[i]).join("");
  function rc2(H, W, L, o){ return Object.assign({ m:"rw", P:W.map((w, i) => Object.assign({ r:0, c:i }, typeof w === "string" ? { l:w } : { n:w })), k:"x".repeat(W.length), H:String(H), L, hl:String(H), ct:W.map((w, i) => [i, String(w), ""]), ctR:1, cbR:1, tx:[""] }, o || {}); }
  const p2x = (h, w) => /^\d+$/.test(h) ? typeof w === "string" ? `${h}${w}` : String(+h * w) : typeof w === "string" ? tmS(tmN(1, 1, h === w ? { [h]:2 } : { [h]:1, [w]:1 })) : `${w === 1 ? "" : w}${h}`, isN = s => /^\d+$/.test(String(s));
  /* an expression as rows of bars. Brackets with a number outside are that many rows; what is left over goes in rows of its own underneath */
  function rowG(e){
    const B = readB(e), K = [], kOf = t => { const k = tmK(t); if(!K.includes(k)) K.push(k); return K.indexOf(k); }, P = [], code = [], S1 = []; let r = 0, r9 = -1; B.filter(z => z.P).forEach(z => z.P.forEach(kOf)); B.forEach(z => z.t && kOf(z.t));
    const put = (row, t, n) => { const l = Object.keys(t.v)[0]; for(let i = 0; i < (l ? n : 1); i++){ P.push(Object.assign({ r:row, c:kOf(t) }, l ? { l } : { n:Math.abs(t.p) }, t.p < 0 ? { neg:1 } : {})); code.push("x"); } };
    B.forEach((z, bi) => {
      if(z.P){ const m = Math.abs(z.o.p), r0 = r; for(let i = 0; i < m; i++){ z.P.forEach(t => put(r, t, Math.abs(t.p))); r++; } S1.push({ r0, r1:r - 1, m, e:poS(z.P), b:1 }); r9 = -1; return; }
      const l = Object.keys(z.t.v)[0], n = Math.abs(z.t.p); if(l && z.sg < 0){ let left = n; for(let i = P.length - 1; i >= 0 && left; i--) if(P[i].l === l && code[i] === "x"){ code[i] = "g"; left--; } return; }
      if(l){ if(r9 < 0) r9 = r; const r0 = r; for(let i = 0; i < n; i++) put(r++, tmN(1, 1, z.t.v), 1); S1.push({ r0, r1:r - 1, e:tmS(z.t) }); } else { const row = r9 >= 0 ? r9 : r++; put(row, z.t, 1); if(r9 >= 0) S1[S1.length - 1].e += ` + ${tmS(z.t)}`; else S1.push({ r0:row, r1:row, e:tmS(z.t) }); } });
    const C = K.map(() => []); exB(B).forEach(t => C[K.indexOf(tmK(t))].push(t)); return { B, P, k:code.join(""), S:S1, nR:r, C:C.map(z => colT(z)[0] || tmN(0, 1)), neg:K.map((_, i) => P.filter(p => p.c === i).every(p => p.neg)) };
  }
  const sgA = a => a < 0 ? `− ${-a}` : `+ ${a}`, xOf = (c, l) => `${c === 1 ? "" : c}${l}`;
  /* ---------------- the three pictures of this tool ---------------- */
  /* terms as rows of tiles, and the tiles of the factor F in each of them */
  const plT = s => /^\s*−/.test(s), tk = e => (readT(e) || []).map(trV), aT = t => tmN(Math.abs(t.p), t.q, t.v), t1 = s => trV(readT(s)[0]);
  function TL(T, F, o){ const A = T.map(aT), Q = A.map(tlT), sh = Q.map(q => F ? shT(q, tlT(F)) : { f:[], ms:[] }); o = o || {}; return Object.assign({ m:"tl", Q, lab:A.map(t => tmS(t)), sg:T.map((t, i) => i ? t.p < 0 ? "−" : "+" : ""), f:sh.map(z => z.f), st:0, tx:[""] }, sh.some(z => z.ms.length) ? { ms:sh.map(z => z.ms) } : {}, o); }
  const tlW = t => tlT(aT(t)).map(s => /^[a-z]$/.test(s) ? LX(s) : s).join(" × "), tlE = t => tlT(aT(t)).join(" × ");
  /* a pile of bars and ones, or the same pile in equal rows */
  /* a pile isn’t drawn in the rows that the question asks for */
  const pileR = (K, h) => [3, 2, 4, 5].find(R => K.every(([n]) => n === 1 || Math.ceil(n / Math.ceil(n / R)) !== h)) || 5;
  function PK(K, r, o){ o = o || {}; if(o.av) o = Object.assign({}, o, { pr:pileR(K, o.av) }); const X = o.X || Object.fromEntries(K.filter(z => z[1]).map((z, i) => [z[1], i ? 2.2 : 3])), rs = o.rs || [2]; return Object.assign({ m:"pk", K, X, r, L:o.L || {}, Wm:Math.max(...rs.concat([0]).map(n => pkL({ K, X, r:n, Rm:6, pr:o.pr }).W)), Rm:o.Rm || 6, tx:[""] }, o); }
  const kindsT = T => T.map(t => [Math.abs(t.p), Object.keys(t.v)[0] || ""]), rowsW = (r, s) => `${r} rows of \`${s}\``;
  const wdN = n => ["no", "one", "two", "three", "four", "five", "six", "seven", "eight"][n] || String(n), cntT = (Q, s) => Q.filter(z => z === s).length, listN = A => ltw(A.map(String)), divN = n => { const O = []; for(let d = 1; d <= n; d++) if(n % d === 0) O.push(d); return O; };
  const same2 = (a, b) => near(vA(a, PT1), vA(b, PT1)) && near(vA(a, PT2), vA(b, PT2)), PT1 = {}, PT2 = {}; "abcdefghijklmnopqrstuvwxyz".split("").forEach((l, i) => { PT1[l] = 3.7 + i * 1.31; PT2[l] = 8.3 + i * .77; });
  /* a number that can’t be made from the tiles: which prime runs out, and how many there are */
  const lackT = (T, F) => { const Q = tlT(aT(T)), W = tlT(F), s = W.find(z => cntT(W, z) > cntT(Q, z)); return { s, need:cntT(W, s), has:cntT(Q, s), w:/^[a-z]$/.test(s) ? `${LX(s)}’s` : `${s}s` }; };
  const lackW = (T, F) => { const z = lackT(T, F); return `it needs ${z.need > 1 ? `${wdN(z.need)} ${z.w}` : /^[a-z]$/.test(z.s) ? anL(z.s) : `${z.s === "11" ? "an" : "a"} ${z.s}`}, and ${AX(tmS(T))} has ${z.has ? `only ${wdN(z.has)}` : "none"}`; };

  /* ---------------- tab 1, Sweet: one term taken apart ---------------- */
  function stepsMo(add, q, R, set){
    const { n, g, no, L:l, v } = q, X = LX(l), T = R.T, E = R.e, A = AX(E), G1 = tmN(g, 1, { [l]:1 }), Gt = tmS(G1), N1 = tmN(no, 1, { [l]:1 }), Nt = tmS(N1), lf = n / g, pf = pfN(n), S = P => P.join(" × "), pr = P => P.reduce((a, c) => a * c, 1), w1 = pf.slice(1), w2 = pf.slice(0, -1).concat([pf[pf.length - 1] === 3 ? 5 : 3]), gT = pfN(g), nb = Math.max(1, shT(tlT(T), tlT(N1)).ms.length), F = (f, o) => TL([T], f, Object.assign({ nb }, o || {})), one = { m:"tl", Q:[[String(n)]], lab:[], sg:[""], f:[[]], st:0, tx:[""], nb:pf.length + nb }, lv = { [l]:v };
    add("nu", "Start with the number", `${n} can be broken into prime numbers.`, { dur:700, st0:one, ask:ms(900, askD(`Which prime numbers multiply to make ${n}?`, [Y(AX(S(pf)), `${S(pf)} = ${n}.`), [AX(w1.length > 1 ? S(w1) : S(w1.concat([w1[0]]))), `That makes ${pr(w1.length > 1 ? w1 : w1.concat([w1[0]]))}.`], [AX(S(w2)), `That makes ${pr(w2)}.`]])), stV:z => z === "a" ? Object.assign({}, one, { Q:[pf.map(String)], tx:[`${n} = ${S(pf)}`], nb:nb + 1 }) : one, fin:() => Object.assign({}, one, { Q:[pf.map(String)], tx:[`${n} = ${S(pf)}`], nb:nb + 1 }), w:[LINE(`${n} = ${S(pf)}`, { gate:"nu" })] });
    add("jo", "Now put the letter in", `${A} is ${n} groups of ${X}.`, { dur:500, st0:Object.assign({}, one, { Q:[pf.map(String)], tx:[""], nb:nb + 1 }), ask:ms(900, askD(`What is ${A} made of?`, [Y(AX(`${S(pf)} × ${l}`), `the ${X} is one more tile.`), [AX(`${S(pf)} + ${l}`), `That adds ${X}. ${A} is ${n} multiplied by ${X}.`], [AX(`${S(pf)} × ${l} × ${l}`).replace(/\u00a0/g, " ").replace(/&nbsp;/g, " ").replace('class="nw eqn"', 'class="eqn"'), `That has two ${X}’s, so it makes ${AX(`${n}${l}^2`)}.`]])), stV:z => z === "a" ? F(null, { tx:[`${E} = ${S(pf)} × ${l}`] }) : Object.assign({}, one, { Q:[pf.map(String)], tx:[""], nb:nb + 1 }), fin:() => F(null, { tx:[`${E} = ${S(pf)} × ${l}`] }), w:[LINE(EQA(E, `${S(pf)} × ${l}`), { gate:"jo" })] });
    add("ta", "Take some tiles out", "Everything is multiplied, so any of the tiles can go together.", { dur:500, st0:F(G1, { st:1 }), ask:ms(1300, askD(`Take out ${ltw(gT.map(String).concat([X]))}. What do they make, and what do the other tiles make?`, [Y(`${AX(Gt)}, and ${lf}`, `${AX(`${Gt} × ${lf}`)} is ${A}.`), [`${AX(Gt)}, and ${AX(`${n - g}${l}`)}`, `That takes ${AX(Gt)} away. The tiles are multiplied, so what is left is ${n} ÷ ${g}.`], [`${g}, and ${lf}`, `The ${X} was taken out as well.`]])), stV:z => z === "a" ? F(G1, { st:2, fl:Gt, tx:[[`${E} = ${Gt} × ${lf}`, "g"]] }) : F(G1, { st:1 }), fin:() => F(G1, { st:2, fl:Gt, tx:[[`${E} = ${Gt} × ${lf}`, "g"]] }), w:[LINE(EQA(E, `${Gt} × ${lf}`), { gate:"ta", ans:true }), SENT(`${AX(Gt)} is a factor of ${A}: all of its tiles are there.`, { gate:"ta" })] });
    add("no", `What about ${axT(Nt)}?`, `${no} is less than ${n}, and there is ${anL(l)} in both.`, { dur:700, st0:F(null), ask:ms(1200, askD(`Is ${AX(Nt)} a factor of ${A}?`, [Y(`No: ${lackW(T, N1)}`, "so it can’t be made from these tiles."), [`Yes, because ${no} is less than ${n}`, `It has to go in exactly. ${n} ÷ ${no} isn’t a whole number.`], [`Yes, because both have ${anL(l)} in them`, `The ${no} has to go in as well, and ${n} ÷ ${no} isn’t a whole number.`]])), stV:z => z === "a" ? F(N1, { st:2 }) : F(null), fin:() => F(N1, { st:2 }), w:[SENT(`${AX(Nt)} isn’t a factor of ${A}.`, { gate:"no" })] });
    if(set.tem) add("tm", "What would you say?", "A student has another way to break it up.", { dur:500, st0:F(G1, { st:2 }), ask:askD(`A student says, “${A} = ${AX(`${Gt} + ${n - g}${l}`)}, so ${AX(Gt)} goes with ${AX(`${n - g}${l}`)}.” What would you say?`, [Y(`That is adding. The factors have to multiply to make ${A}`, `${AX(Gt)} goes with ${lf}.`), ["That is right, they make a pair of factors", `${AX(`${Gt} × ${n - g}${l}`)} is ${AX(`${g * (n - g)}${l}^2`)}.`], [`${AX(`${Gt} + ${n - g}${l}`)} isn’t ${A}`, "It is, but that is adding, and factors multiply."]]) });
    if(set.what) add("te", "Test it with a number", `${up1(isV(l, v))}.`, { dur:500, st0:F(G1, { st:2, fl:Gt, tx:[`${E} = ${Gt} × ${lf}`] }), ask:askD(`${isV(l, v)}, so ${A} is ${n * v} and ${AX(Gt)} is ${g * v}. What do you multiply ${g * v} by to get ${n * v}?`, [Y(N(lf), `the same as before: ${g * v} × ${lf} = ${n * v}.`), [N(n * v - g * v), `That is ${n * v} − ${g * v}. Multiply this time.`], [N(lf * v), `${g * v} × ${lf * v} is ${g * v * lf * v}. The ${X} is already in ${AX(Gt)}.`]]), w:[LINE(`${WN(lv)} ${n * v} = ${g * v} × ${lf}`, { gate:"te" })] });
    live(add, "Make a term, and choose what to take out of it.");
  }

  /* ---------------- tab 1, Mild: every factor ---------------- */
  function stepsFp(add, q, R, set){
    const { n, L:l } = q, X = LX(l), E = R.e, A = AX(E), D = divN(n), d = D.length, P0 = D.filter(a => a * a <= n).map(a => [String(a), String(n / a)]), P = D.map(a => [String(a), xOf(n / a, l)]), F = (on, o) => Object.assign({ m:"ls", P, on, tx:[""] }, o || {}), F0 = on => ({ m:"ls", P:P0, on, tx:[""] }), [a, b] = P0[P0.length - 1].map(Number), W = { a:N(2 * d), b:N(d), c:N(d + 1) }, bk = n === 6 ? "2 × 4" : n === 8 ? "2 × 3" : "2 × 4", bv = n === 8 ? 6 : 8, all = D.map(String).concat(D.map(z => xOf(z, l)));
    callS(add, "gs", "A factor goes into it exactly.", TL([R.T], null, { nb:1 }), `How many different factors does ${A} have?`, shufBy(q, ["a", "b", "c"].map(k => [k, W[k]]), "gs"), "a");
    add("nb", `Start with ${n}`, "Look for pairs that multiply to make it.", { dur:600, st0:Object.assign(F0(0), { q:1 }), ask:ms(900, askD(`Which pairs of whole numbers multiply to make ${n}?`, [Y(`1 × ${n} and ${a} × ${b}`, `so the factors of ${n} are ${listN(D)}.`), [`Only ${a} × ${b}`, `1 goes into every number: 1 × ${n} = ${n}.`], [`1 × ${n} and ${bk}`, `${bk} is ${bv}.`]])), stV:z => z === "a" ? F0(P0.length) : Object.assign(F0(0), { q:1 }), fin:() => F0(P0.length), w:[LINE(`Factors of ${n}: ${D.join(", ")}`, { gate:"nb" })] });
    add("wx", `Now put the ${axT(l)} in`, `The ${X} goes with one number in each pair.`, { dur:900, st0:F(2, { q:1 }), ask:ms(900, askD(`${AX(`${a} × ${b}${l}`)} makes ${A}. Which other pair can you make with ${a}, ${b} and ${X}?`, [Y(AX(`${a}${l} × ${b}`), `this time the ${X} is with the ${a}.`), [AX(`${a}${l} × ${b}${l}`), `That has two ${X}’s, so it makes ${AX(`${n}${l}^2`)}.`], [AX(`${a} × ${b}`), `The ${X} has gone. That makes ${n}.`]])), stV:z => F(z === "a" ? 3 : 2, z === "a" ? { hi:[2] } : { q:1 }), fin:() => F(3, { hi:[2] }) });
    add("al", "Now count them all", "Each box is a factor.", { dur:500, back:calledBack("gs", W, "a"), st0:F(3, { q:1 }), ask:ms(900, askD(`${A} has ${d} pairs. How many different factors is that?`, [Y(N(2 * d), `every factor of ${n} is there twice: once on its own, and once with the ${X}.`), [N(d), `Those are only the ones without ${anL(l)}. There are ${d} more with it.`], [N(d + 1), `${X} isn’t the only factor with ${anL(l)} in it. ${AX(`${a}${l}`)} is one too.`]])), stV:z => F(z === "a" ? d : 3, z === "a" ? {} : { q:1 }), fin:() => F(d), w:[LINE(all.map(s => AX(s)).join(", "), { gate:"al", ans:true })] });
    if(set.tem) temS(add, `A student says ${AX(`${a}${l} × ${b}${l} = ${n}${l}`)}. What would you say?`, [Y(`${X} × ${X} is ${AX(`${l}^2`)}, so that makes ${AX(`${n}${l}^2`)}`, `only one of them can have the ${X}.`), ["That is right", `Try ${X} = 10: ${a * 10} × ${b * 10} is ${N(n * 100)}, not ${n * 10}.`], [`It should be ${AX(`${a + b}${l}`)}`, "That adds them. Factors multiply."]]);
    if(set.what) add("sq", `Is ${axT(`${l}^2`)} one of them?`, `Look at the tiles of ${A}.`, { dur:600, st0:TL([R.T], null, { nb:1 }), ask:ms(1000, askD(`Is ${AX(`${l}^2`)} a factor of ${A}?`, [Y(`No: ${lackW(R.T, tmN(1, 1, { [l]:2 }))}`, "so it can’t be made from these tiles."), [`Yes, because there is ${anL(l)} in ${A}`, `${X} is a factor, but ${AX(`${l}^2`)} is ${X} × ${X}.`], ["It depends on the number", `The question is about the tiles, whatever ${X} is.`]])), stV:z => z === "a" ? TL([R.T], tmN(1, 1, { [l]:2 }), { st:2, nb:1 }) : TL([R.T], null, { nb:1 }), fin:() => TL([R.T], tmN(1, 1, { [l]:2 }), { st:2, nb:1 }) });
    live(add, "Make a term, and choose what to take out of it.");
  }

  /* ---------------- tab 1, Medium: is it a factor? Say why first ---------------- */
  function stepsIs(add, q, R, set){
    const T = R.T, E = R.e, A = AX(E), n = T.p, C = q.C.map(t1), nb = Math.max(1, ...C.map(c => shT(tlT(T), tlT(c)).ms.length)), F = (f, o) => TL([T], f, Object.assign({ nb }, o || {})), ls = Object.keys(T.v), all = ls.map(k => k.repeat(1)).join(""), bad = [5, 7, 11].find(p => n % p), S7 = tmS(tmN(bad, 1, T.v));
    add("wy", "What makes a factor?", `Look at what ${A} is made of.`, { dur:700, st0:F(null), ask:askD(`What makes something a factor of ${A}?`, [Y(`All of its tiles are in ${A}`, "then it goes in exactly, and the other tiles are what is left."), [`It is smaller than ${A}`, `${bad} is smaller than ${n}, and it isn’t a factor of ${n}.`], [`It has the same letters as ${A}`, `${AX(S7)} has the same letters, and ${bad} doesn’t go into ${n}.`]]), w:[SENT("A factor is made from some of the tiles, or all of them.", { gate:"wy" })] });
    const [c0, c1, c2] = C, lf = dvE(T, c0), g = c0.p, mis = ls.find(k => !(c0.v[k])), g1 = c1.p, dt = tmN(n - g, 1, lf.v), nd = g > 1 && tmS(dt) !== tmS(lf);
    add("c0", `Is ${axT(tmS(c0))} a factor?`, "Try to make it from the tiles.", { ask:ms(1300, askD(`Is ${AX(tmS(c0))} a factor of ${A}?`, [Y(`Yes, and ${AX(tmS(lf))} is left`, `${AX(`${tmS(c0)} × ${tmS(lf)}`)} is ${A}.`), mis ? [`No, because it has no ${LX(mis)}`, `The ${LX(mis)} is with what is left.`] : [`No, because ${g} is less than ${n}`, `That is fine. ${n} ÷ ${g} = ${n / g}, so it goes in exactly.`], nd ? [`Yes, and ${AX(tmS(dt))} is left`, `That takes ${g} away from ${n}. Divide: ${n} ÷ ${g} = ${n / g}.`] : ["You can’t tell until you know the numbers", `You can. The tiles are the same whatever the letters are.`]])), stV:z => z === "a" ? F(c0, { st:2, fl:tmS(c0), tx:[[`${E} = ${tmS(c0)} × ${tmS(lf)}`, "g"]] }) : F(null), fin:() => F(c0, { st:2, fl:tmS(c0), tx:[[`${E} = ${tmS(c0)} × ${tmS(lf)}`, "g"]] }), w:[LINE(EQA(E, `${tmS(c0)} × ${tmS(lf)}`), { gate:"c0", ans:true })] });
    add("c1", `And ${axT(tmS(c1))}?`, "Look for its tiles.", { dur:600, st0:F(null), ask:ms(1300, askD(`Is ${AX(tmS(c1))} a factor of ${A}?`, [Y(`No: ${lackW(T, c1)}`, `and ${g1} doesn’t go into ${n}.`), [`Yes, because ${g1} is less than ${n}`, `It has to go in exactly. ${n} ÷ ${g1} isn’t a whole number.`], [`Yes, because they have ${LX(Object.keys(c1.v)[0])} in common`, `The ${g1} has to go in as well.`]])), stV:z => z === "a" ? F(c1, { st:2 }) : F(null), fin:() => F(c1, { st:2 }), w:[SENT(`${AX(tmS(c1))} isn’t a factor of ${A}.`, { gate:"c1" })] });
    const k2 = Object.keys(c2.v)[0]; add("c2", `And ${axT(tmS(c2))}?`, `It is ${AX(tlE(c2))}.`, { dur:600, st0:F(null), ask:ms(1300, askD(`Is ${AX(tmS(c2))} a factor of ${A}?`, [Y(`No: ${lackW(T, c2)}`, "so it can’t be made from these tiles."), [`Yes, because there is ${anL(k2)} in ${A}`, `${LX(k2)} is a factor, but ${AX(tmS(c2))} needs ${wdN(c2.v[k2])} of them.`], ["You can’t tell until you know the numbers", "You can. The tiles are the same whatever the letters are."]])), stV:z => z === "a" ? F(c2, { st:2 }) : F(null), fin:() => F(c2, { st:2 }), w:[SENT(`${AX(tmS(c2))} isn’t a factor of ${A}.`, { gate:"c2" })] });
    if(set.what) add("wh", "What about all of it?", `Take out all of ${A}.`, { dur:700, st0:F(T, { st:1 }), ask:ms(1200, askD(`Take ${A} out of ${A}. What is left?`, [Y("1", `${AX(`${E} × 1`)} is ${A}, so ${A} is a factor of itself.`), ["0", `Then it would be ${AX(`${E} × 0`)}, and that is 0.`], ["Nothing at all", `Something has to multiply ${A} to make ${A}.`]])), stV:z => z === "a" ? F(T, { st:2, fl:E, tx:[[`${E} = ${E} × 1`, "g"]] }) : F(T, { st:1 }), fin:() => F(T, { st:2, fl:E, tx:[[`${E} = ${E} × 1`, "g"]] }) });
    live(add, "Make a term, and choose what to take out of it.");
  }

  /* ---------------- tab 1, Spicy: make a term that both go into ---------------- */
  function stepsMk(add, q, R, set){
    const [f1_, f2_] = q.F.map(t1), Q1 = tlT(f1_), Q2 = tlT(f2_), p = String(q.p), c1 = cntT(Q1, p), c2 = cntT(Q2, p), hi = Math.max(c1, c2), lo = Math.min(c1, c2), v = {}; [f1_, f2_].forEach(t => Object.keys(t.v).forEach(k => { v[k] = Math.max(v[k] || 0, t.v[k]); })); const nl = f1_.p * f2_.p / gcdT(f1_.p, f2_.p), M = tmN(nl, 1, v), Mt = tmS(M), pd = tmM(f1_, f2_), W2 = tmN(f1_.p + f2_.p, 1, v), A1 = AX(q.F[0]), A2 = AX(q.F[1]), q1 = dvE(M, f1_), q2 = dvE(M, f2_), two = o => TL([f1_, f2_], null, Object.assign({ sg:["", ""] }, o || {})), F = (f, o) => TL([M], f, o), many = c1 > c2 ? A1 : A2, few = c1 > c2 ? A2 : A1;
    add("ti", "What is each one made of?", `You want one term that ${A1} and ${A2} both go into.`, { dur:700, st0:two(), ask:askD(`How many ${p}s does the new term need?`, [Y(up1(wdN(hi)), `${many} needs ${wdN(hi)}, and ${few} can use ${lo === 1 ? "one" : wdN(lo)} of the same ones.`), [up1(wdN(hi + lo)), `That counts every ${p} there is. ${few} can use the same ${p}s as ${many}.`], [up1(wdN(lo)), `Then ${many} wouldn’t go in. It needs ${wdN(hi)}.`]]), stV:z => two(z === "a" ? { f:[Q1, Q2].map(Q => Q.map((s, i) => s === p ? i : -1).filter(i => i >= 0)), st:1 } : {}), fin:() => two({ f:[Q1, Q2].map(Q => Q.map((s, i) => s === p ? i : -1).filter(i => i >= 0)), st:1 }) });
    add("mk", "Put the tiles together", "Use as few as you can.", { ask:ms(900, askD(`What is the smallest term that ${A1} and ${A2} both go into?`, [Y(AX(Mt), `${tlW(M)}.`), [AX(tmS(pd)), `Both go into that one, but it isn’t the smallest: it has more tiles than you need.`], [AX(tmS(W2)), `${f1_.p} and ${f2_.p} were added. ${W2.p % f1_.p ? f1_.p : f2_.p} doesn’t go into ${W2.p}.`]])), stV:z => z === "a" ? F(null, { tx:[`${Mt} = ${tlE(M)}`] }) : two(), fin:() => F(null, { tx:[`${Mt} = ${tlE(M)}`] }), w:[LINE(EQA(Mt, tlE(M)), { gate:"mk" })] });
    const g1 = (f, a, z1, id, ti) => { const bdN = tmN(M.p - f.p, 1, z1.v), num = tmN(z1.p, 1), ls = Object.keys(z1.v); add(id, ti, `Take the tiles of ${a} out of ${AX(Mt)}.`, { dur:500, st0:F(f, { st:1 }), ask:ms(1300, askD(`${a} × what makes ${AX(Mt)}?`, [Y(AX(tmS(z1)), `${AX(`${tmS(f)} × ${tmS(z1)}`)} is ${AX(Mt)}.`), ls.length ? [AX(tmS(num)), `There is still ${anL(ls[0])} left.`] : [AX(`${z1.p}${Object.keys(f.v)[0]}`), `The ${LX(Object.keys(f.v)[0])} is in ${a} already.`], tmS(bdN) !== tmS(z1) && M.p > f.p ? [AX(tmS(bdN)), `That takes ${f.p} away from ${M.p}. Divide: ${M.p} ÷ ${f.p} = ${z1.p}.`] : [AX(tmS(tmN(z1.p + 1, 1, z1.v))), `${f.p} × ${z1.p + 1} is ${f.p * (z1.p + 1)}, not ${M.p}.`]])), stV:z => z === "a" ? F(f, { st:2, fl:tmS(f), tx:[[`${Mt} = ${tmS(f)} × ${tmS(z1)}`, "g"]] }) : F(f, { st:1 }), fin:() => F(f, { st:2, fl:tmS(f), tx:[[`${Mt} = ${tmS(f)} × ${tmS(z1)}`, "g"]] }), w:[LINE(EQA(Mt, `${tmS(f)} × ${tmS(z1)}`), { gate:id, ans:id === "a2" })] }); };
    g1(f1_, A1, q1, "a1", `Check ${axT(q.F[0])}`); g1(f2_, A2, q2, "a2", `Check ${axT(q.F[1])}`);
    if(set.what) add("ot", "Is it the only one?", `${A1} and ${A2} both go into ${AX(Mt)}.`, { ask:askD(`Which of these do ${A1} and ${A2} both go into as well?`, [Y(AX(tmS(tmN(M.p * 2, 1, M.v))), `it has all the tiles of ${AX(Mt)}, and one more 2.`), [AX(tmS(tmN(M.p + 1, 1, M.v))), `${M.p + 1} isn’t made from the tiles of ${M.p}. ${(M.p + 1) % f1_.p ? f1_.p : f2_.p} doesn’t go into it.`], ["None: there is only one", `Put any more tiles with ${AX(Mt)}, and they will still go in.`]]) });
    live(add, "Make a term, and choose what to take out of it.");
  }

  /* ---------------- tab 2, Sweet: tens and ones, and then any number and ones ---------------- */
  function stepsRg(add, q, R, set){
    const { m, p, q:r, L:l } = q, c = m * p, k = m * r, E = R.e, f = R.f, X = LX(l), inn = poS(R.F.L), num = c * 10 + k, A = AX(E), K = [[c, l], [k, ""]], F = (n, o) => PK(K, n, Object.assign({ wl:`${m} rows of ${plain(axT(inn))}`, rs:[m], av:m, Rm:m + 2, X:{ [l]:10 }, num:1, L:{ [l]:10 } }, o || {})), F1 = (n, o) => F(n, Object.assign({ X:{ [l]:4 }, num:0 }, o || {})), tn = n => plE(n, "ten"), on = n => plE(n, "one"), bad = [2, 3, 4, 5].find(n => n !== m && (c % n || k % n) && n < Math.max(c, k)), rc = c % bad, rk = k % bad, lo = [rc ? plE(rc, "bar") : "", rk ? on(rk) : ""].filter(Boolean).join(" and ");
    add("nu", "Start with numbers", `${num} is ${tn(c)} and ${on(k)}.`, { dur:700, st0:F(0), ask:ms(1300, askD(`Deal them into ${m} equal rows. What is in each row?`, [Y(`${tn(p)} and ${on(r)}`, `that is ${p * 10 + r}, and ${m} × ${p * 10 + r} = ${num}.`), [`${tn(p)} and ${on(k)}`, `The ones have to be dealt out as well: ${k} ÷ ${m} = ${r}.`], [`${tn(c)} and ${on(r)}`, `The tens have to be dealt out as well: ${c} ÷ ${m} = ${p}.`]])), stV:z => z === "a" ? F(m, { lb:`${m} rows of ${p * 10 + r}`, tx:[`${num} = ${m} × ${p * 10 + r}`] }) : F(0), fin:() => F(m, { lb:`${m} rows of ${p * 10 + r}`, tx:[`${num} = ${m} × ${p * 10 + r}`] }), w:[LINE(`${num} = ${m} × ${p * 10 + r}`, { gate:"nu" })] });
    add("lt", "Let the ten be any number", `Put ${X} where each ten was, so there are ${c === 1 ? "one" : c} ${X}’s and ${k} ones.`, { dur:900, st0:F1(0), ask:ms(1300, askD(`Deal ${A} into ${m} equal rows. What is in each row?`, [Y(AX(inn), `${c} ÷ ${m} = ${p}, and ${k} ÷ ${m} = ${r}.`), [AX(`${xOf(p, l)} + ${k}`), `The ${k} has to be dealt out as well.`], [AX(`${xOf(c, l)} + ${r}`), `The ${X}’s have to be dealt out as well.`]])), stV:z => z === "a" ? F1(m, { lb:rowsW(m, inn) }) : F1(0), fin:() => F1(m, { lb:rowsW(m, inn) }) });
    add("wr", "Write it with brackets", `${m} rows of ${AX(inn)}.`, { ask:askD(`So how do you write ${A} as ${m} equal rows?`, [Y(AX(f), `${m} groups of ${AX(inn)}.`), [AX(`${xOf(c, l)} + ${r}`), `That has only one ${r}. There is one in every row.`], [AX(`${m} + ${inn}`), `That adds ${m}. There are ${m} rows, so multiply.`]]), stV:z => F1(m, z === "a" ? { lb:rowsW(m, inn), tx:[[`${E} = ${f}`, "g"]] } : { lb:rowsW(m, inn) }), fin:() => F1(m, { lb:rowsW(m, inn), tx:[[`${E} = ${f}`, "g"]] }), w:[LINE(EQA(E, f), { gate:"wr", ans:true }), SENT(`This is called factorising: ${m} goes into every term, so it is written once, in front.`, { gate:"wr" })] });
    if(set.tem) temS(add, `A student writes ${EQA(E, `${m}(${xOf(p, l)} + ${k})`)}. What would you say?`, [Y(`The ${k} hasn’t been dealt out. Each row gets ${r}`, `it should be ${AX(f)}.`), ["That is right", `Expand it: ${m} × ${k} is ${m * k}, not ${k}.`], [`You can’t deal out ${k}`, `You can: ${k} ÷ ${m} = ${r}.`]]);
    add("bk", "Check it", "Go back the other way.", { ask:askD(`How can you check that ${AX(f)} is right?`, [Y(`Expand it, and see if you get ${A}`, `${m} × ${AX(xOf(p, l))} is ${AX(xOf(c, l))}, and ${m} × ${r} is ${k}.`), [`See if ${p} + ${r} is ${m}`, `That has nothing to do with it. ${m} is how many rows there are.`], ["You can’t check it", "You can. Expanding undoes factorising."]]), w:[LINE(`Check: ${m} × ${AX(xOf(p, l))} = ${AX(xOf(c, l))}, and ${m} × ${r} = ${k}`, { gate:"bk" })] });
    if(bad) add("no", `Would ${bad} rows work?`, `Try to deal ${A} into ${bad} rows.`, { dur:700, st0:F1(0, { rs:[m, bad], Rm:Math.max(m, bad) + 2 }), ask:ms(1300, askD(`Can you make ${bad} equal rows?`, [Y(`No, ${lo} would be left over`, `${bad} doesn’t go into ${ltw([c % bad ? c : "", k % bad ? k : ""].filter(Boolean).map(String), "or")}.`), ["Yes, any number of rows will work", `${bad} doesn’t go into ${c % bad ? c : k}.`], [`No, because ${bad} is ${bad > m ? "more" : "less"} than ${m}`, `${bad > m ? "More" : "Fewer"} rows can work. The question is whether ${bad} goes into both numbers.`]])), stV:z => F1(z === "a" ? bad : 0, { rs:[m, bad], Rm:Math.max(m, bad) + 2 }), fin:() => F1(bad, { rs:[m, bad], Rm:Math.max(m, bad) + 2 }) });
    live(add, "Choose the bars and the ones, and deal them into rows.");
  }

  /* ---------------- tab 2, Mild: the class chooses the rows ---------------- */
  function stepsRc(add, q, R, set){
    const { c, k0:k, L:l } = q, E = R.e, A = AX(E), X = LX(l), h = R.F.h.p, inn = poS(R.F.L), f = R.f, D = divN(gcdT(c, k)), pI = n => poS(R.F.T.map(t => dvE(t, tmN(n, 1)))), K = [[c, l], [k, ""]], hiR = Math.max(6, h), F = (n, o) => PK(K, n, Object.assign({ wl:`${h} rows of ${plain(axT(pI(D[1])))}`, rs:Array.from({ length:hiR - 1 }, (_, i) => i + 2), Rm:hiR + 1.2, X:{ [l]:3 } }, c % n === 0 && k % n === 0 && n ? { lb:rowsW(n, pI(n)) } : {}, o || {})), fd = () => fdOf("fd", { r:0, tr:[] }), Dk = divN(k), Dc = divN(c), w1 = Dk.length > D.length ? Dk : Dc.length > D.length ? Dc : D.concat([2 * h]), w2 = D.slice(0, -1), bdg = w1.find(z => !D.includes(z)), d1 = D[D.length - 2], pw = pI(d1);
    add("fd", "Deal them into rows", `${c} bars of ${X}, and ${k} ones. Try different numbers of rows.`, { dur:700, rowsD:{ c, k, lo:2, hi:hiR }, st0:() => F(fd().r), ask:Object.assign(ms(600, askD("Which numbers of equal rows work, with nothing left over? (One row always does.)", [Y(listN(D), `each of them goes into both ${c} and ${k}.`), [listN(w1), w1 === Dk || w1 === Dc ? `${bdg} goes into ${w1 === Dk ? k : c}, but not into ${w1 === Dk ? c : k}.` : `${bdg} doesn’t go into ${c === k ? c : `${c} or ${k}`}.`], [listN(w2), `${h} works as well: ${c} ÷ ${h} = ${c / h}, and ${k} ÷ ${h} = ${k / h}.`]]))), stV:z => F(z === "a" && !fd().mv ? h : fd().r), fin:() => F(h), onV:z => { const f = fd(); f.mv = 0; if(z === "a"){ f.r = h; if(!f.tr.includes(h)) f.tr.push(h); } }, w:[LINE(`Rows that work: ${D.join(", ")}`, { gate:"fd" })] });
    add("mo", "The most rows", `${listN(D)} rows all work.`, { dur:500, st0:F(d1), ask:ms(1300, askD("What is the most equal rows that you can make?", [Y(N(h), `it is the highest number that goes into both ${c} and ${k}.`), [N(d1), `${d1} works, but ${h} works too, and it is more.`], c === k ? [N(2 * c), `${2 * c} doesn’t go into ${c}.`] : [N(Math.max(c, k)), `${Math.max(c, k)} goes into ${Math.max(c, k)}, but not into ${Math.min(c, k)}.`]])), stV:z => F(z === "a" ? h : d1), fin:() => F(h), w:[SENT(`${h} is the highest common factor of ${c} and ${k}.`, { gate:"mo" })] });
    add("wr", "Write it", `${h} rows of ${AX(inn)}.`, { ask:askD(`So what is ${A} in factorised form, with the most rows?`, [Y(AX(f), `${h} groups of ${AX(inn)}.`), [AX(`${d1}(${pw})`), `That is worth the same, but it has only ${d1} rows. ${h} work.`], [AX(`${h}(${poS([R.F.L[0], R.F.T[1]])})`), `The ${k} has to be dealt out as well: ${k} ÷ ${h} = ${k / h}.`]]), stV:z => F(h, z === "a" ? { tx:[[`${E} = ${f}`, "g"]] } : {}), fin:() => F(h, { tx:[[`${E} = ${f}`, "g"]] }), w:[LINE(EQA(E, f), { gate:"wr", ans:true })] });
    const [u1, u2] = R.F.L.map(t => t.p); add("wy", "Why not more?", `Each row holds ${AX(inn)}.`, { ask:askD(`How do you know that more rows won’t work?`, [Y(`Nothing but 1 goes into both ${u1} and ${u2}`, "so a row can’t be cut into smaller equal rows."), [`${h} is less than ${Math.min(c, k)}`, `${Math.min(c, k) - 1 > h ? Math.min(c, k) - 1 : h - 1} is less than ${Math.min(c, k)} too, and it doesn’t work.`], ["There is no more room", "The bars could be any size. It is the numbers that stop you."]]) });
    if(set.tem) temS(add, `A student makes ${d1} rows and writes ${EQA(E, `${d1}(${pw})`)}. What would you say?`, [Y("It is right, but you can still take more out", `${h / d1} goes into every term in the brackets.`), ["It is wrong", `Expand it, and you get ${A}. It is right, but more can come out.`], [`It should be ${AX(`${d1 * 2}(${pw})`)}`, `Expand it: ${d1 * 2} × ${AX(tmS(dvE(R.F.T[0], tmN(d1, 1))))} is ${AX(xOf(c * 2, l))}.`]]);
    if(set.what) add("ck", "Check it with a number", `${up1(isV(l, 5))}.`, { ask:askD(`${isV(l, 5)}. What should ${A} and ${AX(f)} both be worth?`, [Y(N(c * 5 + k), `${wkC(E, { [l]:5 })}, and ${wkC(f, { [l]:5 })}.`), [N(h * u1 * 5 + u2), `Work out the brackets first: ${wkC(f, { [l]:5 })}.`], ["Two different numbers", "They are the same bars and ones, so they are worth the same."]]), w:[LINE(`${WN({ [l]:5 })} both are ${c * 5 + k}`, { gate:"ck" })] });
    live(add, "Choose the bars and the ones, and deal them into rows.");
  }

  /* ---------------- tab 2, Medium: a difference. Say why first ---------------- */
  function stepsRd(add, q, R, set){
    const { c, k0:k, L:l } = q, E = R.e, A = AX(E), X = LX(l), h = R.F.h.p, [a, b] = R.F.L.map(t => Math.abs(t.p)), f = R.f, inn = poS(R.F.L), D = divN(gcdT(c, k)), G = rowG(f), v = Math.ceil(b / a) + 4, F = o => rwQ(G, { [l]:4 }, Object.assign({ wl:`${h} groups of ${plain(axT(inn))}`, ctR:1 }, ctD(G, { [l]:4 }, o || {}), o || {})), sp = o => F(Object.assign({ ga:1, cb:cbT(G) }, o || {})), gp = [[0, h - 1, `${h} rows of \`${inn}\``]], Dk = divN(k), Dc = divN(c), eq = (a1, a2) => a1.join() === a2.join(), wA = eq(Dk, D) ? D.concat([k * 2]) : Dk, wB = eq(Dc, D) || eq(Dc, wA) ? D.slice(1) : Dc, why = Z => { const z = Z.find(n => !D.includes(n)); return z ? `${z} doesn’t go into ${c % z ? c : k}.` : "1 goes into every number."; };
    add("wy", "What goes into both?", "Say why before you factorise.", { dur:700, st0:tlO(R), ask:ms(900, askD(`Which numbers go into both ${c} and ${k}?`, [Y(listN(D), `so the highest is ${h}.`), [listN(wA), why(wA)], [listN(wB), why(wB)]])), stV:z => tlO(R, z === "a" ? { st:1 } : {}), fin:() => tlO(R, { st:1 }), w:[SENT(`The highest common factor of ${c} and ${k} is ${h}.`, { gate:"wy" })] });
    add("di", `Take out ${h}`, `${h} goes in front. What stays in the brackets?`, { ask:ms(1500, askD(`What is left of ${AX(xOf(c, l))} and of ${k} when ${h} is taken out of each?`, [Y(`${AX(xOf(a, l))} and ${b}`, `${c} ÷ ${h} = ${a}, and ${k} ÷ ${h} = ${b}.`), [`${AX(xOf(a, l))} and ${k}`, `${h} has to be taken out of ${k} as well: ${k} ÷ ${h} = ${b}.`], b === 1 ? [`${AX(xOf(a, l))} and 0`, `${k} ÷ ${h} is 1, not 0.`] : [`${AX(xOf(c - h, l))} and ${k - h}`, `That takes ${h} away. Divide by ${h}.`]])), stV:z => tlO(R, z === "a" ? { st:2, fl:String(h), rr:rrT(R) } : { st:1 }), fin:() => tlO(R, { st:2, fl:String(h), rr:rrT(R) }), w:[LINE(`${AX(xOf(c, l))} = ${AX(`${h} × ${xOf(a, l)}`)}, and ${k} = ${h} × ${b}`, { gate:"di" })] });
    add("wr", "Write it", `${k} is taken away, so there is a minus sign in the brackets.`, { dur:700, st0:sp(), ask:ms(1300, askD(`So what is ${A} in factorised form?`, [Y(AX(f), `${h} rows of ${AX(inn)}.`), [AX(`${h}(${xOf(a, l)} − ${k})`), `${h} × ${k} is ${h * k}. The ${k} has to be divided too.`], [AX(`${h}(${xOf(a, l)} + ${b})`), `That expands to ${AX(`${xOf(c, l)} + ${k}`)}. The ${k} is taken away.`]])), stV:z => z === "a" ? F({ lb:gp, tx:[[`${E} = ${f}`, "g"]] }) : sp(), fin:() => F({ lb:gp, tx:[[`${E} = ${f}`, "g"]] }), w:[LINE(EQA(E, f), { gate:"wr", ans:true })] });
    if(b === 1) add("on", "Why is there a 1?", `${k} ÷ ${h} = 1.`, { ask:askD(`Could you leave the 1 out, and write ${AX(`${h}(${xOf(a, l)})`)}?`, [Y(`No, that is only ${AX(xOf(c, l))}`, `the 1 is there for the ${k}: ${h} × 1 = ${k}.`), ["Yes, 1 makes no difference", `Multiplying by 1 makes no difference. Here 1 is taken away.`], ["Yes, because nothing was left", `1 was left. ${h} × 1 is ${k}, and ${h} × 0 is 0.`]]) });
    if(set.tem) temS(add, `A student writes ${EQA(E, `${h}(${xOf(a, l)} − ${k})`)}. What would you say?`, [Y(`${h} was taken out of ${AX(xOf(c, l))}, but not out of ${k}`, `it should be ${AX(f)}.`), ["That is right", `Expand it: ${h} × ${k} is ${h * k}, not ${k}.`], [`${h} doesn’t go into ${k}`, `It does: ${k} ÷ ${h} = ${b}.`]]);
    add("ck", "Check it by expanding", "Go back the other way.", { dur:500, st0:F({ lb:gp, tx:[`${f}`] }), ask:ms(1200, askD(`Expand ${AX(f)}. What do you get?`, [Y(A, "that is where you started, so it is right."), [AX(`${xOf(c, l)} − ${b}`), b === k ? "" : `${h} multiplies the ${b} as well: ${h} × ${b} = ${k}.`], [AX(`${xOf(c, l)} + ${k}`), "The sign in the brackets is a minus."]])), stV:z => z === "a" ? sp({ tx:[[`${f} = ${E}`, "g"]] }) : F({ lb:gp, tx:[`${f}`] }), fin:() => sp({ tx:[[`${f} = ${E}`, "g"]] }), w:[LINE(`Check: ${EQA(f, E)}`, { gate:"ck" })] });
    if(set.what) add("nu", "And with a number", `${up1(isV(l, v))}.`, { ask:askD(`${isV(l, v)}. What are ${A} and ${AX(f)} worth?`, [Y(`Both are ${N(c * v - k)}`, `${wkC(E, { [l]:v })}, and ${wkC(f, { [l]:v })}.`), [`${N(c * v - k)} and ${N(h * a * v - b)}`, b * h === b ? "" : `Work out the brackets first: ${wkC(f, { [l]:v })}.`], [`${N(c * v)} and ${N(c * v - k)}`, `Take the ${k} away in the first one: ${wkC(E, { [l]:v })}.`]]) });
    live(add, "Choose the bars and the ones, and deal them into rows.");
  }

  /* ---------------- tab 2, Spicy: three terms, two letters ---------------- */
  function stepsR3(add, q, R, set){
    const E = R.e, A = AXB(E), T = R.F.T, h = R.F.h.p, L3 = R.F.L, f = R.f, inn = poS(L3), V = q.V, W0 = when(V), nm = T.map(t => t.p), lf = L3.map(t => tmS(t)), K = kindsT(T), F = (n, o) => PK(K, n, Object.assign({ wl:`${h} rows of ${plain(axT(inn))}`, rs:[h], av:h, Rm:h + 2 }, o || {})), only2 = [2, 3, 4, 5, 6].find(z => nm.filter(n => n % z === 0).length === 2), last = L3[2].p, lo2 = D => D.map(AX).map(String);
    add("wy", "What goes into all of them?", "It has to go into every term, not only two of them.", { dur:700, st0:F(0), ask:askD(`What is the highest number that goes into ${listN(nm)}?`, [Y(N(h), `${nm.map(n => `${n} ÷ ${h} = ${n / h}`).join(", ")}.`), only2 && only2 !== h ? [N(only2), `${only2} doesn’t go into ${nm.find(n => n % only2)}.`] : [N(h * 2), `${h * 2} doesn’t go into ${nm.find(n => n % (h * 2))}.`], ["1", `1 always works, but ${h} goes into all of them too.`]]) });
    const w1 = last === 1 ? [`${lf[0]}`, lf[1], "0"] : [lf[0], lf[1], String(nm[2])], w2 = [lf[0], tmS(T[1]), lf[2]]; add("di", "Deal out every term", `${h} equal rows.`, { ask:ms(1300, askD("What is in each row?", [Y(ltw(lf.map(AX)), "every term was dealt out."), [ltw(w1.map(AX)), last === 1 ? `${nm[2]} ÷ ${h} is 1, not 0. There is a one in every row.` : `The ${nm[2]} has to be dealt out as well: ${nm[2]} ÷ ${h} = ${last}.`], [ltw(w2.map(AX)), `${AX(tmS(T[1]))} has to be dealt out as well: ${nm[1]} ÷ ${h} = ${L3[1].p}.`]])), stV:z => z === "a" ? F(h, { lb:rowsW(h, inn) }) : F(0), fin:() => F(h, { lb:rowsW(h, inn) }) });
    const s1 = pcE(R.F.h, L3.slice(0, 2)), s2 = pcE(R.F.h, [L3[0], L3[1], T[2]]); add("wr", "Write it", `${h} rows of ${AX(inn)}.`, { ask:askD(`So what is ${A} in factorised form?`, [Y(AX(f), "three terms, so three things in the brackets."), [AX(s1), `That expands to ${AX(poS(T.slice(0, 2)))}. The ${nm[2]} has gone.`], [AX(s2), `${h} × ${nm[2]} is ${h * nm[2]}. The ${nm[2]} has to be divided too.`]]), stV:z => F(h, z === "a" ? { lb:rowsW(h, inn), tx:[[`${E} = ${f}`, "g"]] } : { lb:rowsW(h, inn) }), fin:() => F(h, { lb:rowsW(h, inn), tx:[[`${E} = ${f}`, "g"]] }), w:[LINE(EQA(E, f), { gate:"wr", ans:true })] });
    const v = vA(E, V), vb = vA(s1, V); add("nu", "Check it with numbers", `${up1(W0)}.`, { ask:askD(`${W0}. What are ${A} and ${AX(f)} worth?`, [Y(`Both are ${N(v)}`, `${wkC(E, V)}, and ${wkC(f, V)}.`), [`${N(v)} and ${N(vb)}`, `Look at the second one again: ${wkC(f, V)}.`], [`${N(v - nm[2])} and ${N(v)}`, `Look at the first one again: ${wkC(E, V)}.`]]), w:[LINE(`${WN(V)} both are ${N(v)}`, { gate:"nu" })] });
    add("jo", "Can you go further?", `Inside the brackets: ${AX(inn)}.`, { ask:askD(`Could you make ${AX(inn)} shorter?`, [Y("No, they aren’t like terms", "the letters are different, and the number has no letter."), [`Yes, ${AX(`${L3[0].p + L3[1].p + L3[2].p}${Object.keys(L3[0].v)[0]}${Object.keys(L3[1].v)[0]}`)}`, "That joins terms that aren’t alike."], ["Yes, by taking out another number", `Nothing but 1 goes into ${listN(L3.map(t => t.p))}.`]]) });
    live(add, "Choose the bars and the ones, and deal them into rows.");
  }
  /* ---------------- tab 3, Sweet: two rectangles that share a side which is a letter ---------------- */
  function stepsSq(add, q, R, set){
    const { a, L:l, v } = q, X = LX(l), E = R.e, A = AX(E), f = R.f, L = { [l]:v }, F = o => rc2(l, [l, a], L, o), NF = o => F(Object.assign({ num:1, hl:N(v), ct:[[0, N(v), ""], [1, N(a), ""]] }, o || {})), ar = [`${l}^2`, `${a}${l}`], n1 = `${v} × ${v} + ${a} × ${v} = ${v} × ${v + a} = ${v * (v + a)}`;
    add("nu", "Start with numbers", `Both rectangles are ${v} high.`, { dur:700, st0:NF({ ga:1, ar:[N(v * v), N(a * v)] }), ask:ms(1400, askD(`${v} × ${v} + ${a} × ${v}. What is the quick way?`, [Y(`${v} × ${v + a} = ${v * (v + a)}`, `they share the side that is ${v}, so put them together.`), [`${2 * v} × ${v + a} = ${2 * v * (v + a)}`, `Side by side, they are still ${v} high.`], [`${v} × ${v * a} = ${v * v * a}`, `The other sides are ${v} and ${a}, end to end. Add them.`]])), stV:z => z === "a" ? NF({ tx:[n1] }) : NF({ ga:1, ar:[N(v * v), N(a * v)] }), fin:() => NF({ tx:[n1] }), w:[LINE(n1, { gate:"nu" })] });
    add("sh", `Let the ${v} be any number`, `${A} is ${AX(`${l} × ${l}`)} and ${AX(`${a} × ${l}`)}.`, { dur:900, st0:F({ ga:1, ar }), ask:askD(`What goes into both ${AX(`${l}^2`)} and ${AX(`${a}${l}`)}?`, [Y(X, `both rectangles are ${X} high.`), [N(a), `${AX(`${l}^2`)} is ${X} × ${X}. There is no ${a} in it.`], [AX(`${l}^2`), `${AX(`${a}${l}`)} has only one ${X} in it.`]]) });
    add("lf", `Take out the ${axT(l)}`, `${X} goes in front.`, { dur:600, st0:TL(R.F.T, R.F.h, { st:1, wr:`${l} × ${a}` }), ask:ms(1200, askD(`What is left of each term?`, [Y(`${X} and ${a}`, `${AX(`${l}^2`)} is ${X} × ${X}, and ${AX(`${a}${l}`)} is ${X} × ${a}.`), [`${AX(`${l}^2`)} and ${a}`, `One ${X} has been taken out of ${AX(`${l}^2`)}, so one ${X} is left.`], [`1 and ${a}`, `${AX(`${l}^2`)} is two ${X}’s multiplied. Take one out, and the other is left.`]])), stV:z => TL(R.F.T, R.F.h, z === "a" ? { st:2, fl:l, wr:`${l} × ${a}`, rr:[`${l} × ${l}`, `${l} × ${a}`] } : { st:1, wr:`${l} × ${a}` }), fin:() => TL(R.F.T, R.F.h, { st:2, fl:l, wr:`${l} × ${a}`, rr:[`${l} × ${l}`, `${l} × ${a}`] }) });
    add("wr", "Write it", "Push the rectangles together.", { dur:700, st0:F({ ga:1, ar }), ask:ms(1300, askD(`So what is ${A} as one rectangle?`, [Y(AX(f), `${X} high, and ${AX(`${l} + ${a}`)} long.`), [AX(`${l}(${l} + ${a}${l})`), `The ${X} has to be taken out of ${AX(`${a}${l}`)} as well.`], [AX(`${l}^2(1 + ${a})`), `${AX(`${l}^2`)} doesn’t go into ${AX(`${a}${l}`)}.`]])), stV:z => F(z === "a" ? { tx:[[`${E} = ${f}`, "g"]] } : { ga:1, ar }), fin:() => F({ tx:[[`${E} = ${f}`, "g"]] }), w:[LINE(EQA(E, f), { gate:"wr", ans:true })] });
    if(set.tem) temS(add, `A student writes ${EQA(E, `${a + 1}${l}^2`)}. What would you say?`, [Y(`${AX(`${l}^2`)} and ${AX(`${a}${l}`)} aren’t like terms, so they can’t be joined`, `but they share ${anL(l)}, so it can be ${AX(f)}.`), ["That is right", `Try ${X} = ${v}: ${v * v + a * v} and ${(a + 1) * v * v} aren’t the same.`], [`It should be ${AX(`${a}${l}^3`)}`, `That multiplies them. Here they are added.`]]);
    add("ck", "Check it by expanding", "Go back the other way.", { ask:askD(`Expand ${AX(f)}. What do you get?`, [Y(A, "that is where you started, so it is right."), [AX(`${l}^2 + ${a}`), `The ${X} multiplies the ${a} as well.`], [AX(`2${l} + ${a}${l}`), `${X} × ${X} is ${AX(`${l}^2`)}, not ${AX(`2${l}`)}.`]]), w:[LINE(`Check: ${EQA(f, E)}`, { gate:"ck" })] });
    live(add, "Choose the two terms, and what to take out of them.");
  }

  /* ---------------- tab 3: tiles. Which ones are in every term? ---------------- */
  const tlO = (R, o) => { const h = R.F.h, L = R.F.L, wr = L.map(t => `${tmS(h)} × ${tmS(aT(t))}`).reduce((a, b) => axW(b, 10) > axW(a, 10) ? b : a); return TL(R.F.T, h, Object.assign({ wr, flR:1 }, o || {})); };
  const rrT = R => R.F.L.map(t => `${tmS(R.F.h)} × ${tmS(aT(t))}`);
  /* the most that comes out, with two slips: what is said about them is worked out from the terms */
  const numT = t => tmN(Math.abs(t.p), 1), letT = t => tmN(1, 1, t.v);
  function hcOpt(R){ const h = R.F.h, T = R.F.T.map(aT), Ls = Object.keys(h.v), all = Object.keys(Object.assign({}, ...T.map(t => t.v))), C = []; const put = (t, w) => { const s = tmS(t); if(s !== tmS(h) && !C.some(c => c[0] === AX(s))) C.push([AX(s), w]); };
    const not = t => { const b = T.find(z => !dvE(z, t)); return b ? `${up1(lackW(b, t))}.` : ""; };
    if(h.p > 1 && Ls.length) put(numT(h), `There is ${anL(Ls[0])} in every term as well.`); const big = T.reduce((a, t) => t.p > a.p ? t : a, T[0]), alt = [tmN(h.p * 2, 1, h.v), ...Ls.map(k => tmM(h, tmN(1, 1, { [k]:1 }))), ...all.filter(k => !h.v[k]).map(k => tmM(h, tmN(1, 1, { [k]:1 }))), tmN(big.p, 1, h.v)].filter(t => T.some(z => !dvE(z, t)) && T.some(z => dvE(z, t)));
    alt.forEach(t => put(t, not(t))); if(C.length < 2) [...pfN(h.p).map(n => tmN(n, 1)), ...Ls.map(k => tmN(1, 1, { [k]:1 }))].forEach(t => { const y = dvE(h, t); if(y) put(y, `${tmS(y) === "1" ? "1 goes into everything" : `${AX(tmS(y))} goes into every term`}, but ${AX(tmS(h))} does too, and it is more.`); }); return C.slice(0, 2); }
  function leftOpt(R, V){ const L = R.F.L.map(aT), T = R.F.T.map(aT), h = R.F.h, ok = ltw(L.map(t => AX(tmS(t)))), C = []; const put = (A, w) => { const s = ltw(A.map(a => AX(a))); if(s !== ok && !C.some(c => c[0] === s)) C.push([s, w]); }, S = L.map(t => tmS(t)), i1 = L.findIndex(t => t.p === 1 && !Object.keys(t.v).length); if(i1 >= 0) put(S.map((s, i) => i === i1 ? "0" : s), `${AX(tmS(T[i1]))} taken out of ${AX(tmS(T[i1]))} leaves 1, because ${AX(`${tmS(T[i1])} × 1`)} is ${AX(tmS(T[i1]))}.`);
    const n = L.length - 1; if(h.p > 1) put(S.map((s, i) => i === n ? tmS(tmN(T[n].p, 1, L[n].v)) : s), `The ${h.p} has to be taken out of ${AX(tmS(T[n]))} as well: ${T[n].p} ÷ ${h.p} = ${T[n].p / h.p}.`); const k = Object.keys(h.v)[0], tk = (i, k) => `The ${LX(k)} was taken out of ${AX(tmS(T[i]))}, so there ${L[i].v[k] ? "is only one left" : "is none left"}.`; if(k) [0, n].forEach(j => put(S.map((s, i) => i !== j ? s : tmS(tmM(L[j], tmN(1, 1, { [k]:1 })))), tk(j, k))); if(h.p > 1) put(S.map((s, i) => i ? s : tmS(tmN(T[0].p, 1, L[0].v))), `The ${h.p} has to be taken out of ${AX(tmS(T[0]))} as well: ${T[0].p} ÷ ${h.p} = ${T[0].p / h.p}.`); if(!k && h.p > 1) put(S.map((s, i) => tmS(tmN(Math.max(1, T[i].p - h.p), 1, L[i].v))), `That takes ${h.p} away. Divide by ${h.p}.`); return C.slice(0, 2); }
  const sgnE = L => poS(L), frmE = (h, L) => `${tmS(h)}(${poS(L)})`;
  /* the factorised form, with two slips */
  function frmOpt(R, V){ const h = R.F.h, L = R.F.L, T = R.F.T, n = L.length - 1, C = [], f = R.f, put = (s, w) => { if(!same2(s, f) && !C.some(c => c[0] === AX(s))) C.push([AX(s), w]); }, one = aT(L[n]).p === 1 && !Object.keys(L[n].v).length, ex = (a, b) => `${AX(tmS(a))} × ${AX(tmS(aT(b)))} is ${AX(tmS(tmM(a, aT(b))))}`;
    if(one) put(frmE(h, L.slice(0, n)), `That expands to ${AX(poS(T.slice(0, n)))}. The ${AX(tmS(aT(T[n])))} has gone.`); put(frmE(h, L.slice(0, n).concat([T[n]])), `${ex(h, T[n])}, not ${AX(tmS(aT(T[n])))}.`); if(L.some(t => t.p < 0)) put(frmE(h, L.map(aT)), `That expands to ${AX(poS(T.map(aT)))}. Look at the sign.`); put(frmE(h, [T[0]].concat(L.slice(1))), `${ex(h, T[0])}, not ${AX(tmS(T[0]))}.`); return C.slice(0, 2); }
  /* a long one can break before each + */
  const wkT = (e, V) => `<span class="nw eqn eqE">${readT(e).map(trV).map((t, i) => `<span class="nw0">${i ? t.p < 0 ? "− " : "+ " : ""}${axH0(putA(tmS(i ? aT(t) : t), V))}</span>`).join(" ")} <span class="nw0">${eqV(vA(e, V), 2)}</span></span>`;
  function outSteps(add, R, o){
    const E = R.e, A = AXB(E), h = R.F.h, H = AX(tmS(h)), f = R.f, L = R.F.L, n = L.length, both = n === 2 ? "both terms" : "every term";
    add("ti", o.ti || "Which tiles are shared?", o.tip || `Each term is broken into tiles.`, { dur:700, st0:tlO(R), ask:ms(900, askD(n === 2 ? `What is the most that goes into ${AX(tmS(R.F.T[0]))} and into ${AX(tmS(aT(R.F.T[1])))}?` : `What is the most that goes into all ${wdN(n)} terms?`, [Y(H, `${tlW(h)}: ${tlT(h).length === 1 ? "that tile is" : "those tiles are"} in ${both}.`), ...hcOpt(R)])), stV:z => tlO(R, z === "a" ? { st:1 } : {}), fin:() => tlO(R, { st:1 }), w:[SENT(`The highest common factor is ${H}.`, { gate:"ti" })] });
    add("lf", `Take out ${axT(tmS(h))}`, "The other tiles are what is left.", { ask:ms(1500, askD("What is left of each term?", [Y(ltw(L.map(t => AX(tmS(aT(t))))), `${ltw(rrT(R).map((s, i) => `${AX(tmS(aT(R.F.T[i])))} is ${AX(s)}`))}.`), ...leftOpt(R)])), stV:z => tlO(R, z === "a" ? { st:2, fl:tmS(h), rr:rrT(R) } : { st:1 }), fin:() => tlO(R, { st:2, fl:tmS(h), rr:rrT(R) }) });
    add("wr", "Write it", `${H} is in ${both}, so write it once, in front.`, { ask:ms(1500, askD(`So what is ${A} in factorised form?`, [Y(AX(f), `${H} × everything that is left.`), ...frmOpt(R)])), stV:z => tlO(R, z === "a" ? { st:3, fl:tmS(h), tx:[[`${E} = ${f}`, "g"]] } : { st:2, fl:tmS(h), rr:rrT(R) }), fin:() => tlO(R, { st:3, fl:tmS(h), tx:[[`${E} = ${f}`, "g"]] }), w:[LINE(EQA(E, f), { gate:"wr", ans:true })] });
    const li = L.findIndex(t => Math.abs(t.p) === 1 && !Object.keys(t.v).length); if(li >= 0) add("on", "Why is there a 1?", `${AX(tmS(aT(R.F.T[li])))} was taken out of ${AX(tmS(aT(R.F.T[li])))}.`, { ask:askD(`Could you leave the 1 out?`, [Y(`No, then the ${AX(tmS(aT(R.F.T[li])))} would be missing when you expand it`, `${AX(`${tmS(h)} × 1`)} is ${AX(tmS(aT(R.F.T[li])))}.`), ["Yes, because nothing is left", `1 is left. ${AX(`${tmS(h)} × 0`)} would be 0.`], ["Yes, because 1 changes nothing", "Multiplying by 1 changes nothing. Here the 1 is added or taken away."]]) });
  }
  const numsK = (V, e) => `${when(V)}.`;
  function stepsTi(add, q, R, set){
    const E = R.e, A = AXB(E), V = q.V, W0 = when(V), f = R.f, h = R.F.h, [L1, L2] = R.F.L, [T1, T2] = R.F.T, v = vA(E, V), s1 = frmE(h, [L1, T2]), s2 = frmE(h, [L1, tmN(T2.p, 1, L2.v)]), W = { a:AX(f), b:AX(s1), c:AX(s2) }, bad = z => vA(z, V), P1 = tlO(R);
    callS(add, "gs", "", P1, `Which one is the same as ${A}?`, shufBy(q, ["a", "b", "c"].map(k => [k, W[k]]), "gs"), "a");
    const e1 = vA(tmS(T1), V), w3 = [e1 + vA(tmS(T2), V) + 10, e1, v + 5].find(z => !near(z, v) && !near(z, bad(s1)));
    add("nu", "Test it with numbers", `${up1(W0)}.`, { ask:askD(`${W0}. What is ${A} worth?`, [Y(N(v), `${wkC(E, V)}.`), [N(bad(s1)), `Work it out one term at a time: ${wkC(E, V)}.`], [N(w3), `Work it out one term at a time: ${wkC(E, V)}.`]]), w:[LINE(`${WN(V)} ${wkC(E, V)}`, { gate:"nu" })] });
    add("wh", "Which one matches?", `It has to be worth ${N(v)} too.`, { back:calledBack("gs", W, "a"), ask:askD(`Which one is worth ${N(v)} as well?`, [Y(W.a, `${wkC(f, V)}.`), [W.b, `${wkC(s1, V)}. Nothing was taken out of ${AX(tmS(T2))}.`], [W.c, `${wkC(s2, V)}. The ${h.p} wasn’t taken out of ${AX(tmS(T2))}.`]]) });
    outSteps(add, R, { ti:"Now see why" });
    if(set.tem) temS(add, `A student writes ${EQA(E, s1)}. What would you say?`, [Y(`${AX(tmS(h))} was taken out of the first term, but not out of the second`, `it should be ${AX(f)}.`), ["That is right", `When ${W0} they are ${N(v)} and ${N(bad(s1))}.`], ["You can’t take a letter out", "You can, if it is in every term."]]);
    live(add, "Choose the two terms, and what to take out of them.");
  }
  function stepsTm(add, q, R, set){
    const E = R.e, A = AXB(E), V = q.V, W0 = when(V), f = R.f, h = R.F.h, T = R.F.T, v = vA(E, V), ks = Object.keys(h.v), hn = tmN(h.p, 1), wrong = frmOpt(R)[0], ws = plain(wrong[0].replace(/<[^>]*>/g, "")), all = T.map(t => Object.keys(aT(t).v)), nb = T.map(t => Math.abs(t.p));
    add("wy", "Look before you start", "Look at the whole of each term.", { dur:700, st0:tlO(R), ask:askD(`${A}: the highest common factor of ${nb[0]} and ${nb[1]} is ${h.p}. Is that all you can take out?`, [Y(`No, ${LX(ks[0])} is in both terms as well`, `so ${AX(tmS(h))} goes into both.`), [`Yes, because only numbers can be common factors`, `A letter stands for a number, so it can be a factor too.`], [`No, ${nb.join(" and ")} have a higher one`, `Nothing higher than ${h.p} goes into both ${nb[0]} and ${nb[1]}.`]]) });
    outSteps(add, R, { ti:"Find the most that goes into both", tip:"Look at the numbers, and then at the letters." });
    if(set.tem) temS(add, `A student writes ${EQA(E, frmE(hn, T.map(t => dvE(t, hn))))}. What would you say?`, [Y(`It is right, but ${LX(ks[0])} is still in every term, so take that out too`, `it becomes ${AX(f)}.`), ["It is wrong", `Expand it, and you get ${A}. It is right, but not finished.`], ["It is finished", `${LX(ks[0])} still goes into both terms in the brackets.`]]);
    const g1 = vA(tmS(h), V), ins = vA(poS(R.F.L), V), w1 = g1 + ins, w2 = h.p * ins; add("nu", "Check it with a number", `${up1(W0)}.`, { ask:askD(`${W0}. ${A} is worth ${N(v)}. What is ${AX(f)} worth?`, [Y(`${N(v)}, so it matches`, `${wkC(f, V)}.`), [near(w1, v) ? N(w1 + 1) : N(w1), `That adds them. ${AX(tmS(h))} multiplies the brackets: ${N(g1)} × ${N(ins)}.`], [near(w2, v) || near(w2, w1) ? N(v + g1) : N(w2), `${AX(tmS(h))} is ${N(g1)}, and the brackets are ${N(ins)}: ${N(g1)} × ${N(ins)}.`]]), w:[LINE(`${WN(V)} ${wkC(f, V)}`, { gate:"nu" })] });
    live(add, "Choose the two terms, and what to take out of them.");
  }
  function stepsT3(add, q, R, set){
    const E = R.e, A = AXB(E), f = R.f, V = q.V, W0 = when(V), L = R.F.L, h = R.F.h, v = vA(E, V), n = L.length, wr = frmE(h, L.slice(0, n - 1)), vb = vA(wr, V), lt = Object.keys(Object.assign({}, ...L.map(t => t.v)));
    outSteps(add, R, n > 2 ? { ti:"What goes into all three?", tip:"It isn’t enough to go into two of them." } : {});
    add("fn", "Is there any more?", `Look inside the brackets: ${AX(poS(L))}.`, { ask:askD("How do you know that you have taken out as much as you can?", [Y(`Nothing but 1 goes into ${ltw(L.map(t => sayT(t)))}`, `so there is nothing left to take out of ${n > 2 ? "all three" : "both"}.`), [`There are ${wdN(n)} terms, and there were ${wdN(n)} at the start`, "There are always as many terms as you started with."], lt.length ? ["There are no letters left in the brackets", `There are: ${AX(poS(L))}. A letter can stay if it isn’t in every term.`] : ["There is a number in front of the brackets", "There could be a number in front, and still more to come out."]]) });
    add("nu", "Check it with numbers", `${up1(W0)}.`, { ask:askD(`${W0}. What are ${A} and ${AX(f)} worth?`, [Y(`Both are ${N(v)}`, `${wkT(E, V)}, and ${wkC(f, V)}.`), [`${N(v)} and ${N(vb)}`, `Look at the second one again: ${wkC(f, V)}.`], [`${N(v + 2)} and ${N(v)}`, `Look at the first one again: ${wkT(E, V)}.`]]), w:[LINE(`${WN(V)} both are ${N(v)}`, { gate:"nu" })] });
    live(add, "Choose the two terms, and what to take out of them.");
  }

  /* ---------------- tab 4, Sweet: is it right? Expand it and see ---------------- */
  function stepsCk(add, q, R, set){
    const { m, p, q:r, L:l, w } = q, X = LX(l), E = R.e, A = AX(E), g = w ? `${m}(${xOf(p, l)} + ${m * r})` : R.f, gA = AX(g), G = rowG(g), ex = poS(exB(readB(g))), k = m * r, k2 = w ? m * k : k, F = o => rwQ(G, { [l]:4 }, Object.assign({ wl:`${m} rows of ${plain(axT(w ? `${xOf(p, l)} + ${k}` : poS(R.F.L)))}` }, o || {})), inn = poS(G.B[0].P), gp = [[0, m - 1, `${m} rows of \`${inn}\``]], sm = r === 1 ? k2 + 1 : k2 - (w ? m * k - k : m * r - r);
    add("ex", "Expand it", `Someone has factorised ${A}.`, { dur:700, st0:F({ lb:gp }), ask:ms(1300, askD(`They wrote ${gA}. What does that expand to?`, [Y(AX(ex), `${m} × ${AX(xOf(p, l))} is ${AX(xOf(m * p, l))}, and ${m} × ${w ? k : r} is ${k2}.`), [AX(`${xOf(m * p, l)} + ${w ? k : r}`), `The ${m} multiplies the ${w ? k : r} as well.`], m * p !== m + p ? [AX(`${xOf(m + p, l)} + ${m + (w ? k : r)}`), `There are ${m} groups, so multiply. Don’t add.`] : [AX(`${xOf(p, l)} + ${k2}`), `The ${m} multiplies the ${AX(xOf(p, l))} as well.`]])), stV:z => z === "a" ? F({ ga:1, cb:cbT(G), tx:[`${g} = ${ex}`] }) : F({ lb:gp }), fin:() => F({ ga:1, cb:cbT(G), tx:[`${g} = ${ex}`] }), w:[LINE(EQA(g, ex), { gate:"ex" })] });
    add("vd", "Is it right?", `It has to come back to ${A}.`, { ask:askD(`So is ${EQA(E, g).replace("≠", "=")} right?`, w ? [Y(`No, it expands to ${AX(ex)}`, `that isn’t ${A}.`), ["Yes, it looks right", `Expand it: you get ${AX(ex)}, not ${A}.`], ["You can’t tell without a number", "You can. Expand it, and see if you come back to the start."]] : [Y(`Yes, it expands to ${A}`, "it comes back to the start."), [`No, because ${gA} looks different`, "It is written another way, but it is worth the same."], ["You can’t tell without a number", "You can. Expand it, and see if you come back to the start."]]), w:[LINE(w ? `${A} ≠ ${gA}` : EQA(E, g), { gate:"vd", ans:!w })] });
    if(w) add("fx", "Put it right", `${m} rows of what?`, { dur:600, st0:rwQ(rowG(R.f), { [l]:4 }, { ga:1, cb:cbT(rowG(R.f)) }), ask:ms(1200, askD(`What should ${A} be, with ${m} in front?`, [Y(AX(R.f), `${k} ÷ ${m} = ${r}.`), [gA, `That expands to ${AX(ex)}.`], [AX(`${m}(${xOf(m * p, l)} + ${r})`), `${m} × ${AX(xOf(m * p, l))} is ${AX(xOf(m * m * p, l))}. The ${AX(xOf(m * p, l))} has to be divided too.`]])), stV:z => { const G2 = rowG(R.f); return z === "a" ? rwQ(G2, { [l]:4 }, { lb:[[0, m - 1, `${m} rows of \`${poS(R.F.L)}\``]], wl:`${m} rows of ${plain(axT(poS(R.F.L)))}`, tx:[[`${E} = ${R.f}`, "g"]] }) : rwQ(G2, { [l]:4 }, { ga:1, cb:cbT(G2) }); }, fin:() => rwQ(rowG(R.f), { [l]:4 }, { lb:[[0, m - 1, `${m} rows of \`${poS(R.F.L)}\``]], wl:`${m} rows of ${plain(axT(poS(R.F.L)))}`, tx:[[`${E} = ${R.f}`, "g"]] }), w:[LINE(EQA(E, R.f), { gate:"fx", ans:true })] });
    add("fn", "Is it finished?", "Right is not the same as finished.", { ask:askD(`Can anything else be taken out of ${AX(poS(R.F.L))}?`, [Y(`No, nothing but 1 goes into both ${AX(xOf(p, l))} and ${r}`, "so it is finished."), [`Yes, the ${X}`, `There is no ${X} in ${r}.`], [`Yes, ${m} again`, `${m} doesn’t go into ${p % m ? p : r}.`]]), w:[SENT(`${AX(R.f)} is finished: nothing more can come out.`, { gate:"fn" })] });
    if(set.what) add("nu", "Check it with a number too", `${up1(isV(l, 4))}.`, { ask:askD(`${isV(l, 4)}. What are ${A} and ${AX(R.f)} worth?`, [Y(`Both are ${N(m * p * 4 + k)}`, `${wkC(E, { [l]:4 })}, and ${wkC(R.f, { [l]:4 })}.`), [`${N(m * p * 4 + k)} and ${N(m * p * 4 + r)}`, `Work out the brackets first: ${wkC(R.f, { [l]:4 })}.`], [`${N(m * p + k)} and ${N(m * p * 4 + k)}`, `Look at the first one again: ${wkC(E, { [l]:4 })}.`]]) });
    live(add, "Make one yourself, and see if it is finished.");
  }

  /* ---------------- tab 4, Mild: right, but is it finished? ---------------- */
  function stepsFi(add, q, R, set){
    const { c, k0:k, d, L:l } = q, X = LX(l), E = R.e, A = AX(E), h = R.F.h.p, f = R.f, pt = tmN(d, 1), M = R.F.T.map(t => dvE(t, pt)), im = poS(M), g = `${d}(${im})`, gA = AX(g), e = h / d, inn = poS(R.F.L), [m1, m2] = M.map(t => t.p), F = (n, o) => PK([[c, l], [k, ""]], n, Object.assign({ wl:`${d} rows of ${plain(axT(im))}`, rs:[d, h], Rm:Math.max(6, h) + .2, X:{ [l]:3 } }, n ? { lb:rowsW(n, n === d ? im : inn) } : {}, o || {}));
    add("rt", "Is it right?", `Someone wrote ${EQA(E, g)}.`, { dur:700, st0:F(d), ask:askD(`Expand ${gA}. Is it right?`, [Y(`Yes, it comes back to ${A}`, `${d} × ${AX(xOf(m1, l))} is ${AX(xOf(c, l))}, and ${d} × ${m2} is ${k}.`), [`No, it makes ${AX(`${xOf(c, l)} + ${m2}`)}`, `The ${d} multiplies the ${m2} as well: ${d} × ${m2} = ${k}.`], [`No, there should be a ${h} in front`, `It can have ${h} in front, but ${gA} is worth the same as ${A}.`]]), stV:z => F(d, z === "a" ? { tx:[[`${E} = ${g}`, "g"]] } : {}), fin:() => F(d, { tx:[[`${E} = ${g}`, "g"]] }), w:[LINE(EQA(E, g), { gate:"rt" })] });
    add("fn", "Is it finished?", `Look inside the brackets: ${AX(im)}.`, { ask:askD(`Is ${gA} finished?`, [Y(`No, ${e} goes into both ${AX(xOf(m1, l))} and ${m2}`, "so more can come out."), ["Yes, because it is right", "It is right. Finished means that nothing more can come out."], [`No, because there is still ${anL(l)} in it`, `The ${X} can stay. It isn’t in ${m2}, so it can’t come out.`]]), w:[SENT(`${gA} is right, but it isn’t finished.`, { gate:"fn" })] });
    add("ag", `Take out the ${e}`, `Each of the ${d} rows can be cut into ${e} equal rows.`, { ask:ms(1500, askD(`${d} rows, each cut into ${e}. What do you have now?`, [Y(AX(f), `${d} × ${e} is ${h}, so there are ${h} rows of ${AX(inn)}.`), d + e !== h ? [AX(`${d + e}(${inn})`), `${d} rows, each cut into ${e}, is ${d} × ${e} rows, not ${d} + ${e}.`] : [AX(`${h}(${im})`), `The rows are shorter now. Each one holds ${AX(inn)}.`], [AX(`${e}(${inn})`), `The ${d} is still there: ${d} × ${e} = ${h}.`]])), stV:z => z === "a" ? F(h, { tx:[[`${g} = ${d} × ${e}(${inn}) = ${f}`, "g"]] }) : F(d), fin:() => F(h, { tx:[[`${g} = ${d} × ${e}(${inn}) = ${f}`, "g"]] }), w:[LINE(`${EQA(g, `${d} × ${e}(${inn})`)}`, { gate:"ag" }), LINE(EQA(E, f), { gate:"ag", ans:true })] });
    add("qk", "How could you get there in one go?", `From ${A} to ${AX(f)}.`, { ask:askD("What would have finished it in one step?", [Y(`Taking out ${h}, the highest common factor of ${c} and ${k}`, "then nothing is left to take out."), ["Taking out the smallest common factor", `That is 1, and ${AX(`1(${E})`)} is where you started.`], [`Taking out ${Math.min(c, k) === h ? Math.max(c, k) : Math.min(c, k)}, ${Math.min(c, k) === h ? "the larger number" : "the smaller number"}`, `${Math.min(c, k) === h ? Math.max(c, k) : Math.min(c, k)} doesn’t go into ${Math.min(c, k) === h ? Math.min(c, k) : Math.max(c, k)}.`]]) });
    if(set.tem) temS(add, `A student says, “${gA} is wrong, because the answer is ${AX(f)}.” What would you say?`, [Y("It isn’t wrong. It isn’t finished", `both expand to ${A}.`), ["That is right", `Expand ${gA}: you get ${A}.`], [`${AX(f)} is the wrong one`, `Expand ${AX(f)}: you get ${A} too, and nothing more can come out.`]]);
    if(set.what) add("nu", "Are they worth the same?", `${up1(isV(l, 2))}.`, { ask:askD(`${isV(l, 2)}. What are ${gA} and ${AX(f)} worth?`, [Y(`Both are ${N(2 * c + k)}`, `${wkC(g, { [l]:2 })}, and ${wkC(f, { [l]:2 })}.`), [`${N(2 * c + k)} and ${N(2 * R.F.L[0].p + R.F.L[1].p)}`, `Look at the second one again: ${wkC(f, { [l]:2 })}.`], ["The finished one is worth more", "It is the same bars and ones, in more rows."]]) });
    live(add, "Make one yourself, and see if it is finished.");
  }

  /* ---------------- tab 4, Medium: which one is finished? ---------------- */
  const inHc = s => hcT(readB(s)[0].P.map(aT));
  function stepsCh(add, q, R, set){
    const E = R.e, A = AX(E), f = R.f, V = q.V, W0 = when(V), O = q.O.slice(1).map(s => { const ok = same2(s, E), h = inHc(s); return { s, ok, h, w:ok ? `It is right, but ${AX(tmS(h))} still goes into ${ltw(readB(s)[0].P.map(t => AX(tmS(aT(t)))))}.` : `It expands to ${AX(poS(exB(readB(s))))}, not ${A}.` }; }), un = O.find(z => z.ok), v = vA(E, V), u2 = readB(un.s)[0], wx = frmE(tmM(u2.o, un.h), u2.P);
    add("wy", "What does finished mean?", "Say why before you choose.", { dur:700, st0:tlO(R), ask:askD("When is an expression fully factorised?", [Y("When nothing but 1 goes into every term in the brackets", "then there is nothing more to take out."), ["When there are no letters in the brackets", "A letter can stay in the brackets, if it isn’t in every term."], ["When it has brackets", "It can have brackets and still have more to come out."]]) });
    add("wh", "Which one is finished?", `They all started from ${A}.`, { ask:ms(1300, askD(`Which one is ${A}, fully factorised?`, [Y(AX(q.O[0]), `it expands to ${A}, and nothing more can come out.`), ...O.map(z => [AX(z.s), z.w])])), stV:z => tlO(R, z === "a" ? { st:3, fl:tmS(R.F.h), tx:[[`${E} = ${f}`, "g"]] } : {}), fin:() => tlO(R, { st:3, fl:tmS(R.F.h), tx:[[`${E} = ${f}`, "g"]] }), w:[LINE(EQA(E, f), { gate:"wh", ans:true })] });
    add("mo", "Finish the other one", `${AX(un.s)} is right, but not finished.`, { dur:600, st0:TL(R.F.T, u2.o, { st:3, fl:tmS(u2.o), flR:1, wr:tlO(R).wr, tx:[`${E} = ${un.s}`] }), ask:ms(1300, askD(`What do you do to finish ${AX(un.s)}?`, [Y(`Take out ${AX(tmS(un.h))}, and multiply it by the ${AX(tmS(u2.o))} in front`, `that gives ${AX(f)}.`), [`Take out ${AX(tmS(un.h))}, and leave the ${AX(tmS(u2.o))} as it is`, `What comes out has to go in front: ${AX(`${tmS(u2.o)} × ${tmS(un.h)}`)} is ${AX(tmS(R.F.h))}.`], [`Multiply only the front by ${AX(tmS(un.h))}`, `Then it is ${AX(wx)}, and that is worth more. Take it out of the brackets first.`]])), stV:z => z === "a" ? tlO(R, { st:3, fl:tmS(R.F.h), tx:[[`${E} = ${f}`, "g"]] }) : TL(R.F.T, u2.o, { st:3, fl:tmS(u2.o), flR:1, wr:tlO(R).wr, tx:[`${E} = ${un.s}`] }), fin:() => tlO(R, { st:3, fl:tmS(R.F.h), tx:[[`${E} = ${f}`, "g"]] }), w:[LINE(EQA(un.s, f), { gate:"mo" })] });
    add("nu", "Are they worth the same?", `${up1(W0)}.`, { ask:askD(`${W0}. What are ${AX(un.s)} and ${AX(f)} worth?`, [Y(`Both are ${N(v)}`, `${wkC(un.s, V)}, and ${wkC(f, V)}.`), ["The finished one is worth less, because it is shorter", "It is written another way. It is worth the same."], [`${N(v)} and ${N(v + vA(tmS(un.h), V))}`, `Look at the second one again: ${wkC(f, V)}.`]]), w:[LINE(`${WN(V)} both are ${N(v)}`, { gate:"nu" })] });
    live(add, "Make one yourself, and see if it is finished.");
  }

  /* ---------------- tab 4, Spicy: find the slip, and put it right ---------------- */
  function stepsWr(add, q, R, set){
    const z = WR[q.i], E = z.E, A = AX(E), sd = z.sd, S = AX(sd), V = z.V, W0 = when(V), f = R.f, v = vA(E, V), v2 = vA(sd, V), ls = Object.keys(V), m1 = s => ls.reduce((a, l) => mL(a, l), s), ex = poS(exB(readB(sd))), w3 = [v + v2, v + 1].find(a => !near(a, v) && !near(a, v2));
    add("ts", "Expand what they wrote", `Someone wrote ${EQA(E, sd)}.`, { dur:700, st0:tlO(R), ask:askD(`What does ${S} expand to?`, [Y(AX(ex), `that isn’t ${A}.`), [A, `Multiply everything in the brackets: you get ${AX(ex)}.`], ["You can’t expand it", `You can: ${AX(tmS(readB(sd)[0].o))} multiplies everything in the brackets.`]]), w:[LINE(EQA(sd, ex), { gate:"ts" })] });
    add("cl", "Test it with a number too", `${up1(W0)}.`, { ask:askD(`${W0}. What are ${A} and ${S} worth?`, [Y(`${N(v)} and ${N(v2)}, so they aren’t the same`, `${wkC(E, V)}, and ${wkC(sd, V)}.`), [`Both are ${N(v)}`, `Look at the second one again: ${wkC(sd, V)}.`], [`Both are ${N(v2)}`, `Look at the first one again: ${wkC(E, V)}.`]]), w:[LINE(`${A} ≠ ${S}`, { gate:"cl" })] });
    add("wh", "What went wrong?", "Find the step that isn’t right.", { dur:600, st0:tlO(R, { st:1 }), ask:ms(1300, askD(`What went wrong in ${EQA(E, sd)}?`, [Y(m1(z.wh[0]), "that is the slip."), ...z.wh.slice(1).map(w => w.map(m1))])), stV:y => tlO(R, y === "a" ? { st:2, fl:tmS(R.F.h), rr:rrT(R) } : { st:1 }), fin:() => tlO(R, { st:2, fl:tmS(R.F.h), rr:rrT(R) }) });
    const o2 = frmOpt(R).filter(o => o[0] !== S), oW = o2[0] || [AX(frmE(tmN(R.F.h.p, 1, {}), R.F.L)), ""]; add("fx", "Put it right", "Take out the most that goes into every term.", { ask:ms(1300, askD(`So what is ${A} in factorised form?`, [Y(AX(f), `when ${W0} it is ${N(v)}, as it should be.`), [S, `That expands to ${AX(ex)}.`], oW])), stV:y => tlO(R, y === "a" ? { st:3, fl:tmS(R.F.h), tx:[[`${E} = ${f}`, "g"]] } : { st:2, fl:tmS(R.F.h), rr:rrT(R) }), fin:() => tlO(R, { st:3, fl:tmS(R.F.h), tx:[[`${E} = ${f}`, "g"]] }), w:[LINE(EQA(E, f), { gate:"fx", ans:true })] });
    add("ti", "What would you tell them?", "Give them something that works every time.", { ask:askD("Which advice is the most useful?", [Y("Expand your answer, and see if you come back to the start", "it finds every one of these slips."), ["Make sure that the answer has brackets", "Theirs had brackets."], ["Do it again the same way", "The same slip can happen twice."]]) });
    live(add, "Make one yourself, and see if it is finished.");
  }

  /* ---------------- your own: is it right, and is it finished? ---------------- */
  const sayT = t => AX(tmS(aT(t)));
  function stepsEq(add, q, R, set){
    const E = R.e, A = AXB(E), g = q.g, gA = AX(g), B = readB(g)[0], o = B.o, P = B.P, T = exB(readB(g)), ex = poS(T), V = q.V, W0 = when(V), ok = same2(ex, E), h2 = hcT(P.map(aT)), fin = ok && doneF(g), f = R.f, n = P.length, all = n === 2 ? "both terms" : "every term", OA = AX(tmS(o)), pic = st => TL(R.F.T, o, Object.assign({ st, flR:1, wr:tlO(R).wr }, st === 3 ? { fl:tmS(o) } : {})), C = [], put = (s, w) => { if(!same2(s, ex) && !C.some(c => c[0] === AX(s))) C.push([AX(s), w]); }, sg = (t, s) => tmN(Math.abs(t.p) * Math.sign(s), 1, t.v);
    if(n > 1) put(poS([T[0]].concat(P.slice(1))), `The ${OA} multiplies every term in the brackets: ${OA} × ${sayT(P[1])} is ${sayT(T[1])}.`); if(!ok) put(E, `Multiply everything in the brackets, one term at a time: you get ${AX(ex)}.`); if(n > 1) put(poS([P[0]].concat(T.slice(1))), `The ${OA} multiplies the first term as well: ${OA} × ${sayT(P[0])} is ${sayT(T[0])}.`); if(n > 1) put(poS(T.slice(0, n - 1)), `The last term has gone: ${OA} × ${sayT(P[n - 1])} is ${sayT(T[n - 1])}.`); if(C.length < 2) C.push(["You can’t expand it", `You can: ${OA} multiplies everything in the brackets.`]);
    add("ex", "Expand it", `Someone wrote ${EQA(E, g).replace("≠", "=")}.`, { dur:700, st0:ok ? pic(3) : tlO(R), ask:ms(1300, askD(`What does ${gA} expand to?`, [Y(AX(ex), `${ltw(P.map((t, i) => `${OA} × ${sayT(t)} is ${sayT(T[i])}`))}.`), ...C.slice(0, 2)])), stV:z => ok ? z === "a" ? tlO(R, { tx:[`${g} = ${ex}`] }) : pic(3) : tlO(R), fin:() => ok ? tlO(R, { tx:[`${g} = ${ex}`] }) : tlO(R), w:[LINE(EQA(g, ex), { gate:"ex" })] });
    add("vd", "Is it right?", `It has to come back to ${A}.`, { ask:askD(`So is ${EQA(E, g).replace("≠", "=")} right?`, ok ? [Y(`Yes, it expands to ${A}`, "it comes back to the start."), [`No, because ${gA} looks different`, "It is written another way, but it is worth the same."], ["You can’t tell without a number", "You can. Expand it, and see if you come back to the start."]] : [Y(`No, it expands to ${AX(ex)}`, `that isn’t ${A}.`), ["Yes, it looks right", `Expand it: you get ${AX(ex)}, not ${A}.`], ["You can’t tell without a number", "You can. Expand it, and see if you come back to the start."]]), w:[LINE(ok ? EQA(E, g) : `${A} ≠ ${gA}`, { gate:"vd", ans:fin })] });
    if(ok) add("fn", "Is it finished?", `Look inside the brackets: ${AX(poS(P))}.`, { ask:askD(`Is ${gA} finished?`, fin ? [Y(`Yes, nothing but 1 goes into ${ltw(P.map(t => sayT(t)))}`, "so nothing more can come out."), ["No, because there are still brackets", "Factorising puts brackets in. They stay."], ["No, you can always take out more", `Nothing but 1 goes into ${all} in the brackets.`]] : [Y(`No, ${AX(tmS(h2))} goes into ${all} in the brackets`, "so more can come out."), ["Yes, because it is right", "It is right. Finished means that nothing more can come out."], ["Yes, because it has brackets", `Look inside them. ${AX(tmS(h2))} goes into ${ltw(P.map(t => sayT(t)))}.`]]), w:[SENT(fin ? `${gA} is right, and it is finished.` : `${gA} is right, but it isn’t finished.`, { gate:"fn" })] });
    const end = o2 => tlO(R, Object.assign({ st:3, fl:tmS(R.F.h), tx:[[`${E} = ${f}`, "g"]] }, o2 || {}));
    if(ok && !fin) add("ag", `Take out ${axT(tmS(h2))} as well`, "What comes out goes in front.", { dur:500, st0:pic(3), ask:ms(1400, askD("What do you have when nothing more can come out?", [Y(AX(f), `${AX(`${tmS(o)} × ${tmS(h2)}`)} is ${AX(tmS(R.F.h))}, and ${AX(poS(R.F.L))} is left.`), [AX(frmE(h2, R.F.L)), `The ${OA} is still in front as well: ${AX(`${tmS(o)} × ${tmS(h2)}`)} is ${AX(tmS(R.F.h))}.`], [AX(frmE(tmM(o, h2), P)), `${AX(tmS(h2))} has to come out of the brackets, not only go in front.`]])), stV:z => z === "a" ? end() : pic(3), fin:() => end(), w:[LINE(EQA(E, f), { gate:"ag", ans:true })] });
    if(!ok) add("fx", "Put it right", `${A}, with as much as you can taken out.`, { ask:ms(1300, askD(`So what is ${A} in factorised form?`, [Y(AX(f), `${AX(tmS(R.F.h))} is the most that goes into ${all}.`), [gA, `That expands to ${AX(ex)}.`], frmOpt(R).filter(z => z[0] !== gA)[0]])), stV:z => z === "a" ? end() : tlO(R), fin:() => end(), w:[LINE(EQA(E, f), { gate:"fx", ans:true })] });
    const v = vA(E, V), v2 = vA(g, V); add("nu", "Check it with a number", `${up1(W0)}.`, { ask:askD(`${W0}. What are ${A} and ${gA} worth?`, ok ? [Y(`Both are ${N(v)}`, `${wkC(E, V)}, and ${wkC(g, V)}.`), [`${N(v)} and ${N(v + vA(tmS(o), V))}`, `Look at the second one again: ${wkC(g, V)}.`], [`${N(v + 1)} and ${N(v)}`, `Look at the first one again: ${wkC(E, V)}.`]] : [Y(`${N(v)} and ${N(v2)}, so they aren’t the same`, `${wkC(E, V)}, and ${wkC(g, V)}.`), [`Both are ${N(v)}`, `Look at the second one again: ${wkC(g, V)}.`], [`Both are ${N(v2)}`, `Look at the first one again: ${wkC(E, V)}.`]]), w:[LINE(ok ? `${WN(V)} both are ${N(v)}` : `${WN(V)} they are ${N(v)} and ${N(v2)}`, { gate:"nu" })] });
    live(add, "Make one yourself, and see if it is finished.");
  }
  const STEPS = { eq:stepsEq, t2:stepsT3, mo:stepsMo, fp:stepsFp, is:stepsIs, mk:stepsMk, rg:stepsRg, rc:stepsRc, rd:stepsRd, r3:stepsR3, sq:stepsSq, ti:stepsTi, tm:stepsTm, t3:stepsT3, ck:stepsCk, fi:stepsFi, ch:stepsCh, wr:stepsWr };
  function stepsFor(add0, q, R, set){ LET2.clear(); (R.l2 || []).forEach(l => LET2.add(l)); const add1 = mixAdd(add0, q), add = (id, t, tip, o) => { const a = o && o.ask; if(a){ const nd = z => nwS(z).replace(/<\/span><\/span>([.,])/g, "$1</span></span>"); a.q = nd(a.q); if(a.why) Object.keys(a.why).forEach(k => { a.why[k] = nd(a.why[k]); }); } if(a && o.hands) a.q += `<span class="knR">${(o.ks || Object.keys(o.st0().L).filter(l => { const z = o.st0().sl; return !z || !z.only || z.only === l; })).map(l => `<span class="knB"><button type="button" data-act="kn" data-v="${l},-1" aria-label="${l} less">−</button><span data-dyn="kn${l}"></span><button type="button" data-act="kn" data-v="${l},1" aria-label="${l} more">+</button></span>`).join("")}</span>`; if(a && o.rowsD) a.q += `<span class="knR rwK"><span class="knB"><button type="button" data-act="rw" data-v="-1" aria-label="one row fewer">−</button><span data-dyn="rwN"></span><button type="button" data-act="rw" data-v="1" aria-label="one more row">+</button></span><span class="rwT" data-dyn="rwT"></span></span>`; add1(id, t, tip, o); }; STEPS[q.k](add, q, R, set); }

  /* ---------------- which picture, on which step ---------------- */
  const askOf = (s, v) => s.ask && s.stV && v != null ? s.stV(v) : null, f0 = z => typeof z === "function" ? z() : z;
  const cardSt = () => { const s = ST[1]; let z = s && s.st0 ? f0(s.st0) : { m:"tl", Q:[["2", "3", "x"]], lab:["6x"], sg:[""], f:[[]], st:0, tx:[""] }; if(z.hand) z = Object.assign({}, z, { hand:0 }); return z; };
  const preS = k => k <= 0 ? cardSt() : ST[k].st0 ? f0(ST[k].st0) : finS(k - 1), finS = k => k <= 0 ? cardSt() : ST[k].fin ? ST[k].fin() : askOf(ST[k], ST[k].ask && ST[k].ask.ok) || preS(k), disS = k => k <= 0 ? cardSt() : askOf(ST[k], S.votes[ST[k].id]) || preS(k);
  const M1 = { rw:rwS, tl:tlS, pk:pkS, ls:lsS };
  const same = (A, B) => A.m === B.m && (A.m === "rw" ? A.H === B.H && !!A.zr === !!B.zr && JSON.stringify(A.P) === JSON.stringify(B.P) : A.m === "tl" ? JSON.stringify([A.Q, A.lab]) === JSON.stringify([B.Q, B.lab]) : A.m === "pk" ? JSON.stringify([A.K, A.X, A.L]) === JSON.stringify([B.K, B.X, B.L]) : JSON.stringify(A.P) === JSON.stringify(B.P));
  function drawS(sp, b, A, B, t, o){
    if(!same(A, B)){ if(A.m === B.m && t < 1){ M1[A.m](sp, b, t < .45 ? A : B, t < .45 ? A : B, 1, { o:t < .45 ? 1 - seg(t, 0, .42) : seg(t, .48, .92) }); return; } if(t < 1) M1[A.m](sp, b, A, A, 1, { o:1 - seg(t, 0, .4) }); M1[B.m](sp, b, B, B, 1, { o:t < 1 ? seg(t, .35, .9) : 1 }); return; }
    M1[B.m](sp, b, A, B, t, o);
  }
  function sceneRaw(k){
    G.sl = null; const sp = [], b = G.card ? { x:G.u * .5, y:G.u * .3, w:G.W - G.u, h:G.H - G.u * .6 } : roomK(k); if(innerHeight < 500 && !G.card) b.h = Math.min(b.h, Math.max(230, innerHeight - 40));
    G.tap = []; letQ(); if(G.card || k === 0){ G.rc = { x0:b.x, x1:b.x + b.w, y0:b.y, y1:b.y + b.h }; const c = cardSt(); drawS(sp, b, c, c, 1); return sp; }
    const L = liveAt(k), s = ST[k]; if(L){ const B = liveSt(L), lm = S.lm && S.run && S.run.lm ? S.lm : null; drawS(sp, b, lm ? lm.A : B, B, lm ? ease(lm.t) : 1); return sp; }
    const A = disS(k - 1), B = preS(k); if(G.e < 1){ drawS(sp, b, A, isS(k, "live") ? liveSt(needLive()) : B, G.e); return sp; }
    const v = S.votes[s.id], C = askOf(s, v); if(S.lm && S.run && S.run.lm){ drawS(sp, b, S.lm.A, C || B, ease(S.lm.t)); return sp; } if(!C){ drawS(sp, b, B, B, 1); return sp; }
    const t = RV.id === s.id && RV.key === qKey ? RV.t : 1; if(t < 1) drawS(sp, b, RV.st || (RV.from != null ? askOf(s, RV.from) || B : B), C, C.scan || C.sl && C.sl.scan ? t : ease(t)); else drawS(sp, b, C, C, 1); return sp;
  }


  /* ---------------- hands: a knob slides along the line ---------------- */
  const canSl = () => false;
  const moved = () => { REST.clear(); topSig = ""; };
  /* a tile is tapped: it is taken out, or put back */
  const tapAt = p => isS(S.step, "live") && liveOn() && atRest() && S.set.tab === 1 ? (G.tap || []).find(z => Math.abs(p[0] - z.x) <= Math.max(z.w / 2, 22) && Math.abs(p[1] - z.y) <= Math.max(z.h / 2, 22)) : null;
  function handDown(p){ const z = tapAt(p); if(!z) return false; onAct("tk", String(z.j)); S.drag = { none:1 }; return true; }
  function handMove(){} function handUp(){} function handOver(p){ return tapAt(p) ? "pointer" : ""; }
  const glide = (A, B, ms) => { moved(); if(!reduceMotion && JSON.stringify(A) !== JSON.stringify(B)){ S.lm = { A, t:0, ms }; S.run = { lm:true }; wake(); } };


  /* ---------------- the question card, and the line across the top ---------------- */
  const sQ = h => `<b class="stQ">${h}</b>`;
  function qLine(q, R){
    const E = AX(R.e); switch(q.k){
      case "mo": return `${E}. ${sQ("What is it made of?")}`; case "fp": return `${E}. ${sQ("How many factors does it have?")}`; case "is": return `${E}. ${sQ("What goes into it?")}`; case "mk": return `${AX(q.F[0])} and ${AX(q.F[1])}. ${sQ("What do they both go into?")}`;
      case "rg": return `${q.m * q.p * 10 + q.m * q.q}, and then ${E}. ${sQ(`What is in each of ${q.m} equal rows?`)}`; case "rc": return `${E}. ${sQ("How many equal rows can you make?")}`; case "rd": return `${E}. ${sQ("What goes into both?")}`; case "r3": return `${E}. ${sQ("What goes into every term?")}`;
      case "sq": return `${E}. ${sQ("What do the two parts share?")}`; case "ti": return `${E}. ${sQ("What is it in factorised form?")}`; case "tm": return `${E}. ${sQ("What is the most that you can take out?")}`; case "t2": case "t3": return `${E}. ${sQ("What goes into every term?")}`;
      case "ck": return `Someone wrote ${AX(R.e)} = ${AX(q.w ? `${q.m}(${xOf(q.p, q.L)} + ${q.m * q.q})` : R.f)}. ${sQ("Is it right?")}`; case "fi": return `${E}. ${sQ("Right, but is it finished?")}`; case "ch": return `${E}. ${sQ("Which one is finished?")}`; case "wr": return `Someone wrote ${AX(R.e)} = ${AX(WR[q.i].sd)}. ${sQ("What went wrong?")}`; case "eq": return `Someone wrote ${AX(R.e)} = ${AX(q.g)}. ${sQ("Is it right? Is it finished?")}`;
    } return "";
  }
  const CT = { mo:["Take a term apart", "Start with the number."], fp:["Find every factor", "Say what you think, and then find them all."], is:["Does it go in?", "Say why before you choose."], mk:["Make a term", "Use as few tiles as you can."], rg:["Equal rows", "Tens and ones first."], rc:["You choose the rows", "How many rows will work?"], rd:["Take out a number", "Say why before you factorise."], r3:["Three terms", "It has to go into every one."], sq:["Two parts, one side", "Look for the side they share."], ti:["Which one is the same?", "Say what you think, and then test it."], tm:["Numbers and letters", "Say why before you factorise."], t2:["Find what they share", "Look at the numbers, and then the letters."], t3:["Three terms, and letters", "It has to go into every one."], ck:["Check it", "There is always a way to check."], fi:["Is it finished?", "Right is not the same as finished."], ch:["Which one is finished?", "Say what finished means first."], wr:["Find the slip", "Then put it right."], eq:["Check your own", "Is it right? Is it finished?"] };
  function cardParts(){ const q = S.q, R = S.R, T = CT[q.k]; return { t:T[0], s:TAG[q.tab], slot:`<div class="prb">${qLine(q, R)}</div>`, fig:q.k === "rg" || q.k === "sq" ? cardFig(440, 170, 10.5) : "", note:T[1] }; }
  let stSig = "";
  function showStory(){ const live = isS(S.step, "live"), h = live ? liveStory() : (letQ(), qLine(S.q, S.R)); if(h === stSig) return; stSig = h; $("storyBar").innerHTML = `<div class="stV on">${NB(h)}</div>`; }

  /* =====================================================================
     EXPLORE
     ===================================================================== */
  const sec = l => ({ a:"b", x:"y", m:"n", p:"q", n:"m", k:"m", y:"x" })[l] || (l === "b" ? "a" : "b"), one0 = t => t.p === 1 && !Object.keys(t.v).length;
  /* tab 1: the term, and the tiles that are out · tab 3: the two terms, and what is to come out · tab 4: what is in front, and what is in the brackets */
  const lvT = L => { const v = {}; if(L.a) v[L.l] = L.a; if(L.b) v[L.l2] = L.b; return tmN(L.n, 1, v); }, mulT = Q => { const v = {}; let p = 1; Q.forEach(s => { if(/^\d+$/.test(s)) p *= +s; else v[s] = (v[s] || 0) + 1; }); return tmN(p, 1, v); };
  const lvO = L => { const Q = tlT(lvT(L)); return mulT(Q.filter((s, i) => L.out.includes(i) && s !== "1")); };
  const lvE = L => { const t = S.set.tab, l = L.l; if(t === 1) return tmS(lvT(L)); if(t === 2) return `${xOf(L.c, l)} + ${L.k}`; if(t === 3) return L.f === "x" ? `${tmS(tmN(L.p, 1, { [l]:2 }))} + ${xOf(L.q, l)}` : `${tmS(tmN(L.p, 1, { [l]:1, [L.l2]:1 }))} + ${xOf(L.q, l)}`; return poS(exB(readB(lvG(L)))); };
  const lvF = L => S.set.tab === 3 ? tmN(L.n, 1, L.o ? { [L.l]:1 } : {}) : tmN(L.m, 1, L.o ? { [L.l]:1 } : {}), lvIn = L => [tmN(L.p, 1, { [L.l]:1 }), tmN(L.q, 1)], lvG = L => frmE(lvF(L), lvIn(L)), lvR = L => fzE(lvE(L));
  /* in front once the rest has been taken out too */
  const lvH = L => L.g ? lvR(L).h : lvF(L);
  function fixL(L){ const t = S.set.tab; if(t === 1){ if(!L.a && !L.b && L.n < 2) L.n = 2; const n = tlT(lvT(L)).length; L.out = L.out.filter(i => i < n); } if(t === 4 && !L.o && L.m < 2) L.m = 2; return L; }
  function firstLive(){
    const q = S.q, t = q.tab, R = S.R, l = R.L || "x", ls = [l, ...(R.l2 || [])], l2 = ls[1] || sec(l), base = { l, l2, v:0, ch:null }, F = R.F, T = F && F.T;
    if(t === 1){ const z = R.T || lvM(q), v = z.v; return fixL(Object.assign(base, { n:clamp(z.p, 1, 36), a:clamp(v[l] || 0, 0, 2), b:clamp(v[l2] || 0, 0, 2), out:[0], v:0 })); }
    if(t === 2) return Object.assign(base, { c:clamp(Math.abs(T[0].p), 1, 24), k:clamp(Math.abs((T.find(z => !Object.keys(z.v).length) || T[T.length - 1]).p), 1, 24), r:1 });
    if(t === 3){ const f = Object.keys(T[0].v).length > 1 || !(T[0].v[l] > 1) ? "ab" : "x", s = l; return Object.assign(base, { f, l:s, l2:f === "ab" ? Object.keys(T[0].v).find(k => k !== s) || l2 : l2, p:clamp(Math.abs(T[0].p), 1, 12), q:clamp(Math.abs(T[1].p), 1, 12), n:1, o:0 }); }
    const B = q.g ? readB(q.g)[0] : null, h = F.h, m = B ? B.o.p : q.k === "fi" ? q.d : h.p, o = Object.keys((B ? B.o : h).v).length ? 1 : 0, two = T.length === 2 && Object.keys(T[1].v).length <= o; return fixL(Object.assign(base, { m:clamp(q.k === "fi" || B ? m : Math.max(1, two ? h.p / (pfN(h.p)[0] || 1) : 2), 1, 6), o:h.v[l] ? o : 0, p:clamp(Math.abs(T[0].p) / m || 2, 1, 12), q:clamp(Math.abs(T[1].p) / m || 3, 1, 12), g:0 }));
  }
  const lvM = q => { const [a, b] = q.F.map(t1), v = {}; [a, b].forEach(t => Object.keys(t.v).forEach(k => { v[k] = Math.max(v[k] || 0, t.v[k]); })); return tmN(a.p * b.p / gcdT(a.p, b.p), 1, v); };
  const whole = n => Number.isInteger(n) ? n : Math.max(1, Math.round(n));
  function needLive(){ if(S.live && S.live.key === qKey) return S.live; const L = firstLive(); if(S.set.tab === 4){ L.p = whole(L.p); L.q = whole(L.q); } S.live = Object.assign({ key:qKey }, L); return S.live; }
  const lvLet = L => { LET2.clear(); const t = S.set.tab; if(t === 1 || t === 3 && L.f === "ab") LET2.add(L.l2); }, pkX = L => ({ [L.l]:3 });
  function liveSt(L){
    const t = S.set.tab, e = lvE(L); lvLet(L);
    if(t === 1){ const T = lvT(L), Q = tlT(T), f = lvO(L), z = dvE(T, f), any = !one0(f); return { m:"tl", Q:[Q], lab:[tmS(T)], sg:[""], f:[L.out.filter(i => Q[i] !== "1").sort((a, b) => a - b)], st:L.v ? 2 : 1, tap:1, nb:1, flR:1, fl:any ? tmS(f) : null, tx:[[`${tmS(T)} = ${tmS(f)} × ${tmS(z)}`, any ? "g" : ""]] }; }
    if(t === 2){ const r = L.r < 2 ? 0 : L.r, K = [[L.c, L.l], [L.k, ""]], ok = r && L.c % r === 0 && L.k % r === 0, X = pkX(L), hi = 12, lb = ok ? `${r} rows of \`${xOf(L.c / r, L.l)} + ${L.k / r}\`` : r ? `${r} rows` : ""; return { m:"pk", K, X, r, L:{}, Wm:Math.max(...[0, 2, 3, r || 2].map(n => pkL({ K, X, r:n, Rm:6 }).W)), Rm:Math.max(6.2, r + (ok ? .3 : 1.7)), lb, wl:`12 rows of ${xOf(L.c, L.l)} + ${L.k}`, tx:[ok ? [`${e} = ${r}(${xOf(L.c / r, L.l)} + ${L.k / r})`, "g"] : e] }; }
    if(t === 3){ const R = lvR(L), f = lvF(L), ok = R.T.every(z => dvE(z, f)), none = one0(f), z = TL(R.T, none ? null : f, { nb:1, flR:1 }); if(z.ms) z.nb = Math.max(1, ...z.ms.map(a => a.length)); if(none) return Object.assign(z, { tx:[e] }); const s = ok ? frmE(f, R.T.map(y => dvE(y, f))) : ""; return Object.assign(z, { st:ok ? [1, 2, 3][L.v] : 2, fl:ok && L.v ? tmS(f) : null, tx:[ok ? [`${e} = ${s}`, "g"] : e] }); }
    const R = lvR(L), H = lvH(L), s = frmE(H, R.T.map(y => dvE(y, H))); return TL(R.T, H, { st:3, fl:tmS(H), flR:1, tx:[[`${e} = ${s}`, doneF(s) ? "g" : ""]] });
  }
  function liveStory(){ const L = needLive(), t = S.set.tab; lvLet(L); return `${AX(lvE(L))}. ${sQ(t === 1 ? "Which tiles will you take out?" : t === 2 ? "How many equal rows?" : t === 3 ? "What goes into both terms?" : "Is it finished?")}`; }
  const seg2 = (act, opts, cur, cls) => `<div class="${cls || "sgB"}">${opts.map(([v, w]) => `<button type="button" class="ovChip${v === cur ? " on" : ""}" data-act="${act}" data-v="${v}" aria-pressed="${v === cur}">${w}</button>`).join("")}</div>`;
  const gchip = (act, words, on, dis) => `<button type="button" class="ovChip${on ? " on" : ""}" data-act="${act}" data-v="1" aria-pressed="${!!on}"${dis ? " disabled" : ""}>${words}</button>`;
  function liveCard(){
    const L = needLive(), t = S.set.tab, c = L.ch; lvLet(L); const done = !!(c && c.chk(L)), X = LX(L.l), Y2 = LX(L.l2), s = z => AX(tmS(z)); let h = "";
    if(t === 1){ const T = lvT(L), Q = tlT(T), f = lvO(L), z = dvE(T, f), no = L.a + L.b < 2; h = `${stepr("n", "Number", L.n, L.n <= (L.a + L.b ? 1 : 2), L.n >= 36)}${stepr("a", `${X}’s`, L.a, L.a <= 0 || no && L.n < 2 && !L.b, L.a >= 2)}${stepr("b", `${Y2}’s`, L.b, L.b <= 0 || no && L.n < 2 && !L.a, L.b >= 2)}<div class="lab4">Take out (tap here, or on the board)</div><div class="tkR">${Q.map((k, i) => `<button type="button" class="ovChip${L.out.includes(i) ? " on" : ""}" data-act="tk" data-v="${i}" aria-pressed="${L.out.includes(i)}">${/^[a-z]$/.test(k) ? LX(k) : k}</button>`).join("")}</div>${seg2("v", [[0, "In place"], [1, "Lined up"]], L.v, "sgB sm3")}${vsay(one0(f) ? `Take some tiles out to make a factor.` : one0(z) ? `All of the tiles are out, and <b>1</b> is left.` : `${s(f)} is a factor, and ${s(z)} is left.`, one0(f) ? "" : "good")}`; }
    else if(t === 2){ const r = L.r, g = gcdT(L.c, L.k), rc = L.c % r, rk = L.k % r, ok = !rc && !rk; h = `${stepr("c", `Bars of ${X}`, L.c, L.c <= 1, L.c >= 24)}${stepr("k", "Ones", L.k, L.k <= 1, L.k >= 24)}${stepr("r", "Rows", r < 2 ? "a pile" : r, r <= 1, r >= 12)}${vsay(r < 2 ? "Deal them into equal rows. How many rows will work?" : ok ? r === g ? `Nothing is left over, and no more rows will work. ${g} is the <b>highest common factor</b>.` : `Nothing is left over: ${r} goes into both ${L.c} and ${L.k}. Will more rows work?` : `${up1([rc ? plE(rc, "bar") : "", rk ? `${rk} ${rk === 1 ? "one" : "ones"}` : ""].filter(Boolean).join(" and "))} left over: ${r} doesn’t go into ${ltw([rc ? L.c : "", rk ? L.k : ""].filter(Boolean).map(String), "or")}.`, r > 1 && ok ? "good" : "")}`; }
    else if(t === 3){ const R = lvR(L), f = lvF(L), none = one0(f), bad = R.T.find(z => !dvE(z, f)), left = bad ? null : hcT(R.T.map(z => dvE(z, f))), fam = L.f === "x"; h = `${seg2("f", [["x", `${AX(`${L.l}^2`)} and ${X}`], ["ab", `${AX(`${L.l}${L.l2}`)} and ${X}`]], L.f, "sgB sm3")}${stepr("p", `How many ${AX(fam ? `${L.l}^2` : `${L.l}${L.l2}`)}`, L.p, L.p <= 1, L.p >= 12)}${stepr("q", `How many ${X}`, L.q, L.q <= 1, L.q >= 12)}<div class="lab4">Take out of both</div>${stepr("n", "Number", L.n, L.n <= 1, L.n >= 12)}${seg2("o", [[0, "No letter"], [1, `${X} as well`]], L.o, "sgB sm3")}${seg2("v", [[0, "Tiles"], [1, "Taken out"], [2, "Brackets"]], L.v, "sgB sm3")}${vsay(none ? "Choose something to take out of both terms." : bad ? `${s(f)} doesn’t go into ${s(bad)}: ${lackW(bad, f)}.` : one0(left) ? `${s(f)} goes into both, and nothing more can come out.` : `${s(f)} goes into both. So does ${s(tmM(f, left))}.`, none || bad ? "" : "good")}`; }
    else { const R = lvR(L), H = lvH(L), IN = R.T.map(y => dvE(y, H)), le = hcT(IN), fin = one0(le); h = `${stepr("m", "In front", L.m, L.m <= (L.o ? 1 : 2), L.m >= 6)}${seg2("o", [[0, "No letter"], [1, `${X} in front too`]], L.o, "sgB sm3")}${stepr("p", `${X}’s inside`, L.p, L.p <= 1, L.p >= 12)}${stepr("q", "Number inside", L.q, L.q <= 1, L.q >= 12)}${vsay(fin ? `${AX(frmE(H, IN))} expands to ${AX(R.T.length ? lvE(L) : "")}, and it is <b>finished</b>.` : `${AX(frmE(H, IN))} expands to ${AX(lvE(L))}. It is right, but ${s(le)} still goes into both terms in the brackets.`, fin ? "good" : "")}<div class="ovBtns">${gchip("g", L.g ? "Put it back" : fin ? "Nothing more to take out" : `Take out ${s(le)} as well`, L.g, fin && !L.g)}</div>`; }
    return `${h}${chalB(L, c && c.h, done, "")}`;
  }
  /* things to do. Every one can be met: the test plays them all */
  const eqT = (t, s) => tmS(t) === tmS(trV(readT(s)[0]));
  const CH = {
    1:[L => { const [n, a, b, f] = pick([[12, 1, 1, "6a"], [20, 1, 1, "4b"], [18, 1, 1, "9ab"], [30, 1, 1, "10a"], [12, 2, 0, "4a"]]), sw = s => s.replace(/[ab]/g, k => k === "a" ? L.l : L.l2), e = tmS(tmN(n, 1, Object.assign({ [L.l]:a }, b ? { [L.l2]:b } : {}))), F = tmS(trV(readT(sw(f))[0])); return { h:`Make <b>${AX(e)}</b>, and take <b>${AX(F)}</b> out of it.`, chk:L => tmS(lvT(L)) === e && tmS(lvO(L)) === F }; }, L => { const z = pick([[6, 1, 0], [4, 0, 1], [3, 1, 1], [10, 0, 1]]), v = {}; if(z[1]) v[L.l] = 1; if(z[2]) v[L.l2] = 1; const s = tmS(tmN(z[0], 1, v)); return { h:`Take some tiles out, so that <b>${AX(s)}</b> is left.`, chk:L => !one0(lvO(L)) && tmS(dvE(lvT(L), lvO(L))) === s }; }, L => { const [p, q] = pick([[4, 6], [6, 9], [4, 10], [6, 8]]), A = tmN(p, 1, { [L.l]:1 }), B = tmN(q, 1, { [L.l2]:1 }); return { h:`Make a term that <b>${AX(tmS(A))}</b> and <b>${AX(tmS(B))}</b> both go into.`, chk:L => !!(dvE(lvT(L), A) && dvE(lvT(L), B)) }; }, () => ({ h:"Make a term with at least <b>4 tiles</b>, and take tiles out until <b>1</b> is left.", chk:L => tlT(lvT(L)).length >= 4 && one0(dvE(lvT(L), lvO(L))) })],
    2:[L => { const [c, k, g] = pick([[12, 18, 6], [8, 20, 4], [18, 12, 6], [16, 24, 8], [12, 16, 4]]); return { h:`Deal <b>${AX(`${c}${L.l} + ${k}`)}</b> into the <b>most</b> rows that work.`, chk:L => L.c === c && L.k === k && L.r === g }; }, L => { const [r, p, q] = pick([[4, 2, 5], [3, 4, 7], [5, 3, 2], [6, 2, 3], [4, 3, 1]]); return { h:`Make <b>${r} rows</b> of <b>${AX(`${p}${L.l} + ${q}`)}</b>.`, chk:L => L.r === r && L.c === r * p && L.k === r * q }; }, L => { const n = pick([5, 7, 8]); return { h:`Find bars and ones where the most rows that will work is <b>${n}</b>, and make them.`, chk:L => L.r === n && gcdT(L.c, L.k) === n }; }, () => ({ h:"Find <b>more than 5 bars and more than 5 ones</b> that only go into 1 row. Try 2 and 3 rows to check.", chk:L => L.c > 5 && L.k > 5 && gcdT(L.c, L.k) === 1 })],
    3:[L => { const [p, q, g] = pick([[6, 9, 3], [4, 10, 2], [8, 12, 4], [10, 5, 5]]); return { h:`Make <b>${AX(`${p}${L.l}^2 + ${q}${L.l}`)}</b>, and take out as much as you can.`, chk:L => L.f === "x" && L.p === p && L.q === q && L.n === g && !!L.o }; }, L => { const [n, a, b] = pick([[2, 3, 5], [4, 2, 3], [3, 2, 1], [5, 2, 1]]); return { h:`Make <b>${AX(`${n}${L.l}(${a}${L.l2} + ${b})`)}</b>.`, chk:L => L.f === "ab" && L.n === n && !!L.o && L.p === n * a && L.q === n * b }; }, () => ({ h:"Take something out so that <b>1</b> is left from one of the terms.", chk:L => { const R = lvR(L), f = lvF(L); return !one0(f) && R.T.every(z => dvE(z, f)) && R.T.some(z => one0(dvE(z, f))); } }), () => ({ h:"Find two terms where <b>only a letter</b> can come out, and no number, with more than 1 of each.", chk:L => L.p > 1 && L.q > 1 && gcdT(L.p, L.q) === 1 && !!L.o && L.n === 1 })],
    4:[L => { const [a, b] = pick([[12, 18], [12, 24], [8, 20], [18, 30]]); return { h:`Make brackets that expand to <b>${AX(`${a}${L.l} + ${b}`)}</b>, but <b>aren’t finished</b>.`, chk:L => !L.o && !L.g && L.m * L.p === a && L.m * L.q === b && gcdT(L.p, L.q) > 1 }; }, L => { const [a, b, o] = pick([[10, 15, 1], [6, 8, 1], [15, 20, 0], [12, 30, 0]]), s = o ? `${a}${L.l}^2 + ${b}${L.l}` : `${a}${L.l} + ${b}`; return { h:`Make <b>${AX(s)}</b>, and <b>finish</b> it.`, chk:L => !!L.o === !!o && L.m * L.p === a && L.m * L.q === b && one0(hcT(lvR(L).T.map(y => dvE(y, lvH(L))))) }; }, () => ({ h:"Put the same number twice in the brackets. What can always come out? <b>Take it out.</b>", chk:L => L.p === L.q && L.p > 1 && !!L.g }), () => ({ h:"Make one with <b>2</b> in front that is right, but isn’t finished until <b>10</b> is in front.", chk:L => L.m === 2 && lvR(L).h.p === 10 })]
  };
  function newChal(L){ const P = CH[S.set.tab]; for(let i = 0; i < 60; i++){ const c = pick(P)(L); if(c && c.h && !(L.ch && L.ch.h === c.h) && !c.chk(L)) return c; } return null; }
  function onAct(act, v){
    if(act === "rw"){ const s = ST[S.step], z = s && s.rowsD; if(!z || !atRest() || S.run && S.run.rv) return; const f = fdOf(s.id), A = disS(S.step), r = f.r || 0, n = +v > 0 ? r ? Math.min(z.hi, r + 1) : z.lo : r <= z.lo ? 0 : r - 1; if(n === r) return; f.r = n; f.mv = 1; if(n){ f.tr = f.tr || []; if(!f.tr.includes(n)) f.tr.push(n); } glide(A, disS(S.step), 650); draw(); return; }
    if(!liveOn() || !isS(S.step, "live")) return; const t = S.set.tab, L = needLive(), A = liveSt(L); REST.clear(); S.lm = null; let ms = 700; const st = (k, a, b) => { L[k] = clamp(L[k] + +v, a, b); };
    if(act === "chal") L.ch = newChal(L); else if(act === "v") L.v = +v;
    else if(t === 1){ const T0 = tlT(lvT(L)); if(act === "tk"){ const i = +v; if(i < T0.length && T0[i] !== "1") L.out = L.out.includes(i) ? L.out.filter(j => j !== i) : L.out.concat([i]); ms = 500; } else if(act === "n" || act === "a" || act === "b"){ const f = lvO(L); st(act, act === "n" ? 1 : 0, act === "n" ? 36 : 2); fixL(L); const T = lvT(L); L.out = dvE(T, f) ? shT(tlT(T), tlT(f)).f : []; } }
    else if(t === 2){ if(act === "c") st("c", 1, 24); else if(act === "k") st("k", 1, 24); else if(act === "r") st("r", 1, 12); }
    else if(t === 3){ if(act === "f") L.f = v; else if(act === "o") L.o = +v; else if(act === "p") st("p", 1, 12); else if(act === "q") st("q", 1, 12); else if(act === "n") st("n", 1, 12); }
    else { if(act === "g"){ L.g = L.g ? 0 : 1; ms = 1200; } else { if(act === "o") L.o = +v; else if(act === "m") st("m", 1, 6); else if(act === "p") st("p", 1, 12); else if(act === "q") st("q", 1, 12); L.g = 0; } }
    fixL(L);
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
  /* how many rows the class has made, and what they have found */
  function dynText(k){ if(!/^rw/.test(k)) return null; const s = ST[S.step], z = s && s.rowsD, f = z ? fdOf(s.id) : null; if(!f) return ""; if(k === "rwN") return f.r ? `${f.r} rows` : "a pile"; const T = f.tr || [], ok = T.filter(n => z.c % n === 0 && z.k % n === 0), no = T.filter(n => !ok.includes(n)), up = A => A.slice().sort((a, b) => a - b).join(", "); return T.length ? `${ok.length ? `Nothing left over: ${up(ok)}. ` : ""}${no.length ? `Some left over: ${up(no)}.` : ""}` : "Press + to deal them out."; }

  /* =====================================================================
     YOUR OWN
     ===================================================================== */
  return {
      reset(){ lastSvg = ""; REST.clear(); HOLD.clear(); },
      get $(){ return $; },
      get AT(){ return AT; },
      get ATC(){ return ATC; },
      get AX(){ return AX; },
      get AXB(){ return AXB; },
      get AXc(){ return AXc; },
      get CC(){ return CC; },
      get CH(){ return CH; },
      get CHQ(){ return CHQ; },
      get CODE(){ return CODE; },
      get COL(){ return COL; },
      get CT(){ return CT; },
      get DEFQ(){ return DEFQ; },
      get DN(){ return DN; },
      get DOT(){ return DOT; },
      get EQ(){ return EQ; },
      get EQA(){ return EQA; },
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
      get IS(){ return IS; },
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
      get MK(){ return MK; },
      get MN(){ return MN; },
      get MO(){ return MO; },
      get N(){ return N; },
      get NB(){ return NB; },
      get NUM(){ return NUM; },
      get NW(){ return NW; },
      get N_(){ return N_; },
      get O(){ return O; },
      get ORD(){ return ORD; },
      get OVS(){ return OVS; },
      get PCN(){ return PCN; },
      get PK(){ return PK; },
      get PN(){ return PN; },
      get PT(){ return PT; },
      get PT1(){ return PT1; },
      get PT2(){ return PT2; },
      get PU(){ return PU; },
      get R3(){ return R3; },
      get RAD(){ return RAD; },
      get RC(){ return RC; },
      get RD(){ return RD; },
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
      get T3(){ return T3; },
      get TABS(){ return TABS; },
      get TAG(){ return TAG; },
      get TENS(){ return TENS; },
      get TI(){ return TI; },
      get TK(){ return TK; },
      get TKc(){ return TKc; },
      get TL(){ return TL; },
      get TM(){ return TM; },
      get TW(){ return TW; },
      get VF(){ return VF; },
      get WL(){ return WL; },
      get WR(){ return WR; },
      get Y(){ return Y; },
      get Yes(){ return Yes; },
      get aB(){ return aB; },
      get aT(){ return aT; },
      get abV(){ return abV; },
      get absR(){ return absR; },
      get alph(){ return alph; },
      get an(){ return an; },
      get anL(){ return anL; },
      get arS(){ return arS; },
      get arT(){ return arT; },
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
      get axS2(){ return axS2; },
      get axT(){ return axT; },
      get axT0(){ return axT0; },
      get axW(){ return axW; },
      get barP(){ return barP; },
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
      get cbT(){ return cbT; },
      get chalB(){ return chalB; },
      get chip(){ return chip; },
      get chips(){ return chips; },
      get chipsOf(){ return chipsOf; },
      get chkA(){ return chkA; },
      get clamp(){ return clamp; },
      get closeUp(){ return closeUp; },
      get cmpQ(){ return cmpQ; },
      get cmpT(){ return cmpT; },
      get cntT(){ return cntT; },
      get coefA(){ return coefA; },
      get colT(){ return colT; },
      get ctD(){ return ctD; },
      get ctT(){ return ctT; },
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
      get divN(){ return divN; },
      get doneF(){ return doneF; },
      get doneS(){ return doneS; },
      get dotH(){ return dotH; },
      get dotS(){ return dotS; },
      get dots(){ return dots; },
      get draw(){ return draw; },
      get drawS(){ return drawS; },
      get dtS(){ return dtS; },
      get dvE(){ return dvE; },
      get dynText(){ return dynText; },
      get ease(){ return ease; },
      get easeOf(){ return easeOf; },
      get endsF(){ return endsF; },
      get eqP(){ return eqP; },
      get eqQ(){ return eqQ; },
      get eqS(){ return eqS; },
      get eqT(){ return eqT; },
      get eqV(){ return eqV; },
      get esc(){ return esc; },
      get exB(){ return exB; },
      get exQ(){ return exQ; },
      get exS(){ return exS; },
      get exV(){ return exV; },
      get exact(){ return exact; },
      get f0(){ return f0; },
      get f1(){ return f1; },
      get fH(){ return fH; },
      get faS(){ return faS; },
      get facs(){ return facs; },
      get fcL(){ return fcL; },
      get fdOf(){ return fdOf; },
      get finS(){ return finS; },
      get firstLive(){ return firstLive; },
      get fixL(){ return fixL; },
      get frN(){ return frN; },
      get fracS(){ return fracS; },
      get fracW(){ return fracW; },
      get frame(){ return frame; },
      get frmE(){ return frmE; },
      get frmOpt(){ return frmOpt; },
      get fzE(){ return fzE; },
      get gBtn(){ return gBtn; },
      get gcd(){ return gcd; },
      get gcdT(){ return gcdT; },
      get gchip(){ return gchip; },
      get glide(){ return glide; },
      get grows(){ return grows; },
      get grp(){ return grp; },
      get handDown(){ return handDown; },
      get handMove(){ return handMove; },
      get hasFr(){ return hasFr; },
      get hcOpt(){ return hcOpt; },
      get hcT(){ return hcT; },
      get hdlS(){ return hdlS; },
      get hex3(){ return hex3; },
      get hitB(){ return hitB; },
      get hsh(){ return hsh; },
      get idAt(){ return idAt; },
      get inHc(){ return inHc; },
      get inp(){ return inp; },
      get isBin(){ return isBin; },
      get isHex(){ return isHex; },
      get isInt(){ return isInt; },
      get isN(){ return isN; },
      get isNumA(){ return isNumA; },
      get isOp(){ return isOp; },
      get isS(){ return isS; },
      get isV(){ return isV; },
      get jcp(){ return jcp; },
      get jnT(){ return jnT; },
      get kindsT(){ return kindsT; },
      get lackT(){ return lackT; },
      get lackW(){ return lackW; },
      get lastStep(){ return lastStep; },
      get lastSvg(){ return lastSvg; },
      get layT(){ return layT; },
      get layoutBoard(){ return layoutBoard; },
      get lbS(){ return lbS; },
      get lc(){ return lc; },
      get lcB(){ return lcB; },
      get lcm(){ return lcm; },
      get leftM(){ return leftM; },
      get leftOpt(){ return leftOpt; },
      get lerp(){ return lerp; },
      get lerp2(){ return lerp2; },
      get letA(){ return letA; },
      get letB(){ return letB; },
      get letQ(){ return letQ; },
      get letT(){ return letT; },
      get linS(){ return linS; },
      get lineS(){ return lineS; },
      get listAnd(){ return listAnd; },
      get listN(){ return listN; },
      get live(){ return live; },
      get liveAt(){ return liveAt; },
      get liveCard(){ return liveCard; },
      get liveD(){ return liveD; },
      get liveOn(){ return liveOn; },
      get liveSt(){ return liveSt; },
      get liveStory(){ return liveStory; },
      get lnS(){ return lnS; },
      get lotsA(){ return lotsA; },
      get lsS(){ return lsS; },
      get ltS(){ return ltS; },
      get ltc(){ return ltc; },
      get ltw(){ return ltw; },
      get lvE(){ return lvE; },
      get lvF(){ return lvF; },
      get lvG(){ return lvG; },
      get lvH(){ return lvH; },
      get lvIn(){ return lvIn; },
      get lvLet(){ return lvLet; },
      get lvM(){ return lvM; },
      get lvO(){ return lvO; },
      get lvR(){ return lvR; },
      get lvT(){ return lvT; },
      get lw(){ return lw; },
      get mL(){ return mL; },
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
      get money(){ return money; },
      get moved(){ return moved; },
      get ms(){ return ms; },
      get mt(){ return mt; },
      get mulT(){ return mulT; },
      get mxH(){ return mxH; },
      get nOf(){ return nOf; },
      get near(){ return near; },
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
      get nrT(){ return nrT; },
      get nth(){ return nth; },
      get numT(){ return numT; },
      get numV(){ return numV; },
      get numsK(){ return numsK; },
      get nwS(){ return nwS; },
      get okQ(){ return okQ; },
      get okT(){ return okT; },
      get onAct(){ return onAct; },
      get onDraw(){ return onDraw; },
      get onLine(){ return onLine; },
      get onStepDone(){ return onStepDone; },
      get onVote(){ return onVote; },
      get one0(){ return one0; },
      get oneText(){ return oneText; },
      get opO(){ return opO; },
      get optsL(){ return optsL; },
      get outSteps(){ return outSteps; },
      get outcomeOf(){ return outcomeOf; },
      get ovFor(){ return ovFor; },
      get p2x(){ return p2x; },
      get pN(){ return pN; },
      get pS(){ return pS; },
      get partN(){ return partN; },
      get partW(){ return partW; },
      get pcE(){ return pcE; },
      get pcsA(){ return pcsA; },
      get pctT(){ return pctT; },
      get pfN(){ return pfN; },
      get pg(){ return pg; },
      get pgS(){ return pgS; },
      get pick(){ return pick; },
      get pick2(){ return pick2; },
      get pileR(){ return pileR; },
      get pkL(){ return pkL; },
      get pkS(){ return pkS; },
      get pkW(){ return pkW; },
      get pkX(){ return pkX; },
      get plE(){ return plE; },
      get plS(){ return plS; },
      get plT(){ return plT; },
      get plain(){ return plain; },
      get plotAt(){ return plotAt; },
      get poS(){ return poS; },
      get prS(){ return prS; },
      get preS(){ return preS; },
      get putA(){ return putA; },
      get qLine(){ return qLine; },
      get qSig(){ return qSig; },
      get r6(){ return r6; },
      get rat(){ return rat; },
      get ratH(){ return ratH; },
      get ratT(){ return ratT; },
      get rawS(){ return rawS; },
      get rc2(){ return rc2; },
      get rcQ(){ return rcQ; },
      get rcS(){ return rcS; },
      get reL(){ return reL; },
      get reQ(){ return reQ; },
      get reV(){ return reV; },
      get readB(){ return readB; },
      get readNum(){ return readNum; },
      get readT(){ return readT; },
      get reduceMotion(){ return reduceMotion; },
      get renderBoard(){ return renderBoard; },
      get renderOverlay(){ return renderOverlay; },
      get renderSprite(){ return renderSprite; },
      get resFor(){ return resFor; },
      get rightA(){ return rightA; },
      get ringL(){ return ringL; },
      get rnd(){ return rnd; },
      get rodS(){ return rodS; },
      get roomK(){ return roomK; },
      get rowG(){ return rowG; },
      get rowsW(){ return rowsW; },
      get rrT(){ return rrT; },
      get runStep(){ return runStep; },
      get rv(){ return rv; },
      get rwL(){ return rwL; },
      get rwQ(){ return rwQ; },
      get rwS(){ return rwS; },
      get sQ(){ return sQ; },
      get same(){ return same; },
      get same2(){ return same2; },
      get save(){ return save; },
      get sayIt(){ return sayIt; },
      get sayT(){ return sayT; },
      get sceneAt(){ return sceneAt; },
      get sceneRaw(){ return sceneRaw; },
      get sec(){ return sec; },
      get seg(){ return seg; },
      get seg2(){ return seg2; },
      get setChips(){ return setChips; },
      get setTab(){ return setTab; },
      get sgA(){ return sgA; },
      get sgnE(){ return sgnE; },
      get shS(){ return shS; },
      get shT(){ return shT; },
      get showStory(){ return showStory; },
      get shufBy(){ return shufBy; },
      get shuffle(){ return shuffle; },
      get signed(){ return signed; },
      get skK(){ return skK; },
      get slAt(){ return slAt; },
      get slideD(){ return slideD; },
      get slideX(){ return slideX; },
      get spW(){ return spW; },
      get stA(){ return stA; },
      get stN(){ return stN; },
      get stS(){ return stS; },
      get stSig(){ return stSig; },
      get stepr(){ return stepr; },
      get stepsCh(){ return stepsCh; },
      get stepsCk(){ return stepsCk; },
      get stepsEq(){ return stepsEq; },
      get stepsFi(){ return stepsFi; },
      get stepsFor(){ return stepsFor; },
      get stepsFp(){ return stepsFp; },
      get stepsIs(){ return stepsIs; },
      get stepsMk(){ return stepsMk; },
      get stepsMo(){ return stepsMo; },
      get stepsR3(){ return stepsR3; },
      get stepsRc(){ return stepsRc; },
      get stepsRd(){ return stepsRd; },
      get stepsRg(){ return stepsRg; },
      get stepsSq(){ return stepsSq; },
      get stepsT3(){ return stepsT3; },
      get stepsTi(){ return stepsTi; },
      get stepsTm(){ return stepsTm; },
      get stepsWr(){ return stepsWr; },
      get stopLive(){ return stopLive; },
      get stripS(){ return stripS; },
      get sumS(){ return sumS; },
      get swL(){ return swL; },
      get t1(){ return t1; },
      get tB(){ return tB; },
      get tabX(){ return tabX; },
      get tapAt(){ return tapAt; },
      get temS(){ return temS; },
      get tiS(){ return tiS; },
      get tidyA(){ return tidyA; },
      get tile(){ return tile; },
      get tileC(){ return tileC; },
      get tiles(){ return tiles; },
      get tipOf(){ return tipOf; },
      get tk(){ return tk; },
      get tkM(){ return tkM; },
      get tkW(){ return tkW; },
      get tlE(){ return tlE; },
      get tlO(){ return tlO; },
      get tlS(){ return tlS; },
      get tlT(){ return tlT; },
      get tlW(){ return tlW; },
      get tmA(){ return tmA; },
      get tmC(){ return tmC; },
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
      get vA(){ return vA; },
      get vB(){ return vB; },
      get vL(){ return vL; },
      get vT1(){ return vT1; },
      get verdict(){ return verdict; },
      get voteWas(){ return voteWas; },
      get vs(){ return vs; },
      get vsay(){ return vsay; },
      get wN(){ return wN; },
      get wake(){ return wake; },
      get wasL(){ return wasL; },
      get wd(){ return wd; },
      get wdN(){ return wdN; },
      get when(){ return when; },
      get whole(){ return whole; },
      get wholeS(){ return wholeS; },
      get wkA(){ return wkA; },
      get wkC(){ return wkC; },
      get wkT(){ return wkT; },
      get xOf(){ return xOf; },
      get xOf0(){ return xOf0; },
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
   BRACKETS AND FACTORS, as answers. What a bracket expands to, and what
   an expression factorises to, are always worked out by the kit
   (relate/rows.js, relate/takeout.js), never typed in.
     EXB("3(x + 4) + 2x")    "5x + 12"   expanded and collected
     EXR("3(x + 4) + 2x")    "3x + 12 + 2x"   expanded only
     FZ("12x + 18")          "6(2x + 3)"
     TYX(o, { … })           typed with no brackets left · TYF(o, { … }) typed as a factor and brackets
   An answer that is worth the same and isn’t finished gets a nudge, not a
   cross (Jeff, 29 Dec: “right, but not finished”).
   ===================================================================== */
const { readB, exB, fzE, hcT, dvE, tlT, doneF } = AL;
const EXB = e => poS(colT(exB(readB(e)))), EXR = e => poS(exB(readB(e))), FZ = e => fzE(e).s;
const gwM = (tab, q, o) => Object.assign({ eng:"gw", view:another(VIEW.gw), mq:Object.assign({ tab, l:"sweet" }, q) }, o || {}), wgM = (tab, q, o) => Object.assign({ eng:"wg", view:another(VIEW.wg), mq:Object.assign({ tab, l:"sweet" }, q) }, o || {});
const nwX = s => `<span class="nw eqn">${s}</span>`, sgT = (a, t) => a < 0 ? `− ${-a}${t || ""}` : `+ ${a}${t || ""}`, cfT = (n, l) => (n === 1 && l ? "" : String(n)) + l;
/* a letter to use, and one of two letters */
const LTB = ["x", "n", "a", "y", "k", "m"];
/* is there a sum in brackets in it? */
const hasBr = A => A.T.some(t => t.F.some(f => f.z.k === "(" && f.z.e.length > 1)), innr = A => [...A.S.replace(/\^\((\d+)\)/g, "^$1").matchAll(/\(([^()]*)\)/g)].map(m => m[1]).filter(s => /.[+−]/.test(s));
function chkX(A, z){
  const need = AL.letA(z.sol); if(need.length && !A.L.length) return { nudge:`Use ${listAnd(need.map(l => XE(l, z.two)))} in it.` };
  if(isE(A, z.sol)){ if(hasBr(A)) return { nudge:"That is worth the same, but it still has brackets. Multiply everything inside them." }; const m = longX(A); return m ? { nudge:`That is right so far. ${m}` } : true; }
  const w = (z.no || []).filter(Boolean).find(q => isE(A, q[0])); return w ? w[1] : tellX(z.sol, A, z.at, z.two, z.w);
}
function chkF(A, z){
  const need = AL.letA(z.sol); if(need.length && !A.L.length) return { nudge:`Use ${listAnd(need.map(l => XE(l, z.two)))} in it.` };
  if(!isE(A, z.sol)){ const w = (z.no || []).filter(Boolean).find(q => isE(A, q[0])); if(w) return w[1]; const t = tellX(z.sol, A, z.at, z.two, "it"); return hasBr(A) ? `Expand yours to check it. ${t}` : t; }
  if(A.T.length > 1 || !hasBr(A)) return { nudge:"That is worth the same, but it isn’t factorised yet. Write what goes into every term once, in front of brackets." };
  const I = innr(A); if(I.length !== 1 || A.T[0].F.some(f => /[÷\/]/.test(f.op) || f.z.k === "(" && f.z.e.length > 1 && f.z.p != null)) return { nudge:"That is worth the same. Write it with one pair of brackets, and what you took out in front." };
  const B = rdX(I[0]), m = longX(A); if(m) return { nudge:`That is right so far. ${m}` }; if(A.T[0].g < 0) return { nudge:"That works. Now take out a positive factor instead." };
  if(B.err || !B.M.every(Boolean) || B.M.some(t => t.q !== 1)) return { nudge:"That is worth the same, but keep whole numbers in the brackets. Take out only what goes into every term exactly." };
  const h = hcT(B.M.map(t => tmN(Math.abs(t.p), 1, t.v))); return h.p === 1 && !Object.keys(h.v).length ? true : { nudge:"That is right, but it isn’t finished. Something still goes into every term in the brackets." };
}
const TYX = (o, z) => MBQ(Object.assign({}, o), [boxX(z.lt || AL.letA(z.sol).join(""), z.box)], z.tpl || "@0@", ([A]) => chkX(A, z), { sol:axText(z.sol), solX:[z.sol], two:z.two || "" });
const TYF = (o, z) => MBQ(Object.assign({}, o), [boxX(z.lt || AL.letA(z.sol).join(""), z.box)], z.tpl || "@0@", ([A]) => chkF(A, z), { sol:axText(z.sol), solX:[z.sol], two:z.two || "" });
/* =====================================================================
   BRACKETS AND EXPANDING (br) — 3(x + 4) is 3 groups of x + 4. Count the
   same groups down the columns and it is 3x + 12. From Groups of What?
   NESA dot points 9, 12 and 13. A number with a minus sign in front of
   the brackets is at Spicy only (Jeff, 29 Dec).
   ===================================================================== */
const brk = (m, L, a, c) => `${m}(${cfT(c || 1, L)} ${sgT(a)})`;

/* ---------- groups of a sum: numbers first ---------- */
function brNum(level){
  const mn = half(.35), m = rnd(3, 6), T = pick(mn ? [20, 30, 50] : [10, 20, 30]), a = until(() => rnd(1, mn ? 2 : 6), z => z !== m), N = mn ? T - a : T + a, s = mn ? "−" : "+"; return CH(gwM(mn ? 2 : 1, mn ? { k:"ds", m:m === 4 ? 3 : 4, a:a === 2 ? 1 : 2, T:20, L:"x" } : { k:"gs", m:m === 3 ? 4 : 3, a:a === 4 ? 3 : 4, T:10, L:"x" }, { cat:"br-num", key:"num", start:"hm", stop:"hm", land:"sw", q:`Which one is the same as ${nwX(`${m} × ${N}`)}?`, sig:"n" + m + N, why:() => `${N} is ${nwX(`${T} ${s} ${a}`)}. ${m} groups of it are ${m} groups of ${T} ${mn ? "with" : "and"} ${m} groups of ${a}${mn ? " taken off" : ""}: ${nbH(`${m * T} ${s} ${m * a} = ${m * N}`)}.` }), [[nwX(`${m} × ${T} ${s} ${m} × ${a}`)], [nwX(`${m} × ${T} ${s} ${a}`), `There is a ${a} in every group, not only in one of them.`], [nwX(`${m} + ${T} ${s} ${a}`), `There are ${m} groups. That adds the ${m}.`], [nwX(`${m} × ${T} ${mn ? "+" : "−"} ${m} × ${a}`), `${N} is ${a} ${mn ? "less" : "more"} than ${T}.`]], 3);
}
/* 7 × 98 in your head */
function brQuick(level){
  const m = rnd(3, 9), a = pick([1, 2, 3]), mn = half(.65), N = mn ? 100 - a : 100 + a; if(m === a) return null; return NUMQ(gwM(2, { k:"ds", m:m === 3 ? 4 : 3, a:a === 2 ? 1 : 2, T:20, L:"x" }, { cat:"br-num", key:"quick", start:"hm", stop:"hm", land:"tr", calc:false, q:`Use 100 to work out ${nwX(`${m} × ${N}`)} in your head.`, sig:"q" + m + N, why:() => `${N} is ${nwX(`100 ${mn ? "−" : "+"} ${a}`)}, and there are ${m} of them, so ${m} groups of ${a} ${mn ? "come off" : "are added"}: ${nbH(`${m * 100} ${mn ? "−" : "+"} ${m * a} = ${m * N}`)}.` }), [Fr_(m * a, [[a, `There are ${m} groups, and ${a} ${mn ? "comes off" : "is added to"} each one.`], [m + a, `${m} groups of ${a}: multiply them.`]], { al:"What goes with 700 or so", w:"sm" }), Fr_(m * N, [[m * 100 + (mn ? -a : a), `${mn ? "Take off" : "Add"} ${m} groups of ${a}, not one ${a}.`], [m * 100 + (mn ? m * a : -m * a), mn ? `${N} is less than 100, so take them off.` : `${N} is more than 100, so add them.`]], { al:"The answer", w:"sm" })], `<span class="nw eqn">${m} × ${N} = ${m * 100} ${mn ? "−" : "+"} @0@ = @1@</span>`);
}
/* ---------- 3 groups of x + 4 ---------- */
function brGrp(level){
  const L = pick(LTB), m = rnd(2, 6), a = until(() => rnd(2, 9), z => z !== m), mn = half(.3), s = mn ? "−" : "+"; return CH(gwM(mn ? 2 : 1, mn ? { k:"ds", m:m === 4 ? 3 : 4, a:2, T:20, L:"x" } : { k:"gs", m:m === 3 ? 2 : 3, a:a === 4 ? 5 : 4, T:10, L:"x" }, { cat:"br-grp", key:"grp", start:"sw", stop:"sw", land:"dn", q:`How do you write ${numW1(m)} groups of ${XE(`${L} ${s} ${a}`)}?`, sig:"g" + L + m + a + s, why:() => `The brackets hold ${XE(`${L} ${s} ${a}`)} together as one group, and there are ${m} of them: ${XE(brk(m, L, mn ? -a : a))}.` }), [[XE(brk(m, L, mn ? -a : a))], [XE(`${m}${L} ${s} ${a}`), `That is ${m} groups of ${XE(L)}, and only one ${a}.`], [XE(`${L} ${s} ${m * a}`), `That has only one ${XE(L)} in it. There is one in every group.`], [XE(`${m} + ${L} ${s} ${a}`), `That adds the ${m}. There are ${m} groups, so it multiplies.`]], 3);
}
/* how many of each? */
function brRows(level){
  const L = pick(LTB), m = rnd(2, 5), c = half(.4) ? rnd(2, 3) : 1, a = until(() => rnd(2, 6), z => z !== m && z !== c), e = `${cfT(c, L)} + ${a}`; return FORMQ(gwM(1, { k:"gs", m:m === 3 ? 4 : 3, a:a === 4 ? 3 : 4, T:10, L:"x" }, { cat:"br-grp", key:"rows", start:"dn", stop:"dn", land:"cl", q:`There are ${m} rows. Each row is ${XE(e)}.`, sig:"r" + L + m + e, why:() => `Every row has ${c === 1 ? `one ${XE(L)}` : `${c} of ${XE(L)}`} and ${a} in it. ${m} rows have ${XE(m * c + L)} and ${m * a}: ${EQX(`${m}(${e})`, `${m * c}${L} + ${m * a}`)}.` }), [rowF(`How many groups of ${XE(L)} are there altogether?`, Fr_(m * c, [[c, `That is one row. There are ${m} rows.`], [m + c, `${m} rows with ${c} in each: multiply.`]], { w:"sm" })), rowF("What do the numbers add to?", Fr_(m * a, [[a, `That is one row. There are ${m} rows.`], [m + a, `${m} rows with ${a} in each: multiply.`]], { w:"sm" }))]);
}
/* what does it multiply? */
function brWhat(level){
  const L = pick(LTB), m = rnd(2, 6), a = until(() => rnd(2, 9), z => z !== m), rv = half(.35), e = rv ? `(${L} + ${a}) × ${m}` : brk(m, L, a); return CH(gwM(1, { k:"gw", e:"3(2x + 5)", V:{ x:4 }, l:"med" }, { cat:"br-grp", key:"what", start:"wy", stop:"wy", land:"ct", q:`What does the ${m} in ${XE(e)} multiply?`, sig:"w" + e, why:() => `There are ${m} groups of ${XE(`${L} + ${a}`)}, and each one has all of it in: ${XE(EXB(rv ? brk(m, L, a) : e))}.` }), [[`All of ${XE(`${L} + ${a}`)}`], [`Only ${XE(L)}`, rv ? `The brackets keep ${XE(`${L} + ${a}`)} together.` : `It is next to ${XE(L)}, but the brackets keep ${XE(`${L} + ${a}`)} together.`], [`Only the ${a}`, `The brackets keep ${XE(`${L} + ${a}`)} together. ${XE(L)} is in every group too.`]], 3);
}
/* ---------- expand: chosen ---------- */
function brExp(level){
  const sw = level === "sweet", L = pick(LTB), m = rnd(2, sw ? 5 : 7), a = until(() => rnd(2, sw ? 6 : 9), z => z !== m && z * m !== z + m), c = !sw && half(.5) ? rnd(2, 4) : 1, e = brk(m, L, a, c); return CH(gwM(1, sw ? { k:"gs", m:m === 3 ? 4 : 3, a:a === 4 ? 5 : 4, T:10, L:"x" } : { k:"gw", e:"3(2x + 5)", V:{ x:4 }, l:"med" }, { cat:"br-exp", key:"exp", start:sw ? "sw" : "wy", stop:sw ? "dn" : "ct", help:sw ? ["sw"] : ["wy"], land:sw ? "cl" : "ex", q:`Expand ${XE(e)}.`, sig:"e" + e, why:() => `${m} groups of ${XE(cfT(c, L))} are ${XE(cfT(m * c, L))}, and ${m} groups of ${a} are ${m * a}. So it is ${XE(EXB(e))}. When ${isX(L, 10)}, both are ${VX(vA(e, { [L]:10 }))}.` }), [[XE(EXB(e))], [XE(`${m * c}${L} + ${a}`), `There is a ${a} in every group, so there are ${m} of them.`], [XE(`${cfT(c, L)} + ${m * a}`), `Every group has ${XE(cfT(c, L))} in it as well.`], [XE(`${m * c}${L} + ${m + a}`), `${m} groups of ${a} are ${m * a}, not ${m + a}.`], [XE(`${m * c + m * a}${L}`), `${XE(cfT(m * c, L))} and ${m * a} aren’t like terms, so they stay apart.`]], sw ? 3 : 4);
}
function brDif(level){
  const sw = level === "sweet", L = pick(LTB), m = rnd(2, sw ? 5 : 8), a = until(() => rnd(1, sw ? 5 : 9), z => z !== m && z * m !== z + m), rv = !sw && half(.3), T = pick([10, 12, 20]), e = rv ? `${m}(${T} − ${L})` : brk(m, L, -a), r = EXB(e); return CH(gwM(2, sw ? { k:"ds", m:m === 3 ? 4 : 3, a:a === 2 ? 3 : 2, T:20, L:"x" } : { k:"gm", e:"4(x − 3)", V:{ x:7 }, l:"mild" }, { cat:"br-exp", key:"dif", start:sw ? "sw" : "nu", stop:sw ? "dn" : "nu", help:sw ? ["sw"] : ["nu"], land:sw ? "cl" : "wy", q:`Expand ${XE(e)}.`, sig:"d" + e, why:() => rv ? `${XE(L)} is taken off every one of the ${m} groups of ${T}: ${XE(r)}.` : `${a} is taken off every group, so ${m * a} is taken off altogether: ${XE(r)}. When ${isX(L, 10)}, both are ${VX(vA(e, { [L]:10 }))}.` }), rv ? [[XE(r)], [XE(`${m * T} − ${L}`), `${XE(L)} is taken off every group, not only one of them.`], [XE(`${m * T} + ${m}${L}`), `The ${XE(L)}’s are taken off, not added.`], [XE(`${T} − ${m}${L}`), `There are ${m} groups of ${T} as well.`]] : [[XE(r)], [XE(`${m}${L} − ${a}`), `${a} is taken off every group, not only one of them.`], [XE(`${m}${L} + ${m * a}`), `${a} is taken off each group, so take ${m * a} away.`], [XE(`${L} − ${m * a}`), `There is ${anX(L)} in every group.`]], sw ? 3 : 4);
}
/* a claim, tested with a number */
function brTest(level){
  const L = pick(LTB), m = rnd(2, 5), a = until(() => rnd(2, 6), z => z !== m && z * m !== z + m), k = rnd(0, 3), mn = half(.3), e = brk(m, L, mn ? -a : a), r = EXB(e), c = k < 2 ? `${m}${L} ${mn ? "−" : "+"} ${a}` : k === 2 ? r : `${L} ${mn ? "−" : "+"} ${m * a}`, v = pick([5, 6, 10].filter(q => !mn || q > a)), A = vA(e, { [L]:v }), B = vA(c, { [L]:v }), ok = near(A, B); if(ok !== (k === 2)) return null;
  return FORMQ(gwM(1, { k:"gm", e:"4(x + 5)", V:{ x:3 }, l:"mild" }, { cat:"br-test", key:"test", start:"nu", stop:"nu", land:"wy", q:`${CLAIM(pick(PEOPLE), `${EQX(e, c)}.`)}Test it with ${isX(L, v).replace(" is ", " as ")}.`, sig:"t" + e + c + v, why:() => ok ? `Both are ${VX(A)}. There are ${m} groups of ${XE(L)}, and ${m} groups of ${a}${mn ? " taken off" : ""}, whatever ${XE(L)} is.` : `${VX(A)} isn’t ${VX(B)}, and one number that doesn’t work is enough. ${XE(e)} is ${XE(r)}.` }), [rowF(`${XE(e)} is worth`, Fr_(A, [[B, "Work out the left side by itself: the brackets first."], [m * v + (mn ? -a : a), `The brackets come first: ${nbH(`${v} ${mn ? "−" : "+"} ${a} = ${mn ? v - a : v + a}`)}.`]], { w:"sm" })), rowF(`${XE(c)} is worth`, Fr_(B, [[A, "Work out the right side by itself."]], { w:"sm" })), rowYN("So could it be right?", ok, "", "Yes", "No")]);
}
/* every card that is the same */
function brMany(level){
  const L = pick(LTB), m = 3, a = pick([2, 4, 5, 6]), md = level === "medium", c = md ? 2 : 1, M = md ? pick([2, 4]) : m, t = cfT(c, L), e = `${M}(${t} + ${a})`, G = shuffle([[`${M * c}${L} + ${M * a}`], [`(${t} + ${a}) × ${M}`], [`${M * a} + ${M * c}${L}`], M < 4 ? [Array(M).fill(`${t} + ${a}`).join(" + ")] : null].filter(Boolean)).slice(0, 2), W = shuffle([[`${M * c}${L} + ${a}`, `That has only one ${a}. There are ${M}.`], [`${t} + ${M * a}`, `That has only one ${XE(t)}. There are ${M}.`], [`${t} + ${a} × ${M}`, `With no brackets, the ${M} multiplies only the ${a}.`], [`${M * c + M * a}${L}`, `${XE(M * c + L)} and ${M * a} aren’t like terms.`]]).slice(0, 2), C = shuffle(G.map(z => ({ h:XE(z[0]), ok:true })).concat(W.map(z => ({ h:XE(z[0]), ok:false, why:z[1] }))));
  return BDQ(gwM(1, { k:"gm", e:"4(x + 5)", V:{ x:3 }, l:"mild" }, { cat:"br-exp", key:"many", start:"nu", stop:"nu", land:"wy", q:`Choose every card that is always the same as ${XE(e)}.`, sig:"m" + e + C.map(z => plainT(z.h)).join(), why:() => `${XE(e)} is ${M} groups of ${XE(`${t} + ${a}`)}, so it has ${XE(M * c + L)} and ${M * a} in it. The groups can be written in any order.` }), { mode:"many", L:C });
}
/* what is missing? */
function brMissN(level){
  const L = pick(LTB), m = rnd(3, 9), a = until(() => rnd(2, 9), z => z !== m && z * m !== z + m), k = half(), mn = half(.35), s = mn ? "−" : "+"; return NUMQ(gwM(1, { k:"gs", m:3, a:4, T:10, L:"x" }, { cat:"br-miss", key:"missN", start:"sw", stop:"dn", help:["sw"], land:"cl", calc:false, q:"Write the missing number.", sig:"N" + L + m + a + k + s, why:() => k ? `${nbH(`${m} × ${a} = ${m * a}`)}, so there is ${a} in each of the ${m} groups.` : `There are ${XE(m + L)}, one ${XE(L)} in every group, so there are ${m} groups. Check: ${nbH(`${m} × ${a} = ${m * a}`)}.` }), [k ? Fr_(a, [[m * a, `That is what ${m} groups of it come to. What is in one group?`], [m * a - m, `${m} groups of what make ${m * a}? Divide.`]], { al:"The missing number", w:"sm" }) : Fr_(m, [[m * a, `That is what the numbers come to. How many groups are there?`]], { al:"The missing number", w:"sm" })], k ? `<span class="nw eqn">${m}(${XE(L)} ${s} @0@) = ${XE(`${m}${L} ${s} ${m * a}`)}</span>` : `<span class="nw eqn">@0@(${XE(`${L} ${s} ${a}`)}) = ${XE(`${m}${L} ${s} ${m * a}`)}</span>`);
}
/* ---------- like terms: two parts that share a letter ---------- */
function brLike(level){
  const L = pick(LTB), p = rnd(3, 8), q = until(() => rnd(2, 7), z => z !== p), one = half(.2), Q = one ? 1 : q, mn = half(.35) && p > Q + 1, r = mn ? p - Q : p + Q, e = `${p}${L} ${mn ? "−" : "+"} ${cfT(Q, L)}`; return CH(gwM(4, { k:"tw", p:7, q:3, v:8, L:"x", s:3, a:4 }, { cat:"br-like", key:"like", start:"hm", stop:"hm", land:"lt", q:`What is ${XE(e)}?`, sig:"l" + e, why:() => `${p} groups of ${XE(L)} ${mn ? "take away" : "and"} ${Q === 1 ? "one more group" : `${Q} ${mn ? "" : "more "}groups`} ${mn ? "leaves" : "make"} ${r} groups of ${XE(L)}: ${XE(cfT(r, L))}.`.replace("take away one more group", "take away one group") }), [[XE(cfT(r, L))], one ? [mn ? String(p) : XE(`${p}${L}^2`), mn ? `${XE(L)} is one group of ${XE(L)}. Take one group away from ${p} groups.` : `That multiplies them. The sign is +.`] : [XE(`${r}${L}^2`), `They are still groups of ${XE(L)}. Nothing is multiplied by ${XE(L)} again.`], [String(r), `They are groups of ${XE(L)}. Keep the ${XE(L)}.`], [XE(p * Q + L), `That multiplies ${p} and ${Q}. ${mn ? "Take them away" : "Put them together"}.`]], 3);
}
/* can they be put together? */
function brJoin(level){
  const [x, y] = pick(PRSL), md = level === "medium", n = () => rnd(2, 9), Y = md ? [[() => { const a = n(), b = n(); return [`${a}${x}${y} + ${b}${y}${x}`, `${XE(x + y, y)} and ${XE(y + x, y)} are the same, so there are ${a + b} of them.`]; }], [() => { const a = rnd(5, 9), b = rnd(2, 4); return [`${a}${x}^2 − ${b}${x}^2`, `Both are groups of ${XE(x + "^2", y)}: ${XE(`${cfT(a - b, "")}${x}^2`, y)}.`]; }], [() => { const a = n(); return [`${a}${y} − ${y}`, `Both are groups of ${XE(y, y)}: ${XE(cfT(a - 1, y), y)}.`]; }]] : [[() => { const a = n(), b = n(); return [`${a}${x} + ${b}${x}`, `Both are groups of ${XE(x, y)}: ${XE(a + b + x, y)}.`]; }], [() => { const a = rnd(4, 9); return [`${a}${y} + ${y}`, `Both are groups of ${XE(y, y)}: ${XE(a + 1 + y, y)}.`]; }], [() => { const a = rnd(6, 9), b = rnd(2, 4); return [`${a}${y} − ${b}${y}`, `Both are groups of ${XE(y, y)}: ${XE(cfT(a - b, y), y)}.`]; }]], N = md ? [[() => { const a = n(), b = n(); return [`${a}${x}^2 + ${b}${x}`, `One is groups of ${XE(x + "^2", y)}, and the other is groups of ${XE(x, y)}.`]; }], [() => { const a = n(), b = n(); return [`${a}${x}${y} + ${b}${x}`, `One is groups of ${XE(x + y, y)}, and the other is groups of ${XE(x, y)}.`]; }]] : [[() => { const a = n(), b = n(); return [`${a}${x} + ${b}${y}`, `One is groups of ${XE(x, y)}, and the other is groups of ${XE(y, y)}.`]; }], [() => { const a = n(), b = n(); return [`${a}${x} + ${b}`, `The ${b} isn’t a number of ${XE(x, y)}.`]; }]];
  const R = shuffle(shuffle(Y).slice(0, 2).map(f => [...f[0](), "y"]).concat(shuffle(N).map(f => [...f[0](), "n"]))); return SORTQ(gwM(4, { k:"sr", z:{ l:"5x + 2x", r:"7x", V:{ x:9 }, sh:"x", H:"x", W:[5, 2], j:1 }, l:"mild" }, { cat:"br-like", key:"join", start:"sh", stop:"jo", help:["sh"], land:"nm", keep:true, q:"Can the two terms be put together to make one term?", sig:"j" + R.map(z => z[0]).join(), nudge:"Are they groups of the same thing?", why:() => R.map((z, i) => kLx(i, z[1])).join("") }), R.map((z, i) => [`<b class="nR">${i + 1}.</b> ${XE(z[0], y)}`, z[2]]), [["y", "Yes"], ["n", "No"]]);
}
/* ---------- expand, then collect ---------- */
const colZ = lev => { const L = pick(LTB), m = rnd(2, 5), a = until(() => rnd(1, 6), z => z !== m), k = lev === "sweet" ? 0 : pick([1, 1, 2]), c = k === 2 ? rnd(1, m - 1) : rnd(2, 5), d = rnd(1, 9), e = `${brk(m, L, a)} ${k === 2 ? "−" : "+"} ${cfT(c, L)}${k === 1 ? ` + ${d}` : ""}`, X = k === 2 ? m - c : m + c, N = m * a + (k === 1 ? d : 0); return { L, m, a, c, d, k, e, X, N }; };
const colW = z => `The ${z.m} groups have ${XE(z.m + z.L)} and ${z.m * z.a} in them. ${z.k === 2 ? `Take ${XE(cfT(z.c, z.L))} off` : `Then there ${z.c === 1 ? "is" : "are"} ${XE(cfT(z.c, z.L))} more`}${z.k === 1 ? `, and ${z.d} more` : ""}: ${XE(EXB(z.e))}.`;
function brCol(level){
  const z = colZ("sweet"), { L, m, a, c, e } = z; return CH(gwM(3, { k:"ec", e:e.startsWith("2(x + 3)") ? "3(x + 1) + 2x" : "2(x + 3) + 4x", V:{ x:5 } }, { cat:"br-col", key:"col", start:"ex", stop:"co", help:["ex"], land:"wr", q:`Write ${XE(e)} as short as it can be.`, sig:"c" + e, why:() => colW(z) }), [[XE(EXB(e))], [XE(`${m + c}${L} + ${a}`), `Every one of the ${m} groups has a ${a} in it.`], [XE(`${m}${L} + ${m * a + c}`), `The ${XE(c + L)} are ${XE(L)}’s, so they go with ${XE(m + L)}.`], [XE(`${m + c + m * a}${L}`), `The ${m * a} isn’t a number of ${XE(L)}.`]], 3);
}
function brColN(level){
  const z = colZ("mild"), { L, m, a, c, e, X, N } = z; if(X < 2) return null; return NUMQ(gwM(3, { k:"em", e:z.k === 2 ? "5(x + 2) − 3x" : "3(x + 2) + 2x + 5", V:{ x:4 }, l:"mild" }, { cat:"br-col", key:"colN", start:"ex", stop:"ex", land:"co", calc:false, q:"Expand the brackets, and collect the like terms.", sig:"C" + e, why:() => colW(z) }), [Fr_(X, [[m, `There ${z.k === 2 ? `is ${XE(cfT(c, L))} to take off` : `are ${XE(cfT(c, L))} outside the brackets`} as well.`], [z.k === 2 ? m + c : m - c > 0 ? m - c : null, z.k === 2 ? "Look at the − sign." : "Look at the + sign."]].filter(q => q[0] != null), { al:`How many of ${L}`, w:"sm" }), Fr_(N, [[a + (z.k === 1 ? z.d : 0), `Every one of the ${m} groups has a ${a} in it.`], z.k === 1 ? [m * a, `There is ${z.d} more to add.`] : null], { al:"The number", w:"sm" })], `<span class="nw eqn">${XE(e)} = @0@${XE(L)} + @1@</span>`);
}
function brColT(level){
  const z = colZ("mild"), { L, m, a, c, e } = z; return TYX(gwM(3, { k:"em", e:z.k === 2 ? "5(x + 2) − 3x" : "3(x + 2) + 2x + 5", V:{ x:4 }, l:"mild" }, { cat:"br-col", key:"colT", start:"ex", stop:"co", help:["ex"], land:"wh", q:`Expand and collect: ${XE(e)}.`, sig:"T" + e, why:() => colW(z) }), { sol:EXB(e), at:{ [L]:10 }, no:[[`${m}${L} + ${a} ${z.k === 2 ? "−" : "+"} ${cfT(c, L)}${z.k === 1 ? ` + ${z.d}` : ""}`, `The ${m} multiplies the ${a} as well.`]] });
}
/* 8 + 2(x + 3): what comes first? */
function brFirstT(level){
  const L = pick(LTB), m = rnd(2, 5), a = until(() => rnd(1, 6), z => z !== m), d = rnd(2, 9), e = `${d} + ${brk(m, L, a)}`; return TYX(gwM(3, { k:"eo", d:d === 8 ? 7 : 8, m:m === 2 ? 3 : 2, a:a === 3 ? 4 : 3, L:"x", n:4, l:"med" }, { cat:"br-col", key:"first", start:"wy", stop:"ex", help:["wy", "nu"], land:"co", q:`Expand and collect: ${XE(e)}.`, sig:"F" + e, why:() => `The ${m} belongs to the brackets. Expand them first: ${XE(`${d} + ${m}${L} + ${m * a}`)}, and then the numbers go together: ${XE(EXB(e))}.` }), { sol:EXB(e), at:{ [L]:10 }, no:[[brk(d + m, L, a), `The ${d} and the ${m} can’t be added first. The ${m} is multiplying the brackets.`], [`${d} + ${m}${L} + ${a}`, `The ${m} multiplies the ${a} as well.`]] });
}
/* ---------- expand: typed ---------- */
function brExpT(level){
  const L = pick(LTB), m = rnd(2, 9), c = rnd(2, 5), a = until(() => rnd(2, 9), z => z !== m && z * m !== z + m), k = rnd(0, 2), T = pick([5, 6, 8, 10]), e = k === 2 ? `${m}(${T} − ${cfT(c, L)})` : `${m}(${c}${L} ${k ? "−" : "+"} ${a})`, r = EXB(e); return TYX(gwM(k ? 2 : 1, k ? { k:"gm", e:"4(x − 3)", V:{ x:7 }, l:"mild" } : { k:"gw", e:c === 2 && a === 5 && m === 3 ? "4(2x + 3)" : "3(2x + 5)", V:{ x:4 }, l:"med" }, { cat:"br-exp", key:"expT", start:k ? "nu" : "wy", stop:k ? "wh" : "ct", help:k ? ["nu"] : ["wy"], land:k ? "wy" : "ex", q:`Expand ${XE(e)}.`, sig:"E" + e, why:() => `${m} groups of each part: ${k === 2 ? `${nbH(`${m} × ${T} = ${m * T}`)}, and ${XE(`${m} × ${c}${L}`)} is ${XE(m * c + L)}` : `${XE(`${m} × ${c}${L}`)} is ${XE(m * c + L)}, and ${nbH(`${m} × ${a} = ${m * a}`)}`}. So it is ${XE(r)}.` }), { sol:r, at:{ [L]:2 }, no:k === 2 ? [[`${m * T} − ${cfT(c, L)}`, `${XE(cfT(c, L))} is taken off every group, not only one of them.`], [`${m * T} + ${m * c}${L}`, `${XE(cfT(c, L))} is taken off, not added.`]] : [[`${m * c}${L} ${k ? "−" : "+"} ${a}`, `The ${m} multiplies the ${a} as well.`], [`${m * c}${L} ${k ? "+" : "−"} ${m * a}`, `Look at the sign in the brackets again.`], [`${c}${L} ${k ? "−" : "+"} ${m * a}`, `The ${m} multiplies ${XE(c + L)} as well.`], [`${m + c}${L} ${k ? "−" : "+"} ${m * a}`, `${m} groups of ${XE(c + L)} are ${XE(m * c + L)}. Multiply, don’t add.`]] });
}
/* a letter in front */
const brLetK = two => level => {
  const [x, y] = pick(PRSL), L = two ? x : pick(LTB), a = rnd(2, 9), mn = !two && half(.35), c = !two && half(.35) ? rnd(2, 4) : 1, s = mn ? "−" : "+", e = two ? `${x}(${y} + ${a})` : `${L}(${cfT(c, L)} ${s} ${a})`, r = EXB(e), Y = two ? y : ""; return TYX(gwM(2, { k:"lo", e:!two && c === 1 && a === 5 && !mn ? "x(x + 3)" : "x(x + 5)", V:{ x:4 }, l:"med" }, { cat:"br-let", key:two ? "let2" : "let", start:"nu", stop:"nu", land:"ex", q:`Expand ${XE(e, Y)}.`, sig:"L" + e, why:() => two ? `${XE(x, Y)} groups of ${XE(y, Y)} are ${XE(x + y, Y)}, and ${XE(x, Y)} groups of ${a} are ${XE(a + x, Y)}. So it is ${XE(r, Y)}.` : `${XE(`${L} × ${cfT(c, L)}`)} is ${XE(`${cfT(c, "") === "1" ? "" : c}${L}^2`)}, and ${XE(L)} groups of ${a} are ${XE(a + L)}. So it is ${XE(r)}. They aren’t like terms, so it stays like that.` }), { sol:r, two:Y, lt:two ? x + y : L, at:two ? { [x]:3, [y]:10 } : { [L]:10 }, no:two ? [[`${x}${y} + ${a}`, `${XE(x, Y)} multiplies the ${a} as well.`]] : [[`${c === 1 ? "" : c}${L}^2 ${s} ${a}`, `${XE(L)} multiplies the ${a} as well.`], [`${c + 1}${L} ${s} ${a}${L}`, `${XE(`${L} × ${cfT(c, L)}`)} is ${XE(`${c === 1 ? "" : c}${L}^2`)}. That adds them.`], [`${c + 1}${L} ${s} ${a}`, `${XE(`${L} × ${cfT(c, L)}`)} is ${XE(`${c === 1 ? "" : c}${L}^2`)}, and the ${a} is multiplied too.`], [`${c === 1 ? "" : c}${L}^2 ${mn ? "+" : "−"} ${a}${L}`, "Look at the sign in the brackets again."]] });
};
const brLet = brLetK(false), brLet2 = brLetK(true);
/* three things in the brackets */
function brThree(level){
  const [x, y] = pick(PRSL), m = rnd(2, 6), c = rnd(2, 4), a = until(() => rnd(2, 9), z => z !== m), one = half(), mn = half(.4), e = `${m}(${one ? "" : c}${x} ${mn ? "−" : "+"} ${one ? c : ""}${y} + ${a})`; return TYX(gwM(1, { k:"gw", e:"2(a + b + 3)", V:{ a:4, b:3 }, l:"med" }, { cat:"br-exp", key:"three", start:"wy", stop:"ct", help:["wy"], land:"ex", q:`Expand ${XE(e, y)}.`, sig:"H" + e, why:() => `The ${m} multiplies all three parts: ${XE(EXB(e), y)}.` }), { sol:EXB(e), two:y, lt:x + y, at:{ [x]:10, [y]:2 }, no:[[EXB(e).replace(/\+ \d+$/, `+ ${a}`), `The ${m} multiplies the ${a} as well.`]] });
}
/* a term that is missing */
function brMissT(level){
  const [x, y] = pick(PRSL), k = rnd(0, 2), m = rnd(2, 6), c = rnd(2, 5), a = until(() => rnd(2, 9), z => z !== m), L = pick(LTB), Z = k === 0 ? { t:`${m}(@0@ + ${a})`, w:`${m * c}${L} + ${m * a}`, sol:c + L, q:"", b:[[m * c + L, `${m} groups of what make ${XE(m * c + L)}?`], [String(c), `Then there would be no ${XE(L)}.`]] } : k === 1 ? { t:`@0@(${cfT(1, L)} + ${a})`, w:`${L}^2 + ${a}${L}`, sol:L, b:[[String(a), `Try it: ${a} times ${XE(L)} isn’t ${XE(L + "^2")}.`]] } : { t:`${x}(@0@ + ${a})`, w:`${c}${x}${y} + ${a}${x}`, sol:c + y, q:y, b:[[c + x, `That would make ${XE(`${c}${x}^2`, y)}.`], [y, `There are ${c} of them.`]] }, Y = Z.q || "", U = Y ? x : L;
  const [p, q] = Z.t.split("@0@"); return TYQ(gwM(2, { k:"lo", e:"x(x + 5)", V:{ x:4 }, l:"med" }, { cat:"br-miss", key:"missT", start:"nu", stop:"nu", land:"ex", q:"What goes in the box?", sig:"M" + Z.t + Z.w, why:() => `${XE(Z.sol, Y)}, because ${EQX(Z.t.replace("@0@", Z.sol), Z.w, Y)}.` }), { noAsk:true, sol:Z.sol, two:Y, lt:Y ? x + y : L, box:{ sm:true }, tpl:`${p ? `<span class="ansW eqn">${p.replace(/[a-z]/g, l => XE(l, Y))}</span>` : ""}@0@<span class="ansW eqn">${q.replace(/[a-z]/g, l => XE(l, Y))} = ${XE(Z.w, Y)}</span>`, at:null, no:Z.b, also:A => isE(A, Z.sol) || Z.b.some(b => isE(A, b[0])) ? null : "Expand it with yours in the box. Does it match?" });
  void U;
}
/* ---------- Spicy ---------- */
function brTwo(level){
  const L = pick(LTB), p = rnd(2, 5), r = until(() => rnd(2, 5), z => z !== p), a = rnd(1, 6), b = until(() => rnd(1, 6), z => z !== a), mn = half(.4) && p * a > r * b, e = `${brk(p, L, a)} + ${brk(r, L, mn ? -b : b)}`, s = EXB(e); return TYX(gwM(3, { k:"e2", p:2, a:3, r:3, b:1, L:"x", n:5, l:"spicy" }, { cat:"br-col", key:"two", after:true, q:`Expand and collect: ${XE(e)}.`, sig:"O" + e, why:() => `The first ${p} groups have ${XE(p + L)} and ${p * a}. The other ${r} have ${XE(r + L)} and ${VX(mn ? -r * b : r * b)}. Altogether: ${XE(s)}.` }), { sol:s, at:{ [L]:10 }, no:[[brk(p + r, L, mn ? a - b || 1 : a + b), "You can’t add the brackets first: the groups aren’t the same."], [`${p + r}${L} ${sgT(p * a + (mn ? -b : b))}`, `The ${r} multiplies everything in its own brackets.`]] });
}
/* a minus in front (Jeff, 29 Dec: at Spicy only) */
function brNeg(level){
  const L = pick(LTB), m = rnd(2, 6), a = until(() => rnd(1, 7), z => z !== m), mn = half(.4), e = `−${brk(m, L, mn ? -a : a)}`, r = `−${m}${L} ${mn ? "+" : "−"} ${m * a}`; return TYX(gwM(2, { k:"ng", m:m === 2 ? 3 : 2, a:a === 3 ? 4 : 3, L:"x", n:4, l:"spicy" }, { cat:"br-neg", key:"neg", after:true, q:`Expand ${XE(e)}.`, sig:"G" + e, why:() => `Both parts are multiplied by ${VX(-m)}: ${XE(`−${m} × ${L}`)} is ${XE(`−${m}${L}`)}, and ${nbH(`−${m} × ${mn ? `(−${a})` : a} = ${mn ? m * a : `−${m * a}`}`)}. So it is ${XE(r)}. When ${isX(L, 10)}, both are ${VX(vA(e, { [L]:10 }))}.` }), { sol:r, at:{ [L]:10 }, no:[[`−${m}${L} ${mn ? "−" : "+"} ${m * a}`, `The minus sign multiplies the ${mn ? VX(-a) : a} as well, so its sign changes.`], [`−${m}${L} ${mn ? "−" : "+"} ${a}`, `${VX(-m)} multiplies everything in the brackets.`], [`${m}${L} ${mn ? "−" : "+"} ${m * a}`, "The minus sign in front has been left out."]] });
}
/* which one is quicker? */
function brQk(level){
  const L = pick(LTB), m = rnd(3, 8), a = rnd(2, 4), k = half(), v = k ? 100 - a : 100, e = brk(m, L, a), r = EXB(e); if(m === a) return null; return FORMQ(gwM(4, { k:"qk", m:m === 3 ? 4 : 3, a:a === 4 ? 3 : 4, L:"x", x:a === 4 ? 97 : 96, y:100, l:"med" }, { cat:"br-same", key:"qk", after:true, q:`${XE(e)} and ${XE(r)} are always worth the same. ${upIs(isX(L, v))}, and you have no calculator.`, sig:"Q" + e + v, why:() => k ? `${v} + ${a} is 100, so the brackets are quick: ${nbH(`${m} × 100 = ${m * 100}`)}.` : `${m} × 100 is ${m * 100}, and then add ${m * a}: ${m * 100 + m * a}. In the brackets you would have ${m} × ${100 + a}.` }), [rowPick("Which one is quicker?", [[XE(k ? e : r)], [XE(k ? r : e), k ? `That is ${m} × ${v} first. What is ${v} + ${a}?` : `That is ${m} × ${100 + a}. What is ${m} × 100?`]], [0, 1]), rowF("So what is it worth?", Fr_(m * (v + a), [[m * v, `There is ${k ? `${a} in every group` : m * a} as well.`], [m * v + a, `Every one of the ${m} groups has ${a} in it.`]], { w:"sm" }))]);
}
const upIs = h => `<span class="nwr">${h.replace(/^<span class="nwr">/, "")}`;
/* what number makes it that? */
function brAt(level){
  const L = pick(LTB), m = rnd(3, 9), a = rnd(2, 9), T = pick([10, 20, 50, 100]), V = m * T, x = T - a; if(x < 1) return null; return NUMQ(gwM(4, { k:"mq", m:m === 5 ? 6 : 5, a:a === 3 ? 4 : 3, L:"x", l:"spicy" }, { cat:"br-same", key:"at", after:true, calc:false, q:`${XE(`${m}${L} + ${m * a}`)} is worth ${V}. What is ${XE(L)}? Write it with brackets first.`, sig:"A" + m + a + T, why:() => `${EQX(`${m}${L} + ${m * a}`, brk(m, L, a))}. ${m} groups of ${T} make ${V}, so ${XE(`${L} + ${a}`)} is ${T}, and ${isX(L, x)}.` }), [Fr_(x, [[T, `That is what is in the brackets: ${XE(`${L} + ${a}`)} is ${T}.`], [T + a, `${XE(`${L} + ${a}`)} is ${T}, so ${XE(L)} is less than ${T}.`]], { al:`What ${L} is`, w:"sm" })], `<span class="ansW">${XE(L)} is</span> @0@`);
}
/* stories that are groups of a sum */
const BST = [(L, m, a) => ({ q:`${m} friends go to a show. Each one buys a ticket for ${XE(L)} dollars and a $${a} drink. What does it cost altogether, in dollars?`, w:`Each friend spends ${XE(`${L} + ${a}`)} dollars` }), (L, m, a) => ({ q:`A garden is ${m} m wide. Its length is ${a} m more than ${XE(L)} m. What is its area, in square metres?`, w:`The garden is ${m} by ${XE(`${L} + ${a}`)}` }), (L, m, a) => ({ q:`There are ${m} bags. Each one has ${XE(L)} apples and ${a} pears in it. How many pieces of fruit are there?`, w:`Each bag has ${XE(`${L} + ${a}`)} pieces of fruit` }), (L, m, a) => ({ q:`A square has a side of ${XE(`${L} + ${a}`)} cm. What is its perimeter, in centimetres?`, w:`A square has 4 sides that are the same`, m:4 })];
function brStory(level){
  const L = pick(["x", "n", "t", "p"]), f = pick(BST), m0 = rnd(3, 6), a = until(() => rnd(2, 9), z => z !== m0 && z !== 4), Z = f(L, m0, a), m = Z.m || m0, e = brk(m, L, a); return TYX(gwM(1, { k:"gw", e:"3(2x + 5)", V:{ x:4 }, l:"med" }, { cat:"br-exp", key:"story", after:true, q:`${Z.q} Write your answer with no brackets.`, sig:"S" + Z.q, why:() => `${Z.w}, and there are ${m}: ${EQX(e, EXB(e))}.` }), { sol:EXB(e), at:{ [L]:10 }, no:[[`${m}${L} + ${a}`, `There is ${a} for every one of the ${m}.`], [`${L} + ${m * a}`, `There is ${XE(L)} for every one of the ${m}.`]] });
}
/* make one: two pairs of brackets that come to this */
function brMake(level){
  const L = pick(LTB), p = rnd(2, 4), r = rnd(2, 4), a = rnd(1, 5), b = rnd(1, 5), X = p + r, N = p * a + r * b, s1 = `${p}(${L} + ${a}) + ${r}(${L} + ${b})`, T = `${X}${L} + ${N}`; if(a === b) return null; return MBQ({ cat:"br-same", key:"make", q:`Write two pairs of brackets that come to ${XE(T)} when you expand and collect. Each pair has a number in front that isn’t 1.`, sig:"K" + T, why:() => `One way: ${EQX(s1, T)}. The numbers in front have to add to ${X}. There are others.` }, [boxX(L, { al:"The first brackets", sm:true }), boxX(L, { al:"The second brackets", sm:true })], `@0@ <span class="ansW">+</span> @1@ <span class="ansW">= ${XE(T)}</span>`, V => {
    if(V.some(A => A.T.length !== 1 || !hasBr(A))) return { nudge:`Type one pair of brackets in each box, with its number in front, such as ${XE(`2(${L} + 1)`)}.` }; const S1 = v => V[0].v({ [L]:v }) + V[1].v({ [L]:v }), ok = [3, 7.5, 11].every(v => near(S1(v), X * v + N)); if(!ok) return `Yours come to ${VX(r6(S1(10)))} when ${isX(L, 10)}. ${XE(T)} is ${VX(X * 10 + N)}.`;
    const out = V.map(A => { const M = A.S.match(/^−?(\d+)?/); return M && M[1] ? +M[1] : 1; }); return out.some(n => n === 1) ? { nudge:"Those do come to it. Now use a number in front of each pair that isn’t 1." } : true; }, { sol:[`${p}(${L}+${a})`, `${r}(${L}+${b})`], solX:[`${p}(${L} + ${a})`, `${r}(${L} + ${b})`] });
}
/* the first line that isn’t the same */
function brLine(level){
  const L = pick(LTB), p = rnd(2, 5), a = rnd(2, 6), c = rnd(2, 5), d = rnd(1, 9), k = rnd(0, 2), who = pick(PEOPLE), v = 10; if(p === a) return null; const e = `${brk(p, L, a)} + ${c}${L} + ${d}`, E = k === 0 ? [e, `${p}${L} + ${a} + ${c}${L} + ${d}`, `${p + c}${L} + ${a + d}`] : k === 1 ? [e, `${p}${L} + ${p * a} + ${c}${L} + ${d}`, `${p + c + p * a}${L} + ${d}`] : [e, `${p}${L} + ${p * a} + ${c}${L} + ${d}`, `${p + c}${L} + ${p * a + d}`], bad = [1, 2, 0][k], V = E.map(s => vA(s, { [L]:v })), lines = `<div class="lnW">${E.map((s, i) => `<span class="lnN">${i + 1}</span><span>${i ? "= " : ""}${XE(s)}</span>`).join("")}</div>`;
  if(V.slice(1).some((x, i) => near(x, V[0]) !== !(bad && i + 1 >= bad))) return null; return MC({ cat:"br-mis", key:"line", keep:true, right:bad ? bad - 1 : 2, opts:["Line 2", "Line 3", "They are all the same"], whys:[bad === 1 ? null : `Put 10 in: lines 1 and 2 are both ${VX(V[0])}.`, bad === 2 ? null : bad ? "Line 3 isn’t right, but line 2 isn’t either." : `Put 10 in: lines 1 and 3 are both ${VX(V[0])}.`, bad ? `Put 10 in: line 1 is ${VX(V[0])}, and line ${bad + 1} is ${VX(V[bad])}.` : null], q:`${who} writes this. Which is the first line that isn’t the same as line&nbsp;1?${lines}`, sig:"I" + E.join(), why:() => bad === 1 ? `The ${p} multiplies the ${a} as well, so line 2 should have ${p * a} in it.` : bad === 2 ? `The ${p * a} isn’t a number of ${XE(L)}. Only ${XE(p + L)} and ${XE(c + L)} go together.` : `Every line is worth the same. Put 10 in: they are all ${VX(V[0])}.` });
}
/* always, sometimes or never */
const BASM = [["3(n + 2)", "3n + 6", "a", "3 groups of n and 3 groups of 2."], ["2(n − 5)", "2n − 10", "a", "5 comes off each of the 2 groups."], ["4n + n", "5n", "a", "4 groups of n and one more group."], ["n(n + 3)", "n^2 + 3n", "a", "n groups of n, and n groups of 3."], ["(n + 4) × 2", "2n + 8", "a", "2 groups of n + 4, whichever side the 2 is on."],
  ["3(n + 2)", "3n + 2n", "s", "It is 3n + 6, so only when n is 3."], ["2(n + 4)", "5n + 2", "s", "It is 2n + 8, so only when n is 2."], ["n(n + 3)", "4n", "s", "It is n^2 + 3n, so only when n is 1 or 0."], ["5(n − 1)", "4n", "s", "It is 5n − 5, so only when n is 5."], ["3n + 4", "7n", "s", "Only when n is 1. The 4 isn’t a number of n."], ["4(n + 1)", "4n + n", "s", "It is 4n + 4, so only when n is 4."],
  ["3(n + 4)", "3n + 4", "n", "It is 3n + 12, which is always 8 more."], ["2(n − 3)", "2n − 3", "n", "It is 2n − 6, which is always 3 less."], ["5(n + 1)", "5n + 1", "n", "It is 5n + 5, which is always 4 more."], ["2(n + 6)", "2n + 8", "n", "It is 2n + 12, which is always 4 more."]];
function brAsn(level){ const wt = s => s.split(" ").map(w => { const c = w.replace(/[.,]$/, ""), e = w.slice(c.length); return /^(\d*n(\^2)?)$/.test(c) ? XE(c) + e : w; }).join(" "); return asnQ({ cat:"br-asn", key:"asn", q:"Is each one always true, sometimes true or never true?" }, BASM.map(z => [EQX(z[0], z[1]), z[2], wt(z[3])]), 4); }

/* ---------- somebody says something that isn’t right ---------- */
const BM = {
  one(){ const L = pick(LTB), m = rnd(2, 5), a = until(() => rnd(2, 9), z => z !== m); return { q:`${EQX(brk(m, L, a), `${m}${L} + ${a}`)}.`, L:[[`The ${a} is in every group, so there are ${m} of them`], [`The ${m} should be added: ${XE(`${L} + ${m + a}`)}`, `There are ${m} groups, so the ${m} multiplies.`], [`${m} groups of ${XE(L)} aren’t ${XE(m + L)}`, "They are. That part is right."]], w:`Try 10: ${nbH(`${m} × ${10 + a} = ${m * (10 + a)}`)}, but ${XE(`${m}${L} + ${a}`)} is ${m * 10 + a}. It is ${XE(EXB(brk(m, L, a)))}.` }; },
  add(){ const L = pick(LTB), m = rnd(3, 6), a = until(() => rnd(3, 9), z => z !== m); return { q:`${EQX(brk(m, L, a), `${m}${L} + ${m + a}`)}.`, L:[[`${m} groups of ${a} are ${m * a}, not ${m + a}`], [`It should be ${XE(`${m}${L} + ${a}`)}`, `Then only one of the groups would have a ${a}.`], [`It should be ${XE(`${m + a}${L}`)}`, `The ${a} isn’t a number of ${XE(L)}.`]], w:`Try 10: ${nbH(`${m} × ${10 + a} = ${m * (10 + a)}`)}, but ${XE(`${m}${L} + ${m + a}`)} is ${m * 10 + m + a}. It is ${XE(EXB(brk(m, L, a)))}.` }; },
  sgn(){ const L = pick(LTB), m = rnd(2, 6), a = until(() => rnd(2, 6), z => z !== m); return { q:`${EQX(brk(m, L, -a), `${m}${L} + ${m * a}`)}.`, L:[[`${a} is taken off every group, so ${m * a} is taken off, not added`], [`${m} groups of ${a} aren’t ${m * a}`, "They are. It is the sign that is wrong."], [`It should be ${XE(`${m}${L} − ${a}`)}`, `${a} comes off all ${m} groups.`]], w:`Try 10: ${nbH(`${m} × ${10 - a} = ${m * (10 - a)}`)}. It is ${XE(EXB(brk(m, L, -a)))}.` }; },
  jn(){ const L = pick(LTB), m = rnd(2, 5), a = until(() => rnd(2, 6), z => z !== m); return { q:`${EQX(brk(m, L, a), `${m + m * a}${L}`)}, because ${XE(m + L)} and ${m * a} go together.`, L:[[`They aren’t like terms. The ${m * a} has no ${XE(L)}`], [`${m} groups of ${a} aren’t ${m * a}`, "They are. That part went well."], [`It should be ${XE(`${m * a}${L}`)}`, `${XE(L)} and ${a} are added in the brackets, not multiplied.`]], w:`It stays as ${XE(EXB(brk(m, L, a)))}. Try 10: that is ${m * 10 + m * a}, and ${XE(`${m + m * a}${L}`)} is ${(m + m * a) * 10}.` }; },
  sq(){ const L = pick(LTB), a = rnd(3, 9); return { q:`${EQX(`${L}(${L} + ${a})`, `2${L} + ${a}`)}.`, L:[[`${XE(`${L} × ${L}`)} is ${XE(L + "^2")}, and the ${a} is multiplied by ${XE(L)} too`], [`A letter can’t be in front of brackets`, "It can. It says how many groups there are."], [`It should be ${XE(`${L}^2 + ${a}`)}`, `There are ${XE(L)} groups, and each one has ${a} in it.`]], w:`It is ${XE(`${L}^2 + ${a}${L}`)}. Try 10: ${nbH(`10 × ${10 + a} = ${10 * (10 + a)}`)}.` }; },
  fst(){ const L = pick(LTB), d = rnd(4, 9), m = rnd(2, 4), a = until(() => rnd(2, 6), z => z !== m); return { q:`${EQX(`${d} + ${brk(m, L, a)}`, brk(d + m, L, a))}, because ${nbH(`${d} + ${m} = ${d + m}`)}.`, L:[[`The ${m} is multiplying the brackets, so that comes first`], [`${d} + ${m} isn’t ${d + m}`, "It is. But the adding comes too soon."], ["You can’t have a number in front of a bracket and a +", `You can. ${XE(brk(m, L, a))} is one piece, and the ${d} is another.`]], w:`${XE(brk(m, L, a))} is ${XE(EXB(brk(m, L, a)))}. With the ${d} it is ${XE(EXB(`${d} + ${brk(m, L, a)}`))}.` }; },
  two(){ const L = pick(LTB), p = rnd(2, 4), r = until(() => rnd(2, 5), z => z !== p), a = rnd(2, 5), b = until(() => rnd(1, 5), z => z !== a); return { q:`${EQX(`${brk(p, L, a)} + ${brk(r, L, b)}`, brk(p + r, L, a + b))}.`, L:[["The groups aren’t the same, so the brackets can’t be added like that"], ["You can’t add two pairs of brackets", "You can, once they have been expanded."], [`${nbH(`${p} + ${r} = ${p + r}`)} is the only thing that is wrong`, `There are ${p + r} groups altogether. It is what is in them that is wrong.`]], w:`Expand each one: ${XE(EXR(`${brk(p, L, a)} + ${brk(r, L, b)}`))}, which is ${XE(EXB(`${brk(p, L, a)} + ${brk(r, L, b)}`))}.` }; },
  neg(){ const L = pick(LTB), m = rnd(2, 5), a = until(() => rnd(2, 6), z => z !== m); return { q:`${EQX(`−${brk(m, L, a)}`, `−${m}${L} + ${m * a}`)}.`, L:[[`${VX(-m)} multiplies the ${a} as well, so it is ${XE(`−${m}${L} − ${m * a}`)}`], [`It should be ${XE(`${m}${L} − ${m * a}`)}`, `${XE(`−${m} × ${L}`)} is ${XE(`−${m}${L}`)}. That part is right.`], ["Two minus signs make a plus", "There is only one minus sign here."]], w:`Try 10: ${nbH(`−${m} × ${10 + a} = −${m * (10 + a)}`)}, and ${XE(`−${m}${L} − ${m * a}`)} is ${VX(-m * (10 + a))} as well.` }; }
};
const brMis = misQ("br-mis", BM, { sweet:["one", "one", "add", "sgn"], mild:["one", "add", "sgn", "jn"], medium:["jn", "sq", "fst", "sgn"], spicy:["two", "neg", "sq", "fst"] });
/* =====================================================================
   FACTORISING (fz) — find what goes into every term, and write it once,
   in front. Taking it out leaves something in every term, and when the
   whole term comes out, that is 1. From What Goes Into Every Term? NESA
   dot points 14, 15 and 16. “Right” and “finished” are two questions
   (Jeff, 29 Dec): 2(6x + 9) gets a nudge, not a cross. A negative common
   factor is Stage 5.
   ===================================================================== */
const pfS = n => AL.pfN(n).join(" × "), facN = n => Array.from({ length:n }, (_, i) => i + 1).filter(d => n % d === 0), TT = s => trV(readT(s)[0]), HC = (...L) => hcT(L.map(TT)), goes = (f, t) => dvE(TT(t), TT(f));
/* terms with a highest common factor of h, and inside parts that share nothing */
const fzN = (lo, hi, o) => until(() => { const h = rnd(lo, hi), p = rnd(1, (o || {}).p || 5), q = rnd(1, (o || {}).q || 9); return { h, p, q, c:h * p, k:h * q }; }, z => gcdT(z.p, z.q) === 1 && z.p !== z.q && z.c > z.h - 1 && z.k !== z.c && z.c <= 40 && z.k <= 60 && z.p + z.q > 2);
const fzE2 = (z, L, s) => `${cfT(z.c, L)} ${s} ${z.k}`, fzF2 = (z, L, s) => `${z.h}(${cfT(z.p, L)} ${s} ${z.q})`;

/* ---------- what is it made of? ---------- */
function fzMade(level){
  const n = pick([12, 18, 20, 28, 30, 8, 42, 45, 50]), L = pick(LTB), P = AL.pfN(n), S = P.join(" × "), c = P[0] * P[1], R = P.slice(2), less = P.slice(1), M = n === 12 ? 18 : 12; return CH(wgM(1, { k:"mo", n:M, g:M === 12 ? 4 : 6, no:M === 12 ? 8 : 4, L:"x", v:5 }, { cat:"fz-fac", key:"made", start:"jo", stop:"jo", land:"ta", q:`Break ${XE(n + L)} into prime numbers and its letter.`, sig:"m" + n + L, why:() => `${nbH(`${S} = ${n}`)}, and all of them are prime. The ${XE(L)} is one more thing that is multiplied: ${XE(`${S} × ${L}`)}.` }), [[XE(`${S} × ${L}`)], [XE(`${[c].concat(R).join(" × ")} × ${L}`), `That does make ${XE(n + L)}, but ${c} isn’t prime.`], [XE(`${less.join(" × ")} × ${L}`), `That is only ${XE(less.reduce((a, b) => a * b, 1) + L)}.`], [XE(S), `That is ${n}. The ${XE(L)} is missing.`]], 3);
}
/* does it go in exactly? */
function fzIsK(level){
  const sw = level === "sweet", [x, y] = pick(PRSL), L = pick(LTB), n = pick([12, 18, 20, 24, 30]), T = sw ? n + L : `${n}${x}${y}`, Y2 = sw ? "" : y, D = facN(n).filter(d => d > 1 && d < n), N = [4, 5, 7, 8, 9].filter(d => n % d), d1 = pick(D), d2 = pick(D.filter(d => d !== d1)), bad = pick(N);
  const Y = sw ? shuffle([String(d1), d2 + L, L]).slice(0, 2) : shuffle([d1 + x, `${d2}${x}${y}`, d2 + y, x + y]).slice(0, 2), Q = sw ? shuffle([bad + L, `${L}^2`, String(pick(N.filter(d => d !== bad).concat(bad)))]).slice(0, 2) : shuffle([bad + x, `${x}^2`, `${pick(D)}${y}^2`, `${bad}${x}${y}`]).slice(0, 2);
  const wy = f => { const g = goes(f, T), t = TT(f); if(g) return `${EQX(`${f} × ${tmS(g)}`, T, Y2)}, so it goes in exactly.`; const v = Object.keys(t.v).find(k => t.v[k] > (TT(T).v[k] || 0)); return v ? `There is only one ${XE(v, Y2)} in ${XE(T, Y2)}, and ${XE(f, Y2)} needs two.` : `${t.p} doesn’t go into ${n}.`; };
  const R = shuffle(Y.map(f => [f, "y"]).concat(Q.map(f => [f, "n"]))); if(R.some(z => !!goes(z[0], T) !== (z[1] === "y")) || new Set(R.map(z => z[0])).size < 4) return null; return SORTQ(wgM(1, sw ? { k:"mo", n:n === 12 ? 18 : 12, g:n === 12 ? 6 : 4, no:n === 12 ? 4 : 8, L:"x", v:5 } : { k:"is", T:n === 12 ? "20ab" : "12ab", C:n === 12 ? ["5ab", "8b", "b^2"] : ["4a", "8a", "b^2"], l:"med" }, { cat:"fz-fac", key:"is", start:sw ? "jo" : "wy", stop:sw ? "ta" : "c0", help:sw ? ["jo"] : ["wy"], land:sw ? "no" : "c1", keep:true, q:`Is it a factor of ${XE(T, Y2)}?`, sig:"i" + T + R.map(z => z[0]).join(), nudge:"What would you multiply it by?", why:() => R.map((z, i) => kLx(i, wy(z[0]))).join("") }), R.map((z, i) => [`<b class="nR">${i + 1}.</b> ${XE(z[0], Y2)}`, z[1]]), [["y", "Yes"], ["n", "No"]]);
}
const fzIs = fzIsK;
/* 4x × what is 12x? */
function fzPair(level){
  const L = pick(LTB), d = rnd(2, 6), m = until(() => rnd(2, 7), z => z !== d), n = d * m, k = half(); return NUMQ(wgM(1, { k:"mo", n:n === 12 ? 18 : 12, g:n === 12 ? 6 : 4, no:n === 12 ? 4 : 8, L:"x", v:5 }, { cat:"fz-fac", key:"pair", start:"ta", stop:"ta", land:"no", calc:false, q:"Write the missing number.", sig:"p" + n + d + L + k, why:() => k ? `${nbH(`${d} × ${m} = ${n}`)}, and the ${XE(L)} is already there.` : `${nbH(`${d} × ${m} = ${n}`)}, so ${XE(d + L)} and ${m} are a pair of factors.` }), [Fr_(m, [[n - d, `That adds to ${n}. The sign is ×.`], [n * d, `${d} times what makes ${n}?`]], { al:"The missing number", w:"sm" })], k ? `<span class="nw eqn">${d} × @0@${XE(L)} = ${XE(n + L)}</span>` : `<span class="nw eqn">${XE(d + L)} × @0@ = ${XE(n + L)}</span>`);
}
/* every factor of 6x */
function fzAll(level){
  const L = pick(LTB), n = pick([6, 8, 10, 14, 15]), D = facN(n), G = shuffle(D.filter(d => d > 1).flatMap(d => [String(d), d + L]).concat([L])).slice(0, 3), W = shuffle([[2 * n + L, `${2 * n} is more than ${n}. ${XE(n + L)} goes into it, not the other way round.`], [`${L}^2`, `There is only one ${XE(L)} in ${XE(n + L)}.`], [(n === 8 ? 6 : 4) + L, `${n === 8 ? 6 : 4} doesn’t go into ${n}.`], [String(n === 8 ? 3 : n === 14 ? 4 : n === 15 ? 6 : 4), `It doesn’t go into ${n}.`]]).slice(0, 2), C = shuffle(G.map(f => ({ h:XE(f), ok:true })).concat(W.map(z => ({ h:XE(z[0]), ok:false, why:z[1] })))); return BDQ(wgM(1, { k:"fp", n:n === 6 ? 10 : 6, L:"x", l:"mild" }, { cat:"fz-fac", key:"all", start:"nb", stop:"wx", help:["nb"], land:"al", q:`Choose every card that is a factor of ${XE(n + L)}.`, sig:"a" + n + L + C.map(z => plainT(z.h)).join(), why:() => `The factors of ${n} are ${listAnd(D.map(String))}. Each one goes in on its own, and with the ${XE(L)}.` }), { mode:"many", L:C });
}
/* ---------- the highest common factor ---------- */
function fzHcf(level){
  const z = fzN(2, 9, { p:4, q:5 }), L = pick(LTB), D = facN(z.h).filter(d => d > 1 && d < z.h); return NUMQ(wgM(2, { k:"rc", c:z.c === 12 ? 8 : 12, k0:z.c === 12 ? 12 : 18, L:"x", l:"mild" }, { cat:"fz-hcf", key:"hcf", start:"fd", stop:"fd", land:"mo", calc:false, q:`What is the highest number that goes into both ${z.c} and ${z.k}?`, sig:"h" + z.c + z.k, why:() => `${nbH(`${z.h} × ${z.p} = ${z.c}`)}, and ${nbH(`${z.h} × ${z.q} = ${z.k}`)}. ${z.p} and ${z.q} have nothing left to share, so ${z.h} is the highest. It is the most equal groups you can make from ${XE(`${z.c}${L} + ${z.k}`)}.` }), [Fr_(z.h, D.map(d => [d, `${d} goes into both. Is there a higher one?`]).concat([[1, "1 goes into everything. Is there a higher one?"], [z.c * z.k / z.h, "That is a number that they both go into. It asks for one that goes into both of them."]]), { al:"The number", w:"sm" })]);
}
function fzMost(level){
  const z = until(() => fzN(4, 8, { p:4, q:5 }), q => facN(q.h).length > 2), L = pick(LTB), D = facN(z.h).filter(d => d > 1 && d < z.h); return NUMQ(wgM(2, { k:"rc", c:z.h === 6 ? 8 : 12, k0:z.h === 6 ? 12 : 18, L:"x", l:"mild" }, { cat:"fz-hcf", key:"most", start:"fd", stop:"mo", help:["fd"], land:"wr", calc:false, q:`Deal ${XE(fzE2(z, L, "+"))} into equal rows with nothing left over. What is the most rows you can make?`, sig:"M" + z.c + z.k, why:() => `${z.h} is the highest number that goes into both ${z.c} and ${z.k}. Each row has ${XE(`${cfT(z.p, L)} + ${z.q}`)} in it: ${XE(fzF2(z, L, "+"))}.` }), [Fr_(z.h, D.map(d => [d, `${d} rows do work: ${XE(`${d}(${cfT(z.c / d, L)} + ${z.k / d})`)}. Can each row be cut again?`]).concat([[z.p, "That is how many are in each row, not how many rows."], [z.q, "That is how many are in each row, not how many rows."]]).filter(q => q[0] !== z.h), { al:"How many rows", w:"sm" })]);
}
/* what goes into both terms? */
const twoT = () => { const [x, y] = pick(PRSL), k = half(), L = pick(LTB), h = rnd(2, 5), [p, q] = until(() => [rnd(1, 4), rnd(1, 5)], z => gcdT(z[0], z[1]) === 1 && z[0] !== z[1]), mn = half(.3), s = mn ? "−" : "+"; return k ? { a:`${h * p}${x}${y}`, b:`${h * q}${x}`, f:h + x, l:cfT(p, y), r:String(q), n:h, v:x, y, s, V:{ [x]:2, [y]:10 } } : { a:`${h * p}${L}^2`, b:`${h * q}${L}`, f:h + L, l:cfT(p, L), r:String(q), n:h, v:L, y:"", s, V:{ [L]:10 } }; }, exZ = z => `${z.a} ${z.s} ${z.b}`, fcZ = z => `${z.f}(${z.l} ${z.s} ${z.r})`, tiM = (z, k) => wgM(3, k === "tm" ? { k:"tm", e:z.a.startsWith("6") ? "8x^2 − 12x" : "6x^2 + 9x", V:{ x:z.a.startsWith("6") ? 5 : 4 }, l:"med" } : { k:"ti", e:z.a.startsWith("4") ? "6ab + 9b" : "4ab + 6a", V:z.a.startsWith("4") ? { a:4, b:2 } : { a:2, b:5 }, l:"mild" });
function fzBoth(level){
  const z = twoT(), { f, n, v, y } = z; return CH(Object.assign(tiM(z), { cat:"fz-hcf", key:"both", start:"ti", stop:"ti", land:"lf", q:`What is the most that goes into both ${XE(z.a, y)} and ${XE(z.b, y)}?`, sig:"b" + z.a + z.b, why:() => `${EQX(z.a, `${f} × ${z.l}`, y)}, and ${EQX(z.b, `${f} × ${z.r}`, y)}. ${XE(z.l, y)} and ${z.r} have nothing left to share.` }), [[XE(f, y)], [String(n), `${n} goes into both, but so does ${XE(v, y)}.`], [XE(v, y), `${XE(v, y)} goes into both, but so does ${n}.`], [XE(z.b, y) === XE(f, y) ? XE(z.a, y) : XE(z.b, y), goes(z.b, z.a) ? "" : `It doesn’t go into ${XE(z.a, y)}.`]].filter((q, i) => i < 3 || q[1]), 3);
}
function fzHcfT(level){
  const z = twoT(), { f, n, v, y } = z; return TYQ(Object.assign(tiM(z), { cat:"fz-hcf", key:"hcfT", start:"ti", stop:"ti", land:"lf", q:`What is the highest common factor of ${XE(z.a, y)} and ${XE(z.b, y)}?`, sig:"H" + z.a + z.b, why:() => `${EQX(z.a, `${f} × ${z.l}`, y)}, and ${EQX(z.b, `${f} × ${z.r}`, y)}. Nothing more goes into both.` }), { noAsk:true, sol:f, two:y, lt:y ? v + y : v, at:null, no:[], also:A => isE(A, f) ? null : A.M.length === 1 && A.M[0] && A.M[0].q === 1 && dvE(TT(z.a), A.M[0]) && dvE(TT(z.b), A.M[0]) ? { nudge:"That goes into both of them. Is there anything higher?" } : A.M.length === 1 && A.M[0] ? `${XE(tmS(A.M[0]), y)} doesn’t go into ${dvE(TT(z.a), A.M[0]) ? XE(z.b, y) : XE(z.a, y)}.` : "It is one term that goes into both of them." });
}
/* ---------- equal rows ---------- */
function fzRows(level){
  const z = fzN(2, 5, { p:4, q:5 }), L = pick(LTB); return CH(wgM(2, { k:"rg", m:z.h === 3 ? 2 : 3, p:z.h === 3 ? 3 : 2, q:z.h === 3 ? 4 : 3, L:"x" }, { cat:"fz-rows", key:"rows", start:"lt", stop:"lt", land:"wr", q:`Deal ${XE(fzE2(z, L, "+"))} into ${z.h} equal rows. What is in each row?`, sig:"r" + z.c + z.k + L, why:() => `Share both parts: ${nbH(`${z.c} ÷ ${z.h} = ${z.p}`)}, and ${nbH(`${z.k} ÷ ${z.h} = ${z.q}`)}. So each row is ${XE(`${cfT(z.p, L)} + ${z.q}`)}.` }), [[XE(`${cfT(z.p, L)} + ${z.q}`)], [XE(`${cfT(z.p, L)} + ${z.k}`), `The ${z.k} has to be shared out as well.`], [XE(`${cfT(z.c, L)} + ${z.q}`), `The ${XE(z.c + L)} has to be shared out as well.`], [XE(`${cfT(z.p + z.q, L)}`), `${XE(cfT(z.p, L))} and ${z.q} aren’t like terms.`]], 3);
}
function fzWr(level){
  const z = fzN(2, 5, { p:4, q:6 }), L = pick(LTB), e = fzE2(z, L, "+"), f = fzF2(z, L, "+"); if(z.h === z.q) return null; return CH(wgM(2, { k:"rg", m:z.h === 3 ? 2 : 3, p:z.h === 3 ? 3 : 2, q:z.h === 3 ? 4 : 3, L:"x" }, { cat:"fz-rows", key:"wr", start:"wr", stop:"wr", land:"bk", q:`Write ${XE(e)} as ${z.h} equal groups.`, sig:"w" + e, why:() => `Each group has ${XE(cfT(z.p, L))} and ${z.q} in it, and there are ${z.h} groups: ${XE(f)}. Expand it to check: ${XE(EXB(f))}.` }), [[XE(f)], [XE(`${z.h}(${cfT(z.p, L)} + ${z.k})`), `Then there would be ${z.k} in every group.`], [XE(`${z.h}(${cfT(z.c, L)} + ${z.k})`), `That is ${z.h} times too many. Share both parts out first.`], [XE(`${cfT(z.p, L)} + ${z.q}`), "That is one group. How many are there?"]], 3);
}
/* a letter in every term */
function fzShare(level){
  const L = pick(LTB), a = rnd(2, 9); return CH(wgM(3, { k:"sq", a:a === 5 ? 3 : 5, L:"x", v:a === 4 ? 5 : 4 }, { cat:"fz-let", key:"share", start:"nu", stop:"nu", land:"sh", q:`What goes into both ${XE(L + "^2")} and ${XE(a + L)}?`, sig:"s" + a + L, why:() => `${XE(L + "^2")} is ${XE(`${L} × ${L}`)}, and ${XE(a + L)} is ${XE(`${a} × ${L}`)}. So ${XE(L)} goes into both: ${EQX(`${L}^2 + ${a}${L}`, `${L}(${L} + ${a})`)}.` }), [[XE(L)], [String(a), `${XE(L + "^2")} is ${XE(`${L} × ${L}`)}. There is no ${a} in it.`], [XE(L + "^2"), `${XE(a + L)} has only one ${XE(L)} in it.`]], 3);
}
function fzNum(level){
  const p = rnd(6, 8), q = 10 - p, v = until(() => rnd(6, 17), z => z !== 10 && z !== p && z !== q); return CH(wgM(3, { k:"sq", a:5, L:"x", v:4 }, { cat:"fz-let", key:"num", start:"nu", stop:"nu", land:"sh", q:`What is the quick way to work out ${nwX(`${p} × ${v} + ${q} × ${v}`)}?`, sig:"n" + p + v, why:() => `Both parts are groups of ${v}. ${p} groups and ${q} groups are 10 groups: ${nbH(`10 × ${v} = ${10 * v}`)}. It works the same way with a letter: ${EQX(`${p}n + ${cfT(q, "n")}`, "10n")}.` }), [[nwX(`10 × ${v}`)], [nwX(`${p * q} × ${v}`), `${p} groups and ${q} more groups: add ${p} and ${q}.`], [nwX(`10 × ${2 * v}`), `They are groups of ${v} in both parts. The ${v} stays as it is.`]], 3);
}
/* 37 × 8 + 63 × 8, worked out */
function fzCalc(level){
  const p = pick([37, 28, 46, 19, 73, 64, 55, 82]), v = until(() => rnd(6, 9), z => p % 10 !== z), mn = half(.4), q = mn ? p % 10 === 0 ? 10 : p % 10 : 100 - p, P = mn ? 100 + q : p, r = 100; return NUMQ({ cat:"fz-let", key:"calc", calc:false, q:`Work out ${nwX(`${P} × ${v} ${mn ? "−" : "+"} ${q} × ${v}`)} in your head.`, sig:"C" + P + v + mn, why:() => `Both parts are groups of ${v}, so take out the ${v}: ${nwX(`${v} × (${P} ${mn ? "−" : "+"} ${q})`)}. That is ${nbH(`${v} × ${r} = ${v * r}`)}.` }, [Fr_(v * r, [[2 * v * r, `Both parts are groups of ${v}. How many groups are there altogether?`], [r, `That is how many groups there are. Each one is ${v}.`]], { al:"The answer", w:"sm" })]);
}
/* ---------- is it right? is it finished? ---------- */
function fzCheck(level){
  const z = fzN(2, 5, { p:4, q:6 }), L = pick(LTB), ok = half(.45), e = fzE2(z, L, "+"), g = ok ? fzF2(z, L, "+") : pick([`${z.h}(${cfT(z.p, L)} + ${z.k})`, `${z.h}(${cfT(z.p, L)} + ${z.q + 1})`]), r = EXB(g); if(z.h === z.q || !ok && r === e || z.h === z.k) return null; const m = +g.match(/\+ (\d+)\)/)[1]; return FORMQ(wgM(4, { k:"ck", m:z.h === 3 ? 2 : 3, p:2, q:5, L:"x", w:0 }, { cat:"fz-chk", key:"check", start:"ex", stop:"ex", land:"vd", q:CLAIM(pick(PEOPLE), `${EQX(e, g)}.`), sig:"c" + e + g, why:() => ok ? `It expands to ${XE(r)}, which is where it started. So it is right.` : `It expands to ${XE(r)}, not ${XE(e)}. It should be ${XE(fzF2(z, L, "+"))}.` }), [rowPick(`Expand ${XE(g)}. You get`, [[XE(r)], r !== e ? [XE(e), `Work it out: ${nbH(`${z.h} × ${m} = ${z.h * m}`)}.`] : [XE(`${cfT(z.h * z.p, L)} + ${m}`), `The ${z.h} multiplies the ${m} as well.`], [XE(`${cfT(z.p, L)} + ${z.h * m}`), `The ${z.h} multiplies ${XE(cfT(z.p, L))} as well.`]]), rowYN("So is it right?", ok, "", "Yes", "No")]);
}
/* right and finished, right but not finished, not right */
function fzFin(level){
  const md = level === "medium", L = pick(LTB); let e, G; if(!md){ const z = until(() => fzN(4, 8, { p:4, q:5 }), q => facN(q.h).length > 2), d = pick(facN(z.h).filter(q => q > 1 && q < z.h)); e = fzE2(z, L, "+"); G = [[fzF2(z, L, "+"), "f"], [`${d}(${cfT(z.c / d, L)} + ${z.k / d})`, "r"], pick([[`${z.h}(${cfT(z.p, L)} + ${z.k})`, "n"], [`${z.h}(${cfT(z.p, L)} + ${z.q + 1})`, "n"]])]; }
  else { const h = rnd(2, 6), [p, q] = until(() => [rnd(1, 4), rnd(1, 5)], z => gcdT(z[0], z[1]) === 1 && z[0] !== z[1]); e = `${h * p}${L}^2 + ${h * q}${L}`; G = [[`${h}${L}(${cfT(p, L)} + ${q})`, "f"], pick([[`${h}(${cfT(p, L)}^2 + ${cfT(q, L)})`, "r"], [`${L}(${h * p}${L} + ${h * q})`, "r"]]), pick([[`${h}${L}(${cfT(p, L)} + ${cfT(q, L)})`, "n"], [`${h}${L}(${cfT(p, L)} + ${h * q})`, "n"]])]; }
  const R = shuffle(G), wy = ([g, k]) => k === "f" ? "Right, and nothing more can come out." : k === "r" ? `Right, but ${XE(tmS(hcT(readB(g)[0].P)))} still goes into both terms in the brackets.` : `It expands to ${XE(EXB(g))}.`; if(R.some(([g, k]) => (EXB(g) === EXB(FZ(e))) !== (k !== "n") || k === "f" && !doneF(g) || k === "r" && doneF(g))) return null; return SORTQ(wgM(4, md ? { k:"ch", e:"12a^2 + 8a", O:["4a(3a + 2)", "2a(6a + 4)", "4(3a^2 + 2a)"], V:{ a:3 }, l:"med" } : { k:"fi", c:/^12/.test(e) ? 8 : 12, k0:/^12/.test(e) ? 12 : 18, d:2, L:"x", l:"mild" }, { cat:"fz-chk", key:"fin", start:md ? "wy" : "rt", stop:md ? "wy" : "fn", help:md ? [] : ["rt"], land:md ? "wh" : "ag", keep:true, q:`Three students factorise ${XE(e)}. How is each one going?`, sig:"f" + e + R.map(z => z[0]).join(), nudge:"Expand each one. Then look inside the brackets.", why:() => R.map((z, i) => kLx(i, wy(z))).join("") }), R.map((z, i) => [`<b class="nR">${i + 1}.</b> ${XE(z[0])}`, z[1]]), [["f", "Finished"], ["r", "Right so far"], ["n", "Not right"]]);
}
/* fully factorised: which one? */
function fzCh(level){
  const z = until(() => fzN(4, 9, { p:4, q:5 }), q => facN(q.h).length > 2), L = pick(LTB), mn = half(.35), s = mn ? "−" : "+", d = pick(facN(z.h).filter(q => q > 1 && q < z.h)), e = fzE2(z, L, s), f = fzF2(z, L, s); return CH(wgM(2, { k:"rc", c:z.h === 6 ? 8 : 12, k0:z.h === 6 ? 12 : 18, L:"x", l:"mild" }, { cat:"fz-rows", key:"ch", start:"mo", stop:"mo", land:"wr", q:`Which one is ${XE(e)}, fully factorised?`, sig:"F" + e, why:() => `${z.h} is the highest number that goes into both ${z.c} and ${z.k}. Take it out, and ${XE(cfT(z.p, L))} and ${z.q} are left: ${XE(f)}.` }), [[XE(f)], [XE(`${d}(${cfT(z.c / d, L)} ${s} ${z.k / d})`), `That is right, but it isn’t finished: ${gcdT(z.c / d, z.k / d)} still goes into both.`], [XE(`${z.h}(${cfT(z.p, L)} ${s} ${z.k})`), `The ${z.h} has to come out of the ${z.k} as well.`], [XE(`${z.h}(${cfT(z.p, L)} ${mn ? "+" : "−"} ${z.q})`), "Look at the sign."]], 4);
}
/* what is left? */
function fzLeft(level){
  const z = until(() => fzN(2, 9, { p:7, q:9 }), q => q.p > 1), L = pick(LTB), mn = half(), s = mn ? "−" : "+", e = fzE2(z, L, s); return NUMQ(wgM(2, { k:"rd", c:z.c === 20 ? 15 : 20, k0:z.c === 20 ? 10 : 12, L:"x", l:"med" }, { cat:"fz-rows", key:"left", start:"di", stop:"di", land:"wr", calc:false, q:`Take ${z.h} out of ${XE(e)}. What is left in the brackets?`, sig:"l" + e, why:() => `${nbH(`${z.c} ÷ ${z.h} = ${z.p}`)}, and ${nbH(`${z.k} ÷ ${z.h} = ${z.q}`)}: ${XE(fzF2(z, L, s))}.` }), [Fr_(z.p, [[z.c - z.h, `That takes ${z.h} away. Taking it out means dividing.`], [z.c, `Divide it by ${z.h}.`]], { al:`How many of ${L}`, w:"sm" }), Fr_(z.q, [[z.k - z.h, `That takes ${z.h} away. Taking it out means dividing.`], [z.k, `The ${z.h} comes out of this one as well.`]], { al:"The number", w:"sm" })], `<span class="nw eqn">${XE(e)} = ${z.h}(@0@${XE(L)} ${s} @1@)</span>`);
}
/* the 1 that is left */
function fzOne(level){
  const L = pick(LTB), h = rnd(2, 7), p = rnd(2, 6), k = half(.35), e = k ? `${p}${L}^2 + ${L}` : `${h * p}${L} + ${h}`, f = k ? L : String(h), l = k ? p + L : p + L; return NUMQ(wgM(4, { k:"wr", i:0, l:"spicy" }, { cat:"fz-rows", key:"one", start:"ts", stop:"cl", help:["ts"], land:"wh", calc:false, q:"Write the missing number.", sig:"o" + e, why:() => `${XE(f)} divided by ${XE(f)} is 1, not 0. Expand it to check: ${XE(`${f} × 1`)} is ${XE(f)}.` }), [Fr_(1, [[0, `Then ${XE(k ? L : String(h))} would be gone. ${XE(f)} times what makes ${XE(f)}?`], k ? null : [h, `${nbH(`${h} × ${h} = ${h * h}`)}. ${h} times what makes ${h}?`]], { al:"The missing number", w:"sm" })], `<span class="nw eqn">${XE(e)} = ${XE(f)}(${XE(l)} + @0@)</span>`);
}
/* chosen, with a letter */
function fzTi(level){
  const z = twoT(), { y, f } = z, F = fcZ(z); return CH(Object.assign(tiM(z), { cat:"fz-let", key:"ti", start:"ti", stop:"lf", help:["ti"], land:"wr", q:`Which one is ${XE(exZ(z), y)}, fully factorised?`, sig:"t" + exZ(z), why:() => `${XE(f, y)} goes into both. ${EQX(z.a, `${f} × ${z.l}`, y)}, and ${EQX(z.b, `${f} × ${z.r}`, y)}. So it is ${XE(F, y)}.` }), [[XE(F, y)], [XE(`${z.n}(${EXB(`${z.v}(${z.l} ${z.s} ${z.r})`)})`, y), `That is right, but it isn’t finished: ${XE(z.v, y)} still goes into both.`], [XE(`${f}(${z.l} ${z.s} ${z.b})`, y), `${XE(f, y)} has to come out of ${XE(z.b, y)} as well.`], [XE(`${f}(${z.a} ${z.s} ${z.r})`, y), `${XE(f, y)} has to come out of ${XE(z.a, y)} as well.`]], 3);
}
/* ---------- factorise: typed ---------- */
const NF = (e, F) => ({ also:null, e, sol:F });
function fzT(level){
  const z = fzN(2, 9, { p:7, q:9 }), L = pick(LTB), mn = half(), s = mn ? "−" : "+", e = fzE2(z, L, s), f = fzF2(z, L, s); if(z.k === z.h && half(.7)) return null; return TYF(wgM(2, mn ? { k:"rd", c:z.c === 20 ? 15 : 20, k0:z.c === 20 ? 10 : 12, L:"x", l:"med" } : { k:"rc", c:z.c === 12 ? 8 : 12, k0:z.c === 12 ? 12 : 18, L:"x", l:"mild" }, { cat:"fz-rows", key:"T", start:mn ? "wy" : "fd", stop:mn ? "di" : "mo", help:mn ? ["wy"] : ["fd"], land:"wr", q:`Factorise ${XE(e)}.`, sig:"T" + e, why:() => `${z.h} is the highest number that goes into both. ${nbH(`${z.c} ÷ ${z.h} = ${z.p}`)}, and ${nbH(`${z.k} ÷ ${z.h} = ${z.q}`)}: ${XE(f)}.` }), { sol:f, at:{ [L]:10 }, no:[[`${z.h}(${cfT(z.p, L)} ${s} ${z.k})`, `The ${z.h} has to come out of the ${z.k} as well.`], [`${z.h}(${cfT(z.c, L)} ${s} ${z.k})`, `That is ${z.h} times too much. What is left of each term when ${z.h} is taken out?`], [`${z.h}(${cfT(z.p, L)} ${mn ? "+" : "−"} ${z.q})`, "Look at the sign."], z.q === 1 ? [`${z.h}(${cfT(z.p, L)})`, `${z.h} taken out of ${z.h} leaves 1, not 0.`] : null] });
}
const fzLTK = two => level => {
  const z = until(twoT, q => !!q.y === two), { y, f } = z, e = exZ(z), F = fcZ(z); return TYF(Object.assign(tiM(z, two ? "ti" : "tm"), { cat:"fz-let", key:two ? "ab" : "sq", start:"ti", stop:"lf", help:["ti"], land:"wr", q:`Factorise ${XE(e, y)}.`, sig:"L" + e, why:() => `${XE(f, y)} goes into both. ${EQX(z.a, `${f} × ${z.l}`, y)}, and ${EQX(z.b, `${f} × ${z.r}`, y)}. So it is ${XE(F, y)}.` }), { sol:F, two:y, lt:y ? z.v + y : z.v, at:z.V, no:[[`${f}(${z.l} ${z.s} ${z.b})`, `${XE(f, y)} has to come out of ${XE(z.b, y)} as well.`], [`${f}(${z.a} ${z.s} ${z.r})`, `${XE(f, y)} has to come out of ${XE(z.a, y)} as well.`], [`${f}(${z.l} ${z.s === "+" ? "−" : "+"} ${z.r})`, "Look at the sign."], z.r === "1" ? [`${f}(${z.l})`, `${XE(f, y)} taken out of ${XE(f, y)} leaves 1, not 0.`] : null] });
};
const fzSq = fzLTK(false), fzAb = fzLTK(true);
/* the whole term comes out */
function fzOneT(level){
  const L = pick(LTB), h = rnd(2, 7), p = rnd(2, 5), mn = half(.4), s = mn ? "−" : "+", k = half(.5), e = k ? `${h * p}${L}^2 ${s} ${h}${L}` : `${p}${L}^2 ${s} ${L}`, f = k ? h + L : L, F = `${f}(${p}${L} ${s} 1)`; return TYF(wgM(4, { k:"wr", i:k ? 0 : 2, l:"spicy" }, { cat:"fz-let", key:"oneT", start:"ts", stop:"cl", help:["ts"], land:"wh", q:`Factorise ${XE(e)}.`, sig:"O" + e, why:() => `${XE(f)} goes into both. When it comes out of ${XE(f)}, 1 is left: ${XE(F)}. Expand it to check.` }), { sol:F, at:{ [L]:10 }, no:[[`${f}(${p}${L})`, `${XE(f)} taken out of ${XE(f)} leaves 1, not 0.`], [`${f}(${p}${L} ${s} ${f})`, `${XE(`${f} × ${f}`)} isn’t ${XE(f)}. What is left when the whole term comes out?`]] });
}
/* 3a × what is 12ab? */
function fzPairT(level){
  const [x, y] = pick(PRSL), d = rnd(2, 6), m = until(() => rnd(2, 7), z => z !== d), k = half(.6), T = k ? `${d * m}${x}${y}` : `${d * m}${x}^2`, A = d + x, s = m + (k ? y : x); return TYQ(wgM(1, { k:"is", T:"12ab", C:["4a", "8a", "b^2"], l:"med" }, { cat:"fz-fac", key:"pairT", start:"wy", stop:"c0", help:["wy"], land:"c1", q:"What goes in the box?", sig:"P" + A + T, why:() => `${nbH(`${d} × ${m} = ${d * m}`)}, and ${XE(k ? `${x} × ${y}` : `${x} × ${x}`, y)} is ${XE(k ? x + y : `${x}^2`, y)}. So it is ${XE(s, y)}.` }), { noAsk:true, sol:s, two:y, lt:x + y, box:{ sm:true }, tpl:`<span class="ansW">${XE(A + " ×", y)}</span> @0@ <span class="ansW">= ${XE(T, y)}</span>`, at:null, no:[[String(m), "The numbers are right. Which letter is still missing?"], [k ? y : x, `The letter is right. ${d} times what makes ${d * m}?`]], also:a => isE(a, s) || isE(a, String(m)) || isE(a, k ? y : x) ? null : `Test it: multiply yours by ${XE(A, y)}. It should make ${XE(T, y)}.` });
}
/* is it a factor, and why? */
function fzWhy(level){
  const [x, y] = pick(PRSL), Z = pick([[12, 4, 1], [12, 8, 0], [18, 6, 1], [18, 4, 0], [20, 5, 1], [20, 8, 0], [30, 9, 0], [24, 8, 1], [24, 9, 0]]), [n, d, ok] = Z, T = `${n}${x}${y}`, f = d + x, g = ok ? n / d + y : ""; return CH(wgM(1, { k:"is", T:n === 12 ? "18ab" : "12ab", C:n === 12 ? ["6b", "4a", "a^2"] : ["4a", "8a", "b^2"], l:"med" }, { cat:"fz-fac", key:"why", start:"wy", stop:"wy", land:"c0", q:`Is ${XE(f, y)} a factor of ${XE(T, y)}?`, sig:"W" + T + f, why:() => ok ? `${EQX(`${f} × ${g}`, T, y)}, so it goes in exactly.` : `${XE(x, y)} goes in, but ${d} doesn’t go into ${n}.` }), ok ? [[`Yes. ${EQX(`${f} × ${g}`, T, y)}`], [`No. ${XE(T, y)} has ${anX(y, y)} in it, and ${XE(f, y)} doesn’t`, `The ${XE(y, y)} is in what is left. A factor doesn’t need everything.`], [`Yes. ${d} is smaller than ${n}`, `Being smaller isn’t enough. It has to go in exactly.`]] : [[`No. ${d} doesn’t go into ${n}`], [`Yes. ${d} is smaller than ${n}, and there is ${anX(x, y)} in both`, `Being smaller isn’t enough. ${d} has to go into ${n} exactly.`], [`No. ${XE(f, y)} has no ${XE(y, y)} in it`, `A factor doesn’t need everything. The ${XE(y, y)} could be in what is left.`]], 3);
}
/* what was the other term? */
function fzMissT(level){
  const L = pick(LTB), h = rnd(2, 6), [p, q] = until(() => [rnd(1, 5), rnd(2, 7)], z => gcdT(z[0], z[1]) === 1 && z[0] !== z[1]), k = half(), sol = k ? h * q + L : `${h * p}${L}^2`, F = `${h}${L}(${cfT(p, L)} + ${q})`; return TYQ(wgM(4, { k:"ck", m:3, p:2, q:5, L:"x", w:0 }, { cat:"fz-chk", key:"missT", start:"ex", stop:"ex", land:"vd", q:"What goes in the box?", sig:"B" + F + k, why:() => `Expand ${XE(F)}: it is ${XE(EXB(F))}.` }), { noAsk:true, sol, lt:L, box:{ sm:true }, tpl:k ? `<span class="ansW">${XE(`${h * p}${L}^2 +`)}</span> @0@ <span class="ansW">= ${XE(F)}</span>` : `@0@ <span class="ansW">+ ${XE(h * q + L)} = ${XE(F)}</span>`, at:null, no:k ? [[String(h * q), `${XE(h + L)} × ${q} has ${anX(L)} in it.`], [q + L, `The ${h} multiplies it as well.`]] : [[h * p + L, `${XE(`${h}${L} × ${cfT(p, L)}`)} has two ${XE(L)}’s multiplied.`], [`${p}${L}^2`, `The ${h} multiplies it as well.`]], also:A => isE(A, sol) || (k ? [String(h * q), q + L] : [h * p + L, `${p}${L}^2`]).some(b => isE(A, b)) ? null : `Expand ${XE(F)}. What do you get?` });
}
/* ---------- Spicy ---------- */
function fz3(level){
  const [x, y] = pick(PRSL), k = half(), h = rnd(2, 5), [p, q, r] = until(() => [rnd(1, 4), rnd(1, 5), rnd(1, 4)], z => new Set(z).size > 1 && gcdT(gcdT(z[0], z[1]), z[2]) === 1), mn = half(.35), F = k ? `${h}${x}(${cfT(p, y)} ${mn ? "−" : "+"} ${q} + ${cfT(r, x)})` : `${h}(${cfT(p, x)} ${mn ? "−" : "+"} ${cfT(q, y)} + ${r})`, e = EXB(F), v = k ? h + x : String(h); if(AL.poS(exB(readB(F))) !== e) return null; return TYF(wgM(3, k ? { k:"t3", e:"4ab + 6a + 2ac", V:{ a:3, b:5, c:4 }, l:"spicy" } : { k:"tm", e:"6x^2 + 9x", V:{ x:4 }, l:"med" }, { cat:"fz-let", key:"three", after:true, q:`Factorise ${XE(e, y)}.`, sig:"3" + e, why:() => `${XE(v, y)} goes into all three terms: ${XE(F, y)}.` }), { sol:F, two:y, lt:x + y, at:{ [x]:2, [y]:10 }, no:[] });
}
/* collect first */
function fzColl(level){
  const z = fzN(2, 6, { p:4, q:5 }), L = pick(LTB), c1 = rnd(1, z.c - 1), k1 = rnd(1, z.k - 1), e = `${cfT(c1, L)} + ${k1} + ${cfT(z.c - c1, L)} + ${z.k - k1}`, f = fzF2(z, L, "+"); if(z.c < 3 || z.k < 3 || gcdT(c1, gcdT(k1, gcdT(z.c - c1, z.k - k1))) > 1) return null; return TYF(wgM(2, { k:"rc", c:z.c === 12 ? 8 : 12, k0:z.c === 12 ? 12 : 18, L:"x", l:"mild" }, { cat:"fz-rows", key:"coll", after:true, q:`Collect the like terms, then factorise: ${XE(e)}.`, sig:"K" + e, why:() => `It comes to ${XE(fzE2(z, L, "+"))}, and ${z.h} goes into both: ${XE(f)}.` }), { sol:f, at:{ [L]:10 }, no:[] });
}
/* one term that they both go into */
function fzLcm(level){
  const Z = pick([[4, 6], [6, 9], [8, 12], [4, 10], [6, 10], [9, 12], [6, 8], [10, 15]]), k = half(.6), [x, y] = pick(PRSL), A = Z[0] + x, B = k ? Z[1] + y : `${Z[1]}${x}^2`, l = Z[0] * Z[1] / gcdT(...Z), s = k ? `${l}${x}${y}` : `${l}${x}^2`; return TYQ(wgM(1, { k:"mk", F:Z[0] === 4 && Z[1] === 6 ? ["6a", "9b"] : ["4a", "6b"], p:Z[0] === 4 && Z[1] === 6 ? 3 : 2, l:"spicy" }, { cat:"fz-fac", key:"lcm", after:true, q:`What is the smallest term that ${XE(A, y)} and ${XE(B, y)} both go into?`, sig:"S" + A + B, why:() => `${l} is the smallest number that ${Z[0]} and ${Z[1]} both go into. ${EQX(`${A} × ${tmS(dvE(TT(s), TT(A)))}`, s, y)}, and ${EQX(`${B} × ${tmS(dvE(TT(s), TT(B)))}`, s, y)}.` }), { noAsk:true, sol:s, two:y, lt:x + y, at:null, no:[], also:a => isE(a, s) ? null : a.M.length === 1 && a.M[0] && a.M[0].q === 1 ? dvE(a.M[0], TT(A)) && dvE(a.M[0], TT(B)) ? { nudge:"They both go into that. Is there a smaller one?" } : `${XE(dvE(a.M[0], TT(A)) ? B : A, y)} doesn’t go into that.` : "It is one term, such as 12ab." });
}
/* make two terms with this highest common factor */
function fzMake(level){
  const [x, y] = pick(PRSL), n = rnd(2, 6), f = n + x; return MBQ({ cat:"fz-hcf", key:"make", q:`Write two different terms whose highest common factor is ${XE(f, y)}.`, sig:"D" + f, why:() => `One way: ${XE(2 * n + x, y)} and ${XE(3 * n + x + y, y)}. ${XE(f, y)} goes into both, and what is left, 2 and ${XE("3" + y, y)}, has nothing to share. There are others.` }, [boxX(x + y, { al:"The first term", sm:true }), boxX(x + y, { al:"The second term", sm:true })], `@0@ <span class="ansW">and</span> @1@`, V => {
    if(V.some(A => A.M.length !== 1 || !A.M[0] || A.M[0].q !== 1 || A.M[0].p < 1)) return { nudge:"Type one term in each box, with a whole number in front." }; const [a, b] = V.map(A => A.M[0]); if(tmS(a) === tmS(b)) return { nudge:"Use two different terms." }; const h = hcT([a, b]); if(tmS(h) !== tmS(TT(f))) return dvE(a, TT(f)) && dvE(b, TT(f)) ? `${XE(f, y)} goes into both, but so does ${XE(tmS(h), y)}.` : `${XE(f, y)} doesn’t go into ${XE(tmS(dvE(a, TT(f)) ? b : a), y)}.`; const m = V.map(longX).find(Boolean); return m ? { nudge:m } : true; }, { sol:[axText(2 * n + x), axText(3 * n + x + y)], solX:[2 * n + x, 3 * n + x + y], two:y });
}
/* the other side of a rectangle */
function fzSide(level){
  const L = pick(LTB), h = rnd(2, 6), [p, q] = until(() => [rnd(1, 5), rnd(1, 8)], z => gcdT(z[0], z[1]) === 1 && z[0] !== z[1]), k = half(.6), f = k ? h + L : String(h), i = `${cfT(p, L)} + ${q}`, e = EXB(`${f}(${i})`); return TYX({ cat:"fz-chk", key:"side", q:`A rectangle has an area of ${XE(e)} square centimetres. One side is ${XE(f)} cm. What is the other side, in centimetres?`, sig:"R" + e + f, why:() => `${XE(f)} times what makes ${XE(e)}? ${EQX(e, `${f}(${i})`)}, so the other side is ${XE(i)}.` }, { sol:i, at:{ [L]:10 }, no:[[EXB(`${f}(${i})`).replace(/\d+[a-z]$|\d+$/, m => String(q)).trim() === e ? "0" : `${cfT(p, L)} + ${h * q}`, `Divide both terms by ${XE(f)}.`]] });
}
/* the first line that isn’t the same */
function fzLine(level){
  const L = pick(LTB), h = pick([4, 6, 8]), d = 2, [p, q] = until(() => [rnd(1, 3), rnd(2, 5)], z => gcdT(z[0], z[1]) === 1 && z[0] !== z[1]), k = rnd(0, 2), e = `${h * p}${L}^2 + ${h * q}${L}`, E = k === 0 ? [e, `${d}(${h / d * p}${L}^2 + ${h * q}${L})`, `${d}${L}(${cfT(h / d * p, L)} + ${h * q})`] : k === 1 ? [e, `${h}(${cfT(p, L)}^2 + ${cfT(q, L)})`, `${h}${L}(${cfT(p, L)} + ${cfT(q, L)})`] : [e, `${h}(${cfT(p, L)}^2 + ${cfT(q, L)})`, `${h}${L}(${cfT(p, L)} + ${q})`], bad = [1, 2, 0][k], V = E.map(s => vA(s, { [L]:10 })), who = pick(PEOPLE), lines = `<div class="lnW">${E.map((s, i) => `<span class="lnN">${i + 1}</span><span>${i ? "= " : ""}${XE(s)}</span>`).join("")}</div>`;
  if(V.slice(1).some((v, i) => near(v, V[0]) !== !(bad && i + 1 >= bad))) return null; return MC({ cat:"fz-mis", key:"line", keep:true, right:bad ? bad - 1 : 2, opts:["Line 2", "Line 3", "They are all the same"], whys:[bad === 1 ? null : `Put 10 in: lines 1 and 2 are both ${VX(V[0])}.`, bad === 2 ? null : bad ? "Line 3 isn’t right, but line 2 isn’t either." : `Put 10 in: lines 1 and 3 are both ${VX(V[0])}.`, bad ? `Put 10 in: line 1 is ${VX(V[0])}, and line ${bad + 1} is ${VX(V[bad])}.` : null], q:`${who} factorises ${XE(e)}. Which is the first line that isn’t the same as line&nbsp;1?${lines}`, sig:"I" + E.join(), why:() => bad === 1 ? `The ${d} has to come out of ${XE(h * q + L)} as well. Line 2 should be ${XE(`${d}(${h / d * p}${L}^2 + ${h / d * q}${L})`)}.` : bad === 2 ? `When ${XE(L)} is taken out of ${XE(cfT(q, L))}, ${q} is left. Line 3 should be ${XE(`${h}${L}(${cfT(p, L)} + ${q})`)}.` : `Every line is worth the same. Put 10 in: they are all ${VX(V[0])}. Two steps are as good as one.` });
}
/* always, sometimes or never. n is a whole number */
const FASM = [["2", "4n + 6", "a", "It is 2(2n + 3), so it is always 2 groups of something."], ["5", "10n − 5", "a", "It is 5(2n − 1)."], ["n", "n^2 + 4n", "a", "It is n(n + 4)."], ["3", "3n + 9", "a", "It is 3(n + 3)."], ["4", "8n + 12", "a", "It is 4(2n + 3)."],
  ["5", "n + 10", "s", "Only when 5 goes into n."], ["2", "3n", "s", "Only when n is even."], ["n", "3n + 6", "s", "Only when n goes into 6: 1, 2, 3 and 6."], ["10", "5n + 5", "s", "It is 5(n + 1), so only when n + 1 is even."], ["3", "2n + 3", "s", "Only when 3 goes into n."],
  ["3", "3n + 1", "n", "There is always 1 left over."], ["4", "8n + 6", "n", "4 goes into 8n, but not into 6, so 2 is always left over."], ["2", "6n + 5", "n", "6n + 5 is always odd."], ["5", "10n + 3", "n", "There is always 3 left over."]];
function fzAsn(level){ const wt = s => s.split(" ").map(w => { const c = w.replace(/[.,:]$/, ""), e = w.slice(c.length); return /^\d*n(\^2)?$/.test(c) ? XE(c) + e : /^\d*n?\(/.test(c) ? w : w; }).join(" ").replace(/(\d*n?)\((\d*n|<[^)]*?) ([+−]) ([^)]*)\)/g, m => m), wy = s => s.replace(/\d*n?\([^)]*\)|\b\d*n(\^2)?( [+−] \d+)?(?![a-z])/g, m => XE(m)); void wt; return asnQ({ cat:"fz-asn", key:"asn", q:`${XE("n")} is a whole number. Is it always, sometimes or never true?` }, FASM.map(z => [`${/n/.test(z[0]) ? XE(z[0]) : z[0]} is a factor of ${XE(z[1])}`, z[2], wy(z[3])]), 4); }

/* ---------- somebody says something that isn’t right ---------- */
const FM = {
  rst(){ const z = until(() => fzN(2, 6, { p:4, q:6 }), q => q.p > 1 && q.q > 1 && q.h !== q.q), L = pick(LTB); return { q:`${EQX(fzE2(z, L, "+"), `${z.h}(${cfT(z.p, L)} + ${z.k})`)}.`, L:[[`The ${z.h} was taken out of ${XE(z.c + L)}, but not out of ${z.k}`], [`${z.h} doesn’t go into ${z.k}`, `It does, ${z.q} times.`], [`${z.c} ÷ ${z.h} isn’t ${z.p}`, "It is. That part is right."]], w:`Expand it: ${XE(EXB(`${z.h}(${cfT(z.p, L)} + ${z.k})`))}. It should be ${XE(fzF2(z, L, "+"))}.` }; },
  one(){ const L = pick(LTB), h = rnd(3, 7), p = rnd(2, 5); return { q:`${EQX(`${h * p}${L} + ${h}`, `${h}(${p}${L})`)}, because the ${h} at the end is gone.`, L:[[`${h} taken out of ${h} leaves 1, not 0`], [`${h} doesn’t go into ${h * p}`, `It does, ${p} times.`], [`Nothing can be taken out of ${XE(`${h * p}${L} + ${h}`)}`, `${h} goes into both terms.`]], w:`Expand it: ${XE(`${h}(${p}${L})`)} is only ${XE(h * p + L)}. It should be ${XE(`${h}(${p}${L} + 1)`)}.` }; },
  sub(){ const z = until(() => fzN(2, 5, { p:4, q:6 }), q => q.p > 1 && q.q > 1 && q.c - q.h !== q.p && q.k - q.h !== q.q), L = pick(LTB); return { q:`${EQX(fzE2(z, L, "+"), `${z.h}(${cfT(z.c - z.h, L)} + ${z.k - z.h})`)}.`, L:[[`${z.h} was taken away from each number. Taking out a factor means dividing by it`], [`${z.h} doesn’t go into both numbers`, `It does. ${z.h} × ${z.p} is ${z.c}, and ${z.h} × ${z.q} is ${z.k}.`], ["The plus sign should be a minus sign", "The sign is right. Look at the numbers."]], w:`Expand it: ${XE(EXB(`${z.h}(${cfT(z.c - z.h, L)} + ${z.k - z.h})`))}. It should be ${XE(fzF2(z, L, "+"))}.` }; },
  fin(){ const z = until(() => fzN(4, 9, { p:4, q:5 }), q => facN(q.h).length > 2), d = facN(z.h)[1], L = pick(LTB); return { q:`${EQX(fzE2(z, L, "+"), `${d}(${cfT(z.c / d, L)} + ${z.k / d})`)}. It expands to the right thing, so I have finished.`, ask:"What would you say?", L:[[`It is right, but ${z.h / d} still goes into both terms in the brackets`], ["It isn’t right", `It is. ${d} × ${z.c / d} is ${z.c}, and ${d} × ${z.k / d} is ${z.k}.`], ["Yes, it is finished", `Look inside the brackets. What goes into both ${z.c / d} and ${z.k / d}?`]], w:`Take out ${z.h} in one go, and it is ${XE(fzF2(z, L, "+"))}.` }; },
  let(){ const L = pick(LTB), a = rnd(3, 9); return { q:`${EQX(`${L}^2 + ${a}${L}`, `${L}(${L} + ${a}${L})`)}.`, L:[[`The ${XE(L)} was taken out of ${XE(L + "^2")}, but not out of ${XE(a + L)}`], [`${XE(L + "^2")} divided by ${XE(L)} isn’t ${XE(L)}`, "It is. That part is right."], ["You can’t take out a letter", "You can, if it is in every term."]], w:`It should be ${XE(`${L}(${L} + ${a})`)}. Try 10: ${nbH(`10 × ${10 + a} = ${10 * (10 + a)}`)}, and ${XE(`${L}^2 + ${a}${L}`)} is ${100 + 10 * a}.` }; },
  sgn(){ const z = until(() => fzN(2, 6, { p:5, q:6 }), q => q.p > 1 && q.q > 1), L = pick(LTB); return { q:`${EQX(fzE2(z, L, "−"), fzF2(z, L, "+"))}.`, L:[["The minus sign has been lost"], [`${z.h} doesn’t go into ${z.k}`, `It does, ${z.q} times.`], [`The ${z.q} should still be ${z.k}`, `${z.k} ÷ ${z.h} is ${z.q}. It is the sign that is wrong.`]], w:`Expand it: ${XE(fzE2(z, L, "+"))}. It should be ${XE(fzF2(z, L, "−"))}.` }; },
  prt(){ const z = until(twoT, q => q.y), { y, f, n, v } = z, w = z.s; return { q:`${XE(exZ(z), y)} can only have ${n} taken out, because the letters are different.`, L:[[`${XE(v, y)} is in both terms, so ${XE(f, y)} comes out`], [`Nothing can be taken out`, `${n} goes into both.`], [`${XE(y, y)} is in both terms`, `There is no ${XE(y, y)} in ${XE(z.b, y)}.`]], w:`${EQX(exZ(z), fcZ(z), y)}.` }; }
};
const fzMis = misQ("fz-mis", FM, { sweet:["rst", "sub", "one"], mild:["rst", "sub", "one", "fin"], medium:["let", "fin", "one", "sgn"], spicy:["let", "prt", "fin", "one"] });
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
     BRACKETS AND FACTORISING (tools/algebra-quiz/ws/bfs.js): the sections
     and their questions. Brackets (A to F): rows of a group, which one is
     the same, the area of a rectangle in two parts, expanding, expanding
     then collecting, and quick ways in your head. Factors (G, H): what a
     term is made of, and is it a factor? Factorising (I to L): equal rows,
     taking out a number, taking out a letter, and is it right, is it
     finished? Both ways (M, N). Then mistakes, making one, fluency (Q),
     and two pages to cut out (R, S). What a bracket expands to, and what
     an expression factorises to, are always worked out by the kit (EXB,
     FZ). A negative common factor is Stage 5.
     ===================================================================== */
  const TS = s => tmS(TT(s)), LTC = ["x", "n", "a", "k", "y", "m"], sg = v => v < 0 ? "−" : "+", ab = Math.abs, inT = (c, L, a) => `${cf1(c, L)} ${sg(a)} ${ab(a)}`, brT = (m, c, L, a) => `${m}(${inT(c, L, a)})`, HF = (n, w) => `<span class="nwf">${WD0(n)}${w}</span>`, STP = (...L) => `<div class="stp ind">${L.join("")}</div>`, dv = n => { const o = []; for(let d = 1; d <= n; d++) if(n % d === 0) o.push(d); return o; };
  /* c and k with a highest common factor of h, and nothing left to share */
  const hZ = (lo, hi, o) => until(() => { const h = rnd(lo, hi), p = rnd((o || {}).p0 || 1, (o || {}).p || 5), q = rnd(1, (o || {}).q || 9); return { h, p, q, c:h * p, k:h * q }; }, z => gcdT(z.p, z.q) === 1 && z.c <= 48 && z.k <= 60 && z.c !== z.k && (!(o || {}).m || dv(z.h).length >= o.m));
  /* ---------- pictures ---------- */
  /* rows of a group: c bars of the letter, then a ones · R = [[rows, c, a], …] */
  const rwA = (R, L) => { const bw = 46, u = 15, hh = 24, g = 8, X = (c, a) => c * bw + 10 + a * u, W = Math.max(...R.map(r => X(r[1], r[2]))) + 6; let y = 3, h = ""; R.forEach((r, k) => { for(let i = 0; i < r[0]; i++){ for(let j = 0; j < r[1]; j++) h += `<rect x="${3 + j * bw}" y="${y}" width="${bw}" height="${hh}" fill="#fff" stroke="${INKX}" stroke-width="1.7"/>${tA(3 + (j + .5) * bw, y + 18, L, { f:18 })}`; for(let j = 0; j < r[2]; j++) h += `<rect x="${3 + r[1] * bw + 10 + j * u}" y="${y}" width="${u}" height="${hh}" fill="${GRX}" stroke="${INKX}" stroke-width="1.2"/>`; y += hh + g; } if(k < R.length - 1) y += 8; }); return svgA(W, y, h, R.map(r => `${r[0]} rows, each with ${nm1(r[1], "bar")} of ${L} and ${r[2]} ones`).join(", then ")); };
  /* a rectangle in parts: h at its side, W along the top, V in the parts (for the key) */
  const arA = (s, W, V) => { const w = W.map(z => /[a-z]/.test(z) ? 92 : /^10$/.test(z) ? 118 : 74), l = 48, t = 30, hh = 76, T = l + w.reduce((a, b) => a + b, 0); let h = "", x = l; W.forEach((z, i) => { h += `<rect x="${x}" y="${t}" width="${w[i]}" height="${hh}" fill="#fff" stroke="${INKX}" stroke-width="2"/>` + tA(x + w[i] / 2, t - 8, itL(z), { f:20 }) + (V ? `<text x="${x + w[i] / 2}" y="${t + hh / 2 + 7}" font-size="20" text-anchor="middle" fill="${KOK}">${sqX(V[i])}</text>` : ""); x += w[i]; }); return svgA(T + 6, t + hh + 6, h + tA(l - 20, t + hh / 2 + 7, itL(s), { f:20 }), `A rectangle, ${s} by ${W.join(" plus ")}, in ${W.length} parts`); };
  const sqX = s => s.replace(/([a-z])\^2/g, '<tspan font-style="italic">$1</tspan><tspan font-size="13" dy="-8">2</tspan>').replace(/([a-z])(?![^<]*>)/g, (m, c, o, S) => /<[^>]*$/.test(S.slice(0, o)) ? m : `<tspan font-style="italic">${c}</tspan>`);
  /* terms as multiplications: [[label, tiles, which ones are ringed on the key], …] */
  const tlA = (R, sg0) => { const w = 32, hh = 32, g = 15, l = 12 + Math.max(...R.map(r => chW(r[0].replace("^2", ""), 21))) + 26, W = l + Math.max(...R.map(r => r[1].length)) * (w + g); let h = ""; R.forEach((r, i) => { const y = 4 + i * (hh + 14); h += `<text x="${l - 26}" y="${y + 23}" font-size="21" text-anchor="end" fill="${INKX}">${sqX(r[0])}</text>` + tA(l - 13, y + 23, "=", { f:20 }); r[1].forEach((s, j) => { const x = l + j * (w + g); h += (r[2] && r[2].includes(j) ? `<rect x="${x - 4}" y="${y - 3.4}" width="${w + 8}" height="${hh + 6.8}" rx="7" fill="none" stroke="${KOK}" stroke-width="3"/>` : "") + `<rect x="${x}" y="${y}" width="${w}" height="${hh}" rx="4" fill="#fff" stroke="${INKX}" stroke-width="1.7"/>${tA(x + w / 2, y + 23, s, { f:20 })}${j < r[1].length - 1 ? tA(x + w + g / 2, y + 22, "×", { f:16 }) : ""}`; }); }); return svgA(W, R.length * (hh + 14) + 2, h, R.map(r => `${r[0]} is ${r[1].join(" times ")}`).join(", and ")); };
  /* the tiles of a term, and the ones in f */
  const tlO = t => { const n = +(/^\d+/.exec(t) || [1])[0], l = t.replace(/^\d+/, "").replace(/([a-z])\^2/g, "$1$1"); return prmS(n).map(String).concat([...l]); }, inO = (t, f) => { const T = tlO(t), o = []; tlO(f).forEach(s => { const k = T.findIndex((x, i) => x === s && !o.includes(i)); if(k >= 0) o.push(k); }); return o; };

  /* ---------- A: rows of a group ---------- */
  function wGrpC(level, i, o, used){
    const li = li_(level);
    if(li < 2){ const { m, c, a, L } = uq(used, () => { const m = rnd(2, 4), c = li ? rnd(2, 3) : 1, a = until(() => rnd(1, li ? 5 : 6), z => z !== m); return { m, c, a, L:pick(LTC) }; }, z => "A" + z.m + z.c + z.a), F = () => picS(rwA([[m, c, a]], L), .172, HALFW), e = brT(m, c, L, a); return PRQ("rg" + e, { cc:"wsFigA", ask:`Each row is ${XE(inT(c, L, a))}.`, fig:F, figKey:F, steps:(l, key) => STP(HF("Rows:", key ? gK(m) : LNF("xs")), HF(`Groups of ${XE(L)} altogether:`, key ? gK(m * c) : LNF("xs"))) + STP(HF("Ones altogether:", key ? gK(m * a) : LNF("xs"))) + STP(`<span class="nwf">${WD0("So")}${XE(e)} <span>=</span> ${key ? GX(EXB(e)) : LNF("m")}</span>`), why:`Every row has ${XE(cf1(c, L))} and ${a} in it, and there are ${m} rows.` }); }
    if(li === 2){ const { m, a, L } = uq(used, () => { const m = rnd(3, 5), a = until(() => rnd(2, 5), z => z !== m); return { m, a, L:pick(LTC) }; }, z => "A" + z.m + z.a), e = brT(m, 1, L, a); return PRQ("dg" + e, { full:true, cc:"wsDrw", ask:`Draw ${XE(e)} as rows of bars. Then write it without brackets.`, steps:(l, key) => (key ? "" : DRB(34)) + ANS("Without brackets:", XE(EXB(e)), key) + (key ? "" : `<div class="ind wt0">Where are the ${m * a} ones in your picture?</div>` + wls(1)), why:`${m} rows, with ${XE(L)} and ${a} ones in each. There are ${a} ones in every row, so there are ${m * a} altogether.` }); }
    const { p, a, q, b, L } = uq(used, () => { const p = rnd(2, 3), q = 5 - p, a = rnd(1, 4), b = until(() => rnd(1, 4), z => z !== a); return { p, a, q, b, L:pick(LTC) }; }, z => "A" + z.p + z.a + z.b), e = `${brT(p, 1, L, a)} + ${brT(q, 1, L, b)}`; return PRQ("d2" + e, { full:true, cc:"wsDrw", ask:`Draw ${XE(e)} as rows of bars. Then write it as short as you can.`, steps:(l, key) => (key ? "" : DRB(42)) + ANS("As short as it can be:", XE(EXB(e)), key) + (key ? "" : `<div class="ind wt0">Your friend says it is ${XE(`5(${L} + ${a + b})`)}. What would you point to in your picture?</div>` + wls(2)), why:`There are 5 bars of ${XE(L)}, one in every row. ${p} rows have ${a} ones, and ${q} rows have ${b}. No row has ${a + b} ones in it.` });
  }
  /* ---------- B: which one is always the same? ---------- */
  const CLB = [[(m, a, L) => [`${m}(${L} + ${a})`, `${cf1(m, L)} + ${a}`], 0], [(m, a, L) => [`${m}(${L} + ${a})`, `${cf1(m, L)} + ${m * a}`], 1], [(m, a, L) => [`${m}(${L} − ${a})`, `${cf1(m, L)} − ${m * a}`], 1], [(m, a, L) => [`${m}(${L} − ${a})`, `${cf1(m, L)} − ${a}`], 0], [(m, a, L) => [`${m}(2${L} + ${a})`, `${2 * m}${L} + ${m * a}`], 1], [(m, a, L) => [`${m}(2${L} + ${a})`, `${2 * m}${L} + ${a}`], 0], [(m, a, L) => [`${L}(${L} + ${a})`, `${L}^2 + ${a}${L}`], 1], [(m, a, L) => [`${L}(${L} + ${a})`, `${L}^2 + ${a}`], 0], [(m, a, L) => [`${a} + ${m}(${L} + 1)`, `${a + m}(${L} + 1)`], 0], [(m, a, L) => [`${m}(${L} + ${a}) + ${L}`, `${m + 1}${L} + ${m * a}`], 1]];
  function wSameC(level, i, o, used){
    const li = li_(level);
    if(li < 2){ const { m, a, L, s } = uq(used, () => { const m = rnd(2, li ? 7 : 5), a = until(() => rnd(2, li ? 9 : 6), z => z !== m); return { m, a:li && half() ? -a : a, L:pick(LTC) }; }, z => "B" + z.m + z.a), e = brT(m, 1, L, a), W = li ? shuffle([`${m}${L} ${sg(a)} ${m * ab(a)}`, `${m}${L} ${sg(a)} ${ab(a)}`, `${L} ${sg(a)} ${m * ab(a)}`]) : shuffle([`${m}${L} + ${m * a}`, `${m}${L} + ${a}`]), V = a < 0 ? [ab(a), 10] : [2, 10]; return PRQ("sm" + e, { full:true, cc:"wsWide", ask:"Fill in the table.", steps:(l, key) => TA([""].concat([e].concat(W).map(z => XE(z))), V.map(v => [`When ${isX(L, v)}`].concat([e].concat(W).map(z => nX(vA(z, { [L]:v }))))), key, "sqT") + RING(`Which one is always the same as ${XE(e)}?`, W.map(z => XE(z)), W.indexOf(EXB(e)), key), why:`${m} groups of ${XE(inT(1, L, a))} have ${m} ${XE(L)}’s, and ${m} groups of ${ab(a)}${a < 0 ? " taken off" : ""}.` }); }
    if(li === 2){ const Z = uq(used, () => { const L = pick(LTC), S = setOf(() => { const k = rnd(0, 9), m = rnd(2, 6), a = until(() => rnd(2, 7), z => z !== m), c = CLB[k][0](m, a, L), A = vA(c[0], { [L]:10 }), B = vA(c[1], { [L]:10 }); return (A === B) === !!CLB[k][1] ? { c, A, B, ok:CLB[k][1], k } : null; }, 4, z => z.k); return S && S.some(z => z.ok) && S.some(z => !z.ok) ? { L, S } : null; }, z => "B" + JSON.stringify(z.S.map(y => y.c))), { L, S } = Z; return PRQ("tb" + JSON.stringify(S.map(z => z.c)), { full:true, cc:"wsWide", ask:`Choose your own number for ${XE(L)}, and test each one. Don’t choose 0 or 1.`, steps:(l, key) => TA(["Somebody says", "Your number", "Left side", "Right side", "Could it be right?"], S.map(z => [EQX(...z.c), { a:"10" }, nX(z.A), nX(z.B), { a:`<span class="wdK">${z.ok ? "Yes" : "No"}</span>` }]), key, "tsT"), why:"With 10 for the letter. One number that doesn’t work is enough to say no." }); }
    return rq(used, [paperA(brAsn)], level, "B", { full:true, n:0 });
  }
  /* ---------- C: the area in parts ---------- */
  function wAreaC(level, i, o, used){
    const li = li_(level);
    if(li === 0){ const [m, a] = uq(used, () => { const m = rnd(3, 9), a = until(() => rnd(2, 9), z => z !== m); return [m, a]; }, z => "C" + z); return PRQ("ar" + m + a, { cc:"wsFigA", ask:"Write the area in each part. Then add them.", fig:() => picS(arA(String(m), ["10", String(a)]), .172, HALFW), figKey:() => picS(arA(String(m), ["10", String(a)], [String(10 * m), String(m * a)]), .172, HALFW), steps:(L, key) => STP(`<span class="nwf">${nbH(`${m} × ${10 + a}`)} <span>=</span> ${key ? gK(10 * m) : LNF("xs")}<span>+</span>${key ? gK(m * a) : LNF("xs")}<span>=</span>${key ? gK(m * (10 + a)) : LNF("xs")}</span>`), why:`${10 + a} is ${10} and ${a}, so ${m} groups of it are ${m} groups of 10 and ${m} groups of ${a}.` }); }
    const Z = uq(used, () => { const [x, y] = pick(PRSL), L = pick(LTC), a = rnd(2, 9); if(li === 1){ const m = until(() => rnd(2, 7), z => z !== a), c = rnd(1, 3); return { s:String(m), W:[cf1(c, L), String(a)], y:"", V:{ [L]:10 } }; } if(li === 2) return half() ? { s:x, W:[y, String(a)], y, V:{ [x]:3, [y]:10 } } : { s:L, W:[half() ? L : `${rnd(2, 4)}${L}`, String(a)], y:"", V:{ [L]:3 } }; const k = rnd(2, 4); return { s:k + x, W:[x, y, String(a)], y, V:{ [x]:2, [y]:5 } }; }, z => "C" + z.s + z.W), { s, W, y, V } = Z, e = `${s}(${W.join(" + ")})`, P = W.map(w => TS(`${s} × ${w}`)); return PRQ("al" + e, { cc:"wsFigA" + (li === 3 ? " wsWf" : ""), full:li === 3, ask:`Write the area in each part. Then finish ${XE(e, y)}.`, fig:() => picS(arA(s, W), .172, li === 3 ? 74 : HALFW), figKey:() => picS(arA(s, W, P), .172, li === 3 ? 74 : HALFW), steps:(L, key) => STP(`<span class="nwf">${XE(e, y)} <span>=</span> ${key ? GX(EXB(e), y) : LNF("m")}</span>`) + (li > 1 ? STP(HF(`When ${listAnd(Object.keys(V).map(l => isX(l, V[l], y)))}, both sides are`, key ? gK(VX(vA(e, V))) : LNF("xs"))) : ""), why:li === 1 ? `Both parts are ${s} high.` : `Every part is ${XE(s, y)} high, so ${XE(s, y)} multiplies ${W.length === 2 ? "both of them" : "all three"}.` });
  }
  /* ---------- D: expand ---------- */
  function wExpC(level, i, o, used){
    const li = li_(level);
    if(li < 2){ const { m, c, a, L } = uq(used, () => { const m = rnd(2, li ? 8 : 6), a = until(() => rnd(2, 9), z => z !== m), c = li ? rnd(2, 5) : 1; return { m, c, a:half(li ? .5 : .3) ? -a : a, L:pick(LTC) }; }, z => "D" + z.m + z.c + z.a), e = brT(m, c, L, a); return PRQ("ex" + e, { ask:`Expand ${XE(e)}.`, steps:(l, key) => STP(HF(`${m} groups of ${XE(cf1(c, L))}:`, key ? GX(m * c + L) : LNF("s"))) + STP(HF(`${m} groups of ${ab(a)}${a < 0 ? ", taken off" : ""}:`, key ? gK(m * ab(a)) : LNF("s"))) + STP(`<span class="nwf">${WD0("So")}${XE(e)} <span>=</span> ${key ? GX(EXB(e)) : LNF("m")}</span>`), why:li ? "" : `When ${isX(L, 10)}, both are ${VX(vA(e, { [L]:10 }))}.` }); }
    const F = li === 2 ? [() => { const L = pick(LTC), m = rnd(3, 9), a = rnd(2, 9); return [brT(m, rnd(2, 5), L, half() ? -a : a), ""]; }, () => { const L = pick(LTC); return [`${L}(${L} ${half() ? "+" : "−"} ${rnd(2, 9)})`, ""]; }, () => { const [x, y] = pick(PRSL); return [`${x}(${y} + ${rnd(2, 9)})`, y]; }, () => { const [x, y] = pick(PRSL); return [`${rnd(2, 6)}(${cf1(rnd(1, 3), x)} + ${y} ${half() ? "+" : "−"} ${rnd(2, 6)})`, y]; }]
      : [() => { const L = pick(LTC); return [`−${rnd(2, 6)}(${L} + ${rnd(2, 9)})`, ""]; }, () => { const L = pick(LTC); return [`−${rnd(2, 6)}(${L} − ${rnd(2, 9)})`, ""]; }, () => { const L = pick(LTC), k = rnd(2, 5); return [`${k}${L}(${rnd(2, 4)}${L} ${half() ? "+" : "−"} ${rnd(2, 7)})`, ""]; }, () => { const [x, y] = pick(PRSL), k = rnd(2, 5); return [`${k}${x}(${cf1(rnd(1, 3), y)} + ${rnd(2, 7)})`, y]; }];
    const S = uq(used, () => { const Z = F.map(f => f()); return li === 2 ? shuffle(Z) : Z; }, z => "D" + z.map(y => y[0]).join()); return PRQ("em" + S.map(z => z[0]).join(), { full:true, cc:"wsLong", ask:"Expand each one.", steps:(l, key) => PA(S.map(z => [`${XE(z[0], z[1])} =`, XE(EXB(z[0]), z[1]), "m"]), key) + (li === 3 ? HOWM(key, 1, `How could you check ${XE(S[1][0])} with a number?`) : ""), why:li === 2 ? "Everything in the brackets is multiplied." : `Put 10 in: ${XE(S[1][0])} is ${VX(vA(S[1][0], { [AL.letA(S[1][0])[0]]:10 }))}, and so is ${XE(EXB(S[1][0]))}.` });
  }
  /* ---------- E: expand, then collect ---------- */
  function wColC(level, i, o, used){
    const li = li_(level);
    if(li < 2){ const { m, a, b, L } = uq(used, () => { const m = rnd(2, 6), a = until(() => rnd(2, 7), z => z !== m), b = li && half(.6) ? -rnd(1, m - 1) : rnd(2, 6); return { m, a, b, L:pick(LTC) }; }, z => "E" + z.m + z.a + z.b), e = `${brT(m, 1, L, a)} ${sg(b)} ${cf1(ab(b), L)}`; return PRQ("co" + e, { ask:`Write ${XE(e)} as short as you can.`, steps:(l, key) => STP(HF("Expand the brackets:", key ? GX(EXR(e)) : LNF("m"))) + STP(HF(`Groups of ${XE(L)} altogether:`, key ? gK(m + b) : LNF("xs"))) + STP(HF("So it is", key ? GX(EXB(e)) : LNF("m"))), why:`The ${m * a} is on its own.` }); }
    const F = li === 2 ? [() => { const L = pick(LTC); return `${rnd(3, 9)} + ${brT(rnd(2, 5), 1, L, rnd(2, 6))}`; }, () => { const L = pick(LTC), m = rnd(3, 7); return `${brT(m, 1, L, rnd(2, 6))} − ${cf1(rnd(1, m - 1), L)}`; }, () => { const L = pick(LTC); return `${brT(rnd(2, 5), rnd(1, 3), L, rnd(2, 6))} + ${rnd(2, 6)}${L} + ${rnd(2, 9)}`; }, () => { const L = pick(LTC); return `${L}(${L} + ${rnd(2, 6)}) + ${rnd(2, 5)}${L}`; }] : [() => { const L = pick(LTC); return `${brT(rnd(2, 5), 1, L, rnd(2, 6))} + ${brT(rnd(2, 5), 1, L, rnd(1, 6))}`; }, () => { const L = pick(LTC), m = rnd(4, 6), a = rnd(3, 6), n = rnd(2, 3), b = rnd(1, 3); return `${brT(m, 1, L, a)} + ${brT(n, 1, L, -b)}`; }, () => { const L = pick(LTC), k = rnd(2, 4); return `${k}${L}(${L} + ${rnd(2, 5)}) + ${rnd(2, 6)}${L}`; }];
    const S = uq(used, () => { const Z = F.map(f => f()); return Z.every(e => !/^−|\b0/.test(EXB(e))) ? Z : null; }, z => "E" + z.join()); return PRQ("cm" + S.join(), { full:true, cc:"wsLong", ask:"Expand the brackets, and collect the like terms.", steps:(l, key) => PA(S.map(e => [`${XE(e)} =`, XE(EXB(e)), "m"]), key, li === 3) + (li === 2 ? HOWM(key, 1, `Why isn’t the first one ${XE(`${+S[0].split(" ")[0] + +/\+ (\d+)\(/.exec(S[0])[1]}(${/\((.*)\)/.exec(S[0])[1]})`)}?`) : ""), why:li === 2 ? `The ${/\+ (\d+)\(/.exec(S[0])[1]} belongs to the brackets. The ${S[0].split(" ")[0]} isn’t a number of groups, so it is added at the end.` : "Expand each pair of brackets first. Then put the like terms together." });
  }
  /* ---------- F: quick in your head ---------- */
  function wHeadC(level, i, o, used){
    const li = li_(level);
    if(li < 2){ const { m, a, N } = uq(used, () => { const m = rnd(3, 9), a = rnd(1, li ? 4 : 6), N = li ? 100 : pick([20, 30, 50, 100]); return { m, a:li ? -a : a, N }; }, z => "F" + z.m + z.a + z.N), n = N + a; return PRQ("hd" + m + "x" + n, { ask:`Work out ${nbH(`${m} × ${n}`)} in your head.`, steps:(l, key) => STP(`<span class="nwf">${WD0(`${n} is`)}${nbH(`${N} ${sg(a)}`)} ${key ? gK(ab(a)) : LNF("xs")}</span>`) + STP(`<span class="nwf">${WD0("So it is")}${nbH(`${m} × ${N} ${sg(a)} ${m} ×`)} ${key ? gK(ab(a)) : LNF("xs")}</span>`) + STP(`<span class="nwf"><span>=</span> ${key ? gK(m * N) : LNF("s")}<span>${sg(a)}</span>${key ? gK(m * ab(a)) : LNF("xs")}<span>=</span>${key ? gK(m * n) : LNF("s")}</span>`), why:"" }); }
    if(li === 2){ const S = uq(used, () => { const m = rnd(4, 9), k = rnd(1, 4), p = until(() => rnd(12, 88), z => z % 10), v = until(() => rnd(6, 9), z => z !== m), n = rnd(3, 8), q = rnd(1, 5), w = until(() => rnd(13, 49), z => z % 10); return shuffle([[`${m} × ${100 - k}`, m * (100 - k)], [`${p} × ${v} + ${100 - p} × ${v}`, 100 * v], [`${n} × ${100 + q}`, n * (100 + q)], [`${10 + n} × ${w} − ${n} × ${w}`, 10 * w]]); }, z => "F" + z.map(y => y[0]).join()); return PRQ("hm" + S.map(z => z[0]).join(), { full:true, cc:"wsLong", ask:"Work each one out in your head. Look for a quick way.", steps:(l, key) => PA(S.map(z => [`${nwE(z[0])} =`, VX(z[1]), "m"]), key) + HOWM(key, 1, "Choose one. What did you do?"), why:"Some are easier in two parts, such as 100 groups with 2 groups taken off. Some are easier as one group, because the same number is in both parts." }); }
    return rq(used, [paperA(brQk), paperA(brAt), paperA(fzCalc)], level, "F", {});
  }

  /* ---------- G: what is it made of? ---------- */
  function wMadeC(level, i, o, used){
    const li = li_(level);
    if(li < 2){ const Z = uq(used, () => { const [x, y] = pick(PRSL), L = pick(LTC), n = pick([12, 18, 20, 28, 30, 8, 24]), D = dv(n).filter(d => d > 1 && d < n), d = pick(D); return li ? pick([{ t:`${n}${x}${y}`, f:d + x, g:n / d + y, y }, { t:`${n}${x}${y}`, f:`${d}${x}${y}`, g:String(n / d), y }, { t:`${n}${L}^2`, f:d + L, g:n / d + L, y:"" }]) : half() || prmS(d).length < 2 ? { t:n + L, f:d + L, g:String(n / d), y:"" } : { t:n + L, f:String(d), g:n / d + L, y:"" }; }, z => "G" + z.t.replace(/[a-z]/g, "") + z.f.replace(/[a-z]/g, "L")), { t, f, g, y } = Z, F = on => () => picS(tlA([[t, tlO(t), on ? inO(t, f) : null]]), .172, HALFW); return PRQ("md" + t + f, { cc:"wsFigA", ask:`This is what ${XE(t, y)} is made of. Put a ring round tiles that make ${XE(f, y)}.`, fig:F(false), figKey:F(true), steps:(l, key) => STP(HF("What is left:", key ? GX(g, y) : LNF("s"))) + STP(`<span class="nwf">${WD0("So")}${XE(f, y)} <span>×</span> ${key ? GX(g, y) : LNF("s")} <span>=</span> ${XE(t, y)}</span>`), why:`${XE(f, y)} goes into ${XE(t, y)} exactly, so it is a factor of it.` }); }
    if(li === 2){ const Z = uq(used, () => { const [x, y] = pick(PRSL), n = pick([12, 18, 20, 24, 30]), D = dv(n).filter(d => d > 1 && d < n); return { x, y, n, d:pick(D), e:pick(D) }; }, z => "G" + z.n + z.x + z.d + z.e), { x, y, n, d, e } = Z, t = `${n}${x}${y}`, S = [[`${d}${x} × @ = ${t}`, n / d + y, y], [`@ × ${e}${y} = ${t}`, n / e + x, y], [`${n} × @ = ${t}`, x + y, y], [`${x}${y} × @ = ${t}`, String(n), y]]; return PRQ("mg" + t + d + e, { full:true, cc:"wsLong", ask:`Write what is missing. Every one of them makes ${XE(t, y)}.`, steps:(l, key) => GPS(S, key) + HOWM(key, 1, `Is ${XE(`${x}^2`)} a factor of ${XE(t, y)}? How do you know?`), why:`No. ${XE(`${x}^2`)} needs two ${XE(x)}’s, and there is only one in ${XE(t, y)}.` }); }
    return rq(used, [paperA(fzLcm), paperA(fzMake)], level, "G", { n:1 });
  }
  /* ---------- H: is it a factor? ---------- */
  function wFacC(level, i, o, used){
    const li = li_(level); if(li === 3) return rq(used, [paperA(fzAsn)], level, "H", { full:true, n:0 });
    const Z = uq(used, () => { const [x, y] = pick(PRSL), L = pick(LTC), n = pick(li ? [12, 18, 20, 24, 30, 36] : [12, 18, 20, 30, 8]), D = dv(n).filter(d => d > 1 && d < n), N = [4, 5, 7, 8, 9, 10, 15, 16].filter(d => n % d && d < 2 * n); const T = li === 0 ? n + L : li === 1 || half() ? `${n}${x}${y}` : `${n}${L}^2`, tw = /\^/.test(T) ? L : "", d1 = pick(D), d2 = pick(D.filter(d => d !== d1)), [b, b2] = shuffle(N), Y = li === 0 ? [String(d1), d2 + L, L] : tw ? [d1 + L, `${d2}${L}^2`, `${L}^2`] : [d1 + x, `${d2}${x}${y}`, x + y], W = li === 0 ? [b + L, `${L}^2`] : tw ? [b + L, `${b2}${L}^2`] : [b + x, `${pick(D)}${y}^2`]; return { T, y:/\^/.test(T) || li === 0 ? "" : y, R:shuffle(shuffle(Y).slice(0, li ? 3 : 2).concat(W)) }; }, z => "H" + z.T.replace(/[a-z]/g, "") + z.R.map(r => r.replace(/[a-z]/g, "L")).sort().join()), { T, y, R } = Z, g = f => dvE(TT(T), TT(f));
    return PRQ("fa" + T + R.join(), { full:true, cc:"wsWide", ask:`Is it a factor of ${XE(T, y)}? If it is, write what it is multiplied by.`, steps:(l, key) => TA([" "].concat(R.map(f => XE(f, y))), [["A factor?"].concat(R.map(f => ({ a:`<span class="wdK">${g(f) ? "Yes" : "No"}</span>` }))), ["What is left"].concat(R.map(f => ({ a:g(f) ? XE(tmS(g(f)), y) : "–" })))], key, "faT") + (li ? HOWM(key, 1, `Choose one that isn’t a factor. How do you know?`) : ""), why:li ? [...new Set(R.filter(f => !g(f)).map(f => { const v = Object.keys(TT(f).v).find(k => TT(f).v[k] > (TT(T).v[k] || 0)); return v ? `${XE(f, y)} needs two ${XE(v, y)}’s, and there is only one.` : `${TT(f).p} doesn’t go into ${TT(T).p}.`; }))].join(" ") : "A factor goes in exactly, with nothing left over." });
  }

  /* ---------- I: equal rows ---------- */
  function wRowsC(level, i, o, used){
    const li = li_(level);
    if(li < 2){ const { h, c, k, L, R } = uq(used, () => { const z = hZ(li ? 4 : 2, li ? 8 : 5, { p:4, q:5, m:li ? 3 : 2 }), D = dv(z.h).filter(d => d > 1), N = [2, 3, 4, 5].filter(d => z.h % d); return Object.assign(z, { L:pick(LTC), R:D.slice(0, 3).concat(shuffle(N).slice(0, li ? 1 : 2)).sort((a, b) => a - b).slice(0, 4) }); }, z => "I" + z.c + "," + z.k); if(!R.includes(h)) R[R.length - 1] = h; const e = `${cf1(c, L)} + ${k}`; return PRQ("rw" + e + R, { full:true, cc:"wsWide", ask:`Deal ${XE(e)} into equal rows, with nothing left over.`, steps:(l, key) => TA(["Rows", "Can you do it?", "In each row", "Written with brackets"], R.map(r => { const ok = c % r === 0 && k % r === 0; return [String(r), { a:`<span class="wdK">${ok ? "Yes" : "No"}</span>` }, ok ? aX(`${cf1(c / r, L)} + ${k / r}`) : { a:"–" }, ok ? aX(`${r}(${cf1(c / r, L)} + ${k / r})`) : { a:"–" }]; }), key, "rwT") + (li ? STP(HF("The most rows you can make:", key ? gK(h) : LNF("xs"))) : ""), why:li ? `${h} is the highest number that goes into both ${c} and ${k}.` : "The number of rows has to go into both numbers." }); }
    if(li === 2){ const { h, c, k, L } = uq(used, () => { const z = hZ(6, 12, { p:4, q:5, m:4 }); return z && Object.assign(z, { L:pick(LTC) }); }, z => "I" + z.c + "," + z.k), e = `${cf1(c, L)} + ${k}`, W = dv(h).filter(d => d > 1).map(d => `${d}(${cf1(c / d, L)} + ${k / d})`); return PRQ("ra" + e, { full:true, ask:`Write ${XE(e)} with brackets in every way you can, using whole numbers. Then put a ring round the one that is finished.`, steps:(l, key) => key ? "" : wls(3), why:`${W.map(z => XE(z)).join(", ")}. The last one is finished: ${h} is the highest number that goes into both.` }); }
    const [h, L] = uq(used, () => [pick([4, 6, 8, 9, 10, 12, 15]), pick(LTC)], z => "I" + z[0]), D = dv(h).filter(d => d > 1); return PRQ("rm" + h, { full:true, ask:`Write an expression with two terms that can be dealt into ${D.length > 1 ? listAnd(D.map(String)).replace(" and ", " or ") : D[0]} equal rows, but no other number of rows (except 1). How do you know that no other number works?`, steps:(l, key) => ANS("Expression:", `one way: ${XE(`${h}${L} + ${2 * h}`)}`, key) + (key ? "" : wls(2)), why:`The highest common factor has to be ${h}. Any number of rows that works has to go into it.` });
  }
  /* ---------- J: take out a number ---------- */
  function wOutC(level, i, o, used){
    const li = li_(level);
    if(li < 2){ const z = uq(used, () => { const z = hZ(li ? 3 : 2, li ? 9 : 6, { p:li ? 5 : 4, q:7 }); return z && z.p !== 1 | li ? Object.assign(z, { L:pick(LTC), s:li && half() ? "−" : "+" }) : null; }, z => "J" + z.c + "," + z.k), { h, p, q, c, k, L, s } = z, e = `${cf1(c, L)} ${s} ${k}`; return PRQ("nf" + e, { ask:li ? `Factorise ${XE(e)}.` : `Write ${XE(e)} as ${h} equal groups.`, steps:(l, key) => li ? STP(HF("The most that goes into both:", key ? gK(h) : LNF("xs"))) + STP(`<span class="nwf">${WD0("So")}${XE(e)} <span>=</span> ${key ? GX(FZ(e)) : LNF("m")}</span>`) + STP(HF("Expand it to check:", key ? GX(e) : LNF("m"))) : STP(`<span class="nwf">${XE(cf1(c, L))} <span>=</span> <span>${h} ×</span> ${key ? GX(cf1(p, L)) : LNF("xs")}</span><span class="nwf"><span>${k} =</span> <span>${h} ×</span> ${key ? gK(q) : LNF("xs")}</span>`) + STP(`<span class="nwf">${WD0("So")}${XE(e)} <span>= ${h}(</span>${key ? GX(cf1(p, L)) : LNF("xs")}<span>+</span>${key ? gK(q) : LNF("xs")}<span>)</span></span>`), why:li ? "" : `Expand it to check: ${XE(EXB(FZ(e)))}.` }); }
    const e1 = z => `${cf1(z.c, z.L)} ${z.s} ${z.k}`, one = () => { const h = rnd(3, 9), L = pick(LTC); return `${h * rnd(2, 5)}${L} ${pick(["+", "−"])} ${h}`; }, gen = (lo, hi) => { const z = hZ(lo, hi, { p:6, q:9 }); return `${cf1(z.c, pick(LTC))} ${pick(["+", "−"])} ${z.k}`; };
    const F = li === 2 ? [() => gen(2, 5), () => gen(6, 9), one, () => { const h = rnd(3, 9); return `${h * rnd(2, 6)} ${pick(["+", "−"])} ${h * 1}${pick(LTC)}`; }] : [() => { const [x, y] = pick(PRSL), h = rnd(2, 6), [p, q, r] = until(() => [rnd(1, 5), rnd(1, 5), rnd(1, 5)], z => gcdT(gcdT(...z.slice(0, 2)), z[2]) === 1 && new Set(z).size > 1); return `${cf1(h * p, x)} ${pick(["+", "−"])} ${cf1(h * q, y)} + ${h * r}`; }, () => { const L = pick(LTC), z = hZ(3, 8, { p0:2, p:4, q:5 }), a = rnd(1, z.c - 1), b = rnd(1, z.k - 1); return `${cf1(a, L)} + ${b} + ${cf1(z.c - a, L)} + ${z.k - b}`; }, () => { const L = pick(LTC), h = pick([12, 15, 16, 18]), [p, q] = until(() => [rnd(2, 5), rnd(2, 5)], z => gcdT(...z) === 1 && z[0] !== z[1]); return `${h * p}${L} ${pick(["+", "−"])} ${h * q}`; }];
    const S = uq(used, () => { const Z = F.map(f => f()); return Z.every(e => /\(/.test(FZ(EXB(e)))) ? (li === 2 ? shuffle(Z) : Z) : null; }, z => "J" + z.join()), tw = e => AL.letA(e)[1] || ""; return PRQ("nm" + S.join(), { full:true, cc:"wsLong", ask:li === 2 ? "Factorise each one. Make sure that nothing is left to take out." : "Factorise each one. Look carefully first: one of them has like terms.", steps:(l, key) => PA(S.map(e => [`${XE(e, tw(e))} =`, XE(FZ(EXB(e)), tw(e)), "m"]), key, li === 3), why:li === 2 ? "When the whole term comes out, 1 is left." : `The second one comes to ${XE(EXB(S[1]))} first.` });
  }
  /* ---------- K: take out a letter ---------- */
  const twoL = L => { const [x, y] = pick(PRSL), l = L || pick(LTC), k = half(), h = rnd(2, 5), [p, q] = until(() => [rnd(1, 4), rnd(1, 5)], z => gcdT(z[0], z[1]) === 1 && z[0] !== z[1]), s = half(.3) ? "−" : "+"; return k ? { A:`${h * p}${x}${y}`, B:`${h * q}${x}`, f:h + x, y, s } : { A:`${h * p}${l}^2`, B:`${h * q}${l}`, f:h + l, y:"", s }; };
  function wLetC(level, i, o, used){
    const li = li_(level);
    if(li === 0){ const { p, q, v, L, a } = uq(used, () => { const p = rnd(6, 8), v = until(() => rnd(5, 9), z => z !== p), a = rnd(2, 9); return { p, q:10 - p, v, L:pick(LTC), a }; }, z => "K" + z.a + z.v); return PRQ("ln" + p + v + a + L, { ask:"What is in both parts? Write it once, in front.", steps:(l, key) => STP(`<span class="nwf">${nbH(`${v} × ${p} + ${v} × ${q}`)} <span>=</span> ${key ? gK(v) : LNF("xs")}<span>×</span>${key ? gK(10) : LNF("xs")}<span>=</span>${key ? gK(10 * v) : LNF("xs")}</span>`) + STP(`<span class="nwf">${XE(`${L} × ${L} + ${L} × ${a}`)} <span>=</span> ${key ? GX(L) : LNF("xs")}<span>(</span>${key ? GX(L) : LNF("xs")}<span>+</span>${key ? gK(a) : LNF("xs")}<span>)</span></span>`) + STP(`<span class="nwf">${WD0("So")}${XE(`${L}^2 + ${a}${L}`)} <span>=</span> ${key ? GX(`${L}(${L} + ${a})`) : LNF("m")}</span>`), why:`${XE(L)} is in both parts, whatever number it is.` }); }
    if(li === 1){ const Z = uq(used, () => { const z = twoL(); return tlO(z.A).length < 6 && tlO(z.B).length < 6 ? z : null; }, z => "K" + z.A.replace(/[a-z]/g, "L") + z.B.replace(/[a-z]/g, "L")), { A, B, f, y, s } = Z, e = `${A} ${s} ${B}`, F = on => () => picS(tlA([[A, tlO(A), on ? inO(A, f) : null], [B, tlO(B), on ? inO(B, f) : null]]), .172, HALFW); return PRQ("lt" + e, { cc:"wsFigA", ask:"Put a ring round every tile that is in both of them.", fig:F(false), figKey:F(true), steps:(l, key) => STP(HF("In both of them:", key ? GX(f, y) : LNF("s"))) + STP(`<span class="nwf">${WD0("So")}${XE(e, y)} <span>=</span> ${key ? GX(FZ(e), y) : LNF("m")}</span>`), why:`The tiles without a ring are what is left in the brackets.` }); }
    const F = li === 2 ? [() => { const L = pick(LTC); return `${L}^2 ${pick(["+", "−"])} ${rnd(2, 9)}${L}`; }, () => { const z = until(() => twoL(), q => q.y); return `${z.A} ${z.s} ${z.B}`; }, () => { const z = until(() => twoL(), q => !q.y); return `${z.A} ${z.s} ${z.B}`; }, () => { const L = pick(LTC), h = rnd(2, 6); return `${h * rnd(2, 5)}${L}^2 ${pick(["+", "−"])} ${h}${L}`; }] : [() => { const [x, y] = pick(PRSL), h = rnd(2, 5), [p, q, r] = until(() => [rnd(1, 4), rnd(1, 5), rnd(1, 4)], z => gcdT(gcdT(z[0], z[1]), z[2]) === 1 && new Set(z).size > 1); return `${h * p}${x}${y} + ${h * q}${x} + ${h * r}${x}^2`; }, () => { const L = pick(LTC), h = rnd(2, 4), p = rnd(2, 4), q = rnd(2, 5), a = rnd(1, h * p - 1), b = rnd(1, h * q - 1); return gcdT(p, q) > 1 ? null : `${cf1(a, L)}^2 + ${cf1(b, L)} + ${cf1(h * p - a, L)}^2 + ${cf1(h * q - b, L)}`; }, () => { const [x, y] = pick(PRSL), h = rnd(2, 5), p = rnd(2, 5); return `${h * p}${x}^2${y} ${pick(["+", "−"])} ${h}${x}`; }];
    const S = uq(used, () => { const Z = F.map(f => f()); return Z.every(e => e && /\(/.test(FZ(EXB(e))) && doneF(FZ(EXB(e)))) ? Z : null; }, z => "K" + z.join()), tw = e => AL.letA(e)[1] || ""; return PRQ("lm" + S.join(), { full:true, cc:"wsLong", ask:li === 2 ? "Factorise each one. Look for a number and a letter." : "Factorise each one. Make sure that nothing is left to take out.", steps:(l, key) => PA(S.map(e => [`${XE(e, tw(e))} =`, XE(FZ(EXB(e)), tw(e)), "m"]), key, li === 3) + HOWM(key, 1, `Test one of them with a number. What do you find?`), why:`Both sides are worth the same. When ${isX(AL.letA(S[li === 2 ? 0 : 1])[0], 10)}, ${XE(S[li === 2 ? 0 : 1])} is ${VX(vA(S[li === 2 ? 0 : 1], { [AL.letA(S[li === 2 ? 0 : 1])[0]]:10 }))}, and so is ${XE(FZ(EXB(S[li === 2 ? 0 : 1])))}.` });
  }
  /* ---------- L: is it right? is it finished? ---------- */
  function finZ(li, k){
    const L = pick(LTC); if(li < 2){ const z = hZ(4, 9, { p:4, q:5, m:3 }), d = pick(dv(z.h).filter(q => q > 1 && q < z.h)), e = `${cf1(z.c, L)} + ${z.k}`; return { e, g:k === "f" ? FZ(e) : k === "r" ? `${d}(${cf1(z.c / d, L)} + ${z.k / d})` : pick([`${z.h}(${cf1(z.p, L)} + ${z.k})`, `${z.h}(${cf1(z.p, L)} + ${z.q + 1})`, `${d}(${cf1(z.p, L)} + ${z.q})`]) }; }
    const z = until(() => twoL(), q => q.s === "+"), e = `${z.A} + ${z.B}`, n = +/^\d+/.exec(z.f)[0], l = z.f.replace(/\d/g, ""), F = FZ(e), inn = /\((.*)\)/.exec(F)[1]; return { e, y:z.y, g:k === "f" ? F : k === "r" ? pick([`${n}(${EXB(`${l}(${inn})`)})`, `${l}(${EXB(`${n}(${inn})`)})`]) : `${z.f}(${inn.split(" + ")[0]} + ${z.y && half() ? z.B : /^\d+/.exec(z.B)[0]})` };
  }
  function wFinC(level, i, o, used){
    const li = li_(level), S = uq(used, () => { const K = li === 0 ? shuffle(["f", "n", pick(["f", "n"])]) : shuffle(["f", "r", "n", pick(["r", "f"])]).slice(0, li === 3 ? 4 : 4), Z = K.map(k => { const z = finZ(li, k); return Object.assign(z, { k, y:z.y || "", x:EXB(z.g) }); }); return Z.every(z => (z.x === EXB(FZ(z.e))) === (z.k !== "n") && (z.k !== "f" || doneF(z.g)) && (z.k !== "r" || !doneF(z.g))) && new Set(Z.map(z => z.e)).size === Z.length ? Z : null; }, z => "L" + z.map(y => y.g).join()), wd = t => ({ a:`<span class="wdK">${t}</span>` });
    return PRQ("fi" + S.map(z => z.g).join(), { full:true, cc:"wsWide", ask:li === 0 ? "Expand each one to check it." : li === 3 ? "Check each one. If it isn’t finished, or isn’t right, write what it should be." : "Expand each one to check it. Then look inside the brackets.", steps:(l, key) => TA(["Somebody writes", "Expand it", "Right?"].concat(li ? ["Finished?"] : [], li === 3 ? ["It should be"] : []), S.map(z => [EQX(EXB(FZ(z.e)), z.g, z.y), aX(z.x, z.y), wd(z.k === "n" ? "No" : "Yes")].concat(li ? [wd(z.k === "f" ? "Yes" : z.k === "r" ? "No" : "–")] : [], li === 3 ? [z.k === "f" ? { a:"–" } : aX(FZ(z.e), z.y)] : [])), key, li === 3 ? "fiT f5" : li ? "fiT" : "fiT f3"), why:li ? "Right means that it expands to the start. Finished means that nothing more goes into every term in the brackets." : "It has to expand to the expression on the left." });
  }

  /* ---------- M: both ways ---------- */
  function wBothC(level, i, o, used){
    const li = li_(level), sg1 = () => pick(["+", "−"]);
    if(li < 3){ const f = k => { if(li < 2){ const L = pick(LTC), h = rnd(2, li ? 9 : 6), p = li ? rnd(2, 5) : 1, q = until(() => rnd(li ? 1 : 2, 9), z => gcdT(z, p) === 1 && z !== h && z !== p), s = li ? sg1() : "+"; return { b:`${h}(${cf1(p, L)} ${s} ${q})`, y:"" }; } const z = twoL(); return { b:FZ(`${z.A} ${z.s} ${z.B}`), y:z.y }; }, S = uq(used, () => setOf(k => { const z = f(k); return Object.assign(z, { e:EXB(z.b) }); }, 4, z => z.e), z => "M" + z.map(y => y.b).join()); return PRQ("bw" + S.map(z => z.b).join(), { full:true, cc:"wsWide", ask:"Fill in the table. Each row is one expression, written in two ways.", steps:(l, key) => TA(["Factorised", "Expanded"], S.map((z, j) => j % 2 ? [aX(z.b, z.y), XE(z.e, z.y)] : [XE(z.b, z.y), aX(z.e, z.y)]), key, "bwT") + (li ? HOWM(key, 1, "Which way round is easier for you? How do you check the other way?") : ""), why:li ? "Factorising undoes expanding, so expand your answer to check it." : "One way undoes the other." }); }
    const F = [() => { const h = rnd(3, 8), p = rnd(2, 5), q = until(() => rnd(2, 7), z => gcdT(z, p) === 1), L = pick(LTC); return [`${h}(@ + ${q}) = ${h * p}${L} + ${h * q}`, p + L, ""]; }, () => { const h = rnd(3, 8), q = rnd(2, 9), L = pick(LTC); return [`${h}(${L} − @) = ${h}${L} − ${h * q}`, String(q), ""]; }, () => { const h = rnd(2, 5), L = pick(LTC), [p, q] = until(() => [rnd(2, 5), rnd(1, 5)], z => gcdT(...z) === 1); return [`@(${p}${L} + ${q}) = ${h * p}${L}^2 + ${h * q}${L}`, h + L, ""]; }, () => { const h = rnd(2, 5), [x, y] = pick(PRSL), p = rnd(2, 4), q = until(() => rnd(2, 7), z => gcdT(z, p) === 1); return [`${h * p}${x}${y} + @ = ${h}${x}(${p}${y} + ${q})`, h * q + x, y]; }];
    const S = uq(used, () => F.map(f => f()), z => "M" + z.map(y => y[0]).join()); return PRQ("bg" + S.map(z => z[0]).join(), { full:true, cc:"wsLong", ask:"Write what is missing.", steps:(l, key) => GPS(S, key), why:"Expand it with your answer in, and check that both sides are the same." });
  }
  /* ---------- N: one law ---------- */
  function wLawC(level, i, o, used){
    const li = li_(level), nn = () => { const p = rnd(6, 8), v = until(() => rnd(3, 9), z => z !== p && z !== 10 - p); return [`${p} × ${v} + ${10 - p} × ${v}`, `10 × ${v}`]; }, n2 = () => { const m = rnd(3, 9), a = until(() => rnd(2, 6), z => z !== m); return [`${m} × 10 + ${m} × ${a}`, `${m} × ${10 + a}`]; }, l1 = () => { const L = pick(LTC), a = rnd(3, 9), b = until(() => rnd(2, 8), z => gcdT(z, a) === 1), s = a > b && half(.4) ? "−" : "+"; return [`${a}${L} ${s} ${b}${L}`, cf1(s === "+" ? a + b : a - b, L)]; }, l2 = () => { const L = pick(LTC), m = rnd(2, 8), a = until(() => rnd(2, 9), z => z !== m); return [`${m} × ${L} + ${m} × ${a}`, `${m}(${L} + ${a})`]; }, l3 = () => { const L = pick(LTC), a = rnd(2, 9); return [`${L} × ${L} + ${L} × ${a}`, `${L}(${L} + ${a})`]; }, l4 = () => { const z = until(() => twoL(), q => q.s === "+"), F = FZ(`${z.A} + ${z.B}`); return [`${z.A} + ${z.B}`, F, z.y]; }, l5 = () => { const L = pick(LTC), a = rnd(2, 6), b = until(() => rnd(2, 7), z => gcdT(z, a) === 1); return [`${a}${L}^2 + ${b}${L}^2`, `${a + b}${L}^2`]; };
    const S = uq(used, () => [[nn, n2, l1, l2], [nn, l1, l2, l3], [l1, l2, l3, l4], [l5, l2, l3, l4]][li].map(f => f()), z => "N" + z.map(y => y[0]).join()), g = li ? [1, 0, 1, 0] : [0, 0, 0, 1]; return PRQ("lw" + S.map(z => z[0]).join(), { full:true, cc:"wsWide", ask:"Fill in the table. Something is in both parts, so it can be written once.", steps:(l, key) => TA(["As two parts", "What is in both", "As one multiplication, or one term"], S.map((z, j) => { const c = comX(z[0]); return [XE(z[0], z[2] || ""), aX(c, z[2] || ""), aX(z[1], z[2] || "")]; }), key, "lwT") + HOWM(key, li > 1 ? 2 : 1, "What is the same about every row of the table?"), why:"Two rectangles that share a side can be put together to make one. It doesn’t matter if the side is a number or a letter." }); void g;
  }
  /* what is in both parts of a sum of two products */
  const comX = s => { const P = s.split(/ [+−] /).map(t => TT(TS(t))), Q = s.split(/ [+−] /).map(t => t.split(" × ")); if(Q[0].length === 2 && Q[1].length === 2) return Q[0].find(z => Q[1].includes(z)); return tmS(hcT(P)); };

  /* ---------- O: spot the mistake · P: make one ---------- */
  const wMisC = oneA({ sweet:[brMis, fzMis], mild:[brMis, fzMis], medium:[fzMis, brMis, brLine], spicy:[fzLine, brMis, fzMis] }, "O", { full:true });
  function wMakeC(level, i, o, used){
    const li = li_(level), H = (sig, ask, h, why, n) => PRQ(sig, { full:true, ask, steps:(L, key) => (key ? "" : wls(n == null ? 1 : n)) + (h ? ANS("Answer:", h, key) : ""), why });
    if(li < 2) return [() => { const z = uq(used, () => { const z = hZ(li ? 6 : 4, 12, { p:li ? 3 : 1, q:4, m:3 }); return z && z.q > 1 ? Object.assign(z, { L:pick(LTC) }) : null; }, q => "P1" + q.c + "," + q.k), e = `${cf1(z.c, z.L)} + ${z.k}`, D = dv(z.h).filter(d => d > 1); return H("p1" + e, `Write two different expressions with brackets that both expand to ${XE(e)}.`, "", `Two ways: ${XE(`${D[0]}(${cf1(z.c / D[0], z.L)} + ${z.k / D[0]})`)} and ${XE(`${z.h}(${cf1(z.p, z.L)} + ${z.q})`)}.`, 1); },
      () => { const { m, v, a, L } = uq(used, () => { const m = rnd(3, 6), v = rnd(3, 8), a = rnd(1, 6); return { m, v, a, L:pick(LTC) }; }, z => "P2" + z.m * (z.v + z.a) + "," + z.v); return H("p2" + m + v + a, `Write an expression with brackets that is worth ${m * (v + a)} when ${isX(L, v)}.`, `one way: ${XE(brT(m, 1, L, a))}`, `${nbH(`${m} × (${v} + ${a}) = ${m} × ${v + a} = ${m * (v + a)}`)}.`, 0); },
      () => { const { m, a, L } = uq(used, () => { const m = rnd(3, 7), a = until(() => rnd(2, 8), z => z !== m); return { m, a, L:pick(LTC) }; }, z => "P3" + z.m + z.a), e = brT(m, 1, L, a); return H("p3" + e, `Write a wrong answer to “expand ${XE(e)}” that somebody could easily get. How would you show them that it isn’t right?`, "", `One way: ${XE(`${m}${L} + ${a}`)}. When ${isX(L, 10)}, ${XE(e)} is ${m * (10 + a)}, but ${XE(`${m}${L} + ${a}`)} is ${10 * m + a}.`, 2); }][i % 3]();
    return i % 3 === 0 ? rq(used, [paperA(brMake)], level, "P", { full:true, n:0 }) : i % 3 === 1 ? (() => { const [x, y, h] = uq(used, () => { const z = pick(PRSL); return [z[0], z[1], rnd(2, 6)]; }, z => "P4" + z[0] + z[2]); return H("p4" + x + h, `Write three different terms whose highest common factor is ${XE(h + x, y)}.`, `one way: ${XE(`${2 * h}${x}`, y)}, ${XE(`${3 * h}${x}${y}`, y)} and ${XE(`${h}${x}^2`, y)}`, `${XE(h + x, y)} goes into all three, and ${listAnd(["2", XE("3" + y, y), XE(x, y)])} have nothing to share.`, 0); })()
      : (() => { const { m, a, L } = uq(used, () => { const m = rnd(2, 6), a = until(() => rnd(2, 7), z => z !== m); return { m, a, L:pick(LTC) }; }, z => "P5" + z.m + z.a), e = `${m * 2}${L}^2 + ${m * a}${L}`; const F = FZ(e); return H("p5" + e, `Draw and label a rectangle with an area of ${XE(e)}. Then draw another one with the same area and different sides.`, "", `Two ways: ${XE(F.split("(")[0])} by ${XE(F.split("(")[1].replace(")", ""))}, and ${XE(L)} by ${XE(EXB(`${/^\d+/.exec(F) || 1}(${/\((.*)\)/.exec(F)[1]})`))}. Multiply the two sides to check.`, 3); })();
  }
  /* ---------- Q: fluency ---------- */
  function wQuickC(level, i, o, used){
    const li = li_(level), X = [() => { const L = pick(LTC), m = rnd(2, 9), a = rnd(2, 9); return [brT(m, 1, L, half(.4) ? -a : a), ""]; }, () => { const L = pick(LTC), m = rnd(2, 9), a = rnd(1, 9); return [brT(m, rnd(2, 5), L, half() ? -a : a), ""]; }, () => { const L = pick(LTC); return [`${L}(${L} ${pick(["+", "−"])} ${rnd(2, 9)})`, ""]; }, () => { const [x, y] = pick(PRSL); return [`${rnd(2, 5)}${x}(${y} + ${rnd(2, 7)})`, y]; }, () => { const L = pick(LTC); return [`−${rnd(2, 6)}(${L} ${pick(["+", "−"])} ${rnd(2, 9)})`, ""]; }], Y = [() => { const z = hZ(2, 5, { p:1, q:6 }); return [`${z.c}${pick(LTC)} + ${z.k}`, ""]; }, () => { const z = hZ(2, 9, { p0:2, p:6, q:9 }); return [`${z.c}${pick(LTC)} ${pick(["+", "−"])} ${z.k}`, ""]; }, () => { const L = pick(LTC); return [`${L}^2 ${pick(["+", "−"])} ${rnd(2, 9)}${L}`, ""]; }, () => { const z = twoL(); return [`${z.A} ${z.s} ${z.B}`, z.y]; }], K = [[0, 0, 0, 0, "0", "0", "0", "0"], [0, 1, 0, 1, "0", "1", "1", "1"], [1, 2, 1, 3, "1", "2", "3", "1"], [4, 3, 4, 2, "3", "1", "3", "3"]][li];
    const S = uq(used, () => { const Z = K.map(k => typeof k === "string" ? [...Y[+k](), 1] : [...X[k](), 0]); return new Set(Z.map(z => z[0])).size === 8 && Z.every(z => z[0] && !/undefined/.test(z[0]) && (!z[2] || /\(/.test(FZ(z[0])))) ? Z : null; }, z => "Q" + z.map(y => y[0]).join()), L4 = (A, key) => PA(A.map(z => [`${XE(z[0], z[1])} =`, XE(z[2] ? FZ(z[0]) : EXB(z[0]), z[1]), "m"]), key); return PRQ("fl" + S.map(z => z[0]).join(), { full:true, cc:"wsFlu", ask:"Expand these.", steps:(L, key) => L4(S.slice(0, 4), key) + `<div class="ind wt0 hdQ">Factorise these.</div>` + L4(S.slice(4), key).replace(/<span class="dL">([a-d])/g, (m, c) => `<span class="dL">${"efgh"["abcd".indexOf(c)]}`), why:"" });
  }

  /* ---------- R: bars to cut out and deal into rows ---------- */
  function wBarsC(level, i, o, used){
    const li = li_(level), z = uq(used, () => pick([[[6, 9], [8, 12], [6, 12], [9, 12]], [[12, 18], [8, 12], [12, 16]], [[12, 18], [12, 8], [10, 15]], [[12, 18], [8, 20], [12, 20]]][li]), q => "R" + q), [c, k] = z, L = "x", h = gcdT(c, k), R = [2, 3, 4, 5, 6].filter(r => r <= Math.max(h, 4)), G = `<div class="brS">${upTo(c).map(() => `<span class="bX">${XE(L)}</span>`).join("")}</div><div class="brS">${upTo(k).map(() => `<span class="b1">1</span>`).join("")}</div>`, e = `${c}${L} + ${k}`;
    return PRQ("bars" + z, { full:true, cc:"wsCut", ask:`Cut out the ${c} bars of ${XE(L)} and the ${k} ones. This is ${XE(e)}. Deal them into equal rows, with nothing left over.`, fig:() => G, figKey:() => "", steps:(l, key) => TA(["Rows", "Can you do it?", "In each row", "Written with brackets"], R.map(r => { const ok = c % r === 0 && k % r === 0; return [String(r), { a:`<span class="wdK">${ok ? "Yes" : "No"}</span>` }, ok ? aX(`${cf1(c / r, L)} + ${k / r}`) : { a:"–" }, ok ? aX(`${r}(${cf1(c / r, L)} + ${k / r})`) : { a:"–" }]; }), key, "rwT") + (key ? "" : `<div class="ind wt0">What is the most rows you can make? How do you know that you can’t make more?</div>` + wls(1)), why:`The most is ${h} rows of ${XE(`${cf1(c / h, L)} + ${k / h}`)}. ${h} is the highest number that goes into both ${c} and ${k}.` });
  }
  /* ---------- S: cards to match: factorised, expanded, and what it is worth when x is 5 ---------- */
  function cardC(li){
    const a = rnd, F = li === 0 ? () => brT(a(2, 6), 1, "x", a(1, 9)) : li === 1 ? () => brT(a(2, 6), a(1, 3), "x", (half() ? -1 : 1) * a(1, 4)) : li === 2 ? () => pick([() => `x(x + ${a(1, 7)})`, () => `${a(2, 4)}x(x + ${a(1, 4)})`, () => brT(a(2, 6), a(2, 3), "x", (half() ? -1 : 1) * a(1, 7))])() : () => pick([() => `${a(2, 4)}x(${a(2, 3)}x − ${a(1, 5)})`, () => `x(${a(2, 5)}x + 1)`, () => `${a(2, 5)}x(x − ${a(1, 4)})`, () => brT(a(2, 9), a(2, 5), "x", (half() ? -1 : 1) * a(1, 7))])();
    const S = setOf(() => { const b = F(), e = EXB(b); return doneF(b) ? { b, e, v:vA(b, { x:5 }) } : null; }, 8, z => z.e); if(!S || new Set(S.map(z => z.v)).size < 8) return null;
    /* two that are easy to mix up: 3(x + 4) and 3x + 4 would not be a pair, so make two with the same number in front */
    return S.map(z => z.b.split("(")[0]).some((f, i, A) => A.indexOf(f) !== i) ? S : null;
  }
  function wCardsC(level, i, o, used){
    const li = li_(level), Z = uq(used, () => { const S = cardC(li); return S && { S:shuffle(S), B:shuffle(upTo(8)), C:shuffle(upTo(8)) }; }, z => "S" + JSON.stringify(z)), { S, B, C } = Z, card1 = (n, h) => `<span class="cuC cdS alC"><b class="cdN">${n}</b>${h}</span>`, nA = "ABCDEFGH", nP = "PQRSTUVW";
    const G = `<div class="cuG cdG g6">${upTo(8).map(k => card1(k + 1, `<span class="cdE">${XE(S[k].b)}</span>`)).join("")}${upTo(8).map(k => card1(nA[k], `<span class="cdE">${XE(S[B[k]].e)}</span>`)).join("")}${upTo(8).map(k => card1(nP[k], `<span class="cdE">${VX(S[C[k]].v)}</span>`)).join("")}</div>`;
    return PRQ("cards" + JSON.stringify(Z), { full:true, cc:"wsCut", ask:`Cut out the cards and shuffle them. Match each one with brackets to the same expression without brackets, and to what it is worth when ${isX("x", 5)}.`, fig:() => G, figKey:() => "", steps:(L, key) => key ? TA(["With brackets", "Without brackets", `When ${isX("x", 5)}`], S.map((z, r) => [`<b>${r + 1}</b>&ensp;${XE(z.b)}`, `<b>${nA[B.indexOf(r)]}</b>&ensp;${XE(z.e)}`, `<b>${nP[C.indexOf(r)]}</b>&ensp;${VX(z.v)}`]), key, "cdK") : STP(WD0("Find two cards that are easy to mix up. How do you tell them apart?")) + wls(1), why:"Put 5 in. If the two expressions don’t match, they aren’t a pair." });
  }

  /* ---------- the page ---------- */
  const TYPES = [
    T_("A", "#6d28d9", "#faf5ff", 2, "Rows of a group", "Rows of bars: count the letters, and count the ones.", "3 rows of x + 4 are 3x + 12", "How many rows? What is in each one?", SAFE(wGrpC), { max:8 }),
    T_("B", "#1d4ed8", "#eff6ff", 1, "Which one is always the same?", "Put numbers in. At Spicy: always, sometimes or never.", "3(x + 4): is it 3x + 4, or 3x + 12?", "Is one number enough?", SAFE(wSameC), { max:6 }),
    T_("C", "#0f766e", "#f0fdfa", 2, "The area in parts", "A rectangle cut into parts, with numbers and then with letters.", "4 × 13 = 40 + 12, and x(x + 5) = x² + 5x", "What is in each part?", SAFE(wAreaC), { max:8 }),
    T_("D", "#b45309", "#fffbeb", 2, "Expand", "Everything in the brackets is multiplied.", "3(2x + 5) = 6x + 15", "Groups of what?", SAFE(wExpC), { max:12 }),
    T_("E", "#be185d", "#fdf2f8", 2, "Expand, then collect", "Brackets first, then like terms.", "2(x + 3) + 4x = 6x + 6", "What does the number in front belong to?", SAFE(wColC), { max:10 }),
    T_("F", "#0369a1", "#f0f9ff", 2, "Quick in your head", "Numbers that are near 100, or that share a factor.", "7 × 98 = 700 − 14", "Which way is quicker?", SAFE(wHeadC), { max:10 }),
    T_("G", "#7c2d12", "#fff7ed", 2, "What is it made of?", "A term as prime numbers and letters, multiplied.", "12x = 2 × 2 × 3 × x", "Which tiles do you need? What is left?", SAFE(wMadeC), { max:10 }),
    T_("H", "#15803d", "#f0fdf4", 1, "Is it a factor?", "A table to fill in. At Spicy: always, sometimes or never.", "4a is a factor of 12ab, and 8a isn’t", "What would you multiply it by?", SAFE(wFacC), { max:6 }),
    T_("I", "#a16207", "#fefce8", 1, "Equal rows", "How many equal rows can you make?", "12x + 18 is 2, 3 or 6 equal rows", "What is the most rows you can make?", SAFE(wRowsC), { max:6 }),
    T_("J", "#4338ca", "#eef2ff", 2, "Take out a number", "The highest number that goes into every term.", "12x + 18 = 6(2x + 3)", "What goes into both?", SAFE(wOutC), { max:12 }),
    T_("K", "#0e7490", "#ecfeff", 2, "Take out a letter", "The same idea, when a letter is in every term.", "4ab + 6a = 2a(2b + 3)", "Is there a letter in both of them?", SAFE(wLetC), { max:10 }),
    T_("L", "#166534", "#f0fdf4", 1, "Is it right? Is it finished?", "Expand to check. Then look inside the brackets.", "12x + 18 = 2(6x + 9) is right, but not finished", "Is it right? How do you know?", SAFE(wFinC), { max:5 }),
    T_("M", "#1e40af", "#eff6ff", 1, "Both ways", "One expression, factorised and expanded.", "5(x − 3) and 5x − 15", "How do you check?", SAFE(wBothC), { max:6 }),
    T_("N", "#9f1239", "#fff1f2", 1, "One law, many places", "7 × 6 + 3 × 6, 7x + 3x and 3x + 12 are all the same idea.", "7x + 3x = 10x, and 3x + 12 = 3(x + 4)", "What is in both parts?", SAFE(wLawC), { max:5 }),
    T_("O", "#b91c1c", "#fef2f2", 1, "Spot the mistake", "Somebody’s reasoning to put right.", "“3(x + 4) is 3x + 4”", "What went wrong?", SAFE(wMisC), { max:10 }),
    T_("P", "#334155", "#f8fafc", 1, "Make one to fit", "Questions to write, with more than one answer.", "two ways to write 12x + 24 with brackets", "Is there another one?", SAFE(wMakeC), { max:6 }),
    T_("Q", "#475569", "#f8fafc", 1, "Fluency: expand and factorise", "Four of each.", "4(x + 3) = 4x + 12", "Quick ones.", SAFE(wQuickC), { max:6, off:true, tag:"extra", tagCls:"extra" }),
    T_("R", "#334155", "#f8fafc", 1, "Bars to cut out and deal", "A page to do: deal the bars into equal rows.", "12 bars of x and 18 ones", "Which numbers of rows work?", SAFE(wBarsC), { max:1, off:true, tag:"scissors", tagCls:"extra" }),
    T_("S", "#334155", "#f8fafc", 1, "Cards to cut out and match", "A page to do: with brackets, without brackets, and what it is worth when x is 5.", "3(x + 4), 3x + 12, 27", "Which two are easy to mix up?", SAFE(wCardsC), { max:1, off:true, tag:"scissors", tagCls:"extra" })
  ];
  function example(o){
    OPTS = o; const S = "ABCDEFGHIJKLMNOPQRS".split("").filter(onT); if(!S.length) return ""; const oth = !S.some(k => "ABCDEFGHIJKL".includes(k)), g = oth || S.some(k => "ABCD".includes(k)), c = S.includes("E"), f = oth || S.some(k => "GHIJ".includes(k)), l = S.some(k => "KL".includes(k)), E = [], up = !(o.levels || []).every(z => z === "sweet");
    if(g) E.push(exS(picS(rwA([[3, 1, 4]], "x"), .13, 36), `expand ${XE("3(x + 4)")}`, [["Each row", XE("x + 4"), "3 rows"], ["The letters", EQX("3 × x", "3x"), "one in every row"], ["The numbers", nbH("3 × 4 = 12"), "4 in every row"], ["Answer", XE("3x + 12"), ""]]));
    if(f) E.push(exS("", `factorise ${XE("12x + 18")}`, [["In both", "6", "the highest number that goes into 12 and 18"], ["What is left", `${EQX("12x", "6 × 2x")}, ${nbH("18 = 6 × 3")}`, ""], ["Answer", XE("6(2x + 3)"), `6 equal rows of ${XE("2x + 3")}`], ["Expand it", EQX("6(2x + 3)", "12x + 18"), "so it is right"]]));
    if(l && up) E.push(exS(picS(tlA([["4ab", ["2", "2", "a", "b"], [0, 2]], ["6a", ["2", "3", "a"], [0, 2]]]), .12, 40), `factorise ${XE("4ab + 6a", "b")}`, [["In both", XE("2a"), "2 and a"], ["What is left", `${XE("2b", "b")} and 3`, ""], ["Answer", XE("2a(2b + 3)", "b"), ""]]));
    if(c && E.length < 2) E.push(exS("", XE("2(x + 3) + 4x"), [["Expand", XE("2x + 6 + 4x"), `2 groups of ${XE("x + 3")}`], ["Collect", XE("6x + 6"), "the 6 is on its own"], ["Try 10", nbH("26 + 40 = 66"), "and 60 + 6 is 66"]]));
    if(!E.length) E.push(exS("", nbH("7 × 98"), [["Use 100", nbH("98 = 100 − 2"), ""], ["Two parts", nbH("7 × 100 − 7 × 2"), "7 groups of each"], ["Answer", nbH("700 − 14 = 686"), ""]]));
    return E.length > 1 ? `<div class="ex2">${E.slice(0, 2).join("")}</div>` : E[0];
  }
  startPage({ title:"Brackets and Factorising", paper:"Brackets and Factorising", code:() => "Stage 4 · MA4‑ALG‑C‑01",
    types:TYPES, levels:LV_(["numbers first, then one letter, with pictures", "a number in front of the letter, a minus sign, and the highest number that goes into both", "a letter in every term, and less to help", "two pairs of brackets, three terms, a minus sign in front, and “explain it”"]), example,
    yourTurn:ytR([["AB", `Draw ${XE("4(x + 2)")} in two different ways. How does each picture show 8 ones?`], ["C", `Draw a rectangle with an area of ${XE("6x + 12")}. How many different ones are there?`], ["DE", `Write three expressions with brackets that are all the same as ${XE("12x + 24")}.`], ["F", `Make up a multiplication that looks hard, but is easy when you use 100. Try it on a friend.`], ["GH", `How many factors does ${XE("6ab", "b")} have? How do you know that you have them all?`], ["IJ", `${XE("ax + 24")} can be dealt into 2, 3, 4 or 6 equal rows. What could ${XE("a")} be?`], ["K", `Write three expressions that have ${XE("3x")} as their highest common factor.`], ["LM", `A friend says that ${XE("2(6x + 9)")} is wrong. What would you say?`], ["NO", `Why are ${EQX("7x + 3x", "10x")} and ${EQX("3x + 12", "3(x + 4)")} the same idea? Draw it.`]], ["Which question made you think the most? Why?", "Write a question like one of these for a friend, and its answer."]),
    api:{ hZ, twoL, finZ, comX, CLB, dv, tlO, inO } });
