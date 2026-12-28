  /* =====================================================================
     PYTHAGORAS’ THEOREM: THE WORKSHEET'S BANK (built file: do not edit)
     Written by tools/pythagoras-quiz/build.py: the pictures (pics.js) and the quizzes' question
     makers (paper needs no engine); then the linear family's ws/common.js, the functions family's
     ws/fcom.js, the fractions family's ws/frc.js, Multistage Probability's ws/prob.js, and this family's ws/pyw.js and ws/sqs.js.
     Change any of these files, then re-run build.py and tools/worksheet-frame/rebuild.py . squares-on-the-sides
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
const SETQ = { lev:"mix", what:true, oth:true, cell:true, liv:true, stp:false, sqs:true, ltr:true };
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
  return { lcm, HC, facs, partN, pN, an, cmpQ, fH, mxH, FN, MN, DN, RN, PCN, nmT, nmH, decOf, decT, dotH, N_ };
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
  } catch(e){ if(window.__PYQ_DEBUG__) console.error(e); out = ""; }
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
   PICTURES ON THE CARD (tools/pythagoras-quiz/pics.js; shared with the
   worksheet). Every picture is drawn to scale, the same way the teaching
   tool draws it: one shorter side blue, the other orange, the hypotenuse
   purple, the unknown pink, the answer green.
     PY.tri   a triangle (right-angled, from its two shorter sides and an
              orientation, or any triangle from its three sides), with
              labels on its sides, the corners' letters, the right-angle
              mark, angle labels, and sides to click (pick the hypotenuse).
     PY.sqs   the same triangle with a square on each side, an area (or ?)
              inside each square, the side lengths inside the triangle.
     PY.grid  the tilted square on a grid inside its (a + b) square, with
              the four corner triangles to take away.
     PY.puzGeo / PY.puzSVG  the cut-and-move puzzle (Perigal's pieces): four
              pieces and a small square to drag into the square on the
              hypotenuse.
     PY.dots  squares drawn on dot paper, with the box round a tilted one
              and its corner triangles, or a line to build a square on.
     PY.two   two right-angled triangles that share a side.
   A root in a label is drawn, not typed: write it as √41.
   Labels are boxes placed by the side's outward (or inward) normal, so
   the words never touch the lines; the picture is laid out at a trial
   size, labels and all, and the size is searched for so the whole
   picture fills the frame.
   ===================================================================== */
const PY = (() => {
  const COL = { a:"#1d4ed8", b:"#c2410c", c:"#6d28d9", aS:"#2563eb", bS:"#ea580c", cS:"#7c3aed",
    aF:"rgba(37,99,235,.16)", bF:"rgba(234,88,12,.16)", cF:"rgba(124,58,237,.10)", unk:"#db2777", unkF:"rgba(219,39,119,.08)",
    ink:"#0f172a", muted:"#64748b", soft:"#94a3b8", faint:"#cbd5e1", ans:"#15803d", bad:"#dc2626", pick:"#7c3aed", grid:"#e2e8f0", line:"#334155" };
  const KC = { a:COL.a, b:COL.b, c:COL.c, u:COL.unk, k:COL.ink, m:COL.muted, g:COL.ans };
  const KS = { a:COL.aS, b:COL.bS, c:COL.cS, u:COL.unk, k:COL.line, m:COL.soft, g:COL.ans };
  const KF = { a:COL.aF, b:COL.bF, c:COL.cF, u:COL.unkF, k:"rgba(148,163,184,.12)", m:"rgba(148,163,184,.1)", g:"rgba(34,197,94,.14)" };
  const f1 = v => (Math.round(v * 10) / 10).toFixed(1);
  const sub = (a, b) => [a[0] - b[0], a[1] - b[1]], add = (a, b) => [a[0] + b[0], a[1] + b[1]], mul = (a, k) => [a[0] * k, a[1] * k];
  const nrm = v => { const l = Math.hypot(v[0], v[1]) || 1; return [v[0] / l, v[1] / l]; };
  const len = v => Math.hypot(v[0], v[1]);
  const midp = (p, q) => [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2];
  const cenOf = ps => [ps.reduce((s, p) => s + p[0], 0) / ps.length, ps.reduce((s, p) => s + p[1], 0) / ps.length];
  const escT = s => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  const pts = ps => ps.map(p => f1(p[0]) + "," + f1(p[1])).join(" ");
  /* rough width of a label at size fs */
  const tw = (s, fs, ui) => { const t = String(s), rt = (t.match(/√/g) || []).length; if(rt) return tw(t.replace(/√/g, ""), fs, ui) + rt * fs * .66 + ((/√([\d.]+)/.exec(t) || ["", ""])[1].match(/1/g) || []).length * fs * .2; const sm = (t.match(/[²′″°√]/g) || []).length, nar = (t.match(/[ .,1il]/g) || []).length; return (t.length - sm - nar) * fs * (ui ? .58 : .56) + sm * fs * .34 + nar * fs * .3; };
  const EDGE = { AB:["A", "B", "C"], BC:["B", "C", "A"], CA:["C", "A", "B"] };
  function outN(p1, p2, cen){
    const d = nrm(sub(p2, p1)); let n = [-d[1], d[0]];
    const m = midp(p1, p2);
    if((m[0] - cen[0]) * n[0] + (m[1] - cen[1]) * n[1] < 0) n = [-n[0], -n[1]];
    return n;
  }
  /* where a w × h box goes so its nearest edge is gap outside (or, with -1, inside) the side */
  function boxBy(p1, p2, cen, w, h, gap, sgn){
    const m = midp(p1, p2), n = mul(outN(p1, p2, cen), sgn || 1);
    const d = Math.abs(n[0]) * w / 2 + Math.abs(n[1]) * h / 2 + gap;
    return [m[0] + n[0] * d, m[1] + n[1] * d];
  }
  const tx = (x, y, s, fs, col, o) => {
    o = o || {};
    const it = /^[a-zA-Z]$/.test(s) || o.it;
    if(/√/.test(s)){ const m = /^(.*?)√([\d.]+|[a-z])(.*)$/.exec(String(s)); if(m){
      const W = tw(s, fs), a = tw(m[1], fs), n = tw(m[2], fs) + (m[2].match(/1/g) || []).length * fs * .2, k = fs * .56, x0 = x - W / 2 + a, b = y + fs * .34, tp = b - fs * .84, A = `font-size="${f1(fs)}" fill="${col}"${o.w ? ` font-weight="${o.w}"` : ""}`;
      return `<g>${m[1] ? `<text x="${f1(x0)}" y="${f1(b)}" text-anchor="end" ${A} xml:space="preserve">${escT(m[1].replace(/ $/, "\u00a0"))}</text>` : ""}<path d="M${f1(x0 + k * .06)} ${f1(b - fs * .26)}l${f1(k * .2)} ${f1(-fs * .07)}l${f1(k * .27)} ${f1(fs * .36)}L${f1(x0 + k)} ${f1(tp)}H${f1(x0 + k + n + fs * .08)}" fill="none" stroke="${col}" stroke-width="${f1(Math.max(1.3, fs * .075))}" stroke-linejoin="round" stroke-linecap="round"/><text x="${f1(x0 + k + fs * .03)}" y="${f1(b)}" ${A}${/[a-z]/.test(m[2]) ? ' font-style="italic"' : ""}>${escT(m[2])}</text>${m[3] ? `<text x="${f1(x0 + k + n + fs * .1)}" y="${f1(b)}" ${A} xml:space="preserve">${escT(m[3].replace(/^ /, "\u00a0"))}</text>` : ""}</g>`; } }
    const lu = /^([a-z]) (cm|m)$/.exec(String(s)), body = lu ? `<tspan font-style="italic">${lu[1]}</tspan> ${lu[2]}` : escT(s);
    return `<text x="${f1(x)}" y="${f1(y + fs * .34)}" text-anchor="middle" font-size="${f1(fs)}"${it ? ' font-style="italic"' : ""} fill="${col}"${o.w ? ` font-weight="${o.w}"` : ""}${o.cls ? ` class="${o.cls}"` : ""}>${body}</text>`;
  };
  /* turned and flipped as the tool does it: o = { r:degrees, m:mirror first } */
  function orientP(p, o){
    if(!o) return p;
    let x = p[0], y = p[1]; if(o.m) x = -x;
    const a = (o.r || 0) * Math.PI / 180, c = Math.cos(a), s = Math.sin(a);
    return [x * c - y * s, x * s + y * c];
  }
  /* a right-angled triangle: C the right angle, CA along (h), CB up (v) */
  function rt(h, v, ori){ const P = { C:[0, 0], A:[h, 0], B:[0, v] }; Object.keys(P).forEach(k => { P[k] = orientP(P[k], ori); }); return P; }
  /* any triangle from its three sides: AB along the bottom */
  function bySides(ab, bc, ca, ori){
    const x = (ab * ab + ca * ca - bc * bc) / (2 * ab), y = Math.sqrt(Math.max(0, ca * ca - x * x));
    const P = { A:[0, 0], B:[ab, 0], C:[x, y] }; Object.keys(P).forEach(k => { P[k] = orientP(P[k], ori); }); return P;
  }
  /* the square on the side PQ, outwards (away from R) */
  function sqOut(P, Q, R){
    const d = sub(Q, P); let n = [-d[1], d[0]];
    if((midp(P, Q)[0] - R[0]) * n[0] + (midp(P, Q)[1] - R[1]) * n[1] < 0) n = [-n[0], -n[1]];
    return [P, Q, add(Q, n), add(P, n)];
  }
  /* search the scale: the largest that keeps the whole picture, labels and all, inside the frame */
  function fit(W, H, pad, ext, layout){
    let lo = 1e-3, hi = Math.max(W, H) * 2 / Math.max(1e-6, ext), Lb = null;
    for(let k = 0; k < 28; k++){
      const s = (lo + hi) / 2, L = layout(s), w = L.bb[2] - L.bb[0], h = L.bb[3] - L.bb[1];
      if(w <= W - 2 * pad && h <= H - 2 * pad){ lo = s; Lb = L; } else hi = s;
    }
    const L = Lb || layout(lo);
    L.dx = (W - (L.bb[2] - L.bb[0])) / 2 - L.bb[0]; L.dy = (H - (L.bb[3] - L.bb[1])) / 2 - L.bb[1];
    return L;
  }
  const bbOf = (points, boxes) => {
    const xs = points.map(p => p[0]).concat(boxes.map(b => b[0]), boxes.map(b => b[2])), ys = points.map(p => p[1]).concat(boxes.map(b => b[1]), boxes.map(b => b[3]));
    return [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)];
  };
  const extOf = P => { const v = Object.values(P); return Math.max(...v.map(p => p[0])) - Math.min(...v.map(p => p[0])) + Math.max(...v.map(p => p[1])) - Math.min(...v.map(p => p[1])); };
  /* the small square at the right angle */
  function raMark(C, A, B, q){
    const u1 = nrm(sub(A, C)), v1 = nrm(sub(B, C));
    q = Math.min(q, len(sub(A, C)) * .2, len(sub(B, C)) * .2);
    return `<path d="M${f1(C[0] + u1[0] * q)} ${f1(C[1] + u1[1] * q)} L${f1(C[0] + u1[0] * q + v1[0] * q)} ${f1(C[1] + u1[1] * q + v1[1] * q)} L${f1(C[0] + v1[0] * q)} ${f1(C[1] + v1[1] * q)}" fill="none" stroke="#475569" stroke-width="1.8"/>`;
  }

  /* ---------------- the triangle ----------------
     o: { P:{ A, B, C } (maths: y up), ra:"C" (the right angle, or null), labs:{ AB:{ t, c:"a"|"b"|"c"|"u"|"g"|"k", in } },
          L:{ A:"P", … } letters, angs:{ A:{ t, c } }, pick, sel, bad, right (the side to show green once settled),
          W, H, fs, fill, aria, cls } */
  function tri(o){
    o = o || {};
    const W = o.W || 440, H = o.H || 270, P0 = o.P, fs = o.fs || 17, lab = o.labs || {};
    const layout = s => {
      const T = p => [p[0] * s, -p[1] * s];
      const A = T(P0.A), B = T(P0.B), C = T(P0.C), V = { A, B, C }, cen = cenOf([A, B, C]);
      const boxes = [], items = [];
      const box = (c, w, h) => boxes.push([c[0] - w / 2, c[1] - h / 2, c[0] + w / 2, c[1] + h / 2]);
      Object.keys(EDGE).forEach(g => {
        const v = lab[g]; if(!v || v.t == null || v.t === "") return;
        const [p, q] = [V[EDGE[g][0]], V[EDGE[g][1]]], w = tw(v.t, fs);
        const c = boxBy(p, q, cen, w, fs, 6, v.in ? -1 : 1);
        items.push({ t:"lab", at:c, s:v.t, c:KC[v.c || "k"], w:v.w }); box(c, w, fs);
      });
      if(o.L) Object.keys(o.L).forEach(k => { const p = V[k], d = nrm(sub(p, cen)), c = [p[0] + d[0] * fs * 1.05, p[1] + d[1] * fs * 1.05]; items.push({ t:"let", at:c, s:o.L[k] }); box(c, fs * 1.1, fs); });
      if(o.angs) Object.keys(o.angs).forEach(k => {
        const p = V[k], others = Object.keys(V).filter(x => x !== k).map(x => V[x]);
        const b = nrm(add(nrm(sub(others[0], p)), nrm(sub(others[1], p)))), short = Math.min(len(sub(others[0], p)), len(sub(others[1], p)));
        const r = Math.min(24, short * .26), t = o.angs[k].t, w = tw(t, fs * .92), dd = Math.max(r + fs * .85, w * .75 + 6);
        const c = dd < short * .62 ? add(p, mul(b, dd)) : add(p, mul(b, -(fs * .9 + w * .3)));
        items.push({ t:"ang", V:p, P1:others[0], P2:others[1], r, at:c, s:t, col:o.angs[k].c ? KC[o.angs[k].c] : COL.muted }); box(c, w, fs);
      });
      return { A, B, C, V, cen, items, bb:bbOf([A, B, C], boxes) };
    };
    const L = fit(W, H, 6, extOf(P0), layout);
    const m = p => [p[0] + L.dx, p[1] + L.dy];
    const V = { A:m(L.V.A), B:m(L.V.B), C:m(L.V.C) };
    let h = `<svg class="pcPic pyTri${o.cls ? " " + o.cls : ""}" viewBox="0 0 ${W} ${H}" role="img" aria-label="${escT(o.aria || "A triangle")}">`;
    h += `<polygon points="${pts([V.A, V.B, V.C])}" fill="${o.fill || "#f8fafc"}" stroke="none"/>`;
    const sideCol = g => {
      if(o.pick){ if(o.right) return g === o.right ? COL.ans : g === o.sel ? COL.bad : COL.soft; if(o.bad && g === o.sel && g === o.bad) return COL.bad; return g === o.sel ? COL.pick : COL.ink; }
      return lab[g] && lab[g].line ? KS[lab[g].line] : COL.ink;
    };
    const sideW = g => o.pick && (g === o.sel || g === o.right) ? 4.6 : lab[g] && lab[g].bold ? 3.6 : 2.6;
    Object.keys(EDGE).forEach(g => {
      const p = V[EDGE[g][0]], q = V[EDGE[g][1]], dash = lab[g] && lab[g].dash ? ' stroke-dasharray="9 6"' : "";
      h += `<line x1="${f1(p[0])}" y1="${f1(p[1])}" x2="${f1(q[0])}" y2="${f1(q[1])}" stroke="${sideCol(g)}" stroke-width="${sideW(g)}" stroke-linecap="round"${dash}/>`;
    });
    if(o.ra){ const k = o.ra, oth = Object.keys(V).filter(x => x !== k); h += raMark(V[k], V[oth[0]], V[oth[1]], 15); }
    L.items.forEach(it => {
      const at = m(it.at);
      if(it.t === "lab") h += tx(at[0], at[1], it.s, fs, it.c, { w:it.w });
      else if(it.t === "let") h += tx(at[0], at[1], it.s, fs * 1.02, COL.muted, { it:true });
      else if(it.t === "ang"){
        const Vp = m(it.V), a1 = Math.atan2(m(it.P1)[1] - Vp[1], m(it.P1)[0] - Vp[0]), a2 = Math.atan2(m(it.P2)[1] - Vp[1], m(it.P2)[0] - Vp[0]);
        let d = a2 - a1; while(d > Math.PI) d -= 2 * Math.PI; while(d < -Math.PI) d += 2 * Math.PI;
        const e1 = [Vp[0] + it.r * Math.cos(a1), Vp[1] + it.r * Math.sin(a1)], e2 = [Vp[0] + it.r * Math.cos(a2), Vp[1] + it.r * Math.sin(a2)];
        h += `<path d="M${f1(e1[0])} ${f1(e1[1])} A${f1(it.r)} ${f1(it.r)} 0 0 ${d > 0 ? 1 : 0} ${f1(e2[0])} ${f1(e2[1])}" fill="none" stroke="${it.col}" stroke-width="2"/>`;
        h += tx(at[0], at[1], it.s, fs * .92, it.col);
      }
    });
    /* sides to click: a wide invisible line */
    if(o.pick) Object.keys(EDGE).forEach(g => {
      const p = V[EDGE[g][0]], q = V[EDGE[g][1]];
      const lockAttr = o.right ? "" : ` tabindex="0" role="button" aria-label="Side ${o.L ? o.L[EDGE[g][0]] + o.L[EDGE[g][1]] : g}"`;
      h += `<g class="tSide${o.right ? " done" : ""}" data-g="${g}"${lockAttr}><line x1="${f1(p[0])}" y1="${f1(p[1])}" x2="${f1(q[0])}" y2="${f1(q[1])}" stroke="transparent" stroke-width="30" stroke-linecap="round"/></g>`;
    });
    return h + `</svg>`;
  }

  /* ---------------- the squares on the sides ----------------
     o: { P, ra, sq:{ AB:{ t, k:"a"|"b"|"c"|"u" } }, side:{ AB:{ t, c } } (just inside the square, or on its far edge with far), W, H, fs, aria } */
  function sqs(o){
    const W = o.W || 440, H = o.H || 300, P0 = o.P, fs0 = o.fs || 17, side = o.side || {};
    const SQ0 = {}; Object.keys(EDGE).forEach(g => { if(o.sq[g]) SQ0[g] = sqOut(P0[EDGE[g][0]], P0[EDGE[g][1]], P0[EDGE[g][2]]); });
    const all = Object.values(P0).concat(...Object.values(SQ0));
    const ext = Math.max(...all.map(p => p[0])) - Math.min(...all.map(p => p[0])) + Math.max(...all.map(p => p[1])) - Math.min(...all.map(p => p[1]));
    const layout = s => {
      const T = p => [p[0] * s, -p[1] * s];
      const V = { A:T(P0.A), B:T(P0.B), C:T(P0.C) }, cen = cenOf([V.A, V.B, V.C]), boxes = [], items = [], sqs = {};
      const box = (c, w, h) => boxes.push([c[0] - w / 2, c[1] - h / 2, c[0] + w / 2, c[1] + h / 2]);
      Object.keys(SQ0).forEach(g => {
        const q = SQ0[g].map(T), L0 = len(sub(q[1], q[0])), cq = cenOf(q), t = o.sq[g].t;
        sqs[g] = q;
        if(t == null || t === "") return;
        let fs = Math.min(fs0 * 1.1, L0 * .5), w = tw(t, fs);
        if(w > L0 * .84){ fs = fs * L0 * .84 / w; w = tw(t, fs); }
        if(fs >= 11){ items.push({ t:"sql", at:cq, s:t, fs, k:o.sq[g].k }); return; }
        /* too small to write in: just past the square's outer edge */
        fs = Math.min(fs0, 15); w = tw(t, fs);
        const n = nrm(sub(cq, midp(q[0], q[1]))), om = midp(q[2], q[3]), d = Math.abs(n[0]) * w / 2 + Math.abs(n[1]) * fs / 2 + 5;
        const c = add(om, mul(n, d)); items.push({ t:"sql", at:c, s:t, fs, k:o.sq[g].k, out:true }); box(c, w, fs);
      });
      Object.keys(side).forEach(g => {
        const v = side[g]; if(!v || v.t == null) return;
        const p = V[EDGE[g][0]], q = V[EDGE[g][1]], fs = fs0 * .92, w = tw(v.t, fs);
        /* a side with its square drawn on it: the length goes just inside the square, against the side (inside a thin triangle two lengths would collide) */
        if(o.far && SQ0[g]){ const S = sqs[g], n0 = nrm(sub(cenOf(S), midp(p, q))), om = midp(S[2], S[3]), dd = Math.abs(n0[0]) * w / 2 + Math.abs(n0[1]) * fs / 2 + 5, at = add(om, mul(n0, dd)); items.push({ t:"lab", at, s:v.t, fs, c:KC[v.c || "k"] }); box(at, w, fs); return; }     /* boxes stand on the squares: the length goes on the far edge */
        const inSq = !!SQ0[g] && len(sub(p, q)) > w + 10;
        const c = boxBy(p, q, cen, w, fs, inSq ? 5 : 4, inSq ? 1 : -1);
        items.push({ t:"lab", at:c, s:v.t, fs, c:KC[v.c || "k"] });
      });
      return { V, sqs, items, bb:bbOf([V.A, V.B, V.C].concat(...Object.values(sqs)), boxes) };
    };
    const L = fit(W, H, 6, ext, layout);
    const m = p => [p[0] + L.dx, p[1] + L.dy];
    const V = { A:m(L.V.A), B:m(L.V.B), C:m(L.V.C) };
    if(o.out){ o.out.W = W; o.out.H = H; o.out.at = {}; Object.keys(L.sqs).forEach(g => { o.out.at[g] = m(cenOf(L.sqs[g])); }); o.out.w = {}; Object.keys(L.sqs).forEach(g => { o.out.w[g] = len(sub(L.sqs[g][1], L.sqs[g][0])); }); }
    let h = `<svg class="pcPic pySqs" viewBox="0 0 ${W} ${H}" role="img" aria-label="${escT(o.aria || "A right-angled triangle with a square on each side")}">`;
    Object.keys(L.sqs).forEach(g => { const k = o.sq[g].k; h += `<polygon points="${pts(L.sqs[g].map(m))}" fill="${KF[k]}" stroke="${KS[k]}" stroke-width="2"${k === "u" ? ' stroke-dasharray="7 5"' : ""}/>`; });
    h += `<polygon points="${pts([V.A, V.B, V.C])}" fill="#fff" stroke="${COL.ink}" stroke-width="2.4" stroke-linejoin="round"/>`;
    if(o.ra){ const k = o.ra, oth = Object.keys(V).filter(x => x !== k); h += raMark(V[k], V[oth[0]], V[oth[1]], 13); }
    L.items.forEach(it => {
      const at = m(it.at);
      if(it.t === "sql") h += tx(at[0], at[1], it.s, it.fs, KC[it.k], { w:800 });
      else h += tx(at[0], at[1], it.s, it.fs, it.c);
    });
    return h + `</svg>`;
  }

  /* ---------------- the tilted square on a grid ----------------
     o: { a, b, t (the tilted square's label), dims, W } — the (a + b) square, its four corner triangles, the tilted square */
  function grid(o){
    const a = o.a, b = o.b, s = a + b, W = o.W || 320, pad = 34, cell = (W - pad * 2) / s, H = W;
    const P = p => [pad + p[0] * cell, H - pad - p[1] * cell];
    let h = `<svg class="pcPic pyGrid" viewBox="0 0 ${W} ${H}" role="img" aria-label="${escT(o.aria || `A tilted square on a grid, inside a ${s} by ${s} square`)}">`;
    for(let i = 0; i <= s; i++){
      const x = pad + i * cell, y = pad + i * cell;
      h += `<line x1="${f1(x)}" y1="${pad}" x2="${f1(x)}" y2="${f1(H - pad)}" stroke="${COL.grid}" stroke-width="1"/><line x1="${pad}" y1="${f1(y)}" x2="${f1(W - pad)}" y2="${f1(y)}" stroke="${COL.grid}" stroke-width="1"/>`;
    }
    const corners = [[[0, 0], [b, 0], [0, a]], [[b, 0], [s, 0], [s, b]], [[s, b], [s, s], [a, s]], [[a, s], [0, s], [0, a]]];
    corners.forEach(t => { h += `<polygon points="${pts(t.map(P))}" fill="rgba(100,116,139,.18)" stroke="rgba(100,116,139,.55)" stroke-width="1.2"/>`; });
    const tilt = [[b, 0], [s, b], [a, s], [0, a]].map(P);
    h += `<polygon points="${pts(tilt)}" fill="${COL.cF}" stroke="${COL.cS}" stroke-width="2.4"/>`;
    h += `<rect x="${pad}" y="${pad}" width="${f1(s * cell)}" height="${f1(s * cell)}" fill="none" stroke="${COL.line}" stroke-width="2"/>`;
    if(o.t != null){ const c = cenOf(tilt), fs = Math.min(26, cell * 1.6); h += tx(c[0], c[1], o.t, fs, o.t === "?" ? COL.unk : COL.c, { w:800 }); }
    if(o.dims !== false){
      const fs = 15, tk = (x, y, w, hh) => `<line x1="${f1(x)}" y1="${f1(y)}" x2="${f1(x + w)}" y2="${f1(y + hh)}" stroke="${COL.muted}" stroke-width="1.4"/>`;
      const yb = H - pad + 6, xl = pad - 6;
      h += tk(pad, yb, 0, 8) + tk(pad + b * cell, yb, 0, 8) + tk(pad + s * cell, yb, 0, 8);
      h += tx(pad + b * cell / 2, yb + 14, String(b), fs, COL.b) + tx(pad + (b + a / 2) * cell, yb + 14, String(a), fs, COL.a);
      h += tk(xl, H - pad, -8, 0) + tk(xl, H - pad - a * cell, -8, 0) + tk(xl, pad, -8, 0);
      h += tx(xl - 14, H - pad - a * cell / 2, String(a), fs, COL.a) + tx(xl - 14, H - pad - (a + b / 2) * cell, String(b), fs, COL.b);
    }
    return h + `</svg>`;
  }

  /* ---------------- the cut-and-move puzzle ----------------
     perigal(a, b): the square on the longer shorter side cut through its centre into four equal pieces,
     each of which SLIDES (no turning) into a corner of the square on the hypotenuse; the other square fills the middle.
     puzGeo lays it out in px (y down); puzSVG draws it with each piece moved by off[i] (in px). */
  function perigal(a, b){
    const c = Math.hypot(a, b), T = { C:[0, 0], A:[b, 0], B:[0, a] }, dot = (p, q) => p[0] * q[0] + p[1] * q[1], sqOn = (P, Q, I) => sqOut(P, Q, I);
    const cut = (poly, f) => { const out = []; poly.forEach((p, i) => { const q = poly[(i + 1) % poly.length], u = f(p), v = f(q); if(u >= -1e-9) out.push(p); if((u > 1e-9 && v < -1e-9) || (u < -1e-9 && v > 1e-9)){ const t = u / (u - v); out.push([p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t]); } }); return out; };
    const sqA = sqOn(T.C, T.B, T.A), sqB = sqOn(T.C, T.A, T.B), sqC = sqOn(T.A, T.B, T.C), big = b >= a ? "b" : "a", BS = big === "b" ? sqB : sqA, SS = big === "b" ? sqA : sqB, O = midp(BS[0], BS[2]);
    const u = [(T.A[0] - T.B[0]) / c, (T.A[1] - T.B[1]) / c], v = [-u[1], u[0]], pieces = [];
    [[1, 1], [-1, 1], [-1, -1], [1, -1]].forEach(([su, sv], i) => {
      const poly = cut(cut(BS, p => su * dot(sub(p, O), u)), p => sv * dot(sub(p, O), v)); let K = sqC[0], best = 1e18;
      sqC.forEach(q => { const sc = su * dot(q, u) + sv * dot(q, v); if(sc < best - 1e-9){ best = sc; K = q; } });
      pieces.push({ i, pts:poly, T:sub(K, O) });
    });
    return { T, a, b, c, sqA, sqB, sqC, big, pieces, small:{ pts:SS, T:sub(midp(sqC[0], sqC[2]), midp(SS[0], SS[2])) } };
  }
  function puzGeo(a, b, W, H){
    W = W || 460; H = H || 340;
    const Pg = perigal(a, b), T = Pg.T;
    const all = [T.A, T.B, T.C].concat(Pg.sqA, Pg.sqB, Pg.sqC);
    const xs = all.map(p => p[0]), ys = all.map(p => p[1]), pad = 10;
    const x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys);
    const s = Math.min((W - 2 * pad) / (x1 - x0), (H - 2 * pad) / (y1 - y0));
    const ox = (W - (x1 - x0) * s) / 2 - x0 * s, oy = (H - (y1 - y0) * s) / 2 + y1 * s;
    const P = p => [ox + p[0] * s, oy - p[1] * s], V = v => [v[0] * s, -v[1] * s];
    const pieces = Pg.pieces.map(pc => ({ pts:pc.pts.map(P), T:V(pc.T) })).concat([{ pts:Pg.small.pts.map(P), T:V(Pg.small.T), small:true }]);
    return { W, H, s, a, b, big:Pg.big, tri:[T.A, T.B, T.C].map(P), sqA:Pg.sqA.map(P), sqB:Pg.sqB.map(P), sqC:Pg.sqC.map(P), pieces,
      tol:Math.max(14, s * Math.min(a, b) * .22) };
  }
  /* st: { off:[[dx, dy] × 5] (px), placed:[bool × 5], sel }; o: { key (all placed, the answer), labels (the areas), numbers (paper: piece numbers), cut (paper: dashed cut lines) } */
  function puzSVG(G, st, o){
    o = o || {};
    const bigK = G.big, smallK = bigK === "a" ? "b" : "a";
    const pcF = ["rgba(234,88,12,.34)", "rgba(234,88,12,.22)", "rgba(234,88,12,.44)", "rgba(234,88,12,.28)"], pcFA = ["rgba(37,99,235,.34)", "rgba(37,99,235,.22)", "rgba(37,99,235,.44)", "rgba(37,99,235,.28)"];
    const fills = bigK === "b" ? pcF : pcFA;
    let h = `<svg class="pcPic pyPuz${o.paper ? " paper" : ""}" viewBox="0 0 ${G.W} ${G.H}" role="img" aria-label="${escT(o.aria || "The squares on the sides of a right-angled triangle, cut into pieces")}">`;
    h += `<polygon points="${pts(G.sqC)}" fill="${COL.cF}" stroke="${COL.cS}" stroke-width="2.2" stroke-dasharray="${o.paper ? "none" : "8 5"}"/>`;
    const SA = { a:G.sqA, b:G.sqB };
    ["a", "b"].forEach(k => { h += `<polygon points="${pts(SA[k])}" fill="${o.paper ? KF[k] : "rgba(241,245,249,.7)"}" stroke="${o.cut ? "none" : o.paper ? KS[k] : COL.faint}" stroke-width="${o.paper ? 2 : 1.6}"${o.paper ? "" : ' stroke-dasharray="5 4"'}/>`; });
    h += `<polygon points="${pts(G.tri)}" fill="#fff" stroke="${COL.ink}" stroke-width="2.4" stroke-linejoin="round"/>`;
    { const C = G.tri[2]; h += raMark(C, G.tri[0], G.tri[1], 12); }
    if(o.cut){
      /* the two cuts through the centre of the square being cut, drawn for paper */
      /* every edge of the five pieces once (an edge two pieces share would be drawn twice and its dashes would fill in) */
      const seen = new Set(), K = p => `${Math.round(p[0] * 2)},${Math.round(p[1] * 2)}`;
      G.pieces.forEach(pc => pc.pts.forEach((p, j) => {
        const q = pc.pts[(j + 1) % pc.pts.length], k = [K(p), K(q)].sort().join("|");
        if(seen.has(k)) return; seen.add(k);
        h += `<line x1="${f1(p[0])}" y1="${f1(p[1])}" x2="${f1(q[0])}" y2="${f1(q[1])}" stroke="${COL.ink}" stroke-width="1.5" stroke-dasharray="6 4" stroke-linecap="round"/>`;
      }));
    }
    G.pieces.forEach((pc, i) => {
      const off = o.key ? pc.T : (st && st.off[i]) || [0, 0], done = o.key || (st && st.placed[i]);
      const fill = pc.small ? KF[smallK].replace(".16", ".34") : fills[i % 4], stroke = pc.small ? KS[smallK] : KS[bigK];
      if(o.paper && !o.key){
        if(o.numbers){ const c = cenOf(pc.pts); h += `<text x="${f1(c[0])}" y="${f1(c[1] + 5)}" text-anchor="middle" font-size="14" font-weight="800" fill="${COL.ink}">${pc.small ? "5" : i + 1}</text>`; }
        return;
      }
      const tr = `translate(${f1(off[0])} ${f1(off[1])})`;
      const lab = o.numbers ? (() => { const c = cenOf(pc.pts); return `<text x="${f1(c[0])}" y="${f1(c[1] + 5)}" text-anchor="middle" font-size="14" font-weight="800" fill="${COL.ink}">${pc.small ? "5" : i + 1}</text>`; })() : "";
      h += `<g class="pzP${done ? " placed" : ""}${st && st.sel === i ? " sel" : ""}" data-i="${i}" transform="${tr}"${o.key || o.paper ? "" : ` tabindex="0" role="button" aria-label="${pc.small ? "The small square" : "Piece " + (i + 1)}${done ? ", in place" : ""}"`}>`
        + `<polygon points="${pts(pc.pts)}" fill="${fill}" stroke="${stroke}" stroke-width="2" stroke-linejoin="round"/>${lab}</g>`;
    });
    if(o.labels && !o.key){
      const L = o.labels, fsl = 16;
      [["a", G.sqA], ["b", G.sqB], ["c", G.sqC]].forEach(([k, q]) => { if(L[k] == null) return; const c = cenOf(q), wl = tw(L[k], fsl) + 10; h += (L[k] && !o.paper ? `<rect class="pzL" x="${f1(c[0] - wl / 2)}" y="${f1(c[1] - fsl * .75)}" width="${f1(wl)}" height="${f1(fsl * 1.5)}" rx="5" fill="#fff" opacity=".9"/>` : "") + `<text x="${f1(c[0])}" y="${f1(c[1] + fsl * .34)}" text-anchor="middle" font-size="${fsl}" font-weight="800" fill="${KC[k === "c" && L.cU ? "u" : k]}" class="pzL" paint-order="stroke" stroke="#fff" stroke-width="4" stroke-linejoin="round">${escT(L[k])}</text>`; });
    }
    return h + `</svg>`;
  }

  /* ---------------- squares on dot paper ----------------
     o: { nx, ny (the last dot across and up), u (px between dots), S:[{ p:[x, y], v:[across, up], k, t (its label), side (words on its first side) }], box:[x, y, size] (dashed, round a tilted square), cor: shade the corner triangles of S[0], cells: faint lines too, seg:[[x, y], [x, y], words], num: number the unit } */
  const sqPts = z => { const [x, y] = z.p, [a, b] = z.v; return [[x, y], [x + a, y + b], [x + a - b, y + b + a], [x - b, y + a]]; };
  function dots(o){
    const u = o.u || 34, pad = 16, W = o.nx * u + 2 * pad, H = o.ny * u + 2 * pad, P = p => [pad + p[0] * u, H - pad - p[1] * u]; let h = "";
    if(o.cells) for(let i = 0; i <= Math.max(o.nx, o.ny); i++){ if(i <= o.nx) h += `<line x1="${f1(pad + i * u)}" x2="${f1(pad + i * u)}" y1="${pad}" y2="${f1(H - pad)}" stroke="${COL.grid}" stroke-width="1.2"/>`; if(i <= o.ny) h += `<line y1="${f1(pad + i * u)}" y2="${f1(pad + i * u)}" x1="${pad}" x2="${f1(W - pad)}" stroke="${COL.grid}" stroke-width="1.2"/>`; }
    (o.S || []).forEach((z, i) => {
      const q = sqPts(z); if(o.cor && i === 0){ const xs = q.map(p => p[0]), ys = q.map(p => p[1]), c = [[Math.min(...xs), Math.min(...ys)], [Math.max(...xs), Math.min(...ys)], [Math.max(...xs), Math.max(...ys)], [Math.min(...xs), Math.max(...ys)]]; q.forEach((p, j) => { const n = q[(j + 1) % 4], C = c.find(k => (k[0] === p[0] && k[1] === n[1]) || (k[0] === n[0] && k[1] === p[1])); if(C) h += `<polygon points="${pts([p, n, C].map(P))}" fill="rgba(100,116,139,.2)" stroke="rgba(100,116,139,.6)" stroke-width="1.2"/>`; }); }
      h += `<polygon points="${pts(q.map(P))}" fill="${KF[z.k || "a"]}" stroke="${KS[z.k || "a"]}" stroke-width="3" stroke-linejoin="round"/>`;
    });
    if(o.box){ const [x, y, n] = o.box, a = P([x, y + n]); h += `<rect x="${f1(a[0])}" y="${f1(a[1])}" width="${f1(n * u)}" height="${f1(n * u)}" fill="none" stroke="${COL.line}" stroke-width="2" stroke-dasharray="7 5"/>`; }
    for(let i = 0; i <= o.nx; i++) for(let j = 0; j <= o.ny; j++){ const p = P([i, j]); h += `<ellipse cx="${f1(p[0])}" cy="${f1(p[1])}" rx="2.7" ry="2.7" fill="#64748b"/>`; }
    if(o.seg){ const [a, b, t] = o.seg, p = P(a), q = P(b); h += `<line x1="${f1(p[0])}" y1="${f1(p[1])}" x2="${f1(q[0])}" y2="${f1(q[1])}" stroke="${COL.aS}" stroke-width="4" stroke-linecap="round"/>`; if(t){ const c = boxBy(p, q, [p[0], q[1]], tw(t, 17), 17, 6, 1); h += tx(c[0], c[1], t, 17, COL.a); } }
    (o.S || []).forEach(z => { const q = sqPts(z).map(P), c = cenOf(q); if(z.t != null){ const L = Math.hypot(...z.v) * u, fs = Math.min(z.fs || 21, L * .84 / Math.max(.1, tw(z.t, 1))), w = tw(z.t, fs) + 8; h += (o.cells || L > 60 ? `<rect x="${f1(c[0] - w / 2)}" y="${f1(c[1] - fs * .66)}" width="${f1(w)}" height="${f1(fs * 1.32)}" rx="5" fill="#fff" opacity=".88"/>` : "") + tx(c[0], c[1], z.t, fs, KC[z.k || "a"], { w:800 }); } });
    return `<svg class="pcPic pyDots" viewBox="0 0 ${f1(W)} ${f1(H)}" role="img" aria-label="${escT(o.aria || "Squares on dot paper")}" style="--dw:${Math.round(W * (o.big || 1))}px">${h}</svg>`;
  }
  /* ---------------- two right-angled triangles that share a side ----------------
     ABC has its right angle at B, and ACD its right angle at C. o: { ab, bc, cd, lab:{ AB, BC, CD, AC, AD }, L:"ABCD", g: the angle ACD, when it isn’t given as a right angle (drawn without a mark) } */
  function two(o){
    const { ab, bc, cd } = o, ac = Math.hypot(ab, bc), n = o.L || "ABCD", B = [0, 0], A = [0, ab], C = [bc, 0], gz = ((o.g == null ? 90 : o.g) - 90) * Math.PI / 180, d0 = [(A[1] - C[1]) / ac, (C[0] - A[0]) / ac], d = [d0[0] * Math.cos(gz) + d0[1] * Math.sin(gz), d0[1] * Math.cos(gz) - d0[0] * Math.sin(gz)], D = [C[0] + d[0] * cd, C[1] + d[1] * cd], fs = o.fs || 18, W = o.W || 440, H = o.H || 290, lab = o.lab || {};
    const E = { AB:[A, B, C], BC:[B, C, A], AC:[A, C, B], CD:[C, D, A], AD:[A, D, C] }, all = [A, B, C, D];
    const layout = s => { const T = p => [p[0] * s, -p[1] * s], boxes = [], it = [], cen = cenOf(all.map(T)); const box = (c, w, h) => boxes.push([c[0] - w / 2, c[1] - h / 2, c[0] + w / 2, c[1] + h / 2]);
      Object.keys(E).forEach(k => { const v = lab[k]; if(!v) return; const [p, q, r] = E[k].map(T), w = tw(v.t, fs), c = boxBy(p, q, r, w, fs, 6, 1); it.push({ at:c, s:v.t, c:KC[v.c || "k"] }); box(c, w, fs); });
      if(o.nm !== false) all.forEach((p, i) => { const q = T(p), dd = nrm(sub(q, cen)), c = [q[0] + dd[0] * fs * 1.02, q[1] + dd[1] * fs * 1.02]; it.push({ at:c, s:n[i], c:COL.muted, l:1 }); box(c, fs, fs); }); return { it, bb:bbOf(all.map(T), boxes), s }; };
    const ex = all.map(p => p[0]), ey = all.map(p => p[1]), L = fit(W, H, 6, Math.max(...ex) - Math.min(...ex) + Math.max(...ey) - Math.min(...ey), layout), m = p => [p[0] * L.s + L.dx, -p[1] * L.s + L.dy], ln = (p, q, c, w, ds) => `<line x1="${f1(p[0])}" y1="${f1(p[1])}" x2="${f1(q[0])}" y2="${f1(q[1])}" stroke="${c}" stroke-width="${w}" stroke-linecap="round"${ds ? ` stroke-dasharray="${ds}"` : ""}/>`;
    const V = all.map(m); let h = `<polygon points="${pts([V[0], V[1], V[2]])}" fill="#f8fafc"/><polygon points="${pts([V[0], V[2], V[3]])}" fill="#f1f5f9"/>`;
    Object.keys(E).forEach(k => { const [p, q] = E[k].map(m); h += ln(p, q, lab[k] && lab[k].line ? KS[lab[k].line] : COL.ink, lab[k] && lab[k].line ? 4 : 2.6); });
    h += raMark(V[1], V[0], V[2], 15) + (o.g == null ? raMark(V[2], V[0], V[3], 15) : ""); L.it.forEach(z => { h += tx(z.at[0] + L.dx, z.at[1] + L.dy, z.s, fs, z.c, z.l ? { it:true } : {}); });
    return `<svg class="pcPic pyTwo" viewBox="0 0 ${W} ${H}" role="img" aria-label="${escT(o.aria || "Two right-angled triangles that share a side")}">${h}</svg>`;
  }
  return { tri, sqs, grid, dots, two, sqPts, perigal, puzGeo, puzSVG, rt, bySides, orientP, sqOut, raMark, fit, EDGE, COL, KC, KS, KF, tw, tx, f1 };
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
    view:o.view || "", askW:o.askW || "", askB:o.askB || "", key:o.key || "", same:o.same == null ? !!(o.mq && o.pic) : !!o.same, after:!!o.after, sideBy:!!o.sideBy, paper:o.paper || null, calc:!!o.calc };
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
function numW(z, fs){ if(z.k === "r") return PY.tw("√" + z.t, fs); if(z.k === "t") return chW(z.t, fs * .8); const s = z.neg || z.k === "f" && z.n < 0 ? chW(MINUS, fs) : 0, fw = (n, d, f) => Math.max(chW(n, f), chW(d, f)) + f * .3; return z.k === "f" ? s + fw(Math.abs(z.n), z.d, fs * .82) : z.k === "m" ? s + chW(z.w, fs) + fs * .08 + fw(z.n, z.d, fs * .74) : chW(nmT(z).replace(/\u0307/g, ""), fs); }
function numG(x, y, z, fs, c, halo){
  if(z.k === "r") return PY.tx(x, y, "√" + z.t, fs, c || COLF.ink);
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
const fixAt = s => s.X.map((z, i) => s.fix && s.fix[i] != null ? s.fix[i] : null), isFx = (s, i) => !!(s.fix && s.fix[i] != null), nT = z => z.k === "t" ? z.t : z.k === "r" ? "√" + z.t : nmT(z);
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
const nmHR = z => z.k === "t" ? `<span class="oW">${z.t}</span>` : z.k === "r" ? RAD(z.t) : FX.nmH(z);
/* cards in order: the ones not used yet, then the row they make */
function ordHTML(s){
  const done = isDone(s), ok = !!s.last, seq = done && !ok ? s.L.map((z, i) => i).sort((a, b) => s.L[a].q.v - s.L[b].q.v) : s.seq, C = (i, k) => `<button type="button" class="oC${k != null ? " in" : ""}${done ? " right" : s.mk && k != null && s.mk[k] === false ? " wrong" : ""}" data-o="${i}"${done ? " disabled" : ""} aria-label="${esc(nmT(s.L[i]))}${k != null ? `, number ${k + 1}. Click to take it back` : ""}">${nmH(s.L[i])}</button>`;
  const nmH = nmHR, nmT = nT; return `${done ? "" : `<div class="oT">${s.L.map((z, i) => seq.includes(i) ? `<span class="oC gone">${nmH(z)}</span>` : C(i)).join("")}</div>`}<div class="oR">${s.L.map((z, k) => (k ? `<span class="oS">${k < seq.length && sameQ(s.L[seq[k]].q, s.L[seq[k - 1]].q) && done ? "=" : "&lt;"}</span>` : "") + (k < seq.length ? C(seq[k], k) : `<span class="oE">${k === 0 ? s.ends ? s.ends[0] : s.big ? "largest" : "smallest" : k === s.L.length - 1 ? s.ends ? s.ends[1] : s.big ? "smallest" : "largest" : ""}</span>`)).join("")}</div>`;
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
    const tol = s.tol || 1e-6, mk = s.X.map((z, i) => Math.abs(s.at[i] - z.q.v) <= tol + 1e-9), w = mk.indexOf(false); if(w < 0) return { ok:true }; s.mk = mk; const z = s.X[w], v = s.at[w]; return bad(s.whyX && s.whyX(w, v) || `${nmHR(z)} is further to the ${v < z.q.v ? "right" : "left"}.`); }
  if(s.mode === "ord"){ if(s.seq.length < s.L.length) return { invalid:"Click every card, the smallest first." }; const sq = s.seq.map(i => s.L[i]), k = sq.findIndex((z, i) => i && cmpQ(sq[i - 1].q, z.q) > 0); if(k < 0) return { ok:true };
    const rv = sq.every((z, i) => !i || cmpQ(sq[i - 1].q, z.q) >= 0); if(rv) return { nudge:"That is from the largest to the smallest. Turn it round: the smallest goes first." }; s.mk = sq.map((z, i) => !(i === k || i === k - 1)); return bad(s.whyO ? s.whyO(sq[k - 1], sq[k]) : `${nmHR(sq[k - 1])} isn’t less than ${nmHR(sq[k])}.`); }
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
   WHAT THE FIVE PAPERS SHARE. A length is on an edge, in cm; an area is
   inside a shape, in cm². The first side is blue, the second orange, the
   third purple; what is missing is pink; an answer is green.
   ===================================================================== */
const KOK = ["#15803d", "#bbf7d0"], KBAD = ["#dc2626", "#fecaca"];
Object.assign(VIEW, { hb:"How Big Is the Square?", ss:"Squares on the Sides", ms:"The Missing Square", cr:"Is the Corner Right?", sc:"The Short Cut" });
const tQ = eng => (mq, o) => mqOf(eng, Object.assign({}, mq), Object.assign({ view:VIEW[eng] }, o)), hbQ = tQ("hb"), ssQ = tQ("ss"), msQ = tQ("ms"), crQ = tQ("cr"), scQ = (mq, o) => tQ("sc")(mq, Object.assign({ askB:"Show the picture", askW:"Stuck? See the right-angled triangle." }, o));
const sq2 = v => r6(v * v), rt_ = v => r6(Math.sqrt(v)), isRt = v => Math.abs(Math.sqrt(v) * 100 - Math.round(Math.sqrt(v) * 100)) < 1e-7, flr = v => Math.floor(Math.sqrt(v) + 1e-9), nP = v => vs(v, 4);
const A_ = v => `<span class="nb">${nP(v)} cm²</span>`, Lc = (v, u) => `<span class="nb">${nP(v)} ${u || "cm"}</span>`, x2 = t => `<span class="nw">${t}<sup>2</sup></span>`, RZ = `<span class="rz">√</span>`, rH = v => isRt(v) ? nP(rt_(v)) : RZ + RAD(nP(v)), rC = (v, u) => `<span class="nw">${rH(v)} ${u || "cm"}</span>`, rT = v => isRt(v) ? nP(rt_(v)) : "√" + nP(v), d1 = v => (Math.round(v * 10 + 1e-9) / 10).toFixed(1), dpT = (v, k) => rd(v, k).toFixed(k);
const eqL = (...L) => `<span class="wkL">${L.map(t => `<span class="nw">${t}</span>`).join("")}</span>`, it_ = t => `<i class="lv">${t}</i>`, xx = (s, op) => `<span class="nw">${nP(s)} × ${nP(s)} = ${nP(sq2(s))}</span>`;
const whyN = L => L.map((t, i) => `<span class="whyN">${i + 1}. ${t}</span>`).join("");       /* one reason for each row, in the same order */
const COLW = ["blue", "orange", "purple"], KW = ["a", "b", "c"], TURN = [0, 25, -30, 90, 115, 150, 180, 205, -65], SWT = { r:0, fl:false }, turn = () => ({ r:pick(TURN), fl:half() }), nm1 = () => pick(PEOPLE), two2 = () => shuffle(PEOPLE).slice(0, 2);
const TRIADS = [[3, 4, 5], [6, 8, 10], [5, 12, 13], [9, 12, 15], [8, 15, 17], [12, 16, 20]], VTX = ["PQR", "XYZ", "KLM", "DEF", "RST", "ABC"];
/* whole sides whose third side isn't whole */
const PR = [[4, 5], [2, 3], [5, 6], [3, 7], [4, 7], [6, 7], [5, 8], [3, 5], [4, 6], [6, 5], [7, 4], [5, 7], [8, 5], [3, 6]], LG = [[7, 3], [6, 4], [9, 5], [8, 3], [9, 4], [8, 5], [10, 7], [7, 5], [6, 5], [10, 4]];

/* ---------- a triangle, turned as the tool turns it. z = { a, b (the two shorter sides, or any two), g (the angle between them, 90), r, fl, sl:[words on each side], al:[words in each square], u: which one is missing, L:"CAB" letters, W, H } ---------- */
const triV = z => { const D = Math.PI / 180, r = z.r || 0, g = z.g == null ? 90 : z.g, f = z.fl ? -1 : 1; return { C:[0, 0], A:[f * z.a * Math.cos(r * D), z.a * Math.sin(r * D)], B:[f * z.b * Math.cos((r + g) * D), z.b * Math.sin((r + g) * D)] }; }, EK = ["CA", "BC", "AB"];
function triP(z){
  const P = triV(z), k = i => z.u === i ? "u" : KW[i], ra = z.g == null || z.g === 90 ? "C" : null, L = z.L ? { C:z.L[0], A:z.L[1], B:z.L[2] } : null, aria = z.aria || (ra ? "A right-angled triangle" : "A triangle") + (z.al ? " with a square on each side" : "");
  if(z.al){ const sq = {}, side = {}; EK.forEach((e, i) => { if(z.al[i] !== false) sq[e] = { t:z.al[i], k:k(i) }; if(z.sl && z.sl[i]) side[e] = { t:z.sl[i], c:k(i) }; }); return PY.sqs({ P, ra, sq, side, W:z.W || 440, H:z.H || 330, fs:z.fs || 19, aria, out:z.out, far:z.far }); }
  const labs = {}; EK.forEach((e, i) => { if(z.sl && z.sl[i] != null) labs[e] = { t:z.sl[i], c:z.pl ? "k" : k(i), line:z.pl ? null : k(i), bold:!z.pl }; });
  return PY.tri({ P, ra:z.nora ? null : ra, labs, L, W:z.W || 420, H:z.H || 250, fs:z.fs || 20, aria, angs:z.angs });
}
const cmT = v => v == null ? null : v === "?" ? "?" : `${nP(v)} cm`, caT = v => v == null ? null : v === "?" ? "?" : `${nP(v)} cm²`, rcT = v => `${rT(v)} cm`;
/* the plain triangle for Medium and Spicy, and the squares for Sweet and Mild: A = [area, area], u: which one is missing */
const sidesP = (A, u, o) => { o = o || {}; const T = [A[0], A[1], r6(A[0] + A[1])]; return triP(Object.assign({ a:Math.sqrt(A[0]), b:Math.sqrt(A[1]), sl:T.map((v, i) => i === u ? o.v || "?" : rcT(v)), u, pl:0 }, o)); };
const areasP = (A, u, o) => { const T = [A[0], A[1], r6(A[0] + A[1])]; return triP(Object.assign({ a:Math.sqrt(A[0]), b:Math.sqrt(A[1]), al:T.map((v, i) => i === u ? "?" : caT(v)), u }, o || {})); };
/* the same turned triangle for the tool and the card */
const MQT = (q, t) => Object.assign({}, q, { r:t.r, fl:t.fl });

/* ---------- a side to tap ---------- */
const SBAR = [["#0f172a", "#0f172a"], ["#7c3aed", "#7c3aed"], ["#15803d", "#15803d"], ["#dc2626", "#dc2626"]];
function sidePk(z){
  const P0 = triV(z), W = z.W || 420, H = z.H || 260, V0 = [P0.C, P0.A, P0.B], xs = V0.map(p => p[0]), ys = V0.map(p => p[1]), pad = 34, s = Math.min((W - 2 * pad) / (Math.max(...xs) - Math.min(...xs)), (H - 2 * pad) / (Math.max(...ys) - Math.min(...ys))), ox = W / 2 - (Math.max(...xs) + Math.min(...xs)) / 2 * s, oy = H / 2 + (Math.max(...ys) + Math.min(...ys)) / 2 * s, T = p => [ox + p[0] * s, oy - p[1] * s], [C, A, B] = V0.map(T), E = [[C, A, B], [C, B, A], [A, B, C]], NM = ["the first side", "the second side", "the third side"];
  const right = z.g == null || z.g === 90, bg = `<polygon points="${[C, A, B].map(p => p.map(f1n).join(",")).join(" ")}" fill="#f8fafc"/>${right ? PY.raMark(C, A, B, 19) : ""}`;
  const L = z.L ? [C, A, B].map((p, i) => { const c = [(C[0] + A[0] + B[0]) / 3, (C[1] + A[1] + B[1]) / 3], d = Math.hypot(p[0] - c[0], p[1] - c[1]); return PY.tx(p[0] + (p[0] - c[0]) / d * 19, p[1] + (p[1] - c[1]) / d * 19, z.L[i], 20, "#64748b", { it:true }); }).join("") : "";
  return { W, H, bg:bg + L, C:E.map(([p, q], i) => { const d = Math.hypot(q[0] - p[0], q[1] - p[1]), n = [-(q[1] - p[1]) / d * 2.4, (q[0] - p[0]) / d * 2.4], m = [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2]; return { x:m[0] - 1, y:m[1] - 1, w:2, h:2, al:NM[i], K:SBAR, d:`M${f1n(p[0] + n[0])} ${f1n(p[1] + n[1])}L${f1n(q[0] + n[0])} ${f1n(q[1] + n[1])}L${f1n(q[0] - n[0])} ${f1n(q[1] - n[1])}L${f1n(p[0] - n[0])} ${f1n(p[1] - n[1])}Z`, hit:(x, y) => { const t = ((x - p[0]) * (q[0] - p[0]) + (y - p[1]) * (q[1] - p[1])) / d / d; if(t < .06 || t > .94) return false; return Math.hypot(x - p[0] - t * (q[0] - p[0]), y - p[1] - t * (q[1] - p[1])) < 17; } }; }), top:() => "" };
}
/* ---------- dots to tap: a square is made of its four corners ---------- */
function dotPk(nx, ny, o){
  o = o || {}; const u = o.u || 46, pad = 20, W = nx * u + 2 * pad, H = ny * u + 2 * pad, C = [], XY = []; for(let j = ny; j >= 0; j--) for(let i = 0; i <= nx; i++){ XY.push([i, j]); C.push({ x:pad + i * u - 13, y:H - pad - j * u - 13, w:26, h:26, al:`the dot ${i} across and ${j} up`, K:[["#64748b", "#64748b"], ["#1d4ed8", "#1d4ed8"], ["#15803d", "#15803d"], ["#dc2626", "#dc2626"]] }); }
  C.forEach(c => { const x = c.x + 13, y = c.y + 13; c.d = `M${x - 4} ${y}a4 4 0 1 0 8 0a4 4 0 1 0 -8 0Z`; c.hit = (px, py) => Math.hypot(px - x, py - y) < u * .46; });
  let bg = ""; if(o.cells) for(let i = 0; i <= Math.max(nx, ny); i++){ if(i <= nx) bg += `<path d="M${pad + i * u} ${pad}V${H - pad}" stroke="#e2e8f0" stroke-width="1.2"/>`; if(i <= ny) bg += `<path d="M${pad} ${pad + i * u}H${W - pad}" stroke="#e2e8f0" stroke-width="1.2"/>`; }
  bg += `<path d="M${pad} ${H - 5}h${u}m-6 -3.500l6 3.500l-6 3.500" stroke="#64748b" stroke-width="1.600" fill="none"/>` + txG(pad + u + 8, H - 1, "1 cm", 13, "#475569", "start", "ui");
  return { W, H:H + 2, XY, bg, C, top:() => "", over:(on, st) => { if(on.length < 2) return ""; const P = ordP(on.map(i => XY[i])).map(p => `${pad + p[0] * u},${H - pad - p[1] * u}`).join(" "), K = [["#2563eb", "rgba(37,99,235,.16)"], ["#15803d", "rgba(34,197,94,.18)"], ["#dc2626", "rgba(220,38,38,.12)"]][st - 1]; return `<polygon points="${P}" fill="${on.length > 2 ? K[1] : "none"}" stroke="${K[0]}" stroke-width="3" stroke-linejoin="round"/>`; } };
}
/* corners in order round the middle · what four corners make: { ok, A } */
function ordP(P){ const c = [P.reduce((a, p) => a + p[0], 0) / P.length, P.reduce((a, p) => a + p[1], 0) / P.length]; return P.slice().sort((p, q) => Math.atan2(p[1] - c[1], p[0] - c[0]) - Math.atan2(q[1] - c[1], q[0] - c[0])); }
function quadOf(P){ const O = ordP(P), E = O.map((p, i) => { const q = O[(i + 1) % 4]; return [q[0] - p[0], q[1] - p[1]]; }), L = E.map(e => e[0] * e[0] + e[1] * e[1]), D = E.map((e, i) => e[0] * E[(i + 1) % 4][0] + e[1] * E[(i + 1) % 4][1]); return { eq:L.every(v => v === L[0]), ra:D.every(v => v === 0), A:L[0], ok:L.every(v => v === L[0]) && D.every(v => v === 0), up:E[0][0] === 0 || E[0][1] === 0 }; }
/* across and up for an area on dots, both more than 0 for a tilted one */
const waysOf = A => { const o = []; for(let a = 1; a * a <= A; a++) for(let b = 0; b <= a; b++) if(a * a + b * b === A) o.push([a, b]); return o; };
/* four dots for a square of area T. tilt: it has to be tilted */
function dotsQ(o, T, nx, ny, w, z){
  z = z || {}; const G = dotPk(nx, ny, { cells:z.cells, u:z.u }), [a, b] = w, x0 = Math.floor((nx - (a + b)) / 2) + b, y0 = Math.floor((ny - (a + b)) / 2), S = PY.sqPts({ p:[x0, y0], v:[a, b] }), at = p => G.XY.findIndex(q => q[0] === p[0] && q[1] === p[1]), sol = S.map(at);
  return PKQ(o, { G, sol, what:["dot", "dots"], how:"Tap four dots: the corners of your square.", big:z.big || 1.05, uniq:false, max:4, none:"Tap four dots first: the corners of your square.", chk:on => {
    if(on.length !== 4) return { invalid:on.length < 4 ? `A square has four corners. Tap ${wordN(4 - on.length)} more.` : "A square has only four corners. Tap a dot again to take it back." };
    const q = quadOf(on.map(i => G.XY[i])); if(!q.ok) return { nudge:q.eq ? "The sides are equal, but the corners aren’t right angles. Try again." : "That isn’t a square yet. All four sides have to be the same length, with right angles at the corners." };
    if(q.A !== T) return `Your square is ${A_(q.A)}.`; if(z.tilt && q.up) return { nudge:"The area is right. This time, make one that is tilted." }; return true; } });
}
/* ---------- a root on a card or on a line ---------- */
const rCard = n => ({ k:"r", t:nP(n), A:n, q:{ n:Math.round(Math.sqrt(n) * 1e7), d:1e7, v:Math.sqrt(n) } }), nCard = v => DN(String(v));
/* ---------- exact: the number under the root sign · and about how much, to dp places ---------- */
const rootQ = (o, n, slips, z) => { z = z || {}; const f = Fn(n, { al:"The number under the root sign", w:"sm" }, slips); return NUMQ(o, z.dp == null ? [f] : [f, Fn(rd(Math.sqrt(n), z.dp), { al:"As a decimal", w:"sm", dp:z.dp }, z.sl)], `<span class="ansW">${z.lab || "Exactly:"}</span> ${RAD("@0@")}<span class="unitS">${z.u || "cm"}</span>${z.dp == null ? "" : `<span class="ansW mid">${z.lab2 || "About:"}</span> @1@<span class="unitS">${z.u || "cm"}</span>`}`); };
const areaF = (v, L, o) => Fn(v, Object.assign({ unit:"cm²", al:"The area in square centimetres" }, o || {}), L), sideF = (v, L, o) => Fn(v, Object.assign({ unit:"cm", al:"The length in centimetres" }, o || {}), L);
/* a line of somebody's working, on a card to tap */
const supS = t => String(t).replace(/(^|[^a-z])x(?![a-z])/g, '$1<tspan font-style="italic">x</tspan>').split(/\^2/).map((p, i, A) => i < A.length - 1 ? `${p}<tspan dy="-.42em" font-size=".66em">2</tspan><tspan dy=".28em">\u200a</tspan>` : p).join("");
const linePk = (T, o) => { const w = (o && o.w) || 400, h = 46, g = 8, n = T.length; return { W:w + 52, H:n * (h + g) - g + 12, bg:T.map((t, i) => txG(20, 6 + i * (h + g) + h / 2 + 6, i + 1, 17, "#64748b", "middle", "ui")).join(""), C:T.map((t, i) => ({ x:40, y:6 + i * (h + g), w, h, r:10, al:`line ${i + 1}: ${t.replace(/\^2/g, " squared")}` })), top:i => txG(58, 6 + i * (h + g) + h / 2 + 7, supS(T[i]), 21, "#0f172a", "start") }; };
/* the board is a triangle's strips: two areas end to end, or one laid on the other */
const sumH = (hy, S, A, B) => hy ? `<span class="nw">${nP(A)} + ${nP(B)} = ${nP(S)}</span>` : `<span class="nw">${nP(S)} ${MINUS} ${nP(A)} = ${nP(B)}</span>`;
/* boxes standing on the squares themselves: fields for some of the three squares, words in the others */
function onSqQ(o, z, F3){
  const out = {}, svg = triP(Object.assign({ W:460, H:360, far:true }, z, { al:F3.map((f, i) => f ? "" : z.al[i]), out })), at = [], F_ = []; F3.forEach((f, i) => { if(f){ at.push(out.at[EK[i]]); F_.push(f); } });
  const inner = svg.replace(/^<svg[^>]*>/, "").replace(/<\/svg>$/, ""), it = OVQ(o, F_, { W:460, H:z.H || 360, s:inner, aria:"A right-angled triangle with a square on each side. Type the areas in the squares." }, at); it.pic = ""; it.same = false; return it;
}

/* =====================================================================
   THE CUT-AND-MOVE PUZZLE goes first, then the question about it. Drag
   the pieces (or Tab and Enter) into the square on the hypotenuse.
   ===================================================================== */
const withPuz = (it, a, b, q, labels) => { it.puz = { a, b, off:upTo(5).map(() => [0, 0]), placed:upTo(5).map(() => false), done:false, helped:false, msg:null }; it.qPuz = q; it.puzLabels = labels; it.puzG = PY.puzGeo(a, b, 460, 350); return it; };
const puzOpen = it => !!(it.puz && !it.puz.done && !it.settled), puzO = it => ({ labels:it.puzLabels, aria:"The squares on the sides of a right-angled triangle. Drag the pieces into the purple square." });
const puzIn = it => `<div class="puzIn">${PY.puzSVG(it.puzG, it.puz, puzO(it))}</div>`, puzEnd = it => `<div class="qPic puzDone">${PY.puzSVG(it.puzG, null, Object.assign(puzO(it), { key:true }))}</div>`, puzN = it => `<b>${it.puz.placed.filter(Boolean).length}</b> of 5 in place`;
const puzCard = it => `<div class="qBody puzzle"><div class="qText">${it.qPuz}</div>${puzIn(it)}<div class="puzBar"><span class="puzCount">${puzN(it)}</span><button class="puzHelp" type="button" id="puzHelp">Show me</button></div><div class="fb" id="fb" aria-live="polite"></div></div>`;
function puzFinish(it){ const P = it.puz; P.done = true; P.msg = null; if(!P.helped && !P.keyed) confetti(.45); paint(); setPrompt(P.helped ? "The pieces fill the purple square. Now the question." : "<b>It fits!</b> No gaps, and nothing left over. Now the question.", P.helped ? "hint" : "good"); focusAnswer(); }
function puzRedraw(){ const it = cur(), box = $("qCard").querySelector(".puzIn"); if(!box) return; box.outerHTML = puzIn(it); $("qCard").querySelector(".puzCount").innerHTML = puzN(it); bindPuz(); }
function puzPlace(i, force){
  const it = cur(), P = it.puz, G = it.puzG, T = G.pieces[i].T, o = P.off[i];
  if(force || Math.hypot(o[0] - T[0], o[1] - T[1]) <= G.tol){ P.off[i] = T.slice(); P.placed[i] = true; if(force) P.keyed = true; P.msg = null; }
  else P.msg = G.pieces.some((pc, j) => j !== i && Math.hypot(o[0] - (pc.T[0] + pc.pts[0][0] - G.pieces[i].pts[0][0]), o[1] - (pc.T[1] + pc.pts[0][1] - G.pieces[i].pts[0][1])) < G.tol * 2) ? "That place is for another piece. Try a different corner: the pieces slide, and never turn." : null;
  if(P.placed.every(Boolean)) return puzFinish(it); puzRedraw(); setPrompt(P.msg || "", P.msg ? "hint" : "");
}
function bindPuz(){
  const it = cur(), P = it.puz, svg = $("qCard").querySelector(".puzIn svg"), G = it.puzG; if(!svg) return; let D = null;
  const at = e => { const p = svg.createSVGPoint(); p.x = e.clientX; p.y = e.clientY; const m = svg.getScreenCTM(); return m ? p.matrixTransform(m.inverse()) : { x:0, y:0 }; };
  const lim = (i, o) => { const Z = G.pieces[i].pts, c = [Z.reduce((a, p) => a + p[0], 0) / Z.length, Z.reduce((a, p) => a + p[1], 0) / Z.length]; return [clamp(c[0] + o[0], 4, G.W - 4) - c[0], clamp(c[1] + o[1], 4, G.H - 4) - c[1]]; };
  svg.querySelectorAll(".pzP:not(.placed)").forEach(g => {
    const i = +g.dataset.i, put = () => g.setAttribute("transform", `translate(${f1n(P.off[i][0])} ${f1n(P.off[i][1])})`);
    g.addEventListener("pointerdown", e => { e.preventDefault(); const p = at(e); D = { i, x:p.x, y:p.y, o:P.off[i].slice() }; try{ g.setPointerCapture(e.pointerId); } catch(z){} g.classList.add("drag"); });
    g.addEventListener("pointermove", e => { if(!D || D.i !== i) return; const p = at(e); P.off[i] = lim(i, [D.o[0] + p.x - D.x, D.o[1] + p.y - D.y]); put(); });
    const up = () => { if(!D || D.i !== i) return; D = null; g.classList.remove("drag"); puzPlace(i); }; g.addEventListener("pointerup", up); g.addEventListener("pointercancel", up);
    g.addEventListener("keydown", e => { const mv = { ArrowLeft:[-6, 0], ArrowRight:[6, 0], ArrowUp:[0, -6], ArrowDown:[0, 6] }[e.key]; if(mv){ e.preventDefault(); P.off[i] = lim(i, [P.off[i][0] + mv[0], P.off[i][1] + mv[1]]); put(); } else if(e.key === "Enter" || e.key === " "){ e.preventDefault(); puzPlace(i, true); const n = $("qCard").querySelector(".pzP:not(.placed)"); if(n) n.focus({ preventScroll:true }); } });
  });
  $("puzHelp").onclick = () => {
    if(P.done || P.anim) return; P.helped = true; P.anim = true; const from = P.off.map(o => o.slice()), t0 = performance.now(), dur = reduceMotion ? 0 : 1200;
    (function step(now){ const k = dur ? clamp((now - t0) / dur, 0, 1) : 1, e = k < .5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2; G.pieces.forEach((pc, i) => { if(!P.placed[i]) P.off[i] = [0, 1].map(j => from[i][j] + (pc.T[j] - from[i][j]) * e); }); const box = $("qCard").querySelector(".puzIn"); if(box && cur() === it) box.querySelectorAll(".pzP").forEach(g => { const o = P.off[+g.dataset.i]; g.setAttribute("transform", `translate(${f1n(o[0])} ${f1n(o[1])})`); }); if(k < 1 && cur() === it) return requestAnimationFrame(step); P.anim = false; P.placed = P.placed.map(() => true); if(cur() === it) puzFinish(it); else P.done = true; })(t0);
  };
}
/* =====================================================================
   SQUARES, AREAS AND SIDES: how big is a square, and how long is its
   side? A square number is the area of a square; its square root is the
   side. A tilted square has an area too, and so a side that isn't whole.
   ===================================================================== */
const TLT = { sweet:[[1, 1], [2, 2]], mild:[[2, 1], [3, 1], [3, 2], [1, 2], [1, 3]], medium:[[4, 1], [4, 2], [4, 3], [3, 2], [5, 2], [2, 4]], spicy:[[5, 1], [5, 3], [6, 2], [4, 3], [5, 4]] };
const dotP = (a, b, o) => { const n = a + b; return PY.dots(Object.assign({ nx:Math.max(6, n + 2), ny:n + 1, u:n > 7 ? 30 : 36, S:[{ p:[b + Math.floor((Math.max(6, n + 2) - n) / 2), 0.5 | 0], v:[a, b], k:"c", t:"?" }] }, o)); };
/* ---------- how big is it? ---------- */
function saArea(level){
  if(level === "sweet"){
    const s = rnd(3, 6); return NUMQ(hbQ({ tab:1, k:"cnt", s }, { cat:"sa-area", key:"up" + s, q:`Each small square on the grid is 1 cm². How big is the purple square?`, start:"mean", stop:"mean", land:"mean", only:["mean", "un"], pic:PY.dots({ nx:s + 2, ny:s + 1, u:32, cells:1, S:[{ p:[1, 0], v:[s, 0], k:"c", t:null }] }), calc:false,
      why:() => `There are ${s} rows of ${s} small squares. ${xx(s)}, so the area is <b>${A_(s * s)}</b>.` }), [areaF(s * s, [[4 * s, "That is the distance all the way round, in centimetres. How many small squares fill it?"], [2 * s, `That is ${s} + ${s}. Count the rows: there are ${s} rows, with ${s} in each.`], [s, "That is the length of one side. How many small squares fill it?"]])], "@0@");
  }
  const [a, b] = pick(TLT[level]), A = a * a + b * b, n = a + b, t = a * b / 2;
  return NUMQ(hbQ({ tab:3, k:"tl", a, b, l:level === "medium" ? "med" : level }, { cat:"sa-area", key:"tl" + A, q:`The dots are 1 cm apart. How big is the tilted square?`, start:"cn", stop:level === "mild" ? "tr" : "bx", help:["cn", "bx", "tr"], land:"tk", only:["cn", "bx", "tr", "tk", "sd"], pic:dotP(a, b), calc:false,
    why:() => `The upright square round it is ${n} × ${n} = ${A_(n * n)}. Each corner triangle is half of a ${a} by ${b} rectangle: ${A_(t)}. ${n * n} ${MINUS} 4 × ${nP(t)} = <b>${A_(A)}</b>.` }), [areaF(A, [[n * n, "That is the upright square round it. Take the four corners away."], [n * n - t, "There are four corners to take away, not one."], [n * n - 4 * a * b, `Each corner is only half of a ${a} by ${b} rectangle.`], [Math.max(a, b) ** 2, "A slanted side is longer than it looks. Put an upright square round it."]])], "@0@");
}
/* a tilted square made of halves: count */
function saHalf(level){
  const [a, b] = pick(TLT.sweet), A = 2 * a * a; return NUMQ(hbQ({ tab:3, k:"tl", a, b }, { cat:"sa-area", key:"hf" + a, q:`Each small square on the grid is 1 cm². How big is the tilted square?`, start:"cn", stop:"tr", help:["cn", "bx", "tr"], land:"tk", only:["cn", "bx", "tr", "tk"], pic:PY.dots({ nx:2 * a + 2, ny:2 * a + 1, u:a > 1 ? 34 : 50, cells:1, S:[{ p:[a + 1, 0], v:[a, b], k:"c", t:null }] }), calc:false,
    why:() => a === 1 ? `It is four halves of a small square. Two halves make 1 cm², so the area is <b>${A_(2)}</b>.` : `It has 4 whole small squares in the middle, and 8 halves round the edge. 4 + 4 = <b>${A_(8)}</b>.` }), [areaF(A, a === 1 ? [[4, "Those are half squares. How many whole ones do four halves make?"], [1, "Look at the four pieces. Each one is half of a small square."]] : [[4, "Those are the whole ones. Now add the halves round the edge."], [12, "Some of those pieces are only halves. Two halves make 1 cm²."], [16, "That is the upright square round it. The corners are outside."]])], "@0@");
}
/* the box, the corners, and what is left */
function saCut(level){
  const [a, b] = pick(level === "mild" ? [[2, 1], [3, 2], [4, 1], [1, 2]] : [[4, 3], [5, 2], [3, 2], [5, 4], [6, 1]]), n = a + b, t = a * b / 2, A = a * a + b * b;
  return FORMQ(hbQ({ tab:3, k:"tl", a, b }, { cat:"sa-cut", key:"ct" + A, q:`Work out the area of the tilted square. The dots are 1 cm apart.`, start:"cn", stop:"bx", help:["cn"], land:"tk", only:["cn", "bx", "tr", "tk"], stepT:{ bx:["Put a square around it", "How long is each side of the upright square?"] }, pic:dotP(a, b, { box:[Math.floor((Math.max(6, n + 2) - n) / 2), 0, n], cor:1 }),
    why:() => `The upright square is ${n} × ${n} = ${n * n}. Four corners of ${A_(t)} each make ${A_(4 * t)}. ${n * n} ${MINUS} ${nP(4 * t)} = <b>${A_(A)}</b>.` }), [
    rowF("The upright square round it", Fn(n * n, { unit:"cm²", w:"sm" }, [[4 * n, "That is the distance round it. How many square centimetres are inside?"], [2 * n, `The side is ${n} cm. ${n} rows of ${n}.`]])),
    rowF("All four corners together", Fn(4 * t, { unit:"cm²", w:"sm" }, [[t, "That is one corner. There are four."], [4 * a * b, `Each corner is half of a ${a} by ${b} rectangle.`], [a * b, `Two corners make a ${a} by ${b} rectangle. How many corners are there?`]])),
    rowF("The tilted square", Fn(A, { unit:"cm²", w:"sm" }, [[n * n - t, "Take all four corners away."]]))]);
}
/* ---------- from the area back to the side ---------- */
function saSide(level){
  if(level === "sweet"){ const s = rnd(4, 10), A = s * s; return NUMQ(hbQ({ tab:2, k:"sq", A }, { cat:"sa-side", key:"sd" + A, q:`A square has an area of ${A_(A)}. How long is each side?`, start:"how", stop:"how", land:"rt", only:["how", "rt"], pic:sqrP(s, `${A} cm²`, "?"), calc:false, why:() => `Which number times itself makes ${A}? ${xx(s)}, so each side is <b>${Lc(s)}</b>.` }), [sideF(s, [[A / 2, `Half of ${A} is ${nP(A / 2)}, but ${nP(A / 2)} × ${nP(A / 2)} is much more than ${A}.`], [A / 4, `A quarter works for the distance all the way round. For an area, ask: which number times itself makes ${A}?`], [A, `${A} is the area. The side is a length.`]])], "@0@"); }
  if(level === "mild"){ const s = pick([4, 5, 6, 7, 8, 9, 11, 12]), A = s * s, k = pick([0, 1]); return NUMQ(hbQ({ tab:2, k:"sq", A }, { cat:"sa-root", key:"rt" + A, q:k ? `What is ${NW(RAD(A))}?` : `The side of a square is ${NW(`${RAD(A)} cm`)} long. How long is that?`, start:"how", stop:"how", land:"rt", only:["how", "rt"], pic:sqrP(s, "?", rT(A) === String(s) ? `√${A} cm` : "?"), calc:false, why:() => `${RAD(A)} asks: how long is the side of a square with an area of ${A_(A)}? ${xx(s)}, so ${NW(`${RAD(A)} = <b>${s}</b>`)}.` }), [Fn(s, k ? {} : { unit:"cm" }, [[A / 2, "The root sign doesn’t mean halve. It asks for the side of a square with that area."], [A * A, "That squares it. The root sign goes the other way, from the area back to the side."]])], "@0@"); }
  if(level === "medium"){ const A = pick([20, 30, 40, 55, 60, 70, 75, 90, 110, 130, 150]); return rootQ(hbQ({ tab:2, k:"dp", A, l:"med" }, { cat:"sa-exact", key:"dp" + A, q:`A square has an area of ${A_(A)}. How long is its side, exactly, and to 1 decimal place?`, start:"est", stop:"est", help:["est"], land:"key", only:["est", "ex", "key"], pic:sqrP(Math.sqrt(A), `${A} cm²`, "?"), calc:true, why:() => `The side is exactly ${rC(A)}: that is what the root sign means. As a decimal it is about <b>${Lc(rd(Math.sqrt(A), 1))}</b>, between ${flr(A)} and ${flr(A) + 1}.` }), A, [[rd(Math.sqrt(A), 1), "Under the root sign goes the area."], [A / 2, "Don’t halve it. Under the root sign goes the area."]], { dp:1, sl:[[A / 2, "That is half of the area. Which number times itself is close to it?"], [A / 4, "That is a quarter of the area. Which number times itself is close to it?"]] }); }
  const [A, s] = pick([[0.25, .5], [0.49, .7], [0.81, .9], [2.25, 1.5], [6.25, 2.5], [0.09, .3], [1.44, 1.2], [12.25, 3.5], [0.04, .2], [1.21, 1.1]]);
  return NUMQ({ cat:"sa-side", key:"dc" + A, q:`A square has an area of ${A_(A)}. How long is its side?`, pic:"", calc:false, why:() => `${nP(s)} × ${nP(s)} = ${nP(A)}, so the side is <b>${Lc(s)}</b>.${A < 1 ? " Its side is longer than 1 cm would suggest: when a number is less than 1, its square root is bigger than it." : ""}`.replace(" Its side is longer than 1 cm would suggest: when a number is less than 1, its square root is bigger than it.", " When a number is between 0 and 1, its square root is bigger than it is.") }, [sideF(s, [[A / 2, "Don’t halve it. Which number times itself makes it?"], [r6(s / 10), `Check it: ${nP(s / 10)} × ${nP(s / 10)} = ${vs(r6(s * s / 100), 6)}.`], [r6(s * 10), `Check it: ${nP(s * 10)} × ${nP(s * 10)} = ${nP(s * s * 100)}.`]])], "@0@");
}
/* one square with its area inside and its side underneath */
function sqrP(s, a, l, o){ o = o || {}; const u = 128, w = u + 120; return svgQ(w, u + 44, `<rect x="60" y="8" width="${u}" height="${u}" fill="#ede9fe" stroke="#6d28d9" stroke-width="3"/>` + (a ? PY.tx(60 + u / 2, 8 + u / 2, a, 23, a === "?" ? "#db2777" : "#4c1d95", { w:800 }) : "") + (l ? PY.tx(60 + u / 2, u + 28, l, 21, /\?/.test(l) ? "#db2777" : "#0f172a") : ""), "sqrP", `A square${a && a !== "?" ? ` with an area of ${a}` : ""}`); }
/* ---------- between two whole numbers ---------- */
const btN = level => pick(level === "mild" ? [5, 7, 8, 10, 12, 14, 18, 20, 22, 27, 30, 33, 40, 45, 50, 55, 60] : [68, 75, 90, 95, 105, 118, 130, 150, 160, 175, 200]);
function saBet(level){
  const A = btN(level), lo = flr(A), hi = lo + 1;
  return NUMQ(hbQ({ tab:2, k:"dp", A, l:"med" }, { cat:"sa-bet", key:"bt" + A, q:`A square has an area of ${A_(A)}. Between which two whole numbers is its side?`, start:"est", stop:"est", land:"est", only:["est", "ex"], pic:sqrP(1, `${A} cm²`, "?"), calc:false,
    why:() => `${xx(lo)} is too small, and ${xx(hi)} is too big. ${A} is between them, so the side, ${rC(A)}, is between <b>${lo} cm and ${hi} cm</b>.` }), [Fn(lo, { al:"The smaller whole number", unit:"cm", w:"sm" }, [[lo * lo, "Those are the areas. What are the sides of those two squares?"], [lo - 1, `Try ${lo}: ${xx(lo)}. That still isn’t too big.`]]), Fn(hi, { al:"The bigger whole number", unit:"cm", w:"sm" }, [[hi * hi, "Those are the areas. What are the sides of those two squares?"], [hi + 1, `Try ${hi}: ${xx(hi)}. That is already too big.`]])], `@0@ <span class="uw">and</span> @1@`);
}
/* ---------- where does the root go? ---------- */
function saLine(level){
  const N = level === "mild" ? shuffle([[5, 3, 7], [10, 8, 12], [17, 20, 24], [27, 30, 33]])[0] : null, pickR = (lo, n) => { const o = []; for(let i = 0; i < 400 && o.length < n; i++){ const v = rnd(lo * lo + 1, (lo + 4) * (lo + 4) - 1); if(!isRt(v) && o.every(w => Math.abs(Math.sqrt(w) - Math.sqrt(v)) > .55)) o.push(v); } return o; }, lo = level === "mild" ? rnd(1, 4) : rnd(3, 8), L = pickR(lo, level === "mild" ? 2 : 3); void N; if(L.length < 2) return null;
  return BDQ({ cat:"sa-line", key:"ln", q:`Put each length where it goes on the number line. Close is good enough.`, why:() => L.slice().sort((a, b) => a - b).map(v => { const f = flr(v), m = (f + .5) * (f + .5); return `<span class="whyN">${NW(`${RAD(v)} is between ${f} and ${f + 1}`)}: ${v} is ${v < m ? "less" : "more"} than ${nP(f + .5)} × ${nP(f + .5)} = ${nP(m)}, so it is ${v < m ? "before" : "past"} halfway.</span>`; }).join("") },
    { mode:"line", a:lo, b:lo + 4, small:.5, big:[0, 1, 2, 3, 4].map(i => lo + i), X:L.map(rCard), tol:.2, whyX:(i, v) => { const A = L[i]; return `Your ${RAD(A)} is at about ${d1(v)}, and ${d1(v)} × ${d1(v)} is about ${Math.round(v * v)}. That is ${v * v > A ? "too big" : "too small"}.`; } });
}
/* ---------- in order ---------- */
function saOrd(level){
  const mk = level === "mild" ? () => { const a = rnd(2, 6); return [nCard(a), rCard(pick([1, 2, 3]) + a * a), nCard(a + 1), rCard((a + 1) * (a + 1) + rnd(1, 3))]; } : level === "medium" ? () => { const a = rnd(3, 8); return [rCard(a * a + rnd(1, 2)), nCard(r6(a + .5)), rCard((a + 1) * (a + 1) - 1), nCard(a + 1)]; } : () => { const a = rnd(3, 9); return [nCard(r6(a + .1)), rCard(a * a + 2 * a - 1), nCard(r6(a + .5)), rCard(a * a + rnd(1, 2) + 1), nCard(a + 1)]; };
  let L = null; for(let i = 0; i < 200 && !L; i++){ const Z = mk(), V = Z.map(z => z.q.v); if(V.every((v, j) => V.every((w, k) => k <= j || Math.abs(v - w) > .06))) L = Z; } if(!L) return null; L = shuffle(L);
  return BDQ({ cat:"sa-line", key:"or", q:"Put these lengths in order, the shortest first. (They are all in centimetres.)", why:() => `Compare the squares on them: ${L.slice().sort((a, b) => a.q.v - b.q.v).map(z => NW(`${z.k === "r" ? RAD(z.t) : nP(z.q.v)} &rarr; ${nP(z.k === "r" ? z.A : sq2(z.q.v))} cm²`)).join(", ")}. The longer the side, the bigger the square.` }, { mode:"ord", L, ends:["shortest", "longest"], whyO:(x, y) => { const f = z => z.k === "r" ? RAD(z.t) : nP(z.q.v), g = z => nP(z.k === "r" ? z.A : sq2(z.q.v)); return `${f(x)} isn’t shorter than ${f(y)}: the square on ${f(x)} is ${g(x)} cm², and the square on ${f(y)} is ${g(y)} cm².`; } });
}
/* ---------- make one ---------- */
function saMake(level){
  const T = pick({ sweet:[2, 4, 8, 9], mild:[5, 10, 8, 13], medium:[13, 17, 20, 18], spicy:[25, 26, 29, 25] }[level]), up = isRt(T), tilt = level === "spicy" && up, W = tilt ? waysOf(T)[0] : up ? [Math.sqrt(T), 0] : waysOf(T)[0], n = W[0] + W[1], [nx, ny] = level === "sweet" ? [6, 5] : n > 6 ? [8, 7] : [7, 6];
  return dotsQ({ cat:"sa-make", key:"mk" + T, q:`Make a square with an area of ${A_(T)}${tilt ? ", but not an upright one" : ""}. The dots are 1 cm apart.`, pic:"", why:() => up && !tilt ? `${xx(Math.sqrt(T))}, so the sides are ${Lc(Math.sqrt(T))}.` : `Go ${W[0]} across and ${W[1]} up for the first side. Then ${W[0]} × ${W[0]} + ${W[1]} × ${W[1]} = <b>${A_(T)}</b>.` }, T, nx, ny, W, { cells:level === "sweet", tilt, u:nx > 7 ? 42 : 46 });
}
/* ---------- twice as long ---------- */
function saDbl(level){
  if(level === "sweet"){ const s = rnd(2, 5); return NUMQ(hbQ({ tab:1, k:"dbl", s, m:2 }, { cat:"sa-dbl", key:"db" + s, q:`The big square’s sides are twice as long as the small one’s. How many of the small squares would cover it?`, start:"tms", stop:"tms", land:"tms", only:["tms", "ar"], pic:dblP(s, 2), calc:false, why:() => `Two go across and two go up: <b>4</b>. The side is 2 times as long, and the area is 4 times as big: ${A_(s * s)} and ${A_(4 * s * s)}.` }), [Fn(4, { al:"How many small squares" }, [[2, "Two would only cover half of it. It is twice as long, and twice as high."]])], "@0@"); }
  if(level === "mild"){ const s = rnd(2, 5), m = pick([2, 3]); return NUMQ(hbQ({ tab:1, k:"dbl", s, m }, { cat:"sa-dbl", key:"dm" + s + m, q:`A square has an area of ${A_(s * s)}. Another square has sides ${m === 2 ? "twice" : "3 times"} as long. How big is it?`, start:"tms", stop:"tms", land:"ar", only:["tms", "ar"], pic:dblP(s, m), calc:false, why:() => `${m} small squares go across and ${m} go up, so ${m * m} of them cover it. ${m * m} × ${s * s} = <b>${A_(m * m * s * s)}</b>.` }), [areaF(m * m * s * s, [[m * s * s, `That is only ${m} times as big. It is ${m} times as long, <b>and</b> ${m} times as high.`], [m * s, "That is its side. How big is the square?"]])], "@0@"); }
  if(level === "medium"){ const s = rnd(2, 6), m = pick([2, 3]); return NUMQ(hbQ({ tab:2, k:"tms", s, m, l:"spicy" }, { cat:"sa-dbl", key:"da" + s + m, q:`One square is ${m * m} times as big as another. The small one has sides of ${Lc(s)}. How long are the sides of the big one?`, start:"tms", stop:"tms", land:"sd", only:["tms", "sd"], pic:"", calc:false, why:() => `${m * m} small squares fit in ${m} rows of ${m}. So the big side is ${m} times as long: ${m} × ${s} = <b>${Lc(m * s)}</b>.` }), [sideF(m * s, [[m * m * s, `A side ${m * m} times as long would make a square ${m * m * m * m} times as big.`], [m * m * s * s, "That is its area. How long is a side?"]])], "@0@"); }
  const s = rnd(2, 6), k = pick([2, 3, 5]); return rootQ(hbQ({ tab:2, k:"two", s:k === 2 ? s : 4, l:"spicy" }, { cat:"sa-dbl", key:"dr" + s + k, q:`A square has sides of ${Lc(s)}. Another square is ${k === 2 ? "twice" : `${k} times`} as big. How long are its sides, exactly?`, mq:k === 2 ? { tab:2, k:"two", s, l:"spicy" } : null, start:"tot", stop:"tot", land:"sd", only:["tot", "cut", "sd"], pic:"", calc:false, why:() => `The first square is ${A_(s * s)}. ${k} × ${s * s} = ${A_(k * s * s)}, so the side is <b>${rC(k * s * s)}</b>. That is less than ${k} times as long.` }), k * s * s, [[k * s, `That would be a side ${k} times as long, and a square ${k * k} times as big. Which <b>area</b> is ${k} times ${s * s}?`], [k * k * s * s, `That square is ${k * k} times as big.`], [s * s, "That is the first square."]]);
}
const dblP = (s, m) => { const u = m * s > 12 ? 11 : m * s > 8 ? 15 : 19, a = s * u, b = a * m, W = a + b + 60; let h = ""; const R = (x, y, n, c, f) => { h += `<rect x="${x}" y="${y}" width="${n * u}" height="${n * u}" fill="${f}" stroke="${c}" stroke-width="2.600"/>`; for(let i = 1; i < n; i++) h += `<path d="M${x + i * u} ${y}v${n * u}M${x} ${y + i * u}h${n * u}" stroke="${c}" stroke-width=".8" opacity=".45"/>`; }; R(10, 10, s * m, "#6d28d9", "#ede9fe"); R(b + 44, 10 + b - a, s, "#c2410c", "#ffedd5"); return svgQ(W, b + 44, h + PY.tx(10 + b / 2, b + 28, `${s * m} cm`, 19, "#0f172a") + PY.tx(b + 44 + a / 2, b + 28, `${s} cm`, 19, "#0f172a"), "dblP", `A square with sides of ${s * m} cm, and one with sides of ${s} cm`); };
/* ---------- across, up, and the area ---------- */
function saPat(level){
  if(level !== "spicy"){ const [a, b] = pick([[3, 2], [4, 1], [4, 3], [5, 2], [5, 1], [6, 1], [5, 3]]), A = a * a + b * b; return NUMQ(hbQ({ tab:4, k:"pat", a, b, l:"med" }, { cat:"sa-pat", key:"pt" + A, q:`A line on dot paper goes ${a} cm across and ${b} cm up. A square is drawn on it. How big is the square?`, start:"use", stop:"use", land:"use", only:["use", "ck", "sd"], stepT:{ use:["Across, up and area", "Square each one first."] }, pic:PY.dots({ nx:a + 2, ny:b + 1, u:38, seg:[[1, 0], [1 + a, b]] }), calc:false, why:() => `Square the two lengths, and join them: ${a * a} + ${b * b} = <b>${A_(A)}</b>. The upright square round it, without its four corners, gives the same: ${(a + b) * (a + b)} ${MINUS} ${2 * a * b} = ${A}.` }), [areaF(A, [[(a + b) * (a + b), `That is ${a + b} × ${a + b}, the upright square round it. Take its four corners away.`], [a * b, `That is a ${a} by ${b} rectangle.`], [2 * (a + b), "Square means times itself, not times 2."]])], "@0@"); }
  const T = pick([13, 17, 20, 26, 29, 34, 37, 41, 45, 53]), w = waysOf(T).filter(z => z[0] !== z[1])[0];
  return MAKEQ({ cat:"sa-pat", key:"pb" + T, q:`A tilted square on dot paper has an area of ${A_(T)}. How far across and how far up does its side go?`, pic:"", why:() => `Look for two square numbers that make ${T}: ${w[0] * w[0]} + ${w[1] * w[1]} = ${T}. So it goes <b>${w[0]} cm one way and ${w[1]} cm the other</b>.` }, [Fn(w[0], { al:"How far across", w:"sm", unit:"cm" }), Fn(w[1], { al:"How far up", w:"sm", unit:"cm" })], `@0@ <span class="uw">across, and</span> @1@ <span class="uw">up</span>`, ([p, q]) => { const [x, y] = [p.x, q.x]; if(x < 0 || y < 0 || !isInt(x) || !isInt(y)) return "The dots are 1 cm apart, so both have to be whole numbers."; if(x * x + y * y === T) return true; if(x + y === T) return `The two <b>squares</b> make ${T}, not the two lengths.`; return `${x} × ${x} + ${y} × ${y} = ${x * x + y * y}, not ${T}.`; });
}
/* ---------- which ones can be made, and what is true ---------- */
function saCan(level){
  const Y = shuffle([2, 5, 8, 10, 13, 17, 18, 20, 26, 29]).slice(0, 2), N = shuffle([3, 6, 7, 11, 12, 14, 15, 19, 21, 22]).slice(0, 2), L = shuffle(Y.map(v => [v, 1]).concat(N.map(v => [v, 0])));
  return SORTQ({ cat:"sa-pat", key:"cn", keep:true, q:`Can you make a square with this area on dot paper, with a dot at each corner? The dots are 1 cm apart, and the square may be tilted.`, nudge:"Look for two square numbers that make it. (0 is a square number too.)", why:() => whyN(L.map(([v, y]) => y ? `${v} = ${waysOf(v)[0].map(k => k * k).join(" + ")}, so go ${waysOf(v)[0].join(" across and ")} up.` : `No two square numbers make ${v}.`)) }, L.map(([v, y]) => [A_(v), y ? "y" : "n"]), [["y", "Yes"], ["n", "No"]]);
}
function saWhole(level){
  const P = shuffle([16, 25, 36, 49, 64, 81, 100, 121, 144]).slice(0, 2), N = shuffle([10, 12, 18, 20, 24, 32, 40, 50, 60, 72, 90, 99]).slice(0, 2), L = shuffle(P.map(v => [v, 1]).concat(N.map(v => [v, 0])));
  return SORTQ({ cat:"sa-root", key:"wh", keep:true, q:"Each of these is the area of a square. Is its side a whole number of centimetres?", nudge:"Ask of each one: is there a whole number that makes it when it is multiplied by itself?", why:() => whyN(L.map(([v, y]) => y ? `${xx(Math.sqrt(v))}.` : `${flr(v)} × ${flr(v)} = ${flr(v) ** 2} is too small, and ${flr(v) + 1} × ${flr(v) + 1} = ${(flr(v) + 1) ** 2} is too big.`)) }, L.map(([v, y]) => [A_(v), y ? "y" : "n"]), [["y", "Yes"], ["n", "No"]]);
}
const saTrue = level => asnQ({ cat:"sa-root", key:"as", q:"Is it always true, sometimes true, or never true?" }, level === "medium" ? [
  ["A longer side makes a bigger square.", "a", "Always: more fits along, and more fits up."], ["The side of a square is a whole number of centimetres.", "s", `Sometimes. A square of ${A_(9)} has a side of 3 cm, but a square of ${A_(10)} doesn’t have a whole side.`], ["A square with sides twice as long is twice as big.", "n", "Never: it is 4 times as big."],
  ["The square root of a number tells you the side of a square with that area.", "a", "Always. That is what the root sign asks for."], ["Half of the area gives the side.", "s", "Only for 4 cm²: half of 4 is 2, and 2 × 2 = 4. It doesn’t work for any other square."], ["A square number is the area of a square with a whole side.", "a", "Always: that is why it is called a square number."]] : [
  ["The square root of a number is smaller than the number.", "s", `Sometimes. ${RAD(9)} = 3, but ${RAD("0.25")} = 0.5, which is bigger than 0.25.`], [`${RAD("a")} + ${RAD("b")} is the same as ${RAD("a + b")}. (Neither of them is 0.)`, "n", `Never. ${RAD(9)} + ${RAD(16)} = 7, but ${RAD(25)} = 5.`], ["If one square is 9 times as big as another, its side is 3 times as long.", "a", "Always: 3 across and 3 up make 9."],
  ["A tilted square on dot paper has a side that is a whole number.", "s", `Sometimes: 3 across and 4 up has an area of ${A_(25)}, so its side is 5 cm. Most of them don’t.`], ["Two squares of the same size can be cut up to make one square twice as big.", "a", "Always: cut each one from corner to corner, and put the four pieces together."], ["A square with a side of 0.5 cm has an area bigger than 0.5 cm².", "n", "Never: 0.5 × 0.5 = 0.25."]]);
/* ---------- the next square ---------- */
function saNext(level){
  const n = level === "mild" ? rnd(5, 12) : pick([15, 20, 25, 30, 40, 50]), A = n * n; return NUMQ(hbQ({ tab:1, k:"next", n, l:"mild" }, { cat:"sa-next", key:"nx" + n, q:`A square made of small tiles is ${n} by ${n}. How many <b>more</b> tiles make it ${n + 1} by ${n + 1}?`, start:"add", stop:"add", help:["add"], land:"tot", only:["add", "tot"], stepT:{ add:["One more on each side", "A strip on the top, a strip on the side, and the corner."] }, pic:"", calc:false,
    why:() => `A strip of ${n} on the top, a strip of ${n} on the side, and 1 in the corner: ${n} + ${n} + 1 = <b>${2 * n + 1}</b>. (${n} × ${n} = ${A}, and ${n + 1} × ${n + 1} = ${A + 2 * n + 1}.)` }), [Fn(2 * n + 1, { al:"How many more" }, [[2 * n, "That is the two strips. What goes in the corner?"], [2 * n + 2, "The corner was counted twice."], [(n + 1) * (n + 1), "That is how many there are altogether. How many more is that?"], [4, "It grows by one on each side, so whole strips are added."]])], "@0@");
}
/* ---------- two squares, one square ---------- */
function saTwo(level){
  const s = pick(level === "sweet" ? [2, 3, 4, 5] : [3, 4, 5, 6]), A = s * s; return NUMQ(hbQ({ tab:2, k:"two", s, l:"spicy" }, { cat:"sa-dbl", key:"tw" + s, q:`Two paper squares are ${A_(A)} each. They are cut up, and all of the pieces make one big square. How big is it?`, start:"tot", stop:"cut", help:["cut"], land:"sd", only:["tot", "cut", "sd"], stepT:{ cut:["Where would you cut?", "Each one from corner to corner."] }, pic:"", calc:false, why:() => `Nothing is added and nothing is lost: ${A} + ${A} = <b>${A_(2 * A)}</b>.` }), [areaF(2 * A, [[4 * A, "That needs four of the small squares. There are only two."], [A, "That is only one of them."]])], "@0@");
}
/* ---------- somebody made a mistake ---------- */
const SAM = {
  twice:() => { const s = pick([5, 6, 7, 8, 9]); return { q:`A square with sides of ${s} cm has an area of ${2 * s} cm².`, L:[[`${s} was doubled. The area is ${s} × ${s}.`], [`The unit should be cm, not cm².`, "An area is measured in square centimetres, so the unit is right."], [`The sides should be added: ${4 * s} cm².`, "All four sides added is the distance round it, not the area."]], w:`${s} rows of ${s} small squares: ${xx(s)}, so the area is <b>${A_(s * s)}</b>.` }; },
  half:() => { const s = pick([6, 8, 10, 12]), A = s * s; return { q:`A square has an area of ${A} cm², so its side is ${A / 2} cm.`, L:[["The area was halved. Which number times itself makes it?"], ["It should have been divided by 4.", "That works for the distance round it, not for the area."], ["It should have been doubled.", "That makes it even bigger."]], w:`${A / 2} × ${A / 2} is far more than ${A}. ${xx(s)}, so the side is <b>${Lc(s)}</b>.` }; },
  slant:() => { const [a, b] = pick([[2, 1], [3, 1], [3, 2]]); return { q:`The slanted side goes past ${a} dots, so it is ${a} cm long, and the area is ${a * a} cm².`, pic:dotP(a, b, {}), L:[["From dot to dot on a slant is more than 1 cm."], ["The dots at the corners weren’t counted.", "It isn’t about how many dots. The spaces on a slant are longer than 1 cm."], ["A tilted square doesn’t have an area.", "Every square covers some paper, tilted or not."]], w:`It goes ${a} across and ${b} up, and that is longer than ${a} cm. The area is ${a * a} + ${b * b} = <b>${A_(a * a + b * b)}</b>.` }; },
  unit:() => { const s = pick([4, 5, 7, 9]), A = s * s; return { q:`The area is ${A} cm², so the side is ${NW(`${RAD(A)} = ${s} cm²`)}.`, L:[["The side is a length, so it is in cm."], [`${RAD(A)} isn’t ${s}.`, `${xx(s)}, so the number is right.`], ["The area should be in cm.", "An area is in square centimetres, so that part is right."]], w:`An area is in cm², and a side is in cm. The side is <b>${Lc(s)}</b>.` }; },
  round:() => { const A = pick([20, 30, 40, 50]), v = rd(Math.sqrt(A), 1); return { q:`The side of a square of ${A} cm² is exactly ${v} cm.`, L:[["It was rounded. Only the root sign gives it exactly."], [`It should be ${nP(A / 2)} cm.`, "That is half of the area."], ["A square of that size doesn’t have a side.", "Every square has a side, even when it isn’t a whole number."]], w:`${v} × ${v} = ${nP(sq2(v))}, not ${A}. Exactly, the side is <b>${rC(A)}</b>.` }; },
  corner:() => { const [a, b] = pick([[3, 1], [3, 2], [4, 1]]), n = a + b; return { q:`The upright square is ${n * n} cm², and each corner is ${a} × ${b} = ${a * b} cm². So the tilted square is ${n * n} ${MINUS} ${4 * a * b} = ${n * n - 4 * a * b} cm².`, pic:dotP(a, b, { box:[Math.floor((Math.max(6, n + 2) - n) / 2), 0, n], cor:1 }), L:[["Each corner is half of a rectangle."], ["There are only two corners to take away.", "There is one at each corner of the upright square: four."], [`The upright square is ${4 * n} cm².`, `Its sides are ${n} cm, and ${n} × ${n} = ${n * n}.`]], w:`A corner is half of a ${a} by ${b} rectangle: ${A_(a * b / 2)}. ${n * n} ${MINUS} 4 × ${nP(a * b / 2)} = <b>${A_(a * a + b * b)}</b>.` }; },
  add:() => { const [x, y] = pick([[9, 16], [36, 64], [25, 144]]); return { q:`${NW(`${RAD(x)} + ${RAD(y)} = ${RAD(x + y)}`)}, because ${x} + ${y} = ${x + y}.`, L:[["Adding two sides isn’t the same as adding two areas."], [`${x} + ${y} isn’t ${x + y}.`, "The sum is right."], ["Roots can’t be added.", `They can: ${RAD(x)} is ${rt_(x)}, and ${RAD(y)} is ${rt_(y)}.`]], w:`${RAD(x)} + ${RAD(y)} = ${rt_(x)} + ${rt_(y)} = ${rt_(x) + rt_(y)}, but ${RAD(x + y)} = ${rt_(x + y)}.` }; },
  small:() => { const [A, s] = pick([[.25, .5], [.49, .7], [.81, .9], [.36, .6]]); return { q:`${NW(`${RAD(A)}`)} can’t be ${s}, because a square root is always smaller than the number.`, L:[["Between 0 and 1, the square root is bigger."], [`${s} × ${s} isn’t ${A}.`, `${s} × ${s} = ${A}, so it is.`], ["Decimals don’t have square roots.", "They do: a square can have an area of less than 1 cm²."]], w:`${s} × ${s} = ${A}, so ${NW(`${RAD(A)} = <b>${s}</b>`)}. Part of a part is smaller, so the area is less than the side.` }; }
};
const saMis = misQ("sa-mis", SAM, { sweet:["twice", "half"], mild:["half", "slant", "unit"], medium:["round", "corner", "unit"], spicy:["add", "small", "corner", "round"] });
/* which of these is closest? */
function saClose(level){
  const A = pick([20, 30, 45, 55, 70, 77, 85, 95]), v = Math.sqrt(A), a = Math.floor(v * 10) / 10, b = r6(a + .1), ok = A - a * a < b * b - A ? a : b, o = ok === a ? b : a; if(Math.abs((A - a * a) - (b * b - A)) < .15) return null;
  return CH({ cat:"sa-bet", key:"cl" + A, q:`${d1(a)} × ${d1(a)} = ${nP(sq2(a))}, and ${d1(b)} × ${d1(b)} = ${nP(sq2(b))}. What is ${NW(RAD(A))}, to 1 decimal place?`, row:true, pic:"", why:() => `${A} is closer to ${nP(sq2(ok))} than to ${nP(sq2(o))}, so ${RAD(A)} is about <b>${d1(ok)}</b>.` }, [[d1(ok)], [d1(o), `${nP(sq2(o))} is further from ${A}.`], [d1(r6(ok + (ok === a ? -.1 : .1))), "The two squares are on each side of the area, so it is one of those two."], [nP(A / 2), "That is half of it."]], 4);
}
const SA_PLAN = () => ({
  sweet:[saArea, saHalf, saSide, saMake, saDbl, saSide, saTwo, saWhole, saMake, saMis],
  mild:[saArea, saCut, saSide, saMake, saBet, saLine, saNext, saDbl, or2(saOrd, saWhole), saMis],
  medium:[saPat, saSide, saMake, saLine, saBet, saDbl, saTrue, saOrd, or2(saCut, saNext), saMis],
  spicy:[saMake, saSide, saPat, saCan, saDbl, saTrue, saClose, saOrd, saArea, saMis]
});
/* =====================================================================
   THE HYPOTENUSE AND THE THEOREM: put a square on each side of a right-
   angled triangle. The two smaller squares fill the biggest one exactly.
   Words and areas first; letters are a short way to write them.
   ===================================================================== */
const HYPW = "The hypotenuse is the side that faces the right angle. It has the biggest square.", spP = z => Object.assign({ a:z[0], b:z[1] }, z[2] || {}), SHP = { sweet:[[3, 4], [4, 3], [5, 3], [6, 3], [4, 4], [5, 4]], mild:[[3, 4], [6, 3], [5, 2], [4, 4], [4, 6], [2, 5]] };
const trS2 = (z, o) => triP(Object.assign({ al:[null, null, null], sl:[null, null, null] }, z, o));
/* ---------- which side? ---------- */
function thHyp(level){
  if(lowL(level)){
    const [a, b] = pick(SHP[level]), t = level === "sweet" ? { r:pick([0, 90, 180, 270]), fl:half() } : { r:pick([25, -30, 115, 150, 205, -65, 45]), fl:half() }, G = sidePk(Object.assign({ a, b }, t));
    return PKQ({ cat:"py-hyp", key:"hy" + t.r, q:"Tap the hypotenuse of this right-angled triangle.", pic2:trS2(Object.assign({ a, b, H:230 }, t)), why:() => HYPW }, { G, sol:[2], what:["side", "sides"], how:"Tap one side.", one:true, big:1.1, none:"Tap one of the sides first.", chk:on => on[0] === 2 ? true : "That side makes one arm of the right angle. Look straight across from the right angle." });
  }
  if(level === "medium"){
    const L = pick(VTX), [a, b] = pick([[4, 6], [6, 4], [3, 5], [5, 3], [4, 5]]), t = turn(), V = L[1] + L[0] + L[2], nm = (p, q) => [p, q].sort((x, y) => L.indexOf(x) - L.indexOf(y)).join("");
    return CH(ssQ(MQT({ tab:1, k:"nm", L, a, b, l:"med" }, t), { cat:"py-hyp", key:"nm", q:`Which side of triangle ${L} is the hypotenuse?`, row:true, start:"hy", stop:"hy", land:"sq", only:["hy", "sq"], askW:"Stuck? See the triangle again, turned the same way.", pic:triP(Object.assign({ a, b, L:V }, t)), why:() => `The right angle is at ${L[1]}. The side that faces it doesn’t touch ${L[1]}: <b>${nm(L[0], L[2])}</b>.` }), [[nm(L[0], L[2])], [nm(L[0], L[1]), `${nm(L[0], L[1])} touches ${L[1]}, so it is an arm of the right angle.`], [nm(L[1], L[2]), `${nm(L[1], L[2])} touches ${L[1]}, so it is an arm of the right angle.`], ["It has no hypotenuse", "Look for the right-angle mark."]], 4);
  }
  const L = pick(VTX), [X, Y, Z] = shuffle(L.split("")), nm = (p, q) => [p, q].sort().join(""), none = Math.random() < .3; let p = rnd(23, 66), q = 90 - p; if(none) do { p = rnd(35, 75); q = rnd(35, 75); } while(p + q === 90 || 180 - p - q < 25 || 180 - p - q === 90);
  const z = 180 - p - q, sd = [nm(X, Y), nm(Y, Z), nm(X, Z)], O = none ? [["It has no hypotenuse"]].concat(sd.map(t => [t, `Find the third angle first: 180 ${MINUS} ${p} ${MINUS} ${q} = ${z}.`])) : [[sd[0]], [sd[1], `The third angle, at ${Z}, is the right angle. Does ${sd[1]} face it?`], [sd[2], `The third angle, at ${Z}, is the right angle. Does ${sd[2]} face it?`], ["It has no hypotenuse", `Find the third angle: 180 ${MINUS} ${p} ${MINUS} ${q} = 90.`]];
  return CH({ cat:"py-hyp", key:"an", q:`In triangle ${L}, the angle at ${X} is ${p}° and the angle at ${Y} is ${q}°. Which side is the hypotenuse?`, row:true, pic:"", why:() => none ? `The angle at ${Z} is 180° ${MINUS} ${p}° ${MINUS} ${q}° = ${z}°. No angle is a right angle, so there is <b>no hypotenuse</b>.` : `The angle at ${Z} is 180° ${MINUS} ${p}° ${MINUS} ${q}° = 90°. The side that faces ${Z} is <b>${sd[0]}</b>.` }, O, 4);
}
/* ---------- which triangle hasn't got one? ---------- */
function thNone(level){
  const rt3 = shuffle([[4, 3], [5, 3], [3, 5], [4, 4], [6, 3]]).slice(0, 2), bad = level === "sweet" ? pick([[5, 5, 60], [4, 5, 118], [5, 4, 62]]) : pick([[5, 4, 76], [4, 5, 104], [5, 5, 78], [4, 6, 102]]), T = shuffle([0, 25, 115, 150, -30, 205]), pc = (a, b, g, i, ok) => ({ svg:triP({ a, b, g, r:T[i], fl:i === 1, W:200, H:150, nora:false, aria:g === 90 ? "A right-angled triangle" : "A triangle with no right angle" }), name:g === 90 ? "a right-angled triangle" : "a triangle with no right angle" });
  return CH({ cat:"py-hyp", key:"no", gph:true, q:"Which triangle has <b>no</b> hypotenuse?", why:() => "Only a right-angled triangle has a hypotenuse. This one has no right-angle mark, and no corner that fits the corner of a page." }, [[pc(bad[0], bad[1], bad[2], 0)], [pc(rt3[0][0], rt3[0][1], 90, 1), "That one has a right angle, so the side facing it is a hypotenuse."], [pc(rt3[1][0], rt3[1][1], 90, 2), "That one has a right angle, so the side facing it is a hypotenuse."]], 3);
}
/* ---------- the longest side ---------- */
function thLong(level){
  if(level === "sweet"){ const h = rnd(7, 12); return CH({ cat:"py-long", key:"lg", q:`The hypotenuse of a right-angled triangle is ${Lc(h)}. How long could another side be?`, row:true, pic:"", why:() => `The square on the hypotenuse is the biggest, so the hypotenuse is the longest side. Another side has to be <b>shorter than ${Lc(h)}</b>.` }, [[Lc(h - 2)], [Lc(h), "Then its square would be as big as the biggest one, with no room for the third."], [Lc(h + 2), "Then that side would have the biggest square."]], 3); }
  if(level === "medium"){ const t = pick(TRIADS.concat([[7, 24, 25], [20, 21, 29]])), s = shuffle(t); return CH({ cat:"py-long", key:"l3", q:`A right-angled triangle has sides of ${s[0]} cm, ${s[1]} cm and ${s[2]} cm. Which side faces the right angle?`, row:true, pic:"", why:() => `The side facing the right angle has the biggest square, so it is the longest: <b>${Lc(t[2])}</b>.` }, [[Lc(t[2])], [Lc(t[1]), "Another side is longer than that one."], [Lc(t[0]), "That is the shortest side."], ["You can’t tell without a picture", "The hypotenuse is always the longest side."]], 4); }
  const k = pick([8, 10, 12, 15]); return CH({ cat:"py-long", key:"lx", q:`The hypotenuse is ${it_("x")} cm long, and another side is ${k} cm. What must be true?`, row:true, pic:"", why:() => `The square on the hypotenuse is the ${k} cm square with another square joined on. So it is bigger, and ${NW(`${it_("x")} &gt; ${k}`)}.` }, [[NW(`${it_("x")} &gt; ${k}`)], [NW(`${it_("x")} &lt; ${k}`), "The hypotenuse is the longest side."], [NW(`${it_("x")} = ${k}`), "Then there would be no room for the third square."], ["It could be more or less", "The hypotenuse is always the longest side."]], 4);
}
/* ---------- the third area ---------- */
const JN = { sweet:[[3, 4], [2, 4], [2, 3], [3, 5], [4, 5], [3, 6]], mild:[[4, 6], [5, 6], [3, 7], [6, 8], [2, 7]], medium:[[1.5, 2], [2.5, 4], [1.5, 3], [4, 7]], spicy:[[1.5, 2.5], [3.5, 4]] };
function thJoin(level){
  let [a, b] = pick(JN[level]); if(half()) [a, b] = [b, a]; const A = [sq2(a), sq2(b)], S = r6(A[0] + A[1]), t = level === "sweet" ? { r:0, fl:false } : turn();
  return NUMQ(ssQ(MQT({ tab:2, k:"per", a, b, l:level }, t), { cat:"py-sq", key:"jn" + S, q:`The two smaller squares are ${A_(A[0])} and ${A_(A[1])}. How big is the square on the hypotenuse?`, start:"ar", stop:"ar", land:"ar", only:["ar", "st"], stepT:{ ar:["Fill the biggest square", "The pieces of the two smaller squares fill it exactly."] }, pic:areasP(A, 2, t), calc:false,
    why:() => `The two smaller squares fill the biggest one: ${nP(A[0])} + ${nP(A[1])} = <b>${A_(S)}</b>.` }), [areaF(S, [[r6(Math.abs(A[0] - A[1])), "You took one from the other. The biggest square is made of both of them."], [r6(a + b), "That adds the sides. Join the areas."], [r6(rt_(S)), "That is the length of its side. How big is the square?"]])], "@0@");
}
function thTake(level){
  let [a, b] = pick({ sweet:[[3, 4], [4, 3], [6, 8], [3, 5], [5, 4]], mild:[[4, 6], [5, 12], [6, 5], [7, 3], [8, 6]], medium:[[1.5, 2], [2.5, 4], [4, 7], [3, 1.5]], spicy:[[1.5, 2.5]] }[level]); const A = [sq2(a), sq2(b)], S = r6(A[0] + A[1]), t = level === "sweet" ? { r:0, fl:false } : turn();
  return NUMQ(ssQ(MQT({ tab:2, k:"bk", a, b, n:1, l:"med" }, t), { cat:"py-sq", key:"tk" + S, q:`The square on the hypotenuse is ${A_(S)}, and one of the smaller squares is ${A_(A[0])}. How big is the other one?`, start:"sz", stop:"sz", help:["sz"], land:"ar", only:["sz", "ar", "ck"], stepT:{ sz:["Look at the biggest square", "The two smaller squares fill it. One of them is known."] }, pic:areasP(A, 1, t), calc:false,
    why:() => `The two smaller squares fill the biggest one. Take the known one away: ${nP(S)} ${MINUS} ${nP(A[0])} = <b>${A_(A[1])}</b>.` }), [areaF(A[1], [[r6(S + A[0]), "You joined them. The missing square is only a part of the biggest one, so take away."], [r6(rt_(A[1])), "That is the length of its side. How big is the square?"]])], "@0@");
}
/* ---------- from the sides: type the areas in the squares ---------- */
function thSqs(level){
  const T = { sweet:[[3, 4], [2, 3], [4, 5], [3, 5]], mild:[[4, 5], [5, 6], [5, 8], [4, 6]], medium:[[5, 8], [6, 7], [6, 9], [7, 5]] }[level] || [[5, 8]]; let [a, b] = pick(T); if(half()) [a, b] = [b, a]; const A = [a * a, b * b], S = A[0] + A[1], take = level === "medium" && half(), c = take ? pick([[10, 6], [15, 9], [9, 6], [7, 5], [9, 5], [8, 5]]) : null, t = level === "sweet" ? { r:0, fl:false } : { r:pick([0, 25, 90, -30, 180]), fl:half() }, dbl = v => [2 * v, `${v} × ${v}, not ${v} × 2. How many small squares fill it?`];
  if(take){ const [h, k] = c, M = h * h - k * k; return onSqQ({ cat:"py-sq", key:"sk" + h, q:`One side is ${Lc(k)}, and the hypotenuse is ${Lc(h)}. How big is each square?`, why:() => `${xx(k)} and ${xx(h)}. Take the smaller one from the biggest: ${h * h} ${MINUS} ${k * k} = <b>${A_(M)}</b>.` }, Object.assign({ a:k, b:Math.sqrt(M), sl:[`${k} cm`, null, `${h} cm`], al:["", "", ""] }, t), [areaF(k * k, [dbl(k)]), areaF(M, [[h * h + k * k, "The missing square is a part of the biggest one. Take away."], [(h - k) * (h - k), "Square each side first, and then take away."]]), areaF(h * h, [dbl(h)])]); }
  return onSqQ({ cat:"py-sq", key:"sj" + S, q:`The two shorter sides are ${Lc(a)} and ${Lc(b)}. How big is each square?`, why:() => `${xx(a)} and ${xx(b)}. Together they fill the biggest: ${A[0]} + ${A[1]} = <b>${A_(S)}</b>.` }, Object.assign({ a, b, sl:[`${a} cm`, `${b} cm`, null], al:["", "", ""] }, t), [areaF(A[0], [dbl(a)]), areaF(A[1], [dbl(b)]), areaF(S, [[(a + b) * (a + b), `That is ${a + b} × ${a + b}. Join the two areas, not the two sides.`], [a + b, "That adds the sides. Join the two areas."], [Math.abs(A[0] - A[1]), "The biggest square is made of both of the others."]])]);
}
/* ---------- the pieces, moved by hand ---------- */
function thPuz(level){
  const [a, b] = pick(level === "sweet" ? [[3, 4], [2, 4], [2, 3], [3, 5]] : [[4, 3], [2, 5], [3, 6], [4, 6], [5, 3]]), A = a * a, B = b * b, q = `The ${b >= a ? "orange" : "blue"} square is cut into four, and the ${b >= a ? "blue" : "orange"} one stays whole. Slide the pieces to fill the purple square. They don’t turn.`, L = { a:`${A} cm²`, b:`${B} cm²`, c:"", cU:true };
  if(level === "sweet") return withPuz(NUMQ({ cat:"py-puz", key:"pz", q:`The pieces of the ${A_(A)} square and the ${A_(B)} square fill the purple one. How big is the purple square?`, why:() => `Nothing was added and nothing was left over: ${A} + ${B} = <b>${A_(A + B)}</b>.` }, [areaF(A + B, [[a + b, "That adds the sides. How much paper filled the square?"], [Math.abs(A - B), "Both squares went into it, so join them."]])], "@0@"), a, b, q, L);
  return withPuz(CH({ cat:"py-puz", key:"pz", q:"The pieces fill the purple square, with no gaps and nothing left over. What does that show?", why:() => `The two smaller squares are made of exactly the same amount of paper as the biggest one: ${A} + ${B} = ${A + B}.` }, [["The two smaller squares together are as big as the biggest one"], ["The two shorter sides together are as long as the hypotenuse", `${a} + ${b} = ${a + b}, and the hypotenuse is shorter than that. It is the <b>squares</b> that fit.`], ["The purple square is twice as big as the orange one", `The orange one is ${b >= a ? B : B} cm², and the purple one is ${A + B} cm².`]], 3), a, b, q, L);
}
/* ---------- do they fill it? ---------- */
function thFill(level){
  const s = pick(level === "sweet" ? [[3, 4, 5], [2, 3, 4], [3, 4, 6], [4, 5, 6], [3, 3, 4]] : [[5, 12, 13], [6, 8, 10], [5, 6, 8], [4, 7, 8], [6, 7, 9]]), A = s.map(v => v * v), S = A[0] + A[1], d = Math.sign(S - A[2]), K = ["too small", "exactly right", "too big"][d + 1];
  return FORMQ(ssQ({ tab:1, k:"jn", s, l:level }, { cat:"py-fit", key:"fl" + s.join(""), q:`Three squares have sides of ${s[0]} cm, ${s[1]} cm and ${s[2]} cm. Cut up the two smaller ones. Would they fill the biggest?`, start:"pr", stop:"pr", land:"cp", only:["pr", "cp", "jo"], pic:"", why:() => `${A[0]} + ${A[1]} = ${S}, and the biggest is ${A[2]}. Together the two smaller squares are <b>${K}</b>.${d ? "" : " That happens when the triangle between them has a right angle."}` }), [
    rowF("The two smaller squares together", Fn(S, { unit:"cm²", w:"sm" }, [[s[0] + s[1], "That adds the sides. Square each one first."], [2 * (s[0] + s[1]), "A square’s area is its side times itself, not times 2."]])), rowF("The biggest square", Fn(A[2], { unit:"cm²", w:"sm" }, [[2 * s[2], `${s[2]} × ${s[2]}, not ${s[2]} × 2.`]])),
    rowOrd("So the two smaller ones are", [["too small", `Compare ${S} with ${A[2]}.`], ["exactly right", `Compare ${S} with ${A[2]}.`], ["too big", `Compare ${S} with ${A[2]}.`]], d + 1)]);
}
/* ---------- the frame ---------- */
function thFrame(level){
  const [a, b] = pick(level === "mild" ? [[3, 4], [2, 3], [2, 5], [4, 1], [3, 2]] : [[5, 7], [5, 3], [6, 4], [3, 7], [5, 8]]), n = a + b, T = 2 * a * b, C = a * a + b * b;
  return FORMQ(ssQ({ tab:2, k:"fr", a, b, l:"mild" }, { cat:"py-frame", key:"fr" + C, q:`Four copies of one right-angled triangle lie in a square frame. The shorter sides of the triangle are ${a} cm and ${b} cm. How big is the square in the middle?`, start:"md", stop:"md", land:"so", only:["md", "fi", "lf", "so"], sideBy:true, pic:PY.grid({ a, b, t:"?", W:250 }), why:() => `The frame is ${n} × ${n} = ${n * n}. Each triangle is ${A_(a * b / 2)}, so four make ${T}. ${n * n} ${MINUS} ${T} = <b>${A_(C)}</b>. That is ${a * a} + ${b * b}, the squares on the two shorter sides.` }), [
    rowF("The whole frame", Fn(n * n, { unit:"cm²", w:"sm" }, [[4 * n, "That is the distance round it. How many square centimetres are inside?"]])), rowF("All four triangles", Fn(T, { unit:"cm²", w:"sm" }, [[2 * T, `Each triangle is half of a ${a} by ${b} rectangle.`], [T / 4, "That is one triangle. There are four."]])), rowF("The square in the middle", Fn(C, { unit:"cm²", w:"sm" }, [[n * n - T / 4, "Take all four triangles away."]]))]);
}
/* ---------- open the corner ---------- */
function thOpen(level){
  const [a, b] = pick(level === "medium" ? [[5, 6], [6, 8], [4, 7]] : [[3, 4], [2, 5], [4, 5]]), S = a * a + b * b, w = half(), Q0 = ssQ({ tab:1, k:"op", a, b, l:level }, { cat:"py-fit", key:"op" + w, start:"tr", stop:"tr", help:["tr"], land:w ? "gt" : "lt", only:["tr", w ? "gt" : "lt"], pic:"" });
  return CH(Object.assign(Q0, { q:`The blue square is ${A_(a * a)}, and the orange one is ${A_(b * b)}. The corner between them ${w ? "opens <b>wider</b>" : "closes to <b>less</b>"} than a right angle. How big is the purple square now?`, why:() => `At a right angle it is exactly ${A_(S)}. When the corner ${w ? "opens, the ends move apart, so the third square grows" : "closes, the ends come together, so the third square shrinks"}: <b>${w ? "more" : "less"} than ${A_(S)}</b>.` }), w ? [[`More than ${A_(S)}`], [`Exactly ${A_(S)}`, "That is only at a right angle."], [`Less than ${A_(S)}`, "As the corner opens, the two ends move further apart."]] : [[`Less than ${A_(S)}`], [`Exactly ${A_(S)}`, "That is only at a right angle."], [`More than ${A_(S)}`, "As the corner closes, the two ends come closer together."]], 3);
}
/* ---------- the theorem, in words ---------- */
function thWords(level){
  if(level === "sweet") return CH(ssQ({ tab:4, k:"sy", a:3, b:4 }, { cat:"py-words", key:"wd", q:"Which sentence is Pythagoras’ theorem?", start:"mn", stop:"mn", land:"mn", only:["mn"], view:VIEW.ss, pic:"", why:() => "The square on the hypotenuse is as big as the squares on the other two sides together. It is about <b>areas</b>." }), [["In a right-angled triangle, the square on the hypotenuse is as big as the other two squares together"], ["In a right-angled triangle, the hypotenuse is as long as the other two sides together", "Then the triangle would be flat. It is the squares that fit, and not the sides."], ["In every triangle, the biggest square is as big as the other two together", "Try a triangle with no right angle: the squares don’t fit."]], 3);
  return FORMQ({ cat:"py-words", key:"wf", q:"Finish the sentence so that it says Pythagoras’ theorem.", pic:"", why:() => "In a <b>right-angled</b> triangle, the area of the square on the <b>hypotenuse</b> is as big as the <b>areas of the squares</b> on the other two sides together." }, [rowPick("In a…", [["right-angled triangle"], ["triangle with two equal sides", "It works for every triangle with a right angle, whatever its sides."], ["triangle of any kind", "Without a right angle, the squares don’t fit."]]), rowPick("the square on the…", [["hypotenuse"], ["shortest side", "The biggest square is on the side that faces the right angle."]]), rowPick("is as big as…", [["the squares on the other two sides together"], ["the other two sides together", "A square is an area, and a side is a length. They can’t be compared."], ["twice the square on another side", "That is only true when the two shorter sides are equal."]])]);
}
/* ---------- the theorem in letters ---------- */
const eq2 = (h, p, q, op) => NW(`${x2(h)} = ${x2(p)} ${op || "+"} ${x2(q)}`).replace(/<span class="nw">(?=[^<]*<i|[A-Z]{2}<sup)/g, "<span>");
function thRule(level){
  if(level === "mild"){
    const L = pick([["p", "q", "r"], ["x", "y", "z"], ["d", "e", "f"], ["k", "m", "n"], ["u", "w", "t"]]), M = shuffle(L), [p, q, h] = M.map(it_), [a, b] = pick([[3, 4], [4, 5], [5, 3], [4, 6]]), t = turn();
    return CH(ssQ(MQT({ tab:4, k:"lt", L:M, a, b, l:"mild" }, t), { cat:"py-rule", key:"rl", q:"The sides are called by letters. Which is Pythagoras’ theorem for this triangle?", two:true, start:"wh", stop:"wh", land:"eq", only:["wh", "eq", "mn"], pic:triP(Object.assign({ a, b, sl:M }, t)), why:() => `Side ${h} faces the right angle, so its square goes on its own: <b>${eq2(h, p, q)}</b>.` }), [[eq2(h, p, q)], [eq2(p, h, q), `Side ${p} is an arm of the right angle. Which side faces the right angle?`], [eq2(q, p, h), `Side ${q} is an arm of the right angle. Which side faces the right angle?`], [NW(`${h} = ${p} + ${q}`), "Those are the sides. The theorem is about the squares on them."]], 4);
  }
  const L = pick(VTX), nm = (p, q) => [p, q].sort((x, y) => L.indexOf(x) - L.indexOf(y)).join(""), a = nm(L[0], L[1]), b = nm(L[1], L[2]), c = nm(L[0], L[2]), sp = level === "spicy", [u, w] = pick([[4, 3], [5, 3], [4, 5], [3, 5]]), t = turn(), o = { cat:"py-rule", key:"vx", q:sp ? `Triangle ${L} has a right angle at ${L[1]}. Which one is true?` : `Which is Pythagoras’ theorem for triangle ${L}?`, two:true, pic:sp ? "" : triP(Object.assign({ a:u, b:w, L:L[1] + L[0] + L[2] }, t)), why:() => `The side that faces ${L[1]} is ${c}, so its square goes on its own: <b>${eq2(c, a, b)}</b>.${sp ? ` Take one of the others away, and ${eq2(a, c, b, MINUS)}.` : ""}` };
  const W = [[sp ? eq2(a, c, b, MINUS) : eq2(c, a, b)], [eq2(a, b, c), `${a} touches ${L[1]}, so it is an arm of the right angle.`], [eq2(b, a, c), `${b} touches ${L[1]}, so it is an arm of the right angle.`], sp ? [eq2(c, a, b, MINUS), `${c} is the hypotenuse. Its square is the biggest.`] : [NW(`${c} = ${a} + ${b}`), "Those are the sides. The theorem is about the squares on them."]];
  return CH(sp ? o : ssQ(MQT({ tab:4, k:"vx", L, a:u, b:w, l:"med" }, t), Object.assign(o, { start:"wh", stop:"wh", help:["wh"], land:"eq", only:["wh", "eq", "mn"] })), W, 4);
}
/* ---------- what does it mean on the picture? ---------- */
function thMean(level){
  const M = shuffle(pick([["p", "q", "r"], ["x", "y", "z"], ["d", "e", "f"]])), i = rnd(0, 2), l = it_(M[i]), [a, b] = pick([[3, 4], [4, 5], [4, 6]]), t = turn();
  return CH(ssQ(MQT({ tab:4, k:"lt", L:M, a, b, l:"mild" }, t), { cat:"py-rule", key:"mn", q:`On this triangle, what does ${x2(l)} mean?`, start:"wh", stop:"wh", land:"eq", only:["wh", "eq"], pic:triP(Object.assign({ a, b, sl:M }, t)), why:() => `${x2(l)} is ${l} × ${l}: the <b>area of the square</b> on side ${l}.` }), [[`The area of the square on side ${l}`], [`Twice the length of side ${l}`, `Twice the length is 2 × ${l}. ${x2(l)} is ${l} × ${l}.`], [`The distance round the square on side ${l}`, `That is 4 × ${l}.`]], 3);
}
/* ---------- always, sometimes, never ---------- */
const TAS = [["The square on the longest side of a triangle is as big as the other two squares together.", "s", "Only when the triangle has a right angle."], ["In a right-angled triangle, the hypotenuse is the longest side.", "a", "Always: its square is made of both of the others."], ["The two shorter sides of a right-angled triangle add up to the hypotenuse.", "n", "Never: the straight way is always shorter."], ["The two shorter sides of a right-angled triangle are equal.", "s", "They can be, but they don’t have to be."], ["In a right-angled triangle, each of the two smaller squares is smaller than the biggest.", "a", "Always: each one is only a part of it."], ["A triangle has two hypotenuses.", "n", "Never: only one side faces the right angle."]],
  TAS2 = [["If two of the squares on a right-angled triangle are known, the third one can be found.", "a", "Always: join them, or take one from the other."], ["The square on the hypotenuse is twice as big as one of the others.", "s", "Only when the two shorter sides are equal."], ["When both shorter sides are 1 cm longer, the hypotenuse is 1 cm longer as well.", "n", "Never. 3, 4, 5 becomes 4, 5, and √41, which is about 6.4."], ["When every side is twice as long, every square is 4 times as big.", "a", "Always. So the two smaller ones still fill the biggest."], ["The hypotenuse of a right-angled triangle is a whole number of centimetres.", "s", "For sides of 3 cm and 4 cm it is 5 cm. For most triangles it isn’t whole."], [`For a right-angled triangle, ${NW(`${it_("a")} + ${it_("b")} = ${it_("c")}`)}, when ${it_("c")} is the hypotenuse.`, "n", "Never: only the areas add up."]];
const thAsn = level => asnQ({ cat:"py-asn", key:"as", q:"Is it always true, sometimes true, or never true?", nudge:"Try some triangles of your own." }, level === "spicy" ? TAS2 : TAS.map(z => [z[0], z[1], z[2]]));
/* ---------- why it is true ---------- */
function thWhy(level){
  const o = { tab:3, k:"pf", a:3, b:5, l:"med" };
  if(level === "spicy") return CH(ssQ(o, { cat:"py-frame", key:"w2", q:"Four copies of one right-angled triangle fit in a square frame, and they show that the squares fit. Why doesn’t this work for a triangle with no right angle?", start:"mv", stop:"mv", land:"rt", only:["mv", "so", "rt"], pic:"", why:() => "Each triangle has to fill a corner of the frame, and the corners of a square are right angles." }), [["It wouldn’t fit into the corners of the frame"], ["It would have no area", "Every triangle has an area."], ["Its longest side would be too long", "The size doesn’t matter. Think about the shape of a corner."]], 3);
  return CH(ssQ(o, { cat:"py-frame", key:"w1", q:"The four triangles slide to new places in the same frame. Before, one square was left over. Now two smaller squares are left. Why must the two together be as big as the one?", start:"eq", stop:"mv", help:["mv"], land:"so", only:["eq", "mv", "so"], pic:"", why:() => "The frame didn’t change, and the four triangles didn’t change. So what is left over didn’t change either." }), [["The frame is the same, and so are the four triangles"], ["The two squares look about the same size as the one", "Looking the same isn’t a reason. What stayed exactly the same?"], ["The triangles got smaller when they moved", "They only slid. Nothing was cut or stretched."]], 3);
}
/* ---------- two triangles that share a side ---------- */
function thTwo(level){
  if(level === "medium"){ const L = "ABCD", w = half(); return CH(ssQ({ tab:1, k:"tt", f:"fan", l:"spicy" }, { cat:"py-two", key:"t1" + w, q:`The figure is made of two right-angled triangles, with right angles at B and C. Which side is the hypotenuse of triangle ${w ? "ABC" : "ACD"}?`, row:true, start:w ? "h2" : "h1", stop:w ? "h2" : "h1", land:"two", only:["h1", "h2", "two"], pic:PY.two({ ab:3, bc:4, cd:5 }), why:() => w ? "In triangle ABC the right angle is at B. The side that faces B is <b>AC</b>." : "In triangle ACD the right angle is at C. The side that faces C is <b>AD</b>." }), w ? [["AC"], ["AD", "AD isn’t a side of triangle ABC."], ["BC", "BC touches B, where the right angle is."], ["AB", "AB touches B, where the right angle is."]] : [["AD"], ["AC", "AC touches C, where the right angle is. It is the hypotenuse of the other triangle."], ["CD", "CD touches C, where the right angle is."], ["BC", "BC isn’t a side of triangle ACD."]], 4); }
  const [p, q, r, s] = pick([[2, 3, 6, 7], [1, 2, 2, 3], [1, 4, 8, 9], [4, 4, 7, 9], [2, 6, 9, 11], [6, 6, 7, 11], [2, 3, 4, 0], [1, 3, 5, 0]]), S = p * p + q * q + r * r; return NUMQ(ssQ({ tab:4, k:"tw", f:"fan", l:"spicy" }, { cat:"py-two", key:"t2" + S, q:`The right angles are at B and C. AB = ${p} cm, BC = ${q} cm and CD = ${r} cm. How big is the square on AD?`, start:"t1", stop:"t2", help:["t1"], land:"tg", only:["t1", "t2", "tg"], pic:PY.two({ ab:Math.max(p, 2.2), bc:Math.max(q, 2.6), cd:Math.min(r, 6), lab:{ AB:{ t:`${p} cm`, c:"a" }, BC:{ t:`${q} cm`, c:"b" }, CD:{ t:`${r} cm` }, AD:{ t:"?", c:"u", line:"u" } } }), calc:false, why:() => `The square on AC is ${p * p} + ${q * q} = ${p * p + q * q}. Join it to the square on CD: ${p * p + q * q} + ${r * r} = <b>${A_(S)}</b>.` }), [areaF(S, [[p * p + q * q, "That is the square on AC. Now use triangle ACD."], [q * q + r * r, "BC isn’t a side of triangle ACD. Find the square on AC first."], [(p + q + r) ** 2, "Join the areas, not the sides."], s ? [s, "That is the length of AD. How big is the square on it?"] : null].filter(Boolean))], "@0@");
}
/* ---------- rearranged, and three into one ---------- */
function thRe(level){
  const [a, b, c] = shuffle([["a", "b", "c"], ["p", "q", "r"], ["x", "y", "z"]])[0].map(it_), T = [[eq2(b, c, a, MINUS), "y", "Take the square on one shorter side from the biggest, and the other is left."], [eq2(c, b, a), "y", "Joining works in any order."], [NW(`${x2(c)} ${MINUS} ${x2(b)} = ${x2(a)}`).replace(/<span class="nw">(?=<i)/g, "<span>"), "y", "The biggest, less one of the others, leaves the last one."]], F0 = [[NW(`${b} = ${c} ${MINUS} ${a}`), "n", "Those are the sides, and only the areas add up."], [eq2(a, b, c), "n", `That puts the square on ${a} on its own, but ${c} is the hypotenuse.`], [eq2(a, b, c, MINUS), "n", "That takes the biggest square from a smaller one."], [NW(`${c} = ${a} + ${b}`), "n", "Those are the sides. The straight way is shorter."]], L = shuffle(shuffle(T).slice(0, 2).concat(shuffle(F0).slice(0, 2)));
  return SORTQ({ cat:"py-rule", key:"re", keep:true, q:`A right-angled triangle has sides ${a}, ${b} and ${c}, and ${c} is the hypotenuse. Which lines are true?`, nudge:"Think of the three squares, and not of the letters.", why:() => whyN(L.map(z => z[2])) }, L.map(z => [z[0], z[1]]), [["y", "True"], ["n", "Not true"]]);
}
function thThree(level){
  const [A, s] = pick([[[4, 9, 12], 5], [[5, 9, 11], 5], [[7, 9, 20], 6], [[10, 14, 25], 7], [[16, 20, 28], 8], [[8, 13, 15], 6], [[3, 4, 9], 4]]); return NUMQ(ssQ({ tab:2, k:"th", A, l:"spicy" }, { cat:"py-two", key:"th" + s, q:`Three squares have areas of ${A[0]} cm², ${A[1]} cm² and ${A[2]} cm². Right-angled triangles turn them into <b>one</b> square of the same area altogether. How long is its side?`, start:"tw", stop:"tr", help:["tw"], land:"sd", only:["tw", "tr", "sd"], pic:"", calc:false, why:() => `One triangle joins ${A[0]} and ${A[1]} into ${A_(A[0] + A[1])}. Another joins ${A[0] + A[1]} and ${A[2]} into ${A_(s * s)}. ${xx(s)}, so the side is <b>${Lc(s)}</b>.` }), [sideF(s, [[s * s, "That is its area. How long is its side?"], [s * s / 2, "Which number times itself makes the area?"]])], "@0@");
}
/* ---------- how big can the third square be? ---------- */
function thRange(level){
  const [a, b] = pick([[5, 12], [6, 8], [3, 4], [4, 6], [5, 8], [3, 7]]), S = a * a + b * b; return FORMQ(ssQ({ tab:1, k:"ex", a, b, l:"spicy" }, { cat:"py-fit", key:"ex" + S, q:`Two squares have sides of ${a} cm and ${b} cm. They are joined at a corner that opens and closes. The third square joins their other two ends. How big can it be?`, start:"mn", stop:"mn", land:"mx", only:["mn", "rt", "mx"], pic:"", why:() => `Nearly closed, the ends are just over ${b - a} cm apart: ${(b - a) ** 2}. At a right angle, ${a * a} + ${b * b} = ${S}. Nearly flat, they are almost ${a + b} cm apart: ${(a + b) ** 2}.` }), [
    rowF("Nearly closed: just over", Fn((b - a) ** 2, { unit:"cm²", w:"sm" }, [[b - a, "That is how far apart the ends are. How big is the square?"], [b * b - a * a, `The ends are ${b} ${MINUS} ${a} = ${b - a} cm apart. How big is a square on that?`]])), rowF("At a right angle: exactly", Fn(S, { unit:"cm²", w:"sm" }, [[(a + b) ** 2, "That is when the corner is flat."]])), rowF("Nearly flat: almost", Fn((a + b) ** 2, { unit:"cm²", w:"sm" }, [[a + b, "That is how far apart the ends are. How big is the square?"], [S, "That is at a right angle. When it is nearly flat, how far apart are the ends?"]]))]);
}
function thSum(level){
  const [a, b] = pick([[3, 4], [2, 5], [5, 6], [4, 7], [3, 8]]), n = a + b, d = 2 * a * b; return CH({ cat:"py-rule", key:"sm", q:`${NW(`(${a} + ${b})<sup>2</sup> = ${n * n}`)}, but ${NW(`${a}<sup>2</sup> + ${b}<sup>2</sup> = ${a * a + b * b}`)}. In this frame, what are the other ${d} cm²?`, pic:PY.grid({ a, b, t:`${a * a + b * b}` }), why:() => `The frame is ${n} × ${n}, and the square in the middle is ${a * a} + ${b * b} = ${a * a + b * b}. The difference is the <b>four triangles</b>: 4 × ${nP(a * b / 2)} = ${d}.` }, [["The four corner triangles"], ["The square in the middle", `That is the ${a * a + b * b}.`], ["A mistake: the two should be equal", `Try it: ${n} × ${n} = ${n * n}, and ${a} × ${a} + ${b} × ${b} = ${a * a + b * b}.`]], 3);
}
/* ---------- somebody made a mistake ---------- */
const THM = {
  sides:() => { const [a, b, c] = pick([[3, 4, 5], [6, 8, 10], [5, 12, 13]]); return { q:`The shorter sides are ${a} cm and ${b} cm, so the hypotenuse is ${a} + ${b} = ${a + b} cm.`, pic:triP({ a, b, sl:[`${a} cm`, `${b} cm`, "?"], u:2 }), L:[["The sides were added. Only the areas of their squares add up."], [`It should be ${b} ${MINUS} ${a}.`, "The hypotenuse is the longest side, so it can’t be shorter than both."], ["It should be measured with a protractor.", "A protractor measures angles."]], w:`${a * a} + ${b * b} = ${a * a + b * b}, so the square on the hypotenuse is ${A_(a * a + b * b)}, and its side is <b>${Lc(c)}</b>.` }; },
  bottom:() => ({ q:"The hypotenuse is the side along the bottom.", pic:trS2({ a:4, b:3, r:0 }).replace(/pySqs/, "pySqs"), L:[["The hypotenuse faces the right angle, whichever way the triangle is turned."], ["The hypotenuse is always on the left.", "Turn the triangle, and its sides move. What stays the same?"], ["The hypotenuse is the shortest side.", "It has the biggest square, so it is the longest."]], w:"Find the right angle, and go straight across the triangle. That side has the biggest square." }),
  any:() => ({ q:"The biggest square on this triangle is 36 cm², because 9 + 27 = 36.", pic:triP({ a:3, b:Math.sqrt(27), g:112, r:0, al:["9 cm²", "27 cm²", "?"], u:2 }), L:[["This triangle has no right angle, so the squares don’t fit exactly."], [`It should be 27 ${MINUS} 9.`, "The square on the longest side is bigger than both of the others."], ["9 + 27 isn’t 36.", "The sum is right."]], w:"The corner between the two smaller squares is wider than a right angle, so the third square is <b>bigger</b> than 36 cm²." }),
  twice:() => { const [a, b] = pick([[3, 4], [4, 5], [5, 6]]); return { q:`The squares on the shorter sides are ${2 * a} cm² and ${2 * b} cm², so the biggest is ${2 * a + 2 * b} cm².`, pic:triP({ a, b, sl:[`${a} cm`, `${b} cm`, null] }), L:[["The sides were doubled. A square’s area is its side times itself."], ["The areas should be taken away.", "The two smaller squares fill the biggest, so they are joined."], ["The unit should be cm.", "An area is measured in square centimetres."]], w:`${xx(a)} and ${xx(b)}, so the biggest square is ${a * a} + ${b * b} = <b>${A_(a * a + b * b)}</b>.` }; },
  join:() => { const [a, b, c] = pick([[3, 4, 5], [6, 8, 10], [5, 12, 13]]); return { q:`The purple square is ${c * c} cm², and the blue one is ${a * a} cm². So the orange one is ${c * c} + ${a * a} = ${c * c + a * a} cm².`, pic:areasP([a * a, b * b], 1), L:[["The orange square is only a part of the purple one, so take away."], ["You need to know the sides first.", "The areas are enough: two of them fill the third."], [`It should be ${c * c} ÷ 2.`, "The two smaller squares don’t have to be the same size."]], w:`The blue and orange squares fill the purple one. ${c * c} ${MINUS} ${a * a} = <b>${A_(b * b)}</b>.` }; },
  letter:() => { const [p, q, h] = shuffle(["a", "b", "c"]).map(it_); return h === it_("c") ? null : { q:`It is always ${eq2(it_("c"), it_("a"), it_("b"))}, whatever the picture.`, pic:triP({ a:4, b:3, r:25, sl:[p, q, h].map(plainT) }), L:[[`On this triangle, ${h} is the hypotenuse, so its square goes on its own.`], ["The letters should be capitals.", "It doesn’t matter which letters are used. Which side faces the right angle?"], ["There is no right angle here.", "Look for the right-angle mark."]], w:`Side ${h} faces the right angle, so here it is <b>${eq2(h, p, q)}</b>.` }; },
  sum:() => { const [a, b] = pick([[3, 4], [2, 5], [5, 6]]); return { q:`${NW(`${a}<sup>2</sup> + ${b}<sup>2</sup>`)} is the same as ${NW(`(${a} + ${b})<sup>2</sup>`)}.`, L:[["The second one is the whole frame. It has four triangles in it as well."], [`${NW(`${a}<sup>2</sup>`)} should be ${2 * a}.`, `${NW(`${a}<sup>2</sup>`)} is ${a} × ${a} = ${a * a}.`], ["The first one is bigger.", `The first is ${a * a + b * b}, and the second is ${(a + b) ** 2}.`]], w:`${a * a} + ${b * b} = ${a * a + b * b}, but ${a + b} × ${a + b} = <b>${(a + b) ** 2}</b>.` }; }
};
const thMis = misQ("py-tmis", THM, { sweet:["sides", "bottom", "twice"], mild:["join", "any", "sides", "bottom"], medium:["letter", "any", "join", "twice"], spicy:["sum", "letter", "any"] });
const TH_PLAN = () => ({
  sweet:[thHyp, thJoin, thPuz, thFill, thNone, thSqs, thWords, thTake, thLong, thMis],
  mild:[thHyp, thTake, thPuz, thFrame, thOpen, thRule, thSqs, thAsn, or2(thMean, thWords), thMis],
  medium:[thHyp, thTake, thRule, thFrame, thWhy, thSqs, thOpen, thAsn, or2(thTwo, thLong), thMis],
  spicy:[thHyp, thRe, thThree, thTwo, thRange, thSum, thAsn, thRule, or2(thWhy, thLong), thMis]
});
/* =====================================================================
   FIND A SIDE. Three squares, and one is missing. Find how big it is
   first: join the two smaller ones, or take one from the biggest. Then
   ask how long its side is.
   ===================================================================== */
const TR3 = { sweet:[[3, 4, 5], [4, 3, 5], [6, 8, 10], [8, 6, 10], [5, 12, 13], [12, 9, 15]], mild:[[9, 12, 15], [8, 15, 17], [12, 16, 20], [12, 5, 13], [15, 20, 25], [24, 7, 25]] }, sA = v => v * v;
const sdQ = (level, A, miss, t, o) => msQ(MQT({ tab:2, k:"sd", l:level === "sweet" ? "sweet" : "mild", A, miss }, t), Object.assign({ start:"wh", stop:"sq", help:["wh", "sq"], land:"sd", only:["wh", "sq", "ar", "sd"] }, o)), fsT = level => level === "sweet" ? SWT : turn();
const HYW = (A, u) => `The missing square is the biggest, so it is made of the other two: ${nP(A[0])} + ${nP(A[1])} = ${nP(r6(A[0] + A[1]))} ${u || "cm"}².`, SHW = (S, B, u) => `The missing square is only a part of the biggest one, so take the other away: ${nP(S)} ${MINUS} ${nP(B)} = ${nP(r6(S - B))} ${u || "cm"}².`;
const hyT = (a, b, u) => `The shorter sides are ${Lc(a, u)} and ${Lc(b, u)}.`, shT = (c, a, u) => `The hypotenuse is ${Lc(c, u)}, and another side is ${Lc(a, u)}.`;
/* ---------- the missing square ---------- */
function fsArea(level){
  let A = pick({ sweet:[[9, 16], [36, 64], [16, 20], [25, 40], [10, 15], [30, 45], [64, 36]], mild:[[28, 36], [17, 45], [24, 50], [32, 19], [55, 26], [49, 15]], medium:[[12.5, 20], [7.5, 30], [18.4, 31.6]] }[level]); if(half()) A = [A[1], A[0]]; const S = r6(A[0] + A[1]), miss = half() ? 2 : level === "sweet" ? 1 : rnd(0, 1), t = fsT(level), T = [A[0], A[1], S], K = [0, 1, 2].filter(i => i !== miss).map(i => T[i]);
  return NUMQ(msQ(MQT({ tab:1, k:"ar", l:level === "sweet" ? "sweet" : "mild", A, miss }, t), { cat:"py-farea", key:"ar" + S + miss, q:"How big is the missing square on this right-angled triangle?", start:"wh", stop:level === "sweet" ? "st" : "wh", help:["wh", "st"], land:"ar", only:["wh", "st", "ar", "ck"], pic:areasP(A, miss, t), calc:false, why:() => (miss === 2 ? HYW(A) : SHW(S, T[1 - miss])).replace(/= ([\d.\u2009]+) cm²/, "= <b>$1 cm²</b>") }),
    [areaF(T[miss], miss === 2 ? [[Math.abs(A[0] - A[1]), "You took one from the other. The missing square faces the right angle, so it is made of both of them."], [S / 2, "It is as big as both of them together, not halfway between."]] : [[r6(S + T[1 - miss]), "You joined them. The missing square doesn’t face the right angle, so it is only a part of the biggest one."], [S / 2, "The two smaller squares don’t have to be the same size."]])], "@0@");
}
/* ---------- set out: two squares, the missing one, and its side ---------- */
function fsSet(level, hy){
  const [a, b, c] = pick(TR3[level]), A = [a * a, b * b], t = fsT(level), miss = hy ? 2 : rnd(0, 1), known = hy ? [a, b] : [c, [b, a][miss]], M = [a, b, c][miss], dbl = v => [2 * v, `The area is ${v} × ${v}, not ${v} × 2.`];
  return FORMQ(sdQ(level, A, miss, t, { cat:hy ? "py-fhyp" : "py-fshort", key:"st" + c + miss, q:`${hy ? hyT(a, b) : shT(c, known[1])} How long is the ${hy ? "hypotenuse" : "third side"}? Work through the squares.`, start:"wh", stop:"wh", help:["wh"], pic:sidesP(A, miss, t), why:() => `${hy ? HYW(A) : SHW(c * c, known[1] * known[1])} ${xx(M)}, so the side is <b>${Lc(M)}</b>.` }), [
    rowF(`The square on the ${known[0]} cm side`, Fn(known[0] ** 2, { unit:"cm²", w:"sm" }, [dbl(known[0])])), rowF(`The square on the ${known[1]} cm side`, Fn(known[1] ** 2, { unit:"cm²", w:"sm" }, [dbl(known[1])])),
    rowF("The missing square", Fn(M * M, { unit:"cm²", w:"sm" }, [hy ? [Math.abs(a * a - b * b), "The hypotenuse has the biggest square. Join the other two."] : [c * c + known[1] ** 2, "The hypotenuse has the biggest square, and the missing one is a part of it. Take away."]])),
    rowF("So the missing side", Fn(M, { unit:"cm", w:"sm" }, [[M * M / 2, "Don’t halve the area. Which number times itself makes it?"], [M * M, "That is the area. How long is its side?"]]))]);
}
const fsSetH = level => fsSet(level, true), fsSetS = level => fsSet(level, false);
/* ---------- just the side, a whole number ---------- */
function fsSide(level, hy){
  const [a, b, c] = pick(TR3[level]), A = [a * a, b * b], t = fsT(level), miss = hy ? 2 : rnd(0, 1), k = [b, a][miss], M = [a, b, c][miss];
  return NUMQ(sdQ(level, A, miss, t, { cat:hy ? "py-fhyp" : "py-fshort", key:"sd" + c + miss, q:`${hy ? hyT(a, b) : shT(c, k)} How long is the ${hy ? "hypotenuse" : "third side"}?`, pic:sidesP(A, miss, t), calc:false, why:() => `${hy ? HYW(A) : SHW(c * c, k * k)} ${xx(M)}, so the side is <b>${Lc(M)}</b>.` }), [sideF(M, hy ? [[a + b, "That adds the sides. Only the areas of their squares join."], [M * M, "That is the area of its square. How long is the side?"], [M * M / 2, "Don’t halve the area. Which number times itself makes it?"]] : [[c - k, "That takes one side from the other. Take the areas away, and then find the side."], [M * M, "That is the area of its square. How long is the side?"], [M * M / 2, "Don’t halve the area. Which number times itself makes it?"], [c + k, "That adds the sides. The hypotenuse is the longest side, so the answer has to be shorter than it."]])], "@0@");
}
const fsHyp = level => fsSide(level, true), fsShort = level => fsSide(level, false);
/* any two sides whose third side isn't whole: [A, miss, known sides, M] */
const anyP = level => { const hy = half(), dec = level === "medium" && half(); if(hy){ const [a, b] = dec ? pick([[2.4, 3.5], [1.5, 2.6], [6.2, 4.8], [3.7, 5.1], [7.5, 2.9]]) : pick(level === "medium" ? [[8, 11], [7, 12], [9, 14], [6, 13], [10, 7]] : PR); return { hy, A:[sq2(a), sq2(b)], miss:2, k:[a, b], M:r6(sq2(a) + sq2(b)) }; } const [c, a] = dec ? pick([[6.5, 4.2], [9.3, 5.8], [7.4, 3.1], [12.5, 9.6]]) : pick(level === "medium" ? [[14, 9], [15, 11], [13, 8], [16, 7], [12, 5]] : LG), m = rnd(0, 1), M = r6(sq2(c) - sq2(a)), A = m ? [sq2(a), M] : [M, sq2(a)]; return { hy, A, miss:m, k:[c, a], M }; };
const anyT = z => z.hy ? hyT(z.k[0], z.k[1]) : shT(z.k[0], z.k[1]), anyW = z => z.hy ? HYW(z.A) : SHW(sq2(z.k[0]), sq2(z.k[1])), anyN = z => z.hy ? "hypotenuse" : "third side";
/* ---------- exactly, with a root sign ---------- */
function fsExact(level){
  const z = anyP(level), t = turn(), [p, q] = z.k; if(isRt(z.M)) return null;
  return rootQ(sdQ("mild", z.A, z.miss, t, { cat:"py-exact", key:"ex" + z.M, q:`${anyT(z)} How long is the ${anyN(z)}, exactly?`, pic:sidesP(z.A, z.miss, t), calc:false, why:() => `${anyW(z)} So the side is exactly <b>${rC(z.M)}</b>.` }), z.M, z.hy ? [[p + q, "That adds the sides. Under the root sign goes the area: join the two squares."], [2 * p + 2 * q, "Square each side: times itself, not times 2."], [r6(Math.abs(sq2(p) - sq2(q))), "The missing square is the biggest, so join the other two."], [r6((p + q) ** 2), "Square each side first, and then join them."]] : [[r6(sq2(p) + sq2(q)), "The missing square is only a part of the biggest one, so take away."], [r6(p - q), "That takes the sides away. Under the root sign goes the area."], [r6((p - q) ** 2), "Square each side first, and then take away."]]);
}
/* ---------- between two whole numbers ---------- */
function fsBtw(level){
  const z = anyP("mild"), t = turn(), lo = flr(z.M), hi = lo + 1; if(isRt(z.M)) return null;
  return NUMQ(sdQ("mild", z.A, z.miss, t, { cat:"py-btw", key:"bt" + z.M, q:`${anyT(z)} Between which two whole numbers is the ${anyN(z)}?`, land:"bt", only:["wh", "sq", "ar", "sd", "bt"], pic:sidesP(z.A, z.miss, t), calc:false, why:() => `${anyW(z)} ${xx(lo)} is too small, and ${xx(hi)} is too big, so the side is between <b>${lo} cm and ${hi} cm</b>.` }), [Fn(lo, { al:"The smaller whole number", unit:"cm", w:"sm" }, [[lo * lo, "Those are areas. What are the sides of those two squares?"], [z.M - 1, "Those are areas. How long is the side of a square that big?"]]), Fn(hi, { al:"The bigger whole number", unit:"cm", w:"sm" }, [[hi * hi, "Those are areas. What are the sides of those two squares?"], [z.M + 1, "Those are areas. How long is the side of a square that big?"]])], `@0@ <span class="uw">and</span> @1@`);
}
/* ---------- as a decimal ---------- */
function fsDec(level){
  const z = anyP("medium"), t = turn(), [p, q] = z.k; if(isRt(z.M)) return null; const v = rd(Math.sqrt(z.M), 1);
  return NUMQ(msQ(MQT({ tab:2, k:"eq", v:"x", l:"med", A:z.A, miss:z.miss }, t), { cat:"py-dec", key:"dc" + z.M, q:`${anyT(z)} How long is the ${anyN(z)}, to 1 decimal place?`, start:"e2", stop:"e2", land:"e5", only:["e1", "e2", "e3", "e4", "e5"], pic:sidesP(z.A, z.miss, t), calc:true, why:() => `${anyW(z)} The side is ${rC(z.M)}, and that is about <b>${dpT(Math.sqrt(z.M), 1)} cm</b>.` }), [sideF(v, z.hy ? [[r6(p + q), "That adds the sides. Square them first, and join the areas."], [r6(z.M / 2), "Don’t halve the area. Use the root key."], [rd(Math.sqrt(Math.abs(sq2(p) - sq2(q))), 1), "You took one square from the other. The hypotenuse has the biggest square, so join them."], [z.M, "That is the area of its square. How long is the side?"]] : [[r6(p - q), "That takes the sides away. Square them first."], [rd(Math.sqrt(sq2(p) + sq2(q)), 1), "You joined the squares, and the answer is longer than the hypotenuse. Take away."], [r6(z.M / 2), "Don’t halve the area. Use the root key."], [z.M, "That is the area of its square. How long is the side?"]], { dp:1 })], "@0@");
}
/* ---------- written as equations ---------- */
const ln2 = (l, p, op, q) => NW(`${x2(l)} = ${x2(p)} ${op} ${x2(q)}`).replace(/<span class="nw">(?=[^<]*<i|\d)/g, "<span>");
function fsWhich(level){
  if(level === "spicy"){
    const [p, q, h] = shuffle(pick([["p", "q", "r"], ["d", "e", "f"], ["k", "m", "n"]])), [a, b] = pick([[4, 5], [3, 5], [5, 4]]), t = turn(), P = it_(p), Qq = it_(q), H = it_(h), R2 = (x, op, y) => RAD(`${x}<sup>2</sup> ${op} ${y}<sup>2</sup>`);
    return CH({ cat:"py-which", key:"wl", q:`Which one gives the length of side ${P}?`, two:true, pic:triP(Object.assign({ a, b, sl:[p, q, h] }, t)), why:() => `Side ${H} faces the right angle, so ${ln2(P, H, MINUS, Qq)}. The side is the root of the whole of that: <b>${NW(`${P} = ${R2(H, MINUS, Qq)}`)}</b>.` }, [[NW(`${P} = ${R2(H, MINUS, Qq)}`)], [NW(`${P} = ${R2(H, "+", Qq)}`), `Side ${H} is the hypotenuse, so the square on ${P} is only a part of the square on ${H}.`], [NW(`${P} = ${H} ${MINUS} ${Qq}`), "Those are the sides. Only the areas can be taken away."], [NW(`${P} = ${R2(Qq, MINUS, H)}`), `That takes the biggest square from a smaller one. Which side faces the right angle?`]], 4);
  }
  const z = anyP("mild"), t = turn(), [p, q] = z.k, v = pick(["x", "y", "h", "d", "w"]), X = it_(v);
  return CH(msQ(MQT({ tab:2, k:"eq", v:v === "x" || v === "h" ? v : "x", l:"med", A:z.A, miss:z.miss }, t), { cat:"py-which", key:"wh" + z.M, q:`Which equation is right for the side ${X} cm?`, two:true, start:"e1", stop:"e1", land:"e2", only:["e1", "e2"], pic:sidesP(z.A, z.miss, Object.assign({ v:`${v} cm` }, t)), why:() => `${z.hy ? `The side ${X} faces the right angle, so its square is the other two joined` : `The ${p} cm side faces the right angle, so the square on ${X} is what is left of the ${p} cm square`}: <b>${ln2(X, p, z.hy ? "+" : MINUS, q)}</b>.` }),
    z.hy ? [[ln2(X, p, "+", q)], [ln2(X, Math.max(p, q), MINUS, Math.min(p, q)), `The side ${X} faces the right angle, so its square is the biggest.`], [NW(`${X} = ${p} + ${q}`), "Those are the sides. Only the areas of their squares join."], [ln2(p, X, "+", q), `That puts the ${p} cm square on its own. Is it the biggest?`]] : [[ln2(X, p, MINUS, q)], [ln2(X, p, "+", q), `The ${p} cm side faces the right angle. The square on ${X} is only a part of its square.`], [NW(`${X} = ${p} ${MINUS} ${q}`), "Those are the sides. Only the areas can be taken away."], [ln2(X, q, MINUS, p), "That takes the biggest square from a smaller one."]], 4);
}
function fsEqn(level){
  const z = anyP(level === "spicy" ? "medium" : "mild"), t = turn(), [p, q] = z.k, X = it_("x"); if(isRt(z.M)) return null; const op = z.hy ? "+" : MINUS, P2 = sq2(p), Q2 = sq2(q);
  return NUMQ(msQ(MQT({ tab:2, k:"eq", v:"x", l:"med", A:z.A, miss:z.miss }, t), { cat:"py-exact", key:"eq" + z.M, q:`${anyT(z)} The ${anyN(z)} is ${X} cm. Fill in the working.`, start:"e1", stop:"e1", land:"e4", only:["e1", "e2", "e3", "e4"], sideBy:true, pic:sidesP(z.A, z.miss, Object.assign({ v:"x cm", W:260, H:250 }, t)), calc:!isInt(z.M), why:() => `Square the two sides you know: ${nP(P2)} and ${nP(Q2)}. ${z.hy ? "Join them" : "Take the smaller from the bigger"}: ${nP(z.M)}. That is an area, so the side is ${rC(z.M)}.` }),
    [Fn(P2, { al:"The first square", w:"sm" }, [[2 * p, `${nP(p)} × ${nP(p)}, not ${nP(p)} × 2.`]]), Fn(Q2, { al:"The second square", w:"sm" }, [[2 * q, `${nP(q)} × ${nP(q)}, not ${nP(q)} × 2.`]]), Fn(z.M, { al:"x squared", w:"sm" }, []), Fn(z.M, { al:"The number under the root sign", w:"sm" }, [[r6(z.M / 2), "The root sign says it already. Don’t halve it."]])], `<span class="wkF">${x2(X)} = ${x2(nP(p))} ${op} ${x2(nP(q))}</span>|<span class="wkF">${x2(X)} =</span> @0@ <span class="wkF">${op}</span> @1@|<span class="wkF">${x2(X)} =</span> @2@|<span class="wkF">${X} =</span> ${RAD("@3@")}`);
}
/* ---------- could it be? ---------- */
function fsSense(level){
  const hy = level === "sweet" || half(), S = hy ? pick([[5, 7], [4, 6], [6, 9], [5, 8], [7, 9], [3, 7]]) : pick([[6, 10], [5, 9], [7, 12], [5, 13], [8, 11]]), [a, b] = S, tru = Math.sqrt(hy ? a * a + b * b : b * b - a * a), lo = hy ? b : b - a, hi = hy ? a + b : b, tv = rd(tru, 1);
  const inn = [r6(lo + (hi - lo) * .85), r6(lo + (hi - lo) * .15), r6((lo + hi) / 2)].map(v => rd(v, 1)).filter(v => v > lo + .2 && v < hi - .2 && Math.abs(v - tv) > .35), out = hy ? [[r6(b - pick([.5, 1, 1.5])), `It has to be longer than ${b} cm, because its square is the biggest.`], [a + b, `The way round the corner is ${a + b} cm, and the straight way is shorter.`], [a * a + b * b, "That is the area of its square."]] : [[r6(b + pick([.5, 1, 1.5])), `It has to be shorter than the hypotenuse, ${b} cm.`], [rd(Math.sqrt(a * a + b * b), 1), `It has to be shorter than the hypotenuse, ${b} cm.`], b - a > 1.5 ? [r6(b - a - 1), `${a} + ${nP(r6(b - a - 1))} is less than ${b}, so it doesn’t reach.`] : null].filter(Boolean);
  if(!inn.length) return null; const L = shuffle([[tv, 1, `${nP(tv)} cm is between ${lo} cm and ${hi} cm.`], (v => [v, 1, `${nP(v)} cm is between ${lo} cm and ${hi} cm.`])(pick(inn))].concat(shuffle(out).slice(0, 2).map(o => [o[0], 0, o[1]])));
  return SORTQ(msQ({ tab:4, k:"cb", l:"sweet", s:[a, b], miss:hy ? 2 : 1 }, { cat:"py-sense", key:"sn" + a + b, keep:true, q:`${hy ? hyT(a, b) : shT(b, a)} Don’t work out the ${hy ? "hypotenuse" : "third side"}. Which of these could it be?`, start:"lo", stop:"lo", help:["lo", "up"], land:"up", only:["lo", "up", "wh"], pic:"", nudge:hy ? "How long is the longest side you know? How far is it round the corner?" : "Which side is the longest? Would the two shorter ones reach?", why:() => whyN(L.map(z => z[2])) }), L.map(z => [Lc(z[0]), z[1] ? "y" : "n"]), [["y", "It could be"], ["n", "It can’t be"]]);
}
/* ---------- stories: [the tool's picture, the words, the question]. n = along, up, across · m = the one that is wanted ---------- */
const STY = {
  ladU:{ w:"ladder", m:1, t:(a, b, c) => `A ladder ${c} long leans on a wall. Its foot is ${a} from the wall.`, q:"How far up the wall does it reach?" },
  ladL:{ w:"ladder", m:2, t:(a, b) => `A ladder reaches ${b} up a wall. Its foot is ${a} from the wall.`, q:"How long is the ladder?" },
  ladF:{ w:"ladder", m:0, t:(a, b, c) => `A ladder ${c} long reaches ${b} up a wall.`, q:"How far is its foot from the wall?" },
  wirL:{ w:"wire", m:2, t:(a, b) => `A pole is ${b} high. A wire goes from its top to a peg in the ground, ${a} from its foot.`, q:"How long is the wire?" },
  wirA:{ w:"wire", m:0, t:(a, b, c) => `A wire ${c} long goes from the top of a pole to a peg in the ground. The pole is ${b} high.`, q:"How far is the peg from the foot of the pole?" },
  wirH:{ w:"wire", m:1, t:(a, b, c) => `A wire ${c} long goes from the top of a pole to a peg in the ground, ${a} from its foot.`, q:"How high is the pole?" },
  scrD:{ w:"screen", m:2, t:(a, b) => `A screen is ${a} wide and ${b} high.`, q:"How far is it from corner to corner?" },
  scrH:{ w:"screen", m:1, t:(a, b, c) => `A screen is ${c} from corner to corner. It is ${a} wide.`, q:"How high is it?" },
  gatB:{ w:"gate", m:2, t:(a, b) => `A gate is a rectangle, ${a} long and ${b} high.`, q:"How long is a brace from corner to corner?" }
};
const FXS = [[0, "The ladder of a slide is 3 m high. It is 4 m along the ground from the foot of the ladder to the end of the slide.", "How long is the slide?", [4, 3, 5], 2, "m"], [4, "A kite string is 50 m long, and the wind pulls it straight. The kite is above a spot 30 m from the end of the string.", "How high is the kite?", [30, 40, 50], 1, "m"], [5, "A boat sails 12 km east, and then 5 km north.", "How far is it from where it started, in a straight line?", [12, 5, 13], 2, "km"], [6, "A boat sails 8 km east, and then turns north. When it stops, it is 10 km from where it started, in a straight line.", "How far north did it sail?", [8, 6, 10], 1, "km"], [1, "A noticeboard is 80 cm wide and 60 cm high. A ribbon goes straight across it, from corner to corner.", "How long is the ribbon?", [80, 60, 100], 2, "cm"]];
const SWN = { wirL:[[5, 12, 13, "m"], [8, 6, 10, "m"], [9, 12, 15, "m"], [6, 8, 10, "m"]], wirA:[[5, 12, 13, "m"], [6, 8, 10, "m"], [9, 12, 15, "m"]], wirH:[[6, 8, 10, "m"], [5, 12, 13, "m"], [8, 6, 10, "m"]], scrD:[[80, 60, 100, "cm"], [120, 90, 150, "cm"], [40, 30, 50, "cm"], [48, 36, 60, "cm"]], scrH:[[80, 60, 100, "cm"], [120, 90, 150, "cm"], [60, 45, 75, "cm"]] },
  MLN = { wirL:[[7, 9, 0, "m"], [4, 9, 0, "m"], [5, 8, 0, "m"], [3, 8, 0, "m"]], wirH:[[4, 0, 9, "m"], [5, 0, 9, "m"], [3, 0, 8, "m"]], ladU:[[1, 0, 5, "m"], [1, 0, 4, "m"], [2, 0, 7, "m"]], ladL:[[1, 4, 0, "m"], [2, 7, 0, "m"], [1, 3, 0, "m"]], scrD:[[8, 5, 0, "cm"], [9, 5, 0, "cm"], [7, 4, 0, "cm"]] },
  MDN = { ladU:[[1.5, 0, 6, "m"], [1.2, 0, 5, "m"], [1.4, 0, 5.5, "m"], [1.6, 0, 6.5, "m"]], ladL:[[1.2, 4.7, 0, "m"], [.8, 3.1, 0, "m"], [1.3, 5, 0, "m"]], wirL:[[3.5, 7.2, 0, "m"], [4.5, 8, 0, "m"], [2.8, 6.5, 0, "m"]], wirH:[[3.2, 0, 7.5, "m"], [4.5, 0, 9, "m"]], scrD:[[121, 68, 0, "cm"], [102, 58, 0, "cm"], [89, 50, 0, "cm"]], scrH:[[121, 0, 139, "cm"], [96, 0, 110, "cm"], [105, 0, 121, "cm"]], gatB:[[3.2, 1.4, 0, "m"], [2.7, 1.2, 0, "m"], [3.6, 1.3, 0, "m"]] };
const stW = (n, m, u) => m === 2 ? HYW([sq2(n[0]), sq2(n[1])], u) : SHW(sq2(n[2]), sq2(n[1 - m]), u), stS = (n, m) => { const k = [0, 1, 2].filter(i => i !== m).map(i => n[i]), hy = m === 2; return hy ? [[r6(k[0] + k[1]), "That is the way round the corner. The straight way is shorter. Square the sides first."], [r6(Math.abs(k[0] - k[1])), "Square each side first. Then join the areas."]] : [[r6(k[1] - k[0]), "That takes one side from the other. Square them first."], [r6(k[0] + k[1]), "That is longer than the longest side."]]; };
function fsStory(level){
  if(level === "sweet" && half()){ const [i, t, q, n, m, u] = pick(FXS), M = n[m]; return NUMQ(scQ({ tab:2, k:"st", l:"sweet", i }, { cat:"py-story", key:"fx" + i, q:`${t} ${q}`, start:"ra", stop:"eq", help:["ra", "hy", "eq"], land:"ln", only:["ra", "hy", "eq", "ln"], pic:"", calc:false, why:() => `${stW(n, m, u)} ${xx(M)}, so it is <b>${Lc(M, u)}</b>.` }), [Fn(M, { unit:u, al:"The length" }, stS(n, m).concat([[M * M, "That is the area of its square. How long is its side?"]]))], "@0@"); }
  const T = level === "sweet" ? SWN : level === "mild" ? MLN : MDN, k = pick(Object.keys(T)), Z = STY[k], r = pick(T[k]), u = r[3], m = Z.m, n = r.slice(0, 3); if(n.indexOf(0) < 0) n[m] = 0; const kn = [0, 1, 2].filter(i => i !== m), M2 = r6(m === 2 ? sq2(n[0]) + sq2(n[1]) : sq2(n[2]) - sq2(n[1 - m])), L = n.map(v => Lc(v, u)), low = lowL(level);
  const o = scQ({ tab:2, k:"st", l:"mild", i:-1, o:{ w:Z.w, n, u } }, { cat:"py-story", key:k + M2, q:`${Z.t(...L)} ${Z.q}`, start:low ? "ra" : "hy", stop:low ? "eq" : "hy", help:["ra", "hy", "eq"], land:"ln", only:["ra", "hy", "eq", "ln", "sn"], askW:"Stuck? See the triangle in the story.", pic:"", calc:level === "medium" });
  if(level === "sweet"){ const M = rt_(M2); return NUMQ(Object.assign(o, { calc:false, why:() => `${stW(n, m, u)} ${xx(M)}, so it is <b>${Lc(M, u)}</b>.` }), [Fn(M, { unit:u, al:"The length" }, stS(n, m).concat([[M * M, "That is the area of its square. How long is its side?"]]))], "@0@"); }
  if(level === "mild") return rootQ(Object.assign(o, { q:`${Z.t(...L)} ${Z.q} Answer exactly.`, calc:false, why:() => `${stW(n, m, u)} So it is exactly <b>${rC(M2, u)}</b>, a little ${sq2(Math.round(Math.sqrt(M2))) > M2 ? "less" : "more"} than ${Lc(Math.round(Math.sqrt(M2)), u)}.` }), M2, (m === 2 ? [[r6(n[0] + n[1]), "Under the root sign goes the area of the missing square: join the other two."]] : [[r6(sq2(n[2]) + sq2(n[1 - m])), "The longest side is known, so the missing square is a part of its square. Take away."]]), { u });
  if(isRt(M2) && !isInt(rt_(M2) * 10)) return null; const V = rd(Math.sqrt(M2), 1); return NUMQ(Object.assign(o, { q:`${Z.t(...L)} ${Z.q} Answer to 1 decimal place.`, calc:true, why:() => `${stW(n, m, u)} Its side is ${isRt(M2) ? "" : "about "}<b>${dpT(Math.sqrt(M2), 1)} ${u}</b>.` }), [Fn(V, { unit:u, al:"The length", dp:1 }, stS(n, m).concat([[M2, "That is the area of its square. How long is its side?"], [rd(Math.sqrt(kn.reduce((s, i) => s + sq2(n[i]), 0)), 1), "You joined the squares, and that is longer than the longest side. Take away."]]))], "@0@");
}
/* ---------- a story with a decision at the end ---------- */
function fsBuy(level){
  const w = pick(["lad", "gat", "door"]);
  if(w === "door"){ const D = pick([2.2, 2.4, 2.3]), ok = D < 2.247; return CH(scQ({ tab:2, k:"st", l:"med", i:17 }, { cat:"py-story", key:"dr" + D, q:`A round table top is ${Lc(D, "m")} across. The doorway is 0.8 m wide and 2.1 m high. Will the table top go through?`, start:"sk", stop:"sk", land:"ln", only:["sk", "eq", "ln"], askW:"Stuck? See the triangle in the story.", pic:"", calc:true, why:() => `From corner to corner, the doorway is ${NW(RAD("0.8² + 2.1²".replace(/²/g, "<sup>2</sup>")))}, about 2.25 m. The table top is ${nP(D)} m, so <b>${ok ? "it goes through if it is tilted" : "it won’t go through"}</b>.` }), ok ? [["Yes, if it is tilted"], ["No", "Which way across the doorway is the longest?"], ["Yes, any way up", `Standing straight up, it needs ${nP(D)} m, and the doorway is 2.1 m high.`]] : [["No"], ["Yes, if it is tilted", "How long is it from corner to corner of the doorway? Work it out."], ["Yes, any way up", `Standing straight up, it needs ${nP(D)} m, and the doorway is 2.1 m high.`]], 3); }
  const L = w === "lad", [a, b] = pick(L ? [[.9, 3.6], [1, 4], [.8, 3.2], [.7, 2.8]] : [[3, 1.2], [2.4, 1.2], [3.6, 1.2], [2.7, 1.1]]), S = L ? [3, 3.5, 4, 4.5] : [2.4, 3, 3.6, 4.2], c = Math.hypot(a, b), ok = S.find(v => v >= c), nx = S[S.indexOf(ok) + 1]; if(ok == null) return null;
  return CH(scQ({ tab:2, k:"st", l:"med", i:-1, o:{ w:L ? "ladder" : "gate", n:[a, b, 0], u:"m" } }, { cat:"py-story", key:"by" + a, q:L ? `A ladder has to reach ${Lc(b, "m")} up a wall, with its foot ${Lc(a, "m")} from the wall. Which is the shortest ladder that will do?` : `A gate is a rectangle, ${Lc(a, "m")} long and ${Lc(b, "m")} high. It needs a brace from corner to corner. Which is the shortest piece of timber that will do?`, row:true, start:"sk", stop:"sk", land:"ln", only:["sk", "eq", "ln"], askW:"Stuck? See the triangle in the story.", pic:"", calc:true, why:() => `${HYW([sq2(a), sq2(b)], "m")} Its side is about ${dpT(c, 2)} m. ${ok === S[0] ? "" : `${nP(S[S.indexOf(ok) - 1])} m is too short, so `}${ok === S[0] ? "The" : "the"} shortest that will do is <b>${Lc(ok, "m")}</b>.` }), S.map(v => v === ok ? [Lc(v, "m")] : [Lc(v, "m"), v < c ? "Too short. How long does it have to be?" : "It would do, but is there a shorter one?"]).sort((x, y) => x.length - y.length), 4);
}
/* ---------- make a right-angled triangle first ---------- */
const mrO = (mq, cat, key, q, o) => scQ(Object.assign({ tab:3 }, mq), Object.assign({ cat, key, q, start:"ct", stop:"ct", help:["ct"], land:"ln", only:["ct", "hf", "sd", "eq", "ln"], askW:"Stuck? See where the right-angled triangle is.", pic:"", calc:false }, o));
function fsRoof(level){
  const [s, w] = pick([[5, 8], [5, 6], [13, 24], [13, 10], [10, 12], [10, 16], [17, 16], [15, 24]]), h = Math.sqrt(s * s - w * w / 4), hw = w / 2; return NUMQ(mrO({ k:"is", l:"mild", s, w, z:0 }, "py-more", "is" + s + w, `A triangle has two equal sides of ${Lc(s)}, and its base is ${Lc(w)}. How high is it?`, { start:"ct", stop:"ct", why:() => `Cut it down the middle. Each half is a right-angled triangle with a base of ${Lc(hw)}. ${s * s} ${MINUS} ${hw * hw} = ${h * h}, so the height is <b>${Lc(h)}</b>.` }), [sideF(h, [[rd(Math.sqrt(Math.abs(s * s - w * w)), 1), "The right-angled triangle is only half of it, so its base is only half as long."], [s - hw, "Square them first."], [h * h, "That is the area of its square. How long is its side?"]])], "@0@");
}
function fsPosts(level){
  const [d, h, H] = pick([[12, 4, 9], [8, 3, 9], [4, 2, 5], [15, 3, 11], [6, 2, 10], [24, 5, 12]]), e = H - h, c = Math.hypot(d, e); return NUMQ(mrO({ k:"pl", l:"mild", d, h, H }, "py-more", "pl" + d, `Two posts stand ${Lc(d, "m")} apart on level ground. One is ${Lc(h, "m")} high, and the other is ${Lc(H, "m")} high. How long is a straight wire between their tops?`, { why:() => `A level line from the top of the short post makes a right-angled triangle, ${Lc(d, "m")} along and ${H} ${MINUS} ${h} = ${Lc(e, "m")} up. ${d * d} + ${e * e} = ${c * c}, so the wire is <b>${Lc(c, "m")}</b>.` }), [Fn(c, { unit:"m", al:"The length of the wire" }, [[rd(Math.hypot(d, H), 1), "The triangle starts at the top of the short post, not on the ground. How much higher is the tall post?"], [d + e, "That is the way round. The wire is straight, so it is shorter."], [d, "The wire slopes, so it is longer than the level line."]])], "@0@");
}
function fsWalk(level){
  const [a, b, c] = pick([[40, 30, 50], [80, 60, 100], [24, 7, 25], [12, 5, 13], [15, 8, 17], [20, 15, 25]]); return NUMQ(scQ({ tab:1, k:"wk", l:"sweet", a, b, p:0, w:rnd(0, 4) }, { cat:"py-more", key:"wk" + a, q:`A park is a rectangle, ${Lc(a, "m")} by ${Lc(b, "m")}. How much shorter is it to cut straight across than to walk round two of its sides?`, start:"ra", stop:"eq", help:["ra", "eq"], land:"sv", only:["ra", "eq", "ln", "sv"], pic:"", calc:false, why:() => `${a * a} + ${b * b} = ${c * c}, so the way across is ${Lc(c, "m")}. Round two sides is ${a} + ${b} = ${a + b} m. That is <b>${Lc(a + b - c, "m")}</b> further.` }), [Fn(a + b - c, { unit:"m", al:"How much shorter" }, [[c, "That is the way across. How much shorter is it than walking round?"], [a + b, "That is the way round. How long is the way across?"]])], "@0@");
}
function fsMap(level){
  const [a, b] = pick([[8, 6], [3, 4], [4, 3], [12, 5], [6, 8]]), c = Math.hypot(a, b), x0 = rnd(0, 13 - a), y0 = rnd(0, 9 - b), up = half(); return NUMQ(scQ({ tab:3, k:"gr", l:"sweet", P:[x0, up ? y0 : y0 + b], Q:[x0 + a, up ? y0 + b : y0] }, { cat:"py-more", key:"gr" + a, q:"Two towns, A and B, are on a map. Each square on the map is 1 km across. How far is it from A to B in a straight line?", start:"card", stop:"cr", help:["cr"], land:"ln", only:["cr", "sd", "eq", "ln"], pic:"", calc:false, why:() => `Go ${Lc(a, "km")} across and ${Lc(b, "km")} up or down: that makes a right angle. ${a * a} + ${b * b} = ${c * c}, so it is <b>${Lc(c, "km")}</b> straight there.` }), [Fn(c, { unit:"km", al:"The distance" }, [[a + b, "That is the way round the corner. The straight way is shorter."], [Math.max(a, b), "Slanted squares are longer than they look. Make a right-angled triangle."]])], "@0@");
}
function fsRhom(level){
  const [d, e, s] = pick([[24, 10, 13], [16, 12, 10], [30, 16, 17], [48, 14, 25], [32, 24, 20]]); return NUMQ(mrO({ k:"rh", l:"mild", d, e }, "py-more", "rh" + d, `The diagonals of a rhombus are ${Lc(d)} and ${Lc(e)}. They cross at right angles, and cut each other in half. How long is each side of the rhombus?`, { calc:true, why:() => `The diagonals make four right-angled triangles with shorter sides of ${Lc(d / 2)} and ${Lc(e / 2)}. ${d * d / 4} + ${e * e / 4} = ${s * s}, so each side is <b>${Lc(s)}</b>.` }), [sideF(s, [[2 * s, "Each triangle has only half of each diagonal."], [rd(Math.hypot(d, e), 1), "Each triangle has only half of each diagonal."], [d / 2 + e / 2, "Square them first, and then join the areas."]])], "@0@");
}
function fsBase(level){
  const [h, s, r] = pick([[12, 13, 15], [8, 10, 17], [12, 15, 20], [24, 25, 26], [8, 17, 10], [15, 17, 25]]), x = Math.sqrt(s * s - h * h), y = Math.sqrt(r * r - h * h); return NUMQ(mrO({ k:"hb", l:"med", h, s, r }, "py-more", "hb" + h + s, `The two sloping sides of a triangle are ${Lc(s)} and ${Lc(r)}. Its height is ${Lc(h)}, and the height lands on the base. How long is the base?`, { land:"to", only:["ct", "Leq", "Lln", "Req", "Rln", "to"], calc:true, why:() => `The height makes two right-angled triangles. ${s * s} ${MINUS} ${h * h} = ${x * x}, so one part is ${Lc(x)}. ${r * r} ${MINUS} ${h * h} = ${y * y}, so the other is ${Lc(y)}. The base is <b>${Lc(x + y)}</b>.` }), [sideF(x + y, [[x, "That is only one part of the base."], [y, "That is only one part of the base."], [Math.abs(x - y), "The height lands on the base, so the two parts go end to end."], [rd(Math.hypot(s, r), 1), "This triangle may not have a right angle. Use its height to make two that do."]])], "@0@");
}
function fsShare(level){
  const [p, q, r, s] = pick([[2, 3, 6, 7], [1, 2, 2, 3], [1, 4, 8, 9], [4, 4, 7, 9], [2, 6, 9, 11], [6, 6, 7, 11], [2, 5, 14, 15]]), S1 = p * p + q * q; return NUMQ(scQ({ tab:3, k:"tt", l:"med", n:[p, q, r] }, { cat:"py-more", key:"tt" + s + p, q:`The right angles are at B and C. AB = ${p} cm, BC = ${q} cm and CD = ${r} cm. How long is AD?`, start:"sh", stop:"sh", land:"ln", only:["sh", "s1", "nd", "s2", "ln"], pic:PY.two({ ab:Math.max(p, 2.2), bc:Math.max(q, 2.6), cd:Math.min(r, 6), lab:{ AB:{ t:`${p} cm`, c:"a" }, BC:{ t:`${q} cm`, c:"b" }, CD:{ t:`${r} cm` }, AD:{ t:"?", c:"u" } } }), calc:true, why:() => `The square on AC is ${p * p} + ${q * q} = ${S1} cm². There is no need to find AC. ${S1} + ${r * r} = ${s * s}, so AD is <b>${Lc(s)}</b>.` }), [sideF(s, [[rd(Math.sqrt(S1), 1), "That is AC. Now use triangle ACD."], [s * s, "That is the area of its square. How long is AD?"], [p + q + r, "That is the way round. Square the sides first."], [rd(Math.sqrt(q * q + r * r), 1), "BC isn’t a side of triangle ACD. Use the square on AC."]])], "@0@");
}
/* ---------- roots for sides ---------- */
function fsRoot(level){
  const hy = half(), A = pick(hy ? [[7, 9], [11, 25], [20, 16], [13, 36], [15, 49], [32, 4], [19, 81]] : [[16, 25], [9, 4], [36, 9], [4, 9], [49, 4], [25, 36], [81, 4]]), S = A[0] + A[1], M = Math.sqrt(hy ? S : A[0]), k = Math.sqrt(A[1]), t = turn();
  return NUMQ(msQ(MQT({ tab:2, k:"sr", l:"spicy", A, miss:hy ? 2 : 0 }, t), { cat:hy ? "py-fhyp" : "py-fshort", key:"rs" + S, q:`${hy ? `The shorter sides are ${rC(A[0])} and ${Lc(k)}. How long is the hypotenuse?` : `The hypotenuse is ${rC(S)}, and another side is ${Lc(k)}. How long is the third side?`}`, start:"sq", stop:"sq", land:"sd", only:["sq", "ar", "sd"], pic:sidesP(A, hy ? 2 : 0, t), calc:true, why:() => hy ? `The square on ${rC(A[0])} is ${A_(A[0])}: that is what the root sign means. ${A[0]} + ${A[1]} = ${S}, so the hypotenuse is <b>${Lc(M)}</b>.` : `The square on ${rC(S)} is ${A_(S)}: that is what the root sign means. ${S} ${MINUS} ${A[1]} = ${A[0]}, so the side is <b>${Lc(M)}</b>.` }), [sideF(M, [[hy ? A[0] + k : S - k, `The square on ${RAD(hy ? A[0] : S)} is ${hy ? A[0] : S}, but the other side has to be squared as well.`], [M * M, "That is the area of its square. How long is the side?"], hy ? [rd(Math.sqrt(A[0]) + k, 1), "That adds the sides. Join the areas."] : [rd(Math.sqrt(S) - k, 1), "That takes the sides away. Take the areas away."]])], "@0@");
}
function fsIso(level){
  if(half()){ const S = pick([4, 6, 8, 10, 12, 14]), M = S * S / 2; return rootQ(msQ({ tab:2, k:"ts", l:"spicy", S }, { cat:"py-exact", key:"is" + S, q:`A right-angled triangle has two equal sides, and its hypotenuse is ${Lc(S)}. How long is each of the equal sides, exactly?`, start:"eq", stop:"eq", land:"sd", only:["eq", "hv", "sd"], pic:"", calc:false, why:() => `The square on the hypotenuse is ${A_(S * S)}. The other two are equal, so each one is half of it: ${A_(M)}. Each side is <b>${rC(M)}</b>.` }), M, [[S / 2, "Half of the hypotenuse is a length. Share the <b>area</b> of its square instead."], [S * S, "That is the whole of the biggest square. Share it between the two."], [2 * S * S, "The two equal squares are each smaller than the biggest one."]]); }
  const b = pick([3, 6, 9, 12]), M = b * b / 3; return rootQ(msQ({ tab:2, k:"db", l:"spicy", b }, { cat:"py-exact", key:"db" + b, q:`In a right-angled triangle, the hypotenuse is twice as long as the shortest side. The third side is ${Lc(b)}. How long is the shortest side, exactly?`, start:"fr", stop:"fr", land:"sd", only:["fr", "th", "ar", "sd"], pic:"", calc:false, why:() => `Twice as long means 4 times the area. So the ${b * b} cm² square is as big as 3 of the smallest squares, and each of those is ${b * b} ÷ 3 = ${A_(M)}. The side is <b>${rC(M)}</b>.` }), M, [[b * b, "That is the square on the third side. How many of the smallest squares would fill it?"], [b * b / 4, "The biggest square is 4 of the smallest ones. One of them is the smallest itself, so how many are left for the third side?"], [b * b / 2, "Twice as long means 4 times the area, not twice."]]);
}
/* ---------- longer stories ---------- */
function fsSlip(level){
  const [c, f, g] = pick([[6.5, 2.5, 3.9], [5, 1.4, 3], [10, 2.8, 6], [5, 3, 4], [6.5, 3.9, 5.2], [2.5, .7, 1.5]]), h1 = r6(Math.sqrt(c * c - f * f)), h2 = r6(Math.sqrt(c * c - g * g)), an = r6(h1 - h2); return NUMQ(scQ({ tab:2, k:"sl", l:"spicy", c, f, g }, { cat:"py-story", key:"sl" + c + f, q:`A ladder ${Lc(c, "m")} long leans on a wall, with its foot ${Lc(f, "m")} from the wall. The foot slips out until it is ${Lc(g, "m")} from the wall. How far does the top slip down?`, start:"t1", stop:"t1", land:"df", only:["t1", "mv", "t2", "df"], askW:"Stuck? See the ladder before it slips.", pic:"", calc:true, why:() => `Before: ${nP(sq2(c))} ${MINUS} ${nP(sq2(f))} = ${nP(sq2(h1))}, so it reaches ${Lc(h1, "m")}. After: ${nP(sq2(c))} ${MINUS} ${nP(sq2(g))} = ${nP(sq2(h2))}, so it reaches ${Lc(h2, "m")}. The top slips <b>${Lc(an, "m")}</b>.` }), [Fn(an, { unit:"m", al:"How far the top slips" }, [[r6(g - f), "That is how far the foot moved. The top doesn’t move the same distance."], [h1, "That is how far up it was at first. How far up is it after it slips?"], [h2, "That is how far up it is after it slips. How far up was it at first?"]])], "@0@");
}
function fsTree(level){
  const [a, b, t] = pick([[4, 3, 8], [12, 5, 18], [8, 6, 16], [6, 2.5, 9], [2.4, 1, 3.6], [3.6, 1.5, 5.4], [15, 8, 25]]); return NUMQ(scQ({ tab:2, k:"br", l:"spicy", a, b }, { cat:"py-story", key:"br" + a, q:`A tree snaps ${Lc(b, "m")} above level ground. The top part stays joined, and its tip touches the ground ${Lc(a, "m")} from the foot of the tree. How tall was the tree?`, start:"ra", stop:"ra", land:"to", only:["ra", "eq", "ln", "to"], askW:"Stuck? See the triangle in the story.", pic:"", calc:true, why:() => `${nP(sq2(a))} + ${nP(sq2(b))} = ${nP(sq2(t - b))}, so the part that fell is ${Lc(r6(t - b), "m")} long. The tree was ${nP(b)} + ${nP(r6(t - b))} = <b>${Lc(t, "m")}</b>.` }), [Fn(t, { unit:"m", al:"The height of the tree" }, [[r6(t - b), "That is only the part that fell. What is still standing?"], [r6(a + b), "Square the two sides first, to find the part that fell."]])], "@0@");
}
function fsRide(level){
  const [u, v, t, c] = pick([[20, 15, 2, 50], [12, 9, 2, 30], [16, 12, 1.5, 30], [24, 10, 2, 52], [15, 8, 2, 34], [12, 5, 3, 39]]), [x, y] = two2(); return NUMQ(scQ({ tab:2, k:"ap", l:"spicy", v:[u, v], t, w:rnd(0, 4) }, { cat:"py-story", key:"ap" + u, q:`${x} rides east from a crossroads at ${u} km/h, and ${y} rides north at ${v} km/h. How far apart are they after ${nP(t)} hours, in a straight line?`, start:"d1", stop:"d1", help:["d1"], land:"ln", only:["d1", "eq", "ln"], askW:"Stuck? See the triangle in the story.", pic:"", calc:true, why:() => `${x} has gone ${Lc(u * t, "km")}, and ${y} has gone ${Lc(v * t, "km")}, at right angles. ${sq2(u * t)} + ${sq2(v * t)} = ${c * c}, so they are <b>${Lc(c, "km")}</b> apart.` }), [Fn(c, { unit:"km", al:"The distance between them" }, [[(u + v) * t, "That is the way round, by the crossroads. The straight way is shorter."], [r6(c / t), "That is after 1 hour."]])], "@0@");
}
function fsRod(level){
  const [l, w, h, d] = pick([[12, 4, 3, 13], [6, 3, 2, 7], [8, 4, 1, 9], [9, 6, 2, 11], [12, 9, 8, 17], [6, 6, 3, 9], [15, 10, 6, 19]]); return NUMQ(scQ({ tab:3, k:"bx", l:"spicy", L:l, w, h }, { cat:"py-more", key:"bx" + d, q:`A box is ${l} cm long, ${w} cm wide and ${h} cm high inside. How long is the longest straight rod that fits in it?`, start:"gs", stop:"gs", land:"ln", only:["gs", "fl", "up", "sq", "ln"], askW:"Stuck? See where the rod goes.", pic:"", calc:true, why:() => `Across the bottom, the square is ${l * l} + ${w * w} = ${l * l + w * w}. Stand a second triangle on that line: ${l * l + w * w} + ${h * h} = ${d * d}. So the rod is <b>${Lc(d)}</b>.` }), [sideF(d, [[rd(Math.hypot(l, w), 1), "That one lies flat on the bottom. Can one end go up into a top corner?"], [l, "It doesn’t have to lie along an edge."], [l + w + h, "That goes along three edges. The rod is straight."]])], "@0@");
}
function fsEarly(level){
  const [a, b, h] = pick([[2, 6, 10], [3, 5, 9], [1, 6, 9], [2, 5, 8], [4, 5, 11], [3, 7, 12]]), X = a * a + b * b, Y = h * h - X, v = rd(Math.sqrt(Y), 1), w = rd(Math.sqrt(h * h - sq2(rd(Math.sqrt(X), 1))), 1); return NUMQ({ cat:"py-more", key:"er" + h, q:`The right angles are at B and C. AB = ${a} cm, BC = ${b} cm and AD = ${h} cm. How long is CD, to 1 decimal place?`, pic:PY.two({ ab:Math.max(a, 2.4), bc:Math.max(b, 3), cd:5, lab:{ AB:{ t:`${a} cm`, c:"a" }, BC:{ t:`${b} cm`, c:"b" }, AD:{ t:`${h} cm` }, CD:{ t:"?", c:"u" } } }), calc:true, why:() => `The square on AC is ${a * a} + ${b * b} = ${X} cm². Keep it as an area. AD is the hypotenuse of triangle ACD, so ${h * h} ${MINUS} ${X} = ${Y}, and CD is about <b>${dpT(Math.sqrt(Y), 1)} cm</b>.` }, [sideF(v, [w !== v ? [w, "Very close. AC was rounded too soon. Keep the square on it, and round only at the end."] : null, [rd(Math.sqrt(h * h + X), 1), "AD faces the right angle at C, so it is the hypotenuse. Take away."], [rd(Math.sqrt(X), 1), "That is AC. Now use triangle ACD."]].filter(Boolean), { dp:1 })], "@0@");
}
/* ---------- tap the first line that goes wrong ---------- */
const sg = v => vs(v, 4), WL = {
  dbl:(a, b) => [`x^2 = ${a}^2 + ${b}^2`, [`x^2 = ${2 * a} + ${2 * b}`, `The sides were doubled. ${a} × ${a} = ${a * a}, and ${b} × ${b} = ${b * b}.`], `x^2 = ${2 * a + 2 * b}`, `x is about ${d1(Math.sqrt(2 * a + 2 * b))}`],
  hlf:(a, b) => [`x^2 = ${a}^2 + ${b}^2`, `x^2 = ${a * a} + ${b * b}`, `x^2 = ${a * a + b * b}`, [`x = ${sg((a * a + b * b) / 2)}`, "The area was halved. The side is its square root."]],
  add:(a, b) => [`x^2 = ${a}^2 + ${b}^2`, [`x^2 = ${a + b}^2`, "The sides were joined before they were squared. Only the areas join."], `x^2 = ${(a + b) ** 2}`, `x = ${a + b}`],
  par:(a, b) => [`x^2 = ${a}^2 + ${b}^2`, `x^2 = ${a * a} + ${b * b}`, [`x = ${a} + ${b}`, "The root was taken of each part. Join the areas first: it is the root of the total."], `x = ${a + b}`],
  opp:(c, a) => [[`x^2 = ${c}^2 + ${a}^2`, `The ${c} cm side is the hypotenuse, so its square is the biggest. Take the other one away.`], `x^2 = ${c * c} + ${a * a}`, `x^2 = ${c * c + a * a}`, `x is about ${d1(Math.hypot(c, a))}`],
  hls:(c, a) => [`x^2 = ${c}^2 ${MINUS} ${a}^2`, `x^2 = ${c * c} ${MINUS} ${a * a}`, `x^2 = ${c * c - a * a}`, [`x = ${sg((c * c - a * a) / 2)}`, "The area was halved. The side is its square root."]],
  sub:(c, a) => [`x^2 = ${c}^2 ${MINUS} ${a}^2`, [`x^2 = ${c - a}^2`, "The sides were taken away before they were squared. Square first."], `x^2 = ${(c - a) ** 2}`, `x = ${c - a}`]
};
function fsLine(level){
  const hy = half(), k = pick(hy ? level === "mild" ? ["dbl", "hlf", "add"] : ["par", "hlf", "add", "dbl"] : level === "mild" ? ["opp", "hls"] : ["opp", "sub", "hls"]), [p, q] = hy ? pick([[5, 7], [4, 6], [6, 7], [5, 8], [7, 4]]) : pick([[9, 5], [8, 3], [10, 7], [9, 4], [7, 5]]), L = WL[k](p, q), at = L.findIndex(Array.isArray), T = L.map(z => Array.isArray(z) ? z[0] : z), W = L[at][1], M = hy ? p * p + q * q : p * p - q * q, who = nm1();
  return PKQ({ cat:"py-fwork", key:"ln" + k, q:`${hy ? hyT(p, q) : shT(p, q)} ${who} works out the ${hy ? "hypotenuse" : "third side"}, ${it_("x")} cm. Tap the first line that is wrong.`, pic:"", why:() => `${W} It should end with ${NW(`${it_("x")} = ${rH(M)}`)}${isRt(M) ? "" : `, about ${d1(Math.sqrt(M))}`}.` }, { G:linePk(T), sol:[at], what:["line", "lines"], how:"Tap one line.", one:true, big:1.15, none:"Tap one of the lines first.", chk:on => on[0] === at ? true : on[0] < at ? "Nothing is wrong with that line." : "That line follows from the one above it. Something went wrong before it." });
}
/* ---------- somebody made a mistake ---------- */
const FSM = {
  add:() => { const [a, b, c] = pick([[3, 4, 5], [6, 8, 10], [5, 12, 13]]); return { q:`The shorter sides are ${a} cm and ${b} cm, so the hypotenuse is ${a + b} cm.`, pic:triP({ a, b, sl:[`${a} cm`, `${b} cm`, "?"], u:2 }), L:[["The sides were added. It is the areas of the squares that join."], [`They should have been taken away: ${Math.abs(b - a)} cm.`, "The hypotenuse is the longest side."], ["You can’t find it without measuring.", "The squares tell you."]], w:`${a * a} + ${b * b} = ${c * c}, so the hypotenuse is <b>${Lc(c)}</b>. The way round the corner, ${a + b} cm, is longer.` }; },
  stop:() => { const [a, b, c] = pick([[3, 4, 5], [6, 8, 10], [5, 12, 13]]); return { q:`${a * a} + ${b * b} = ${c * c}, so the hypotenuse is ${c * c} cm.`, pic:triP({ a, b, sl:[`${a} cm`, `${b} cm`, "?"], u:2 }), L:[[`${c * c} is the area of its square. The side still has to be found.`], [`${a * a} + ${b * b} isn’t ${c * c}.`, "The sum is right."], [`It should be ${b * b} ${MINUS} ${a * a}.`, "The missing square is the biggest, so joining is right."]], w:`Which number times itself makes ${c * c}? The hypotenuse is <b>${Lc(c)}</b>.` }; },
  half:() => { const [a, b, c] = pick([[3, 4, 5], [6, 8, 10], [5, 12, 13], [8, 15, 17]]), hf = nP(c * c / 2); return { q:`The missing square is ${c * c} cm², so its side is ${hf} cm.`, L:[["The area was halved. Which number times itself makes it?"], ["It should have been divided by 4.", "That works for the distance round it, not for its area."], ["Its side should be doubled.", `Then it would be even longer. Try ${hf} × ${hf}.`]], w:`${xx(c)}, so its side is <b>${Lc(c)}</b>.` }; },
  long:() => { const [c, a] = pick([[10, 6], [13, 5], [9, 5], [8, 3]]), w = d1(Math.hypot(c, a)), M = c * c - a * a; return { q:`The hypotenuse is ${c} cm and another side is ${a} cm. So the third side is about ${w} cm.`, pic:sidesP([a * a, M], 1), L:[["The third side came out longer than the hypotenuse. The squares were joined, not taken away."], ["It should have been written with a root sign.", "That wouldn’t help. Compare it with the hypotenuse."], ["The two sides should have been added.", `That gives ${a + c} cm, even longer than the hypotenuse.`]], w:`${c * c} ${MINUS} ${a * a} = ${M}, so the third side is <b>${rC(M)}</b>${isRt(M) ? "" : `, about ${d1(Math.sqrt(M))} cm`}.` }; },
  exact:() => { const [a, b] = pick([[4, 5], [5, 6], [2, 3], [3, 7]]), M = a * a + b * b, v = d1(Math.sqrt(M)); return { q:`The hypotenuse is exactly ${v} cm.`, pic:sidesP([a * a, b * b], 2), L:[[`${v} was rounded. Exactly, it is ${rC(M)}.`], [`${M} isn’t the area of its square.`, `${a * a} + ${b * b} = ${M}, so it is.`], ["A side can’t be a decimal.", "It can. But is this one exact?"]], w:`${v} × ${v} = ${nP(sq2(+v))}, not ${M}. So ${v} cm is close, and <b>${rC(M)}</b> is exact.` }; },
  parts:() => { const [a, b] = pick([[4, 5], [5, 7], [3, 5]]), M = a * a + b * b; return { q:`${NW(`${it_("x")} = ${RAD(`${a * a} + ${b * b}`)}`)}, so ${NW(`${it_("x")} = ${a} + ${b} = ${a + b}`)}.`, L:[["The root was taken of each part. It is the root of the total."], [`${RAD(a * a)} isn’t ${a}.`, `${xx(a)}, so it is.`], ["It should be a take-away.", "Nothing says which side is missing. Look at the working."]], w:`${a * a} + ${b * b} = ${M} first. So ${NW(`${it_("x")} = ${RAD(M)}`)}, about <b>${d1(Math.sqrt(M))}</b>.` }; },
  isos:() => { const [s, w] = pick([[5, 6], [13, 10], [10, 12], [17, 16]]), h = Math.sqrt(s * s - w * w / 4); return { q:`Two sides of this triangle are ${s} cm, and the base is ${w} cm. Its height is ${NW(`${RAD(`${s * s} ${MINUS} ${w * w}`)} cm`)}.`, L:[["The right-angled triangle has only half of the base."], ["The squares should have been joined.", `The ${s} cm side faces the right angle, so taking away is right.`], ["This triangle has no height.", "Every triangle has a height. Where does it land?"]], w:`Half of the base is ${w / 2} cm. ${s * s} ${MINUS} ${w * w / 4} = ${h * h}, so the height is <b>${Lc(h)}</b>.` }; },
  which:() => { const [a, b] = pick([[3, 4], [6, 8], [5, 12]]), c = Math.hypot(a, b), M = b * b - a * a; return { q:`Two sides of a right-angled triangle are ${a} cm and ${b} cm, so the third side has to be ${c} cm.`, L:[[`The ${b} cm side could be the hypotenuse.`], [`${a * a} + ${b * b} isn’t ${c * c}.`, "The sum is right."], ["Two sides aren’t enough to find the third.", "They are, once you know which one faces the right angle."]], w:`If ${a} cm and ${b} cm are the shorter sides, the third is ${Lc(c)}. If ${b} cm is the hypotenuse, the third side is <b>${rC(M)}</b>, about ${d1(Math.sqrt(M))} cm.` }; }
};
const fsMis = misQ("py-fmis", FSM, { sweet:["add", "stop", "half"], mild:["long", "stop", "exact", "half"], medium:["long", "exact", "parts"], spicy:["parts", "isos", "which"] });
const FS_PLAN = () => ({
  sweet:[fsArea, fsSetH, fsStory, fsArea, fsSetS, fsHyp, fsSense, fsShort, or2(fsMap, fsWalk), fsMis],
  mild:[fsArea, fsExact, fsStory, fsBtw, fsSetS, or2(fsRoof, fsPosts), fsExact, fsSense, fsLine, fsMis],
  medium:[fsWhich, fsEqn, fsDec, fsStory, fsSense, or2(fsRhom, fsShare), fsBuy, fsDec, fsLine, fsMis],
  spicy:[fsRoot, or2(fsSlip, fsTree), fsIso, or2(fsBase, fsShare), fsWhich, fsRod, or2(fsRide, fsEarly), fsLine, fsRoot, fsMis]
});
/* =====================================================================
   RIGHT-ANGLED? Test a corner with three squares. The two smaller ones
   together are too small, too big, or just right. When they are just
   right, the corner between them is a right angle.
   ===================================================================== */
const S3Q = L => L.map(v => sq2(v)), RAK = { w:[[4, 5, 8], [5, 6, 9], [4, 6, 9], [3, 6, 8], [5, 7, 10], [3, 5, 7]], n:[[5, 6, 7], [6, 7, 8], [5, 7, 8], [7, 8, 9], [6, 6, 7], [4, 5, 6]], r:[[6, 8, 10], [5, 12, 13], [3, 4, 5], [9, 12, 15], [8, 15, 17]] }, NEAR = [[4, 7, 8, "n"], [8, 9, 12, "n"], [4, 8, 9, "w"], [7, 11, 13, "n"], [6, 7, 9, "n"], [5, 7, 9, "w"], [6, 9, 11, "w"], [7, 9, 11, "n"], [8, 12, 14, "n"]];
const KNDW = { r:"a right angle", w:"wider than a right angle", n:"narrower than a right angle" }, KNDF = { r:"just right", w:"too small", n:"too big" }, kdOf = L => { const d = r6(sq2(L[0]) + sq2(L[1]) - sq2(L[2])); return Math.abs(d) < 1e-9 ? "r" : d < 0 ? "w" : "n"; }, cms = (L, u) => { const T = L.map(v => Lc(v, u)); return `${T[0]}, ${T[1]} and ${T[2]}`; };
const trQ = (level, L, t, o) => crQ(MQT({ tab:1, k:"tr", l:level === "sweet" ? "sweet" : "mild", z:shuffle(S3Q(L)) }, t), Object.assign({ start:"lo", stop:"lo", help:["lo"], land:"so", only:["lo", "sq", "cp", "so"], pic:"" }, o)), CTN = [25, -30, 115, 150, 205, -65, 40], ctn = () => ({ r:pick(CTN), fl:half() });
const tstW = (L, u) => { const [a, b, c] = L, k = kdOf(L); return `${nP(sq2(a))} + ${nP(sq2(b))} = ${nP(r6(sq2(a) + sq2(b)))}, and the biggest square is ${nP(sq2(c))} ${u || "cm"}². The two smaller ones are <b>${KNDF[k]}</b>`; };
const sumF = (L, u) => Fn(r6(sq2(L[0]) + sq2(L[1])), { unit:`${u || "cm"}²`, w:"sm" }, [[r6(L[0] + L[1]), "Those are the sides. Square each one first, and then join them."], [r6(2 * L[0] + 2 * L[1]), "A square’s area is its side times itself, not times 2."], [r6(sq2(L[0]) + sq2(L[2])), "The biggest square goes on its own. Join the other two."], [r6(sq2(L[1]) + sq2(L[2])), "The biggest square goes on its own. Join the other two."], [r6((L[0] + L[1]) ** 2), "Square each one first, and then join them."]]), bigF = (L, u) => Fn(sq2(L[2]), { unit:`${u || "cm"}²`, w:"sm" }, [[r6(2 * L[2]), `${nP(L[2])} × ${nP(L[2])}, not ${nP(L[2])} × 2.`]]);
const kindR = (L, lab) => { const k = kdOf(L), S = nP(r6(sq2(L[0]) + sq2(L[1]))), B = nP(sq2(L[2])), m = `Compare ${S} with ${B}. ${k === "r" ? "They match exactly." : k === "w" ? "The two smaller squares are too small, so the third side is longer than a right angle needs." : "The two smaller squares are too big, so the third side is shorter than a right angle needs."}`; return rowOrd(lab || "So that corner is", ["w", "r", "n"].map(z => [KNDW[z], m]), ["w", "r", "n"].indexOf(k)); };
/* ---------- which side goes on its own? ---------- */
function raLong(level){
  const L = pick(RAK.r.concat(RAK.n.slice(0, 3), [[7, 24, 25], [20, 21, 29]])), z = shuffle(L), sq = half();
  return CH(crQ({ tab:1, k:"tr", l:"mild", z:S3Q(z), r:0, fl:false }, { cat:"py-clong", key:"lg" + L[2] + sq, q:sq ? `You are testing a triangle with sides of ${cms(z)}. Which square goes on its own?` : `A triangle has sides of ${cms(z)}. If one corner is a right angle, which side does it face?`, row:true, start:"card", stop:"card", land:"lo", only:["lo", "sq"], pic:"", why:() => `Only the longest side can face a right angle, because its square is made of both of the others. So it is <b>${sq ? `the square on the ${L[2]} cm side` : Lc(L[2])}</b>.` }), [L[2], L[1], L[0]].map((v, i) => i ? [sq ? `The one on the ${v} cm side` : Lc(v), `${v} cm isn’t the longest side. The biggest square goes on its own.`] : [sq ? `The one on the ${v} cm side` : Lc(v)]), 3);
}
/* ---------- too small, too big, just right ---------- */
function raKind(level){
  const L = pick(level === "sweet" ? RAK[pick(["w", "n", "r"])] : half() ? NEAR.map(z => z.slice(0, 3)) : RAK[pick(["w", "n", "r"])]), z = shuffle(L), t = level === "sweet" ? SWT : ctn();
  return FORMQ(trQ(level, L, t, { cat:"py-ckind", key:"kd" + L.join(""), q:`A triangle has sides of ${cms(z)}. What sort of corner is between the two shorter sides?`, why:() => `${tstW(L)}, so the corner is <b>${KNDW[kdOf(L)]}</b>.` }), [rowF("The two smaller squares together", sumF(L)), rowF("The biggest square", bigF(L)), kindR(L)]);
}
/* the areas are given */
function raArea(level){
  const L = pick(RAK[pick(["w", "n", "r", "r"])]), A = S3Q(L), k = kdOf(L), W = { r:["A right angle"], w:["Wider than a right angle"], n:["Narrower than a right angle"] }, y = `${A[0]} + ${A[1]} = ${A[0] + A[1]}, and the biggest is ${A[2]}.`;
  return CH(trQ("sweet", L, SWT, { cat:"py-ctest", key:"ar" + A[2] + A[0], q:`The squares on the sides of a triangle are ${A_(A[0])}, ${A_(A[1])} and ${A_(A[2])}. What is the corner between the two smaller ones?`, start:"card", stop:"card", land:"cp", why:() => `${y} The two smaller ones are ${KNDF[k]}, so the corner is <b>${KNDW[k]}</b>.` }), [W[k]].concat(["r", "w", "n"].filter(z => z !== k).map(z => [W[z][0], `${y} ${z === "r" ? "For a right angle they have to match exactly." : k === "r" ? "They match exactly." : "Think of the corner opening. Does the biggest square grow, or shrink?"}`])), 3);
}
/* ---------- the whole test, with yes or no ---------- */
const DEC3 = [[1.5, 2, 2.5], [2.5, 6, 6.5], [1.6, 3, 3.4], [2, 4.8, 5.2], [1.5, 3.6, 3.9], [2.4, 3.2, 4], [1.4, 4.8, 5]], DECN = [[1.5, 2.5, 3], [2.4, 3.5, 4.2], [3.1, 4.2, 5.2], [2.2, 3.8, 4.4], [1.8, 2.6, 3.2], [4.5, 5.5, 7.1]];
function raTest(level){
  if(level === "spicy"){
    const [A, ok] = pick([[[7, 9, 16], 1], [[5, 11, 16], 1], [[13, 36, 49], 1], [[8, 17, 25], 1], [[6, 10, 15], 0], [[5, 20, 25], 1], [[7, 18, 26], 0], [[3, 8, 11], 1], [[12, 13, 24], 0], [[10, 25, 36], 0]]), z = shuffle(A), S = A[0] + A[1]; return FORMQ({ cat:"py-ctest", key:"su" + A.join(""), q:`A triangle has sides of ${rC(z[0])}, ${rC(z[1])} and ${rC(z[2])}. Does it have a right angle?`, pic:"", calc:true, why:() => `A root sign asks for the side of a square, so the three squares are ${A.join(", ")} cm². ${A[0]} + ${A[1]} = ${S}${ok ? ", exactly the biggest one, so <b>there is a right angle</b>" : `, not ${A[2]}, so <b>there is no right angle</b>`}.` }, [rowF("The two smaller squares together", Fn(S, { unit:"cm²", w:"sm" }, [[r6(A[0] + A[2]), "The biggest square goes on its own."], [r6(A[1] + A[2]), "The biggest square goes on its own."], [A[0] * A[0] + A[1] * A[1], "The square on a side of √n cm is n cm²."]])), rowF("The biggest square", Fn(A[2], { unit:"cm²", w:"sm" }, [])), rowYN("So is there a right angle?", ok, ok ? `${S} and ${A[2]} match exactly.` : `${S} and ${A[2]} are close, but they don’t match.`)]);
  }
  const L = level === "mild" ? pick(half() ? [[7, 24, 25], [8, 15, 17], [12, 16, 20], [20, 21, 29]].slice(0, 3) : NEAR.map(z => z.slice(0, 3))) : pick(half() ? DEC3 : DECN), k = kdOf(L), z = shuffle(L), ok = k === "r";
  return FORMQ(trQ("mild", L, ctn(), { cat:"py-ctest", key:"ts" + L.join(""), calc:level === "medium", q:`A triangle has sides of ${cms(z)}. Does it have a right angle?`, start:"lo", stop:"lo", why:() => `${tstW(L)}, so ${ok ? "<b>there is a right angle</b>, facing the longest side" : "<b>there is no right angle</b>"}.` }), [rowF("The two smaller squares together", sumF(L)), rowF("The biggest square", bigF(L)), rowYN("So is there a right angle?", ok, `${nP(r6(sq2(L[0]) + sq2(L[1])))} and ${nP(sq2(L[2]))} ${ok ? "match exactly." : "don’t match. Close isn’t enough."}`)]);
}
/* ---------- make it right ---------- */
function raFix(level){
  const L = pick(RAK.w.concat(NEAR.map(z => z.slice(0, 3)))), M = L[0] * L[0] + L[1] * L[1]; if(isRt(M)) return null;
  return rootQ(trQ("mild", L, ctn(), { cat:"py-ckind", key:"fx" + M + L[2], q:`A triangle has sides of ${cms(L)}, and no right angle. Keep the two shorter sides. How long does the longest side have to be to make a right angle, exactly?`, start:"sq", stop:"sq", land:"fx", only:["lo", "sq", "cp", "fx"], calc:false, why:() => `For a right angle, the third square is as big as the other two together: ${L[0] * L[0]} + ${L[1] * L[1]} = ${M}. So the side has to be <b>${rC(M)}</b>, about ${d1(Math.sqrt(M))} cm.` }), M, [[L[2] * L[2], "That is its square now, and it doesn’t fit. What do the other two make?"], [L[0] + L[1], "Those are the sides. Under the root sign goes the area."]]);
}
/* ---------- two cards that join ---------- */
function crdPk(C){ const w = 84, g = 14, W = C.length * (w + g) - g + 16; return { W, H:w + 18, bg:"", C:C.map((v, i) => ({ x:8 + i * (w + g), y:8, w, h:w, r:9, al:`the card ${v}` })), top:i => txG(8 + i * (w + g) + w / 2, 8 + w / 2 + 9, String(C[i]), 27, "#0f172a", "middle") }; }
function raPair(level){
  const C = shuffle(pick(level === "sweet" ? [[9, 16, 36, 49], [36, 64, 16, 49], [9, 16, 25, 64], [25, 144, 36, 49], [16, 9, 81, 4], [64, 36, 25, 81]] : [[81, 144, 49, 25, 100], [64, 225, 100, 36, 121], [144, 256, 81, 49, 169], [49, 576, 100, 36, 121], [81, 1600, 64, 144, 49]])), P = []; C.forEach((v, i) => C.slice(i + 1).forEach(w => { if(isInt(Math.sqrt(v + w))) P.push([v, w]); })); if(!P.length) return null; const [p, q] = P[0].slice().sort((x, y) => x - y), S = p + q;
  return PKQ({ cat:"py-triad", key:"pr" + S, q:"Every card is a square number. Tap two that join to make <b>another</b> square number.", pic2:areasP([p, q]).replace("null", ""), why:() => P.map(z => { const [p, q] = z.slice().sort((x, y) => x - y), S = p + q; return `${p} + ${q} = ${S}, and ${S} = ${Math.sqrt(S)} × ${Math.sqrt(S)}. So a triangle with sides of ${Math.sqrt(p)}, ${Math.sqrt(q)} and ${Math.sqrt(S)} has a right angle: <b>${Math.sqrt(p)}, ${Math.sqrt(q)}, ${Math.sqrt(S)}</b> is a Pythagorean triad.`; }).join(`<br>Another pair works too. `) }, { G:crdPk(C), sol:[C.indexOf(p), C.indexOf(q)], what:["card", "cards"], how:"Tap two cards.", uniq:false, max:2, big:1.1, none:"Tap two cards first.", chk:on => { if(on.length !== 2) return { invalid:"Tap two cards." }; const s = C[on[0]] + C[on[1]]; return isInt(Math.sqrt(s)) ? true : `${C[on[0]]} + ${C[on[1]]} = ${s}, and that isn’t a square number: ${flr(s)} × ${flr(s)} = ${flr(s) ** 2}, and ${flr(s) + 1} × ${flr(s) + 1} = ${(flr(s) + 1) ** 2}.`; } });
}
/* ---------- is it a triad? ---------- */
function raTriad(level){
  const Y = shuffle(level === "sweet" ? [[3, 4, 5], [6, 8, 10], [5, 12, 13]] : [[8, 15, 17], [9, 12, 15], [7, 24, 25], [5, 12, 13], [20, 21, 29], [12, 16, 20]]).slice(0, 2), N = shuffle(level === "sweet" ? [[4, 5, 6], [2, 3, 4], [5, 6, 7], [3, 5, 6]] : [[7, 8, 10], [9, 10, 13], [6, 9, 11], [10, 11, 15], [8, 9, 12]]).slice(0, level === "medium" ? 1 : 2), D = level === "medium" ? [pick(DEC3)] : [];
  const L = shuffle(Y.map(v => [v, 1, `${v[0] ** 2} + ${v[1] ** 2} = ${v[2] ** 2}, and ${xx(v[2])}.`]).concat(N.map(v => [v, 0, `${v[0] ** 2} + ${v[1] ** 2} = ${v[0] ** 2 + v[1] ** 2}, but ${xx(v[2])}.`]), D.map(v => [v, 0, "It makes a right angle, but a triad is three <b>whole</b> numbers."])));
  return SORTQ({ cat:"py-triad", key:"tr", keep:true, q:"Three whole numbers are a Pythagorean triad when the two smaller squares join to make the biggest. Which of these are triads?", nudge:"Square all three. Do the two smaller ones make the biggest?", why:() => whyN(L.map(z => z[2])) }, L.map(z => [NW(z[0].map(nP).join(", ")), z[1] ? "y" : "n"]), [["y", "A triad"], ["n", "Not a triad"]]);
}
/* ---------- finish the triad ---------- */
function raComp(level){
  const [n, m] = pick(level === "mild" ? [[[8, 15, 17], 2], [[5, 12, 13], 0], [[9, 12, 15], 2], [[12, 16, 20], 2], [[9, 12, 15], 1], [[6, 8, 10], 0]] : [[[20, 21, 29], 2], [[9, 40, 41], 2], [[12, 35, 37], 2], [[11, 60, 61], 0], [[9, 40, 41], 0], [[7, 24, 25], 0], [[28, 45, 53], 2], [[8, 15, 17], 0]]), kn = [0, 1, 2].filter(i => i !== m).map(i => n[i]), M = n[m], z = n.slice(); z[m] = 0;
  return NUMQ(crQ({ tab:2, k:"mi", l:"med", n:z }, { cat:"py-tcomp", key:"cm" + n[2] + m, q:m === 2 ? `The two smaller numbers of a Pythagorean triad are ${kn[0]} and ${kn[1]}. What is the biggest?` : `The biggest number of a Pythagorean triad is ${kn[1]}, and another one is ${kn[0]}. What is the third?`, start:"wh", stop:"wh", land:"tr", only:["wh", "ar", "tr"], pic:"", calc:level !== "mild", why:() => m === 2 ? `${kn[0] ** 2} + ${kn[1] ** 2} = ${M * M}, and ${xx(M)}. So the biggest is <b>${M}</b>.` : `${kn[1] ** 2} ${MINUS} ${kn[0] ** 2} = ${M * M}, and ${xx(M)}. So the third is <b>${M}</b>.` }), [Fn(M, { al:"The missing number" }, [[M * M, "That is its square. Which number has that square?"], [m === 2 ? kn[0] + kn[1] : kn[1] - kn[0], "Square them first. The squares fit, and not the numbers."], [m === 2 ? rd(Math.sqrt(Math.abs(kn[1] ** 2 - kn[0] ** 2)), 1) : rd(Math.hypot(kn[0], kn[1]), 1), m === 2 ? "The biggest square is made of the other two, so join them." : "The biggest number is known. Take one square from the other."]])], "@0@");
}
/* ---------- made bigger ---------- */
function raBig(level){
  if(level === "sweet"){ const n = pick([[3, 4, 5], [5, 12, 13]]), x = pick(n[0] === 3 ? [2, 3, 5, 10] : [2, 10]), N = n.map(v => v * x), sl = v => [[v + x, `Every side is ${x} times as long. Multiply, don’t add.`]]; return NUMQ(crQ({ tab:3, k:"bg", l:"sweet", n, x }, { cat:"py-big", key:"bg" + x + n[0], q:`${n.join(", ")} is a triad. Make every side ${x === 2 ? "twice" : `${x} times`} as long. Which triad do you get?`, start:"card", stop:"card", land:"ft", only:["sd", "ar", "ft"], pic:"", calc:false, why:() => `${n.map(v => `${x} × ${v} = ${v * x}`).join(", ")}. Every square is ${x * x} times as big, so they still fit: <b>${N.join(", ")}</b>.` }), n.map((v, i) => Fn(N[i], { al:["The first number", "The second number", "The third number"][i], w:"sm" }, sl(v))), "@0@ , @1@ , @2@"); }
  if(level === "mild"){ const n = pick([[3, 4, 5], [5, 12, 13], [8, 15, 17]]), f = pick(n[0] === 3 ? [4, 5, 6, 7, 8, 9, 11, 20] : [2, 3, 4, 5]), N = n.map(v => v * f); return FORMQ(crQ({ tab:3, k:"fm", l:"mild", n:N }, { cat:"py-big", key:"fm" + f + n[0], q:`Is ${N.join(", ")} a triad? Make it smaller first, so that the squares are easy.`, start:"card", stop:"card", land:"so", only:["cf", "sm", "ck", "so"], pic:"", why:() => `Divide all three by ${f}: ${n.join(", ")}. ${n[0] ** 2} + ${n[1] ** 2} = ${n[2] ** 2}, so that is a triad, and <b>${N.join(", ")} is one as well</b>.` }), [rowF("The biggest whole number that goes into all three", Fn(f, { w:"sm" }, [2, 3, 4, 5, 6, 10].filter(d => d < f && f % d === 0).map(d => [d, `${d} goes into all three, but is there a bigger number that does?`]))), rowPick("So it is made from", [[n.join(", ")], [n[0] === 3 ? "5, 12, 13" : "3, 4, 5", `Divide each one by ${f}.`], [n[0] === 8 ? "7, 24, 25" : "8, 15, 17", `Divide each one by ${f}.`]]), rowYN("Is it a triad?", true, "When every side is the same number of times as long, the squares still fit.")]); }
  const n = pick([[3, 4, 5], [5, 12, 13], [8, 15, 17], [7, 24, 25]]), x = pick(n[0] === 3 ? [6, 7, 8, 9, 12, 20, .5, 1.5] : n[0] === 5 ? [3, 4, 5, 10, .5] : [2, 3, 10, .5]), m = rnd(0, 2), N = n.map(v => r6(v * x)), k = [0, 1, 2].filter(i => i !== m);
  return NUMQ(crQ({ tab:3, k:"qk", l:"med", n, x, miss:m }, { cat:"py-big", key:"qk" + x + n[0] + m, q:`${m === 2 ? `The shorter sides of a right-angled triangle are ${Lc(N[0])} and ${Lc(N[1])}. How long is the hypotenuse?` : `The hypotenuse of a right-angled triangle is ${Lc(N[2])}, and another side is ${Lc(N[1 - m])}. How long is the third side?`} Look for a triad first.`, start:"sp", stop:"sp", land:"sd", only:["sp", "tm", "sd"], pic:"", calc:true, why:() => `It is ${n.join(", ")} with every side ${nP(x)} times as long: ${nP(N[k[0]])} = ${nP(x)} × ${n[k[0]]}, and ${nP(N[k[1]])} = ${nP(x)} × ${n[k[1]]}. So the missing side is ${nP(x)} × ${n[m]} = <b>${Lc(N[m])}</b>.` }), [sideF(N[m], [[n[m], `That is the side of the ${n.join(", ")} triangle. This one is ${nP(x)} times as big.`], [r6(m === 2 ? N[0] + N[1] : N[2] - N[1 - m]), "Those are the sides. Which triad are they part of?"], [r6(N[m] * N[m]), "That is the area of its square."]])], "@0@");
}
/* ---------- the theorem, or its converse? ---------- */
const CVT = [["The two shorter sides of a right-angled triangle are known, and you want the third.", "t", "The right angle is known, and a side is wanted: the theorem."], ["All three sides are known, and you want to know if there is a right angle.", "c", "The sides are known, and the corner is wanted: the converse."], ["A ladder leans on a vertical wall. How far up does it reach?", "t", "The wall and the ground make a right angle, so use the theorem to find a side."], ["Three edges of a kite frame are measured. Is one corner a right angle?", "c", "The corner is wanted: the converse."], ["A screen is a rectangle. How far is it from corner to corner?", "t", "A rectangle has right angles, so use the theorem to find a side."], ["Two walls and the distance between their ends are measured. Do the walls meet at a right angle?", "c", "The corner is wanted: the converse."], ["Is a triangle with sides of 20 cm, 21 cm and 29 cm right-angled?", "c", "The corner is wanted: the converse."], ["How long is the slanted side of a right-angled ramp?", "t", "The right angle is known, and a side is wanted: the theorem."]];
function raConv(level){
  if(level === "mild") return CH(crQ({ tab:4, k:"wy", l:"sweet", t:"cv", n:[6, 8, 10], miss:2, r:0, fl:false }, { mq:null, cat:"py-conv", key:"cv1", q:`${CLAIM(nm1(), "The sides are 6 cm, 8 cm and 10 cm. 36 + 64 = 100, so there is a right angle.")}Which one is being used?`, pic:"", why:() => "The squares fit, <b>so</b> there is a right angle: that is the converse. The theorem goes the other way. There is a right angle, so the squares fit." }), [["The converse: the squares fit, so there is a right angle"], ["The theorem: there is a right angle, so the squares fit", "Was the right angle known at the start?"], ["Neither: it was measured", "Nothing was measured with a protractor."]], 3);
  const L = shuffle(shuffle(CVT.filter(z => z[1] === "t")).slice(0, 2).concat(shuffle(CVT.filter(z => z[1] === "c")).slice(0, 2)));
  return SORTQ({ cat:"py-conv", key:"cv4", keep:true, q:"Do you need Pythagoras’ theorem, or its converse?", nudge:"Is the right angle known already? Or is that the question?", why:() => whyN(L.map(z => z[2])) }, L.map(z => [z[0], z[1]]), [["t", "The theorem"], ["c", "Its converse"]]);
}
/* true backwards? */
const BKT = [["If a shape is a square, it has four equal sides.", 0, "A rhombus has four equal sides as well."], ["If a triangle has three equal sides, it has three equal angles.", 1, "Three equal angles are 60° each, and then the sides are equal."], ["If a whole number is a multiple of 4, it is even.", 0, "6 is even, and it isn’t a multiple of 4."], ["If a triangle has two equal sides, it has two equal angles.", 1, "If two angles match, the sides that face them match."], ["If a shape is a rectangle, its diagonals are the same length.", 0, "An isosceles trapezium has equal diagonals too."], ["If a triangle has a right angle, the two smaller squares fill the biggest.", 1, "That is the converse of Pythagoras’ theorem, and it is always true."], ["If a whole number ends in 0, it is a multiple of 10.", 1, "Every multiple of 10 ends in 0."], ["If a triangle has three equal angles, it has a 60° angle.", 0, "A triangle with angles of 30°, 60° and 90° has one as well."]];
function raBack(level){ const L = shuffle(shuffle(BKT.filter(z => z[1])).slice(0, 2).concat(shuffle(BKT.filter(z => !z[1])).slice(0, 2))); return SORTQ({ cat:"py-conv", key:"bk", keep:true, q:"All of these are true. Turn each one round. Is it still always true?", nudge:"Swap the two parts, and then look for one example that breaks it.", why:() => whyN(L.map(z => z[2])) }, L.map(z => [z[0], z[1] ? "y" : "n"]), [["y", "Still true"], ["n", "Not always"]]); }
function raWhy(level){
  return CH(crQ({ tab:4, k:"rv", l:"spicy", n:[5, 12, 13] }, { cat:"py-conv", key:"wy", q:"A triangle has sides of 5 cm, 12 cm and 13 cm, and its squares fit. To prove that it has a right angle, make a second triangle: put a right angle between 5 cm and 12 cm. What does that show?", start:"tw", stop:"tw", land:"sm", only:["tw", "sd", "sm", "so"], pic:"", why:() => "The theorem says that the second triangle’s third side is 13 cm. So the two triangles have the same three sides, and they are the same triangle. The first one has a right angle too." }), [["Its third side is 13 cm as well, so the two triangles are the same"], ["Its third side is 17 cm, so the two triangles are different", "5 + 12 = 17 is the way round the corner."], ["Nothing: you can’t be sure without a protractor", "A protractor can’t tell 90° from 90.1°. Three sides make only one triangle."]], 3);
}
/* ---------- somebody's test: which line goes wrong? ---------- */
const TL = {
  big:([a, b, c]) => [[`${a}^2 + ${c}^2 = ${a * a} + ${c * c} = ${a * a + c * c}`, `The longest side is ${c} cm, so its square goes on its own.`], `${b}^2 = ${b * b}`, `${a * a + c * c} is not equal to ${b * b}`, "So there is no right angle"],
  dbl:([a, b, c]) => [[`${a}^2 + ${b}^2 = ${2 * a} + ${2 * b} = ${2 * a + 2 * b}`, `The sides were doubled. ${a} × ${a} = ${a * a}, and ${b} × ${b} = ${b * b}.`], `${c}^2 = ${2 * c}`, `${2 * a + 2 * b} is not equal to ${2 * c}`, "So there is no right angle"],
  two:([a, b, c]) => [`${a}^2 + ${b}^2 = ${a * a} + ${b * b} = ${a * a + b * b}`, [`${c}^2 = ${2 * c}`, `${c} was doubled. ${c} × ${c} = ${c * c}.`], `${a * a + b * b} is not equal to ${2 * c}`, "So there is no right angle"],
  add:([a, b, c]) => [`${a}^2 + ${b}^2 = ${a * a} + ${b * b} = ${a * a + b * b}`, `${c}^2 = ${c * c}`, `${a * a + b * b} is equal to ${c * c}`, ["So there is no right angle", "They match exactly, so there is a right angle."]],
  cls:([a, b, c]) => [`${a}^2 + ${b}^2 = ${a * a} + ${b * b} = ${a * a + b * b}`, `${c}^2 = ${c * c}`, `${a * a + b * b} is close to ${c * c}`, ["So there is a right angle", "Close isn’t enough. They have to match exactly."]],
  wid:L => { const [a, b, c] = L, k = kdOf(L), S = a * a + b * b; return [`${a}^2 + ${b}^2 = ${a * a} + ${b * b} = ${S}`, `${c}^2 = ${c * c}`, `${S} is ${k === "w" ? "less" : "more"} than ${c * c}`, [`So the corner is ${k === "w" ? "narrower" : "wider"} than 90°`, k === "w" ? "The third side is longer than a right angle needs, so the corner is wider." : "The third side is shorter than a right angle needs, so the corner is narrower."]]; }
};
function raLine(level){
  const k = pick(level === "mild" ? ["big", "dbl", "cls"] : level === "medium" ? ["big", "two", "cls", "add", "wid"] : ["wid", "cls", "big", "two"]), L = pick(k === "cls" ? [[4, 7, 8], [8, 9, 12], [4, 8, 9], [6, 7, 9]] : k === "wid" ? RAK.w.concat(RAK.n) : [[5, 12, 13], [6, 8, 10], [8, 15, 17], [9, 12, 15]]), W = TL[k](L), at = W.findIndex(Array.isArray), T = W.map(z => Array.isArray(z) ? z[0] : z), z = shuffle(L), ok = kdOf(L);
  return PKQ({ cat:"py-cwork", key:"ln" + k, q:`${nm1()} is testing a triangle with sides of ${cms(z)}. Tap the first line that is wrong.`, pic:"", why:() => `${W[at][1]} ${k === "add" || k === "cls" || k === "wid" ? "" : `${tstW(L)}, so ${ok === "r" ? "there is a right angle" : "there is no right angle"}.`}`.trim() }, { G:linePk(T, { w:430 }), sol:[at], what:["line", "lines"], how:"Tap one line.", one:true, big:1.15, none:"Tap one of the lines first.", chk:on => on[0] === at ? true : on[0] < at ? "Nothing is wrong with that line." : "That line follows from the ones above it. Something went wrong before it." });
}
/* ---------- from life ---------- */
const CTX = [["cm", (a, b, c) => `A picture frame is ${a} wide and ${b} high. From corner to corner it measures ${c}.`, "Is its corner a right angle?", { sweet:[[30, 40, 50], [60, 80, 100], [30, 40, 52], [50, 120, 130]], mild:[[20, 21, 29], [40, 42, 58], [20, 30, 36], [28, 45, 53]], medium:[[33, 56, 65], [45, 60, 74], [36, 77, 85], [48, 64, 81]] }],
  ["m", (a, b, c) => `The two edges of a garden bed are ${a} and ${b} long. The distance between their ends is ${c}.`, "Is its corner a right angle?", { sweet:[[3, 4, 5], [6, 8, 10], [5, 6, 8], [4, 5, 7]], mild:[[5, 12, 13], [8, 15, 17], [6, 7, 9], [7, 9, 11]], medium:[[2.4, 3.2, 4], [1.5, 3.6, 3.9], [2.5, 3.5, 4.4], [3.3, 4.4, 5.6]] }],
  ["m", (a, b, c) => `Two edges of a court are marked ${a} and ${b} from the same corner. The two marks are ${c} apart.`, "Is that corner a right angle?", { sweet:[[3, 4, 5], [6, 8, 11], [5, 12, 13], [3, 4, 6]], mild:[[9, 12, 15], [7, 11, 13], [12, 16, 20], [8, 12, 14]], medium:[[4.5, 6, 7.5], [2.8, 4.5, 5.3], [3.5, 5, 6.2], [9, 12, 14.8]] }],
  ["cm", (a, b, c) => `The two arms of a shelf bracket are ${a} and ${b} long. Their ends are ${c} apart.`, "Is its corner a right angle?", { sweet:[[6, 8, 10], [9, 12, 15], [5, 7, 10], [6, 7, 8]], mild:[[15, 20, 25], [20, 21, 28], [12, 16, 21], [7, 24, 25]], medium:[[16, 30, 34], [18, 25, 31], [21, 28, 35], [17, 24, 29]] }]];
function raStory(level){
  const [u, t, q, T] = pick(CTX), L = pick(T[level] || T.medium), k = kdOf(L), ok = k === "r", low = lowL(level);
  return FORMQ(crQ({ tab:4, k:"cx", l:"mild", c:-1, u, n:L }, { cat:"py-cctx", key:"st" + L.join(""), calc:!low, askB:"Show the picture", askW:"Stuck? See the corner in the story.", q:`${t(...L.map(v => Lc(v, u)))} ${q}`, start:"kn", stop:"kn", land:"an", only:["kn", "st", "an"], pic:"", why:() => `${tstW(L, u)}, so <b>${ok ? "it is a right angle" : "it isn’t a right angle"}</b>.${ok ? "" : ` It is a little ${k === "w" ? "wider" : "narrower"}.`}`.replace("It is a little", r6(Math.abs(sq2(L[0]) + sq2(L[1]) - sq2(L[2]))) > .2 * sq2(L[2]) ? "It is" : "It is a little") }), [rowF("The two smaller squares together", sumF(L, u)), rowF("The biggest square", bigF(L, u)), rowYN("Is it a right angle?", ok, `${nP(r6(sq2(L[0]) + sq2(L[1])))} and ${nP(sq2(L[2]))} ${ok ? "match exactly." : "don’t match."}`)]);
}
/* ---------- measured sides ---------- */
function raMe(level){
  const [a, b] = pick([[4, 5], [5, 6], [3, 7], [4, 7], [5, 7], [6, 7], [2, 5]]), S = a * a + b * b, tru = Math.sqrt(S), inn = half(), c = r6(rd(tru, 1) + (inn ? 0 : pick([-.2, .2, .3]))), lo = r6(c - .05), hi = r6(c + .05), yes = lo * lo < S && S < hi * hi; if(yes !== inn || Math.abs(tru - lo) < .008 || Math.abs(tru - hi) < .008 || isRt(S)) return null;
  const R = `The true length is between ${nP(lo)} cm and ${nP(hi)} cm, so its square is between ${vs(r6(lo * lo), 4)} and ${vs(r6(hi * hi), 4)}.`;
  return CH(crQ({ tab:1, k:"me", l:"med", a, b, c }, { cat:"py-ctest", key:"me" + a + b + c, q:`The two shorter sides of a triangle are exactly ${a} cm and ${b} cm. The third side is measured as ${c.toFixed(1)} cm, to the nearest tenth. Could there be a right angle?`, start:"cm", stop:"cm", land:"ar", only:["cm", "rg", "ar", "so"], askB:"Show the picture", pic:"", calc:true, why:() => `${R} A right angle needs ${S}, so <b>${yes ? "there could be a right angle, but the ruler can’t say for certain" : "there is no right angle"}</b>.` }), yes ? [["There could be, but the ruler can’t say for certain"], ["No, because the square of " + c.toFixed(1) + " isn’t " + S, "The ruler gave it only to the nearest tenth. What could it really be?"], ["Yes, for certain", `The ruler gave it only to the nearest tenth. Only one length, ${RAD(S)} cm, makes a right angle exactly.`]] : [["No, even allowing for the ruler"], ["There could be, but the ruler can’t say for certain", `${R} Is ${S} in there?`], ["Yes, for certain", `${c.toFixed(1)} × ${c.toFixed(1)} = ${nP(sq2(c))}, and a right angle needs ${S}.`]], 3);
}
/* ---------- two triangles: one and then the other ---------- */
function raQuad(level){
  const [a, b, c, d] = pick([[3, 4, 12, 13], [6, 8, 24, 26], [9, 12, 8, 17], [5, 12, 9, 16], [3, 4, 6, 8], [12, 16, 15, 25], [2, 3, 6, 7], [1, 4, 8, 9], [2, 4, 5, 7], [3, 5, 6, 8]]), X = a * a + b * b, S = X + c * c, D = d * d, ok = S === D;
  return FORMQ(crQ({ tab:4, k:"qd", l:"med", s:[a, b, c, d] }, { cat:"py-cctx", key:"qd" + d + c, calc:true, askB:"Show the picture", askW:"Stuck? See which triangle comes first.", sideBy:true, q:`ABCD has a right angle at B. AB = ${a} cm, BC = ${b} cm, CD = ${c} cm and AD = ${d} cm. Is angle ACD a right angle?`, start:"fs", stop:"fs", land:"so", only:["fs", "ac", "cv", "so"], pic:PY.two({ ab:Math.max(a, b * .5), bc:Math.max(b, a * .5), cd:Math.min(c, 2 * Math.hypot(a, b)), g:Math.acos((S - D) / (2 * Math.sqrt(X) * c)) * 180 / Math.PI, W:260, H:230, fs:17, lab:{ AB:{ t:String(a), c:"a" }, BC:{ t:String(b), c:"b" }, CD:{ t:String(c) }, AD:{ t:String(d) } } }), why:() => `The square on AC is ${a * a} + ${b * b} = ${X}. Then ${X} + ${c * c} = ${S}, and the square on AD is ${D}. ${ok ? "They match, so <b>angle ACD is a right angle</b>" : "They don’t match, so <b>angle ACD isn’t a right angle</b>"}.` }), [
    rowF("The square on AC", Fn(X, { unit:"cm²", w:"sm" }, [[a + b, "Those are the sides. Join their squares."]])), rowF("The squares on AC and CD together", Fn(S, { unit:"cm²", w:"sm" }, [[X * X + c * c, `${X} is a square already. Don’t square it again.`]])), rowF("The square on AD", Fn(D, { unit:"cm²", w:"sm" }, [[2 * d, `${d} × ${d}, not ${d} × 2.`]])), rowYN("So is it a right angle?", ok, `${S} and ${D} ${ok ? "match exactly." : "don’t match."}`)]);
}
function raTri(level){
  const n = pick([[9, 12, 15], [8, 15, 17], [7, 24, 25], [20, 21, 29], [12, 16, 20], [10, 24, 26]]), z = shuffle(n), ar = n[0] * n[1] / 2; return NUMQ(crQ({ tab:4, k:"ar", l:"med", n }, { cat:"py-cctx", key:"ar" + n[2], q:`A triangle has sides of ${cms(z)}. What is its area? (Test for a right angle first.)`, start:"nd", stop:"nd", land:"ar", only:["nd", "cv", "ar"], pic:"", calc:true, why:() => `${n[0] ** 2} + ${n[1] ** 2} = ${n[2] ** 2}, and ${xx(n[2])}, so the ${n[0]} cm and ${n[1]} cm sides meet at a right angle. The area is half of ${n[0]} × ${n[1]}: <b>${A_(ar)}</b>.` }), [areaF(ar, [[2 * ar, "That is the whole rectangle. A triangle is half of it."], [n[1] * n[2] / 2, `The base and the height have to meet at the right angle. The ${n[2]} cm side faces it.`], [n[0] * n[2] / 2, `The base and the height have to meet at the right angle. The ${n[2]} cm side faces it.`], [n[0] + n[1] + n[2], "That is the distance round it."]])], "@0@");
}
/* ---------- what if? ---------- */
function raNear(level){
  const n = pick([[4, 7, 8], [8, 9, 12], [4, 8, 9]]), x = 10, k = kdOf(n), d = Math.abs(n[0] ** 2 + n[1] ** 2 - n[2] ** 2); return CH(crQ({ tab:3, k:"nm", l:"spicy", n, x }, { cat:"py-big", key:"nm" + n[2], q:`The squares of ${n.join(", ")} miss by only ${A_(d)}. Make every side 10 times as long, and they miss by ${A_(100 * d)}. What happens to the corner?`, start:"df", stop:"df", land:"an", only:["df", "an", "so"], pic:"", why:() => "Every side is the same number of times as long, so the triangle keeps its shape. The miss is 100 times as big, but so is every square. <b>The corner stays the same.</b>" }), [["It stays the same"], ["It moves further from a right angle", "The miss is 100 times as big, and so are the squares. Has the shape changed?"], ["It becomes a right angle", "It would have to match exactly."]], 3);
}
function raAdd(level){
  const n = pick([[3, 4, 5], [5, 12, 13], [6, 8, 10], [8, 15, 17]]), p = pick([1, 2]), N = n.map(v => v + p), S = N[0] ** 2 + N[1] ** 2, B = N[2] ** 2; return CH(crQ({ tab:3, k:"ad", l:"spicy", n, p }, { cat:"py-big", key:"ad" + n[2] + p, q:`${n.join(", ")} has a right angle. Add ${p} cm to every side, to make ${N.join(", ")}. What is the corner now?`, start:"pr", stop:"pr", land:"so", only:["pr", "cp", "so", "wy"], pic:"", calc:true, why:() => `${N[0] ** 2} + ${N[1] ** 2} = ${S}, and ${N[2]} × ${N[2]} = ${B}. The two smaller squares are too big, so the corner is <b>narrower than a right angle</b>. Multiplying keeps the shape, and adding doesn’t.` }), [["Narrower than a right angle"], ["Still a right angle", `Test it: ${N[0] ** 2} + ${N[1] ** 2} = ${S}, and ${N[2]} × ${N[2]} = ${B}.`], ["Wider than a right angle", `${S} is more than ${B}. So is the third side longer than a right angle needs, or shorter?`]], 3);
}
function raOpen(level){
  const [a, b, c] = pick([[6, 8, 10], [5, 12, 13], [9, 12, 15], [8, 15, 17], [3, 4, 5]]); return FORMQ(crQ({ tab:1, k:"op", l:"spicy", a, b }, { cat:"py-ckind", key:"op" + c, askB:"Show the picture", askW:"Stuck? See the third side change.", calc:true, q:`Two sides of a triangle are ${a} cm and ${b} cm. The third side is a <b>whole number</b> of centimetres. Look at the corner between the ${a} cm and ${b} cm sides.`, start:"rg", stop:"rg", land:"wd", only:["rt", "wd", "rg"], pic:"", why:() => `${a * a} + ${b * b} = ${c * c}, so ${Lc(c)} makes a right angle. Anything longer makes it wider, from ${Lc(c + 1)}. It has to be less than ${a} + ${b} = ${a + b} cm, or the two sides don’t reach.` }), [rowF("It is a right angle when the third side is", Fn(c, { unit:"cm", w:"sm" }, [[c * c, "That is the area of its square."], [a + b, "Then the triangle is flat."]])), rowF("The shortest that makes a wider corner", Fn(c + 1, { unit:"cm", w:"sm" }, [[c, "That is exactly a right angle."]])), rowF("The longest that still makes a triangle", Fn(a + b - 1, { unit:"cm", w:"sm" }, [[a + b, "Then the triangle is flat: the two sides only just reach."]]))]);
}
const raOdd = level => CH(crQ({ tab:2, k:"od", l:"spicy" }, { mq:null, cat:"py-triad", key:"od", q:"Could all three numbers of a Pythagorean triad be odd?", pic:"", why:() => "An odd number times an odd number is odd, and two odd numbers join to make an even one. So the biggest square would be even, and it can’t be the square of an odd number." }), [["No: two odd squares join to make an even number"], ["Yes: 3, 5, 7 is one", "9 + 25 = 34, and 7 × 7 = 49."], ["Yes, but nobody has found one yet", "Is an odd square odd or even? What do two of them make together?"]], 3);
/* ---------- somebody made a mistake ---------- */
const RAM = {
  close:() => { const [a, b, c] = pick(NEAR), S = a * a + b * b; return { q:`The sides are ${a}, ${b} and ${c} cm. ${S} is so close to ${c * c} that there must be a right angle.`, L:[["Close isn’t enough. They have to match exactly."], [`${a} × ${a} + ${b} × ${b} isn’t ${S}.`, "The sums are right."], ["The three sides should be added first.", "It is their squares that are compared."]], w:`${S} isn’t ${c * c}. The corner looks like a right angle, but it is a little ${S < c * c ? "wider" : "narrower"}: <b>not a right angle</b>.` }; },
  big:() => { const [a, b, c] = pick([[3, 4, 5], [6, 8, 10], [5, 12, 13]]); return { q:`The sides are ${a}, ${c} and ${b} cm. ${a * a} + ${c * c} isn’t ${b * b}, so there is no right angle.`, L:[["The biggest square has to go on its own."], [`${a * a} + ${c * c} is ${b * b}.`, `${a * a} + ${c * c} = ${a * a + c * c}.`], ["You can only test with a protractor.", "Three squares are enough, and they are exact."]], w:`${a * a} + ${b * b} = ${c * c}, so there <b>is</b> a right angle. It faces the ${c} cm side.` }; },
  sides:() => { const [a, b, c] = pick([[3, 4, 7], [5, 6, 11], [4, 5, 9]]); return { q:`${a} + ${b} = ${c}, so a triangle with sides of ${a}, ${b} and ${c} cm has a right angle.`, L:[["The sides were joined. The test joins the squares on them."], [`${a} + ${b} isn’t ${c}.`, "The sum is right."], ["The sides should be whole numbers.", "They are."]], w:`${a * a} + ${b * b} = ${a * a + b * b}, and ${xx(c)}. In fact, these sides only make a <b>flat line</b>.` }; },
  tri:() => { const [a, b, c] = pick(DEC3); return { q:`${nP(a)}, ${nP(b)}, ${nP(c)} is a Pythagorean triad, because the squares fit.`, L:[["A triad is three whole numbers."], ["The squares don’t fit.", `${nP(sq2(a))} + ${nP(sq2(b))} = ${nP(sq2(c))}, so they do.`], ["A triad needs an even number.", "Read what a triad is again."]], w:`The squares fit, so a triangle with those sides has a right angle. But the numbers aren’t all whole, so it <b>isn’t a triad</b>.` }; },
  plus:() => { const [a, b, c] = pick([[3, 4, 5], [6, 8, 10]]); return { q:`${a}, ${b}, ${c} is a triad, so ${a + 1}, ${b + 1}, ${c + 1} is one as well.`, L:[["Adding the same to each side changes the shape. Multiplying doesn’t."], [`${a}, ${b}, ${c} isn’t a triad.`, `${a * a} + ${b * b} = ${c * c}, so it is.`], ["It should be made smaller, and not bigger.", "It isn’t about bigger or smaller."]], w:`${(a + 1) ** 2} + ${(b + 1) ** 2} = ${(a + 1) ** 2 + (b + 1) ** 2}, but ${xx(c + 1)}. <b>${2 * a}, ${2 * b}, ${2 * c}</b> is a triad: every side is twice as long.` }; },
  eye:() => { const [a, b, c] = pick([[7, 11, 13], [4, 7, 8], [6, 9, 11]]); const S = a * a + b * b; return { q:"It looks like a right angle, so it is one.", pic:triP({ a, b, g:Math.acos((S - c * c) / 2 / a / b) * 180 / Math.PI, r:0, nora:true, sl:[`${a} cm`, `${b} cm`, `${c} cm`], pl:1 }), L:[["An eye can’t tell 89° from 90°. Test the squares."], ["It is much too wide to be one.", "It does look close. How could you be sure?"], ["The sides should be measured in millimetres.", "The unit doesn’t matter. What do the squares say?"]], w:`${a * a} + ${b * b} = ${S}, and ${xx(c)}. They don’t match, so it <b>isn’t a right angle</b>.` }; },
  conv:() => ({ q:"The squares fit, so by Pythagoras’ theorem there is a right angle.", L:[["That is the converse. The theorem starts with the right angle."], ["The squares never fit exactly.", "They do, for every right-angled triangle."], ["Nothing: it doesn’t matter what it is called.", "The conclusion is right, but the reason names the wrong one."]], w:"The theorem: there is a right angle, so the squares fit. <b>The converse</b>: the squares fit, so there is a right angle." })
};
const raMis = misQ("py-cmis", RAM, { sweet:["sides", "big", "close"], mild:["close", "big", "eye", "plus"], medium:["tri", "eye", "big", "plus"], spicy:["conv", "tri", "close", "plus"] });
const RA_PLAN = () => ({
  sweet:[raLong, raKind, raPair, raArea, raTriad, raKind, raBig, raStory, raPair, raMis],
  mild:[raTest, raTriad, raComp, raKind, raBig, raFix, raStory, or2(raConv, raLong), or2(raPair, raLine), raMis],
  medium:[raTest, raLine, raComp, raConv, raBig, raStory, raMe, or2(raQuad, raTri), raTriad, raMis],
  spicy:[raTest, or2(raOpen, raNear), raBack, raQuad, raMe, or2(raAdd, raOdd), raWhy, raTri, raLine, raMis]
});
/* =====================================================================
   MIXED: nothing says which way in. Is it one square, two squares joined,
   one taken from another, or a corner to test?
   ===================================================================== */
const WAY = [["j", "Join two squares"], ["t", "Take one square from another"], ["c", "Test a corner"]];
const WYS = {
  sweet:[["The two shorter sides of a right-angled triangle are known. You want the hypotenuse.", "j", "The hypotenuse has the biggest square, and it is made of the other two."], ["The hypotenuse and one other side are known. You want the third side.", "t", "The missing square is only a part of the biggest one."], ["All three sides are known. You want to know if there is a right angle.", "c", "Do the two smaller squares fill the biggest?"], ["A wire goes from the top of a pole to a peg. The pole and the distance along the ground are known. How long is the wire?", "j", "The wire faces the right angle, so its square is the other two joined."], ["A ladder leans on a wall. The ladder and the distance along the ground are known. How far up does it reach?", "t", "The ladder has the biggest square. Take the one on the ground away."], ["Three edges are measured. Is the corner between the two shorter ones a right angle?", "c", "Do the two smaller squares fill the biggest?"]],
  medium:[["A screen is 120 cm wide and 68 cm high. How far is it from corner to corner?", "j", "The distance from corner to corner faces the right angle."], ["A screen is 139 cm from corner to corner, and 121 cm wide. How high is it?", "t", "139 cm faces the right angle, so the missing square is a part of its square."], ["A door frame is 90 cm by 216 cm, and 234 cm from corner to corner. Is its corner a right angle?", "c", "The three lengths are known, and the corner is wanted."], ["A boat sails 6 km west and then 4 km south. How far is it from the start, in a straight line?", "j", "West and south are at right angles, and the straight way faces that corner."], ["A 5 m wire goes from the top of a pole to a peg 3 m from its foot. How high is the pole?", "t", "The wire faces the right angle, so it has the biggest square."], ["Two walls are 3 m and 4 m long. Their ends are 5.1 m apart. Do they meet at a right angle?", "c", "The three lengths are known, and the corner is wanted."], ["A kite string is 45 m long. The kite is above a spot 20 m away. How high is it?", "t", "The string faces the right angle, so it has the biggest square."], ["A gate is 3 m by 1.2 m. How long is a brace from corner to corner?", "j", "The brace faces the right angle."]]
};
function mxWay(level){
  const B = lowL(level) ? WYS.sweet : WYS.medium, g = k => shuffle(B.filter(z => z[1] === k)), L = shuffle([g("j")[0], g("t")[0], g("c")[0]]); return SORTQ({ cat:"py-way", key:"wy", keep:true, q:"Don’t work anything out. What would you do with the squares?", nudge:"Is there a right angle you can be sure of? If so, does the missing side face it?", why:() => whyN(L.map(z => z[2])) }, L.map(z => [z[0], z[1]]), WAY);
}
/* one triangle, two questions: what can the third side be? */
function mxEither(level){
  const [a, b] = pick([[3, 4], [5, 12], [6, 8], [4, 5], [5, 7], [6, 9]]), S = a * a + b * b, D = b * b - a * a; return FORMQ(msQ({ tab:4, k:"am", l:"spicy", a, b }, { cat:"py-prob", key:"am" + a + b, q:`Two sides of a right-angled triangle are ${Lc(a)} and ${Lc(b)}. There are two answers for the third side. How big is the square on it?`, start:"wh", stop:"wh", land:"t2", only:["wh", "t1", "t2"], pic:"", calc:true, why:() => `If both are shorter sides, join them: ${a * a} + ${b * b} = <b>${A_(S)}</b>. If the ${b} cm side is the hypotenuse, take away: ${b * b} ${MINUS} ${a * a} = <b>${A_(D)}</b>.` }), [rowF(`When ${a} cm and ${b} cm meet at the right angle`, Fn(S, { unit:"cm²", w:"sm" }, [[D, "Then the third side is the hypotenuse, so join the squares."], [(a + b) ** 2, "Join the squares, not the sides."]])), rowF(`When the ${b} cm side faces the right angle`, Fn(D, { unit:"cm²", w:"sm" }, [[S, "Then the third square is only a part of the biggest one. Take away."], [(b - a) ** 2, "Take the squares away, not the sides."]]))]);
}
/* a square's diagonal, a rectangle's side, and so on: no triangle is drawn */
function mxDiag(level){
  if(level === "medium"){ const [w, h, d] = pick([[12, 5, 13], [15, 8, 17], [8, 6, 10], [24, 7, 25], [12, 9, 15], [16, 12, 20]]); return NUMQ(scQ({ tab:2, k:"st", l:"mild", i:-1, o:{ w:"screen", n:[w, 0, d], u:"cm" } }, { cat:"py-prob", key:"rp" + d, q:`A rectangle is ${Lc(w)} long, and ${Lc(d)} from corner to corner. What is its area?`, start:"ra", stop:"ra", land:"ln", only:["ra", "eq", "ln"], pic:"", calc:true, why:() => `The line from corner to corner makes a right-angled triangle. ${d * d} ${MINUS} ${w * w} = ${h * h}, so the rectangle is ${Lc(h)} high. ${w} × ${h} = <b>${A_(w * h)}</b>.` }), [areaF(w * h, [[h, "That is how high it is. What is the area of the rectangle?"], [w * h / 2, "That is one of its two triangles."], [w * d, "The line from corner to corner isn’t a side of the rectangle. How high is it?"], [d * d - w * w, "That is the square on the height. What is the area of the rectangle?"]])], "@0@"); }
  const s = pick([4, 6, 8, 10, 12]); if(half()) return rootQ(ssQ({ tab:3, k:"pf", a:3, b:3, l:"med" }, { mq:null, cat:"py-prob", key:"sqd" + s, q:`A square is ${Lc(s)} from corner to corner. How long is each of its sides, exactly?`, pic:"", calc:false, why:() => `The line from corner to corner is the hypotenuse of a triangle with two equal sides. ${s} × ${s} = ${s * s}, and the two equal squares share it: ${A_(s * s / 2)} each. So each side is <b>${rC(s * s / 2)}</b>.` }), s * s / 2, [[s / 2, "Half of the line is a length. Share the <b>area</b> of its square."], [s * s, "That is the square on the line from corner to corner. Two equal squares fill it."], [2 * s * s, "The sides are shorter than the line from corner to corner."]]);
  const [w, h, d] = pick([[12, 5, 13], [15, 8, 17], [8, 6, 10], [24, 7, 25], [12, 9, 15]]); return NUMQ({ cat:"py-prob", key:"pr" + d, q:`A rectangle is ${Lc(w)} long, and ${Lc(d)} from corner to corner. How far is it all the way round?`, pic:"", calc:true, why:() => `${d * d} ${MINUS} ${w * w} = ${h * h}, so it is ${Lc(h)} high. All the way round is 2 × ${w} + 2 × ${h} = <b>${Lc(2 * w + 2 * h)}</b>.` }, [sideF(2 * w + 2 * h, [[h, "That is how high it is. How far is it all the way round?"], [w + h, "That is only half of the way round."], [w * h, "That is its area."], [w + h + d, "That is all the way round one of its triangles."]])], "@0@");
}
/* the unit has to match first */
function mxUnits(level){
  const [a, b, c] = pick([[2, 1.5, 2.5], [1.2, .9, 1.5], [1.6, 1.2, 2], [2.4, 1, 2.6], [2.4, .7, 2.5], [1.2, .5, 1.3]]), hy = half(); return NUMQ(scQ({ tab:2, k:"st", l:"mild", i:-1, o:{ w:"gate", n:hy ? [a, b, 0] : [a, 0, c], u:"m" } }, { cat:"py-prob", key:"un" + a + hy, q:hy ? `A gate is ${Lc(a, "m")} long and ${Lc(r6(b * 100))} high. How long is a brace from corner to corner?` : `A brace goes from corner to corner of a gate. The brace is ${Lc(c, "m")} long, and the gate is ${Lc(r6(a * 100))} long. How high is the gate?`, start:"ra", stop:"ra", land:"ln", only:["ra", "eq", "ln"], pic:"", calc:true, why:() => `Use one unit: ${hy ? `${r6(b * 100)} cm is ${nP(b)} m` : `${r6(a * 100)} cm is ${nP(a)} m`}. ${hy ? `${nP(sq2(a))} + ${nP(sq2(b))} = ${nP(sq2(c))}, so the brace is <b>${Lc(c, "m")}</b>` : `${nP(sq2(c))} ${MINUS} ${nP(sq2(a))} = ${nP(sq2(b))}, so the gate is <b>${Lc(b, "m")}</b> high`}.` }), [Fn(hy ? c : b, { unit:"m", al:"The length in metres" }, [[r6((hy ? c : b) * 100), "That is in centimetres. The answer is in metres."], [r6(hy ? a + b : c - a), "Square them first."], hy ? null : [rd(Math.hypot(a, c), 1), "The brace is the longest side, so take away."]].filter(Boolean))], "@0@");
}
/* which one is the odd one out: three areas, one a mistake */
function mxOdd(level){
  const Y = shuffle(level === "mild" ? [[9, 16, 25], [12, 20, 32], [7, 9, 16], [15, 25, 40], [36, 64, 100]] : [[7.5, 12.5, 20], [2.25, 4, 6.25], [18, 31, 49], [5, 11, 16], [45, 55, 100]]).slice(0, 2), N = pick(level === "mild" ? [[16, 25, 36], [10, 20, 40], [9, 25, 36], [4, 9, 25]] : [[6.25, 9, 16], [20, 30, 49], [2.5, 3.5, 6.5]]), L = shuffle(Y.map(v => [v, 1]).concat([[N, 0]]));
  return CH({ cat:"py-prob", key:"od" + N[2], q:"Each line gives the areas of the three squares on a triangle. Which triangle has <b>no</b> right angle?", pic:"", why:() => `${nP(N[0])} + ${nP(N[1])} = ${nP(r6(N[0] + N[1]))}, not ${nP(N[2])}. In the other two, the smaller squares fill the biggest exactly.` }, [[N.map(v => A_(v)).join(", ")]].concat(Y.map(v => [v.map(z => A_(z)).join(", "), `${nP(v[0])} + ${nP(v[1])} = ${nP(v[2])}. They fit exactly.`])), 3);
}
/* a tilted square is the square on a hypotenuse */
function mxDots(level){
  const [a, b] = pick([[3, 4], [2, 1], [3, 2], [4, 1], [4, 3], [5, 2]]), S = a * a + b * b; return CH({ cat:"py-prob", key:"dt" + S, q:`On dot paper, a line goes ${a} cm across and ${b} cm up. How long is it?`, row:true, pic:PY.dots({ nx:a + 2, ny:b + 1, u:a > 4 ? 38 : 44, seg:[[1, 0], [1 + a, b], "?"] }), why:() => `${a} across and ${b} up make a right angle. ${a * a} + ${b * b} = ${S}, so the line is <b>${rC(S)}</b>${isRt(S) ? "" : `, about ${d1(Math.sqrt(S))} cm`}.` }, [[rC(S)], [Lc(a + b), "That is the way round the corner. The straight way is shorter."], isRt(S) ? [Lc(a), "A slanted line is longer than it looks."] : [Lc(S), "That is the area of the square on it."], [Lc(a), "It goes up as well, so it is longer than that."]].filter((z, i, A) => A.findIndex(y => y[0] === z[0]) === i), 4);
}
const MX_PLAN = () => ({
  sweet:[mxWay, or2(fsStory, raStory), saTwo],
  mild:[mxWay, mxOdd, mxDots, or2(fsRoof, fsPosts)],
  medium:[mxWay, mxDiag, mxUnits, mxDots, mxOdd, or2(fsRhom, fsShare)],
  spicy:[mxEither, mxDiag, mxUnits, or2(fsSlip, fsTree), or2(fsRod, fsBase), raQuad]
});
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
  const tplP = (s0, key) => { if(s0.over) return ovP(s0, key); if(s0.tpl.includes("|")) return s0.tpl.split("|").map(t => tplP(Object.assign({}, s0, { tpl:t }), key)).join(""); const s = plW(s0); let t = s.tpl; const one = s.fields.length === 1 ? s.fields[0] : null; t = t.replace(/(<span class="f[nd]">)@(\d)@/g, (m, a, i) => a + (key ? gK(ansH(s.fields[+i])) : BX("n1"))).replace(/@(\d)@/g, (m, i) => key ? gK(ansH(s.fields[+i])) : LNF(s.fields.length > 1 && stripT(s.tpl).length > 22 ? "xs" : "")); if(/bx n1/.test(t)) t = t.replace(/class="fr frT0"/g, 'class="fr big frT0"'); return `<div class="stp ind">${/^\s*@0@[ a-z]*$/.test(s0.tpl) ? WD0("Answer:") : ""}<span class="nwf">${t}</span>${one && one.unit ? `<span class="wd tl">${one.unit}</span>` : ""}</div>`; };
  const TICKS = (lab, L, ok, key) => `<div class="tkL ind">${lab ? `<div class="wt">${lab}</div>` : ""}${L.map((h, i) => `<div class="tkR"><span class="tkB${key && i === ok ? " on" : ""}"></span><span>${h}</span></div>`).join("")}</div>`;
  function rowP(r, L, key){
    const lab = pTx(r.lab); if(r.field) return /class="fn">\?</.test(lab) ? `<div class="stp ind"><span class="nwf">${lab.replace(/\?(<\/span>)/, (m, a) => (key ? gK(ansH(r.field)) : BX("n1")) + a).replace(/class="fr frT0"/, 'class="fr big frT0"').replace(/\. The missing number$/, "")}</span></div>` : ANS(lab.replace(/\?$/, "?") + (/[?:=…]$/.test(lab) ? "" : ":"), ansH(r.field), key, r.field.unit);
    const O = r.opts.map(z => z[1]), ok = r.opts.findIndex(z => z[0] === r.ans), W = O.map(h => stripT(h).length), long = Math.max(...W) > 26 || W.reduce((a, b) => a + b, 0) > 46;
    /* the reason: chosen at Sweet and Mild, written from Medium */
    if(/^Because$|^Why\??$/.test(stripT(lab)) && L >= 2) return key ? row(WD0("Because"), `<b class="gK wdK">${O[ok]}</b>`) : `<div class="mrow ind"><span class="wd">Because</span><span class="ln"></span></div>` + wls(1);
    return long ? TICKS(lab + (/[?:…]$/.test(lab) ? "" : ":"), O, ok, key) : RING(lab + (/[?:…]$/.test(lab) ? "" : ":"), O, ok, key);
  }
  /* answers that are made: a bar, a line, cards in order */
  const LTR = "ABCDEFGH", DOTL = (L, o, key) => picS(lineQ(Object.assign({}, o, { at:key ? L.map((z, i) => [z.q.v, LTR[i], COLF.ok]) : [], arrow:null })).replace(/viewBox="0 0 (\d+\.?\d*) (\d+\.?\d*)"/, (m, w, h) => key ? m : `viewBox="0 -30 ${w} ${+h + 30}"`), .25, 150);
  const LETS = L => `<div class="ind lets">${L.map((z, i) => `<span class="nb"><b>${LTR[i]}</b> ${nmHR(z)}</span>`).join("")}</div>`;
  const ORDP = (L, key) => { const S = L.slice().sort((a, b) => a.q.v - b.q.v); return (key ? "" : `<div class="rBank ind">${L.map(z => `<span class="rbI frI0">${nmHR(z)}</span>`).join("")}</div>`) + `<div class="stp ind ordP">${S.map((z, i) => (i ? `<span class="lt">${key && sameQ(z.q, S[i - 1].q) ? "=" : S.some((y, j) => j && sameQ(y.q, S[j - 1].q)) && !key ? "" : "&lt;"}</span>` : "") + (key ? gK(nmHR(z)) : LNF("xs"))).join("")}</div>`; };
  function bdP(s, key){
    if(s.t === "pk") return pkP(s, key);
    if(s.mode === "ord") return s.L[0].k === "t" ? ORDW(s, key) : ORDP(s.L, key);
    if(s.mode === "bar") return `<div class="figRow ind">${BARS([key ? { d:s.d, n:0, on:s.sol, f:COLF.okF } : { d:s.d, n:0, no:true }], { h:46, W:Math.max(440, s.d * 21) })}</div>`;
    const X = s.fix ? s.X.filter((z, i) => s.fix[i] == null) : s.X, F0 = s.fix ? s.X.map((z, i) => s.fix[i] == null ? null : [s.fix[i], z, COLF.a]).filter(Boolean) : [];
    if(s.fix) return `<div class="figRow ind">${picS(lineQ({ a:s.a, b:s.b, small:s.small, at:F0.concat(key ? [[X[0].q.v, "here", COLF.ok]] : []) }), .172, 150)}</div>`;
    return (X[0].k === "t" ? LETW(X) : LETS(X)) + `<div class="figRow ind">${DOTL(X, Object.assign({ a:s.a, b:s.b, small:s.small }, s.b - s.a < 1 ? { big:[s.a, s.b] } : {}), key)}</div>`;
  }
  const labsT = L => L.map(z => z[1]);
  function fromQ(it, sig, o){
    if(!it) return null; const s = it.steps[0], f = Object.assign({ fig:() => it.pic ? picS(it.pic) : "", why:s.why() }, o || {}), ask = f.ask || pTx(it.q), long = s.opts && s.opts.some(z => stripT(z.h).length > 44) || s.t === "form" && s.rows.some(r => r.opts && r.opts.some(z => stripT(z[1]).length > 52)) || !!s.over && s.over.P.W > 460 || s.t === "cf" && (s.labs.map(z => stripT(z[1])).join("").length > 26 || s.rows.some(r => stripT(r.h).length > 34)), base = Object.assign({ full:f.full != null ? f.full : long, ask }, f);
    /* a sum on its own is the question; the answer goes under the working */
    const sum = s.t === "num" && !f.ask && stripT(it.q) === "What is the answer?" && /= @0@$/.test(s.tpl) && s.tpl.slice(0, -5); if(sum) base.ask = `<span class="nw">${sum}</span>`;
    const st = s.t === "ctx" ? (L, key) => (key ? "" : `<div class="ind wt0">${L <= 1 ? "Write them the same way, or say how you can tell:" : "Show how you know:"}</div>` + wls(L <= 1 ? 1 : 2)) + ANS("Answer:", s.ans, key) : s.t === "mc" ? (L, key) => TICKS("", s.opts.map(z => z.h && z.h.svg ? picS(z.h.svg, .15, 46) : z.h), s.opts.findIndex(z => z.ok), key) + (it.sy ? QL("Say why.", it.sy, key) : "") : s.t === "num" ? (L, key) => { const w = key ? "" : wls(s.t === "num" && s.tpl.includes("|") ? 0 : f.n != null ? f.n : s.over ? 0 : L >= 2 ? 2 : 1), t = tplP(sum ? Object.assign({}, s, { tpl:"= @0@" }) : s, key); return sum || /^\s*@0@[ a-z]*$/.test(s.tpl) ? w + t : w + t; } : s.t === "form" ? (L, key) => s.rows.map(r => rowP(r, L, key)).join("") : s.t === "cf" ? (L, key) => sortT(s.rows.map(r => [r.h, r.a]), s.labs, key, "", "", L) : (L, key) => bdP(s, key);
    return drawnQ(sig + (s.X ? s.X.map(z => z.k === "t" ? z.t : nmTR(z)).sort().join() : stripT(it.q)) + "|" + (it.pic || "").length + "|" + (s.tpl || "") + (s.rows ? s.rows.map(r => stripT(r.h || r.lab)).join() : "") + (s.L ? s.L.map(nmTR).sort().join() : ""), Object.assign(base, { steps:f.steps || st }));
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
  const plW = s => Object.assign({}, s, { tpl:s.tpl.replace(/(^|>)([^<>]+)/g, (m, a, t) => a + t.replace(/(?:\ba )?[A-Za-z][a-z’]+(?:,? [A-Za-z][a-z’]*)*:?/g, w => `<span class="wd">${w}</span>`)) });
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
     THE PAPER, PYTHAGORAS (tools/pythagoras-quiz/ws/pyw.js): what Squares
     and Square Roots on Dot Paper and Pythagoras' Theorem share on paper:
     the words for a pencil, dot paper at its true size, squares with boxes
     to write in, and a place to draw. Colour is never the only clue: every
     square has its area, its side or a box.
     ===================================================================== */
  PWORDS.push([/How big is the purple square now\?/, "How big is the square on the third side now?"], [/How big is the purple square\?/, "How big is the shaded square?"], [/The blue square is (.*?), and the orange one is (.*?)\. The corner between them/, "The squares on two sides of a triangle are $1 and $2. The corner between those sides"],
    [/Tap two that join/, "Ring two that join"], [/Tap the first line that is wrong/, "Put a cross beside the first line that is wrong"], [/ Close is good enough\./, ""], [/1 decimal place/, "1\u00a0decimal place"]);
  const SYW = (f, t) => level => { const it = f(level); if(it && it.steps && it.steps[0].t === "mc" && li_(level) >= 2) it.sy = t; return it; };
  const PAGE = (k, f) => (level, i, o, used) => { if(used.has("pg" + k)) return null; used.add("pg" + k); return f(level, i, o, used); };
  const HD = t => `<div class="prfH ind">${t}</div>`, DIFF = t => row(`<b class="gK wdK">Answers will be different. ${t}</b>`), p2L = L => `<div class="p2L">${L.map(t => PLINE(t)).join("")}</div>`;
  const BLT = (heads, rows, cls) => `<table class="tblP ind blT ${cls || ""}"><tr>${heads.map(t => `<th>${t}</th>`).join("")}</tr>${rows.map(r => `<tr>${heads.map((t, j) => j < r.length ? `<th class="rh">${r[j]}</th>` : "<td></td>").join("")}</tr>`).join("")}</table>`;
  const PQ1 = (used, L, ...r) => qzQ(used, L, ...r), PQR = (used, L, ...r) => qzR(used, L, ...r);
  /* ---------- dots, 1 cm apart at 100%: 40 units to a centimetre ---------- */
  const CM = 40, trueS = svg => mmW(svg, 10 / CM, 176);
  const top_ = s => { const T = []; return s.replace(/\u0001([^\u0002]*)\u0002/g, (m, x) => { T.push(x); return ""; }) + T.join(""); };      /* an area's label goes over the dots */
  function dotG(nx, ny, inner, cls){ const W = nx * CM + 28, H = ny * CM + 28, P = p => [14 + p[0] * CM, H - 14 - p[1] * CM]; let s = inner ? inner(P) : ""; for(let i = 0; i <= nx; i++) for(let j = 0; j <= ny; j++){ const [x, y] = P([i, j]); s += `<ellipse cx="${f1n(x)}" cy="${f1n(y)}" rx="3.2" ry="3.2" fill="#475569"/>`; } s = top_(s); return svgQ(W, H, s, "dotP" + (cls ? " " + cls : ""), `Dots 1 cm apart, ${nx} cm by ${ny} cm`); }
  const plyS = (P, L, st, fl, w) => `<polygon points="${L.map(p => P(p).map(f1n).join(",")).join(" ")}" fill="${fl || "none"}" stroke="${st}" stroke-width="${w || 3}" stroke-linejoin="round"/>`, okA = (P, L, t, fs) => { const c = [L.reduce((a, p) => a + p[0], 0) / L.length, L.reduce((a, p) => a + p[1], 0) / L.length], [x, y] = P(c); return "\u0001" + `<rect x="${f1n(x - t.length * 6.2)}" y="${f1n(y - 15)}" width="${f1n(t.length * 12.4)}" height="28" rx="5" fill="#fff"/>` + okT(x, y + 7, t, fs || 21) + "\u0002"; };
  /* a square on the line p → q, on the side away from r */
  const sqOn = (p, q, r) => { const d = [q[0] - p[0], q[1] - p[1]]; let n = [-d[1], d[0]]; if((r[0] - p[0]) * n[0] + (r[1] - p[1]) * n[1] > 0) n = [d[1], -d[0]]; return [p, q, [q[0] + n[0], q[1] + n[1]], [p[0] + n[0], p[1] + n[1]]]; };
  /* ---------- a triangle with its squares, and boxes to write the areas in · B = the areas (null: nothing to write) ---------- */
  function sqB(z, B, key){
    const out = {}, svg = triP(Object.assign({ W:440, H:330, far:true, fs:19 }, z, { al:["", "", ""], out })), inner = svg.replace(/^<svg[^>]*>/, "").replace(/<\/svg>$/, ""); let s = inner;
    EK.forEach((e, i) => { if(B[i] == null) return; const [x, y] = out.at[e], w = out.w[e], bw = Math.min(62, Math.max(34, w * .7)), given = B[i] && B[i].t; s += given ? `<rect x="${f1n(x - 6 - given.length * 4.6)}" y="${f1n(y - 14)}" width="${f1n(12 + given.length * 9.2)}" height="27" rx="5" fill="#fff"/>` + txG(x, y + 6, given, 18, COLF.ink) : nbS(x, y, nP(B[i]), key, { w:bw, h:30, fs:20 }); });
    return svgQ(out.W, out.H, s, "sqB", "A right-angled triangle with a square on each side");
  }
  /* a place for a picture of your own */
  const DRW = mm => `<div class="figRow ind"><div class="drawBox sk" style="--drawH:${mm || 34}mm"></div></div>`;
  const nmTR = z => z.k === "t" ? z.t : z.k === "r" ? "√" + z.t : nmT(z);
  const nw_ = h => `<span class="nw">${h}</span>`;
  /* =====================================================================
     PYTHAGORAS' THEOREM (tools/pythagoras-quiz/ws/sqs.js): the sections and
     their questions. Three squares, and how big they are. Then a missing
     side, then a corner to test, then problems. The squares fade as the
     levels go up.
     ===================================================================== */
  const hyL = z => triP(Object.assign({ W:420, H:250 }, z));
  /* ---------- A: which side? ---------- */
  function wHyp(level, i, o, used){
    const li = li_(level); if(i % 3 === 2) return PQ1(used, li === 0 ? [thNone] : li === 1 ? [thNone] : [thLong, thNone], level === "mild" ? "mild" : level === "sweet" ? "sweet" : level, "A");
    if(li === 3) return PQ1(used, [thHyp], level, "A");
    if(li === 2){ const it = uq(used, () => thHyp("medium"), y => "Am" + y.q + (y.pic || "").length), L = /triangle ([A-Z]{3})/.exec(it.q)[1], a = it.steps[0].opts.find(z => z.ok).h; return DRQ("hn" + L + i, { ask:`Name the hypotenuse of triangle ${L}. Which corner does it face?`, fig:() => picS(it.pic), steps:(L2, key) => NBL("The hypotenuse:", a, key) + NBL("It faces corner", L[1], key), why:"" }); }
    const [a, b] = uq(used, () => pick(SHP[level]), y => "A" + li + y), t = li ? { r:pick([25, -30, 115, 150, 205, -65, 45]), fl:half() } : { r:pick([0, 90, 180, 270]), fl:half() };
    return DRQ("hy" + [a, b, t.r], { ask:"Trace over the hypotenuse. Then draw an arrow from the right angle to the middle of it.", fig:() => picS(hyL(Object.assign({ a, b, sl:[null, null, null] }, t)), .172, 62), figKey:() => picS(hyL(Object.assign({ a, b, sl:[null, null, "hypotenuse"] }, t)), .172, 62), steps:(L, key) => li ? NBL("How do you know which one it is?", "it faces the right angle", key) : " ", why:"It faces the right angle." });
  }
  /* ---------- B: the third square ---------- */
  const wThird = (level, i, o, used) => PQ1(used, { sweet:[thJoin, thTake, fsArea], mild:[fsArea, thTake, thJoin], medium:[thTake, fsArea, thJoin], spicy:[l => fsArea("medium"), l => thTake("medium"), l => thJoin("medium")] }[level], level, "B", { n:li_(level) ? 1 : 0 });
  /* ---------- C: draw the squares, at true size ---------- */
  const DSQ = [[[1, 1], [2, 1], [1, 2], [2, 2]], [[3, 1], [2, 1], [2, 2], [1, 2], [1, 1]], [[3, 2], [2, 3], [4, 2], [3, 3]], null], DSN = [[[3, 0], [1, 2]], [[4, 0], [1, 2]], [[3, 1], [0, 2]], [[3, 0], [2, 3]], [[4, 0], [2, 3]], [[4, 1], [1, 2]]];
  function wDrawSq(level, i, o, used){
    const li = li_(level), z = uq(used, () => li < 3 ? pick(DSQ[li]) : pick(DSN), y => "C" + (li < 3 ? y.slice().sort() : y)), C = [0, 0], A = li < 3 ? [z[0], 0] : z[0], B = li < 3 ? [0, z[1]] : z[1], T = [[C, A, B], [B, C, A], [A, B, C]].map(([p, q, r]) => sqOn(p, q, r)), all = T.flat(), x0 = Math.min(...all.map(p => p[0])), y0 = Math.min(...all.map(p => p[1])), nx = Math.max(...all.map(p => p[0])) - x0, ny = Math.max(...all.map(p => p[1])) - y0, mv = p => [p[0] - x0, p[1] - y0];
    const ar = T.map(q => (q[1][0] - q[0][0]) ** 2 + (q[1][1] - q[0][1]) ** 2), S = ar.slice().sort((a, b) => a - b), tri = P => plyS(P, [C, A, B].map(mv), COLF.ink, "#e2e8f0"), pic = key => trueS(dotG(nx, ny, P => (key ? T.map((q, j) => plyS(P, q.map(mv), COLF.ok, "#dcfce7", 2.6)).join("") : "") + tri(P) + (key ? T.map((q, j) => okA(P, q.map(mv), String(ar[j]), 21)).join("") : ""))), fit = S[0] + S[1] === S[2], wide = S[0] + S[1] < S[2];
    return DRQ("dq" + z, { full:nx > 6 || li >= 2, ask:`Draw a square on each side of the triangle, facing outwards. ${li < 3 ? "The dots are 1 cm apart." : "The dots are 1 cm apart. Look at the corners: is one of them a right angle?"} How big is each square?`, fig:() => pic(false), figKey:() => pic(true), steps:(L, key) => (L === 0 ? NBL("The two smaller squares:", `${S[0]} and ${S[1]}`, key, "cm²") + NBL("The biggest square:", S[2], key, "cm²") : NBL("The three areas:", S.join(", "), key, "cm²")) + (L >= 2 ? QL("Do the two smaller squares fill the biggest one? What does that tell you?", fit ? `Yes: ${S[0]} + ${S[1]} = ${S[2]}, because there is a right angle` : `No: ${S[0]} + ${S[1]} = ${S[0] + S[1]}, and the biggest is ${S[2]}. There is no right angle: the widest corner is ${wide ? "wider" : "narrower"} than one`, key) : ""), why:L_(level) ? `${S[0]} + ${S[1]} = ${S[0] + S[1]}.` : "Find a tilted square by taking off its corners." });
  }
  const L_ = l => li_(l) >= 1 && li_(l) < 3;
  /* ---------- D: a frame and four triangles ---------- */
  const wFrame = (level, i, o, used) => PQ1(used, { sweet:[thFrame], mild:[thFrame], medium:[thFrame, thSum], spicy:[thSum, thWhy, thFrame] }[level], li_(level) === 0 ? "mild" : li_(level) === 3 && i % 3 === 2 ? "medium" : level, "D");
  /* ---------- E: say it ---------- */
  const wSay = (level, i, o, used) => PQ1(used, { sweet:[thWords, thHyp0], mild:[thWords, thRule, thMean], medium:[thRule, thTwo], spicy:[thRe, thRule] }[level], level, "E", level === "spicy" ? {} : { full:level === "sweet" || level === "mild" && i % 3 === 0 });
  const thHyp0 = l => thMean("mild");
  /* ---------- F: do they fill it? ---------- */
  const wFill = (level, i, o, used) => PQ1(used, { sweet:[thFill], mild:[thFill, thOpen], medium:[thOpen, l => thFill("mild")], spicy:[thRange, thThree] }[level], level, "F");
  /* ---------- G, H: find a side. The squares fade ---------- */
  const TRP = { sweet:[[3, 4, 5], [6, 8, 10], [5, 12, 13], [9, 12, 15]], mild:[[9, 12, 15], [8, 15, 17], [12, 16, 20], [5, 12, 13], [15, 20, 25], [7, 24, 25], [6, 8, 10]] }, NRT = { h:[[4, 5], [2, 3], [5, 6], [3, 7], [4, 7], [6, 7], [5, 8], [3, 5]], s:[[7, 3], [6, 4], [9, 5], [8, 3], [9, 4], [8, 5], [10, 7], [7, 5]] };
  const DCP = { h:[[2.4, 3.5], [6.2, 4.8], [3.7, 5.1], [7.5, 2.9], [8, 11], [7, 12], [9, 14], [6, 13], [4.5, 6.8]], s:[[6.5, 4.2], [9.3, 5.8], [7.4, 3.1], [12.5, 9.6], [14, 9], [15, 11], [13, 8], [16, 7]] }, RTP = { h:[[7, 9], [11, 25], [20, 16], [13, 36], [15, 49], [32, 4], [19, 81]], s:[[16, 9], [9, 4], [36, 13], [4, 21], [49, 15], [25, 11], [81, 19]] };
  function sideC(level, i, used, hy){
    const li = li_(level), k = (hy ? "G" : "H") + li; let A, sl, M, S, K, miss = 2, ex = true, tx;
    if(li === 0 || li === 1 && i % 2 === 0){ const [a, b, c] = uq(used, () => pick(TRP[level]), y => k + y); miss = hy ? 2 : rnd(0, 1); A = [a * a, b * b]; K = hy ? [a, b] : [c, [b, a][miss]]; }
    else if(li < 3){ const [p, q] = uq(used, () => pick((li === 1 ? NRT : DCP)[hy ? "h" : "s"]), y => k + y); K = [p, q]; if(hy) A = [sq2(p), sq2(q)]; else { miss = rnd(0, 1); const m = r6(sq2(p) - sq2(q)); A = miss ? [sq2(q), m] : [m, sq2(q)]; } }
    else { const [u, v] = uq(used, () => pick(RTP[hy ? "h" : "s"]), y => k + y); if(hy){ A = [u, v]; } else { miss = 0; A = [u, v]; } K = null; }
    S = r6(A[0] + A[1]); const T3 = [A[0], A[1], S], t = li === 0 ? { r:0, fl:half() } : { r:pick([0, 25, -30, 90, 115, 150, 180, 205, -65]), fl:half() }; M = T3[miss]; ex = isRt(M) && isInt(rt_(M)); const nm = hy ? "hypotenuse" : "missing side", lab = T3.map((v, j) => j === miss ? "?" : `${rT(v)} cm`), z = Object.assign({ a:Math.sqrt(A[0]), b:Math.sqrt(A[1]), sl:lab, u:miss }, t), kn = [0, 1, 2].filter(j => j !== miss), big = hy ? null : S, oth = hy ? null : T3[kn.find(j => j !== 2)];
    const sum = hy ? nw_(`${nP(A[0])} + ${nP(A[1])} = ${nP(S)}`) : nw_(`${nP(S)} ${MINUS} ${nP(oth)} = ${nP(M)}`), side = ex ? nP(rt_(M)) : li === 1 ? rH(M) : dpT(Math.sqrt(M), 1);
    const small = Math.min(...T3.map(Math.sqrt)) / Math.sqrt(S) < .42;
    return DRQ("sd" + k + T3 + miss, { ask:li === 0 ? `Fill in the three squares. Then find the ${nm}.` : li === 1 ? `How big is the missing square? Then find the ${nm}${ex ? "" : ", exactly"}.` : li === 2 ? `How long is the ${nm}, to 1 decimal place?` : `How long is the ${nm}? ${i % 2 ? "Say what each root sign tells you." : ""}`,
      fig:() => li === 0 ? picS(sqB(z, small ? [null, null, null] : T3, false), .18, 78) : li === 1 ? picS(sqB(z, [null, null, null], false), .165, 76) : picS(triP(Object.assign({ W:420, H:240 }, z)), .16, 70),
      figKey:() => li === 0 && !small ? picS(sqB(z, T3, true), .18, 78) : li < 2 ? picS(sqB(z, T3.map(v => ({ t:`${nP(v)}` })), true), .165, 76) : picS(triP(Object.assign({ W:420, H:240 }, z)), .16, 70),
      steps:(L, key) => (li === 0 && small ? NBL("The three squares:", T3.map(nP).join(", "), key, "cm²") : "") + (li === 0 ? NBL("The side of the missing square:", side, key, "cm") : L <= 1 || key ? NBL("The missing square:", key ? sum : "", key, "cm²") + NBL(hy ? "The hypotenuse:" : "The missing side:", side, key, "cm") : wls(li === 2 ? 2 : 3) + NBL("Answer:", side, key, "cm")), why:hy ? "The missing square is the biggest: join the other two." : "The missing square is only a part of the biggest: take away." });
  }
  const wHy = (level, i, o, used) => sideC(level, i, used, true), wSh = (level, i, o, used) => sideC(level, i, used, false);
  /* ---------- I: exactly, and about ---------- */
  const wEx = (level, i, o, used) => PQ1(used, { sweet:[l => fsBtw("mild"), l => fsSense("sweet")], mild:[fsExact, fsBtw], medium:[fsEqn, l => fsWhich("medium"), fsDec], spicy:[fsIso, fsRoot, fsWhich] }[level], level, "I", { n:1 });
  /* ---------- J: is it a right angle? ---------- */
  const wTest = (level, i, o, used) => PQ1(used, { sweet:[raArea, raLong, raKind], mild:[raTest, raKind, raFix, raLong], medium:[raTest, raMe, raStory], spicy:[raTest, raQuad, raOpen] }[level], level, "J", { n:li_(level) >= 2 ? 1 : 0 });
  /* ---------- K: triads ---------- */
  const wTri = (level, i, o, used) => PQ1(used, { sweet:[raTriad, raBig, raPair], mild:[raTriad, raComp, raBig, raPair], medium:[raTriad, raComp, raBig, raTri], spicy:[raAdd, raNear, raOdd, raTri] }[level], level, "K");
  /* ---------- L: draw it first ---------- */
  function wStory(level, i, o, used){
    const li = li_(level), it = uq(used, () => { const f = pick({ sweet:[fsStory], mild:[fsStory, fsPosts], medium:[fsStory, fsStory, fsBuy], spicy:[fsSlip, fsTree, fsRide, fsStory3] }[level]), y = f(level); return y && y.steps ? y : null; }, y => "L" + stripT(y.q));
    const q = fromQ(it, "L", { n:0 }), st = q.steps; return Object.assign(q, { ask:it.q + (li < 2 ? " Draw the triangle, and mark the right angle." : ""), full:true, fig:"", figKey:"", steps:(L, key) => key ? st(L, key) : `<div class="stR2 ind"><div class="drawBox sk" style="--drawH:${li < 2 ? 36 : 34}mm"></div><div>${wls(2)}${st(Math.min(L, 1), false)}</div></div>` });
  }
  const fsStory3 = () => fsStory("medium");
  /* ---------- M: find the triangle ---------- */
  const wMore = (level, i, o, used) => PQ1(used, { sweet:[l => fsMapP(), fsWalk], mild:[fsRoof, l => fsMapP(), fsWalk], medium:[fsRhom, fsShare, l => fsRoof("mild"), mxDiag], spicy:[fsBase, fsRod, fsEarly, mxDiag] }[level], level, "M", { n:li_(level) ? 2 : 1 });
  /* two towns on a map, drawn for the paper */
  function fsMapP(){ const it = fsMap("sweet"), { P, Q } = it.mq, x = Math.min(P[0], Q[0]), y = Math.min(P[1], Q[1]), a = Math.abs(P[0] - Q[0]), b = Math.abs(P[1] - Q[1]), u = 26, W = (a + 2) * u + 12, H = (b + 2) * u + 12, T = p => [6 + (p[0] - x + 1) * u, H - 6 - (p[1] - y + 1) * u]; let s = ""; for(let i = 0; i <= a + 2; i++) s += `<path d="M${6 + i * u} 6V${H - 6}" stroke="#cbd5e1" stroke-width="1.3"/>`; for(let j = 0; j <= b + 2; j++) s += `<path d="M6 ${6 + j * u}H${W - 6}" stroke="#cbd5e1" stroke-width="1.3"/>`; const [p, q] = [T(P), T(Q)]; s += `<path d="M${p}L${q}" stroke="#1d4ed8" stroke-width="3.4" stroke-dasharray="9 6"/>` + [[p, q, "A"], [q, p, "B"]].map(([c, d, t]) => `<ellipse cx="${c[0]}" cy="${c[1]}" rx="6" ry="6" fill="#0f172a"/>${txG(c[0], c[1] + (c[1] > d[1] ? 21 : -11), t, 19, COLF.ink)}`).join(""); it.pic = svgQ(W, H, s, "mapP", "Two towns, A and B, on a square grid"); return it; }
  /* ---------- N: join, take away, or test? ---------- */
  const wWay = (level, i, o, used) => i % 2 ? PQ1(used, { sweet:[mxWay], mild:[mxOdd, raConv], medium:[mxUnits, raConv, mxOdd], spicy:[mxEither, mxUnits] }[level], level, "N", { n:li_(level) >= 2 ? 2 : 0 }) : PQR(used, [mxWay], level, "N", { full:true });
  /* ---------- O, P: what went wrong? · always, sometimes, never ---------- */
  const thMisW = misQ("py-tmis", THM, { sweet:["sides", "bottom", "twice"], mild:["any", "sides", "bottom"], medium:["letter", "any", "twice"], spicy:["sum", "letter", "any"] });
  const wMis = (level, i, o, used) => PQ1(used, li_(level) ? [thMisW, fsLine, fsMis, raLine, raMis] : [thMisW, fsMis, raMis], level, "O", { full:true });
  const wAsn = (level, i, o, used) => PQR(used, i % 2 && li_(level) === 3 ? [raBack] : [thAsn], level, "P", { full:true });
  /* ---------- Q: pieces to cut out ---------- */
  function wCutP(level, i, o, used){
    const [a, b] = uq(used, () => pick([[3, 4], [2, 4], [3, 5], [4, 6], [2, 5]]), y => "Q" + y), G = PY.puzGeo(a, b, 460, 350), A = a * a, B = b * b, pic = x => mmW(PY.puzSVG(G, null, Object.assign({ paper:true, numbers:true }, x)), .36, 168);
    return DRQ("cu" + [a, b], { full:true, cc:"wsPg", ask:`<b>Cut and move.</b> The shorter sides of this right-angled triangle are ${a} and ${b} units. One square is cut into four pieces, and the other stays whole. Cut out the five pieces, and slide them to fill the square on the hypotenuse. They don’t need to turn.`, fig:() => pic({ cut:true }), figKey:() => mmW(PY.puzSVG(G, null, { paper:true, key:true, numbers:true }), .22, 110), steps:(L, key) => p2_(["How big is the square that you cut?", nP(B), "square units"], ["How big is the one that stayed whole?", nP(A), "square units"], key) + QL("So how big is the square on the hypotenuse, and how do you know?", `${A} + ${B} = ${A + B} square units: the pieces fill it, with no gaps and nothing left over`, key) + QL("Draw a triangle with no right angle, and the squares on its sides. Would the same thing work?", "No: the two smaller squares are too big or too small", key), why:"" });
  }
  const p2_ = (x, y, key) => NBL(x[0], x[1], key, x[2]) + NBL(y[0], y[1], key, y[2]);
  /* ---------- R: test the corners in your room ---------- */
  const wRoom = PAGE("R", () => DRQ("rm", { full:true, cc:"wsPg", ask:"<b>Is it really a right angle?</b> Builders test a corner with a tape measure. Test some corners in your room: a door frame, a desk, a window, a book, a whiteboard. You need a tape measure or a ruler, and a calculator.", steps:(L, key) => key ? DIFF("Check that the two shorter sides are squared and joined, that the longest side is squared on its own, and that ‘close’ is judged against how well a tape can measure.") : `<ol class="stp4"><li>From the corner, measure along one edge and make a mark. Do the same along the other edge.</li><li>Measure straight across, from one mark to the other.</li><li>Square all three lengths. Do the two smaller squares fill the biggest?</li><li>Before you square them, look: do you <b>think</b> it is a right angle?</li></ol>` + BLT(["The corner", "I think", "One edge (cm)", "Other edge (cm)", "Across (cm)", "Smaller two, joined", "Biggest", "Right angle?"], upTo(6).map(() => [""]), "tall") + HD("Your squares may not match exactly, even when the corner is good. Why?") + wls(2) + HD("Mark 30 cm along one edge and 40 cm along the other. How far across should it be? Try it on the best corner that you found.") + wls(1), why:"" }));
  /* ---------- S: not only squares (goes further than the dot points) ---------- */
  function shpS(k, z, T, key){                                                             /* half-circles, or triangles with three equal sides, on the sides of a right-angled triangle */
    const [a, b] = z, c = Math.hypot(a, b), V = [[0, 0], [a, 0], [0, b]], E = [[0, 1, 2], [2, 0, 1], [1, 2, 0]], P = [], outs = E.map(([i, j, m]) => { const p = V[i], q = V[j], r = V[m], d = [q[0] - p[0], q[1] - p[1]], L = Math.hypot(...d); let n = [-d[1] / L, d[0] / L]; if((r[0] - p[0]) * n[0] + (r[1] - p[1]) * n[1] > 0) n = [-n[0], -n[1]]; const M = [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2], h = k === "tri" ? L * Math.sqrt(3) / 2 : L / 2, top = [M[0] + n[0] * h, M[1] + n[1] * h], g = k === "tri" ? .34 : .44; P.push(top, p, q); if(k !== "tri") [[.35, 1], [-.35, 1]].forEach(([u, v]) => P.push([M[0] + d[0] * u + n[0] * h * v, M[1] + d[1] * u + n[1] * h * v])); return { p, q, top, r:L / 2, ctr:[M[0] + n[0] * h * g, M[1] + n[1] * h * g], sw:n[0] * d[1] - n[1] * d[0] > 0 ? 0 : 1 }; });
    const xs = P.map(p => p[0]), ys = P.map(p => p[1]), u = Math.min(300 / (Math.max(...xs) - Math.min(...xs)), 250 / (Math.max(...ys) - Math.min(...ys))), W = (Math.max(...xs) - Math.min(...xs)) * u + 16, H = (Math.max(...ys) - Math.min(...ys)) * u + 16, F = p => [8 + (p[0] - Math.min(...xs)) * u, H - 8 - (p[1] - Math.min(...ys)) * u]; let s = "";
    outs.forEach((e, j) => { const p = F(e.p), q = F(e.q), t = F(e.top); s += k === "tri" ? `<path d="M${p.map(f1n)}L${t.map(f1n)}L${q.map(f1n)}Z" fill="#f1f5f9" stroke="#475569" stroke-width="2.4" stroke-linejoin="round"/>` : `<path d="M${p.map(f1n)}A${f1n(e.r * u)} ${f1n(e.r * u)} 0 0 ${e.sw} ${q.map(f1n)}Z" fill="#f1f5f9" stroke="#475569" stroke-width="2.4"/>`; });
    s += `<path d="M${V.map(p => F(p).map(f1n)).join("L")}Z" fill="#fff" stroke="${COLF.ink}" stroke-width="2.8" stroke-linejoin="round"/>` + PY.raMark(F(V[0]), F(V[1]), F(V[2]), 13); outs.forEach((e, j) => { const [x, y] = F(e.ctr); s += T[j] === "?" ? txG(x, y + 7, "?", 24, COLF.ink) : txG(x, y + 6, T[j], 17, COLF.ink); }); void c; void key;
    return svgQ(W, H, s, "shpS", k === "tri" ? "A right-angled triangle with a three-sided shape on each side" : "A right-angled triangle with a half-circle on each side");
  }
  function wShape(level, i, o, used){
    const li = li_(level), k = i % 2 ? "tri" : "cir", nm = k === "tri" ? "triangle with three equal sides" : "half-circle", [a, b] = uq(used, () => pick(li < 2 ? [[3, 4], [4, 3], [6, 8], [2, 3], [3, 5]] : [[5, 12], [4, 5], [3, 6], [6, 7]]), y => "S" + k + y), f = li === 0 ? 1 : pick([.5, 2, 3]), A = r6(a * a * f), B = r6(b * b * f), S = r6(A + B), tk = li >= 1 && Math.random() < .5, T = tk ? [caT(A), "?", caT(S)] : [caT(A), caT(B), "?"];
    return DRQ("sh" + k + [a, b, f, tk], { ask:`<b>Going further.</b> There is a ${nm} on each side of this right-angled triangle, not a square. How big is the missing one?`, fig:() => picS(shpS(k, [a, b], T), .19, 70), steps:(L, key) => NBL("The missing area:", nP(tk ? B : S), key, "cm²") + (li >= 1 ? QL("Why do these areas join in the same way as squares?", "Each shape fills the same share of the square on its side, so when the squares fit, the shapes fit as well", key) : ""), why:tk ? `${nP(S)} ${MINUS} ${nP(A)} = ${nP(B)}` : `${nP(A)} + ${nP(B)} = ${nP(S)}` });
  }
  /* ---------- T: fluency ---------- */
  function wFlu(level, i, o, used){
    const li = li_(level), one = (k, L) => uq(used, () => pick(L), y => "S" + k + y), j = one("a", [[9, 16], [25, 11], [20, 30], [36, 64], [12, 13], [49, 15], [7, 18]]), t = one("b", [[50, 20], [100, 64], [61, 25], [40, 31], [169, 144], [90, 9], [52, 16]]), tr = one("c", li ? [[8, 15, 17], [9, 12, 15], [7, 24, 25], [20, 21, 29]] : [[3, 4, 5], [6, 8, 10], [5, 12, 13], [9, 12, 15]]), tk = one("d", li ? [[15, 9, 12], [17, 8, 15], [25, 7, 24], [20, 12, 16]] : [[5, 3, 4], [10, 6, 8], [13, 5, 12], [15, 9, 12]]), ex = one("e", [[2, 3], [1, 4], [4, 5], [3, 5], [2, 5], [1, 2]]), ch = one("f", [[4, 5, 6, 0], [6, 8, 10, 1], [5, 6, 8, 0], [5, 12, 13, 1], [7, 8, 11, 0], [2, 3, 4, 0]]), lg = one("g", [["PQR", "Q", "PR"], ["XYZ", "X", "YZ"], ["KLM", "M", "KL"], ["ABC", "B", "AC"]]), kk = one("h", [2, 4, 5, 10]);
    const Q = [[`Squares of ${A_(j[0])} and ${A_(j[1])} join. How big?`, A_(j[0] + j[1])], [`Two squares join to make ${A_(t[0])}. One is ${A_(t[1])}. The other?`, A_(t[0] - t[1])], [`Shorter sides ${tr[0]} and ${tr[1]}. The hypotenuse?`, tr[2]], [`Hypotenuse ${tk[0]}, one side ${tk[1]}. The other side?`, tk[2]], [`Shorter sides ${ex[0]} and ${ex[1]}. The hypotenuse, exactly?`, rH(ex[0] ** 2 + ex[1] ** 2)], [`Sides ${ch.slice(0, 3).join(", ")}: a right angle?`, ch[3] ? "yes" : "no"], [`Triangle ${lg[0]} has a right angle at ${lg[1]}. The hypotenuse?`, lg[2]], [`3, 4, 5, made ${kk} times as long?`, `${3 * kk}, ${4 * kk}, ${5 * kk}`]];
    return DRQ("fl" + [j, t, tr, tk, ex, ch, kk], { full:true, cc:"wsFlu", ask:"Quick ones. (Lengths are in centimetres.)", steps:(L, key) => PARTS(Q, key), why:"" });
  }

  /* ---------- the page ---------- */
  const TYPES = [
    T_("A", "#6d28d9", "#f5f3ff", 2, "Which side is the hypotenuse?", "Trace it, name it, and spot a triangle without one.", "it faces the right angle", "Look straight across from the right angle.", SAFE(wHyp), { max:12 }),
    T_("B", "#1d4ed8", "#eff6ff", 2, "The missing square", "Two areas are known. How big is the third?", "9 + 16 = 25 cm²", "Is the missing square the biggest one?", SAFE(wThird), { max:12 }),
    T_("C", "#15803d", "#f0fdf4", 2, "Draw the squares", "On dots at true size, then compare the areas.", "5 cm² = 4 cm² + 1 cm²", "Same steps on every side of a square.", SAFE(wDrawSq), { max:6 }),
    T_("D", "#0369a1", "#f0f9ff", 1, "A frame and four triangles", "Take four triangles from a square frame.", "49 − 24 = 25 cm²", "What is left when the triangles go?", SAFE(wFrame), { max:6 }),
    T_("E", "#7c3aed", "#f5f3ff", 1, "Say the theorem", "In words, then with letters.", "c² = a² + b²", "Three squares, and a right angle.", SAFE(wSay), { max:6 }),
    T_("F", "#c2410c", "#fff7ed", 1, "Do they fill it?", "Too small, just right or too big.", "4 + 9 = 13, not 16", "Join the smaller two, and compare.", SAFE(wFill), { max:8 }),
    T_("G", "#be185d", "#fdf2f8", 2, "Find the hypotenuse", "Join two squares, then go back to a side.", "9 + 16 = 25, so 5 cm", "Area first, then the side.", SAFE(wHy), { max:14 }),
    T_("H", "#b45309", "#fffbeb", 2, "Find a shorter side", "Take one square from the biggest.", "169 − 25 = 144, so 12 cm", "The missing square is only a part.", SAFE(wSh), { max:14 }),
    T_("I", "#0f766e", "#f0fdfa", 2, "Exactly, and about", "Root signs, whole numbers either side, decimals.", `${RAD(41)} cm, about 6.4 cm`, "Exact first. Round at the end.", SAFE(wEx), { max:12 }),
    T_("J", "#4338ca", "#eef2ff", 2, "Is it a right angle?", "Three sides to test.", "25 + 144 = 169: yes", "The biggest square goes on its own.", SAFE(wTest), { max:12 }),
    T_("K", "#0e7490", "#ecfeff", 2, "Pythagorean triads", "Whole numbers that fit, made bigger and smaller.", "3, 4, 5 and 30, 40, 50", "Square all three.", SAFE(wTri), { max:10 }),
    T_("L", "#1e40af", "#eff6ff", 1, "Draw it first", "Ladders, screens, wires and gates.", "a 5 m ladder, 3 m from the wall", "Where is the right angle?", SAFE(wStory), { max:8 }),
    T_("M", "#a21caf", "#fdf4ff", 2, "Find the triangle", "Shapes and maps with a right-angled triangle inside.", "half of an isosceles triangle", "Draw the line that makes a right angle.", SAFE(wMore), { max:10 }),
    T_("N", "#334155", "#f8fafc", 1, "Join, take away, or test?", "Choose the way in before you work anything out.", "the ladder is the longest: take away", "What is known, and what is wanted?", SAFE(wWay), { max:6 }),
    T_("O", "#dc2626", "#fef2f2", 1, "Spot the mistake", "Somebody’s work to put right.", "“6 + 8 = 14 cm”", "What went wrong?", SAFE(wMis), { max:10 }),
    T_("P", "#0f766e", "#f0fdfa", 1, "Always, sometimes or never?", "Statements to test with triangles of your own.", "“the shorter sides are equal”", "Can you find one that breaks it?", SAFE(wAsn), { max:4 }),
    T_("Q", "#a21caf", "#fdf4ff", 1, "Cut and move", "Five pieces that fill the biggest square.", "scissors and glue", "Nothing added, nothing left over.", SAFE(wCutP), { max:2, off:true, tag:"scissors", tagCls:"extra" }),
    T_("R", "#475569", "#f8fafc", 1, "Test the corners in your room", "A recording sheet for a tape measure.", "door, desk, window", "Three lengths tell you.", SAFE(wRoom), { max:1, off:true, tag:"page", tagCls:"extra" }),
    T_("S", "#7c3aed", "#f5f3ff", 2, "Not only squares", "Half-circles and other shapes on the three sides.", "9 cm² and 16 cm² again", "Goes further than the dot points.", SAFE(wShape), { max:6, off:true, tag:"further", tagCls:"extra" }),
    T_("T", "#475569", "#f8fafc", 1, "Fluency", "Eight quick ones from the whole page.", "5, 12: 13", "Quick ones.", SAFE(wFlu), { max:5, off:true, tag:"extra", tagCls:"extra" })
  ];
  function example(o){
    OPTS = o; const any = s => s.split("").some(onT); if(!any("ABCDEFGHIJKLMNOP")) return "";
    if(!any("ABCDEFGHI") && any("JK") && !any("LMN")) return exS(picS(triP({ a:5, b:6, g:93.8, W:330, H:210, fs:22, nora:true, sl:["5 cm", "6 cm", "8 cm"] }), .14, 52), "is the corner between 5 cm and 6 cm a right angle?", [["The smaller two", "25 + 36 = 61", "join their squares"], ["The biggest", "8 × 8 = 64", "it goes on its own"], ["Compare", "61 is not 64", "so there is no right angle"]]);
    return exS(picS(triP({ a:4, b:3, W:330, H:250, fs:19, al:["16 cm²", "9 cm²", "?"], u:2 }), .14, 52), "the shorter sides are 3 cm and 4 cm. How long is the hypotenuse?", [["The two squares", "9 cm² and 16 cm²", "areas, not lengths"], ["Join them", "9 + 16 = 25 cm²", "the biggest square"], ["Its side", "5 × 5 = 25, so 5 cm", "back from the area to a length"]]);
  }
  startPage({ title:"Pythagoras’ Theorem", paper:"Pythagoras’ Theorem", code:() => "Stage 4 · MA4\u2011PYT\u2011C\u201101",
    types:TYPES, levels:LV_(["the squares are drawn, and the sides are whole", "less help, and exact roots", "only the triangle, and decimals", "roots, two steps, and explain"]), example,
    yourTurn:turnOn([["A", "Draw a right-angled triangle turned an unusual way. Which side is the hypotenuse?"], ["BF", "Write three areas that fit exactly, and three that don’t."], ["C", "Draw a right-angled triangle of your own on dots, and the squares on its sides."], ["DE", "Explain the theorem to somebody who has never seen it, with a picture."], ["GH", "Make up a triangle whose missing side is a whole number. How did you choose it?"], ["I", "When is a root better than a decimal? When is a decimal better?"], ["J", "Write three lengths that make a corner a little wider than a right angle."], ["K", "Make four new triads from 5, 12, 13."], ["LM", "Write a story about a garden, a ramp or a roof, and solve it."], ["N", "How do you decide whether to join or to take away?"]], ["Which question did you check in a second way? Say how.", "Write a question like one of these for a friend, and its answer."]),
    api:{} });
