  /* =====================================================================
     EXPECTED AND OBSERVED: THE WORKSHEET'S BANK (built file: do not edit)
     Written by tools/chance-quiz/build.py: the teaching tools' engines, cut from their tool-shell sources and wrapped;
     the quizzes' question makers; then the linear family's ws/common.js, the functions family's ws/fcom.js, the
     fractions family's ws/frc.js, Multistage Probability's ws/prob.js, and this family's ws/chw.js and ws/exo.js. Change a tool's maths or these files,
     then re-run build.py and tools/worksheet-frame/rebuild.py . expected-and-observed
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
const SETQ = { form:"f", lvl:"b", cmp:false };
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
ENG.ct = (function(HOOK){
  "use strict";
  const NOMEM = { getItem:() => null, setItem(){}, removeItem(){} };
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


  /* ---------------- this tool ---------------- */
  const STORE = "mmt.countTry.v1";
  const TABS = [1, 2, 3, 4];
  const TAG = { 1:"Expected or observed", 2:"Fair or biased", 3:"How many goes?", 4:"Random numbers" };
  const SET0 = { tab:1, lvl:"a", form:"f" };
  const IC = {
    cup:`<path d="M7 6.500L9 18Q12 19.500 15 18L17 6.500Z"/><ellipse cx="12" cy="6.500" rx="5" ry="1.500"/><path d="M3.500 21h17"/>`,
    die:`<rect x="4" y="4" width="16" height="16" rx="3.500"/><path d="M9.700 9.500a2.400 2.400 0 1 1 3.300 2.300c-.7.3-1 .8-1 1.500"/><path d="M12 16.200v.1"/>`,
    ten:`<circle cx="7.500" cy="12" r="4.500"/><circle cx="16.500" cy="7" r="3"/><circle cx="16.500" cy="16.500" r="3"/>`,
    mac:`<rect x="4" y="3.500" width="16" height="17" rx="2.500"/><rect x="7" y="6.500" width="10" height="5" rx="1"/><path d="M8 15.200v.1M12 15.200v.1M16 15.200v.1M8 18v.1M12 18v.1M16 18v.1"/>`
  };
  const LVW = { a:"Getting started", b:"Core", c:"Going further" };
  const outcomeOf = () => ["MA4-PRO-C-01", "Solves problems involving the probabilities of simple chance experiments"];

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


  /* ================= chance/chance.js: chances as exact fractions, and real random goes (the Probability series) =================
     After relate/util, bits, stage, steps and parts. S.set.form says how a chance is written: "f" a fraction, "d" a decimal, "p" a percentage. One with no exact decimal (1/3) is always a fraction.
       qx a × b · qp a + b · qn 1 − a                                       (all rat(n, d) from bits.js, exact and in lowest terms)
       cT(q) as text · cH(q) as HTML · cS(sp, key, x, y, q, o) on the board, on its own white plate, middle at (x, y) → { w, h }
       cEq(q) 4/25 = 16% (its other name) · ft(k) the size of small words on the board · ofN(n, N) "16 of 100"
       sRng(seed) a random number maker that always gives the same numbers for one seed (where people stand) · luck() a real random number · tally(n, p) how many of n goes come off, each with chance p
       askN(right, [[value, reason], …], word, o) a question whose choices are numbers, smallest first; the first value is right
       kept(q, salt, n) the numbers 0 to n − 1 in a mixed order that stays the same for one question
     ================= */
  const qx = (a, b) => rat(a.n * b.n, a.d * b.d), qp = (a, b) => rat(a.n * b.d + b.n * a.d, a.d * b.d), qn = a => rat(a.d - a.n, a.d), Qr = a => rat(a[0], a[1]);
  const ends10 = q => { let d = q.d; while(d % 2 === 0) d /= 2; while(d % 5 === 0) d /= 5; return d === 1; };
  const formOf = q => S.set.form === "f" || !ends10(q) ? "f" : S.set.form;
  const cT = (q, f) => { f = f || formOf(q); return f === "p" ? vs(q.v * 100, 4) + "%" : q.d === 1 ? String(q.n) : f === "d" ? vs(q.v, 6) : `${q.n}/${q.d}`; };
  const cH = (q, f) => { f = f || formOf(q); return f === "f" && q.d !== 1 ? FR(q.n, q.d) : `<span class="nw">${cT(q, f)}</span>`; };
  /* the same chance written another way */
  const cEq = q => { const f = formOf(q) === "f" ? "p" : "f"; return ends10(q) || f === "f" ? cH(q, f) : ""; };
  const ofN = (n, N) => `<span class="nw">${vs(n)} of ${vs(N)}</span>`;
  /* the size of small words and chances on the board: k times the text size, and never too small to read on a phone */
  const ft = k => Math.max(G.u * k, G.card ? 0 : 11.6);
  function cS(sp, key, x, y, q, o){
    o = o || {}; const fs = o.fs || G.u, c = o.c || COL.ink, op = o.o == null ? 1 : o.o, z = o.z == null ? 3 : o.z, f = formOf(q) === "f" && q.d !== 1, w = f ? fracW(q.n, q.d, fs * .9) : txW(cT(q), fs) + fs * .3, h = f ? fs * 2 : fs * 1.2;
    if(o.bg !== false) sp.push(rawS(key + "p", `<rect x="${f1(x - w / 2 - fs * .12)}" y="${f1(y - h / 2)}" width="${f1(w + fs * .24)}" height="${f1(h)}" rx="${f1(fs * .3)}" fill="${o.bg || "#fff"}"/>`, { z:z - 1, o:op }));
    if(f) fracS(sp, key, x, y, q.n, q.d, { fs:fs * .9, c, o:op, halo:false, z }); else sp.push(txS(key + "t", x, y + fs * .35, cT(q), { fs, c, o:op, fix:true, own:true, halo:false, z }));
    return { w, h };
  }
  const sRng = seed => { let a = seed >>> 0; return () => { a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; };
  const hashS = s => { let h = 2166136261; for(const ch of String(s)) h = Math.imul(h ^ ch.charCodeAt(0), 16777619); return h >>> 0; };
  const luck = () => Math.random();
  const tally = (n, p) => { let k = 0; for(let i = 0; i < n; i++) if(luck() < p) k++; return k; };
  const KEPT = new Map();
  function kept(q, salt, n){ const key = qSig(q) + "|" + salt + "|" + n; let a = KEPT.get(key); if(!a){ const r = sRng(hashS(key)); a = [...Array(n).keys()]; for(let i = n - 1; i > 0; i--){ const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } if(KEPT.size > 60) KEPT.clear(); KEPT.set(key, a); } return a; }
  /* numbers to choose from, smallest first. L[0] is the right one; the rest are dropped if they are the same as one before, not positive, or not worth telling apart */
  function askN(q, L, word, o){
    const w = word || (v => vs(v)), seen = [], keep = []; L.forEach(z => { if(!z || !(z[0] > 0) || seen.some(v => Math.abs(v - z[0]) < 1e-9) || keep.length >= ((o && o.n) || 3)) return; seen.push(z[0]); keep.push(z); });
    const s = keep.slice().sort((a, b) => a[0] - b[0]), why = {}, ids = s.map((z, i) => "abcdef"[i]); s.forEach((z, i) => { why[ids[i]] = z[1]; });
    return Object.assign({ q, opts:s.map((z, i) => [ids[i], w(z[0])]), ok:ids[s.indexOf(keep[0])], why, words:s.reduce((m, z, i) => { m[ids[i]] = w(z[0]); return m; }, {}), keep:true, ms:1600 }, o || {});
  }


  /* ================= chance/crowd.js: a crowd of people who show what happened to them (the Probability series) =================
     After chance.js. A chance is a share of a crowd: the same people walk from one picture to the next, so students can follow them.
     One person is cut into strips, one for each go: the left strip is the first go, the next strip the second. A strip is grey before that go, full colour when it comes off
     (first blue, second orange, third purple) and white when it doesn't. So blue and orange is both, all white is none.
       figH(x, y, h, looks, o) one person as SVG, h tall, middle at (x, y) · look(v, j, t) how strip j looks: v = 0 not yet, 1 came off, 2 didn't; t from 0 to 1 while it changes
       crowdS(sp, key, [{ x, y, h, L:[looks], o }], o) all of them as one picture
       seat(F, i) seat i in a block F = { x, y, cols, p } (p: the space for one person) · blockIn(box, n, o) the biggest block of n that fits in a box · walk(a, b, t) between two seats
       treeG(box, sizes, o) a tree with the crowd at its ends: sizes = [[n], [in, out], [in in, in out, out in, out out], …] → { p, cols, node:[[{ x, y, w, n }]…], leaf:[{ x, y, w, h, cy, n, cols, p }], right }
       pillS a number on the tree · branchS a branch · squareG(box, C, R) the square cut across and down · braceS a bracket with its words
     ================= */
  const PC = ["#2563eb", "#f97316", "#8b5cf6"], PTX = [COL.start, COL.step, COL.times], PWAIT = "#cbd5e1", PEDGE = "#94a3b8";
  /* the outline of one person, 100 tall, cut into 1, 2 or 3 strips */
  (function(){
    const head = [], body = [], w = 36; for(let i = 0; i < 28; i++){ const a = i / 28 * 2 * Math.PI; head.push([20 * Math.cos(a), -28 + 20 * Math.sin(a)]); }
    body.push([-w, 42]); for(let i = 0; i <= 18; i++){ const a = Math.PI + i / 18 * Math.PI; body.push([w * Math.cos(a), 21 + 27 * Math.sin(a)]); } body.push([w, 42], [w - 2.2, 47], [w - 7, 49], [-w + 7, 49], [-w + 2.2, 47]);
    const cut = (P, x0, x1) => { const half = (Q, f, x) => { const o = []; Q.forEach((a, i) => { const b = Q[(i + 1) % Q.length], ia = f(a[0]), ib = f(b[0]); if(ia) o.push(a); if(ia !== ib){ const t = (x - a[0]) / (b[0] - a[0]); o.push([x, a[1] + t * (b[1] - a[1])]); } }); return o; }; return half(half(P, v => v >= x0, x0), v => v <= x1, x1); };
    const d = P => P.length < 3 ? "" : "M" + P.map(p => p[0].toFixed(1) + " " + p[1].toFixed(1)).join("L") + "Z"; let s = "";
    [[-99, 99], [-99, 0, 99], [-99, -12, 12, 99]].forEach((X, m) => { for(let i = 0; i <= m; i++) s += `<path id="fg${m + 1}_${i}" d="${d(cut(head, X[i], X[i + 1]))}${d(cut(body, X[i], X[i + 1]))}"/>`; });
    const e = document.createElementNS("http://www.w3.org/2000/svg", "svg"); e.setAttribute("width", "0"); e.setAttribute("height", "0"); e.setAttribute("aria-hidden", "true"); e.style.position = "absolute"; e.innerHTML = `<defs>${s}</defs>`; document.body.appendChild(e);
  })();
  const LK0 = [PWAIT, PWAIT], LK2 = ["#ffffff", PEDGE], LK1 = PC.map(c => [c, c]);
  function look(v, j, t){ if(!v || t <= 0) return LK0; const b = v === 1 ? LK1[j] : LK2; return t == null || t >= 1 ? b : [mixC(PWAIT, b[0], t), mixC(PWAIT, b[1], t)]; }
  function figH(x, y, h, L, o){ return `<g transform="translate(${f1(x)} ${f1(y)}) scale(${(h / 100).toFixed(4)})"${o != null && o < 1 ? ` opacity="${o.toFixed(2)}"` : ""}>${L.map((c, i) => `<use href="#fg${L.length}_${i}" fill="${c[0]}" stroke="${c[1]}" stroke-width="5"/>`).join("")}</g>`; }
  const crowdS = (sp, key, P, o) => sp.push(rawS(key, P.filter(p => p && (p.o == null || p.o > .01)).map(p => figH(p.x, p.y, p.h, p.L, p.o)).join(""), Object.assign({ z:2 }, o || {})));
  const seat = (F, i) => ({ x:F.x + (i % F.cols + .5) * F.p, y:F.y + (Math.floor(i / F.cols) + .5) * F.p, h:F.p * .94 });
  function blockIn(b, n, o){
    o = o || {}; let best = null; const cs = o.cols ? [o.cols] : [...Array(n).keys()].map(i => i + 1);
    cs.forEach(c => { const r = Math.ceil(n / c), p = Math.min(b.w / c, b.h / r, o.max || 1e9); if(!best || p > best.p + 1e-6) best = { cols:c, rows:r, p }; });
    const w = best.cols * best.p, h = best.rows * best.p; return Object.assign(best, { n, w, h, x:o.left ? b.x : b.x + (b.w - w) / 2, y:o.top ? b.y : b.y + (b.h - h) / 2 });
  }
  /* people walk: a small bob on the way, and those nearer the front leave first */
  const late = (e, i, n, lag) => ease(clamp((e - (n > 1 ? i / (n - 1) : 0) * lag) / (1 - lag), 0, 1));
  function walk(a, b, t){ const d = Math.hypot(b.x - a.x, b.y - a.y), h = lerp(a.h, b.h, t); return { x:lerp(a.x, b.x, t), y:lerp(a.y, b.y, t) - (t > 0 && t < 1 && d > h ? Math.abs(Math.sin(t * Math.PI * clamp(d / h / 1.6, 1, 9))) * h * .1 : 0), h }; }

  /* ---------------- the tree ----------------
     o = { lab: room for the words beside the ends, pw: how wide a number is, gap: the least a branch may be (all in units of the text), minH: the least room for one end, max: the most room for one person } */
  function treeG(b, sizes, o){
    const u = G.u, m = sizes.length - 1, L = sizes[m], lab = o.lab * u, pw = o.pw * u, gap = o.gap * u, g1 = u * (o.g1 == null ? .55 : o.g1), g2 = u * (o.g2 == null ? 1.3 : o.g2), minH = u * (o.minH || 2), wA = Math.max(u * 4, b.w - lab - m * (pw + gap)), nG = L.length, gaps = [...Array(nG - 1).keys()].map(i => i % 2 ? g2 : g1), gT = gaps.reduce((a, x) => a + x, 0);
    let best = null; for(let c = 2; c <= 16; c++){ let lo = 2, hi = Math.min(wA / c, u * (o.max || 1.7)); const need = p => L.reduce((a, n) => a + Math.max(Math.ceil(n / c) * p, minH), 0) + gT; if(need(lo) > b.h) continue; if(need(hi) > b.h) for(let i = 0; i < 22; i++){ const q = (lo + hi) / 2; if(need(q) > b.h) hi = q; else lo = q; } else lo = hi; if(!best || lo > best.p + .05) best = { cols:c, p:lo }; }
    if(!best) best = { cols:10, p:Math.max(4, b.h / 30) };
    const { cols, p } = best, wL = cols * p, spare = Math.max(0, b.w - lab - wL - m * (pw + gap)), gp = gap + Math.min(spare / m, u * 3.4), x0 = b.x + Math.max(0, b.w - lab - wL - m * (pw + gp)) / 2, H = L.map(n => Math.max(Math.ceil(n / cols) * p, minH)), tot = H.reduce((a, h) => a + h, 0) + gT; let y = b.y + Math.max(0, (b.h - tot) / 2);
    const xL = x0 + m * (pw + gp), leaf = L.map((n, i) => { const r = Math.ceil(n / cols), F = { n, cols, p, x:xL, w:wL, h:H[i], top:y, cy:y + H[i] / 2, y:y + (H[i] - r * p) / 2, bot:y + H[i] }; y += H[i] + (gaps[i] || 0); return F; });
    const node = []; for(let l = m - 1; l >= 0; l--){ const kids = l === m - 1 ? leaf : node[l + 1]; node[l] = sizes[l].map((n, i) => ({ n, w:pw, h:u * 1.75, x:x0 + l * (pw + gp), cy:(kids[2 * i].cy + kids[2 * i + 1].cy) / 2, top:kids[2 * i].top, bot:kids[2 * i + 1].bot })); }
    return { p, cols, node, leaf, gp, xLab:xL + wL + u * .5, right:xL + wL + lab, x0, m };
  }
  /* people waiting beside a number on the tree, in the room their two branches will need */
  function waitB(T, nd, right){ const u = G.u, x = nd.x + nd.w + u * .45, h = nd.bot - nd.top, w = right - x; let c = 1; while(c < 40 && (Math.ceil(nd.n / c) * T.p > h || Math.ceil(nd.n / c) > c * 1.15) && (c + 1) * T.p <= w) c++; const r = Math.ceil(nd.n / c), H = r * T.p; return { n:nd.n, cols:c, p:T.p, x, y:Math.max(nd.top, Math.min(nd.bot - H, nd.cy - H / 2)), w:c * T.p, h:H }; }
  function pillS(sp, key, nd, t, o){ o = o || {}; const u = G.u, c = o.c || COL.line, fs = o.fs || u * 1.02; sp.push(rawS(key + "r", `<rect x="${f1(nd.x)}" y="${f1(nd.cy - nd.h / 2)}" width="${f1(nd.w)}" height="${f1(nd.h)}" rx="${f1(nd.h * .34)}" fill="${o.f || "#fff"}" stroke="${c}" stroke-width="2"/>`, { z:2, o:o.o })); sp.push(txS(key + "t", nd.x + nd.w / 2, nd.cy + fs * .35, t, { fs, c, fix:true, own:true, halo:false, o:o.o })); }
  /* a branch grows from its number to its end; on = a branch where the go came off */
  function branchS(sp, key, a, b, t, o){ o = o || {}; if(t <= 0) return; const p = [a.x + a.w, a.cy], q = [b.x - G.u * (o.short == null ? .3 : o.short), b.cy]; sp.push(lnS(key, p, lerp2(p, q, t), o.c || COL.soft, { sw:o.sw || 2.6, z:0, o:o.o, dash:o.dash })); }
  const midB = (a, b, t, short) => lerp2([a.x + a.w, a.cy], [b.x - G.u * (short == null ? .3 : short), b.cy], t == null ? .5 : t);

  /* ---------------- the square: across for the first go, down for the second ---------------- */
  function squareG(b, C, R, o){ o = o || {}; const u = G.u, L = u * (o.left == null ? 4.6 : o.left), T = u * (o.top == null ? 2.9 : o.top), p = Math.min((b.w - L - u * .4) / C, (b.h - T - u * (o.bot == null ? .4 : o.bot)) / R), w = C * p, h = R * p; return { rt:b.x + b.w, p, C, R, w, h, x:b.x + L + (b.w - L - u * .4 - w) / 2, y:b.y + T + Math.max(0, (b.h - T - u * (o.bot == null ? .4 : o.bot) - h) / 2) }; }
  /* a bracket: along the top (dir "t") or down the left (dir "l"), from a to b, with words */
  function braceS(sp, key, dir, at, a, b, o){
    const u = G.u, g = u * .42, c = o.c || COL.line, r = Math.min(g, (b - a) / 2); if(b - a < 2) return;
    const d = dir === "t" ? `M${f1(a + 1)} ${f1(at)}v${f1(-r)}H${f1(b - 1)}v${f1(r)}` : `M${f1(at)} ${f1(a + 1)}h${f1(-r)}V${f1(b - 1)}h${f1(r)}`; sp.push(rawS(key, `<path d="${d}" fill="none" stroke="${c}" stroke-width="2.4" stroke-linejoin="round"/>`, { z:1, o:o.o }));
  }


  /* ================= chance/play.js: trying it by hand, and could it be luck? (the Probability series) =================
     After crowd.js. Two Shots has its own copies of some of these, so don't include this file there.
       got(k, id) from 0 to 1: how far the answer to question id has moved in on step k (1 on every later step)
       goRun(kind, from, m, o) m goes one after another, the first being number `from`; o = { one: how long a single go takes, gap, len: for many } → S.run · runOf(kind) that run while it plays · stopRun()
       trayP(box, caps, words, colours, o) trays side by side that hold pairs or people: o = { k: how wide one is for its height, max } · inP(F, i) where number i sits · trayS draws them
       binP(N, p) the exact chance of 0, 1, … N · farW(share) how often luck does that, in words
     ================= */
  const got = (k, id) => { const i = IDX[id]; return i == null || k < i ? 0 : k === i ? rv(k, id) : k === i + 1 && S.votes[id] == null ? ease(seg(G.e, 0, .4)) : 1; };
  const stopRun = () => { if(S.run && S.run.f) S.run = null; }, runOf = kind => S.run && S.run.kind === kind ? S.run : null;
  function goRun(kind, from, m, o){
    if(reduceMotion){ draw(); return; } const one = m === 1, gap = one ? 0 : Math.min(o.gap, (o.all || 1e9) / m), len = one ? o.one : o.len;
    S.run = { kind, t:0, from, m, one, gap, len, shown:from, f(dt){ this.t += dt; this.shown = from + (one ? (this.t >= len ? 1 : 0) : clamp(Math.floor((this.t - len) / gap) + 1, 0, m)); return this.t < len + gap * (m - 1); } }; wake();
  }
  { const rs0 = runStep; runStep = dt => { const r = S.run; return r && r.f ? r.f(dt) : rs0(dt); }; }
  const ppl = n => n === 1 ? "person" : "people";
  function trayP(b, caps, words, cols, o){
    o = o || {}; const u = G.u, n = caps.length, g = u * (o.g || .7), w = (b.w - g * (n - 1)) / n, k = o.k || 1, W = w - u * .5, H = b.h - u * .45; let p = Math.min(o.max || u * 1.7, H, W / k);
    caps.forEach(c => { let q = p; for(let i = 0; i < 200; i++){ const m = Math.max(1, Math.floor(W / (q * k) + 1e-6)); if(Math.ceil(c / m) * q <= H) break; q *= .97; } p = Math.min(p, q); });
    return words.map((word, i) => { const m = Math.max(1, Math.floor(W / (p * k) + 1e-6)), x = b.x + i * (w + g); return { x, y:b.y, w, h:b.h, i, word, c:cols[i], p, k, cols:m, x0:x + (w - m * p * k) / 2, yb:b.y + b.h - u * .22 }; });
  }
  const inP = (F, i) => ({ x:F.x0 + (i % F.cols + .5) * F.p * F.k, y:F.yb - (Math.floor(i / F.cols) + .5) * F.p, h:F.p * .9 });
  function trayS(sp, key, F, n, o){
    o = o || {}; const u = G.u; F.forEach((f, i) => { sp.push(rawS(key + i, `<path d="M${f1(f.x)} ${f1(f.y)}V${f1(f.y + f.h - 6)}a6 6 0 0 0 6 6H${f1(f.x + f.w - 6)}a6 6 0 0 0 6 -6V${f1(f.y)}" fill="${o.f ? o.f[i] : "#f8fafc"}" stroke="${f.c}" stroke-width="2.4" stroke-linecap="round"/>`, { z:0, o:o.o })); sp.push(txS(key + "w" + i, f.x + f.w / 2, f.y + f.h + u * 1.15, f.word, { cls:"ui", fs:Math.min(ft(.86), f.w / txW(f.word, 1, "ui")), c:f.c, fix:true, own:true, o:o.o })); if(n) sp.push(txS(key + "n" + i, f.x + f.w / 2, f.y - u * .4, vs(n[i]), { fs:u * 1.2, c:f.c, fix:true, own:true, cnt:true, o:o.o })); });
  }
  function binP(N, p){ const o = [Math.pow(1 - p, N)]; for(let k = 1; k <= N; k++) o.push(p >= 1 ? 0 : o[k - 1] * (N - k + 1) / k * p / (1 - p)); return o; }
  const farW = f => f >= .2 ? "often" : f >= .05 ? "sometimes" : "rarely", in100 = f => { const c = Math.round(f * 100); return c >= 95 ? "Nearly all of the pretend classes have" : f < .01 ? "Fewer than 1 in 100 pretend classes have" : `About ${c} in 100 pretend classes have`; };


  /* ================= chance/share.js: small helpers that every later tool in the Probability series needs =================
     After chance.js, crowd.js, luck.js and play.js. At Least One has its own older copies of most of these, so don't include this file there.
     The tool has set LIVE0 = { tab: () => what its Explore step starts with }.
       cU(n, d) a chance as it is counted, 4/6 and not 2/3 · p1n / p1c / p1e a percentage, exact or to one decimal place with “about” or ≈ · cP a chance and its percentage
       needLive() what the hands-on steps and Explore keep for this question · nextCh(L, list) another challenge · kn, kOf, plural, gosW (3 goes), goesW (three goes), powH counts, words and powers
       gridF(box, M, o) a graph with a whole number across and a chance up the side · axesG(sp, F, across, up) its axes · tagG a label beside a point that stays on the graph
       runS(sp, key, F, list, o) the share so far after each go, as a line that settles · barsF(box, lo, hi, top) and barsS2 how many goes gave each number, as columns
     ================= */
  const cU = (n, d) => S.set.form === "f" || !ends10(rat(n, d)) ? FR(n, d) : cH(rat(n, d));
  const exact1 = p => isInt(r6((p.v == null ? p : p.v) * 1e4)), p1n = p => `${vs((p.v == null ? p : p.v) * 100, exact1(p) ? 2 : 1)}%`, p1c = p => `${exact1(p) ? "" : "about "}${p1n(p)}`, p1e = p => `${exact1(p) ? "=" : "≈"} ${p1n(p)}`;
  const p0n = p => `${vs((p.v == null ? p : p.v) * 100, 0)}%`;
  const cP = p => formOf(p) === "p" ? cH(p) : `${cH(p)} ${p1e(p)}`;
  const needLive = () => { const L = S.live; if(L && L.key === qKey) return L; return S.live = Object.assign({ key:qKey }, LIVE0[S.q.tab]()); };
  /* a count, written 1,000 and not 1000 · kOf(16, 1000) “16 of 1,000” */
  const kn = n => n >= 1000 ? String(Math.round(n)).replace(/\B(?=(\d{3})+$)/g, ",") : vs(n), kOf = (n, N) => `<span class="nw">${kn(n)} of ${kn(N)}</span>`;
  const plural = (n, w) => `${kn(n)} ${w}${n === 1 ? "" : "s"}`, gosW = n => `${kn(n)} go${n === 1 ? "" : "es"}`, goesW = n => `${wN(n)} go${n === 1 ? "" : "es"}`;
  function nextCh(L, C){ const was = L.ch ? L.ch.h : "", a = shuffle(C).filter(c => c.h !== was && !c.ok(L) && (!c.lvl || c.lvl.includes(S.set.lvl))); L.ch = a[0] || null; }
  const powH = (a, n) => n === 1 ? a : /class="fr"/.test(a) ? `<span class="nw pwf"><i class="bp">(</i>${a}<i class="bp">)</i><sup>${n}</sup></span>` : `<span class="nw">${a}<sup>${n}</sup></span>`;
  /* a sum: how many of n goes come off, exactly k, or at least k */
  const atLeast = (n, p, k) => binP(n, p).reduce((a, v, i) => a + (i >= k ? v : 0), 0);

  /* ---------------- a graph: a number of goes across, a chance up the side ---------------- */
  function gridF(b, M, o){ o = o || {}; const u = G.u, l = u * 3.7, x = b.x + l, w = b.w - l - u * .9, y = b.y + b.h - u * 3, h = b.h - u * 4.7; return { M, x, w, y, h, X:n => x + w * n / M, Y:p => y - h * p, N:px => clamp(Math.round((px - x) / w * M), o.lo == null ? 0 : o.lo, M) }; }
  function axesG(sp, F, xl, yl, o){
    o = o || {}; const u = G.u, L = [], X = []; let s = ""; [0, .25, .5, .75, 1].forEach(v => { s += `<line x1="${f1(F.x)}" y1="${f1(F.Y(v))}" x2="${f1(F.x + F.w)}" y2="${f1(F.Y(v))}" stroke="#e2e8f0" stroke-width="1.4"/>`; L.push({ x:F.x - u * .5, y:F.Y(v) + u * .3, h:S.set.form === "d" ? vs(v) : `${v * 100}%`, a:"end" }); });
    const st = F.M <= 12 ? (F.w / F.M < u * 1.1 ? 2 : 1) : niceT(F.M, Math.max(3, Math.floor(F.w / (u * 3.4)))); for(let n = 0; n <= F.M + 1e-9; n += st) X.push({ x:F.X(n), y:F.y + u * 1.25, h:kn(n), a:"middle" }); s += `<path d="M${f1(F.x)} ${f1(F.y - F.h)}V${f1(F.y)}H${f1(F.x + F.w)}" fill="none" stroke="${COL.line}" stroke-width="2.4"/>`;
    const fw = (t, k, w) => Math.min(ft(k), w / txW(t, 1, "ui")); sp.push(rawS("ax", s, { z:0, o:o.o }), { t:"nums", k:"axl", list:L, fs:u * .82, o:o.o == null ? 1 : o.o, z:1 }, { t:"nums", k:"axm", list:X, fs:u * .82, o:o.o == null ? 1 : o.o, z:1 }, txS("axr", F.x + F.w / 2, F.y + u * 2.65, xl, { cls:"ui", fs:fw(xl, .9, F.w + u * 4), c:COL.muted, fix:true, own:true, o:o.o }), txS("axy", F.x - u * 2.4, F.y - F.h - u * .75, yl, { a:"start", cls:"ui", fs:fw(yl, .9, F.w + u * 3), c:COL.muted, fix:true, own:true, o:o.o }));
  }
  function tagG(sp, key, F, x, y, t, c, up){ const u = G.u, fs = ft(.98), w = txW(t, fs, "ui") + u * .9, h = u * 1.65, X = clamp(x, F.x + w / 2 + 4, F.x + F.w - w / 2 - 2); let Y = up ? y - u * 1.7 : y + u * 1.7; Y = clamp(Y, F.y - F.h + h / 2 + 2, F.y - h / 2 - 3); sp.push(rawS(key + "r", `<rect x="${f1(X - w / 2)}" y="${f1(Y - h / 2)}" width="${f1(w)}" height="${f1(h)}" rx="${f1(u * .45)}" fill="#fff" stroke="${c}" stroke-width="2"/>`, { z:4 }), txS(key, X, Y + fs * .35, t, { cls:"ui", fs, c, fix:true, own:true, halo:false, z:5 })); }
  /* a dashed line right across a graph */
  const lineG = (sp, key, F, p, c, o) => sp.push(rawS(key, `<line x1="${f1(F.x)}" y1="${f1(F.Y(p))}" x2="${f1(F.x + F.w)}" y2="${f1(F.Y(p))}" stroke="${c}" stroke-width="3" stroke-dasharray="8 5"/>`, { z:2, o }));
  /* L: 1 or 0 for each go; n of them are shown */
  function runS(sp, key, F, L, n, o){
    o = o || {}; let c = 0, d = "", s = ""; const st = Math.max(1, Math.ceil(n / 240)); for(let i = 1; i <= n; i++){ c += L[i - 1]; if(i <= 20 || i % st === 0 || i === n) d += `${d ? "L" : "M"}${f1(F.X(i))} ${f1(F.Y(c / i))}`; if(n <= 40) s += `<circle cx="${f1(F.X(i))}" cy="${f1(F.Y(c / i))}" r="${f1(Math.max(2.6, G.u * .2))}"/>`; }
    if(d) sp.push(rawS(key, `<path d="${d}" fill="none" stroke="${o.c || "#2563eb"}" stroke-width="3" stroke-linejoin="round"/><g fill="${o.c || "#2563eb"}">${s}</g><circle cx="${f1(F.X(n))}" cy="${f1(F.Y(c / n))}" r="${f1(G.u * .34)}" fill="${o.c || "#2563eb"}" stroke="#fff" stroke-width="2"/>`, { z:3, o:o.o })); return n ? c / n : 0;
  }
  /* ---------------- columns: how many goes gave each number ---------------- */
  function barsF(b, lo, hi, top){ const u = G.u, w = b.w / (hi - lo + 1), y = b.y + b.h - u * 2.9, h = y - b.y - u * .4; return { lo, hi, w, y, h, top, X:v => b.x + (v - lo + .5) * w, H:c => h * c / top, x:b.x, W:b.w }; }
  /* C: Map from a number to how many; o = { on(v): is it picked out?, t from 0 to 1, xl words under the axis } */
  function barsS2(sp, key, F, C, o){
    const u = G.u, t = o.t == null ? 1 : o.t, L = []; let s = ""; C.forEach((c, v) => { if(v > F.hi || v < F.lo) return; const on = o.on && o.on(v), h = F.H(c) * t; if(h > .2) s += `<rect x="${f1(F.X(v) - F.w * .43)}" y="${f1(F.y - h)}" width="${f1(F.w * .86)}" height="${f1(h)}" fill="${on ? mixC("#93c5fd", o.onC || "#4ade80", o.m == null ? 1 : o.m) : o.c || "#93c5fd"}" stroke="${on ? mixC("#2563eb", o.onE || COL.ans, o.m == null ? 1 : o.m) : o.e || "#2563eb"}" stroke-width="${F.w > 9 ? 1.2 : .5}"/>`; });
    s += `<line x1="${f1(F.x)}" y1="${f1(F.y)}" x2="${f1(F.x + F.W)}" y2="${f1(F.y)}" stroke="${COL.line}" stroke-width="2.4"/>`; const st = Math.max(1, niceT(F.hi - F.lo + 1, Math.max(3, Math.floor(F.W / (u * 2.4))))); for(let v = Math.ceil(F.lo / st) * st; v <= F.hi; v += st) L.push({ x:F.X(v), y:F.y + u * 1.15, h:vs(v), a:"middle" });
    sp.push(rawS(key, s, { z:1, o:o.o }), { t:"nums", k:key + "n", list:L, fs:o.nf || u * .84, o:o.o == null ? 1 : o.o, z:1 }); if(o.xl) sp.push(txS(key + "l", F.x + F.W / 2, F.y + u * 2.5, o.xl, { cls:"ui", fs:Math.min(ft(.9), F.W / txW(o.xl, 1, "ui")), c:COL.muted, fix:true, own:true, o:o.o }));
  }
  const countM = L => { const m = new Map(); L.forEach(v => m.set(v, (m.get(v) || 0) + 1)); return m; }, meanL = L => L.length ? L.reduce((a, v) => a + v, 0) / L.length : 0;
  /* a small triangle under an axis, pointing at a value */
  const pinS2 = (sp, key, x, y, t, c, o) => { const u = G.u; o = o || {}; sp.push(rawS(key, `<path d="M${f1(x)} ${f1(y)}l${f1(u * .5)} ${f1(u * .8)}h${f1(-u)}z" fill="${c}"/>`, { z:4, o:o.o })); if(t) sp.push(txS(key + "t", o.tx == null ? x : o.tx, y + u * 1.75, t, { cls:"ui", fs:ft(.95), c, fix:true, own:true, o:o.o, cnt:true })); };


  /* ================= chance/things.js: the things at the fair, drawn as SVG (the Probability series) =================
     After stage.js. Each one is a string of SVG with its middle at (x, y); s is its size. All drawn here: nothing copies a real product, coin or brand.
       hoopH, binH, ringsH the three targets (TARGET[kind]; the ball goes in at goIn[kind]) · standT(kind, x, ground, height) where to draw one that stands on the ground → { x, y, s, w } · ballH(kind, x, y, r, turn) · stallH a stall with an awning and a sign · signH a price sign
       coinH(x, y, r, "H") · dieH(x, y, s, 1 to 6) · spinH(x, y, r, [labels], [colours], turn)
     ================= */
  const inkS = "#334155";
  const hoopH = (x, y, s) => { const w = s * .46, r = s * .2; let n = ""; for(let i = 0; i <= 4; i++){ const a = -1 + i / 2; n += `M${f1(x + a * r)} ${f1(y + s * .12)}L${f1(x + a * r * .56)} ${f1(y + s * .42)}`; } n += `M${f1(x - r * .85)} ${f1(y + s * .22)}Q${f1(x)} ${f1(y + s * .27)} ${f1(x + r * .85)} ${f1(y + s * .22)}M${f1(x - r * .7)} ${f1(y + s * .32)}Q${f1(x)} ${f1(y + s * .37)} ${f1(x + r * .7)} ${f1(y + s * .32)}`;
    return `<rect x="${f1(x - s * .035)}" y="${f1(y)}" width="${f1(s * .07)}" height="${f1(s * .98)}" rx="3" fill="#cbd5e1"/><rect x="${f1(x - w)}" y="${f1(y - s * .46)}" width="${f1(w * 2)}" height="${f1(s * .56)}" rx="${f1(s * .04)}" fill="#fff" stroke="${inkS}" stroke-width="${f1(Math.max(1.6, s * .022))}"/><rect x="${f1(x - s * .13)}" y="${f1(y - s * .2)}" width="${f1(s * .26)}" height="${f1(s * .22)}" fill="none" stroke="#f97316" stroke-width="${f1(Math.max(1.4, s * .018))}"/><path d="${n}" fill="none" stroke="#64748b" stroke-width="${f1(Math.max(1.1, s * .013))}"/><ellipse cx="${f1(x)}" cy="${f1(y + s * .11)}" rx="${f1(r)}" ry="${f1(s * .045)}" fill="none" stroke="#ea580c" stroke-width="${f1(Math.max(2, s * .03))}"/>`; };
  const binH = (x, y, s) => { const a = s * .26, b = s * .19, t = y + s * .08, h = s * .52; let n = ""; [-.5, 0, .5].forEach(k => { n += `M${f1(x + a * k * 1.1)} ${f1(t + s * .08)}L${f1(x + b * k * 1.1)} ${f1(t + h - s * .05)}`; }); return `<path d="M${f1(x - a)} ${f1(t)}L${f1(x - b)} ${f1(t + h)}Q${f1(x)} ${f1(t + h + s * .05)} ${f1(x + b)} ${f1(t + h)}L${f1(x + a)} ${f1(t)}Z" fill="#64748b" stroke="${inkS}" stroke-width="${f1(Math.max(1.6, s * .02))}" stroke-linejoin="round"/><path d="${n}" stroke="#94a3b8" stroke-width="${f1(Math.max(1.4, s * .02))}" fill="none"/><ellipse cx="${f1(x)}" cy="${f1(t)}" rx="${f1(a)}" ry="${f1(s * .06)}" fill="#1e293b" stroke="${inkS}" stroke-width="${f1(Math.max(1.6, s * .022))}"/>`; };
  const ringsH = (x, y, s) => `<path d="M${f1(x - s * .035)} ${f1(y - s * .1)}V${f1(y + s * .1)}Q${f1(x - s * .13)} ${f1(y + s * .18)} ${f1(x - s * .13)} ${f1(y + s * .3)}V${f1(y + s * .58)}Q${f1(x)} ${f1(y + s * .64)} ${f1(x + s * .13)} ${f1(y + s * .58)}V${f1(y + s * .3)}Q${f1(x + s * .13)} ${f1(y + s * .18)} ${f1(x + s * .035)} ${f1(y + s * .1)}V${f1(y - s * .1)}Z" fill="#86efac" stroke="#15803d" stroke-width="${f1(Math.max(1.6, s * .022))}" stroke-linejoin="round"/><rect x="${f1(x - s * .13)}" y="${f1(y + s * .34)}" width="${f1(s * .26)}" height="${f1(s * .15)}" fill="#fff" stroke="#15803d" stroke-width="${f1(Math.max(1, s * .012))}"/><rect x="${f1(x - s * .34)}" y="${f1(y + s * .6)}" width="${f1(s * .68)}" height="${f1(s * .07)}" rx="3" fill="#a16207"/>`;
  /* how far each one reaches above and below its middle; standT puts one on the ground at gy, h tall */
  const REACH = { hoop:[.48, .98], bin:[0, .63], ring:[.12, .68] }, standT = (kind, x, gy, h) => { const [a, b] = REACH[kind], s = h / (a + b); return { x, y:gy - b * s, s, w:s * (kind === "hoop" ? .92 : kind === "bin" ? .54 : .7) }; };
  const TARGET = { hoop:hoopH, bin:binH, ring:ringsH }, goIn = { hoop:[0, .11, .5], bin:[0, .08, .5], ring:[0, -.1, .44] };
  function ballH(kind, x, y, r, turn){
    const g = `<g transform="translate(${f1(x)} ${f1(y)}) rotate(${f1(turn || 0)})">`;
    if(kind === "hoop") return `${g}<circle r="${f1(r)}" fill="#fb923c" stroke="#9a3412" stroke-width="${f1(Math.max(1.2, r * .11))}"/><path d="M${f1(-r)} 0H${f1(r)}M0 ${f1(-r)}V${f1(r)}M${f1(-r * .72)} ${f1(-r * .7)}Q${f1(-r * .1)} 0 ${f1(-r * .72)} ${f1(r * .7)}M${f1(r * .72)} ${f1(-r * .7)}Q${f1(r * .1)} 0 ${f1(r * .72)} ${f1(r * .7)}" fill="none" stroke="#9a3412" stroke-width="${f1(Math.max(1, r * .1))}"/></g>`;
    if(kind === "ring") return `${g}<ellipse rx="${f1(r * 1.35)}" ry="${f1(r * .5)}" fill="none" stroke="#dc2626" stroke-width="${f1(Math.max(2.4, r * .34))}"/></g>`;
    const P = [1, .82, .97, .8, 1, .86, .95, .78, 1, .84].map((k, i) => { const a = i / 10 * 2 * Math.PI; return `${f1(k * r * Math.cos(a))} ${f1(k * r * Math.sin(a))}`; }).join("L"); return `${g}<path d="M${P}Z" fill="#f1f5f9" stroke="#64748b" stroke-width="${f1(Math.max(1.1, r * .1))}" stroke-linejoin="round"/><path d="M${f1(-r * .5)} ${f1(-r * .2)}L${f1(0)} ${f1(r * .1)}L${f1(r * .5)} ${f1(-r * .35)}M0 ${f1(r * .1)}L${f1(-r * .1)} ${f1(r * .6)}" fill="none" stroke="#94a3b8" stroke-width="${f1(Math.max(1, r * .08))}"/></g>`;
  }
  /* a stall: x, y the top left; w wide, h tall; c the colour of the awning */
  function stallH(x, y, w, h, c, pale){
    const n = 7, a = w / n, t = h * .24, sw = Math.max(1.6, h * .012); let s = `<rect x="${f1(x + w * .06)}" y="${f1(y + t * .8)}" width="${f1(w * .035)}" height="${f1(h - t * .8)}" fill="#94a3b8"/><rect x="${f1(x + w * .905)}" y="${f1(y + t * .8)}" width="${f1(w * .035)}" height="${f1(h - t * .8)}" fill="#94a3b8"/><rect x="${f1(x + w * .02)}" y="${f1(y + h * .7)}" width="${f1(w * .96)}" height="${f1(h * .3)}" rx="4" fill="${pale}" stroke="${c}" stroke-width="${f1(sw)}"/><rect x="${f1(x - w * .01)}" y="${f1(y + h * .66)}" width="${f1(w * 1.02)}" height="${f1(h * .065)}" rx="3" fill="${c}"/>`;
    for(let i = 0; i < n; i++){ const X = x + i * a, f = i % 2 ? "#ffffff" : c; s += `<path d="M${f1(X + a * .5 - (a * .5) * .86 + (x + w / 2 - X - a / 2) * .06)} ${f1(y)}H${f1(X + a * .5 + (a * .5) * .86 + (x + w / 2 - X - a / 2) * .06)}L${f1(X + a)} ${f1(y + t)}a${f1(a / 2)} ${f1(t * .34)} 0 0 1 ${f1(-a)} 0Z" fill="${f}" stroke="${c}" stroke-width="${f1(sw)}" stroke-linejoin="round"/>`; }
    return s;
  }
  const coinH = (x, y, r, t) => `<circle cx="${f1(x)}" cy="${f1(y)}" r="${f1(r)}" fill="${t === "H" ? "#fde68a" : "#e2e8f0"}" stroke="${t === "H" ? "#b45309" : "#475569"}" stroke-width="${f1(Math.max(1.4, r * .1))}"/><circle cx="${f1(x)}" cy="${f1(y)}" r="${f1(r * .8)}" fill="none" stroke="${t === "H" ? "#d97706" : "#94a3b8"}" stroke-width="${f1(Math.max(.8, r * .04))}"/><text x="${f1(x)}" y="${f1(y + r * .36)}" font-size="${f1(r * 1.05)}" text-anchor="middle" class="ui" fill="${t === "H" ? "#92400e" : "#334155"}">${t}</text>`;
  const PIP = { 1:[[0, 0]], 2:[[-1, -1], [1, 1]], 3:[[-1, -1], [0, 0], [1, 1]], 4:[[-1, -1], [1, -1], [-1, 1], [1, 1]], 5:[[-1, -1], [1, -1], [0, 0], [-1, 1], [1, 1]], 6:[[-1, -1], [1, -1], [-1, 0], [1, 0], [-1, 1], [1, 1]] };
  const dieH = (x, y, s, n, c, turn) => `<g transform="translate(${f1(x)} ${f1(y)})${turn ? ` rotate(${f1(turn)})` : ""}"><rect x="${f1(-s / 2)}" y="${f1(-s / 2)}" width="${f1(s)}" height="${f1(s)}" rx="${f1(s * .2)}" fill="#fff" stroke="${c || inkS}" stroke-width="${f1(Math.max(1.4, s * .06))}"/>${(PIP[n] || []).map(p => `<circle cx="${f1(p[0] * s * .26)}" cy="${f1(p[1] * s * .26)}" r="${f1(s * .092)}" fill="${c || inkS}"/>`).join("")}</g>`;
  function spinH(x, y, r, L, F, turn){
    const n = L.length, A = i => (i / n * 2 - .5) * Math.PI; let s = ""; for(let i = 0; i < n; i++){ const a = A(i), b = A(i + 1), m = (a + b) / 2; s += `<path d="M${f1(x)} ${f1(y)}L${f1(x + r * Math.cos(a))} ${f1(y + r * Math.sin(a))}A${f1(r)} ${f1(r)} 0 ${b - a > Math.PI ? 1 : 0} 1 ${f1(x + r * Math.cos(b))} ${f1(y + r * Math.sin(b))}Z" fill="${F[i % F.length]}" stroke="#fff" stroke-width="${f1(Math.max(1.4, r * .04))}"/><text x="${f1(x + r * .62 * Math.cos(m))}" y="${f1(y + r * .62 * Math.sin(m) + r * .14)}" font-size="${f1(r * .4)}" text-anchor="middle" class="ui" fill="#0f172a">${esc(L[i])}</text>`; }
    if(turn != null){ const q = (turn - 90) * Math.PI / 180, ex = x + r * .92 * Math.cos(q), ey = y + r * .92 * Math.sin(q), nx = -Math.sin(q) * r * .07, ny = Math.cos(q) * r * .07; s += `<path d="M${f1(ex)} ${f1(ey)}L${f1(x + nx)} ${f1(y + ny)}L${f1(x - nx)} ${f1(y - ny)}Z" fill="#0f172a"/><circle cx="${f1(x)}" cy="${f1(y)}" r="${f1(r * .1)}" fill="#0f172a"/>`; }
    return s;
  }


  /* ================= chance/luck.js: what many goes look like (the Probability series) =================
     After chance.js. One dot is one day, or one pretend class, so students see the spread as well as the average.
       dotsF(box, [lists of values], o) the scale for one or more dot plots: { lo, hi, bin, X(v), d, cols }. o = { h: room for the dots, step: the gap between two possible values, at: [where each list starts counting], lo, hi: always on the scale, fixed: exactly lo to hi }
       dotsS(sp, key, F, values, o) the dots, side by side when there are many of the same value; a row that isn’t full is centred on its value. o = { y the line they stand on, at, t how many have landed (0 to 1), c colour }
       axisS(sp, key, F, y, o) the line under them, o = { lab(v), tick } · niceT(span, n) a round number to count in
     ================= */
  function niceT(span, n){ const r = span / Math.max(1, n), p = Math.pow(10, Math.floor(Math.log10(r))), m = r / p; return (m <= 1 ? 1 : m <= 2 ? 2 : m <= 2.5 && p >= 10 ? 2.5 : m <= 5 ? 5 : 10) * p; }
  function dotsF(b, lists, o){
    const all = [].concat(...lists, o.lo == null ? [] : [o.lo], o.hi == null ? [] : [o.hi]), l0 = o.fixed ? o.lo : Math.min(...all), h0 = o.fixed ? o.hi : Math.max(...all), pad = o.fixed ? 0 : Math.max((h0 - l0) * .04, (o.step || 0) * .8, 1e-6), lo = l0 - pad, hi = h0 + pad, sc = b.w / (hi - lo), X = v => b.x + (v - lo) * sc, s0 = o.step || niceT(hi - lo, 50); let bin = s0; while(bin * sc < 6) bin += s0;
    const top = Math.max(1, ...lists.map((L, i) => { const m = new Map(); let t = 0; L.forEach(v => { const q = Math.round((v - (o.at ? o.at[i] : 0)) / bin), n = (m.get(q) || 0) + 1; m.set(q, n); t = Math.max(t, n); }); return t; })), w = bin * sc * .9; let d = Math.min(w, G.u * .95), cols = 1; for(let i = 0; i < 200 && d > 2; i++){ cols = Math.max(1, Math.floor(w / d + 1e-6)); if(Math.ceil(top / cols) * d <= o.h) break; d *= .97; }
    return { lo, hi, bin, X, d, cols };
  }
  function dotsS(sp, key, F, L, o){
    const n = L.length, t = o.t == null ? 1 : o.t, m = new Map(), all = new Map(), at = o.at || 0, B = L.map(v => Math.round((v - at) / F.bin)); B.forEach(q => all.set(q, (all.get(q) || 0) + 1)); let s = ""; for(let i = 0; i < n; i++){ const a = clamp(t * (n + 14) / 14 - i / 14, 0, 1); if(a <= 0) break; const q = B[i], h = m.get(q) || 0, c = Math.min(F.cols, all.get(q) - h + h % F.cols); m.set(q, h + 1); s += `<circle cx="${f1(clamp(F.X(at + q * F.bin), F.X(F.lo), F.X(F.hi)) + (h % F.cols - (c - 1) / 2) * F.d)}" cy="${f1(o.y - (Math.floor(h / F.cols) + .5) * F.d - (1 - a) * (1 - a) * G.u * 4)}" r="${f1(F.d * .45)}" opacity="${Math.min(1, a * 2).toFixed(2)}"/>`; }
    sp.push(rawS(key, `<g fill="${o.c}">${s}</g>`, { z:2, o:o.o }));
  }
  function axisS(sp, key, F, y, o){
    const u = G.u, tk = o.tick || niceT(F.hi - F.lo, Math.max(3, Math.floor((F.X(F.hi) - F.X(F.lo)) / (u * 4.4)))); let s = `<line x1="${f1(F.X(F.lo))}" y1="${f1(y)}" x2="${f1(F.X(F.hi))}" y2="${f1(y)}" stroke="${COL.line}" stroke-width="2.4" stroke-linecap="round"/>`; const L = [];
    for(let i = Math.ceil(F.lo / tk - 1e-9); i * tk <= F.hi + 1e-9; i++){ const v = r6(i * tk), x = F.X(v); s += `<line x1="${f1(x)}" y1="${f1(y)}" x2="${f1(x)}" y2="${f1(y + u * .4)}" stroke="${COL.line}" stroke-width="2"/>`; L.push({ x, y:y + u * 1.35, h:o.lab ? o.lab(v) : vs(v), a:"middle" }); }
    sp.push(rawS(key, s, { z:1, o:o.o }), { t:"nums", k:key + "n", list:L, fs:u * .8, o:o.o == null ? 1 : o.o, z:1 });
  }


  /* ================= chance/say.js: what is said, and words in a small place (the Stage 4 Probability series) =================
     After chance.js. The same small helpers are in venn.js, twopics.js and andor.js, for the tools that need all of those: include this file or those, not both.
       bubS(sp, key, box, words, o) the announcer and what is said, in one or two lines · bubH(box) the room it needs (always the same, so nothing under it moves)
       fitW(words, width, size) one line or two, smaller if they have to be → { L, fs, w } · linesS(W, x, y, colour) draws them · lineUp two lines about as long as each other
       inR(r, p, more) is the point in the box? · midY() on a tall narrow board a picture sits nearer the question than the bottom
     ================= */
  function lineUp(t, w1, fs){ const all = txW(t, fs, "ui"); if(all <= w1) return [t]; const W = t.split(" "); let best = null; for(let i = 1; i < W.length; i++){ const a = W.slice(0, i).join(" "), b = W.slice(i).join(" "), m = Math.max(txW(a, fs, "ui"), txW(b, fs, "ui")); if((a.match(/~/g) || []).length % 2) continue; if(!best || m < best[0]) best = [m, [a, b]]; } return best ? best[1] : [t]; }
  const midY = () => G.wide || G.card ? .5 : .2;
  function fitW(t, w, fs, min){ let f = fs, L = lineUp(t, w, f), m = Math.max(...L.map(z => txW(z, f, "ui"))); if(m > w){ f = Math.max(min || (G.card ? 6 : 9.6), f * w / m); L = lineUp(t, w, f); } return { L, fs:f, w:Math.max(...L.map(z => txW(z, f, "ui"))) }; }
  const linesS = (W, x, y, c) => W.L.map((t, j) => oneText(x, y + W.fs * .35 + (j - (W.L.length - 1) / 2) * W.fs * 1.18, t, W.fs, "middle", "ui", c, 1, false)).join("");
  const midR = r => [r.x + r.w / 2, r.y + r.h / 2], inR = (r, p, m) => p[0] >= r.x - (m || 0) && p[0] <= r.x + r.w + (m || 0) && p[1] >= r.y - (m || 0) && p[1] <= r.y + r.h + (m || 0);
  const bubH = b => G.u * (b.w < G.u * 26 ? 4.5 : 3.7);
  function bubS(sp, key, b, t, o){
    o = o || {}; const u = G.u, op = o.o == null ? 1 : o.o, H = o.h || bubH(b), mw = u * 3.1, x = b.x + mw, w = b.w - mw - 2, y = b.y + u * .2, h = H - u * .4, my = y + h * .56, s = u / 16; let fs = ft(1.6), L = lineUp(t, w - u * 1.6, fs), m = Math.max(...L.map(z => txW(z, fs, "ui")));
    while((m > w - u * 1.4 || L.length * fs * 1.25 > h - u * .3) && fs > 9){ fs *= .96; L = lineUp(t, w - u * 1.6, fs); m = Math.max(...L.map(z => txW(z, fs, "ui"))); }
    sp.push(rawS(key + "b", `<path d="M${f1(x + u * .2)} ${f1(my - u * .5)}L${f1(x - u * .55)} ${f1(my)}L${f1(x + u * .2)} ${f1(my + u * .5)}Z" fill="#7c3aed"/><rect x="${f1(x)}" y="${f1(y)}" width="${f1(w)}" height="${f1(h)}" rx="${f1(u * .8)}" fill="#fff" stroke="#7c3aed" stroke-width="2.6"/><path d="M${f1(x + 1.4)} ${f1(my - u * .42)}V${f1(my + u * .42)}" stroke="#fff" stroke-width="3.4"/>
      <g transform="translate(${f1(b.x + u * 1.2)} ${f1(my)}) scale(${(s * 1.12).toFixed(3)})"><path d="M-13 -5H-6L9 -14V14L-6 5H-13Z" fill="#7c3aed" stroke="#4c1d95" stroke-width="1.8" stroke-linejoin="round"/><path d="M-11 6L-8.500 15H-4L-6 6" fill="#a78bfa" stroke="#4c1d95" stroke-width="1.8" stroke-linejoin="round"/><path d="M13 -6Q16 0 13 6" fill="none" stroke="#7c3aed" stroke-width="2.4" stroke-linecap="round"/></g>`, { z:2, o:op }));
    for(let i = 0; i < 2; i++){ const z = L[i]; if(z) sp.push(txS(`${key}t${i}_${t}`, x + w / 2, y + h / 2 + fs * .35 + (L.length > 1 ? (i - .5) * fs * 1.24 : 0), z || "", { cls:"ui", fs, c:COL.ink, fix:true, own:true, halo:false, o:op, fo:[0, .3], fi:[.35, .8] })); }
    return H;
  }


  /* ================= chance/onebar.js: one bar from 0 to 1, shared by all the outcomes (the Stage 4 Probability series) =================
     After chance.js and say.js. Every outcome has a part of the bar, and all the parts together make 1. Slide the parts that are in to the front, and where they end is the chance.
       barF(box, n, o) a bar cut into n equal parts, at the bottom of its box: o = { top: room above it for the chance, h: how thick, bot: room for 0 and 1 under it } (all in units of the text) → F, with X(v) where a chance is
       barS(sp, key, F, P, o) the parts: P = [{ at: place 0 to n − 1 (between two places while it moves), f: colour, c: edge, v: what it says, up: how far it is lifted, z }] · endsB the 0 and 1 under it, impossible and certain
       packB(L) the places when those that are in go first (L = [true, false, …]); the order stays the same otherwise
       markB(sp, key, F, n, d, o) the chance n out of d, above the end of the parts that are in · tgtB a dashed line at a chance to aim for
       ropeF(box) a rope from 0 to 1 to peg cards on · ropeS draws it · pegsS(sp, key, F, C, o) the cards: C = [{ v: where on the rope, w: words, sub: words under them, c: colour, on: picked up }] → the box of each card
     ================= */
  const PBC = { o:["#fef9c3", "#ca8a04"], g:["#4ade80", "#166534"], p:["#c4b5fd", "#6d28d9"], t:["#5eead4", "#0f766e"], d:["#f9a8d4", "#be185d"], w:["#ffffff", "#94a3b8"] };
  function barF(b, n, o){ o = o || {}; const u = G.u, pad = u * .7, h = u * (o.h || 2), y = b.y + b.h - u * (o.bot == null ? 1.7 : o.bot) - h, x = b.x + pad, w = b.w - 2 * pad; return { x, y, w, h, n, pw:w / n, X:v => x + v * w, b }; }
  const barR = o => (o && o.top != null ? o.top : 3) + (o && o.h || 2) + (o && o.bot != null ? o.bot : 1.7);   /* the room a bar needs, in units of the text */
  function packB(L){ const a = []; let i = 0; L.forEach((v, j) => { if(v) a[j] = i++; }); L.forEach((v, j) => { if(!v) a[j] = i++; }); return a; }
  function barS(sp, key, F, P, o){
    o = o || {}; const op = o.o == null ? 1 : o.o; if(op <= .003) return; const fs = Math.min(F.h * .62, F.pw * .62), tx = !G.card && fs >= 8.6 && o.tx !== false, r = Math.min(4, F.pw * .2), one = (p, i) => { const x = F.x + p.at * F.pw, y = F.y - (p.up || 0) * F.h; void i; return `<rect x="${f1(x + .6)}" y="${f1(y)}" width="${f1(Math.max(1, F.pw - 1.2))}" height="${f1(F.h)}" rx="${f1(r)}" fill="${p.f || PBC.o[0]}" stroke="${p.c || PBC.o[1]}" stroke-width="1.3"/>${tx && p.v != null ? `<text x="${f1(x + F.pw / 2)}" y="${f1(y + F.h / 2 + fs * .36)}" font-size="${f1(fs)}" text-anchor="middle" class="ui" fill="${COL.ink}">${esc(String(p.v))}</text>` : ""}`; };
    sp.push(rawS(key, P.slice().sort((a, z) => (a.z || 0) - (z.z || 0)).map(one).join(""), { z:1, o:op }));
  }
  /* 0 and 1 are always written as numbers, whatever the other chances are written as */
  function endsB(sp, key, F, o){
    o = o || {}; const u = G.u, y = F.y + F.h + u * 1.35, fs = ft(1.02), op = o.o == null ? 1 : o.o, f2 = ft(.88), T = { fix:true, own:true, halo:false, o:op }, H = S.set.form === "p" ? ["0%", "100%"] : ["0", "1"], w0 = txW(H[0], fs), w1 = txW(H[1], fs);
    sp.push(rawS(key + "l", `<path d="M${f1(F.x)} ${f1(F.y + F.h)}v${f1(u * .42)}M${f1(F.x + F.w)} ${f1(F.y + F.h)}v${f1(u * .42)}" stroke="${COL.line}" stroke-width="2"/>`, { z:1, o:op }));
    sp.push(txS(key + "0", F.x - u * .3, y, H[0], Object.assign({ a:"start", fs, c:COL.line }, T)), txS(key + "1", F.x + F.w + u * .3, y, H[1], Object.assign({ a:"end", fs, c:COL.line }, T)));
    if(o.words !== false) sp.push(txS(key + "a", F.x + w0 + u * .15, y, "impossible", Object.assign({ cls:"ui", a:"start", fs:f2, c:COL.muted }, T)), txS(key + "b", F.x + F.w - w1 - u * .15, y, "certain", Object.assign({ cls:"ui", a:"end", fs:f2, c:COL.muted }, T)));
  }
  /* n out of d as it is counted, and its shorter name: 7/28 = 1/4, or 7/28 = 25%. Its middle at (x, y), kept between lo and hi */
  function chancS(sp, key, x, y, n, d, o){
    o = o || {}; const fs = o.fs || ft(1.12), c = o.c || COL.ink, op = o.o == null ? 1 : o.o, q = rat(n, d), e = S.set.form !== "f" && ends10(q) ? cT(q) : q.d === 1 || q.d === d ? (q.d === 1 ? String(q.n) : null) : q, W1 = fracW(n, d, fs), we = e == null ? 0 : txW(" = ", fs) + (typeof e === "string" ? txW(e, fs * 1.08) : fracW(e.n, e.d, fs)), W = W1 + (o.short ? 0 : we), X0 = clamp(x - W / 2, o.lo == null ? -1e9 : o.lo, (o.hi == null ? 1e9 : o.hi) - W); if(op <= .003) return { x0:X0, x1:X0 + W, w:W };
    sp.push(rawS(key + "bg", `<rect x="${f1(X0 - fs * .25)}" y="${f1(y - fs * 1.12)}" width="${f1(W + fs * .5)}" height="${f1(fs * 2.24)}" rx="${f1(fs * .35)}" fill="#fff" opacity=".9"/>`, { z:2, o:op })); fracS(sp, `${key}f${n}_${d}`, X0 + W1 / 2, y, n, d, { fs, c, o:op, halo:false });
    if(e != null && !o.short){ const xe = X0 + W1 + txW(" = ", fs) / 2; sp.push(txS(key + "e", xe, y + fs * .35, "=", { fs, c, fix:true, own:true, halo:false, o:op })); if(typeof e === "string") sp.push(txS(key + "s" + e, X0 + W, y + fs * .37, e, { a:"end", fs:fs * 1.08, c, fix:true, own:true, halo:false, o:op })); else fracS(sp, `${key}g${e.n}_${e.d}`, X0 + W - fracW(e.n, e.d, fs) / 2, y, e.n, e.d, { fs, c, o:op, halo:false }); }
    return { x0:X0, x1:X0 + W, w:W };
  }
  function markB(sp, key, F, n, d, o){
    o = o || {}; const u = G.u, op = o.o == null ? 1 : o.o; if(op <= .003) return; const c = o.c || "#166534", x = F.X(o.v == null ? n / d : o.v), y0 = F.y - u * .15, y1 = F.y - u * .75;
    sp.push(rawS(key + "p", `<path d="M${f1(x)} ${f1(F.y + F.h)}V${f1(y1)}" stroke="${c}" stroke-width="3"/><path d="M${f1(x - u * .42)} ${f1(y1 - u * .1)}H${f1(x + u * .42)}L${f1(x)} ${f1(y0)}Z" fill="${c}"/>`, { z:2, o:op })); if(o.num !== false) chancS(sp, key, x, F.y - u * 2, n, d, { c, o:op * (o.no == null ? 1 : o.no), lo:F.x - u * .3, hi:F.x + F.w + u * .3, fs:o.fs });
  }
  function tgtB(sp, key, x, y0, y1, o){ o = o || {}; sp.push(rawS(key, `<path d="M${f1(x)} ${f1(y0)}V${f1(y1)}" stroke="${o.c || "#db2777"}" stroke-width="3.4" stroke-dasharray="7 5"/>`, { z:3, o:o.o })); }

  /* ---------------- a rope, and cards pegged to it ---------------- */
  function ropeF(b, o){ o = o || {}; const u = G.u, pad = u * 1.2, x = b.x + pad, w = b.w - 2 * pad, y = b.y + u * (o.top == null ? 1 : o.top); return { x, w, y, b, X:v => x + v * w, V:px => clamp((px - x) / w, 0, 1), sag:u * .5 }; }
  const ropeY = (F, v) => F.y + F.sag * 4 * v * (1 - v);
  function ropeS(sp, key, F, o){
    o = o || {}; const u = G.u, x0 = F.x - u * .9, x1 = F.x + F.w + u * .9, P = []; for(let i = 0; i <= 24; i++) P.push(`${f1(F.X(i / 24))} ${f1(ropeY(F, i / 24))}`); let t = ""; if(o.n) for(let i = 0; i <= o.n; i++){ const v = i / o.n; t += `M${f1(F.X(v))} ${f1(ropeY(F, v) - u * .28)}v${f1(u * .56)}`; }
    sp.push(rawS(key, `<path d="M${f1(x0)} ${f1(F.y - u * .35)}L${P.join("L")}L${f1(x1)} ${f1(F.y - u * .35)}" fill="none" stroke="#b45309" stroke-width="${f1(Math.max(3, u * .24))}" stroke-linecap="round" stroke-linejoin="round"/>${t ? `<path d="${t}" stroke="#92400e" stroke-width="1.8" opacity="${(o.no == null ? 1 : o.no).toFixed(2)}"/>` : ""}<circle cx="${f1(x0)}" cy="${f1(F.y - u * .35)}" r="${f1(u * .3)}" fill="#475569"/><circle cx="${f1(x1)}" cy="${f1(F.y - u * .35)}" r="${f1(u * .3)}" fill="#475569"/>`, { z:1 }));
  }
  /* the ends and the middle of the rope, written above it */
  function ropeE(sp, key, F){ const u = G.u, fs = ft(1.05), f2 = ft(.88), y = F.y - u * .95, T = { fix:true, own:true, halo:false }, H = S.set.form === "p" ? ["0%", "50%", "100%"] : S.set.form === "d" ? ["0", "0.5", "1"] : ["0", "½", "1"]; sp.push(txS(key + "0", F.x - u * .5, y, H[0], Object.assign({ a:"start", fs, c:COL.line }, T)), txS(key + "a", F.x - u * .5 + txW(H[0], fs) + u * .4, y, "impossible", Object.assign({ a:"start", cls:"ui", fs:f2, c:COL.muted }, T)), txS(key + "h", F.X(.5), y + F.sag * .6, H[1], Object.assign({ fs, c:COL.line }, T)), txS(key + "1", F.x + F.w + u * .5, y, H[2], Object.assign({ a:"end", fs, c:COL.line }, T)), txS(key + "b", F.x + F.w + u * .5 - txW(H[2], fs) - u * .4, y, "certain", Object.assign({ a:"end", cls:"ui", fs:f2, c:COL.muted }, T))); }
  /* how big a card is: all of them the same height. o = { w: the widest it may be, sub: is there a line under the words? } */
  function cardZ(C, o){ const u = G.u, fs = ft(.98), mw = o.w, W = C.map(c => fitW(c.w, mw - u * .8, fs)), f = Math.min(...W.map(z => z.fs)); W.forEach(z => { z.fs = f; z.w = Math.max(...z.L.map(t => txW(t, f, "ui"))); }); const n = Math.max(...W.map(z => z.L.length)); return { W, h:n * f * 1.18 + u * .7 + (o.sub ? ft(.95) * 1.3 : 0), ws:W.map((z, i) => Math.max(z.w, C[i].sub ? txW(C[i].sub, ft(.95), "ui") : 0) + u * .95), fs:f }; }
  function cardH2(x, y, w, h, W, o){ const u = G.u, c = PBC[o.c || "w"], sb = o.sub ? ft(.95) * 1.3 : 0, cy = y + (h - sb) / 2; return `<g${o.o != null && o.o < 1 ? ` opacity="${o.o.toFixed(2)}"` : ""}><rect x="${f1(x - w / 2)}" y="${f1(y)}" width="${f1(w)}" height="${f1(h)}" rx="${f1(u * .4)}" fill="${c[0]}" stroke="${o.on ? "#db2777" : c[1]}" stroke-width="${o.on ? 4 : 2}"/>${linesS(W, x, cy, COL.ink)}${o.sub ? oneText(x, y + h - u * .42, o.sub, ft(.95), "middle", "ui", o.sc || COL.muted, 1, false) : ""}</g>`; }
  /* cards on the rope: one that would cover another hangs lower. C: { v, w, sub, c, on, o, free: [x, y] while it is being carried } */
  function pegsS(sp, key, F, C, o){
    o = o || {}; const u = G.u, Z = cardZ(C, { w:o.w || Math.min(u * 8.4, F.b.w * .3), sub:o.sub }), lo = F.b.x + 2, hi = F.b.x + F.b.w - 2, B = [], ord = C.map((c, i) => i).filter(i => C[i].v != null && !C[i].free).sort((a, z) => C[a].v - C[z].v), lv = [], done = [];
    ord.forEach(i => { const w = Z.ws[i], x = clamp(F.X(C[i].v), lo + w / 2, hi - w / 2); let l = 0; while(done.some(d => d.l === l && Math.abs(d.x - x) < (d.w + w) / 2 + u * .25) && l < 5) l++; done.push({ x, w, l }); lv[i] = l; const y = F.y + F.sag + u * .85 + l * (Z.h + u * .35); B[i] = { x:x - w / 2, y, w, h:Z.h }; });
    let s = ""; ord.slice().sort((a, z) => lv[z] - lv[a]).forEach(i => { const c = C[i], x = F.X(c.v), yr = ropeY(F, c.v), b = B[i], xc = b.x + b.w / 2, e = PBC[c.c || "w"][1]; s += `<path d="M${f1(x)} ${f1(yr)}L${f1(clamp(x, b.x + u * .4, b.x + b.w - u * .4))} ${f1(b.y + 2)}" stroke="${e}" stroke-width="1.8" opacity="${(c.o == null ? 1 : c.o).toFixed(2)}"/>`; void xc; });
    ord.forEach(i => { const c = C[i], b = B[i]; s += cardH2(b.x + b.w / 2, b.y, b.w, b.h, Z.W[i], { c:c.c, sub:c.sub, on:c.on, o:c.o, sc:c.sc }) + `<rect x="${f1(F.X(c.v) - u * .2)}" y="${f1(ropeY(F, c.v) - u * .5)}" width="${f1(u * .4)}" height="${f1(u * 1.05)}" rx="${f1(u * .12)}" fill="#fcd34d" stroke="#92400e" stroke-width="1.6" opacity="${(c.o == null ? 1 : c.o).toFixed(2)}"/>`; });
    C.forEach((c, i) => { if(c.free){ const w = Z.ws[i]; B[i] = { x:c.free[0] - w / 2, y:c.free[1], w, h:Z.h }; s += cardH2(c.free[0], c.free[1], w, Z.h, Z.W[i], { c:c.c, on:c.on }); } }); sp.push(rawS(key, s, { z:2 })); return { B, Z };
  }


  /* ================= chance/stage4.js: small things that every tool in the Stage 4 Probability series uses =================
     After chance.js, play.js, share.js and say.js. (Are You In? was built first and has its own copies, so don't include this file there.)
       sw(L, id, d) what a hands-on step keeps for this question · idC(k) the step the board shows, with the first step behind the question card
       cE(n, d) a chance as it is counted, and its other name: 3/8 = 37.5% · pL(what, n, d, o) a line of working, P(red) = 3/8 · tQ(q) a chance in a sentence on the board (½, 0.5 or 50%), hQ(q) the same as HTML
       askF a question whose choices are chances, no two worth the same · askZ whole numbers, smallest first, nought allowed · askK choices that keep their order: askK(q, [[words, reason], …], which is right, o)
       TEAM, TMK, TMC, tmT(points), tmN(i) the two teams · low, uw a first letter in lower or upper case
       seedR(…), pkR(r, list), shR(r, list) a random number maker that is the same for the same words, a pick and a shuffle · aboveB(box, top, bottom) what is left of a box
     ================= */
  const sw = (L, id, d) => L.P[id] || (L.P[id] = Object.assign({ on:[], ok:0, msg:"", good:0, tries:0 }, d || {}));
  const idC = k => k < 1 && ST[1] ? ST[1].id : idAt(k);
  const cE = (n, d) => { const q = rat(n, d), f = S.set.form; return `${FR(n, d)}${f !== "f" && ends10(q) ? ` = ${cT(q)}` : q.d === 1 ? ` = ${q.n}` : q.d < d ? ` = ${FR(q.n, q.d)}` : ""}`; };
  const pL = (what, n, d, o) => LINE(`P(${what}) = ${cE(n, d)}`, o), low = s => /^[A-Z][a-z]/.test(s) ? s.charAt(0).toLowerCase() + s.slice(1) : s, uw = s => s.charAt(0).toUpperCase() + s.slice(1);
  const tQ = q => formOf(q) === "f" ? VF[`${q.n}/${q.d}`] || cT(q, "f") : cT(q), hQ = q => cH(q);
  /* the value of a choice (a fraction, a decimal or a percentage), so that 6/12 and 1/2 are never both there */
  const valH = h => { const t = String(h).replace(/<span class="fr"><span class="fn">(.*?)<\/span><span class="fd">(.*?)<\/span><\/span>/g, "$1/$2").replace(/<[^>]+>/g, "").split("=")[0].trim(); let m = t.match(/^([\d.]+)\/([\d.]+)$/); if(m) return +m[1] / +m[2]; m = t.match(/^([\d.]+)(%?)$/); return m ? +m[1] / (m[2] ? 100 : 1) : null; };
  const askF = (q, L, o) => { const V = []; return askD(q, L.filter(z => { if(!z) return false; const v = valH(z[0]); if(v == null) return true; if(!isFinite(v) || V.some(w => Math.abs(w - v) < 1e-9)) return false; V.push(v); return true; }), o); };
  function askZ(q, L, o){ const seen = [], keep = []; L.forEach(z => { if(!z || z[0] < 0 || !isInt(z[0]) || seen.includes(z[0]) || keep.length >= 3) return; seen.push(z[0]); keep.push(z); }); const s = keep.slice().sort((a, b) => a[0] - b[0]), why = {}; s.forEach((z, i) => { why["abc"[i]] = z[1]; }); return Object.assign({ q, opts:s.map((z, i) => ["abc"[i], vs(z[0])]), ok:"abc"[s.indexOf(keep[0])], why, keep:true, ms:1700 }, o || {}); }
  const askK = (q, L, i, o) => { const why = {}; L.forEach((z, j) => { why["abc"[j]] = z[1]; }); return Object.assign({ q, opts:L.map((z, j) => ["abc"[j], z[0]]), ok:"abc"[i], why, keep:true, ms:1300 }, o || {}); };
  const TEAM = ["Team Star", "Team Moon"], TMK = ["★", "☾"], TMC = ["p", "t"], tmT = P => `<div class="tiles">${tile(`${TMK[0]} Star`, P[0], "tm0")}${tile(`${TMK[1]} Moon`, P[1], "tm1")}</div>`, tmN = i => `<b class="tm${i}" style="white-space:nowrap">${TMK[i]} ${TEAM[i].slice(5)}</b>`;
  const aboveB = (b, H, up) => ({ x:b.x, y:b.y + H, w:b.w, h:Math.max(30, b.h - H - up) });
  const seedR = (...a) => sRng(hashS(a.join("|"))), pkR = (r, a) => a[Math.floor(r() * a.length)], shR = (r, a) => { const b = a.slice(); for(let i = b.length - 1; i > 0; i--){ const j = Math.floor(r() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };


  /* ================= chance/shares.js: parts of different sizes that share 1 (the Stage 4 Probability series) =================
     After onebar.js, bag.js (cntS, cntW) and stage4.js. A wheel, a bar and a table are three ways to show the same chances.
       a chance as it is written: { n, d } counted, so it follows the setting (3/10, 0.3 or 30%) · { t:"0.3" } always these words · { f:[1, 2] } always a fraction → chH as HTML, chW its width, chS on the board, chV its value as a rat
       SHC colours for parts, [fill, edge]
       wheelF(box, bar) the wheel and the bar it unrolls into · wheelS(sp, key, F, P, t, o) t = 0 a wheel, 1 a bar: the rim is cut at the bottom, and the top stays where it is. P = [{ v: how much of 1, c: colour, h: chance, w: words, q: covered }], o = { D: marks for D equal small parts, turn }
       partB(sp, key, F, P, o) the parts end to end on a bar from barF; past 1 they are striped · legS(sp, key, box, P, o) a list: colour, words, chance
       gotS(sp, key, F, k, n, o) what we got: a thin bar under the other one, k out of n · longB(box, top) a bar with room past 1
     ================= */
  const SHC = { r:["#fca5a5", "#b91c1c"], b:["#93c5fd", "#1d4ed8"], y:["#fde047", "#a16207"], g:["#86efac", "#15803d"], p:["#d8b4fe", "#7e22ce"], n:["#e2e8f0", "#475569"] };
  const chV = h => h.t != null ? readNum(h.t.replace(/\u2212/g, "-")).x.q : h.f ? rat(h.f[0], h.f[1]) : rat(h.n, h.d);
  const chH = h => h.t != null ? `<span class="nw">${h.t}</span>` : h.f ? fH(h.f[0], h.f[1]) : S.set.form === "f" || !ends10(rat(h.n, h.d)) ? (h.n === 0 ? "0" : h.n === h.d ? "1" : fH(h.n, h.d)) : cH(rat(h.n, h.d));
  const chF = h => h.t == null && (h.f || S.set.form === "f" && h.n !== 0 && h.n !== h.d || !ends10(rat(h.n, h.d))), chN = h => h.f ? h.f : [h.n, h.d];
  function chW(h, fs){ if(!chF(h)) return txW(h.t != null ? h.t : cT(rat(h.n, h.d)), fs); const [n, d] = chN(h); return fracW(vs(Math.abs(n)), vs(d), fs * .9) + (n < 0 ? txW(MINUS, fs) : 0); }
  function chS(sp, key, x, y, h, o){ o = o || {}; const fs = o.fs || ft(1), c = o.c || COL.ink, op = o.o == null ? 1 : o.o, z = o.z == null ? 3 : o.z; if(!chF(h)){ const t = h.t != null ? h.t : cT(rat(h.n, h.d)); sp.push(txS(`${key}t${t}`, x, y + fs * .36, t, { fs, c, o:op, z, fix:true, own:true, halo:false })); return; } const [n, d] = chN(h), W = chW(h, fs), m = n < 0 ? txW(MINUS, fs) : 0; if(m) sp.push(txS(key + "m", x - W / 2, y + fs * .36, MINUS, { a:"start", fs, c, o:op, z, fix:true, own:true, halo:false })); fracS(sp, `${key}f${n}_${d}`, x + m / 2, y, vs(Math.abs(n)), vs(d), { fs:fs * .9, c, o:op, z, halo:false }); }

  /* ---------------- a wheel that unrolls ---------------- */
  function wheelF(b, B, o){ o = o || {}; const u = G.u, r = Math.min(b.w, b.h) / 2 - u * (o.pad == null ? .7 : o.pad); return { x:o.x == null ? b.x + b.w / 2 : o.x, y:b.y + b.h / 2 + u * .25, r, th:Math.min(r * .42, u * 2.4), B }; }
  function wheelS(sp, key, F, P, t, o){
    o = o || {}; const { r, th, B } = F, op = o.o == null ? 1 : o.o; if(op <= .003) return; const a = ease(seg(t, 0, .22)), e = ease(seg(t, .2, 1)), rm = r - th / 2, L = lerp(2 * Math.PI * rm, B ? B.w : 1, e), Th = 2 * Math.PI * (1 - e), flat = Th < .004, R = flat ? 0 : L / Th, h = lerp(th, B ? B.h : th, e), tx = lerp(F.x, B ? B.x + B.w / 2 : 0, e), ty = lerp(F.y - rm, B ? B.y + B.h / 2 : 0, e), di = lerp(-rm, -h / 2, a);
    const at = (s, d) => { if(flat) return [tx + (s - .5) * L, ty - d]; const f = (s - .5) * Th; return [tx + (R + d) * Math.sin(f), ty + R - (R + d) * Math.cos(f)]; }, sw2 = Math.max(1.6, G.u * .1); let s0 = 0, g = "", tk = ""; const mid = [];
    P.forEach((p, i) => { const s1 = s0 + p.v, n = Math.max(2, Math.ceil(p.v * 64)), o1 = [], i1 = []; for(let j = 0; j <= n; j++){ const s = lerp(s0, s1, j / n); o1.push(at(s, h / 2)); i1.unshift(at(s, di)); } if(p.v > 1e-6) g += `<path d="M${o1.concat(i1).map(z => `${f1(z[0])} ${f1(z[1])}`).join("L")}Z" fill="${p.q ? "#f1f5f9" : SHC[p.c][0]}" stroke="${p.q ? "#94a3b8" : SHC[p.c][1]}" stroke-width="${f1(sw2)}" stroke-linejoin="round"${p.q ? ` stroke-dasharray="6 4"` : ""}/>`; mid.push([at((s0 + s1) / 2, lerp(-rm * .32, 0, a)), p.v]); s0 = s1; });
    if(o.D && o.dt !== 0) for(let i = 0; i < o.D; i++){ const p = at(i / o.D, h / 2), q = at(i / o.D, lerp(h / 2 - th * .42, h / 2 - h * .3, e)); tk += `M${f1(p[0])} ${f1(p[1])}L${f1(q[0])} ${f1(q[1])}`; }
    sp.push(rawS(key, g + (tk ? `<path d="${tk}" stroke="#334155" stroke-width="1.6" opacity="${((o.dt == null ? 1 : o.dt) * .75).toFixed(2)}"/>` : "") + (a < 1 ? `<circle cx="${f1(F.x)}" cy="${f1(F.y)}" r="${f1(r * .09 * (1 - a))}" fill="#0f172a"/>` : ""), { z:o.z == null ? 1 : o.z, o:op }));
    if(!G.card && o.ptr !== false && a < 1) sp.push(rawS(key + "p", `<path d="M${f1(F.x - G.u * .55)} ${f1(F.y - r - G.u * .75)}H${f1(F.x + G.u * .55)}L${f1(F.x)} ${f1(F.y - r + G.u * .35)}Z" fill="#0f172a" stroke="#fff" stroke-width="1.6"/>`, { z:3, o:op * (1 - a) }));
    /* the chance of each part, where there is room for it */
    P.forEach((p, i) => { if(!p.h || p.q || o.nums === false) return; const f = Math.min(ft(1.05), th * .8), w = chW(p.h, f), room = lerp(p.v * 2 * Math.PI * r * .66, p.v * (B ? B.w : 1), e) * .9; if(w < room && p.v > .045) chS(sp, `${key}n${i}`, mid[i][0][0], mid[i][0][1], p.h, { fs:f, o:op, z:3 }); });
    return { at, mid };
  }

  /* ---------------- the parts, end to end ---------------- */
  /* where the chance of a part goes, and the room for it: not under the post at 1 */
  const clr1 = (X, a, b) => { if(a >= 1 - 1e-9 || b <= 1 + 1e-9) return [(X(a) + X(b)) / 2, X(b) - X(a)]; const l = X(1) - X(a), r = X(b) - X(1); return l >= r ? [(X(a) + X(1)) / 2, l - 2] : [(X(1) + X(b)) / 2, r - 2]; };
  const longB = (b, top, end) => { const u = G.u, pad = u * .7, h = u * 2.5, w = (b.w - 2 * pad) / (end || 1.35), y = b.y + b.h - u * 1.7 - h, x = b.x + pad; void top; return { x, y, w, h, n:1, pw:w, X:v => x + v * w, b }; };
  function partB(sp, key, F, P, o){
    o = o || {}; const op = o.o == null ? 1 : o.o; if(op <= .003) return []; const u = G.u; let s = "", at = o.from || 0; const M = [], id = `st${key}${qKey}${G.card ? "c" : ""}`; s += `<rect x="${f1(F.x)}" y="${f1(F.y)}" width="${f1(F.w)}" height="${f1(F.h)}" rx="4" fill="#fff" stroke="${COL.line}" stroke-width="2.2"${o.base === false ? ` opacity="0"` : ""}/>`;
    P.forEach((p, i) => { const e = p.e == null ? 1 : p.e, v = p.v, x0 = F.X(at), x1 = F.X(at + v); M.push([(x0 + x1) / 2, F.y + F.h / 2, x1 - x0, at, at + v]); at += v; if(e <= 0 || v <= 0) return; const y = F.y - (1 - e) * u * 2.4, c = p.q ? ["#f8fafc", "#db2777"] : SHC[p.c]; s += `<g opacity="${Math.min(1, e * 1.6).toFixed(2)}"><rect x="${f1(x0 + .8)}" y="${f1(y + .8)}" width="${f1(Math.max(1, x1 - x0 - 1.6))}" height="${f1(F.h - 1.6)}" rx="3" fill="${c[0]}" stroke="${c[1]}" stroke-width="2"${p.q ? ` stroke-dasharray="6 4"` : ""}/></g>`; });
    if(at > 1 + 1e-9 && P.every(p => p.e == null || p.e >= 1)){ const x0 = F.X(1), x1 = F.X(at); let l = ""; for(let x = x0 - F.h; x < x1; x += 8){ const a = Math.max(x, x0), b = Math.min(x + F.h, x1); if(b > a) l += `M${f1(a)} ${f1(F.y + F.h - (a - x))}L${f1(b)} ${f1(F.y + F.h - (b - x))}`; } s += `<path id="${id}" d="${l}" stroke="#dc2626" stroke-width="2.2" opacity=".75"/><rect x="${f1(x0)}" y="${f1(F.y)}" width="${f1(x1 - x0)}" height="${f1(F.h)}" fill="none" stroke="#dc2626" stroke-width="3"/>`; }
    sp.push(rawS(key, s, { z:1, o:op })); P.forEach((p, i) => { if(!p.h || p.e != null && p.e < .98) return; const f = Math.min(ft(1.05), F.h * (chF(p.h) ? .47 : .62)), w = p.q ? txW("?", f * 1.2) : chW(p.h, f); const [x1, sp1] = clr1(F.X, M[i][3], M[i][4]); if(w < sp1 - 3){ M[i][0] = x1; if(p.q) sp.push(txS(`${key}q${i}`, M[i][0], M[i][1] + f * .42, "?", { fs:f * 1.2, c:"#be185d", fix:true, own:true, halo:false, o:op })); else chS(sp, `${key}h${i}`, M[i][0], M[i][1], p.h, { fs:f, o:op }); } }); return M;
  }
  /* a list of the parts: a square of colour, the words, and the chance at the end. o.hide(i): its chance is a question mark */
  function legS(sp, key, b, P, o){
    o = o || {}; const u = G.u, n = P.length, rh = Math.min(b.h / n, u * (o.rh || 2.7)), y0 = b.y + (b.h - rh * n) / 2, fs0 = Math.min(ft(1.15), rh * .5), cw = Math.max(...P.map(p => chW(p.h, fs0)), txW("?", fs0)) + u * .3, ww = b.w - u * 2 - cw, fs = Math.min(fs0, ...P.map(p => ww / txW(p.w, 1, "ui"))), R = [];
    P.forEach((p, i) => { const y = y0 + (i + .5) * rh, op = (o.o == null ? 1 : o.o) * (o.on && !o.on(i) ? .35 : 1); R.push({ x:b.x, y:y - rh / 2, w:b.w, h:rh }); sp.push(rawS(`${key}r${i}`, `<rect x="${f1(b.x)}" y="${f1(y - u * .55)}" width="${f1(u * 1.1)}" height="${f1(u * 1.1)}" rx="3" fill="${SHC[p.c][0]}" stroke="${SHC[p.c][1]}" stroke-width="2"/>${i ? `<path d="M${f1(b.x)} ${f1(y - rh / 2)}H${f1(b.x + b.w)}" stroke="#e2e8f0" stroke-width="1.4"/>` : ""}${o.bad && o.bad(i) ? `<rect x="${f1(b.x + b.w - cw - u * .15)}" y="${f1(y - rh * .46)}" width="${f1(cw + u * .3)}" height="${f1(rh * .92)}" rx="5" fill="#fee2e2" stroke="#dc2626" stroke-width="2.2"/>` : ""}`, { z:1, o:op }), txS(`${key}w${i}${p.w}`, b.x + u * 1.6, y + fs * .36, p.w, { a:"start", cls:"ui", fs, c:COL.ink, fix:true, own:true, halo:false, o:op })); if(o.nums !== false){ const xc = b.x + b.w - cw / 2; if(o.hide && o.hide(i)) sp.push(txS(`${key}q${i}`, xc, y + fs0 * .42, "?", { fs:fs0 * 1.25, c:"#be185d", fix:true, own:true, halo:false, o:op })); else chS(sp, `${key}c${i}`, xc, y, p.h, { fs:fs0, o:op * (o.no == null ? 1 : o.no) }); } }); return R;
  }
  /* what we got: a thin bar under the other one */
  function gotS(sp, key, F, k, n, o){
    o = o || {}; const u = G.u, op = o.o == null ? 1 : o.o; if(op <= .003 || !n) return; const y = F.y + F.h + u * .16, h = u * (o.h || .82), v = k / n, c = o.c || SHC.r, x1 = F.X(v), fs = ft(.86), t = o.t || `${kn(k)} of ${kn(n)}`, w = txW(t, fs, "ui"), out = x1 + u * .4 + w < F.x + F.w; let l = ""; for(let x = F.x - h; x < x1; x += 6){ const a = Math.max(x, F.x), b = Math.min(x + h, x1); if(b > a) l += `M${f1(a)} ${f1(y + h - (a - x))}L${f1(b)} ${f1(y + h - (b - x))}`; }
    sp.push(rawS(key, `<rect x="${f1(F.x)}" y="${f1(y)}" width="${f1(F.w)}" height="${f1(h)}" rx="2" fill="#f8fafc" stroke="#94a3b8" stroke-width="1.3"/><rect x="${f1(F.x)}" y="${f1(y)}" width="${f1(Math.max(.5, x1 - F.x))}" height="${f1(h)}" rx="2" fill="#fff1f2" stroke="${c[1]}" stroke-width="1.6"/><path d="${l}" stroke="${c[1]}" stroke-width="1.7" opacity=".8"/>`, { z:1, o:op }));
    sp.push(txS(key + "t", out ? x1 + u * .4 : x1 - u * .3, y + h / 2 + fs * .36, t, { a:out ? "start" : "end", cls:"ui", fs, c:c[1], fix:true, own:true, halo:!out, cnt:true, o:op }));
  }


  /* ================= chance/tries.js: things you have to try, and what we got (the Stage 4 Probability series) =================
     After onebar.js, stage4.js and shares.js, with things.js and luck.js. Nobody can count the chance of these: the ways they land are not equally likely. A tool may make up a chance to try them with,
     but it never shows that chance: only results are ever shown.
       TRY[kind] cup, cap, brick: { nm, the, W: the ways it lands in words, sh: short words, C: a colour for each (from SHC) } · landH(kind, x, y, s, way, turn) one of them, its middle at (x, y); a turn while it falls · footL(kind, way) how far its middle is above the ground, for s = 1
       rowsR(box, n, o) rows that share one line from 0 to 1, with room for their names on the left: { X, x, w, lab, y(i), h } · gotR(sp, key, F, y, h, k, n, o) what we got: a striped bar, k of n · expR what we expect: solid · blankR a chance nobody can count · nameR the name of a row · endsR 0 and 1 under them
       icoH(kind, x, y, s) small pictures for sorting: coin, die, wheel, card, bagO (you can see in), bagS (shut), days, cup, cap, brick, hoop, seed, bus, tape (a die with a coin taped inside), rain, kid
       typ(P, m) m typical results for a list of exact chances (the middle of each 1/m) · shr(P, lo, hi) the chance of a share from lo to hi · numS a line of results as small tiles
     ================= */
  const TRY = {
    cup:{ nm:"a paper cup", the:"the cup", W:["the right way up", "upside down", "on its side"], sh:["up", "upside down", "on its side"], C:["b", "y", "r"] },
    cap:{ nm:"a bottle cap", the:"the cap", W:["top up", "top down"], sh:["top up", "top down"], C:["b", "r"] },
    brick:{ nm:"a building brick", the:"the brick", W:["studs up", "studs down", "on its side"], sh:["studs up", "studs down", "on its side"], C:["b", "y", "r"] }
  };
  const footL = (kind, way) => kind === "cup" ? (way === 2 ? .305 : .42) : kind === "cap" ? .13 : way === 2 ? .27 : .245;
  function landH(kind, x, y, s, way, turn){
    const w = way || 0, ink = "#7c2d12", sw = 4; let g = "", r = turn == null ? 0 : turn;
    if(kind === "cup"){
      const body = `<path d="M-30 -36L-21 38Q0 44 21 38L30 -36Z" fill="#fff7ed" stroke="${ink}" stroke-width="${sw}" stroke-linejoin="round"/><path d="M-27.200 -13L-23.700 16Q0 22 23.700 16L27.200 -13Q0 -7 -27.200 -13Z" fill="#fb923c"/>`;
      if(w === 1 && turn == null) g = `<g transform="scale(1 -1)"><path d="M-30 -36L-21 38H21L30 -36Q0 -46 -30 -36Z" fill="#fff7ed" stroke="${ink}" stroke-width="${sw}" stroke-linejoin="round"/><path d="M-27.200 -13L-23.700 16Q0 10 23.700 16L27.200 -13Q0 -19 -27.200 -13Z" fill="#fb923c"/><ellipse cx="0" cy="38" rx="21" ry="5" fill="#ffedd5" stroke="${ink}" stroke-width="${sw}"/></g>`;
      else { g = body + `<ellipse cx="0" cy="-36" rx="30" ry="8" fill="#fdba74" stroke="${ink}" stroke-width="${sw}"/><ellipse cx="0" cy="-35" rx="24" ry="5" fill="#9a3412" opacity=".35"/>`; if(turn == null && w === 2) r = 97; }
    } else if(kind === "cap"){
      const rid = [-24, -16, -8, 0, 8, 16, 24].map(v => `M${v} -6L${(v * 1.08).toFixed(1)} 11`).join("");
      g = `<path d="M-30 -8L-33 12H33L30 -8Q0 -16 -30 -8Z" fill="#60a5fa" stroke="#1e3a8a" stroke-width="${sw}" stroke-linejoin="round"/><path d="${rid}" stroke="#1e3a8a" stroke-width="2" fill="none"/>`; if(w === 1 && turn == null) g = `<g transform="scale(1 -1)">${g.replace(/#60a5fa/, "#93c5fd")}</g><ellipse cx="0" cy="-12" rx="33" ry="8" fill="#dbeafe" stroke="#1e3a8a" stroke-width="${sw}"/><ellipse cx="0" cy="-11" rx="24" ry="4.500" fill="#1e3a8a" opacity=".25"/>`; else if(turn == null) g += `<ellipse cx="0" cy="-8" rx="30" ry="6" fill="#93c5fd" stroke="#1e3a8a" stroke-width="${sw}"/>`;
    } else {
      const st = [-22, 0, 22].map(v => `<rect x="${v - 8}" y="-24" width="16" height="12" rx="2" fill="#f87171" stroke="#7f1d1d" stroke-width="${sw * .8}"/>`).join(""), bx = `<rect x="-36" y="-14" width="72" height="38" rx="3" fill="#ef4444" stroke="#7f1d1d" stroke-width="${sw}"/>`;
      g = w === 2 && turn == null ? `<rect x="-36" y="-26" width="72" height="52" rx="3" fill="#ef4444" stroke="#7f1d1d" stroke-width="${sw}"/>${[-22, 0, 22].map(v => [-12, 12].map(z => `<circle cx="${v}" cy="${z}" r="7.500" fill="#f87171" stroke="#7f1d1d" stroke-width="3"/>`).join("")).join("")}` : w === 1 && turn == null ? `<g transform="scale(1 -1)">${st}${bx}</g>` : st + bx;
    }
    return `<g transform="translate(${f1(x)} ${f1(y)}) scale(${(s / 100).toFixed(4)})${r ? ` rotate(${f1(r)})` : ""}">${g}</g>`;
  }

  /* ---------------- rows on one line from 0 to 1 ---------------- */
  /* the rows sit at the bottom of the box. o = { lab: room for the names, rh: the height of a row, h: how thick a bar is, big: [rows that are thicker], bot: room for 0 and 1 } (in units of the text) */
  function rowsR(b, n, o){ const u = G.u, lab = u * o.lab, rh = u * (o.rh || 1.5), pad = u * .5, x = b.x + lab, w = b.w - lab - pad, bot = u * (o.bot == null ? 1.55 : o.bot), Y = []; let y = b.y + b.h - bot; for(let i = n - 1; i >= 0; i--){ y -= rh * (o.big && o.big.includes(i) ? 1.45 : 1); Y[i] = y; } return { x, w, lab, b, top:y, base:b.y + b.h - bot, X:v => x + v * w, y:i => Y[i], h:i => rh * (o.big && o.big.includes(i) ? 1.45 : 1) - u * .34, rh }; }
  const hgtR = (n, o) => n * (o.rh || 1.5) + (o.big ? o.big.length * .45 * (o.rh || 1.5) : 0) + (o.bot == null ? 1.55 : o.bot);
  function nameR(sp, key, F, i, t, o){ o = o || {}; const fs = Math.min(ft(.95), (F.lab - G.u * .5) / txW(t, 1, "ui")); sp.push(txS(key, F.x - G.u * .4, F.y(i) + F.h(i) / 2 + fs * .36, t, { a:"end", cls:"ui", fs, c:o.c || COL.line, fix:true, own:true, halo:false, o:o.o })); }
  function gotR(sp, key, F, i, k, n, o){
    o = o || {}; const op = o.o == null ? 1 : o.o; if(op <= .003) return; const u = G.u, y = F.y(i), h = F.h(i), c = SHC[o.c || "r"], v = n ? k / n : 0, x1 = F.X(v), fs = Math.min(ft(.92), h * .92), t = o.t != null ? o.t : n ? `${kn(k)} of ${kn(n)}` : "", w = txW(t, fs, "ui"), out = x1 + u * .45 + w < F.x + F.w || w + u * .6 > x1 - F.x; let l = ""; for(let x = F.x - h; x < x1; x += 7){ const a = Math.max(x, F.x), z = Math.min(x + h, x1); if(z > a) l += `M${f1(a)} ${f1(y + h - (a - x))}L${f1(z)} ${f1(y + h - (z - x))}`; }
    sp.push(rawS(key, `<rect x="${f1(F.x)}" y="${f1(y)}" width="${f1(F.w)}" height="${f1(h)}" rx="3" fill="#f8fafc" stroke="#94a3b8" stroke-width="1.5"/>${n ? `<rect x="${f1(F.x)}" y="${f1(y)}" width="${f1(Math.max(.5, x1 - F.x))}" height="${f1(h)}" rx="3" fill="#fff" stroke="${c[1]}" stroke-width="2"/><path d="${l}" stroke="${c[1]}" stroke-width="2" opacity=".75"/>` : ""}`, { z:1, o:op }));
    if(!t) return; if(!out) sp.push(rawS(key + "p", `<rect x="${f1(x1 - u * .55 - w)}" y="${f1(y + 2)}" width="${f1(w + u * .4)}" height="${f1(h - 4)}" rx="3" fill="#fff" opacity=".88"/>`, { z:2, o:op })); sp.push(txS(key + "t", out ? x1 + u * .45 : x1 - u * .35, y + h / 2 + fs * .36, t, { a:out ? "start" : "end", cls:"ui", fs, c:c[1], fix:true, own:true, halo:out, cnt:true, o:op }));
  }
  /* solid: what we expect. o = { t: the words, c, N: cut into N parts } */
  function expR(sp, key, F, i, v, o){
    o = o || {}; const op = o.o == null ? 1 : o.o; if(op <= .003) return; const u = G.u, y = F.y(i), h = F.h(i), c = SHC[o.c || "r"], x1 = F.X(v), fs = Math.min(ft(.92), h * .92), w = o.t ? txW(o.t, fs, "ui") : 0, out = x1 + u * .45 + w < F.x + F.w; let l = ""; if(o.N && F.w / o.N > 4) for(let j = 1; j < o.N; j++) l += `M${f1(F.X(j / o.N))} ${f1(y)}v${f1(h)}`;
    sp.push(rawS(key, `<rect x="${f1(F.x)}" y="${f1(y)}" width="${f1(F.w)}" height="${f1(h)}" rx="3" fill="#fff" stroke="${COL.line}" stroke-width="1.6"/><rect x="${f1(F.x)}" y="${f1(y)}" width="${f1(Math.max(.5, x1 - F.x))}" height="${f1(h)}" rx="3" fill="${c[0]}" stroke="${c[1]}" stroke-width="2"/>${l ? `<path d="${l}" stroke="#94a3b8" stroke-width="1.1"/>` : ""}`, { z:1, o:op }));
    if(o.t && !out) sp.push(rawS(key + "p", `<rect x="${f1(x1 - u * .5 - w)}" y="${f1(y + 2)}" width="${f1(w + u * .35)}" height="${f1(h - 4)}" rx="3" fill="#fff" opacity=".9"/>`, { z:2, o:op * (o.no == null ? 1 : o.no) })); if(o.t) sp.push(txS(key + "t", out ? x1 + u * .45 : x1 - u * .35, y + h / 2 + fs * .36, o.t, { a:out ? "start" : "end", cls:"ui", fs, c:c[1], fix:true, own:true, halo:out, o:op * (o.no == null ? 1 : o.no) }));
  }
  function blankR(sp, key, F, i, t, o){ const y = F.y(i), h = F.h(i), fs = Math.min(ft(.92), h * .92, (F.w - G.u) / txW(t, 1, "ui")); sp.push(rawS(key, `<rect x="${f1(F.x)}" y="${f1(y)}" width="${f1(F.w)}" height="${f1(h)}" rx="3" fill="#fdf2f8" stroke="#db2777" stroke-width="1.8" stroke-dasharray="7 5"/>`, { z:1, o:o && o.o }), txS(key + "t", F.x + F.w / 2, y + h / 2 + fs * .36, t, { cls:"ui", fs, c:"#be185d", fix:true, own:true, halo:false, o:o && o.o })); }
  function endsR(sp, key, F, o){ const u = G.u, y = F.base + u * 1.15, H = S.set.form === "p" ? ["0%", "50%", "100%"] : S.set.form === "d" ? ["0", "0.5", "1"] : ["0", "½", "1"], fs = ft(.98); sp.push(rawS(key, [0, .5, 1].map(v => `<path d="M${f1(F.X(v))} ${f1(F.base - u * .2)}v${f1(u * .45)}" stroke="${COL.line}" stroke-width="2"/>`).join("") + `<path d="M${f1(F.X(.5))} ${f1(F.y(o && o.from || 0))}V${f1(F.base)}" stroke="#cbd5e1" stroke-width="1.4" stroke-dasharray="3 5"/>`, { z:0, o:o && o.o })); H.forEach((t, i) => o && o.hide && o.hide(i / 2) ? 0 : sp.push(txS(key + i, i === 2 ? F.x + F.w + u * .3 : F.X(i / 2), y, t, { a:i === 2 ? "end" : "middle", fs, c:COL.line, fix:true, own:true, halo:false, o:o && o.o }))); }

  /* ---------------- small pictures to sort ---------------- */
  function icoH(k, x, y, s){
    const P = g => `<g transform="translate(${f1(x)} ${f1(y)}) scale(${(s / 100).toFixed(4)})" stroke-linejoin="round" stroke-linecap="round">${g}</g>`, L = "#334155";
    if(TRY[k]) return landH(k, x, y, s * 1.05, k === "cup" ? 2 : 0); if(k === "coin") return coinH(x, y, s * .42, "H"); if(k === "die") return dieH(x, y, s * .8, 6); if(k === "wheel") return spinH(x, y, s * .45, ["", "", "", ""], ["#93c5fd", "#fde047", "#86efac", "#fca5a5"], 30); if(k === "hoop") return hoopH(x, y - s * .22, s * .95);
    const card = (t, c) => P(`<rect x="-30" y="-42" width="60" height="84" rx="8" fill="#fff" stroke="${c || L}" stroke-width="4"/><text y="16" font-size="46" text-anchor="middle" class="ui" fill="${c || L}">${t}</text>`);
    return { card:() => card("7"), days:() => P(`<rect x="-38" y="-32" width="76" height="70" rx="8" fill="#fff" stroke="${L}" stroke-width="4"/><path d="M-38 -14H38" stroke="${L}" stroke-width="4"/><rect x="-38" y="-32" width="76" height="18" rx="7" fill="#f87171" stroke="${L}" stroke-width="4"/><path d="M-22 -40V-24M22 -40V-24" stroke="${L}" stroke-width="5"/><text y="26" font-size="30" text-anchor="middle" class="ui" fill="${L}">Tu</text>`),
      bagO:() => P(`<path d="M-30 -24C-46 0 -44 40 -30 42H30C44 40 46 0 30 -24Z" fill="#e0f2fe" stroke="#0369a1" stroke-width="4"/><path d="M-32 -26H32" stroke="#0369a1" stroke-width="6"/><circle cx="-14" cy="24" r="10" fill="#ef4444"/><circle cx="12" cy="26" r="10" fill="#3b82f6"/><circle cx="0" cy="4" r="10" fill="#ef4444"/>`),
      bagS:() => P(`<path d="M-14 -20C-48 0 -44 40 -30 42H30C44 40 48 0 14 -20Z" fill="#a16207" stroke="#713f12" stroke-width="4"/><path d="M-20 -40Q0 -32 20 -40L14 -20H-14Z" fill="#ca8a04" stroke="#713f12" stroke-width="4"/><text y="30" font-size="42" text-anchor="middle" class="ui" fill="#fff">?</text>`),
      tape:() => dieH(x, y, s * .8, 6) + P(`<circle cx="34" cy="-32" r="15" fill="#fde68a" stroke="#b45309" stroke-width="4"/><path d="M22 -44L48 -18" stroke="#94a3b8" stroke-width="7" opacity=".8"/>`),
      seed:() => P(`<path d="M-38 34H38L30 44H-30Z" fill="#a16207" stroke="#713f12" stroke-width="3"/><path d="M0 34V-6" stroke="#15803d" stroke-width="6" fill="none"/><path d="M0 0Q-32 -6 -30 -34Q-2 -32 0 0Z" fill="#86efac" stroke="#15803d" stroke-width="4"/><path d="M0 8Q30 2 30 -24Q4 -22 0 8Z" fill="#86efac" stroke="#15803d" stroke-width="4"/>`),
      bus:() => P(`<rect x="-44" y="-28" width="88" height="54" rx="9" fill="#fbbf24" stroke="${L}" stroke-width="4"/><path d="M-34 -16H-12V4H-34ZM-4 -16H16V4H-4ZM24 -16H36V4H24Z" fill="#e0f2fe" stroke="${L}" stroke-width="3"/><circle cx="-24" cy="28" r="11" fill="#475569" stroke="${L}" stroke-width="3"/><circle cx="24" cy="28" r="11" fill="#475569" stroke="${L}" stroke-width="3"/>`),
      rain:() => P(`<path d="M-30 6A20 20 0 0 1 -26 -30A26 26 0 0 1 22 -30A19 19 0 0 1 32 6Z" fill="#cbd5e1" stroke="${L}" stroke-width="4"/><path d="M-20 18L-26 36M2 18L-4 36M24 18L18 36" stroke="#2563eb" stroke-width="6"/>`),
      kid:() => figH(x, y, s * .95, [["#a78bfa", "#6d28d9"]]) }[k]();
  }

  /* ---------------- many goes ---------------- */
  /* m results that are typical for these exact chances: the middle of each 1/m, so the picture never depends on luck */
  function typ(P, m){ const o = []; let a = 0, j = 0; P.forEach((p, v) => { a += p; while(j < m && (j + .5) / m <= a + 1e-12) o[j++] = v; }); while(j < m) o[j++] = P.length - 1; return o; }
  const shr = (P, lo, hi) => P.reduce((a, p, k) => { const v = k / (P.length - 1); return a + (v >= lo - 1e-9 && v <= hi + 1e-9 ? p : 0); }, 0);
  /* a block of small tiles. L: what is on each; on(i): is it picked out? n: how many have arrived */
  function numS(sp, key, F, L, n, o){ sp.push(rawS(key, L.slice(0, n).map((v, i) => { const s = seat(F, i), w = F.p * .88, c = o.on(i, v) ? o.c || YESC : ["#fff", "#94a3b8"], t = String(v), fs = Math.min(F.p * .56, w * .86 / txW(t, 1, "ui")); return `<rect x="${f1(s.x - w / 2)}" y="${f1(s.y - w / 2)}" width="${f1(w)}" height="${f1(w)}" rx="${f1(w * .16)}" fill="${c[0]}" stroke="${c[1]}" stroke-width="${f1(Math.max(1, w * .05))}"/>${fs > 5 && t ? `<text x="${f1(s.x)}" y="${f1(s.y + fs * .36)}" font-size="${f1(fs)}" text-anchor="middle" class="ui" fill="${o.on(i, v) ? c[1] : "#475569"}">${t}</text>` : ""}`; }).join(""), { z:2, o:o.o })); }
  const YESC = ["#bbf7d0", "#15803d"];


  /* larger text: the picture, the bars and the words share one board, so the text grows only as far as the board has room for */
  { const lb = layoutBoard; layoutBoard = () => { lb(); G.u = Math.max(G.u / G.fz, Math.min(G.u, G.H / 21)); }; }
  /* ================= small things every tab uses ================= */
  const roomB = (k, r) => { const b = roomK(k); return b.h > b.w * r ? Object.assign({}, b, { h:b.w * r }) : b; };
  /* the exact chance of 0, 1, … n (with logarithms, so that 1,000 goes don’t round to nothing) */
  const LFA = [0], lnF = n => { for(let i = LFA.length; i <= n; i++) LFA[i] = LFA[i - 1] + Math.log(i); return LFA[n]; };
  const pmf = (n, p) => { const o = [], a = Math.log(p), b = Math.log(1 - p); for(let k = 0; k <= n; k++) o.push(Math.exp(lnF(n) - lnF(k) - lnF(n - k) + k * a + (n - k) * b)); return o; };
  const p0 = v => `${Math.round(v * 100 + 1e-9)}%`, p1x = v => `${vs(v * 100, 1)}%`, i100 = v => v >= .995 ? "nearly every time" : v < .005 ? "almost never" : v < .015 ? "about once in 100" : v < .025 ? "about twice in 100" : `about ${Math.round(v * 100 + 1e-9)} times in 100`, n100 = v => v >= .995 ? "nearly all" : v < .005 ? "almost none" : `about ${Math.round(v * 100)}`;
  /* a share of the results, as it was counted: 13/20, and its other name if that is how chances are written */
  const shH = (k, n) => cU(k, n), shE = (k, n) => { const q = rat(k, n), f = S.set.form; return `${FR(k, n)}${f === "f" ? "" : ends10(q) ? ` = ${cT(q)}` : ` ≈ ${f === "p" ? p1x(q.v) : vs(q.v, 2)}`}`; };
  /* where the bars start, so that every tab leaves the same room for the names */
  const labW = () => G.wide ? 7.4 : 6.6, boxes = (b, n, g) => { const w = (b.w - g * (n - 1)) / n; return [...Array(n).keys()].map(i => ({ x:b.x + i * (w + g), y:b.y, w, h:b.h })); };
  const boxS = (sp, key, r, f, c, o) => sp.push(rawS(key, `<rect x="${f1(r.x)}" y="${f1(r.y)}" width="${f1(r.w)}" height="${f1(r.h)}" rx="${f1(G.u * .6)}" fill="${f}" stroke="${c}" stroke-width="${o && o.sw || 2}"${o && o.dash ? ` stroke-dasharray="${o.dash}"` : ""}/>`, { z:o && o.z || 0, o:o && o.o }));
  const wdS = (sp, key, x, y, t, fs, c, o) => sp.push(txS(key, x, y, t, Object.assign({ cls:"ui", fs, c:c || COL.ink, fix:true, own:true, halo:false }, o || {})));
  /* words that must fit: smaller if they have to be */
  const fitT = (sp, key, x, y, t, w, fs, c, o) => wdS(sp, key, x, y, t, Math.min(fs, w / txW(t, 1, "ui")), c, o);
  /* a dashed line that goes behind the words on a bar */
  const lineT = (sp, key, x, y0, y1, c, o) => sp.push(rawS(key, `<path d="M${f1(x)} ${f1(y0)}V${f1(y1)}" stroke="${c}" stroke-width="3.4" stroke-dasharray="7 5"/>`, { z:1, o }));
  const modeC = (a, L) => `<div class="two2">${L.map(([v, t, on]) => chip(a, v, t, on ? " on" : "")).join("")}</div>`;
  /* the calculator: play keys on the MMT-100AU, docked beside the board, or in its own window on a small screen */
  function whenCalc(f){ const fr = $("calcFrame"), go = () => { try { const w = fr.contentWindow; if(w && w.MMTCalc){ f(w); return true; } } catch(e){} return false; }; if(go()) return; let n = 0; const t = setInterval(() => { if(go() || ++n > 80) clearInterval(t); }, 100); }
  function playOn(ks){ if(!dockOk()){ const url = CALC_URL + "?play=" + Date.now() + "#keys=" + ks.join(","); let w = null; try { w = window.open(url, "mmtCalculator", "width=430,height=820,resizable=yes"); } catch(e){} if(!w) window.open(url, "_blank"); return; } if(!S.calc) setCalc(true); whenCalc(w => w.MMTCalc.play(ks, { clear:true, deg:false })); }

  /* ================= tab 1: count it, or try it? ================= */
  /* made-up chances to try things with. They are never shown: for a real cup there is a chance too, but nobody ever gets to see it */
  const PT1 = { cup:[[12, 26, 62], [9, 21, 70], [17, 28, 55]], cap:[[43, 57], [36, 64], [61, 39]], brick:[[36, 18, 46], [27, 15, 58], [31, 29, 40]] }, SZ = { a:[[10, 10, 10, 10]], b:[[20, 20, 20, 20, 20]], c:[[20, 10, 50], [10, 40, 30], [10, 50, 20]] };
  const drawW = (r, P) => { let v = r() * sumN(P), i = 0; while(i < P.length - 1 && v >= P[i]){ v -= P[i]; i++; } return i; }, sumN = L => L.reduce((a, v) => a + v, 0);
  const many = (r, P, n) => { const c = P.map(() => 0); for(let i = 0; i < n; i++) c[drawW(r, P)]++; return c; };
  /* results that make a good story: two groups that differ, every way seen, and a total that is easy to work with */
  function mk1(l, r, x0){
    for(let t = 0; t < 4000; t++){ const x = x0 || pkR(r, Object.keys(PT1)), P = pkR(r, PT1[x]), N = pkR(r, SZ[l]), g = N.map(n => many(r, P, n)), e = P.length - 1, s = g.map((c, i) => c[e] / N[i]), k = sumN(g.map(c => c[e])), T = sumN(N), p = k / T; if(k % 2 || Math.abs(s[0] - s[1]) < (l === "c" ? .2 : .1) || g.some((c, i) => c[e] < 1 || c[e] > N[i] - 1) || P.some((v, w) => !sumN(g.map(c => c[w]))) || Math.abs(p - 1 / P.length) < .06 || Math.abs(p - .5) < .02) continue; if(l === "c" && Math.abs(sumN(s) / s.length - p) < .06) continue; if(rat(k, T).d === 1) continue; return { x, G:g }; }
    return { x:"cup", G:SZ[l][0].map(n => [Math.round(n * .1), Math.round(n * .3), n - Math.round(n * .1) - Math.round(n * .3)]) };
  }
  const L1 = {}; ["a", "b", "c"].forEach((l, i) => { L1[l] = ["cup", "cap", "brick"].map((x, j) => mk1(l, sRng(11 + 7 * i + 3 * j), x)); });
  /* what can be sorted: c 1 = count it, 2 = try it */
  const IT = {
    coin:{ w:"A coin lands on heads", s:"1 out of 2", c:1, y:"It has two sides, and they are alike: 1 out of 2." }, die:{ w:"A die lands on 6", s:"1 out of 6", c:1, y:"It has six faces, all alike: 1 out of 6." }, wheel:{ w:"This spinner stops on red", s:"1 out of 4", c:1, y:"It has four equal parts, and one is red: 1 out of 4." }, bagO:{ w:"Red, from a bag you can see into", s:"count the counters", c:1, y:"You can count the counters, and each one is equally likely." },
    card:{ w:"A card from 1 to 10 is a 7", s:"1 out of 10", c:1, y:"There are ten cards, all equally likely: 1 out of 10." }, days:{ w:"A weekday picked from a hat is Tuesday", s:"1 out of 5", c:1, y:"There are five tickets, all equally likely: 1 out of 5." }, kid:{ w:"Someone picked from our class walked", s:"count the hands", c:1, y:"Ask for hands up and count them. Everyone is equally likely to be picked." },
    hoop:{ w:"Your next shot goes in", s:"take a lot of shots", c:2, y:"In and out aren’t equally likely. Take some shots and see." }, seed:{ w:"A seed sprouts", s:"plant a lot of seeds", c:2, y:"It sprouts or it doesn’t, but those aren’t equally likely. Plant a lot of them." }, bus:{ w:"The bus is late tomorrow", s:"look at a lot of days", c:2, y:"Late and on time aren’t equally likely. Write down what happens on a lot of days." }, rain:{ w:"It rains on sports day", s:"look at a lot of days", c:2, y:"Rain and no rain aren’t equally likely. Look at a lot of days like it." },
    tape:{ w:"A 6, on a die with a coin taped inside", s:"roll it a lot of times", c:2, y:"It still has six faces, but they aren’t alike any more. Roll it a lot of times." }, bagS:{ w:"Red, from a bag you can’t look into", s:"take a lot of turns", c:2, y:"You can’t count what you can’t see. Take one, look, put it back, a lot of times." },
    cup:{ w:"A paper cup lands on its side", s:"drop it a lot of times", c:2, y:"It can land 3 ways, but they aren’t equally likely. Drop it a lot of times." }, cap:{ w:"A bottle cap lands top down", s:"drop it a lot of times", c:2, y:"It can land 2 ways, but they aren’t equally likely. Drop it a lot of times." }, brick:{ w:"A building brick lands on its side", s:"drop it a lot of times", c:2, y:"It can land 3 ways, but they aren’t equally likely. Drop it a lot of times." }
  };
  const BANK = { a:[["coin", "die", "wheel", "bagO"], ["hoop", "seed", "bus"]], b:[["die", "wheel", "bagO", "card", "days"], ["bus", "rain", "tape", "hoop"]], c:[["bagO", "card", "days", "kid", "kid"], ["bagS", "bagS", "tape", "tape", "rain"]] };
  function derive1(q){
    const l = q.l === "own" ? "b" : q.l, r = seedR("d1", q.x, JSON.stringify(q.G)), T = TRY[q.x], m = T.W.length, e = m - 1, N = q.G.map(sumN), K = q.G.map(c => c[e]), tot = sumN(N), k = sumN(K), uq = L => L.filter((v, i) => L.indexOf(v) === i), one = uq(shR(r, BANK[l][0])).slice(0, 3), two = uq(shR(r, BANK[l][1])).slice(0, 2), sort = shR(r, one.concat(two, [q.x])), ord = q.G.map(c => shR(r, [].concat(...c.map((n, w) => Array(n).fill(w))))), nx = q.own ? 50 : tot / 2, ex = k * nx / tot;
    return { q, l, T, m, e, N, K, tot, k, p:k / tot, mean:sumN(K.map((v, i) => v / N[i])) / N.length, sort, ord, nx, ex, ev:T.W[e], evs:T.sh[e], same:N.every(n => n === N[0]) };
  }
  const obsQ = (k, n, w, ev, lw, o) => askF(`What is the observed probability that it lands ${lw}?`, [[shH(k, n), Yes(`${ev} on ${k} of the ${n} drops.`)], k < n - k ? [shH(k, n - k), `That compares it with the other ${n - k}. Compare ${k} with all ${n} drops.`] : null, [cU(1, w), `That counts the ways it can land. Use what happened: ${k} of the ${n} drops.`], [shH(n - k, n), `That’s how often it did something else.`], [shH(1, n), `That’s one drop. It happened ${k} times.`], k ? [shH(n, k), "That’s upside down. A probability is never more than 1."] : null], o);
  function steps1(add0, q, R){
    const add = mixAdd(add0, q), { T, m, e, N, K, tot, k, ev, l } = R, W1 = `1 out of ${m}`, WD = { a:W1, b:"nobody can say yet", c:"it’s just luck" }, two = m === 2, pre = q.own ? "" : " This one is pretend. Drop real ones too: yours will be different.", side = `it was ${ev}`;
    add("call", "Before anyone drops one", `${uw(T.the)} can land ${two ? "2" : "3"} ways. Point to your answer, or go and stand by it.`, { dur:700, ask:askK(`What is the chance that ${T.the} lands ${ev}?`, [[`${W1}: there are ${m} ways`, ""], ["Nobody can say yet", ""], ["There isn’t one: it’s just luck", ""]], 1, { hold:true, why:null, words:WD }) });
    add("sort", "Count it, or try it?", "Which chances could you work out at your desk?", { dur:700, side:sort1Card, sideKey:"sort", hands:true, w:[SENT("Expected: if every outcome is equally likely, count them.", { gate:"rule" }), SENT("Observed: try it a lot of times, and count what happened.", { gate:"rule" })] });
    add("rule", "What is the difference?", `A die can land 6 ways, and we can count its chance. ${uw(T.the)} can land ${m}.`, { dur:800, back:calledBack("call", WD, "b"), tipNow:() => told("rule") ? `So nobody can say yet.${verdict("call", WD, "b")}` : `A die can land 6 ways, and we can count its chance. ${uw(T.the)} can land ${m}.`, ask:askD(`Why can’t we count the chance for ${T.the}?`, [[`Its ${m} ways aren’t equally likely`, Yes(`the faces of a die are all alike. The ways ${T.the} lands are not.`)], ["It has fewer ways to land", "A coin has only 2 ways to land, and we can count that one."], ["It lands a different way each time", "So does a die. Every face of a die is equally likely, and that’s why we can count."]]) });
    add("drop", "Group 1 has a go", `Group 1 drops it ${N[0]} times.${pre}`, { dur:3200, lin:.2, ask:obsQ(K[0], N[0], m, side, ev), w:[LINE(`Group 1: observed ${shE(K[0], N[0])}`, { gate:"drop" })] });
    const hi = K[0] / N[0] > K[1] / N[1] ? 0 : 1, eq = Math.abs(K[0] / N[0] - K[1] / N[1]) < 1e-9; add("again", "Group 2 has a go", `The same ${T.the.slice(4)}. ${N[1] === N[0] ? "The same number of drops." : `This time, ${N[1]} drops.`}`, { dur:2600, lin:.2, ask:askD(eq ? "Both groups got the same. Will Group 3 get it too?" : `Group 1 got ${K[0]} of ${N[0]}. Group 2 got ${K[1]} of ${N[1]}. Who is right?`, eq ? [["Maybe, but it’s an estimate, so it can change", Yes("every group’s result is a new estimate.")], ["Yes: that’s the chance", "It’s an estimate. More drops can move it."], ["No: it never happens three times", "It can. Every group starts fresh."]] : [["Both: they are two estimates of the same chance", Yes("an observed probability changes every time you try it.")], [`Group ${hi + 1}: they got more`, "More this time. That doesn’t make it the real chance."], ["Neither: one group must have cheated", "Two careful groups almost never get the same result."]]), w:[LINE(`Group 2: observed ${shE(K[1], N[1])}`, { gate:"again" })] });
    const g = N.length, bi = K.map((v, i) => v / N[i]).reduce((a, v, i, L) => Math.abs(v - R.p) > Math.abs(L[a] - R.p) + 1e-9 ? i : a, 0), mn = R.mean, mQ = rat(Math.round(mn * 1000), 1000);
    add("tog", "Put everyone together", `${g === 2 ? "Both" : `All ${g}`} groups dropped the same ${T.the.slice(4)}: ${tot} drops.`, { dur:1900, ask:askF("What is the best estimate of the chance?", [[R.same ? shH(k, tot) : `All the drops: ${shH(k, tot)}`, Yes(`${k} of all ${tot} drops. More drops make a better estimate.`)], !R.same && Math.abs(mn - R.p) > .02 ? [`The mean of the ${g} shares: ${S.set.form === "p" ? `<span class="nw">${p1x(mn)}</span>` : cH(mQ, "d")}`, `That’s the mean of the ${g} groups. It counts ${Math.min(...N)} drops as much as ${Math.max(...N)}.`] : null, Math.abs(K[bi] / N[bi] - R.p) < 1e-9 ? null : [R.same ? shH(K[bi], N[bi]) : `Group ${bi + 1}’s: ${shH(K[bi], N[bi])}`, `That’s only Group ${bi + 1}. Use every drop you have.`], Math.abs(1 / m - R.p) < 1e-9 ? null : [cU(1, m), "That counts the ways it can land, and they aren’t equally likely."], [shH(tot - k, tot), "That’s how often it did something else."], [shH(1, g), `That counts the groups. Count the drops: ${k} of ${tot}.`]]), w:[LINE(`All together: ${shE(k, tot)}`, { gate:"tog", ans:true })] });
    const E = Math.round(R.ex), ok = Math.abs(E - R.ex) < 1e-9; add("next", "What next?", `Somebody will drop it ${R.nx} more times.`, { dur:800, ask:askD(`In the next ${R.nx} drops, how many times will it land ${ev}?`, [[`About ${E}`, Yes(`${E} is the same share of ${R.nx}. It won’t be exactly ${E} every time.`)], [`Exactly ${E}`, "It’s an estimate, not a promise. The next group will get something a little different."], ["Nobody can say anything", `We can’t be sure, but ${tot} drops give us a good idea.`]]), w:[LINE(`${FR(k, tot)} × ${R.nx} ${ok ? "=" : "≈"} ${E}`, { gate:"next" })] });
    add("live", "The estimate game", "Ten drops, then make your estimate. The team nearer to 500 more drops wins the point.", liveD({ tipNow:() => needLive().md === "own" ? "Drop a real one. Tap how it landed." : `${{ 20:"Twenty", 10:"Ten", 5:"Five" }[FN1[S.set.lvl]]} drops, then make your estimate. The team nearer to 500 more drops wins the point.` }));
  }
  /* ---------------- hands on: sort them ---------------- */
  const sort1L = L => sw(L, "sort", { at:[0, 0, 0, 0, 0, 0], sel:-1 });
  function sort1Card(){ const L = needLive(), P = sort1L(L), n = P.at.filter(Boolean).length; if(P.ok) return `<div class="vHead">Count it, or try it?</div>${vsay(P.msg, "good")}<div class="ovBtns">${chip("re1", 1, "Start again")}</div>`; return `<div class="vHead">Count it, or try it?</div>${vsay(P.msg || "Drag each one to a box, or tap it and then tap the box.", P.msg ? "bad" : "")}<div class="ovBtns">${chip("ck1", 1, "Check", n === 6 ? " go" : "", n < 6)}${chip("sh1", 1, "Show me")}</div>`; }
  const okMsg = "Yes. If every outcome is equally likely, you can count them. If not, you have to try it.";
  /* ---------------- the game, and our own drops ---------------- */
  const FN1 = { a:20, b:10, c:5 }, ST1 = { a:10, b:5, c:5 };
  function rnd1(L, r, x){ const l = S.set.lvl, k = x || pkR(r, Object.keys(TRY).filter(z => z !== L.x)), m = TRY[k].W.length, pe = .15 + r() * .7, sp0 = .25 + r() * .5, P = m === 2 ? [1 - pe, pe] : [(1 - pe) * sp0, (1 - pe) * (1 - sp0), pe]; L.x = k; L.pr = P; L.F = many(r, P, FN1[l]); L.g = [50, 50]; L.ph = 0; L.R = null; }
  function live1(){ const L = { P:{}, md:"game", pt:[0, 0], rd:1, x:"", own:{ x:S.q.x, H:[[]] } }; rnd1(L, seedR("lv1", qSig(S.q)), S.q.x); return L; }
  const ownG = L => L.own.H.filter((h, i, A) => h.length || i === A.length - 1);
  function live1Card(){
    const L = needLive(), sw2 = modeC("md1", [["game", "The estimate game", L.md === "game"], ["own", "Our own drops", L.md === "own"]]); if(L.md === "own"){ const o = L.own, H = o.H, h = H[H.length - 1], T = TRY[o.x], e = T.W.length - 1, all = [].concat(...H), k = all.filter(v => v === e).length; return `${sw2}<div class="thr3">${Object.keys(TRY).map(x => chip("ox1", x, x, o.x === x ? " on" : "")).join("")}</div>${vsay(`Group ${H.length}: ${h.length} drop${h.length === 1 ? "" : "s"}. Tap how it landed.`)}${all.length ? vsay(`All together: ${T.W[e]} on ${kOf(k, all.length)}, which is about ${p0(k / all.length)}.`) : ""}<div class="ovBtns">${chip("un1", 1, "Undo", "", !all.length)}${chip("ng1", 1, "Next group", "", !h.length || H.length >= 12)}</div>${vsay("Got everyone’s results already? Press Your own to type them in.")}`; }
    const T = TRY[L.x], e = T.W.length - 1, n = FN1[S.set.lvl], st = ST1[S.set.lvl], tm = tmT(L.pt); if(!L.ph) return `${tm}<div class="vHead">Round ${L.rd}: ${T.nm}</div>${vsay(`${uw(T.W[e])} on ${L.F[e]} of the first ${n} drops. What’s your estimate?`)}${[0, 1].map(i => stepr(i ? "eb" : "ea", tmN(i), `${L.g[i]}%`, L.g[i] <= 0, L.g[i] >= 100)).join("")}<div class="ovBtns">${chip("go1", 1, "Drop 500 more", " go")}</div>${sw2}`;
    if(runOf("d5")) return `${tm}${vsay("500 more drops…")}`; const s = L.R.s, d = L.g.map(v => Math.abs(v / 100 - s)), eq = Math.abs(d[0] - d[1]) < 1e-9, w = d[0] < d[1] ? 0 : 1; return `${tm}${vsay(`${uw(T.W[e])} on ${kOf(L.R.k, L.R.n)}: ${p1x(s)}. ${eq ? "You are just as near, so a point each." : `${tmN(w)} is nearer, and gets the point.`}`, "good")}${vsay(`That’s our best estimate now. The real chance? Nobody ever gets to see it.`)}<div class="ovBtns">${chip("nx1", 1, "Next round", " go")}</div>${sw2}`;
  }
  const stp1 = (L, i, v) => { if(L.ph) return; const s = ST1[S.set.lvl]; L.g[i] = clamp(L.g[i] + s * +v, 0, 100); };
  const ACT1 = {
    ck1:L => { const P = sort1L(L), R = S.R, i = R.sort.findIndex((x, j) => P.at[j] !== IT[x].c); if(P.at.some(v => !v)) return; if(i < 0){ P.ok = 1; P.msg = okMsg; return; } P.msg = `Look at ‘${low(IT[R.sort[i]].w)}’. ${IT[R.sort[i]].y}`; }, sh1:L => { const P = sort1L(L); P.at = S.R.sort.map(x => IT[x].c); P.ok = 1; P.sel = -1; P.msg = okMsg; }, re1:L => { L.P.sort = null; sort1L(L); },
    md1:(L, v) => { L.md = v; }, ea:(L, v) => stp1(L, 0, v), eb:(L, v) => stp1(L, 1, v),
    go1:L => { if(L.ph) return; const a = many(luck, L.pr, 500), c = a.map((v, i) => v + L.F[i]), n = sumN(c), k = c[c.length - 1]; L.R = { c, n, k, s:k / n }; L.ph = 1; const d = L.g.map(v => Math.abs(v / 100 - L.R.s)); if(Math.abs(d[0] - d[1]) < 1e-9){ L.pt[0]++; L.pt[1]++; } else L.pt[d[0] < d[1] ? 0 : 1]++; goRun("d5", 0, 1, { one:2400 }); }, nx1:L => { L.rd++; rnd1(L, luck); },
    ox1:(L, v) => { if(L.own.x !== v) L.own = { x:v, H:[[]] }; }, un1:L => { const H = L.own.H; if(!H[H.length - 1].length && H.length > 1) H.pop(); H[H.length - 1].pop(); }, ng1:L => { const H = L.own.H; if(H[H.length - 1].length && H.length < 12) H.push([]); }
  };
  const HAND1 = {
    at:p => { const V = G.vw; if(!V) return null; if(V.pin){ const t = V.pin.findIndex(z => Math.abs(p[0] - z[0]) < G.u * 1.3 && Math.abs(p[1] - z[1]) < G.u * 1.5); return t < 0 ? null : { t, drag:1 }; } if(V.way){ const w = V.way.findIndex(r => inR(r, p, 2)); return w < 0 ? null : { w }; } if(V.tl){ const i = V.tl.findIndex(r => inR(r, p, 2)); if(i >= 0) return { i, drag:1 }; const j = V.bin.findIndex(r => inR(r, p, 2)); return j < 0 ? null : { j }; } return null; },
    down:(z, L) => { if(z.t != null){ z.F = G.vw.F; return true; } if(z.w != null){ const H = L.own.H; if(sumN(H.map(h => h.length)) < 999) H[H.length - 1].push(z.w); return false; } const P = sort1L(L); if(P.ok) return false; P.msg = ""; if(z.j != null){ if(P.sel >= 0){ P.at[P.sel] = z.j + 1; P.sel = -1; } return false; } const r = G.vw.tl[z.i]; z.r = r; z.bin = G.vw.bin; z.was = P.sel; P.sel = z.i; P.d = { i:z.i, x:r.x + r.w / 2, y:r.y + r.h / 2 }; return true; },
    move:(p, z, L) => { if(z.t != null){ if(L.ph) return; const s = ST1[S.set.lvl]; L.g[z.t] = clamp(Math.round((p[0] - z.F.x) / z.F.w * 100 / s) * s, 0, 100); return; } const P = sort1L(L); if(!z.p0) z.p0 = p.slice(); if(Math.hypot(p[0] - z.p0[0], p[1] - z.p0[1]) > 7) z.mv = 1; if(z.mv) P.d = { i:z.i, x:p[0], y:p[1] }; z.p = p; },
    up:z => { if(z.t != null) return; const P = sort1L(needLive()); P.d = null; if(z.mv && z.p){ const j = z.bin.findIndex(r => inR(r, z.p, 6)); P.at[z.i] = j + 1; P.sel = -1; } else if(z.was >= 0 && z.was !== z.i && P.at[z.i] && P.at[z.was] !== P.at[z.i]){ P.at[z.was] = P.at[z.i]; P.sel = -1; } else P.sel = z.was === z.i ? -1 : z.i; }
  };
  /* ---------------- the ways it can land, side by side ---------------- */
  /* o = { n: how many times each way, q: question marks, big: the most room for one, tap } → where each one is */
  function landR(sp, key, b, x, o){
    const u = G.u, T = TRY[x], m = T.W.length, B = boxes(b, m, u * .6), f = Math.min(ft(1.02), ...T.sh.map(t => (B[0].w - u * .3) / txW(t, 1, "ui"))), nh = o.n || o.q ? u * 1.75 : 0, lh = u * 1.35, ph = b.h - nh - lh - u * (o.tap ? .8 : .25), s = Math.min(ph / .92, B[0].w * .95, u * (o.big || 8)), gy = b.y + ph - Math.max(0, ph - s * .92) * .5, P = [];
    B.forEach((r, i) => { const xc = r.x + r.w / 2, c = SHC[T.C[i]], up = s * footL(x, i); if(o.tap) boxS(sp, key + "t" + i, r, c[0] + "55", c[1], { sw:2.4 }); sp.push(rawS(key + i, `<path d="M${f1(xc - s * .5)} ${f1(gy)}H${f1(xc + s * .5)}" stroke="#94a3b8" stroke-width="2.4" stroke-linecap="round"/>${landH(x, xc, gy - up, s, i)}`, { z:1, o:o.dim != null && o.dim !== i ? .45 : 1 })); wdS(sp, key + "w" + i, xc, gy + lh, T.sh[i], f, c[1]); if(o.n) wdS(sp, key + "n" + i, xc, gy + lh + nh, String(o.n[i]), u * 1.75, c[1], { cnt:true }); else if(o.q) wdS(sp, key + "q" + i, xc, gy + lh + nh, "?", u * 1.75, "#be185d"); P.push({ x:xc, y:gy - up, s, r }); }); return P;
  }
  const cntW = (L, n, m) => { const c = Array(m).fill(0); for(let i = 0; i < n; i++) c[L[i]]++; return c; };
  function scene1(k){
    const sp = [], u = G.u, q = S.q, R = S.R; if(G.card){ landR(sp, "l", { x:10, y:4, w:G.W - 20, h:G.H - 8 }, q.x, { q:true }); return sp; }
    const id = idC(k), b = roomB(k, 1.3), L = needLive(), H = bubH(b), g = i => got(k, i), { T, m, e } = R; if(id === "live") return live1S(sp, k, b, H, L);
    const say = { call:`Drop ${T.nm}. What’s the chance it lands ${R.ev}?`, sort:"Count it, or try it?", rule:"Can we count it?", drop:`Group 1: ${R.N[0]} drops`, again:`Group 2: ${R.N[1]} drops`, tog:`All ${R.N.length} groups: ${R.tot} drops`, next:`The next ${R.nx} drops` }[id]; bubS(sp, "b", b, say); const ar = aboveB(b, H + u * .4, u * .2);
    if(id === "call"){ const h = Math.min(ar.h, u * 15); landR(sp, "l", { x:ar.x, y:ar.y + (ar.h - h) * midY(), w:ar.w, h }, q.x, { q:true, big:9 }); return sp; }
    if(id === "sort") return sort1S(sp, k, ar, L, R);
    if(id === "rule"){ const v = g("rule"), gp = u * 1.1, hh = Math.min((ar.h - gp) / 2, u * 9.4), y0 = ar.y + (ar.h - 2 * hh - gp) * midY(), o1 = { lab:labW(), rh:1.75, bot:0 }, o2 = { lab:labW(), rh:1.75 }, A = { x:ar.x, y:y0, w:ar.w, h:hh }, B = { x:ar.x, y:y0 + hh + gp, w:ar.w, h:hh }, F1 = rowsR(A, 1, o1), F2 = rowsR(B, 1, o2), pw = F1.w / 6, s = Math.min(pw * .74, hh - hgtR(1, o1) * u - u * .6); sp.push(rawS("dc", [1, 2, 3, 4, 5, 6].map(i => dieH(F1.X((i - .5) / 6), F1.y(0) - s / 2 - u * .45, s, i, i === 6 ? SHC.r[1] : null)).join(""), { z:1 })); nameR(sp, "nm1", F1, 0, "a 6"); const F = F1.X(0), wv = F1.w / 6; sp.push(rawS("db", `<rect x="${f1(F)}" y="${f1(F1.y(0))}" width="${f1(F1.w)}" height="${f1(F1.h(0))}" rx="3" fill="#fff" stroke="${COL.line}" stroke-width="1.6"/>${[1, 2, 3, 4, 5].map(i => `<path d="M${f1(F + i * wv)} ${f1(F1.y(0))}v${f1(F1.h(0))}" stroke="#94a3b8" stroke-width="1.4"/>`).join("")}<rect x="${f1(F + 5 * wv)}" y="${f1(F1.y(0))}" width="${f1(wv)}" height="${f1(F1.h(0))}" rx="3" fill="${SHC.r[0]}" stroke="${SHC.r[1]}" stroke-width="2"/>`, { z:1 })); { const fz = Math.min(ft(.95), F1.h(0) * .84); wdS(sp, "dh", F + 5 * wv - u * .4, F1.y(0) + F1.h(0) / 2 + fz * .36, "1 of 6", fz, SHC.r[1], { a:"end", halo:true, z:3 }); } landR(sp, "l", { x:F2.x, y:B.y, w:F2.w, h:F2.y(0) - B.y - u * .3 }, q.x, { big:6 }); nameR(sp, "nm2", F2, 0, R.evs); blankR(sp, "bk", F2, 0, v > .5 ? "we have to try it" : "?"); endsR(sp, "en", F2); return sp; }
    /* the results: a picture of the ways it landed, and under it a bar for every group on the same line from 0 to 1 */
    const ng = R.N.length, n = ng + 2, o = { lab:labW(), rh:ng > 4 ? 1.42 : 1.55, big:[n - 1] }, hR = hgtR(n, o) * u, th = Math.min(ar.h - hR - u * .7, u * 10.4), y0 = ar.y + (ar.h - hR - u * .7 - th) * midY(), F = rowsR({ x:ar.x, y:y0, w:ar.w, h:hR + u * .7 + th }, n, o), top = { x:ar.x, y:y0, w:ar.w, h:th }, pl = i => k < IDX[i] ? 0 : k === IDX[i] ? seg(G.e, .06, .94) : 1, t1 = pl("drop"), t2 = pl("again"), tt = k < IDX.tog ? 0 : k === IDX.tog ? G.e : 1, sh = [t1, t2], at = i => { const L2 = R.ord[i], t = i < 2 ? sh[i] : ease(seg(tt, .02 + .5 * (i - 2) / Math.max(1, ng - 2), .5 + .3 * (i - 1) / Math.max(1, ng - 2))); return Math.min(R.N[i], Math.floor(R.N[i] * Math.pow(t, i < 2 ? 1.35 : 1) + 1e-6)); };
    const now = id === "drop" ? 0 : id === "again" ? 1 : -1, C = now >= 0 ? cntW(R.ord[now], at(now), m) : R.ord.map((o2, i) => cntW(o2, at(i), m)).reduce((a, c) => a.map((v, j) => v + c[j])), P = landR(sp, "l", top, q.x, { n:C, big:7 });
    if(now >= 0 && k === S.step && G.e < .94){ const f = R.N[now] * Math.pow(sh[now], 1.35), j = Math.min(R.N[now] - 1, Math.floor(f)), z = f - j, w = R.ord[now][j], a = P[w], x0 = top.x + top.w / 2, y0 = top.y - u * 2; if(f < R.N[now]) sp.push(rawS("fly", landH(q.x, lerp(x0, a.x, z), lerp(y0, a.y, z * z), a.s * .8, 0, 40 + 500 * z * (j % 2 ? 1 : -1)), { z:3, o:.9 })); }
    nameR(sp, "r0", F, 0, "Expected", { c:"#be185d" }); blankR(sp, "bk", F, 0, "nobody can count this one"); for(let i = 0; i < ng; i++){ const c = at(i), kk = cntW(R.ord[i], c, m)[e], on = i < 2 ? i <= now || now < 0 : tt > 0; nameR(sp, "g" + i, F, i + 1, `Group ${i + 1}`, { o:on ? 1 : .35 }); gotR(sp, "gb" + i, F, i + 1, kk, c, { c:T.C[e], o:on ? 1 : .35, t:c ? undefined : "" }); }
    const ta = seg(tt, .62, 1); nameR(sp, "all", F, n - 1, "Everyone", { o:ta > 0 ? 1 : .35 }); gotR(sp, "alb", F, n - 1, R.k * ta, R.tot * (ta > 0 ? 1 : 0), { c:T.C[e], o:ta > 0 ? 1 : .35, t:ta >= 1 ? undefined : "" }); endsR(sp, "en", F); if(id === "next") lineT(sp, "tg", F.X(R.p), F.y(1) - u * .1, F.base, SHC[T.C[e]][1], seg(G.e, .3, 1)); return sp;
  }
  /* the six to sort, and the two boxes */
  function sort1S(sp, k, ar, L, R){
    const u = G.u, P = sort1L(L), done = P.ok || k !== S.step, A = done ? R.sort.map(x => IT[x].c) : P.at, cols = ar.w > u * 34 ? 3 : 2, bh = done ? Math.min(ar.h, u * 19) : Math.min(ar.h * .46, u * 12.5), ga = u * .7, bin = boxes({ x:ar.x, y:done ? ar.y + (ar.h - bh) * midY() : ar.y + ar.h - bh, w:ar.w, h:bh }, 2, ga), hd = u * 2, tp = { x:ar.x, y:ar.y, w:ar.w, h:ar.h - bh - ga }, cw = (tp.w - ga * (cols - 1)) / cols, rows = 6 / cols, ch = Math.min((tp.h - ga * .7 * (rows - 1)) / rows, u * 6.2), y0 = tp.y + (tp.h - rows * ch - (rows - 1) * ga * .7) / 2, D = P.d, TL = [];
    [["Count it", "r0", "#eff6ff", "#1d4ed8"], ["Try it", "r1", "#fff7ed", "#c2410c"]].forEach(([t, key, f, c], j) => { boxS(sp, "bn" + j, bin[j], f, c, { sw:2.6, dash:done ? null : "9 6" }); fitT(sp, "bt" + j, bin[j].x + bin[j].w / 2, bin[j].y + u * 1.45, t, bin[j].w - u, ft(1.2), c); void key; });
    const cnt = [0, 0]; R.sort.forEach((x, i) => { const a = A[i]; let r; if(D && D.i === i){ const w = Math.min(cw, u * 13), h = ch * .9; r = { x:D.x - w / 2, y:D.y - h / 2, w, h }; } else if(a){ const B = bin[a - 1], j = cnt[a - 1]++, over = A.filter(v => v === a).length > 3, c2 = over ? 2 : 1, w = (B.w - u * .6 - (c2 - 1) * u * .3) / c2, h = (B.h - hd - u * .4) / 3 - u * .2; r = { x:B.x + u * .3 + (j % c2) * (w + u * .3), y:B.y + hd + Math.floor(j / c2) * (h + u * .2), w, h, m:1 }; } else r = { x:tp.x + (i % cols) * (cw + ga), y:y0 + Math.floor(i / cols) * (ch + ga * .7), w:cw, h:ch }; TL[i] = r; const on = P.sel === i && !done, s = Math.min(r.h * (r.m ? .84 : .8), r.w * (r.m ? .22 : .3)), sm = done && r.h > u * 3.4, tw = r.w - s - u * 1, W = fitW(IT[x].w, tw, Math.min(ft(1), r.h * (sm ? .26 : r.m ? .4 : .3)), r.m ? 7 : 8.5), xm = r.x + s + u * .5 + tw / 2 + u * .1, f2 = Math.min(ft(.98), r.h * .25, tw / txW(IT[x].s, 1, "ui")); sp.push(rawS("tl" + i, `<rect x="${f1(r.x)}" y="${f1(r.y)}" width="${f1(r.w)}" height="${f1(r.h)}" rx="${f1(u * .5)}" fill="${on ? "#fdf2f8" : "#fff"}" stroke="${on ? "#db2777" : "#94a3b8"}" stroke-width="${on ? 3.4 : 1.8}"/>${icoH(x, r.x + u * .3 + s / 2, r.y + r.h / 2, s)}${linesS(W, xm, r.y + r.h * (sm ? .37 : .5), COL.ink)}${sm ? oneText(xm, r.y + r.h * .84, IT[x].s, f2, "middle", "ui", IT[x].c === 1 ? "#1d4ed8" : "#c2410c", 1, false) : ""}`, { z:D && D.i === i ? 4 : 2 })); });
    if(k === S.step && liveOn() && !done) G.vw = { tl:TL, bin }; return sp;
  }
  function live1S(sp, k, b, H, L){
    const u = G.u, ar = aboveB(b, H + u * .4, u * .2), lv = k === S.step && liveOn(); if(L.md === "own"){ const o = L.own, T = TRY[o.x], m = T.W.length, e = m - 1, Hs = o.H, ns = Math.min(4, Hs.length), from = Hs.length - ns, F = rowsR(ar, 5, { lab:labW(), rh:1.5, big:[4] }), hR = hgtR(5, { rh:1.5, big:[4] }) * u, all = [].concat(...Hs), C = cntW(Hs[Hs.length - 1], Hs[Hs.length - 1].length, m); bubS(sp, "b", b, `Group ${Hs.length}: how did it land?`); const P = landR(sp, "o", { x:ar.x, y:ar.y, w:ar.w, h:Math.min(ar.h - hR - u * .7, u * 13) }, o.x, { n:C, big:7, tap:true }); for(let i = 0; i < ns; i++){ const h = Hs[from + i]; nameR(sp, "og" + i, F, 4 - ns + i, `Group ${from + i + 1}`); gotR(sp, "ob" + i, F, 4 - ns + i, h.filter(v => v === e).length, h.length, { c:T.C[e] }); } nameR(sp, "oa", F, 4, "Everyone"); gotR(sp, "oab", F, 4, all.filter(v => v === e).length, all.length, { c:T.C[e] }); endsR(sp, "oe", F, { from:4 - ns }); if(lv) G.vw = { way:P.map(p => p.r) }; return sp; }
    const T = TRY[L.x], m = T.W.length, e = m - 1, n0 = FN1[S.set.lvl], run = lv || k === S.step ? runOf("d5") : null, t = L.ph ? run ? clamp(run.t / run.len, 0, 1) : 1 : 0, n = L.ph ? Math.round(n0 + (L.R.n - n0) * t * t) : n0, C = L.ph ? T.W.map((w, i) => t >= 1 ? L.R.c[i] : Math.round(L.F[i] + (L.R.c[i] - L.F[i]) * t * t)) : L.F, kk = C[e], o = { lab:labW(), rh:2, bot:1.55 }, bt = Math.min(ar.h * .5, u * 9.6), F = rowsR({ x:ar.x, y:ar.y, w:ar.w, h:ar.h - u * 2.6 }, 1, { lab:labW(), rh:2.3 }), top = { x:ar.x, y:ar.y, w:ar.w, h:F.y(0) - u * 3.6 - ar.y };
    bubS(sp, "b", b, L.ph ? t < 1 ? "500 more drops…" : `${uw(T.W[e])}: ${p1x(L.R.s)} of ${kn(L.R.n)} drops` : `${uw(T.nm.replace(/^a /, "A "))}: what’s your estimate?`); const hh = Math.min(top.h, u * 13); landR(sp, "g", { x:top.x, y:top.y + (top.h - hh) * midY(), w:top.w, h:hh }, L.x, { n:C, big:8 });
    nameR(sp, "gn", F, 0, T.sh[e]); gotR(sp, "gb", F, 0, kk, Math.max(1, sumN(C)), { c:T.C[e], t:`${kn(kk)} of ${kn(sumN(C))}` });  endsR(sp, "ge", F, { hide:v => Math.abs(L.g[1] / 100 - v) < .045 });
    const pin = L.g.map((v, i) => { const x = F.X(v / 100), y = i ? F.base + u * 2.75 : F.y(0) - u * 1.5, c = TMC[i] === "p" ? "#7c3aed" : "#0d9488", y1 = i ? F.y(0) + F.h(0) : F.y(0); sp.push(rawS("pn" + i, `<path d="M${f1(x)} ${f1(y1 + (i ? 0 : F.h(0)))}V${f1(y)}" stroke="${c}" stroke-width="3.4"${i ? ` stroke-dasharray="6 4"` : ` stroke-dasharray="6 4"`}/><circle cx="${f1(x)}" cy="${f1(y)}" r="${f1(u * .98)}" fill="${c}" stroke="#fff" stroke-width="2.4"/>${oneText(x, y + u * .42, TMK[i], u * 1.15, "middle", "ui", "#fff", 1, false)}`, { z:3 })); const lf = v > 80; wdS(sp, "pt" + i, x + u * (lf ? -1.25 : 1.25), y + u * .36, `${v}%`, ft(1), c, { a:lf ? "end" : "start", halo:true, z:3 }); return [x, y]; });
    if(lv && !L.ph) G.vw = { pin, F }; return sp;
  }

  /* ================= tab 2: fair or loaded? ================= */
  /* a secret die: a fair one, or one that lands on one number too often. p: how often; any: we aren’t told which number */
  const LD = { a:{ p:[1, 2], w:"half of the time", n:[10, 40], any:0 }, b:{ p:[1, 3], w:"a third of the time", n:[20, 60], any:0 }, c:{ p:[1, 3], w:"a third of the time", n:[20, 100], any:1 } };
  const FN2 = ["", "one", "two", "three", "four", "five", "six"], FS2 = ["", "ones", "twos", "threes", "fours", "fives", "sixes"], fcs = f => FS2[f], fc1 = f => FN2[f], F0 = [1, 2, 3, 4, 5, 6];
  const mk2 = (l, r) => ({ f:l === "a" ? 6 : 1 + Math.floor(r() * 6), N:pkR(r, { a:[12, 18, 24, 30], b:[18, 24, 30, 36], c:[30, 36, 60, 90] }[l]), x:r() < .5 ? 0 : 1, s:1 + Math.floor(r() * 9999) });
  const L2 = { a:[{ f:6, N:30, x:1, s:3 }, { f:6, N:12, x:0, s:5 }, { f:6, N:24, x:1, s:8 }], b:[{ f:6, N:30, x:1, s:2 }, { f:1, N:24, x:0, s:4 }, { f:5, N:36, x:1, s:9 }], c:[{ f:2, N:60, x:0, s:6 }, { f:6, N:30, x:1, s:7 }, { f:4, N:36, x:1, s:12 }] };
  /* the exact chance that the tallest of the six columns is m high after n rolls: q = the chance of each face */
  const MXD = new Map();
  function topP(n, q){ const id = n + "|" + q.map(v => v.toFixed(5)).join(); let o = MXD.get(id); if(o) return o; const W = q.map(p => [...Array(n + 1).keys()].map(j => Math.exp(j * Math.log(p * n) - p * n - lnF(j)))), cum = m => { let A = Array(n + 1).fill(0); A[0] = 1; W.forEach(w => { const B = Array(n + 1).fill(0); for(let a = 0; a <= n; a++) if(A[a]) for(let j = 0, J = Math.min(m, n - a); j <= J; j++) B[a + j] += A[a] * w[j]; A = B; }); return A[n] * Math.exp(lnF(n) - n * Math.log(n) + n); }; o = []; let was = 0; for(let m = 0; m <= n; m++){ const c = m * 6 < n ? 0 : cum(m); o.push(Math.max(0, c - was)); was = c; if(c > 1 - 1e-10) break; } while(o.length <= n) o.push(0); MXD.set(id, o); return o; }
  const ldQ = (l, f) => { const p = LD[l].p[0] / LD[l].p[1]; return F0.map(i => i === f ? p : (1 - p) / 5); }, FAIR = F0.map(() => 1 / 6);
  /* the results a fair and a loaded die give, as exact chances: how many of the number we watch, or how tall the tallest column is */
  const two2 = (l, n) => LD[l].any ? [topP(n, FAIR), topP(n, ldQ(l, 6))] : [pmf(n, 1 / 6), pmf(n, LD[l].p[0] / LD[l].p[1])];
  const best2 = (l, n) => { const [a, b] = two2(l, n); return a.reduce((s, v, i) => s + Math.max(v, b[i]), 0) / 2; };
  const tail2 = (P, k) => P.reduce((s, v, i) => s + (i >= k ? v : 0), 0);
  function derive2(q){
    if(q.C){ const n = sumN(q.C), k = q.C[q.f - 1]; return { q, l:"b", own:1, n, k, e:n / 6, P:tail2(pmf(n, 1 / 6), k), D:LD.b }; }
    const l = q.l === "own" ? "b" : q.l, D = LD[l], P1 = rat(D.p[0], D.p[1]), n1 = D.n[0], n2 = D.n[1], [a1, b1] = two2(l, n1), [a2, b2] = two2(l, n2), r = seedR("d2", q.s, q.f, q.x); let k1 = 0, z = 9; a1.forEach((v, k) => { const d = Math.abs(Math.log((v + 1e-12) / (b1[k] + 1e-12))); if(v > .03 && b1[k] > .03 && d < z){ z = d; k1 = k; } });
    /* 60 rolls of the die in the box: near the middle of what that die does, and clearly nearer to its own kind */
    const M = q.x ? b2 : a2, O2 = q.x ? a2 : b2, ks = M.map((v, k) => [v, k]).filter(([v, k]) => v > .04 && M[k] > 8 * O2[k]).map(z2 => z2[1]), k2 = ks.length ? pkR(r, ks) : M.indexOf(Math.max(...M));
    /* the six columns for the first rolls: the number we watch comes up k1 times; the others share the rest */
    const spread = (n, k, f) => { const o = F0.map(() => 0); o[f - 1] = k; let left = n - k; for(let i = 0; left > 0 && i < 9999; i++){ const j = Math.floor(r() * 6); if(j === f - 1 || o[j] >= k - 1 && D.any) continue; if(o[j] > Math.ceil((n - k) / 5) + 1) continue; o[j]++; left--; } return o; };
    return { q, l, D, P1, any:D.any, n1, n2, a1, b1, a2, b2, k1, k2, C1:spread(n1, k1, q.f), C2:spread(n2, k2, q.f), eF:q.N / 6, eL:q.N * D.p[0] / D.p[1], six:shR(r, [q.f, q.f].concat(shR(r, F0.filter(v => v !== q.f)).slice(0, 4))), d1:best2(l, n1), d2:best2(l, n2) };
  }
  function steps2(add0, q, R){
    if(q.C) return own2(add0, q, R);
    const add = mixAdd(add0, q), { f, N, x } = q, { D, eF, eL, n1, n2, k1, k2, any, l } = R, fs = fcs(f), wL = `${FR(D.p[0], D.p[1])}`, two6 = tail2(pmf(6, 1 / 6), 2);
    add("exp", "If it’s fair", any ? "There’s a die in the box. It may be loaded: one of its numbers comes up too often." : `There’s a die in the box. It may be loaded: ${fs} come up too often.`, { dur:900, ask:askZ(`Roll a fair die ${N} times. How many ${fs} do you expect?`, [[eF, Yes(`${FR(1, 6)} of ${N} is ${eF}.`)], [N / 2, `That’s half of the rolls. A ${fc1(f)} is only 1 of 6 faces.`], [6, `There are 6 faces. Share ${N} rolls between them.`], [1, "1 of the 6 faces, but there are more rolls than that."], [eF * 2, `Share ${N} rolls between 6 faces.`]]), w:[LINE(`Fair: ${FR(1, 6)} × ${N} = ${eF}`, { gate:"exp" })] });
    add("exl", "If it’s loaded", any ? `Suppose it’s loaded: a ${fc1(f)} comes up ${D.w}.` : `The loaded die shows a ${fc1(f)} ${D.w}.`, { dur:900, ask:askZ(`Roll the loaded die ${N} times. How many ${fs} do you expect?`, [[eL, Yes(`${wL} of ${N} is ${eL}.`)], [eF, "That’s what a fair die gives."], [N, `Then every roll would be a ${fc1(f)}.`], [D.p[1], `Work out ${wL} of ${N}.`]]), w:[LINE(`Loaded: ${wL} × ${N} = ${eL}`, { gate:"exl" })] });
    add("few", "Six rolls", `Somebody rolled the secret die 6 times. Two of them were ${fs}.`, { dur:1900, ask:askK("Two out of six! Make the call.", [["It’s loaded", `Maybe. But a fair die gives two or more ${fs} in 6 rolls ${i100(two6)}.`], ["It’s fair", `Maybe. But you expected 1 ${fc1(f)} in 6 rolls, and got 2.`], ["We can’t tell yet", Yes(`a fair die gives two or more ${fs} in 6 rolls ${i100(two6)}.`)]], 2), w:[SENT("Six rolls can’t tell us much.", { gate:"few" })] });
    const both = any ? `One number came up ${k1} times. Did fair dice do that too?` : `The secret die gave ${k1} ${fs}. Which row is it from?`;
    add("dots", `${n1} rolls`, any ? `We don’t know which number to watch, so watch the tallest column. Each dot is one die, rolled ${n1} times.` : `Each dot is one die, rolled ${n1} times. 100 are fair, and 100 are loaded.`, { dur:1800, ask:askD(both, [["It could be either", Yes(`both rows have dots at ${k1} of ${n1}.`)], ["It must be loaded", `Look up and down the pink line. Some fair dice did that too.`], ["It must be fair", `Look up and down the pink line. Some loaded dice did that too.`]]), w:[SENT(`After ${n1} rolls, the best call is right ${i100(R.d1)}.`, { gate:"dots" })] });
    add("more", `${n2} rolls`, `The same 200 dice, rolled ${n2} times each. The secret die: ${any ? `one number came up ${k2} times` : `${k2} ${fs}`}.`, { dur:2000, ask:askK("Make the call now.", [["Loaded is the better call", x ? Yes(`that’s where the loaded dice are. Hardly any fair ones got there.`) : `Look at the pink line. That’s where the fair dice are.`], ["Fair is the better call", x ? `Look at the pink line. Hardly any fair dice got that far.` : Yes(`that’s where the fair dice are. Hardly any loaded ones are there.`)], ["We still can’t tell", "The two rows have pulled apart now. One call is much better than the other."]], x ? 0 : 1), w:[SENT(`After ${n2} rolls, the best call is right ${i100(R.d2)}.`, { gate:"more" })] });
    add("why", "Why more rolls?", `The same dice, with ${n1} rolls each and then with ${n2}.`, { dur:900, ask:askD(`Why do ${n2} rolls tell us more than ${n1}?`, [["The two rows pull apart", Yes(`each kind of die settles near its own chance${any ? "" : `: ${S.set.form === "f" ? `${FR(1, 6)} and ${wL}` : S.set.form === "d" ? `about ${vs(1 / 6, 2)} and ${isInt(r6(R.P1.v * 100)) ? "" : "about "}${vs(R.P1.v, 2)}` : `${p1x(1 / 6)} and ${p1x(R.P1.v)}`}`}.`)], [any ? "Every number comes up more often" : `There are more ${fs}`, "There are more of every number. Look at the share, not how many."], ["The die gets fairer as you roll it", "The die never changes. Only our picture of it gets clearer."]]), w:[SENT("More rolls: each kind of die settles near its own chance.", { gate:"why" })] });
    if(l !== "a") add("sure", "Could we be certain?", `${n1} rolls: right ${i100(R.d1)}. ${n2} rolls: ${i100(R.d2)}.`, { dur:700, ask:askD("How many rolls until we are certain?", [["We never are, but we get very close", Yes("a fair die could do anything. It just hardly ever does.")], ["600: then a fair die gives 100 of each", "It gives about 100 of each. Exactly 100 of each almost never happens."], [`${n2 * 2}`, `The best call is right ${i100(best2(l, n2 * 2)).replace("nearly every time", "nearly every time, but not every time")}.`]]), w:[SENT("We can be nearly sure. We can’t be certain.", { gate:"sure" })] });
    add("live", "The secret die", "Every ten rolls cost a point. Make your call when you’re sure enough.", liveD({ tipNow:() => needLive().md === "own" ? "Roll your paper die. Tap the number you got." : "Every ten rolls cost a point. Make your call when you’re sure enough." }));
  }
  /* the class’s own paper die */
  function own2(add0, q, R){
    const add = mixAdd(add0, q), { n, k, e, P } = R, fs = fcs(q.f), E = Math.round(e), i = P >= .2 ? 0 : P >= .05 ? 1 : 2, why = `A fair die gives ${k} or more ${fs} in ${n} rolls ${i100(P)}.`;
    add("oexp", "If it’s fair", `You rolled your die ${n} times. You’re watching the ${fs}.`, { dur:700, ask:askZ(`If it’s fair, about how many ${fs} do you expect?`, [[E, Yes(`${FR(1, 6)} of ${n} is ${isInt(e) ? E : `about ${E}`}.`)], [Math.round(n / 2), `That’s half of the rolls. A ${fc1(q.f)} is only 1 of 6 faces.`], [6, `There are 6 faces. Share ${n} rolls between them.`], [2 * E + 1, `Share ${n} rolls between 6 faces.`], [1, "There are a lot more rolls than that."]]), w:[LINE(`Fair: ${FR(1, 6)} × ${n} ${isInt(e) ? "=" : "≈"} ${E}`, { gate:"oexp" })] });
    add("osee", "What you got", `${k} ${fs}. A fair die gives about ${E}.`, { dur:1500, ask:askK(`How often does a fair die give ${k} or more?`, [["Often", i === 0 ? Yes(why.replace(/^A /, "a ")) : why], ["Sometimes", i === 1 ? Yes(why.replace(/^A /, "a ")) : why], ["Hardly ever", i === 2 ? Yes(why.replace(/^A /, "a ")) : why]], i), w:[LINE(`${uw(fs)}: observed ${shE(k, n)}`, { gate:"osee" }), SENT(i === 2 ? "Loaded is the better call." : "It could be fair. More rolls would tell us more.", { gate:"osee", ans:true })] });
    add("live", "The secret die", "Every ten rolls cost a point. Make your call when you’re sure enough.", liveD({ tipNow:() => needLive().md === "own" ? "Roll your paper die. Tap the number you got." : "Every ten rolls cost a point. Make your call when you’re sure enough." }));
  }
  /* ---------------- the game: the pot starts at 10, and every ten rolls take 1 out ---------------- */
  function rnd2(L, r){ const l = S.set.lvl; L.x = r() < .5 ? 0 : 1; L.f = LD[l].any ? 1 + Math.floor(r() * 6) : 6; L.w = l === "a" ? 6 : LD[l].any ? 0 : L.f; L.C = F0.map(() => 0); L.n = 0; L.cl = [null, null]; L.at = [0, 0]; L.open = 0; L.big = null; L.last = []; }
  const live2 = () => { const L = { P:{}, md:S.q.C ? "own" : "game", pt:[0, 0], rd:1, own:S.q.C ? { C:S.q.C.slice(), H:[].concat(...S.q.C.map((c, i) => Array(c).fill(i))), w:S.q.f } : { C:F0.map(() => 0), H:[], w:6 } }; rnd2(L, seedR("lv2", qSig(S.q))); return L; };
  const potOf = n => Math.max(1, 11 - Math.max(1, n / 10)), rolD = L => { const Q = L.x ? ldQ(S.set.lvl, L.f) : FAIR; return drawW(luck, Q); };
  function live2Card(){
    const L = needLive(), sw2 = modeC("md2", [["game", "The secret die", L.md === "game"], ["own", "Our paper die", L.md === "own"]]);
    if(L.md === "own"){ const o = L.own, n = sumN(o.C), k = o.C[o.w - 1], P = n ? tail2(pmf(n, 1 / 6), k) : 1, e = n / 6; return `${sw2}${vsay("Tap a number for every roll. Which number are you watching?")}<div class="thr3">${F0.map(i => chip("ow2", i, String(i), o.w === i ? " on" : "")).join("")}</div>${n ? vsay(`${n} roll${n === 1 ? "" : "s"}: a fair die gives about ${vs(e, 1)} of each. You got ${k} ${fcs(o.w)}.`) : ""}${n >= 10 && k > e ? vsay(`A fair die gives ${k} or more ${fcs(o.w)} ${i100(P)}.${P < .05 ? " So loaded is the better call." : " So we can’t tell yet."}`, P < .05 ? "bad" : "") : n && n < 10 ? vsay("Keep rolling.") : ""}<div class="ovBtns">${chip("un2", 1, "Undo", "", !o.H.length)}${chip("cl2", 1, "A new die", "", !n)}</div>`; }
    const tm = tmT(L.pt.map(v => String(v).replace("-", "−"))), D = LD[S.set.lvl], pot = potOf(L.n), rule = `Loaded means ${L.w ? `a ${fc1(L.w)}` : "one number"} comes up ${D.w}.`; if(!L.open){ const run = runOf("r2"); return `${tm}<div class="vHead">Round ${L.rd}: worth ${pot} point${pot === 1 ? "" : "s"}</div>${L.n ? "" : vsay(`${rule} A right call wins the points. A wrong one loses them.`)}<div class="ovBtns">${chip("rl2", 1, L.n ? "Roll 10 more" : "Roll it 10 times", L.n ? "" : " go", !!run || L.n >= 100)}</div>${L.n ? [0, 1].map(t => L.cl[t] == null ? `<div class="lk"><span>${tmN(t)}</span><span>${chip("ca2", `${t}0`, "Fair", "", !!run)} ${chip("ca2", `${t}1`, "Loaded", "", !!run)}</span></div>` : `<div class="lk"><span>${tmN(t)}</span><span>called it for ${L.at[t]}</span></div>`).join("") : sw2}`; }
    return `${tm}${vsay(`It was ${L.x ? `loaded${L.w ? "" : `: a ${fc1(L.f)} comes up ${D.w}`}` : "fair"}.`, "good")}${[0, 1].map(t => vsay(`${tmN(t)} said ${L.cl[t] ? "loaded" : "fair"} after ${(11 - L.at[t]) * 10 > 100 ? 100 : (11 - L.at[t]) * 10} rolls: ${L.cl[t] === L.x ? `wins ${L.at[t]}` : `loses ${L.at[t]}`}.`, L.cl[t] === L.x ? "good" : "bad")).join("")}${L.big ? vsay("1,000 rolls: now you can see it.") : ""}<div class="ovBtns">${chip("bg2", 1, "Roll it 1,000 times", "", !!L.big)}${chip("nx2", 1, "Next die", " go")}</div>${sw2}`;
  }
  const ACT2 = {
    md2:(L, v) => { L.md = v; }, rl2:L => { if(L.open || L.n >= 100 || runOf("r2")) return; L.last = []; L.was = L.C.slice(); for(let i = 0; i < 10; i++){ const j = rolD(L); L.last.push(j); L.C[j]++; } L.n += 10; goRun("r2", 0, 10, { gap:120, len:260, one:300 }); },
    ca2:(L, v) => { if(L.open || !L.n || runOf("r2")) return; const t = +v[0]; if(L.cl[t] != null) return; L.cl[t] = +v[1]; L.at[t] = potOf(L.n); if(L.cl.every(c => c != null)){ L.open = 1; [0, 1].forEach(i => { L.pt[i] += (L.cl[i] === L.x ? 1 : -1) * L.at[i]; }); } },
    bg2:L => { if(!L.open || L.big) return; const c = many(luck, L.x ? ldQ(S.set.lvl, L.f) : FAIR, 1000); L.big = c; goRun("g2", 0, 1, { one:1600 }); }, nx2:L => { L.rd++; rnd2(L, luck); },
    ow2:(L, v) => { L.own.w = +v; }, un2:L => { const o = L.own, j = o.H.pop(); if(j != null) o.C[j]--; }, cl2:L => { L.own = { C:F0.map(() => 0), H:[], w:L.own.w }; }
  };
  const HAND2 = { at:p => { const V = G.vw; if(!V || !V.col) return null; const i = V.col.findIndex(r => inR(r, p, 0)); return i < 0 ? null : { i }; }, down:(z, L) => { if(L.own.H.length < 600){ L.own.C[z.i]++; L.own.H.push(z.i); } return false; }, move:() => {}, up:() => {} };
  /* the box with the die in it: shut, or open */
  function boxH(x, y, s, o){ const w = s * .5, h = s * .38, op = o.open || 0; return `${op ? dieH(x, y - h * .55 - op * s * .16, s * .42, o.f || 6, o.c || null, 8) : ""}<path d="M${f1(x - w)} ${f1(y - h)}H${f1(x + w)}V${f1(y + h)}H${f1(x - w)}Z" fill="#c4b5fd" stroke="#5b21b6" stroke-width="3" stroke-linejoin="round"/>${op ? "" : `<path d="M${f1(x - w - s * .04)} ${f1(y - h - s * .1)}H${f1(x + w + s * .04)}V${f1(y - h + s * .03)}H${f1(x - w - s * .04)}Z" fill="#a78bfa" stroke="#5b21b6" stroke-width="3" stroke-linejoin="round"/>`}<text x="${f1(x)}" y="${f1(y + s * .17)}" font-size="${f1(s * .5)}" text-anchor="middle" class="ui" fill="#4c1d95">${op ? o.t || "" : "?"}</text>`; }
  /* six columns, one for each number. o = { n, w: the number we watch (0: none), e: [what fair expects, what loaded expects], tap } */
  function colS(sp, key, b, C, o){
    const u = G.u, n = sumN(C), lh = o.e == null ? 0 : u * 5.2, B = boxes({ x:b.x + Math.max(u, lh), y:b.y, w:b.w - Math.max(u, lh) - u * .4, h:b.h }, 6, u * .5), ds = Math.min(B[0].w * .62, u * 2.7), yb = b.y + b.h - ds - u * .5, h = yb - b.y - u * 1.6, top = Math.max(o.min || 4, ...C, ...(o.e || []).map(v => v * 1.08)), H = v => h * v / top; let s = "";
    C.forEach((c, i) => { const r = B[i], on = o.w === i + 1, z = on ? SHC.r : SHC.b; if(o.tap) boxS(sp, key + "t" + i, { x:r.x, y:b.y, w:r.w, h:b.h }, on ? "#fff1f2" : "#f8fafc", on ? "#fda4af" : "#cbd5e1", { sw:1.6 }); if(c) s += `<rect x="${f1(r.x + r.w * .12)}" y="${f1(yb - H(c))}" width="${f1(r.w * .76)}" height="${f1(H(c))}" rx="3" fill="${z[0]}" stroke="${z[1]}" stroke-width="2"/>`; s += dieH(r.x + r.w / 2, yb + u * .35 + ds / 2, ds, i + 1, on ? SHC.r[1] : null); });
    s += `<path d="M${f1(b.x + u * .6)} ${f1(yb)}H${f1(b.x + b.w - u * .2)}" stroke="${COL.line}" stroke-width="2.4"/>`; sp.push(rawS(key, s, { z:1 })); C.forEach((c, i) => { if(c || o.zero) wdS(sp, key + "n" + i, B[i].x + B[i].w / 2, yb - H(c) - u * .35, kn(c), Math.min(ft(1.1), B[i].w / txW(kn(Math.max(100, c)), 1, "ui")), o.w === i + 1 ? SHC.r[1] : COL.line, { cnt:true, halo:true }); });
    (o.e || []).forEach((v, j) => { if(!n && !o.min) return; const y = yb - H(v), c = j ? "#b91c1c" : "#475569"; sp.push(rawS(key + "e" + j, `<path d="M${f1(b.x + u * .6)} ${f1(y)}H${f1(b.x + b.w - u * .2)}" stroke="${c}" stroke-width="2.4" stroke-dasharray="8 5"/>`, { z:2 })); const nm = j ? "loaded" : "fair", f = Math.min(ft(.9), (lh - u * .5) / txW("loaded", 1, "ui")); wdS(sp, key + "f" + j, b.x + u * .2, y - u * .25, nm, f, c, { a:"start", halo:true, z:3 }); wdS(sp, key + "v" + j, b.x + u * .2, y + f * .95, vs(v, 1), f, c, { a:"start", halo:true, z:3 }); }); return B.map(r => ({ x:r.x, y:b.y, w:r.w, h:b.h }));
  }
  function scene2(k){
    const sp = [], u = G.u, q = S.q, R = S.R; if(G.card){ const s = Math.min(G.H * .82, 130); sp.push(rawS("bx", boxH(G.W * .3, G.H * .55, s, {}), { z:1 }), rawS("dc", [0, 1, 2].map(i => dieH(G.W * (.56 + .15 * i), G.H * .52, s * .44, [2, 6, 6][i], i ? SHC.r[1] : null)).join(""), { z:1 })); return sp; }
    const id = idC(k), b = roomB(k, 1.3), L = needLive(), H = bubH(b), g = i => got(k, i), { f, N } = q, { D, any } = R, ar = aboveB(b, H + u * .4, u * .2); if(id === "live") return live2S(sp, k, b, ar, L);
    if(q.C){ const see = id === "osee", t = see ? ease(seg(G.e, .05, .9)) : 0; bubS(sp, "b", b, see ? `Our die: ${R.k} ${fcs(q.f)} in ${R.n} rolls` : `Our die: ${R.n} rolls`); colS(sp, "co", { x:ar.x, y:ar.y, w:ar.w, h:Math.min(ar.h, u * 19) }, q.C.map(c => Math.round(c * t)), { w:q.f, e:g("oexp") > .5 || see ? [R.e] : [], min:Math.max(...q.C) }); return sp; }
    bubS(sp, "b", b, { exp:"Is the die in the box fair, or loaded?", exl:"Is the die in the box fair, or loaded?", few:"Six rolls of the secret die", dots:any ? `${R.n1} rolls: the most common number` : `${R.n1} rolls: how many ${fcs(f)}?`, more:any ? `${R.n2} rolls: the most common number` : `${R.n2} rolls: how many ${fcs(f)}?`, why:`${R.n1} rolls, then ${R.n2} rolls`, sure:"How sure can we be?" }[id]);
    if(id === "exp" || id === "exl" || id === "few"){
      const o = { lab:labW(), rh:2.5 }, hR = hgtR(2, o) * u, y1 = ar.h - hR, F = rowsR({ x:ar.x, y:ar.y, w:ar.w, h:Math.min(ar.h, hR + u * 13) }, 2, o), ph = Math.min(y1, u * 13) - u * .6, s = Math.min(ph * .86, u * 8), v = g("exp"), w = g("exl"), few = id === "few" ? G.e : 0, gx = lerp(ar.x + ar.w / 2, ar.x + s * .62, id === "few" ? ease(seg(G.e, 0, .3)) : 0), gy = ar.y + ph / 2 + u * .2; sp.push(rawS("bx", boxH(gx, gy, s, {}), { z:1 }));
      if(few > 0){ const r = blockIn({ x:ar.x + s * 1.35, y:ar.y, w:ar.w - s * 1.35, h:ph }, 6, { max:u * 4.6 }); sp.push(rawS("rl", R.six.map((n, i) => { const t = seg(few, .25 + i * .1, .4 + i * .1); if(t <= 0) return ""; const p = seat(r, i); return dieH(p.x, p.y - (1 - t) * u * 3, r.p * .78, t < 1 ? 1 + (n + Math.floor(t * 5)) % 6 : n, t >= 1 && n === f ? SHC.r[1] : null, (1 - t) * 200); }).join(""), { z:2 })); }
      [["If it’s fair", v, R.eF, 0], ["If it’s loaded", w, R.eL, 0]].forEach(([t, a, e], i) => { nameR(sp, "n" + i, F, i, t); expR(sp, "e" + i, F, i, e / N * a, id === "few" ? { N:6, t:`${vs(e / N * 6)} of 6`, c:i ? "r" : "b" } : { N, t:a > .5 ? `${vs(e)} of ${N}` : "", no:seg(a, .6, 1), c:i ? "r" : "b" }); if(a <= 0) wdS(sp, "q" + i, F.X(.5), F.y(i) + F.h(i) / 2 + u * .5, "?", u * 1.5, "#be185d"); });
      endsR(sp, "en", F); if(few > .85) lineT(sp, "tg", F.X(2 / 6), F.top - u * .3, F.base, "#db2777", seg(few, .85, 1)); if(few > .85) wdS(sp, "tgt", F.X(2 / 6) + u * .4, F.top - u * .45, "we got 2 of 6", ft(.92), "#be185d", { a:"start", o:seg(few, .85, 1), halo:true }); return sp;
    }
    if(id === "sure"){ const ns = [6, 10, 20, 40, 60, 100, 200].filter(n => n <= 200), F = gridF({ x:ar.x, y:ar.y, w:ar.w, h:Math.min(ar.h, u * 17) }, 200, {}); axesG(sp, F, "rolls", "how often the best call is right"); lineG(sp, "one", F, 1, "#16a34a"); const P = [[0, .5]].concat(ns.map(n => [n, best2(R.l, n)])), t = G.e, pts = P.filter((p, i) => i / (P.length - 1) <= t + 1e-9).map(p => [F.X(p[0]), F.Y(p[1])]); if(pts.length > 1) sp.push(plS("ln", pts, "#7c3aed", { sw:3.4 })); sp.push(rawS("ld", pts.map(p => `<circle cx="${f1(p[0])}" cy="${f1(p[1])}" r="${f1(u * .3)}" fill="#7c3aed" stroke="#fff" stroke-width="1.6"/>`).join(""), { z:3 })); [R.n1, R.n2].forEach((n, i) => tagG(sp, "tg" + i, F, F.X(n) + u * 2 * i, F.Y(best2(R.l, n)) + (i ? 0 : u * 1.1), `${n} rolls: ${p0(best2(R.l, n))}`, "#6d28d9", false)); return sp; }
    /* two rows of dots on one share line: 100 fair dice, 100 loaded ones */
    const t = id === "dots" ? 0 : id === "more" ? ease(seg(G.e, .05, .7)) : 1, why = id === "why" || id === "sure", hi = any ? .62 : D.p[0] / D.p[1] > .4 ? 1 : .72, show = why ? [[R.a1, R.b1, R.n1, R.k1], [R.a2, R.b2, R.n2, R.k2]] : [id === "dots" || t < .5 ? [R.a1, R.b1, R.n1, R.k1] : [R.a2, R.b2, R.n2, R.k2]], rows = why ? 4 : 2, ax = u * 3.2, hd = why ? 0 : u * 1.5, rh = Math.min((ar.h - ax - hd) / rows, why ? u * 5.4 : u * 8.4), y0 = ar.y + hd + (ar.h - ax - hd - rh * rows) * midY(), bx = { x:ar.x + u * 1.5, w:ar.w - u * 2.6 };
    show.forEach(([A, B, n, kk], s) => [A, B].forEach((P, j) => { const yb = y0 + rh * (why ? s * 2 + j + 1 : j + 1) - u * .35, V = typ(P, 100).map(v => v / n), Fd = dotsF(bx, [V], { lo:0, hi, fixed:true, step:1 / n, h:rh - u * 1.9 }), arr = id === "dots" ? seg(G.e, .1 + .35 * j, .6 + .35 * j) : id === "more" && t >= .5 ? seg(t, .5, 1) : 1; sp.push(rawS("ba" + s + j, `<path d="M${f1(bx.x)} ${f1(yb)}H${f1(bx.x + bx.w)}" stroke="#cbd5e1" stroke-width="1.8"/>`, { z:0 })); dotsS(sp, "d" + s + j + n, Fd, V, { y:yb, t:arr, o:id === "more" && t < .5 ? 1 - seg(t, .15, .5) : 1, c:j ? "#dc2626" : "#2563eb" }); wdS(sp, "dl" + s + j, bx.x + bx.w, yb - rh + u * 1.5, `${j ? "loaded" : "fair"}${why ? `, ${n} rolls` : ` dice`}`, ft(1), j ? "#b91c1c" : "#1d4ed8", { a:"end", halo:true, z:4 }); }));
    const yA = y0 + rh * rows, FX = v => bx.x + v / hi * bx.w, ex = [[1 / 6, "#1d4ed8"], [D.p[0] / D.p[1], "#b91c1c"]], tk = []; for(let v = 0; v <= hi + 1e-9; v += .1) tk.push(r6(v)); sp.push(rawS("ax", `<path d="M${f1(bx.x)} ${f1(yA)}H${f1(bx.x + bx.w)}${tk.map(v => `M${f1(FX(v))} ${f1(yA)}v${f1(u * .4)}`).join("")}" stroke="${COL.line}" stroke-width="2" fill="none"/>`, { z:1 }), { t:"nums", k:"axn", list:tk.filter((v, i) => bx.w / tk.length > u * 2.2 || i % 2 === 0).map(v => ({ x:FX(v), y:yA + u * 1.35, h:S.set.form === "d" ? vs(v, 1) : p0(v), a:"middle" })), fs:u * .88, o:1, z:1 }); fitT(sp, "axl", bx.x + bx.w / 2, yA + u * 2.6, any ? "share of the rolls that were the most common number" : `share of the rolls that were ${fcs(f)}`, bx.w, ft(.9), COL.muted);
    if(!any) sp.push(rawS("xp", ex.map(([v, c]) => `<path d="M${f1(FX(v))} ${f1(y0 + u * 1.7)}V${f1(yA)}" stroke="${c}" stroke-width="1.8" stroke-dasharray="3 5" opacity=".75"/>`).join(""), { z:0 })); if(!why){ const kk = show[0][3], n = show[0][2], x = FX(kk / n), a = id === "dots" ? seg(G.e, .8, 1) : t < .5 ? 1 - seg(t, .15, .5) : seg(G.e, .85, 1); tgtB(sp, "tg" + n, x, y0 - u * .2, yA, { o:a }); wdS(sp, "tgt" + n, clamp(x, bx.x + u * 5, bx.x + bx.w - u * 6), y0 - u * .5, `the secret die: ${kk} of ${n}`, ft(.98), "#be185d", { o:a, halo:true, z:4 }); }
    return sp;
  }
  function live2S(sp, k, b, ar, L){
    const u = G.u, lv = k === S.step && liveOn(); if(L.md === "own"){ const o = L.own, n = sumN(o.C); bubS(sp, "b", b, n ? `Our die: ${n} roll${n === 1 ? "" : "s"}` : "Roll your paper die. Tap what you got."); const col = colS(sp, "oc", { x:ar.x, y:ar.y, w:ar.w, h:Math.min(ar.h, u * 19) }, o.C, { w:o.w, e:n ? [n / 6] : [], min:4, tap:true }); if(lv) G.vw = { col }; return sp; }
    const D = LD[S.set.lvl], run = k === S.step ? runOf("r2") : null, big = k === S.step ? runOf("g2") : null, t = big ? ease(clamp(big.t / big.len, 0, 1)) : 1, m = run ? run.shown : 10, C = L.big ? L.C.map((c, i) => Math.round(lerp(c, L.big[i], t))) : run ? L.was.map((c, i) => c + L.last.slice(0, m).filter(j => j === i).length) : L.C, n = sumN(C), w = L.open ? L.x ? L.f : 0 : L.w; bubS(sp, "b", b, L.open ? `It was ${L.x ? "loaded" : "fair"}!` : !L.n ? "Fair, or loaded? Roll it and see" : `${n} rolls: fair, or loaded?`);
    const bs = Math.min(u * 5, ar.h * .26), dc = u * 2.1, h = Math.min(ar.h - bs * 1.05, u * 17), y0 = ar.y + (ar.h - bs * 1.05 - h) * midY(); sp.push(rawS("bx", boxH(ar.x + bs * .75, y0 + bs * .55, bs, { open:L.open, f:L.x ? L.f : 6, c:L.x ? SHC.r[1] : null }), { z:1 })); const lw2 = ar.w - bs * 1.6; if(L.last.length && !L.big) sp.push(rawS("ls", L.last.slice(0, m).map((j, i) => dieH(ar.x + bs * 1.65 + (i + .5) * Math.min(dc, lw2 / 10), y0 + bs * .55, Math.min(dc, lw2 / 10) * .84, j + 1, L.w === j + 1 ? SHC.r[1] : null)).join(""), { z:2 })); else if(!L.n) fitT(sp, "ru", ar.x + bs * 1.6 + lw2 / 2, y0 + bs * .62, `Loaded: ${L.w ? `a ${fc1(L.w)}` : "one number"} comes up ${D.w}`, lw2 - u, ft(1.05), COL.line);
    colS(sp, "co", { x:ar.x, y:y0 + bs * 1.05, w:ar.w, h }, C, { w, e:n ? L.w || L.open && L.x ? [n / 6, n * D.p[0] / D.p[1]] : [n / 6] : [], min:4 }); return sp;
  }

  /* ================= tab 3: 10 or 100? ================= */
  const DV = { coin:{ p:[1, 2], one:"flip", many:"flips", of:"heads", xt:"heads", a:"a coin", N:[10, 100] }, spin:{ p:[1, 4], one:"spin", many:"spins", of:"green", xt:"greens", a:"this spinner", N:[20, 200] }, die:{ p:[1, 6], one:"roll", many:"rolls", of:"sixes", xt:"sixes", a:"a die", N:[30, 300] } };
  /* a rule is the shares that win: [from, to] in percent */
  const RL3 = { coin:[[60, 100], [70, 100], [0, 40], [0, 30], [40, 60], [30, 70]], spin:[[35, 100], [40, 100], [0, 15], [15, 35], [20, 30]], die:[[25, 100], [0, 10], [10, 25], [5, 30]] };
  const inR3 = (z, p) => p >= z[0] / 100 - 1e-9 && p <= z[1] / 100 + 1e-9, P3 = (d, z, n) => shr(pmf(n, DV[d].p[0] / DV[d].p[1]), z[0] / 100, z[1] / 100), pD = d => DV[d].p[0] / DV[d].p[1];
  const rlW = (d, z) => { const w = DV[d], t = `of your ${w.many} are ${w.of}`; return z[0] === z[1] ? z[0] === 0 ? `none ${t}` : `exactly ${z[0]}% ${t}` : z[1] === 100 ? `at least ${z[0]}% ${t}` : z[0] === 0 ? `${z[1]}% or less ${t}` : `${z[0]}% to ${z[1]}% ${t}`; };
  const far3 = d => RL3[d].filter(z => !inR3(z, pD(d))), near3 = d => RL3[d].filter(z => inR3(z, pD(d)));
  function mk3(l, r){ const d = l === "c" ? pkR(r, ["spin", "die", "spin"]) : "coin", A = pkR(r, l === "a" ? far3(d).filter(z => z[1] === 100) : far3(d)), B = pkR(r, near3(d)), first = l === "a" || r() < .6; return { d, z:first ? A : B, z2:first ? B : A, N:DV[d].N.slice(), s:1 + Math.floor(r() * 999) }; }
  const L3 = { a:[{ d:"coin", z:[60, 100], z2:[40, 60], N:[10, 100], s:1 }, { d:"coin", z:[70, 100], z2:[30, 70], N:[10, 100], s:2 }, { d:"coin", z:[60, 100], z2:[30, 70], N:[10, 100], s:3 }], b:[{ d:"coin", z:[0, 40], z2:[40, 60], N:[10, 100], s:4 }, { d:"coin", z:[40, 60], z2:[60, 100], N:[10, 100], s:5 }, { d:"coin", z:[60, 100], z2:[40, 60], N:[10, 100], s:6 }], c:[{ d:"spin", z:[35, 100], z2:[20, 30], N:[20, 200], s:7 }, { d:"die", z:[0, 10], z2:[10, 25], N:[30, 300], s:8 }, { d:"spin", z:[15, 35], z2:[0, 15], N:[20, 200], s:9 }] };
  function derive3(q){
    const r = seedR("d3", q.d, q.z, q.z2, q.N, q.s), D = DV[q.d], p = pD(q.d), pq = rat(D.p[0], D.p[1]), [n, m] = q.N, W = [q.z, q.z2].map(z => q.N.map(k => P3(q.d, z, k))), best = W.map(w => Math.abs(w[0] - w[1]) < .005 ? -1 : w[0] > w[1] ? 0 : 1), l = q.l === "own" ? "b" : q.l;
    /* two results to read: one wins and one doesn’t, and the bigger number isn’t always the winner */
    const C = []; for(let a = 1; a < n; a++) for(let b = 1; b < m; b++){ const wa = inR3(q.z, a / n), wb = inR3(q.z, b / m); if(wa === wb || b <= a || Math.abs(a / n - p) > .35 || Math.abs(b / m - p) > .16 || Math.abs(b / m - a / n) < .04) continue; if(best[0] >= 0 && (best[0] === 0) !== wa) continue; C.push([a, b]); }
    const rd = C.length ? pkR(r, C) : null, e = [n * p, m * p], g = isInt(e[0]) && isInt(e[1]) ? [1 + (n >= 20 ? 1 : 0), Math.max(3, Math.round(m * .05))] : null; return { q, l, D, p, pq, n, m, W, best, rd, e, g, ins:[inR3(q.z, p), inR3(q.z2, p)] };
  }
  const go3 = (d, n) => `${kn(n)} ${n === 1 ? DV[d].one : DV[d].many}`;
  function steps3(add0, q, R){
    const add = mixAdd(add0, q), { d } = q, { D, n, m, W, best, rd, pq, ins, l, g, e } = R, A = go3(d, n), B = go3(d, m), WD = { a:A, b:B, c:"they’re the same" }, ok = i => best[i] < 0 ? 2 : best[i], ex = `<span class="nw">${isInt(r6(pq.v * 100)) ? "" : "about "}${p0(pq.v)}</span>`, ex0 = `<span class="nw">${p0(pq.v)}</span>`, tm = i => `With ${A}, you win ${i100(W[i][0])}. With ${B}, ${i100(W[i][1])}.`;
    add("call", `${kn(n)} or ${kn(m)}?`, `You win if ${rlW(d, q.z)}. You choose: ${A}, or ${B}?`, { dur:700, ask:askK("Which gives you the better chance of winning?", [[uw(A), ""], [uw(B), ""], ["They’re the same", ""]], ok(0), { hold:true, why:null, words:WD }) });
    if(rd){ const [a, b] = rd, w = inR3(q.z, a / n) ? 0 : 1; add("read", "Did they win?", `Star had ${A}. Moon had ${B}.`, { dur:1300, ask:askK("Who won?", [[`Star: ${a} of ${n}`, w === 0 ? Yes(`${a} of ${n} is ${p1x(a / n)}. ${b} of ${m} is ${p1x(b / m)}.`) : `${a} of ${n} is ${p1x(a / n)}.`], [`Moon: ${b} of ${m}`, w === 1 ? Yes(`${b} of ${m} is ${p1x(b / m)}. ${a} of ${n} is ${p1x(a / n)}.`) : `${b} is more ${D.xt}, but ${b} of ${m} is ${p1x(b / m)}.`], ["Both of them", `${a} of ${n} is ${p1x(a / n)}, and ${b} of ${m} is ${p1x(b / m)}.`]], w), w:[SENT("It’s the share that counts, not how many.", { gate:"read" })] }); }
    add("rows", "A lot of tries", `Each dot is one try. The top row is 100 tries at ${A}. The bottom row is 100 tries at ${B}.`, { dur:2200, back:calledBack("call", WD, "abc"[ok(0)]), tipNow:() => told("rows") ? `${best[0] < 0 ? "They’re the same." : `${uw(best[0] ? B : A)} is better.`.replace(/(flips|rolls|spins) is/, "$1 are")}${verdict("call", WD, "abc"[ok(0)])}` : `Each dot is one try. The top row is 100 tries at ${A}. The bottom row is 100 tries at ${B}.`, ask:askK("Which row has more dots in the winning zone?", [[uw(A), best[0] === 0 ? Yes(low(tm(0))) : tm(0)], [uw(B), best[0] === 1 ? Yes(low(tm(0))) : tm(0)], ["They’re the same", best[0] < 0 ? Yes(low(tm(0))) : tm(0)]], ok(0)), w:[LINE(`${uw(A)}: ${p0(W[0][0])}`, { gate:"rows", ans:best[0] === 0 }), LINE(`${uw(B)}: ${p0(W[0][1])}`, { gate:"rows", ans:best[0] === 1 })] });
    const shr1 = [`${uw(A)} can land a long way from ${ex0}`, `a few extra ${D.xt} change the share of ${n} a lot, but hardly change the share of ${m}.`], shr2 = [`The share for ${B} settles near ${ex0}`, `${ex0} is in the winning zone. The share for ${A} jumps about.`], wr1 = [`${uw(D.many)} get luckier when there are fewer of them`, `Every ${D.one} has the same chance, however many there are.`], wr2 = [`There are more ${D.xt} in ${B}`, `There are, but it’s the share that has to be in the zone.`], wr3 = [`${uw(B)} make ${D.a} fairer`, `${uw(D.a)} never changes. Only the share settles.`];
    const fits = i => best[i] >= 0 && ins[i] === (best[i] === 1); if(fits(0)) add("why", "Why?", `We expect ${ex} of the ${D.many} to be ${D.of}.`, { dur:500, ask:askD(`Why are ${best[0] ? B : A} better this time?`, best[0] === 0 ? [[shr1[0], Yes(shr1[1])], wr1, wr3] : [[shr2[0], Yes(shr2[1])], wr2, wr3]), w:[SENT(`The more ${D.many}, the nearer the share usually gets to what we expect: ${ex}.`, { gate:"why" })] });
    add("swap", "A new rule", `Now you win if ${rlW(d, q.z2)}.`, { dur:1100, ask:askK("Which is better now?", [[uw(A), best[1] === 0 ? Yes(low(tm(1))) : tm(1)], [uw(B), best[1] === 1 ? Yes(low(tm(1))) : tm(1)], ["They’re the same", best[1] < 0 ? Yes(low(tm(1))) : tm(1)]], ok(1)), w:[SENT(best[0] !== best[1] ? "A new rule, and the better choice changes." : "A new rule, and the same choice is better.", { gate:"swap" })] });
    if(l !== "a" && fits(0) && fits(1)) add("idea", "A quick way", `The rules: ${rlW(d, q.z).replace(/ of your.*/, "")}, then ${rlW(d, q.z2).replace(/ of your.*/, "")}.`, { dur:500, ask:askD("How can you choose without any dots?", [[`See if ${ex0} is in the winning zone`, Yes(`if it is, choose more ${D.many}. If it isn’t, choose fewer.`)], [`Always choose more ${D.many}`, `That only helps if you want to be near ${ex0}.`], [`Always choose fewer ${D.many}`, `That only helps if you want to be far from ${ex0}.`]]), w:[SENT(`Is the expected ${ex0} in the zone? Yes: more. No: fewer.`, { gate:"idea" })] });
    if(l === "c" && g){ const k1 = e[0] + g[0], k2 = e[1] + g[1]; add("gap", "Nearer, or further?", `${uw(A)}: ${k1} ${D.of}, ${g[0]} more than expected. ${uw(B)}: ${k2}, ${g[1]} more than expected.`, { dur:900, ask:askD(`So is the result for ${B} further from what we expect?`, [["Further in number, but nearer as a share", Yes(`${k2} of ${m} is ${p1x(k2 / m)}. ${k1} of ${n} is ${p1x(k1 / n)}. We expect ${p1x(R.p)}.`)], [`Yes: ${g[1]} is more than ${g[0]}`, `${g[1]} out of ${m} is a smaller share than ${g[0]} out of ${n}.`], [`No: ${m} always gives exactly ${e[1]}`, `It hardly ever does. It’s usually a few away.`]]), w:[SENT("With more goes, the number can drift further, but the share usually gets nearer.", { gate:"gap" })] }); }
    add("live", "Pick your number", "The teams choose how many goes to have. The better chance wins, not the luckier go.", liveD());
  }
  /* ---------------- the game: pick your number ---------------- */
  const NS3 = { a:[10, 50, 100], b:[5, 10, 20, 50, 100], c:[5, 10, 20, 50, 100, 1000] };
  function rnd3(L, r){
    const l = S.set.lvl, N = NS3[l]; for(let t = 0; t < 300; t++){ const d = l === "a" ? "coin" : l === "b" ? pkR(r, ["coin", "coin", "spin"]) : pkR(r, ["coin", "spin", "die"]), p = pD(d) * 100, k = r(); let z; const s5 = v => Math.round(v / 5) * 5, w = pkR(r, l === "a" ? [10, 20] : [5, 10, 15, 20]); if(k < .33) z = [s5(p + w), 100]; else if(k < .5) z = [0, Math.max(0, s5(p - w))]; else if(k < .62 && l !== "a") z = d === "coin" ? [50, 50] : [0, 0]; else z = [Math.max(0, s5(p - w)), Math.min(100, s5(p + w))]; if(z[0] >= 95 || z[0] === 0 && z[1] === 100) continue; const P = N.map(n => P3(d, z, n)), o = P.slice().sort((a, b) => b - a); if(o[0] < .15 || o[0] - o[o.length - 1] < .15 || o[0] - o[1] < .01 || L.rl && String(L.rl) === String(z)) continue; Object.assign(L, { d, rl:z, N, OP:P }); break; }
    L.c = [null, null]; L.ph = 0; L.go = null;
  }
  const live3 = () => { const L = { P:{}, pt:[0, 0], rd:1, tn:0 }; rnd3(L, seedR("lv3", qSig(S.q), S.set.lvl)); return L; };
  function live3Card(){
    const L = needLive(), D = DV[L.d], tm = tmT(L.pt), rule = `<div class="said">You win if ${rlW(L.d, L.rl)}.</div>`; if(L.ph < 2){ const t = L.ph ? 1 - L.tn : L.tn, was = L.c[L.tn]; return `${tm}<div class="vHead">Round ${L.rd}</div>${rule}${L.ph ? vsay(`${tmN(L.tn)} chose ${go3(L.d, was)}. ${tmN(t)}, choose a different number.`) : vsay(`${tmN(t)} chooses first. How many ${D.many}?`)}<div class="thr3">${L.N.map(n => chip("pk3", n, kn(n), L.ph && n === was ? "" : " go", !!L.ph && n === was)).join("")}</div>`; }
    const P = L.c.map(n => L.OP[L.N.indexOf(n)]), w = P[0] > P[1] ? 0 : 1, bi = L.OP.indexOf(Math.max(...L.OP)), mx = L.OP[bi]; return `${tm}${vsay(`${tmN(w)} has the better chance, and gets the point.`, "good")}<div class="odds">${L.N.map((n, i) => `<div class="${i === bi ? "b" : ""}"><span>${kn(n)}${n === L.c[0] ? " " + TMK[0] : n === L.c[1] ? " " + TMK[1] : ""}</span><i style="width:${(L.OP[i] / mx * 100).toFixed(1)}%"></i><b>${L.OP[i] < .005 ? "0%" : p0(L.OP[i])}</b></div>`).join("")}</div>${L.rl[0] === 50 && L.rl[1] === 50 ? vsay("‘Exactly 50%’ leaves no room. More flips get nearer to half, but land on it exactly less often.") : ""}${L.go ? vsay([0, 1].map(i => `${tmN(i)}: ${kOf(L.go[i], L.c[i])}, ${inR3(L.rl, L.go[i] / L.c[i]) ? "a win" : "no win"}.`).join(" ")) : ""}<div class="ovBtns">${chip("go3", 1, L.go ? "Another go each" : "Have a go each")}${chip("nx3", 1, "New rule", " go")}</div>`;
  }
  const ACT3 = { pk3:(L, v) => { const n = +v; if(L.ph === 0){ L.c[L.tn] = n; L.ph = 1; } else if(L.ph === 1 && n !== L.c[L.tn]){ L.c[1 - L.tn] = n; L.ph = 2; const P = L.c.map(k => L.OP[L.N.indexOf(k)]); L.pt[P[0] > P[1] ? 0 : 1]++; goRun("d3", 0, 1, { one:1700 }); } }, go3:L => { if(L.ph !== 2) return; L.go = L.c.map(n => tally(n, pD(L.d))); goRun("g3", 0, 1, { one:900 }); }, nx3:L => { L.rd++; L.tn = 1 - L.tn; rnd3(L, luck); } };
  const HAND3 = { at:() => null, down:() => false, move:() => {}, up:() => {} };
  const thing3 = (d, x, y, s, i, on) => d === "coin" ? coinH(x, y, s * .46, on ? "H" : "T") : d === "die" ? dieH(x, y, s * .84, on ? 6 : 1 + i % 5, on ? SHC.r[1] : null) : spinH(x, y, s * .46, ["", "", "", ""], ["#e2e8f0", "#4ade80", "#e2e8f0", "#e2e8f0"], on ? [104, 128, 152, 170][i % 4] : [200, 300, 20, 68][i % 4]);
  /* a pile with every go in it; a big pile is made of small discs, coloured when it came off */
  function pileS(sp, key, b, d, n, mx){ const N = Math.min(n, 1000), F = blockIn(b, N, { max:mx }), rn = seedR("p509", d, n), q = pD(d), C = { coin:["#fde68a", "#b45309"], spin:["#4ade80", "#15803d"], die:["#fca5a5", "#b91c1c"] }[d]; sp.push(rawS(key, [...Array(N).keys()].map(i => { const p = seat(F, i), on = rn() < q, j = Math.floor(rn() * 60); if(N <= 100) return thing3(d, p.x, p.y, F.p, j, on); return `<circle cx="${f1(p.x)}" cy="${f1(p.y)}" r="${f1(F.p * .42)}" fill="${on ? C[0] : "#e2e8f0"}" stroke="${on ? C[1] : "#94a3b8"}" stroke-width="1"/>`; }).join(""), { z:1 })); }
  /* the winning zone on the line from 0 to 1 */
  function zoneS(sp, key, X, y0, y1, z, o){ const u = G.u, a = X(z[0] / 100), c = X(z[1] / 100), w = Math.max(u * .5, c - a), x = c - a < u * .5 ? (a + c) / 2 - u * .25 : a; sp.push(rawS(key, `<rect x="${f1(x)}" y="${f1(y0)}" width="${f1(w)}" height="${f1(y1 - y0)}" fill="#dcfce7" stroke="#16a34a" stroke-width="2" stroke-dasharray="7 5"/>`, { z:0, o:o && o.o })); }
  const winS = (sp, X, z, y0, y1, lo, hi) => { const u = G.u, a = X(z[0] / 100), c = X(z[1] / 100), nar = c - a < u * 2.6; wdS(sp, "znt", clamp((a + c) / 2, lo + u * 1.4, hi - u * 1.4), nar ? y0 - u * .4 : (y0 + y1) / 2 + u * .38, "win", ft(1.05), "#15803d", { halo:true, z:3 }); };
  const axis3 = (sp, key, X, x, w, y, t) => { const u = G.u, tk = [0, .1, .2, .3, .4, .5, .6, .7, .8, .9, 1]; sp.push(rawS(key, `<path d="M${f1(x)} ${f1(y)}H${f1(x + w)}${tk.map(v => `M${f1(X(v))} ${f1(y)}v${f1(u * .4)}`).join("")}" stroke="${COL.line}" stroke-width="2" fill="none"/>`, { z:1 }), { t:"nums", k:key + "n", list:tk.filter((v, i) => w > u * 26 || i % 2 === 0).map(v => ({ x:X(v), y:y + u * 1.35, h:S.set.form === "d" ? vs(v, 1) : p0(v), a:"middle" })), fs:u * .88, o:1, z:1 }); fitT(sp, key + "l", x + w / 2, y + u * 2.6, t, w, ft(.92), COL.muted); };
  /* rows of dots for two numbers of goes, with the zone behind them */
  function pairS(sp, bx, d, N, z, W, o){
    const u = G.u, D = DV[d], ax = u * 3.2, tp = u * 1.3, h = Math.min(bx.h - ax - tp, u * 18), rh = h / 2, y0 = bx.y + tp + (bx.h - ax - tp - h) * midY(), x = bx.x + u * .7, w = bx.w - u * 1.5, X = v => x + v * w; zoneS(sp, "zn", X, y0, y0 + h, z); N.forEach((n, i) => { const yb = y0 + rh * (i + 1) - (i ? 0 : u * .15), V = typ(pmf(n, pD(d)), 100).map(v => v / n), F = dotsF({ x, y:y0, w, h:rh }, [V], { lo:0, hi:1, fixed:true, step:1 / n, h:rh - u * 2 }), t = o.t == null ? 1 : seg(o.t, .1 + .35 * i, .62 + .35 * i); if(!i) sp.push(rawS("mid", `<path d="M${f1(x)} ${f1(yb)}H${f1(x + w)}" stroke="#cbd5e1" stroke-width="1.8"/>`, { z:0 })); const inZ = v => v * 100 >= z[0] - 1e-6 && v * 100 <= z[1] + 1e-6; [0, 1].forEach(k => { const L = V.filter(v => inZ(v) === !!k); if(L.length) dotsS(sp, "dt" + i + k, F, L, { y:yb, t, c:i ? k ? "#7c3aed" : "#c4b5fd" : k ? "#2563eb" : "#93c5fd" }); }); const right = pD(d) < .4 || z[0] === 0, lx = right ? x + w - u * .3 : x + u * .3; wdS(sp, "dl" + i, lx, y0 + rh * i + u * 1.5, uw(go3(d, n)), ft(1.08), i ? "#6d28d9" : "#1d4ed8", { a:right ? "end" : "start", halo:true, z:4 }); if(o.num > 0) wdS(sp, "dn" + i + z, lx, y0 + rh * i + u * 3, `${W[i] >= .995 ? "nearly all win" : W[i] < .005 ? "hardly any win" : `about ${Math.round(W[i] * 100)} in 100 win`}`, ft(.98), "#15803d", { a:right ? "end" : "start", halo:true, z:4, o:o.num }); });
    axis3(sp, "ax", X, x, w, y0 + h, `share that were ${D.of}`); if(o.exp !== false) sp.push(rawS("ex", `<path d="M${f1(X(pD(d)))} ${f1(y0 - u * .1)}V${f1(y0 + h)}" stroke="#0f172a" stroke-width="${o.big ? 3.4 : 1.8}" stroke-dasharray="${o.big ? "none" : "3 5"}" opacity="${o.big ? 1 : .6}"/>`, { z:o.big ? 3 : 0 })); if(o.big) wdS(sp, "ext", X(pD(d)), y0 - u * .45, "expected", ft(.95), "#0f172a", { halo:true, z:4 }); return { X, y0, h };
  }
  function scene3(k){
    const sp = [], u = G.u, q = S.q, R = S.R, d = q.d; if(G.card){ const w = G.W / 2; R.q.N.forEach((c, j) => { pileS(sp, "c" + j, { x:w * (j ? 1.06 : .1), y:8, w:w * (j ? .88 : .8), h:G.H - 42 }, d, c, 34); wdS(sp, "t" + j, w * (j + .5), G.H - 8, go3(d, c), 18, COL.ink); }); return sp; }
    const id = idC(k), b = roomB(k, 1.3), H = bubH(b), ar = aboveB(b, H + u * .4, u * .2), g = i => got(k, i), { n, m, W, D, p } = R; if(id === "live") return live3S(sp, k, b, ar, needLive());
    const z = id === "swap" || id === "idea" || id === "gap" ? q.z2 : q.z; bubS(sp, "b", b, id === "gap" ? "Nearer, or further?" : `Win: ${rlW(d, z)}`);
    if(id === "call"){ const h = Math.min(ar.h, u * 19), y0 = ar.y + (ar.h - h) * midY(), ax = u * 5.6, B = boxes({ x:ar.x, y:y0, w:ar.w, h:h - ax - u * 2 }, 2, u * 1.2); q.N.forEach((c, j) => { pileS(sp, "c" + j, { x:B[j].x, y:B[j].y, w:B[j].w, h:B[j].h - u * 1.7 }, d, c, u * 2.6); fitT(sp, "t" + j, B[j].x + B[j].w / 2, B[j].y + B[j].h - u * .2, go3(d, c), B[j].w, ft(1.25), j ? "#6d28d9" : "#1d4ed8"); }); const x = ar.x + u * .7, w = ar.w - u * 1.5, X = v => x + v * w, y1 = y0 + h - u * 2.9; zoneS(sp, "zn", X, y1 - u * 2.2, y1, z); winS(sp, X, z, y1 - u * 2.2, y1, x, x + w); axis3(sp, "ax", X, x, w, y1, `share that are ${D.of}`); return sp; }
    if(id === "read" || id === "gap"){
      const rdq = id === "read" ? R.rd : [R.e[0] + R.g[0], R.e[1] + R.g[1]], o = { lab:labW(), rh:3.4 }, hh = Math.min(ar.h, u * 13), F = rowsR({ x:ar.x, y:ar.y + (ar.h - hh) * midY(), w:ar.w, h:hh }, 2, o), t = ease(seg(G.e, .1, .95)), v = g("read"); if(id === "read"){ zoneS(sp, "zn", F.X, F.top - u * 1.9, F.base, z); wdS(sp, "znt", clamp((F.X(z[0] / 100) + F.X(z[1] / 100)) / 2, F.x + u * 1.6, F.x + F.w - u * 1.6), F.top - u * .7, "win", ft(1.05), "#15803d", { halo:true, z:3 }); }
      q.N.forEach((c, i) => { nameR(sp, "rn" + i, F, i, id === "read" ? `${TMK[i]} ${["Star", "Moon"][i]}` : go3(d, c), { c:i ? "#0f766e" : "#6d28d9" }); gotR(sp, "rg" + i, F, i, rdq[i] * t, c, { c:i ? "g" : "p", t:t < 1 ? "" : id === "gap" ? `${rdq[i]} of ${c}: ${R.g[i]} more` : v > .5 ? `${rdq[i]} of ${c} = ${p1x(rdq[i] / c)}` : undefined }); }); endsR(sp, "en", F); if(id === "gap"){ sp.push(rawS("ex", `<path d="M${f1(F.X(p))} ${f1(F.top - u * .6)}V${f1(F.base)}" stroke="#0f172a" stroke-width="3"/>`, { z:3 })); wdS(sp, "ext", F.X(p), F.top - u * .9, "expected", ft(.95), "#0f172a", { halo:true, z:4 }); } return sp;
    }
    const nm = id === "rows" ? g("rows") : id === "swap" ? g("swap") : 1, z1 = id === "swap" && G.e < 1 ? [lerp(q.z[0], q.z2[0], ease(seg(G.e, .1, .9))), lerp(q.z[1], q.z2[1], ease(seg(G.e, .1, .9)))] : z; pairS(sp, ar, d, q.N, z1, id === "swap" || id === "idea" ? W[1] : W[0], { t:id === "rows" ? G.e : 1, num:nm, big:id === "idea" || id === "why" }); return sp;
  }
  function live3S(sp, k, b, ar, L){
    const u = G.u, D = DV[L.d]; bubS(sp, "b", b, `Win: ${rlW(L.d, L.rl)}`); if(L.ph < 2){ const h = Math.min(ar.h, u * 17), y0 = ar.y + (ar.h - h) * midY(), s = Math.min(u * 6.5, h * .4), x = ar.x + u * .7, w = ar.w - u * 1.5, X = v => x + v * w, y1 = y0 + h - u * 2.9; sp.push(rawS("th", [0, 1, 2, 3, 4].map(i => thing3(L.d, ar.x + ar.w / 2 + (i - 2) * s * .62, y0 + s * .5 + (i % 2) * s * .14, s * .62, i + 1, L.d === "coin" ? i % 2 === 0 : i === 3)).join(""), { z:1 })); fitT(sp, "tx", ar.x + ar.w / 2, y0 + s * 1.12 + u * 1.2, `expected: ${L.d === "coin" ? "half" : L.d === "spin" ? "a quarter" : "a sixth"} of the ${D.many} are ${D.of}`, ar.w, ft(1.05), COL.line); zoneS(sp, "zn", X, y1 - u * 3, y1, L.rl); winS(sp, X, L.rl, y1 - u * 3, y1, x, x + w); axis3(sp, "ax", X, x, w, y1, `share that are ${D.of}`); sp.push(rawS("ex", `<path d="M${f1(X(pD(L.d)))} ${f1(y1 - u * 3)}V${f1(y1)}" stroke="#0f172a" stroke-width="2.4"/>`, { z:2 })); return sp; }
    const o = L.c[0] < L.c[1] ? [0, 1] : [1, 0], N = o.map(i => L.c[i]), run = k === S.step ? runOf("d3") : null, t = run ? clamp(run.t / run.len, 0, 1) : 1, P = pairS(sp, ar, L.d, N, L.rl, N.map(n => L.OP[L.N.indexOf(n)]), { t, num:seg(t, .8, 1) }); if(L.go){ const r = k === S.step ? runOf("g3") : null, z = r ? ease(clamp(r.t / r.len, 0, 1)) : 1; o.forEach((i, j) => { const x = P.X(L.go[i] / L.c[i]), y = P.y0 + P.h / 2 * (j + 1) - u * .15; sp.push(rawS("me" + j, `<path d="M${f1(x)} ${f1(y)}l${f1(-u * .62)} ${f1(-u * 1.2)}h${f1(u * 1.24)}z" fill="#db2777" stroke="#fff" stroke-width="2" transform="translate(0 ${f1(-(1 - z) * u * 4)})"/>`, { z:4 })); }); } return sp;
  }

  /* ================= tab 4: our machine ================= */
  const STU = 28, MK = { a:[[10, 5, 10], [10, 3, 10], [10, 2, 10], [10, 4, 10]], b:[[10, 3, 20], [10, 4, 20], [5, 2, 20], [20, 5, 20], [10, 2, 20]], c:[[20, 7, 20], [100, 35, 20], [8, 3, 16], [25, 8, 25], [50, 15, 20], [100, 45, 20]] };
  const mk4 = (l, r) => { const [hi, w, n] = pkR(r, MK[l]); return { hi, w, n, s:1 + Math.floor(r() * 9999) }; };
  const L4 = { a:[{ hi:10, w:5, n:10, s:4 }, { hi:10, w:3, n:10, s:7 }, { hi:10, w:2, n:10, s:12 }], b:[{ hi:10, w:3, n:20, s:3 }, { hi:5, w:2, n:20, s:8 }, { hi:20, w:5, n:20, s:15 }], c:[{ hi:20, w:7, n:20, s:5 }, { hi:100, w:35, n:20, s:9 }, { hi:25, w:8, n:25, s:14 }] };
  const winW = w => w === 1 ? "1" : w === 2 ? "1 or 2" : w === 3 ? "1, 2 or 3" : `1 to ${w}`, rint = (a, b) => `<span class="nw">RanInt#(${a}, ${b})</span>`, shtF = (a, b) => `=RANDBETWEEN(${a}, ${b})`;
  /* a class of results: how many wins each student had, for a story that shows the spread and still comes out near what we expect */
  const thr4 = (n, p) => Math.min(Math.max(2, n * .12), 2.2 * Math.sqrt(n * p * (1 - p)), n * (1 - p));
  function cls4(r, n, p, S0){ const th = thr4(n, p); for(let t = 0; t < 4000; t++){ const strict = t < 3000; const K = [...Array(S0).keys()].map(() => { let c = 0; for(let i = 0; i < n; i++) if(r() < p) c++; return c; }), tot = sumN(K), d = Math.abs(tot / (n * S0) - p), out = K.filter(v => Math.abs(v / n - p) > .1 + 1e-9).length; if(d > .025 || strict && (d < .002 || out < 3 || out > S0 * .5) || !K.some(v => v >= n * p + th - 1e-9)) continue; return K; } return [...Array(S0).keys()].map(i => clamp(Math.round(n * p) + [0, 1, -1, 2, -2, 3, 0][i % 7], 0, n)); }
  function derive4(q){
    const r = seedR("d4", q.hi, q.w, q.n, q.s), l = q.l === "own" ? "b" : q.l, p = q.w / q.hi, K = cls4(r, q.n, p, STU), e = q.n * p, far = K.map((v, i) => i).filter(i => K[i] >= e + thr4(q.n, p) - 1e-9).sort((a, b) => K[b] - K[a]), i1 = far[Math.min(1, far.length - 1)] || 0; [K[0], K[i1]] = [K[i1], K[0]]; const k1 = K[0], seq = shR(r, [...Array(q.n).keys()].map(i => i < k1 ? 1 + Math.floor(r() * q.w) : q.w + 1 + Math.floor(r() * (q.hi - q.w)))), T = q.n * STU, tot = sumN(K), pm = pmf(q.n, p), out = 1 - shr(pm, p - .1, p + .1), near = shr(pmf(T, p), p - .05, p + .05), cm = K.reduce((m, v) => { m[v] = (m[v] || 0) + 1; return m; }, {}), mode = +Object.keys(cm).sort((a, b) => cm[b] - cm[a])[0], lo = Math.ceil((p - .1) * q.n - 1e-9), up = Math.floor((p + .1) * q.n + 1e-9), farN = Math.round(out * STU), bad = p < .5 ? p + .15 : p - .15, kB = Math.round(T * bad);
    return { q, l, p, K, e, k1, seq, T, tot, out, near, mode, kB, lo, up, farN, farW:`${farN < 1 ? "Hardly any" : `About ${farN}`} of the ${STU} students ${farN === 1 ? "gets" : "get"} ${lo <= 0 ? "" : `fewer than ${lo} win${lo === 1 ? "" : "s"}, or `}more than ${up}${lo <= 0 ? " wins" : ""}.`, u1:tail2(pm, k1) };
  }
  function steps4(add0, q, R){
    const add = mixAdd(add0, q), { hi, w, n } = q, { l, e, k1, T, tot, p } = R, W = winW(w), P = () => shH(w, hi), eI = isInt(e), E = eI ? e : Math.round(e), u1 = Math.max(1, Math.round(R.u1 * STU)), U1 = `With ${n} goes, about ${u1} of every ${STU} students ${u1 === 1 ? "gets" : "get"} ${k1} or more`;
    add("set", "Set the machine", `The machine gives a whole number from 1 to ${hi}, and every one is equally likely. You win with ${W}.`, { dur:900, ask:askF("What is the chance of a win?", [[P(), Yes(`${w} of the ${hi} numbers win.`)], [shH(1, hi), w === 1 ? "" : `That’s the chance of one number. ${w} of them win.`], [cH(rat(w, hi - w)), `That compares winners with losers. Compare ${w} with all ${hi} numbers.`], [cH(rat(1, 2)), "Win or lose is two outcomes, but they aren’t equally likely."], [shH(w + 1, hi + 1), "Start counting at 1, not 0."]].filter(z => z[1])), w:[LINE(`Expected: P(win) = ${cE(w, hi)}`, { gate:"set" })] });
    add("key", "Make it real", "Set up the same machine on a calculator or in a spreadsheet, and have a few goes.", { dur:600, side:key4Card, sideKey:"key", hands:true, w:[LINE(rint(1, hi)), LINE(`<span class="nw">${shtF(1, hi)}</span>`)] });
    if(l !== "a") add("zero", "A slip", `Somebody typed ${rint(0, hi)}. You still win with ${W}.`, { dur:800, ask:askF("What is the chance of a win now?", [[shH(w, hi + 1), Yes(`from 0 to ${hi} there are ${hi + 1} numbers.`)], [shH(w, hi), `Count from 0: 0, 1, 2, … ${hi}. How many numbers is that?`], [shH(w + 1, hi + 1), "0 is a new number, but it doesn’t win."]]), w:[LINE(`${rint(0, hi)}: P(win) = ${shH(w, hi + 1)}`, { gate:"zero" })] });
    add("exn", `${n} goes each`, `Every student has ${n} goes.`, { dur:700, ask:askZ("How many wins do you expect?", [[E, Yes(eI ? `${FR(w, hi)} of ${n} is ${e}.` : `${FR(w, hi)} of ${n} is about ${E}.`)], [w, w === E ? "" : `${w} numbers win. Work out ${FR(w, hi)} of ${n} goes.`], [n / 2, `Only if half of the numbers won.`], [n - E, "That’s how many losses you expect."], [n, "Only if every number won."], [E + 2, `Work out ${FR(w, hi)} of ${n}.`]].filter(z => z[1])), w:[LINE(`${FR(w, hi)} × ${n} ${eI ? "=" : "≈"} ${E}`, { gate:"exn" })] });
    add("mine", "One student’s goes", `Student 1 had ${n} goes, and won ${k1} times.`, { dur:2400, ask:askD(`You expected ${eI ? E : `about ${E}`}, and got ${k1}. What does that tell us?`, [[`Not much: ${n} goes often miss by a few`, Yes(`${low(U1)}.`)], ["The machine is broken", `${U1}, even when nothing is wrong.`], [`The chance of a win is really ${shH(k1, n)}`, `That’s one estimate, from only ${n} goes. The next student will get another one.`]]), w:[LINE(`Student 1: observed ${shE(k1, n)}`, { gate:"mine" })] });
    add("cls", "The whole class", `${STU} students, ${n} goes each. One dot is one student.`, { dur:700, ask:askD("What will the dots look like?", [["A pile near what we expect, and a few far away", Yes(low(R.farW))], [`All ${STU} in the same place`, `Then everybody would get exactly ${E}. Goes are never that tidy.`], ["Spread evenly from one end to the other", `Getting ${n} wins, or none, is much harder than getting about ${E}.`]], { ms:2000 }), w:[SENT(R.farW, { gate:"cls" })] });
    add("all", "Put them together", `${STU} × ${n} = ${kn(T)} goes, and ${tot} wins.`, { dur:1500, ask:askF("Which is the best estimate of the chance?", [[shH(tot, T), Yes(`it uses all ${kn(T)} goes. ${kn(T)} goes land between ${p1x(Math.max(0, p - .05))} and ${p1x(Math.min(1, p + .05))} ${i100(R.near)}.`)], [shH(k1, n), "That’s only one student, and a lucky one."], [Math.abs(R.mode / n - p) < 1e-9 ? shH(Math.max(...R.K), n) : shH(R.mode, n), Math.abs(R.mode / n - p) < 1e-9 ? "That’s the luckiest student. Use everybody’s goes." : `That’s the tallest pile: ${n} goes at a time. Use everybody’s goes.`], [shH(Math.min(...R.K), n), "That’s the unluckiest student. Use everybody’s goes."], [shH(Math.max(...R.K), n), "That’s the luckiest student. Use everybody’s goes."]]), w:[LINE(`Everyone: ${shE(tot, T)}`, { gate:"all", ans:true })] });
    if(l === "c"){ add("bug", "Another class", `They put ${kn(T)} goes together too, and won ${R.kB} times.`, { dur:900, ask:askD(`${R.kB} of ${kn(T)} is ${p0(R.kB / T)}. Could that be luck?`, [["Hardly ever: check how they set it up", Yes(`${kn(T)} goes land between ${p1x(Math.max(0, p - .05))} and ${p1x(Math.min(1, p + .05))} ${i100(R.near)}. ${p0(R.kB / T)} is a long way out.`)], ["Yes: results change every time", `They do, but ${kn(T)} goes together hardly move. They land between ${p1x(Math.max(0, p - .05))} and ${p1x(Math.min(1, p + .05))} ${i100(R.near)}.`], ["No: they should get exactly what we got", "Two classes almost never match exactly. But they should be close."]]), w:[SENT("A big sample a long way out: check the machine.", { gate:"bug" })] }); }
    add("live", "Our class", "Run a class, or put in your own class’s results.", liveD({ tipNow:() => needLive().md === "own" ? "Tap the line where each student landed. One dot is one student." : "Run a class, or put in your own class’s results." }));
  }
  /* ---------------- the keys, for whatever the class has ---------------- */
  const key4L = L => sw(L, "key", { t:"c" }), keyCaps = hi => `<div class="keys"><kbd class="g">SHIFT</kbd><kbd class="w">0</kbd><kbd class="w">1</kbd><kbd>▶</kbd>${String(hi).split("").map(c => `<kbd class="w">${c}</kbd>`).join("")}<kbd class="e">=</kbd></div>`;
  const how4 = (t, hi, w) => t === "c" ? `${keyCaps(hi)}${vsay("Then press = again for every new number.")}<div class="ovBtns">${chip("ply4", hi, "▶ Press it on the calculator", " go")}</div>` : t === "s" ? `${vsay(`Look for RanInt#. On many school calculators it’s ALPHA, then the decimal point, and the comma is SHIFT, then ).`)}<div class="cell">RanInt#(1,${hi})</div>${vsay("Then press = again for every new number.")}` : `${vsay("Type this in one cell, then drag the corner to fill as many as you want.")}<div class="cell">${shtF(1, hi)}</div>${vsay(`Then count the wins, with your cells in place of A1:A20.`)}<div class="cell">=COUNTIF(A1:A20,<wbr><span class="nw">"&lt;=${w}")</span></div>`;
  const tabs4 = t => `<div class="ovBtns">${[["c", "On this site"], ["s", "On your calculator"], ["x", "In a spreadsheet"]].map(([v, h]) => chip("kt4", v, h, t === v ? " on" : "")).join("")}</div>`;
  function key4Card(){ const P = key4L(needLive()), { hi, w } = S.q; return `<div class="vHead">A number from 1 to ${hi}</div>${tabs4(P.t)}${how4(P.t, hi, w)}`; }
  /* ---------------- explore ---------------- */
  const HL4 = [2, 3, 4, 5, 6, 8, 10, 12, 20, 25, 50, 100], NL4 = [5, 10, 20, 50, 100], nxt = (L, v, d) => { const i = L.findIndex(z => z >= v), j = i < 0 ? L.length - 1 : i; return L[clamp(L[j] === v || d < 0 ? j + d : j, 0, L.length - 1)]; };
  const live4 = () => ({ P:{}, md:"sim", hi:S.q.hi, w:S.q.w, n:S.q.n, K:[], H:[], ch:null });
  const CH4 = [
    { h:"Make a machine with a chance of 1/4.", ok:L => L.w * 4 === L.hi }, { h:"Run a class where somebody gets no wins at all.", ok:L => L.K.includes(0) }, { h:"Run a class where somebody wins every go.", ok:L => L.K.includes(L.n) }, { h:"Get 1,000 goes or more on the board.", ok:L => L.K.length * L.n >= 1000 },
    { h:"Make a class whose dots are all within 10 points of each other.", ok:L => L.K.length >= STU && Math.max(...L.K) - Math.min(...L.K) <= L.n * .1 + 1e-9, lvl:["b", "c"] }, { h:"Make a machine with a chance of 35%.", ok:L => Math.abs(L.w / L.hi - .35) < 1e-9, lvl:["b", "c"] }, { h:"Make a machine that is fair: a win is as likely as a loss.", ok:L => L.w * 2 === L.hi }, { h:"Run a class of 28 that is more than 5 points out, all together.", ok:L => L.K.length >= STU && Math.abs(sumN(L.K) / (L.K.length * L.n) - L.w / L.hi) > .05, lvl:["b", "c"] }
  ];
  function live4Card(){
    const L = needLive(), own = L.md === "own", sw2 = modeC("md4", [["sim", "Run it here", !own], ["own", "Our results", own]]), T = L.K.length * L.n, k = sumN(L.K), run = runOf("cl4"), p = L.w / L.hi, st = `${stepr("hi4", "Top number", L.hi, L.hi <= 2, L.hi >= 100)}${stepr("w4", "Wins: 1 to", L.w, L.w <= 1, L.w >= L.hi - 1)}${stepr("n4", "Goes each", L.n, L.n <= 5, L.n >= 100)}`;
    return `${sw2}${st}${L.K.length && !run ? vsay(`${L.K.length} student${L.K.length === 1 ? "" : "s"}, ${kn(T)} goes: ${kn(k)} wins, which is ${p1x(k / T)}. Expected ${p1x(p)}.`) : run ? vsay("…") : vsay(own ? "Tap the line where each student landed." : "Nobody has had a go yet.")}<div class="ovBtns">${own ? chip("un4", 1, "Undo", "", !L.K.length) : chip("one4", 1, "One student", "", !!run) + chip("cl4", 1, `A class of ${STU}`, " go", !!run || L.K.length >= 280)}${chip("clr4", 1, "Clear", "", !L.K.length)}${chip("ply4", L.hi, "▶ Calculator")}</div>${own ? "" : chalB(L, L.ch ? L.ch.h : "", L.ch && L.ch.ok(L) && !run)}`;
  }
  const add4 = (L, m) => { if(runOf("cl4") || L.K.length + m > 308) return; const p = L.w / L.hi, was = L.K.length; for(let i = 0; i < m; i++) L.K.push(tally(L.n, p)); goRun("cl4", was, m, { gap:70, len:500, one:700, all:2200 }); }, set4 = (L, o) => { Object.assign(L, o); L.w = clamp(L.w, 1, L.hi - 1); L.K = []; };
  const ACT4 = { kt4:(L, v) => { key4L(L).t = v; }, ply4:(L, v) => { playOn(["shift", "rint", "1", "right"].concat(String(v).split(""), ["eq", "eq", "eq"])); }, md4:(L, v) => { if(L.md !== v){ L.md = v; L.K = []; } }, hi4:(L, v) => set4(L, { hi:nxt(HL4, L.hi, +v) }), w4:(L, v) => set4(L, { w:L.w + +v }), n4:(L, v) => set4(L, { n:nxt(NL4, L.n, +v) }), one4:L => add4(L, 1), cl4:L => add4(L, STU), clr4:L => { L.K = []; }, un4:L => { L.K.pop(); }, chal:L => nextCh(L, CH4) };
  const HAND4 = { at:p => { const V = G.vw; if(!V || !V.ln || p[0] < V.F.x - 9 || p[0] > V.F.x + V.F.w + 9 || p[1] < V.y0 || p[1] > V.y1) return null; return { k:clamp(Math.round((p[0] - V.F.x) / V.F.w * V.n), 0, V.n) }; }, down:(z, L) => { if(L.K.length < 60) L.K.push(z.k); return false; }, move:() => {}, up:() => {} };
  /* the machine: a window with the last number in it, and every number it can give */
  function machS(sp, key, b, lo, hi, w, o){
    const u = G.u, N = hi - lo + 1, nm = !G.wide && !G.card && N > 40, mw = nm ? 0 : Math.min(b.w * .34, u * 9), gp = nm ? 0 : u * .8, F = blockIn({ x:b.x + mw + gp, y:b.y, w:b.w - mw - gp, h:b.h }, N, { max:u * 3.4 }), mh = Math.min(b.h, mw * .95), x = b.x, y = b.y + (b.h - mh) / 2, t = o.show == null ? "?" : String(o.show), fs = Math.min(mh * .36, mw * .62 / txW(t, 1, "ui"));
    if(!nm) sp.push(rawS(key + "m", `<rect x="${f1(x + 2)}" y="${f1(y)}" width="${f1(mw - 4)}" height="${f1(mh)}" rx="${f1(u * .7)}" fill="#334155"/><rect x="${f1(x + mw * .12)}" y="${f1(y + mh * .12)}" width="${f1(mw * .76)}" height="${f1(mh * .46)}" rx="${f1(u * .35)}" fill="${o.win ? "#dcfce7" : "#e0f2fe"}"/><text x="${f1(x + mw / 2)}" y="${f1(y + mh * .35 + fs * .36)}" font-size="${f1(fs)}" text-anchor="middle" class="ui" fill="${o.win ? "#15803d" : "#0f172a"}">${t}</text><circle cx="${f1(x + mw / 2)}" cy="${f1(y + mh * .79)}" r="${f1(mh * .12)}" fill="#f97316" stroke="#fff" stroke-width="2"/>`, { z:1 }));
    numS(sp, key + "n", F, [...Array(N).keys()].map(i => lo + i), N, { on:(i, v) => v >= 1 && v <= w }); if(o.zero){ const s = seat(F, 0), r = F.p * .46; sp.push(rawS(key + "z", `<rect x="${f1(s.x - r)}" y="${f1(s.y - r)}" width="${f1(2 * r)}" height="${f1(2 * r)}" rx="${f1(r * .3)}" fill="none" stroke="#db2777" stroke-width="3.4"/>`, { z:3 })); } return F;
  }
  /* one dot for each student, above the line */
  function dot4(sp, F, y, h, K, n, o){
    const u = G.u, V = K.map(v => v / n), D = dotsF({ x:F.x, y:y - h, w:F.w, h }, [V], { lo:0, hi:1, fixed:true, step:1 / n, h:h - u * .4 }), top = Math.max(1, ...Object.values(K.reduce((m, v) => { m[v] = (m[v] || 0) + 1; return m; }, {}))), d = Math.min(D.bin * F.w * .92, (h - u * .4) / top, u * 1.4); if(D.bin <= 1 / n + 1e-9 && d > D.d * .75){ D.d = d; D.cols = 1; }
    if(o.z) sp.push(rawS("dz", `<rect x="${f1(F.X(Math.max(0, o.z[0])))}" y="${f1(y - h)}" width="${f1(F.X(Math.min(1, o.z[1])) - F.X(Math.max(0, o.z[0])))}" height="${f1(h)}" rx="4" fill="#dcfce7"/>`, { z:0, o:o.zo })); sp.push(rawS("dax", `<path d="M${f1(F.x)} ${f1(y)}H${f1(F.x + F.w)}" stroke="#94a3b8" stroke-width="2"/>`, { z:1 })); dotsS(sp, "st", D, V, { y, t:o.t, c:"#7c3aed", o:o.o });
  }
  function scene4(k){
    const sp = [], u = G.u, q = S.q, R = S.R, { hi, w, n } = q; if(G.card){ machS(sp, "m", { x:12, y:6, w:G.W - 24, h:G.H - 12 }, 1, hi, w, {}); return sp; }
    const id = idC(k), b = roomB(k, 1.3), H = bubH(b), ar = aboveB(b, H + u * .4, u * .2), g = i => got(k, i), { p } = R; if(id === "live") return live4S(sp, k, b, ar, needLive());
    bubS(sp, "b", b, { set:`Win with ${winW(w)}`, key:`A number from 1 to ${hi}`, zero:`RanInt#(0, ${hi})`, exn:`${n} goes each`, mine:`Student 1: ${n} goes`, cls:`${STU} students, ${n} goes each`, all:`Everyone: ${kn(R.T)} goes`, bug:`Another class: ${kn(R.T)} goes` }[id]);
    if(["set", "key", "zero", "exn"].includes(id)){ const zr = id === "zero", o = { lab:labW(), rh:2.4 }, hR = hgtR(1, o) * u, h = Math.min(ar.h - hR - u * .8, u * (!G.wide && hi > 40 ? 17 : 13)), y0 = ar.y + (ar.h - hR - u * .8 - h) * midY(); machS(sp, "m", { x:ar.x, y:y0, w:ar.w, h }, zr ? 0 : 1, hi, w, { zero:zr }); const F = rowsR({ x:ar.x, y:y0 + h + u * .8, w:ar.w, h:hR }, 1, o), v = zr ? g("zero") : id === "set" ? g("set") : 1; nameR(sp, "n0", F, 0, "Expected"); if(v > 0) expR(sp, "e0", F, 0, (zr ? w / (hi + 1) : p) * v, { N:zr ? hi + 1 : hi, c:"g", t:v > .5 ? zr ? `${w} of ${hi + 1}` : id === "exn" && g("exn") > .5 ? `${vs(R.e, 1)} of ${n}` : `${w} of ${hi}` : "", no:seg(v, .6, 1) }); else blankR(sp, "bk", F, 0, "?"); endsR(sp, "en", F); return sp; }
    const bug = id === "bug", o = { lab:labW(), rh:2, bot:1.55 }, hR = hgtR(3, o) * u, F = rowsR({ x:ar.x, y:ar.y, w:ar.w, h:Math.min(ar.h, hR + u * 14) }, 3, o), th = Math.min(ar.h - hR, u * 14) - u * .9; nameR(sp, "n0b", F, 0, "Expected"); expR(sp, "e0b", F, 0, p, { c:"g", t:`${w} of ${hi}` });
    const all = k >= IDX.all, at = id === "all" ? ease(seg(G.e, .1, .9)) : all ? 1 : 0, mT = id === "mine" ? G.e : 1, m = Math.min(n, Math.floor(seg(mT, .05, .92) * n + 1e-6)), won = R.seq.slice(0, m).filter(z => z <= w).length;
    nameR(sp, "n1", F, 1, "Student 1"); gotR(sp, "g1", F, 1, won, m, { c:"p", t:m ? undefined : "" }); nameR(sp, "n2", F, 2, bug ? "Another class" : "Everyone", { o:all ? 1 : .35 }); if(bug) gotR(sp, "g3", F, 2, R.kB * ease(seg(G.e, .1, .9)), R.T, { c:"r", t:G.e < .9 ? "" : undefined }); else gotR(sp, "g2", F, 2, R.tot * at, all ? R.T : 0, { c:"g", o:all ? 1 : .35, t:at >= 1 ? undefined : "" }); endsR(sp, "enb", F);
    if(id === "mine"){ const r = blockIn({ x:F.x, y:ar.y, w:F.w, h:th }, n, { max:u * 3.6 }); numS(sp, "sq", r, R.seq, m, { on:(i, z) => z <= w }); } else { const t = id === "cls" ? g("cls") : 1, y = ar.y + th; dot4(sp, F, y, th, R.K, n, { t, z:[(R.lo - .5) / n, (R.up + .5) / n], zo:t }); if(t <= 0) wdS(sp, "dq", F.X(.5), y - th * .4, "?", u * 3, "#be185d"); lineT(sp, "tg", F.X(p), ar.y + u * .3, F.base, "#15803d"); } return sp;
  }
  function live4S(sp, k, b, ar, L){
    const u = G.u, lv = k === S.step && liveOn(), run = k === S.step ? runOf("cl4") : null, p = L.w / L.hi, m = run ? run.shown : L.K.length, K = L.K.slice(0, m), T = m * L.n, w = sumN(K), o = { lab:labW(), rh:2 }, hR = hgtR(2, o) * u, tot = Math.min(ar.h, hR + u * 17), y0 = ar.y + (ar.h - tot) * midY(), F = rowsR({ x:ar.x, y:y0, w:ar.w, h:tot }, 2, o), y = F.top - u * (L.md === "own" ? 1.9 : .9), h = y - y0; bubS(sp, "b", b, L.md === "own" ? "Where did each student land?" : `Numbers 1 to ${L.hi}: win with ${winW(L.w)}`); dot4(sp, F, y, h, K, L.n, { t:1 });
    if(L.md === "own"){ const tk = []; const st = L.n <= 20 && F.w / L.n > u * 1.7 ? 1 : L.n <= 20 ? 2 : L.n / 10; for(let i = 0; i <= L.n; i += st) tk.push({ x:F.X(i / L.n), y:y + u * 1, h:String(i), a:"middle" }); sp.push({ t:"nums", k:"otk", list:tk, fs:u * .88, o:1, z:2 }); if(!K.length) wdS(sp, "hp", F.X(.5), y - h * .45, "tap here: how many wins?", Math.min(ft(1.15), F.w / txW("tap here: how many wins?", 1, "ui")), "#be185d", { halo:true, z:4 }); if(lv) G.vw = { ln:1, F, n:L.n, y0:y0 - u * .3, y1:y + u * 1.2 }; }
    nameR(sp, "n0", F, 0, "Expected"); expR(sp, "e0", F, 0, p, { c:"g", t:`${L.w} of ${L.hi}` }); nameR(sp, "n1", F, 1, "Everyone"); gotR(sp, "g1", F, 1, w, T, { c:"g" }); endsR(sp, "en", F); lineT(sp, "tg", F.X(p), y0 + u * .2, F.base, "#15803d"); return sp;
  }

  /* ---------------- the four tabs, side by side ---------------- */
  const REVEAL = ["rule", "exp", "exl", "rows", "swap", "read", "set", "zero", "exn", "cls", "oexp"];
  const DER = { 1:derive1, 2:derive2, 3:derive3, 4:derive4 }, STP = { 1:steps1, 2:steps2, 3:steps3, 4:steps4 }, SCN = { 1:scene1, 2:scene2, 3:scene3, 4:scene4 }, CARD = { 1:live1Card, 2:live2Card, 3:live3Card, 4:live4Card }, ACT = { 1:ACT1, 2:ACT2, 3:ACT3, 4:ACT4 }, HAND = { 1:HAND1, 2:HAND2, 3:HAND3, 4:HAND4 }, LIVE0 = { 1:live1, 2:live2, 3:live3, 4:live4 };
  function derive(q){ return DER[q.tab](q); }
  function stepsFor(add, q, R, set){ STP[q.tab](add, q, R, set); }
  function sceneRaw(k){ if(k === S.step && !G.card) G.vw = null; return SCN[S.q.tab](k); }
  function liveCard(){ return CARD[S.q.tab](); }
  const okQ = q => { const R = DER[q.tab](q); return { ok:q.own || (q.tab === 1 ? R.k % 2 === 0 : q.tab === 2 ? isInt(R.eF) && isInt(R.eL) && R.k1 > 0 : q.tab === 3 ? !!R.rd && R.best[0] >= 0 : R.k1 > R.e) }; };
  const listOf = (t, l) => ({ 1:L1, 2:L2, 3:L3, 4:L4 }[t][l]).map(o => () => Object.assign({ tab:t, l }, JSON.parse(JSON.stringify(o))));
  const gen0 = (t, l, r) => t === 1 ? mk1(l, r) : t === 2 ? mk2(l, r) : t === 3 ? mk3(l, r) : mk4(l, r);
  function makeQ(t, set){ return Object.assign({ tab:t, l:set.lvl }, gen0(t, set.lvl, Math.random)); }
  const DEFQ = {}; TABS.forEach(t => { DEFQ[t] = () => listOf(t, S.set.lvl)[0](); });
  function qSig(q){ return JSON.stringify([q.tab, q.l, q.x, q.G, q.f, q.N, q.s, q.C, q.d, q.z, q.z2, q.hi, q.w, q.n]); }

  /* ---------------- the question card ---------------- */
  const CP = {
    1:(q, R) => ({ t:"Count it or try it?", s:uw(R.T.nm), ic:"cup", slot:`Drop ${R.T.nm}.<br>What’s the chance that it lands <b>${R.ev}</b>?`, H:170 }),
    2:(q, R) => ({ t:"Fair or loaded?", s:q.C ? "Your own die" : "A secret die", ic:"die", slot:q.C ? `You rolled your die ${R.n} times.<br>Is it fair, or is it loaded?` : `The die in the box could be fair, or loaded.<br>How many rolls until you make the call?`, H:150 }),
    3:(q, R) => ({ t:`${kn(R.n)} or ${kn(R.m)}?`, s:`${uw(R.D.a)}, ${R.n} or ${R.m} times`, ic:"ten", slot:`You win if ${rlW(q.d, q.z)}.<br>Would you rather have ${go3(q.d, R.n)}, or ${go3(q.d, R.m)}?`, H:190 }),
    4:(q, R) => ({ t:"Our machine", s:"Random numbers", ic:"mac", slot:`It gives a number from 1 to ${q.hi}. You win with ${winW(q.w)}.<br>What will a whole class get?`, H:150 })
  };
  const lvlH = () => `<span class="lvlRow">Level <span class="lvls" role="group" aria-label="Level">${Object.keys(LVW).map(l => `<button type="button" data-lvl="${l}" aria-pressed="${S.set.lvl === l}">${LVW[l]}</button>`).join("")}</span></span>`;
  function cardParts(){ const o = CP[S.q.tab](S.q, S.R); return { t:o.t, s:o.s, slot:o.slot, fig:cardFig(o.W || 520, o.H || 160, 16), note:`${o.note ? o.note + "<br>" : ""}${lvlH()}`, ic:IC[o.ic] }; }
  HOOK.on("click", e => { const b = e.target.closest("[data-lvl]"); if(!b) return; const el = $("lvlSel"); el.value = b.dataset.lvl; el.dispatchEvent(new Event("change")); const n = document.querySelector(`[data-lvl="${b.dataset.lvl}"]`); if(n) n.focus({ preventScroll:true }); });

  /* ---------------- buttons and hands ---------------- */
  function onAct(act, v){ if(!atRest()) return; topSig = ""; const f = ACT[S.q.tab][act]; if(!f) return; if(!(S.run && S.run.rv)) stopRun(); f(needLive(), v); workFit = ""; REST.clear(); draw(); }
  const HANDS = p => { const h = HAND[S.q.tab]; return h && liveOn() ? h.at(p) : null; };
  function handDown(p){ const z = HANDS(p); if(z == null) return false; stopRun(); if(HAND[S.q.tab].down(z, needLive())){ S.drag = z; return true; } topSig = ""; workFit = ""; REST.clear(); draw(); return false; }
  function handMove(p){ const D = S.drag; if(D){ HAND[S.q.tab].move(p, D, needLive()); REST.clear(); } }
  function handUp(){ const D = S.drag; if(!D) return; HAND[S.q.tab].up(D); S.drag = null; workFit = ""; topSig = ""; REST.clear(); }
  function handOver(p){ const z = HANDS(p); return z == null ? "" : z.drag ? "grab" : "pointer"; }
  function dynText(){ return null; }

  /* ---------------- your own: the class’s drops, the class’s paper die, a rule, or a machine ---------------- */
  return {
      reset(){ lastSvg = ""; REST.clear(); HOLD.clear(); },
      get $(){ return $; },
      get ACT(){ return ACT; },
      get ACT1(){ return ACT1; },
      get ACT2(){ return ACT2; },
      get ACT3(){ return ACT3; },
      get ACT4(){ return ACT4; },
      get BANK(){ return BANK; },
      get CARD(){ return CARD; },
      get CC(){ return CC; },
      get CH4(){ return CH4; },
      get CODE(){ return CODE; },
      get COL(){ return COL; },
      get CP(){ return CP; },
      get DEFQ(){ return DEFQ; },
      get DER(){ return DER; },
      get DN(){ return DN; },
      get DOT(){ return DOT; },
      get DV(){ return DV; },
      get EQ(){ return EQ; },
      get F0(){ return F0; },
      get F1(){ return F1; },
      get FAIR(){ return FAIR; },
      get FN(){ return FN; },
      get FN1(){ return FN1; },
      get FN2(){ return FN2; },
      get FONTS(){ return FONTS; },
      get FR(){ return FR; },
      get FS2(){ return FS2; },
      get G(){ return G; },
      get GR(){ return GR; },
      get HAND(){ return HAND; },
      get HAND1(){ return HAND1; },
      get HAND2(){ return HAND2; },
      get HAND3(){ return HAND3; },
      get HAND4(){ return HAND4; },
      get HANDS(){ return HANDS; },
      get HC(){ return HC; },
      get HIDE(){ return HIDE; },
      get HL4(){ return HL4; },
      get HOLD(){ return HOLD; },
      get IC(){ return IC; },
      get IDX(){ return IDX; },
      get IT(){ return IT; },
      get KEPT(){ return KEPT; },
      get L1(){ return L1; },
      get L2(){ return L2; },
      get L3(){ return L3; },
      get L4(){ return L4; },
      get LASTR(){ return LASTR; },
      get LD(){ return LD; },
      get LFA(){ return LFA; },
      get LINE(){ return LINE; },
      get LIVE0(){ return LIVE0; },
      get LK0(){ return LK0; },
      get LK1(){ return LK1; },
      get LK2(){ return LK2; },
      get LM(){ return LM; },
      get LV(){ return LV; },
      get LVW(){ return LVW; },
      get MC(){ return MC; },
      get MINUS(){ return MINUS; },
      get MK(){ return MK; },
      get MN(){ return MN; },
      get MXD(){ return MXD; },
      get NB(){ return NB; },
      get NL4(){ return NL4; },
      get NOMEM(){ return NOMEM; },
      get NS3(){ return NS3; },
      get NUM(){ return NUM; },
      get N_(){ return N_; },
      get O(){ return O; },
      get ORD(){ return ORD; },
      get OVS(){ return OVS; },
      get P3(){ return P3; },
      get PBC(){ return PBC; },
      get PC(){ return PC; },
      get PCN(){ return PCN; },
      get PEDGE(){ return PEDGE; },
      get PIP(){ return PIP; },
      get PN(){ return PN; },
      get PT(){ return PT; },
      get PT1(){ return PT1; },
      get PTX(){ return PTX; },
      get PU(){ return PU; },
      get PWAIT(){ return PWAIT; },
      get Qr(){ return Qr; },
      get RAD(){ return RAD; },
      get REACH(){ return REACH; },
      get REST(){ return REST; },
      get REVEAL(){ return REVEAL; },
      get RL3(){ return RL3; },
      get RN(){ return RN; },
      get RV(){ return RV; },
      get S(){ return S; },
      get SCN(){ return SCN; },
      get SENT(){ return SENT; },
      get SET0(){ return SET0; },
      get SHC(){ return SHC; },
      get SQ(){ return SQ; },
      get ST(){ return ST; },
      get ST1(){ return ST1; },
      get STOP(){ return STOP; },
      get STORE(){ return STORE; },
      get STP(){ return STP; },
      get STU(){ return STU; },
      get SZ(){ return SZ; },
      get TABS(){ return TABS; },
      get TAG(){ return TAG; },
      get TARGET(){ return TARGET; },
      get TEAM(){ return TEAM; },
      get TENS(){ return TENS; },
      get TMC(){ return TMC; },
      get TMK(){ return TMK; },
      get TRY(){ return TRY; },
      get TW(){ return TW; },
      get VF(){ return VF; },
      get WL(){ return WL; },
      get YESC(){ return YESC; },
      get Yes(){ return Yes; },
      get aboveB(){ return aboveB; },
      get absR(){ return absR; },
      get add4(){ return add4; },
      get an(){ return an; },
      get asDec(){ return asDec; },
      get askD(){ return askD; },
      get askF(){ return askF; },
      get askK(){ return askK; },
      get askN(){ return askN; },
      get askZ(){ return askZ; },
      get atLeast(){ return atLeast; },
      get atRest(){ return atRest; },
      get atS(){ return atS; },
      get axesG(){ return axesG; },
      get axis3(){ return axis3; },
      get axisS(){ return axisS; },
      get ballH(){ return ballH; },
      get barF(){ return barF; },
      get barP(){ return barP; },
      get barR(){ return barR; },
      get barS(){ return barS; },
      get barsF(){ return barsF; },
      get barsS2(){ return barsS2; },
      get best2(){ return best2; },
      get binH(){ return binH; },
      get binP(){ return binP; },
      get blankR(){ return blankR; },
      get blend(){ return blend; },
      get blockIn(){ return blockIn; },
      get boxAt(){ return boxAt; },
      get boxH(){ return boxH; },
      get boxOf(){ return boxOf; },
      get boxS(){ return boxS; },
      get boxes(){ return boxes; },
      get braceS(){ return braceS; },
      get branchS(){ return branchS; },
      get bubH(){ return bubH; },
      get bubS(){ return bubS; },
      get buildSteps(){ return buildSteps; },
      get cE(){ return cE; },
      get cEq(){ return cEq; },
      get cH(){ return cH; },
      get cP(){ return cP; },
      get cS(){ return cS; },
      get cT(){ return cT; },
      get cU(){ return cU; },
      get calledBack(){ return calledBack; },
      get cand(){ return cand; },
      get cap(){ return cap; },
      get capS(){ return capS; },
      get cardFig(){ return cardFig; },
      get cardH2(){ return cardH2; },
      get cardParts(){ return cardParts; },
      get cardWrap(){ return cardWrap; },
      get cardZ(){ return cardZ; },
      get chF(){ return chF; },
      get chH(){ return chH; },
      get chN(){ return chN; },
      get chS(){ return chS; },
      get chV(){ return chV; },
      get chW(){ return chW; },
      get chalB(){ return chalB; },
      get chancS(){ return chancS; },
      get chip(){ return chip; },
      get chips(){ return chips; },
      get chipsOf(){ return chipsOf; },
      get clamp(){ return clamp; },
      get clr1(){ return clr1; },
      get cls4(){ return cls4; },
      get cmpQ(){ return cmpQ; },
      get cmpT(){ return cmpT; },
      get cntW(){ return cntW; },
      get coinH(){ return coinH; },
      get colS(){ return colS; },
      get countM(){ return countM; },
      get crowdS(){ return crowdS; },
      get curId(){ return curId; },
      get curveS(){ return curveS; },
      get dSeg(){ return dSeg; },
      get dashA(){ return dashA; },
      get decE(){ return decE; },
      get decOf(){ return decOf; },
      get decS(){ return decS; },
      get decT(){ return decT; },
      get declutter(){ return declutter; },
      get derive(){ return derive; },
      get derive1(){ return derive1; },
      get derive2(){ return derive2; },
      get derive3(){ return derive3; },
      get derive4(){ return derive4; },
      get dieH(){ return dieH; },
      get dist(){ return dist; },
      get doneS(){ return doneS; },
      get dot4(){ return dot4; },
      get dotH(){ return dotH; },
      get dotS(){ return dotS; },
      get dots(){ return dots; },
      get dotsF(){ return dotsF; },
      get dotsS(){ return dotsS; },
      get draw(){ return draw; },
      get drawW(){ return drawW; },
      get dtS(){ return dtS; },
      get dynText(){ return dynText; },
      get ease(){ return ease; },
      get easeOf(){ return easeOf; },
      get ends10(){ return ends10; },
      get endsB(){ return endsB; },
      get endsR(){ return endsR; },
      get eqP(){ return eqP; },
      get eqQ(){ return eqQ; },
      get esc(){ return esc; },
      get exact(){ return exact; },
      get exact1(){ return exact1; },
      get expR(){ return expR; },
      get f1(){ return f1; },
      get fH(){ return fH; },
      get facs(){ return facs; },
      get far3(){ return far3; },
      get farW(){ return farW; },
      get fc1(){ return fc1; },
      get fcs(){ return fcs; },
      get figH(){ return figH; },
      get fitT(){ return fitT; },
      get fitW(){ return fitW; },
      get footL(){ return footL; },
      get formOf(){ return formOf; },
      get fracS(){ return fracS; },
      get fracW(){ return fracW; },
      get frame(){ return frame; },
      get ft(){ return ft; },
      get gBtn(){ return gBtn; },
      get gcd(){ return gcd; },
      get gen0(){ return gen0; },
      get go3(){ return go3; },
      get goIn(){ return goIn; },
      get goRun(){ return goRun; },
      get goesW(){ return goesW; },
      get gosW(){ return gosW; },
      get got(){ return got; },
      get gotR(){ return gotR; },
      get gotS(){ return gotS; },
      get gridF(){ return gridF; },
      get grows(){ return grows; },
      get hQ(){ return hQ; },
      get handDown(){ return handDown; },
      get handMove(){ return handMove; },
      get handOver(){ return handOver; },
      get handUp(){ return handUp; },
      get hashS(){ return hashS; },
      get hdlS(){ return hdlS; },
      get hex3(){ return hex3; },
      get hgtR(){ return hgtR; },
      get hitB(){ return hitB; },
      get hoopH(){ return hoopH; },
      get how4(){ return how4; },
      get i100(){ return i100; },
      get icoH(){ return icoH; },
      get idAt(){ return idAt; },
      get idC(){ return idC; },
      get in100(){ return in100; },
      get inP(){ return inP; },
      get inR(){ return inR; },
      get inR3(){ return inR3; },
      get inkS(){ return inkS; },
      get inp(){ return inp; },
      get isHex(){ return isHex; },
      get isInt(){ return isInt; },
      get isS(){ return isS; },
      get kOf(){ return kOf; },
      get kept(){ return kept; },
      get key4Card(){ return key4Card; },
      get key4L(){ return key4L; },
      get keyCaps(){ return keyCaps; },
      get kn(){ return kn; },
      get labW(){ return labW; },
      get landH(){ return landH; },
      get landR(){ return landR; },
      get lastStep(){ return lastStep; },
      get lastSvg(){ return lastSvg; },
      get late(){ return late; },
      get layoutBoard(){ return layoutBoard; },
      get lcm(){ return lcm; },
      get ldQ(){ return ldQ; },
      get leftM(){ return leftM; },
      get legS(){ return legS; },
      get lerp(){ return lerp; },
      get lerp2(){ return lerp2; },
      get linS(){ return linS; },
      get lineG(){ return lineG; },
      get lineT(){ return lineT; },
      get lineUp(){ return lineUp; },
      get linesS(){ return linesS; },
      get listAnd(){ return listAnd; },
      get listOf(){ return listOf; },
      get live1(){ return live1; },
      get live1Card(){ return live1Card; },
      get live1S(){ return live1S; },
      get live2(){ return live2; },
      get live2Card(){ return live2Card; },
      get live2S(){ return live2S; },
      get live3(){ return live3; },
      get live3Card(){ return live3Card; },
      get live3S(){ return live3S; },
      get live4(){ return live4; },
      get live4Card(){ return live4Card; },
      get live4S(){ return live4S; },
      get liveAt(){ return liveAt; },
      get liveCard(){ return liveCard; },
      get liveD(){ return liveD; },
      get liveOn(){ return liveOn; },
      get lnF(){ return lnF; },
      get lnS(){ return lnS; },
      get longB(){ return longB; },
      get look(){ return look; },
      get low(){ return low; },
      get luck(){ return luck; },
      get lvlH(){ return lvlH; },
      get lw(){ return lw; },
      get machS(){ return machS; },
      get makeQ(){ return makeQ; },
      get many(){ return many; },
      get markB(){ return markB; },
      get meanL(){ return meanL; },
      get met(){ return met; },
      get midB(){ return midB; },
      get midR(){ return midR; },
      get midY(){ return midY; },
      get mixAdd(){ return mixAdd; },
      get mixC(){ return mixC; },
      get mixV(){ return mixV; },
      get mixW(){ return mixW; },
      get mk1(){ return mk1; },
      get mk2(){ return mk2; },
      get mk3(){ return mk3; },
      get mk4(){ return mk4; },
      get modeC(){ return modeC; },
      get money(){ return money; },
      get mxH(){ return mxH; },
      get n100(){ return n100; },
      get nameR(){ return nameR; },
      get near3(){ return near3; },
      get needLive(){ return needLive; },
      get neg(){ return neg; },
      get nextCh(){ return nextCh; },
      get niceT(){ return niceT; },
      get nlF(){ return nlF; },
      get nlS(){ return nlS; },
      get nmH(){ return nmH; },
      get nmS(){ return nmS; },
      get nmT(){ return nmT; },
      get nmW(){ return nmW; },
      get noDot(){ return noDot; },
      get noOrph(){ return noOrph; },
      get numS(){ return numS; },
      get numV(){ return numV; },
      get nxt(){ return nxt; },
      get obsQ(){ return obsQ; },
      get ofN(){ return ofN; },
      get okMsg(){ return okMsg; },
      get okQ(){ return okQ; },
      get onAct(){ return onAct; },
      get onLine(){ return onLine; },
      get onStepDone(){ return onStepDone; },
      get onVote(){ return onVote; },
      get oneText(){ return oneText; },
      get optsL(){ return optsL; },
      get outcomeOf(){ return outcomeOf; },
      get ovFor(){ return ovFor; },
      get own2(){ return own2; },
      get ownG(){ return ownG; },
      get p0(){ return p0; },
      get p0n(){ return p0n; },
      get p1c(){ return p1c; },
      get p1e(){ return p1e; },
      get p1n(){ return p1n; },
      get p1x(){ return p1x; },
      get pD(){ return pD; },
      get pL(){ return pL; },
      get pN(){ return pN; },
      get packB(){ return packB; },
      get pairS(){ return pairS; },
      get partB(){ return partB; },
      get partN(){ return partN; },
      get partW(){ return partW; },
      get pctT(){ return pctT; },
      get pegsS(){ return pegsS; },
      get pg(){ return pg; },
      get pgS(){ return pgS; },
      get pick(){ return pick; },
      get pileS(){ return pileS; },
      get pillS(){ return pillS; },
      get pinS2(){ return pinS2; },
      get pkR(){ return pkR; },
      get plS(){ return plS; },
      get plain(){ return plain; },
      get playOn(){ return playOn; },
      get plotAt(){ return plotAt; },
      get plural(){ return plural; },
      get pmf(){ return pmf; },
      get potOf(){ return potOf; },
      get powH(){ return powH; },
      get ppl(){ return ppl; },
      get qSig(){ return qSig; },
      get qn(){ return qn; },
      get qp(){ return qp; },
      get qx(){ return qx; },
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
      get ringsH(){ return ringsH; },
      get rint(){ return rint; },
      get rlW(){ return rlW; },
      get rnd(){ return rnd; },
      get rnd1(){ return rnd1; },
      get rnd2(){ return rnd2; },
      get rnd3(){ return rnd3; },
      get rodS(){ return rodS; },
      get rolD(){ return rolD; },
      get roomB(){ return roomB; },
      get roomK(){ return roomK; },
      get ropeE(){ return ropeE; },
      get ropeF(){ return ropeF; },
      get ropeS(){ return ropeS; },
      get ropeY(){ return ropeY; },
      get rowsR(){ return rowsR; },
      get runOf(){ return runOf; },
      get runS(){ return runS; },
      get runStep(){ return runStep; },
      get rv(){ return rv; },
      get sRng(){ return sRng; },
      get save(){ return save; },
      get sayIt(){ return sayIt; },
      get scene1(){ return scene1; },
      get scene2(){ return scene2; },
      get scene3(){ return scene3; },
      get scene4(){ return scene4; },
      get sceneAt(){ return sceneAt; },
      get sceneRaw(){ return sceneRaw; },
      get seat(){ return seat; },
      get seedR(){ return seedR; },
      get seg(){ return seg; },
      get set4(){ return set4; },
      get setChips(){ return setChips; },
      get setTab(){ return setTab; },
      get shE(){ return shE; },
      get shH(){ return shH; },
      get shR(){ return shR; },
      get shr(){ return shr; },
      get shtF(){ return shtF; },
      get shufBy(){ return shufBy; },
      get shuffle(){ return shuffle; },
      get signed(){ return signed; },
      get sort1Card(){ return sort1Card; },
      get sort1L(){ return sort1L; },
      get sort1S(){ return sort1S; },
      get spinH(){ return spinH; },
      get squareG(){ return squareG; },
      get stallH(){ return stallH; },
      get standT(){ return standT; },
      get stepr(){ return stepr; },
      get steps1(){ return steps1; },
      get steps2(){ return steps2; },
      get steps3(){ return steps3; },
      get steps4(){ return steps4; },
      get stepsFor(){ return stepsFor; },
      get stopLive(){ return stopLive; },
      get stopRun(){ return stopRun; },
      get stp1(){ return stp1; },
      get sumN(){ return sumN; },
      get sumS(){ return sumS; },
      get sw(){ return sw; },
      get tQ(){ return tQ; },
      get tabX(){ return tabX; },
      get tabs4(){ return tabs4; },
      get tagG(){ return tagG; },
      get tail2(){ return tail2; },
      get tally(){ return tally; },
      get tgtB(){ return tgtB; },
      get thing3(){ return thing3; },
      get thr4(){ return thr4; },
      get tile(){ return tile; },
      get tiles(){ return tiles; },
      get tipOf(){ return tipOf; },
      get tmN(){ return tmN; },
      get tmT(){ return tmT; },
      get tog(){ return tog; },
      get told(){ return told; },
      get topHs(){ return topHs; },
      get topP(){ return topP; },
      get topRes(){ return topRes; },
      get topSig(){ return topSig; },
      get trayP(){ return trayP; },
      get trayS(){ return trayS; },
      get treeG(){ return treeG; },
      get tsp(){ return tsp; },
      get two2(){ return two2; },
      get txS(){ return txS; },
      get txW(){ return txW; },
      get typ(){ return typ; },
      get uni(){ return uni; },
      get unit2(){ return unit2; },
      get uw(){ return uw; },
      get valH(){ return valH; },
      get verdict(){ return verdict; },
      get vs(){ return vs; },
      get vsay(){ return vsay; },
      get wN(){ return wN; },
      get waitB(){ return waitB; },
      get wake(){ return wake; },
      get walk(){ return walk; },
      get wdS(){ return wdS; },
      get wheelF(){ return wheelF; },
      get wheelS(){ return wheelS; },
      get whenCalc(){ return whenCalc; },
      get wholeS(){ return wholeS; },
      get winS(){ return winS; },
      get winW(){ return winW; },
      get zoneS(){ return zoneS; }
  };
})(HOOK);
/* @WS@ */
const r10 = x => Math.round(x * 1e9) / 1e9;
const rd = (x, dp) => { const f = Math.pow(10, dp); return Math.round(x * f + (x >= 0 ? 1e-9 : -1e-9)) / f; };
const MINUS = "−";
const AIY = ENG.ai, WBG = ENG.wg, EVE = ENG.ee, CIT = ENG.ct, CHX = EVE || AIY || WBG || CIT;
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
  } catch(e){ if(window.__CHQ_DEBUG__) console.error(e); out = ""; }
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
  const nmH = z => z.k === "t" ? `<span class="oW">${z.t}</span>` : FX.nmH(z), nmT = nT; return `${done ? "" : `<div class="oT">${s.L.map((z, i) => seq.includes(i) ? `<span class="oC gone">${nmH(z)}</span>` : C(i)).join("")}</div>`}<div class="oR">${s.L.map((z, k) => (k ? `<span class="oS">${k < seq.length && sameQ(s.L[seq[k]].q, s.L[seq[k - 1]].q) && done ? "=" : "&lt;"}</span>` : "") + (k < seq.length ? C(seq[k], k) : `<span class="oE">${k === 0 ? s.ends ? s.ends[0] : s.big ? "largest" : "smallest" : k === s.L.length - 1 ? s.ends ? s.ends[1] : s.big ? "smallest" : "largest" : ""}</span>`)).join("")}</div>`;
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
    const tol = s.tol || 1e-6, mk = s.X.map((z, i) => Math.abs(s.at[i] - z.q.v) <= tol + 1e-9), w = mk.indexOf(false); if(w < 0) return { ok:true }; s.mk = mk; const z = s.X[w], v = s.at[w]; return bad(s.whyX && s.whyX(w, v) || `${z.k === "t" ? `‘${z.t}’` : nmH(z)} is further to the ${v < z.q.v ? "right" : "left"}.`); }
  if(s.mode === "ord"){ if(s.seq.length < s.L.length) return { invalid:"Click every card, the smallest first." }; const sq = s.seq.map(i => s.L[i]), k = sq.findIndex((z, i) => i && cmpQ(sq[i - 1].q, z.q) > 0); if(k < 0) return { ok:true };
    const rv = sq.every((z, i) => !i || cmpQ(sq[i - 1].q, z.q) >= 0); if(rv) return { nudge:"That is from the largest to the smallest. Turn it round: the smallest goes first." }; s.mk = sq.map((z, i) => !(i === k || i === k - 1)); const NH = z => z.k === "t" ? `‘${z.t}’` : nmH(z); return bad(s.whyO ? s.whyO(sq[k - 1], sq[k]) : `${NH(sq[k - 1])} isn’t less than ${NH(sq[k])}.`); }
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
   PROBABILITY: what the papers share. A chance is an exact fraction, rat(n, d).
   Stage colours are the tools': the first go is blue, the second orange,
   the third purple. What wins is green.
   ===================================================================== */
const { coinH, dieH, figH } = CHX;
const KS = [["#1d4ed8", "#dbeafe"], ["#c2410c", "#ffedd5"], ["#6d28d9", "#ede9fe"]], KOK = ["#15803d", "#bbf7d0"], KBAD = ["#dc2626", "#fecaca"], KRED = ["#b91c1c", "#fca5a5"], KBLU = ["#1d4ed8", "#93c5fd"], KGRN = ["#15803d", "#86efac"], KGRY = ["#475569", "#f1f5f9"], KYEL = ["#a16207", "#fde68a"];
Object.assign(VIEW, { tw:"Two Shots", dr:"Does It Remember?", al:"At Least One", sn:"Stand-In" });
const P1 = rat(1, 1), nQ = a => rSub(P1, a), prodQ = L => L.reduce((a, b) => rMul(a, b), P1), sumQ = L => L.reduce((a, b) => rAdd(a, b), rat(0, 1)), powQ = (a, n) => prodQ(upTo(n).map(() => a));
/* a chance in words: f a fraction, d a decimal, p a percentage · cU2 as it is counted, 4/6 and not 2/3 */
const pcV = p => r6(p.v * 100), pcT = p => `${vs(pcV(p), 2)}%`, chT = (p, as) => as === "p" ? `<span class="nw">${pcT(p)}</span>` : as === "d" ? `<span class="nw">${vs(r6(p.v), 4)}</span>` : p.d === 1 ? String(p.n) : FR(p.n, p.d), chN = (p, as) => as === "p" ? PCN(vs(pcV(p), 2)) : as === "d" ? DN(String(r6(p.v))) : FN(p.n, p.d);
const cntF = (n, d) => { const p = rat(n, d); return `${FR(n, d)}${p.d !== d ? ` = ${p.d === 1 ? p.n : FR(p.n, p.d)}` : ""}`; }, abP = (v, k) => `${vs(rd(v * 100, k == null ? 1 : k), k == null ? 1 : k)}%`, exP = v => isInt(r6(v * 1000)), abD = v => `${(r6(v * 100) + 1e-9).toFixed(1)}%`, eqP = v => exP(v) ? `= ${NW(abP(v))}` : `≈ ${NW(abD(v))}`;
const ofS = (p, N) => `${chT(p)} of ${N}`, xL = L => NW(L.join(" × ")), aL = L => NW(L.join(" + ")), pplW = n => n === 1 ? "person" : "people", gosN = n => `${wordN(n)} go${n === 1 ? "" : "es"}`;
/* a chance to type. as: "f" in its boxes · "d" a decimal · "p" a percentage. dp: rounded to so many places. L: slips */
const slipQ = L => (L || []).filter(z => z && z[0] != null).map(z => [typeof z[0] === "number" ? z[0] : z[0].v, z[1]]);
function chF(p, as, L, o){
  const S = slipQ(L).filter(z => isFinite(z[0]) && Math.abs(z[0] - p.v) > 1e-9); o = o || {};
  if(as === "f") return Fq(p, Object.assign({ noW:true, slips:S, ch:true, al:"The chance" }, o));
  const k = as === "p" ? 100 : 1, dp = o.dp, right = dp == null ? r6(p.v * k) : rd(p.v * k, dp);
  return F(right, Object.assign({ al:as === "p" ? "The chance as a percentage" : "The chance", neg:true, slips:[], test:(r, raw) => {
    const pct = /%/.test(raw), v = pct ? r.x / 100 : as === "p" ? (r.frac ? r.x : r.x / 100) : r.x, off = r.frac ? 1e-9 : .5 * Math.pow(10, -(r.dpW + (pct || as === "p" ? 2 : 0))) + 1e-9;
    if(as === "p" && !pct && !r.frac && r.x <= 1 && Math.abs(r.x - p.v) < 5e-4 && p.v > .02) return { nudge:"That is the decimal. How many out of 100 is that?" };
    if(as === "d" && !pct && !r.frac && r.x > 1 && Math.abs(r.x / 100 - p.v) < 5e-3) return { nudge:"That is out of 100. Put a % sign after it, or write a decimal." };
    if(Math.abs(v - p.v) < 1e-9) return true;
    if(dp != null){ const w = pct || as === "p" ? v * 100 : v, q = pct && as !== "p" ? Math.max(0, dp - 2) : !pct && as === "p" && r.frac ? 9 : dp; const t = rd(p.v * (pct || as === "p" ? 100 : 1), q); if(Math.abs(w - t) < 1e-9 || Math.abs(rd(w, q) - t) < 1e-9 && r.dpW >= q) return true; if(Math.abs(v - p.v) <= off && r.dpW < q) return { nudge:`Nearly: give it to ${dpWord(q)}.` }; }
    else if(!r.frac && Math.abs(v - p.v) <= off && r.dpW) return { nudge:"That has been rounded. Give the exact chance." };
    const s = S.find(z => Math.abs(z[0] - v) <= Math.max(off, 1e-6)); if(s) return s[1]; return v > 1 + 1e-9 ? "A chance can’t be more than 1, or more than 100%." : null; } }, as === "p" ? { unit:"%" } : {}, o));
}
const rowCh = (lab, p, as, L, o, r) => rowF(lab, chF(p, as, L, o), r);

/* =====================================================================
   PICTURES
   ===================================================================== */
const plateG = (x, y, z, fs, c) => { const w = numW(z, fs) + 9, h = z.k === "f" ? fs * 2.1 : fs * 1.25; return `<rect x="${f1n(x - w / 2)}" y="${f1n(y - h / 2)}" width="${f1n(w)}" height="${f1n(h)}" rx="7" fill="#fff"/>${numG(x, y, z, fs, c)}`; };
const pillT = (x, y, t, K, fs, w) => { const W = Math.max(w || 0, chW(t, fs) + fs * 1.1), h = fs * 1.72; return `<rect x="${f1n(x - W / 2)}" y="${f1n(y - h / 2)}" width="${f1n(W)}" height="${f1n(h)}" rx="${f1n(h * .36)}" fill="${K[1]}" stroke="${K[0]}" stroke-width="2"/>${txG(x, y + fs * .35, t, fs, K[0], "middle", "ui")}`; };
const ctrG = (x, y, r, K, t) => `<circle cx="${f1n(x)}" cy="${f1n(y)}" r="${f1n(r)}" fill="${K[1]}" stroke="${K[0]}" stroke-width="2.4"/>${t == null || t === "" ? "" : txG(x, y + r * .37, t, r * (String(t).length > 1 ? .92 : 1.1), K[0], "middle", "ui")}`;
/* one thing at the head of a row or a column of a grid */
const artG = (k, x, y, s, v, c) => k === "coin" ? coinH(x, y, s / 2, v) : k === "die" ? dieH(x, y, s, v, c) : k === "ctr" ? ctrG(x, y, s / 2, v[0], v[1]) : k === "w" ? txG(x, y + 5, v, 15, c, "middle", "ui") : `<circle cx="${f1n(x)}" cy="${f1n(y)}" r="${f1n(s / 2)}" fill="#fff" stroke="${c}" stroke-width="2.2"/>${txG(x, y + s * .2, v, s * .56, c)}`;
/* ---------- the grid of every outcome. z = { A, B (what heads each row and column), art:[row, column], cell(i, j) → words, cw, ch, gone(i, j), hot(i, j), ax:[row words, column words] } ---------- */
function gridF2(z){ const w = z.cw || 54, h = z.ch || 40, l = z.l || (z.ax ? 74 : 52), t = z.ax ? 74 : 50; return { w, h, l, t, W:l + w * z.B.length + 8, H:t + h * z.A.length + 8, X:j => l + (j + .5) * w, Y:i => t + (i + .5) * h }; }
function gridHd(z){
  const g = gridF2(z), sA = Math.min(34, g.h * .84), sB = Math.min(34, g.w * .8); let s = "";
  z.A.forEach((v, i) => { s += artG(z.art[0], g.l - 26, g.Y(i), sA, v, KS[0][0]); }); z.B.forEach((v, j) => { s += artG(z.art[1], g.X(j), g.t - 25, sB, v, KS[1][0]); });
  if(z.ax){ s += `<text transform="translate(17 ${f1n(g.t + g.h * z.A.length / 2)}) rotate(-90)" font-size="15" text-anchor="middle" class="ui" fill="${KS[0][0]}">${z.ax[0]}</text>` + txG(g.l + g.w * z.B.length / 2, 17, z.ax[1], 15, KS[1][0], "middle", "ui"); }
  return s;
}
function gridS2(z){
  const g = gridF2(z); let s = gridHd(z); z.A.forEach((a, i) => z.B.forEach((b, j) => { const hot = z.hot && z.hot(i, j), gone = z.gone && z.gone(i, j), t = z.cell ? z.cell(i, j) : ""; s += `<rect x="${f1n(g.X(j) - g.w / 2)}" y="${f1n(g.Y(i) - g.h / 2)}" width="${g.w}" height="${g.h}" fill="${gone ? "#e2e8f0" : hot ? KOK[1] : z.fill ? z.fill(i, j) : "#fff"}" stroke="#94a3b8" stroke-width="1.2"/>${gone ? `<path d="M${f1n(g.X(j) - 7)} ${f1n(g.Y(i) - 7)}l14 14m0 -14l-14 14" stroke="#94a3b8" stroke-width="2.4"/>` : t === "" ? "" : typeof t === "string" ? txG(g.X(j), g.Y(i) + 6, t, String(t).length > 3 ? 14 : 17, hot ? KOK[0] : COLF.ink) : t.s(g.X(j), g.Y(i))}`; }));
  return { g, s:s + `<rect x="${g.l}" y="${g.t}" width="${g.w * z.B.length}" height="${g.h * z.A.length}" fill="none" stroke="${COLF.line}" stroke-width="2.6"/>` };
}
const gridQ = (z, aria) => { const r = gridS2(z); return svgQ(r.g.W, r.g.H, r.s, "gridP", aria || `A grid with ${z.A.length} rows and ${z.B.length} columns: one square for each outcome`); };
/* ---------- a tree. z = { br:[how many branches at each stage], node(k, i) → [word, colours], ch:[[a chance (a number of parts.js), { q:"A" } for a letter, or null], …], ends:[words], n:[[people]], hot:[ends], W, gap, xs } ---------- */
function trF(z){
  const m = z.br.length, L = z.br.reduce((a, b) => a * b, 1), gap = z.gap || (m > 2 ? 40 : L > 4 ? 44 : 66), top = z.top == null ? 14 : z.top, pw0 = Math.max(z.pw || 46, ...(z.node ? upTo(L).map(i => chW(z.node(m - 1, i)[0], z.fs || 16) + (z.fs || 16) * 1.1) : [0])), eT = z.ends ? Math.max(0, ...z.ends.map(t => typeof t === "string" ? chW(t, 15) * 1.06 + pw0 / 2 + 14 : 0)) : 0, e0 = z.endW == null ? 74 : z.endW, endW = Math.max(e0, eT), W = (z.W || 440) + endW - e0, H = top * 2 + gap * L, x0 = 16, xE = W - endW, xs = z.xs || upTo(m).map(k => x0 + (xE - x0 - 16) * (k + 1) / m), node = []; let kids = upTo(L).map(i => top + gap * (i + .5));
  for(let k = m - 1; k >= 0; k--){ node[k] = kids; const b = z.br[k]; kids = upTo(kids.length / b).map(i => upTo(b).reduce((a, j) => a + kids[i * b + j], 0) / b); }
  const root = [x0, kids[0]], from = (k, i) => k ? [xs[k - 1], node[k - 1][Math.floor(i / z.br[k])]] : root, pw = Math.max(z.pw || 46, ...(z.node ? node.flatMap((R, k) => R.map((_, i) => chW(z.node(k, i)[0], z.fs || 16) + (z.fs || 16) * 1.1)) : [0])), mid = (k, i, t) => { const a = from(k, i), b = [xs[k], node[k][i]], xa = a[0] + (k ? pw / 2 : 0), xb = b[0] - pw / 2; t = t == null ? (m > 2 ? .6 : k ? .68 : .52) : t; return [xa + (xb - xa) * t, a[1] + (b[1] - a[1]) * t]; };
  return { m, L, W, H, xs, node, root, from, mid, xE, pw };
}
function trS(z){
  const g = trF(z), fs = z.fs || 16, hotA = new Set(); (z.hot || []).forEach(e => { let i = e; for(let k = g.m - 1; k >= 0; k--){ hotA.add(k + "|" + i); i = Math.floor(i / z.br[k]); } }); let a = "", b = "";
  for(let k = 0; k < g.m; k++) g.node[k].forEach((y, i) => {
    const p = g.from(k, i), on = hotA.has(k + "|" + i), [t, K] = z.node(k, i), x = g.xs[k];
    a += `<line x1="${f1n(p[0])}" y1="${f1n(p[1])}" x2="${f1n(x)}" y2="${f1n(y)}" stroke="${on ? KOK[0] : "#94a3b8"}" stroke-width="${on ? 4 : 2.4}" stroke-linecap="round"/>`;
    b += pillT(x, y, t, K, fs, g.pw); const c = z.ch && z.ch[k] && z.ch[k][i]; if(c && !c.box){ const [mx, my] = g.mid(k, i, z.at && k ? z.at : null); b += c.q && !c.k ? `<rect x="${f1n(mx - 15)}" y="${f1n(my - 15)}" width="30" height="30" rx="7" fill="#fdf2f8" stroke="#db2777" stroke-width="2.4"/>${txG(mx, my + 7, c.q, 19, "#db2777")}` : plateG(mx, my, c, z.fc || (c.k === "f" ? 18 : 16), KS[k][0]); }
    if(z.n && z.n[k] && z.n[k][i] != null && !z.n[k][i].box) b += txG(x, y + 31, z.n[k][i], 16, COLF.mut);
  });
  b += `<circle cx="${g.root[0]}" cy="${f1n(g.root[1])}" r="6" fill="${COLF.line}"/>`; if(z.root) b += txG(g.root[0] - 6, g.root[1] + (z.rootY || 27), z.root, 15, COLF.mut, "start", "ui");
  if(z.ends) z.ends.forEach((t, i) => { if(t == null) return; const on = (z.hot || []).includes(i); b += typeof t === "string" ? txG(g.xs[g.m - 1] + g.pw / 2 + 9, g.node[g.m - 1][i] + 5.500, t, 15, on ? KOK[0] : COLF.mut, "start", "ui") : numG(g.xs[g.m - 1] + g.pw / 2 + 24, g.node[g.m - 1][i], t, 19, COLF.ink); });
  return { g, s:a + b };
}
const treeQ = (z, aria, cls) => { const r = trS(z); return svgQ(r.g.W, r.g.H, r.s, "treeP " + (cls || ""), aria || "A tree diagram"); };
/* what the tools' stalls and other things are called */
const INDC = {
  hoop:{ two:n => `${n} takes two shots at the hoop.`, thr:n => `${n} takes three shots at the hoop.`, each:p => `Each shot goes in with a chance of ${p}`, it:"shot", its:"shots", y:"in", x:"out", both:"both go in", one:"exactly one goes in", none:"both miss", any:"at least one goes in", all:"all three go in", f:"goes in", nf:"misses" },
  bin:{ two:n => `${n} throws two paper balls at the bin.`, thr:n => `${n} throws three paper balls at the bin.`, each:p => `Each throw goes in with a chance of ${p}`, it:"throw", its:"throws", y:"in", x:"out", both:"both go in", one:"exactly one goes in", none:"both miss", any:"at least one goes in", all:"all three go in", f:"goes in", nf:"misses" },
  ring:{ two:n => `${n} throws two rings at a bottle.`, thr:n => `${n} throws three rings at a bottle.`, each:p => `Each ring lands on the bottle with a chance of ${p}`, it:"ring", its:"rings", y:"on", x:"off", both:"both land on the bottle", one:"exactly one lands on the bottle", none:"both miss", any:"at least one lands on the bottle", all:"all three land on the bottle", f:"lands on the bottle", nf:"misses" },
  seed:{ two:n => `${n} plants two seeds.`, thr:n => `${n} plants three seeds.`, each:p => `Each seed grows with a chance of ${p}`, it:"seed", its:"seeds", y:"grows", x:"doesn’t", both:"both grow", one:"exactly one grows", none:"neither grows", any:"at least one grows", all:"all three grow", f:"grows", nf:"doesn’t grow" },
  light:{ two:n => `${n} rides through two sets of traffic lights.`, thr:n => `${n} rides through three sets of traffic lights.`, each:p => `Each set is green with a chance of ${p}`, it:"set of lights", its:"sets of lights", y:"green", x:"red", both:"both are green", one:"exactly one is green", none:"neither is green", any:"at least one is green", all:"all three are green", f:"is green", nf:"isn’t green" }
};
const nmI = () => pick(PEOPLE), D6 = [1, 2, 3, 4, 5, 6], D4 = [1, 2, 3, 4];
/* what stands on the branches, and at the ends, of a tree */
const NDI = c => (k, i) => i % 2 ? [c.x, KGRY] : [c.y, KS[k]], NDC = (a, b) => (k, i) => (i % 2 ? [b || "B", KBLU] : [a || "R", KRED]);
const ENDI = c => [`${c.y}, ${c.y}`, `${c.y}, ${c.x}`, `${c.x}, ${c.y}`, `${c.x}, ${c.x}`];
const ORD_ = ["first", "second", "third", "fourth"], NOCH = "One doesn’t change the next.";
/* ---------- a bag of counters: r red, b blue (and g green). out: [colour index] one already taken ---------- */
const bagW = (r, b, g) => listAnd([`${r} red`, `${b} blue`].concat(g ? [`${g} green`] : [])) ;
function bagP(L, o){
  o = o || {}; const n = L.reduce((a, z) => a + z[0], 0), K = [KRED, KBLU, KGRN], all = []; L.forEach((z, i) => { for(let k = 0; k < z[0]; k++) all.push(z[1] || K[i]); }); const cols = n <= 4 ? n : Math.ceil(n / 2), rows = Math.ceil(n / cols), r = 15, p = 36, w = cols * p + 44, h = rows * p + 34; let s = `<path d="M${w * .3} 12C${w * .1} 26 5 ${h * .5} 8 ${h - 6}Q9 ${h + 4} 22 ${h + 4}H${w - 22}Q${w - 9} ${h + 4} ${w - 8} ${h - 6}C${w - 5} ${h * .5} ${w * .9} 26 ${w * .7} 12Z" fill="#f8fafc" stroke="#64748b" stroke-width="2.6"/><path d="M${w * .27} 12q${w * .23} 9 ${w * .46} 0" fill="none" stroke="#64748b" stroke-width="4" stroke-linecap="round"/>`;
  all.forEach((k, i) => { const row = Math.floor(i / cols), m = Math.min(cols, n - row * cols), x = w / 2 + (i % cols - (m - 1) / 2) * p, y = 40 + row * p; s += (o.out || []).includes(i) ? `<circle cx="${f1n(x)}" cy="${f1n(y)}" r="${r - 1}" fill="none" stroke="#94a3b8" stroke-width="2" stroke-dasharray="4 4"/>` : ctrG(x, y, r, k, o.num ? i + 1 : k === KRED ? "R" : k === KBLU ? "B" : "G"); });
  return { s, w, h:h + 8 };
}
const bagQ = (L, o) => { const g = bagP(L, o); return svgQ(g.w, g.h, g.s, "bagQ", `A bag with ${L.map((z, i) => `${z[0]} ${["red", "blue", "green"][i]}`).join(" and ")} counters`); };
/* ---------- a spinner: parts = [[words, how many equal parts, colours]] ---------- */
const PALS = [KRED, KBLU, KGRN, KYEL, KS[2]];
function spinG(x, y, r, P, o){
  o = o || {}; const T = P.reduce((a, z) => a + z[1], 0), A = v => (v / T * 2 - .5) * Math.PI; let v = 0, s = ""; P.forEach((z, i) => { const a = A(v), b = A(v + z[1]), m = (a + b) / 2, K = z[2] || PALS[i]; s += (z[1] === T ? `<circle cx="${x}" cy="${y}" r="${r}" fill="${K[1]}" stroke="#334155" stroke-width="2"/>` : `<path d="M${f1n(x)} ${f1n(y)}L${f1n(x + r * Math.cos(a))} ${f1n(y + r * Math.sin(a))}A${r} ${r} 0 ${b - a > Math.PI ? 1 : 0} 1 ${f1n(x + r * Math.cos(b))} ${f1n(y + r * Math.sin(b))}Z" fill="${K[1]}" stroke="#334155" stroke-width="2"/>`) + ""; if(o.cut) for(let k = 1; k < z[1]; k++){ const c = A(v + k); s += `<line x1="${f1n(x)}" y1="${f1n(y)}" x2="${f1n(x + r * Math.cos(c))}" y2="${f1n(y + r * Math.sin(c))}" stroke="#334155" stroke-width="1.6" stroke-dasharray="5 4"/>`; } if(z[0] !== "") s += `<g stroke="${K[1]}" stroke-width="5" stroke-linejoin="round" style="paint-order:stroke">${txG(x + r * (z[1] === T ? .62 : .7) * Math.cos(m), y + r * (z[1] === T ? .62 : .7) * Math.sin(m) + 6, z[0], o.fs || 16, K[0], "middle", "ui")}</g>`; v += z[1]; });
  return s + `<path d="M${f1n(x + r * .27)} ${f1n(y - r * .4)}L${f1n(x - 5)} ${f1n(y - 3)}L${f1n(x + 5)} ${f1n(y + 4)}Z" fill="#0f172a"/><circle cx="${x}" cy="${y}" r="6" fill="#0f172a"/>`;
}
const spinQ2 = (L, o) => { const r = 62, g = 34; let s = ""; L.forEach((P, i) => { s += spinG(r + 8 + i * (2 * r + g), r + 8, r, P, o); }); return svgQ(L.length * (2 * r + g) - g + 16, 2 * r + 16, s, "spinP2" + (L.length > 1 ? " two" : ""), L.map(P => `A spinner with ${listAnd(P.map(z => `${z[0]} ${z[1]} part${z[1] === 1 ? "" : "s"}`))}`).join(". ")); };
/* ---------- a crowd: groups of people in blocks. G = [[how many, colours of the strips, words under]] ---------- */
function crowdQ(G, o){
  o = o || {}; const p = o.p || 17, gap = o.gap || 26, H0 = o.rows || 10; let x = 8, s = "", mxh = 0; const L = G.map(([n, K, t]) => { const c = Math.max(1, Math.ceil(n / H0)), r = Math.min(n, H0); return { n, K, t, c, r, w:Math.max(c * p, t ? chW(t, 14) : 0) }; }); mxh = Math.max(...L.map(z => z.r)) * p;
  L.forEach(z => { for(let i = 0; i < z.n; i++){ const cx = x + (z.w - z.c * p) / 2 + (Math.floor(i / H0) + .5) * p, cy = 8 + mxh - (i % H0 + .5) * p; s += figH(cx, cy, p * .95, z.K); } if(z.t) s += txG(x + z.w / 2, mxh + 27, z.t, 14, COLF.mut, "middle", "ui"); s += txG(x + z.w / 2, mxh + 48, z.n, 18, COLF.ink); x += z.w + gap; });
  return svgQ(x - gap + 8, mxh + 56, s, "crowdP", G.map(z => `${z[0]} ${z[2] || "people"}`).join(", "));
}
const FG = { on:k => [["#2563eb", "#1d4ed8"], ["#f97316", "#c2410c"], ["#8b5cf6", "#6d28d9"]][k], off:["#ffffff", "#94a3b8"], wait:["#cbd5e1", "#94a3b8"] };
/* ---------- random digits in goes: [[digits], …], ok(digit) painted ---------- */
const digH = (L, o) => { o = o || {}; return `<span class="digR${o.wrap ? " wrap" : ""}">${L.map(g => `<span class="digG">${g.map(d => `<i${o.ok && o.ok(d) ? ' class="on"' : ""}>${o.two ? String(d).padStart(2, "0") : d}</i>`).join("")}</span>`).join("")}</span>`; };
const seq0 = n => upTo(n).join(", ");

/* =====================================================================
   AN ANSWER THAT IS TAPPED (pk): squares of a grid, ends of a tree, faces
   to paint. G = { W, H, bg, C:[{ x, y, w, h, al, r }], top(i) } · chk(on) →
   true, a message, or { nudge } · sol: one that works
   ===================================================================== */
const PKQ = (o, z) => { const it = itemOf(o, stepOf(o.cat, "pk", Object.assign({ why:o.why, on:[], say:"", what:["square", "squares"] }, z))); it.steps[0].on = (z.on0 || []).slice(); it.calc = false; return it; };
/* just these, and no others */
const onlyC = (sol, w, extra, miss) => on => { const S = new Set(sol), x = on.filter(i => !S.has(i)).length, m = sol.filter(i => !on.includes(i)).length; if(!x && !m) return true; const a = x ? `${cap(wordN(x))} of the ${w[1]} you chose ${x === 1 ? "doesn’t" : "don’t"} count.` : "", b = m ? `${x ? "And there" : "There"} ${m === 1 ? "is one more" : `are ${wordN(m)} more`} to find.` : ""; return `${a} ${b} ${x && extra ? extra : m && miss ? miss : ""}`.replace(/\s+/g, " ").trim(); };
const gridPk = z => { const g = gridF2(z), C = []; z.A.forEach((a, i) => z.B.forEach((b, j) => C.push({ x:g.X(j) - g.w / 2, y:g.Y(i) - g.h / 2, w:g.w, h:g.h, al:z.al ? z.al(i, j) : `${a} and ${b}`, i, j }))); return { W:g.W, H:g.H, bg:gridHd(z), C, top:k => { const c = C[k], t = z.cell ? z.cell(c.i, c.j) : ""; return t === "" ? "" : typeof t === "string" ? txG(c.x + c.w / 2, c.y + c.h / 2 + 6, t, t.length > 3 ? 14 : 17, COLF.ink) : t.s(c.x + c.w / 2, c.y + c.h / 2); }, frame:[g.l, g.t, g.w * z.B.length, g.h * z.A.length] }; };
const treePk = z => { const r = trS(Object.assign({}, z, { ends:null })), g = r.g, x = g.xs[g.m - 1] + g.pw / 2 + 6, w = g.W - x - 4; return { W:g.W, H:g.H, bg:r.s, C:g.node[g.m - 1].map((y, i) => ({ x, y:y - 16, w, h:32, r:9, al:z.ends[i] })), top:i => txG(x + w / 2, g.node[g.m - 1][i] + 5.500, z.ends[i], 16, COLF.ink, "middle", "ui") }; };
/* a row of things to paint: T = words on them */
const rowPk = (T, o) => { o = o || {}; const w = o.w || 40, h = o.h || 46, g = o.g == null ? 6 : o.g, per = o.per || T.length, R = Math.ceil(T.length / per), W = per * (w + g) - g + 12, C = T.map((t, i) => ({ x:6 + (i % per) * (w + g) + (Math.floor(i / per) === R - 1 && T.length % per ? (per - T.length % per) * (w + g) / 2 : 0), y:6 + Math.floor(i / per) * (h + g), w, h, r:9, al:String(t) })); return { W, H:R * (h + g) - g + 12, bg:"", C, top:i => o.art ? o.art(C[i].x + w / 2, C[i].y + h / 2, i) : txG(C[i].x + w / 2, C[i].y + h / 2 + 7, T[i], o.fs || 21, COLF.ink) }; };
/* the parts of a spinner to paint */
const spinPk = n => { const r = 92, x = 104, y = 104, A = v => (v / n * 2 - .5) * Math.PI; return { W:208, H:208, bg:"", C:upTo(n).map(i => { const a = A(i), b = A(i + 1), m = (a + b) / 2; return { x:x + r * .64 * Math.cos(m) - 1, y:y + r * .64 * Math.sin(m) - 1, w:2, h:2, al:`part ${i + 1}`, d:`M${x} ${y}L${f1n(x + r * Math.cos(a))} ${f1n(y + r * Math.sin(a))}A${r} ${r} 0 ${b - a > Math.PI ? 1 : 0} 1 ${f1n(x + r * Math.cos(b))} ${f1n(y + r * Math.sin(b))}Z`, hit:(px, py) => { const D = Math.hypot(px - x, py - y); if(D > r) return false; let t = (Math.atan2(py - y, px - x) / Math.PI / 2 + .25 + 1) % 1; return Math.floor(t * n) === i; } }; }), top:() => "" }; };
function pkG(s){
  const G = s.G, done = isDone(s), ok = !!s.last, on = new Set(s.on), sol = new Set(done && !ok ? s.sol : s.on); let h = G.bg, t = "";
  G.C.forEach((c, i) => { const O = on.has(i), z = sol.has(i), st = done ? z ? 2 : O ? 3 : 0 : O ? s.mk && s.mk.has(i) ? 3 : 1 : 0, K = [["#94a3b8", "#fff"], [COLF.a, COLF.aF], KOK, KBAD][st], a = `fill="${K[1]}" stroke="${K[0]}" stroke-width="${st ? 3 : 1.4}"`; h += c.d ? `<path d="${c.d}" ${a} stroke-linejoin="round"/>` : `<rect x="${f1n(c.x + (st ? 1.5 : 0))}" y="${f1n(c.y + (st ? 1.5 : 0))}" width="${f1n(c.w - (st ? 3 : 0))}" height="${f1n(c.h - (st ? 3 : 0))}" rx="${c.r || 0}" ${a}/>`;
    if(st && c.w > 26) t += `<path d="${st === 3 ? `M${f1n(c.x + c.w - 13)} ${f1n(c.y + 5)}l7 7m0 -7l-7 7` : `M${f1n(c.x + c.w - 14)} ${f1n(c.y + 9)}l3 3.500 5.500 -7`}" fill="none" stroke="${K[0]}" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>`; });
  if(G.frame) h += `<rect x="${G.frame[0]}" y="${G.frame[1]}" width="${G.frame[2]}" height="${G.frame[3]}" fill="none" stroke="${COLF.line}" stroke-width="2.6"/>`;
  G.C.forEach((c, i) => { t += G.top(i); }); if(s.cur != null && !done){ const c = G.C[s.cur]; t += c.d ? `<path d="${c.d}" fill="none" stroke="#f59e0b" stroke-width="4.500"/>` : `<rect x="${f1n(c.x + 2)}" y="${f1n(c.y + 2)}" width="${f1n(c.w - 4)}" height="${f1n(c.h - 4)}" rx="${c.r || 0}" fill="none" stroke="#f59e0b" stroke-width="3.400"/>`; }
  return h + t;
}
const pkMsg = s => s.on.length ? `<b>${s.on.length}</b> ${s.on.length === 1 ? s.what[0] : s.what[1]} chosen.` : s.how || "Tap to choose. Tap again to take it back.";
const pkHTML = (it, s) => { const done = isDone(s); return `<div class="plotQ bdQ m-pk${done ? " done" : ""}" style="--pkW:${Math.round(s.G.W * (s.big || 1.16))}px"><svg class="pcPic fqP bdS" id="bdS" viewBox="0 0 ${f1n(s.G.W)} ${f1n(s.G.H)}" role="group"${done ? "" : ' tabindex="0"'} aria-label="${esc(s.aria || "Things to choose. Use the arrow keys to move and the space bar to choose.")}"><g id="bdG">${pkG(s)}</g></svg>${done ? "" : `<div class="plotF bdF"><span id="bdM" aria-live="polite">${pkMsg(s)}</span><button type="button" class="plotX" id="bdC">Clear</button></div>`}</div>`; };
function bindPk(s){
  const svg = $("bdS"), G1 = $("bdG"), C = s.G.C, draw = () => { G1.innerHTML = pkG(s); $("bdM").innerHTML = pkMsg(s) + (s.cur != null ? `<span class="srO"> ${esc(C[s.cur].al)}${s.on.includes(s.cur) ? ", chosen" : ""}</span>` : ""); }; let D = null;
  const at = e => { const r = svg.getBoundingClientRect(), z = Math.min(r.width / s.G.W, r.height / s.G.H), x = (e.clientX - r.left - (r.width - s.G.W * z) / 2) / z, y = (e.clientY - r.top - (r.height - s.G.H * z) / 2) / z; const i = C.findIndex(c => c.hit ? c.hit(x, y) : x >= c.x && x < c.x + c.w && y >= c.y && y < c.y + c.h); return i < 0 ? null : i; };
  const set = (i, on) => { const k = s.on.indexOf(i); if(on && k < 0) s.on.push(i); if(!on && k >= 0) s.on.splice(k, 1); };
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
  if(!s.on.length) return { invalid:s.none || `Choose at least one ${s.what[0]} first.` }; const c = s.chk(s.on.slice().sort((a, b) => a - b)); if(c === true) return { ok:true }; if(c && c.nudge) return { nudge:c.nudge };
  s.mk = s.uniq === false ? null : new Set(s.on.filter(i => !s.sol.includes(i))); return { ok:false, fix:`${c ? c + " " : ""}${s.why()}` };
}
/* =====================================================================
   NUMBERS TYPED WHERE THEY GO: boxes that stand on a picture (over). at:
   the middle of each box, in the picture's own measure
   ===================================================================== */
const OVQ = (o, fields, P, at) => { const it = NUMQ(o, fields, "@0@"); it.steps[0].over = { P, at }; it.calc = !!o.calc; return it; };
const overH = (s, box) => { const { P, at } = s.over; return `<div class="ovq" style="--ow:${Math.round(P.W * 1.12)}px">${svgQ(P.W, P.H, P.s, "ovP", P.aria)}${at.map(([x, y], i) => `<span class="ovB${s.fields[i].fr ? " fr1" : ""}" style="left:${(x / P.W * 100).toFixed(2)}%;top:${(y / P.H * 100).toFixed(2)}%">${box(i)}</span>`).join("")}</div>`; };
/* a tree that is typed on: narrower and taller on a small screen, so the boxes keep their size and still clear each other */
const trOv = (z, aria) => { const w = typeof OPTS === "undefined" ? window.innerWidth : 1400; if(w < 1200) z = Object.assign({}, z, { W:w < 700 ? 350 : 400 }, w < 700 ? z.sm : z.md); const r = trS(z); return { W:r.g.W, H:r.g.H, s:r.s, aria, g:r.g }; };
/* the tools' own boards for a question */
const twQ = (mq, o) => mqOf("tw", Object.assign({ l:"b", cx:"hoop", C:10, D:10, k:"two" }, mq), Object.assign({ view:VIEW.tw }, o)), drQ = (mq, o) => mqOf("dr", Object.assign({ l:"b" }, mq), Object.assign({ view:VIEW.dr }, o)), alQ = (mq, o) => mqOf("al", Object.assign({ l:"b" }, mq), Object.assign({ view:VIEW.al }, o)), snQ = (mq, o) => mqOf("sn", Object.assign({ l:"b" }, mq), Object.assign({ view:VIEW.sn }, o));
/* a crowd that splits into whole people: [across, down] for two shares */
const crowdFor = (a, b) => [[10, 10], [12, 8], [12, 10], [8, 6], [12, 9], [9, 8], [6, 5], [10, 6], [15, 6], [10, 9]].find(([C, D]) => isInt(r6(C * a.v)) && isInt(r6(D * b.v))) || null;
/* =====================================================================
   WHAT THE FIVE PAPERS SHARE. All the outcomes share 1. In is green;
   everyone else is blue. What we expect is solid, and what we got is
   striped, as in the teaching tools.
   ===================================================================== */
const CLX = EVE || AIY, SL4 = { sweet:"a", mild:"b", medium:"c", spicy:"c" }, R0 = Math.random;
Object.assign(VIEW, { ai:"Are You In?", wg:"Which Bag?", ee:"Everyone Else", ct:"Count It or Try It?" });
const aiQ = (mq, o) => mqOf("ai", Object.assign({ l:"b" }, mq), Object.assign({ view:VIEW.ai }, o)), wgQ = (mq, o) => mqOf("wg", Object.assign({ l:"b" }, mq), Object.assign({ view:VIEW.wg }, o)), eeQ = (mq, o) => mqOf("ee", Object.assign({ l:"b" }, mq), Object.assign({ view:VIEW.ee }, o)), ctQ = (mq, o) => mqOf("ct", Object.assign({ l:"b" }, mq), Object.assign({ view:VIEW.ct }, o));
const whyN = L => L.map((t, i) => `<span class="whyN">${i + 1}. ${t}</span>`).join("");       /* one reason for each row, in the same order */
const lowF = t => /^[A-Z]{2}/.test(t) ? t : t.charAt(0).toLowerCase() + t.slice(1), wdN = n => n <= 10 ? wordN(n) : String(n), oneOf = n => n === 1 ? "is" : "are", ppl = n => `${n} ${n === 1 ? "person" : "people"}`;
const plS = t => String(t).replace(/<[^>]+>/g, "");
/* ---------- a chance as it is counted: [ ] out of [ ]. The same chance in smaller numbers is a nudge, which is free ---------- */
const OUTQ = (o, n, d, slips, W) => { W = W || ["outcomes", "outcome"]; const it = MAKEQ(o, [Fn(n, { al:"How many fit", w:"sm" }), Fn(d, { al:"How many altogether", w:"sm" })], `@0@ <span class="uw">out of</span> @1@`, ([a, b]) => {
  if(a.x === n && b.x === d) return true; if(b.x > 0 && a.x > b.x) return a.x === d && b.x === n ? "The other way round: the ones that fit go first." : "There can’t be more that fit than there are altogether."; if(b.x > 0 && Math.abs(a.x / b.x - n / d) < 1e-9) return { nudge:`That is the same chance. Now count it as it is: how many ${W[0]} are there altogether?` };
  if(b.x === d){ const s = (slips || []).find(z => z[0] === a.x); return s ? s[1] : a.x === d - n ? "That is how many don’t fit." : ""; } if(a.x === n && b.x === d - n) return `Compare with <b>all</b> of the ${W[0]}, not only the ones that don’t fit.`; if(a.x === n) return `Count all of the ${W[0]} again.`; return ""; }); it.calc = false; return it; };
/* ---------- a class: everyone has a number from 1 to N ---------- */
const CLASS = N => `A class has ${N} people. Everyone has a number from 1 to ${N}, and one number is drawn.`, clsW = N => N <= 20 ? 5 : N <= 25 ? 5 : N <= 28 ? 7 : N <= 30 ? 6 : 8;
const rowW = N => N <= 12 ? 6 : N <= 20 ? 10 : N % 7 === 0 ? 7 : N <= 24 ? 8 : 10;
const clsPk = (N, o) => rowPk(upTo(N).map(i => String(i + 1)), Object.assign({ w:42, h:40, g:5, per:rowW(N), fs:19 }, o));
/* the same cards to look at. on: which are in (they stand out) */
function clsQ(N, on, o){ o = o || {}; const w = 38, h = 36, g = 5, per = o.per || rowW(N), R = Math.ceil(N / per), S = new Set(on || []); let s = ""; for(let i = 0; i < N; i++){ const m = Math.floor(i / per), last = m === R - 1 && N % per ? (per - N % per) * (w + g) / 2 : 0, x = 5 + (i % per) * (w + g) + last, y = 5 + m * (h + g), z = S.has(i + 1), c = z ? KOK : [ "#94a3b8", "#fff"]; s += `<rect x="${f1n(x)}" y="${y}" width="${w}" height="${h}" rx="8" fill="${c[1]}" stroke="${c[0]}" stroke-width="${z ? 2.6 : 1.5}"/>${txG(x + w / 2, y + h / 2 + 6.500, i + 1, 18, z ? c[0] : COLF.ink)}`; } return svgQ(per * (w + g) + 5, R * (h + g) + 5, s, "clsP", `Number cards from 1 to ${N}${on && on.length ? `. These stand out: ${on.join(", ")}` : ""}`); }
/* letters, numbers or words on cards: to look at (tileQ) or to tap (wordPk) */
const tileW = (T, fs) => Math.max(...T.map(t => chW(t, fs))) + fs * .95;
function tileQ(T, o){ o = o || {}; const fs = o.fs || 25, w = Math.max(o.w || 42, tileW(T, fs)), h = o.h || 48, g = 7, per = o.per || Math.min(T.length, 11), R = Math.ceil(T.length / per); let s = ""; T.forEach((t, i) => { const m = Math.floor(i / per), last = m === R - 1 && T.length % per ? (per - T.length % per) * (w + g) / 2 : 0, x = 5 + (i % per) * (w + g) + last, y = 5 + m * (h + g), on = o.on && o.on(t, i), c = on ? KOK : ["#a16207", "#fef9c3"]; s += `<rect x="${f1n(x)}" y="${y}" width="${f1n(w)}" height="${h}" rx="8" fill="${c[1]}" stroke="${c[0]}" stroke-width="2"/>${txG(x + w / 2, y + h / 2 + fs * .35, t, fs, on ? c[0] : COLF.ink, "middle", o.ui === false ? "" : "ui")}`; }); return svgQ(per * (w + g) + 3, R * (h + g) + 3, s, "tileP", o.aria || `Cards: ${T.join(", ")}`); }
const wordPk = (T, o) => { o = Object.assign({ fs:18 }, o); const w = Math.max(o.w || 0, tileW(T, o.fs) + 6); return rowPk(T, { w, h:o.h || 46, g:9, per:o.per || Math.max(1, Math.min(T.length, Math.floor(470 / (w + 9)))), art:(x, y, i) => { const m = /^(\d+)\/(\d+)$/.exec(T[i]), k = o.fs * .86; return m ? `${txG(x, y - 4, m[1], k, COLF.ink, "middle", "ui")}<path d="M${f1n(x - k * .8)} ${f1n(y + .5)}H${f1n(x + k * .8)}" stroke="${COLF.ink}" stroke-width="2"/>${txG(x, y + k * .8 + 3, m[2], k, COLF.ink, "middle", "ui")}` : txG(x, y + o.fs * .35, T[i], o.fs, COLF.ink, "middle", "ui"); } }); };
/* ---------- a table of chances. L = [[words, chance or "?" or null for a box]], as in chT ---------- */
const chTab = (H, L, o) => `<table class="chTb${o && o.cls ? " " + o.cls : ""}"><thead><tr>${H.map(h => `<th scope="col">${h}</th>`).join("")}</tr></thead><tbody>${L.map(r => `<tr>${r.map((c, i) => i ? `<td>${c === "?" ? '<span class="qm">?</span>' : c}</td>` : `<th scope="row">${c}</th>`).join("")}</tr>`).join("")}</tbody></table>`;
/* the same table lying down: what could happen along the top, and its chance under it */
const chRow = (L, h1, h2) => `<table class="chTb flat"><tbody><tr><th scope="row">${h1}</th>${L.map(z => `<th scope="col">${z[0]}</th>`).join("")}</tr><tr><th scope="row">${h2 || "chance"}</th>${L.map(z => `<td>${z[1] === "?" ? '<span class="qm">?</span>' : z[1]}</td>`).join("")}</tr></tbody></table>`;
/* ---------- one bar from 0 to 1, shared out. P = [[words, size, colours, the chance in words or "?"]] ---------- */
const KSH = [KRED, KBLU, KYEL, KGRN, ["#6d28d9", "#ddd6fe"]];
function shrQ(P, o){ o = o || {}; const x = 12, w = o.W || 430, y = 34, h = 46, T = P.reduce((a, z) => a + z[1], 0); let a = 0, s = ""; P.forEach((z, i) => { const x0 = x + a / T * w, x1 = x + (a + z[1]) / T * w, K = z[2] || KSH[i % 5], m = (x0 + x1) / 2, q = z[3] === "?"; s += `<rect x="${f1n(x0)}" y="${y}" width="${f1n(x1 - x0)}" height="${h}" fill="${q ? "#fff" : K[1]}" stroke="${q ? "#db2777" : K[0]}" stroke-width="2.2"${q ? ' stroke-dasharray="6 4"' : ""}/>${txG(m, y + h / 2 + 7, z[3] == null ? "" : z[3], q ? 25 : 18, q ? "#db2777" : K[0])}${txG(m, y - 9, z[0], fitT(z[0], 15, Math.max(30, x1 - x0 + 8)), COLF.ink, "middle", "ui")}`; a += z[1]; }); s += `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="none" stroke="${COLF.line}" stroke-width="2.6"/>${txG(x, y + h + 21, "0", 17, COLF.line)}${txG(x + w, y + h + 21, "1", 17, COLF.line)}`; return svgQ(w + 24, y + h + 30, s, "shrP", o.aria || `One bar from 0 to 1, shared by ${listAnd(P.map(z => z[0]))}`); }
const fitT = (t, fs, w) => Math.min(fs, fs * w / Math.max(1, chW(plS(t), fs)));
/* a die, for a card (not every tool brings one) */
const PIPS = { 1:[[0, 0]], 2:[[-1, -1], [1, 1]], 3:[[-1, -1], [0, 0], [1, 1]], 4:[[-1, -1], [1, -1], [-1, 1], [1, 1]], 5:[[-1, -1], [1, -1], [0, 0], [-1, 1], [1, 1]], 6:[[-1, -1], [1, -1], [-1, 0], [1, 0], [-1, 1], [1, 1]] };
const dieP = (x, y, s, n, c) => `<g transform="translate(${f1n(x)} ${f1n(y)})"><rect x="${f1n(-s / 2)}" y="${f1n(-s / 2)}" width="${f1n(s)}" height="${f1n(s)}" rx="${f1n(s * .2)}" fill="${c ? c[1] : "#fff"}" stroke="${c ? c[0] : COLF.line}" stroke-width="2.4"/>${PIPS[n].map(p => `<circle cx="${f1n(p[0] * s * .26)}" cy="${f1n(p[1] * s * .26)}" r="${f1n(s * .092)}" fill="${c ? c[0] : COLF.line}"/>`).join("")}</g>`;
const diceQ = on => svgQ(6 * 54 + 8, 60, D6.map((v, i) => dieP(31 + i * 54, 30, 44, v, on && on(v) ? KOK : null)).join(""), "diceP", "The six faces of a die");
/* ---------- results: a line of small tiles, or striped bars ---------- */
const resH = (L, on) => `<span class="resL">${L.map(t => `<i${on && on(t) ? ' class="on"' : ""}>${t}</i>`).join("")}</span>`;
/* a chance written as f, d or p, kept as it is: { q:rat, as, D: the bottom to write it with } */
const hC = (q, as, D) => as === "p" ? `<span class="nw">${pcT(q)}</span>` : as === "d" ? `<span class="nw">${vs(r6(q.v), 4)}</span>` : D ? FR(q.n * D / q.d, D) : q.d === 1 ? String(q.n) : FR(q.n, q.d), tC = (q, as) => as === "p" ? pcT(q) : as === "d" ? String(vs(r6(q.v), 4)) : `${q.n}/${q.d}`;
const plusL = L => NW(L.join(" + ")), P_ = t => `P(${t})`;
/* cards of words on a line from 0 to 1, or in order: each knows its chance */
const wCard = (t, q) => ({ k:"t", t, q }), LINE01 = { a:0, b:1, small:.1, big:.5, lab:v => v === 0 ? "0" : v === 1 ? "1" : "½" };
/* people who play at the fair */
const nmA = () => pick(PEOPLE), two2 = () => shuffle(PEOPLE).slice(0, 2);
/* the calls a level uses, for a class of N */
const { CL, inC, cnC, slips, lsT } = CLX || {};
const CALLB = { sweet:N => ["ev", "od", "m:5", "m:10", "m:4", `g:${N - 5}`, "l:7", "l:4"], mild:() => ["m:3", "m:4", "m:6", "f:12", "f:20", "sq", "f:18", "m:7"], medium:() => ["pr", "sq", "f:24", "h:1", "h:2", "m:7", "f:30", "m:8"], spicy:() => ["r:4", "d:3", "d:4", "s:5", "f:36", "r:5", "h:1", "pr"] };
const okC = (id, N) => { const n = cnC(id, N); return n >= 2 && n <= N - 2; };
const callOf = (level, N, not) => pick(CALLB[level](N).filter(id => okC(id, N) && !(not || []).includes(id)));
const lowC = id => lowF(CL(id).lab), NCL = { sweet:[20, 24, 25], mild:[24, 28, 30], medium:[25, 28, 30], spicy:[28, 30] };
/* “a multiple of 4”: what the number drawn could be */
const evC = id => { const c = CL(id); return { ev:"an even number", od:"an odd number", pr:"a prime number", sq:"a square number", cu:"a cube number", d2:"a number with two digits", m:`a multiple of ${c.k}`, f:`a factor of ${c.k}`, g:`a number more than ${c.k}`, l:`a number less than ${c.k}`, h:`a number with a ${c.k} in it`, e:`a number that ends in ${c.k}`, s:`a number whose digits add up to ${c.k}`, r:`a number that leaves 1 over when you divide by ${c.k}`, d:`a number with exactly ${c.k} factors` }[c.a]; };
const slC = (id, N) => slips(id, N).map(z => [z[0], z[1]]);
/* ---------- one event, five pictures: a list, a bar, a wheel, a circle in a box, a table. X = { L: what could happen, on: [is it in?], lab, nlab } ---------- */
const KIN = ["#15803d", "#86efac"], KOUT = ["#1d4ed8", "#bfdbfe"];
function evPic(kind, X, o){
  o = o || {}; const n = X.L.length, k = X.on.filter(Boolean).length, od = X.L.map((v, i) => i).sort((a, b) => (X.on[b] ? 1 : 0) - (X.on[a] ? 1 : 0) || a - b), W = o.W || 210, H = o.H || 132, K = v => v ? KIN : KOUT, tk = (x, y, s, t, v) => `<rect x="${f1n(x - s / 2)}" y="${f1n(y - s / 2)}" width="${f1n(s)}" height="${f1n(s)}" rx="${f1n(s * .2)}" fill="${K(v)[1]}" stroke="${K(v)[0]}" stroke-width="1.8"/>${txG(x, y + s * (String(t).length > 2 ? .13 : .2), t, s * (String(t).length > 2 ? .4 : .58), COLF.ink, "middle", "ui")}`; let s = "", nm = "";
  if(kind === "ls"){ let c = Math.min(n, n > 8 ? Math.ceil(n / 3) : Math.ceil(n / 2)); if(n <= 5) c = n; const r = Math.ceil(n / c), p = Math.min((W - 12) / c, (H - 12) / r, 46); X.L.forEach((t, i) => { const m = Math.floor(i / c), q = m === r - 1 ? n - m * c : c; s += tk(W / 2 + (i % c - (q - 1) / 2) * p, H / 2 + (m - (r - 1) / 2) * p, p * .86, t, X.on[i]); }); nm = `A list: ${X.L.filter((t, i) => X.on[i]).join(", ")} in green`; }
  if(kind === "bar"){ const x = 8, w = W - 16, y = H / 2 - 24, h = 44, pw = w / n; od.forEach((i, j) => { s += `<rect x="${f1n(x + j * pw)}" y="${y}" width="${f1n(pw)}" height="${h}" fill="${K(X.on[i])[1]}" stroke="${K(X.on[i])[0]}" stroke-width="1.6"/>${pw > 14 ? txG(x + (j + .5) * pw, y + h / 2 + 6, X.L[i], Math.min(16, pw * (String(X.L[i]).length > 2 ? .42 : .62)), COLF.ink, "middle", "ui") : ""}`; }); s += `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="none" stroke="${COLF.line}" stroke-width="2.2"/>${txG(x, y + h + 18, "0", 15, COLF.line)}${txG(x + w, y + h + 18, "1", 15, COLF.line)}`; nm = `A bar: ${k} of ${n} parts green`; }
  if(kind === "whl"){ const r = H / 2 - 6, x = W / 2, y = H / 2; od.forEach((i, j) => { const a = (j / n * 2 - .5) * Math.PI, b = ((j + 1) / n * 2 - .5) * Math.PI, m = (a + b) / 2; s += `<path d="M${f1n(x)} ${f1n(y)}L${f1n(x + r * Math.cos(a))} ${f1n(y + r * Math.sin(a))}A${r} ${r} 0 ${b - a > Math.PI ? 1 : 0} 1 ${f1n(x + r * Math.cos(b))} ${f1n(y + r * Math.sin(b))}Z" fill="${K(X.on[i])[1]}" stroke="#334155" stroke-width="1.5"/>${txG(x + r * .7 * Math.cos(m), y + r * .7 * Math.sin(m) + 5, X.L[i], n > 8 ? 12 : String(X.L[i]).length > 2 ? 11 : 15, COLF.ink, "middle", "ui")}`; }); nm = `A wheel: ${k} of ${n} parts green`; }
  if(kind === "cir"){ const r = H * .43, cx = r + 14, cy = H / 2, bx = [3, 3, W - 6, H - 6], put = (I, x0, y0, w, h) => { const m = I.length; if(!m) return; let c = 1, p = 0; for(let q = 1; q <= m; q++){ const z = Math.min(w / q, h / Math.ceil(m / q)); if(z > p + .01){ p = z; c = q; } } p = Math.min(p, 27); const rr = Math.ceil(m / c); I.forEach((i, j) => { const a = Math.floor(j / c), q = a === rr - 1 ? m - a * c : c; s += tk(x0 + w / 2 + (j % c - (q - 1) / 2) * p, y0 + h / 2 + (a - (rr - 1) / 2) * p, p * .84, X.L[i], X.on[i]); }); }; s += `<rect x="${bx[0]}" y="${bx[1]}" width="${bx[2]}" height="${bx[3]}" rx="8" fill="#eff6ff" stroke="${KOUT[0]}" stroke-width="2"/><circle cx="${f1n(cx)}" cy="${cy}" r="${f1n(r)}" fill="#f0fdf4" stroke="${KIN[0]}" stroke-width="2.4"/>`; put(od.filter(i => X.on[i]), cx - r * .7, cy - r * .7, r * 1.4, r * 1.4); put(od.filter(i => !X.on[i]), cx + r + 6, 8, W - cx - r - 16, H - 16); nm = `A circle in a box: ${k} in the circle and ${n - k} outside it`; }
  if(kind === "tab"){ const R = [["", "how many", "chance"], ["event", k, `${k}/${n}`], ["the rest", o.bad ? o.bad[0] : n - k, o.bad ? o.bad[1] : `${n - k}/${n}`]], cw = [W * .36, W * .34, W * .3], rh = (H - 20) / 3; R.forEach((r, i) => { let x = 0; r.forEach((t, j) => { s += `<rect x="${f1n(x + .8)}" y="${f1n(10 + i * rh)}" width="${f1n(cw[j] - .4)}" height="${f1n(rh)}" fill="${i === 0 ? "#eef2ff" : i === 1 ? "#dcfce7" : "#dbeafe"}" stroke="#94a3b8" stroke-width="1.5"/>${txG(x + cw[j] / 2, 10 + i * rh + rh / 2 + 5, t, 14.500, i ? [KIN, KOUT][i - 1][0] : "#1e3a8a", "middle", "ui")}`; x += cw[j]; }); }); nm = `A table: the event ${k}, the rest ${n - k}`; }
  return svgQ(W, H, s, "evP" + (o.mini ? " mini" : ""), nm);
}
/* =====================================================================
   SHARING OUT 1 (so) — every outcome has a part of one bar. The parts can
   be different sizes, but together they fill it, and there is nothing
   left over. So the last chance is what the others leave.
   ===================================================================== */
const bgW = z => `${z[0]} red and ${z[1]} blue`, tB2 = z => z[0] + z[1], pB = z => rat(z[0], z[0] + z[1]);
/* two bags, side by side */
const bags2 = (A, B) => { const a = bagP([[A[0]], [A[1]]]), b = bagP([[B[0]], [B[1]]]), H = Math.max(a.h, b.h), g = 44; return svgQ(a.w + b.w + g, H + 24, `${txG(a.w / 2, 16, "A", 18, COLF.ink, "middle", "ui")}<g transform="translate(0 ${f1n(20 + H - a.h)})">${a.s}</g>${txG(a.w + g + b.w / 2, 16, "B", 18, COLF.ink, "middle", "ui")}<g transform="translate(${f1n(a.w + g)} ${f1n(20 + H - b.h)})">${b.s}</g>`, "bagQ two", `Bag A: ${bgW(A)}. Bag B: ${bgW(B)}`); };
/* ---------- which bag? ---------- */
function soBag(level){
  const l = level === "spicy" ? "c" : { sweet:"a", mild:"a", medium:"b" }[level], z = WBG.mk1(l, Math.random), { A, B } = z, c = cmpQ(pB(A), pB(B)), w = c > 0 ? 0 : c < 0 ? 1 : 2, N1 = ["Bag A", "Bag B", "They’re the same"], Z = [A, B], more = A[0] === B[0] ? -1 : A[0] > B[0] ? 0 : 1, few = A[1] === B[1] ? -1 : A[1] < B[1] ? 0 : 1, Lc = lcm(tB2(A), tB2(B)), sm = i => `Bag ${"AB"[i]} has ${FR(Z[i][0], tB2(Z[i]))} red`, why = i => i === 2 ? `${sm(0)}, and ${sm(1).toLowerCase().replace("bag b", "bag B")}. Those aren’t the same share.` : i === more ? `Bag ${"AB"[i]} has more reds, but it has more counters too. What share is red?` : i === few ? `Bag ${"AB"[i]} has fewer blues, but what share of it is red?` : "Compare the share that is red, not the number of reds.";
  return MC({ cat:"so-bag", key:"bag", q:`You win if you take out a <b>red</b> counter without looking. Bag A has ${bgW(A)}. Bag B has ${bgW(B)}. Which bag gives you the better chance?`, keep:true, right:w, opts:N1, whys:[0, 1, 2].map(why), ...wgQ({ tab:1, l, A, B }, { start:"look", stop:level === "sweet" ? "b" : "look", only:["look", "a", "b", "cmp"], land:"cmp" }), why:() => `P(red) is ${cntF(A[0], tB2(A))} for bag A and ${cntF(B[0], tB2(B))} for bag B.${w === 2 ? " They are the same." : ` ${Lc <= 200 ? `Out of ${Lc}, that’s ${A[0] * Lc / tB2(A)} and ${B[0] * Lc / tB2(B)}.` : `As percentages, that’s ${eqP(pB(A).v).replace(/^[=≈] /, "about ")} and ${eqP(pB(B).v).replace(/^[=≈] /, "about ")}.`} Bag ${"AB"[w]} is better.`}` });
}
/* ---------- a bag with the same chance ---------- */
function soTwin(level){
  const [r, b] = pick(level === "sweet" ? [[1, 2], [1, 3], [2, 1], [1, 4]] : level === "mild" ? [[2, 3], [3, 1], [3, 2], [2, 5], [3, 4]] : [[4, 6], [6, 9], [3, 5], [8, 12], [6, 4]]), g = gcdF(r, b), hard = level === "medium" || level === "spicy", m = hard ? pick([3, 5].map(k => k / g).filter(k => k > 1)) || 3 : pick([2, 3, 4]), R = Math.round(r * m), Bl = Math.round(b * m), T = R + Bl;
  if(level === "sweet" || half()) return CH({ cat:"so-bag", key:"tw1", q:`A bag has ${bgW([r, b])}. Which bag gives the <b>same</b> chance of red?`, pic:level === "sweet" ? bagQ([[r], [b]]) : "", why:() => `${cntF(r, r + b)} of the first bag is red, and ${cntF(R, T)} of a bag with ${bgW([R, Bl])}.` }, [[cap(bgW([R, Bl]))], [cap(bgW([r + m, b + m])), `Putting in the same number of each changes the share: ${FR(r + m, r + b + 2 * m)}.`], [cap(bgW([Bl, R])), "That is the chance of blue in the first bag."], [cap(bgW([R, b])), `More reds with the same number of blues is a better chance: ${FR(R, R + b)}.`], [cap(bgW([r, Bl])), `${FR(r, r + Bl)} is smaller.`]], 4);
  return NUMQ({ cat:"so-bag", key:"tw2", q:`Bag A has ${bgW([r, b])}. Bag B has ${T} counters, and the same chance of red. How many red counters does bag B have?`, calc:false, why:() => `${cntF(r, r + b)} of the counters are red. ${chT(rat(r, r + b))} of ${T} is ${R}.` }, [Fn(R, { al:"How many red" }, [[r, `${r} out of ${T} is a smaller share than ${r} out of ${r + b}.`], [r + T - (r + b), "Adding the same number doesn’t keep the share."], [Bl, "That is how many are blue."], [T / 2, "That would be an even chance."]])], "@0@ red");
}
/* ---------- just enough to beat it ---------- */
function soBeat(level){
  const [r, t, n] = pick(level === "medium" ? [[2, 5, 12], [3, 8, 20], [1, 3, 20], [3, 5, 16], [1, 4, 18], [2, 3, 20]] : [[3, 7, 20], [5, 12, 30], [4, 9, 25], [5, 8, 30], [7, 12, 40], [3, 11, 24]]), x = n * r / t, a = Math.floor(x) + 1;
  return NUMQ({ cat:"so-bag", key:"beat", q:`${cap(FR(r, t))} of the counters in bag A are red. Bag B will have ${n} counters. What is the <b>fewest</b> reds that gives bag B a better chance than bag A?`, calc:true, why:() => `${FR(r, t)} of ${n} is ${isInt(x) ? x : `about ${vs(rd(x, 1), 1)}`}. ${isInt(x) ? `${x} reds would be the same, so` : `So ${Math.floor(x)} isn’t enough, and`} it takes ${a}.` }, [Fn(a, { al:"The fewest reds" }, [[a - 1, isInt(x) ? "That makes the chances equal, not better." : `${FR(a - 1, n)} is a bit less than ${FR(r, t)}.`], [r + 1, `${FR(r + 1, n)} is less: bag B has more counters.`], [r + n - t, "Compare the shares, not how many are blue."]])], "@0@ red");
}
/* ---------- change a bag to fit a chance ---------- */
const chgW = (d, c) => `${Math.abs(d)} ${c}`;
function soFix(level){
  const l = { sweet:"a", mild:"b", medium:"b", spicy:"c" }[level];
  if(level === "sweet" || level === "mild"){ const P = []; (level === "sweet" ? [[1, 2]] : [[1, 2], [2, 3], [3, 4], [1, 3]]).forEach(t => { for(let r = 1; r <= 6; r++) for(let b = 2; b <= 9; b++){ const R = b * t[0] / (t[1] - t[0]); if(isInt(R) && R > r && R - r >= 2 && R - r <= 8 && r + b <= 12 && R + b <= 20 && (level === "sweet" || r + b > 4)) P.push([r, b, t, R]); } }); const [r, b, t, R] = pick(P), a = R - r, k = (r + b) * t[0] / t[1];
    return NUMQ({ cat:"so-fix", key:"fx1", q:`A bag has ${bgW([r, b])}. You want the chance of red to be ${FR(...t)}. You can only put in <b>red</b> counters. How many do you put in?`, calc:false, ...wgQ({ tab:2, l, z:[r, b], t }, { start:"now", stop:"now", only:["now"] }), why:() => `Put in ${a}, and there are ${R} red and ${b} blue: ${cntF(R, R + b)}.` }, [Fn(a, { al:"How many red counters" }, [[k > r && isInt(k) ? k - r : null, `That makes ${k} red. But now there are ${r + b + k - r} counters, not ${r + b}, so it’s ${FR(k, b + k)}.`], [R, "That is how many red counters there are at the end."], [a + 1, `That makes ${R + 1} red out of ${R + b + 1}.`], [a - 1, `That makes ${R - 1} red out of ${R + b - 1}.`]])], "@0@ red"); }
  const q = WBG.mk2(l, Math.random), z = q.z, t = q.t, W = WBG.ways2(z, t), best = W[0].m, tq = rat(...t);
  return MAKEQ({ cat:"so-fix", key:"fx2", q:`A bag has ${bgW(z)}. Make the chance of red exactly ${chT(tq)}. You can put counters in and take counters out, but use as <b>few moves</b> as you can: one counter in or out is one move. What is in the bag now?`, calc:false, ...wgQ({ tab:2, l, z, t }, { start:"now", stop:"now", only:["now"] }), why:() => `${cap(WBG.ways2 ? movW(z, [W[0].r, W[0].b]) : "")}. That makes ${bgW([W[0].r, W[0].b])}: ${cntF(W[0].r, W[0].r + W[0].b)}, in ${best} move${best === 1 ? "" : "s"}.` }, [Fn(W[0].r, { al:"How many red", w:"sm" }), Fn(W[0].b, { al:"How many blue", w:"sm" })], "@0@ red @1@ blue", ([r, b]) => {
    if(!isInt(r.x) || !isInt(b.x) || r.x < 0 || b.x < 0) return { nudge:"Counters come in whole numbers." }; if(r.x + b.x === 0) return { nudge:"Leave some counters in the bag." }; const m = Math.abs(r.x - z[0]) + Math.abs(b.x - z[1]), v = rat(r.x, r.x + b.x); if(cmpQ(v, tq) !== 0) return r.x + b.x === tB2(z) || r.x === tB2(z) * tq.v ? `That makes ${FR(r.x, r.x + b.x)}. Count all of the counters again: the total changes too.` : `That makes the chance of red ${FR(r.x, r.x + b.x)}.`; return m === best || { nudge:`That does make ${chT(tq)}, in ${m} moves. It can be done in fewer.` }; });
}
const movW = (a, c) => { const L = [[c[0] - a[0], "red"], [c[1] - a[1], "blue"]].filter(z => z[0]), up = L.filter(z => z[0] > 0), dn = L.filter(z => z[0] < 0), f = K => listAnd(K.map(z => chgW(...z))); return [up.length ? `put in ${f(up)}` : "", dn.length ? `take out ${f(dn)}` : ""].filter(Boolean).join(", and ") || "change nothing"; };
/* ---------- which change keeps the chance? ---------- */
function soKeep(level){
  const [r, b] = pick([[2, 3], [1, 2], [3, 5], [2, 4], [3, 2], [1, 3]]), n = r + b, k = pick([1, 2]);
  return CH({ cat:"so-fix", key:"keep", q:`A bag has ${bgW([r, b])}. Which change keeps the chance of red the <b>same</b>?`, pic:bagQ([[r], [b]]), why:() => `Everything doubles: ${bgW([2 * r, 2 * b])} is ${cntF(2 * r, 2 * n)}, and ${FR(r, n)} is the same share.` }, [[`Put in ${r} red and ${b} blue`], [`Put in ${k} red and ${k} blue`, `That makes ${FR(r + k, n + 2 * k)}. It isn’t the same share.`], [`Put in ${b} red and ${r} blue`, `That makes ${bgW([n, n])}: an even chance.`], [`Take out 1 red and 1 blue`, r > 1 ? `That makes ${FR(r - 1, n - 2)}.` : "Then there are no reds left."], ["Put in 10 of each colour", `That makes ${FR(r + 10, n + 20)}, which is much closer to a half.`]], 4);
}
/* ---------- a wheel: read it ---------- */
const WHL = [["big prize", "small prize", "no prize"], ["tag", "relay", "dance"], ["pop", "rock", "country"], ["sweep", "bins", "free time"]], partsL = (n, D, lo) => { for(;;){ const c = shuffle(upTo(D - 1).map(i => i + 1)).slice(0, n - 1).sort((a, b) => a - b), P = [...c, D].map((v, i) => v - (i ? c[i - 1] : 0)); if(P.every(v => v >= (lo || 1)) && new Set(P).size === n) return P; } };
function soWheel(level){
  const W = pick(WHL), D = pick(level === "sweet" ? [8, 10, 10] : level === "mild" ? [8, 10, 12] : [10, 20, 20]), P = partsL(3, D), T = W.map((w, i) => [w, P[i], KSH[i]]), as = level === "sweet" ? null : level === "mild" ? "f" : pick(["d", "p"]);
  const pic = spinQ2([T.map(z => [z[0].split(" ")[0], z[1], z[2]])], { cut:true, fs:15 });
  if(as === null) return FORMQ({ cat:"so-wheel", key:"wh", q:`This wheel has equal parts. Count the parts for each one.`, pic, why:() => `${cap(T.map(z => `${z[0]}: ${z[1]}`).join(", "))}. Together they are all ${D} parts, so the chances share 1.` }, T.map(z => rowF(cap(z[0]), Fn(z[1], { w:"sm", unit:`out of ${D}` }))).concat([rowF("All together", Fn(D, { w:"sm", unit:`out of ${D}` }, [[3, "Count the parts, not the colours."]]))]));
  return FORMQ({ cat:"so-wheel", key:"wh", q:`This wheel has ${D} equal parts. Write the chance of each one${as === "f" ? "" : as === "d" ? " as a decimal" : " as a percentage"}.`, pic, calc:as !== "f", why:() => `${cap(T.map(z => `${z[0]} ${cntF(z[1], D)}${as === "f" ? "" : ` = ${chT(rat(z[1], D), as)}`}`).join(", "))}. Together they make ${as === "p" ? "100%" : "1"}.` }, T.map(z => rowCh(cap(z[0]), rat(z[1], D), as, [[rat(1, 3), "There are three colours, but the parts aren’t the same size."], [rat(z[1], D - z[1]), `Compare with all ${D} parts.`], [rat(1, D), z[1] > 1 ? `It has ${z[1]} parts, not one.` : null]].filter(s => s[1]))));
}
/* ---------- a wheel: paint it ---------- */
function soPaint(level){
  const Z = { sweet:[[8, 3, null], [10, 4, null], [6, 1, null], [8, 2, null], [10, 7, null]], mild:[[12, 3, "¼"], [12, 4, "⅓"], [10, 4, "⅖"], [12, 9, "¾"], [8, 4, "½"], [12, 8, "⅔"]], medium:[[20, 7, "35%"], [20, 3, "0.15"], [10, 6, "0.6"], [20, 9, "45%"], [20, 13, "0.65"], [16, 6, "0.375"]], spicy:[[12, 8, "twice"], [12, 9, "3 times"], [15, 3, "¼ as"], [20, 16, "4 times"], [16, 4, "⅓ as"]] }[level], [n, k, t] = pick(Z), p = rat(k, n), q = level === "sweet" ? `Paint the wheel so that the chance of green is <b>${k} out of ${n}</b>.` : level === "spicy" ? `Paint the wheel so that green is <b>${t.includes("as") ? t : `${t} as`} likely</b> as not green.` : `Paint the wheel so that the chance of green is <b>${t}</b>.`, m = n - k;
  return PKQ({ cat:"so-wheel", key:"pt", q, why:() => level === "spicy" ? `${k > m ? `${k / m} parts green for every 1 that isn’t makes ${k / m + 1} equal shares` : `1 part green for every ${m / k} that aren’t makes ${m / k + 1} equal shares`}. ${n} ÷ ${(k > m ? k / m : m / k) + 1} = ${Math.min(k, m)}. So ${k} are green and ${m} aren’t.` : `${level === "sweet" ? `${k} of the ${n} parts are green.` : `${t} of ${n} is ${k} parts.`} It doesn’t matter which ones.` }, { G:spinPk(n), sol:upTo(k), what:["part", "parts"], how:"Tap a part to paint it.", uniq:false, chk:on => on.length === k || (level === "spicy" ? on.length ? `That is ${on.length} green and ${n - on.length} not green.` : "" : `That paints ${on.length} of the ${n} parts: ${chT(rat(on.length, n), /%/.test(t || "") ? "p" : /\./.test(t || "") ? "d" : "f")}.`) });
}
/* ---------- the missing chance ---------- */
const MSW = [["The bus is…", ["early", "on time", "late"]], ["A penalty kick is…", ["a goal", "saved", "missed"]], ["The prize is…", ["a toy", "a sticker", "a pencil"]], ["The weather is…", ["sunny", "cloudy", "raining"]], ["Our next game is…", ["a win", "a draw", "a loss"]]], MSW4 = [["The song is…", ["pop", "rock", "country", "hip hop"]], ["The counter is…", ["red", "blue", "yellow", "green"]], ["The job is…", ["sweeping", "wiping", "bins", "windows"]]];
function soMiss(level){
  const four = level === "medium" || level === "spicy" ? half() : false, [H, W] = pick(four ? MSW4 : MSW), n = W.length, D = level === "sweet" ? 10 : level === "mild" ? pick([8, 10, 12, 20]) : level === "medium" ? pick([20, 100]) : pick([20, 100, 200]); let P = partsL(n, D, D === 200 ? 3 : 1); if(level === "spicy" && D === 200 && P.every(v => v % 2 === 0)) P = partsL(n, D, 3);
  const m = rnd(0, n - 1), Q1 = P.map(v => rat(v, D)), as = level === "sweet" ? null : level === "mild" ? "f" : pick(["d", "p"]), h = i => as === null ? FR(P[i], D) : as === "f" ? level === "mild" ? FR(P[i], D) : chT(Q1[i]) : level === "spicy" && i % 2 === (m % 2) ? chT(Q1[i], as === "d" ? "p" : "d") : chT(Q1[i], as), ot = P.filter((v, i) => i !== m), rest = rat(D - P[m], D), pic = shrQ(W.map((w, i) => [w, P[i], KSH[i], i === m ? "?" : ""])), pic2 = shrQ(W.map((w, i) => [w, P[i], KSH[i], P[i] / D > .09 ? as === null || as === "f" ? `${P[i]}/${D}` : tC(Q1[i], as) : ""]));
  const q = `One chance is missing. ${chRow(W.map((w, i) => [w, i === m ? "?" : h(i)]), H)} Nothing else can happen. What is it?`, why = () => `The others make ${as === null || as === "f" ? cntF(D - P[m], D) : chT(rest, as)}, and all of them share 1. So it’s ${NW(`1 − ${as === null || as === "f" ? FR(D - P[m], D) : chT(rest, "d")}`)} = ${as === null || as === "f" ? cntF(P[m], D) : `${chT(Q1[m], "d")} = ${chT(Q1[m], "p")}`}.`, F1 = as === null || as === "f" ? "f" : as;
  const sl = [[rest, `That is ${n === 3 ? "the other two" : "the others"} together. How much of 1 is left?`], [rat(1, n), "The chances don’t have to be equal. They only have to share 1."], [Q1[(m + 1) % n], "Nothing says that two of them are equal."]];
  if(level === "sweet"){ const it = OUTQ({ cat:"so-miss", key:"ms", q, pic, why }, P[m], D, [[D - P[m], "That is the other two together. How much of 1 is left?"]], ["tenths", "tenth"]); it.pic2 = pic2; return it; }
  const it = NUMQ({ cat:"so-miss", key:"ms", q, pic, calc:F1 !== "f", why }, [chF(Q1[m], F1, sl)], "@0@"); it.pic2 = pic2; return it;
}
/* ---------- two missing, and a clue ---------- */
function soClue(level){
  const k = level === "mild" ? pick(["eq", "two"]) : level === "medium" ? pick(["eq", "tms", "two"]) : pick(["tms", "mor", "tms3"]), as = level === "mild" ? "f" : pick(["d", "p"]), h = q => as === "f" ? FR(q.n * 10 / q.d, 10) : chT(q, as), one = as === "p" ? "100%" : "1"; let q, A, w, pics, slp = [];
  if(k === "two"){ const m = pick([2, 3, 4]), T = m + 1; q = `A game can only be won or lost. Losing is <b>${m === 2 ? "twice" : `${m} times`} as likely</b> as winning. What is the chance of winning?`; A = rat(1, T); w = `1 part for winning and ${m} for losing make ${T} equal parts, and they share 1.`; pics = [["win", 1], ["lose", m]]; slp = [[rat(1, m), `Count the winning part as well: ${T} equal parts altogether.`], [rat(m, T), "That is the chance of losing."]]; return Object.assign(NUMQ({ cat:"so-back", key:"cl" + k, q, calc:false, why:() => `${w} So P(win) = ${chT(A)}.` }, [chF(A, "f", slp)], "@0@"), { pic2:shrQ(pics.map((z, i) => [z[0], z[1], KSH[i + 1], ""])) }); }
  if(k === "eq"){ const a = pick(as === "f" ? [2, 4, 6] : [.2, .3, .1, .5, .24, .36].map(v => v * 10)), qa = rat(Math.round(a * 10), 100), left = nQ(qa); A = rMul(left, rat(1, 2)); q = `A spinner stops on red, blue or green. ${P_("red")} = ${h(qa)}. Blue and green are <b>equally likely</b>. What is ${P_("blue")}?`; w = `Red takes ${h(qa)}, so ${h(left)} is left. Half of that is ${h(A)}.`; pics = [["red", qa.v], ["blue", A.v], ["green", A.v]]; slp = [[left, "Blue and green share that between them."], [rat(1, 3), "Blue and green are equal, but red isn’t the same."], [rMul(qa, rat(1, 2)), "Halve what is left, not red’s chance."]]; }
  if(k === "tms" || k === "tms3"){ const m = k === "tms3" ? pick([3, 4]) : 2, u = pick(m === 2 ? [.1, .2, .15, .25, .05] : m === 3 ? [.1, .15, .2, .05] : [.1, .15, .05]), qu = rat(Math.round(u * 100), 100), qa = rSub(P1, rMul(qu, rat(m + 1, 1))), big = half(); A = big ? rMul(qu, rat(m, 1)) : qu; q = `A spinner stops on red, blue or green. ${P_("red")} = ${h(qa)}. Blue is <b>${m === 2 ? "twice" : `${m} times`} as likely</b> as green. What is ${P_(big ? "blue" : "green")}?`; const left = nQ(qa); w = `Red takes ${h(qa)}, so ${h(left)} is left. Blue has ${m} parts of it and green has 1, so each part is ${h(left)} ÷ ${m + 1} = ${h(qu)}.${big ? ` Blue is ${m} × ${h(qu)} = ${h(A)}.` : ""}`; pics = [["red", qa.v], ["blue", m * qu.v], ["green", qu.v]]; slp = [[left, "Blue and green share that between them."], [rMul(left, rat(1, 2)), "Blue and green aren’t equally likely."], [rMul(left, rat(1, m)), `There are ${m + 1} equal parts to share: ${m} for blue and 1 for green.`], [big ? qu : rMul(qu, rat(m, 1)), `That is ${P_(big ? "green" : "blue")}.`]]; }
  if(k === "mor"){ const [a, d] = pick([[.2, .1], [.3, .2], [.1, .3], [.4, .1], [.24, .16], [.15, .25]]), qa = rat(Math.round(a * 100), 100), qd = rat(Math.round(d * 100), 100), left = nQ(qa), g = rMul(rSub(left, qd), rat(1, 2)); A = rAdd(g, qd); q = `A spinner stops on red, blue or green. ${P_("red")} = ${h(qa)}, and ${P_("blue")} is ${h(qd)} <b>more than</b> ${P_("green")}. What is ${P_("blue")}?`; w = `Red takes ${h(qa)}, so ${h(left)} is left. Take off the extra ${h(qd)}, and ${h(rSub(left, qd))} is shared equally: ${h(g)} each. Blue has ${h(g)} + ${h(qd)} = ${h(A)}.`; pics = [["red", qa.v], ["blue", A.v], ["green", g.v]]; slp = [[g, `That is ${P_("green")}.`], [rAdd(rMul(left, rat(1, 2)), qd), `Then green would be ${h(rMul(left, rat(1, 2)))}, and together they’d be more than ${one}.`], [rMul(left, rat(1, 2)), "Blue and green aren’t equally likely."], [rSub(left, qd), "That still has to be shared by blue and green."]]; }
  const it = NUMQ({ cat:"so-back", key:"cl" + k, q, calc:as !== "f", why:() => w }, [chF(A, as, slp)], "@0@"); it.pic2 = shrQ(pics.map((z, i) => [z[0], z[1], [KRED, KBLU, KGRN][i], z[1] > .09 ? tC(rat(Math.round(z[1] * 1000), 1000), as === "f" ? "d" : as) : ""])); return it;
}
/* ---------- could the table be right? ---------- */
function soCan(level){
  const l = { sweet:"a", mild:"b", medium:"c", spicy:"c" }[level], z = WBG.mk4(l, Math.random), { x, D, V } = z, ty = WBG.ty4(V, D, x), T = WBG.TB[x], sum = V.reduce((a, b) => a + b, 0), h = i => l === "a" ? V[i] < 0 ? `−${FR(-V[i], D)}` : FR(V[i], D) : l === "b" ? V[i] > D ? `${FR(rat(V[i], D).n, rat(V[i], D).d)}` : chT(rat(V[i], D)) : i % 3 === 0 ? chT(rat(V[i], D)) : i % 3 === 1 ? chT(rat(V[i], D), "d") : chT(rat(V[i], D), "p"), sT = cntF(sum, D);
  const R1 = { ok:["They share exactly 1", ""], over:["Together they are more than 1", ""], under:["Together they are less than 1", ""], neg:["One of them is less than 0", ""], big:["One of them is more than 1", ""] }, right = R1[ty], WY = { ok:`Every chance is from 0 to 1. Together they make ${sT}.`, over:`Together they make ${sT}. There is only 1 to share.`, under:`Together they only make ${sT}. One of them has to happen, so they should fill 1.`, neg:"A chance can’t be less than 0: that is impossible already.", big:"A chance can’t be more than 1: that is certain already." };
  const oth = { ok:[["They aren’t all equal", "Chances don’t have to be equal."], ["Together they are less than 1", `Add them again: ${sT}.`]], over:[["They share exactly 1", `Add them again: ${sT}.`], ["Together they are less than 1", `Add them again: ${sT}.`]], under:[["They share exactly 1", `Add them again: ${sT}.`], ["Together they are more than 1", `Add them again: ${sT}.`]], neg:[["They share exactly 1", "They may add up to 1, but look at each chance on its own."], ["Together they are more than 1", "Look at each chance on its own first."]], big:[["They share exactly 1", "Look at each chance on its own first."], ["Together they are less than 1", "One of them is more than 1 on its own."]] }[ty];
  return FORMQ({ cat:"so-can", key:"can" + ty, q:`Somebody made this table. It has everything that could happen. ${chRow(V.map((v, i) => [T.R[i], h(i)]), T.nm.replace(/\?$/, "…").replace(/^(When does the bus come|How does a paper cup land)…$/, (a, b) => b[0] === "W" ? "The bus" : "The cup lands"))}`, ...wgQ({ tab:4, l, x, D, V }, { after:true, only:["each", "sum", "so"], land:"so" }), why:() => WY[ty] }, [rowYN("Could it be right?", ty === "ok", null, "It could be", "It can’t be"), rowPick("Why?", [right].concat(oth))]);
}
/* ---------- several at once ---------- */
function soSort(level){
  const mk = () => { const as = level === "medium" ? "d" : pick(["d", "p", "f"]), D = as === "f" ? pick([8, 12]) : as === "p" ? 100 : 20, n = 3, P = partsL(n, D), t = pick(["y", "y", "o", "u", "g"]); let V = P.slice(); const j = rnd(0, n - 1), d = as === "p" ? pick([5, 10]) : 1; if(t === "o") V[j] += d; if(t === "u"){ if(V[j] - d < 1) return null; V[j] -= d; } if(t === "g"){ const e = (j + 1) % n; V[e] += V[j] + d; V[j] = -d; if(V[e] > D) return null; } const s = V.reduce((a, b) => a + b, 0), f = v => v < 0 ? `−${chT(rat(-v, D), as)}` : chT(rat(v, D), as); return [V.map(f).join(", "), t === "y" ? "y" : "n", t === "y" ? `They make ${as === "p" ? "100%" : "1"}.` : t === "g" ? "A chance can’t be less than 0." : `They make ${chT(rat(s, D), as)}, not ${as === "p" ? "100%" : "1"}.`]; };
  const L = []; let g = 0; while(L.length < (level === "medium" ? 3 : 4) && g++ < 200){ const z = mk(); if(z && !L.some(w => w[0] === z[0]) && L.filter(w => w[1] === z[1]).length < 2) L.push(z); }
  return SORTQ({ cat:"so-can", key:"srt", q:"Three things can happen, and nothing else. Could these be their chances?", keep:true, nudge:"Check that each one is from 0 to 1. Then add them.", why:() => whyN(L.map(z => z[2])) }, L.map(z => [z[0], z[1]]), [["y", "Could be"], ["n", "Can’t be"]]);
}
/* ---------- a table of your own ---------- */
function soMake(level){
  const as = level === "spicy" ? pick(["d", "p"]) : level === "medium" ? "d" : "f", k = level === "mild" ? "any" : level === "medium" ? "less" : "tw", u = as === "p" ? "%" : "", W = pick([["win", "draw", "lose"], ["red", "blue", "green"]]), ru = { any:`<b>${cap(W[0])}</b> has to be the most likely, and the other two can’t be equal.`, less:`<b>${cap(W[0])}</b> has to be less likely than <b>${W[1]}</b>, and <b>${W[1]}</b> less likely than <b>${W[2]}</b>.`, tw:`<b>${cap(W[0])}</b> has to be twice as likely as <b>${W[1]}</b>, and <b>${W[2]}</b> the least likely.` }[k], ex = { any:[rat(1, 2), rat(3, 10), rat(1, 5)], less:[rat(1, 5), rat(3, 10), rat(1, 2)], tw:[rat(3, 5), rat(3, 10), rat(1, 10)] }[k];
  const fl = i => as === "f" ? Fq(ex[i], { noW:true, al:`The chance of ${W[i]}` }) : Object.assign(Fn(as === "p" ? ex[i].v * 100 : ex[i].v, { al:`The chance of ${W[i]}` }), as === "p" ? { unit:"%" } : {});
  return MAKEQ({ cat:"so-wheel", key:"mk" + k, q:`Three things can happen: ${listAnd(W)}. Make up their chances. ${ru} There are many right answers.`, calc:as !== "f", why:() => `One way is ${W.map((w, i) => `${w} ${chT(ex[i], as)}`).join(", ")}. They follow the rule, and they share ${as === "p" ? "100%" : "1"}.` }, [0, 1, 2].map(fl), W.map((w, i) => `<span class="uw">${w}</span> @${i}@`).join(as === "f" ? " " : " "), R => {
    const v = R.map(r => as === "p" ? (/%/.test(r.raw) || r.frac ? r.x : r.x / 100) : r.x), s = v.reduce((a, b) => a + b, 0), [a, b, c] = v; if(v.some(x => x < 0)) return "A chance can’t be less than 0."; if(v.some(x => x === 0)) return { nudge:"0 is impossible, and all three can happen. Give each one some of the bar." }; if(as === "p" && v.every(x => x <= .011) && s < .02) return { nudge:"Type them as percentages: 30, not 0.3." };
    if(Math.abs(s - 1) > 1e-9) return `Yours add up to ${as === "p" ? `${vs(r6(s * 100), 2)}%` : as === "d" ? vs(r6(s), 4) : sumFr(R)}, not ${as === "p" ? "100%" : "1"}.`; const e = 1e-9, ok = k === "any" ? a > b + e && a > c + e && Math.abs(b - c) > e : k === "less" ? a < b - e && b < c - e : Math.abs(a - 2 * b) < e && c < b - e; return ok || { nudge:"They share 1, but they don’t follow the rule yet." }; });
}
const sumFr = R => { const q = R.reduce((a, r) => rAdd(a, r.frac ? rat(r.fn, r.fd) : rat(Math.round(r.x * 1000), 1000)), rat(0, 1)); return q.d === 1 ? String(q.n) : FR(q.n, q.d); };
/* ---------- one grows, and the others shrink ---------- */
function soGain(level){
  const W = pick(WHL), as = level === "mild" ? "f" : pick(["d", "p"]), P = partsL(3, 10), i = P.indexOf(Math.min(...P)), g = pick([1, 2]), h = v => as === "f" ? FR(v, 10) : chT(rat(v, 10), as);
  return CH({ cat:"so-miss", key:"gn", q:`On a wheel, the chance of <b>${W[i]}</b> is ${h(P[i])}. The wheel is painted again, and now it’s ${h(P[i] + g)}. What has to happen to the other two?`, why:() => `It is still one wheel. ‘${cap(W[i])}’ gains ${h(g)}, so the other two lose ${h(g)} between them.` }, [[`Together they lose ${h(g)}`], [`Each one loses ${h(g)}`, `Then they’d lose ${h(2 * g)} altogether, and part of the wheel would be missing.`], ["Nothing: they stay the same", `Then the chances would make more than ${as === "p" ? "100%" : "1"}.`], [`Together they gain ${h(g)}`, "There is only one wheel to share. If one part grows, the rest gets smaller."]], 4);
}
/* ---------- how many of each? ---------- */
function soCount(level){
  const N = pick(level === "mild" ? [12, 20, 24] : [20, 40, 50, 60]), D = N === 12 ? 12 : N === 24 ? 12 : 20, P = partsL(3, D, 2), as = level === "mild" ? "f" : pick(["d", "p"]), [a, b, c] = P, h = v => chT(rat(v, D), as), k = c * N / D; if(!isInt(k) || as !== "f" && !exP(a / D)) return null;
  return NUMQ({ cat:"so-back", key:"ct", q:`A bag has ${N} counters. Each one is red, blue or green. ${P_("red")} = ${h(a)} and ${P_("blue")} = ${h(b)}. How many counters are <b>green</b>?`, calc:as !== "f", why:() => `Green has what is left: ${NW(`1 − ${as === "f" ? cntF(a + b, D).split(" = ")[0] : chT(rat(a + b, D), "d")}`)} = ${as === "f" ? cntF(c, D) : chT(rat(c, D), "d")}. That share of ${N} is ${k}.` }, [Fn(k, { al:"How many green" }, [[N - k, "That is the reds and the blues together."], [a * N / D, "That is how many are red."], [b * N / D, "That is how many are blue."], [N / 3, "The colours aren’t equally likely."]])], "@0@ green");
}
/* ---------- when both can happen ---------- */
function soBoth(level){
  const z = pick([["it rains", "it’s windy", .7, .5, "It can rain and be windy on the same day"], ["the bus is late", "the bus is full", .6, .5, "A bus can be late and full"], ["the next song is pop", "the next song is Australian", .6, .7, "A song can be pop and Australian"], ["Kai is early", "Kai has his hat", .8, .4, "Kai can be early and have his hat"]]), as = pick(["d", "p"]), h = v => chT(rat(Math.round(v * 100), 100), as), s = z[2] + z[3];
  return CH({ cat:"so-can", key:"both", q:`The chance that ${z[0]} is ${h(z[2])}. The chance that ${z[1]} is ${h(z[3])}. ${CLAIM(nmA(), `That’s ${h(s)} altogether, so they can’t both be right.`)}Is that true?`, why:() => `${z[4]}. Only chances that share <b>one list</b>, where just one of them happens, have to add up to ${as === "p" ? "100%" : "1"}.` }, [["No. They can both happen, so they don’t have to share 1"], ["Yes. Chances always add up to 1", "Only when just one of them can happen, and nothing is missing."], ["Yes. One of them is too big", `Each one is less than ${as === "p" ? "100%" : "1"}, so each one is fine.`], ["No. It’s close enough to 1", "It doesn’t have to be near 1 at all."]], 4);
}
/* ---------- adding up to 1 is not a proof ---------- */
function soProof(level){
  const z = pick([["how a paper cup lands", "up 0.2, upside down 0.3, on its side 0.5", "drop the cup many times"], ["how the bus runs", "early 0.1, on time 0.7, late 0.2", "watch the bus on many days"], ["a penalty kick", "goal 0.7, saved 0.2, missed 0.1", "take many kicks"]]), who = nmA();
  return CH({ cat:"so-can", key:"prf", q:`${who} makes up some chances for ${z[0]}: ${z[1]}. They add up to 1. Does that show they are right?`, why:() => `Lots of other numbers add up to 1 too. To find out, you’d have to ${z[2]}.` }, [["No. It shows they could be right"], ["Yes. Chances that add up to 1 are right", "0.4, 0.4 and 0.2 add up to 1 as well. They can’t all be right."], ["No. They aren’t equal, so they are wrong", "Chances don’t have to be equal."], ["No. Made-up chances never add up to 1", "These do. Try it."]], 4);
}
/* ---------- what went wrong? ---------- */
const SOM = {
  more:() => { const [A, B] = pick([[[3, 2], [4, 6]], [[2, 1], [3, 5]], [[3, 1], [5, 5]], [[4, 2], [6, 9]]]); return { q:`Bag A has ${bgW(A)}. Bag B has ${bgW(B)}. Bag B has more reds, so it’s the better bag.`, pic:bags2(A, B), w:`Bag A is ${cntF(A[0], tB2(A))} red, and bag B is only ${cntF(B[0], tB2(B))}.`, L:[["Compare the share that is red, not the number of reds"], ["The bag with fewer counters is always better", `Not always: a small bag could have no reds at all.`], ["Count the blues instead. More blues is better", "You want red, so blues don’t help."], ["The bags are equally good, because both have red and blue", "Both have two colours, but not the same share of red."]] }; },
  tot:() => { const [r, b] = pick([[3, 5], [2, 6], [1, 7], [3, 7]]), n = r + b, k = n / 2 - r; return { q:`The bag has ${bgW([r, b])}. Half of ${n} is ${n / 2}, so I put in ${k} red. Now the chance of red is ½.`, w:`There are ${n + k} counters now, and ${n / 2} are red: ${FR(n / 2, n + k)}.`, L:[["The total changed as well"], [`Half of ${n} isn’t ${n / 2}`, "That part was right."], ["Putting in reds makes the chance smaller", "More reds makes it bigger, but not big enough yet."], ["You can’t change a chance", "Changing the bag changes the chance."]] }; },
  third:() => { const [a, b, c] = pick([["win", "draw", "lose"], ["red", "blue", "green"], ["early", "on time", "late"]]); return { q:`There are three things that can happen: ${a}, ${b} or ${c}. So each one has a chance of ⅓.`, w:"Three chances share 1, but they don’t have to be equal shares.", L:[["They might not be equally likely"], ["It should be ½, because it happens or it doesn’t", "Those two aren’t equally likely either."], ["Three chances of ⅓ are more than 1", "⅓ + ⅓ + ⅓ = 1. But are they equal?"], ["You need to count all three", "All three are there. The trouble is with the size of each share."]] }; },
  part:() => { const [r, b] = pick([[3, 5], [2, 3], [4, 5], [3, 7]]); return { q:`The bag has ${bgW([r, b])}, so the chance of red is ${FR(r, b)}.`, pic:bagQ([[r], [b]]), w:`There are ${r + b} counters, so it’s ${FR(r, r + b)}.`, L:[["Compare the reds with all the counters"], ["Put the blues on the top", "The reds are the ones that fit, so they go on the top."], ["It should be ½, because there are two colours", "The two colours aren’t equally likely."], [`It should be ${FR(1, r + b)}`, `That is the chance of one counter. ${r} of them ${oneOf(r)} red.`]] }; },
  near:() => ({ q:"Win 0.5, draw 0.3, lose 0.3. Together that’s 1.1. It’s nearly 1, so the chances are right.", w:"One of the three has to happen, so together they must be exactly 1.", L:[["They must share exactly 1"], ["They must be equal", "0.5, 0.3 and 0.2 would be fine, and they aren’t equal."], ["0.5 is too big for a chance", "Any number from 0 to 1 can be a chance."], ["They have to be fractions", "Decimals are fine."]] }),
  left:() => { const n = pick([.35, .45, .62, .28]), m = r6(1 - n), x = r6(m + .1); return { q:`The bag has red and blue counters. P(red) is ${n}, so P(blue) is ${x}.`, w:`${n} + ${m} = 1, so P(blue) = ${m}.`, L:[[`${n} and ${x} make 1.1, not 1`], ["Red and blue should be equal", "Only if both were 0.5."], [`${x} is too big for a chance`, "Any number from 0 to 1 can be a chance."], ["You can’t find P(blue) without counting", "The two of them share 1, so you can."]] }; }
};
const soMis = misQ("so-mis", SOM, { sweet:["more", "part"], mild:["tot", "part", "third"], medium:["third", "near", "left"], spicy:["tot", "third", "near"] });
const SOAB = [["The chances of everything that could happen add up to 1.", "a", "One of them has to happen, so together they fill 1."], ["If one chance on a wheel gets bigger, the others together get smaller.", "a", "It is still one wheel."], ["If you double the reds and double the blues, the chance of red stays the same.", "a", "The share doesn’t change."],
  ["If three things can happen, each has a chance of ⅓.", "s", "Only if they are equally likely."], ["The bag with more reds has the better chance of red.", "s", "It depends on how many counters there are altogether."], ["If the chances in a table add up to 1, the table is right.", "s", "It could be right, but other numbers add up to 1 too."],
  ["Two chances from the same list add up to more than 1.", "n", "All of them together only make 1."], ["If you put in one red and one blue, the chance of red stays exactly the same when it was ¼.", "n", "The chance moves towards a half."]];
const soAsn = level => asnQ({ cat:"so-mis", key:"asn", q:"Is each one always true, sometimes true or never true?", nudge:"Make up a bag or a wheel, and try it." }, SOAB, 3);
const SO_PLAN = () => ({
  sweet:[soBag, soWheel, soMiss, soPaint, soTwin, soCan, soFix, soMiss, soMis, soBag],
  mild:[soBag, soMiss, soFix, soWheel, soCan, soPaint, soTwin, or2(soClue, soCount), soKeep, or2(soMis, soGain)],
  medium:[soMiss, soFix, soCan, soClue, soBag, soPaint, or2(soWheel, soGain), or2(soSort, soCount), soMake, or2(soMis, soBeat)],
  spicy:[soClue, soFix, soMiss, soMake, soBeat, soSort, soCount, soPaint, or2(soBoth, soProof), or2(soAsn, soMis)] });
/* =====================================================================
   EXPECTED AND OBSERVED (eo) — if every outcome is equally likely, count
   them: that is what we expect. If not, try it a lot of times: that is
   what we got. What we got moves about, and it settles as we do more.
   ===================================================================== */
const { TRY, IT:ITB, BANK:BK1, landH, pmf, shr:shrE, LD:LDX, DV:DVX, rlW, P3:P3X, winW, tail2, derive2:DR2, derive3:DR3, coinH:cnH } = CIT, sumA = L => L.reduce((a, v) => a + v, 0), rnt = (a, b) => `<span class="nw">RanInt#(${a}, ${b})</span>`, i100x = v => v >= .995 ? "nearly every time" : v < .005 ? "almost never" : v < .015 ? "about once in 100 tries" : `about ${Math.round(v * 100)} times in 100 tries`, FCN = ["", "one", "two", "three", "four", "five", "six"], FCS = ["", "ones", "twos", "threes", "fours", "fives", "sixes"], exF = (q, as) => as === "f" ? chT(q) : `${chT(q, as)}`;
/* what we got: a picture, a name and a striped bar for each way */
function gotQ(x, C, o){ o = o || {}; const T = TRY[x], n = sumA(C), W = 440, r = 50, H = C.length * r + 14, x0 = 176, w = 200, mx = Math.max(...C), K = { b:KBLU, y:KYEL, r:KRED }; let s = `<defs><pattern id="gQ" width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="7" height="7" fill="#fff"/><rect width="3" height="7" fill="#ef4444"/></pattern></defs>`; C.forEach((c, i) => { const y = 8 + i * r, bw = c / mx * w, hd = o.hide === i; s += `${landH(x, 30, y + 22, 44, i)}${txG(60, y + 28, T.sh[i], fitT(T.sh[i], 16, 112), COLF.ink, "start", "ui")}<path d="M${x0} ${y}V${y + 42}" stroke="${COLF.line}" stroke-width="2.4"/>${hd ? "" : `<rect x="${x0}" y="${y + 6}" width="${f1n(bw)}" height="30" fill="url(#gQ)" stroke="#b91c1c" stroke-width="2"/>`}${txG(hd ? x0 + 14 : x0 + bw + 10, y + 29, hd ? "?" : c, hd ? 26 : 20, hd ? "#db2777" : COLF.ink, "start")}`; }); return svgQ(W, H, s, "gotQ", `What we got: ${C.map((c, i) => `${T.sh[i]} ${o.hide === i ? "unknown" : c}`).join(", ")}`); }
/* what we expect (solid) over what we got (striped), on one line */
const expGot = (p, L) => { const W = 430, x = 84, w = 326, r = 40; let s = `<defs><pattern id="gE" width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="7" height="7" fill="#fff"/><rect width="3" height="7" fill="#ef4444"/></pattern></defs><rect x="${x}" y="8" width="${w}" height="28" fill="#fff" stroke="${COLF.line}" stroke-width="1.6"/><rect x="${x}" y="8" width="${f1n(w * p)}" height="28" fill="#86efac" stroke="#15803d" stroke-width="2"/>${txG(x - 8, 28, "expect", 15, COLF.ink, "end", "ui")}`; L.forEach(([t, k, n], i) => { const y = 8 + (i + 1) * r; s += `<rect x="${x}" y="${y}" width="${w}" height="28" fill="#fff" stroke="${COLF.line}" stroke-width="1.6"/><rect x="${x}" y="${y}" width="${f1n(w * k / n)}" height="28" fill="url(#gE)" stroke="#b91c1c" stroke-width="2"/>${txG(x - 8, y + 20, t, 15, COLF.ink, "end", "ui")}`; }); const H = 8 + (L.length + 1) * r; return svgQ(W, H + 22, s + `<path d="M${f1n(x + w * p)} 4V${H - 6}" stroke="#15803d" stroke-width="2.4" stroke-dasharray="6 4"/>${txG(x, H + 14, "0", 15, COLF.line)}${txG(x + w, H + 14, "1", 15, COLF.line)}`, "expG", "What we expect, and what we got"); };
/* ---------- count it, or try it? ---------- */
function eoWay(level){
  const l = SL4[level], n = level === "sweet" ? 3 : 4, one = [...new Set(BK1[l][0])], two = [...new Set(BK1[l][1].concat(level === "sweet" ? ["cup", "cap"] : ["cup", "cap", "brick"]))], a = n === 3 ? pick([1, 2]) : 2, L = shuffle(shuffle(one).slice(0, a).map(k => [k, "c"]).concat(shuffle(two).slice(0, n - a).map(k => [k, "t"])));
  return SORTQ({ cat:"eo-way", key:"way", q:"How would you find each chance? <b>Count it</b> if every outcome is equally likely. If not, <b>try it</b> a lot of times.", keep:true, nudge:"Are the outcomes equally likely, and can you count them?", why:() => whyN(L.map(z => ITB[z[0]].y)) }, L.map(z => [z[0] === "wheel" ? "A spinner with 4 equal parts stops on the red one" : ITB[z[0]].w, z[1]]), [["c", "Count it"], ["t", "Try it"]]);
}
/* ---------- expected, or observed? ---------- */
const EOB = {
  a:[["A coin has two sides, so P(heads) is ½", "e", "It comes from counting the outcomes."], ["We rolled a die 20 times and got 5 sixes", "o", "It comes from what happened."], ["4 of the 10 counters are red, so P(red) is 4 out of 10", "e", "It comes from counting the counters."], ["The bus was late on 3 of the last 10 days", "o", "It comes from what happened."], ["The spinner has 4 equal parts and 1 is green", "e", "It comes from counting the parts."], ["The cup landed on its side 14 times in 20 drops", "o", "It comes from what happened."]],
  b:[["1 of the 6 faces is a 6, so P(6) is ⅙", "e", "It comes from counting the faces."], ["We flipped a coin 50 times and got 27 heads, so it’s 27 out of 50", "o", "It comes from the 50 flips."], ["In 40 spins, about 10 should be green", "e", "‘Should be’ is worked out before anybody spins."], ["Kai hit the target with 12 of his 30 throws", "o", "It comes from the 30 throws."], ["Of 200 seeds, 184 sprouted", "o", "It comes from what happened."], ["Half of the numbers from 1 to 10 are even, so P(even) is 0.5", "e", "It comes from counting the numbers."], ["The next roll is a 6 with a chance of ⅙", "e", "It comes from counting the faces, not from rolling."]]
};
function eoWord(level){
  const B = EOB[level === "sweet" ? "a" : "b"], n = level === "sweet" ? 3 : 4, E1 = shuffle(B.filter(z => z[1] === "e")), O1 = shuffle(B.filter(z => z[1] === "o")), a = n === 3 ? pick([1, 2]) : 2, L = shuffle(E1.slice(0, a).concat(O1.slice(0, n - a)));
  return SORTQ({ cat:"eo-way", key:"wrd", q:"Is each one what we <b>expect</b> (worked out), or what we <b>observed</b> (what happened)?", keep:true, nudge:"Did somebody have to try it?", why:() => whyN(L.map(z => z[2])) }, L.map(z => [z[0], z[1]]), [["e", "Expected"], ["o", "Observed"]]);
}
/* ---------- how many do we expect? ---------- */
const goS = { coin:(s, on) => svgQ(s, s, `<circle cx="${s / 2}" cy="${s / 2}" r="${s * .44}" fill="#fde68a" stroke="#92400e" stroke-width="3"/>${txG(s / 2, s * .64, "H", s * .42, "#92400e", "middle", "ui")}`, "oneP", "A coin") };
function eoExp(level){
  const Z = { sweet:[["coin", 1, 2, "flip a coin", "flips", "heads"], ["die", 1, 6, "roll a die", "rolls", "a 6"], ["spin", 1, 4, "spin this spinner", "spins", "green"], ["spin", 1, 5, "spin this spinner", "spins", "green"]], mild:[["die", 2, 6, "roll a die", "rolls", "5 or 6"], ["spin", 3, 8, "spin this spinner", "spins", "green"], ["bag", 3, 10, "take a counter from a bag with 3 red and 7 blue, and put it back,", "times", "red"], ["bag", 2, 5, "take a counter from a bag with 2 red and 3 blue, and put it back,", "times", "red"], ["die", 4, 6, "roll a die", "rolls", "more than 2"]], medium:[["p", 35, 100], ["p", 15, 100], ["p", 12, 100], ["p", 45, 100], ["p", 8, 100]], spicy:[["p", 35, 100], ["p", 62.5, 100], ["p", 4, 100], ["p", 27, 100]] }[level], z = pick(Z), as = pick(["d", "p"]), p = z[0] === "p" ? rat(z[1] * 10, 1000) : rat(z[1], z[2]), N = pick(level === "sweet" ? [10, 12, 20, 24, 30, 40, 60] : level === "mild" ? [24, 30, 40, 48, 60, 80] : level === "medium" ? [40, 60, 80, 100, 200, 300] : [120, 160, 240, 400, 1000, 2000]), e = N * p.v; if(!isInt(r6(e)) || e < 2) return eoExp(level);
  if(z[0] === "p"){ const c = pick([["A machine gives a win", "goes", "wins"], ["A spinner stops on red", "spins", "reds"], ["A ticket wins", "tickets", "wins"]]); return NUMQ({ cat:"eo-exp", key:"exp", q:`${c[0]} with a chance of ${chT(p, as)}. How many ${c[2]} do you expect in ${N.toLocaleString("en-AU")} ${c[1]}?`, calc:true, why:() => `${chT(p, as)} of ${N.toLocaleString("en-AU")} is ${vs(p.v, 4)} × ${N.toLocaleString("en-AU")} = ${r6(e)}. We expect about that many, not exactly that many.` }, [Fn(r6(e), { al:"How many we expect" }, [[N / 2, "That would be an even chance."], [N - r6(e), `That is how many aren’t ${c[2]}.`], [r6(e * 10), "Check the size of the chance: that’s ten times too many."], [r6(e / 10), "Check the size of the chance: that’s ten times too few."]])], "@0@"); }
  const pic = z[0] === "die" ? diceQ(v => z[1] === 1 ? v === 6 : v > 6 - z[1]) : z[0] === "spin" ? spinQ2([[["green", z[1], KGRN], ["", z[2] - z[1], ["#475569", "#f1f5f9"]]]], { cut:true, fs:15 }) : z[0] === "coin" ? goS.coin(110) : bagQ([[z[1]], [z[2] - z[1]]]), one = `${cntF(z[1], z[2])}`;
  return NUMQ({ cat:"eo-exp", key:"exp", q:`You ${z[3]} ${N} ${z[4] === "times" ? "times" : "times"}. How many times do you expect to get <b>${z[5]}</b>?`, pic, calc:false, why:() => `The chance is ${one}. ${chT(p)} of ${N} is ${r6(e)}. It won’t be exactly ${r6(e)} every time.` }, [Fn(r6(e), { al:"How many we expect" }, [[N / 2, z[2] === 2 ? null : "That would be an even chance."], [N / z[2], z[1] > 1 ? `That is 1 out of ${z[2]}. The chance is ${FR(z[1], z[2])}.` : null], [z[2], `Share the ${N} between the ${z[2]} outcomes.`], [z[1], `That is what you’d expect in ${z[2]}. You have ${N}.`], [N - r6(e), "That is how many times you’d get something else."]].filter(s => s[1]))], "@0@ times");
}
/* ---------- the other way: how many goes, or what chance? ---------- */
function eoGoes(level){
  if(level === "spicy" && half()){ const [k, N] = pick([[18, 60], [36, 90], [45, 120], [56, 80], [21, 140]]), q = rat(k, N), as = exP(q.v) ? pick(["d", "p"]) : "f"; return NUMQ({ cat:"eo-exp", key:"ch", q:`In ${N} goes, you expect ${k} wins. What is the chance of a win${as === "d" ? ", as a decimal" : as === "p" ? ", as a percentage" : ""}?`, calc:as !== "f", why:() => `${k} out of ${N} is ${chT(q)}${as === "f" ? "" : ` = ${chT(q, as)}`}.` }, [chF(q, as, [[rat(N - k, N), "That is the chance of not winning."], [rat(1, k), `Compare the ${k} wins with all ${N} goes.`]])], "@0@"); }
  const [p, as] = pick(level === "mild" ? [[rat(1, 4), "f"], [rat(1, 5), "f"], [rat(1, 6), "f"], [rat(1, 3), "f"]] : level === "medium" ? [[rat(1, 5), "d"], [rat(1, 4), "p"], [rat(2, 5), "d"], [rat(1, 10), "p"], [rat(3, 10), "d"]] : [[rat(3, 8), "f"], [rat(3, 20), "p"], [rat(7, 20), "d"], [rat(2, 25), "p"]]), k = p.n * pick([3, 4, 5, 6, 8, 12]), N = k / p.v;
  return NUMQ({ cat:"eo-exp", key:"go", q:`The chance of a win is ${chT(p, as)}. How many goes do you need to <b>expect</b> ${k} win${k === 1 ? "" : "s"}?`, calc:level !== "mild", why:() => p.n === 1 && as === "f" ? `1 win for every ${p.d} goes, so ${k} × ${p.d} = ${r6(N)}.` : `${NW(`${k} ÷ ${chT(p, as === "p" ? "d" : as)}`)} = ${r6(N)}. Check: ${chT(p, as)} of ${r6(N)} is ${k}.` }, [Fn(r6(N), { al:"How many goes" }, [[r6(k * p.v), "That is smaller than the number of wins. You need more goes than wins."], [k, "Then every go would have to win."], [k + p.d, `Each group of ${p.d} goes gives about ${p.n}. How many groups do you need?`]])], "@0@ goes");
}
/* ---------- the observed probability ---------- */
const thgT = x => x === "cup" ? "paper cup" : x === "cap" ? "bottle cap" : "building brick", lnd = (x, w) => TRY[x].W[w];
function eoObs(level){
  const x = pick(level === "sweet" ? ["cup", "cap"] : ["cup", "cap", "brick"]), m = TRY[x].W.length, N = pick(level === "sweet" ? [10, 20] : level === "mild" ? [20, 24, 30, 40] : level === "medium" ? [20, 40, 50] : [40, 80, 125]); let C; do { const c = shuffle(upTo(N - 1).map(i => i + 1)).slice(0, m - 1).sort((a, b) => a - b); C = [...c, N].map((v, i) => v - (i ? c[i - 1] : 0)); } while(C.some(v => v < Math.max(1, N * .08)) || new Set(C).size < m || C[m - 1] * 2 === N); const w = pick(upTo(m)), k = C[w], q = rat(k, N), as = level === "sweet" ? null : level === "mild" ? "f" : pick(["d", "p"]), txt = `A ${thgT(x)} is dropped again and again. What is the observed probability that it lands <b>${lnd(x, w)}</b>${as === "d" ? ", as a decimal" : as === "p" ? ", as a percentage" : ""}?`, why = () => `It was dropped ${C.join(" + ")} = ${N} times. It landed ${lnd(x, w)} on ${cntF(k, N)}${as === "d" || as === "p" ? ` = ${chT(q, as)}` : ""} of them.`, ot = C[(w + 1) % m];
  if(!as) return OUTQ({ cat:"eo-obs", key:"ob", q:txt, pic:gotQ(x, C), why }, k, N, [[1, `Count how often it happened: ${k} times.`]], ["drops", "drop"]);
  return NUMQ({ cat:"eo-obs", key:"ob", q:txt, pic:gotQ(x, C), calc:as !== "f", why }, [chF(q, as, [[rat(1, m), `It can land ${m} ways, but they aren’t equally likely. Use what happened.`], [rat(k, N - k), "Compare with all of the drops, not only the others."], [rat(ot, N), `That is ${lnd(x, (w + 1) % m)}.`], [rat(N - k, N), "That is how often it did something else."]])], "@0@");
}
/* ---------- a table with a gap ---------- */
function eoGap(level){
  const x = pick(["cup", "brick"]), N = level === "mild" ? pick([30, 40, 50]) : pick([50, 80, 100, 200]); let C; do { const a = rnd(3, Math.floor(N * .4)), b = rnd(3, Math.floor(N * .4)); C = [a, b, N - a - b]; } while(C[2] < 4 || new Set(C).size < 3); const h = rnd(0, 2), q = rat(C[h], N), as = level === "mild" ? "f" : exP(q.v) ? pick(["d", "p"]) : "f", ot = N - C[h];
  return FORMQ({ cat:"eo-obs", key:"gp", q:`A ${thgT(x)} was dropped ${N} times. One result is missing. ${chRow(C.map((c, i) => [TRY[x].sh[i], i === h ? "?" : c]), "it landed", "times")}`, calc:as !== "f", why:() => `${N} − ${ot} = ${C[h]}. That’s ${cntF(C[h], N)}${as === "f" ? "" : ` = ${chT(q, as)}`} of the drops.` }, [rowF("The missing number", Fn(C[h], { w:"sm" }, [[ot, "That is the other two together."]])), rowCh(`The observed probability of ‘${TRY[x].sh[h]}’`, q, as, [[rat(1, 3), "The three ways aren’t equally likely."], [rat(ot, N), "That is how often it did something else."], [rat(C[h], ot), `Compare with all ${N} drops.`]])]);
}
/* ---------- put everyone together ---------- */
function eoTog(level){
  const l = level === "mild" ? "a" : level === "medium" ? pick(["b", "c"]) : "c"; let z, G, K, N, k, n, mn; for(let t = 0; t < 40; t++){ z = CIT.mk1(l, R0); G = z.G; const e = G[0].length - 1; K = G.map(c => c[e]); N = G.map(sumA); k = sumA(K); n = sumA(N); mn = K.reduce((a, v, i) => a + v / N[i], 0) / K.length; if(l !== "c" || Math.abs(mn - k / n) > .05) break; } const e = G[0].length - 1, x = z.x, as = level === "mild" ? "f" : exP(k / n) ? pick(["d", "p"]) : "f", q = rat(k, n);
  return NUMQ({ cat:"eo-tog", key:"tg", q:`${cap(wordN(G.length))} groups drop the same ${thgT(x)}. ${chTab(["", `landed ${lnd(x, e)}`], G.map((c, i) => [`Group ${i + 1}`, `${K[i]} of ${N[i]}`]))} What is the <b>best estimate</b> of the chance${as === "f" ? "" : as === "d" ? ", as a decimal" : ", as a percentage"}?`, calc:true, ...ctQ({ tab:1, l, x, G }, { after:true, only:["tog"], land:"tog" }), why:() => `Use every drop: ${NW(K.join(" + "))} = ${k} of ${NW(N.join(" + "))} = ${n}. That’s ${cntF(k, n)}${as === "f" ? "" : ` = ${chT(q, as)}`}.` }, [chF(q, as, K.map((v, i) => [rat(v, N[i]), `That is only Group ${i + 1}. Use every drop you have.`]).concat([[rat(Math.round(mn * 1000), 1000), `That is the mean of the ${G.length} shares. It counts ${Math.min(...N)} drops as much as ${Math.max(...N)}.`], [rat(1, G[0].length), "The ways it can land aren’t equally likely."], [rat(k, n - k), "Compare with all of the drops."]]).filter((s, i, A) => Math.abs(s[0].v - q.v) > 1e-9 && A.findIndex(t => Math.abs(t[0].v - s[0].v) < 1e-9) === i))], "@0@");
}
/* ---------- whose result would you trust? ---------- */
function eoTrust(level){
  const x = pick(["cup", "cap", "brick"]), e = TRY[x].W.length - 1, S = shuffle(level === "sweet" ? [5, 20, 100] : [10, 40, 200]), p = pick([.55, .6, .65, .7]), K = S.map(n => { let k; do { k = Math.round(n * (p + (n < 15 ? pick([-.2, .2, .1, -.1]) : n < 60 ? pick([-.05, .05]) : pick([-.02, .02])))); } while(k < 1 || k >= n); return k; }), b = S.indexOf(Math.max(...S)), hi = K.map((k, i) => k / S[i]).reduce((a, v, i, L) => v > L[a] ? i : a, 0), T = level === "medium" || level === "spicy";
  const L = S.map((n, i) => [`Group ${i + 1}: ${K[i]} of ${n}`, i === hi ? `It has the biggest share, but only ${n} drops.` : `${n} drops is a small number. A few lucky ones change it a lot.`]);
  if(T) return MC({ cat:"eo-tog", key:"tr", q:`Three groups drop the same ${thgT(x)}, and count how often it lands ${lnd(x, e)}. Which gives the <b>best estimate</b> of the chance?`, keep:true, right:3, opts:L.map(z => z[0]).concat(["All of the drops put together"]), whys:L.map((z, i) => i === b ? "That is the best of the three. But you have even more drops than that." : z[1]).concat([null]), why:() => `Every drop tells you something. All together there are ${sumA(S)} drops, and the more drops, the better the estimate.` });
  return MC({ cat:"eo-tog", key:"tr", q:`Three groups drop the same ${thgT(x)}, and count how often it lands ${lnd(x, e)}. Which group has the best estimate of the chance?`, keep:true, right:b, opts:L.map(z => z[0]), whys:L.map((z, i) => i === b ? null : z[1]), why:() => `Group ${b + 1} dropped it ${S[b]} times. The more drops, the better the estimate.` });
}
/* ---------- what happens next? ---------- */
function eoNext(level){
  const x = pick(["cup", "cap", "brick"]), e = TRY[x].W.length - 1, [k, n, m] = pick(level === "medium" ? [[26, 40, 100], [14, 20, 50], [33, 50, 200], [18, 30, 60], [27, 45, 90]] : [[34, 80, 200], [21, 60, 160], [54, 72, 120], [35, 125, 500]]), v = r6(k * m / n);
  return NUMQ({ cat:"eo-obs", key:"nx", q:`A ${thgT(x)} landed ${lnd(x, e)} on ${k} of ${n} drops. <b>About</b> how many times would you expect it in the next ${m} drops?`, calc:true, why:() => `${FR(k, n)} of ${m} is ${v}. That’s an estimate: it could easily be a few more or a few less.` }, [Fn(v, { al:"About how many times" }, [[k, `That is how many there were in ${n} drops.`], [m - v, "That is how often it would do something else."], [k + m - n, `Keep the share the same, not the difference.`], [r6(m / (e + 1)), "The ways it can land aren’t equally likely."]])], "about @0@ times");
}
/* ---------- about, or exactly? ---------- */
function eoAbt(level){
  const [d, N, e, t] = pick([["a die", 60, 10, "sixes"], ["a die", 30, 5, "ones"], ["a coin", 20, 10, "heads"], ["a coin", 50, 25, "heads"], ["a coin", 100, 50, "tails"]]), V = d === "a die" ? "rolls" : "flips", p = d === "a die" ? 1 / 6 : .5, ex = pmf(N, p)[e];
  return CH({ cat:"eo-exp", key:"ab", q:`${nmA()} ${V} ${d} ${N} times. How many ${t} will there be?`, why:() => `${e} is what we expect. But a fair ${d.slice(2)} gives <b>exactly</b> ${e} only ${i100x(ex)}. Usually it’s a few away.` }, [[`About ${e}, but maybe a few more or a few less`], [`Exactly ${e}`, "It hardly ever comes out exactly right."], ["Nobody can say anything about it", `We can’t be sure, but nearly all the time it’s somewhere near ${e}.`], [d === "a die" ? `About ${N / 2}, because you get one or you don’t` : `About ${Math.floor(N / 4)}`, d === "a die" ? "Those two aren’t equally likely: only 1 of the 6 faces fits." : "Half of the sides are what you want, not a quarter."]], 4);
}
/* ---------- fair, or loaded? read the dots ---------- */
function eoDie(level){
  const l = SL4[level] === "c" ? "b" : SL4[level], f = l === "a" ? 6 : rnd(1, 6), late = level !== "sweet" ? half() : pick([0, 1]), x = rnd(0, 1); let q0, D; for(let i = 0; i < 40; i++){ q0 = { tab:2, l, f, N:24, x, s:rnd(1, 9999) }; D = DR2(q0); if(D.k2 >= 1) break; } const n = late ? D.n2 : D.n1, k = late ? D.k2 : D.k1, id = late ? "more" : "dots", O = ["It could be either", "Loaded is the better call", "Fair is the better call"], r = !late ? 0 : x ? 1 : 2, w = `${n} rolls gave ${k} ${FCS[f]}`;
  return MC({ cat:"eo-fair", key:"dt" + (late ? 2 : 1), q:`There’s a die in the box. It’s fair, or it’s <b>loaded</b> (biased): a ${FCN[f]} comes up ${LDX[l].w}. ${w}. Each dot is one die, rolled ${n} times. What can you say?`, right:r, opts:O, whys:[late ? `Look at the pink line. Nearly all of the dice there are ${x ? "loaded" : "fair"}.` : null, late ? "Look at the pink line. That’s where the fair dice are." : `Fair dice gave ${k} of ${n} too.`, late ? "Look at the pink line. Hardly any fair dice got there." : `Loaded dice gave ${k} of ${n} too.`], ...ctQ(q0, { start:id, stop:id, only:[id], land:id, stepT:{ [id]:[`${n} rolls each`, "Find the pink line. Which dice got there?"] } }), why:() => late ? `The two rows have pulled apart, and ${k} of ${n} is in the ${x ? "loaded" : "fair"} row. We still can’t be certain.` : `Both rows have dots at ${k} of ${n}. ${n} rolls aren’t enough to tell.` });
}
/* the same call, from a table of results */
function fairC(level, ty0){
  const ty = ty0 || pick(["fair", "load", "few"]), f = rnd(1, 6), n = ty === "few" ? pick([10, 12]) : level === "spicy" ? pick([120, 90]) : 60, P = pmf(n, 1 / 6); let C; for(let t = 0; t < 4000; t++){ C = Array(6).fill(0); const pf = ty === "load" ? pick([.4, .45, .5]) : 1 / 6; for(let i = 0; i < n; i++){ if(ty === "load" && Math.random() < pf) C[f - 1]++; else C[rnd(0, 5)]++; } const M = Math.max(...C), a = C.indexOf(M), tl = tail2(P, M), lo = Math.min(...C); if(ty === "fair" && tl > .16 && lo >= n / 6 * .6) break; if(ty === "load" && a === f - 1 && tl < 1e-6) break; if(ty === "few" && a === f - 1 && tl > .1 && tl < .35 && M >= 4) break; if(ty === "few" && a === f - 1 && n === 12 && M === 4) break; }
  const M = Math.max(...C), a = C.indexOf(M) + 1; return { ty, n, C, M, a, tl:tail2(P, M), e:n / 6 }; }
function eoFair(level){
  const { ty, n, C, M, a, tl, e } = fairC(level), r = { few:0, load:1, fair:2 }[ty];
  return MC({ cat:"eo-fair", key:"tb" + ty, q:`${nmA()} rolls a die ${n} times. Is it fair? ${chRow(C.map((c, i) => [i + 1, c]), "number", "times")}`, right:r, opts:["We can’t tell yet: roll it a lot more times", `It looks biased: there are too many ${FCS[a]}`, "It looks fair"], whys:[ty === "few" ? null : ty === "load" ? `${n} rolls are enough to see this. A fair die gives about ${e} of each.` : `${n} rolls are enough to see a badly loaded die. These are all near ${e}.`, ty === "load" ? null : `A fair die gives ${M} or more ${FCS[a]} ${i100x(tl)}.`, ty === "fair" ? null : ty === "load" ? `A fair die gives about ${e} of each. ${M} is a very long way from that.` : `It could be. But ${n} rolls would look much the same with a loaded die.`], why:() => ty === "load" ? `A fair die gives about ${e} of each. It almost never gives ${M} ${FCS[a]}.` : ty === "fair" ? `A fair die gives about ${e} of each, and these are all close to that. They don’t have to be equal.` : `We expect about ${isInt(e) ? e : vs(e, 1)} of each. ${M} ${FCS[a]} is more, but a fair die does that ${i100x(tl)}. ${n} rolls aren’t enough.` });
}
/* ---------- fewer goes, or more? ---------- */
function eoLong(level){
  const l = SL4[level]; let q0, D, b, ins; for(let i = 0; i < 80; i++){ q0 = CIT.mk3(l, R0); D = DR3(Object.assign({ l }, q0)); b = D.best[0]; ins = D.ins[0]; if(b >= 0 && ins === (b === 1) && Math.abs(D.W[0][0] - D.W[0][1]) > .08) break; } const V = DVX[q0.d], [n, m] = q0.N, p = V.p[0] / V.p[1], ex = `${Number.isInteger(p * 100) ? "" : "about "}${Math.round(p * 100)}%`, rule = `You win if <b>${rlW(q0.d, q0.z)}</b>.`, sp = q0.d === "spin" ? " A quarter of the spinner is green." : "", md = ctQ(Object.assign({ tab:3, l }, q0), { after:true, only:["rows"], land:"rows" }), w = [`With ${n} ${V.many}, you win ${i100x(D.W[0][0])}`, `with ${m}, ${i100x(D.W[0][1])}`].join(". With ").replace(". With with", ". With");
  const RS = ins ? `${cap(ex)} is in the winning zone, and more ${V.many} usually land nearer to it` : `${cap(ex)} isn’t in the winning zone, and fewer ${V.many} land far from it more often`, WR = [ins ? [`${cap(ex)} isn’t in the winning zone, and fewer ${V.many} land far from it more often`, `Look again: is ${ex} in the zone?`] : [`${cap(ex)} is in the winning zone, and more ${V.many} usually land nearer to it`, `Look again: is ${ex} in the zone?`], [`More ${V.many} give you more ${V.xt}`, "They do, but it’s the share that has to be in the zone."]];
  if(level === "sweet" || level === "mild") return MC({ cat:"eo-long", key:"lg", q:`${rule}${sp} Which gives you the better chance: ${n} ${V.many}, or ${m} ${V.many}?`, right:b, opts:[`${n} ${V.many}`, `${m} ${V.many}`, "They’re the same"], whys:[b === 0 ? null : `With only ${n}, the share jumps about, and it often lands outside the zone.`, b === 1 ? null : `With ${m}, the share is usually close to ${ex}. Is that in the zone?`, "Every go has the same chance, but the share settles as you have more goes."], ...md, why:() => `${RS}. ${w}.` });
  return FORMQ({ cat:"eo-long", key:"lgw", q:`${rule}${sp} You choose how many ${V.many} to have.`, ...md, why:() => `${RS}. ${w}.` }, [rowCh2("Which is better?", b, [`${n} ${V.many}`, `${m} ${V.many}`]), rowPick("Why?", [[RS]].concat(WR))]);
}
const rowCh2 = (lab, r, T) => rowYN(lab, r === 0, null, T[0], T[1]);
/* ---------- which result is nearest to what we expect? ---------- */
function eoNear(level){
  const co = half(), p = co ? .5 : .25, nm = co ? "coin" : "spinner", N = co ? [10, 100, 1000] : [20, 200, 2000], DV2 = [[0, .1, -.1, .2, -.2], [.03, -.04, .05, -.06, .07], [.012, -.015, .02, -.026, .005]], K = N.map((n, i) => Math.round(n * (p + pick(DV2[i])))), d = K.map((k, i) => Math.abs(k / N[i] - p)), b = d.indexOf(Math.min(...d)); if(d.filter(v => Math.abs(v - d[b]) < 1e-9).length > 1) return eoNear(level); const t = co ? "heads" : "green", V = co ? "flips" : "spins", F2 = v => `${vs(r6(v * 100), 1)}%`;
  return MC({ cat:"eo-long", key:"nr", q:co ? "Three people flip fair coins. Whose <b>share</b> of heads is nearest to what we expect?" : "A quarter of a spinner is green. Three people spin it. Whose <b>share</b> of green is nearest to what we expect?", keep:true, right:b, opts:K.map((k, i) => `${k} ${t} in ${N[i].toLocaleString("en-AU")} ${V}`), whys:K.map((k, i) => i === b ? null : `${k} of ${N[i].toLocaleString("en-AU")} is ${F2(k / N[i])}. Another one is closer.`), why:() => `We expect ${F2(p)}. The shares are ${listAnd(K.map((k, i) => F2(k / N[i])))}, so ${F2(K[b] / N[b])} is the nearest.` });
}
/* ---------- further, or nearer? ---------- */
function eoFar(level){
  const [n, a, m, b] = pick([[10, 2, 100, 5], [20, 3, 200, 10], [10, 1, 1000, 20], [20, 4, 100, 8], [50, 6, 500, 20]]), who = nmA();
  return CH({ cat:"eo-long", key:"fr", q:`A coin is flipped ${n} times: ${n / 2 + a} heads, <b>${a} more</b> than expected. Then it’s flipped ${m} times: ${m / 2 + b} heads, <b>${b} more</b> than expected. ${CLAIM(who, "The long run is further from what we expect.")}Is that right?`, why:() => `${n / 2 + a} of ${n} is ${vs(r6((n / 2 + a) / n * 100), 1)}%, and ${m / 2 + b} of ${m} is ${vs(r6((m / 2 + b) / m * 100), 1)}%. We expect 50%.` }, [["Further in number, but nearer as a share"], [`Yes: ${b} is more than ${a}`, `${b} out of ${m} is a smaller share than ${a} out of ${n}.`], [`No: ${m} flips always give ${m / 2}`, "They hardly ever do. They usually give a number near it."], ["It’s impossible to compare them", "Compare the shares: they are both percentages."]], 4);
}
/* ---------- random numbers ---------- */
const RSC = { mild:[[10, 3], [10, 7], [10, 2], [10, 4]], medium:[[20, 7], [20, 3], [20, 13], [100, 35], [100, 62], [20, 9]], spicy:[[8, 3], [25, 8], [50, 17], [40, 13], [16, 5]] };
function eoRand(level){
  if(level === "sweet"){ const w = pick([1, 2, 3, 4]); return OUTQ({ cat:"eo-rand", key:"r1", q:`A machine gives a whole number from 1 to 10. Every number is equally likely. You win with <b>${winW(w)}</b>. What is the chance of a win?`, pic:tileQ(upTo(10).map(i => String(i + 1)), { on:t => +t <= w, per:5 }), why:() => `${w} of the 10 numbers win${w === 1 ? "s" : ""}.` }, w, 10, [[1, "Count all of the numbers that win."]], ["numbers", "number"]); }
  const [hi, w] = pick(RSC[level]), as = level === "mild" ? pick(["f", "d"]) : level === "medium" ? pick(["d", "p"]) : "f", p = rat(w, hi), md = ctQ({ tab:4, l:SL4[level], hi, w, n:20, s:rnd(1, 99) }, { after:true, only:["set"], land:"set" });
  if(level === "mild" || level === "medium" && half()) return NUMQ({ cat:"eo-rand", key:"r2", q:`${rnt(1, hi)} gives a whole number from 1 to ${hi}. Every number is equally likely. You want the chance of a win to be ${as === "f" ? FR(w, hi) : chT(p, as)}. Which numbers should win?`, calc:level === "medium", ...md, why:() => `${as === "f" ? "" : `${chT(p, as)} of ${hi} is ${w}. `}${w} of the ${hi} numbers have to win: 1 to ${w}.` }, [Fn(w, { al:"The last number that wins" }, [[w + 1, `Then ${w + 1} of the ${hi} numbers would win.`], [w - 1, `Then only ${w - 1} of the ${hi} numbers would win.`], [hi - w, `That is how many should lose.`]])], `<span class="uw">1 to</span> @0@`);
  return MAKEQ({ cat:"eo-rand", key:"r3", q:`You want a machine that wins with a chance of ${as === "f" ? FR(p.n, p.d) : chT(p, as)}. Set the calculator, and choose the numbers that win.`, calc:true, ...md, why:() => `One way is ${rnt(1, p.d)}, and win with 1 to ${p.n}: ${cntF(p.n, p.d)}${as === "f" ? "" : ` = ${chT(p, as)}`}.` }, [Fn(p.d, { al:"The biggest number", w:"sm" }), Fn(p.n, { al:"The last number that wins", w:"sm" })], `<span class="uw">RanInt#(1,</span> @0@<span class="uw">)</span> &nbsp; <span class="uw">win with 1 to</span> @1@`, ([H2, W2]) => { if(!isInt(H2.x) || !isInt(W2.x) || H2.x < 2 || W2.x < 1) return { nudge:"Use whole numbers from 1 up." }; if(W2.x > H2.x) return "You can’t win with a number that the machine never gives."; return Math.abs(W2.x / H2.x - p.v) < 1e-9 || `That wins with ${W2.x} of the ${H2.x} numbers: ${chT(rat(W2.x, H2.x), as)}.`; });
}
function eoZero(level){
  const hi = pick([10, 10, 20, 9]), w = pick([3, 4, 6]), who = nmA(), k = pick([["how", w + 1], ["tot", hi + 1]])[0];
  if(level === "medium") return NUMQ({ cat:"eo-rand", key:"z1", q:`${rnt(0, hi)} gives a whole number from 0 to ${hi}. How many different numbers can it give?`, calc:false, why:() => `0 is a number too: 0, then 1 to ${hi}. That’s ${hi + 1}.` }, [Fn(hi + 1, { al:"How many numbers" }, [[hi, "Count 0 as well."], [hi - 1, "Count both ends: 0 and " + hi + "."], [hi + 2, "Count again: 0, then 1 to " + hi + "."]])], "@0@ numbers");
  void k; return MC({ cat:"eo-rand", key:"z2", q:`${who} wants a chance of ${FR(w, hi)}. He or she uses ${rnt(0, hi)}, and wins with 1 to ${w}. What is the chance really?`.replace("He or she uses", `${who} uses`), right:0, opts:[`${FR(w, hi + 1)}: there are ${hi + 1} numbers`, `${FR(w, hi)}: ${w} of the ${hi} numbers win`, `${FR(w + 1, hi + 1)}: 0 wins too`, `${FR(w, hi - 1)}: 0 and ${hi} don’t count`], whys:[null, "0 is a number as well. Count how many the machine can give.", `The rule says 1 to ${w}, so 0 loses.`, "Both ends can come up."], why:() => `0 to ${hi} is ${hi + 1} numbers, and ${w} of them win. Use ${rnt(1, hi)} to make it ${FR(w, hi)}.` });
}
/* ---------- tap the wins ---------- */
function eoTap(level){
  const hi = level === "medium" ? 20 : 10, w = level === "sweet" ? pick([3, 4, 5]) : level === "mild" ? pick([2, 3, 4]) : pick([5, 7]), n = level === "sweet" ? 10 : 20; let T, W2; do { T = upTo(n).map(() => rnd(1, hi)); W2 = T.map((v, i) => i).filter(i => T[i] <= w); } while(W2.length < 2 || W2.length > n * .7 || !T.includes(w) || !T.includes(w + 1));
  return PKQ({ cat:"eo-rand", key:"tp", q:`Here are ${n} random numbers from 1 to ${hi}. You win with <b>${winW(w)}</b>. Tap every win.`, why:() => `${W2.length} wins in ${n} goes. We expect ${vs(r6(n * w / hi), 1)}, and this time we observed ${cntF(W2.length, n)}.` }, { G:wordPk(T.map(String), { fs:21, w:48, per:5, h:42 }), sol:W2, what:["win", "wins"], how:"Tap every number that wins.", chk:on => { const x = on.find(i => T[i] > w), y = W2.find(i => !on.includes(i)); if(x != null) return `${T[x]} doesn’t win: you win with ${winW(w)}.`; return y == null ? true : `You missed ${T[y] === 8 || T[y] === 11 ? "an" : "a"} ${T[y]}.`; } });
}
/* ---------- a whole class of goes ---------- */
function eoCls(level){
  const [w, hi] = pick([[3, 10], [7, 20], [2, 5], [35, 100], [1, 4]]), S1 = pick([25, 28, 30]), n = 20, T = S1 * n, e = r6(T * w / hi); if(!isInt(e)) return eoCls(level); const p = rat(w, hi), as = pick(["d", "p"]);
  return FORMQ({ cat:"eo-rand", key:"cl", q:`${S1} students each have ${n} goes on a random number machine. The chance of a win is ${chT(p, as)}.`, calc:true, why:() => `${chT(p, as)} of ${n} is ${n * w / hi}. The class has ${S1} × ${n} = ${T} goes, and ${chT(p, as)} of ${T} is ${e}. The class is usually nearer to ${chT(p, as)} than one student is.` }, [rowF("Wins we expect for one student", Fn(n * w / hi, { w:"sm" }, [[n / 2, "That would be an even chance."]])), rowF("Wins we expect for the whole class", Fn(e, { w:"sm" }, [[T, "That is how many goes there are."], [S1 * w, `Work out how many goes there are first: ${S1} × ${n}.`]])), rowPick("Whose share of wins is likely to be nearer to " + chT(p, as) + "?", [["The whole class’s"], ["One student’s", `${n} goes is a small number, so the share jumps about.`], ["They are equally close", "Every go has the same chance, but the share settles as there are more goes."]])]);
}
/* ---------- plan it ---------- */
const PLNW = [["how likely a paper cup is to land on its side", ["Drop one cup 100 times, from the same height, and count", "Drop it 10 times and stop when you like the result", "Drop 100 cups of different sizes once each", "Say ⅓, because it can land 3 ways"], [null, "Decide how many drops before you start. Ten is a small number, too.", "Then it isn’t the same cup, so you’re testing many things at once.", "The 3 ways aren’t equally likely."]], ["whether a die is fair", ["Roll it 300 times and compare the six counts", "Roll it until you get a 6", "Roll it 6 times: a fair die gives one of each", "Look at it closely"], [null, "One 6 tells you nothing about how often it comes up.", "A fair die hardly ever gives one of each in 6 rolls.", "You can’t see a hidden weight."]], ["how likely the bus is to be late", ["Write down whether it’s late on every school day this term", "Write it down on the days when it’s late", "Ask one friend if it’s often late", "Say ½, because it’s late or it isn’t"], [null, "You need the days when it’s on time as well, or you can’t find the share.", "That is one person’s memory, not a count.", "Late and on time aren’t equally likely."]]];
function eoPlan(level){ const z = pick(PLNW); return CH({ cat:"eo-way", key:"pl", q:`You want to find out ${z[0]}. Which plan is best?`, why:() => "A good plan tries the same thing many times, and counts every result." }, z[1].map((t, i) => i ? [t, z[2][i]] : [t]), 4); }
/* ---------- what comes next doesn’t remember ---------- */
function eoDue(level){
  const z = pick([["A coin lands on heads 4 times in a row.", "heads", "½", 1, 2, "coin"], ["A coin lands on tails 5 times in a row.", "tails", "½", 1, 2, "coin"], ["You roll a die 10 times and get no sixes.", "a 6", "⅙", 1, 6, "die"], ["You roll a die and get three sixes in a row.", "a 6", "⅙", 1, 6, "die"]]), run = /no sixes/.test(z[0]);
  return CH({ cat:"eo-long", key:"du", q:`${z[0]} What is the chance that the next one is <b>${z[1]}</b>?`, why:() => `The ${z[5]} doesn’t remember. It’s ${z[2]} every time.` }, [[`${z[2]}, the same as always`], [`Less than ${z[2]}, because ${run ? "sixes aren’t coming up" : "it has had its turn"}`, `The ${z[5]} can’t know what it did before.`], [`More than ${z[2]}, because ${run ? "a 6 is due" : "it’s on a run"}`, `Nothing is ever ‘due’. The ${z[5]} doesn’t remember.`], ["Nobody can say", `We can: the outcomes are still equally likely.`]], 4);
}
/* ---------- what went wrong? ---------- */
const EOM = {
  ways:() => { const [t, a, n] = pick([["A cup can land 3 ways", "on its side", "⅓"], ["A bottle cap can land 2 ways", "top down", "½"], ["My shot goes in or it misses", "in", "½"]]); return { q:`${t}, so the chance of ‘${a}’ is ${n}.`, w:"You can only count the outcomes when they are equally likely. Here you have to try it.", L:[["The outcomes aren’t equally likely"], ["There are more ways than that", "The number of ways is right. But are they equally likely?"], ["It can’t have a chance at all", "It has one. You estimate it by trying it many times."], ["The chance should be more than 1", "No chance is more than 1."]] }; },
  exact:() => { const [e, N, k] = pick([[10, 60, 13], [25, 50, 28], [5, 30, 7]]), t = e * 2 === N ? "heads" : "sixes", d = t === "heads" ? "coin" : "die"; return { q:`In ${N} goes I should get ${e} ${t}. I got ${k}, so the ${d} isn’t fair.`, w:`${k} is close to ${e}. A fair ${d} does that all the time.`, L:[[`${e} is about what we expect, not a promise`], [`We expect ${N / 2 === e ? N / 4 : N / 2}, not ${e}`, `${e} is right: that’s what we expect.`], [`More goes always give exactly ${e} in ${N}`, "They hardly ever come out exactly."], ["You can’t test a " + d, "You can. But it takes a lot of goes, and a big difference."]] }; },
  six:() => ({ q:"I rolled a die 6 times and didn’t get a 6. So the chance of a 6 is 0.", w:`A fair die gives no 6 in 6 rolls ${i100x(pmf(6, 1 / 6)[0])}.`, L:[["6 rolls are far too few"], ["The die must be broken", "A fair die often does this."], ["It should give exactly one 6", "We expect about one. But it’s often none, or two."], ["The chance is 1, not 0", "A chance of 1 is certain."]] }),
  mean:() => ({ q:"Group 1 got 9 out of 10, and Group 2 got 50 out of 100. That’s 90% and 50%, so the best estimate is halfway between them: 70%.", w:"All together it’s 59 of 110 drops: about 54%.", L:[["Group 2 did many more drops, so it should count for more"], ["90% is the best estimate, because it’s the highest", "The highest isn’t the best. Which one has more drops?"], ["The two groups should get the same result", "Two careful groups almost never do."], ["You can’t put two groups together", "You can: add the counts, and add the drops."]] }),
  more:() => ({ q:"I got 12 heads in 20 flips, and you got 40 heads in 100 flips. You got more heads, so your coin gives heads more easily.", w:"12 of 20 is 60%, and 40 of 100 is 40%.", L:[["Compare the shares, not how many"], ["You need the same coin", "They could be different coins. But the comparison is still wrong."], ["Heads and tails aren’t equally likely", "For a fair coin they are. Look at how the two results are compared."], ["100 flips are too many", "More flips are better."]] }),
  due:() => ({ q:"I’ve had five heads in a row, so tails is more likely now.", w:"The coin doesn’t remember. Heads and tails are still equally likely.", L:[["Every flip has the same chance"], ["Heads is more likely now, because it’s on a run", "The coin doesn’t remember that either."], ["Five heads in a row is impossible", `It happens ${i100x(1 / 32)}.`], ["Tails has to come next, to even it up", "Nothing evens it up. The share settles because there are more and more flips."]] }),
  settle:() => ({ q:"In a long run, the coin evens itself up: after too many heads, you get extra tails.", w:"After 7 heads in 10, the next 990 flips give about half heads as usual. So the share ends up near 50%.", L:[["The early flips just matter less and less"], ["The coin never gets near 50%", "It usually gets closer and closer."], ["You get extra heads, not extra tails", "You get neither. Every flip is still ½."], ["A long run gives exactly 50%", "It’s usually close, but hardly ever exact."]] })
};
const eoMis = misQ("eo-mis", EOM, { sweet:["ways", "exact", "six", "due"], mild:["ways", "exact", "more", "six", "due"], medium:["mean", "more", "ways", "due"], spicy:["mean", "settle", "more"] });
const EOAB = [["If you flip a coin 1,000 times, you get exactly 500 heads.", "s", "It can happen, but only about 3 times in 100."], ["The observed probability is a number from 0 to 1.", "a", "It’s how often it happened, out of all the tries."], ["Two groups that do the same experiment get the same result.", "s", "They can, but they usually differ a little."], ["The expected probability of a 6 on a fair die changes after you roll it.", "n", "It’s ⅙ every time."],
  ["If every outcome is equally likely, you can work out the chance without trying it.", "a", "Count the ones that fit, out of all of them."], ["The observed probability is more than 1.", "n", "It can’t happen more often than you try it."], ["100 goes give a better estimate than 10 goes.", "s", "Usually, but 10 goes can be lucky and land right on it."], ["If something didn’t happen in 10 tries, it’s impossible.", "s", "It could be impossible, but it could also be just rare."]];
const eoAsn = level => asnQ({ cat:"eo-mis", key:"asn", q:"Is each one always true, sometimes true or never true?", nudge:"Think of a coin or a die." }, EOAB, 3);
const EO_PLAN = () => ({
  sweet:[eoWay, eoExp, eoObs, eoAbt, eoRand, eoTap, eoTrust, or2(eoDie, eoLong), or2(eoWord, eoDue), eoMis],
  mild:[eoWay, eoExp, eoObs, eoTog, eoDie, eoRand, eoLong, or2(eoWord, eoGap), or2(eoTap, eoDue), or2(eoMis, or2(eoGoes, eoTrust))],
  medium:[eoTog, eoExp, eoFair, eoRand, eoLong, or2(eoObs, eoGap), eoNext, or2(eoZero, eoTap), or2(eoNear, eoPlan), or2(eoMis, or2(eoGoes, eoTrust))],
  spicy:[eoTog, eoGoes, eoLong, eoRand, or2(eoFair, eoDie), eoCls, eoFar, or2(eoNext, eoNear), or2(eoZero, eoExp), or2(eoAsn, eoMis)] });
/* =====================================================================
   MIXED (mx) — choose the way in: count, take it from 1, share out what
   is left, or try it. Then use it: a stall, a hidden spinner, algebra.
   ===================================================================== */
const WAYM = {
  c:[["A die is rolled. How likely is a prime number?", "The six faces are equally likely, so count: 2, 3 and 5."], ["A card from 1 to 20 is picked. How likely is a multiple of 3?", "The 20 cards are equally likely, so count them."], ["A tile is picked from WOMBAT. How likely is a vowel?", "The six tiles are equally likely, so count: O and A."], ["You can see 3 red and 5 blue counters. How likely is red?", "The eight counters are equally likely, so count them."]],
  o:[["P(red) = 0.35. How likely is ‘not red’?", "Everyone else: 1 − 0.35."], ["There’s a 40% chance of rain. How likely is no rain?", "Everyone else: 100% − 40%."], ["Win 0.2, draw 0.3. How likely is a loss?", "They share 1, so a loss has what is left."], ["P(late) = 0.07. How likely is ‘not late’?", "Everyone else: 1 − 0.07."]],
  t:[["How likely is a bottle cap to land top down?", "Its two ways aren’t equally likely, so drop it many times."], ["How likely is a seed from this packet to sprout?", "Plant a lot of them, and count."], ["How likely is your friend to score from the line?", "In and out aren’t equally likely. Watch a lot of shots."], ["A die has a coin taped inside. How likely is a 6?", "The faces aren’t alike any more. Roll it many times."]] };
function mxWay(level){
  const ks = ["c", "o", "t"], L = shuffle(ks.map(k => [k, ...pick(WAYM[k])]).concat(level === "sweet" ? [] : (k => { const z = pick(WAYM[k]); return [[k, ...z]]; })(pick(ks)))).filter((z, i, A) => A.findIndex(w => w[1] === z[1]) === i);
  return SORTQ({ cat:"mx-way", key:"wi", q:"What is the best way to find each chance?", keep:true, nudge:"Are you told the chance of everything else? If not, are the outcomes equally likely?", why:() => whyN(L.map(z => z[2])) }, L.map(z => [z[1], z[0]]), [["c", "Count"], ["o", "Take from 1"], ["t", "Try it"]]);
}
/* ---------- a stall, from the chance to the money ---------- */
function mxStall(level){
  const sw = level === "sweet"; for(let i = 0; i < 300; i++){
    const D = pick(sw ? [10] : level === "mild" ? [5, 8, 10] : [8, 10, 20]), r = rnd(1, D - 1), N = D * pick(sw ? [2, 3, 4] : level === "mild" ? [4, 5, 6] : [5, 6, 10, 12]), e = N * r / D, c = pick([1, 2]), g = pick([3, 4, 5, 8]), take = N * c, pay = e * g, pr = take - pay; if(2 * r === D || (level === "medium" || level === "spicy") && (pr < 5 || pr > take * .7)) continue;
    const bag = bagQ([[r], [D - r]]), q0 = `At the school fair, you win if you take a <b>red</b> counter from a bag of ${r} red and ${D - r} blue. The counter goes back in each time. ${N} people play.`, lost = N - e, F1 = [rowCh("The chance of winning", rat(r, D), "f", [[rat(D - r, D), "That is the chance of losing."], [rat(r, D - r), `Compare with all ${D} counters.`]]), rowF("Winners we expect", Fn(e, { w:"sm" }, [[N / 2, "That would be an even chance."], [lost, "That is how many we expect to lose."], [r, `That is what you’d expect from ${D} people.`]]))];
    if(level === "sweet" || level === "mild") return FORMQ({ cat:"mx-day", key:"st1", q:q0, pic:bag, why:() => `${cntF(r, D)} of the counters are red. That share of ${N} is ${e}, and the other ${lost} don’t win.` }, sw ? [rowF("Red counters", Fn(r, { w:"sm", unit:`out of ${D}` }, [[D - r, "Those are the blue ones."]])), F1[1]] : F1.concat([rowF("People who don’t win", Fn(lost, { w:"sm" }, [[e, "That is the winners."], [N, "That is everyone."]]))]));
    if(level === "spicy") return FORMQ({ cat:"mx-day", key:"st3", q:`${q0} Each go costs $${c}, and a prize costs the stall $${g}. The stall wants to make money.`, calc:true, why:() => `It expects ${chT(rat(r, D))} of ${N} = ${e} winners. It takes in $${take} and pays out ${e} × $${g} = $${pay}, so it expects to make $${pr}. If everything goes on prizes, $${take} ÷ $${g} is ${isInt(take / g) ? take / g : `about ${vs(rd(take / g, 1), 1)}`}, so it can pay for ${Math.floor(take / g)} winners.` }, [rowF("Winners it expects", Fn(e, { w:"sm" }, [[lost, "That is how many lose."]])), rowF("What it expects to make ($)", Fn(pr, { w:"sm" }, [[take, "That is what it takes in. Now pay for the prizes."], [pay, "That is what the prizes cost."]])), rowF("The most winners it can pay for without losing money", Fn(Math.floor(take / g), { w:"sm" }, [[Math.floor(take / g) + 1, `${Math.floor(take / g) + 1} prizes cost $${(Math.floor(take / g) + 1) * g}, and it only took in $${take}.`], [e, "That is how many it expects."]]))]);
    return FORMQ({ cat:"mx-day", key:"st2", q:`${q0} Each go costs $${c}, and a prize costs the stall $${g}.`, calc:true, why:() => `${chT(rat(r, D))} of ${N} is ${e} winners, so the prizes cost ${e} × $${g} = $${pay}. It takes in ${N} × $${c} = $${take}, and $${take} − $${pay} = $${pr}.` }, [rowF("Winners it expects", Fn(e, { w:"sm" }, [[lost, "That is how many lose."], [N / 2, "That would be an even chance."]])), rowF("What it takes in ($)", Fn(take, { w:"sm" }, [[N, "That is how many people play."], [e * c, "Everyone pays, not only the winners."]])), rowF("What it expects to make ($)", Fn(pr, { w:"sm" }, [[pay, "That is what the prizes cost."], [take - g, `That pays for one prize. It expects ${e} winners.`], [take, "Now pay for the prizes."]]))]); }
  return null;
}
/* ---------- what is on the spinner? ---------- */
function mxHid(level){
  const D = level === "sweet" ? 4 : level === "mild" ? pick([5, 6]) : 10, S1 = D * (level === "sweet" ? 25 : level === "mild" ? 40 : pick([30, 50])), C = [["red", KRED], ["blue", KBLU], ["green", KGRN]]; for(let i = 0; i < 400; i++){ const P = D === 4 ? shuffle([1, 1, 2]) : D === 5 ? shuffle(pick([[1, 1, 3], [1, 2, 2]])) : partsL(3, D, 1).slice(), K = P.map(v => Math.round(S1 * v / D * (1 + (Math.random() - .5) * .16))); K[2] = S1 - K[0] - K[1]; if(D !== 4 && new Set(P).size < 2 || K.some((k, j) => k < 1 || Math.abs(k * D / S1 - P[j]) > .24) || K.every((k, j) => k * D / S1 === P[j])) continue;
    return FORMQ({ cat:"mx-way", key:"hid", q:`A spinner has <b>${D} equal parts</b>, but you can’t see it. ${S1} spins gave these results. ${chRow(C.map((c, j) => [c[0], K[j]]), "colour", "times")} What is most likely to be on it?`, calc:level !== "sweet", why:() => `Each part should come up about ${S1} ÷ ${D} = ${S1 / D} times. ${C.map((c, j) => `${cap(c[0])}: ${K[j]} is about ${P[j]} × ${S1 / D}`).join(". ")}. ${NW(P.join(" + "))} = ${D}.` }, C.map((c, j) => rowF(`${cap(c[0])} parts`, Fn(P[j], { w:"sm" }, [[K[j], "That is how often it came up. How many parts is that?"], [P[j] + 1, `${P[j] + 1} parts would come up about ${(P[j] + 1) * S1 / D} times.`], [P[j] - 1, P[j] > 1 ? `${P[j] - 1} part${P[j] === 2 ? "" : "s"} would come up about ${(P[j] - 1) * S1 / D} times.` : "It came up, so it must be there."]])))); }
  return null;
}
/* ---------- algebra: everything shares 1 ---------- */
const lvX = (a, t) => `<span class="nw">${a === 1 ? "" : a}<i class="lv">x</i>${t || ""}</span>`, svX = (a, t) => `${a === 1 ? "" : a}<tspan font-style="italic">x</tspan>${t || ""}`;
function mxAlg(level){
  const Z = []; [[1, 1], [1, 2], [2, 3], [1, 3], [1, 4], [2, 2]].forEach(([a, b]) => [.1, .2, .25, .3, .4, .5, .55, .7].forEach(c => { const x = r6((1 - c) / (a + b)); if(Math.abs(x * 100 - Math.round(x * 100)) < 1e-6 && x > .02) Z.push([a, b, c, x, 0]); })); if(level === "spicy") [.1, .2, .05].forEach(d => [.1, .2, .3, .4, .25].forEach(c => { const x = r6((1 - c - d) / 2); if(Math.abs(x * 100 - Math.round(x * 100)) < 1e-6 && x > .04) Z.push([1, 1, c, x, d], [1, 1, c, x, d]); }));
  const [a, b, c, x, d] = pick(Z), pb = r6(b * x + d), tb = d ? ` + ${d}` : "", lab = [`${a === 1 ? "" : a}x`, `${b === 1 ? "" : b}x${tb}`, String(c)], big = level === "spicy" && half() || d > 0, P1x = [["red", a * x, KRED], ["blue", pb, KBLU], ["green", c, KGRN]], bar = (V, t) => { const it = shrQ(P1x.map((z, i) => [z[0], z[1], z[2], V[i]])); return t ? it.replace(/>(\d?)x( \+ [\d.]+)?<\/text>/g, (m, n, e) => `>${n}<tspan font-style="italic">x</tspan>${e || ""}</text>`) : it; };
  return Object.assign(NUMQ({ cat:"mx-alg", key:"al" + (d ? 2 : 1), q:`A spinner stops on red, blue or green. ${chRow([["red", lvX(a)], ["blue", lvX(b, tb)], ["green", c]], "colour")} What is ${big ? `<b>${P_("blue")}</b>` : `the value of ${lvX(1)}`}?`, pic:bar(lab, 1), calc:true, why:() => `They share 1: ${NW(`${lvX(a)} + ${lvX(b, tb)} + ${c} = 1`)}. So ${lvX(a + b)} = ${r6(1 - c - d)}, and ${lvX(1)} = ${x}.${big ? ` ${P_("blue")} = ${pb}.` : ""}` }, [chF(rat(Math.round((big ? pb : x) * 1000), 1000), "d", [[rat(Math.round((1 - c) * 1000), 1000), "Red and blue share that between them."], [rat(Math.round((big ? x : pb) * 1000), 1000), big ? `That is ${lvX(1)}. What is ${P_("blue")}?` : `That is ${P_("blue")}.`], [rat(Math.round(a * x * 1000), 1000), a > 1 || big ? `That is ${P_("red")}.` : null], [rat(Math.round(1000 / (a + b)), 1000), `Green takes ${c} first. Only what is left is shared.`]].filter(s => s[1]))], "@0@"), { pic2:bar([r6(a * x), pb, c]) });
}
/* ---------- the bag changes, and the blues don’t ---------- */
function mxBag(level){
  const Z = []; for(let b = 4; b <= 12; b++) for(let r = 2; r <= 9; r++) for(const [n, d] of [[1, 2], [2, 5], [1, 3], [1, 4], [2, 3], [3, 4], [3, 5], [1, 5]]){ const T = b * d / n, R = T - b; if(isInt(T) && R - r >= 2 && R - r <= 12 && T <= 40) Z.push([r, b, n, d, T, R]); } const [r, b, n, d, T, R] = pick(Z), p = rat(n, d), as = pick(["f", "p", "d"]), add = R - r, h = as !== "f" && !exP(p.v) ? "f" : as;
  return NUMQ({ cat:"mx-way", key:"bg", q:`A bag has ${bgW2(r, b)}. Some more <b>red</b> counters are put in. Now the chance of <b>not</b> red is ${chT(p, h)}. How many were put in?`, calc:true, why:() => `The ${b} blues haven’t changed, and now they are ${chT(p, h)} of the bag. So there are ${T} counters, and ${T} − ${b} = ${R} are red. ${R} − ${r} = ${add} were put in.` }, [Fn(add, { al:"How many red counters were put in" }, [[R, "That is how many reds there are now."], [T, "That is how many counters there are now."], [T - r, `Take away the ${b} blues and the ${r} reds that were there.`], [r6((r + b) * (1 - n / d)) - r > 0 && isInt(r6((r + b) * (1 - n / d))) ? r6((r + b) * (1 - n / d)) - r : null, "The total changes when you put some in."]].filter(s => s[0] != null))], "@0@ red");
}
const bgW2 = (r, b) => `${r} red and ${b} blue`;
/* ---------- one table, three questions ---------- */
function mxTab(level){
  const W = pick([["bus", ["early", "on time", "late"], "days", "The bus is"], ["kick", ["a goal", "saved", "missed"], "kicks", "A penalty kick is"], ["dip", ["a toy", "a sticker", "a pencil"], "people", "The lucky dip gives"]]), as = level === "medium" ? "d" : pick(["d", "p"]), P = partsL(3, 20), m = rnd(0, 2), k = (m + 1) % 3, N = pick([40, 60, 80, 200]), H = v => chT(rat(v, 20), as);
  return FORMQ({ cat:"mx-day", key:"tb3", q:`One of these always happens. ${chRow(W[1].map((t, i) => [t, i === m ? "?" : H(P[i])]), W[3] + "…")}`, calc:true, why:() => `The three share ${as === "p" ? "100%" : "1"}, so ‘${W[1][m]}’ is ${H(P[m])}. ‘Not ${W[1][k]}’ is ${as === "p" ? "100%" : "1"} − ${H(P[k])} = ${H(20 - P[k])}. And ${H(P[m])} of ${N} is ${P[m] * N / 20}.` }, [rowCh(`The chance of ‘${W[1][m]}’`, rat(P[m], 20), as, [[rat(20 - P[m], 20), "That is the other two together."]]), rowCh(`The chance of ‘not ${W[1][k]}’`, rat(20 - P[k], 20), as, [[rat(P[k], 20), "That is the event. Take it from 1."]]), rowF(`How often we expect ‘${W[1][m]}’ in ${N} ${W[2]}`, Fn(P[m] * N / 20, { w:"sm" }, [[N - P[m] * N / 20, "That is how often it doesn’t happen."], [N / 3, "The three aren’t equally likely."]]))]);
}
/* ---------- the usual luck? ---------- */
function mxJudge(level){
  for(let i = 0; i < 400; i++){ const [r, D] = pick([[1, 5], [3, 10], [1, 4], [2, 5]]), N = pick([40, 60, 80, 100]), e = N * r / D; if(!isInt(e)) continue; const Pm = pmf(N, r / D), us = half(), k = us ? e + pick([-3, -2, 2, 3, 4]) : Math.round(e * pick([1.8, 2, 1.7])); if(k === e || k >= N) continue; const tl = k > e ? tail2(Pm, k) : 1 - tail2(Pm, k + 1); if(us ? tl < .18 : tl > .002) continue; const more = k > e;
    return MC({ cat:"mx-day", key:"jd" + us, q:`A stall says that the chance of a win is ${FR(r, D)}. ${N} people play, and <b>${k}</b> of them win. What would you say?`, right:us ? 0 : 1, opts:["That’s the usual luck", "It’s hard to believe that the chance is " + FR(r, D), `It should be exactly ${e}`, "Nobody can say anything about luck"], whys:[us ? null : `We expect about ${e}. ${k} is a very long way from that.`, us ? `We expect about ${e}. A result like ${k} happens all the time.` : null, `${e} is what we expect, not a promise.`, `We can: with that chance, nearly all results are near ${e}.`], why:() => `We expect ${chT(rat(r, D))} of ${N} = ${e}. If the chance is right, a result of ${more ? `${k} or more` : `${k} or fewer`} comes up ${i100x(tl)}.` }); }
  return null;
}
/* ---------- which is the most likely? ---------- */
function mxTop(level){
  const B = [["A die shows more than 4", 1, 3], ["Red, from 3 red and 5 blue", 3, 8], ["Not rain, if rain is 55%", 45, 100], ["A 20-part wheel stops on one of 8 green parts", 2, 5], ["A tile from KOALA is a vowel", 3, 5], ["Not late, if late is 0.35", 13, 20], ["A die shows less than 6", 5, 6], ["Blue, from 3 red and 5 blue", 5, 8], ["A card from 1 to 10 is prime", 2, 5], ["A win, if you lose 0.7 and never draw", 3, 10], ["A die shows a multiple of 3", 1, 3], ["Not a 7, on a card from 1 to 10", 9, 10], ["A tile from WOMBAT is a consonant", 2, 3]]; for(let i = 0; i < 200; i++){ const L = shuffle(B).slice(0, level === "spicy" ? 4 : 3), V = L.map(z => z[1] / z[2]).sort((a, b) => a - b); if(V.some((v, j) => j && v - V[j - 1] < .03)) continue; const X = L.map(z => wCard(z[0], rat(z[1], z[2])));
    return BDQ({ cat:"mx-way", key:"top", q:"Tap these in order, the <b>least</b> likely first.", why:() => `${X.slice().sort((a, b) => a.q.v - b.q.v).map(z => `${z.t}: ${chT(z.q)}${exP(z.q.v) ? ` = ${pcT(z.q)}` : ` ≈ ${Math.round(z.q.v * 100)}%`}`).join(". ")}.` }, { mode:"ord", L:X, ends:["least likely", "most likely"], whyO:(a, b) => `${a.t}: about ${Math.round(a.q.v * 100)}%. ${b.t}: about ${Math.round(b.q.v * 100)}%.` }); }
  return null;
}
const MX_PLAN = () => ({ sweet:[or2(mxHid, mxStall), mxWay], mild:[mxWay, or2(mxStall, mxHid)], medium:[mxStall, or2(mxAlg, or2(mxTab, mxTop)), mxWay], spicy:[mxAlg, or2(mxStall, mxTab), or2(mxBag, mxHid), or2(mxJudge, mxTop)] });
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
  const tplP = (s0, key) => { if(s0.over) return ovP(s0, key); const s = plW(s0); let t = s.tpl; const one = s.fields.length === 1 ? s.fields[0] : null; t = t.replace(/(<span class="f[nd]">)@(\d)@/g, (m, a, i) => a + (key ? gK(ansH(s.fields[+i])) : BX("n1"))).replace(/@(\d)@/g, (m, i) => key ? gK(ansH(s.fields[+i])) : LNF(s.fields.length > 1 && stripT(s.tpl).length > 22 ? "xs" : "")); if(/bx n1/.test(t)) t = t.replace(/class="fr frT0"/g, 'class="fr big frT0"'); return `<div class="stp ind">${/^\s*@0@[ a-z]*$/.test(s0.tpl) ? WD0("Answer:") : ""}<span class="nwf">${t}</span>${one && one.unit ? `<span class="wd tl">${one.unit}</span>` : ""}</div>`; };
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
  function fromQ(it, sig, o){
    if(!it) return null; const s = it.steps[0], f = Object.assign({ fig:() => it.pic ? picS(it.pic) : "", why:s.why() }, o || {}), ask = f.ask || pTx(it.q), long = s.opts && s.opts.some(z => stripT(z.h).length > 44) || s.t === "form" && s.rows.some(r => r.opts && r.opts.some(z => stripT(z[1]).length > 52)) || !!s.over && s.over.P.W > 460 || s.t === "cf" && (s.labs.map(z => stripT(z[1])).join("").length > 26 || s.rows.some(r => stripT(r.h).length > 34)), base = Object.assign({ full:f.full != null ? f.full : long, ask }, f);
    /* a sum on its own is the question; the answer goes under the working */
    const sum = s.t === "num" && !f.ask && stripT(it.q) === "What is the answer?" && /= @0@$/.test(s.tpl) && s.tpl.slice(0, -5); if(sum) base.ask = `<span class="nw">${sum}</span>`;
    const st = s.t === "ctx" ? (L, key) => (key ? "" : `<div class="ind wt0">${L <= 1 ? "Write them the same way, or say how you can tell:" : "Show how you know:"}</div>` + wls(L <= 1 ? 1 : 2)) + ANS("Answer:", s.ans, key) : s.t === "mc" ? (L, key) => TICKS("", s.opts.map(z => z.h && z.h.svg ? picS(z.h.svg, .15, 46) : z.h), s.opts.findIndex(z => z.ok), key) + (it.sy ? QL("Say why.", it.sy, key) : "") : s.t === "num" ? (L, key) => { const w = key ? "" : wls(f.n != null ? f.n : s.over ? 0 : L >= 2 ? 2 : 1), t = tplP(sum ? Object.assign({}, s, { tpl:"= @0@" }) : s, key); return sum || /^\s*@0@[ a-z]*$/.test(s.tpl) ? w + t : t + w; } : s.t === "form" ? (L, key) => s.rows.map(r => rowP(r, L, key)).join("") : s.t === "cf" ? (L, key) => sortT(s.rows.map(r => [r.h, r.a]), s.labs, key, "", "", L) : (L, key) => bdP(s, key);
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
     THE PAPER, CHANCE (tools/chance-quiz/ws/chw.js): what Chance and
     Complements and Expected and Observed share on paper: the words for a
     pencil, a class to shade, one event in five blank pictures, a line of
     results, and the share so far. In is shaded; everyone else is not.
     Colour is never the only clue: every part has its name or its number.
     ===================================================================== */
  PWORDS.push([/Tap everyone in its/, "Shade everyone in its"], [/Tap everyone who/, "Shade everyone who"], [/Tap <b>everyone<\/b> who/, "Shade <b>everyone</b> who"], [/Tap the whole sample space/, "Ring the whole sample space"], [/Tap every (win|number|outcome)/, "Ring every $1"], [/Tap the two\./, "Ring the two."], [/Tap (the events|these) in order/, "Write the letters in order"], [/Put each event where its chance goes\./, "Mark each chance on the line with a dot, and write its letter above it."], [/Paint the wheel/, "Shade the wheel"], [/the chance of green is/, "the chance of a shaded part is"], [/so that green is/, "so that a shaded part is"], [/as not green\./, "as one that isn’t."], [/ in as few moves/, " in as few moves"]);
  /* a choice, and a reason to write from Medium */
  const SYW = (f, t) => level => { const it = f(level); if(it && it.steps && it.steps[0].t === "mc" && li_(level) >= 2) it.sy = t; return it; };
  /* events in words: a list with letters, and the letters in order */
  const LETW = L => `<div class="ind letW">${L.map((z, i) => `<div><b>${LTR[i]}</b> ${z.t}</div>`).join("")}</div>`;
  const ORDW = (s, key) => LETW(s.L) + `<div class="stp ind ordP"><span class="wd">${(s.ends || ["least likely"])[0]}</span>${s.L.map((z, i) => [z.q.v, LTR[i]]).sort((a, b) => a[0] - b[0]).map(z => key ? gK(z[1]) : BX("n1")).join(`<span class="lt">&lt;</span>`)}<span class="wd">${(s.ends || ["", "most likely"])[1]}</span></div>`;
  /* a page to do is for once on a paper */
  const PAGE = (k, f) => (level, i, o, used) => { if(used.has("pg" + k)) return null; used.add("pg" + k); return f(level, i, o, used); };
  const PLINEK = (lab, a, key) => key ? row(`<span class="wt">${lab}</span>`, `<b class="gK wdK">${a}</b>`) : PLINE(lab);
  /* the class: on = who is in (in the key) */
  const clsW2 = (N, on) => picS(clsQ(N, on || []), .172, 84);
  /* ---------- one event, five pictures: empty, or filled in ---------- */
  function fiveS(kind, X, key){
    const n = X.L.length, k = X.on.filter(Boolean).length, W = kind === "ls" ? 300 : kind === "bar" ? 330 : kind === "whl" ? 176 : kind === "cir" ? 330 : 300, H = kind === "bar" ? 92 : kind === "whl" ? 176 : 150, ink = COLF.ink, G1 = key ? "#bbf7d0" : "#fff"; let s = "";
    const tl = (x, y, z, t, v) => `<rect x="${f1n(x - z / 2)}" y="${f1n(y - z / 2)}" width="${f1n(z)}" height="${f1n(z)}" rx="6" fill="${v && key ? G1 : "#fff"}" stroke="${v && key ? "#15803d" : "#64748b"}" stroke-width="${v && key ? 3 : 1.6}"/>${txG(x, y + z * (String(t).length > 2 ? .13 : .2), t, z * (String(t).length > 2 ? .36 : .54), ink, "middle", "ui")}`;
    if(kind === "ls"){ const c = n <= 5 ? n : n > 8 ? Math.ceil(n / 3) : Math.ceil(n / 2), r = Math.ceil(n / c), p = Math.min(46, (W - 8) / c); X.L.forEach((t, i) => { const m = Math.floor(i / c), q = m === r - 1 ? n - m * c : c; s += tl(W / 2 + (i % c - (q - 1) / 2) * p, H / 2 + (m - (r - 1) / 2) * p, p * .86, t, X.on[i]); }); }
    if(kind === "bar"){ const x = 8, w = W - 16, pw = w / n; for(let j = 0; j < n; j++) s += `<rect x="${f1n(x + j * pw)}" y="16" width="${f1n(pw)}" height="42" fill="${key && j < k ? G1 : "#fff"}" stroke="#64748b" stroke-width="1.6"/>`; s += `<rect x="${x}" y="16" width="${w}" height="42" fill="none" stroke="${ink}" stroke-width="2.6"/>${txG(x, 80, "0", 16, ink)}${txG(x + w, 80, "1", 16, ink)}`; }
    if(kind === "whl"){ const r = 80, x = 88, y = 88; for(let j = 0; j < n; j++){ const a = (j / n * 2 - .5) * Math.PI, b = ((j + 1) / n * 2 - .5) * Math.PI; s += `<path d="M${x} ${y}L${f1n(x + r * Math.cos(a))} ${f1n(y + r * Math.sin(a))}A${r} ${r} 0 0 1 ${f1n(x + r * Math.cos(b))} ${f1n(y + r * Math.sin(b))}Z" fill="${key && j < k ? G1 : "#fff"}" stroke="${ink}" stroke-width="1.8"/>`; } }
    if(kind === "cir"){ s += `<rect x="3" y="3" width="${W - 6}" height="${H - 6}" rx="8" fill="#fff" stroke="${ink}" stroke-width="2.2"/><circle cx="104" cy="75" r="62" fill="#fff" stroke="${ink}" stroke-width="2.6"/>${txG(104, 32, "in", 15, COLF.mut, "middle", "ui")}${txG(252, 24, "everyone else", 15, COLF.mut, "middle", "ui")}`; if(key){ const put = (T, x, y, m) => T.forEach((t, i) => { s += okT(x + (i % m - (Math.min(m, T.length) - 1) / 2) * 32, y + Math.floor(i / m) * 26, t, 18); }); put(X.L.filter((t, i) => X.on[i]), 104, 66, 3); put(X.L.filter((t, i) => !X.on[i]), 248, 58, 4); } }
    if(kind === "tab"){ const R = [["", "how many", "chance"], ["event", k, [k, n]], ["the rest", n - k, [n - k, n]]], cw = [92, 96, 104]; let y = 2; R.forEach((r, i) => { const h = i ? 58 : 28; let x = 3; r.forEach((t, j) => { s += `<rect x="${x}" y="${y}" width="${cw[j]}" height="${h}" fill="#fff" stroke="#64748b" stroke-width="1.6"/>`; if(!i || !j) s += txG(x + cw[j] / 2, y + h / 2 + 5, t, 15, ink, "middle", "ui"); else if(key) s += Array.isArray(t) ? numG(x + cw[j] / 2, y + h / 2, fnZ(t), 21, COLF.ok) : okT(x + cw[j] / 2, y + h / 2 + 7, t, 21); x += cw[j]; }); y += h; }); }
    return svgQ(W, H, s, "fiveP", { ls:"A list", bar:"A bar from 0 to 1", whl:"A wheel", cir:"A circle in a box", tab:"A table" }[kind]);
  }
  /* ---------- a line of results, in tens ---------- */
  const TENS = (R, key, on) => `<div class="tenL ind">${upTo(Math.ceil(R.length / 10)).map(j => `<span class="tenG">${R.slice(j * 10, j * 10 + 10).map(t => `<i class="${key && on(t) ? "hit" : ""}">${t}</i>`).join("")}</span>`).join("")}</div>`;
  /* ---------- the share so far: a grid, and in the key the line ---------- */
  function shG(P, o){ o = o || {}; const W = 520, H = 200, x0 = 58, y0 = 12, w = W - x0 - 14, h = H - y0 - 40, N = P[P.length - 1][0], X = n => x0 + w * n / N, Y = v => y0 + h * (1 - v); let s = ""; for(let v = 0; v <= 10; v++) s += `<line x1="${x0}" x2="${x0 + w}" y1="${f1n(Y(v / 10))}" y2="${f1n(Y(v / 10))}" stroke="${v % 5 ? "#dbe2ea" : "#b6c2d0"}" stroke-width="1.2"/>${v % 2 ? "" : txG(x0 - 7, Y(v / 10) + 5, v * 10 + "%", 14, COLF.mut, "end")}`; P.forEach(([n]) => { s += `<line x1="${f1n(X(n))}" x2="${f1n(X(n))}" y1="${y0}" y2="${y0 + h}" stroke="#dbe2ea" stroke-width="1.2"/>${txG(X(n), y0 + h + 18, n, 14, COLF.mut)}`; });
    s += `<path d="M${x0} ${y0}V${y0 + h}H${x0 + w}" fill="none" stroke="${COLF.line}" stroke-width="2.2"/>` + txG(x0 + w / 2, H - 4, o.xl || "goes", 14, COLF.mut, "middle", "ui"); if(o.key) s += `<line x1="${x0}" x2="${x0 + w}" y1="${f1n(Y(o.ln))}" y2="${f1n(Y(o.ln))}" stroke="${COLF.ok}" stroke-width="2.2" stroke-dasharray="8 5"/><polyline points="${P.map(([n, k]) => `${f1n(X(n))},${f1n(Y(k / n))}`).join(" ")}" fill="none" stroke="${COLF.ok}" stroke-width="2.6"/>` + P.map(([n, k]) => `<circle cx="${f1n(X(n))}" cy="${f1n(Y(k / n))}" r="5" fill="${COLF.ok}"/>`).join(""); return svgQ(W, H, s, "shP", "A grid for the share so far"); }
  /* an empty table to fill in by hand */
  const BLT = (heads, rows, cls) => `<table class="tblP ind blT ${cls || ""}"><tr>${heads.map(t => `<th>${t}</th>`).join("")}</tr>${rows.map(r => `<tr>${heads.map((t, j) => j < r.length ? `<th class="rh">${r[j]}</th>` : "<td></td>").join("")}</tr>`).join("")}</table>`;
  const p2L = L => `<div class="p2L">${L.map(t => PLINE(t)).join("")}</div>`, HD = t => `<div class="prfH ind">${t}</div>`, DIFF = t => row(`<b class="gK wdK">Answers will be different. ${t}</b>`);
  /* =====================================================================
     EXPECTED AND OBSERVED (tools/chance-quiz/ws/exo.js): the sections and
     their questions. Count it or try it, what we expect, what we got, and
     how far apart they usually are. Then recording sheets for an
     experiment of your own.
     ===================================================================== */
  const eoTrW = SYW(eoTrust, "More drops, so a few lucky ones matter less"), eoNrW = SYW(eoNear, "The share is nearer, and there were a lot more goes"), eoRnW = level => { const it = eoRand(level); if(it && it.key === "r3") it.steps[0].tpl = "numbers from 1 to @0@: win with 1 to @1@"; return it; };
  /* ---------- A, B, C, D ---------- */
  const wWay = (level, i, o, used) => i % 3 === 2 && li_(level) >= 2 ? PQ1(used, [eoPlan], level, "A") : PQR(used, [i % 2 ? eoWord : eoWay], level, "A");
  const wExp = (level, i, o, used) => PQ1(used, { sweet:[eoExp], mild:[eoExp, eoGoes], medium:[eoExp, eoGoes], spicy:[eoGoes, eoExp] }[level], level, "B");
  const wObs = (level, i, o, used) => PQ1(used, { sweet:[eoObs], mild:[eoObs, eoGap], medium:[eoObs, eoGap], spicy:[eoObs, eoGap] }[level], level, "C");
  const wTog = (level, i, o, used) => PQ1(used, { sweet:[eoTrW], mild:[eoTog, eoTrW], medium:[eoTog, eoTrW], spicy:[eoTog, eoTrW] }[level], level, "D");
  /* ---------- E: watch it settle ---------- */
  const SET4 = [["coin", "A coin is flipped", "H means heads", "heads", "H", "T", [.5]], ["cup", "A paper cup is dropped", "S means that it landed on its side", "on its side", "S", "–", [.6, .65, .7, .75]], ["cap", "A bottle cap is dropped", "U means that it landed top up", "top up", "U", "–", [.55, .6, .65]], ["shot", "Kai throws paper balls at a bin", "I means in", "in", "I", "–", [.35, .4, .45, .3]]];
  function wSet(level, i, o, used){
    const li = li_(level), z = uq(used, () => pick(li === 0 ? SET4.slice(0, 2) : SET4), y => "E" + y[0]), CK = [[5, 10, 20], [10, 20, 40], [10, 20, 40, 50], [10, 20, 30, 40, 50]][li], N = CK[CK.length - 1], p = pick(z[6]); let R, P, t = 0;
    do { R = upTo(N).map(() => Math.random() < p ? z[4] : z[5]); P = CK.map(n => [n, R.slice(0, n).filter(x => x === z[4]).length]); } while((++t < 4000) && (Math.abs(P[P.length - 1][1] / N - p) > .04 || Math.abs(P[0][1] / P[0][0] - p) < .12 || P.some(([, k]) => k < 1)));
    const sh = ([n, k]) => `${exact1(k / n * 100) ? "" : "≈ "}${Math.round(k / n * 100)}%`, last = P[P.length - 1];
    return DRQ("se" + z[0], { full:true, ask:`${z[1]} ${N} times. These are the results in order: ${z[2]}.`, steps:(L, key) => TENS(R, key, x => x === z[4]) + TQF([`After`, ...CK.map(n => `${n} goes`)], [[`How many ${z[3]}`, ...P.map(([, k], j) => L === 0 && j === 0 ? n_(k) : { a:n_(k) })], ["The share, as a percentage", ...P.map((y, j) => L <= 1 && j === 0 ? n_(sh(y)) : { a:n_(sh(y)) })]], key, "even") + `<div class="figRow ind">${picS(shG(P, { key, ln:last[1] / last[0], xl:"goes so far" }), .26, 150)}</div>` + QL(L <= 1 ? `Plot the shares and join them. What is the best estimate of the chance of ‘${z[3]}’? Why?` : `Plot the shares and join them. What is the best estimate of the chance of ‘${z[3]}’, and what would you do to get a better one?`, z[0] === "coin" ? `About ${sh(last).replace("≈ ", "")}, from all ${N} goes. For a fair coin we expect 50%` : `About ${sh(last).replace("≈ ", "")}, because it uses all ${N} goes${L > 1 ? ". Do a lot more goes" : ""}`, key), why:"The first few goes move the share a long way. After that, each new one moves it less." });
  }
  const exact1 = v => Math.abs(v - Math.round(v)) < 1e-9;
  /* ---------- F: fair, or biased? ---------- */
  function wFair(level, i, o, used){
    const li = li_(level); if(li >= 2 && i % 3 === 2) return PQ1(used, [eoFair], level, "F");
    const ty = uq(used, () => pick(["fair", "load", "few"]), y => "F" + y); let z; do z = fairC(level, ty); while(z.n % 6 || ty === "load" && z.tl > .001 || ty === "fair" && z.tl < .2 || ty === "few" && z.M < 4);
    const T3 = ["It looks fair", "It looks biased", "We can’t tell yet"], r = { fair:0, load:1, few:2 }[ty];
    return DRQ("fr" + z.C, { full:true, ask:`A die was rolled <b>${z.n} times</b>. Fill in what you expect from a fair die. Then decide.`, steps:(L, key) => TQF(["Face", "1", "2", "3", "4", "5", "6"], [["Expected", ...upTo(6).map(j => L === 0 && j === 0 ? n_(z.e) : { a:n_(z.e) })], ["Observed", ...z.C.map(v => n_(v))]], key, "even") + RING("What would you say?", T3, r, key) + (L >= 1 ? QL("Why?", ty === "fair" ? `Every face is near ${z.e}, and some move about` : ty === "load" ? `${z.M} is far more than ${z.e} for the ${FCN[z.a]}` : `With ${z.n} rolls we expect only ${z.e} of each, so luck is enough`, key) : ""), why:ty === "fair" ? `In ${z.n} rolls, a fair die gives ${z.M} or more ${FCS[z.a]} ${i100x(z.tl)}.` : ty === "load" ? `A fair die almost never gives one face ${z.M} times in ${z.n} rolls.` : "Roll it a lot more times before you decide." });
  }
  /* ---------- G, H, I, J, K, L ---------- */
  const wLong = (level, i, o, used) => PQ1(used, { sweet:[eoLong, eoDue], mild:[eoLong, eoDue], medium:[eoLong, eoNrW, eoDue], spicy:[eoLong, eoFar, eoNrW] }[level], level, "G");
  const wRand = (level, i, o, used) => PQ1(used, { sweet:[eoRand, eoTap], mild:[eoRand, eoTap], medium:[eoRnW, eoZero, eoTap], spicy:[eoRnW, eoCls, eoZero] }[level], level, "H");
  const wNext = (level, i, o, used) => PQ1(used, { sweet:[mxHid], mild:[mxHid], medium:[eoNext, mxHid], spicy:[eoNext, mxHid] }[level], level, "I");
  const wStall = (level, i, o, used) => PQ1(used, { sweet:[mxStall], mild:[mxStall], medium:[mxStall, mxJudge], spicy:[mxStall, mxJudge] }[level], level, "J");
  const wMis = (level, i, o, used) => PQ1(used, [eoMis], level, "K", { full:true });
  const wAsn = (level, i, o, used) => PQR(used, [eoAsn], lwL(level), "L", { full:true });
  /* ---------- M: a recording sheet for something you drop ---------- */
  const GRD = (n, c) => `<div class="bx20 ind ${c || ""}">${upTo(n).map(j => `<span>${(j + 1) % 10 ? "" : j + 1}</span>`).join("")}</div>`;
  const wDrop = PAGE("M", () => DRQ("dr", { full:true, cc:"wsPg", ask:"<b>Drop it.</b> How likely is each way that it can land? You need something that isn’t a coin or a die: a paper cup, a bottle cap or a building brick.", steps:(L, key) => key ? DIFF("Check that the counts add up to 50, and that the three shares make 100%.") : p2L(["We are dropping:", "The way we are watching:"]) + p2L(["Our guess for its chance:", "We drop it from:"]) + HD("Drop it 50 times, the same way each time. Write ✓ if it lands your way, and ✗ if it doesn’t.") + GRD(50, "lo") + BLT(["After", "10 drops", "20 drops", "30 drops", "40 drops", "50 drops"], [["How many ✓"], ["The share"]]) + `<div class="figRow ind">${picS(shG([10, 20, 30, 40, 50].map(n => [n, 0]), { xl:"drops so far" }), .26, 150)}</div>` + BLT(["", "How many ✓", "How many drops", "The share"], [["Our group"], ["The whole class"]]) + p2L(["The best estimate of the chance:", "Was our guess close?"]), why:"" }));
  /* ---------- N: a paper die that isn't fair ---------- */
  const NETD = () => { const f = 92, x0 = 40, y0 = 26, F = [[1, 0, 1], [2, 1, 1], [6, 2, 1], [5, 3, 1], [3, 1, 0], [4, 1, 2]], PIP = { 1:[[0, 0]], 2:[[-1, -1], [1, 1]], 3:[[-1, -1], [0, 0], [1, 1]], 4:[[-1, -1], [1, -1], [-1, 1], [1, 1]], 5:[[-1, -1], [1, -1], [0, 0], [-1, 1], [1, 1]], 6:[[-1, -1], [1, -1], [-1, 0], [1, 0], [-1, 1], [1, 1]] }; let s = "";
    const X = c => x0 + c * f, Y = r => y0 + r * f, t = 17, tab = (x, y, dx, dy, nx, ny) => `<path d="M${x} ${y}l${f1n(dx * .14 + nx * t)} ${f1n(dy * .14 + ny * t)}l${f1n(dx * .72)} ${f1n(dy * .72)}L${f1n(x + dx)} ${f1n(y + dy)}" fill="#f8fafc" stroke="#475569" stroke-width="1.8"/>`;
    s += tab(X(0), Y(1), f, 0, 0, -1) + tab(X(0), Y(2), f, 0, 0, 1) + tab(X(2), Y(1), f, 0, 0, -1) + tab(X(2), Y(2), f, 0, 0, 1) + tab(X(0), Y(1), 0, f, -1, 0) + tab(X(1), Y(0), f, 0, 0, -1) + tab(X(1), Y(3), f, 0, 0, 1);
    F.forEach(([n, c, r]) => { s += `<rect x="${X(c)}" y="${Y(r)}" width="${f}" height="${f}" fill="#fff" stroke="${COLF.ink}" stroke-width="2.4"/>`; PIP[n].forEach(([a, b]) => { s += `<circle cx="${X(c) + f / 2 + a * 24}" cy="${Y(r) + f / 2 + b * 24}" r="7.5" fill="${COLF.ink}"/>`; }); });
    return svgQ(x0 + 4 * f + 8, y0 + 3 * f + 24, s, "netD", "A net of a die, with tabs to glue"); };
  const wNetA = PAGE("N1", () => DRQ("n1", { full:true, cc:"wsPg", ask:"<b>Make a biased die.</b> Can another group find out what you did?", fig:() => picS(NETD(), .38, 158), steps:(L, key) => key ? DIFF("The face opposite the weight should come up most often.") : `<ol class="stp4"><li>Print this page on card if you can. Cut around the outside, and fold on every line. The tabs go inside.</li><li>Tape a coin or a lump of modelling clay to the <b>inside</b> of one face. Remember which one, and don’t tell.</li><li>Glue the tabs, and let it dry.</li><li>Swap dice with another group. Use the next page to find their secret.</li></ol>` + p2L(["Our group:", "We swapped with:"]), why:"" }));
  const wNetB = PAGE("N2", () => DRQ("n2", { full:true, cc:"wsPg", ask:"<b>Test the die.</b> Roll it 60 times on a flat table, and tally every roll.", steps:(L, key) => key ? row(WD0("Expected, if it’s fair:"), gK("60 ÷ 6 = 10"), `<span class="wd">for each face</span>`) + DIFF("Check that the observed row adds up to 60.") : BLT(["Face", "1", "2", "3", "4", "5", "6"], [["Tally"], ["Observed"], ["Expected, if it’s fair"], ["Observed share"]], "tall f7") + HD("Which face came up the most? How many more is that than you expected?") + wls(1) + RING("What do you say?", ["It looks fair", "It looks biased", "We can’t tell yet"], 0, false) + HD("Which face do you think has the weight behind it? Why? (Think about which face ends up underneath.)") + wls(2) + HD("Now ask the group that made it. Were you right? What would 600 rolls tell you that 60 can’t?") + wls(2), why:"" }));
  const wNet = (level, i, o, used) => (i % 2 ? wNetB(level, i, o, used) || wNetA(level, i, o, used) : wNetA(level, i, o, used) || wNetB(level, i, o, used));
  /* ---------- O: a random number machine ---------- */
  const wMac = PAGE("O", () => DRQ("mc", { full:true, cc:"wsPg", ask:`<b>A random number machine.</b> ${rnt(1, 10)} on a scientific calculator gives a whole number from 1 to 10, and every number is equally likely. Press = for the next one.`, steps:(L, key) => key ? DIFF("Expected wins = chance × goes. Check that the class row adds up every group.") : p2L(["Our event (rain, a goal, a win…):", "The chance that we want:"]) + p2L(["The numbers that mean yes:", "Yes we expect in 50 goes:"]) + HD("Do 50 goes. Write the number in each box, and ring it if it means yes.") + GRD(50) + BLT(["After", "10 goes", "20 goes", "30 goes", "40 goes", "50 goes"], [["How many yes"], ["The share"]]) + BLT(["", "How many yes", "How many goes", "Observed share", "Expected share"], [["Our group"], ["The whole class"]]) + HD("Which one is nearer to what we expected: our group, or the class? Say why.") + wls(2) + p2L(["Our longest run of yes:", "Our longest run of no:"]), why:"" }));
  /* ---------- P: fluency ---------- */
  const FLC = [["A die, 60 rolls: how many sixes do we expect?", 10], ["A die, 30 rolls: how many threes do we expect?", 5], ["A die, 120 rolls: how many ones do we expect?", 20], ["A coin, 50 flips: how many heads do we expect?", 25], ["A coin, 18 flips: how many tails do we expect?", 9], ["A die, 24 rolls: how many fives do we expect?", 4]], FLO = [["Worked out before you try it: expected or observed?", "expected"], ["Counted after you try it: expected or observed?", "observed"], ["Which is a better estimate: 10 goes or 200?", "200 goes"], ["Does a coin remember its last flip?", "no"], ["A die that gives too many sixes is…?", "biased"], ["A die with six equally likely faces is…?", "fair"]];
  function wFlu(level, i, o, used){
    const li = li_(level), one = (k, L) => uq(used, () => pick(L), y => "P" + k + y), A = one("a", FLC), B = one("b", FLO), [k, N] = one("c", [[7, 10], [13, 20], [9, 25], [31, 50], [18, 40], [12, 30], [45, 60], [33, 100]]), [p, M] = one("d", [[.3, 20], [.25, 40], [.6, 50], [.15, 200], [.4, 30], [.05, 100], [.7, 80], [.35, 60]]), [a, b, c, d] = one("e", [[6, 10, 9, 20], [13, 20, 17, 30], [4, 10, 11, 40], [21, 50, 24, 50], [7, 25, 18, 75]]), [w, h] = one("f", [[3, 10], [7, 20], [1, 4], [2, 5], [9, 20], [4, 10]]), [e, g] = one("g", [[10, 14], [25, 22], [20, 27], [30, 26], [15, 9]]), hi = one("h", [5, 9, 10, 12, 20]);
    const Q = [[A[0], A[1]], [`${k} wins in ${N} goes: the observed chance?`, cntF(k, N)], [`Chance ${li >= 2 ? pcT(ratD(p)) : vs(p)}, ${M} goes: how many wins do we expect?`, r6(p * M)], [`${a} of ${b}, then ${c} of ${d}: altogether?`, `${a + c} of ${b + d}`], [`${rnt(1, h)}, win with 1 to ${w}: the chance?`, cntF(w, h)], [`Expected ${e}, observed ${g}: the difference?`, Math.abs(e - g)], [`${rnt(0, hi)}: how many different numbers?`, hi + 1], [B[0], B[1]]].map(q => [String(q[0]).replace("to 1:", "only 1:").replace("with 1 to 1", "with 1"), q[1]]);
    return DRQ("fl" + [A, B, k, p, a, w, e, hi], { full:true, cc:"wsFlu", ask:"Quick ones.", steps:(L, key) => PARTS(Q, key), why:"" });
  }
  const ratD = v => rat(Math.round(v * 100), 100);
  const PQ1 = (used, L, ...r) => qzQ(used, L, ...r), PQR = (used, L, ...r) => qzR(used, L, ...r);

  /* ---------- the page ---------- */
  const TYPES = [
    T_("A", "#1d4ed8", "#eff6ff", 2, "Count it, or try it?", "Which way, which word, and which plan.", "a die, or a paper cup?", "Equally likely? Then count.", SAFE(wWay), { max:9 }),
    T_("B", "#15803d", "#f0fdf4", 2, "What do we expect?", "How many wins, how many goes, or what chance.", "a die, 30 rolls: about 5 sixes", "The chance, of all the goes.", SAFE(wExp), { max:12 }),
    T_("C", "#b45309", "#fffbeb", 2, "What did we get?", "The observed chance from a table of results.", "13 of 20 on its side", "How often it happened, out of every go.", SAFE(wObs), { max:12 }),
    T_("D", "#0e7490", "#ecfeff", 2, "Put everyone together", "One estimate from every group, and which result to trust.", "8 of 10 and 31 of 50: 39 of 60", "Every drop counts the same.", SAFE(wTog), { max:12 }),
    T_("E", "#0369a1", "#f0f9ff", 1, "Watch it settle", "Results in order, the share so far, and a line to plot.", "after 10, 20, 40", "The early ones move it most.", SAFE(wSet), { max:4 }),
    T_("F", "#dc2626", "#fef2f2", 1, "Fair or biased?", "The expected row, the observed row, and a decision.", "60 rolls and 27 fours?", "Could luck do that?", SAFE(wFair), { max:6 }),
    T_("G", "#6d28d9", "#faf5ff", 2, "Fewer goes, or more?", "Win zones, runs of luck, and which share is nearer.", "exactly half heads: 10 flips or 100?", "More goes, nearer to what we expect.", SAFE(wLong), { max:12 }),
    T_("H", "#0f766e", "#f0fdfa", 2, "Random numbers", "Set a calculator to match a chance, and ring the wins.", "RanInt#(1, 10): win with 1 to 3", "How many numbers, and how many win?", SAFE(wRand), { max:12 }),
    T_("I", "#be185d", "#fdf2f8", 2, "Use a result", "What to expect next, and what a hidden spinner looks like.", "26 of 40, so about 65 of 100", "About, not exactly.", SAFE(wNext), { max:12 }),
    T_("J", "#7c3aed", "#f5f3ff", 1, "A stall at the fair", "Expected winners, and the money that they cost.", "80 goes, a chance of ¼, $5 prizes", "What do we expect, and can we afford it?", SAFE(wStall), { max:8 }),
    T_("K", "#dc2626", "#fef2f2", 1, "Spot the mistake", "Somebody’s claim to put right.", "“Three ways to land, so it’s ⅓”", "What went wrong?", SAFE(wMis), { max:8 }),
    T_("L", "#0f766e", "#f0fdfa", 1, "Always, sometimes or never?", "Statements to test with a coin or a die.", "“1,000 flips give 500 heads”", "Can you find one that breaks it?", SAFE(wAsn), { max:4 }),
    T_("M", "#0369a1", "#f0f9ff", 1, "Record: drop it", "A page for 50 drops, the share so far, and the class.", "a cup, a cap or a brick", "Try it, and write down every one.", SAFE(wDrop), { max:1, off:true, tag:"experiment", tagCls:"extra" }),
    T_("N", "#c2410c", "#fff7ed", 2, "Record: a biased die", "A net to cut out and weight, then a page to test it.", "scissors, glue, a coin", "Can they find your secret?", SAFE(wNet), { max:2, off:true, tag:"experiment", tagCls:"extra" }),
    T_("O", "#15803d", "#f0fdf4", 1, "Record: random numbers", "A page for 50 goes on a calculator.", "a scientific calculator", "Expect first, then try.", SAFE(wMac), { max:1, off:true, tag:"experiment", tagCls:"extra" }),
    T_("P", "#475569", "#f8fafc", 1, "Fluency", "Eight quick ones from the whole page.", "0.3 of 20 goes: 6 wins", "Quick ones.", SAFE(wFlu), { max:5, off:true, tag:"extra", tagCls:"extra" })
  ];
  TYPES.forEach(z => { const h = z.head(), x = z.ex(); z.ex = () => `<span>${FRZ(x)}</span>`; z.head = () => FRZ(h); z.desc = FRZ(z.desc); });
  function example(o){
    OPTS = o; if(!"ABCDEFGHIJKL".split("").some(onT)) return "";
    return exS("", "a die is rolled 30 times, and there are 7 sixes. Is that what you expect?", [["Expected", `${FR(1, 6)} of 30 = 5`, "one face of six, and they are equally likely"], ["Observed", `7 sixes: ${FR(7, 30)}`, "what happened this time"], ["Compare", "7 and 5 are close", "a fair die moves about like that, so there’s no reason to think it’s biased"]]);
  }
  startPage({ title:"Expected and Observed", paper:"Expected and Observed", code:() => "Stage 4 · MA4\u2011PRO\u2011C\u201101",
    types:TYPES, levels:LV_(["one step, with counts", "fractions, and tables with a gap", "decimals and percentages, and groups of different sizes", "work backwards, judge and explain"]), example,
    yourTurn:turnOn([["A", "Write one chance that you can count and one that you have to try."], ["B", "Choose a chance and a number of goes. How many wins do you expect?"], ["CD", "Make up results for three groups. What is the best estimate?"], ["EG", "Sketch the share of heads for 200 flips of a coin. Why does it look like that?"], ["F", "Write six results for 60 rolls that would make you say ‘biased’."], ["H", "Set a random number machine for the chance of rain tomorrow."], ["M", "What would change if you dropped it from higher up? Write a prediction."], ["N", "How could you make a spinner biased? Draw it."], ["O", "Write an event that would need numbers from 1 to 6, and say which ones mean yes."], ["IJ", "Design a stall: the chance, the price and the prize. Does it make money?"]], ["Which question did you check in a second way? Say how.", "Write a question like one of these for a friend, and its answer."]),
    api:{} });
