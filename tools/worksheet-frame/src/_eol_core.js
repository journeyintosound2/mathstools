  /* =====================================================================
     EQUATIONS OF LINES: THE WORKSHEET'S BANK (built file: do not edit)
     Written by tools/linear-path-quiz/build.py: the teaching tools' engines, cut from their tool-shell sources and
     wrapped; the quizzes' question makers; then the linear family's ws/common.js, ws/pcom.js and ws/eol.js.
     Change a tool's maths or these files, then re-run build.py and tools/worksheet-frame/rebuild.py . equations-of-lines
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
/* what every teaching tool is told before one of its questions is loaded: no predictions (nothing on the board waits for a class), and nothing that goes further */
const SETQ = { pred:false, what:true, hard:false, lev:"mix" };
  const HOOK = { $:() => STUB, hide:(k, s) => s, scene:sceneFor, on:() => {}, redraw:() => {} };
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
ENG.af = (function(HOOK){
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

  /* ================= relate/stories.js: the story bank (shared by the Linear and Non-linear series) =================
     After util.js. Two lists so far; Phase 9 brings the stories of Walk the Graph in as well.
       EVERY   y = mx: "for every"        START   y = mx + c: a start and a step (up, or down)
     sub the subject · t the name on the card · say(m, c) the story in words · x, y { n the quantity, u its unit (many), one the unit (one), s the unit written after a number, $ money }
     m, c numbers to choose from · X how far along the graph goes · per what the gradient's unit is · joined can x be anything in between? (why: the reason)
     zero what it means when y is 0 · stop where the story stops making sense · tool a tool on this site that shows the same relationship
     Made-up numbers are made up. Facts: 100 cm in a metre; π ≈ 3.14; the air is on average about 6.5 °C colder for each km up (Penn State METEO 3). */
  const TL = p => "../../../../interactive-tools/" + p + "/";
  const EVERY = [
    { id:"pay", sub:"Work", t:"A casual job", say:m => `A casual job pays $${m} an hour.`, x:{ n:"hours worked", u:"hours", one:"hour" }, y:{ n:"pay", $:1 }, m:[24, 25, 26, 28, 30], X:6, per:"dollars per hour", tool:["Earning Money", TL("stage-5/number/earning-money")] },
    { id:"ohm", sub:"Science", t:"A resistor", say:m => `A resistor needs ${m} volts for every amp of current.`, x:{ n:"current", u:"amps", one:"amp" }, y:{ n:"voltage", u:"volts", s:"V" }, m:[4, 5, 6], X:6, per:"volts per amp" },
    { id:"map", sub:"Geography", t:"A map", say:m => `On this map, 1 cm stands for ${m} km.`, x:{ n:"distance on the map", u:"cm", one:"cm" }, y:{ n:"distance on the ground", u:"km", s:"km" }, m:[2, 4, 5], X:6, per:"kilometres per centimetre" },
    { id:"run", sub:"PDHPE", t:"A steady run", say:m => `A runner goes ${m} metres every second.`, x:{ n:"time", u:"seconds", one:"second" }, y:{ n:"distance", u:"metres", s:"m" }, m:[3, 4, 5], X:6, per:"metres per second" },
    { id:"tempo", sub:"Music", t:"A song", say:m => `A song has ${m} beats every minute.`, x:{ n:"time", u:"minutes", one:"minute" }, y:{ n:"beats", u:"beats" }, m:[60, 90, 120], X:5, per:"beats per minute" },
    { id:"flour", sub:"Food technology", t:"A recipe", say:m => `A recipe needs ${m} g of flour for every serve.`, x:{ n:"serves", u:"serves", one:"serve" }, y:{ n:"flour", u:"grams", s:"g" }, m:[50, 60, 75], X:6, per:"grams per serve" },
    { id:"unit", sub:"Measurement", t:"Metres and centimetres", say:() => `Every metre is 100 centimetres.`, x:{ n:"length in metres", u:"metres", one:"metre" }, y:{ n:"length in centimetres", u:"centimetres", s:"cm" }, m:[100], X:5, per:"centimetres per metre", tool:["Unit Conversion", TL("stage-4/measurement-space/unit-conversion-number-line")] },
    { id:"pi", sub:"Measurement", t:"Circles", say:() => `Every circle is about 3.14 times as far around as it is across.`, x:{ n:"diameter", u:"cm", one:"cm" }, y:{ n:"circumference", u:"cm", s:"cm" }, m:[3.14], X:5, per:"cm around for each cm across: that is π", tool:["Circumference of a Circle", TL("stage-4/measurement-space/circumference-of-a-circle")] },
    { id:"dive", sub:"PDHPE", t:"A scuba dive", say:m => `A diver goes down ${Math.abs(m)} metres every minute.`, x:{ n:"time", u:"minutes", one:"minute" }, y:{ n:"height above the surface", a:"height", u:"metres", s:"m" }, m:[-6, -8, -10], X:4, per:"metres per minute" }
  ];
  const START = [
    { id:"taxi", sub:"Everyday", t:"A taxi", say:(m, c) => `A taxi costs $${c} to get in, then $${m} for every kilometre.`, x:{ n:"distance", u:"kilometres", one:"kilometre" }, y:{ n:"cost", $:1 }, m:[2, 3], c:[4, 5, 6], X:10, per:"dollars per kilometre", start:"the cost before you have gone anywhere", joined:true, why:"A trip can be 2½ km long, so the points in between count too: join them.", stop:"It works for any trip the taxi will take.", tool:["Commission and retainers", TL("stage-5/number/commission-piecework-royalties")] },
    { id:"plant", sub:"Science", t:"A seedling", say:(m, c) => `A seedling is ${c} cm tall. It grows ${m} cm every week.`, x:{ n:"time", u:"weeks", one:"week" }, y:{ n:"height", u:"cm", s:"cm" }, m:[2, 3], c:[4, 5, 6], X:8, per:"centimetres per week", start:"its height on the first day", joined:true, why:"It is growing all the time, so the points in between count too: join them.", stop:"It won’t keep growing like this for ever." },
    { id:"shirt", sub:"Design and technology", t:"Printing T-shirts", say:(m, c) => `Printing T-shirts costs $${c} to set up, then $${m} a shirt.`, x:{ n:"shirts", u:"shirts", one:"shirt" }, y:{ n:"cost", $:1 }, m:[5, 6, 8], c:[20, 30], X:10, per:"dollars per shirt", start:"the cost of setting up, before any shirts", joined:false, why:"You can’t print half a shirt, so only the dots are real. A faint line shows that they line up.", stop:"Only whole numbers of shirts make sense." },
    { id:"save", sub:"Commerce", t:"Saving up", say:(m, c) => `You have $${c} and save $${m} every week.`, x:{ n:"time", u:"weeks", one:"week" }, y:{ n:"savings", $:1 }, m:[10, 15, 20], c:[30, 40, 50], X:8, per:"dollars per week", start:"what you have now", joined:false, why:"The money goes in once a week and nothing happens in between, so only the dots are real. A faint line shows that they line up.", stop:"It works for as long as you keep saving.", tool:["Paying Over Time", TL("stage-5/number/paying-over-time")] },
    { id:"candle", down:true, sub:"Science", t:"A candle", say:(m, c) => `A candle is ${c} cm tall. It burns down ${Math.abs(m)} cm every hour.`, x:{ n:"time", u:"hours", one:"hour" }, y:{ n:"height", u:"cm", s:"cm" }, mc:[[-2, 16], [-2, 12], [-3, 24], [-3, 18]], per:"centimetres per hour", start:"its height when it is lit", joined:true, why:"It is burning all the time, so the points in between count too: join them.", zero:"the candle has burned away", stop:"After that the line would go below 0, but a candle can’t. The model stops there." },
    { id:"tank", down:true, sub:"Geography", t:"A rainwater tank in a drought", say:(m, c) => `A tank holds ${vs(c)} litres. The garden uses ${vs(Math.abs(m))} litres a day, and there is no rain.`, x:{ n:"time", u:"days", one:"day" }, y:{ n:"water left", u:"litres", s:"L" }, mc:[[-200, 1200], [-200, 1600], [-250, 1500], [-250, 2000]], per:"litres per day", start:"the water in the tank at first", joined:true, why:"Water can be used at any time, so the points in between count too: join them.", zero:"the tank is empty", stop:"After that the line would go below 0, but a tank can’t. The model stops there." },
    { id:"phone", down:true, sub:"Technology", t:"A phone battery", say:(m, c) => `A phone starts the day at ${c}%. It uses ${Math.abs(m)}% every hour.`, x:{ n:"time", u:"hours", one:"hour" }, y:{ n:"battery left", u:"%", s:"%" }, mc:[[-10, 80], [-10, 100], [-15, 90], [-20, 100]], per:"per cent per hour", start:"the charge at the start of the day", joined:true, why:"It is running down all the time, so the points in between count too: join them.", zero:"the battery is flat", stop:"After that the line would go below 0%, but a battery can’t. The model stops there." },
    { id:"novel", down:true, sub:"English", t:"Reading a novel", say:(m, c) => `A novel has ${c} pages. You read ${Math.abs(m)} pages every night.`, x:{ n:"nights", u:"nights", one:"night" }, y:{ n:"pages left", u:"pages" }, mc:[[-30, 240], [-40, 240], [-25, 200], [-40, 320]], per:"pages per night", start:"the length of the novel", joined:false, why:"You read once a night, so only the dots are real. A faint line shows that they line up.", zero:"you have finished the novel", stop:"After that the line would go below 0 pages. The model stops there." },
    { id:"climb", down:true, below:true, sub:"Geography", t:"Climbing a mountain", say:(m, c) => `It is ${c} °C at the bottom of a mountain. The air is about ${Math.abs(m)} °C colder for every kilometre you climb.`, x:{ n:"height climbed", u:"kilometres", one:"kilometre" }, y:{ n:"temperature", u:"°C", s:"°C" }, mc:[[-6, 12], [-6, 18], [-6, 24]], per:"degrees per kilometre", start:"the temperature at the bottom", joined:true, why:"You pass through every height on the way up, so the points in between count too: join them.", zero:"water starts to freeze", stop:"Higher up it is below 0 °C, and that does make sense: the line goes on." }
  ];


  /* ================= relate/cases.js: a story seen part of the way through, and totals made of two things (shared by the Linear and Non-linear series) =================
     After stories.js.
       PHOTO   a story from START seen in one photo (one) or two (two): no start is given.  one: [[m, c, x]], two: [[m, c, x1, x2]] · see(M, x, y), see2(x, y, x2, y2) the words · ask0 the question about the start · ph the caption of a photo
       MIX     two kinds of thing that make a total exactly: a each for x, b each for y, T the totals.  v(n) the total with its unit · each(1 or 2) what one of them is worth
     Made-up numbers are made up. Facts: an AFL goal is 6 points and a behind is 1; a minim lasts 2 beats and a crotchet 1; basketball baskets from the field are worth 2 or 3. */
  const Hs = (n, one, many) => `${vs(n)} ${n === 1 ? one : many}`;
  const PHOTO = [
    { id:"candle", one:[[-2, 20, 3], [-3, 24, 4], [-2, 16, 5], [-2, 18, 4]], two:[[-2, 20, 3, 7], [-3, 24, 2, 6], [-2, 16, 2, 5]], see:(M, x, y) => `A candle burns down ${M} cm every hour. This photo was taken when it had been burning for ${Hs(x, "hour", "hours")}. It is ${y} cm tall.`, see2:(x, y, X, Y) => `Two photos of the same candle. After ${Hs(x, "hour", "hours")} it is ${y} cm tall. After ${Hs(X, "hour", "hours")} it is ${Y} cm tall. It burns at a steady rate.`, ask0:"How tall was it when it was lit?" },
    { id:"plant", one:[[3, 5, 4], [2, 6, 5], [3, 4, 3]], two:[[3, 5, 2, 5], [2, 6, 3, 7], [3, 4, 1, 5]], see:(M, x, y) => `A seedling grows ${M} cm every week. This photo was taken after ${Hs(x, "week", "weeks")}. It is ${y} cm tall.`, see2:(x, y, X, Y) => `Two photos of the same seedling. After ${Hs(x, "week", "weeks")} it is ${y} cm tall. After ${Hs(X, "week", "weeks")} it is ${Y} cm tall. It grows at a steady rate.`, ask0:"How tall was it at the start?" },
    { id:"taxi", one:[[3, 4, 6], [2, 6, 7], [3, 5, 4]], two:[[3, 4, 3, 7], [2, 6, 4, 9], [3, 5, 2, 6]], see:(M, x, y) => `A taxi charges $${M} for every kilometre, plus an amount to get in. A ${x} km trip cost $${y}.`, see2:(x, y, X, Y) => `Two trips in the same taxi. A ${x} km trip cost $${y}. A ${X} km trip cost $${Y}. Every kilometre costs the same.`, ask0:"How much is it just to get in?" },
    { id:"phone", one:[[-10, 80, 3], [-15, 90, 2], [-20, 100, 3]], two:[[-10, 80, 3, 5], [-15, 90, 1, 4], [-10, 100, 2, 6]], see:(M, x, y) => `A phone uses ${M}% of its battery every hour. ${cap(Hs(x, "hour", "hours"))} into the day it is at ${y}%.`, see2:(x, y, X, Y) => `${cap(Hs(x, "hour", "hours"))} into the day, a phone is at ${y}%. ${cap(Hs(X, "hour", "hours"))} into the day, it is at ${Y}%. It runs down at a steady rate.`, ask0:"What was it at when the day began?" },
    { id:"tank", one:[[-200, 1200, 2], [-250, 2000, 4], [-200, 1600, 5]], two:[[-200, 1200, 2, 5], [-250, 2000, 2, 6], [-200, 1600, 3, 7]], see:(M, x, y) => `There is no rain, and a garden uses ${vs(M)} litres a day from a tank. After ${Hs(x, "day", "days")} there are ${vs(y)} litres left.`, see2:(x, y, X, Y) => `There is no rain, and a garden uses the same amount from a tank every day. After ${Hs(x, "day", "days")} there are ${vs(y)} litres left. After ${Hs(X, "day", "days")} there are ${vs(Y)} litres.`, ask0:"How much was in the tank to begin with?" },
    { id:"climb", one:[[-6, 18, 2], [-6, 24, 3], [-6, 12, 1]], two:[[-6, 18, 1, 3], [-6, 24, 1, 3], [-6, 12, 1, 3]], see:(M, x, y) => `The air is about ${M} °C colder for every kilometre you climb. When you have climbed ${x} km, it is ${y} °C.`, see2:(x, y, X, Y) => `On the way up a mountain, it is ${vs(y)} °C when you have climbed ${x} km, and ${vs(Y)} °C when you have climbed ${X} km. It gets colder at a steady rate.`, ask0:"What is the temperature at the bottom?" }
  ].map(p => Object.assign(p, { s:START.find(s => s.id === p.id) }));
  const MIX = [
    { id:"pies", sub:"Commerce", t:"At the canteen", x:{ n:"pies", one:"pie" }, y:{ n:"drinks", one:"drink" }, a:3, b:2, T:[24, 18, 30], v:n => `$${vs(n)}`, say:T => `Pies are $3 and drinks are $2. Spend exactly $${T}.`, do:"spend", each:i => i === 1 ? "$3 for each pie" : "$2 for each drink" },
    { id:"notes", sub:"Music", t:"Filling the beats", x:{ n:"minims", one:"minim" }, y:{ n:"crotchets", one:"crotchet" }, a:2, b:1, T:[8, 12, 10], v:n => Hs(n, "beat", "beats"), say:T => `A minim lasts 2 beats and a crotchet lasts 1 beat. Fill exactly ${T} beats.`, do:"fill", each:i => i === 1 ? "2 beats for each minim" : "1 beat for each crotchet" },
    { id:"hoops", sub:"PDHPE", t:"Basketball", x:{ n:"2-pointers", one:"2-pointer" }, y:{ n:"3-pointers", one:"3-pointer" }, a:2, b:3, T:[24, 18, 30], v:n => Hs(n, "point", "points"), say:T => `A basket is worth 2 points or 3 points. Score exactly ${T} points.`, do:"score", each:i => i === 1 ? "2 points for each 2-pointer" : "3 points for each 3-pointer" },
    { id:"cash", sub:"Commerce", t:"The right money", x:{ n:"$5 notes", one:"$5 note" }, y:{ n:"$2 coins", one:"$2 coin" }, a:5, b:2, T:[30, 20, 40], v:n => `$${vs(n)}`, say:T => `You have plenty of $5 notes and $2 coins. Pay exactly $${T}.`, do:"pay", each:i => i === 1 ? "$5 for each note" : "$2 for each coin" },
    { id:"fence", sub:"Design and technology", t:"A fence", x:{ n:"3 m panels", one:"3 m panel" }, y:{ n:"4 m panels", one:"4 m panel" }, a:3, b:4, T:[24, 36], v:n => `${vs(n)} m`, say:T => `Fence panels are 3 m or 4 m long. Make a fence exactly ${T} m long.`, do:"cover", each:i => i === 1 ? "3 m for each short panel" : "4 m for each long panel" },
    { id:"seats", sub:"Food technology", t:"A school dinner", x:{ n:"square tables", one:"square table" }, y:{ n:"round tables", one:"round table" }, a:4, b:5, T:[40, 60], v:n => Hs(n, "seat", "seats"), say:T => `Square tables seat 4 and round tables seat 5. Seat exactly ${T} people.`, do:"fill", each:i => i === 1 ? "4 seats for each square table" : "5 seats for each round table" },
    { id:"afl", sub:"PDHPE", t:"An AFL score", x:{ n:"goals", one:"goal" }, y:{ n:"behinds", one:"behind" }, a:6, b:1, T:[30, 24, 36], v:n => Hs(n, "point", "points"), say:T => `A goal is 6 points and a behind is 1 point. Score exactly ${T} points.`, do:"score", each:i => i === 1 ? "6 points for each goal" : "1 point for each behind" }
  ];
  /* the whole-number pairs that make the total */
  const pairsOf = (a, b, T) => { const P = []; for(let x = 0; x * a <= T; x++) if((T - a * x) % b === 0) P.push([x, (T - a * x) / b]); return P; };


  /* =====================================================================
     THE TOOL: its tabs, settings and questions
     ===================================================================== */
  const DEC_EXACT = true;
  const STORE = "mmt.anyPointAnyForm.v1";
  const TABS = [1, 2, 3, 4, 5];
  const TAG = { 1:"From any point", 2:"Two points", 3:"General form", 4:"Which form?", 5:"Two lines" };
  const SET0 = { tab:1, lvl:"a", k1:"mix", k2:"mix", k3:"mix", k4:"mix", k5:"mix", form:"frac", pred:true, find:true, what:true };
  const LVN = { a:"Sweet", b:"Mild", c:"Medium", d:"Spicy" }, LVL = () => S.set.lvl;
  const REVEAL = ["other", "start", "grad", "xi", "yi", "ends", "eq", "swap", "tidy"];

  /* ---------------- the numbers for each level ---------------- */
  /* Sweet: whole-number gradients · Mild: the same, with negative numbers everywhere · Medium: fractions · Spicy: fractions, and working backwards */
  const GW = [[1, 1], [2, 1], [3, 1], [-1, 1], [-2, 1], [-3, 1]], GF = [[1, 2], [-1, 2], [3, 2], [-3, 2], [1, 3], [-1, 3], [2, 3], [-2, 3], [4, 3], [-4, 3], [3, 4], [-3, 4]];
  const gradL = l => rat(...pick(l === "a" || l === "b" ? GW : GF)), inWin = p => Math.abs(p[0]) <= 7 && Math.abs(p[1]) <= 6, isP = p => isInt(p[0]) && isInt(p[1]);
  const perpOf = m => perpR(m), mix = (k, l) => k === "mix" ? pick(l) : k;
  /* the grid points of a line that are on the plane */
  const gridOf = (L, X, Y) => { const a = []; for(let x = -(X || 7); x <= (X || 7); x++){ const y = yOf(L, x); if(isInt(y) && Math.abs(y) <= (Y || 6)) a.push([x, Math.round(y)]); } return a; };
  /* a point and a gradient: the point is never on an axis, and Mild has a negative number in it */
  function makePt(l){
    for(let i = 0; i < 600; i++){
      const m = gradL(l), P = l === "a" ? [rnd(1, 5), rnd(1, 5)] : [rnd(-5, 5), rnd(-5, 5)]; if(!P[0] || !P[1] || P[0] === P[1] || P[0] === -P[1]) continue; if(l !== "a" && P[0] > 0 && P[1] > 0) continue;
      const L = thruL(m, P), g = gridOf(L); if(Math.abs(L.c.v) > 9 || L.c.n === 0 || l !== "d" && !isInt(L.c.v) || g.length < 3 && l !== "d") continue; if(l === "a" && Math.abs(L.c.v) > 8) continue; return { m, P };
    }
    return { m:rat(2, 1), P:[-2, 1] };
  }
  function makeTwo(l){
    for(let i = 0; i < 800; i++){
      const { m, P } = makePt(l), k = pick([2, 3, -2, -3, 4, 1]) * m.d, Q = [P[0] + k, r6(P[1] + m.v * k)]; if(!inWin(Q) || !isP(Q) || Math.abs(k) < 2 || Q[0] === 0 || Q[1] === 0) continue; if(l === "a" && (Q[0] < 0 || Q[1] < 0)) continue; const L = thruL(m, P); if(!isInt(L.c.v) && l !== "d") continue;
      return P[0] < Q[0] ? { A:P, B:Q } : { A:Q, B:P };
    }
    return { A:[-2, 1], B:[2, 5] };
  }
  /* A is known, the second point is (x, k): find k */
  function makeBack(l){ for(let i = 0; i < 600; i++){ const { m, P } = makePt(l === "a" ? "b" : l), n = pick([2, 3, -2, -3, 4]) * m.d, B = [P[0] + n, r6(P[1] + m.v * n)]; if(!inWin(B) || !isP(B) || Math.abs(n) < 2 || Math.abs(n) > 6 || Math.abs(B[1]) < 1) continue; return { A:P, x:B[0], m }; } return { A:[-1, -2], x:3, m:rat(2, 1) }; }
  /* a general form whose intercepts are on the plane; whole numbers for Sweet and Mild */
  function makeGen(l){
    for(let i = 0; i < 900; i++){
      const wh = l === "a" || l === "b", a = rnd(1, wh ? 4 : 6), b = rnd(1, wh ? 4 : 6) * (Math.random() < .5 ? 1 : -1), c = wh ? pick([1, 2, 3, 4]) * a / gcd(a, b) * Math.abs(b) * (Math.random() < .5 ? 1 : -1) : rnd(2, 15) * (Math.random() < .5 ? 1 : -1);
      if(gcd(gcd(a, b), c) !== 1 || a === Math.abs(b)) continue; const xi = -c / a, yi = -c / b; if(Math.abs(xi) > 6.5 || Math.abs(yi) > 5.6 || Math.abs(xi) < 1 || Math.abs(yi) < 1 || Math.abs(xi) === Math.abs(yi) && wh) continue;
      if(wh && !(isInt(xi) && isInt(yi)) || !wh && (!(isInt(xi) || isInt(yi)) || l === "c" && !isInt(xi * 2) || !isInt(yi * 12) || Math.abs(b) > 5)) continue; if(l === "a" && !(xi > 0 && yi > 0)) continue; return { g:{ a, b, c } };
    }
    return { g:{ a:3, b:-2, c:6 } };
  }
  /* y = mx + c to be written in general form */
  function makeTo(l){
    for(let i = 0; i < 600; i++){ const m = l === "a" || l === "b" ? rat(...pick(l === "a" ? GW : GF.slice(0, 8))) : rat(...pick(GF)), c = l === "d" ? rat(pick([-5, -3, -1, 1, 3, 5]), pick([2, 3, 4])) : toR(rnd(-5, 5)); if(!c.n || Math.abs(c.v) > 5 || l === "a" && Math.abs(m.v) === 1) continue; const L = { m, c }, g = genOf(L); if(g.a > 12 || Math.abs(g.b) > 12) continue; return { L }; }
    return { L:LN(rat(2, 3), -1) };
  }
  const FORMS = ["gi", "pg", "gen"];
  /* a point to write the point–gradient form from: a grid point off the axes */
  const ptFor = (L, not) => { const g = gridOf(L, 6, 5).filter(p => p[0] && p[1] && p[0] !== p[1] && !(not && eqP(p, not))); return g.length ? pick(g) : null; };
  /* the three ways of writing one line; sometimes one of them has a slip in it and is another line */
  function makeCoats(l){
    for(let i = 0; i < 900; i++){
      const L = l === "a" ? { m:gradL("a"), c:toR(rnd(-5, 5)) } : Object.assign({}, lineOf(makeGen(l === "d" ? "c" : "b").g)); if(!L.c.n || Math.abs(L.m.v) > 3 || !isInt(L.c.v) && l !== "d") continue; const P = ptFor(L), xi = xIntOf(L); if(!P || Math.abs(xi.v) > 6.8 || Math.abs(L.c.v) > 5.8) continue;
      const odd = l === "a" ? Math.random() < .3 : Math.random() < .45, w = odd ? pick(["pg", "gen"]) : "", g = genOf(L), X = w === "pg" ? thruL(L.m, [-P[0], P[1]]) : w === "gen" ? lineOf({ a:g.a, b:-g.b, c:g.c }) : null; if(X && (Math.abs(X.c.v) > 8 || sameL(X, L))) continue; return { L, P, odd:w };
    }
    return { L:LN(-2, 4), P:[3, -2], odd:"" };
  }
  function makeDraw(l){
    for(let i = 0; i < 900; i++){
      const f = pick(l === "a" ? ["gi", "gi", "gen", "pg"] : ["pg", "gen", "gen", "gi"]), L = f === "gen" ? lineOf(makeGen(l).g) : f === "pg" ? (z => thruL(z.m, z.P))(makePt(l === "a" ? "a" : l)) : { m:gradL(l), c:toR(rnd(-4, 5)) }; if(gridOf(L).length < 3 || Math.abs(L.m.v) > 4) continue; const P = f === "pg" ? ptFor(L) : null; if(f === "pg" && !P) continue; const q = { L, f, P }; if(easyOf(q).length < 2) continue; return q;
    }
    return { L:lineOf({ a:2, b:3, c:-6 }), f:"gen", P:null };
  }
  /* the easy points of a line for the form it is written in: what the equation shows you first */
  function easyOf(q){
    const L = q.L, G1 = gridOf(L), ok = p => p && isP(p) && inWin(p), step = p => [1, -1].map(s => [p[0] + s * L.m.d, r6(p[1] + s * L.m.n)]).find(ok);
    if(q.f === "gi"){ const S0 = [0, L.c.v], a = isInt(L.c.v) ? S0 : null; if(!a) return G1.slice(0, 2); const b = step(a); return b ? [a, b] : G1.slice(0, 2); }
    if(q.f === "pg"){ const b = step(q.P); return b ? [q.P, b] : G1.slice(0, 2); }
    const x = xIntOf(L), a = [r6(x.v), 0], b = [0, r6(L.c.v)], I = [a, b].filter(ok); if(I.length === 2 && !eqP(a, b)) return [b, a]; const near = G1.filter(p => !I.some(z => eqP(z, p))).sort((p, r) => Math.abs(p[0]) - Math.abs(r[0])); return I.concat(near).slice(0, 2);
  }

  /* ---------------- two lines ---------------- */
  /* a line written in one of the forms: { L, f, P } */
  const wr = (L, f) => { if(L.k) return { L, f:"gen" }; const P = f === "pg" ? ptFor(L) : null; return { L, f:f === "pg" && !P ? "gi" : f, P }; };
  const fH = (z, o) => formH(z.f, z.L, z.P, o), fT = (z, o) => formT(z.f, z.L, z.P, o);
  const FP = { a:[["gi", "gi"], ["gi", "pg"], ["pg", "gi"]], b:[["gi", "gen"], ["gen", "gi"], ["pg", "gi"]], c:[["gen", "gen"], ["gen", "pg"], ["pg", "gen"], ["gen", "gi"]], d:[["gen", "gen"], ["gen", "pg"], ["pg", "gen"]] };
  function relOf(A, B){ if(sameL(A, B)) return "same"; if(A.k || B.k) return A.k && B.k ? "par" : (A.k ? B : A).m.n === 0 ? "perp" : "no"; return eqR(A.m, B.m) ? "par" : A.m.n && B.m.n && eqR(B.m, perpOf(A.m)) ? "perp" : "no"; }
  function makeSay(l){
    for(let i = 0; i < 900; i++){
      const t = pick(l === "a" ? ["par", "perp", "minus", "flip"] : ["par", "perp", "perp", "flip", "minus", "same", "lu"]);
      if(t === "lu"){ const A = UP(pick([-4, -3, 2, 3, 4, 5])), B = LN(0, pick([-3, -2, 2, 3, 4])), W = [{ L:A, f:"gi" }, { L:B, f:"gi" }].map(z => l === "c" || l === "d" ? Object.assign(z, { f:"gen" }) : z), s = Math.random() < .5; return { t, A:W[s ? 0 : 1], B:W[s ? 1 : 0] }; }
      const m = rat(...pick(l === "a" ? GW.concat([[1, 2], [-1, 2]]) : GW.slice(1, 3).concat(GF))), m2 = t === "par" || t === "same" ? m : t === "perp" ? perpOf(m) : t === "flip" ? rat(m.d, m.n) : rat(-m.n, m.d); if(Math.abs(m2.v) > 4 || Math.abs(m.v) > 4 || (t === "flip" || t === "minus") && Math.abs(m.v) === 1) continue;
      const c1 = rnd(-4, 4), c2 = t === "same" ? c1 : rnd(-4, 4); if(t !== "same" && c1 === c2) continue; const A = LN(m, c1), B = LN(m2, c2), F2 = pick(FP[l]), za = wr(A, F2[0]), zb = wr(B, F2[1]); if(t === "same" && za.f === zb.f) continue; const X = crossOf(A, B); if(X && (Math.abs(X[0]) > 5.5 || Math.abs(X[1]) > 4.6)) continue; return { t, A:za, B:zb };
    }
    return { t:"perp", A:{ L:lineOf({ a:2, b:3, c:-6 }), f:"gen" }, B:{ L:LN(rat(3, 2), -4), f:"pg", P:[4, 2] } };
  }
  function makeFind(l){
    for(let i = 0; i < 900; i++){
      const rel = pick(["par", "perp"]), f = pick(l === "a" ? ["gi"] : l === "b" ? ["gi", "gen"] : ["gen", "pg", "gen"]), m = rat(...pick(l === "a" || l === "b" ? GW : GF.concat(GW.slice(1, 3)))), A = LN(m, rnd(-4, 4)), w = rel === "par" ? m : perpOf(m); if(Math.abs(w.v) > 3.1) continue;
      const P = [pick([-5, -4, -3, -2, 2, 3, 4, 5]), pick([-4, -3, -2, 2, 3, 4])], B = thruL(w, P); if(Math.abs(B.c.v) > 6 || B.c.n === 0 || l !== "d" && !isInt(B.c.v) || Math.abs(yOf(A, P[0]) - P[1]) < 1e-9 || P[0] === P[1] || l === "a" && P[0] < 0) continue; const X = crossOf(A, B); if(X && (Math.abs(X[0]) > 6 || Math.abs(X[1]) > 5)) continue; return { rel, A:wr(A, f), P };
    }
    return { rel:"perp", A:{ L:lineOf({ a:2, b:3, c:-6 }), f:"gen" }, P:[4, 1] };
  }
  /* kx + by + c = 0 has to be parallel or perpendicular to a line: find k */
  function makeK(l){
    for(let i = 0; i < 600; i++){
      const rel = pick(["par", "perp"]), m = rat(...pick(GW.concat(GF))), w = rel === "par" ? m : perpOf(m), b = pick([2, 3, 4, -2, -3]), k = -b * w.v, y0 = pick([-3, -2, 1, 2, 3]); if(!isInt(k) || k === 0 || Math.abs(k) > 9 || Math.abs(w.v) > 4 || Math.abs(m.v) > 4) continue; const A = LN(m, rnd(-3, 3)); if(A.c.v === y0) continue; return { rel, A:wr(A, l === "a" || l === "b" ? "gi" : pick(["gi", "gen"])), b, c:-b * y0, k:Math.round(k) };
    }
    return { rel:"perp", A:{ L:LN(2, 1), f:"gi" }, b:2, c:-6, k:1 };
  }

  /* ---------------- the first question on each tab, and new ones ---------------- */
  const FIRST = t => ({
    1:() => ({ tab:1, kind:"photo", id:"candle", m:-2, c:20, x:3 }), 2:() => ({ tab:2, kind:"photo2", id:"candle", m:-2, c:20, x:3, X:7 }), 3:() => ({ tab:3, kind:"spend", id:"pies", T:24 }),
    4:() => ({ tab:4, kind:"coats", L:LN(-2, 4), P:[3, -2], odd:"" }), 5:() => ({ tab:5, kind:"say", t:"perp", A:{ L:LN(2, -1), f:"gi" }, B:{ L:LN(rat(-1, 2), 2), f:"pg", P:[-2, 3] } })
  })[t]();
  /* Sweet opens on the first story of the tab; the other levels on a question of their own */
  const DEFQ = {}; TABS.forEach(t => { DEFQ[t] = () => LVL() === "a" ? Object.assign(FIRST(t), { lvl:"a" }) : makeQ(t, S.set); });
  let lastId = "";
  const fresh = (list, id) => { const a = list.filter(s => s.id !== lastId && s.id !== id), s = pick(a.length ? a : list); lastId = s.id; return s; };
  const BY = {
    1:{ a:["photo", "photo", "pt"], b:["pt", "pt", "read", "photo"], c:["pt", "read"], d:["pt", "read"] }, 2:{ a:["photo2", "two"], b:["two", "two", "photo2"], c:["two", "two", "back"], d:["two", "back"] },
    3:{ a:["spend"], b:["spend", "gen", "gen", "to"], c:["gen", "to"], d:["gen", "to"] }, 4:{ a:["coats", "draw"], b:["coats", "draw"], c:["coats", "draw"], d:["coats", "draw"] }, 5:{ a:["say", "say", "find"], b:["say", "say", "find"], c:["say", "find"], d:["say", "find", "k"] }
  };
  function makeQ(t, set){
    const l = set.lvl, K = mix(set["k" + t], BY[t][l]); let q;
    if(K === "photo"){ const p = fresh(PHOTO, S.q && S.q.id), z = pick(p.one); q = { id:p.id, m:z[0], c:z[1], x:z[2] }; }
    else if(K === "photo2"){ const p = fresh(PHOTO, S.q && S.q.id), z = pick(p.two); q = { id:p.id, m:z[0], c:z[1], x:z[2], X:z[3] }; }
    else if(K === "spend"){ const p = fresh(MIX, S.q && S.q.id); q = { id:p.id, T:pick(p.T) }; }
    else q = ({ pt:makePt, read:makePt, two:makeTwo, back:makeBack, gen:makeGen, to:makeTo, coats:makeCoats, draw:makeDraw, say:makeSay, find:makeFind, k:makeK })[K](K === "gen" && l === "a" ? "b" : l);
    return Object.assign(q, { tab:t, kind:K, lvl:l });
  }
  const isStory = q => q.kind === "photo" || q.kind === "photo2";
  /* everything a question needs that can be worked out from it */
  function derive(q){
    const K = q.kind;
    if(isStory(q)){
      const ph = PHOTO.find(p => p.id === q.id), s = ph.s, L = LN(q.m, q.c), z = q.m < 0 ? -q.c / q.m : null, X = z != null ? Math.ceil(z) + (s.below ? 2 : 1) : Math.max(s.X, q.X || 0), y = r6(q.m * q.x + q.c), top = Math.max(q.c, q.c + q.m * X), lo = Math.min(0, q.c + q.m * X), R = { ph, s, L, m:q.m, c:q.c, x:q.x, y, P:[q.x, y], X, z, end:z != null && !s.below ? z : X, hi:top * (q.m > 0 ? 1.1 : 1.14), lo:lo < 0 && s.below ? lo * 1.08 : 0 };
      if(K === "photo2"){ R.x2 = q.X; R.y2 = r6(q.m * q.X + q.c); R.Q = [R.x2, R.y2]; } else { const f = d => { const v = r6(y + q.m * d); return q.x + d <= X - .5 && (s.below || v > 0); }, d = [4, 3, 2].find(f) || 2; R.d = d; R.x2 = q.x + d; R.y2 = r6(y + q.m * d); R.Q = [R.x2, R.y2]; }
      return R;
    }
    if(K === "pt" || K === "read"){ const L = thruL(q.m, q.P), m = q.m, s = inWin([q.P[0] + m.d, q.P[1] + m.n]) ? 1 : -1, C = [3, -3, 4, -4, 2, -2, 5, -5, 6, -6].map(d => [q.P[0] + d, r6(q.P[1] + m.v * d)]).filter(inWin).sort((a, b) => { const w = z => Math.min(Math.abs(z[0] - q.P[0]), 4) + Math.min(Math.abs(z[1] - q.P[1]), 3) * 1.1 - (Math.abs(z[0]) < 1 ? 1 : 0); return w(b) - w(a); }); return { L, m, P:q.P, s, Q:C[0] || [q.P[0] + 2, r6(q.P[1] + 2 * m.v)] }; }
    if(K === "two"){ const m = rat(q.B[1] - q.A[1], q.B[0] - q.A[0]), L = thruL(m, q.A); return { L, m, A:q.A, B:q.B, dx:q.B[0] - q.A[0], dy:q.B[1] - q.A[1] }; }
    if(K === "back"){ const run = q.x - q.A[0], rise = r6(q.m.v * run), k = q.A[1] + rise; return { L:thruL(q.m, q.A), m:q.m, A:q.A, B:[q.x, k], run, rise, k }; }
    if(K === "spend"){ const z = MIX.find(p => p.id === q.id), g = { a:z.a, b:z.b, c:-q.T }, L = lineOf(g), pr = pairsOf(z.a, z.b, q.T), xi = q.T / z.a, yi = q.T / z.b; return { z, g, L, pr, xi, yi, uneq:yi / xi > 2.6, dx:pr[1][0] - pr[0][0], dy:pr[1][1] - pr[0][1] }; }
    if(K === "gen"){ const L = lineOf(q.g); return { g:q.g, L, xi:xIntOf(L), yi:L.c }; }
    if(K === "to"){ const g = genOf(q.L); return { L:q.L, g, D:lcm(q.L.m.d, q.L.c.d), P:gridOf(q.L)[0] }; }
    if(K === "coats"){ const g = genOf(q.L), F2 = FORMS.map(f => { const L = q.odd === f ? (f === "pg" ? thruL(q.L.m, [-q.P[0], q.P[1]]) : lineOf({ a:g.a, b:-g.b, c:g.c })) : q.L; return { f, L, P:f === "pg" ? (q.odd === "pg" ? [-q.P[0], q.P[1]] : q.P) : null }; }); return { F:F2, L:q.L, n:q.odd ? 2 : 1 }; }
    if(K === "draw"){ const E = easyOf(q), far = gridOf(q.L).filter(p => !E.some(z => eqP(z, p))).sort((a, b) => Math.min(...E.map(e => dist(e, b))) - Math.min(...E.map(e => dist(e, a))))[0]; return { L:q.L, E, far:far || E[1] }; }
    if(K === "say"){ const A = q.A.L, B = q.B.L, ok = relOf(A, B); return { A, B, ok, X:crossOf(A, B), p:A.k || B.k ? null : mulR(A.m, B.m), lu:!!(A.k || B.k) }; }
    if(K === "find"){ const A = q.A.L, w = q.rel === "par" ? A.m : perpOf(A.m), B = thruL(w, q.P); return { A, B, w, X:crossOf(A, B), P:q.P }; }
    if(K === "k"){ const A = q.A.L, w = q.rel === "par" ? A.m : perpOf(A.m), B = lineOf({ a:q.k, b:q.b, c:q.c }); return { A, B, w, X:crossOf(A, B), y0:r6(-q.c / q.b) }; }
    return {};
  }
  function okQ(q){
    const Ls = [q.L, q.g && lineOf(q.g), q.A && q.A.L, q.B && q.B.L, q.m && q.P && thruL(q.m, q.P)].filter(Boolean);
    if(Ls.some(L => !L.k && (Math.abs(L.m.v) > 10 || Math.abs(L.c.v) > 20) || L.k && Math.abs(L.k.v) > 12)) return { ok:false, msg:"That line would go off the plane. Use a gradient from −10 to 10 and a y-intercept from −20 to 20." };
    return { ok:true };
  }
  const qSig = q => JSON.stringify(Object.assign({}, q, { own:0 }));
  /* the outcome each question belongs to: [code, words, path?] */
  function outcomeOf(q){
    const A = "MA5-LIN-P-01", t = q.tab;
    return [A, t === 1 ? "Path: find the equation of a line from its gradient and any point on it" : t === 2 ? "Path: find the equation of a line that goes through two points" : t === 3 ? "Path: the general form ax + by + c = 0, and changing between forms" : t === 4 ? "Path: graph lines from equations in any form" : q.kind === "say" ? "Path: decide whether lines are parallel, perpendicular or neither, and justify it" : "Path: parallel and perpendicular lines, from equations in any form", true];
  }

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
  /* colours inside a label: [b] start blue, [o] step orange, [p] purple, [e] pink, [g] green, [m] muted, [k] ink, [t] teal, [r] red, [w] water; ^{2} an index; ~x~ italic */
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
      if(sup){ out += `<tspan dy="-.48em" font-size=".66em"${a}>${esc(txt)}</tspan>`; up = true; }
      else { out += `<tspan${up ? ` dy=".317em"` : ""}${a}>${esc(txt)}</tspan>`; up = false; }
    };
    while(i < src.length){
      const c = src[i];
      if(c === "^" && src[i + 1] === "{"){ emit(buf, false); buf = ""; const j = src.indexOf("}", i); emit(src.slice(i + 2, j), true); i = j + 1; continue; }
      if(c === "[" && CODE.test(src.slice(i, i + 3))){ emit(buf, false); buf = ""; col = src[i + 1]; i += 3; continue; }
      if(c === "[" && src.slice(i, i + 3) === "[/]"){ emit(buf, false); buf = ""; col = null; i += 3; continue; }
      if(c === "~"){ emit(buf, false); buf = ""; it = !it; i++; continue; }
      buf += c; i++;
    }
    emit(buf, false);
    if(up) out += `<tspan dy=".317em"></tspan>`;
    return out;
  }
  const plain = s => String(s).replace(/\[[bopegmktrw/]\]|~/g, "");
  const MC = document.createElement("canvas").getContext("2d"), TW = new Map();
  let FONTS = null;
  function txW(s, fs, cls){
    cls = cls || "mt";
    const key = s + "|" + cls; let w1 = TW.get(key);
    if(w1 == null){
      if(!FONTS){ const cs = getComputedStyle(document.documentElement); FONTS = { m:cs.getPropertyValue("--mathFont") || "serif", u:cs.getPropertyValue("--uiFont") || "sans-serif" }; }
      const ui = /ui/.test(cls), main = plain(s).replace(/\^\{[^}]*\}/g, ""), sup = (String(s).match(/\^\{([^}]*)\}/g) || []).map(x => x.slice(2, -1)).join("");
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
     place it had to the place it will have. A label with fix:true stays where it is (axis numbers) and others keep off it. */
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
      s.ci = best; s.x = b.x; s.y = b.y; placed.push(b); s.bad = bs >= 1000;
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
  /* what the axis numbers give way to: a mark, a line that says so (hide), and any label that ended up on top of one */
  const chipsOf = sp => sp.filter(s => s.hide || s.t === "tx" && s.h && (s.fix ? s.bg : true)).map(s => { const b = s.hide || boxOf(s), g = s.hide || s.fix ? 0 : 2; return { b:g ? { x0:b.x0 + g, x1:b.x1 - g, y0:b.y0 + g, y1:b.y1 - g } : b, o:s.o == null ? 1 : s.o }; });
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
    if(side){ const el = OVS[side.key], h = el && el.offsetHeight ? el.offsetHeight : 0; r.bot = h ? h + G.u * .6 : G.u * 9; }
    else r.top = topRes(k);
    return r;
  }

  const stopLive = () => {}, draw = () => HOOK.redraw(), atRest = () => true, wake = () => {}; let qKey = 0;
  const setChips = sp => { chips = chipsOf(sp); };
  const dSeg = (p, a, b) => { const dx = b[0] - a[0], dy = b[1] - a[1], L2 = dx * dx + dy * dy, t = L2 ? clamp(((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / L2, 0, 1) : 0; return Math.hypot(p[0] - a[0] - t * dx, p[1] - a[1] - t * dy); };


  /* ================= relate/graph.js: axes, lines, steps and the record table (shared by the Linear and Non-linear series) =================
     A plot is a box on the board (px) and a window on the graph (units). Its height lines up with whatever stands beside it. */
  function plotF(box, win){
    const sx = box.w / (win.x1 - win.x0), sy = box.h / (win.y1 - win.y0);
    const X = x => box.x + (x - win.x0) * sx, Y = y => box.y + box.h - (y - win.y0) * sy;
    return Object.assign({}, box, win, { sx, sy, X, Y, P:p => [X(p[0]), Y(p[1])], ix:px => win.x0 + (px - box.x) / sx, iy:py => win.y0 + (box.y + box.h - py) / sy, R:box.x + box.w, B:box.y + box.h });
  }
  /* between two plots: the box and the window both glide */
  const mixF = (A, B, e) => plotF({ x:lerp(A.x, B.x, e), y:lerp(A.y, B.y, e), w:lerp(A.w, B.w, e), h:lerp(A.h, B.h, e) }, { x0:lerp(A.x0, B.x0, e), x1:lerp(A.x1, B.x1, e), y0:lerp(A.y0, B.y0, e), y1:lerp(A.y1, B.y1, e) });
  const STEPL = [.1, .2, .5, 1, 2, 5, 10, 20, 50, 100, 200, 500, 1000, 2000, 5000, 10000, 20000, 50000, 100000];
  /* the smallest step whose numbers are at least minPx apart; only = the steps allowed (minutes: 5, 10, 15, 30, 60) */
  const stepFor = (per, minPx, only) => (only || STEPL).find(s => s * per >= minPx - 1e-9) || (only || STEPL)[(only || STEPL).length - 1];
  const ticks = (lo, hi, st) => { const a = []; for(let i = Math.ceil(lo / st - 1e-9); i * st <= hi + 1e-9; i++) a.push(r6(i * st)); return a; };
  /* the axes: o = { xg, yg grid steps, xl, yl number steps (0 = none), xf, yf number → words, xt, yt titles, ytx where the upright title starts,
     gx how much of the time axis has been drawn (0 to 1), gy, o opacity, key }. If the window goes below 0, the axis crosses inside it. */
  function axesS(sp, F, o){
    const u = G.u, fs = o.fs || u * .82, key = o.key || "", gx = o.gx == null ? 1 : o.gx, gyo = (o.gy == null ? 1 : o.gy).toFixed(2), R = lerp(F.x, F.R, gx), op = o.o == null ? 1 : o.o, by = F.y0 < -1e-9 ? F.Y(0) : F.B, bx = F.x0 < -1e-9 ? F.X(0) : F.x, inX = by < F.B - 1, inY = bx > F.x + 1, list = []; let h = "";
    const num = (x, y, a, w, halo) => { list.push({ x, y, a, h:w, halo }); };
    if(gx > .002){
      let m = "";
      ticks(F.x0, F.x1, o.xg).forEach(x => { if(F.X(x) <= R + .5) m += `M${f1(F.X(x))} ${f1(F.y)}V${f1(F.B)}`; });
      ticks(F.y0, F.y1, o.yg).forEach(y => { m += `M${f1(F.x)} ${f1(F.Y(y))}H${f1(R)}`; });
      h += `<path d="${m}" stroke="${COL.grid}" stroke-width="1" fill="none"/>`;
      if(o.xl) ticks(F.x0, F.x1, o.xl).forEach(x => { const px = F.X(x); if(px <= R + .5 && !((o.x0off || inX || inY) && x === 0)) num(px, by + fs * 1.2, "middle", o.xf ? o.xf(x) : vs(x), inX); });
      h += `<path d="M${f1(F.x)} ${f1(by)}H${f1(R + u * .55 * gx)}" stroke="${COL.line}" stroke-width="2" stroke-linecap="round"/>`;
      if(gx > .98) h += `<path d="M${f1(F.R + u * .85)} ${f1(by)}l${f1(-u * .42)} ${f1(-u * .22)}v${f1(u * .44)}z" fill="${COL.line}"/>`;
    }
    if(o.gy !== 0){
      if(o.yl) ticks(F.y0, F.y1, o.yl).forEach(y => { if(y === 0 && (o.y0off || inY)) return; num(bx - u * .4, F.Y(y) + fs * .34, "end", o.yf ? o.yf(y) : vs(y), true); });
      h += `<path d="M${f1(bx)} ${f1(F.B)}V${f1(F.y - u * .3)}" stroke="${COL.line}" stroke-width="2" stroke-linecap="round" opacity="${gyo}"/>`;
      h += `<path d="M${f1(bx)} ${f1(F.y - u * .62)}l${f1(-u * .22)} ${f1(u * .42)}h${f1(u * .44)}z" fill="${COL.line}" opacity="${gyo}"/>`;
    }
    sp.push(rawS("axes" + key, h, { z:0, o:op }), { t:"nums", k:"nums" + key, list, fs, o:op, z:0 });
    const ts = o.ts || Math.min(u * .84, 17);
    if(o.xt) sp.push(txS("xt" + key, (F.x + F.R) / 2, F.B + (inX ? fs * .3 : fs * 1.2) + ts * 1.42 + u * .22, o.xt, { cls:"ui", fs:ts, c:o.xc || COL.line, o:op * seg(gx, .4, 1), fix:true, z:2 }));
    if(o.yt) sp.push(txS("yt" + key, o.ytx == null ? F.x - u * .3 : o.ytx, F.y - u * .95, o.yt, { cls:"ui", fs:ts, c:o.yc || COL.line, a:"start", o:op * (o.gy == null ? 1 : o.gy), fix:true, z:2 }));
  }
  /* how wide the numbers up the side are */
  const sideW = (y0, y1, yl, yf, fs) => Math.max(0, ...ticks(y0, y1, yl).map(y => txW(yf ? yf(y) : vs(y), fs || G.u * .82)));
  /* a friendly step so that there are at most n squares: 1, 2, 5, 10, … */
  const stepMax = (range, n) => STEPL.find(s => range / s <= n + 1e-9) || STEPL[STEPL.length - 1];
  /* points along a function (or the corners of a broken line), as board points */
  const alongF = (F, f, a, b, n) => { const P = []; for(let i = 0; i <= n; i++){ const x = lerp(a, b, i / n); P.push(F.P([x, f(x)])); } return P; };
  /* across, then up (or down): the step from one point to the next. o = { ax, ay words, c, o, fill, lx where the words go } */
  function stepS(sp, key, F, p, q, o){
    o = o || {}; if(o.ax && o.ay != null && Math.abs(q[1] - p[1]) < 1e-9) o = Object.assign({}, o, { ax:`${o.ax}, ${o.ay}`, ay:null });   /* no rise: both on one label */
    const u = G.u, A = F.P(p), C = F.P([q[0], p[1]]), B = F.P(q), c = o.c || COL.step, op = o.o == null ? 1 : o.o, fs = o.fs || u * .9, up = q[1] >= p[1];
    if(o.fill !== false && Math.abs(q[1] - p[1]) > 1e-9) sp.push(pgS(key + "f", [A, C, B], { fill:c === COL.step ? COL.stepF : c + "24", o:op, z:1 }));
    sp.push(lnS(key + "x", A, C, c, { sw:o.sw || 2.2, o:op, z:2 })); if(Math.abs(q[1] - p[1]) > 1e-9) sp.push(lnS(key + "y", C, B, c, { sw:o.sw || 2.2, o:op, z:2 }));
    /* the across label of a step that sits on the axis goes over the axis numbers, on its own little label */
    if(o.ax && up && Math.abs(A[1] - (F.y0 < 0 ? F.Y(0) : F.B)) < 2) sp.push(txS(key + "a", (A[0] + C[0]) / 2, A[1] + u * 1.02, o.ax, { fs, c, o:op, bg:c === COL.step ? "#ffedd5" : "#f1f5f9", own:true, fix:true, z:4 }));
    else if(o.ax) sp.push(txS(key + "a", (A[0] + C[0]) / 2, up ? A[1] + fs * 1.02 : A[1] - fs * .42, o.ax, { fs, c, o:op, pri:o.pri || 4, alts:[{ x:(A[0] + C[0]) / 2, y:up ? A[1] - fs * .4 : A[1] + fs * 1.02 }, { x:(A[0] + C[0]) / 2, y:up ? A[1] + fs * 2.1 : A[1] - fs * 1.5 }, { x:(A[0] + C[0]) / 2, y:up ? A[1] - fs * 1.5 : A[1] + fs * 2.1 }] }));
    if(o.ay != null){ const w = txW(o.ay, fs), y = (C[1] + B[1]) / 2 + fs * .34; sp.push(txS(key + "b", C[0] + w / 2 + fs * .42, y, o.ay, { fs, c, o:op, pri:o.pri || 4, alts:[{ x:C[0] - w / 2 - fs * .42, y }, { x:C[0] + w / 2 + fs * .42, y:y - fs * 1.1 }, { x:C[0] + w / 2 + fs * .42, y:y + fs * 1.1 }, { x:B[0] - w / 2 - fs * .3, y:B[1] - fs * .55 }, { x:C[0] - w / 2 - fs * .42, y:y + fs * 1.6 }, { x:C[0] + w / 2 + fs * .42, y:Math.min(A[1], B[1]) - fs * 1.1 }, { x:C[0], y:Math.min(A[1], B[1]) - fs * .75 }, { x:C[0], y:Math.max(A[1], B[1]) + fs * 1.25 }, { x:C[0] - w / 2 - fs * 1.5, y:y - fs * .3, pen:4 }, { x:C[0] - w / 2 - fs * 2.2, y, pen:6 }] })); }
  }
  /* a number picked out on the upright axis, as a pill: a line running into a plain 2 could be read as −2 */
  function ynumS(sp, F, y, tx, c, o){
    const u = G.u, fs = u * .86, w = txW(tx, fs, "ui");
    sp.push(txS("ynum", (F.x0 < -1e-9 ? F.X(0) : F.x) - u * .66 - w / 2, F.Y(y) + fs * .35, tx, Object.assign({ fs, c:"#fff", bg:c, own:true, fix:true, z:4, cls:"ui" }, o)));
  }
  /* a marker to drag along the axis below a graph: a pill with its value, pointing at the axis */
  function pillS(sp, key, x, y, tx, c, up){   /* up: the marker sits above the axis and points down at it */
    const u = G.u, fs = u * .92, w = txW(tx, fs, "ui") + u * 2.1, h = u * 1.36, t = up ? y - u * .24 - h : y + u * .24, px = clamp(x, w / 2 + 3, G.W - w / 2 - 3), m = t + h / 2, a = u * .24, ar = (z, d) => `M${f1(z + d * a * .5)} ${f1(m - a)}L${f1(z - d * a * .7)} ${f1(m)}L${f1(z + d * a * .5)} ${f1(m + a)}`;
    sp.push(rawS(key, `<path d="M${f1(x)} ${f1(y + (up ? u * .06 : -u * .06))}l${f1(u * .34)} ${f1(up ? -u * .42 : u * .42)}h${f1(-u * .68)}z" fill="${c}"/><rect x="${f1(px - w / 2)}" y="${f1(t)}" width="${f1(w)}" height="${f1(h)}" rx="${f1(h / 2)}" fill="${c}" stroke="#fff" stroke-width="2"/><path d="${ar(px - w / 2 + u * .55, 1)}${ar(px + w / 2 - u * .55, -1)}" fill="none" stroke="#fff" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" opacity=".85"/><text x="${f1(px)}" y="${f1(m + fs * .35)}" font-size="${f1(fs)}" text-anchor="middle" class="ui" fill="#fff">${esc(tx)}</text>`, { z:4, hide:{ x0:px - w / 2 - 3, x1:px + w / 2 + 3, y0:t, y1:t + h } }));
  }
  /* a small graph with no numbers, for choosing: o = { win:[x1, y1], lines:[{ pts | f, a, b, c, dash }], extra } in graph units */
  function miniGraph(o){
    const W = 134, H = 88, l = 22, r = 8, t = 9, b = 12, X = x => l + (W - l - r) * x / o.win[0], Y = y => H - b - (H - t - b) * y / o.win[1], p1 = v => v.toFixed(1);
    let h = `<path d="M${l} ${t - 4}V${H - b}H${W - r + 4}" fill="none" stroke="#94a3b8" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/>`;
    (o.lines || []).forEach(L => {
      const P = L.pts || (() => { const a = []; for(let i = 0; i <= 30; i++){ const x = lerp(L.a, L.b, i / 30); a.push([x, L.f(x)]); } return a; })();
      h += `<polyline points="${P.map(p => p1(X(p[0])) + "," + p1(Y(p[1]))).join(" ")}" fill="none" stroke="${L.c || "#334155"}" stroke-width="${L.sw || 3.2}" stroke-linecap="round" stroke-linejoin="round"${L.dash ? ` stroke-dasharray="${L.dash}"` : ""}/>`;
      if(L.arrow){ const q = P[P.length - 1], p = P[P.length - 2], a = Math.atan2(Y(q[1]) - Y(p[1]), X(q[0]) - X(p[0])), z = 6; h += `<path d="M${p1(X(q[0]) + Math.cos(a) * 3)} ${p1(Y(q[1]) + Math.sin(a) * 3)}L${p1(X(q[0]) - Math.cos(a - .5) * z)} ${p1(Y(q[1]) - Math.sin(a - .5) * z)}L${p1(X(q[0]) - Math.cos(a + .5) * z)} ${p1(Y(q[1]) - Math.sin(a + .5) * z)}Z" fill="${L.c || "#334155"}"/>`; }
    });
    return `<svg viewBox="0 0 ${W} ${H}" aria-hidden="true">${h}${o.extra ? o.extra(X, Y) : ""}</svg>`;
  }
  /* the record: rows [x, y], the step from each row to the next written between them. o = { hx, hy heads, upto rows shown, on the row lit, st step → words or null, z a step of nothing is grey } */
  function recTable(rows, o){
    const n = o.upto == null ? rows.length : o.upto;
    return `<table class="rec"><tr><th>${o.hx}</th><th>${o.hy}</th><th></th></tr>` + rows.map((r, i) => {
      const st = i && o.st ? o.st(r, rows[i - 1], i) : null;
      return `<tr class="${i >= n ? "off" : i === o.on ? "on" : ""}"><td>${r[2] != null ? r[2] : vs(r[0])}</td><td class="${i === 0 && o.start ? "s0" : ""}">${r[3] != null ? r[3] : vs(r[1])}</td><td class="st">${st ? `<span class="${st.z ? "z" : ""}">${st.h}</span>` : ""}</td></tr>`;
    }).join("") + `</table>`;
  }
  /* a graph for the question card: o = { W, H, win:[x0, x1, y0, y1], xg, yg, xl, yl, xf, yf, xt, yt, lines:[{ pts | f, a, b, c, dash, sw }], dots:[[x, y, colour]], extra(X, Y), alt } */
  function cardGraph(o){
    const W = o.W || 460, H = o.H || 236, [x0, x1, y0, y1] = o.win, yf = o.yf || (v => vs(v)), xf = o.xf || (v => vs(v)), fs = 12.5, lab = Math.max(1, ...ticks(y0, y1, o.yl || o.yg).map(y => String(yf(y)).length)), l = 14 + lab * 7.6, t = o.yt ? 30 : 12, r = 16, b = o.xt ? 42 : 26;
    const X = x => l + (x - x0) / (x1 - x0) * (W - l - r), Y = y => H - b - (y - y0) / (y1 - y0) * (H - t - b), p1 = v => v.toFixed(1), tx = (x, y, a, s, c, z) => `<text x="${p1(x)}" y="${p1(y)}" font-size="${z || fs}" text-anchor="${a}" fill="${c || "#64748b"}">${s}</text>`; let h = "", m = "";
    ticks(x0, x1, o.xg).forEach(x => { m += `M${p1(X(x))} ${p1(Y(y0))}V${p1(Y(y1))}`; }); ticks(y0, y1, o.yg).forEach(y => { m += `M${p1(X(x0))} ${p1(Y(y))}H${p1(X(x1))}`; });
    h += `<path d="${m}" stroke="#e2e8f0" fill="none"/>`; ticks(x0, x1, o.xl || o.xg).forEach(x => { h += tx(X(x), Y(y0) + 17, "middle", xf(x)); }); ticks(y0, y1, o.yl || o.yg).forEach(y => { h += tx(X(x0) - 7, Y(y) + 4.4, "end", yf(y)); });
    h += `<path d="M${p1(X(x0))} ${p1(Y(y1) - 5)}V${p1(Y(y0))}H${p1(X(x1) + 7)}" fill="none" stroke="#334155" stroke-width="2" stroke-linecap="round"/>`;
    (o.lines || []).forEach(L => { const P = L.pts || Array.from({ length:49 }, (_, i) => { const x = lerp(L.a == null ? x0 : L.a, L.b == null ? x1 : L.b, i / 48); return [x, L.f(x)]; }); h += `<polyline points="${P.map(p => p1(X(p[0])) + "," + p1(Y(p[1]))).join(" ")}" fill="none" stroke="${L.c || "#334155"}" stroke-width="${L.sw || 3.8}" stroke-linecap="round" stroke-linejoin="round"${L.dash ? ` stroke-dasharray="${L.dash}"` : ""}/>`; });
    (o.dots || []).forEach(d => { h += `<circle cx="${p1(X(d[0]))}" cy="${p1(Y(d[1]))}" r="${d[3] || 5}" fill="${d[2]}" stroke="#fff" stroke-width="1.6"/>`; });
    if(o.xt) h += tx((X(x0) + X(x1)) / 2, H - 5, "middle", o.xt, "#334155", 13.5); if(o.yt) h += tx(4, 14, "start", o.yt, "#334155", 13.5);
    if(o.extra) h += o.extra(X, Y);
    return `<svg class="qFig" viewBox="0 0 ${W} ${H}" role="img" aria-label="${o.alt || "A graph"}">${h}</svg>`;
  }


  /* ================= relate/plane.js: the number plane, 1 unit the same length both ways (shared by the Linear and Non-linear series) =================
     After util.js, stage.js and graph.js.
       winOf(points, o)          a window that holds the points and, when it can, zero.  o = { pad, zero:false, min:[w, h], side:[w, W] room at the left and right for a name w pixels wide on a board W wide }
       planeF(box, win)          a plot (graph.js) whose window is widened to fill the box, so a square is square; F.s = pixels for 1
       planeMix(A, B, e)         between two of them
       planeS(sp, F, o)          the grid, the axes, their numbers and names.  o = { key, o, min smallest step, uneq the two axes may have different scales, axes:false, nums:false, chips }
       ptS(sp, key, F, p, o)     a point and its name, the words on the side given by o.off.  o = { n, h words, c, r, gap, off:[x, y], fs, o, pri, z }
       triS(sp, key, F, p, q, o) across from p, then up to q: the right-angled triangle.  o = { ax, ay words, c, fill, sw, fs, o, pri, mark:false, t 0 to 1 draws it }
       intS(sp, key, F, p, q, o) the interval from p to q
       chipS(sp, key, F, i, v, words, c, o)  something marked on an axis · axAt(F) where the axes are · rayEnd(F, p, m, dir) a line as far as the edge
       snapP(F, px, g)           the point of the grid nearest a place on the board
       ringS(sp, key, F, c, r, col, o)  a circle, only the part of it that is on the plane */
  function winOf(P, o){
    o = o || {}; const pad = o.pad == null ? 1.5 : o.pad, xs = P.map(p => p[0]), ys = P.map(p => p[1]), mn = o.min || [6, 5];
    const ax = a => { let lo = Math.min(...a), hi = Math.max(...a); if(o.zero !== false){ const l0 = Math.min(lo, 0), h0 = Math.max(hi, 0); if(h0 - l0 <= Math.max(13, 2.2 * (hi - lo))){ lo = l0; hi = h0; } } return [lo - pad, hi + pad]; };
    const X = ax(xs), Y = ax(ys), side = o.side ? (() => { const r = X[1] - X[0] - 2 * pad, bw = o.side[1]; return clamp(o.side[0] * r / Math.max(bw * .3, bw - 2 * o.side[0]), pad, 3.4) - pad; })() : 0, g = (a, m) => { const d = m - (a[1] - a[0]); if(d > 0){ a[0] -= d / 2; a[1] += d / 2; } }; X[0] -= side; X[1] += side; g(X, mn[0]); g(Y, mn[1]);
    return { x0:X[0], x1:X[1], y0:Y[0], y1:Y[1] };
  }
  function planeF(box, w){
    const s = Math.min(box.w / (w.x1 - w.x0), box.h / (w.y1 - w.y0)), ex = box.w / s - (w.x1 - w.x0), ey = box.h / s - (w.y1 - w.y0), ax = w.ax == null ? .5 : w.ax, ay = w.ay == null ? .5 : w.ay;
    const F = plotF(box, { x0:w.x0 - ex * ax, x1:w.x1 + ex * (1 - ax), y0:w.y0 - ey * ay, y1:w.y1 + ey * (1 - ay) }); F.s = F.sx; return F;
  }
  const planeMix = (A, B, e) => { const F = mixF(A, B, e); F.s = F.sx; return F; };
  /* where the axes are drawn: at 0, or along the edge when 0 is off the plane */
  function axAt(F, fs){
    const u = G.u; fs = fs || clamp(u * .8, 10.5, 21); const wide = Math.max(...[F.x0, F.x1, F.y0, F.y1].map(v => txW(vs(Math.round(v)), fs))) + fs * .75;
    return { fs, wide, ay:clamp(F.Y(0), F.y + fs * .5, F.B - fs * 1.5), ax:clamp(F.X(0), F.x + wide + u * .1, F.R - fs * .5) };
  }
  function planeS(sp, F, o){
    o = o || {}; const u = G.u, key = o.key || "", { fs, wide, ax, ay } = axAt(F, o.fs), op = o.o == null ? 1 : o.o, s = F.sx, L = STEPL.filter(z => z >= (o.min == null ? 1 : o.min) - 1e-9), gOf = s => L.find(z => z * s >= 12.5) || L[L.length - 1], g = gOf(s);
    /* the two axes may have different scales (uneq): then each has its own steps. With one scale they always share them */
    const nOf = (s, g) => L.find(z => z >= g && z * s >= Math.max(wide, fs * 1.75)) || g, n = nOf(s, g), sy = F.sy, uq = o.uneq && Math.abs(sy / s - 1) > 1e-6, gy = uq ? gOf(sy) : g, ny = uq ? nOf(sy, gy) : n, inX = F.y0 < 0 && F.y1 > 0, inY = F.x0 < 0 && F.x1 > 0;
    const z = u * .24; let m = "", M = "", h = "";
    ticks(F.x0, F.x1, g).forEach(x => { const d = `M${f1(F.X(x))} ${f1(F.y)}V${f1(F.B)}`; if(g > 1 || Math.abs(x / 5 - Math.round(x / 5)) > 1e-6 || s > 26) m += d; else M += d; });
    ticks(F.y0, F.y1, gy).forEach(y => { const d = `M${f1(F.x)} ${f1(F.Y(y))}H${f1(F.R)}`; if(gy > 1 || Math.abs(y / 5 - Math.round(y / 5)) > 1e-6 || sy > 26) m += d; else M += d; });
    h += `<rect x="${f1(F.x)}" y="${f1(F.y)}" width="${f1(F.w)}" height="${f1(F.h)}" rx="${f1(u * .5)}" fill="${o.paper || "#fff"}"/><path d="${m}" stroke="${o.grid || COL.grid}" stroke-width="1" fill="none"/>${M ? `<path d="${M}" stroke="#cbd5e1" stroke-width="1" fill="none"/>` : ""}<rect x="${f1(F.x)}" y="${f1(F.y)}" width="${f1(F.w)}" height="${f1(F.h)}" rx="${f1(u * .5)}" fill="none" stroke="#dbe3ee" stroke-width="1.6"/>`;
    if(o.axes !== false){
      const hd = (x, y, dx, dy) => `<path d="M${f1(x)} ${f1(y)}L${f1(x - dx * z * 1.9 + dy * z)} ${f1(y - dy * z * 1.9 + dx * z)}L${f1(x - dx * z * 1.9 - dy * z)} ${f1(y - dy * z * 1.9 - dx * z)}Z" fill="${COL.line}"/>`, i = u * .22;
      h += `<path d="M${f1(F.x + i + z)} ${f1(ay)}H${f1(F.R - i - z)}M${f1(ax)} ${f1(F.B - i - z)}V${f1(F.y + i + z)}" stroke="${COL.line}" stroke-width="${f1(clamp(u * .11, 1.6, 2.6))}" fill="none"/>` + hd(F.R - i, ay, 1, 0) + hd(ax, F.y + i, 0, -1) + (inY ? hd(F.x + i, ay, -1, 0) : "") + (inX ? hd(ax, F.B - i, 0, 1) : "");
    }
    /* names keep off the axes when they can (lines: see declutter in stage.js) */
    sp.push(rawS("plane" + key, h, { z:0, o:op, lines:o.axes === false ? null : [{ x1:F.x, y1:ay, x2:F.R, y2:ay }, { x1:ax, y1:F.y, x2:ax, y2:F.B }] }));
    if(o.axes === false) return;
    if(o.nums !== false){
      const list = [], num = (x, y, a, t) => list.push({ x, y, a, h:t, halo:true }), e = u * .75;
      ticks(F.x0, F.x1, n).forEach(x => { const p = F.X(x); if(Math.abs(x) > 1e-9 && p > F.x + e && p < F.R - e * 1.5) num(p, ay + fs * 1.18, "middle", vs(x)); });
      ticks(F.y0, F.y1, ny).forEach(y => { const p = F.Y(y); if(Math.abs(y) > 1e-9 && p > F.y + e * 1.3 && p < F.B - e * .7) num(ax - u * .34, p + fs * .35, "end", vs(y)); });
      if(inX && inY) num(ax - u * .3, ay + fs * 1.18, "end", "0");
      sp.push({ t:"nums", k:"nums" + key, list, fs, o:op, z:0 });
    }
    if(o.names !== false) sp.push(txS("axx" + key, F.R - u * .62, ay - u * .5, "x", { fs:fs * 1.15, c:COL.line, cls:"mt it", o:op, fix:true, z:2 }), txS("axy" + key, ax + u * .62, F.y + u * .95, "y", { fs:fs * 1.15, c:COL.line, cls:"mt it", o:op, fix:true, z:2 }));
  }
  /* the places round a point for its name, the side away from the picture first */
  const DIR8 = [[1, -1], [1, 0], [1, 1], [0, 1], [-1, 1], [-1, 0], [-1, -1], [0, -1]].map(d => { const l = Math.hypot(d[0], d[1]); return [d[0] / l, d[1] / l]; });
  function roundP(P, w, fs, r, off){
    const l = Math.hypot(off[0], off[1]) || 1, a = [off[0] / l, off[1] / l], g0 = r + fs * .24;
    /* the second time round is one row further out: only for a place where every near one is taken */
    return [0, 1].flatMap(k => DIR8.map(d => { const g = g0 + k * fs * 1.1; return { x:P[0] + d[0] * (Math.abs(d[0]) > .9 ? 1 : Math.abs(d[0]) > .1 ? 1.2 : 0) * g + Math.sign(Math.abs(d[0]) > .1 ? d[0] : 0) * w / 2, y:P[1] + d[1] * (Math.abs(d[1]) > .9 ? 1 : 1.2) * (g + fs * .42) + fs * .34, pen:(1 - d[0] * a[0] - d[1] * a[1]) * 5 + k * 30 }; })).sort((p, q) => p.pen - q.pen);
  }
  function ptS(sp, key, F, p, o){
    o = o || {}; const u = G.u, P = F.P(p), r = o.r || u * .34, fs = o.fs || u * 1.02, op = o.o == null ? 1 : o.o, h = o.h != null ? o.h : o.n;
    sp.push(dotS(key, P, o.c || COL.ink, r, { z:o.z || 4, o:op }));
    if(h){ const C = roundP(P, txW(h, fs, o.cls), fs, r + (o.gap || 0), o.off || [0, -1]), t = Object.assign({ fs, c:o.c || COL.ink, o:op * (o.lo == null ? 1 : o.lo), pri:o.pri || 7, alts:C.slice(1), z:4 }, o.cls ? { cls:o.cls } : {}); sp.push(txS(key + "t", C[0].x, C[0].y, h, t)); }
  }
  const intS = (sp, key, F, p, q, o) => sp.push(plS(key, [F.P(p), F.P(q)], (o && o.c) || COL.line, Object.assign({ sw:Math.max(3.6, G.u * .24), z:2 }, o || {})));
  function triS(sp, key, F, p, q, o){
    o = o || {}; const u = G.u, A = F.P(p), B = F.P(q), C = F.P([q[0], p[1]]), c = o.c || COL.step, op = o.o == null ? 1 : o.o, fs = o.fs || u * .98, sw = o.sw || Math.max(2.6, u * .17), w = Math.abs(C[0] - A[0]), h = Math.abs(C[1] - B[1]), oy = C[1] >= B[1] ? 1 : -1, ox = C[0] >= A[0] ? 1 : -1, pri = o.pri || 6, m = Math.min(u * .58, w * .26, h * .26), t = o.t == null ? 1 : o.t, tx = clamp(t / .5, 0, 1), ty = clamp((t - .46) / .46, 0, 1), fx = t < 1 ? { fi:[0, .01] } : {}, lo = (a, b) => op * (t < 1 ? seg(t, a, b) : 1);
    if(o.fill !== false && w > 1 && h > 1) sp.push(Object.assign(pgS(key + "f", [A, C, B], { fill:o.fillc || (c === COL.step ? COL.stepF : c + "20"), o:lo(.85, 1), z:1 }), fx));
    if(w > .5 && tx > 0) sp.push(lnS(key + "x", A, lerp2(A, C, tx), c, Object.assign({ sw, o:op, z:2, dash:o.dash, hide:{ x0:Math.min(A[0], C[0]), x1:Math.max(A[0], C[0]), y0:C[1] - 3, y1:C[1] + 3 } }, fx))); if(h > .5 && ty > 0) sp.push(lnS(key + "y", C, lerp2(C, B, ty), c, Object.assign({ sw, o:op, z:2, dash:o.dash, hide:{ x0:C[0] - 3, x1:C[0] + 3, y0:Math.min(C[1], B[1]), y1:Math.max(C[1], B[1]) } }, fx)));
    if(o.mark !== false && m > 3) sp.push(plS(key + "m", [[C[0] - ox * m, C[1]], [C[0] - ox * m, C[1] - oy * m], [C[0], C[1] - oy * m]], c, Object.assign({ sw:1.8, o:lo(.85, 1), z:2, soft:true }, fx)));
    if(o.ax && w > 1){ const x = (A[0] + C[0]) / 2, y0 = C[1] + fs * .34, y = t => y0 + oy * fs * t; sp.push(txS(key + "a", x, y(.78), o.ax, { ...fx, fs, c, o:lo(.34, .5), pri, alts:[{ x, y:y(-.78), pen:4 }, { x, y:y(1.75), pen:3 }, { x:x - ox * w * .25, y:y(.78), pen:3 }, { x:x + ox * w * .25, y:y(.78), pen:3 }, { x, y:y(-1.7), pen:7 }] })); }
    if(o.ay && h > 1){ const W = txW(o.ay, fs), y = (C[1] + B[1]) / 2 + fs * .34, x = t => C[0] + ox * (W / 2 + fs * t); sp.push(txS(key + "b", x(.42), y, o.ay, { ...fx, fs, c, o:lo(.8, .95), pri, alts:[{ x:x(.42), y:y - fs * 1.1, pen:2 }, { x:x(.42), y:y + fs * 1.1, pen:2 }, { x:C[0] - ox * (W / 2 + fs * .42), y, pen:4 }, { x:x(1.3), y, pen:3 }, { x:C[0] - ox * (W / 2 + fs * .42), y:y + oy * fs * 1.1, pen:6 }, { x:x(.42), y:y - fs * 2.2, pen:5 }, { x:x(.42), y:y + fs * 2.2, pen:5 }, { x:C[0] - ox * (W / 2 + fs * .42), y:y - fs * 2.2, pen:7 }, { x:C[0] - ox * (W / 2 + fs * .42), y:y + fs * 2.2, pen:7 }, { x:C[0], y:B[1] - oy * fs * .9 + fs * .34, pen:8 }] })); }
  }
  /* something marked on an axis, on a small coloured label: i = 0 the x-axis, 1 the y-axis; opp = on the other side from the numbers; away = which way to step (1 right or down, -1) */
  function chipS(sp, key, F, i, v, tx, c, o){
    o = o || {}; const u = G.u, { ax, ay, fs } = axAt(F), f = fs * 1.06, w = txW(tx, f), P = i ? F.Y(v) : F.X(v);
    if(v === 0){ const z = (F.zero || (F.zero = {})), k = tx + c; if(z[k] && z[k] !== key) return; z[k] = key; }   // both are the origin: one mark is enough
    /* beside the other axis, or where another mark is already, it steps to one side */
    const near = Math.abs(P - (i ? ay : ax)) < u * .9, n = o.away || (o.opp ? -1 : 1), st = i ? u * .7 : w / 2 + u * .32, X = i ? ax + (o.opp ? 1 : -1) * (u * .46 + w / 2) : P, Y = i ? P + f * .35 : o.opp ? ay - u * .52 : ay + fs * 1.2, used = F.used || (F.used = {});
    const at = (near ? [n, -n, 2 * n, -2 * n] : [0, n, -n, 2 * n]).map(z => ({ x:i ? X : X + z * st, y:i ? Y + z * st : Y })).concat([{ x:i ? 2 * ax - X : X, y:i ? Y : o.opp ? ay + fs * 1.2 : ay - u * .52 }]), bx = p => ({ x0:p.x - w / 2 - f * .3, x1:p.x + w / 2 + f * .3, y0:p.y - f * .95, y1:p.y + f * .3 }), c0 = at.find(p => !Object.keys(used).some(q => q !== key && hitB(used[q], bx(p)))) || at[0]; used[key] = bx(c0);
    sp.push(txS(key, c0.x, c0.y, tx, Object.assign({ fs:f, c:"#fff", bg:c, own:true, fix:true, z:4 }, o.s || {})));
  }
  /* the end of a line of gradient m from p, going right (dir 1) or left, at the edge of the plane */
  function rayEnd(F, p, m, dir, pad){
    pad = (pad == null ? G.u * .5 : pad) / F.s; const x = dir > 0 ? F.x1 - pad : F.x0 + pad; let t = Math.abs(x - p[0]); const dy = m * dir, lim = dy > 0 ? F.y1 - pad - p[1] : p[1] - F.y0 - pad; if(Math.abs(dy) > 1e-9) t = Math.min(t, lim / Math.abs(dy)); return [p[0] + dir * t, p[1] + dy * t];
  }
  /* a circle, only the part of it that is on the plane: c the centre, r in units */
  function ringS(sp, key, F, c, r, col, o){
    const N = 180; let h = "", on = false; for(let i = 0; i <= N; i++){ const a = i / N * 2 * Math.PI, x = F.X(c[0] + r * Math.cos(a)), y = F.Y(c[1] + r * Math.sin(a)), z = x > F.x + 2 && x < F.R - 2 && y > F.y + 2 && y < F.B - 2; if(z) h += `${on ? "L" : "M"}${f1(x)} ${f1(y)}`; on = z; }
    if(h) sp.push(rawS(key, `<path d="${h}" fill="none" stroke="${col}" stroke-width="2.6" stroke-dasharray="7 6"/>`, Object.assign({ z:1 }, o || {})));
  }
  const snapP = (F, p, g) => { g = g || 1; return [r6(Math.round(F.ix(p[0]) / g) * g), r6(Math.round(F.iy(p[1]) / g) * g)]; };


  /* ================= relate/lines.js: straight lines, their equations and their steps (shared by the Linear and Non-linear series) =================
     After util.js, bits.js, stage.js, graph.js and plane.js.
     A line is { m, c } for y = mx + c, or { k } for the upright line x = k. m, c and k are fractions from rat().
       LN(m, c) · UP(k) · yOf(L, x) · toR(v) a number as a fraction · sameL(A, B)
       eqH(L, o) its equation as HTML, eqT(L, o) the same for the board.  o = { col: start blue and step orange, flip: c + mx, y:"F", x:"C" }
       subH(L, x) the equation with a number put in for x: 2 × 3 + 1
       readL("y = 2x − 3") → { L } or { err }   also y = 5 − 2x, y = 2/3 x + 1, x = 4, x + y = 10
       clipL(F, L, pad) its two ends on the plot (board points) · lineS(sp, key, F, L, c, o) draws it.  o = { t: how much, from: the x it grows from, x1: the x it stops at, sw, dash, o }
       eqLabS(sp, key, F, L, words, c, o) its equation beside it · stairS(sp, key, F, L, x0, n, o) n steps from x0: across dx, then up.  o = { dx, t, ax, ay words, all: a label on every step }
       crossOf(A, B) where two lines meet, or null */
  const toR = v => typeof v === "object" ? v : rat(v, 1);
  const LN = (m, c) => ({ m:toR(m), c:toR(c) }), UP = k => ({ k:toR(k) });
  const yOf = (L, x) => r6(L.m.v * x + L.c.v), eqR = (a, b) => !!a && !!b && a.n === b.n && a.d === b.d;
  const sameL = (A, B) => A.k || B.k ? eqR(A.k, B.k) : eqR(A.m, B.m) && eqR(A.c, B.c);
  const numH = r => r.d === 1 || r.d > 12 || asDec(r) ? decS(Math.abs(r.v)) : FR(vs(Math.abs(r.n)), vs(r.d)), numT = r => ratT(absR(r));
  /* the parts of an equation, written for the board or as HTML */
  function eqParts(L, o, W){
    o = o || {}; const X = W.v(o.x || "x"), Y = W.v(o.y || "y"), st = s => o.col ? W.start(s) : s, sp = s => o.col ? W.step(s) : s, eq = o.eq || " = ";
    if(L.k) return X + eq + st((L.k.n < 0 ? MINUS : "") + W.n(L.k)); const m = L.m, c = L.c, neg = m.n < 0, a = absR(m), mx = (s => a.v === 1 ? s + X : sp(W.n(a)) + X);
    if(m.n === 0) return Y + eq + st((c.n < 0 ? MINUS : "") + W.n(c));
    const M1 = a.v === 1 ? (o.col && neg ? W.step(MINUS) : neg ? MINUS : "") + X : (o.col ? W.step((neg ? MINUS : "") + W.n(a)) : (neg ? MINUS : "") + W.n(a)) + X;
    if(c.n === 0) return Y + eq + M1;
    if(o.flip) return Y + eq + st((c.n < 0 ? MINUS : "") + W.n(c)) + ` ${neg ? MINUS : "+"} ` + mx("");
    return Y + eq + M1 + (o.col ? W.start(` ${c.n < 0 ? MINUS : "+"} ${W.n(c)}`) : ` ${c.n < 0 ? MINUS : "+"} ${W.n(c)}`);
  }
  const WH = { v:t => LV(t), n:numH, start:s => `<span class="cStart">${s}</span>`, step:s => `<span class="cStep">${s}</span>` }, WT = { v:t => `~${t}~`, n:numT, start:s => `[b]${s}[/]`, step:s => `[o]${s}[/]` };
  const eqH = (L, o) => `<span class="nw eqn">${eqParts(L, o, WH)}</span>`, eqT = (L, o) => eqParts(L, o, WT);
  const subH = (L, x, o) => { const v = vs(x), t = x < 0 ? `(${v})` : v, m = L.m, c = L.c; return `<span class="nw">${m.n === 0 ? "" : `${m.n < 0 ? MINUS : ""}${Math.abs(m.v) === 1 ? "" : numH(m) + " × "}${Math.abs(m.v) === 1 && m.n < 0 && x < 0 ? t : Math.abs(m.v) === 1 ? v : t}`}${c.n === 0 ? "" : ` ${c.n < 0 ? MINUS : "+"} ${numH(c)}`}</span>`; };
  /* an equation typed by hand: both sides are turned into a·x + b·y + c */
  function readL(t){
    const bad = { err:"Type an equation such as y = 2x − 3." }; let s = String(t).toLowerCase().replace(/[\u2212\u2013\u2014]/g, "-").replace(/[×·*]/g, "").replace(/÷/g, "/").replace(/\s+/g, "").replace(/½/g, "1/2").replace(/¼/g, "1/4").replace(/¾/g, "3/4").replace(/⅓/g, "1/3").replace(/⅔/g, "2/3");
    if(!/[=]/.test(s)) s = "y=" + s; const two = s.split("="); if(two.length !== 2 || !two[0] || !two[1]) return bad;
    const side = z => { const T = z.replace(/\(([^()]*)\)/g, "$1").match(/[+-]?[^+-]+/g); if(!T || T.join("") !== z.replace(/[()]/g, "")) return null; const r = [0, 0, 0]; for(const q of T){ const m = q.match(/^([+-]?)(\d*\.?\d*)(?:\/(\d+))?([xy]?)(?:\/(\d+))?$/); if(!m || (!m[2] && !m[4]) || m[2] === "." || (m[3] && !m[2])) return null; const den = (m[3] ? +m[3] : 1) * (m[5] ? +m[5] : 1); if(!den) return null; r[m[4] === "x" ? 0 : m[4] === "y" ? 1 : 2] += (m[1] === "-" ? -1 : 1) * (m[2] ? +m[2] : 1) / den; } return r; };
    const A = side(two[0]), B = side(two[1]); if(!A || !B) return /[a-wz]|\^|²/.test(s) ? { err:"Use x and y only, with no powers." } : bad; const a = A[0] - B[0], b = A[1] - B[1], c = A[2] - B[2], fx = v => { for(let d = 1; d <= 60; d++) if(Math.abs(v * d - Math.round(v * d)) < 1e-9) return rat(Math.round(v * d), d); return rat(r6(v), 1); };
    if(Math.abs(b) < 1e-12) return Math.abs(a) < 1e-12 ? bad : { L:{ k:fx(-c / a) } }; return { L:{ m:fx(-a / b), c:fx(-c / b) } };
  }
  function clipL(F, L, pad){
    const p = pad == null ? 4 : pad, x0 = F.x + p, x1 = F.R - p, y0 = F.y + p, y1 = F.B - p;
    if(L.k){ const X = F.X(L.k.v); return X < x0 || X > x1 ? null : [[X, y1], [X, y0]]; }
    const A = [F.X(F.x0), F.Y(L.m.v * F.x0 + L.c.v)], B = [F.X(F.x1), F.Y(L.m.v * F.x1 + L.c.v)], dx = B[0] - A[0], dy = B[1] - A[1]; let a = 0, b = 1;
    for(const [d, q, lo, hi] of [[dx, A[0], x0, x1], [dy, A[1], y0, y1]]){ if(Math.abs(d) < 1e-9){ if(q < lo || q > hi) return null; continue; } let s = (lo - q) / d, t = (hi - q) / d; if(s > t) [s, t] = [t, s]; a = Math.max(a, s); b = Math.min(b, t); if(a >= b) return null; }
    return [[A[0] + dx * a, A[1] + dy * a], [A[0] + dx * b, A[1] + dy * b]];
  }
  function lineS(sp, key, F, L, c, o){
    o = o || {}; const E = clipL(F, L, o.pad); if(!E) return null; let [p, q] = E; if(o.x1 != null && F.X(o.x1) < Math.max(p[0], q[0])){ const z = F.P([o.x1, yOf(L, o.x1)]); if(q[0] >= p[0]) q = z; else p = z; } const t = o.t == null ? 1 : o.t; if(t <= 0) return E;
    if(t < 1){ const x = o.from == null ? 0 : o.from, m = L.k ? [F.X(L.k.v), F.Y(x)] : F.P([x, L.m.v * x + L.c.v]), g = L.k ? 1 : 0, z = clamp((m[g] - p[g]) / ((q[g] - p[g]) || 1), 0, 1), M = lerp2(p, q, z); p = lerp2(M, p, t); q = lerp2(M, q, t); }
    sp.push(Object.assign(plS(key, [p, q], c || COL.teal, { sw:o.sw || Math.max(3.4, G.u * .23), z:o.z || 2, dash:o.dash, o:o.o == null ? 1 : o.o, soft:o.soft }), t < 1 ? { fi:[0, .01] } : {})); return E;
  }
  /* the words beside a line: near one of its ends first, then further along, on either side of it */
  function eqLabS(sp, key, F, L, h, c, o){
    o = o || {}; const E = clipL(F, L, o.pad == null ? 4 : o.pad); if(!E) return; const u = G.u, fs = o.fs || u * 1.02, w = txW(h, fs), d = dist(E[0], E[1]) || 1, v = [(E[1][0] - E[0][0]) / d, (E[1][1] - E[0][1]) / d], n = [v[1], -v[0]], at = o.at || [.93, .84, .74, .1, .2, .62, .32, .5], C = [];
    at.forEach((z, i) => [1, -1].forEach(s => { const r = Math.abs(n[0]) * w / 2 + Math.abs(n[1]) * fs * .5 + u * .42, P = lerp2(E[0], E[1], z), x = P[0] + n[0] * s * r, y = P[1] + n[1] * s * r + fs * .33; C.push({ x, y, pen:i * 1.6 + (s === (o.side || 1) ? 0 : .7) + (x - w / 2 < F.x + 4 || x + w / 2 > F.R - 4 || y - fs < F.y || y > F.B - 3 ? 60 : 0) }); }));
    C.sort((a, b) => a.pen - b.pen); sp.push(txS(key, C[0].x, C[0].y, h, Object.assign({ fs, c:c || COL.tealD, pri:o.pri || 5, o:o.o == null ? 1 : o.o, alts:C.slice(1), z:3 }, o.fx || {})));
  }
  function stairS(sp, key, F, L, x0, n, o){
    o = o || {}; const u = G.u, dx = o.dx || 1, t = o.t == null ? 1 : o.t, op = o.o == null ? 1 : o.o, c = o.c || COL.step, sw = o.sw || Math.max(2.2, u * .15), fs = o.fs || u * .92, m = L.m.v, w = 1 / n, fx = t < 1 ? { fi:[0, .01] } : {};
    for(let i = 0; i < n; i++){
      const z = clamp((t - i * w) / w, 0, 1); if(z <= 0) break; const a = x0 + i * dx, y = m * a + L.c.v, P = F.P([a, y]), Q = F.P([a + dx, y]), R = F.P([a + dx, y + m * dx]), p1 = seg(z, 0, .45), p2 = seg(z, .45, .9);
      sp.push(Object.assign(plS(key + i, p2 > 0 ? [P, Q, lerp2(Q, R, p2)] : [P, lerp2(P, Q, p1)], c, { sw, o:op, z:2, soft:true }), fx));
      const up = R[1] <= Q[1], room = Math.abs(R[1] - Q[1]), on = o.all || i === (o.on == null ? 0 : o.on);
      if(on && o.ay && z >= .9){ const W = txW(o.ay, fs), y0 = (Q[1] + R[1]) / 2 + fs * .34, sx = Math.sign(dx) || 1; if(!o.all || room > fs * .8 || i === 0) sp.push(txS(key + "b" + i, Q[0] + sx * (W / 2 + fs * .34), y0, o.ay, Object.assign({ fs, c, o:op, pri:o.pri || 6, alts:[{ x:Q[0] + sx * (W / 2 + fs * .34), y:y0 + (up ? 1 : -1) * fs * .8, pen:2 }, { x:Q[0] - sx * (W / 2 + fs * .34), y:y0, pen:6 }, { x:Q[0] + sx * (W / 2 + fs * .9), y:y0 + (up ? 1 : -1) * fs * 1.3, pen:4 }, { x:Q[0] + sx * (W / 2 + fs * .34), y:y0 - (up ? 1 : -1) * fs, pen:5 }] }, fx))); }
      if(on && o.ax && z >= .45 && (!o.all || i === 0)) sp.push(txS(key + "a" + i, (P[0] + Q[0]) / 2, up ? P[1] + fs * 1.02 : P[1] - fs * .42, o.ax, Object.assign({ fs, c, o:op, pri:o.pri || 6, alts:[{ x:(P[0] + Q[0]) / 2, y:up ? P[1] - fs * .4 : P[1] + fs * 1.02, pen:3 }, { x:(P[0] + Q[0]) / 2, y:up ? P[1] + fs * 2 : P[1] - fs * 1.5, pen:4 }] }, fx)));
    }
  }
  function crossOf(A, B){ if(A.k && B.k) return null; if(A.k) return [A.k.v, yOf(B, A.k.v)]; if(B.k) return [B.k.v, yOf(A, B.k.v)]; if(Math.abs(A.m.v - B.m.v) < 1e-12) return null; const x = (B.c.v - A.c.v) / (A.m.v - B.m.v); return [r6(x), r6(A.m.v * x + A.c.v)]; }


  /* ================= relate/forms.js: a straight line in any form (shared by the Linear and Non-linear series) =================
     After lines.js. A line is { m, c } or { k }, as in lines.js; a general form is { a, b, c } for ax + by + c = 0, in whole numbers.
       sumH / sumT([[number, "x"], [number, "y"], [number, ""]])   a sum written properly: 3x − 2y + 5 (HTML, or for the board)
       genOf(L) → { a, b, c } with no common factor and a positive x-term (a positive y-term when there is no x)   lineOf(g) → the line   scaleG(g, k)
       genH / genT(g, { eq:true })   3x + 2y − 24 = 0, or with eq 3x + 2y = 24
       pgH / pgT(m, p, { raw, col })   the point–gradient form y − 14 = −2(x − 3).  raw keeps the brackets round a negative: y − (−2) = 3(x − (−1)).  col: the point purple, the gradient orange
       formH / formT(f, L, p, o)   the line in form f: "gi" y = mx + c, "pg" point–gradient from p, "gen" general
       tidyRows(m, p)   from the point–gradient form to y = mx + c, a line of working at a time (HTML)
       toGenRows(L)   from y = mx + c to general form · fromGenRows(g) from general form to y = mx + c
       perpR(m) the perpendicular gradient · thruL(m, p) the line through p · xIntOf(L), cR(L) its intercepts as fractions, or null
       readAny("3x + 2y = 24") → { L, g } or { err }   any form, brackets and fractions too: y − 1 = 2/3(x + 4), x = 3, (y − 1)/2 = x */
  /* on the board a fraction is one small slanted fraction, never a mixed number in front of x: ³⁄₂x, not 1½x */
  const SUPD = "\u2070\u00b9\u00b2\u00b3\u2074\u2075\u2076\u2077\u2078\u2079", digW = (n, S) => String(n).split("").map(d => S ? S[+d] : String.fromCharCode(0x2080 + +d)).join("");
  WT.n = r => r.d === 1 || r.d > 12 || asDec(r) ? numT(r) : VF[Math.abs(r.n) + "/" + r.d] || digW(Math.abs(r.n), SUPD) + "\u2044" + digW(r.d);
  const fracT = r => (r.n < 0 ? MINUS : "") + WT.n(absR(r));
  const mulR = (a, b) => rat(a.n * b.n, a.d * b.d), addR = (a, b) => rat(a.n * b.d + b.n * a.d, a.d * b.d), negR = a => rat(-a.n, a.d), subR = (a, b) => addR(a, negR(b));
  const perpR = m => m.n === 0 ? null : rat(-m.d, m.n), thruL = (m, p) => ({ m, c:subR(toR(p[1]), mulR(m, toR(p[0]))) });
  const xIntOf = L => L.k ? L.k : L.m.n === 0 ? null : rat(-L.c.n * L.m.d, L.c.d * L.m.n), cR = L => L.k ? null : L.c;
  function sumW(T, W, o){
    o = o || {}; let h = "";
    T.forEach(([v, x], i) => { const r = toR(v); if(r.n === 0) return; const a = absR(r), t = (x && a.v === 1 ? "" : W.n(a)) + (x ? W.v(x) : ""), s = o.wrap && o.wrap[i] ? o.wrap[i](t) : t; h += h ? ` ${r.n < 0 ? MINUS : "+"} ${s}` : (r.n < 0 ? MINUS : "") + s; });
    return h || "0";
  }
  const nwE = h => `<span class="nw eqn">${h}</span>`, sumH = (T, o) => sumW(T, WH, o), sumT = (T, o) => sumW(T, WT, o);
  const lcm = (a, b) => a / gcd(a, b) * b;
  function genOf(L){
    let g; if(L.k) g = [L.k.d, 0, -L.k.n]; else { const D = lcm(L.m.d, L.c.d); g = [L.m.n * D / L.m.d, -D, L.c.n * D / L.c.d]; }
    const z = gcd(gcd(Math.abs(g[0]), Math.abs(g[1])), Math.abs(g[2])) || 1, s = g[0] < 0 || g[0] === 0 && g[1] < 0 ? -1 : 1, q = g.map(v => { const w = s * v / z; return w === 0 ? 0 : w; }); return { a:q[0], b:q[1], c:q[2] };
  }
  const lineOf = g => g.b === 0 ? { k:rat(-g.c, g.a) } : { m:rat(-g.a, g.b), c:rat(-g.c, g.b) }, scaleG = (g, k) => ({ a:g.a * k, b:g.b * k, c:g.c * k });
  const genW = (g, o, W) => o && o.eq ? sumW([[g.a, "x"], [g.b, "y"]], W) + " = " + ((-g.c < 0 ? MINUS : "") + W.n(absR(toR(g.c)))) : sumW([[g.a, "x"], [g.b, "y"], [g.c, ""]], W) + " = 0";
  const genH = (g, o) => nwE(genW(g, o, WH)), genT = (g, o) => genW(g, o, WT);
  /* the point–gradient form. P is the wrapper for the point's numbers (purple) */
  function pgW(m, p, o, W, P){
    o = o || {}; const pu = s => o.col ? P(s) : s, st = s => o.col ? W.step(s) : s, neg = m.n < 0, a = absR(m), X = W.v("x"), Y = W.v("y");
    const sh = (v, t) => { const r = toR(v); if(r.n === 0 && !o.raw) return t; return o.raw && r.n < 0 ? `${t} ${MINUS} (${pu(MINUS + W.n(absR(r)))})` : `${t} ${r.n < 0 ? "+" : MINUS} ${pu(W.n(absR(r)))}`; };
    const l = sh(p[1], Y), r = sh(p[0], X); if(m.n === 0) return `${l} = 0`; const k = a.v === 1 ? (neg ? st(MINUS) : "") : st((neg ? MINUS : "") + W.n(a));
    return `${l} = ${k}${r === X || !k ? r : `(${r})`}`;
  }
  const PWH = s => `<span class="cTimes">${s}</span>`, PWT = s => `[p]${s}[/]`, pgH = (m, p, o) => nwE(pgW(m, p, o, WH, PWH)), pgT = (m, p, o) => pgW(m, p, o, WT, PWT);
  const formH = (f, L, p, o) => f === "gi" || L.k && f !== "gen" ? eqH(L, o) : f === "pg" ? pgH(L.m, p, o) : genH(genOf(L), o), formT = (f, L, p, o) => f === "gi" || L.k && f !== "gen" ? eqT(L, o) : f === "pg" ? pgT(L.m, p, o) : genT(genOf(L), o);
  function tidyRows(m, p, o){
    const L = thruL(m, p), y0 = toR(p[1]), mx = negR(mulR(m, toR(p[0]))), R = [pgH(m, p, o)], left = sumH([[1, "y"], [negR(y0), ""]]);
    if(m.n !== 0 && y0.n !== 0 && mx.n !== 0 && Math.abs(m.v) !== 1 || m.v === -1 && y0.n !== 0 && mx.n !== 0) R.push(nwE(`${left} = ${sumH([[m, "x"], [mx, ""]])}`));
    R.push(eqH(L, { col:o && o.end })); return R;
  }
  function toGenRows(L){
    const g = genOf(L), R = [eqH(L)]; if(L.k){ R.push(genH(g)); return R; } const D = lcm(L.m.d, L.c.d); if(D > 1) R.push(nwE(`${sumH([[D, "y"]])} = ${sumH([[L.m.n * D / L.m.d, "x"], [L.c.n * D / L.c.d, ""]])}`)); R.push(genH(g)); return R;
  }
  function fromGenRows(g){
    const R = [genH(g)], s = g.b < 0 ? 1 : -1, b = Math.abs(g.b); if(!g.b){ R.push(eqH(lineOf(g))); return R; } if(b > 1) R.push(nwE(`${sumH([[b, "y"]])} = ${sumH([[s * g.a, "x"], [s * g.c, ""]])}`)); R.push(eqH(lineOf(g))); return R;
  }
  /* an equation typed by hand, in any form: each side becomes a·x + b·y + c */
  function readAny(t){
    const bad = { err:"Type an equation such as 3x + 2y = 24, or y − 1 = 2(x − 3)." }, pw = { err:"Use x and y only, with no powers." };
    let s = String(t).toLowerCase().replace(/[\u2212\u2013\u2014]/g, "-").replace(/[×·]/g, "*").replace(/÷/g, "/").replace(/½/g, "(1/2)").replace(/⅓/g, "(1/3)").replace(/⅔/g, "(2/3)").replace(/¼/g, "(1/4)").replace(/¾/g, "(3/4)").replace(/[[{]/g, "(").replace(/[\]}]/g, ")");
    if(/\d\s+\d/.test(s)) return bad; s = s.replace(/\s+/g, ""); if(!s) return bad; if(/[a-wz]|\^|²/.test(s)) return pw; if(!s.includes("=")){ if(s.includes("y")) return { err:"There is no = sign. Type an equation such as 3x + 2y = 24." }; s = "y=" + s; } const two = s.split("="); if(two.length !== 2 || !two[0] || !two[1]) return bad;
    let powErr = false;
    const parse = src => {
      const K = src.match(/\d+\.?\d*|\.\d+|[xy()+\-*/]/g); if(!K || K.join("") !== src) return null; let i = 0;
      const expr = () => { let sg = 1; while(K[i] === "+" || K[i] === "-"){ if(K[i] === "-") sg = -sg; i++; } let v = term(); if(!v) return null; v = v.map(z => z * sg); while(K[i] === "+" || K[i] === "-"){ const o = K[i++] === "-" ? -1 : 1, w = term(); if(!w) return null; v = v.map((z, j) => z + o * w[j]); } return v; };
      const term = () => { let v = fac(); if(!v) return null; while(i < K.length && K[i] !== "+" && K[i] !== "-" && K[i] !== ")"){ let op = "*"; if(K[i] === "*" || K[i] === "/") op = K[i++]; const w = fac(); if(!w) return null; const kc = z => !z[0] && !z[1]; if(op === "/"){ if(!kc(w)){ powErr = true; return null; } if(!w[2]) return null; v = v.map(z => z / w[2]); } else if(kc(w)) v = v.map(z => z * w[2]); else if(kc(v)){ const q = v[2]; v = w.map(z => z * q); } else { powErr = true; return null; } } return v; };
      const fac = () => { const t = K[i]; if(t == null) return null; if(t === "-"){ i++; const v = fac(); return v && v.map(z => -z); } if(t === "("){ i++; const v = expr(); if(!v || K[i] !== ")") return null; i++; return v; } if(t === "x" || t === "y"){ i++; return t === "x" ? [1, 0, 0] : [0, 1, 0]; } if(/^[\d.]/.test(t)){ i++; return [0, 0, +t]; } return null; };
      const v = expr(); return v && i === K.length ? v : null;
    };
    const A = parse(two[0]), B = parse(two[1]); if(!A || !B) return powErr ? pw : bad;
    const a = r6(A[0] - B[0]), b = r6(A[1] - B[1]), c = r6(A[2] - B[2]), fx = v => { for(let d = 1; d <= 120; d++) if(Math.abs(v * d - Math.round(v * d)) < 1e-4 / 60 * d + 1e-9) return rat(Math.round(v * d), d); return rat(Math.round(v * 1000), 1000); };
    if(Math.abs(a) < 1e-9 && Math.abs(b) < 1e-9) return { err:"That has no x and no y left in it. Type the equation of a line." };
    const L = Math.abs(b) < 1e-9 ? { k:fx(-(A[2] - B[2]) / (A[0] - B[0])) } : { m:fx(-(A[0] - B[0]) / (A[1] - B[1])), c:fx(-(A[2] - B[2]) / (A[1] - B[1])) };
    return { L, g:{ a, b, c } };
  }


  /* ================= relate/steps.js: what a tool's steps, pictures and cards have in common (shared by the Linear and Non-linear series) =================
     After stage.js, graph.js, bits.js and bars.js. The tool sets const REVEAL = [ids]: the questions whose answer moves in on the board.
       words      shufBy(q, choices, salt) mixes the choices, the same way each time for one question · verdict(id, words, ok) " You said …" for a held prediction · EQ an equation as HTML
       tables     cmpT(heads, rows, on) columns side by side · grows([[step, rows] …], f) a table in the record that gets longer · told(id) that question has been answered · doneS(id) that step has finished
       answers    rv(k, id) from 0 to 1 while the answer to a question moves in (ask.ms: how long that takes) · onVote, runStep (stage.js calls them)
       pictures   liveOn (the last step, Explore, and any step with hands:true: things on the board can be moved and the picture is drawn again each time) · lw how thick a graph is · plotAt(k, window, o) the room for a graph on step k · leftM room for the numbers up the side · curveS a curve
       cards      met(…) See also · stepr a number with − and + · gBtn the grapher's button */
  /* the choices keep their order for one question, and it is not always the right one first */
  function shufBy(q, a, salt){ let h = 7; for(const ch of qSig(q) + (salt || "")) h = (h * 31 + ch.charCodeAt(0)) >>> 0; const b = a.slice(); for(let i = b.length - 1; i > 0; i--){ h = (h * 1103515245 + 12345) >>> 0; const j = (h >>> 8) % (i + 1); [b[i], b[j]] = [b[j], b[i]]; } return b; }
  const verdict = (id, words, ok) => { const v = S.votes[id]; return v == null || !words[v] ? "" : ` You said ${words[v]}. ${v === ok ? "Yes." : "Look again."}`; };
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


  /* =====================================================================
     THE STEPS
     ===================================================================== */
  const PG0 = `<span class="nw eqn">${LV("y")} ${MINUS} ${LV("y")}<sub>1</sub> = ${LV("m")}(${LV("x")} ${MINUS} ${LV("x")}<sub>1</sub>)</span>`, GEN0 = `<span class="nw eqn">${LV("a")}${LV("x")} + ${LV("b")}${LV("y")} + ${LV("c")} = 0</span>`, GI0 = `<span class="nw eqn">${LV("y")} = ${LV("m")}${LV("x")} + ${LV("c")}</span>`;
  const NM = { gi:"y = mx + c", pg:"point–gradient form", gen:"general form" };
  function stepsFor(add0, q, R, set){
    /* the right answer isn't always first: mixed up, but in the same order every time for the same question */
    const add = (id, t, tip, o) => { if(o && o.ask && o.ask.opts.length > 2 && !o.ask.keep) o.ask.opts = shufBy(q, o.ask.opts, id); add0(id, t, tip, o); };
    ({ photo:stepsPhoto, photo2:stepsPhoto2, pt:stepsPt, read:stepsPt, two:stepsTwo, back:stepsBack, spend:stepsSpend, gen:stepsGen, to:stepsTo, coats:stepsCoats, draw:stepsDraw, say:stepsSay, find:stepsFind, k:stepsK })[q.kind](add, q, R, set);
  }
  const BL = x => `<b class="cStart">${x}</b>`, x_ = LV("x"), y_ = LV("y"), m_ = LV("m"), c_ = LV("c"), ups = v => v < 0 ? "down" : "up", eq = h => `<span class="nw eqn">${h}</span>`;
  const YV = (s, v) => s && s.y.$ ? money(v) : vs(v), YU = (s, v) => s.y.$ ? money(v) : vs(v) + (s.y.s === "%" ? "%" : " " + (s.y.s || s.y.u)), XU = (s, x) => `${vs(x)} ${x === 1 ? s.x.one : s.x.u}`, unH = z => `${z.n}${z.$ ? " ($)" : z.u && z.u !== z.n && !z.n.includes(z.u) ? ` (${z.u})` : ""}`;
  /* the usual slips with a point and a gradient, and never one that is the same line after all (when the gradient is −1, swapping the numbers is) */
  const pgOpts = (m, P) => { const L = thruL(m, P); return uniq([["a", pgH(m, P)]].concat([["b", [-P[0], -P[1]]], ["c", [P[1], P[0]]], ["d", [-P[0], P[1]]], ["e", [P[0], -P[1]]]].filter(z => !sameL(thruL(m, z[1]), L)).map(z => [z[0], pgH(m, z[1])]))).slice(0, 3); };
  const pgWhy = P => ({ d:`Put ${PB(P)} in: is the right side 0? Check the sign in the brackets.`, e:`Put ${PB(P)} in: is the left side 0? Check the sign with ${y_}.` });
  const uniq = o => o.filter((x, i, A) => A.findIndex(y => y[1] === x[1]) === i), Pt = p => `<b class="nw cTimes">${PT(p)}</b>`;
  /* a point in a sentence: never split over two lines */
  const PB = p => PT(p).replace(", ", ",\u00a0"), PNB = (n, p) => PN(n, p).replace(", ", ",\u00a0");
  /* a sum with the point's numbers put in: 3 × (−2) + 7 */
  const mul = (m, d) => `${ratH(m)} × ${d < 0 ? `(${vs(d)})` : vs(d)}`;
  const mulH = (a, b) => `${ratH(a)} × ${b.n < 0 ? `(${ratH(b)})` : ratH(b)}`;
  const rowsOf = (rows, o) => rows.map((h, i) => Object.assign({ h }, o || {}, i === rows.length - 1 && !(o && o.noAns) ? { ans:true } : {}));

  /* what the numbers along the bottom are in each story: a time, a distance, a height */
  const wayOf = id => id === "taxi" ? { n:"distance", on:"further than" } : id === "climb" ? { n:"height", on:"higher than" } : { n:"time", on:"after" };
  /* ---------------- tab 1: a story, seen in one photo ---------------- */
  function stepsPhoto(add, q, R, set){
    const { s, ph, m, c, x, y, x2, y2, d, L } = R, P = [x, y], W = wayOf(q.id), M = Math.abs(m), F = v => YU(s, v), pg = pgH(L.m, P, { col:true });
    add("pt", "The photo is a point", `Let ${x_} be the ${s.x.n} and ${y_} the ${s.y.n}. The photo says that ${x_} = ${vs(x)} and ${y_} = ${vs(y)}, so the line goes through ${PB(P)}. Nobody has told us the start.`, { dur:2400, say:`One photo, one point:<br>${Pt(P)}`, w:[{ h:`${Pt(P)} &nbsp;${m_} = ${O(vs(m))}` }] });
    add("other", `Another ${W.n}`, `Go on from the photo, not from the start.`, { dur:1500, ask:{ ms:1500, q:`What is it at ${XU(s, x2)}?`, ok:"a", opts:uniq([["a", F(y2)], ["b", F(r6(y + m * x2))], ["c", F(r6(y + m))], ["d", F(r6(y - m * d))]]).slice(0, 3), why:{ a:`Yes: ${XU(s, x2)} is ${XU(s, d)} ${W.on} the photo, so that is ${vs(d)} steps of ${YV(s, m)} from ${F(y)}.`, b:`That takes ${vs(x2)} steps from the photo. The photo was already at ${vs(x)}, so it is only ${vs(d)} more.`, c:`That is one step on. From ${vs(x)} to ${vs(x2)} is ${vs(d)} steps.`, d:`That goes ${ups(-m)}. This one goes ${ups(m)}.` } }, w:[{ h:eq(`${vs(y2)} ${MINUS} ${PU(vs(y))} = ${O(vs(m))}(${vs(x2)} ${MINUS} ${PU(vs(x))})`), gate:"other", until:"any" }] });
    add("any", `Any ${W.n} at all`, `Now let ${x_} be any ${W.n}, and ${y_} the ${s.y.n} ${W.n === "time" ? "then" : W.n === "height" ? "there" : "for it"}. From the photo, the change across is ${eq(`${x_} ${MINUS} ${vs(x)}`)} and the change ${ups(m)} is ${eq(`${y_} ${MINUS} ${vs(y)}`)}.`, { dur:2600, ask:{ q:"Which equation says it?", ok:"a", opts:[["a", pgH(L.m, P)], ["b", pgH(L.m, [y, x])], ["c", pgH(L.m, [-x, -y])]], why:{ a:`Yes: the change in ${y_} is always the step times the change in ${x_}.`, b:`The two numbers have swapped places. ${F(y)} is ${({ taxi:"a cost", tank:"an amount of water", phone:"a battery level", climb:"a temperature" })[q.id] || "a height"}, so it goes with ${y_}.`, c:`Put the photo in: ${vs(y)} + ${vs(y)} isn’t 0. The change is measured from the photo, so take its numbers away.` } }, w:[{ h:pg, gate:"any" }] });
    add("name", "Point–gradient form", `It is the gradient formula with one of its two points free to move, so (${x_}, ${y_}) can be any point on the line. The point ${PB(P)} is called ${eq(`(${LV("x")}<sub>1</sub>, ${LV("y")}<sub>1</sub>)`)}.`, { dur:1700, say:`${FR(`${LV("y")} ${MINUS} ${vs(y)}`, `${LV("x")} ${MINUS} ${vs(x)}`)} = ${O(vs(m))}<br>is the same as<br>${pg}`, w:[{ h:PG0 }] });
    add("start", "Slide back to the start", `The equation is true for every ${W.n}, so it is true at the start too. Put ${x_} = 0.`, { dur:900, ask:{ ms:2400, q:ph.ask0, ok:"a", opts:uniq([["a", F(c)], ["b", F(y)], ["c", F(r6(y + m * x))], ["d", F(r6(c + m))]]).slice(0, 3), why:{ a:`Yes: go back ${XU(s, x)} from the photo. Going back undoes ${vs(x)} steps of ${YV(s, m)}, so it is ${YV(s, y)} ${m < 0 ? "+" : MINUS} ${YV(s, M * x)}.`, b:`That is the photo, at ${XU(s, x)}. The start is ${vs(x)} steps before it.`, c:`That goes ${vs(x)} steps on. The start is ${vs(x)} steps back.`, d:`That is one step after the start.` } }, w:[{ h:eq(`${x_} = 0: ${y_} = ${BL(vs(c))}`), gate:"start" }] });
    const rows = tidyRows(L.m, P, { col:true, end:true }).slice(1);
    add("tidy", "Tidy it up", `Expand the brackets, then collect the numbers. It is the same line, told from the start: ${eqH(L)}.`, { dur:1500, say:`${pg}<br>tidies up to<br>${eqH(L, { col:true })}`, w:rowsOf(rows) });
    add("live", "Explore", `Drag the photo along the line. What happens to the equation? What never changes?`, { side:slideCard, sideKey:"live" });
  }

  /* ---------------- tab 1: a point and a gradient; or read them from the equation ---------------- */
  function stepsPt(add, q, R, set){
    const { L, m, P } = R, [a, b] = P, col = { col:true }, read = q.kind === "read", nw = v => vs(v), hasN = a < 0 || b < 0;
    const optP = [["a", PT(P)], ["b", PT([-a, -b])], ["c", PT([b, a])]], raw = pgH(m, P, { raw:true, col:true });
    if(read){
      add("see", "Find the point in it", `Compare it with ${PG0}.`, { ask:{ q:"Which point can you see in it?", ok:"a", opts:optP, why:{ a:`Yes: put ${PB(P)} in and both sides are 0, so it is on the line.`, b:`Put it in: is each side 0? ${eq(sumH([[1, "x"], [-a, ""]]))} is 0 when ${x_} = ${nw(a)}.`, c:`The number in the brackets goes with ${x_}, and the other one goes with ${y_}.` } }, w:[{ h:pgH(m, P) }, { h:raw, gate:"see" }] });
      add("grad", "Find the gradient", `The gradient is what the change in ${x_} is multiplied by.`, { ask:{ q:"What is the gradient?", ok:"a", opts:uniq([["a", ratH(m)], ["b", ratH(negR(m))], ["c", nw(-a)], ["d", nw(b)]]).slice(0, 3), why:{ a:`Yes: the number in front of the brackets.`, b:`Check its sign: what is in front of the brackets?`, c:`That is part of the change in ${x_}.`, d:`That belongs to the point.` } }, w:[{ h:eq(`${Pt(P)} &nbsp;${m_} = ${O(ratH(m))}`), gate:"grad" }] });
      add("line", "Draw it", `Start at the point. Then use the gradient to find another one, and draw the line.`, { dur:2600, say:`Start at ${Pt(P)}<br>${m.d === 1 ? `1 across, ${nw(Math.abs(m.n))} ${ups(m.n)}` : `${nw(m.d)} across, ${nw(Math.abs(m.n))} ${ups(m.n)}`}` });
    } else {
      add("pt", "One point, one gradient", `Put in ${PB(P)}. From there, go ${m.d === 1 ? "1" : nw(m.d)} across and ${nw(Math.abs(m.n))} ${ups(m.n)}. There is only one line that does both.`, { dur:2600, say:`${Pt(P)}<br>${m_} = ${O(ratH(m))}`, w:[{ h:eq(`${Pt(P)} &nbsp;${m_} = ${O(ratH(m))}`) }] });
      add("form", "Its equation, from that point", `Let (${x_}, ${y_}) be any other point on the line. ${hasN ? `Taking away a negative number is adding.` : `Look at the changes from ${PB(P)}.`}`, { dur:1800, ask:{ q:"Which equation is it?", ok:"a", opts:pgOpts(m, P), why:{ ...pgWhy(P), a:`Yes: put ${PB(P)} in and both sides are 0.${hasN ? ` ${raw} is the same thing.` : ""}`, b:`Put ${PB(P)} in: are both sides 0? ${eq(sumH([[1, "x"], [a, ""]]))} is ${nw(2 * a)} there.`, c:`The numbers have swapped places: ${nw(a)} goes with ${x_} and ${nw(b)} goes with ${y_}.` } }, w:(hasN ? [{ h:raw, gate:"form" }] : []).concat([{ h:pgH(m, P, col), gate:"form" }]) });
    }
    const cB = addR(toR(b), mulR(m, toR(a))), cC = toR(b - a), w = LN(m, cB), pt2 = LN(m, cC), test = l => { const v = subR(toR(b), toR(0)), z = addR(mulR(m, toR(a)), l.c); return `Check with ${PB(P)}: ${subH(l, a)} is ${ratH(z)}, not ${ratH(v)}.`; }, rows = tidyRows(m, P, { col:true, end:true }).slice(1);
    const opts = [["a", eqH(L)], ["b", eqH(w)], ["c", eqH(pt2)], ["d", eqH(LN(negR(m), L.c))]].filter((o, i, A) => i === 0 || !sameL([L, w, pt2, LN(negR(m), L.c)][i], L) && A.findIndex(z => z[1] === o[1]) === i).slice(0, 3);
    add("tidy", "Tidy it up", `Expand the brackets, then get ${y_} on its own.`, { dur:900, ask:{ ms:1900, q:`Write it as ${GI0}.`, ok:"a", opts, why:{ a:`Yes. Check with ${PB(P)}: ${subH(L, a)} = ${nw(b)} ✓`, b:test(w), c:`${test(pt2)} Everything in the brackets is multiplied by ${ratH(m)}.`, d:`Look at the gradient again. Is it ${ratH(m)}?` } }, w:rowsOf(rows, { gate:"tidy" }) });
    add("live", "Explore", `Slide the point along the line, or take the line with it. When does the equation change its look, and when is it a new line?`, { side:ptCard, sideKey:"live" });
  }

  /* ---------------- tab 2: two photos, or two points ---------------- */
  const ONEOF = f => ({ f:`the ${f ? "first photo" : "first point"}`, s:`the ${f ? "second photo" : "second point"}`, e:"either one" });
  function stepsTwoAny(add, q, R, set, st){
    const s = st ? R.s : null, A = st ? R.P : R.A, B = st ? R.Q : R.B, L = R.L, m = L.m, dx = B[0] - A[0], dy = r6(B[1] - A[1]), noun = st ? "photo" : "point", w = ONEOF(st), inv = rat(dx, dy), ng = negR(m);
    if(st) add("pt", "Two photos, two points", `Let ${x_} be the ${s.x.n} and ${y_} the ${s.y.n}. Each photo is one point on the line.`, { dur:2400, say:`${Pt(A)}<br>${Pt(B)}` });
    if(set.pred) add("pred", "Predict", `A line needs a gradient and one point. We have two points.`, { ask:{ keep:true, hold:true, q:`Which ${noun} should we use in the equation?`, ok:"e", opts:[["f", cap(w.f)], ["s", cap(w.s)], ["e", cap(w.e)]] } });
    add("grad", "The gradient first", st ? `From the first photo to the second: how far across, and how far ${ups(dy)}?` : `From A to B: how far across, and how far ${ups(dy)}?`, { dur:1600, ask:{ ms:1700, q:st ? `How much does it change for every ${s.x.one}?` : "What is the gradient?", ok:"a", opts:uniq([["a", st ? YV(s, m.v) : ratH(m)], ["b", st && s.y.$ ? `$${ratH(inv)}` : ratH(inv)], ["c", st ? YV(s, ng.v) : ratH(ng)]].concat(Math.abs(m.v) === 1 ? [["d", vs(dy)]] : [])), why:{ a:`Yes: ${FR(`${vs(B[1])} ${MINUS} ${neg(A[1])}`, `${vs(B[0])} ${MINUS} ${neg(A[0])}`)} = ${FR(vs(dy), vs(dx))} = ${ratH(m)}.`, b:`That is run ÷ rise. The gradient is rise ÷ run: the change in ${y_} for every 1 across.`, c:`Take the points in the same order, top and bottom. Going across, does it go up or down?`, d:`That is for ${vs(dx)} across. The gradient is for every 1 across.` } }, w:[{ h:`${m_} = ${FR(`${vs(B[1])} ${MINUS} ${neg(A[1])}`, `${vs(B[0])} ${MINUS} ${neg(A[0])}`)} = ${O(ratH(m))}`, gate:"grad" }] });
    add("one", `From the first ${noun}`, `Use ${PB(A)} and the gradient. Then tidy it up.`, { dur:1700, say:`${pgH(m, A, { col:true })}<br>tidies up to<br>${eqH(L, { col:true })}`, w:[{ h:() => twoT(1), tab:true, until:"both" }] });
    const other = LN(m, r6(L.c.v + (B[1] - A[1] || 1)));
    add("both", `From the second ${noun}`, "", { dur:900, tipNow:() => `Now use ${PB(B)} instead.${set.pred && S.votes.both != null ? verdict("pred", w, "e") : ""}`, ask:{ keep:true, q:`What does ${pgH(m, B)} tidy up to?`, ok:"a", opts:shufBy(q, [["a", `${eqH(L)}<small>the same line</small>`], ["b", `${eqH(other)}<small>another line, just as steep</small>`]], "both"), why:{ a:`Yes: both ${noun}s are on the one line, so either of them gives its equation.`, b:`Check the first ${noun}: ${subH(other, A[0])} isn’t ${vs(A[1])}. The line has to go through both.` } }, w:[{ h:() => twoT(told("both") ? 2 : 1), tab:true }] });
    add("chk", "Check it", `We used one ${noun} to write the equation, so check with the other one.`, { dur:1500, say:`${PB(B)}<br>${subH(L, B[0])} = ${GR(vs(B[1]))} ✓`, w:[{ h:eqH(L, { col:true }), ans:true }] });
    add("live", "Explore", st ? `Drag either point. The gradient and the start change, but there is only ever one line through two points.` : `Drag A or B. Find two points with a level line, and two with an upright line. What happens to the equation?`, { side:twoCard, sideKey:"live" });
  }
  const stepsPhoto2 = (add, q, R, set) => stepsTwoAny(add, q, R, set, true), stepsTwo = (add, q, R, set) => stepsTwoAny(add, q, R, set, false);
  /* the two ways of writing it, side by side */
  let twoN = 0;
  function twoT(n){ if(n !== twoN){ twoN = n; workFit = ""; } const q = S.q, R = S.R, A = q.kind === "two" ? R.A : R.P, B = q.kind === "two" ? R.B : R.Q, m = R.L.m, a = tidyRows(m, A), b = tidyRows(m, B), k = Math.max(a.length, b.length), pad = r => r.length < k ? [r[0]].concat(Array(k - r.length).fill(""), r.slice(1)) : r, ra = pad(a), rb = pad(b);
    /* long numbers: one under the other, so that both can still be read */
    if(n > 1 && txW(pgT(m, A), 1) + txW(pgT(m, B), 1) > 16.4){ const part = (r, c, P) => `<tr><th${c ? ` class="${c}"` : ""}>from ${PB(P)}</th></tr>${r.map((h, i) => `<tr${i === r.length - 1 ? ' class="on"' : ""}><td${c ? ` class="${c}"` : ' style="color:var(--ink)"'}>${h}</td></tr>`).join("")}`; return `<table class="cmp pair">${part(a, "", A)}${part(b, "cTimes", B)}</table>`; }
    return `<table class="cmp pair"><tr><th>from ${PB(A)}</th>${n > 1 ? `<th class="cTimes">from ${PB(B)}</th>` : ""}</tr>${ra.map((h, i) => `<tr${i === k - 1 ? ' class="on"' : ""}><td style="color:var(--ink)">${h}</td>${n > 1 ? `<td class="cTimes">${rb[i]}</td>` : ""}</tr>`).join("")}</table>`; }

  /* ---------------- tab 2: find the missing number ---------------- */
  function stepsBack(add, q, R, set){
    const { A, B, m, run, rise, k, L } = R, k_ = LV("k"), x2 = q.x;
    add("run", "Where can B be?", `B is ${vs(x2)} along, so it is somewhere on this upright line. From A it is ${vs(Math.abs(run))} ${run > 0 ? "across to the right" : "back to the left"}.`, { dur:1900, say:`run = ${vs(x2)} ${MINUS} ${neg(A[0])} = ${vs(run)}`, w:[{ h:eq(`${FR(`${k_} ${MINUS} ${neg(A[1])}`, `${vs(x2)} ${MINUS} ${neg(A[0])}`)} = ${O(ratH(m))}`) }] });
    add("grad", "How far up or down?", `The gradient is ${ratH(m)} for every 1 across, and the run is ${vs(run)}.`, { dur:900, ask:{ ms:1500, q:"What is the rise from A to B?", ok:"a", opts:uniq([["a", vs(rise)], ["b", vs(-rise)], ["c", ratH(rat(run, m.v))], ["d", ratH(m)]]).slice(0, 3), why:{ a:`Yes: ${mul(m, run)} = ${vs(rise)}.`, b:`Check the signs: ${mul(m, run)}.`, c:`That divides by the gradient. The rise is the gradient times the run.`, d:`That is the rise for 1 across. The run is ${vs(run)}.` } }, w:[{ h:eq(`${sumH([[1, "k"], [-A[1], ""]])} = ${vs(rise)}`), gate:"grad" }] });
    add("k", "So what is k?", `${k_} is how high B is, measured from the x-axis. The rise is measured from A.`, { ask:{ q:`What is ${k_}?`, ok:"a", opts:uniq([["a", vs(k)], ["b", vs(rise)], ["c", vs(A[1] - rise)], ["d", vs(-k)]]).slice(0, 3), why:{ a:`Yes: A is at ${vs(A[1])}, and ${vs(A[1])} + ${neg(rise)} = ${vs(k)}.`, b:`That is the rise from A. A is already at ${vs(A[1])}.`, c:`The rise is ${vs(rise)}, so add it to ${vs(A[1])}.`, d:`Check its sign: where is B on the plane?` } }, w:[{ h:eq(`${k_} = ${GR(vs(k))}`), ans:true, gate:"k" }] });
    add("chk", "Check it, and its equation", `Use the gradient formula with ${PNB("B", B)}. Then either point gives the equation of the line.`, { dur:1500, say:`${FR(`${vs(k)} ${MINUS} ${neg(A[1])}`, `${vs(x2)} ${MINUS} ${neg(A[0])}`)} = ${FR(vs(rise), vs(run))} = ${O(ratH(m))} ✓`, w:[{ h:pgH(m, A, { col:true }) }, { h:eqH(L, { col:true }) }] });
    add("live", "Explore", `Drag B up and down its line. How does the gradient change each time ${k_} goes up by 1?`, { side:backCard, sideKey:"live" });
  }

  /* ---------------- tab 3: a total made of two things ---------------- */
  /* a term covered up: g the equation, w which term */
  const covH = (g, w) => { const c1 = t => `<span class="cov">${t}</span>`; return nwE(sumH([[g.a, "x"], [g.b, "y"]], { wrap:w === "x" ? [c1, null] : [null, c1] }) + ` = ${vs(-g.c)}`); };
  const covG = (g, w) => { const c1 = t => `<span class="cov">${t}</span>`; return nwE(sumH([[g.a, "x"], [g.b, "y"], [g.c, ""]], { wrap:w === "x" ? [c1] : [null, c1] }) + " = 0"); };
  function stepsSpend(add, q, R, set){
    const { z, g, L, pr, xi, yi, dx, dy } = R, T = q.T, E = genH(g, { eq:true }), G0 = genH(g), r = rat(z.a, z.b), Hx = n => Hs(n, z.x.one, z.x.n), Hy = n => Hs(n, z.y.one, z.y.n);
    if(set.find) add("find", "Find the ways", `Click a point: ${z.x.n} along, ${z.y.n} up. How many ways are there to ${z.do} exactly ${z.v(T)}? Next shows them all.`, { side:findCard, sideKey:"find", spot:"find" });
    add("all", "All the ways", `Every point is one way to ${z.do} exactly ${z.v(T)}. From each one to the next: ${vs(dx)} more ${dx === 1 ? z.x.one : z.x.n}, ${vs(-dy)} fewer ${dy === -1 ? z.y.one : z.y.n}.`, { dur:1900, say:`${pr.length} ways to ${z.do}<br>exactly ${z.v(T)}`, w:[{ h:recTable(pr, { hx:z.x.n, hy:z.y.n, st:(a, b) => ({ h:`${MINUS} ${vs(b[1] - a[1])}`, z:false }) }), tab:true, until:"swap" }] });
    const bad = pr.length > 2 ? pr[1] : pr[0], sw = z.b * bad[0] + z.a * bad[1];
    add("eq", "The rule", `Let ${x_} be the number of ${z.x.n} and ${y_} the number of ${z.y.n}.`, { dur:900, ask:{ ms:1500, q:"Which equation says it?", ok:"a", opts:[["a", E], ["b", genH({ a:z.b, b:z.a, c:-T }, { eq:true })], ["c", genH({ a:1, b:1, c:-T }, { eq:true })]], why:{ a:`Yes: ${z.each(1)} and ${z.each(2)}, and the total is always ${vs(T)}. All its points are in a line.`, b:`Try ${Hx(bad[0])} and ${Hy(bad[1])}: ${vs(z.b)} × ${vs(bad[0])} + ${vs(z.a)} × ${vs(bad[1])} = ${vs(sw)}. The ${vs(z.a)} goes with the ${z.x.n}.`, c:`That says there are ${vs(T)} things altogether. The total is ${z.v(T)}.` } }, w:[{ h:E, gate:"eq" }] });
    add("ends", "All of one kind", `On the x-axis ${y_} is 0, so the ${y_} term is worth nothing. Cover it up and read what is left. On the y-axis, cover up the ${x_} term.`, { dur:1000, ask:{ ms:2600, q:`Only ${z.x.n}, no ${z.y.n}: how many?`, ok:"a", opts:uniq([["a", vs(xi)], ["b", vs(yi)], ["c", vs(T)], ["d", vs(xi + 1)]]).slice(0, 3), why:{ a:`Yes: cover up the ${y_} term, and ${eq(`${sumH([[z.a, "x"]])} = ${vs(T)}`)}. The other way round, ${eq(`${sumH([[z.b, "y"]])} = ${vs(T)}`)}, so ${Hy(yi)}.`, b:`That is how many ${z.y.n} there are with no ${z.x.n}.`, c:`That is the total. Each ${z.x.one} is worth ${vs(z.a)}.`, d:`${vs(z.a)} × ${vs(xi + 1)} is more than ${vs(T)}.` } }, w:[{ h:`${covH(g, "y")}: ${eq(`${x_} = ${vs(xi)}`)}`, gate:"ends" }, { h:`${covH(g, "x")}: ${eq(`${y_} = ${BL(vs(yi))}`)}`, gate:"ends" }] });
    const less = `${ratT(r)} fewer`, sm = z.a < z.b;
    add("swap", "One more, so how many fewer?", `The total has to stay at ${z.v(T)}. ${cap(z.each(1))}, and ${z.each(2)}.`, { dur:1000, ask:{ ms:1500, q:`One more ${z.x.one}. What happens to the ${z.y.n}?`, ok:"a", opts:uniq([["a", less], ["b", `${vs(z.a)} fewer`], ["c", `${ratT(rat(z.b, z.a))} fewer`], ["d", "1 fewer"]]).slice(0, 3), why:{ a:`Yes: one ${z.x.one} is worth ${ratT(r)} ${r.v === 1 ? z.y.one : z.y.n}, because ${vs(z.a)} ÷ ${vs(z.b)} = ${ratT(r)}. So the gradient is ${ratH(L.m)}.`, b:`One more ${z.x.one} adds ${vs(z.a)} to the total. How many ${z.y.n} are worth ${vs(z.a)}?`, c:`That is the other way round: how many ${z.x.n} one ${z.y.one} is worth.`, d:`That takes ${vs(z.b)} off the total, but one more ${z.x.one} added ${vs(z.a)}.` } }, w:[{ h:eq(`${m_} = ${O(ratH(L.m))}`), gate:"swap" }] });
    add("gen", "General form", `Take ${vs(T)} from both sides. Now everything is on one side, with 0 on the other: ${GEN0}. Any straight line can be written like this.`, { dur:1500, ask:{ q:`Where does ${G0} cross the <span class="nw">y-axis</span>?`, ok:"a", opts:uniq([["a", PT([0, yi])], ["b", PT([0, -T])], ["c", PT([0, z.b])], ["d", PT([0, T])]]).slice(0, 3), why:{ a:`Yes, still there: it is the same line. Put in ${x_} = 0 to see it.`, b:`In general form the number on its own is <b>not</b> the y-intercept. Put in ${x_} = 0: ${eq(`${sumH([[z.b, "y"], [-T, ""]])} = 0`)}.`, c:`That is the number with ${y_}. Put in ${x_} = 0: ${eq(`${sumH([[z.b, "y"], [-T, ""]])} = 0`)}.`, d:`Put in ${x_} = 0: ${eq(`${sumH([[z.b, "y"], [-T, ""]])} = 0`)}. What is ${y_}?` } }, w:[{ h:G0 }] });
    ySubj(add, q, L, g, E);
    if(set.what) add("what", "What if…?", `Everything in the rule is doubled.`, { ask:{ q:`What does ${genH(scaleG(g, 2), { eq:true })} look like?`, ok:"a", opts:[["a", "The same line"], ["b", "A line twice as steep"], ["c", "A line further out"]], why:{ a:`Yes: every pair that made ${vs(T)} before makes ${vs(2 * T)} now. So we use the smallest whole numbers we can.`, b:`Try a point of the first line, ${PB(pr[1])}: ${vs(2 * z.a)} × ${vs(pr[1][0])} + ${vs(2 * z.b)} × ${vs(pr[1][1])} = ${vs(2 * T)}. It still fits.`, c:`Try a point of the first line, ${PB(pr[1])}: ${vs(2 * z.a)} × ${vs(pr[1][0])} + ${vs(2 * z.b)} × ${vs(pr[1][1])} = ${vs(2 * T)}. It still fits.` } } });
    add("live", "Explore", `Drag the purple point. Then change what each one is worth. Which number moves the line, and which numbers turn it?`, { side:spendCard, sideKey:"live" });
  }
  /* general form back to y = mx + c: each move is made on both sides */
  function ySubj(add, q, L, g, first){
    const b = Math.abs(g.b), s = g.b < 0 ? 1 : -1, slip = LN(L.m, rat(s * g.c, 1)), sign = LN(negR(L.m), L.c), half = LN(rat(s * g.a, 1), L.c), rows = fromGenRows(g).slice(1), wh = b === 1, O2 = uniq([["a", eqH(L)], wh ? ["d", eqH(LN(L.m, negR(L.c)))] : ["b", eqH(slip)], ["c", eqH(sign)], ["e", eqH(half)]]).slice(0, 3), xc = eq(sumH([[Math.abs(g.a), "x"]]));
    if(rows.length) rows[rows.length - 1] = eqH(L, { col:true });
    add("yis", `Back to y = mx + c`, `Get ${y_} on its own. Whatever you do to one side, do to the other.`, { dur:900, ask:{ q:`Make ${y_} the subject.`, ok:"a", opts:O2, why:{ a:`Yes: move ${xc} first${wh ? "" : `, then divide every term by ${vs(b)}`}. It is the same line in another form.`, b:`Only one of the terms was divided by ${vs(b)}. The number on its own has to be divided as well.`, c:`${xc} changes sides, so it changes sign${g.b < 0 ? ", and so does everything when you multiply by −1" : ""}.`, d:`Check the number on its own: put in ${x_} = 0.`, e:`The ${x_} term has to be divided by ${vs(b)} as well.` } }, w:rowsOf(rows, { gate:"yis" }) });
  }

  /* ---------------- tab 3: draw it from general form ---------------- */
  function stepsGen(add, q, R, set){
    const { g, L, xi, yi } = R, G0 = genH(g), T = r => ratH(r), X = [["a", T(xi)], ["b", T(negR(xi))], ["c", vs(g.c)], ["d", T(yi)]], Y = [["a", T(yi)], ["c", vs(g.c)], ["b", T(negR(yi))], ["d", T(xi)]], u2 = O => uniq(O).slice(0, 3);
    add("xi", `Cover up the ${LV("y")} term`, `On the x-axis ${y_} is 0, so the ${y_} term is worth nothing. Cover it up and solve what is left.`, { dur:900, ask:{ ms:1500, q:`Where does it cross the <span class="nw">x-axis</span>?`, ok:"a", opts:u2(X).map(([k, t]) => [k, `${x_} = ${t}`]), why:{ a:`Yes: ${eq(`${sumH([[g.a, "x"], [g.c, ""]])} = 0`)}, so ${x_} = ${T(xi)}.`, b:`Check its sign: ${eq(`${sumH([[g.a, "x"], [g.c, ""]])}`)} has to be 0.`, c:`That is the number on its own. Solve ${eq(`${sumH([[g.a, "x"], [g.c, ""]])} = 0`)}.`, d:`That is where it crosses the y-axis.` } }, w:[{ h:covG(g, "y") }, { h:eq(`${x_} = ${ratH(xi)}`), gate:"xi" }] });
    add("yi", `Cover up the ${LV("x")} term`, `On the y-axis ${x_} is 0. Cover up the ${x_} term.`, { dur:900, ask:{ ms:1500, q:`Where does it cross the <span class="nw">y-axis</span>?`, ok:"a", opts:u2(Y).map(([k, t]) => [k, `${y_} = ${t}`]), why:{ a:`Yes: ${eq(`${sumH([[g.b, "y"], [g.c, ""]])} = 0`)}, so ${y_} = ${T(yi)}.`, c:`In general form the number on its own is <b>not</b> the y-intercept. Solve ${eq(`${sumH([[g.b, "y"], [g.c, ""]])} = 0`)}.`, b:`Check its sign: ${eq(`${sumH([[g.b, "y"], [g.c, ""]])}`)} has to be 0.`, d:`That is where it crosses the x-axis.` } }, w:[{ h:covG(g, "x") }, { h:eq(`${y_} = ${BL(ratH(yi))}`), gate:"yi" }] });
    add("line", "Two points are enough", `Join them up. From one intercept to the other shows the gradient: ${ratT(absR(yi))} ${ups(L.m.v)} for ${ratT(absR(xi))} across, so ${m_} = ${ratH(L.m)}.`, { dur:2200, say:`${G0}<br>${m_} = ${O(ratH(L.m))}` });
    ySubj(add, q, L, g);
    if(set.what){ const u = lineOf({ a:g.a, b:0, c:g.c }); add("what", "What if…?", `Take the ${y_} term out of the equation altogether.`, { dur:1000, ask:{ q:`What is ${genH({ a:g.a, b:0, c:g.c })}?`, ok:"a", opts:[["a", "An upright line"], ["b", "A level line"], ["c", "Not a line at all"]], why:{ a:`Yes: ${eqH(u)}, whatever ${y_} is. It has a general form but no ${GI0}, because an upright line has no gradient.`, b:`${x_} is always ${ratH(u.k)}, and ${y_} can be anything. Which way does that go?`, c:`Lots of points fit: ${x_} is always ${ratH(u.k)}, and ${y_} can be anything.` } } }); }
    add("live", "Explore", `Change ${LV("a")}, ${LV("b")} and ${LV("c")} one at a time. Which one only slides the line? What happens when ${LV("b")} is 0?`, { side:genCard, sideKey:"live" });
  }

  /* ---------------- tab 3: write it in general form ---------------- */
  function stepsTo(add, q, R, set){
    const { L, g, D } = R, m = L.m, c = L.c, M = rat(m.n * D / m.d, 1), C = rat(c.n * D / c.d, 1), E = (l, a, b) => nwE(`${sumH([[l, "y"]])} = ${sumH([[a, "x"], [b, ""]])}`), neg1 = m.n < 0;
    if(D > 1) add("clr", "Clear the fractions", `General form uses whole numbers. Multiply both sides by ${vs(D)}, and that means every term.`, { ask:{ q:`Multiply ${eqH(L)} by ${vs(D)}.`, ok:"a", opts:uniq([["a", E(D, M, C)], ["b", E(D, M, c)], ["c", E(1, M, C)], ["d", E(D, m, C)]]).slice(0, 3), why:{ a:`Yes: all three terms have been multiplied by ${vs(D)}.`, b:`The number on its own has to be multiplied by ${vs(D)} as well.`, c:`The left side has to be multiplied by ${vs(D)} as well.`, d:`The ${x_} term has to be multiplied by ${vs(D)} as well.` } }, w:[{ h:eqH(L) }, { h:E(D, M, C), gate:"clr" }] });
    const A = genH(g), bad = genH({ a:g.a, b:-g.b, c:g.c }), bad2 = genH({ a:g.a, b:g.b, c:-g.c });
    add("one", "Everything on one side", `Collect everything on the side where the ${x_} term is positive, with 0 on the other side.`, { ask:{ q:"Which is right?", ok:"a", opts:[["a", A], ["b", bad], ["c", bad2]], why:{ a:`Yes: a term that changes sides changes its sign.`, b:`Look at the ${y_} term. Which side did it start on? Check with ${eqP2(L)}.`, c:`Look at the number on its own. Check with ${eqP2(L)}.` } }, w:(D > 1 ? [] : [{ h:eqH(L) }]).concat([{ h:A, ans:true, gate:"one" }]) });
    add("same", "Is it the same line?", `Draw ${eqH(L)} from its start and its step. Then check the intercepts of the general form.`, { dur:2800, say:`${A}<br>${LV("y")} = 0: ${x_} = ${ratH(xIntOf(L))}<br>${LV("x")} = 0: ${y_} = ${BL(ratH(c))}`, w:[SENT(`${genH(scaleG(g, 2))} is the same line too. We use the smallest whole numbers.`)] });
    add("live", "Explore", `Change ${LV("a")}, ${LV("b")} and ${LV("c")} one at a time. Which one only slides the line? What happens when ${LV("b")} is 0?`, { side:genCard, sideKey:"live" });
  }
  /* a point of the line, as words: (0, −1) */
  const eqP2 = L => { const p = gridOf(L)[0] || [0, L.c.v]; return PT(p).replace(/\.\d+/, s => s); };

  /* ---------------- tab 4: which form? ---------------- */
  const FC = { gi:"#0d9488", pg:"#7c3aed", gen:"#fbbf24" };
  function stepsCoats(add, q, R, set){
    const F = {}; R.F.forEach(z => { F[z.f] = z; }); const n = R.n, L = q.L, sayN = { 1:"one line", 2:"two lines", 3:"three lines" }, g = genOf(F.gen.L), xi = xIntOf(F.gen.L), yi = cR(F.gen.L), Pp = F.pg.P, H = f => fH(F[f]);
    if(set.pred) add("pred", "How many lines?", `Look at the three equations. Decide before they are drawn.`, { side:null, ask:{ keep:true, hold:true, q:`${R.F.map(z => fH(z)).join("<br>")}<br>How many different lines?`, ok:String(n), opts:[["1", "One"], ["2", "Two"], ["3", "Three"]] } });
    add("gi", "Draw the first", `${H("gi")} shows the start, ${vs(L.c.v)}, and the step, ${ratH(L.m)}.`, { dur:1900, say:`${H("gi")}<br>start ${BL(ratH(L.c))}, step ${O(ratH(L.m))}` });
    add("pg", "Draw the second", `${H("pg")} shows the point ${PB(Pp)} and the gradient ${ratH(F.pg.L.m)}.`, { dur:1900, say:`${H("pg")}<br>through ${Pt(Pp)}, gradient ${O(ratH(F.pg.L.m))}` });
    add("gen", "Draw the third", "", { dur:1900, tipNow:() => `${H("gen")} shows the two intercepts when you cover up a term. ${n === 1 ? "All three equations are the same line, written in three ways." : "One of the equations is a different line."}${verdict("pred", sayN, String(n))}`, say:`${H("gen")}<br>crosses at ${x_} = ${ratH(xi)}<br>and ${y_} = ${ratH(yi)}` });
    const slip = q.odd === "pg" ? `${eq(sumH([[1, "x"], [-Pp[0], ""]]))} should be ${eq(sumH([[1, "x"], [-q.P[0], ""]]))}.` : q.odd === "gen" ? `The ${y_} term has the wrong sign.` : "";
    add("why", "Without drawing", n === 1 ? `Tidy each one up. The same line always gives the same ${GI0}, so that is a test you can trust.` : `Tidy each one up. The one that doesn’t match is a different line. ${slip}`, { dur:1300, say:`${n === 1 ? "All three tidy up to" : "Two of them tidy up to"}<br>${eqH(L, { col:true })}`, w:[{ h:coatsT(R), tab:true }] });
    const three = () => FORMS.map(f => [f, H(f)]);
    const Wx = { gi:`${H("gi")} shows it straight away: put in ${x_} = 0 and only the ${vs(L.c.v)} is left.`, gen:`You would have to solve for ${y_}. The number on its own isn’t the y-intercept here.`, pg:`You would have to expand the brackets first.` };
    add("w1", "Which one shows it?", `Every form is useful for something.`, { ask:{ keep:true, q:`You want the <b>y-intercept</b>. Which form shows it straight away?`, ok:"gi", opts:three(), why:{ gi:`Yes. ${Wx.gi}`, gen:Wx.gen, pg:Wx.pg } } });
    add("w2", "Which one is easiest to start with?", `Every form is useful for something.`, { ask:{ keep:true, q:`You know the <b>gradient and one point</b> that isn’t on the y-axis. Which form can you write down first?`, ok:"pg", opts:three(), why:{ pg:`Yes: put the point and the gradient straight in. Tidy it up afterwards if you need to.`, gi:`You would have to work out the start first.`, gen:`This form doesn’t show the gradient or the point.` } } });
    add("w3", "Which one gives a quick sketch?", `Every form is useful for something.`, { ask:{ keep:true, q:`You want <b>both intercepts</b> for a quick sketch. Which form?`, ok:"gen", opts:three(), why:{ gen:`Yes: cover up one term, then the other. Two points are enough for a line.`, gi:`This one shows the y-intercept. You would still have to solve for the other.`, pg:`This one shows a point and the gradient, but neither intercept.` } }, w:[{ h:formsT(), tab:true, gate:"w3" }] });
    add("live", "Explore", `Drag the two points. One line, always three equations. Hide two of them, and ask the class to write them.`, { side:formsCard, sideKey:"live" });
  }
  const coatsT = R => `<table class="cmp pair">${R.F.map(z => `<tr class="${sameL(z.L, S.q.L) ? "" : "on"}"><td style="color:var(--ink)">${fH(z)}</td><td>${eqH(z.L)} ${sameL(z.L, S.q.L) ? "✓" : "✗"}</td></tr>`).join("")}</table>`;
  const formsT = () => `<table class="cmp pair"><tr><th>form</th><th>shows</th></tr>${[[GI0, "start, gradient"], [PG0, "a point, gradient"], [GEN0, "both intercepts"]].map(r => `<tr><td style="color:var(--ink)">${r[0]}</td><td style="font:800 .8em/1.3 var(--uiFont)">${r[1]}</td></tr>`).join("")}</table>`;

  /* ---------------- tab 4: draw it, whatever form it is in ---------------- */
  function stepsDraw(add, q, R, set){
    const { L, E, far } = R, H = fH(q), f = q.f, tip1 = f === "gi" ? `It shows the start: where ${x_} = 0.` : f === "pg" ? `It shows a point on the line: where both sides are 0.` : `Cover up one of the terms, or try a few numbers for ${x_}.`;
    const onL = p => p && Math.abs(yOf(L, p[0]) - p[1]) < 1e-9, sayP = p => onL(p) ? `Your point ${PB(p)} is on the line ✓` : `Your point ${PB(p)} isn’t on it: at ${x_} = ${vs(p[0])} the line is at ${ratH(rat(L.m.n * p[0] * L.c.d + L.c.n * L.m.d, L.m.d * L.c.d))}.`;
    add("p1", "One easy point", `${tip1} Click the point.`, { side:() => clickCard(1), sideKey:"p1", spot:"p1", w:[{ h:H }] });
    add("p2", "And another", "", { tipNow:() => `${S.votes.p1 ? sayP(S.votes.p1) + " " : ""}${f === "gen" ? "Now cover up the other term, or try another number." : "Now use the gradient from there."} Click another point.`, side:() => clickCard(2), sideKey:"p2", spot:"p2" });
    const how = f === "gi" ? `The start is ${vs(L.c.v)} and the step is ${ratH(L.m)}: ${vs(L.m.d)} across, ${vs(Math.abs(L.m.n))} ${ups(L.m.n)}.` : f === "pg" ? `It goes through ${PB(q.P)} with a gradient of ${ratH(L.m)}: ${vs(L.m.d)} across, ${vs(Math.abs(L.m.n))} ${ups(L.m.n)}.` : `Two easy points are ${PB(E[0])} and ${PB(E[1])}.`;
    add("line", "Draw the line", "", { dur:2400, tipNow:() => `${how}${S.votes.p2 && !eqP(S.votes.p2, S.votes.p1 || [99, 99]) ? " " + sayP(S.votes.p2) : ""}`, say:`${H}<br>through ${PB(E[0])}<br>and ${PB(E[1])}`, w:[SENT(`Easy points: ${PB(E[0])} and ${PB(E[1])}`)] });
    add("chk", "Check with a third", `Two points always make a line, even when one of them is wrong. A third point shows whether it is the right line.`, { dur:1500, say:`${PB(far)}<br>${chkH(q, far)} ✓`, w:[SENT(`Check with ${PB(far)}:`), { h:`${chkH(q, far)} ✓`, ans:true }] });
    add("live", "Make this line", `Drag the two points until your line is the one in the card.`, { side:drawCard, sideKey:"live" });
  }
  /* a point put into an equation, in the form it is written in */
  function chkH(z, p){
    const L = z.L; if(z.f === "gi") return `${subH(L, p[0])} = ${GR(vs(p[1]))}`; if(z.f === "pg"){ const l = r6(p[1] - z.P[1]), d = r6(p[0] - z.P[0]); return `${eq(`${vs(p[1])} ${MINUS} ${neg(z.P[1])} = ${mul(L.m, d)}`)}, both ${GR(vs(l))}`; }
    const g = genOf(L), t = (n, v) => `${vs(Math.abs(n))} × ${neg(v)}`; const nq = h => `<span class="eqn">${h}</span>`; if(!g.a || !g.b) return eq(`${g.a ? t(g.a, p[0]) : t(g.b, p[1])} ${g.c < 0 ? MINUS : "+"} ${vs(Math.abs(g.c))} = ${GR(0)}`); return nq(`<span class="nw">${t(g.a, p[0])}</span> <span class="nw">${g.b < 0 ? MINUS : "+"} ${t(g.b, p[1])}</span> <span class="nw">${g.c < 0 ? MINUS : "+"} ${vs(Math.abs(g.c))} = ${GR(0)}</span>`);
  }

  /* ---------------- tab 5: parallel, perpendicular or neither? ---------------- */
  const KW = { par:"parallel", perp:"perpendicular", no:"neither", same:"the same line" };
  /* the gradient of a line written in any form: a question with the slips that go with that form */
  function askGrad(add, q, id, z, nm, c, o){
    const L = z.L, m = L.m, H = fH(z), M = `${m_}<sub>${nm}</sub>`;
    if(L.k || m.n === 0){ const up = !!L.k; add(id, `The gradient of line ${nm}`, `${H} is ${eqH(L)}. Which way does it go?`, { ask:{ q:`What is the gradient of ${eqH(L)}?`, ok:"a", opts:up ? [["a", "It has none"], ["b", "0"], ["c", vs(L.k.v)]] : [["a", "0"], ["b", "It has none"], ["c", vs(L.c.v)]], why:up ? { a:`Yes: it is upright. There is no run, and we can’t divide by 0.`, b:`A gradient of 0 is a level line. ${eqH(L)} is upright.`, c:`That is where it crosses the x-axis.` } : { a:`Yes: it is level. It goes up 0 for every 1 across.`, b:`An upright line has no gradient. ${eqH(L)} is level.`, c:`That is how high it is.` } }, w:[{ h:eqH(L), }, { h:up ? "no gradient" : eq(`${M} = 0`), gate:id }] }); return; }
    const g = genOf(L), Op = z.f === "gi" ? [["a", ratH(m)], ["b", ratH(L.c)], ["c", ratH(negR(m))]] : z.f === "pg" ? [["a", ratH(m)], ["b", vs(-z.P[0])], ["c", ratH(negR(m))], ["d", vs(z.P[1])]] : [["a", ratH(m)], ["b", vs(g.a)], ["c", ratH(negR(m))], ["d", ratH(rat(1, m.v))]];
    const O3 = uniq(Op).slice(0, 3); if(O3.length < 3 && Math.abs(m.v) !== 1) O3.push(["e", ratH(rat(m.d, m.n))]);
    add(id, `The gradient of line ${nm}`, z.f === "gi" ? `${H} is ready to read.` : z.f === "pg" ? `${H} shows its gradient as well: in front of the brackets.` : `General form hides the gradient. Make ${y_} the subject first.`, { ask:{ q:`What is the gradient of ${H}?`, ok:"a", opts:O3, why:{ a:z.f === "gen" ? `Yes: ${eqH(L)}.` : `Yes: the number ${z.f === "gi" ? `with ${x_}` : "in front of the brackets"}.`, b:z.f === "gi" ? `That is where it crosses the y-axis.` : z.f === "pg" ? `That is part of the change in ${x_}.` : `In general form, ${vs(g.a)} is <b>not</b> the gradient. Make ${y_} the subject.`, c:z.f === "gen" ? `Check the sign when the ${x_} term changes sides.` : `Check its sign.`, d:z.f === "gen" ? `Upside down: divide by the number with ${y_}.` : `That belongs to the point.`, e:`That one is upside down.` } }, w:(z.f === "gen" ? fromGenRows(g).map(h => ({ h, gate:id, until:o && o.until })) : [{ h:H, until:o && o.until }]).concat([{ h:eq(`${M} = ${O(ratH(m))}`), gate:id }]) });
  }
  function stepsSay(add, q, R, set){
    const { A, B, ok, p, lu } = R, za = q.A, zb = q.B, M1 = `${m_}<sub>1</sub>`, M2 = `${m_}<sub>2</sub>`, sm = (t, s) => `${t}<small>${s}</small>`, same = ok === "par" || ok === "same";
    if(set.pred) add("pred", "Predict", `Decide before anything is worked out.`, { ask:{ keep:true, hold:true, q:`${fH(za)}<br>${fH(zb)}`, ok, opts:[["par", "Parallel"], ["perp", "Perpendicular"], ["same", "The same line"], ["no", "None of these"]] } });
    askGrad(add, q, "m1", za, 1, "A", { until:"test" }); askGrad(add, q, "m2", zb, 2, "B", { until:"test" });
    const pT = p && ratH(p), prod = p && eq(`${M1}${M2} = ${mulH(A.m, B.m)} = ${ratH(p)}`);
    let ask, w;
    if(lu){ ask = { opts:[["a", sm("Perpendicular", "one is level and the other is upright")], ["b", sm("Neither", "there is no gradient to multiply")], ["c", sm("Parallel", "neither of them slopes")]], why:{ a:`Yes: level and upright lines meet at a right angle. The test ${eq(`${M1}${M2} = ${MINUS}1`)} can’t be used here, because an upright line has no gradient.`, b:`It is true that the test can’t be used. But look at them: which way does each one go?`, c:`One goes across and the other goes up, so they meet.` } }; w = [SENT("One line is level and the other is upright. So the lines are perpendicular.", { ans:true, gate:"test" })]; }
    else if(same){ const pr = ok === "par"; ask = { opts:[["a", pr ? sm("Parallel", "equal gradients, different y-intercepts") : sm("The same line", "equal gradients, same y-intercept")], ["b", pr ? sm("The same line", "equal gradients") : sm("Parallel", "equal gradients")], ["c", sm("Perpendicular", "equal gradients")]], why:{ a:pr ? `Yes: they go the same way and they aren’t the same line, so they never meet.` : `Yes: ${eqH(A)} both times. Two equations, but only one line.`, b:pr ? `They go the same way, but do they cross the y-axis at the same place?` : `Equal gradients aren’t enough. Tidy both up: ${eqH(A)} and ${eqH(B)}.`, c:`Lines with equal gradients go the same way.` } }; w = [{ h:eq(`${M1} = ${M2}`), gate:"test" }, { h:`${eqH(A)} and ${eqH(B)}`, gate:"test" }, SENT(pr ? "Equal gradients, different y-intercepts. So the lines are parallel." : "The same gradient and the same y-intercept. So they are the same line.", { ans:true, gate:"test" })]; }
    else if(ok === "perp"){ ask = { opts:[["a", sm("Perpendicular", `the gradients multiply to −1`)], ["b", sm("Perpendicular", "one goes up and the other goes down")], ["c", sm("Neither", "the gradients aren’t equal")]], why:{ a:`Yes: ${prod}. That is a quarter turn, whatever the gradients are.`, b:`They are perpendicular, but that isn’t the reason. Gradients of 2 and −3 also go up and down, and they aren’t at right angles.`, c:`That shows they aren’t parallel. Now multiply them.` } }; w = [{ h:prod, gate:"test" }, SENT("So the lines are perpendicular.", { ans:true, gate:"test" })]; }
    else { const fl = Math.abs(p.v - 1) < 1e-9, opp = eqR(B.m, negR(A.m)); ask = { opts:[["a", sm("Neither", `not equal, and they multiply to <span class="nw">${pT}</span>, not −1`)], ["b", sm("Perpendicular", fl ? "one gradient is the other turned upside down" : opp ? "one gradient is the negative of the other" : "one is steep and the other isn’t")], ["c", sm("Parallel", fl || A.m.v * B.m.v > 0 ? `both go ${ups(A.m.v)}` : "they have the same numbers in them")]], why:{ a:`Yes: ${prod}. They meet, but not at a right angle.`, b:`Test it: ${prod}. It has to be −1. Perpendicular means turned upside down <b>and</b> the other sign.`, c:`Parallel lines need exactly equal gradients.` } }; w = [{ h:prod, gate:"test" }, SENT("Not equal, and the product isn’t −1. So the lines are neither parallel nor perpendicular.", { ans:true, gate:"test" })]; }
    add("test", "Say it, and say why", lu ? `The gradient tests are for lines that both have a gradient. Look at which way they go.` : `Compare the gradients. Equal: they go the same way. Multiply to −1: a quarter turn.`, { ask:Object.assign({ q:"What can you conclude, and why?", ok:"a" }, ask), w });
    add("see", "See it", "", { dur:2400, tipNow:() => `${ok === "par" ? "They keep the same distance apart for ever." : ok === "perp" ? "They meet at a right angle." : ok === "same" ? "The second line lands on top of the first." : `They ${R.X ? "meet" : "cross"}, but not at a right angle.`}${verdict("pred", { par:"parallel", perp:"perpendicular", same:"the same line", no:"none of these" }, ok)}`, say:`${fH(za)}<br>${fH(zb)}<br><b>${cap(KW[ok] === "neither" ? "neither" : KW[ok])}</b>` });
    add("live", "Explore", `Drag the purple line’s two points. Can you make the lines parallel? Perpendicular? The same line? Watch the gradients.`, { side:sayCard, sideKey:"live" });
  }

  /* ---------------- tab 5: the line through P ---------------- */
  function stepsFind(add, q, R, set){
    const { A, B, w, P } = R, par = q.rel === "par", rel = par ? "parallel" : "perpendicular", inv = rat(A.m.d, A.m.n), M2 = `${m_}<sub>2</sub>`, rows = tidyRows(w, P, { col:true, end:true }).slice(1), gB = genOf(B);
    askGrad(add, q, "m1", q.A, 1, "A", { until:"pg" });
    add("m2", "The gradient we need", par ? `Parallel lines go the same way.` : `A quarter turn swaps the rise and the run, and changes the sign.`, { ask:{ q:`What is the gradient of the ${rel} line?`, ok:"a", opts:uniq([["a", ratH(w)], ["b", ratH(par ? perpOf(A.m) : negR(A.m))], ["c", ratH(par ? negR(A.m) : inv)], ["d", ratH(A.m)]]).slice(0, 3), why:par ? { a:`Yes: equal gradients.`, b:`That is for a perpendicular line.`, c:`Check its sign. Parallel lines both go up, or both go down.`, d:"" } : { a:`Yes: ${mulH(A.m, w)} = −1.`, b:`Only the sign has changed. Turn it upside down as well.`, c:`It is upside down, but its sign has to change too.`, d:`That is for a parallel line.` } }, w:[{ h:eq(`${M2} = ${O(ratH(w))}`), gate:"m2" }] });
    add("pg", "Use the point", `We have a gradient and a point, so point–gradient form is ready to use.`, { ask:{ q:"Which equation?", ok:"a", opts:pgOpts(w, P), why:{ ...pgWhy(P), a:`Yes: put ${PB(P)} in and both sides are 0.`, b:`Put ${PB(P)} in: are both sides 0?`, c:`The numbers have swapped places: ${vs(P[0])} goes with ${x_}.` } }, w:[{ h:pgH(w, P, { col:true }), gate:"pg" }] });
    add("tidy", "In the other forms", `Tidy it up. Then, if you are asked for general form, put everything on one side.`, { dur:1500, say:`${pgH(w, P)}<br>${eqH(B)}<br>${genH(gB)}`, w:rowsOf(rows.concat([genH(gB)])) });
    add("see", "See it", `${par ? "It goes the same way as the first line" : "It meets the first line at a right angle"}, and it goes through P.`, { dur:2400, say:`${PNB("P", P)}<br>${subH(B, P[0])} = ${GR(vs(P[1]))} ✓` });
    add("live", "Explore", `Drag P. What stays the same in the equation, and what changes?`, { side:findPCard, sideKey:"live" });
  }

  /* ---------------- tab 5: find k ---------------- */
  const gK = (q, k) => ({ a:k, b:q.b, c:q.c }), kEq = q => nwE(`${LV("k")}${LV("x")} ${q.b < 0 ? MINUS : "+"} ${sumH([[Math.abs(q.b), "y"], [q.c, ""]])} = 0`);
  function stepsK(add, q, R, set){
    const { A, B, w } = R, rel = q.rel === "par" ? "parallel" : "perpendicular", k_ = LV("k"), b = Math.abs(q.b), kb = q.b < 0 ? 1 : -1, mk = (s, d) => `${s < 0 ? MINUS : ""}${d === 1 ? k_ : FR(k_, vs(d))}`, c0 = rat(-q.c, q.b);
    askGrad(add, q, "m1", q.A, 1, "A", { until:"solve" });
    add("m2", "The gradient we need", q.rel === "par" ? `Parallel lines have equal gradients.` : `Perpendicular lines have gradients that multiply to −1.`, { ask:{ q:`The other line has to be ${rel}. What is its gradient?`, ok:"a", opts:uniq([["a", ratH(w)], ["b", ratH(negR(w))], ["c", ratH(rat(w.d, w.n))], ["d", vs(-q.b)]]).slice(0, 3), why:{ a:`Yes${q.rel === "par" ? ": the same as the first line." : `: ${mulH(A.m, w)} = −1.`}`, b:"Check its sign.", c:"That one is upside down.", d:`That is a number from the equation with ${k_}.` } }, w:[{ h:eq(`${m_}<sub>2</sub> = ${O(ratH(w))}`), gate:"m2" }] });
    add("mk", `The line with ${k_} in it`, `Make ${y_} the subject, and keep ${k_} as it is.`, { ask:{ q:`What is the gradient of ${kEq(q)}?`, ok:"a", opts:[["a", eq(mk(kb, b))], ["b", eq(k_)], ["c", eq(mk(-kb, b))]].filter((o, i, Z) => Z.findIndex(z => z[1] === o[1]) === i), why:{ a:`Yes: ${nwE(`${LV("y")} = ${mk(kb, b)}${LV("x")} ${c0.n < 0 ? MINUS : "+"} ${ratH(absR(c0))}`)}.`, b:`${k_} is the number with ${x_}, but in general form that is not the gradient.`, c:`Check the sign when ${eq(`${k_}${x_}`)} changes sides.` } }, w:[{ h:kEq(q) }, { h:nwE(`${LV("y")} = ${mk(kb, b)}${LV("x")} ${c0.n < 0 ? MINUS : "+"} ${ratH(absR(c0))}`), gate:"mk" }] });
    add("solve", "So what is k?", `The two gradients have to be the same number.`, { ask:{ q:`Solve ${eq(`${mk(kb, b)} = ${ratH(w)}`)}.`, ok:"a", opts:uniq([["a", vs(q.k)], ["b", vs(-q.k)], ["c", ratH(w)], ["d", vs(q.k + q.b)]]).slice(0, 3).map(([v, t]) => [v, `${k_} = ${t}`]), why:{ a:`Yes: the line is ${genH(gK(q, q.k))}.`, b:"Check its sign.", c:`That is the gradient. What does ${k_} have to be?`, d:`Put it in: is the gradient ${ratH(w)}?` } }, w:[{ h:eq(`${mk(kb, b)} = ${ratH(w)}`) }, { h:eq(`${k_} = ${GR(vs(q.k))}`), ans:true, gate:"solve" }] });
    add("see", "See it", `Put ${k_} = ${vs(q.k)} in and draw both lines.`, { dur:2400, say:`${fH(q.A)}<br>${genH(gK(q, q.k))}<br><b>${cap(rel)}</b> ✓` });
    add("live", "Explore", `Change ${k_}. The line turns, but one of its points never moves. Which one, and why?`, { side:kCard, sideKey:"live" });
  }
  /* =====================================================================
     THE PICTURES
     ===================================================================== */
  const CA = COL.tealD, CB = COL.times, CS = COL.start, CO = COL.step, CG = COL.ans, AMB = "#fbbf24";
  const spotOn = () => !!(S.q && atRest() && ST[S.step] && ST[S.step].spot), HR = () => clamp(G.u * .55, 9, 15);
  const ROAM = { x0:-7.6, x1:7.6, y0:-6.3, y1:6.5 };
  function winFor(k){
    const q = S.q, R = S.R, id = idAt(k);
    if(q.kind === "spend"){ const z = id === "live" ? 1.3 : 1; return { x0:-R.xi * .1 - .3, x1:R.xi * z + Math.max(1, R.xi * .16), y0:-R.yi * .08 - .3, y1:R.yi * z + Math.max(1, R.yi * .12), ax:0, ay:0 }; }
    /* anything further out than the usual plane makes it bigger */
    const far = [6].concat([R.L, R.A && R.A.m || R.A && R.A.k ? R.A : null, R.B && (R.B.m || R.B.k) ? R.B : null, ...(R.F || []).map(z => z.L)].filter(l => l && !l.k).map(l => Math.abs(l.c.v) + .4), [q.P, Array.isArray(R.A) ? R.A : null, Array.isArray(R.B) ? R.B : null].filter(Boolean).flatMap(p => [Math.abs(p[0]) - .8, Math.abs(p[1]) + .4]), q.kind === "gen" || q.kind === "to" || q.kind === "coats" ? (z => z ? [Math.abs(z.v) - .8] : [])(xIntOf(R.L)) : []), c = Math.max(...far);
    return c <= 6 ? ROAM : { x0:-c - 1.6, x1:c + 1.6, y0:-c - .5, y1:c + .7 };
  }
  function planeNow(k){
    const u = G.u, at = j => { const b = boxAt(j), w = winFor(j); if(!(S.R.uneq || S.q.kind === "spend" && !G.wide && idAt(j) === "live")) return planeF(b, w); const F = plotF({ x:b.x, y:b.y, w:b.w, h:b.h }, w); F.s = F.sx; return F; }; let F = at(k);
    if(G.e < 1 && k > 0){ const A = at(k - 1); if(Math.abs(A.x0 - F.x0) + Math.abs(A.x1 - F.x1) + Math.abs(A.y0 - F.y0) + Math.abs(A.y1 - F.y1) + Math.abs(A.h - F.h) + Math.abs(A.y - F.y) > .01) F = planeMix(A, F, ease(seg(G.e, 0, .7))); }
    G.rc = { x0:F.x + 1, x1:F.R - 1, y0:F.y + 1, y1:F.B - 1 }; return F;
  }
  /* a story's graph: each quantity has a scale of its own */
  function storyF(k){
    const R = S.R, s = R.s, u = G.u, fs = u * .82;
    const at = j => { const B = boxAt(j), st = stepFor(1 / (R.hi - R.lo) * (B.h - u * 5), fs * 1.9), l = Math.max(sideW(R.lo, R.hi, st, v => YV(s, v), fs) + u * 1.1, txW(YV(s, R.c), u * .92, "ui") + u * 1.6), F = plotF({ x:B.x + l, y:B.y + u * 2.3, w:B.w - l - u * 1.9, h:B.h - u * 2.3 - (R.lo < 0 ? u * 2.2 : u * 3) }, { x0:0, x1:R.X, y0:R.lo, y1:R.hi }); F.yl = st; F.s = F.sx; return F; }; let F = at(k);
    if(G.e < 1 && k > 0){ const A = at(k - 1); if(Math.abs(A.x - F.x) + Math.abs(A.y - F.y) + Math.abs(A.w - F.w) + Math.abs(A.h - F.h) > .5){ const yl = F.yl; F = mixF(A, F, ease(seg(G.e, 0, .4))); F.yl = yl; F.s = F.sx; } }
    { const B = boxAt(k); G.rc = { x0:0, x1:B.x + B.w + u * .4, y0:0, y1:G.H }; } return F;
  }
  function planeAt(k){ const e = G.e; G.e = 1; const F = isStory(S.q) ? storyF(k) : planeNow(k); G.e = e; return F; }

  /* ---------------- a photo ---------------- */
  const SHU = { hours:"h", kilometres:"km" }, capPh = (s, x, y) => `${vs(x)} ${SHU[s.x.u] || (x === 1 ? s.x.one : s.x.u)} · ${s.y.$ ? money(y) : vs(y) + (s.y.s === "%" ? "%" : " " + (s.y.s || ""))}`;
  /* what is in it: f how much there is now (0 to 1), g how far along the story is (0 to 1); drawn in a box 100 wide and 92 high */
  const ART = {
    candle:f => { const h = 60 * f, t = 82 - h; return `<rect width="100" height="92" fill="#fff7ed"/><rect y="82" width="100" height="10" fill="#d6b48a"/>${f > .01 ? `<circle cx="50" cy="${t - 9}" r="17" fill="#fde68a" opacity=".55"/><path d="M50 ${t - 18}c6 8 6 12 0 16c-6-4-6-8 0-16z" fill="#f97316"/>` : ""}<rect x="40" y="${t}" width="20" height="${h}" rx="2.5" fill="#fef3c7" stroke="#d97706" stroke-width="2"/><path d="M50 ${t}v-3" stroke="#334155" stroke-width="2"/>`; },
    plant:f => { const h = 52 * f, t = 66 - h; return `<rect width="100" height="92" fill="#ecfdf5"/><path d="M50 66V${t}" stroke="#15803d" stroke-width="3.4" fill="none" stroke-linecap="round"/>${[.35, .65, .95].filter(z => h * z > 4).map((z, i) => { const y = 66 - h * z, d = i % 2 ? 1 : -1; return `<path d="M50 ${y + 3}c${d * 6} -9 ${d * 15} -9 ${d * 19} -5c${-d * 3} 7 ${-d * 12} 9 ${-d * 19} 5z" fill="#22c55e"/>`; }).join("")}<path d="M34 66h32l-4 20H38z" fill="#c2410c"/><rect x="32" y="63" width="36" height="6" rx="2" fill="#9a3412"/>`; },
    taxi:(f, g) => { const x = 4 + 52 * clamp(g, 0, 1); return `<rect width="100" height="92" fill="#e0f2fe"/><rect y="66" width="100" height="26" fill="#64748b"/><path d="M4 79h14M28 79h14M52 79h14M76 79h14" stroke="#fff" stroke-width="2.4"/><g transform="translate(${x} 0)"><path d="M2 68v-9c0-3 2-4 5-4l5-9c1-2 3-3 5-3h9c3 0 4 1 6 3l6 9c4 0 6 2 6 5v8z" fill="#facc15" stroke="#a16207" stroke-width="1.6"/><path d="M14 54l4-7h6v7zM27 54v-7h2l5 7z" fill="#e0f2fe"/><rect x="17" y="36" width="12" height="6" rx="1.5" fill="#334155"/><circle cx="12" cy="69" r="5" fill="#0f172a"/><circle cx="34" cy="69" r="5" fill="#0f172a"/></g>`; },
    phone:f => `<rect width="100" height="92" fill="#f1f5f9"/><rect x="31" y="6" width="38" height="80" rx="7" fill="#0f172a"/><rect x="35" y="12" width="30" height="66" rx="3" fill="#e2e8f0"/><rect x="35" y="${12 + 66 * (1 - f)}" width="30" height="${66 * f}" rx="3" fill="${f > .35 ? "#22c55e" : f > .15 ? "#f59e0b" : "#dc2626"}"/><path d="M52 34l-9 14h6l-3 12l10-15h-6z" fill="#fff"/>`,
    tank:f => `<rect width="100" height="92" fill="#fef3c7"/><rect y="82" width="100" height="10" fill="#d6b48a"/><rect x="24" y="16" width="52" height="66" rx="4" fill="#e2e8f0"/><rect x="24" y="${16 + 66 * (1 - f)}" width="52" height="${66 * f}" rx="3" fill="#38bdf8"/><rect x="24" y="16" width="52" height="66" rx="4" fill="none" stroke="#475569" stroke-width="2.6"/><path d="M24 32h52M24 48h52M24 64h52" stroke="#475569" stroke-width="1.1" opacity=".55"/><path d="M76 74h7v5" stroke="#475569" stroke-width="3" fill="none"/>`,
    climb:(f, g) => { const t = clamp(g, 0, 1), x = 12 + 44 * t, y = 84 - 66 * t; return `<rect width="100" height="92" fill="#dbeafe"/><path d="M4 88L56 14l40 74z" fill="#64748b"/><path d="M56 14l14 26l-8-4l-6 7l-7-7l-7 3z" fill="#fff"/><path d="M${x} ${y}v-15" stroke="#0f172a" stroke-width="2"/><path d="M${x} ${y - 15}l12 4l-12 4z" fill="#dc2626"/>`; }
  };
  const PHH = 1.2;   /* how much taller a photo is than it is wide */
  function photoS(sp, key, c, w, x, y, o){
    const R = S.R, s = R.s, H = w * PHH, top = Math.max(R.c, R.c + R.m * R.X), a = w * .9, x0 = c[0] - w / 2, y0 = c[1] - H / 2, t = capPh(s, x, y); let fs = w * .135; const tw = txW(t, fs, "ui"); if(tw > a) fs *= a / tw;
    sp.push(rawS(key, `<rect x="${f1(x0)}" y="${f1(y0)}" width="${f1(w)}" height="${f1(H)}" rx="${f1(w * .04)}" fill="#fff" stroke="#cbd5e1" stroke-width="1.4" filter="drop-shadow(0 ${f1(w * .02)}px ${f1(w * .04)}px rgba(15,23,42,.28))"/><svg x="${f1(x0 + w * .05)}" y="${f1(y0 + w * .05)}" width="${f1(a)}" height="${f1(a * .92)}" viewBox="0 0 100 92">${ART[s.id](clamp(y / top, 0, 1), x / R.X)}</svg><text x="${f1(c[0])}" y="${f1(y0 + H - w * .09)}" font-size="${f1(fs)}" text-anchor="middle" class="ui" fill="${COL.ink}">${esc(t)}</text>`, Object.assign({ z:3, keep:{ x0:x0, x1:x0 + w, y0:y0, y1:y0 + H } }, o || {})));
  }
  /* where a photo goes: beside its point, on the side of the line that is free */
  function phAt(F, p, w, other){
    const P = F.P(p), L = S.R.L, H = w * PHH, dn = S.R.m < 0 !== !!other, g = G.u * .5, y = clamp(P[1] + (dn ? -1 : 1) * H * .62, F.y + H / 2 - G.u * .3, F.B - H / 2 - 4);
    /* the other side of the line: for the second of two photos, so that it isn't on top of the rise */
    if(other){ const e = y + (dn ? H / 2 + g : -H / 2 - g), at = F.X((F.iy(e) - L.c.v) / L.m.v) - w / 2 - g; return [clamp(Math.min(P[0] - w * .6, at), F.x + w / 2 + 4, F.R - w / 2), y]; }
    const edge = y + (dn ? H / 2 + g : -H / 2 - g), free = F.X((F.iy(edge) - L.c.v) / L.m.v) + w / 2;
    return [clamp(Math.max(P[0] + w * .78, free), F.x + w / 2 + 4, F.R - w / 2), y];
  }
  const phW = F => clamp(Math.min(F.w * .2, F.h * .25), 54, 150);

  /* ---------------- small things on the plane ---------------- */
  function startS(sp, F, c, o){ o = o || {}; const v = typeof c === "object" ? c : toR(c); ptS(sp, o.key || "S", F, [0, v.v], { h:o.h === false ? null : o.h || fracT(v), c:CS, off:o.off || [-1, -.35], r:G.u * .4, o:o.o == null ? 1 : o.o, z:4, pri:7 }); }
  const stepTri = (sp, key, F, L, x0, o) => { const m = L.m, s = (o && o.s) || 1, a = [x0, yOf(L, x0)], b = [r6(x0 + s * m.d), r6(yOf(L, x0) + s * m.n)], [p, r] = s > 0 ? [a, b] : [b, a]; triS(sp, key, F, p, r, Object.assign({ ax:vs(m.d), ay:vs(m.n), pri:6 }, o || {})); };
  const cornerS = (sp, F, P, m, o) => { const a = F.P(P), v = unit2(a, F.P([P[0] + 1, P[1] + m])), n = [v[1], -v[0]], z = G.u * .8; sp.push(plS("ra", [[a[0] + v[0] * z, a[1] + v[1] * z], [a[0] + (v[0] + n[0]) * z, a[1] + (v[1] + n[1]) * z], [a[0] + n[0] * z, a[1] + n[1] * z]], CG, Object.assign({ sw:Math.max(2.4, G.u * .15), z:3, soft:true }, o || {}))); };
  function chkS(sp, F, L, p, e){ const u = G.u, { ay } = axAt(F), X = F.X(p[0]), P = F.P(p), a = seg(e, .1, .5), s = { sw:Math.max(2.4, u * .15), dash:"5 5", z:2, soft:true, fi:[0, .01] }; if(a > 0) sp.push(plS("cu", [[X, ay], lerp2([X, ay], P, a)], CG, s)); ptS(sp, "C", F, p, { h:PT(p), c:CG, off:[L.k || L.m.v > 0 ? 1 : -1, .7], r:u * .42, o:seg(e, .5, .8), pri:8 }); }
  function spotS(sp, F, key, p, ok){ if(!p) return; const P = F.P(p), u = G.u; sp.push({ t:"cir", k:key, x:P[0], y:P[1], r:u * .62, c:ok == null ? COL.unk : ok ? CG : COL.red, sw:3, z:4, o:1 }); if(ok != null) sp.push(txS(key + "t", P[0] + u * 1.15, P[1] - u * .5, ok ? "✓" : "✗", { cls:"ui", fs:u * 1.1, c:ok ? CG : COL.red, pri:2, z:4, alts:[{ x:P[0] - u * 1.15, y:P[1] - u * .5 }, { x:P[0] + u * 1.15, y:P[1] + u * 1.2 }] })); }
  const askS = (sp, key, P, o) => sp.push({ t:"cir", k:key, x:P[0], y:P[1], r:G.u * .6, c:COL.unk, sw:3, z:3, o:o == null ? 1 : o }, txS(key + "q", P[0] + G.u * 1.15, P[1] - G.u * .4, "?", { fs:G.u * 1.25, c:COL.unk, pri:6, o:o == null ? 1 : o, alts:[{ x:P[0] - G.u * 1.15, y:P[1] - G.u * .4 }, { x:P[0] + G.u * 1.15, y:P[1] + G.u * 1.2 }] }));
  /* a point that can be dragged, with its name */
  function handS(sp, key, F, p, h, c, off){ const P = F.P(p), u = G.u, fs = u * 1.02, C = roundP(P, txW(h, fs), fs, HR() + u * .1, off || [1, -1]); sp.push(hdlS(key, P, c, HR()), txS(key + "t", C[0].x, C[0].y, h, { fs, c, pri:8, alts:C.slice(1), z:4 })); }
  const offOf = L => [1, L && !L.k && L.m.v > 0 ? .8 : -1];

  /* the equation with one of its terms covered up, on a small card on the board: w which term, t how much of the cover is on */
  function covS(sp, F, g, eq0, w, res, o, z){
    const u = G.u, fs = u * 1.32 * (z || 1), tk = [], t1 = (v, x) => (Math.abs(v) === 1 ? "" : vs(Math.abs(v))) + `~${x}~`; tk.push([(g.a < 0 ? MINUS : "") + t1(g.a, "x"), "x"], [g.b < 0 ? ` ${MINUS} ` : " + ", ""], [t1(g.b, "y"), "y"]); if(eq0) tk.push([g.c < 0 ? ` ${MINUS} ` : " + ", ""], [vs(Math.abs(g.c)), ""], [" = ", ""], ["0", ""]); else tk.push([" = ", ""], [vs(-g.c), ""]);
    const sp0 = fs * .26, gap = t => /^ .* $/.test(t) ? sp0 * 2 : 0, wid = tk.map((t, i) => txW(t[0].trim(), fs) + gap(t[0]) + (t[1] ? fs * .12 : 0)), tot = wid.reduce((a, b) => a + b, 0), pw = Math.max(tot, txW(res, fs)) + u * 1.6, ph = fs * 3.3, L = lineOf(g), rt = L.m.v < 0, room = (rt ? F.R - F.X(0) : F.X(0) - F.x) - u * 1.9, x0 = rt ? F.R - pw - u * .8 : F.x + u * .8, y0 = F.y + u * .9, op = o == null ? 1 : o;
    /* not over the axis: a smaller card if there isn't the room */
    if(!z && pw > room && room > u * 6) return covS(sp, F, g, eq0, w, res, o, room / pw);
    let x = x0 + (pw - tot) / 2, h = `<rect x="${f1(x0)}" y="${f1(y0)}" width="${f1(pw)}" height="${f1(ph)}" rx="${f1(u * .7)}" fill="#fff" stroke="#cbd5e1" stroke-width="1.6"/>`, cv = "";
    tk.forEach((t, i) => { sp.push(txS("cv" + i, x + wid[i] / 2, y0 + fs * 1.35, t[0].trim(), { fs, own:true, fix:true, z:4, o:op })); if(t[1] === w) cv = `<rect x="${f1(x - fs * .06)}" y="${f1(y0 + fs * .42)}" width="${f1(wid[i] + fs * .12)}" height="${f1(fs * 1.32)}" rx="${f1(fs * .22)}" fill="${AMB}"/>`; x += wid[i]; });
    sp.push(rawS("cvp", h, { z:3, o:op, keep:{ x0, x1:x0 + pw, y0, y1:y0 + ph } }), Object.assign(txS("cvr", x0 + pw / 2, y0 + fs * 2.72, res, { fs, c:CG, own:true, fix:true, z:4, o:op }))); COVER = { cv, o:op };
  }
  let COVER = null;

  /* ---------------- tabs 1 and 2: a story ---------------- */
  const segL = (sp, key, F, L, x0, x1, c, o) => { if(x1 - x0 > 1e-6) sp.push(plS(key, [F.P([x0, yOf(L, x0)]), F.P([x1, yOf(L, x1)])], c, Object.assign({ sw:lw() * 1.1, z:2 }, o || {}))); };
  function sceneStory(k){
    const q = S.q, R = S.R, s = R.s, id = idAt(k), sp = [], u = G.u, e = G.e, L = R.L, two = q.kind === "photo2", v = S.votes[id], live = id === "live", big = (n, i) => { const w = Math.min(G.card ? G.H * .76 : boxAt(0).h * .62, (G.card ? G.W : boxAt(0).w) * (n > 1 ? .38 : .5)) , b = G.card ? { x:0, y:0, w:G.W, h:G.H } : boxAt(0); return { c:[b.x + b.w * (n > 1 ? (i ? .72 : .28) : .5), b.y + b.h / 2], w }; };
    const Ps = two ? [R.P, R.Q] : [R.P];
    if(id === "card"){ Ps.forEach((p, i) => { const B = big(Ps.length, i); photoS(sp, "ph" + i, B.c, B.w, p[0], p[1]); }); return sp; }
    const F = storyF(k), yl = F.yl, w = phW(F), up = L.m.v > 0, end = R.end, gx = Math.max(1, stepFor(F.sx, txW("10", u * .82) * 1.6));
    axesS(sp, F, { xg:1, yg:yl, xl:gx, yl, yf:z => YV(s, z), xt:unH(s.x), yt:unH(s.y), ytx:Math.max(u * .4, F.x - u * 2.6), key:"s", o:id === "pt" ? seg(e, .15, .6) : 1 }); if(R.lo < 0) sp.push(rawS("axo", "", { lines:[{ x1:F.x, y1:F.Y(0), x2:F.R, y2:F.Y(0) }] }));
    const pt = (p, i, o) => ptS(sp, "P" + i, F, p, Object.assign({ h:PT(p), c:CB, r:u * .42, off:up ? [-1, -1] : [-1, 1], pri:8 }, o || {})), Gd = (p, o) => { const a = F.P([p[0], 0]), b = F.P(p), c = F.P([0, p[1]]); sp.push(plS("gd" + p[0], [a, b, c], CB, { sw:1.8, dash:"4 5", z:1, soft:true, o })); }, still = (ps) => ps.forEach((p, i) => photoS(sp, "ph" + i, phAt(F, p, w, i === 1), w, p[0], p[1])), XS = n => SHU[s.x.u] ? `${vs(n)} ${SHU[s.x.u]}` : XU(s, n);
    if(id === "pt"){ const t = ease(seg(e, .05, .7)); Ps.forEach((p, i) => { const B = big(Ps.length, i), c = phAt(F, p, w, i === 1); photoS(sp, "ph" + i, lerp2(B.c, c, t), lerp(B.w, w, t), p[0], p[1]); Gd(p, seg(e, .7, .9) * .8); pt(p, i, { o:seg(e, .7, .85) }); }); return sp; }
    if(live){
      const l = needLive();
      if(two){
        const A = l.A, B = l.B, m = rat(B[1] - A[1], B[0] - A[0]), z = thruL(m, A), a0 = clamp(m.v ? -z.c.v / m.v : 0, 0, R.X), x0 = m.v > 0 && z.c.v < 0 ? Math.max(0, r6(-z.c.v / m.v)) : m.v < 0 && z.c.v > R.hi ? (R.hi - z.c.v) / m.v : 0, x1 = m.v < 0 && !s.below ? Math.min(R.X, -z.c.v / m.v) : m.v > 0 ? Math.min(R.X, (R.hi - z.c.v) / m.v) : m.v < 0 ? Math.min(R.X, (R.lo - z.c.v) / m.v) : R.X; segL(sp, "line", F, z, Math.max(0, x0), x1, CA); triS(sp, "T", F, A, B, { ax:vs(r6(B[0] - A[0])), ay:vs(r6(B[1] - A[1])), mark:false });
        if(z.c.v >= F.y0 && z.c.v <= F.y1) sp.push(dotS("S", F.P([0, z.c.v]), CS, u * .4, { z:4 })); handS(sp, "hA", F, A, PT(A), CB, m.v > 0 ? [-1, -1] : [-1, 1]); handS(sp, "hB", F, B, PT(B), CB, m.v > 0 ? [-1, -1] : [1, -1]); return sp;
      }
      const x = l.x, X = Math.round(x), y = yOf(L, x); segL(sp, "line", F, L, 0, end, CA); if(X + 1 <= end + 1e-9) triS(sp, "T", F, [X, yOf(L, X)], [X + 1, yOf(L, X + 1)], { ax:"1", ay:vs(R.m), mark:false }); sp.push(dotS("S", F.P([0, R.c]), CS, u * .4, { z:3 })); photoS(sp, "ph0", phAt(F, [x, y], w), w, X, yOf(L, X)); handS(sp, "hx", F, [x, y], PT([X, yOf(L, X)]), CB, up ? [-1, -1] : [-1, 1]); return sp;
    }
    if(!two){
      const { x, y, x2, y2, P, Q } = R, xm = r6(Math.min(end - .4, x + (end - x) * .72)), M0 = [xm, yOf(L, xm)];
      if(id !== "start" && id !== "tidy") still([P]); pt(P, 0);
      if(id === "other"){ const t = rv(k, "other"); if(t <= 0){ const a = F.P([x2, y]), b = F.P([x2, y2]); sp.push(plS("tx", [F.P(P), a], CO, { sw:Math.max(2.6, u * .17), z:2, soft:true, o:seg(e, .3, .8) }), plS("tv", [F.P([x2, R.lo]), F.P([x2, R.hi])], COL.unk, { sw:2, dash:"5 6", z:1, soft:true, o:seg(e, .5, .9) }), txS("txt", (F.P(P)[0] + a[0]) / 2, a[1] + (up ? u * 1.05 : -u * .45), XS(R.d), { fs:u * .95, c:CO, pri:6, o:seg(e, .5, .9), alts:[{ x:(F.P(P)[0] + a[0]) / 2, y:a[1] + (up ? -u * .45 : u * 1.05), pen:2 }, { x:lerp(F.P(P)[0], a[0], .7), y:a[1] + (up ? u * 1.05 : -u * .45), pen:3 }] })); sp.push(txS("tq", b[0] + u * .9, (a[1] + b[1]) / 2 + u * .4, "?", { fs:u * 1.5, c:COL.unk, pri:8, o:seg(e, .6, 1) })); } else { triS(sp, "T", F, P, Q, { ax:XS(R.d), ay:`${vs(r6(y2 - y))}${s.y.$ ? "" : " " + (s.y.s || "")}`, t, mark:false }); if(t >= 1) ptS(sp, "Q", F, Q, { h:PT(Q), c:CG, r:u * .4, off:up ? [-1, -1] : [1, 1], pri:7 }); } return sp; }
      const grow = id === "any" ? seg(e, .1, .75) : 1; segL(sp, "line", F, L, lerp(x, 0, grow), lerp(x, end, grow), CA);
      if(id === "any" || id === "name"){ const z = id === "any" ? ease(seg(e, .1, .95)) : 1, xz = lerp(x2, xm, z), Z = [xz, yOf(L, xz)]; triS(sp, "T", F, P, Z, { ax:sumT([[1, "x"], [-x, ""]]), ay:sumT([[1, "y"], [-y, ""]]), c:CB, mark:false, pri:7 }); ptS(sp, "Q", F, Z, { h:"(~x~, ~y~)", c:COL.ink, r:u * .4, off:up ? [-1, -1] : [1, .4], pri:7 }); return sp; }
      if(id === "start"){ const t = rv(k, "start"), xs = lerp(x, 0, t), Z = [xs, yOf(L, xs)]; photoS(sp, "ph0", phAt(F, Z, w), w, Math.round(xs), yOf(L, Math.round(xs))); if(t > 0 && t < 1) sp.push(dotS("mv", F.P(Z), CS, u * .4, { z:4 })); if(t >= 1){ ynumS(sp, F, R.c, YV(s, R.c), CS, {}); sp.push(dotS("mv", F.P([0, R.c]), CS, u * .44, { z:4 })); } else if(t <= 0) askS(sp, "aS", F.P([0, R.c]), seg(e, .5, 1)); return sp; }
      if(id === "tidy"){ ynumS(sp, F, R.c, YV(s, R.c), CS, {}); sp.push(dotS("mv", F.P([0, R.c]), CS, u * .44, { z:4 })); photoS(sp, "ph0", phAt(F, [0, R.c], w), w, 0, R.c); eqLabS(sp, "lab", F, L, eqT(L, {}), CA, { at:[.72, .6, .84, .5], side:up ? 1 : 1, pri:6 }); return sp; }
      return sp;
    }
    const { P, Q } = R; still([P, Q]); pt(P, 0); ptS(sp, "P1", F, Q, { h:PT(Q), c:CB, r:u * .42, off:up ? [-1, -1] : [-1, 1], pri:8 });
    const dT = { ax:XS(r6(Q[0] - P[0])), ay:`${vs(r6(Q[1] - P[1]))}${s.y.$ ? "" : " " + (s.y.s || "")}` };
    if(id === "pred") return sp;
    if(id === "grad"){ const t = rv(k, "grad"); triS(sp, "T", F, P, Q, Object.assign({ mark:false, t:v == null ? 1 : t }, v == null ? { o:.55 * seg(e, .3, .9), dash:"5 5", fill:false } : dT)); return sp; }
    segL(sp, "line", F, L, id === "one" ? lerp(P[0], 0, seg(e, .15, .9)) : 0, id === "one" ? lerp(P[0], end, seg(e, .15, .9)) : end, CA); if(id !== "chk") triS(sp, "T", F, P, Q, Object.assign({ mark:false, o:.6 }, dT));
    ynumS(sp, F, R.c, YV(s, R.c), CS, { o:id === "one" ? seg(e, .85, 1) : 1 }); sp.push(dotS("S", F.P([0, R.c]), CS, u * .44, { z:4, o:id === "one" ? seg(e, .85, 1) : 1 })); if(id === "both") sp.push({ t:"cir", k:"rg", x:F.P(Q)[0], y:F.P(Q)[1], r:u * .8, c:CB, sw:3, z:3, o:seg(e, .4, .9) }); if(id === "chk"){ eqLabS(sp, "lab", F, L, eqT(L, {}), CA, { at:[.86, .8, .92, .3, .2, .5], pri:6 }); const a = F.P([Q[0], Math.max(R.lo, 0)]); sp.push(plS("cu", [a, lerp2(a, F.P(Q), seg(e, .1, .6))], CG, { sw:Math.max(2.4, u * .15), dash:"5 5", z:2, soft:true, fi:[0, .01] })); }
    return sp;
  }

  /* ---------------- tab 1: a point and a gradient ---------------- */
  function scenePt(k){
    const q = S.q, R = S.R, id = idAt(k), sp = [], u = G.u, e = G.e, F = planeNow(k), { L, m, P, Q, s } = R, v = S.votes[id], read = q.kind === "read"; planeS(sp, F);
    const pP = o => ptS(sp, "P", F, P, Object.assign({ h:PT(P), c:CB, r:u * .42, off:[-1, m.v > 0 ? -1 : 1], pri:8 }, o || {}));
    if(id === "live"){ const l = needLive(), Z = l.L, p = l.P; lineS(sp, "line", F, Z, CA, {}); if(!Z.k && Z.m.n){ const s2 = [1, -1].find(z => inWin([p[0] + z * Z.m.d, p[1] + z * Z.m.n])); if(s2) stepTri(sp, "T", F, Z, p[0], { s:s2, mark:false }); } if(Math.abs(Z.c.v) < 6.3 && p[0] !== 0) startS(sp, F, Z.c); handS(sp, "hP", F, p, PT(p), CB, [-1, Z.m.v > 0 ? -1 : 1]); return sp; }
    if(id === "card"){ if(!read) pP(); return sp; }
    if(id === "see"){ if(v != null) pP(); return sp; }
    if(id === "grad"){ pP(); if(v != null) stepTri(sp, "T", F, L, P[0], { s }); return sp; }
    if(id === "pt" || id === "line"){ pP(); stepTri(sp, "T", F, L, P[0], { s, t:seg(e, .05, .55) }); lineS(sp, "line", F, L, CA, { t:seg(e, .55, 1), from:P[0] }); return sp; }
    lineS(sp, "line", F, L, CA, {});
    if(id === "form"){ pP(); const t = ease(seg(e, .05, .8)), Z = lerp2([P[0] + s * m.d, P[1] + s * m.n], Q, t); triS(sp, "G", F, P, Z, { ax:sumT([[1, "x"], [-P[0], ""]]), ay:sumT([[1, "y"], [-P[1], ""]]), c:CB, mark:false, pri:7 }); ptS(sp, "Q", F, Z, { h:"(~x~, ~y~)", c:COL.ink, r:u * .4, off:[Q[0] > P[0] ? 1 : -1, m.v > 0 === Q[0] > P[0] ? -1 : 1], pri:7 }); return sp; }
    if(id === "tidy"){ const t = rv(k, "tidy"); pP(); if(t > 0){ const xz = lerp(P[0], 0, t); if(t < 1) sp.push(dotS("mv", F.P([xz, yOf(L, xz)]), CS, u * .4, { z:4 })); else { startS(sp, F, L.c, {}); eqLabS(sp, "lab", F, L, eqT(L, {}), CA, {}); } } return sp; }
    return sp;
  }

  /* ---------------- tab 2: two points, and the missing number ---------------- */
  function sceneTwo(k){
    const R = S.R, id = idAt(k), sp = [], u = G.u, e = G.e, F = planeNow(k), v = S.votes[id]; planeS(sp, F);
    const nm = (key, n, p, off, o) => ptS(sp, key, F, p, Object.assign({ h:PN(n, p), c:CB, r:u * .42, off, pri:8 }, o || {}));
    if(id === "live"){ const { A, B } = needLive(), up = A[0] === B[0], L = up ? UP(A[0]) : thruL(rat(B[1] - A[1], B[0] - A[0]), A); lineS(sp, "line", F, L, CA, {}); if(!up && A[1] !== B[1]){ const [a, b] = A[0] < B[0] ? [A, B] : [B, A]; triS(sp, "T", F, a, b, { ax:vs(b[0] - a[0]), ay:vs(b[1] - a[1]), mark:false }); } if(!up && Math.abs(L.c.v) < 6.3 && A[0] && B[0]) startS(sp, F, L.c); const s = !up && L.m.v > 0; handS(sp, "hA", F, A, PN("A", A), CB, [-1, s ? -1 : 1]); handS(sp, "hB", F, B, PN("B", B), CB, [1, s ? 1 : -1]); return sp; }
    const { A, B, L, m } = R, up = m.v > 0, oA = [-1, up ? -1 : 1], oB = [1, up ? 1 : -1], T = o => triS(sp, "T", F, A, B, Object.assign({ mark:false, ax:vs(R.dx), ay:vs(R.dy) }, o || {}));
    nm("A", "A", A, oA); nm("B", "B", B, oB); if(id === "card" || id === "pred") return sp;
    if(id === "grad"){ T(v == null ? { ax:null, ay:null, dash:"5 5", fill:false, o:.55 * seg(e, .3, .9) } : { t:rv(k, "grad") }); return sp; }
    lineS(sp, "line", F, L, CA, { t:id === "one" ? seg(e, .15, .95) : 1, from:A[0] }); if(id === "one" || id === "both") T({ o:.6 }); const so = id === "one" ? seg(e, .85, 1) : 1; if(Math.abs(L.c.v) < F.y1 - .3 && A[0] && B[0]) startS(sp, F, L.c, { o:so });
    if(id === "both") sp.push({ t:"cir", k:"rg", x:F.P(B)[0], y:F.P(B)[1], r:u * .8, c:CB, sw:3, z:3, o:seg(e, .4, .9) });
    if(id === "chk"){ eqLabS(sp, "lab", F, L, eqT(L, {}), CA, {}); const { ay } = axAt(F), a = [F.X(B[0]), ay], b = F.P(B); sp.push(plS("cu", [a, lerp2(a, b, seg(e, .1, .6))], CG, { sw:Math.max(2.4, u * .15), dash:"5 5", z:2, soft:true, fi:[0, .01] })); }
    return sp;
  }
  function sceneBack(k){
    const q = S.q, R = S.R, id = idAt(k), sp = [], u = G.u, e = G.e, F = planeNow(k), { A, B, m, L, run, rise } = R, live = id === "live", v = S.votes[id]; planeS(sp, F);
    const oA = [run > 0 ? -1 : 1, m.v * run > 0 ? 1 : -1], X = F.X(q.x); if(id !== "card") sp.push(plS("vb", [[X, F.B - 4], [X, F.y + 4]], COL.unk, { sw:2.2, dash:"5 6", z:1, soft:true, o:id === "run" ? seg(e, .1, .5) : 1 }));
    if(live){ const k2 = needLive().k, P = [q.x, k2], M = rat(k2 - A[1], run), Z = thruL(M, A), ok = eqR(M, m); lineS(sp, "line", F, Z, ok ? CG : CA, {}); if(k2 !== A[1]){ const [a, b] = run > 0 ? [A, P] : [P, A]; triS(sp, "T", F, a, b, { ax:vs(Math.abs(run)), ay:vs(b[1] - a[1]), mark:false }); } ptS(sp, "A", F, A, { h:PN("A", A), c:CB, r:u * .42, off:oA, pri:8 }); handS(sp, "hK", F, P, PN("B", P), ok ? CG : CB, [run > 0 ? 1 : -1, -1]); return sp; }
    ptS(sp, "A", F, A, { h:PN("A", A), c:CB, r:u * .42, off:oA, pri:8 }); if(id === "card") return sp;
    const t = atS(k, "k") ? 1 : id === "grad" ? rv(k, "grad") : 0, C = [q.x, A[1]], a = F.P(A), c = F.P(C), b = F.P(B), sw = Math.max(2.6, u * .17);
    if(atS(k, "chk")) lineS(sp, "line", F, L, CA, { t:id === "chk" ? seg(e, .1, .9) : 1, from:A[0] });
    sp.push(plS("rx", [a, lerp2(a, c, id === "run" ? seg(e, .45, .9) : 1)], CO, { sw, z:2, soft:true, fi:[0, .01] })); if(e > .8 || id !== "run") sp.push(txS("rxt", (a[0] + c[0]) / 2, a[1] + (rise * 1 > 0 ? u * 1.05 : -u * .45), vs(run), { fs:u * .98, c:CO, pri:6, alts:[{ x:(a[0] + c[0]) / 2, y:a[1] + (rise > 0 ? -u * .45 : u * 1.05), pen:3 }, { x:(a[0] + c[0]) / 2, y:a[1] + (rise > 0 ? u * 2 : -u * 1.5), pen:4 }, { x:lerp(a[0], c[0], .8), y:a[1] + (rise > 0 ? u * 1.05 : -u * .45), pen:4 }, { x:lerp(a[0], c[0], .8), y:a[1] + (rise > 0 ? -u * .45 : u * 1.05), pen:5 }, { x:(a[0] + c[0]) / 2, y:a[1] + (rise > 0 ? -u * 1.6 : u * 2.1), pen:6 }] }));
    if(t > 0) sp.push(plS("ry", [c, lerp2(c, b, t)], CO, { sw, z:2, soft:true, fi:[0, .01] })); if(t >= 1) sp.push(txS("ryt", c[0] + (run > 0 ? 1 : -1) * u * 1.1, (b[1] + c[1]) / 2 + u * .34, vs(rise), { fs:u * .98, c:CO, pri:6, alts:[{ x:c[0] - (run > 0 ? 1 : -1) * u * 1.1, y:(b[1] + c[1]) / 2 + u * .34 }] }));
    if(t >= 1) ptS(sp, "B", F, B, { h:atS(k, "k") && (id !== "k" || v != null) ? PN("B", B) : `B(${vs(q.x)}, ~k~)`, c:CB, r:u * .42, off:[run > 0 ? 1 : -1, rise > 0 ? -1 : 1], pri:8 }); else sp.push(txS("Bq", X + u * 2.6, F.y + u * 1.5, `B(${vs(q.x)}, ~k~)`, { fs:u * 1.02, c:COL.unk, pri:7, o:id === "run" ? seg(e, .3, .7) : 1, alts:[{ x:X - u * 2.8, y:F.y + u * 1.5 }, { x:X + u * 2.6, y:F.B - u * 1 }, { x:X - u * 2.8, y:F.B - u * 1 }] }));
    return sp;
  }

  /* ---------------- tab 3 ---------------- */
  function axTitles(sp, F, x, y){ const u = G.u, { ax, ay, fs } = axAt(F), f = clamp(fs * 1.05, 11, 20); sp.push(txS("tx", F.R - u * .5, ay - u * .55, x, { fs:f, c:COL.line, cls:"ui", a:"end", fix:true, z:2 }), txS("ty", ax + u * .6, F.y + f * 1.05, y, { fs:f, c:COL.line, cls:"ui", a:"start", fix:true, z:2 })); }
  function sceneSpend(k){
    const q = S.q, R = S.R, { z, g, L, pr, xi, yi } = R, id = idAt(k), sp = [], u = G.u, e = G.e, F = planeNow(k), v = S.votes[id], big = Math.min(u * .42, F.sx * .32); planeS(sp, F, { uneq:R.uneq, names:false }); axTitles(sp, F, z.x.n, z.y.n);
    if(id === "card") return sp;
    if(id === "live"){
      const l = needLive(), Z = lineOf({ a:l.a, b:l.b, c:-l.T }), p = l.P, tot = l.a * p[0] + l.b * p[1], ok = tot === l.T, X = l.T / l.a, Y = l.T / l.b; const xa = Y > F.y1 ? (F.y1 - Y) / Z.m.v : 0, xb = Math.min(X, F.x1); if(xb > xa) sp.push(plS("line", [F.P([xa, yOf(Z, xa)]), F.P([xb, Math.max(0, yOf(Z, xb))])], CA, { sw:lw(), z:2 }));
      pairsOf(l.a, l.b, l.T).forEach((t, i) => { if(t[0] < F.x1 && t[1] < F.y1) sp.push(dotS("w" + i, F.P(t), CA, big * .8, { z:3 })); }); handS(sp, "hP", F, p, `${PT(p)}: ${z.v(tot)}`, ok ? CG : tot > l.T ? COL.red : CB, [1, -1]); return sp;
    }
    if(id === "find"){ const f = S.votes.find || { got:[] }; f.got.forEach((p, i) => sp.push(dotS("f" + p, F.P(p), CG, big, { z:3 }))); if(f.last && !f.got.some(p => eqP(p, f.last))){ const t = z.a * f.last[0] + z.b * f.last[1]; ptS(sp, "fl", F, f.last, { h:z.v(t), c:t > q.T ? COL.red : COL.unk, r:big, off:[1, -1] }); } else if(f.last) ptS(sp, "fk", F, f.last, { h:z.v(q.T) + " ✓", c:CG, r:big, off:[1, -1] }); return sp; }
    const nP = pr.length, eqOn = atS(k, "eq") ? rv(k, "eq") : 0;
    if(eqOn > 0){ const a = F.P([0, yi]), b = F.P([xi, 0]); sp.push(plS("line", [a, lerp2(a, b, eqOn)], CA, { sw:lw(), z:2, fi:[0, .01] })); }
    pr.forEach((p, i) => { const t = id === "all" ? seg(e, i / nP * .8, i / nP * .8 + .12) : 1; sp.push(dotS("w" + i, F.P(p), atS(k, "ends") && (p[0] === 0 || p[1] === 0) ? CS : CA, big, { z:3, o:t })); });
    if(id === "all" || id === "eq"){ const a = pr[0], b = pr[1]; triS(sp, "T", F, a, b, { ax:`+${vs(R.dx)}`, ay:`${MINUS}${vs(-R.dy)}`, mark:false, t:id === "all" ? seg(e, .8, 1) : 1, o:id === "eq" && eqOn > 0 ? .5 : 1 }); if(id === "all") pr.slice(1, 4).forEach((p, i) => ptS(sp, "wl" + i, F, p, { h:PT(p), c:CA, r:big, off:[1, -1], o:seg(e, .85, 1), pri:5 })); }
    if(id === "ends"){ const t = rv(k, "ends"), w = t < .5 ? "y" : "x"; covS(sp, F, g, false, w, v == null ? "~x~ = ?" : t < .5 ? `~x~ = ${vs(xi)}` : t >= 1 ? `~x~ = ${vs(xi)}, ~y~ = ${vs(yi)}` : `~y~ = ${vs(yi)}`); if(v == null) askS(sp, "aX", F.P([xi, 0]), seg(e, .4, .9)); else { ptS(sp, "I1", F, [xi, 0], { h:PT([xi, 0]), c:CS, r:big * 1.15, off:[.4, -1], pri:8 }); if(t > .55) ptS(sp, "I2", F, [0, yi], { h:PT([0, yi]), c:CS, r:big * 1.15, off:[1, -.2], pri:8 }); } return sp; }
    if(id === "swap"){ const t = rv(k, "swap"), p = pr.find(p => p[0] + 1 <= xi && p[0] > 0) || pr[0], Z = [p[0] + 1, yOf(L, p[0] + 1)]; if(v == null){ const a = F.P(p), b = F.P([p[0] + 1, p[1]]); sp.push(plS("sw1", [a, lerp2(a, b, seg(e, .3, .8))], CO, { sw:Math.max(2.6, u * .17), z:3, soft:true, fi:[0, .01] }), txS("swq", b[0] + u * .8, b[1] + u * 1.4, "?", { fs:u * 1.4, c:COL.unk, pri:7, o:seg(e, .6, 1) }), txS("sw1t", (a[0] + b[0]) / 2, a[1] - u * .5, "+1", { fs:u * .95, c:CO, pri:7, o:seg(e, .6, 1) })); } else { triS(sp, "T", F, p, Z, { ax:"+1", ay:MINUS + fracT(absR(L.m)), t, mark:false, pri:8 }); if(t >= 1) sp.push(dotS("sz", F.P(Z), CO, big * .8, { z:4 })); } ptS(sp, "sp", F, p, { h:PT(p), c:CA, r:big, off:[-1, .8], pri:6 }); return sp; }
    if(atS(k, "gen")){ const wide = { at:[.55, .45, .65, .35, .75, .25] }; if(id === "what" && v != null) sp.push(plS("line2", [F.P([0, yi]), F.P([xi, 0])], AMB, { sw:lw() * .55, z:3 })); [[xi, 0], [0, yi]].forEach((p, i) => ptS(sp, "I" + (i + 1), F, p, { h:id === "gen" && i && v == null ? null : PT(p), c:CS, r:big * 1.15, off:i ? [1, -.2] : [.4, -1], pri:7 })); eqLabS(sp, "lab", F, L, id === "gen" ? genT(g) : id === "yis" ? (v == null ? genT(g) : eqT(L)) : genT(g, { eq:true }), CA, wide); if(id === "what" && v != null) eqLabS(sp, "lab2", F, L, genT(scaleG(g, 2), { eq:true }), "#b45309", { at:[.3, .22, .4, .15], pri:5 }); }
    return sp;
  }
  function sceneGen(k){
    const q = S.q, R = S.R, { g, L } = R, id = idAt(k), sp = [], u = G.u, e = G.e, F = planeNow(k), v = S.votes[id], xi = xIntOf(L), yi = L.c, to = q.kind === "to"; planeS(sp, F);
    if(id === "live"){
      const l = needLive(), gg = { a:l.a, b:l.b, c:l.c }; if(!l.a && !l.b) return sp; const Z = lineOf(gg); lineS(sp, "line", F, Z, CA, {}); if(!Z.k && Math.abs(Z.c.v) < 6.6) ptS(sp, "Y", F, [0, Z.c.v], { h:Z.c.n ? fracT(Z.c) : null, c:CS, r:u * .4, off:[-1, -.4], pri:7 }); const x = xIntOf(Z); if(x && Math.abs(x.v) < 7.8 && (x.n || Z.k)) ptS(sp, "X", F, [x.v, 0], { h:fracT(x), c:CS, r:u * .4, off:[.5, 1], pri:7 }); eqLabS(sp, "lab", F, Z, genT(gg), CA, {}); return sp;
    }
    const X = [xi.v, 0], Y = [0, yi.v], ptX = o => ptS(sp, "X", F, X, Object.assign({ h:fracT(xi), c:CS, r:u * .42, off:[Math.sign(xi.v) || .5, L.m.v > 0 === xi.v > 0 ? 1 : -.8], pri:8 }, o || {})), ptY = o => ptS(sp, "Y", F, Y, Object.assign({ h:fracT(yi), c:CS, r:u * .42, off:[-1, -.4], pri:8 }, o || {}));
    if(id === "card") return sp;
    if(to){
      if(id !== "same"){ lineS(sp, "line", F, L, CA, { t:S.step === 1 && k === 1 ? e : 1, from:0 }); if(!(k === 1 && e < 1)) eqLabS(sp, "lab", F, L, eqT(L), CA, {}); return sp; }
      startS(sp, F, L.c, { key:"Y" }); stepTri(sp, "T", F, L, 0, { t:seg(e, 0, .35), s:inWin([L.m.d, L.c.v + L.m.n]) ? 1 : -1 }); lineS(sp, "line", F, L, CA, {}); lineS(sp, "line2", F, L, AMB, { t:seg(e, .4, .95), from:0, sw:lw() * .5, z:3 }); ptX({ o:seg(e, .85, 1) }); eqLabS(sp, "lab", F, L, genT(g), "#b45309", {}); return sp;
    }
    if(id === "xi"){ const t = rv(k, "xi"); covS(sp, F, g, true, "y", v == null ? "~x~ = ?" : `~x~ = ${fracT(xi)}`); if(v != null) ptX({ o:seg(t, .3, .8) }); return sp; }
    if(id === "yi"){ const t = rv(k, "yi"); ptX(); covS(sp, F, g, true, "x", v == null ? "~y~ = ?" : `~y~ = ${fracT(yi)}`); if(v != null) ptY({ o:seg(t, .3, .8) }); return sp; }
    const [a, b] = xi.v < 0 ? [X, Y] : [Y, X]; ptX(); ptY(); lineS(sp, "line", F, L, CA, { t:id === "line" ? seg(e, .05, .6) : 1, from:0 });
    if(id === "line") triS(sp, "T", F, a, b, { ax:fracT(absR(xi)), ay:(L.m.v < 0 ? MINUS : "") + fracT(absR(yi)), t:seg(e, .55, 1), mark:false });
    if(id === "yis" || id === "line") eqLabS(sp, "lab", F, L, id === "yis" && v != null ? eqT(L) : genT(g), CA, {});
    if(id === "what"){ eqLabS(sp, "lab", F, L, genT(g), COL.muted, { pri:4 }); if(v != null){ const z = lineOf({ a:g.a, b:0, c:g.c }); lineS(sp, "up", F, z, AMB, {}); eqLabS(sp, "labu", F, z, eqT(z), "#b45309", { at:[.88, .12, .78, .22], pri:8 }); } }
    return sp;
  }

  /* ---------------- tab 4 ---------------- */
  const SHOW = { gi:3.3, pg:1.75, gen:.6 }, COAT = { gi:"#7dd3c8", pg:"#7c3aed", gen:"#fcd34d" };   /* three coats of one line: a wide one, a narrower one on top, and a thin one on top of that */
  function coatS(sp, F, f, L, t, from){ lineS(sp, "c" + f, F, L, COAT[f], { t, from, sw:lw() * SHOW[f], z:f === "gi" ? 1 : f === "pg" ? 2 : 3 }); }
  function sceneCoats(k){
    const q = S.q, R = S.R, id = idAt(k), sp = [], u = G.u, e = G.e, F = planeNow(k), v = S.votes[id], Z = {}; R.F.forEach(z => { Z[z.f] = z; }); planeS(sp, F); if(id === "card" || id === "pred") return sp;
    if(id === "live"){ const L = liveAB(); FORMS.forEach(f => coatS(sp, F, f, L, 1, 0)); const { A, B } = needLive(); handS(sp, "hA", F, A, PT(A), CB, [-1, !L.k && L.m.v > 0 ? -1 : 1]); handS(sp, "hB", F, B, PT(B), CB, [1, !L.k && L.m.v > 0 ? 1 : -1]); return sp; }
    const on = f => atS(k, f), T = f => isS(k, f) ? e : 1, L = q.L, Pp = Z.pg.P, dim = f => !["gi", "pg", "gen"].includes(id) || id === f;
    if(on("gi")){ coatS(sp, F, "gi", Z.gi.L, seg(T("gi"), .5, 1), 0); if(id === "gi"){ startS(sp, F, L.c, {}); stepTri(sp, "T", F, L, 0, { t:seg(e, .05, .5), s:inWin([L.m.d, L.c.v + L.m.n]) ? 1 : -1 }); } }
    if(on("pg")){ coatS(sp, F, "pg", Z.pg.L, seg(T("pg"), .5, 1), Pp[0]); if(id === "pg"){ ptS(sp, "P", F, Pp, { h:PT(Pp), c:CB, r:u * .42, off:[1, -1], pri:8 }); stepTri(sp, "T2", F, Z.pg.L, Pp[0], { t:seg(e, .05, .5), s:inWin([Pp[0] + L.m.d, Pp[1] + L.m.n]) ? 1 : -1 }); } }
    if(on("gen")){ const l = Z.gen.L, xi = xIntOf(l); coatS(sp, F, "gen", l, seg(T("gen"), .5, 1), 0); if(id === "gen"){ ptS(sp, "gx", F, [xi.v, 0], { h:fracT(xi), c:"#b45309", r:u * .4, off:[.4, 1], pri:8, o:seg(e, .05, .25) }); ptS(sp, "gy", F, [0, l.c.v], { h:fracT(l.c), c:"#b45309", r:u * .4, off:[-1, -.4], pri:8, o:seg(e, .25, .45) }); } }
    if(id === "w1" && v != null) startS(sp, F, L.c, {}); if(id === "w2" && v != null){ ptS(sp, "P", F, q.P, { h:PT(q.P), c:CB, r:u * .42, off:[1, -1], pri:8 }); stepTri(sp, "T2", F, L, q.P[0], { s:inWin([q.P[0] + L.m.d, q.P[1] + L.m.n]) ? 1 : -1 }); }
    if(id === "w3" && v != null){ const xi = xIntOf(L); ptS(sp, "gx", F, [xi.v, 0], { h:fracT(xi), c:"#b45309", r:u * .42, off:[.4, 1], pri:8 }); ptS(sp, "gy", F, [0, L.c.v], { h:fracT(L.c), c:"#b45309", r:u * .42, off:[-1, -.4], pri:8 }); }
    if(id === "why" && R.n === 2){ const z = Z[q.odd]; eqLabS(sp, "lo", F, z.L, eqT(z.L), FC[q.odd] === AMB ? "#b45309" : FC[q.odd], { pri:7 }); eqLabS(sp, "la", F, L, eqT(L), CA, { pri:6 }); }
    return sp;
  }
  function sceneDraw(k){
    const q = S.q, R = S.R, { L, E, far } = R, id = idAt(k), sp = [], u = G.u, e = G.e, F = planeNow(k), a = S.votes.p1, b = S.votes.p2, on = p => Math.abs(yOf(L, p[0]) - p[1]) < 1e-9; planeS(sp, F); if(id === "card") return sp;
    if(id === "live"){ const l = needLive(), Z = liveAB(), ok = sameL(Z, l.goal.L); lineS(sp, "line", F, Z, ok ? CG : CA, { sw:lw() * (ok ? 1.3 : 1) }); handS(sp, "hA", F, l.A, PT(l.A), ok ? CG : CB, [-1, !Z.k && Z.m.v > 0 ? -1 : 1]); handS(sp, "hB", F, l.B, PT(l.B), ok ? CG : CB, [1, !Z.k && Z.m.v > 0 ? 1 : -1]); return sp; }
    if(id === "p1"){ spotS(sp, F, "g1", a); return sp; } if(id === "p2"){ spotS(sp, F, "g1", a, a && on(a)); spotS(sp, F, "g2", b); return sp; }
    const pE = (i, o) => ptS(sp, "E" + i, F, E[i], Object.assign({ h:PT(E[i]), c:CS, r:u * .42, off:i ? [1, L.m.v > 0 ? 1 : -1] : [-1, L.m.v > 0 ? -1 : 1], pri:8 }, o || {}));
    pE(0, { o:id === "line" ? seg(e, .02, .2) : .75 }); pE(1, { o:id === "line" ? seg(e, .25, .45) : .75 }); lineS(sp, "line", F, L, CA, { t:id === "line" ? seg(e, .48, 1) : 1, from:E[0][0] });
    if(id === "line"){ if(q.f !== "gen") triS(sp, "T", F, ...(E[0][0] < E[1][0] ? [E[0], E[1]] : [E[1], E[0]]), { ax:vs(L.m.d), ay:vs(L.m.n), t:seg(e, .2, .5), mark:false }); if(a) spotS(sp, F, "g1", a, on(a)); if(b && !(a && eqP(a, b))) spotS(sp, F, "g2", b, on(b)); }
    if(id === "chk") chkS(sp, F, L, far, e); if(id === "chk") eqLabS(sp, "lab", F, L, fT(q), CA, {});
    return sp;
  }

  /* ---------------- tab 5 ---------------- */
  /* before anything is drawn, the board is the page the reasons are written on */
  function sheetS(sp, k){
    const q = S.q, R = S.R, u = G.u, e = G.e, id = idAt(k), B = G.card ? { x:8, y:8, w:G.W - 16, h:G.H - 16 } : boxAt(k), side = B.w > B.h * 1.05, gp = u * 1.1, n = 2, pw = side ? (B.w - gp) / 2 : B.w, tH = Math.min(B.h * .26, u * 5.6), ph = Math.min(side ? B.h - tH - gp : (B.h - tH - 2 * gp) / 2, u * 11), y0 = B.y + (B.h - (side ? ph : 2 * ph + gp) - gp - tH) / 2;
    G.rc = null; const Z = [q.A, q.B], M = ["m1", "m2"], col = [CA, CB], bg = ["#f0fdfa", "#f5f3ff"], bc = ["#99f6e4", "#ddd6fe"];
    Z.forEach((z, i) => {
      const x = B.x + (side ? i * (pw + gp) : 0), y = y0 + (side ? 0 : i * (ph + gp)), L = z.L, known = atS(k, M[i]) && (!isS(k, M[i]) || S.votes[M[i]] != null), now = isS(k, M[i]), h = fT(z), fs = Math.min(u * 2, ph * .24, (pw - u * 1.6) / txW(h, 1)), up = !!L.k, mt = up ? "no gradient" : fracT(L.m), cx = x + pw / 2;
      sp.push(rawS("sh" + i, `<rect x="${f1(x)}" y="${f1(y)}" width="${f1(pw)}" height="${f1(ph)}" rx="${f1(u * 1.1)}" fill="${bg[i]}" stroke="${now ? COL.unk : bc[i]}" stroke-width="${now ? 3 : 2}"/>`, { z:0 }));
      sp.push(txS("shn" + i, cx, y + ph * .2, `Line ${i + 1}`, { fs:Math.min(u * .95, ph * .12), cls:"ui", c:col[i], own:true, fix:true, z:2 }), txS("she" + i, cx, y + ph * .5, h, { fs, c:COL.ink, own:true, fix:true, z:2 }));
      if(atS(k, "m1") || id === "test") sp.push(txS("shm" + i, cx, y + ph * .84, known ? (up ? mt : `gradient ${mt}`) : "gradient ?", { fs:Math.min(u * 1.35, ph * .18), c:known ? CO : COL.unk, cls:"mt", own:true, fix:true, z:2, o:known || now ? 1 : .45 }));
    });
    const yb = y0 + (side ? ph : 2 * ph + gp) + gp; if(G.card) return;
    if(!atS(k, "test")){ sp.push(rawS("sht0", `<rect x="${f1(B.x)}" y="${f1(yb)}" width="${f1(B.w)}" height="${f1(tH)}" rx="${f1(u * 1.1)}" fill="#fff" stroke="#cbd5e1" stroke-width="2" stroke-dasharray="7 7"/>`, { z:0 }), txS("shq", B.x + B.w / 2, yb + tH / 2 + u * .35, "parallel, perpendicular or neither?", { fs:Math.min(u * 1.05, (B.w - u * 2) / txW("parallel, perpendicular or neither?", 1, "ui")), cls:"ui", c:COL.muted, own:true, fix:true, z:2 })); return; }
    const v = S.votes.test, tx = R.lu ? "one level, one upright" : R.ok === "par" || R.ok === "same" ? `${fracT(R.A.m)} = ${fracT(R.B.m)}` : `${fracT(R.A.m)} × ${R.B.m.n < 0 ? `(${fracT(R.B.m)})` : fracT(R.B.m)} = ${v == null ? "?" : fracT(R.p)}`, end = { par:"parallel", perp:"perpendicular", no:"neither", same:"the same line" }[R.ok], o = seg(e, .2, .8);
    sp.push(rawS("sht", `<rect x="${f1(B.x)}" y="${f1(yb)}" width="${f1(B.w)}" height="${f1(tH)}" rx="${f1(u * 1.1)}" fill="${v == null ? "#fff" : "#f0fdf4"}" stroke="${v == null ? COL.unk : "#86efac"}" stroke-width="2.4"/>`, { z:0, o }), txS("sh1", B.x + B.w / 2, yb + tH * (v == null ? .6 : .42), tx, { fs:Math.min(u * 1.7, tH * .32, (B.w - u * 2) / txW(tx, 1)), c:CO, own:true, fix:true, z:2, o }));
    if(v != null) sp.push(txS("sh2", B.x + B.w / 2, yb + tH * .82, cap(end), { fs:Math.min(u * 1.5, tH * .28), cls:"ui", c:CG, own:true, fix:true, z:2 }));
  }
  function levUp(sp, F, X){ const z = G.u * .85, p = F.P(X); sp.push(plS("ra", [[p[0] + z, p[1]], [p[0] + z, p[1] - z], [p[0], p[1] - z]], CG, { sw:Math.max(2.4, G.u * .15), z:3, soft:true, o:seg(G.e, .8, 1) })); }
  function sceneSay(k){
    const q = S.q, R = S.R, id = idAt(k), sp = [], u = G.u, e = G.e; if(id !== "see" && id !== "live"){ sheetS(sp, k); return sp; }
    const F = planeNow(k); planeS(sp, F); const A = R.A;
    if(id === "live"){ const Z = liveAB(), rl = relOf(A, Z), X = crossOf(A, Z), l = needLive(); lineS(sp, "A", F, A, CA, { sw:rl === "same" ? lw() * 1.9 : lw() }); lineS(sp, "B", F, Z, CB, {}); if(rl !== "same") eqLabS(sp, "la", F, A, fT(q.A), CA, { pri:5 }); if(X && rl === "perp" && inWin(X)){ if(A.k || Z.k) levUp(sp, F, X); else cornerS(sp, F, X, A.m.v); } [["hA", l.A], ["hB", l.B]].forEach(([h, p], i) => handS(sp, h, F, p, PT(p), CB, [i ? 1 : -1, !Z.k && Z.m.v > 0 === !!i ? 1 : -1])); return sp; }
    const same = R.ok === "same"; lineS(sp, "A", F, A, CA, { t:seg(e, .05, .5), from:0, sw:same ? lw() * 2 : lw() }); lineS(sp, "B", F, R.B, CB, { t:seg(e, .45, .9), from:0, sw:same ? lw() * .8 : lw(), z:3 }); eqLabS(sp, "la", F, A, fT(q.A), CA, { at:[.93, .84, .74, .1, .2, .62], pri:6 }); eqLabS(sp, "lb", F, R.B, fT(q.B), CB, { at:[.1, .2, .3, .9, .8, .7], side:-1, pri:6 });
    if(R.ok === "perp" && R.X){ if(R.lu) levUp(sp, F, R.X); else cornerS(sp, F, R.X, A.m.v, { o:seg(e, .85, 1) }); }
    return sp;
  }
  function sceneFind(k){
    const q = S.q, R = S.R, id = idAt(k), sp = [], u = G.u, e = G.e, F = planeNow(k), { A, w } = R, live = id === "live", P = live ? needLive().P : R.P, B = live ? thruL(w, P) : R.B; planeS(sp, F); lineS(sp, "A", F, A, CA, {}); eqLabS(sp, "la", F, A, fT(q.A), CA, { pri:5 });
    const nP = PN("P", P), pP = () => ptS(sp, "P", F, P, { h:nP, c:CB, r:u * .42, off:[P[0] > 0 ? 1 : -1, -1], pri:8 }), sq = o => { if(q.rel === "perp"){ const X = crossOf(A, B); if(X && inWin(X)) cornerS(sp, F, X, A.m.v, o); } };
    if(live){ lineS(sp, "B", F, B, CB, {}); if(Math.abs(B.c.v) < 6.3 && P[0]) startS(sp, F, B.c); sq(); handS(sp, "hP", F, P, nP, CB, [P[0] > 0 ? 1 : -1, -1]); return sp; }
    pP(); if(id === "m2" && S.votes.m2 != null || id === "pg") stepTri(sp, "T", F, B, P[0], { s:inWin([P[0] + w.d, P[1] + w.n]) ? 1 : -1, c:CB, mark:false });
    if(id === "see"){ lineS(sp, "B", F, B, CB, { t:seg(e, .05, .8), from:P[0] }); eqLabS(sp, "lb", F, B, eqT(B), CB, { at:[.1, .2, .3, .9, .8, .7], side:-1, pri:6 }); sq({ o:seg(e, .85, 1) }); }
    return sp;
  }
  function sceneK(k){
    const q = S.q, R = S.R, id = idAt(k), sp = [], u = G.u, e = G.e, F = planeNow(k), { A, w } = R, live = id === "live"; planeS(sp, F); lineS(sp, "A", F, A, CA, {}); eqLabS(sp, "la", F, A, fT(q.A), CA, { pri:5 }); if(id === "card") return sp;
    const kk = live ? needLive().k : q.k, B = lineOf(gK(q, kk)), Y = [0, R.y0], rl = relOf(A, B), ok = rl === q.rel;
    if(live || id === "see"){ lineS(sp, "B", F, B, live && ok ? CG : CB, { t:live ? 1 : seg(e, .05, .8), from:0 }); eqLabS(sp, "lb", F, B, genT(gK(q, kk)), live && ok ? CG : CB, { at:[.1, .2, .3, .9, .8, .7], side:-1, pri:6 }); if(live) ptS(sp, "Y", F, Y, { h:vs(R.y0), c:CS, r:u * .42, off:[-1, -.4], pri:7 }); const X = crossOf(A, B); if(rl === "perp" && X && inWin(X)){ if(B.m && !B.m.n) return sp; cornerS(sp, F, X, A.m.v, { o:live ? 1 : seg(e, .85, 1) }); } }
    return sp;
  }

  /* ---------------- the scene of a step, and the question card ---------------- */
  function sceneRaw(k){
    const K = S.q.kind; G.hits = []; COVER = null;
    const sp = isStory(S.q) ? sceneStory(k) : ({ pt:scenePt, read:scenePt, two:sceneTwo, back:sceneBack, spend:sceneSpend, gen:sceneGen, to:sceneGen, coats:sceneCoats, draw:sceneDraw, say:sceneSay, find:sceneFind, k:sceneK })[K](k);
    /* the cover goes over the words, so it is drawn last */
    if(COVER && COVER.cv) sp.push(rawS("cvc", COVER.cv, { z:4, o:COVER.o }));
    return sp;
  }

  /* =====================================================================
     WHAT CAN BE DRAGGED, AND THE CARDS BESIDE IT
     ===================================================================== */
  const T_SST = ["Start and Step", TL("stage-5/algebra/start-and-step"), "the start and the step"], T_OTT = ["One Triangle, Three Questions", TL("stage-5/algebra/one-triangle-three-questions"), "gradient from two points"], T_KIT = ["Keep It True", TL("stage-5/algebra/keep-it-true"), "the same move on both sides"], T_TLP = ["Two Lines, One Point", TL("stage-5/algebra/two-lines-one-point"), "where two lines meet"];
  /* the gradients to choose from */
  const GLIST = [[-4, 1], [-3, 1], [-2, 1], [-3, 2], [-1, 1], [-2, 3], [-1, 2], [-1, 3], [0, 1], [1, 3], [1, 2], [2, 3], [1, 1], [3, 2], [2, 1], [3, 1], [4, 1]].map(p => rat(...p));
  /* two grid points of a line, well apart, for its handles */
  function twoOn(L){ if(L.k) return [[L.k.v, -2], [L.k.v, 3]]; const g = gridOf(L, 6, 5); if(g.length > 1){ const i = Math.max(0, Math.floor(g.length / 2) - 2), a = g[Math.min(i, g.length - 2)], b = g[Math.min(g.length - 1, i + 3)]; return eqP(a, b) ? [g[0], g[g.length - 1]] : [a, b]; } return [[0, Math.round(clamp(L.c.v, -5, 5))], [3, Math.round(clamp(L.c.v + 3 * L.m.v, -5, 5))]]; }
  /* the three forms: from the point in the question, so that the point-gradient form isn't written from the start */
  function coatsAB(L, P){ const T = twoOn(L), g = gridOf(L, 6, 5).filter(p => p[0] && !eqP(p, P)), B = g.sort((a, b) => Math.abs(dist(a, P) - 4) - Math.abs(dist(b, P) - 4))[0] || T.find(p => !eqP(p, P)); return { A:P.slice(), B:B.slice() }; }
  function needLive(){
    if(S.live) return S.live; const q = S.q, R = S.R, K = q.kind, two = L => { const [A, B] = twoOn(L); return { A:A.slice(), B:B.slice() }; };
    return S.live = K === "photo" ? { x:R.x, hide:false } : K === "photo2" ? { A:R.P.slice(), B:R.Q.slice() } : K === "pt" || K === "read" ? { L:R.L, P:R.P.slice(), take:false }
      : K === "two" ? { A:R.A.slice(), B:R.B.slice() } : K === "back" ? { k:R.k } : K === "spend" ? { a:R.z.a, b:R.z.b, T:q.T, P:[Math.max(1, Math.round(R.xi * .3)), Math.max(1, Math.round(R.yi * .4))] }
      : K === "gen" || K === "to" ? { a:R.g.a, b:R.g.b, c:R.g.c, was:"" } : K === "coats" ? Object.assign(coatsAB(R.L || q.L, q.P), { hide:{} }) : K === "draw" ? { A:[-1, -1], B:[2, 2], goal:q, done:0 }
      : K === "say" ? two(R.B) : K === "find" ? { P:R.P.slice() } : { k:q.k };
  }
  const liveAB = () => { const { A, B } = needLive(); return A[0] === B[0] ? UP(A[0]) : thruL(rat(B[1] - A[1], B[0] - A[0]), A); };
  const gs = v => String(v), rg = r => r.d === 1 ? gs(r.n) : `(${r.n}/${r.d})`, gG = g => `${g.a ? `${g.a === 1 ? "" : g.a === -1 ? "-" : g.a}x` : ""}${g.b ? `${g.b < 0 ? " - " : g.a ? " + " : ""}${Math.abs(g.b) === 1 ? "" : Math.abs(g.b)}y` : ""}`, genG = g => `${gG(g)}${g.c ? ` ${g.c < 0 ? "-" : "+"} ${Math.abs(g.c)}` : ""} = 0`, giG = L => L.k ? `x = ${rg(L.k)}` : L.m.n === 0 ? `y = ${rg(L.c)}` : `y = ${L.m.v === 1 ? "" : L.m.v === -1 ? "-" : (L.m.n < 0 ? "-" : "") + rg(absR(L.m))}x${L.c.n ? ` ${L.c.n < 0 ? "-" : "+"} ${rg(absR(L.c))}` : ""}`, pgG = (m, p) => `y ${p[1] < 0 ? "+" : "-"} ${Math.abs(p[1])} = ${m.v === 1 ? "" : m.v === -1 ? "-" : (m.n < 0 ? "-" : "") + rg(absR(m))}(x ${p[0] < 0 ? "+" : "-"} ${Math.abs(p[0])})`, frG = z => z.f === "gi" || z.L.k ? giG(z.L) : z.f === "pg" ? pgG(z.L.m, z.P) : genG(genOf(z.L));
  function toGrapher(){
    if(!window.MMTBeside) return; const q = S.q, R = S.R, l = needLive(), K = q.kind, E = (t, c) => ["e", t, c || 0, 0, {}], P = (n, p, c) => ["e", `${n}(${p[0]}, ${p[1]})`, c || 2, 0]; let rows = [], w = { a:10, b:10 };
    if(K === "photo"){ const X = Math.round(l.x); rows = [E(pgG(R.L.m, [X, yOf(R.L, X)])), E(giG(R.L), 1)]; w = { x:R.X * .45, y:R.hi * .45, a:R.X * .68, b:R.hi * .68, q:0 }; }
    else if(K === "photo2"){ const L = liveAB(); rows = [E(giG(L)), P("A", l.A), P("B", l.B)]; w = { x:R.X * .45, y:R.hi * .45, a:R.X * .68, b:R.hi * .68, q:0 }; }
    else if(K === "pt" || K === "read") rows = [E(pgG(l.L.m, l.P)), P("P", l.P)];
    else if(K === "two") { const L = liveAB(); rows = [E(giG(L)), P("A", l.A), P("B", l.B)]; }
    else if(K === "back") rows = [E(giG(thruL(rat(l.k - R.A[1], R.run), R.A))), P("A", R.A), P("B", [q.x, l.k])];
    else if(K === "spend"){ rows = [E(`${l.a === 1 ? "" : l.a}x + ${l.b === 1 ? "" : l.b}y = ${l.T}`)]; const m = Math.max(l.T / l.a, l.T / l.b); w = { x:m * .45, y:m * .45, a:m * .68, b:m * .68, q:0 }; }
    else if(K === "gen" || K === "to") rows = [E(genG(l))];
    else if(K === "coats"){ const L = liveAB(); rows = [E(giG(L))].concat(L.k ? [] : [E(pgG(L.m, l.A), 1)], [E(genG(genOf(L)), 2)]); }
    else if(K === "draw") rows = [E(frG(l.goal))];
    else if(K === "say") rows = [E(frG(q.A)), E(giG(liveAB()), 1)];
    else if(K === "find") rows = [E(frG(q.A)), E(giG(thruL(R.w, l.P)), 1), P("P", l.P)];
    else rows = [E(frG(q.A)), E(genG(gK(q, l.k)), 1)];
    window.MMTBeside.open("grapher", rows, w);
  }

  /* ---------------- the cards ---------------- */
  /* the total as a bar: x of one kind and y of the other, end to end, against the total */
  const KX = ["#fed7aa", "#c2410c"], KY = ["#bae6fd", "#0369a1"];
  function barH(a, b, T, x, y, v){
    const t = a * x + b * y, W = 300, k = (W - 8) / Math.max(T * 1.12, t), X = n => 4 + n * k; let h = "", at = 0;
    const blk = (w, c) => { h += `<rect x="${X(at).toFixed(1)}" y="16" width="${(w * k).toFixed(1)}" height="24" rx="2.5" fill="${c[0]}" stroke="${c[1]}" stroke-width="1.3"/>${w * k > 11 ? `<text x="${(X(at) + w * k / 2).toFixed(1)}" y="32.5" font-size="11.5" text-anchor="middle" fill="${c[1]}">${w}</text>` : ""}`; at += w; };
    h += `<rect x="4" y="16" width="${(T * k).toFixed(1)}" height="24" rx="2.5" fill="#f1f5f9" stroke="#cbd5e1" stroke-width="1.2"/>`; for(let i = 0; i < x; i++) blk(a, KX); for(let i = 0; i < y; i++) blk(b, KY);
    return `<svg class="barT" viewBox="0 0 ${W} 46" role="img" aria-label="${v(t)} of ${v(T)}">${h}<path d="M${X(T).toFixed(1)} 13v31" stroke="${t === T ? "#15803d" : "#0f172a"}" stroke-width="2.4"/><text x="${Math.min(X(T), W - 22).toFixed(1)}" y="10.500" font-size="11.500" text-anchor="middle" fill="${t === T ? "#15803d" : "#0f172a"}">${v(T)}</text></svg>`;
  }
  /* on the question card: the total to fill, and one of each kind to the same scale */
  function barCard(z, T){
    const W = 520, k = (W - 20) / T, one = (x, w, c, n, val) => `<rect x="${x}" y="70" width="${(w * k).toFixed(1)}" height="34" rx="4" fill="${c[0]}" stroke="${c[1]}" stroke-width="1.8"/><text x="${(x + w * k + 10).toFixed(1)}" y="92.5" font-size="17" fill="${c[1]}">${n}: ${val}</text>`; let tk = ""; for(let i = 1; i < T; i++) tk += `M${(10 + i * k).toFixed(1)} 26v${i % 5 ? 6 : 12}`;
    return `<svg class="qBar" viewBox="0 0 ${W} 112" role="img" aria-label="A bar for ${z.v(T)}, and one of each kind to the same scale"><rect x="10" y="26" width="${W - 20}" height="34" rx="4" fill="#f8fafc" stroke="#334155" stroke-width="2"/><path d="${tk}" stroke="#94a3b8" stroke-width="1.2"/><text x="${W / 2}" y="17" font-size="17" text-anchor="middle" fill="#0f172a">${z.v(T)}</text>${one(10, z.a, KX, z.x.one, z.v(z.a))}${one(W / 2 + 16, z.b, KY, z.y.one, z.v(z.b))}</svg>`;
  }
  const Q3 = `<div class="vHead">What is the equation from here?</div>`;
  function findCard(){
    const f = S.votes.find || { got:[] }, { z, pr } = S.R, T = S.q.T, l = f.last, t = l ? z.a * l[0] + z.b * l[1] : 0, n = f.got.length;
    return `<div class="vHead">${z.t}: ${z.v(T)}</div><div class="bigN">${n} <small>${n === 1 ? "way" : "ways"} found</small></div>${l ? barH(z.a, z.b, T, l[0], l[1], z.v) + vsay(`${Hs(l[0], z.x.one, z.x.n)} and ${Hs(l[1], z.y.one, z.y.n)}:<br>${vs(z.a)} × ${vs(l[0])} + ${vs(z.b)} × ${vs(l[1])} = ${vs(t)} ${t === T ? "✓" : ""}${t === T ? "" : `<br>${z.v(Math.abs(T - t))} ${t < T ? "to go" : "too much"}`}`, t === T ? "good" : "bad") : vsay("Click a point on the grid.", "ask")}${n >= 2 && n < pr.length ? vsay("What do you notice?", "ask") : ""}`;
  }
  function slideCard(){
    const l = needLive(), R = S.R, X = Math.round(l.x), Y = yOf(R.L, X), s = R.s;
    return `<div class="tryL" style="margin-top:0">The photo at ${XU(s, X)}</div>${l.hide ? Q3 : `<div class="bigN sm">${pgH(R.L.m, [X, Y], { col:true })}</div>`}${l.hide ? "" : vsay(X === 0 ? `From the start there is nothing to take away from ${x_}. Move the ${vs(Y)} across, and it is ${eqH(R.L)}.` : `Tidied up: ${eqH(R.L, { col:true })}`, "good")}${vsay(`The change in ${y_} is always ${O(vs(R.m))} times the change in ${x_}.`)}<div class="ovBtns">${chip("go", 1, "Slide it along", " go")}${chip("hide", 1, l.hide ? "Show the equation" : "Hide the equation")}${gBtn}</div>${met(T_SST)}`;
  }
  function ptCard(){
    const l = needLive(), L = l.L, i = GLIST.findIndex(r => eqR(r, L.m)), same = sameL(L, S.R.L), lo = i < 0 ? GLIST.filter(r => r.v < L.m.v).length === 0 : i <= 0, hi = i < 0 ? GLIST.filter(r => r.v > L.m.v).length === 0 : i >= GLIST.length - 1;
    return `<div class="bigN sm">${pgH(L.m, l.P, { col:true })}</div><div class="lines"><div>${eqH(L, { col:true })}</div></div>${stepr("grad", "gradient", ratH(L.m), lo, hi)}<div class="ovBtns" role="group" aria-label="What the point does">${chip("take", 0, "Slide along the line", l.take ? "" : " on")}${chip("take", 1, "Take the line with it", l.take ? " on" : "")}</div>${vsay(l.take ? `Another point, so another line. The gradient is still ${ratH(L.m)}.` : same ? "The same line. Only the point we wrote it from is different." : `Every point on this line tidies up to ${eqH(L)}.`, l.take ? "ask" : "good")}<div class="ovBtns">${gBtn}</div>${met(T_SST)}`;
  }
  function twoCard(){
    const l = needLive(), { A, B } = l, st = S.q.kind === "photo2", dx = r6(B[0] - A[0]), dy = r6(B[1] - A[1]);
    if(dx === 0) return `<div class="bigN sm">${eqH(UP(A[0]))}</div>${vsay(`An upright line. There is no run, so it has no gradient: no ${GI0}, and no point–gradient form.`, "ask")}<div class="ovBtns">${gBtn}</div>`;
    const L = liveAB(); return `<div class="lines"><div>${m_} = ${FR(vs(dy), vs(dx))}${dx === 1 ? "" : ` = ${O(ratH(L.m))}`}</div></div><div class="bigN sm">${eqH(L, { col:true })}</div>${dy === 0 ? vsay("A level line: its gradient is 0.", "ask") : `<div class="from"><div><small>from ${PB(A)}</small>${pgH(L.m, A)}</div><div><small>from ${PB(B)}</small>${pgH(L.m, B)}</div></div>`}${st ? vsay(`The start is ${YV(S.R.s, L.c.v)}${isInt(L.c.v * 100) ? "" : " (rounded)"}.`) : ""}<div class="ovBtns">${chip("back0", 1, "Back to the question")}${gBtn}</div>${met(T_OTT)}`;
  }
  function backCard(){ const l = needLive(), R = S.R, M = rat(l.k - R.A[1], R.run), ok = eqR(M, R.m); return `${stepr("kk", LV("k"), vs(l.k), l.k <= -6, l.k >= 6)}<div class="lines"><div>${FR(`${vs(l.k)} ${MINUS} ${neg(R.A[1])}`, vs(R.run))} = ${ok ? GR(ratH(M)) : O(ratH(M))}</div></div>${vsay(ok ? `That is the gradient we want ✓` : `We want ${ratH(R.m)}. ${M.v < R.m.v === R.run > 0 ? "B has to go up." : "B has to go down."}`, ok ? "good" : "ask")}${vsay(`When ${LV("k")} goes up by 1, the gradient ${R.run > 0 ? "goes up" : "goes down"} by ${ratT(rat(1, Math.abs(R.run)))}, because the run is ${vs(R.run)}.`)}<div class="ovBtns">${gBtn}</div>${met(T_OTT)}`; }
  function spendCard(){
    const l = needLive(), { z } = S.R, [x, y] = l.P, t = l.a * x + l.b * y, d = l.T - t, n = pairsOf(l.a, l.b, l.T).length, g = { a:l.a, b:l.b, c:-l.T };
    return `<div class="bigN sm">${genH(g, { eq:true })}</div>${barH(l.a, l.b, l.T, x, y, z.v)}${vsay(`${Hs(x, z.x.one, z.x.n)} and ${Hs(y, z.y.one, z.y.n)}: ${z.v(t)}<br>${d === 0 ? "exactly right ✓" : `${z.v(Math.abs(d))} ${d > 0 ? "to go" : "too much"}`}`, d === 0 ? "good" : d > 0 ? "ask" : "bad")}${stepr("sa", `each ${z.x.one}`, vs(l.a), l.a <= 1, l.a >= 9)}${stepr("sb", `each ${z.y.one}`, vs(l.b), l.b <= 1, l.b >= 9)}${stepr("sT", "total", vs(l.T), l.T <= 6, l.T >= S.q.T * 1.5)}<div class="met">${n} whole-number ${n === 1 ? "pair" : "pairs"} on the line</div><div class="ovBtns">${chip("back0", 1, "Back to the question")}${gBtn}</div>`;
  }
  function genCard(){
    const l = needLive(), g = { a:l.a, b:l.b, c:l.c }, z = gcd(gcd(Math.abs(g.a), Math.abs(g.b)), Math.abs(g.c)) || 1, ok = g.a || g.b, L = ok && lineOf(g);
    if(!ok) return `<div class="bigN sm">${eq(`${vs(g.c)} = 0`)}</div>${vsay("No x and no y, so there is no line.", "ask")}${gSt(l)}`;
    const w = l.was === "c" ? "The line slides. Its gradient is the same." : l.was === "x2" ? "Every term is doubled. It is the same line." : L.k ? `An upright line. It has a general form but no ${GI0}.` : L.m.n === 0 ? "A level line: its gradient is 0." : l.was === "a" || l.was === "b" ? "The line turns: the gradient has changed." : "The same line in two forms.";
    return `<div class="bigN sm">${genH(g)}</div><div class="lines"><div>${eqH(L, { col:!L.k })}</div></div>${vsay(w, l.was === "x2" || l.was === "" ? "good" : "ask")}${gSt(l)}<div class="ovBtns">${z > 1 ? chip("sm", 1, `Divide by ${z}`) : chip("x2", 1, "Double everything", "", Math.max(Math.abs(g.a), Math.abs(g.b), Math.abs(g.c)) > 24)}${chip("back0", 1, "Back to the question")}${gBtn}</div>`;
  }
  const gSt = l => ["a", "b", "c"].map(k => stepr("g" + k, LV(k), vs(l[k]), l[k] <= (k === "c" ? -24 : -9), l[k] >= (k === "c" ? 24 : 9))).join("");
  function formsCard(){
    const l = needLive(), L = liveAB(), h = l.hide, up = !!L.k, row = (f, t, e) => `<button type="button" class="fm3${h[f] ? " off" : ""}" data-act="hf" data-v="${f}" aria-pressed="${!h[f]}" style="--c:${FC[f]}" title="${h[f] ? "Show it" : "Hide it"}"><i></i><span><small>${t}${h[f] ? ": click to show" : ""}</small>${e}</span></button>`, none = `<span class="eqn">none: it is upright</span>`;
    return `<div class="tryL" style="margin:0 0 .4em">One line, three forms. Click one to hide it.</div><div class="forms">${row("gi", "start and step", up ? none : eqH(L))}${row("pg", `from ${PB(l.A)}`, up ? none : pgH(L.m, l.A))}${row("gen", "general form", genH(genOf(L)))}</div><div class="ovBtns">${chip("hall", 1, Object.values(h).some(Boolean) ? "Show all three" : "Hide two of them")}${gBtn}</div>${met(T_SST)}`;
  }
  function clickCard(n){ const q = S.q, p = S.votes["p" + n]; return `<div class="vHead">${fH(q)}</div>${vsay(p ? `Your point: <b class="cUnk">${PB(p)}</b>` : n === 1 ? "Click a point on the line." : "Click another point on the line.", "ask")}`; }
  function drawCard(){
    const l = needLive(), Z = liveAB(), g = l.goal, L = g.L, ok = sameL(Z, L), on = p => !L.k && Math.abs(yOf(L, p[0]) - p[1]) < 1e-9, a = on(l.A), b = on(l.B), ms = !Z.k && eqR(Z.m, L.m);
    return `<div class="tryL" style="margin-top:0">Make this line</div><div class="bigN sm">${fH(g)}</div>${vsay(ok ? "That’s it ✓" : a || b ? `${PB(a ? l.A : l.B)} is on it ✓ Now the other point: ${PB(a ? l.B : l.A)} isn’t.` : ms ? "The gradient is right. Now put one point on the line." : "Start with one easy point.", ok ? "good" : a || b || ms ? "" : "ask")}<div class="ovBtns">${chip("goal", 1, "Another one", ok ? " go" : "")}${ok ? gBtn : ""}</div>${l.done ? `<div class="met">${l.done} made</div>` : ""}`;
  }
  function sayCard(){
    const q = S.q, A = S.R.A, Z = liveAB(), rl = relOf(A, Z), p = A.k || Z.k ? null : mulR(A.m, Z.m), gT = L => L.k ? "none" : ratH(L.m), w = { par:"Parallel: equal gradients, and not the same line ✓", perp:p ? "Perpendicular: the gradients multiply to −1 ✓" : "Perpendicular: one is level and one is upright ✓", same:"The same line: equal gradients, same y-intercept ✓", no:p && !p.n && !(A.m.n && Z.m.n) ? "Neither. One of them is level." : "Neither parallel nor perpendicular." }[rl];
    return `<div class="lines"><div class="cT">${fH(q.A)}</div><div class="cTimes">${eqH(Z)}</div><div class="cTimes">${genH(genOf(Z))}</div></div>${tiles([tile("gradients", `${gT(A)}, ${gT(Z)}`), tile("product", p ? ratH(p) : "–", p && p.v === -1 ? "cG" : "")])}${vsay(w, rl === "no" ? "ask" : "good")}<div class="ovBtns">${chip("make", "par", "Make it parallel")}${chip("make", "perp", "Make it perpendicular")}${gBtn}</div>${met(T_TLP)}`;
  }
  function findPCard(){
    const l = needLive(), q = S.q, R = S.R, B = thruL(R.w, l.P), on = !R.A.k && Math.abs(yOf(R.A, l.P[0]) - l.P[1]) < 1e-9;
    return `<div class="lines"><div class="cT">${fH(q.A)}</div></div><div class="bigN sm">${pgH(R.w, l.P, { col:true })}</div><div class="lines"><div>${eqH(B, { col:true })}</div><div>${genH(genOf(B))}</div></div>${vsay(q.rel === "par" && on ? "P is on the first line, so this is the same line." : `The gradient is always ${ratH(R.w)}. Only the y-intercept changes, so in general form only the number on its own changes.`, "ask")}<div class="ovBtns">${chip("back0", 1, "Back to the question")}${gBtn}</div>`;
  }
  function kCard(){
    const l = needLive(), q = S.q, R = S.R, B = lineOf(gK(q, l.k)), rl = relOf(R.A, B), ok = rl === q.rel;
    return `${stepr("kk", LV("k"), vs(l.k), l.k <= -9, l.k >= 9)}<div class="bigN sm">${genH(gK(q, l.k))}</div><div class="lines"><div>gradient ${ok ? GR(ratH(B.m)) : O(ratH(B.m))}</div></div>${vsay(ok ? `${cap(KW[q.rel])} ✓` : rl === "no" ? `Not ${KW[q.rel]} yet: we want ${ratH(R.w)}.` : `Now they are ${KW[rl]}.`, ok ? "good" : "ask")}${vsay(`${PB([0, R.y0])} never moves: when ${x_} = 0, ${eq(LV("k") + x_)} is 0 whatever ${LV("k")} is.`)}<div class="ovBtns">${gBtn}</div>`;
  }

  /* ---------------- hands on the board ---------------- */
  const inBox = (F, p) => p[0] >= F.x && p[0] <= F.R && p[1] >= F.y && p[1] <= F.B;
  function snapG(F, p){ const z = snapP(F, p, 1); return [clamp(z[0], Math.ceil(F.x0 + .3), Math.floor(F.x1 - .3)), clamp(z[1], Math.ceil(F.y0 + .3), Math.floor(F.y1 - .3))]; }
  function handDown(p){
    if(spotOn()){
      const F = planeAt(S.step), id = ST[S.step].spot; if(!inBox(F, p)) return false;
      if(id === "find"){ const z = snapG(F, p), f = S.votes.find || { got:[] }; if(z[0] < 0 || z[1] < 0) return false; const ok = S.R.pr.some(w => eqP(w, z)); S.votes.find = { got:ok && !f.got.some(g => eqP(g, z)) ? f.got.concat([z]) : f.got, last:z }; REST.clear(); S.drag = { k:"none" }; return true; }
      S.drag = { k:"spot", id }; handMove(p); return true;
    }
    if(!liveOn()) return false; const h = hitHandle(p); if(!h) return false; S.drag = { k:h.k }; return true;
  }
  /* how finely a photo can be moved up and down */
  const stepY = () => { const s = S.R.s; return { taxi:1, candle:1, plant:1, phone:5, tank:100, climb:1 }[s.id] || 1; };
  function handMove(p){
    const D = S.drag, k = D && D.k, q = S.q, R = S.R; if(!k || k === "none") return; const F = planeAt(S.step);
    if(k === "spot"){ S.votes[D.id] = snapG(F, p); REST.clear(); hintKey = ""; return; }
    const l = needLive(), K = q.kind;
    if(k === "hx"){ l.x = clamp(Math.round(F.ix(p[0])), 0, Math.floor(R.end + 1e-9)); return; }
    if(K === "photo2"){ const st = stepY(), x = clamp(Math.round(F.ix(p[0])), 0, Math.floor(R.X)), y = r6(clamp(Math.round(F.iy(p[1]) / st) * st, Math.ceil(R.lo / st) * st, Math.floor(R.hi / st) * st)); if(k === "hA" && x < l.B[0]) l.A = [x, y]; else if(k === "hB" && x > l.A[0]) l.B = [x, y]; return; }
    if(k === "hK"){ l.k = clamp(Math.round(F.iy(p[1])), -6, 6); return; }
    const z = snapG(F, p);
    if(K === "spend"){ l.P = [Math.max(0, z[0]), Math.max(0, z[1])]; return; }
    if(K === "pt" || K === "read"){ if(l.take){ const n = thruL(l.L.m, z); if(Math.abs(n.c.v) > 30) return; l.P = z; l.L = n; } else { const pts = gridOf(l.L, Math.floor(F.x1 - .3), Math.floor(F.y1 - .3)), P = F.P; if(!pts.length) return; l.P = pts.reduce((a, b) => dist(P(b), p) < dist(P(a), p) ? b : a); } return; }
    if(K === "find"){ const n = thruL(R.w, z); if(Math.abs(n.c.v) > 30) return; l.P = z; return; }
    const o = k === "hA" ? l.B : l.A; if(eqP(z, o)) return; if(K === "draw" && z[0] === o[0]) return; if(k === "hA") l.A = z; else l.B = z;
  }
  function handUp(){ const l = S.live, q = S.q; if(!l) return; if(q.kind === "draw" && sameL(liveAB(), l.goal.L) && !l.hit){ l.hit = true; l.done++; } }
  function handOver(p){ if(spotOn()) return inBox(planeAt(S.step), p) ? "cross" : ""; if(!liveOn()) return ""; return hitHandle(p) ? "grab" : ""; }
  function onAct(act, v){
    if(!liveOn()) return; const l = needLive(), q = S.q, R = S.R, K = q.kind;
    if(act === "grapher"){ toGrapher(); return; }
    if(act === "go"){ const end = Math.floor(R.end + 1e-9); if(l.x > .01) goLive({ x:0 }, 900, () => { goLive({ x:end }, 5200); }); else goLive({ x:end }, 5200); return; }
    if(act === "hide") l.hide = !l.hide;
    else if(act === "take") l.take = v === "1";
    else if(act === "grad"){ const up = GLIST.filter(r => r.v > l.L.m.v + 1e-9), dn = GLIST.filter(r => r.v < l.L.m.v - 1e-9), n = +v > 0 ? up[0] : dn[dn.length - 1]; if(n) l.L = thruL(n, l.P); }
    else if(act === "back0") S.live = null;
    else if(act === "kk"){ const n = l.k + +v; l.k = clamp(K === "k" && n === 0 ? n + +v : n, K === "k" ? -9 : -6, K === "k" ? 9 : 6); }
    else if(act === "sa") l.a = clamp(l.a + +v, 1, 9); else if(act === "sb") l.b = clamp(l.b + +v, 1, 9); else if(act === "sT") l.T = clamp(l.T + +v, 6, Math.floor(q.T * 1.5));
    else if(act === "ga" || act === "gb" || act === "gc"){ const c = act[1]; l[c] = clamp(l[c] + +v, c === "c" ? -24 : -9, c === "c" ? 24 : 9); l.was = c; }
    else if(act === "x2"){ ["a", "b", "c"].forEach(c => { l[c] *= 2; }); l.was = "x2"; } else if(act === "sm"){ const z = gcd(gcd(Math.abs(l.a), Math.abs(l.b)), Math.abs(l.c)) || 1; ["a", "b", "c"].forEach(c => { l[c] = l[c] / z || 0; }); l.was = ""; }
    else if(act === "hf") l.hide[v] = !l.hide[v]; else if(act === "hall"){ const any = Object.values(l.hide).some(Boolean); if(any) l.hide = {}; else { const keep = pick(FORMS); l.hide = {}; FORMS.forEach(f => { if(f !== keep) l.hide[f] = true; }); } }
    else if(act === "goal"){ const was = l.goal; for(let i = 0; i < 40; i++){ l.goal = makeDraw(q.lvl || LVL()); if(!sameL(l.goal.L, was.L) && !sameL(l.goal.L, liveAB())) break; } l.hit = false; }
    else if(act === "make"){ const A = R.A, m = v === "par" ? A.m : A.k ? rat(0, 1) : A.m.n ? perpOf(A.m) : null, P = l.A; const c = m && thruL(m, P); let L = A.k ? (v === "par" ? UP(P[0] === A.k.v ? P[0] + 2 : P[0]) : thruL(m, P)) : m ? c : UP(P[0]); if(v === "par" && sameL(L, A)) L = LN(A.m, A.c.v > 0 ? A.c.v - 3 : A.c.v + 3); const T = twoOn(L); l.A = T[0].slice(); l.B = T[1].slice(); }
    draw();
  }
  function dynText(){ return null; }
  /* ↑ and ↓ change the number that matters most */
  function liveKey(e){
    if(!liveOn()) return false; const d = e.key === "ArrowUp" ? 1 : e.key === "ArrowDown" ? -1 : 0; if(!d) return false; const K = S.q.kind, l = needLive();
    if(K === "photo"){ l.x = clamp(Math.round(l.x) + d, 0, Math.floor(S.R.end + 1e-9)); draw(); return true; }
    const a = { pt:"grad", read:"grad", back:"kk", k:"kk", spend:"sT", gen:"gc", to:"gc" }[K]; if(!a) return false; onAct(a, d); return true;
  }

  /* ---------------- the question card ---------------- */
  const lvlH = () => `<span class="lvlRow">Level <span class="lvls" role="group" aria-label="Level">${Object.keys(LVN).map(l => `<button type="button" data-lvl="${l}" aria-pressed="${LVL() === l}">${LVN[l]}</button>`).join("")}</span></span>`;
  $("qVeil").addEventListener("click", e => { const b = e.target.closest("[data-lvl]"); if(!b) return; S.set.lvl = b.dataset.lvl; delete urlKeep.lvl; save(); $("lvlSel").value = S.set.lvl; newQ(); });
  function cardParts(){
    const q = S.q, R = S.R, K = q.kind, fig = (H, u) => cardFig(560, Math.round(H * clamp((innerHeight - 560) / 208, .72, 1)), u || 15), L3 = a => `<div class="qForms">${a.map(([h, c]) => `<div style="--c:${c}">${h}</div>`).join("")}</div>`, N = t => t + lvlH();
    if(K === "photo") return { t:R.s.t, s:R.s.sub, slot:R.ph.see(Math.abs(q.m), q.x, R.y), fig:fig(218), note:N("What is its equation? Nobody has told us the start.") };
    if(K === "photo2") return { t:R.s.t, s:R.s.sub, slot:R.ph.see2(q.x, R.y, q.X, R.y2), fig:fig(218), note:N("What is its equation?") };
    if(K === "pt") return { t:"A point and a gradient", s:"One point, any point", slot:`A line goes through ${PB(q.P)} and its gradient is ${ratH(q.m)}. What is its equation?`, fig:fig(270), note:N("Is there more than one line like that?") };
    if(K === "read") return { t:"Read the equation", s:"Point–gradient form", slot:`What can you say about the line ${pgH(q.m, q.P)} without doing any working?`, note:N("Which point is it written from? How steep is it?") };
    if(K === "two") return { t:"Two points", s:"From two points to an equation", slot:`Find the equation of the line through ${PNB("A", q.A)} and ${PNB("B", q.B)}.`, fig:fig(270), note:N("What do you need to know before you can write it?") };
    if(K === "back") return { t:"Find the missing number", s:"Working backwards", slot:`The line through ${PNB("A", q.A)} and B(${vs(q.x)}, ${LV("k")}) has a gradient of ${ratH(q.m)}. Find ${LV("k")}.`, fig:fig(270), note:N("Where could B be?") };
    if(K === "spend") return { t:R.z.t, s:R.z.sub, slot:R.z.say(q.T), fig:barCard(R.z, q.T), note:N("How many ways are there? What would they look like on a graph?") };
    if(K === "gen") return { t:"Draw it", s:"From general form", slot:`Draw ${genH(q.g)}.`, note:N("Two points are enough. Which two are the easiest to find?") };
    if(K === "to") return { t:"Write it in general form", s:"Whole numbers, and 0 on one side", slot:`Write ${eqH(q.L)} in general form.`, note:N(`General form is ${GEN0}.`) };
    if(K === "coats") return { t:"How many lines?", s:"Three equations", slot:"Three equations. How many different lines?", fig:L3(R.F.map(z => [fH(z), FC[z.f]])), note:N("How could you be sure without drawing them?") };
    if(K === "draw") return { t:"Draw it", s:"From any form", slot:`Draw ${fH(q)}.`, note:N("What does the equation show you straight away?") };
    if(K === "say") return { t:"Two lines", s:"Say it, and say why", slot:"Parallel, perpendicular, or neither?", fig:L3([[fH(q.A), CA], [fH(q.B), CB]]), note:N("Which form would make it easy to tell?") };
    if(K === "find") return { t:"Find the equation", s:q.rel === "par" ? "A parallel line" : "A perpendicular line", slot:`Find the line through ${PNB("P", q.P)} that is ${q.rel === "par" ? "parallel" : "perpendicular"} to ${fH(q.A)}.`, fig:fig(260), note:N("A gradient and a point: which do we have already?") };
    return { t:"Find the missing number", s:"Working backwards", slot:`Find ${LV("k")} so that ${kEq(q)} is ${q.rel === "par" ? "parallel" : "perpendicular"} to ${fH(q.A)}.`, fig:fig(250), note:N(`What does ${LV("k")} change about the line?`) };
  }
  return {
      reset(){ lastSvg = ""; REST.clear(); HOLD.clear(); },
      get $(){ return $; },
      get AMB(){ return AMB; },
      get ART(){ return ART; },
      get BL(){ return BL; },
      get BY(){ return BY; },
      get CA(){ return CA; },
      get CB(){ return CB; },
      get CC(){ return CC; },
      get CG(){ return CG; },
      get CO(){ return CO; },
      get COAT(){ return COAT; },
      get CODE(){ return CODE; },
      get COL(){ return COL; },
      get COVER(){ return COVER; },
      get CS(){ return CS; },
      get DEC_EXACT(){ return DEC_EXACT; },
      get DEFQ(){ return DEFQ; },
      get DIR8(){ return DIR8; },
      get EQ(){ return EQ; },
      get EVERY(){ return EVERY; },
      get FC(){ return FC; },
      get FIRST(){ return FIRST; },
      get FONTS(){ return FONTS; },
      get FORMS(){ return FORMS; },
      get FP(){ return FP; },
      get FR(){ return FR; },
      get G(){ return G; },
      get GEN0(){ return GEN0; },
      get GF(){ return GF; },
      get GI0(){ return GI0; },
      get GLIST(){ return GLIST; },
      get GR(){ return GR; },
      get GW(){ return GW; },
      get HIDE(){ return HIDE; },
      get HOLD(){ return HOLD; },
      get HR(){ return HR; },
      get Hs(){ return Hs; },
      get IDX(){ return IDX; },
      get KW(){ return KW; },
      get KX(){ return KX; },
      get KY(){ return KY; },
      get LM(){ return LM; },
      get LN(){ return LN; },
      get LV(){ return LV; },
      get LVL(){ return LVL; },
      get LVN(){ return LVN; },
      get MC(){ return MC; },
      get MINUS(){ return MINUS; },
      get MIX(){ return MIX; },
      get NB(){ return NB; },
      get NM(){ return NM; },
      get NUM(){ return NUM; },
      get O(){ return O; },
      get ONEOF(){ return ONEOF; },
      get OVS(){ return OVS; },
      get PB(){ return PB; },
      get PG0(){ return PG0; },
      get PHH(){ return PHH; },
      get PHOTO(){ return PHOTO; },
      get PN(){ return PN; },
      get PNB(){ return PNB; },
      get PT(){ return PT; },
      get PU(){ return PU; },
      get PWH(){ return PWH; },
      get PWT(){ return PWT; },
      get Pt(){ return Pt; },
      get Q3(){ return Q3; },
      get RAD(){ return RAD; },
      get REST(){ return REST; },
      get REVEAL(){ return REVEAL; },
      get ROAM(){ return ROAM; },
      get RV(){ return RV; },
      get S(){ return S; },
      get SENT(){ return SENT; },
      get SET0(){ return SET0; },
      get SHOW(){ return SHOW; },
      get SHU(){ return SHU; },
      get SQ(){ return SQ; },
      get ST(){ return ST; },
      get START(){ return START; },
      get STEPL(){ return STEPL; },
      get STORE(){ return STORE; },
      get SUPD(){ return SUPD; },
      get TABS(){ return TABS; },
      get TAG(){ return TAG; },
      get TL(){ return TL; },
      get TW(){ return TW; },
      get T_KIT(){ return T_KIT; },
      get T_OTT(){ return T_OTT; },
      get T_SST(){ return T_SST; },
      get T_TLP(){ return T_TLP; },
      get UP(){ return UP; },
      get VF(){ return VF; },
      get WH(){ return WH; },
      get WL(){ return WL; },
      get WT(){ return WT; },
      get XU(){ return XU; },
      get YU(){ return YU; },
      get YV(){ return YV; },
      get absR(){ return absR; },
      get addR(){ return addR; },
      get alongF(){ return alongF; },
      get asDec(){ return asDec; },
      get askGrad(){ return askGrad; },
      get askS(){ return askS; },
      get atRest(){ return atRest; },
      get atS(){ return atS; },
      get axAt(){ return axAt; },
      get axTitles(){ return axTitles; },
      get axesS(){ return axesS; },
      get backCard(){ return backCard; },
      get barCard(){ return barCard; },
      get barH(){ return barH; },
      get blend(){ return blend; },
      get boxAt(){ return boxAt; },
      get boxOf(){ return boxOf; },
      get buildSteps(){ return buildSteps; },
      get cR(){ return cR; },
      get c_(){ return c_; },
      get cand(){ return cand; },
      get cap(){ return cap; },
      get capPh(){ return capPh; },
      get cardFig(){ return cardFig; },
      get cardGraph(){ return cardGraph; },
      get cardParts(){ return cardParts; },
      get cardWrap(){ return cardWrap; },
      get chip(){ return chip; },
      get chipS(){ return chipS; },
      get chips(){ return chips; },
      get chipsOf(){ return chipsOf; },
      get chkH(){ return chkH; },
      get chkS(){ return chkS; },
      get clamp(){ return clamp; },
      get clickCard(){ return clickCard; },
      get clipL(){ return clipL; },
      get cmpT(){ return cmpT; },
      get coatS(){ return coatS; },
      get coatsAB(){ return coatsAB; },
      get coatsT(){ return coatsT; },
      get cornerS(){ return cornerS; },
      get covG(){ return covG; },
      get covH(){ return covH; },
      get covS(){ return covS; },
      get crossOf(){ return crossOf; },
      get curId(){ return curId; },
      get curveS(){ return curveS; },
      get dSeg(){ return dSeg; },
      get dashA(){ return dashA; },
      get decE(){ return decE; },
      get decS(){ return decS; },
      get declutter(){ return declutter; },
      get derive(){ return derive; },
      get digW(){ return digW; },
      get dist(){ return dist; },
      get doneS(){ return doneS; },
      get dotS(){ return dotS; },
      get draw(){ return draw; },
      get drawCard(){ return drawCard; },
      get dynText(){ return dynText; },
      get ease(){ return ease; },
      get easeOf(){ return easeOf; },
      get easyOf(){ return easyOf; },
      get eq(){ return eq; },
      get eqH(){ return eqH; },
      get eqLabS(){ return eqLabS; },
      get eqP(){ return eqP; },
      get eqP2(){ return eqP2; },
      get eqParts(){ return eqParts; },
      get eqR(){ return eqR; },
      get eqT(){ return eqT; },
      get esc(){ return esc; },
      get exact(){ return exact; },
      get f1(){ return f1; },
      get fH(){ return fH; },
      get fT(){ return fT; },
      get findCard(){ return findCard; },
      get findPCard(){ return findPCard; },
      get formH(){ return formH; },
      get formT(){ return formT; },
      get formsCard(){ return formsCard; },
      get formsT(){ return formsT; },
      get frG(){ return frG; },
      get fracT(){ return fracT; },
      get frame(){ return frame; },
      get fresh(){ return fresh; },
      get fromGenRows(){ return fromGenRows; },
      get gBtn(){ return gBtn; },
      get gG(){ return gG; },
      get gK(){ return gK; },
      get gSt(){ return gSt; },
      get gcd(){ return gcd; },
      get genCard(){ return genCard; },
      get genG(){ return genG; },
      get genH(){ return genH; },
      get genOf(){ return genOf; },
      get genT(){ return genT; },
      get genW(){ return genW; },
      get giG(){ return giG; },
      get gradL(){ return gradL; },
      get gridOf(){ return gridOf; },
      get grows(){ return grows; },
      get gs(){ return gs; },
      get handDown(){ return handDown; },
      get handMove(){ return handMove; },
      get handOver(){ return handOver; },
      get handS(){ return handS; },
      get handUp(){ return handUp; },
      get hdlS(){ return hdlS; },
      get hex3(){ return hex3; },
      get hitB(){ return hitB; },
      get idAt(){ return idAt; },
      get inBox(){ return inBox; },
      get inWin(){ return inWin; },
      get inp(){ return inp; },
      get intS(){ return intS; },
      get isHex(){ return isHex; },
      get isInt(){ return isInt; },
      get isP(){ return isP; },
      get isS(){ return isS; },
      get isStory(){ return isStory; },
      get kCard(){ return kCard; },
      get kEq(){ return kEq; },
      get lastId(){ return lastId; },
      get lastStep(){ return lastStep; },
      get lastSvg(){ return lastSvg; },
      get layoutBoard(){ return layoutBoard; },
      get lcm(){ return lcm; },
      get leftM(){ return leftM; },
      get lerp(){ return lerp; },
      get lerp2(){ return lerp2; },
      get levUp(){ return levUp; },
      get linS(){ return linS; },
      get lineOf(){ return lineOf; },
      get lineS(){ return lineS; },
      get listAnd(){ return listAnd; },
      get liveAB(){ return liveAB; },
      get liveKey(){ return liveKey; },
      get liveOn(){ return liveOn; },
      get lnS(){ return lnS; },
      get lvlH(){ return lvlH; },
      get lw(){ return lw; },
      get m_(){ return m_; },
      get makeBack(){ return makeBack; },
      get makeCoats(){ return makeCoats; },
      get makeDraw(){ return makeDraw; },
      get makeFind(){ return makeFind; },
      get makeGen(){ return makeGen; },
      get makeK(){ return makeK; },
      get makePt(){ return makePt; },
      get makeQ(){ return makeQ; },
      get makeSay(){ return makeSay; },
      get makeTo(){ return makeTo; },
      get makeTwo(){ return makeTwo; },
      get met(){ return met; },
      get miniGraph(){ return miniGraph; },
      get mix(){ return mix; },
      get mixC(){ return mixC; },
      get mixF(){ return mixF; },
      get mixV(){ return mixV; },
      get mixW(){ return mixW; },
      get money(){ return money; },
      get mul(){ return mul; },
      get mulH(){ return mulH; },
      get mulR(){ return mulR; },
      get needLive(){ return needLive; },
      get neg(){ return neg; },
      get negR(){ return negR; },
      get numH(){ return numH; },
      get numT(){ return numT; },
      get numV(){ return numV; },
      get nwE(){ return nwE; },
      get offOf(){ return offOf; },
      get okQ(){ return okQ; },
      get onAct(){ return onAct; },
      get onLine(){ return onLine; },
      get onStepDone(){ return onStepDone; },
      get onVote(){ return onVote; },
      get oneText(){ return oneText; },
      get outcomeOf(){ return outcomeOf; },
      get ovFor(){ return ovFor; },
      get pairsOf(){ return pairsOf; },
      get perpOf(){ return perpOf; },
      get perpR(){ return perpR; },
      get pgG(){ return pgG; },
      get pgH(){ return pgH; },
      get pgOpts(){ return pgOpts; },
      get pgS(){ return pgS; },
      get pgT(){ return pgT; },
      get pgW(){ return pgW; },
      get pgWhy(){ return pgWhy; },
      get phAt(){ return phAt; },
      get phW(){ return phW; },
      get photoS(){ return photoS; },
      get pick(){ return pick; },
      get pillS(){ return pillS; },
      get plS(){ return plS; },
      get plain(){ return plain; },
      get planeAt(){ return planeAt; },
      get planeF(){ return planeF; },
      get planeMix(){ return planeMix; },
      get planeNow(){ return planeNow; },
      get planeS(){ return planeS; },
      get plotAt(){ return plotAt; },
      get plotF(){ return plotF; },
      get ptCard(){ return ptCard; },
      get ptFor(){ return ptFor; },
      get ptS(){ return ptS; },
      get qSig(){ return qSig; },
      get r6(){ return r6; },
      get rat(){ return rat; },
      get ratH(){ return ratH; },
      get ratT(){ return ratT; },
      get rawS(){ return rawS; },
      get rayEnd(){ return rayEnd; },
      get readAny(){ return readAny; },
      get readL(){ return readL; },
      get recTable(){ return recTable; },
      get reduceMotion(){ return reduceMotion; },
      get relOf(){ return relOf; },
      get renderBoard(){ return renderBoard; },
      get renderOverlay(){ return renderOverlay; },
      get renderSprite(){ return renderSprite; },
      get resFor(){ return resFor; },
      get rg(){ return rg; },
      get rightA(){ return rightA; },
      get ringS(){ return ringS; },
      get rnd(){ return rnd; },
      get roundP(){ return roundP; },
      get rowsOf(){ return rowsOf; },
      get runStep(){ return runStep; },
      get rv(){ return rv; },
      get sameL(){ return sameL; },
      get save(){ return save; },
      get sayCard(){ return sayCard; },
      get sayIt(){ return sayIt; },
      get scaleG(){ return scaleG; },
      get sceneAt(){ return sceneAt; },
      get sceneBack(){ return sceneBack; },
      get sceneCoats(){ return sceneCoats; },
      get sceneDraw(){ return sceneDraw; },
      get sceneFind(){ return sceneFind; },
      get sceneGen(){ return sceneGen; },
      get sceneK(){ return sceneK; },
      get scenePt(){ return scenePt; },
      get sceneRaw(){ return sceneRaw; },
      get sceneSay(){ return sceneSay; },
      get sceneSpend(){ return sceneSpend; },
      get sceneStory(){ return sceneStory; },
      get sceneTwo(){ return sceneTwo; },
      get seg(){ return seg; },
      get segL(){ return segL; },
      get setChips(){ return setChips; },
      get setTab(){ return setTab; },
      get sheetS(){ return sheetS; },
      get shufBy(){ return shufBy; },
      get shuffle(){ return shuffle; },
      get sideW(){ return sideW; },
      get signed(){ return signed; },
      get slideCard(){ return slideCard; },
      get snapG(){ return snapG; },
      get snapP(){ return snapP; },
      get spendCard(){ return spendCard; },
      get spotOn(){ return spotOn; },
      get spotS(){ return spotS; },
      get stairS(){ return stairS; },
      get startS(){ return startS; },
      get stepFor(){ return stepFor; },
      get stepMax(){ return stepMax; },
      get stepS(){ return stepS; },
      get stepTri(){ return stepTri; },
      get stepY(){ return stepY; },
      get stepr(){ return stepr; },
      get stepsBack(){ return stepsBack; },
      get stepsCoats(){ return stepsCoats; },
      get stepsDraw(){ return stepsDraw; },
      get stepsFind(){ return stepsFind; },
      get stepsFor(){ return stepsFor; },
      get stepsGen(){ return stepsGen; },
      get stepsK(){ return stepsK; },
      get stepsPhoto(){ return stepsPhoto; },
      get stepsPhoto2(){ return stepsPhoto2; },
      get stepsPt(){ return stepsPt; },
      get stepsSay(){ return stepsSay; },
      get stepsSpend(){ return stepsSpend; },
      get stepsTo(){ return stepsTo; },
      get stepsTwo(){ return stepsTwo; },
      get stepsTwoAny(){ return stepsTwoAny; },
      get stopLive(){ return stopLive; },
      get storyF(){ return storyF; },
      get subH(){ return subH; },
      get subR(){ return subR; },
      get sumH(){ return sumH; },
      get sumT(){ return sumT; },
      get sumW(){ return sumW; },
      get tabX(){ return tabX; },
      get thruL(){ return thruL; },
      get ticks(){ return ticks; },
      get tidyRows(){ return tidyRows; },
      get tile(){ return tile; },
      get tiles(){ return tiles; },
      get tipOf(){ return tipOf; },
      get toGenRows(){ return toGenRows; },
      get toGrapher(){ return toGrapher; },
      get toR(){ return toR; },
      get tog(){ return tog; },
      get told(){ return told; },
      get topHs(){ return topHs; },
      get topRes(){ return topRes; },
      get topSig(){ return topSig; },
      get triS(){ return triS; },
      get tsp(){ return tsp; },
      get twoCard(){ return twoCard; },
      get twoN(){ return twoN; },
      get twoOn(){ return twoOn; },
      get twoT(){ return twoT; },
      get txS(){ return txS; },
      get txW(){ return txW; },
      get unH(){ return unH; },
      get uni(){ return uni; },
      get uniq(){ return uniq; },
      get unit2(){ return unit2; },
      get ups(){ return ups; },
      get verdict(){ return verdict; },
      get vs(){ return vs; },
      get vsay(){ return vsay; },
      get wake(){ return wake; },
      get wayOf(){ return wayOf; },
      get winFor(){ return winFor; },
      get winOf(){ return winOf; },
      get wr(){ return wr; },
      get xIntOf(){ return xIntOf; },
      get x_(){ return x_; },
      get yOf(){ return yOf; },
      get ySubj(){ return ySubj; },
      get y_(){ return y_; },
      get ynumS(){ return ynumS; }
  };
})(HOOK);
ENG.ir = (function(HOOK){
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


  /* ================= relate/shapes.js: triangles and quadrilaterals on the plane, and what proves them (shared by the Linear and Non-linear series) =================
     After util.js and bits.js. Nothing here draws. A shape is { A:[x, y], B, C } or { A, B, C, D }, its corners in order round it.
     Everything is exact: gradients are fractions, lengths are compared as their squares.
       grad(P, Q) the gradient, or { up:true } for an upright interval · sameG, perpG two gradients · d2(P, Q) the length squared · midP(P, Q)
       A measurement is a word: "gAB" the gradient of AB, "lAB" its length, "mAC" the midpoint of AC.   MEAS(shape) all of them · readM(id) → { t, s }
       factsOf(shape, [measurements]) what they tell us, true or not: { k, t, a, b, v, by }
            k: par parallel · eq opposite sides equal · ad sides that meet equal · ra a right angle at v (by "g" gradients, by "p" Pythagoras) · dp diagonals perpendicular · de diagonals equal · bis diagonals with the same midpoint
       infer(shape, [measurements]) → { yes, no, why, F }: the names those facts prove, the names they rule out, and the rule used for each. Only tests that are taught: see WHY
       trueNames(shape) the names it really has, from all its measurements · special(names) the most special one · nameWord
       fewest(shape, test, from) the smallest sets of measurements that pass a test(infer), starting from a set (or from nothing)
       goodQ(shape) corners in order, no corner bent inwards, no corner too sharp */
  const gradP = (P, Q) => { const a = r6(Q[0] - P[0]), b = r6(Q[1] - P[1]); return a === 0 ? { up:true } : rat(b, a); };
  const sameG = (a, b) => a.up || b.up ? !!(a.up && b.up) : a.n === b.n && a.d === b.d, perpG = (a, b) => a.up ? !b.up && b.n === 0 : b.up ? a.n === 0 : a.n * b.n === -a.d * b.d;
  const d2 = (P, Q) => r6((Q[0] - P[0]) * (Q[0] - P[0]) + (Q[1] - P[1]) * (Q[1] - P[1])), midP = (P, Q) => [r6((P[0] + Q[0]) / 2), r6((P[1] + Q[1]) / 2)];
  const cross3 = (P, Q, R) => (Q[0] - P[0]) * (R[1] - P[1]) - (Q[1] - P[1]) * (R[0] - P[0]);
  const isQ = z => !!z.D, SIDES = z => isQ(z) ? ["AB", "BC", "DC", "AD"] : ["AB", "BC", "AC"], INTS = z => isQ(z) ? ["AB", "BC", "DC", "AD", "AC", "BD"] : ["AB", "BC", "AC"];
  const MEAS = z => INTS(z).map(s => "g" + s).concat(INTS(z).map(s => "l" + s), isQ(z) ? ["mAC", "mBD"] : []), readM = id => ({ t:id[0], s:id.slice(1) });
  const endsOf = (z, s) => [z[s[0]], z[s[1]]], gOf = (z, s) => gradP(...endsOf(z, s)), lOf = (z, s) => d2(...endsOf(z, s)), mOf = (z, s) => midP(...endsOf(z, s));
  /* the two sides at each corner, and the interval across from it */
  const CORNER = z => isQ(z) ? { A:["AB", "AD", "BD"], B:["AB", "BC", "AC"], C:["BC", "DC", "BD"], D:["DC", "AD", "AC"] } : { A:["AB", "AC", "BC"], B:["AB", "BC", "AC"], C:["BC", "AC", "AB"] };
  const NAMEQ = ["square", "rectangle", "rhombus", "parallelogram", "kite", "trapezium"], NAMET = ["equilateral", "isosceles", "right"];
  function factsOf(z, E){
    const has = id => E.includes(id), F = [], q = isQ(z), both = (t, a, b) => has(t + a) && has(t + b), K = CORNER(z), g = s => gOf(z, s), l = s => lOf(z, s);
    const pairs = q ? [["AB", "DC"], ["AD", "BC"]] : [], adj = q ? [["AB", "BC"], ["BC", "DC"], ["DC", "AD"], ["AB", "AD"]] : [["AB", "BC"], ["BC", "AC"], ["AB", "AC"]];
    pairs.forEach(([a, b]) => { if(both("g", a, b)) F.push({ k:"par", a, b, t:sameG(g(a), g(b)) }); });
    Object.keys(K).forEach(v => { const [a, b, c] = K[v]; if(both("g", a, b)) F.push({ k:"ra", v, a, b, by:"g", t:perpG(g(a), g(b)) }); else if(both("l", a, b) && has("l" + c)) F.push({ k:"ra", v, a, b, c, by:"p", t:Math.abs(l(a) + l(b) - l(c)) < 1e-9 }); });
    pairs.forEach(([a, b]) => { if(both("l", a, b)) F.push({ k:"eq", a, b, t:l(a) === l(b) }); });
    adj.forEach(([a, b]) => { if(both("l", a, b)) F.push({ k:"ad", a, b, t:l(a) === l(b) }); });
    if(q){ if(both("m", "AC", "BD")) F.push({ k:"bis", a:"AC", b:"BD", t:mOf(z, "AC")[0] === mOf(z, "BD")[0] && mOf(z, "AC")[1] === mOf(z, "BD")[1] }); if(both("l", "AC", "BD")) F.push({ k:"de", a:"AC", b:"BD", t:l("AC") === l("BD") }); if(both("g", "AC", "BD")) F.push({ k:"dp", a:"AC", b:"BD", t:perpG(g("AC"), g("BD")) }); }
    return F;
  }
  /* why each name is proved (yes) or ruled out (no), in the words of the tests */
  const WHY = {
    par2:"both pairs of opposite sides are parallel", eq2:"both pairs of opposite sides are equal", one:"one pair of opposite sides is equal and parallel", bis:"the diagonals have the same midpoint", ra3:"it has at least three right angles",
    pra:"it is a parallelogram with a right angle", pde:"it is a parallelogram with equal diagonals", e4:"all four sides are equal", pad:"it is a parallelogram with two equal sides that meet", pdp:"it is a parallelogram with perpendicular diagonals", both:"it is both a rectangle and a rhombus",
    k2:"two pairs of sides that meet are equal", rk:"every rhombus is a kite", p1:"one pair of opposite sides is parallel", ptr:"every parallelogram is a trapezium", iso:"two of its sides are equal", eq3:"all three sides are equal", ra:"it has a right angle",
    npar:"opposite sides aren’t parallel", neq:"opposite sides aren’t equal", nbis:"the diagonals don’t have the same midpoint", nra:"it has a corner that isn’t a right angle", nde:"the diagonals aren’t equal", nad:"the sides aren’t all equal", ndp:"the diagonals aren’t perpendicular", n4:"neither pair of opposite sides is parallel", nk:"its equal sides don’t meet in pairs", niso:"all three sides are different", neq3:"the sides aren’t all equal", nra3:"none of its corners is a right angle"
  };
  function infer(z, E){
    const F = factsOf(z, E), yes = {}, no = {}, f = (k, t) => F.filter(x => x.k === k && x.t === t), Y = (n, w) => { if(!yes[n]) yes[n] = w; }, N = (n, w) => { if(!no[n]) no[n] = w; };
    if(!isQ(z)){
      const ad = f("ad", true), nad = f("ad", false), ra = f("ra", true), nra = f("ra", false); if(ad.length) Y("isosceles", "iso"); if(ad.length > 1){ Y("isosceles", "iso"); Y("equilateral", "eq3"); } if(ra.length) Y("right", "ra");
      if(nad.length) N("equilateral", "neq3"); if(nad.length === 3) N("isosceles", "niso"); if(nra.length === 3) N("right", "nra3"); return { yes, no, F };
    }
    const p1 = (k, a) => F.some(x => x.k === k && x.a === a && x.t), P = f("par", true), Q = f("eq", true), ad = (a, b) => F.some(x => x.k === "ad" && x.a === a && x.b === b && x.t), nad = (a, b) => F.some(x => x.k === "ad" && x.a === a && x.b === b && !x.t), ra = f("ra", true);
    if(P.length) Y("trapezium", "p1");
    if(P.length === 2) Y("parallelogram", "par2"); if(Q.length === 2) Y("parallelogram", "eq2"); if(["AB", "AD"].some(a => p1("par", a) && p1("eq", a))) Y("parallelogram", "one"); if(f("bis", true).length) Y("parallelogram", "bis");
    const e4 = Q.length === 2 && f("ad", true).length >= 1 || f("ad", true).length >= 3; if(e4) Y("rhombus", "e4"); if(ra.length >= 3) Y("rectangle", "ra3");
    if(ad("AB", "AD") && ad("BC", "DC") || ad("AB", "BC") && ad("DC", "AD")) Y("kite", "k2");
    for(let i = 0; i < 3; i++){
      if(yes.rhombus || yes.rectangle) Y("parallelogram", yes.rhombus ? "eq2" : "par2");
      if(yes.parallelogram){ Y("trapezium", "ptr"); if(ra.length) Y("rectangle", "pra"); if(f("de", true).length) Y("rectangle", "pde"); if(f("ad", true).length) Y("rhombus", "pad"); if(f("dp", true).length) Y("rhombus", "pdp"); }
      if(yes.rhombus) Y("kite", "rk"); if(yes.rhombus && yes.rectangle) Y("square", "both");
    }
    if(f("par", false).length === 2) N("trapezium", "n4");
    if(f("par", false).length) N("parallelogram", "npar"); if(f("eq", false).length) N("parallelogram", "neq"); if(f("bis", false).length) N("parallelogram", "nbis");
    if(f("ra", false).length) N("rectangle", "nra"); if(f("de", false).length) N("rectangle", "nde"); if(f("ad", false).length) N("rhombus", "nad"); if(f("dp", false).length){ N("rhombus", "ndp"); N("kite", "ndp"); }
    if((nad("AB", "AD") || nad("BC", "DC")) && (nad("AB", "BC") || nad("DC", "AD"))) N("kite", "nk"); if(yes.parallelogram && no.rhombus) N("kite", "nad"); if(yes.kite && no.rhombus) N("parallelogram", "nad");
    if(no.trapezium) N("parallelogram", "npar"); if(no.parallelogram){ N("rectangle", no.parallelogram); N("rhombus", no.parallelogram); } if(no.rectangle) N("square", no.rectangle); if(no.rhombus) N("square", no.rhombus);
    return { yes, no, F };
  }
  const ALLM = z => MEAS(z), trueNames = z => Object.keys(infer(z, ALLM(z)).yes), special = L => NAMEQ.concat(NAMET).find(n => L.includes(n)) || "";
  /* the names still possible that say more than n does */
  const BELOW = { "":["trapezium", "kite", "parallelogram", "rectangle", "rhombus", "square"], trapezium:["parallelogram", "rectangle", "rhombus", "square"], kite:["rhombus", "square"], parallelogram:["rectangle", "rhombus", "square"], rectangle:["square"], rhombus:["square"], square:[] };
  function subsetsOf(L, n, f){ const go = (i, S) => { if(S.length === n) return f(S); for(let j = i; j <= L.length - (n - S.length); j++) if(go(j + 1, S.concat([L[j]]))) return true; return false; }; return go(0, []); }
  function fewest(z, test, from, max){
    from = from || []; const L = MEAS(z).filter(m => !from.includes(m)); if(test(infer(z, from))) return { n:0, sets:[[]] };
    for(let n = 1; n <= (max || 6); n++){ const sets = []; subsetsOf(L, n, S => { if(test(infer(z, from.concat(S)))) sets.push(S); return false; }); if(sets.length) return { n, sets }; }
    return { n:0, sets:[] };
  }
  const angAt = (z, v) => { const K = CORNER(z)[v], P = z[v], o = s => z[s[0] === v ? s[1] : s[0]], a = o(K[0]), b = o(K[1]); return Math.acos(clamp(((a[0] - P[0]) * (b[0] - P[0]) + (a[1] - P[1]) * (b[1] - P[1])) / Math.sqrt(d2(P, a) * d2(P, b)), -1, 1)) * 180 / Math.PI; };
  /* the corners go round in order, anticlockwise; every corner turns the same way and none is too sharp */
  function goodQ(z, lo){ const c = isQ(z) ? [z.A, z.B, z.C, z.D] : [z.A, z.B, z.C], n = c.length; if(!c.every((p, i) => cross3(p, c[(i + 1) % n], c[(i + 2) % n]) > 1e-9)) return false; return Object.keys(CORNER(z)).every(v => { const a = angAt(z, v); return a >= (lo || 0) && a <= 180 - (isQ(z) ? (lo || 0) * .8 : 0); }); }


  /* =====================================================================
     THE TOOL: its tabs, settings and questions
     ===================================================================== */
  const STORE = "mmt.isItReally.v1";
  const TABS = [1, 2, 3, 4, 5, 6];
  const TAG = { 1:"What is it?", 2:"Is it enough?", 3:"Missing corner", 4:"In line?", 5:"Equally far", 6:"Going further" };
  const SET0 = { tab:1, lvl:"a", k1:"mix", k2:"mix", k3:"mix", k4:"mix", k5:"mix", k6:"mix", form:"frac", pred:true, find:true, fml:true, wait:false, far:false };
  const LVN = { a:"Sweet", b:"Mild", c:"Medium", d:"Spicy" }, LVL = () => S.set.lvl;
  const REVEAL = ["m1", "m2", "say", "so", "go", "mid", "grad", "eq", "turn", "wh", "must", "which", "pr1", "pr2", "pr3", "pr4", "need", "lets", "p0", "p1", "p2", "p3", "g0", "g1", "g2", "g3", "g4", "big"];
  const TL = p => `/interactive-tools/${p}/`;

  /* ---------------- shapes for each level: corners on grid points, in order round the shape ---------------- */
  const addV = (p, v) => [p[0] + v[0], p[1] + v[1]], subV = (p, q) => [p[0] - q[0], p[1] - q[1]], negV = v => [-v[0], -v[1]], qtr = v => [-v[1], v[0]], dotV = (a, b) => a[0] * b[0] + a[1] * b[1], n2 = v => dotV(v, v);
  const VEC = []; for(let x = -7; x <= 7; x++) for(let y = -7; y <= 7; y++) if(x * x + y * y >= 9 && x * x + y * y <= 50) VEC.push([x, y]);
  const slant = v => v[0] !== 0 && v[1] !== 0, cosV = (u, v) => dotV(u, v) / Math.sqrt(n2(u) * n2(v)), crV = (u, v) => u[0] * v[1] - u[1] * v[0];
  const NMS = z => isQ(z) ? ["A", "B", "C", "D"] : ["A", "B", "C"], ptsOf = z => NMS(z).map(n => z[n]), mk = P => { const z = {}; P.forEach((p, i) => { z["ABCD"[i]] = p.map(v => v === 0 ? 0 : v); }); return z; };
  /* put a shape on the plane: Sweet in the first quadrant, the other levels round the origin */
  function place(P, l, z0){
    const xs = P.map(p => p[0]), ys = P.map(p => p[1]), w = Math.max(...xs) - Math.min(...xs), h = Math.max(...ys) - Math.min(...ys); if(w > 13 || h > 11) return null;
    const ox = l === "a" ? rnd(0, 2) : -Math.round(w / 2) + rnd(-1, 1), oy = l === "a" ? rnd(0, 2) : -Math.round(h / 2) + rnd(-1, 1), v = [Math.round(ox - Math.min(...xs)), Math.round(oy - Math.min(...ys))]; return P.map(p => addV(p, v));
  }
  const paraP = (u, v) => [[0, 0], u, addV(u, v), v];
  /* a tidy starting side: across, and never dead level (a level side gives the answer away) */
  const uPick = l => pick(VEC.filter(v => v[0] >= 3 && Math.abs(v[1]) <= v[0] && slant(v) && n2(v) >= 17 && n2(v) <= (l === "a" ? 45 : 50)));
  const bent = (P, l) => { const i = pick([2, 3]), v = pick([[1, 0], [-1, 0], [0, 1], [0, -1]]), Q = P.map(p => p.slice()); Q[i] = addV(Q[i], v); return Q; };
  /* each maker gives the corners of a shape that is one (yes) or only looks like one */
  const QMAKE = {
    rectangle:(yes, l) => { const u = uPick(l), g = gcd(Math.abs(u[0]), Math.abs(u[1])), t = [u[0] / g, u[1] / g], k = pick([1, 2, 3, 4, 5, 6]), v = qtr(t).map(x => x * k); if(n2(v) < 10 || n2(v) > 50 || n2(v) === n2(u)) return null; if(yes) return paraP(u, v); if(Math.random() < .3) return bent(paraP(u, v)); const w = addV(v, pick([[1, 0], [-1, 0], [0, 1], [0, -1]])), c = Math.abs(cosV(u, w)); return c > .02 && c < .17 ? paraP(u, w) : null; },
    rhombus:(yes, l) => { const u = uPick(l), V = VEC.filter(v => crV(u, v) > 0 && Math.abs(cosV(u, v)) < .72 && Math.abs(cosV(u, v)) > .2 && v[1] > 0), S1 = V.filter(v => n2(v) === n2(u)), S2 = V.filter(v => n2(v) !== n2(u) && Math.abs(n2(v) / n2(u) - 1) < .14); const v = yes ? S1.length && pick(S1) : S2.length && pick(S2); return v ? paraP(u, v) : null; },
    square:(yes, l) => { const u = uPick(l), v = qtr(u); if(yes) return paraP(u, v); const w = addV(v, pick([[1, 0], [-1, 0], [0, 1], [0, -1]])), c = Math.abs(cosV(u, w)); return c < .17 && n2(w) !== n2(u) || c > .02 && c < .17 ? paraP(u, w) : null; },
    parallelogram:(yes, l) => { const u = uPick(l), V = VEC.filter(v => crV(u, v) > 0 && Math.abs(cosV(u, v)) < .72 && Math.abs(cosV(u, v)) > .2 && v[1] > 0 && Math.abs(n2(v) / n2(u) - 1) > .2), v = pick(V), P = paraP(u, v); return yes ? P : bent(P); },
    kite:(yes, l) => { const s = rnd(2, 4), t = rnd(1, 3), k = rnd(3, 6), up = Math.random() < .5, P = up ? [[0, -k], [s, 0], [0, t], [-s, 0]] : (z => z.map(([a, b]) => [a + b, a - b]).map(p => [p[0], p[1]]))([[-2, 0], [0, -rnd(1, 2)], [rnd(2, 3), 0], [0, 0]]); if(!up) P[3] = [P[1][1], P[1][0]]; if(k === t) return null; const Q = yes ? P : bent(P); return Q; },
    trapezium:(yes, l) => { const u = uPick(l), g = gcd(Math.abs(u[0]), Math.abs(u[1])), t = [u[0] / g, u[1] / g], V = VEC.filter(v => crV(u, v) > 0 && Math.abs(cosV(u, v)) < .6 && v[1] > 0), v = pick(V), k = pick([1, 2, 3, 4, 5]), dc = [t[0] * k, t[1] * k]; if(k === g || n2(dc) < 4 || n2(dc) > 60) return null; return [[0, 0], u, addV(v, dc), v]; }
  };
  /* a near miss has to be near: nobody would vote for one that is plainly wrong */
  const nearQ = (z, claim) => { const A = ["A", "B", "C", "D"].map(n => angAt(z, n)), L = (a, b) => Math.sqrt(d2(z[a], z[b])), R = (p, q) => Math.max(p, q) / Math.min(p, q); return claim === "rectangle" || claim === "square" ? A.every(a => Math.abs(a - 90) <= 12) : claim === "parallelogram" ? Math.max(Math.abs(A[0] - A[2]), Math.abs(A[1] - A[3])) <= 14 : claim === "kite" ? R(L("A", "B"), L("A", "D")) <= 1.22 && R(L("C", "B"), L("C", "D")) <= 1.22 : true; };
  /* a quadrilateral that looks like a …: yes, it is one, or no, it only looks like one */
  function makeQuad(claim, yes, l){
    for(let i = 0; i < 1500; i++){
      const P0 = QMAKE[claim](yes, l); if(!P0) continue; const P = place(P0, l); if(!P) continue; const z = mk(P); if(!goodQ(z, 42)) continue; const T = trueNames(z), sp = special(T); if(T.includes(claim) !== yes || !yes && !nearQ(z, claim)) continue;
      /* it isn't something more special than it was asked about, or the question would hide it */
      if(yes && sp !== claim) continue; if(claim === "kite" && !yes && sp) continue; if(claim === "square" && !yes && !(sp === "parallelogram" || sp === "rectangle" || sp === "rhombus")) continue; const S1 = SIDES(z).map(s => lOf(z, s)); if(Math.min(...S1) < 8) continue; if(S1.concat(INTS(z).slice(4).map(s => lOf(z, s))).some(n => n > 170)) continue;
      return z;
    }
    return mk([[0, 0], [6, 1], [5, 6], [-1, 5]]);
  }
  /* triangles: right-angled at B, isosceles, or equilateral (which can't be done with corners on the grid) */
  function makeTri(claim, yes, l){
    for(let i = 0; i < 1500; i++){
      const u = pick(VEC), v = pick(VEC); let P;
      if(claim === "right"){ if(!slant(u) || !slant(v) || crV(u, v) >= 0) continue; const c = Math.abs(cosV(u, v)); if(yes ? dotV(u, v) !== 0 : !(c > .02 && c < .16)) continue; P = [u, [0, 0], v]; if(n2(u) === n2(v)) continue; }
      else if(claim === "isosceles"){ if(crV(u, v) <= 0 || cosV(u, v) > .8 || cosV(u, v) < -.1) continue; const a = n2(u), b = n2(v); if(yes ? a !== b : a === b || Math.abs(a / b - 1) > .14) continue; P = [[0, 0], u, v]; if(yes && (u[0] === v[0] || u[1] === v[1] || u[0] === -v[0] || u[1] === -v[1]) && Math.random() < .8) continue; }
      else { if(crV(u, v) <= 0) continue; const a = n2(u), b = n2(v), c = n2(subV(u, v)), m = Math.max(a, b, c); if(m / Math.min(a, b, c) > 1.17) continue; P = [[0, 0], u, v]; }
      const Q = place(P, l); if(!Q) continue; const z = mk(Q); if(!goodQ(z, 26)) continue; const T = trueNames(z); if(claim === "right" ? T.includes("right") !== yes || factsOf(z, MEAS(z)).some(f => f.k === "ra" && f.t && f.v !== "B") : T.includes(claim) !== yes) continue; if(claim === "isosceles" && T.includes("right")) continue; if(claim === "right" && T.includes("isosceles")) continue; if(SIDES(z).some(s => lOf(z, s) < 9 || lOf(z, s) > 110)) continue; return z;
    }
    return mk([[0, 0], [8, 0], [4, 7]]);
  }
  /* A and B are known, and C is (k, y): find k so that there is a right angle at B */
  function makeKra(){ for(let i = 0; i < 900; i++){ const u = pick(VEC), t = rnd(1, 3), g = gcd(Math.abs(u[0]), Math.abs(u[1])), s = pick([1, -1]), w = qtr([u[0] / g, u[1] / g]).map(x => x * t * s); if(!slant(u) || g > 2 || n2(w) < 8 || n2(w) > 60) continue; const B = [rnd(-3, 3), rnd(-3, 3)], A = addV(B, u), C = addV(B, w); if(![A, B, C].every(p => Math.abs(p[0]) <= 7 && Math.abs(p[1]) <= 6) || C[0] === 0 || n2(u) === n2(w) || Math.abs(dotV(u, w)) > 1e-9) continue; return { A, B, C }; } return { A:[-3, 1], B:[1, 3], C:[3, -1] }; }

  /* ---------------- tab 2: plans, and evidence ---------------- */
  /* a plan: what to work out, in words and as measurements. ce: how the shape can still change if the plan isn't enough */
  const E4 = t => ["AB", "BC", "DC", "AD"].map(s => t + s), MD = ["mAC", "mBD"];
  const PLAN = {
    g4:{ t:"the gradients of all four sides", E:E4("g") }, l4:{ t:"the lengths of all four sides", E:E4("l") }, m2:{ t:"the midpoints of the two diagonals", E:MD }, one:{ t:"the gradients and the lengths of AB and DC", E:["gAB", "gDC", "lAB", "lDC"] },
    md:{ t:"the midpoints and the lengths of the diagonals", E:MD.concat(["lAC", "lBD"]) }, mp:{ t:"the midpoints and the gradients of the diagonals", E:MD.concat(["gAC", "gBD"]) }, ld:{ t:"the lengths of the two diagonals", E:["lAC", "lBD"] }, gd:{ t:"the gradients of the two diagonals", E:["gAC", "gBD"] }, l5:{ t:"the lengths of all four sides and one diagonal", E:E4("l").concat(["lAC"]) }
  };
  const GOAL = {
    parallelogram:{ P:["g4", "l4", "m2", "one"] }, rectangle:{ P:["l4", "g4", "ld", "md"] }, rhombus:{ P:["g4", "l4", "gd", "mp"] }, square:{ P:["l4", "g4", "md", "l5"] }
  };
  /* what the shape can still turn into while everything in the plan stays true. t from −1 to 1; 0 is the shape itself */
  const rotV = (v, a) => [v[0] * Math.cos(a) - v[1] * Math.sin(a), v[0] * Math.sin(a) + v[1] * Math.cos(a)], mulV = (v, k) => [v[0] * k, v[1] * k];
  const MORPH = {
    lean:{ t:"It can lean over. The four lengths stay the same.", at:(z, t) => { const v = rotV(subV(z.D, z.A), -t * .62); return { A:z.A, B:z.B, C:addV(z.B, v), D:addV(z.A, v) }; } },
    stretch:{ t:"It can stretch. The four gradients stay the same.", at:(z, t) => { const k = 1 + t * .38; return { A:z.A, B:z.B, C:addV(z.B, mulV(subV(z.D, z.A), k)), D:addV(z.A, mulV(subV(z.D, z.A), k)) }; } },
    slide:{ t:"One diagonal can slide along the other.", at:(z, t) => { const v = mulV(subV(z.C, z.A), t * .27); return { A:z.A, B:addV(z.B, v), C:z.C, D:addV(z.D, v) }; } },
    turn:{ t:"One diagonal can turn about the midpoint.", at:(z, t) => { const M = midP(z.A, z.C), a = t * .5; return { A:z.A, B:addV(M, rotV(subV(z.B, M), a)), C:z.C, D:addV(M, rotV(subV(z.D, M), a)) }; } }
  };
  const CE = { rectangle:{ l4:"lean", ld:"slide" }, rhombus:{ g4:"stretch", gd:"slide" }, square:{ l4:"lean", g4:"stretch", md:"turn" } };
  function makePlans(goal, l){ for(let i = 0; i < 400; i++){ const z = makeQuad(goal, true, l); if(special(trueNames(z)) === goal) return { goal, z }; } return { goal:"parallelogram", z:mk([[-4, -1], [2, 1], [5, 5], [-1, 3]]) }; }
  /* evidence about D, with A, B and C fixed. Each piece keeps D on a line, on a circle, or at one point */
  const EV = {
    pAB:{ h:() => "AB ∥ DC", say:"D is on the line through C that is parallel to AB", L:z => ["line", z.C, subV(z.B, z.A)] }, pAD:{ h:() => "AD ∥ BC", say:"D is on the line through A that is parallel to BC", L:z => ["line", z.A, subV(z.C, z.B)] },
    eAB:{ h:() => "AB = DC", say:"D is the same distance from C as B is from A: a circle round C", L:z => ["circ", z.C, d2(z.A, z.B)] }, eAD:{ h:() => "AD = BC", say:"D is the same distance from A as C is from B: a circle round A", L:z => ["circ", z.A, d2(z.B, z.C)] },
    kA:{ h:() => "AD = AB", say:"D is the same distance from A as B is: a circle round A", L:z => ["circ", z.A, d2(z.A, z.B)] }, kC:{ h:() => "DC = BC", say:"D is the same distance from C as B is: a circle round C", L:z => ["circ", z.C, d2(z.C, z.B)] },
    de:{ h:() => "BD = AC", say:"D is as far from B as C is from A: a circle round B", L:z => ["circ", z.B, d2(z.A, z.C)] }, dp:{ h:() => "BD ⊥ AC", say:"D is on the line through B that is perpendicular to AC", L:z => ["line", z.B, qtr(subV(z.C, z.A))] },
    mid:{ h:() => "AC and BD have the same midpoint", say:"D is straight through the midpoint of AC from B, and just as far again", L:z => ["pt", subV(addV(z.A, z.C), z.B)] }
  };
  /* [goal, first evidence, second evidence, what A, B and C are like, the rule] */
  const ENOUGH = [
    { id:"oe", goal:"parallelogram", E:["pAB", "eAD"], ok:false, lv:"abc", fix:"The equal sides have to be the parallel sides. AB ∥ DC and AB = DC is a test." },
    { id:"op", goal:"parallelogram", E:["pAB", "eAB"], ok:true, lv:"abc", fix:"One pair of opposite sides equal <b>and</b> parallel is a test for a parallelogram." },
    { id:"m", goal:"parallelogram", E:["mid"], ok:true, lv:"ab", fix:"Diagonals that cut each other in half are a test for a parallelogram." },
    { id:"p2", goal:"parallelogram", E:["pAB", "pAD"], ok:true, lv:"ab", fix:"Both pairs of opposite sides parallel is what a parallelogram <b>is</b>." },
    { id:"ra", goal:"rectangle", given:"∠B = 90°", at:z => dotV(subV(z.A, z.B), subV(z.C, z.B)) === 0, E:["pAB"], ok:false, lv:"bc", fix:"It has to be a parallelogram as well. A parallelogram with a right angle is a rectangle." },
    { id:"rp", goal:"rectangle", given:"∠B = 90°", at:z => dotV(subV(z.A, z.B), subV(z.C, z.B)) === 0, E:["pAB", "pAD"], ok:true, lv:"bc", fix:"A parallelogram with a right angle is a rectangle." },
    { id:"re", goal:"rectangle", given:"∠B = 90°", at:z => dotV(subV(z.A, z.B), subV(z.C, z.B)) === 0, E:["eAD"], ok:false, lv:"cd", fix:"It has to be a parallelogram as well. A parallelogram with a right angle is a rectangle." },
    { id:"k", goal:"rhombus", given:"", at:z => d2(z.A, z.B) !== d2(z.B, z.C), E:["kA", "kC"], ok:false, lv:"bcd", fix:"Two pairs of equal sides that meet make a kite. All four sides have to be equal." },
    { id:"kr", goal:"rhombus", given:"AB = BC", at:z => d2(z.A, z.B) === d2(z.B, z.C) && dotV(subV(z.A, z.B), subV(z.C, z.B)) !== 0, E:["kA", "kC"], ok:true, lv:"cd", fix:"All four sides equal is what a rhombus <b>is</b>." },
    { id:"dp", goal:"rhombus", given:"AB = BC", at:z => d2(z.A, z.B) === d2(z.B, z.C) && dotV(subV(z.A, z.B), subV(z.C, z.B)) !== 0, E:["dp"], ok:false, lv:"cd", fix:"The diagonals have to cut each other in half as well. A parallelogram with perpendicular diagonals is a rhombus." }
  ];
  const onLoc = (L, p) => L[0] === "line" ? Math.abs(crV(subV(p, L[1]), L[2])) < 1e-9 : L[0] === "circ" ? Math.abs(d2(p, L[1]) - L[2]) < 1e-9 : eqP(p, L[1]);
  /* every grid point where D could be: the evidence is true and ABCD goes round in order */
  function spotsD(z, E, X, Y){ const out = []; for(let x = -(X || 9); x <= (X || 9); x++) for(let y = -(Y || 8); y <= (Y || 8); y++){ const D = [x, y], w = { A:z.A, B:z.B, C:z.C, D }; if(E.every(e => onLoc(EV[e].L(z), D)) && goodQ(w, 0)) out.push(D); } return out; }
  function makeEnough(l, id){
    const T = id ? ENOUGH.filter(t => t.id === id) : ENOUGH.filter(t => t.lv.includes(l)), t = pick(T);
    for(let i = 0; i < 6000; i++){
      const B = [rnd(-3, 5), rnd(-5, 1)], A = [rnd(-7, 1), rnd(-5, 2)], C = [rnd(-1, 7), rnd(0, 6)], z = { A, B, C }; if(A[0] >= B[0] || !goodQ(z, 25) || n2(subV(A, B)) < 9 || n2(subV(C, B)) < 9 || angAt(z, "B") > 150 || t.at && !t.at(z)) continue; if(A[1] === B[1] && t.id !== "oe" && Math.random() < .8) continue;
      const D = spotsD(z, t.E, 8, 6), g = D.filter(d => trueNames({ A, B, C, D:d }).includes(t.goal)), n = D.filter(d => !g.includes(d)); if(!g.length || D.some(d => Math.abs(d[0]) > 7 || Math.abs(d[1]) > 6)) continue; if(!goodQ({ A, B, C, D:g[0] }, 30)) continue; if(t.ok !== !n.length) continue; if(!t.ok && !n.some(d => goodQ({ A, B, C, D:d }, 30) && dist(d, g[0]) > 1.9)) continue; if(D.length > 8) continue;
      return { ev:t.id, A, B, C };
    }
    return { ev:"oe", A:[-5, -2], B:[3, -2], C:[2, 3] };
  }

  /* ---------------- tab 3: the missing corner ---------------- */
  function make3(l, right){ for(let i = 0; i < 2000; i++){ const r = l === "a" ? () => [rnd(0, 6), rnd(0, 6)] : () => [rnd(-4, 4), rnd(-4, 4)], z = { A:r(), B:r(), C:r() }; if(!goodQ(z, 30) || SIDES(z).some(s => lOf(z, s) < 8 || lOf(z, s) > 45)) continue; const D = thirds(z); if(D.some(p => Math.abs(p[0]) > (l === "a" ? 10 : 8) || Math.abs(p[1]) > (l === "a" ? 10 : 7))) continue; if(l !== "a" && ptsOf(z).every(p => p[0] >= 0 && p[1] >= 0)) continue; if(factsOf(z, MEAS(z)).some(f => f.k === "ra" && f.t) || trueNames(z).length) continue; return z; } return { A:[1, 1], B:[5, 2], C:[3, 6] }; }
  /* the three places for the fourth corner: opposite B, opposite C, opposite A */
  const thirds = z => [subV(addV(z.A, z.C), z.B), subV(addV(z.A, z.B), z.C), subV(addV(z.B, z.C), z.A)];
  function makeSq(l){ for(let i = 0; i < 600; i++){ const A = [rnd(-3, 2), rnd(-3, 2)], v = [rnd(1, 4), rnd(-3, 3)], B = addV(A, v); if(!v[1] || n2(v) < 5 || n2(v) > 20 || Math.abs(v[0]) === Math.abs(v[1])) continue; const s = squaresOf({ A, B }).flatMap(q => q.P); if(s.some(p => Math.abs(p[0]) > 7 || Math.abs(p[1]) > 6)) continue; return { A, B }; } return { A:[-1, -1], B:[2, 0] }; }
  /* the squares with A and B as two corners: a side, on either side of AB, or a diagonal. P: the other two corners */
  function squaresOf(z){ const u = subV(z.B, z.A), w = qtr(u), M = midP(z.A, z.B), h = [w[0] / 2, w[1] / 2]; return [{ k:"up", P:[addV(z.B, w), addV(z.A, w)] }, { k:"dn", P:[subV(z.B, w), subV(z.A, w)] }, { k:"di", P:[addV(M, h), subV(M, h)], M }]; }

  /* ---------------- tab 4: are they in line? ---------------- */
  function makeLine(l, yes){
    for(let i = 0; i < 1500; i++){
      const v = l === "a" ? [rnd(1, 4), rnd(1, 3)] : [rnd(1, 5), pick([-4, -3, -2, -1, 1, 2, 3, 4])], g = gcd(v[0], Math.abs(v[1])); if(g !== 1 || v[0] === Math.abs(v[1])) continue; const a = rnd(1, 3), b = rnd(1, 3), A = l === "a" ? [rnd(0, 2), rnd(0, 2)] : [rnd(-6, -1), rnd(-5, 5)], B = addV(A, mulV(v, a)), C0 = addV(B, mulV(v, b)); let C = C0; if(!yes) C = addV(C0, pick([[0, 1], [0, -1], [1, 0], [-1, 0]]));
      const m = (l === "a" ? [11, 10] : [7, 6]); if([A, B, C].some(p => Math.abs(p[0]) > m[0] || Math.abs(p[1]) > m[1])) continue; if(C[0] <= B[0] || n2(subV(B, A)) < 8 || n2(subV(C, B)) < 8 || a === b && yes) continue; const g1 = gradP(A, B), g2 = gradP(B, C); if(!yes && (sameG(g1, g2) || Math.abs(g1.v - g2.v) > .45 || g2.n === 0)) continue; if(yes !== sameG(g1, g2)) continue; return { A, B, C };
    }
    return { A:[0, 1], B:[4, 3], C:[10, 6] };
  }
  /* A and B are known and C is (k, y) or (x, k) */
  function makeKl(l){ for(let i = 0; i < 900; i++){ const z = makeLine(l === "a" ? "b" : l, true), up = Math.random() < .5; if(z.C[up ? 1 : 0] === 0) continue; return Object.assign(z, { up }); } return { A:[-4, -3], B:[-1, -1], C:[5, 3], up:true }; }

  /* ---------------- tab 5: equally far from two places ---------------- */
  /* made-up towns: one square is one kilometre, in a straight line */
  const PLACES = [
    { id:"school", t:"Two schools", sub:"A made-up town", one:"school", me:"house", ask:"Which school is closer to the house, in a straight line?", ic:"M4 20V10l8-6 8 6v10M10 20v-5h4v5" },
    { id:"tower", t:"Two phone towers", sub:"A made-up town", one:"tower", me:"phone", ask:"Which tower is closer to the phone?", ic:"M12 10v11M9 21l3-11 3 11M7 6a5 5 0 0 1 10 0M4.500 8a8 8 0 0 1 15 0" },
    { id:"amb", t:"Two ambulance stations", sub:"A made-up town", one:"station", me:"crash", ask:"Which station is closer to the crash, in a straight line?", ic:"M4 7h16v11H4zM12 9.500v6M9 12.500h6" },
    { id:"pizza", t:"Two pizza shops", sub:"A made-up town", one:"shop", me:"party", ask:"Which shop is closer to the party, in a straight line?", ic:"M3 6c6-2.500 12-2.500 18 0L12 21zM9 10h.01M14 9.500h.01M12 14h.01" }
  ];
  /* two points whose midpoint is on the grid and whose bisector goes through grid points */
  function makeAB(l){ for(let i = 0; i < 1500; i++){ const A = [rnd(-6, 4), rnd(-5, 5)], v = [rnd(1, 8), rnd(-8, 8)], B = addV(A, v); if(v[0] % 2 || v[1] % 2 || !v[1] || n2(v) < 16 || n2(v) > 74 || Math.abs(B[0]) > 6 || Math.abs(B[1]) > 5) continue; const w = perpR(rat(v[1], v[0])), M = midP(A, B); if(Math.abs(w.v) > 3 || Math.abs(w.v) < .33 || w.d > 3) continue; const c = M[1] - w.v * M[0]; if(l !== "d" && !isInt(r6(c)) || Math.abs(c) > 7 || (l === "a" || l === "b") && (w.d > 1 && Math.random() < .6)) continue; return { A, B }; } return { A:[-3, 1], B:[3, 5] }; }
  const bisOf = (A, B) => { const M = midP(A, B); if(A[1] === B[1]) return UP(M[0]); return thruL(A[0] === B[0] ? rat(0, 1) : perpR(gradP(A, B)), M); };
  function makeNear(l){ for(let i = 0; i < 900; i++){ const z = makeAB(l), H = [rnd(-6, 6), rnd(-5, 5)], a = d2(z.A, H), b = d2(z.B, H); if(a === b || Math.abs(Math.sqrt(a) - Math.sqrt(b)) > .75 || Math.min(a, b) < 9 || Math.max(a, b) > 75 || dist(H, midP(z.A, z.B)) < 2) continue; return Object.assign(z, { H }); } return { A:[-3, 1], B:[3, 5], H:[2, -1] }; }
  /* P(k, y) is as far from A as it is from B: find k */
  function makeKq(l){ for(let i = 0; i < 1500; i++){ const z = makeAB("a"), L = bisOf(z.A, z.B); if(L.k || L.m.n === 0) continue; const g = [...Array(13).keys()].map(i => i - 6).map(x => [x, yOf(L, x)]).filter(p => isInt(p[1]) && Math.abs(p[1]) <= 5 && p[0] && !eqP(p, midP(z.A, z.B)) && dist(p, midP(z.A, z.B)) > 2); if(!g.length) continue; const up = Math.random() < .5, P = pick(g); if(!P[up ? 1 : 0]) continue; return Object.assign(z, { P, up }); } return { A:[-3, 1], B:[3, 5], P:[4, -3], up:true }; }

  /* ---------------- the first question on each tab, and new ones ---------------- */
  const FIRST = t => ({
    1:() => ({ tab:1, kind:"quad", claim:"rectangle", z:mk([[0, 0], [6, 1], [5, 6], [-1, 5]]) }), 2:() => ({ tab:2, kind:"plans", goal:"parallelogram", z:mk([[-4, -1], [2, 1], [5, 5], [-1, 3]]) }), 3:() => ({ tab:3, kind:"fourth", z:{ A:[1, 1], B:[5, 2], C:[3, 6] } }),
    4:() => ({ tab:4, kind:"puzzle" }), 5:() => ({ tab:5, kind:"near", id:"school", A:[-3, 1], B:[3, 5], H:[3, -1] }), 6:() => ({ tab:6, kind:"var" })
  })[t]();
  const DEFQ = {}; TABS.forEach(t => { DEFQ[t] = () => t === 6 ? FIRST(6) : LVL() === "a" ? Object.assign(FIRST(t), { lvl:"a" }) : makeQ(t, S.set); });
  let lastId = "", lastYes = null;
  const fresh = (list, id) => { const a = list.filter(s => s.id !== lastId && s.id !== id), s = pick(a.length ? a : list); lastId = s.id; return s; };
  /* yes and no in turn, more or less: three the same in a row would give the game away */
  const coin = () => { const v = lastYes == null ? Math.random() < .5 : Math.random() < (lastYes ? .36 : .64); lastYes = v; return v; };
  const mix = (k, l) => k === "mix" ? pick(l) : k;
  const BY = {
    1:{ a:["quad", "quad", "tri"], b:["quad", "tri"], c:["quad", "tri", "what"], d:["what", "what", "k"] }, 2:{ a:["plans", "enough"], b:["plans", "enough"], c:["plans", "enough"], d:["plans", "enough"] }, 3:{ a:["fourth", "order"], b:["fourth", "order"], c:["order", "square"], d:["square"] },
    4:{ a:["puzzle", "line", "line"], b:["line"], c:["line", "kl"], d:["kl", "line"] }, 5:{ a:["near"], b:["near", "bis"], c:["bis", "near"], d:["bis", "kq"] }
  };
  const CLAIMQ = { a:["parallelogram", "rectangle"], b:["rectangle", "rhombus", "parallelogram"], c:["rhombus", "square", "kite"], d:["square", "kite", "rhombus"] }, CLAIMT = { a:["right", "isosceles"], b:["right", "isosceles"], c:["right", "isosceles", "equilateral"], d:["equilateral", "right"] }, GOALL = { a:["parallelogram"], b:["rectangle"], c:["rhombus", "rectangle"], d:["square"] };
  const FARL = ["var", "diag", "hyp", "mids"];
  function makeQ(t, set){
    const l = set.lvl; if(t === 6){ const K = set.k6 !== "mix" ? set.k6 : FARL[(FARL.indexOf(S.q && S.q.kind) + 1) % 4]; return { tab:6, kind:K, lvl:l, n:Math.random().toFixed(4) }; }
    const K = mix(set["k" + t], BY[t][l]); let q;
    if(K === "quad"){ const c = pick(CLAIMQ[l]); q = { claim:c, z:makeQuad(c, coin(), l) }; }
    else if(K === "tri"){ const c = pick(CLAIMT[l]); q = { claim:c, z:makeTri(c, c === "equilateral" ? false : coin(), l) }; }
    else if(K === "what"){ const c = pick(["square", "rectangle", "rhombus", "parallelogram", "kite", "trapezium"]); q = { claim:"", z:makeQuad(c, true, "c") }; }
    else if(K === "k") q = makeKra(); else if(K === "plans") q = makePlans(pick(GOALL[l]), l); else if(K === "enough") q = makeEnough(l); else if(K === "fourth" || K === "order") q = { z:make3(l) }; else if(K === "square") q = { z:makeSq(l) };
    else if(K === "puzzle") q = {}; else if(K === "line") q = makeLine(l, coin()); else if(K === "kl") q = makeKl(l); else if(K === "near") q = Object.assign({ id:fresh(PLACES, S.q && S.q.id).id }, makeNear(l)); else if(K === "bis") q = makeAB(l); else q = makeKq(l);
    return Object.assign(q, { tab:t, kind:K, lvl:l });
  }
  /* everything a question needs that can be worked out from it */
  function derive(q){
    const K = q.kind;
    if(K === "quad" || K === "tri" || K === "what"){ const T = trueNames(q.z), sp = special(T); return { z:q.z, T, sp, yes:q.claim ? T.includes(q.claim) : null }; }
    if(K === "k"){ const g = gradP(q.A, q.B), w = perpR(g); return { z:{ A:q.A, B:q.B, C:q.C }, g, w, y:q.C[1], k:q.C[0] }; }
    if(K === "plans"){ const G = GOAL[q.goal], P = G.P.map(id => { const p = PLAN[id], I = infer(q.z, p.E), ok = !!I.yes[q.goal]; return { id, t:p.t, E:p.E, n:p.E.length, I, ok, got:special(Object.keys(I.yes)), ce:ok ? "" : CE[q.goal][id] }; }), best = Math.min(...P.filter(p => p.ok).map(p => p.n)); return { z:q.z, P, best, min:fewest(q.z, I => I.yes[q.goal]).n }; }
    if(K === "enough"){ const t = ENOUGH.find(e => e.id === q.ev), z = { A:q.A, B:q.B, C:q.C }, D = spotsD(z, t.E, 8, 6), isG = d => trueNames({ A:q.A, B:q.B, C:q.C, D:d }).includes(t.goal), g = D.filter(isG), n = D.filter(d => !isG(d) && goodQ({ A:q.A, B:q.B, C:q.C, D:d }, 28)).sort((a, b) => dist(b, g[0]) - dist(a, g[0])); return { z, t, D, g:g[0], n:n[0], ok:!D.some(d => !isG(d)) }; }
    if(K === "fourth" || K === "order") return { z:q.z, D:thirds(q.z) };
    if(K === "square") return { z:q.z, S:squaresOf(q.z), u:subV(q.z.B, q.z.A), w:qtr(subV(q.z.B, q.z.A)) };
    if(K === "puzzle") return { A:[0, 0], B:[5, 2], C:[13, 5], g1:rat(2, 5), g2:rat(3, 8), g3:rat(5, 13), yes:false };
    if(K === "line" || K === "kl"){ const g1 = gradP(q.A, q.B), g2 = gradP(q.B, q.C); return { A:q.A, B:q.B, C:q.C, g1, g2, g3:gradP(q.A, q.C), yes:sameG(g1, g2) }; }
    if(K === "near" || K === "bis" || K === "kq"){ const M = midP(q.A, q.B), g = gradP(q.A, q.B), L = bisOf(q.A, q.B), R = { A:q.A, B:q.B, M, g, w:L.k ? null : L.m, L }; if(K === "near"){ R.H = q.H; R.a = d2(q.A, q.H); R.b = d2(q.B, q.H); R.p = PLACES.find(p => p.id === q.id); } if(K === "kq"){ R.P = q.P; R.k = q.P[q.up ? 1 : 0]; } R.on = [...Array(15).keys()].map(i => i - 7).map(x => L.k ? [L.k.v, x] : [x, yOf(L, x)]).filter(p => isInt(p[0]) && isInt(p[1]) && Math.abs(p[1]) <= 6 && !eqP(p, M)).sort((a, b) => Math.abs(dist(a, M) - 4.5) - Math.abs(dist(b, M) - 4.5)); return R; }
    return FAR[K].derive(q);
  }
  const okQ = () => ({ ok:true });
  const qSig = q => JSON.stringify(Object.assign({}, q, { own:0 }));
  function outcomeOf(q){ const t = q.tab; return ["MA5-LIN-P-01", ["", "Path: use gradients, distances and midpoints to decide what a shape is", "Path: choose the evidence that proves what a shape is", "Path: find a corner of a parallelogram or a square", "Path: decide whether three points are in line", "Path: points that are equally far from two others, and the perpendicular bisector", "Going further: proofs with letters, beyond the dot points"][t], true]; }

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
  /* colours inside a label: [b] start blue, [o] step orange, [p] purple, [e] pink, [g] green, [m] muted, [k] ink, [t] teal, [r] red, [w] water; ^{2} an index; ~x~ italic */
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
      if(sup){ out += `<tspan dy="-.48em" font-size=".66em"${a}>${esc(txt)}</tspan>`; up = true; }
      else { out += `<tspan${up ? ` dy=".317em"` : ""}${a}>${esc(txt)}</tspan>`; up = false; }
    };
    while(i < src.length){
      const c = src[i];
      if(c === "^" && src[i + 1] === "{"){ emit(buf, false); buf = ""; const j = src.indexOf("}", i); emit(src.slice(i + 2, j), true); i = j + 1; continue; }
      if(c === "[" && CODE.test(src.slice(i, i + 3))){ emit(buf, false); buf = ""; col = src[i + 1]; i += 3; continue; }
      if(c === "[" && src.slice(i, i + 3) === "[/]"){ emit(buf, false); buf = ""; col = null; i += 3; continue; }
      if(c === "~"){ emit(buf, false); buf = ""; it = !it; i++; continue; }
      buf += c; i++;
    }
    emit(buf, false);
    if(up) out += `<tspan dy=".317em"></tspan>`;
    return out;
  }
  const plain = s => String(s).replace(/\[[bopegmktrw/]\]|~/g, "");
  const MC = document.createElement("canvas").getContext("2d"), TW = new Map();
  let FONTS = null;
  function txW(s, fs, cls){
    cls = cls || "mt";
    const key = s + "|" + cls; let w1 = TW.get(key);
    if(w1 == null){
      if(!FONTS){ const cs = getComputedStyle(document.documentElement); FONTS = { m:cs.getPropertyValue("--mathFont") || "serif", u:cs.getPropertyValue("--uiFont") || "sans-serif" }; }
      const ui = /ui/.test(cls), main = plain(s).replace(/\^\{[^}]*\}/g, ""), sup = (String(s).match(/\^\{([^}]*)\}/g) || []).map(x => x.slice(2, -1)).join("");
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
     place it had to the place it will have. A label with fix:true stays where it is (axis numbers) and others keep off it. */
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
      s.ci = best; s.x = b.x; s.y = b.y; placed.push(b); s.bad = bs >= 1000;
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
  /* what the axis numbers give way to: a mark, a line that says so (hide), and any label that ended up on top of one */
  const chipsOf = sp => sp.filter(s => s.hide || s.t === "tx" && s.h && (s.fix ? s.bg : true)).map(s => { const b = s.hide || boxOf(s), g = s.hide || s.fix ? 0 : 2; return { b:g ? { x0:b.x0 + g, x1:b.x1 - g, y0:b.y0 + g, y1:b.y1 - g } : b, o:s.o == null ? 1 : s.o }; });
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
    if(side){ const el = OVS[side.key], h = el && el.offsetHeight ? el.offsetHeight : 0; r.bot = h ? h + G.u * .6 : G.u * 9; }
    else r.top = topRes(k);
    return r;
  }

  const stopLive = () => {}, draw = () => HOOK.redraw(), atRest = () => true, wake = () => {}; let qKey = 0;
  const setChips = sp => { chips = chipsOf(sp); };
  const dSeg = (p, a, b) => { const dx = b[0] - a[0], dy = b[1] - a[1], L2 = dx * dx + dy * dy, t = L2 ? clamp(((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / L2, 0, 1) : 0; return Math.hypot(p[0] - a[0] - t * dx, p[1] - a[1] - t * dy); };


  /* ================= relate/graph.js: axes, lines, steps and the record table (shared by the Linear and Non-linear series) =================
     A plot is a box on the board (px) and a window on the graph (units). Its height lines up with whatever stands beside it. */
  function plotF(box, win){
    const sx = box.w / (win.x1 - win.x0), sy = box.h / (win.y1 - win.y0);
    const X = x => box.x + (x - win.x0) * sx, Y = y => box.y + box.h - (y - win.y0) * sy;
    return Object.assign({}, box, win, { sx, sy, X, Y, P:p => [X(p[0]), Y(p[1])], ix:px => win.x0 + (px - box.x) / sx, iy:py => win.y0 + (box.y + box.h - py) / sy, R:box.x + box.w, B:box.y + box.h });
  }
  /* between two plots: the box and the window both glide */
  const mixF = (A, B, e) => plotF({ x:lerp(A.x, B.x, e), y:lerp(A.y, B.y, e), w:lerp(A.w, B.w, e), h:lerp(A.h, B.h, e) }, { x0:lerp(A.x0, B.x0, e), x1:lerp(A.x1, B.x1, e), y0:lerp(A.y0, B.y0, e), y1:lerp(A.y1, B.y1, e) });
  const STEPL = [.1, .2, .5, 1, 2, 5, 10, 20, 50, 100, 200, 500, 1000, 2000, 5000, 10000, 20000, 50000, 100000];
  /* the smallest step whose numbers are at least minPx apart; only = the steps allowed (minutes: 5, 10, 15, 30, 60) */
  const stepFor = (per, minPx, only) => (only || STEPL).find(s => s * per >= minPx - 1e-9) || (only || STEPL)[(only || STEPL).length - 1];
  const ticks = (lo, hi, st) => { const a = []; for(let i = Math.ceil(lo / st - 1e-9); i * st <= hi + 1e-9; i++) a.push(r6(i * st)); return a; };
  /* the axes: o = { xg, yg grid steps, xl, yl number steps (0 = none), xf, yf number → words, xt, yt titles, ytx where the upright title starts,
     gx how much of the time axis has been drawn (0 to 1), gy, o opacity, key }. If the window goes below 0, the axis crosses inside it. */
  function axesS(sp, F, o){
    const u = G.u, fs = o.fs || u * .82, key = o.key || "", gx = o.gx == null ? 1 : o.gx, gyo = (o.gy == null ? 1 : o.gy).toFixed(2), R = lerp(F.x, F.R, gx), op = o.o == null ? 1 : o.o, by = F.y0 < -1e-9 ? F.Y(0) : F.B, bx = F.x0 < -1e-9 ? F.X(0) : F.x, inX = by < F.B - 1, inY = bx > F.x + 1, list = []; let h = "";
    const num = (x, y, a, w, halo) => { list.push({ x, y, a, h:w, halo }); };
    if(gx > .002){
      let m = "";
      ticks(F.x0, F.x1, o.xg).forEach(x => { if(F.X(x) <= R + .5) m += `M${f1(F.X(x))} ${f1(F.y)}V${f1(F.B)}`; });
      ticks(F.y0, F.y1, o.yg).forEach(y => { m += `M${f1(F.x)} ${f1(F.Y(y))}H${f1(R)}`; });
      h += `<path d="${m}" stroke="${COL.grid}" stroke-width="1" fill="none"/>`;
      if(o.xl) ticks(F.x0, F.x1, o.xl).forEach(x => { const px = F.X(x); if(px <= R + .5 && !((o.x0off || inX || inY) && x === 0)) num(px, by + fs * 1.2, "middle", o.xf ? o.xf(x) : vs(x), inX); });
      h += `<path d="M${f1(F.x)} ${f1(by)}H${f1(R + u * .55 * gx)}" stroke="${COL.line}" stroke-width="2" stroke-linecap="round"/>`;
      if(gx > .98) h += `<path d="M${f1(F.R + u * .85)} ${f1(by)}l${f1(-u * .42)} ${f1(-u * .22)}v${f1(u * .44)}z" fill="${COL.line}"/>`;
    }
    if(o.gy !== 0){
      if(o.yl) ticks(F.y0, F.y1, o.yl).forEach(y => { if(y === 0 && (o.y0off || inY)) return; num(bx - u * .4, F.Y(y) + fs * .34, "end", o.yf ? o.yf(y) : vs(y), true); });
      h += `<path d="M${f1(bx)} ${f1(F.B)}V${f1(F.y - u * .3)}" stroke="${COL.line}" stroke-width="2" stroke-linecap="round" opacity="${gyo}"/>`;
      h += `<path d="M${f1(bx)} ${f1(F.y - u * .62)}l${f1(-u * .22)} ${f1(u * .42)}h${f1(u * .44)}z" fill="${COL.line}" opacity="${gyo}"/>`;
    }
    sp.push(rawS("axes" + key, h, { z:0, o:op }), { t:"nums", k:"nums" + key, list, fs, o:op, z:0 });
    const ts = o.ts || Math.min(u * .84, 17);
    if(o.xt) sp.push(txS("xt" + key, (F.x + F.R) / 2, F.B + (inX ? fs * .3 : fs * 1.2) + ts * 1.42 + u * .22, o.xt, { cls:"ui", fs:ts, c:o.xc || COL.line, o:op * seg(gx, .4, 1), fix:true, z:2 }));
    if(o.yt) sp.push(txS("yt" + key, o.ytx == null ? F.x - u * .3 : o.ytx, F.y - u * .95, o.yt, { cls:"ui", fs:ts, c:o.yc || COL.line, a:"start", o:op * (o.gy == null ? 1 : o.gy), fix:true, z:2 }));
  }
  /* how wide the numbers up the side are */
  const sideW = (y0, y1, yl, yf, fs) => Math.max(0, ...ticks(y0, y1, yl).map(y => txW(yf ? yf(y) : vs(y), fs || G.u * .82)));
  /* a friendly step so that there are at most n squares: 1, 2, 5, 10, … */
  const stepMax = (range, n) => STEPL.find(s => range / s <= n + 1e-9) || STEPL[STEPL.length - 1];
  /* points along a function (or the corners of a broken line), as board points */
  const alongF = (F, f, a, b, n) => { const P = []; for(let i = 0; i <= n; i++){ const x = lerp(a, b, i / n); P.push(F.P([x, f(x)])); } return P; };
  /* across, then up (or down): the step from one point to the next. o = { ax, ay words, c, o, fill, lx where the words go } */
  function stepS(sp, key, F, p, q, o){
    o = o || {}; if(o.ax && o.ay != null && Math.abs(q[1] - p[1]) < 1e-9) o = Object.assign({}, o, { ax:`${o.ax}, ${o.ay}`, ay:null });   /* no rise: both on one label */
    const u = G.u, A = F.P(p), C = F.P([q[0], p[1]]), B = F.P(q), c = o.c || COL.step, op = o.o == null ? 1 : o.o, fs = o.fs || u * .9, up = q[1] >= p[1];
    if(o.fill !== false && Math.abs(q[1] - p[1]) > 1e-9) sp.push(pgS(key + "f", [A, C, B], { fill:c === COL.step ? COL.stepF : c + "24", o:op, z:1 }));
    sp.push(lnS(key + "x", A, C, c, { sw:o.sw || 2.2, o:op, z:2 })); if(Math.abs(q[1] - p[1]) > 1e-9) sp.push(lnS(key + "y", C, B, c, { sw:o.sw || 2.2, o:op, z:2 }));
    /* the across label of a step that sits on the axis goes over the axis numbers, on its own little label */
    if(o.ax && up && Math.abs(A[1] - (F.y0 < 0 ? F.Y(0) : F.B)) < 2) sp.push(txS(key + "a", (A[0] + C[0]) / 2, A[1] + u * 1.02, o.ax, { fs, c, o:op, bg:c === COL.step ? "#ffedd5" : "#f1f5f9", own:true, fix:true, z:4 }));
    else if(o.ax) sp.push(txS(key + "a", (A[0] + C[0]) / 2, up ? A[1] + fs * 1.02 : A[1] - fs * .42, o.ax, { fs, c, o:op, pri:o.pri || 4, alts:[{ x:(A[0] + C[0]) / 2, y:up ? A[1] - fs * .4 : A[1] + fs * 1.02 }, { x:(A[0] + C[0]) / 2, y:up ? A[1] + fs * 2.1 : A[1] - fs * 1.5 }, { x:(A[0] + C[0]) / 2, y:up ? A[1] - fs * 1.5 : A[1] + fs * 2.1 }] }));
    if(o.ay != null){ const w = txW(o.ay, fs), y = (C[1] + B[1]) / 2 + fs * .34; sp.push(txS(key + "b", C[0] + w / 2 + fs * .42, y, o.ay, { fs, c, o:op, pri:o.pri || 4, alts:[{ x:C[0] - w / 2 - fs * .42, y }, { x:C[0] + w / 2 + fs * .42, y:y - fs * 1.1 }, { x:C[0] + w / 2 + fs * .42, y:y + fs * 1.1 }, { x:B[0] - w / 2 - fs * .3, y:B[1] - fs * .55 }, { x:C[0] - w / 2 - fs * .42, y:y + fs * 1.6 }, { x:C[0] + w / 2 + fs * .42, y:Math.min(A[1], B[1]) - fs * 1.1 }, { x:C[0], y:Math.min(A[1], B[1]) - fs * .75 }, { x:C[0], y:Math.max(A[1], B[1]) + fs * 1.25 }, { x:C[0] - w / 2 - fs * 1.5, y:y - fs * .3, pen:4 }, { x:C[0] - w / 2 - fs * 2.2, y, pen:6 }] })); }
  }
  /* a number picked out on the upright axis, as a pill: a line running into a plain 2 could be read as −2 */
  function ynumS(sp, F, y, tx, c, o){
    const u = G.u, fs = u * .86, w = txW(tx, fs, "ui");
    sp.push(txS("ynum", (F.x0 < -1e-9 ? F.X(0) : F.x) - u * .66 - w / 2, F.Y(y) + fs * .35, tx, Object.assign({ fs, c:"#fff", bg:c, own:true, fix:true, z:4, cls:"ui" }, o)));
  }
  /* a marker to drag along the axis below a graph: a pill with its value, pointing at the axis */
  function pillS(sp, key, x, y, tx, c, up){   /* up: the marker sits above the axis and points down at it */
    const u = G.u, fs = u * .92, w = txW(tx, fs, "ui") + u * 2.1, h = u * 1.36, t = up ? y - u * .24 - h : y + u * .24, px = clamp(x, w / 2 + 3, G.W - w / 2 - 3), m = t + h / 2, a = u * .24, ar = (z, d) => `M${f1(z + d * a * .5)} ${f1(m - a)}L${f1(z - d * a * .7)} ${f1(m)}L${f1(z + d * a * .5)} ${f1(m + a)}`;
    sp.push(rawS(key, `<path d="M${f1(x)} ${f1(y + (up ? u * .06 : -u * .06))}l${f1(u * .34)} ${f1(up ? -u * .42 : u * .42)}h${f1(-u * .68)}z" fill="${c}"/><rect x="${f1(px - w / 2)}" y="${f1(t)}" width="${f1(w)}" height="${f1(h)}" rx="${f1(h / 2)}" fill="${c}" stroke="#fff" stroke-width="2"/><path d="${ar(px - w / 2 + u * .55, 1)}${ar(px + w / 2 - u * .55, -1)}" fill="none" stroke="#fff" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" opacity=".85"/><text x="${f1(px)}" y="${f1(m + fs * .35)}" font-size="${f1(fs)}" text-anchor="middle" class="ui" fill="#fff">${esc(tx)}</text>`, { z:4, hide:{ x0:px - w / 2 - 3, x1:px + w / 2 + 3, y0:t, y1:t + h } }));
  }
  /* a small graph with no numbers, for choosing: o = { win:[x1, y1], lines:[{ pts | f, a, b, c, dash }], extra } in graph units */
  function miniGraph(o){
    const W = 134, H = 88, l = 22, r = 8, t = 9, b = 12, X = x => l + (W - l - r) * x / o.win[0], Y = y => H - b - (H - t - b) * y / o.win[1], p1 = v => v.toFixed(1);
    let h = `<path d="M${l} ${t - 4}V${H - b}H${W - r + 4}" fill="none" stroke="#94a3b8" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/>`;
    (o.lines || []).forEach(L => {
      const P = L.pts || (() => { const a = []; for(let i = 0; i <= 30; i++){ const x = lerp(L.a, L.b, i / 30); a.push([x, L.f(x)]); } return a; })();
      h += `<polyline points="${P.map(p => p1(X(p[0])) + "," + p1(Y(p[1]))).join(" ")}" fill="none" stroke="${L.c || "#334155"}" stroke-width="${L.sw || 3.2}" stroke-linecap="round" stroke-linejoin="round"${L.dash ? ` stroke-dasharray="${L.dash}"` : ""}/>`;
      if(L.arrow){ const q = P[P.length - 1], p = P[P.length - 2], a = Math.atan2(Y(q[1]) - Y(p[1]), X(q[0]) - X(p[0])), z = 6; h += `<path d="M${p1(X(q[0]) + Math.cos(a) * 3)} ${p1(Y(q[1]) + Math.sin(a) * 3)}L${p1(X(q[0]) - Math.cos(a - .5) * z)} ${p1(Y(q[1]) - Math.sin(a - .5) * z)}L${p1(X(q[0]) - Math.cos(a + .5) * z)} ${p1(Y(q[1]) - Math.sin(a + .5) * z)}Z" fill="${L.c || "#334155"}"/>`; }
    });
    return `<svg viewBox="0 0 ${W} ${H}" aria-hidden="true">${h}${o.extra ? o.extra(X, Y) : ""}</svg>`;
  }
  /* the record: rows [x, y], the step from each row to the next written between them. o = { hx, hy heads, upto rows shown, on the row lit, st step → words or null, z a step of nothing is grey } */
  function recTable(rows, o){
    const n = o.upto == null ? rows.length : o.upto;
    return `<table class="rec"><tr><th>${o.hx}</th><th>${o.hy}</th><th></th></tr>` + rows.map((r, i) => {
      const st = i && o.st ? o.st(r, rows[i - 1], i) : null;
      return `<tr class="${i >= n ? "off" : i === o.on ? "on" : ""}"><td>${r[2] != null ? r[2] : vs(r[0])}</td><td class="${i === 0 && o.start ? "s0" : ""}">${r[3] != null ? r[3] : vs(r[1])}</td><td class="st">${st ? `<span class="${st.z ? "z" : ""}">${st.h}</span>` : ""}</td></tr>`;
    }).join("") + `</table>`;
  }
  /* a graph for the question card: o = { W, H, win:[x0, x1, y0, y1], xg, yg, xl, yl, xf, yf, xt, yt, lines:[{ pts | f, a, b, c, dash, sw }], dots:[[x, y, colour]], extra(X, Y), alt } */
  function cardGraph(o){
    const W = o.W || 460, H = o.H || 236, [x0, x1, y0, y1] = o.win, yf = o.yf || (v => vs(v)), xf = o.xf || (v => vs(v)), fs = 12.5, lab = Math.max(1, ...ticks(y0, y1, o.yl || o.yg).map(y => String(yf(y)).length)), l = 14 + lab * 7.6, t = o.yt ? 30 : 12, r = 16, b = o.xt ? 42 : 26;
    const X = x => l + (x - x0) / (x1 - x0) * (W - l - r), Y = y => H - b - (y - y0) / (y1 - y0) * (H - t - b), p1 = v => v.toFixed(1), tx = (x, y, a, s, c, z) => `<text x="${p1(x)}" y="${p1(y)}" font-size="${z || fs}" text-anchor="${a}" fill="${c || "#64748b"}">${s}</text>`; let h = "", m = "";
    ticks(x0, x1, o.xg).forEach(x => { m += `M${p1(X(x))} ${p1(Y(y0))}V${p1(Y(y1))}`; }); ticks(y0, y1, o.yg).forEach(y => { m += `M${p1(X(x0))} ${p1(Y(y))}H${p1(X(x1))}`; });
    h += `<path d="${m}" stroke="#e2e8f0" fill="none"/>`; ticks(x0, x1, o.xl || o.xg).forEach(x => { h += tx(X(x), Y(y0) + 17, "middle", xf(x)); }); ticks(y0, y1, o.yl || o.yg).forEach(y => { h += tx(X(x0) - 7, Y(y) + 4.4, "end", yf(y)); });
    h += `<path d="M${p1(X(x0))} ${p1(Y(y1) - 5)}V${p1(Y(y0))}H${p1(X(x1) + 7)}" fill="none" stroke="#334155" stroke-width="2" stroke-linecap="round"/>`;
    (o.lines || []).forEach(L => { const P = L.pts || Array.from({ length:49 }, (_, i) => { const x = lerp(L.a == null ? x0 : L.a, L.b == null ? x1 : L.b, i / 48); return [x, L.f(x)]; }); h += `<polyline points="${P.map(p => p1(X(p[0])) + "," + p1(Y(p[1]))).join(" ")}" fill="none" stroke="${L.c || "#334155"}" stroke-width="${L.sw || 3.8}" stroke-linecap="round" stroke-linejoin="round"${L.dash ? ` stroke-dasharray="${L.dash}"` : ""}/>`; });
    (o.dots || []).forEach(d => { h += `<circle cx="${p1(X(d[0]))}" cy="${p1(Y(d[1]))}" r="${d[3] || 5}" fill="${d[2]}" stroke="#fff" stroke-width="1.6"/>`; });
    if(o.xt) h += tx((X(x0) + X(x1)) / 2, H - 5, "middle", o.xt, "#334155", 13.5); if(o.yt) h += tx(4, 14, "start", o.yt, "#334155", 13.5);
    if(o.extra) h += o.extra(X, Y);
    return `<svg class="qFig" viewBox="0 0 ${W} ${H}" role="img" aria-label="${o.alt || "A graph"}">${h}</svg>`;
  }


  /* ================= relate/plane.js: the number plane, 1 unit the same length both ways (shared by the Linear and Non-linear series) =================
     After util.js, stage.js and graph.js.
       winOf(points, o)          a window that holds the points and, when it can, zero.  o = { pad, zero:false, min:[w, h], side:[w, W] room at the left and right for a name w pixels wide on a board W wide }
       planeF(box, win)          a plot (graph.js) whose window is widened to fill the box, so a square is square; F.s = pixels for 1
       planeMix(A, B, e)         between two of them
       planeS(sp, F, o)          the grid, the axes, their numbers and names.  o = { key, o, min smallest step, uneq the two axes may have different scales, axes:false, nums:false, chips }
       ptS(sp, key, F, p, o)     a point and its name, the words on the side given by o.off.  o = { n, h words, c, r, gap, off:[x, y], fs, o, pri, z }
       triS(sp, key, F, p, q, o) across from p, then up to q: the right-angled triangle.  o = { ax, ay words, c, fill, sw, fs, o, pri, mark:false, t 0 to 1 draws it }
       intS(sp, key, F, p, q, o) the interval from p to q
       chipS(sp, key, F, i, v, words, c, o)  something marked on an axis · axAt(F) where the axes are · rayEnd(F, p, m, dir) a line as far as the edge
       snapP(F, px, g)           the point of the grid nearest a place on the board
       ringS(sp, key, F, c, r, col, o)  a circle, only the part of it that is on the plane */
  function winOf(P, o){
    o = o || {}; const pad = o.pad == null ? 1.5 : o.pad, xs = P.map(p => p[0]), ys = P.map(p => p[1]), mn = o.min || [6, 5];
    const ax = a => { let lo = Math.min(...a), hi = Math.max(...a); if(o.zero !== false){ const l0 = Math.min(lo, 0), h0 = Math.max(hi, 0); if(h0 - l0 <= Math.max(13, 2.2 * (hi - lo))){ lo = l0; hi = h0; } } return [lo - pad, hi + pad]; };
    const X = ax(xs), Y = ax(ys), side = o.side ? (() => { const r = X[1] - X[0] - 2 * pad, bw = o.side[1]; return clamp(o.side[0] * r / Math.max(bw * .3, bw - 2 * o.side[0]), pad, 3.4) - pad; })() : 0, g = (a, m) => { const d = m - (a[1] - a[0]); if(d > 0){ a[0] -= d / 2; a[1] += d / 2; } }; X[0] -= side; X[1] += side; g(X, mn[0]); g(Y, mn[1]);
    return { x0:X[0], x1:X[1], y0:Y[0], y1:Y[1] };
  }
  function planeF(box, w){
    const s = Math.min(box.w / (w.x1 - w.x0), box.h / (w.y1 - w.y0)), ex = box.w / s - (w.x1 - w.x0), ey = box.h / s - (w.y1 - w.y0), ax = w.ax == null ? .5 : w.ax, ay = w.ay == null ? .5 : w.ay;
    const F = plotF(box, { x0:w.x0 - ex * ax, x1:w.x1 + ex * (1 - ax), y0:w.y0 - ey * ay, y1:w.y1 + ey * (1 - ay) }); F.s = F.sx; return F;
  }
  const planeMix = (A, B, e) => { const F = mixF(A, B, e); F.s = F.sx; return F; };
  /* where the axes are drawn: at 0, or along the edge when 0 is off the plane */
  function axAt(F, fs){
    const u = G.u; fs = fs || clamp(u * .8, 10.5, 21); const wide = Math.max(...[F.x0, F.x1, F.y0, F.y1].map(v => txW(vs(Math.round(v)), fs))) + fs * .75;
    return { fs, wide, ay:clamp(F.Y(0), F.y + fs * .5, F.B - fs * 1.5), ax:clamp(F.X(0), F.x + wide + u * .1, F.R - fs * .5) };
  }
  function planeS(sp, F, o){
    o = o || {}; const u = G.u, key = o.key || "", { fs, wide, ax, ay } = axAt(F, o.fs), op = o.o == null ? 1 : o.o, s = F.sx, L = STEPL.filter(z => z >= (o.min == null ? 1 : o.min) - 1e-9), gOf = s => L.find(z => z * s >= 12.5) || L[L.length - 1], g = gOf(s);
    /* the two axes may have different scales (uneq): then each has its own steps. With one scale they always share them */
    const nOf = (s, g) => L.find(z => z >= g && z * s >= Math.max(wide, fs * 1.75)) || g, n = nOf(s, g), sy = F.sy, uq = o.uneq && Math.abs(sy / s - 1) > 1e-6, gy = uq ? gOf(sy) : g, ny = uq ? nOf(sy, gy) : n, inX = F.y0 < 0 && F.y1 > 0, inY = F.x0 < 0 && F.x1 > 0;
    const z = u * .24; let m = "", M = "", h = "";
    ticks(F.x0, F.x1, g).forEach(x => { const d = `M${f1(F.X(x))} ${f1(F.y)}V${f1(F.B)}`; if(g > 1 || Math.abs(x / 5 - Math.round(x / 5)) > 1e-6 || s > 26) m += d; else M += d; });
    ticks(F.y0, F.y1, gy).forEach(y => { const d = `M${f1(F.x)} ${f1(F.Y(y))}H${f1(F.R)}`; if(gy > 1 || Math.abs(y / 5 - Math.round(y / 5)) > 1e-6 || sy > 26) m += d; else M += d; });
    h += `<rect x="${f1(F.x)}" y="${f1(F.y)}" width="${f1(F.w)}" height="${f1(F.h)}" rx="${f1(u * .5)}" fill="${o.paper || "#fff"}"/><path d="${m}" stroke="${o.grid || COL.grid}" stroke-width="1" fill="none"/>${M ? `<path d="${M}" stroke="#cbd5e1" stroke-width="1" fill="none"/>` : ""}<rect x="${f1(F.x)}" y="${f1(F.y)}" width="${f1(F.w)}" height="${f1(F.h)}" rx="${f1(u * .5)}" fill="none" stroke="#dbe3ee" stroke-width="1.6"/>`;
    if(o.axes !== false){
      const hd = (x, y, dx, dy) => `<path d="M${f1(x)} ${f1(y)}L${f1(x - dx * z * 1.9 + dy * z)} ${f1(y - dy * z * 1.9 + dx * z)}L${f1(x - dx * z * 1.9 - dy * z)} ${f1(y - dy * z * 1.9 - dx * z)}Z" fill="${COL.line}"/>`, i = u * .22;
      h += `<path d="M${f1(F.x + i + z)} ${f1(ay)}H${f1(F.R - i - z)}M${f1(ax)} ${f1(F.B - i - z)}V${f1(F.y + i + z)}" stroke="${COL.line}" stroke-width="${f1(clamp(u * .11, 1.6, 2.6))}" fill="none"/>` + hd(F.R - i, ay, 1, 0) + hd(ax, F.y + i, 0, -1) + (inY ? hd(F.x + i, ay, -1, 0) : "") + (inX ? hd(ax, F.B - i, 0, 1) : "");
    }
    /* names keep off the axes when they can (lines: see declutter in stage.js) */
    sp.push(rawS("plane" + key, h, { z:0, o:op, lines:o.axes === false ? null : [{ x1:F.x, y1:ay, x2:F.R, y2:ay }, { x1:ax, y1:F.y, x2:ax, y2:F.B }] }));
    if(o.axes === false) return;
    if(o.nums !== false){
      const list = [], num = (x, y, a, t) => list.push({ x, y, a, h:t, halo:true }), e = u * .75;
      ticks(F.x0, F.x1, n).forEach(x => { const p = F.X(x); if(Math.abs(x) > 1e-9 && p > F.x + e && p < F.R - e * 1.5) num(p, ay + fs * 1.18, "middle", vs(x)); });
      ticks(F.y0, F.y1, ny).forEach(y => { const p = F.Y(y); if(Math.abs(y) > 1e-9 && p > F.y + e * 1.3 && p < F.B - e * .7) num(ax - u * .34, p + fs * .35, "end", vs(y)); });
      if(inX && inY) num(ax - u * .3, ay + fs * 1.18, "end", "0");
      sp.push({ t:"nums", k:"nums" + key, list, fs, o:op, z:0 });
    }
    if(o.names !== false) sp.push(txS("axx" + key, F.R - u * .62, ay - u * .5, "x", { fs:fs * 1.15, c:COL.line, cls:"mt it", o:op, fix:true, z:2 }), txS("axy" + key, ax + u * .62, F.y + u * .95, "y", { fs:fs * 1.15, c:COL.line, cls:"mt it", o:op, fix:true, z:2 }));
  }
  /* the places round a point for its name, the side away from the picture first */
  const DIR8 = [[1, -1], [1, 0], [1, 1], [0, 1], [-1, 1], [-1, 0], [-1, -1], [0, -1]].map(d => { const l = Math.hypot(d[0], d[1]); return [d[0] / l, d[1] / l]; });
  function roundP(P, w, fs, r, off){
    const l = Math.hypot(off[0], off[1]) || 1, a = [off[0] / l, off[1] / l], g0 = r + fs * .24;
    /* the second time round is one row further out: only for a place where every near one is taken */
    return [0, 1].flatMap(k => DIR8.map(d => { const g = g0 + k * fs * 1.1; return { x:P[0] + d[0] * (Math.abs(d[0]) > .9 ? 1 : Math.abs(d[0]) > .1 ? 1.2 : 0) * g + Math.sign(Math.abs(d[0]) > .1 ? d[0] : 0) * w / 2, y:P[1] + d[1] * (Math.abs(d[1]) > .9 ? 1 : 1.2) * (g + fs * .42) + fs * .34, pen:(1 - d[0] * a[0] - d[1] * a[1]) * 5 + k * 30 }; })).sort((p, q) => p.pen - q.pen);
  }
  function ptS(sp, key, F, p, o){
    o = o || {}; const u = G.u, P = F.P(p), r = o.r || u * .34, fs = o.fs || u * 1.02, op = o.o == null ? 1 : o.o, h = o.h != null ? o.h : o.n;
    sp.push(dotS(key, P, o.c || COL.ink, r, { z:o.z || 4, o:op }));
    if(h){ const C = roundP(P, txW(h, fs, o.cls), fs, r + (o.gap || 0), o.off || [0, -1]), t = Object.assign({ fs, c:o.c || COL.ink, o:op * (o.lo == null ? 1 : o.lo), pri:o.pri || 7, alts:C.slice(1), z:4 }, o.cls ? { cls:o.cls } : {}); sp.push(txS(key + "t", C[0].x, C[0].y, h, t)); }
  }
  const intS = (sp, key, F, p, q, o) => sp.push(plS(key, [F.P(p), F.P(q)], (o && o.c) || COL.line, Object.assign({ sw:Math.max(3.6, G.u * .24), z:2 }, o || {})));
  function triS(sp, key, F, p, q, o){
    o = o || {}; const u = G.u, A = F.P(p), B = F.P(q), C = F.P([q[0], p[1]]), c = o.c || COL.step, op = o.o == null ? 1 : o.o, fs = o.fs || u * .98, sw = o.sw || Math.max(2.6, u * .17), w = Math.abs(C[0] - A[0]), h = Math.abs(C[1] - B[1]), oy = C[1] >= B[1] ? 1 : -1, ox = C[0] >= A[0] ? 1 : -1, pri = o.pri || 6, m = Math.min(u * .58, w * .26, h * .26), t = o.t == null ? 1 : o.t, tx = clamp(t / .5, 0, 1), ty = clamp((t - .46) / .46, 0, 1), fx = t < 1 ? { fi:[0, .01] } : {}, lo = (a, b) => op * (t < 1 ? seg(t, a, b) : 1);
    if(o.fill !== false && w > 1 && h > 1) sp.push(Object.assign(pgS(key + "f", [A, C, B], { fill:o.fillc || (c === COL.step ? COL.stepF : c + "20"), o:lo(.85, 1), z:1 }), fx));
    if(w > .5 && tx > 0) sp.push(lnS(key + "x", A, lerp2(A, C, tx), c, Object.assign({ sw, o:op, z:2, dash:o.dash, hide:{ x0:Math.min(A[0], C[0]), x1:Math.max(A[0], C[0]), y0:C[1] - 3, y1:C[1] + 3 } }, fx))); if(h > .5 && ty > 0) sp.push(lnS(key + "y", C, lerp2(C, B, ty), c, Object.assign({ sw, o:op, z:2, dash:o.dash, hide:{ x0:C[0] - 3, x1:C[0] + 3, y0:Math.min(C[1], B[1]), y1:Math.max(C[1], B[1]) } }, fx)));
    if(o.mark !== false && m > 3) sp.push(plS(key + "m", [[C[0] - ox * m, C[1]], [C[0] - ox * m, C[1] - oy * m], [C[0], C[1] - oy * m]], c, Object.assign({ sw:1.8, o:lo(.85, 1), z:2, soft:true }, fx)));
    if(o.ax && w > 1){ const x = (A[0] + C[0]) / 2, y0 = C[1] + fs * .34, y = t => y0 + oy * fs * t; sp.push(txS(key + "a", x, y(.78), o.ax, { ...fx, fs, c, o:lo(.34, .5), pri, alts:[{ x, y:y(-.78), pen:4 }, { x, y:y(1.75), pen:3 }, { x:x - ox * w * .25, y:y(.78), pen:3 }, { x:x + ox * w * .25, y:y(.78), pen:3 }, { x, y:y(-1.7), pen:7 }] })); }
    if(o.ay && h > 1){ const W = txW(o.ay, fs), y = (C[1] + B[1]) / 2 + fs * .34, x = t => C[0] + ox * (W / 2 + fs * t); sp.push(txS(key + "b", x(.42), y, o.ay, { ...fx, fs, c, o:lo(.8, .95), pri, alts:[{ x:x(.42), y:y - fs * 1.1, pen:2 }, { x:x(.42), y:y + fs * 1.1, pen:2 }, { x:C[0] - ox * (W / 2 + fs * .42), y, pen:4 }, { x:x(1.3), y, pen:3 }, { x:C[0] - ox * (W / 2 + fs * .42), y:y + oy * fs * 1.1, pen:6 }, { x:x(.42), y:y - fs * 2.2, pen:5 }, { x:x(.42), y:y + fs * 2.2, pen:5 }, { x:C[0] - ox * (W / 2 + fs * .42), y:y - fs * 2.2, pen:7 }, { x:C[0] - ox * (W / 2 + fs * .42), y:y + fs * 2.2, pen:7 }, { x:C[0], y:B[1] - oy * fs * .9 + fs * .34, pen:8 }] })); }
  }
  /* something marked on an axis, on a small coloured label: i = 0 the x-axis, 1 the y-axis; opp = on the other side from the numbers; away = which way to step (1 right or down, -1) */
  function chipS(sp, key, F, i, v, tx, c, o){
    o = o || {}; const u = G.u, { ax, ay, fs } = axAt(F), f = fs * 1.06, w = txW(tx, f), P = i ? F.Y(v) : F.X(v);
    if(v === 0){ const z = (F.zero || (F.zero = {})), k = tx + c; if(z[k] && z[k] !== key) return; z[k] = key; }   // both are the origin: one mark is enough
    /* beside the other axis, or where another mark is already, it steps to one side */
    const near = Math.abs(P - (i ? ay : ax)) < u * .9, n = o.away || (o.opp ? -1 : 1), st = i ? u * .7 : w / 2 + u * .32, X = i ? ax + (o.opp ? 1 : -1) * (u * .46 + w / 2) : P, Y = i ? P + f * .35 : o.opp ? ay - u * .52 : ay + fs * 1.2, used = F.used || (F.used = {});
    const at = (near ? [n, -n, 2 * n, -2 * n] : [0, n, -n, 2 * n]).map(z => ({ x:i ? X : X + z * st, y:i ? Y + z * st : Y })).concat([{ x:i ? 2 * ax - X : X, y:i ? Y : o.opp ? ay + fs * 1.2 : ay - u * .52 }]), bx = p => ({ x0:p.x - w / 2 - f * .3, x1:p.x + w / 2 + f * .3, y0:p.y - f * .95, y1:p.y + f * .3 }), c0 = at.find(p => !Object.keys(used).some(q => q !== key && hitB(used[q], bx(p)))) || at[0]; used[key] = bx(c0);
    sp.push(txS(key, c0.x, c0.y, tx, Object.assign({ fs:f, c:"#fff", bg:c, own:true, fix:true, z:4 }, o.s || {})));
  }
  /* the end of a line of gradient m from p, going right (dir 1) or left, at the edge of the plane */
  function rayEnd(F, p, m, dir, pad){
    pad = (pad == null ? G.u * .5 : pad) / F.s; const x = dir > 0 ? F.x1 - pad : F.x0 + pad; let t = Math.abs(x - p[0]); const dy = m * dir, lim = dy > 0 ? F.y1 - pad - p[1] : p[1] - F.y0 - pad; if(Math.abs(dy) > 1e-9) t = Math.min(t, lim / Math.abs(dy)); return [p[0] + dir * t, p[1] + dy * t];
  }
  /* a circle, only the part of it that is on the plane: c the centre, r in units */
  function ringS(sp, key, F, c, r, col, o){
    const N = 180; let h = "", on = false; for(let i = 0; i <= N; i++){ const a = i / N * 2 * Math.PI, x = F.X(c[0] + r * Math.cos(a)), y = F.Y(c[1] + r * Math.sin(a)), z = x > F.x + 2 && x < F.R - 2 && y > F.y + 2 && y < F.B - 2; if(z) h += `${on ? "L" : "M"}${f1(x)} ${f1(y)}`; on = z; }
    if(h) sp.push(rawS(key, `<path d="${h}" fill="none" stroke="${col}" stroke-width="2.6" stroke-dasharray="7 6"/>`, Object.assign({ z:1 }, o || {})));
  }
  const snapP = (F, p, g) => { g = g || 1; return [r6(Math.round(F.ix(p[0]) / g) * g), r6(Math.round(F.iy(p[1]) / g) * g)]; };


  /* ================= relate/lines.js: straight lines, their equations and their steps (shared by the Linear and Non-linear series) =================
     After util.js, bits.js, stage.js, graph.js and plane.js.
     A line is { m, c } for y = mx + c, or { k } for the upright line x = k. m, c and k are fractions from rat().
       LN(m, c) · UP(k) · yOf(L, x) · toR(v) a number as a fraction · sameL(A, B)
       eqH(L, o) its equation as HTML, eqT(L, o) the same for the board.  o = { col: start blue and step orange, flip: c + mx, y:"F", x:"C" }
       subH(L, x) the equation with a number put in for x: 2 × 3 + 1
       readL("y = 2x − 3") → { L } or { err }   also y = 5 − 2x, y = 2/3 x + 1, x = 4, x + y = 10
       clipL(F, L, pad) its two ends on the plot (board points) · lineS(sp, key, F, L, c, o) draws it.  o = { t: how much, from: the x it grows from, x1: the x it stops at, sw, dash, o }
       eqLabS(sp, key, F, L, words, c, o) its equation beside it · stairS(sp, key, F, L, x0, n, o) n steps from x0: across dx, then up.  o = { dx, t, ax, ay words, all: a label on every step }
       crossOf(A, B) where two lines meet, or null */
  const toR = v => typeof v === "object" ? v : rat(v, 1);
  const LN = (m, c) => ({ m:toR(m), c:toR(c) }), UP = k => ({ k:toR(k) });
  const yOf = (L, x) => r6(L.m.v * x + L.c.v), eqR = (a, b) => !!a && !!b && a.n === b.n && a.d === b.d;
  const sameL = (A, B) => A.k || B.k ? eqR(A.k, B.k) : eqR(A.m, B.m) && eqR(A.c, B.c);
  const numH = r => r.d === 1 || r.d > 12 || asDec(r) ? decS(Math.abs(r.v)) : FR(vs(Math.abs(r.n)), vs(r.d)), numT = r => ratT(absR(r));
  /* the parts of an equation, written for the board or as HTML */
  function eqParts(L, o, W){
    o = o || {}; const X = W.v(o.x || "x"), Y = W.v(o.y || "y"), st = s => o.col ? W.start(s) : s, sp = s => o.col ? W.step(s) : s, eq = o.eq || " = ";
    if(L.k) return X + eq + st((L.k.n < 0 ? MINUS : "") + W.n(L.k)); const m = L.m, c = L.c, neg = m.n < 0, a = absR(m), mx = (s => a.v === 1 ? s + X : sp(W.n(a)) + X);
    if(m.n === 0) return Y + eq + st((c.n < 0 ? MINUS : "") + W.n(c));
    const M1 = a.v === 1 ? (o.col && neg ? W.step(MINUS) : neg ? MINUS : "") + X : (o.col ? W.step((neg ? MINUS : "") + W.n(a)) : (neg ? MINUS : "") + W.n(a)) + X;
    if(c.n === 0) return Y + eq + M1;
    if(o.flip) return Y + eq + st((c.n < 0 ? MINUS : "") + W.n(c)) + ` ${neg ? MINUS : "+"} ` + mx("");
    return Y + eq + M1 + (o.col ? W.start(` ${c.n < 0 ? MINUS : "+"} ${W.n(c)}`) : ` ${c.n < 0 ? MINUS : "+"} ${W.n(c)}`);
  }
  const WH = { v:t => LV(t), n:numH, start:s => `<span class="cStart">${s}</span>`, step:s => `<span class="cStep">${s}</span>` }, WT = { v:t => `~${t}~`, n:numT, start:s => `[b]${s}[/]`, step:s => `[o]${s}[/]` };
  const eqH = (L, o) => `<span class="nw eqn">${eqParts(L, o, WH)}</span>`, eqT = (L, o) => eqParts(L, o, WT);
  const subH = (L, x, o) => { const v = vs(x), t = x < 0 ? `(${v})` : v, m = L.m, c = L.c; return `<span class="nw">${m.n === 0 ? "" : `${m.n < 0 ? MINUS : ""}${Math.abs(m.v) === 1 ? "" : numH(m) + " × "}${Math.abs(m.v) === 1 && m.n < 0 && x < 0 ? t : Math.abs(m.v) === 1 ? v : t}`}${c.n === 0 ? "" : ` ${c.n < 0 ? MINUS : "+"} ${numH(c)}`}</span>`; };
  /* an equation typed by hand: both sides are turned into a·x + b·y + c */
  function readL(t){
    const bad = { err:"Type an equation such as y = 2x − 3." }; let s = String(t).toLowerCase().replace(/[\u2212\u2013\u2014]/g, "-").replace(/[×·*]/g, "").replace(/÷/g, "/").replace(/\s+/g, "").replace(/½/g, "1/2").replace(/¼/g, "1/4").replace(/¾/g, "3/4").replace(/⅓/g, "1/3").replace(/⅔/g, "2/3");
    if(!/[=]/.test(s)) s = "y=" + s; const two = s.split("="); if(two.length !== 2 || !two[0] || !two[1]) return bad;
    const side = z => { const T = z.replace(/\(([^()]*)\)/g, "$1").match(/[+-]?[^+-]+/g); if(!T || T.join("") !== z.replace(/[()]/g, "")) return null; const r = [0, 0, 0]; for(const q of T){ const m = q.match(/^([+-]?)(\d*\.?\d*)(?:\/(\d+))?([xy]?)(?:\/(\d+))?$/); if(!m || (!m[2] && !m[4]) || m[2] === "." || (m[3] && !m[2])) return null; const den = (m[3] ? +m[3] : 1) * (m[5] ? +m[5] : 1); if(!den) return null; r[m[4] === "x" ? 0 : m[4] === "y" ? 1 : 2] += (m[1] === "-" ? -1 : 1) * (m[2] ? +m[2] : 1) / den; } return r; };
    const A = side(two[0]), B = side(two[1]); if(!A || !B) return /[a-wz]|\^|²/.test(s) ? { err:"Use x and y only, with no powers." } : bad; const a = A[0] - B[0], b = A[1] - B[1], c = A[2] - B[2], fx = v => { for(let d = 1; d <= 60; d++) if(Math.abs(v * d - Math.round(v * d)) < 1e-9) return rat(Math.round(v * d), d); return rat(r6(v), 1); };
    if(Math.abs(b) < 1e-12) return Math.abs(a) < 1e-12 ? bad : { L:{ k:fx(-c / a) } }; return { L:{ m:fx(-a / b), c:fx(-c / b) } };
  }
  function clipL(F, L, pad){
    const p = pad == null ? 4 : pad, x0 = F.x + p, x1 = F.R - p, y0 = F.y + p, y1 = F.B - p;
    if(L.k){ const X = F.X(L.k.v); return X < x0 || X > x1 ? null : [[X, y1], [X, y0]]; }
    const A = [F.X(F.x0), F.Y(L.m.v * F.x0 + L.c.v)], B = [F.X(F.x1), F.Y(L.m.v * F.x1 + L.c.v)], dx = B[0] - A[0], dy = B[1] - A[1]; let a = 0, b = 1;
    for(const [d, q, lo, hi] of [[dx, A[0], x0, x1], [dy, A[1], y0, y1]]){ if(Math.abs(d) < 1e-9){ if(q < lo || q > hi) return null; continue; } let s = (lo - q) / d, t = (hi - q) / d; if(s > t) [s, t] = [t, s]; a = Math.max(a, s); b = Math.min(b, t); if(a >= b) return null; }
    return [[A[0] + dx * a, A[1] + dy * a], [A[0] + dx * b, A[1] + dy * b]];
  }
  function lineS(sp, key, F, L, c, o){
    o = o || {}; const E = clipL(F, L, o.pad); if(!E) return null; let [p, q] = E; if(o.x1 != null && F.X(o.x1) < Math.max(p[0], q[0])){ const z = F.P([o.x1, yOf(L, o.x1)]); if(q[0] >= p[0]) q = z; else p = z; } const t = o.t == null ? 1 : o.t; if(t <= 0) return E;
    if(t < 1){ const x = o.from == null ? 0 : o.from, m = L.k ? [F.X(L.k.v), F.Y(x)] : F.P([x, L.m.v * x + L.c.v]), g = L.k ? 1 : 0, z = clamp((m[g] - p[g]) / ((q[g] - p[g]) || 1), 0, 1), M = lerp2(p, q, z); p = lerp2(M, p, t); q = lerp2(M, q, t); }
    sp.push(Object.assign(plS(key, [p, q], c || COL.teal, { sw:o.sw || Math.max(3.4, G.u * .23), z:o.z || 2, dash:o.dash, o:o.o == null ? 1 : o.o, soft:o.soft }), t < 1 ? { fi:[0, .01] } : {})); return E;
  }
  /* the words beside a line: near one of its ends first, then further along, on either side of it */
  function eqLabS(sp, key, F, L, h, c, o){
    o = o || {}; const E = clipL(F, L, o.pad == null ? 4 : o.pad); if(!E) return; const u = G.u, fs = o.fs || u * 1.02, w = txW(h, fs), d = dist(E[0], E[1]) || 1, v = [(E[1][0] - E[0][0]) / d, (E[1][1] - E[0][1]) / d], n = [v[1], -v[0]], at = o.at || [.93, .84, .74, .1, .2, .62, .32, .5], C = [];
    at.forEach((z, i) => [1, -1].forEach(s => { const r = Math.abs(n[0]) * w / 2 + Math.abs(n[1]) * fs * .5 + u * .42, P = lerp2(E[0], E[1], z), x = P[0] + n[0] * s * r, y = P[1] + n[1] * s * r + fs * .33; C.push({ x, y, pen:i * 1.6 + (s === (o.side || 1) ? 0 : .7) + (x - w / 2 < F.x + 4 || x + w / 2 > F.R - 4 || y - fs < F.y || y > F.B - 3 ? 60 : 0) }); }));
    C.sort((a, b) => a.pen - b.pen); sp.push(txS(key, C[0].x, C[0].y, h, Object.assign({ fs, c:c || COL.tealD, pri:o.pri || 5, o:o.o == null ? 1 : o.o, alts:C.slice(1), z:3 }, o.fx || {})));
  }
  function stairS(sp, key, F, L, x0, n, o){
    o = o || {}; const u = G.u, dx = o.dx || 1, t = o.t == null ? 1 : o.t, op = o.o == null ? 1 : o.o, c = o.c || COL.step, sw = o.sw || Math.max(2.2, u * .15), fs = o.fs || u * .92, m = L.m.v, w = 1 / n, fx = t < 1 ? { fi:[0, .01] } : {};
    for(let i = 0; i < n; i++){
      const z = clamp((t - i * w) / w, 0, 1); if(z <= 0) break; const a = x0 + i * dx, y = m * a + L.c.v, P = F.P([a, y]), Q = F.P([a + dx, y]), R = F.P([a + dx, y + m * dx]), p1 = seg(z, 0, .45), p2 = seg(z, .45, .9);
      sp.push(Object.assign(plS(key + i, p2 > 0 ? [P, Q, lerp2(Q, R, p2)] : [P, lerp2(P, Q, p1)], c, { sw, o:op, z:2, soft:true }), fx));
      const up = R[1] <= Q[1], room = Math.abs(R[1] - Q[1]), on = o.all || i === (o.on == null ? 0 : o.on);
      if(on && o.ay && z >= .9){ const W = txW(o.ay, fs), y0 = (Q[1] + R[1]) / 2 + fs * .34, sx = Math.sign(dx) || 1; if(!o.all || room > fs * .8 || i === 0) sp.push(txS(key + "b" + i, Q[0] + sx * (W / 2 + fs * .34), y0, o.ay, Object.assign({ fs, c, o:op, pri:o.pri || 6, alts:[{ x:Q[0] + sx * (W / 2 + fs * .34), y:y0 + (up ? 1 : -1) * fs * .8, pen:2 }, { x:Q[0] - sx * (W / 2 + fs * .34), y:y0, pen:6 }, { x:Q[0] + sx * (W / 2 + fs * .9), y:y0 + (up ? 1 : -1) * fs * 1.3, pen:4 }, { x:Q[0] + sx * (W / 2 + fs * .34), y:y0 - (up ? 1 : -1) * fs, pen:5 }] }, fx))); }
      if(on && o.ax && z >= .45 && (!o.all || i === 0)) sp.push(txS(key + "a" + i, (P[0] + Q[0]) / 2, up ? P[1] + fs * 1.02 : P[1] - fs * .42, o.ax, Object.assign({ fs, c, o:op, pri:o.pri || 6, alts:[{ x:(P[0] + Q[0]) / 2, y:up ? P[1] - fs * .4 : P[1] + fs * 1.02, pen:3 }, { x:(P[0] + Q[0]) / 2, y:up ? P[1] + fs * 2 : P[1] - fs * 1.5, pen:4 }] }, fx)));
    }
  }
  function crossOf(A, B){ if(A.k && B.k) return null; if(A.k) return [A.k.v, yOf(B, A.k.v)]; if(B.k) return [B.k.v, yOf(A, B.k.v)]; if(Math.abs(A.m.v - B.m.v) < 1e-12) return null; const x = (B.c.v - A.c.v) / (A.m.v - B.m.v); return [r6(x), r6(A.m.v * x + A.c.v)]; }


  /* ================= relate/forms.js: a straight line in any form (shared by the Linear and Non-linear series) =================
     After lines.js. A line is { m, c } or { k }, as in lines.js; a general form is { a, b, c } for ax + by + c = 0, in whole numbers.
       sumH / sumT([[number, "x"], [number, "y"], [number, ""]])   a sum written properly: 3x − 2y + 5 (HTML, or for the board)
       genOf(L) → { a, b, c } with no common factor and a positive x-term (a positive y-term when there is no x)   lineOf(g) → the line   scaleG(g, k)
       genH / genT(g, { eq:true })   3x + 2y − 24 = 0, or with eq 3x + 2y = 24
       pgH / pgT(m, p, { raw, col })   the point–gradient form y − 14 = −2(x − 3).  raw keeps the brackets round a negative: y − (−2) = 3(x − (−1)).  col: the point purple, the gradient orange
       formH / formT(f, L, p, o)   the line in form f: "gi" y = mx + c, "pg" point–gradient from p, "gen" general
       tidyRows(m, p)   from the point–gradient form to y = mx + c, a line of working at a time (HTML)
       toGenRows(L)   from y = mx + c to general form · fromGenRows(g) from general form to y = mx + c
       perpR(m) the perpendicular gradient · thruL(m, p) the line through p · xIntOf(L), cR(L) its intercepts as fractions, or null
       readAny("3x + 2y = 24") → { L, g } or { err }   any form, brackets and fractions too: y − 1 = 2/3(x + 4), x = 3, (y − 1)/2 = x */
  /* on the board a fraction is one small slanted fraction, never a mixed number in front of x: ³⁄₂x, not 1½x */
  const SUPD = "\u2070\u00b9\u00b2\u00b3\u2074\u2075\u2076\u2077\u2078\u2079", digW = (n, S) => String(n).split("").map(d => S ? S[+d] : String.fromCharCode(0x2080 + +d)).join("");
  WT.n = r => r.d === 1 || r.d > 12 || asDec(r) ? numT(r) : VF[Math.abs(r.n) + "/" + r.d] || digW(Math.abs(r.n), SUPD) + "\u2044" + digW(r.d);
  const fracT = r => (r.n < 0 ? MINUS : "") + WT.n(absR(r));
  const mulR = (a, b) => rat(a.n * b.n, a.d * b.d), addR = (a, b) => rat(a.n * b.d + b.n * a.d, a.d * b.d), negR = a => rat(-a.n, a.d), subR = (a, b) => addR(a, negR(b));
  const perpR = m => m.n === 0 ? null : rat(-m.d, m.n), thruL = (m, p) => ({ m, c:subR(toR(p[1]), mulR(m, toR(p[0]))) });
  const xIntOf = L => L.k ? L.k : L.m.n === 0 ? null : rat(-L.c.n * L.m.d, L.c.d * L.m.n), cR = L => L.k ? null : L.c;
  function sumW(T, W, o){
    o = o || {}; let h = "";
    T.forEach(([v, x], i) => { const r = toR(v); if(r.n === 0) return; const a = absR(r), t = (x && a.v === 1 ? "" : W.n(a)) + (x ? W.v(x) : ""), s = o.wrap && o.wrap[i] ? o.wrap[i](t) : t; h += h ? ` ${r.n < 0 ? MINUS : "+"} ${s}` : (r.n < 0 ? MINUS : "") + s; });
    return h || "0";
  }
  const nwE = h => `<span class="nw eqn">${h}</span>`, sumH = (T, o) => sumW(T, WH, o), sumT = (T, o) => sumW(T, WT, o);
  const lcm = (a, b) => a / gcd(a, b) * b;
  function genOf(L){
    let g; if(L.k) g = [L.k.d, 0, -L.k.n]; else { const D = lcm(L.m.d, L.c.d); g = [L.m.n * D / L.m.d, -D, L.c.n * D / L.c.d]; }
    const z = gcd(gcd(Math.abs(g[0]), Math.abs(g[1])), Math.abs(g[2])) || 1, s = g[0] < 0 || g[0] === 0 && g[1] < 0 ? -1 : 1, q = g.map(v => { const w = s * v / z; return w === 0 ? 0 : w; }); return { a:q[0], b:q[1], c:q[2] };
  }
  const lineOf = g => g.b === 0 ? { k:rat(-g.c, g.a) } : { m:rat(-g.a, g.b), c:rat(-g.c, g.b) }, scaleG = (g, k) => ({ a:g.a * k, b:g.b * k, c:g.c * k });
  const genW = (g, o, W) => o && o.eq ? sumW([[g.a, "x"], [g.b, "y"]], W) + " = " + ((-g.c < 0 ? MINUS : "") + W.n(absR(toR(g.c)))) : sumW([[g.a, "x"], [g.b, "y"], [g.c, ""]], W) + " = 0";
  const genH = (g, o) => nwE(genW(g, o, WH)), genT = (g, o) => genW(g, o, WT);
  /* the point–gradient form. P is the wrapper for the point's numbers (purple) */
  function pgW(m, p, o, W, P){
    o = o || {}; const pu = s => o.col ? P(s) : s, st = s => o.col ? W.step(s) : s, neg = m.n < 0, a = absR(m), X = W.v("x"), Y = W.v("y");
    const sh = (v, t) => { const r = toR(v); if(r.n === 0 && !o.raw) return t; return o.raw && r.n < 0 ? `${t} ${MINUS} (${pu(MINUS + W.n(absR(r)))})` : `${t} ${r.n < 0 ? "+" : MINUS} ${pu(W.n(absR(r)))}`; };
    const l = sh(p[1], Y), r = sh(p[0], X); if(m.n === 0) return `${l} = 0`; const k = a.v === 1 ? (neg ? st(MINUS) : "") : st((neg ? MINUS : "") + W.n(a));
    return `${l} = ${k}${r === X || !k ? r : `(${r})`}`;
  }
  const PWH = s => `<span class="cTimes">${s}</span>`, PWT = s => `[p]${s}[/]`, pgH = (m, p, o) => nwE(pgW(m, p, o, WH, PWH)), pgT = (m, p, o) => pgW(m, p, o, WT, PWT);
  const formH = (f, L, p, o) => f === "gi" || L.k && f !== "gen" ? eqH(L, o) : f === "pg" ? pgH(L.m, p, o) : genH(genOf(L), o), formT = (f, L, p, o) => f === "gi" || L.k && f !== "gen" ? eqT(L, o) : f === "pg" ? pgT(L.m, p, o) : genT(genOf(L), o);
  function tidyRows(m, p, o){
    const L = thruL(m, p), y0 = toR(p[1]), mx = negR(mulR(m, toR(p[0]))), R = [pgH(m, p, o)], left = sumH([[1, "y"], [negR(y0), ""]]);
    if(m.n !== 0 && y0.n !== 0 && mx.n !== 0 && Math.abs(m.v) !== 1 || m.v === -1 && y0.n !== 0 && mx.n !== 0) R.push(nwE(`${left} = ${sumH([[m, "x"], [mx, ""]])}`));
    R.push(eqH(L, { col:o && o.end })); return R;
  }
  function toGenRows(L){
    const g = genOf(L), R = [eqH(L)]; if(L.k){ R.push(genH(g)); return R; } const D = lcm(L.m.d, L.c.d); if(D > 1) R.push(nwE(`${sumH([[D, "y"]])} = ${sumH([[L.m.n * D / L.m.d, "x"], [L.c.n * D / L.c.d, ""]])}`)); R.push(genH(g)); return R;
  }
  function fromGenRows(g){
    const R = [genH(g)], s = g.b < 0 ? 1 : -1, b = Math.abs(g.b); if(!g.b){ R.push(eqH(lineOf(g))); return R; } if(b > 1) R.push(nwE(`${sumH([[b, "y"]])} = ${sumH([[s * g.a, "x"], [s * g.c, ""]])}`)); R.push(eqH(lineOf(g))); return R;
  }
  /* an equation typed by hand, in any form: each side becomes a·x + b·y + c */
  function readAny(t){
    const bad = { err:"Type an equation such as 3x + 2y = 24, or y − 1 = 2(x − 3)." }, pw = { err:"Use x and y only, with no powers." };
    let s = String(t).toLowerCase().replace(/[\u2212\u2013\u2014]/g, "-").replace(/[×·]/g, "*").replace(/÷/g, "/").replace(/½/g, "(1/2)").replace(/⅓/g, "(1/3)").replace(/⅔/g, "(2/3)").replace(/¼/g, "(1/4)").replace(/¾/g, "(3/4)").replace(/[[{]/g, "(").replace(/[\]}]/g, ")");
    if(/\d\s+\d/.test(s)) return bad; s = s.replace(/\s+/g, ""); if(!s) return bad; if(/[a-wz]|\^|²/.test(s)) return pw; if(!s.includes("=")){ if(s.includes("y")) return { err:"There is no = sign. Type an equation such as 3x + 2y = 24." }; s = "y=" + s; } const two = s.split("="); if(two.length !== 2 || !two[0] || !two[1]) return bad;
    let powErr = false;
    const parse = src => {
      const K = src.match(/\d+\.?\d*|\.\d+|[xy()+\-*/]/g); if(!K || K.join("") !== src) return null; let i = 0;
      const expr = () => { let sg = 1; while(K[i] === "+" || K[i] === "-"){ if(K[i] === "-") sg = -sg; i++; } let v = term(); if(!v) return null; v = v.map(z => z * sg); while(K[i] === "+" || K[i] === "-"){ const o = K[i++] === "-" ? -1 : 1, w = term(); if(!w) return null; v = v.map((z, j) => z + o * w[j]); } return v; };
      const term = () => { let v = fac(); if(!v) return null; while(i < K.length && K[i] !== "+" && K[i] !== "-" && K[i] !== ")"){ let op = "*"; if(K[i] === "*" || K[i] === "/") op = K[i++]; const w = fac(); if(!w) return null; const kc = z => !z[0] && !z[1]; if(op === "/"){ if(!kc(w)){ powErr = true; return null; } if(!w[2]) return null; v = v.map(z => z / w[2]); } else if(kc(w)) v = v.map(z => z * w[2]); else if(kc(v)){ const q = v[2]; v = w.map(z => z * q); } else { powErr = true; return null; } } return v; };
      const fac = () => { const t = K[i]; if(t == null) return null; if(t === "-"){ i++; const v = fac(); return v && v.map(z => -z); } if(t === "("){ i++; const v = expr(); if(!v || K[i] !== ")") return null; i++; return v; } if(t === "x" || t === "y"){ i++; return t === "x" ? [1, 0, 0] : [0, 1, 0]; } if(/^[\d.]/.test(t)){ i++; return [0, 0, +t]; } return null; };
      const v = expr(); return v && i === K.length ? v : null;
    };
    const A = parse(two[0]), B = parse(two[1]); if(!A || !B) return powErr ? pw : bad;
    const a = r6(A[0] - B[0]), b = r6(A[1] - B[1]), c = r6(A[2] - B[2]), fx = v => { for(let d = 1; d <= 120; d++) if(Math.abs(v * d - Math.round(v * d)) < 1e-4 / 60 * d + 1e-9) return rat(Math.round(v * d), d); return rat(Math.round(v * 1000), 1000); };
    if(Math.abs(a) < 1e-9 && Math.abs(b) < 1e-9) return { err:"That has no x and no y left in it. Type the equation of a line." };
    const L = Math.abs(b) < 1e-9 ? { k:fx(-(A[2] - B[2]) / (A[0] - B[0])) } : { m:fx(-(A[0] - B[0]) / (A[1] - B[1])), c:fx(-(A[2] - B[2]) / (A[1] - B[1])) };
    return { L, g:{ a, b, c } };
  }


  /* ================= relate/steps.js: what a tool's steps, pictures and cards have in common (shared by the Linear and Non-linear series) =================
     After stage.js, graph.js, bits.js and bars.js. The tool sets const REVEAL = [ids]: the questions whose answer moves in on the board.
       words      shufBy(q, choices, salt) mixes the choices, the same way each time for one question · verdict(id, words, ok) " You said …" for a held prediction · EQ an equation as HTML
       tables     cmpT(heads, rows, on) columns side by side · grows([[step, rows] …], f) a table in the record that gets longer · told(id) that question has been answered · doneS(id) that step has finished
       answers    rv(k, id) from 0 to 1 while the answer to a question moves in (ask.ms: how long that takes) · onVote, runStep (stage.js calls them)
       pictures   liveOn (the last step, Explore, and any step with hands:true: things on the board can be moved and the picture is drawn again each time) · lw how thick a graph is · plotAt(k, window, o) the room for a graph on step k · leftM room for the numbers up the side · curveS a curve
       cards      met(…) See also · stepr a number with − and + · gBtn the grapher's button */
  /* the choices keep their order for one question, and it is not always the right one first */
  function shufBy(q, a, salt){ let h = 7; for(const ch of qSig(q) + (salt || "")) h = (h * 31 + ch.charCodeAt(0)) >>> 0; const b = a.slice(); for(let i = b.length - 1; i > 0; i--){ h = (h * 1103515245 + 12345) >>> 0; const j = (h >>> 8) % (i + 1); [b[i], b[j]] = [b[j], b[i]]; } return b; }
  const verdict = (id, words, ok) => { const v = S.votes[id]; return v == null || !words[v] ? "" : ` You said ${words[v]}. ${v === ok ? "Yes." : "Look again."}`; };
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


  /* =====================================================================
     THE STEPS
     ===================================================================== */
  const x_ = LV("x"), y_ = LV("y"), m_ = LV("m"), k_ = LV("k"), eq = h => `<span class="nw eqn">${h}</span>`, BL = x => `<b class="cL">${x}</b>`, NO = x => `<b class="cN">${x}</b>`, nw = h => `<span class="nw">${h}</span>`;
  /* a point in a sentence: never split over two lines */
  const PB = p => PT(p).replace(", ", ",\u00a0"), PNB = (n, p) => PN(n, p).replace(", ", ",\u00a0"), Pt = p => `<b class="nw cTimes">${PT(p)}</b>`, uniq = o => o.filter((x, i, A) => A.findIndex(y => y[1] === x[1]) === i);
  const NW = { right:"right-angled", isosceles:"isosceles", equilateral:"equilateral" }, isN = n => NW[n] || (n ? "a " + n : "a quadrilateral with no special name"), listOr = a => a.length < 2 ? a.join("") : a.slice(0, -1).join(", ") + " or " + a[a.length - 1];
  /* a length: a whole number, or a root left as a root */
  const root = d => { const r = Math.sqrt(d); return isInt(r) ? Math.round(r) : 0; }, lenH = d => root(d) ? vs(root(d)) : RAD(vs(d)), mS = s => `${m_}<sub>${s}</sub>`;
  const minus = (a, b) => `${vs(a)} ${MINUS} ${neg(b)}`, plus = (a, b) => `${vs(a)} + ${neg(b)}`, half = v => vs(v);
  const gHm = g => g.up ? "none: upright" : ratH(g), gTm = g => g.up ? "none" : fracT(g);
  /* a measurement, worked out: with its formula, or just its value */
  function workM(z, id, full){
    const { t, s } = readM(id), [P, Q] = endsOf(z, s), dx = r6(Q[0] - P[0]), dy = r6(Q[1] - P[1]);
    if(t === "g"){ const g = gradP(P, Q), l = `${mS(s)} = `; if(g.up) return `${l}${FR(vs(dy), "0")}: no gradient, it is upright`; const f = FR(minus(Q[1], P[1]), minus(Q[0], P[0])); return full ? `${l}${f} = ${O(ratH(g))}` : `${l}${O(ratH(g))}`; }
    if(t === "l") return full ? `${nw(s)} = ${RAD(`${neg(dx)}<sup>2</sup> + ${neg(dy)}<sup>2</sup>`)} = ${BL(lenH(d2(P, Q)))}` : `${nw(s)} = ${BL(lenH(d2(P, Q)))}`;
    const M = midP(P, Q); return full ? `${nw(`(${FR(plus(P[0], Q[0]), "2")}, ${FR(plus(P[1], Q[1]), "2")})`)} ${nw(`= ${PU(ptH(M))}`)}` : `${PU(ptH(M))}`;
  }
  const ptH = p => PB(p), MW = { g:"gradient", l:"length", m:"midpoint" };
  /* what two measurements say together, and why */
  function factH(z, f){
    const v = s => lOf(z, s), g = s => gOf(z, s), n = f.t;
    if(f.k === "par") return [`${f.a} ${n ? "∥" : "∦"} ${f.b}`, g(f.a).up || g(f.b).up ? (n ? "both upright" : "only one is upright") : `${ratH(g(f.a))} ${n ? "=" : "≠"} ${ratH(g(f.b))}`];
    if(f.k === "eq" || f.k === "ad" || f.k === "de") return [`${f.a} ${n ? "=" : "≠"} ${f.b}`, `${lenH(v(f.a))} ${n ? "=" : "≠"} ${lenH(v(f.b))}`];
    if(f.k === "ra" && f.by === "p") return [`∠${f.v} ${n ? "=" : "≠"} 90°`, `${vs(v(f.a))} + ${vs(v(f.b))} ${n ? "=" : "≠"} ${vs(v(f.c))}`];
    if(f.k === "ra" || f.k === "dp"){ const a = g(f.a), b = g(f.b); return [f.k === "dp" ? `${f.a} ${n ? "⊥" : "is not ⊥ to"} ${f.b}` : `∠${f.v} ${n ? "=" : "≠"} 90°`, a.up || b.up ? (n ? "one upright, one level" : "one is upright, the other isn’t level") : `${ratH(a)} × ${b.n < 0 ? `(${ratH(b)})` : ratH(b)} ${n ? `= ${MINUS}1` : `= ${ratH(mulR(a, b))}`}`]; }
    return [n ? "AC and BD have the same midpoint" : "AC and BD have different midpoints", `${ptH(mOf(z, "AC"))} ${n ? "=" : "≠"} ${ptH(mOf(z, "BD"))}`];
  }
  /* of the angles that aren't right angles, the one at B first: it is the one on the board */
  const badRa = F => F.find(f => f.k === "ra" && !f.t && f.v === "B") || F.find(f => f.k === "ra" && !f.t);
  /* only the facts worth reading: in a triangle, Pythagoras is only about the longest side */
  function factsShown(z, E){ let F = factsOf(z, E); if(!isQ(z)){ const m = Math.max(...SIDES(z).map(s => lOf(z, s))); F = F.filter(f => !(f.k === "ra" && f.by === "p") || lOf(z, f.c) === m); if(F.some(f => f.k === "ra" && f.t)) F = F.filter(f => f.k !== "ra" || f.t); } else { const ra = F.filter(f => f.k === "ra"); if(ra.length > 2) F = F.filter(f => f.k !== "ra" || f === (badRa(ra) || ra[0])); const ad = F.filter(f => f.k === "ad" || f.k === "eq"); if(ad.length > 4 && ad.every(f => f.t)) F = F.filter(f => f.k !== "ad" && f.k !== "eq").concat([{ k:"all4", t:true }]); else if(ad.filter(f => f.k === "ad").length > 2){ const t = ad.filter(f => f.k === "ad" && f.t), n = ad.filter(f => f.k === "ad" && !f.t); F = F.filter(f => f.k !== "ad" || t.includes(f) || !t.length && f === n[0]); } } return F; }
  /* the evidence as a table: one row for each interval, one column for each kind of measurement; then what it says */
  function evT(z, E, o){
    o = o || {}; const I = INTS(z), kinds = ["g", "l", "m"].filter(t => E.some(e => e[0] === t)), rows = I.filter(s => E.some(e => e.slice(1) === s)); if(!E.length) return `<span class="ui" style="font-size:.7em;color:var(--muted);font-weight:800">Nothing checked yet</span>`;
    const val = (t, s) => { const id = t + s; if(!E.includes(id)) return ""; const nu = o.nu && o.nu.includes(id) ? " nu" : ""; return `<span class="${{ g:"cStep", l:"cL", m:"cTimes" }[t]}${nu}">${t === "g" ? (gOf(z, s).up ? "–" : ratH(gOf(z, s))) : t === "l" ? lenH(lOf(z, s)) : ptH(mOf(z, s))}</span>`; };
    return `<table class="cmp evM"><tr><th></th>${kinds.map(t => `<th class="${{ g:"cStep", l:"cL", m:"cTimes" }[t]}">${MW[t]}</th>`).join("")}</tr>${rows.map(s => `<tr><th>${s}</th>${kinds.map(t => `<td>${val(t, s)}</td>`).join("")}</tr>`).join("")}</table>`;
  }
  function factL(z, E){ const F = factsShown(z, E); return F.length ? `<div class="evT">${F.map(f => { const [a, b] = f.k === "all4" ? ["all four sides are equal", lenH(lOf(z, "AB"))] : factH(z, f); return `<div class="ft${f.t ? "" : " no"}"><b>${f.t ? "✓" : "✗"}</b> ${nw(a)}<small>${b}</small></div>`; }).join("")}</div>` : ""; }
  /* the family tree of quadrilaterals: proved, ruled out, or still possible */
  const TREE = { quadrilateral:[150, 12], trapezium:[78, 46], kite:[236, 63], parallelogram:[78, 80], rectangle:[42, 114], rhombus:[176, 114], square:[108, 148] }, TRL = [["quadrilateral", "trapezium"], ["quadrilateral", "kite"], ["trapezium", "parallelogram"], ["parallelogram", "rectangle"], ["parallelogram", "rhombus"], ["kite", "rhombus"], ["rectangle", "square"], ["rhombus", "square"]];
  function treeH(yes, no, claim){
    const st = n => n === "quadrilateral" || yes[n] ? 1 : no[n] ? -1 : 0, w = n => n.length * 6.6 + 18;
    return `<svg class="tree" viewBox="0 0 300 162" role="img" aria-label="${esc(NAMEQ.map(n => `${n}: ${st(n) > 0 ? "yes" : st(n) < 0 ? "no" : "not known"}`).join(", "))}">${TRL.map(([a, b]) => { const on = st(a) > 0 && st(b) > 0; return `<path d="M${TREE[a][0]} ${TREE[a][1] + 11}L${TREE[b][0]} ${TREE[b][1] - 11}" stroke="${on ? "#15803d" : "#cbd5e1"}" stroke-width="${on ? 2.6 : 1.5}"/>`; }).join("")}${Object.keys(TREE).map(n => { const s = st(n), [x, y] = TREE[n], W = w(n), c = s > 0 ? ["#dcfce7", "#15803d", "#166534"] : s < 0 ? ["#f8fafc", "#e2e8f0", "#94a3b8"] : ["#fff", "#94a3b8", "#334155"]; return `<rect x="${x - W / 2}" y="${y - 11}" width="${W}" height="22" rx="11" fill="${c[0]}" stroke="${n === claim ? "#db2777" : c[1]}" stroke-width="${n === claim ? 2.4 : 1.6}"${s === 0 ? ' stroke-dasharray="4 3"' : ""}/><text x="${x}" y="${y + 4}" font-size="11.500" text-anchor="middle" fill="${c[2]}"${s < 0 ? ' text-decoration="line-through"' : ""}>${n}</text>`; }).join("")}</svg>`;
  }
  const namesH = (yes, no) => `<div class="nms">${NAMET.map(n => `<span class="${yes[n] ? "y" : no[n] ? "n" : ""}">${yes[n] ? "✓ " : ""}${NW[n]}</span>`).join("")}</div>`;
  const famH = (z, I, c) => isQ(z) ? treeH(I.yes, I.no, c) : namesH(I.yes, I.no);
  /* a set of measurements in words: the gradients of AB and DC, and the length of AB */
  const setW = S => ["g", "m", "l"].map(t => [t, S.filter(e => e[0] === t).map(e => e.slice(1))]).filter(x => x[1].length).map(([t, a]) => `the ${MW[t]}${a.length > 1 ? "s" : ""} of ${listAnd(a)}`).join(", and "), CALC = n => `${n} ${n === 1 ? "calculation" : "calculations"}`;
  const oneKind = S => new Set(S.map(e => e[0])).size;

  /* ---------------- tab 1: is it really …? ---------------- */
  /* the order that checks are done in when the class doesn't choose */
  const DEF = {
    parallelogram:[["gAB", "gDC"], ["gBC", "gAD"]], rectangle:[["gAB", "gDC"], ["gBC", "gAD"]], rhombus:[["lAB", "lBC"], ["lDC", "lAD"]], square:[["lAB", "lBC"], ["lDC", "lAD"], ["gAB", "gBC"]], kite:[["lAB", "lAD"], ["lBC", "lDC"]], right:[["gAB", "gBC"], ["gAC"]], isosceles:[["lAB", "lAC"], ["lBC"]], equilateral:[["lAB", "lBC"], ["lAC"]], "":[["gAB", "gDC"], ["gBC", "gAD"], ["lAB", "lBC"], ["lDC", "lAD"]]
  };
  const goalT = (q, R) => q.kind === "what" ? I => I.yes[R.sp] && BELOW[R.sp].every(n => I.no[n]) : R.yes ? I => !!I.yes[q.claim] : I => !!I.no[q.claim];
  /* the class's evidence, what is still needed, and everything after that */
  function planE(q, R){
    const E = S.votes.ev && S.set.find ? S.votes.ev.E : [], T = goalT(q, R), z = R.z, key = E.join() + S.set.find; if(R.pl && R.pl.key === key) return R.pl;
    let need = [], groups = [], ok = E.length > 0 && !!T(infer(z, E));
    if(!ok && !E.length){ const c = []; for(const g of DEF[q.claim || ""]){ groups.push(g); c.push(...g); if(T(infer(z, c))) break; } if(!T(infer(z, c))){ const f = fewest(z, T, c); if(f.sets.length && f.n){ groups.push(f.sets[0]); c.push(...f.sets[0]); } } need = c; }
    else if(!ok){ const f = fewest(z, T, E); need = f.sets.slice().sort((a, b) => oneKind(a) - oneKind(b))[0] || []; }
    const all = E.concat(need), I = infer(z, all); let so = []; if(q.kind === "quad" && !R.yes){ const f = fewest(z, R.sp ? J => !!J.yes[R.sp] : J => J.no.trapezium && J.no.kite, all); so = f.sets.slice().sort((a, b) => oneKind(a) - oneKind(b))[0] || []; }
    return R.pl = { key, E, need, groups, ok, all, I, so, end:all.concat(so) };
  }
  const minE = (q, R) => R.mn || (R.mn = (f => { const s = f.sets.slice().sort((a, b) => oneKind(a) - oneKind(b)), out = []; s.forEach(x => { if(out.length < 3 && !out.some(y => setW(y).replace(/[A-D]/g, "") === setW(x).replace(/[A-D]/g, ""))) out.push(x); }); return { n:f.n, sets:out, all:f.sets.length }; })(fewest(R.z, goalT(q, R))));
  /* why it isn't one, about this shape and not in general */
  function whyNo(z, I, claim){
    const c = I.no[claim], F = I.F.filter(f => !f.t), f = k => F.find(x => x.k === k); if(!c) return "";
    const w = { npar:() => f("par") && `${f("par").a} and ${f("par").b} aren’t parallel`, neq:() => f("eq") && `${f("eq").a} and ${f("eq").b} aren’t equal`, nbis:() => "its diagonals have different midpoints", nra:() => f("ra") && `the angle at ${f("ra").v} isn’t a right angle`, nde:() => "its diagonals aren’t equal", nad:() => f("ad") && `${f("ad").a} and ${f("ad").b} aren’t equal`, ndp:() => "its diagonals aren’t perpendicular", neq3:() => f("ad") && `${f("ad").a} and ${f("ad").b} aren’t equal` }[c];
    return w && w() || WHY[c];
  }
  /* something true that isn't enough on its own */
  const ALMOST = {
    parallelogram:["it has a pair of parallel sides", "One pair of parallel sides only makes a trapezium. A parallelogram needs both pairs."], rectangle:["its opposite sides are equal", "That is true of every parallelogram. A rectangle needs a right angle as well."], rhombus:["its opposite sides are parallel", "That is true of every parallelogram. A rhombus needs all four sides equal."], square:["all four of its sides are equal", "That is true of every rhombus. A square needs a right angle as well."], kite:["one pair of its sides is equal", "A kite needs two pairs of equal sides that meet."],
    right:["the gradients of two sides have opposite signs", `Opposite signs aren’t enough. The two gradients have to multiply to ${MINUS}1.`], isosceles:["it has a line down the middle", "That still has to be proved: it is only what the picture looks like."], equilateral:["", ""]
  };
  function stepsReal(add, q, R, set){
    const z = R.z, Q = isQ(z), P = planE(q, R), c = q.claim, what = q.kind === "what", N = isN(c), fig = Q ? "ABCD" : "ABC", K = [P.E, P.need], T = goalT(q, R), sp = R.sp, evL = nu => () => evT(z, evNow(S.step), { nu }), fcL = () => factL(z, evNow(S.step));
    const names = what ? shufBy(q, [sp].concat(shufBy(q, ["parallelogram", "rectangle", "rhombus", "square", "kite", "trapezium"].filter(n => n !== sp), "nm").slice(0, 2)).map(n => [n, cap(isN(n))]), "nm2") : null;
    if(set.pred) add("look", "By eye", what ? "Decide by eye first. Then find out." : `Decide by eye first. Then find out.`, { dur:420, ask:{ keep:true, hold:true, q:what ? "What does it look like?" : `Is ${fig} ${N}?`, ok:"un", opts:what ? names.concat([["un", "You can’t tell by looking"]]) : [["yes", "Yes, it is"], ["no", "No, it isn’t"], ["un", "You can’t tell by looking"]] } });
    if(set.find){
      add("ev", "Choose what to check", `Click a tool, then a side${Q ? " or a diagonal" : ""}. Which checks would settle it? Stop when you think you have enough.`, { dur:420, side:evCard, sideKey:"live", w:[{ h:evL(), tab:true }, { h:fcL, tab:true }] });
      if(P.E.length){
        const J = infer(z, P.E), sf = special(Object.keys(J.yes)), so = sf ? `So far, all we can be sure of is that it is ${isN(sf)}.` : "That doesn’t settle it.", nx = `Next: ${setW(P.need)}.`;
        add("must", "Is that enough?", `Could the shape still turn out either way, with all of this true?`, { dur:900, ask:{ keep:true, ms:1600, q:`Is that enough to be sure${what ? "" : ", yes or no"}?`, ok:P.ok ? "y" : "n", opts:[["y", "Yes, that settles it"], ["n", "No, we need more"]], why:P.ok ? { y:`Yes.${!what && !R.yes ? " One check that fails is enough to say no." : ""}`, n:!what && !R.yes ? `Look for a check that failed. One is enough to say no.` : `Look again: ${what ? WHY[J.yes[sp]] : WHY[J.yes[c]]}.` } : { n:`Not yet. ${so} ${nx}`, y:`Not yet. ${so} ${nx}` } } });
      } else add("must", "Let’s check", `${cap(setW(P.need))}.`, { dur:700 + 420 * P.need.length, say:`${CALC(P.need.length)}: ${setW(P.need)}` });
    } else P.groups.forEach((g, i) => {
      const prev = P.groups.slice(0, i).flat(), F = factsShown(z, prev.concat(g)).filter(f => !factsShown(z, prev).some(o => o.k === f.k && o.a === f.a && o.b === f.b && o.v === f.v)), f = F[0], ty = g[0][0], a = g[0].slice(1), b = g[1] ? g[1].slice(1) : "";
      const par = ty === "g" && Q && (a === "AB" && b === "DC" || a === "BC" && b === "AD"), ra = ty === "g" && !par, one = !b, ok = f ? f.t : true;
      const qq = one ? (ty === "g" ? "Is there a right angle anywhere?" : c === "isosceles" ? "Does BC match one of them?" : "Is AC the same length too?") : par ? `Are ${a} and ${b} parallel?` : ra ? "Is there a right angle at B?" : `Are ${a} and ${b} equal?`, F1 = one ? F.some(x => x.t && (ty === "g" ? x.k === "ra" : true)) : ok;
      add("g" + i, one ? "And the last side" : par ? `Are they parallel?` : ra ? "Is it a right angle?" : "Are they equal?", `Work out ${setW(g)}.`, { dur:900, ask:{ ms:1500, q:qq, ok:F1 ? "y" : "n", opts:[["y", "Yes"], ["n", "No"]], why:(w => ({ y:w, n:w }))(F.slice(0, 2).map(x => factH(z, x)).map(x => `${x[0]}: ${x[1]}`).join("<br>") + ".") }, w:i ? [] : [{ h:evL(), tab:true }, { h:fcL, tab:true }] });
    });
    /* what it proves, and why */
    const I = P.I, seen = () => { const v = S.votes.look; return !set.pred || v == null ? "" : v === "un" ? " By eye, you said you can’t tell: that was the careful answer." : (what ? v === sp : (v === "yes") === R.yes) ? " Your eye was right, but now we can be sure." : ` By eye, you said ${what ? `it was ${isN(v)}` : v}. The numbers say something else.`; };
    if(what) add("say", "What can you prove?", "", { tipNow:() => `Give the most special name that the evidence proves.${S.votes.say ? seen() : ""}`, ask:{ keep:true, q:"What is ABCD?", ok:sp, opts:names, why:Object.fromEntries(names.map(([n]) => [n, n === sp ? `Yes, because ${WHY[I.yes[sp]]}.` : I.yes[n] ? `That is true, because ${WHY[I.yes[n]]}. But it has a more special name.` : `Look again: ${whyNo(z, I.no[n] ? I : infer(z, MEAS(z)), n)}.`])) }, w:[{ h:`∴ ABCD is ${GR(isN(sp))}`, ans:true, gate:"say" }, { h:() => famH(z, infer(z, evNow(S.step)), sp), tab:true, gate:"say" }] });
    else {
      const it = `${fig} is ${R.yes ? "" : "not "}${N}`, al = ALMOST[c], v0 = !Q && c === "right" ? "" : "", near = Q ? "it is so close to one" : "it is so close", iso = c === "isosceles" && R.yes, op = R.yes ? [["a", `${it}<small>because ${WHY[I.yes[c]]}</small>`], ["b", `${it}<small>because it looks like one</small>`], iso ? ["c", `${fig} is not isosceles<small>because its three sides aren’t all equal</small>`] : ["c", `${it}<small>because ${al[0]}</small>`]] : [["a", `${it}<small>because ${whyNo(z, I, c)}</small>`], ["b", `${fig} is ${N}<small>because ${near}</small>`], ["c", `We can’t say yet<small>because there are more checks to do</small>`]];
      add("say", "What can you conclude?", "", { tipNow:() => `A conclusion needs a reason, and the reason has to be enough.${S.votes.say ? seen() : ""}`, ask:{ q:"What can you say, and why?", ok:"a", opts:op, why:{ a:R.yes ? "Yes: the reason is enough on its own." : "Yes: one check that fails is enough.", b:R.yes ? "Looking like one isn’t a reason. Which numbers prove it?" : `Nearly isn’t enough. ${cap(whyNo(z, I, c))}.${angW(z, I)}`, c:R.yes ? (iso ? "Isosceles only needs two equal sides." : al[1]) : `One check that fails settles it. ${cap(whyNo(z, I, c))}, so it can’t be ${N}, whatever the other checks say.` } }, w:[{ h:`∴ ${it.replace(N, (R.yes ? GR : NO)(N)).replace("not ", R.yes ? "" : NO("not") + " ")}`, ans:R.yes, gate:"say" }, { h:() => famH(z, infer(z, evNow(S.step)), c), tab:true, gate:"say" }] });
      if(!R.yes && Q){ const L = infer(z, P.end), o = shufBy(q, ["parallelogram", "kite", "trapezium", "rhombus", "rectangle", ""].filter(n => n !== c && n !== sp && (n === "" || !L.yes[n]) ), "so").slice(0, 2).concat([sp]), W = n => n === "" ? "No special name" : cap(isN(n)); add("so", "So what is it?", P.so.length ? `One more thing to check: ${setW(P.so)}.` : "Use the same evidence.", { dur:900, ask:{ ms:1500, q:"What is ABCD, then?", ok:sp || "none", opts:o.map(n => [n || "none", W(n)]), why:Object.fromEntries(o.map(n => [n || "none", n === sp ? (sp ? `Yes, because ${WHY[L.yes[sp]]}.` : `Yes: it has no parallel sides, and its equal sides don’t meet in pairs.`) : n === "" ? `It has a special name: ${WHY[L.yes[sp]]}.` : `Not quite: ${whyNo(z, infer(z, MEAS(z)), n)}.`])) } }); }
    }
    const M = minE(q, R), n0 = P.E.length;
    add("few", "What was the least we could do?", R.yes || what ? `Which way would you choose next time?` : `To say no, find one check that fails.`, { say:() => `${n0 ? (P.ok ? `You used ${CALC(n0)}. ` : `You chose ${n0}, and it took ${P.need.length} more. `) : ""}The least that ${R.yes || what ? "proves it" : "rules it out"} is ${GR(M.n)}:<div class="fewL">${M.sets.map(s => `<div>${setW(s)}</div>`).join("")}</div>` });
    add("live", "Explore", Q ? "Drag the corners. Can you make each shape in the family tree?" : `Drag the corners. Can you make a right angle? Two equal sides?`, { side:shapeCard, sideKey:"live" });
  }
  /* how far from a right angle it is */
  const angW = (z, I) => { const f = I.F.find(x => x.k === "ra" && !x.t && Math.abs(angAt(z, x.v) - 90) < 14); return f ? ` It is about ${vs(angAt(z, f.v), 0)}°.` : ""; };
  /* the evidence on the board at step k */
  function evNow(k){
    const q = S.q, R = S.R, id = idAt(k); if(!["quad", "tri", "what"].includes(q.kind)) return []; const P = planE(q, R); if(k == null || id === "card" || id === "look") return [];
    if(id === "ev") return P.E; const got = i => IDX["g" + i] != null && (k > IDX["g" + i] || k === IDX["g" + i] && S.votes["g" + i] != null);
    if(IDX.g0 != null && k <= IDX["g" + (P.groups.length - 1)]) return P.groups.filter((g, i) => got(i)).flat();
    if(id === "must" && P.E.length && S.votes.must == null) return P.E; if(atS(k, "so") && !(id === "so" && S.votes.so == null && !0)) return P.end; return P.all;
  }
  /* the working-out is about the step on the screen; what came in on it */
  function newE(k){ const P = planE(S.q, S.R), id = idAt(k); return id === "must" ? P.need : id === "so" ? P.so : /^g\d/.test(id) ? P.groups[+id.slice(1)] : []; }

  /* C is (k, y): the right angle at B gives k */
  function stepsKra(add, q, R){
    const { g, w, y, k } = R, { A, B } = q, rise = y - B[1], run = r6(k - B[0]), wr = [negR(g), rat(g.d, g.n)];
    add("grad", "The gradient of AB", `A right angle is about gradients, so start with the side we know.`, { dur:900, ask:{ ms:1500, q:"What is the gradient of AB?", ok:"a", opts:uniq([["a", ratH(g)], ["b", ratH(negR(g))], ["c", ratH(rat(g.d, g.n))]]), why:{ a:`Yes: ${FR(minus(B[1], A[1]), minus(B[0], A[0]))} = ${ratH(g)}.`, b:"Take the points in the same order, top and bottom.", c:"That is run ÷ rise." } }, w:[{ h:workM({ A, B }, "gAB", true), gate:"grad" }] });
    add("wh", "The gradient of BC", `AB and BC have to be perpendicular.`, { dur:900, ask:{ ms:1500, q:"What does the gradient of BC have to be?", ok:"a", opts:uniq([["a", ratH(w)], ["b", ratH(wr[0])], ["c", ratH(wr[1])], ["d", ratH(g)]]).slice(0, 3), why:{ a:`Yes: ${ratH(g)} × ${w.n < 0 ? `(${ratH(w)})` : ratH(w)} = ${MINUS}1.`, b:`${ratH(g)} × ${wr[0].n < 0 ? `(${ratH(wr[0])})` : ratH(wr[0])} isn’t ${MINUS}1. Turn it upside down as well.`, c:`${ratH(g)} × ${wr[1].n < 0 ? `(${ratH(wr[1])})` : ratH(wr[1])} is 1, not ${MINUS}1. Change the sign as well.`, d:"Equal gradients are parallel." } }, w:[{ h:eq(`${mS("BC")} = ${O(ratH(w))}`), gate:"wh" }] });
    add("eq", "So what is k?", `C is ${vs(Math.abs(rise))} ${rise > 0 ? "above" : "below"} B. How far across does that make it?`, { dur:900, ask:{ ms:1400, q:`What is ${k_}?`, ok:"a", opts:uniq([["a", vs(k)], ["b", vs(run)], ["c", vs(r6(B[0] - run))], ["d", vs(-k)]]).slice(0, 3), why:{ a:`Yes: the run from B is ${vs(run)}, and ${vs(B[0])} + ${neg(run)} = ${vs(k)}.`, b:`That is the run from B. B is already at ${vs(B[0])}.`, c:`Check the sign of the run: ${vs(rise)} ÷ ${w.d === 1 ? neg(w.n) : ratH(w)} = ${vs(run)}.`, d:"Check its sign: where is C on the plane?" } }, w:[{ h:`${FR(minus(y, B[1]), `${k_} ${MINUS} ${neg(B[0])}`)} = ${O(ratH(w))}`, gate:"eq" }, { h:eq(`${sumH([[1, "k"], [-B[0], ""]])} = ${vs(run)}`), gate:"eq" }, { h:eq(`${k_} = ${GR(vs(k))}`), ans:true, gate:"eq" }] });
    const z = R.z, a = lOf(z, "AB"), b = lOf(z, "BC"), c = lOf(z, "AC"); add("chk", "Check it another way", "Pythagoras works the other way round too: if the squares add up, there is a right angle.", { dur:1500, say:`${SQ("AB")} + ${SQ("BC")} = ${vs(a)} + ${vs(b)} = ${vs(a + b)}<br>${SQ("AC")} = ${vs(c)} ${GR("✓")}` });
    add("live", "Explore", "Drag C along its line. How do you know when the angle at B is a right angle?", { side:kraCard, sideKey:"live" });
  }

  /* ---------------- tab 2: which plan is the least work? ---------------- */
  const LET = "ABCDE", PNM = ["Plan 1", "Plan 2", "Plan 3", "Plan 4"];
  function stepsPlans(add, q, R, set){
    const g = q.goal, P = R.P, N = isN(g), best = P.find(p => p.ok && p.n === R.best), bi = P.indexOf(best), nm = i => PNM[i];
    add("which", "Pick a plan", `ABCD looks like ${N}. Four students have four plans for proving it.`, { dur:420, ask:{ keep:true, hold:true, q:`Which plan proves it with the least work?`, ok:String(bi), opts:P.map((p, i) => [String(i), `<b>${nm(i)}</b><small>${p.t}</small>`]) }, w:[{ h:planT, tab:true }] });
    P.forEach((p, i) => {
      const has = p.got ? `it proves ${isN(p.got)}` : "it proves nothing yet", mo = p.ce && MORPH[p.ce];
      add("p" + i, nm(i), `${cap(p.t)}: ${CALC(p.n)}.`, { dur:900 + 200 * p.n, ask:{ keep:true, ms:p.ok ? 500 : 2600, q:`${cap(p.t)}. If they all come out right, is that enough?`, ok:p.ok ? "y" : "n", opts:[["y", `Yes, it must be ${N}`], ["n", "No, it might not be"]], why:p.ok ? { y:`Yes: ${WHY[p.I.yes[g]]}.`, n:`It is enough: ${WHY[p.I.yes[g]]}.` } : { n:`Right. ${mo.t}${p.got ? ` It is still ${isN(p.got)}.` : ""}`, y:`Watch: ${mo.t}${p.got ? ` It is still ${isN(p.got)}, but it isn’t ${N}.` : ` It isn’t ${N} any more.`}` } } });
    });
    const tie = P.map((p, i) => p.ok && p.n === R.best ? i : -1).filter(i => i >= 0), two = tie.length > 1, NM = Object.fromEntries(P.map((p, i) => [String(i), nm(i)]));
    add("lets", "The least work", "", { tipNow:() => { const v = S.votes.which; return (two ? `${listAnd(tie.map(nm))} would both do, with ${CALC(best.n)} each. Which would you rather do, and why?` : `${cap(best.t)} would do: only ${CALC(best.n)}.`) + verdict("which", NM, tie.includes(+v) ? v : String(bi)); }, say:two ? `${GR(listAnd(tie.map(nm)))}<br>${CALC(best.n)} each` : `${GR(nm(bi))}: ${best.t}<br>${CALC(best.n)}` });
    if(best.E.includes("mAC")) add("half", "Why is the midpoint enough?", "Turn the shape half a turn about M. A lands on C, and B lands on D. So every side lands on the side opposite, and half a turn doesn’t change a direction or a length.", { dur:3200, lin:.1, say:`Half a turn about M:<br>AB lands on CD<br>BC lands on DA` });
    add("live", "Explore", `Build a plan of your own. What is the least that proves ${N}?`, { side:planCard, sideKey:"live" });
  }
  function planT(){ const R = S.R, P = R.P, k = S.step, L = IDX.lets; return `<table class="plan"><tr><th></th><th>what to work out</th><th>how many</th><th>enough?</th></tr>${P.map((p, i) => { const s = IDX["p" + i], dn = k > s || k === s && S.votes["p" + i] != null; return `<tr class="${k >= L && p.ok && p.n === R.best ? "best" : k === s ? "on" : ""}"><td>${i + 1}</td><td class="tx">${p.t.replace(/^the /, "")}</td><td class="n">${p.n}</td><td class="n ${p.ok ? "y" : "x"}">${dn ? (p.ok ? "✓" : "✗") : ""}</td></tr>`; }).join("")}</table>`; }

  /* ---------------- tab 2: is that enough? ---------------- */
  function stepsEnough(add, q, R, set){
    const { t, D, g, n, ok } = R, N = isN(t.goal), E = t.E.map(e => EV[e]), two = E.length > 1, T = d => { const s = special(trueNames({ A:q.A, B:q.B, C:q.C, D:d })); return s ? isN(s) : "a quadrilateral with no special name"; };
    E.forEach((e, i) => add("e" + (i + 1), i ? "The second clue" : "The first clue", `${cap(e.say)}.`, { dur:1500, say:`${t.given && !i ? `${t.given}<br>` : ""}${nw(e.h())}`, w:(t.given && !i ? [{ h:nw(t.given) }] : []).concat([{ h:nw(e.h()) }]) }));
    add("find", "Where could D be?", two ? "Both clues have to be true. Click the places on the grid where D could be." : D.length > 1 ? "Click some places on the grid where D could be." : "Click the place where D has to be.", { dur:420, side:findDCard, sideKey:"find", spot:"find" });
    add("all", "Every place on the grid", D.length === 1 ? "There is only one place for D." : `There ${D.length === 2 ? "are two places" : `are ${D.length} places`} for D that you can see on the grid.`, { dur:1500, say:`${GR(D.length)} ${D.length === 1 ? "place" : "places"} for D${two || D.length < 3 ? "" : "<br>and more off the grid points"}` });
    add("must", "Is that enough?", `If the clues are true, does ABCD have to be ${N}?`, { dur:800, ask:{ keep:true, ms:ok ? 700 : 2300, q:`Is it enough to prove ABCD is ${N}?`, ok:ok ? "y" : "n", opts:[["y", "Yes, it has to be"], ["n", "No, it might not be"]], why:ok ? { y:`Yes. ${t.fix}`, n:`Look at the only place D can be. ABCD is ${T(g)}.` } : { n:`Right: D could be at ${PB(n)}, and then ABCD is ${T(n)}. ${t.fix}`, y:`D could be at ${PB(n)}, and then ABCD is ${T(n)}. ${t.fix}` } }, w:[{ h:ok ? `${GR("Enough")}: it has to be ${N}` : `${NO("Not enough")}`, gate:"must" }, SENT(t.fix, { gate:"must" })] });
    add("live", "Explore", `Drag D. Can you make the ${two ? "clues" : "clue"} true without making ${N}?`, { side:enoughCard, sideKey:"live" });
  }

  /* ---------------- tab 3: the missing corner ---------------- */
  const stp = (P, Q) => [r6(Q[0] - P[0]), r6(Q[1] - P[1])], wayW = v => [v[0] ? `${vs(Math.abs(v[0]))} ${v[0] > 0 ? "right" : "left"}` : "", v[1] ? `${vs(Math.abs(v[1]))} ${v[1] > 0 ? "up" : "down"}` : ""].filter(Boolean).join(" and "), OPPN = ["B", "C", "A"], ORD = ["ABCD", "ACBD", "ABDC"];
  function stepsFourth(add, q, R, set){
    const { z, D } = R, NUMW = { 1:"one", 2:"two", 3:"three" };
    if(set.pred) add("which", "Predict", "Imagine it first: where could the fourth corner go?", { dur:420, ask:{ keep:true, hold:true, q:"How many places could the fourth corner be?", ok:"3", opts:[["1", "One"], ["2", "Two"], ["3", "Three"]] } });
    add("find", "Find them", "Click where the fourth corner could be. Every place that works stays on the board.", { dur:420, side:find4Card, sideKey:"find", spot:"find" });
    add("all", "All of them", "", { tipNow:() => `Any two of the three corners can be opposite each other, so there are three.${verdict("which", NUMW, "3")}`, dur:2400, say:`${GR("3")} parallelograms:<br>D is opposite B, or C, or A`, w:D.map((d, i) => ({ h:`opposite ${OPPN[i]}: ${Pt(d)}` })) });
    const i = 0, v = stp(z.B, z.C);
    add("go", "Find one without drawing", `Take D opposite B. Then going from A to D is the same step as going from B to C.`, { dur:900, ask:{ ms:1600, q:"What step goes from B to C?", ok:"a", opts:uniq([["a", wayW(v)], ["b", wayW([-v[0], -v[1]])], ["c", wayW(stp(z.A, z.B))]]), why:{ a:`Yes. The same step from ${PNB("A", z.A)} lands on ${PB(D[0])}.`, b:"That goes from C to B.", c:"That goes from A to B." } }, w:[{ h:`D: from ${PB(z.A)}, ${nw(wayW(v))}`, gate:"go" }] });
    const M = midP(z.A, z.C); add("mid", "Or use the midpoint", "The diagonals of a parallelogram cut each other in half. So the midpoint of AC is the midpoint of BD as well.", { dur:1700, say:`midpoint of AC: ${PU(ptH(M))}<br>midpoint of BD: ${PU(ptH(midP(z.B, D[0])))} ${GR("✓")}`, w:[{ h:eq(`M = ${PU(ptH(M))}`) }] });
    add("big", "Now look at all three", "Join the three places. What do you notice about A, B and C?", { dur:2200, ask:{ keep:true, q:"Where are A, B and C on the big triangle?", ok:"a", opts:shufBy(q, [["a", "In the middle of each side"], ["b", "Anywhere on its sides"], ["c", "A third of the way along"]], "big"), why:{ a:`Yes. For example, ${PNB("A", z.A)} is halfway between ${PB(D[0])} and ${PB(D[1])}.`, b:`Look closer: find the midpoint of ${PB(D[0])} and ${PB(D[1])}.`, c:`Check with the midpoint formula: ${PB(D[0])} and ${PB(D[1])}.` } } });
    add("live", "Explore", "Drag A, B or C. Are there always three places? When do they stop making a parallelogram?", { side:fourCard, sideKey:"live" });
  }
  function stepsOrder(add, q, R, set){
    const { z, D } = R, v = stp(z.B, z.C), M = midP(z.A, z.C), W = i => `${ORD[i]} is a parallelogram, but its corners go round in a different order from ABCD.`;
    add("go", "The step from B to C", "In parallelogram ABCD, the side AD is parallel to BC and the same length. So it is the same step.", { dur:900, ask:{ ms:1200, q:"What step goes from B to C?", ok:"a", opts:uniq([["a", wayW(v)], ["b", wayW([-v[0], -v[1]])], ["c", wayW(stp(z.A, z.B))]]), why:{ a:`Yes: from ${PB(z.B)} to ${PB(z.C)}.`, b:"That goes from C to B.", c:"That goes from A to B." } }, w:[{ h:eq(`B to C: ${wayW(v)}`), gate:"go" }] });
    add("wh", "The same step from A", `Start at ${PNB("A", z.A)}.`, { dur:900, ask:{ ms:1500, q:"Where is D?", ok:"a", opts:[["a", PT(D[0])], ["b", PT(D[1])], ["c", PT(D[2])]], why:{ a:`Yes: ${wayW(v)} from A.`, b:W(1), c:W(2) } }, w:[{ h:eq(`D = ${GR(PT(D[0]))}`), ans:true, gate:"wh" }] });
    add("mid", "Check it with the midpoints", "A quadrilateral is a parallelogram when its diagonals have the same midpoint.", { dur:1700, say:`midpoint of AC: ${PU(ptH(M))}<br>midpoint of BD: ${PU(ptH(midP(z.B, D[0])))} ${GR("✓")}`, w:[{ h:eq(`AC: ${workM(z, "mAC", true)}`) }] });
    const alg = i => FR(`${vs(z.B[i])} + ${LV(i ? "y" : "x")}`, "2"); add("eq", "Or find D from the midpoint", `Let D be (${x_}, ${y_}). The midpoint of BD has to be ${PB(M).includes(".") ? ptH(M) : PB(M)}.`, { dur:1200, say:`${alg(0)} = ${half(M[0])}, so ${x_} = ${GR(vs(D[0][0]))}<br>${alg(1)} = ${half(M[1])}, so ${y_} = ${GR(vs(D[0][1]))}` });
    add("live", "Explore", "Drag A, B or C. Where does D go? Try the other two orders as well.", { side:fourCard, sideKey:"live" });
  }
  function stepsSquare(add, q, R, set){
    const { z, S:Sq, u, w } = R, P = Sq[0].P, Q = Sq[1].P, G3 = Sq[2], bad = [-u[0] * 0 + u[1], u[0]], M = G3.M, h = [r6(w[0] / 2), r6(w[1] / 2)], gr = (s, t) => `${ratH(gradP(...s))} × ${(r => r.n < 0 ? `(${ratH(r)})` : ratH(r))(gradP(...t))}`;
    if(set.pred) add("which", "Predict", "Imagine it first.", { dur:420, ask:{ keep:true, hold:true, q:"How many different squares have A and B as two of their corners?", ok:"3", opts:[["1", "One"], ["2", "Two"], ["3", "Three"]] } });
    add("turn", "AB as a side", `From A to B is ${wayW(u)}. The next side is just as long and at right angles to AB.`, { dur:900, ask:{ ms:1900, q:"Which step could go from B to C?", ok:"a", opts:uniq([["a", wayW(w)], ["b", wayW(bad)], ["c", wayW([-u[0], u[1]])]]).slice(0, 3), why:{ a:`Yes. The run and the rise change places, and one of them changes sign: a quarter turn. The gradients multiply to ${MINUS}1.`, b:`Check the gradients: they have to multiply to ${MINUS}1, not to 1.`, c:"That is AB flipped over. Check: do the gradients multiply to −1?" } }, w:[{ h:eq(`A to B: ${wayW(u)}`) }, { h:eq(`B to C: ${GR(wayW(w))}`), gate:"turn" }] });
    add("other", "Finish the square, and flip it over", `Go on with the same step from A. Then do it all again on the other side of AB.`, { dur:2300, say:`Two squares with AB as a side:<br>${P.map(p => PB(p)).join(" and ")}<br>${Q.map(p => PB(p)).join(" and ")}`, w:[{ h:P.map(p => Pt(p)).join(" ") }, { h:Q.map(p => Pt(p)).join(" ") }] });
    add("diag", "AB as a diagonal", "", { tipNow:() => `The diagonals of a square are equal, perpendicular, and cut each other in half. So from the midpoint, go half of AB, a quarter turn away.${verdict("which", { 1:"one", 2:"two", 3:"three" }, "3")}`, dur:2300, say:`Midpoint ${PU(ptH(M))}<br>then ${wayH(h)}, both ways:<br>${G3.P.map(p => ptH(p)).join(" and ")}`, w:[{ h:G3.P.map(p => `<b class="nw cTimes">${ptH(p)}</b>`).join(" ") }] });
    add("chk", "Check one of them", `Check the first square: two sides that meet are equal, and they are perpendicular.`, { dur:1200, say:`AB = ${lenH(n2(u))} and BC = ${lenH(n2(w))} ${GR("✓")}<br>${gr([z.A, z.B], [z.B, P[0]])} = ${MINUS}1 ${GR("✓")}` });
    add("live", "Explore", "Drag A or B. When does the square on the diagonal have its corners on the grid points?", { side:sqCard, sideKey:"live" });
  }
  const wayH = v => [v[0] ? `${half(Math.abs(v[0]))} ${v[0] > 0 ? "right" : "left"}` : "", v[1] ? `${half(Math.abs(v[1]))} ${v[1] > 0 ? "up" : "down"}` : ""].filter(Boolean).join(" and ");

  /* ---------------- tab 4: are they in line? ---------------- */
  function stepsPuzzle(add, q, R, set){
    add("go", "Move the pieces", "The same four pieces, moved around. Count the squares: where did the hole come from?", { dur:3400, lin:.1, say:`The same four pieces.<br>Now there is a hole of ${NO("1")} square.` });
    add("which", "Where has the square gone?", "Nothing was added and nothing was cut off.", { dur:420, ask:{ hold:true, q:"What is going on?", ok:"b", opts:[["a", "One of the pieces changed size"], ["b", "The long side isn’t straight"], ["c", "Two pieces overlap"]] } });
    add("grad", "Check the long side", "It is made of two sloping sides, one from each triangle. If it is straight, they have the same gradient.", { dur:900, ask:{ keep:true, ms:1700, q:"Do the two triangles slope the same amount?", ok:"n", opts:[["y", "Yes"], ["n", "No"]], why:{ y:`Work them out: ${ratH(R.g1)} is 0.4 and ${ratH(R.g2)} is 0.375. Close, but not equal.`, n:`Right: ${ratH(R.g1)} is 0.4 and ${ratH(R.g2)} is 0.375. Close, but not equal.` } }, w:[{ h:eq(`small triangle: ${m_} = ${O(ratH(R.g1))}`), gate:"grad" }, { h:eq(`big triangle: ${m_} = ${O(ratH(R.g2))}`), gate:"grad" }, { h:`${ratH(R.g1)} ≠ ${ratH(R.g2)}`, ans:false, gate:"grad" }] });
    add("bend", "So it bends", "", { tipNow:() => `The three corners aren’t in line. One long side bends in a little and the other one bends out. The thin gap between them is the missing square.${verdict("which", { a:"a piece changed size", b:"the long side isn’t straight", c:"two pieces overlap" }, "b")}`, dur:2400, say:`The thin gap has an area of exactly ${GR("1")} square.`, w:[SENT("(0, 0), (5, 2) and (13, 5) are not in line.")] });
    add("live", "Explore", "Move the pieces back and forth, and hold a straight line against the long side.", { side:puzCard, sideKey:"live" });
  }
  function stepsLine(add, q, R, set){
    const { A, B, C, g1, g2, g3, yes } = R, eqL = thruL(g1, A), y = yOf(eqL, C[0]), dc = v => vs(v.v, 3);
    if(set.pred) add("look", "By eye", "Decide by eye first. Then find out.", { dur:420, ask:{ keep:true, hold:true, q:"Are A, B and C in a straight line?", ok:"un", opts:[["yes", "Yes, they are"], ["no", "No, they aren’t"], ["un", "You can’t tell by looking"]] } });
    add("go", "From A to B", "How steep is it from A to B?", { dur:900, ask:{ ms:1400, q:"What is the gradient of AB?", ok:"a", opts:uniq([["a", ratH(g1)], ["b", ratH(rat(g1.d, g1.n))], ["c", ratH(negR(g1))]]), why:{ a:`Yes: ${FR(minus(B[1], A[1]), minus(B[0], A[0]))} = ${ratH(g1)}.`, b:"That is run ÷ rise.", c:"Does it go up or down from A to B?" } }, w:[{ h:workM({ A, B }, "gAB", true), gate:"go" }] });
    add("grad", "From B to C", "Is it just as steep from B to C?", { dur:900, ask:{ ms:1400, q:"What is the gradient of BC?", ok:"a", opts:uniq([["a", ratH(g2)], ["b", ratH(rat(g2.d, g2.n || 1))], ["c", ratH(negR(g2))]]), why:{ a:`Yes: ${FR(minus(C[1], B[1]), minus(C[0], B[0]))} = ${ratH(g2)}.`, b:"That is run ÷ rise.", c:"Does it go up or down from B to C?" } }, w:[{ h:workM({ B, C }, "gBC", true), gate:"grad" }] });
    const sn = () => { const v = S.votes.look; return !S.votes.say || v == null ? "" : v === "un" ? " By eye, you said you can’t tell: that was the careful answer." : (v === "yes") === yes ? " Your eye was right, but now we can be sure." : ` By eye, you said ${v}. The numbers say something else.`; };
    add("say", "Are they in line?", "", { tipNow:() => `Points that are all on one straight line are called collinear.${sn()}`, ask:{ q:"What can you say, and why?", ok:"a", opts:yes ? [["a", `They are in line<small>AB and BC have equal gradients, and B is on both</small>`], ["b", `They might not be<small>AB and BC could be two parallel lines</small>`], ["c", `They are in line<small>because it looks straight</small>`]] : [["a", `They are not in line<small>the gradients are different</small>`], ["b", `They are in line<small>the gradients are nearly the same</small>`], ["c", `They are not in line<small>AB and BC have different lengths</small>`]], why:yes ? { a:"Yes: equal gradients and a point in common. That is one line, not two.", b:"Parallel lines never meet, but AB and BC meet at B. So they are the same line.", c:"Looking straight isn’t a reason. What do the gradients say?" } : { a:`Yes: ${ratH(g1)} isn’t ${ratH(g2)}, so the path turns a little at B.`, b:`Nearly isn’t enough. ${ratH(g1)} isn’t ${ratH(g2)}.`, c:"Three points in line can be any distance apart. Look at the gradients." } }, w:[{ h:yes ? `${ratH(g1)} = ${ratH(g2)}, and B is on both` : `${ratH(g1)} ≠ ${ratH(g2)}`, gate:"say" }, { h:`∴ A, B and C are ${yes ? GR("in line") : `${NO("not")} in line`}`, ans:yes, gate:"say" }] });
    add("chk", "Another way", "Find the equation of the line through A and B. Then put C in.", { dur:1500, say:`${eqH(eqL)}<br>${x_} = ${vs(C[0])}: ${subH(eqL, C[0])} = ${ratH(addR(mulR(g1, toR(C[0])), eqL.c))}<br>C is at ${vs(C[1])} ${yes ? GR("✓") : NO("✗")}` });
    add("live", "Explore", "Drag C. Where can it go and still be in line with A and B?", { side:lineCard, sideKey:"live" });
  }
  function stepsKl(add, q, R){
    const { A, B, C, g1 } = R, up = q.up, k = C[up ? 1 : 0], v = stp(B, C), o = C[up ? 0 : 1], run = v[0], rise = v[1], base = B[up ? 1 : 0], st = up ? rise : run, wrong = r6(A[up ? 1 : 0] + st);
    add("go", "The gradient of AB", "If all three are in line, every pair of points has the same gradient.", { dur:900, ask:{ ms:1400, q:"What is the gradient of AB?", ok:"a", opts:uniq([["a", ratH(g1)], ["b", ratH(rat(g1.d, g1.n))], ["c", ratH(negR(g1))]]), why:{ a:`Yes: ${FR(minus(B[1], A[1]), minus(B[0], A[0]))} = ${ratH(g1)}.`, b:"That is run ÷ rise.", c:"Does it go up or down from A to B?" } }, w:[{ h:workM({ A, B }, "gAB", true), gate:"go" }] });
    add("grad", "The gradient of BC has to match", `C is somewhere on the ${up ? "upright" : "level"} line ${nw(`${up ? x_ : y_} = ${vs(o)}`)}. The gradient tells us where.`, { dur:1300, say:`${mS("BC")} = ${mS("AB")}`, w:[{ h:`${up ? FR(`${k_} ${MINUS} ${neg(B[1])}`, minus(o, B[0])) : FR(minus(o, B[1]), `${k_} ${MINUS} ${neg(B[0])}`)} = ${O(ratH(g1))}` }] });
    add("eq", "So what is k?", up ? `From B to C is ${vs(Math.abs(run))} across. How far ${g1.n * run > 0 ? "up" : "down"} is that?` : `From B to C is ${vs(Math.abs(rise))} ${rise > 0 ? "up" : "down"}. How far across is that?`, { dur:900, ask:{ ms:1400, q:`What is ${k_}?`, ok:"a", opts:uniq([["a", vs(k)], ["b", vs(st)], ["c", vs(wrong)], ["d", vs(r6(base - st))]]).slice(0, 3), why:{ a:`Yes: ${vs(base)} + ${neg(st)} = ${vs(k)}.`, b:`That is the ${up ? "rise" : "run"} from B. B is already at ${vs(base)}.`, c:`That starts from A. The ${up ? "rise" : "run"} of ${vs(st)} is measured from B.`, d:`Check the sign of the ${up ? "rise" : "run"}: it is ${vs(st)}.` } }, w:[{ h:eq(`${sumH([[1, "k"], [-base, ""]])} = ${vs(st)}`), gate:"eq" }, { h:eq(`${k_} = ${GR(vs(k))}`), ans:true, gate:"eq" }] });
    add("chk", "Check it", "Use A and C, the pair we haven’t used.", { dur:1300, say:`${workM({ A, C }, "gAC", true)} ${GR("✓")}` });
    add("live", "Explore", `Drag C along its line. How do the two gradients compare?`, { side:lineCard, sideKey:"live" });
  }

  /* ---------------- tab 5: equally far ---------------- */
  const sqD = (P, Q) => { const v = stp(P, Q); return `${neg(v[0])}<sup>2</sup> + ${neg(v[1])}<sup>2</sup>`; }, spotW = q => q.kind === "near" ? S.R.p.one : "point";
  function stepsBisP(add, q, R, from){
    const { A, B, M, g, w, L } = R, bad = [r6((B[0] - A[0]) / 2), r6((B[1] - A[1]) / 2)];
    if(!from) add("mid", "Halfway", "One place that is equally far from both is easy to find.", { dur:900, ask:{ ms:1200, q:"What is the midpoint of AB?", ok:"a", opts:uniq([["a", ptH(M)], ["b", ptH(bad)], ["c", ptH([M[1], M[0]])], ["d", ptH([r6(M[0] + 1), M[1]])]]).slice(0, 3), why:{ a:`Yes: halfway between ${vs(A[0])} and ${vs(B[0])}, and halfway between ${vs(A[1])} and ${vs(B[1])}.`, b:"That is half of the step from A to B. For the midpoint, add and halve.", c:"The two numbers have swapped places.", d:`Check: ${plus(A[0], B[0])} is ${vs(A[0] + B[0])}. Halve it.` } }, w:[{ h:`M = ${workM({ A, B }, "mAB", true)}`, gate:"mid" }] });
    add("grad", "Which way does it go?", `The line has to be perpendicular to AB. The gradient of AB is ${gHm(g)}.`, { dur:900, ask:{ ms:1500, q:"What is the gradient of the line we want?", ok:"a", opts:uniq([["a", ratH(w)], ["b", ratH(negR(g))], ["c", ratH(rat(g.d, g.n))], ["d", ratH(g)]]).slice(0, 3), why:{ a:`Yes: ${ratH(g)} × ${w.n < 0 ? `(${ratH(w)})` : ratH(w)} = ${MINUS}1.`, b:"Turn it upside down as well.", c:"Change the sign as well.", d:"That is parallel to AB." } }, w:[{ h:eq(`${mS("AB")} = ${O(ratH(g))}, so ${m_} = ${O(ratH(w))}`), gate:"grad" }] });
    const sw = thruL(w, A), rw = thruL(g, M);
    add("eq", "Its equation", `A point and a gradient: ${M.every(isInt) ? PB(M) : ptH(M)} and ${ratH(w)}.`, { dur:900, ask:{ ms:1500, q:"What is the equation of the line?", ok:"a", opts:uniq([["a", eqH(L)], ["b", eqH(sw)], ["c", eqH(rw)]]), why:{ a:`Yes: it goes through the midpoint, and it is perpendicular to AB.`, b:"That one goes through A. It has to go through the midpoint.", c:"That is the line AB itself: check the gradient." } }, w:[{ h:pgH(w, M, { col:true }), gate:"eq" }, { h:eqH(L, { col:true }), ans:true, gate:"eq" }] });
  }
  function chkBis(add, q, R){ const { A, B, L } = R, P = R.on[0]; if(P) add("chk", "Check a point on it", `Take any point on the line, such as ${PB(P)}. Is it as far from A as it is from B?`, { dur:1700, say:`to A: ${RAD(sqD(P, A))} = ${BL(lenH(d2(P, A)))}<br>to B: ${RAD(sqD(P, B))} = ${BL(lenH(d2(P, B)))} ${GR("✓")}` }); }
  /* the same line from the distances: PA² = PB² for any point P(x, y) */
  function algBis(add, q, R){
    const { A, B, L } = R, br = (v, t) => v === 0 ? SQ(LV(t)) : `(${LV(t)} ${v < 0 ? "+" : MINUS} ${vs(Math.abs(v))})<sup>2</sup>`, sd = P => `${br(P[0], "x")} + ${br(P[1], "y")}`, tl = P => sumH([[-2 * P[0], "x"], [-2 * P[1], "y"], [n2(P), ""]]), G2 = genOf(L);
    add("alg", "Without the midpoint", `Let P(${x_}, ${y_}) be any point that is equally far from both. Then ${nw("PA = PB")}, so ${eq(`${SQ("PA")} = ${SQ("PB")}`)}. Expand, and the squares cancel.`, { dur:1700, say:`${eq(`${tl(A)} = ${tl(B)}`)}<br>which is ${genH(G2)}<br>the same line ${GR("✓")}`, w:[{ h:eq(sd(A)), }, { h:eq(`= ${sd(B)}`) }] });
  }
  function stepsNear(add, q, R, set){
    const { A, B, H, a, b, p, L } = R, one = p.one, cl = a < b ? "A" : "B";
    if(set.pred) add("look", "By eye", p.ask, { dur:420, ask:{ keep:true, hold:true, q:`Which ${one} is closer to the ${p.me}?`, ok:cl, opts:[["A", cap(one) + " A"], ["B", cap(one) + " B"], ["s", "They are the same"]] } });
    add("wh", "Work it out", "", { tipNow:() => `Use the distance formula.${verdict("look", { A:one + " A", B:one + " B", s:"they are the same" }, cl)}`, dur:900, ask:{ keep:true, ms:1500, q:`Which ${one} is closer?`, ok:cl, opts:[["A", cap(one) + " A"], ["B", cap(one) + " B"], ["s", "They are the same"]], why:(w => ({ A:w, B:w, s:w }))(`To A: ${RAD(sqD(H, A))} = ${lenH(a)}. To B: ${RAD(sqD(H, B))} = ${lenH(b)}.`) }, w:[{ h:`to A: ${BL(lenH(a))} km`, gate:"wh" }, { h:`to B: ${BL(lenH(b))} km`, gate:"wh" }] });
    add("find", "Just as far from both", `Where could the ${p.me} be, so that both ${one}s are the same distance away? Click some places.`, { dur:420, side:nearCard, sideKey:"find", spot:"find" });
    add("which", "All the places", "", { dur:1900, tipNow:() => `Join up all the places that are just as far from A as from B.`, ask:{ q:"What do they make?", ok:"a", opts:[["a", "A straight line that cuts AB in half at right angles"], ["b", "Just one place, halfway between them"], ["c", "A circle round the middle"]], why:{ a:"Yes. It is called the perpendicular bisector of AB.", b:"Halfway is one of them, but there are more. Keep going, away from AB.", c:"Check a place on that circle, level with A. It isn’t the same distance from both." } } });
    add("bdy", "It is a boundary", `Everywhere on one side of the line is closer to A, and everywhere on the other side is closer to B.`, { dur:1700, say:`The ${p.me} is on ${cl}’s side of the line.` });
    if(LVL() !== "a"){ add("mid", "Its equation: start halfway", "The line goes through the midpoint of AB.", { dur:1200, say:`M = ${workM(R, "mAB", true)}`, w:[{ h:eq(`M = ${PU(ptH(R.M))}`) }] }); stepsBisP(add, q, R, true); }
    add("live", "Explore", `Drag the ${p.me}, or either ${one}. Then add another ${one}. Is there a place that is equally far from all three?`, { side:farCard, sideKey:"live" });
  }
  function stepsBis(add, q, R, set){ stepsBisP(add, q, R); chkBis(add, q, R); if(LVL() === "d") algBis(add, q, R); add("live", "Explore", "Drag A or B. What happens to the line when AB is level? When it is upright?", { side:farCard, sideKey:"live" }); }
  function stepsKq(add, q, R){
    const { A, B, P, k, L, M, w, g } = R, up = q.up, i = up ? 1 : 0, o = P[1 - i], kv = LV("k"), br = v => v === 0 ? SQ(kv) : `(${kv} ${v < 0 ? "+" : MINUS} ${vs(Math.abs(v))})<sup>2</sup>`, c1 = X => (o - X[1 - i]) * (o - X[1 - i]), row = X => `${br(X[i])} + ${vs(c1(X))}`, tl = X => sumH([[-2 * X[i], "k"], [X[i] * X[i] + c1(X), ""]]), pk = up ? `(${vs(o)}, ${kv})` : `(${kv}, ${vs(o)})`;
    add("go", "Say it with distances", `P is ${pk}. ${nw("PA = PB")}, so their squares are equal too, and there are no roots to worry about.`, { dur:1300, say:eq(`${SQ("PA")} = ${SQ("PB")}`), w:[{ h:eq(row(A)) }, { h:eq(`= ${row(B)}`) }] });
    const sl = X => X[i] * X[i] + c1(X), kk = -k;
    add("eq", "Solve it", `Expand both sides. The ${SQ(kv)} is on both sides, so it cancels.`, { dur:900, ask:{ ms:1400, q:`What is ${kv}?`, ok:"a", opts:uniq([["a", vs(k)], ["b", vs(kk)], ["c", vs(M[i])], ["d", vs(k + 1)]]).slice(0, 3), why:{ a:`Yes: P is ${PB(P)}, and both distances are ${lenH(d2(P, A))}.`, b:`Try it: is ${PB(up ? [o, kk] : [kk, o])} as far from A as it is from B?`, c:"That is the number from the midpoint. P isn’t at the midpoint.", d:`Try it: is ${PB(up ? [o, k + 1] : [k + 1, o])} as far from A as it is from B?` } }, w:[{ h:eq(`${tl(A)} = ${tl(B)}`), gate:"eq" }, { h:eq(`${kv} = ${GR(vs(k))}`), ans:true, gate:"eq" }] });
    add("bis", "Another way", `P is equally far from A and B, so it is on the perpendicular bisector of AB: ${eqH(L)}.`, { dur:1800, say:`${eqH(L)}<br>${up ? `${x_} = ${vs(o)}: ${subH(L, o)} = ${GR(vs(k))} ✓` : `${y_} = ${vs(o)} when ${x_} = ${GR(vs(k))} ✓`}` });
    add("live", "Explore", `Drag P ${up ? "up and down" : "from side to side"}. Which way does it have to go when PA is too long?`, { side:kqCard, sideKey:"live" });
  }

  /* ---------------- going further: letters for the corners, so that it is true for every shape ---------------- */
  /* a point with letters: [x, y] as text for the board (~a~ is italic); lt turns it into HTML */
  const lt = s => s.replace(/~([^~]+)~/g, (m, a) => LV(a)), LP = p => `<span class="nw eqn">(${lt(p[0])}, ${lt(p[1])})</span>`, LB = (n, p) => `${n}(${p[0]}, ${p[1]})`, F2 = (a, b) => FR(lt(a), lt(b));
  const FAR = {
    var:{ t:"The middles of the sides", s:"Any quadrilateral", say:"P, Q, R and S are the middles of the sides of ABCD. Is PQRS always a parallelogram?", pr:"PQRS is a parallelogram", hold:["Always", "Only sometimes", "One picture can’t tell us"],
      place:[["a", "A at (0, 0), B on the x‑axis, and letters for the rest"], ["b", "Whole numbers for every corner"], ["c", "A square, because it is easier"]], whyb:"Numbers only prove it for one shape. Letters stand for every shape at once.", whyc:"Then it is only proved for squares. The letters have to allow any quadrilateral.",
      two:`Each letter is doubled: ${LV("2a")} instead of ${LV("a")}. Then the midpoints have no fractions.`,
      L:{ A:["0", "0"], B:["2~a~", "0"], C:["2~b~", "2~c~"], D:["2~d~", "2~e~"], P:["~a~", "0"], Q:["~a~ + ~b~", "~c~"], R:["~b~ + ~d~", "~c~ + ~e~"], S:["~d~", "~e~"] },
      ask:{ q:"What is Q, the midpoint of BC?", ok:"a", opts:[["a", ["~a~ + ~b~", "~c~"]], ["b", ["2~a~ + 2~b~", "2~c~"]], ["c", ["~b~ − ~a~", "~c~"]]], why:{ a:"Yes: add the two numbers and halve.", b:"That adds them. Halve them as well.", c:"The midpoint formula adds. It doesn’t take away." } },
      fin:["The diagonals of PQRS", `Find the midpoint of PR and the midpoint of QS.`, () => `PR: (${F2("~a~ + ~b~ + ~d~", "2")}, ${F2("~c~ + ~e~", "2")})<br>QS: (${F2("~a~ + ~b~ + ~d~", "2")}, ${F2("~c~ + ~e~", "2")})<br>the same ${GR("✓")}`],
      end:"The diagonals of PQRS have the same midpoint, so PQRS is a parallelogram. It never mattered what the letters were, so it is true for every quadrilateral." },
    diag:{ t:"The diagonals of a parallelogram", s:"Every parallelogram", say:"Do the diagonals of a parallelogram always cut each other in half?", pr:"the diagonals cut each other in half", hold:["Always", "Only sometimes", "One picture can’t tell us"],
      place:[["a", "A at (0, 0), B on the x‑axis, and letters for the rest"], ["b", "Whole numbers for every corner"], ["c", "A rectangle, because it is easier"]], whyb:"Numbers only prove it for one shape. Letters stand for every shape at once.", whyc:"Then it is only proved for rectangles. The letters have to allow any parallelogram.",
      two:`D is (${LV("b")}, ${LV("c")}). DC is the same step as AB, so C is ${LV("a")} further across.`,
      L:{ A:["0", "0"], B:["~a~", "0"], C:["~a~ + ~b~", "~c~"], D:["~b~", "~c~"] },
      ask:{ q:"What is C?", ok:"a", opts:[["a", ["~a~ + ~b~", "~c~"]], ["b", ["~a~", "~c~"]], ["c", ["~b~", "~a~ + ~c~"]]], why:{ a:"Yes: the same step as from A to B, starting from D.", b:"That is straight above B. Then ABCD would only be a parallelogram when D is above A.", c:`The step from A to B goes across, so ${LV("a")} is added to the first number.` } },
      fin:["The two midpoints", "Find the midpoint of AC and the midpoint of BD.", () => `AC: (${F2("~a~ + ~b~", "2")}, ${F2("~c~", "2")})<br>BD: (${F2("~a~ + ~b~", "2")}, ${F2("~c~", "2")})<br>the same ${GR("✓")}`],
      end:"Both diagonals have the same midpoint, so each one cuts the other in half. It never mattered what the letters were, so it is true for every parallelogram." },
    hyp:{ t:"The middle of the longest side", s:"Every right-angled triangle", say:"M is the middle of the longest side of a right-angled triangle. Is M always the same distance from all three corners?", pr:"M is equally far from O, A and B", hold:["Always", "Only sometimes", "One picture can’t tell us"],
      place:[["a", "The right angle at (0, 0), and the other corners on the axes"], ["b", "Whole numbers for every corner"], ["c", "The longest side along the x‑axis"]], whyb:"Numbers only prove it for one triangle. Letters stand for every triangle at once.", whyc:"You could, but then the right angle is awkward. On the axes, it is there already.",
      two:`Each letter is doubled: ${LV("2a")} instead of ${LV("a")}. Then the midpoint has no fractions.`,
      L:{ O:["0", "0"], A:["2~a~", "0"], B:["0", "2~b~"], M:["~a~", "~b~"] },
      ask:{ q:"What is M, the midpoint of AB?", ok:"a", opts:[["a", ["~a~", "~b~"]], ["b", ["2~a~", "2~b~"]], ["c", ["~a~ + ~b~", "~a~ + ~b~"]]], why:{ a:"Yes: add the two numbers and halve.", b:"That adds them. Halve them as well.", c:`Add the first numbers together, then the second numbers: ${LV("2a")} + 0 and 0 + ${LV("2b")}.` } },
      fin:["The three distances", "Square them, so there are no roots.", () => `${SQ("MO")} = ${lt("~a~")}<sup>2</sup> + ${lt("~b~")}<sup>2</sup><br>${SQ("MA")} = ${lt("~a~")}<sup>2</sup> + ${lt("~b~")}<sup>2</sup><br>${SQ("MB")} = ${lt("~a~")}<sup>2</sup> + ${lt("~b~")}<sup>2</sup>`],
      end:"All three are equal, so one circle with its centre at M goes through all three corners. It never mattered what the letters were, so it is true for every right-angled triangle." },
    mids:{ t:"Joining two middles", s:"Every triangle", say:"P is the middle of AC and Q is the middle of BC. Is PQ always parallel to AB, and half as long?", pr:"PQ is parallel to AB and half as long", hold:["Always", "Only sometimes", "One picture can’t tell us"],
      place:[["a", "A at (0, 0), B on the x‑axis, and letters for C"], ["b", "Whole numbers for every corner"], ["c", "An isosceles triangle, because it is easier"]], whyb:"Numbers only prove it for one triangle. Letters stand for every triangle at once.", whyc:"Then it is only proved for isosceles triangles. The letters have to allow any triangle.",
      two:`Each letter is doubled: ${LV("2a")} instead of ${LV("a")}. Then the midpoints have no fractions.`,
      L:{ A:["0", "0"], B:["2~a~", "0"], C:["2~b~", "2~c~"], P:["~b~", "~c~"], Q:["~a~ + ~b~", "~c~"] },
      ask:{ q:"What is Q, the midpoint of BC?", ok:"a", opts:[["a", ["~a~ + ~b~", "~c~"]], ["b", ["2~a~ + 2~b~", "2~c~"]], ["c", ["~b~ − ~a~", "~c~"]]], why:{ a:"Yes: add the two numbers and halve.", b:"That adds them. Halve them as well.", c:"The midpoint formula adds. It doesn’t take away." } },
      fin:["Compare PQ with AB", `P is ${LP(["~b~", "~c~"])} and Q is ${LP(["~a~ + ~b~", "~c~"])}.`, () => `P and Q are both ${LV("c")} up, so PQ is level, like AB ${GR("✓")}<br>PQ = ${eq(`${LV("a")} + ${LV("b")} ${MINUS} ${LV("b")}`)} = ${LV("a")}<br>AB = ${LV("2a")} ${GR("✓")}`],
      end:"PQ is parallel to AB and half as long. It never mattered what the letters were, so it is true for every triangle." }
  };
  /* the picture has numbers behind its letters: a, b, c, d, e */
  const FV = { var:() => { for(let i = 0; i < 200; i++){ const a = rnd(3, 5), b = rnd(3, 5), c = rnd(2, 3), d = rnd(-1, 1), e = rnd(2, 4), z = { A:[0, 0], B:[2 * a, 0], C:[2 * b, 2 * c], D:[2 * d, 2 * e] }; if(goodQ(z, 35) && !special(trueNames(z))) return { a, b, c, d, e }; } return { a:4, b:3, c:3, d:0, e:2 }; }, diag:() => { const v = { a:rnd(5, 7), b:rnd(1, 3), c:rnd(4, 5) }; return v.a * v.a === v.b * v.b + v.c * v.c ? { a:6, b:2, c:4 } : v; }, hyp:() => pick([{ a:3, b:2 }, { a:4, b:3 }, { a:2, b:3 }, { a:4, b:2 }]), mids:() => { const v = { a:rnd(3, 5), b:rnd(1, 3), c:rnd(2, 3) }; return v.a === 2 * v.b ? { a:4, b:1, c:3 } : v; } };
  const farP = (K, v) => K === "var" ? { A:[0, 0], B:[2 * v.a, 0], C:[2 * v.b, 2 * v.c], D:[2 * v.d, 2 * v.e], P:[v.a, 0], Q:[v.a + v.b, v.c], R:[v.b + v.d, v.c + v.e], S:[v.d, v.e] } : K === "diag" ? { A:[0, 0], B:[v.a, 0], C:[v.a + v.b, v.c], D:[v.b, v.c], M:[(v.a + v.b) / 2, v.c / 2] } : K === "hyp" ? { O:[0, 0], A:[2 * v.a, 0], B:[0, 2 * v.b], M:[v.a, v.b] } : { A:[0, 0], B:[2 * v.a, 0], C:[2 * v.b, 2 * v.c], P:[v.b, v.c], Q:[v.a + v.b, v.c] };
  Object.keys(FAR).forEach(K => { FAR[K].derive = q => { const v = q.v || (q.v = FV[K]()); return { z:FAR[K], v, P:farP(K, v) }; }; });
  function stepsFar(add, q, R, set){
    const z = R.z, L = z.L;
    if(set.pred) add("look", "Predict", "It looks true in this one.", { dur:420, ask:{ keep:true, hold:true, q:"What can you say?", ok:"c", opts:[["a", z.hold[0]], ["b", z.hold[1]], ["c", z.hold[2]]] } });
    add("which", "Put it somewhere easy", "A shape doesn’t change when you slide it or turn it. So put it where the algebra is easiest, without losing any shapes.", { dur:900, ask:{ q:"What should the corners be?", ok:"a", opts:z.place, why:{ a:"Yes. Letters stand for any numbers, and every zero makes the algebra shorter.", b:z.whyb, c:z.whyc } } });
    add("wh", "The corners as letters", z.two, { dur:900, ask:{ ms:900, q:z.ask.q, ok:"a", opts:z.ask.opts.map(([k, p]) => [k, LP(p)]), why:z.ask.why }, w:Object.keys(L).map(n => ({ h:`${n}${LP(L[n])}`, gate:"wh" })) });
    add("chk", z.fin[0], z.fin[1], { dur:1500, say:z.fin[2] });
    add("so", "So it is always true", "", { tipNow:() => z.end + (set.pred && S.votes.look === "c" ? " One picture couldn’t tell us, and now we don’t need one." : ""), say:`For every one of them,<br>${GR(z.pr)}.`, w:[{ h:`∴ ${z.pr}`, ans:true }] });
    add("live", "Explore", "Drag the corners. The picture changes, and the proof still works.", { side:letCard, sideKey:"live" });
  }

  const STEPS = { quad:stepsReal, tri:stepsReal, what:stepsReal, k:stepsKra, plans:stepsPlans, enough:stepsEnough, fourth:stepsFourth, order:stepsOrder, square:stepsSquare, puzzle:stepsPuzzle, line:stepsLine, kl:stepsKl, near:stepsNear, bis:stepsBis, kq:stepsKq, var:stepsFar, diag:stepsFar, hyp:stepsFar, mids:stepsFar };
  function stepsFor(add0, q, R, set){
    /* the right answer isn't always first: mixed up, but in the same order every time for the same question */
    const add = (id, t, tip, o) => { if(o && o.ask && o.ask.opts.length > 2 && !o.ask.keep) o.ask.opts = shufBy(q, o.ask.opts, id); add0(id, t, tip, o); };
    STEPS[q.kind](add, q, R, set);
  }

  /* =====================================================================
     THE PICTURES
     ===================================================================== */
  const CA = COL.tealD, CB = COL.times, CS = COL.start, CO = COL.step, CG = COL.ans, CR = COL.red, FILL = "rgba(13,148,136,.13)", AMB = "#fbbf24", KC = { g:CO, l:CS, m:CB };
  const spotOn = () => !!(S.q && atRest() && ST[S.step] && ST[S.step].spot), HR = () => clamp(G.u * .55, 9, 15);
  const ROAM = { x0:-7.6, x1:7.6, y0:-6.3, y1:6.5 }, PWIN = { x0:-.7, x1:13.7, y0:-1, y1:6.1 };
  /* everything this question will show: the plane holds it all from the start, so nothing jumps */
  function allP(){
    const q = S.q, R = S.R, K = q.kind; if(R.ap) return R.ap; let P;
    if(K === "quad" || K === "tri" || K === "what") P = ptsOf(R.z); else if(K === "k") P = [q.A, q.B, q.C]; else if(K === "plans") P = ptsOf(R.z).concat(R.P.filter(p => p.ce).flatMap(p => ptsOf(MORPH[p.ce].at(R.z, 1)))); else if(K === "enough") P = [q.A, q.B, q.C].concat(R.D); else if(K === "fourth") P = ptsOf(R.z).concat(R.D); else if(K === "order") P = ptsOf(R.z).concat([R.D[0]]);
    else if(K === "square") P = [q.z.A, q.z.B].concat(R.S.flatMap(s => s.P)); else if(K === "line" || K === "kl") P = [R.A, R.B, R.C]; else if(FAR[K]) P = Object.values(R.P); else P = [R.A, R.B].concat(R.H ? [R.H] : [], R.P ? [R.P] : []);
    return R.ap = P;
  }
  function winFor(k){
    const q = S.q, K = q.kind, id = idAt(k); if(K === "puzzle") return PWIN; const P = allP();
    if(["near", "bis", "kq", "enough"].includes(K)) return uni(ROAM, winOf(P, { pad:1.2, zero:false })); if(FAR[K]){ const w = winOf(P, { pad:1.7, zero:false }); return Object.assign(w, id === "live" ? { x0:w.x0 - 1, x1:w.x1 + 1, y1:w.y1 + 1 } : {}); }
    if(id !== "live" || K === "plans") return winOf(P, { pad:1.5, min:[8, 7] });
    return LVL() === "a" && P.every(p => p[0] >= 0 && p[1] >= 0) ? uni({ x0:-2, x1:11, y0:-2, y1:9 }, winOf(P, { pad:1.5 })) : uni(ROAM, winOf(P, { pad:1.3 }));
  }
  function planeNow(k){
    const at = j => planeF(boxAt(j), winFor(j)); let F = at(k);
    if(G.e < 1 && k > 0){ const A = at(k - 1); if(Math.abs(A.x0 - F.x0) + Math.abs(A.x1 - F.x1) + Math.abs(A.y0 - F.y0) + Math.abs(A.y1 - F.y1) + Math.abs(A.h - F.h) + Math.abs(A.y - F.y) > .01) F = planeMix(A, F, ease(seg(G.e, 0, .7))); }
    G.rc = { x0:F.x + 1, x1:F.R - 1, y0:F.y + 1, y1:F.B - 1 }; return F;
  }
  function planeAt(k){ const e = G.e; G.e = 1; const F = planeNow(k); G.e = e; return F; }

  /* ---------------- a shape, its corners and its marks ---------------- */
  const cenOf = z => { const P = ptsOf(z); return [P.reduce((a, p) => a + p[0], 0) / P.length, P.reduce((a, p) => a + p[1], 0) / P.length]; }, offC = (F, z, p) => { const c = F.P(cenOf(z)), a = F.P(p); return dist(a, c) < 1 ? [0, -1] : unit2(c, a); };
  function shapeS(sp, F, z, o){
    o = o || {}; const u = G.u, key = o.key || "", c = o.c || CA, op = o.o == null ? 1 : o.o, P = ptsOf(z).map(F.P); sp.push(pgS("sh" + key, P, { fill:o.fill || FILL, c:"none", sw:0, o:op, z:1 }));
    SIDES(z).forEach(s => { const [a, b] = endsOf(z, s); intS(sp, "s" + key + s, F, a, b, { c, o:op, sw:o.sw || Math.max(3.2, u * .2), dash:o.dash }); });
    if(o.names !== false) NMS(z).forEach(n => { const h = o.co === false ? n : o.lab ? o.lab[n] : PN(n, z[n]); ptS(sp, "p" + key + n, F, z[n], { h, c:o.nc || COL.ink, r:u * .34, off:offC(F, z, z[n]), pri:8, o:op }); });
  }
  /* a small mark on an interval: chevrons for parallel, ticks for equal. at: how far along */
  function chevS(sp, key, F, a, b, n, c, o){ const A = F.P(a), B = F.P(b), u = G.u, d = unit2(A, B), v = [-d[1], d[0]], M = lerp2(A, B, .6), w = u * .36; for(let i = 0; i < n; i++){ const t = (i - (n - 1) / 2) * u * .42, x = M[0] + d[0] * t, y = M[1] + d[1] * t; sp.push(plS(key + i, [[x - d[0] * w + v[0] * w, y - d[1] * w + v[1] * w], [x, y], [x - d[0] * w - v[0] * w, y - d[1] * w - v[1] * w]], c, Object.assign({ sw:Math.max(2.2, u * .15), z:3, soft:true }, o || {}))); } }
  function tickS(sp, key, F, a, b, n, c, o){ const A = F.P(a), B = F.P(b), u = G.u, d = unit2(A, B), v = [-d[1], d[0]], M = lerp2(A, B, (o && o.at) || .4), w = u * .42; for(let i = 0; i < n; i++){ const t = (i - (n - 1) / 2) * u * .32, x = M[0] + d[0] * t, y = M[1] + d[1] * t; sp.push(plS(key + i, [[x + v[0] * w, y + v[1] * w], [x - v[0] * w, y - v[1] * w]], c, Object.assign({ sw:Math.max(2.4, u * .15), z:3, soft:true }, o || {}))); } }
  const raS = (sp, key, F, V, a, b, c, o) => { const p = F.P(V), d = unit2(p, F.P(a)), e = unit2(p, F.P(b)), z = G.u * .78; sp.push(plS(key, [[p[0] + d[0] * z, p[1] + d[1] * z], [p[0] + (d[0] + e[0]) * z, p[1] + (d[1] + e[1]) * z], [p[0] + e[0] * z, p[1] + e[1] * z]], c, Object.assign({ sw:Math.max(2.4, G.u * .15), z:3, soft:true }, o || {}))); };
  function arcS(sp, key, F, V, a, b, c, o){ const p = F.P(V), A = F.P(a), B = F.P(b), t0 = Math.atan2(A[1] - p[1], A[0] - p[0]); let d = Math.atan2(B[1] - p[1], B[0] - p[0]) - t0; while(d > Math.PI) d -= 2 * Math.PI; while(d < -Math.PI) d += 2 * Math.PI; const r = G.u * .95, L = []; for(let i = 0; i <= 16; i++){ const t = t0 + d * i / 16; L.push([p[0] + r * Math.cos(t), p[1] + r * Math.sin(t)]); } sp.push(plS(key, L, c, Object.assign({ sw:Math.max(2.4, G.u * .15), z:3, soft:true }, o || {}))); if(o && o.h){ const t = t0 + d / 2, q = [p[0] + r * 2.1 * Math.cos(t), p[1] + r * 2.1 * Math.sin(t) + G.u * .3]; sp.push(txS(key + "t", q[0], q[1], o.h, { fs:G.u * .9, c, pri:6, o:o.o == null ? 1 : o.o, alts:[.5, 1.1, 1.8].map((n, i) => ({ x:q[0] + (q[0] - p[0]) * n, y:q[1] + (q[1] - p[1]) * n, pen:2 + i })) })); } }
  /* what the evidence says, marked on the shape. z where it is drawn, F0 the facts; op(ids) how much of each has arrived */
  function marksS(sp, F, z, FC, o){
    o = o || {}; const u = G.u, Q = isQ(z), key = o.key || "", op = o.op || (() => 1), e = s => endsOf(z, s), K = CORNER(z), other = (s, v) => z[s[0] === v ? s[1] : s[0]];
    FC.filter(f => f.k === "par" && f.t).forEach(f => { const n = f.a === "AB" ? 1 : 2, w = op(["g" + f.a, "g" + f.b]); if(w > 0) [f.a, f.b].forEach(s => { const [a, b] = e(s), up = s === "AD" ? 1 : 1; chevS(sp, "ch" + key + s, F, a, b, n, CO, { o:w }); }); });
    /* equal lengths: every length that is matched by another one gets the same ticks */
    const eqF = FC.filter(f => (f.k === "eq" || f.k === "ad" || f.k === "de") && f.t), grp = []; eqF.forEach(f => { const g = grp.filter(x => x.has(f.a) || x.has(f.b)), n = new Set([f.a, f.b]); g.forEach(x => { x.forEach(s => n.add(s)); grp.splice(grp.indexOf(x), 1); }); grp.push(n); }); grp.sort((a, b) => (a.has("AC") ? 1 : 0) - (b.has("AC") ? 1 : 0) || [...a].sort()[0].localeCompare([...b].sort()[0])).forEach((g, i) => g.forEach(s => { const w = op(["l" + s]), [a, b] = e(s); if(w > 0) tickS(sp, "tk" + key + s, F, a, b, i + 1, CS, { o:w, at:s === "AC" || s === "BD" ? .26 : .4 }); }));
    FC.filter(f => f.k === "ra").forEach(f => { const w = op((f.by === "p" ? ["l" + f.a, "l" + f.b, "l" + f.c] : ["g" + f.a, "g" + f.b])); if(w <= 0) return; if(f.t) raS(sp, "ra" + key + f.v, F, z[f.v], other(f.a, f.v), other(f.b, f.v), CG, { o:w }); else if(o.no && o.no(f)) arcS(sp, "ra" + key + f.v, F, z[f.v], other(f.a, f.v), other(f.b, f.v), CR, { o:w, h:"✗" }); });
    if(Q && FC.some(f => f.k === "dp" && f.t)){ const w = op(["gAC", "gBD"]), X = crossX(z); if(X && w > 0) raS(sp, "dp" + key, F, X, z.B, z.C, CG, { o:w }); }
  }
  function crossX(z){ const a = z.A, r = subV(z.C, z.A), s = subV(z.D, z.B), d = crV(r, s); if(Math.abs(d) < 1e-9) return null; const t = crV(subV(z.B, a), s) / d; return [a[0] + t * r[0], a[1] + t * r[1]]; }
  function diagS(sp, F, z, w, o){ w.forEach(s => { const [a, b] = endsOf(z, s); sp.push(plS("d" + s, [F.P(a), F.P(b)], (o && o.c) || CA, Object.assign({ sw:Math.max(2, G.u * .13), dash:"6 5", z:2, soft:true }, o || {}))); }); }
  /* a length written on the board, with its root drawn: √37 */
  function rootS(sp, key, x, y, d, c, o){
    o = o || {}; const u = G.u, fs = o.fs || u * 1.02, r = root(d), t = vs(r || d), w = txW(t, fs), g = r ? 0 : fs * .62, W = w + g + fs * .5, x0 = clamp(x - W / 2, 3, G.W - W - 3), y0 = clamp(y - fs * .72, 3, G.H - fs * 1.4), b = y0 + fs * 1.02, tx = x0 + fs * .25 + g;
    sp.push(rawS(key, `<rect x="${f1(x0)}" y="${f1(y0)}" width="${f1(W)}" height="${f1(fs * 1.36)}" rx="${f1(fs * .32)}" fill="#fff" stroke="${c}" stroke-width="1.5"/>${r ? "" : `<path d="M${f1(tx - g + fs * .04)} ${f1(b - fs * .28)}l${f1(fs * .12)} ${f1(-fs * .08)}l${f1(fs * .17)} ${f1(fs * .42)}l${f1(fs * .22)} ${f1(-fs * .92)}H${f1(tx + w + fs * .1)}" fill="none" stroke="${c}" stroke-width="${f1(Math.max(1.5, fs * .085))}" stroke-linejoin="round"/>`}<text x="${f1(tx)}" y="${f1(b)}" font-size="${f1(fs)}" class="mt" fill="${c}">${t}</text>`, { z:4, o:o.o == null ? 1 : o.o, keep:{ x0, x1:x0 + W, y0, y1:y0 + fs * 1.36 } }));
  }
  /* where a value goes: beside the middle of the interval, on the outside of the shape. side 1 = the outside */
  function besideP(F, z, s, gap, sg){ const [a, b] = endsOf(z, s), A = F.P(a), B = F.P(b), M = lerp2(A, B, .5), d = unit2(A, B), n = [-d[1], d[0]], c = F.P(cenOf(z)), k = (M[0] - c[0]) * n[0] + (M[1] - c[1]) * n[1] < 0 ? -1 : 1; return [M[0] + n[0] * k * gap * (sg || 1), M[1] + n[1] * k * gap * (sg || 1)]; }
  /* one measurement, big: its rise and run, its length, or its midpoint */
  function focusS(sp, F, z, id, o){
    o = o || {}; const { t, s } = readM(id), [a, b] = endsOf(z, s), u = G.u, w = o.o == null ? 1 : o.o, key = "fo" + id, [p, r] = a[0] <= b[0] ? [a, b] : [b, a], dx = Math.abs(r6(b[0] - a[0])), dy = r6(r[1] - p[1]); if(w <= 0) return;
    sp.push(plS(key + "h", [F.P(a), F.P(b)], KC[t], { sw:Math.max(4.4, u * .3), z:2, o:w * .85, soft:true }));
    if(t === "m"){ const M = midP(a, b); ptS(sp, key, F, M, { h:o.hide ? "?" : PT(M), c:CB, r:u * .4, off:s === "BD" ? [1, .6] : [-1, -.6], o:w, pri:7 }); return; }
    if(o.tri !== false) triR(sp, key, F, p, r, { ax:dx ? vs(dx) : null, ay:dy ? vs(dy) : null, c:KC[t], fillc:t === "l" ? "rgba(29,78,216,.10)" : null, mark:false, pri:6, o:w }); if(o.hide) return;
    const B = besideP(F, z, s, u * 1.15, 1); if(t === "l") rootS(sp, key + "v", B[0], B[1], d2(a, b), CS, { o:w }); else { const g = gradP(a, b); sp.push(txS(key + "v", B[0], B[1] + u * .35, gTm(g), { fs:u * 1.05, c:CO, bg:"#fff7ed", bc:"#fdba74", o:w, pri:7, alts:[[1.9, 1], [1.15, -1], [1.9, -1]].map(([k, sg], i) => { const P = besideP(F, z, s, u * k, sg); return { x:P[0], y:P[1] + u * .35, pen:3 + i * 3 }; }) })); }
  }
  const midDots = (sp, F, z, E, op) => { const m = ["AC", "BD"].filter(s => E.includes("m" + s)), P = m.map(s => midP(...endsOf(z, s))), same = P.length === 2 && dist(P[0], P[1]) < 1e-6; m.forEach((s, i) => { const w = op ? op(["m" + s]) : 1; if(w <= 0) return; sp.push(dotS("md" + s, F.P(P[i]), same ? CG : P.length === 2 ? CR : CB, G.u * (same && i ? .2 : .38), { z:4, o:w })); }); };

  /* ---------------- tab 1 ---------------- */
  function sceneReal(k){
    const q = S.q, R = S.R, id = idAt(k), sp = [], e = G.e, F = planeNow(k), live = id === "live", z = live ? needLive().z : R.z, Q = isQ(z), P = planE(q, R); planeS(sp, F);
    const E = live ? [] : id === "few" ? minE(q, R).sets[0] : evNow(k), nu = newE(k), t = id === "must" && !P.E.length ? null : id === "must" || id === "so" || /^g\d/.test(id) ? rv(k, id) : 1, op = ids => { if(live || !nu.length) return 1; const j = Math.max(-1, ...ids.map(x => nu.indexOf(x))); if(j < 0) return 1; const n = nu.length; return t == null ? seg(e, (j + .6) / (n + .6), (j + 1) / (n + .6)) : seg(t, (j + .5) / (n + .5), (j + 1) / (n + .5)); };
    shapeS(sp, F, z, { names:!live }); const dg = Q ? ["AC", "BD"].filter(s => E.some(m => m.slice(1) === s)) : [];
    if(id === "ev" && Q) diagS(sp, F, z, ["AC", "BD"].filter(s => !dg.includes(s)), { o:.4 }); dg.forEach(s => diagS(sp, F, z, [s], { o:nu.some(m => m.slice(1) === s) && !E.some(m => m.slice(1) === s && !nu.includes(m)) ? Math.max(...["g", "l", "m"].map(c => nu.includes(c + s) ? op([c + s]) : 0)) : 1 }));
    if(live){ const FC = factsOf(z, MEAS(z)).filter(f => f.t); if(Q && okShape(z, 0) && FC.some(f => ["dp", "de", "bis"].includes(f.k))) diagS(sp, F, z, ["AC", "BD"], { o:.45 }); marksS(sp, F, z, FC); NMS(z).forEach(n => handS(sp, "h" + n, F, z[n], PN(n, z[n]), CA, offC(F, z, z[n]))); return sp; }
    if(id === "card" || id === "look") return sp;
    /* only one wrong angle is marked: the first one found */
    const FC = factsOf(z, E), bad = Q ? badRa(FC) : FC.find(f => f.k === "ra" && !f.t && f.v === "B"), okP = Q && infer(z, E).yes.parallelogram; marksS(sp, F, z, FC, { op, no:f => f === bad && (Q ? q.claim === "rectangle" || q.claim === "square" : q.claim === "right") }); midDots(sp, F, z, E, op);
    if(id === "ev"){ const v = S.votes.ev; if(v && v.last) focusS(sp, F, z, v.last, { hide:v.wait }); }
    else if(id === "must" && t == null){ const n = nu.length, i = Math.min(n - 1, Math.floor(e * (n + .6))); if(e < 1) focusS(sp, F, z, nu[i], { o:Math.min(1, 1.6 * (1 - Math.abs(2 * (e * (n + .6) - i) - 1))) }); }
    else if(/^g\d/.test(id)){ if(t > 0) nu.forEach((m, i) => focusS(sp, F, z, m, { o:seg(t, i * .4, i * .4 + .5) })); }
    return sp;
  }
  /* a point that can be dragged, with its name */
  function handS(sp, key, F, p, h, c, off){ const P = F.P(p), u = G.u, fs = u * 1.02, C = roundP(P, txW(h, fs), fs, HR() + u * .1, off || [1, -1]); sp.push(hdlS(key, P, c, HR()), txS(key + "t", C[0].x, C[0].y, h, { fs, c, pri:8, alts:C.slice(1), z:4 })); }
  const inWin = (F, p) => p[0] > F.x0 + .2 && p[0] < F.x1 - .2 && p[1] > F.y0 + .2 && p[1] < F.y1 - .2;
  function sceneKra(k){
    const q = S.q, R = S.R, id = idAt(k), sp = [], u = G.u, e = G.e, F = planeNow(k), { A, B } = q, live = id === "live", v = S.votes[id], y = R.y; planeS(sp, F);
    const C = live ? [needLive().k, y] : q.C, Y = F.Y(y), g = live && !eqP(C, B) ? gradP(B, C) : R.w, ok = perpG(R.g, g), t = live || atS(k, "chk") ? 1 : id === "eq" ? rv(k, "eq") : 0, off = (p, o) => { const a = F.P(o), b = F.P(p), d = unit2(a, b); return d; };
    if(id !== "card") sp.push(plS("lv", [[F.x + 4, Y], [F.R - 4, Y]], COL.unk, { sw:2.2, dash:"5 6", z:1, soft:true, o:.8 }));
    intS(sp, "sAB", F, A, B, { c:CA }); ptS(sp, "A", F, A, { h:PN("A", A), c:COL.ink, off:off(A, B), pri:8 }); ptS(sp, "B", F, B, { h:PN("B", B), c:COL.ink, off:(d => [-d[0], -d[1]])(unit2([0, 0], (a => [a[0] + .01, a[1]])([off(A, B)[0] + off(q.C, B)[0], off(A, B)[1] + off(q.C, B)[1]]))), pri:8 });
    if(id === "grad" && v != null || atS(k, "wh") && !live && id !== "chk"){ const w = id === "grad" ? rv(k, "grad") : .75, [p, r] = A[0] < B[0] ? [A, B] : [B, A]; triR(sp, "T", F, p, r, { ax:vs(r[0] - p[0]), ay:vs(r[1] - p[1]), mark:false, o:w }); }
    /* the ray at right angles to AB */
    if(t < 1 && (id === "wh" && v != null || id === "eq")){ const w = id === "wh" ? rv(k, "wh") : 1, d = R.k > B[0] ? 1 : -1, E = rayEnd(F, B, R.w.v, d); sp.push(plS("ray", [F.P(B), lerp2(F.P(B), F.P(E), w)], CA, { sw:Math.max(2.4, u * .16), dash:"7 6", z:2, soft:true, fi:[0, .01] })); if(w >= 1) raS(sp, "ra", F, B, A, E, CG); }
    if(t > 0){ const Z = live ? C : lerp2(B, q.C, t); intS(sp, "sBC", F, B, Z, { c:live && ok ? CG : CA, fi:[0, .01] }); if(live || t >= 1){ const n = live && ok || !live; if(live) handS(sp, "hK", F, C, PN("C", C), ok ? CG : CA, off(C, B)); else ptS(sp, "C", F, C, { h:PN("C", C), c:CG, off:off(C, B), pri:8 }); if(n && !eqP(C, B)) raS(sp, "ra", F, B, A, C, CG); else if(live && !eqP(C, B)) arcS(sp, "ra", F, B, A, C, CR, { h:`${vs(angAt({ A, B, C }, "B"), 0)}°` }); } }
    if(t <= 0) { const a = F.x + u * 3, b = F.R - u * 3, [n, m] = q.C[0] < B[0] ? [b, a] : [a, b]; sp.push(txS("Cq", n, Y - u * .6, `C(~k~, ${vs(y)})`, { fs:u * 1.02, c:COL.unk, pri:7, alts:[{ x:n, y:Y + u * 1.2 }, { x:m, y:Y - u * .6, pen:6 }, { x:m, y:Y + u * 1.2, pen:6 }] })); }
    if(id === "eq" && t > .3 || id === "chk"){ const [p, r] = B[0] < q.C[0] ? [B, q.C] : [q.C, B]; if(id === "eq") triR(sp, "T2", F, p, r, { ax:vs(r[0] - p[0]), ay:vs(r[1] - p[1]), mark:false, o:seg(t, .5, 1) }); }
    if(id === "chk"){ const z = { A, B, C:q.C }; intS(sp, "sAC", F, A, q.C, { c:CA, dash:"7 6", o:seg(e, .2, .6) }); ["AB", "BC", "AC"].forEach((s, i) => { const P = besideP(F, z, s, u * 1.2, 1); rootS(sp, "lv" + s, P[0], P[1], lOf(z, s), CS, { o:seg(e, .4 + i * .15, .6 + i * .15) }); }); }
    return sp;
  }

  /* ---------------- tab 2 ---------------- */
  /* how far inside a corner a letter goes: further in when the corner is sharp */
  const inC = (z, n) => G.u * clamp(.85 / Math.sin(angAt(z, n) * Math.PI / 360), 1.05, 2.5);
  function scenePlans(k){
    const q = S.q, R = S.R, id = idAt(k), sp = [], u = G.u, e = G.e, F = planeNow(k), z = R.z, live = id === "live"; planeS(sp, F);
    if(id === "card" || id === "which"){ shapeS(sp, F, z, {}); return sp; }
    if(id === "half"){ const M = midP(z.A, z.C), a = Math.PI * ease(seg(e, .1, .9)), y = {}; NMS(z).forEach(n => { y[n] = addV(M, rotV(subV(z[n], M), -a)); }); shapeS(sp, F, z, { names:true }); if(e < 1){ shapeS(sp, F, y, { key:"t", c:CB, fill:"rgba(109,40,217,.12)", co:false, names:false }); NMS(z).forEach(n => { const P = F.P(y[n]), d = offC(F, y, y[n]), g = inC(z, n); sp.push(dotS("tp" + n, P, CB, u * .3, { z:4 }), txS("tl" + n, P[0] - d[0] * g, P[1] - d[1] * g + u * .35, n, { fs:u * 1.1, c:CB, own:true, fix:true, z:4 })); }); } else NMS(z).forEach((n, i) => { const w = "CDAB"[i], P = F.P(z[w]), d = offC(F, z, z[w]), g = inC(z, w); sp.push(txS("tl" + n, P[0] - d[0] * g, P[1] - d[1] * g + u * .35, n, { fs:u * 1.1, c:CB, own:true, fix:true, z:4 })); }); sp.push(dotS("mdAC", F.P(M), CB, u * .4, { z:4 }), txS("Mt", F.P(M)[0] + u * .8, F.P(M)[1] - u * .4, "~M~", { fs:u * 1.05, c:CB, pri:4, alts:[{ x:F.P(M)[0] - u * .8, y:F.P(M)[1] - u * .4 }, { x:F.P(M)[0], y:F.P(M)[1] + u * 1.4 }] })); diagS(sp, F, z, ["AC", "BD"], { o:.6 }); return sp; }
    const i = /^p\d/.test(id) ? +id[1] : -1, p = i >= 0 ? R.P[i] : R.P.find(x => x.ok && x.n === R.best), l = live ? needLive() : null, E = live ? l.E : p.E, FC = factsOf(z, E), ce = live ? l.ce : p.ce, t = live ? l.t || 0 : i >= 0 && ce ? rv(k, id) : 0, tt = t <= 0 ? 0 : live ? t : t < .55 ? ease(t / .55) : t < .75 ? 1 - ease((t - .55) / .2) * .35 : .65 + ease((t - .75) / .25) * .35, zz = ce && tt > 0 ? MORPH[ce].at(z, tt) : z;
    if(tt > 0) shapeS(sp, F, z, { key:"0", names:false, dash:"6 6", c:"#94a3b8", fill:"none", sw:2, o:Math.min(1, tt * 4) }); const dg = ["AC", "BD"].filter(s => E.some(m => m.slice(1) === s)); shapeS(sp, F, zz, tt > 0 ? { co:false, c:infer(z, E).yes[q.goal] ? CA : "#be185d", fill:"rgba(190,24,93,.10)" } : {});
    const n = E.length, op = ids => live || S.pr >= 1 && k === S.step || G.e >= 1 ? 1 : seg(e, .1 + .8 * Math.max(...ids.map(x => E.indexOf(x))) / n, .1 + .8 * (Math.max(...ids.map(x => E.indexOf(x))) + 1) / n);
    diagS(sp, F, zz, dg); marksS(sp, F, zz, FC, { op }); const mz = ["AC", "BD"].filter(s => E.includes("m" + s)); mz.forEach((s, j) => sp.push(dotS("md" + s, F.P(midP(...endsOf(zz, s))), mz.length === 2 ? CG : CB, u * (j ? .2 : .38), { z:4, o:op(["m" + s]) })));
    return sp;
  }
  function locS(sp, F, key, z, id, c, o){ const L = EV[id].L(z); if(L[0] === "circ") ringS(sp, key, F, L[1], Math.sqrt(L[2]), c, o); else if(L[0] === "line"){ const l = L[2][0] === 0 ? UP(L[1][0]) : thruL(rat(L[2][1], L[2][0]), L[1]); lineS(sp, key, F, l, c, Object.assign({ dash:"7 6", sw:2.6 }, o || {})); } else sp.push(plS(key, [F.P(z.B), F.P(L[1])], c, Object.assign({ dash:"7 6", sw:2.6, z:1, soft:true }, o || {})), dotS(key + "m", F.P(midP(z.A, z.C)), CB, G.u * .34, { z:4, o:o && o.o })); }
  function sceneEnough(k){
    const q = S.q, R = S.R, id = idAt(k), sp = [], u = G.u, e = G.e, F = planeNow(k), z = R.z, live = id === "live", { t:T, D, g, n, ok } = R; planeS(sp, F);
    const D0 = live ? needLive().D : id === "must" ? (ok ? g : lerp2(g, n, ease(rv(k, "must")))) : null, full = D0 && Object.assign({}, z, { D:D0 }), KL = [CO, CS];
    T.E.forEach((x, i) => { const s = "e" + (i + 1); if(atS(k, s)) locS(sp, F, "lo" + i, z, x, KL[i], { o:isS(k, s) ? seg(e, .2, .8) : 1 }); });
    if(full){ const good = live ? trueNames(full).includes(T.goal) : ok || rv(k, "must") <= 0, c = good ? CA : "#be185d"; sp.push(pgS("sh", ptsOf(full).map(F.P), { fill:good ? FILL : "rgba(190,24,93,.10)", c:"none", sw:0, z:1 })); ["DC", "AD"].forEach(s => { const [a, b] = endsOf(full, s); intS(sp, "s" + s, F, a, b, { c }); }); }
    ["AB", "BC"].forEach(s => { const [a, b] = endsOf(z, s); intS(sp, "s" + s, F, a, b, { c:CA }); });
    if(T.given && T.given[0] === "∠") raS(sp, "rg", F, z.B, z.A, z.C, CA); else if(T.given) ["AB", "BC"].forEach(s => { const [a, b] = endsOf(z, s); tickS(sp, "tg" + s, F, a, b, 1, CA, {}); });
    if(T.id === "m" || T.id === "dp") if(atS(k, "e1")) sp.push(plS("dAC", [F.P(z.A), F.P(z.C)], CA, { sw:Math.max(2, u * .13), dash:"6 5", z:1, soft:true, o:isS(k, "e1") ? seg(e, 0, .4) : .8 }));
    const c0 = full || { A:z.A, B:z.B, C:z.C }; ["A", "B", "C"].forEach(m => ptS(sp, "p" + m, F, z[m], { h:PN(m, z[m]), c:COL.ink, off:offC(F, c0, z[m]), pri:8 }));
    if(id === "find"){ const f = S.votes.find || { got:[] }; f.got.forEach(p => sp.push(dotS("f" + p, F.P(p), CG, u * .4, { z:4 }))); if(f.last && !f.got.some(p => eqP(p, f.last))) sp.push(...crossMk(F, f.last)); }
    if(id === "all" || id === "must") D.forEach((p, i) => { if(id === "must" && (eqP(p, g) || rv(k, "must") > 0 && n && eqP(p, n))) return; const w = id === "all" ? seg(e, i / D.length * .7, i / D.length * .7 + .25) : .55; sp.push(dotS("f" + p, F.P(p), CG, u * .4, { z:3, o:w })); if(id === "all" && D.length < 4) ptS(sp, "fl" + i, F, p, { h:PT(p), c:CG, r:u * .4, off:offC(F, c0, p), o:w, pri:6 }); });
    if(live) handS(sp, "hD", F, D0, PN("D", D0), CB, offC(F, full, D0)); else if(id === "must"){ const w = rv(k, "must"), at = ok || w <= 0 ? g : w >= 1 ? n : null; ptS(sp, "pD", F, D0, { h:at ? PN("D", at) : "D", c:CB, r:u * .42, off:offC(F, full, D0), pri:8 }); }
    return sp;
  }
  /* a place that was clicked and doesn't work */
  function crossMk(F, p, t){ const P = F.P(p), u = G.u, z = u * .42; return [plS("x1", [[P[0] - z, P[1] - z], [P[0] + z, P[1] + z]], CR, { sw:3, z:4, soft:true }), plS("x2", [[P[0] - z, P[1] + z], [P[0] + z, P[1] - z]], CR, { sw:3, z:4, soft:true })]; }

  /* ---------------- tab 3 ---------------- */
  const C3 = [CA, CB, "#b45309"], T3 = ["rgba(13,148,136,.13)", "rgba(109,40,217,.10)", "rgba(217,119,6,.13)"], ordP = (z, D, i) => (i === 0 ? [z.A, z.B, z.C, D[0]] : i === 1 ? [z.A, z.C, z.B, D[1]] : [z.A, z.B, D[2], z.C]);
  function parS(sp, F, z, D, i, o){ const P = ordP(z, D, i).map(F.P); sp.push(pgS("pr" + i, P, Object.assign({ fill:T3[i], c:C3[i], sw:Math.max(2.4, G.u * .15), z:1 }, o || {}))); }
  function sceneFour(k){
    const q = S.q, R = S.R, id = idAt(k), sp = [], u = G.u, e = G.e, F = planeNow(k), live = id === "live", l = live ? needLive() : null, z = live ? l.z : R.z, D = thirds(z), ord = q.kind === "order", v = S.votes[id]; planeS(sp, F);
    const nD = i => i === 0 ? "D" : "D" + ["", "₂", "₃"][i], show = live ? (l.w === 3 ? [0, 1, 2] : [l.w]) : [], flat = Math.abs(cross3(z.A, z.B, z.C)) < 1e-9, cc = p => offC(F, { A:z.A, B:z.B, C:z.C }, p), tri = { A:z.A, B:z.B, C:z.C };
    if(live){ if(!flat) show.forEach(i => parS(sp, F, z, D, i)); if(!flat && l.big && l.w === 3) sp.push(pgS("bg", D.map(F.P), { fill:"none", c:CG, sw:2.6, dash:"8 6", z:2 })); show.forEach(i => { if(!flat) ptS(sp, "pd" + i, F, D[i], { h:PT(D[i]), c:C3[i], r:u * .36, off:cc(D[i]), pri:6 }); }); }
    if(id === "find"){ const f = S.votes.find || { got:[] }; f.got.forEach(p => { const i = D.findIndex(d => eqP(d, p)); parS(sp, F, z, D, i); ptS(sp, "pd" + i, F, D[i], { h:PT(D[i]), c:C3[i], r:u * .36, off:cc(D[i]), pri:6 }); }); if(f.last && !D.some(d => eqP(d, f.last))) sp.push(...crossMk(F, f.last)); }
    const one = id === "go" || id === "mid" || ord && ["wh", "eq"].includes(id);
    if(id === "all" || id === "big"){ [0, 1, 2].forEach(i => { const w = id === "all" ? seg(e, i * .28, i * .28 + .34) : 1; parS(sp, F, z, D, i, { o:id === "big" ? 1 - .55 * seg(e, .2, .7) : w }); ptS(sp, "pd" + i, F, D[i], { h:PT(D[i]), c:C3[i], r:u * .36, off:cc(D[i]), o:w, pri:6 }); }); if(id === "big"){ const t = seg(e, .3, .95), L = [D[0], D[1], D[2], D[0]]; for(let i = 0; i < 3; i++){ const w = seg(t, i / 3, (i + 1) / 3); if(w > 0) sp.push(plS("bg" + i, [F.P(L[i]), lerp2(F.P(L[i]), F.P(L[i + 1]), w)], CG, { sw:Math.max(2.8, u * .18), z:2, soft:true, fi:[0, .01] })); if(v != null){ const M = midP(L[i], L[i + 1]), r = rv(k, "big"); tickS(sp, "ta" + i, F, L[i], M, i + 1, CG, { o:r, at:.5 }); tickS(sp, "tb" + i, F, M, L[i + 1], i + 1, CG, { o:r, at:.5 }); } } } }
    const st = (key, a, b, c, w) => { const [p, r] = [a, b], dx = r[0] - p[0], dy = r[1] - p[1]; triR(sp, key, F, p, r, { ax:dx ? vs(Math.abs(dx)) : null, ay:dy ? vs(Math.abs(dy)) : null, c, mark:false, t:w, pri:6 }); };
    if(ord && !live && id !== "card"){ ["AB", "BC"].forEach(s => { const [a, b] = endsOf(z, s); intS(sp, "s" + s, F, a, b, { c:CA }); }); }
    if(id === "go"){ const t = rv(k, "go"); if(!ord) sp.push(pgS("pr0", ordP(z, D, 0).map(F.P), { fill:T3[0], c:C3[0], sw:2, o:.5, z:1 })); if(v != null){ st("T1", z.B, z.C, CO, seg(t, 0, .5)); if(!ord && t > .5) st("T2", z.A, D[0], CO, seg(t, .5, 1)); if(!ord && t >= 1) ptS(sp, "pd0", F, D[0], { h:PN("D", D[0]), c:CG, r:u * .4, off:cc(D[0]), pri:7 }); } }
    if(ord && id === "wh"){ const t = rv(k, "wh"); st("T1", z.B, z.C, CO, 1); if(v != null){ st("T2", z.A, D[0], CO, seg(t, 0, .7)); if(t > .7) parS(sp, F, z, D, 0, { o:seg(t, .7, 1), fi:[0, .01] }); if(t >= .7) ptS(sp, "pd0", F, D[0], { h:PN("D", D[0]), c:CG, r:u * .4, off:cc(D[0]), pri:7 }); } }
    if(id === "mid" || id === "eq"){ parS(sp, F, z, D, 0); const M = midP(z.A, z.C), a = seg(e, .1, .5), w = id === "eq" ? 1 : a; sp.push(plS("dAC", [F.P(z.A), lerp2(F.P(z.A), F.P(z.C), w)], CB, { sw:2.6, dash:"6 5", z:2, soft:true, fi:[0, .01] }), plS("dBD", [F.P(z.B), lerp2(F.P(z.B), F.P(D[0]), id === "eq" ? 1 : seg(e, .3, .7))], CB, { sw:2.6, dash:"6 5", z:2, soft:true, fi:[0, .01] })); ptS(sp, "M", F, M, { h:PT(M), c:CB, r:u * .4, off:[1, -.3], o:id === "eq" ? 1 : seg(e, .6, .9), pri:6 }); ptS(sp, "pd0", F, D[0], { h:PN("D", D[0]), c:CG, r:u * .4, off:cc(D[0]), pri:7 }); }
    ["A", "B", "C"].forEach(n => live ? handS(sp, "h" + n, F, z[n], PN(n, z[n]), COL.line, flat ? [0, -1] : cc(z[n])) : ptS(sp, "p" + n, F, z[n], { h:PN(n, z[n]), c:COL.ink, r:u * .36, off:id === "all" || id === "big" || one ? [cc(z[n])[0], cc(z[n])[1]] : cc(z[n]), pri:8 })); return sp;
  }
  /* rise and run, with more places to put the small numbers when a side is only 1 long */
  function triR(sp, key, F, a, b, o){
    triS(sp, key, F, a, b, o); const f = o.fs || G.u * .98; sp.forEach(s => { if((s.k === key + "b" || s.k === key + "a") && s.alts){ s.bg = "none"; const w = s.x; s.alts = s.alts.concat(s.k.endsWith("b") ? [[1.3, 1.1], [1.3, -1.1], [2.2, 0], [0, 1.9], [0, -1.9]].map(([x, y]) => ({ x:w + Math.sign(F.X(b[0]) - F.X(a[0]) || 1) * f * x * .9, y:s.y + f * y, pen:6 })) : [[0, 1.3, 4], [1.2, 0, 5], [-1.2, 0, 5], [0, 1.9, 6], [1.6, 1.3, 6], [-1.6, 1.3, 6], [2.2, 0, 6], [-2.2, 0, 6]].map(([x, y, n]) => ({ x:w + f * x, y:s.y + f * y * (F.Y(a[1]) >= F.Y(b[1]) ? 1 : -1), pen:n }))); } });
  }
  function sceneSquare(k){
    const q = S.q, R = S.R, id = idAt(k), sp = [], u = G.u, e = G.e, F = planeNow(k), live = id === "live", l = live ? needLive() : null, z = live ? l.z : R.z, Sq = live ? squaresOf(z) : R.S, v = S.votes[id]; planeS(sp, F); const { A, B } = z, U = subV(B, A), sq = (i, o) => sp.push(pgS("sq" + i, (i < 2 ? [A, B, Sq[i].P[0], Sq[i].P[1]] : [A, Sq[2].P[1], B, Sq[2].P[0]]).map(F.P), Object.assign({ fill:T3[i], c:C3[i], sw:Math.max(2.6, u * .16), z:1 }, o || {}))), nm = (i, o) => Sq[i].P.forEach((p, j) => ptS(sp, "q" + i + j, F, p, Object.assign({ h:PT(p), c:C3[i], r:u * .34, off:unit2(F.P(midP(A, B)), F.P(p)), pri:6 }, o || {})));
    const st = (key, a, b, w, c) => { const dx = b[0] - a[0], dy = b[1] - a[1]; triR(sp, key, F, a, b, { ax:dx ? vs(Math.abs(dx)) : null, ay:dy ? vs(Math.abs(dy)) : null, c:c || CO, mark:false, t:w, pri:5 }); };
    if(live){ [0, 1, 2].forEach(i => { if(l.on[i]){ sq(i); nm(i); } }); if(l.on[2]) sp.push(dotS("M", F.P(Sq[2].M), C3[2], u * .3, { z:4 })); intS(sp, "sAB", F, A, B, { c:COL.line }); const o = unit2(F.P(A), F.P(B)); handS(sp, "hA", F, A, PN("A", A), COL.line, [-o[0], -o[1]]); handS(sp, "hB", F, B, PN("B", B), COL.line, o); return sp; }
    if(id !== "card" && id !== "which") intS(sp, "sAB", F, A, B, { c:CA });
    if(id === "turn"){ const t = rv(k, "turn"); st("T1", A, B, 1); if(v != null){ const a = Math.PI / 2 * ease(t), P = addV(B, rotV(U, a)); intS(sp, "sBC", F, B, P, { c:CA, fi:[0, .01] }); if(t >= 1){ st("T2", B, Sq[0].P[0], 1); raS(sp, "ra", F, B, A, P, CG); ptS(sp, "q00", F, Sq[0].P[0], { h:PN("C", Sq[0].P[0]), c:C3[0], off:unit2(F.P(A), F.P(P)), pri:7 }); } } }
    if(id === "other"){ sq(0, { o:seg(e, 0, .35) }); nm(0, { o:seg(e, .2, .4) }); sq(1, { o:seg(e, .5, .85) }); nm(1, { o:seg(e, .75, .95) }); }
    if(id === "diag"){ sq(0, { o:.35 }); sq(1, { o:.35 }); const w = seg(e, .35, .75), M = Sq[2].M; if(w > 0) sp.push(plS("dg", [lerp2(F.P(M), F.P(Sq[2].P[0]), w), lerp2(F.P(M), F.P(Sq[2].P[1]), w)], C3[2], { sw:2.6, dash:"6 5", z:3, soft:true, fi:[0, .01] })); sp.push(dotS("M", F.P(M), C3[2], u * .36, { z:4, o:seg(e, .05, .3) })); sq(2, { o:seg(e, .7, 1), z:2 }); nm(2, { o:seg(e, .8, 1) }); }
    if(id === "chk"){ sq(0); nm(0); raS(sp, "ra", F, B, A, Sq[0].P[0], CG); tickS(sp, "t1", F, A, B, 1, CS, { o:seg(e, .3, .7) }); tickS(sp, "t2", F, B, Sq[0].P[0], 1, CS, { o:seg(e, .3, .7) }); }
    const o = unit2(F.P(A), F.P(B)); ptS(sp, "pA", F, A, { h:PN("A", A), c:COL.ink, off:[-o[0], -o[1]], pri:8 }); ptS(sp, "pB", F, B, { h:PN("B", B), c:COL.ink, off:o, pri:8 }); return sp;
  }

  /* ---------------- tab 4 ---------------- */
  /* the four pieces of the missing-square puzzle: where each one is in the first picture, and how far it moves */
  const PZ = [{ k:"a", P:[[0, 0], [8, 0], [8, 3]], to:[5, 2], c:["#fecaca", "#b91c1c"] }, { k:"b", P:[[8, 3], [13, 3], [13, 5]], to:[-8, -3], c:["#99f6e4", "#0f766e"] }, { k:"c", P:[[8, 1], [10, 1], [10, 2], [13, 2], [13, 3], [8, 3]], to:[-3, -1], c:["#fed7aa", "#c2410c"] }, { k:"d", P:[[8, 0], [13, 0], [13, 2], [10, 2], [10, 1], [8, 1]], to:[0, 0], c:["#bbf7d0", "#15803d"] }];
  function pzS(sp, F, t, o){ const o1 = o == null ? 1 : o; PZ.forEach((p, i) => { const w = ease(seg(t, i * .1, .7 + i * .1)), lift = Math.sin(Math.PI * w) * (i % 2 ? -.5 : .5) * (p.to[0] || p.to[1] ? 1 : 0), v = [p.to[0] * w, p.to[1] * w + lift]; sp.push(pgS("pz" + p.k, p.P.map(q => F.P(addV(q, v))), { fill:p.c[0], c:p.c[1], sw:1.8, z:1, o:o1 })); }); if(t >= 1) sp.push(pgS("hole", [[7, 0], [8, 0], [8, 1], [7, 1]].map(F.P), { fill:"#fff", c:CR, sw:3, z:2, o:o1 })); }
  function scenePuzzle(k){
    const R = S.R, id = idAt(k), sp = [], u = G.u, e = G.e, F = planeNow(k), v = S.votes[id], live = id === "live", l = live ? needLive() : null, t = live ? l.t : id === "card" ? 0 : id === "go" ? e : 1; planeS(sp, F);
    pzS(sp, F, t, id === "bend" ? 1 - .72 * seg(e, .1, .5) : 1); const O0 = [0, 0], A1 = [8, 3], B1 = [5, 2], Z = [13, 5];
    if(id === "go" && e >= 1 || id === "which") sp.push(txS("holt", F.X(7.5), F.Y(.5) + u * .35, "?", { fs:u * 1.2, c:CR, own:true, fix:true, z:4 }));
    if(id === "grad" && v != null){ const r = rv(k, "grad"); triS(sp, "T1", F, O0, B1, { ax:"5", ay:"2", mark:false, fill:false, t:seg(r, 0, .5) }); if(r > .5) triS(sp, "T2", F, B1, Z, { ax:"8", ay:"3", mark:false, fill:false, t:seg(r, .5, 1) }); }
    if(id === "bend"){ const w = seg(e, .4, .8); sp.push(pgS("gap", [O0, B1, Z, A1].map(F.P), { fill:"#f43f5e", c:"#be123c", sw:1.2, z:2, o:w })); [["n1", B1], ["n2", A1]].forEach(([n, p], i) => ptS(sp, n, F, p, { h:PT(p), c:COL.ink, r:u * .28, off:i ? [1, 1] : [-1, -1], o:w, pri:6 })); }
    if(id === "bend" || id === "grad"){ ptS(sp, "e0", F, O0, { h:null, c:COL.ink, r:u * .28 }); ptS(sp, "e1", F, Z, { h:PT(Z), c:COL.ink, r:u * .28, off:[-1, -.6], pri:6 }); if(id === "grad") ptS(sp, "n1", F, B1, { h:PT(B1), c:COL.ink, r:u * .28, off:[-1, -1], pri:6 }); }
    if(live){ if(l.st) sp.push(plS("str", [F.P(O0), F.P(Z)], COL.ink, { sw:2, dash:"9 6", z:3 })); if(l.gap) sp.push(pgS("gap", [O0, B1, Z, A1].map(F.P), { fill:"#f43f5e", c:"#be123c", sw:1.2, z:3, o:1 })); }
    return sp;
  }
  function sceneLine(k){
    const q = S.q, R = S.R, id = idAt(k), sp = [], u = G.u, e = G.e, F = planeNow(k), v = S.votes[id], live = id === "live", l = live ? needLive() : null, kl = q.kind === "kl", { A, B } = R, C = live ? l.C : R.C, L = thruL(R.g1, A), up = R.g1.v > 0; planeS(sp, F);
    const o1 = [-1, up ? -1 : 1], tr = (key, a, b, w, o) => { const [p, r] = a[0] < b[0] ? [a, b] : [b, a]; if(!eqP(a, b)) triR(sp, key, F, p, r, Object.assign({ ax:r[0] - p[0] ? vs(r[0] - p[0]) : null, ay:r[1] - p[1] ? vs(r[1] - p[1]) : null, mark:false, t:w }, o || {})); };
    if(kl && id !== "card"){ const X = q.up ? F.X(R.C[0]) : F.Y(R.C[1]); sp.push(plS("vb", q.up ? [[X, F.B - 4], [X, F.y + 4]] : [[F.x + 4, X], [F.R - 4, X]], COL.unk, { sw:2.2, dash:"5 6", z:1, soft:true, o:.85 })); }
    const got = !kl || live || atS(k, "chk") || id === "eq" && rv(k, "eq") >= 1;
    if(live){ const g = eqP(C, B) ? null : gradP(B, C), on = g && sameG(g, R.g1); lineS(sp, "line", F, L, on ? CG : "#94a3b8", { dash:on ? null : "7 6", sw:on ? lw() : 2.4 }); intS(sp, "s1", F, A, B, { c:CA }); if(g) intS(sp, "s2", F, B, C, { c:on ? CG : CB }); tr("T1", A, B, 1, { o:.8 }); if(g) tr("T2", B, C, 1, { o:.8, c:on ? CO : CB }); ptS(sp, "A", F, A, { h:PN("A", A), off:o1, pri:8 }); ptS(sp, "B", F, B, { h:PN("B", B), off:o1, pri:8 }); handS(sp, "hC", F, C, PN("C", C), on ? CG : CB, [1, up ? 1 : -1]); return sp; }
    if(id === "go" && v != null) tr("T1", A, B, rv(k, "go")); if(["grad", "say", "chk", "eq"].includes(id) && (atS(k, "go"))) tr("T1", A, B, 1, { o:id === "chk" ? .5 : 1 });
    if(!["card", "look"].includes(id)) intS(sp, "s1", F, A, B, { c:CA, o:id === "go" ? seg(e, 0, .5) : 1 });
    if(!kl && (id === "grad" && v != null || id === "say")) { tr("T2", B, C, id === "grad" ? rv(k, "grad") : 1, { c:CB }); } if(!kl && atS(k, "grad")) intS(sp, "s2", F, B, C, { c:CB, o:id === "grad" ? seg(e, 0, .5) : 1 });
    if(kl && id === "grad"){ const d = (q.up ? R.C[0] - B[0] : (R.C[1] - B[1]) / R.g1.v) > 0 ? 1 : -1, E = rayEnd(F, B, R.g1.v, d); sp.push(plS("ray", [F.P(B), lerp2(F.P(B), F.P(E), seg(e, .2, .9))], CA, { sw:2.8, dash:"7 6", z:2, soft:true, fi:[0, .01] })); }
    if(kl && id === "eq"){ const t = rv(k, "eq"), E = rayEnd(F, B, R.g1.v, (q.up ? R.C[0] - B[0] : (R.C[1] - B[1]) / R.g1.v) > 0 ? 1 : -1); sp.push(plS("ray", [F.P(B), F.P(E)], CA, { sw:2.8, dash:"7 6", z:2, soft:true })); if(v != null) tr("T2", B, R.C, t, { c:CB }); }
    if(id === "chk"){ if(!kl){ lineS(sp, "line", F, L, CG, { t:seg(e, .1, .8), from:A[0], sw:lw() * .8, dash:R.yes ? null : "7 6" }); if(!R.yes){ const y = yOf(L, C[0]); sp.push(plS("mis", [F.P([C[0], y]), F.P(C)], CR, { sw:3, z:3, soft:true, o:seg(e, .7, 1) }), dotS("miz", F.P([C[0], y]), CG, u * .3, { z:4, o:seg(e, .7, 1) })); } } else { intS(sp, "s2", F, B, R.C, { c:CA }); tr("T3", A, R.C, seg(e, .1, .9), { c:CO }); } }
    ptS(sp, "A", F, A, { h:PN("A", A), off:o1, pri:8 }); ptS(sp, "B", F, B, { h:PN("B", B), off:o1, pri:8 }); if(got) ptS(sp, "C", F, C, { h:PN("C", C), c:kl ? CG : COL.ink, off:[1, up ? 1 : -1], pri:8 }); else { const cx = q.up ? F.X(R.C[0]) : (F.X(R.C[0]) + F.R) / 2, h = q.up ? `C(${vs(R.C[0])}, ~k~)` : `C(~k~, ${vs(R.C[1])})`, X = F.X(R.C[0]), Y = F.Y(R.C[1]), w = txW(h, u) / 2 + u * .5; sp.push(txS("Cq", q.up ? X + w : F.R - w - u * 1.5, q.up ? F.y + u * 1.5 : Y - u * .6, h, { fs:u * 1.02, c:COL.unk, pri:7, alts:q.up ? [{ x:X - w, y:F.y + u * 1.5 }, { x:X + w, y:F.B - u }, { x:X - w, y:F.B - u }] : [{ x:F.x + w + u * .4, y:Y - u * .6 }, { x:F.R - w - u * .4, y:Y + u * 1.2 }, { x:F.x + w + u * .4, y:Y + u * 1.2 }] })); }
    return sp;
  }

  /* ---------------- tab 5 ---------------- */
  /* a place on the map: a round badge with its picture */
  function placeS(sp, key, F, p, ic, c, h, off, o){ const P = F.P(p), u = G.u, r = u * .86, w = o == null ? 1 : o; sp.push(rawS(key, `<circle cx="${f1(P[0])}" cy="${f1(P[1])}" r="${f1(r)}" fill="#fff" stroke="${c}" stroke-width="2.6"/><svg x="${f1(P[0] - r * .66)}" y="${f1(P[1] - r * .66)}" width="${f1(r * 1.32)}" height="${f1(r * 1.32)}" viewBox="0 0 24 24"><path d="${ic}" fill="none" stroke="${c}" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>`, { z:4, o:w, keep:{ x0:P[0] - r, x1:P[0] + r, y0:P[1] - r, y1:P[1] + r } })); if(h){ const fs = u * 1.02, C = roundP(P, txW(h, fs), fs, r, off || [0, 1]); sp.push(txS(key + "t", C[0].x, C[0].y, h, { fs, c, pri:8, alts:C.slice(1), z:4, o:w })); } }
  const MEI = { house:"M4 11l8-7 8 7M6 10v10h12V10M10 20v-5h4v5", phone:"M8 3h8v18H8zM11 18h2", crash:"M12 4l9 16H3zM12 10v4M12 17h.01", party:"M12 14a5 6 0 1 0-.01 0zM12 14l-1 2h2zM12 16c0 2-1.500 2-1.500 5" };
  /* the plane cut in two by a line: the half that a point is on */
  function halfP(F, L, p){ const box = [[F.x0, F.y0], [F.x1, F.y0], [F.x1, F.y1], [F.x0, F.y1]], g = L.k ? q => q[0] - L.k.v : q => q[1] - L.m.v * q[0] - L.c.v, s = Math.sign(g(p)), out = []; box.forEach((a, i) => { const b = box[(i + 1) % 4], u = g(a) * s, w = g(b) * s; if(u >= 0) out.push(a); if(u * w < 0) out.push(lerp2(a, b, u / (u - w))); }); return out; }
  const CPA = "#c2410c", CPB = "#0369a1";
  function sceneBis(k){
    const q = S.q, R = S.R, id = idAt(k), sp = [], u = G.u, e = G.e, F = planeNow(k), near = q.kind === "near", kq = q.kind === "kq", live = id === "live", l = live ? needLive() : null, A = live ? l.A : R.A, B = live ? l.B : R.B, L = live ? bisOf(A, B) : R.L, M = midP(A, B), v = S.votes[id], ic = near ? R.p.ic : null, me = near ? MEI[R.p.me] : null, d = unit2(F.P(A), F.P(B)), oA = near ? [d[0] < 0 ? 1 : -1, -.15] : [-d[0], -d[1]], oB = near ? [d[0] < 0 ? -1 : 1, -.15] : d, bdg = (key, p, n, ic1, c, off) => { sp.push(hdlS(key, F.P(p), c, u * .86)); placeS(sp, key + "b", F, p, ic1, c, n, off); };
    const P0 = live ? l.P : near ? R.H : kq ? R.P : null, end = (key, p, n, c, off) => near ? placeS(sp, key, F, p, ic, c, live || !["card", "look"].includes(id) ? PN(n, p) : n, off) : live && !kq ? null : ptS(sp, key, F, p, { h:PN(n, p), c, r:u * .42, off, pri:8 });
    const reg = w => { if(w > 0){ [[A, "rgba(249,115,22,.15)", "rA"], [B, "rgba(14,165,233,.16)", "rB"]].forEach(([p, c, n]) => { const H = halfP(F, L, p); if(H.length > 2) sp.push(pgS(n, H.map(F.P), { fill:c, c:"none", sw:0, z:0, o:w })); }); } };
    planeS(sp, F); const ln = (t, c, o) => lineS(sp, "bis", F, L, c || CG, Object.assign({ t, from:M[0] }, o || {})), jn = (w, o) => sp.push(plS("jn", [F.P(A), F.P(B)], COL.line, Object.assign({ sw:2.4, dash:"6 5", z:1, soft:true, o:w }, o || {}))), hv = w => { tickS(sp, "h1", F, A, M, 1, CB, { o:w, at:.5 }); tickS(sp, "h2", F, M, B, 1, CB, { o:w, at:.5 }); };
    const dl = (key, p, X, c, w, val) => { sp.push(plS(key, [F.P(p), F.P(X)], c, { sw:Math.max(2.6, u * .17), z:2, o:w })); if(val){ const a = F.P(p), b = F.P(X), m = lerp2(a, b, .5), n = unit2(a, b); rootS(sp, key + "v", m[0] - n[1] * u * .1, m[1] + n[0] * u * .1, d2(p, X), c, { o:w }); } };
    if(live){
      const three = near && l.C, C = l.C, a = d2(P0 || M, A), b = d2(P0 || M, B); if(near) reg(1); if(!kq || l.sh){ ln(1); jn(.7); hv(1); if(!L.k && L.m.n !== 0 || L.k || L.m.n === 0) raS(sp, "ra", F, M, B, L.k ? [M[0], M[1] + 1] : [M[0] + 1, M[1] + L.m.v], CG); }
      if(three){ [[A, C, "b2"], [B, C, "b3"]].forEach(([p, s, n]) => { if(!eqP(p, s)) lineS(sp, n, F, bisOf(p, s), "#64748b", { sw:2.4, dash:"8 6" }); }); const O3 = cirC(A, B, C); if(O3 && inWin(F, O3)){ ringS(sp, "cc", F, O3, dist(O3, A), CG, { o:.8 }); sp.push(dotS("O3", F.P(O3), CG, u * .4, { z:4 })); } }
      if(P0){ const eqd = Math.abs(a - b) < 1e-6; dl("dA", P0, A, eqd ? CG : CPA, 1, true); dl("dB", P0, B, eqd ? CG : CPB, 1, true); if(kq){ const up = q.up, X = up ? F.X(P0[0]) : F.Y(P0[1]); sp.push(plS("vb", up ? [[X, F.B - 4], [X, F.y + 4]] : [[F.x + 4, X], [F.R - 4, X]], COL.unk, { sw:2, dash:"5 6", z:1, soft:true, o:.8 })); } if(near) bdg("hP", P0, PT(P0), me, eqd ? CG : COL.ink, [0, 1]); else handS(sp, "hP", F, P0, PN("P", P0), eqd ? CG : COL.ink, [0, -1]); }
      if(near){ bdg("hA", A, PN("A", A), ic, CPA, oA); bdg("hB", B, PN("B", B), ic, CPB, oB); if(C) bdg("hC", C, PN("C", C), ic, CB, [0, -1]); } else if(!kq){ handS(sp, "hA", F, A, PN("A", A), CPA, oA); handS(sp, "hB", F, B, PN("B", B), CPB, oB); if(C) handS(sp, "hC", F, C, PN("C", C), CB, [0, -1]); } else { ptS(sp, "pA", F, A, { h:PN("A", A), c:CPA, r:u * .42, off:oA, pri:8 }); ptS(sp, "pB", F, B, { h:PN("B", B), c:CPB, r:u * .42, off:oB, pri:8 }); }
      return sp;
    }
    if(near){
      const bd = atS(k, "bdy"); if(bd) reg(id === "bdy" ? seg(e, .2, .8) : id === "mid" || atS(k, "mid") ? .5 : 1);
      if(id === "wh" && v != null){ const t = rv(k, "wh"); dl("dA", P0, A, CPA, seg(t, 0, .4), t > .3); dl("dB", P0, B, CPB, seg(t, .4, .8), t > .7); }
      const pts = [M].filter(p => p.every(isInt)).concat(R.on), t = id === "which" ? seg(e, 0, .5) : bd ? 1 : 0; if(id === "find"){ const f = S.votes.find || { got:[] }; f.got.forEach(p => sp.push(dotS("f" + p, F.P(p), CG, u * .4, { z:3 }))); if(f.last && !f.got.some(p => eqP(p, f.last))){ sp.push(...crossMk(F, f.last)); } if(f.last){ const on = d2(f.last, A) === d2(f.last, B); dl("dA", f.last, A, on ? CG : CPA, .9, true); dl("dB", f.last, B, on ? CG : CPB, .9, true); } }
      if(t > 0 && !atS(k, "mid")) pts.filter(p => inWin(F, p)).forEach((p, i, a) => sp.push(dotS("f" + p, F.P(p), CG, u * .4, { z:3, o:id === "which" ? seg(t, i / a.length * .8, i / a.length * .8 + .2) : .8 })));
      if(id === "which"){ const r = rv(k, "which"); if(v != null){ ln(r); jn(r * .8); hv(seg(r, .5, 1)); if(r >= 1 && !L.k) raS(sp, "ra", F, M, B, [M[0] + 1, M[1] + L.m.v], CG); } } else if(bd){ ln(1); jn(.8); hv(1); if(!L.k) raS(sp, "ra", F, M, B, [M[0] + 1, M[1] + L.m.v], CG); }
      if(!atS(k, "mid") && id !== "find" && id !== "which") placeS(sp, "H", F, P0, me, COL.ink, id === "card" || id === "look" ? null : PT(P0), [0, 1]);
    }
    if(kq){
      const up = q.up, X = up ? F.X(P0[0]) : F.Y(P0[1]), t = atS(k, "bis") ? 1 : id === "eq" ? rv(k, "eq") : 0, h = up ? `P(${vs(P0[0])}, ~k~)` : `P(~k~, ${vs(P0[1])})`; if(id !== "card") sp.push(plS("vb", up ? [[X, F.B - 4], [X, F.y + 4]] : [[F.x + 4, X], [F.R - 4, X]], COL.unk, { sw:2.2, dash:"5 6", z:1, soft:true, o:.85 }));
      if(t >= .3){ dl("dA", P0, A, CPA, seg(t, .3, .7), true); dl("dB", P0, B, CPB, seg(t, .5, 1), true); } if(t >= 1) ptS(sp, "pP", F, P0, { h:PN("P", P0), c:CG, r:u * .42, off:up ? [P0[0] > M[0] ? 1 : -1, 0] : [0, P0[1] > M[1] ? -1 : 1], pri:8 }); else { const w = txW(h, u) / 2 + u * .5; sp.push(txS("Pq", up ? X + w : F.R - w - u * 1.5, up ? F.y + u * 1.5 : X - u * .6, h, { fs:u * 1.02, c:COL.unk, pri:7, alts:up ? [{ x:X - w, y:F.y + u * 1.5 }, { x:X + w, y:F.B - u }, { x:X - w, y:F.B - u }] : [{ x:F.x + w + u * .4, y:X - u * .6 }, { x:F.R - w - u * .4, y:X + u * 1.2 }, { x:F.x + w + u * .4, y:X + u * 1.2 }] })); }
      if(id === "bis"){ ln(seg(e, .1, .8)); jn(.7); hv(seg(e, .5, .8)); }
    }
    /* the equation of the line, a step at a time */
    if(id !== "card" && (q.kind === "bis" || atS(k, "mid"))){
      if(q.kind === "bis") jn(1); const tm = id === "mid" ? near ? seg(e, .2, .7) : rv(k, "mid") : 1; if(tm > 0){ ptS(sp, "M", F, M, { h:PN("M", M), c:CB, r:u * .4, off:[d[1], -d[0]], o:tm, pri:7 }); if(!near) hv(tm); }
      if(id === "grad"){ const [p, r] = A[0] < B[0] ? [A, B] : [B, A]; if(r[1] !== p[1]) triR(sp, "T", F, p, r, { ax:vs(r[0] - p[0]), ay:vs(r[1] - p[1]), mark:false, o:.8 }); const t = rv(k, "grad"); if(!near && v != null) ln(t, CG, { dash:"7 6" }); if(v != null && t >= .6) raS(sp, "ra", F, M, B, [M[0] + 1, M[1] + L.m.v], CG, { o:seg(t, .6, 1) }); }
      if(!near && (atS(k, "eq"))){ ln(1); raS(sp, "ra", F, M, B, [M[0] + 1, M[1] + L.m.v], CG); } if(id === "eq" && v != null || id === "alg" || near && atS(k, "eq") && v != null) eqLabS(sp, "lab", F, L, eqT(L), CG, { o:id === "eq" ? rv(k, "eq") : 1 });
      if(id === "chk" && R.on[0]){ const p = R.on[0]; dl("dA", p, A, CPA, seg(e, .1, .5), true); dl("dB", p, B, CPB, seg(e, .4, .8), true); ptS(sp, "pP", F, p, { h:PT(p), c:CG, r:u * .42, off:unit2(F.P(M), F.P(p)), pri:7 }); }
    }
    end("pA", A, "A", CPA, oA); end("pB", B, "B", CPB, oB); return sp;
  }
  /* the place that is equally far from three points */
  function cirC(a, b, c){ const D = 2 * crV(subV(b, a), subV(c, a)); if(Math.abs(D) < 1e-9) return null; const B = subV(b, a), C = subV(c, a); return [a[0] + (C[1] * n2(B) - B[1] * n2(C)) / D, a[1] + (B[0] * n2(C) - C[0] * n2(B)) / D]; }

  /* ---------------- going further ---------------- */
  function sceneFar(k){
    const q = S.q, R = S.R, K = q.kind, id = idAt(k), sp = [], u = G.u, e = G.e, F = planeNow(k), live = id === "live", P = live ? farP(K, needLive().v) : R.P, L = R.z.L, let1 = atS(k, "wh") && (id !== "wh" || S.votes.wh != null) && !(live && needLive().num), ax = atS(k, "which") && !(id === "which" && S.votes.which == null); planeS(sp, F, { axes:ax, nums:false });
    const ring = K === "var" || K === "diag" ? ["A", "B", "C", "D"] : K === "hyp" ? ["O", "A", "B"] : ["A", "B", "C"], cz = [ring.reduce((a, n) => a + P[n][0], 0) / ring.length, ring.reduce((a, n) => a + P[n][1], 0) / ring.length], off = p => { const a = F.P(cz), b = F.P(p); return dist(a, b) < 1 ? [0, -1] : unit2(a, b); };
    sp.push(pgS("sh", ring.map(n => F.P(P[n])), { fill:FILL, c:CA, sw:Math.max(3.2, u * .2), z:1 }));
    const nm = (n, c, o) => { const w = live && needLive().num ? PN(n, P[n]) : let1 && L[n] ? LB(n, L[n]) : n; return [n, c, w, o]; }, mids = { var:["P", "Q", "R", "S"], diag:["M"], hyp:["M"], mids:["P", "Q"] }[K], sg = (key, a, b, c, o) => sp.push(plS(key, [F.P(P[a]), F.P(P[b])], c, Object.assign({ sw:Math.max(2.6, u * .16), z:2 }, o || {})));
    if(K === "var"){ sp.push(pgS("in", mids.map(n => F.P(P[n])), { fill:"rgba(109,40,217,.13)", c:CB, sw:Math.max(2.8, u * .18), z:2 })); if(atS(k, "chk")){ sg("pr", "P", "R", CG, { dash:"6 5", o:id === "chk" ? seg(e, .1, .5) : 1 }); sg("qs", "Q", "S", CG, { dash:"6 5", o:id === "chk" ? seg(e, .3, .7) : 1 }); sp.push(dotS("X", F.P(midP(P.P, P.R)), CG, u * .4, { z:4, o:id === "chk" ? seg(e, .7, 1) : 1 })); } }
    if(K === "diag"){ sg("ac", "A", "C", CB, { dash:"6 5" }); sg("bd", "B", "D", CB, { dash:"6 5" }); }
    if(K === "hyp"){ sg("mo", "M", "O", CB, {}); if(atS(k, "chk")){ const w = id === "chk" ? seg(e, .2, .9) : 1; [["O", .5], ["A", .5], ["B", .5]].forEach(([n], i) => tickS(sp, "tk" + n, F, P.M, P[n], 1, CG, { o:w, at:.5 })); if(atS(k, "so")) ringS(sp, "cc", F, P.M, dist(P.M, P.A), CG, { o:id === "so" ? seg(e, .2, .8) : 1 }); } raS(sp, "raO", F, P.O, P.A, P.B, CA); }
    if(K === "mids"){ sg("pq", "P", "Q", CB, { sw:Math.max(3.4, u * .22) }); tickS(sp, "t1", F, P.A, P.P, 1, CS, {}); tickS(sp, "t2", F, P.P, P.C, 1, CS, {}); tickS(sp, "t3", F, P.B, P.Q, 2, CS, {}); tickS(sp, "t4", F, P.Q, P.C, 2, CS, {}); if(atS(k, "chk")){ const w = id === "chk" ? seg(e, .3, .9) : 1; chevS(sp, "c1", F, P.P, P.Q, 1, CO, { o:w }); chevS(sp, "c2", F, P.A, P.B, 1, CO, { o:w }); } }
    ring.map(n => nm(n, COL.ink)).concat(mids.map(n => nm(n, CB))).forEach(([n, c, h]) => { const lift = mids.includes(n), o = lift ? (K === "var" ? ((a, b) => { const p = F.P(P[a]), q = F.P(P[b]), v = [q[1] - p[1], p[0] - q[0]], c = off(P[n]), g = v[0] * c[0] + v[1] * c[1] < 0 ? -1 : 1; return Math.abs(v[0]) < 1 ? [0, 1] : [g * Math.sign(v[0]), g * Math.sign(v[1]) * .8]; })(...({ P:["A", "B"], Q:["B", "C"], R:["C", "D"], S:["D", "A"] })[n]) : K === "diag" ? [0, 1] : K === "hyp" ? [1, -1] : n === "P" ? [-1, -.2] : [1, -.2]) : off(P[n]), hn = { var:["B", "C", "D"], diag:["B", "D"], hyp:["A", "B"], mids:["B", "C"] }[K]; if(live && hn.includes(n)) handS(sp, "h" + n, F, P[n], h, COL.line, o); else ptS(sp, "p" + n, F, P[n], { h, c:lift && n === "M" && atS(k, "chk") ? CG : c, r:u * (lift ? .32 : .36), off:o, pri:lift ? 7 : 8 }); });
    return sp;
  }

  const SCENE = { quad:sceneReal, tri:sceneReal, what:sceneReal, k:sceneKra, plans:scenePlans, enough:sceneEnough, fourth:sceneFour, order:sceneFour, square:sceneSquare, puzzle:scenePuzzle, line:sceneLine, kl:sceneLine, near:sceneBis, bis:sceneBis, kq:sceneBis, var:sceneFar, diag:sceneFar, hyp:sceneFar, mids:sceneFar };
  /* dragging can send a corner off the plane: what is outside the frame isn't drawn */
  function clipSeg(F, a, b){ let t0 = 0, t1 = 1; const d = [b[0] - a[0], b[1] - a[1]]; for(const [p, q] of [[-d[0], a[0] - F.x], [d[0], F.R - a[0]], [-d[1], a[1] - F.y], [d[1], F.B - a[1]]]){ if(Math.abs(p) < 1e-9){ if(q < 0) return null; continue; } const r = q / p; if(p < 0) t0 = Math.max(t0, r); else t1 = Math.min(t1, r); } return t0 >= t1 ? null : [lerp2(a, b, t0), lerp2(a, b, t1)]; }
  function clipPoly(F, P){ [[0, F.x, 1], [0, F.R, -1], [1, F.y, 1], [1, F.B, -1]].forEach(([i, v, s]) => { const o = []; P.forEach((p, j) => { const q = P[(j + 1) % P.length], a = (p[i] - v) * s >= 0, b = (q[i] - v) * s >= 0; if(a) o.push(p); if(a !== b) o.push(lerp2(p, q, (v - p[i]) / (q[i] - p[i]))); }); P = o; }); return P; }
  function keepIn(sp, F){
    const out = p => p[0] < F.x - 4 || p[0] > F.R + 4 || p[1] < F.y - 4 || p[1] > F.B + 4, no = new Set(), L = []; sp.forEach(s => { if(s.t === "dot" && out([s.x, s.y])){ no.add(s.k); no.add(s.k + "t"); } });
    sp.forEach(s => {
      if(no.has(s.k)) return; if(s.t !== "pg" && s.t !== "pl" || !s.pts.some(out)){ L.push(s); return; }
      const E = s.pts.map((p, i) => [p, s.pts[(i + 1) % s.pts.length]]).slice(0, s.t === "pg" ? undefined : -1);
      if(s.t === "pg"){ const P = clipPoly(F, s.pts); if(P.length > 2) L.push(Object.assign({}, s, { pts:P, c:"none" })); if(s.c === "none") return; }
      E.forEach(([a, b], i) => { const z = clipSeg(F, a, b); if(z) L.push(Object.assign({}, s, { t:"pl", k:s.k + "e" + i, pts:z, fill:"none", soft:true })); });
    });
    return L;
  }
  function sceneRaw(k){ G.hits = []; const sp = SCENE[S.q.kind](k); return idAt(k) === "live" && S.q.tab !== 6 && S.q.kind !== "puzzle" ? keepIn(sp, planeAt(k)) : sp; }

  /* =====================================================================
     WHAT CAN BE CLICKED AND DRAGGED, AND THE CARDS BESIDE IT
     ===================================================================== */
  const T_DPT = ["Definitions, Properties and Tests", TL("stage-5/measurement-space/definitions-properties-tests"), "where the tests come from"], T_FTC = ["Find the Centre", TL("stage-5/measurement-space/find-the-centre"), "equally far from three points"], T_OTT = ["One Triangle, Three Questions", TL("stage-5/algebra/one-triangle-three-questions"), "the three formulas"], T_APF = ["Any Point, Any Form", TL("stage-5/algebra/any-point-any-form"), "the equation of a line"];
  const copyZ = z => { const o = {}; Object.keys(z).forEach(n => { o[n] = z[n].slice(); }); return o; };
  function needLive(){
    if(S.live) return S.live; const q = S.q, R = S.R, K = q.kind;
    return S.live = K === "quad" || K === "tri" || K === "what" ? { z:copyZ(R.z), goal:"" } : K === "k" ? { k:R.k } : K === "plans" ? { E:[], ce:"", t:0 } : K === "enough" ? { D:R.g.slice() } : K === "fourth" || K === "order" ? { z:copyZ(R.z), w:K === "fourth" ? 3 : 0, big:false } : K === "square" ? { z:copyZ(R.z), on:[true, true, true] }
      : K === "puzzle" ? { t:1, st:false, gap:false } : K === "line" || K === "kl" ? { C:R.C.slice() } : K === "near" ? { A:R.A.slice(), B:R.B.slice(), P:R.H.slice(), C:null } : K === "bis" ? { A:R.A.slice(), B:R.B.slice(), P:null, C:null } : K === "kq" ? { A:R.A.slice(), B:R.B.slice(), P:R.P.slice(), sh:false } : { v:Object.assign({}, R.v), num:false };
  }
  const gBtnR = () => `<div class="ovBtns">${gBtn}</div>`, bk = t => chip("back0", 1, t || "Back to the question");

  /* ---------------- choosing the checks ---------------- */
  let TOOL = "g";
  const TIC = { g:"M3 19H20V7M3 19L20 7", l:"M3 17L20 6M2 14l3 5M18 3l3.500 5", m:"M3 19L20 6M8.200 12l2.600 3.600M13.300 8.200l2.600 3.600M12 12.500h.01" }, KF = { g:"#fff7ed", l:"#eff6ff", m:"#f5f3ff" };
  /* the steps depend on what has been chosen, so they are made again each time */
  function setEv(v){ S.votes.ev = v; ["must", "say", "so"].forEach(id => { delete S.votes[id]; }); S.R.pl = null; REST.clear(); buildSteps(); buildWork(); topSig = ""; hintKey = ""; storySig = ""; workFit = ""; }
  function measure(s){ const v = S.votes.ev || { E:[] }, id = TOOL + s; if(!MEAS(S.R.z).includes(id)) return false; const nu = !v.E.includes(id); setEv({ E:nu ? v.E.concat([id]) : v.E, last:id, wait:nu && S.set.wait }); return true; }
  function evCard(){
    const z = S.R.z, Q = isQ(z), v = S.votes.ev || { E:[] }, E = v.E, T = Q ? ["g", "l", "m"] : ["g", "l"], I = TOOL === "m" ? ["AC", "BD"] : INTS(z);
    const last = v.last ? `<div class="meas">${v.wait ? `${workM(z, v.last, true).replace(/= <b[^>]*>(?:(?!<\/b>).)*<\/b>$/, "= <b class=\"cUnk\">?</b>")}` : workM(z, v.last, S.set.fml)}</div>` : vsay(`${cap(Q ? "pick" : "pick")} a tool, then click a side${Q ? " or a diagonal" : ""} on the board.`, "ask");
    return `<div class="tl3${Q ? "" : " two"}" role="group" aria-label="Tool">${T.map(t => `<button type="button" data-act="tool" data-v="${t}" aria-pressed="${TOOL === t}" style="--c:${KC[t]};--f:${KF[t]}"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${TIC[t]}"/></svg>${cap(MW[t])}</button>`).join("")}</div><div class="ivs" role="group" aria-label="${cap(MW[TOOL])} of" style="--c:${KC[TOOL]};--f:${KF[TOOL]}">${I.map(s => chip("iv", s, s, E.includes(TOOL + s) ? " dn" : "")).join("")}</div>${last}<div class="ovBtns">${v.wait ? chip("show", 1, "Show it", " go") : ""}${chip("undo", 1, "Undo", "", !E.length)}${chip("clr", 1, "Clear", "", !E.length)}</div><div class="met">${E.length ? `${CALC(E.length)} so far` : Q ? "Which ones do you need?" : "Which sides do you need?"}</div>`;
  }

  /* ---------------- clicking places ---------------- */
  function findOK(p){ const q = S.q, R = S.R; return q.kind === "near" ? d2(p, R.A) === d2(p, R.B) : R.D.some(d => eqP(d, p)); }
  function findDCard(){
    const f = S.votes.find || { got:[] }, { z, t } = S.R, p = f.last, n = f.got.length;
    return `<div class="vHead">Where could D be?</div><div class="bigN">${n} <small>${n === 1 ? "place" : "places"} found</small></div>${p ? `<div class="evC">${t.E.map(e => { const ok = onLoc(EV[e].L(z), p); return `<div class="${ok ? "y" : "n"}">${ok ? "✓" : "✗"} ${EV[e].h()}</div>`; }).join("")}</div>${t.E.every(e => onLoc(EV[e].L(z), p)) && !findOK(p) ? vsay("The clues are true, but the sides cross or fold flat. A, B, C and D have to go round in order.", "ask") : ""}` : vsay("Click a point on the grid.", "ask")}`;
  }
  function find4Card(){
    const f = S.votes.find || { got:[] }, { z } = S.R, p = f.last, n = f.got.length, ok = p && findOK(p), near = p && !ok && thirds(z).find(d => dist(d, p) < 1.6);
    return `<div class="vHead">Where could it be?</div><div class="bigN">${n} <small>${n === 1 ? "place" : "places"} found</small></div>${p ? vsay(ok ? `${PB(p)} makes a parallelogram ✓` : `${PB(p)} doesn’t. ${near ? "Close: count the squares from corner to corner." : "Opposite sides have to be parallel and equal."}`, ok ? "good" : "bad") : vsay("Click a point on the grid.", "ask")}${n && n < 3 ? vsay("Is that the only one?", "ask") : ""}`;
  }
  function nearCard(){
    const f = S.votes.find || { got:[] }, R = S.R, p = f.last, n = f.got.length, a = p && d2(p, R.A), b = p && d2(p, R.B);
    return `<div class="vHead">Just as far from both</div><div class="bigN">${n} <small>${n === 1 ? "place" : "places"} found</small></div>${p ? `<div class="lines"><div>to A: ${BL(lenH(a))}</div><div>to B: ${BL(lenH(b))}</div></div>${vsay(a === b ? "The same ✓" : `Closer to ${a < b ? "A" : "B"}.`, a === b ? "good" : "ask")}` : vsay("Click a place on the grid.", "ask")}${n >= 3 ? vsay("What do you notice?", "ask") : ""}`;
  }

  /* ---------------- the live cards ---------------- */
  const crossed = z => { const f = (a, b, c, d) => cross3(a, b, c) * cross3(a, b, d) < 0 && cross3(c, d, a) * cross3(c, d, b) < 0; return f(z.A, z.B, z.C, z.D) || f(z.B, z.C, z.D, z.A); }, turnZ = z => isQ(z) ? { A:z.A, B:z.D, C:z.C, D:z.B } : { A:z.A, B:z.C, C:z.B }, okShape = (z, lo) => goodQ(z, lo) || goodQ(turnZ(z), lo);
  const GOALQ = ["trapezium", "parallelogram", "kite", "rectangle", "rhombus", "square"];
  function shapeCard(){
    const l = needLive(), z = l.z, Q = isQ(z), ok = okShape(z, 0), T = ok ? trueNames(z) : [], sp = special(T), I = ok ? infer(z, MEAS(z)) : { yes:{}, no:{} }, hit = l.goal && T.includes(l.goal), F = ok ? factsShown(z, MEAS(z)).filter(f => f.t) : [];
    const nm = !ok ? (Q ? (crossed(z) ? "The sides cross. A, B, C and D have to go round in order." : "A corner points in, or lies flat. Drag it out.") : "The corners are in line, so there is no triangle.") : "";
    const names = Q ? sp ? cap(sp) : "No special name" : T.length ? cap(T.filter(n => n !== "isosceles" || !T.includes("equilateral")).map(n => NW[n]).join(" and ")) : "Scalene, no right angle";
    return `${l.goal ? `<div class="tryL" style="margin-top:0">Make ${Q ? "a " + l.goal : "it " + NW[l.goal]}</div>` : ""}<div class="bigN sm">${ok ? names : "–"}</div>${nm ? vsay(nm, "bad") : l.goal ? vsay(hit ? "That’s it ✓" : goalHint(z, l.goal), hit ? "good" : "ask") : ""}${Q ? treeH(I.yes, ok ? I.no : {}, l.goal) : namesH(I.yes, I.no) + (ok ? `<div class="lines">${SIDES(z).map(s => `<div>${s} = ${BL(lenH(lOf(z, s)))}, ${m_} = ${O(gHm(gOf(z, s)))}</div>`).join("")}</div>` : "")}<div class="ovBtns">${chip("goal", 1, l.goal ? "Another challenge" : "Set me a challenge", hit || !l.goal ? " go" : "")}${bk()}${gBtn}</div>${met(T_DPT)}`;
  }
  function goalHint(z, g){
    const I = infer(z, MEAS(z)), w = whyNo(z, I, g); return w ? `Not yet: ${w}.` : "Not yet.";
  }
  function kraCard(){
    const l = needLive(), q = S.q, R = S.R, C = [l.k, R.y], g = eqP(C, q.B) ? null : gradP(q.B, C), ok = g && perpG(R.g, g), z = { A:q.A, B:q.B, C }, a = g ? angAt(z, "B") : 0;
    return `${stepr("kk", k_, vs(l.k), l.k <= -7, l.k >= 7)}<div class="lines"><div>${mS("AB")} = ${O(ratH(R.g))}</div><div>${mS("BC")} = ${g ? O(gHm(g)) : "–"}</div>${g && !g.up ? `<div>product: ${ok ? GR(MINUS + "1") : ratH(mulR(R.g, g))}</div>` : ""}</div>${vsay(!g ? "C is on top of B." : ok ? "A right angle ✓" : `The angle at B is about ${vs(a, 0)}°.`, ok ? "good" : "ask")}${vsay(`${SQ("AB")} + ${SQ("BC")} is ${vs(lOf(z, "AB") + lOf(z, "BC"))}, and ${SQ("AC")} is ${vs(lOf(z, "AC"))}.`)}${gBtnR()}${met(T_OTT)}`;
  }
  /* a plan of the class's own: which measurements, whether they are enough, and how the shape can change if they aren't */
  function holds(z, f){ const e = s => endsOf(z, s), v = s => stp(...e(s)), near = (a, b) => Math.abs(a - b) < 1e-3 * (1 + Math.abs(a)); return f.k === "par" ? Math.abs(crV(v(f.a), v(f.b))) < 1e-3 : f.k === "ra" ? Math.abs(dotV(v(f.a), v(f.b))) < 1e-3 : f.k === "dp" ? Math.abs(dotV(v(f.a), v(f.b))) < 1e-3 : f.k === "bis" ? dist(midP(...e("AC")), midP(...e("BD"))) < 1e-3 : near(n2(v(f.a)), n2(v(f.b))); }
  /* a way of changing the shape that keeps every one of these facts true, but not the name */
  function morphFor(z, E, goal){ const F = factsOf(z, E).filter(f => f.t), G2 = factsOf(z, MEAS(z)).filter(f => f.t); return Object.keys(MORPH).find(m => { const w = MORPH[m].at(z, 1), v = MORPH[m].at(z, .5); return F.every(f => holds(w, f) && holds(v, f)) && G2.some(f => ({ rectangle:["ra", "de"], rhombus:["ad", "dp"], square:["ra", "de", "ad", "dp"], parallelogram:["par", "bis", "eq"] })[goal].includes(f.k) && !holds(w, f)); }) || ""; }
  function planCard(){
    const l = needLive(), R = S.R, z = R.z, g = S.q.goal, I = infer(z, l.E), ok = !!I.yes[g], n = l.E.length, sf = special(Object.keys(I.yes)), cell = (t, s) => { const id = t + s; return MEAS(z).includes(id) ? `<button type="button" data-act="cell" data-v="${id}" aria-pressed="${l.E.includes(id)}" aria-label="${MW[t]} of ${s}" style="--c:${KC[t]};--f:${KF[t]}">${l.E.includes(id) ? "✓" : ""}</button>` : ""; };
    return `<table class="plG"><tr><th></th><th>gradient</th><th>length</th><th>midpoint</th></tr>${INTS(z).map(s => `<tr><th>${s}</th>${["g", "l", "m"].map(t => `<td>${cell(t, s)}</td>`).join("")}</tr>`).join("")}</table><div class="bigN sm">${CALC(n)}</div>${vsay(ok ? `Enough ✓ ${cap(WHY[I.yes[g]])}.${n === R.min ? " Nothing smaller would do." : ` It can be done with ${R.min}.`}` : n ? `Not enough yet. ${sf ? `All this proves is ${isN(sf)}.` : ""}${l.t > 0 ? ` ${MORPH[l.ce].t}` : ""}` : `Tick what you would work out to prove it is ${isN(g)}.`, ok ? "good" : "ask")}<div class="ovBtns">${!ok && n ? (l.t > 0 ? chip("mor", 0, "Put it back") : morphFor(z, l.E, g) ? chip("mor", 1, "Show me why not", " go") : "") : ""}${chip("clrP", 1, "Clear", "", !n)}</div>${met(T_DPT)}`;
  }
  function enoughCard(){
    const l = needLive(), { z, t } = S.R, w = Object.assign({}, z, { D:l.D }), ok = okShape(w, 0), T = ok ? trueNames(w) : [], sp = special(T), all = t.E.every(e => onLoc(EV[e].L(z), l.D)), is = T.includes(t.goal);
    return `<div class="evC" style="margin-top:0">${t.given ? `<div class="y">✓ ${t.given}</div>` : ""}${t.E.map(e => { const y = onLoc(EV[e].L(z), l.D); return `<div class="${y ? "y" : "n"}">${y ? "✓" : "✗"} ${EV[e].h()}</div>`; }).join("")}</div><div class="bigN sm">${ok ? (sp ? cap(sp) : "No special name") : "–"}</div>${vsay(!ok ? "The sides cross, or a corner points in. A, B, C and D have to go round in order." : all && !is ? `Every clue is true, but it isn’t ${isN(t.goal)}. So the clues aren’t enough.` : all ? `Every clue is true, and it is ${isN(t.goal)}.${S.R.ok ? " There is nowhere else D can go." : " Is there anywhere else D could go?"}` : "Drag D until the clues are true.", ok && all ? (is ? "good" : "bad") : "ask")}<div class="ovBtns">${bk()}${gBtn}</div>${met(T_DPT)}`;
  }
  function fourCard(){
    const l = needLive(), z = l.z, D = thirds(z), flat = Math.abs(cross3(z.A, z.B, z.C)) < 1e-9;
    return `<div class="lines">${D.map((d, i) => l.w === 3 || l.w === i ? `<div style="color:${C3[i]}">${ORD[i]}: ${nw(PB(d))}</div>` : "").join("")}</div>${vsay(flat ? "A, B and C are in line, so every parallelogram is squashed flat." : l.w === 3 ? (l.big ? "A, B and C are the midpoints of the sides of the big triangle." : "Three corners, three places for the fourth.") : `Going round in the order ${ORD[l.w]}, there is only one place.`, flat ? "bad" : "good")}${vsay(`D = A + C ${MINUS} B: ${eq(`${vs(z.A[0])} + ${neg(z.C[0])} ${MINUS} ${neg(z.B[0])} = ${vs(D[0][0])}`)}`, l.w === 3 || l.w === 0 ? "" : "ask").replace("vSay ask", "vSay\" hidden data-x=\"")}<div class="ovBtns" role="group" aria-label="Which ones">${[["0", ORD[0]], ["1", ORD[1]], ["2", ORD[2]], ["3", "All three"]].map(([v, t]) => chip("wh4", v, t, l.w === +v ? " on" : "")).join("")}</div><div class="ovBtns">${l.w === 3 ? chip("big", 1, l.big ? "Hide the big triangle" : "Join the three places") : ""}${bk()}${gBtn}</div>`;
  }
  function sqCard(){
    const l = needLive(), z = l.z, Sq = squaresOf(z), u = subV(z.B, z.A), whole = Sq[2].P[0].every(isInt), a = n2(u);
    return `<div class="lines"><div>A to B: ${nw(wayW(u))}</div><div>AB = ${BL(lenH(a))}</div></div><div class="ovBtns" role="group" aria-label="Which squares">${["One side", "Other side", "Diagonal"].map((t, i) => tog("sq" + i, l.on[i], t)).join("")}</div>${vsay(l.on[2] ? (whole ? "The square on the diagonal has its corners on the grid points. Are the two steps both odd, both even, or one of each?" : "The square on the diagonal misses the grid points. Are the two steps both odd, both even, or one of each?") : "The run and the rise change places at every corner.", "ask")}${vsay(`Area of a square on the side AB: ${vs(a)}. With AB as a diagonal: ${vs(a / 2)}.`)}<div class="ovBtns">${bk()}${gBtn}</div>`;
  }
  function puzCard(){
    const l = needLive(), on = l.t >= .5; return `<div class="bigN sm">${on ? "A hole of 1 square" : "No hole"}</div><div class="ovBtns">${chip("go", 1, on ? "Move them back" : "Move the pieces", " go")}</div><div class="ovBtns">${tog("st", l.st, "Straight line")}${tog("gap", l.gap, "The thin gap")}</div><div class="lines"><div>small triangle: ${O(FR("2", "5"))} = 0.4</div><div>big triangle: ${O(FR("3", "8"))} = 0.375</div><div>straight line: ${O(FR("5", "13"))} ≈ 0.385</div></div>${vsay("The four pieces have an area of 12 + 5 + 7 + 8 = 32 squares. A real triangle this size has 32.5. One picture is half a square too small, and the other is half a square too big.")}`;
  }
  function lineCard(){
    const l = needLive(), R = S.R, { A, B } = R, C = l.C, kl = S.q.kind === "kl", g = eqP(C, B) ? null : gradP(B, C), on = g && sameG(g, R.g1), z = { A, B, C };
    return `${kl ? stepr("kc", k_, vs(C[S.q.up ? 1 : 0]), C[S.q.up ? 1 : 0] <= -9, C[S.q.up ? 1 : 0] >= 11) : ""}<div class="lines"><div>${mS("AB")} = ${O(gHm(R.g1))}</div><div>${mS("BC")} = ${g ? (on ? GR(gHm(g)) : PU(gHm(g))) : "–"}</div></div>${vsay(!g ? "C is on top of B. Two points are always in line." : on ? "In line ✓" : "Not in line.", !g ? "ask" : on ? "good" : "bad")}${g ? vsay(on ? (dist(A, B) + dist(B, C) - dist(A, C) < 1e-6 ? "B is between A and C, so AB + BC = AC." : "The line goes on both ways. B isn’t in the middle now.") : `Going by B is longer: AB + BC ≈ ${vs(dist(A, B) + dist(B, C))}, and AC ≈ ${vs(dist(A, C))}.`) : ""}<div class="ovBtns">${bk()}${gBtn}</div>${met(T_OTT)}`;
  }
  function farCard(){
    const l = needLive(), q = S.q, near = q.kind === "near", { A, B, P, C } = l, L = bisOf(A, B), M = midP(A, B), a = P && d2(P, A), b = P && d2(P, B), O3 = C && cirC(A, B, C), oneW = near ? S.R.p.one : "point", lev = A[1] === B[1], up = A[0] === B[0];
    return `${P ? `<div class="lines"><div>to A: <b style="color:${CPA}">${lenH(a)}</b></div><div>to B: <b style="color:${CPB}">${lenH(b)}</b></div></div>${vsay(a === b ? "The same: it is on the line ✓" : `Closer to ${a < b ? "A" : "B"}.`, a === b ? "good" : "ask")}` : ""}<div class="bigN sm">${eqH(L)}</div>${C ? vsay(!O3 ? `Three ${oneW}s in line: there is no place that is equally far from all of them.` : `The three lines meet at one place: ${O3.every(v => isInt(v * 100)) ? PB(O3) : `about ${PB(O3.map(v => Math.round(v * 10) / 10))}`}. It is equally far from all three.`, O3 ? "good" : "ask") : vsay(lev ? "AB is level, so the line is upright. It has no gradient." : up ? "AB is upright, so the line is level: its gradient is 0." : `Through the midpoint ${M.every(isInt) ? PB(M) : ptH(M)}, and perpendicular to AB.`, lev || up ? "ask" : "")}<div class="ovBtns">${near ? chip("add3", 1, C ? `Take the third ${oneW} away` : `Add another ${oneW}`, C ? "" : " go") : P ? "" : chip("addP", 1, "Add a point to test", " go")}${bk()}${gBtn}</div>${met(T_FTC, T_APF)}`;
  }
  function kqCard(){
    const l = needLive(), q = S.q, { A, B, P } = l, i = q.up ? 1 : 0, a = d2(P, A), b = d2(P, B);
    return `${stepr("kp", k_, vs(P[i]), P[i] <= -6, P[i] >= 6)}<div class="lines"><div>${SQ("PA")} = <b style="color:${CPA}">${vs(a)}</b></div><div>${SQ("PB")} = <b style="color:${CPB}">${vs(b)}</b></div></div>${vsay(a === b ? "Equally far ✓" : `P is closer to ${a < b ? "A" : "B"}.`, a === b ? "good" : "ask")}<div class="ovBtns">${tog("sh", l.sh, "The perpendicular bisector")}${bk()}${gBtn}</div>${met(T_FTC)}`;
  }
  function letCard(){
    const l = needLive(), K = S.q.kind, z = S.R.z, P = farP(K, l.v), say = K === "var" ? `midpoint of PR: ${ptH(midP(P.P, P.R))}<br>midpoint of QS: ${ptH(midP(P.Q, P.S))}` : K === "diag" ? `midpoint of AC: ${ptH(midP(P.A, P.C))}<br>midpoint of BD: ${ptH(midP(P.B, P.D))}` : K === "hyp" ? `MO = ${lenH(d2(P.M, P.O))}<br>MA = ${lenH(d2(P.M, P.A))}<br>MB = ${lenH(d2(P.M, P.B))}` : `PQ = ${vs(dist(P.P, P.Q))}<br>AB = ${vs(dist(P.A, P.B))}`;
    return `<div class="vHead">${z.t}</div><div class="lines"><div>${say.replace(/<br>/g, "</div><div>")}</div></div>${vsay(`${cap(z.pr)} ✓`, "good")}<div class="ovBtns">${chip("num", 1, l.num ? "Show the letters" : "Show the numbers")}${bk()}</div>${vsay("Numbers check one shape at a time. The letters did them all at once.")}`;
  }

  /* ---------------- the grapher beside this ---------------- */
  function toGrapher(){
    if(!window.MMTBeside) return; const q = S.q, R = S.R, l = needLive(), K = q.kind, rg = r => r.d === 1 ? String(r.n) : `(${r.n}/${r.d})`, gi = L => L.k ? `x = ${rg(L.k)}` : `y = ${L.m.n === 0 ? rg(L.c) : `${L.m.v === 1 ? "" : L.m.v === -1 ? "-" : (L.m.n < 0 ? "-" : "") + rg(absR(L.m))}x${L.c.n ? ` ${L.c.n < 0 ? "-" : "+"} ${rg(absR(L.c))}` : ""}`}`;
    const P = (n, p) => ["e", `${n}(${p[0]}, ${p[1]})`, 2, 0], I = (s, c, o) => ["e", s, c || 0, 0, o || {}], E = (t, c) => ["e", t, c || 0, 0, {}]; let rows = [];
    if(l.z){ const z = l.z; rows = K === "square" ? [P("A", z.A), P("B", z.B), I("AB", 0, { rr:1, le:1 })] : NMS(z).map(n => P(n, z[n])).concat(K === "fourth" || K === "order" ? [P("D", thirds(z)[0])] : [], (isQ(z) ? SIDES(z) : ["AB", "BC", "AC"]).map(s => I(s, 0, { le:1 }))); }
    else if(K === "k") rows = [P("A", q.A), P("B", q.B), P("C", [l.k, R.y]), I("AB", 0, { rr:1 }), I("BC", 1, { rr:1 })]; else if(K === "enough") rows = [P("A", q.A), P("B", q.B), P("C", q.C), P("D", l.D), I("AB"), I("BC"), I("DC"), I("AD")];
    else if(K === "line" || K === "kl") rows = [P("A", R.A), P("B", R.B), P("C", l.C), E(gi(thruL(R.g1, R.A)), 1)]; else if(l.A) rows = [P("A", l.A), P("B", l.B)].concat(l.P ? [P("P", l.P)] : [], [E(gi(bisOf(l.A, l.B)), 1)]); else return;
    const m = Math.max(8, ...rows.map(r => r[1].match(/^[A-Z]\((-?[\d.]+), (-?[\d.]+)\)$/)).filter(Boolean).flatMap(z => [Math.abs(+z[1]), Math.abs(+z[2])])) + 2; window.MMTBeside.open("grapher", rows, { a:m, b:m });
  }

  /* ---------------- hands on the board ---------------- */
  const inBox = (F, p) => p[0] >= F.x && p[0] <= F.R && p[1] >= F.y && p[1] <= F.B;
  function snapG(F, p){ const z = snapP(F, p, 1); return [clamp(z[0], Math.ceil(F.x0 + .3), Math.floor(F.x1 - .3)), clamp(z[1], Math.ceil(F.y0 + .3), Math.floor(F.y1 - .3))]; }
  const evOn = () => atRest() && curId() === "ev", nearI = p => { const z = S.R.z, F = planeAt(S.step), I = TOOL === "m" ? ["AC", "BD"] : INTS(z), b = I.map(s => { const [a, c] = endsOf(z, s); return { s, d:dSeg(p, F.P(a), F.P(c)) }; }).sort((x, y) => x.d - y.d)[0]; return b && b.d < Math.max(16, G.u * .9) ? b.s : ""; };
  function handDown(p){
    if(evOn()){ const s = nearI(p); if(!s) return false; measure(s); S.drag = { k:"none" }; return true; }
    if(spotOn()){ const F = planeAt(S.step); if(!inBox(F, p)) return false; const z = snapG(F, p), f = S.votes.find || { got:[] }, ok = findOK(z); S.votes.find = { got:ok && !f.got.some(g => eqP(g, z)) ? f.got.concat([z]) : f.got, last:z }; REST.clear(); hintKey = ""; S.drag = { k:"none" }; return true; }
    if(!liveOn()) return false; const h = hitHandle(p); if(!h) return false; S.drag = { k:h.k }; return true;
  }
  function handMove(p){
    const D = S.drag, k = D && D.k; if(!k || k === "none") return; const F = planeAt(S.step), l = needLive(), q = S.q, R = S.R, K = q.kind, n = k.slice(1), z = snapG(F, p);
    if(FAR[K]){ farDrag(K, l.v, n, z); return; }
    if(k === "hK"){ l.k = clamp(z[0], -7, 7); return; } if(K === "kl"){ l.C = q.up ? [R.C[0], z[1]] : [z[0], R.C[1]]; return; } if(K === "line"){ l.C = z; return; } if(K === "enough"){ if(![R.z.A, R.z.B, R.z.C].some(v => eqP(v, z))) l.D = z; return; }
    if(K === "kq"){ l.P = q.up ? [R.P[0], clamp(z[1], -6, 6)] : [clamp(z[0], -7, 7), R.P[1]]; return; }
    if(l.z){ if(!Object.keys(l.z).some(m => m !== n && eqP(l.z[m], z))){ l.z[n] = z; if(l.goal && !l.hit && okShape(l.z, 0) && trueNames(l.z).includes(l.goal)) l.hit = true; } return; }
    if(!["A", "B", "C", "P"].some(m => m !== n && m !== "P" && n !== "P" && l[m] && eqP(l[m], z))) l[n] = z;
  }
  /* the letters behind the picture follow the corner, and the picture keeps its conditions */
  function farDrag(K, v, n, z){
    const o = Object.assign({}, v), hf = x => Math.round(x / 2), ok = w => { const P = farP(K, w), F = planeAt(S.step); if(!Object.values(P).every(p => inWin(F, p))) return false; return K === "var" ? goodQ({ A:P.A, B:P.B, C:P.C, D:P.D }, 8) : K === "diag" ? w.a >= 1 && w.c >= 1 : K === "hyp" ? w.a >= 1 && w.b >= 1 : w.a >= 1 && w.c >= 1; };
    if(K === "diag"){ if(n === "B") o.a = z[0]; else { o.b = z[0]; o.c = z[1]; } } else if(K === "hyp"){ if(n === "A") o.a = hf(z[0]); else o.b = hf(z[1]); } else if(n === "B") o.a = hf(z[0]); else if(n === "C"){ o.b = hf(z[0]); o.c = hf(z[1]); } else { o.d = hf(z[0]); o.e = hf(z[1]); }
    if(ok(o)) Object.assign(v, o);
  }
  function handUp(){}
  function handOver(p){ if(evOn()) return nearI(p) ? "pointer" : ""; if(spotOn()) return inBox(planeAt(S.step), p) ? "cross" : ""; if(!liveOn()) return ""; return hitHandle(p) ? "grab" : ""; }
  function onAct(act, v){
    if(!liveOn()) return; const q = S.q, R = S.R, K = q.kind;
    if(curId() === "ev"){
      const w = S.votes.ev || { E:[] }; if(act === "tool") TOOL = v; else if(act === "iv") measure(v); else if(act === "show") setEv(Object.assign({}, w, { wait:false })); else if(act === "undo"){ const E = w.E.slice(0, -1); setEv({ E, last:E[E.length - 1] }); } else if(act === "clr") setEv({ E:[] }); draw(); return;
    }
    const l = needLive(); if(act === "grapher"){ toGrapher(); return; }
    if(act === "back0") S.live = null;
    else if(act === "goal"){ const L = isQ(l.z) ? GOALQ : ["right", "isosceles"], T = okShape(l.z, 0) ? trueNames(l.z) : [], i = L.indexOf(l.goal); let n = L[(i + 1) % L.length]; for(let j = 1; j <= L.length && T.includes(n); j++) n = L[(i + 1 + j) % L.length]; l.goal = n; l.hit = false; }
    else if(act === "kk") l.k = clamp(l.k + +v, -7, 7); else if(act === "kc"){ const i = q.up ? 1 : 0; const C2 = l.C.slice(); C2[i] += +v; if(inWin(planeAt(S.step), C2)) l.C = C2; } else if(act === "kp"){ const i = q.up ? 1 : 0; l.P[i] = clamp(l.P[i] + +v, -6, 6); } else if(act === "sh") l.sh = !l.sh;
    else if(act === "cell"){ l.E = l.E.includes(v) ? l.E.filter(e => e !== v) : l.E.concat([v]); l.t = 0; l.ce = ""; } else if(act === "clrP"){ l.E = []; l.t = 0; l.ce = ""; }
    else if(act === "mor"){ if(v === "1"){ l.ce = morphFor(R.z, l.E, q.goal); l.t = 0; goLive({ t:1 }, 1300); return; } goLive({ t:0 }, 700); return; }
    else if(act === "wh4") l.w = +v; else if(act === "big") l.big = !l.big; else if(/^sq\d/.test(act)) l.on[+act[2]] = !l.on[+act[2]];
    else if(act === "go"){ goLive({ t:l.t >= .5 ? 0 : 1 }, 2600); return; } else if(act === "st") l.st = !l.st; else if(act === "gap") l.gap = !l.gap;
    else if(act === "add3"){ if(l.C) l.C = null; else { const T = [[0, 5], [-5, -4], [5, -4], [-5, 5], [5, 5], [0, -5]].filter(p => Math.abs(cross3(l.A, l.B, p)) > 8 && ![l.A, l.B, l.P].some(z => z && dist(z, p) < 2)), O2 = T.filter(p => { const c = cirC(l.A, l.B, p); return c && Math.abs(c[0]) < 6 && Math.abs(c[1]) < 5; }); l.C = (O2[0] || T[0] || [0, 5]).slice(); } }
    else if(act === "addP") l.P = (R.on[0] || [0, 0]).slice(); else if(act === "num") l.num = !l.num;
    draw();
  }
  function dynText(){ return null; }
  /* ↑ and ↓ change the number that matters most */
  function liveKey(e){
    if(e.key === "6" && !S.set.far) return true; if(!liveOn()) return false; const d = e.key === "ArrowUp" ? 1 : e.key === "ArrowDown" ? -1 : 0, a = { k:"kk", kl:"kc", kq:"kp" }[S.q.kind]; if(!d || !a) return false; onAct(a, d); return true;
  }

  /* ---------------- the question card ---------------- */
  const lvlH = () => `<span class="lvlRow">Level <span class="lvls" role="group" aria-label="Level">${Object.keys(LVN).map(l => `<button type="button" data-lvl="${l}" aria-pressed="${LVL() === l}">${LVN[l]}</button>`).join("")}</span></span>`;
  $("qVeil").addEventListener("click", e => { const b = e.target.closest("[data-lvl]"); if(!b) return; S.set.lvl = b.dataset.lvl; delete urlKeep.lvl; save(); $("lvlSel").value = S.set.lvl; newQ(); });
  function cardParts(){
    const q = S.q, R = S.R, K = q.kind, fig = (H, u) => cardFig(560, Math.round(H * clamp((innerHeight - 560) / 208, .72, 1)), u || 15), N = t => t + (q.tab === 6 ? "" : lvlH()), kP = n => nw(q.up ? `${n}(${vs((R.C || R.P || [0])[0])},\u00a0${k_})` : `${n}(${k_},\u00a0${vs((R.C || R.P || [0, 0])[1])})`);
    if(K === "quad") return { t:`Is it really ${isN(q.claim)}?`, s:"A quadrilateral on the plane", slot:`ABCD looks like ${isN(q.claim)}. Is it really?`, fig:fig(262), note:N("What would you check? How many checks would you need?") };
    if(K === "tri") return { t:`Is it really ${isN(q.claim)}?`, s:"A triangle on the plane", slot:`Triangle ABC looks ${isN(q.claim)}. Is it really?`, fig:fig(262), note:N("What would you check? How many checks would you need?") };
    if(K === "what") return { t:"What is it?", s:"A quadrilateral on the plane", slot:"What is the most special name you can prove for ABCD?", fig:fig(262), note:N("What would you check first?") };
    if(K === "k") return { t:"Find the missing number", s:"A right angle", slot:`${PNB("A", q.A)}, ${PNB("B", q.B)} and ${nw(`C(${k_},\u00a0${vs(R.y)})`)} are the corners of a triangle with a right angle at B. Find ${k_}.`, fig:fig(240), note:N("What does a right angle say about the gradients?") };
    if(K === "plans") return { t:"Which plan would you use?", s:`Proving it is ${isN(q.goal)}`, slot:`ABCD looks like ${isN(q.goal)}. What is the least work that would prove it?`, fig:fig(262), note:N("A plan has to be enough. After that, less is better.") };
    if(K === "enough") return { t:"Is that enough?", s:"Three corners and some clues", slot:`${R.t.given ? `In ABCD, ${R.t.given}. We also know that ` : "In ABCD, "}${listAnd(R.t.E.map(e => nw(EV[e].h())))}. Is that enough to prove it is ${isN(R.t.goal)}?`, fig:fig(236), note:N("Where could D be?") };
    if(K === "fourth") return { t:"The missing corner", s:"Three corners of a parallelogram", slot:"Here are three corners of a parallelogram. Where is the fourth?", fig:fig(262), note:N("Is there more than one answer?") };
    if(K === "order") return { t:"The missing corner", s:"Corners in order", slot:`ABCD is a parallelogram with ${PNB("A", q.z.A)}, ${PNB("B", q.z.B)} and ${PNB("C", q.z.C)}. Find D.`, fig:fig(256), note:N("The letters go round the shape in order. Why does that matter?") };
    if(K === "square") return { t:"Two corners of a square", s:"Find the others", slot:`${PNB("A", q.z.A)} and ${PNB("B", q.z.B)} are two corners of a square. Where are the other two?`, fig:fig(256), note:N("Is there more than one square?") };
    if(K === "puzzle") return { t:"The missing square", s:"Four pieces, moved around", slot:"Four pieces make this triangle. Can the same four pieces make it again, with a hole in it?", fig:fig(250), note:N("Decide before you move them.") };
    if(K === "line") return { t:"Are they in line?", s:"Three points", slot:`Are ${PNB("A", q.A)}, ${PNB("B", q.B)} and ${PNB("C", q.C)} in a straight line?`, fig:fig(256), note:N("How could you be sure without a ruler?") };
    if(K === "kl") return { t:"Find the missing number", s:"Three points in line", slot:`${PNB("A", q.A)}, ${PNB("B", q.B)} and ${kP("C")} are in a straight line. Find ${k_}.`, fig:fig(240), note:N("What do the gradients have to do?") };
    if(K === "near") return { t:R.p.t, s:R.p.sub, slot:R.p.ask, fig:fig(262), note:N("One square is 1 km across.") };
    if(K === "bis") return { t:"Equally far from A and B", s:"The perpendicular bisector", slot:`Find the equation of the line whose points are all equally far from ${PNB("A", q.A)} and ${PNB("B", q.B)}.`, fig:fig(256), note:N("Which point on it is the easiest to find?") };
    if(K === "kq") return { t:"Find the missing number", s:"Equally far from two points", slot:`${kP("P")} is equally far from ${PNB("A", q.A)} and ${PNB("B", q.B)}. Find ${k_}.`, fig:fig(240), note:N("Is there a way to do it without any square roots?") };
    return { t:R.z.t, s:`${R.z.s}: going further`, slot:R.z.say, fig:fig(262), note:"This one goes further than the syllabus asks. Letters stand for every shape at once." };
  }
  return {
      reset(){ lastSvg = ""; REST.clear(); HOLD.clear(); },
      get $(){ return $; },
      get ALLM(){ return ALLM; },
      get ALMOST(){ return ALMOST; },
      get AMB(){ return AMB; },
      get BELOW(){ return BELOW; },
      get BL(){ return BL; },
      get BY(){ return BY; },
      get C3(){ return C3; },
      get CA(){ return CA; },
      get CALC(){ return CALC; },
      get CB(){ return CB; },
      get CC(){ return CC; },
      get CE(){ return CE; },
      get CG(){ return CG; },
      get CLAIMQ(){ return CLAIMQ; },
      get CLAIMT(){ return CLAIMT; },
      get CO(){ return CO; },
      get CODE(){ return CODE; },
      get COL(){ return COL; },
      get CORNER(){ return CORNER; },
      get CPA(){ return CPA; },
      get CPB(){ return CPB; },
      get CR(){ return CR; },
      get CS(){ return CS; },
      get DEF(){ return DEF; },
      get DEFQ(){ return DEFQ; },
      get DIR8(){ return DIR8; },
      get E4(){ return E4; },
      get ENOUGH(){ return ENOUGH; },
      get EQ(){ return EQ; },
      get EV(){ return EV; },
      get F2(){ return F2; },
      get FAR(){ return FAR; },
      get FARL(){ return FARL; },
      get FILL(){ return FILL; },
      get FIRST(){ return FIRST; },
      get FONTS(){ return FONTS; },
      get FR(){ return FR; },
      get FV(){ return FV; },
      get G(){ return G; },
      get GOAL(){ return GOAL; },
      get GOALL(){ return GOALL; },
      get GOALQ(){ return GOALQ; },
      get GR(){ return GR; },
      get HIDE(){ return HIDE; },
      get HOLD(){ return HOLD; },
      get HR(){ return HR; },
      get IDX(){ return IDX; },
      get INTS(){ return INTS; },
      get KC(){ return KC; },
      get KF(){ return KF; },
      get LB(){ return LB; },
      get LET(){ return LET; },
      get LM(){ return LM; },
      get LN(){ return LN; },
      get LP(){ return LP; },
      get LV(){ return LV; },
      get LVL(){ return LVL; },
      get LVN(){ return LVN; },
      get MC(){ return MC; },
      get MD(){ return MD; },
      get MEAS(){ return MEAS; },
      get MEI(){ return MEI; },
      get MINUS(){ return MINUS; },
      get MORPH(){ return MORPH; },
      get MW(){ return MW; },
      get NAMEQ(){ return NAMEQ; },
      get NAMET(){ return NAMET; },
      get NB(){ return NB; },
      get NMS(){ return NMS; },
      get NO(){ return NO; },
      get NUM(){ return NUM; },
      get NW(){ return NW; },
      get O(){ return O; },
      get OPPN(){ return OPPN; },
      get ORD(){ return ORD; },
      get OVS(){ return OVS; },
      get PB(){ return PB; },
      get PLACES(){ return PLACES; },
      get PLAN(){ return PLAN; },
      get PN(){ return PN; },
      get PNB(){ return PNB; },
      get PNM(){ return PNM; },
      get PT(){ return PT; },
      get PU(){ return PU; },
      get PWH(){ return PWH; },
      get PWIN(){ return PWIN; },
      get PWT(){ return PWT; },
      get PZ(){ return PZ; },
      get Pt(){ return Pt; },
      get QMAKE(){ return QMAKE; },
      get RAD(){ return RAD; },
      get REST(){ return REST; },
      get REVEAL(){ return REVEAL; },
      get ROAM(){ return ROAM; },
      get RV(){ return RV; },
      get S(){ return S; },
      get SCENE(){ return SCENE; },
      get SENT(){ return SENT; },
      get SET0(){ return SET0; },
      get SIDES(){ return SIDES; },
      get SQ(){ return SQ; },
      get ST(){ return ST; },
      get STEPL(){ return STEPL; },
      get STEPS(){ return STEPS; },
      get STORE(){ return STORE; },
      get SUPD(){ return SUPD; },
      get T3(){ return T3; },
      get TABS(){ return TABS; },
      get TAG(){ return TAG; },
      get TIC(){ return TIC; },
      get TL(){ return TL; },
      get TOOL(){ return TOOL; },
      get TREE(){ return TREE; },
      get TRL(){ return TRL; },
      get TW(){ return TW; },
      get T_APF(){ return T_APF; },
      get T_DPT(){ return T_DPT; },
      get T_FTC(){ return T_FTC; },
      get T_OTT(){ return T_OTT; },
      get UP(){ return UP; },
      get VEC(){ return VEC; },
      get VF(){ return VF; },
      get WH(){ return WH; },
      get WHY(){ return WHY; },
      get WL(){ return WL; },
      get WT(){ return WT; },
      get absR(){ return absR; },
      get addR(){ return addR; },
      get addV(){ return addV; },
      get algBis(){ return algBis; },
      get allP(){ return allP; },
      get alongF(){ return alongF; },
      get angAt(){ return angAt; },
      get angW(){ return angW; },
      get arcS(){ return arcS; },
      get asDec(){ return asDec; },
      get atRest(){ return atRest; },
      get atS(){ return atS; },
      get axAt(){ return axAt; },
      get axesS(){ return axesS; },
      get badRa(){ return badRa; },
      get bent(){ return bent; },
      get besideP(){ return besideP; },
      get bisOf(){ return bisOf; },
      get bk(){ return bk; },
      get blend(){ return blend; },
      get boxAt(){ return boxAt; },
      get boxOf(){ return boxOf; },
      get buildSteps(){ return buildSteps; },
      get cR(){ return cR; },
      get cand(){ return cand; },
      get cap(){ return cap; },
      get cardFig(){ return cardFig; },
      get cardGraph(){ return cardGraph; },
      get cardParts(){ return cardParts; },
      get cardWrap(){ return cardWrap; },
      get cenOf(){ return cenOf; },
      get chevS(){ return chevS; },
      get chip(){ return chip; },
      get chipS(){ return chipS; },
      get chips(){ return chips; },
      get chipsOf(){ return chipsOf; },
      get chkBis(){ return chkBis; },
      get cirC(){ return cirC; },
      get clamp(){ return clamp; },
      get clipL(){ return clipL; },
      get clipPoly(){ return clipPoly; },
      get clipSeg(){ return clipSeg; },
      get cmpT(){ return cmpT; },
      get coin(){ return coin; },
      get copyZ(){ return copyZ; },
      get cosV(){ return cosV; },
      get crV(){ return crV; },
      get cross3(){ return cross3; },
      get crossMk(){ return crossMk; },
      get crossOf(){ return crossOf; },
      get crossX(){ return crossX; },
      get crossed(){ return crossed; },
      get curId(){ return curId; },
      get curveS(){ return curveS; },
      get d2(){ return d2; },
      get dSeg(){ return dSeg; },
      get dashA(){ return dashA; },
      get decE(){ return decE; },
      get decS(){ return decS; },
      get declutter(){ return declutter; },
      get derive(){ return derive; },
      get diagS(){ return diagS; },
      get digW(){ return digW; },
      get dist(){ return dist; },
      get doneS(){ return doneS; },
      get dotS(){ return dotS; },
      get dotV(){ return dotV; },
      get draw(){ return draw; },
      get dynText(){ return dynText; },
      get ease(){ return ease; },
      get easeOf(){ return easeOf; },
      get endsOf(){ return endsOf; },
      get enoughCard(){ return enoughCard; },
      get eq(){ return eq; },
      get eqH(){ return eqH; },
      get eqLabS(){ return eqLabS; },
      get eqP(){ return eqP; },
      get eqParts(){ return eqParts; },
      get eqR(){ return eqR; },
      get eqT(){ return eqT; },
      get esc(){ return esc; },
      get evCard(){ return evCard; },
      get evNow(){ return evNow; },
      get evOn(){ return evOn; },
      get evT(){ return evT; },
      get exact(){ return exact; },
      get f1(){ return f1; },
      get factH(){ return factH; },
      get factL(){ return factL; },
      get factsOf(){ return factsOf; },
      get factsShown(){ return factsShown; },
      get famH(){ return famH; },
      get farCard(){ return farCard; },
      get farDrag(){ return farDrag; },
      get farP(){ return farP; },
      get fewest(){ return fewest; },
      get find4Card(){ return find4Card; },
      get findDCard(){ return findDCard; },
      get findOK(){ return findOK; },
      get focusS(){ return focusS; },
      get formH(){ return formH; },
      get formT(){ return formT; },
      get fourCard(){ return fourCard; },
      get fracT(){ return fracT; },
      get frame(){ return frame; },
      get fresh(){ return fresh; },
      get fromGenRows(){ return fromGenRows; },
      get gBtn(){ return gBtn; },
      get gBtnR(){ return gBtnR; },
      get gHm(){ return gHm; },
      get gOf(){ return gOf; },
      get gTm(){ return gTm; },
      get gcd(){ return gcd; },
      get genH(){ return genH; },
      get genOf(){ return genOf; },
      get genT(){ return genT; },
      get genW(){ return genW; },
      get goalHint(){ return goalHint; },
      get goalT(){ return goalT; },
      get goodQ(){ return goodQ; },
      get gradP(){ return gradP; },
      get grows(){ return grows; },
      get half(){ return half; },
      get halfP(){ return halfP; },
      get handDown(){ return handDown; },
      get handMove(){ return handMove; },
      get handOver(){ return handOver; },
      get handS(){ return handS; },
      get handUp(){ return handUp; },
      get hdlS(){ return hdlS; },
      get hex3(){ return hex3; },
      get hitB(){ return hitB; },
      get holds(){ return holds; },
      get idAt(){ return idAt; },
      get inBox(){ return inBox; },
      get inC(){ return inC; },
      get inWin(){ return inWin; },
      get infer(){ return infer; },
      get inp(){ return inp; },
      get intS(){ return intS; },
      get isHex(){ return isHex; },
      get isInt(){ return isInt; },
      get isN(){ return isN; },
      get isQ(){ return isQ; },
      get isS(){ return isS; },
      get k_(){ return k_; },
      get keepIn(){ return keepIn; },
      get kqCard(){ return kqCard; },
      get kraCard(){ return kraCard; },
      get lOf(){ return lOf; },
      get lastId(){ return lastId; },
      get lastStep(){ return lastStep; },
      get lastSvg(){ return lastSvg; },
      get lastYes(){ return lastYes; },
      get layoutBoard(){ return layoutBoard; },
      get lcm(){ return lcm; },
      get leftM(){ return leftM; },
      get lenH(){ return lenH; },
      get lerp(){ return lerp; },
      get lerp2(){ return lerp2; },
      get letCard(){ return letCard; },
      get linS(){ return linS; },
      get lineCard(){ return lineCard; },
      get lineOf(){ return lineOf; },
      get lineS(){ return lineS; },
      get listAnd(){ return listAnd; },
      get listOr(){ return listOr; },
      get liveKey(){ return liveKey; },
      get liveOn(){ return liveOn; },
      get lnS(){ return lnS; },
      get locS(){ return locS; },
      get lt(){ return lt; },
      get lvlH(){ return lvlH; },
      get lw(){ return lw; },
      get mOf(){ return mOf; },
      get mS(){ return mS; },
      get m_(){ return m_; },
      get make3(){ return make3; },
      get makeAB(){ return makeAB; },
      get makeEnough(){ return makeEnough; },
      get makeKl(){ return makeKl; },
      get makeKq(){ return makeKq; },
      get makeKra(){ return makeKra; },
      get makeLine(){ return makeLine; },
      get makeNear(){ return makeNear; },
      get makePlans(){ return makePlans; },
      get makeQ(){ return makeQ; },
      get makeQuad(){ return makeQuad; },
      get makeSq(){ return makeSq; },
      get makeTri(){ return makeTri; },
      get marksS(){ return marksS; },
      get measure(){ return measure; },
      get met(){ return met; },
      get midDots(){ return midDots; },
      get midP(){ return midP; },
      get minE(){ return minE; },
      get miniGraph(){ return miniGraph; },
      get minus(){ return minus; },
      get mix(){ return mix; },
      get mixC(){ return mixC; },
      get mixF(){ return mixF; },
      get mixV(){ return mixV; },
      get mixW(){ return mixW; },
      get mk(){ return mk; },
      get money(){ return money; },
      get morphFor(){ return morphFor; },
      get mulR(){ return mulR; },
      get mulV(){ return mulV; },
      get n2(){ return n2; },
      get namesH(){ return namesH; },
      get nearCard(){ return nearCard; },
      get nearI(){ return nearI; },
      get nearQ(){ return nearQ; },
      get needLive(){ return needLive; },
      get neg(){ return neg; },
      get negR(){ return negR; },
      get negV(){ return negV; },
      get newE(){ return newE; },
      get numH(){ return numH; },
      get numT(){ return numT; },
      get numV(){ return numV; },
      get nw(){ return nw; },
      get nwE(){ return nwE; },
      get offC(){ return offC; },
      get okQ(){ return okQ; },
      get okShape(){ return okShape; },
      get onAct(){ return onAct; },
      get onLine(){ return onLine; },
      get onLoc(){ return onLoc; },
      get onStepDone(){ return onStepDone; },
      get onVote(){ return onVote; },
      get oneKind(){ return oneKind; },
      get oneText(){ return oneText; },
      get ordP(){ return ordP; },
      get outcomeOf(){ return outcomeOf; },
      get ovFor(){ return ovFor; },
      get parS(){ return parS; },
      get paraP(){ return paraP; },
      get perpG(){ return perpG; },
      get perpR(){ return perpR; },
      get pgH(){ return pgH; },
      get pgS(){ return pgS; },
      get pgT(){ return pgT; },
      get pgW(){ return pgW; },
      get pick(){ return pick; },
      get pillS(){ return pillS; },
      get plS(){ return plS; },
      get place(){ return place; },
      get placeS(){ return placeS; },
      get plain(){ return plain; },
      get planCard(){ return planCard; },
      get planE(){ return planE; },
      get planT(){ return planT; },
      get planeAt(){ return planeAt; },
      get planeF(){ return planeF; },
      get planeMix(){ return planeMix; },
      get planeNow(){ return planeNow; },
      get planeS(){ return planeS; },
      get plotAt(){ return plotAt; },
      get plotF(){ return plotF; },
      get plus(){ return plus; },
      get ptH(){ return ptH; },
      get ptS(){ return ptS; },
      get ptsOf(){ return ptsOf; },
      get puzCard(){ return puzCard; },
      get pzS(){ return pzS; },
      get qSig(){ return qSig; },
      get qtr(){ return qtr; },
      get r6(){ return r6; },
      get raS(){ return raS; },
      get rat(){ return rat; },
      get ratH(){ return ratH; },
      get ratT(){ return ratT; },
      get rawS(){ return rawS; },
      get rayEnd(){ return rayEnd; },
      get readAny(){ return readAny; },
      get readL(){ return readL; },
      get readM(){ return readM; },
      get recTable(){ return recTable; },
      get reduceMotion(){ return reduceMotion; },
      get renderBoard(){ return renderBoard; },
      get renderOverlay(){ return renderOverlay; },
      get renderSprite(){ return renderSprite; },
      get resFor(){ return resFor; },
      get rightA(){ return rightA; },
      get ringS(){ return ringS; },
      get rnd(){ return rnd; },
      get root(){ return root; },
      get rootS(){ return rootS; },
      get rotV(){ return rotV; },
      get roundP(){ return roundP; },
      get runStep(){ return runStep; },
      get rv(){ return rv; },
      get sameG(){ return sameG; },
      get sameL(){ return sameL; },
      get save(){ return save; },
      get sayIt(){ return sayIt; },
      get scaleG(){ return scaleG; },
      get sceneAt(){ return sceneAt; },
      get sceneBis(){ return sceneBis; },
      get sceneEnough(){ return sceneEnough; },
      get sceneFar(){ return sceneFar; },
      get sceneFour(){ return sceneFour; },
      get sceneKra(){ return sceneKra; },
      get sceneLine(){ return sceneLine; },
      get scenePlans(){ return scenePlans; },
      get scenePuzzle(){ return scenePuzzle; },
      get sceneRaw(){ return sceneRaw; },
      get sceneReal(){ return sceneReal; },
      get sceneSquare(){ return sceneSquare; },
      get seg(){ return seg; },
      get setChips(){ return setChips; },
      get setEv(){ return setEv; },
      get setTab(){ return setTab; },
      get setW(){ return setW; },
      get shapeCard(){ return shapeCard; },
      get shapeS(){ return shapeS; },
      get shufBy(){ return shufBy; },
      get shuffle(){ return shuffle; },
      get sideW(){ return sideW; },
      get signed(){ return signed; },
      get slant(){ return slant; },
      get snapG(){ return snapG; },
      get snapP(){ return snapP; },
      get special(){ return special; },
      get spotOn(){ return spotOn; },
      get spotW(){ return spotW; },
      get spotsD(){ return spotsD; },
      get sqCard(){ return sqCard; },
      get sqD(){ return sqD; },
      get squaresOf(){ return squaresOf; },
      get stairS(){ return stairS; },
      get stepFor(){ return stepFor; },
      get stepMax(){ return stepMax; },
      get stepS(){ return stepS; },
      get stepr(){ return stepr; },
      get stepsBis(){ return stepsBis; },
      get stepsBisP(){ return stepsBisP; },
      get stepsEnough(){ return stepsEnough; },
      get stepsFar(){ return stepsFar; },
      get stepsFor(){ return stepsFor; },
      get stepsFourth(){ return stepsFourth; },
      get stepsKl(){ return stepsKl; },
      get stepsKq(){ return stepsKq; },
      get stepsKra(){ return stepsKra; },
      get stepsLine(){ return stepsLine; },
      get stepsNear(){ return stepsNear; },
      get stepsOrder(){ return stepsOrder; },
      get stepsPlans(){ return stepsPlans; },
      get stepsPuzzle(){ return stepsPuzzle; },
      get stepsReal(){ return stepsReal; },
      get stepsSquare(){ return stepsSquare; },
      get stopLive(){ return stopLive; },
      get stp(){ return stp; },
      get subH(){ return subH; },
      get subR(){ return subR; },
      get subV(){ return subV; },
      get subsetsOf(){ return subsetsOf; },
      get sumH(){ return sumH; },
      get sumT(){ return sumT; },
      get sumW(){ return sumW; },
      get tabX(){ return tabX; },
      get thirds(){ return thirds; },
      get thruL(){ return thruL; },
      get tickS(){ return tickS; },
      get ticks(){ return ticks; },
      get tidyRows(){ return tidyRows; },
      get tile(){ return tile; },
      get tiles(){ return tiles; },
      get tipOf(){ return tipOf; },
      get toGenRows(){ return toGenRows; },
      get toGrapher(){ return toGrapher; },
      get toR(){ return toR; },
      get tog(){ return tog; },
      get told(){ return told; },
      get topHs(){ return topHs; },
      get topRes(){ return topRes; },
      get topSig(){ return topSig; },
      get treeH(){ return treeH; },
      get triR(){ return triR; },
      get triS(){ return triS; },
      get trueNames(){ return trueNames; },
      get tsp(){ return tsp; },
      get turnZ(){ return turnZ; },
      get txS(){ return txS; },
      get txW(){ return txW; },
      get uPick(){ return uPick; },
      get uni(){ return uni; },
      get uniq(){ return uniq; },
      get unit2(){ return unit2; },
      get verdict(){ return verdict; },
      get vs(){ return vs; },
      get vsay(){ return vsay; },
      get wake(){ return wake; },
      get wayH(){ return wayH; },
      get wayW(){ return wayW; },
      get whyNo(){ return whyNo; },
      get winFor(){ return winFor; },
      get winOf(){ return winOf; },
      get workM(){ return workM; },
      get xIntOf(){ return xIntOf; },
      get x_(){ return x_; },
      get yOf(){ return yOf; },
      get y_(){ return y_; },
      get ynumS(){ return ynumS; }
  };
})(HOOK);
/* @WS@ */
const r10 = x => Math.round(x * 1e9) / 1e9;
const rd = (x, dp) => { const f = Math.pow(10, dp); return Math.round(x * f + (x >= 0 ? 1e-9 : -1e-9)) / f; };
const MINUS = "−";
const OTE = ENG.ot, AF = ENG.af, IR = ENG.ir, SF = ENG.sf;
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
  } catch(e){ if(window.__LPQ_DEBUG__) console.error(e); out = ""; }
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
const PARSE_MSG = { empty:"Type your answer first.", num:"Type a number, like 12, −3, 2/3 or 0.5.", zero:"You can’t divide by 0.", vals:"Fill in every box first.", cf:"Choose for every one, then check.", eqn:"Type an equation, like y = 2x + 1.", pad:"Move something on the grid first." };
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
  return { cat:o.cat, eng:o.mq ? o.eng : null, mq:o.mq || null, stop:o.stop || o.start, start:o.start || null, only:o.only || null, only2:o.only2 || null, scn:o.scn || null, scn2:o.scn2 || null, stepT:o.stepT || null, tips:o.tips || null, extra:o.extra || null, set:o.set || null, q:NB(o.q), pic:o.pic || "", pic2:o.pic2 || null, steps:[step],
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
   WHAT THE FIVE PAPERS SHARE: points, formulas and roots in words, and
   pictures on a grid (points, lines, shapes, flags) with labels that keep
   clear of the axes, the lines and each other.
   ===================================================================== */
const LI = AF || IR, SH = IR || SF;
const EQ0 = h => `<span class="nw eqn">${h}</span>`, ptN = p => `(${vs(p[0])},\u00a0${vs(p[1])})`, PTH = p => `<span class="nw eqn">${ptN(p)}</span>`, PNH = (n, p) => `<span class="nw eqn">${n}${ptN(p)}</span>`, NMP = n => `<span class="eqn">${n}</span>`;
const XS = i => `${X_}<sub>${i}</sub>`, YS = i => `${Y_}<sub>${i}</sub>`, nP = v => v < 0 ? `(${vs(v)})` : vs(v), near0 = (a, b) => Math.abs(a - b) < 1e-7, eqPt = (p, q) => near0(p[0], q[0]) && near0(p[1], q[1]);
const cB = t => `<b class="cStart">${t}</b>`, cO = t => `<b class="cStep">${t}</b>`, cP = t => `<b class="cTimes">${t}</b>`, cGn = t => `<b class="cG">${t}</b>`;
const minusH = (a, b) => `${vs(a)} − ${nP(b)}`, plusH = (a, b) => `${vs(a)} + ${nP(b)}`;
const FG = EQ0(`${M_} = ${FR(`${YS(2)} − ${YS(1)}`, `${XS(2)} − ${XS(1)}`)}`), FMID = EQ0(`M = (${FR(`${XS(1)} + ${XS(2)}`, "2")}, ${FR(`${YS(1)} + ${YS(2)}`, "2")})`), FD = EQ0(`${LV("d")} = ${RAD(`(${XS(2)} − ${XS(1)})<sup>2</sup> + (${YS(2)} − ${YS(1)})<sup>2</sup>`)}`);
/* roots: 52 is 2√13 */
const sqWhole = n => { const r = Math.round(Math.sqrt(n)); return r * r === n ? r : 0; }, simpS = n => { let k = 1, m = n; for(let i = Math.floor(Math.sqrt(n)); i > 1; i--) if(n % (i * i) === 0){ k = i; m = n / (i * i); break; } return [k, m]; };
const rootH = n => sqWhole(n) ? vs(sqWhole(n)) : RAD(vs(n)), root2H = n => { const [k, m] = simpS(n); return m === 1 ? vs(k) : (k > 1 ? vs(k) : "") + RAD(vs(m)); }, rootB = n => { const [k, m] = simpS(n); return m === 1 || k === 1 ? root2H(n) : `${RAD(vs(n))}, which is also ${root2H(n)}`; };
const d2Q = (P, Q) => r6((Q[0] - P[0]) ** 2 + (Q[1] - P[1]) ** 2), midQ = (P, Q) => [r6((P[0] + Q[0]) / 2), r6((P[1] + Q[1]) / 2)], gradQ = (P, Q) => rat(r6(Q[1] - P[1]), r6(Q[0] - P[0]));
/* the working, as it is written down: with the numbers put in */
const workG = (P, Q, nm) => { const g = gradQ(P, Q), dx = r6(Q[0] - P[0]), dy = r6(Q[1] - P[1]), r = g.d === dx || dx === 1 ? "" : ` = ${ratH(g)}`; return EQ0(`${nm || M_} = ${FR(minusH(Q[1], P[1]), minusH(Q[0], P[0]))} = ${dx === 0 ? `${FR(vs(dy), "0")}` : dx === 1 ? ratH(g) : FR(vs(dy), vs(dx)) + r}`); };
const workMd = (P, Q, nm) => EQ0(`${nm || "M"} = (${FR(plusH(P[0], Q[0]), "2")}, ${FR(plusH(P[1], Q[1]), "2")}) = ${ptN(midQ(P, Q))}`);
const workD = (P, Q, nm) => { const a = r6(Q[0] - P[0]), b = r6(Q[1] - P[1]), n = d2Q(P, Q); return EQ0(`${nm || LV("d")} = ${RAD(`${nP(a)}<sup>2</sup> + ${nP(b)}<sup>2</sup>`)} = ${RAD(vs(n))}${sqWhole(n) ? ` = ${vs(sqWhole(n))}` : ""}`); };
const gName = s => `${M_}<sub>${s}</sub>`;

/* ---------- on a grid ----------
   a layer: { poly:[[x, y]], c, fill, sw, dash, open:true } a shape · { L a line, c, sw, dash } · { fn:x => y, from, to, c, gaps:[x] } a graph · { dots:[[x, y]], names:[…], c, r, hollow } · { flag:z, c, fill, dash, nm } · { raw:g => svg } */
const FCOL = { f:"#0f766e", g:"#6d28d9", ok:"#15803d", bad:"#dc2626", ink:"#0f172a", in:"#1d4ed8", out:"#c2410c", pink:"#db2777", slate:"#475569" };
const f1q = v => v.toFixed(1);
function headQ(P, Q, c, s){ const d = [Q[0] - P[0], Q[1] - P[1]], m = Math.hypot(...d) || 1, u = [d[0] / m, d[1] / m], n = [-u[1], u[0]]; return `<path d="M${f1q(Q[0])} ${f1q(Q[1])}L${f1q(Q[0] - u[0] * s + n[0] * s * .48)} ${f1q(Q[1] - u[1] * s + n[1] * s * .48)}L${f1q(Q[0] - u[0] * s - n[0] * s * .48)} ${f1q(Q[1] - u[1] * s - n[1] * s * .48)}Z" fill="${c}"/>`; }
const endQ = (x, y, m, c, r) => `<circle cx="${f1q(x)}" cy="${f1q(y)}" r="${r || 5}" fill="${m === "c" ? c : "#fff"}" stroke="${c}" stroke-width="2.4"/>`;
const xyP = (g, P) => P.map(p => `${f1q(g.X(p[0]))},${f1q(g.Y(p[1]))}`).join(" ");
/* a graph, cut where it leaves the window or where it has a gap */
function fnRuns(z, win){
  const [x0, x1, y0, y1] = win, a = z.from == null ? x0 : z.from, b = z.to == null ? x1 : z.to, n = 240, R = []; let P = [], was = null;
  for(let i = 0; i <= n; i++){ const x = a + (b - a) * i / n, gap = (z.gaps || []).some(k => was != null && was < k && x >= k || Math.abs(x - k) < 1e-9), y = z.fn(x), ok = isFinite(y) && y >= y0 - 1e-9 && y <= y1 + 1e-9; if(gap && P.length){ R.push(P); P = []; } if(ok && !(Math.abs(x - (z.gaps || [NaN])[0]) < 1e-9)) P.push([x, y]); else if(P.length){ if(was != null && isFinite(y) && !gap){ /* up to the edge of the grid */ const q = P[P.length - 1], e = y > y1 ? y1 : y0, t = (e - q[1]) / (y - q[1]); P.push([q[0] + (x - q[0]) * t, e]); } R.push(P); P = []; } if(ok && P.length === 1 && was != null && !gap){ const w = z.fn(was); if(isFinite(w) && (w < y0 || w > y1)){ const e = w > y1 ? y1 : y0, t = (e - w) / (y - w); P.unshift([was + (x - was) * t, e]); } } was = x; }
  if(P.length) R.push(P); return R.filter(r => r.length > 1);
}
const flagS = (g, z, o) => { const c = o.c || FCOL.f, d = o.dash ? ` stroke-dasharray="${o.dash}"` : ""; return `<polygon points="${xyP(g, [z.Q, z.R, z.S])}" fill="${c}" fill-opacity="${o.fill == null ? .28 : o.fill}" stroke="${c}" stroke-width="${o.sw || 2.6}" stroke-linejoin="round"${d}/><path d="M${f1q(g.X(z.P[0]))} ${f1q(g.Y(z.P[1]))}L${f1q(g.X(z.Q[0]))} ${f1q(g.Y(z.Q[1]))}" stroke="${c}" stroke-width="${(o.sw || 2.6) + 1.4}" stroke-linecap="round"${d}/><circle cx="${f1q(g.X(z.P[0]))}" cy="${f1q(g.Y(z.P[1]))}" r="4.8" fill="${c}" stroke="#fff" stroke-width="1.5"/>`; };
const segsOf = (z, win) => z.poly ? z.poly.map((p, i) => [p, z.poly[(i + 1) % z.poly.length]]).slice(0, z.open ? -1 : undefined) : z.L ? (P => P ? [P] : [])(clipLine(z.L, win)) : z.flag ? [[z.flag.P, z.flag.Q], [z.flag.Q, z.flag.R], [z.flag.R, z.flag.S]] : [];
/* where a label goes: twelve places round its point, the first that is clear of the numbers on the axes, the lines and the other labels */
function labSpot(g, win, p, t, o){
  const fs = o.fs || g.f + 3, w = plainT(t).length * fs * .56 + 4, h = fs * 1.02, X = g.X(p[0]), Y = g.Y(p[1]), oy = g.X(clamp(0, win[0], win[1])), ox = g.Y(clamp(0, win[2], win[3])), d0 = o.dir || [.7, .7], L0 = Math.hypot(...d0) || 1, C = [];
  for(let r = 0; r < 3; r++) for(let i = 0; i < 16; i++){
    const a = i * Math.PI / 8, u = [Math.cos(a), Math.sin(a)], R = 8 + r * 7, cx = X + u[0] * (R + w / 2 * Math.abs(u[0])), cy = Y - u[1] * (R + h / 2 * Math.abs(u[1])), b = [cx - w / 2, cy - h / 2, cx + w / 2, cy + h / 2];
    let pen = (1 - (u[0] * d0[0] + u[1] * d0[1]) / L0) * 5 + r * 3.4; const hit = (q, m) => b[0] < q[2] + m && b[2] > q[0] - m && b[1] < q[3] + m && b[3] > q[1] - m;
    if(b[0] < g.l - 8 || b[2] > g.W - 3 || b[1] < 1 || b[3] > g.H - 1) pen += 60;
    for(let x = Math.ceil(win[0]); x <= win[1]; x++) if(x && hit([g.X(x) - 5, ox + 2, g.X(x) + 5, ox + g.f * 1.3], 0)) pen += 7; for(let y = Math.ceil(win[2]); y <= win[3]; y++) if(y && hit([oy - 5 - g.f * .9, g.Y(y) - g.f * .5, oy - 4, g.Y(y) + g.f * .5], 0)) pen += 7;
    if(b[1] < ox && b[3] > ox) pen += 2.4; if(b[0] < oy && b[2] > oy) pen += 2.4;
    (o.segs || []).forEach(([P, Q]) => { const x1 = g.X(P[0]), y1 = g.Y(P[1]), x2 = g.X(Q[0]), y2 = g.Y(Q[1]); let n = 0; for(let k = 0; k <= 24; k++){ const x = x1 + (x2 - x1) * k / 24, y = y1 + (y2 - y1) * k / 24; if(x > b[0] - 1 && x < b[2] + 1 && y > b[1] - 1 && y < b[3] + 1) n++; } if(n) pen += 6 + n; });
    (o.boxes || []).forEach(q => { if(hit(q, 1)) pen += 40; }); (o.dots || []).forEach(q => { if(q !== p && hit([g.X(q[0]) - 5, g.Y(q[1]) - 5, g.X(q[0]) + 5, g.Y(q[1]) + 5], 0)) pen += 20; });
    C.push([pen, cx, cy + fs * .35, b]);
  }
  C.sort((a, b) => a[0] - b[0]); if(o.boxes) o.boxes.push(C[0][3]); return C[0];
}
function layersS(g, win, layers){
  const segs = layers.flatMap(z => segsOf(z, win)), boxes = [], dots = layers.flatMap(z => z.dots || (z.flag ? [z.flag.P] : [])); let h = "", labs = [];
  layers.forEach(z => {
    const d = z.dash ? ` stroke-dasharray="${z.dash}"` : "", c = z.c || FCOL.f;
    if(z.poly) h += `<${z.open ? "polyline" : "polygon"} points="${xyP(g, z.poly)}" fill="${z.open || z.fill === 0 ? "none" : c}" fill-opacity="${z.fill == null ? .14 : z.fill}" stroke="${c}" stroke-width="${z.sw || 2.8}" stroke-linejoin="round" stroke-linecap="round"${d}/>`;
    else if(z.L){ const P = clipLine(z.L, win); if(P) h += `<path d="M${P.map(p => `${f1q(g.X(p[0]))} ${f1q(g.Y(p[1]))}`).join("L")}" stroke="${c}" stroke-width="${z.sw || 3}" fill="none"${d}/>`; }
    else if(z.fn) fnRuns(z, win).forEach(P => { h += `<polyline points="${xyP(g, P)}" fill="none" stroke="${c}" stroke-width="${z.sw || 3}" stroke-linejoin="round" stroke-linecap="round"${d}/>`; });
    else if(z.ring) h += `<circle cx="${f1q(g.X(0))}" cy="${f1q(g.Y(0))}" r="${f1q(z.ring * g.s / g.xg)}" fill="none" stroke="${c}" stroke-width="${z.sw || 3}"${d}/>`;
    else if(z.flag){ h += flagS(g, z.flag, z); if(z.nm) labs.push([z.flag.P, z.nm, c, [z.flag.P[0] - z.flag.Q[0], z.flag.P[1] - z.flag.Q[1]]]); }
    else if(z.dots){ h += z.dots.map(p => endQ(g.X(p[0]), g.Y(p[1]), z.hollow ? "o" : "c", c, z.r || 4.6)).join(""); const m = z.dots.reduce((a, p) => [a[0] + p[0] / z.dots.length, a[1] + p[1] / z.dots.length], [0, 0]); (z.names || []).forEach((n, i) => { if(n) labs.push([z.dots[i], n, z.nc || c, z.dirs && z.dirs[i] || (z.dots.length > 1 ? [z.dots[i][0] - m[0] || .01, z.dots[i][1] - m[1]] : null)]); }); }
    else if(z.raw) h += z.raw(g);
  });
  labs.forEach(([p, t, c, dir]) => { const s = labSpot(g, win, p, t, { dir, segs, boxes, dots }), o = `x="${f1q(s[1])}" y="${f1q(s[2])}" font-size="${g.f + 3}" text-anchor="middle"`; h += `<text ${o} class="halo" fill="${c}">${t}</text>`; });
  return h;
}
const gridF = (plane, layers, inner) => { const g = planeGeo(plane); return planeSVG(plane, layersS(g, plane.win, layers || []) + (inner || "")); };
const PLQ = (win, o) => { const w = win[1] - win[0], h = win[3] - win[2]; return Object.assign({ win, sq:Math.min(34, 340 / w, 330 / h), fs:12 }, o || {}); };
/* a window that holds these points and the origin, with a margin */
const winF = (P, o) => { o = o || {}; const m = o.pad == null ? 1 : o.pad, X = P.map(p => p[0]).concat(0), Y = P.map(p => p[1]).concat(0), w = [Math.floor(Math.min(...X) - m), Math.ceil(Math.max(...X) + m), Math.floor(Math.min(...Y) - m), Math.ceil(Math.max(...Y) + m)], [mw, mh] = o.min || [9, 8]; if(o.q1){ w[0] = Math.max(w[0], 0); w[2] = Math.max(w[2], 0); while(w[1] - w[0] < mw) w[1]++; while(w[3] - w[2] < mh) w[3]++; return w; } while(w[1] - w[0] < mw) Math.abs(w[0]) < Math.abs(w[1]) ? w[0]-- : w[1]++; while(w[3] - w[2] < mh) Math.abs(w[2]) < Math.abs(w[3]) ? w[2]-- : w[3]++; return w; };
const picF = (win, layers, aria, o) => gridF(PLQ(win, Object.assign({ aria }, o || {})), layers);
/* a small one to choose from: axes, a faint grid, no numbers */
function miniF(win, layers, o){
  o = o || {}; const W = 156, H = o.H || 112, s = Math.min((W - 8) / (win[1] - win[0]), (H - 8) / (win[3] - win[2])), cx = (win[0] + win[1]) / 2, cy = (win[2] + win[3]) / 2, w = [cx - (W - 8) / 2 / s, cx + (W - 8) / 2 / s, cy - (H - 8) / 2 / s, cy + (H - 8) / 2 / s], g = { X:x => 4 + (x - w[0]) * s, Y:y => H - 4 - (y - w[2]) * s, f:10, l:4, W, H, s, xg:1 }; let d = "";
  for(let x = Math.ceil(w[0]); x <= w[1]; x++) d += `M${f1q(g.X(x))} 4V${H - 4}`; for(let y = Math.ceil(w[2]); y <= w[3]; y++) d += `M4 ${f1q(g.Y(y))}H${W - 4}`;
  return `<svg viewBox="0 0 ${W} ${H}" aria-hidden="true"><path d="${d}" stroke="#e2e8f0" stroke-width="1" fill="none"/><path d="M4 ${f1q(clamp(g.Y(0), 4, H - 4))}H${W - 4}M${f1q(clamp(g.X(0), 4, W - 4))} ${H - 4}V4" stroke="#94a3b8" stroke-width="1.6" fill="none"/>${layersS(g, w, layers)}</svg>`;
}
const GOPT = (svg, name) => ({ svg, name });
/* the picture now: pic2, a function, takes over once the question is settled */
const picNow = it => it.settled && it.pic2 ? it.pic2() : it.pic;

/* ---------- the lines of a form ---------- */
/* a choice in a form, the right one first: [words, why not] */
const rowPick = (lab, list, keep) => { const L = list.map((z, i) => ["abcdef"[i], z[0], z[1]]); return { lab, opts:(keep ? L.slice().sort((a, b) => keep.indexOf(a[0]) - keep.indexOf(b[0])) : shuffle(L)).map(z => [z[0], z[1]]), ans:"a", whys:Object.fromEntries(L.map(z => [z[0], z[2] || null])) }; };
/* a choice in the order given: [key, words, why not] */
const rowKeep = (lab, ans, list) => ({ lab, opts:list.map(z => [z[0], z[1]]), ans, whys:Object.fromEntries(list.map(z => [z[0], z[2] || null])) });
const rowYN = (lab, ok, why, Y, N) => ({ lab, opts:[["y", Y || "Yes"], ["n", N || "No"]], ans:ok ? "y" : "n", whys:{ y:why, n:why } });
const rowNum = (lab, ans, o, r) => Object.assign({ lab, field:F(ans, Object.assign({ al:plainT(lab) }, o || {})) }, r || {});
const SAYS = (who, h) => `${who} says: “${h}”`;
const tabQ = (rows) => `<table class="tq">${rows.map(r => `<tr><th>${r[0]}</th>${r.slice(1).map(x => `<td>${x}</td>`).join("")}</tr>`).join("")}</table>`;
/* the first of a list that is different from the ones before it */
const optsD = (L, n) => { const seen = new Set(), out = []; L.forEach(z => { if(!z) return; const k = plainT(typeof z[0] === "string" ? z[0] : z[0].svg); if(seen.has(k) || out.length >= (n || 4)) return; seen.add(k); out.push(z); }); return { opts:out.map(z => z[0]), whys:out.map(z => z[1] || null) }; };
/* the tools' boards */
const OTQ = (mq, o) => Object.assign({ eng:"ot", mq }, o), AFQ = (mq, o) => Object.assign({ eng:"af", mq }, o), IRQ = (mq, o) => Object.assign({ eng:"ir", mq }, o), SFQ = (mq, o) => Object.assign({ eng:"sf", mq }, o);
const ckP = n => plur(n, "square", "squares"), upD = v => v < 0 ? "down" : "up", rtL = v => v < 0 ? "left" : "right";
/* ---------- two points ---------- */
/* two points: Sweet in the first quadrant, from left to right; the other levels anywhere, with a negative number in them. The four numbers are all different, so a mix-up shows */
function pair2(level, ok, n){
  const a = level === "sweet", X = a ? [1, 11] : [-7, 7], Y = a ? [1, 8] : [-6, 6];
  return tryQ(() => [[rnd(...X), rnd(...Y)], [rnd(...X), rnd(...Y)]], ([A, B]) => { const dx = B[0] - A[0], dy = B[1] - A[1]; return Math.abs(dx) > 1 && dy !== 0 && Math.abs(dx) + Math.abs(dy) > 4 && (!a || dx > 0) && new Set(A.concat(B).map(Math.abs)).size === 4 && !A.concat(B).includes(0) && (a || A.concat(B).some(v => v < 0)) && ok(A, B, dx, dy); }, n || 5000);
}
const cB4 = (al, o) => Object.assign({ w:"co", neg:true }, { al }, o);
const signSay = (v, V, nm) => { const i = v.findIndex((x, j) => x === -V[j] && V[j] < 0); return i < 0 ? "" : `Keep the minus sign: that coordinate is ${vs(V[i])}.`; };
const inR = p => Math.abs(p[0]) <= 7 && Math.abs(p[1]) <= 6;
const dist0 = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1]), sqs = (A, B) => { const a = B[0] - A[0], b = B[1] - A[1]; return `${nP(a)}<sup>2</sup> + ${nP(b)}<sup>2</sup>`; };
const crossI = (A, B, C, D) => { const o = (p, q, r) => Math.sign((q[0] - p[0]) * (r[1] - p[1]) - (q[1] - p[1]) * (r[0] - p[0])); return o(A, B, C) !== o(A, B, D) && o(C, D, A) !== o(C, D, B); };
const isTrip = (a, b) => !!sqWhole(a * a + b * b);
const ABw = (A, B) => `${PNH("A", A)} and ${PNH("B", B)}`;
/* a form. rows: { lab, opts:[[key, words or { svg, name }]], ans, whys:{ key: why not } } or { lab, field:F(…), pre:(picks) => what stands before the box, post } ; also:(picks, i) → a message when the parts don't agree */
const FORMQ = (o, rows) => { const it = itemOf(o, stepOf(o.cat, "form", { rows, fields:rows.map(r => r.field || null), picks:{}, vals:rows.map(() => ""), why:o.why, tip:o.tip || "" })); it.calc = !!o.calc; return it; };
const optW = z => typeof z[1] === "string" ? z[1] : z[1].svg;
function formHTML(it, s){
  const lock = isDone(s);
  /* numbers with short names stand side by side */
  const short = r => !!(r && r.field) && plainT(r.lab).length <= 14, run = i => short(s.rows[i]) && (short(s.rows[i - 1]) || short(s.rows[i + 1]));
  return `<div class="fmQ">${s.rows.map((r, i) => {
    const m = s.marks && s.marks[i] != null ? (s.marks[i] ? " right" : " wrong") : "";
    if(r.field){ const f = r.field, v = s.vals[i] == null ? "" : esc(s.vals[i]); return `${run(i) && !(i && run(i - 1)) ? '<div class="fmG">' : ""}<div class="fmR num"><span class="fmL">${r.lab}</span><span class="fmN eqLine"><span class="fmP" data-pre="${i}">${r.pre ? r.pre(s.picks) : ""}</span><input class="cell ans ${f.w || ""}${m}" data-v="${i}" inputmode="text" autocomplete="off" autocorrect="off" spellcheck="false" value="${v}"${lock ? " readonly" : ""} aria-label="${esc(f.al || plainT(r.lab))}">${f.unit ? `<span class="unitS">${f.unit}</span>` : ""}</span></div>${run(i) && !run(i + 1) ? "</div>" : ""}`; }
    const gph = r.opts.some(z => typeof z[1] !== "string"), long = !gph && Math.max(...r.opts.map(z => plainT(z[1]).length)) > (r.opts.length > 2 ? 18 : 26);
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


/* ---------- pad ----------
   spec: { plane, lay the layers that are always there, st the start,
     hs:[{ name, short, at:(st) => [x, y], put:(st, x, y) => st, dir "x" | "y" | "xy", c, step:[sx, sy], near:(st, X, Y, g) => px (to drag a whole graph), off:[px, px] }],
     draw:(st, g, how) => svg    how: "" | "ok" | "bad" | "ans"
     tap:(st, x, y) => st or null · btns:(st) => [{ lab, k, opts:[[value, words]] }] · set:(st, k, v) => st
     need:(st) => what is still missing, or "" · chk:(st) → true, a message or { nudge } · ans the state of a right one · tell:(st) => words under the grid } */
const cl = o => JSON.parse(JSON.stringify(o));
const PADQ = (o, spec) => itemOf(o, stepOf(o.cat, "pad", Object.assign({}, spec, { st:cl(spec.st), st0:cl(spec.st), moved:false, why:o.why })));
const padHow = s => s.last ? "ok" : s.first !== null ? "bad" : "";
function padInner(s){
  const g = planeGeo(s.plane), done = isDone(s); let h = "";
  if(done && !s.last && s.ans) h += s.draw(s.ans, g, "ans");
  return h + s.draw(s.st, g, padHow(s));
}
/* a handle that is being dragged is never taken away and drawn again (a finger would lose it): it only moves */
const padAt = (s, H) => { const g = planeGeo(s.plane), [x0, x1, y0, y1] = s.plane.win, p = H.at(s.st), o = H.off || [0, 0]; return { tr:`translate(${f1q(g.X(clamp(p[0], x0, x1)) + o[0])} ${f1q(g.Y(clamp(p[1], y0, y1)) + o[1])})`, say:H.say ? H.say(s.st) : plainT(PTH(p)), now:r6(p[H.dir === "x" ? 0 : 1]) }; };
const padHands = s => isDone(s) ? "" : (s.hs || []).map((H, i) => { const z = padAt(s, H), k = H.c || PLN.purple, D = H.dir || "xy", A = (dx, dy) => `<path d="M${dx * 15.5} ${dy * 15.5}l${dx ? `${-dx * 5} -5v10z` : `-5 ${-dy * 5}h10z`}" fill="${k}"/>`;
  return `<g class="mkH" tabindex="0" role="slider" data-h="${i}" transform="${z.tr}" aria-label="${esc(H.name)}" aria-valuetext="${esc(z.say)}" aria-valuenow="${z.now}"><circle r="20" fill="transparent"/>${D !== "x" ? A(0, -1) + A(0, 1) : ""}${D !== "y" ? A(-1, 0) + A(1, 0) : ""}<circle class="dot" r="8.2" fill="${k}" stroke="#fff" stroke-width="2.6"/></g>`; }).join("");
const padBtns = s => (s.btns ? s.btns(s.st, s) : []).map(b => `<div class="pbR" role="group" aria-label="${esc(plainT(b.lab))}"><span class="pbL">${b.lab}</span><span class="pbB">${b.opts.map(([v, w]) => { const on = s.st[b.k] === v, r = isDone(s) && s.ans && s.ans[b.k] === v && !(b.mute && b.mute(s)); return `<button type="button" class="cfB${on ? " on" : ""}${isDone(s) ? r ? " right" : on ? " wrong" : "" : ""}" data-pb="${b.k}|${v}" aria-pressed="${on}"${isDone(s) ? " disabled" : ""}><span>${w}</span></button>`; }).join("")}</span></div>`).join("");
const padMsg = s => s.tell ? s.tell(s.st) : "";
function padHTML(s){
  const done = isDone(s), pl = Object.assign({}, s.plane, { cls:"plotS mkS" + (s.tap ? " tapS" : ""), svgA:' id="plotS"', aria:s.plane.aria || "A grid. Drag what is on it, or choose it with the Tab key and move it with the arrow keys." });
  return `<div class="plotQ mk pad${done ? " done" : ""}">${gridF(pl, s.lay, `<g id="plotG">${padInner(s)}</g><g id="plotH">${padHands(s)}</g>`)}<div class="pbS" id="padB">${padBtns(s)}</div>` + (done ? "" : `<div class="plotF"><span id="plotM" aria-live="polite">${padMsg(s)}</span><button type="button" class="plotX" id="plotX"${s.moved ? "" : " disabled"}>Start again</button></div>`) + `</div>`;
}
function bindPad(s){
  const svg = $("plotS"), g = planeGeo(s.plane), [x0, x1, y0, y1] = s.plane.win; let dr = null;
  const redraw = f => { $("plotG").innerHTML = padInner(s); (s.hs || []).forEach((H, i) => { const e = svg.querySelector(`.mkH[data-h="${i}"]`), z = padAt(s, H); if(!e) return; e.setAttribute("transform", z.tr); e.setAttribute("aria-valuetext", z.say); e.setAttribute("aria-valuenow", z.now); }); $("plotM").innerHTML = padMsg(s); $("plotX").disabled = !s.moved; $("padB").innerHTML = padBtns(s); bindB(); if(f != null){ const e = svg.querySelector(`.mkH[data-h="${f}"]`); if(e && e !== document.activeElement) e.focus({ preventScroll:true }); } };
  const bindB = () => $("padB").querySelectorAll("[data-pb]").forEach(b => b.addEventListener("click", () => { const [k, v] = b.dataset.pb.split("|"); s.st = s.set ? s.set(cl(s.st), k, v) : Object.assign(cl(s.st), { [k]:v }); s.moved = true; redraw(); const n = $("padB").querySelector(`[data-pb="${k}|${v}"]`); if(n) n.focus({ preventScroll:true }); }));
  const px = e => { const r = svg.getBoundingClientRect(), vb = svg.viewBox.baseVal, z = Math.min(r.width / vb.width, r.height / vb.height); return [(e.clientX - r.left - (r.width - vb.width * z) / 2) / z, (e.clientY - r.top - (r.height - vb.height * z) / 2) / z]; };
  const move = (i, x, y) => { const n = s.hs[i].put(cl(s.st), clamp(x, x0, x1), clamp(y, y0, y1)); if(n && JSON.stringify(n) !== JSON.stringify(s.st)){ s.st = n; s.moved = true; return true; } return false; };
  const grab = (X, Y) => { const D = (s.hs || []).map((H, i) => { const p = H.at(s.st), o = H.off || [0, 0]; return [Math.min(Math.hypot(g.X(clamp(p[0], x0, x1)) + o[0] - X, g.Y(clamp(p[1], y0, y1)) + o[1] - Y), H.near ? H.near(s.st, X, Y, g) + 6 : 1e9), i]; }).sort((a, b) => a[0] - b[0]); return D.length && D[0][0] <= (s.tap ? 24 : 34) ? D[0][1] : -1; };
  svg.addEventListener("pointerdown", e => {
    const [X, Y] = px(e), i = grab(X, Y); if(i < 0){ dr = { tap:true, X, Y }; return; }
    e.preventDefault(); const p = s.hs[i].at(s.st), [x, y] = g.un(X, Y); dr = { i, dx:p[0] - x, dy:p[1] - y, X, Y }; try{ svg.setPointerCapture(e.pointerId); } catch(z){} svg.classList.add("drag"); redraw(i);
  });
  /* a finger on something that moves: the page must not scroll. Anywhere else on the grid, it still can */
  svg.addEventListener("touchstart", e => { const t = e.touches[0]; if(e.touches.length === 1 && e.cancelable && grab(...px(t)) >= 0) e.preventDefault(); }, { passive:false });
  svg.addEventListener("pointermove", e => { if(!dr || dr.tap) return; const [X, Y] = px(e), [x, y] = g.un(X, Y); if(move(dr.i, x + dr.dx, y + dr.dy)) redraw(dr.i); });
  svg.addEventListener("pointerup", e => { const d = dr; dr = null; svg.classList.remove("drag"); if(!d || !d.tap || !s.tap) return; const [X, Y] = px(e); if(Math.hypot(X - d.X, Y - d.Y) > 9) return; const [x, y] = g.un(X, Y); if(x < x0 - .3 || x > x1 + .3 || y < y0 - .3 || y > y1 + .3) return; const n = s.tap(cl(s.st), x, y); if(n){ s.st = n; s.moved = true; redraw(); } });
  svg.addEventListener("pointercancel", () => { dr = null; svg.classList.remove("drag"); });
  svg.addEventListener("keydown", e => {
    const h = e.target.closest && e.target.closest(".mkH"), d = { ArrowLeft:[-1, 0], ArrowRight:[1, 0], ArrowUp:[0, 1], ArrowDown:[0, -1] }[e.key]; if(!h || !d) return; e.preventDefault();
    const i = +h.dataset.h, p = s.hs[i].at(s.st), [sx, sy] = s.hs[i].step || s.plane.snap || [g.xg, g.yg]; move(i, p[0] + d[0] * sx, p[1] + d[1] * sy); redraw(i);
  });
  $("plotX").addEventListener("click", () => { s.st = cl(s.st0); s.moved = false; redraw(); });
  bindB();
}
function markPad(it, s){
  const n = s.need ? s.need(s.st) : ""; if(n) return { invalid:n };
  if(!s.moved && s.first === null) return { invalid:PARSE_MSG.pad };
  const c = s.chk(s.st); if(c && c.nudge) return { nudge:c.nudge };
  return c === true ? { ok:true } : { ok:false, fix:`${c ? c + " " : ""}${s.why()}` };
}
const snapQ = (v, d, a, b) => r6(clamp(Math.round(v / d) * d, a, b));


/* =====================================================================
   FOUR MORE KINDS OF ANSWER
     eqn    the equation of a line in ANY form: marked by the line it is,
            then by the form that was asked for (one free nudge).
     root   a field for an exact length: √52, 2√13 or sqrt 52.
     flag   a flag to put where it lands: drag it, turn it, flip it over.
     mirror a line to drag to where a shape or a graph folds onto itself.
     ev     the checks you would make: choose the fewest that prove it.
   (The moving grid is the functions family's; the form, a choice and its
   reason, is the non-linear family's. build.py reads both.)
   ===================================================================== */
const withS = (it, x) => { Object.assign(it.steps[0], x); return it; };
const KEYQ = { "−":["minus", "−"], "(":["open bracket", "("], ")":["close bracket", ")"], "/":["divided by, for a fraction", "a/b"], "√":["square root", "√"] };
const keyRow = (keys, say, hint) => `<div class="eqKeys"><span class="ekB">${keys.map(k => `<button type="button" class="ek" data-ek="${esc(k)}" aria-label="${KEYQ[k][0]}" title="${KEYQ[k][0]}"><span>${KEYQ[k][1]}</span></button>`).join("")}</span>${say == null ? "" : `<span class="ekS" id="ekS" aria-live="polite">${say}</span>`}</div>${hint ? `<div class="typeHint">${hint}</div>` : ""}`;
/* the keys type into the box that was used last */
function bindKeys(s){
  const card = $("qCard"); card.querySelectorAll("[data-ek]").forEach(b => { b.addEventListener("mousedown", e => e.preventDefault()); b.addEventListener("click", () => {
    const inp = lastInput && document.contains(lastInput) && !lastInput.readOnly ? lastInput : card.querySelector("input[data-v]:not([readonly])"); if(!inp) return; const k = b.dataset.ek, v = inp.value, a = inp.selectionStart == null ? v.length : inp.selectionStart, z = inp.selectionEnd == null ? a : inp.selectionEnd;
    inp.value = v.slice(0, a) + k + v.slice(z); inp.focus({ preventScroll:true }); try{ inp.setSelectionRange(a + k.length, a + k.length); } catch(e){} if(s.t === "eqn") tidyEqn(inp, s); s.vals[+inp.dataset.v] = inp.value; inp.classList.remove("right", "wrong"); }); });
}

/* ---------- the equation of a line, in any form ---------- */
/* spec: want "gi" | "pg" | "gen" the form that was asked for · strict changing the form is the question · slips [[line, message]] · m, thru what the line has to do, for a message when it does only half of it */
const ANYQ = (o, L, spec) => itemOf(o, stepOf(o.cat, "eqn", Object.assign({ L, want:null, strict:false, slips:[], vals:[""], why:o.why, lab:o.lab || "", keys:["−", "/", "(", ")"] }, spec || {})));
const FNAME = { gi:`${EQ0(`${Y_} = ${M_}${X_} + ${C_}`)}`, pg:`${EQ0(`${Y_} − ${YS(1)} = ${M_}(${X_} − ${XS(1)})`)}`, gen:`${EQ0(`${LV("a")}${X_} + ${LV("b")}${Y_} + ${LV("c")} = 0`)}` };
const lowT = raw => String(raw == null ? "" : raw).toLowerCase().replace(CLEAN_MINUS, "-").replace(/½/g, "(1/2)").replace(/⅓/g, "(1/3)").replace(/⅔/g, "(2/3)").replace(/¼/g, "(1/4)").replace(/¾/g, "(3/4)").replace(/[×·]/g, "*").replace(/÷/g, "/").replace(/\s+/g, "");
const N_ = "(?:\\d+(?:\\.\\d+)?(?:/\\d+)?|\\(-?\\d+(?:\\.\\d+)?(?:/\\d+)?\\))", XT_ = `(?:${N_}\\*?)?x(?:/\\d+)?`, RG_ = new RegExp(`^(?:-|\\+)?(?:${XT_}(?:[+-]${N_})?|${N_}[+-]${XT_}|${N_})$`), RY_ = new RegExp(`^\\(?y(?:[+-]${N_})?\\)?$`), RP_ = new RegExp(`^-?(?:${N_}|-)?\\*?\\(x[+-]${N_}\\)$`), RX_ = new RegExp(`^-?${XT_}$`);
/* which forms is it written in? */
function formsOfT(raw){
  const p = lowT(raw).split("="); if(p.length !== 2) return {}; const two = f => f(p[0], p[1]) || f(p[1], p[0]), out = {};
  out.gi = two((a, b) => a === "y" && RG_.test(b)); out.pg = two((a, b) => RY_.test(a) && (RP_.test(b) || RX_.test(b) && a !== "y"));
  const terms = t => t.match(/[+-]?[^+-]+/g) || [], G = t => { const K = terms(t), n = { x:0, y:0, k:0 }; if(K.join("") !== t) return false; return K.every(z => { const q = z.match(/^[+-]?(\d*)([xy]?)$/); if(!q || !q[1] && !q[2]) return false; n[q[2] || "k"]++; return true; }) && n.x < 2 && n.y < 2 && n.k < 2 && n.x + n.y > 0; };
  out.gen = two((a, b) => b === "0" && G(a)); out.eq = !out.gen && two((a, b) => /^-?\d+$/.test(b) && G(a) && /x/.test(a) && /y/.test(a)); out.frac = /\/|\./.test(lowT(raw)); return out;
}
const prettyT = raw => EQ0(String(raw).trim().replace(CLEAN_MINUS, "−").replace(/</g, "").replace(/\(?(\d+)\s*\/\s*(\d+)\)?/g, (m, a, b) => FR(a, b)).replace(/x/gi, X_).replace(/(^|[^a-z<="/])y/gi, (m, a) => a + Y_).replace(/\s*([=])\s*/g, " $1 ").replace(/([^\s(=−])\s*([+−])\s*/g, "$1 $2 "));
const eqnSay = s => { if(empty(s.vals[0])) return ""; const r = LI.readAny(s.vals[0]); return r.err ? "" : `That reads ${prettyT(s.vals[0])}`; };
const eqnKeys = s => keyRow(s.keys, eqnSay(s), `${s.want ? `Asked for: ${FNAME[s.want]}. ` : "Any equation of this line is right. "}Type a fraction as ${NW("2/3x")}.`);
function tidyEqn(inp, s){ const v = inp.value, p = inp.selectionStart, n = v.replace(/-/g, "−"); if(n !== v){ inp.value = n; try{ inp.setSelectionRange(p, p); } catch(e){} } s.vals[0] = inp.value; const e = $("ekS"); if(e) e.innerHTML = eqnSay(s); }
const onLineQ = (L, p) => L.k ? near0(L.k.v, p[0]) : near0(L.m.v * p[0] + L.c.v, p[1]);
function markEqn(it, s){
  const raw = s.vals[0]; if(empty(raw)) return { invalid:PARSE_MSG.empty }; const r = LI.readAny(raw); if(r.err) return { invalid:r.err };
  const A = s.L, B = r.L; if(LI.sameL(A, B)){
    if(!s.want) return { ok:true, marks:[true] }; const f = formsOfT(raw); if(f[s.want]) return { ok:true, marks:[true] };
    const w = s.want === "gen" ? f.eq ? "take the number to the other side as well, so that one side is 0" : f.frac ? "the numbers have to be whole numbers, with 0 on one side" : `it needs ${X_}, ${Y_} and the number on one side, and 0 on the other` : s.want === "gi" ? `it needs ${Y_} on its own on one side` : `it needs a point on the line, and the gradient in front of the brackets`;
    if(s.strict || !s.nudged){ s.nudged = true; return { nudge:`That is the right line. ${s.strict ? "Now change its form" : `It isn’t in the form ${FNAME[s.want]} yet`}: ${w}.${s.strict ? "" : " Change it, or press Check again to keep it as it is."}` }; }
    return { ok:true, marks:[true] };
  }
  if(!A.k && !B.k && !(eqv(A.m.v, B.m.v) && eqv(A.c.v, B.c.v)) && Math.abs(A.m.v - B.m.v) < .012 && Math.abs(A.c.v - B.c.v) < .012) return { nudge:"That has been rounded. Use a fraction, like 2/3, to be exact." };
  const sl = s.slips.find(([L]) => L && LI.sameL(L, B)); let msg = sl ? sl[1] : "";
  if(!msg){ const P = s.thru || [], miss = P.find(p => !onLineQ(B, p)), hit = P.filter(p => onLineQ(B, p)), g = !A.k && !B.k && eqv(A.m.v, B.m.v), val = p => B.k ? `your line is upright, at ${EQ0(`${X_} = ${vs(B.k.v)}`)}` : `at ${EQ0(`${X_} = ${vs(p[0])}`)}, your line has ${EQ0(`${Y_} = ${ratH(rat(r6(B.m.n * p[0] * B.c.d + B.c.n * B.m.d), B.m.d * B.c.d))}`)}`;
    msg = g && miss ? `The gradient is right, but the line doesn’t go through ${PTH(miss)}: ${val(miss)}.` : hit.length && miss ? `It goes through ${PTH(hit[0])}, but not ${PTH(miss)}: ${val(miss)}.` : hit.length && P.length === 1 ? `It goes through ${PTH(hit[0])}. Check its gradient.` : miss ? `Try ${PTH(miss)}: ${val(miss)}.` : g ? "The gradient is right. Check where it crosses the y-axis." : ""; }
  return { ok:false, marks:[false], fix:`${msg}${msg ? " " : ""}${s.why()}` };
}

/* ---------- an exact length ---------- */
/* a field with root:n wants √n. A whole number is a whole number; √52 and 2√13 are the same; a rounded decimal gets a free nudge */
const RT = (n, o) => Object.assign(F(Math.sqrt(n), o), { root:n });
function readRoot(raw){
  const t = lowT(raw).replace(/^(?:≈|=|[a-z]\s*=)/, "").replace(/sqrt|root/g, "√").replace(/(?:units?|km|cm|mm|m)$/, ""), q = t.match(/^(\d*)\*?√\(?(\d+(?:\.\d+)?)\)?$/); if(q) return { x:(q[1] ? +q[1] : 1) * Math.sqrt(+q[2]), r:true }; if(/√/.test(t)) return { err:"root" }; const r = readNum(raw); return r.err ? r : { x:r.x, dpW:r.dpW || 0, frac:r.frac };
}
function markRoot(f, raw){
  const r = readRoot(raw); if(r.err) return { invalid:r.err === "empty" ? PARSE_MSG.empty : `Type a number, or a root like ${NW("√52")}.` };
  const w = sqWhole(f.root); if(eqv(r.x, f.ans)) return w && r.r ? { nudge:`That is right. Now work out the root: ${vs(f.root)} is a square number.` } : { ok:true };
  if(!w && !r.r && Math.abs(r.x - f.ans) <= .51 * Math.pow(10, -r.dpW)) return { nudge:"That has been rounded. The exact length has a √ in it: leave it as a root." };
  if(near0(r.x, f.root)) return { ok:false, why:`${vs(f.root)} is the square of the distance. The distance is its square root.` };
  const sl = (f.slips || []).find(z => Math.abs(z.x - r.x) <= (r.r ? 1e-6 : .5 * Math.pow(10, -r.dpW) * (r.dpW ? 1 : 0) + 1e-6)); return sl ? { ok:false, why:sl.msg } : { ok:false };
}
/* (only when there is a root to type: Sweet and Mild lengths are whole numbers) */
const numKeys = s => s.fields.some(f => f.root && !sqWhole(f.root)) ? keyRow(["√"], null, `An exact length can have a root in it. Type it with the √ key, like ${NW(RAD("52"))}.`) : "";

/* ---------- a flag to put where it lands ---------- */
/* o: orientation 0 to 7 (from 4 it is back to front); turning and flipping it happens on the spot, about its foot */
const turnOr = (o, d) => (o >= 4 ? 4 : 0) + (((o % 4) + d) % 4 + 4) % 4, overOr = o => (o >= 4 ? 0 : 4) + (4 - o % 4) % 4;
const flagEq = (a, b) => ["P", "Q", "R", "S"].every(n => eqPt(a[n], b[n])), mapZ = (z, M) => { const o = {}; Object.keys(z).forEach(n => { o[n] = SF.mAt(M, z[n]); }); return o; }, orOf = (z, h) => { for(let o = 0; o < 8; o++) if(flagEq(SF.flagOf({ P:z.P, o, h }), z)) return o; return 0; };
const segD = (X, Y, a, b) => { const w = [b[0] - a[0], b[1] - a[1]], L = w[0] * w[0] + w[1] * w[1], t = L ? clamp(((X - a[0]) * w[0] + (Y - a[1]) * w[1]) / L, 0, 1) : 0; return Math.hypot(X - a[0] - t * w[0], Y - a[1] - t * w[1]); };
const FLW = [-7, 7, -7, 7];
/* f the flag { P, o, h } · M the move (a table of numbers) · spec: lay more to draw, slips [[M, message]], nm the name of the image */
function flagQ(o, f, M, spec){
  spec = spec || {}; const z = SF.flagOf(f), T = mapZ(z, M), ans = { P:T.P, o:orOf(T, f.h) }, at = s => SF.flagOf({ P:s.P, o:s.o, h:f.h }), win = spec.win || FLW, nm = spec.nm || "P′", col = { "":FCOL.g, ok:FCOL.ok, bad:FCOL.bad, ans:FCOL.ok }, same = s => eqPt(s.P, f.P) && s.o === f.o;
  return PADQ(o, { plane:PLQ(win, { aria:"A grid with a flag on it. Drag the purple flag, or choose its foot with the Tab key and move it with the arrow keys." }), lay:(spec.lay || []).concat([{ flag:z, c:FCOL.f, nm:"P" }]), st:{ P:f.P.slice(), o:f.o }, ans,
    hs:[{ name:"The foot of the purple flag", dir:"xy", at:s => s.P, put:(s, x, y) => { s.P = [snapQ(x, 1, win[0], win[1]), snapQ(y, 1, win[2], win[3])]; return s; }, near:(s, X, Y, g) => { const w = at(s), p = n => [g.X(w[n][0]), g.Y(w[n][1])], q = p("Q"), r = p("R"), e = p("S"), c = [(q[0] + r[0] + e[0]) / 3, (q[1] + r[1] + e[1]) / 3]; return Math.min(segD(X, Y, p("P"), q), segD(X, Y, q, r), segD(X, Y, r, e), Math.max(0, Math.hypot(X - c[0], Y - c[1]) - 12)); } }],
    draw:(s, g, how) => !how && same(s) ? flagS(g, at(s), { c:FCOL.g, fill:.16, sw:7 }) + flagS(g, z, { c:FCOL.f }) : layersS(g, win, [{ flag:at(s), c:col[how], dash:how === "ans" ? "7 5" : null, nm:how === "bad" ? null : nm }]),
    btns:(s, st) => st && isDone(st) ? [] : [{ lab:"Your flag", k:"act", opts:[["l", "↺ Quarter turn"], ["r", "↻ Quarter turn"], ["f", "⇄ Flip it over"]] }], set:(s, k, v) => { s.o = v === "f" ? overOr(s.o) : turnOr(s.o, v === "l" ? 1 : -1); return s; },
    tell:s => same(s) ? "Drag the purple flag. Turn it or flip it over if you need to." : `Its foot is at ${PTH(s.P)}.`,
    chk:s => { const w = at(s); if(flagEq(w, T)) return true; const sl = (spec.slips || []).find(([m]) => flagEq(w, mapZ(z, m))); if(sl) return sl[1]; const place = eqPt(s.P, T.P), way = s.o === ans.o;
      return place ? `${nm} is in the right place. Look at which way the flag points${s.o >= 4 === ans.o >= 4 ? "" : ", and whether it is back to front"}.` : way ? "It is the right way round, but it isn’t in the right place." : (s.o >= 4) !== (ans.o >= 4) ? (ans.o >= 4) !== (f.o >= 4) ? "A flip turns the flag back to front." : "This move doesn’t turn the flag back to front." : ""; } });
}

/* ---------- a mirror to drag ---------- */
/* lay the shape or the graph · on(p) is this point on it? · pts points to test, in the order of how well they show it · ans [{ ax, k }] · snap */
function mirQ(o, win, lay, spec){
  const d = spec.snap || 1, st = spec.start || { ax:"y", k:spec.ans.some(m => m.ax === "y" && m.k === win[0] + 2) ? win[0] + 3 : win[0] + 2 }, eq = (a, b) => a.ax === b.ax && near0(a.k, b.k), mid = [(win[0] + win[1]) / 2, (win[2] + win[3]) / 2];
  return PADQ(o, { plane:PLQ(win, { aria:"A grid with a line on it to drag" }), lay, st, ans:spec.ans[0],
    hs:[{ name:"The mirror line", dir:"xy", c:FCOL.pink, step:[d, d], at:s => s.ax === "y" ? [s.k, win[2] + .6] : [win[0] + .6, s.k], put:(s, x, y) => { s.k = s.ax === "y" ? snapQ(x, d, win[0], win[1]) : snapQ(y, d, win[2], win[3]); return s; }, near:(s, X, Y, g) => s.ax === "y" ? Math.abs(X - g.X(s.k)) : Math.abs(Y - g.Y(s.k)), say:s => mirW(s) }],
    draw:(s, g, how) => { const c = how === "ok" || how === "ans" ? FCOL.ok : how === "bad" ? FCOL.bad : FCOL.pink, da = how === "ans" ? "7 6" : "11 5"; return s.ax === "y" ? `<path d="M${f1q(g.X(s.k))} ${f1q(g.Y(win[2]))}V${f1q(g.Y(win[3]))}" stroke="${c}" stroke-width="3.2" stroke-dasharray="${da}"/>` : `<path d="M${f1q(g.X(win[0]))} ${f1q(g.Y(s.k))}H${f1q(g.X(win[1]))}" stroke="${c}" stroke-width="3.2" stroke-dasharray="${da}"/>`; },
    btns:(s, z) => [{ lab:"The mirror", k:"ax", opts:[["y", "Upright"], ["x", "Level"]] }], set:(s, k, v) => { if(s.ax !== v){ s.ax = v; const lo = v === "y" ? win[0] : win[2], hi = v === "y" ? win[1] : win[3], k0 = lo + 2; s.k = spec.ans.some(m => m.ax === v && m.k === k0) ? k0 + 1 : k0; } return s; },
    tell:s => `The mirror is ${EQ0(mirW(s, 1))}.`,
    chk:s => { if(spec.ans.some(m => eq(m, s))) return true; const m = SF.FL(s.ax, s.k), p = (spec.pts || []).find(q => !spec.on(SF.moAt(m, q))); return p ? `Flip ${PTH(p)} in that line and it lands on ${PTH(SF.moAt(m, p))}, which isn’t ${spec.no || "on the graph"}.` : ""; } });
}
const mirW = (s, h) => h ? s.k === 0 ? `the ${s.ax === "y" ? Y_ : X_}-axis` : `${s.ax === "y" ? X_ : Y_} = ${vs(s.k)}` : s.k === 0 ? `the ${s.ax}-axis` : `${s.ax === "y" ? "x" : "y"} = ${vs(s.k)}`;

/* ---------- which checks? ---------- */
/* z the shape · goal a name to prove · cols the intervals · rows the kinds ("g" gradient, "l" length, "m" midpoint) */
const EVN = { g:"Gradient of", l:"Length of", m:"Midpoint of" };
const EVQ = (o, z, goal, spec) => itemOf(o, stepOf(o.cat, "ev", Object.assign({ z, goal, cols:["AB", "BC", "DC", "AD", "AC", "BD"], rows:["g", "l", "m"], ev:[], why:o.why }, spec)));
const evHas = (s, r, c) => r !== "m" || c === "AC" || c === "BD";
function evHTML(s){
  const done = isDone(s), G = done && !s.last ? s.best : [];
  return `<div class="evQ${done ? " done" : ""}" style="--n:${s.cols.length}">${s.rows.map(r => `<div class="evR" role="group" aria-label="${EVN[r]}"><span class="evL">${EVN[r]}</span>${s.cols.map(c => { const id = r + c, on = s.ev.includes(id); return evHas(s, r, c) ? `<button type="button" class="cfB evB${on ? " on" : ""}${done ? G.includes(id) || s.last && on ? " right" : on ? " wrong" : "" : ""}" data-ev="${id}" aria-pressed="${on}"${done ? " disabled" : ""}>${c}</button>` : `<span class="evN"></span>`; }).join("")}</div>`).join("")}${done ? "" : `<div class="typeHint" id="evM">${evMsg(s)}</div>`}</div>`;
}
const evMsg = s => s.ev.length ? `${plur(s.ev.length, "check", "checks")} chosen. Click one again to take it out.` : "Choose what you would work out. Nothing is worked out yet.";
function bindEv(s){ const card = $("qCard"); card.querySelectorAll("[data-ev]").forEach(b => b.addEventListener("click", () => { const id = b.dataset.ev, i = s.ev.indexOf(id); if(i < 0) s.ev.push(id); else s.ev.splice(i, 1); b.classList.toggle("on", i < 0); b.setAttribute("aria-pressed", i < 0); $("evM").innerHTML = evMsg(s); })); }
const aN = n => `${/^[aeiou]/.test(n) ? "an" : "a"} ${n}`;
function markEv(it, s){
  if(!s.ev.length) return { invalid:"Choose at least one thing to work out." };
  const I = SH.infer(s.z, s.ev); if(I.yes[s.goal]){ if(s.ev.length <= s.min) return { ok:true }; if(!s.nudged){ s.nudged = true; return { nudge:`That proves it. But ${wordN(s.ev.length)} checks is more than you need. Can you take some out?` }; } return { ok:false, fix:`Your ${wordN(s.ev.length)} checks do prove it, but ${wordN(s.min)} are enough. ${s.why()}` }; }
  const got = SH.special(Object.keys(I.yes)), k = s.ev.every(x => x[0] === "l") ? "Lengths" : s.ev.every(x => x[0] === "g") ? "Gradients" : "Those checks"; return { ok:false, fix:`${got ? `Those checks only show that it is ${aN(got)}.` : `Those checks don’t prove it yet.`} ${s.why()}` };
}

/* ---------- a line to draw: two points on it ---------- */
/* hint(p) says what is wrong with a point that isn't on the line */
const lineP = (L, win) => { const P = []; for(let x = win[0]; x <= win[1]; x++){ if(L.k) break; const y = r6(L.m.v * x + L.c.v); if(isInt(y) && y >= win[2] && y <= win[3]) P.push([x, y]); } return L.k ? [[L.k.v, 0], [L.k.v, 2]] : P; };
function drawLQ(o, L, spec){
  spec = spec || {}; const win = spec.win || [-7, 7, -6, 6], A = spec.ans || lineP(L, win).slice(0, 2);
  return PLOTQ(o, PLQ(win, { snap:[1, 1], aria:"A grid to click on. Click two points, and the line is drawn through them. Or use the arrow keys and Enter." }), 2, P => { const b = P.find(p => !onLineQ(L, p)); return b ? (spec.hint ? spec.hint(b, P) : "") || `${PTH(b)} isn’t on the line.` : true; }, A, { join:"line", lay:spec.lay || [], ansDraw:(g, line) => { const z = clipLine(L, win); return z ? line(z, PLN.green, "8 6") : ""; } });
}
/* =====================================================================
   EQUATIONS OF LINES: ANY FORM (C6 to C10) — any point will do, and any
   form will do. One line has many equations, and each one shows you
   something different. An equation of the right line is always accepted;
   the form matters only when changing it is the question.
   ===================================================================== */
const LNA = (m, c) => AF.LN(m, c), eqA = (L, o) => AF.eqH(L, o), geA = (L, o) => AF.genH(AF.genOf(L), o), pgA = (L, p, o) => AF.pgH(L.m, p, o), LVA = { sweet:"a", mild:"b", medium:"c", spicy:"d" };
const afQ = (tab, kind, make, level, ok) => tryQ(() => Object.assign(make(LVA[level]), { tab, kind, lvl:LVA[level] }), ok || (() => true), 900);
const TPA = { pt:["One point, one gradient", "How far across and how far up is it from this point to any other one?"], form:["Its equation, from that point", ""] };
const GP = (L, p) => `${EQ0(`${M_} = ${ratH(L.m)}`)} through ${PTH(p)}`;
const LMt = (L, p) => AF.tidyRows(L.m, p).join(" → ");
/* the usual slips when a point is used: the point's y taken as the start, the two numbers swapped, a sign lost */
const ptSlips = (m, P) => [[AF.LN(m, P[1]), `${vs(P[1])} is the height at ${EQ0(`${X_} = ${vs(P[0])}`)}, not at ${EQ0(`${X_} = 0`)}.`], [AF.thruL(m, [P[1], P[0]]), `The two numbers are the wrong way round: ${EQ0(`${X_} = ${vs(P[0])}`)} and ${EQ0(`${Y_} = ${vs(P[1])}`)} there.`], [AF.thruL(m, [-P[0], P[1]]), `Check the sign with ${X_}: from ${vs(P[0])}, the change is ${EQ0(`${X_} − ${nP(P[0])}`)}.`], [AF.thruL(m, [P[0], -P[1]]), `Check the sign with ${Y_}: from ${vs(P[1])}, the change is ${EQ0(`${Y_} − ${nP(P[1])}`)}.`], [AF.thruL(AF.negR(m), P), "Check the sign of the gradient."]];
const cleanS = (L, S0) => { const seen = [L]; return S0.filter(([l]) => { if(!l || seen.some(z => AF.sameL(z, l))) return false; seen.push(l); return true; }); };

/* ---------- one photo: no start is given ---------- */
const uY = (s, v) => s.y.$ ? `$${vs(v)}` : `${vs(v)}${s.y.s ? (/^[%°]/.test(s.y.s) ? "" : " ") + s.y.s : ` ${s.y.u}`}`, uYu = s => s.y.s || s.y.u || "";
function fmPhoto(level){
  const late = level === "sweet", q = tryQ(() => { const p = pick(AF.PHOTO), z = pick(p.one); return { tab:1, kind:"photo", id:p.id, m:z[0], c:z[1], x:z[2] }; }, () => true), ph = AF.PHOTO.find(p => p.id === q.id), s = ph.s, R = AF.derive(q), dn = q.m < 0, y = R.y, X = R.x2, d = X - q.x, Y = R.y2, w = `${Math.abs(d)} ${Math.abs(d) === 1 ? s.x.one : s.x.u || s.x.n}`, f = v => s.y.$ ? { ans:v } : { ans:v };
  if(late) return NUMQ(AFQ(q, { cat:"fm-photo", key:"ph" + q.id, start:"pt", stop:"pt", only:["pt"], only2:["pt", "other", "any", "tidy"], view:"One photo", q:`${ph.see(Math.abs(q.m), q.x, y)} ${q.id === "taxi" ? `What does ${X === 8 || X === 11 ? "an" : "a"} ${X} km trip cost?` : q.id === "climb" ? `What is it when you have climbed ${X} km?` : q.id === "phone" ? `What is it at ${X} hours into the day?` : q.id === "tank" ? `How many litres are left after ${X} days?` : `How tall is it after ${X} ${s.x.u}?`}`, why:() => `Go on from what you know: ${w} more, at ${uY(s, Math.abs(q.m))} each. ${NW(`${uY(s, y)} ${dn ? "−" : "+"} ${Math.abs(d)} × ${uY(s, Math.abs(q.m))} = ${uY(s, Y)}`)}. Nobody needs the start for that.` }), [F(Y, { neg:true, unit:s.y.$ ? "" : uYu(s), slips:slipL(Y, [[y + (dn ? 1 : -1) * Math.abs(q.m * d), dn ? "It is going down, not up." : "It is going up, not down."], [Math.abs(q.m) * d, "That is the change. What did it change from?"], [r6(y + q.m * X), `That counts all ${X}. The photo was already at ${q.x}, so how many more is it?`], [y + q.m, "That is one more. How many more is it?"]]) })], s.y.$ ? "$ @0@" : "@0@");
  return NUMQ(AFQ(q, { cat:"fm-photo", key:"ph0" + q.id, start:"pt", stop:"pt", only:["pt"], only2:["pt", "any", "start", "tidy"], view:"One photo", q:`${ph.see(Math.abs(q.m), q.x, y)} ${ph.ask0}`, why:() => `Go back ${plur(q.x, s.x.one, s.x.u || s.x.n)}: ${NW(`${uY(s, y)} ${dn ? "+" : "−"} ${q.x} × ${uY(s, Math.abs(q.m))} = ${uY(s, q.c)}`)}. ${dn ? "It has been going down, so there was more at the start." : "It has been going up, so there was less at the start."}` }), [F(q.c, { neg:true, unit:s.y.$ ? "" : uYu(s), slips:slipL(q.c, [[y + q.m * q.x, "That goes further on. Go back to the start instead."], [Math.abs(q.m) * q.x, "That is the change since the start. Now use what it is in the photo."], [y, "That is what it is in the photo."], [y - q.m, "That goes back one. How many is it back to the start?"]]) })], s.y.$ ? "$ @0@" : "@0@");
}

/* ---------- point–gradient form: put the numbers in ---------- */
function fmPg(level){
  const q = afQ(1, "pt", AF.makePt, level, q => level === "sweet" ? q.m.n > 0 && q.m.v !== 1 && q.m.v !== q.P[0] && q.m.v !== q.P[1] : q.P[0] < 0 && q.m.v !== -1), m = q.m.v, P = q.P, L = AF.thruL(q.m, P);
  return withS(NUMQ(AFQ(q, { cat:"fm-pg", key:"pg", calc:false, start:"pt", stop:"pt", only:["pt"], only2:["pt", "form", "tidy"], view:"A point and a gradient", stepT:TPA, q:`A line goes through ${PTH(P)} with a gradient of ${ratH(q.m)}. Put the numbers into the point–gradient form.`, why:() => `The point is ${EQ0(`(${XS(1)}, ${YS(1)}) = ${ptN(P)}`)}, so it is ${pgA(L, P, { raw:true })}${P[0] < 0 || P[1] < 0 ? `, which tidies to ${pgA(L, P)}` : ""}.` }), [F(P[1], cB4("The number taken from y")), F(m, cB4("The gradient")), F(P[0], cB4("The number taken from x"))], `${Y_} − @0@ = @1@(${X_} − @2@)`),
    { say:v => v[0] === P[0] && v[2] === P[1] ? `The ${Y_} of the point goes with ${Y_}, and the ${X_} goes with ${X_}.` : v[0] === -P[1] && P[1] < 0 || v[2] === -P[0] && P[0] < 0 ? `Put the coordinate in as it is, with its minus sign: ${NW(`${X_} − (${vs(P[0])})`)}.` : v[1] === P[0] || v[1] === P[1] ? "The number in front of the brackets is the gradient." : "" });
}

/* ---------- the equation, from a point and a gradient ---------- */
function fmEq(level){
  const q = afQ(1, "pt", AF.makePt, level, q => Math.abs(q.m.v) !== 1 && (level !== "medium" || q.m.d > 1)), P = q.P, L = AF.thruL(q.m, P);
  return ANYQ(AFQ(q, { cat:"fm-eq", key:"eq", after:LVN[level] > 1, start:"pt", stop:"pt", only:LVN[level] > 1 ? ["pt", "form", "tidy"] : ["pt"], only2:["pt", "form", "tidy"], view:"A point and a gradient", stepT:TPA, q:`What is the equation of the line through ${PTH(P)} with a gradient of ${ratH(q.m)}?`, why:() => `Start from the point: ${pgA(L, P)}. That is an equation of the line already. Tidied up, it is ${eqA(L)}.` }), L, { slips:cleanS(L, ptSlips(q.m, P)), thru:[P] });
}

/* ---------- read it ---------- */
function fmRead(level){
  const q = afQ(1, "read", AF.makePt, level === "sweet" ? "sweet" : "mild", q => Math.abs(q.m.v) !== 1 && Math.abs(q.P[0]) !== Math.abs(q.P[1])), P = q.P, L = AF.thruL(q.m, P), pts = [[PTH(P)], [PTH([-P[0], -P[1]]), `Compare it with ${FNAME.pg}: it takes away the coordinates, so the signs are the other way.`], [PTH([P[1], P[0]]), `The number with ${X_} is the ${X_}-coordinate.`]].concat(level === "sweet" ? [] : [[PTH([-P[0], P[1]]), `Put ${EQ0(`${X_} = ${vs(-P[0])}`)} into the brackets. Are they 0?`]]);
  return FORMQ(AFQ(q, { cat:"fm-read", key:"read", start:"see", stop:"see", after:level !== "sweet", only:["see"], only2:["see", "grad", "line"], view:"The line", stepT:{ see:["Read it", `Which value of ${X_} makes the brackets 0? What is ${Y_} then?`] }, q:`Read this line without changing it: ${pgA(L, P)}`, why:() => `When ${EQ0(`${X_} = ${vs(P[0])}`)}, the brackets are 0, and then ${EQ0(`${Y_} = ${vs(P[1])}`)}. The gradient is in front of the brackets: ${ratH(q.m)}.` }), [rowPick("It goes through", pts), rowNum("Its gradient is", q.m.v, { neg:true, frac:q.m.d > 1, slips:slipL(q.m.v, [[-q.m.v, "Look at its sign."], [P[0], "The gradient is in front of the brackets."], [P[1], "The gradient is in front of the brackets."], [-P[0], "The gradient is in front of the brackets."], [-P[1], "The gradient is in front of the brackets."]]) })]);
}

/* ---------- through two points ---------- */
const twoSlips = (A, B, L) => { const dx = B[0] - A[0], dy = B[1] - A[1], m = L.m; return cleanS(L, [[AF.thruL(AF.rat(dx, dy), A), `The gradient is upside down. It is ${NW(`rise ÷ run = ${FR(vs(dy), vs(dx))}`)}.`], [AF.LN(m, A[1]), `${vs(A[1])} is the height at ${EQ0(`${X_} = ${vs(A[0])}`)}, not at ${EQ0(`${X_} = 0`)}.`], [AF.LN(m, B[1]), `${vs(B[1])} is the height at ${EQ0(`${X_} = ${vs(B[0])}`)}, not at ${EQ0(`${X_} = 0`)}.`]].concat(ptSlips(m, A).slice(1, 4), ptSlips(m, B).slice(1, 4))); };
function fmTwo(level){
  const q = afQ(2, "two", AF.makeTwo, level, q => { const g = AF.rat(q.B[1] - q.A[1], q.B[0] - q.A[0]); return q.B[1] !== q.A[1] && (level !== "medium" || g.d > 1) && Math.abs(g.v) !== 1; }), { A, B } = q, L = AF.derive(q).L;
  return ANYQ(AFQ(q, { cat:"fm-two", key:"two", start:"grad", stop:"grad", only:["grad"], only2:["grad", "one", "both", "chk"], view:"Two points", stepT:{ grad:["The gradient first", "From A to B: how far across, and how far up or down?"] }, q:`What is the equation of the line through ${ABw(A, B)}?`, why:() => `The gradient first: ${workG(A, B)}. Then use either point: ${pgA(L, A)}. Tidied up, it is ${eqA(L)}. Check with B: ${NW(`${vs(B[1])} = ${AF.subH ? `${ratH(L.m)} × ${nP(B[0])} ${L.c.n < 0 ? "−" : "+"} ${ratH(AF.rat(Math.abs(L.c.n), L.c.d))}` : ""}`)} ✓` }), L, { slips:twoSlips(A, B, L), thru:[A, B] });
}

/* ---------- change the form ---------- */
function fmTidy(level){
  if(level === "sweet"){ const q = afQ(1, "pt", AF.makePt, "sweet", q => Math.abs(q.m.v) !== 1), L = AF.thruL(q.m, q.P), P = q.P, m = q.m; return ANYQ({ cat:"fm-tidy", key:"tidypg", q:`Write ${pgA(L, P)} in the form ${FNAME.gi}.`, why:() => `Expand, then get ${Y_} on its own: ${LMt(L, P)}.` }, L, { want:"gi", strict:true, slips:cleanS(L, [[AF.LN(m, P[1] - P[0]), `Multiply both parts of the brackets by ${ratH(m)}.`], [AF.LN(m, -m.v * P[0]), `${NW(`${Y_} − ${vs(P[1])}`)} is on the left. Add ${vs(P[1])} to both sides.`], [AF.LN(m, r6(-m.v * P[0] - P[1])), `Add ${vs(P[1])} to both sides, to take away the − ${vs(P[1])}.`], [AF.LN(m, r6(m.v * P[0] + P[1])), `${NW(`${ratH(m)} × (−${vs(P[0])})`)} is ${vs(r6(-m.v * P[0]))}.`]]), thru:[P] }); }
  if(level === "mild"){ const q = tryQ(() => AF.makeGen("b"), q => Math.abs(q.g.b) > 1 && Math.abs(q.g.a) % Math.abs(q.g.b) !== 0 ? Math.random() < .3 : Math.abs(q.g.b) > 1), g = q.g, L = AF.lineOf(g), k = AF.rat(-g.c, g.b), m = L.m; return ANYQ({ cat:"fm-tidy", key:"tidygen", q:`Write ${AF.genH(g)} in the form ${FNAME.gi}.`, why:() => `Get ${Y_} on its own, doing the same to both sides: ${AF.fromGenRows(g).join(" → ")}.` }, L, { want:"gi", strict:true, slips:cleanS(L, [[{ m:AF.rat(g.a, g.b), c:L.c }, `Moving the ${X_} term to the other side changes its sign.`], [{ m, c:AF.rat(g.c, g.b) }, "Moving the number to the other side changes its sign."], [AF.LN(-g.a * Math.sign(g.b), -g.c * Math.sign(g.b)), `That is ${NW(`${vs(Math.abs(g.b))}${Y_}`)}. Divide every term by ${vs(Math.abs(g.b))}.`], [{ m, c:AF.toR(-g.c * Math.sign(g.b)) }, `Divide every term by ${vs(Math.abs(g.b))}, the number as well.`], [{ m:AF.toR(-g.a * Math.sign(g.b)), c:k }, `Divide every term by ${vs(Math.abs(g.b))}, the ${X_} term as well.`]]), thru:[] }); }
  const pgf = level === "spicy" && Math.random() < .5, q = tryQ(() => pgf ? (z => ({ L:AF.thruL(z.m, z.P), P:z.P }))(AF.makePt("c")) : AF.makeTo(level === "medium" ? "c" : "d"), q => q.L.m.d > 1 && q.L.c.n !== 0), L = q.L, g = AF.genOf(L), D = -g.b * Math.sign(-g.b) || 1, from = pgf ? pgA(L, q.P) : eqA(L), D0 = Math.abs(g.b);
  return ANYQ({ cat:"fm-tidy", key:"tidyto" + pgf, q:`Write ${from} in the form ${FNAME.gen}, with whole numbers.`, why:() => `${pgf ? `Multiply both sides by ${vs(L.m.d)}, expand, then collect everything on one side` : `Multiply every term by ${vs(D0)}, then collect everything on one side`}: ${pgf ? `${EQ0(`${vs(L.m.d)}(${AF.sumH([[1, "y"], [-q.P[1], ""]])}) = ${L.m.n === 1 ? "" : L.m.n === -1 ? "−" : vs(L.m.n)}(${AF.sumH([[1, "x"], [-q.P[0], ""]])})`)} → ${AF.genH(g)}` : AF.toGenRows(L).join(" → ")}. Any multiple of it is the same line.` }, L, { want:"gen", strict:true, slips:cleanS(L, [[{ m:L.m, c:AF.rat(L.c.n, L.c.d * L.m.d) }, `Multiply every term by ${vs(L.m.d)}, the number as well.`], [{ m:AF.negR(L.m), c:L.c }, `Check the sign of the ${X_} term.`], [{ m:L.m, c:AF.negR(L.c) }, "Moving the number to the other side changes its sign."]]), thru:[] });
}

/* ---------- both intercepts ---------- */
function fmInt(level){
  if(level === "sweet"){ const z = pick(AF.MIX.filter(z => z.id !== "afl")), T = pick(z.T.filter(T => T % z.a === 0 && T % z.b === 0)) || z.T[0], xi = T / z.a, yi = T / z.b, q = { tab:3, kind:"spend", id:z.id, T, lvl:"a" }; return NUMQ(AFQ(q, { cat:"fm-int", key:"int" + z.id, calc:false, start:"all", stop:"eq", only:["all", "eq"], only2:["all", "eq", "ends"], scn:{ say:{ } }, after:true, view:z.t, q:`${z.say(T)} With ${X_} ${z.x.n} and ${Y_} ${z.y.n}, that is ${AF.genH({ a:z.a, b:z.b, c:-T }, { eq:true })}. Where does the line cross each axis?`, why:() => `On the ${X_}-axis there are no ${z.y.n}, so ${EQ0(`${Y_} = 0`)}: ${NW(`${vs(z.a)}${X_} = ${T}`)}, and ${EQ0(`${X_} = ${xi}`)}. On the ${Y_}-axis there are no ${z.x.n}: ${z.b === 1 ? "" : `${NW(`${vs(z.b)}${Y_} = ${T}`)}, and `}${EQ0(`${Y_} = ${yi}`)}. All ${z.x.n}, or all ${z.y.n}.` }), [F(xi, { w:"co", al:"x-intercept", slips:slipL(xi, [[yi, `On the ${X_}-axis, ${EQ0(`${Y_} = 0`)}. Cover up the ${Y_} term.`], [z.a, `That is the number with ${X_}. What does ${X_} have to be when ${EQ0(`${Y_} = 0`)}?`], [T, "That is the total."]]) }), F(yi, { w:"co", al:"y-intercept", slips:slipL(yi, [[xi, `On the ${Y_}-axis, ${EQ0(`${X_} = 0`)}. Cover up the ${X_} term.`], [z.b, `That is the number with ${Y_}. What does ${Y_} have to be when ${EQ0(`${X_} = 0`)}?`], [T, "That is the total."]]) })], `(@0@, 0) &nbsp;<span class="bw">and</span>&nbsp; (0, @1@)`); }
  const f = level === "mild" ? "gen" : level === "medium" ? pick(["pg", "gen"]) : pick(["pg", "gen", "gi"]), q = tryQ(() => { const z = f === "gen" ? { L:AF.lineOf(AF.makeGen(LVA[level]).g) } : (p => ({ L:AF.thruL(p.m, p.P), P:p.P }))(AF.makePt(level === "medium" ? "b" : "d")); z.xi = AF.xIntOf(z.L); z.yi = z.L.c; return z; }, z => Math.abs(z.L.m.v) !== 1 && Math.abs(z.xi.v) <= 9 && Math.abs(z.yi.v) <= 9 && z.xi.n && z.yi.n && z.xi.d <= 4 && z.yi.d <= 4 && (level !== "spicy" || z.xi.d > 1 || z.yi.d > 1) && (level !== "medium" || z.xi.d === 1)), L = q.L, g = AF.genOf(L), xi = q.xi.v, yi = q.yi.v, e = f === "gen" ? AF.genH(g) : f === "pg" ? pgA(L, q.P) : eqA(L), fr = q.xi.d > 1 || q.yi.d > 1;
  const mq = { tab:3, kind:"gen", g, lvl:LVA[level] };
  return NUMQ(AFQ(mq, { cat:"fm-int", key:"int" + f, calc:false, after:true, only:["xi", "yi", "line"], view:"Both intercepts", q:`Where does ${e} cross each axis?`, why:() => `Put ${EQ0(`${Y_} = 0`)} to find where it crosses the ${X_}-axis, and ${EQ0(`${X_} = 0`)} for the ${Y_}-axis. ${f === "gen" ? `Cover up a term: ${NW(`${AF.sumH([[g.a, "x"], [g.c, ""]])} = 0`)} gives ${EQ0(`${X_} = ${ratH(q.xi)}`)}, and ${NW(`${AF.sumH([[g.b, "y"], [g.c, ""]])} = 0`)} gives ${EQ0(`${Y_} = ${ratH(q.yi)}`)}.` : `That gives ${PNH("", [0, 0]).replace(ptN([0, 0]), `(${ratH(q.xi)}, 0)`)} and ${EQ0(`(0, ${ratH(q.yi)})`)}.`}` }), [F(xi, { w:"co", neg:true, frac:fr, al:"x-intercept", slips:slipL(xi, [[-xi, "Check the sign: put it back into the equation."], [yi, `On the ${X_}-axis, ${EQ0(`${Y_} = 0`)}.`], [g.c, `${EQ0(LV("c"))} in general form isn’t an intercept. Put ${EQ0(`${Y_} = 0`)} and solve.`], [g.a, `Put ${EQ0(`${Y_} = 0`)} and solve for ${X_}.`]]) }), F(yi, { w:"co", neg:true, frac:fr, al:"y-intercept", slips:slipL(yi, [[-yi, "Check the sign: put it back into the equation."], [xi, `On the ${Y_}-axis, ${EQ0(`${X_} = 0`)}.`], [g.c, f === "gen" ? `${EQ0(LV("c"))} in general form isn’t the ${Y_}-intercept. Put ${EQ0(`${X_} = 0`)} and solve.` : `Put ${EQ0(`${X_} = 0`)} and solve.`], [q.P ? q.P[1] : null, `That is the height at ${EQ0(`${X_} = ${vs(q.P ? q.P[0] : 0)}`)}.`]]) })], `(@0@, 0) &nbsp;<span class="bw">and</span>&nbsp; (0, @1@)`);
}

/* ---------- draw it, from any form ---------- */
function fmDraw(level){
  const f0 = { sweet:["gi", "pg"], mild:["gen", "pg"], medium:["gen", "pg", "gi"], spicy:["gen", "gen", "pg"] }[level], q = afQ(4, "draw", AF.makeDraw, level, q => f0.includes(q.f) && Math.abs(q.L.m.v) !== 1 && (level !== "medium" || q.L.m.d > 1) && AF.easyOf(q).every(inR)), L = q.L, e = AF.formH(q.f, L, q.P), E2 = AF.easyOf(q), g = AF.genOf(L), F0 = q.f;
  const test = p => F0 === "gen" ? `${AF.sumH([[g.a, "x"], [g.b, "y"], [g.c, ""]])} is ${vs(g.a * p[0] + g.b * p[1] + g.c)} there, not 0` : `at ${EQ0(`${X_} = ${vs(p[0])}`)}, the line has ${EQ0(`${Y_} = ${ratH(AF.addR(AF.mulR(L.m, AF.toR(p[0])), L.c))}`)}`;
  return drawLQ({ cat:"fm-draw", key:"draw" + F0, q:`Draw the line ${e}. Click two points on it.`, why:() => F0 === "gen" ? `Cover up a term to find a point on an axis, or try a few numbers: ${PTH(E2[0])} and ${PTH(E2[1])} are both on it.` : F0 === "pg" ? `${PTH(E2[0])} is in the equation. From there, ${vs(L.m.d)} across and ${vs(Math.abs(L.m.n))} ${upD(L.m.n)}, or the other way.` : `It starts at ${PTH([0, L.c.v])}. From there, ${vs(L.m.d)} across and ${vs(Math.abs(L.m.n))} ${upD(L.m.n)}.` }, L, { ans:E2, hint:p => `${PTH(p)} isn’t on it: ${test(p)}.${F0 === "pg" && q.P && eqPt(p, [-q.P[0], -q.P[1]]) ? " The signs in the brackets are the other way round." : ""}` });
}

/* ---------- which one is another line? ---------- */
function fmCoats(level){
  const q = tryQ(() => AF.makeCoats(LVA[level === "medium" ? "mild" : level]), q => Math.abs(q.L.m.v) !== 1 && Math.abs(q.P[0]) > 0), L = q.L, P = q.P, g = AF.genOf(L), P2 = AF.gridOf(L, 8, 8).filter(p => p[0] && p[1] && !eqPt(p, P) && Math.abs(p[0]) !== Math.abs(p[1])), gs = AF.scaleG(g, pick([2, 3])), good = shuffle([eqA(L), pgA(L, P), AF.genH(g), AF.genH(gs)].concat(P2.length ? [pgA(L, P2[0])] : [])).slice(0, 3), bad = shuffle([[AF.genH({ a:g.a, b:-g.b, c:g.c }), { a:g.a, b:-g.b, c:g.c }], [pgA(L, [-P[0], P[1]]), AF.genOf(AF.thruL(L.m, [-P[0], P[1]]))], [AF.genH({ a:gs.a, b:gs.b, c:g.c }), { a:gs.a, b:gs.b, c:g.c }]].filter(z => !AF.sameL(AF.lineOf(z[1]), L)))[0], B = AF.lineOf(bad[1]);
  return MC({ cat:"fm-coats", key:"coats", q:"Three of these equations are the same line, written in different forms. Which one is another line?", opts:[bad[0]].concat(good), whys:[null].concat(good.map(h => `That one tidies up to ${eqA(L)}, and so do two of the others.`)), two:true, why:() => `Tidy each one up. ${bad[0]} becomes ${eqA(B)}. The others are all ${eqA(L)}.` });
}

/* ---------- what does each form show? ---------- */
const SHOWF = [["gi", "The y-intercept, without any working"], ["gi", "The gradient is the number in front of x"], ["pg", "A point that isn’t on an axis"], ["pg", "The easiest to write, from any point and a gradient"], ["gen", "An upright line can be written like this"], ["gen", "Only whole numbers, even when the gradient is a fraction"], ["gen", "One side is 0"]];
function fmWhich(level){
  const R = ["gi", "pg", "gen"].map(k => pick(SHOWF.filter(z => z[0] === k && (level !== "sweet" || !/upright/.test(z[1]))))).concat(level === "sweet" ? [] : [pick(SHOWF)]), rows = [...new Set(R)].map(z => [z[1].replace("y-intercept", `${Y_}-intercept`).replace("front of x", `front of ${X_}`), z[0]]);
  return SORTQ({ cat:"fm-which", key:"which", q:"Which form is each one about?", nudge:"Look at what is in each form.", why:() => `${FNAME.gi} shows the gradient and where it starts. ${FNAME.pg} shows the gradient and any point. ${FNAME.gen} is for every line, upright ones too, in whole numbers.` }, rows, [["gi", FNAME.gi], ["pg", FNAME.pg], ["gen", FNAME.gen]]);
}

/* ---------- upright and level lines ---------- */
function fmUp(level){
  const up = Math.random() < .5, v = pick([-5, -4, -3, -2, 2, 3, 4, 5]), a = tryQ(() => rnd(-5, 5), a => a && a !== v), b = tryQ(() => rnd(-5, 5), b => b && b !== v && Math.abs(b - a) > 2), A = up ? [v, a] : [a, v], B = up ? [v, b] : [b, v], L = up ? AF.UP(v) : AF.LN(0, v), O = up ? AF.LN(0, v) : AF.UP(v);
  return ANYQ({ cat:"fm-up", key:"up" + up, q:`What is the equation of the line through ${ABw(A, B)}?`, why:() => `Every point on it has ${EQ0(`${up ? X_ : Y_} = ${vs(v)}`)}, so that is its equation. ${up ? `The run is 0, so it has no gradient and can’t be written as ${FNAME.gi}, but it does have a general form: ${AF.genH(AF.genOf(L))}.` : "The rise is 0, so its gradient is 0."}` }, L, { slips:[[O, `${EQ0(`${up ? Y_ : X_} = ${vs(v)}`)} is ${up ? "a level" : "an upright"} line. Which number is the same at both points?`]], thru:[A, B] });
}

/* ---------- what do they share? ---------- */
function fmFam(level){
  const P = tryQ(() => [rnd(-5, 5), rnd(-5, 5)], p => p[0] && p[1] && Math.abs(p[0]) !== Math.abs(p[1])), g = shuffle([[2, 1], [-1, 1], [1, 2], [-3, 1], [3, 1], [-2, 3]]).slice(0, 3).map(z => AF.rat(...z)), par = Math.random() < .35;
  if(par){ const m = g.find(z => Math.abs(z.v) !== 1) || g[0], Q = tryQ(() => [P, [rnd(-5, 5), rnd(1, 5)], [rnd(-5, 5), rnd(-5, -1)]], z => z.every(p => p[0] && p[1]) && new Set(z.map(p => r6(p[1] - m.v * p[0]))).size === 3); return MC({ cat:"fm-fam", key:"famp", q:`What do these three lines have in common?${SOL(...Q.map(p => AF.pgH(m, p)))}`, opts:["They are parallel", "They go through the same point", `They cross the ${Y_}-axis at the same place`, "They are the same line"], whys:[null, "Read the point in each one. Are they the same?", `Put ${EQ0(`${X_} = 0`)} into each one.`, "Tidy two of them up and compare."], two:true, why:() => `Each one has ${ratH(m)} in front of the brackets, so they are all just as steep. The points are different, and so are the lines.` }); }
  return MC({ cat:"fm-fam", key:"famq", q:`What do these three lines have in common?${SOL(...g.map(m => AF.pgH(m, P)))}`, opts:[`They all go through ${PTH(P)}`, "They are parallel", `They all go through ${PTH([-P[0], -P[1]])}`, "They are the same line"], whys:[null, "The numbers in front of the brackets are different.", "The form takes away the coordinates, so the signs are the other way round.", "Their gradients are different."], two:true, why:() => `Put ${EQ0(`${X_} = ${vs(P[0])}`)} into any of them: the brackets are 0, so ${EQ0(`${Y_} = ${vs(P[1])}`)}. The point is the same in all three, and only the gradient changes.` });
}

/* ---------- two photos ---------- */
function fmStory(level){
  const q = tryQ(() => { const p = pick(AF.PHOTO), z = pick(p.two); return { tab:2, kind:"photo2", id:p.id, m:z[0], c:z[1], x:z[2], X:z[3] }; }, () => true), ph = AF.PHOTO.find(p => p.id === q.id), s = ph.s, R = AF.derive(q), A = R.P, B = R.Q, L = R.L;
  if(level === "spicy") return NUMQ(AFQ(q, { cat:"fm-story", key:"st" + q.id, after:true, only:["pt", "grad", "one", "chk"], view:"Two photos", q:`${ph.see2(A[0], A[1], B[0], B[1])} ${ph.ask0}`, why:() => `The gradient first: ${workG(A, B)}. Then go back from the first one: ${NW(`${vs(A[1])} ${q.m < 0 ? "+" : "−"} ${A[0]} × ${Math.abs(q.m)} = ${vs(q.c)}`)}.` }), [F(q.c, { neg:true, unit:s.y.$ ? "" : uYu(s), slips:slipL(q.c, [[A[1], "That is what it was the first time you looked."], [A[1] + q.m * A[0], "That goes further on. Go back to the start."], [A[1] - q.m, "That goes back one. How many is it back to the start?"]]) })], s.y.$ ? "$ @0@" : "@0@");
  return ANYQ(AFQ(q, { cat:"fm-story", key:"st" + q.id, after:true, only:["pt", "grad", "one", "chk"], view:"Two photos", q:`${ph.see2(A[0], A[1], B[0], B[1])} Let ${X_} be the ${s.x.n === "time" ? s.x.u : s.x.n === "distance" ? "distance in kilometres" : `${s.x.n} in kilometres`} and ${Y_} the ${s.y.$ ? "cost in dollars" : s.y.n}. What is the equation?`, why:() => `Each one is a point: ${PTH(A)} and ${PTH(B)}. The gradient is ${workG(A, B)}. Then ${pgA(L, A)}, which is ${eqA(L)}.` }), L, { slips:twoSlips(A, B, L), thru:[A, B] });
}

/* ---------- find what is missing ---------- */
function fmUnk(level){
  const K = LV("k");
  if(Math.random() < .5){ const q = tryQ(() => { const P = [rnd(-5, 5), rnd(-5, 5)], a = rnd(1, 6), b = rnd(-5, 5), c = -(a * P[0] + b * P[1]); return { P, a, b, c }; }, z => z.P[0] && Math.abs(z.P[1]) > 1 && z.b && Math.abs(z.b) > 1 && z.c && Math.abs(z.c) <= 24 && Math.abs(z.P[0]) !== Math.abs(z.P[1])), { P, a, b, c } = q; return NUMQ({ cat:"fm-unk", key:"unkb", calc:false, q:`The line ${EQ0(`${a === 1 ? "" : a}${X_} + ${K}${Y_} ${c < 0 ? "−" : "+"} ${Math.abs(c)} = 0`)} goes through ${PTH(P)}. What is ${K}?`, why:() => `The point makes the equation true, so put it in: ${NW(`${a} × ${nP(P[0])} + ${nP(P[1])}${K} ${c < 0 ? "−" : "+"} ${Math.abs(c)} = 0`)}. Then ${NW(`${vs(P[1])}${K} = ${vs(-c - a * P[0])}`)}, so ${EQ0(`${K} = ${vs(b)}`)}.` }, [F(b, { neg:true, slips:slipL(b, [[-b, "Check the signs as you move terms across."], [r6((-c - a * P[1]) / P[0]), `Put ${vs(P[0])} in for ${X_} and ${vs(P[1])} in for ${Y_}.`], [r6(-c - a * P[0]), `That is ${vs(P[1])} lots of ${K}.`]]) })], `${K} = @0@`); }
  const q = tryQ(() => AF.makeGen("b"), z => AF.gridOf(AF.lineOf(z.g), 7, 7).some(p => p[0] && p[1])), g = q.g, P = pick(AF.gridOf(AF.lineOf(g), 7, 7).filter(p => p[0] && p[1])), inX2 = Math.random() < .5, k = P[inX2 ? 0 : 1], o = P[inX2 ? 1 : 0], rest = inX2 ? g.b * o + g.c : g.a * o + g.c, co = inX2 ? g.a : g.b;
  return NUMQ({ cat:"fm-unk", key:"unkp", calc:false, q:`${EQ0(inX2 ? `(${K}, ${vs(o)})` : `(${vs(o)}, ${K})`)} is on the line ${AF.genH(g)}. What is ${K}?`, why:() => `Put ${EQ0(`${inX2 ? Y_ : X_} = ${vs(o)}`)} into the equation: ${NW(`${co === 1 ? "" : co === -1 ? "−" : vs(co)}${K} ${rest < 0 ? "−" : "+"} ${vs(Math.abs(rest))} = 0`)}, so ${EQ0(`${K} = ${vs(k)}`)}.` }, [F(k, { neg:true, slips:slipL(k, [[-k, "Check the sign: put it back into the equation."], [-rest, co === 1 ? "Check the signs." : `That is ${vs(co)} lots of ${K}.`], [r6(-(inX2 ? g.a * o + g.c : g.b * o + g.c) / (inX2 ? g.b : g.a)), `${vs(o)} is the ${inX2 ? Y_ : X_}-coordinate, so it goes in for ${inX2 ? Y_ : X_}.`]]) })], `${K} = @0@`);
}

/* ---------- spot the mistake ---------- */
function fmMis(level){
  const who = pick(PEOPLE), K = pick({ sweet:["exp", "start"], mild:["sign", "exp", "move"], medium:["clear", "gen0", "genm", "sign"], spicy:["clear", "move", "genm", "same"] }[level]);
  const mk = (q, lines, right, wr, why) => MC({ cat:"fm-mis", key:"mis" + K, q:`${q}<span class="claim work">${lines.map(l => `<span class="cl">${l}</span>`).join("")}</span>What went wrong?`, opts:[right].concat(wr.map(z => z[0])), whys:[null].concat(wr.map(z => z[1])), why });
  if(K === "exp"){ const q = afQ(1, "pt", AF.makePt, "sweet", q => Math.abs(q.m.v) !== 1 && q.P[0] > 0 && q.P[1] > 0), P = q.P, m = q.m, L = AF.thruL(m, P); return mk(`${who} tidies up a line.`, [pgA(L, P), EQ0(`${AF.sumH([[1, "y"], [-P[1], ""]])} = ${AF.sumH([[m, "x"], [-P[0], ""]])}`), eqA(AF.LN(m, P[1] - P[0]))], `Only the ${X_} was multiplied by ${ratH(m)}`, [[`${vs(P[1])} was taken away, not added`, `${NW(`${vs(P[1])} − ${vs(P[0])}`)} is right for the line above it.`], ["The gradient has changed", `It is still ${ratH(m)}.`], ["Nothing", `Put ${EQ0(`${X_} = ${vs(P[0])}`)} into the first line and the last. Do they agree?`]], () => `Everything in the brackets is multiplied: ${LMt(L, P)}.`); }
  if(K === "start"){ const q = afQ(1, "pt", AF.makePt, "sweet", q => q.m.n > 0 && q.m.v !== 1), P = q.P, L = AF.thruL(q.m, P); return mk(`A line goes through ${PTH(P)} with a gradient of ${ratH(q.m)}. ${who} writes:`, [eqA(AF.LN(q.m, P[1]))], `${vs(P[1])} is the height at ${EQ0(`${X_} = ${vs(P[0])}`)}, not where the line crosses the ${Y_}-axis`, [["The gradient should be negative", "The line goes up from left to right."], [`${vs(P[0])} should be the last number`, `${vs(P[0])} is how far across the point is.`], ["Nothing", `Put ${EQ0(`${X_} = ${vs(P[0])}`)} in. Do you get ${vs(P[1])}?`]], () => `Start from the point you know: ${pgA(L, P)}, which is ${eqA(L)}.`); }
  if(K === "sign"){ const q = afQ(1, "pt", AF.makePt, "mild", q => q.P[0] < 0 && q.P[1] > 0 && Math.abs(q.m.v) !== 1), P = q.P, L = AF.thruL(q.m, P); return mk(`A line goes through ${PTH(P)} with a gradient of ${ratH(q.m)}. ${who} writes:`, [pgA(L, [-P[0], P[1]])], `${NW(`${X_} − (${vs(P[0])})`)} is ${NW(`${X_} + ${vs(-P[0])}`)}`, [[`${vs(P[1])} should be added, not taken away`, `The change in ${Y_} is ${NW(`${Y_} − ${vs(P[1])}`)}.`], ["The two coordinates are the wrong way round", `${vs(P[1])} is with ${Y_}, as it should be.`], ["Nothing", `Which value of ${X_} makes the brackets 0?`]], () => `Taking away a negative number is adding, so it is ${pgA(L, P)}. The brackets have to be 0 at ${EQ0(`${X_} = ${vs(P[0])}`)}.`); }
  if(K === "move"){ const q = tryQ(() => AF.makeGen("b"), q => q.g.b > 1 && q.g.c < 0), g = q.g, L = AF.lineOf(g), W = { m:AF.negR(L.m), c:L.c }; return mk(`${who} makes ${Y_} the subject.`, [AF.genH(g), EQ0(`${vs(g.b)}${Y_} = ${AF.sumH([[g.a, "x"], [-g.c, ""]])}`), eqA(W)], `The ${X_} term moved across and kept its sign`, [["The number moved across and changed its sign", "It should: the same is added to both sides."], [`Only one term was divided by ${vs(g.b)}`, "Both of them were."], ["Nothing", `Put in ${EQ0(`${X_} = 1`)}. Do the first line and the last agree?`]], () => `Take ${NW(`${g.a === 1 ? "" : vs(g.a)}${X_}`)} from both sides: ${AF.fromGenRows(g).join(" → ")}.`); }
  if(K === "clear"){ const q = tryQ(() => AF.makeTo("c"), q => q.L.m.d > 1 && q.L.c.d === 1 && Math.abs(q.L.c.v) > 1), L = q.L, d = L.m.d; return mk(`${who} clears the fraction.`, [eqA(L), EQ0(`${vs(d)}${Y_} = ${AF.sumH([[L.m.n, "x"], [L.c.v, ""]])}`)], `${vs(L.c.v)} wasn’t multiplied by ${vs(d)}`, [[`${Y_} shouldn’t be multiplied`, "Whatever you do to one side, do to the other."], [`${ratH(L.m)} was multiplied wrongly`, `${NW(`${vs(d)} × ${ratH(L.m)} = ${vs(L.m.n)}`)}.`], ["Nothing", `Put ${EQ0(`${X_} = 0`)} into both. Do they agree?`]], () => `Multiply every term: ${AF.toGenRows(L).join(" → ")}.`); }
  if(K === "gen0"){ const q = tryQ(() => AF.makeGen("b"), q => q.g.b !== 1 && q.g.b !== -1), g = q.g, L = AF.lineOf(g); return mk(`${who} looks at a line.`, [AF.genH(g), `“It crosses the ${Y_}-axis at ${vs(g.c)}.”`], `The number on its own is only the ${Y_}-intercept when ${Y_} is the subject`, [[`That is where it crosses the ${X_}-axis`, `Put ${EQ0(`${Y_} = 0`)}: it crosses at ${EQ0(`${X_} = ${ratH(AF.xIntOf(L))}`)}.`], [`It should be ${vs(-g.c)}`, `Put ${EQ0(`${X_} = 0`)} and solve for ${Y_}. There is a number with ${Y_} as well.`], ["Nothing", `Put ${EQ0(`${X_} = 0`)} into the equation.`]], () => `Put ${EQ0(`${X_} = 0`)}: ${NW(`${AF.sumH([[g.b, "y"], [g.c, ""]])} = 0`)}, so ${EQ0(`${Y_} = ${ratH(L.c)}`)}. The letter ${LV("c")} is used in both forms, but it isn’t the same number.`); }
  if(K === "genm"){ const q = tryQ(() => AF.makeGen("b"), q => Math.abs(q.g.b) > 1 && q.g.a > 1), g = q.g, L = AF.lineOf(g); return mk(`${who} looks at a line.`, [AF.genH(g), `“The number with ${X_} is ${vs(g.a)}, so the gradient is ${vs(g.a)}.”`], `That is only true when ${Y_} is on its own`, [[`The gradient is ${vs(g.b)}, the number with ${Y_}`, `Make ${Y_} the subject first.`], [`The gradient is ${vs(-g.a)}`, `${Y_} still has a number with it.`], ["Nothing", `Make ${Y_} the subject. What is the number with ${X_} then?`]], () => `Make ${Y_} the subject: ${AF.fromGenRows(g).join(" → ")}. The gradient is ${ratH(L.m)}.`); }
  const q = afQ(2, "two", AF.makeTwo, "mild", q => q.A[1] !== q.B[1] && Math.abs(q.B[1] - q.A[1]) !== Math.abs(q.B[0] - q.A[0])), L = AF.derive(q).L, { A, B } = q, w2 = pick(PEOPLE.filter(z => z !== who));
  return MC({ cat:"fm-mis", key:"missame", q:`A line goes through ${ABw(A, B)}. ${who} writes ${pgA(L, A)}. ${w2} writes ${pgA(L, B)}. Who is right?`, opts:["Both of them", `Only ${who}`, `Only ${w2}`, "Neither of them"], whys:[null, `Is ${PTH(A)} on ${w2}’s line? Put it in.`, `Is ${PTH(B)} on ${who}’s line? Put it in.`, "The gradient is right in both, and each one has a point that is on the line."], row:true, why:() => `Either point can be used. Both tidy up to ${eqA(L)}, so they are the same line.` });
}
/* =====================================================================
   SHAPES AND PROOFS (C11 to C13) — is it really? Two lines, a shape,
   three points, two places: the eye makes a guess, and the numbers
   settle it. Every answer has a reason, and the reason has to be enough.
   ===================================================================== */
const LVQI = { sweet:"a", mild:"b", medium:"c", spicy:"d" }, irQ = (tab, kind, make, level, ok) => tryQ(() => Object.assign(make(LVQI[level]), { tab, kind, lvl:LVQI[level] }), ok || (() => true), 900);
const NMZ = z => z.D ? ["A", "B", "C", "D"] : ["A", "B", "C"], cornH = z => NMZ(z).map(n => PNH(n, z[n])).join(", ").replace(/, ([^,]*,[^,]*)$/, " and $1"), polyP = z => NMZ(z).map(n => z[n]);
const picZ = (z, o) => { o = o || {}; const P = polyP(z); return picF(winF(P.concat(o.more || []), { q1:o.q1, pad:1 }), [{ poly:P, c:FCOL.f, fill:.12 }].concat(o.lay || [], [{ dots:P, names:NMZ(z), c:FCOL.f }]), "A shape on a grid"); };
const gH = g => g.up ? "undefined" : ratH(g), gOf_ = (z, s) => IR.gOf(z, s), n2Of = (z, s) => IR.lOf(z, s), SG = s => `${M_}<sub class="ab">${s}</sub>`;

/* ---------- parallel, perpendicular or neither, and why ---------- */
function spSay(level){
  const q = Object.assign(tryQ(() => AF.makeSay(LVA_[level]), q => q.t !== "lu" && (level !== "sweet" || q.A.f !== "gen" && q.B.f !== "gen") && (level === "sweet" ? q.A.L.m.d === 1 || q.t === "perp" : true) && Math.abs(q.A.L.m.v) !== 1, 900), { tab:5, kind:"say", lvl:LVA_[level] }), A = q.A.L, B = q.B.L, ok = AF.relOf(A, B), e = z => AF.formH(z.f, z.L, z.P), p = AF.mulR(A.m, B.m), pr = `${ratH(A.m)} × ${nPr(B.m)} = ${ratH(p)}`;
  const why = () => ok === "par" ? `Both gradients are ${ratH(A.m)}, so the lines are parallel. They cross the ${Y_}-axis at different places, so they aren’t the same line.` : ok === "same" ? `Both tidy up to ${AF.eqH(A)}. They are one line, written in two ways.` : ok === "perp" ? `${NW(pr)}, and a product of −1 means a quarter turn from one to the other.` : `The gradients aren’t equal, so the lines aren’t parallel. ${NW(pr)}, not −1, so they aren’t perpendicular.`;
  const rel = [["par", "Parallel", "Parallel lines have equal gradients."], ["perp", "Perpendicular", "Multiply the two gradients. Is it −1?"], ["no", "Neither", ok === "same" ? "Compare the gradients, and then where they start." : "Compare the two gradients, then multiply them."]].concat(level === "sweet" ? [] : [["same", "The same line", "Where does each one cross the y-axis?"]]).map(z => z[0] === "par" && ok === "same" ? [z[0], z[1], "They are just as steep, but where does each one cross the y-axis?"] : z);
  const bec = { par:"the gradients are equal", perp:"the gradients multiply to −1", no:"they aren’t equal, and don’t multiply to −1", same:"both tidy up to the same equation" }, others = Object.keys(bec).filter(k => k !== ok && (k !== "same" || level !== "sweet")).map(k => [bec[k], k === "par" && ok === "same" ? "That is true, but it only shows that they are parallel, or the same line." : "Is that true of these two?"]);
  return FORMQ(AFQ(q, { cat:"sp-say", key:"say" + ok, start:"m1", stop:"m2", only:["m1", "m2"], only2:["m1", "m2", "test", "see"], view:"Two lines", stepT:{ m1:["Line 1", "What is its gradient? Get y on its own if you can’t see it yet."], m2:["Line 2", "What is its gradient?"] }, q:`Line 1: ${e(q.A)}<br>Line 2: ${e(q.B)}`, why }), [rowNum("Gradient of line 1", A.m.v, { neg:true, frac:A.m.d > 1, slips:gSl(A, q.A) }), rowNum("Gradient of line 2", B.m.v, { neg:true, frac:B.m.d > 1, slips:gSl(B, q.B) }), rowKeep("The lines are", ok, rel), rowPick("because", [[bec[ok]]].concat(others.slice(0, 2)))]);
}
const LVA_ = { sweet:"a", mild:"b", medium:"c", spicy:"d" }, nPr = r => r.n < 0 ? `(${ratH(r)})` : ratH(r);
const gSl = (L, z) => { const g = AF.genOf(L); return slipL(L.m.v, [[-L.m.v, z.f === "gen" ? `The ${X_} term changes sign when it moves across.` : "Look at its sign."], z.f === "gen" ? [g.a, `${Y_} isn’t on its own yet.`] : [L.c.v, `The gradient is the number with ${X_}.`], [1 / L.m.v, "That is upside down."]]); };

/* ---------- the line through a point ---------- */
function spPar(level){
  const q = Object.assign(tryQ(() => AF.makeFind(LVA_[level]), q => Math.abs(q.A.L.m.v) !== 1 && (level !== "sweet" || q.A.L.m.n > 0), 900), { tab:5, kind:"find", lvl:LVA_[level] }), A = q.A.L, P = q.P, w = q.rel === "par" ? A.m : AF.perpR(A.m), L = AF.thruL(w, P), rw = q.rel === "par" ? "parallel" : "perpendicular", oth = q.rel === "par" ? AF.perpR(A.m) : A.m, inv = AF.rat(A.m.d * Math.sign(A.m.n), Math.abs(A.m.n));
  const sl = cleanL(L, [[AF.thruL(oth, P), `That line goes through P, but it is ${q.rel === "par" ? "perpendicular" : "parallel"}.`], q.rel === "perp" ? [AF.thruL(AF.negR(A.m), P), "The sign has changed. Turn the gradient upside down as well."] : null, q.rel === "perp" ? [AF.thruL(inv, P), "The gradient is upside down. The sign has to change as well."] : null, [{ m:w, c:A.c }, `It is ${rw}, but it doesn’t go through P.`], [AF.LN(w, P[1]), `It is ${rw}. But ${vs(P[1])} is the height at ${EQ0(`${X_} = ${vs(P[0])}`)}, not at ${EQ0(`${X_} = 0`)}.`]]);
  return ANYQ(AFQ(q, { cat:"sp-par", key:"par" + q.rel, start:"m1", stop:"m1", only:["m1"], only2:["m1", "m2", "pg", "tidy", "see"], view:"Two lines", stepT:{ m1:["The line you are given", "What is its gradient?"] }, q:`What is the equation of the line through ${PNH("P", P)} that is ${rw} to ${AF.formH(q.A.f, A, q.A.P)}?`, why:() => `The gradient of the given line is ${ratH(A.m)}, so this one’s is ${q.rel === "par" ? "the same" : `${ratH(w)}, because ${NW(`${ratH(A.m)} × ${nPr(w)} = −1`)}`}. From P: ${AF.pgH(w, P)}, which is ${AF.eqH(L)}.` }), L, { slips:sl, thru:[P] });
}
const cleanL = (L, S0) => { const seen = [L]; return S0.filter(z => { if(!z || !z[0] || seen.some(k => AF.sameL(k, z[0]))) return false; seen.push(z[0]); return true; }); };
/* k in a general form */
function spK(level){
  const q = Object.assign(tryQ(() => AF.makeK(LVA_[level]), q => Math.abs(q.A.L.m.v) !== 1 && !(q.rel === "par" && Math.abs(AF.genOf(q.A.L).a) === Math.abs(q.k)), 600), { tab:5, kind:"k", lvl:LVA_[level] }), A = q.A.L, w = q.rel === "par" ? A.m : AF.perpR(A.m), K = LV("k"), rw = q.rel === "par" ? "parallel" : "perpendicular", b = q.b, k = q.k;
  return NUMQ(AFQ(q, { cat:"sp-k", key:"k" + q.rel, after:true, only:["m1", "m2", "mk", "solve", "see"], calc:false, view:"Two lines", q:`${EQ0(`${K}${X_} ${b < 0 ? "−" : "+"} ${Math.abs(b) === 1 ? "" : Math.abs(b)}${Y_} ${q.c < 0 ? "−" : "+"} ${Math.abs(q.c)} = 0`)} is ${rw} to ${AF.formH(q.A.f, A, q.A.P)}. What is ${K}?`, why:() => `The gradient has to be ${ratH(w)}. Making ${Y_} the subject, the gradient is ${EQ0(b < 0 ? FR(K, vs(-b)) : `−${FR(K, vs(b))}`)}, so ${EQ0(`${K} = ${vs(k)}`)}.` }), [F(k, { neg:true, slips:slipL(k, [[-k, `Check the sign: the ${X_} term changes sign when it moves across.`], [r6(-b * (q.rel === "par" ? AF.perpR(A.m).v : A.m.v)), `That makes them ${q.rel === "par" ? "perpendicular" : "parallel"}.`], [w.v, `That is the gradient. ${Y_} has a number with it, so ${K} isn’t the same as the gradient.`]]) })], `${K} = @0@`);
}

/* ---------- what is it, from the evidence? ---------- */
const NMQ = ["parallelogram", "rectangle", "rhombus", "square", "kite", "trapezium"];
const evTab = (z, rows) => { const S1 = IR.SIDES(z), hd = ["", ...S1.map(s => `<b>${s}</b>`)]; return `<table class="tq evT"><tr>${hd.map(h => `<th>${h}</th>`).join("")}</tr>${rows.map(r => `<tr><th class="wd">${r === "g" ? "Gradient" : "Length"}</th>${S1.map(s => `<td>${r === "g" ? gH(gOf_(z, s)) : rootH(n2Of(z, s))}</td>`).join("")}</tr>`).join("")}</table>`; };
function spIs(level){
  const goal = pick({ sweet:["parallelogram", "rectangle"], mild:["rectangle", "rhombus", "parallelogram"], medium:["rhombus", "square", "kite"], spicy:["square", "rectangle", "rhombus", "kite", "trapezium"] }[level]), yes = level === "spicy" ? true : Math.random() < .5, z = IR.makeQuad(goal, yes, LVQI[level]), T = IR.trueNames(z), sp = IR.special(T), ask = pick({ sweet:["g"], mild:["g", "l"], medium:["gl"], spicy:["gl"] }[level]).split(""), E = ask.flatMap(t => IR.SIDES(z).map(s => t + s)), I = IR.infer(z, E);
  if(!yes || level !== "spicy"){
    const say = I.yes[goal] ? "y" : I.no[goal] ? "n" : "u", W = IR.WHY, w = say === "y" ? W[I.yes[goal]] : say === "n" ? W[I.no[goal]] : "those checks aren’t enough to be sure", bad = (say === "y" ? ["it looks like one", W.one === w ? W.par2 : "two of its sides are equal", "the numbers are close"] : say === "n" ? ["it doesn’t look like one", "the numbers aren’t whole", W.nde === w ? W.npar : "all its sides are different"] : ["it looks like one", "it doesn’t look like one", "its sides are equal"]).filter(x => x !== w), nx = bad.filter(x => x !== "two of its sides are equal" || true).slice(0, 2);
    if(say === "u" && level === "sweet") return null;
    return FORMQ({ cat:"sp-is", key:"is" + goal, pic:picZ(z, { q1:level === "sweet" }), q:`Is ABCD really ${aN(goal)}?${evTab(z, ask)}`, why:() => `${say === "y" ? `ABCD is ${aN(goal)}, because ${w}.` : say === "n" ? `ABCD isn’t ${aN(goal)}, because ${w}.` : `The ${ask[0] === "l" ? "lengths" : "gradients"} alone can’t settle it.`}${evWhy(z, goal, say, ask, I)}` }, [rowKeep("Is it?", say, [["y", "Yes", say === "n" ? "Compare the numbers in the table exactly." : `What else could have those ${ask[0] === "l" ? "lengths" : "gradients"}?`], ["n", "No", say === "y" ? "Compare the numbers in the table." : "Nothing in the table rules it out."], ["u", "Can’t tell yet", "There is enough in the table to settle it."]]), rowPick("because", [[w]].concat(nx.map(x => [x, /look/.test(x) ? "Looks aren’t a reason: compare the numbers." : /close|whole/.test(x) ? "Close isn’t the same as equal." : "Is that enough to prove it, or to rule it out?"])))]);
  }
  const w = IR.WHY[I.yes[sp]], list = NMQ.filter(n => n !== sp && (n !== "trapezium" || Math.random() < .5)), opts = [sp].concat(shuffle(list).slice(0, 3)), reasons = { parallelogram:"par2", rectangle:"pra", rhombus:"e4", square:"both", kite:"k2", trapezium:"p1" };
  if(!w) return null; return FORMQ({ cat:"sp-is", key:"what" + sp, pic:picZ(z), q:`What is ABCD? Give its most special name.${evTab(z, ["g", "l"])}`, why:() => `${cap(w)}, so ABCD is ${aN(sp)}.${sp === "square" ? " (It is a rectangle and a rhombus too, but square says the most.)" : ""}${evWhy(z, sp, "y", ["g", "l"], I)}` }, [rowPick("ABCD is", opts.map(n => [aN(n), T.includes(n) ? `That is true, but there is a name that says more.` : `Check the numbers: ${IR.WHY[IR.infer(z, IR.MEAS(z)).no[n]] || "it isn’t one"}.`])), rowPick("because", [[w]].concat(shuffle(Object.keys(reasons).filter(k => k !== sp && IR.WHY[reasons[k]] !== w)).slice(0, 2).map(k => [IR.WHY[reasons[k]], T.includes(k) ? "That is true, but it proves less." : "Is that true of this shape?"])))]);
}
function evWhy(z, goal, say, ask, I){
  const g = s => gOf_(z, s), F1 = I.F, bit = f => f.k === "par" ? `${NW(`${f.a} ${f.t ? "∥" : "∦"} ${f.b}`)}, since ${f.t ? "both gradients are" : "the gradients are"} ${gH(g(f.a))}${f.t ? "" : ` and ${gH(g(f.b))}`}` : f.k === "ra" ? (f.by === "g" ? `at ${f.v}, ${NW(`${gH(g(f.a))} × ${g(f.b).up ? "undefined" : nPr(g(f.b))}`)} is ${f.t ? "" : "not "}−1` : "") : "";
  if(ask.includes("g")){ if(say === "n"){ const bad = /kite|rhombus/.test(goal) ? null : F1.find(f => (f.k === "par" || /rect|square/.test(goal) && f.k === "ra" && f.by === "g" && !g(f.a).up && !g(f.b).up) && !f.t); return bad ? ` Look: ${bit(bad)}.` : ""; } }
  if(ask.includes("l") && say === "n" && /kite|rhombus/.test(goal)){ const S1 = IR.SIDES(z), n = S1.map(s => n2Of(z, s)), i = n.findIndex(x => x !== n[0]); if(i > 0) return ` Look: ${S1[0]} is ${rootH(n[0])}, and ${S1[i]} is ${rootH(n[i])}.`; }
  return "";
}

/* ---------- a proof, with a choice in each line ---------- */
const GRD = s => SG(s), eqG = (z, a, b) => EQ0(`${SG(a)} = ${SG(b)} = ${gH(gOf_(z, a))}`), eqL = (z, L) => EQ0(L.map(s => `${s}<sup>2</sup>`).join(" = ") + ` = ${n2Of(z, L[0])}`), midW = (z, s) => IR.mOf(z, s);
const R3 = (lab, right, w1, w2) => rowPick(lab, [[right], w1, w2]);
function spProve(level){
  const K = pick({ sweet:["para", "right"], mild:["para", "rect", "iso"], medium:["rect", "rhomb", "mid"], spicy:["square", "rectd", "rhombd"] }[level]), Lv = LVQI[level], up0 = z => IR.SIDES(z).some(s => gOf_(z, s).up || gOf_(z, s).n === 0) || z.D && ["AC", "BD"].some(s => gOf_(z, s).up || gOf_(z, s).n === 0), noUp = f => tryQ(f, z => !up0(z), 200) || f();
  const par = "Equal gradients mean parallel, not equal.", len = "Equal lengths mean equal, not parallel.", mk = (z, q, rows, why) => FORMQ({ cat:"sp-prove", key:"pr" + K, pic:picZ(z, { q1:level === "sweet", lay:/mid|rectd|rhombd|square/.test(K) ? [{ poly:[z.A, z.C], open:true, c:"#94a3b8", dash:"6 5" }, { poly:[z.B, z.D], open:true, c:"#94a3b8", dash:"6 5" }] : [] }), q, why }, rows);
  if(K === "right"){ const z = tryQ(() => IR.makeTri("right", true, Lv), z => !up0(z), 200), a = gOf_(z, "AB"), b = gOf_(z, "BC"); return mk(z, "Finish the proof that ABC is right-angled.", [R3(`${EQ0(`${SG("AB")} = ${gH(a)}`)} and ${EQ0(`${SG("BC")} = ${gH(b)}`)}, so`, "they multiply to −1", ["they are equal", "Are they?"], ["they add to 0", `${NW(`${gH(a)} + ${nPr(b)}`)} isn’t 0.`]), R3("so", "AB ⊥ BC", ["AB ∥ BC", "Parallel lines have equal gradients."], ["AB = BC", "Gradients don’t say how long a side is."]), R3("so ABC is right-angled", "at B", ["at A", "Which corner do AB and BC share?"], ["at C", "Which corner do AB and BC share?"])], () => `${NW(`${gH(a)} × ${nPr(b)} = −1`)}, so AB ⊥ BC. They meet at B, so the right angle is there.`); }
  if(K === "iso"){ const z = IR.makeTri("isosceles", true, Lv), S1 = IR.SIDES(z), n = S1.map(s => n2Of(z, s)), i = [[0, 1], [1, 2], [0, 2]].find(([a, b]) => n[a] === n[b]), e = i.map(j => S1[j]), o = S1.find(s => !e.includes(s)); return mk(z, "Finish the proof that ABC is isosceles.", [R3(`${NW(`${e[0]}<sup>2</sup> = ${sqs(z[e[0][0]], z[e[0][1]])} = ${n2Of(z, e[0])}`)}. Which formula is that?`, "Distance", ["Gradient", "The gradient is a division, not a sum of squares."], ["Midpoint", "The midpoint adds and halves."]), R3(`${NW(`${e[1]}<sup>2</sup> = ${n2Of(z, e[1])}`)} as well, so`, `${e[0]} = ${e[1]}`, [`${e[0]} ∥ ${e[1]}`, len], [`${e[0]} ⊥ ${e[1]}`, "Lengths alone don’t show that. Is there a right angle?"]), R3("so ABC is isosceles, because", "two of its sides are equal", ["two of its sides are parallel", "Sides of a triangle always meet."], ["all three sides are equal", `${NW(`${o}<sup>2</sup> = ${n2Of(z, o)}`)}, so ${o} is different.`])], () => `${e[0]} and ${e[1]} are both ${rootH(n2Of(z, e[0]))}. Two equal sides is what isosceles means.`); }
  const z = noUp(() => IR.makeQuad({ para:"parallelogram", mid:"parallelogram", rect:"rectangle", rectd:"rectangle", rhomb:"rhombus", rhombd:"rhombus", square:"square" }[K], true, Lv)), a = "AB", b = "DC", c = "BC", d = "AD", mm = midW(z, "AC");
  const L1 = R3(`${eqG(z, a, b)}, so`, "AB ∥ DC", ["AB = DC", par], ["AB ⊥ DC", "Perpendicular lines have gradients that multiply to −1."]), L2 = R3(`${eqG(z, c, d)}, so`, "BC ∥ AD", ["BC = AD", par], ["BC ⊥ AD", "Perpendicular lines have gradients that multiply to −1."]), Lr = R3(`${EQ0(`${SG("AB")} × ${SG("BC")} = −1`)}, so`, "∠B = 90°", ["AB = BC", "Gradients don’t say how long a side is."], ["AB ∥ BC", "Parallel lines have equal gradients."]), LM_ = R3(`AC and BD both have the midpoint ${PTH(mm)}, so they`, "bisect each other", ["are equal", "Sharing a midpoint doesn’t say how long they are."], ["are perpendicular", "Sharing a midpoint doesn’t say at what angle they cross."]);
  if(K === "para") return mk(z, "Finish the proof that ABCD is a parallelogram.", [L1, L2, R3("so ABCD is a parallelogram, because", "both pairs of opposite sides are parallel", ["both pairs of opposite sides are equal", "That is true of a parallelogram, but it isn’t what these gradients show."], ["it has a right angle", "Nothing here shows a right angle."])], () => "Equal gradients mean parallel. Two pairs of parallel sides is what a parallelogram is.");
  if(K === "mid") return mk(z, "Finish the proof that ABCD is a parallelogram.", [R3(`${NW(`Midpoint of AC = ${PTH(mm)}`)}. Which formula is that?`, "add and halve", ["subtract and halve", "That gives how far to go, not where halfway is."], ["rise ÷ run", "That is the gradient."]), LM_, R3("so ABCD is a parallelogram. Which test is that?", "diagonals bisect", ["sides are equal", "No sides were measured."], ["sides are parallel", "No gradients were worked out."])], () => `Both diagonals have the midpoint ${PTH(mm)}, so they bisect each other: that is a test for a parallelogram, and only two calculations.`);
  if(K === "rect") return mk(z, "Finish the proof that ABCD is a rectangle.", [L1, L2, Lr, R3("so ABCD is a rectangle, because", "it is a parallelogram with a right angle", ["it has a right angle", "One right angle isn’t enough on its own: other shapes have one."], ["its opposite sides are parallel", "That only makes it a parallelogram."])], () => "Two pairs of parallel sides make a parallelogram. One right angle then makes all four of them right angles.");
  if(K === "rhomb") return mk(z, "Finish the proof that ABCD is a rhombus.", [R3(`${NW(`AB<sup>2</sup> = ${sqs(z.A, z.B)} = ${n2Of(z, "AB")}`)}. Which formula is that?`, "Distance", ["Gradient", "The gradient is a division, not a sum of squares."], ["Midpoint", "The midpoint adds and halves."]), R3(`${eqL(z, ["AB", "BC", "DC", "AD"])}, so`, "the sides are equal", ["the sides are parallel", len], ["the angles are equal", "Lengths don’t say anything about the angles here."]), R3("so ABCD is", "a rhombus", ["a square", "It could lean over: nothing here shows a right angle."], ["a rectangle", "Nothing here shows a right angle."])], () => `All four sides are ${rootH(n2Of(z, "AB"))}. Four equal sides is what a rhombus is.`);
  if(K === "rectd") return mk(z, "Finish the proof that ABCD is a rectangle.", [LM_, R3("so ABCD is", "a parallelogram", ["a rectangle", "Not yet: every parallelogram has diagonals like that."], ["a rhombus", "Not yet: every parallelogram has diagonals like that."]), R3(`${eqL(z, ["AC", "BD"])}, so`, "AC = BD", ["AB = BC", "AC and BD are the diagonals."], ["AC ⊥ BD", "Equal lengths don’t show that."]), R3("so ABCD is a rectangle, because", "it is a parallelogram with equal diagonals", ["its diagonals are equal", "A kite or a trapezium can have equal diagonals too."], ["its diagonals share a midpoint", "That only makes it a parallelogram."])], () => "The shared midpoint makes it a parallelogram, and equal diagonals make that a rectangle.");
  if(K === "rhombd") return mk(z, "Finish the proof that ABCD is a rhombus.", [LM_, R3("so ABCD is", "a parallelogram", ["a rhombus", "Not yet: every parallelogram has diagonals like that."], ["a rectangle", "Not yet: every parallelogram has diagonals like that."]), R3(`${EQ0(`${SG("AC")} × ${SG("BD")} = −1`)}, so`, "AC ⊥ BD", ["AC = BD", "Gradients don’t say how long they are."], ["AC ∥ BD", "Parallel lines have equal gradients."]), R3("so ABCD is a rhombus, because", "it is a parallelogram with perpendicular diagonals", ["its diagonals are perpendicular", "A kite’s diagonals are perpendicular too."], ["its diagonals share a midpoint", "That only makes it a parallelogram."])], () => "The shared midpoint makes it a parallelogram, and perpendicular diagonals make that a rhombus.");
  return mk(z, "Finish the proof that ABCD is a square.", [R3(`${eqL(z, ["AB", "BC", "DC", "AD"])}, so ABCD is`, "a rhombus", ["a square", "Not yet: a rhombus can lean over."], ["a rectangle", "Lengths don’t show a right angle here."]), Lr, R3("so ABCD is a square, because", "it is a rhombus with a right angle", ["all its sides are equal", "That only makes it a rhombus."], ["it has a right angle", "Many shapes have one."])], () => "Four equal sides make a rhombus. One right angle then makes it a square: it takes both.");
}

/* ---------- the fewest checks ---------- */
function spFew(level){
  const goal = pick({ sweet:["parallelogram"], mild:["parallelogram", "rectangle"], medium:["rectangle", "rhombus"], spicy:["square", "rhombus", "rectangle"] }[level]), z = tryQ(() => IR.makeQuad(goal, true, LVQI[level]), z => ["AB", "BC", "AC", "BD"].every(s => !gOf_(z, s).up && gOf_(z, s).n), 100), f = IR.fewest(z, I => I.yes[goal]), e = pick(f.sets), EV1 = m => `the ${m[0] === "g" ? "gradient" : m[0] === "l" ? "length" : "midpoint"} of ${m.slice(1)}`, I = IR.infer(z, e);
  return EVQ({ cat:"sp-few", key:"few" + goal, pic:picZ(z, { lay:[{ poly:[z.A, z.C], open:true, c:"#94a3b8", dash:"6 5" }, { poly:[z.B, z.D], open:true, c:"#94a3b8", dash:"6 5" }] }), q:`ABCD looks like ${aN(goal)}, and it is one. You have to prove it with as few calculations as you can. What would you work out?`, why:() => `One way is ${listAnd(e.map(EV1))}: ${IR.WHY[I.yes[goal]]}.${f.sets.length > 1 ? ` There are other ways with ${wordN(f.n)}.` : ""}` }, z, goal, { min:f.n, best:e });
}

/* ---------- is the plan enough? ---------- */
const PLW = { l4:"All four sides are equal", g4:"Opposite sides have equal gradients" };
function spPlan(level){
  const goal = pick({ sweet:["rectangle"], mild:["rectangle", "rhombus"], medium:["rhombus", "square"], spicy:["square", "rectangle"] }[level]), Z = {
    rectangle:[["Opposite sides are parallel", 0, "every parallelogram has that"], ["Opposite sides are parallel, and one angle is 90°", 1], ["The diagonals are equal", 0, "some kites and trapeziums have equal diagonals"], ["The diagonals are equal and share a midpoint", 1], ["Three of the angles are 90°", 1], ["Opposite sides are equal", 0, "every parallelogram has that"]],
    rhombus:[["All four sides are equal", 1], ["The diagonals are perpendicular", 0, "a kite has that too"], ["The diagonals are perpendicular and share a midpoint", 1], ["Two sides that meet are equal", 0, "a kite has that too"], ["It is a parallelogram, and two sides that meet are equal", 1], ["The diagonals share a midpoint", 0, "every parallelogram has that"]],
    square:[["All four sides are equal", 0, "every rhombus has that"], ["All four sides are equal, and one angle is 90°", 1], ["All four angles are 90°", 0, "every rectangle has that"], ["The diagonals are equal, perpendicular and share a midpoint", 1], ["The diagonals are equal and perpendicular", 0, "a kite can have that"], ["It is a rectangle, and two sides that meet are equal", 1]] }[goal];
  const y = shuffle(Z.filter(r => r[1])).slice(0, 2), n = shuffle(Z.filter(r => !r[1])).slice(0, 2);
  return SORTQ({ cat:"sp-plan", key:"plan" + goal, q:`You know this about ABCD, and nothing else. Is it enough to prove that ABCD is ${aN(goal)}?`, nudge:"Try to draw a shape that fits the words and isn’t one.", why:() => `Enough: ${y.map(r => lc(r[0])).join("; ")}. Not enough: ${n.map(r => `${lc(r[0])} (${r[2]})`).join("; ")}.` }, y.concat(n).map(r => [r[0], r[1] ? "y" : "n"]), [["y", "Enough"], ["n", "Not enough"]]);
}

/* ---------- a missing corner ---------- */
const winZ = (P, q1) => { const w = winF(P, { q1, pad:1, min:[11, 10] }); return w; };
function sp4(level){
  const all = level === "spicy", z = IR.make3(LVQI[level === "sweet" ? "sweet" : "mild"]), D = IR.thirds(z), P = [z.A, z.B, z.C], st = subP(z.C, z.B), stW = `${plur0(st[0], "right", "left")}${st[0] && st[1] ? " and " : ""}${plur0(st[1], "up", "down")}`, win = winZ(P.concat(D), level === "sweet" && D.every(p => p[0] >= 0 && p[1] >= 0)), lay = [{ poly:P, open:true, c:FCOL.f }, { dots:P, names:["A", "B", "C"], c:FCOL.f }], has = (L, p) => L.some(q => eqPt(p, q));
  if(!all) return PLOTQ({ cat:"sp-4", key:"four", q:`ABCD is a parallelogram: ${PNH("A", z.A)}, ${PNH("B", z.B)}, ${PNH("C", z.C)}. Click where D is.`, why:() => `The step from B to C is ${stW}. The same step from A gives ${PNH("D", D[0])}. Check: AC and BD both have the midpoint ${PTH(midQ(z.A, z.C))}.` }, PLQ(win, { snap:[1, 1] }), 1, p => eqPt(p[0], D[0]) ? true : eqPt(p[0], D[1]) || eqPt(p[0], D[2]) ? "That makes a parallelogram, but its corners aren’t in the order A, B, C, D." : "", [D[0]], { lay, ansDraw:(g, line) => line([z.C, D[0], z.A], PLN.green, "7 6") });
  return PLOTQ({ cat:"sp-4", key:"four3", q:`${PNH("A", z.A)}, ${PNH("B", z.B)} and ${PNH("C", z.C)} are three corners of a parallelogram, in any order. Click all three places where the fourth corner could be.`, why:() => `Any two of the corners can be opposite each other. The fourth corner is ${PTH(D[0])} opposite B, ${PTH(D[1])} opposite C, or ${PTH(D[2])} opposite A.` }, PLQ(win, { snap:[1, 1] }), 3, p => { const k = p.filter(q => has(D, q)).length; return k === 3 ? true : k ? `${cap(wordN(k))} of those ${k === 1 ? "works" : "work"}.` : ""; }, D, { lay:[{ poly:P, c:FCOL.f, fill:.12 }, { dots:P, names:["A", "B", "C"], c:FCOL.f }] });
}
const subP = (p, q) => [r6(p[0] - q[0]), r6(p[1] - q[1])], plur0 = (v, a, b) => v ? `${Math.abs(v)} ${v > 0 ? a : b}` : "";
/* the rest of a square */
function spSq(level){
  const di = level === "spicy", z = tryQ(() => IR.makeSq("c"), z => !di || IR.squaresOf(z)[2].P.every(p => p.every(isInt)), 300), S1 = IR.squaresOf(z), u = subP(z.B, z.A), good = di ? [S1[2].P] : [S1[0].P, S1[1].P], all = S1.flatMap(s => s.P).concat([z.A, z.B]), win = winZ(all), fit = p => good.find(G => G.every(q => p.some(r => eqPt(q, r))));
  return PLOTQ({ cat:"sp-sq", key:"sq" + di, q:di ? `AB is a <b>diagonal</b> of a square: ${ABw(z.A, z.B)}. Click the other two corners.` : `AB is one <b>side</b> of a square: ${ABw(z.A, z.B)}. Click the other two corners.`, why:() => di ? `The other diagonal is just as long, at right angles, with the same midpoint: ${PTH(midQ(z.A, z.B))}. That gives ${PTH(good[0][0])} and ${PTH(good[0][1])}.` : `From A to B is ${plur0(u[0], "right", "left")} and ${plur0(u[1], "up", "down")}. A quarter turn swaps the two numbers and changes one sign: ${plur0(-u[1], "right", "left")} and ${plur0(u[0], "up", "down")}, from each end. That gives ${PTH(good[0][0])} and ${PTH(good[0][1])}, or ${PTH(good[1][0])} and ${PTH(good[1][1])} on the other side.` }, PLQ(win, { snap:[1, 1] }), 2, p => { if(fit(p)) return true; const any = S1.find(s => s.P.every(q => p.some(r => eqPt(q, r)))); if(any) return di ? "That is a square, but AB is one of its sides." : "That is a square, but AB is its diagonal."; const h = p.filter(q => good.flat().some(r => eqPt(q, r))).length; return h === 2 ? "Those two are on different sides of AB." : h === 1 ? "One of those is right." : ""; }, good[0], { lay:[{ poly:[z.A, z.B], open:true, c:FCOL.f }, { dots:[z.A, z.B], names:["A", "B"], c:FCOL.f }] });
}

/* ---------- three points in line ---------- */
function spLine(level){
  const yes = Math.random() < .5, z = IR.makeLine(LVQI[level], yes), q = Object.assign({ tab:4, kind:"line", lvl:LVQI[level] }, z), a = IR.gradP(z.A, z.B), b = IR.gradP(z.B, z.C), S0 = (g, P, Q) => slipL(g.v, [[-g.v, "Check the sign: does it go up or down from left to right?"], [1 / g.v, "That is run ÷ rise."]]);
  return FORMQ(IRQ(q, { cat:"sp-line", key:"line" + yes, start:"card", stop:"card", only:["card"], only2:["go", "grad", "say", "chk"], view:"Three points", stepT:{ card:["Look first", "Do they look as if they are in line? Then settle it with numbers."] }, q:`Are ${PNH("A", z.A)}, ${PNH("B", z.B)} and ${PNH("C", z.C)} in line?`, why:() => yes ? `Both gradients are ${ratH(a)}, and they share the point B, so it is one line all the way.` : `${ratH(a)} isn’t ${ratH(b)}, so the line bends at B, even if it looks straight.` }), [rowNum("Gradient of AB", a.v, { neg:true, frac:a.d > 1, slips:S0(a) }), rowNum("Gradient of BC", b.v, { neg:true, frac:b.d > 1, slips:S0(b) }), rowKeep("They are", yes ? "y" : "n", [["y", "in line", "The two gradients aren’t equal. Nearly isn’t enough."], ["n", "not in line", "The two gradients are equal."]]), rowPick("because", yes ? [["the gradients are equal and B is in both"], ["the gradients are nearly equal", "They are exactly equal."], ["AB and BC are the same length", "Lengths don’t show that points are in line."]] : [["the gradients are different"], ["AB and BC are different lengths", "Lengths don’t show whether points are in line."], ["they aren’t the same distance apart", "Points in line can be any distance apart."]])]);
}
function spKl(level){
  const z = IR.makeKl(LVQI[level]), q = Object.assign({ tab:4, kind:"kl", lvl:LVQI[level] }, z), g = IR.gradP(z.A, z.B), i = z.up ? 1 : 0, k = z.C[i], K = LV("k"), Ck = z.up ? `(${vs(z.C[0])}, ${K})` : `(${K}, ${vs(z.C[1])})`, d = z.C[1 - i] - z.B[1 - i], e = k - z.B[i];
  return NUMQ(IRQ(q, { cat:"sp-line", key:"kl", start:"card", stop:"card", only:["card"], only2:["go", "grad", "eq", "chk"], view:"Three points", q:`${PNH("A", z.A)}, ${PNH("B", z.B)} and ${EQ0(`C${Ck}`)} are in line. What is ${K}?`, why:() => `The gradient of AB is ${ratH(g)}, and BC has to match. From B to C the ${z.up ? "run" : "rise"} is ${vs(d)}, so the ${z.up ? "rise" : "run"} is ${vs(e)}. Then ${NW(`${K} = ${plusH(z.B[i], e)} = ${vs(k)}`)}.` }), [F(k, { neg:true, slips:slipL(k, [[e, `That is how far it is from B. Start at ${vs(z.B[i])}.`], [z.B[i] - e, "That goes the wrong way from B."], [z.A[i] + e, "The step was from B, not from A."]]) })], `${K} = @0@`);
}

/* ---------- a right angle, by finding k ---------- */
function spKra(level){
  const z = IR.makeKra(), q = Object.assign({ tab:1, kind:"k", lvl:"d" }, z), g = IR.gradP(z.A, z.B), w = IR.perpR(g), K = LV("k"), k = z.C[0], dy = z.C[1] - z.B[1], dx = k - z.B[0];
  return NUMQ(IRQ(q, { cat:"sp-kra", key:"kra", after:true, only:["grad", "wh", "eq", "chk"], view:"Three points", q:`${PNH("A", z.A)}, ${PNH("B", z.B)} and ${EQ0(`C(${K}, ${vs(z.C[1])})`)}. The angle at B is a right angle. What is ${K}?`, why:() => `The gradient of AB is ${ratH(g)}, so the gradient of BC has to be ${ratH(w)}. From B to C the rise is ${vs(dy)}, so the run is ${NW(`${vs(dy)} ÷ ${nPr(w)} = ${vs(dx)}`)}, and ${NW(`${K} = ${plusH(z.B[0], dx)} = ${vs(k)}`)}.` }), [F(k, { neg:true, slips:slipL(k, [[dx, `That is the run from B. Start at ${vs(z.B[0])}.`], [z.B[0] - dx, "Check the sign of the perpendicular gradient."], [r6(z.B[0] + dy / g.v), "That puts C in line with A and B. The gradient of BC has to be the perpendicular one."]]) })], `${K} = @0@`);
}

/* ---------- what sort of triangle? ---------- */
function spTri(level){
  const kind = pick(level === "sweet" ? ["isosceles", "right"] : ["isosceles", "right", "none"]), z = kind === "none" ? tryQ(() => IR.makeTri(pick(["right", "isosceles"]), false, LVQI[level]), z => !IR.trueNames(z).length, 100) : IR.makeTri(kind, true, LVQI[level]), T = IR.trueNames(z), S1 = IR.SIDES(z), n = S1.map(s => n2Of(z, s)), ok = T.includes("isosceles") ? "i" : T.includes("right") ? "r" : "n", big = n.indexOf(Math.max(...n)), o = [0, 1, 2].filter(i => i !== big);
  const eqp = [[0, 1], [1, 2], [0, 2]].find(([a, b]) => n[a] === n[b]);
  return FORMQ({ cat:"sp-tri", key:"tri" + ok, pic:picZ(z, { q1:level === "sweet" }), q:`${cornH(z)}. Find the square of each side. What sort of triangle is it?`, why:() => ok === "i" ? `${NW(`${S1[eqp[0]]}<sup>2</sup>`)} and ${NW(`${S1[eqp[1]]}<sup>2</sup>`)} are both ${n[eqp[0]]}, so two sides are equal.` : ok === "r" ? `${NW(`${n[o[0]]} + ${n[o[1]]} = ${n[big]}`)}: the squares of the two shorter sides add up to the square of the longest, so there is a right angle.` : `The three squares are different, and ${NW(`${n[o[0]]} + ${n[o[1]]} = ${n[o[0]] + n[o[1]]}`)}, not ${n[big]}. So it isn’t isosceles and it isn’t right-angled, however it looks.` },
    S1.map((s, i) => rowNum(NW(`${s}<sup>2</sup> =`), n[i], { al:`${s} squared`, slips:slipL(n[i], [[Math.sqrt(n[i]), "That is the length. This box is its square."], [Math.abs(z[s[0]][0] - z[s[1]][0]) + Math.abs(z[s[0]][1] - z[s[1]][1]), "Square each side of the triangle before you add."]]) })).concat([rowKeep("ABC is", ok, [["i", "isosceles", "Are two of the squares equal?"], ["r", "right-angled", "Do the two smaller squares add up to the biggest one?"], ["n", "neither", "Compare the three squares, then try adding the two smaller ones."]])]));
}

/* ---------- equally far from two places ---------- */
function spNear(level){
  const z = IR.makeNear(LVQI[level]), pl = pick(IR.PLACES), q = Object.assign({ tab:5, kind:"near", id:pl.id, lvl:LVQI[level] }, z), a = d2Q(z.A, z.H), b = d2Q(z.B, z.H), N = cap(pl.one), H = cap(pl.me);
  return FORMQ(IRQ(q, { cat:"sp-near", key:"near", start:"card", stop:"card", only:["card"], only2:["wh", "which", "bdy"], view:pl.t, stepT:{ card:["Look first", "Which one looks closer? Then settle it with numbers."] }, q:`${N} A is at ${PTH(z.A)} and ${pl.one} B is at ${PTH(z.B)}. The ${pl.me} is at ${PTH(z.H)}. ${pl.ask}`, why:() => `To A: ${NW(`${sqs(z.H, z.A)} = ${a}`)}. To B: ${NW(`${sqs(z.H, z.B)} = ${b}`)}. The smaller square belongs to the shorter distance, so ${a < b ? "A" : "B"} is closer: ${rootH(Math.min(a, b))} against ${rootH(Math.max(a, b))}.` }), [rowNum("Distance to A, squared", a, { slips:slipL(a, [[Math.sqrt(a), "That is the distance. This box is its square."]]) }), rowNum("Distance to B, squared", b, { slips:slipL(b, [[Math.sqrt(b), "That is the distance. This box is its square."]]) }), rowKeep("Closer:", a < b ? "a" : "b", [["a", `${N} A`, "The smaller square belongs to the shorter distance."], ["b", `${N} B`, "The smaller square belongs to the shorter distance."]])]);
}
function spBis(level){
  const z = tryQ(() => IR.makeAB(LVQI[level]), z => z.A[0] !== z.B[0] && z.A[1] !== z.B[1], 100), q = Object.assign({ tab:5, kind:"bis", lvl:LVQI[level] }, z), Mi = midQ(z.A, z.B), g = IR.gradP(z.A, z.B), w = IR.perpR(g), L = IR.bisOf(z.A, z.B);
  const base = { cat:"sp-bis", start:"mid", stop:"mid", only:["mid"], only2:["mid", "grad", "eq", "chk"], view:"Equally far", stepT:{ mid:["Halfway", "One place that is just as far from A as from B is easy to find."] } };
  if(level === "mild" || level === "sweet") return FORMQ(IRQ(q, Object.assign(base, { key:"bisf", q:`${ABw(z.A, z.B)}. The perpendicular bisector of AB is every place that is just as far from A as from B.`, why:() => `It goes through the midpoint, ${PTH(Mi)}. AB has a gradient of ${ratH(g)}, so the bisector’s is ${ratH(w)}: ${NW(`${ratH(g)} × ${nPr(w)} = −1`)}.` })), [rowPick("It goes through", [[PTH(Mi)], [PTH(z.A), "A is no distance from A, but a long way from B."], [[(z.B[0] - z.A[0]) / 2, (z.B[1] - z.A[1]) / 2], [z.A[0] + z.B[0], z.A[1] + z.B[1]], [Mi[1], Mi[0]]].filter(p => !eqPt(p, Mi) && !eqPt(p, z.A)).map(p => [PTH(p), "The midpoint is the mean of the two ends: add, then halve."])[0] || [PTH(z.B), "B is no distance from B, but a long way from A."]]), rowNum("Gradient of AB", g.v, { neg:true, frac:g.d > 1 }), rowNum("Gradient of the bisector", w.v, { neg:true, frac:w.d > 1, slips:slipL(w.v, [[g.v, "That is the gradient of AB. The bisector is at right angles to it."], [-g.v, "The sign has changed. Turn it upside down as well."], [1 / g.v, "It is upside down. The sign has to change as well."]]) })]);
  return ANYQ(IRQ(q, Object.assign(base, { key:"bis", q:`${ABw(z.A, z.B)}. Every place on a line is just as far from A as from B. What is the equation of that line?`, why:() => `It is the perpendicular bisector of AB: through the midpoint ${PTH(Mi)}, with a gradient of ${ratH(w)}, because AB’s is ${ratH(g)}. That is ${LI.pgH(w, Mi)}, or ${LI.eqH(L)}.` })), L, { slips:cleanL2(L, [[LI.thruL(g, Mi), "That goes through the midpoint, but along AB. It has to be perpendicular."], [LI.thruL(LI.negR(g), Mi), "The sign of the gradient has changed. Turn it upside down as well."], [LI.thruL(w, z.A), "The gradient is right, but A isn’t just as far from B as from itself. Use the midpoint."], [LI.thruL(w, z.B), "The gradient is right, but it has to go through the midpoint."], [LI.thruL(w, [(z.B[0] - z.A[0]) / 2, (z.B[1] - z.A[1]) / 2]), "The gradient is right. The midpoint is the mean of the two ends: add, then halve."]]), thru:[Mi] });
}
const cleanL2 = (L, S0) => { const seen = [L]; return S0.filter(z => { if(!z || !z[0] || seen.some(k => LI.sameL(k, z[0]))) return false; seen.push(z[0]); return true; }); };

/* ---------- spot the mistake ---------- */
function spMis(level){
  const who = pick(PEOPLE), K = pick({ sweet:["look", "close"], mild:["close", "neg", "len"], medium:["diag", "neg", "len"], spicy:["diag", "kite", "line2"] }[level]), Lv = LVQI[level];
  const mk = (z, q, says, opts, why, lay) => MC({ cat:"sp-mis", key:"mis" + K, pic:z ? picZ(z, { q1:level === "sweet", lay }) : "", q:`${q}${CLAIM(who, `“${says}”`)}What is wrong with that?`, opts:opts.map(o => o[0]), whys:opts.map((o, i) => i ? o[1] : null), why });
  if(K === "look"){ const z = IR.makeQuad("rectangle", false, "a"), a = gOf_(z, "AB"), b = gOf_(z, "BC"), I = IR.infer(z, IR.MEAS(z)); return mk(z, `${cornH(z)}.`, "The corners look square, so ABCD is a rectangle.", [["Looking isn’t proving. The gradients say it isn’t one"], ["Nothing. It is a rectangle", `Multiply the gradients of AB and BC: ${NW(`${gH(a)} × ${b.up ? "undefined" : nPr(b)}`)}.`], ["A rectangle has to have level sides", "A rectangle can be at any angle."], ["The sides should be measured with a ruler", "A ruler can’t tell 90° from 89°. The coordinates can."]], () => `${cap(IR.WHY[I.no.rectangle])}. Only the numbers can tell a rectangle from a near miss.`); }
  if(K === "close"){ const z = IR.makeLine("b", false), a = IR.gradP(z.A, z.B), b = IR.gradP(z.B, z.C); return MC({ cat:"sp-mis", key:"misclose", q:`${PNH("A", z.A)}, ${PNH("B", z.B)}, ${PNH("C", z.C)}. The gradient of AB is ${ratH(a)} and the gradient of BC is ${ratH(b)}.${CLAIM(who, "“Those are nearly the same, so A, B and C are in line.”")}What is wrong with that?`, opts:["The gradients have to be exactly equal", "Gradients can’t show whether points are in line", "The points have to be the same distance apart", "Nothing. They are in line"], whys:[null, "They can: equal gradients with a point in common.", "Points in line can be any distance apart.", `At ${EQ0(`${X_} = ${vs(z.C[0])}`)}, is the line through A and B at ${vs(z.C[1])}?`], why:() => `${ratH(a)} isn’t ${ratH(b)}, so the line bends at B. A picture is too small to show it. The numbers aren’t.` }); }
  if(K === "neg"){ const m = pick([2, 3, 4]), s = pick([1, -1]); return MC({ cat:"sp-mis", key:"misneg", q:`Two lines have gradients of ${vs(m * s)} and ${vs(-m * s)}.${CLAIM(who, "“One is positive and the other is negative, so they are perpendicular.”")}What is wrong with that?`, opts:["The gradients have to multiply to −1", "They are parallel, because the numbers match", "Perpendicular lines have the same gradient", "Nothing. They are perpendicular"], whys:[null, "Parallel lines have equal gradients, signs and all.", "Those are parallel lines.", `${NW(`${vs(m * s)} × ${nP(-m * s)} = ${vs(-m * m)}`)}.`], why:() => `${NW(`${vs(m * s)} × ${nP(-m * s)} = ${vs(-m * m)}`)}, not −1. The line perpendicular to ${vs(m * s)} has a gradient of ${ratH(rat(-1, m * s))}.` }); }
  if(K === "len"){ const z = tryQ(() => IR.makeQuad("kite", true, "c"), z => 1, 50); return mk(z, `In ABCD, AB and AD are equal, and so are CB and CD.`, "Two pairs of equal sides, so ABCD is a parallelogram.", [["The equal sides have to be opposite each other"], ["The sides have to be parallel, so lengths are no use", "Two pairs of equal opposite sides is a test for a parallelogram."], ["All four sides have to be equal", "Then it would be a rhombus."], ["Nothing. It is a parallelogram", "Are its opposite sides parallel?"]], () => "Equal sides that meet make a kite. In a parallelogram, it is the opposite sides that are equal."); }
  if(K === "diag"){ const goal = pick(["rectangle", "rhombus"]), fact = goal === "rectangle" ? "equal" : "perpendicular", other = goal === "rectangle" ? "an isosceles trapezium" : "a kite", P = goal === "rectangle" ? { A:[-4, -2], B:[4, -2], C:[2, 3], D:[-2, 3] } : { A:[0, -4], B:[3, 1], C:[0, 3], D:[-3, 1] }; return mk(P, `The diagonals of ABCD are ${fact}.`, `So ABCD is ${aN(goal)}.`, [["It has to be a parallelogram as well"], ["The diagonals tell you nothing", "They do, together with something else."], [`The diagonals of ${aN(goal)} aren’t ${fact}`, "They are. But is that true of other shapes as well?"], [`Nothing. It is ${aN(goal)}`, "Look at the picture. Do its opposite sides look parallel?"]], () => `${cap(other)} has ${fact} diagonals too, like this one. Show first that the diagonals share a midpoint. Then it is a parallelogram, and ${fact} diagonals make it ${aN(goal)}.`, [{ poly:[P.A, P.C], open:true, c:"#94a3b8", dash:"6 5" }, { poly:[P.B, P.D], open:true, c:"#94a3b8", dash:"6 5" }]); }
  if(K === "kite"){ return MC({ cat:"sp-mis", key:"miskite", q:`All four sides of ABCD are ${rootH(pick([13, 17, 26, 29]))} units long.${CLAIM(who, "“Four equal sides, so it is a square.”")}What is wrong with that?`, opts:["It could be a rhombus that leans over", "It could be a rectangle", "Four equal sides isn’t possible with roots", "Nothing. It is a square"], whys:[null, "A rectangle with four equal sides is a square.", "Any length can be used four times.", "Push a square over. What stays the same?"], two:true, why:() => "Four equal sides make a rhombus. For a square, show a right angle as well: two gradients that multiply to −1, or equal diagonals." }); }
  const m = rat(pick([1, 2, 3]), pick([2, 3, 4])); return MC({ cat:"sp-mis", key:"misl2", q:`The gradient of PQ is ${ratH(m)}, and so is the gradient of RS.${CLAIM(who, "“Equal gradients, so P, Q, R and S are all in line.”")}What is wrong with that?`, opts:["They could be on two parallel lines", "Equal gradients mean perpendicular", "The gradients have to multiply to 1", "Nothing. They are in line"], whys:[null, "Perpendicular gradients multiply to −1.", "That isn’t a test for anything here.", "Do PQ and RS have a point in common?"], two:true, why:() => "Equal gradients only mean parallel. To be in line, the two intervals need a point in common: the gradients of PQ and QR, say." });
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
  const FRB = (a, b, key) => key ? `<b class="gK">${FR(a, b)}</b>` : `<span class="fr big"><span class="fn">${BX("n1")}</span><span class="fd">${BX("n1")}</span></span>`;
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
  function fromEqn(it, o){ o = o || {}; return { it, full:!!o.full, side:!!o.side, cc:o.cc || "", ask:o.ask || paperText(it.q), fig:o.fig != null ? o.fig : (() => it.mq && !it.after ? SCN(it) : it.pic ? mmW(it.pic, .2 * DK()) : ""), figKey:o.figKey || null, ans:o.ans || (L => wls(o.n == null ? 0 : o.n) + PLINE("Equation:")), key:o.key || AF.eqH(it.steps[0].L), why:o.why != null ? o.why : it.steps[0].why() }; }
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
        cardEl.querySelectorAll(".ptAns, .mrow, .keyAns, .mcP, .stp, .rBank, .solL, .tblP, .valT, .fQ, .fGrid").forEach(el => {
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
     THE PAPER, LINEAR PATH (tools/linear-path-quiz/ws/pcom.js): what
     Equations of Lines, Shapes on the Plane and Moves and Symmetry share on
     paper: grids in mm to draw on, tables to fill in, a formula with a box
     for each number, and words to circle. The card, the scaffolds and the
     answer key are the linear family's (tools/linear-quiz/ws/common.js,
     above); several helpers are the functions family's (ws/fcom.js).
     ===================================================================== */
  const gK = v => `<b class="gK">${v}</b>`, W_ = t => `<span class="wt">${t}</span>`, tn = v => typeof v === "number" ? vs(v) : v;
  const uniq = (used, f, key) => { for(let t = 0; t < 80; t++){ const z = f(); if(!z) continue; const k = key(z); if(used.has(k)) continue; used.add(k); return z; } return null; };
  /* a card of its own: sig says what makes it different from the others */
  const drawnQ = (sig, o) => Object.assign({ it:{ q:sig, steps:[{}] }, sigK:sig }, o);
  /* never the same question twice on a paper: a section stops when it has run out of different ones */
  const onceOnly = (k, make) => { const f = mk(make); return (level, i, n, opts, used) => { for(let t = 0; t < 14; t++){ const q = f(level, i, n, opts, used); if(!q) return q; const s = "1x" + k + (q.sigK || q.it && (q.it.sig || q.it.q) || q.ask); if(used.has(s)) continue; used.add(s); return q; } return null; }; };
  /* a grid: mm is the side of one square; layers as in the quizzes (parts/p1_base.js) */
  const GD = (win, layers, mm, o) => { o = o || {}; const p = Object.assign({ win, sq:20, fs:11 }, o), k = (mm || 5) / p.sq * DK(); return mmW(gridF(p, layers || []), k, o.maxW); };
  const dotsL = (pts, names, c) => ({ dots:pts, names, c:c || "#0f766e", r:4 });
  /* tables */
  const TB = (rows, key, cls) => `<table class="tq valT${cls ? " " + cls : ""}">${rows.map(r => `<tr><th>${r.h}</th>${r.v.map((v, i) => { const b = r.b === true || !!(r.b && r.b[i]); return `<td>${b ? key ? gK(tn(v)) : "" : tn(v)}</td>`; }).join("")}</tr>`).join("")}</table>`;
  const TBi = (rows, key, cls) => `<div class="ind">${TB(rows, key, cls)}</div>`;
  const TQ = (heads, rows, key, cls) => `<table class="tblP ind ${cls || ""}"><tr>${heads.map((h, i) => `<th${i ? "" : ' class="tq"'}>${h}</th>`).join("")}</tr>${rows.map(r => `<tr>${r.map((c, i) => c && c.a != null ? `<td class="an">${key ? gK(c.a) : c.f || ""}</td>` : `<td${i ? "" : ' class="tq"'}>${c}</td>`).join("")}</tr>`).join("")}</table>`;
  /* words to circle, with the right one ringed in the key; ok can be a list */
  const RING = (lab, list, ok, key) => `<div class="ptAns ind ring"><span class="wt">${lab}</span><span class="rgC">${list.map((w, i) => `<span class="cw${key && [].concat(ok).includes(i) ? " hitC" : ""}">${w}</span>`).join("")}</span></div>`;
  /* a line to write on, or its answer in the key */
  const PLK = (lab, v, key, tail) => key ? row(W_(lab), `<b class="gK wdK">${v}</b>`) : PLINE(lab, tail);
  /* one line of working with boxes in it: "text" or { a: the answer, c: a wider box } */
  const LBX = (key, lab, ...p) => row(lab ? W_(lab) : "", `<span class="nwf mth">${p.map(z => z && z.a != null ? BB(tn(z.a), key, z.c || "n1") : `<span class="nw">${z}</span>`).join("")}</span>`);
  const B_ = (a, c) => ({ a, c });
  /* a fraction with boxes on the top and the bottom: [[a, b], op] */
  const FBX = (key, t, b, op) => { const s = L => L.map((v, i) => `${i ? ` ${op || "−"} ` : ""}${v && v.txt != null ? v.txt : BB(i && op !== "+" ? nP(v) : i ? nP(v) : vs(v), key, "n1")}`).join(""); return `<span class="fr big fbx"><span class="fn">${s(t)}</span><span class="fd">${s(b)}</span></span>`; };
  const PBL = `( <span class="ln sh xs"></span> , <span class="ln sh xs"></span> )`;
  /* a point to write */
  const PTL_ = (lab, p, key, more) => row(W_(lab), key ? gK(PTH(p)) : `<span class="nw">${PBL}</span>`, more || "");
  const PARTS = (list, key, one) => `<div class="fGrid ind${one ? " one" : ""}">${list.map((p, j) => `<div class="fPart"><span class="dL">${"abcdefgh"[j]}</span><span class="fQ">${p[0]}</span>${key ? `<span class="dA">${p[1]}</span>` : `<span class="ln sh${p[2] ? " " + p[2] : ""}"></span>`}</div>`).join("")}</div>`;
  /* someone's claim: choices to circle at Sweet and Mild, lines at Medium and Spicy */
  const MIS = (it, level, o) => { const w = LVI[level] >= 2 && OPTS.space !== "full" || OPTS.space === "lines", s = it.steps[0]; return fromMC(it, Object.assign({ writeAt:2, writeN:1, fig:() => it.pic ? mmW(it.pic, .13 * DK()) : "", full:s.opts.some(z => stripT(z.h).length > 40), key:w ? s.opts.find(x => x.ok).h : null }, o)); };
  const T_ = (k, col, bg, n, title, desc, ex, head, make, x) => Object.assign({ k, col, bg, n, title, desc, ex:() => ex, head:() => head, cols:two, span:span9, make:onceOnly(k, make), card }, x || {});
  const exStrip = (fig, head, rows) => `<div class="exStrip">${fig}<div class="exBody"><div class="exHead">Worked example — <span style="text-transform:none;letter-spacing:0">${head}</span></div>${rows.map(([a, m, w]) => `<div class="exLine"><span class="k wk">${a}</span><span class="nw">${NW(m)}</span><span class="w">&ensp;${w}</span></div>`).join("")}</div></div>`;
  const onlyOf = (all, some) => TYPES => { const on = TYPES.map(T => T.k).filter(onT); return on.length > 0 && on.every(k => all.includes(k)) && on.some(k => some.includes(k)); };
  const PG = AF ? AF.pgH : null, rH = r => ratH(r);
  /* =====================================================================
     EQUATIONS OF LINES — the paper's sections (tools/linear-path-quiz/ws/
     eol.js). A photo with no start given (A); from any point, and from two
     (B, C); read a form, change it (D, E); intercepts, and drawing (F, G);
     the same line or not (H); parallel, perpendicular, and why (I, J); find
     k (K); a mistake (L); fluency (M).
     ===================================================================== */
  const AXx = `${X_}\u2011axis`, AXy = `${Y_}\u2011axis`, INw = p => p.every(v => isInt(v)), W6 = [-6, 6, -6, 6];
  /* y − □ = □(x − □) */
  const PGX = (L, P, key, lab) => LBX(key, lab || "From the point:", `${Y_} −`, B_(nP(P[1])), "=", B_(rH(L.m)), `(${X_} −`, B_(nP(P[0])), ")");
  const yUn = s => s.y.$ ? "$" : s.y.s || s.y.u, uV = (s, v) => s.y.$ ? `$${vs(v)}` : `${vs(v)}${/^%/.test(s.y.s || "") ? "" : "\u00a0"}${s.y.s || s.y.u}`, letS = s => `Let ${X_} be the ${s.x.n === "time" ? `time in ${s.x.u}` : s.x.n === "distance" ? "distance in kilometres" : `${s.x.n} in kilometres`}, and ${Y_} the ${s.y.$ ? "cost in dollars" : `${s.y.n}${s.y.s === "%" ? " as a percentage" : ` in ${s.y.u}`}`}.`;

  /* ---------- A: one photo, no start ---------- */
  let PH0 = 0;
  function wPhoto(level, i, o, used){
    const li = LVI[level], j = nth(used, "A"); if(!j) PH0 = rnd(0, 5); if(j >= 6) return null; const ph = AF.PHOTO[(PH0 + j) % AF.PHOTO.length], s = ph.s, D = pick(li === 3 ? ph.two : ph.one), [m, c, x] = D, f = v => m * v + c, y = f(x), dn = m < 0, L = AF.LN(m, c), hx = cap(s.x.u), hy = `${cap(s.y.n)} (${yUn(s)})`;
    if(li === 3){ const X = D[3], A = [x, y], B = [X, f(X)]; return drawnQ("ph2" + ph.id, { full:true, cc:"wsEq", ask:`${ph.see2(x, y, X, f(X))} ${letS(s)}`, steps:(L_, key) => PLK("Two points:", `${PTH(A)} and ${PTH(B)}`, key) + PLK("The gradient, with its units:", `${workG(A, B)}: ${m < 0 ? "down" : "up"} ${uV(s, Math.abs(m))} for each ${s.x.one}`, key) + PLK("The equation, from either point:", `${PG(L.m, A)}, or ${PG(L.m, B)}`, key) + PLK("Tidied up:", eqA(L), key) + PLK(ph.ask0, uV(s, c), key), why:`Either point gives the same line. Check with the one you didn’t use: ${NW(`${m < 0 ? "−" : ""}${Math.abs(m)} × ${X} + ${c} = ${f(X)}`)}. Nobody saw the start, and nobody needed to.` }); }
    const end = dn ? Math.floor(c / -m) : 99, hi = Math.min(x + 3, end, 8), xs = rngI(0, Math.max(hi, x + 1)), to = [x + 2, x + 3, x + 4].filter(v => f(v) >= 0), T = to[to.length - 1] || x + 1, when = [x + 1, x + 2].filter(v => f(v) >= 0).pop() || x + 1;
    return drawnQ("ph1" + ph.id, { full:true, cc:"wsEq", ask:`${ph.see(Math.abs(m), x, y)}${li ? ` ${letS(s)}` : ""}`, steps:(L_, key) => (li === 0 ? TBi([{ h:hx, v:xs }, { h:hy, v:xs.map(f), b:xs.map(v => v !== x) }], key) + PLK(`What do you do to go one ${s.x.one} on? One ${s.x.one} back?`, dn ? `take away ${-m}; add ${-m}` : `add ${m}; take away ${m}`, key) + PLK(ph.ask0, uV(s, c), key) :
      li === 1 ? PGX(L, [x, y], key, "Start from what you know:") + PLK(`At ${EQ0(`${X_} = ${T}`)}, how many ${s.x.u} on is it? What is ${Y_}?`, `${T - x} on: ${NW(`${y} ${dn ? "−" : "+"} ${T - x} × ${Math.abs(m)} = ${f(T)}`)}`, key) + PLK(ph.ask0, uV(s, c), key) :
      PLK("The equation, from what you know:", PG(L.m, [x, y]), key) + PLK("Tidied up:", eqA(L), key) + PLK(ph.ask0, uV(s, c), key) + PLK(ph.id === "tank" ? `After how many days are there ${uV(s, f(when))} left?` : s.x.n === "time" ? `After how many ${s.x.u} is it ${uV(s, f(when))}?` : ph.id === "taxi" ? `How many kilometres can you go for ${uV(s, f(when))}?` : `How many kilometres up is it ${uV(s, f(when))}?`, EQ0(`${X_} = ${when}`), key)),
      why:`Go on, or back, from the one you know: ${NW(`${y} ${dn ? "+" : "−"} ${x} × ${Math.abs(m)} = ${c}`)} at the start. ${li ? `The change in ${Y_} is ${rH(L.m)} times the change in ${X_}, and that is the whole equation.` : `It ${dn ? "drops" : "goes up"} by the same amount every ${s.x.one}, whichever one you start from.`}` });
  }
  const rngI = (a, b) => { const L = []; for(let v = a; v <= b; v++) L.push(v); return L; };

  /* ---------- B: from a point and a gradient ---------- */
  function wPt(level, i, o, used){
    const li = LVI[level], q = uniq(used, () => afQ(1, "pt", AF.makePt, level, q => Math.abs(q.m.v) !== 1 && (li || q.m.n > 0) && (li !== 2 || q.m.d > 1) && (li < 1 || inR(q.P))), z => "pt" + z.P + "m" + z.m.v); if(!q) return null; const P = q.P, L = AF.thruL(q.m, P), win = li ? W6 : [0, 8, 0, 9], g = AF.genOf(L);
    return drawnQ("wpt" + P + q.m.v, { cc:"wsPl wsEq", ask:`A line goes through ${PNH("P", P)} with a gradient of ${rH(q.m)}. Write its equation${li < 2 ? ", and draw it" : ""}.`, fig:li < 2 ? () => GD(win, [dotsL([P], ["P"])], 4.6) : "", figKey:li < 2 ? () => GD(win, [{ L, c:PLN.green, sw:2.8 }, dotsL([P], ["P"])], 4.6) : null,
      steps:(L_, key) => (L_ <= 1 ? PGX(L, P, key) : PLK("From the point:", PG(L.m, P), key)) + (L_ === 0 ? LBX(key, "Expand:", `${Y_} −`, B_(P[1]), "=", B_(rH(L.m)), `${X_} −`, B_(r6(L.m.v * P[0]))) : "") + PLK(`In the form ${FNAME.gi}:`, eqA(L), key) + (li === 3 ? PLK("In general form:", AF.genH(g), key) : ""),
      why:`${NW(`${Y_} − ${nP(P[1])}`)} is how far up it is from P, and ${NW(`${X_} − ${nP(P[0])}`)} is how far across. Check: at ${EQ0(`${X_} = ${vs(P[0])}`)}, ${NW(`${Y_} = ${vs(P[1])}`)}.` });
  }

  /* ---------- C: through two points ---------- */
  function wTwoP(level, i, o, used){
    const li = LVI[level], q = uniq(used, () => afQ(2, "two", AF.makeTwo, level, q => { const g = AF.rat(q.B[1] - q.A[1], q.B[0] - q.A[0]); return q.B[1] !== q.A[1] && (li !== 2 || g.d > 1) && Math.abs(g.v) !== 1 && inR(q.A) && inR(q.B); }), z => "tw" + z.A + "|" + z.B); if(!q) return null; const { A, B } = q, L = AF.derive(q).L, m = L.m, win = winF([A, B], { q1:li === 0, pad:1, min:[9, 9] }), dx = B[0] - A[0], dy = B[1] - A[1];
    return drawnQ("wtw" + A + B, { full:true, side:li < 2, cc:"wsPl wsEq", ask:`What is the equation of the line through ${ABw(A, B)}?`, fig:li < 2 ? () => GD(win, [dotsL([A, B], ["A", "B"])], 4.8) : "", figKey:li < 2 ? () => GD(win, [{ L, c:PLN.green, sw:2.6 }, dotsL([A, B], ["A", "B"])], 4.8) : null,
      steps:(L_, key) => (L_ <= 1 ? row(W_("The gradient:"), `<span class="nwf mth">${M_} = ${FBX(key, [B[1], A[1]], [B[0], A[0]])} = ${key ? gK(m.d === dx || dx < 0 && -dx === m.d ? rH(m) : `${FR(vs(dy), vs(dx))} = ${rH(m)}`) : `<span class="ln sh xs"></span>`}</span>`) + PGX(L, A, key, "From A:") + PGX(L, B, key, "From B:") : PLK("The gradient:", workG(A, B), key) + PLK("From A:", PG(m, A), key) + PLK("From B:", PG(m, B), key)) + PLK(`Tidy up both. Do they agree?`, `yes: ${eqA(L)}`, key) + (li === 3 ? PLK("In general form:", AF.genH(AF.genOf(L)), key) : ""),
      why:`The gradient comes first. After that either point will do: they are both on the line, so both equations are the same line.` });
  }

  /* ---------- D: read it ---------- */
  function wReadF(level, i, o, used){
    const li = LVI[level], rows = [], had = [], one = (f, lv, ok) => uniq(used, () => { const q = afQ(1, "pt", AF.makePt, lv, q => Math.abs(q.m.v) !== 1 && (Math.random() < .08 || !had.includes(q.m.v)) && (!ok || ok(q))); return q && Object.assign({ f, L:AF.thruL(q.m, q.P) }, q); }, z => "rd" + f + z.P + z.m.v);
    const plan = [["pg", "pg", "gi", "pg"], ["pg", "pg", "lev", "gi", "pg"], ["pg", "pg", "up", "gi", "pg"], ["pg", "gen", "up", "gen", "pg"]][li];
    for(const f of plan){
      if(f === "lev" || f === "up"){ const v = pick([-5, -4, -3, -2, 2, 3, 4, 5]); rows.push([EQ0(`${f === "up" ? X_ : Y_} = ${vs(v)}`), { a:`any with ${EQ0(`${f === "up" ? X_ : Y_} = ${vs(v)}`)}` }, { a:f === "up" ? "undefined" : "0" }]); continue; }
      const z = one(f, f === "pg" && li >= 2 ? "medium" : li ? "mild" : "sweet", q => f !== "pg" || li < 2 || q.m.d > 1 || Math.random() < .3); if(!z) return null; had.push(z.m.v); const E2 = AF.easyOf({ f:"gen", L:z.L, P:null }) || [z.P];
      rows.push([f === "pg" ? PG(z.m, z.P) : f === "gi" ? eqA(z.L) : AF.genH(AF.genOf(z.L)), { a:f === "pg" ? PTH(z.P) : f === "gi" ? PTH([0, z.L.c.v]) : `such as ${PTH(E2[0])}` }, { a:rH(z.m) }]); }
    return drawnQ("read" + rows.map(r => stripT(r[0])).join(), { cc:"wsEqs", ask:"Read each line without changing it.", steps:(L_, key) => TQ(["Equation", "A point on it", "Gradient"], rows, key, "rdT"), why:`${FNAME.pg} takes away the coordinates of the point, so ${EQ0(`(${X_} − 3)`)} means ${EQ0(`${X_} = 3`)}, and ${EQ0(`(${X_} + 3)`)} means ${EQ0(`${X_} = −3`)}.${li === 3 ? ` In general form, cover up one term to find a point, and get ${Y_} on its own to see the gradient.` : ""}` });
  }

  /* ---------- E: one line, three forms ---------- */
  function wForms(level, i, o, used){
    const li = LVI[level], n = 3, Z = []; for(let k = 0; k < n; k++){ const z = uniq(used, () => afQ(1, "pt", AF.makePt, ["sweet", "mild", "medium", "medium"][li], q => Math.abs(q.m.v) !== 1 && (li < 2 || q.m.d > 1 || k === 1) && (Math.random() < .05 || !Z.some(w => w.m.v === q.m.v)) && AF.genOf(AF.thruL(q.m, q.P)).c), z => "fo" + z.P + z.m.v); if(!z) return null; Z.push(Object.assign({ L:AF.thruL(z.m, z.P) }, z)); }
    const gv = li === 0 ? ["pg", "pg", "gi"] : li === 3 ? ["gen", "gen", "pg"] : ["pg", "gi", "gen"], cell = (z, f) => f === "pg" ? PG(z.m, z.P) : f === "gi" ? eqA(z.L) : AF.genH(AF.genOf(z.L)), cols = li === 0 ? ["pg", "gi"] : ["pg", "gi", "gen"];
    return drawnQ("forms" + Z.map(z => z.P + "," + z.m.v).join(), { full:true, cc:"wsEqs", ask:`Each row is one line, written in ${li ? "three" : "two"} ways. Fill in what is missing.`, steps:(L_, key) => TQ(["A point on it"].concat(cols.map(f => FNAME[f])), Z.map((z, k) => [PTH(z.P)].concat(cols.map(f => f === gv[k] ? cell(z, f) : { a:cell(z, f) }))), key, "foT") + (li >= 1 ? PLK(`Which form shows the gradient at a glance? Which one doesn’t?`, `the first two show it; general form doesn’t, until ${Y_} is on its own`, key) : ""),
      why:Z.map((z, k) => gv[k] === "pg" ? AF.tidyRows(z.m, z.P).join(" → ") : gv[k] === "gen" ? AF.fromGenRows(AF.genOf(z.L)).join(" → ") : li ? AF.toGenRows(z.L).join(" → ") : `From ${PTH(z.P)}: ${PG(z.m, z.P)}`).join(".<br>") + (li ? ". Any multiple of a general form is the same line." : ".") });
  }

  /* ---------- F: where does it cross? ---------- */
  function wInt(level, i, o, used){
    const li = LVI[level];
    if(li === 0){ const Q = AF.MIX.flatMap(z => z.T.filter(T => T % z.a === 0 && T % z.b === 0 && T / z.b <= 15 && T / z.a <= 15).map(T => [z, T])), q = uniq(used, () => pick(Q), q => "mix" + q[0].id); if(!q) return null; const [z, T] = q, xi = T / z.a, yi = T / z.b, g = { a:z.a, b:z.b, c:-T }, L = AF.lineOf(g), all = rngI(1, xi - 1).map(x => [x, (T - z.a * x) / z.b]).filter(INw), win = [0, Math.max(xi, 6) + 1, 0, Math.max(yi, 6) + 1], mm = Math.min(5.2, 66 / win[1], 66 / win[3]);
      return drawnQ("mx" + z.id + T, { full:true, side:true, cc:"wsPl wsEq", ask:`${z.say(T)} Let ${X_} be the number of ${z.x.n} and ${Y_} the number of ${z.y.n}: ${AF.genH(g, { eq:true })}. Draw the line.`, fig:() => GD(win, [], mm, { xt:cap(z.x.n), yt:cap(z.y.n) }), figKey:() => GD(win, [{ L, c:PLN.green, sw:2.6 }, { dots:[[xi, 0], [0, yi]], c:PLN.green, r:4.4 }, { dots:all, c:PLN.green, r:3 }], mm, { xt:cap(z.x.n), yt:cap(z.y.n) }),
        steps:(L_, key) => LBX(key, `No ${z.y.n}, so ${EQ0(`${Y_} = 0`)}:`, `${z.a === 1 ? "" : z.a}${X_} =`, B_(T), `, ${X_} =`, B_(xi)) + LBX(key, `No ${z.x.n}, so ${EQ0(`${X_} = 0`)}:`, `${z.b === 1 ? "" : z.b}${Y_} =`, B_(T), `, ${Y_} =`, B_(yi)) + PLK(`Mark both points, and rule the line. ${all.length > 1 ? "Two more pairs that work:" : all.length ? "One more pair that works:" : "Do any other whole numbers work?"}`, all.length ? all.slice(0, 3).map(PTH).join(", ") : "no: only these two", key) + PLK(`One more of the ${z.x.n}: what happens to the ${z.y.n}?`, `${rH(AF.rat(z.a, z.b))} ${z.a / z.b === 1 ? "fewer" : "fewer"}, so the gradient is ${rH(AF.rat(-z.a, z.b))}`, key), why:`Neither number is a start. On each axis one of them is 0, so that term disappears, and what is left is easy to solve.` }); }
    const f = li === 1 ? "gen" : li === 2 ? pick(["pg", "gen"]) : pick(["pg", "gen"]), q = uniq(used, () => { const z = f === "gen" ? { L:AF.lineOf(AF.makeGen(LVA[level]).g) } : (p => ({ L:AF.thruL(p.m, p.P), P:p.P }))(AF.makePt(li === 2 ? "b" : "d")); z.xi = AF.xIntOf(z.L); z.yi = z.L.c; return Math.abs(z.L.m.v) !== 1 && Math.abs(z.xi.v) <= 6 && Math.abs(z.yi.v) <= 6 && z.xi.n && z.yi.n && (li < 3 ? z.xi.d === 1 && z.yi.d <= (li === 1 ? 1 : 2) : z.xi.d <= 2 && z.yi.d <= 2 && z.xi.d + z.yi.d > 2) ? z : null; }, z => "in" + f + stripT(eqA(z.L))); if(!q) return null;
    const L = q.L, g = AF.genOf(L), e = f === "gen" ? AF.genH(g) : PG(L.m, q.P), pt = [[q.xi.v, 0], [0, q.yi.v]], XI = EQ0(`(${rH(q.xi)}, 0)`), YI = EQ0(`(0, ${rH(q.yi)})`);
    return drawnQ("int" + stripT(e), { cc:"wsPl wsEq", ask:`Where does ${e} cross each axis? Draw it.`, fig:() => GD(W6, [], 4.7), figKey:() => GD(W6, [{ L, c:PLN.green, sw:2.8 }, { dots:pt, c:PLN.green, r:4.4 }], 4.7),
      steps:(L_, key) => PLK(`On the ${AXx}, ${EQ0(`${Y_} = 0`)}:`, f === "gen" ? `${NW(`${AF.sumH([[g.a, "x"], [g.c, ""]])} = 0`)}, so ${XI}` : XI, key) + PLK(`On the ${AXy}, ${EQ0(`${X_} = 0`)}:`, f === "gen" ? `${NW(`${AF.sumH([[g.b, "y"], [g.c, ""]])} = 0`)}, so ${YI}` : YI, key) + (li === 2 ? PLK("Its gradient, from the two points:", rH(L.m), key) : ""),
      why:f === "gen" ? `Cover up the term that is 0. The last number, ${vs(g.c)}, isn’t an intercept itself.` : `Put ${EQ0(`${Y_} = 0`)} and solve for ${X_}, then put ${EQ0(`${X_} = 0`)}. It tidies up to ${eqA(L)}.` });
  }

  /* ---------- G: draw it from any form ---------- */
  function wDrawF(level, i, o, used){
    const li = LVI[level], f0 = [["gi", "pg"], ["gen", "pg"], ["gen", "pg", "gi"], ["gen", "gen", "pg"]][li], q = uniq(used, () => { const z = afQ(4, "draw", AF.makeDraw, level, q => f0.includes(q.f) && (li || q.f !== "pg" || q.P[0] > 0 && q.P[1] > 0) && Math.abs(q.L.m.v) !== 1 && (li !== 2 || q.L.m.d > 1) && AF.easyOf(q).every(p => Math.abs(p[0]) <= 6 && Math.abs(p[1]) <= 6)); if(!z) return null; z.t3 = AF.gridOf(z.L, 6, 6).filter(p => !AF.easyOf(z).some(r => eqPt(p, r)))[0]; return z.t3 || li === 3 ? z : null; }, z => "dr" + stripT(AF.formH(z.f, z.L, z.P))); if(!q) return null; const L = q.L, e = AF.formH(q.f, L, q.P), E2 = AF.easyOf(q);
    return drawnQ("draw" + stripT(e), { cc:"wsPl wsEq", ask:`Draw ${e}.`, fig:() => GD(W6, [], 4.7), figKey:() => GD(W6, [{ L, c:PLN.green, sw:2.8 }, { dots:E2.concat(q.t3 ? [q.t3] : []), c:PLN.green, r:4.2 }], 4.7),
      steps:(L_, key) => row(W_("Two points on it:"), key ? gK(E2.map(PTH).join(" and ")) : `<span class="nw">${PBL}</span> <span class="wd">and</span> <span class="nw">${PBL}</span>`) + (q.t3 ? PTL_("A third one, to check:", q.t3, key) : ""),
      why:q.f === "gen" ? `Cover up a term to find a point on an axis, or try small numbers until both sides are whole.` : q.f === "pg" ? `${PTH(E2[0])} is there in the equation. Then ${vs(L.m.d)} across and ${vs(Math.abs(L.m.n))} ${upD(L.m.n)}.` : `Start at ${PTH([0, L.c.v])}, then ${vs(L.m.d)} across and ${vs(Math.abs(L.m.n))} ${upD(L.m.n)}.` });
  }

  /* ---------- H: the same line or not? ---------- */
  function wSame(level, i, o, used){
    const li = LVI[level], q = uniq(used, () => { const z = AF.makeCoats(LVA[li === 2 ? "mild" : level]); return z && Math.abs(z.L.m.v) !== 1 && Math.abs(z.P[0]) > 0 ? z : null; }, z => "co" + stripT(eqA(z.L))); if(!q) return null; const L = q.L, P = q.P, g = AF.genOf(L), P2 = AF.gridOf(L, 8, 8).filter(p => p[0] && p[1] && !eqPt(p, P) && Math.abs(p[0]) !== Math.abs(p[1])), gs = AF.scaleG(g, pick([2, 3])), ng = AF.scaleG(g, -1);
    const good = shuffle([PG(L.m, P), AF.genH(g), AF.genH(gs), P2.length ? PG(L.m, P2[0]) : null, li >= 2 ? AF.genH(ng) : null].filter(Boolean)).slice(0, 3).map(h => [h, "y", eqA(L)]), bad = shuffle([[AF.genH({ a:g.a, b:-g.b, c:g.c }), { a:g.a, b:-g.b, c:g.c }], [PG(L.m, [-P[0], P[1]]), AF.genOf(AF.thruL(L.m, [-P[0], P[1]]))], [AF.genH({ a:gs.a, b:gs.b, c:g.c }), { a:gs.a, b:gs.b, c:g.c }]].filter(z => !AF.sameL(AF.lineOf(z[1]), L))).slice(0, 2).map(z => [z[0], "n", eqA(AF.lineOf(z[1]))]), R = shuffle(good.concat(bad));
    return drawnQ("same" + stripT(eqA(L)), { full:true, cc:"wsEqs", ask:`Which of these are the line ${eqA(L)}?`, steps:(L_, key) => sortT(R, [["y", "the same line"], ["n", "another line"]], key, "Equation", "What it tidies up to", L_), why:"One line has many equations. Put each one in the same form, and then compare." });
  }

  /* ---------- I: parallel, perpendicular or neither ---------- */
  function wSayP(level, i, o, used){
    const li = LVI[level], z = uniq(used, () => { const q = AF.makeSay(LVA[level]); return q && q.t !== "lu" && Math.abs(q.A.L.m.v) !== 1 && (li || q.A.f !== "gen" && q.B.f !== "gen") ? q : null; }, q => "sy" + stripT(AF.formH(q.A.f, q.A.L, q.A.P) + AF.formH(q.B.f, q.B.L, q.B.P))); if(!z) return null; const A = z.A.L, B = z.B.L, ok = AF.relOf(A, B), e = w => AF.formH(w.f, w.L, w.P), p = AF.mulR(A.m, B.m), pr = NW(`${rH(A.m)} × ${nPr(B.m)} = ${rH(p)}`), W = ["parallel", "perpendicular", "neither"].concat(li ? ["the same line"] : []), k = { par:0, perp:1, no:2, same:3 }[ok];
    const bec = ok === "par" ? "the gradients are equal, and the lines start at different heights" : ok === "perp" ? `the gradients multiply to −1: ${pr}` : ok === "same" ? `both tidy up to ${eqA(A)}` : `they aren’t equal, and ${pr}, not −1`;
    return drawnQ("say" + stripT(e(z.A) + e(z.B)), { cc:"wsEq", ask:`Line 1: ${e(z.A)}<br>Line 2: ${e(z.B)}`, steps:(L_, key) => LBX(key, "Gradients:", `${M_}<sub>1</sub> =`, B_(rH(A.m)), `, ${M_}<sub>2</sub> =`, B_(rH(B.m))) + RING("They are", W, k, key) + PLK("because", bec, key) + (L_ >= 1 && !key ? wls(1) : ""), why:ok === "no" && near0(Math.abs(p.v), 1) === false ? "Looking isn’t enough: only the numbers can settle it." : ok === "perp" ? "A quarter turn swaps the rise and the run and changes one sign, so the product is always −1." : ok === "same" ? "Equal gradients and one point in common: one line, written in two ways." : "" });
  }

  /* ---------- J: the line through P ---------- */
  function wThru(level, i, o, used){
    const li = LVI[level], q = uniq(used, () => { const z = AF.makeFind(LVA[level]); return z && Math.abs(z.A.L.m.v) !== 1 && (li || z.A.L.m.n > 0) && inR(z.P) ? z : null; }, z => "th" + z.rel + z.P + stripT(eqA(z.A.L))); if(!q) return null; const A = q.A.L, P = q.P, w = q.rel === "par" ? A.m : AF.perpR(A.m), L = AF.thruL(w, P), rw = q.rel === "par" ? "parallel" : "perpendicular", win = li ? W6 : [-6, 6, -6, 6];
    return drawnQ("thru" + q.rel + P + stripT(eqA(A)), { cc:"wsPl wsEq", ask:`Find the line through ${PNH("P", P)} that is <b>${rw}</b> to ${AF.formH(q.A.f, A, q.A.P)}.`, fig:li < 2 ? () => GD(win, [{ L:A, c:"#0f766e", sw:2.6 }, dotsL([P], ["P"], "#c2410c")], 4.6) : "", figKey:li < 2 ? () => GD(win, [{ L:A, c:"#0f766e", sw:2.6 }, { L, c:PLN.green, sw:2.8, dash:"7 4" }, dotsL([P], ["P"], "#c2410c")], 4.6) : null,
      steps:(L_, key) => (L_ <= 1 ? LBX(key, "Gradients:", `<span class="wd">given line</span>`, B_(rH(A.m)), `<span class="wd">new line</span>`, B_(rH(w))) + PGX(L, P, key, "From P:") : PLK("Gradient of the given line, then of the new one:", `${rH(A.m)}, ${rH(w)}`, key) + PLK("From P:", PG(w, P), key)) + PLK("Tidied up:", eqA(L), key) + (li === 3 ? PLK("In general form:", AF.genH(AF.genOf(L)), key) : ""),
      why:q.rel === "par" ? `Parallel lines have the same gradient. The point decides which one of them it is.` : `Upside down, with the other sign: ${NW(`${rH(A.m)} × ${nPr(w)} = −1`)}.` });
  }

  /* ---------- K: find k ---------- */
  function wKk(level, i, o, used){ const it = freshIt(used, () => i % 2 ? fmUnk(level) : spK(level)); return it ? fromNum(it, { fig:"", n:2 }) : null; }

  /* ---------- L: spot the mistake ---------- */
  function wMisE(level, i, o, used){ const P = onT("I") || onT("J"), it = freshIt(used, () => { if(P && LVI[level] && i % 2){ const z = spMis(level); return z && /misneg|misl2/.test(z.key) ? z : null; } return fmMis(level); }); return it ? MIS(it, level) : null; }

  /* ---------- M: fluency ---------- */
  function wFluE(level, i, o, used){
    const lv = level, li = LVI[level], a = afQ(1, "pt", AF.makePt, lv, q => Math.abs(q.m.v) !== 1), b = afQ(1, "pt", AF.makePt, lv, q => Math.abs(q.m.v) !== 1), G = tryQ(() => AF.makeGen(li < 2 ? "a" : "b"), z => AF.xIntOf(AF.lineOf(z.g)).d === 1 && AF.lineOf(z.g).c.d === 1), g = G.g, L = AF.lineOf(g), T = afQ(2, "two", AF.makeTwo, lv, q => q.B[1] !== q.A[1]);
    const parts = [[`Gradient through ${PTH(T.A)} and ${PTH(T.B)}`, rH(gradQ(T.A, T.B)), "xs"], [`Through ${PTH(a.P)}, gradient ${rH(a.m)}`, PG(a.m, a.P), "w"], [`A point on ${PG(b.m, b.P)}`, PTH(b.P)], [`${AF.genH(g)}: the ${X_}-intercept`, vs(AF.xIntOf(L).v), "xs"], [`${AF.genH(g)}: the gradient`, rH(L.m), "xs"], [`The gradient of a line perpendicular to ${eqA(AF.thruL(a.m, a.P))}`, rH(AF.perpR(a.m)), "xs"]];
    return drawnQ("flu" + a.P + b.P + JSON.stringify(g), { full:true, cc:"wsFlu", ask:"Quick ones.", steps:(L_, key) => PARTS(parts, key), why:"" });
  }

  /* ---------- the page ---------- */
  const TYPES = [
    T_("A", "#b45309", "#fffbeb", 1, "One photo", "A candle, a taxi, a tank: you know one moment, and nobody saw the start. Go on from there, or go back. Spicy has two photos.", "14 cm after 3 hours, 2 cm an hour", "Nobody saw the start.", wPhoto, { max:6 }),
    T_("B", "#0f766e", "#f0fdfa", 2, "From any point", "A point and a gradient: put them into y − y₁ = m(x − x₁), tidy it up, and draw it.", "(3, 2), gradient 2: y − 2 = 2(x − 3)", "Any point will do.", wPt, { max:6 }),
    T_("C", "#0369a1", "#f0f9ff", 1, "Through two points", "The gradient first, then the equation from A, and again from B. They agree.", "(1, 3) and (4, 9): y = 2x + 1", "Which point will you use?", wTwoP, { max:4 }),
    T_("D", "#6d28d9", "#faf5ff", 1, "Read it", "A point and the gradient, straight from the equation. Upright and level lines as well, and general form at Spicy.", "y + 1 = 3(x − 2): (2, −1), gradient 3", "Don’t change it. Read it.", wReadF, { max:4 }),
    T_("E", "#be185d", "#fdf2f8", 1, "One line, three forms", "A table: each row is one line, written in every form. Fill in the ones that are missing.", "y = 2x − 3 is 2x − y − 3 = 0", "The same line in other words.", wForms, { max:3 }),
    T_("F", "#1d4ed8", "#eff6ff", 1, "Where does it cross?", "Spend exactly $24 on pies and drinks: all pies, or all drinks? Then both intercepts from any form, and draw the line.", "3x + 2y = 24 crosses at (8, 0) and (0, 12)", "Make one of them zero.", wInt, { max:6 }),
    T_("G", "#0e7490", "#ecfeff", 2, "Draw it, from any form", "Two easy points, a third to check, then rule the line.", "2x + 3y − 6 = 0: (3, 0) and (0, 2)", "Which points are easy to find?", wDrawF, { max:8 }),
    T_("H", "#a21caf", "#fdf4ff", 1, "The same line, or not?", "Five equations: which ones are y = 2x − 3 in another form?", "4x − 2y − 6 = 0 is the same line", "Is it really a different line?", wSame, { off:true, mix:true, max:3 }),
    T_("I", "#15803d", "#f0fdf4", 2, "Parallel, perpendicular or neither?", "Two lines in different forms. Find both gradients, decide, and say why.", "y = 2x + 1 and x + 2y = 6", "Say what you think. Then prove it.", wSayP, { max:6 }),
    T_("J", "#c2410c", "#fff7ed", 2, "Through a point, parallel or perpendicular", "The line is drawn at Sweet and Mild: draw the new one, and find its equation.", "through (4, 1), perpendicular to y = 2x", "The gradient, then the point.", wThru, { max:6 }),
    T_("K", "#334155", "#f8fafc", 1, "Find k", "A number is missing from an equation or from a point. What does it have to be?", "kx + 2y − 6 = 0 goes through (2, 0)", "What has to be true?", wKk, { off:true, max:6 }),
    T_("L", "#dc2626", "#fef2f2", 2, "Spot the mistake", "Someone’s working to put right: a lost sign, a point used as a start, a term not multiplied.", "“through (3, 7), gradient 2, so y = 2x + 7”", "What went wrong?", wMisE, { max:6 }),
    T_("M", "#a16207", "#fefce8", 1, "Fluency", "Six quick ones: a gradient, an equation, a point, an intercept, a perpendicular.", "perpendicular to y = 3x: −⅓", "Quick ones.", wFluE, { max:6, off:true, tag:"extra", tagCls:"extra" })
  ];
  const onlyP = onlyOf("IJKLM", "IJ");
  function example(o){
    OPTS = o;
    if(onlyP(TYPES)){ const A = AF.LN(2, -3), P = [4, 1], L = AF.thruL(AF.perpR(A.m), P); return exStrip(GD([-2, 7, -4, 5], [{ L:A, c:"#0f766e", sw:2.6 }, { L, c:PLN.green, sw:2.8 }, dotsL([P], ["P"], "#c2410c")], 5.2), `the line through ${PNH("P", P)}, perpendicular to ${eqA(A)}`, [["Given line", `${M_} = 2`, "read from its equation"], ["Perpendicular", `${M_} = ${rH(L.m)}`, `upside down, and the other sign: ${NW(`2 × ${nPr(L.m)} = −1`)}`], ["From P", PG(L.m, P), "the point decides which line it is"], ["Tidied up", eqA(L), `check: at ${NW(`${X_} = 4`)}, ${NW(`${Y_} = 1`)}`]]); }
    const P = [3, 2], L = AF.thruL(AF.toR(2), P); return exStrip(GD([-1, 7, -5, 6], [{ L, c:PLN.green, sw:2.8 }, { poly:[P, [5, 2], [5, 6]], open:true, c:"#94a3b8", sw:2, dash:"5 4" }, dotsL([P], ["P"])], 4.8), `the line through ${PNH("P", P)} with a gradient of 2`, [["From P to anywhere", `${Y_} − 2 = 2(${X_} − 3)`, "the change up is twice the change across"], ["Expand", `${Y_} − 2 = 2${X_} − 6`, "both terms in the brackets"], [`${Y_} on its own`, eqA(L), "add 2 to both sides"], ["In general form", AF.genH(AF.genOf(L)), "everything on one side"]]);
  }
  startPage({ title:"Equations of Lines", paper:"Equations of Lines", code:() => "Stage 5 · MA5\u2011LIN\u2011P\u201101 (Path)",
    types:TYPES, levels:LV_(["whole numbers, and a box for each one", "negative numbers, and general form", "fractions, and less help", "work backwards, and every form"]), example,
    yourTurn:n => { const P = [["ABC", "Choose a point that isn’t on an axis, and a gradient. Write the line in every form you know."], ["BE", `Write three different equations of the same line. Swap with a partner: can they prove that it is one line?`], ["FG", "Write an equation in general form that crosses the axes at (4, 0) and (0, −6). Write another one."], ["IJ", "Four lines make a rectangle, and none of them is level. Write their equations."], ["A", "Make up a photo of your own: something that changes at a steady rate. What do you know, and what can you work out?"], ["D", "Write an equation that shows the point (−2, 5) as soon as you look at it."], ["J", "How many lines through (1, 1) are perpendicular to y = 3x? How many lines are perpendicular to it altogether?"], ["FE", "Which form would you choose to draw a line quickly? Does it depend on the line?"], ["C", "Two people find the line through the same two points. One starts from A and the other from B. What will be different, and what will be the same?"], ["IK", "A line is perpendicular to itself after a quarter turn. Use that to explain why the gradients multiply to −1."]], Q = P.filter(p => [...p[0]].some(onT)); return Q.length ? Q[n % Q.length][1] : P[0][1]; },
    api:{ AF, T:{} } });
