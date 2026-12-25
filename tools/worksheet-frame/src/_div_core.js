  /* =====================================================================
     DIRECT AND INVERSE VARIATION: THE WORKSHEET'S BANK (built file: do not edit)
     Written by tools/variation-quiz/build.py: the teaching tools' engines, cut from their tool-shell sources and
     wrapped; the quizzes' question makers; then the linear family's ws/common.js, the Linear Path family's ws/pcom.js, two colours of the Non-linear Path family's and ws/div.js.
     Change a tool's maths or these files, then re-run build.py and tools/worksheet-frame/rebuild.py . direct-and-inverse-variation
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
const SETQ = { pred:false, what:true, tryi:false, form:"frac", lvl:"b" };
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
ENG.sg = (function(HOOK){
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


  /* ================= relate/grow.js: relationships that add and relationships that multiply (shared by the Linear and Non-linear series) =================
     After util.js and bits.js. A relationship is ADD(start, step) or MUL(start, multiplier): y = c + mx, y = c × aˣ. Values are worked out from the start, never from a rounded value.
       valG(r, x) its value · gT a multiplier as written (½, 1.1) · powH, powT a power as HTML or on the board · eqGH, eqGT its equation, start first (blue, then orange or purple); dec:true on a relationship keeps its multiplier a decimal (percentages)
       mulW(a) what × a does in words · sg(v) a value as written (exact when it is short, else 3 figures) with apx(v) true when that is rounded · YG(y, v) with the unit of a story
       crossN(A, B) the first whole x where B has gone past A and stays there */
  const ADD = (c, m) => ({ t:"add", c, m }), MUL = (c, a) => ({ t:"mul", c, a });
  const valG = (r, x) => r.t === "add" ? r6(r.c + r.m * x) : (v => Math.abs(v) >= 1 ? Math.round(v * 1e7) / 1e7 : +v.toPrecision(10))(r.c * Math.pow(r.a, x));
  const FRA = [[.5, "½", 1, 2], [.25, "¼", 1, 4], [.75, "¾", 3, 4], [1 / 3, "⅓", 1, 3], [2 / 3, "⅔", 2, 3], [.125, "⅛", 1, 8]], fraOf = a => FRA.find(f => Math.abs(f[0] - a) < 1e-9);
  const gT = a => { const f = fraOf(a); return f ? f[1] : vs(a, 4); }, gH = a => { const f = fraOf(a); return f ? FR(f[2], f[3]) : vs(a, 4); };
  const powH = (a, e) => `${fraOf(a) || a < 0 ? `(${gT(a)})` : vs(a, 4)}<sup>${e}</sup>`, powT = (a, e) => `${fraOf(a) || a < 0 ? `(${gT(a)})` : vs(a, 4)}^{${e}}`;
  const eqGH = (r, o) => { const col = o && o.col, S1 = t => col ? `<b class="cStart">${t}</b>` : t, S2 = t => col ? `<b class="${r.t === "add" ? "cStep" : "cTimes"}">${t}</b>` : t, x = LV("x"), y = LV("y"), M = r.t === "add" ? Math.abs(r.m) : 0;
    return `<span class="nw eqn">${y} = ` + (r.t === "add" ? (r.c === 0 ? `${r.m < 0 ? MINUS : ""}${S2(M === 1 ? "" : vs(M, 4))}${x}` : `${S1(vs(r.c, 4))} ${r.m < 0 ? MINUS : "+"} ${S2(M === 1 ? "" : vs(M, 4))}${x}`) : `${r.c === 1 ? "" : `${S1(vs(r.c, 4))} × `}${S2(fraOf(r.a) && !r.dec ? `(${gT(r.a)})` : vs(r.a, 4))}<sup>${x}</sup>`) + `</span>`; };
  const eqGT = r => { const M = r.t === "add" ? Math.abs(r.m) : 0; return "~y~ = " + (r.t === "add" ? (r.c === 0 ? `${r.m < 0 ? MINUS : ""}${M === 1 ? "" : vs(M, 4)}~x~` : `${vs(r.c, 4)} ${r.m < 0 ? MINUS : "+"} ${M === 1 ? "" : vs(M, 4)}~x~`) : `${r.c === 1 ? "" : `${vs(r.c, 4)} × `}${fraOf(r.a) && !r.dec ? `(${gT(r.a)})` : vs(r.a, 4)}~^{x}~`); };
  const pctOf = a => r6(Math.abs(a - 1) * 100), mulW = a => a === 2 ? "doubles" : a === 3 ? "is multiplied by 3" : a === .5 ? "halves" : a > 1 ? `goes up ${vs(pctOf(a))}%` : `goes down ${vs(pctOf(a))}%`;
  /* the new part of a bar, compared with what was there: "as much again", "half as much again", "10% of what was there" */
  const partW = a => a === 2 ? "as much again" : a === 3 ? "twice as much again" : a === 1.5 ? "half as much again" : `${vs(pctOf(a))}% of what was there`;
  const sgDp = v => { const a = Math.abs(v); if(a < 1e-12) return 0; if(a < 1000 && isInt(r6(a * 1000))) return 3; if(a >= 100) return 0; return Math.max(0, 2 - Math.floor(Math.log10(a))); };
  const sg = v => vs(v, sgDp(v)), apx = v => Math.abs(+v.toFixed(sgDp(v)) - v) > 1e-7 * Math.max(1, Math.abs(v));
  const YG = (y, v) => y.$ ? money(y.r ? Math.round(v) : v) : y.dp != null ? vs(v, y.dp) + (y.s ? (y.s === "%" ? "%" : " " + y.s) : "") : sg(v) + (y.s ? (y.s === "%" ? "%" : " " + y.s) : ""), YN = (y, v) => y.$ ? money(y.r ? Math.round(v) : v) : y.dp != null ? vs(v, y.dp) : sg(v);
  const crossN = (A, B, top) => { for(let n = 1; n <= (top || 400); n++) if(valG(B, n) > valG(A, n) + 1e-9 && valG(B, n - 1) <= valG(A, n - 1) + 1e-9 && valG(B, n + 1) > valG(A, n + 1)) return n; return null; };


  /* ================= relate/kinds.js: the five kinds of relationship, and where each one turns up (shared by the Linear and Non-linear series) =================
     After util.js, bits.js and grow.js. A kind is named by what stays the same: y ÷ x, the step, the change in the step, the multiplier, or the product.
       KINDS  id, name, same (what stays the same), test (how to check), c and b its colours, f the shape of its small graph · kindBy(id)
       DECK   story cards from other subjects (one for each kind in each subject) · MINE the same relationships in the tools on this site (tool: where)
              { k kind, sub subject or strand, t name, say the story, x, y { n the quantity, $ money, s the unit after a number }, xs, ys the first numbers, eq the equation as HTML, w what stays the same in this story's words }
       kMini(id) the small graph of a kind · numsMini(card) the card's own numbers as a graph · whatSame(xs, ys) → the kind of a list of numbers, or null · proofH(card, kind) the check for a kind, worked with the card's numbers
     Made-up numbers are made up. Facts used: the air is on average about 6.5 °C colder for each km up (Penn State METEO 3), here about 6; an octave doubles the number of vibrations (A is 110, 220, 440, 880 a second);
     the half-life of iodine-131 is about 8 days (ANSTO) and of carbon-14 about 5700 years; wavelength × frequency = speed (NESA Science 7–10 Data Book); a ball falls about 5t² m in t seconds.
     **Add a card here and it appears in the sorting deck and on the wall.** */
  const KINDS = [
    { id:"every", name:"For every", eq:"y = mx", same:"y ÷ x", test:"y ÷ x is always the same", dbl:"Double x, and y doubles.", c:"#0f766e", b:"#ccfbf1", f:x => x, tool:"/interactive-tools/stage-5/algebra/start-and-step/?tab=1" },
    { id:"start", name:"A start and a step", eq:"y = c + mx", same:"the step", test:"The step is always the same", dbl:"Double x, and y does not double: the start is there only once.", c:"#c2410c", b:"#ffedd5", f:x => .34 + .6 * x, tool:"/interactive-tools/stage-5/algebra/start-and-step/?tab=2" },
    { id:"quad", name:"Growing steps", eq:"y = kx²", same:"the change in the step", test:"The change in the step is always the same", dbl:"Double x, and y is 4 times as big.", c:"#854d0e", b:"#fef3c7", f:x => x * x, tool:"/interactive-tools/stage-5/algebra/growing-steps/" },
    { id:"mul", name:"Multiply", eq:"y = c × aˣ", same:"the multiplier", test:"The multiplier is always the same", dbl:"Add 1 to x, and y is multiplied.", c:"#6d28d9", b:"#ede9fe", f:x => .06 * Math.pow(16, x), tool:"/interactive-tools/stage-5/algebra/add-or-multiply/" },
    { id:"share", name:"Share", eq:"y = k ÷ x", same:"x × y", test:"x × y is always the same", dbl:"Double x, and y is half as big.", c:"#0369a1", b:"#e0f2fe", f:x => .13 / x, path:true }
  ];
  const kindBy = id => KINDS.find(k => k.id === id);
  const kE = t => `<span class="nw eqn">${t}</span>`, kX = LV("x"), kY = LV("y"), kF = (n, d) => `<span class="fr"><span class="fn">${n}</span><span class="fd">${d}</span></span>`;
  const C_ = (k, sub, t, say, x, y, xs, ys, eq, w) => ({ k, sub, t, say, x, y, xs, ys, eq:kE(`${kY} = ${eq}`), w });
  const X4 = [0, 1, 2, 3], X1 = [1, 2, 3, 4];
  const DECK = [
    C_("every", "Science", "A resistor", "A resistor needs 5 volts for every amp of current.", { n:"current (amps)" }, { n:"voltage", s:"V" }, X4, [0, 5, 10, 15], `5${kX}`, "It is always 5 volts for every amp."),
    C_("start", "Science", "A candle", "A candle is 12 cm tall. It burns down 2 cm every hour.", { n:"time (hours)" }, { n:"height", s:"cm" }, X4, [12, 10, 8, 6], `12 ${MINUS} 2${kX}`, "It loses the same 2 cm every hour."),
    C_("quad", "Science", "A falling ball", "Let go of a ball. It falls about 5 m in the first second, and it keeps getting faster.", { n:"time (seconds)" }, { n:"distance fallen", s:"m" }, X4, [0, 5, 20, 45], `5${kX}<sup>2</sup>`, "Each second it falls 10 m further than in the second before."),
    C_("mul", "Science", "A medical isotope", "Iodine-131 is used in hospitals. About every 8 days, half of what is left is gone.", { n:"8-day periods" }, { n:"amount left", s:"mg" }, X4, [80, 40, 20, 10], `80 × (½)<sup>${kX}</sup>`, "Every 8 days, what is left is multiplied by ½."),
    C_("share", "Science", "Ripples", "Ripples cross a pond at 12 cm a second. More ripples each second means they are closer together.", { n:"ripples a second" }, { n:"distance between them", s:"cm" }, X1, [12, 6, 4, 3], kF(12, kX), "How many × how far apart is always 12 cm a second."),
    C_("every", "Geography", "A map", "On a map, every centimetre stands for 2 km on the ground.", { n:"on the map (cm)" }, { n:"on the ground", s:"km" }, X4, [0, 2, 4, 6], `2${kX}`, "It is always 2 km for every centimetre."),
    C_("start", "Geography", "Up a mountain", "It is 18 °C at the bottom of a mountain. The air is about 6 °C colder for every kilometre up.", { n:"kilometres up" }, { n:"temperature", s:"°C" }, X4, [18, 12, 6, 0], `18 ${MINUS} 6${kX}`, "It loses the same 6 °C every kilometre."),
    C_("quad", "Geography", "Land on a map", "On a map, every centimetre stands for 2 km. Draw a square on the map. How much land is inside it?", { n:"side of the square (cm)" }, { n:"area of land", s:"km²" }, X4, [0, 4, 16, 36], `4${kX}<sup>2</sup>`, "Each centimetre wider adds 8 km² more than the last one did."),
    C_("mul", "Geography", "A growing town", "A town has 1000 people. Every 10 years there are 20% more.", { n:"decades" }, { n:"people" }, X4, [1000, 1200, 1440, 1728], `1000 × 1.2<sup>${kX}</sup>`, "Every 10 years the number is multiplied by 1.2."),
    C_("share", "Geography", "How crowded?", "600 people live on an island. How crowded would it be if the island were bigger or smaller?", { n:"area (km²)" }, { n:"people in each km²" }, X1, [600, 300, 200, 150], kF(600, kX), "Area × people in each km² is always 600 people."),
    C_("every", "PDHPE", "A steady run", "A runner goes 4 metres every second.", { n:"time (seconds)" }, { n:"distance", s:"m" }, X4, [0, 4, 8, 12], `4${kX}`, "It is always 4 metres for every second."),
    C_("start", "PDHPE", "Getting fitter", "You start by running for 10 minutes a day. Every week you make it 5 minutes longer.", { n:"weeks" }, { n:"running", s:"min" }, X4, [10, 15, 20, 25], `10 + 5${kX}`, "It goes up by the same 5 minutes every week."),
    C_("quad", "PDHPE", "Everyone plays everyone", "In a competition, every team plays every other team once.", { n:"teams" }, { n:"games" }, X1, [0, 1, 3, 6], `½${kX}(${kX} ${MINUS} 1)`, "Each new team adds 1 more game than the last new team did."),
    C_("mul", "PDHPE", "A knock-out", "64 players enter a knock-out. Half of them go out in every round.", { n:"rounds played" }, { n:"players left" }, X4, [64, 32, 16, 8], `64 × (½)<sup>${kX}</sup>`, "Every round, the number left is multiplied by ½."),
    C_("share", "PDHPE", "A bike ride", "You ride 24 km. The faster you go, the less time it takes.", { n:"speed (km/h)" }, { n:"time", s:"h" }, [6, 8, 12, 24], [4, 3, 2, 1], kF(24, kX), "Speed × time is always 24 km."),
    C_("every", "Technology", "A recipe", "A recipe needs 60 g of flour for every serve.", { n:"serves" }, { n:"flour", s:"g" }, X4, [0, 60, 120, 180], `60${kX}`, "It is always 60 g for every serve."),
    C_("start", "Technology", "Printing T-shirts", "It costs $20 to set up the printer, then $6 for every T-shirt.", { n:"T-shirts" }, { n:"cost", $:1 }, X4, [20, 26, 32, 38], `20 + 6${kX}`, "Every T-shirt adds the same $6."),
    C_("quad", "Technology", "A square courtyard", "You pave a square courtyard with square tiles.", { n:"tiles wide" }, { n:"tiles in all" }, X4, [0, 1, 4, 9], `${kX}<sup>2</sup>`, "Each border needs 2 more tiles than the one before."),
    C_("mul", "Technology", "Folding paper", "Fold a sheet of paper in half. Fold it again, and again. How many layers are there?", { n:"folds" }, { n:"layers" }, X4, [1, 2, 4, 8], `2<sup>${kX}</sup>`, "Every fold multiplies the layers by 2."),
    C_("share", "Technology", "Bike gears", "The front gear of a bike has 48 teeth. A smaller back gear makes the back wheel turn more times.", { n:"teeth on the back gear" }, { n:"back wheel turns" }, [12, 16, 24, 32], [4, 3, 2, 1.5], kF(48, kX), "Teeth × turns is always 48."),
    C_("every", "Commerce", "A casual job", "A casual job pays $25 an hour.", { n:"hours" }, { n:"pay", $:1 }, X4, [0, 25, 50, 75], `25${kX}`, "It is always $25 for every hour."),
    C_("start", "Commerce", "A taxi", "A taxi costs $5 to get in, then $2 for every kilometre.", { n:"distance (km)" }, { n:"cost", $:1 }, X4, [5, 7, 9, 11], `5 + 2${kX}`, "Every kilometre adds the same $2."),
    C_("quad", "Commerce", "A cake stall", "At $1 you would sell 36 cakes. Every dollar more on the price, and you sell 4 fewer. How much money do you take?", { n:"price ($)" }, { n:"money taken", $:1 }, X1, [36, 64, 84, 96], `40${kX} ${MINUS} 4${kX}<sup>2</sup>`, "Each dollar on the price brings in $8 less than the last one did."),
    C_("mul", "Commerce", "Savings", "You put $500 in a savings account that grows by 10% every year.", { n:"years" }, { n:"savings", $:1 }, X4, [500, 550, 605, 665.5], `500 × 1.1<sup>${kX}</sup>`, "Every year the savings are multiplied by 1.1."),
    C_("share", "Commerce", "A holiday house", "A holiday house costs $1200. Friends share the cost equally.", { n:"friends" }, { n:"each one pays", $:1 }, X1, [1200, 600, 400, 300], kF("$1200", kX), "Friends × what each one pays is always $1200."),
    C_("every", "Creative arts", "A song", "A song has 90 beats every minute.", { n:"minutes" }, { n:"beats" }, X4, [0, 90, 180, 270], `90${kX}`, "It is always 90 beats for every minute."),
    C_("start", "Creative arts", "Hanging pictures", "You leave 30 cm at the end of a wall. Then every picture takes up 50 cm.", { n:"pictures" }, { n:"wall used", s:"cm" }, X4, [30, 80, 130, 180], `30 + 50${kX}`, "Every picture adds the same 50 cm."),
    C_("quad", "Creative arts", "A bigger poster", "A small poster uses 3 mL of ink. Make it twice as wide and twice as high, then 3 times, then 4 times.", { n:"times as wide and high" }, { n:"ink", s:"mL" }, X1, [3, 12, 27, 48], `3${kX}<sup>2</sup>`, "Each time, it needs 6 mL more extra ink than the time before."),
    C_("mul", "Creative arts", "Up an octave", "A low A is 110 vibrations a second. Every octave higher, there are twice as many.", { n:"octaves up" }, { n:"vibrations a second" }, X4, [110, 220, 440, 880], `110 × 2<sup>${kX}</sup>`, "Every octave multiplies the vibrations by 2."),
    C_("share", "Creative arts", "A guitar string", "Press a guitar string so that only part of it moves. A shorter string vibrates faster.", { n:"length that moves (cm)" }, { n:"vibrations a second" }, [15, 20, 30, 60], [800, 600, 400, 200], kF("12\u202F000", kX), "Length × vibrations is always 12\u202F000."),
    C_("every", "English and History", "A timeline", "On a timeline, every centimetre stands for 50 years.", { n:"length (cm)" }, { n:"time", s:"years" }, X4, [0, 50, 100, 150], `50${kX}`, "It is always 50 years for every centimetre."),
    C_("start", "English and History", "Reading a novel", "A novel has 240 pages. You read 30 pages every night.", { n:"nights" }, { n:"pages left" }, X4, [240, 210, 180, 150], `240 ${MINUS} 30${kX}`, "It loses the same 30 pages every night."),
    C_("quad", "English and History", "Letters", "In a group, every student writes a letter to every other student.", { n:"students" }, { n:"letters" }, X1, [0, 2, 6, 12], `${kX}(${kX} ${MINUS} 1)`, "Each new student adds 2 more letters than the last new student did."),
    C_("mul", "English and History", "Your family tree", "You have 2 parents. Each of them has 2 parents, and so on.", { n:"generations back" }, { n:"people in that generation" }, X1, [2, 4, 8, 16], `2<sup>${kX}</sup>`, "Every generation back, the number is multiplied by 2."),
    C_("share", "English and History", "Typing an essay", "You have 1200 words to type. The faster you type, the less time it takes.", { n:"words a minute" }, { n:"time", s:"min" }, [10, 20, 30, 40], [120, 60, 40, 30], kF(1200, kX), "Words a minute × minutes is always 1200 words.")
  ];
  const M_ = (k, sub, t, url, say, x, y, xs, ys, eq, w) => Object.assign(C_(k, sub, t, say, x, y, xs, ys, eq, w), { tool:"/interactive-tools/" + url }), T5 = "stage-5/algebra/", N5 = "stage-5/number/", M4 = "stage-4/measurement-space/", M5 = "stage-5/measurement-space/";
  const MINE = [
    M_("every", "Money", "Earning Money", N5 + "earning-money/", "A job pays $26 for every hour of work.", { n:"hours" }, { n:"pay", $:1 }, X4, [0, 26, 52, 78], `26${kX}`, "It is always $26 for every hour."),
    M_("start", "Money", "Commission", N5 + "commission-piecework-royalties/", "A shop pays you $200 a week, and $15 more for every phone you sell.", { n:"phones sold" }, { n:"pay", $:1 }, X4, [200, 215, 230, 245], `200 + 15${kX}`, "Every phone adds the same $15."),
    M_("start", "Money", "Simple Interest", N5 + "simple-interest/", "You invest $1000. It earns $50 every year, always on the $1000.", { n:"years" }, { n:"total", $:1 }, X4, [1000, 1050, 1100, 1150], `1000 + 50${kX}`, "Every year adds the same $50."),
    M_("mul", "Money", "Compound Interest", N5 + "compound-interest/", "You invest $1000. Every year it earns 10% of everything that is there.", { n:"years" }, { n:"total", $:1 }, X4, [1000, 1100, 1210, 1331], `1000 × 1.1<sup>${kX}</sup>`, "Every year the total is multiplied by 1.1."),
    M_("mul", "Money", "Depreciation", N5 + "compound-interest/", "A $10 000 car loses 20% of its value every year.", { n:"years" }, { n:"value", $:1 }, X4, [10000, 8000, 6400, 5120], `10\u202F000 × 0.8<sup>${kX}</sup>`, "Every year the value is multiplied by 0.8."),
    M_("every", "Number", "Unit Conversion", M4 + "unit-conversion-number-line/", "Every metre is 100 centimetres.", { n:"metres" }, { n:"centimetres" }, X4, [0, 100, 200, 300], `100${kX}`, "It is always 100 cm for every metre."),
    M_("start", "Number", "Counting Strategies", "stage-4/algebra/counting-strategies-linear/", "Start at 5 and count up by 3s.", { n:"jumps" }, { n:"number reached" }, X4, [5, 8, 11, 14], `5 + 3${kX}`, "Every jump adds the same 3."),
    M_("quad", "Number", "Times Table Chart", "stage-3/number/timestable-chart/", "Go down the diagonal of the times table chart: 1 × 1, 2 × 2, 3 × 3 …", { n:"number" }, { n:"number × itself" }, X1, [1, 4, 9, 16], `${kX}<sup>2</sup>`, "Each step along the diagonal is 2 more than the one before."),
    M_("mul", "Number", "The Powers Ladder", N5 + "powers-ladder/", "Go up the ladder of powers: every rung is 10 times the one below.", { n:"index" }, { n:"power of 10" }, X4, [1, 10, 100, 1000], `10<sup>${kX}</sup>`, "Every rung multiplies by 10."),
    M_("every", "Algebra", "Walk the Graph", T5 + "walk-the-graph/", "Someone walks away from the door at 2 metres every second.", { n:"time (seconds)" }, { n:"distance", s:"m" }, X4, [0, 2, 4, 6], `2${kX}`, "It is always 2 metres for every second."),
    M_("start", "Algebra", "Visual Patterns", "stage-4/algebra/visual-patterns/", "Make a row of squares from matchsticks. Each new square needs 3 more.", { n:"squares" }, { n:"matchsticks" }, X1, [4, 7, 10, 13], `1 + 3${kX}`, "Every new square adds the same 3."),
    M_("quad", "Algebra", "Growing Steps", T5 + "growing-steps/", "Grow a square of tiles, one border at a time.", { n:"tiles wide" }, { n:"tiles" }, X4, [0, 1, 4, 9], `${kX}<sup>2</sup>`, "Each border needs 2 more tiles than the one before."),
    M_("mul", "Algebra", "Outbreak", T5 + "outbreak/", "Every day, each person who has it passes it on to 1 more.", { n:"days" }, { n:"people" }, X4, [1, 2, 4, 8], `2<sup>${kX}</sup>`, "Every day the number is multiplied by 2."),
    M_("share", "Algebra", "Variation (this tool)", T5 + "same-graph-different-story/?tab=4", "A garden bed has an area of 24 m². Make it wider, and it gets shorter.", { n:"width (m)" }, { n:"length", s:"m" }, X1, [24, 12, 8, 6], kF(24, kX), "Width × length is always 24 m²."),
    M_("every", "Measurement", "Circumference", M4 + "circumference-of-a-circle/", "Every circle is about 3.14 times as far around as it is across.", { n:"diameter (cm)" }, { n:"around", s:"cm" }, X4, [0, 3.14, 6.28, 9.42], `3.14${kX}`, "Around ÷ across is always π, about 3.14."),
    M_("quad", "Measurement", "Area of a Circle", M4 + "area-of-a-circle/", "Make the radius of a circle longer, one centimetre at a time. Use π ≈ 3.14.", { n:"radius (cm)" }, { n:"area", s:"cm²" }, X4, [0, 3.14, 12.56, 28.26], `3.14${kX}<sup>2</sup>`, "Each centimetre adds 6.28 cm² more than the last one did."),
    M_("quad", "Measurement", "Same Shape, Any Size", M5 + "same-shape-any-size/", "Enlarge a photo with an area of 6 cm². Make its sides 2, 3, then 4 times as long.", { n:"scale factor" }, { n:"area", s:"cm²" }, X1, [6, 24, 54, 96], `6${kX}<sup>2</sup>`, "Each time, it adds 12 cm² more than the time before."),
    M_("share", "Measurement", "Same Product", M5 + "same-product/", "Two chords cross at the same point inside a circle. Turn one: when one part gets longer, the other gets shorter.", { n:"one part (cm)" }, { n:"other part", s:"cm" }, [2, 3, 4, 6], [6, 4, 3, 2], kF(12, kX), "One part × the other part is always 12."),
    M_("start", "Data and chance", "Two Variables", "stage-5/statistics-probability/two-variables/", "A line of best fit through some data goes up 2 for every 1 across, from 10.", { n:"first variable" }, { n:"second variable" }, X4, [10, 12, 14, 16], `10 + 2${kX}`, "The line goes up the same 2 every time."),
    M_("mul", "Data and chance", "Coin Flip", "stage-5/statistics-probability/coin-flip/", "Flip a coin again and again. What is the chance that every flip is heads?", { n:"flips" }, { n:"chance", s:"%" }, X4, [100, 50, 25, 12.5], `100 × (½)<sup>${kX}</sup>`, "Every flip multiplies the chance by ½.")
  ];
  DECK.forEach((c, i) => { c.id = "d" + i; }); MINE.forEach((c, i) => { c.id = "m" + i; c.mine = true; });
  const SUBS = ["Science", "Geography", "PDHPE", "Technology", "Commerce", "Creative arts", "English and History"], STRANDS = ["Money", "Number", "Algebra", "Measurement", "Data and chance"];
  /* a value of a card, with its unit */
  const cv_ = (y, v) => y.$ ? money(v) : vs(v) + (y.s ? (y.s === "%" ? "%" : " " + y.s) : "");
  /* what stays the same in a list of numbers? The first test that works, strongest first */
  function whatSame(xs, ys){
    const eq = a => a.every(v => Math.abs(v - a[0]) < 1e-6 * Math.max(1, Math.abs(a[0]))), n = xs.length, dx = xs.slice(1).map((x, i) => x - xs[i]), even = eq(dx);
    const st = ys.slice(1).map((y, i) => y - ys[i]), nz = xs.map((x, i) => [x, ys[i]]).filter(p => p[0] !== 0);
    if(even && eq(st)) return Math.abs(ys[0] - st[0] / dx[0] * xs[0]) < 1e-6 && Math.abs(st[0]) > 1e-9 ? "every" : "start";
    if(!even && nz.length > 1 && eq(nz.map(p => p[1] / p[0])) && xs.every((x, i) => x !== 0 || ys[i] === 0)) return "every";
    if(n > 2 && xs.every(x => x !== 0) && eq(xs.map((x, i) => x * ys[i])) && Math.abs(ys[0]) > 1e-9) return "share";
    if(even && ys.every(y => Math.abs(y) > 1e-9) && eq(ys.slice(1).map((y, i) => y / ys[i]))) return "mul";
    if(even && n > 3 && eq(st.slice(1).map((s, i) => s - st[i]))) return "quad";
    return null;
  }
  /* the small graph of a kind */
  function kMini(id, o){
    o = o || {}; const K = kindBy(id), W = 100, H = 66, X = x => 12 + 80 * x, Y = y => 57 - 48 * y, P = []; for(let i = 0; i <= 40; i++){ const x = i / 40, y = K.f(x); if(y <= 1.0001) P.push(X(x).toFixed(1) + "," + Y(y).toFixed(1)); }
    return `<svg class="mg" viewBox="0 0 ${W} ${H}" aria-hidden="true"><path d="M12 5V57H96" fill="none" stroke="#94a3b8" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/><polyline points="${P.join(" ")}" fill="none" stroke="${K.c}" stroke-width="${o.sw || 4}" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
  }
  /* the numbers of a card as a graph: its points, and a curve through them when that is asked for */
  function numsMini(c, o){
    o = o || {}; const W = 150, H = 100, hi = Math.max(...c.ys), xh = Math.max(...c.xs), X = x => 14 + 124 * x / (xh * 1.06), Y = y => 88 - 76 * y / (hi * 1.06), K = kindBy(c.k), fx = curveOf(c); let h = `<path d="M14 6V88H144" fill="none" stroke="#94a3b8" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>`;
    if(fx && o.line !== false){ const P = []; for(let i = 0; i <= 60; i++){ const x = xh * 1.04 * i / 60; if(c.k === "share" && x < c.xs[0] * .96) continue; const y = fx(x); if(y <= hi * 1.06 && y >= -1e-9) P.push(X(x).toFixed(1) + "," + Y(y).toFixed(1)); } h += `<polyline points="${P.join(" ")}" fill="none" stroke="${K.c}" stroke-width="3" opacity=".45" stroke-linecap="round" stroke-linejoin="round"/>`; }
    c.xs.forEach((x, i) => { h += `<circle cx="${X(x).toFixed(1)}" cy="${Y(c.ys[i]).toFixed(1)}" r="4.6" fill="${o.plain ? "#334155" : K.c}"/>`; });
    return `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="The first numbers as points on a graph">${h}</svg>`;
  }
  /* the rule that goes through a card's numbers */
  function curveOf(c){
    const [x0, x1, x2] = c.xs, [y0, y1, y2] = c.ys;
    if(c.k === "every" || c.k === "start"){ const m = (y1 - y0) / (x1 - x0); return x => y0 + m * (x - x0); }
    if(c.k === "mul"){ const a = Math.pow(y1 / y0, 1 / (x1 - x0)); return x => y0 * Math.pow(a, x - x0); }
    if(c.k === "share") return x => x0 * y0 / x;
    const A = (y2 - 2 * y1 + y0) / 2, B = y1 - y0 - A; return x => { const t = x - x0; return y0 + B * t + A * t * t; };
  }
  /* one test, worked with the card's own numbers: what you get each time */
  function proofH(c, k){
    const n = c.xs.length, v = z => vs(z, 2), st = c.ys.slice(1).map((y, i) => y - c.ys[i]), sgn = z => (z < 0 ? MINUS : "+") + v(Math.abs(z)), rt = c.ys.slice(1).map((y, i) => c.ys[i] ? y / c.ys[i] : NaN), fr = r => { const f = FRA.find(q => Math.abs(q[0] - r) < 1e-6); return f ? f[1] : (Math.abs(r * 100 - Math.round(r * 100)) < 1e-6 ? "" : "about ") + v(r); }, L = a => a.join(", ");
    if(k === "every") return `<span class="mth">${c.xs.map((x, i) => x ? `${v(c.ys[i])} ÷ ${v(x)} = ${v(c.ys[i] / x)}` : null).filter(Boolean).slice(0, 3).join(" &nbsp; ")}</span>`;
    if(k === "start") return `The steps are <span class="mth">${L(st.map(sgn))}</span>`;
    if(k === "quad") return `The steps are <span class="mth">${L(st.map(sgn))}</span>, and they change by <span class="mth">${L(st.slice(1).map((s, i) => sgn(s - st[i])))}</span>`;
    if(k === "mul") return `The multipliers are <span class="mth">${L(rt.map(r => isFinite(r) ? "× " + fr(r) : "none (you can’t multiply 0 to get there)"))}</span>`;
    return `<span class="mth">${c.xs.map((x, i) => `${v(x)} × ${v(c.ys[i])} = ${v(x * c.ys[i])}`).slice(0, 3).join(" &nbsp; ")}</span>`;
  }


  /* =====================================================================
     THE TOOL: its tabs, settings and questions
     ===================================================================== */
  const STORE = "mmt.sameGraph.v1";
  const TABS = [1, 2, 3, 4, 5];
  const TAG = { 1:"Same graph", 2:"Same story", 3:"Sort them", 4:"Variation", 5:"The wall" };
  const SET0 = { tab:1, lvl:"b", k1:"mix", k2:"mix", k3:"mix", k4:"mix", idea:true, pred:true, view:"sub" };
  const TL = p => "../../../../interactive-tools/" + p + "/";
  const x_ = LV("x"), y_ = LV("y"), k_ = LV("k"), BL = x => `<b class="cStart">${x}</b>`;
  const LVN = { a:"Getting started", b:"Core", c:"Going further" }, LVL = () => S.set.lvl;

  /* ---------------- tab 1: one graph, three stories ----------------
     A set is one relationship. Its three stories use the same numbers, so only the words and the units change. One of the three only has dots.
       st: { id its picture, sub, t, say, xt, yt the words on the axes, $ money up the side, at(x, y) what a point says, g what the step (or the multiplier) says: [right, the wrong way round, not the step], j joined, w why }
       odd: two more stories with this graph and one without · all of the numbers are made up, apart from those in relate/kinds.js */
  const pl = (n, one, many) => `${vs(n)} ${n === 1 ? one : many || one + "s"}`;
  const T1 = {
    every:{ X:6, nums:[[4], [5], [3], [6]], r:m => ADD(0, m), st:[
      { id:"ohm", sub:"Science", t:"A resistor", say:m => `This resistor needs ${m} volts for every amp of current.`, xt:"Current (amps)", yt:"Voltage (volts)", at:(x, y) => `A current of ${pl(x, "amp")} needs ${pl(y, "volt")}.`, g:m => [`Every extra amp needs ${m} more volts.`, `Every extra volt gives ${m} more amps.`, `The current is ${m} amps at the start.`], j:1, w:"The current can be 2½ amps, so the points in between count too." },
      { id:"map", sub:"Geography", t:"A map", say:m => `On this map, 1 cm stands for ${m} km.`, xt:"On the map (cm)", yt:"On the ground (km)", at:(x, y) => `${vs(x)} cm on the map is ${vs(y)} km on the ground.`, g:m => [`Every centimetre stands for ${m} km.`, `Every kilometre is ${m} cm on the map.`, `The map is ${m} cm wide.`], j:1, w:"You can measure 2½ cm on a map, so the points in between count too." },
      { id:"tix", sub:"Commerce", t:"Raffle tickets", say:m => `Raffle tickets cost $${m} each.`, xt:"Tickets", yt:"Cost ($)", $:1, no:"half a ticket", at:(x, y) => `${pl(x, "ticket")} ${x === 1 ? "costs" : "cost"} ${money(y)}.`, g:m => [`Every ticket costs $${m} more.`, `Every dollar buys ${m} tickets.`, `The first ticket is ${m} times as dear.`], j:0, w:"You can’t buy half a ticket, so only the dots are real." }],
      odd:m => [`A runner goes ${m} metres every second.`, `Every cake needs ${m} eggs.`, `A taxi costs $${m} to get in, then $${m} a kilometre.`, `With 0 km you have already paid $${m}, so this graph starts at ${m}, not at 0.`] },
    start:{ X:8, nums:[[2, 5], [3, 4], [2, 6], [3, 5]], r:(m, c) => ADD(c, m), st:[
      { id:"taxi", sub:"Commerce", t:"A taxi", say:(m, c) => `A taxi costs $${c} to get in, then $${m} for every kilometre.`, xt:"Distance (km)", yt:"Cost ($)", $:1, at:(x, y) => `A trip of ${vs(x)} km costs ${money(y)}.`, g:m => [`Every kilometre adds $${m}.`, `Every dollar takes you ${m} km.`, `It costs $${m} to get in.`], s:c => `It costs $${c} before you have gone anywhere.`, j:1, w:"A trip can be 2½ km long, so the points in between count too." },
      { id:"plant", sub:"Science", t:"A seedling", say:(m, c) => `A seedling is ${c} cm tall. It grows ${m} cm every week.`, xt:"Time (weeks)", yt:"Height (cm)", at:(x, y) => `After ${pl(x, "week")}, it is ${vs(y)} cm tall.`, g:m => [`It grows ${m} cm every week.`, `It takes ${m} weeks to grow 1 cm.`, `It is ${m} cm tall at the start.`], s:c => `It is ${c} cm tall at the start.`, j:1, w:"It is growing all the time, so the points in between count too." },
      { id:"chap", sub:"English", t:"A novel", say:(m, c) => `You have read ${c} chapters of a novel. You read ${m} more every night.`, xt:"Nights", yt:"Chapters read", no:"half a night’s reading", at:(x, y) => `After ${pl(x, "night")}, you have read ${vs(y)} chapters.`, g:m => [`You read ${m} more chapters every night.`, `Every chapter takes ${m} nights.`, `You have read ${m} chapters already.`], s:c => `You have already read ${c} chapters.`, j:0, w:"You read once a night and nothing happens in between, so only the dots are real." }],
      odd:(m, c) => [`A cyclist is going at ${c} m/s. Every second, she goes ${m} m/s faster.`, `It is ${c} °C at sunrise. It gets ${m} °C warmer every hour.`, `A club costs $${m} to join, then $${c} a visit.`, `That starts at ${m} and goes up by ${c}. The two numbers have swapped jobs.`] },
    down:{ X:6, nums:[[-2, 12], [-3, 18], [-4, 24]], r:(m, c) => ADD(c, m), st:[
      { id:"candle", sub:"Science", t:"A candle", say:(m, c) => `A candle is ${c} cm tall. It burns down ${-m} cm every hour.`, xt:"Time (hours)", yt:"Height (cm)", at:(x, y) => `After ${pl(x, "hour")}, it is ${vs(y)} cm tall.`, g:m => [`It loses ${-m} cm every hour.`, `It takes ${-m} hours to lose 1 cm.`, `It is ${-m} cm tall at the start.`], s:c => `It is ${c} cm tall when it is lit.`, j:1, w:"It is burning all the time, so the points in between count too.", z:"the candle has burned away" },
      { id:"temp", sub:"Geography", t:"After sunset", say:(m, c) => `It is ${c} °C at sunset. It gets ${-m} °C colder every hour.`, xt:"Time (hours)", yt:"Temperature (°C)", at:(x, y) => `After ${pl(x, "hour")}, it is ${vs(y)} °C.`, g:m => [`It gets ${-m} °C colder every hour.`, `It takes ${-m} hours to get 1 °C colder.`, `It is ${-m} °C at sunset.`], s:c => `It is ${c} °C at sunset.`, j:1, w:"The temperature changes all the time, so the points in between count too.", z:"it is 0 °C" },
      { id:"chapL", sub:"English", t:"A novel", say:(m, c) => `You have ${c} chapters of a novel left. You read ${-m} every night.`, xt:"Nights", yt:"Chapters left", no:"half a night’s reading", at:(x, y) => `After ${pl(x, "night")}, there are ${vs(y)} chapters left.`, g:m => [`There are ${-m} fewer chapters left every night.`, `Every chapter takes ${-m} nights.`, `There are ${-m} chapters left at the start.`], s:c => `There are ${c} chapters left at the start.`, j:0, w:"You read once a night and nothing happens in between, so only the dots are real.", z:"you have finished" }],
      odd:(m, c) => [`A tank holds ${c} litres. It leaks ${-m} litres every hour.`, `You have ${c} songs to learn. You learn ${-m} every week.`, `You have $${c}. Every week you spend half of what is left.`, `Half of ${c} is ${c / 2}, and half of that is ${vs(c / 4)}. The steps get smaller, so this graph is a curve.`] },
    quad:{ X:5, nums:[[4], [9]], r:k => ({ t:"quad", k }), st:[
      { id:"land", sub:"Geography", t:"Land on a map", say:k => `On a map, 1 cm stands for ${Math.sqrt(k)} km. You draw a square on the map.`, xt:"Side of the square (cm)", yt:"Area of land (km²)", at:(x, y) => `A square ${vs(x)} cm wide on the map is ${vs(y)} km² of land.`, g:() => ["There is 4 times as much land.", "There is twice as much land.", "There is 2 km² more land."], q:"Draw the square twice as wide. What happens to the land inside it?", j:1, w:"A square can be 2½ cm wide, so the points in between count too." },
      { id:"trol", sub:"Science", t:"A ball on a ramp", say:k => `A ball rolls down a ramp, faster and faster. It rolls ${k} cm in the first second.`, xt:"Time (seconds)", yt:"Distance (cm)", at:(x, y) => `After ${pl(x, "second")}, it has rolled ${vs(y)} cm.`, g:() => ["It rolls 4 times as far.", "It rolls twice as far.", "It rolls 2 cm further."], q:"The ball rolls for twice as long. How far does it get?", j:1, w:"The ball is rolling all the time, so the points in between count too." },
      { id:"mos", sub:"Creative arts", t:"A mosaic", say:k => `A mosaic has ${k} square panels, all the same size. Each one is made of square tiles.`, xt:"Tiles across each panel", yt:"Tiles in all", no:"half a tile", at:(x, y) => `With ${pl(x, "tile")} across each panel, it needs ${pl(y, "tile")}.`, g:() => ["It needs 4 times as many tiles.", "It needs twice as many tiles.", "It needs 2 more tiles."], q:"Make every panel twice as many tiles across. How many tiles does it need?", j:0, w:"You can’t have half a tile, so only the dots are real." }],
      odd:k => [`A badge uses ${k} mL of ink. You print it ${x_} times as wide and ${x_} times as high. How much ink?`, `A farm has ${k} square paddocks, each ${x_} km wide. How much land?`, `A square garden is ${x_} m wide. How much fence goes around it?`, `The fence is 4${x_}. It goes up by 4 every time, so this graph is a straight line. (The <b>area</b> of the garden would be a curve.)`] },
    grow:{ X:5, nums:[[2, 1], [2, 3]], r:(a, c) => MUL(c, a), st:[
      { id:"alg", sub:"Science", t:"Algae on a pond", say:(a, c) => `Algae covers ${c} m² of a pond. Every week, it covers twice as much.`, xt:"Time (weeks)", yt:"Area covered (m²)", at:(x, y) => `After ${pl(x, "week")}, it covers ${near(y)} m².`, g:() => ["It covers twice as much every week.", "It covers 2 m² more every week.", "It takes 2 weeks to cover twice as much."], j:1, w:"It is growing all the time, so the points in between count too." },
      { id:"oct", sub:"Creative arts", t:"Up an octave", say:(a, c) => `A note has ${c}00 vibrations a second. Every octave higher, there are twice as many.`, xt:"Octaves up", yt:"Vibrations (hundreds a second)", at:(x, y) => `${pl(x, "octave")} up, there are ${isInt(y) ? vs(y * 100) : `about ${vs(y * 100, 0)}`} vibrations a second.`, g:() => ["Every octave, there are twice as many.", "Every octave, there are 200 more.", "It takes 2 octaves to have twice as many."], j:1, w:"There are other notes inside every octave, so the points in between count too." },
      { id:"pap", sub:"Technology", t:"Folding paper", say:(a, c) => `You fold ${c === 1 ? "a sheet" : `a stack of ${c} sheets`} of paper in half, again and again.`, xt:"Folds", yt:"Layers of paper", no:"half a fold", at:(x, y) => `After ${pl(x, "fold")}, there ${y === 1 ? "is" : "are"} ${pl(y, "layer")}.`, g:() => ["Every fold makes twice as many layers.", "Every fold makes 2 more layers.", "Every layer needs 2 folds."], j:0, w:"You can’t fold it half a time, so only the dots are real." }],
      odd:(a, c) => [`${c === 1 ? "One cell divides" : `${c} cells divide`} in two every hour. How many cells?`, `${c === 1 ? "One person has" : `${c} people have`} heard some news. Every day, twice as many people have heard it.`, `A plant is ${c} cm tall. It grows 2 cm every week.`, `That <b>adds</b> 2 every week: ${c}, ${c + 2}, ${c + 4}, ${c + 6}. Its graph is a straight line.`] },
    half:{ X:6, nums:[[.5, 64], [.5, 32]], r:(a, c) => MUL(c, a), st:[
      { id:"iod", sub:"Science", t:"A medical isotope", say:(a, c) => `There are ${c} mg of iodine-131. About every 8 days, half of what is left is gone.`, xt:"Time (8-day periods)", yt:"Amount left (mg)", at:(x, y) => `After ${vs(8 * x)} days, there ${near(y) === "1" ? "is" : "are"} ${near(y)} mg left.`, g:() => ["Half of what is left goes in each period.", "Half a milligram goes in each period.", "It is all gone after 2 periods."], j:1, w:"It is changing all the time, so the points in between count too." },
      { id:"pipe", sub:"Creative arts", t:"Organ pipes", say:(a, c) => `An organ pipe is ${c} cm long. For a note one octave higher, the pipe is half as long.`, xt:"Octaves up", yt:"Length of the pipe (cm)", at:(x, y) => `${pl(x, "octave")} up, the pipe is ${near(y)} cm long.`, g:() => ["Every octave up, the pipe is half as long.", "Every octave up, the pipe is ½ cm shorter.", "Half a pipe is one octave long."], j:1, w:"There is a pipe for every note inside the octave, so the points in between count too." },
      { id:"team", sub:"PDHPE", t:"A knock-out", say:(a, c) => `${c} players enter a knock-out. Half of them go out in every round.`, xt:"Rounds played", yt:"Players left", no:"half a round", at:(x, y) => `After ${pl(x, "round")}, there ${y === 1 ? "is" : "are"} ${pl(y, "player")} left.`, g:() => ["Half of the players go out in every round.", "Half a player goes out in every round.", "The knock-out lasts half a round."], j:0, w:"A round is played or it isn’t, so only the dots are real." }],
      odd:(a, c) => [`You cut a strip of paper ${c} cm long in half, and in half again. How long is each piece?`, `A poster is ${c} cm wide. A copier makes it half as wide, again and again.`, `A tank holds ${c} litres. It loses ${c / 2} litres every hour.`, `That loses the <b>same</b> ${c / 2} litres every hour, so it is empty after 2 hours. Its graph is a straight line.`] }
  };
  const near = v => isInt(r6(v * 100)) ? vs(v) : "about " + vs(v, v < 10 ? 1 : 0);
  const val1 = (r, x) => r.t === "quad" ? r6(r.k * x * x) : valG(r, x);
  const eq1H = (r, col) => r.t === "quad" ? `<span class="nw eqn">${y_} = ${col ? PU(vs(r.k)) : vs(r.k)}${x_}<sup>2</sup></span>` : eqGH(r, { col });
  const eq1T = r => r.t === "quad" ? `~y~ = ${vs(r.k)}~x~^{2}` : eqGT(r);
  const KOF = { every:"every", start:"start", down:"start", quad:"quad", grow:"mul", half:"mul" };

  /* ---------------- tab 2: one story, more than one graph ---------------- */
  const SHP = { up:x => .92 * x, down:x => .92 - .92 * x, curve:x => .92 * x * x, dcurve:x => .92 - .92 * x * x, hill:x => 3.6 * x * (1 - x), flat:() => .55 };
  const shp = (id, c) => miniGraph({ win:[1.06, 1], lines:[{ f:SHP[id], a:0, b:1, c:c || "#334155", sw:4 }] });
  const thenM = q => [15, 25, 35].slice(0, Math.round(Math.sqrt(q.h / 5)) - 1).map(v => v + " m").join(", then ");
  const T2 = {
    candle:q => ({ t:"A candle", s:"Science", say:`A candle is ${q.h} cm tall. It burns down ${q.r} cm every hour.`, xt:"Hours", hi:q.h / q.r, st:.25, w:[
      { id:"A", t:"Height left (cm)", f:x => q.h - q.r * x, k:"start", eq:ADD(q.h, -q.r), ok:"down", why:{ down:"", up:"That candle would be growing.", flat:"That candle isn’t burning.", dcurve:"That one burns slowly at first, then faster and faster." }, q:"You measure the height that is <b>left</b>. Which graph?", tip:`It starts at ${q.h} and loses ${q.r} every hour: a straight line down.` },
      { id:"B", t:"Amount burned (cm)", f:x => q.r * x, k:"every", eq:ADD(0, q.r), ok:"up", why:{ up:"", down:`That starts at ${q.h}. Nothing has burned away yet.`, flat:"That says nothing burns away.", curve:"That burns away faster and faster." }, q:"Now you measure how much has <b>burned away</b>. Which graph?", tip:`It is the same candle, and now the graph goes up. It starts at 0 and gains ${q.r} every hour.` }],
      ask:["sum", "Both together", `At any time, add the two heights. What do you get?`, [["a", `Always ${q.h} cm`], ["b", "It gets smaller"], ["c", "It gets bigger"]], { a:`Yes: what is left and what has burned make the whole candle.`, b:"One gets smaller, but the other gets bigger by just as much.", c:"One gets bigger, but the other gets smaller by just as much." }, `Height left + amount burned = ${q.h} cm, all the time.`] }),
    ball:q => ({ t:"A falling ball", s:"Science", say:`A ball is let go from ${q.h} m up.`, xt:"Seconds", hi:Math.sqrt(q.h / 5), st:.1, w:[
      { id:"A", t:"Height above the ground (m)", f:x => q.h - 5 * x * x, k:"quad", eq:null, eqh:`<span class="nw eqn">${y_} = ${q.h} ${MINUS} 5${x_}<sup>2</sup></span>`, ok:"dcurve", why:{ dcurve:"", down:"That comes down the same distance every second. This ball gets faster and faster.", curve:"That one starts on the ground and goes up.", hill:"That is a ball someone throws up." }, q:"You measure its <b>height above the ground</b>. Which graph?", tip:"It comes down slowly at first, then faster and faster. The graph is not a picture of the path: the ball falls straight down." },
      { id:"B", t:"Distance fallen (m)", f:x => 5 * x * x, k:"quad", eq:{ t:"quad", k:5 }, ok:"curve", why:{ curve:"", up:"That falls the same distance every second. This ball gets faster and faster.", flat:"That ball doesn’t fall at all.", hill:"That ball would have to come back." }, q:"Now you measure how far it has <b>fallen</b>. Which graph?", tip:`It falls about 5 m in the first second, then ${thenM(q)}. It is the first graph, turned over.` },
      { id:"C", t:"Speed (m/s)", f:x => 10 * x, k:"every", eq:ADD(0, 10), ok:"up", why:{ up:"", curve:"Its speed goes up by the same amount every second.", flat:"That is a steady speed. This ball gets faster.", down:"That ball starts fast and slows down." }, q:"Now you measure its <b>speed</b>. Which graph?", tip:"Every second it goes about 10 m/s faster: the same step every time. The speed makes a straight line." }],
      ask:["sum", "Which one is a straight line?", `The ball gets faster and faster. Why is its <b>speed</b> graph a straight line?`, [["a", "It gains the same speed every second"], ["b", "It falls the same distance every second"], ["c", "It falls straight down"]], { a:"Yes: about 10 m/s more, every second.", b:`The distances grow: 5 m, then ${thenM(q)}. It is the speed that has equal steps.`, c:"The graph is not a picture of the path. It shows how the speed changes." }, "The speed has equal steps. The distance has steps that grow."] }),
    fence:q => ({ t:"A garden bed", s:"Design and Technology", say:`You have ${q.L} m of fence to go around a rectangular garden bed.`, xt:"Width (m)", hi:q.L / 2, st:.5, w:[
      { id:"A", t:"Length (m)", f:x => q.L / 2 - x, k:"start", eq:ADD(q.L / 2, -1), ok:"down", why:{ down:"", up:"Wider beds use more fence for the width. That leaves less for the length.", flat:"The length can’t stay the same: there is only so much fence.", curve:"Wider beds are shorter, not longer." }, q:"You make the bed wider. What happens to its <b>length</b>?", tip:`Width + length is always ${q.L / 2} m, half of the fence. Every metre wider is 1 metre shorter.` },
      { id:"B", t:"Area (m²)", f:x => x * (q.L / 2 - x), k:"quad", eq:null, eqh:`<span class="nw eqn">${y_} = ${x_}(${q.L / 2} ${MINUS} ${x_})</span>`, ok:"hill", why:{ hill:"", up:`A bed ${q.L / 2} m wide has no length left, so its area is 0.`, flat:"The fence stays the same. The space inside it doesn’t.", down:"A bed 0 m wide has no area at all." }, q:"What happens to its <b>area</b>?", tip:`Very thin and very wide beds have almost no area. The biggest is in the middle: ${vs(q.L / 4)} by ${vs(q.L / 4)}, a square.` },
      { id:"C", t:"Fence used (m)", f:() => q.L, k:null, eq:null, eqh:`<span class="nw eqn">${y_} = ${q.L}</span>`, ok:"flat", why:{ flat:"", up:`There is only ${q.L} m of fence, however wide the bed is.`, hill:`That is the area. The fence is ${q.L} m every time.`, down:`All ${q.L} m of the fence is always used.` }, q:"What happens to the <b>fence</b> it uses?", tip:`It uses all ${q.L} m every time: a level line. The step is 0.` }],
      ask:["sum", "The most room", `Which bed has the most room inside it?`, [["a", `${vs(q.L / 4)} m by ${vs(q.L / 4)} m`], ["b", `${vs(q.L / 4 - 2)} m by ${vs(q.L / 4 + 2)} m`], ["c", "They are all the same"]], { a:`Yes: ${vs(q.L * q.L / 16)} m². For a rectangle, the square always wins.`, b:`That has an area of ${vs((q.L / 4 - 2) * (q.L / 4 + 2))} m². Can you beat it?`, c:"They have the same <b>fence</b>. Look at the area graph." }, `The area is greatest when the bed is a square, ${vs(q.L / 4)} m by ${vs(q.L / 4)} m.`] }),
    cube:q => ({ t:"A growing cube", s:"Technology", say:"You make cubes out of wire, card and clay. Each cube is bigger than the last.", xt:"Length of an edge (cm)", hi:4, st:.25, w:[
      { id:"A", t:"Wire for the edges (cm)", f:x => 12 * x, k:"every", eq:ADD(0, 12), ok:"up", why:{ up:"", curve:"Every edge gets 1 cm longer, and there are always 12 edges. That adds 12 every time.", flat:"A bigger cube needs more wire.", hill:"A bigger cube never needs less wire." }, q:"How much <b>wire</b> do the edges need?", tip:"A cube has 12 edges. Every centimetre longer adds 12 cm of wire: a straight line." },
      { id:"B", t:"Card for the faces (cm²)", f:x => 6 * x * x, k:"quad", eq:{ t:"quad", k:6 }, ok:"curve", why:{ curve:"", up:"Each face gets wider and higher, so the steps grow.", flat:"A bigger cube needs more card.", dcurve:"A bigger cube never needs less card." }, q:"How much <b>card</b> do the faces need?", tip:"A cube has 6 square faces. The steps grow, so the graph curves." },
      { id:"C", t:"Clay to fill it (cm³)", f:x => x * x * x, k:null, eq:null, eqh:`<span class="nw eqn">${y_} = ${x_}<sup>3</sup></span>`, ok:"curve", noask:true, tip:"The clay is the edge × the edge × the edge. It grows slowly at first, then faster than the others. This is a <b>cubic</b> relationship: it isn’t one of the five kinds in this tool." }],
      ask:["sum", "Twice the edge", `Make the edge twice as long. How many times as much <b>clay</b> does it need?`, [["a", "8 times"], ["b", "4 times"], ["c", "2 times"]], { a:"Yes: 2 × 2 × 2 = 8.", b:"That is for the card: 2 × 2 = 4. The clay goes up in three directions.", c:"That is for the wire. The clay goes up in three directions." }, "Double the edge: twice the wire, 4 times the card, 8 times the clay."] })
  };

  /* ---------------- tab 4: direct and inverse variation. First, sharing: x × y is always k ---------------- */
  const T4 = {
    garden:{ t:"A garden bed", s:"Design and Technology", ks:[24, 36, 12], say:k => `A garden bed is a rectangle. Its area has to be ${k} m².`, xt:"Width (m)", yt:"Length (m)", xn:"width", yn:"length", kn:"area", un:"m²", x:v => `${vs(v)} m wide`, y:v => `${vs(v)} m long`, xu:"m", yu:"m", eqs:true, big:"wide", other:"trip", zq:"Can the length ever be 0?", zn:"however wide the bed is, it needs some length to have an area", tw:"Make the bed twice as wide. What happens to the length?", tr:["It is half as long.", "It is twice as long.", "It is 2 m shorter."] },
    trip:{ t:"A bike ride", s:"PDHPE", ks:[24, 36, 48], say:k => `You ride ${k} km on a bike. How long it takes depends on how fast you go.`, xt:"Speed (km/h)", yt:"Time (hours)", xn:"speed", yn:"time", kn:"distance", un:"km", x:v => `${vs(v)} km/h`, y:v => `${vs(v)} h`, xu:"km/h", yu:"h", other:"garden", zq:"Can the time ever be 0?", zn:"however fast you go, it takes some time", tw:"Go twice as fast. What happens to the time?", tr:["It takes half as long.", "It takes twice as long.", "It takes 2 hours less."] },
    house:{ t:"A holiday house", s:"Commerce", ks:[1200, 600, 2400], say:k => `A holiday house costs ${money(k)}. Friends share the cost equally.`, xt:"Friends", yt:"Each one pays ($)", $:1, xn:"number of friends", yn:"cost each", kn:"total cost", un:"", x:v => pl(v, "friend"), y:v => `${money(v)} each`, xu:"", yu:"", dots:true, other:"garden", zq:"Can the cost for each one ever be $0?", zn:"however many friends there are, each one still pays something", tw:"Twice as many friends come. What does each one pay?", tr:["Each one pays half as much.", "Each one pays twice as much.", "Each one pays $2 less."] },
    wave:{ t:"Ripples", s:"Science", ks:[12, 24, 18], say:k => `Ripples cross a pond at ${k} cm a second. How far apart they are depends on how many there are each second.`, xt:"Ripples a second", yt:"Distance between them (cm)", xn:"ripples a second", yn:"distance between them", kn:"speed", un:"cm/s", x:v => `${vs(v)} a second`, y:v => `${vs(v)} cm apart`, xu:"", yu:"cm", other:"trip", zq:"Can the distance between them ever be 0?", zn:"however many ripples there are, there is some distance between them", tw:"Make twice as many ripples a second. How far apart are they?", tr:["They are half as far apart.", "They are twice as far apart.", "They are 2 cm closer."] }
  };
  /* direct or inverse? One pair of values, then another to find. N: the pairs it can start from, [x, y, the x to find].
     Everything that depends on the numbers is a function of w = { x0, y0, x1, y1, k } (whichOf puts them in). km says what k is in the story */
  const TMS = v => v === 1 ? "once" : v === 2 ? "twice" : `${vs(v)} times`;
  const T4W = [
    { id:"paint", N:[[3, 8, 4], [2, 12, 6], [6, 4, 8], [4, 9, 6], [5, 6, 3]], m:"More painters, less time.", mf:"Fewer painters, more time.", t:"Painting a hall", s:"Commerce", inv:1, say:w => `${w.x0} painters take ${w.y0} hours to paint a hall. They all work at the same speed.`, xt:"Painters", yt:"Time (hours)", xn:"number of painters", yn:"time", dots:1, tw:"Twice as many painters come. How long does it take?", X:v => pl(v, "painter"), y:v => pl(v, "hour"), f:v => `How long would ${v} painters take?`, g:v => `How many painters would finish it in ${pl(v, "hour")}?`, km:k => `One painter alone would take ${pl(k, "hour")}.` },
    { id:"cover", sn:["area covered", "amount of paint"], N:[[5, 60, 8], [2, 28, 5], [4, 50, 10], [3, 36, 7]], m:"More paint covers more wall.", mf:"Less paint covers less wall.", t:"A tin of paint", s:"Technology", inv:0, say:w => `${w.x0} litres of paint cover ${w.y0} m² of wall.`, xt:"Paint (litres)", yt:"Wall covered (m²)", xn:"amount of paint", yn:"area it covers", tw:"You buy twice as much paint. How much wall does it cover?", X:v => pl(v, "litre"), y:v => `${vs(v)} m²`, f:v => `How much wall would ${v} litres cover?`, g:v => `How much paint covers ${vs(v)} m²?`, km:k => `Each litre covers ${vs(k)} m².` },
    { id:"tap", N:[[4, 6, 3], [2, 9, 6], [5, 4, 2], [3, 10, 5]], m:"More taps, less time.", mf:"Fewer taps, more time.", t:"Filling a pool", s:"Science", inv:1, say:w => `${w.x0} taps fill a pool in ${w.y0} hours. Every tap runs at the same speed.`, xt:"Taps", yt:"Time (hours)", xn:"number of taps", yn:"time", dots:1, tw:"Turn on twice as many taps. How long does it take?", X:v => pl(v, "tap"), y:v => pl(v, "hour"), f:v => `How long would ${v} taps take?`, g:v => `How many taps would fill it in ${pl(v, "hour")}?`, km:k => `One tap alone would take ${pl(k, "hour")}.` },
    { id:"pay", sn:["pay", "number of hours"], N:[[6, 150, 8], [4, 112, 9], [5, 130, 7], [3, 84, 8]], m:"More hours, more pay.", mf:"Fewer hours, less pay.", t:"A casual job", s:"Commerce", inv:0, say:w => `${w.x0} hours of work pays ${money(w.y0)}.`, xt:"Hours", yt:"Pay ($)", $:1, xn:"hours worked", yn:"pay", tw:"You work for twice as long. What are you paid?", X:v => pl(v, "hour"), y:v => money(v), f:v => `What would ${v} hours pay?`, g:v => `How many hours pay ${money(v)}?`, km:k => `Each hour pays ${money(k)}.` },
    { id:"hen", N:[[6, 10, 4], [8, 15, 10], [5, 12, 6], [12, 5, 10]], m:"More hens, and the bag lasts for less time.", mf:"With fewer hens, the bag lasts longer.", t:"A bag of feed", s:"Agricultural Technology", inv:1, say:w => `A bag of feed lasts ${w.x0} hens for ${w.y0} days. Every hen eats the same amount.`, xt:"Hens", yt:"Time (days)", xn:"number of hens", yn:"time it lasts", dots:1, tw:"You get twice as many hens. How long does the bag last?", X:v => pl(v, "hen"), y:v => pl(v, "day"), f:v => `How long would the bag last ${v} hens?`, g:v => `How many hens would it last for ${pl(v, "day")}?`, km:k => `The bag would last one hen for ${pl(k, "day")}.` },
    { id:"volt", N:[[2, 10, 3], [3, 24, 5], [2, 12, 7], [4, 18, 6]], m:"More current needs more voltage.", mf:"Less current needs less voltage.", t:"A resistor", s:"Science", inv:0, say:w => `In this resistor, a current of ${w.x0} amps needs ${w.y0} volts.`, xt:"Current (amps)", yt:"Voltage (volts)", xn:"current", yn:"voltage", tw:"You want twice the current. What voltage do you need?", X:v => pl(v, "amp"), y:v => pl(v, "volt"), f:v => `What voltage does a current of ${v} amps need?`, g:v => `What current needs ${vs(v)} volts?`, km:k => `Every amp needs ${pl(k, "volt")}.` },
    { id:"train", N:[[60, 4, 80], [100, 6, 120], [80, 3, 60], [90, 4, 120], [50, 3, 75]], m:"More speed, less time.", mf:"Less speed, more time.", t:"A train trip", s:"Geography", inv:1, say:w => `A trip takes ${w.y0} hours at ${w.x0} km/h.`, xt:"Speed (km/h)", yt:"Time (hours)", xn:"speed", yn:"time", tw:"The train goes twice as fast. How long does it take?", X:v => `${vs(v)} km/h`, y:v => pl(v, "hour"), f:v => `How long would it take at ${v} km/h?`, g:v => `What speed gets you there in ${pl(v, "hour")}?`, km:k => `The trip is ${vs(k)} km long.` },
    { id:"cook", sn:["amount of flour", "number of serves"], N:[[4, 300, 6], [6, 480, 9], [2, 150, 7], [5, 400, 8]], m:"More serves need more flour.", mf:"Fewer serves need less flour.", t:"A recipe", s:"Technology", inv:0, say:w => `${w.x0} serves of pancakes need ${w.y0} g of flour.`, xt:"Serves", yt:"Flour (g)", xn:"number of serves", yn:"flour", tw:"You make twice as many serves. How much flour do you need?", X:v => pl(v, "serve"), y:v => `${vs(v)} g`, f:v => `How much flour do ${v} serves need?`, g:v => `How many serves can you make with ${vs(v)} g of flour?`, km:k => `Each serve needs ${vs(k)} g.` },
    { id:"prize", sn:["share", "number of winners"], N:[[4, 90, 6], [3, 120, 8], [6, 50, 4], [5, 72, 9]], m:"More winners, and each one gets less.", mf:"Fewer winners, and each one gets more.", t:"Sharing a prize", s:"Commerce", inv:1, say:w => `A prize is shared equally. With ${w.x0} winners, each one gets ${money(w.y0)}.`, xt:"Winners", yt:"Each one gets ($)", $:1, xn:"number of winners", yn:"amount for each one", dots:1, tw:"There are twice as many winners. What does each one get?", X:v => pl(v, "winner"), y:v => money(v), f:v => `What would each of ${v} winners get?`, g:v => `How many winners are there if each one gets ${money(v)}?`, km:k => `The whole prize is ${money(k)}.` },
    { id:"gear", sn:["number of turns", "number of teeth"], N:[[24, 2, 16], [12, 4, 16], [32, 1.5, 24]], m:"More teeth, fewer turns.", mf:"Fewer teeth, more turns.", t:"The gears of a bike", s:"Technology", inv:1, say:w => `Turn the front gear of a bike once. A back gear with ${w.x0} teeth turns ${TMS(w.y0)}.`, xt:"Teeth on the back gear", yt:"Turns of the back wheel", xn:"teeth on the back gear", yn:"turns", dots:1, tw:"Use a back gear with twice as many teeth. How many times does it turn?", X:v => pl(v, "tooth", "teeth"), y:v => TMS(v), f:v => `How many times would a back gear with ${v} teeth turn?`, g:v => `How many teeth are on a back gear that turns ${TMS(v)}?`, km:k => `The front gear has ${vs(k)} teeth.` },
    { id:"map", sn:["real distance", "map distance"], N:[[4, 10, 6], [2, 5, 7], [5, 20, 8], [4, 6, 10]], m:"Longer on the map, longer on the ground.", mf:"Shorter on the map, shorter on the ground.", t:"A map", s:"Geography", inv:0, say:w => `On a map, ${w.x0} cm stands for ${w.y0} km.`, xt:"On the map (cm)", yt:"On the ground (km)", xn:"distance on the map", yn:"distance on the ground", tw:"Measure twice as far on the map. How far is it on the ground?", X:v => `${vs(v)} cm`, y:v => `${vs(v)} km`, f:v => `How far on the ground is ${v} cm on the map?`, g:v => `How far on the map is ${vs(v)} km on the ground?`, km:k => `Each centimetre stands for ${vs(k)} km.` },
    { id:"step", sn:["number of steps", "time"], N:[[20, 2400, 30], [5, 600, 12], [10, 1100, 25]], m:"More minutes, more steps.", mf:"Fewer minutes, fewer steps.", t:"Counting steps", s:"PDHPE", inv:0, say:w => `In ${w.x0} minutes of walking, you take ${w.y0} steps.`, xt:"Time (minutes)", yt:"Steps", xn:"time", yn:"number of steps", tw:"You walk for twice as long. How many steps do you take?", X:v => pl(v, "minute"), y:v => pl(v, "step"), f:v => `How many steps do you take in ${v} minutes?`, g:v => `How long do ${vs(v)} steps take?`, km:k => `That is ${vs(k)} steps every minute.` }
  ];
  function whichOf(id, n){ const z = T4W.find(q => q.id === id), [x0, y0, x1] = n || z.N[0], k = z.inv ? x0 * y0 : y0 / x0, w = Object.assign({}, z, { x0, y0, x1, y1:r6(z.inv ? k / x1 : k * x1), k:r6(k) }); w.say = z.say(w); w.m2 = x1 > x0 ? z.m : z.mf; w.v = z.inv ? x => k / x : x => k * x; return w; }
  /* direct, inverse or neither? Four pairs, two of them x and twice x (a and 2a). Doubling one pair is a clue; y ÷ x or x × y has to stay the same for ALL of them.
     gh: the graph it could be taken for. eq: the equation of the ones that are neither. gr: the same for the grapher */
  const T4N = [
    { id:"taxi", kd:"no", t:"A taxi", s:"Commerce", say:"A taxi costs $6 to start, then $3 for every kilometre.", xt:"Distance (km)", yt:"Cost ($)", $:1, xs:[1, 2, 3, 6], a:3, v:x => 6 + 3 * x, X:v => `${vs(v)} km`, dq:"Go twice as far. What happens to the cost?", yn:"cost", eq:`${y_} = 6 + 3${x_}`, gr:"y = 6 + 3x", gh:"dir", why:"The cost goes up by the same amount each time, and the graph is a straight line. But it starts at $6, not at 0." },
    { id:"age", kd:"no", t:"Two cousins", s:"In a family", say:"Ana is 6 years older than Ben.", xt:"Ben’s age", yt:"Ana’s age", xs:[1, 2, 3, 6], a:3, v:x => x + 6, X:v => pl(v, "year"), dq:"Ben gets twice as old. What happens to Ana’s age?", yn:"Ana’s age", eq:`${y_} = ${x_} + 6`, gr:"y = x + 6", gh:"dir", why:"Ana’s age is always 6 <b>more</b>, not a number of times as much. The line doesn’t start at (0, 0)." },
    { id:"candle", kd:"no", t:"A candle", s:"Science", say:"A candle is 20 cm tall. It burns 2 cm every hour.", xt:"Time (hours)", yt:"Height (cm)", xs:[1, 2, 4, 5], a:2, v:x => 20 - 2 * x, X:v => pl(v, "hour"), dq:"Let it burn for twice as long. What happens to its height?", yn:"height", eq:`${y_} = 20 ${MINUS} 2${x_}`, gr:"y = 20 - 2x", gh:"inv", why:"As one goes up, the other goes down. That isn’t enough to be inverse. This graph is a straight line, and it reaches 0." },
    { id:"song", kd:"no", t:"A song", s:"Creative arts", say:"It takes 6 singers 3 minutes to sing a song.", xt:"Singers", yt:"Time (minutes)", xs:[1, 2, 3, 6], a:3, v:() => 3, X:v => pl(v, "singer"), dq:"Twice as many people sing it. What happens to the time?", yn:"time", eq:`${y_} = 3`, gr:"y = 3", dots:1, why:"More singers don’t make a song any shorter. The time doesn’t depend on how many are singing." },
    { id:"sq", kd:"no", t:"A square garden", s:"Design and Technology", say:"A garden is a square. Its area depends on how long its sides are.", xt:"Side (m)", yt:"Area (m²)", xs:[1, 2, 3, 6], a:3, v:x => x * x, X:v => `${vs(v)} m`, dq:"Make each side twice as long. What happens to the area?", yn:"area", eq:`${y_} = ${x_}<sup>2</sup>`, gr:"y = x^2", gh:"dir", why:"Twice the side gives <b>4 times</b> the area, not twice. The graph goes through (0, 0), but it isn’t a straight line." },
    { id:"med", kd:"no", t:"A medicine", s:"Science", say:"There are 80 mg of a medicine in the blood. Every hour, half of it is used up.", xt:"Time (hours)", yt:"Medicine left (mg)", xs:[1, 2, 3, 4], a:2, v:x => 80 * Math.pow(.5, x), X:v => pl(v, "hour"), dq:"Go from 2 hours to 4 hours. What happens to the amount left?", yn:"amount left", eq:`${y_} = 80 × 0.5<sup>${x_}</sup>`, gr:"y = 80*0.5^x", gh:"inv", why:"The first two products are both 40, and the others aren’t. One or two pairs are not enough: test them all." },
    { id:"fruit", kd:"dir", t:"Mandarins", s:"Commerce", say:"Mandarins cost $4 a kilogram.", xt:"Mass (kg)", yt:"Cost ($)", $:1, xs:[1, 2, 3, 6], a:3, k:4, X:v => `${vs(v)} kg`, dq:"Buy twice as much. What happens to the cost?", yn:"cost" },
    { id:"pump", kd:"dir", t:"A water pump", s:"Agricultural Technology", say:"A pump moves 15 litres of water every minute.", xt:"Time (minutes)", yt:"Water (litres)", xs:[2, 4, 5, 10], a:5, k:15, X:v => pl(v, "minute"), dq:"Run it for twice as long. What happens to the amount of water?", yn:"amount of water" },
    { id:"cake", kd:"inv", t:"Sharing a cake", s:"Technology", say:"A cake has a mass of 600 g. It is shared equally.", xt:"People", yt:"Each piece (g)", xs:[2, 4, 6, 12], a:2, k:600, X:v => pl(v, "person", "people"), dq:"Twice as many people come. What happens to each piece?", yn:"mass of each piece", dots:1 },
    { id:"walk", kd:"inv", t:"A walk to the lookout", s:"PDHPE", say:"A lookout is 12 km away. How long the walk takes depends on how fast you go.", xt:"Speed (km/h)", yt:"Time (hours)", xs:[2, 3, 4, 6], a:2, k:12, X:v => `${vs(v)} km/h`, dq:"Walk twice as fast. What happens to the time?", yn:"time" }
  ];
  T4N.forEach(z => { if(z.kd === "dir") z.v = x => z.k * x; if(z.kd === "inv") z.v = x => z.k / x; });
  const T4NL = { a:["taxi", "candle", "song", "fruit", "cake"], b:["taxi", "age", "candle", "song", "pump", "cake", "walk"], c:["age", "candle", "sq", "sq", "med", "med", "walk", "pump"] };

  /* ---------------- a question for each tab ---------------- */
  const BY = { 1:{ a:["every", "start", "down"], b:["start", "every", "down", "quad", "grow", "half"], c:["start", "down", "quad", "quad", "grow", "half"] }, 2:{ a:["candle", "candle", "fence"], b:["candle", "fence", "ball"], c:["fence", "ball", "cube"] }, 4:{ a:["garden", "trip", "test"], b:["garden", "trip", "house", "wave", "which", "test"], c:["wave", "house", "which", "which", "test", "test"] } };
  /* the groups on the sorting table, and how many cards */
  const GRPS = { a:["step", "quad", "mul"], b:["every", "start", "quad", "mul"], c:["every", "start", "quad", "mul", "share"] }, HOW = { a:6, b:8, c:10 };
  const grpOf = (c, lvl) => lvl === "a" && (c.k === "every" || c.k === "start") ? "step" : c.k;
  function dealQ(set){
    const lvl = set.lvl, f = set.k3, P = (f === "tools" ? MINE : f === "mix" ? DECK : DECK.filter(c => c.sub === f)).filter(c => GRPS[lvl].includes(grpOf(c, lvl))), by = {}; shuffle(P).forEach(c => { const g = grpOf(c, lvl); (by[g] = by[g] || []).push(c); });
    /* one for every group first, then whatever is left, so that no group stays empty */
    const out = [], G2 = shuffle(Object.keys(by)); for(let r = 0; out.length < HOW[lvl] && r < 40; r++) G2.forEach(g => { if(by[g][r] && out.length < HOW[lvl]) out.push(by[g][r].id); });
    return { tab:3, kind:"deck", lvl, ids:shuffle(out) };
  }
  function makeQ(t, set){
    const w = set["k" + t], mix = a => w === "mix" ? pick(a) : w;
    if(t === 1){ const K = mix(BY[1][set.lvl]); return { tab:1, kind:K, n:pick(T1[K].nums), lvl:set.lvl }; }
    if(t === 2){ const K = mix(BY[2][set.lvl]); return Object.assign({ tab:2, kind:K, lvl:set.lvl }, { candle:() => pick([{ h:12, r:2 }, { h:18, r:3 }, { h:16, r:2 }, { h:20, r:4 }]), ball:() => ({ h:pick([45, 80, 20]) }), fence:() => ({ L:pick([20, 24, 40, 16]) }), cube:() => ({}) }[K]()); }
    if(t === 3) return dealQ(set);
    if(t === 4){ const K = mix(BY[4][set.lvl]); if(K === "test") return { tab:4, kind:K, id:pick(T4NL[set.lvl]), lvl:set.lvl }; if(K === "which"){ const z = pick(T4W); return { tab:4, kind:K, id:z.id, n:pick(z.N), lvl:set.lvl }; } return { tab:4, kind:K, k:pick(T4[K].ks), lvl:set.lvl }; }
    return { tab:5, kind:"wall", view:set.view };
  }
  const DEFQ = {
    1:() => ({ tab:1, kind:"start", n:[2, 5], lvl:S.set.lvl }), 2:() => ({ tab:2, kind:"candle", h:12, r:2, lvl:S.set.lvl }), 3:() => dealQ(S.set), 4:() => ({ tab:4, kind:"garden", k:24, lvl:S.set.lvl }), 5:() => ({ tab:5, kind:"wall", view:S.set.view })
  };
  const okQ = q => q ? { ok:true } : { ok:false, msg:"Try another question." };
  const qSig = q => JSON.stringify([q.tab, q.kind, q.n, q.h, q.r, q.L, q.k, q.id, q.ids, q.view, q.lvl, q.extra && q.extra.t]);
  function outcomeOf(q){
    const N1 = ["MA5-NLI-C-01", "Core: examine the connection between algebraic and graphical representations of quadratics and exponentials"], N2 = ["MA5-NLI-C-02", "Core: distinguish between linear, quadratic and exponential relationships by examining their graphical representations"];
    if(q.tab === 1) return ["quad", "grow", "half"].includes(q.kind) ? N1 : ["MA5-LIN-C-02", "Core: examine the gradient/slope-intercept form"];
    if(q.tab === 2) return q.kind === "candle" ? ["MA5-LIN-C-02", "Core: examine the gradient/slope-intercept form"] : N2;
    if(q.tab === 4) return ["MA5-RAT-P-01", "Path: identify, describe and solve problems involving direct and inverse variation, and their graphs", true];
    return N2;
  }
  function derive(q){
    if(q.tab === 1){ const s = T1[q.kind], r = s.r(...q.n); return { s, r, st:s.st, v:x => val1(r, x), X:q.X || s.X, at:q.kind === "half" ? 2 : q.kind === "down" ? [2, 3, 4, 1].find(a => { const y = val1(r, a); return y > 0 && y !== a && y !== -r.m * a; }) || 1 : 3 }; }
    if(q.tab === 2) return T2[q.kind](q);
    if(q.tab === 4){ if(q.kind === "which"){ const w = whichOf(q.id, q.n); return { w, k:w.k, v:w.v }; } if(q.kind === "test"){ const w = T4N.find(z => z.id === q.id); return { w, k:w.k, v:w.v }; } const c = T4[q.kind]; return { c, k:q.k, v:x => q.k / x }; }
    return {};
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


  /* ================= relate/bars.js: bars that stand side by side until their tops make a graph (shared by the Linear and Non-linear series) =================
     After stage.js, graph.js and grow.js. Every bar is built from its start (blue) and its steps. Its last step is darker: always the same size when the relationship adds,
     and always the same part of everything under it when it multiplies.
       nice(per, px) the smallest 1, 2 or 5 (× 10, × 100 …) whose numbers stand px apart · axB the axes for bars: the upright one at the left edge, o.id: a different set of axes, that fades in instead of moving; numbers that fade in and out while the scale glides
       barsS the bars of a relationship up to x (part of a bar while it is being made: o.how "copy" shows the bar before sliding across and then growing) · geoW between two windows: the height glides by multiplying */
  const nice = (per, px) => { let k = Math.pow(10, Math.floor(Math.log10(px / per) - 1e-9)); for(let i = 0; i < 9; i++) for(const s of [1, 2, 5]) { const v = s * k * Math.pow(10, i); if(v * per >= px - 1e-9) return v; } return k; };
  const nTicks = (hi, st) => { const a = []; for(let i = 0; i * st <= hi * (1 + 1e-9) && i < 400; i++) a.push(+(i * st).toPrecision(10)); return a; };
  const BAR = { start:"#93c5fd", add:["#fed7aa", "#fb923c", "#c2410c"], mul:["#ddd6fe", "#a78bfa", "#6d28d9"], grey:["#cbd5e1", "#94a3b8", "#334155"], teal:["#99f6e4", "#2dd4bf", "#0f766e"] };
  const geoW = (a, b, t) => ({ x0:lerp(a.x0, b.x0, t), x1:lerp(a.x1, b.x1, t), y0:0, y1:Math.exp(lerp(Math.log(a.y1), Math.log(b.y1), t)) });
  /* o = { xs steps allowed for the numbers along the bottom, xf, yf number → words, xt, yt titles, o opacity, at0 the upright axis goes through x = 0 when that is in the window, vg upright grid lines, xty the bottom title further down (a marker sits between) } */
  function axB(sp, F, o){
    const u = G.u, fs = o.fs || u * .82, op = o.o == null ? 1 : o.o, id = o.id || "", L1 = [], L2 = [], yf = o.yf || (v => sg(v)), hY = Math.max(30, u * 2.3), bx = o.at0 && F.x0 < -1e-9 ? Math.min(F.X(0), F.R) : F.x, by = F.y0 < -1e-9 ? F.Y(0) : F.B, inY = bx > F.x + 1; let h = "", h2 = "";
    if(op <= .003) return;
    const st = nice(F.sy, hY), prv = st / 2, m1 = +(prv / Math.pow(10, Math.floor(Math.log10(prv) + 1e-9))).toFixed(6), near = (m1 === 1 || m1 === 5) && G.e < 1 ? seg(prv * F.sy, hY * .72, hY) * seg(1 - G.e, 0, .08) * seg(G.e, 0, .05) : 0;
    nTicks(F.y1, st).forEach(y => { if(y > 0) h += `M${f1(F.x)} ${f1(F.Y(y))}H${f1(F.R)}`; if(y > 0 || !(o.y0off || inY)) L1.push({ x:bx - u * .42, y:F.Y(y) + fs * .34, a:"end", h:yf(y), halo:true }); });
    if(near > .02) nTicks(F.y1, prv).forEach(y => { if(Math.abs(y / st - Math.round(y / st)) < 1e-6) return; h2 += `M${f1(F.x)} ${f1(F.Y(y))}H${f1(F.R)}`; L2.push({ x:bx - u * .42, y:F.Y(y) + fs * .34, a:"end", h:yf(y), halo:true }); });
    const xf = o.xf || (v => vs(v)), X = (o.xs || [1, 2, 5, 10, 20, 50, 100]), wide = s => txW(xf(Math.floor(F.x1 / s + 1e-9) * s), fs) + u * .75, xl = X.find(s => s * F.sx >= wide(s)) || X[X.length - 1], xa = [];
    for(let i = Math.ceil(F.x0 / xl - 1e-9); i * xl <= F.x1 + 1e-9; i++){ const x = r6(i * xl), px = F.X(x); if(inY && x === 0) continue; if(px > F.x + 1 && px < F.R + 1) xa.push({ x:px, y:by + fs * 1.25, a:"middle", h:xf(x), halo:by < F.B - 1 }); }
    if(o.vg) for(let i = Math.ceil(F.x0 / xl - 1e-9); i * xl <= F.x1 + 1e-9; i++) h += `M${f1(F.X(i * xl))} ${f1(F.y)}V${f1(F.B)}`;
    sp.push(rawS("axG" + id, `<path d="${h}" stroke="${COL.grid}" stroke-width="1" fill="none"/>${h2 ? `<path d="${h2}" stroke="${COL.grid}" stroke-width="1" fill="none" opacity="${near.toFixed(2)}"/>` : ""}`, { z:0, o:op }));
    sp.push(rawS("axL", `<path d="M${f1(bx)} ${f1(F.y - u * .3)}V${f1(F.B)}M${f1(F.x)} ${f1(by)}H${f1(F.R + u * .4)}" fill="none" stroke="${COL.line}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/><path d="M${f1(bx)} ${f1(F.y - u * .62)}l${f1(-u * .22)} ${f1(u * .42)}h${f1(u * .44)}zM${f1(F.R + u * .72)} ${f1(by)}l${f1(-u * .42)} ${f1(-u * .22)}v${f1(u * .44)}z" fill="${COL.line}"/>`, { z:2, o:op }));
    sp.push({ t:"nums", k:"nY" + id, list:L1, fs, o:op, z:0 }, { t:"nums", k:"nX" + id, list:xa, fs, o:op, z:0 }); if(L2.length) sp.push({ t:"nums", k:"nY2" + id, list:L2, fs, o:op * near, z:0 });
    const ts = Math.min(u * .84, 17);
    if(o.xt) sp.push(txS("xt" + id, (F.x + F.R) / 2, F.B + (by < F.B - 1 ? fs * .5 : fs * 1.25) + ts * 1.5 + (o.xty || 0), o.xt, { cls:"ui", fs:ts, c:COL.line, o:op, fix:true, z:2 }));
    if(o.yt) sp.push(txS("yt" + id, o.ytx == null ? bx - u * .3 : o.ytx, F.y - u * .98, o.yt, { cls:"ui", fs:ts, c:COL.line, a:"start", o:op, fix:true, z:2 }));
  }
  const rcB = (x, y, w, h, fill, ex) => h < .35 ? "" : `<rect x="${f1(x)}" y="${f1(y)}" width="${f1(w)}" height="${h.toFixed(2)}" fill="${fill}"${ex || ""}/>`;
  /* one finished bar: v(j) its height after j steps */
  function barH(F, v, i, x, w, C, o){
    const Y = y => Math.max(F.Y(y), F.y - 3), B = F.B, vi = v(i), top = Y(vi); let h = "";
    if(i > (o.i0 || 0) && (vi < v(i - 1) - 1e-12 || vi < v(o.i0 || 0) - 1e-12)){   /* it went down: what was there, dashed */
      const t0 = Y(v(i - 1)); h = rcB(x, top, w, B - top, C[0]); if(o.lost !== false && top - t0 > 2) h += `<rect x="${f1(x + 1)}" y="${f1(t0 + 1)}" width="${f1(Math.max(.5, w - 2))}" height="${f1(top - t0 - 1)}" fill="${C[1]}" fill-opacity=".16" stroke="${C[1]}" stroke-width="1.4" stroke-dasharray="4 3"/>`;
      return h;
    }
    const s0 = o.start === false ? 0 : v(o.i0 || 0), ys = Y(s0), lp = i > (o.i0 || 0) ? Y(v(i - 1)) : ys;
    if(s0 > 0) h += rcB(x, ys, w, B - ys, BAR.start);
    if(i > (o.i0 || 0)){ if(ys - lp > .3) h += rcB(x, lp, w, ys - lp, C[0]); h += rcB(x, top, w, lp - top, C[1]); let m = ""; for(let j = (o.i0 || 0); j < i; j++){ const y = Y(v(j)), y2 = Y(v(j + 1)); if(y - y2 > 5 && y < B - 1) m += `M${f1(x)} ${f1(y)}h${f1(w)}`; } if(m) h += `<path d="${m}" stroke="#fff" stroke-width="1.5"/>`; }
    return h;
  }
  /* o = { v(j) heights, i0 first bar, at(j) where bar j stands (x), dx to one side (parts of a gap), w width (parts of a gap), gap (1), C colours, how, start, lost, i1 the last bar there is } */
  function barsS(sp, key, F, n, o){
    const gap = (o.gap || 1) * F.sx, w = clamp(gap * o.w, 1.6, o.wm || 60), off = (o.dx || 0) * gap, at = o.at || (j => j), v = o.v, i0 = o.i0 || 0, m = Math.floor(n + 1e-6), t = n - m, px = j => F.X(at(j)) + off - w / 2; let h = "";
    for(let i = i0; i <= m; i++) if(px(i) + w > F.x - 1 && px(i) < F.R + w) h += barH(F, v, i, px(i), w, o.C, o);
    if(t > 1e-6 && (o.i1 == null || m < o.i1)){
      const a = v(m), b = v(m + 1), y0 = F.Y(a), y1 = F.Y(b);
      if(o.how === "copy"){
        const s = ease(seg(t, 0, .42)), g = ease(seg(t, .46, .92)), x = lerp(px(m), px(m + 1), s);
        if(b < a){ h += rcB(x, lerp(y0, y1, g), w, F.B - lerp(y0, y1, g), o.C[0]); if(g > .02) h += `<rect x="${f1(x + 1)}" y="${f1(y0 + 1)}" width="${f1(Math.max(.5, w - 2))}" height="${f1(Math.max(0, (y1 - y0) * g - 1))}" fill="${o.C[1]}" fill-opacity=".16" stroke="${o.C[1]}" stroke-width="1.4" stroke-dasharray="4 3"/>`; }
        else {
          const z = y0 - y1, half = o.mul && z <= F.B - y0 + .5; h += barH(F, v, m, x, w, o.C, o);
          if(g > .01) h += half ? rcB(x, y0 - z * g, w, z, o.C[1], ` fill-opacity="${(.55 + .45 * g).toFixed(2)}" stroke="#fff" stroke-width="1"`) : o.mul ? rcB(x, y0 - z * g, w, z * g, o.C[1]) : rcB(x, y1 - (1 - g) * G.u * 2.2, w, z, o.C[1], ` fill-opacity="${g.toFixed(2)}"`);
        }
      } else { const g = ease(t); h += `<g opacity="${seg(t, 0, .4).toFixed(2)}">` + rcB(px(m + 1), F.B - (F.B - y1) * g, w, (F.B - y1) * g, o.C[1]) + `</g>`; }
    }
    sp.push(rawS(key, h, { z:1, o:o.o == null ? 1 : o.o }));
    return { w, off };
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
     THE STEPS of each question
     ===================================================================== */
  /* questions whose answer moves in on the board */
  const REVEAL = ["ax", "odd", "dots", "zero", "sum", "same", "dbl", "never", "rule", "w", "kk", "use", "test"];
  /* a word in a sentence starts small; a sentence in a list has no full stop */
  const low = s => /^(A|An|The|On|In|You|It|This|Raffle|There|Every) /.test(s) ? s[0].toLowerCase() + s.slice(1) : s, bare = s => s.replace(/\.$/, "");
  const ideaOK = () => S.ideas && S.ideas.length;
  function stepsFor(add0, q, R, set){
    const add = (id, t, tip, o) => { if(o && o.ask && o.ask.opts.length > 2 && !o.ask.keep) o.ask.opts = shufBy(q, o.ask.opts, id); add0(id, t, tip, o); };
    [null, stepsSame, stepsStory, stepsSort, q.kind === "which" ? stepsWhich : q.kind === "test" ? stepsTest : stepsShare, stepsWall][q.tab](add, q, R, set);
  }

  /* ---------------- tab 1: the same graph ---------------- */
  function stepsSame(add, q, R, set){
    const { s, r, st, v, at } = R, K = q.kind, lv = q.lvl || "b", lin = r.t === "add", nm = i => `<b>${st[i].t}</b>`, y = v(at), dotI = st.findIndex(z => !z.j), A = st[0], B = st[1], C = st[2];
    if(set.idea) add("look", "What could it be about?", K === "down" || K === "half" ? "What goes down like this? Think of something from another subject." : "What goes up like this? Think of something from another subject.", { dur:900, side:ideaCard, sideKey:"idea" });
    const S1 = (i, id) => add(id, `Story ${i + 1}: ${st[i].t.toLowerCase()}`, "", { dur:3600, lin:.05, tipNow:() => i ? `The words and the units are different. The ${lin ? "line" : "curve"} has not moved.` : `Now the graph has words and units. ${lin ? "Follow the point along the line." : "Follow the point along the curve."}`, side:(k, e) => storyCard(i, e), sideKey:"story" + i, w:[SENT(`<b>${st[i].t}</b>: ${low1(st[i].xt)} and ${low1(st[i].yt)}`)] });
    S1(0, "s1");
    /* what a point says */
    const bad = lin ? (q.n[1] ? Math.abs(r.m) * at : r.m) : r.t === "quad" ? r.k * at : r.a > 1 ? r.c * r.a * at : val1(r, at - 1), inv = [y, at];
    add("pt", "Read one point", `Read across first, then up.`, { ask:{ q:`What does the point <span class="nw">(${vs(at)}, ${vs(y)})</span> say?`, ok:"a", opts:[["a", A.at(at, y)], ["b", A.at(inv[0], inv[1])], ["c", A.at(at, bad)]],
      why:{ a:"Yes: the first number is along the bottom, and the second is up the side.", b:"That has the two numbers the wrong way round. The first one is along the bottom.", c:K === "down" ? `That is how much has gone. The graph shows how much is left.` : K === "half" ? "That is one step too early." : lin && q.n[1] ? `That leaves out the start. At 0, the graph is already at ${vs(r.c)}.` : `Read up from ${vs(at)} to the graph, then across to the side: ${vs(y)}.` } } });
    if(lv === "c") add("ax", "Which way round?", `Story 2: ${low(B.say(...q.n))}`, { ask:{ ms:900, q:`The graph can’t move. What goes along the bottom?`, ok:"a", opts:[["a", B.xt], ["b", B.yt], ["c", "It can be either"]], why:{ a:`Yes: ${axWhy(r, B, q)}`, b:`Test it with a point: (${vs(at)}, ${vs(y)}) would say “${bare(B.at(y, at))}”. That is the wrong way round.`, c:`Swap them, and the numbers on the graph would be wrong. Test the point (${vs(at)}, ${vs(y)}).` } } });
    S1(1, "s2");
    /* what the step, or the multiplier, means in the second story */
    if(lv !== "a"){
      const G3 = B.g(...q.n), sz = lin ? vs(Math.abs(r.m)) : "", Q = B.q || (lin ? `The graph goes ${r.m < 0 ? "down" : "up"} ${sz} for every 1 across. What does that mean here?` : r.t === "mul" ? `Every 1 across, the graph ${r.a > 1 ? "doubles" : "halves"}. What does that mean here?` : "");
      add("grad", lin ? "What does the step mean?" : r.t === "mul" ? "What does the multiplier mean?" : "Twice as much?", lin ? `The step has a unit of its own: ${low(B.yt.replace(/ \(.*/, ""))} for each ${unitX(B)}.` : r.t === "mul" ? "Look at how the heights change, one step at a time." : `Look at the heights for 2 and for 4.`, { ask:{ q:Q, ok:"a", opts:[["a", G3[0]], ["b", G3[1]], ["c", G3[2]]],
        why:{ a:lin ? `Yes: the gradient is ${vs(r.m)}, and that is what it means in this story.` : r.t === "mul" ? "Yes: the multiplier is the same every time, whatever the story is." : `Yes: ${v(2)} becomes ${v(4)}. Twice as far across is 4 times as high.`, b:lin ? "That turns it upside down. It is up the side for each 1 along the bottom." : r.t === "mul" ? "That is adding. The steps on this graph are not all the same size." : `${v(2)} becomes ${v(4)}. That is more than twice as much.`, c:lin ? (q.n[1] ? "That is the start. The step is how much it changes by, each time." : "That would be the start. This graph starts at 0.") : r.t === "mul" ? (r.a > 1 ? "It takes only 1. Look at the heights for 0 and 1." : "Half of what is left goes, each time. There is always some left.") : `${v(2)} becomes ${v(4)}. Compare them by dividing.` } }, w:[SENT(G3[0], { gate:"grad" })] });
    }
    S1(2, "s3");
    if(K === "down" && lv !== "a") add("zero", "Below 0?", "The graph gets to 0. Think about what comes after that in each story.", { ask:{ ms:1500, q:"In which story can the line keep going below 0?", ok:"b", keep:true, opts:[["a", A.t], ["b", B.t], ["c", C.t]], why:{ b:"Yes: a temperature can be below 0 °C. The other two stop at 0.", a:"Then the candle has burned away. It can’t be shorter than 0 cm.", c:"Then you have finished the novel. You can’t have fewer than 0 chapters left." } }, w:[SENT("The same line, but the stories stop in different places.", { gate:"zero" })] });
    add("dots", "Join the dots, or not?", "Could the number along the bottom be 2½?", { ask:{ ms:900, q:"In which story are only the dots real?", ok:"abc"[dotI], keep:true, opts:st.map((z, i) => ["abc"[i], z.t]), why:Object.fromEntries(st.map((z, i) => ["abc"[i], (z.j ? "" : "Yes. ") + z.w])) }, w:[SENT(`${nm(dotI)}: only the dots. The other two: join them.`, { gate:"dots" })] });
    if(lv !== "a"){ const D = s.odd(...q.n); add("odd", "The odd one out", "Work out the first few numbers for each one.", { ask:{ ms:1500, q:"Here are three more stories. Which one does <b>not</b> have this graph?", ok:"c", opts:[["a", D[0]], ["b", D[1]], ["c", D[2]]], why:{ c:`Yes. ${D[3]}`, a:`This one fits: ${eq1H(r)}. Try the first few numbers.`, b:`This one fits: ${eq1H(r)}. Try the first few numbers.` } } }); }
    add("same", "What stayed the same?", `Different subjects, different words, different units. ${lin ? "The start and the step" : r.t === "quad" ? "The way the steps grow" : "The start and the multiplier"} stayed the same, so the graph did too.`, { dur:1400, say:`One equation. Three stories.<ul class="mean">${st.map(z => `<li><small>${z.sub}</small>${z.g(...q.n)[0]}</li>`).join("")}</ul>`, w:[{ h:() => eq1H(r, true), ans:true }] });
    add("live", "Explore", `Drag the marker. The three stories change together. Click a story to put its words on the graph.`, { dur:900, side:exCard, sideKey:"live" });
  }
  const unitX = z => ({ ohm:"amp", map:"centimetre", tix:"ticket", taxi:"kilometre", plant:"week", chap:"night", candle:"hour", temp:"hour", chapL:"night" })[z.id] || "step";
  const axWhy = (r, z, q) => r.t === "add" ? `the graph goes ${r.m < 0 ? "down" : "up"} ${vs(Math.abs(r.m))} for every 1 across, and ${low(bare(z.g(...q.n)[0]))}.` : `test the point: ${low(z.at(2, val1(r, 2)))}`;

  /* ---------------- tab 2: the same story ---------------- */
  function stepsStory(add, q, R, set){
    const W = R.w, n = W.length, A = R.ask, hd = [`<i class="lv">${q.kind === "fence" ? "width" : q.kind === "cube" ? "edge" : q.kind === "ball" ? "s" : "h"}</i>`], xs = q.kind === "ball" ? Array.from({ length:Math.round(R.hi) + 1 }, (_, i) => i) : q.kind === "fence" ? Array.from({ length:5 }, (_, i) => R.hi * i / 4) : q.kind === "cube" ? [0, 1, 2, 3, 4] : [0, 1, 2, 3, 4].filter(x => x <= R.hi), sh = { candle:["left", "burned"], ball:["height", "fallen", "speed"], fence:["length", "area", "fence"], cube:["wire", "card", "clay"] }[q.kind], CC3 = ["q0", "q1", "q2"];
    const T = () => { const m = W.filter((w, i) => told2(i)).length; return cmpT([[{ fence:"width", cube:"edge", ball:"seconds", candle:"hours" }[q.kind]]].concat(sh.slice(0, m).map((h, i) => [h, CC3[i]])), xs.map(x => [vs(x)].concat(W.slice(0, m).map(w => vs(w.f(x)))))); };
    const told2 = i => S.step > IDX["g" + i] || S.step === IDX["g" + i] && S.pr >= .97;
    add("play", "Watch first", { candle:"Watch the candle. What can you measure?", ball:"Watch the ball. What can you measure?", fence:"Make the bed wider. The fence stays the same length. What can you measure?", cube:"Make the cube bigger. What can you measure?" }[q.kind], { dur:4200, lin:.04 });
    W.forEach((w, i) => {
      const P = {}; if(w.why) Object.keys(w.why).forEach(z => { P[z] = "the " + ({ up:"line that goes up", down:"line that goes down", curve:"curve that gets steeper", dcurve:"curve that goes down", hill:"curve that goes up and comes down", flat:"level line" })[z]; });
      if(set.pred && !w.noask) add("p" + i, `Predict: ${low1(w.t.replace(/ \(.*/, ""))}`, "Say why before you choose. We will check it with the graph.", { dur:800, ask:{ hold:true, ok:w.ok, q:w.q, opts:Object.keys(w.why).map(z => [z, "The " + P[z].slice(4), shp(z)]) } });
      add("g" + i, w.t.replace(/ \(.*/, ""), "", { dur:4200, lin:.04, tipNow:() => { const v = S.votes["p" + i], bad = v != null && v !== w.ok; return `${w.tip}${v == null ? "" : bad ? ` You chose ${P[v]}. ${w.why[v]}` : " Your prediction was right."}`; }, say:w.eq ? `${w.t.replace(/ \(.*/, "")}:<br>${w.eq.t === "quad" ? eq1H(w.eq) : eqGH(w.eq)}` : `${w.t.replace(/ \(.*/, "")}:<br>${w.eqh}`, w:i ? [] : [{ h:() => T(), tab:true }] });
    });
    add("sum", A[1], "Look at the graphs together.", { ask:{ ms:900, q:A[2], ok:"a", opts:A[3], why:A[4] }, w:[SENT(A[5], { gate:"sum" })] });
    const kinds = W.map((w, i) => w.k ? `${cap(sh[i])}: ${low1(({ every:"<b>for every</b>", start:"<b>a start and a step</b>", quad:"<b>growing steps</b>" })[w.k])}` : q.kind === "fence" ? `${cap(sh[i])}: <b>always the same</b>` : `${cap(sh[i])}: <b>a cubic</b>`);
    add("live", "Explore", { candle:"Drag along a graph. The candle and both graphs move together.", ball:"Drag along a graph. The ball and all three graphs move together.", fence:"Drag along a graph. Can you make the area bigger with the same fence?", cube:"Drag along a graph. Which one wins when the cube is small? Which one wins when it is big?" }[q.kind], { dur:900, side:storyLive, sideKey:"live", w:[SENT(kinds.join("<br>"))] });
  }
  const low1 = s => /^[A-Z][a-z]/.test(s) ? s[0].toLowerCase() + s.slice(1) : s;

  /* ---------------- tabs 3 and 5: the table and the wall are laid over the board ---------------- */
  const kindsT = lvl => () => `<table class="kinds">${(lvl === "a" ? [["step", "Same step"], ["quad", "Growing steps"], ["mul", "Multiply"]] : KINDS.filter(k => lvl === "c" || !k.path).map(k => [k.id, k.name])).map(([id, t]) => { const K = GK(id); return `<tr style="--c:${K.c}"><td><b>${t}</b>${cap1(K.long)}</td><td>${K.eqs}</td></tr>`; }).join("")}</table>`;
  const EQK = { every:`${y_} = ${LV("m")}${x_}`, start:`${y_} = ${LV("c")} + ${LV("m")}${x_}`, quad:`${y_} = ${k_}${x_}<sup>2</sup>`, mul:`${y_} = ${LV("c")} × ${LV("a")}<sup>${x_}</sup>`, share:`${y_} = ${kF(k_, x_)}` }, cap1 = s => /^[a-z]/.test(s) ? cap(s) : s;
  const GK = id => id === "step" ? { id, name:"Same step", head:"The step", long:"the step stays the same", eqs:kE(EQK.start), c:"#c2410c", b:"#ffedd5", mini:"start" } : (k => Object.assign({}, k, { head:k.id === "every" ? `${y_} ÷ ${x_}` : k.id === "share" ? `${x_} × ${y_}` : cap(k.same), long:`${k.same.replace("y ÷ x", `${y_} ÷ ${x_}`).replace("x × y", `${x_} × ${y_}`)} stays the same`, eqs:kE(EQK[id]), mini:id }))(kindBy(id));
  function stepsSort(add, q, R, set){
    add("live", "Sort them", "Drag each card to the group it belongs to, or click the group. Ask: what stays the same?", { dur:700, side:() => "", sideKey:"live", w:[{ h:kindsT(q.lvl), tab:true }] });
  }
  function stepsWall(add, q, R, set){
    add("live", "The wall", "Read down: one relationship, in every subject. Read across: one subject has all of them. Click a card to open it.", { dur:700, side:() => "", sideKey:"live", w:[{ h:kindsT("c"), tab:true }] });
  }

  /* ---------------- tab 4: share ---------------- */
  function stepsShare(add, q, R, set){
    const { c, k } = R, X = xsOf(q), a = X.a, b = X.b, d = X.d, KU = c.$ ? money(k) : `${vs(k)}${c.un ? " " + c.un : ""}`, yv = v => c.$ ? money(v) : vs(v), T = () => { const n = S.step > IDX.more || doneS("more") ? X.all : [a]; return cmpT([[c.xt.replace(/ \(.*/, "")], [c.yt.replace(/ \(.*/, "").replace("Distance between them", "Apart")], [`${x_} × ${y_}`, "cT"]], n.map(x => [vs(x), yv(k / x), told("same") ? yv(k) : "?"]), S.step === IDX.dbl ? n.indexOf(b) : null); };
    add("one", "Start with one", `${cap(c.x(a))}: ${c.y(k / a)}. ${q.kind === "garden" ? `${vs(a)} × ${vs(k / a)} = ${vs(k)}.` : ""}`, { dur:1400, w:[{ h:T, tab:true }] });
    add("more", "More of them", { garden:"Every bed starts in the same corner. Watch the opposite corner.", trip:"Every speed has its own time. Each rectangle is speed × time.", house:"Every number of friends has its own cost. Each rectangle is friends × cost.", wave:"Each rectangle is ripples a second × the distance between them." }[q.kind], { dur:4600, lin:.05 });
    const s1 = r6(a + k / a), wa = k / b;
    add("same", "What stays the same?", "Look at two of the rectangles. Compare their sides, and then their areas.", { ask:{ ms:900, q:"What is the same for every one of them?", ok:"p", opts:[["s", `${cap(c.xn)} + ${c.yn}`], ["d", `${cap(c.xn)} ${MINUS} ${c.yn}`], ["p", `${cap(c.xn)} × ${c.yn}`]], why:{ p:`Yes: it is always the ${c.kn}, ${KU}.`, s:`${vs(a)} + ${vs(k / a)} = ${vs(s1)}, but ${vs(b)} + ${vs(wa)} = ${vs(b + wa)}.`, d:`Compare two of them: the differences are not the same.` } }, w:[SENT(`${cap(c.xn)} × ${c.yn} = <b>${KU}</b>, always.`, { gate:"same" })] });
    add("dbl", c.tw.includes("friends") ? "Twice as many" : "Twice as much", `Go from ${vs(a)} to ${vs(2 * a)}.`, { ask:{ ms:1300, q:c.tw, ok:"a", opts:c.tr.map((t, i) => ["abc"[i], t]), why:{ a:`Yes: ${vs(a)} × ${yv(k / a)} and ${vs(2 * a)} × ${yv(k / a / 2)} are both ${yv(k)}.`, b:`Then ${vs(2 * a)} × ${yv(2 * k / a)} would be ${yv(4 * k)}. That is too much.`, c:`Check it: ${vs(2 * a)} × ${yv(k / a - 2)} = ${yv(2 * a * (k / a - 2))}, not ${yv(k)}.` } }, w:[SENT(`Double one, and the other is <b>halved</b>.`, { gate:"dbl" })] });
    add("curve", c.dots ? "Its graph" : "Join the corners", c.dots ? "You can’t have 2½ friends, so only the dots are real. The curve shows the pattern." : "Every point on this curve is the corner of a rectangle with the same area. It is called a <b>hyperbola</b>.", { dur:2600, lin:.06, say:"The rectangles change.<br>Their area doesn’t." });
    if(q.lvl !== "a") add("never", "Does it touch the axis?", "Imagine going much further across.", { ask:{ ms:2600, q:c.zq, ok:"n", keep:true, opts:[["n", "No"], ["y", `Yes, when the ${c.xn} is ${vs(k)}`], ["z", "Yes, in the end"]], why:{ n:`Right: ${c.zn}. 0 times anything is 0, not ${yv(k)}.`, y:`Then ${c.yn} is ${yv(1)}, because ${vs(k)} × ${yv(1)} = ${yv(k)}.`, z:`0 times anything is 0. It can never be ${yv(k)}.` } }, w:[SENT("The curve gets closer and closer to each axis. It never touches it. A line like that is called an <b>asymptote</b>.", { gate:"never" })] });
    const kH = PU(c.$ ? money(k) : vs(k));
    add("rule", "The equation", `${x_} × ${y_} = ${yv(k)}. Now write it as ${y_} = …`, { ask:{ ms:500, q:"Which equation fits?", ok:"a", opts:[["a", EQ(`${y_} = ${kF(yv(k), x_)}`)], ["b", EQ(`${y_} = ${vs(k)}${x_}`)], ["c", EQ(`${y_} = ${vs(k)} ${MINUS} ${x_}`)]], why:{ a:`Yes: divide the ${c.kn} by the ${c.xn}.`, b:`Try ${x_} = ${vs(a)}: that gives ${vs(k * a)}. The product should be ${vs(k)}.`, c:`Try ${x_} = ${vs(a)}: that gives ${vs(k - a)}, not ${vs(k / a)}.` } }, w:[{ h:EQ(`${y_} = ${kF(kH, x_)}`), ans:true, gate:"rule" }, SENT(`${y_} <b>varies inversely as</b> ${x_}: ${EQ(`${y_} ∝ ${kF(1, x_)}`)}. The number that never changes, ${yv(k)}, is the <b>constant of variation</b>.`, { gate:"rule" })] });
    const o = T4[c.other], ok = q.kind === "house" ? null : k;
    if(ok) add("other", "The same graph, another story", `${o.say(k)} The curve has not moved.`, { dur:1800, say:`${cap(o.xn)} × ${o.yn}<br>= ${vs(k)} ${o.un}` });
    add("live", "Explore", `Drag the corner along the curve. Then change the ${c.kn}.`, { dur:900, side:shareCard, sideKey:"live" });
  }
  /* the numbers for a share question: a first width, its double, and a few more, all with whole-number partners when there are some */
  function xsOf(q){
    const k = q.k; if(q.kind === "house") return { a:4, b:8, d:2, all:[2, 3, 4, 6, 8, 12], X:13, Y:k / 2 * 1.12, x0:1 };
    const F = [], H = 13.4; for(let i = 1; i <= k; i++) if(k % i === 0) F.push(i);
    const near2 = A => A.slice().sort((p, q2) => Math.abs(p - Math.sqrt(k / 2)) - Math.abs(q2 - Math.sqrt(k / 2)))[0], a = near2(F.filter(f => k % (2 * f) === 0 && k / f <= 12 && 2 * f <= 12)) || near2(F.filter(f => k / f <= 12)) || k / 6, all = [...new Set(F.filter(x => x <= 12 && k / x <= 12).concat([a, 2 * a]))].sort((p, q2) => p - q2);
    return { a, b:2 * a, d:a / 2, all, X:H, Y:H, x0:1 };
  }
  function stepsWhich(add, q, R, set){
    const { w, k } = R, inv = !!w.inv, yw = w.y, xn = w.xt.replace(/ \(.*/, "").toLowerCase(), yn = w.yt.replace(/ \(.*/, "").toLowerCase(), T = () => cmpT([[w.xt], [w.yt], ...(told("kk") ? [[inv ? `${x_} × ${y_}` : `${y_} ÷ ${x_}`, "cT"]] : [])], [[w.x0, w.y0]].concat(told("use") ? [[w.x1, w.y1]] : []).map(p => [vs(p[0]), w.$ ? money(p[1]) : vs(p[1])].concat(told("kk") ? [w.$ ? money(k) : vs(k)] : [])));
    add("fact", "What we know", "One pair of numbers is enough, if you know which kind of relationship it is.", { dur:900, w:[{ h:T, tab:true }] });
    add("w", "Direct or inverse?", "Test it: make one twice as big. What happens to the other?", { ask:{ ms:1300, q:w.tw, ok:inv ? "h" : "d", keep:true, opts:[["d", cap(yw(2 * w.y0))], ["h", cap(yw(w.y0 / 2))], ["s", cap(yw(w.y0))]], why:{ d:inv ? w.m : `Yes: twice as much. That is <b>direct variation</b>.`, h:inv ? `Yes: half as much. That is <b>inverse variation</b>.` : w.m, s:`It does change. ${w.m}` } }, w:[SENT(inv ? `<b>Inverse</b> variation: ${EQ(`${y_} ∝ ${kF(1, x_)}`)}, so ${EQ(`${y_} = ${kF(k_, x_)}`)}` : `<b>Direct</b> variation: ${EQ(`${y_} ∝ ${x_}`)}, so ${EQ(`${y_} = ${k_}${x_}`)}`, { gate:"w" })] });
    const [sy, sx] = w.sn || [w.yn, w.xn], way = v => `<span class="wayS">${v}</span>`, r3 = inv ? "proportional to the reciprocal of" : "proportional to";
    add("say", "Three ways to say it", `There is more than one way to say this in words.${inv ? " Inverse variation is also called <b>indirect</b> variation." : ""}`, Object.assign({ dur:700, w:[{ h:`<div class="ways">The ${sy}${way(inv ? "varies inversely as" : "varies directly as")}${way(inv ? "is inversely proportional to" : "is directly proportional to")}${way("is " + r3)}the ${sx}.</div>`, tab:true, gate:q.lvl === "a" ? null : "say" }] },
      q.lvl === "a" ? {} : { ask:{ ms:400, q:`The ${sy} varies ${inv ? "inversely" : "directly"} as the ${sx}. Which one says the same thing?`, ok:"r", opts:[["r", `The ${sy} is ${r3} the ${sx}.`], ["o", `The ${sy} is ${inv ? "proportional to" : "proportional to the reciprocal of"} the ${sx}.`], ["g", `When one goes up, the other goes ${inv ? "down" : "up"}.`]], why:{ r:inv ? `Yes. The reciprocal of ${vs(w.x0)} is ${kF(1, vs(w.x0))}. Double ${vs(w.x0)}, and its reciprocal is halved.` : `Yes: multiply one by any number, and the other is multiplied by it too.`, o:inv ? `Then twice one would give twice the other. That is direct variation.` : `Then twice one would give half of the other. That is inverse variation.`, g:`That is true, but it doesn’t say enough. ${inv ? "A candle gets shorter as time goes up, and that isn’t inverse variation." : "A taxi with a start fee costs more when you go further, and that isn’t direct variation."}` } } }));
    add("kk", `Find ${k_}`, inv ? `In an inverse variation, the product never changes. It is ${k_}, the <b>constant of variation</b>.` : `In a direct variation, ${y_} ÷ ${x_} never changes. It is ${k_}, the <b>constant of variation</b>.`, { ask:{ ms:700, q:`Use ${x_} = ${vs(w.x0)} and ${y_} = ${vs(w.y0)}. What is ${k_}?`, ok:"a", opts:[["a", `${inv ? `${vs(w.x0)} × ${vs(w.y0)}` : `${vs(w.y0)} ÷ ${vs(w.x0)}`} = ${vs(k)}`], ["b", inv ? `${vs(w.y0)} ÷ ${vs(w.x0)} ${isInt(r6(w.y0 / w.x0 * 100)) ? "=" : "≈"} ${vs(w.y0 / w.x0)}` : `${vs(w.x0)} × ${vs(w.y0)} = ${vs(w.x0 * w.y0)}`], ["c", `${vs(w.x0)} + ${vs(w.y0)} = ${vs(w.x0 + w.y0)}`]], why:{ a:`Yes. ${w.km(k)}`, b:inv ? `That is for direct variation. Here it is the product that stays the same.` : `That is for inverse variation. Here it is ${y_} ÷ ${x_} that stays the same.`, c:`Adding them doesn’t help: nothing stays the same when you add them.` } }, w:[{ h:EQ(inv ? `${y_} = ${kF(PU(vs(k)), x_)}` : `${y_} = ${PU(vs(k))}${x_}`), ans:true, gate:"kk" }] });
    const far = Math.abs(w.x1 - w.x0) > w.y0 * 1.5 && inv, ad = r6(w.y0 + (inv ? w.x0 - w.x1 : w.x1 - w.x0)), bad2 = !far && ad > 0 && ad !== w.y1 ? ad : w.x1 > w.x0 ? r6(w.y0 / 2) : r6(w.y0 * 2), added = bad2 === ad, alt = inv ? w.y0 * w.x1 / w.x0 : w.y0 * w.x0 / w.x1;
    add("use", "Use it", `Put ${x_} = ${vs(w.x1)} into the equation.`, { ask:{ ms:1200, q:w.f(vs(w.x1)), ok:"a", opts:[["a", cap(yw(w.y1))], ["b", cap(apxW(yw, alt))], ["c", cap(yw(bad2))]], why:{ a:`Yes: ${inv ? `${vs(k)} ÷ ${vs(w.x1)}` : `${vs(k)} × ${vs(w.x1)}`} = ${vs(w.y1)}.`, b:`That would be right for ${inv ? "direct" : "inverse"} variation. ${w.m2}`, c:added ? `That ${inv ? "adds to one and takes away from the other" : "adds the same number to both"}. ${inv ? "The product" : `${y_} ÷ ${x_}`} has to stay ${vs(k)}.` : `${x_} isn’t ${w.x1 > w.x0 ? "twice" : "half"} of ${vs(w.x0)}. Use the product: it has to stay ${vs(k)}.` } } });
    add("live", "Explore", `Drag the point along the graph. What stays the same?`, { dur:900, side:whichCard, sideKey:"live" });
  }
  /* four pairs: is it direct, inverse, or neither? */
  const KD = { dir:"Direct variation", inv:"Inverse variation", no:"Neither" }, q2 = v => `${isInt(r6(v * 100)) ? "" : "≈ "}${vs(v)}`;
  function stepsTest(add, q, R, set){
    const { w, v, k } = R, yv = y => w.$ ? money(y) : vs(y), a = w.a, A = v(a), B = v(2 * a), rat = r6(B / A), Qs = w.xs.map(x => q2(v(x) / x)).join(", "), Ps = w.xs.map(x => q2(v(x) * x)).join(", "), kd = w.kd;
    const T = () => cmpT([[w.xt], [w.yt], ...(told("test") ? [[`${y_} ÷ ${x_}`, kd === "dir" ? "cT" : ""], [`${x_} × ${y_}`, kd === "inv" ? "cT" : ""]] : [])], w.xs.map(x => [vs(x), yv(v(x))].concat(told("test") ? [q2(v(x) / x), q2(v(x) * x)] : [])), S.step === IDX.dbl ? w.xs.indexOf(2 * a) : null);
    add("pts", "Four pairs", "Each pair is a point on the graph.", { dur:1700, w:[{ h:T, tab:true }] });
    add("dbl", "Make one twice as big", `Go from ${w.X(a)} to ${w.X(2 * a)}. Read the two values.`, { ask:{ ms:1300, q:w.dq, ok:rat === 2 ? "d" : rat === .5 ? "h" : "n", keep:true, opts:[["d", "It doubles"], ["h", "It halves"], ["n", "Something else"]], why:{ d:rat === 2 ? `Yes: ${yv(A)} becomes ${yv(B)}.` : `Twice ${yv(A)} is ${yv(2 * A)}. It ${rat === 1 ? "stays at" : "becomes"} ${yv(B)}.`, h:rat === .5 ? `Yes: ${yv(A)} becomes ${yv(B)}.` : `Half of ${yv(A)} is ${yv(A / 2)}. It ${rat === 1 ? "stays at" : "becomes"} ${yv(B)}.`, n:rat === 2 || rat === .5 ? `Look again: ${yv(A)} becomes ${yv(B)}.` : `Yes: ${yv(A)} ${rat === 1 ? "stays the same" : `becomes ${yv(B)}, not ${yv(2 * A)} and not ${yv(A / 2)}`}.` } } });
    add("test", "Test every pair", rat === 2 || rat === .5 ? `That is a clue, from two pairs. Now test all four.` : `That already says a lot. Now test all four pairs.`, { ask:{ ms:1300, q:"What is the same for all four pairs?", ok:kd === "dir" ? "q" : kd === "inv" ? "p" : "n", keep:true, opts:[["q", EQ(`${y_} ÷ ${x_}`)], ["p", EQ(`${x_} × ${y_}`)], ["n", "Neither of them"]], why:{ q:`${kd === "dir" ? "Yes. " : ""}${y_} ÷ ${x_}: ${Qs}.`, p:`${kd === "inv" ? "Yes. " : ""}${x_} × ${y_}: ${Ps}.`, n:kd === "no" ? `Right. ${y_} ÷ ${x_}: ${Qs}. ${x_} × ${y_}: ${Ps}.` : `Work them out: ${kd === "dir" ? `${y_} ÷ ${x_} is ${Qs}` : `${x_} × ${y_} is ${Ps}`}.` } } });
    const eq = kd === "dir" ? `${y_} = ${PU(vs(k))}${x_}` : kd === "inv" ? `${y_} = ${kF(PU(vs(k)), x_)}` : w.eq;
    add("is", KD[kd], kd === "dir" ? `${y_} ÷ ${x_} is always ${vs(k)}. The graph is a straight line that starts at (0, 0).` : kd === "inv" ? `${x_} × ${y_} is always ${vs(k)}. The graph is a <b>hyperbola</b>: it gets closer and closer to each axis, and never touches it.` : w.why, { dur:2400, lin:.06, w:[{ h:EQ(eq), ans:true }, SENT(kd === "dir" ? `${y_} <b>varies directly as</b> ${x_}: ${EQ(`${y_} ∝ ${x_}`)}. The constant of variation is ${vs(k)}.` : kd === "inv" ? `${y_} <b>varies inversely as</b> ${x_}: ${EQ(`${y_} ∝ ${kF(1, x_)}`)}. The constant of variation is ${vs(k)}.` : `<b>Neither</b> direct nor inverse.`)] });
    add("live", "Explore", `Drag the point along the graph. Watch ${y_} ÷ ${x_} and ${x_} × ${y_}.`, { dur:900, side:testCard, sideKey:"live" });
  }
  const apxW = (yw, v) => { const t = Math.abs(v * 10 - Math.round(v * 10)) < 1e-6 ? yw(v) : "about " + yw(Math.round(v)); return t; };

  /* =====================================================================
     THE PICTURES of the three stories: x is how far along, y the value there. 150 by 92.
     ===================================================================== */
  const R_ = (x, y, w, h, f, ex) => `<rect x="${(+x).toFixed(1)}" y="${(+y).toFixed(1)}" width="${Math.max(0, w).toFixed(1)}" height="${Math.max(0, h).toFixed(1)}" fill="${f}"${ex || ""}/>`, P_ = (d, c, w, ex) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w || 2}" stroke-linecap="round" stroke-linejoin="round"${ex || ""}/>`, T_ = (x, y, t, s, c, a) => `<text x="${(+x).toFixed(1)}" y="${(+y).toFixed(1)}" font-size="${s || 12}" text-anchor="${a || "middle"}" fill="${c || "#334155"}" font-weight="850"${s > 13.5 ? ' class="bt"' : ""}>${t}</text>`;
  const many = (n, max, f) => { let h = ""; for(let i = 0; i < Math.min(max, n); i++) h += f(i); return h; };
  const PIC = {
    ohm:(x, y, hi) => { const g = (cx, v, t, m) => { const a = Math.PI * (1.18 - 1.36 * clamp(v / m, 0, 1)), r = 17; return `<circle cx="${cx}" cy="40" r="25" fill="#fff" stroke="#0f766e" stroke-width="3"/>` + P_(`M${cx} 46L${(cx + r * Math.cos(a)).toFixed(1)} ${(46 - r * Math.sin(a)).toFixed(1)}`, "#c2410c", 3) + T_(cx, 60, t, 9) + T_(cx, 84, `${vs(v, 1)} ${t === "A" ? "amps" : "volts"}`, 12.5, "#0f172a"); }; return P_("M56 40H94M8 40H6V8H144V40H142", "#94a3b8", 2.5) + `<path d="M62 8l4-5 6 10 6-10 6 10 4-5" fill="#fff" stroke="#334155" stroke-width="2.5" stroke-linejoin="round"/>` + g(33, x, "A", hi.x) + g(117, y, "V", hi.y); },
    map:(x, y, hi) => { const w = 122 * x / hi.x; return R_(4, 4, 142, 62, "#dcfce7", ' rx="6" stroke="#86efac" stroke-width="1.5"') + P_("M4 48C40 30 60 62 146 34", "#7dd3fc", 7) + P_("M4 20C50 34 90 6 146 18", "#fbbf24", 3) + `<circle cx="12" cy="40" r="4" fill="#dc2626"/><circle cx="${(12 + w).toFixed(1)}" cy="40" r="4" fill="#dc2626"/>` + P_(`M12 40H${(12 + w).toFixed(1)}`, "#dc2626", 2, ' stroke-dasharray="4 3"') + R_(4, 70, 142, 13, "#fef9c3", ' stroke="#ca8a04" stroke-width="1.2"') + P_(Array.from({ length:hi.x + 1 }, (_, i) => `M${(12 + 122 * i / hi.x).toFixed(1)} 70v6`).join(""), "#a16207", 1.4) + T_(clamp(12 + w / 2, 30, 116), 34, `${vs(y, 1)} km`, 12.5, "#0f172a"); },
    tix:(x, y) => many(Math.floor(x + 1e-6), 8, i => `<g transform="translate(${8 + i * 21} ${26 + (i % 2) * 10}) rotate(-7)"><path d="M0 0h34v8a4 4 0 0 0 0 8v8H0v-8a4 4 0 0 0 0-8z" fill="${["#fecaca", "#fde68a", "#bbf7d0", "#bfdbfe", "#ddd6fe", "#fbcfe8", "#fed7aa", "#99f6e4"][i]}" stroke="#64748b" stroke-width="1.2"/></g>`) + T_(75, 86, `${vs(Math.floor(x + 1e-6))} ${Math.floor(x + 1e-6) === 1 ? "ticket" : "tickets"}: ${money(y)}`, 12.5, "#0f172a"),
    taxi:(x, y, hi) => { const X = 10 + 104 * x / hi.x; return R_(42, 2, 66, 30, "#0f172a", ' rx="6"') + T_(75, 23, money(y), 18, "#fde047") + P_("M4 82H146", "#94a3b8", 3) + P_("M10 76v6M114 76v6", "#94a3b8", 2) + `<g transform="translate(${X.toFixed(1)} 58)"><path d="M0 20v-9l5-2 5-8h13l6 8 5 2v9z" fill="#facc15" stroke="#334155" stroke-width="1.6" stroke-linejoin="round"/><path d="M12 9l3-5h7l4 5z" fill="#e0f2fe"/><circle cx="8" cy="20" r="4" fill="#334155"/><circle cx="26" cy="20" r="4" fill="#334155"/></g>` + T_(140, 54, `${vs(x, 1)} km`, 11, "#64748b", "end"); },
    plant:(x, y, hi) => { const H = 62 * y / hi.y, by = 74; let lv = ""; for(let i = 1; i * 11 < H; i++){ const s = i % 2 ? 1 : -1, yy = by - i * 11; lv += `<path d="M75 ${yy}q${s * 9} ${-9} ${s * 17} ${-3}q${-s * 7} ${8} ${-s * 17} ${3}z" fill="#22c55e"/>`; } return P_(`M75 ${by}V${(by - H).toFixed(1)}`, "#16a34a", 4) + lv + `<circle cx="75" cy="${(by - H).toFixed(1)}" r="4" fill="#4ade80"/>` + `<path d="M61 ${by}h28l-4 16H65z" fill="#c2703d"/>` + P_(`M112 ${by}V${by - 62}`, "#94a3b8", 2) + P_(`M108 ${(by - H).toFixed(1)}h8`, "#c2410c", 3) + T_(120, clamp(by - H + 4, 12, 78), `${vs(y, 1)} cm`, 12.5, "#0f172a", "start"); },
    chap:(x, y, hi) => { const n = Math.round(hi.y), w = Math.min(13, 138 / Math.ceil(n / 2)), k = Math.ceil(n / 2), y1 = Math.round(y); return Array.from({ length:n }, (_, i) => R_(75 - k * w / 2 + (i % k) * w, 14 + Math.floor(i / k) * 27, w - 2.5, 22, i < y1 ? "#8b5cf6" : "#ede9fe", ' rx="2" stroke="#7c3aed" stroke-width=".8"')).join("") + T_(75, 86, `${vs(y1)} read`, 12.5, "#0f172a"); },
    candle:(x, y, hi) => { const H = 58 * y / hi.y, by = 82; return P_(`M36 ${by}H114`, "#94a3b8", 3) + R_(62, by - 58, 26, 58, "none", ' stroke="#fdba74" stroke-dasharray="3 3"') + R_(62, by - H, 26, H, "#fef3c7", ' stroke="#d97706" stroke-width="1.8" rx="2"') + (y > .01 ? P_(`M75 ${(by - H).toFixed(1)}v-5`, "#334155", 2) + `<path d="M75 ${(by - H - 18).toFixed(1)}c6 7 5 13 0 13s-6-6 0-13z" fill="#f97316"/>` : "") + T_(98, clamp(by - H / 2 + 4, 20, 80), `${vs(y, 1)} cm`, 12.5, "#0f172a", "start"); },
    temp:(x, y, hi) => { const lo = Math.min(0, hi.lo || 0), H = v => 64 - 52 * (v - lo) / (hi.y - lo); return R_(0, 0, 150, 92, mixC("#fed7aa", "#312e81", clamp(x / hi.x, 0, 1)), ' rx="8" opacity=".28"') + R_(66, 6, 18, 66, "#fff", ' rx="9" stroke="#64748b" stroke-width="2"') + `<circle cx="75" cy="76" r="12" fill="#dc2626" stroke="#64748b" stroke-width="2"/>` + R_(71, H(y), 8, 76 - H(y), "#dc2626", ' rx="3"') + P_(`M86 ${H(0).toFixed(1)}h6`, "#334155", 2) + T_(96, H(0) + 4, "0", 10, "#334155", "start") + T_(56, 42, `${vs(y, 1)} °C`, 14, "#0f172a", "end"); },
    chapL:(x, y, hi) => { const n = Math.round(hi.y), k = Math.ceil(n / 2), w = Math.min(13, 138 / k), y1 = Math.round(y); return Array.from({ length:n }, (_, i) => R_(75 - k * w / 2 + (i % k) * w, 14 + Math.floor(i / k) * 27, w - 2.5, 22, i >= n - y1 ? "#8b5cf6" : "#fff", ' rx="2" stroke="#c4b5fd" stroke-width=".9"')).join("") + T_(75, 86, `${vs(y1)} left`, 12.5, "#0f172a"); },
    land:(x, y, hi) => { const s = 66 * x / hi.x, n = Math.max(1, Math.floor(x + 1e-6)); let g = ""; for(let i = 1; i < n + 1 && i < x; i++){ const p = s * i / x; g += `M${(42 + p).toFixed(1)} ${(74 - s).toFixed(1)}v${s.toFixed(1)}M42 ${(74 - p).toFixed(1)}h${s.toFixed(1)}`; } return R_(4, 4, 142, 74, "#dcfce7", ' rx="6" stroke="#86efac" stroke-width="1.5"') + P_("M4 60C40 42 80 70 146 38", "#7dd3fc", 6) + R_(42, 74 - s, s, s, "#0d9488", ' fill-opacity=".45" stroke="#0f766e" stroke-width="2"') + P_(g, "#0f766e", 1) + T_(75, 90, `${vs(x, 1)} cm wide: ${vs(y, 1)} km²`, 12, "#0f172a"); },
    trol:(x, y, hi) => { const L = 128 * y / hi.y, px = 10 + L * .97, py = 12 + L * .42; let d = ""; const st = Math.floor(x + 1e-6); for(let i = 0; i <= st; i++){ const l = 128 * i * i / (hi.x * hi.x); d += `<circle cx="${(10 + l * .97 + 3).toFixed(1)}" cy="${(12 + l * .42 - 4).toFixed(1)}" r="5" fill="#fdba74" opacity=".6"/>`; } return `<path d="M6 14L140 72H6z" fill="#e2e8f0" stroke="#94a3b8" stroke-width="1.6" stroke-linejoin="round"/>` + d + `<circle cx="${(px + 3).toFixed(1)}" cy="${(py - 4).toFixed(1)}" r="6.5" fill="#c2410c"/>` + T_(50, 88, `${vs(x, 1)} s: ${vs(y, 1)} cm`, 12.5, "#0f172a"); },
    mos:(x, y, hi, r) => { const p = r.k, side = Math.round(Math.sqrt(p)), n = Math.floor(x + 1e-6), s = (side === 2 ? 34 : 23), gp = 3, C4 = ["#fca5a5", "#93c5fd", "#fde68a", "#86efac", "#c4b5fd", "#fdba74", "#67e8f9", "#f9a8d4", "#a7f3d0"]; let h = ""; for(let i = 0; i < p; i++){ const X = 75 - (side * (s + gp)) / 2 + (i % side) * (s + gp), Y = 2 + Math.floor(i / side) * (s + gp); h += R_(X, Y, s, s, n ? C4[i] : "#f8fafc", ' stroke="#64748b" stroke-width="1.2"'); if(n > 1){ let d = ""; for(let j = 1; j < n; j++) d += `M${(X + s * j / n).toFixed(1)} ${Y}v${s}M${X.toFixed(1)} ${(Y + s * j / n).toFixed(1)}h${s}`; h += P_(d, "#64748b", .9); } } return h + T_(75, 89, `${vs(n)} across: ${vs(y)} tiles`, 12, "#0f172a"); },
    alg:(x, y, hi) => { const f = Math.sqrt(clamp(y / hi.y, 0, 1)); return `<ellipse cx="75" cy="38" rx="68" ry="34" fill="#bae6fd" stroke="#0284c7" stroke-width="2"/><ellipse cx="75" cy="38" rx="${(66 * f).toFixed(1)}" ry="${(32 * f).toFixed(1)}" fill="#22c55e" fill-opacity=".85"/>` + T_(75, 88, `${near(r6(y))} m²`, 12.5, "#0f172a"); },
    oct:(x, y, hi, r) => { let d = "M6 38", w = 1.2 * y / r.c; for(let i = 1; i <= 276; i++){ const X = 6 + i / 2; d += `L${X.toFixed(1)} ${(38 - 24 * Math.sin(2 * Math.PI * w * i / 276)).toFixed(1)}`; } return P_("M6 38H144", "#e2e8f0", 2) + P_(d, "#0f766e", 2.4) + T_(75, 86, `${isInt(r6(y)) ? vs(y * 100) : "about " + vs(y * 100, 0)} a second`, 12.5, "#0f172a"); },
    pap:(x, y, hi, r) => { const n = Math.floor(x + 1e-6), w = 118 / Math.pow(2, n / 2), t = clamp(y * 1.6, 1.6, 52); return R_(75 - w / 2, 66 - t, w, t, "#fff", ' stroke="#334155" stroke-width="1.6"') + (y > 1 && t / y > 1.2 ? P_(Array.from({ length:Math.round(y) - 1 }, (_, i) => `M${(75 - w / 2).toFixed(1)} ${(66 - t * (i + 1) / y).toFixed(1)}h${w.toFixed(1)}`).join(""), "#94a3b8", .8) : R_(75 - w / 2 + 1, 66 - t + 1, w - 2, t - 2, "#e2e8f0")) + P_("M10 68H140", "#94a3b8", 2) + T_(75, 86, `${pl(Math.round(y), "layer")}`, 12.5, "#0f172a"); },
    iod:(x, y, hi) => { const n = hi.y, k = 16, on = Math.round(y); return Array.from({ length:n }, (_, i) => { const j = (i * 37) % n; return `<circle cx="${(15 + (i % k) * 8).toFixed(1)}" cy="${10 + Math.floor(i / k) * 15}" r="3.4" fill="${j < on ? "#7c3aed" : "#e2e8f0"}"/>`; }).join("") + T_(75, 86, `${near(r6(y))} mg left`, 12.5, "#0f172a"); },
    pipe:(x, y, hi) => { const L = 68 * y / hi.y, pp = (X, H, o) => `<g opacity="${o}">` + R_(X, 72 - H, 12, H, "#fcd34d", ' stroke="#a16207" stroke-width="1.4" rx="2"') + `<path d="M${X + 2} 72l4 10 4-10z" fill="#d97706"/>` + (H > 14 ? R_(X + 2.5, 64, 7, 3, "#78350f") : "") + `</g>`; let h = ""; for(let i = 0; i <= Math.floor(x + 1e-6); i++) h += pp(8 + i * 14, 68 * Math.pow(.5, i), .45); return h + pp(8 + x * 14, L, 1) + T_(144, 40, `${near(r6(y))} cm`, 12.5, "#0f172a", "end"); },
    team:(x, y, hi) => { const n = hi.y, k = 16, on = Math.round(y); return Array.from({ length:n }, (_, i) => R_(11.5 + (i % k) * 8, 7 + Math.floor(i / k) * 15, 6.4, 11, (Math.floor(i % k) * Math.ceil(n / k) + Math.floor(i / k)) < on ? "#c2410c" : "#f1f5f9", ' rx="2"')).join("") + T_(75, 86, `${pl(on, "player")} left`, 12.5, "#0f172a"); }
  };
  const picOf = (z, r, x, hi) => { const X = z.j ? x : Math.floor(x + 1e-6); return `<svg class="pcS" viewBox="0 0 150 92" aria-hidden="true">${PIC[z.id](X, val1(r, X), hi, r)}</svg>`; };

  /* =====================================================================
     TAB 1: the graph that never moves
     ===================================================================== */
  const CLN = "#0f766e", CS = COL.step;
  const top1 = (r, X) => 1.1 * Math.max(val1(r, 0), val1(r, X)), stI = k => { let i = -1; ["s1", "s2", "s3"].forEach((s, j) => { if(IDX[s] != null && k >= IDX[s]) i = j; }); return i; };
  /* the words on the axes at step k: [across, up, are they money, colour] */
  function wordsAt(k){
    const { st } = S.R, id = idAt(k), Q = ["?", "?", false, COL.unk]; if(k === 0) return Q;
    if(id === "look"){ const s = S.ideaSel != null && S.ideas ? S.ideas[S.ideaSel] : null; return s ? [cap(s[0]), cap(s[1]), false, COL.times] : Q; }
    if(id === "live"){ const L = needLive(); if(L.i === "o"){ const s = S.ideas && S.ideas[S.ideaSel] || ["", ""]; return [cap(s[0]), cap(s[1]), false, COL.times]; } const z = st[L.i]; return [z.xt, z.yt, z.$, null]; }
    if(id === "ax") return rv(k, "ax") > .5 ? [st[1].xt, st[1].yt, st[1].$, null] : Q; if(id === "odd") return Q;
    if(id === "same") return [st.map(z => z.xt.replace(/ \(.*/, "")).join(" · "), st.map(z => z.yt.replace(/ \(.*/, "")).join(" · "), false, null];
    if(id === "dots" && rv(k, "dots") > 0){ const z = st.find(q => !q.j); return [z.xt, z.yt, z.$, null]; }
    if(id === "zero" && rv(k, "zero") > 0) return [st[1].xt, st[1].yt, false, null];
    const z = st[Math.max(0, stI(k))]; return [z.xt, z.yt, z.$, null];
  }
  const ODDF = { every:(q, x) => q.n[0] * (1 + x), start:(q, x) => q.n[0] + q.n[1] * x, down:(q, x) => q.n[1] * Math.pow(.5, x), quad:(q, x) => 4 * x, grow:(q, x) => q.n[1] + 2 * x, half:(q, x) => q.n[1] * (1 - x / 2) };
  function scSame(sp, k){
    const q = S.q, u = G.u, id = idAt(k), e = G.e, live = k === S.step && liveOn() && id === "live", L = live ? needLive() : null, r = live ? relL(L) : S.R.r, X = S.R.X, v = x => val1(r, x), W = wordsAt(k), lv = q.lvl || "b", bareG = (id === "look" || k === 0) && lv !== "a";
    const zr = id === "zero" ? ease(rv(k, "zero")) : 0, y1 = live && L.top ? L.top : top1(r, X), win = { x0:0, x1:X + .4 + zr * 1.7, y0:-zr * Math.abs(r.m || 0) * 1.9, y1 };
    const yf = bareG ? () => "" : W[2] ? money : (z => sg(z)), l = leftM([top1(S.R.r, X), live ? y1 : top1(S.R.r, X)], v2 => "$" + sg(v2), live ? "L" + Math.round(y1) : "") + u * .2, F = plotAt(k, win, { l, top:k === 0 ? 1.7 : 2.3, bot:live ? 4.9 : 3.1 });
    axB(sp, F, { xs:[1, 2, 5], xf:bareG ? () => "" : null, yf, vg:true });
    const ts = Math.min(u * 1.02, 20), fit = (t, w) => Math.min(ts, w / Math.max(1, txW(t, 1, "ui"))), wc = W[3] || COL.line, big = W[0] === "?";
    sp.push(txS("xt", (F.x + F.R) / 2, big ? Math.min(F.B + u * 2.2, G.H - 5) : F.B + u * (live ? 4.35 : 2.55), W[0], { cls:"ui", fs:big ? Math.min(u * 1.5, 24) : fit(W[0], id === "same" ? F.w * .8 : F.w + l * .6), c:wc, fix:true, z:2 }), txS("yt", F.x - l + u * .4, F.y - u * 1.02, W[1], { cls:"ui", a:"start", fs:big ? u * 1.5 : fit(W[1], F.w * (id === "same" ? .78 : .96)), c:wc, fix:true, z:2 }));
    /* the line, or only the dots */
    const dd = id === "dots" ? ease(rv(k, "dots")) : live && L.i !== "o" && !S.R.st[L.i].j ? 1 : 0, xe = zr > 0 ? X + 2 * zr : X, draw0 = k === 1 && IDX.look === 1 ? 1 : 1;
    curveS(sp, "cv", F, v, 0, Math.min(xe, X + .4), CLN, { sw:lw() * 1.15, o:(1 - .72 * dd) * draw0, dash:dd > .5 ? "3 8" : null });
    if(zr > 0){ sp.push(lnS("zx", [F.x, F.Y(0)], [F.R, F.Y(0)], COL.line, { sw:2, z:1 })); if(zr > .05) sp.push(plS("z2", [F.P([X, 0]), F.P([X + 1.7 * zr, r.m * 1.7 * zr])], COL.unk, { sw:lw() * 1.15, z:3, soft:true }), txS("z3", F.X(X + .85) - u * .6, F.Y(r.m * 1.15), "below 0 °C", { cls:"ui", a:"end", fs:u * 1.02, c:COL.unk, fix:true, o:seg(zr, .7, 1), z:4 })); }
    if(dd > 0) for(let x = 0; x <= X; x++) if(v(x) > -1e-9) sp.push(dotS("dt" + x, F.P([x, v(x)]), CLN, u * .42, { o:dd, z:3 }));
    /* a point, with the way to it from both axes */
    const guide = (x, words, c, o) => { const y = v(x), P = F.P([x, y]); sp.push(lnS("gx", [P[0], F.B], P, c, { sw:2.2, dash:"6 5", o, z:2 }), lnS("gy", [F.x, P[1]], P, c, { sw:2.2, dash:"6 5", o, z:2 }), dotS("gp", P, c, u * .46, { o, z:4 })); if(words){ const w = txW(words, u * 1.1), rt = P[0] + w + u * 1.3 < F.R; sp.push(txS("gt", rt ? P[0] + u * .7 : P[0] - u * .7, P[1] + (r.t === "add" && r.m < 0 ? -u * .5 : rt ? u * 1.15 : -u * .5), words, { a:rt ? "start" : "end", fs:u * 1.1, c, o, z:4, fix:true, cnt:true })); } };
    if(/^s\d$/.test(id)){ const z = S.R.st[+id[1] - 1], x0 = X * (e < 1 ? ease(seg(e, .1, .92)) : 1), x = z.j || true ? x0 : Math.floor(x0); guide(x, "", CS, seg(e, .06, .14)); }
    else if(id === "pt") guide(S.R.at, `(${vs(S.R.at)}, ${vs(v(S.R.at))})`, CS, 1);
    else if(id === "ax"){ const x = S.R.at; guide(x, `(${vs(x)}, ${vs(v(x))})`, CS, 1); }
    else if(id === "grad"){
      if(r.t === "add"){ const n = 3; for(let i = 0; i < n; i++) stepS(sp, "st" + i, F, [i + 1, v(i + 1)], [i + 2, v(i + 2)], { ax:i === 1 ? "1" : null, ay:i === 1 ? `${r.m < 0 ? MINUS : "+"} ${vs(Math.abs(r.m))}` : null, o:i === 1 ? 1 : .45, fs:u * 1.1 }); }
      else { const xs = r.t === "quad" ? [2, 4] : [0, 1, 2, 3]; xs.forEach((x, i) => { const P = F.P([x, v(x)]); sp.push(lnS("hb" + i, [P[0], F.B], P, COL.times, { sw:u * .42, o:.35, z:1 }), dotS("hd" + i, P, COL.times, u * .4, { z:4 }), txS("ht" + i, P[0] + (r.c && r.a < 1 || r.t === "quad" && i ? u * .6 : -u * .55), P[1] - u * .45, W[2] ? money(v(x)) : vs(v(x)), { a:r.c && r.a < 1 ? "start" : "end", fs:u * 1.08, c:"#5b21b6", fix:true, z:4 })); }); }
    }
    else if(id === "odd"){ const t = ease(rv(k, "odd")); if(t > 0){ curveS(sp, "ov", F, x => ODDF[q.kind](q, x), 0, X * t, COL.mis || "#dc2626", { sw:lw() * .95, z:3 }); } }
    else if(id === "same"){ [0, S.R.at].forEach((x, i) => sp.push(dotS("sd" + i, F.P([x, v(x)]), i ? CS : COL.start, u * .42, { z:4 }))); sp.push(txS("eq", F.X(X * (r.t === "add" && r.m > 0 || r.t === "quad" || r.a > 1 ? .36 : .62)), F.Y(y1 * .8), eq1T(r), { fs:u * 1.7, c:CLN, fix:true, z:4 })); }
    if(live){
      const x = L.x, z = L.i === "o" ? null : S.R.st[L.i], y = v(x); sp.push(lnS("gx", [F.X(x), F.B], F.P([x, y]), CS, { sw:2.2, dash:"6 5", z:2 }), lnS("gy", [F.x, F.Y(y)], F.P([x, y]), CS, { sw:2.2, dash:"6 5", z:2 }), dotS("gp", F.P([x, y]), CS, u * .48, { z:4 }));
      if(r.t === "add" || r.t === "mul") sp.push(dotS("s0", F.P([0, v(0)]), COL.start, u * .42, { z:3 }));
      sp.push(txS("eq", F.X(X * (r.t === "add" && r.m > 0 || r.t === "quad" || r.a > 1 ? .34 : .64)), F.y + u * 1.5, eq1T(r), { fs:u * 1.5, c:CLN, fix:true, z:4 }));
      pillS(sp, "tm", F.X(x), F.B + u * 1.25, vs(x), "#c2410c");
    }
    G.F = F;
  }
  /* the relationship with the numbers of the live step */
  const relL = L => S.R.r.t === "add" ? ADD(L.c, L.m) : S.R.r.t === "quad" ? { t:"quad", k:L.k } : MUL(L.c, S.R.r.a);
  const hiOf = (r, X) => ({ x:X, y:Math.max(val1(r, 0), val1(r, X)) });
  const storyCard = (i, e) => { const z = S.R.st[i], r = S.R.r, x = S.R.X * (e >= 1 ? 1 : ease(seg(e, .1, .92))), xs = e >= 1 ? S.R.X : z.j ? Math.round(x * 2) / 2 : Math.floor(x), y = val1(r, xs); return `<div class="stS">${z.sub}</div><div class="vHead">${z.t}</div>${picOf(z, r, z.j ? x : xs, hiOf(r, S.R.X))}<div class="stT">${NB(z.say(...S.q.n))}</div>${vsay(z.at(xs, y))}`; };
  function ideaCard(){
    const K = S.q.kind, r = S.R.r, T = [r.t === "quad" || K === "every" ? "Does it start at 0?" : "Does it start above 0?", { every:"Does it change by the same amount each time?", start:"Does it change by the same amount each time?", down:"Does it go down by the same amount each time?", quad:"Do the steps get bigger?", grow:"Do the steps get bigger?", half:"Does it slow down, but never get to 0?" }[K], "Could the number be 2½?"];
    return `<div class="vHead">Your story</div><div class="idea"><label>What goes across?<input id="idX" maxlength="34" autocomplete="off" placeholder="such as time (hours)"></label><label>What goes up the side?<input id="idY" maxlength="34" autocomplete="off" placeholder="such as height (cm)"></label></div><div class="ovBtns">${chip("idea", "add", "Put it on the graph", " go")}</div>${ideaOK() ? `<div class="ideas">${S.ideas.map((s, i) => `<button type="button" class="ovChip${S.ideaSel === i ? " on" : ""}" data-act="ideasel" data-v="${i}">${esc(cap(s[1]))} and ${esc(s[0])}</button>`).join("")}</div>` : ""}<div class="vSay ask">Test it:<br>${T.map(t => "• " + t).join("<br>")}</div>`;
  }
  function exCard(){
    const L = needLive(), r = relL(L), st = S.R.st, X = S.R.X, hi = hiOf(r, X), t = r.t, K = S.q.kind, xs = r6(L.x);
    const rows = st.map((z, i) => { const no = !z.j && !isInt(xs); return `<button type="button" class="sayB${L.i === i ? " on" : ""}" data-act="pick" data-v="${i}">${G.wide ? picOf(z, r, xs, hi) : ""}<span><small>${z.sub}</small>${NB(no ? `There is no such thing as ${z.no}.` : z.at(xs, val1(r, xs)))}</span></button>`; });
    const o = ideaOK() ? S.ideas[S.ideaSel == null ? S.ideas.length - 1 : S.ideaSel] : null; if(o) rows.push(`<button type="button" class="sayB${L.i === "o" ? " on" : ""}" data-act="pick" data-v="o"><span><small>Our story</small>${esc(cap(o[0]))}: ${vs(xs)}. ${esc(cap(o[1]))}: ${near(val1(r, xs))}.</span></button>`);
    const q = S.q, C = t === "add" ? (K === "every" ? stepr("m", "for every 1", vs(L.m), L.m <= 1, L.m >= 9) : K === "start" ? stepr("c", "start", vs(L.c), L.c <= 0, L.c >= 12) + stepr("m", "step", `+ ${vs(L.m)}`, L.m <= 1, L.m >= 6) : stepr("c", "start", vs(L.c), L.c <= 6, L.c >= 30) + stepr("m", "step", `${MINUS} ${vs(-L.m)}`, L.m <= -5, L.m >= -1)) : t === "quad" ? stepr("k", `${k_}`, vs(L.k), L.k <= 1, L.k >= 16) : stepr("c", "start", vs(L.c), L.c <= (r.a > 1 ? 1 : 16), L.c >= (r.a > 1 ? 6 : 64));
    return `<div class="sayL">${rows.join("")}</div>${C}<div class="ovBtns">${gBtn}</div>`;
  }

  /* =====================================================================
     TAB 2: one story, more than one graph
     ===================================================================== */
  function cellsOf(k){
    const b = boxAt(k), u = G.u, n = S.R.w.length, g = u * .5; if(n === 2){ const w = b.w * .33; return { pic:{ x:b.x, y:b.y, w, h:b.h }, g:[0, 1].map(i => ({ x:b.x + w + g, y:b.y + i * b.h / 2, w:b.w - w - g, h:b.h / 2 })) }; }
    const w = (b.w - g) / 2, h = b.h / 2; return { pic:{ x:b.x, y:b.y, w, h }, g:[{ x:b.x + w + g, y:b.y, w, h }, { x:b.x, y:b.y + h, w, h }, { x:b.x + w + g, y:b.y + h, w, h }] };
  }
  const CV2 = ["#0f766e", "#c2410c", "#6d28d9"];
  function plotC(i, c){
    const R = S.R, w = R.w[i], u = G.u, fs = Math.min(u * .78, 15), M = Math.max(w.f(0), w.f(R.hi), w.f(R.hi / 2)), y1 = M * 1.12, bot = u * 2.5, tp = u * 2, h = c.h - bot - tp, yl = stepMax(M, h > u * 9 ? 6 : 4), l = Math.max(...R.w.map((z, j) => { if(R.w.length === 3 && j === 1 !== (i === 1)) return 0; const m = Math.max(z.f(0), z.f(R.hi), z.f(R.hi / 2)); return txW(vs(Math.floor(m / stepMax(m, 4)) * stepMax(m, 4)), fs); })) + u * .9;
    return Object.assign(plotF({ x:c.x + l, y:c.y + tp, w:c.w - l - u * 1, h }, { x0:0, x1:R.hi * 1.05, y0:0, y1 }), { l, yl, fs, cell:c });
  }
  function scStory(sp, k){
    const R = S.R, q = S.q, u = G.u, id = idAt(k), e = G.e, live = k === S.step && liveOn(), L = live ? needLive() : null, C = k === 0 ? null : cellsOf(k), hi = R.hi;
    const x = live ? L.x : id === "play" || /^g\d/.test(id) ? hi * (e >= 1 ? (id === "play" && q.kind === "fence" ? .4 : 1) : ease(seg(e, .06, .94))) : id === "sum" ? hi * .5 : q.kind === "candle" || q.kind === "ball" ? hi * .5 : hi * .4;
    if(k === 0){ PIC2[q.kind](sp, { x:u, y:u, w:G.W - 2 * u, h:G.H - 2 * u }, hi * (q.kind === "candle" ? .35 : q.kind === "ball" ? .6 : .4), null); return; }
    const b = boxAt(k); G.rc = { x0:b.x, x1:b.x + b.w, y0:b.y, y1:b.y + b.h }; const Fs = C.g.map((c, i) => plotC(i, c)); G.Fs = Fs; G.F = Fs[Fs.length - 1];
    PIC2[q.kind](sp, C.pic, x, Fs);
    R.w.forEach((w, i) => {
      const F = Fs[i], iG = IDX["g" + i], on = k > iG ? 1 : k === iG ? 1 : 0, ip = IDX["p" + i] == null ? iG : IDX["p" + i], sh = k >= ip, xst = stepMax(hi, 5), col = CV2[i];
      axesS(sp, F, { key:"w" + i, xg:xst, yg:F.yl, xl:xst, yl:F.yl, fs:F.fs, o:sh ? 1 : .32 });
      sp.push(txS("wt" + i, F.x - F.l + u * .3, F.y - u * .78, w.t, { cls:"ui", a:"start", fs:Math.min(u * .92, 17, (F.cell.w - u * .4) / txW(w.t, 1, "ui")), c:sh ? col : COL.soft, fix:true, z:2 }));
      if(i === R.w.length - 1 || R.w.length === 3 && i === 1) sp.push(txS("wx" + i, (F.x + F.R) / 2, F.B + u * 2.15, R.xt, { cls:"ui", fs:Math.min(u * .82, 15), c:COL.line, fix:true, z:2, o:live && i === pillAt() ? 0 : 1 }));
      if(!on){ if(k === ip) sp.push(txS("wq", (F.x + F.R) / 2, (F.y + F.B) / 2 + u * .6, "?", { fs:u * 2.6, c:COL.unk, fix:true, z:4 })); return; }
      const xe = k === iG && e < 1 ? x : hi; curveS(sp, "wc" + i, F, w.f, 0, xe, col, { sw:lw() * 1.05 });
      const show = live || k === iG || id === "sum"; if(show){ const y = w.f(x), P = F.P([x, y]), tx = vs(y, y < 10 ? 1 : 0), sl = w.f(Math.min(hi, x + hi * .02)) - w.f(Math.max(0, x - hi * .02)), rt = sl <= 1e-9 ? x < hi * .9 || sl < 0 : x < hi * .14; sp.push(lnS("wl" + i, [P[0], F.B], P, col, { sw:2, dash:"5 4", z:2, o:.7 }), dotS("wd" + i, P, col, u * .4, { z:4 }), txS("wv" + i, P[0] + (rt ? u * .55 : -u * .5), clamp(P[1] - u * (rt && sl > 0 ? 1 : .5), F.y + u * .5, F.B - u * .3), tx, { a:rt ? "start" : "end", fs:u * 1.05, c:col, fix:true, z:4, cnt:true })); }
    });
    if(id === "sum" && rv(k, "sum") > 0) sumMark(sp, k, Fs, rv(k, "sum"));
    if(live){ const F = Fs[pillAt()]; pillS(sp, "tm", F.X(x), F.B + u * 1.02, `${vs(x, 2)} ${{ candle:"h", ball:"s", fence:"m wide", cube:"cm" }[q.kind]}`, "#334155"); }
  }
  const pillAt = () => 1;
  /* what the last question is about, on the graphs */
  function sumMark(sp, k, Fs, r){
    const R = S.R, u = G.u, o = seg(r, .2, 1), K = S.q.kind;
    if(K === "fence"){ const F = Fs[1], x = R.hi / 2, y = R.w[1].f(x); sp.push(dotS("sm", F.P([x, y]), COL.ans, u * .55, { o, z:4 })); }
    else if(K === "cube"){ R.w.forEach((w, i) => [2, 4].forEach(x => sp.push(dotS("sm" + i + x, Fs[i].P([x, w.f(x)]), COL.ans, u * .42, { o, z:4 })))); }
  }
  /* the pictures: the candle, the bed and the ball stand level with the graph beside them */
  const PIC2 = {
    candle(sp, b, x, Fs){
      const q = S.q, u = G.u, y = Math.max(0, q.h - q.r * x), F = Fs && Fs[0], F2 = Fs && Fs[1], by = F ? F.B : b.y + b.h - u, H = v => F ? F.B - F.Y(v) : (b.h - u * 4) * v / q.h, w = Math.min(b.w * .34, u * 3.4), cx = b.x + b.w * .42, h = H(y), H0 = H(q.h), fl = y > .02 ? `<path d="M${f1(cx)} ${f1(by - h)}v${f1(-u * .5)}" stroke="#334155" stroke-width="2.6" stroke-linecap="round"/><path d="M${f1(cx)} ${f1(by - h - u * 2)}c${f1(u * .7)} ${f1(u * .8)} ${f1(u * .55)} ${f1(u * 1.5)} 0 ${f1(u * 1.5)}s${f1(-u * .7)} ${f1(-u * .7)} 0 ${f1(-u * 1.5)}z" fill="#f97316"/><path d="M${f1(cx)} ${f1(by - h - u * 1.3)}c${f1(u * .3)} ${f1(u * .35)} ${f1(u * .25)} ${f1(u * .75)} 0 ${f1(u * .75)}s${f1(-u * .3)} ${f1(-u * .35)} 0 ${f1(-u * .75)}z" fill="#fde047"/>` : "";
      sp.push(rawS("cd", `<rect x="${f1(cx - w / 2)}" y="${f1(by - H0)}" width="${f1(w)}" height="${f1(H0)}" fill="#fff7ed" stroke="#fdba74" stroke-width="1.6" stroke-dasharray="5 4"/>` + rcB(cx - w / 2, by - h, w, h, "#fde68a", ' stroke="#d97706" stroke-width="2"') + `<path d="M${f1(cx - w)} ${f1(by)}h${f1(2 * w)}" stroke="#64748b" stroke-width="4" stroke-linecap="round"/>` + fl, { z:1 }));
      if(F) sp.push(lnS("cdl", [cx + w / 2 + u * .3, by - h], [F.x - F.l * 1.02, by - h], "#d97706", { sw:1.8, dash:"4 4", o:.7, z:1 }));
      if(F2 && S.step >= (IDX.p1 == null ? IDX.g1 : IDX.p1)){ const g = F2.B - F2.Y(q.r * x); sp.push(rawS("cb", rcB(cx - w / 2, F2.B - g, w, g, "#fdba74", ' stroke="#c2410c" stroke-width="1.6" stroke-dasharray="5 4"') + `<path d="M${f1(cx - w)} ${f1(F2.B)}h${f1(2 * w)}" stroke="#64748b" stroke-width="3" stroke-linecap="round"/>`, { z:1 }), txS("cbt", cx, F2.B + u * 1.3, "burned away", { cls:"ui", fs:Math.min(u * .84, b.w / txW("burned away", 1, "ui") * .96), c:"#9a3412", fix:true, z:2 })); }
      else if(Fs) sp.push(txS("cbt", b.x + b.w * .42, by + u * 1.4, "", { fs:u, fix:true }));
    },
    ball(sp, b, x, Fs){
      const q = S.q, u = G.u, F = Fs && Fs[0], by = F ? F.B : b.y + b.h - u, H = v => F ? F.B - F.Y(v) : (b.h - u * 3.4) * v / q.h, y = Math.max(0, q.h - 5 * x * x), tw = Math.min(u * 4, b.w * .3), tx = b.x + u * .6, bx = tx + tw + u * 1.7, T = Math.round(S.R.hi); let h = `<rect x="${f1(tx)}" y="${f1(by - H(q.h))}" width="${f1(tw)}" height="${f1(H(q.h))}" fill="#e2e8f0" stroke="#94a3b8" stroke-width="2"/>`;
      const nW = Math.max(2, Math.floor(H(q.h) / (u * 1.9))); for(let i = 0; i < nW; i++) for(let j = 0; j < 2; j++) h += rcB(tx + tw * (.18 + j * .4), by - H(q.h) + (i + .28) * H(q.h) / nW, tw * .22, H(q.h) / nW * .44, "#bae6fd"); h += `<path d="M${f1(b.x)} ${f1(by)}H${f1(b.x + b.w * .92)}" stroke="#64748b" stroke-width="4" stroke-linecap="round"/><path d="M${f1(tx + tw)} ${f1(by - H(q.h))}h${f1(u * 1.2)}" stroke="#94a3b8" stroke-width="4"/>`;
      for(let t = 0; t <= Math.min(T, Math.floor(x + 1e-6)); t++){ const yy = by - H(Math.max(0, q.h - 5 * t * t)); h += `<circle cx="${f1(bx)}" cy="${f1(yy - u * .1)}" r="${f1(u * .5)}" fill="#fdba74" opacity=".55"/>`; }
      h += `<circle cx="${f1(bx)}" cy="${f1(by - H(y) - u * .1)}" r="${f1(u * .62)}" fill="#c2410c"/>`; sp.push(rawS("bl", h, { z:1 }));
      for(let t = 0, lt = 1e9; t <= Math.min(T, Math.floor(x + 1e-6)); t++){ const yy = by - H(Math.max(0, q.h - 5 * t * t)), ok = Math.abs(yy - lt) > u * 1.12; if(ok) lt = yy; if(t < T) sp.push(txS("bt" + t, bx + u * 1, yy + u * .25, `${t} s`, { a:"start", cls:"ui", fs:Math.min(u * .84, 15), c:COL.muted, fix:true, z:2, o:ok ? 1 : 0 })); }
      if(F) sp.push(lnS("bll", [bx + u * .9 + (Number.isInteger(r6(x)) ? u * 2 : 0), by - H(y)], [F.x - F.l * 1.02, by - H(y)], "#c2410c", { sw:1.8, dash:"4 4", o:.55, z:1 }));
    },
    fence(sp, b, x, Fs){
      const q = S.q, u = G.u, F = Fs && Fs[0], M = q.L / 2, by = F ? F.B : b.y + b.h - u * 1.4, l = M - x, sy = F ? F.sy : (b.h - u * 3) / M, lw0 = txW(`${vs(M + .5)} m`, Math.min(u * .95, 17)) + u * .6, sx = Math.min(sy, (b.w - lw0 - u) / M), x0 = F ? b.x + lw0 : b.x + (b.w - x * sx) / 2, w = x * sx, h = l * sy, dot = "#a16207"; let s = rcB(x0, by - h, w, h, "#bbf7d0");
      s += `<rect x="${f1(x0)}" y="${f1(by - h)}" width="${f1(Math.max(1, w))}" height="${f1(Math.max(1, h))}" fill="none" stroke="${dot}" stroke-width="3.4" stroke-linejoin="round"/>`; const post = (X, Y) => { s += `<circle cx="${f1(X)}" cy="${f1(Y)}" r="${f1(u * .2)}" fill="#78350f"/>`; }; const nx = Math.max(1, Math.round(x / 2)), ny = Math.max(1, Math.round(l / 2)); for(let i = 0; i <= nx; i++){ post(x0 + w * i / nx, by); post(x0 + w * i / nx, by - h); } for(let j = 0; j <= ny; j++){ post(x0, by - h * j / ny); post(x0 + w, by - h * j / ny); }
      sp.push(rawS("fc", s, { z:1 })); const ts = Math.min(u * .95, 17); sp.push(txS("fw", x0 + w / 2, by + u * 1.25, `${vs(x, 1)} m`, { fs:ts, c:COL.ink, fix:true, z:3, cnt:true }), txS("fl", x0 - u * .5, by - h / 2 + u * .35, `${vs(l, 1)} m`, { a:"end", fs:ts, c:"#0f766e", fix:true, z:3, cnt:true }));
      if(w > u * 3.4 && h > u * 1.6) sp.push(txS("fa", x0 + w / 2, by - h / 2 + u * .36, `${vs(x * l, 1)} m²`, { fs:Math.min(u * 1.1, w * .8 / txW(`${vs(x * l, 1)} m²`, 1)), c:"#166534", fix:true, halo:false, z:3, cnt:true }));
      if(F && l > .3) sp.push(lnS("fdl", [x0 + w + u * .4, by - h], [F.x - F.l * 1.02, by - h], "#0f766e", { sw:1.8, dash:"4 4", o:.6, z:1 }));
    },
    cube(sp, b, x){
      const u = G.u, s0 = Math.min(b.w * .62, (b.h - u * 2.6) * .7) / 4, s = Math.max(.02, x) * s0, d = s * .42, X = b.x + (b.w - 4 * s0 * 1.42) / 2, Y = b.y + b.h - u * 1.9, p = a => a.map(z => f1(z[0]) + " " + f1(z[1])).join("L"); let g = "";
      const n = Math.floor(x + 1e-6); if(n > 1 && Math.abs(x - n) < .02) for(let i = 1; i < n; i++){ const t = s * i / n, z = d * i / n; g += `M${f1(X + t)} ${f1(Y)}V${f1(Y - s)}l${f1(d)} ${f1(-d)}M${f1(X)} ${f1(Y - t)}H${f1(X + s)}l${f1(d)} ${f1(-d)}M${f1(X + z)} ${f1(Y - s - z)}h${f1(s)}v${f1(s)}`; }
      sp.push(rawS("cu", `<path d="M${p([[X, Y], [X + s, Y], [X + s, Y - s], [X, Y - s]])}z" fill="#c7d2fe"/><path d="M${p([[X, Y - s], [X + s, Y - s], [X + s + d, Y - s - d], [X + d, Y - s - d]])}z" fill="#e0e7ff"/><path d="M${p([[X + s, Y], [X + s + d, Y - d], [X + s + d, Y - s - d], [X + s, Y - s]])}z" fill="#a5b4fc"/><path d="${g}" fill="none" stroke="#818cf8" stroke-width="1"/><path d="M${p([[X, Y], [X + s, Y], [X + s, Y - s], [X, Y - s]])}zM${f1(X)} ${f1(Y - s)}l${f1(d)} ${f1(-d)}h${f1(s)}v${f1(s)}l${f1(-d)} ${f1(d)}M${f1(X + s)} ${f1(Y - s)}l${f1(d)} ${f1(-d)}" fill="none" stroke="#3730a3" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"/>`, { z:1 }), txS("cut", X + s / 2, Y + u * 1.25, `${vs(x, 1)} cm`, { fs:Math.min(u, 18), c:COL.ink, fix:true, z:3, cnt:true }));
    }
  };
  function storyLive(){
    const L = needLive(), R = S.R, q = S.q, x = L.x, V = R.w.map(w => w.f(x)), un = { candle:["cm left", "cm burned"], ball:["m up", "m fallen", "m/s"], fence:["m long", "m² of space", "m of fence"], cube:["cm of wire", "cm² of card", "cm³ of clay"] }[q.kind], cl = ["cT", "cStep", "cTimes"];
    const say = { candle:() => `${vs(V[0], 1)} + ${vs(V[1], 1)} = ${vs(q.h)}: the whole candle.`, ball:() => `${vs(V[0], 1)} + ${vs(V[1], 1)} = ${vs(q.h)}: what is left and what it has fallen.`, fence:() => Math.abs(x - q.L / 4) < 1e-6 ? `A square: the most room this fence can hold.` : `${vs(x)} + ${vs(V[0])} = ${vs(q.L / 2)}: half of the fence, every time.`, cube:() => x <= 0 ? "No cube yet." : `At an edge of 6 cm, the card and the clay have the same number: 216. After that, the clay wins.` }[q.kind]();
    const good = q.kind === "fence" && Math.abs(x - q.L / 4) < 1e-6, C = q.kind === "fence" ? stepr("L", "fence", `${vs(q.L)} m`, q.L <= 8, q.L >= 60) : q.kind === "candle" ? stepr("h", "tall", `${vs(q.h)} cm`, q.h <= 2 * q.r, q.h >= 30) : q.kind === "ball" ? stepr("h", "let go from", `${vs(q.h)} m`, q.h <= 5, q.h >= 125) : "";
    return `${tiles(V.map((v, i) => tile(un[i], vs(v, v < 10 ? 2 : 1), cl[i])))}${vsay(say, good ? "good" : "")}${C}<div class="ovBtns">${gBtn}</div>${q.kind === "fence" ? met(["Zero Product", TL("stage-5/algebra/zero-product")]) : q.kind === "ball" ? met(["Growing Steps", TL("stage-5/algebra/growing-steps")]) : q.kind === "cube" ? met(["Same Shape, Any Size", TL("stage-5/measurement-space/same-shape-any-size")]) : met(["Start and Step", TL("stage-5/algebra/start-and-step")])}`;
  }

  /* =====================================================================
     TAB 4: rectangles that share one area, and the curve through their corners
     ===================================================================== */
  const CSH = "#0369a1";
  function scShare(sp, k){
    const q = S.q, R = S.R, X = xsOf(q), u = G.u, id = idAt(k), e = G.e, live = k === S.step && liveOn(), L = live ? needLive() : null, K = live ? L.k : R.k, c = id === "other" ? T4[R.c.other] : R.c, vf = x => K / x, dots = !!R.c.dots, m$ = R.c.$, yT = v => m$ ? money(v) : sg(v);
    const nv = id === "never" ? rv(k, "never") : 0, Y1 = X.Y * (q.kind === "house" && live ? K / R.k : 1), base = b => { const w = Math.max(60, b.w - u * 5), h = Math.max(60, b.h - u * 5.4), Yv = Y1; return q.kind === "house" ? { x1:X.X, y1:Y1 } : { x1:Yv * w / h, y1:Yv }; };
    const b = boxAt(k), B0 = base(b), far = q.kind === "house" ? 130 : 10 * R.k, t = nv > 0 ? ease(seg(nv, 0, .85)) : 0, win = { x0:0, x1:Math.exp(lerp(Math.log(B0.x1), Math.log(far * 1.08), t)), y0:0, y1:B0.y1 }, F = plotAt(k, win, { l:leftM([win.y1], yT, "s" + (live ? Math.round(K) : "")) + u * .2, top:k === 0 ? 1.7 : 2.2, bot:live ? 3.1 : 3.1 }); G.F = F;
    axB(sp, F, { xs:[1, 2, 5, 10, 20, 50, 100, 200, 500], yf:yT, vg:true }); const ts = Math.min(u * 1.02, 20), fit = (s, w) => Math.min(ts, w / Math.max(1, txW(s, 1, "ui")));
    sp.push(txS("xt", (F.x + F.R) / 2, F.B + u * 2.6, c.xt, { cls:"ui", fs:fit(c.xt, F.w), c:COL.line, fix:true, z:2 }), txS("yt", b.x + u * .2, F.y - u * 1, c.yt, { cls:"ui", a:"start", fs:fit(c.yt, F.w), c:COL.line, fix:true, z:2 }));
    const rect = (key, x, o, words, hi, at) => { const P = F.P([x, vf(x)]); if(P[1] < F.y - 2 || P[0] > F.R + 2) return; sp.push(pgS(key, [[F.x, F.B], [P[0], F.B], P, [F.x, P[1]]], { fill:hi ? "rgba(14,165,233,.26)" : "rgba(14,165,233,.09)", c:hi ? CSH : "#7dd3fc", sw:hi ? 2.6 : 1.4, o, z:1 }), dotS(key + "d", P, CSH, u * (hi ? .46 : .34), { o, z:4 })); if(words){ let s = m$ ? money(K) : `${vs(K)}${c.un ? " " + c.un : ""}`; const X0 = at === "r" ? F.X(X.a) : F.x, B1 = at === "t" ? F.Y(vf(X.b)) : F.B, w = P[0] - X0, h = B1 - P[1], fz = z => Math.min(u * 1.25, w * .84 / txW(z, 1), h * .6); if(fz(s) < u * .8 && !m$) s = vs(K); const fs = fz(s); if(fs > Math.max(8.6, u * .66)) sp.push(txS(key + "t", X0 + w / 2, B1 - h / 2 + fs * .34, s, { fs, c:"#075985", fix:true, halo:false, o, z:3, cnt:true })); } };
    const co = (key, x, o, c2, dn) => { const s = `(${vs(x)}, ${m$ ? money(vf(x)) : vs(vf(x), 2)})`, P = F.P([x, vf(x)]), w = txW(s, u); sp.push(txS(key, P[0] + u * .6 + (P[0] + w + u > F.R ? -w - u * 1.2 : 0), P[1] - u * .5, s, { a:"start", fs:u, c:c2 || CSH, o, z:4, pri:6, alts:[{ x:P[0] + u * .6, y:P[1] + u * 1.2 }, { x:P[0] + u * 1, y:P[1] + u * .3 }] })); };
    const cur = (o, a0, b0, ex) => curveS(sp, "hy", F, vf, a0, b0, CSH, Object.assign({ sw:lw() * 1.1, o }, ex || {})), xl = Math.max(vf(F.y1), .001);
    const cIdx = IDX.curve, on = k > cIdx ? 1 : 0;
    if(live){ if(dots){ cur(.28, xl, F.x1, { dash:"3 8" }); for(let i = 1; i <= F.x1; i++) if(vf(i) <= F.y1) sp.push(dotS("hd" + i, F.P([i, vf(i)]), CSH, u * .3, { z:3, o:.7 })); } else cur(1, xl, F.x1); rect("rl", L.x, 1, true, true); sp.push(hdlS("hc", F.P([L.x, vf(L.x)]), "#c2410c")); const s = `(${vs(L.x)}, ${m$ ? money(vf(L.x)) : vs(vf(L.x), 2)})`; const P = F.P([L.x, vf(L.x)]), rt = P[0] + txW(s, u * 1.05) + u * 2 < F.R; sp.push(txS("hct", P[0] + (rt ? u * 1.1 : -u * .3), P[1] - u * (rt ? .4 : 1.3), s, { a:rt ? "start" : "end", fs:u * 1.05, c:"#9a3412", fix:true, z:4, cnt:true })); return; }
    if(k === 0){ rect("r0", X.a, 1, false, true); sp.push(txS("rq", F.X(X.a / 2), F.Y(vf(X.a) / 2) + u * .4, m$ ? money(K) : `${vs(K)}${c.un ? " " + c.un : ""}`, { fs:Math.min(u * 1.2, (F.X(X.a) - F.x) * .8 / txW(m$ ? money(K) : `${vs(K)} ${c.un}`, 1)), c:"#075985", fix:true, halo:false, z:3 })); return; }
    if(id === "one"){ rect("r" + X.a, X.a, seg(e, .1, .6), true, true); co("c1", X.a, seg(e, .5, .9)); return; }
    if(id === "more"){ X.all.forEach((x, i) => { const n = X.all.length, o = x === X.a ? 1 : seg(e, .06 + .8 * i / n, .14 + .8 * i / n), cu = e < 1 && x === X.all[clamp(Math.floor((e - .06) / .8 * n), 0, n - 1)]; if(o > 0) rect("r" + x, x, o, cu || e >= 1 && x === X.a, cu || e >= 1 && x === X.a); }); return; }
    if(id === "same"){ const r = rv(k, "same"); X.all.forEach(x => rect("r" + x, x, 1, r > .4 && (x === X.a || x === X.b), x === X.a || x === X.b, x === X.a ? "t" : "r")); co("c1", X.a, 1); co("c2", X.b, 1); return; }
    if(id === "dbl"){ const r = rv(k, "dbl"), x = lerp(X.a, X.b, ease(r)); rect("rA", X.a, .7, false, false); if(r > 0) rect("rB", x, 1, true, true); else sp.push(lnS("dq", [F.X(X.b), F.B], [F.X(X.b), F.y], COL.unk, { sw:2.4, dash:"7 6", z:2 }), txS("dqt", F.X(X.b) + u * .6, F.Y(vf(X.a)) + u * .4, "?", { a:"start", fs:u * 1.9, c:COL.unk, fix:true, z:4 })); co("c1", X.a, 1); if(r > .9) co("c2", X.b, seg(r, .9, 1)); return; }
    if(id === "curve"){ X.all.forEach(x => { rect("r" + x, x, lerp(1, .5, e), false, false); }); const x1 = lerp(xl, F.x1, ease(seg(e, .1, .95))); if(x1 > xl) cur(dots ? .4 : 1, xl, x1, dots ? { dash:"4 7" } : {}); return; }
    /* after that: the curve is there */
    if(id === "never"){ if(nv <= 0) X.all.forEach(x => sp.push(dotS("r" + x + "d", F.P([x, vf(x)]), CSH, u * .32, { z:4 }))); cur(dots ? .55 : 1, xl, F.x1); if(nv > .85){ const x = far, o = seg(nv, .85, 1), s = `(${vs(x)}, ${m$ ? money(vf(x)) : vs(vf(x), 2)})`; sp.push(dotS("fp", F.P([x, vf(x)]), COL.ans, u * .42, { o, z:4 }), txS("fpt", F.X(x), F.Y(vf(x)) - u * 1, s, { a:"end", fs:u * 1.12, c:COL.ans, fix:true, o, z:4 })); } return; }
    cur(dots ? .4 : 1, xl, F.x1, dots ? { dash:"4 7" } : {}); (id === "rule" ? [X.a, X.b] : X.all).forEach(x => rect("r" + x, x, id === "rule" ? 1 : .55, id === "rule" && rv(k, "rule") > .5, id === "rule", x === X.a ? "t" : "r")); if(id === "rule"){ co("c1", X.a, 1); co("c2", X.b, 1); }
  }
  function scWhich2(sp, k){
    const { w, k:K, v } = S.R, u = G.u, id = idAt(k), live = k === S.step && liveOn(), L = live ? needLive() : null, inv = !!w.inv, big = Math.max(2 * w.x0, w.x1), X1 = big * (inv ? 1.35 : 1.15), Y1 = inv ? Math.max(w.y0, w.y1) * 1.75 : 2.3 * w.y0 * Math.max(1, w.x1 / (2 * w.x0)), yT = z => w.$ ? money(z) : sg(z), F = plotAt(k, { x0:0, x1:X1, y0:0, y1:Y1 }, { l:leftM([Y1], yT, "w") + u * .2, top:2.2, bot:3.1 }); G.F = F;
    axB(sp, F, { xs:[1, 2, 5, 10, 20, 50], yf:yT, vg:true }); const ts = Math.min(u * 1.02, 20), b = boxAt(k); sp.push(txS("xt", (F.x + F.R) / 2, F.B + u * 2.6, w.xt, { cls:"ui", fs:ts, c:COL.line, fix:true, z:2 }), txS("yt", b.x + u * .2, F.y - u * 1, w.yt, { cls:"ui", a:"start", fs:ts, c:COL.line, fix:true, z:2 }));
    const c = inv ? CSH : CLN, on = IDX.kk, r = k > on ? 1 : k === on ? rv(k, "kk") : 0, pt = (key, x, y, c2, o, words) => { sp.push(dotS(key, F.P([x, y]), c2, u * .46, { o, z:4 })); const s = words || `(${vs(x)}, ${w.$ ? money(y) : vs(y, 2)})`, P = F.P([x, y]), W2 = txW(s, u * 1.05), rt = P[0] + W2 + u < F.R; sp.push(txS(key + "t", P[0] + (rt ? u * .7 : -u * .7), P[1] + (inv ? -u * .5 : rt ? u * 1.1 : -u * .4), s, { a:rt ? "start" : "end", fs:u * 1.05, c:c2, o, fix:true, z:4, cnt:true })); };
    if(r > 0) curveS(sp, "hy", F, v, inv ? K / Y1 : 0, inv ? lerp(K / Y1, X1, ease(r)) : X1 * ease(r), c, { sw:lw() * 1.1, o:w.dots ? .35 : 1, dash:w.dots ? "4 7" : null });
    if(live){ const x = L.x, y = v(x); if(inv) sp.push(pgS("wr", [[F.x, F.B], [F.X(x), F.B], F.P([x, y]), [F.x, F.Y(y)]], { fill:"rgba(14,165,233,.16)", c:CSH, sw:1.8, z:1 })); else sp.push(pgS("wr", [[F.x, F.B], [F.X(x), F.B], F.P([x, y])], { fill:"rgba(20,184,166,.14)", c:CLN, sw:1.8, z:1 })); if(w.dots) for(let i = 1; i <= X1; i++) if(v(i) <= Y1) sp.push(dotS("wd" + i, F.P([i, v(i)]), c, u * .28, { z:3, o:.7 })); sp.push(hdlS("hc", F.P([x, y]), "#c2410c")); const s = `(${vs(x)}, ${w.$ ? money(y) : vs(y, 2)})`, P = F.P([x, y]), rt = P[0] + txW(s, u * 1.05) + u * 2 < F.R; sp.push(txS("hct", P[0] + (rt ? u * 1.1 : -u * .9), P[1] - u * (inv ? .4 : rt ? -1 : .5), s, { a:rt ? "start" : "end", fs:u * 1.05, c:"#9a3412", fix:true, z:4, cnt:true })); return; }
    pt("p0", w.x0, w.y0, COL.ink, 1);
    if(id === "w"){ const t = rv(k, "w"), y = inv ? w.y0 / 2 : 2 * w.y0; if(t <= 0) sp.push(lnS("dq", [F.X(2 * w.x0), F.B], [F.X(2 * w.x0), F.y + u], COL.unk, { sw:2.4, dash:"7 6", z:2 }), txS("dqt", F.X(2 * w.x0) - u * .6, F.y + u * 2.4, "?", { a:"end", fs:u * 1.9, c:COL.unk, fix:true, z:4 })); else { const x = lerp(w.x0, 2 * w.x0, ease(t)), yy = inv ? K / x : K * x; sp.push(dotS("p2", F.P([x, yy]), c, u * .46, { z:4 })); if(t > .9) pt("p3", 2 * w.x0, y, c, seg(t, .9, 1)); } }
    if(atS(k, "w") && k > IDX.w && k <= IDX.kk) pt("p3", 2 * w.x0, inv ? w.y0 / 2 : 2 * w.y0, c, .8);
    if(id === "use"){ const t = rv(k, "use"); sp.push(lnS("ua", [F.X(w.x1), F.B], F.P([w.x1, t > 0 ? w.y1 * clamp(t * 1.8, 0, 1) : w.y1 * .001 + Y1 * .9]), t > 0 ? COL.ans : COL.unk, { sw:2.4, dash:"6 5", z:2 })); if(t <= 0) sp.push(txS("uq", F.X(w.x1) + u * .5, F.y + u * 2.2, "?", { a:"start", fs:u * 1.9, c:COL.unk, fix:true, z:4 })); else { if(t > .5) sp.push(lnS("ub", F.P([w.x1, w.y1]), [lerp(F.X(w.x1), F.x, seg(t, .5, 1)), F.Y(w.y1)], COL.ans, { sw:2.4, dash:"6 5", z:2 })); if(t > .4) pt("pu", w.x1, w.y1, COL.ans, seg(t, .4, .7)); } }
  }
  /* four pairs, and what tests them: a ray from (0, 0) for y ÷ x, a rectangle for x × y */
  function scTest(sp, k){
    const { w, v } = S.R, u = G.u, id = idAt(k), live = k === S.step && liveOn(), L = live ? needLive() : null, inv = w.kd === "inv", mx = Math.max(...w.xs), top = Math.max(...w.xs.map(v), w.gh === "inv" && w.id !== "med" ? v(0) : 0, w.kd === "dir" ? 0 : id === "" ? 0 : 0), X1 = mx * 1.24, Y1 = top * (w.id === "song" ? 2.4 : 1.3), yT = z => w.$ ? money(z) : sg(z), F = plotAt(k, { x0:0, x1:X1, y0:0, y1:Y1 }, { l:leftM([Y1], yT, "t") + u * .2, top:2.2, bot:3.1 }); G.F = F;
    axB(sp, F, { xs:[1, 2, 5, 10, 20, 50], yf:yT, vg:true }); const ts = Math.min(u * 1.02, 20), b = boxAt(k); sp.push(txS("xt", (F.x + F.R) / 2, F.B + u * 2.6, w.xt, { cls:"ui", fs:ts, c:COL.line, fix:true, z:2 }), txS("yt", b.x + u * .2, F.y - u * 1, w.yt, { cls:"ui", a:"start", fs:ts, c:COL.line, fix:true, z:2 }));
    if(k === 0) return; const c = w.kd === "inv" ? CSH : w.kd === "dir" ? CLN : "#6d28d9", up = v(2 * w.a) > v(w.a), yv = y => w.$ ? money(y) : vs(y, 2);
    const pt = (key, x, y, c2, o, big) => { const P = F.P([x, y]), s = `(${vs(x)}, ${yv(y)})`, W2 = txW(s, u), D = up ? [[u * .6, u * 1.15, "start"], [-u * .6, -u * .45, "end"]] : [[u * .5, -u * .5, "start"], [-u * .4, u * 1.3, "end"]], z = P[0] + W2 + u < F.R ? D[0] : D[1]; sp.push(dotS(key, P, c2, u * (big ? .5 : .4), { o, z:5 })); if(o > .3) sp.push(txS(key + "t", P[0] + z[0], P[1] + z[1], s, { a:z[2], fs:u, c:c2, o, z:4, pri:big ? 9 : 6, alts:D.concat([[0, -u * .9, "middle"], [0, u * 1.6, "middle"]]).filter(q => P[0] + (q[2] === "end" ? q[0] - W2 : q[2] === "middle" ? -W2 / 2 : 0) > F.x + u * .3).map(q => ({ x:P[0] + (q[2] === "middle" ? -W2 / 2 : q[2] === "end" ? q[0] - W2 : q[0]) + (z[2] === "end" ? W2 : 0), y:P[1] + q[1] })) })); };
    const g = id === "is" ? ease(seg(G.e, .05, .7)) : k > IDX.is ? 1 : 0, x0 = inv ? w.k / Y1 : 0;
    if(g > 0){
      if(w.gh && !live){ const o = k > IDX.is ? 1 : seg(G.e, .72, .95), p = w.gh === "dir" ? mx : w.xs[0], K = w.gh === "dir" ? v(p) / p : v(p) * p, f = w.gh === "dir" ? x => K * x : x => K / x; if(o > 0){ curveS(sp, "gh", F, f, w.gh === "dir" ? 0 : K / Y1, X1, COL.unk, { sw:lw() * .7, o:o * .8, dash:"7 6" }); const gx = w.gh === "dir" ? mx * .5 : mx * .9, P = F.P([gx, f(gx)]); sp.push(txS("ght", P[0], P[1] + (w.gh === "dir" ? u * 1.5 : -u * .8), w.gh === "dir" ? "direct" : "inverse", { cls:"ui", a:w.gh === "dir" ? "start" : "middle", fs:u * .95, c:COL.unk, o, z:3, pri:5, alts:[{ x:P[0], y:P[1] - u * 1.2 }, { x:P[0], y:P[1] + u * 2.4 }] })); } }
      curveS(sp, "hy", F, v, x0, lerp(x0, X1, g), c, { sw:lw() * 1.1, o:w.dots ? .4 : 1, dash:w.dots ? "4 7" : null });
    }
    if(live){ const x = L.x, y = v(x), P = F.P([x, y]); sp.push(pgS("wr", [[F.x, F.B], [F.X(x), F.B], P, [F.x, F.Y(y)]], { fill:"rgba(14,165,233,.14)", c:CSH, sw:1.6, z:1 }), lnS("ry", [F.x, F.B], P, CLN, { sw:2.4, z:2 })); w.xs.forEach(z => sp.push(dotS("p" + z, F.P([z, v(z)]), c, u * .32, { z:3, o:.75 }))); sp.push(hdlS("hc", P, "#c2410c")); const s = `(${vs(x)}, ${yv(y)})`, rt = P[0] + txW(s, u * 1.05) + u * 2 < F.R; sp.push(txS("hct", P[0] + (rt ? u * 1.1 : -u * .9), P[1] - u * (up && !rt ? .7 : up ? -.9 : .5), s, { a:rt ? "start" : "end", fs:u * 1.05, c:"#9a3412", fix:true, z:4, cnt:true })); return; }
    const n = w.xs.length, t = rv(k, "test"), d = rv(k, "dbl"), A = w.a;
    if(id === "test" && t > 0) w.xs.forEach((x, i) => { const o = seg(t, i / n * .8, i / n * .8 + .2); if(o <= 0) return; const P = F.P([x, v(x)]); if(inv) sp.push(pgS("tr" + x, [[F.x, F.B], [P[0], F.B], P, [F.x, P[1]]], { fill:"rgba(14,165,233,.10)", c:CSH, sw:1.8, o, z:1 })); else sp.push(lnS("ty" + x, [F.x, F.B], [lerp(F.x, P[0], o), lerp(F.B, P[1], o)], CLN, { sw:2.4, z:1, dash:w.kd === "dir" ? null : "8 5" })); });
    if(id === "dbl"){ const PA = F.P([A, v(A)]), xB = F.X(2 * A); sp.push(lnS("dq", [xB, F.B], [xB, F.y + u], COL.unk, { sw:2, dash:"7 6", z:1 })); if(d > 0) [["dT", 2 * v(A), "twice"], ["dH", v(A) / 2, "half"]].forEach(([key, y, s]) => { if(y > Y1) return; const same = Math.abs(y - v(2 * A)) < 1e-6, Yp = F.Y(y); sp.push(lnS(key, [xB - u * .8, Yp], [xB + u * .8, Yp], same ? COL.ans : COL.unk, { sw:3, o:d, z:3 }), txS(key + "t", xB - u * 1.1, Yp + u * .34, `${s}: ${yv(y)}`, { cls:"ui", a:"end", fs:u * .92, c:same ? COL.ans : "#475569", o:d, z:4, pri:7, alts:[{ x:xB - u * 1.1, y:Yp - u * .7 }, { x:xB - u * 1.1, y:Yp + u * 1.3 }] })); }); }
    w.xs.forEach((x, i) => { const o = id === "pts" ? seg(G.e, i / n * .85, i / n * .85 + .16) : 1; if(o <= 0) return; const hi = id === "dbl" && (x === A || x === 2 * A); pt("p" + x, x, v(x), hi ? COL.ans : c, id === "dbl" && !hi ? .3 : o, hi); });
  }
  function shareCard(){
    const L = needLive(), q = S.q, c = S.R.c, y = L.k / L.x, nice3 = isInt(r6(y * 100)), KU = c.$ ? money(L.k) : `${vs(L.k)}${c.un ? " " + c.un : ""}`, st = q.kind === "house" ? 100 : 1, o = T4[c.other];
    return `${tiles([tile(q.kind === "wave" ? "a second" : c.xn, `${vs(L.x)}${c.xu ? " " + c.xu : ""}`, "cTimes"), tile(q.kind === "wave" ? "apart" : c.yn, c.$ ? money(y) : `${nice3 ? "" : "≈ "}${vs(y)} ${c.yu}`, "cT")])}${vsay(`${vs(L.x)} × ${c.$ ? money(y) : vs(y, nice3 ? 2 : 2)} ${nice3 ? "=" : "≈"} <b>${KU}</b>`)}${stepr("k", c.kn, KU, L.k <= (q.kind === "house" ? 200 : 6), L.k >= (q.kind === "house" ? 3000 : 48))}<div class="ovBtns">${chip("half", 1, "Double " + (q.kind === "wave" ? "them" : "it"), "", L.x * 2 > maxX())}${chip("half", -1, "Halve it", "", (q.kind === "house" && L.x % 2) || L.x / 2 < limX()[0] - 1e-9)}${gBtn}</div>${met(["Same Product", TL("stage-5/measurement-space/same-product")], ["Area model", TL("stage-4/measurement-space/perimeter-area-rectangle")])}`;
  }
  function whichCard(){
    const L = needLive(), { w, k, v } = S.R, y = v(L.x), ex = isInt(r6(y * 100)), eqs = ex ? "=" : "≈", inv = !!w.inv, yv = z => w.$ ? money(z) : vs(z);
    return `${tiles([tile(w.xt, vs(L.x), "cTimes"), tile(w.yt, `${ex ? "" : "≈ "}${yv(y)}`, "cT")])}${vsay(inv ? `${vs(L.x)} × ${yv(y)} ${eqs} <b>${yv(k)}</b>: the product stays the same.` : L.x ? `${yv(y)} ÷ ${vs(L.x)} = <b>${yv(k)}</b>: the quotient stays the same.` : "0 of one gives 0 of the other.")}${vsay(inv ? `The curve never touches the axes.` : `The line goes through (0, 0).`, "ask")}<div class="ovBtns">${gBtn}</div>`;
  }
  function testCard(){
    const L = needLive(), { w, v } = S.R, x = L.x, y = v(x), yv = z => w.$ ? money(z) : near(r6(z)), QQ = x ? q2(y / x) : "none", PP = q2(x * y), kd = w.kd;
    return `${tiles([tile(w.xt, vs(x)), tile(w.yt, yv(y)), tile(`${y_} ÷ ${x_}`, QQ, kd === "dir" ? "cT" : ""), tile(`${x_} × ${y_}`, PP, kd === "inv" ? "cT" : "")])}${vsay(kd === "dir" ? `${y_} ÷ ${x_} is always <b>${vs(w.k)}</b>. ${x_} × ${y_} isn’t.` : kd === "inv" ? `${x_} × ${y_} is always <b>${vs(w.k)}</b>. ${y_} ÷ ${x_} isn’t.` : "Both of them change as you move.")}<div class="ovBtns">${gBtn}</div>`;
  }
  const maxX = () => S.q.tab === 4 && G.F ? Math.floor(G.F.x1) : 26;

  /* ---------------- which scene ---------------- */
  function sceneRaw(k){
    const sp = []; if(!S.q) return sp; if(k > 0) G.rc = null;
    if(S.q.tab === 1) scSame(sp, k); else if(S.q.tab === 2) scStory(sp, k); else if(S.q.tab === 4) (S.q.kind === "which" ? scWhich2 : S.q.kind === "test" ? scTest : scShare)(sp, k);
    return sp;
  }

  /* =====================================================================
     TABS 3 AND 5: the sorting table and the wall, laid over the board
     ===================================================================== */
  const LAY = document.createElement("div"); LAY.className = "lay"; LAY.id = "lay"; $("boardWrap").appendChild(LAY);
  let laySig = "", SO = null, WP = null;
  const allCards = () => DECK.concat(MINE, S.q && S.q.extra ? [S.q.extra] : []), cardBy = id => allCards().find(c => c.id === id);
  /* stage.js calls this each time the board is drawn */
  function onDraw(){
    const on = S.q.tab === 3 || S.q.tab === 5; $("boardWrap").classList.toggle("hasLay", on); LAY.classList.toggle("on", on); if(!on){ laySig = ""; return; }
    const sig = [qKey, G.W | 0, G.H | 0, $("app").dataset.fsz].join("|"); if(sig === laySig) return;
    if(S.q.tab === 3 && (!SO || SO.key !== qKey)) SO = { key:qKey, i:0, done:[], tries:0, clue:0, msg:null }; if(S.q.tab === 5) WP = null;
    laySig = sig; paintLay();
  }
  function paintLay(){ const f = document.activeElement, was = f && f.dataset && f.dataset.lay && LAY.contains(f) ? `[data-lay="${f.dataset.lay}"][data-v="${f.dataset.v}"]` : ""; LAY.innerHTML = S.q.tab === 3 ? sortH() : wallH(); fitLay(); if(S.q.tab === 3) wireDrag(); if(was){ const n = LAY.querySelector(was); if(n) n.focus({ preventScroll:true }); } }
  /* smaller letters until everything is on the table */
  function fitLay(){ LAY.style.setProperty("--z", 1); if(innerWidth <= 980) return; for(let i = 0, z = 1; i < 14; i++){ const bad = S.q.tab === 3 ? [...LAY.querySelectorAll(".bin,.sMsg,.sCard")].some(b => b.scrollHeight > b.clientHeight + 2 || b.scrollWidth > b.clientWidth + 2) || LAY.scrollHeight > LAY.clientHeight + 2 : LAY.querySelector(".wall").scrollHeight > LAY.querySelector(".wall").clientHeight + 1; if(!bad) break; z *= .95; if(z < (S.q.tab === 3 ? .66 : .74)) break; LAY.style.setProperty("--z", z.toFixed(3)); } }
  const pairsT = c => `<table class="pairs"><tr><th>${c.x.n}</th>${c.xs.map(x => `<td>${vs(x)}</td>`).join("")}</tr><tr><th>${c.y.n}</th>${c.ys.map(y => `<td>${c.y.$ ? money(y) : vs(y)}</td>`).join("")}</tr></table>`;
  const pill_ = (act, v, t, st, dis) => `<button type="button" class="ovChip${st || ""}" data-lay="${act}" data-v="${v}"${dis ? " disabled" : ""}>${t}</button>`;
  function sortH(){
    const q = S.q, ids = q.ids, end = SO.i >= ids.length, c = end ? null : cardBy(ids[SO.i]), first = SO.done.filter(d => d.first).length, lvl = q.lvl, clue = lvl === "a" ? Math.max(1, SO.clue) : SO.clue, m = SO.msg;
    const bins = GRPS[lvl].map(g => { const K = GK(g); return `<button type="button" class="bin${SO.glow === g ? " glow" : ""}" data-lay="bin" data-v="${g}" style="--c:${K.c};--b:${K.b}" aria-label="${plain(K.head.replace(/<[^>]+>/g, ""))} stays the same">${kMini(K.mini)}<b>${K.head}</b><small>stays the same</small><span class="in">${SO.done.filter(d => d.g === g).map(d => `<i data-card="${d.id}">${cardBy(d.id).t}</i>`).join("")}</span></button>`; }).join("");
    const card = end ? `<div class="sMsg good" style="font-size:1.1em"><b>All ${ids.length} sorted.</b><span>${first} of ${ids.length} went to the right group first time. Click a card in a group to read it again. What do the cards in one group have in common? What is different?</span></div>`
      : `<div class="sCard" id="sCard"><div class="sH"><b>${c.t}</b><span>${c.sub}</span></div><div class="sB">${NB(c.say)}</div>${clue >= 1 ? `<div style="display:flex;gap:.8em;align-items:center;flex-wrap:wrap">${pairsT(c)}${clue >= 2 ? `<span style="flex:0 0 7.4em">${numsMini(c, { plain:true, line:false })}</span>` : ""}</div>` : `<div class="sX">Along the bottom: <i>${c.x.n}</i>. Up the side: <i>${c.y.n}</i>.</div>`}</div>`;
    const msg = `<div class="sMsg${m ? " " + m.k : ""}" aria-live="polite">${m ? m.h : "<span>What stays the same as you go along? Drag the card to its group.</span>"}</div>`;
    const btns = end ? pill_("more", 1, "Sort more", " go") + pill_("wall", 1, "See the wall") : (clue < 1 ? pill_("clue", 1, "Show the first numbers") : clue < 2 ? pill_("clue", 2, "Show them as points") : "");
    return `<div class="deck">${card}<div class="sSide">${msg}<div class="sBtns">${btns}<span class="sc">${end ? "" : `Card ${SO.i + 1} of ${ids.length}`}</span></div></div></div><div class="bins">${bins}</div>`;
  }
  const good_ = c => `<b>${c.t} ✓</b><span>${NB(c.w)}</span><span>${c.eq}${c.tool ? ` &nbsp; <a href="${c.tool}" target="_blank" rel="noopener">Open the tool</a>` : ""}</span>`;
  const gKind = g => g === "step" ? "start" : g;
  function place(g){
    const q = S.q; if(SO.i >= q.ids.length || SO.busy || curId() !== "live") return; const c = cardBy(q.ids[SO.i]), ok = grpOf(c, q.lvl) === g; SO.glow = null;
    if(ok){
      SO.done.push({ id:c.id, g, first:!SO.tries && !SO.near }); SO.msg = { k:"good", h:good_(c) }; const el = $("sCard"), bin = LAY.querySelector(`[data-lay="bin"][data-v="${g}"]`), go = () => { SO.busy = false; SO.i++; SO.tries = 0; SO.near = false; SO.clue = 0; paintLay(); const n = $("sCard"); if(n && !reduceMotion && !S.noAnim) n.animate([{ opacity:0, transform:"translateY(-14px) scale(.97)" }, { opacity:1, transform:"none" }], { duration:260, easing:"ease-out" }); };
      if(reduceMotion || S.noAnim || !el || !bin || !el.animate){ go(); return; }
      SO.busy = true; const a = el.getBoundingClientRect(), b = bin.getBoundingClientRect(), t0 = el.style.transform || "none"; el.animate([{ transform:t0, opacity:1 }, { transform:`${t0 === "none" ? "" : t0} translate(${(b.left + b.width / 2 - a.left - a.width / 2).toFixed(0)}px,${(b.top + b.height * .72 - a.top - a.height / 2).toFixed(0)}px) scale(.16)`, opacity:.35 }], { duration:430, easing:"cubic-bezier(.4,0,.6,1)", fill:"forwards" }).finished.then(go, go); return;
    }
    /* y ÷ x is a stronger test than the step: the step does stay the same, but there is more to say */
    if(c.k === "every" && g === "start"){ SO.near = true; SO.msg = { k:"near", h:`<b>That is true, and there is more.</b><span>${proofH(c, "start")}. But this one starts at 0, so another group fits it better.</span>` }; }
    else {
      SO.tries++; const K = GK(g); let h = `<b>Look again.</b><span>${proofH(c, gKind(g))}. ${cap(K.long.replace(/^(.*) stays the same$/, "$1"))} does <b>not</b> stay the same.</span>`;
      if(SO.tries >= 2) h += `<span>Try this: ${proofH(c, c.k)}.</span>`; SO.msg = { k:"no", h }; if(SO.tries >= 3) SO.glow = grpOf(c, q.lvl); if(SO.clue < 1) SO.clue = 1;
    }
    paintLay(); const el = $("sCard"); if(el && !reduceMotion && SO.msg.k === "no"){ el.classList.add("shake"); setTimeout(() => el.classList.remove("shake"), 460); }
  }
  /* the card follows the finger, and the group underneath it lights up */
  function wireDrag(){
    const el = $("sCard"); if(!el) return; let D = null; const bins = () => [...LAY.querySelectorAll(".bin")], over = (x, y) => bins().find(b => { const r = b.getBoundingClientRect(); return x > r.left - 4 && x < r.right + 4 && y > r.top - 4 && y < r.bottom + 4; });
    el.addEventListener("pointerdown", e => { if(SO.busy || curId() !== "live") return; const r = el.getBoundingClientRect(); D = { x:e.clientX, y:e.clientY, s:1, r }; try { el.setPointerCapture(e.pointerId); } catch(x){} el.classList.add("drag"); e.preventDefault(); });
    el.addEventListener("pointermove", e => { if(!D) return; const dx = e.clientX - D.x, dy = e.clientY - D.y, z = 1 - .32 * seg(Math.hypot(dx, dy), 20, 160); el.style.transformOrigin = `${(D.x - D.r.left).toFixed(0)}px ${(D.y - D.r.top).toFixed(0)}px`; el.style.transform = `translate(${dx.toFixed(0)}px,${dy.toFixed(0)}px) scale(${z.toFixed(3)})`; const b = over(e.clientX, e.clientY); bins().forEach(o => o.classList.toggle("over", o === b)); });
    const up = e => { if(!D) return; D = null; el.classList.remove("drag"); const b = e.type === "pointerup" ? over(e.clientX, e.clientY) : null; bins().forEach(o => o.classList.remove("over")); if(b){ const right = grpOf(cardBy(S.q.ids[SO.i]), S.q.lvl) === b.dataset.v; if(!right) el.style.transform = ""; place(b.dataset.v); return; } if(!reduceMotion && el.style.transform) el.animate([{ transform:el.style.transform }, { transform:"none" }], { duration:220, easing:"ease-out" }); el.style.transform = ""; };
    el.addEventListener("pointerup", up); el.addEventListener("pointercancel", up);
  }

  function wallH(){
    const mine = S.set.view === "mine", rows = mine ? STRANDS : SUBS, P = mine ? MINE : DECK, cov = S.cover;
    const head = `<tr><th class="s"></th>${KINDS.map(k => { const K = GK(k.id); return `<th style="--c:${K.c}">${cov ? `<svg viewBox="0 0 100 66"></svg>?<small>what stays the same?</small>` : `${kMini(k.id)}${K.name}<small>${K.head} stays the same</small>`}</th>`; }).join("")}</tr>`;
    const body = rows.map(s => `<tr><td class="s">${s}</td>${KINDS.map(k => { const K = GK(k.id); return `<td style="--c:${K.c};--b:${K.b}">${P.filter(c => c.sub === s && c.k === k.id).map(c => `<button type="button" class="wt${WP === c.id ? " on" : ""}" data-lay="open" data-v="${c.id}">${c.t}</button>`).join("")}</td>`; }).join("")}</tr>`).join("");
    const bar = `<div class="wBar">${pill_("view", "sub", "Other subjects", mine ? "" : " on")}${pill_("view", "mine", "Our own tools", mine ? " on" : "")}${pill_("cover", 1, cov ? "Show the headings" : "Cover the headings")}<span class="grow"></span><span class="wPr">To print:</span>${[["science", "Science"], ["geography", "Geography"], ["ask", "Any faculty"]].map(p => `<a class="ovChip" href="subject-cards.html#${p[0]}" target="_blank" rel="noopener">${p[1]}</a>`).join("")}</div>`;
    return bar + `<div class="wall"><table>${head}${body}</table></div>` + (WP ? wPopH(cardBy(WP)) : "");
  }
  function wPopH(c){
    const K = GK(c.k), P = S.set.view === "mine" ? MINE : DECK, same = P.filter(z => z.k === c.k), j = same.indexOf(c), nx = same[(j + 1) % same.length];
    return `<div class="wDim" data-lay="shut" data-v="1"></div><div class="wPop" role="dialog" aria-label="${esc(c.t)}" style="--c:${K.c};--b:${K.b}"><button type="button" class="x" data-lay="shut" data-v="1" aria-label="Close">&times;</button><div class="k">${c.sub}${S.cover ? "" : ` · ${K.name}`}</div><h3>${c.t}</h3><p>${NB(c.say)}</p><div class="fx"><div>${pairsT(c)}</div>${numsMini(c)}</div>${S.cover ? `<p class="same">What stays the same?</p><div class="ovBtns">${pill_("cover", 1, "Show the answer", " go")}</div>` : `<p class="same">${NB(c.w)}<br>${proofH(c, c.k)}<br>${c.eq}</p>`}<div class="ovBtns">${pill_("open", nx.id, `Same graph: ${nx.t}`)}${c.tool ? `<a class="ovChip go" style="text-decoration:none" href="${c.tool}" target="_blank" rel="noopener">Open the tool</a>` : ""}</div></div>`;
  }
  LAY.addEventListener("click", e => {
    const i = e.target.closest("i[data-card]"); if(i && S.q.tab === 3){ SO.msg = { k:"good", h:good_(cardBy(i.dataset.card)) }; paintLay(); e.stopPropagation(); return; }
    const b = e.target.closest("[data-lay]"); if(!b || b.disabled) return; const v = b.dataset.v; e.stopPropagation(); closeOwn();
    const act = b.dataset.lay; if(act === "bin"){ const bn = v; place(bn); const n = LAY.querySelector(`[data-lay="bin"][data-v="${bn}"]`); if(n && e.detail === 0) n.focus(); }
    else if(act === "clue"){ SO.clue = +v; paintLay(); } else if(act === "more") newQ(); else if(act === "wall") setMode(5);
    else if(act === "view"){ S.set.view = v; delete urlKeep.view; save(); WP = null; paintLay(); } else if(act === "cover"){ S.cover = !S.cover; paintLay(); } else if(act === "open"){ WP = v; paintLay(); const x = LAY.querySelector(".wPop .x"); if(x && e.detail === 0) x.focus(); } else if(act === "shut"){ const was = WP; WP = null; paintLay(); const t = LAY.querySelector(`[data-lay="open"][data-v="${was}"]`); if(t && e.detail === 0) t.focus(); }
  });
  LAY.addEventListener("pointerdown", e => e.stopPropagation());
  HOOK.on("keydown", e => { if(e.key === "Escape" && WP && S.q.tab === 5){ e.stopPropagation(); e.preventDefault(); WP = null; paintLay(); } }, true);

  /* =====================================================================
     EXPLORE: what is on the live step, the hands on the board, the buttons
     ===================================================================== */
  const COES = 0;
  function needLive(){
    if(S.live) return S.live; const q = S.q, R = S.R;
    if(q.tab === 1){ const r = R.r; return S.live = { x:R.at, c:r.c || 0, m:r.m || 0, k:r.k || 0, i:0, top:top1(r, R.X) }; }
    if(q.tab === 2) return S.live = { x:r6(R.hi * (q.kind === "fence" ? .3 : q.kind === "cube" ? .75 : 1 / 3)) };
    if(q.tab === 4) return S.live = q.kind === "which" ? { x:R.w.x0, k:R.k } : q.kind === "test" ? { x:R.w.a } : { x:xsOf(q).a, k:R.k };
    return S.live = {};
  }
  const rnd1 = (v, s) => r6(Math.round(v / s) * s);
  /* how far along the marker can go */
  function limX(){
    const q = S.q, L = needLive(), R = S.R; if(q.tab === 1) return [0, L.m < 0 ? Math.min(R.X, Math.floor(L.c / -L.m * 2) / 2) : R.X, .5]; if(q.tab === 2) return [0, R.hi, R.st || R.hi / 20];
    const F = G.F, k = L.k, W = q.kind === "which"; if(q.kind === "test"){ const w = R.w, st = w.dots ? 1 : .5; return [w.kd === "inv" ? Math.max(st, Math.ceil(w.k / F.y1 / st) * st) : w.id === "med" ? 1 : 0, Math.floor(Math.min(F.x1, w.id === "candle" ? 10 : 99) / st) * st, st]; } if(W){ const w = R.w, st = w.dots ? 1 : w.x0 >= 20 ? 5 : .5; return [w.inv ? Math.max(st, Math.ceil(k / F.y1 / st) * st) : 0, Math.floor((w.inv ? F.x1 : Math.min(F.x1, F.y1 / k)) / st) * st, st]; }
    const st = q.kind === "house" ? 1 : .5; return [Math.max(st, Math.ceil(k / F.y1 / st - 1e-9) * st), Math.floor(Math.min(F.x1, 60) / st) * st, st];
  }
  const setX = v => { const [a, b, s] = limX(); needLive().x = r6(clamp(rnd1(v, s), a, b)); };
  function fAt(p){ if(S.q.tab !== 2) return G.F; return (G.Fs || []).find(F => p[0] > F.x - G.u && p[0] < F.R + G.u && p[1] > F.y - G.u && p[1] < F.B + G.u * 2.6) || null; }
  const inF = (p, F) => F && p[0] > F.x - G.u && p[0] < F.R + G.u * 1.4 && p[1] > F.y - G.u && p[1] < F.B + G.u * 3.4;
  function handDown(p){
    if(!liveOn() || S.q.tab === 3 || S.q.tab === 5) return false; const F = fAt(p); if(!inF(p, F)) return false; const L = needLive();
    if(S.q.tab === 4){ const h = hitHandle(p), P = F.P([L.x, S.q.kind !== "which" && S.q.kind !== "test" ? L.k / L.x : S.R.v(L.x)]); S.drag = { F, d:h ? p[0] - P[0] : 0 }; if(!h) handMove(p); return true; }
    const at = F.X(L.x), nr = Math.abs(p[0] - at) < 40; S.drag = { F, d:nr ? p[0] - at : 0 }; if(!nr) handMove(p); return true;
  }
  function handMove(p){ const D = S.drag; if(D && D.F) setX(D.F.ix(p[0] - D.d)); }
  function handUp(){}
  const handOver = p => liveOn() && S.q.tab !== 3 && S.q.tab !== 5 && inF(p, fAt(p)) ? "grab" : "";
  function addIdea(){
    const a = $("idX"), b = $("idY"); if(!a) return; const x = a.value.trim(), y = b.value.trim(); if(!x || !y){ (x ? b : a).focus(); return; }
    S.ideas = (S.ideas || []).filter(s => s[0] !== x || s[1] !== y).concat([[x, y]]).slice(-4); S.ideaSel = S.ideas.length - 1; REST.clear(); draw(); const n = $("idX"); if(n) n.focus({ preventScroll:true });
  }
  $("bOv").addEventListener("keydown", e => { if(e.target.tagName === "INPUT"){ e.stopPropagation(); if(e.key === "Enter"){ e.preventDefault(); addIdea(); } else if(e.key === "Escape") e.target.blur(); } });
  function onAct(act, v){
    if(act === "idea"){ addIdea(); return; } if(act === "ideasel"){ S.ideaSel = S.ideaSel === +v ? null : +v; REST.clear(); draw(); return; }
    if(!liveOn()) return; const L = needLive(), q = S.q, R = S.R, d = +v;
    if(act === "grapher"){ toGrapher(); return; }
    if(q.tab === 1){
      if(act === "pick"){ L.i = v === "o" ? "o" : +v; if(L.i === "o" && S.ideaSel == null) S.ideaSel = S.ideas.length - 1; draw(); return; }
      const to = {}; if(act === "m") to.m = clamp(Math.round(L.m) + (L.m < 0 ? -d : d), L.m < 0 ? -5 : 1, L.m < 0 ? -1 : 9); if(act === "c"){ if(R.r.t === "mul" && R.r.a < 1){ const A = [16, 32, 64], i = A.indexOf(Math.round(L.c)); to.c = A[clamp(i + d, 0, 2)]; } else to.c = clamp(Math.round(L.c) + d, R.r.t === "mul" ? 1 : L.m < 0 ? 6 : 0, R.r.t === "mul" ? 6 : 30); } if(act === "k"){ const A = [1, 4, 9, 16], i = A.indexOf(Math.round(L.k)); to.k = A[clamp(i + d, 0, 3)]; }
      const r = relL(Object.assign({}, L, to)); to.top = Math.max(top1(r, R.X), 4); if(r.t === "add" && r.m < 0) to.x = Math.min(L.x, Math.floor(r.c / -r.m * 2) / 2); goLive(to, 480); return;
    }
    if(q.tab === 2){
      if(act === "L") q.L = clamp(q.L + 4 * d, 8, 60); if(act === "h") q.h = q.kind === "ball" ? (A => A[clamp(A.indexOf(q.h) + d, 0, 4)])([5, 20, 45, 80, 125]) : clamp(q.h + q.r * d, 2 * q.r, 30);
      S.R = derive(q); REST.clear(); L.x = Math.min(L.x, S.R.hi); draw(); return;
    }
    if(q.tab === 4){
      if(act === "k"){ const H = q.kind === "house"; let k = L.k; if(H) k = clamp(k + 120 * d, 120, 3000); else { const A = [6, 8, 12, 18, 24, 30, 36, 48]; k = A[clamp(A.findIndex(z => z >= L.k) + d, 0, A.length - 1)]; } goLive({ k, x:clamp(L.x, Math.max(1, Math.ceil(k / G.F.y1 * 2) / 2), 26) }, 520); return; }
      if(act === "half"){ const [a, b] = limX(), x = d > 0 ? L.x * 2 : L.x / 2; if(x > a - 1e-9 && x < b + 1e-9) goLive({ x }, 620); return; }
    }
    draw();
  }
  function dynText(){ return null; }
  function liveKey(e){
    if(!liveOn() || S.q.tab === 3 || S.q.tab === 5) return false; const d = e.key === "ArrowUp" ? 1 : e.key === "ArrowDown" ? -1 : 0; if(!d) return false; setX(needLive().x + d * limX()[2]); draw(); return true;
  }
  function toGrapher(){
    if(!window.MMTBeside) return; const q = S.q, L = needLive(), n4 = v => +(+v).toPrecision(8), tb = (f, n) => ({ tb:{ f:String(f), s:"1", n, m:"++" } }), E = (s, i, o) => ["e", s, i, 0, o || {}], q1 = (X, Y) => ({ x:X * .46, y:Y * .46, a:X * .62, b:Y * .62, q:0 }); let rows, w;
    const eqs = r => r.t === "add" ? `y = ${r.m ? `${r.m === 1 ? "" : r.m === -1 ? "-" : n4(r.m)}x` : ""}${r.c ? ` ${r.m ? (r.c < 0 ? "- " : "+ ") : ""}${n4(r.m ? Math.abs(r.c) : r.c)}` : ""}` : r.t === "quad" ? `y = ${r.k === 1 ? "" : n4(r.k)}x^2` : `y = ${n4(r.c)}*${n4(r.a)}^x`;
    if(q.tab === 1){ const r = relL(L); rows = [E(eqs(r), 3, tb(0, 7))]; w = q1(S.R.X * 1.1, L.top * 1.05); }
    else if(q.tab === 2){ const M = q.L / 2; rows = { candle:() => [eqs(ADD(q.h, -q.r)), eqs(ADD(0, q.r))], ball:() => [`y = ${q.h} - 5x^2`, "y = 5x^2", "y = 10x"], fence:() => [`y = ${M} - x`, `y = x(${M} - x)`, `y = ${q.L}`], cube:() => ["y = 12x", "y = 6x^2", "y = x^3"] }[q.kind]().map((s, i) => E(s, [3, 1, 4][i])); w = q1(S.R.hi * 1.1, Math.max(...S.R.w.map(z => Math.max(z.f(0), z.f(S.R.hi), z.f(S.R.hi / 2)))) * 1.08); }
    else if(q.kind === "test"){ const z = S.R.w; rows = [E(z.kd === "dir" ? `y = ${z.k}x` : z.kd === "inv" ? `y = ${z.k}/x` : z.gr, 3)]; w = q1(G.F.x1, G.F.y1); }
    else { const W = q.kind === "which", inv = !W || S.R.w.inv; rows = [E(inv ? `y = ${n4(L.k)}/x` : `y = ${n4(L.k)}x`, 3)]; w = q1(G.F.x1, G.F.y1); }
    window.MMTBeside.open("grapher", rows, w);
  }

  /* ---------------- the question card ---------------- */
  const lvlH = () => `<span class="lvlRow">Level <span class="lvls" role="group" aria-label="Level">${Object.keys(LVN).map(l => `<button type="button" data-lvl="${l}" aria-pressed="${LVL() === l}">${LVN[l]}</button>`).join("")}</span></span>`;
  const minis = ids => `<svg class="qFig" viewBox="0 0 ${ids.length * 112} 70" role="img" aria-label="Small graphs of the relationships" style="width:min(${ids.length * 118}px,96%)">${ids.map((id, i) => `<g transform="translate(${i * 112 + 6} 2)">${kMini(id).replace(/<svg[^>]*>|<\/svg>/g, "")}</g>`).join("")}</svg>`;
  $("qVeil").addEventListener("click", e => { const b = e.target.closest("[data-lvl]"); if(!b) return; S.set.lvl = b.dataset.lvl; delete urlKeep.lvl; save(); $("lvlSel").value = S.set.lvl; newQ(); });
  function cardParts(){
    const q = S.q, R = S.R; if(q.tab === 1) return { t:"What could it be?", s:"One graph, no labels", slot:"This graph has lost its labels. What could it be about?", fig:cardFig(460, 236, 13), note:"Think of your other subjects, not only maths." + lvlH() };
    if(q.tab === 2) return { t:R.t, s:R.s, slot:R.say, fig:cardFig(460, q.kind === "candle" || q.kind === "ball" ? 230 : 200, 13), note:"One story, more than one graph. It depends on what you measure." + lvlH() };
    if(q.tab === 3){ const g = GRPS[q.lvl]; return { t:"Sort the stories", s:S.set.k3 === "mix" ? "From every subject" : S.set.k3 === "tools" ? "From our own tools" : S.set.k3, slot:"What stays the same?", fig:minis(g.map(x => gKind(x))), note:`${q.ids.length} stories and ${g.length} groups. ${q.lvl === "a" ? "Each card has its first numbers." : "You can ask for the numbers if you need them."}` + lvlH() }; }
    if(q.tab === 4){ if(q.kind === "test") return { t:R.w.t, s:R.w.s, slot:R.w.say, note:"Direct, inverse or neither?" + lvlH() }; if(q.kind === "which") return { t:R.w.t, s:R.w.s, slot:R.w.say, note:R.w.f(vs(R.w.x1)) + lvlH() }; return { t:R.c.t, s:R.c.s, slot:R.c.say(R.k), fig:cardFig(460, 236, 13), note:"What happens to one when the other gets bigger?" + lvlH() }; }
    return { t:"The wall", s:"The same five graphs, everywhere", slot:"Five relationships. Where else do you use them?", fig:minis(KINDS.map(k => k.id)), note:"Seven subjects from school, and the tools on this site." };
  }
  return {
      reset(){ lastSvg = ""; REST.clear(); HOLD.clear(); },
      get $(){ return $; },
      get ADD(){ return ADD; },
      get BAR(){ return BAR; },
      get BL(){ return BL; },
      get BY(){ return BY; },
      get CC(){ return CC; },
      get CLN(){ return CLN; },
      get CODE(){ return CODE; },
      get COES(){ return COES; },
      get COL(){ return COL; },
      get CS(){ return CS; },
      get CSH(){ return CSH; },
      get CV2(){ return CV2; },
      get C_(){ return C_; },
      get DECK(){ return DECK; },
      get DEFQ(){ return DEFQ; },
      get EQ(){ return EQ; },
      get EQK(){ return EQK; },
      get FONTS(){ return FONTS; },
      get FR(){ return FR; },
      get FRA(){ return FRA; },
      get G(){ return G; },
      get GK(){ return GK; },
      get GR(){ return GR; },
      get GRPS(){ return GRPS; },
      get HIDE(){ return HIDE; },
      get HOLD(){ return HOLD; },
      get HOW(){ return HOW; },
      get IDX(){ return IDX; },
      get KD(){ return KD; },
      get KINDS(){ return KINDS; },
      get KOF(){ return KOF; },
      get LAY(){ return LAY; },
      get LM(){ return LM; },
      get LV(){ return LV; },
      get LVL(){ return LVL; },
      get LVN(){ return LVN; },
      get M4(){ return M4; },
      get M5(){ return M5; },
      get MC(){ return MC; },
      get MINE(){ return MINE; },
      get MINUS(){ return MINUS; },
      get MUL(){ return MUL; },
      get M_(){ return M_; },
      get N5(){ return N5; },
      get NB(){ return NB; },
      get NUM(){ return NUM; },
      get O(){ return O; },
      get ODDF(){ return ODDF; },
      get OVS(){ return OVS; },
      get PIC(){ return PIC; },
      get PIC2(){ return PIC2; },
      get PN(){ return PN; },
      get PT(){ return PT; },
      get PU(){ return PU; },
      get P_(){ return P_; },
      get RAD(){ return RAD; },
      get REST(){ return REST; },
      get REVEAL(){ return REVEAL; },
      get RV(){ return RV; },
      get R_(){ return R_; },
      get S(){ return S; },
      get SENT(){ return SENT; },
      get SET0(){ return SET0; },
      get SHP(){ return SHP; },
      get SO(){ return SO; },
      get SQ(){ return SQ; },
      get ST(){ return ST; },
      get STEPL(){ return STEPL; },
      get STORE(){ return STORE; },
      get STRANDS(){ return STRANDS; },
      get SUBS(){ return SUBS; },
      get T1(){ return T1; },
      get T2(){ return T2; },
      get T4(){ return T4; },
      get T4N(){ return T4N; },
      get T4NL(){ return T4NL; },
      get T4W(){ return T4W; },
      get T5(){ return T5; },
      get TABS(){ return TABS; },
      get TAG(){ return TAG; },
      get TL(){ return TL; },
      get TMS(){ return TMS; },
      get TW(){ return TW; },
      get T_(){ return T_; },
      get VF(){ return VF; },
      get WL(){ return WL; },
      get WP(){ return WP; },
      get X1(){ return X1; },
      get X4(){ return X4; },
      get YG(){ return YG; },
      get YN(){ return YN; },
      get absR(){ return absR; },
      get addIdea(){ return addIdea; },
      get allCards(){ return allCards; },
      get alongF(){ return alongF; },
      get apx(){ return apx; },
      get apxW(){ return apxW; },
      get asDec(){ return asDec; },
      get atRest(){ return atRest; },
      get atS(){ return atS; },
      get axB(){ return axB; },
      get axWhy(){ return axWhy; },
      get axesS(){ return axesS; },
      get barH(){ return barH; },
      get bare(){ return bare; },
      get barsS(){ return barsS; },
      get blend(){ return blend; },
      get boxAt(){ return boxAt; },
      get boxOf(){ return boxOf; },
      get buildSteps(){ return buildSteps; },
      get cand(){ return cand; },
      get cap(){ return cap; },
      get cap1(){ return cap1; },
      get cardBy(){ return cardBy; },
      get cardFig(){ return cardFig; },
      get cardGraph(){ return cardGraph; },
      get cardParts(){ return cardParts; },
      get cardWrap(){ return cardWrap; },
      get cellsOf(){ return cellsOf; },
      get chip(){ return chip; },
      get chips(){ return chips; },
      get chipsOf(){ return chipsOf; },
      get clamp(){ return clamp; },
      get cmpT(){ return cmpT; },
      get crossN(){ return crossN; },
      get curId(){ return curId; },
      get curveOf(){ return curveOf; },
      get curveS(){ return curveS; },
      get cv_(){ return cv_; },
      get dSeg(){ return dSeg; },
      get dashA(){ return dashA; },
      get dealQ(){ return dealQ; },
      get decE(){ return decE; },
      get decS(){ return decS; },
      get declutter(){ return declutter; },
      get derive(){ return derive; },
      get dist(){ return dist; },
      get doneS(){ return doneS; },
      get dotS(){ return dotS; },
      get draw(){ return draw; },
      get dynText(){ return dynText; },
      get ease(){ return ease; },
      get easeOf(){ return easeOf; },
      get eq1H(){ return eq1H; },
      get eq1T(){ return eq1T; },
      get eqGH(){ return eqGH; },
      get eqGT(){ return eqGT; },
      get eqP(){ return eqP; },
      get esc(){ return esc; },
      get exCard(){ return exCard; },
      get exact(){ return exact; },
      get f1(){ return f1; },
      get fAt(){ return fAt; },
      get fitLay(){ return fitLay; },
      get fraOf(){ return fraOf; },
      get frame(){ return frame; },
      get gBtn(){ return gBtn; },
      get gH(){ return gH; },
      get gKind(){ return gKind; },
      get gT(){ return gT; },
      get gcd(){ return gcd; },
      get geoW(){ return geoW; },
      get good_(){ return good_; },
      get grows(){ return grows; },
      get grpOf(){ return grpOf; },
      get handDown(){ return handDown; },
      get handMove(){ return handMove; },
      get handOver(){ return handOver; },
      get handUp(){ return handUp; },
      get hdlS(){ return hdlS; },
      get hex3(){ return hex3; },
      get hiOf(){ return hiOf; },
      get hitB(){ return hitB; },
      get idAt(){ return idAt; },
      get ideaCard(){ return ideaCard; },
      get ideaOK(){ return ideaOK; },
      get inF(){ return inF; },
      get inp(){ return inp; },
      get isHex(){ return isHex; },
      get isInt(){ return isInt; },
      get isS(){ return isS; },
      get kE(){ return kE; },
      get kF(){ return kF; },
      get kMini(){ return kMini; },
      get kX(){ return kX; },
      get kY(){ return kY; },
      get k_(){ return k_; },
      get kindBy(){ return kindBy; },
      get kindsT(){ return kindsT; },
      get lastStep(){ return lastStep; },
      get lastSvg(){ return lastSvg; },
      get laySig(){ return laySig; },
      get layoutBoard(){ return layoutBoard; },
      get leftM(){ return leftM; },
      get lerp(){ return lerp; },
      get lerp2(){ return lerp2; },
      get limX(){ return limX; },
      get linS(){ return linS; },
      get listAnd(){ return listAnd; },
      get liveKey(){ return liveKey; },
      get liveOn(){ return liveOn; },
      get lnS(){ return lnS; },
      get low(){ return low; },
      get low1(){ return low1; },
      get lvlH(){ return lvlH; },
      get lw(){ return lw; },
      get makeQ(){ return makeQ; },
      get many(){ return many; },
      get maxX(){ return maxX; },
      get met(){ return met; },
      get miniGraph(){ return miniGraph; },
      get minis(){ return minis; },
      get mixC(){ return mixC; },
      get mixF(){ return mixF; },
      get mixV(){ return mixV; },
      get mixW(){ return mixW; },
      get money(){ return money; },
      get mulW(){ return mulW; },
      get nTicks(){ return nTicks; },
      get near(){ return near; },
      get needLive(){ return needLive; },
      get neg(){ return neg; },
      get nice(){ return nice; },
      get numV(){ return numV; },
      get numsMini(){ return numsMini; },
      get okQ(){ return okQ; },
      get onAct(){ return onAct; },
      get onDraw(){ return onDraw; },
      get onLine(){ return onLine; },
      get onStepDone(){ return onStepDone; },
      get onVote(){ return onVote; },
      get oneText(){ return oneText; },
      get outcomeOf(){ return outcomeOf; },
      get ovFor(){ return ovFor; },
      get paintLay(){ return paintLay; },
      get pairsT(){ return pairsT; },
      get partW(){ return partW; },
      get pctOf(){ return pctOf; },
      get pgS(){ return pgS; },
      get picOf(){ return picOf; },
      get pick(){ return pick; },
      get pillAt(){ return pillAt; },
      get pillS(){ return pillS; },
      get pill_(){ return pill_; },
      get pl(){ return pl; },
      get plS(){ return plS; },
      get place(){ return place; },
      get plain(){ return plain; },
      get plotAt(){ return plotAt; },
      get plotC(){ return plotC; },
      get plotF(){ return plotF; },
      get powH(){ return powH; },
      get powT(){ return powT; },
      get proofH(){ return proofH; },
      get q2(){ return q2; },
      get qSig(){ return qSig; },
      get r6(){ return r6; },
      get rat(){ return rat; },
      get ratH(){ return ratH; },
      get ratT(){ return ratT; },
      get rawS(){ return rawS; },
      get rcB(){ return rcB; },
      get recTable(){ return recTable; },
      get reduceMotion(){ return reduceMotion; },
      get relL(){ return relL; },
      get renderBoard(){ return renderBoard; },
      get renderOverlay(){ return renderOverlay; },
      get renderSprite(){ return renderSprite; },
      get resFor(){ return resFor; },
      get rightA(){ return rightA; },
      get rnd(){ return rnd; },
      get rnd1(){ return rnd1; },
      get runStep(){ return runStep; },
      get rv(){ return rv; },
      get save(){ return save; },
      get sayIt(){ return sayIt; },
      get scSame(){ return scSame; },
      get scShare(){ return scShare; },
      get scStory(){ return scStory; },
      get scTest(){ return scTest; },
      get scWhich2(){ return scWhich2; },
      get sceneAt(){ return sceneAt; },
      get sceneRaw(){ return sceneRaw; },
      get seg(){ return seg; },
      get setChips(){ return setChips; },
      get setTab(){ return setTab; },
      get setX(){ return setX; },
      get sg(){ return sg; },
      get sgDp(){ return sgDp; },
      get shareCard(){ return shareCard; },
      get shp(){ return shp; },
      get shufBy(){ return shufBy; },
      get shuffle(){ return shuffle; },
      get sideW(){ return sideW; },
      get signed(){ return signed; },
      get sortH(){ return sortH; },
      get stI(){ return stI; },
      get stepFor(){ return stepFor; },
      get stepMax(){ return stepMax; },
      get stepS(){ return stepS; },
      get stepr(){ return stepr; },
      get stepsFor(){ return stepsFor; },
      get stepsSame(){ return stepsSame; },
      get stepsShare(){ return stepsShare; },
      get stepsSort(){ return stepsSort; },
      get stepsStory(){ return stepsStory; },
      get stepsTest(){ return stepsTest; },
      get stepsWall(){ return stepsWall; },
      get stepsWhich(){ return stepsWhich; },
      get stopLive(){ return stopLive; },
      get storyCard(){ return storyCard; },
      get storyLive(){ return storyLive; },
      get sumMark(){ return sumMark; },
      get tabX(){ return tabX; },
      get testCard(){ return testCard; },
      get thenM(){ return thenM; },
      get ticks(){ return ticks; },
      get tile(){ return tile; },
      get tiles(){ return tiles; },
      get tipOf(){ return tipOf; },
      get toGrapher(){ return toGrapher; },
      get tog(){ return tog; },
      get told(){ return told; },
      get top1(){ return top1; },
      get topHs(){ return topHs; },
      get topRes(){ return topRes; },
      get topSig(){ return topSig; },
      get tsp(){ return tsp; },
      get txS(){ return txS; },
      get txW(){ return txW; },
      get uni(){ return uni; },
      get unit2(){ return unit2; },
      get unitX(){ return unitX; },
      get val1(){ return val1; },
      get valG(){ return valG; },
      get verdict(){ return verdict; },
      get vs(){ return vs; },
      get vsay(){ return vsay; },
      get wPopH(){ return wPopH; },
      get wake(){ return wake; },
      get wallH(){ return wallH; },
      get whatSame(){ return whatSame; },
      get whichCard(){ return whichCard; },
      get whichOf(){ return whichOf; },
      get wireDrag(){ return wireDrag; },
      get wordsAt(){ return wordsAt; },
      get x_(){ return x_; },
      get xsOf(){ return xsOf; },
      get y_(){ return y_; },
      get ynumS(){ return ynumS; }
  };
})(HOOK);
ENG.old = (() => {
  const { vs, rat } = ENG.bits, cap = s => s.charAt(0).toUpperCase() + s.slice(1);
  const U = (n, one, s) => ({ n, one, s:s || "" });
  const UN = {
    mile:U("miles", "mile"), km:U("kilometres", "kilometre", "km"), inch:U("inches", "inch"), cm:U("centimetres", "centimetre", "cm"), hand:U("hands", "hand"), foot:U("feet", "foot"), m:U("metres", "metre", "m"),
    cup:U("cups", "cup"), mL:U("millilitres", "millilitre", "mL"), tbsp:U("tablespoons", "tablespoon"), gal:U("US gallons", "US gallon"), L:U("litres", "litre", "L"),
    kg:U("kilograms", "kilogram", "kg"), lb:U("pounds", "pound"), acre:U("acres", "acre"), ha:U("hectares", "hectare", "ha"),
    ms:U("metres per second", "metre per second", "m/s"), kmh:U("kilometres per hour", "kilometre per hour", "km/h"), knot:U("knots", "knot"), psi:U("psi", "psi", "psi"), kPa:U("kilopascals", "kilopascal", "kPa"),
    C:U("degrees Celsius", "degree Celsius", "°C"), F:U("degrees Fahrenheit", "degree Fahrenheit", "°F"), K:U("kelvins", "kelvin", "K")
  };
  const NBS = "\u00a0";
  /* an amount with its unit; it never breaks across lines */
  const uv = (u, v, dp) => `${vs(v, dp)}${NBS}${(u.s || (Math.abs(v) === 1 ? u.one : u.n)).replace(/ /g, NBS)}`;
  const uS = u => u.s || u.n;                                  /* on the board, where there is little room */
  const axT = u => cap(u.n) + (u.s && u.s !== u.n ? ` (${u.s})` : "");

  /* ---------------- pairs of units: every one goes through (0, 0) ----------------
     f the one fact [a, b]; ex true when it is exact (the others are rounded, and say "about"); q what is measured; cmp the words for a unit that is less and one that is more
     gx, gy the scale [numbers every, small squares every]; Y the top of the graph (the right-hand end is always 10 times the fact)
     go what to read from a to b, ret from b back to a: [number, sentence]; off numbers past the edge: { v, base, mult, say }, two a number made of pieces */
  const PAIRS = [
    { id:"cup", lv:"a", a:UN.cup, b:UN.mL, t:"In the kitchen", s:"Volume", ex:true, f:[1, 250], q:"volume", none:"nothing in the jug", cmp:["smaller", "bigger"], gx:[1, 1], gy:[500, 100], Y:2500,
      go:[[6, "A soup needs 6 cups of stock."], [3, "A recipe needs 3 cups of milk."]], ret:[[2000, "You have 2 litres of milk: that is 2000 mL."], [1500, "A bottle holds 1500 mL."]], off:[{ v:60, base:6, mult:10, say:"A school fair makes 60 cups of lemonade." }], two:[14, [10, 4]] },
    { id:"inch", lv:"a", a:UN.inch, b:UN.cm, t:"On the ruler", s:"Length", f:[2, 5], q:"length", none:"no length at all", cmp:["shorter", "longer"], gx:[2, 1], gy:[10, 5], Y:50,
      go:[[12, "An old ruler is 12 inches long."], [16, "A pizza is 16 inches across."]], ret:[[45, "A shelf is 45 cm deep."], [35, "A box is 35 cm wide."]], off:[{ v:60, base:6, mult:10, say:"A roll of tape is 60 inches long." }], two:[32, [20, 12]] },
    { id:"hand", lv:"a", a:UN.hand, b:UN.cm, t:"How tall is the horse?", s:"Length", f:[2, 20], q:"height", none:"no height at all", cmp:["shorter", "longer"], gx:[2, 1], gy:[20, 10], Y:200, whole:true,
      go:[[15, "A horse is 15 hands high."], [17, "A Clydesdale is 17 hands high."]], ret:[[120, "A pony is 120 cm high."], [130, "A pony is 130 cm high."]] },
    { id:"tbsp", lv:"a", a:UN.tbsp, b:UN.mL, t:"In the kitchen", s:"Volume", ex:true, f:[1, 20], q:"volume", none:"nothing in the jug", cmp:["smaller", "bigger"], gx:[1, 1], gy:[20, 10], Y:200, note:"An Australian tablespoon is 20 mL. In most other countries it is 15 mL.",
      go:[[4, "A cake needs 4 tablespoons of oil."], [6, "A curry needs 6 tablespoons of stock."]], ret:[[140, "A small tin holds 140 mL of coconut milk."], [160, "A glass holds 160 mL."]], off:[{ v:50, base:5, mult:10, say:"A camp kitchen uses 50 tablespoons of oil." }], two:[13, [10, 3]] },
    { id:"mile", lv:"b", a:UN.mile, b:UN.km, t:"A road trip in the USA", s:"Distance", f:[5, 8], q:"distance", none:"no distance at all", cmp:["shorter", "longer"], gx:[10, 2], gy:[10, 2], Y:80,
      go:[[30, "A sign says it is 30 miles to the next town."], [35, "A sign says 35 miles to the lake."]], ret:[[42, "A marathon is about 42 km."], [70, "You have driven 70 km."]], off:[{ v:300, base:30, mult:10, say:"The next city is 300 miles away." }, { v:400, base:40, mult:10, say:"The coast is 400 miles away." }], two:[130, [50, 50, 30]] },
    { id:"kg", lv:"b", a:UN.kg, b:UN.lb, t:"How heavy is it?", s:"Mass", f:[5, 11], q:"mass", none:"no mass at all", cmp:["lighter", "heavier"], gx:[10, 2], gy:[20, 5], Y:120,
      go:[[20, "A bag of dog food has a mass of 20 kg."], [30, "A dog has a mass of 30 kg."]], ret:[[50, "Many airlines in the USA have a limit of 50 pounds for a bag."], [80, "A crate is marked 80 pounds."]], off:[{ v:500, base:50, mult:10, say:"A horse has a mass of 500 kg." }], two:[120, [50, 50, 20]] },
    { id:"foot", lv:"b", a:UN.foot, b:UN.m, t:"Feet and metres", s:"Length", f:[10, 3], q:"length", none:"no length at all", cmp:["shorter", "longer"], gx:[20, 5], gy:[5, 1], Y:30,
      go:[[60, "A yacht is 60 feet long."], [40, "A bus is 40 feet long."]], ret:[[25, "A pool is 25 m long."], [15, "A shed is 15 m long."]], off:[{ v:30000, base:30, mult:1000, say:"A plane is flying at 30 000 feet." }], two:[130, [100, 30]] },
    { id:"acre", lv:"b", a:UN.acre, b:UN.ha, t:"On the farm", s:"Area", f:[5, 2], q:"area", none:"no land at all", cmp:["smaller", "bigger"], gx:[10, 2], gy:[5, 1], Y:20,
      go:[[30, "A horse property is 30 acres."], [40, "An orchard is 40 acres."]], ret:[[14, "A vineyard is 14 hectares."], [6, "A paddock is 6 hectares."]], off:[{ v:400, base:40, mult:10, say:"An old map says a farm is 400 acres." }], two:[80, [50, 30]] },
    { id:"speed", lv:"b", a:UN.ms, b:UN.kmh, t:"How fast is that?", s:"Speed", ex:true, f:[5, 18], q:"speed", none:"standing still", cmp:["slower", "faster"], gx:[10, 2], gy:[20, 5], Y:180,
      go:[[10, "A very fast sprinter runs at about 10 m/s."], [30, "A bird dives at 30 m/s."]], ret:[[60, "The speed limit is 60 km/h."], [100, "The speed limit is 100 km/h."]], off:[{ v:250, base:25, mult:10, say:"A passenger plane flies at about 250 m/s." }], two:[80, [50, 30]] },
    { id:"screen", lv:"c", a:UN.inch, b:UN.cm, t:"Inches and centimetres", s:"Length", ex:true, f:[10, 25.4], q:"length", none:"no length at all", cmp:["shorter", "longer"], gx:[10, 2], gy:[50, 10], Y:260,
      go:[[55, "A TV screen is 55 inches from corner to corner."], [32, "A monitor is 32 inches from corner to corner."]], ret:[[180, "A surfboard is 180 cm long."], [204, "A door is 204 cm high."]], off:[{ v:4000, base:40, mult:100, say:"A string of lights is 4000 inches long." }], two:[120, [100, 20]] },
    { id:"knot", lv:"c", a:UN.knot, b:UN.kmh, t:"Wind at sea", s:"Speed", f:[10, 18.5], q:"speed", none:"no wind at all", cmp:["slower", "faster"], gx:[10, 2], gy:[20, 5], Y:200,
      go:[[34, "A gale is a wind of 34 knots or more."], [26, "A strong wind warning starts at 26 knots."]], ret:[[100, "The wind gusts to 100 km/h."], [80, "The wind gusts to 80 km/h."]], off:[{ v:480, base:48, mult:10, say:"A plane is flying at 480 knots." }], two:[130, [100, 30]] },
    { id:"gallon", lv:"c", a:UN.gal, b:UN.L, t:"Filling up in the USA", s:"Volume", f:[5, 19], q:"volume", none:"an empty tank", cmp:["smaller", "bigger"], gx:[10, 2], gy:[20, 5], Y:200,
      go:[[14, "A car’s tank holds 14 US gallons."], [26, "A truck’s tank holds 26 US gallons."]], ret:[[100, "A fish tank holds 100 L."], [50, "A car’s tank holds 50 L."]], off:[{ v:300, base:30, mult:10, say:"A rainwater tank holds 300 US gallons." }], two:[65, [50, 15]] },
    { id:"tyre", lv:"c", a:UN.psi, b:UN.kPa, t:"At the tyre pump", s:"Pressure", f:[10, 69], q:"pressure", none:"no pressure at all", cmp:["less", "more"], gx:[10, 2], gy:[100, 20], Y:700,
      go:[[33, "The gauge on a tyre pump says 33 psi."], [65, "A bike tyre is pumped up to 65 psi."]], ret:[[250, "A sticker on the car says 250 kPa."], [300, "A scooter tyre needs 300 kPa."]], off:[{ v:3000, base:30, mult:100, say:"A diver’s tank is filled to 3000 psi." }], two:[130, [100, 30]] }
  ];
  const pairBy = id => PAIRS.find(p => p.id === id);

  /* ---------------- pairs that don't start at zero ---------------- */
  const ZERO = {
    temp:{ id:"temp", a:UN.C, b:UN.F, m:rat(9, 5), c:32, Xw:[0, 50], Y:140, gx:[10, 5], gy:[20, 10], t:"°C and °F", s:"Temperature", ex:true, freeze:"Water freezes at 0 °C, and that is 32 °F.", oth:"kelvin", othT:"°C and kelvins", othW:"0 °C is about 273 K, so the zeros don’t line up there either.",
      v:[[20, 200, "An oven is set to 200 °C.", "A nice spring day is 20 °C."], [10, 100, "Water boils at 100 °C.", "A cool morning is 10 °C."]] },
    kelvin:{ id:"kelvin", a:UN.C, b:UN.K, m:rat(1, 1), c:273, Xw:[0, 50], Y:400, gx:[10, 5], gy:[50, 10], t:"°C and kelvins", s:"Temperature", ex:false, freeze:"Scientists use kelvins. Water freezes at 0 °C, and that is about 273 K.", oth:"temp", othT:"°C and °F", othW:"0 °C is 32 °F, so the zeros don’t line up there either.",
      v:[[20, 200, "An oven is set to 200 °C.", "A nice spring day is 20 °C."], [10, 100, "Water boils at 100 °C.", "A cool morning is 10 °C."]] }
  };

  return { PAIRS, ZERO, UN, uv };
})();
/* @WS@ */
const r10 = x => Math.round(x * 1e9) / 1e9;
const rd = (x, dp) => { const f = Math.pow(10, dp); return Math.round(x * f + (x >= 0 ? 1e-9 : -1e-9)) / f; };
const MINUS = "−";
const SG = ENG.sg, OL = ENG.ol;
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
  } catch(e){ if(window.__VRQ_DEBUG__) console.error(e); out = ""; }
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
const UNIT_RE = /\s*(?:km\/h|m\/s|m each (?:second|minute)|km an hour|metres? (?:per|each) (?:second|minute)|°\s*[CF]|%|cm|mm|km|kL|mL|kJ|MB|kg|m|L|g|s|h|c|V|volts?|metres?|centimetres?|kilometres?|litres?|grams?|units?|miles?|inch(?:es)?|feet|foot|pounds?|lb|hectares?|ha|acres?|cups?|hands?|tablespoons?|(?:US )?gallons?|psi|kPa|knots?|kelvins?|(?:New Zealand |Singapore |Fijian |US |Australian )?dollars?|euros?|(?:British )?pounds?|(?:Japanese )?yen|(?:Chinese )?yuan|(?:Thai )?baht|(?:Indian )?rupees?|squares?|blocks?|seconds?|minutes?|mins?|hours?|hrs?|days?|weeks?|nights?|pages?|times|cents?|dollars?)\.?$/i;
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
    view:o.view || "", key:o.key || "", same:o.same == null ? !!(o.mq && o.pic) : !!o.same, after:!!o.after, picB:o.picB || null, sideBy:!!o.sideBy, paper:o.paper || null, calc:!!o.calc };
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
   WHAT THE TWO PAPERS SHARE: a variation and its equation, a story from
   the teaching tool, a table, and a graph with its own scales. The
   pictures on a grid and the rows of a form come from the Linear Path
   family.
   ===================================================================== */
const { T4W, T4N, whichOf } = SG || {};
const K_ = LV("k"), xAx = `${X_}-axis`, yAx = `${Y_}-axis`;
/* this family has no curves of the Non-linear Path kind on its grids */
const segK = () => [], curveSv = () => "";
const EQ0 = h => `<span class="nw eqn">${h}</span>`, ptN = p => `(${vs(p[0])},\u00a0${vs(p[1])})`, PTH = p => `<span class="nw eqn">${ptN(p)}</span>`, PNH = (n, p) => `<span class="nw eqn">${n}${ptN(p)}</span>`, NMP = n => `<span class="eqn">${n}</span>`;
const XS = i => `${X_}<sub>${i}</sub>`, YS = i => `${Y_}<sub>${i}</sub>`, nP = v => v < 0 ? `(${vs(v)})` : vs(v), near0 = (a, b) => Math.abs(a - b) < 1e-7, eqPt = (p, q) => near0(p[0], q[0]) && near0(p[1], q[1]);
const cB = t => `<b class="cStart">${t}</b>`, cO = t => `<b class="cStep">${t}</b>`, cP = t => `<b class="cTimes">${t}</b>`, cGn = t => `<b class="cG">${t}</b>`;
const minusH = (a, b) => `${vs(a)} − ${nP(b)}`, plusH = (a, b) => `${vs(a)} + ${nP(b)}`;
const FG = EQ0(`${M_} = ${FR(`${YS(2)} − ${YS(1)}`, `${XS(2)} − ${XS(1)}`)}`), FMID = EQ0(`M = (${FR(`${XS(1)} + ${XS(2)}`, "2")}, ${FR(`${YS(1)} + ${YS(2)}`, "2")})`), FD = EQ0(`${LV("d")} = ${RAD(`(${XS(2)} − ${XS(1)})<sup>2</sup> + (${YS(2)} − ${YS(1)})<sup>2</sup>`)}`);
/* roots: 52 is 2√13 */
const sqWhole = n => { const r = Math.round(Math.sqrt(n)); return r * r === n ? r : 0; }, simpS = n => { let k = 1, m = n; for(let i = Math.floor(Math.sqrt(n)); i > 1; i--) if(n % (i * i) === 0){ k = i; m = n / (i * i); break; } return [k, m]; };
const rootH = n => sqWhole(n) ? vs(sqWhole(n)) : RAD(vs(n)), root2H = n => { const [k, m] = simpS(n); return m === 1 ? vs(k) : (k > 1 ? vs(k) : "") + RAD(vs(m)); }, rootB = n => { const [k, m] = simpS(n); return m === 1 || k === 1 ? root2H(n) : `${RAD(vs(n))}, which is also ${root2H(n)}`; };
const d2Q = (P, Q) => r6((Q[0] - P[0]) ** 2 + (Q[1] - P[1]) ** 2), midQ = (P, Q) => [r6((P[0] + Q[0]) / 2), r6((P[1] + Q[1]) / 2)], gradQ = (P, Q) => rat(r6(Q[1] - P[1]), r6(Q[0] - P[0]));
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
const segsOf = (z, win) => z.K ? segK(z, win) : z.poly ? z.poly.map((p, i) => [p, z.poly[(i + 1) % z.poly.length]]).slice(0, z.open ? -1 : undefined) : z.L ? (P => P ? [P] : [])(clipLine(z.L, win)) : z.flag ? [[z.flag.P, z.flag.Q], [z.flag.Q, z.flag.R], [z.flag.R, z.flag.S]] : [];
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
  const segs = layers.flatMap(z => segsOf(z, win)), boxes = [], dots = layers.flatMap(z => z.dots || []); let h = "", labs = [];
  layers.forEach(z => {
    const d = z.dash ? ` stroke-dasharray="${z.dash}"` : "", c = z.c || FCOL.f;
    if(z.poly) h += `<${z.open ? "polyline" : "polygon"} points="${xyP(g, z.poly)}" fill="${z.open || z.fill === 0 ? "none" : c}" fill-opacity="${z.fill == null ? .14 : z.fill}" stroke="${c}" stroke-width="${z.sw || 2.8}" stroke-linejoin="round" stroke-linecap="round"${d}/>`;
    else if(z.L){ const P = clipLine(z.L, win); if(P) h += `<path d="M${P.map(p => `${f1q(g.X(p[0]))} ${f1q(g.Y(p[1]))}`).join("L")}" stroke="${c}" stroke-width="${z.sw || 3}" fill="none"${d}/>`; }
    else if(z.fn) fnRuns(z, win).forEach(P => { h += `<polyline points="${xyP(g, P)}" fill="none" stroke="${c}" stroke-width="${z.sw || 3}" stroke-linejoin="round" stroke-linecap="round"${d}/>`; });
    else if(z.ring) h += `<circle cx="${f1q(g.X(0))}" cy="${f1q(g.Y(0))}" r="${f1q(z.ring * g.s / g.xg)}" fill="none" stroke="${c}" stroke-width="${z.sw || 3}"${d}/>`;
    else if(z.flag){ h += flagS(g, z.flag, z); if(z.nm) labs.push([z.flag.P, z.nm, c, [z.flag.P[0] - z.flag.Q[0], z.flag.P[1] - z.flag.Q[1]]]); }
    else if(z.dots){ h += z.dots.map(p => endQ(g.X(p[0]), g.Y(p[1]), z.hollow ? "o" : "c", c, z.r || 4.6)).join(""); const m = z.dots.reduce((a, p) => [a[0] + p[0] / z.dots.length, a[1] + p[1] / z.dots.length], [0, 0]); (z.names || []).forEach((n, i) => { if(n) labs.push([z.dots[i], n, z.nc || c, z.dirs && z.dirs[i] || (z.dots.length > 1 ? [z.dots[i][0] - m[0] || .01, z.dots[i][1] - m[1]] : null)]); }); }
    else if(z.K) h += curveSv(g, win, z);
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
const cB4 = (al, o) => Object.assign({ w:"co", neg:true }, { al }, o);


const picNow = it => it.settled && it.pic2 ? it.pic2() : it.pic, partsOf = s => [[s.cat, s.first === true]];
const LVA = { sweet:"a", mild:"b", medium:"c", spicy:"d" }, same1 = (a, b) => Math.abs(a - b) < 1e-6 * Math.max(1, Math.abs(a));
const gcdN = (a, b) => { a = Math.abs(Math.round(a)); b = Math.abs(Math.round(b)); while(b) [a, b] = [b, a % b]; return a; };
/* a number as it is written: a decimal that ends soon, or a fraction */
const kN = v => { if(Math.abs(v * 1000 - Math.round(v * 1000)) < 1e-7) return vs(v, 3); for(let d = 2; d <= 60; d++){ const n = Math.round(v * d); if(Math.abs(v * d - n) < 1e-7) return ratH(rat(n, d)); } return vs(v, 3); };
/* two decimal places, and ≈ when that isn't all of it */
const isR2 = v => Math.abs(v * 100 - Math.round(v * 100)) < 1e-6;
const q2V = v => `${isR2(v) ? "" : "≈ "}${vs(v, 2)}`;
/* a question that is a drawing itself has the whole card: no board beside it */
const alone = o => Object.assign({}, o, { mq:null });
/* the board waits for the answer, and the question has a picture: on a wide screen the picture has the board's place, large */
const inPanel = it => !!(it.mq && it.after && !it.same && picNow(it)), hasPanelPic = it => !!(it.mq && it.after && !it.same && it.pic);
function gatePic(it, g){
  let e = $("gatePic"); if(!e){ e = document.createElement("div"); e.id = "gatePic"; e.className = "gatePic"; $("gate").appendChild(e); }
  const show = g && inPanel(it), sig = show ? `${Q.i}|${it.q}` : ""; $("gate").classList.toggle("hasPic", !!show);
  if(e.dataset.sig !== sig){ e.dataset.sig = sig; e.innerHTML = show ? picNow(it).replace(/\bid="([^"]+)"/g, 'id="$1P"').replace(/url\(#([^)]+)\)/g, "url(#$1P)") : ""; }
  const w = "Check your answer first. Then the model from the teaching tool shows why."; if($("gateP").textContent !== w) $("gateP").textContent = w;
}
/* the words between two boxes stay together */
const SEGW = L => /class="(?:bw|tq bw)"/.test(L) ? L : L.split(/(@\d@)/).map(t => /^@\d@$/.test(t) || !t.trim() ? t : `<span class="seg">${t.trim()}</span>`).join("");

/* ---------- a variation: y = k × xᵖ ---------- */
const VR = (p, k) => ({ p, k }), vrV = (R, x) => R.k * Math.pow(x, R.p), DIRV = k => VR(1, k), INVV = k => VR(-1, k);
/* its right-hand side with k written as h (a number, or the letter k); X another letter */
const vrR = (p, h, X) => { X = X || X_; const q = `${X}<sup>2</sup>`, one = h === "1"; return p === 1 ? `${one ? "" : h}${X}` : p === 2 ? `${one ? "" : h}${q}` : FR(h, p === -1 ? X : q); };
const vrH = (R, X, Y) => EQ0(`${Y || Y_} = ${vrR(R.p, kN(R.k), X)}`), vrG = (p, X, Y) => EQ0(`${Y || Y_} = ${vrR(p, K_, X)}`), propH = (p, X, Y) => EQ0(`${Y || Y_} ∝ ${vrR(p, "1", X)}`);
/* the three ways to say each kind, in NESA's words. They mean the same thing */
const SAYW = { 1:["varies directly as", "is directly proportional to", "is proportional to"], "-1":["varies inversely as", "is inversely proportional to", "is proportional to the reciprocal of"] };
const sayW = (p, level) => pick(level === "sweet" ? SAYW[p].slice(0, 2) : SAYW[p]);
const DIVH = EQ0(`${Y_} ÷ ${X_}`), MULH = EQ0(`${X_} × ${Y_}`);
const KDW = { dir:"direct", inv:"inverse", no:"neither" }, KDN = { dir:"direct variation", inv:"inverse variation", no:"neither" };
/* the choice of a kind, the same three words in the same order every time */
const kindRow = (kd, why, two) => rowKeep("So it is", kd, (two ? ["dir", "inv"] : ["dir", "inv", "no"]).map(q => [q, cap(KDW[q]), q === kd ? null : why]));
const testRow = (kd, why, lab) => rowKeep(lab || "The same for every pair", kd, [["dir", DIVH, kd === "dir" ? null : why], ["inv", MULH, kd === "inv" ? null : why], ["no", "Neither of them", kd === "no" ? null : why]]);
/* the two rows of a form have to agree */
const agree = it => withS(it, { also:p => p[0] != null && p[1] != null && p[0] !== p[1] ? `Those two don’t go together: ${DIVH} stays the same in a direct variation, and ${MULH} in an inverse one.` : "" });

/* ---------- the tool's board for a story ---------- */
const SGQ = (mq, o) => Object.assign({ eng:"sg", mq }, o);
const whichQ = (w, o) => SGQ({ tab:4, kind:"which", id:w.id, n:[w.x0, w.y0, w.x1], lvl:"b" }, Object.assign({ start:"fact", stop:"fact", view:"Same Graph, Different Story" }, o));
const testQ = (w, o) => SGQ({ tab:4, kind:"test", id:w.id, lvl:"b" }, Object.assign({ start:"pts", stop:"pts", view:"Direct, inverse or neither?" }, o));

/* ---------- a table ---------- */
/* w: a story (or null: x and y) · more: rows to add once it is checked: "div", "mul" */
function tabV(w, xs, ys, o){
  o = o || {}; const m = w && w.$ ? money : v => kN(v), R = [[w ? w.xt : X_].concat(xs.map(x => vs(x))), [w ? w.yt : Y_].concat(ys.map(m))];
  if(o.div) R.push([DIVH].concat(xs.map((x, i) => q2V(ys[i] / x)))); if(o.mul) R.push([MULH].concat(xs.map((x, i) => q2V(ys[i] * x))));
  return tabQ(R).replace('class="tq"', `class="tq${o.cls ? " " + o.cls : ""}${o.div || o.mul ? " more" : ""}"`);
}

/* ---------- a graph with its own scales, first quadrant ---------- */
const stepG = (r, n) => [.5, 1, 2, 5, 10, 20, 50, 100, 200, 500, 1000, 2000, 5000].find(s => r / s <= n + 1e-9) || 10000;
function plV(w, X, Y, o){
  const xg = stepG(X, 8), yg = stepG(Y, 7), nx = Math.ceil(X / xg - 1e-9), ny = Math.ceil(Y / yg - 1e-9);
  return Object.assign({ win:[0, nx * xg, 0, ny * yg], xg, yg, sq:clamp(300 / nx, 26, 60), sqy:clamp(214 / ny, 24, 44), fs:12.5, xt:w ? w.xt : null, yt:w ? w.yt : null, yf:w && w.$ ? money : null, xf:null }, o || {});
}
/* a point with its name beside it; at: "r" right and above (as it stands), "l" to the left, "b" below */
const PTV = (p, c, o) => { o = o || {}; const t = o.t == null ? `(${vs(p[0])}, ${o.$ ? money(p[1]) : kN(p[1])})` : o.t; return { raw:g => { const x = g.X(p[0]), y = g.Y(p[1]), w = plainT(t).length * g.f * .62 + 10, at = o.at || (x + w > g.W ? "l" : "r"), q = at === "l" ? [x - 9, y - 8, "end"] : at === "b" ? [x + 8, y + g.f * 1.5, "start"] : [x + 9, y - 8, "start"]; return endQ(x, y, "c", c || FCOL.ink, 4.8) + (t ? `<text x="${f1q(q[0])}" y="${f1q(q[1])}" font-size="${g.f + 2.5}" text-anchor="${q[2]}" class="halo" fill="${c || FCOL.ink}">${t}</text>` : ""); } }; };
/* the graph of a story or a rule: a curve, or dots when only whole numbers make sense */
const curV = (f, w, win, c, o) => w && w.dots ? [Object.assign({ fn:f, c, sw:2.2, dash:"2 7" }, o || {}), { dots:rngV(1, win[1]).map(x => [x, f(x)]).filter(p => p[1] <= win[3] + 1e-9), c, r:3.6 }] : [Object.assign({ fn:f, c }, o || {})];
const rngV = (a, b) => Array.from({ length:Math.floor(b) - a + 1 }, (_, i) => a + i);
const COLV = { dir:"#0f766e", inv:"#0369a1", no:"#6d28d9" };
const picV = (pl, layers, aria) => gridF(Object.assign({ aria:aria || "A graph" }, pl), layers);
/* the first letter small, unless it is a name */
const lc1 = s => /^(Ben|Ana)/.test(s) ? s : s.charAt(0).toLowerCase() + s.slice(1), axW = w => `<span class="axW">Across: <b>${lc1(w.xt)}</b>. Up: <b>${lc1(w.yt)}</b>.</span>`;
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
  return `<g class="mkH"${H.show && !H.show(s.st) ? ' style="display:none"' : ""} tabindex="0" role="slider" data-h="${i}" transform="${z.tr}" aria-label="${esc(H.name)}" aria-valuetext="${esc(z.say)}" aria-valuenow="${z.now}"><circle r="20" fill="transparent"/>${D !== "x" ? A(0, -1) + A(0, 1) : ""}${D !== "y" ? A(-1, 0) + A(1, 0) : ""}<circle class="dot" r="8.2" fill="${k}" stroke="#fff" stroke-width="2.6"/></g>`; }).join("");
const padBtns = s => (s.btns ? s.btns(s.st, s) : []).map(b => `<div class="pbR${b.hold ? " hold" : ""}" role="group" aria-label="${esc(plainT(b.lab))}"><span class="pbL">${b.lab}</span><span class="pbB">${b.opts.map(([v, w]) => { const on = s.st[b.k] != null && String(s.st[b.k]) === v && !b.act, r = isDone(s) && s.ans && !b.act && String(s.ans[b.k]) === v && !(b.mute && b.mute(s)); return `<button type="button" class="cfB${on ? " on" : ""}${b.cls ? b.cls(v) : ""}${isDone(s) ? r ? " right" : on ? " wrong" : "" : ""}" data-pb="${b.k}|${v}" aria-pressed="${on}"${isDone(s) ? " disabled" : ""}><span>${w}</span></button>`; }).join("")}</span></div>`).join("");
const padMsg = s => s.tell ? s.tell(s.st) : "";
function padHTML(s){
  const done = isDone(s), pl = Object.assign({}, s.plane, { cls:"plotS mkS" + (s.tap ? " tapS" : ""), svgA:' id="plotS"', aria:s.plane.aria || "A grid. Drag what is on it, or choose it with the Tab key and move it with the arrow keys." });
  return `<div class="plotQ mk pad${done ? " done" : ""}">${gridF(pl, s.lay, `<g id="plotG">${padInner(s)}</g><g id="plotH">${padHands(s)}</g>`)}<div class="pbS" id="padB">${padBtns(s)}</div>` + (done ? "" : `<div class="plotF"><span id="plotM" aria-live="polite">${padMsg(s)}</span><button type="button" class="plotX" id="plotX"${s.moved ? "" : " disabled"}>Start again</button></div>`) + `</div>`;
}
function bindPad(s){
  const svg = $("plotS"), g = planeGeo(s.plane), [x0, x1, y0, y1] = s.plane.win; let dr = null;
  const redraw = f => { $("plotG").innerHTML = padInner(s); (s.hs || []).forEach((H, i) => { const e = svg.querySelector(`.mkH[data-h="${i}"]`), z = padAt(s, H); if(!e) return; e.style.display = H.show && !H.show(s.st) ? "none" : ""; e.setAttribute("transform", z.tr); e.setAttribute("aria-valuetext", z.say); e.setAttribute("aria-valuenow", z.now); }); $("plotM").innerHTML = padMsg(s); $("plotX").disabled = !s.moved; $("padB").innerHTML = padBtns(s); bindB(); if(f != null){ const e = svg.querySelector(`.mkH[data-h="${f}"]`); if(e && e !== document.activeElement) e.focus({ preventScroll:true }); } };
  const bindB = () => $("padB").querySelectorAll("[data-pb]").forEach(b => b.addEventListener("click", e => { const [k, v] = b.dataset.pb.split("|"); s.st = s.set ? s.set(cl(s.st), k, v, e.detail === 0) : Object.assign(cl(s.st), { [k]:v }); s.moved = true; redraw(); const n = $("padB").querySelector(`[data-pb="${k}|${v}"]`); if(n) n.focus({ preventScroll:true }); }));
  const px = e => { const r = svg.getBoundingClientRect(), vb = svg.viewBox.baseVal, z = Math.min(r.width / vb.width, r.height / vb.height); return [(e.clientX - r.left - (r.width - vb.width * z) / 2) / z, (e.clientY - r.top - (r.height - vb.height * z) / 2) / z]; };
  const move = (i, x, y) => { const n = s.hs[i].put(cl(s.st), clamp(x, x0, x1), clamp(y, y0, y1)); if(n && JSON.stringify(n) !== JSON.stringify(s.st)){ s.st = n; s.moved = true; return true; } return false; };
  const grab = (X, Y) => { const D = (s.hs || []).map((H, i) => { if(H.show && !H.show(s.st)) return [1e9, i]; const p = H.at(s.st), o = H.off || [0, 0]; return [Math.min(Math.hypot(g.X(clamp(p[0], x0, x1)) + o[0] - X, g.Y(clamp(p[1], y0, y1)) + o[1] - Y), H.near ? H.near(s.st, X, Y, g) + 6 : 1e9), i]; }).sort((a, b) => a[0] - b[0]); return D.length && D[0][0] <= (s.tap ? 24 : 34) ? D[0][1] : -1; };
  svg.addEventListener("pointerdown", e => {
    const [X, Y] = px(e), i = grab(X, Y); if(i < 0){ dr = { tap:true, X, Y }; return; }
    e.preventDefault(); const p = s.hs[i].at(s.st), [x, y] = g.un(X, Y); dr = { i, dx:p[0] - x, dy:p[1] - y, X, Y }; try{ svg.setPointerCapture(e.pointerId); } catch(z){} svg.classList.add("drag"); redraw(i);
  });
  /* a finger on something that moves: the page must not scroll. Anywhere else on the grid, it still can */
  svg.addEventListener("touchstart", e => { const t = e.touches[0]; if(e.touches.length === 1 && e.cancelable && grab(...px(t)) >= 0) e.preventDefault(); }, { passive:false });
  svg.addEventListener("pointermove", e => { if(!dr || dr.tap) return; const [X, Y] = px(e), [x, y] = g.un(X, Y); if(move(dr.i, x + dr.dx, y + dr.dy)){ dr.mv = true; redraw(dr.i); } });
  svg.addEventListener("pointerup", e => { const d = dr; dr = null; svg.classList.remove("drag"); if(!d || !s.tap || d.mv || !d.tap && !(s.pend && s.pend(s.st))) return; const [X, Y] = px(e); if(Math.hypot(X - d.X, Y - d.Y) > 9) return; const [x, y] = g.un(X, Y); if(x < x0 - .3 || x > x1 + .3 || y < y0 - .3 || y > y1 + .3) return; const n = s.tap(cl(s.st), x, y); if(n){ s.st = n; s.moved = true; redraw(); } });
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


const withS = (it, x) => { Object.assign(it.steps[0], x); return it; };
const KEYQ = { "−":["minus", "−"], "(":["open bracket", "("], ")":["close bracket", ")"], "/":["divided by, for a fraction", "a/b"], "√":["square root", "√"], "²":["squared", "x²"], "³":["cubed", "x³"], "⁴":["to the power of 4", "x⁴"] };
const keyRow = (keys, say, hint) => `<div class="eqKeys"><span class="ekB">${keys.map(k => `<button type="button" class="ek" data-ek="${esc(k)}" aria-label="${KEYQ[k][0]}" title="${KEYQ[k][0]}"><span>${KEYQ[k][1]}</span></button>`).join("")}</span>${say == null ? "" : `<span class="ekS" id="ekS" aria-live="polite">${say}</span>`}</div>${hint ? `<div class="typeHint">${hint}</div>` : ""}`;
/* the keys type into the box that was used last */
function bindKeys(s){
  const card = $("qCard"); card.querySelectorAll("[data-ek]").forEach(b => { b.addEventListener("mousedown", e => e.preventDefault()); b.addEventListener("click", () => {
    const inp = lastInput && document.contains(lastInput) && !lastInput.readOnly ? lastInput : card.querySelector("input[data-v]:not([readonly])"); if(!inp) return; const k = b.dataset.ek, v = inp.value, a = inp.selectionStart == null ? v.length : inp.selectionStart, z = inp.selectionEnd == null ? a : inp.selectionEnd;
    inp.value = v.slice(0, a) + k + v.slice(z); inp.focus({ preventScroll:true }); try{ inp.setSelectionRange(a + k.length, a + k.length); } catch(e){} if(s.t === "eqn") tidyEqn(inp, s); s.vals[+inp.dataset.v] = inp.value; inp.classList.remove("right", "wrong"); }); });
}

const lowT = raw => String(raw == null ? "" : raw).toLowerCase().replace(CLEAN_MINUS, "-").replace(/½/g, "(1/2)").replace(/⅓/g, "(1/3)").replace(/⅔/g, "(2/3)").replace(/¼/g, "(1/4)").replace(/¾/g, "(3/4)").replace(/[×·]/g, "*").replace(/÷/g, "/").replace(/\s+/g, "");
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
  if(near0(r.x, f.root)) return { ok:false, why:f.sq || `${vs(f.root)} is the square of the distance. The distance is its square root.` };
  const sl = (f.slips || []).find(z => Math.abs(z.x - r.x) <= (r.r ? 1e-6 : .5 * Math.pow(10, -r.dpW) * (r.dpW ? 1 : 0) + 1e-6)); return sl ? { ok:false, why:sl.msg } : { ok:false };
}
/* (only when there is a root to type: Sweet and Mild lengths are whole numbers) */
const numKeys = s => s.fields.some(f => f.root && !sqWhole(f.root)) ? keyRow(["√"], null, `An exact length can have a root in it. Type it with the √ key, like ${NW(RAD("52"))}.`) : "";

const segD = (X, Y, a, b) => { const w = [b[0] - a[0], b[1] - a[1]], L = w[0] * w[0] + w[1] * w[1], t = L ? clamp(((X - a[0]) * w[0] + (Y - a[1]) * w[1]) / L, 0, 1) : 0; return Math.hypot(X - a[0] - t * w[0], Y - a[1] - t * w[1]); };
/* =====================================================================
   ONE MORE KIND OF ANSWER
     eqn    the equation of a variation, any way round: y = 24/x, xy = 24
   (The moving grid is the functions family's; the form, a choice and its
   reason, is the non-linear family's. build.py reads both.)
   ===================================================================== */
/* reads an equation in x and y: { F:(x, y) => left − right, big:(x, y) => how big the sides are } or { err } */
function readV(raw){
  const t = lowT(raw).replace(/²/g, "^2").replace(/\$/g, "").replace(/\)\(/g, ")*(");
  if(!t) return { err:PARSE_MSG.empty };
  if(/∝/.test(t)) return { err:"That says how they vary. Now write the equation: an equals sign, and the number in place of k." };
  if(!t.includes("=")) return { err:/[xy]/.test(t) ? "An equation has an equals sign, with something on each side." : PARSE_MSG.eqn };
  const S = t.split("="); if(S.length !== 2 || !S[0] || !S[1]) return { err:"Write one equals sign, with something on each side." };
  if(/k/.test(t)) return { err:"Put the number in place of k." };
  if(/[^xy\d.+\-*/^()=]/.test(t)) return { err:PARSE_MSG.eqn };
  if(!/x/.test(t) || !/y/.test(t)) return { err:"It needs both x and y." };
  const P = str => { let i = 0; const at = () => str[i], fail = () => { throw 1; };
    const expr = () => { let a = term(); while(at() === "+" || at() === "-"){ const s = str[i++], b = term(), l = a; a = s === "+" ? (x, y) => l(x, y) + b(x, y) : (x, y) => l(x, y) - b(x, y); } return a; };
    const term = () => { let a = fac(); while(at() != null && /[*/xy\d(.]/.test(at())){ const s = at() === "*" || at() === "/" ? str[i++] : "*", b = fac(), l = a; a = s === "*" ? (x, y) => l(x, y) * b(x, y) : (x, y) => l(x, y) / b(x, y); } return a; };
    const fac = () => { if(at() === "-"){ i++; const a = fac(); return (x, y) => -a(x, y); } if(at() === "+"){ i++; return fac(); } const a = base(); if(at() === "^"){ i++; const e = at() === "-" ? fac() : base(); return (x, y) => Math.pow(a(x, y), e(x, y)); } return a; };
    const base = () => { const c = at(); if(c === "x"){ i++; return x => x; } if(c === "y"){ i++; return (x, y) => y; } if(c === "("){ i++; const a = expr(); if(str[i++] !== ")") fail(); return a; } const m = str.slice(i).match(/^(?:\d+\.?\d*|\.\d+)/); if(!m) fail(); i += m[0].length; const v = +m[0]; return () => v; };
    const r = expr(); if(i < str.length) fail(); return r; };
  try { const L = P(S[0]), R = P(S[1]); return { F:(x, y) => L(x, y) - R(x, y), big:(x, y) => Math.max(1e-3, Math.abs(L(x, y)), Math.abs(R(x, y))) }; } catch(e){ return { err:"I can’t read that. " + PARSE_MSG.eqn }; }
}
/* is it true for every point of y = f(x), and false for the others? */
const XSV = [.5, 1, 1.7, 2, 3, 4.4, 6, 9, 15];
const sameV = (r, f) => XSV.every(x => { const y = f(x), a = r.F(x, y), b = r.F(x, y * 1.3 + 1); return isFinite(a) && Math.abs(a) < 1e-6 * r.big(x, y) && !(Math.abs(b) < 1e-6 * r.big(x, y * 1.3 + 1)); });
const onV = (r, p) => { const a = r.F(p[0], p[1]); return isFinite(a) && Math.abs(a) < 1e-6 * r.big(p[0], p[1]); };
/* R the variation · thru a point it has to go through · slips [[f, message]] */
const VARQ = (o, R, spec) => itemOf(o, stepOf(o.cat, "eqn", Object.assign({ R, slips:[], vals:[""], why:o.why, lab:o.lab || "", keys:Math.abs(R.p) === 2 ? ["/", "²"] : ["/"], thru:null }, spec || {})));
const prettyV = raw => EQ0(String(raw).trim().replace(CLEAN_MINUS, MINUS).replace(/</g, "").replace(/\^2|²/g, "⟦2⟧").replace(/(\d+(?:\.\d+)?)\s*\/\s*(\d+(?:\.\d+)?|\(?[xy](?:⟦2⟧)?\)?)/gi, (m, a, b) => FR(a, b.replace(/[()]/g, ""))).replace(/([xy])\s*\/\s*([xy])/gi, (m, a, b) => FR(a, b)).replace(/\*/g, " × ").replace(/(^|[^a-z<="/])([xy])(?![a-z])/gi, (m, a, b) => a + (b.toLowerCase() === "x" ? X_ : Y_)).replace(/(^|[^a-z<="/])([xy])(?![a-z])/gi, (m, a, b) => a + (b.toLowerCase() === "x" ? X_ : Y_)).replace(/\s*=\s*/g, " = ").replace(/([\w>)])\s*([+−])\s*(?=[\w(<])/g, "$1 $2 ").replace(/⟦2⟧/g, "<sup>2</sup>"));
const eqnSay = s => { if(empty(s.vals[0])) return ""; const r = readV(s.vals[0]); return r.err ? "" : `That reads ${prettyV(s.vals[0])}`; };
const eqnKeys = s => keyRow(s.keys, eqnSay(s), `Any way round is right. Type / to divide.`);
function tidyEqn(inp, s){ const v = inp.value, p = inp.selectionStart, f = t => t.replace(/\^2(?!\d)/g, "²").replace(/-/g, MINUS), n = f(v); if(n !== v){ const q = f(v.slice(0, p)).length; inp.value = n; try{ inp.setSelectionRange(q, q); } catch(e){} } s.vals[0] = inp.value; const e = $("ekS"); if(e) e.innerHTML = eqnSay(s); }
function markCurve(it, s){
  const raw = s.vals[0]; if(empty(raw)) return { invalid:PARSE_MSG.empty }; const r = readV(raw); if(r.err) return { invalid:r.err };
  const { R, thru:T } = s, is = f => sameV(r, f); if(is(x => vrV(R, x))) return { ok:true, marks:[true] };
  const sl = s.slips.find(([f]) => is(f)); let msg = sl ? sl[1] : "";
  if(!msg && T){ const a = T[0], b = T[1];
    const L = [[x => a / b * x, R.p === 1 ? `${K_} is ${NW(`${Y_} ÷ ${X_}`)}, not ${NW(`${X_} ÷ ${Y_}`)}.` : `That is a direct variation. Here ${MULH} stays the same.`], [x => b / a * x, `That is a direct variation. ${R.p === -1 ? `Here ${MULH} stays the same.` : ""}`], [x => a * b / x, `That is an inverse variation. ${R.p === 1 ? `Here ${DIVH} stays the same.` : ""}`], [x => a * b * x, R.p === 1 ? `Divide: ${K_} is ${NW(`${Y_} ÷ ${X_}`)}.` : `The number is right. In an inverse variation it is divided by ${X_}.`], [x => b / a / x, R.p === -1 ? `Multiply: ${K_} is ${NW(`${X_} × ${Y_}`)}.` : `The number is right. In a direct variation it is multiplied by ${X_}.`], [x => a / b / x, `Check how you worked out ${K_}.`], [x => x + b - a, `That adds the same number every time. In a variation you multiply or divide.`]];
    const z = L.find(([f]) => is(f)); msg = z ? z[1] : onV(r, T) ? `Yours goes through ${PTH(T)}, but it isn’t ${R.p < 0 ? "an inverse" : "a direct"} variation.` : `Try ${EQ0(`${X_} = ${vs(a)}`)} in yours: ${Y_} should be ${kN(b)}.`; }
  return { ok:false, marks:[false], fix:`${msg}${msg ? " " : ""}${s.why()}` };
}
/* this family has no line that meets a curve */
const mtHTML = () => "", bindMt = () => {}, mtCount = () => {}, markMt = () => ({ ok:false }), mtSays = () => false;
/* boxes in a table. cells: values, or F(…) where there is a box; one row of boxes, or both rows */
function TABQ(o, w, xs, ys, spec){
  const fields = [], cell = v => { if(v && typeof v === "object"){ fields.push(v); return `@${fields.length - 1}@`; } return null; }, m = w && w.$ ? money : kN;
  const row = (h, L, f) => `<tr><th>${h}</th>${L.map(v => `<td>${cell(v) || f(v)}</td>`).join("")}</tr>`, h = `<table class="tq bw">${row(w ? w.xt : X_, xs, v => vs(v))}${row(w ? w.yt : Y_, ys, m)}</table>`;
  const it = NUMQ(o, fields, `${(spec || {}).pre ? spec.pre(cell) + "|" : ""}${h}`); it.wideTab = true; return it;
}
/* =====================================================================
   THE WORDS THAT GO WITH THE TOOL'S STORIES. The stories, their numbers
   and their questions are in the tool (T4W, T4N). Here: what k is in each
   one, and sentences with a box for a number.
   ===================================================================== */
/* K: before and after the box for k · U: the same for y at another x · R: what k means · W: what it doesn't mean */
const KSAY = {
  paint:{ K:["One painter alone takes", "hours"], U:x => [`${x} painters would take`, "hours"], R:"the hours one painter alone would take", W:["the hours each painter works", "how many painters there are"] },
  cover:{ K:["Each litre covers", "m²"], U:x => [`${x} litres cover`, "m²"], R:"the area one litre covers", W:["the litres each square metre needs", "the area of the whole wall"] },
  tap:{ K:["One tap alone takes", "hours"], U:x => [`${x} taps would take`, "hours"], R:"the hours one tap alone would take", W:["the hours each tap runs", "how many taps there are"] },
  pay:{ K:["Each hour pays $", ""], U:x => [`${x} hours pay $`, ""], R:"the pay for one hour", W:["the hours for one dollar", "the pay for one week"] },
  hen:{ K:["One hen would have feed for", "days"], U:x => [`${x} hens would have feed for`, "days"], R:"the days the bag would last one hen", W:["how many hens there are", "how much one hen eats in a day"] },
  volt:{ K:["Each amp needs", "volts"], U:x => [`${x} amps need`, "volts"], R:"the volts for one amp", W:["the amps for one volt", "the volts when there is no current"] },
  train:{ K:["The trip is", "km long"], U:x => [`At ${x} km/h it takes`, "hours"], R:"the length of the trip in kilometres", W:["the kilometres it goes in one hour", "the hours for one kilometre"] },
  cook:{ K:["One serve needs", "g"], U:x => [`${x} serves need`, "g"], R:"the grams of flour in one serve", W:["the serves you get from 1 gram", "the grams of flour in the bag"] },
  prize:{ K:["The whole prize is $", ""], U:x => [`With ${x} winners, each one gets $`, ""], R:"the whole prize", W:["what one winner gets", "how many winners there are"] },
  gear:{ K:["The front gear has", "teeth"], U:x => [`A back gear with ${x} teeth turns`, "times"], R:"the teeth on the front gear", W:["the teeth on the back gear", "how many gears the bike has"] },
  map:{ K:["Each centimetre stands for", "km"], U:x => [`${x} cm stands for`, "km"], R:"the kilometres that 1 cm stands for", W:["the centimetres for 1 km", "how wide the map is"] },
  step:{ K:["In one minute you take", "steps"], U:x => [`In ${x} minutes you take`, "steps"], R:"the steps in one minute", W:["the minutes for one step", "the steps in one hour"] }
};
/* short names for the two amounts, for "winners × amount each" */
const NMW = { cover:["litres", "area"], prize:["winners", "amount each"], gear:["back teeth", "turns"], map:["cm on the map", "km on the ground"], train:["speed", "time"], hen:["hens", "days"], step:["minutes", "steps"] };
const nmX = w => NMW[w.id] ? NMW[w.id][0] : lc1(w.xt.replace(/ \(.*/, "")), nmY = w => NMW[w.id] ? NMW[w.id][1] : lc1(w.yt.replace(/ \(.*/, ""));
/* names that take "is", for "the number of teeth is doubled" */
const ONEN = { gear:{ xn:"number of teeth on the back gear", yn:"number of turns" }, pay:{ xn:"number of hours" } };
/* the two amounts as a sentence names them, "The time varies inversely as the number of painters": the tool's own names */
const SNW = w => w.sn || [w.yn, w.xn], theS = s => /^the /i.test(s) ? s : `the ${s}`;
/* a job that changes part way: [who, the job, how many, hours, hours done, how many stop] */
const LEAVE = [["painters", "paint a hall", 6, 8, 2, 2], ["painters", "paint a hall", 8, 6, 3, 2], ["people", "pick a paddock of pumpkins", 10, 6, 2, 2], ["people", "clean up a beach", 12, 4, 1, 3], ["people", "plant a row of trees", 6, 10, 4, 3], ["machines", "print a set of books", 5, 12, 4, 1], ["volunteers", "sort a truck of food", 10, 4, 1, 4], ["students", "paint a mural", 6, 8, 3, 1], ["machines", "pack the orders", 8, 5, 2, 2]];
const leaveW = ([who, job, p, h, t, g]) => { const m = who === "machines", tot = p * h, left = tot - p * t, q = p - g; return { who, p, h, t, g, tot, left, q, ans:left / q, say:`${p} ${who} would take ${h} hours to ${job}. After ${t} ${t === 1 ? "hour" : "hours"}, ${g} of them ${m ? (g === 1 ? "breaks down" : "break down") : g === 1 ? "leaves" : "leave"}. How much longer ${m ? "does the job take" : "do the others need"}?` }; };
const stW = (ok, i) => { const L = T4W.flatMap(z => z.N.map((n, j) => [z, n, j])).filter(([z, n]) => !ok || ok(z, n, whichOf(z.id, n))); if(!L.length) return null; const ids = [...new Set(L.map(z => z[0].id))], id = pick(ids), [z, n] = pick(L.filter(q => q[0].id === id)); return Object.assign({}, whichOf(z.id, n), ONEN[z.id] || {}); };
const unitW = (w, o) => { const u = KSAY[w.id].U(1); return Object.assign(w.$ ? {} : {}, o || {}); };
/* the working for a story: 3 × 8 = 24, then 24 ÷ 4 = 6 */
const kWork = w => w.inv ? NW(`${vs(w.x0)} × ${vs(w.y0)} = ${vs(w.k)}`) : NW(`${vs(w.y0)} ÷ ${vs(w.x0)} = ${vs(w.k)}`), uWork = w => w.inv ? NW(`${vs(w.k)} ÷ ${vs(w.x1)} = ${vs(w.y1)}`) : NW(`${vs(w.k)} × ${vs(w.x1)} = ${vs(w.y1)}`);
const whyKd = w => w.inv ? `The product stays the same, so this is inverse variation.` : `${cap(w.yn)} ÷ ${w.xn} stays the same, so this is direct variation.`;

/* one-line stories to sort: [words, why] */
const LINES = {
  dir:[["The mass of mandarins you buy, and the cost at $4 a kilogram", "twice the mass, twice the cost"], ["How long a tap runs at a steady rate, and the water that comes out", "twice the time, twice the water"], ["The number of identical books in a pile, and the height of the pile", "twice the books, twice the height"], ["A distance on a map, and the real distance", "twice as far on the map, twice as far on the ground"], ["Hours worked at $25 an hour, and the pay", "twice the hours, twice the pay"], ["The side of a square, and its perimeter", "the perimeter is always 4 times the side"], ["The diameter of a circle, and its circumference", "the circumference is always π times the diameter"]],
  inv:[["The speed of a car, and the time it takes to go 100 km", "speed × time is always 100"], ["The number of people sharing a 2 kg cake equally, and the size of each piece", "people × size is always 2 kg"], ["The length and the width of a rectangle with an area of 36 m²", "length × width is always 36"], ["The number of taps filling a pool at the same rate, and the time it takes", "twice the taps, half the time"], ["The number of equal parts a ribbon is cut into, and the length of each part", "parts × length is always the whole ribbon"], ["The number of friends sharing a $1200 holiday house equally, and what each one pays", "friends × payment is always $1200"]],
  no:[["The distance of a taxi ride, and its cost with $6 to start", "0 km doesn’t cost $0"], ["Your age, and the age of a cousin who is 5 years older", "the cousin is always 5 more, not a number of times as old"], ["How long a candle has burned, and its height", "it goes down by the same amount every hour, and it gets to 0"], ["The number of singers, and how long the song takes", "more singers don’t change the time"], ["The side of a square, and its area", "twice the side gives 4 times the area"], ["The length and the width of a rectangle with a perimeter of 36 m", "they add up to 18: it is the sum that stays the same, not the product"], ["A temperature in °C, and the same temperature in °F", "0 °C is 32 °F, not 0 °F"]]
};
/* small graphs to choose from */
const MGV = { dir:{ nm:"A straight line up from (0, 0)", f:x => .92 * x, a:0, b:10 }, start:{ nm:"A straight line up that doesn’t start at (0, 0)", f:x => 3.6 + .56 * x, a:0, b:10 }, inv:{ nm:"A curve that goes down and gets closer and closer to each axis", f:x => 9 / x, a:.95, b:10 }, down:{ nm:"A straight line down to the horizontal axis", f:x => 9 - x, a:0, b:9 }, up:{ nm:"A curve from (0, 0) that gets steeper", f:x => .092 * x * x, a:0, b:10 }, flat:{ nm:"A level line", f:() => 5, a:0, b:10 } };
const mgV = t => GOPT(SG.miniGraph({ win:[10.6, 10], lines:[{ f:MGV[t].f, a:MGV[t].a, b:MGV[t].b, c:"#334155" }] }), MGV[t].nm);
/* someone's working, and what went wrong with it */
const MISV = (cat, key, q, lines, right, wr, why, o) => MC(Object.assign({ cat, key:"mis" + key, q:`${q}<span class="claim work">${lines.map(l => `<span class="cl">${l}</span>`).join("")}</span>What went wrong?`, opts:[right].concat(wr.map(z => z[0])), whys:[null].concat(wr.map(z => z[1])), why }, o || {}));
/* =====================================================================
   DIRECT, INVERSE OR NEITHER? — double one and see what happens to the
   other; test every pair; read the graph; say what stays the same and what
   it means. The trap all the way through: "one goes up and the other goes
   down" is not enough, and neither is one pair of numbers.
   ===================================================================== */
const TIMESW = { 2:["doubles", "halves"], .5:["halves", "doubles"] };

/* two of a kind on one paper: the second one is the other kind */
const lastV = {}, turnV = (k, v) => lastV[k] !== v, setV = (k, v) => { lastV[k] = v; };

/* ---------- change one: what happens to the other? ---------- */
function kdDouble(level){
  const w = stW(z => (level !== "sweet" || !["volt", "gear"].includes(z.id)) && turnV("d", !z.inv)), dir = !w.inv, m = level === "medium" ? pick([3, 5, 10]) : level === "spicy" ? pick([.5, 1.5, 4].filter(m => !w.dots || Number.isInteger(w.x0 * m))) : 2, T = TIMESW[m], X = `The ${w.xn}`, Y = `the ${w.yn}`;
  const why0 = `Think of the numbers: ${w.say.replace(/\. .*$/, ".")} ${dir ? w.m : w.m}`, same = "It does change. " + w.m;
  const r1 = T ? rowKeep(`${X} ${T[0]}. So ${Y}`, dir ? "u" : "d", [["u", T[0], dir ? null : w.m], ["d", T[1], dir ? w.m : null], ["s", "stays the same", same]]) : rowKeep(`${X} is multiplied by ${vs(m)}. So ${Y} is`, dir ? "u" : "d", [["u", `multiplied by ${vs(m)}`, dir ? null : w.m], ["d", `divided by ${vs(m)}`, dir ? w.m : null], ["s", dir ? `${vs(m)} more` : `${vs(m)} less`, `Try it with the numbers: ${dir ? `${w.y(w.y0)} for ${w.X(w.x0)}` : `${w.X(w.x0)}, ${w.y(w.y0)}`}. It is multiplying, not adding.`]]);
  const nx = r6(w.x0 * m), ny = r6(dir ? w.y0 * m : w.y0 / m); setV("d", dir);
  return FORMQ(whichQ(w, { cat:"kd-double", key:w.id, start:"fact", stop:"w", q:w.say, why:() => `${NW(`${vs(w.x0)} ${m < 1 ? `÷ ${1 / m}` : `× ${vs(m)}`} = ${vs(nx)}`)}, and ${NW(`${vs(w.y0)} ${(m < 1) === dir ? `÷ ${vs(m < 1 ? 1 / m : m)}` : `× ${vs(m < 1 ? 1 / m : m)}`} ${isR2(ny) ? "=" : "≈"} ${vs(ny, 2)}`)}. ${dir ? `Both change by the same multiplier: that is direct variation.` : `One is multiplied and the other is divided by the same number: that is inverse variation.`}`, only2:["fact", "w", "kk"] }), [r1, kindRow(dir ? "dir" : "inv", dir ? "In a direct variation, both are multiplied by the same number." : "In an inverse variation, one is multiplied and the other is divided by the same number.", level === "sweet")]);
}

/* ---------- a table to test ---------- */
const genXS = [[1, 2, 4], [2, 3, 6], [2, 4, 8], [3, 4, 6], [2, 5, 10], [1, 3, 6], [4, 5, 10], [3, 6, 12], [2, 3, 4, 6], [1, 2, 3, 6], [2, 4, 5, 10]];
/* a table with no story. t: dir, inv, or one of the near misses */
function genT(t){
  const xs = pick(t === "inv" || t === "sum" || t === "two" ? genXS.filter(z => z.length > 3 || t !== "two") : genXS), L = xs.reduce((a, b) => a * b / gcdN(a, b), 1), mx = Math.max(...xs), mn = Math.min(...xs);
  if(t === "dir"){ const k = pick([3, 4, 5, 6, 1.5, 2.5]); return { kd:"dir", k, xs, ys:xs.map(x => r6(k * x)) }; }
  if(t === "inv"){ const k = L * pick(L > 40 ? [1] : L > 20 ? [1, 2] : [2, 3, 4]); return { kd:"inv", k, xs, ys:xs.map(x => k / x) }; }
  if(t === "start"){ const m = pick([2, 3, 4]), c = pick([2, 3, 4, 6].filter(c => c !== m)); return { kd:"no", t, xs, ys:xs.map(x => m * x + c), ws:`${Y_} goes up by the same amount each time ${X_} goes up by 1. But at ${EQ0(`${X_} = 0`)} it would be ${c}, not 0.` }; }
  if(t === "add"){ const c = pick([3, 4, 5, 7]); return { kd:"no", t, xs, ys:xs.map(x => x + c), ws:`${Y_} is always ${c} more than ${X_}. Adding the same number is not the same as multiplying.` }; }
  if(t === "sum"){ const s = mx + pick([2, 3, 4, 6]); return { kd:"no", t, xs, ys:xs.map(x => s - x), ws:`${EQ0(`${X_} + ${Y_}`)} is always ${s}: the sum stays the same, not the product.` }; }
  if(t === "sq"){ const k = pick([1, 2, 3]); return { kd:"no", t, k, xs, ys:xs.map(x => k * x * x), ws:`${DIVH} changes. Twice ${X_} makes ${Y_} 4 times as big, not twice as big.` }; }
  if(t === "two"){ const k = L * pick(L > 20 ? [1, 2] : [2, 3, 4]), ys = xs.map(x => k / x), i = xs.length - 1; ys[i] = ys[i] - pick([1, 2].filter(d => ys[i] - d > 0)) || ys[i] + 1; return { kd:"no", t, xs, ys, ws:`${wordN(i).replace(/^./, m => m.toUpperCase())} of the products are ${vs(k)}. The last one isn’t. One pair that doesn’t fit is enough.` }; }
}
const testWhy = (xs, ys, kd) => `${DIVH}: ${xs.map((x, i) => q2V(ys[i] / x)).join(", ")}. ${MULH}: ${xs.map((x, i) => q2V(ys[i] * x)).join(", ")}.`;
const T4L = { sweet:["fruit", "pump", "cake", "walk"], mild:["taxi", "age", "candle", "song", "fruit", "pump", "cake", "walk"], medium:["sq", "med", "candle", "age"] };
function kdTable(level){
  if(level === "spicy" || level === "medium" && Math.random() < .6){
    const t = pick(level === "medium" ? ["dir", "inv", "start", "sum", "add"] : ["dir", "inv", "sq", "two", "two", "sum", "start"]), G = genT(t);
    return agree(FORMQ({ cat:"kd-table", key:"g" + t, calc:true, q:`Test every pair in this table.`, pic:tabV(null, G.xs, G.ys), pic2:() => tabV(null, G.xs, G.ys, { div:true, mul:true }), why:() => `${testWhy(G.xs, G.ys)} ${G.kd === "no" ? G.ws : `So ${G.kd === "dir" ? DIVH : MULH} stays the same, and it is ${KDN[G.kd]}: ${vrH(VR(G.kd === "dir" ? 1 : -1, G.k))}.`}` }, [testRow(G.kd, "Work out both for every pair."), kindRow(G.kd)]));
  }
  const L0 = T4L[level].filter(z => turnV("t", T4N.find(q => q.id === z).kd)), id = pick(L0.length ? L0 : T4L[level]), w = T4N.find(z => z.id === id), ys = w.xs.map(w.v), two = level === "sweet"; setV("t", w.kd);
  const r1 = testRow(w.kd, "Work out both for every pair."); if(two) r1.opts = r1.opts.slice(0, 2);
  return agree(FORMQ(testQ(w, { cat:"kd-table", key:w.id, start:"pts", stop:"dbl", calc:true, q:w.say, pic:tabV(w, w.xs, ys), pic2:() => tabV(w, w.xs, ys, { div:true, mul:true }), same:false, why:() => `${testWhy(w.xs, ys)} ${w.kd === "no" ? w.why : `So it is ${KDN[w.kd]}, and ${vrH(VR(w.kd === "dir" ? 1 : -1, w.k))}.`}` }), [r1, kindRow(w.kd, null, two)]));
}

/* ---------- stories to sort ---------- */
function kdSort(level){
  const n = { sweet:[3, 2, 0], mild:[2, 1, 2], medium:[1, 2, 2], spicy:[1, 2, 2] }[level], hard = level === "medium" || level === "spicy", P = { dir:hard ? LINES.dir.slice(2) : LINES.dir.slice(0, 6), inv:hard ? LINES.inv : LINES.inv.filter((z, i) => i !== 4), no:level === "mild" ? LINES.no.slice(0, 4) : LINES.no.slice(1) };
  if(level === "sweet" && Math.random() < .5){ n[0] = 2; n[1] = 3; }
  const R = ["dir", "inv", "no"].flatMap((k, i) => shuffle(P[k]).slice(0, n[i]).map(z => [z[0], k, z[1]]));
  if(hard) { const sq = [LINES.no[4], LINES.no[5]], has = R.filter(z => z[1] === "no"); if(!has.some(z => sq.some(q => q[0] === z[0]))) R[R.indexOf(has[0])] = [pick(sq)].map(z => [z[0], "no", z[1]])[0]; }
  const tell = R.filter(z => z[1] === (level === "sweet" ? "inv" : "no"));
  return SORTQ({ cat:"kd-sort", key:"sort", q:level === "sweet" ? "Each line has two amounts. Do they vary directly or inversely?" : "Each line has two amounts. Do they vary directly, inversely, or neither?", nudge:"Double the first one. What happens to the second?", why:() => tell.map(z => `${z[0]}: ${z[2]}.`).join(" ") }, R.map(z => [z[0], z[1]]), level === "sweet" ? [["dir", "Direct"], ["inv", "Inverse"]] : [["dir", "Direct"], ["inv", "Inverse"], ["no", "Neither"]]);
}

/* ---------- which graph shows the story? ---------- */
function kdGraph(level){
  const bad = level === "medium" || level === "spicy", kd = level === "sweet" ? pick(["dir", "inv"]) : pick(["dir", "inv", "inv", "no"]);
  if(kd === "no"){
    const Z = { taxi:["start", "That one starts at $0. This taxi costs $6 before it goes anywhere."], candle:["down", "A candle gets shorter by the same amount every hour."], song:["flat", "More singers don’t change how long the song takes."], sq:["up", "Twice the side gives 4 times the area, so the graph gets steeper."] }, id = pick(bad ? ["candle", "sq", "song"] : ["taxi", "candle", "song"]), w = T4N.find(z => z.id === id), ok = Z[id][0], wr = shuffle(["dir", "inv", "start", "down", "up", "flat"].filter(z => z !== ok)).sort((a, b) => (({ taxi:["dir"], candle:["inv"], song:["dir", "inv"], sq:["dir", "start"] })[id].includes(b) ? 1 : 0) - (({ taxi:["dir"], candle:["inv"], song:["dir", "inv"], sq:["dir", "start"] })[id].includes(a) ? 1 : 0)).slice(0, 3);
    const yy = { dir:id === "taxi" ? Z.taxi[1] : `That is direct variation: 0 of one gives 0 of the other, and ${DIVH} stays the same.`, inv:id === "candle" ? `That curve never gets to 0. This candle burns right down.` : `That one goes down.`, start:"That one goes up by the same amount each time, from a start that isn’t 0.", down:"That one goes down.", up:"That one gets steeper and steeper.", flat:"That one never changes." };
    return MC(testQ(w, { cat:"kd-graph", key:w.id, gph:true, after:true, q:`${w.say} Which graph shows it? ${axW(w)}`, opts:[ok].concat(wr).map(mgV), whys:[null].concat(wr.map(z => yy[z])), why:() => `${w.why} It is neither direct nor inverse.`, only2:["pts", "is"] }));
  }
  const w = stW(z => !!z.inv === (kd === "inv") && !["volt", "gear", "map"].includes(z.id)), wr = kd === "dir" ? ["inv", "start", pick(["up", "flat"])] : ["down", "dir", pick(["flat", "start"])];
  const yy = kd === "dir" ? { inv:`That one goes down. ${w.m}`, start:`That one doesn’t start at (0, 0). When the ${w.xn} is 0, the ${w.yn} is 0.`, up:`That one gets steeper, so ${DIVH} doesn’t stay the same.`, flat:`That one never changes. ${w.m}` } : { down:`That straight line gets to 0. Here the product stays the same, and 0 times anything is 0.`, dir:`That one goes up. ${w.m}`, flat:`That one never changes. ${w.m}`, start:`That one goes up. ${w.m}` };
  return MC(whichQ(w, { cat:"kd-graph", key:w.id, gph:true, after:true, q:`${w.say} Which graph shows it? ${axW(w)}`, opts:[kd].concat(wr).map(mgV), whys:[null].concat(wr.map(z => yy[z])), why:() => kd === "dir" ? `This is direct variation, so the graph is a straight line from ${PTH([0, 0])}.` : `This is inverse variation. The product is always ${vs(w.k)}, so the curve gets closer and closer to each axis and never touches it.`, only2:["fact", "kk"] }));
}

/* ---------- read it from its graph ---------- */
function kdRead(level){
  const t = pick({ sweet:["dir", "inv"], mild:["dir", "inv", "start", "down"], medium:["inv", "start", "down", "sq"], spicy:["inv", "exp", "exp", "downP", "sq"] }[level]);
  const Z = { dir:() => { const [k, P] = pick([[2, [2, 5]], [1.5, [2, 6]], [3, [1, 3]], [2.5, [2, 4]], [.5, [4, 10]]]); return { kd:"dir", k, f:x => k * x, P }; },
    inv:() => { const [k, P] = pick(level === "spicy" ? [[24, [3, 4, 8]], [36, [4, 6, 9]], [12, [2, 3, 6]]] : [[12, [2, 6]], [24, [3, 8]], [18, [2, 6]], [20, [4, 5]], [30, [5, 6]], [36, [4, 9]]]); return { kd:"inv", k, f:x => k / x, P }; },
    start:() => { const [m, c, P] = pick([[1, 3, [3, 6]], [2, 2, [1, 4]], [.5, 4, [4, 8]], [1, 5, [1, 5]]]); return { kd:"no", f:x => m * x + c, P, ws:`It is a straight line, but it starts at ${c} on the ${yAx}, not at 0.` }; },
    down:() => { const [s, m, P] = pick([[12, 1, [3, 6]], [10, 1, [2, 6]], [12, 2, [1, 4]]]); return { kd:"no", f:x => s - m * x, P, ws:`It goes down, but in a straight line, and it reaches the ${xAx}.` }; },
    sq:() => { const [k, P] = pick([[1, [1, 3]], [.5, [2, 4]], [.25, [2, 6]]]); return { kd:"no", f:x => k * x * x, P, ws:`It starts at ${PTH([0, 0])}, but it isn’t straight.` }; },
    exp:() => { const c = pick([24, 16]); return { kd:"no", f:x => c * Math.pow(.5, x), P:[1, 2, 3], ws:`It looks like an inverse variation, and the first two products are both ${c / 2}. The third is ${3 * c / 8}. This curve halves every time instead.` }; },
    downP:() => { const [s, a, b, c] = pick([[10, 4, 6, 8], [9, 3, 6, 8], [12, 5, 7, 10], [12, 4, 8, 10]]); return { kd:"no", f:x => s - x, P:[a, b, c], ws:`The first two products are both ${a * b}. The third is ${c * (s - c)}. One that doesn’t fit is enough, and the graph is a straight line.` }; } }[t]();
  const P = Z.P.map(x => [x, r6(Z.f(x))]), mx = Math.max(...Z.P), Y = Math.max(...P.map(p => p[1]), t === "start" || t === "down" || t === "downP" ? Z.f(0) : 0), pl = plV(null, mx * 1.35, Y * 1.2), c = "#334155", pic = k => picV(pl, [{ fn:Z.f, c:k ? COLV[Z.kd] : c, sw:3 }].concat(P.map(p => PTV(p, k ? COLV[Z.kd] : FCOL.ink, { at:!["dir", "start", "sq"].includes(t) ? null : p[1] < Y * .16 ? "l" : "b" }))), "A graph with some of its points marked");
  const V = P.map(p => q2V(p[1] / p[0])).join(", "), M = P.map(p => q2V(p[1] * p[0])).join(", "), say = `${DIVH}: ${V}. ${MULH}: ${M}.`, two = level === "sweet", r1 = testRow(Z.kd, "Work them out at each marked point.", "The same at every marked point"); if(two) r1.opts = r1.opts.slice(0, 2);
  return agree(FORMQ({ cat:"kd-read", key:"rd" + t, calc:true, q:`Is this graph ${two ? "direct variation or inverse variation" : "direct variation, inverse variation, or neither"}? Test the marked points.`, pic:pic(0), pic2:() => pic(1), why:() => `${say} ${Z.kd === "no" ? Z.ws : Z.kd === "dir" ? `It is a straight line from ${PTH([0, 0])}, and ${vrH(DIRV(Z.k))}.` : `The curve is ${vrH(INVV(Z.k))}: it gets closer and closer to each axis and never touches it.`}` }, [r1, kindRow(Z.kd, null, two)]));
}

/* ---------- what stays the same, and what it means ---------- */
function kdConst(level){
  const w = stW(z => level === "sweet" ? !["volt", "gear", "map"].includes(z.id) : true), S_ = KSAY[w.id], inv = !!w.inv, xn = nmX(w), yn = nmY(w), a = `${yn} ÷ ${xn}`, b = `${xn} × ${yn}`;
  const rows = [rowKeep("What stays the same?", inv ? "b" : "a", [["a", cap(a), inv ? `That is for direct variation. ${w.m}` : null], ["b", cap(b), inv ? null : `That is for inverse variation. ${w.m}`]]),
    rowNum("It is always", w.k, { w:"wide", al:"It is always", pre:w.$ && inv ? "$" : "", slips:slipL(w.k, [[inv ? w.y0 / w.x0 : w.x0 * w.y0, inv ? "In an inverse variation it is the product that stays the same." : "In a direct variation it is the quotient that stays the same."], [inv ? w.x0 / w.y0 : w.x0 / w.y0, inv ? "In an inverse variation it is the product that stays the same." : `That is upside down: ${a}.`], [w.x0 + w.y0, "Multiply or divide. Adding doesn’t stay the same."]]) }),
    rowPick("What it means here", [[S_.R]].concat(S_.W.map(z => [z, `${w.km(w.k)}`])))];
  return FORMQ(whichQ(w, { cat:"kd-const", key:w.id, start:"fact", stop:"w", calc:true, q:w.say, why:() => `${kWork(w)}. ${w.km(w.k)}`, only2:["fact", "w", "kk"] }), rows);
}

/* ---------- the story, said in words: NESA's sentences ---------- */
function kdSay(level){
  const w = stW(z => (level !== "sweet" || !["volt", "gear", "map"].includes(z.id)) && turnV("s", !z.inv)), p = w.inv ? -1 : 1, [sy, sx] = SNW(w).map(theS), S1 = (a, h, b) => `${cap(a)} ${h} ${b}`; setV("s", !w.inv);
  const why = () => `${w.m} ${kWork(w)}, and that stays the same${w.inv ? " when you multiply" : " when you divide"}. So ${S1(sy, SAYW[p][0], sx).replace(/^The/, "the")}.`;
  if(level === "sweet"){
    const i = rnd(0, 1); return MC(whichQ(w, { cat:"kd-say", key:w.id, start:"fact", stop:"w", q:`${w.say} Which sentence is true?`, opts:[S1(sy, SAYW[p][i], sx), S1(sy, SAYW[-p][i], sx), `${cap(sy)} doesn’t depend on ${sx}`], whys:[null, `${w.m} Double one. What happens to the other?`, w.m], why, only2:["fact", "w", "kk"] }));
  }
  /* true or false: the same thing said in different ways, and at Spicy the other way round */
  const T = [[S1(sy, pick(SAYW[p].slice(0, 2)), sx), "t"], [S1(sy, SAYW[p][2], sx), "t"]], N = [[S1(sy, pick(SAYW[-p].slice(0, 2)), sx), "f"], [S1(sy, SAYW[-p][2], sx), "f"]], back = [[S1(sx, pick(SAYW[p]), sy), "t"], [S1(sx, pick(SAYW[-p]), sy), "f"]];
  const R = level === "spicy" ? T.concat(N, [pick(back)]) : T.concat(N, [pick([[S1(sy, SAYW[p].slice(0, 2).find(h => !T[0][0].includes(h)), sx), "t"], [S1(sy, SAYW[-p].slice(0, 2).find(h => !N[0][0].includes(h)), sx), "f"]])]);
  return SORTQ(whichQ(w, { cat:"kd-say", key:w.id, start:"fact", stop:"w", q:`${w.say} Which of these sentences are true?`, nudge:"Double one. What happens to the other?", why:() => `${why()} ${level === "spicy" ? "It works the other way round as well." : p === 1 ? "“Varies directly as”, “is directly proportional to” and “is proportional to” all mean the same thing." : "“Varies inversely as”, “is inversely proportional to” and “is proportional to the reciprocal of” all mean the same thing."}`, only2:["fact", "w", "kk"] }), R, [["t", "True"], ["f", "False"]]);
}

/* ---------- words and symbols ---------- */
function kdWords(level){
  if(level === "sweet" || level === "mild"){
    const p = pick([1, -1]), sym = level === "mild" && Math.random() < .3, s = sym ? `“${propH(p)}”` : `“${Y_} ${level === "mild" ? pick(SAYW[p].slice(1)) : sayW(p, level)} ${X_}”`, all = { 1:vrG(1), "-1":vrG(-1), a:EQ0(`${Y_} = ${X_} + ${K_}`), b:EQ0(`${Y_} = ${K_} − ${X_}`) };
    const W = p === 1 ? [["-1", `There ${MULH} is always ${K_}: that is inverse variation.`], ["a", `That adds ${K_} every time. Twice ${X_} doesn’t give twice ${Y_}.`], ["b", `That goes down in a straight line.`]] : [["1", `There ${DIVH} is always ${K_}: that is direct variation.`], ["b", `That goes down, but in a straight line. ${MULH} doesn’t stay the same.`], ["a", `That one goes up.`]];
    return MC({ cat:"kd-words", key:"wd" + p, two:true, q:`Which equation says that ${s}? ${K_} is the <b>constant of variation</b>: a number that stays the same.`, opts:[all[p]].concat(W.map(z => all[z[0]])), whys:[null].concat(W.map(z => z[1])), why:() => p === 1 ? `${NW(`${Y_} ÷ ${X_} = ${K_}`)} says the same as ${vrG(1)}. ${sym ? "" : `In symbols: ${propH(1)}.`}` : `${s.includes("reciprocal") ? `The reciprocal of ${X_} is ${EQ0(FR("1", X_))}, and ${K_} times that is ${EQ0(FR(K_, X_))}. ` : ""}${NW(`${X_} × ${Y_} = ${K_}`)} says the same as ${vrG(-1)}. ${sym ? "" : `In symbols: ${propH(-1)}.`}` });
  }
  const A = { 1:SAYW[1].slice(0, 2).map(h => `${Y_} ${h}\u00a0${X_}`).concat([propH(1), `${DIVH} is always the same`, `Double ${X_}, and ${Y_} doubles, every time`]), "-1":SAYW[-1].slice(0, 2).map(h => `${Y_} ${h}\u00a0${X_}`).concat([propH(-1), `${MULH} is always the same`, `Double ${X_}, and ${Y_} halves, every time`]), n:[`${Y_} goes up when ${X_} goes up`, `${Y_} goes down when ${X_} goes up`, `${Y_} is always 3 more than ${X_}`, `${EQ0(`${X_} + ${Y_}`)} is always the same`] };
  const R = [[`${Y_} ${SAYW[1][2]}\u00a0${X_}`, "1"], [`${Y_} ${SAYW[-1][2]}\u00a0${X_}`, "-1"]], sp = level === "spicy", add = (k, n) => shuffle(A[k]).slice(0, n).forEach(h => R.push([h, k])); if(sp){ add("1", 1); add("-1", 1); add("n", 2); } else { const a = rnd(1, 2); add("1", a); add("-1", 3 - a); }
  return SORTQ({ cat:"kd-words", key:"wds", q:`Which equation goes with each one? ${K_} is the constant of variation.${sp ? " Choose “Neither” if the words don’t give you one of them." : ""}`, nudge:`Try ${NW(`${K_} = 12`)}, with ${EQ0(`${X_} = 1`)} and then ${EQ0(`${X_} = 2`)}.`, why:() => `“Proportional to ${X_}” is ${K_} times ${X_}. “Proportional to the reciprocal of ${X_}” is ${K_} times ${EQ0(FR("1", X_))}, which is the same as ${K_} divided by ${X_}.${sp ? " “Goes up” and “goes down” don’t say enough: the multiplying has to match." : ""}` }, R, [["1", vrG(1)], ["-1", vrG(-1)]].concat(sp ? [["n", "Neither"]] : []));
}

/* ---------- one value is wrong ---------- */
function kdOdd(level){
  const kd = pick(["dir", "inv", "inv"]), G = tryQ(() => { const g = genT(kd); return g; }, g => g.xs.length > 3 && g.ys.every(v => Number.isInteger(v * 2)) && Math.max(...g.ys) < 100, 400), i = rnd(0, G.xs.length - 1), good = G.ys[i], ys = G.ys.slice();
  const near = [i && i < G.ys.length - 1 ? (G.ys[i - 1] + G.ys[i + 1]) / 2 : null, good + 1, good - 1, good + 2, good - 2].filter(v => v != null && v > 0 && Math.abs(v - good) > .4 && Number.isInteger(v * 2) && !G.ys.includes(v)); ys[i] = pick(near); const k = G.k;
  return FORMQ({ cat:"kd-odd", key:"odd" + kd, calc:true, q:`${Y_} ${sayW(kd === "dir" ? 1 : -1, level)} ${X_}. One value of ${Y_} in this table is wrong. Which one, and what should it be?`, pic:tabV(null, G.xs, ys), pic2:() => tabV(null, G.xs, G.ys, kd === "dir" ? { div:true } : { mul:true }), why:() => `${kd === "dir" ? DIVH : MULH} is ${vs(k)} in all the other columns. So at ${EQ0(`${X_} = ${G.xs[i]}`)}, ${kd === "dir" ? NW(`${Y_} = ${vs(k)} × ${G.xs[i]} = ${vs(good)}`) : NW(`${Y_} = ${vs(k)} ÷ ${G.xs[i]} = ${vs(good)}`)}.` },
    [rowKeep("The wrong one is at", "abcdef"[i], G.xs.map((x, j) => ["abcdef"[j], EQ0(`${X_} = ${x}`), j === i ? null : `The one at ${EQ0(`${X_} = ${x}`)} fits.`])), rowNum(`${Y_} should be`, good, { w:"co", al:"y should be", slips:slipL(good, [[ys[i], "That is the value that is there already."], [kd === "dir" ? k / G.xs[i] : k * G.xs[i], kd === "dir" ? "In a direct variation, multiply by the number that stays the same." : "In an inverse variation, divide by x."]]) })]);
}

/* ---------- true or false ---------- */
const TFV = [
  [`If ${Y_} varies directly as ${X_}, then doubling ${X_} doubles ${Y_}`, 1], [`If ${Y_} is proportional to the reciprocal of ${X_}, then doubling ${X_} halves ${Y_}`, 1], [`“Varies directly as” and “is proportional to” mean the same thing`, 1], [`Indirect variation is another name for inverse variation`, 1], [`The graph of a direct variation goes through ${PTH([0, 0])}`, 1], [`In an inverse variation, ${MULH} is always the same`, 1], [`In an inverse variation, ${X_} can’t be 0`, 1], [`If ${propH(-1)}, then halving ${X_} doubles ${Y_}`, 1], [`In ${vrG(1)}, the constant of variation is the gradient of the graph`, 1], [`In both kinds, the constant of variation is the value of ${Y_} when ${EQ0(`${X_} = 1`)}`, 1],
  [`If ${Y_} goes up when ${X_} goes up, it has to be direct variation`, 0, "A taxi with a start fee goes up too, but twice as far doesn’t cost twice as much."], [`If ${Y_} goes down when ${X_} goes up, it has to be inverse variation`, 0, "A burning candle gets shorter by the same amount every hour. Its graph is a straight line that reaches 0."], [`“${Y_} is proportional to the reciprocal of ${X_}” means ${vrG(1)}`, 0, `The reciprocal of ${X_} is ${EQ0(FR("1", X_))}, so it means ${vrG(-1)}.`], [`In ${vrG(-1)}, the constant of variation is ${X_}`, 0, `The constant is ${K_}. ${X_} is the one that changes.`], [`Every straight line is the graph of a direct variation`, 0, `Only the straight lines through ${PTH([0, 0])} are.`], [`If ${propH(1)}, then adding 2 to ${X_} adds 2 to ${Y_}`, 0, `In ${propH(1)}, adding 2 to ${X_} adds ${NW(`2 × ${K_}`)} to ${Y_}.`], [`The graph of an inverse variation reaches the ${xAx} if you go far enough`, 0, `An inverse variation never reaches the ${xAx}: ${Y_} would be 0, and so would the product.`], [`The graph of an inverse variation is a straight line that goes down`, 0, `An inverse variation is a curve.`], [`Two pairs of numbers with the same product are enough to be sure it is inverse variation`, 0, "Every pair has to have the same product. Two of them are not enough."]
];
function kdTF(level){
  const nT = pick([2, 3]), R = shuffle(TFV.filter(z => z[1])).slice(0, nT).concat(shuffle(TFV.filter(z => !z[1])).slice(0, 5 - nT));
  return SORTQ({ cat:"kd-true", key:"tf", q:"True or false?", nudge:"Try some numbers.", why:() => R.filter(z => !z[1]).map(z => z[2]).join(" ") }, R.map(z => [z[0], z[1] ? "t" : "f"]), [["t", "True"], ["f", "False"]]);
}

/* ---------- spot the mistake ---------- */
function kdMis(level){
  const who = pick(PEOPLE), W0 = pick({ sweet:["swap", "first", "div"], mild:["down", "up", "first"], medium:["up", "zero", "line", "add"], spicy:["recip", "sum", "pct", "zero"] }[level]), Z = (q, L, r, w, y, o) => MISV("kd-mis", W0, q, L, r, w, y, o);
  if(W0 === "swap"){ const [a, h] = pick([[2, 9], [3, 8], [4, 6]]); return Z(`${pl2(a, "tap")} fill a pool in ${h} hours. ${who} works out the time for ${2 * a} taps.`, [`${NW(`${2 * a}`)} is twice ${a}`, NW(`${h} × 2 = ${2 * h} hours`)], "More taps take less time, so it should be halved", [[`It should be ${NW(`${h} + ${a} = ${h + a}`)} hours`, "Would more taps take more time?"], [`It should be ${NW(`${h} − ${a} = ${h - a}`)} hours`, `Try the product: ${NW(`${a} × ${h} = ${a * h}`)}, but ${NW(`${2 * a} × ${h - a} = ${2 * a * (h - a)}`)}.`], ["Nothing", `Would twice as many taps take ${2 * h} hours?`]], () => `Twice as many taps take half the time: ${NW(`${h} ÷ 2 = ${h / 2}`)} hours. Check the product: ${NW(`${a} × ${h} = ${a * h}`)} and ${NW(`${2 * a} × ${kN(h / 2)} = ${a * h}`)}.`); }
  if(W0 === "first"){ const G = pick([{ xs:[2, 3, 4], ys:[12, 9, 6] }, { xs:[2, 4, 5], ys:[10, 5, 3] }, { xs:[1, 3, 4], ys:[12, 4, 2] }]), k = G.xs[0] * G.ys[0], j = G.xs.findIndex((x, i) => x * G.ys[i] !== k); return Z(`${who} tests this table.${tabV(null, G.xs, G.ys, { cls:"inQ" })}`, [NW(`${G.xs[0]} × ${G.ys[0]} = ${k}`), `So it is inverse variation, and ${NW(`${K_} = ${k}`)}`], "Only one pair was tested, and the others don’t all fit", [[`It should be ${NW(`${G.ys[0]} ÷ ${G.xs[0]} = ${kN(G.ys[0] / G.xs[0])}`)}, so it is direct`, `Does ${DIVH} stay the same?`], [`${NW(`${G.xs[0]} × ${G.ys[0]}`)} isn’t ${k}`, "It is. Look at the other pairs."], ["Nothing", "Work out the product for every pair."]], () => `${MULH}: ${G.xs.map((x, i) => x * G.ys[i]).join(", ")}. They aren’t all the same, so it isn’t inverse variation. ${DIVH} changes as well, so it is neither.`); }
  if(W0 === "div"){ const [l, a] = pick([[3, 36], [5, 60], [4, 48]]); return Z(`${l} litres of paint cover ${a} m². ${who} finds what stays the same.`, [NW(`${l} × ${a} = ${l * a}`), `So paint × area is always ${l * a}`], "It should be area ÷ paint: twice the paint covers twice the area", [["The two numbers should be added", "Twice the paint covers twice the area. Which sum stays the same then?"], ["It should be paint ÷ paint", "That is always 1, whatever happens."], ["Nothing", `Then 1 litre would cover ${l * a} m².`]], () => `${NW(`${a} ÷ ${l} = ${a / l}`)}: each litre covers ${a / l} m², however much paint there is. This is direct variation.`); }
  if(W0 === "down") return Z(`A candle is 20 cm tall, and it burns 2 cm every hour. ${who} writes:`, ["As the time goes up, the height goes down", "So the height varies inversely as the time"], "Going down isn’t enough: time × height has to stay the same", [["It varies directly as the time", "Twice the time doesn’t give twice the height."], ["The height goes up", "It burns, so it gets shorter."], ["Nothing", "Work out time × height after 1 hour, and after 2 hours."]], () => `After 1 hour, ${NW("1 × 18 = 18")}. After 2 hours, ${NW("2 × 16 = 32")}. The product changes, so it isn’t inverse. It is a straight line, and it reaches 0.`, testQ(T4N.find(z => z.id === "candle"), { start:"pts", stop:"pts" }));
  if(W0 === "up") return Z(`A taxi costs $6 to start, then $3 for every kilometre. ${who} writes:`, ["Every kilometre adds the same amount", "So the cost varies directly as the distance"], "The $6 start: twice the distance isn’t twice the cost", [["It varies inversely as the distance", "The cost goes up with the distance."], ["Every kilometre adds a different amount", "It is always $3."], ["Nothing", "Compare the cost of 2 km with the cost of 4 km."]], () => `2 km costs ${NW("$6 + $6 = $12")} and 4 km costs ${NW("$6 + $12 = $18")}, not $24. The graph is a straight line that starts at 6, not at ${PTH([0, 0])}.`, testQ(T4N.find(z => z.id === "taxi"), { start:"pts", stop:"pts" }));
  if(W0 === "zero"){ const k = pick([12, 24, 36]); return Z(`${who} sketches ${vrH(INVV(k))}.`, [`At ${EQ0(`${X_} = 0`)}, ${NW(`${k} ÷ 0 = 0`)}`, `So the graph starts at ${PTH([0, 0])}`], `You can’t divide by 0, so there is no point at ${EQ0(`${X_} = 0`)}`, [[`At ${EQ0(`${X_} = 0`)}, ${Y_} is ${k}`, `Then ${MULH} would be ${NW(`0 × ${k} = 0`)}, not ${k}.`], [`It starts at ${PTH([0, k])} instead`, `The product there is 0, not ${k}.`], ["Nothing", `At ${PTH([0, 0])}, is ${MULH} equal to ${k}?`]], () => `${MULH} is always ${k}, and 0 times anything is 0. Close to ${EQ0(`${X_} = 0`)}, ${Y_} is very big: the curve gets closer and closer to the ${yAx} and never touches it.`); }
  if(W0 === "line"){ const c = pick([2, 3, 4]); return Z(`${who} looks at the graph of ${EQ0(`${Y_} = 2${X_} + ${c}`)}.`, ["It is a straight line that goes up", `So ${Y_} varies directly as ${X_}`], `It doesn’t go through ${PTH([0, 0])}`, [["It isn’t a straight line", "It is one, with a gradient of 2."], [`It should be ${Y_} varies inversely as ${X_}`, `Then ${MULH} would stay the same.`], ["Nothing", `Compare ${Y_} at ${EQ0(`${X_} = 1`)} and at ${EQ0(`${X_} = 2`)}. Does it double?`]], () => `At ${EQ0(`${X_} = 1`)}, ${NW(`${Y_} = ${2 + c}`)}. At ${EQ0(`${X_} = 2`)}, ${NW(`${Y_} = ${4 + c}`)}, which isn’t twice as much. In a direct variation the line starts at ${PTH([0, 0])}.`); }
  if(W0 === "add"){ const [p, h] = pick([[3, 8], [4, 6], [6, 4]]), q = p + (p === 3 ? 1 : p === 4 ? 2 : 2), t = p * h / q; return Z(`${p} painters take ${h} hours. ${who} works out the time for ${q} painters.`, [`${wordN(q - p).replace(/^./, m => m.toUpperCase())} more ${q - p === 1 ? "painter" : "painters"}`, `So ${wordN(q - p)} ${q - p === 1 ? "hour" : "hours"} less: ${NW(`${h} − ${q - p} = ${h - q + p}`)} hours`], "The product stays the same, not the sum", [[`It should be ${wordN(q - p)} ${q - p === 1 ? "hour" : "hours"} more`, "More painters don’t take longer."], ["Each painter works for fewer hours, so nothing can be worked out", `It can: the whole job is ${NW(`${p} × ${h} = ${p * h}`)} hours of work.`], ["Nothing", `Is ${NW(`${q} × ${h - q + p}`)} the same as ${NW(`${p} × ${h}`)}?`]], () => `The whole job is ${NW(`${p} × ${h} = ${p * h}`)} hours of work. ${cap(wordN(q))} painters share it: ${NW(`${p * h} ÷ ${q} = ${vs(t)}`)} hours.`); }
  if(W0 === "recip") return Z(`${who} reads “${Y_} is proportional to the reciprocal of ${X_}”, and writes:`, ["“Proportional to” means direct variation", `So ${vrG(1)}`], `The reciprocal of ${X_} is ${EQ0(FR("1", X_))}, so it is ${vrG(-1)}`, [["“Proportional to” always means inverse variation", `“${Y_} is proportional to ${X_}” is direct variation.`], [`It should be ${EQ0(`${Y_} = ${K_} − ${X_}`)}`, "A reciprocal comes from dividing, not from taking away."], ["Nothing", `Double ${X_}. What happens to its reciprocal?`]], () => `${Y_} is ${K_} times the reciprocal: ${EQ0(`${Y_} = ${K_} × ${FR("1", X_)} = ${FR(K_, X_)}`)}. It is inverse variation, said in another way.`);
  if(W0 === "sum"){ const [s, a, b] = pick([[12, 3, 6], [10, 2, 5], [14, 4, 7]]); return Z(`A fence of ${2 * s} m goes round a rectangle, so its length and width add up to ${s} m. ${who} writes:`, ["A longer rectangle is narrower", "So the width varies inversely as the length"], "The sum stays the same here, not the product", [["The width varies directly as the length", "A longer rectangle is narrower."], ["The width doesn’t change", "It gets smaller as the length gets bigger."], ["Nothing", `Work out length × width for lengths of ${a} m and ${b} m.`]], () => `${NW(`${a} × ${s - a} = ${a * (s - a)}`)}, but ${NW(`${b} × ${s - b} = ${b * (s - b)}`)}. The product changes. If the <b>area</b> stayed the same instead, it would be inverse variation.`); }
  /* pct */
  return Z(`A trip takes 6 hours at 60 km/h. The speed goes up by 20%. ${who} writes:`, ["Speed up by 20%, so time down by 20%", NW("20% of 6 is 1.2, and 6 − 1.2 = 4.8 hours")], "The time has to be divided by 1.2, not made 20% less", [["The time goes up by 20%", "Going faster takes less time."], ["The time doesn’t change", "Going faster takes less time."], ["Nothing", `Is ${NW("72 × 4.8")} the same as ${NW("60 × 6")}?`]], () => `The new speed is ${NW("60 × 1.2 = 72")} km/h, and the trip is ${NW("60 × 6 = 360")} km. So the time is ${NW("360 ÷ 72 = 5")} hours: ${NW("6 ÷ 1.2 = 5")}.`);
}
const pl2 = (n, one) => `${n} ${one}s`;
/* =====================================================================
   FIND k, THEN USE IT — one pair of values is enough, once you know which
   kind of variation it is: it gives k, and k gives every other pair.
   ===================================================================== */
/* two of a kind in a row on one paper: the next one is the other kind */
let lastI = null;
const kindF = () => { const v = lastI == null ? Math.random() < .5 : !lastI; lastI = v; return v; };
const stK = (level, inv, ok) => stW((z, n, w) => !!z.inv === inv && (level !== "sweet" || !["volt", "gear", "map"].includes(z.id) && Number.isInteger(w.k)) && (level === "sweet" || level === "mild" || !["pay", "cook"].includes(z.id)) && (!ok || ok(w)));
/* the usual slips for y at x1 */
const slipY = w => slipL(w.y1, [[w.inv ? w.y0 * w.x1 / w.x0 : w.y0 * w.x0 / w.x1, `That is right for ${w.inv ? "direct" : "inverse"} variation. ${w.m2}`], [w.inv ? w.y0 + w.x0 - w.x1 : w.y0 + w.x1 - w.x0, w.inv ? "That adds to one and takes away from the other. The product has to stay the same." : "That adds the same number to both. It is multiplying that stays the same."], [w.k, `That is ${K_}. Now use it: ${w.inv ? "divide" : "multiply"}.`], [w.y0, "That is the value you were given."], [w.x0 * w.y0 * w.x1, `Find ${K_} first, then ${w.inv ? "divide" : "multiply"}.`]]);
const slipK = w => slipL(w.k, [[w.inv ? w.y0 / w.x0 : w.x0 * w.y0, w.inv ? "Inverse: the product stays the same. Multiply." : "Direct: the quotient stays the same. Divide."], [w.x0 / w.y0, w.inv ? "Inverse: the product stays the same. Multiply." : "That is upside down."], [w.x0 + w.y0, w.inv ? "Multiply, don’t add." : "Divide, don’t add."]]);
const cls = v => String(Math.abs(v)).length > 3 ? "wide" : "co";

/* ---------- k, then one more pair, in the story's own words ---------- */
function fkK(level){
  const w = stK(level, kindF()), S_ = KSAY[w.id], U = S_.U(w.x1);
  return NUMQ(whichQ(w, { cat:"fk-k", key:w.id, q:`${w.say} ${w.f(w.x1)}`, why:() => `${kWork(w)}: ${lc1(w.km(w.k))} Then ${uWork(w)}.`, start:"fact", stop:"w", only2:["fact", "w", "kk", "use"] }), [F(w.k, { w:cls(w.k), al:plainT(S_.K.join(" … ")), slips:slipK(w) }), F(w.y1, { w:cls(w.y1), al:plainT(U.join(" … ")), slips:slipY(w) })], `${S_.K[0]}${S_.K[0].endsWith("$") ? "" : " "}@0@ ${S_.K[1]}|${U[0]}${U[0].endsWith("$") ? "" : " "}@1@ ${U[1]}`);
}

/* ---------- straight to the other pair ---------- */
function fkUse(level){
  const w = stK(level, kindF(), level === "medium" ? w => w.x1 !== 2 * w.x0 : null), U = KSAY[w.id].U(w.x1);
  return NUMQ(whichQ(w, { cat:"fk-use", key:w.id, q:`${w.say} ${w.f(w.x1)}`, why:() => `${w.inv ? "The product stays the same" : `${cap(w.yn)} ÷ ${w.xn} stays the same`}: ${kWork(w)}, and ${uWork(w)}.`, start:"fact", stop:"w", only2:["fact", "w", "kk", "use"] }), [F(w.y1, { w:cls(w.y1), al:plainT(U.join(" … ")), slips:slipY(w) })], `${U[0]}${U[0].endsWith("$") ? "" : " "}@0@ ${U[1]}`);
}

/* ---------- the other way round: find x ---------- */
const BACKU = { paint:["", "painters"], cover:["", "litres"], tap:["", "taps"], pay:["", "hours"], hen:["", "hens"], volt:["", "amps"], train:["", "km/h"], cook:["", "serves"], prize:["", "winners"], gear:["", "teeth"], map:["", "cm"], step:["", "minutes"] };
function fkBack(level){
  const w = stK(level, kindF()), inv = !!w.inv, x = w.x1, y = w.y1;
  return NUMQ(whichQ(w, { cat:"fk-back", key:w.id, q:`${w.say} ${w.g(y)}`, why:() => `${kWork(w)}. ${inv ? `So ${nmX(w)} × ${vs(y)} has to be ${vs(w.k)}: ${NW(`${vs(w.k)} ÷ ${vs(y)} = ${vs(x)}`)}.` : `So ${NW(`${vs(w.k)} × ? = ${vs(y)}`)}, and ${NW(`${vs(y)} ÷ ${vs(w.k)} = ${vs(x)}`)}.`}`, start:"fact", stop:"w", only2:["fact", "w", "kk", "use"] }), [F(x, { w:"co", al:BACKU[w.id][1], slips:slipL(x, [[inv ? w.x0 * y / w.y0 : w.x0 * w.y0 / y, `That is right for ${inv ? "direct" : "inverse"} variation. ${w.m}`], [inv ? null : w.k * y, `${K_} × the number has to be ${vs(y)}. So divide.`], [w.x0 + w.y0 - y, "That adds and takes away. Find what stays the same first."], [y - w.y0 + w.x0, "That adds and takes away. Find what stays the same first."], [w.x0, "That is the value you were given."]]) })], `@0@ ${BACKU[w.id][1]}`);
}

/* ---------- with x and y ---------- */
const PAIRS = {
  dir:{ mild:[[4, 12, 7], [5, 20, 8], [3, 18, 5], [6, 24, 10], [2, 14, 9]], medium:[[4, 10, 6], [6, 9, 10], [8, 12, 14], [5, 12, 20], [4, 14, 10], [6, 27, 8]], spicy:[[6, 4, 15], [9, 12, 6], [8, 6, 20], [10, 4, 35], [12, 9, 20], [6, 5, 18]] },
  inv:{ mild:[[3, 8, 4], [2, 15, 5], [6, 5, 3], [4, 10, 8], [5, 12, 3]], medium:[[4, 9, 6], [8, 3, 5], [10, 6, 4], [5, 7, 2], [12, 5, 8], [6, 7, 4]], spicy:[[4, 5, 6], [2.5, 8, 6], [1.5, 12, 4], [6, 4, 9], [8, 2.5, 3], [10, 1.2, 8]] }
};
const PSET = (level, inv) => pick(PAIRS[inv ? "inv" : "dir"][level === "sweet" ? "mild" : level]);
function fkAbs(level){
  const inv = kindF(), [a, b, x] = PSET(level, inv), k = inv ? a * b : b / a, y = inv ? k / x : k * x, R = VR(inv ? -1 : 1, k), v = SAYW[inv ? -1 : 1], frac = !isR2(k) || !isR2(y);
  const w = { inv, x0:a, y0:b, x1:x, y1:y, k, m2:inv ? `When ${X_} gets bigger, ${Y_} gets smaller.` : `When ${X_} gets bigger, ${Y_} gets bigger.` }, sl = slipY(w);
  const f = [F(k, { w:"co", al:"k", frac:!isR2(k), slips:slipK(w) }), F(y, { w:"co", al:"y", frac:!isR2(y), slips:sl })], q = `${Y_} ${pick(v)} ${X_}. When ${EQ0(`${X_} = ${vs(a)}`)}, ${EQ0(`${Y_} = ${vs(b)}`)}.`, why = () => `${EQ0(`${K_} = ${inv ? `${vs(a)} × ${vs(b)}` : FR(vs(b), vs(a))} = ${kN(k)}`)}, so ${vrH(R)}. At ${EQ0(`${X_} = ${vs(x)}`)}, ${EQ0(`${Y_} = ${inv ? FR(kN(k), vs(x)) : `${kN(k)} × ${vs(x)}`} = ${kN(y)}`)}.${frac ? " Fractions are exact." : ""}`;
  return NUMQ({ cat:"fk-abs", key:"abs" + (inv ? "i" : "d"), q:`${q} Find ${K_}, the constant of variation. Then find ${Y_} when ${EQ0(`${X_} = ${vs(x)}`)}.`, why, pic2:() => gAbs(R, [[a, b], [x, y]]) }, f, `${K_} = @0@|${Y_} = @1@`);
}
/* the graph of a variation, with its points */
const gAbs = (R, P, o) => { const mx = Math.max(...P.map(p => p[0])) * 1.3, my = Math.max(...P.map(p => p[1])) * 1.25, c = COLV[R.p < 0 ? "inv" : "dir"]; return picV(plV(null, mx, my), [{ fn:x => vrV(R, x), c, sw:3 }].concat(P.map((p, i) => PTV(p, c, { t:`(${vs(p[0])}, ${isR2(p[1]) ? vs(p[1]) : "≈ " + vs(p[1], 1)})`, at:R.p > 0 ? p[1] < my * .16 ? "l" : "b" : null }))), "The graph of this variation"); };

/* ---------- write the equation ---------- */
function fkEq(level){
  const inv = kindF();
  if(level === "sweet" || level === "medium" && Math.random() < .5){
    const w = stK(level, inv, w => isR2(w.k) && w.k < 1000 && !["step", "train"].includes(w.id)), R = VR(inv ? -1 : 1, w.k), un = [lc1(w.xt), lc1(w.yt)];
    return VARQ(whichQ(w, { cat:"fk-eq", key:w.id, q:`${w.say} Write an equation, with ${X_} for the ${w.xn} and ${Y_} for the ${w.yn}.`, why:() => `${kWork(w)}, and that never changes. So ${vrH(R)}.`, start:"fact", stop:"w", only2:["fact", "w", "kk"] }), R, { thru:[w.x0, w.y0] });
  }
  const [a, b] = PSET(level, inv), p = inv ? -1 : 1, Z = [a, b], k = Z[1] / Math.pow(Z[0], p), R = VR(p, k), X = vs(Z[0]);
  return VARQ({ cat:"fk-eq", key:"eq" + p, calc:true, q:`${Y_} ${sayW(p)} ${X_}. When ${EQ0(`${X_} = ${vs(Z[0])}`)}, ${EQ0(`${Y_} = ${vs(Z[1])}`)}. Write the equation.`, why:() => `Start with ${vrG(p)}. ${K_} is ${EQ0(p < 0 ? `${vs(Z[1])} × ${X} = ${kN(k)}` : `${FR(vs(Z[1]), X)} = ${kN(k)}`)}. So ${vrH(R)}.`, pic2:() => gAbs(R, [Z]) }, R, { thru:Z });
}

/* ---------- a table to finish ---------- */
function fkTab(level){
  const inv = kindF(), st = level === "sweet" || level === "mild";
  if(st){
    const w = stK(level, inv, w => isR2(w.k) && w.k < 700 && !["volt", "step", "gear", "train"].includes(w.id)), K0 = w.k, X = tryQ(() => shuffle(inv ? rngV(1, 24).filter(d => isR2(K0 / d * 10) && Number.isInteger(K0 / d * 2)) : rngV(1, 12)).slice(0, 3).concat(w.x0).sort((a, b) => a - b), L => new Set(L).size === 4 && L.some(x => x === 2 * w.x0 || 2 * x === w.x0), 400) || [1, 2, 3, w.x0], y = x => inv ? K0 / x : K0 * x;
    const v1 = x => F(r6(y(x)), { w:"co", al:`at ${x}`, slips:slipL(y(x), [[inv ? w.y0 * x / w.x0 : w.y0 * w.x0 / x, `That is right for ${inv ? "direct" : "inverse"} variation. ${w.m}`], [w.y0 + (inv ? w.x0 - x : x - w.x0), `The steps aren’t adding. ${inv ? "The product" : "The quotient"} stays the same.`]]) });
    return TABQ(whichQ(w, { cat:"fk-tab", key:w.id, q:`${w.say} Finish the table.`, why:() => `${kWork(w)}. ${inv ? `So every pair multiplies to ${vs(K0)}: divide ${vs(K0)} by each number in the top row.` : `So multiply each number in the top row by ${vs(K0)}.`}`, start:"fact", stop:"w", only2:["fact", "w", "kk"] }), w, X, X.map(x => x === w.x0 ? w.y0 : v1(x)));
  }
  /* both rows have gaps */
  const G = tryQ(() => genF(inv, level), g => g.ys.every(v => isR2(v)) && new Set(g.ys.concat(g.xs)).size > 6, 600), g = pick([1, 2]), i1 = pick([0, 1, 2, 3].filter(i => i !== g)), k = G.k, xb = G.xs.map((x, i) => i === i1 ? F(x, { w:"co", al:"x", slips:slipL(x, [[inv ? null : k * G.ys[i], `${NW(`${K_} × ${X_} = ${Y_}`)}, so divide to find ${X_}.`], [inv ? G.ys[i] / k : null, `${MULH} is ${vs(k)}, so ${NW(`${X_} = ${vs(k)} ÷ ${vs(G.ys[i])}`)}.`]]) }) : x), yb = G.ys.map((y, i) => i === g || i === i1 ? y : F(y, { w:"co", al:"y", slips:slipL(y, [[inv ? k * G.xs[i] : G.xs[i] / k, inv ? "Divide by x." : "Multiply by x."]]) }));
  return TABQ({ cat:"fk-tab", key:"tab" + (inv ? "i" : "d"), q:`${Y_} ${sayW(inv ? -1 : 1, level)} ${X_}. Finish the table.`, why:() => `The full column gives ${EQ0(`${K_} = ${inv ? `${vs(G.xs[g])} × ${vs(G.ys[g])}` : `${vs(G.ys[g])} ÷ ${vs(G.xs[g])}`} = ${vs(k)}`)}, so ${vrH(VR(inv ? -1 : 1, k))}. ${inv ? `Every pair multiplies to ${vs(k)}.` : `To go up from ${Y_} to ${X_}, divide by ${vs(k)}.`}`, pic2:() => tabV(null, G.xs, G.ys, inv ? { mul:true } : { div:true }) }, null, xb, yb);
}
const genF = (inv, level) => { const k = inv ? pick([24, 36, 40, 60, 72]) : pick(level === "medium" ? [1.5, 2.5, 3.5, 4] : [.5, .75, 1.25, 1.5, 2.25]), xs = shuffle(inv ? [1, 2, 3, 4, 5, 6, 8, 10, 12, 15] : [2, 4, 6, 8, 10, 12, 16, 20]).slice(0, 4).sort((a, b) => a - b); return { k, xs, ys:xs.map(x => r6(inv ? k / x : k * x)) }; };

/* ---------- k from a graph ---------- */
function fkGraph(level){
  const inv = kindF(), st = level === "sweet";
  const [a, b, x] = pick(inv ? { sweet:[[2, 6, 3], [3, 4, 2], [2, 9, 6], [4, 5, 2]], mild:[[4, 6, 12], [3, 10, 5], [5, 8, 10], [6, 6, 4]], medium:[[4, 9, 24], [5, 6, 20], [8, 5, 25], [6, 10, 40]], spicy:[[3, 4, 100], [2.5, 6, 60], [4, 3, 0.5], [1.5, 8, 0.1]] }[level] : { sweet:[[2, 6, 5], [4, 8, 7], [3, 9, 10], [2, 10, 6]], mild:[[4, 6, 10], [2, 5, 8], [6, 9, 20], [5, 8, 15]], medium:[[8, 6, 20], [4, 3, 12], [6, 15, 30], [8, 10, 24]], spicy:[[6, 4, 45], [9, 6, 60], [6, 8, 0.6], [8, 5, 100]] }[level]), k = inv ? a * b : b / a, y = r6(inv ? k / x : k * x), R = VR(inv ? -1 : 1, k), far = x > 2 * a, w = { inv, x0:a, y0:b, x1:x, y1:y, k, m2:`Look at which way the graph goes.` };
  const pl = plV(null, a * 2.4, b * 2), pic = z => picV(pl, [{ fn:q => vrV(R, q), c:z ? COLV[inv ? "inv" : "dir"] : "#334155", sw:3 }, PTV([a, b], z ? COLV[inv ? "inv" : "dir"] : FCOL.ink, { at:inv ? null : "b" })], `The graph of ${inv ? "an inverse" : "a direct"} variation through one marked point`);
  return NUMQ({ cat:"fk-graph", key:"gr" + (inv ? "i" : "d"), q:`This is the graph of ${inv ? "an inverse" : "a direct"} variation. What is ${K_}? What is ${Y_} when ${EQ0(`${X_} = ${vs(x)}`)}?${far && !st ? " It is off the graph." : ""}`, pic:pic(0), pic2:() => pic(1), why:() => `It goes through ${PTH([a, b])}, so ${EQ0(`${K_} = ${inv ? `${vs(a)} × ${vs(b)}` : `${vs(b)} ÷ ${vs(a)}`} = ${kN(k)}`)}${inv ? "" : ", which is the gradient of the line"}. So ${vrH(R)}, and at ${EQ0(`${X_} = ${vs(x)}`)}, ${EQ0(`${Y_} = ${inv ? `${vs(k)} ÷ ${vs(x)}` : `${kN(k)} × ${vs(x)}`} = ${kN(y)}`)}.` }, [F(k, { w:"co", al:"k", frac:!isR2(k), slips:slipK(w) }), F(y, { w:"co", al:"y", frac:!isR2(y), slips:slipY(w) })], `${K_} = @0@|${Y_} = @1@`);
}

/* ---------- multiply x: no need for k ---------- */
function fkFact(level){
  const p = kindF() ? -1 : 1, m = pick(level === "mild" ? [2, 3, 4] : level === "medium" ? [3, 5, .5, 10] : [1.5, 2.5, .2, 1.25]), f = Math.pow(m, p), y0 = tryQ(() => pick([6, 8, 10, 12, 15, 18, 20, 24, 30, 36, 40, 45, 60, 80, 90, 100, 180, 200]), y => isR2(y * f) && y * f < 5000 && y * f >= 1, 300) || 100, y1 = r6(y0 * f), D = m < 1, n = r6(1 / m);
  const say = D ? n === 2 ? "is halved" : `is divided by ${vs(n)}` : m === 2 ? "is doubled" : `is multiplied by ${vs(m)}`, fw = p === 1 ? `the same: ${Y_} ${say} as well` : `the opposite: ${Y_} is ${D ? `multiplied by ${vs(n)}` : `divided by ${vs(m)}`}`;
  return NUMQ({ cat:"fk-fact", key:"fa" + p, q:`${Y_} ${sayW(p, level)} ${X_}, and ${EQ0(`${Y_} = ${vs(y0)}`)}. Then ${X_} ${say}. What is ${Y_} now?`, why:() => `You don’t need ${K_}. What happens to ${Y_} is ${fw}. ${NW(`${vs(y0)} ${(p > 0) !== D ? "×" : "÷"} ${vs(D ? n : m)} = ${vs(y1)}`)}.` }, [F(y1, { w:"wide", al:"y", slips:slipL(y1, [[y0 / f, `That goes the wrong way. ${p > 0 ? `When ${X_} gets bigger, ${Y_} gets bigger.` : `When ${X_} gets bigger, ${Y_} gets smaller.`}`], [y0 + m, "It is multiplied, not added to."], [y0 - m, "It is divided, not taken away from."], [y0, `${Y_} changes when ${X_} does.`]]) })], `${Y_} = @0@`);
}

/* ---------- two graphs, two values of k ---------- */
function fkTwo(level){
  const inv = kindF(), [k1, k2] = pick(inv ? [[12, 24], [8, 24], [6, 18], [12, 36]] : [[.5, 2], [1, 3], [.5, 1.5], [1, 2.5]]), sw = Math.random() < .5, kA = sw ? k2 : k1, kB = sw ? k1 : k2, big = kA > kB ? "a" : "b", R = k => VR(inv ? -1 : 1, k), at = inv ? { 12:[4, 3], 24:[4, 6], 8:[2, 4], 6:[2, 3], 18:[3, 6], 36:[6, 6] } : { .5:[6, 3], 2:[3, 6], 1:[5, 5], 3:[2, 6], 1.5:[4, 6], 2.5:[2, 5] };
  const pl = plV(null, 9, 9), pic = () => picV(pl, [["A", kA, "#6d28d9"], ["B", kB, "#c2410c"]].flatMap(([n, k, c]) => [{ fn:x => vrV(R(k), x), c, sw:3 }, PTV(at[k], c, { t:"", at:"r" }), { raw:g => { const x = inv ? 8.7 : k >= 1 ? 8.6 / k : 8.8, X = Math.min(x, 8.8), y = vrV(R(k), X); return `<text x="${f1q(g.X(X) + (inv ? 0 : k > 1 ? 14 : 4))}" y="${f1q(g.Y(y) - (inv ? 9 : k > 1 ? -4 : 9))}" font-size="17" text-anchor="middle" class="halo ui" fill="${c}">${n}</text>`; } }]), "Two graphs, A and B, on one grid");
  return FORMQ({ cat:"fk-two", key:"two" + (inv ? "i" : "d"), calc:true, q:`Both graphs are ${inv ? "inverse" : "direct"} variations. One point on each is marked.`, pic:pic(), why:() => `A goes through ${PTH(at[kA])}, so ${EQ0(`${K_} = ${inv ? `${at[kA][0]} × ${at[kA][1]}` : `${at[kA][1]} ÷ ${at[kA][0]}`} = ${vs(kA)}`)}. B goes through ${PTH(at[kB])}, so ${EQ0(`${K_} = ${inv ? `${at[kB][0]} × ${at[kB][1]}` : `${at[kB][1]} ÷ ${at[kB][0]}`} = ${vs(kB)}`)}. ${inv ? "The bigger k is, the further the curve is from the axes." : "The bigger k is, the steeper the line is."}`.replace("bigger k", `bigger ${K_}`) },
    [rowNum(`${K_} for A`, kA, { w:"co", al:"k for A", slips:slipL(kA, [[kB, "That is for B."], [inv ? at[kA][1] / at[kA][0] : at[kA][0] * at[kA][1], inv ? "Inverse: multiply." : "Direct: divide."], [inv ? null : at[kA][0] / at[kA][1], "That is upside down."]]) }), rowNum(`${K_} for B`, kB, { w:"co", al:"k for B", slips:slipL(kB, [[kA, "That is for A."], [inv ? at[kB][1] / at[kB][0] : at[kB][0] * at[kB][1], inv ? "Inverse: multiply." : "Direct: divide."], [inv ? null : at[kB][0] / at[kB][1], "That is upside down."]]) }),
      rowPick(`A bigger ${K_} means`, inv ? [["a curve further from the axes"], ["a curve closer to the axes", `At ${EQ0(`${X_} = 1`)}, ${Y_} is ${K_}. Which curve is higher there?`]] : [["a steeper line"], ["a line that starts higher up", `Both lines start at ${PTH([0, 0])}.`]])]);
}

/* ---------- make the graph ---------- */
function fkMake(level){
  const inv = level === "mild" ? kindF() : Math.random() < .7, D = pick(inv ? { mild:[[2, 6, 4], [3, 4, 6], [2, 8, 4], [6, 3, 3]], medium:[[4, 5, 2], [8, 3, 4], [3, 8, 6], [9, 2, 3]], spicy:[[8, 2.5, 4], [5, 4, 8], [10, 1.6, 4], [6, 3, 4]] }[level] : { mild:[[2, 4, 5], [4, 6, 8], [6, 3, 10], [3, 6, 4]], medium:[[4, 3, 8], [6, 9, 4], [10, 4, 5]], spicy:[[6, 5, 9], [8, 6, 6], [9, 6, 6]] }[level]), [a, b, h] = D, k = inv ? a * b : b / a, yh = r6(inv ? k / h : k * h), kd = inv ? "inv" : "dir", win = [0, 12, 0, 12], st = level === "spicy" ? .5 : level === "medium" ? .5 : 1;
  const PL = PLQ(win, { sq:26, aria:"A grid. Choose the kind of graph, then drag its point, or choose the point with the Tab key and move it with the arrow keys." });
  const fOf = s => s.kd === "dir" ? x => s.y / h * x : x => s.y * h / x;
  return PADQ({ cat:"fk-make", key:"mk" + kd, q:`${Y_} ${sayW(inv ? -1 : 1, level)} ${X_}, and ${EQ0(`${Y_} = ${vs(b)}`)} when ${EQ0(`${X_} = ${vs(a)}`)}. Choose the kind of graph. Then drag its point, at ${EQ0(`${X_} = ${h}`)}, to the right height.`, why:() => `${EQ0(`${K_} = ${inv ? `${vs(a)} × ${vs(b)}` : `${vs(b)} ÷ ${vs(a)}`} = ${kN(k)}`)}. At ${EQ0(`${X_} = ${h}`)}, ${EQ0(`${Y_} = ${inv ? `${vs(k)} ÷ ${h}` : `${kN(k)} × ${h}`} = ${kN(yh)}`)}. ${inv ? "An inverse variation is a curve that never touches the axes." : `A direct variation is a straight line from ${PTH([0, 0])}.`}` },
    { plane:PL, st:{ kd:null, y:yh === 9 ? 7 : 9 }, ans:{ kd, y:yh }, btns:() => [{ lab:"The graph is", k:"kd", opts:shuffleOnce(PL, [["dir", "a straight line"], ["inv", "a curve"]]) }],
      hs:[{ name:`The point where x is ${h}`, c:FCOL.g, dir:"y", at:s => [h, s.y], put:(s, x, y) => { s.y = snapQ(y, st, st, 12); return s; }, step:[1, st] }],
      need:s => s.kd ? "" : "Choose the kind of graph first.",
      draw:(s, g, how) => { const c = how === "ok" || how === "ans" ? FCOL.ok : how === "bad" ? FCOL.bad : FCOL.f, d = how === "ans" ? ' stroke-dasharray="8 6"' : ""; return (s.kd ? fnRuns({ fn:fOf(s) }, win).map(P => `<polyline points="${xyP(g, P)}" fill="none" stroke="${c}" stroke-width="3.2" stroke-linejoin="round" stroke-linecap="round"${d}/>`).join("") : "") + (how && how !== "ans" ? endQ(g.X(h), g.Y(s.y), "c", c, 5.4) : "") + (how === "ans" || how === "bad" || how === "ok" ? endQ(g.X(a), g.Y(b), "c", FCOL.ink, 4.4) : ""); },
      tell:s => s.kd ? `${s.kd === "dir" ? "A straight line" : "A curve"} through ${PTH([h, s.y])}.` : "A straight line, or a curve?",
      chk:s => { if(s.kd !== kd) return `${same1(s.y, yh) ? "The point is right, but the" : "The"} graph of ${inv ? "an inverse variation is a curve" : "a direct variation is a straight line"}.`; if(same1(s.y, yh)) return true; if(same1(s.y, inv ? k * h > 12 ? -1 : k * h : b)) return "Check that value."; return same1(s.y, inv ? b * h / a : b * a / h) ? `The kind is right. That height is for ${inv ? "direct" : "inverse"} variation.` : `The kind of graph is right. Does yours go through ${PTH([a, b])}?`; } });
}
const SHO = new WeakMap(), shuffleOnce = (key, a) => { if(!SHO.has(key)) SHO.set(key, shuffle(a)); return SHO.get(key); };

/* ---------- a rule given in words: the sentence says which kind it is ---------- */
/* s: the two amounts · q: one pair · f: find y · g: find x · u: the unit of y, and of x. All of them are real laws, and the numbers fit them */
const RULEW = [
  { id:"spring", inv:0, s:["the distance a spring stretches", "the mass hung on it"], N:[[4, 10, 6], [2, 5, 9], [6, 9, 10], [5, 8, 12]], q:(a, b) => `A mass of ${a} kg stretches it ${b} cm.`, f:x => `How far does ${x} kg stretch it?`, g:y => `What mass stretches it ${y} cm?`, u:["cm", "kg"] },
  { id:"shadow", inv:0, pre:"At one time of day, ", s:["the length of a shadow", "the height of the object"], N:[[2, 3, 8], [4, 5, 12], [3, 2, 9], [2, 2.5, 7]], q:(a, b) => `A post ${a} m tall has a shadow ${b} m long.`, f:x => `How long is the shadow of a tree ${x} m tall?`, g:y => `How tall is a tree with a shadow ${y} m long?`, u:["m", "m"] },
  { id:"ohm", inv:1, pre:"With the same battery, ", s:["the current in a circuit", "its resistance"], N:[[4, 3, 6], [6, 2, 8], [8, 1.5, 3], [5, 2.4, 4]], q:(a, b) => `With ${a} ohms, the current is ${b} amps.`, f:x => `What is the current with ${x} ohms?`, g:y => `What resistance gives ${y} amps?`, u:["amps", "ohms"] },
  { id:"gas", inv:1, pre:"If its temperature doesn’t change, ", s:["the pressure of the air in a syringe", "its volume"], N:[[60, 100, 40], [40, 150, 50], [50, 120, 30], [60, 100, 80]], q:(a, b) => `At ${a} mL, the pressure is ${b} kPa.`, f:x => `What is the pressure at ${x} mL?`, g:y => `At what volume is the pressure ${y} kPa?`, u:["kPa", "mL"] },
  { id:"string", inv:1, s:["the frequency of a guitar string", "its length"], N:[[60, 220, 40], [64, 330, 48], [66, 200, 55], [60, 220, 50]], q:(a, b) => `A length of ${a} cm gives ${b} Hz.`, f:x => `What frequency does ${x} cm give?`, g:y => `What length gives ${y} Hz?`, u:["Hz", "cm"] },
  { id:"radio", inv:1, s:["the wavelength of a radio wave", "its frequency"], N:[[100, 3, 120], [150, 2, 60], [75, 4, 100], [120, 2.5, 80]], q:(a, b) => `At ${a} MHz, the wavelength is ${b} m.`, f:x => `What is the wavelength at ${x} MHz?`, g:y => `What frequency has a wavelength of ${y} m?`, u:["m", "MHz"] },
  { id:"beam", inv:1, pre:"To balance a beam, ", s:["the distance of a weight from the middle", "its mass"], N:[[300, 20, 400], [200, 24, 300], [150, 20, 250], [100, 30, 120]], q:(a, b) => `A weight of ${a} g has to be ${b} cm from the middle.`, f:x => `How far from the middle does a weight of ${x} g have to be?`, g:y => `What mass has to be ${y} cm from the middle?`, u:["cm", "g"] }
];
function fkRule(level){
  const inv = kindF(), S0 = pick(RULEW.filter(z => !!z.inv === inv)), [a, b, x] = pick(S0.N), k = r6(inv ? a * b : b / a), y = r6(inv ? k / x : k * x), back = level === "spicy" && Math.random() < .5, p = inv ? -1 : 1, w = { inv, x0:a, y0:b, x1:x, y1:y, k, m2:`Read the first sentence again: it is ${inv ? "inverse" : "direct"}.` }, V = back ? x : y;
  const sl = back ? slipL(x, [[inv ? a * y / b : a * b / y, `That is right for ${inv ? "direct" : "inverse"} variation. ${w.m2}`], [inv ? null : k * y, `${K_} × the number has to be ${vs(y)}. So divide.`], [a, "That is the value you were given."]]) : slipY(w);
  return NUMQ({ cat:"fk-rule", key:"ru" + S0.id, q:`${cap(`${S0.pre || ""}${S0.s[0]}`)} ${sayW(p, level)} ${S0.s[1]}. ${S0.q(vs(a), vs(b))} Find ${K_}, the constant of variation. ${back ? S0.g(vs(y)) : S0.f(vs(x))}`, why:() => `${inv ? `Inverse, so ${EQ0(`${K_} = ${vs(a)} × ${vs(b)} = ${kN(k)}`)}` : `Direct, so ${EQ0(`${K_} = ${vs(b)} ÷ ${vs(a)} = ${kN(k)}`)}`}, and ${vrH(VR(p, k))}. ${back ? inv ? NW(`${vs(k)} ÷ ${vs(y)} = ${vs(x)}`) : `${NW(`${kN(k)} × ? = ${vs(y)}`)}, so it is ${vs(x)}` : inv ? NW(`${vs(k)} ÷ ${vs(x)} = ${vs(y)}`) : NW(`${kN(k)} × ${vs(x)} = ${vs(y)}`)} ${S0.u[back ? 1 : 0]}.`, pic2:() => gAbs(VR(p, k), [[a, b], [x, y]]) },
    [F(k, { w:cls(k), al:"k", frac:!isR2(k), slips:slipK(w) }), F(V, { w:cls(V), al:back ? "the other value" : "the value", slips:sl })], `${K_} = @0@|@1@ ${S0.u[back ? 1 : 0]}`);
}

/* ---------- a job that changes part way ---------- */
function fkLeave(level){
  const L = leaveW(pick(LEAVE)), h2 = v => `${vs(v)} ${v === 1 ? "hour" : "hours"}`;
  return NUMQ({ cat:"fk-left", key:"lv" + L.p + L.h + L.t, q:L.say, why:() => `The whole job is ${NW(`${L.p} × ${L.h} = ${L.tot}`)} hours of work. ${NW(`${L.p} × ${L.t} = ${L.p * L.t}`)} are done, so ${L.left} are left. ${cap(wordN(L.q))} ${L.who} do them in ${NW(`${L.left} ÷ ${L.q} = ${vs(L.ans)}`)} hours.` }, [F(L.ans, { w:"co", al:"hours", slips:slipL(L.ans, [[L.tot / L.q, "That is for the whole job. Some of it is done already."], [L.h - L.t, `That is how long all ${L.p} of them would need. Only ${L.q} are left.`], [L.tot / L.q - L.t, `The first ${h2(L.t)} had all ${L.p} of them working, so more than that is done. Count the hours of work.`], [L.left, "That is the hours of work that are left. They share it."]]) })], `@0@ hours`);
}

/* ---------- spot the mistake ---------- */
function fkMis(level){
  const who = pick(PEOPLE), W0 = pick({ sweet:["add", "kdiv", "stop"], mild:["add", "kdiv", "flip", "eqd"], medium:["flip", "eqd", "back", "unit"], spicy:["recip", "back", "leave", "unit"] }[level]), Z = (q, L, r, w, y, o) => MISV("fk-mis", W0, q, L, r, w, y, o);
  if(W0 === "add"){ const [l, a, x] = pick([[4, 300, 6], [2, 150, 5], [5, 400, 8]]); return Z(`${l} serves of pancakes need ${a} g of flour. ${who} works it out for ${x} serves.`, [`${x} is ${x - l} more than ${l}`, NW(`${a} + ${x - l} = ${a + x - l} g`)], "The flour is multiplied, not added to", [[`It should be ${NW(`${a} − ${x - l} = ${a - x + l} g`)}`, "More serves need more flour."], [`It should be ${NW(`${a} × ${x} = ${a * x} g`)}`, `${a} g is for ${l} serves, not for 1.`], ["Nothing", `Is ${x - l} g enough flour for ${x - l} more serves?`]], () => `One serve needs ${NW(`${a} ÷ ${l} = ${a / l} g`)}, so ${x} serves need ${NW(`${a / l} × ${x} = ${a / l * x} g`)}.`); }
  if(W0 === "kdiv"){ const [p, h, q] = pick([[4, 6, 3], [6, 4, 8], [2, 12, 6]]); return Z(`${p} taps fill a pool in ${h} hours. ${who} finds ${K_}.`, [NW(`${K_} = ${h} ÷ ${p} = ${kN(h / p)}`)], `More taps take less time, so it is inverse: ${K_} is the product`, [[`It should be ${NW(`${p} ÷ ${h}`)}`, "That stays the same only if both go up together."], [`It should be ${NW(`${Math.max(h, p)} − ${Math.min(h, p)} = ${Math.abs(h - p)}`)}`, "Twice the taps take half the time. What stays the same?"], ["Nothing", `Then ${q} taps would take ${NW(`${kN(h / p)} × ${q} = ${kN(h / p * q)}`)} hours. Does that make sense?`]], () => `${NW(`${K_} = ${p} × ${h} = ${p * h}`)}: one tap alone would take ${p * h} hours. So ${q} taps take ${NW(`${p * h} ÷ ${q} = ${vs(p * h / q)}`)} hours.`); }
  if(W0 === "stop"){ const [p, h, q] = pick([[3, 8, 4], [4, 9, 6], [2, 12, 8]]); return Z(`${p} painters take ${h} hours to paint a hall. ${who} works out the time for ${q} painters.`, [NW(`${p} × ${h} = ${p * h}`), `So ${q} painters take ${p * h} hours`], `${p * h} hours is for one painter. It still has to be divided by ${q}`, [["The numbers should be added", "The whole job is painters × hours."], [`${NW(`${p} × ${h}`)} isn’t ${p * h}`, "It is. What does that number mean?"], ["Nothing", `Would ${q} painters take longer than ${p}?`]], () => `One painter alone would take ${p * h} hours. ${cap(wordN(q))} painters share the job: ${NW(`${p * h} ÷ ${q} = ${vs(p * h / q)}`)} hours.`); }
  if(W0 === "flip"){ const [a, b] = pick([[4, 10], [6, 15], [5, 12]]); return Z(`${Y_} varies directly as ${X_}, and ${EQ0(`${Y_} = ${b}`)} when ${EQ0(`${X_} = ${a}`)}. ${who} finds ${K_}.`, [EQ0(`${K_} = ${FR(a, b)}`), EQ0(`${Y_} = ${FR(a, b)}${X_}`)], `It is upside down: ${K_} is ${NW(`${Y_} ÷ ${X_}`)}`, [[`It should be ${NW(`${K_} = ${a} × ${b}`)}`, "That is for inverse variation."], [`It should be ${NW(`${K_} = ${b} − ${a}`)}`, "In a direct variation you multiply, so the way back is to divide."], ["Nothing", `Put ${EQ0(`${X_} = ${a}`)} in. Do you get ${b}?`]], () => `From ${vrG(1)}, ${EQ0(`${K_} = ${FR(Y_, X_)} = ${FR(b, a)} = ${kN(b / a)}`)}. Check: ${NW(`${kN(b / a)} × ${a} = ${b}`)}.`); }
  if(W0 === "eqd"){ const [a, b] = pick([[3, 8], [4, 9], [5, 6]]), k = a * b; return Z(`${Y_} varies inversely as ${X_}, and ${EQ0(`${Y_} = ${b}`)} when ${EQ0(`${X_} = ${a}`)}. ${who} writes:`, [EQ0(`${K_} = ${a} × ${b} = ${k}`), EQ0(`${Y_} = ${k}${X_}`)], `${K_} is right, but it has to be divided by ${X_}`, [[`${K_} should be ${NW(`${b} ÷ ${a}`)}`, "That is for direct variation."], [`It should be ${EQ0(`${Y_} = ${X_} + ${k}`)}`, `Put ${EQ0(`${X_} = ${a}`)} in: is that ${b}?`], ["Nothing", `Put ${EQ0(`${X_} = ${a}`)} in. Do you get ${b}?`]], () => `${NW(`${X_} × ${Y_} = ${k}`)}, so ${vrH(INVV(k))}. Check: ${NW(`${k} ÷ ${a} = ${b}`)}.`); }
  if(W0 === "back"){ const [k, y] = pick([[24, 3], [36, 4], [60, 5], [48, 6]]); return Z(`${vrH(INVV(k))}. ${who} finds ${X_} when ${EQ0(`${Y_} = ${y}`)}.`, [EQ0(`${X_} = ${k} × ${y} = ${k * y}`)], `${NW(`${X_} × ${y} = ${k}`)}, so it should be ${NW(`${k} ÷ ${y}`)}`, [[`It should be ${NW(`${y} ÷ ${k}`)}`, `Check it: is ${NW(`${k} ÷ (${y} ÷ ${k})`)} equal to ${y}?`], [`It should be ${NW(`${k} − ${y} = ${k - y}`)}`, `Check it: is ${NW(`${k} ÷ ${k - y}`)} equal to ${y}?`], ["Nothing", `Check it: is ${NW(`${k} ÷ ${k * y}`)} equal to ${y}?`]], () => `${MULH} is always ${k}, so ${EQ0(`${X_} = ${k} ÷ ${y} = ${k / y}`)}. In an inverse variation, you find ${X_} the same way as ${Y_}.`); }
  if(W0 === "unit") return Z(`A trip takes 4 hours at 60 km/h. ${who} works out the time at 90 km/h.`, [NW("90 ÷ 60 = 1.5"), NW("4 × 1.5 = 6 hours")], "The speed is multiplied by 1.5, so the time is divided by 1.5", [["The speed is 30 more, so the time is 30 less", "A time can’t be 30 hours less than 4 hours."], ["The speeds should be added", "Compare them: how many times as fast is it?"], ["Nothing", "Does a faster train take longer?"]], () => `${NW("4 ÷ 1.5 = 2")} hours and 40 minutes. Check with the distance: ${NW("60 × 4 = 240")} km, and ${NW("240 ÷ 90")} is ${FR(8, 3)} hours, which is 2 hours and 40 minutes.`.replace(`${NW("4 ÷ 1.5 = 2")} hours and 40 minutes`, `${NW("4 ÷ 1.5")} is ${FR(8, 3)} hours, or 2 hours and 40 minutes`).replace(/ Check with.*$/, ` Check with the distance: ${NW("60 × 4 = 240")} km, and ${NW("240 ÷ 90")} is ${FR(8, 3)} as well.`));
  if(W0 === "recip"){ const [a, b] = pick([[4, 6], [2, 9], [5, 10], [4, 10]]), k = b / a; return Z(`${Y_} is proportional to the reciprocal of ${X_}, and ${EQ0(`${Y_} = ${b}`)} when ${EQ0(`${X_} = ${a}`)}. ${who} writes:`, [EQ0(`${K_} = ${b} ÷ ${a} = ${kN(k)}`), EQ0(`${Y_} = ${kN(k)}${X_}`)], `The reciprocal of ${X_} is ${EQ0(FR("1", X_))}, so it is inverse variation: ${K_} is the product`, [[`${K_} should be ${NW(`${a} ÷ ${b}`)}`, `Then ${Y_} would still go up with ${X_}.`], [`It should be ${EQ0(`${Y_} = ${X_} + ${b - a}`)}`, "Nothing here says that one is always the same amount more."], ["Nothing", `Double ${X_}. What happens to its reciprocal, and so to ${Y_}?`]], () => `${NW(`${K_} = ${a} × ${b} = ${a * b}`)}, so ${vrH(INVV(a * b))}. Check: ${NW(`${a * b} ÷ ${a} = ${b}`)}.`); }
  /* leave */
  const [p, h, t] = pick([[8, 6, 2], [6, 8, 2], [4, 10, 4], [10, 5, 1]]), q = p / 2, left = h - t;
  return Z(`${p} people would take ${h} hours to clean up a park. After ${t} ${t === 1 ? "hour" : "hours"}, half of them leave. ${who} works out how much longer the others need.`, ["Half the people, so twice the time", NW(`${h} × 2 = ${2 * h} hours`)], `Only the work that is left takes twice as long: ${left} hours of it`, [["Half the people take half the time", "Fewer people take longer."], [`It should be ${NW(`${h} + ${t} = ${h + t}`)} hours`, `Work out the hours of work in the whole job: ${NW(`${p} × ${h}`)}.`], ["Nothing", `Would they need ${2 * h} hours if they had to start again from the beginning?`]], () => `All ${p} of them would need ${left} more hours. ${cap(wordN(q))} people take twice as long: ${NW(`${left} × 2 = ${2 * left}`)} hours. Check: ${NW(`${p} × ${h} = ${p * h}`)}, and ${NW(`${p} × ${t} + ${q} × ${2 * left} = ${p * t + q * 2 * left}`)}.`);
}
/* =====================================================================
   CONVERSION GRAPHS. The pairs of units, their scales and the sentences
   come from the teaching tool One Line, Two Units (its PAIRS, ZERO, UN).
   Here: money (the rate is always in the question, so it never goes out of
   date), a grid with big and small squares, and a guide line to read with.
   ===================================================================== */
const { PAIRS:UPR, ZERO:UZ, UN:UU, uv:uvC } = OL || ENG.old;
const AUD = { n:"Australian dollars", one:"Australian dollar", s:"" };
/* [the money, one of them, what 100 Australian dollars bought, up the side: numbers every, small squares every, the top] */
const CURS = [["euros", "euro", 60, 100, 20, 600], ["US dollars", "US dollar", 65, 100, 20, 700], ["British pounds", "British pound", 50, 100, 20, 500], ["New Zealand dollars", "New Zealand dollar", 110, 200, 50, 1200], ["Singapore dollars", "Singapore dollar", 90, 200, 50, 1000], ["Fijian dollars", "Fijian dollar", 150, 200, 50, 1600], ["Japanese yen", "Japanese yen", 9000, 20000, 5000, 100000], ["Chinese yuan", "Chinese yuan", 500, 1000, 200, 5000], ["Thai baht", "Thai baht", 2400, 5000, 1000, 25000], ["Indian rupees", "Indian rupee", 5500, 10000, 2000, 60000]];
const curP = z => ({ id:"cur" + z[2], $:true, own:true, ex:true, a:AUD, b:{ n:z[0], one:z[1], s:"" }, f:[100, z[2]], gx:[200, 50], gy:[z[3], z[4]], Y:z[5] });
const CPR = CURS.map(curP), curBy = n => CPR.find(P => P.b.n === n);
const kC = P => P.f[1] / P.f[0], XC = P => 10 * P.f[0], onSq = (v, s) => Math.abs(v / s - Math.round(v / s)) < 1e-6;
/* an amount in a sentence, and the one fact a graph is made from */
const amC = (u, v, dp) => uvC(u, v, dp), abC = P => P.ex ? "" : "about ", factC = P => P.$ ? `On one day, ${amC(P.a, P.f[0])} bought ${amC(P.b, P.f[1])}` : `${amC(P.a, P.f[0])} is ${abC(P)}${amC(P.b, P.f[1])}`;
const axC = u => cap(u.n) + (u.s && u.s !== u.n ? ` (${u.s})` : "");
/* the grid: numbers on the big squares. gx, gy [numbers every, small squares every] */
function plC(P, o){
  o = o || {}; const X = o.X || XC(P), Y = o.Y || P.Y, [GX, sx] = o.gx || P.gx, [GY, sy] = o.gy || P.gy, big = [], c = "#aebccd";
  for(let x = GX; x <= X + 1e-6; x += GX) if(GX > sx) big.push({ pts:[[x, 0], [x, Y]], c, sw:1.1 }); for(let y = GY; y <= Y + 1e-6; y += GY) if(GY > sy) big.push({ pts:[[0, y], [X, y]], c, sw:1.1 });
  /* its name goes beside the axis, clear of the arrow */
  const xt = o.xt === undefined ? axC(P.a) : o.xt; if(xt) big.push({ pts:[[X / 2, 0], [X / 2, 0]], c:PLN.axis, sw:.1, h:`<tspan class="ui axN">${xt}</tspan>`, a:"middle", dx:0, dy:32 });
  const yt = o.yt === undefined ? axC(P.b) : o.yt; if(yt) big.push({ pts:[[0, Y], [0, Y]], c:PLN.axis, sw:.1, h:`<tspan class="ui axN">${yt}</tspan>`, a:"start", dx:10, dy:-11 });
  return Object.assign({ win:[0, X, 0, Y], xg:sx, yg:sy, xe:Math.round(GX / sx), ye:Math.round(GY / sy), sq:(o.W || 470) / (X / sx), sqy:(o.H || 320) / (Y / sy), fs:13.5, xt:xt ? "\u00a0" : null, yt:yt ? "\u00a0" : null, lines:big }, o.x || {});
}
const CTEA = "#0f766e", CORA = "#c2410c", CPUR = "#6d28d9", CGRN = "#15803d";
const lnC = (m, c, col, o) => Object.assign({ fn:x => (c || 0) + m * x, c:col || CTEA, sw:3 }, o || {});
/* a reading drawn on the graph: from one axis to the line, and on to the other one */
const rdC = (p, back, col) => ({ raw:g => { const x = g.X(p[0]), y = g.Y(p[1]), x0 = g.X(0), y0 = g.Y(0), c = col || CORA, L = back ? [[x0, y], [x, y], [x, y0]] : [[x, y0], [x, y], [x0, y]], H = back ? [x, y0, 0, 1] : [x0, y, -1, 0]; return `<path d="M${L.map(q => `${f1q(q[0])} ${f1q(q[1])}`).join("L")}" fill="none" stroke="${c}" stroke-width="2.4" stroke-dasharray="7 5"/><path d="M${f1q(H[0])} ${f1q(H[1])}l${H[2] ? "9 -5v10z" : "-5 -9h10z"}" fill="${c}"/>${endQ(x, y, "c", c, 4.6)}`; } });
/* ---------- a guide line to read with ----------
   Point at the graph (or touch it) and a line goes from one axis to the graph and on to the other axis, like a ruler on paper. Under the
   graph it starts from the bottom axis; above it, from the side. It never says a number. It works on the card and in the panel: one
   listener for the page. L: the lines on the graph, [gradient, start, colour] */
const GDT = "Point at the graph for a guide line";
function gdPic(P, pl, layers, L, aria){
  const g = planeGeo(pl), [x0, x1, y0, y1] = pl.win, D = { l:g.l, t:g.t, w:g.w, h:g.h, x0, x1, y0, y1, sx:pl.xg / 2, sy:pl.yg / 2, L };
  const tx = `<text class="ui gdT" x="${f1q(g.W - 14)}" y="${f1q(g.t - 12)}" text-anchor="end" font-size="${g.f - 1}" fill="#64748b">${GDT}</text><g class="gdG"></g>`;
  return planeSVG(Object.assign({}, pl, { cls:"gdP", aria:aria || "A conversion graph", svgA:` tabindex="0" data-gd="${esc(JSON.stringify(D))}"` }), layersS(g, pl.win, layers) + tx);
}
function gdDraw(svg, D, x, y, L, back){
  const X = v => D.l + (v - D.x0) / (D.x1 - D.x0) * D.w, Y = v => D.t + D.h - (v - D.y0) / (D.y1 - D.y0) * D.h, a = X(x), b = Y(y), x0 = X(D.x0), y0 = Y(D.y0), c = L[2] || CORA;
  const P = back ? [[x0, b], [a, b], [a, y0]] : [[a, y0], [a, b], [x0, b]], h = back ? `M${f1q(a)} ${f1q(y0)}l-5 -9h10z` : `M${f1q(x0)} ${f1q(b)}l9 -5v10z`;
  svg.querySelector(".gdG").innerHTML = `<path d="M${P.map(p => p.map(f1q).join(" ")).join("L")}" fill="none" stroke="${c}" stroke-width="2.2"/><path d="${h}" fill="${c}"/><circle cx="${f1q(a)}" cy="${f1q(b)}" r="5" fill="${c}" stroke="#fff" stroke-width="1.8"/>`;
  svg.gdS = { x, y, L, back }; const t = svg.querySelector(".gdT"); if(t) t.style.display = "none";
}
/* the nearest line; then from the axis on the side of the line that the pointer is on */
function gdAt(svg, px, py){
  const D = JSON.parse(svg.dataset.gd), u = [D.x0 + (px - D.l) / D.w * (D.x1 - D.x0), D.y0 + (D.t + D.h - py) / D.h * (D.y1 - D.y0)], kx = D.w / (D.x1 - D.x0), ky = D.h / (D.y1 - D.y0);
  if(px < D.l - 34 || px > D.l + D.w + 12 || py < D.t - 6 || py > D.t + D.h + 30) return;
  const far = L => Math.abs(u[1] - L[1] - L[0] * u[0]) * ky / Math.hypot(1, L[0] * ky / kx), L = D.L.slice().sort((a, b) => far(a) - far(b))[0], back = u[1] > L[1] + L[0] * u[0];
  gdSet(svg, D, L, back, back ? u[1] : u[0]);
}
function gdSet(svg, D, L, back, v){
  const top = Math.min(D.y1, L[1] + L[0] * D.x1), x9 = Math.min(D.x1, (D.y1 - L[1]) / L[0]), s = back ? D.sy : D.sx, t = Math.round(v / s) * s;
  if(back){ const y = clamp(t, Math.max(D.y0, L[1]), top); gdDraw(svg, D, (y - L[1]) / L[0], y, L, true); } else { const x = clamp(t, D.x0, x9); gdDraw(svg, D, x, L[1] + L[0] * x, L, false); }
}
if(typeof document !== "undefined" && document.addEventListener){
  const at = e => { const s = e.target.closest && e.target.closest("svg.gdP"); if(!s) return; const r = s.getBoundingClientRect(), vb = s.viewBox.baseVal, z = Math.min(r.width / vb.width, r.height / vb.height); gdAt(s, (e.clientX - r.left - (r.width - vb.width * z) / 2) / z, (e.clientY - r.top - (r.height - vb.height * z) / 2) / z); };
  document.addEventListener("pointerdown", at); document.addEventListener("pointermove", at);
  document.addEventListener("keydown", e => {
    const s = e.target.closest && e.target.closest("svg.gdP"), d = { ArrowLeft:[-1, 0], ArrowRight:[1, 0], ArrowUp:[0, 1], ArrowDown:[0, -1] }[e.key]; if(!s || !d) return; e.preventDefault(); e.stopPropagation();
    const D = JSON.parse(s.dataset.gd), G = s.gdS || { x:0, y:D.L[0][1], L:D.L[0] }; if(d[0]) gdSet(s, D, G.L, false, G.x + d[0] * D.sx); else gdSet(s, D, G.L, true, G.y + d[1] * D.sy);
  }, true);
}
/* =====================================================================
   CONVERSION GRAPHS — one fact and (0, 0) make the whole graph. Read it
   both ways, go past its edge, draw it, write its equation. Then the ones
   that don't start at (0, 0): still a straight line, but not a direct
   variation, so doubling doesn't work.
   A reading is right within half a small square.
   ===================================================================== */
/* ---------- the pairs, dealt in turn so that a paper has many of them ---------- */
const POOLC = { sweet:UPR.filter(P => P.lv === "a"), mild:UPR.filter(P => P.lv === "b" || ["inch", "cup"].includes(P.id)), medium:UPR.filter(P => P.lv !== "a"), spicy:UPR.filter(P => P.lv !== "a") };
const DECKC = {}, prC = (level, ok, name) => { const k = level + (name || ""), L = POOLC[level].filter(P => !ok || ok(P)); let D = DECKC[k] || []; if(!D.some(P => L.includes(P))) D = D.concat(shuffle(L)); const i = D.findIndex(P => L.includes(P)), P = D[i]; D.splice(i, 1); DECKC[k] = D; return P; };
/* the graph of the question takes the panel until it is checked; then the tool's own board comes, with its steps */
const OLQ = (mq, o) => Object.assign({ eng:"ol", mq, same:false }, o);
const tipR = (P, v) => `Go up from ${vs(v)} to the line, then across. Each small square up the side is ${uvC(P.b, P.gy[1])}.`, tipB = (P, v) => `Go across from ${vs(v)} to the line, then down. Each small square along the bottom is ${uvC(P.a, P.gx[1])}.`;
const mqC = (P, tab, i, j) => Object.assign({ tab, kind:tab === 1 ? "fact" : "pair", i:i || 0, j:j || 0, lvl:"b" }, P.$ ? { own:true, o:{ a:P.a.n, b:P.b.n, f:P.f } } : { id:P.id });
/* a converted number, as a sentence gives it */
const cvN = (P, v) => P.ex && isR2(v) ? r6(v) : +v.toFixed(v >= 20 ? 0 : 1), cv = (P, v) => vs(cvN(P, v), 3), cvU = (P, u, v) => `${P.ex && isR2(v) ? "" : "about "}${uvC(u, cvN(P, v), 3)}`;
/* a number and its unit stay together */
const nbC = t => t.replace(/(\d) (?=[°a-zA-Z])/g, "$1\u00a0");
const wdC = v => String(v >= 20 ? Math.round(v) : Math.round(v * 10) / 10).length > 3 ? "wide" : "co", hm = u => `How many ${u.n} is that?`;
/* a slip in a reading is near a number, not on it */
const slipR = (ans, tol, list) => { const out = [], ok = x => Math.abs(x - ans) > tol + 1e-9; list.forEach(([x, msg]) => { if(x == null || !isFinite(x)) return; (Math.abs(x) < 2 ? [x] : [x, Math.round(x), Math.floor(x), Math.ceil(x), r6(Math.round(x * 10) / 10)]).forEach(y => { if(ok(y) && !out.some(z => Math.abs(z.x - y) < 1e-9)) out.push({ x:y, msg }); }); }); return out; };
/* small squares counted as 1 each: [the answer, numbers every, small squares every] */
const ones = (v, [M, m]) => { const n = Math.floor(v / M + 1e-9), k = Math.round((v - n * M) / m); return m !== 1 && k > 0 ? n * M + k : null; };
const sqW = (u, m) => `Each small square is ${uvC(u, m)}, not 1.`;
/* a reading from a to b (go), or back from b to a: the box, and what to say */
function boxC(P, v, back, o){
  const k = kC(P), a = r6(back ? v / k : v * k), g = back ? P.gx : P.gy, u = back ? P.a : P.b, from = back ? P.b : P.a, tol = g[1] / 2;
  return F(a, Object.assign({ w:wdC(a), tol, unit:P.$ ? u.n : u.s || u.n, al:`the number of ${u.n}`, slips:slipR(a, tol, [[ones(a, g), sqW(u, g[1])], [back ? v * k : v / k, `That starts on the wrong axis. ${vs(v)} is a number of ${from.n}, so start at ${vs(v)} on the ${from.n} axis.`], [v, `${vs(v)} is the number you started with.`]]) }, o || {}));
}
const wayC = (P, v, back) => { const k = kC(P), a = r6(back ? v / k : v * k); return back ? `Start at ${vs(v)} up the side, go across to the line, then down: ${cvU(P, P.a, a)}.` : `Start at ${vs(v)} along the bottom, go up to the line, then across: ${cvU(P, P.b, a)}.`; };
const readPic = (P, o) => gdPic(P, plC(P, o), [lnC(kC(P))], [[kC(P), 0]], `A conversion graph, a straight line from (0, 0): ${P.a.n} along the bottom, ${P.b.n} up the side`);
/* what to read: [number, sentence, which of the tool's own it is] */
const HOTEL = P => [[7 * P.f[1], `A plane ticket costs ${uvC(P.b, 7 * P.f[1])}.`, 0], [3 * P.f[1], `A hotel room costs ${uvC(P.b, 3 * P.f[1])} a night.`, 1]];
const goL = P => P.$ ? [600, 400].map((v, i) => [v, `${pick(PEOPLE)} changes ${uvC(P.a, v)}.`, i]) : P.go.map((z, i) => [z[0], nbC(z[1]), i]), retL = P => P.$ ? HOTEL(P) : P.ret.map((z, i) => [z[0], nbC(z[1]), i]);
const rateC = P => P.$ ? `${factC(P)}. This graph uses that rate. ` : "";

/* ---------- more, or fewer? ---------- */
function cgMore(level){
  const P = prC(level), back = Math.random() < .5, [v, say, i] = pick(back ? retL(P) : goL(P)), k = kC(P), A = back ? P.b : P.a, B = back ? P.a : P.b, r = back ? 1 / k : k, big = r > 1, c = big ? [P.cmp[1], P.cmp[0]] : [P.cmp[0], P.cmp[1]];
  const n = r6(v * r), aB = `One ${A.one} is`;
  return withS(FORMQ(OLQ(mqC(P, 2, back ? 0 : i, back ? i : 0), { cat:"cg-more", key:"mo" + P.id, after:true, only2:back ? ["back"] : ["read"], tips:{ read:tipR(P, v), back:tipB(P, v) }, view:"One Line, Two Units", q:`${say} You want to know that in ${B.n}. ${cap(factC(P))}.`, why:() => `${cap(factC(P))}. So one ${A.one} is ${c[0]} than one ${B.one}, and it takes ${big ? "more" : "fewer"} ${B.n}: ${cvU(P, B, n)}.` }),
    [rowPick(aB, [[`${c[0]} than one ${B.one}`], [`${c[1]} than one ${B.one}`, `${cap(factC(P))}: which one do you need fewer of?`]]), rowPick(`The number of ${B.n} is`, [[big ? `more than ${vs(v)}` : `less than ${vs(v)}`], [big ? `less than ${vs(v)}` : `more than ${vs(v)}`, `One ${A.one} is ${c[0]} than one ${B.one}. So do you need more ${B.n}, or fewer?`]])]), { also:p => p[0] !== p[1] && p[0] != null && p[1] != null ? `Those two don’t go together. If each one is ${P.cmp[1]}, you need fewer of them.` : "" });
}

/* ---------- which line shows the fact? ---------- */
function cgLine(level){
  const P = prC(level), k = kC(P), X = XC(P), Y = k * X, c0 = Y * pick([.3, .36]), m3 = k * pick([.55, .6]), L = shuffle([["ok", k, 0], ["up", (Y - c0) / X, c0], ["low", m3, 0]]), col = ["#6d28d9", "#c2410c", "#0369a1"], at = [.62, .8, .46], pl = plC(P);
  const lab = (n, m, c, q, cl, w) => ({ raw:g => { const x = X * q, y = c + m * x; return `<text x="${f1q(g.X(x) + (w === "low" ? 9 : -9))}" y="${f1q(g.Y(y) + (w === "low" ? 19 : -8))}" text-anchor="${w === "low" ? "start" : "end"}" font-size="19" class="halo ui" fill="${cl}">${n}</text>`; } });
  const pic = s => picV(pl, L.flatMap(([w, m, c], i) => [lnC(m, c, s && w !== "ok" ? "#94a3b8" : s ? CGRN : col[i], { sw:s && w !== "ok" ? 2 : 3 }), lab("ABC"[i], m, c, w === "low" ? .72 : w === "up" ? .3 : .55, s && w !== "ok" ? "#64748b" : s ? CGRN : col[i], w)]).concat(s ? [PTV([X, Y], CGRN, { t:"", at:"l" }), PTV([0, 0], CGRN, { t:"" })] : []), "Three lines, A, B and C, on one grid"), o = L.findIndex(z => z[0] === "ok");
  const w = { up:`At 0 ${P.a.n}, that line isn’t at 0. But 0 ${P.a.n} is 0 ${P.b.n}.`, low:`Try ${uvC(P.a, X)}. It should be ${abC(P)}${uvC(P.b, r6(Y))}.` };
  return MC(OLQ(mqC(P, 1), { cat:"cg-line", key:"li" + P.id, after:true, only2:["zero", "far", "draw", "check"], view:"Make the graph", q:`${cap(factC(P))}. Which line shows that?`, pic:pic(0), pic2:() => pic(1), opts:L.map((z, i) => `Line ${"ABC"[i]}`), right:o, keep:true, row:true, whys:L.map(z => w[z[0]] || null), why:() => `It has to go through ${PTH([0, 0])}, because 0 ${P.a.n} is 0 ${P.b.n}. And ${uvC(P.a, X)} has to be ${abC(P)}${uvC(P.b, r6(Y))}: ten times the fact. Only line ${"ABC"[o]} does both.` }));
}

/* ---------- what is one small square worth? ---------- */
function cgScale(level){
  const P = prC(level, P => P.gy[1] !== 1 || P.gx[1] !== 1, "s"), box = (u, [M, m]) => F(m, { w:wdC(m), unit:u.s || u.n, al:`one small square, in ${u.n}`, slips:slipL(m, [[M, `That is from one number to the next. How many small squares does it take?`], [M / m, `That is how many small squares there are from 0 to ${vs(M)}. Share the ${vs(M)} between them.`], [m === 1 ? null : 1, `Count: there are ${wordN(M / m)} small squares from 0 to ${vs(M)}.`]]) });
  const w = (u, [M, m], t) => M === m ? `${t}, every line has its own number, so a small square is ${uvC(u, m)}` : `${t}, ${wordN(M / m)} small squares make ${vs(M)}, and ${NW(`${vs(M)} ÷ ${M / m} = ${vs(m)}`)}`;
  return NUMQ({ cat:"cg-scale", key:"sc" + P.id, q:`Here is a graph to change ${P.a.n} to ${P.b.n}. How much is one small square worth?`, pic:picV(plC(P), [lnC(kC(P))], "A conversion graph with big and small squares"), why:() => `${w(P.a, P.gx, "Along the bottom")}. ${w(P.b, P.gy, "Up the side")}.` }, [box(P.a, P.gx), box(P.b, P.gy)], "Along the bottom: @0@|Up the side: @1@");
}

/* ---------- read it: one way, back the other way, or both ---------- */
const chkL = (P, v, back) => onSq(back ? v / kC(P) : v * kC(P), (back ? P.gx : P.gy)[1]);
function cgRead(level, P0){
  const P = P0 || prC(level), [v, say, i] = pick(goL(P));
  return NUMQ(OLQ(mqC(P, 2, i, 0), { cat:P.$ ? "cg-cur" : "cg-read", key:"re" + P.id, after:true, calc:false, only2:["read"], tips:{ read:tipR(P, v) }, view:"One Line, Two Units", q:`${rateC(P)}${say} ${hm(P.b)}`, pic:readPic(P), why:() => wayC(P, v, false) }), [boxC(P, v, false)], "@0@");
}
function cgBack(level, P0){
  const P = P0 || prC(level), [v, say, i] = pick(retL(P));
  return NUMQ(OLQ(mqC(P, 2, 0, i), { cat:P.$ ? "cg-cur" : "cg-back", key:"ba" + P.id, after:true, calc:false, only2:["back"], tips:{ back:tipB(P, v) }, view:"One Line, Two Units", q:`${rateC(P)}${say} ${hm(P.a)}`, pic:readPic(P), why:() => wayC(P, v, true) }), [boxC(P, v, true)], "@0@");
}
function cgBoth(level){
  const P = prC(level, P => level !== "spicy" || P.lv === "c"), [v, s1, i] = pick(goL(P)), [u, s2, j] = pick(retL(P)), A = uvC(P.a, v), B = uvC(P.b, u), f = [boxC(P, v, false), boxC(P, u, true)], sw = Math.random() < .5;
  return NUMQ(OLQ(mqC(P, 2, i, j), { cat:"cg-read", key:"bo" + P.id, after:true, calc:false, only2:["read", "back"], tips:{ read:tipR(P, v), back:tipB(P, u) }, view:"One Line, Two Units", q:sw ? `${s2} ${s1} Read the graph both ways.` : `${s1} ${s2} Read the graph both ways.`, pic:readPic(P), why:() => `${wayC(P, v, false)} ${wayC(P, u, true)}` }), f, sw ? `${B} is @1@|${A} is @0@` : `${A} is @0@|${B} is @1@`);
}
/* money: the rate is in the question */
function cgCur(level){ const P = pick(CPR.filter(P => level !== "mild" || ![110, 5500].includes(P.f[1]))); return Math.random() < .35 ? cgRead(level, P) : cgBack(level, P); }

/* ---------- draw the graph from one fact ---------- */
const gradS = s => s.y / s.x, sayE = (P, X, y) => `Your line says ${uvC(P.a, X)} is ${uvC(P.b, r6(+y.toPrecision(4)))}.`;
function lineS(g, win, m, c, col, d){ const [x0, x1, , y1] = win, xe = Math.min(x1, m > 0 ? (y1 - c) / m : x1); return `<path d="M${f1q(g.X(x0))} ${f1q(g.Y(c))}L${f1q(g.X(xe))} ${f1q(g.Y(c + m * xe))}" fill="none" stroke="${col}" stroke-width="3.2" stroke-linecap="round"${d ? ' stroke-dasharray="8 6"' : ""}/>`; }
const howC = how => how === "ok" || how === "ans" ? FCOL.ok : how === "bad" ? FCOL.bad : FCOL.f;
function cgDraw(level){
  const free = level !== "sweet", P = level === "medium" && Math.random() < .4 ? pick(CPR.filter(P => P.f[1] < 200)) : prC(level), k = kC(P), X = XC(P), Y1 = r6(k * X), pl = plC(P, { W:520, H:330 }), [sx, sy] = [P.gx[1], P.gy[1]], tol = sy / 2;
  const st0 = free ? { x:r6(Math.round(X * .5 / sx) * sx), y:r6(Math.round((k < P.Y / X * .6 ? .85 : .25) * P.Y / sy) * sy) } : { x:X, y:r6(Math.round((Math.random() < .5 ? .4 : .62) * Y1 / sy) * sy) };
  pl.aria = `A grid: ${P.a.n} along the bottom, ${P.b.n} up the side. Drag the point, or choose it with the Tab key and move it with the arrow keys. The line goes from (0, 0) through the point.`;
  return PADQ({ cat:"cg-draw", key:"dr" + P.id, q:`${cap(factC(P))}. ${free ? "Draw the conversion graph: drag the point until the line is right." : `Draw the conversion graph: drag the end of the line to the right height.`}`, why:() => `The line starts at ${PTH([0, 0])}. Ten times the fact gives a point at the other end: ${uvC(P.a, X)} is ${abC(P)}${uvC(P.b, Y1)}.` },
    { plane:pl, st:st0, ans:{ x:X, y:Y1 },
      hs:[{ name:free ? "The point on the line" : "The end of the line", c:FCOL.g, dir:free ? "xy" : "y", at:s => [s.x, s.y], put:(s, x, y) => { if(free) s.x = snapQ(x, sx / 2, sx, X); s.y = snapQ(y, sy / 2, sy / 2, P.Y); return s; }, step:[sx / 2, sy / 2], say:s => `${uvC(P.a, s.x)}, ${uvC(P.b, s.y)}` }],
      draw:(s, g, how) => lineS(g, pl.win, gradS(s), 0, howC(how), how === "ans") + endQ(g.X(0), g.Y(0), "c", FCOL.ink, 4.4) + (how ? endQ(g.X(s.x), g.Y(s.y), "c", howC(how), 5) : ""),
      tell:s => free ? P.$ ? `The point is ${vs(s.x)} along and ${vs(s.y)} up.` : `The point is at ${uvC(P.a, s.x)} and ${uvC(P.b, s.y)}.` : sayE(P, X, s.y),
      chk:s => {
        const e = gradS(s) * X, d = Math.abs(e - Y1); if(d <= tol + 1e-6) return true;
        if(Math.abs(s.y - k * s.x) <= tol + 1e-6 && s.x < X * .45) return { nudge:`That point is close, but it is near ${PTH([0, 0])}, so a small slip there is a big one at the other end. Drag it further along the line.` };
        if(Math.abs(e - X / k) < tol * 3) return `That is the graph of ${uvC(P.a, P.f[1])} for ${uvC(P.b, P.f[0])}. Which number goes along the bottom?`;
        if(Math.abs(e - (X + P.f[1] - P.f[0])) < tol) return "That adds the same amount every time. It is multiplying that stays the same.";
        return e > Y1 ? `Too steep: your line says ${uvC(P.a, P.f[0])} is more than ${uvC(P.b, P.f[1])}.` : `Not steep enough: your line says ${uvC(P.a, P.f[0])} is less than ${uvC(P.b, P.f[1])}.`;
      } });
}
/* a graph from y = kx, with a fraction */
function cgDrawEq(level){
  const [n, d, X, Y, gx, gy] = pick([[3, 4, 12, 10, [2, 1], [2, 1]], [2, 3, 12, 10, [2, 1], [2, 1]], [5, 4, 12, 16, [2, 1], [2, 1]], [8, 5, 10, 16, [2, 1], [2, 1]], [2, 5, 20, 10, [5, 1], [2, 1]], [4, 3, 12, 16, [2, 1], [2, 1]], [5, 2, 10, 25, [2, 1], [5, 1]], [5, 6, 12, 10, [2, 1], [2, 1]]]), k = n / d, P = { a:{ n:"x" }, b:{ n:"y" }, gx, gy, Y }, pl = plC(P, { X, W:500, H:330, xt:null, yt:null }), E = vrH(DIRV(k)).replace(kN(k), FR(vs(n), vs(d))), sl = "Try a number for x that is easy to work with";
  pl.aria = "A grid. Drag the point, or choose it with the Tab key and move it with the arrow keys. The line goes from (0, 0) through the point.";
  return PADQ({ cat:"cg-draw", key:"deq" + n + d, q:`Draw the graph of ${E}. Drag the point until the line is right.`, why:() => `Choose a number for ${X_} that ${d} goes into. When ${EQ0(`${X_} = ${X}`)}, ${EQ0(`${Y_} = ${FR(vs(n), vs(d))} × ${X} = ${vs(k * X)}`)}. The gradient is ${FR(vs(n), vs(d))}: ${n} up for every ${d} across.` },
    { plane:pl, st:{ x:Math.round(X / 2), y:r6(Math.round((k < Y / X * .75 ? .8 : .3) * Y)) }, ans:{ x:X, y:r6(k * X) }, hs:[{ name:"The point on the line", c:FCOL.g, dir:"xy", at:s => [s.x, s.y], put:(s, x, y) => { s.x = snapQ(x, .5, 1, X); s.y = snapQ(y, .5, .5, Y); return s; }, step:[.5, .5] }],
      draw:(s, g, how) => lineS(g, pl.win, gradS(s), 0, howC(how), how === "ans") + endQ(g.X(0), g.Y(0), "c", FCOL.ink, 4.4) + (how ? endQ(g.X(s.x), g.Y(s.y), "c", howC(how), 5) : ""),
      tell:s => `The line goes through ${PTH([0, 0])} and ${PTH([s.x, s.y])}.`,
      chk:s => { const e = gradS(s) * X, d1 = Math.abs(e - k * X); if(d1 <= .5 + 1e-6) return true; if(Math.abs(s.y - k * s.x) <= .5 + 1e-6 && s.x < X * .45) return { nudge:`That point is close, but it is near ${PTH([0, 0])}, so a small slip there is a big one at the other end. Drag it further along the line.` }; return Math.abs(gradS(s) - d / n) < .06 ? `That is upside down: ${d} up for every ${n} across. The top number is the up.` : e > k * X ? "Too steep." : "Not steep enough."; } });
}
/* °C to °F, or to kelvins: the line doesn't start at (0, 0) */
function cgDrawT(level){
  const Z = pick([UZ.temp, UZ.temp, UZ.kelvin]), F_ = Z.id === "temp", X = 50, m = Z.m.v, y1 = Z.c + m * X, P = { a:Z.a, b:Z.b, gx:Z.gx, gy:Z.gy, Y:Z.Y }, pl = plC(P, { X, W:520, H:330 }), sy = Z.gy[1], tol = sy / 2;
  pl.aria = `A grid: ${Z.a.n} along the bottom, ${Z.b.n} up the side. Drag each end of the line, or choose an end with the Tab key and move it with the up and down arrow keys.`;
  return PADQ({ cat:"cg-lin", key:"dt" + Z.id, q:`${uvC(Z.a, 0)} is ${F_ ? "" : "about "}${uvC(Z.b, Z.c)}. ${F_ ? `Every ${uvC(Z.a, 5)} more is another ${uvC(Z.b, 9)}.` : `Every ${uvC(Z.a, 1)} more is another ${uvC(Z.b, 1)}.`} Draw the conversion graph: drag each end of the line.`, why:() => `At ${uvC(Z.a, 0)} the line is at ${vs(Z.c)}. At ${uvC(Z.a, X)} it is ${F_ ? NW(`${vs(Z.c)} + 10 × 9 = ${vs(y1)}`) : NW(`${vs(Z.c)} + 50 = ${vs(y1)}`)}. It is a straight line, but it doesn’t start at ${PTH([0, 0])}, so it isn’t a direct variation.` },
    { plane:pl, st:{ a:0, b:r6(sy * Math.round(Z.Y * .55 / sy)) }, ans:{ a:Z.c, b:y1 }, hs:[{ name:`The line at ${uvC(Z.a, 0)}`, c:CORA, dir:"y", at:s => [0, s.a], put:(s, x, y) => { s.a = snapQ(y, sy / 5, 0, Z.Y); return s; }, step:[1, sy / 5] }, { name:`The line at ${uvC(Z.a, X)}`, c:FCOL.g, dir:"y", at:s => [X, s.b], put:(s, x, y) => { s.b = snapQ(y, sy / 5, 0, Z.Y); return s; }, step:[1, sy / 5] }],
      draw:(s, g, how) => `<path d="M${f1q(g.X(0))} ${f1q(g.Y(s.a))}L${f1q(g.X(X))} ${f1q(g.Y(s.b))}" fill="none" stroke="${howC(how)}" stroke-width="3.2" stroke-linecap="round"${how === "ans" ? ' stroke-dasharray="8 6"' : ""}/>` + (how ? endQ(g.X(0), g.Y(s.a), "c", howC(how), 5) + endQ(g.X(X), g.Y(s.b), "c", howC(how), 5) : ""),
      tell:s => `${uvC(Z.a, 0)} is ${uvC(Z.b, s.a)}, and ${uvC(Z.a, X)} is ${uvC(Z.b, s.b)}.`,
      chk:s => { const A = Math.abs(s.a - Z.c) <= tol + 1e-6, B = Math.abs(s.b - y1) <= tol + 1e-6; if(A && B) return true; if(!A && s.a < tol) return `At ${uvC(Z.a, 0)} the line isn’t at 0. Read the first sentence again.`; if(A && Math.abs(s.b - m * X) <= tol) return `The other end is ${vs(m * X)} more than the start, so add the ${vs(Z.c)}.`; return A ? "The start is right. Check the other end." : B ? "The far end is right. Check the start." : "Check both ends."; } });
}

/* ---------- which scale fits? ---------- */
function cgFit(level){
  const P = prC(level, P => P.gy[0] / P.gy[1] > 1 || true, "f"), X = XC(P), y1 = r6(kC(P) * X), M = P.gy[0], n = P.Y / M, u = P.b, top = m => uvC(u, r6(m * n));
  return MC(OLQ(mqC(P, 1), { cat:"cg-fit", key:"fi" + P.id, after:true, only2:["zero", "far", "draw", "check"], view:"Make the graph", q:`${cap(factC(P))}. You are making a graph for up to ${uvC(P.a, X)}. Your grid has ${wordN(n)} big squares up the side. How much should each one be worth?`, opts:[M, M / 2, M * 2, M * 10].map(m => uvC(u, r6(m))), whys:[null, `Then the side stops at ${top(M / 2)}, and the line goes off the top.`, `It fits, but the side goes up to ${top(M * 2)}, so the line only uses about half of the grid. It is harder to read.`, `Then the side goes up to ${top(M * 10)}, and the line is squashed along the bottom.`], why:() => `${uvC(P.a, X)} is ${abC(P)}${uvC(u, y1)}, so the side has to go up to at least that. ${cap(wordN(n))} big squares of ${uvC(u, M)} make ${uvC(u, P.Y)}. The line fits, and it uses most of the grid.` }));
}

/* ---------- past the edge ---------- */
function cgEdge(level){
  const sp = level === "spicy", md = level === "medium", P = prC(level, P => P.off && (!sp || P.id !== "screen"), "e"), k = kC(P), i = rnd(0, P.off.length - 1), z = P.off[i], tol = P.gy[1] / 2, E = uvC(P.a, XC(P)), Eb = uvC(P.b, P.Y);
  const mq = tab => mqC(P, 3, i), O = o => OLQ(mq(), Object.assign({ cat:"cg-edge", after:true, only2:["stuck", "zoom", "two", "why"], view:"Off the edge", pic:readPic(P) }, o));
  if(level === "sweet" || level === "mild"){
    const y0 = r6(k * z.base), y1 = r6(k * z.v), b1 = boxC(P, z.base, false), f2 = F(y1, { w:"wide", tol:tol * z.mult, unit:P.b.s || P.b.n, al:`the number of ${P.b.n}`, slips:slipR(y1, tol * z.mult, [[y0, `That is for ${uvC(P.a, z.base)}. ${vs(z.v)} is ${vs(z.mult)} times as much.`], [y0 + z.v - z.base, `Going from ${vs(z.base)} to ${vs(z.v)} is multiplying by ${vs(z.mult)}, not adding.`], [y0 * z.mult / 10, `Check: ${NW(`${vs(z.base)} × ? = ${vs(z.v)}`)}`], [y0 * z.mult * 10, `Check: ${NW(`${vs(z.base)} × ? = ${vs(z.v)}`)}`]]) });
    const why = () => `${NW(`${vs(z.base)} × ${vs(z.mult)} = ${vs(z.v)}`)}. ${cap(uvC(P.a, z.base))} is ${cvU(P, P.b, y0)}, so ${uvC(P.a, z.v)} is ${abC(P)}${NW(`${cv(P, y0)} × ${vs(z.mult)} = ${vs(r6(cvN(P, y0) * z.mult))}`)}. That works because the graph starts at ${PTH([0, 0])}.`;
    return level === "sweet" ? NUMQ(O({ key:"ed" + P.id, q:`${nbC(z.say)} The graph stops at ${E}. How many ${P.b.n} is that?`, why }), [b1, f2], `${uvC(P.a, z.base)} is @0@|${uvC(P.a, z.v)} is @1@`) : NUMQ(O({ key:"ed" + P.id, q:`${nbC(z.say)} The graph stops at ${E}. How many ${P.b.n} is that?`, why }), [f2], `@0@`);
  }
  const [tot, parts] = P.two, yt = r6(k * tot);
  if(sp){ /* the other way: start from the side, past the top */
    const B = r6(k * z.v), A = z.v, t = P.gx[1] / 2 * z.mult, b0 = r6(B / z.mult);
    return NUMQ(O({ key:"eb" + P.id, q:`The side of this graph stops at ${Eb}. How many ${P.a.n} is ${uvC(P.b, B)}?`, why:() => `${NW(`${vs(b0)} × ${vs(z.mult)} = ${vs(B)}`)}. ${uvC(P.b, b0)} is ${abC(P)}${uvC(P.a, z.base)}, so it is ${abC(P)}${uvC(P.a, A)}. The graph starts at ${PTH([0, 0])}, so multiplying works on both axes.` }), [F(A, { w:"wide", tol:t, unit:P.a.s || P.a.n, al:`the number of ${P.a.n}`, slips:slipR(A, t, [[B * k, `That multiplies. Going from ${P.b.n} back to ${P.a.n}, start on the other axis.`], [z.base, `That is for ${uvC(P.b, b0)}. Now multiply by ${vs(z.mult)}.`]]) })], "@0@");
  }
  const say = parts.map(v => vs(v)).join(" + ");
  return NUMQ(O({ key:"et" + P.id, q:`The graph stops at ${E}. How many ${P.b.n} is ${uvC(P.a, tot)}?`, only2:["stuck", "zoom", "two", "why"], why:() => `Break it up: ${NW(`${say} = ${vs(tot)}`)}. Reading each part gives ${NW(`${parts.map(v => cv(P, r6(k * v))).join(" + ")}`)}, which is ${cvU(P, P.b, yt)}. The graph starts at ${PTH([0, 0])}, so the parts add up.` }), [F(yt, { w:"wide", tol:tol * parts.length, unit:P.b.s || P.b.n, al:`the number of ${P.b.n}`, slips:slipR(yt, tol * parts.length, [[tot / k, `That goes the wrong way. ${vs(tot)} is a number of ${P.a.n}.`], [k * XC(P), `That is for ${E}. There is more to add.`], [k * XC(P) + tot - XC(P), `${uvC(P.a, tot - XC(P))} more isn’t ${uvC(P.b, tot - XC(P))} more. Read that part from the graph as well.`]]) })], "@0@");
}

/* ---------- the equation ---------- */
const EQP = { mild:["inch", "mile", "acre", "speed"], medium:["mile", "kg", "foot", "acre", "speed", "knot", "gallon", "tyre"], spicy:["mile", "kg", "foot", "speed", "acre"] };
function cgEq(level){
  const rev = level === "spicy", P = pairOf(pick(EQP[level])), k = kC(P), A = rev ? P.b : P.a, B = rev ? P.a : P.b, r = rev ? rat(P.f[0], P.f[1]).v : k, R = VR(1, r), [a, b] = rev ? [P.f[1], P.f[0]] : P.f, ask = `${cap(factC(P))}. ${X_} is the number of ${A.n}, and ${Y_} is the number of ${B.n}.`;
  const o = OLQ(mqC(P, rev ? 5 : 1), { cat:"cg-eq", key:"eq" + P.id, after:true, only2:rev ? ["two5", "grad", "mean", "prod"] : ["zero", "far", "draw", "check", "eq"], set:{ lvl:"c" }, view:rev ? "Swap the axes" : "Make the graph", q:`${ask} ${level === "mild" ? "Which equation is right?" : "Write the equation of the graph."}`, why:() => `The graph starts at ${PTH([0, 0])}, so ${vrG(1)}. ${K_} is the number of ${B.n} for one ${A.one}: ${EQ0(`${FR(vs(b), vs(a))}${kN(r) === ratH(rat(b, a)) ? "" : ` = ${kN(r)}`}`)}. So ${vrH(R)}.` });
  if(level === "mild") return MC(Object.assign(o, { opts:[vrH(R), vrH(DIRV(1 / r)), EQ0(`${Y_} = ${X_} ${b > a ? "+" : "−"} ${vs(Math.abs(b - a))}`), vrH(DIRV(b))], whys:[null, `Try ${EQ0(`${X_} = ${vs(a)}`)}. It should give ${vs(b)}.`, `That works for ${uvC(A, a)}, but at ${EQ0(`${X_} = 0`)} it doesn’t give 0.`, `${vs(b)} is for ${uvC(A, a)}, not for 1.`] }));
  return VARQ(o, R, { thru:[a, b], slips:[[x => a / b * x, rev ? `That changes ${B.n} to ${A.n}. Here ${X_} is the number of ${A.n}.` : `Try ${EQ0(`${X_} = ${vs(a)}`)}. It should give ${vs(b)}.`], [x => b * x, `${vs(b)} is for ${uvC(A, a)}. ${K_} is for one ${A.one}.`]] });
}
const pairOf = id => UPR.find(P => P.id === id);

/* ---------- swap the axes ---------- */
function cgSwap(level){
  const P = level === "spicy" ? pick([curBy("British pounds"), curBy("Fijian dollars"), curBy("euros")]) : pairOf(pick(["inch", "hand", "mile", "acre", "tbsp", "speed"])), k = kC(P), q = rat(P.f[0], P.f[1]).v;
  return withS(FORMQ(OLQ(mqC(P, 5), { cat:"cg-swap", key:"sw" + P.id, after:true, only2:["two5", "grad", "mean", "prod"], view:"Swap the axes", q:`${cap(factC(P))}. This is the graph. Then it is drawn again with ${P.b.n} along the bottom.`, pic:picV(plC(P), [lnC(k), PTV([XC(P), r6(k * XC(P))], CTEA, { t:`(${vs(XC(P))}, ${vs(r6(k * XC(P)))})`, at:"l" })], "A conversion graph with one point marked"), why:() => `Gradient is up ÷ across: ${NW(`${vs(r6(k * XC(P)))} ÷ ${vs(XC(P))} = ${kN(k)}`)}, the number of ${P.b.n} for one ${P.a.one}. With the axes swapped it is ${NW(`${vs(XC(P))} ÷ ${vs(r6(k * XC(P)))} = ${kN(q)}`)}, the number of ${P.a.n} for one ${P.b.one}. Each gradient is the reciprocal of the other.` }),
    [rowNum("The gradient of this graph is", k, { w:"co", frac:!isR2(k), al:"the gradient", slips:slipL(k, [[q, "That is across ÷ up. Gradient is up ÷ across."]]) }), rowPick("It is the number of", [[`${P.b.n} for one ${P.a.one}`], [`${P.a.n} for one ${P.b.one}`, `Go 1 across: that is one ${P.a.one}. How far up does the line go?`]]), rowNum("Drawn again, the gradient is", q, { w:"co", frac:!isR2(q * 10), al:"the gradient with the axes swapped", slips:slipL(q, [[k, `It changes: now one step across is one ${P.b.one}.`], [-k, "Swapping the axes doesn’t make the line go down."], [-q, "Swapping the axes doesn’t make the line go down."]]) })]), {});
}

/* ---------- two currencies on one graph ---------- */
/* [one, the other, dollars] that read on the small squares */
const DUO = [["New Zealand dollars", "euros"], ["Singapore dollars", "British pounds"], ["New Zealand dollars", "British pounds"], ["Fijian dollars", "euros"]];
function duoC(){ const [P, R] = pick(DUO).map(curBy), Y = P.Y, G = { a:AUD, b:{ n:"what you get", s:"" }, gx:[200, 50], gy:[200, 50], Y, f:P.f }, pl = plC(G, { X:1000, yt:"What you get", W:470, H:330 }), L = [[P, CPUR], [R, CORA]];
  const nm = (Q, c, up) => ({ raw:g => { const x = up ? 690 : 610, y = kC(Q) * x; return `<text x="${f1q(g.X(x) + (up ? -14 : 8))}" y="${f1q(g.Y(y) + (up ? -4 : 20))}" text-anchor="${up ? "end" : "start"}" font-size="14.5" class="halo ui" fill="${c}">${cap(Q.b.n)}</text>`; } });
  return { P, R, G, pic:ex => { const lay = [lnC(kC(P), 0, CPUR), lnC(kC(R), 0, CORA), nm(P, CPUR, true), nm(R, CORA, false)].concat(ex || []); return ex ? picV(pl, lay, "Two conversion graphs on one grid") : gdPic(G, pl, lay, [[kC(P), 0, CPUR], [kC(R), 0, CORA]], `Two conversion graphs on one grid, both from (0, 0): Australian dollars along the bottom, ${P.b.n} and ${R.b.n} up the side`); } };
}
const ratesC = (P, R) => `On one day, ${uvC(AUD, 100)} bought ${uvC(P.b, P.f[1])}, or ${uvC(R.b, R.f[1])}.`;
function cgTwo(level){
  const D = duoC(), { P, R } = D, v = pick([500, 500, 750, 250].filter(v => [P, R].every(Q => onSq(kC(Q) * v, 25)))), box = Q => { const a = r6(kC(Q) * v), O = Q === P ? R : P; return { w:"wide", tol:25, al:`the number of ${Q.b.n}`, slips:slipR(a, 25, [[kC(O) * v, `That is from the ${O.b.n} line.`], [ones(a, [200, 50]), "Each small square is 50, not 1."]]) }; };
  return FORMQ({ cat:"cg-cur", key:"tw" + P.f[1] + R.f[1], q:`${ratesC(P, R)} You have ${uvC(AUD, v)}.`, pic:D.pic(), pic2:() => D.pic([rdC([v, kC(P) * v], false, CPUR), rdC([v, kC(R) * v], false, CORA)]), why:() => `Up from ${vs(v)}, one line gives ${uvC(P.b, r6(kC(P) * v))} and the other gives ${uvC(R.b, r6(kC(R) * v))}. You get more ${P.b.n} for the same money, so each one is worth less.` },
    [rowNum(`${cap(P.b.n)}`, r6(kC(P) * v), box(P)), rowNum(`${cap(R.b.n)}`, r6(kC(R) * v), box(R)), rowPick(`So one ${R.b.one} is worth`, [[`more than one ${P.b.one}`], [`less than one ${P.b.one}`, `You get more ${P.b.n} for the same money. So is each one worth more, or less?`]])]);
}
function cgChain(level){
  const D = duoC(), up = Math.random() < .5, [S, T] = up ? [D.R, D.P] : [D.P, D.R], v = pick([250, 500, 750].filter(v => onSq(kC(S) * v, 50))), a = r6(kC(S) * v), b = r6(kC(T) * v), who = pick(PEOPLE);
  return NUMQ({ cat:"cg-chain", key:"ch" + S.f[1] + T.f[1], calc:false, q:`${ratesC(D.P, D.R)} ${who} comes home with ${uvC(S.b, a)}. How many ${T.b.n} is that worth?`, pic:D.pic(), pic2:() => D.pic([rdC([v, a], true, S === D.P ? CPUR : CORA), rdC([v, b], false, T === D.P ? CPUR : CORA)]), why:() => `Start at ${vs(a)} up the side, go across to the ${S.b.n} line and down: ${uvC(AUD, v)}. Then go from there to the ${T.b.n} line: ${uvC(T.b, b)}. The two lines share the Australian dollars.` },
    [F(b, { w:"wide", tol:50, unit:T.b.n, al:`the number of ${T.b.n}`, slips:slipR(b, 50, [[v, `That is the number of Australian dollars. Now go to the ${T.b.n} line.`], [kC(T) * a, `${vs(a)} is a number of ${S.b.n}. Find the Australian dollars first.`]]) })], "@0@");
}

/* ---------- linear, but is it a direct variation? ---------- */
const tPlane = (Z, o) => plC({ a:Z.a, b:Z.b, gx:Z.gx, gy:Z.gy, Y:Z.Y }, Object.assign({ X:50 }, o || {}));
const tPic = Z => { const pl = tPlane(Z); return gdPic(null, pl, [lnC(Z.m.v, Z.c)], [[Z.m.v, Z.c]], `A straight line that starts at ${Z.c} on the side axis: ${Z.a.n} along the bottom, ${Z.b.n} up the side`); };
const tmq = Z => ({ tab:4, kind:Z.id, i:0, lvl:"b" });
function cgZero(level){
  const Z = pick([UZ.temp, UZ.temp, UZ.kelvin]), v = pick([10, 20]), f = x => r6(Z.c + Z.m.v * x), ab = Z.ex ? "" : "about ";
  return withS(FORMQ(OLQ(tmq(Z), { cat:"cg-lin", key:"ze" + Z.id, after:true, only2:["read", "try", "start", "name"], view:"Does it start at zero?", q:`This graph changes ${uvC(Z.a, 0).replace(/^0\s*/, "")} to ${Z.b.s}. ${uvC(Z.a, v)} is ${ab}${uvC(Z.b, f(v))}.`, pic:tPic(Z), why:() => `${uvC(Z.a, 0)} is ${ab}${uvC(Z.b, Z.c)}, so the line doesn’t start at ${PTH([0, 0])}. ${uvC(Z.a, 2 * v)} is ${ab}${uvC(Z.b, f(2 * v))}, not ${vs(2 * f(v))}. It is a straight line, but it isn’t a direct variation: doubling doesn’t work.` }),
    [rowNum(`${uvC(Z.a, 0)} is ${ab}`.trim(), Z.c, { w:"co", tol:Z.gy[1] / 2, unit:Z.b.s, al:`0 degrees Celsius in ${Z.b.n}`, slips:slipR(Z.c, Z.gy[1] / 2, [[0, "Look where the line starts, on the side."]]) }), rowNum(`${uvC(Z.a, 2 * v)} is ${ab}`.trim(), f(2 * v), { w:"co", tol:Z.gy[1] / 2, unit:Z.b.s, al:`${2 * v} degrees Celsius in ${Z.b.n}`, slips:slipR(f(2 * v), Z.gy[1] / 2, [[2 * f(v), "That doubles the first one. Read the graph and see."]]) }), rowPick("The graph is", [["linear, but not a direct variation"], ["linear, and a direct variation", `A direct variation starts at (0, 0), and doubling works.`], ["not linear", "Linear means that it is a straight line."]])]), {});
}
function cgTemp(level){
  const Z = UZ.temp, f = x => r6(Z.c + Z.m.v * x), [v, s1] = pick([[25, "It is 25 °C at the beach."], [15, "A cold drink is 15 °C."], [35, "A hot day is 35 °C."], [40, "A heatwave gets to 40 °C."]]), [w, s2] = pick([[104, "A thermometer from the USA says 104 °F."], [86, "The water in a pool is 86 °F."], [50, "A fridge in the USA is at 50 °F, which is too warm."], [68, "A room in New York is at 68 °F."]].filter(z => (z[0] - 32) / 1.8 !== v)), x = r6((w - 32) / 1.8);
  return NUMQ({ cat:"cg-lin", key:"te", calc:false, q:nbC(`${s1} ${s2} Read the graph both ways.`), pic:tPic(Z), pic2:() => picV(tPlane(Z), [lnC(Z.m.v, Z.c), rdC([v, f(v)], false, CORA), rdC([x, w], true, CPUR)], "The graph with both readings drawn on it"), why:() => `${uvC(Z.a, v)} is ${uvC(Z.b, f(v))}, and ${uvC(Z.b, w)} is ${uvC(Z.a, x)}. You read it the same way as any other conversion graph, but it starts at 32 on the side, not at 0.` },
    [F(f(v), { w:"co", tol:5, unit:"°F", al:"degrees Fahrenheit", slips:slipR(f(v), 5, [[1.8 * v, "Don’t forget the start: 0 °C is 32 °F."], [ones(f(v), Z.gy), "Each small square up the side is 10, not 1."]]) }), F(x, { w:"co", tol:2.5, unit:"°C", al:"degrees Celsius", slips:slipR(x, 2.5, [[w / 1.8, "Don’t forget the start: 0 °C is 32 °F."], [f(w), "That starts on the wrong axis. Start on the side, at the °F."]]) })], `${uvC(Z.a, v)} is @0@|${uvC(Z.b, w)} is @1@`);
}
/* an exchange office that takes a fee first */
const FEES = [[10, "euros", .6], [10, "British pounds", .5], [20, "British pounds", .5], [5, "euros", .6], [10, "Singapore dollars", .9], [20, "US dollars", .65]];
function cgFee(level){
  const [fee, cur, r] = pick(FEES), P = curBy(cur), a = 100, y1 = r6(r * (a - fee)), y2 = r6(r * (2 * a - fee));
  return withS(FORMQ({ cat:"cg-lin", key:"fe" + fee + cur, calc:true, q:`An exchange office takes a fee of $${fee}. Then you get ${r} ${cur} for every Australian dollar that is left.`, pic2:() => picV(plC({ a:AUD, b:P.b, gx:[50, 10], gy:[50, 10], Y:Math.ceil(r * 250 / 50) * 50 }, { X:250, W:430, H:260 }), [{ fn:x => r * (x - fee), from:fee, c:CTEA, sw:3 }, PTV([a, y1], CORA, { t:`(${a}, ${vs(y1)})`, at:"b" }), PTV([2 * a, y2], CORA, { t:`(${2 * a}, ${vs(y2)})`, at:"b" }), PTV([fee, 0], CPUR, { t:"" })], "The graph of what you get: a straight line that starts to the right of zero"), why:() => `${NW(`(${a} − ${fee}) × ${r} = ${vs(y1)}`)}, and ${NW(`(${2 * a} − ${fee}) × ${r} = ${vs(y2)}`)}. Twice the dollars gives more than twice the ${cur}, because you only pay the fee once. The graph is a straight line, but it doesn’t start at ${PTH([0, 0])}.` },
    [rowNum(`For $${a} you get`, y1, { w:"co", unit:cur, al:`the number of ${cur} for $${a}`, slips:slipL(y1, [[r * a, "Take the fee off first."], [r * a - fee, `The fee is ${fee} Australian dollars. Take it off before you change the money.`]]) }), rowNum(`For $${2 * a} you get`, y2, { w:"co", unit:cur, al:`the number of ${cur} for $${2 * a}`, slips:slipL(y2, [[2 * y1, "That doubles the first one. You only pay the fee once: work it out."], [r * 2 * a, "Take the fee off first."], [r * 2 * a - fee, `The fee is ${fee} Australian dollars. Take it off before you change the money.`]]) }), rowPick("Is it a direct variation?", [["No"], ["Yes", "Twice the dollars has to give exactly twice as much."]])]), {});
}
const LINEARS = { dir:[["Miles and kilometres", "0 miles is 0 km"], ["Kilograms and pounds", "0 kg is 0 pounds"], ["Kilometres and metres", "0 km is 0 m"], ["Australian dollars and euros, with no fee", "$0 is 0 euros"], ["US gallons and litres", "0 gallons is 0 L"], ["Hours and minutes", "0 hours is 0 minutes"], ["Hectares and square metres", "0 ha is 0 m²"]], lin:[["Degrees Celsius and degrees Fahrenheit", "0 °C is 32 °F"], ["Degrees Celsius and kelvins", "0 °C is about 273 K"], ["Australian dollars and euros, when a $10 fee is taken first", "$10 is 0 euros, so $0 isn’t on it"], ["Kilometres in a taxi and the fare, with $6 to start", "0 km is $6"]] };
function cgSort(level){
  const R = shuffle(LINEARS.dir).slice(0, 3).map(z => z.concat("dir")).concat([LINEARS.lin[0]].concat(shuffle(LINEARS.lin.slice(1)).slice(0, 1)).map(z => z.concat("lin")));
  return SORTQ({ cat:"cg-lin", key:"so", q:"Each pair makes a straight-line graph. Which ones are direct variations?", nudge:"If one is 0, is the other one 0?", why:() => `A direct variation starts at ${PTH([0, 0])}. These don’t: ${R.filter(z => z[2] === "lin").map(z => `${lc(z[0])} (${z[1]})`).join("; ")}.` }, R.map(z => [z[0], z[2]]), [["dir", "Direct"], ["lin", "Not direct"]]);
}

/* ---------- compare two amounts in different units ---------- */
/* id, a number of a, a number of b, the story, the line, [right, wrong] when a is more, and when b is more */
const COMP = [
  { id:"inch", v:14, w:40, q:"One shelf is 14 inches deep. Another is 40 cm deep.", r:"The deeper shelf is the", o:["14 inch one", "40 cm one"] },
  { id:"cup", v:7, w:2000, q:"One jug holds 7 cups. Another holds 2000 mL.", r:"The jug that holds more is the", o:["7 cup one", "2000 mL one"] },
  { id:"tbsp", v:7, w:120, q:"One bottle holds 7 tablespoons. Another holds 120 mL.", r:"The bottle that holds more is the", o:["7 tablespoon one", "120 mL one"] },
  { id:"hand", v:16, w:150, q:"One horse is 16 hands high. Another is 150 cm high.", r:"The taller horse is the", o:["16 hand one", "150 cm one"] },
  { id:"mile", v:45, w:60, q:"A car in the USA goes 45 miles in an hour. A car in Australia goes 60 km in an hour.", r:"The faster car is", o:["in the USA", "in Australia"] },
  { id:"kg", v:25, w:50, q:"An airline lets each bag have a mass of 50 pounds. Ana’s bag has a mass of 25 kg.", r:"Ana’s bag is", o:["over the limit", "under the limit"] },
  { id:"foot", v:60, w:20, q:"A yacht is 60 feet long. A mooring takes boats up to 20 m long.", r:"The yacht", o:["is too long", "fits"] },
  { id:"acre", v:40, w:14, q:"One farm is 40 acres. Another is 14 hectares.", r:"The bigger farm is the", o:["40 acre one", "14 hectare one"] },
  { id:"speed", v:25, w:80, q:"A motorbike is going at 25 m/s. The speed limit is 80 km/h.", r:"The motorbike is", o:["over the limit", "under the limit"] },
  { id:"screen", v:60, w:140, q:"One TV is 60 inches from corner to corner. Another is 140 cm.", r:"The bigger TV is the", o:["60 inch one", "140 cm one"] },
  { id:"knot", v:40, w:65, q:"The wind at one beach is 40 knots. At another it is 65 km/h.", r:"The stronger wind is", o:["40 knots", "65 km/h"] },
  { id:"gallon", v:20, w:85, q:"One fish tank holds 20 US gallons. Another holds 85 L.", r:"The tank that holds more is the", o:["20 gallon one", "85 L one"] },
  { id:"tyre", v:32, w:250, q:"The sticker on a car says 250 kPa. The gauge on the tyre pump says 32 psi.", r:"The tyre needs", o:["less air", "more air"] }
];
/* past the edge of the graph: a number in tens, hundreds or thousands of what it shows */
const COMPX = [
  { id:"mile", v:240, w:350, m:10, q:"A road trip in the USA is 240 miles. One in Australia is 350 km.", r:"The longer trip is", o:["in the USA", "in Australia"] },
  { id:"knot", v:460, w:800, m:10, q:"One plane flies at 460 knots. Another flies at 800 km/h.", r:"The faster plane flies at", o:["460 knots", "800 km/h"] },
  { id:"kg", v:480, w:1200, m:10, q:"A horse has a mass of 480 kg. A float can carry up to 1200 pounds.", r:"The horse is", o:["over the limit", "under the limit"] },
  { id:"foot", v:38000, w:10000, m:1000, q:"One plane flies at 38 000 feet. Another flies at 10 000 m.", r:"The higher plane is at", o:["38 000 feet", "10 000 m"] },
  { id:"gallon", v:15000, w:50000, m:1000, q:"A pool in the USA holds 15 000 US gallons. A pool in Australia holds 50 000 L.", r:"The pool that holds more is", o:["in the USA", "in Australia"] },
  { id:"speed", v:240, w:800, m:10, q:"One plane flies at 240 m/s. Another flies at 800 km/h.", r:"The faster plane flies at", o:["240 m/s", "800 km/h"] },
  { id:"acre", v:450, w:200, m:10, q:"One farm is 450 acres. Another is 200 hectares.", r:"The bigger farm is the", o:["450 acre one", "200 hectare one"] }
];
const compBy = level => { const L = (level === "spicy" ? COMPX : COMP).filter(z => POOLC[level].some(P => P.id === z.id)), P = prC(level, P => L.some(z => z.id === P.id), "c"); return L.find(z => z.id === P.id); };
function cgComp(level){
  const z = compBy(level), P = pairOf(z.id), k = kC(P), y = r6(k * z.v), m = z.m || 1, tol = P.gy[1] / 2 * m, A = y > z.w, o = A ? z.o : [z.o[1], z.o[0]], base = r6(z.v / m);
  return withS(FORMQ({ cat:"cg-comp", key:"co" + z.id, calc:m > 1, q:nbC(z.q), pic:readPic(P), pic2:() => picV(plC(P), [lnC(k), rdC([base, r6(k * base)], false)], "The graph, with the reading drawn on it"), why:() => `${z.m ? `Read ${uvC(P.a, base)}: ${cvU(P, P.b, r6(k * base))}. So ` : ""}${uvC(P.a, z.v)} is ${m > 1 ? `${abC(P)}${uvC(P.b, r6(cvN(P, r6(k * base)) * m))}` : cvU(P, P.b, y)}. That is ${A ? "more" : "less"} than ${uvC(P.b, z.w)}.` },
    [rowNum(`${uvC(P.a, z.v)} is ${abC(P)}`.trim(), y, { w:wdC(y), tol, unit:P.b.s || P.b.n, al:`${plainT(uvC(P.a, z.v))} in ${P.b.n}`, slips:slipR(y, tol, [[z.v / k, `That starts on the wrong axis. ${vs(z.v)} is a number of ${P.a.n}.`], [m === 1 ? ones(y, P.gy) : null, sqW(P.b, P.gy[1])], [m > 1 ? k * base : null, `That is for ${uvC(P.a, base)}. ${vs(z.v)} is ${vs(m)} times as much.`]]) }), rowPick(z.r, [[o[0]], [o[1], `Compare them in the same unit: is ${cv(P, y)} more than ${vs(z.w)}?`]])]), {});
}

/* ---------- spot the mistake ---------- */
function cgMis(level){
  const who = pick(PEOPLE), W0 = pick({ sweet:["short", "add", "sq"], mild:["sq", "axis", "one", "add"], medium:["back", "temp", "zero", "one"], spicy:["worth", "neg", "zero", "temp", "back"] }[level]), Z = (q, L, r, w, y, o) => MISV("cg-mis", W0, q, L, r, w, y, o);
  if(W0 === "short") return Z(`${who} is changing 12 inches to centimetres.`, ["A centimetre is shorter than an inch", "So there will be fewer than 12 centimetres"], "The first line is right. But shorter ones mean that you need more of them", [["An inch is shorter than a centimetre", "2 inches is about 5 cm. Which one do you need fewer of?"], ["It has to be exactly 12 centimetres", "That is only true if they are the same length."], ["Nothing", "Would 12 centimetres reach as far as 12 inches?"]], () => `2 inches is about 5 cm, so 12 inches is about 30 cm. The smaller the unit, the more of them you need.`);
  if(W0 === "add"){ const [a, b, x, u, w] = pick(level === "sweet" ? [[2, 5, 20, "inches", "cm"], [2, 5, 16, "inches", "cm"]] : [[5, 8, 50, "miles", "km"], [5, 11, 40, "kg", "pounds"]]); return Z(`${a} ${u} is about ${b} ${w}. ${who} works out ${x} ${u}.`, [`${b} is ${b - a} more than ${a}`, `So ${x} ${u} is about ${x + b - a} ${w}`], "The fact has to be multiplied, not added to", [[`It should be ${x - b + a} ${w}`, `${a} ${u} is about ${b} ${w}, so the second number is bigger.`], [`${b} isn’t ${b - a} more than ${a}`, "It is. But does that stay the same?"], ["Nothing", `0 ${u} would be ${b - a} ${w}. Does that make sense?`]], () => `${x} is ${NW(`${a} × ${x / a}`)}, so it is about ${NW(`${b} × ${x / a} = ${b * x / a}`)} ${w}. Adding ${b - a} would mean that 0 ${u} is ${b - a} ${w}.`); }
  if(W0 === "sq"){ const P = pairOf(pick(level === "sweet" ? ["inch", "hand"] : ["mile", "kg"])), v = { inch:14, hand:17, mile:30, kg:20 }[P.id], y = r6(kC(P) * v), [M, m] = P.gy, n = Math.floor(y / M + 1e-9) * M, q = Math.round((y - n) / m), U = P.b.s || P.b.n; return Z(`${who} reads ${uvC(P.a, v)} from the graph.`, [`The point is ${q === 1 ? "1 small square" : `${q} small squares`} above ${n}`, `So it is ${n + q} ${U}`], `Each small square is ${m} ${U}, not 1`, [[`The point isn’t ${q === 1 ? "1 small square" : `${q} small squares`} above ${n}`, "Count them: it is. How much is each one worth?"], ["It should start on the other axis", `${v} is a number of ${P.a.n}, so it starts along the bottom.`], ["Nothing", `How many small squares are there from ${n} to ${n + M}?`]], () => `${M / m} small squares make ${M}, so each one is ${m}. ${NW(`${n} + ${q === 1 ? m : `${q} × ${m}`} = ${n + q * m}`)}, so it is ${P.ex ? "" : "about "}${n + q * m} ${U}.`, { pic:picV(plC(P), [lnC(kC(P)), rdC([v, y], false)], "The graph, with the reading drawn on it") }); }
  if(W0 === "axis"){ const P = pairOf(pick(["mile", "kg"])), w = P.id === "mile" ? 40 : 33, x = r6(w / kC(P)), y = Math.round(w * kC(P)); return Z(`A sign says ${uvC(P.b, w)}. ${who} wants it in ${P.a.n}.`, [`Start at ${w} along the bottom`, "Go up to the line, then across", `It is about ${y} ${P.a.n}`], `${w} is a number of ${P.b.n}, so start up the side`, [["Go down to the line, not up", "The line is above the bottom axis."], [`It should be ${NW(`${w} × 2 = ${w * 2}`)} ${P.a.n}`, "Where does the 2 come from?"], ["Nothing", `One ${P.a.one} is ${P.cmp[1]} than one ${P.b.one}. So should there be more ${P.a.n}, or fewer?`]], () => `Start at ${w} up the side, go across to the line, then down: about ${vs(x)} ${P.a.n}. One ${P.a.one} is ${P.cmp[1]} than one ${P.b.one}, so there are fewer of them.`); }
  if(W0 === "one"){ const P = prC(level, P => !P.ex, "m"); return Z(`${who} knows one fact: ${factC(P)}.`, ["A line needs two points", "I only have one, so I can’t draw the graph"], `There is another point: 0 ${P.a.n} is 0 ${P.b.n}`, [["A line only needs one point", "Many lines go through one point."], ["A conversion graph needs at least five points", "Two points are enough for a straight line. More are a good check."], ["Nothing", `What is 0 ${P.a.n} in ${P.b.n}?`]], () => `The line goes from ${PTH([0, 0])} through ${PTH(P.f)}. It helps to use a point further along: ${uvC(P.a, XC(P))} is about ${uvC(P.b, r6(kC(P) * XC(P)))}.`); }
  if(W0 === "back"){ const [P, w] = pick([["mile", 80], ["kg", 44], ["speed", 90], ["gallon", 76]].map(z => [pairOf(z[0]), z[1]])), k = kC(P), x = r6(w / k); return Z(`${vrH(DIRV(k))} changes ${P.a.n} (${X_}) to ${P.b.n} (${Y_}). ${who} changes ${uvC(P.b, w)} to ${P.a.n}.`, [NW(`${w} × ${vs(k)} = ${vs(r6(w * k))}`), `So it is ${abC(P)}${vs(r6(w * k))} ${P.a.n}`], `${w} is ${Y_}, not ${X_}, so divide by ${vs(k)}`, [[`It should be ${NW(`${w} + ${vs(k)}`)}`, "The equation multiplies. Going back undoes that."], [`${NW(`${w} × ${vs(k)}`)} isn’t ${vs(r6(w * k))}`, "It is. But is it the right thing to do?"], ["Nothing", `One ${P.a.one} is ${P.cmp[1]} than one ${P.b.one}. So should the number get bigger, or smaller?`]], () => `${EQ0(`${w} = ${vs(k)}${X_}`)}, so ${EQ0(`${X_} = ${w} ÷ ${vs(k)} = ${vs(x)}`)}. It is ${abC(P)}${uvC(P.a, x)}.`); }
  if(W0 === "temp"){ const v = pick([10, 15, 20]), y = r6(32 + 1.8 * v); return Z(`${uvC(UU.C, v)} is ${uvC(UU.F, y)}. ${who} works out ${uvC(UU.C, 2 * v)}.`, [`${2 * v} is twice ${v}`, NW(`2 × ${y} = ${2 * y}`), `So ${uvC(UU.C, 2 * v)} is ${uvC(UU.F, 2 * y)}`], `Doubling only works if the graph starts at (0, 0). ${uvC(UU.C, 0)} is ${uvC(UU.F, 32)}`, [[`It should be ${NW(`${y} + ${v} = ${y + v}`)}`, "One degree Celsius isn’t the same step as one degree Fahrenheit."], ["The graph isn’t a straight line", "It is: every 5 °C more is another 9 °F."], ["Nothing", `Then 0 °C would be 0 °F. Is it?`]], () => `Every 5 °C more is another 9 °F. From ${v} to ${2 * v} is ${wordN(v / 5)} lots of 5, so add ${NW(`${v / 5} × 9 = ${v / 5 * 9}`)}: ${NW(`${y} + ${v / 5 * 9} = ${r6(32 + 3.6 * v)}`)}. It is ${uvC(UU.F, r6(32 + 3.6 * v))}.`); }
  if(W0 === "zero") return Z(`${uvC(UU.C, 20)} is ${uvC(UU.F, 68)}. ${who} draws the graph.`, [`One point is ${PTH([20, 68])}`, `Every conversion graph starts at ${PTH([0, 0])}`, "Join them with a straight line"], `${uvC(UU.C, 0)} is ${uvC(UU.F, 32)}, so this one starts at 32`, [["The graph should be a curve", "Every 5 °C more is another 9 °F, so it is a straight line."], [`The point should be ${PTH([68, 20])}`, "That is right only if °F go along the bottom."], ["Nothing", "Water freezes at 0 °C. What is that in °F?"]], () => `The line goes through ${PTH([0, 32])} and ${PTH([20, 68])}. A conversion graph starts at ${PTH([0, 0])} only when 0 of one unit is 0 of the other.`);
  if(W0 === "worth") return Z("On one day, 100 Australian dollars bought 9000 Japanese yen, or 60 euros.", ["9000 is much more than 60", "So one yen is worth more than one euro"], "You get more yen for the same money, so each yen is worth less", [["9000 isn’t more than 60", "It is. What does that say about one yen?"], ["One yen and one euro are worth the same", "Then you would get the same number of each."], ["Nothing", "Which would you rather have: 1 yen or 1 euro?"]], () => `One Australian dollar buys 90 yen, but only 0.6 of a euro. The more you get for a dollar, the less each one is worth.`);
  return Z(`On a graph with inches along the bottom and centimetres up the side, the gradient is 2.5. ${who} swaps the axes.`, ["The axes go the other way round", "So the gradient is −2.5"], "The gradient is the reciprocal, 0.4: more centimetres is still more inches", [["The gradient is still 2.5", "One step across is now 1 cm. Is that 2.5 inches?"], ["The gradient is 0", "Then every length would be 0 inches."], ["Nothing", "A negative gradient means that one goes down as the other goes up."]], () => `Now one step across is 1 cm, and that is ${NW("1 ÷ 2.5 = 0.4")} of an inch. The line still goes up.`);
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
  function fromEqn(it, o){ o = o || {}; return { it, full:!!o.full, side:!!o.side, cc:o.cc || "", ask:o.ask || paperText(it.q), fig:o.fig != null ? o.fig : (() => it.mq && !it.after ? SCN(it) : it.pic ? mmW(it.pic, .2 * DK()) : ""), figKey:o.figKey || null, ans:o.ans || (L => wls(o.n == null ? 0 : o.n) + PLINE("Equation:")), key:o.key || vrH(it.steps[0].R), why:o.why != null ? o.why : it.steps[0].why() }; }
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
  const rH = r => ratH(r);
  const GRN = PLN.green, PUR = "#6d28d9", ORA = "#c2410c";
  /* =====================================================================
     DIRECT AND INVERSE VARIATION — the paper's sections (tools/
     variation-quiz/ws/div.js). Double one: what happens to the other (A)?
     Test every pair in a table (B). Sort: direct, inverse or neither, and
     the reason (C). The same relationship in words, with ∝, as an equation
     and as a graph (D). Find k, then use it (E). A table and its graph on a
     printed grid (F). k from a graph (G). Work backwards (H). Read
     a conversion graph both ways (I). Draw one from a single fact (J). By
     what factor (K)? With a square (L). A mistake (M). Fluency (N).
     ===================================================================== */
  const TEAv = "#0f766e", BLUv = "#0369a1", colV = R => R.p < 0 ? BLUv : TEAv, FN = v => kN(v), axV = x => EQ0(`${X_} = ${kN(x)}`), ayV = y => EQ0(`${Y_} = ${kN(y)}`);
  /* a story that hasn't been on this paper yet, with this kind */
  const stU = (used, id, inv, ok) => uniq(used, () => stW((z, n, w) => (inv == null || !!z.inv === inv) && (!ok || ok(w))), w => id + w.id) || uniq(used, () => stW((z, n, w) => (inv == null || !!z.inv === inv) && (!ok || ok(w))), w => id + [w.id, w.x0, w.y0, w.x1]);
  /* a grid for paper: sq mm for each square; the words along the axes come from the story */
  const plP = (w, X, Y, fine) => { const p = plV(w, X, Y); if(fine){ const xg = stepG(X, 12), yg = stepG(Y, 12); Object.assign(p, { xg, yg, win:[0, Math.ceil(X / xg - 1e-9) * xg, 0, Math.ceil(Y / yg - 1e-9) * yg] }); } return Object.assign(p, { sq:20, sqy:20, fs:w ? 9 : 10 }); }, GV = (pl, layers, mm) => mmW(picV(pl, layers || []), mm / 20 * DK());
  const DOT = (p, c, o) => PTV(p, c, o || {});
  /* a small graph with a letter: which kind is it? */
  const MINI = { dir:"M10 58L70 12", inv:"M14 9C16 38 28 50 72 55", start:"M10 42L70 14", down:"M10 12L62 58", up:"M10 58C38 56 58 40 68 9" };
  const miniP = (t, l) => `<span class="mnP"><b>${l}</b><svg viewBox="0 0 80 66" width="${(23 * DK()).toFixed(1)}mm" height="${(19 * DK()).toFixed(1)}mm" aria-hidden="true"><path d="M10 4V58H76" fill="none" stroke="#475569" stroke-width="1.6"/><path d="${MINI[t]}" fill="none" stroke="#0f172a" stroke-width="2.6" stroke-linecap="round"/></svg></span>`;
  const xnL = nmX, ynL = nmY, sameW = w => w.inv ? `${cap(xnL(w))} × ${ynL(w)}` : `${cap(ynL(w))} ÷ ${xnL(w)}`;

  /* ---------- A: change one ---------- */
  const CHG = { 2:["is doubled", "it is doubled", "it is halved"], .5:["is halved", "it is halved", "it is doubled"] }, chW = m => CHG[m] ? CHG[m][0] : m < 1 ? `is divided by ${vs(1 / m)}` : `is multiplied by ${vs(m)}`, chA = (m, inv) => CHG[m] ? CHG[m][inv ? 2 : 1] : (m < 1) === !inv ? `it is divided by\u00a0${vs(m < 1 ? 1 / m : m)}` : `it is multiplied by\u00a0${vs(m < 1 ? 1 / m : m)}`;
  /* the one with the tidiest new numbers */
  const newN = (li, R) => { const S = R.map(z => { const [w, m] = z, a = li < 3 || !w.inv ? w.x0 * m : w.x0 / m, b = w.inv ? w.k / a : w.k * a; return [z, (Number.isInteger(r6(a)) ? 0 : isR2(a) ? 1 : 5) + (Number.isInteger(r6(b)) ? 0 : isR2(b) ? 1 : 5)]; }); return S.sort((p, q) => p[1] - q[1])[0][0]; };
  function wDbl(level, i, o, used){
    const li = LVI[level], ks = shuffle([true, false, true, false]), M = li === 0 ? [2, 2, 2, 2] : li === 1 ? shuffle([2, .5, 3, 2]) : li === 2 ? shuffle([3, .5, 10, .2]) : shuffle([1.5, .25, 2.5, 3]), R = [], sig = [];
    for(let t = 0; t < 4; t++){ const m = M[t], w = stU(used, "A", ks[t], w => (li > 0 || !["volt", "gear"].includes(w.id)) && (!w.dots || Number.isInteger(li < 3 ? w.x0 * m : w.inv ? w.x0 / m : w.x0 * m))) || stU(used, "A2", ks[t], w => !w.dots && w.id !== "gear"); if(!w) return null; R.push([w, m]); sig.push(w.id + m); }
    return drawnQ("dbl" + sig, { full:true, cc:"wsVar", ask:li < 3 ? "What happens to the other amount? Is it direct variation or inverse variation?" : "What has to happen to the first amount? Is it direct variation or inverse variation?", steps:(L_, key) => TQ(["What we know", li < 3 ? "A change" : "What we want", li < 3 ? "What happens to the other" : "What has to happen", "Direct or inverse?"], R.map(([w, m]) => [w.say, li < 3 ? `The ${w.xn} ${chW(m)}. The ${w.yn}:` : `The ${w.yn} ${chW(m)}. The ${w.xn}:`, { a:chA(m, w.inv) }, { a:w.inv ? "inverse" : "direct" }]), key, "varT") + PLK(`Choose one of them. Work out the new numbers${li === 3 ? "" : ", and check"}:`, (([w, m]) => { const a = li < 3 ? w.x0 * m : w.inv ? w.x0 / m : w.x0 * m, b = w.inv ? w.k / a : w.k * a; return `such as ${xnL(w)}: ${FN(a)}, ${ynL(w)}: ${(w.$ ? money : FN)(b)}`; })(newN(li, R)), key), why:"Direct variation: multiply one, and the other is multiplied by the same number. Inverse variation: multiply one, and the other is divided by the same number." });
  }

  /* ---------- B: test a table ---------- */
  function wTab(level, i, o, used){
    const li = LVI[level], n = nth(used, "B" + li); let w = null, G;
    if(li < 2){ const id = uniq(used, () => pick(li ? ["taxi", "age", "candle", "song", "fruit", "walk"] : ["fruit", "pump", "cake", "walk"]), z => "Bs" + z); if(id){ w = T4N.find(z => z.id === id); G = { kd:w.kd, xs:w.xs, ys:w.xs.map(w.v), k:w.k, ws:w.why }; } }
    if(!G) G = uniq(used, () => genT((li === 0 ? ["dir", "inv"] : li === 1 ? ["dir", "inv", "start"] : li === 2 ? ["start", "inv", "dir", "sum", "add"] : ["two", "sq", "inv", "two", "dir", "start"])[n % (li === 0 ? 2 : li === 1 ? 3 : li === 2 ? 5 : 6)]), g => "Bg" + [g.xs, g.ys]); if(!G) return null;
    const { xs, ys, kd } = G, m = w && w.$ ? money : FN, two = li === 0;
    return drawnQ("tab" + [xs, ys], { cc:"wsVar", ask:`${w ? `${w.say} ` : ""}Test every pair.${ys.some((y, j) => !isR2(y / xs[j])) ? " Round to 2 decimal places if you need to." : ""}`, steps:(L_, key) => TBi([{ h:w ? w.xt : X_, v:xs }, { h:w ? w.yt : Y_, v:ys.map(m) }, { h:DIVH, v:ys.map((y, j) => isR2(y / xs[j]) ? vs(y / xs[j]) : q2V(y / xs[j])), b:true }, { h:MULH, v:ys.map((y, j) => FN(y * xs[j])), b:true }], key, "bldT") + RING("The same for every pair:", [DIVH, MULH].concat(two ? [] : ["neither of them"]), kd === "dir" ? 0 : kd === "inv" ? 1 : 2, key) + RING("So it is", ["direct", "inverse"].concat(two ? [] : ["neither"]), kd === "dir" ? 0 : kd === "inv" ? 1 : 2, key) + (kd === "no" ? PLK("How do you know?", li === 3 && G.t === "two" ? "one of the products is different" : "both change from pair to pair", key) : PLK("Its equation:", vrH(VR(kd === "dir" ? 1 : -1, G.k)), key)), why:kd === "no" ? G.ws : `${kd === "dir" ? DIVH : MULH} is always ${FN(G.k)}, so ${EQ0(`${K_} = ${FN(G.k)}`)}.` });
  }

  /* ---------- C: sort them ---------- */
  function wSrt(level, i, o, used){
    const li = LVI[level], cnt = [[3, 3, 0], [2, 2, 2], [2, 2, 2], [1, 2, 3]][li], P = { dir:li < 2 ? LINES.dir.slice(0, 6) : LINES.dir, inv:LINES.inv, no:li === 1 ? LINES.no.slice(0, 5) : LINES.no }, R = [];
    for(const [k, c] of [["dir", cnt[0]], ["inv", cnt[1]], ["no", cnt[2]]]) for(let t = 0; t < c; t++){ const z = uniq(used, () => pick(P[k]), z => "C" + z[0]); if(!z) return null; R.push([z[0], k, z[1]]); }
    const S = shuffle(R);
    return drawnQ("srt" + S.map(z => z[0].slice(0, 14)), { full:true, cc:"wsVar", ask:li ? "Is it direct variation, inverse variation, or neither? Give a reason." : "Is it direct variation or inverse variation? Give a reason.", steps:(L_, key) => sortT(S, li ? [["dir", "direct"], ["inv", "inverse"], ["no", "neither"]] : [["dir", "direct"], ["inv", "inverse"]], key, "The two amounts", "Because", L_), why:`Double the first one. If the second one doubles too, it is direct. If it halves, it is inverse. ${li ? "“One goes up and the other goes down” isn’t enough on its own." : ""}` });
  }

  /* ---------- D: words, symbols, an equation, a graph ---------- */
  /* letters that go with each kind: cost and number, time and speed, area and radius, brightness and distance */
  const LETS = { 1:[["C", "n"], ["d", "t"], ["m", "V"], ["F", "a"], ["E", "h"]], "-1":[["T", "s"], ["P", "V"], ["I", "R"], ["b", "h"], ["f", "L"]] };
  const pW = (p, X, Y, i) => `${Y} ${SAYW[p][i]} ${X}`;
  /* one pair of values for each, at Spicy: [x, y] */
  const FPR = { 1:[[3, 12], [4, 10], [5, 15], [6, 9], [2, 14], [8, 12]], "-1":[[3, 8], [4, 5], [6, 3], [2, 9], [5, 8], [4, 2.5]] };
  function wFrm(level, i, o, used){
    const li = LVI[level], sp = li === 3, ps = shuffle([1, -1]).concat(shuffle([1, -1]), li === 0 || sp ? [] : pick([1, -1])), rows = [], g = shuffle(li < 2 ? ["dir", "inv", "start"] : ["dir", "inv", "up", "start"]), gl = p => "ABCD"[g.indexOf(p === 1 ? "dir" : "inv")];
    const off = rnd(0, 2), got = [], prs = [], wd = { 1:shuffle([0, 1, 2]), "-1":shuffle([0, 1, 2]) }, ct = { 1:0, "-1":0 };
    const Ls = ps.map(p => { const c = pick(LETS[p].filter(z => !got.includes(z.join()))); got.push(c.join()); return c; });
    ps.forEach((p, j) => { const [a, b] = li === 0 && j < 2 ? ["y", "x"] : Ls[j], X = LV(b), Y = LV(a), w = pW(p, X, Y, wd[p][ct[p]++ % 3]);
      if(sp){ const P = pick(FPR[p].filter(z => !prs.includes(z))), k = p === 1 ? P[1] / P[0] : P[0] * P[1]; prs.push(P); rows.push([w, `${EQ0(`${X} = ${FN(P[0])}`)}, ${EQ0(`${Y} = ${FN(P[1])}`)}`, { a:FN(k) }, { a:vrH(VR(p, k), X, Y) }, { a:gl(p) }]); return; }
      const giv = li < 2 ? (j + off) % 3 : [0, 2, 0, 1, 0][(j + off) % 5], c = [w, propH(p, X, Y), vrG(p, X, Y)]; rows.push(c.map((h, q) => q === giv ? h : { a:q === 0 ? pW(p, X, Y, 0) : h }).concat({ a:gl(p) })); });
    const sig = "frm" + ps + Ls.join() + off + prs.join(); if(used.has(sig)) return null; used.add(sig);
    return drawnQ(sig, { full:true, cc:"wsVar", ask:sp ? `Find ${K_}, the constant of variation, for each one. Write its equation, and choose the shape of its graph.` : `The same relationship, four ways. ${K_} is the constant of variation. Fill in the gaps, and choose a graph.`, body:() => `<div class="mnR">${g.map((t, j) => miniP(t, "ABCD"[j])).join("")}</div>`, steps:(L_, key) => TQ(sp ? ["In words", "One pair of values", K_, "Equation", "Graph"] : ["In words", "In symbols", "Equation", "Graph"], rows, key, "varT frmT" + (sp ? " frm5" : "")) + PLK(`Which ${li < 2 ? "graph is" : "graphs are"} left over? Why ${li < 2 ? "isn’t it" : "aren’t they"} either kind?`, li < 2 ? `${"ABCD"[g.indexOf("start")]}: it doesn’t start at 0, so doubling one doesn’t double the other` : `${["start", "up"].map(t => "ABCD"[g.indexOf(t)]).sort().join(" and ")}: one doesn’t start at 0, and the other isn’t straight`, key), why:sp ? `Direct: divide to find ${K_}. Inverse: multiply.` : `Direct: “varies directly as”, “is directly proportional to” and “is proportional to” all mean the same. Inverse: “varies inversely as”, “is inversely proportional to” and “is proportional to the reciprocal of”.` });
  }

  /* ---------- E: find k, then use it ---------- */
  function wFnd(level, i, o, used){
    const li = LVI[level], n = nth(used, "E" + li), inv = n % 2 === (li % 2 ? 1 : 0);
    if(li >= 2 && n % 3 === 2){ const z = uniq(used, () => PSET(level, inv), z => "Ea" + z + inv); if(z){ const [a, b, x] = z, k = inv ? a * b : b / a, y = inv ? k / x : k * x, R = VR(inv ? -1 : 1, k); return drawnQ("fa" + z + inv, { cc:"wsVar", ask:`${pW(R.p, X_, Y_, (n / 3 | 0) % 3)}, and ${ayV(b)} when ${axV(a)}. Find ${K_}, the constant of variation, and then ${Y_} when ${axV(x)}.`, steps:(L_, key) => PLK(`${K_} =`, `${inv ? `${vs(a)} × ${vs(b)}` : `${vs(b)} ÷ ${vs(a)}`} = ${FN(k)}`, key) + PLK("Equation:", vrH(R), key) + PLK(`When ${axV(x)}, ${Y_} =`, FN(y), key), why:inv ? `${MULH} is always ${FN(k)}.` : `${DIVH} is always ${FN(k)}.` }); } }
    const w = stU(used, "E", inv, w => li > 0 ? true : Number.isInteger(w.k) && Number.isInteger(w.y1) && !["volt", "gear", "map"].includes(w.id)); if(!w) return null; const S = KSAY[w.id], U = S.U(w.x1), st = (L, v, key) => LBX(key, "", `<span class="wdS">${L[0]}</span>`, B_(FN(v)), `<span class="wdS">${L[1]}</span>`);
    return drawnQ("fk" + [w.id, w.x0, w.y0, w.x1], { cc:"wsVar", ask:`${w.say} ${w.f(w.x1)}`, steps:(L_, key) => RING("The two amounts vary", ["directly", "inversely"], w.inv ? 1 : 0, key) + (L_ < 2 ? st(S.K, w.k, key) + st(U, w.y1, key) : L_ === 2 ? PLK(`What stays the same, and what is it?`, `${sameW(w)} = ${FN(w.k)}`, key) + PLK("So the answer is", `${(w.$ ? money : FN)(w.y1)}${w.$ ? "" : ` ${U[1]}`}`, key) : (key ? PLK("Answer:", `${(w.$ ? money : FN)(w.y1)}${w.$ ? "" : ` ${U[1]}`}`, key) : wls(2) + PLINE("Answer:"))), why:`${kWork(w)}: ${lc1(w.km(w.k))} Then ${uWork(w)}.` });
  }

  /* ---------- F: a table and its graph ---------- */
  function wGra(level, i, o, used){
    const li = LVI[level], n = nth(used, "F" + li), inv = n % 2 === (li % 2 ? 0 : 1);
    if(li === 3){
      const z = uniq(used, () => pick([[12, 3], [36, 1], [16, 1], [18, 2], [24, 1.5], [8, 2], [9, 1], [32, 2]]), z => "Fx" + z); if(!z) return null; const [k, m] = z, x = Math.sqrt(k / m), y = m * x, X = Math.max(8, x * 2), Y = Math.max(10, y * 2), L = [1, 2, 3, 4, 5, 6, 8, 9, 10, 12].filter(d => isR2(k / d) && k / d <= Y && d <= X).slice(0, 6), pl = plP(null, X, Y, true), mm = X > 9 ? 4.9 : 5.8;
      return drawnQ("fx" + z, { full:true, side:true, cc:"wsVar wsPl", ask:`Draw ${vrH(INVV(k))} and ${vrH(DIRV(m))} on the same grid.`, fig:() => GV(pl, [], mm), figKey:() => GV(pl, [{ fn:q => k / q, c:BLUv }, { fn:q => m * q, c:TEAv }, DOT([x, y], GRN)], mm), steps:(L_, key) => TBi([{ h:X_, v:L }, { h:vrH(INVV(k)), v:L.map(d => FN(k / d)), b:true }, { h:vrH(DIRV(m)), v:L.map(d => FN(m * d)), b:true }], key, "bldT bldN") + PLK("Where do they cross?", PTH([x, y]), key) + PLK(`Which one is higher when ${X_} is bigger than that?`, "the direct variation", key) + PLK("How can you find that point from the equations?", `${NW(`${FN(m)} × ${X_} × ${X_} = ${k}`)}, so ${X_} × ${X_} is ${FN(k / m)}`.replace("1 × ", ""), key), why:`Where they cross, both equations have the same ${Y_}: ${NW(`${k} ÷ ${FN(x)} = ${FN(m)} × ${FN(x)} = ${FN(y)}`)}.` });
    }
    const w = stU(used, "F", inv, w => { const K = w.k; return !["gear", "step", "volt"].includes(w.id) && (inv ? K <= 400 : true) && (li > 0 || Number.isInteger(K)); }); if(!w) return null;
    const K = w.k, y = x => inv ? K / x : K * x, tr = w.id === "train", X = inv ? (tr ? [40, 50, 60, 80, 100, 120].concat(w.x0).filter((x, j, a) => a.indexOf(x) === j).sort((a, b) => a - b).filter(x => isR2(y(x) * 10)) : [1, 2, 3, 4, 5, 6, 8, 9, 10, 12, 15].concat(w.x0).filter((x, j, a) => a.indexOf(x) === j).sort((a, b) => a - b).filter(x => isR2(y(x) * 5) && (li > 0 || Number.isInteger(y(x))))) : [0, 1, 2, 3, 4, 5, 6, 8, 10], xs0 = inv ? X.filter(x => tr || x >= (K > 60 ? 2 : 1)) : X, near = xs0.filter(x => x === w.x0 || x <= w.x0 * 2.6), xs = near.length > 6 ? near.filter((x, j) => x === w.x0 || j % Math.ceil(near.length / 5) === 0) : near, mX = Math.max(...xs), mY = Math.max(...xs.map(y)), pl = plP(w, mX * 1.05, mY * 1.05, true), Rk = VR(inv ? -1 : 1, K), dots = xs.map(x => [x, r6(y(x))]); if(xs.length < 4) return null;
    const xm = xs.find(x => xs.includes(x * 2)) || xs[1];
    return drawnQ("gr" + [w.id, w.x0, w.y0], { full:true, side:true, cc:"wsVar wsPl", ask:`${w.say} Finish the table, then draw the graph.`, fig:() => GV(pl, [], 5.8), figKey:() => GV(pl, curV(q => vrV(Rk, q), w, pl.win, inv ? BLUv : TEAv).concat({ dots, c:inv ? BLUv : TEAv, r:3.4 }), 5.8), steps:(L_, key) => TBi([{ h:w.xt, v:xs }, { h:w.yt, v:xs.map(x => FN(y(x))), b:xs.map(x => x !== w.x0) }], key, "bldT bldN") + RING("The graph is", ["a straight line from (0, 0)", "a curve that never touches the axes"], inv ? 1 : 0, key) + PLK(li === 0 ? "What stays the same?" : `Write its equation, with ${X_} across and ${Y_} up:`, li === 0 ? `${sameW(w)}, always ${w.$ ? "$" : ""}${FN(K)}` : vrH(Rk), key) + (li === 2 && !w.dots ? PLK(`From the graph: about how much is the ${w.yn} for ${w.X(r6((xs[1] + xs[2]) / 2))}?`, `about ${w.$ ? "$" : ""}${vs(y((xs[1] + xs[2]) / 2), y(xs[2]) > 40 ? 0 : 1)}`, key) : ""), why:`${w.dots ? `Only whole numbers make sense for the ${w.xn}, so the graph is really the dots. A dotted line helps you to see the pattern. ` : ""}${inv ? `Every point has the same product, ${FN(K)}.` : `The gradient is ${FN(K)}: ${lc1(w.km(K))}`}` });
  }

  /* ---------- G: k from a graph ---------- */
  function wKgr(level, i, o, used){
    const li = LVI[level], n = nth(used, "G" + li), inv = n % 2 === 1;
    if(li === 3){ const z = uniq(used, () => { const I = Math.random() < .5, [a, b] = pick(I ? [[12, 24], [8, 24], [6, 18], [12, 36]] : [[.5, 2], [1, 3], [.5, 1.5], [1, 2.5]]); return Math.random() < .5 ? [I, a, b] : [I, b, a]; }, z => "Gt" + z); if(!z) return null; const [I, kA, kB] = z, at = I ? { 12:[4, 3], 24:[4, 6], 8:[2, 4], 6:[2, 3], 18:[3, 6], 36:[6, 6] } : { .5:[6, 3], 2:[3, 6], 1:[5, 5], 3:[2, 6], 1.5:[4, 6], 2.5:[2, 5] }, pl = plP(null, 9, 9), big = kA > kB ? "A" : "B", LY = [["A", kA, PUR], ["B", kB, ORA]].flatMap(([t, k, c]) => [{ fn:x => I ? k / x : k * x, c }, DOT(at[k], c, { t }) ]);
      return drawnQ("gt" + z, { cc:"wsVar", ask:`A and B are both ${I ? "inverse" : "direct"} variations.`, fig:() => GV(pl, LY, 5.2), steps:(L_, key) => PLK(`A: ${K_} =`, FN(kA), key) + PLK(`B: ${K_} =`, FN(kB), key) + PLK(`What does a bigger ${K_} do to the graph?`, I ? "the curve is further from the axes" : "the line is steeper", key), why:`Use the marked point on each: ${I ? MULH : DIVH}.` }); }
    const z = uniq(used, () => pick(inv ? [[2, 6, 4], [3, 4, 6], [2, 9, 3], [4, 5, 10], [3, 8, 12], [4, 6, 8], [5, 6, 15], [6, 5, 20]] : li === 0 ? [[2, 6, 10], [4, 8, 9], [3, 9, 7], [2, 8, 6], [5, 10, 12], [3, 12, 5], [4, 12, 20], [6, 6, 15]] : [[2, 5, 6], [4, 6, 20], [6, 9, 40], [5, 8, 12], [4, 3, 24], [8, 10, 60], [6, 15, 8], [8, 6, 20]]), z => "Gg" + inv + z); if(!z) return null; const [a, b, x] = z, k = inv ? a * b : b / a, y = inv ? k / x : k * x, R = VR(inv ? -1 : 1, k), pl = plP(null, a * 2.2, b * 1.8);
    return drawnQ("gg" + inv + z, { cc:"wsVar", ask:li === 0 ? `This graph is ${inv ? "an inverse" : "a direct"} variation.` : "This graph is a direct or an inverse variation.", fig:() => GV(pl, [{ fn:q => vrV(R, q), c:"#334155" }, DOT([a, b], ORA, { at:inv ? null : "b" })], 5.2), steps:(L_, key) => (li === 0 ? "" : RING("It is", ["direct", "inverse"], inv ? 1 : 0, key)) + (L_ < 2 ? LBX(key, "From the marked point:", `${K_} = ${key || L_ > 0 ? "" : inv ? `${a} × ${b} =` : `${b} ÷ ${a} =`}`, B_(FN(k))) : PLK(`${K_} =`, FN(k), key)) + PLK("Equation:", vrH(R), key) + PLK(`When ${axV(x)}, ${Y_} =`, FN(y), key), why:`${NW(inv ? `${a} × ${b} = ${FN(k)}` : `${b} ÷ ${a} = ${FN(k)}`)}${inv ? "" : ", which is also the gradient"}. Then ${NW(inv ? `${FN(k)} ÷ ${x} = ${FN(y)}` : `${FN(k)} × ${x} = ${FN(y)}`)}.` });
  }

  /* ---------- H: work backwards ---------- */
  function wBac(level, i, o, used){
    const li = LVI[level], n = nth(used, "H" + li), inv = n % 2 === 0;
    if(li === 3 && n % 2 === 0){ const z = uniq(used, () => pick(LEAVE), z => "Hl" + z); if(z){ const L = leaveW(z); return drawnQ("hl" + z, { cc:"wsVar", ask:L.say, steps:(L_, key) => PLK("The whole job, in hours of work:", NW(`${L.p} × ${L.h} = ${L.tot}`), key) + PLK(`Done after ${L.t} ${L.t === 1 ? "hour" : "hours"}, and still to do:`, `${L.p * L.t}, and ${NW(`${L.tot} − ${L.p * L.t} = ${L.left}`)}`, key) + PLK("So it takes", NW(`${L.left} ÷ ${L.q} = ${FN(L.ans)} hours`), key, "more"), why:`The hours of work don’t change. ${cap(wordN(L.q))} ${L.who} share what is left.` }); } }
    const w = stU(used, "H", inv, w => li > 0 ? true : Number.isInteger(w.k) && !["volt", "gear", "map"].includes(w.id)); if(!w) return null; const u = BACKU[w.id][1], KB = B_(FN(w.k), String(w.k).length > 3 ? "n2" : null);
    return drawnQ("hb" + [w.id, w.x0, w.y0, w.x1], { cc:"wsVar", ask:`${w.say} ${w.g(w.y1)}`, steps:(L_, key) => L_ < 2 ? LBX(key, `${sameW(w)} is always${w.$ ? " $" : ""}`, KB) + (w.inv ? LBX(key, "So:", `? × ${FN(w.y1)} =`, KB) : LBX(key, "So:", KB, `× ? = ${FN(w.y1)}`)) + LBX(key, "Answer:", B_(FN(w.x1)), `<span class="wdS">${u}</span>`) : key ? PLK("Answer:", `${FN(w.x1)} ${u}`, key) : wls(2) + PLINE("Answer:", u), why:w.inv ? `${kWork(w)}, and ${NW(`${FN(w.k)} ÷ ${FN(w.y1)} = ${FN(w.x1)}`)}.` : `${kWork(w)}, and ${NW(`${FN(w.y1)} ÷ ${FN(w.k)} = ${FN(w.x1)}`)}.` });
  }

  /* ---------- conversion graphs, on paper ----------
     Fewer, bigger squares than on the screen, so that a pencil can follow them: [numbers every, small squares every] */
  const PSC = { mile:{ gy:[10, 5] }, foot:{ gy:[10, 2] }, speed:{ gy:[20, 10] }, screen:{ gx:[10, 5] }, knot:{ gx:[10, 5], gy:[20, 10] }, gallon:{ gy:[20, 10] }, tyre:{ gx:[10, 5], gy:[100, 50] } };
  const papC = P => Object.assign({}, P, PSC[P.id] || {}), plW = (P, o) => plC(P, Object.assign({ W:300, H:222, x:{ fs:12 } }, o || {})), GC = (pl, layers, k) => mmW(picV(pl, layers || []), (k || .245) * DK()), GJ = (pl, layers) => mmW(picV(pl, layers || []), .245 * Math.min(1, DK()));
  const usC = u => u.s, halfC = (v, u) => uvC(u, r6(v / 2)), PCAT = ["a", "b", "bc", "c"];
  const pairW = (used, id, li, ok) => { const L = UPR.filter(P => PCAT[li].includes(P.lv) && (!ok || ok(P))), more = UPR.filter(P => li < 2 ? P.lv !== "c" : P.lv !== "a").filter(P => !ok || ok(P)); return uniq(used, () => pick(L), P => id + P.id) || uniq(used, () => pick(more), P => id + P.id); };
  /* a label and a place to write beside it (the label wraps); in the key, the answer */
  const LNC = (lab, v, key, tail) => key ? PLK(lab, v, key) : `<div class="mrow ind"><span class="wd">${lab}</span><span class="ln"></span>${tail ? `<span class="wd tl">${tail}</span>` : ""}</div>`;
  /* a question that needs a sentence: a line of its own under it */
  const SLN = (lab, v, key) => key ? PLK(lab, v, key) : `<div class="mrow ind lq"><span class="wd">${lab}</span><span class="ln"></span></div>`;
  /* a reading: the sentence, then a place to write. The key gives the number the fact gives */
  const RDW = (P, v, s, back, key) => LNC(`${nbC(s)} In ${back ? P.a.n : P.b.n}:`, cvU(P, back ? P.a : P.b, back ? r6(v / kC(P)) : r6(v * kC(P))), key, usC(back ? P.a : P.b));

  /* ---------- I: read a conversion graph both ways ---------- */
  function wRdC(level, i, o, used){
    const li = LVI[level], n = nth(used, "I" + li), tolW = P => `Within half a small square is right: ${halfC(P.gy[1], P.b)} up the side, or ${halfC(P.gx[1], P.a)} along the bottom.`;
    if(li === 3 && n % 2 === 0){
      const D = uniq(used, duoC, D => "Id" + D.P.f[1] + D.R.f[1]); if(D){ const { P, R } = D, v = pick([500, 750]), up = n % 4 === 0, [S, T] = up ? [R, P] : [P, R], a = r6(kC(S) * v), b = r6(kC(T) * v), cs = Q => Q === P ? CPUR : CORA, pl = () => plW({ a:AUD, b:{ n:"What you get", s:"" }, gx:[200, 50], gy:[200, 50], Y:P.Y, f:P.f }, { X:1000 }), nmW = (Q, u) => ({ raw:g => { const t = 6.8 * Q.b.n.length, side = !u && v > 600, x = u ? 900 : side ? 735 : 600, low = side ? 735 - t / (g.X(1000) - g.X(0)) * 1000 : x; return `<text x="${f1q(g.X(x) + (u ? -10 : side ? 0 : 7))}" y="${f1q(g.Y(kC(Q) * low) + (u ? -3 : 17))}" text-anchor="${u || side ? "end" : "start"}" font-size="12.5" class="halo ui" fill="${cs(Q)}">${cap(Q.b.n)}</text>`; } }), LY = [lnC(kC(P), 0, CPUR, { sw:2.4 }), lnC(kC(R), 0, CORA, { sw:2.4, dash:"9 4" }), nmW(P, true), nmW(R, false)];
        return drawnQ("cd" + [P.f[1], R.f[1], v, up], { cc:"wsVar wsCv", ask:ratesC(P, R), fig:() => GC(pl(), LY), figKey:() => GC(pl(), LY.concat([rdC([v, a], true, cs(S)), rdC([v, b], false, cs(T))])), steps:(L_, key) => LNC(`You have ${uvC(S.b, a)}. In Australian dollars:`, `$${vs(v)}`, key) + LNC(`So in ${T.b.n}:`, vs(b), key) + SLN(`One ${R.b.one} is worth more than one ${P.b.one}. How does the graph show that?`, `for the same money, you get fewer ${R.b.n}`, key), why:"The two lines share the Australian dollars: across to the first line, down to the dollars, then to the other line." }); } }
    if(li === 3){
      const r = (n >> 1) % 3, Z = r === 2 ? UZ.kelvin : UZ.temp, m = Z.m.v, f = x => r6(Z.c + m * x), z = uniq(used, () => { const v = pick([15, 25, 35, 45]), w = pick(r === 2 ? [283, 303, 313] : [50, 86, 104]); return Math.abs((w - Z.c) / m - v) > 9 ? [v, w] : null; }, z => "It" + r + z); if(!z) return null; const [v, w] = z, x = r6((w - Z.c) / m), ab = Z.ex ? "" : "about ", u = Z.b.s, pl = () => plW({ a:Z.a, b:Z.b, gx:Z.gx, gy:Z.gy, Y:Z.Y }, { X:50 }), S = NBS_ + u;
      return drawnQ("ct" + r + z, { cc:"wsVar wsCv", ask:`This graph changes °C to ${r === 2 ? "kelvins" : "°F"}.`, fig:() => GC(pl(), [lnC(m, Z.c, CTEA, { sw:2.4 })]), figKey:() => GC(pl(), [lnC(m, Z.c, CTEA, { sw:2.4 }), rdC([v, f(v)], false, CORA), rdC([x, w], true, CPUR)]), steps:(L_, key) => LNC(`${uvC(Z.a, v)} is ${ab}`.trim(), `${vs(f(v))}${S}`, key, u) + LNC(`${uvC(Z.b, w)} is ${ab}`.trim(), `${vs(x)}${NBS_}°C`, key, "°C") + (r === 1 ? LNC(`When °C goes up by 10, °F goes up by`, vs(10 * m), key) + LNC(`Its equation, with ${X_} for the °C:`, EQ0(`${Y_} = ${m}${X_} + ${Z.c}`), key) : SLN(`Is ${uvC(Z.a, 40)} twice as many ${r === 2 ? "kelvins" : u} as ${uvC(Z.a, 20)}?`, `no: ${vs(f(40))} and ${vs(f(20))}`, key)) + SLN("Is it a direct variation? How do you know?", `no: ${uvC(Z.a, 0)} is ${ab}${uvC(Z.b, Z.c)}, not 0`, key), why:`It is a straight line, and you read it the same way. But it doesn’t start at ${PTH([0, 0])}, so doubling doesn’t work. Within half a small square is right: ${uvC(Z.b, Z.gy[1] / 2)}, or ${uvC(Z.a, 2.5)}.` });
    }
    const P0 = pairW(used, "I", li, P => li === 0 || P.off); if(!P0) return null; const P = papC(P0), k = kC(P), [g, q] = [pick(P.go), pick(P.ret)], pl = () => plW(P), ln = lnC(k, 0, CTEA, { sw:2.4 }), z = P.off && P.off[0], y0 = z && r6(k * z.base), [tot, parts] = P.two || [];
    return drawnQ("cr" + P.id, { cc:"wsVar wsCv", ask:`This graph changes ${P.a.n} to ${P.b.n}.${li === 2 ? " Read it, then go past its edge." : ""}`, fig:() => GC(pl(), [ln]), figKey:() => GC(pl(), [ln, rdC([g[0], r6(k * g[0])], false, CORA), rdC([r6(q[0] / k), q[0]], true, CPUR)]),
      steps:(L_, key) => { const sq = (u, m, w) => LNC(`One small square ${w} is worth`, uvC(u, m), key, usC(u)); return (li < 2 ? sq(P.a, P.gx[1], "along the bottom") + sq(P.b, P.gy[1], "up the side") : "") + RDW(P, g[0], g[1], false, key) + RDW(P, q[0], q[1], true, key) + (li === 1 ? LNC(`${nbC(z.say)} In ${P.b.n}:`, `${abC(P)}${uvC(P.b, r6(cvN(P, y0) * z.mult))}`, key, usC(P.b)) : li === 2 ? LNC(`The graph stops at ${uvC(P.a, XC(P))}. ${uvC(P.a, tot)} in ${P.b.n}:`, (z => `${abC(P)}${uvC(P.b, r6(z.reduce((s, v) => s + v, 0)))} (${NW(z.map(v => vs(v)).join(" + "))})`)(parts.map(v => cvN(P, r6(k * v)))), key, usC(P.b)) + LNC(`Its equation, with ${X_} for the ${P.a.n}:`, vrH(DIRV(k)), key) : ""); }, why:`${tolW(P)}${li === 1 ? ` ${NW(`${vs(z.base)} × ${vs(z.mult)} = ${vs(z.v)}`)}, so read ${uvC(P.a, z.base)} and multiply.` : li === 2 ? ` ${NW(`${parts.map(v => vs(v)).join(" + ")} = ${vs(tot)}`)}: read each part, then add.` : ""}` });
  }

  /* ---------- J: draw one from a single fact ---------- */
  /* an exchange office with a fee: [the fee, the money, for each dollar left, how many you want] */
  const FEEP = [[20, "British pounds", .5, 100], [10, "British pounds", .5, 70], [20, "euros", .6, 120], [20, "Singapore dollars", .9, 180], [50, "US dollars", .65, 130], [25, "euros", .6, 90], [20, "Fijian dollars", 1.5, 300]];
  const NBS_ = "\u00a0", niceUp = (top, n) => [1, 2, 5, 10, 20, 50, 100, 200, 500, 1000, 2000, 5000, 10000, 20000].find(m => m * n >= top - 1e-9);
  /* an empty grid, 6 big squares each way; num: the numbers are on it (the key) */
  const blankC = (a, b, Mx, My, num) => plW({ a, b, gx:[Mx, Mx / 5], gy:[My, My / 5], Y:6 * My }, { X:6 * Mx, W:320, H:300, x:Object.assign({ fs:12 }, num ? {} : { xf:() => "", yf:() => "\u00a0".repeat(4) }) });
  function wDrC(level, i, o, used){
    const li = LVI[level], n = nth(used, "J" + li), line = (m, c, col, d) => lnC(m, c, col || CTEA, Object.assign({ sw:2.4 }, d ? { dash:d } : {}));
    if(li === 3 && n % 4 === 0){
      const z = uniq(used, () => [pick([10, 25, 30]), pick([104, 140, 176])], z => "Jt" + z); if(z){ const [v, w] = z, Z = UZ.temp, f = x => r6(32 + 1.8 * x), x = r6((w - 32) / 1.8);
        return drawnQ("jt" + z, { full:true, side:true, cc:"wsVar wsCv", ask:`Water freezes at ${uvC(Z.a, 0)}, which is ${uvC(Z.b, 32)}. It boils at ${uvC(Z.a, 100)}, which is ${uvC(Z.b, 212)}. Make a graph to change one to the other.`, fig:() => GJ(blankC(Z.a, Z.b, 20, 50), []), figKey:() => GJ(blankC(Z.a, Z.b, 20, 50, true), [line(1.8, 32), PTV([0, 32], CORA, { t:"" }), PTV([100, 212], CORA, { t:"" }), rdC([v, f(v)], false, CORA), rdC([x, w], true, CPUR)]), steps:(L_, key) => LNC("One big square along the bottom is worth", `20 °C is one good scale`, key) + LNC("One big square up the side is worth", `50 °F is one good scale`, key) + `<div class="ind doW">Mark the two points. Join them with a ruler.</div>` + LNC(`From your graph: ${uvC(Z.a, v)} is`, `${f(v)}${NBS_}°F`, key, "°F") + LNC(`From your graph: ${uvC(Z.b, w)} is`, `${vs(x)}${NBS_}°C`, key, "°C") + SLN("Is it a direct variation? How do you know?", "no: it doesn’t start at (0, 0)", key), why:`Check with the numbers: ${NW(`${v} × 1.8 + 32 = ${vs(f(v))}`)}. A reading within 5 °F or 2 °C is right.` }); }
    }
    if(li === 3 && n % 4 === 2){
      const z = uniq(used, () => pick(FEEP), z => "Jf" + z); if(z){ const [fee, cur, r, w] = z, P = curBy(cur), f = x => r6(r * (x - fee)), xs = [fee, 100, 200, 300], x = r6(w / r + fee), My = niceUp(f(300), 6);
        return drawnQ("jf" + z, { full:true, side:true, cc:"wsVar wsCv", ask:`An exchange office takes a fee of $${fee}. Then you get ${vs(r)} ${cur} for every Australian dollar that is left. Draw the graph, for up to $300.`, fig:() => GJ(blankC(AUD, P.b, 50, My), []), figKey:() => GJ(blankC(AUD, P.b, 50, My, true), [{ fn:f, from:fee, to:300, c:CTEA, sw:2.4 }].concat(xs.map(x => PTV([x, f(x)], CORA, { t:"" })), [rdC([x, w], true, CPUR)])), steps:(L_, key) => TBi([{ h:"Australian dollars", v:xs.map(x => vs(x)) }, { h:cap(cur), v:xs.map(x => vs(f(x))), b:[true, true, true, true] }], key, "bldT") + LNC("One big square along the bottom is worth", "$50 is one good scale", key) + LNC("One big square up the side is worth", `${vs(My)} is one good scale`, key) + LNC(`You want ${uvC(P.b, w)}. How many Australian dollars do you need?`, `$${vs(x)}`, key) + SLN("Is it a direct variation? How do you know?", `no: $200 doesn’t give twice as much as $100`, key), why:`You only pay the fee once. ${NW(`(100 − ${fee}) × ${vs(r)} = ${vs(f(100))}`)} and ${NW(`(200 − ${fee}) × ${vs(r)} = ${vs(f(200))}`)}. The line starts at ${PTH([fee, 0])}, not at ${PTH([0, 0])}.` }); }
    }
    if(li === 3){
      const D = uniq(used, duoC, D => "Jd" + D.P.f[1] + D.R.f[1]); if(!D) return null; const { P, R } = D, a5 = Q => r6(kC(Q) * 500), My = niceUp(a5(P), 6), v = pick([300, 400].filter(v => onSq(kC(R) * v, 10))), b = r6(kC(R) * v), G = () => [AUD, { n:"what you get", s:"" }, 100, My];
      return drawnQ("jd" + [P.f[1], R.f[1], v], { full:true, side:true, cc:"wsVar wsCv", ask:`${ratesC(P, R)} Draw the two conversion graphs on one grid, for up to $500.`, fig:() => GJ(blankC(...G()), []), figKey:() => GJ(blankC(...G(), true), [Object.assign(line(kC(P), 0, CPUR), { to:500 }), Object.assign(line(kC(R), 0, CORA, "9 4"), { to:500 }), rdC([v, b], true, CORA), rdC([v, r6(kC(P) * v)], false, CPUR)]), steps:(L_, key) => TBi([{ h:"Australian dollars", v:[0, 100, 500] }, { h:cap(P.b.n), v:[0, P.f[1], a5(P)].map(z => vs(z)), b:[true, false, true] }, { h:cap(R.b.n), v:[0, R.f[1], a5(R)].map(z => vs(z)), b:[true, false, true] }], key, "bldT") + LNC("One big square up the side is worth", `${vs(My)} is one good scale`, key) + LNC(`From your graph: in Australian dollars, ${uvC(R.b, b)} is`, `$${vs(v)}`, key) + LNC(`So in ${P.b.n} it is`, vs(r6(kC(P) * v)), key), why:`The dollars are the link: across to the ${R.b.n} line, down to $${vs(v)}, then up to the ${P.b.n} line.` });
    }
    const P0 = li === 2 && n % 3 === 2 ? uniq(used, () => pick(CPR.filter(P => P.f[1] <= 500)), P => "Jm" + P.id) : pairW(used, "J", li, null); if(!P0) return null; const P = papC(P0), k = kC(P), [f0, f1] = P.f, X = XC(P), Y1 = r6(k * X), g = P.$ ? [600, "You change $600."] : pick(P.go), q = P.$ ? [3 * f1, `A hotel room costs ${uvC(P.b, 3 * f1)} a night.`] : pick(P.ret), gy = [r6(k * g[0]), r6(q[0] / k)];
    const use = key => RDW(P, g[0], g[1], false, key) + RDW(P, q[0], q[1], true, key), pts = L => L.filter(x => x).map(x => PTV([x, r6(k * x)], CORA, { t:"" })), rds = [rdC([g[0], gy[0]], false, CORA), rdC([gy[1], q[0]], true, CPUR)];
    if(li === 2){ const Mx = niceUp(X, 6), My = niceUp(Y1, 6), bl = num => blankC(P.a, P.b, Mx, My, num);
      return drawnQ("j2" + P.id, { full:true, side:true, cc:"wsVar wsCv", ask:`${cap(factC(P))}. Make a conversion graph for up to ${uvC(P.a, X)}. Choose the scales.`, fig:() => GJ(bl(false), []), figKey:() => GJ(bl(true), [Object.assign(line(k, 0), { to:X })].concat(pts([0, X]), rds)), steps:(L_, key) => LNC(`${uvC(P.a, X)} is ${abC(P)}`.trim(), uvC(P.b, Y1), key, usC(P.b)) + LNC("One big square along the bottom is worth", `${uvC(P.a, Mx)} is one good scale`, key, usC(P.a)) + LNC("One big square up the side is worth", `${uvC(P.b, My)} is one good scale`, key, usC(P.b)) + `<div class="ind doW">Number each axis, mark two points, and join them with a ruler. Then use your graph.</div>` + use(key) + LNC(`Its equation, with ${X_} for the ${P.a.n}:`, vrH(DIRV(k)), key), why:`Your scales can be different, as long as the numbers go up evenly and the whole line fits. ${NW(`${vs(f1)} ÷ ${vs(f0)} = ${kN(k)}`)} is the gradient: the number of ${P.b.n} for one ${P.a.one}.` }); }
    const xs = li === 0 ? [0, f0, X] : [0, f0, r6(X / 2), X], pl = () => plW(P, { W:380, H:290 });
    return drawnQ("j" + li + P.id, { full:true, side:true, cc:"wsVar wsCv", ask:`${cap(factC(P))}. Finish the table, then draw the conversion graph.`, fig:() => GJ(pl(), []), figKey:() => GJ(pl(), [line(k, 0)].concat(pts(xs), rds)), steps:(L_, key) => TBi([{ h:axC(P.a), v:xs.map(x => vs(x)) }, { h:axC(P.b), v:xs.map(x => vs(r6(k * x))), b:xs.map(x => x !== f0) }], key, "bldT") + `<div class="ind doW">Mark the points. Join them with a ruler. Then use your graph.</div>` + use(key), why:`0 ${P.a.n} is 0 ${P.b.n}, so the line starts at ${PTH([0, 0])}. A point at the far end makes the line more accurate. ${uvC(P.a, X)} is ten times the fact: ${NW(`${vs(f1)} × 10 = ${vs(Y1)}`)}. Within half a small square is right.` });
  }

  /* ---------- K: by what factor? ---------- */
  function wFac(level, i, o, used){
    const li = LVI[level], ps = shuffle(li === 0 ? [1, -1, 1, -1] : [1, -1, 1, -1, -1]), M = shuffle(li === 0 ? [2, 3, .5, 2, 4] : li === 1 ? [3, .5, 10, 4, .2] : li === 2 ? [1.5, .5, 5, .1, 3] : [2, 3, .5, 1.5, 10]);
    /* at Spicy, percentages: [the multiplier, what happens to x, the same in an inverse variation] */
    const PC = { "-1":shuffle([[1.25, "goes up by 25%", "goes down by 20%"], [.8, "goes down by 20%", "goes up by 25%"], [.5, "goes down by 50%", "doubles, so it goes up by 100%"]]), 1:shuffle([[1.25, "goes up by 25%", "goes up by 25%"], [.7, "goes down by 30%", "goes down by 30%"]]) };
    const rows = ps.map((p, j) => { const m = M[j], f = Math.pow(m, p), pc = li === 3 && PC[p].length ? PC[p].shift() : null; if(pc) return [propH(p), `${X_} ${pc[1]}`, { a:`${Y_} ${pc[2]}` }]; const D = f < 1, v = D ? r6(1 / f) : f; return [propH(p), `${X_} ${chW(m)}`, { a:`${Y_} is ${CHG[f] ? CHG[f][0].slice(3) : `${D ? "divided" : "multiplied"} by ${FN(v)}`}` }]; });
    const sig = "fac" + rows.map(r => stripT(r[0] + r[1])); if(used.has(sig)) return null; used.add(sig);
    return drawnQ(sig, { full:true, cc:"wsVar", ask:`What happens to ${Y_}? You don’t need to know ${K_}.`, steps:(L_, key) => TQ(["Relationship", `What happens to ${X_}`, `What happens to ${Y_}`], rows, key, "varT facT") + (li === 3 ? PLK(`In an inverse variation, why isn’t “up by 25%” matched by “down by 25%”?`, NW(`1 ÷ 1.25 = 0.8, not 0.75`), key) : PLK(`Try one of them with ${EQ0(`${K_} = 12`)} and ${EQ0(`${X_} = 2`)} to check.`, `such as ${propH(-1)}: from ${NW("12 ÷ 2 = 6")} to ${NW("12 ÷ 4 = 3")} when ${X_} is doubled`, key)), why:`Direct: ${Y_} changes by the same multiplier. Inverse: divide by it instead.` });
  }

  /* ---------- J: with a square. An extension: it is not in NESA's dot points for MA5-RAT-P-01 ---------- */
  const SQS = [
    { id:"fall", p:2, q:(a, b, x) => `The distance a stone falls varies directly as the square of the time. It falls ${b} m in the first ${a === 1 ? "second" : `${a} seconds`}. How far does it fall in the first ${x} seconds?`, N:[[2, 20, 3], [2, 20, 5], [1, 5, 4], [3, 45, 2]], u:["", "m"], X:"time", Y:"distance" },
    { id:"brake", p:2, q:(a, b, x) => `On one road, the braking distance of a car varies directly as the square of its speed. At ${a} km/h it is ${b} m. What is it at ${x} km/h?`, N:[[40, 10, 80], [30, 6, 60], [50, 16, 100], [40, 10, 60]], u:["", "m"], X:"speed", Y:"braking distance" },
    { id:"paver", p:2, q:(a, b, x) => `The mass of a square paver varies directly as the square of its width, if the thickness is the same. One that is ${a} cm wide has a mass of ${b} kg. What is the mass of one that is ${x} cm wide?`, N:[[20, 3, 40], [30, 9, 40], [20, 4, 50], [40, 12, 60]], u:["", "kg"], X:"width", Y:"mass" },
    { id:"light", p:-2, q:(a, b, x) => `The brightness of a lamp varies inversely as the square of the distance from it. At ${a} m the reading is ${b} units. What is it at ${x} m?`, N:[[2, 36, 3], [1, 100, 5], [2, 90, 6], [3, 40, 6], [4, 25, 2]], u:["", "units"], X:"distance", Y:"reading" }
  ];
  function wSqr(level, i, o, used){
    const li = LVI[level], z = uniq(used, () => { const S = pick(SQS), q = pick(S.N.filter(q => li < 2 ? Number.isInteger(q[2] / q[0]) || Number.isInteger(q[0] / q[2]) : true)); return q ? { S, q } : null; }, z => "J" + z.S.id + z.q); if(!z) return null; const { S, q:[a, b, x] } = z, p = S.p, k = b / Math.pow(a, p), y = r6(k * Math.pow(x, p)), D = x < a, m = D ? a / x : x / a, inv = p < 0, mul = inv === D;
    return drawnQ("sq" + S.id + z.q, { cc:"wsVar", ask:S.q(a, b, x), steps:(L_, key) => L_ < 2 ? PLK(`What happens to the ${S.X}?`, `it is ${D ? "divided" : "multiplied"} by ${FN(m)}`, key) + PLK(`So the ${S.Y} is ${mul ? "multiplied" : "divided"} by`, NW(`${FN(m)} × ${FN(m)} = ${FN(m * m)}`), key) + PLK("Answer:", `${FN(y)} ${S.u[1]}`, key, S.u[1]) : key ? PLK("Answer:", `${FN(y)} ${S.u[1]}`, key) : wls(2) + PLINE("Answer:", S.u[1]), why:`${NW(`${vs(b)} ${mul ? "×" : "÷"} ${FN(m * m)} = ${FN(y)}`)}.` });
  }

  /* ---------- M: spot the mistake ---------- */
  function wMisV(level, i, o, used){ const n = nth(used, "M"), it = freshIt(used, () => [kdMis, fkMis, cgMis][n % 3](level)); return it ? MIS(it, level) : null; }

  /* ---------- N: fluency ---------- */
  function wFluV(level, i, o, used){
    const li = LVI[level], k1 = pick(li < 2 ? [3, 4, 5, 6] : [1.5, 2.5, 3.5]), k2 = pick([24, 36, 48]), x1 = pick([4, 6, 8]), x2 = pick([3, 4, 6, 8]), [a, b] = pick([[4, 12], [5, 20], [3, 21], [6, 30]]), [c, d] = pick([[3, 8], [4, 7], [5, 9], [6, 4]]), y0 = pick([12, 20, 30, 40]), y1 = pick([12, 24, 36]), q = pick([3, 4, 5, 10]), y2 = pick([60, 120, 180]), x3 = pick([2, 4, 6]);
    const parts = [[`${vrH(DIRV(k1))}, ${axV(x1)}: ${Y_} =`, FN(k1 * x1), "xs"], [`${vrH(INVV(k2))}, ${axV(x2)}: ${Y_} =`, FN(k2 / x2), "xs"], [`${propH(1)}, and ${ayV(b)} when ${axV(a)}: ${K_} =`, FN(b / a), "xs"], [`${propH(-1)}, and ${ayV(d)} when ${axV(c)}: ${K_} =`, FN(c * d), "xs"], [`${propH(1)}, and ${ayV(y0)}. Double ${X_}: ${Y_} =`, FN(2 * y0), "xs"], [`${propH(-1)}, and ${ayV(y1)}. Double ${X_}: ${Y_} =`, FN(y1 / 2), "xs"], [`${vrH(DIRV(k1))}, ${ayV(k1 * x3)}: ${X_} =`, FN(x3), "xs"], li < 2 ? [`${vrH(INVV(k2))}, ${ayV(k2 / x3)}: ${X_} =`, FN(x3), "xs"] : [`${propH(-1)}, and ${ayV(y2)}. ${X_} is multiplied by ${q}: ${Y_} =`, FN(y2 / q), "xs"]];
    return drawnQ("flu" + [k1, k2, x1, x2, a, c, y0, y1, q, y2, x3], { full:true, cc:"wsFlu wsVar", ask:"Quick ones.", steps:(L_, key) => PARTS(parts, key), why:"" });
  }

  /* ---------- the page ---------- */
  const TYPES = [
    T_("A", "#0f766e", "#f0fdfa", 1, "Change one", "Four stories: double one amount. What happens to the other? At Spicy, start from what you want.", "twice the taps, half the time", "What happens to the other one?", wDbl, { max:4 }),
    T_("B", "#1d4ed8", "#eff6ff", 2, "Test a table", "Work out y ÷ x and x × y for every pair. One pair is never enough.", "24, 24, 24, 21: neither", "Is it the same for every pair?", wTab, { max:8 }),
    T_("C", "#6d28d9", "#faf5ff", 1, "Direct, inverse or neither?", "Six pairs of amounts to sort, with a reason for each one.", "a candle burning down: neither", "Sort them, and say why.", wSrt, { max:2 }),
    T_("D", "#a21caf", "#fdf4ff", 1, "Four ways to say it", "In NESA’s words, with ∝, as an equation and as a graph: one is given, find the others. At Spicy, find the constant of variation too.", "T is proportional to the reciprocal of s: T = k/s", "The same relationship, four ways.", wFrm, { max:4 }),
    T_("E", "#c2410c", "#fff7ed", 4, "Find k, then use it", "A story and one pair of numbers. Find what stays the same, then another value.", "3 painters, 8 hours: 24 hours of work", "What stays the same?", wFnd, { max:12 }),
    T_("F", "#15803d", "#f0fdf4", 2, "A table and its graph", "Finish the table, then draw the graph on a printed grid. At Spicy, two graphs that cross.", "y = 12/x and y = 3x meet at (2, 6)", "Plot the points, then join them.", wGra, { max:6 }),
    T_("G", "#0369a1", "#f0f9ff", 2, "k from a graph", "One marked point gives k, the equation, and values that are off the graph.", "(4, 6) on a curve: k = 24", "One point is enough.", wKgr, { max:8 }),
    T_("H", "#b45309", "#fffbeb", 2, "Work backwards", "The other amount is known this time. At Spicy, some people leave before the job is finished.", "How many painters for 4 hours?", "Start from what stays the same.", wBac, { max:10 }),
    T_("I", "#0f766e", "#f0fdfa", 2, "Read a conversion graph", "Miles and kilometres, cups and millilitres, dollars and euros. Read it both ways, then go past its edge. At Spicy, two currencies on one graph, and °C to °F: is it a direct variation?", "30 miles is about 48 km", "Up to the line, then across. Or start from the other axis.", wRdC, { max:6 }),
    T_("J", "#1d4ed8", "#eff6ff", 1, "Draw a conversion graph", "One fact and (0, 0) make the whole graph. Numbered grids at Sweet and Mild; students choose the scale at Medium and Spicy. At Spicy, some don’t start at (0, 0).", "5 miles is about 8 km, so 50 miles is about 80 km", "One fact is enough.", wDrC, { max:4 }),
    T_("K", "#be185d", "#fdf2f8", 1, "By what factor?", "No numbers for y, and no k. Only what happens to x. At Spicy, percentages.", "y ∝ 1/x: x up by 25%, y down by 20%", "You don’t need k.", wFac, { off:true, mix:true, max:4 }),
    T_("L", "#0e7490", "#ecfeff", 2, "Extension: with a square", "Beyond the syllabus dot points for this outcome. Falling, braking, light and pavers: one amount varies as the square of the other.", "3 times as far away: a ninth as bright", "Use the multiplier twice.", wSqr, { off:true, max:8 }),
    T_("M", "#dc2626", "#fef2f2", 2, "Spot the mistake", "Someone’s working to put right: adding instead of multiplying, the wrong kind, k upside down, the wrong axis.", "“twice the taps, twice the time”", "Find it, and say what to do instead.", wMisV, { max:8 }),
    T_("N", "#334155", "#f8fafc", 1, "Fluency", "Eight quick ones: find y, find x, find k, double x.", "y = 24/x, x = 6: y = 4", "Quick ones.", wFluV, { off:true, max:4 })
  ];
  function exampleV(){
    const g = onlyOf("FG", "FG")(TYPES), c = onlyOf("IJ", "IJ")(TYPES), pl = plP(null, 8, 12);
    if(c){ const P = papC(UPR.find(z => z.id === "mile")); return exStrip(GC(plW(P, { W:290, H:200 }), [lnC(1.6, 0, CTEA, { sw:2.4 }), rdC([30, 48], false, CORA)], .23), "5 miles is about 8 km. Make the graph, and use it", [["Two points", "(0, 0) and (50, 80)", "0 miles is 0 km, and ten times the fact is 50 miles, about 80 km"], ["Draw it", "a straight line", "with a ruler, from one point to the other"], ["Use it", "30 miles is about 48 km", "up to the line, then across"], ["Go back", "start up the side", "across to the line, then down"]]); }
    if(g) return exStrip(GV(pl, [{ fn:x => 24 / x, c:BLUv }, DOT([3, 8], ORA)], 4.2), `This curve is an inverse variation`, [["The point", `(3, 8)`, "read it from the grid"], ["What stays the same", `3 × 8 = 24`, `so ${EQ0(`${K_} = 24`)}`], ["Equation", vrH(INVV(24)), `the same as ${EQ0(`${X_} × ${Y_} = 24`)}`], ["Use it", `24 ÷ 6 = 4`, `when ${axV(6)}, ${ayV(4)}`]]);
    return exStrip("", "3 painters take 8 hours to paint a hall. How long would 4 painters take?", [["Which kind?", "inverse", "twice as many painters would take half the time"], ["What stays the same", "3 × 8 = 24", "painters × hours: one painter alone would take 24 hours"], ["Use it", "24 ÷ 4 = 6", "4 painters would take 6 hours"], ["Check", "4 × 6 = 24", "the same as before"]]);
  }
  startPage({ title:"Direct and Inverse Variation", paper:"Direct and Inverse Variation", code:() => "Stage 5 · MA5\u2011RAT\u2011P\u201101 (Path)",
    types:TYPES, levels:LV_(["two kinds only, whole numbers, and a box for each step", "some are neither, and both kinds are mixed", "tables with no story, and less help", "near misses, any multiplier, and jobs that change part way"]), example:exampleV,
    yourTurn:n => { const P = [["ACE", "Write a story of your own for y = 60/x. What does the 60 mean in it?"], ["AEH", "Write a story of your own for y = 2.5x. What does the 2.5 mean in it?"], ["BC", "Make a table with four pairs that looks like inverse variation at first, but isn’t."], ["D", "Write three sentences about y = 3x. Use different words each time, and make them all mean the same thing."], ["DG", "Draw y = 2x and y = 2/x on one set of axes. What is the same about them? What is different?"], ["FG", "How many points with whole-number coordinates are on y = 36/x? List them."], ["CM", "“The more you study, the fewer mistakes you make, so it is inverse variation.” What would have to be true?"], ["L", "A photo is made 10% wider and 10% taller. By what percentage does its area go up?"], ["IJ", "Two friends read the same graph. One gets 47 km and the other gets 49 km. Can both of them be right?"], ["IJ", "Make a conversion graph for two units of your own. What is the one fact that you need?"], ["H", "5 people take 6 hours. How many people would be needed to finish in 1 hour? Would that really work?"]], Q = P.filter(p => [...p[0]].some(onT)); return Q.length ? Q[n % Q.length][1] : P[0][1]; },
    api:{ SG, T:{} } });
