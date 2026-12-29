  /* =====================================================================
     POINTS AND PATTERNS: THE WORKSHEET'S BANK (built file: do not edit)
     Written by tools/patterns-lines-quiz/build.py: the pictures (pics.js) and the quizzes' question
     makers (paper needs no engine); then the linear family's ws/common.js, the functions family's
     ws/fcom.js, the fractions family's ws/frc.js, Multistage Probability's ws/prob.js, and this family's ws/plw.js and ws/ptp.js.
     Change any of these files, then re-run build.py and tools/worksheet-frame/rebuild.py . points-and-patterns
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
const SETQ = { lev:"mix", what:true, team:"one", form:"auto", snd:false };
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
ENG.pt = (function(){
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
  return { lcm, HC, facs, partN, pN, an, cmpQ, fH, mxH, FN, MN, DN, RN, PCN, nmT, nmH, decOf, decT, dotH, N_ };
})();
ENG.st = (function(){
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
  const hex3 = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
  const isHex = h => typeof h === "string" && /^#[0-9a-f]{6}$/i.test(h);
  const mixC = (a, b, e) => { if(a === b || !isHex(a) || !isHex(b)) return b; const p = hex3(a), q = hex3(b); return "#" + p.map((v, i) => Math.round(lerp(v, q[i], e)).toString(16).padStart(2, "0")).join(""); };
  const VPL = window.MMT_VP, PATS = Object.fromEntries(VPL.PATTERNS.map(p => [p.id, p])), FIGC = new Map();
  const mix2C = (a, b, t) => [mixC(a[0], b[0], t), mixC(a[1], b[1], t)];
  const cntP = (id, n) => VPL.countOf(PATS[id], n);
  const GRP = { st:["#60a5fa", "#1e40af"], up:[["#fb923c", "#9a3412"], ["#fdba74", "#b45309"]], pl:["#e2e8f0", "#64748b"], new:["#fb923c", "#9a3412"], ans:["#86efac", "#166534"], pu:["#c4b5fd", "#5b21b6"] };
  const grpC = b => b ? GRP.up[(b - 1) % 2] : GRP.st;
  function figP(id, n){
    const key = id + ":" + n; if(FIGC.has(key)) return FIGC.get(key); const F = VPL.figure(PATS[id], n); if(!F){ FIGC.set(key, null); return null; }
    const bk = n > 0 ? figP(id, n - 1) : null, old = new Map(bk ? bk.P.map(z => [z.e.id, z.b]) : []), P = F.filter(e => e.count !== false).map(e => ({ e, b:old.has(e.id) ? old.get(e.id) : n })), T = F.filter(e => e.count === false), box = VPL.boxOf(F) || { minX:0, maxX:0, minY:0, maxY:0, w:0, h:0 };
    const r = { P, T, box, n:P.length }; FIGC.set(key, r); return r;
  }
  const midP = e => VPL.elCentre(e), f2 = v => String(Math.round(v * 100) / 100);
  function pieceG(e, s, fill, edge, lw){
    const w = lw || Math.max(.7, Math.min(1.8, s * .055)), st = `fill="${fill}" stroke="${edge}" stroke-width="${f2(w)}"`;
    if(e.t === "sq"){ const a = s * .93; return `<rect x="${f2(-a / 2)}" y="${f2(-a / 2)}" width="${f2(a)}" height="${f2(a)}" rx="${f2(s * .1)}" ${st}/>`; }
    if(e.t === "dot") return `<circle r="${f2(e.r * s)}" ${st}/>`;
    if(e.t === "seat"){ const a = e.s * s; return `<rect x="${f2(-a / 2)}" y="${f2(-a / 2)}" width="${f2(a)}" height="${f2(a)}" rx="${f2(a * .16)}" transform="rotate(${f2(e.a)})" ${st}/>`; }
    if(e.t === "stick"){ const L = (e.L - .12) * s, h = Math.max(.15 * s, 2.4), hx = (e.headAtStart ? -1 : 1) * (e.L / 2 - .19) * s; return `<g transform="rotate(${f2(e.a)})"><rect x="${f2(-L / 2)}" y="${f2(-h / 2)}" width="${f2(L)}" height="${f2(h)}" rx="${f2(h / 2)}" ${st}/><ellipse cx="${f2(hx)}" rx="${f2(.11 * s)}" ry="${f2(h * .68)}" fill="${edge}"/></g>`; }
    if(e.t === "cube"){ const H = VPL.H3, q = (x, y, z) => `${f2(((x - z) * H) * s)},${f2(((x + z) * .5 - y + .15) * s)}`, m = (c, t) => mixC(c, t > 0 ? "#ffffff" : "#0f172a", Math.abs(t)), g = (p, c) => `<polygon points="${p.join(" ")}" fill="${c}" stroke="${edge}" stroke-width="${f2(w)}" stroke-linejoin="round"/>`; return g([q(0, 1, 0), q(1, 1, 0), q(1, 1, 1), q(0, 1, 1)], m(fill, .42)) + g([q(0, 0, 1), q(1, 0, 1), q(1, 1, 1), q(0, 1, 1)], fill) + g([q(1, 0, 0), q(1, 1, 0), q(1, 1, 1), q(1, 0, 1)], m(fill, -.16)); }
    return "";
  }
  /* pieces in the order they are drawn: cubes from the back to the front */
  const ordP = P => P.length && P[0].e.t === "cube" ? P.slice().sort((a, b) => (a.e.X + a.e.Y + a.e.Z) - (b.e.X + b.e.Y + b.e.Z) || a.e.Y - b.e.Y) : P;
  const tabG = (T, X, Y, s) => T.map(e => `<polygon points="${e.pts.map(p => `${f2(X(p[0]))},${f2(Y(p[1]))}`).join(" ")}" fill="${VPL.TABLE.fill}" stroke="${VPL.TABLE.stroke}" stroke-width="${f2(Math.max(.8, Math.min(2, s * .06)))}" stroke-linejoin="round"/>`).join("");
  function figG(id, n, x, y, s, col, o){
    const F = figP(id, n); if(!F) return ""; const b = o && o.box || F.box, cx = (b.minX + b.maxX) / 2, cy = (b.minY + b.maxY) / 2, X = u => x + (u - cx) * s, Y = v => y + (v - cy) * s;
    return tabG(F.T, X, Y, s) + ordP(F.P).map(z => { const c = col(z); if(!c) return ""; const m = midP(z.e); return `<g transform="translate(${f2(X(m[0]))} ${f2(Y(m[1]))})"${c[2] != null ? ` opacity="${f2(c[2])}"` : ""}>${pieceG(z.e, s, c[0], c[1])}</g>`; }).join("");
  }
  const WD = {
    dotArray:["", "in every column"], dominoes:["", "in every column"], dice:["", "on every dice"], sepSquares:["", "for every square"], stairOutline:["", "more each time"], sqDots:["", "more each time"], triDots:["", "more each time"], pinwheel:["", "more each time"],
    lshape:["in the corner", "more each time"], twoRows:["in the first column", "in every column after that"], caterpillar:["for the head", "for every part of the body"], cubeTrain:["in the chimney", "for every carriage"], cubeWall:["on top", "in every column"], cubeBench:["at the ends", "more each time"],
    tables:["at the ends", "for every table"], squareTables:["at the ends", "for every table"], triTables:["at the ends", "for every table"], hexTables:["at the ends", "for every table"],
    matchSquares:["on the left", "for every square"], matchTriangles:["on the left", "for every triangle"], houses:["on the left", "for every house"], fence:["on the left", "for every part of the fence"], panes:["on the left", "for every pair of panes"], hexChain:["on the left", "for every hexagon"],
    arch:["in the legs", "more across the top each time"], growT:["going down", "more across the top each time"], comb:["on the left", "for every tooth after that"], snake:["at the bottom", "for every step"], uShape:["along the bottom", "more each time"], train:["in the engine", "in every carriage"], mountain:["on the left", "for every peak"],
    plus:["in the middle", "more each time"], xTiles:["in the middle", "more each time"], sun:["in the middle", "more each time"], frame:["in the corners", "more each time"], pool1:["at the ends", "more each time"], pool2:["at the ends", "more each time"], ringChain:["on the left", "for every ring"]
  };
  const nounP = (id, n) => PATS[id].noun[n === 1 || n === -1 ? 0 : 1], mP = id => cntP(id, 2) - cntP(id, 1), bP = id => cntP(id, 1) - mP(id);
  const LINP = Object.keys(WD), BY = {
    sweet:["matchSquares", "lshape", "twoRows", "matchTriangles", "uShape", "squareTables", "sepSquares", "dotArray"], mild:["tables", "comb", "train", "growT", "snake", "squareTables", "matchSquares", "mountain", "cubeWall", "uShape"],
    med:["frame", "plus", "pool1", "pool2", "ringChain", "fence", "panes", "hexTables", "houses", "hexChain", "xTiles"], spicy:["sun", "hexTables", "ringChain", "panes", "pool2", "frame", "houses", "stairOutline"], neg:["vdots", "xDots"], bend:["squares", "stairs", "rects", "pyramid", "cornerless", "triangleDots", "squareTail"] };
  /* 2 seats at the ends, and 3 for every table */
  const sayP = (id, b, m) => { const [s, e] = WD[id]; return s && b ? `${vs(b)} ${nounP(id, b)} ${s}, and ${vs(m)} ${e}` : `${vs(m)} ${/^more/.test(e) ? `more ${nounP(id, 2)} ${e.slice(5)}` : `${nounP(id, m)} ${e.replace(" after that", "")}`}, and nothing else`; };

  /* ================= relate/deals.js: pairs of real situations to compare (Who’s in Front?, the Stage 4 Linear relationships series) =================
     After util.js. Two lines, y = mx + b, that tell the same kind of story. All the prices are made up.
       n the two names · say(name, L) each one in words · x { one, many, n } · y { n, $ or s } · dot only whole numbers of x mean anything
       lo 1: the lower one is the one people want (if not, hw says what the higher line means) · pr the word before a value of x, if it isn’t After · q the question for one value of x · is(name) and by(name, how much) who comes out better · eq what they are when the lines cross, wh the question about it, now and if one changes
       cu(x) somebody with a value of x in mind · bw, mw the words for the start and the step · bs, ms how much they change by, bM, mM how far they go · wf(name, b) “what if it started at …”
       v:[b, m, b, m, levels]  s Sweet, m Mild, d Medium, p Spicy */
  const DLN = ["Priya", "Tom", "Mei", "Sam", "Zara", "Eli", "Noor", "Jack", "Ruby", "Leo"], dNm = i => DLN[((i % DLN.length) + DLN.length) % DLN.length];
  const DEALS = [
    { id:"gym", t:"Two gyms", dot:1, lo:1, n:["City Gym", "Park Gym"], x:{ n:"weeks", one:"week", many:"weeks" }, y:{ n:"cost so far", $:1 }, say:(n, L) => L.b ? `${n} costs ${dM(L.b)} to join, and then ${dM(L.m)} a week.` : `${n} costs ${dM(L.m)} a week, with nothing to pay to join.`, q:"Which gym is cheaper?", is:n => `${n} is cheaper`, by:(n, d) => `${n} is ${dM(d)} cheaper`, eq:"cost the same", wh:["When do they cost the same?", "When would they cost the same?"], cu:(i, x) => `${dNm(i)} wants to go for ${x}.`, bw:"To join", mw:"Each week", bs:5, ms:1, bM:60, mM:30, wf:(n, b) => `What if ${n} cost ${dM(b)} to join?`,
      v:[[20, 10, 0, 15, "sm"], [30, 10, 0, 15, "sm"], [45, 10, 0, 25, "md"], [40, 12, 10, 18, "d"], [30, 12, 10, 12, "sd"], [50, 15, 10, 25, "p"]] },
    { id:"bikes", t:"Hiring a bike", lo:1, n:["Harbour Bikes", "Bay Bikes"], x:{ n:"hours", one:"hour", many:"hours" }, y:{ n:"cost", $:1 }, say:(n, L) => L.b ? `${n} charges ${dM(L.b)}, and then ${dM(L.m)} an hour.` : `${n} charges ${dM(L.m)} an hour, and nothing else.`, q:"Which one is cheaper?", is:n => `${n} is cheaper`, by:(n, d) => `${n} is ${dM(d)} cheaper`, eq:"cost the same", wh:["When do they cost the same?", "When would they cost the same?"], cu:(i, x) => `${dNm(i)} wants a bike for ${x}.`, bw:"To start", mw:"Each hour", bs:1, ms:1, bM:20, mM:12, wf:(n, b) => `What if ${n} charged ${dM(b)} to start?`,
      v:[[10, 4, 0, 6, "sm"], [12, 4, 0, 8, "sm"], [15, 4, 0, 10, "md"], [6, 5, 14, 3, "sm"], [12, 5, 5, 7, "d"], [10, 4, 6, 4, "md"], [9, 6, 3, 4, "p"]] },
    { id:"candle", t:"Two candles", n:["The red candle", "The blue candle"], x:{ n:"hours", one:"hour", many:"hours" }, y:{ n:"height", s:"cm" }, say:(n, L) => `${n} is ${L.b} cm tall. It burns down ${-L.m} cm every hour.`, hw:"the higher line is the taller candle", q:"Which candle is taller?", is:n => `${n} is taller`, by:(n, d) => `${n} is ${vs(d)} cm taller`, eq:"are the same height", wh:["When are they the same height?", "When would they be the same height?"], cu:(i, x) => `They have been burning for ${x}.`, bw:"Height", mw:"Burns", bs:1, ms:1, bM:30, mM:4, dn:1, wf:(n, b) => `What if ${low1(n)} were ${b} cm tall?`,
      v:[[20, -2, 12, -1, "md"], [18, -3, 12, -1, "m"], [24, -3, 16, -1, "md"], [22, -4, 12, -2, "dp"], [16, -2, 10, -2, "d"]] },
    { id:"save", t:"Saving up", dot:1, n:["Mia", "Theo"], x:{ n:"weeks", one:"week", many:"weeks" }, y:{ n:"savings", $:1 }, say:(n, L) => L.b ? `${n} has ${dM(L.b)}, and saves ${dM(L.m)} a week.` : `${n} has nothing yet, and saves ${dM(L.m)} a week.`, hw:"the higher line has more", q:"Who has more?", is:n => `${n} has more`, by:(n, d) => `${n} has ${dM(d)} more`, eq:"have the same", wh:["When do they have the same?", "When would they have the same?"], cu:(i, x) => `They have been saving for ${x}.`, bw:"To begin", mw:"Each week", bs:10, ms:5, bM:120, mM:40, wf:(n, b) => `What if ${n} had ${dM(b)} to begin with?`,
      v:[[60, 5, 0, 20, "sm"], [50, 10, 10, 20, "sm"], [80, 10, 20, 25, "md"], [40, 15, 10, 15, "sm"], [90, 10, 30, 25, "d"], [70, 5, 0, 15, "p"]] },
    { id:"swim", t:"Going swimming", dot:1, lo:1, n:["The pass", "Paying each time"], x:{ n:"swims", one:"swim", many:"swims" }, y:{ n:"cost so far", $:1 }, say:(n, L) => L.b ? `${n} costs ${dM(L.b)}, and then ${dM(L.m)} a swim.` : `${n} costs ${dM(L.m)} a swim.`, q:"Which is cheaper?", is:n => `${n} is cheaper`, by:(n, d) => `${n} is ${dM(d)} cheaper`, eq:"cost the same", wh:["When do they cost the same?", "When would they cost the same?"], cu:(i, x) => `${dNm(i)} wants to go for ${x}.`, bw:"To buy", mw:"Each swim", bs:1, ms:1, bM:40, mM:12, wf:(n, b) => `What if ${low1(n)} cost ${dM(b)} to buy?`,
      v:[[30, 2, 0, 7, "m"], [24, 2, 0, 8, "sm"], [25, 2, 0, 8, "p"], [35, 3, 0, 9, "p"]] },
    { id:"data", t:"Two phone plans", lo:1, pr:"At", n:["The no‑limit plan", "The pay‑as‑you‑go plan"], x:{ n:"gigabytes", one:"gigabyte", many:"gigabytes" }, y:{ n:"cost for a month", $:1 }, say:(n, L) => L.m ? `${n} costs ${dM(L.b)} a month, and ${dM(L.m)} for every gigabyte.` : `${n} costs ${dM(L.b)} a month, however much you use.`, q:"Which plan is cheaper?", is:n => `${n} is cheaper`, by:(n, d) => `${n} is ${dM(d)} cheaper`, eq:"cost the same", wh:["When do they cost the same?", "When would they cost the same?"], cu:(i, x) => `${dNm(i)} uses ${x} a month.`, bw:"A month", mw:"Each GB", bs:1, ms:1, bM:50, mM:8, wf:(n, b) => `What if ${low1(n)} cost ${dM(b)} a month?`,
      v:[[30, 0, 10, 2, "md"], [30, 0, 12, 3, "md"], [40, 0, 15, 5, "d"], [35, 0, 10, 4, "p"]] },
    { id:"shirt", t:"Printing shirts", dot:1, lo:1, pr:"For", n:["InkWorks", "Print Shed"], x:{ n:"shirts", one:"shirt", many:"shirts" }, y:{ n:"cost", $:1 }, say:(n, L) => L.b ? `${n} charges ${dM(L.b)} to set up, and then ${dM(L.m)} a shirt.` : `${n} charges ${dM(L.m)} a shirt, with nothing to set up.`, q:"Which one is cheaper?", is:n => `${n} is cheaper`, by:(n, d) => `${n} is ${dM(d)} cheaper`, eq:"cost the same", wh:["When do they cost the same?", "When would they cost the same?"], cu:(i, x) => `A team wants ${x}.`, bw:"To set up", mw:"Each shirt", bs:5, ms:1, bM:80, mM:20, wf:(n, b) => `What if ${n} charged ${dM(b)} to set up?`,
      v:[[40, 6, 0, 10, "m"], [30, 5, 0, 8, "m"], [60, 5, 20, 10, "d"], [50, 6, 0, 10, "p"]] },
    { id:"tank", t:"Two water tanks", n:["The first tank", "The second tank"], x:{ n:"minutes", one:"minute", many:"minutes" }, y:{ n:"water", s:"L" }, say:(n, L) => L.m < 0 ? `${n} has ${L.b} L in it, and loses ${-L.m} L a minute.` : L.b ? `${n} has ${L.b} L in it, and gets ${L.m} L more a minute.` : `${n} is empty, and gets ${L.m} L more a minute.`, hw:"the higher line is the tank with more in it", q:"Which tank has more water?", is:n => `${n} has more`, by:(n, d) => `${n} has ${vs(d)} L more`, eq:"hold the same", wh:["When do they hold the same?", "When would they hold the same?"], cu:(i, x) => `It has been ${x}.`, bw:"To begin", mw:"A minute", bs:10, ms:5, bM:150, mM:30, sg:1, wf:(n, b) => `What if ${low1(n)} had ${b} L to begin with?`,
      v:[[100, -10, 0, 15, "md"], [120, -20, 0, 20, "m"], [90, -10, 10, 10, "d"], [110, -15, 20, 15, "d"], [80, -10, 5, 20, "p"]] }
  ];
  const low1 = n => n.replace(/^(The|Paying) /, w => w.toLowerCase()), dM = v => `$${isInt(v) ? vs(v) : v.toFixed(2)}`, dXw = (D, x) => `${vs(x, 2)} ${x === 1 ? D.x.one : D.x.many}`, dYw = (D, y) => D.y.$ ? dM(y) : `${vs(y)}${D.y.s ? ` ${D.y.s}` : ""}`;
  const dealOf = (id, i) => { const D = DEALS.find(d => d.id === id), v = D.v[i]; return Object.assign({}, D, { i, L:[{ b:v[0], m:v[1] }, { b:v[2], m:v[3] }], lv:v[4] }); };
  /* ================= relate/dotline.js: real situations whose graph is dots, or a line, and where it stops (the Stage 4 Linear relationships series) =================
     After util.js. y = mx + b in every one. Made-up numbers are made up.
       DLS      the bank. dot: only whole numbers of x mean anything · t a title · say(m, b, z) the situation in words · x { n the title of the axis, one, many } · y { n, one, many, $ money, s a unit written after a number }
                v the numbers: [m, b, z something else it needs, the levels as letters: s sweet, m mild, d medium, p spicy] · x0 where it starts (0 if it isn't said) · end(m, b, z) where it stops, or nothing · endW why it stops · onW why it doesn't
                half why x = 2.5 means something here, or doesn't · ask(c) a question that starts from y = c · up, down: with a number of things, round to the next one or the last one · after: an answer is said as "after 3 hours"
       dlOf(id, i) one of them with its numbers, as { id, i, m, b, z, S, x0, x1 } · dlX(D, v), dlY(D, v) a value with its unit · dlN(S, i) what x (0) or y (1) is, in a sentence · dlRow(D) where it is on the graph: { xr, yr, xs the whole numbers that count } */
  const DLS = [
    { id:"tables", dot:1, t:"Tables in a row", say:(m, b) => `Tables are pushed together in a row. The first one seats ${m + b} people, and every extra one seats ${m} more.`, x:{ n:"tables", one:"table", many:"tables" }, y:{ n:"people", one:"person", many:"people" }, v:[[2, 2, 0, "sd"], [3, 2, 0, "smd"], [4, 2, 0, "sdp"]], x0:1, onW:"There could always be one more table.", half:"You can’t have half a table with people sitting at it.", ask:c => `${c} people are coming. How many tables do they need?`, up:1 },
    { id:"squares", dot:1, t:"Squares from matches", say:(m, b) => `Squares are made in a row from matches. The first one takes ${m + b} matches, and every extra one takes ${m} more.`, x:{ n:"squares", one:"square", many:"squares" }, y:{ n:"matches", one:"match", many:"matches" }, v:[[3, 1, 0, "sdp"]], x0:1, onW:"There could always be one more square.", half:"Half a square isn’t a square.", ask:c => `There are ${c} matches. How many squares can be made?`, down:1 },
    { id:"triangles", dot:1, t:"Triangles from matches", say:(m, b) => `Triangles are made in a row from matches. The first one takes ${m + b} matches, and every extra one takes ${m} more.`, x:{ n:"triangles", one:"triangle", many:"triangles" }, y:{ n:"matches", one:"match", many:"matches" }, v:[[2, 1, 0, "sd"]], x0:1, onW:"There could always be one more triangle.", half:"Half a triangle isn’t one of the triangles in the row.", ask:c => `There are ${c} matches. How many triangles can be made?`, down:1 },
    { id:"tickets", dot:1, t:"Concert tickets", say:(m, b) => `Tickets are $${m} each, and there is a booking fee of $${b} for the whole order.`, x:{ n:"tickets", one:"ticket", many:"tickets" }, y:{ n:"cost", $:1 }, v:[[10, 5, 0, "sd"], [12, 4, 0, "mdp"], [15, 6, 0, "dp"], [8, 3, 0, "sd"]], x0:1, onW:"You could always buy one more ticket.", half:"You can’t buy half a ticket.", ask:c => `You have $${c}. How many tickets can you buy?`, down:1 },
    { id:"cards", dot:1, t:"Card packets", say:(m, b) => `You have ${b} cards. There are ${m} more in every packet.`, x:{ n:"packets", one:"packet", many:"packets" }, y:{ n:"cards", one:"card", many:"cards" }, v:[[6, 5, 0, "sd"], [4, 7, 0, "sd"], [10, 6, 0, "sdp"], [8, 3, 0, "dp"]], onW:"You could always buy one more packet.", half:"You can’t buy half a packet.", ask:c => `How many packets do you need to have ${c} cards?`, up:1 },
    { id:"goals", dot:1, t:"A footy score", say:(m, b) => `A team has ${b} points. Every goal is worth ${m} more.`, x:{ n:"goals", one:"goal", many:"goals" }, y:{ n:"points", one:"point", many:"points" }, v:[[6, 8, 0, "sd"], [6, 13, 0, "sdp"], [6, 2, 0, "sd"]], onW:"They could always kick one more goal.", half:"There is no such thing as half a goal.", ask:c => `How many more goals do they need to have ${c} points?`, up:1 },
    { id:"fridays", dot:1, t:"Every Friday", say:(m, b) => `You have $${b}. Your aunt gives you $${m} every Friday.`, x:{ n:"Fridays", one:"Friday", many:"Fridays" }, y:{ n:"money", $:1 }, v:[[5, 20, 0, "sd"], [10, 15, 0, "sd"], [8, 12, 0, "dp"]], onW:"It goes on for as long as she does.", half:"The money comes on Fridays. Nothing is added in between.", ask:c => `How many Fridays until you can buy a game for $${c}?`, up:1 },
    { id:"chairs", dot:1, t:"A stack of chairs", say:(m, b) => `One chair is ${m + b} cm high. Every extra chair makes the stack ${m} cm higher.`, x:{ n:"chairs", one:"chair", many:"chairs" }, y:{ n:"height", s:"cm" }, v:[[8, 72, 0, "p"], [10, 70, 0, "dp"], [5, 75, 0, "p"]], x0:1, onW:"The equation always has room for one more chair, even if the stack would fall over.", half:"You can’t put half a chair on the stack.", ask:c => `A shelf is ${c} cm high. How many chairs can be stacked under it?`, down:1 },
    { id:"rides", dot:1, t:"Rides at the fair", say:(m, b) => `You have $${b}. Every ride costs $${-m}.`, x:{ n:"rides", one:"ride", many:"rides" }, y:{ n:"money left", $:1 }, v:[[-6, 40, 0, "mdp"], [-5, 30, 0, "m"], [-8, 50, 0, "dp"], [-4, 30, 0, "md"]], end:(m, b) => Math.floor(b / -m + 1e-9), endW:"there isn’t enough money for another ride", half:"You can’t go on half a ride.", ask:c => `After how many rides is there $${c} left?`, after:1 },
    { id:"biscuits", dot:1, t:"A tin of biscuits", say:(m, b) => `There are ${b} biscuits in a tin. Everyone who comes takes ${-m}.`, x:{ n:"people", one:"person", many:"people" }, y:{ n:"biscuits left", one:"biscuit", many:"biscuits" }, v:[[-4, 30, 0, "mdp"], [-3, 24, 0, "m"], [-5, 42, 0, "dp"]], end:(m, b) => Math.floor(b / -m + 1e-9), endW:"there aren’t enough biscuits for the next person", half:"Half a person can’t take any biscuits.", ask:c => `After how many people are there ${c} biscuits left?`, after:1 },
    { id:"bus", dot:1, t:"Getting on the bus", say:(m, b, z) => `There are ${b} people on a bus, and nobody gets off. At every stop, ${m} more get on. It holds ${z}.`, x:{ n:"stops", one:"stop", many:"stops" }, y:{ n:"people", one:"person", many:"people" }, v:[[3, 4, 40, "mdp"], [4, 6, 50, "md"], [5, 3, 48, "dp"]], end:(m, b, z) => Math.floor((z - b) / m + 1e-9), endW:"the bus is full", half:"Nobody gets on halfway between two stops.", ask:c => `After how many stops are there ${c} people on the bus?`, after:1 },

    { id:"candle", t:"A candle", say:(m, b) => `A candle is ${b} cm tall. It burns down ${vs(-m)} cm every hour.`, x:{ n:"hours", one:"hour", many:"hours" }, y:{ n:"height", s:"cm" }, v:[[-2, 20, 0, "m"], [-3, 24, 0, "md"], [-2, 15, 0, "dp"], [-4, 18, 0, "p"]], end:(m, b) => b / -m, endW:"the candle has burnt right down", half:"2½ hours after it is lit, it is still burning.", ask:c => `When is it ${c} cm tall?`, after:1 },
    { id:"tank", t:"Filling a tank", say:(m, b, z) => `A tank has ${b} L of water in it, and holds ${z} L. A hose puts in ${m} L every minute.`, x:{ n:"minutes", one:"minute", many:"minutes" }, y:{ n:"water", s:"L" }, v:[[4, 10, 50, "smd"], [5, 15, 60, "md"], [6, 8, 50, "s"], [4, 12, 50, "p"]], end:(m, b, z) => (z - b) / m, endW:"the tank is full", half:"The water keeps running between one minute and the next.", ask:c => `When is there ${c} L in it?`, after:1 },
    { id:"leak", t:"A leaking barrel", say:(m, b) => `There is ${b} L of water in a barrel. Every hour, ${-m} L leaks out.`, x:{ n:"hours", one:"hour", many:"hours" }, y:{ n:"water left", s:"L" }, v:[[-5, 45, 0, "m"], [-4, 30, 0, "dp"], [-6, 45, 0, "dp"]], end:(m, b) => b / -m, endW:"the barrel is empty", half:"It leaks all the time, not only when an hour is up.", ask:c => `When is there ${c} L left?`, after:1 },
    { id:"walk", t:"Walking home", say:(m, b) => `You are ${b} km from home. You walk back at ${-m} km an hour.`, x:{ n:"hours", one:"hour", many:"hours" }, y:{ n:"distance from home", s:"km" }, v:[[-4, 12, 0, "m"], [-5, 20, 0, "m"], [-4, 14, 0, "dp"], [-4, 18, 0, "p"]], end:(m, b) => b / -m, endW:"you are home", half:"You are somewhere on the way at every moment.", ask:c => `When are you ${c} km from home?`, after:1 },
    { id:"cold", t:"A cold night", say:(m, b, z) => `At 6 pm it is ${b} °C. It gets ${-m} degrees colder every hour, until ${z - 6} am.`, x:{ n:"hours after 6 pm", one:"hour", many:"hours" }, y:{ n:"temperature", s:"°C" }, v:[[-3, 12, 8, "mdp"], [-2, 10, 8, "md"], [-4, 14, 7, "dp"]], end:(m, b, z) => z, endW:"it doesn’t get any colder after that", half:"At half past 8 there is still a temperature.", ask:c => `When is it ${vs(c)} °C?`, after:1 },
    { id:"ribbon", t:"Cutting a ribbon", say:(m, b) => `A ribbon is ${b} m long. You cut a piece off the end.`, x:{ n:"metres cut off", one:"metre", many:"metres" }, y:{ n:"metres left", s:"m" }, v:[[-1, 12, 0, "m"], [-1, 8, 0, "md"], [-1, 7.5, 0, "p"]], end:(m, b) => b, endW:"there is no more ribbon to cut", half:"You can cut off a piece that is 2.5 m long.", ask:c => `How much do you cut off to leave ${c} m?` },
    { id:"apples", t:"Apples by weight", say:(m, b) => `Apples are $${m} a kilogram, and you pay $${b} for a bag.`, x:{ n:"kilograms", one:"kg", many:"kg" }, y:{ n:"cost", $:1 }, v:[[4, 1, 0, "sdp"], [5, 2, 0, "sd"], [6, 1, 0, "dp"]], onW:"You could always buy some more.", half:"You can buy 2.5 kg of apples.", ask:c => `What weight can you buy for $${c}?` },
    { id:"plant", t:"A growing plant", say:(m, b, z) => `A plant is ${b} cm tall. It grows ${vs(m)} cm every week, for ${z} weeks.`, x:{ n:"weeks", one:"week", many:"weeks" }, y:{ n:"height", s:"cm" }, v:[[2, 3, 8, "smd"], [3, 4, 6, "smd"], [4, 5, 7, "dp"]], end:(m, b, z) => z, endW:"it has stopped growing", half:"It is growing all week, not only on one day.", ask:c => `When is it ${c} cm tall?`, after:1 },
    { id:"battery", t:"A phone battery", say:(m, b) => `A phone is at ${b}%. It uses ${-m}% of its battery every hour.`, x:{ n:"hours", one:"hour", many:"hours" }, y:{ n:"battery left", s:"%" }, v:[[-10, 80, 0, "m"], [-20, 90, 0, "dp"], [-8, 100, 0, "p"]], end:(m, b) => b / -m, endW:"the battery is flat", half:"It is running down all the time.", ask:c => `When is it at ${c}%?`, after:1 },
    { id:"diver", t:"A scuba diver", say:(m, b, z) => `A diver leaves the surface and goes down ${-m} m every minute. The sea floor is ${z} m down.`, x:{ n:"minutes", one:"minute", many:"minutes" }, y:{ n:"height above the surface", s:"m" }, v:[[-3, 0, 24, "md"], [-4, 0, 30, "dp"], [-6, 0, 27, "p"]], end:(m, b, z) => z / -m, endW:"the diver has reached the sea floor", half:"The diver is somewhere on the way down at every moment.", ask:c => `When is the diver at ${vs(c)} m?`, after:1 },
    { id:"spring", t:"A stretching spring", say:(m, b, z) => `A spring is ${b} cm long. Every kilogram you hang on it stretches it ${m} cm more. It can hold ${z} kg.`, x:{ n:"kilograms", one:"kg", many:"kg" }, y:{ n:"length", s:"cm" }, v:[[2, 10, 8, "smd"], [3, 8, 6, "md"], [4, 9, 7.5, "p"]], end:(m, b, z) => z, endW:"any more would be too heavy for it", half:"You can hang 2.5 kg on it.", ask:c => `What weight makes it ${c} cm long?` },
    { id:"fabric", t:"Buying fabric", say:(m, b) => `Fabric is $${m} a metre, and it costs $${b} to have it delivered.`, x:{ n:"metres", one:"metre", many:"metres" }, y:{ n:"cost", $:1 }, v:[[6, 5, 0, "sd"], [8, 4, 0, "sdp"], [10, 7, 0, "dp"]], onW:"You could always buy some more.", half:"You can buy 2.5 m of fabric.", ask:c => `How many metres can you buy for $${c}?` }
  ];
  const dlOf = (id, i) => { const S_ = DLS.find(s => s.id === id), [m, b, z] = S_.v[i], e = S_.end ? r6(S_.end(m, b, z)) : null; return { id, i, m, b, z, S:S_, x0:S_.x0 || 0, x1:e }; };
  const dlX = (D, v, dp) => { const x = D.S.x; return `${vs(v, dp)} ${Math.abs(v - 1) < 1e-9 ? x.one : x.many}`.trim(); }, dlY = (D, v) => { const y = D.S.y; return y.$ ? money(v) : y.s === "%" ? `${vs(v)}%` : y.s ? `${vs(v)} ${y.s}` : `${vs(v)} ${v === 1 ? y.one : y.many}`; };
  const dlN = (S_, i) => { const z = i ? S_.y : S_.x; return i && !z.one ? z.n : `number of ${z.n}`; };
  function dlRow(D){ const top = D.x1 != null ? Math.max(4, Math.ceil(D.x1) + 1) : D.x0 + 8, last = D.x1 != null ? Math.floor(D.x1 + 1e-9) : top - 1, xs = []; for(let x = D.x0; x <= last; x++) xs.push(x); const e = D.x1 != null ? D.x1 : top, Y = [D.m * D.x0 + D.b, D.m * e + D.b, 0]; return { xr:[0, top], yr:[Math.min(...Y), Math.max(...Y)], xs, last }; }
  return { PATS, cntP, figP, figG, GRP, grpC, WD, LINP, BY, nounP, mP, bP, sayP, DEALS, dealOf, low1, dM, dXw, dYw, DLS, dlOf, dlX, dlY, dlN, dlRow, dNm };
})();
/* @WS@ */
const r10 = x => Math.round(x * 1e9) / 1e9;
const rd = (x, dp) => { const f = Math.pow(10, dp); return Math.round(x * f + (x >= 0 ? 1e-9 : -1e-9)) / f; };
const MINUS = "−";
const CHX = ENG.pt;
/* the kit's small helpers: numbers, fractions, points */
const { vs, money, r6, NB:NB0, LV, isInt, listAnd, rat, ratH, ratT, absR, FR, RAD, SQ, PT, PN, neg, decS } = ENG.bits;
/* a sum, an equation or a measurement doesn't break across lines */
const NB = t => glueP(NB0(String(t))).replace(/ (−|\+) (?=\d|<)/g, "\u00a0$1\u00a0").replace(/((?:<i class="lv">[xy]<\/i>|\b[xy])-axis)(?![^<]*<\/span><!--ax-->)/g, `<span class="nb">$1</span>`);
const lc = s => s.charAt(0).toLowerCase() + s.slice(1);
const plainT = h => String(h).replace(/<span class="fd">/g, "/").replace(/<[^>]+>/g, "");   /* 1/5, not 15 */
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
  } catch(e){ if(window.__L4Q_DEBUG__) console.error(e); out = ""; }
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
  const [x0, x1, y0, y1] = o.win, xg = o.xg || 1, yg = o.yg || 1, s = o.sq || 24, sy = o.sqy || s, f = o.fs || 12, l = o.look || o.yt || x0 === 0 && !o.cross ? Math.max(24, 10 + (o.look ? f * .56 : 7.2) * Math.max(...[y0, y1].map(v => String(o.yf ? o.yf(v) : vs(v)).length))) : 10, t = o.yt ? 32 : 12, r = 16, b = o.look ? f * 1.6 + 7 : o.xt ? 38 : y0 === 0 ? 22 : 10;
  const w = (x1 - x0) / xg * s, h = (y1 - y0) / yg * sy, X = x => l + (x - x0) / xg * s, Y = y => t + h - (y - y0) / yg * sy;
  return { l, t, w, h, X, Y, W:l + w + r, H:t + h + b, s, sy, f, xg, yg, un:(px, py) => [x0 + (px - l) / s * xg, y0 + (t + h - py) / sy * yg] };
}
function clipLine(L, win){
  const [x0, x1, y0, y1] = win; if(L.k) return L.k.v >= x0 && L.k.v <= x1 ? [[L.k.v, y0], [L.k.v, y1]] : null;
  const m = L.m.v, c = L.c.v, P = []; const add = (x, y) => { if(x >= x0 - 1e-9 && x <= x1 + 1e-9 && y >= y0 - 1e-9 && y <= y1 + 1e-9 && !P.some(p => Math.hypot(p[0] - x, p[1] - y) < 1e-6)) P.push([x, y]); };
  add(x0, m * x0 + c); add(x1, m * x1 + c); if(m){ add((y0 - c) / m, y0); add((y1 - c) / m, y1); } P.sort((a, b) => a[0] - b[0]); return P.length > 1 ? [P[0], P[P.length - 1]] : null;
}
function planeSVG(o, inner){
  if(o.look) return lookSVG(o, inner);
  const g = planeGeo(o), [x0, x1, y0, y1] = o.win, { X, Y } = g, p1 = v => v.toFixed(1), tx = (x, y, a, h, c, z, st) => `<text x="${p1(x)}" y="${p1(y)}" font-size="${z || g.f}" text-anchor="${a}" fill="${c || PLN.num}"${st || ""}>${h}</text>`;
  const oy = clamp(0, x0, x1), ox = clamp(0, y0, y1), nx = Math.round((x1 - x0) / g.xg), ny = Math.round((y1 - y0) / g.yg), xe = o.xe || 1, ye = o.ye || 1; let d = "", h = "";
  for(let i = 0; i <= nx; i++) d += `M${p1(X(x0 + i * g.xg))} ${p1(Y(y0))}V${p1(Y(y1))}`; for(let i = 0; i <= ny; i++) d += `M${p1(X(x0))} ${p1(Y(y0 + i * g.yg))}H${p1(X(x1))}`;
  h += `<rect x="${p1(X(x0))}" y="${p1(Y(y1))}" width="${p1(g.w)}" height="${p1(g.h)}" fill="#fff"/><path d="${d}" fill="none" stroke="#aebbca" stroke-width="1"/>`;
  h += `<path d="M${p1(X(x0))} ${p1(Y(ox))}H${p1(X(x1) + 9)}M${p1(X(oy))} ${p1(Y(y0))}V${p1(Y(y1) - 9)}" fill="none" stroke="${PLN.axis}" stroke-width="1.7"/><path d="M${p1(X(x1) + 13)} ${p1(Y(ox))}l-7 -3.6v7.200zM${p1(X(oy))} ${p1(Y(y1) - 13)}l-3.6 7h7.200z" fill="${PLN.axis}"/>`;
  const xf = o.xf || (v => vs(v)), yf = o.yf || (v => vs(v)), both = x0 < 0 && y0 < 0;
  for(let i = 0; i <= nx; i++){ const v = r6(x0 + i * g.xg); if(i % xe || (v === 0 && (both || x0 < 0)) || both && i === 0) continue; h += tx(X(v), Y(ox) + g.f * 1.16, "middle", xf(v)); }
  for(let i = 0; i <= ny; i++){ const v = r6(y0 + i * g.yg); if(i % ye || (v === 0 && y0 < 0) || both && i === 0 || v === 0 && x0 === 0 && !o.xt && y0 === 0) continue; h += tx(X(oy) - 5, Y(v) + g.f * .35, "end", yf(v)); }
  if(o.xt) h += tx(X((x0 + x1) / 2), Y(y0) + g.f * 2.7, "middle", o.xt, PLN.axis, g.f + .5, ' class="ui"'); else h += tx(X(x1) + 7, Y(ox) - 7, "middle", "x", PLN.axis, g.f + 3, ' font-style="italic"');
  if(o.yt) h += tx(Math.max(2, X(x0) - g.l + 4), Y(y1) - 20, "start", o.yt, PLN.axis, g.f + .5, ' class="ui"'); else h += tx(X(oy) + 10, Y(y1) - 3, "middle", "y", PLN.axis, g.f + 3, ' font-style="italic"');
  (o.lines || []).forEach(z => { const P = z.pts || clipLine(z.L, o.win); if(!P) return; h += `<polyline points="${P.map(p => p1(X(p[0])) + "," + p1(Y(p[1]))).join(" ")}" fill="none" stroke="${z.c || PLN.teal}" stroke-width="${z.sw || 2.8}" stroke-linejoin="round" stroke-linecap="round"${z.dash ? ` stroke-dasharray="${z.dash}"` : ""}/>`;
    if(z.h){ const e = P[z.at || P.length - 1], q = z.dx == null ? 0 : z.dx, w = z.dy == null ? -8 : z.dy; h += `<text x="${p1(clamp(X(e[0]) + q, 14, g.W - 14))}" y="${p1(clamp(Y(e[1]) + w, 14, g.H - 8))}" font-size="${g.f + 3}" text-anchor="${z.a || "middle"}" class="halo" fill="${z.c || PLN.teal}">${z.h}</text>`; } });
  (o.pts || []).forEach(([x, y, lab, c, dx, dy]) => { h += `<circle cx="${p1(X(x))}" cy="${p1(Y(y))}" r="4.6" fill="${c || PLN.ink}" stroke="#fff" stroke-width="1.5"/>`; if(lab) h += `<text x="${p1(X(x) + (dx == null ? 9 : dx))}" y="${p1(Y(y) + (dy == null ? -7 : dy))}" font-size="${g.f + 3}" class="halo" text-anchor="${dx < 0 ? "end" : "start"}" fill="${c || PLN.ink}">${lab}</text>`; });
  return `<svg class="pcPic plnS ${o.cls || ""}" viewBox="0 0 ${p1(g.W)} ${p1(g.H)}" role="img" aria-label="${esc(o.aria || "A grid")}"${o.svgA || ""}>${h}${inner || ""}</svg>`;
}
/* =====================================================================
   LP: THE PICTURES (tools/patterns-lines-quiz/pics.js), as strings, for a
   card and for paper. The start is blue and the step is orange, but only
   once a question has been answered, or when the question is about them.
     figs   figures of a pattern in a row, from patterns.js
     seq    a number pattern, with the number of each figure under it
     tab    a table of x and y (cells can be boxes) · prs a set of pairs
     eq, side, eqT   y = 3x + 2 as HTML, only the right side, as plain words
     win    a window for some lines: { win, xg, yg, sq }, with every start
            and step on the grid lines when that can be done
     graph  lines (or dots) on a grid · small a small one, for a choice
     hops   what happens from one number to the next
   A line is { m, b }. ENG.st has the patterns and the situations.
   ===================================================================== */
/* a close look at one part of the plane: numbers along the edges, a darker line at every o.bold, and an axis only if it is in view. Used by planeSVG when o.look is set */
function lookSVG(o, inner){
  const g = planeGeo(o), [x0, x1, y0, y1] = o.win, { X, Y } = g, p1 = v => v.toFixed(1), nx = Math.round((x1 - x0) / g.xg), ny = Math.round((y1 - y0) / g.yg), bd = o.bold || 1, isB = v => Math.abs(v / bd - Math.round(v / bd)) < 1e-6, h2 = o.half ? v => Math.abs(v / o.half - Math.round(v / o.half)) < 1e-6 : () => false; let a = "", b = "", c = "", t = "";
  for(let i = 0; i <= nx; i++){ const v = r6(x0 + i * g.xg), d = `M${p1(X(v))} ${p1(Y(y0))}V${p1(Y(y1))}`; if(isB(v)){ b += d; t += `<text x="${p1(X(v))}" y="${p1(Y(y0) + g.f * 1.15 + 6)}" font-size="${g.f + 2}" text-anchor="middle" fill="#334155">${vs(v, 3)}</text>`; } else if(h2(v)) c += d; else a += d; }
  for(let i = 0; i <= ny; i++){ const v = r6(y0 + i * g.yg), d = `M${p1(X(x0))} ${p1(Y(v))}H${p1(X(x1))}`; if(isB(v)){ b += d; t += `<text x="${p1(X(x0) - 6)}" y="${p1(Y(v) + g.f * .4)}" font-size="${g.f + 2}" text-anchor="end" fill="#334155">${vs(v, 3)}</text>`; } else if(h2(v)) c += d; else a += d; }
  let h = `<rect x="${p1(X(x0))}" y="${p1(Y(y1))}" width="${p1(g.w)}" height="${p1(g.h)}" fill="#fff"/><path d="${a}" fill="none" stroke="#dbe3ee" stroke-width="1"/><path d="${c}" fill="none" stroke="#a9b8cb" stroke-width="1.3"/><path d="${b}" fill="none" stroke="#64748b" stroke-width="1.700"/>${t}`;
  if(x0 < 0 && x1 > 0) h += `<path d="M${p1(X(0))} ${p1(Y(y0))}V${p1(Y(y1))}" stroke="#0f172a" stroke-width="2.4"/>`; if(y0 < 0 && y1 > 0) h += `<path d="M${p1(X(x0))} ${p1(Y(0))}H${p1(X(x1))}" stroke="#0f172a" stroke-width="2.4"/>`;
  (o.pts || []).forEach(([x, y, lab, k, dx, dy]) => { h += `<circle cx="${p1(X(x))}" cy="${p1(Y(y))}" r="5" fill="${k || PLN.ink}" stroke="#fff" stroke-width="1.5"/>`; if(lab) h += `<text x="${p1(X(x) + (dx == null ? 9 : dx))}" y="${p1(Y(y) + (dy == null ? -8 : dy))}" font-size="${g.f + 5}" class="halo" text-anchor="${dx < 0 ? "end" : "start"}" fill="${k || PLN.ink}">${lab}</text>`; });
  return `<svg class="pcPic plnS lookP ${o.cls || ""}" viewBox="0 0 ${p1(g.W)} ${p1(g.H)}" role="img" aria-label="${esc(o.aria || "A close look at part of the number plane")}"${o.svgA || ""}>${h}${inner || ""}</svg>`;
}
const LP = (() => {
  const ST = ENG.st, B = ENG.bits, vs = B.vs, r6 = B.r6, MN = "−", f1 = v => (Math.round(v * 10) / 10).toString(), P = { st:"#1d4ed8", up:"#c2410c", ok:"#15803d", vi:"#7c3aed", pk:"#be185d", ink:"#0f172a", mut:"#475569", line:"#334155", bl:"#2563eb", un:"#db2777" };
  const X = '<i class="lv">x</i>', Y = '<i class="lv">y</i>', isI = v => Math.abs(v - Math.round(v)) < 1e-9, yAt = (m, b, x) => r6(m * x + b), esc = s => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/"/g, "&quot;");
  /* ---------- the equation. o.f: the start first (2 + 3x) · o.col: the start blue, the step orange · o.X other letters ---------- */
  function side(m, b, o){
    o = o || {}; const am = Math.abs(m), S = t => o.col ? `<b class="cStart">${t}</b>` : t, M = t => o.col ? `<b class="cStep">${t}</b>` : t, x = o.X || X, T = (am === 1 ? "" : M(vs(am, 3))) + x; if(!m) return S(vs(b, 3)); if(!b) return (m < 0 ? MN : "") + T;
    if(o.f || m < 0 && b > 0) return `${S(vs(b, 3))} ${m < 0 ? MN : "+"} ${T}`; return `${m < 0 ? MN : ""}${T} ${b < 0 ? MN : "+"} ${S(vs(Math.abs(b), 3))}`;
  }
  const eq = (m, b, o) => `<span class="nw eqn">${o && o.Y || Y} = ${side(m, b, o)}</span>`, eqT = (m, b, o) => `y = ${side(m, b, Object.assign({ X:"x" }, o || {}, { col:false }))}`;
  /* a number put in for x: 3 × 5 + 2 · 20 − 3 × 5 */
  function sub(m, b, x){ const a = Math.abs(m), n = x < 0 ? `(${vs(x, 5)})` : vs(x, 5), t = a === 1 ? n : `${vs(a, 3)} × ${n}`; return `<span class="nw">${!m ? vs(b, 3) : m < 0 && b > 0 ? `${vs(b, 3)} ${MN} ${t}` : `${m < 0 && !(m === -1 && !x) ? MN : ""}${t}${b ? ` ${b < 0 ? MN : "+"} ${vs(Math.abs(b), 3)}` : ""}`}</span>`; }
  const pt = p => `<span class="nw pr">(${vs(p[0], 4)}, ${vs(p[1], 4)})</span>`, ptT = p => `(${vs(p[0], 4)}, ${vs(p[1], 4)})`, prs = L => `<span class="prsL">${L.map((p, i) => `<span class="nb">${typeof p === "string" ? p : pt(p)}${i < L.length - 1 ? "," : ""}</span>`).join(" ")}</span>`;
  /* ---------- a table. xs and ys are numbers, or words and boxes. o: hx, hy the names of the rows; cx, cy the class of a cell by its place ---------- */
  const cell = v => typeof v === "number" ? vs(v, 4) : v;
  function tab(xs, ys, o){ o = o || {}; const R = (h, L, c, k) => `<tr class="${k}"><th scope="row">${h}</th>${L.map((v, i) => `<td${c && c[i] ? ` class="${c[i]}"` : ""}>${cell(v)}</td>`).join("")}</tr>`; return `<table class="xyT${o.cls ? " " + o.cls : ""}">${R(o.hx || X, xs, o.cx, "rx")}${R(o.hy || Y, ys, o.cy, "ry")}</table>`; }
  /* two lines against the same x */
  function tab2(xs, A, C, o){ o = o || {}; const R = (h, L, k, c) => `<tr class="${k}"><th scope="row">${h}</th>${L.map((v, i) => `<td${o.hot === i ? ' class="hot"' : ""}>${cell(v)}</td>`).join("")}</tr>`; return `<table class="xyT two">${R(o.hx || X, xs, "rx")}${R(o.ha, A, "ln0")}${R(o.hb, C, "ln1")}</table>`; }
  /* ---------- a number pattern: numbers in a row, each with the number of its figure. from: the first figure ---------- */
  function seq(L, o){ o = o || {}; const f = o.from == null ? 0 : o.from; return `<span class="sqP" role="img" aria-label="${esc(L.map((v, i) => `figure ${f + i}: ${typeof v === "number" ? vs(v) : "?"}`).join(", "))}">${L.map((v, i) => `<span class="sqC${o.c && o.c[i] ? " " + o.c[i] : ""}"><b>${cell(v)}${i < L.length - 1 || !o.end ? "," : ""}</b>${o.nof ? "" : `<small>${i ? f + i : `Figure ${f}`}</small>`}</span>`).join("")}${o.end ? "" : '<span class="sqC"><b>…</b></span>'}</span>`; }
  /* ---------- figures of a pattern, in a row. o: W, cap (the biggest one piece may be), col "st" (the start blue, each step orange) or a colour, lab(n), q (figures that are only a ?), h the height a row may have ---------- */
  const PLAIN = { stick:["#f3c770", "#9a5b13"], sq:["#bfdbfe", "#1e40af"], dot:["#a5b4fc", "#3730a3"], seat:["#c8a27e", "#5a3920"], cube:["#a9c9f6", "#1e3f8f"] }, GREY = ["#e5e7eb", "#475569"];
  const tint = (id, o) => { const F = ST.figP(id, 2) || ST.figP(id, 1), t = F.P[0].e.t; return o.col === "st" ? z => ST.grpC(z.b) : o.bw ? () => ["#fff", "#111827"] : () => PLAIN[t] || PLAIN.sq; };
  function figsG(id, ns, o){
    o = o || {}; const W = o.W || 460, gap = o.gap == null ? 24 : o.gap, H0 = o.h || 150, L = ns.map(n => { if(o.q && o.q.includes(n)) return { n, q:1, w:2.2, h:1.6 }; const F = ST.figP(id, n), b = F && F.box; return { n, w:Math.max(b ? b.w : 0, .6), h:Math.max(b ? b.h : 0, .6), none:!F || !F.n }; });
    const fs = o.fs || 18, mn = o.mn == null ? fs * 4.1 : o.mn, wide = s => L.reduce((a, z) => a + Math.max(mn, z.q ? Math.max(46, fs * 3) : z.w * s), 0) + gap * (L.length - 1); let s = Math.min(o.cap || { stick:54, seat:42 }[(ST.figP(id, 2) || ST.figP(id, 1)).P[0].e.t] || 34, H0 / Math.max(...L.map(z => z.q ? .6 : z.h))); while(wide(s) > W - 6 && s > 3) s *= .97;
    const H = Math.max(...L.map(z => z.q ? 44 : z.h * s)), tot = wide(s), col = tint(id, o); let x = (W - tot) / 2, h = ""; const y0 = 4 + H;
    L.forEach(z => { const w = Math.max(mn, z.q ? Math.max(46, fs * 3) : z.w * s), cx = x + w / 2; if(z.q) h += `<rect x="${f1(cx - 22)}" y="${f1(y0 - 44)}" width="44" height="44" rx="9" fill="#fdf2f8" stroke="${P.un}" stroke-width="2.2" stroke-dasharray="6 4"/><text x="${f1(cx)}" y="${f1(y0 - 13)}" font-size="25" text-anchor="middle" fill="${P.un}">?</text>`; else if(!z.none) h += ST.figG(id, z.n, cx, y0 - z.h * s / 2, s, col); const t = o.lab ? o.lab(z.n) : `Figure ${z.n}`; if(t) h += `<text class="ui" x="${f1(cx)}" y="${f1(y0 + fs * 1.45)}" font-size="${fs}" text-anchor="middle" fill="${P.mut}">${t}</text>`; x += w + gap; });
    return { W, H:y0 + fs * (o.lab && !o.lab(ns[0]) ? .4 : 1.95), s:h, k:s };
  }
  function figs(id, ns, o){ o = o || {}; const g = figsG(id, ns, o); return `<svg class="pcPic figP ${o.cls || ""}" viewBox="0 0 ${f1(g.W)} ${f1(g.H)}" role="img" aria-label="${esc(o.aria || `${ST.PATS[id].name}: figures ${ns.join(", ")}`)}">${g.s}</svg>`; }
  /* ---------- a window for lines. xr: the x that have to be seen · o.rows: at most so many squares up · o.keep: more values of y to fit ---------- */
  function win(L, xr, o){
    o = o || {}; const ys = [0].concat(o.keep || []); L.forEach(l => { ys.push(yAt(l.m, l.b, xr[0]), yAt(l.m, l.b, xr[1])); }); const R = o.rows || 14, lo = Math.min(...ys), hi = Math.max(...ys), G = [1, 2, 5, 10, 20, 50, 100].find(g => Math.ceil(hi / g) - Math.floor(lo / g) <= R) || 200, below = xr[0] < 0 || lo < 0, y0 = Math.min(Math.floor(lo / G) * G, xr[0] < 0 ? -G : 0), y1 = Math.max(Math.ceil(hi / G) * G, below ? G : 0);
    const nx = xr[1] - xr[0], xg = nx > 14 ? 2 : 1, n = Math.max((xr[1] - xr[0]) / xg, 1), rows = (y1 - y0) / G || 1, sq = o.sq || Math.min(o.max || 34, (o.W || 380) / n, (o.H || 290) / rows); return { win:[xr[0], xr[1], y0, y1 === y0 ? y0 + G : y1], xg, yg:G, sq:Math.min(sq, 44), sqy:Math.min(sq, 44), fs:o.fs || 17 };
  }
  /* the plane's words for a line */
  const ln = (l, o) => Object.assign({ L:{ m:{ v:l.m }, c:{ v:l.b } }, c:P.line, sw:3 }, o || {});
  /* ---------- a graph. L: lines { m, b, c, dash, h } · o: xr, W (a window made before), pts, dots (only whole numbers from x0 to x1), step (the triangle of the step), xt, yt ---------- */
  function graph(L, o){
    o = o || {}; const W = o.W || win(L, o.xr || [0, 5], o), pts = (o.pts || []).slice(), lines = [];
    L.forEach((l, i) => { const c = l.c || [P.line, P.vi, "#b45309"][i]; if(l.dots){ for(let x = l.dots[0]; x <= l.dots[1]; x++){ const y = yAt(l.m, l.b, x); if(y <= W.win[3] + 1e-9 && y >= W.win[2] - 1e-9) pts.push([x, y, "", c]); } } else lines.push(ln(l, { c, dash:l.dash, h:l.h, at:l.at, dx:l.dx, dy:l.dy, a:l.a })); });
    if(o.step){ const { m, b } = L[0], x = o.step.x || 0, w = o.step.w || 1; lines.push({ pts:[[x, yAt(m, b, x)], [x + w, yAt(m, b, x)], [x + w, yAt(m, b, x + w)]], c:P.up, sw:2.6 }); }
    if(o.start) pts.push([0, L[0].b, "", P.st]);
    return planeSVG(Object.assign({}, W, { lines, pts, xt:o.xt, yt:o.yt, cls:"grP " + (o.cls || ""), aria:o.aria || "A graph", ye:o.ye || (W.sqy < 15 ? 2 : 1), xe:o.xe || 1 }));
  }
  const small = (l, W, o) => graph(Array.isArray(l) ? l : [l], Object.assign({ W:Object.assign({}, W, { sq:Math.min(W.sq, (o && o.w || 190) / ((W.win[1] - W.win[0]) / W.xg)), sqy:Math.min(W.sqy, (o && o.h || 170) / ((W.win[3] - W.win[2]) / W.yg)), fs:16 }), cls:"smP" }, o || {}));
  /* ---------- the same number pattern or row with what is added over it ---------- */
  function hops(L, o){ o = o || {}; const u = o.u || 74, W = u * L.length + 26, y = 62, ox = i => u / 2 + i * u; let h = ""; L.forEach((v, i) => { h += `<text x="${f1(ox(i))}" y="${y}" font-size="24" text-anchor="middle" fill="${o.c && o.c[i] || P.ink}">${typeof v === "number" ? vs(v) : v}</text>`; if(o.lab) h += `<text class="ui" x="${f1(ox(i))}" y="${y + 23}" font-size="13" text-anchor="middle" fill="${P.mut}">${o.lab[i]}</text>`; if(i && o.no !== i){ const d = typeof v === "number" && typeof L[i - 1] === "number" ? r6(v - L[i - 1]) : null, t = o.t ? o.t[i - 1] : d == null ? "?" : (d < 0 ? MN : "+") + vs(Math.abs(d)); h += `<path d="M${f1(ox(i - 1) + 9)} ${y - 24}Q${f1((ox(i - 1) + ox(i)) / 2)} ${y - 46} ${f1(ox(i) - 9)} ${y - 24}" fill="none" stroke="${P.up}" stroke-width="2.4" stroke-linecap="round"/><path d="M${f1(ox(i) - 6)} ${y - 22}l-10 -1.500l6.500 -7z" fill="${P.up}"/><text x="${f1((ox(i - 1) + ox(i)) / 2)}" y="${y - 40}" font-size="17" text-anchor="middle" fill="${P.up}">${t}</text>`; } }); if(!o.end) h += `<text x="${f1(ox(L.length) - u * .3)}" y="${y}" font-size="24" text-anchor="middle" fill="${P.mut}">…</text>`; return `<svg class="pcPic hopP" viewBox="0 0 ${f1(W)} ${o.lab ? y + 32 : y + 12}" role="img" aria-label="${esc(o.aria || `A number pattern: ${L.map(v => typeof v === "number" ? vs(v) : "?").join(", ")}`)}">${h}</svg>`; }
  return { tintP:tint, P, X, Y, yAt, side, eq, eqT, sub, pt, ptT, prs, tab, tab2, seq, figs, figsG, win, graph, small, hops, ln, isI };
})();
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
  return { cat:o.cat, eng:o.mq ? o.eng : null, mq:o.mq || null, stop:o.stop || o.start, start:o.start || null, land:o.land || null, help:o.help || null, pic2:o.pic2 || null, only:o.only || null, only2:o.only2 || null, scn:o.scn || null, scn2:o.scn2 || null, stepT:o.stepT || null, tips:o.tips || null, extra:o.extra || null, set:o.set || null, q:NB(o.q), pic:o.pic || "", steps:[step],
    view:o.view || "", askW:o.askW || "", askB:o.askB || "", stepS:o.stepS || null, key:o.key || "", same:o.same == null ? !!(o.mq && o.pic) : !!o.same, after:!!o.after, sideBy:!!o.sideBy, paper:o.paper || null, calc:!!o.calc };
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
   WHAT THE FOUR PAPERS SHARE: exact numbers, the pictures on a card (a
   bar cut into parts, a number line, a rectangle on squares), and the
   words. A number is { k, …, q:{ n, d, v } }, kept the way it is written
   (tools/relate/parts.js): FN(3, 4) · MN(1, 1, 2) · DN("0.45") · PCN("45")
   · RN("0.", "3").
   ===================================================================== */
const FX = CHX;
const { lcm, HC, facs, partN, pN, an, cmpQ, fH, mxH, FN, MN, DN, RN, PCN, nmT, nmH, decOf, decT, dotH, N_ } = FX, gcdF = ENG.bits.gcd;
const COLF = { a:"#1d4ed8", aF:"#bfdbfe", b:"#c2410c", bF:"#fed7aa", t:"#0f766e", tF:"#99f6e4", p:"#6d28d9", pF:"#ddd6fe", ok:"#15803d", okF:"#bbf7d0", bad:"#dc2626", badF:"#fecaca", ink:"#0f172a", line:"#334155", soft:"#94a3b8", mut:"#475569", grid:"#cbd5e1" };
const f1n = v => v.toFixed(1), LVE = { sweet:"sweet", mild:"mild", medium:"med", spicy:"spicy" }, lowL = l => l === "sweet" || l === "mild", upTo = n => [...Array(n).keys()], half = () => Math.random() < .5;
/* exact arithmetic */
const Rq = (n, d) => rat(n, d == null ? 1 : d), rAdd = (a, b) => rat(a.n * b.d + b.n * a.d, a.d * b.d), rSub = (a, b) => rat(a.n * b.d - b.n * a.d, a.d * b.d), rMul = (a, b) => rat(a.n * b.n, a.d * b.d), rDiv = (a, b) => rat(a.n * b.d, a.d * b.n), floQ = r => Math.floor(r.n / r.d + 1e-12), frcQ = r => rSub(r, Rq(floQ(r))), sameQ = (a, b) => a.n === b.n && a.d === b.d, qOf = t => N_(t).q, prop = (n, d) => gcdF(n, d) === 1;
/* a full stop, a comma or a question mark stays on the line of the fraction before it */
const FRP = `<span class="fr"><span class="fn">[^<]*</span><span class="fd">[^<]*</span></span>`, FRSTOP = new RegExp(`((?:<span class="nw">(?:[^<]|${FRP}|<span class="rd">[^<]*</span>)*</span>)|${FRP})([.,?;:]+)`, "g");
function glueP(s){ return String(s).replace(FRSTOP, '<span class="nb">$1$2</span>'); }
/* a value as a whole number, a fraction or a mixed number · as a decimal */
const vH = r => { const h = mxH(r.n, r.d); return r.d > 1 && Math.abs(r.n) > r.d ? `<span class="nw">${h}</span>` : h; }, dH = r => `<span class="nw">${dotH(decT(r))}</span>`, wH = (w, n, d) => n ? `<span class="nw">${w ? vs(w) : ""}${FR(n, d)}</span>` : vs(w), wS = (w, n, d) => n ? w ? `${w} ${n}/${d}` : `${n}/${d}` : String(w), nH = t => nmH(N_(t));
const j3 = (a, op, b) => `<span class="nw">${a} ${op} ${b}</span>`, decOK = (r, k) => { const D = decOf(r); return !D.rep && D.s.length <= (k || 3); };
/* a proper fraction in its simplest form */
const frR = (lo, hi, ok) => { for(let i = 0; i < 4000; i++){ const d = rnd(lo, hi), n = rnd(1, d - 1); if(prop(n, d) && (!ok || ok(n, d))) return [n, d]; } return [1, 2]; };
/* words */
const plainM = h => plainT(String(h).replace(/<span class="fd">/g, "/").replace(/<span class="rd">/g, "^")).replace(/\s/g, "");
const listOr = L => L.length < 2 ? L.join("") : L.slice(0, -1).join(", ") + " or " + L[L.length - 1], partsW = d => partN(d, 2), isA = n => n === 1 ? "is" : "are", SAYS = (who, h) => `${who} says: “${h}”`;
/* a fraction with a box in it, for the words of an answer */
const FRB = (top, bot) => `<span class="fr frT0"><span class="fn">${top}</span><span class="fd">${bot}</span></span>`;

/* ---------- fields and choices ---------- */
/* a fraction, a mixed number or a whole number, in three boxes. ans: an exact value. o: den (it has to be in these parts), mixd (as a mixed number), simp (in simplest form), slips [[value, message], …] */
const Fq = (ans, o) => { o = o || {}; const z = Object.assign({ fr:true, al:"Your answer" }, o); z.slips = (o.slips || []).filter(Boolean).map(([x, m]) => ({ x:typeof x === "number" ? x : x.v, msg:m })).filter(s => isFinite(s.x) && Math.abs(s.x - ans.v) > 1e-9); return F(ans.v, z); };
/* a number; slips as [[value, message], …] */
const Fn = (ans, o, L) => F(ans, Object.assign({ al:"Your answer", slips:slipL(ans, (L || []).filter(z => z && z[0] != null && isFinite(z[0]))) }, o || {}));
/* a line of a form: a choice, the right one first · yes or no · a number · a fraction */
const rowPick = (lab, list, keep) => { const seen = new Set(), L = []; list.filter(Boolean).forEach(z => { const k = plainM(z[0]); if(!seen.has(k)){ seen.add(k); L.push(["abcdef"[L.length], z[0], z[1]]); } }); return { lab, opts:(keep ? keep.map(i => L[i]).filter(Boolean) : shuffle(L)).map(z => [z[0], z[1]]), ans:"a", whys:Object.fromEntries(L.map(z => [z[0], z[2] || null])) }; };
const rowYN = (lab, ok, why, Y, N) => ({ lab, opts:[["y", Y || "Yes"], ["n", N || "No"]], ans:ok ? "y" : "n", whys:{ y:why, n:why } });
/* choices that keep their order: L = [[words, why not]…], ok which one is right */
const rowOrd = (lab, L, ok) => ({ lab, opts:L.map((z, i) => ["abcdef"[i], z[0]]), ans:"abcdef"[ok], whys:Object.fromEntries(L.map((z, i) => ["abcdef"[i], z[1] || null])) });
const rowF = (lab, field, r) => Object.assign({ lab, field:Object.assign(field, { al:plainT(lab) }) }, r || {});
const optsD = (L, n) => { const seen = new Set(), out = []; L.filter(Boolean).forEach(z => { const k = typeof z[0] === "string" ? plainM(z[0]) : z[0].svg; if(seen.has(k) || out.length >= (n || 4)) return; seen.add(k); out.push(z); }); return { opts:out.map(z => z[0]), whys:out.map(z => z[1] || null) }; };
const CH = (o, L, n) => MC(Object.assign({}, o, optsD(L, n || 3)));
const mqOf = (eng, mq, o) => Object.assign({ eng, mq:Object.assign({ l:"sweet" }, mq) }, o || {});
/* somebody says something that isn’t right: what went wrong? z: { q, L:[[right reason], [wrong, why]…], w, pic, mq… } */
const misQ = (cat, M, L) => level => { const k = pick(L[level]), z = M[k](level); if(!z) return null; return MC(Object.assign({ cat, key:"m" + k, q:`${CLAIM(pick(PEOPLE), z.q)}That isn’t right. What went wrong?`, pic:z.pic || "", why:() => z.w }, z.o || {}, optsD(z.L))); };
/* statements: is it always true, sometimes true or never true? B[l] = [[words, "a" | "s" | "n"], …] */
const AS_N = [["a", "Always"], ["s", "Sometimes"], ["n", "Never"]];
const asnQ = (o, B, n) => { const G3 = ["a", "s", "n"].map(k => shuffle(B.filter(z => z[1] === k))), L = shuffle([G3[0][0], G3[1][0], G3[2][0]].concat(n > 3 ? [pick(G3.flatMap(g => g.slice(1)))] : [])); return SORTQ(Object.assign({ keep:true, why:() => whyN(L.map(z => z[2])), nudge:"Try some numbers of your own." }, o), L.map(z => [z[0], z[1]]), AS_N); };

/* ---------- a number written in a picture: its middle at (x, y) ---------- */
const chW = (t, fs) => [...String(t)].reduce((a, c) => a + (/[0-9]/.test(c) ? .56 : /[.,:]/.test(c) ? .28 : c === "%" ? .85 : c === " " ? .28 : /[−+=<>×÷]/.test(c) ? .62 : /[ilj]/.test(c) ? .3 : /[mwMW]/.test(c) ? .86 : .56), 0) * fs;
const txG = (x, y, t, fs, c, a, cls) => `<text x="${f1n(x)}" y="${f1n(y)}" font-size="${f1n(fs)}" text-anchor="${a || "middle"}" fill="${c || COLF.ink}"${cls ? ` class="${cls}"` : ""}>${t}</text>`;
function numW(z, fs){ if(z.k === "t") return chW(z.t, fs * .8); const s = z.neg || z.k === "f" && z.n < 0 ? chW(MINUS, fs) : 0, fw = (n, d, f) => Math.max(chW(n, f), chW(d, f)) + f * .3; return z.k === "f" ? s + fw(Math.abs(z.n), z.d, fs * .82) : z.k === "m" ? s + chW(z.w, fs) + fs * .08 + fw(z.n, z.d, fs * .74) : chW(nmT(z).replace(/\u0307/g, ""), fs); }
function numG(x, y, z, fs, c, halo){
  if(z.k === "t") return txG(x, y + fs * .28, z.t, fs * .8, c, "middle", "ui");
  const W = numW(z, fs), neg = z.neg || z.k === "f" && z.n < 0, H = halo ? "halo" : ""; let x0 = x - W / 2, h = "";
  const stack = (xa, n, d, f) => { const w = Math.max(chW(n, f), chW(d, f)) + f * .3, m = xa + w / 2; return txG(m, y - f * .28, n, f, c, "middle", H) + txG(m, y + f * .98, d, f, c, "middle", H) + `<line x1="${f1n(xa + 1)}" x2="${f1n(xa + w - 1)}" y1="${f1n(y)}" y2="${f1n(y)}" stroke="${c || COLF.ink}" stroke-width="${f1n(Math.max(1.4, f * .085))}"/>`; };
  if(z.k === "f" || z.k === "m"){ if(neg){ h += txG(x0, y + fs * .34, MINUS, fs, c, "start", H); x0 += chW(MINUS, fs); } if(z.k === "m"){ h += txG(x0, y + fs * .34, z.w, fs, c, "start", H); x0 += chW(z.w, fs) + fs * .08; } return h + stack(x0, Math.abs(z.n), z.d, fs * (z.k === "m" ? .74 : .82)); }
  const t = nmT(z), clean = t.replace(/\u0307/g, ""); h += txG(x, y + fs * .34, clean, fs, c, "middle", H); let i = 0; for(const ch of t){ if(ch === "\u0307"){ const cx = x - W / 2 + chW(clean.slice(0, i - 1), fs) + chW(clean[i - 1], fs) / 2; h += `<circle cx="${f1n(cx)}" cy="${f1n(y - fs * .5)}" r="${f1n(fs * .075)}" fill="${c || COLF.ink}"/>`; } else i++; } return h;
}
const svgQ = (W, H, h, cls, aria, a) => `<svg class="pcPic fqP ${cls || ""}" viewBox="0 0 ${f1n(W)} ${f1n(H)}" role="img" aria-label="${esc(aria || "A picture for this question")}"${a || ""}>${h}</svg>`;

/* ---------- bars. Each: { n of d shaded, W wholes, c, f colours, lab (a number or words in front), g groups of g marked, no: not shaded, on: [parts shaded] } ---------- */
let CLIP = 0;
function barG(x, y, w, h, b){
  const W = b.W || 1, gap = W > 1 ? Math.min(14, w * .025) : 0, uw = (w - gap * (W - 1)) / W, pw = uw / b.d, c = b.c || COLF.a, f = b.f || COLF.aF; let s = "";
  for(let k = 0; k < W; k++){ const X = x + k * (uw + gap); s += `<rect x="${f1n(X)}" y="${f1n(y)}" width="${f1n(uw)}" height="${f1n(h)}" fill="#fff"/>`;
    const a = b.on ? null : Math.max(0, Math.min(b.d, b.n - k * b.d)); if(b.on) upTo(b.d).forEach(i => { if(b.on.includes(k * b.d + i)) s += `<rect x="${f1n(X + i * pw)}" y="${f1n(y)}" width="${f1n(pw)}" height="${f1n(h)}" fill="${f}"/>`; }); else if(!b.no && a) s += `<rect x="${f1n(X)}" y="${f1n(y)}" width="${f1n(a * pw)}" height="${f1n(h)}" fill="${f}"/>`;
    for(let i = 1; i < b.d; i++){ const g = b.g && i % b.g === 0; s += `<line x1="${f1n(X + i * pw)}" x2="${f1n(X + i * pw)}" y1="${f1n(y)}" y2="${f1n(y + h)}" stroke="${g ? COLF.ink : c}" stroke-width="${g ? 2.6 : pw < 9 ? .9 : 1.5}"/>`; }
    s += `<rect x="${f1n(X)}" y="${f1n(y)}" width="${f1n(uw)}" height="${f1n(h)}" fill="none" stroke="${COLF.line}" stroke-width="2.2"/>`; }
  return s;
}
function barsQ(L, o){
  o = o || {}; const W = o.W || 440, h = o.h || (L.length > 2 ? 34 : L.length > 1 ? 44 : 54), gy = o.gap || 16, lw = o.lw != null ? o.lw : L.some(b => b.lab) ? Math.max(...L.map(b => b.lab ? typeof b.lab === "string" ? chW(b.lab, 15) + 14 : numW(b.lab, 22) + 16 : 0)) : 4; let y = 8, s = "";
  L.forEach(b => { if(b.lab) s += typeof b.lab === "string" ? txG(lw - 10, y + h / 2 + 5, b.lab, 15, COLF.mut, "end", "ui") : numG(lw / 2 - 2, y + h / 2, b.lab, 22, b.c || COLF.ink); s += barG(lw, y, W - lw - 4, h, b); if(b.under) s += txG(lw + (W - lw) / 2, y + h + 17, b.under, 14, COLF.mut, "middle", "ui"); y += h + gy + (b.under ? 14 : 0); });
  return svgQ(W, y - gy + 8, s, "barsP", o.aria);
}
/* ---------- a number line. o: { a, b, small, big:[values], lab(v), at:[[value, words or a number, colour]], arrow:[value] } ---------- */
function lineG(o, W, y){
  const x0 = 22, x1 = W - 22, X = v => x0 + (v - o.a) / (o.b - o.a) * (x1 - x0), V = x => o.a + (x - x0) / (x1 - x0) * (o.b - o.a); let s = `<line x1="${x0 - 12}" x2="${x1 + 12}" y1="${y}" y2="${y}" stroke="${COLF.line}" stroke-width="3" stroke-linecap="round"/>`;
  if(o.small) for(let i = Math.ceil(o.a / o.small - 1e-6); i * o.small <= o.b + 1e-6; i++) s += `<line x1="${f1n(X(i * o.small))}" x2="${f1n(X(i * o.small))}" y1="${y - 7}" y2="${y + 7}" stroke="${COLF.mut}" stroke-width="1.6"/>`;
  (o.big || upTo(Math.round(o.b - o.a) + 1).map(i => o.a + i)).forEach(v => { s += `<line x1="${f1n(X(v))}" x2="${f1n(X(v))}" y1="${y - 11}" y2="${y + 11}" stroke="${COLF.line}" stroke-width="2.8"/>`; const t = o.lab ? o.lab(v) : vs(v, 3); s += typeof t === "string" ? txG(X(v), y + 30, t, 17, COLF.mut) : numG(X(v), y + 33, t, 17, COLF.mut); });
  return { X, V, s };
}
function lineQ(o){
  const W = o.W || 460, up = (o.at || []).length ? 62 : o.arrow ? 46 : 18, y = up, g = lineG(o, W, y); let s = g.s;
  (o.arrow || []).forEach((v, i) => { const x = g.X(v), c = i ? COLF.b : COLF.p; s += `<path d="M${f1n(x)} ${y - 10}l-8 -13h5v-17h6v17h5z" fill="${c}"/>`; });
  (o.at || []).forEach(([v, t, c]) => { const x = g.X(v); s += `<line x1="${f1n(x)}" x2="${f1n(x)}" y1="${y - 4}" y2="${y - 26}" stroke="${c || COLF.a}" stroke-width="2.4"/><circle cx="${f1n(x)}" cy="${y}" r="5.5" fill="${c || COLF.a}" stroke="#fff" stroke-width="1.6"/>` + (typeof t === "string" ? txG(x, y - 32, t, 18, c || COLF.a) : numG(x, y - 42, t, 19, c || COLF.a)); });
  return svgQ(W, y + 46, s, "lineP", o.aria || "A number line");
}
/* ---------- a rectangle on squares: da rows and db columns in one whole square, H whole squares down and V across, na rows of nb shaded. o.cut: cut at the whole numbers; o.lab: [down, across]; o.hot: [a, b], pink from row a and column b on ---------- */
function rectG(o, x, y, u){
  const { da, db, na, nb } = o, H = o.H || Math.ceil(na / da), V = o.V || Math.ceil(nb / db), w = V * u, h = H * u, px = u / db, py = u / da; let s = `<rect x="${f1n(x)}" y="${f1n(y)}" width="${f1n(w)}" height="${f1n(h)}" fill="#fff"/>`;
  if(!o.no) s += `<rect x="${f1n(x)}" y="${f1n(y)}" width="${f1n(nb * px)}" height="${f1n(na * py)}" fill="${COLF.aF}"/>`;
  if(o.hot){ const [a0, b0] = o.hot; s += `<rect x="${f1n(x + b0 * px)}" y="${f1n(y + a0 * py)}" width="${f1n((nb - b0) * px)}" height="${f1n((na - a0) * py)}" fill="#fbcfe8"/>`; }
  const L = (x1, y1, x2, y2, c, k, d) => `<line x1="${f1n(x1)}" y1="${f1n(y1)}" x2="${f1n(x2)}" y2="${f1n(y2)}" stroke="${c}" stroke-width="${k}"${d ? ` stroke-dasharray="${d}"` : ""}/>`;
  if(!o.bare){ for(let i = 1; i < V * db; i++) if(i % db) s += L(x + i * px, y, x + i * px, y + h, "#93a4ba", px < 9 ? .7 : 1.1); for(let j = 1; j < H * da; j++) if(j % da) s += L(x, y + j * py, x + w, y + j * py, "#93a4ba", py < 9 ? .7 : 1.1); }
  for(let i = 0; i <= V; i++) s += L(x + i * u, y, x + i * u, y + h, COLF.line, 2.2, o.bare && i && i < V ? "6 4" : ""); for(let j = 0; j <= H; j++) s += L(x, y + j * u, x + w, y + j * u, COLF.line, 2.2, o.bare && j && j < H ? "6 4" : "");
  if(!o.no) s += `<rect x="${f1n(x)}" y="${f1n(y)}" width="${f1n(nb * px)}" height="${f1n(na * py)}" fill="none" stroke="${COLF.a}" stroke-width="3"/>`;
  return { s, w, h };
}
function rectQ(o){
  const H = o.H || Math.ceil(o.na / o.da), V = o.V || Math.ceil(o.nb / o.db), u = o.u || Math.min(190, 380 / V, 230 / H), lx = o.lab ? 54 : 6, ly = o.lab ? 40 : 6, g = rectG(Object.assign({}, o, { H, V }), lx, ly, u); let s = g.s;
  if(o.lab){ const [a, b] = o.lab, sa = a.q.v * u, sb = b.q.v * u; s += numG(lx - 24, ly + sa / 2, a, 21, COLF.a) + numG(lx + sb / 2, ly - 20, b, 21, COLF.a); }
  if(o.in) o.in.forEach(([a, b, t, c]) => { s += typeof t === "string" ? txG(lx + b * u, ly + a * u + 7, t, 21, c || COLF.p) : numG(lx + b * u, ly + a * u, t, 19, c || COLF.p); });
  return svgQ(lx + g.w + 8, ly + g.h + 8, s, "rectP", o.aria || "A rectangle on squares");
}
/* ---------- a hundred square with so many hundredths shaded, a column at a time ---------- */
function hundQ(L){ const u = 150, gap = 40; let s = ""; L.forEach((z, k) => { const x = 6 + k * (u + gap), c = u / 10; s += `<rect x="${x}" y="6" width="${u}" height="${u}" fill="#fff"/>`; const full = Math.floor(z.n / 10), r = z.n % 10; if(full) s += `<rect x="${x}" y="6" width="${full * c}" height="${u}" fill="${z.f || COLF.aF}"/>`; if(r) s += `<rect x="${x + full * c}" y="6" width="${c}" height="${r * c}" fill="${z.f || COLF.aF}"/>`; for(let i = 1; i < 10; i++) s += `<path d="M${x + i * c} 6v${u}M${x} ${6 + i * c}h${u}" stroke="#93a4ba" stroke-width="1"/>`; s += `<rect x="${x}" y="6" width="${u}" height="${u}" fill="none" stroke="${COLF.line}" stroke-width="2.2"/>`; if(z.lab) s += txG(x + u / 2, u + 26, z.lab, 16, COLF.mut, "middle", "ui"); }); return svgQ(12 + L.length * u + (L.length - 1) * gap, u + 34, s, "hundP", "Squares cut into hundredths"); }
/* ---------- an addition pyramid: each brick is the sum of the two under it. rows from the top, null for an empty brick, "?" for the one to find ---------- */
function pyrQ(R){ const bw = 104, bh = 52, W = R.length * (bw + 6) + 10; let s = ""; R.forEach((r, i) => { const x0 = (W - r.length * (bw + 6) + 6) / 2, y = 6 + i * (bh + 6); r.forEach((z, j) => { const x = x0 + j * (bw + 6), qm = z === "?"; s += `<rect x="${f1n(x)}" y="${y}" width="${bw}" height="${bh}" rx="8" fill="${qm ? "#fdf2f8" : z ? "#eff6ff" : "#fff"}" stroke="${qm ? "#db2777" : COLF.soft}" stroke-width="${qm ? 2.6 : 1.8}"${z || qm ? "" : ' stroke-dasharray="6 4"'}/>` + (qm ? txG(x + bw / 2, y + bh / 2 + 9, "?", 27, "#db2777") : z ? numG(x + bw / 2, y + bh / 2, z, 24, COLF.ink) : ""); }); }); return svgQ(W, 6 + R.length * (bh + 6) + 2, s, "pyrP", "A pyramid of bricks"); }
/* what a calculator shows */
const calcScr = (top, res) => `<span class="cscr"><span>${top}</span><b>${res}</b></span>`;
/* the boards of the four tools, in the parts a question uses */
/* the four teaching tools, as the model’s panel names them */
const VIEW = {};
/* =====================================================================
   A FRACTION IN ITS OWN BOXES: the whole number, the top and the bottom.
   What is typed is kept as one string, "2 3/4", and read by readNum. A
   whole answer can be typed in the first box as well (2 3/4, 2.75).
   ===================================================================== */
const frOf = raw => { const t = String(raw == null ? "" : raw), m = /^(.*?)(?:\s|^)([^\s/]*)\/([^\s/]*)$/.exec(t); return m ? { w:m[1].trim(), n:m[2], d:m[3] } : { w:t, n:"", d:"" }; };
const frJ = p => p.n || p.d ? `${p.w} ${p.n}/${p.d}`.trim() : p.w;
function frBox(s, i, lock, m){
  const f = s.fields[i], v = frOf(s.vals[i]), al = esc(f.al || "Your answer"), one = (k, x, c, lab) => `<input class="cell ans ${c}${m || ""}" data-fr="${i}" data-p="${k}" inputmode="${k === "w" ? "decimal" : "numeric"}" maxlength="${k === "w" ? 9 : 4}" autocomplete="off" autocorrect="off" spellcheck="false" value="${esc(x)}"${lock ? " readonly" : ""} aria-label="${al}: ${lab}">`;
  return `<span class="frI${lock ? " done" : ""}">${f.noW ? "" : one("w", v.w, "frW", "the whole number")}<span class="frS">${one("n", v.n, "frN", "the top number")}<i class="frL"></i>${one("d", v.d, "frD", "the bottom number")}</span></span>`;
}
function bindFr(card, it, s){
  const sel = i => [...card.querySelectorAll(`[data-fr="${i}"]`)], put = i => { const p = { w:"", n:"", d:"" }; sel(i).forEach(e => { p[e.dataset.p] = e.value.trim(); }); s.vals[i] = frJ(p); };
  card.querySelectorAll("[data-fr]:not([readonly])").forEach(inp => {
    const i = +inp.dataset.fr, k = inp.dataset.p, go = z => { const e = sel(i).find(x => x.dataset.p === z); if(e){ e.focus(); e.select(); } return !!e; };
    inp.addEventListener("focus", () => { lastInput = sel(i)[0]; Calc.paint(); if(inp.classList.contains("wrong")) setTimeout(() => { if(document.activeElement === inp) inp.select(); }, 0); });
    inp.addEventListener("input", () => { put(i); sel(i).forEach(e => e.classList.remove("right", "wrong")); });
    inp.addEventListener("keydown", e => {
      const a0 = inp.selectionStart === 0 && inp.selectionEnd === 0, aZ = inp.selectionStart === inp.value.length;
      if(e.key === "/" && k === "n" || e.key === "ArrowDown" && k === "n" || e.key === " " && k === "n"){ e.preventDefault(); go("d"); }
      else if(e.key === "ArrowUp" && k === "d"){ e.preventDefault(); go("n"); }
      else if((e.key === " " || e.key === "ArrowRight" && aZ) && k === "w"){ e.preventDefault(); go("n"); }
      else if(e.key === "/" && k === "w"){ e.preventDefault(); const t = inp.value.trim().split(/\s+/), n = sel(i).find(x => x.dataset.p === "n"); if(n && !n.value){ n.value = t.pop() || ""; inp.value = t.join(" "); put(i); } go("d"); }
      else if(e.key === "ArrowLeft" && a0 && k !== "w"){ e.preventDefault(); go("w"); }
      else if(e.key === "Backspace" && !inp.value && k !== "w"){ e.preventDefault(); go(k === "d" ? "n" : "w"); }
      else if(e.key === "Enter"){ e.preventDefault(); if(isDone(s)){ next(); return; } if(k === "n" && inp.value && !(sel(i).find(x => x.dataset.p === "d") || {}).value){ go("d"); return; } nextBox(card, s, inp); }
    });
  });
}
/* Enter: on to the next empty box, or check */
function nextBox(card, s, inp){ const A = [...card.querySelectorAll("input:not([readonly])")], ix = e => +(e.dataset.fr != null ? e.dataset.fr : e.dataset.v), me = ix(inp), ne = A.slice(A.indexOf(inp) + 1).find(e => ix(e) !== me && empty(s.vals[ix(e)])); if(ne) ne.focus(); else check(); }
/* =====================================================================
   MARKING A FRACTION. The same amount written another way is right, unless
   the question says how to write it; then it is a nudge, which is free.
   ===================================================================== */
function markF(f, raw){
  if(!f.fr && !f.test) return markNum(f, raw);
  if(empty(raw)) return { invalid:PARSE_MSG.empty };
  const t = String(raw).trim(); if(/(^|\s)\//.test(t) || /\/$/.test(t)) return { invalid:"A fraction needs a number on the top and one on the bottom." };
  const r = readNum(t); if(r.err) return { invalid:r.err === "zero" ? "The bottom of a fraction can’t be 0: you can’t cut a whole into no parts." : f.fr ? "Type a whole number, a top and a bottom. Leave out what you don’t need." : PARSE_MSG[r.err] || PARSE_MSG.num };
  const two = /\s\d+\/\d+$/.test(t), pt = two ? +t.match(/\s(\d+)\/(\d+)$/)[1] / +t.match(/\/(\d+)$/)[1] : 0;
  if(f.test){ const z = f.test(r, t); if(z === true) return { ok:true }; return z && z.nudge ? { nudge:z.nudge } : z && z.invalid ? { invalid:z.invalid } : { ok:false, why:z || null }; }
  if(eqv(r.x, f.ans)){
    if(f.den && !(r.frac && r.fd === f.den)) return { nudge:f.denN || `That is the same amount. Now write it in ${partsW(f.den)}.` };
    if(two && pt >= 1) return { nudge:"That is the right amount, but the fraction part makes another whole. Put it with the wholes." };
    if(f.mixd && r.frac && !two && Math.abs(r.fn) > r.fd) return { nudge:"That is the same amount. Now write it as a mixed number." };
    if(f.imp && !(r.frac && !two)) return { nudge:"That is the same amount. Now write it with no whole number in front." };
    if(f.simp && r.frac && (gcdQ(r.fn, r.fd) > 1)) return { nudge:"That is the same amount. Now write it in its simplest form." };
    return { ok:true };
  }
  if(!r.frac && r.dpW >= 1 && Math.abs(r.x - f.ans) <= .51 * Math.pow(10, -r.dpW)) return { nudge:"That has been rounded. A fraction is exact: write it as a fraction." };
  const sl = (f.slips || []).find(o => Math.abs(r.x - o.x) <= 1e-6 * Math.max(1, Math.abs(o.x))); return sl ? { ok:false, why:sl.msg } : { ok:false };
}
/* numbers that a student finds: they are tested together. chk([{ x, frac, fn, fd, raw }]) → true, a message, or { nudge } */
const MAKEQ = (o, fields, tpl, chk) => { const it = NUMQ(o, fields, tpl); it.steps[0].chk = chk; return it; };
function markMake(it, s){
  const one = s.fields.map((f, i) => { const raw = s.vals[i]; if(empty(raw)) return { invalid:PARSE_MSG.vals }; const t = String(raw).trim(); if(f.fr && (/(^|\s)\//.test(t) || /\/$/.test(t))) return { invalid:"A fraction needs a number on the top and one on the bottom." }; const r = readNum(t); if(r.err) return { invalid:r.err === "zero" ? "The bottom of a fraction can’t be 0." : "Type a number in every box." }; return Object.assign({ raw:t, two:/\s\d+\/\d+$/.test(t) }, r); });
  const bad = one.find(r => r.invalid); if(bad) return bad; const c = s.chk(one);
  return c === true ? { ok:true, marks:one.map(() => true) } : c && c.nudge ? { nudge:c.nudge } : c && c.invalid ? { invalid:c.invalid } : { ok:false, marks:one.map(() => false), fix:`${c ? c + " " : ""}${s.why()}` };
}

/* =====================================================================
   AN ANSWER THAT IS MADE (bd): one board, four ways
     bar   shade the parts of a bar: click them, or press and slide
     line  put numbers on a number line
     ord   click cards in order, the smallest first
     rect  drag the corner of a rectangle on squares
   What is made is tested (chk), never compared with ours. sol is one that
   works, shown when it is wrong or skipped.
   ===================================================================== */
const BDQ = (o, z) => { const it = itemOf(o, stepOf(o.cat, "bd", Object.assign({ why:o.why, say:"", W:460 }, z))), s = it.steps[0]; if(s.mode === "bar") s.on = (s.on0 || []).slice(); if(s.mode === "line") s.at = fixAt(s); if(s.mode === "ord") s.seq = []; if(s.mode === "rect") s.R = s.R0 ? s.R0.slice() : [1, 1]; s.sel1 = null; it.calc = false; return it; };
/* numbers that are on the line already, and stay there (fix) */
const fixAt = s => s.X.map((z, i) => s.fix && s.fix[i] != null ? s.fix[i] : null), isFx = (s, i) => !!(s.fix && s.fix[i] != null), nT = z => z.k === "t" ? z.t : nmT(z);
const barB = s => { const W = s.wh || 1, gap = W > 1 ? 14 : 0, x = 8, w = (s.W - 16 - gap * (W - 1)) / W, N = s.d * W, rows = 1; return { W, gap, x, y:14, w, h:74, pw:w / s.d, N, H:102, xy:i => { const k = Math.floor(i / s.d); return [x + k * (w + gap) + (i % s.d) * (w / s.d), 14]; }, rows }; };
const lineB = s => { const y = 150, H = 196, x0 = 30, x1 = s.W - 30, X = v => x0 + (v - s.a) / (s.b - s.a) * (x1 - x0), V = x => s.a + (x - x0) / (x1 - x0) * (s.b - s.a); return { y, H, x0, x1, X, V, tray:i => [s.W * (i + 1) / (s.X.length + 1), 30] }; };
/* where the labels stand: on the line under their numbers, and higher when they would cover each other */
function lineSpots(s, at){ const g = lineB(s), P = s.X.map((z, i) => ({ i, on:at[i] != null, x:at[i] == null ? g.tray(i)[0] : g.X(at[i]), y:30, w:numW(z, 21) + 18 })), L = P.filter(p => p.on).sort((a, b) => a.x - b.x), rows = [[], []]; L.forEach(p => { const cx = clamp(p.x, p.w / 2 + 3, s.W - p.w / 2 - 3); let r = rows.findIndex(R => R.every(q => Math.abs(q.cx - cx) > (q.w + p.w) / 2 + 4)); if(r < 0) r = 1; p.cx = cx; p.y = r ? 78 - 21 : 110 - 5; p.r = r; rows[r].push(p); }); P.forEach(p => { if(!p.on) p.cx = p.x; }); return P; }
const pillG = (p, z, c, sel, fx) => `<g${fx ? "" : ` class="bdH" data-h="${p.i}" tabindex="0" role="slider"`} aria-label="${esc(nT(z))}" transform="translate(${f1n(p.cx)} ${f1n(p.y)})"><rect x="${f1n(-p.w / 2)}" y="-20" width="${f1n(p.w)}" height="40" rx="11" fill="${c[1]}" stroke="${c[0]}" stroke-width="${sel ? 3.4 : 2.2}"/>${numG(0, 0, z, 21, c[0])}</g>`;
const GCOL = ["#475569", "#f1f5f9"], PCOL = [["#1d4ed8", "#eff6ff"], ["#c2410c", "#fff7ed"], ["#6d28d9", "#f5f3ff"], ["#0f766e", "#f0fdfa"]];
function bdG(s){
  const done = isDone(s), ok = !!s.last; let h = "";
  if(s.mode === "bar"){ const g = barB(s), on = done && !ok ? s.sol : s.on, c = done ? [COLF.ok, COLF.okF] : s.mk ? [COLF.bad, COLF.badF] : [COLF.a, COLF.aF];
    for(let k = 0; k < g.W; k++) h += `<rect x="${f1n(g.x + k * (g.w + g.gap))}" y="${g.y}" width="${f1n(g.w)}" height="${g.h}" fill="#fff"/>`;
    upTo(g.N).forEach(i => { const [x, y] = g.xy(i); h += `<rect class="bdP" data-i="${i}" x="${f1n(x)}" y="${y}" width="${f1n(g.pw)}" height="${g.h}" fill="${on.includes(i) ? c[1] : "#fff"}"/>`; });
    for(let k = 0; k < g.W; k++){ const X = g.x + k * (g.w + g.gap); for(let i = 1; i < s.d; i++){ const G2 = s.g && i % s.g === 0; h += `<line x1="${f1n(X + i * g.pw)}" x2="${f1n(X + i * g.pw)}" y1="${g.y}" y2="${g.y + g.h}" stroke="${G2 ? COLF.ink : c[0]}" stroke-width="${G2 ? 3 : 1.5}"/>`; } h += `<rect x="${f1n(X)}" y="${g.y}" width="${f1n(g.w)}" height="${g.h}" rx="3" fill="none" stroke="${COLF.line}" stroke-width="2.6"/>`; }
    if(s.cur != null && !done){ const [x, y] = g.xy(s.cur); h += `<rect x="${f1n(x + 2)}" y="${y + 2}" width="${f1n(g.pw - 4)}" height="${g.h - 4}" fill="none" stroke="#f59e0b" stroke-width="3"/>`; }
    return h; }
  if(s.mode === "line"){ const g = lineB(s), at = done && !ok ? s.X.map(z => z.q.v) : s.at; h += lineG({ a:s.a, b:s.b, small:s.small, big:s.big, lab:s.lab }, s.W, g.y).s.replace(/^/, "");
    lineSpots(s, at).forEach(p => { const z = s.X[p.i], bad = !done && s.mk && s.mk[p.i] === false, c = done ? [COLF.ok, "#f0fdf4"] : bad ? [COLF.bad, "#fef2f2"] : isFx(s, p.i) ? GCOL : PCOL[p.i % 4]; if(p.on) h += `<line x1="${f1n(p.x)}" x2="${f1n(p.x)}" y1="${f1n(p.y + 20)}" y2="${g.y}" stroke="${c[0]}" stroke-width="2.2"/><circle cx="${f1n(p.x)}" cy="${g.y}" r="6" fill="${c[0]}" stroke="#fff" stroke-width="1.8"/>`; }); lineSpots(s, at).forEach(p => { const z = s.X[p.i], bad = !done && s.mk && s.mk[p.i] === false; h += pillG(p, z, done ? [COLF.ok, "#f0fdf4"] : bad ? [COLF.bad, "#fef2f2"] : isFx(s, p.i) ? GCOL : PCOL[p.i % 4], s.sel1 === p.i, isFx(s, p.i)); });
    return h; }
  /* a rectangle */
  const u = rectB(s).u, R = done && !ok ? s.sol : s.R, B = rectB(s), g = rectG({ da:s.da, db:s.db, na:R[0], nb:R[1], H:s.H, V:s.V }, B.x, B.y, u); h += done || s.mk ? g.s.split(COLF.aF).join(done ? COLF.okF : COLF.badF).split(`stroke="${COLF.a}"`).join(`stroke="${done ? COLF.ok : COLF.bad}"`) : g.s;
  const L = [DN(dT3(R[0] / s.da)), DN(dT3(R[1] / s.db))], fm = s.fr ? [xq(rat(R[0], s.da)), xq(rat(R[1], s.db))] : L, cx = B.x + R[1] / s.db * u, cy = B.y + R[0] / s.da * u; h += numG(B.x - 27, B.y + (cy - B.y) / 2, fm[0], 19, done ? COLF.ok : COLF.a) + numG(B.x + (cx - B.x) / 2, B.y - (s.fr ? 27 : 18), fm[1], 19, done ? COLF.ok : COLF.a);
  if(!done) h += `<g class="bdH" data-h="0" tabindex="0" role="slider" aria-label="The corner of the rectangle. Use the arrow keys."><circle cx="${f1n(cx)}" cy="${f1n(cy)}" r="12" fill="${COLF.a}" stroke="#fff" stroke-width="3"/><path d="M${f1n(cx - 5)} ${f1n(cy + 1)}l5 5l5 -5M${f1n(cx + 1)} ${f1n(cy - 5)}l5 5" fill="none" stroke="#fff" stroke-width="0"/></g>`;
  return h;
}
const dT3 = v => String(r6(v)), xq = r => { const w = floQ(r), n = r.n - w * r.d; return r.d === 1 ? DN(String(r.n)) : w ? MN(w, n, r.d) : FN(r.n, r.d); };
const rectB = s => { const u = Math.min((s.W - 80) / s.V, 250 / s.H), w = u * s.V; return { u, x:Math.max(56, (s.W - w) / 2 + 16), y:s.fr ? 54 : 40, w, h:u * s.H, Ht:(s.fr ? 64 : 50) + u * s.H + 8 }; };
const bdH = s => s.mode === "bar" ? barB(s).H : s.mode === "line" ? lineB(s).H : rectB(s).Ht;
function bdMsg(s){
  if(s.say) return `<b class="nSay">${s.say}</b>`;
  if(s.mode === "bar") return s.on.length ? `<b>${s.on.length}</b> of the ${s.d * (s.wh || 1)} parts ${isA(s.on.length)} shaded.` : "Click the parts, or press and slide.";
  if(s.mode === "line"){ const k = s.at.filter(v => v == null).length; return k ? s.X.length === 1 || s.fix ? "Drag it onto the line." : `Drag ${k === s.X.length ? "each one" : k === 1 ? "the last one" : `the other ${wordN(k)}`} onto the line.` : "Drag one again to move it."; }
  if(s.mode === "rect") return s.ask || "Drag the corner.";
  return "";
}
/* cards in order: the ones not used yet, then the row they make */
function ordHTML(s){
  const done = isDone(s), ok = !!s.last, seq = done && !ok ? s.L.map((z, i) => i).sort((a, b) => s.L[a].q.v - s.L[b].q.v) : s.seq, C = (i, k) => `<button type="button" class="oC${k != null ? " in" : ""}${done ? " right" : s.mk && k != null && s.mk[k] === false ? " wrong" : ""}" data-o="${i}"${done ? " disabled" : ""} aria-label="${esc(nmT(s.L[i]))}${k != null ? `, number ${k + 1}. Click to take it back` : ""}">${nmH(s.L[i])}</button>`;
  return `${done ? "" : `<div class="oT">${s.L.map((z, i) => seq.includes(i) ? `<span class="oC gone">${nmH(z)}</span>` : C(i)).join("")}</div>`}<div class="oR">${s.L.map((z, k) => (k ? `<span class="oS">${k < seq.length && sameQ(s.L[seq[k]].q, s.L[seq[k - 1]].q) && done ? "=" : "&lt;"}</span>` : "") + (k < seq.length ? C(seq[k], k) : `<span class="oE">${k === 0 ? s.ends ? s.ends[0] : s.big ? "largest" : "smallest" : k === s.L.length - 1 ? s.ends ? s.ends[1] : s.big ? "smallest" : "largest" : ""}</span>`)).join("")}</div>`;
}
const bdHTML = (it, s) => { const done = isDone(s); if(s.mode === "ord") return `<div class="plotQ ordQ${done ? " done" : ""}" id="ordQ">${ordHTML(s)}</div>`;
  return `<div class="plotQ bdQ m-${s.mode}${done ? " done" : ""}"><svg class="pcPic fqP bdS" id="bdS" viewBox="0 0 ${s.W} ${f1n(bdH(s))}" role="group"${s.mode === "bar" && !done ? ' tabindex="0"' : ""} aria-label="${esc({ bar:"A bar to shade. Use the arrow keys and the space bar.", line:"A number line. Drag each number onto it, or use the arrow keys.", rect:"Squares. Drag the corner of the rectangle, or use the arrow keys." }[s.mode])}"><g id="bdG">${bdG(s)}</g>${done ? "" : `<rect id="bdHit" width="${s.W}" height="${f1n(bdH(s))}" fill="transparent"/>`}</svg>${done ? "" : `<div class="plotF bdF"><span id="bdM" aria-live="polite">${bdMsg(s)}</span>${s.mode === "rect" ? "" : `<button type="button" class="plotX" id="bdC">Clear</button>`}</div>`}</div>`; };
function bindBd(s){
  if(s.mode === "ord"){ const box = $("ordQ"); box.addEventListener("click", e => { const b = e.target.closest("button[data-o]"); if(!b) return; const i = +b.dataset.o, k = s.seq.indexOf(i); s.mk = null; if(k >= 0) s.seq.splice(k, 1); else s.seq.push(i); box.innerHTML = ordHTML(s); const f = box.querySelector(k >= 0 ? `.oT button[data-o="${i}"]` : ".oT button"); if(f && e.detail === 0) f.focus({ preventScroll:true }); }); return; }
  const svg = $("bdS"), G1 = $("bdG"), Ht = bdH(s); let D = null;
  const draw = keep => { G1.innerHTML = bdG(s); $("bdM").innerHTML = bdMsg(s); if(keep != null){ const e = G1.querySelector(`[data-h="${keep}"]`); if(e) e.focus({ preventScroll:true }); } };
  const at = e => { const r = svg.getBoundingClientRect(), z = Math.min(r.width / s.W, r.height / Ht); return [(e.clientX - r.left - (r.width - s.W * z) / 2) / z, (e.clientY - r.top - (r.height - Ht * z) / 2) / z]; };
  const partAt = p => { const g = barB(s); if(p[1] < g.y - 6 || p[1] > g.y + g.h + 6) return null; for(let i = 0; i < g.N; i++){ const [x] = g.xy(i); if(p[0] >= x && p[0] < x + g.pw) return i; } return null; };
  const pillAt = p => { let b = null; lineSpots(s, s.at).forEach(q => { if(isFx(s, q.i)) return; const dx = Math.max(Math.abs(p[0] - q.cx) - q.w / 2, 0), dy = Math.max(Math.abs(p[1] - q.y) - 20, 0), d = Math.hypot(dx, dy); if(d < 14 && (!b || d < b[1])) b = [q.i, d]; if(q.on){ const e = Math.hypot(p[0] - q.x, p[1] - lineB(s).y); if(e < 18 && (!b || e < b[1])) b = [q.i, e]; } }); return b ? b[0] : null; };
  const corner = () => { const B = rectB(s); return [B.x + s.R[1] / s.db * B.u, B.y + s.R[0] / s.da * B.u]; };
  const snapV = v => { const z = s.snap ? Math.round(v / s.snap) * s.snap : v; return r6(clamp(z, s.a, s.b)); };
  const setPart = (i, on) => { const k = s.on.indexOf(i); if(on && k < 0) s.on.push(i); if(!on && k >= 0) s.on.splice(k, 1); };
  const grab = p => s.mode === "bar" ? partAt(p) : s.mode === "line" ? pillAt(p) : Math.hypot(p[0] - corner()[0], p[1] - corner()[1]) < 34 || inRect(p) ? 0 : null;
  const inRect = p => { const B = rectB(s); return p[0] > B.x - 4 && p[0] < B.x + B.w + 14 && p[1] > B.y - 4 && p[1] < B.y + B.h + 14; };
  svg.addEventListener("pointerdown", e => {
    if(e.button) return; const p = at(e), h = grab(p); if(h == null){ if(s.mode === "line" && s.sel1 != null && Math.abs(p[1] - lineB(s).y) < 46){ s.at[s.sel1] = snapV(lineB(s).V(p[0])); s.sel1 = null; s.mk = null; s.say = ""; draw(); } return; }
    e.preventDefault(); try{ svg.setPointerCapture(e.pointerId); } catch(z){} s.mk = null; s.say = "";
    if(s.mode === "bar"){ D = { on:!s.on.includes(h), last:h }; setPart(h, D.on); s.cur = null; draw(); }
    else if(s.mode === "line"){ const q = lineSpots(s, s.at)[h]; D = { h, dx:(s.at[h] == null ? q.cx : q.x) - p[0], from:p, mv:false }; svg.classList.add("drag"); }
    else { D = { h:0 }; svg.classList.add("drag"); toR(p); }
  });
  const toR = p => { const B = rectB(s), nb = clamp(Math.round((p[0] - B.x) / B.u * s.db), 1, s.V * s.db), na = clamp(Math.round((p[1] - B.y) / B.u * s.da), 1, s.H * s.da); if(na !== s.R[0] || nb !== s.R[1]){ s.R = [na, nb]; draw(); } };
  svg.addEventListener("pointermove", e => {
    const p = at(e); if(!D){ if(e.pointerType === "mouse") svg.style.cursor = grab(p) != null ? s.mode === "bar" ? "pointer" : "grab" : ""; return; }
    if(s.mode === "bar"){ const i = partAt(p); if(i != null && i !== D.last){ const a = Math.min(i, D.last), b = Math.max(i, D.last); for(let k = a; k <= b; k++) setPart(k, D.on); D.last = i; draw(); } }
    else if(s.mode === "rect") toR(p);
    else { if(!D.mv && Math.hypot(p[0] - D.from[0], p[1] - D.from[1]) < 6) return; D.mv = true; s.sel1 = null; const v = snapV(lineB(s).V(p[0] + D.dx)); if(v !== s.at[D.h]){ s.at[D.h] = v; draw(); } }
  });
  const up = () => { const d = D; D = null; svg.classList.remove("drag"); if(d && s.mode === "line" && !d.mv){ s.sel1 = s.sel1 === d.h ? null : d.h; s.say = s.sel1 == null ? "" : "Now click where it goes on the line."; draw(); } };
  svg.addEventListener("pointerup", up); svg.addEventListener("pointercancel", up);
  /* a finger that starts on something to move works the picture; anywhere else it scrolls the page */
  svg.addEventListener("touchstart", e => { if(e.touches.length === 1 && e.cancelable && grab(at(e.touches[0])) != null) e.preventDefault(); }, { passive:false });
  svg.addEventListener("keydown", e => {
    const dir = { ArrowLeft:-1, ArrowRight:1, ArrowUp:-1, ArrowDown:1 }[e.key]; s.say = "";
    if(s.mode === "bar"){ const N = s.d * (s.wh || 1); if(dir){ e.preventDefault(); s.cur = clamp((s.cur == null ? (dir > 0 ? -1 : 1) : s.cur) + dir, 0, N - 1); draw(); } else if((e.key === " " || e.key === "Enter") && s.cur != null){ e.preventDefault(); e.stopPropagation(); s.mk = null; setPart(s.cur, !s.on.includes(s.cur)); draw(); } return; }
    const h = e.target.closest && e.target.closest("[data-h]"); if(!h || !dir) return; e.preventDefault(); s.mk = null;
    if(s.mode === "line"){ const i = +h.dataset.h; s.at[i] = snapV((s.at[i] == null ? (s.snap ? s.a : (s.a + s.b) / 2) : s.at[i]) + dir * (s.snap || (s.b - s.a) / 100)); draw(i); }
    else { const v = e.key === "ArrowUp" || e.key === "ArrowDown"; s.R = [clamp(s.R[0] + (v ? dir : 0), 1, s.H * s.da), clamp(s.R[1] + (v ? 0 : dir), 1, s.V * s.db)]; draw(0); }
  });
  if($("bdC")) $("bdC").addEventListener("click", () => { if(s.mode === "bar") s.on = []; else s.at = fixAt(s); s.sel1 = null; s.mk = null; s.say = ""; s.cur = null; draw(); });
}
function markBd(it, s){
  const bad = m => ({ ok:false, fix:`${m ? m + " " : ""}${s.why()}` });
  if(s.mode === "bar"){ if(!s.on.length) return { invalid:"Shade some parts first." }; const c = s.chk(s.on.length, s.on); if(c === true) return { ok:true }; if(c && c.nudge) return { nudge:c.nudge }; s.mk = 1; return bad(c); }
  if(s.mode === "line"){ if(s.at.some(v => v == null)) return { invalid:s.X.length === 1 || s.fix ? "Drag the marker onto the line first." : "Put every number on the line first." };
    const tol = s.tol || 1e-6, mk = s.X.map((z, i) => Math.abs(s.at[i] - z.q.v) <= tol + 1e-9), w = mk.indexOf(false); if(w < 0) return { ok:true }; s.mk = mk; const z = s.X[w], v = s.at[w]; return bad(s.whyX && s.whyX(w, v) || `${nmH(z)} is further to the ${v < z.q.v ? "right" : "left"}.`); }
  if(s.mode === "ord"){ if(s.seq.length < s.L.length) return { invalid:"Click every card, the smallest first." }; const sq = s.seq.map(i => s.L[i]), k = sq.findIndex((z, i) => i && cmpQ(sq[i - 1].q, z.q) > 0); if(k < 0) return { ok:true };
    const rv = sq.every((z, i) => !i || cmpQ(sq[i - 1].q, z.q) >= 0); if(rv) return { nudge:"That is from the largest to the smallest. Turn it round: the smallest goes first." }; s.mk = sq.map((z, i) => !(i === k || i === k - 1)); return bad(s.whyO ? s.whyO(sq[k - 1], sq[k]) : `${nmH(sq[k - 1])} isn’t less than ${nmH(sq[k])}.`); }
  const [a, b] = s.R, c = s.chk(a, b); if(c === true) return { ok:true }; if(c && c.nudge) return { nudge:c.nudge }; s.mk = 1; return bad(c);
}

/* a form. rows: { lab, opts:[[key, words or { svg, name }]], ans, whys:{ key: why not } } or { lab, field:F(…), pre:(picks) => what stands before the box, post } ; also:(picks, i) → a message when the parts don't agree */
const FORMQ = (o, rows) => { const it = itemOf(o, stepOf(o.cat, "form", { rows, fields:rows.map(r => r.field || null), picks:{}, vals:rows.map(() => ""), why:o.why, tip:o.tip || "" })); it.calc = !!o.calc; return it; };
const optW = z => typeof z[1] === "string" ? z[1] : z[1].svg;
function formHTML(it, s){
  const lock = isDone(s);
  /* numbers with short names stand side by side */
  const short = r => !!(r && r.field && !r.field.fr) && plainT(r.lab).length <= 14, run = i => short(s.rows[i]) && (short(s.rows[i - 1]) || short(s.rows[i + 1]));
  return `<div class="fmQ">${s.rows.map((r, i) => {
    const m = s.marks && s.marks[i] != null ? (s.marks[i] ? " right" : " wrong") : "";
    if(r.field){ const f = r.field, v = s.vals[i] == null ? "" : esc(s.vals[i]); return `${run(i) && !(i && run(i - 1)) ? '<div class="fmG">' : ""}<div class="fmR num"><span class="fmL">${r.lab}</span><span class="fmN eqLine"><span class="fmP" data-pre="${i}">${r.pre ? r.pre(s.picks) : ""}</span>${f.fr ? frBox({ fields:s.rows.map(z => z.field), vals:s.vals }, i, lock, m) : `<input class="cell ans ${f.w || ""}${m}" data-v="${i}" inputmode="${f.neg ? "text" : "decimal"}" autocomplete="off" autocorrect="off" spellcheck="false" value="${v}"${lock ? " readonly" : ""} aria-label="${esc(f.al || plainT(r.lab))}">`}${f.unit ? `<span class="unitS">${f.unit}</span>` : ""}</span></div>${run(i) && !run(i + 1) ? "</div>" : ""}`; }
    const gph = r.opts.some(z => typeof z[1] !== "string"), long = !gph && Math.max(...r.opts.map(z => plainT(z[1]).length)) > (r.opts.length > 2 ? 18 : 26);
    return `<div class="fmR${gph ? " gph" : long ? " long" : !gph && Math.max(...r.opts.map(z => plainT(z[1]).length)) > 11 ? " wide" : ""}" role="group" aria-label="${esc(plainT(r.lab))}"><span class="fmL">${r.lab}</span><span class="fmB" style="--n:${r.opts.length}">${r.opts.map(z => { const on = s.picks[i] === z[0], k = lock && r.ans === z[0] ? " right" : on ? m : ""; return `<button class="cfB${on ? " on" : ""}${k}" type="button" data-cf="${i}|${z[0]}" aria-pressed="${on}"${lock ? " disabled" : ""}${gph ? ` aria-label="${esc(z[1].name || "A graph")}"` : ""}>${typeof z[1] === "string" ? `<span>${NB(z[1])}</span>` : z[1].svg}</button>`; }).join("")}</span></div>`; }).join("")}${s.tip && !lock ? `<div class="typeHint">${s.tip}</div>` : ""}</div>`;
}
function markForm(it, s){
  const R0 = s.rows, res = R0.map((r, i) => r.field ? markF(r.field, s.vals[i]) : s.picks[i] == null ? { invalid:PARSE_MSG.cf } : { ok:s.picks[i] === r.ans, why:(r.whys || {})[s.picks[i]] || null });
  const noPick = R0.findIndex((r, i) => !r.field && s.picks[i] == null), noNum = R0.findIndex((r, i) => r.field && empty(s.vals[i]));
  if(noPick >= 0 || noNum >= 0) return { invalid:R0.length === 1 ? PARSE_MSG.empty : `Finish every line first: ${plainT(R0[noPick >= 0 && (noNum < 0 || noPick < noNum) ? noPick : noNum].lab).replace(/[:?…]+$/, "").replace(/^(.)/, m => m.toLowerCase())}.` };
  const inv = res.find(r => r.invalid); if(inv) return { invalid:inv.invalid };
  const ok = res.every(r => r.ok), wr = res.map((r, i) => !r.ok && !r.nudge ? i : -1).filter(i => i >= 0), nu = res.find(r => r.nudge); if(!wr.length && nu) return { nudge:nu.nudge };
  const said = s.also ? s.also(s.picks, wr) : "", why = said || wr.map(i => res[i].why).find(Boolean) || "", part = !ok && wr.length < R0.length && !why ? `${wr.length === 1 ? `Look again at “${plainT(R0[wr[0]].lab).replace(/[:?…]+$/, "")}”.` : ""} ` : "";
  return { ok, marks:res.map(r => !!(r.ok || r.nudge)), fix:ok ? null : `${why || part}${why ? " " : ""}${s.why()}` };
}

/* =====================================================================
   AN ANSWER THAT IS TAPPED (pk): squares of a grid, ends of a tree, faces
   to paint. G = { W, H, bg, C:[{ x, y, w, h, al, r }], top(i) } · chk(on) →
   true, a message, or { nudge } · sol: one that works
   ===================================================================== */
const PKQ = (o, z) => { const it = itemOf(o, stepOf(o.cat, "pk", Object.assign({ why:o.why, on:[], say:"", what:["square", "squares"] }, z))); it.steps[0].on = (z.on0 || []).slice(); it.calc = false; return it; };
/* just these, and no others */
const onlyC = (sol, w, extra, miss) => on => { const S = new Set(sol), x = on.filter(i => !S.has(i)).length, m = sol.filter(i => !on.includes(i)).length; if(!x && !m) return true; const a = x ? `${cap(wordN(x))} of the ${w[1]} you chose ${x === 1 ? "doesn’t" : "don’t"} count.` : "", b = m ? `${x ? "And there" : "There"} ${m === 1 ? "is one more" : `are ${wordN(m)} more`} to find.` : ""; return `${a} ${b} ${x && extra ? extra : m && miss ? miss : ""}`.replace(/\s+/g, " ").trim(); };
/* a row of things to paint: T = words on them */
const rowPk = (T, o) => { o = o || {}; const w = o.w || 40, h = o.h || 46, g = o.g == null ? 6 : o.g, per = o.per || T.length, R = Math.ceil(T.length / per), W = per * (w + g) - g + 12, C = T.map((t, i) => ({ x:6 + (i % per) * (w + g) + (Math.floor(i / per) === R - 1 && T.length % per ? (per - T.length % per) * (w + g) / 2 : 0), y:6 + Math.floor(i / per) * (h + g), w, h, r:9, al:String(t) })); return { W, H:R * (h + g) - g + 12, bg:"", C, top:i => o.art ? o.art(C[i].x + w / 2, C[i].y + h / 2, i) : txG(C[i].x + w / 2, C[i].y + h / 2 + 7, T[i], o.fs || 21, COLF.ink) }; };
function pkG(s){
  const G = s.G, done = isDone(s), ok = !!s.last, on = new Set(s.on), sol = new Set(done && !ok ? s.sol : s.on); let h = G.bg + (G.over ? G.over([...sol], done ? 2 : s.mk ? 3 : 1) : ""), t = "";
  G.C.forEach((c, i) => { const O = on.has(i), z = sol.has(i), st = done ? z ? 2 : O ? 3 : 0 : O ? s.mk && s.mk.has(i) ? 3 : 1 : 0, K = (c.K || [["#94a3b8", "#fff"], [COLF.a, COLF.aF], KOK, KBAD])[st], a = `fill="${K[1]}" stroke="${K[0]}" stroke-width="${st ? 3 : 1.4}"`; h += c.d ? `<path d="${c.d}" ${a} stroke-linejoin="round"/>` : `<rect x="${f1n(c.x + (st ? 1.5 : 0))}" y="${f1n(c.y + (st ? 1.5 : 0))}" width="${f1n(c.w - (st ? 3 : 0))}" height="${f1n(c.h - (st ? 3 : 0))}" rx="${c.r || 0}" ${a}/>`;
    if(st && c.w > 26) t += `<path d="${st === 3 ? `M${f1n(c.x + c.w - 13)} ${f1n(c.y + 5)}l7 7m0 -7l-7 7` : `M${f1n(c.x + c.w - 14)} ${f1n(c.y + 9)}l3 3.500 5.500 -7`}" fill="none" stroke="${K[0]}" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>`; });
  if(G.frame) h += `<rect x="${G.frame[0]}" y="${G.frame[1]}" width="${G.frame[2]}" height="${G.frame[3]}" fill="none" stroke="${COLF.line}" stroke-width="2.6"/>`;
  G.C.forEach((c, i) => { t += G.top(i); }); if(s.cur != null && !done){ const c = G.C[s.cur]; t += c.d ? `<path d="${c.d}" fill="none" stroke="#f59e0b" stroke-width="4.500"/>` : `<rect x="${f1n(c.x + 2)}" y="${f1n(c.y + 2)}" width="${f1n(c.w - 4)}" height="${f1n(c.h - 4)}" rx="${c.r || 0}" fill="none" stroke="#f59e0b" stroke-width="3.400"/>`; }
  return h + t;
}
const pkMsg = s => s.say ? s.say : s.on.length ? s.one ? "Tap another one to change it." : `<b>${s.on.length}</b> ${s.on.length === 1 ? s.what[0] : s.what[1]} chosen.` : s.how || "Tap to choose. Tap again to take it back.";
const pkHTML = (it, s) => { const done = isDone(s); return `<div class="plotQ bdQ m-pk${done ? " done" : ""}" style="--pkW:${Math.round(s.G.W * (s.big || 1.16))}px"><svg class="pcPic fqP bdS" id="bdS" viewBox="0 0 ${f1n(s.G.W)} ${f1n(s.G.H)}" role="group"${done ? "" : ' tabindex="0"'} aria-label="${esc(s.aria || "Things to choose. Use the arrow keys to move and the space bar to choose.")}"><g id="bdG">${pkG(s)}</g></svg>${done ? "" : `<div class="plotF bdF"><span id="bdM" aria-live="polite">${pkMsg(s)}</span><button type="button" class="plotX" id="bdC">Clear</button></div>`}</div>`; };
function bindPk(s){
  const svg = $("bdS"), G1 = $("bdG"), C = s.G.C, draw = () => { G1.innerHTML = pkG(s); $("bdM").innerHTML = pkMsg(s) + (s.cur != null ? `<span class="srO"> ${esc(C[s.cur].al)}${s.on.includes(s.cur) ? ", chosen" : ""}</span>` : ""); }; let D = null;
  const at = e => { const r = svg.getBoundingClientRect(), z = Math.min(r.width / s.G.W, r.height / s.G.H), x = (e.clientX - r.left - (r.width - s.G.W * z) / 2) / z, y = (e.clientY - r.top - (r.height - s.G.H * z) / 2) / z; const i = C.findIndex(c => c.hit ? c.hit(x, y) : x >= c.x && x < c.x + c.w && y >= c.y && y < c.y + c.h); return i < 0 ? null : i; };
  const set = (i, on) => { const k = s.on.indexOf(i); if(on && k < 0){ if(s.one) s.on.length = 0; if(s.max && s.on.length >= s.max) return; s.on.push(i); } if(!on && k >= 0) s.on.splice(k, 1); };
  svg.addEventListener("pointerdown", e => { if(e.button) return; const i = at(e); if(i == null) return; if(e.pointerType === "mouse"){ e.preventDefault(); try{ svg.setPointerCapture(e.pointerId); } catch(z){} } s.mk = null; s.cur = null; D = { on:!s.on.includes(i), last:i, id:i, touch:e.pointerType !== "mouse", x:e.clientX, y:e.clientY }; if(!D.touch){ set(i, D.on); draw(); } });
  svg.addEventListener("pointermove", e => { if(!D){ if(e.pointerType === "mouse") svg.style.cursor = at(e) != null ? "pointer" : ""; return; } if(D.touch) return; const i = at(e); if(i != null && i !== D.last){ set(i, D.on); D.last = i; draw(); } });
  /* a finger taps; when it moves it scrolls the page */
  svg.addEventListener("pointerup", e => { if(D && D.touch && Math.hypot(e.clientX - D.x, e.clientY - D.y) < 12){ set(D.id, D.on); draw(); } D = null; }); svg.addEventListener("pointercancel", () => { D = null; });
  svg.addEventListener("keydown", e => {
    const d = { ArrowLeft:[-1, 0], ArrowRight:[1, 0], ArrowUp:[0, -1], ArrowDown:[0, 1] }[e.key];
    if(d){ e.preventDefault(); if(s.cur == null) s.cur = 0; else { const a = C[s.cur], ax = a.x + a.w / 2, ay = a.y + a.h / 2; let b = null; C.forEach((c, i) => { if(i === s.cur) return; const dx = c.x + c.w / 2 - ax, dy = c.y + c.h / 2 - ay, f = dx * d[0] + dy * d[1], o = Math.abs(dx * d[1]) + Math.abs(dy * d[0]); if(f < 3) return; const v = f + o * 3; if(!b || v < b[1]) b = [i, v]; }); if(b) s.cur = b[0]; } draw(); }
    else if((e.key === " " || e.key === "Enter") && s.cur != null){ e.preventDefault(); e.stopPropagation(); s.mk = null; set(s.cur, !s.on.includes(s.cur)); draw(); }
  });
  $("bdC").addEventListener("click", () => { s.on = []; s.mk = null; s.cur = null; draw(); });
}
function markPk(it, s){
  if(!s.on.length) return { invalid:s.none || `Choose at least one ${s.what[0]} first.` }; const c = s.chk(s.on.slice().sort((a, b) => a - b)); if(c === true) return { ok:true }; if(c && c.nudge) return { nudge:c.nudge }; if(c && c.invalid) return { invalid:c.invalid };
  s.mk = s.uniq === false ? s.max ? new Set(s.on) : null : new Set(s.on.filter(i => !s.sol.includes(i))); return { ok:false, fix:`${c ? c + " " : ""}${s.why()}` };
}
/* =====================================================================
   NUMBERS TYPED WHERE THEY GO: boxes that stand on a picture (over). at:
   the middle of each box, in the picture's own measure
   ===================================================================== */
const OVQ = (o, fields, P, at) => { const it = NUMQ(o, fields, "@0@"); it.steps[0].over = { P, at }; it.calc = !!o.calc; return it; };
const overH = (s, box) => { const { P, at } = s.over; return `<div class="ovq" style="--ow:${Math.round(P.W * 1.12)}px">${svgQ(P.W, P.H, P.s, "ovP", P.aria)}${at.map(([x, y], i) => `<span class="ovB${s.fields[i].fr ? " fr1" : ""}" style="left:${(x / P.W * 100).toFixed(2)}%;top:${(y / P.H * 100).toFixed(2)}%">${box(i)}</span>`).join("")}</div>`; };
/* =====================================================================
   WHAT THE FIVE PAPERS SHARE. The START is y when x is 0 (blue); the STEP
   is how much y changes each time x goes up by 1 (orange); an answer is
   green. An equation can be typed any way round.
   ===================================================================== */
const KOK = ["#15803d", "#bbf7d0"], KBAD = ["#dc2626", "#fecaca"], ST = ENG.st;
Object.assign(VIEW, { bt:"What’s Between?", fz:"What Is Figure 0?", w3:"Where Is the 3?", rm:"Is There Room for One More?", wf:"Who’s in Front?" });
const tQ = eng => (mq, o) => mqOf(eng, Object.assign({}, mq), Object.assign({ view:VIEW[eng] }, o)), btQ = tQ("bt"), fzQ = tQ("fz"), w3Q = tQ("w3"), rmQ = tQ("rm"), wfQ = tQ("wf");
const whyN = L => L.map((t, i) => `<span class="whyN">${i + 1}. ${t}</span>`).join("");       /* one reason for each row, in the same order */
const LB = t => `<span class="ansW">${t}</span>`, BS = t => `<b class="cStart">${t}</b>`, OS = t => `<b class="cStep">${t}</b>`, GA = t => `<b>${t}</b>`, xe = v => `<span class="nw">${X_} = ${vs(v, 4)}</span>`, ye = v => `<span class="nw">${Y_} = ${vs(v, 4)}</span>`, eqP = (m, b, o) => LP.eq(m, b, o), eqC = (m, b, o) => LP.eq(m, b, Object.assign({ col:1 }, o)), pH = p => LP.pt(p), nP = v => vs(v, 4), yv = (m, b, x) => LP.yAt(m, b, x), nm1 = () => pick(PEOPLE), two2 = () => shuffle(PEOPLE).slice(0, 2);
const upD = m => m < 0 ? "down" : "up", stW = m => `${upD(m)} ${vs(Math.abs(m), 3)}`, sgn = v => (v < 0 ? MINUS : "+") + vs(Math.abs(v), 4), SQP = (L, o) => LP.seq(L, o), ptsOf = (m, b, X) => X.map(x => [x, yv(m, b, x)]);
const TBL = (xs, ys, o) => LP.tab(xs, ys, o), HT = (a, b, o) => LP.graph(a, Object.assign({}, b, o));
/* names for a row of figures */
const nounN = (id, n) => ST.nounP(id, n), capN = id => cap(nounN(id, 2));

/* ---------- reading an equation: y = 3x + 2 · 2 + 3x = y · y − 2 = 3x · y = x/2 + 1. → { m, b } or { err } ---------- */
const EQM = { empty:"Type your equation first.", eq:"An equation has an equals sign. Start with y =.", two:"There is more than one equals sign.", let:"Use only x and y.", pow:"There are no squares in this rule: x is only multiplied by a number.", read:"That can’t be read as an equation yet. Try it like this: y = 2x + 1.", noy:"There is no y in it. Start with y =.", zero:"You can’t divide by 0.", nox:"There is no x in it. What happens to y as x grows?" };
function linOf(t){
  let i = 0; const E = c => { throw { c }; }, T = []; const re = /\s*(\d+\.?\d*|\.\d+|[a-z]|[-+*\/()])/y; while(i < t.length){ if(/^\s*$/.test(t.slice(i))) break; re.lastIndex = i; const k = re.exec(t); if(!k) E("read"); T.push(k[1]); i = re.lastIndex; }
  let p = 0; const K = v => ({ x:0, y:0, c:v }), add = (a, b, s) => ({ x:a.x + s * b.x, y:a.y + s * b.y, c:a.c + s * b.c }), num = a => !a.x && !a.y, sc = (a, k) => ({ x:a.x * k, y:a.y * k, c:a.c * k }), mul = (a, b) => num(a) ? sc(b, a.c) : num(b) ? sc(a, b.c) : E("pow"), div = (a, b) => !num(b) ? E("read") : b.c ? sc(a, 1 / b.c) : E("zero");
  const atom = () => { const k = T[p++]; if(k == null) E("read"); if(k === "("){ const v = expr(); if(T[p++] !== ")") E("read"); return v; } if(k === "-") return sc(atom(), -1); if(k === "+") return atom(); if(/^[\d.]/.test(k)) return K(parseFloat(k)); if(k === "x") return { x:1, y:0, c:0 }; if(k === "y") return { x:0, y:1, c:0 }; return E(/^[a-z]$/.test(k) ? "let" : "read"); };
  const term = () => { let v = atom(); while(p < T.length){ const k = T[p]; if(k === "*"){ p++; v = mul(v, atom()); } else if(k === "/"){ p++; v = div(v, atom()); } else if(k === "(" || /^[a-z\d.]/.test(k)){ if(/^[\d.]/.test(k) && /^[\d.]/.test(T[p - 1])) E("read"); v = mul(v, atom()); } else break; } return v; };
  const expr = () => { let v = term(); while(T[p] === "+" || T[p] === "-"){ const s = T[p++] === "+" ? 1 : -1; v = add(v, term(), s); } return v; };
  const v = expr(); if(p < T.length) E("read"); return v;
}
function readEq(raw){
  let t = String(raw == null ? "" : raw).toLowerCase().replace(CLEAN_MINUS, "-").replace(/[\u00a0\u2009\u202f]/g, " ").replace(/[×·∙⋅]/g, "*").replace(/÷/g, "/").replace(/[½⅓⅔¼¾⅕⅖⅗⅘⅙⅚⅛⅜⅝⅞]/g, c => { const [n, d] = VULG[c]; return `(${n}/${d})`; }).trim(); if(!t) return { err:"empty" };
  if(/[²³^]/.test(t)) return { err:"pow" }; const S2 = t.split("="); if(S2.length < 2) return { err:"eq" }; if(S2.length > 2) return { err:"two" }; if(!S2[0].trim() || !S2[1].trim()) return { err:"read" };
  try{ const a = linOf(S2[0]), b = linOf(S2[1]), A = a.x - b.x, B = a.y - b.y, C = a.c - b.c; if(Math.abs(B) < 1e-12) return { err:"noy" }; return { m:r10(-A / B), b:r10(-C / B) }; } catch(e){ if(e && e.c) return { err:e.c }; throw e; }
}
/* what sort of slip: the start and the step changed over, y = x + 3 for y = 3x + …, figure 1 taken for the start, the wrong direction */
const EQX = (o, m, b, slips) => EQNQ(o, { m, b }, slips), eqHint = s => { const L = s.L, z = eqv(L.m, 2) && eqv(L.b, 1); return `Any way round: ${NW(z ? "y = 4x + 5" : "y = 2x + 1")} or ${NW(z ? "y = 5 + 4x" : "y = 1 + 2x")}.`; };
function eqSay(A, B, s){
  const { m, b } = A, sm = eqv(B.m, m), sb = eqv(B.b, b), y1 = r6(m + b), W0 = s && s.w0 || `Put ${xe(0)} in: that gives ${vs(B.b, 3)}.`;
  if(sm && eqv(B.b, y1)) return `The step is right. But ${vs(y1, 3)} goes with ${xe(1)}. The start goes with ${xe(0)}, one step back.`;
  if(sm) return `The step is right. Check the start. ${W0}`; if(m !== b && eqv(B.m, b) && eqv(B.b, m)) return `The start and the step have changed places. The number that multiplies ${X_} is the step.`;
  if(eqv(B.m, 1) && eqv(B.b, m)) return `That adds ${vs(m, 3)} to every ${X_}, once. When ${X_} goes up by 1, ${Y_} has to go up by ${vs(m, 3)}, so ${X_} is multiplied by ${vs(m, 3)}.`;
  if(sb && eqv(B.m, -m)) return `The start is right. But ${Y_} goes ${upD(m)} as ${X_} grows, not ${upD(-m)}.`; if(sb) return `The start is right. Check the step: when ${X_} goes up by 1, how much does ${Y_} change?`;
  if(eqv(B.m, -m) && eqv(B.b, -b)) return "Every sign has been turned round. Try the equation with one of the points."; return "";
}
function markEqn(it, s){
  if(empty(s.vals[0])) return { invalid:EQM.empty }; const r = readEq(s.vals[0]);
  if(r.err === "eq"){ const z = readEq("y=" + s.vals[0]); if(!z.err && eqv(z.m, s.L.m) && eqv(z.b, s.L.b)) return { nudge:"That is the right side of it. Now make it an equation: start with y =." }; }
  if(r.err) return { invalid:EQM[r.err] }; if(eqv(r.m, s.L.m) && eqv(r.b, s.L.b)) return { ok:true, marks:[true] };
  if(eqv(r.m, 0) && s.L.m) return { invalid:EQM.nox }; const sl = (s.slips || []).find(z => eqv(z[0], r.m) && eqv(z[1], r.b)), msg = sl ? sl[2] : eqSay(s.L, r, s); return { ok:false, marks:[false], fix:`${msg}${msg ? " " : ""}${s.why()}` };
}
/* ---------- the wrong equations people write for y = mx + b, each with its reason ---------- */
function eqWrong(m, b, o){
  o = o || {}; const E = (M_, B_) => eqP(M_, B_, o), y1 = r6(m + b), say = (M_, B_) => eqSay({ m, b }, { m:M_, b:B_ }), L = [];
  if(m !== b && b > 0 && m > 0) L.push([E(b, m), say(b, m)]); if(m > 0) L.push([E(1, m), say(1, m)]); if(b) L.push([E(m, y1), say(m, y1)]); if(m < 0) L.push([E(-m, b), say(-m, b)]); if(m < 0 && b > 0) L.push([E(-m, -b), `That takes ${vs(b)} away from ${sideW(-m)}. It is the other way round: start with ${vs(b)} and take away.`]);
  L.push([E(m, r6(b + (m < 0 ? -m : m) + (b ? 0 : 1))), say(m, r6(b + Math.abs(m)))], [E(m, r6(b - 1) || 1), say(m, r6(b - 1) || 1)], [E(m + (m > 0 ? 1 : -1), b), say(m + (m > 0 ? 1 : -1), b)]); const k = eqT_(m, b, o); return L.filter(z => plainM(z[0]) !== k);
}
const eqT_ = (m, b, o) => plainM(eqP(m, b, o)), sideW = m => `<span class="nw">${LP.side(m, 0)}</span>`;
/* ---------- how the start and the step show in each of the five ---------- */
const HOWW = (m, b, k, w) => ({ pat:`The first number is ${BS(vs(b))}, so that is the start. Each jump is ${OS(sgn(m))}, so that is the step.`, tab:`Under ${xe(0)} there is ${BS(vs(b))}: the start. Each time ${X_} goes up by 1, ${Y_} goes ${OS(stW(m))}: the step.`, prs:`In ${pH([0, b])}, ${X_} is 0, so the start is ${BS(vs(b))}. Each time ${X_} goes up by 1, ${Y_} goes ${OS(stW(m))}.`, lin:`The line crosses the ${Y_}-axis at ${BS(vs(b))}: the start. ${w > 1 ? `Go ${w} across, and it goes ${stW(r6(w * m))}. For 1 across that is ${OS(vs(m))}: the step.` : `Go 1 across, and it goes ${OS(stW(m))}: the step.`}` })[k];
/* ---------- things to tap ---------- */
/* the columns of a table */
const tabPk = (xs, ys, o) => { o = o || {}; const w = o.w || 58, h = 44, hw = 42; return { W:hw + xs.length * w + 12, H:2 * h + 14, bg:`<rect x="6" y="6" width="${hw + xs.length * w}" height="${2 * h}" rx="8" fill="#f8fafc" stroke="#94a3b8" stroke-width="1.6"/>`, C:xs.map((x, i) => ({ x:6 + hw + i * w, y:6, w, h:2 * h, r:6, al:`${vs(x)} and ${typeof ys[i] === "number" ? vs(ys[i]) : "a number that isn’t shown"}` })), top:i => txG(6 + hw + (i + .5) * w, 35, vs(xs[i]), 20, COLF.mut) + txG(6 + hw + (i + .5) * w, 35 + h, typeof ys[i] === "number" ? vs(ys[i]) : ys[i], 21, COLF.ink) + (i ? "" : txG(6 + hw / 2, 35, "x", 20, COLF.line, "middle", "itv") + txG(6 + hw / 2, 35 + h, "y", 20, COLF.line, "middle", "itv") + `<path d="M${6 + hw} 6v${2 * h}" stroke="#94a3b8" stroke-width="1.6"/>`) }; };
/* the numbers of a pattern, with their figures under them */
const seqPk = (L, o) => { o = o || {}; const G = rowPk(L.map(v => vs(v)), { w:o.w || 62, h:46, g:8, fs:23 }), f = o.from || 0; return Object.assign(G, { H:G.H + 18, bg:L.map((v, i) => txG(G.C[i].x + G.C[i].w / 2, 70, i ? f + i : `Figure ${f}`, 13, COLF.mut, "middle", "ui")).join("") }); };
/* pairs */
const prsPk = (L, o) => rowPk(L.map(p => LP.ptT(p)), Object.assign({ w:88, h:46, g:8, fs:20, per:4 }, o));
/* pieces of an equation: [["y", 0], ["= ", 0], ["3", 1], …]; only the ones marked 1 can be tapped */
const eqPk = (T, o) => { const fs = 34, ws = T.map(t => Math.max(chW(t[0], fs) + 12, t[1] ? 44 : 10)); let x = 8; const X = ws.map(w => { const a = x; x += w + 4; return a; }), C = [], bg = T.map((t, i) => t[1] ? "" : txG(X[i] + ws[i] / 2, 46, t[0], fs, COLF.ink, "middle", /[xy]/.test(t[0]) ? "itv" : "")).join(""), at = []; T.forEach((t, i) => { if(t[1]){ C.push({ x:X[i], y:8, w:ws[i], h:52, r:10, al:t[0] }); at.push(i); } }); return { W:x + 4, H:68, bg, C, top:k => txG(C[k].x + C[k].w / 2, 46, T[at[k]][0], fs, COLF.ink, "middle", /[xy]/.test(T[at[k]][0]) ? "itv" : "") }; };
/* one thing to tap: whys[i] says why another one is wrong */
const TAP1 = (o, G, sol, whys, z) => PKQ(o, Object.assign({ G, sol:[sol], one:true, max:1, how:"Tap one of them.", what:["one", "of them"], none:"Tap one of them first.", chk:on => on[0] === sol ? true : (whys && (whys[on[0]] || whys.d)) || "Not that one." }, z || {}));
/* ---------- plotting: the plane of a line, and the check of points that have to be on it ---------- */
const plW = (L, xr, o) => LP.win(L, xr, Object.assign({ W:400, H:330 }, o));
const onLn = (m, b, P) => P.every(p => eqv(yv(m, b, p[0]), p[1]));
/* two points of a line: any two that fit */
function lineTo(o, m, b, W, z){
  const S0 = [], [x0, x1, y0, y1] = W.win; for(let x = x0; x <= x1; x++){ const y = yv(m, b, x); if(y >= y0 && y <= y1 && isInt(y / (W.snap ? W.snap[1] : W.yg))) S0.push([x, y]); } if(S0.length < 2) return null; const ans = [S0.find(p => p[0] === 0) || S0[0], S0.filter(p => p[0] !== 0).slice(-1)[0]];
  return PLOTQ(o, W, 2, P => { if(onLn(m, b, P)) return true; const [p, q] = P[0][0] <= P[1][0] ? P : [P[1], P[0]], bad = P.filter(r => !eqv(yv(m, b, r[0]), r[1])); if(p[0] === q[0]) return `Your line goes straight up. In this rule every ${X_} has only one ${Y_}.`; const M_ = (q[1] - p[1]) / (q[0] - p[0]), B_ = p[1] - M_ * p[0], s = eqSay({ m, b }, { m:r10(M_), b:r10(B_) }); return bad.length === 1 && !s ? `${pH(bad[0])} isn’t on it: when ${xe(bad[0][0])}, ${Y_} is ${nP(yv(m, b, bad[0][0]))}.` : `Your line is ${isInt(r6(M_ * 4)) && isInt(r6(B_ * 4)) ? eqP(r6(M_), r6(B_)) : "a different one"}. ${s}`; }, ans, Object.assign({ join:"line", ansDraw:(g, line, thr) => { const C = clipLine({ m:{ v:m }, c:{ v:b } }, W.win); return C ? line(C, PLN.green) : ""; } }, z || {}));
}
/* the choices are small graphs: L = [[{ m, b }, why not]…], the right one first */
const grOpts = (L, W, o) => L.map((z, i) => [{ svg:LP.small(z[0], W, Object.assign({ aria:"A graph" }, o)), name:`a line that crosses the y-axis at ${vs(z[0].b)} and goes ${z[0].m ? stW(z[0].m) : "level"} for each 1 across` }, z[1]]);
/* a story for a line, used in more than one paper */
/* what y is in a story, as words */
const YNM = T => { const y = T.y.replace(/ \(.*/, ""); return { water:"amount of water", savings:"amount of money", battery:"battery level" }[y] || y; }, YUN = T => T.d ? `${YNM(T)} in dollars` : T.u === "%" ? `${YNM(T)}, as a percentage` : `${YNM(T)} in ${T.u === "L" ? "litres" : "centimetres"}`;
const mny = v => isInt(v) ? vs(v) : v.toFixed(2); /* money: $4, and $0.50 */
const STY = [{ t:"A plant", s:(m, b) => `A plant is ${b} cm tall. It grows ${vs(m)} cm every week.`, x:"weeks", y:"height (cm)", st:"how tall it is to begin with", sp:"how much it grows each week", u:"cm" }, { t:"A taxi", s:(m, b) => `A taxi costs $${b} to get in, and $${mny(m)} for every kilometre.`, x:"kilometres", y:"cost ($)", st:"what it costs to get in", sp:"the cost of each kilometre", d:1 }, { t:"Saving", s:(m, b) => `${pick(PEOPLE)} has $${b}, and saves $${mny(m)} every week.`, x:"weeks", y:"savings ($)", st:"the money there is to begin with", sp:"how much is saved each week", d:1 }, { t:"A tank", s:(m, b) => `A tank has ${b} L in it. A tap adds ${vs(m)} L every minute.`, x:"minutes", y:"water (L)", st:"the water there is to begin with", sp:"how much is added each minute", u:"L" }, { t:"A gym", s:(m, b) => `A gym costs $${b} to join, and $${mny(m)} for every visit.`, x:"visits", y:"cost ($)", st:"what it costs to join", sp:"the cost of each visit", d:1 }];
const STD = [{ t:"A candle", s:(m, b) => `A candle is ${b} cm tall. It burns down ${vs(-m)} cm every hour.`, x:"hours", y:"height (cm)", st:"how tall it is to begin with", sp:"how much burns away each hour", u:"cm" }, { t:"A tank", s:(m, b) => `A tank has ${b} L in it, and loses ${vs(-m)} L every minute.`, x:"minutes", y:"water (L)", st:"the water there is to begin with", sp:"how much is lost each minute", u:"L" }, { t:"A phone", s:(m, b) => `A phone is at ${b}%. It loses ${vs(-m)}% every hour.`, x:"hours", y:"battery (%)", st:"how full it is to begin with", sp:"how much is used each hour", u:"%" }];
/* one of two makers, by chance */
const or2 = (f, g) => Object.assign(level => (half() ? f(level) || g(level) : g(level) || f(level)), { two:[f, g] });
/* the two numbers of an equation, in their places */
const eqF = (m, b) => [Fn(m, { al:"The number that multiplies x", w:"sm", neg:true }, [[b, "That is the start: how many there are in figure 0. It goes on its own."], [r6(m + b), "That is figure 1. How many are added each time?"]]), Fn(b, { al:"The number on its own", w:"sm", neg:true }, [[m, `That is the step. It multiplies ${LP.X}.`], [r6(m + b), "That is figure 1. The start is figure 0, one step back."]])];
const PRB = t => `<span class="prB">${t}</span>`;
/* =====================================================================
   POINTS ON THE PLANE. Every place has a name, also between the grid
   lines. Across first, then up or down.
   ===================================================================== */
const RT = v => rat(Math.round(v * 100), 100), P4 = [-5, 5, -5, 5], P1 = [0, 6, 0, 6], PTN = ["P", "A", "B", "Q", "T", "K"], hv = (a, b) => rnd(a * 2, b * 2) / 2, hfv = (a, b) => { let v; do v = hv(a, b); while(isInt(v)); return v; }, tnT = (a, b) => { let v; do v = rnd(a * 10, b * 10) / 10; while(isInt(v)); return v; };
const planeP = (win, o) => planeSVG(Object.assign({ win, sq:win[0] < 0 ? 31 : 42, fs:17 }, o)), PAIRT = lab => `<span class="nw">${lab ? `<span class="prL">${lab}</span>` : ""}${PRB("(")}@0@${PRB(",")}@1@${PRB(")")}</span>`;
/* a pair to type: across first */
const pairF = (p, L) => { const [x, y] = p, sw = !eqv(x, y); return [Fn(x, { al:"The first number", w:"sm", neg:true }, [sw ? [y, "The first number says how far across. You have the up-and-down number there."] : null, x ? [-x, x < 0 ? "Left of zero is negative." : "Right of zero is positive."] : null].concat((L && L[0]) || [])), Fn(y, { al:"The second number", w:"sm", neg:true }, [sw ? [x, "The second number says how far up or down. You have the across number there."] : null, y ? [-y, y < 0 ? "Below zero is negative." : "Above zero is positive."] : null].concat((L && L[1]) || []))]; };
/* the way from zero: across (teal), then up or down (purple), as in the tool */
const routeL = p => [p[0] ? { pts:[[0, 0], [p[0], 0]], c:PLN.teal, sw:4 } : null, p[1] ? { pts:[[p[0], 0], [p[0], p[1]]], c:PLN.purple, sw:4 } : null].filter(Boolean), planeR = (win, L, o) => planeP(win, Object.assign({ lines:L.flatMap(z => routeL(z[0])), pts:L.map(z => [z[0][0], z[0][1], z[1], z[2] || PLN.green]) }, o)), winFor = p => p[0] >= 0 && p[1] >= 0 ? P1 : P4;
const goW = p => { const [x, y] = p, a = x ? `${nP(Math.abs(x))} ${x < 0 ? "left" : "right"}` : "", b = y ? `${nP(Math.abs(y))} ${y < 0 ? "down" : "up"}` : ""; return a && b ? `${a}, then ${b}` : a || b; }, whyRd = (n, p) => `From zero, go ${goW(p)}. So it is <b>${n ? n : ""}${pH(p)}</b>.`;
const rdM = (level, p, o) => btQ({ tab:1, kind:"rd", l:LVE[level], p:p.map(RT), f:0 }, Object.assign({ start:"card", stop:isInt(p[0]) && isInt(p[1]) ? "card" : "zoom", only:["btw", "zoom", "tnT", "zoom2", "x", "y", "pair", "out"] }, o));
/* the part of the plane a point is in, two units wide, with tenths */
const lookAt = (p, g, o) => { const z = o && o.z || 1, a = Math.floor(p[0] / z - (half() ? .5 : 0)) * z, b = Math.floor(p[1] / z - (half() ? .5 : 0)) * z, w = 2 * z; return Object.assign({ look:46, win:[r6(a), r6(a + w), r6(b), r6(b + w)], xg:g, yg:g, bold:z, half:g * 5 < z ? z / 2 : 0, sq:g * 10 === z ? 15 : g * 5 === z ? 27 : 33, fs:16 }, o); };
/* ---------- read a point ---------- */
function ptRead(level){
  const n = "P"; let p, pic, q = `What are the coordinates of ${n}?`;
  if(level === "sweet"){ p = half() ? [rnd(1, 5), hfv(0, 5)] : [hfv(0, 5), rnd(1, 5)]; if(p[0] === p[1]) return null; pic = planeP(P1, { pts:[[p[0], p[1], n]] }); }
  else if(level === "mild"){ do p = [pick([hfv(-5, 5), rnd(-5, 5)]), hfv(-5, 5)]; while(!p[0] || Math.abs(p[0]) === Math.abs(p[1]) || p[0] > 0 && p[1] > 0); pic = planeP(P4, { pts:[[p[0], p[1], n]] }); }
  else if(level === "medium"){ do p = [tnT(-5, 5), tnT(-5, 5)]; while(Math.abs(p[0]) === Math.abs(p[1]) || p[0] > 0 && p[1] > 0); pic = planeSVG(lookAt(p, .1, { pts:[[p[0], p[1], n]] })); q += " Every small square is 0.1 wide."; }
  else { const g = pick([.2, .25, .01]), z = g === .01 ? .1 : 1, u = () => { let v; do v = r6(rnd(-5 / g, 5 / g) * g); while(isInt(r6(v / z))); return v; }; do p = [u(), u()]; while(Math.abs(p[0]) === Math.abs(p[1]) || p[0] > 0 && p[1] > 0); pic = planeSVG(lookAt(p, g, { pts:[[p[0], p[1], n]], z })); q += " Work out what each small square is worth first."; }
  /* counting back from the wrong whole number: −3.3 read as −2.7 … */
  const mir = v => v < 0 && !isInt(v) ? r6(2 * Math.floor(v) + 1 - v) : null, up1 = v => isInt(v) ? null : r6(v < 0 ? v - 1 : v + 1), L = p.map((v, i) => [[mir(v), `${nP(v)} is further ${i ? "down" : "left"} than ${vs(Math.ceil(v))}. Count from ${vs(Math.ceil(v))}, away from zero.`], [up1(v), `Which two whole numbers is it between, ${i ? "up and down" : "across"}?`]]);
  return NUMQ(rdM(level, p, { cat:"pl-read", key:"r" + p, q, pic, same:false, calc:false, why:() => whyRd(n, p) }), pairF(p, L), PAIRT(n));
}
/* ---------- plot a point ---------- */
const plotSay = (p, q) => { const [x, y] = p, [a, b] = q; if(eqv(a, y) && eqv(b, x)) return `That is ${pH(q)}. The first number says how far across, so go across first.`; const s = []; if(!eqv(a, x)) s.push(eqv(a, -x) ? `${nP(x)} is to the ${x < 0 ? "left" : "right"} of zero.` : `Across: you are at ${nP(a)}, not ${nP(x)}.`); if(!eqv(b, y)) s.push(eqv(b, -y) ? `${nP(y)} is ${y < 0 ? "below" : "above"} zero.` : `Up and down: you are at ${nP(b)}, not ${nP(y)}.`); return s.join(" "); };
const plotQ1 = (o, p, plane, z) => PLOTQ(o, plane, 1, P => eqv(P[0][0], p[0]) && eqv(P[0][1], p[1]) ? true : plotSay(p, P[0]), [p], z);
function ptPlot(level){
  const n = pick(PTN); let p, pl;
  if(level === "sweet"){ p = half() ? [rnd(1, 5), hfv(0, 5)] : [hfv(0, 5), rnd(1, 5)]; if(p[0] === p[1]) return null; pl = { win:P1, sq:42, fs:13, snap:[.5, .5] }; }
  else if(level === "mild"){ do p = [hfv(-5, 5), pick([hfv(-5, 5), rnd(-5, 5)])]; while(!p[1] || Math.abs(p[0]) === Math.abs(p[1]) || p[0] > 0 && p[1] > 0); pl = { win:P4, sq:32, fs:13, snap:[.5, .5] }; }
  else if(level === "medium"){ do p = [tnT(-5, 5), tnT(-5, 5)]; while(Math.abs(p[0]) === Math.abs(p[1]) || p[0] > 0 && p[1] > 0); pl = lookAt(p, .1, { snap:[.1, .1] }); }
  else { const g = pick([.2, .25]), u = () => { let v; do v = r6(rnd(-4 / g, 4 / g) * g); while(isInt(v)); return v; }; do p = [u(), u()]; while(Math.abs(p[0]) === Math.abs(p[1]) || p[0] > 0 && p[1] > 0); pl = lookAt(p, g, { snap:[g, g] }); }
  return plotQ1({ cat:"pl-plot", key:"p" + p, q:`Put ${NW(n + ptT_(p))} on the grid.`, why:() => `From zero, go ${goW(p)}.` }, p, pl, pl.look ? {} : { ansDraw:(g, line) => routeL(p).map(z => line(z.pts, z.c)).join("") });
}
/* ---------- which square is it in? ---------- */
function ptBtw(level){
  const W = level === "sweet" ? [0, 5, 0, 5] : [-4, 4, -4, 4], N_1 = W[1] - W[0], g = v => level === "sweet" ? pick([hfv(0, 5), tnT(0, 5)]) : level === "mild" ? pick([hfv(-4, 4), tnT(-4, 4)]) : r6(tnT(-4, 4) + (level === "spicy" ? pick([.04, .07, -.03]) : 0)); let p; do p = [g(), g()]; while(p.some(isInt) || p.some(v => v < W[0] || v > W[1]) || level !== "sweet" && p[0] > 0 && p[1] > 0 || Math.floor(p[0]) === Math.floor(p[1]));
  const u = level === "sweet" ? 46 : 36, l = 34, G1 = { W:l + N_1 * u + 26, H:N_1 * u + 46, bg:"", C:[], top:() => "" }, X = v => l + (v - W[0]) * u, Yv = v => 18 + (W[3] - v) * u, XY = []; for(let j = N_1 - 1; j >= 0; j--) for(let i = 0; i < N_1; i++){ XY.push([W[0] + i, W[2] + j]); G1.C.push({ x:X(W[0] + i), y:Yv(W[2] + j + 1), w:u, h:u, al:`the square from ${W[0] + i} to ${W[0] + i + 1} across, and from ${W[2] + j} to ${W[2] + j + 1} up` }); }
  let t = `<path d="M${X(W[0])} ${Yv(0)}H${X(W[1]) + 11}M${X(0)} ${Yv(W[2])}V${Yv(W[3]) - 11}" fill="none" stroke="#0f172a" stroke-width="2.6"/>` + txG(X(W[1]) + 17, Yv(0) - 6, "x", 17, COLF.line, "middle", "itv") + txG(X(0) + 13, Yv(W[3]) - 4, "y", 17, COLF.line, "middle", "itv"); for(let v = W[0]; v <= W[1]; v++){ if(v || level === "sweet") t += txG(X(v), Yv(0) + 17, vs(v), 18, COLF.mut, "middle", "halo"); if(v) t += txG(X(0) - 7, Yv(v) + 5, vs(v), 18, COLF.mut, "end", "halo"); }
  G1.top = i => i ? "" : t; const f = p.map(Math.floor), sol = XY.findIndex(q => q[0] === f[0] && q[1] === f[1]), bw = v => `between ${vs(Math.floor(v))} and ${vs(Math.floor(v) + 1)}`;
  return PKQ({ cat:"pl-btw", key:"b" + p, q:`${pH(p)} isn’t on a grid line. Tap the square that it is in.`, why:() => `${nP(p[0])} is ${bw(p[0])}, and ${nP(p[1])} is ${bw(p[1])}.` }, { G:G1, sol:[sol], one:true, max:1, big:level === "sweet" ? 1.45 : 1.4, how:"Tap a square.", what:["square", "squares"], none:"Tap a square first.", chk:on => { const q = XY[on[0]]; if(on[0] === sol) return true; if(q[0] === f[1] && q[1] === f[0]) return "You have gone up first. The first number says how far across."; const m = []; [0, 1].forEach(i => { if(q[i] !== f[i]) m.push(`${i ? "Up and down" : "Across"}, that square is ${bw(q[i] + .5)}.${p[i] < 0 && q[i] === f[i] + 1 ? ` ${nP(p[i])} is on the other side of ${vs(f[i] + 1)}: further from zero.` : ""}`); }); return m.join(" "); } });
}
/* ---------- which way do we go? ---------- */
function ptWay(level){
  if(level === "sweet"){ const p = half() ? [rnd(2, 5), hfv(0, 5)] : [hfv(1, 6), rnd(1, 4)]; if(p[0] === p[1]) return null; const g = (a, b, w) => `${nP(a)} across, then ${nP(b)} ${w || "up"}`; return CH({ cat:"pl-way", key:"w" + p, q:`Start at zero. How do you get to ${pH(p)}?`, pic2:planeR(P1, [[p, ""]]), why:() => `The first number is across, and the second is up: <b>${g(p[0], p[1])}</b>.` }, [[g(p[0], p[1])], [g(p[1], p[0]), `That gets you to ${pH([p[1], p[0]])}. The first number is across.`], [g(p[0], r6(p[0] + p[1])), `Both numbers count from zero. Go up ${nP(p[1])}, not ${nP(p[1])} more than ${nP(p[0])}.`]], 3); }
  if(level === "medium"){ const [a, b] = [tnT(1, 5), tnT(1, 5)]; if(a === b) return null; const s = pick([[-1, 1], [1, -1], [-1, -1]]), D = (x, y) => `${x < 0 ? "left" : "right"} of the ${Y_}-axis and ${y < 0 ? "below" : "above"} the ${X_}-axis`, O_ = [[1, 1], [-1, 1], [1, -1], [-1, -1]].filter(z => z[0] !== s[0] || z[1] !== s[1]), rt = [s[0] * a, s[1] * b]; return CH({ cat:"pl-way", key:"q" + rt, q:`A point is ${D(...s)}. Which one could it be?`, pic2:planeR(P4, [[rt, ""]]), why:() => `${s[0] < 0 ? "Left of zero, the first number is negative" : "Right of zero, the first number is positive"}, and ${s[1] < 0 ? "below zero the second one is negative" : "above zero the second one is positive"}.` }, [[pH(rt)]].concat(O_.map(z => [pH([z[0] * a, z[1] * b]), `That one is ${D(...z)}.`])), 4); }
  const s = pick([[-1, 1], [1, -1]]), D = z => `${z[0] < 0 ? "Left" : "Right"} of the ${Y_}-axis, and ${z[1] < 0 ? "below" : "above"} the ${X_}-axis`, a = LV("a"), b = LV("b"), W_ = [[-1, 1], [1, -1], [1, 1], [-1, -1]], rt = [s[1], s[0]];
  return CH({ cat:"pl-way", key:"ab" + s, q:`${a} is ${s[0] < 0 ? "negative" : "positive"} and ${b} is ${s[1] < 0 ? "negative" : "positive"}. Where is the point ${NW(`(${b}, ${a})`)}?`, pic:"", why:() => `Across comes first. In ${NW(`(${b}, ${a})`)} that is ${b}, which is ${rt[0] < 0 ? "negative, so go left" : "positive, so go right"}. Then ${a} is ${rt[1] < 0 ? "negative, so go down" : "positive, so go up"}.` }, [[D(rt)]].concat(W_.filter(z => z.join() !== rt.join()).map(z => [D(z), z.join() === s.join() ? `That is where ${NW(`(${a}, ${b})`)} is. Look which letter comes first.` : "Take the two signs one at a time, across first."])), 4);
}
/* ---------- the same place? ---------- */
function ptSame(level){
  const a = rnd(1, 5), b = pick([1, 2, 3, 4, 5].filter(v => v !== a)), T = pick([[1.5, "1½"], [2.5, "2½"], [0.5, "½"], [3.5, "3½"], [4.5, "4½"]]), sw = [`${pH([a, b])} and ${pH([b, a])}`, "n", `${pH([a, b])} is ${a} across. ${pH([b, a])} is ${b} across.`], eq = [`${pH([a, a])}, and ${pH([a, a])} the other way round`, "y", "Both numbers are the same, so swapping them changes nothing."], hf = [`${pH([T[0], b])} and ${NW(`(${T[1]}, ${b})`)}`, "y", `${T[0]} and ${T[1]} are the same number.`], ze = [`${NW(`(${a}, 2.5)`)} and ${NW(`(${a}, 2.50)`)}`, "y", "2.5 and 2.50 are the same number."], z5 = [`${NW(`(1.5, ${a})`)} and ${NW(`(1.05, ${a})`)}`, "n", "1.05 is only just past 1. 1.5 is halfway to 2."], sg = [`${pH([-a, b])} and ${pH([a, -b])}`, "n", "One is left and up. The other is right and down."], ax = [`${pH([0, b])} and ${pH([b, 0])}`, "n", `One is on the ${Y_}-axis, and the other is on the ${X_}-axis.`];
  const L = shuffle(level === "sweet" ? [sw, eq, half() ? hf : ze] : [pick([sw, ax]), pick([hf, eq]), pick([z5, sg]), ze]); return SORTQ({ cat:"pl-way", key:"same", keep:true, q:"Do they name the same place?", nudge:"Go across first each time, and see where you land.", why:() => whyN(L.map(z => z[2])) }, L.map(z => [z[0], z[1]]), [["y", "The same"], ["n", "Different"]]);
}
/* ---------- on an axis ---------- */
function ptAxis(level){
  if(level === "sweet" || level === "mild" && half()){ const a = rnd(2, 5), y = half(), n = level === "mild" ? -a : a, rt = y ? [0, n] : [n, 0], ot = y ? [n, 0] : [0, n], A = y ? Y_ : X_, B = y ? X_ : Y_; return CH({ cat:"pl-axis", key:"ax" + y + n, q:`Which point is on the ${A}-axis?`, pic2:planeP(n < 0 ? P4 : P1, { pts:[[rt[0], rt[1], ptT_(rt), PLN.green], [ot[0], ot[1], ptT_(ot), PLN.red, 6, -9]] }), why:() => `Everywhere on the ${A}-axis, ${B} is 0. So it is <b>${pH(rt)}</b>.` }, [[pH(rt)], [pH(ot), `There ${A} is 0. That one is on the ${B}-axis.`], [pH([n, n]), "Neither number is 0, so it isn’t on an axis."], [pH(y ? [1, n] : [n, 1]), `Close, but it is 1 away from the ${A}-axis.`]], 4); }
  if(level === "mild"){ const a = () => pick([-1, 1]) * hfv(0, 5), L = shuffle([[[a(), 0], "x"], [[0, a()], "y"], [[a(), a()], "n"], [half() ? [0, rnd(1, 5)] : [-rnd(1, 5), 0], null]]); L.forEach(z => { if(!z[1]) z[1] = z[0][0] ? "x" : "y"; }); return SORTQ({ cat:"pl-axis", key:"axs", keep:true, q:"Where is each point?", nudge:"If the first number is 0, you don’t go across at all.", why:() => whyN(L.map(([p, k]) => k === "n" ? `${pH(p)}: neither number is 0.` : `${pH(p)}: ${k === "x" ? Y_ : X_} is 0, so it is on the ${k === "x" ? X_ : Y_}-axis.`)) }, L.map(z => [pH(z[0]), z[1]]), [["x", `On the ${X_}-axis`], ["y", `On the ${Y_}-axis`], ["n", "On neither"]]); }
  const k = rnd(2, 9), c = pick([2, 3, 4]), y = half(), a = LV("a"), big = c * k, o = pick([-3, 2, 5, -6]), ex = `${c}${a} ${MINUS} ${big}`, A = y ? Y_ : X_, B = y ? X_ : Y_;
  return NUMQ({ cat:"pl-axis", key:"axa" + k + c, q:`The point ${NW(y ? `(${ex}, ${vs(o)})` : `(${vs(o)}, ${ex})`)} is on the ${A}-axis. What is ${a}?`, pic:"", calc:false, why:() => `On the ${A}-axis, ${B} is 0. So ${NW(`${ex} = 0`)}, and ${NW(`${a} = <b>${k}</b>`)}.` }, [Fn(k, { al:"The value of a", w:"sm" }, [[big, `That makes ${NW(ex)} equal to ${vs(c * big - big)}. It has to be 0.`], [0, `If ${a} is 0, then ${NW(ex)} is ${vs(-big)}, not 0.`]])], `<span class="nw">${a} = @0@</span>`);
}
/* ---------- the fourth corner ---------- */
function ptRect(level){
  const v = level === "sweet" ? () => rnd(0, 6) : level === "mild" ? () => hv(-4, 4) : level === "medium" ? () => tnT(-4, 4) : () => pick([hfv(-5, 5), rnd(-5, 5)]); let x1, x2, y1, y2; do { x1 = v(); x2 = v(); y1 = v(); y2 = v(); } while(x2 - x1 < 2 || y2 - y1 < 1.5 || level !== "sweet" && (x1 >= 0 || y1 >= 0 || x2 <= 0 || y2 <= 0) || level === "sweet" && x1 === y1);
  if(level === "spicy"){ const w = r6(x2 - x1), h = r6(y2 - y1); if(w === h) return null; return NUMQ(btQ({ tab:2, kind:"rc", l:"spicy", r:[x1, x2, y1, y2].map(RT), w:2 }, { cat:"pl-rect", key:"rc" + x1 + y1, q:`A rectangle has corners at ${pH([x1, y1])}, ${pH([x2, y1])} and ${pH([x2, y2])}. How wide is it, and how high?`, start:"card", stop:"put", only:["put", "dx", "dy", "see"], stepT:{ put:["Three corners", "How far is each side from zero?"] }, calc:true, why:() => `Across, from ${nP(x1)} to 0 is ${nP(-x1)}, and from 0 to ${nP(x2)} is ${nP(x2)}: <b>${nP(w)}</b>. Up, ${nP(-y1)} and ${nP(y2)} make <b>${nP(h)}</b>.` }), [Fn(w, { al:"How wide", w:"sm", unit:"units" }, [[r6(x2 + x1), "One corner is left of zero and the other is right of it. How far is each one from zero?"], [r6(Math.abs(x2 + x1)), "One corner is left of zero and the other is right of it. How far is each one from zero?"]]), Fn(h, { al:"How high", w:"sm", unit:"units" }, [[r6(Math.abs(y2 + y1)), "One corner is below zero and the other is above it. How far is each one from zero?"]])], `${LB("Wide:")} @0@|${LB("High:")} @1@`); }
  const w = rnd(0, 3), C = [[x1, y2], [x2, y2], [x2, y1], [x1, y1]], N3 = ["A", "B", "C"], D = C[(w + 3) % 4], K = [0, 1, 2].map(i => C[(w + i) % 4]), mid = [(x1 + x2) / 2, (y1 + y2) / 2], lb = p => [p[0], p[1], N3[K.indexOf(p)], PLN.blue, p[0] < mid[0] ? -9 : 9, p[1] < mid[1] ? 17 : -7], pic = level === "medium" ? "" : planeP(level === "sweet" ? P1 : P4, { pts:K.map(lb), lines:[{ pts:K, c:PLN.blue, sw:2.4 }] });
  return NUMQ(btQ({ tab:2, kind:"rc", l:LVE[level], r:[x1, x2, y1, y2].map(RT), w }, { cat:"pl-rect", key:"r4" + x1 + y1 + w, q:`${NW("A" + ptT_(K[0]))}, ${NW("B" + ptT_(K[1]))} and ${NW("C" + ptT_(K[2]))} are three corners of a rectangle. Where is the fourth corner, D?`, pic, same:false, start:"card", stop:"put", only:["put", "dx", "dy", "see"], stepT:{ put:["Three corners", "D makes the rectangle. Which corner is it straight above or below? Which one is it level with?"] }, calc:false, why:() => `D is straight ${K[2][0] === D[0] ? `above or below C, so ${X_} is ${nP(D[0])}. It is straight across from A, so ${Y_} is ${nP(D[1])}` : `above or below A, so ${X_} is ${nP(D[0])}. It is straight across from C, so ${Y_} is ${nP(D[1])}`}. D is <b>${pH(D)}</b>.` }), pairF(D, [[[D[0] === x1 ? x2 : x1, "Which corner is straight above or below D?"]], [[D[1] === y1 ? y2 : y1, "Which corner is straight across from D?"]]]), PAIRT("D"));
}
const ptT_ = p => LP.ptT(p);
/* ---------- scales ---------- */
function ptScale(level){
  if(level === "spicy"){ const hi = pick([28, 34, 45, 43, 38]), lo = -pick([12, 21, 26, 17]), P = [[pick([-3, -4]), hi], [2, lo], [5, rnd(-9, 9)]], R = g => Math.ceil(hi / g) + Math.ceil(-lo / g), G2 = [1, 2, 5, 10].map(g => [g, R(g)]), ok = G2.find(z => z[1] <= 16)[0]; if(G2.filter(z => z[1] <= 16 && z[1] >= 9).length > 1) return null; return CH({ cat:"pl-scale", key:"fit" + hi + lo, keep:true, q:`${pH(P[0])}, ${pH(P[1])} and ${pH(P[2])} have to fit on a grid that is 16 squares high. How much should each square be worth, up the ${Y_}-axis?`, pic:"", why:() => `From ${vs(lo)} to ${hi} is ${hi - lo}. With ${ok} for each square it takes ${R(ok)} squares, so it fits, and the points are as far apart as they can be.`, right:[1, 2, 5, 10].indexOf(ok) }, G2.map(([g, r]) => [String(g), g === ok ? null : r > 16 ? `Then it takes ${r} squares, and there are only 16.` : `It fits, but it uses only ${r} of the 16 squares, so everything is squashed together.`]), 4); }
  const sx = level === "medium" ? 1 : 2, sy = level === "medium" ? pick([5, 10]) : 2, odd = level !== "sweet", N_1 = level === "sweet" ? 6 : 5, win = level === "sweet" ? [0, 12, 0, 12] : [-5 * sx, 5 * sx, -5 * sy, 5 * sy], g = (s, o) => { let k; do k = rnd(level === "sweet" ? 1 : -4, level === "sweet" ? 5 : 4); while(!k); return r6((k + (o ? .5 : 0)) * s); }; let p; do p = [g(sx, false), g(sy, odd)]; while(Math.abs(p[0]) === Math.abs(p[1]) || !p[1] || level !== "sweet" && p[0] > 0 && p[1] > 0);
  const n = pick(PTN), sq = p.map((v, i) => r6(v / (i ? sy : sx)));
  return NUMQ(btQ({ tab:1, kind:"sc", l:"spicy", p:sq.map(RT), s:[sx, sy], ev:sx === sy ? 5 : 1 }, { cat:"pl-scale", key:"s" + p, q:`What are the coordinates of ${n}? Look at the numbers on ${level === "medium" ? "each axis" : "the axes"} first.`, pic:planeP(win, { xg:sx, yg:sy, sq:level === "sweet" ? 40 : 31, pts:[[p[0], p[1], n]] }), same:false, start:"card", stop:"card", only:["sq", "x", "y", "pair"], calc:false, why:() => `Up the ${Y_}-axis, every square is worth ${sy}${odd ? `, so half a square is ${nP(sy / 2)}` : ""}. ${n} is at <b>${pH(p)}</b>.` }), pairF(p, [[[sq[0], `That counts the squares. Each square across is worth ${sx}.`]], [[sq[1], `That counts the squares. Each square up is worth ${sy}.`], [r6(Math.floor(sq[1]) * sy + 1), `Halfway between ${vs(Math.floor(sq[1]) * sy)} and ${vs(Math.floor(sq[1]) * sy + sy)} isn’t 1 more: it is half of ${sy} more.`], [r6(Math.floor(sq[1]) * sy + .5), `Half a square is half of ${sy}, not 0.5.`]]]), PAIRT(n));
}
/* ---------- from clues ---------- */
function ptClue(level){
  if(level === "mild"){ const a = [rnd(-3, 3), rnd(-3, 3)], d = [pick([-1, 1]) * hfv(1, 4), pick([-1, 1]) * rnd(1, 4)], p = [r6(a[0] + d[0]), r6(a[1] + d[1])]; if(p.some(v => Math.abs(v) > 5 || !v) || Math.abs(p[0]) === Math.abs(p[1]) || a[0] === a[1]) return null; return NUMQ({ cat:"pl-clue", key:"c" + p, q:`A is at ${pH(a)}. From A, go ${nP(Math.abs(d[0]))} ${d[0] < 0 ? "left" : "right"} and ${nP(Math.abs(d[1]))} ${d[1] < 0 ? "down" : "up"} to get to P. Where is P?`, pic:planeP(P4, { pts:[[a[0], a[1], "A", PLN.blue]] }), calc:false, why:() => `Across: ${nP(a[0])} ${d[0] < 0 ? MINUS : "+"} ${nP(Math.abs(d[0]))} = ${nP(p[0])}. Up and down: ${nP(a[1])} ${d[1] < 0 ? MINUS : "+"} ${nP(Math.abs(d[1]))} = ${nP(p[1])}. P is <b>${pH(p)}</b>.` }, pairF(p, [[[d[0], "Start at A, not at zero."], [r6(a[0] - d[0]), `${d[0] < 0 ? "Left" : "Right"} makes the first number ${d[0] < 0 ? "smaller" : "bigger"}.`]], [[d[1], "Start at A, not at zero."], [r6(a[1] - d[1]), `${d[1] < 0 ? "Down" : "Up"} makes the second number ${d[1] < 0 ? "smaller" : "bigger"}.`]]]), PAIRT("P")); }
  let a, b; do { a = [rnd(-5, 4), rnd(-5, 5)]; b = [rnd(-4, 5), rnd(-5, 5)]; } while(b[0] - a[0] < 3 || (b[0] - a[0]) % 2 === 0 || (level === "medium" ? a[1] !== b[1] || !a[1] : Math.abs(a[1] - b[1]) < 2) || a[0] === a[1] || b[0] === b[1]); const p = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]; if(Math.abs(p[0]) === Math.abs(p[1]) || !p[0]) return null;
  const pic = pt => planeP(P4, { pts:[[a[0], a[1], "A", PLN.blue, -9, 17], [b[0], b[1], "B", PLN.blue]].concat(pt ? [[p[0], p[1], "M", PLN.green]] : []), lines:[{ pts:[a, b], c:PLN.blue, sw:2, dash:"5 4" }] });
  return NUMQ({ cat:"pl-clue", key:"h" + p, q:`A is ${pH(a)} and B is ${pH(b)}. M is exactly halfway between them. Where is M?`, pic:level === "medium" ? pic() : "", pic2:pic(1), calc:false, why:() => `Across, halfway between ${vs(a[0])} and ${vs(b[0])} is ${nP(p[0])}. ${a[1] === b[1] ? `A and B are both at ${vs(a[1])} up and down, and so is M` : `Up and down, halfway between ${vs(a[1])} and ${vs(b[1])} is ${nP(p[1])}`}. M is <b>${pH(p)}</b>.` }, pairF(p, [[[r6((b[0] - a[0]) / 2), `That is half of the distance. Now count it from ${vs(a[0])}.`], [a[0] + b[0], "That adds the two together. Halfway is half of that."]], [[r6(Math.abs(b[1] - a[1]) / 2), `That is half of the distance. Now count it from ${vs(Math.min(a[1], b[1]))}.`], [a[1] + b[1], "That adds the two together. Halfway is half of that."]]]), PAIRT("M"));
}
/* ---------- decimals in order ---------- */
const ORD4 = { mild:[["-2.5", "-1", "0.5", "2"], ["-3", "-1.5", "-0.5", "1"], ["-4.5", "-4", "0", "0.5"], ["-2", "-1.5", "1.5", "2"], ["-3.5", "-3", "-0.5", "0.5"]], medium:[["-2.4", "-2", "-1.6", "0.3"], ["-1.7", "-1.2", "-0.8", "0.9"], ["-3.1", "-2.9", "-0.4", "0.1"], ["-0.9", "-0.6", "0.2", "1.1"], ["-4.3", "-3.8", "-3.4", "3.6"]], spicy:[["-2.15", "-2.1", "-2.05", "-1.9"], ["-0.6", "-0.55", "-0.5", "-0.09"], ["-1.4", "-1.25", "-1.2", "-1.02"], ["-3.7", "-3.65", "-3.07", "-3"], ["-0.35", "-0.3", "-0.08", "0.05"]] };
function ptOrder(level){
  const T = pick(ORD4[level]), y = half(), L = shuffle(T).map(t => DN(t)), m = T.filter(t => t[0] === "-"); return BDQ({ cat:"pl-order", key:"o" + T[0] + T[1], q:`Four points have these <span class="nb">${y ? Y_ : X_}‑coordinates</span>. Tap them in order, starting with the one that is furthest ${y ? "down" : "to the left"}.`, why:() => `Below zero, the further from zero, the ${y ? "lower" : "further left"} it is: <b>${T.map(t => vs(+t, 3)).join(", ")}</b>.` }, { mode:"ord", L, ends:y ? ["lowest", "highest"] : ["left", "right"], whyO:(a, b) => { const x = a.q.v, z = b.q.v; return `${nP(x)} isn’t ${y ? "lower than" : "to the left of"} ${nP(z)}. ${x < 0 && z < 0 ? `${nP(z)} is further from zero.` : ""}`; } });
}
/* ---------- what do these points share? ---------- */
const RUL = [{ k:"eq", m:[1, 1], b:0, t:() => `${Y_} is the same as ${X_}` }, { k:"m1", m:[1, 1], b:1, t:() => `${Y_} is 1 more than ${X_}` }, { k:"m2", m:[1, 1], b:2, t:() => `${Y_} is 2 more than ${X_}` }, { k:"l1", m:[1, 1], b:-1, t:() => `${Y_} is 1 less than ${X_}` }, { k:"l2", m:[1, 1], b:-2, t:() => `${Y_} is 2 less than ${X_}` }, { k:"dbl", m:[2, 1], b:0, t:() => `${Y_} is double ${X_}` }, { k:"hf", m:[1, 2], b:0, t:() => `${Y_} is half of ${X_}` }, { k:"op", m:[-1, 1], b:0, t:() => `${Y_} is the opposite of ${X_}` }, { k:"a5", m:[-1, 1], b:5, t:() => `${X_} and ${Y_} add to 5` }, { k:"a4", m:[-1, 1], b:4, t:() => `${X_} and ${Y_} add to 4` }, { k:"a6", m:[-1, 1], b:6, t:() => `${X_} and ${Y_} add to 6` }, { k:"d1", m:[2, 1], b:1, t:() => `${Y_} is double ${X_}, and 1 more` }, { k:"d-", m:[2, 1], b:-1, t:() => `${Y_} is double ${X_}, take away 1` }];
const rlY = (r, x) => r6(r.m[0] / r.m[1] * x + r.b), rlOk = (r, P) => P.every(p => eqv(rlY(r, p[0]), p[1]));
function ptShare(level){
  const V = level === "sweet" && Math.random() < .3; if(V){ const v = rnd(1, 5), up = half(), P = shuffle([0.5, 1, 2.5, 4, 5].filter(t => t !== v)).slice(0, 4).map(t => up ? [v, t] : [t, v]), W = up ? X_ : Y_, O_ = up ? Y_ : X_; return CH({ cat:"pl-share", key:"sv" + v + up, q:"What is the same about all of these points?", pic:planeP(P1, { pts:P.map(p => [p[0], p[1], ""]) }), why:() => `They are ${up ? "straight above each other" : "side by side"}: ${LP.prs(P)}. ${W} is <b>always ${v}</b>, and ${O_} can be anything.` }, [[`${W} is always ${v}`], [`${O_} is always ${v}`, `Read one of them: ${pH(P[0])}. Which number is the ${v}?`], [`${Y_} is the same as ${X_}`, `Read one of them: ${pH(P[0])}. The numbers aren’t the same.`]], 3); }
  const K = { sweet:["eq", "m1", "m2", "l1", "dbl", "a5"], mild:["m1", "m2", "l1", "l2", "hf", "dbl", "a4", "a6"], medium:["op", "l2", "a4", "dbl", "m2", "hf", "l1"], spicy:["d1", "d-", "op", "a4", "hf"] }[level], k0 = pick(K), r = RUL.find(z => z.k === k0), win = level === "sweet" ? P1 : level === "mild" ? [0, 7, 0, 7] : P4, C = []; for(let i = win[0] * 2; i <= win[1] * 2; i++){ const x = i / 2, y = rlY(r, x); if(y >= win[2] && y <= win[3] && (x || y) && isInt(y * 2)) C.push([x, y]); }
  let P = shuffle(C); const I2 = P.filter(p => p.every(isInt)), H2 = P.filter(p => !p.every(isInt)); P = shuffle(level === "sweet" ? I2.slice(0, 3).concat(H2.slice(0, 1)) : I2.slice(0, 2).concat(H2.slice(0, 2))); if(P.length < 4 || !P.some(p => p[0] !== P[0][0])) return null; const pcO = { sq:win === P4 ? 31 : win === P1 ? 42 : 37, pts:P.map(p => [p[0], p[1], ""]) }, pic = planeP(win, pcO), pic2 = planeP(win, Object.assign({ lines:[{ L:{ m:{ v:r.m[0] / r.m[1] }, c:{ v:r.b } }, c:PLN.green, sw:2.2, dash:"7 5" }] }, pcO)), why = `Try them: ${LP.prs(P)}. Every time, ${r.t()}.`;
  if(level === "medium" && half() || level === "spicy"){ let x; do x = level === "spicy" ? pick([-1, 1]) * tnT(1, 9) : hfv(-9, 9); while(Math.abs(x) <= 1 || !rlY(r, x) || x === rlY(r, x)); const y = rlY(r, x); return NUMQ({ cat:"pl-share", key:"sn" + r.k, q:`The points ${LP.prs(P)} all follow one rule. Another one is ${NW(`(${nP(x)}, ?)`)}. What is its second number?`, pic:"", pic2, calc:level === "spicy", why:() => `${why} So for ${nP(x)}, ${Y_} is <b>${nP(y)}</b>.` }, [Fn(y, { al:"The second number", w:"sm", neg:true }, [[x, "Look at the other points. What happens to the first number each time?"], [-y, `Check the sign. What does the rule do when ${X_} is negative?`], [r6(2 * x), "Try that rule on all four points."], [r6(-x), "Try that rule on all four points."]])], `<span class="nw">${PRB(`(${nP(x)},`)}@0@${PRB(")")}</span>`); }
  const O_ = shuffle(RUL.filter(z => z.k !== r.k && !rlOk(z, P))), nr = O_.filter(z => P.some(p => eqv(rlY(z, p[0]), p[1]))), W3 = nr.concat(O_.filter(z => !nr.includes(z))).slice(0, 2); if(P.every(p => p[1] > p[0]) && r.b <= 0 && r.m[0] === 1) return null;
  return CH({ cat:"pl-share", key:"sr" + r.k, q:"Which rule fits all four of these points?", pic, pic2, why:() => why }, [[cap2(r.t())]].concat(W3.map(z => { const p = P.find(p => !eqv(rlY(z, p[0]), p[1])); return [cap2(z.t()), `Try ${pH(p)}. By that rule, ${Y_} would be ${nP(rlY(z, p[0]))}.`]; })), 3);
}
const cap2 = h => h;        /* x and y stay small at the front of a sentence */
/* ---------- what went wrong? ---------- */
const PTM = {
  swap:l => { const p = l === "sweet" ? [rnd(1, 2), rnd(3, 5)] : [-rnd(1, 2), hfv(2, 5)]; return { q:`“P is ${pH([p[1], p[0]])}.”`, pic:planeP(l === "sweet" ? P1 : P4, { pts:[[p[0], p[1], "P"]] }), L:[["The numbers are the wrong way round"], [`It should be ${pH([p[1], -p[0]])}`, "Go from zero to P. How far across do you go first?"], ["P isn’t on the grid lines, so it has no name", "Every place on the plane has a pair of numbers."]], w:`P is ${goW(p)}, and across comes first: ${pH(p)}.` }; },
  sq:() => { const k = rnd(2, 4), j = rnd(2, 5); if(k === j) return null; return { q:`“P is ${pH([k, j])}.”`, pic:planeP([0, 12, 0, 12], { xg:2, yg:2, sq:40, pts:[[2 * k, 2 * j, "P"]] }), L:[["The squares were counted, but each one is worth 2"], ["The numbers are the wrong way round", `Read the numbers on the axes. Is P at ${k}, across?`], ["P should be read from the top", "Always count from zero."]], w:`Each square is worth 2, so P is ${pH([2 * k, 2 * j])}.` }; },
  neg:() => { const f = pick([2, 3, 4]), d = pick([3, 4, 6, 7]), x = -(f + d / 10); return { q:`“${nP(x)} is between ${vs(-f)} and ${vs(-f + 1)} on the ${X_}-axis.”`, L:[[`${nP(x)} is further left than ${vs(-f)}, not closer to zero`], [`${nP(x)} is right of zero`, "It has a negative sign, so it is left of zero."], ["Only whole numbers have a place on the axis", "There is a place for every number, whole or not."]], w:`Start at zero and go left: past ${vs(-f)}, and not as far as ${vs(-f - 1)}. So it is between ${vs(-f - 1)} and ${vs(-f)}.` }; },
  axis:() => { const a = rnd(2, 5); return { q:`“${pH([0, a])} is on the ${X_}-axis, because ${X_} is 0.”`, L:[[`Where ${X_} is 0 you don’t go across, so you stay on the ${Y_}-axis`], [`${pH([0, a])} isn’t on an axis at all`, "One of its numbers is 0, so it is on an axis. Which one?"], [`${X_} isn’t 0. It is ${a}`, `${X_} is the first number, and that is 0.`]], w:`Go 0 across and ${a} up. You are on the ${Y_}-axis.` }; },
  ten:() => { const f = rnd(1, 4), a = `${f}.9`, b = `${f}.12`; return { q:`“${NW(`(${b}, 1)`)} is further right than ${NW(`(${a}, 1)`)}, because 12 is more than 9.”`, L:[[`${b} is only 12 hundredths past ${f}. ${a} is 90 hundredths past it`], ["They are at the same place", `${b} and ${a} aren’t the same number.`], ["The second numbers have to be compared", "The second number is how far up. They are both 1."]], w:`${a} is the same as ${f}.90, and that is more than ${b}.` }; },
  half:() => { const s = pick([5, 10]), k = rnd(1, 3); return { q:`“P is halfway between ${k * s} and ${k * s + s} on the ${Y_}-axis, so ${Y_} is ${k * s}.5.”`, L:[[`Halfway between ${k * s} and ${k * s + s} is ${nP(k * s + s / 2)}`], [`${Y_} should be ${k * s + 1}`, `That is only 1 past ${k * s}. How far is it to ${k * s + s}?`], ["A point has to be on a grid line", "A point can be anywhere."]], w:`From ${k * s} to ${k * s + s} is ${s}, and half of that is ${nP(s / 2)}. So ${Y_} is ${nP(k * s + s / 2)}.` }; },
  hw:() => { const a = -rnd(2, 5), b = rnd(1, 4); if((b - a) % 2 === 0 || a + b === 0) return null; return { q:`“From ${pH([a, 2])} to ${pH([b, 2])} is ${nP(Math.abs(b + a))}, because ${Math.max(-a, b)} ${MINUS} ${Math.min(-a, b)} = ${nP(Math.abs(b + a))}.”`, L:[["They are on different sides of zero, so the two distances are added"], ["The 2s should be taken away as well", "Both points are 2 up. That changes nothing across."], ["You can’t find a distance with a negative number", "You can: count how far it is from zero."]], w:`${vs(a)} is ${-a} from zero and ${b} is ${b} from zero, so they are ${-a} + ${b} = ${b - a} apart.` }; }
};
const ptMis = misQ("pl-mis", PTM, { sweet:["swap", "sq", "axis"], mild:["swap", "neg", "axis", "sq"], medium:["neg", "ten", "half"], spicy:["ten", "half", "hw"] });
const PT_PLAN = () => ({ sweet:[ptRead, ptPlot, ptWay, ptBtw, ptAxis, ptRect, ptShare, ptScale, ptSame, ptMis], mild:[ptRead, ptPlot, ptBtw, ptSame, ptAxis, ptRect, ptClue, ptOrder, ptShare, ptMis], medium:[ptRead, ptPlot, ptBtw, ptWay, ptOrder, ptScale, ptRect, ptClue, ptShare, ptMis], spicy:[ptRead, ptPlot, ptWay, ptAxis, ptScale, ptOrder, ptRect, ptClue, ptShare, ptMis] });
/* =====================================================================
   PATTERNS AND RULES. What is there before anything has been added
   (figure 0, the start)? What gets added each time (the step)? With those
   two, any figure can be found.
   ===================================================================== */
const BYL = { sweet:["matchSquares", "lshape", "matchTriangles", "uShape", "squareTables", "twoRows", "comb", "sepSquares"], mild:["tables", "comb", "train", "growT", "snake", "matchSquares", "mountain", "cubeWall", "uShape"], medium:["frame", "plus", "pool1", "pool2", "ringChain", "fence", "panes", "hexTables", "houses", "hexChain", "xTiles"], spicy:["sun", "hexTables", "ringChain", "panes", "pool2", "frame", "houses", "fence", "hexChain"] };
const patOf = (level, ok) => { const L = BYL[level].filter(id => !ok || ok(ST.mP(id), ST.bP(id), id)), id = pick(L); return { id, m:ST.mP(id), b:ST.bP(id) }; }, figP3 = (id, o) => LP.figs(id, [1, 2, 3], o), nx = (id, n) => nounN(id, n);
const thW = v => v === 1 ? "is" : "are", startW = (id, b) => { const w = ST.WD[id] && ST.WD[id][0]; return w ? `${vs(b)} ${w}` : `${vs(b)}`; };
/* figures 1, 2 and 3, and the same ones coloured by when their pieces came */
const patM = (level, z, k, o, q) => fzQ(Object.assign({ tab:1, kind:k, id:z.id, l:LVE[level] }, q), Object.assign({ pic:figP3(z.id), pic2:figP3(z.id, { col:"st" }), same:false, start:"card" }, o));
const stepY = z => `${[1, 2, 3].map(n => vs(yv(z.m, z.b, n))).join(", ")}: ${OS(vs(z.m))} more each time`, zeroY = z => `Go back one step from figure 1: ${vs(z.m + z.b)} ${MINUS} ${z.m} = <b>${vs(z.b)}</b>`;
/* ---------- what is added? ---------- */
function prAdd(level){
  const z = patOf(level); return NUMQ(patM(level, z, "st", { cat:"pr-add", key:z.id, q:`How many ${nx(z.id, 2)} are added each time?`, stop:"card", land:"add", only:["add"], calc:false, why:() => `${stepY(z)}.` }), [Fn(z.m, { al:"How many are added", w:"sm" }, [[z.m + z.b, `That is how many there are in figure 1. How many more are in figure 2?`], [z.b, "Compare figure 1 with figure 2. How many are new?"], [2 * z.m, "That is two steps. From one figure to the next is one step."]])], `@0@ ${LB("each time")}`);
}
/* ---------- figure 0 ---------- */
function prZero(level){
  if(level === "spicy" || level === "medium" && half()){ const m = rnd(3, 9), b = level === "spicy" ? rnd(-5, 12) : rnd(1, 12), a = level === "spicy" ? rnd(3, 6) : 2, L = upTo(4).map(i => yv(m, b, a + i)); if(m === b || !b) return null; return NUMQ({ cat:"pr-zero", key:"z" + m + b, q:`The same number is added each time. Figure ${a} has ${L[0]}. How many would there be in figure 0?`, pic:LP.hops(L, { lab:upTo(4).map(i => `Figure ${a + i}`), no:null, t:["", "", ""], u:92 }), calc:level === "spicy", why:() => `The step is ${OS(m)}. From figure ${a} back to figure 0 is ${a} steps: ${L[0]} ${MINUS} ${a} × ${m} = <b>${vs(b)}</b>.` }, [Fn(b, { al:"Figure 0", w:"sm", neg:true }, [[r6(L[0] - m), `That is one step back: figure ${a - 1}. Keep going, to figure 0.`], [m, "That is the step. How many are there before any steps?"], [L[0], `That is figure ${a}. Go back ${a} steps.`], [r6(L[0] - (a - 1) * m), `That is figure 1. One more step back.`]])], `${LB("Figure 0:")} @0@`); }
  const z = patOf(level); return NUMQ(patM(level, z, "st", { cat:"pr-zero", key:z.id, q:`How many ${nx(z.id, 2)} would there be in figure 0?`, start:"add", stop:level === "sweet" ? "four" : "add", land:"zero", only:["add", "four", "zero", "stack", "tops"], help:["add"], pic2:LP.figs(z.id, z.b ? [0, 1, 2, 3] : [1, 2, 3], { col:"st" }), calc:false, why:() => `Every step adds ${OS(z.m)}. ${zeroY(z)}${z.b ? "" : ": there is nothing before the first step"}.` }), [Fn(z.b, { al:"Figure 0", w:"sm", neg:true }, [[z.m, "That is what gets added each time. What is there before anything is added?"], [z.m + z.b, "That is figure 1. Take one step back."], z.b ? [0, `Go back one step from figure 1, and take ${z.m} away. Is anything left?`] : null])], `${LB("Figure 0:")} @0@`);
}
/* ---------- tables ---------- */
function prTable(level){
  if(lowL(level)){ const z = patOf(level), xs = level === "sweet" ? [1, 2, 3, 4, 5] : [0, 1, 2, 3, 4], q0 = level === "sweet" ? [4, 5] : [0, 4], Y = v => yv(z.m, z.b, v); return NUMQ(patM(level, z, "st", { cat:"pr-table", key:"t" + z.id, q:`${LP.X} is the number of the figure, and ${LP.Y} is how many ${nx(z.id, 2)} it has. Fill in the table.`, start:"add", stop:"add", land:"zero", only:["add", "four", "zero", "stack"], help:["add"], calc:false, why:() => `${stepY(z)}. ${q0.map(v => v ? `Figure ${v}: ${vs(Y(v - 1))} + ${z.m} = <b>${vs(Y(v))}</b>.` : `${zeroY(z)}.`).join(" ")}` }), q0.map((v, i) => Fn(Y(v), { al:`y when x is ${v}`, w:"sm" }, v ? [[r6(Y(v) + (v - 3) * 1), "Look at how many are added from one figure to the next."], i ? [r6(Y(v) - z.m), "That is the figure before it."] : null] : [[z.m, "That is what gets added. What is there before anything is added?"], z.b ? [0, `Go back one step from figure 1, and take ${z.m} away.`] : null])), TBL(xs, xs.map(v => q0.includes(v) ? `@${q0.indexOf(v)}@` : Y(v)))); }
  if(level === "medium"){ const dn = half(), m = dn ? -rnd(2, 6) : rnd(3, 8), b = dn ? rnd(24, 40) : rnd(1, 12), xs = [0, 1, 2, 3, 4], Y = v => yv(m, b, v), miss = pick([[1, 3], [0, 3], [1, 4], [2, 4]]), g = xs.filter(v => !miss.includes(v)); if(!g.some((v, i) => i && g[i] - g[i - 1] === 1) && Math.random() < .4) return null; return NUMQ({ cat:"pr-table", key:"tm" + m + b, q:`${LP.Y} changes by the same amount each time. Fill in the table.`, pic:"", calc:false, why:() => { const i = g.findIndex((v, k) => k && v - g[k - 1] > 0), a = g[i - 1], c = g[i], d = c - a; return `From ${xe(a)} to ${xe(c)}, ${LP.Y} goes from ${vs(Y(a))} to ${vs(Y(c))}. That is ${sgn(Y(c) - Y(a))}${d > 1 ? ` for ${d} steps, so ${OS(sgn(m))} for each one` : ""}. ${miss.map(v => `When ${xe(v)}, ${LP.Y} is <b>${vs(Y(v))}</b>`).join(". ")}.`; } }, miss.map(v => Fn(Y(v), { al:`y when x is ${v}`, w:"sm", neg:true }, [[r6(Y(v) + (dn ? 1 : -1)), "Close. Work out exactly how much it changes each time."]])), TBL(xs, xs.map(v => miss.includes(v) ? `@${miss.indexOf(v)}@` : Y(v)))); }
  const m = rnd(3, 8), b = rnd(-6, 14), [a, c, d] = pick([[2, 5, 9], [1, 4, 10], [3, 5, 12], [2, 6, 11], [1, 6, 8]]), Y = v => yv(m, b, v); if(!b || m === b) return null; const D = Y(c) - Y(a); return NUMQ(fzQ({ tab:3, kind:"tb", m, b, x:[a, c, d], l:"spicy" }, { cat:"pr-table", key:"ts" + m + b, q:`${LP.Y} changes by the same amount each time ${LP.X} goes up by 1. Look at the ${LP.X} numbers, and fill in the table.`, start:"stp", stop:"stp", help:["stp"], land:"cols", only:["stp", "zero", "cols"], calc:true, why:() => `${LP.X} goes up by ${c - a} and ${LP.Y} by ${D}, so each step is ${D} ÷ ${c - a} = ${OS(m)}. From ${a} back to 0: ${vs(Y(a))} ${MINUS} ${a === 1 ? m : `${a} × ${m}`} = <b>${vs(b)}</b>. From ${c} on to ${d}: ${vs(Y(c))} + ${d - c} × ${m} = <b>${vs(Y(d))}</b>.` }), [Fn(b, { al:"y when x is 0", w:"sm", neg:true }, [[r6(Y(a) - D), `${D} is for ${c - a} steps, not for one.`], [r6(Y(a) - m), a === 1 ? "Check the step." : `That is one step back. From ${a} to 0 is ${a} steps.`]]), Fn(Y(d), { al:`y when x is ${d}`, w:"sm" }, [[Y(c) + D, `${D} is for ${c - a} steps. From ${c} to ${d} is ${d - c}.`], [Y(c) + m, `From ${c} to ${d} is ${d - c} steps, not one.`]])], TBL([0, a, c, d], ["@0@", Y(a), Y(c), "@1@"]));
}
/* ---------- the rule in words ---------- */
function prWords(level){
  const z = patOf(level, (m, b, id) => b > 0 && b !== m && ST.WD[id] && ST.WD[id][0]), mq = { tab:2, kind:"ru", id:z.id, f:10, l:LVE[level] }, s = toolSteps("fz", mq).get("words"); if(!s) return null; return fromAsk(fzQ(mq, { cat:"pr-words", key:"w" + z.id, pic:figP3(z.id), pic2:figP3(z.id, { col:"st" }), same:false, start:"card", stop:"card", land:"words", only:["words", "sub", "far"] }), s);
}
/* ---------- write the rule ---------- */
function prEqn(level){
  if(level === "sweet"){ const z = patOf(level, (m, b) => b > 0 && b !== m); return NUMQ(patM(level, z, "ru", { cat:"pr-eqn", key:"q" + z.id, q:`Figure ${LP.X} has ${LP.Y} ${nx(z.id, 2)}. Fill in the rule.`, start:"words", stop:"words", land:"eq", only:["words", "sub", "far", "eq"], help:["words"], calc:false, why:() => `There ${thW(z.b)} ${BS(startW(z.id, z.b))}, and ${OS(z.m)} more each time: ${eqC(z.m, z.b)}.` }, { tab:2, f:10 }), eqF(z.m, z.b), `<span class="nw">${LP.Y} = @0@${LP.X} + @1@</span>`); }
  if(level === "mild"){ const z = patOf(level, (m, b) => b > 0 && b !== m); return EQX(patM(level, z, "ru", { cat:"pr-eqn", key:"q" + z.id, q:`Figure ${LP.X} has ${LP.Y} ${nx(z.id, 2)}. Write the rule as an equation.`, start:"words", stop:"sub", land:"eq", only:["words", "sub", "far", "eq"], help:["words", "sub"], why:() => `There ${thW(z.b)} ${BS(startW(z.id, z.b))}, and ${OS(z.m)} more each time: ${eqC(z.m, z.b)}.` }, { tab:2, f:10 }), z.m, z.b); }
  const med = level === "medium", dn = half(), xs = med ? [1, 2, 3, 4] : pick([[2, 4, 6], [1, 3, 5, 7], [2, 5, 8], [3, 5, 7]]); let m = rnd(2, 8), b; if(dn){ m = -m; b = -m * xs[xs.length - 1] + rnd(1, 12); } else do b = med ? rnd(1, 14) : rnd(-9, 14); while(!b || b === m); const Y = v => yv(m, b, v), g = xs[1] - xs[0];
  return EQX(fzQ({ tab:3, kind:"tb", m, b, x:xs, l:LVE[level] }, { cat:"pr-eqn", key:"e" + m + b, q:`Write the equation for this table.`, pic:TBL(xs, xs.map(Y)), same:false, start:"stp", stop:med ? "stp" : "stp", land:"eq", only:["stp", "zero", "cols", "eq"], calc:!med, why:() => `${g > 1 ? `${LP.Y} goes ${stW(m * g)} each time ${LP.X} goes up by ${g}, so the step is ${OS(sgn(m))}` : `Each time ${LP.X} goes up by 1, ${LP.Y} goes ${OS(stW(m))}`}. Go back from ${xe(xs[0])} to ${xe(0)}: ${vs(Y(xs[0]))} ${m < 0 ? "+" : MINUS} ${xs[0] === 1 ? "" : `${xs[0]} × `}${vs(Math.abs(m))} = ${BS(vs(b))}. So ${eqC(m, b)}.` }), m, b, [[m, Y(xs[0]), `The step is right. But ${vs(Y(xs[0]))} goes with ${xe(xs[0])}, not with ${xe(0)}.`]].concat(g > 1 ? [[m * g, b, `${vs(Math.abs(m * g))} is for ${g} steps. How much is it for one?`], [m * g, Y(xs[0]), `${vs(Math.abs(m * g))} is for ${g} steps, and ${vs(Y(xs[0]))} goes with ${xe(xs[0])}.`]] : []));
}
/* ---------- a far figure ---------- */
function prFar(level){
  if(level === "spicy"){ const m = rnd(3, 9), b = rnd(1, 15), a = rnd(2, 4), c = a + rnd(2, 4), f = pick([20, 30, 50]), Y = v => yv(m, b, v); if(b === m) return null; return NUMQ({ cat:"pr-far", key:"f2" + m + b, q:`Every figure has the same number more than the one before it. Figure ${a} has ${Y(a)} tiles, and figure ${c} has ${Y(c)}. How many are in figure ${f}?`, pic:"", why:() => `From figure ${a} to figure ${c} is ${c - a} steps and ${Y(c) - Y(a)} tiles, so each step is ${OS(m)}. Figure 0 has ${Y(a)} ${MINUS} ${a} × ${m} = ${BS(b)}. Figure ${f}: ${m} × ${f} + ${b} = <b>${Y(f)}</b>.` }, [Fn(Y(f), { al:`Figure ${f}`, w:"" }, [[m * f, `That leaves out the start. How many are in figure 0?`], [(Y(c) - Y(a)) * f + b, `${Y(c) - Y(a)} is for ${c - a} steps, not for one.`], [m * f + Y(a), `${Y(a)} is figure ${a}, not figure 0.`]])], `${LB(`Figure ${f}:`)} @0@`); }
  const z = patOf(level, (m, b) => b > 0), f = level === "sweet" ? 10 : level === "mild" ? pick([10, 20]) : 100; return NUMQ(patM(level, z, "ru", { cat:"pr-far", key:"f" + z.id, q:`How many ${nx(z.id, 2)} would be in figure ${f}?`, start:level === "medium" ? "card" : "words", stop:level === "sweet" ? "sub" : "words", land:"far", only:["words", "sub", "far", "eq"], help:["words", "sub"], why:() => `${f} lots of ${OS(z.m)}, and the ${BS(z.b)} that ${thW(z.b)} there at the start: ${f} × ${z.m} + ${z.b} = <b>${vs(yv(z.m, z.b, f))}</b>.` }, { tab:2, f }), [Fn(yv(z.m, z.b, f), { al:`Figure ${f}`, w:"" }, [[f * z.m, `That is ${f} lots of ${z.m}. What about the ${z.b} at the start?`], [(z.m + z.b) * f, `That is ${f} lots of figure 1. The start is only there once.`], [f + z.m + z.b, `Every step adds ${z.m}. How many steps are there?`], [r6(z.m + z.b + z.m * f), `That starts at figure 1 and takes ${f} more steps. Start at figure 0.`]])], `${LB(`Figure ${f}:`)} @0@`);
}
/* ---------- which figure? ---------- */
function prBack(level){
  if(level === "spicy"){ const z = patOf(level, (m, b) => m > 3 && b > 0), n = rnd(9, 24), r = rnd(1, z.m - 1), t = yv(z.m, z.b, n) + r; return NUMQ(patM(level, z, "lo", { cat:"pr-back", key:"lo" + z.id, q:`You have ${t} ${nx(z.id, 2)}. What is the biggest figure you can make, and how many are left over?`, start:"card", stop:"off", land:"sh", only:["off", "sh"], why:() => `Take off the start: ${t} ${MINUS} ${z.b} = ${t - z.b}. Then ${t - z.b} ÷ ${z.m} is ${n} lots, with ${r} left over. So it is <b>figure ${n}</b>, and <b>${r}</b> ${r === 1 ? "is" : "are"} left.` }, { tab:2, y:t }), [Fn(n, { al:"The figure", w:"sm" }, [[n + 1, `Figure ${n + 1} needs ${yv(z.m, z.b, n + 1)}. That is too many.`], [Math.floor(t / z.m), "Take the start off before you divide."]]), Fn(r, { al:"How many are left over", w:"sm" }, [[z.m - r, `That is how many more you need for figure ${n + 1}.`]])], `${LB("Figure:")} @0@|${LB("Left over:")} @1@`); }
  const z = patOf(level, (m, b) => b > 0), n = level === "sweet" ? rnd(5, 9) : level === "mild" ? rnd(8, 15) : rnd(20, 60), t = yv(z.m, z.b, n); return NUMQ(patM(level, z, "bk", { cat:"pr-back", key:"b" + z.id, q:`Which figure has ${t} ${nx(z.id, 2)}?`, start:"card", stop:"off", help:["off"], land:"sh", only:["off", "sh"], calc:level === "medium", why:() => `Take off the start: ${t} ${MINUS} ${z.b} = ${t - z.b}. How many lots of ${z.m} is that? ${t - z.b} ÷ ${z.m} = <b>${n}</b>.` }, { tab:2, y:t }), [Fn(n, { al:"The number of the figure", w:"sm" }, [[t - z.b, `Now how many lots of ${z.m} is that?`], [n + 1, `Figure ${n + 1} has ${yv(z.m, z.b, n + 1)}.`], [n - 1, `Figure ${n - 1} has ${yv(z.m, z.b, n - 1)}. One more step.`], isInt(t / z.m) ? [t / z.m, "Take the start off first."] : null])], `${LB("Figure")} @0@`);
}
/* ---------- twice as many? ---------- */
function prDbl(level){
  if(level === "medium"){ const e = (m, b) => [eqP(m, b), b ? "n" : "y", b ? `Try it: figure 5 has ${5 * m + b}, and figure 10 has ${10 * m + b}. Twice ${5 * m + b} is ${10 * m + 2 * b}.` : `Figure 5 has ${5 * m}, and figure 10 has ${10 * m}: twice as many.`], a = shuffle([3, 4, 5, 6, 7]), L = shuffle([e(a[0], 0), e(a[1], pick([1, 2, 5])), e(a[2], 0), e(a[3], pick([-1, 3, 4]))]); return SORTQ({ cat:"pr-dbl", key:"dr", keep:true, q:"Here are four rules. Does figure 10 have exactly twice as many as figure 5?", nudge:`Put 5 in, and then 10. Is ${LP.Y} twice as big?`, why:() => whyN(L.map(z => z[2])) + `<span class="whyN">Doubling works only when there is nothing in figure 0.</span>` }, L.map(z => [z[0], z[1]]), [["y", "Yes, twice"], ["n", "No"]]); }
  if(level === "spicy"){ const m = rnd(3, 9), b = rnd(1, 9), n = rnd(4, 8), a = m * n + b, c = 2 * m * n + b; if(b === m) return null; return NUMQ({ cat:"pr-dbl", key:"dz" + m + b, q:`The same number is added each time. Figure ${n} has ${a} tiles, and figure ${2 * n} has ${c}. How many are in figure 0?`, pic:"", why:() => `Twice figure ${n} is ${2 * a}. That has the start in it twice, and figure ${2 * n} has it only once. So the start is ${2 * a} ${MINUS} ${c} = <b>${b}</b>.` }, [Fn(b, { al:"Figure 0", w:"sm" }, [[c - a, `That is ${n} steps. Take it off figure ${n}.`], [m, "That is the step. How many are there before any steps?"], [0, `If figure 0 had nothing, figure ${2 * n} would have ${2 * a}.`]])], `${LB("Figure 0:")} @0@`); }
  const z = patOf(level, (m, b) => b > 0), n = pick([4, 5, 6]), a = yv(z.m, z.b, n), c = yv(z.m, z.b, 2 * n); return NUMQ(patM(level, z, "fa", { cat:"pr-dbl", key:"d" + z.id, q:`Figure ${n} of this pattern has ${a} ${nx(z.id, 2)}. How many does figure ${2 * n} have?`, start:"card", stop:"gu", land:"val", only:["gu", "two", "val"], stepT:{ gu:["Twice as many?", `Put two of figure ${n} together. Is anything there twice?`] }, calc:false, why:() => `Two of figure ${n} make ${2 * a}, but then the ${BS(z.b)} at the start ${thW(z.b)} there twice. Take one lot off: ${2 * a} ${MINUS} ${z.b} = <b>${c}</b>.` }, { tab:2, n }), [Fn(c, { al:`Figure ${2 * n}`, w:"sm" }, [[2 * a, `That counts the ${z.b} at the start twice. It is only there once.`], [a + z.m, `That is figure ${n + 1}. How many steps is it to figure ${2 * n}?`], [2 * n * z.m, `That leaves out the ${z.b} at the start.`]])], `${LB(`Figure ${2 * n}:`)} @0@`);
}
/* ---------- figure 1 or zero? ---------- */
const TWQ = [(f, m) => [`${pick(PEOPLE)} has $${f}, and saves $${m} every week. After ${LP.X} weeks there is $${LP.Y}.`, "The savings"], (f, m) => [`A plant is ${f} cm tall today. It grows ${m} cm every week. After ${LP.X} weeks it is ${LP.Y} cm tall.`, "The plant"], (f, m) => [`A tank has ${f} L in it. A tap adds ${m} L every minute. After ${LP.X} minutes there are ${LP.Y} L.`, "The tank"]];
function prTwo(level){
  const m = rnd(3, level === "mild" ? 5 : 7); let b; do b = level === "spicy" ? rnd(-3, -1) : rnd(1, 5); while(b === m || m + b < 2); const f = m + b, c = rnd(0, 2), L = upTo(4).map(i => f + i * m), [st, nm] = TWQ[c](f, m), opt = (M_, B_, w) => [eqP(M_, B_), w];
  return FORMQ(fzQ({ tab:3, kind:"tw", m, f, c, l:LVE[level] }, { cat:"pr-two", key:"tw" + m + b, q:`A pattern goes ${L.join(", ")}, … and its first figure is <b>figure 1</b>. ${st} Which rule is which?`, pic:"", start:"card", stop:"pz", land:"cr", only:["pz", "pr", "sl", "cr", "why"], why:() => `In the pattern, ${f} goes with ${xe(1)}, so figure 0 has ${f} ${MINUS} ${m} = ${vs(b)}: ${eqC(m, b)}. In the other one, ${f} is there when ${xe(0)}: ${eqC(m, f)}.` }), [rowPick("The pattern", [opt(m, b), opt(m, f, `${f} is figure 1, not figure 0.`), opt(1, m, `${m} is added every time, so ${LP.X} is multiplied by ${m}.`)]), rowPick(nm, [opt(m, f), opt(m, b, `${f} is there when ${xe(0)}. Nothing has been added yet.`), opt(f, m, "The start and the step have changed places.")])]);
}
/* ---------- going down ---------- */
function prDown(level){
  const M_ = level === "mild" ? [2, 5] : level === "medium" ? [3, 8] : [4, 9]; let s, m; do { s = rnd(level === "mild" ? 14 : 25, level === "mild" ? 26 : level === "medium" ? 60 : 95); m = rnd(...M_); } while(Math.floor(s / m) < 3 || Math.floor(s / m) > 12 || level !== "mild" && s % m === 0); const n = Math.floor(s / m), r = s % m;
  if(level === "medium" || level === "spicy" && half()){ const T = pick([`There are ${s} blocks in a box. You take out ${m} each time.`, `A tank holds ${s} L of water. It loses ${m} L every hour.`, `You have $${s}. Every ride costs $${m}.`]), W_ = T.startsWith("There") ? ["times", "blocks are left"] : T.startsWith("A tank") ? ["hours", "litres are left"] : ["rides", "dollars are left"]; return EQX(fzQ({ tab:3, kind:"dn", s, m, l:"med" }, { cat:"pr-down", key:"de" + s + m, q:`${T} After ${LP.X} ${W_[0]}, ${LP.Y} ${W_[1]}. Write the equation.`, pic:"", start:"card", stop:"two", land:"eq", only:["two", "stop", "eq"], help:["two"], why:() => `Start with ${BS(s)}, and take away ${OS(m)} each time: ${eqC(-m, s)}.` }), -m, s, [[m, -s, `That takes ${s} away. Start with ${s}, and take ${m} away each time.`], [s, -m, `That is ${s} lots of ${LP.X}. ${s} is only there once, at the start.`], [m, s, `That goes up. ${m} is taken away each time.`]]); }
  if(level === "spicy"){ return NUMQ({ cat:"pr-down", key:"dn" + s + m, q:`There are ${s} L of paint, and every room takes ${m} L. The rule is ${eqP(-m, s)}. What is the biggest ${LP.X} that makes sense, and how much paint is left then?`, pic:"", why:() => `Try ${xe(n)}: ${s} ${MINUS} ${m} × ${n} = ${r}. For ${xe(n + 1)} the rule gives ${vs(r - m)}, and you can’t have less than nothing. So <b>${n}</b> rooms, and <b>${r}</b> L ${r === 1 ? "is" : "are"} left.` }, [Fn(n, { al:"The biggest x", w:"sm" }, [[n + 1, `Then the rule gives ${vs(r - m)}. There isn’t enough paint.`]]), Fn(r, { al:"How much is left", w:"sm", unit:"L" }, [[m - r, `That is how much more you need for another room.`]])], `<span class="nw">${LP.X} = @0@</span>|${LB("Left:")} @1@`); }
  return NUMQ(fzQ({ tab:3, kind:"dn", s, m, l:LVE[level] }, { cat:"pr-down", key:"dt" + s + m, q:`There are ${s} blocks. You take away ${m} each time. How many times can you do it, and how many blocks are left then?`, pic:"", start:"card", stop:"two", help:["two"], land:"stop", only:["two", "stop", "eq", "past"], calc:false, why:() => `${n} lots of ${m} make ${n * m}, and ${s} ${MINUS} ${n * m} = ${r}. ${r ? `${r} ${r === 1 ? "is" : "are"} not enough to take ${m} again` : "Then there are none left"}. So <b>${n}</b> times, and <b>${r}</b> left.` }), [Fn(n, { al:"How many times", w:"sm" }, [[n + 1, `${n + 1} lots of ${m} are ${(n + 1) * m}. There aren’t that many.`], [s - m, "That is what is left after one time."]]), Fn(r, { al:"How many are left", w:"sm" }, [[m - r, `How many are left over from ${s}?`]])], `${LB("Times:")} @0@|${LB("Blocks left:")} @1@`);
}
/* ---------- which pattern is it? ---------- */
function prPic(level){
  const P_ = level === "sweet" ? BYL.sweet.concat(["dotArray", "tables"]) : BYL.medium.concat(["sun", "tables", "stairOutline"]), z = (() => { const id = pick(P_.filter(i => ST.mP(i) > 1 && ST.bP(i) > 0)); return { id, m:ST.mP(id), b:ST.bP(id) }; })(), O_ = shuffle([...new Set(BYL.sweet.concat(BYL.mild, BYL.medium, ["dotArray", "sun", "arch"]))].filter(i => i !== z.id && !(ST.mP(i) === z.m && ST.bP(i) === z.b))), sm = O_.filter(i => ST.mP(i) === z.m), st = O_.filter(i => ST.bP(i) === z.b), one = O_.filter(i => ST.cntP(i, 1) === z.m + z.b), W3 = [...new Set([sm[0], st[0], one[0]].concat(O_))].filter(Boolean).slice(0, 2);
  const why = i => { const m = ST.mP(i), b = ST.bP(i); return m === z.m ? `The step is right, but there ${thW(b)} ${vs(b)} in its figure 0.` : `That one adds ${m} each time.`; }, sv = i => ({ svg:LP.figs(i, [1, 2, 3], { W:300, h:104, cap:22, fs:13, gap:14, mn:52 }), name:ST.PATS[i].name });
  return MC(Object.assign({ cat:"pr-pic", key:"p" + z.id, gph:true, q:level === "sweet" ? `Which pattern has ${z.b} at the start, and ${z.m} more each time?` : `Which pattern follows the rule ${eqP(z.m, z.b)}?`, pic:"", why:() => `Figure 1 has to have ${z.m} + ${z.b} = ${z.m + z.b}, and ${z.m} more are added each time.` }, optsD([[sv(z.id)]].concat(W3.map(i => [sv(i), why(i)])), 3)));
}
/* ---------- the same each time, or not? ---------- */
function prLin(level){
  const ln = (m, b, n) => upTo(n || 4).map(i => vs(yv(m, b, i))).join(", "), YS = (m, b) => [ln(m, b) + ", …", "y", `${sgn(m)} each time.`], NO = [["1, 4, 9, 16, …", "+3, then +5, then +7."], ["2, 4, 8, 16, …", "+2, then +4, then +8: it doubles."], ["1, 3, 6, 10, …", "+2, then +3, then +4."], ["2, 6, 12, 20, …", "+4, then +6, then +8."], ["3, 6, 12, 24, …", "+3, then +6, then +12: it doubles."]], ND = [["20, 19, 17, 14, …", `${sgn(-1)}, then ${sgn(-2)}, then ${sgn(-3)}.`], ["64, 32, 16, 8, …", "It halves each time, so less and less is taken away."], ["1, 1.5, 2.5, 4, …", "+0.5, then +1, then +1.5."]];
  if(level === "spicy"){ const T = (P, k, w) => [LP.prs(P), k, w], m = rnd(2, 6), b = rnd(1, 9), dn = rnd(2, 5), g = pick([[0, 1, 3, 6], [1, 2, 4, 8], [0, 2, 3, 7]]), A = [T(ptsOf(m, b, g), "y", `${LP.X} doesn’t go up evenly, but ${LP.Y} always goes up by ${m} for each 1.`), T(ptsOf(-dn, 30, [0, 2, 3, 5]), "y", `${LP.Y} always goes down by ${dn} for each 1.`), T([0, 1, 2, 3].map(x => [x, x * x + b]), "n", "+1, then +3, then +5."), T([[1, m], [2, 2 * m], [4, 3 * m], [8, 4 * m]], "n", `${LP.Y} goes up by ${m} each time, but ${LP.X} goes up by 1, then 2, then 4.`)], L = shuffle(A); return SORTQ({ cat:"pr-lin", key:"ls", keep:true, q:`Does ${LP.Y} change by the same amount for every 1 across? Look at ${LP.X} as well.`, nudge:`How much does ${LP.X} go up by each time?`, why:() => whyN(L.map(z => z[2])) }, L.map(z => [z[0], z[1]]), [["y", "The same"], ["n", "Not the same"]]); }
  const up = YS(rnd(2, 6), rnd(1, 9)), dn = YS(-rnd(2, 5), rnd(18, 30)), hf = YS(pick([.5, 1.5, 2.5]), rnd(1, 5)), n1 = shuffle(NO), n2 = shuffle(ND), P = z => [z[0], "n", z[1]], L = shuffle(level === "sweet" ? [up, P(n1[0]), YS(rnd(3, 7), 0)] : [up, dn, hf, P(n1[0]), P(n2[0])].slice(1)); return SORTQ({ cat:"pr-lin", key:"ls", keep:true, q:"Is the same number added or taken away each time?", nudge:"Work out what happens from each number to the next one.", why:() => whyN(L.map(z => z[2])) }, L.map(z => [z[0], z[1]]), [["y", "The same each time"], ["n", "Not the same"]]);
}
/* ---------- what went wrong? ---------- */
const PRM = {
  one:l => { const z = patOf(l === "sweet" ? "sweet" : "mild", (m, b) => b > 0), f = z.m + z.b; return { q:`“Figure 1 has ${f} ${nx(z.id, f)}, so figure 10 has 10 × ${f} = ${10 * f}.”`, pic:figP3(z.id), o:{ pic2:figP3(z.id, { col:"st" }) }, L:[[`The ${z.b} at the start ${thW(z.b)} counted ten times`], ["It should be 10 + " + f, `Then only one is added each time. This pattern adds ${z.m}.`], [`${10 * f} is right, but it has to be counted to be sure`, `Try figure 2: is it 2 × ${f} = ${2 * f}? It has ${2 * z.m + z.b}.`]], w:`Figure 10 has 10 lots of ${z.m}, and the ${z.b} at the start once: ${10 * z.m + z.b}.` }; },
  add:l => { const z = patOf(l === "sweet" ? "sweet" : "mild", (m, b) => m > 1); return { q:`“${z.m} are added each time, so the rule is ${eqP(1, z.m)}.”`, pic:figP3(z.id), o:{ pic2:figP3(z.id, { col:"st" }) }, L:[[`Figure ${LP.X} has ${LP.X} lots of ${z.m}, so ${LP.X} is multiplied by ${z.m}`], (z.b ? [`The rule should be ${eqP(1, z.m + z.b)}`, `Try ${xe(2)}: that gives ${2 + z.m + z.b}. Figure 2 has ${2 * z.m + z.b}.`] : [`It should be ${LP.eq(1, z.m, { f:1 })}, with the ${z.m} first`, `You can add in any order. That is the same rule.`]), [`The ${z.m} should be the start`, `Go back one step from figure 1. ${z.b ? `There ${thW(z.b)} ${z.b}` : "There is nothing"} at the start.`]], w:`${eqP(1, z.m)} adds ${z.m} only once, however big ${LP.X} is. The rule is ${eqP(z.m, z.b)}.` }; },
  st1:() => { const z = patOf("mild", (m, b) => b > 0), f = z.m + z.b; return { q:`“It starts at ${f} and goes up by ${z.m}, so the rule is ${eqP(z.m, f)}.”`, pic:LP.seq([1, 2, 3, 4].map(n => yv(z.m, z.b, n)), { from:1 }), L:[[`${f} is figure 1. The start is figure 0`], ["The start and the step have changed places", `${LP.X} is multiplied by the step, and ${z.m} is the step. That part is right.`], [`The step isn’t ${z.m}`, `Check: ${2 * z.m + z.b} ${MINUS} ${f} = ${z.m}.`]], w:`Go back one step: ${f} ${MINUS} ${z.m} = ${z.b}. The rule is ${eqP(z.m, z.b)}.` }; },
  dbl:() => { const z = patOf("mild", (m, b) => b > 0), a = 5 * z.m + z.b; return { q:`“Figure 5 has ${a}, so figure 10 has twice as many: ${2 * a}.”`, pic:figP3(z.id), o:{ pic2:figP3(z.id, { col:"st" }) }, L:[[`The ${z.b} at the start ${thW(z.b)} counted twice`], [`Figure 10 has 5 more than figure 5: ${a + 5}`, `It is 5 more steps, and each step adds ${z.m}.`], ["Only even figures can be doubled", "Try figure 2 and figure 4."]], w:`Figure 10 has twice as many steps, but only one start: ${2 * a} ${MINUS} ${z.b} = ${2 * a - z.b}.` }; },
  gap:() => { const m = rnd(3, 6), b = rnd(2, 9), Y = v => m * v + b; return { q:`“${LP.Y} goes from ${Y(2)} to ${Y(5)}, so the step is ${3 * m}.”`, pic:TBL([2, 5, 8], [Y(2), Y(5), Y(8)]), L:[[`${LP.X} went up by 3, so ${3 * m} is three steps`], [`The step is ${Y(5) - Y(2) + 1}`, `Check: ${Y(5)} ${MINUS} ${Y(2)} = ${3 * m}. That part is right.`], ["A table with gaps in it doesn’t have a step", `It does: how much is it for each 1 that ${LP.X} goes up?`]], w:`${3 * m} for 3 steps is ${m} for each one.` }; },
  back:() => { const z = patOf("medium", (m, b) => b > 0 && m > 2), n = rnd(9, 20), t = n * z.m + z.b; if(isInt(t / z.m)) return null; return { q:`“${t} ${nx(z.id, 2)}, and ${z.m} each time: ${t} ÷ ${z.m} isn’t a whole number. So no figure has ${t}.”`, pic:figP3(z.id), o:{ pic2:figP3(z.id, { col:"st" }) }, L:[[`The ${z.b} at the start ${thW(z.b)} still in the ${t}`], [`${t} should be multiplied by ${z.m}`, `We know how many there are, and want the figure. So go backwards.`], ["The answer can be a figure like 9.3", "Figures are whole numbers: figure 1, figure 2 …"]], w:`Take the start off first: ${t} ${MINUS} ${z.b} = ${t - z.b}, and ${t - z.b} ÷ ${z.m} = ${n}. It is figure ${n}.` }; },
  past:() => { const m = rnd(4, 8), n = rnd(4, 7), r = rnd(1, m - 1), s = m * n + r; return { q:`“There are ${s} blocks, and I take ${m} each time. After ${n + 1} times the rule says ${vs(r - m)}, so ${m - r} ${m - r === 1 ? "is" : "are"} left.”`, L:[[`${vs(r - m)} means there weren’t enough blocks to do it again`], [`The rule is wrong: it should never go below zero`, "The rule keeps going. The blocks don’t."], [`${m - r} is right, but it needs a negative sign`, "You can’t have fewer than no blocks."]], w:`After ${n} times there ${r === 1 ? "is" : "are"} ${r} left, and that isn’t enough to take ${m} again. So it stops there.` }; }
};
const prMis = misQ("pr-mis", PRM, { sweet:["one", "add"], mild:["one", "add", "st1", "dbl"], medium:["st1", "dbl", "gap", "back"], spicy:["gap", "back", "past"] });
const PR_PLAN = () => ({ sweet:[prAdd, prZero, prTable, prWords, prFar, prBack, prLin, prPic, prEqn, prMis], mild:[prZero, prTable, prWords, prEqn, prFar, prBack, prDbl, prDown, prTwo, prMis], medium:[prZero, prTable, prEqn, prFar, prBack, prDbl, prTwo, prDown, prLin, prMis], spicy:[prEqn, prTable, prBack, prZero, prTwo, prDown, prPic, prFar, prLin, or2(prMis, prDbl)] });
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
  const li_ = l => LVI[l], OUTZ = { out:true };
  /* one that isn't on the paper yet. When there are no more, the section stops there */
  const uq = (used, f, key) => { for(let t = 0; t < 900; t++){ const z = f(); if(!z) continue; const k = key(z); if(used.has(k)) continue; used.add(k); return z; } throw OUTZ; };
  /* the same, but a different k1 each time while there are any left (a new fraction, not only a new question) */
  const uq2 = (used, f, k1, k2) => { for(let t = 0; t < 1200; t++){ const z = f(); if(!z) continue; const a = "1:" + k1(z), b = k2(z); if(used.has(b) || t < 300 && used.has(a)) continue; used.add(a); used.add(b); return z; } throw OUTZ; };
  const SAFE = f => (...a) => { try{ return f(...a); } catch(e){ if(e === OUTZ) return null; throw e; } };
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
  const tplP = (s0, key) => { if(s0.over) return ovP(s0, key); if(s0.tpl.includes("<table")) return tabP(s0, key); if(s0.tpl.includes("|")) return s0.tpl.split("|").map(t => tplP(Object.assign({}, s0, { tpl:t }), key)).join(""); const s = plWz(s0); let t = s.tpl; const one = s.fields.length === 1 ? s.fields[0] : null; t = t.replace(/(<span class="f[nd]">)@(\d)@/g, (m, a, i) => a + (key ? gK(ansH(s.fields[+i])) : BX("n1"))).replace(/@(\d)@/g, (m, i) => key ? gK(ansH(s.fields[+i])) : LNF(s.fields.length > 1 && stripT(s.tpl).length > 22 ? "xs" : "")); if(/bx n1/.test(t)) t = t.replace(/class="fr frT0"/g, 'class="fr big frT0"'); return `<div class="stp ind">${/^\s*@0@[ a-z]*$/.test(s0.tpl) ? WD0("Answer:") : ""}<span class="nwf">${t}</span>${one && one.unit ? `<span class="wd tl">${one.unit}</span>` : ""}</div>`; };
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
    if(s.t === "pk") return pkP(s, key);
    if(s.mode === "ord") return s.L[0].k === "t" ? ORDW(s, key) : ORDP(s.L, key);
    if(s.mode === "bar") return `<div class="figRow ind">${BARS([key ? { d:s.d, n:0, on:s.sol, f:COLF.okF } : { d:s.d, n:0, no:true }], { h:46, W:Math.max(440, s.d * 21) })}</div>`;
    const X = s.fix ? s.X.filter((z, i) => s.fix[i] == null) : s.X, F0 = s.fix ? s.X.map((z, i) => s.fix[i] == null ? null : [s.fix[i], z, COLF.a]).filter(Boolean) : [];
    if(s.fix) return `<div class="figRow ind">${picS(lineQ({ a:s.a, b:s.b, small:s.small, at:F0.concat(key ? [[X[0].q.v, "here", COLF.ok]] : []) }), .172, 150)}</div>`;
    return (X[0].k === "t" ? LETW(X) : LETS(X)) + `<div class="figRow ind">${DOTL(X, Object.assign({ a:s.a, b:s.b, small:s.small }, s.b - s.a < 1 ? { big:[s.a, s.b] } : {}), key)}</div>`;
  }
  const labsT = L => L.map(z => z[1]);
  function fromQ0(it, sig, o){
    if(!it) return null; const s = it.steps[0], f = Object.assign({ fig:() => it.pic ? picS(it.pic) : "", why:s.why() }, o || {}), ask = f.ask || pTx(it.q), long = s.opts && s.opts.some(z => stripT(z.h).length > 44) || s.t === "form" && s.rows.some(r => r.opts && r.opts.some(z => stripT(z[1]).length > 52)) || !!s.over && s.over.P.W > 460 || s.t === "cf" && (s.labs.map(z => stripT(z[1])).join("").length > 26 || s.rows.some(r => stripT(r.h).length > 34)), base = Object.assign({ full:f.full != null ? f.full : long, ask }, f);
    /* a sum on its own is the question; the answer goes under the working */
    const sum = s.t === "num" && !f.ask && stripT(it.q) === "What is the answer?" && /= @0@$/.test(s.tpl) && s.tpl.slice(0, -5); if(sum) base.ask = `<span class="nw">${sum}</span>`;
    const st = s.t === "ctx" ? (L, key) => (key ? "" : `<div class="ind wt0">${L <= 1 ? "Write them the same way, or say how you can tell:" : "Show how you know:"}</div>` + wls(L <= 1 ? 1 : 2)) + ANS("Answer:", s.ans, key) : s.t === "mc" ? (L, key) => TICKS("", s.opts.map(z => z.h && z.h.svg ? picS(z.h.svg, .15, 46) : z.h), s.opts.findIndex(z => z.ok), key) + (it.sy ? QL("Say why.", it.sy, key) : "") : s.t === "num" ? (L, key) => { const w = key ? "" : wls(s.t === "num" && (s.tpl.includes("|") || s.tpl.includes("<table")) ? 0 : f.n != null ? f.n : s.over ? 0 : L >= 2 ? 2 : 1), t = tplP(sum ? Object.assign({}, s, { tpl:"= @0@" }) : s, key); return sum || /^\s*@0@[ a-z]*$/.test(s.tpl) ? w + t : w + t; } : s.t === "form" ? (L, key) => s.rows.map(r => rowP(r, L, key)).join("") : s.t === "cf" ? (L, key) => sortT(s.rows.map(r => [r.h, r.a]), s.labs, key, "", "", L) : (L, key) => bdP(s, key);
    return drawnQ(sig + (s.X ? s.X.map(z => z.k === "t" ? z.t : nmT(z)).sort().join() : stripT(it.q)) + "|" + (it.pic || "").length + "|" + (s.tpl || "") + (s.rows ? s.rows.map(r => stripT(r.h || r.lab)).join() : "") + (s.L ? s.L.map(z => z.k === "t" ? z.t : nmT(z)).join() : ""), Object.assign(base, { steps:f.steps || st }));
  }
  /* one from these makers that isn't on the paper yet, a different kind each time while there are any left */
  function quizQ(used, F, level, sig, o){
    const L = Array.isArray(F) ? F : [F]; for(let t = 0; t < 260; t++){ let it = null; try{ it = L[(nth0(used, sig) + t) % L.length](level); } catch(e){ it = null; } if(!it) continue; if(t < 60 && it.key && used.has(sig + "k:" + it.key) && L.length > 1) continue; const q = fromQ(it, sig, o); if(used.has(q.sigK)) continue; used.add(q.sigK); if(it.key) used.add(sig + "k:" + it.key); used.add(sig + "n" + (nth0(used, sig))); return q; } throw OUTZ;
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
     THE PAPER, PROBABILITY (tools/probability-a-quiz/ws/prob.js): what
     Multistage Experiments and Plan, Run and Judge a Simulation share on
     paper: trees with boxes to write in, grids and spinners to shade, and
     the quizzes' questions set out for a pencil. The card, the scaffolds
     and the key are the fractions family's (tools/fractions-quiz/ws/frc.js).
     ===================================================================== */
  PWORDS.push([/Tap every end of the tree/, "Ring every end of the tree"], [/Tap every square/, "Shade every square"], [/Choose the winning <b>totals<\/b>/, "Ring the winning <b>totals</b>"], [/choose the digits/, "ring the digits"], [/choose the faces/, "ring the faces"], [/choose the parts/, "shade the parts"], [/Choose a plan\./, "Finish the plan."]);
  /* a question from the quizzes */
  const qzQ = (used, L, level, sig, o) => quizQ(used, L, level, sig, o), DRQ = (sig, o) => drawnQ(sig, o), lwL = l => l === "sweet" ? "mild" : l;
  /* questions with a list of statements: no statement is printed twice on a paper */
  function qzR(used, L, level, sig, o){
    let last = null; const rw = it => it && it.steps && it.steps[0].rows ? it.steps[0].rows.map(r => sig + "r:" + stripT(String(r.h))) : [], F = (Array.isArray(L) ? L : [L]).map(f => l => { let best = null, b = 99; for(let t = 0; t < 200 && b; t++){ let it = null; try{ it = f(l); } catch(e){ it = null; } if(!it) continue; const c = rw(it).filter(x => used.has(x)).length; if(c < b){ best = it; b = c; } } return last = best; });
    const q = qzQ(used, F, level, sig, o); rw(last).forEach(x => used.add(x)); return q;
  }
  const fnZ = v => FN(v[0], v[1]), okT = (x, y, t, fs) => txG(x, y, t, fs, COLF.ok), whS = (x, y, w, h) => `<rect x="${f1n(x - w / 2)}" y="${f1n(y - h / 2)}" width="${f1n(w)}" height="${f1n(h)}" rx="7" fill="#fff"/>`;
  const bxS = (x, y, w, h) => `<rect x="${f1n(x - w / 2)}" y="${f1n(y - h / 2)}" width="${f1n(w)}" height="${f1n(h)}" rx="5" fill="#fff" stroke="#475569" stroke-width="1.8"/>`;
  /* a fraction to write on a picture, and a number to write: in the key they are filled in */
  const frS = (x, y, v, key, o) => { o = o || {}; const w = o.w || 40, h = o.h || 28; return key ? whS(x, y, w + 4, h * 1.9) + numG(x, y, fnZ(v), o.fs || 25, COLF.ok) : whS(x, y, w + 6, h * 2 + 10) + bxS(x, y - h / 2 - 4, w, h) + bxS(x, y + h / 2 + 4, w, h) + `<line x1="${f1n(x - w / 2 - 3)}" x2="${f1n(x + w / 2 + 3)}" y1="${f1n(y)}" y2="${f1n(y)}" stroke="${COLF.ink}" stroke-width="2.4"/>`; };
  const nbS = (x, y, v, key, o) => { o = o || {}; const w = o.w || 56, h = o.h || 30; return key ? whS(x, y, w, h) + okT(x, y + 7, v, o.fs || 21) : bxS(x, y, w, h); };
  /* a tree with places to write. ch, n and end: a number is printed, { bx:value } is written */
  function trP(z, key){
    const B = c => c && c.bx != null, last = z.br.length - 1, endW = (z.ends ? Math.max(...z.ends.map(t => chW(t, 15) * 1.06)) + 14 : 0) + (z.end ? 74 : 0) + 34;
    const q = Object.assign({ at:.8, fc:20, fs:17, pw:52 }, z, { endW, ch:(z.ch || []).map(R => R && R.map(c => B(c) ? { box:1 } : c)), n:(z.n || []).map(R => R && R.map(c => B(c) ? { box:1 } : c)), hot:key ? z.hot : null });
    /* a box to write in stands clear of the word at the end of its branch, and of the box below it */
    if((q.ch[last] || []).some(c => c && c.box)){ const g0 = trF(q), n0 = g0.node[last].length, Lx = g0.xs[last] - (last ? g0.xs[last - 1] + g0.pw / 2 : g0.root[0]) - g0.pw / 2, h2 = (((z.fo || {}).h || 28) * 2 + 25); q.at = Math.min(q.at, 1 - 31 / Lx); if(n0 > 1 && (q.ch[last] || []).some((c, i) => c && c.box && i % z.br[last] && q.ch[last][i - 1] && q.ch[last][i - 1].box)) q.gap = Math.max(q.gap || 66, h2 / q.at); }
    const r = trS(q), g = r.g; let s = r.s;
    (z.ch || []).forEach((R, k) => (R || []).forEach((c, i) => { if(B(c)){ const [x, y] = g.mid(k, i, k ? q.at : z.at0 || null); s += frS(x, y, c.bx, key, z.fo); } }));
    (z.n || []).forEach((R, k) => (R || []).forEach((c, i) => { if(B(c)) s += nbS(g.xs[k], g.node[k][i] + 34, c.bx, key, z.no); }));
    (z.end || []).forEach((c, i) => { if(!c) return; const x = g.W - 26, y = g.node[last][i]; s += B(c) ? frS(x, y, c.bx, key, z.fo) : numG(x, y, fnZ(c), 22, COLF.ink); });
    return svgQ(g.W, g.H, s, "treeP", "A tree diagram to finish");
  }
  /* what a quiz has you tap, to shade or to ring */
  function pkP(s, key){
    const G = s.G, on = new Set(key ? s.sol : []); let h = G.bg, t = "";
    G.C.forEach((c, i) => { const K = on.has(i) ? KOK : ["#64748b", "#fff"], a = `fill="${K[1]}" stroke="${K[0]}" stroke-width="${on.has(i) ? 3.4 : 1.4}"`; h += c.d ? `<path d="${c.d}" ${a} stroke-linejoin="round"/>` : `<rect x="${f1n(c.x)}" y="${f1n(c.y)}" width="${f1n(c.w)}" height="${f1n(c.h)}" rx="${c.r || 0}" ${a}/>`; });
    if(G.frame) h += `<rect x="${G.frame[0]}" y="${G.frame[1]}" width="${G.frame[2]}" height="${G.frame[3]}" fill="none" stroke="${COLF.line}" stroke-width="2.6"/>`;
    G.C.forEach((c, i) => { t += G.top(i); }); return `<div class="figRow ind">${picS(svgQ(G.W, G.H, h + t, "pkP", "Something to shade or ring"), .172)}</div>`;
  }
  /* the words in a line of maths, in the letters that words are set in */
  const plWz = s => Object.assign({}, s, { tpl:s.tpl.replace(/(^|>)([^<>]+)/g, (m, a, t) => a + t.replace(/(?:\ba )?[A-Za-z][a-z’]+(?:,? [A-Za-z][a-z’]*)*:?/g, w => `<span class="wd">${w}</span>`)) });
  /* numbers that are written on a picture */
  function ovP(s, key){ const { P, at } = s.over; return `<div class="figRow ind">${picS(svgQ(P.W, P.H, P.s + at.map(([x, y], i) => { const f = s.fields[i]; if(!f.fr) return nbS(x, y, vs(f.ans, 4) + (/%<\/text>/.test(P.s) ? "%" : ""), key, { w:52, h:30 }); const r = exQ(f.ans); return frS(x, y, [r.n, r.d], key); }).join(""), "ovP", P.aria), P.W < 385 ? .2 : .172)}</div>`; }
  /* outcomes to list: boxes, the first ones printed */
  const OUTB = (L, key, given, w) => `<div class="outB ind" style="--obw:${w || 13}mm">${L.map((t, i) => `<span class="${i < given ? "gv" : "bk"}">${i < given ? t : key ? gK(t) : ""}</span>`).join("")}</div>`;
  /* a chance to write as a fraction: boxes first, then a line · its key is as counted, then in simplest form */
  const CHB = (lab, n, d, L, key, tail) => { const v = cntF(n, d); return `<div class="stp ind chB">${lab ? `<span class="wt">${lab}</span>` : ""}${key ? gK(v) : L <= 1 ? FBX(false, n, d) : LNF("w")}${tail ? `<span class="wd tl">${tail}</span>` : ""}</div>`; };
  const NBL = (lab, v, key, u) => ANS(lab, v, key, u);
  const n_ = h => `<span class="nw">${h}</span>`;
  /* dollars: $3 and $3.25 */
  const amT = (v, u) => `${u}${isInt(r6(v)) ? r6(v) : r6(v).toFixed(2)}`;
  /* "Your turn" belongs to a section that is on its page */
  const turnOn = (P, G) => { let used = []; return (n, o, on) => { if(!n) used = []; const t = P.filter(p => [...p[0]].some(k => (on || []).includes(k))).map(p => p[1]).concat(G, P.map(p => p[1])).find(x => !used.includes(x)) || G[0]; used.push(t); return t; }; };
  /* a section that starts at Mild */
  const LO_S = o => !(o.levels || []).some(l => LVI[l] >= 1);
  /* =====================================================================
     THE PAPER, PATTERNS AND LINES (tools/patterns-lines-quiz/ws/plw.js):
     what Points and Patterns and Lines and Where They Meet share on paper:
     the words for a pencil, a grid with squares of a size in mm, a table,
     a number pattern and an equation to fill in, and figures of a pattern
     with a place to draw the next one at the same size. Colour is never
     the only clue: a line has its letter, and a start or a step has a word.
     ===================================================================== */
  PWORDS.push([/ Click two of its points\./, ""], [/^Click the start on this graph\./, "Mark the start on this graph."], [/^Click the point that is on both lines\./, "Mark the point that is on both lines. What are its coordinates?"], [/Tap the (pair|column) that shows/, "Ring the $1 that shows"], [/Tap the start/, "Ring the start"], [/Tap the square that it is in/, "Shade the square that it is in"], [/Tap them in order, starting/, "Write them in order, starting"], [/coloured/, "shaded"]);
  const eqv = (a, b) => Math.abs(a - b) <= 1e-6 * Math.max(1, Math.abs(b));          /* as in the quizzes' marking */
  const SYW = (f, t) => level => { const it = f(level); if(it && it.steps && it.steps[0].t === "mc" && li_(level) >= 2) it.sy = t; return it; };
  const PAGE = (k, f) => (level, i, o, used) => { if(used.has("pg" + k)) return null; used.add("pg" + k); return f(level, i, o, used); };
  const HD = t => `<div class="prfH ind">${t}</div>`, DIFF = t => row(`<b class="gK wdK">Answers will be different.${t ? " " + t : ""}</b>`), ONEOF = t => row(`<b class="gK wdK">${t}</b>`), p2L = L => `<div class="p2L">${L.map(t => PLINE(t)).join("")}</div>`;
  const BLT = (heads, rows, cls) => `<table class="tblP ind blT ${cls || ""}"><tr>${heads.map(t => `<th>${t}</th>`).join("")}</tr>${rows.map(r => `<tr>${heads.map((t, j) => j < r.length ? `<th class="rh">${r[j]}</th>` : "<td></td>").join("")}</tr>`).join("")}</table>`;
  const nw_ = h => `<span class="nw">${h}</span>`, low_ = l => li_(l) <= 1, OKC = COLF.ok;
  /* ---------- a grid: mm is the side of one square · FITM: as big as fits, 5.6 mm at most ---------- */
  const GRD = (W, mm, o, inner) => PLP(Object.assign({}, W, { sq:20, sqy:20, fs:12.5, max:null }, o || {}), mm || 5, inner), sqN = W => [Math.round((W.win[1] - W.win[0]) / (W.xg || 1)), Math.round((W.win[3] - W.win[2]) / (W.yg || 1))], FITM = (W, w, h, top) => { const [a, b] = sqN(W); return Math.min(top || 5.6, (w || 62) / a, (h || 70) / b); };
  const SEGL = (P, c, o) => Object.assign({ pts:P, c:c || PLN.ink, sw:2.6 }, o || {}), DOTS = (P, c, L) => P.map((p, i) => [p[0], p[1], L ? L[i] : "", c || PLN.ink]), LNZ = (z, c, o) => LP.ln(z, Object.assign({ c:c || LP.P.line, sw:2.8 }, o || {}));
  /* ---------- a cell to fill in is { a: its number } ---------- */
  const cellP = key => v => v && typeof v === "object" ? key ? gK(vs(v.a, 4)) : "" : v, TBP = (xs, ys, key, o) => LP.tab(xs.map(cellP(key)), ys.map(cellP(key)), Object.assign({ cls:"xyP" + ((o || {}).cls ? " " + o.cls : "") }, o || {}, { cls:"xyP" + ((o || {}).cls ? " " + o.cls : "") }));
  const TB2 = (xs, A, C, ha, hb, key, o) => LP.tab2(xs.map(cellP(key)), A.map(cellP(key)), C.map(cellP(key)), Object.assign({ ha, hb }, o || {})).replace('class="xyT two"', 'class="xyT xyP two"');
  const SQP_ = (L, key, o) => LP.seq(L.map(v => v && typeof v === "object" ? key ? gK(vs(v.a, 4)) : `<span class="ln sh sqL"></span>` : v), o);
  const tabP = (s, key) => `<div class="ind">${s.tpl.replace('class="xyT', 'class="xyT xyP').replace(/@(\d)@/g, (m, i) => key ? gK(ansH(s.fields[+i])) : "")}</div>`;
  /* a pair to write */
  const PRP = (p, key, lab) => key ? gK(`${lab ? `<span class="prL">${lab}</span>` : ""}${LP.pt(p)}`) : `<span class="prW">${lab ? `<span class="prL">${lab}</span>` : ""}(<span class="ln sh xs"></span>,<span class="ln sh xs"></span>)</span>`;
  const PRow = (p, key, lab, w) => `<div class="stp ind">${w ? WD0(w) : ""}${PRP(p, key, lab)}</div>`;
  /* the start and the step · an equation: boxes in their places first, then a line */
  const SSP = (m, b, key, w) => `<div class="stp ind ssP">${W_((w || ["Start", "Step"])[0] + ":")}${key ? gK(vs(b, 3)) : `<span class="ln sh sm_"></span>`}${W_((w || ["Start", "Step"])[1] + ":")}${key ? gK(sgn(m)) : `<span class="ln sh sm_"></span>`}</div>`;
  const EQP = (m, b, key, L, lab) => `<div class="stp ind">${lab ? W_(lab) : ""}${key ? gK(eqP(m, b)) : L <= 0 && m > 0 && b > 0 ? `<span class="nwf">${nw_(`${LP.Y} =`)}${BX("n1")}${nw_(`${LP.X} +`)}${BX("n1")}</span>` : `<span class="nwf">${nw_(`${LP.Y} =`)}</span>${LNF("w")}`}</div>`;
  /* ---------- a question from the quizzes, also when its answer is an equation or a point to mark ---------- */
  function fromQ(it, sig, o){
    if(!it) return null; const s = it.steps[0], f = o || {}; if(s.t !== "eqn" && s.t !== "plot") return fromQ0(it, sig, o);
    const id = sig + stripT(it.q) + "|" + JSON.stringify(s.L || s.ans) + (it.pic || "").length, B = { ask:f.ask || pTx(it.q), why:f.why != null ? f.why : s.why(), full:!!f.full, side:!!f.side, cc:f.cc || "" };
    if(s.t === "eqn") return DRQ(id, Object.assign(B, { fig:f.fig != null ? f.fig : () => it.pic ? picS(it.pic) : "", steps:(L, key) => (key ? "" : wls(f.n != null ? f.n : L >= 2 ? 1 : 0)) + EQP(s.L.m, s.L.b, key, f.bx != null ? f.bx : 1, "") }));
    const W = s.plane, mm = () => FITM(W, 62, 66); return DRQ(id, Object.assign(B, { fig:() => GRD(W, mm()), figKey:() => GRD(W, mm(), { pts:(W.pts || []).concat(s.ans.map(p => [p[0], p[1], "", OKC])), lines:(W.lines || []).concat(f.join ? [SEGL(s.ans, OKC)] : []) }), steps:f.steps || ((L, key) => "") }));
  }
  /* somebody's mistake: choices at Sweet and Mild, a line to write from Medium */
  const MISQ = (used, F, level, sig) => { const wr = li_(level) >= 2 && OPTS.space !== "full" || OPTS.space === "lines"; let last = null; const q = qzQ(used, (Array.isArray(F) ? F : [F]).map(f => l => last = f(l)), level, sig, { n:0 }); if(!q || !wr) return q; const s = last.steps[0], ok = s.opts.find(z => z.ok).h; return Object.assign(q, { full:false, steps:(L, key) => key ? ONEOF(ok) : wls(2) }); };
  /* ---------- figures of a pattern in a row, and a place to draw one at the same size.
     L = [{ n, d: it is drawn by the student }] · unit: the size of one piece on the picture ---------- */
  const LATQ = { sq:"sq", matchSquares:"sd", panes:"sd", stairOutline:"sd", matchTriangles:"iso" }, latOf = id => { const t = ST.figP(id, 2).P[0].e.t; return LATQ[id] || (t === "sq" ? "sq" : t === "dot" ? "box" : ""); }, DRAWN_ = id => !!latOf(id);
  function figD(id, L, key, o){
    o = o || {}; const fs = o.fs || 17, gap = o.gap || 26, W0 = o.W || 940, kd = latOf(id), box = n => { const F = ST.figP(id, n), b = F && F.n ? F.box : null; return b || { minX:0, maxX:1, minY:-1, maxY:0, w:1, h:1 }; };
    const S = L.map(z => { const b = Object.assign({}, box(z.d && z.big ? z.big : z.n)); if(z.d){ const al = ST.PATS[id].align === "bottom", F = v => Math.floor(v + 1e-6), C = v => Math.ceil(v - 1e-6); b.minX = F(b.minX) - 1; b.maxX = C(b.maxX) + 1; b.minY = F(b.minY) - 1; b.maxY = al ? C(b.maxY) : C(b.maxY) + 1; b.w = b.maxX - b.minX; b.h = b.maxY - b.minY; } return { z, b, d:z.d }; });
    const mn = fs * 4.3, wide = s => S.reduce((a, q) => a + Math.max(mn, q.b.w * s), 0) + gap * (S.length - 1); let s = Math.min(o.unit || 30, (o.H || 190) / Math.max(...S.map(q => q.b.h))); while(wide(s) > W0 - 4 && s > 8) s *= .98;
    const H = Math.max(...S.map(q => q.b.h)) * s, y0 = 4 + H, W = Math.max(wide(s) + 4, 40); let x = 2, h = "";
    S.forEach(q => { const w = Math.max(mn, q.b.w * s), xc = x + w / 2, cx = (q.b.minX + q.b.maxX) / 2, X = u => xc + (u - cx) * s, Y = v => y0 - (q.b.maxY - v) * s, F = ST.figP(id, q.z.n), n0 = F ? F.n : 0;
      if(q.d){ const { minX:a, maxX:c, minY:e, maxY:g } = q.b; let p = ""; if(kd === "sq"){ for(let i = a; i <= c + 1e-6; i++) p += `M${f1n(X(i))} ${f1n(Y(e))}V${f1n(Y(g))}`; for(let j = e; j <= g + 1e-6; j++) p += `M${f1n(X(a))} ${f1n(Y(j))}H${f1n(X(c))}`; h += `<path d="${p}" fill="none" stroke="#a9b8cb" stroke-width="1.2"/>`; }
        else if(kd === "sd"){ for(let i = a; i <= c + 1e-6; i++) for(let j = e; j <= g + 1e-6; j++) h += `<circle cx="${f1n(X(i))}" cy="${f1n(Y(j))}" r="2.3" fill="#64748b"/>`; } else if(kd === "iso"){ const r = Math.sqrt(3) / 2; for(let j = 0; j * r <= g - e + 1e-6; j++) for(let i = a - 1; i <= c + 1; i++){ const u = i + (j % 2 ? .5 : 0); if(u >= a - 1e-6 && u <= c + 1e-6) h += `<circle cx="${f1n(X(u))}" cy="${f1n(Y(g - j * r))}" r="2.3" fill="#64748b"/>`; } }
        h += `<rect x="${f1n(X(a))}" y="${f1n(Y(e))}" width="${f1n((c - a) * s)}" height="${f1n((g - e) * s)}" fill="none" stroke="#64748b" stroke-width="1.6"${kd === "sq" ? "" : ' rx="6" stroke-dasharray="6 4"'}/>`; }
      if((!q.d || key) && n0){ const B = F.box; h += ST.figG(id, q.z.n, X((B.minX + B.maxX) / 2), Y((B.minY + B.maxY) / 2), s, q.d ? c => c.b === q.z.n && q.z.n > 1 ? ["#4ade80", "#14532d"] : ["#dcfce7", "#166534"] : LP.tintP(id, o)); }
      h += `<text class="ui" x="${f1n(xc)}" y="${f1n(y0 + fs * 1.4)}" font-size="${fs}" text-anchor="middle" fill="#334155">Figure ${q.z.n}</text>`; x += w + gap; });
    return { svg:svgQ(W, y0 + fs * 1.9, h, "figD", `${ST.PATS[id].name}: figures ${L.map(z => z.n).join(", ")}`), s };
  }
  const FGD = (id, L, key, o) => picS(figD(id, L, key, o).svg, (o || {}).k || .172, (o || {}).mx || 162);
  const FIGT = h => `<div class="figRow ind">${h}</div>`;
  /* the pieces of a pattern in words */
  const NOUN = (id, n) => nounN(id, n == null ? 2 : n), pickP = (used, level, sig, ok) => uq(used, () => patOf(level, ok), z => sig + z.id);
  /* =====================================================================
     POINTS AND PATTERNS (tools/patterns-lines-quiz/ws/ptp.js). A to G: a
     point is a pair of numbers, across first, also between the grid lines.
     H to N: a pattern is a start and a step.
     ===================================================================== */
  const LVW = { sweet:[0, 6, 0, 6], mild:[-5, 5, -5, 5], medium:[-5, 5, -5, 5], spicy:[-5, 5, -5, 5] }, WNP = (w, z) => Object.assign({ win:w }, z || {}), lbU = (p, q) => q[0] - p[0] > .1 && q[0] - p[0] < 1.6 && q[1] - p[1] > -.6 && q[1] - p[1] < 1.6 /* q is under the letter of p */, difP = (P, p) => !P.some(q => Math.abs(q[0] - p[0]) < .9 && Math.abs(q[1] - p[1]) < .9 || lbU(p, q) || lbU(q, p)), LETP = "ABCDEFGH";
  /* n points that keep out of each other's way, each with its letter clear of the edge */
  const ptsN = (n, f) => { const P = []; for(let t = 0; t < 400 && P.length < n; t++){ const p = f(); if(p && difP(P, p)) P.push(p); } return P; };
  /* ---------- A: read the points ---------- */
  function wRead(level, i, o, used){
    const l = li_(level);
    if(l <= 1){ const w = LVW[level], P = uq(used, () => { const K = l ? [[1, 1], [-1, 1], [-1, -1], [1, -1]] : [[1, 1], [1, 1], [1, 1], [1, 1]], L = []; shuffle(K).forEach((q, j) => { for(let t = 0; t < 60; t++){ const p = [j % 2 ? hfv(.5, l ? 4.5 : 5) : rnd(1, l ? 4 : 5), j % 2 ? half() ? hfv(.5, l ? 4.5 : 5) : rnd(1, 4) : hfv(.5, l ? 4.5 : 5)].map((v, d) => v * q[d]); if(p[0] !== p[1] && p[0] !== -.5 && p[1] !== -.5 && difP(L, p)){ L.push(p); break; }          } });          /* −0.5 would be on top of the numbers of an axis */ return L.length === 4 ? L : null; }, L => "rd" + L.join(";"));
      return DRQ("rd" + P.join(";"), { ask:l ? "Write the coordinates of each point." : "Write the coordinates of each point. Some of them are halfway between the lines.", fig:() => GRD(WNP(w), l ? 5.2 : 7.4, { pts:DOTS(P, null, LETP) }), steps:(L, key) => `<div class="ind prG">${P.map((p, j) => PRP(p, key, LETP[j])).join("")}</div>`, why:`Across first, then up or down. For ${LETP[1]}: ${goW(P[1])}.` }); }
    const g = level === "medium" ? .1 : uq(used, () => pick([.2, .25, .5, .05]), () => "g" + nth(used, "rdg")), z = g === .5 ? 5 : g === .05 ? .5 : 1, W0 = lookAt([rnd(-4, 3) * z + z / 2, rnd(-4, 3) * z + z / 2], g, { z }), [a, b, c, d] = W0.win, u = (lo, hi) => { let v; do v = r6(lo + rnd(1, Math.round((hi - lo) / g) - 1) * g); while(Math.abs(v / z - Math.round(v / z)) < 1e-6); return v; };
    const far = (P, p) => !P.some(q => Math.abs(q[0] - p[0]) < 4 * g + .01 * z && Math.abs(q[1] - p[1]) < 4 * g + .01 * z), P = uq(used, () => { const L = []; for(let t = 0; t < 300 && L.length < 3; t++){ const p = [u(a, b), u(c, d)]; if(far(L, p) && p[0] < b - 2 * g && p[1] < d - g && p[0] !== p[1]) L.push(p); } return L.length === 3 ? L : null; }, L => "rl" + L.join(";"));
    const kk = Math.round(z / g), sw = 1 / g; return DRQ("rl" + P.join(";"), { ask:level === "medium" ? "This is a close look at one part of the plane. Every small square is 0.1 wide. Write the coordinates." : "This is a close look at one part of the plane. What is one small square worth? Then write the coordinates.", fig:() => PLP(Object.assign({}, W0, { sq:20, fs:kk >= 10 ? 21 : 15, pts:P.map((p, j) => [p[0], p[1], LETP[j]]) }), kk >= 10 ? 2.9 : 5.6), steps:(L, key) => (level === "spicy" ? NBL("One small square is worth", nP(g), key) : "") + `<div class="ind prG">${P.map((p, j) => PRP(p, key, LETP[j])).join("")}</div>`, why:`${LETP[0]} is between ${nP(Math.floor(P[0][0] / z + 1e-9) * z)} and ${nP(Math.ceil(P[0][0] / z - 1e-9) * z)} across. ${level === "spicy" ? `There are ${kk} small squares from one number to the next: ${nP(z)} ÷ ${kk} = ${nP(g)}.` : "Count the tenths away from zero when the number is negative."}` });
  }
  /* ---------- B: plot the points: they make a shape, so a slip can be seen ---------- */
  const SHP = [["a square", [[0, 1.5], [1.5, 3], [3, 1.5], [1.5, 0]]], ["a rectangle", [[0, .5], [0, 2], [3.5, 2], [3.5, .5]]], ["a kite", [[1.5, 0], [0, 2.5], [1.5, 3.5], [3, 2.5]]], ["a parallelogram", [[0, 0], [1, 2.5], [4, 2.5], [3, 0]]], ["an isosceles triangle", [[0, .5], [2, 3.5], [4, .5]]], ["a trapezium", [[0, 0], [.5, 2.5], [2.5, 2.5], [4, 0]]], ["a rhombus", [[1, 0], [0, 2], [1, 4], [2, 2]]], ["a square", [[0, .5], [0, 3], [2.5, 3], [2.5, .5]]], ["an arrowhead", [[0, 0], [1.5, 3.5], [3, 0], [1.5, 1]]], ["a right‑angled triangle", [[0, 0], [0, 2.5], [3.5, 0]]]];
  function wPlot(level, i, o, used){
    const l = li_(level);
    if(l === 3){ const [sx, sy] = uq(used, () => [pick([5, 10, 20]), pick([.5, .1, 2, .2])], z => "ps" + z), P = ptsN(4, () => [rnd(-4, 4) * sx + (half() ? sx / 2 : 0), r6(rnd(-4, 4) * sy + (half() ? sy / 2 : 0))]).filter(p => Math.abs(p[0]) <= 5 * sx && Math.abs(p[1]) <= 5 * sy), hiX = Math.max(...P.map(p => Math.abs(p[0]))), hiY = Math.max(...P.map(p => Math.abs(p[1]))); if(P.length < 4 || hiX <= 2.5 * sx || hiY <= 2.5 * sy) return wPlot(level, i, o, used);
      const w = [-5 * sx, 5 * sx, -5 * sy, 5 * sy].map(r6), G = { win:w, xg:sx, yg:sy }; return DRQ("ps" + P.join(";"), { ask:`The axes have no numbers yet. Choose what one square is worth, across and up, so that all of these points fit. Number the axes, and plot them: ${P.map((p, j) => `<span class="nb">${LETP[j]}${pH(p)}</span>`).join(", ")}.`, full:false, fig:() => GRD(G, 5, { xf:() => "", yf:() => "" }), figKey:() => GRD(G, 5, { pts:DOTS(P, OKC, LETP), xe:sx >= 10 ? 2 : 1 }), steps:(L, key) => `<div class="stp ind">${W_("One square:")}${key ? gK(nP(sx)) : LNF("xs")}<span class="wd tl">across,</span>${key ? gK(nP(sy)) : LNF("xs")}<span class="wd tl">up.</span></div>`, why:"This is one way. Any scale is right if every point fits, and every square on an axis is worth the same." }); }
    if(l === 2){ const a = rnd(-3, 1), b = rnd(-3, 1), T = pick(SHP.filter(s => s[1].length === 4)), P = uq(used, () => { const r = rnd(-3, 3) / 10, q = rnd(-3, 3) / 10; return T[1].map(p => [r6(a + .2 + p[0] * .4 + r * .5), r6(b + .2 + p[1] * .4 + q * .5)]).map(p => p.map(v => Math.round(v * 10) / 10)); }, L => "pm" + L.join(";")), w = [a, a + 2, b, b + 2], W0 = { look:46, win:w, xg:.1, yg:.1, bold:1, half:.5 }; if(P.some(p => p[0] < a || p[0] > a + 2 || p[1] < b || p[1] > b + 2)) return wPlot(level, i, o, used);
      return DRQ("pm" + P.join(";"), { ask:`Every small square is 0.1 wide. Plot these points: ${P.map((p, j) => `<span class="nb">${LETP[j]}${pH(p)}</span>`).join(", ")}.`, fig:() => PLP(Object.assign({}, W0, { sq:20, fs:21 }), 2.9), figKey:() => PLP(Object.assign({}, W0, { sq:20, fs:21, pts:P.map((p, j) => [p[0], p[1], LETP[j], OKC]) }), 2.9), steps:(L, key) => QL("Which point is furthest to the left? Which is furthest to the right?", (() => { const X = P.map(p => p[0]), F = v => X.map((x, j) => eqv(x, v) ? LETP[j] : "").filter(Boolean).join(" and "); return `Left: ${F(Math.min(...X))}. Right: ${F(Math.max(...X))}.`; })(), key), why:"Find the whole number first. Then count the tenths, away from zero when the number is negative." }); }
    const w = LVW[level], [nm, S] = uq(used, () => pick(SHP), z => "pp" + z[0]), mx = Math.max(...S.map(p => p[0])), my = Math.max(...S.map(p => p[1])), dx = l ? hv(-4, 4 - mx) : hv(.5, 5.5 - mx), dy = l ? hv(-4, 4 - my) : hv(.5, 5.5 - my), P = S.map(p => [r6(p[0] + dx), r6(p[1] + dy)]);
    return DRQ("pp" + nm + P.join(";"), { ask:`Plot these points: ${P.map((p, j) => `<span class="nb">${LETP[j]}${pH(p)}</span>`).join(", ")}. Join them in order, and back to A. What shape is it?`, fig:() => GRD(WNP(w), l ? 5.4 : 7.6), figKey:() => GRD(WNP(w), l ? 5.4 : 7.6, { pts:DOTS(P, OKC, LETP), lines:[SEGL(P.concat([P[0]]), OKC)] }), steps:(L, key) => NBL("It is", nm, key), why:"Across first, then up or down. If the shape looks wrong, check each pair again." });
  }
  /* ---------- C: between the lines ---------- */
  function wBtw(level, i, o, used){
    const k = nth(used, "bt") % 4, l = li_(level);
    if(k === 0 && l < 3) return PQ_(used, [ptBtw], level, "bt");
    if(k === 1 && l){ return PQ_(used, [ptOrder], level, "bo"); }
    if(k === 2 || k === 0){ const s = l === 0, w = s ? [0, 5, 0, 5] : [-4, 4, -4, 4], [x, y] = uq(used, () => [rnd(w[0], w[1] - 1), rnd(w[2], w[3] - 1)], z => "bs" + z), sq = [[x, y], [x + 1, y], [x + 1, y + 1], [x, y + 1]], inb = g => `<polygon points="${sq.map(p => `${f1n(g.X(p[0]))},${f1n(g.Y(p[1]))}`).join(" ")}" fill="#94a3b8" fill-opacity=".45" stroke="#334155" stroke-width="2"/>`, n = l + 2;
      const F = key => { const W = { win:w, sq:20, fs:12.5 }, g = planeGeo(W); return GRD(WNP(w), s ? 7 : 5.4, key ? { pts:[[x + .5, y + .5, "", OKC], [x + .2, y + .8, "", OKC]].concat(l > 1 ? [[x + .9, y + .3, "", OKC]] : []).slice(0, n) } : {}, inb(g)); };
      return DRQ("bs" + x + "," + y, { ask:l > 1 ? `Write ${wordN(n)} points that are inside the shaded square. At least one of them has to use hundredths.` : `Write ${wordN(n)} points that are inside the shaded square.`, fig:() => F(0), figKey:() => F(1), steps:(L, key) => key ? DIFF(`Every first number is between ${nP(x)} and ${nP(x + 1)}, and every second number is between ${nP(y)} and ${nP(y + 1)}. One is ${pH([x + .5, y + .5])}${l > 1 ? `, and another is ${pH([r6(x + .25), r6(y + .75)])}` : ""}.`) : `<div class="ind prG">${upTo(n).map(() => PRP(null, 0)).join("")}</div>` + (l > 1 ? QL("How many points are inside it?", "", 0) : ""), why:l > 1 ? "There are more than you can count: between any two numbers there is always another one." : "The corners and the sides of the square aren’t inside it." }); }
    const g = [1, 1, .1, .01][l], y = l ? rnd(-4, 4) : rnd(1, 5), a = uq(used, () => l > 1 ? r6(rnd(-30, 30) * g * (l > 2 ? 3 : 1)) : l ? rnd(-5, 4) : rnd(1, 4), z => "bl" + z), b = r6(a + g); return DRQ("bl" + a + y, { ask:`A is ${pH([a, y])} and B is ${pH([b, y])}. Write three points that are on the straight line from A to B.`, steps:(L, key) => key ? DIFF(`The second number is always ${nP(y)}, and the first is between ${nP(a)} and ${nP(b)}: ${[.2, .5, .75].map(t => pH([r6(a + t * g), y])).join(", ")}.`) + QL("How many could you write?", "As many as you like", 1) : `<div class="ind prG">${upTo(3).map(() => PRP(null, 0)).join("")}</div>` + QL("How many could you write?", "", 0), why:"However close two points are, there are more points between them." });
  }
  /* a card from the quizzes */
  const PQ_ = (used, F, level, sig, o) => qzQ(used, F, level, sig, o);
  /* ---------- D: the other way round ---------- */
  function wSwap(level, i, o, used){
    const l = li_(level), k = nth(used, "sw") % 3; if(k === 1 && l < 2) return PQ_(used, [ptSame], level, "sm"); if(k === 2 && l !== 1) return PQ_(used, [ptWay], level, "wy");
    const w = l ? [-5, 5, -5, 5] : [0, 6, 0, 6], n = l ? 3 : 2, P = uq(used, () => { const L = ptsN(n, () => { const p = l > 1 ? [hv(-4.5, 4.5), hv(-4.5, 4.5)] : l ? [rnd(-4, 4), rnd(-4, 4)] : [rnd(1, 5), hv(0, 5)]; return Math.abs(p[0] - p[1]) < 1.5 ? null : p; }), A = L.concat(L.map(p => [p[1], p[0]])); return L.length === n && L.every(p => p[0] !== p[1]) && A.every((p, j) => A.every((q, m) => m <= j || Math.abs(p[0] - q[0]) >= .9 || Math.abs(p[1] - q[1]) >= .9)) ? L : null; }, L => "sp" + L.join(";"));
    return DRQ("sp" + P.join(";"), { ask:`Plot ${P.map((p, j) => `<span class="nb">${LETP[j]}${pH(p)}</span>`).join(P.length > 2 ? ", " : " and ")}. Then swap the two numbers of each one, and plot those points as well.`, fig:() => GRD(WNP(w), l ? 5.2 : 7.2), figKey:() => GRD(WNP(w), l ? 5.2 : 7.2, { pts:DOTS(P, PLN.ink, LETP).concat(P.map((p, j) => [p[1], p[0], LETP[j] + "′", OKC])), lines:[SEGL([[Math.max(w[0], w[2]), Math.max(w[0], w[2])], [w[1], w[3]]], "#64748b", { dash:"6 5", sw:2 })] }), steps:(L, key) => (l ? QL("What do you notice about each pair?", "They are mirror images. The mirror goes through (0, 0), (1, 1), (2, 2) and so on.", key) : "") + QL("When does swapping the numbers give the same point?", "When both numbers are the same, like (3, 3)", key), why:`The first number always says how far across. ${pH(P[0])} and ${pH([P[0][1], P[0][0]])} are two different places.` });
  }
  /* ---------- E: corners, halfway and the axes ---------- */
  function wCorn(level, i, o, used){
    const l = li_(level), k = nth(used, "co") % 3; if(k === 1) return PQ_(used, [ptAxis], l === 2 ? "mild" : level, "ax"); if(k === 2 && l) return PQ_(used, [ptClue], level, "cl");
    if(k === 0 && l < 3){ return PQ_(used, [ptRect], level, "rc", { n:0 }); }
    const [x, y, a, b] = uq(used, () => { const x = hv(l ? -4 : 0, 1), y = hv(l ? -4 : 0, 1), a = hv(1.5, 4), b = hv(1.5, 4); return a === b || x + a > (l ? 5 : 6) || y + b > (l ? 5 : 6) ? null : [x, y, a, b]; }, z => "rr" + z), P = [[x, y], [r6(x + a), y], [r6(x + a), r6(y + b)], [x, r6(y + b)]], w = l ? [-5, 5, -5, 5] : [0, 6, 0, 6];
    return DRQ("rr" + P.join(";"), { ask:`Draw a rectangle with corners at A${pH(P[0])} and C${pH(P[2])}, and with its sides along the grid. Write its other two corners.`, fig:() => GRD(WNP(w), l ? 5.2 : 7.2), figKey:() => GRD(WNP(w), l ? 5.2 : 7.2, { pts:DOTS(P, OKC, "ABCD"), lines:[SEGL(P.concat([P[0]]), OKC)] }), steps:(L, key) => `<div class="ind prG">${PRP(P[1], key, "B")}${PRP(P[3], key, "D")}</div>` + `<div class="stp ind">${W_("It is")}${key ? gK(nP(a)) : LNF("xs")}<span class="wd tl">wide and</span>${key ? gK(nP(b)) : LNF("xs")}<span class="wd tl">high.</span></div>`, why:"Two corners that are level have the same second number. Two that are one above the other have the same first number." });
  }
  /* ---------- F: read the scale ---------- */
  function wScale(level, i, o, used){
    const l = li_(level); if(l === 3 && nth(used, "sc") % 2) return PQ_(used, [ptScale], level, "sc");
    const [gx, gy] = uq(used, () => l === 0 ? [1, pick([2, 5, 10])] : l === 1 ? [pick([1, 2]), pick([5, 10, 2, 20])] : l === 2 ? [pick([.5, 5, 10]), pick([.5, .2, 2, 20])] : [pick([.2, .25, 50, 4]), pick([.1, 25, 200, .5])], z => "sg" + z), four = l > 1, w = four ? [-4 * gx, 4 * gx, -4 * gy, 4 * gy] : [0, 6 * gx, 0, 7 * gy], xe = l > 1 ? 2 : 1, ye = l ? 2 : 1, h = u => l && u !== .25 && half() ? .5 : 0;
    const P = ptsN(3, () => { const sd = u => half() ? rnd(-3, -2) - h(u) : rnd(1, 3) + h(u), a = four ? sd(gx) : rnd(1, 5) + h(gx), b = four ? sd(gy) : rnd(1, 6) + h(gy); return [a, b]; }).map(p => [r6(p[0] * gx), r6(p[1] * gy)]); if(P.length < 3) return wScale(level, i, o, used); const W = { win:w.map(r6), xg:gx, yg:gy };
    return DRQ("sg" + P.join(";"), { ask:"Look at the numbers on the axes first. What is one square worth? Then write the coordinates.", fig:() => GRD(W, four ? 6 : 7, { pts:DOTS(P, null, LETP), xe, ye }), steps:(L, key) => `<div class="stp ind">${W_("One square:")}${key ? gK(nP(gx)) : LNF("xs")}<span class="wd tl">across,</span>${key ? gK(nP(gy)) : LNF("xs")}<span class="wd tl">up.</span></div><div class="ind prG">${P.map((p, j) => PRP(p, key, LETP[j])).join("")}</div>`, why:`A is ${nP(Math.abs(r6(P[0][0] / gx)))} ${sqs(P[0][0] / gx)} across, and each is worth ${nP(gx)}. It is ${nP(Math.abs(r6(P[0][1] / gy)))} ${sqs(P[0][1] / gy)} ${P[0][1] < 0 ? "down" : "up"}, and each is worth ${nP(gy)}.` });
  }
  /* ---------- G: what do the points share? ---------- */
  const RULG = { sweet:[["y is always 4", x => 4, "h"], ["x is always 3", null, "v", 3], ["y is the same as x", x => x], ["y is 2 more than x", x => x + 2], ["y is double x", x => 2 * x, "", 0, 3], ["y is 1 less than x", x => x - 1]], mild:[["y is double x", x => 2 * x, "", 0, 2], ["y is 3 more than x", x => x + 3], ["x and y add up to 5", x => 5 - x], ["y is 2 less than x", x => x - 2], ["y is half of x", x => x / 2], ["x is always −2", null, "v", -2]], medium:[["y is the opposite of x", x => -x], ["x and y add up to 1", x => 1 - x], ["y is half of x", x => x / 2], ["y is double x, and then 1 more", x => 2 * x + 1, "", 0, 2], ["y is always −2.5", x => -2.5, "h"], ["y is 4 less than x", x => x - 4]], spicy:[["y is double x, take away 3", x => 2 * x - 3, "", 0, 4], ["x and y add up to −2", x => -2 - x], ["y is 1 more than half of x", x => x / 2 + 1], ["y is double x, and then 1.5 more", x => 2 * x + 1.5, "", 0, 1.5], ["y is 3 times x", x => 3 * x, "", 0, 1.5], ["y is the opposite of x, and then 2 more", x => 2 - x]] };
  function wShare(level, i, o, used){
    const l = li_(level); if(nth(used, "sh") % 3 === 2) return PQ_(used, [ptShare], level, "sh"); const R = uq(used, () => pick(RULG[level]), z => "sr" + z[0]), w = l ? [-5, 5, -5, 5] : [0, 6, 0, 6];
    const X = R[2] === "v" ? null : shuffle(l ? [-4, -3, -2, -1, 0, 1, 2, 3, 4].concat(l > 1 ? [-2.5, -.5, 1.5, 2.5] : []) : [0, 1, 2, 3, 4, 5, 1.5]).map(x => [x, r6(R[1](x))]).filter(p => p[1] >= w[2] && p[1] <= w[3]), A = R[2] === "v" ? shuffle(l ? [-4, -2.5, -1, 1, 2.5, 4] : [1, 2.5, 4, 5, 0]).map(y => [R[3], y]) : X, P = []; A.forEach(p => { if(P.length < 4 && !P.some(q => Math.abs(q[0] - p[0]) < .9 && Math.abs(q[1] - p[1]) < .9)) P.push(p); }); const E = A.find(p => !P.includes(p)) || A[0], NP = R[2] === "v" ? [R[3], l ? 7 : 8] : [l ? 7 : 8, r6(R[1](l ? 7 : 8))];
    return DRQ("sr" + R[0], { ask:"What is the same about all of these points? Finish the rule. Then mark one more point that follows it.", fig:() => GRD(WNP(w), l ? 5.2 : 7, { pts:DOTS(P) }), figKey:() => GRD(WNP(w), l ? 5.2 : 7, { pts:DOTS(P).concat([[E[0], E[1], "", OKC]]) }), steps:(L, key) => (L <= 1 && !key ? `<div class="ind prG">${P.map(p => PRP(null, 0)).join("")}</div>` : "") + PLK("For every point,", R[0], key) + `<div class="stp ind">${W_("Would")}<span class="nwf">${pH(NP)}</span><span class="wd tl">follow it?</span>${CW(["yes", "no"], key ? 0 : -1)}</div>`, why:`The points: ${P.map(p => pH(p)).join(", ")}. Say the two numbers of each one, one after the other.` });
  }
  /* ---------- H: draw the next figure ---------- */
  const UN = { unit:38 }; /* the squares on paper are up to 6.5 mm wide, and never narrower than 3.4 mm */
  function wNext(level, i, o, used){
    const l = li_(level), L = l === 3 ? [{ n:1, d:1, big:2 }, { n:2 }, { n:3 }, { n:4, d:1 }] : [{ n:1 }, { n:2 }, { n:3 }, { n:4, d:1 }], z = uq(used, () => patOf(level, (m, b, id) => DRAWN_(id) && ST.cntP(id, 4) <= 40 && figD(id, L, 0, UN).s >= 20), q => "dn" + q.id), nt = NOUN(z.id), Y = n => yv(z.m, z.b, n), ns = L.map(q => q.n);
    return DRQ("dn" + z.id, { full:true, ask:l === 3 ? "Figures 2 and 3 of a pattern. Draw figure 4, and go back to draw figure 1." : `Here are three figures of a pattern. Draw the next one${l ? ", and shade what is new in it" : ""}.`, steps:(LL, key) => FIGT(FGD(z.id, L, key, UN)) + `<div class="nxG ind"><div>${TBP(ns, ns.map(n => ({ a:Y(n) })), key, { hx:"Figure", hy:cap(nt) })}</div><div>` + `<div class="stp">${W_("Each time,")}${key ? gK(z.m) : LNF("xs")}<span class="wd tl">${NOUN(z.id, z.m)} ${z.m === 1 ? "is" : "are"} added.</span></div>` + (LL >= 1 ? QL("Where do the new ones go?", ST.WD[z.id] && ST.WD[z.id][1] && ST.WD[z.id][1] !== "more each time" ? `${z.m} ${ST.WD[z.id][1]}` : "The darker ones on the drawing", key) : "") + "</div></div>", why:`${ns.map(n => Y(n)).join(", ")}: ${vs(z.m)} more each time.` });
  }
  /* ---------- I: figure 0 ---------- */
  function wZero(level, i, o, used){
    const l = li_(level), k = nth(used, "z0"), L0 = [{ n:0, d:1, big:1 }, { n:1 }, { n:2 }, { n:3 }]; if(l >= 2 && k % 2) return PQ_(used, [prZero], level, "zq");
    const z = uq(used, () => patOf(level, (m, b, id) => DRAWN_(id) && ST.cntP(id, 3) <= 40 && figD(id, L0, 0, UN).s >= 20), q => "dz" + q.id), nt = NOUN(z.id);
    return DRQ("dz" + z.id, { full:true, ask:"Go back one step. Draw figure 0.", steps:(L, key) => FIGT(FGD(z.id, L0, key, UN)) + `<div class="nxG n2 ind"><div><div class="stp">${W_("Each time,")}${key ? gK(z.m) : LNF("xs")}<span class="wd tl">${NOUN(z.id, z.m)} ${z.m === 1 ? "is" : "are"} added.</span></div><div class="stp">${W_("Figure 0 has")}${key ? gK(z.b) : LNF("xs")}<span class="wd tl">${NOUN(z.id, z.b)}.</span></div></div><div>` + (L >= 1 ? QL("Find the figure 0 pieces inside figure 3. Ring them.", `${cap(startW(z.id, z.b))}: they are in every figure`, key) : "") + "</div></div>", why:z.b ? `${z.m + z.b} ${MINUS} ${z.m} = ${z.b}. ${z.b === 1 ? "That 1 is" : `Those ${z.b} are`} there from the start, in every figure.` : `${z.m} ${MINUS} ${z.m} = 0. There is nothing before the first step.` });
  }
  const sqs = v => eqv(Math.abs(v), 1) ? "square" : "squares";
  /* ---------- J: the table, the words, the equation and the graph of a pattern ---------- */
  function wRule(level, i, o, used){
    const l = li_(level); if(l === 3 && nth(used, "ru") % 2) return PQ_(used, [prEqn], level, "rq");
    const z = uq(used, () => patOf(level, (m, b) => b > 0 && b !== m && m <= 6 && m * 4 + b <= 34), q => "ru" + q.id), Y = v => yv(z.m, z.b, v), big = l === 3 ? pick([25, 32, 48, 60]) : pick([12, 15, 18, 20, 30]), X = l === 0 ? [0, 1, 2, 3, 4] : l === 1 ? [0, 1, 2, 3, 4, 10] : [0, 1, 2, 4, 10], giv = l === 0 ? [1, 2] : [], W = LP.win([z], [0, 5], { rows:14 }); W.win[3] = Math.max(W.win[3], Math.ceil(Y(4) / W.yg) * W.yg);
    return DRQ("ru" + z.id, { full:true, ask:`${LP.X} is the number of the figure, and ${LP.Y} is how many ${NOUN(z.id)} it has.`, steps:(L, key) => FIGT(picS(LP.figs(z.id, [1, 2, 3], { W:700, h:120, fs:18, gap:44 }), .172, 122)) + `<div class="ruG ind"><div>${HD("The table")}<div>${TBP(X, X.map(v => giv.includes(v) ? Y(v) : { a:Y(v) }), key)}</div>${HD("In words")}<div class="stp">${W_("Start with")}${key ? gK(z.b) : LNF("xs")}<span class="wd tl">, and add</span>${key ? gK(z.m) : LNF("xs")}<span class="wd tl">each time.</span></div>${HD("As an equation")}${EQP(z.m, z.b, key, L <= 1 ? 0 : 2)}${L >= 2 ? QL("Which figure has " + Y(big) + " " + NOUN(z.id) + "?", "Figure " + big, key) : ""}</div><div>${HD("As dots")}${GRD(W, FITM(W, 46, 52, 6), Object.assign({ ye:sqN(W)[1] > 9 ? 2 : 1 }, key ? { pts:[0, 1, 2, 3, 4, 5].filter(v => Y(v) <= W.win[3]).map(v => [v, Y(v), "", OKC]) } : {}))}</div></div>`, why:`${z.b} ${thW(z.b)} there at the start, in figure 0, and ${z.m} more come each time. The dots aren’t joined: there is no figure 2½.` });
  }
  /* ---------- K: far, and back ---------- */
  const wFar = (level, i, o, used) => PQ_(used, [prFar, prBack, prDbl, prFar, prBack], level, "fa");
  /* ---------- L: is the first number figure 1, or week 0? ---------- */
  function wFirst(level, i, o, used){
    const l = li_(level), [f, m] = uq(used, () => { const f = rnd(4, l ? 15 : 9), m = rnd(2, l ? 8 : 5); return m >= f ? null : [f, m]; }, z => "fz" + z), A = [0, 1, 2, 3].map(j => f + j * m), st = pick([[`${pick(PEOPLE)} has $${f} today, and saves $${m} every week.`, "Week", "Money ($)"], [`A plant is ${f} cm tall today. It grows ${m} cm every week.`, "Week", "Height (cm)"], [`A tank has ${f} L in it. A tap adds ${m} L every minute.`, "Minute", "Water (L)"]]), Xp = l === 0 ? [1, 2, 3, 4] : [0, 1, 2, 3];
    return DRQ("fz" + f + "," + m, { full:true, ask:`<b>A</b>&ensp;The first figure of a pattern has ${f} tiles, and ${m} more are added each time.<br><b>B</b>&ensp;${st[0]}`, steps:(L, key) => `<div class="p2L"><div>${HD("A")}${TBP(Xp, Xp.map(x => ({ a:f + (x - 1) * m })), key, { hx:"Figure", hy:"Tiles" })}${EQP(m, f - m, key, L <= 1 ? 0 : 2)}</div><div>${HD("B")}${TBP([0, 1, 2, 3], [0, 1, 2, 3].map(x => ({ a:f + x * m })), key, { hx:st[1], hy:st[2] })}${EQP(m, f, key, L <= 1 ? 0 : 2)}</div></div>` + QL("Both of them begin with " + f + ". Why aren’t the equations the same?", `In A, ${f} goes with figure 1. In B, ${f} goes with ${st[1].toLowerCase()} 0`, key), why:`Ask what ${LP.X} is when you see the first number. For A, go back one step: ${f} ${MINUS} ${m} = ${f - m}.` });
  }
  /* ---------- M: going down ---------- */
  const DWN = [["You have $@. Every ride costs $#.", "rides", "money ($)"], ["A tank holds @ L. It loses # L every hour.", "hours", "water (L)"], ["There are @ sheets of paper. Every poster takes #.", "posters", "sheets"], ["A candle is @ cm tall. It burns down # cm every hour.", "hours", "height (cm)"], ["There are @ kg of flour. Every batch takes # kg.", "batches", "flour (kg)"], ["You are @ km from home, and walk back at # km an hour.", "hours", "distance (km)"]];
  function wDown(level, i, o, used){
    const l = li_(level); if(l && nth(used, "dw") % 2) return PQ_(used, [prDown], level, "dq"); const [t, m, b] = uq(used, () => { const t = rnd(0, 5), m = t === 5 ? rnd(3, 5) : l ? rnd(3, 8) : rnd(2, 5), n = rnd(4, 6), b = m * n + (l > 1 ? rnd(1, m - 1) : 0); return b > 60 ? null : [t, m, b]; }, z => "dt" + z), D = DWN[t], Y = x => b - m * x, n = Math.floor(b / m), X = [0, 1, 2, 3].concat(l ? [n] : [4]).filter((v, j, A) => A.indexOf(v) === j);
    return DRQ("dt" + [t, m, b], { ask:`${D[0].replace("@", b).replace("#", m)}`, steps:(L, key) => `<div class="ind">${TBP(X, X.map(x => L <= 0 && x < 2 ? Y(x) : { a:Y(x) }), key, { hx:cap(D[1]), hy:cap(D[2]) })}</div>` + EQP(-m, b, key, 1, "The rule:") + QL(l > 1 ? `What does the rule give when ${xe(n + 1)}? Does that make sense?` : `When does it stop, and what is left?`, l > 1 ? `${vs(Y(n + 1))}. No: you can’t have less than nothing` : `${LP.X} = ${n}, with ${Y(n) ? Y(n) : "nothing"} left`, key), why:`Start with ${b}, and take away ${m} for every ${LP.X}: ${eqP(-m, b)}.` });
  }
  /* ---------- N: the same amount each time? ---------- */
  const CRV = ["squares", "stairs", "rects", "triangleDots", "pyramid", "cornerless", "doubling", "squareTail", "twoBlocks", "diamond"], NLN = { squares:"squares", stairs:"squares", rects:"squares", triangleDots:"dots", pyramid:"squares", cornerless:"squares", doubling:"squares", squareTail:"squares", twoBlocks:"squares", diamond:"squares" };
  function wSteady(level, i, o, used){
    const l = li_(level); if(nth(used, "st") % 2) return PQ_(used, [prLin], l === 1 ? "sweet" : level, "sq");
    const c = uq(used, () => pick(l ? CRV : CRV.slice(0, 5)), z => "sc" + z), z = patOf(l > 1 ? "mild" : level, (m, b, id) => ST.cntP(id, 3) < 24), flip = half(), Q = flip ? [c, z.id] : [z.id, c], N = id => [1, 2, 3, 4].map(n => ST.cntP(id, n)), dif = L => L.slice(1).map((v, j) => v - L[j]);
    return DRQ("sc" + c + z.id, { full:true, ask:"One of these patterns grows by the same amount each time. Which one? Count, and write what is added.", steps:(L, key) => `<div class="p2L">${Q.map((id, j) => `<div><div class="figRow">${picS(LP.figs(id, [1, 2, 3], { W:430, h:104, fs:18 }), .172, 74)}</div>${TBP([1, 2, 3].concat(L >= 1 ? [4] : []), N(id).slice(0, L >= 1 ? 4 : 3).map(v => ({ a:v })), key, { hx:"Figure", hy:"How many" })}<div class="stp">${W_("Added:")}${dif(N(id).slice(0, L >= 1 ? 4 : 3)).map(v => key ? gK("+" + v) : `<span class="wd">+</span>${LNF("xs")}`).join("&ensp;")}</div><div class="stp">${CW(["the same each time", "not the same"], key ? (id === c ? 1 : 0) : -1)}</div></div>`).join("")}</div>` + (L >= 2 ? QL("What would the dots of the other one look like on a graph?", "They bend: each step up is bigger than the one before", key) : ""), why:`A pattern has a rule like ${eqP(3, 2)} only if the same amount is added each time.` });
  }
  /* ---------- O: somebody's mistake ---------- */
  const wMis = (level, i, o, used) => { const p = "ABCDEFG".split("").some(onT), q = "HIJKLMN".split("").some(onT); return MISQ(used, p && !q ? ptMis : q && !p ? prMis : [prMis, ptMis], level, "mi"); };
  /* ---------- P: a pattern of your own ---------- */
  function wMake(level, i, o, used){
    const l = li_(level), dots = (nx, ny, mm) => { let s = ""; for(let a = 0; a <= nx; a++) for(let b = 0; b <= ny; b++) s += `<circle cx="${8 + a * 20}" cy="${8 + b * 20}" r="1.7" fill="#64748b"/>`; return mmW(svgQ(nx * 20 + 16, ny * 20 + 16, s, "dotP", "Dot paper"), mm / 20); }, T = [["The start and the step are the same number", `Its rule is like ${LP.eq(3, 3)}`], ["Figure 5 has exactly 17 pieces", "The start and 5 steps make 17, like 2 and 3"], ["The start is bigger than figure 1 looks at first: only 1 is added each time, and figure 3 has 10", "It starts with 7"], ["Figure 0 has nothing in it", `Its rule is like ${LP.eq(4, 0)}`]];
    return DRQ("mk" + level, { full:true, cc:"wsPg", ask:"Make a pattern of your own. It has to grow by the same amount each time.", steps:(L, key) => `<ol class="stp4 ind"><li>Choose a start and a step. ${l ? "Don’t choose the same number for both." : "Use small numbers."}</li><li>Draw figures 0, 1, 2 and 3. Use squares, or lines from dot to dot. Put the new pieces in the same place each time.</li><li>Shade the pieces of figure 0 inside every figure.</li></ol><div class="figRow">${dots(33, 12, 5)}</div><div class="mkL ind">${[0, 1, 2, 3].map(n => `<span>Figure ${n}</span>`).join("")}</div>`
      + (key ? DIFF("Check three things: the same number is added each time, figure 0 is inside every figure, and the rule gives the right number for figure 3.") : SSP(0, 0, 0) + `<div class="ind">${LP.tab([0, 1, 2, 3, 10].concat(l > 1 ? [100] : []), [0, 1, 2, 3, 10].concat(l > 1 ? [100] : []).map(() => ""), { cls:"xyP", hx:"Figure", hy:"Pieces" })}</div>` + EQP(0, 0, 0, 2, "The rule:")) + HD("Swap with a partner. Cover your rule.") + (key ? "" : p2L(["Their start and step:", "Their rule:"])) + HD("Another one. Make a pattern where:") + `<div class="ind mkT">${T.slice(l > 1 ? 1 : 0, l > 1 ? 4 : 2).map(t => `<div class="tkR"><span class="tkB"></span><span>${t[0]}.${key ? ` ${gK(t[1])}` : ""}</span></div>`).join("")}</div>`, why:"" });
  }
  /* ---------- Q: a game for two ---------- */
  function wGame(level, i, o, used){
    const l = li_(level), w = l ? [-5, 5, -5, 5] : [0, 8, 0, 8], G = () => GRD(WNP(w), (l ? 7 : 8.4) / DK() / (DK() > 1 ? 1.06 : 1), { fs:11.5 }), T = Array(DK() > 1 ? 4 : 6).fill(0).map(() => `<tr><td></td><td></td><td></td><td></td></tr>`).join("");
    return DRQ("gm" + (l ? 1 : 0), { full:true, cc:"wsPg", ask:`Hide and find: a game for two. You need a page each.`, steps:(L, key) => `<ol class="stp4 ind"><li>Hide <b>three points</b> on your first grid. Don’t let your partner see. At least two of them have to be <b>between the lines</b>, like ${pH(l ? [-2.5, 3] : [2.5, 4])}.${l > 1 ? " One of them has to use tenths." : ""}</li><li>Take turns. Say a point, like “${LP.ptT(l ? [-1.5, 2] : [3.5, 2])}”.</li><li>Your partner looks for the hidden point that is closest, and says only <b>two words</b>: left or right, and up or down. If one of the numbers is right already, they say “across is right” or “up and down is right”.</li><li>Mark every guess on your second grid, with an arrow for the clue. Find all three first to win.</li></ol><div class="gm2"><div>${HD("Mine")}${G()}</div><div>${HD("Yours: my guesses")}${G()}</div></div>${key ? DIFF("Listen for the first number always being the across number, and for guesses that halve the space that is left.") : `<table class="tblP ind blT gmT"><tr><th>My guess</th><th>The clue</th><th>My guess</th><th>The clue</th></tr>${T}</table>`}` + QL("After the game: what is a good first guess, and why?", "A point in the middle: either clue takes away half of the grid", key), why:"" });
  }
  /* ---------- R: number planes to write on ---------- */
  function wPlanes(level, i, o, used){
    const l = li_(level), W = l === 0 ? [{ win:[0, 10, 0, 10] }, { win:[0, 10, 0, 20], yg:2 }] : l === 1 ? [{ win:[-6, 6, -6, 6] }, { win:[0, 10, 0, 20], yg:2 }] : [{ win:[-6, 6, -6, 6] }, { win:[-10, 10, -10, 10], xg:2, yg:2 }], L = [0, 0, 0, 0, 0, 0].map((v, j) => W[j % 2]);
    return DRQ("pl" + level, { full:true, cc:"wsPg", ask:l > 2 ? "Number planes. Write your own numbers on the axes." : "Number planes.", steps:(LL, key) => key ? ONEOF("Blank planes to write on: nothing to mark.") : `<div class="pl6">${L.map(w => `<div>${GRD(w, (w.win[0] < 0 && !w.xg ? 4.8 : 5.7) / DK(), l > 2 ? { xf:() => "", yf:() => "" } : {})}</div>`).join("")}</div>`, why:"" });
  }
  /* ---------- S: quick ones. The eight ideas are the same at every level, and the questions are not ---------- */
  function wFlu(level, i, o, used){
    const l = li_(level), sg = () => l ? pick([1, -1]) : 1, one = (k, L) => uq(used, L, y => "S" + k + y), S = (m, s, x0) => [0, 1, 2, 3].map(x => vs(r6(m * (x + (x0 || 0)) + s))).join(", ") + ", …";
    const a = one("a", () => [rnd(1, 5) * sg(), l === 3 ? pick([1.2, 2.3, 3.4, 1.6, 2.7]) * sg() : hfv(.5, 5) * sg()]), a0 = l > 1 ? [rnd(1, 4) * pick([1, -1]), l === 3 ? rnd(1, 3) + .5 : rnd(1, 3)] : [0, 0], b = one("b", () => l === 0 ? pick([[1, 4], [2, 5], [3, 1], [6, 2], [4, 0], [5, 3], [0, 2], [7, 4]]) : l === 1 ? pick([[-3, -3], [2, -2], [4, 1], [2.5, 2.5], [-1, 3], [0, 0], [-4, 4], [1.5, 1.5]]) : [rnd(1, 6) * pick([1, -1]), rnd(1, 6) * pick([1, -1])]);
    const c = one("c", () => { const m = l === 0 ? rnd(2, 6) : l === 1 ? pick([-2, -3, -4, 3, 5]) : l === 2 ? pick([.5, 1.5, -5, -7, 2.5]) : pick([-.5, -1.5, -2.5, .2, -6]); return [m, m < 0 ? rnd(l === 3 ? 1 : 13, l === 3 ? 6 : 30) : rnd(1, 9)]; }), d = one("d", () => [rnd(2, l ? 8 : 5), rnd(1, l ? 9 : 6)]), e = one("e", () => [rnd(2, 9), rnd(1, 9)]), eF = [10, 10, 50, 100][l], f = one("f", () => [rnd(l > 1 ? 3 : 2, l > 1 ? 7 : 6), rnd(6, 12)]), fr = l > 1 ? rnd(1, f[0] - 1) : 0, g = one("g", () => rnd(1, 8) * sg()), h = one("h", () => [rnd(l > 1 ? 3 : 2, 6), rnd(1, 9)].concat(rnd(l > 1 ? 12 : 5, l > 1 ? 40 : 12))), hr = l === 3 ? rnd(1, h[0] - 1) : 0;
    if(c[0] === c[1] || h[0] === h[1] || d[0] === d[1]) return wFlu(level, i, o, used); const A = [r6(a0[0] + a[0]), r6(a0[1] + a[1])], sw = eqv(b[0], b[1]);
    const Q = [[`From ${pH(a0)}, go ${goW(a)}. Where are you?`, pH(A)], l > 1 ? [`Swap the numbers of ${pH(b)}. Is the new point left or right of the ${LP.Y}-axis?`, b[1] < 0 ? "left" : "right"] : [`Swap the numbers of ${pH(b)}. Is it the same place?`, sw ? "yes" : "no"], [`${S(c[0], c[1])} The first number is figure 0. What is the step?`, l ? sgn(c[0]) : c[0]], [`${S(d[0], d[1], l === 3 ? 2 : 1)} The first number is figure ${l === 3 ? 2 : 1}. What is figure 0?`, d[1]], [`Start with ${e[1]}, and add ${e[0]} each time. Figure ${eF}?`, e[0] * eF + e[1]], l > 1 ? [`Start with ${f[0] * f[1] + fr}, and take away ${f[0]} as often as you can. What is left?`, fr] : [`Start with ${f[0] * f[1]}, and take away ${f[0]} each time. When is there nothing left?`, `after ${f[1]} times`], l === 3 ? [`(a ${g < 0 ? "+" : MINUS} ${Math.abs(g)}, 5) is on the ${LP.Y}-axis. What is a?`, vs(g)] : l === 2 ? [`(a, ${vs(g)}) is on the ${LP.Y}-axis. What is a?`, 0] : [`A point on the ${LP.Y}-axis with ${LP.Y} = ${vs(g)}?`, pH([0, g])], [`Start ${h[1]}, step ${h[0]}. ${l === 3 ? `Is there a figure with ${h[0] * h[2] + h[1] + hr}?` : `Which figure has ${h[0] * h[2] + h[1]}?`}`, l === 3 ? "no" : `figure ${h[2]}`]];
    return DRQ("fl" + [a, b, c, d, e, f, g, h], { full:true, cc:"wsFlu", ask:"Quick ones.", steps:(L, key) => PARTS(Q, key), why:"" });
  }

  /* ---------- the page ---------- */
  const TYPES = [
    T_("A", "#1d4ed8", "#eff6ff", 2, "Read the points", "On the lines and between them, then a close look.", "P(2.5, 4)", "Across first, then up or down.", SAFE(wRead), { max:12 }),
    T_("B", "#0369a1", "#f0f9ff", 2, "Plot the points", "Join them to make a shape. Then choose a scale of your own.", "A(1, 2.5), B(1, 5) …", "If the shape looks wrong, check each pair.", SAFE(wPlot), { max:12 }),
    T_("C", "#0f766e", "#f0fdfa", 2, "Between the lines", "Points inside a square of the grid, and between two points.", "(2.4, 3.1) is a point too", "There is always room for another point.", SAFE(wBtw), { max:12 }),
    T_("D", "#6d28d9", "#f5f3ff", 1, "The other way round", "Swap the two numbers. What happens?", "(2, 5) and (5, 2)", "Are they the same place?", SAFE(wSwap), { max:8 }),
    T_("E", "#4338ca", "#eef2ff", 2, "Corners, halfway and the axes", "Find a corner, a middle, and points on an axis.", "the fourth corner", "What do the two numbers of each corner share?", SAFE(wCorn), { max:12 }),
    T_("F", "#0e7490", "#ecfeff", 2, "Read the scale", "One square isn’t always worth 1.", "each square is 5", "Read the numbers on the axes first.", SAFE(wScale), { max:10 }),
    T_("G", "#a21caf", "#fdf4ff", 2, "What do they share?", "A rule that fits every point.", "y is double x", "Write the pairs down and compare them.", SAFE(wShare), { max:10 }),
    T_("H", "#c2410c", "#fff7ed", 1, "Draw the next one", "Figures 1 to 3 on a grid, and room for figure 4.", "what is new?", "Where do the new pieces go?", SAFE(wNext), { max:4 }),
    T_("I", "#1e40af", "#eff6ff", 1, "Figure 0", "Go back one step. What was there before anything was added?", "5 − 3 = 2", "The start is in every figure.", SAFE(wZero), { max:6 }),
    T_("J", "#15803d", "#f0fdf4", 1, "The whole rule", "A pattern as a table, in words, as an equation and as dots.", "y = 3x + 2", "The start and the step, four ways.", SAFE(wRule), { max:6 }),
    T_("K", "#b45309", "#fffbeb", 2, "Far, and back", "Figure 100, and which figure has 62.", "20 × 3 + 2", "The start is there only once.", SAFE(wFar), { max:14 }),
    T_("L", "#be185d", "#fdf2f8", 1, "First, or zero?", "The same first number, and two different rules.", "figure 1, or week 0?", "What is x when you see the first number?", SAFE(wFirst), { max:5 }),
    T_("M", "#7c2d12", "#fff7ed", 2, "Going down", "Start with a lot, and take some away each time.", "y = 24 − 4x", "When does it stop?", SAFE(wDown), { max:10 }),
    T_("N", "#334155", "#f8fafc", 1, "The same each time?", "Patterns that are steady, and patterns that aren’t.", "1, 4, 9, 16 …", "Write down what is added.", SAFE(wSteady), { max:6 }),
    T_("O", "#dc2626", "#fef2f2", 2, "Spot the mistake", "Somebody’s work to put right.", "“so figure 10 has 50”", "What went wrong?", SAFE(wMis), { max:10 }),
    T_("P", "#c2410c", "#fff7ed", 1, "Make your own pattern", "Dot paper, a start, a step and a rule. Then swap.", "a page to do", "Can a partner find your rule?", SAFE(PAGE("P", wMake)), { max:1, off:true, tag:"page", tagCls:"extra" }),
    T_("Q", "#0f766e", "#f0fdfa", 1, "Hide and find", "A game for two, with points between the lines.", "left, and down", "Guess, listen, and halve the space.", SAFE(PAGE("Q", wGame)), { max:1, off:true, tag:"game", tagCls:"extra" }),
    T_("R", "#475569", "#f8fafc", 1, "Number planes", "A page of grids to write on.", "six on a page", "Label the axes.", SAFE(PAGE("R", wPlanes)), { max:1, off:true, tag:"page", tagCls:"extra" }),
    T_("S", "#475569", "#f8fafc", 1, "Fluency", "Eight quick ones from the whole page.", "start 4, step 3", "Quick ones.", SAFE(wFlu), { max:5, off:true, tag:"extra", tagCls:"extra" })
  ];
  function example(o){
    OPTS = o; const any = s => s.split("").some(onT); if(!any("ABCDEFGHIJKLMNO")) return "";
    if(!any("HIJKLMN")) return exS(PLP({ win:[-4, 4, -3, 4], sq:20, fs:12.5, pts:[[-2.5, 1.5, "P", PLN.green]], lines:[SEGL([[0, 0], [-2.5, 0]], PLN.teal, { sw:3.4 }), SEGL([[-2.5, 0], [-2.5, 1.5]], PLN.purple, { sw:3.4 })] }, 5), "what are the coordinates of P?", [["Across first", "2.5 left of zero", "halfway between −2 and −3"], ["Then up or down", "1.5 up", "halfway between 1 and 2"], ["Together", `P${LP.pt([-2.5, 1.5])}`, "every place has a pair, also between the lines"]]);
    return exS(picS(LP.figs("tables", [1, 2, 3], { W:470, h:80, fs:18, col:"st" }), .172, 82), "how many seats go round 1, 2 and 3 tables? What is the rule?", [["The step", "5, 8, 11", "3 more each time"], ["Go back to 0", `5 ${MINUS} 3 = 2`, "the start: one seat at each end"], ["The rule", LP.eq(3, 2), "start with 2, and 3 for every table"], ["Check", "3 × 3 + 2 = 11", "that is figure 3"]]);
  }
  startPage({ title:"Points and Patterns", paper:"Points and Patterns", code:() => "Stage 4 · MA4\u2011LIN\u2011C\u201101",
    types:TYPES, levels:LV_(["whole numbers and halves, and patterns that grow", "four quadrants, and figure 0", "tenths, below zero, and going down", "find the scale, gaps, and two ideas at once"]), example,
    yourTurn:turnOn([["AB", "Plot five points that make an arrow. Write their coordinates for a friend, and see if they get the same picture."], ["C", "Write two points that are very close together. Then write one between them."], ["DE", "Write the four corners of a rectangle that has (0, 0) inside it."], ["F", "Draw axes where one square is worth 1 across and 20 up. When would you need them?"], ["G", "Make up a rule for x and y. Plot four points that follow it, and ask a friend to find it."], ["HI", "Draw figures 0, 1 and 2 of a pattern with 4 at the start and 2 more each time."], ["JK", "Write a pattern whose figure 10 has 43 pieces. What are its start and its step?"], ["LM", "Write a story whose rule is y = 30 − 4x. When does it stop?"], ["N", "Draw a pattern that doesn’t grow by the same amount each time. How can you tell from its numbers?"]], ["Which question did you check in a second way? Say how.", "Write a question like one of these for a friend, and its answer."]),
    api:{} });
