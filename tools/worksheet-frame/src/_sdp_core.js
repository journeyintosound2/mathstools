  /* =====================================================================
     SQUARES AND SQUARE ROOTS ON DOT PAPER: THE WORKSHEET'S BANK (built file: do not edit)
     Written by tools/pythagoras-quiz/build.py: the pictures (pics.js) and the quizzes' question
     makers (paper needs no engine); then the linear family's ws/common.js, the functions family's
     ws/fcom.js, the fractions family's ws/frc.js, Multistage Probability's ws/prob.js, and this family's ws/pyw.js and ws/sdp.js.
     Change any of these files, then re-run build.py and tools/worksheet-frame/rebuild.py . squares-on-dot-paper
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
     SQUARES AND SQUARE ROOTS ON DOT PAPER (tools/pythagoras-quiz/ws/sdp.js):
     the sections and their questions. How big is a square, then back from
     the area to the side.
     ===================================================================== */
  /* ---------- A: how big is it? ---------- */
  const wBig = (level, i, o, used) => PQ1(used, { sweet:[saArea, saHalf, saArea], mild:[saArea], medium:[saArea], spicy:[saArea] }[level], level, "A", { n:li_(level) ? 1 : 0 });
  /* ---------- B: cut off the corners ---------- */
  function wCut(level, i, o, used){
    const li = li_(level), [a, b] = uq(used, () => pick([[[1, 1], [2, 1], [1, 2]], [[2, 1], [3, 1], [3, 2], [1, 3]], [[4, 1], [3, 2], [4, 2], [2, 3]], [[4, 3], [5, 2], [5, 1], [3, 4], [5, 3]]][li]), y => "B" + y), n = a + b, A = a * a + b * b, t = a * b / 2, box = { box:[Math.floor((Math.max(6, n + 2) - n) / 2), 0, n], cor:1 };
    return DRQ("ct" + [a, b], { ask:`The dots are 1 cm apart. ${li < 2 ? "Take the four corners off the upright square, to find the tilted one." : "Draw an upright square round the tilted one, and take off its corners. How big is the tilted square?"}`, fig:() => picS(dotP(a, b, li < 2 ? box : {}), .2, 76), figKey:() => picS(dotP(a, b, box), .2, 76), steps:(L, key) => L < 2 || key ? NBL("The upright square:", nP(n * n), key, "cm²") + (L === 0 ? NBL("One corner:", nP(t), key, "cm²") : "") + NBL("All four corners:", nP(4 * t), key, "cm²") + NBL("The tilted square:", nP(A), key, "cm²") : wls(L === 2 ? 2 : 3) + NBL("The tilted square:", nP(A), key, "cm²"), why:`Each corner is half of a ${a} by ${b} rectangle.` });
  }
  /* ---------- C: draw the square ---------- */
  const DRA = [[[2, 0], [3, 0], [1, 1], [2, 2]], [[2, 1], [3, 1], [2, 2], [1, 1]], [[3, 2], [4, 1], [3, 1], [4, 2]], [[3, 2], [4, 1], [4, 2], [5, 1], [3, 3]]];
  function wDraw(level, i, o, used){
    const li = li_(level), [a, b] = uq(used, () => pick(DRA[li]), y => "C" + y), A = a * a + b * b, n = 6, off = [Math.floor((n - a - b) / 2) + b, Math.floor((n - a - b) / 2)], S = PY.sqPts({ p:off, v:[a, b] }), rt = li === 3;
    return DRQ("dr" + A, { ask:rt ? `Draw a square with sides of exactly ${rC(A)}. The dots are 1 cm apart.` : `Draw a square with an area of ${A_(A)}. The dots are 1 cm apart.`, fig:() => trueS(dotG(n, n)), figKey:() => trueS(dotG(n, n, P => plyS(P, S, COLF.ok, "#dcfce7") + okA(P, S, `${A} cm²`))), steps:(L, key) => rt ? NBL("Its area:", A, key, "cm²") : L >= 1 ? NBL("Its side is exactly:", isRt(A) ? nP(rt_(A)) : rH(A), key, "cm") : NBL("How do you know? Count:", b ? a === 1 ? "4 halves" : "4 whole squares and 8 halves" : `${a} rows of ${a}`, key), why:b ? `Each side goes ${a} across and ${b} up, then turns.` : "" });
  }
  /* ---------- D: a line to build on ---------- */
  function wLineS(level, i, o, used){
    const li = li_(level), [a, b] = uq(used, () => pick([[[1, 1], [2, 0], [2, 2], [3, 0]], [[2, 1], [1, 2], [3, 1], [2, 2]], [[3, 2], [2, 3], [4, 1], [1, 4]], [[3, 2], [4, 2], [2, 4], [1, 4], [4, 1]]][li]), y => "D" + y), A = a * a + b * b, nx = 6, y0 = Math.floor((nx - a - b) / 2), x0 = y0 + b, p = [x0, y0], S = PY.sqPts({ p, v:[a, b] });
    const seg = P => { const u = P(p), v = P([x0 + a, y0 + b]); return `<path d="M${u.map(f1n)}L${v.map(f1n)}" stroke="#1d4ed8" stroke-width="4.6" stroke-linecap="round"/>`; };
    return DRQ("ln" + [a, b], { ask:"Draw a square on this line. The dots are 1 cm apart. How long is the line?", fig:() => trueS(dotG(nx, nx, seg)), figKey:() => trueS(dotG(nx, nx, P => plyS(P, S, COLF.ok, "#dcfce7") + seg(P) + okA(P, S, `${A} cm²`))), steps:(L, key) => NBL("The square’s area:", A, key, "cm²") + (L >= 1 || isRt(A) ? NBL("So the line is exactly:", isRt(A) ? nP(rt_(A)) : rH(A), key, "cm") : NBL("The line is between", `${flr(A)} cm and ${flr(A) + 1} cm`, key)), why:isRt(A) ? "" : `${RAD(A)} is about ${d1(Math.sqrt(A))}: check with a ruler.` });
  }
  /* ---------- E: from the area to the side ---------- */
  const wSide = (level, i, o, used) => i % 3 === 2 && li_(level) < 2 ? PQ1(used, [saWhole], level, "E") : PQ1(used, [saSide], level, "E", { n:li_(level) === 2 ? 1 : 0 });
  /* ---------- F: between two whole numbers ---------- */
  const wBtw = (level, i, o, used) => PQ1(used, { sweet:[l => saBet("mild")], mild:[saBet], medium:[saBet], spicy:[saClose, saBet] }[level], level === "spicy" && i % 2 ? "medium" : level, "F", { n:li_(level) ? 1 : 0 });
  /* ---------- G, H: roots on a line · in order ---------- */
  const wRl = (level, i, o, used) => PQ1(used, [saLine], lwL(level) === "spicy" ? "medium" : lwL(level), "G", { full:true });
  const wRo = (level, i, o, used) => PQ1(used, [saOrd], lwL(level), "H", { full:true });
  /* ---------- I: twice as long, twice as big · growing ---------- */
  const wTwice = (level, i, o, used) => PQ1(used, { sweet:[saDbl, saTwo], mild:[saDbl, saNext], medium:[saDbl, saNext], spicy:[saDbl] }[level], level, "I", { n:li_(level) ? 1 : 0 });
  /* ---------- J: which areas can be made? ---------- */
  const wCan = (level, i, o, used) => i % 2 ? PQ1(used, [saPat], li_(level) === 3 ? "spicy" : "medium", "J") : PQ1(used, [saCan], "spicy", "J", { full:true });
  /* ---------- K, L: mistakes · always, sometimes, never ---------- */
  const wMis = (level, i, o, used) => PQ1(used, [saMis], level, "K", { full:true });
  const wAsn = (level, i, o, used) => PQR(used, [saTrue], li_(level) === 3 ? "spicy" : "medium", "L", { full:true });
  /* ---------- M: every square on a five by five board ---------- */
  const EIGHT = [[1, 0], [1, 1], [2, 0], [2, 1], [2, 2], [3, 0], [3, 1], [4, 0]];
  function wEvery(){
    const mini = z => { const u = 30, W = 4 * u + 20, P = p => [10 + p[0] * u, W - 10 - p[1] * u]; let s = ""; if(z){ const n = z[0] + z[1], k = Math.floor((4 - n) / 2), S = PY.sqPts({ p:[k + z[1], k], v:z }), A = z[0] ** 2 + z[1] ** 2; s = plyS(P, S, COLF.ok, "#dcfce7", 2.6) + (A < 5 ? "" : okA(P, S, String(A), 20)); } for(let i = 0; i < 5; i++) for(let j = 0; j < 5; j++){ const [x, y] = P([i, j]); s += `<ellipse cx="${x}" cy="${y}" rx="2.8" ry="2.8" fill="#475569"/>`; } return picS(svgQ(W, W, top_(s), "dotP", "Five rows of five dots"), .225, 60); };
    const grid = key => `<div class="dots9">${upTo(9).map(j => { const z = key ? EIGHT[j] : null; return `<div>${mini(z)}<div>Area: ${key ? z ? `<b class="gK">${z[0] ** 2 + z[1] ** 2}</b> cm²` : "–" : `<span class="ln"></span> cm²`}</div></div>`; }).join("")}</div>`;
    return DRQ("ev", { full:true, cc:"wsPg", ask:"<b>Every size of square.</b> Each board has five rows of five dots. Call each gap between dots 1 cm (this page is drawn smaller). Draw a square with a different <b>area</b> on each board. Its corners must be on dots, and it may be tilted. (There may be more boards than you need.)", steps:(L, key) => grid(key) + QL("How many different sizes are there?", "Eight: 1, 2, 4, 5, 8, 9, 10 and 16 cm²", key) + QL("How do you know that you have them all?", "Try every way to go across and up: 1 and 0, 1 and 1, 2 and 0, 2 and 1 … as long as across and up together are no more than 4", key) + QL("Which sizes have a side that isn’t a whole number of centimetres?", `2, 5, 8 and 10 cm². Their sides are ${[2, 5, 8, 10].map(v => RAD(v)).join(", ")} cm`, key), why:"" });
  }
  /* ---------- N: across and up ---------- */
  function wAcr(){
    const T = key => `<table class="auG"><tr><th>up ↓ · across →</th>${upTo(6).map(a => `<th>${a}</th>`).join("")}</tr>${upTo(6).map(b => `<tr><th>${b}</th>${upTo(6).map(a => `<td class="g">${key || a === 2 && b === 1 ? a || b ? a * a + b * b : "–" : ""}</td>`).join("")}</tr>`).join("")}</table>`, IN = v => upTo(6).some(a => upTo(6).some(b => a * a + b * b === v)), NO = upTo(20).map(k => k + 1).filter(v => !IN(v));
    return DRQ("ac", { full:true, cc:"wsPg", ask:"<b>Across and up.</b> A line on dot paper goes some dots across and some dots up, and a square is drawn on it. Fill in the area of each square. One is done: 2 across and 1 up makes 5 cm². Draw the first few on dot paper to check.", steps:(L, key) => T(key) + QL("What is the quick way to fill in a box, without drawing?", "Multiply each number by itself, and join the two areas", key) + QL("Which numbers from 1 to 20 are never in the table?", NO.join(", "), key) + QL("25 is in the table four times. What is the same about those four squares, and what is different?", "All four are 25 cm², with sides of 5 cm. Two are upright (5 and 0), and two are tilted (3 and 4)", key) + QL("Choose an area that is in the table. How long is the side of its square, exactly?", "The square root of the area: for 13 cm² it is " + rC(13), key), why:"" });
  }
  /* ---------- O: two squares into one, to cut out ---------- */
  function wTwo(){
    const s = 6 * CM, sq = (x, y) => `<rect x="${x}" y="${y}" width="${s}" height="${s}" fill="#fff" stroke="#111827" stroke-width="2.4"/><path d="M${x} ${y}L${x + s} ${y + s}" stroke="#111827" stroke-width="2.2" stroke-dasharray="9 6"/>` + txG(x + s * .3, y + s * .74, "18 cm²", 20, COLF.mut) + txG(x + s * .7, y + s * .32, "18 cm²", 20, COLF.mut), h = Math.sqrt(72) * CM;
    const fig = () => trueS(svgQ(2 * s + 70, s + 12, sq(6, 6) + sq(s + 60, 6), "cutP", "Two squares, 6 cm by 6 cm, each cut from corner to corner")), figK = () => picS(svgQ(h + 12, h + 12, `<rect x="6" y="6" width="${f1n(h)}" height="${f1n(h)}" fill="#dcfce7" stroke="${COLF.ok}" stroke-width="3"/><path d="M6 6L${f1n(6 + h)} ${f1n(6 + h)}M${f1n(6 + h)} 6L6 ${f1n(6 + h)}" stroke="${COLF.ok}" stroke-width="2.4"/>` + okT(6 + h / 2, 34 + h * .06, "18 cm²", 20) + okT(6 + h / 2, h * .93, "18 cm²", 20) + okT(6 + h * .16, 12 + h / 2, "18 cm²", 20) + okT(6 + h * .85, 12 + h / 2, "18 cm²", 20), "cutP", "The four pieces make one square"), .16, 60);
    return DRQ("two", { full:true, cc:"wsPg", ask:"<b>Two squares into one.</b> Each square is 6 cm by 6 cm. Cut out both, and cut along the dashed lines. Make <b>one</b> big square with the four pieces: no gaps, and nothing left over. Glue it in your book.", fig, figKey:figK, steps:(L, key) => NBL("How big is one small square?", "36", key, "cm²") + NBL("How big is the big square?", "72", key, "cm²") + QL("Is the big square’s side twice as long as a small one’s? How can you tell?", "No. A side of 12 cm would make 144 cm², which is four small squares and not two", key) + NBL("Measure the side of the big square:", "about 8.5", key, "cm") + NBL("How long is it exactly?", rH(72), key, "cm") + QL("Now cut two squares of a different size of your own. Does it always work?", "Yes: each cut makes two equal halves, and the four long sides are the sides of the new square", key), why:"" });
  }
  /* ---------- P: dot paper ---------- */
  const wDots = PAGE("P", () => DRQ("dp", { full:true, cc:"wsPg", ask:"Centimetre dot paper. (Print at 100%, and check: the dots should be 1 cm apart.)", fig:() => trueS(dotG(16, 21)), figKey:() => "", steps:(L, key) => key ? row(`<b class="gK wdK">Nothing to mark on this page.</b>`) : " ", why:"" }));
  /* ---------- Q: fluency ---------- */
  function wFlu(level, i, o, used){
    const li = li_(level), one = (k, L) => uq(used, () => pick(L), y => "S" + k + y), R = L => L.map(v => [v, v * v]), s1 = one("a", li ? [7, 8, 9, 11, 12, 13, 15] : [3, 4, 5, 6, 7, 8, 9, 10]), s2 = one("b", li ? [6, 9, 10, 11, 12, 14, 20] : [2, 4, 5, 6, 7, 8, 9]), bt = one("c", [5, 8, 12, 20, 30, 40, 50, 60, 70, 90]), [p, q] = one("d", [[1, 2], [3, 1], [2, 3], [4, 1], [2, 4], [3, 3], [5, 1]]), db = one("e", [3, 4, 5, 6, 7, 9, 10]), sw = one("f", [10, 13, 17, 19, 26, 34, 41]), dc = one("g", [[.5, .25], [1.5, 2.25], [.3, .09], [2.5, 6.25], [.8, .64], [1.2, 1.44]]), tw = one("h", [8, 18, 32, 50, 72, 98]); void R;
    const Q = [[`${nw_(`${s1} × ${s1}`)}`, s1 * s1], [nw_(RAD(s2 * s2)), s2], [`${nw_(RAD(bt))} is between…`, `${flr(bt)} and ${flr(bt) + 1}`], [`A line goes ${p} across and ${q} up. The square on it?`, A_(p * p + q * q)], [`A square’s side goes from ${db} cm to ${2 * db} cm. How many times as big?`, 4], [`A square of ${A_(sw)}. Its side, exactly?`, rC(sw)], li ? [`A square of ${A_(dc[1])}. Its side?`, Lc(dc[0])] : [`A square with sides of ${Lc(s1)}. Its area?`, A_(s1 * s1)], [`Two squares of ${A_(tw / 2)} make one. Its area?`, A_(tw)]];
    return DRQ("fl" + [s1, s2, bt, p, q, db, sw, dc, tw], { full:true, cc:"wsFlu", ask:"Quick ones.", steps:(L, key) => PARTS(Q, key), why:"" });
  }

  /* ---------- the page ---------- */
  const TYPES = [
    T_("A", "#6d28d9", "#f5f3ff", 2, "How big is the square?", "Count, then upright and tilted squares on dots.", "4 halves make 2 cm²", "How many small squares fill it?", SAFE(wBig), { max:12 }),
    T_("B", "#0369a1", "#f0f9ff", 2, "Cut off the corners", "An upright square, less four corners.", "9 − 4 = 5 cm²", "Each corner is half of a rectangle.", SAFE(wCut), { max:10 }),
    T_("C", "#15803d", "#f0fdf4", 2, "Draw the square", "On dots at true size, from its area.", "draw 10 cm²", "Same steps on every side: across, then up.", SAFE(wDraw), { max:8 }),
    T_("D", "#1d4ed8", "#eff6ff", 2, "How long is the line?", "Draw a square on it, and go back to its side.", "a line 2 across and 1 up", "A slanted line is the side of a square.", SAFE(wLineS), { max:8 }),
    T_("E", "#be185d", "#fdf2f8", 2, "From the area to the side", "Whole sides, then root signs and decimals.", "36 cm²: 6 cm", "Which number times itself?", SAFE(wSide), { max:14 }),
    T_("F", "#c2410c", "#fff7ed", 2, "Between two whole numbers", "Too small, too big, and closer.", `${RAD(30)}: between 5 and 6`, "One square is too small, and the next is too big.", SAFE(wBtw), { max:12 }),
    T_("G", "#0f766e", "#f0fdfa", 1, "Roots on a number line", "Mark each side where it goes.", `${RAD(17)}, just past 4`, "Between which two whole numbers?", SAFE(wRl), { max:6 }),
    T_("H", "#0e7490", "#ecfeff", 1, "Put them in order", "Roots, whole numbers and decimals.", `3, ${RAD(11)}, 4`, "Compare the areas.", SAFE(wRo), { max:6 }),
    T_("I", "#b45309", "#fffbeb", 2, "Twice as long, twice as big", "What happens to the area when a side grows.", "twice as long: 4 of them", "Picture the small squares inside.", SAFE(wTwice), { max:10 }),
    T_("J", "#4338ca", "#eef2ff", 1, "Which areas can you make?", "Across and up, joined.", "13 cm²: 3 across, 2 up", "Look for two square numbers.", SAFE(wCan), { max:8 }),
    T_("K", "#dc2626", "#fef2f2", 1, "Spot the mistake", "Somebody’s work to put right.", "“144 cm², so 72 cm”", "What went wrong?", SAFE(wMis), { max:9 }),
    T_("L", "#0f766e", "#f0fdfa", 1, "Always, sometimes or never?", "Statements to test with small squares.", "“Half of the area gives the side”", "Can you find one that breaks it?", SAFE(wAsn), { max:4 }),
    T_("M", "#7c3aed", "#f5f3ff", 1, "Every size of square", "Five by five dots: how many different squares?", "an investigation", "Be sure that you have them all.", SAFE(PAGE("M", wEvery)), { max:1, off:true, tag:"page", tagCls:"extra" }),
    T_("N", "#1e40af", "#eff6ff", 1, "Across and up", "A table of areas, and the pattern in it.", "2 across, 1 up: 5", "What is the quick way?", SAFE(PAGE("N", wAcr)), { max:1, off:true, tag:"page", tagCls:"extra" }),
    T_("O", "#a21caf", "#fdf4ff", 1, "Two squares into one", "Four pieces to cut out and move.", "36 + 36 = 72 cm²", "Nothing added, nothing left over.", SAFE(PAGE("O", wTwo)), { max:1, off:true, tag:"scissors", tagCls:"extra" }),
    T_("P", "#475569", "#f8fafc", 1, "Centimetre dot paper", "A page of dots, 1 cm apart.", "print at 100%", "For your own squares.", SAFE(wDots), { max:1, off:true, tag:"page", tagCls:"extra" }),
    T_("Q", "#475569", "#f8fafc", 1, "Fluency", "Eight quick ones from the whole page.", `${RAD(49)} = 7`, "Quick ones.", SAFE(wFlu), { max:6, off:true, tag:"extra", tagCls:"extra" })
  ];
  function example(o){
    OPTS = o; const any = s => s.split("").some(onT); if(!any("ABCDEFGHIJKL")) return "";
    if(!any("ABCD") && any("EFGH")) return exS(picS(sqrP(5, "30 cm²", "?"), .15, 50), "a square has an area of 30 cm². How long is its side?", [["Too small", "5 × 5 = 25", "a side of 5 cm isn’t enough"], ["Too big", "6 × 6 = 36", "a side of 6 cm is too much"], ["Exactly", rC(30), "between 5 cm and 6 cm, about 5.5 cm"]]);
    return exS(picS(dotP(2, 1, { box:[1, 0, 3], cor:1 }), .15, 50), "how big is the tilted square?", [["The upright square", "3 × 3 = 9 cm²", "round the outside"], ["The corners", "4 × 1 = 4 cm²", "each is half of a 2 by 1 rectangle"], ["What is left", "9 − 4 = 5 cm²", `so each side is ${rC(5)}`]]);
  }
  startPage({ title:"Squares and Square Roots on Dot Paper", paper:"Squares and Square Roots on Dot Paper", code:o => "Stage 4 · " + (codesOf(o, { A:() => "MA4\u2011PYT\u2011C\u201101", B:() => "MA4\u2011PYT\u2011C\u201101", C:() => "MA4\u2011PYT\u2011C\u201101", D:() => ["MA4\u2011PYT\u2011C\u201101", "MA4\u2011IND\u2011C\u201101"], E:() => "MA4\u2011IND\u2011C\u201101", F:() => "MA4\u2011IND\u2011C\u201101", G:() => "MA4\u2011IND\u2011C\u201101", H:() => "MA4\u2011IND\u2011C\u201101" }).reverse().join(", ") || "MA4\u2011PYT\u2011C\u201101"),
    types:TYPES, levels:LV_(["upright squares, and halves to count", "tilted squares, and between two whole numbers", "exact roots, and decimals", "sides given as roots, and work backwards"]), example,
    yourTurn:turnOn([["AB", "Draw a tilted square of your own on dots, and find its area in two ways."], ["C", "Which square was the hardest to draw? What helped?"], ["D", "Draw a slanted line on dots. Guess how long it is, and then find out."], ["EF", "Write an area whose side is between 11 and 12 cm. How do you know?"], ["GH", "Write a root that goes between 7 and 7.5, and show why."], ["I", "What happens to the area when a side is 5 times as long? Draw it."], ["J", "Find an area that you can make in two different ways."]], ["Which question did you check in a second way? Say how.", "Write a question like one of these for a friend, and its answer."]),
    api:{} });
