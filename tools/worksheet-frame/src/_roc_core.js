  /* =====================================================================
     RATES OF CHANGE: THE WORKSHEET'S BANK (built file: do not edit)
     Written by tools/rates-quiz/build.py: the teaching tools' engines, cut from their tool-shell sources and
     wrapped; the quizzes' question makers; then the linear family's ws/common.js, the Linear Path family's ws/pcom.js, two colours of the Non-linear Path family's and ws/roc.js.
     Change a tool's maths or these files, then re-run build.py and tools/worksheet-frame/rebuild.py . rates-of-change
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
const SETQ = { pred:false, pre:false, real:false, what:true, tryi:false, form:"frac", lvl:"b" };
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
ENG.hc = (function(HOOK){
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
     THE TOOL: its stories, levels, settings and questions
     ===================================================================== */
  const DEC_EXACT = true;
  const LVN = { a:"Getting started", b:"Core", c:"Going further" }, LVL = () => S.set.lvl;
  const STORE = "mmt.howIsItChanging.v1";
  const TABS = [1, 2, 3, 4, 5];
  const TAG = { 1:"Constant rates", 2:"Name the change", 3:"Take a trip", 4:"10 more", 5:"Draw it from words" };
  const SET0 = { tab:1, lvl:"b", c1:"mix", c2:"mix", c3:"mix", c4:"mix", c5:"mix", pre:true, real:true };
  const NBS = "\u00a0", THIN = "\u202F";

  /* ---------------- the names ----------------
     Two questions give the full name. d: is it going up (1) or down (−1)? t: are the steps getting bigger (1), smaller (−1), or staying the same (0)?
     "Rate" is the size of the step, as in NESA's "increasing at a decreasing rate". */
  const DW = d => d > 0 ? "increasing" : "decreasing", RW = t => t > 0 ? "an increasing rate" : t < 0 ? "a decreasing rate" : "a constant rate";
  const NM = (d, t) => `${DW(d)} at ${RW(t)}`, NMH = (d, t) => `<span class="nm"><b class="d">${DW(d)}</b> at <b class="r">${RW(t)}</b></span>`;
  /* the steps of a list of values, and what they do */
  const difs = ys => ys.slice(1).map((y, i) => r6(y - ys[i]));
  const kindD = D => { const d = Math.sign(D.reduce((a, b) => a + b, 0)), A = D.map(Math.abs), up = A.slice(1).every((v, i) => v > A[i] - 1e-9), dn = A.slice(1).every((v, i) => v < A[i] + 1e-9); return { d, t:up && dn ? 0 : up ? 1 : dn ? -1 : null }; };

  /* ---------------- values and units ----------------
     u is written after a number (%, cm); $ makes it money; k: thousands of dollars */
  const val = (C, v, dp) => C.$ ? money(v) : C.k === true ? `$${vs(v, dp)}${NBS}000` : vs(v, dp == null ? 3 : dp) + (C.u ? (C.u === "%" ? "" : NBS) + C.u : "");
  const sgn = (C, v, dp) => (v < 0 ? MINUS : "+") + val(C, Math.abs(v), dp);
  const per = (C, v) => `${val(C, Math.abs(v))} per ${C.x1}`;
  const xW = (C, x) => `${vs(x)}${NBS}${C.xs || (x === 1 ? C.x1 : C.xn)}`, wide = C => xW(C, C.dx);

  /* ---------------- tab 1: constant rates ----------------
     from c, m more for each x1, up to X, in steps of dx. real: what would change the rate, what would only change the start, and what would only change the steps you look at */
  const CON = [
    { id:"pay20", lv:"a", t:"Paid by the hour", s:"Money", th:"coins", say:"Kai earns $20 for every hour of work.", xn:"hours", x1:"hour", dx:1, X:6, $:true, c:0, m:20, it:"his pay", ax:"Pay ($)", Y:140, bend:["After 4 hours he is paid extra", "He is given $50 before he starts", "You look at it every half hour"], c2:50, k2:1.6, bw:"He is paid more for each hour, so the line gets steeper." },
    { id:"bath", lv:"a", t:"Filling a bath", s:"Volume", th:"tap", say:"A tap fills a bath at the same rate all the time.", xn:"minutes", x1:"minute", dx:1, X:8, u:"L", c:0, m:12, it:"the water", ax:"Water (L)", Y:100, bend:["Someone turns the tap down", "There is already 20 L in the bath", "You look at it every 2 minutes"], c2:20, k2:.4, bw:"Less water comes out each minute, so the line gets less steep." },
    { id:"candle", lv:"a", t:"A candle burns down", s:"Length", th:"candle", say:"A candle is 20 cm tall. It burns down by the same amount every hour.", xn:"hours", x1:"hour", dx:1, X:10, u:"cm", c:20, m:-2, it:"its height", ax:"Height (cm)", Y:26, bend:["The candle gets wider lower down", "The candle is 25 cm tall to begin with", "You measure it every 2 hours"], c2:25, k2:.45, bw:"There is more wax to burn, so it goes down more slowly." },
    { id:"pay28", lv:"b", t:"Paid by the hour", s:"Money", th:"coins", say:"Kai earns $28 for every hour of work.", xn:"hours", x1:"hour", dx:1, X:6, $:true, c:0, m:28, it:"his pay", ax:"Pay ($)", Y:180, bend:["After 4 hours he is paid extra", "He is given $50 before he starts", "You look at it every half hour"], c2:50, k2:1.6, bw:"He is paid more for each hour, so the line gets steeper." },
    { id:"batt", lv:"b", t:"A phone goes flat", s:"Science", th:"batt", say:"A phone is fully charged. It plays music all day.", xn:"hours", x1:"hour", dx:2, X:12, u:"%", c:100, m:-8, it:"the charge", ax:"Charge (%)", Y:110, bend:["Someone watches a video on it", "It is only half charged to begin with", "You look at it every hour"], c2:50, k2:1.7, bw:"The screen uses more charge each hour, so the line gets steeper." },
    { id:"save", lv:"b", t:"Saving up", s:"Money", th:"coins", say:"Ruby has $60. She saves the same amount every week.", xn:"weeks", x1:"week", dx:2, X:10, $:true, c:60, m:15, it:"the total", ax:"Total ($)", Y:240, bend:["She gets a job, and saves more each week", "She has $100 to begin with", "You look at it every week"], c2:100, k2:1.9, bw:"She saves more each week, so the line gets steeper." },
    { id:"candle2", lv:"b", t:"A candle burns down", s:"Length", th:"candle", say:"A candle is 24 cm tall. It burns down by the same amount every hour.", xn:"hours", x1:"hour", dx:2, X:16, u:"cm", c:24, m:-1.5, it:"its height", ax:"Height (cm)", Y:31, bend:["The candle gets wider lower down", "The candle is 30 cm tall to begin with", "You measure it every hour"], c2:30, k2:.45, bw:"There is more wax to burn, so it goes down more slowly." },
    { id:"air", lv:"c", t:"Up a mountain", s:"Geography", th:"air", say:"It is 26 °C at the beach. As you climb, the air gets colder: about 6.5 °C for every kilometre.", xn:"kilometres", xs:"km", x1:"kilometre", dx:1, X:4, u:"°C", c:26, m:-6.5, it:"the temperature", ax:"Temperature (°C)", xt:"Height above the sea (km)", Y:31, bend:["You climb up into thick cloud", "It is 30 °C at the beach", "You measure it every 500 m"], c2:30, k2:.6, bw:"Inside a cloud the air usually cools more slowly as you climb." },
    { id:"fuel", lv:"c", t:"A long drive", s:"Volume", th:"fuel", say:"A car sets off with 52 L of fuel. On the highway it uses 6.5 L for every 100 km.", xn:"kilometres", xs:"km", x1:"kilometre", dx:100, X:800, u:"L", c:52, m:-.065, it:"the fuel left", ax:"Fuel left (L)", xt:"Distance (km)", Y:56, bend:["It leaves the highway, and gets stuck in traffic", "It sets off with 40 L", "The driver looks every 50 km"], c2:40, k2:1.7, bw:"It uses more fuel for every kilometre, so the line gets steeper." },
    { id:"bamboo", lv:"c", t:"Watch it grow", s:"Science", th:"bamboo", say:"One kind of bamboo can grow about 90 cm in a day. This one is 120 cm tall.", xn:"hours", x1:"hour", dx:4, X:24, u:"cm", c:120, m:3.75, it:"its height", ax:"Height (cm)", Y:240, bend:["The nights are colder, and it grows less", "It is 150 cm tall to begin with", "You measure it every hour"], c2:150, k2:.35, bw:"It grows less each hour, so the line gets less steep." }
  ];

  /* ---------------- tab 2: name how it is changing ----------------
     ys the values, dx apart. go what it keeps doing · mean [what the name means, two that are wrong] · part where one part changes to the next, in a story with two parts · opp the other way of telling it (how far it has fallen) */
  const VAR = [
    { id:"tank", lv:"a", t:"A tank with a hole", s:"Science", th:"hole", say:"There is a hole near the bottom of a tank. The water is 36 cm deep, and it runs out.", xn:"minutes", x1:"minute", dx:1, ys:[36, 25, 16, 9, 4, 1, 0], u:"cm", it:"the depth", ax:"Depth (cm)", Y:39, sq:t => (6 - t) * (6 - t), verb:"drop",
      mean:["It keeps emptying, more and more slowly", "It empties faster and faster", "It starts to fill up again"] },
    { id:"tower", lv:"a c", t:"Dropped from a tower", s:"Science", th:"ball", say:"A ball is dropped from the top of a tower. It is 80 m up.", xn:"seconds", x1:"second", dx:1, ys:[80, 75, 60, 35, 0], u:"m", ab:true, it:"its height", ax:"Height (m)", Y:88, sq:t => 80 - 5 * t * t, verb:"drop",
      mean:["It falls faster and faster", "It falls more and more slowly", "It goes back up"], opp:{ q:"how far it has fallen", ax:"Distance fallen (m)", it:"the distance fallen" } },
    { id:"views", lv:"a", t:"A video goes viral", s:"Digital", th:"views", say:"50 people have seen a video. Every hour, the total doubles.", xn:"hours", x1:"hour", dx:1, ys:[50, 100, 200, 400, 800], u:"", it:"the total", ax:"People who have seen it", Y:860, sq:t => 50 * Math.pow(2, t), verb:"grow",
      mean:["More new people see it every hour than the hour before", "The same number of new people see it every hour", "Fewer new people see it every hour"] },
    { id:"charge", lv:"a b", t:"Charging a phone", s:"Science", th:"bolt", say:"A flat phone is plugged in. Someone looks at it every 20 minutes.", xn:"minutes", x1:"minute", dx:20, ys:[0, 40, 64, 80, 90, 96], u:"%", ab:true, it:"the charge", ax:"Charge (%)", Y:108, verb:"grow",
      mean:["It keeps charging, more and more slowly", "It charges faster and faster", "It is losing charge"] },
    { id:"tea", lv:"b", t:"A cup of tea cools", s:"Science", th:"tea", say:"A cup of tea is made with hot water. The room is at 22 °C.", xn:"minutes", x1:"minute", dx:10, ys:[90, 71, 57, 47, 40, 35], u:"°C", ab:true, it:"the temperature", ax:"Temperature (°C)", Y:98, verb:"drop",
      mean:["It keeps cooling, more and more slowly", "It cools faster and faster", "It starts to warm up again"] },
    { id:"cold", lv:"b", t:"Out of the fridge", s:"Science", th:"can", say:"A cold drink is taken out of the fridge. The room is at 26 °C.", xn:"minutes", x1:"minute", dx:10, ys:[4, 11, 16, 19, 21], u:"°C", ab:true, it:"the temperature", ax:"Temperature (°C)", Y:25, verb:"grow",
      mean:["It keeps getting warmer, more and more slowly", "It gets warmer, faster and faster", "It is getting colder"] },
    { id:"car", lv:"b", t:"Away from the lights", s:"Speed", th:"car", say:"The lights turn green, and an electric car pulls away.", xn:"seconds", x1:"second", dx:1, ys:[0, 2, 8, 18, 32, 50], u:"m", it:"the distance", ax:"Distance (m)", Y:55, sq:t => 2 * t * t, verb:"grow",
      mean:["It goes further every second than the second before", "It goes the same distance every second", "It goes less far every second"] },
    { id:"vase", lv:"b", t:"A vase with straight sides", s:"Volume", th:"tap", say:"A steady tap fills a vase with straight sides.", xn:"seconds", x1:"second", dx:2, ys:[0, 5, 10, 15, 20, 25], u:"cm", it:"the depth", ax:"Depth (cm)", Y:28, sq:t => 2.5 * t, verb:"grow",
      mean:["The depth goes up by the same amount every time", "The depth stays the same", "It fills faster and faster"] },
    { id:"loan", lv:"b c", t:"Paying off a home", s:"Money", th:"loan", say:"A family borrows $500 000 to buy a home. They pay the same amount every month for 30 years.", note:"The interest is 6% a year.", xn:"years", x1:"year", dx:5, ys:[500, 465, 418, 355, 270, 155, 0], k:true, ab:true, it:"the amount they owe", hd:"Owing", ax:"Still owing ($ thousands)", Y:540, verb:"drop",
      mean:["They pay it off slowly at first, and then faster and faster", "They pay it off quickly at first, and then more and more slowly", "They owe more and more"], opp:{ q:"how much they have paid off", ax:"Paid off ($ thousands)", it:"what they have paid off" } },
    { id:"sun", lv:"c", t:"A sunflower grows", s:"Science", th:"sun", say:"Scientists measured sunflowers as they grew. These heights are 14 days apart.", note:"Real data, from Reed and Holland, 1919. Day 0 is their first measurement.", xn:"days", x1:"day", dx:14, ys:[18, 68, 131, 206, 247, 254], u:"cm", it:"its height", ax:"Height (cm)", Y:275, verb:"grow", part:{ at:35, n:3, k:[[1, 1], [1, -1]], opts:["Between day 28 and day 42, where it is steepest", "At day 70, where it is tallest", "It is all one part"], why:["Yes. Up to there the steps get bigger. After it, they get smaller.", "That is the end. Look for where the steps stop getting bigger.", "The steps get bigger, and then they get smaller."] },
      when:{ hl:[28, 42], q:"When is it growing fastest?", opts:["In the middle, where the graph is steepest", "At the end, where the graph is highest", "At the start"], why:["Yes. Steepest is fastest: about 75 cm in 14 days.", "It is tallest then. But it only grew 7 cm in the last 14 days.", "It grew 50 cm in the first 14 days. Look for the biggest step."] } },
    { id:"tide", lv:"c", t:"The tide comes in", s:"Geography", th:"tide", say:"It is low tide at a jetty. The water rises for 6 hours, until high tide.", tipS:"Sailors estimate it like this. It is called the rule of twelfths: 1, 2, 3, 3, 2 and 1 twelfths of the rise.", xn:"hours", x1:"hour", dx:1, ys:[.4, .5, .7, 1, 1.3, 1.5, 1.6], u:"m", ab:true, it:"the depth", ax:"Depth (m)", Y:1.8, verb:"grow", part:{ at:3, n:3, k:[[1, 1], [1, -1]], opts:["After 3 hours, where it is steepest", "After 6 hours, at high tide", "It is all one part"], why:["Yes. Up to there the steps get bigger. After it, they get smaller.", "That is the end. Look for where the steps stop getting bigger.", "The steps get bigger, and then they get smaller."] },
      when:{ hl:[2, 4], q:"When does the water rise fastest?", opts:["Halfway between low tide and high tide", "At high tide", "At low tide"], why:["Yes. That is where the graph is steepest: 0.3 m in an hour.", "The water is deepest then. But it has almost stopped rising.", "It has only just started to rise: 0.1 m in the first hour."] } },
    { id:"hit", lv:"c", t:"Straight up", s:"Science", th:"up", say:"A ball is hit straight up. It goes up, and it comes back down.", xn:"seconds", x1:"second", dx:1, ys:[0, 25, 40, 45, 40, 25, 0], u:"m", ab:true, it:"its height", ax:"Height (m)", Y:50, sq:t => 30 * t - 5 * t * t, verb:"change", part:{ at:3, n:3, k:[[1, -1], [-1, 1]], opts:["After 3 seconds, at the top", "After 1 second, on the way up", "After 6 seconds, when it lands"], why:["Yes. It stops going up, and starts to come down.", "It is still going up after 1 second.", "That is the end. Look for where it stops going up."] },
      when:{ hl:[2, 4], q:"When is it moving slowest?", opts:["Near the top, where the graph is nearly flat", "Just before it lands", "Just after it is hit"], why:["Yes. The smallest steps are at the top.", "Its height is low then. But the steps are the biggest there, so it is going fast.", "The first step is one of the biggest: it is going fast."] } }
  ];

  /* ---------------- tab 3: trips ----------------
     parts [seconds, speed at the start, speed at the end, which way (1 away, −1 back)]. The speed changes evenly in a part, so a part where it changes is a curve and every other part is straight */
  const TRIP = [
    { id:"bus", lv:"a", t:"From stop to stop", s:"Distance", th:"bus", who:"The bus", he:"it", say:"A bus drives from one stop to the next.", from:"the first stop", ax:"Distance from the first stop (m)", d0:0, parts:[[20, 0, 15, 1], [30, 15, 15, 1], [20, 15, 0, 1]], X:80, Y:800, yg:100, xg:10 },
    { id:"lift", lv:"a b", t:"Up and down in the lift", s:"Height", th:"lift", who:"The lift", he:"it", say:"A lift goes up, waits with its doors open, and comes down again.", from:"the ground", ax:"Height above the ground (m)", up:true, d0:0, parts:[[2, 0, 3, 1], [6, 3, 3, 1], [2, 3, 0, 1], [6, 0, 0, 0], [2, 0, 3, -1], [6, 3, 3, -1], [2, 3, 0, -1]], X:28, Y:28, yg:4, xg:2 },
    { id:"post", lv:"b", t:"To the post box and back", s:"Distance", th:"bike", who:"Mia", he:"she", say:"Mia rides from home to the post box, posts a letter and rides home.", from:"home", ax:"Distance from home (m)", d0:0, parts:[[10, 0, 6, 1], [40, 6, 6, 1], [10, 6, 0, 1], [20, 0, 0, 0], [10, 0, 7.5, -1], [30, 7.5, 7.5, -1], [10, 7.5, 0, -1]], X:140, Y:350, yg:50, xg:10 },
    { id:"jog", lv:"c", t:"Home from training", s:"Distance", th:"run", who:"Leo", he:"he", say:"Leo is at training, 600 m from home. He jogs, then slows down and walks.", from:"home", ax:"Distance from home (m)", d0:600, parts:[[10, 0, 3, -1], [100, 3, 3, -1], [10, 3, 1.5, -1], [170, 1.5, 1.5, -1], [10, 1.5, 0, -1]], X:320, Y:700, yg:100, xg:20 },
    { id:"train", lv:"c", t:"Slow down for the works", s:"Distance", th:"train", who:"The train", he:"it", say:"A train leaves a station. It has to go slowly past some track works.", from:"the station", ax:"Distance from the station (m)", d0:0, parts:[[20, 0, 20, 1], [20, 20, 20, 1], [10, 20, 10, 1], [20, 10, 10, 1], [10, 10, 20, 1], [10, 20, 20, 1], [20, 20, 0, 1]], X:120, Y:1600, yg:200, xg:10 }
  ];

  /* ---------------- tab 4: the same amount more, in inverse variation (y = k ÷ x) and in direct variation (y = m x) ---------------- */
  const HMS = m => { const s = Math.round(m * 60), a = Math.floor(s / 60), b = s % 60; return (a ? `${a}${NBS}min` : "") + (a && b ? NBS : "") + (b || !a ? `${b}${NBS}s` : ""); };
  const INV = [
    { id:"drive", lv:"a b c", t:"Which saves more time?", s:"Speed", say:"A trip is 10 km long.", k:600, dx:10, P:[[50, 60], [100, 110]], X:120, Y1:14, Y2:66, x0:10, xu:"km/h", xq:"speed", yq:"time", f:HMS, ax:"Time for 10 km (min)", xt:"Speed (km/h)", sign:true, more:"10 km/h more", gain:"saves", vq:"Which saves more time?", why50:"Yes. 50 km/h is 50 km in 60 minutes, so 10 km takes 60 ÷ 5.",
      bad:[[5, "50 ÷ 10 is how many trips you could do in an hour. How long is each one?"], [50, "In 50 minutes you would go much further. In 60 minutes you go 50 km."]], dir:{ m:1, q:"Now drive for 1 hour. How much further do you go for every 10 km/h more?", ok:"10 km further, every time", w1:"Less and less far", w2:"Further and further", ax:"Distance in 1 hour (km)", Y:125, u:"km", say:"In 1 hour, 10 km/h more is always 10 km further." }, left:"At 100 km/h the whole trip only takes 6 minutes, so there isn’t much time left to save.", leftQ:"Why does the same 10 km/h save less time at high speed?", leftW:["There is not much time left to save", "The car is using more fuel", "The trip gets longer"] },
    { id:"bill", lv:"a b", t:"Sharing a bill", s:"Money", say:"Some friends share a $60 bill equally. Then one more friend comes.", k:60, dx:1, P:[[2, 3], [5, 6]], X:8.6, Y1:36, Y2:66, x0:1, xu:"people", xq:"number of people", yq:"share", $:true, ax:"Each person pays ($)", xt:"Number of people", more:"1 more person", gain:"saves", vq:"Which saves each person more?", whole:true, why50:"Yes. $60 shared by 2 people is 60 ÷ 2.",
      bad:[[120, "That is 60 × 2. Sharing means that you divide."], [58, "That takes 2 off. Share the $60 between 2 people."]], dir:{ m:12, q:"Now everyone orders a $12 meal. How much more is the bill for every person who comes?", ok:"$12 more, every time", w1:"Less and less more", w2:"More and more", ax:"The whole bill ($)", Y:105, u:"$", say:"At $12 a meal, 1 more person is always $12 more." }, left:"With 5 people, each pays only $12, so there isn’t much left to save.", leftQ:"Why does 1 more person save less when there are more people?", leftW:["There is not much of each share left to save", "The bill gets bigger", "Some people don’t pay"] },
    { id:"econ", lv:"c", t:"Which change saves more fuel?", s:"Money", say:"Two families change their cars. Each new car goes 5 km further on every litre.", k:100, dx:5, P:[[5, 10], [15, 20]], X:27, Y1:23, Y2:23, x0:5, xu:"km per litre", xq:"distance on 1 litre", yq:"fuel", u:"L", ax:"Fuel for 100 km (L)", xt:"Distance on 1 litre (km)", more:"5 km more on a litre", gain:"saves", vq:"Which saves more fuel over 100 km?", why50:"Yes. 100 km ÷ 5 km for each litre is 20 L.",
      bad:[[500, "That is 100 × 5. Every litre takes the car 5 km, so divide."], [5, "That is how far it goes on 1 litre. How many litres for 100 km?"]], dir:{ m:40, q:"Now put 40 L in the tank. How much further does it go for every 5 km more on a litre?", ok:"200 km further, every time", w1:"Less and less far", w2:"Further and further", ax:"Distance on 40 L (km)", Y:1120, u:"km", say:"On 40 L, 5 km more on a litre is always 200 km further." }, left:"A car that does 15 km on a litre only needs 6.7 L for 100 km, so there isn’t much left to save.", leftQ:"Why does the same change save less for the second family?", leftW:["Their old car didn’t use much fuel to begin with", "Their new car is heavier", "They drive further"] }
  ];

  /* ---------------- tab 5: draw it from words ----------------
     parts [until, which way, how the steps change]; st the start: [lowest, highest] it can be, as parts of the scale; en the end, if the words say it. f a graph that works */
  const EXPO = (a, b, L) => t => Math.abs(L) < 1e-6 ? a + (b - a) * t : a + (b - a) * (Math.exp(L * t) - 1) / (Math.exp(L) - 1);
  const DRAW = [
    { id:"soup", lv:"a", t:"Hot soup", s:"Temperature", w:"A bowl of hot soup is left on the bench. It cools quickly at first, and then more and more slowly.", ax:"Temperature", xt:"Time", X:6, p:[[6, -1, -1]], st:[.55, 1, "hot, near the top"], v:[.92, .3] },
    { id:"skate", lv:"a", t:"Down the ramp", s:"Distance", w:"A skater starts from rest at the top of a ramp. She rolls faster and faster. Draw how far she has gone.", ax:"Distance gone", xt:"Time", X:6, p:[[6, 1, 1]], st:[0, .1, "at 0: she hasn’t gone anywhere yet"], v:[0, .92] },
    { id:"pool", lv:"a", t:"Filling a pool", s:"Volume", w:"A pool is empty. A pump fills it, and the pump never speeds up or slows down. Draw how much water is in the pool.", ax:"Water in the pool", xt:"Time", X:6, p:[[6, 1, 0]], st:[0, .1, "at 0: the pool is empty"], v:[0, .88] },
    { id:"balloon", lv:"a", t:"Let the air out", s:"Volume", w:"A blow-up mattress is full of air. When the plug is pulled out, the air rushes out at first, and then it comes out more and more slowly.", ax:"Air in the mattress", xt:"Time", X:6, p:[[6, -1, -1]], st:[.55, 1, "full, near the top"], v:[.94, .08] },
    { id:"vase2", lv:"b", t:"A vase", s:"Depth", w:"A vase already has some water in it. The depth <b>increases at a decreasing rate</b>.", ax:"Depth of the water", xt:"Time", X:6, p:[[6, 1, -1]], st:[.08, .5, "above 0: there is already some water"], v:[.22, .9] },
    { id:"drop2", lv:"b", t:"Dropped from a bridge", s:"Height", w:"A stone is dropped from a bridge. Its height above the river <b>decreases at an increasing rate</b>, until it hits the water.", ax:"Height above the river", xt:"Time", X:6, p:[[6, -1, 1]], st:[.55, 1, "high up, on the bridge"], en:[0, .1, "It has to end at 0: it hits the water."], v:[.92, 0] },
    { id:"ice", lv:"b", t:"Ice in a drink", s:"Mass", w:"Some ice is put in a drink. The mass of the ice <b>decreases at a decreasing rate</b>.", ax:"Mass of the ice", xt:"Time", X:6, p:[[6, -1, -1]], st:[.45, 1, "near the top: the ice hasn’t melted yet"], v:[.9, .1] },
    { id:"rumour", lv:"b", t:"A rumour", s:"People", w:"A few people know a rumour. The number who know it <b>increases at an increasing rate</b>.", ax:"People who know it", xt:"Time", X:6, p:[[6, 1, 1]], st:[0, .2, "near 0: only a few people know it"], v:[.05, .94] },
    { id:"tram", lv:"c", t:"A tram", s:"Distance", w:"A tram leaves a stop. Its distance from the stop <b>increases at an increasing rate</b>, then <b>at a constant rate</b>, then <b>at a decreasing rate</b> until it stops.", ax:"Distance from the stop", xt:"Time", X:6, p:[[2, 1, 1], [4, 1, 0], [6, 1, -1]], st:[0, .1, "at 0: it is at the stop"], v:[0, .2, .72, .92], L:[2.4, 0, -2.4] },
    { id:"rocket", lv:"c", t:"A toy rocket", s:"Height", w:"The fuel in a toy rocket runs out, and it is already above the ground. Its height <b>increases at a decreasing rate</b>, then <b>decreases at an increasing rate</b> until it lands.", ax:"Height above the ground", xt:"Time", X:6, p:[[2, 1, -1], [6, -1, 1]], st:[.1, .78, "above 0: it is already in the air"], en:[0, .1, "It has to end at 0: it lands."], v:[.69, .92, 0], L:[-2.2, 2.4], F:x => .92 - .0575 * (x - 2) * (x - 2) },
    { id:"bean", lv:"c", t:"A bean plant", s:"Height", w:"A bean plant has just come up. Its height <b>increases at an increasing rate</b>, and then <b>at a decreasing rate</b>.", ax:"Height of the plant", xt:"Time", X:6, p:[[3, 1, 1], [6, 1, -1]], st:[0, .15, "near 0: it has just come up"], v:[.04, .48, .92], L:[2.2, -2.2] },
    { id:"tank2", lv:"c", t:"A water tank", s:"Volume", w:"A tank is full. The water in it <b>decreases at a constant rate</b>, <b>stays the same</b> while nobody is using it, and then <b>increases at a decreasing rate</b>.", ax:"Water in the tank", xt:"Time", X:6, p:[[2, -1, 0], [4, 0, 0], [6, 1, -1]], st:[.6, 1, "near the top: the tank is full"], v:[.92, .32, .32, .86], L:[0, 0, -2.6] }
  ];
  const LISTS = { 1:CON, 2:VAR, 3:TRIP, 4:INV, 5:DRAW }, ctxOf = (t, id) => LISTS[t].find(z => z.id === id), onLv = (z, l) => z.lv.split(" ").includes(l);

  /* ---------------- a smooth curve through values that are the same distance apart ---------------- */
  function smooth(ys, dx){
    const n = ys.length - 1, D = difs(ys).map(v => v / dx), m = [];
    for(let i = 0; i <= n; i++) m[i] = i === 0 ? n > 1 ? 1.5 * D[0] - .5 * D[1] : D[0] : i === n ? n > 1 ? 1.5 * D[n - 1] - .5 * D[n - 2] : D[n - 1] : (D[i - 1] + D[i]) / 2;
    /* a value that only goes one way stays that way between the dots */
    for(let i = 0; i < n; i++){ if(D[i] === 0){ m[i] = m[i + 1] = 0; continue; } if(m[i] * D[i] < 0) m[i] = 0; if(m[i + 1] * D[i] < 0) m[i + 1] = 0; const a = m[i] / D[i], b = m[i + 1] / D[i], r = Math.hypot(a, b); if(r > 3){ m[i] = 3 * a / r * D[i]; m[i + 1] = 3 * b / r * D[i]; } }
    return x => { const i = clamp(Math.floor(x / dx + 1e-9), 0, n - 1), t = clamp(x / dx - i, 0, 1), t2 = t * t, t3 = t2 * t; return (2 * t3 - 3 * t2 + 1) * ys[i] + (t3 - 2 * t2 + t) * dx * m[i] + (-2 * t3 + 3 * t2) * ys[i + 1] + (t3 - t2) * dx * m[i + 1]; };
  }

  /* ---------------- questions ---------------- */
  const FIRST = { 1:{ a:"pay20", b:"pay28", c:"air" }, 2:{ a:"tank", b:"tea", c:"sun" }, 3:{ a:"bus", b:"post", c:"train" }, 4:{ a:"drive", b:"drive", c:"drive" }, 5:{ a:"soup", b:"vase2", c:"tram" } };
  const DEFQ = {}; TABS.forEach(t => { DEFQ[t] = () => { const id = S.set["c" + t]; return { tab:t, kind:"q", id:id !== "mix" && ctxOf(t, id) ? id : FIRST[t][LVL()], lvl:LVL() }; }; });
  const lastIds = {};
  function makeQ(t, set){
    const one = set["c" + t], L = LISTS[t].filter(z => one !== "mix" ? z.id === one : onLv(z, set.lvl)), old = lastIds[t] || [], F = L.filter(z => !old.includes(z.id)), z = pick(F.length ? F : L);
    lastIds[t] = [z.id].concat(old).slice(0, Math.max(0, Math.min(L.length - 1, 3))); return { tab:t, kind:"q", id:z.id, lvl:set.lvl, n:one !== "mix" ? rnd(1, 1e6) : 0 };
  }
  /* a friendly step with at most n of them */
  const NICE = [.01, .02, .05, .1, .2, .5, 1, 2, 5, 10, 20, 50, 100, 200, 500, 1000, 2000, 5000, 1e4, 2e4, 5e4, 1e5, 2e5, 5e5, 1e6], niceN = (top, n) => NICE.find(z => top / z <= n + 1e-9) || 1e6;
  function derive(q){
    if(q.tab === 1){ const C = q.own ? ownLine(q.o) : ctxOf(1, q.id), n = Math.round(C.X / C.dx), xs = Array.from({ length:n + 1 }, (_, i) => r6(i * C.dx)), f = x => C.c + C.m * x, ys = xs.map(x => r6(f(x))); return { C, n, xs, ys, f, d:Math.sign(C.m), t:0, st:r6(C.m * C.dx), D:difs(ys), X:C.X, Y:C.Y, yg:niceN(C.Y, 10), direct:C.c === 0 }; }
    if(q.tab === 2){ const C = q.own ? ownList(q.o) : ctxOf(2, q.id), n = C.ys.length - 1, xs = C.ys.map((_, i) => r6(i * C.dx)), D = difs(C.ys), K = C.part ? null : C.own ? C.kd : kindD(D); return { C, n, xs, ys:C.ys, f:C.sq || smooth(C.ys, C.dx), D, d:K ? K.d : C.part.k[0][0], t:K ? K.t : null, two:C.part || null, X:r6(n * C.dx), Y:C.Y, yg:niceN(C.Y, 10) }; }
    if(q.tab === 3){ const C = ctxOf(3, q.id), P = []; let t = 0, d = C.d0; C.parts.forEach(([dt, a, b, dir], i) => { const dd = r6(dir * (a + b) / 2 * dt); P.push({ i, n:"ABCDEFGH"[i], t0:t, t1:r6(t + dt), dt, a, b, dir, d0:d, d1:r6(d + dd), dd, k:dir === 0 ? "stop" : a === b ? "steady" : b > a ? "faster" : "slower" }); t = r6(t + dt); d = r6(d + dd); });
      const at = x => P.find(p => x < p.t1 - 1e-9) || P[P.length - 1], f = x => { const p = at(clamp(x, 0, t)), s = clamp(x, p.t0, p.t1) - p.t0; return p.d0 + p.dir * (p.a * s + (p.b - p.a) * s * s / (2 * p.dt)); }, v = x => { const p = at(clamp(x, 0, t)), s = clamp(x, p.t0, p.t1) - p.t0; return p.dir ? p.a + (p.b - p.a) * s / p.dt : 0; };
      return { C, P, T:t, f, v, at, vm:Math.max(...P.map(p => Math.max(p.a, p.b))), X:C.X, Y:C.Y, yg:C.yg, end:d }; }
    if(q.tab === 4){ const C = q.own ? ownTrip(q.o) : ctxOf(4, q.id), f = x => C.k / x, [p1, p2] = C.P, s1 = f(p1[0]) - f(p1[1]), s2 = f(p2[0]) - f(p2[1]), xs = []; for(let x = C.x0; x <= C.X + 1e-9; x = r6(x + C.dx)) xs.push(x); return { C, f, s1, s2, xs, ys:xs.map(f), n:xs.length - 1, X:C.X, d:-1, t:-1 }; }
    const C = ctxOf(5, q.id), P = []; let a = 0; C.p.forEach(([b, d, t], i) => { P.push({ i, a, b, d, t, y0:C.v[i], y1:C.v[i + 1], L:C.L ? C.L[i] : t * 2.4 }); a = b; }); const g = P.map(p => EXPO(p.y0, p.y1, p.d ? p.L : 0)); return { C, P, X:C.X, f:C.F || (x => { const p = P.find(z => x <= z.b + 1e-9) || P[P.length - 1]; return g[p.i](clamp((x - p.a) / (p.b - p.a), 0, 1)); }), n:6 };
  }
  function okQ(){ return { ok:true }; }
  const qSig = q => JSON.stringify([q.tab, q.id, q.o || 0, q.n || 0]);
  function outcomeOf(q){ return ["MA5-RAT-P-02", ["", "Path: analyse graphs that are increasing or decreasing at a constant rate", "Path: describe the rate of change of a graph, such as increasing at a decreasing rate", "Path: interpret distance–time graphs when the speed is variable", "Path: describe the rate of change in direct and inverse variation", "Path: draw a graph from a description of a variable rate of change"][q.tab] || "", true]; }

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
  const REVEAL = ["step", "row", "name", "rate", "direct", "bend", "zero", "way", "size", "part", "nameA", "nameB", "opp", "when", "ends", "straight", "one", "pairB", "dir", "zoe", "fast"].concat("ABCDEFGH".split("").map(x => "p" + x));
  const mark = (id, words, ok) => { const v = S.votes[id]; return v == null || !words[v] ? "" : ` You said ${words[v]}. ${[].concat(ok).includes(v) ? "Yes." : "Look again."}`; };
  /* the four names, as choices: a is the right one */
  const NAMEW = (d, t, D, d2, t2) => (d2 !== d ? `It goes ${d > 0 ? "up" : "down"}, so the first word is <b>${DW(d)}</b>. ` : "") + (t2 !== t ? t === 0 ? "The steps are all the same size, so the rate is <b>constant</b>." : `The steps get ${t > 0 ? "bigger" : "smaller"}${D ? `: ${D}` : ""}. So it is at <b>${RW(t)}</b>.` : "");
  function nameOpts(d, t, D){
    const o = t === 0 ? [[d, 0], [-d, 0], [d, d], [d, -d]] : [[d, t], [d, -t], [-d, t], [-d, -t]], L = "abcd";
    return { opts:o.map(([x, y], i) => [L[i], cap(NM(x, y))]), why:Object.assign({ a:`Yes: it goes ${d > 0 ? "up" : "down"}, and the steps ${t === 0 ? "stay the same" : `get ${t > 0 ? "bigger" : "smaller"}`}.` }, Object.fromEntries(o.slice(1).map(([x, y], i) => [L[i + 1], NAMEW(d, t, D, x, y)]))) };
  }
  function stepsFor(add0, q, R, set){
    const add = (id, t, tip, o) => {
      if(o && o.ask && !o.ask.keep) o.ask.opts = shufBy(q, o.ask.opts, id);
      if(o && o.ask) o.ask.q = NB(o.ask.q);
      if(o && o.ask && o.w) o.w = o.w.map(x => Object.assign(typeof x === "string" ? { h:x } : x, x.gate === false ? {} : { gate:id }));
      add0(id, t, tip, o);
    };
    [null, stepsCon, stepsVar, stepsTrip, stepsMore, stepsDraw][q.tab](add, q, R, set);
  }
  /* the table in the record: the steps are written between the rows once the class has met them */
  const heads = C => ({ hx:C.own && !/^[a-z ]{4,}$/.test(C.xn) ? C.xn : cap(C.xn), hy:C.hd || cap(C.it.replace(/^(its|his|her|the|what) /, "").replace(/^they /, "")) + (C.k === true ? "<small>$ thousands</small>" : C.u && !C.$ ? `<small>${C.u}</small>` : C.$ ? "<small>$</small>" : "") });
  const tabV = v => vs(v, 2);
  function tableR(R, id){
    const C = R.C, H = heads(C), on = id && told(id) || id && S.step > IDX[id];
    return recTable(R.xs.map((x, i) => [x, R.ys[i]]), Object.assign(H, { st:(r, p) => on ? { h:(r[1] >= p[1] ? "+" : MINUS) + tabV(Math.abs(r6(r[1] - p[1]))), z:r[1] === p[1] } : null }));
  }
  const listD = D => D.map(v => tabV(Math.abs(v))).join(", ");
  const everyT = C => C.dx === 1 ? `every ${C.x1}` : `every ${wide(C)}`;
  const nameL = (d, t, pre) => ({ h:`${pre ? `<small class="nmP">${pre}</small>` : ""}${NMH(d, t)}`, ans:true });

  /* ---------------- tab 1: the same every time ---------------- */
  function stepsCon(add, q, R, set){
    const C = R.C, lv = q.lvl || "b", up = R.d > 0, It = cap(C.it), st = val(C, Math.abs(R.st)), ev = everyT(C), go = up ? "up" : "down", rate = per(C, C.m), zero = C.c === 0;
    add("draw", "Watch it change", `A dot is marked ${ev}.`, { dur:3000, lin:.12, w:[{ h:() => tableR(R, "step"), tab:true }] });
    const y1 = R.ys[1], y2 = R.ys[2], seen = zero ? y2 : y1, sx = zero ? 2 * C.dx : C.dx;
    add("step", "Look at the steps", `Go across ${wide(C)}, then ${go} to the next dot.`, { ask:{ ms:1900, q:`How much does ${C.it} change ${ev}?`, ok:"a", opts:[["a", `It goes ${go} by ${st}`], ["b", "By a different amount each time"], ["c", `It goes ${go} by ${val(C, seen)}`]],
      why:{ a:"Yes: by the same amount, every time.", b:`Look at any two dots that are next to each other. It always goes ${go} by ${st}.`, c:`${val(C, seen)} is where it is after ${xW(C, sx)}. How far is it from one dot to the next?` } } });
    const rowW = up ? { a:"Yes. It is the same step every time, so it is a <b>constant rate</b>.", b:`It is ${C.it} that gets bigger. Every step is ${st}.`, c:`Every step is ${st}.` } : { a:"Yes. It is the same step every time, so it is a <b>constant rate</b>.", b:`Every step is ${st}.`, c:`It is ${C.it} that gets smaller. Every step is ${st}.` };
    if(set.pre) add("row", "Put the steps in a row", "Slide every step straight down, so that they all stand on the axis.", { ask:{ ms:2300, q:"What will the row look like?", ok:"a", opts:[["a", "The steps are all the same size"], ["b", "The steps get bigger"], ["c", "The steps get smaller"]], why:rowW }, w:[SENT("The same step every time: a <b>constant rate</b>.")] });
    else add("row", "Put the steps in a row", "They are all the same size. The same step every time is a <b>constant rate</b>.", { dur:2600, w:[SENT("The same step every time: a <b>constant rate</b>.")] });
    const nm = up ? { opts:[["a", "Increasing at a constant rate"], ["b", "Increasing at an increasing rate"], ["c", "It is constant"], ["d", "Decreasing at a constant rate"]], why:{ a:`Yes: ${C.it} goes up, and the step stays the same.`, b:`${It} increases. But the step doesn’t get any bigger, so the rate doesn’t increase.`, c:"If it were constant, the graph would be flat. It is the <b>rate</b> that is constant.", d:"The rate is constant. But it goes up, so it is increasing." } }
      : { opts:[["a", "Decreasing at a constant rate"], ["b", "Decreasing at a decreasing rate"], ["c", "It is constant"], ["d", "Increasing at a constant rate"]], why:{ a:`Yes: ${C.it} goes down, and the step stays the same.`, b:`${It} decreases. But the step doesn’t get any smaller, so the rate doesn’t decrease.`, c:"If it were constant, the graph would be flat. It is the <b>rate</b> that is constant.", d:"The rate is constant. But it goes down, so it is decreasing." } };
    if(lv === "a") nm.opts = nm.opts.slice(0, 3);
    add("name", "Give it its name", "Two things to say: which way it goes, and what the step does.", { ask:{ q:`How is ${C.it} changing?`, ok:"a", opts:nm.opts, why:nm.why }, w:[nameL(R.d, 0)] });
    const m = vs(C.m, 4), each = `${val(C, Math.abs(C.m))} every ${C.x1}`, bad = C.dx !== 1 ? [`${vs(R.st)}: it goes ${go} by ${val(C, Math.abs(R.st))} every ${C.x1}`, `${st} is for ${wide(C)}. Divide by ${vs(C.dx)} to get the change for 1 ${C.x1}.`]
      : up ? [`${vs(R.ys[R.n])}: that is where it ends`, `The gradient isn’t a height. It is the step up for every 1 across.`] : [`${vs(-C.m)}: it goes up by ${each}`, "The line goes down from left to right, so its gradient is negative."];
    const bad2 = zero ? ["0: it starts at 0", "That is where the line starts, not how steep it is."] : [`${vs(C.c)}: it starts at ${val(C, C.c)}`, "That is where the line starts, not how steep it is."];
    add("rate", "The gradient is the rate", "Gradient is the step up (or down), divided by the step across.", { ask:{ ms:1000, q:"What is the gradient, and what does it tell you?", ok:"a", opts:[["a", `${m}: it goes ${go} by ${each}`], ["b", bad[0]], ["c", bad2[0]]], why:{ a:`Yes. The gradient of the line is the <b>rate of change</b>: ${rate}${up ? "" : ", going down"}.`, b:bad[1], c:bad2[1] } },
      w:[{ h:EQ(`gradient = ${C.dx === 1 ? m : `${FR(vs(R.st), vs(C.dx))} = ${m}`}`) }, SENT(`${up ? "It increases" : "It decreases"} at <b>${rate}</b>.`)] });
    const st0 = val(C, C.c);
    add("direct", "Is it direct variation?", "Direct variation has a constant rate too. What else does it need?", { ask:{ ms:900, q:`Is ${C.it} in direct variation with the number of ${C.xn}?`, ok:"a", opts:zero ? [["a", "Yes: a straight line through (0, 0)"], ["b", "No: direct variation is a curve"], ["c", "No: its rate is constant"]] : [["a", `No: it doesn’t start at 0`], ["b", "Yes: it is a straight line"], ["c", "Yes: its rate is constant"]],
      why:zero ? { a:`Yes. So direct variation always <b>increases at a constant rate</b>, and ${LV("k")} is the rate.`, b:`Direct variation, ${EQ(`${LV("y")} = ${LV("k")}${LV("x")}`)}, is a straight line. Inverse variation is the curve.`, c:"Direct variation always has a constant rate. That rate is " + LV("k") + "." } : { a:`Yes: it starts at ${st0}. The rate is constant, but it isn’t direct variation.`, b:`That isn’t enough. The line has to go through (0, 0), and this one starts at ${st0}.`, c:`That isn’t enough. It has to start at 0 as well, and this one starts at ${st0}.` } },
      w:[SENT(zero ? "<b>Direct variation</b> increases at a constant rate, from (0, 0)." : "A constant rate, but not direct variation: it doesn’t start at 0.")] });
    if(lv === "c" && !C.own){
      const zx = up ? null : r6(-C.c / C.m), t = up ? r6(2 * C.X) : zx, y = up ? r6(C.c + C.m * t) : 0;
      add("zero", "If it keeps going", "At a constant rate, you can work out what comes next. In real life, check that the rate would stay the same.", { ask:{ ms:900, q:up ? `At this rate, what is ${C.it} after ${xW(C, t)}?` : `At this rate, when does ${C.it} get to ${val(C, 0)}?`, ok:"a", opts:up ? [["a", val(C, y)], ["b", val(C, r6(2 * R.ys[R.n]))], ["c", val(C, r6(C.m * t))]] : [["a", `At ${xW(C, t)}`], ["b", `At ${xW(C, r6(t / 2))}`], ["c", "Never"]],
        why:up ? { a:`Yes: ${val(C, C.c)} + ${vs(C.m)} × ${vs(t)}.`, b:`That doubles the ${val(C, C.c)} it started with as well. Only the change doubles.`, c:`That is how much it changes. It started at ${val(C, C.c)}.` } : { a:`Yes: ${vs(C.c)} ÷ ${vs(-C.m, 4)} = ${vs(t)}.`, b:`At that point it is still ${val(C, r6(C.c / 2))}.`, c:"A straight line that goes down gets to the axis. Read it from the graph, or divide." } }, w:[{ h:NUM(up ? `${vs(C.c)} + ${vs(C.m)} × ${vs(t)} = ${vs(y)}` : `${vs(C.c)} ÷ ${vs(-C.m, 4)} = ${vs(t)}`) }] });
    }
    if(set.real && C.bend) add("bend", "What would bend it?", "A constant rate is a straight line. Something changes, so choose one and watch the line.", { ask:{ ms:1500, q:"Which of these would bend the graph?", ok:"a", opts:["a", "b", "c"].map((x, i) => [x, C.bend[i]]), why:{ a:`Yes. ${C.bw}`, b:"That changes where the line starts. The rate is the same, so the line is just as steep, and just as straight.", c:"Then the dots are closer together or further apart. But they are on the same line: the rate hasn’t changed." } }, w:[SENT("If the rate changes, the graph bends.")] });
    add("live", "Explore", "Drag the two ends of the line. When is it direct variation?", { dur:900, side:conCard, sideKey:"live" });
  }

  /* ---------------- tab 2: two questions, one name ---------------- */
  const PLACE = { a:"at the start", b:"at the end", c:"the same all the way", d:"in the middle" };
  const mostOf = R => { const C = R.C; if(R.two) return C.id === "hit" ? ["a", "b"] : ["d"]; return R.t === 0 ? ["c"] : R.t > 0 ? ["b"] : ["a"]; };
  /* things that were measured are only ever about the same */
  const aboutO = N => (Object.keys(N.why).forEach(k => { N.why[k] = N.why[k].replace("steps stay the same", "steps stay about the same").replace("are all the same size", "are all about the same size"); }), N);
  function stepsVar(add, q, R, set){
    const nameO = (d, t, D) => R.C.own && (R.C.part || R.C.kd && R.C.kd.rough) ? aboutO(nameOpts(d, t, D)) : nameOpts(d, t, D), C = R.C, lv = q.lvl || "b", two = R.two, ev = everyT(C), It = cap(C.it), own = !!C.own, D = listD(R.D), go = R.d > 0 ? "up" : "down", most = mostOf(R), clear = R.t != null;
    if(set.pre && !own) add("most", "Predict first", `${It} starts at ${val(C, R.ys[0])}.`, { ask:{ hold:true, keep:true, q:`When do you think ${C.it} will change the most?`, ok:most[0], also:most, opts:[["a", "At the start"]].concat(two ? [["d", "In the middle"]] : [], [["b", "At the end"], ["c", "The same all the way"]]) } });
    add("draw", "Watch it change", `A dot is marked ${ev}.`, { dur:4200, lin:.1, tipNow:() => `A dot is marked ${ev}.${mark("most", { a:"it changes the most " + PLACE.a, b:"it changes the most " + PLACE.b, c:"it changes the same all the way", d:"it changes the most " + PLACE.d }, most)}`, w:[{ h:() => tableR(R, IDX.steps != null ? "steps" : "size"), tab:true }] });
    if(two){
      const P = C.part;
      add("part", "Find where it changes", "This graph has two parts. Something is different in the second one.", { ask:{ ms:900, q:"Where does one part change to the next?", ok:"a", opts:["a", "b", "c"].map((x, i) => [x, P.opts[i]]), why:{ a:P.why[0], b:P.why[1], c:P.why[2] } } });
      add("steps", "Look at the steps", `Go across ${wide(C)}, then ${P.k[1][0] !== P.k[0][0] ? "up or down" : "up"} to the next dot.${C.tipS ? " " + C.tipS : ""}`, { dur:2200 });
      [["nameA", 0, "The first part", R.D.slice(0, P.n)], ["nameB", 1, "The second part", R.D.slice(P.n2 != null ? P.n2 : P.n)]].forEach(([id, i, t, Z]) => { const [d, tt] = P.k[i], N = nameO(d, tt, listD(Z)); add(id, t, "Which way does it go? What do the steps do?", { ask:{ ms:2200, q:i ? "How is it changing after that?" : "How is it changing up to there?", ok:"a", opts:N.opts, why:N.why }, w:[nameL(d, tt, i ? "Then" : "At first")] }); });
      const W = C.when; if(W) add("when", "Read the whole graph", "How high it is, and how fast it is changing, are two different things.", { ask:{ ms:900, q:W.q, ok:"a", opts:["a", "b", "c"].map((x, i) => [x, W.opts[i]]), why:{ a:W.why[0], b:W.why[1], c:W.why[2] } }, w:[SENT("Fastest is where the graph is <b>steepest</b>, not where it is highest.")] });
      add("live", "Explore", "Drag the middle of the curve to bend it. Or choose one of the six.", { dur:900, side:bendCard, sideKey:"live" }); return;
    }
    add("way", "First question", "Read the graph from left to right.", { ask:{ ms:700, keep:true, q:"Is it going up or down?", ok:R.d > 0 ? "a" : "b", opts:[["a", "Up: it is increasing"], ["b", "Down: it is decreasing"]], why:{ a:R.d > 0 ? "Yes. That is the first word of its name." : "Read from left to right: it gets lower.", b:R.d < 0 ? "Yes. That is the first word of its name." : "Read from left to right: it gets higher." } } });
    if(!clear){
      add("steps", "Look at the steps", `Go across ${wide(C)}, then ${go} to the next dot.`, { dur:2200 });
      add("row", "Put the steps in a row", "Slide every step straight down, so that they all stand on the axis.", { dur:2600, say:"Where do the steps get bigger? Where do they get smaller, or stay about the same?" });
      add("live", "Explore", "Drag the middle of the curve to bend it. Or choose one of the six.", { dur:900, side:bendCard, sideKey:"live" }); return;
    }
    const rough = own && C.kd.rough ? " Measuring is never exact, so look at the whole row." : "";
    const wrongS = { b:`Look at the row: ${D}. The steps get ${R.t > 0 ? "bigger" : "smaller"}.`, s:`Look at the row: ${D}. The steps stay ${rough ? "about " : ""}the same.` }, sOK = R.t > 0 ? "a" : R.t < 0 ? "b" : "c";
    const why = {}; ["a", "b", "c"].forEach(x => { why[x] = x === sOK ? `Yes: ${D}.${rough}` : R.t === 0 ? wrongS.s : R.d < 0 && x === "b" ? `It is ${C.it} that gets smaller. Look at the row: the steps get bigger.` : R.d > 0 && x === "a" ? `It is ${C.it} that gets bigger. Look at the row: the steps get smaller.` : wrongS.b; });
    if(lv === "a" || own){
      add("steps", "Look at the steps", `Go across ${wide(C)}, then ${go} to the next dot.`, { dur:2200 });
      add("size", "Second question", "Slide every step straight down, so that they all stand on the axis.", { ask:{ ms:2600, keep:true, q:"What happens to the size of the steps?", ok:sOK, opts:[["a", "They get bigger"], ["b", "They get smaller"], ["c", `They stay ${rough ? "about " : ""}the same`]], why } });
    }
    else add("size", "Second question", "The steps will show you. Say what you think first.", { ask:{ ms:4200, keep:true, q:"Is the graph getting steeper or flatter?", ok:sOK, opts:[["a", "Steeper: the steps get bigger"], ["b", "Flatter: the steps get smaller"], ["c", "Neither: the steps stay the same"]], why } });
    const N = nameO(R.d, R.t, D);
    add("name", "One name", "Put your two answers together: the way it goes, then what the steps do.", { ask:{ ms:900, q:`How is ${C.it} changing?`, ok:"a", opts:lv === "a" ? N.opts.slice(0, 3) : N.opts, why:N.why }, w:[nameL(R.d, R.t), { h:six(R.d, R.t), tab:true }] });
    if(C.mean){
      const small = `The steps get ${R.t > 0 ? "bigger" : "smaller"}: ${D}.`, dirW = `It keeps going ${go}. Only the steps get ${R.t > 0 ? "bigger" : "smaller"}.`, mw = R.t === 0 ? ["It isn’t the depth that stays the same. It is the step.", "The steps are all the same size, so it never speeds up."] : R.t > 0 && R.d > 0 ? [small, small] : [small, dirW];
      add("mean", "What does it mean?", "The name is about the graph. Now say what is happening in the story.", { ask:{ q:"What does that tell you?", ok:"a", opts:["a", "b", "c"].map((x, i) => [x, C.mean[i]]), why:{ a:R.t === 0 ? "Yes: the same step, every time." : `Yes: every step is ${R.t > 0 ? "bigger" : "smaller"} than the one before.`, b:mw[0], c:mw[1] } }, w:[SENT(`${C.mean[0]}.`)] });
    }
    if(lv === "c" && C.opp){ const O2 = nameO(-R.d, R.t, D); add("opp", "The other way of telling it", "It is the same story. This time the graph shows the other side of it.", { ask:{ ms:2200, q:`Now graph ${C.opp.q} instead. What is its name?`, ok:"a", opts:O2.opts, why:Object.assign(O2.why, { a:`Yes. Now it goes ${R.d > 0 ? "down" : "up"}, so the first word changes. The steps are the same size as before.` }) }, w:[nameL(-R.d, R.t, cap(C.opp.it))] }); }
    add("live", "Explore", "Drag the middle of the curve to bend it. Or choose one of the six.", { dur:900, side:bendCard, sideKey:"live" });
  }

  /* ---------------- tab 3: a trip with straight and curved parts ---------------- */
  const KW = { faster:"Speeding up", slower:"Slowing down", steady:"Going at a steady speed", stop:"Not moving" };
  const kindP = p => p.k === "stop" ? null : [p.dir, p.k === "faster" ? 1 : p.k === "slower" ? -1 : 0];
  const farW = (C, d) => d === 0 ? C.up ? "on the ground" : `at ${C.from}` : C.up ? `${vs(d)}${NBS}m up` : `${vs(d)}${NBS}m from ${/^the /.test(C.from) ? "it" : C.from}`;
  function stepsTrip(add, q, R, set){
    const C = R.C, lv = q.lvl || "b", P = R.P, who = C.who, he = C.he, D = C.up ? "height" : "distance", top = Math.max(...P.map(p => Math.max(p.d0, p.d1))), end = R.end, by = n => P[n];
    const play = first => add("play", first ? "Watch the trip" : "Now watch it", first ? "Watch the graph, the road and the speedometer." : "Check your answers against the speedometer.", { dur:9000, lin:.06, side:(k, e) => dialCard(R.T * (k === S.step ? e : 1)), sideKey:"dial" });
    if(lv === "a") play(true);
    const E = [[C.d0, end]], alt = [[C.d0, C.d0 === 0 && end === 0 ? top : 0], [top, 0], [0, top], [0, 0]]; alt.forEach(z => { if(E.length < 3 && !E.some(y => y[0] === z[0] && y[1] === z[1])) E.push(z); });
    const eW = z => z[0] === z[1] ? `Both ${farW(C, z[0])}` : z[0] === 0 ? `Starts ${farW(C, z[0])}, finishes ${farW(C, z[1])}` : `Starts ${C.up || !/^the /.test(C.from) ? farW(C, z[0]) : `${vs(z[0])}${NBS}m from ${C.from}`}, finishes ${farW(C, z[1])}`;
    add("ends", "Start and finish", "Read the height of the graph at each end.", { ask:{ ms:900, q:`Where does ${who === "Mia" || who === "Leo" ? who : who.toLowerCase()} start and finish?`, ok:"a", opts:E.map((z, i) => ["abc"[i], eW(z)]), why:{ a:"Yes. Read it from the two ends of the graph.", b:`Look at the ${E[1][0] !== C.d0 ? "first" : "last"} point. How high is it?`, c:`Look at the ${E[2][0] !== C.d0 ? "first" : "last"} point. How high is it?` } }, w:[SENT(`Start: ${vs(C.d0)} m. Finish: ${vs(end)} m.`)] });
    const st = P.find(p => p.k === "steady"), sub = who === "Mia" || who === "Leo" ? who : who.toLowerCase();
    const ask = (p, q1, o) => add("p" + p.n, `Part ${p.n}`, o.tip, Object.assign({ ask:{ ms:1700, q:q1, ok:"a", opts:o.opts, why:o.why } }, o.w ? { w:o.w } : {}));
    const recP = p => { const k = kindP(p); return [{ h:`<small class="nmP">Part ${p.n}: ${KW[p.k].toLowerCase()}</small>${k ? NMH(k[0], k[1]) : `<span class="nm"><b class="d">not changing</b></span>`}` }]; };
    const straight = (p, w) => ask(p, `Part ${p.n} is a straight line. What is ${sub} doing?`, { tip:"A straight part has the same step every time.", opts:[["a", "Going at a steady speed"], ["b", "Not moving"], ["c", C.up ? "Speeding up" : "Going along a straight road"]], why:{ a:`Yes. The same ${D} every second: a constant rate.`, b:`If ${he} had stopped, the line would be flat. Here the ${D} keeps changing.`, c:C.up ? "Then the line would get steeper. A straight line has the same step every time." : `The graph isn’t a map: it doesn’t show the bends in the road. A straight line means a steady speed.` }, w:recP(p) });
    const curve = (p, more) => { const f = p.k === "faster", nm = NM(p.dir, f ? 1 : -1); ask(p, `Part ${p.n} is a curve. What is ${sub} doing?`, { tip:"On a curved part the steps change, so the speed is changing.", opts:[["a", KW[p.k]], ["b", KW[f ? "slower" : "faster"]], ["c", p.dir > 0 && !C.up ? "Going up a hill" : "Going at a steady speed"]], why:{ a:`Yes. The steps get ${f ? "bigger" : "smaller"}, so the ${D} is <b>${nm}</b>.`, b:`Look at the steps. They get ${f ? "bigger" : "smaller"}, so the graph gets ${f ? "steeper" : "flatter"}.`, c:p.dir > 0 && !C.up ? "The graph isn’t a picture of the road. It shows how far, and when." : "A steady speed is a straight line. This part is curved." }, w:recP(p) }); };
    const named = p => { const N = nameOpts(p.dir, p.k === "faster" ? 1 : p.k === "slower" ? -1 : 0); ask(p, `How is the ${D} ${C.up ? "" : `from ${C.from} `}changing in part ${p.n}?`, { tip:p.dir < 0 ? "It is getting closer, so the graph goes down." : "Which way does it go? What do the steps do?", opts:N.opts, why:N.why, w:recP(p) }); };
    if(C.id === "bus"){ straight(by(1)); curve(by(0)); curve(by(2)); }
    else if(C.id === "lift" || C.id === "post"){ curve(by(0)); straight(by(1)); if(lv !== "a") curve(by(2)); const f = by(3); ask(f, `Part ${f.n} is flat. What is ${sub} doing?`, { tip:"A flat part has no step at all.", opts:[["a", "Not moving"], ["b", "Going at a steady speed"], ["c", C.up ? "Going back down" : "Riding on a flat road"]], why:{ a:`Yes. The ${D} doesn’t change, so ${he} has stopped.`, b:`At a steady speed the ${D} would keep changing. Here it stays at ${vs(f.d0)} m.`, c:C.up ? "Then the graph would go down." : `If she were riding, the distance would change. Here it stays at ${vs(f.d0)} m.` }, w:recP(f) }); if(lv === "a") straightBack(by(5)); else { named(by(4)); named(by(6)); } }
    else if(C.id === "jog"){ named(by(0)); ask(by(3), "Parts B and D are both straight. How are they different?", { tip:"A straight part has the same step every time. How big is the step?", opts:[["a", "He goes more slowly in part D"], ["b", "He goes faster in part D"], ["c", "He goes at the same speed in both"]], why:{ a:"Yes. Both are constant rates. Part D is less steep, so the rate is smaller.", b:"Part D takes more time. Look at how steep it is.", c:"Two straight lines, but not equally steep. Look at the steps." }, w:recP(by(3)) }); named(by(4)); }
    else { named(by(0)); named(by(2)); named(by(4)); }
    function straightBack(p){ ask(p, `Now part ${p.n}. What is ${sub} doing?`, { tip:`The graph goes down, so the ${D} is getting smaller.`, opts:[["a", C.up ? "Going down at a steady speed" : "Coming back at a steady speed"], ["b", "Slowing down"], ["c", C.up ? "Going up at a steady speed" : "Going away at a steady speed"]], why:{ a:`Yes. It is a straight line, going down: <b>decreasing at a constant rate</b>.`, b:"If it were slowing down, the graph would get flatter. This part is a straight line.", c:`The graph goes down, so the ${D} is getting smaller.` }, w:recP(p) }); }
    const vm = R.vm, F = P.filter(p => p.k === "steady" && Math.abs(p.a - vm) < 1e-9), hi = P.filter(p => p.k !== "steady"), top1 = P.reduce((a, p) => p.d1 > a.d1 ? p : a, P[0]), fw = `In part${F.length > 1 ? "s" : ""} ${listAnd(F.map(p => p.n))}, where it is steepest`, pk = C.id === "bus" || C.id === "train" ? "At the end, where it is highest" : C.id === "jog" ? "At the start, where it is highest" : `In part ${P.find(p => p.k === "stop").n}, where it is highest`;
    add("fast", "When is it fastest?", "Speed is the step: how far in each second.", { ask:{ ms:900, q:`When is ${sub} going fastest?`, ok:"a", opts:[["a", fw], ["b", pk], ["c", `In part ${P.find(p => p.k === "faster").n}, where it is a curve`]], why:{ a:`Yes. ${C.id === "post" ? "She rides home a little faster than she rode there." : "The steepest part has the biggest steps."}`, b:`Highest is furthest ${C.up ? "up" : "away"}, not fastest. Look for the biggest steps.`, c:`There ${he} is still speeding up. ${cap(he)} gets to top speed at the end of it.` } }, w:[SENT("Fastest is where the graph is <b>steepest</b>, not where it is highest.")] });
    if(lv !== "a") play(false);
    add("live", "Explore", "Drag along the graph. What does the speedometer do on a curve?", { dur:900, side:tripCard, sideKey:"live" });
  }

  /* ---------------- tab 4: the same amount more ---------------- */
  const yT = (C, v, dp) => C.f ? C.f(v) : val(C, v, dp == null ? 1 : dp), exT = (C, v) => C.f ? isInt(r6(v * 60)) : isInt(r6(v * 10)), abY = (C, v) => (exT(C, v) ? "" : "about ") + yT(C, v), xT = (C, v) => `${vs(v)}${NBS}${C.xu}`;
  function saveT(R){
    const C = R.C, r = (p, s) => `<tr><td>${vs(p[0])} → ${vs(p[1])}</td><td>${yT(C, R.f(p[0]))} → ${yT(C, R.f(p[1]))}</td><td class="sv">${yT(C, s)}</td></tr>`;
    return `<table class="svT"><tr><th>${C.xu}</th><th>${C.yq}</th><th>${C.gain}</th></tr>${r(C.P[0], R.s1)}${told("pairB") ? r(C.P[1], R.s2) : ""}</table>`;
  }
  function stepsMore(add, q, R, set){
    const C = R.C, lv = q.lvl || "b", [p1, p2] = C.P, f = R.f, t1 = f(p1[0]), pW = p => `${vs(p[0])} to ${vs(p[1])} ${C.xu}`, vw = { a:`${vs(p1[0])} to ${vs(p1[1])}`, b:`${vs(p2[0])} to ${vs(p2[1])}`, c:"both the same" };
    const third = r6(Math.round(R.s1 / 2 * 60) / 60);
    if(set.pre) add("vote", "Vote first", "There is no need to work it out yet. Which do you think?", { ask:{ hold:true, keep:true, q:`${C.say} ${C.vq}`, ok:"a", opts:[["a", `From ${pW(p1)}`], ["b", `From ${pW(p2)}`], ["c", "They save the same"]] } });
    add("one", `Start at ${xT(C, p1[0])}`, C.f ? `${vs(p1[0])} km/h is ${vs(p1[0])} km in every 60 minutes.` : C.id === "econ" ? "Every litre takes the car 5 km." : "Share it equally.", { ask:{ ms:900, q:C.f ? `How long does ${vs(C.k / 60)} km take at ${xT(C, p1[0])}?` : C.id === "econ" ? `How much fuel does it need for 100 km, at ${xT(C, p1[0])}?` : `How much does each person pay, with ${xT(C, p1[0])}?`, ok:"a", opts:[["a", yT(C, t1)], ["b", yT(C, C.bad[0][0])], ["c", yT(C, C.bad[1][0])]], why:{ a:C.why50, b:C.bad[0][1], c:C.bad[1][1] } } });
    add("pairA", `${vs(p1[0])} to ${vs(p1[1])}`, `${yT(C, t1)} becomes ${abY(C, f(p1[1]))}. That ${C.gain} <b>${yT(C, R.s1)}</b>.`, { dur:1800, w:[{ h:() => saveT(R), tab:true }] });
    const wB = lv === "a" || C.id !== "drive" ? yT(C, third) : yT(C, 1);
    add("pairB", `${vs(p2[0])} to ${vs(p2[1])}`, `It is ${C.more} again.`, { tipNow:() => `It is ${C.more} again.${mark("vote", vw, "a")}`, ask:{ ms:1500, q:`How much does ${C.more} save this time?`, ok:"a", opts:[["a", cap(abY(C, R.s2))], ["b", `${yT(C, R.s1)} again`], ["c", wB]], why:{ a:`Yes: from ${abY(C, f(p2[0]))} to ${abY(C, f(p2[1]))}. ${C.left}`, b:`The change along the bottom is the same. But look at the step down: it is much smaller.`, c:`Work out both: ${abY(C, f(p2[0]))}, then ${abY(C, f(p2[1]))}.` } }, w:[SENT(`${cap(C.more)} each time, but a much smaller saving.`)] });
    add("row", "Every step", `Now see the whole graph, and every step of ${C.more}.`, { ask:{ ms:5200, keep:true, q:"What happens to the steps?", ok:"b", opts:[["a", "They get bigger"], ["b", "They get smaller"], ["c", "They stay the same"]], why:{ a:`It is the ${C.xq} that gets bigger. Look at the row: the steps get smaller.`, b:`Yes. Each time, ${C.more} takes off less than it did before.`, c:`Each step across is the same. Look at the row: the steps down get smaller.` } } });
    const N = nameOpts(-1, -1);
    add("name", "Name it", `This is <b>inverse variation</b>: the ${C.xq} goes up, and the ${C.yq} goes down.`, { ask:{ q:`How does the ${C.yq} change as the ${C.xq} goes up?`, ok:"a", opts:lv === "a" ? N.opts.slice(0, 3) : N.opts, why:Object.assign(N.why, { a:"Yes. Inverse variation always <b>decreases at a decreasing rate</b>." }) }, w:[SENT("<b>Inverse variation</b>"), nameL(-1, -1)] });
    if(lv !== "a") add("why", "Why does that happen?", "Think about how much there is left to save.", { ask:{ q:C.leftQ, ok:"a", opts:["a", "b", "c"].map((x, i) => [x, C.leftW[i]]), why:{ a:`Yes. ${C.left}`, b:C.f ? "It might be. But that doesn’t change the time." : C.id === "bill" ? "The bill is still $60." : "Nothing in the story says that.", c:C.f ? "It is 10 km every time." : C.id === "bill" ? "They all pay the same." : "Both families drive 100 km." } } });
    const Z = C.dir; add("dir", "And direct variation?", "The same change along the bottom, but a different question.", { ask:{ ms:2600, q:Z.q, ok:"a", opts:[["a", Z.ok], ["b", Z.w1], ["c", Z.w2]], why:{ a:`Yes. Direct variation has the <b>same step every time</b>.`, b:`That was inverse variation. Look at the row now: every step is the same.`, c:"Look at the row: every step is the same." } }, w:[SENT("<b>Direct variation</b>"), nameL(1, 0)] });
    add("live", "Explore", `Drag along the graph. How much does ${C.more} change it there?`, { dur:900, side:moreCard, sideKey:"live" });
  }

  /* ---------------- tab 5: draw it from words ---------------- */
  const PN5 = ["first", "second", "third"];
  function stepsDraw(add, q, R, set){
    const C = R.C, P = R.P, n = P.length, z = Math.max(0, P.findIndex(p => p.t !== 0)), p = P[z], zt = p.t === 0 ? 1 : -p.t, N = nameOpts(p.d, zt);
    add("draw", "Draw it", n > 1 ? "Draw one curve, from left to right. The dotted lines show where one part changes to the next." : "Draw one curve, from the left side to the right.", { dur:900, side:handCard, sideKey:"hand", hands:true });
    add("row", "Your steps", "Go across in equal steps. The steps stand in a row on the axis.", { dur:4200, w:[{ h:() => handName(), tab:true }] });
    add("zoe", "Zoe’s graph", `Zoe drew this from the same words.`, { ask:{ ms:2400, q:n > 1 ? `What does Zoe’s graph say about the ${PN5[z]} part?` : "What does Zoe’s graph say?", ok:"a", opts:N.opts, why:Object.assign(N.why, { a:`Yes. Her steps get ${zt > 0 ? "bigger" : "smaller"}. The words say that they ${p.t === 0 ? "stay the same" : `get ${p.t > 0 ? "bigger" : "smaller"}`}.` }) } });
    add("live", "Explore", "Draw any graph that goes one way. The tool gives it its name.", { dur:900, side:freeCard, sideKey:"live" });
  }

  /* =====================================================================
     THE PICTURES
     ===================================================================== */
  const CT = COL.teal, CTD = COL.tealD, CO = COL.step, CP = COL.times, CS = COL.start;
  /* how far step id has got, on step k: a plain step plays, a question moves when it has been answered */
  const st = (k, id) => { const i = IDX[id]; return i == null || k < i ? 0 : k > i ? 1 : ST[i].ask ? rv(k, id) : G.e; };
  const thW = () => clamp(G.W * .1, G.u * 2.9, G.u * 4.6);
  /* a step for the numbers on an axis: a multiple of the grid, with room between them */
  const thinN = (g, per, need) => { for(const z of [1, 2, 3, 4, 5, 6, 8, 10, 20, 50, 100, 1000]) if(g * z * per >= need) return r6(g * z); return g * 1e4; };
  /* the frame: numbers up the side, and a column at the left for the thing itself. W = { x0, X, y0, Y, xg, yg, xt, yt }; o = { th room for the thing (0 = none), pad, yo how strong the upright title is } */
  function frameG(sp, k, W, o){
    o = o || {}; const u = G.u, fs = u * .84, y0 = W.y0 || 0, x0 = W.x0 || 0, nw = o.nw != null ? o.nw : sideW(y0, W.Y, W.yg, null, fs), th = o.th == null ? thW() + u * .5 : o.th, l = nw + u * .95 + th;
    const F = plotAt(k, { x0, x1:x0 + (W.X - x0) * (o.pad || 1.05), y0, y1:W.Y }, { l, top:G.card ? 1.95 : 2.4, bot:G.card ? 2.7 : 3.15, box:o.box });
    const xl = thinN(W.xg, F.sx, txW(vs(W.X), fs) + u * .75), yl = thinN(W.yg, F.sy, fs * 1.5);
    axesS(sp, F, { xg:W.xg, yg:W.yg, xl:o.bare ? 0 : xl, yl:o.bare ? 0 : yl, xt:W.xt, yt:o.yo === 0 ? null : W.yt, ytx:F.x - l + u * .3, fs:o.bare ? u * .3 : fs, ts:Math.min(u * .84, 17), o:o.o, key:o.key, x0off:o.bare });
    F.l = l; F.cx = F.x - l + u * .25 + (th - u * .5) / 2; F.tw = th - u * .5; return F;
  }
  /* the steps: across, then up or down; and then (s) straight down, to stand in a row on the axis. g(i) how much of a step is there, s(i) how far it has gone, lab(i) its number */
  function barsS(sp, key, F, xs, ys, o){
    const u = G.u, n = xs.length - 1, v = f1, base = F.y0;
    for(let i = 0; i < n; i++){
      const g = o.g ? o.g(i) : 1; if(g <= .002) continue; const s = o.s ? o.s(i) : 0, a = ys[i], b = ys[i + 1], up = o.dir ? o.dir(i) > 0 : b > a, H = Math.abs(b - a), lo = Math.min(a, b), X0 = F.X(xs[i]), X1 = F.X(xs[i + 1]), w = X1 - X0, bw = o.bw || lerp(clamp(w * .16, 3, u * .62), clamp(w * .42, 3, u * 1.55), s), g1 = seg(g, 0, .45), g2 = seg(g, .4, 1), c = o.c || CO;
      if(s < 1) sp.push(lnS(`${key}x${i}`, [X0, F.Y(a)], [lerp(X0, X1, g1), F.Y(a)], c, { sw:2, dash:"5 4", o:(1 - seg(s, 0, .45)) * (o.o == null ? 1 : o.o), z:2, own:true }));
      const y1 = (b > a ? a : a - H * g2) - (lo - base) * s, y2 = y1 + H * g2, T = F.Y(y2), B = F.Y(y1), h = B - T, m = X1 - bw / 2, t = o.lab ? o.lab(i) : null, fz = u * .86, w1 = t == null ? 1 : txW(t, 1), fs = Math.min(fz, Math.max(w * .96, bw) / w1);
      /* its number goes above it; but where the graph runs through that place, it goes inside */
      const cut = s >= 1 && o.f && t != null && h > fs * 2.6 && w1 * fs < bw * 1.02 && [-.5, 0, .5].some(z => { const yy = F.Y(o.f(F.ix(m + z * w1 * fs))); return yy > T - fs * 1.35 && yy < T + 2; });
      if(g2 > 0 && h > .15){ const hd = Math.min(bw * .42, h * .42, u * .42), ln = h > u * .85; let q = `<rect x="${v(X1 - bw)}" y="${v(T)}" width="${v(bw)}" height="${v(Math.max(h, 1.6))}" rx="${v(Math.min(3, h / 3))}" fill="#fed7aa" stroke="${c}" stroke-width="${h > 5 ? 1.8 : 1.2}"/>`;
        const T0 = cut ? T + fs * 1.15 : T; if(ln) q += up ? `<path d="M${v(m)} ${v(B - u * .22)}V${v(T0 + u * .22 + hd)}" stroke="${c}" stroke-width="2.2"/><path d="M${v(m)} ${v(T0 + u * .16)}l${v(hd)} ${v(hd * 1.35)}h${v(-2 * hd)}z" fill="${c}"/>` : `<path d="M${v(m)} ${v(T0 + u * .22)}V${v(B - u * .22 - hd)}" stroke="${c}" stroke-width="2.2"/><path d="M${v(m)} ${v(B - u * .16)}l${v(hd)} ${v(-hd * 1.35)}h${v(-2 * hd)}z" fill="${c}"/>`;
        sp.push(rawS(`${key}b${i}`, q, { z:s > 0 ? 2 : 1, o:o.o, fi:[0, .05] })); }
      if(t == null) continue; const op = seg(g, .75, 1) * (o.o == null ? 1 : o.o); if(fs < u * .5) continue;
      const xR = X1 + u * .3 + w1 * fz / 2, yR = up || h > fz * 1.3 ? (T + B) / 2 + fz * .34 : T + fz * .1, yT = cut ? T + fs * 1.1 : T - fs * .38;
      if(s <= 0) sp.push(txS(`${key}t${i}`, xR, yR, t, { fs:fz, c, o:op, pri:3.5, alts:[{ x:X1 - bw - u * .3 - w1 * fz / 2, y:yR }, { x:m, y:T - fz * .4 }, { x:m, y:B + fz * 1.05 }], z:3 }));
      else sp.push(txS(`${key}t${i}`, lerp(xR, m, s), lerp(yR, yT, s), t, { fs:lerp(fz, fs, s), c, o:op, pri:3.5, own:true, halo:!cut, fix:s >= 1, z:3 }));
    }
  }
  const stag = (t, i, n, w) => { const d = (1 - (w || .34)) / Math.max(1, n - 1 || 1); return seg(t, i * d, i * d + (w || .34)); };
  const graphS = (sp, key, F, f, a, b, o) => { const n = 90, P = []; a = Math.max(a, F.x0); b = Math.min(b, F.x1); for(let i = 0; i <= n; i++){ const x = lerp(a, b, i / n), y = f(x); if(y <= F.y1 + (F.y1 - F.y0) * .004 && y >= F.y0 - (F.y1 - F.y0) * .004) P.push(F.P([x, y])); } if(P.length > 1) sp.push(plS(key, P, (o && o.c) || CT, Object.assign({ sw:lw() * 1.12, z:2 }, o || {}))); };
  /* the thing itself is level with its place on the graph */
  const levelS = (sp, F, p, o) => { if(p[1] < F.y0 + (F.y1 - F.y0) * .004) return; const x = F.cx + F.tw * .5, q = F.P(p); const s = { sw:1.6, dash:"3 5", o:o == null ? .75 : o, z:1, own:true }; if(q[0] - F.x > 4) sp.push(lnS("lev", [F.x, q[1]], q, CTD, s)); const e = F.cx + F.tw * .5 + G.u * .5; if(e < F.x) sp.push(lnS("lev0", [x, q[1]], [e, q[1]], CTD, s)); };
  const markS = (sp, F, p, o) => sp.push(dotS("mk", F.P(p), CP, G.u * .42, { z:4, o:o == null ? 1 : o }));

  /* ---------------- the things: each is as high as its value, on the same scale as the graph ---------------- */
  const wave = (x0, x1, y, a) => { const n = 4, w = (x1 - x0) / n; let d = `M${f1(x0)} ${f1(y)}`; for(let i = 0; i < n; i++) d += `q${f1(w / 4)} ${f1(-a)} ${f1(w / 2)} 0t${f1(w / 2)} 0`; return d; };
  const carA = (x, y, s, c, d) => { const v = f1; return `<g transform="translate(${v(x)} ${v(y)}) rotate(-90)"><rect x="${v(-s * 1.15)}" y="${v(-s * .58)}" width="${v(s * 2.3)}" height="${v(s * 1.16)}" rx="${v(s * .34)}" fill="${c}" stroke="${d}" stroke-width="1.6"/><path d="M${v(s * .28)} ${v(-s * .46)}L${v(s * .6)} ${v(-s * .38)}V${v(s * .38)}L${v(s * .28)} ${v(s * .46)}ZM${v(-s * .62)} ${v(-s * .42)}L${v(-s * .84)} ${v(-s * .34)}V${v(s * .34)}L${v(-s * .62)} ${v(s * .42)}Z" fill="#1e293b" opacity=".8"/></g>`; };
  function thingSvg(C, F, y, t){
    const u = G.u, v = f1, x = F.cx, w = F.tw, B = F.B, T = F.y, Y = clamp(F.Y(y), T - u, B), h = B - Y, L = x - w / 2, Rr = x + w / 2, gl = "#5b7494"; let s = "";
    const water = (a, b, c) => h > .5 ? `<rect x="${v(a)}" y="${v(Y)}" width="${v(b - a)}" height="${v(h)}" fill="${c || "#7cc4f0"}"/><path d="M${v(a)} ${v(Y)}H${v(b)}" stroke="${COL.waterD}" stroke-width="2"/>` : "", ground = `<path d="M${v(L)} ${v(B)}H${v(Rr)}" stroke="#64748b" stroke-width="3" stroke-linecap="round"/>`;
    switch(C.th){
      case "candle": { const a = w * .2; s = ground + (h > 1 ? `<rect x="${v(x - a)}" y="${v(Y)}" width="${v(a * 2)}" height="${v(h)}" rx="${v(Math.min(a * .3, h / 2))}" fill="#fde9b8" stroke="#d4a94c" stroke-width="1.6"/>` : "") + `<path d="M${v(x)} ${v(Y)}v${v(-u * .35)}" stroke="#475569" stroke-width="2"/><path d="M${v(x)} ${v(Y - u * 1.5)}q${v(u * .62)} ${v(u * .75)} 0 ${v(u * 1.22)}q${v(-u * .62)} ${v(-u * .47)} 0 ${v(-u * 1.22)}z" fill="#f59e0b"/><path d="M${v(x)} ${v(Y - u * .95)}q${v(u * .3)} ${v(u * .4)} 0 ${v(u * .62)}q${v(-u * .3)} ${v(-u * .22)} 0 ${v(-u * .62)}z" fill="#fef3c7"/>`; break; }
      case "tap": { const a = w * (C.id === "vase" ? .24 : .43), top = T + u * .2, z = u * .5; s = `<rect x="${v(x - a)}" y="${v(top)}" width="${v(a * 2)}" height="${v(B - top)}" fill="#f3f9fd"/>` + (t < 1 ? `<rect x="${v(x - u * .13)}" y="${v(top - u * .5)}" width="${v(u * .26)}" height="${v(Y - top + u * .5)}" fill="#55b3ea"/>` : "") + water(x - a, x + a) + `<path d="M${v(x - a)} ${v(top)}V${v(B)}H${v(x + a)}V${v(top)}" fill="none" stroke="${gl}" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"/><path d="M${v(x - z * 1.9)} ${v(top - u * 1.3)}h${v(z * 1.6)}q${v(z * .8)} 0 ${v(z * .8)} ${v(u * .8)}h${v(-z)}q0 ${v(-u * .3)} ${v(-z * .5)} ${v(-u * .3)}h${v(-z * .9)}z" fill="#94a3b8" stroke="#64748b" stroke-width="1.3"/>`; break; }
      case "hole": { const a = w * .36, xl = x - a + w * .12, xr = x + a + w * .12, top = T + u * .1, r = Math.sqrt(Math.max(0, y) / C.ys[0]) * w * .36; s = `<rect x="${v(xl)}" y="${v(top)}" width="${v(xr - xl)}" height="${v(B - top)}" fill="#f3f9fd"/>` + water(xl, xr) + (h > u * .3 ? `<path d="M${v(xl)} ${v(B - u * .55)}q${v(-r)} 0 ${v(-r)} ${v(u * 1.7)}" fill="none" stroke="#55b3ea" stroke-width="${v(u * .24)}" stroke-linecap="round"/>` : "") + `<path d="M${v(xl)} ${v(top)}V${v(B - u * .78)}M${v(xl)} ${v(B - u * .32)}V${v(B)}H${v(xr)}V${v(top)}" fill="none" stroke="${gl}" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"/>`; break; }
      case "batt": case "bolt": { const a = w * .3, top = F.Y(100), c = y > 20 ? "#4ade80" : "#f87171"; s = `<rect x="${v(x - a * .4)}" y="${v(top - u * .42)}" width="${v(a * .8)}" height="${v(u * .42)}" rx="2" fill="#475569"/><rect x="${v(x - a)}" y="${v(top)}" width="${v(a * 2)}" height="${v(B - top)}" rx="${v(u * .3)}" fill="#fff"/>` + (h > 1 ? `<rect x="${v(x - a + 2)}" y="${v(Y)}" width="${v(a * 2 - 4)}" height="${v(Math.max(0, h - 2))}" rx="${v(Math.min(u * .2, h / 3))}" fill="${c}"/>` : "") + `<rect x="${v(x - a)}" y="${v(top)}" width="${v(a * 2)}" height="${v(B - top)}" rx="${v(u * .3)}" fill="none" stroke="#475569" stroke-width="3"/>`; if(C.th === "bolt"){ const m = (top + B) / 2, z = u * .55; s += `<path d="M${v(x + z * .3)} ${v(m - z * 1.7)}L${v(x - z)} ${v(m + z * .25)}H${v(x)}L${v(x - z * .3)} ${v(m + z * 1.7)}L${v(x + z)} ${v(m - z * .25)}H${v(x)}Z" fill="#fff" stroke="#475569" stroke-width="1.8" stroke-linejoin="round"/>`; } break; }
      case "coins": { const a = w * .32, d = u * .5, n = Math.floor(h / d + 1e-6); s = ground; for(let i = 0; i < n; i++){ const yy = B - i * d - d; s += `<rect x="${v(x - a + (i % 3 - 1) * 1.2)}" y="${v(yy)}" width="${v(a * 2)}" height="${v(d - 1)}" rx="${v(d * .4)}" fill="${i % 2 ? "#fcd34d" : "#fbbf24"}" stroke="#b7791f" stroke-width="1"/>`; } if(h - n * d > 1.5) s += `<rect x="${v(x - a)}" y="${v(Y)}" width="${v(a * 2)}" height="${v(h - n * d)}" rx="2" fill="#fde68a" stroke="#b7791f" stroke-width="1"/>`; break; }
      case "air": case "tea": case "can": { const a = u * .34, bt = B + u * .15; s = `<rect x="${v(x - a)}" y="${v(T)}" width="${v(a * 2)}" height="${v(B - T)}" rx="${v(a)}" fill="#fff" stroke="#64748b" stroke-width="2"/><circle cx="${v(x)}" cy="${v(bt)}" r="${v(u * .72)}" fill="#ef4444" stroke="#64748b" stroke-width="2"/><rect x="${v(x - a * .5)}" y="${v(Y)}" width="${v(a)}" height="${v(bt - Y)}" fill="#ef4444"/>`; const c = B + u * .95, z = w * .36;
        if(C.th === "tea") s = `<path d="M${v(x + z)} ${v(c - u * 1.9)}q${v(z * .62)} ${v(u * .1)} ${v(z * .1)} ${v(u * 1.2)}" fill="none" stroke="#64748b" stroke-width="3"/>` + s + `<path d="M${v(x - z)} ${v(c - u * 2.1)}h${v(z * 2)}l${v(-z * .24)} ${v(u * 2.1)}h${v(-z * 1.52)}z" fill="#b45309" fill-opacity=".5" stroke="#64748b" stroke-width="2" stroke-linejoin="round"/>`;
        if(C.th === "can") s += `<rect x="${v(x - z * .82)}" y="${v(c - u * 2.3)}" width="${v(z * 1.64)}" height="${v(u * 2.3)}" rx="${v(u * .28)}" fill="#38bdf8" fill-opacity=".5" stroke="#0369a1" stroke-width="2"/>`;
        if(C.th === "air") s = `<path d="M${v(L - u * .1)} ${v(c - u * .2)}L${v(x - w * .12)} ${v(c - u * 3.6)}L${v(x + w * .08)} ${v(c - u * 2.4)}L${v(x + w * .2)} ${v(c - u * 3)}L${v(Rr)} ${v(c - u * .2)}Z" fill="#cbd5e1" stroke="#94a3b8" stroke-width="1.5" stroke-linejoin="round"/>` + s; break; }
      case "fuel": { const a = w * .36, top = F.Y(C.c); s = `<rect x="${v(x + a * .25)}" y="${v(top - u * .55)}" width="${v(a * .5)}" height="${v(u * .55)}" fill="#475569"/><rect x="${v(x - a)}" y="${v(top)}" width="${v(a * 2)}" height="${v(B - top)}" rx="${v(u * .25)}" fill="#fff"/>` + (h > 1 ? `<rect x="${v(x - a + 2)}" y="${v(Y)}" width="${v(a * 2 - 4)}" height="${v(Math.max(0, h - 2))}" fill="#fbbf24"/><path d="M${v(x - a + 2)} ${v(Y)}h${v(a * 2 - 4)}" stroke="#b45309" stroke-width="2"/>` : "") + `<rect x="${v(x - a)}" y="${v(top)}" width="${v(a * 2)}" height="${v(B - top)}" rx="${v(u * .25)}" fill="none" stroke="#475569" stroke-width="3"/>`; break; }
      case "bamboo": { const a = w * .13, d = u * 1.5, n = Math.ceil(h / d); s = ground; for(let i = 0; i < n; i++){ const y2 = B - i * d, y1 = Math.max(Y, y2 - d); s += `<rect x="${v(x - a)}" y="${v(y1)}" width="${v(a * 2)}" height="${v(y2 - y1)}" fill="${i % 2 ? "#86c96b" : "#74bb58"}" stroke="#3f7d2c" stroke-width="1.3"/>`; } [[-1, .1], [1, .5], [-1, 1.05]].forEach(([d, k]) => { const yy = Y + u * k; if(yy < B) s += `<path d="M${v(x)} ${v(yy)}q${v(d * w * .22)} ${v(-u * .9)} ${v(d * w * .46)} ${v(-u * .15)}q${v(-d * w * .22)} ${v(u * .4)} ${v(-d * w * .46)} ${v(u * .15)}z" fill="#4c9a35"/>`; }); break; }
      case "sun": { const p = clamp(y / 254, 0, 1), rr = lerp(u * .18, u * 1.12, p); s = ground + `<path d="M${v(x)} ${v(B)}V${v(Y)}" stroke="#4c9a35" stroke-width="${v(lerp(2, u * .3, p))}" stroke-linecap="round"/>`; [.3, .52, .74].forEach((k, i) => { const yy = B - h * k, d = i % 2 ? 1 : -1, z = w * .4 * p; if(z > 3) s += `<path d="M${v(x)} ${v(yy)}q${v(d * z * .5)} ${v(-u * .9 * p)} ${v(d * z)} ${v(-u * .2 * p)}q${v(-d * z * .4)} ${v(u * .6 * p)} ${v(-d * z)} ${v(u * .2 * p)}z" fill="#5fae45"/>`; }); let pet = ""; for(let i = 0; i < 12; i++) pet += `<ellipse cx="${v(x)}" cy="${v(Y - rr * .82)}" rx="${v(rr * .24)}" ry="${v(rr * .46)}" fill="#fbbf24" stroke="#d97706" stroke-width=".8" transform="rotate(${i * 30} ${v(x)} ${v(Y)})"/>`; s += pet + `<circle cx="${v(x)}" cy="${v(Y)}" r="${v(rr * .58)}" fill="#7c4a1e"/>`; break; }
      case "ball": case "up": { const r = u * .5, tw = C.th === "ball"; s = ground + (tw ? `<path d="M${v(L)} ${v(B)}V${v(F.Y(C.ys[0]))}H${v(x - r * 1.1)}" fill="none" stroke="#94a3b8" stroke-width="3"/><path d="M${v(L)} ${v(F.Y(C.ys[0]))}V${v(B)}h${v(w * .14)}V${v(F.Y(C.ys[0]))}z" fill="#e2e8f0"/>` : "") + `<circle cx="${v(x + (tw ? u * .25 : 0))}" cy="${v(Y - r)}" r="${v(r)}" fill="#f97316" stroke="#9a3412" stroke-width="1.6"/>`; break; }
      case "views": { const d = u * .62, c = 3, n = Math.max(1, Math.round(h / d * c)), g = w * .27; s = ground; for(let i = 0; i < Math.min(n, 150); i++){ const cx = x + (i % c - 1) * g, cy = B - Math.floor(i / c) * d - d * .5; s += `<circle cx="${v(cx)}" cy="${v(cy - d * .1)}" r="${v(d * .24)}" fill="#6366f1"/><path d="M${v(cx - d * .36)} ${v(cy + d * .46)}a${v(d * .36)} ${v(d * .32)} 0 0 1 ${v(d * .72)} 0z" fill="#818cf8"/>`; } break; }
      case "car": { const a = w * .3, z = clamp(w * .24, 8, 17); s = `<rect x="${v(x - a)}" y="${v(T - u * .4)}" width="${v(a * 2)}" height="${v(B - T + u * .4 + z * 2.4)}" fill="#94a3b8"/><path d="M${v(x)} ${v(T)}V${v(B)}" stroke="#fff" stroke-width="2" stroke-dasharray="8 8"/><path d="M${v(x - a)} ${v(B)}h${v(a * 2)}" stroke="#fff" stroke-width="4"/>` + carA(x, Y + z * 1.15, z, "#14b8a6", "#0f766e"); break; }
      case "loan": { const a = w * .4, top = F.Y(C.ys[0]), rf = Math.min(u * 1.5, top - T + u * .8); s = `<path d="M${v(x - a * 1.18)} ${v(top)}L${v(x)} ${v(top - rf)}L${v(x + a * 1.18)} ${v(top)}Z" fill="#94a3b8" stroke="#475569" stroke-width="2" stroke-linejoin="round"/><rect x="${v(x - a)}" y="${v(top)}" width="${v(a * 2)}" height="${v(B - top)}" fill="#bbf7d0"/>` + (h > 1 ? `<rect x="${v(x - a)}" y="${v(Y)}" width="${v(a * 2)}" height="${v(h)}" fill="#fecaca"/><path d="M${v(x - a)} ${v(Y)}h${v(a * 2)}" stroke="#b91c1c" stroke-width="2"/>` : "") + `<rect x="${v(x - a * .24)}" y="${v(B - u * 1.7)}" width="${v(a * .48)}" height="${v(u * 1.7)}" fill="#fff" stroke="#475569" stroke-width="1.5"/><rect x="${v(x - a)}" y="${v(top)}" width="${v(a * 2)}" height="${v(B - top)}" fill="none" stroke="#475569" stroke-width="2.4"/>`; break; }
      case "tide": { const top = T + u * .1; s = `<path d="M${v(L + w * .14)} ${v(top + u * .5)}V${v(B)}M${v(L + w * .5)} ${v(top + u * .5)}V${v(B)}" stroke="#92694a" stroke-width="${v(u * .32)}"/><rect x="${v(L)}" y="${v(top)}" width="${v(w * .66)}" height="${v(u * .5)}" rx="2" fill="#b98a5e" stroke="#6f4d31" stroke-width="1.3"/><path d="${wave(L, Rr, Y, u * .16)}V${v(B)}H${v(L)}Z" fill="#7cc4f0" fill-opacity=".72"/><path d="${wave(L, Rr, Y, u * .16)}" fill="none" stroke="${COL.waterD}" stroke-width="2"/>` + ground; break; }
      default: s = ground + (h > 1 ? `<rect x="${v(x - w * .22)}" y="${v(Y)}" width="${v(w * .44)}" height="${v(h)}" rx="3" fill="#99f6e4" stroke="${CTD}" stroke-width="1.8"/>` : "");
    }
    return s;
  }
  const thingS = (sp, C, F, y, t, o) => sp.push(rawS("thing", thingSvg(C, F, y, t), { z:1, o:o == null ? 1 : o, fi:[0, .02] }));

  /* =====================================================================
     TAB 1
     ===================================================================== */
  function scCon(sp, k){
    const R = S.R, C = R.C, u = G.u, id = idAt(k), live = id === "live", L = live ? k === S.step && G.e >= 1 ? needLive() : S.live && S.live.c1 != null ? S.live : { c1:C.c, e1:r6(C.c + C.m * C.X) } : null, n = R.n;
    const F = frameG(sp, k, { X:C.X, Y:C.Y, xg:C.dx, yg:R.yg, xt:C.xt || cap(C.xn), yt:C.ax });
    const c = L ? L.c1 : C.c, m = L ? (L.e1 - L.c1) / C.X : C.m, f = x => c + m * x, ys = R.xs.map(x => r6(f(x))), dp = k === 0 ? (G.card ? 0 : 0) : st(k, "draw"), X = C.X * dp;
    if(k > 0 || G.card) sp.push(dotS("c0", F.P([0, c]), CS, u * .36, { z:3 }));
    if(X > 0) graphS(sp, "cv", F, f, 0, X);
    R.xs.forEach((x, i) => { if(i && x <= X + 1e-9) sp.push(dotS("d" + i, F.P([x, ys[i]]), CTD, u * .32, { z:3 })); });
    const gs = st(k, "step"), sl = live ? 1 : st(k, "row"), lab = i => tabV(Math.abs(r6(ys[i + 1] - ys[i])));
    if(gs > 0) barsS(sp, "s", F, R.xs, ys, { f, g:i => stag(gs, i, n), s:i => ease(stag(sl, i, n, .5)), lab:live ? null : i => sl > .5 ? lab(i) : (ys[i + 1] > ys[i] ? "+" : MINUS) + lab(i) });
    if(sl > .85 && Math.abs(m) > 1e-9){ const y = Math.abs(m * C.dx); if(y < F.y1) sp.push(lnS("eq", [F.x, F.Y(y)], [F.X(C.X), F.Y(y)], CO, { sw:2.2, dash:"7 5", o:seg(sl, .85, 1) * .8, z:3, own:true })); }
    if(id === "rate"){ const t = rv(k, "rate"); if(t > 0){ const j = C.m > 0 ? Math.min(n - 1, C.c ? 0 : 2) : 0; stepS(sp, "rt", F, [R.xs[j], ys[j]], [R.xs[j + 1], ys[j + 1]], { ax:ys[j] > 0 && txW(wide(C), u * .9) < (F.X(C.dx) - F.X(0)) * .96 ? wide(C) : null, ay:(C.m < 0 ? MINUS : "+") + val(C, Math.abs(R.st)), c:CP, o:t }); } }
    if(id === "direct"){ const t = rv(k, "direct"); if(t > 0){ const p = F.P([0, C.c]); sp.push(txS("o0", p[0] + u * .6, R.direct ? Math.min(p[1] - u * 2.6, F.Y(Math.abs(C.m * C.dx)) - u * 1.7) : p[1] - u * .7, R.direct ? "(0, 0)" : `starts at ${val(C, C.c)}`, { a:"start", fs:u * .95, c:CS, o:t, z:4, cls:R.direct ? "mt" : "ui", bg:"#fff" })); } }
    if(id === "zero" && C.m < 0){ const t = rv(k, "zero"), x = -C.c / C.m; if(t > 0 && x <= F.x1){ const p = F.P([x, 0]); sp.push(dotS("zz", p, COL.ans, u * .5, { o:t, z:4 }), txS("zt", p[0], Math.min(p[1] - u * 1.05, F.Y(Math.abs(C.m * C.dx)) - u * 1.75), xW(C, x), { fs:u, c:COL.ans, cls:"ui", o:t, z:4, bg:"#fff" })); } }
    if(id === "bend"){ const t = rv(k, "bend"), v = S.votes.bend, h = C.X * .4; if(t > 0 && v === "a") graphS(sp, "b2", F, x => Math.max(0, f(h) + C.m * C.k2 * (x - h)), h, lerp(h, C.X, t), { c:CP, dash:"9 6", z:3 }); if(t > 0 && v === "b") graphS(sp, "b2", F, x => lerp(C.c, C.c2, t) + C.m * x, 0, C.X, { c:CP, dash:"9 6", z:3 }); if(t > 0 && v === "c"){ const d2 = C.dx === 1 || C.id === "fuel" ? C.dx / 2 : 1; for(let x = 0; x <= C.X + 1e-9; x = r6(x + (C.bend[2].includes("every 2") ? 2 : d2))) sp.push(dotS("e" + x, F.P([x, f(x)]), CP, u * .4, { o:t, z:4 })); } }
    if(k > 0){ const x = live ? C.X : X; thingS(sp, C, F, clamp(f(x), 0, C.Y), dp); if(id === "draw" && dp < 1 || id === "draw"){ levelS(sp, F, [x, f(x)]); markS(sp, F, [x, f(x)]); } }
    else if(G.card) thingS(sp, C, F, C.c, 0);
    if(live) sp.push(hdlS("hc", F.P([0, c]), CS, u * .52), hdlS("he", F.P([C.X, L.e1]), CP, u * .52));
    G.F = F;
  }

  /* =====================================================================
     TAB 2
     ===================================================================== */
  function scVar(sp, k){
    const R = S.R, C = R.C, u = G.u, id = idAt(k), live = id === "live", n = R.n, on = live && k === S.step && G.e >= 1, L = live ? on ? needLive() : S.live && S.live.bL != null ? S.live : live0() : null, op = live ? 0 : st(k, "opp"), inv = op > .5 && C.opp;
    const F = frameG(sp, k, { X:R.X, Y:C.Y, xg:C.dx, yg:R.yg, xt:C.xt || cap(C.xn), yt:C.ax }, { yo:C.opp && !live ? 0 : 1 });
    if(C.opp && !live) sp.push(txS("yt", F.x - F.l + u * .3, F.y - u * .95, inv ? C.opp.ax : C.ax, { cls:"ui", fs:Math.min(u * .84, 17), a:"start", c:COL.line, o:Math.abs(1 - 2 * op), fix:true, z:2 }));
    if(live){
      const f = x => EXPO(L.a, L.b, L.bL)(x / R.X), N = 6, xs = Array.from({ length:N + 1 }, (_, i) => R.X * i / N), ys = xs.map(f); graphS(sp, "cv", F, f, 0, R.X); xs.forEach((x, i) => sp.push(dotS("d" + i, F.P([x, ys[i]]), i ? CTD : CS, u * .3, { z:3 })));
      barsS(sp, "s", F, xs, ys, { s:() => 1 }); const mid = F.P([R.X / 2, f(R.X / 2)]); thingS(sp, C, F, f(L.x), 1); levelS(sp, F, [L.x, f(L.x)]); markS(sp, F, [L.x, f(L.x)]); sp.push(hdlS("hb", mid, CO, u * .55)); pillS(sp, "px", F.X(L.x), F.B, `${vs(L.x, 1)} ${Math.round(L.x * 10) / 10 === 1 ? C.x1 : C.xn}`, CP); G.F = F; return;
    }
    const dp = st(k, "draw"), X = R.X * dp, y0 = C.ys[0], f = x => op > 0 ? lerp(R.f(x), y0 - R.f(x), ease(op)) : R.f(x), ys = C.ys.map(y => op > 0 ? lerp(y, y0 - y, ease(op)) : y);
    if(id === "when" && C.when.hl){ const t = rv(k, "when"); if(t > 0) sp.push(rawS("hl", `<rect x="${f1(F.X(C.when.hl[0]))}" y="${f1(F.y)}" width="${f1(F.X(C.when.hl[1]) - F.X(C.when.hl[0]))}" height="${f1(F.h)}" fill="#fef08a" opacity="${(.6 * t).toFixed(2)}"/>`, { z:0 })); }
    sp.push(dotS("d0", F.P([0, ys[0]]), CS, u * .36, { z:3 }));
    if(X > 0) graphS(sp, "cv", F, f, 0, X);
    R.xs.forEach((x, i) => { if(i && x <= X + 1e-9) sp.push(dotS("d" + i, F.P([x, ys[i]]), CTD, u * .32, { z:3 })); });
    const zs = rv(k, "size"), has = IDX.steps != null, g = has ? st(k, "steps") : seg(zs, 0, .45), sl = R.two ? null : IDX.row != null ? st(k, "row") : has ? zs : seg(zs, .5, 1), P = C.part, tA = st(k, "nameA"), tB = st(k, "nameB");
    const sI = i => ease(R.two ? i < P.n ? stag(tA, i, P.n, .5) : stag(tB, i - P.n, n - P.n, .5) : stag(sl, i, n, .5));
    if(g > 0){ const y = C.ys; barsS(sp, "s", F, R.xs, op > .5 ? y.map(z => y0 - z) : y, { f, g:i => stag(g, i, n), s:i => op > 0 ? 1 : sI(i), lab:i => op > 0 && op < 1 ? null : (sI(i) > .5 ? "" : R.D[i] < 0 ? MINUS : "+") + tabV(Math.abs(R.D[i])) }); }
    if(P){ const t = st(k, "part"); if(t > 0){ const x = F.X(P.at); sp.push(lnS("pl", [x, F.B], [x, lerp(F.B, F.y - u * .3, t)], CP, { sw:2.6, dash:"3 6", z:2, own:true })); const fs = u * .84, w1 = txW("first part", fs, "ui"), sm = x - F.x < w1 + u, a = sm ? "first" : "first part", b = txW("second part", fs, "ui") + u * .4 > F.X(R.X) - x ? txW("second", fs, "ui") + u * .4 > F.X(R.X) - x ? "then" : "second" : sm ? "second" : "second part"; sp.push(txS("p1", (F.x + x) / 2, F.y + u * .5, a, { fs, cls:"ui", c:CP, o:t, z:3, alts:[{ x:(F.x + x) / 2, y:F.y + u * 1.8 }] }), txS("p2", (x + F.X(R.X)) / 2, F.y + u * .5, b, { fs, cls:"ui", c:CP, o:t, z:3, alts:[{ x:(x + F.X(R.X)) / 2, y:F.y + u * 1.8 }, { x:(x + F.X(R.X)) / 2, y:F.y + F.h * .5 }] })); } }
    if(!C.own || C.th){ thingS(sp, C, F, R.f(X), dp, 1 - op); if(k > 0 && (id === "draw" || id === "most")){ levelS(sp, F, [X, R.f(X)]); if(id === "draw") markS(sp, F, [X, R.f(X)]); } }
    else if(k > 0) thingS(sp, C, F, R.f(X), dp);
    G.F = F;
  }

  /* =====================================================================
     TAB 3: the road, the graph and the speedometer
     ===================================================================== */
  const askP = k => { const id = idAt(k); return /^p[A-H]$/.test(id) ? S.R.P.find(p => p.n === id[1]) : null; };
  function winT(k){
    const R = S.R, C = R.C, p = askP(k), full = { x0:0, x1:C.X, y0:0, y1:C.Y }; if(!p || p.k === "steady" || p.k === "stop") return full;
    const dt = p.dt * .5, lo = Math.min(p.d0, p.d1), hi = Math.max(p.d0, p.d1), a = Math.max(0, p.t0 - dt), b = Math.min(C.X, p.t1 + dt), ya = Math.min(R.f(a), R.f(b), lo), yb = Math.max(R.f(a), R.f(b), hi), d = (yb - ya) * .1; return { x0:a, x1:b, y0:Math.max(0, ya - d * 1.4), y1:yb + d };
  }
  const sameW = (a, b) => a.x0 === b.x0 && a.x1 === b.x1 && a.y0 === b.y0;
  function vehS(C, x, y, z, dir, t, v){
    const f = f1, dn = dir < 0;
    if(C.th === "lift"){ const w = z * 1.15, h = z * 1.7, open = v < 1e-6 && t > 1 ? .5 : .06; return `<path d="M${f(x)} ${f(y - h)}V-20" stroke="#64748b" stroke-width="2"/><rect x="${f(x - w)}" y="${f(y - h)}" width="${f(w * 2)}" height="${f(h)}" rx="3" fill="#fef9c3" stroke="#475569" stroke-width="2.4"/><rect x="${f(x - w + 2)}" y="${f(y - h + 3)}" width="${f((w - 2) * (1 - open))}" height="${f(h - 5)}" fill="#cbd5e1" stroke="#64748b"/><rect x="${f(x + (w - 2) * open)}" y="${f(y - h + 3)}" width="${f((w - 2) * (1 - open))}" height="${f(h - 5)}" fill="#cbd5e1" stroke="#64748b"/>`; }
    const g = `<g transform="translate(${f(x)} ${f(y)}) rotate(${dn ? 90 : -90})">`;
    if(C.th === "bus") return g + `<rect x="${f(-z * 2.6)}" y="${f(-z * .62)}" width="${f(z * 2.6)}" height="${f(z * 1.24)}" rx="${f(z * .2)}" fill="#3b82f6" stroke="#1e40af" stroke-width="1.8"/><rect x="${f(-z * .42)}" y="${f(-z * .48)}" width="${f(z * .24)}" height="${f(z * .96)}" fill="#1e293b" opacity=".8"/><path d="M${f(-z * 2.1)} ${f(-z * .3)}h${f(z * 1.35)}M${f(-z * 2.1)} ${f(z * .3)}h${f(z * 1.35)}" stroke="#dbeafe" stroke-width="${f(z * .13)}"/></g>`;
    if(C.th === "train") return g + [0, 1].map(i => `<rect x="${f(-z * (1.95 + i * 2.1))}" y="${f(-z * .55)}" width="${f(z * 1.95)}" height="${f(z * 1.1)}" rx="${f(z * (i ? .12 : .34))}" fill="${i ? "#94a3b8" : "#f59e0b"}" stroke="#475569" stroke-width="1.6"/><path d="M${f(-z * (1.6 + i * 2.1))} 0h${f(z * 1.2)}" stroke="#475569" stroke-width="${f(z * .12)}"/>`).join("") + "</g>";
    if(C.th === "bike") return g + `<rect x="${f(-z * 1.15)}" y="${f(-z * .09)}" width="${f(z * .85)}" height="${f(z * .18)}" rx="3" fill="#1e293b"/><rect x="${f(z * .35)}" y="${f(-z * .09)}" width="${f(z * .85)}" height="${f(z * .18)}" rx="3" fill="#1e293b"/><path d="M${f(-z * .5)} 0H${f(z * .6)}" stroke="#475569" stroke-width="${f(z * .13)}"/><path d="M${f(z * .58)} ${f(-z * .5)}V${f(z * .5)}" stroke="#334155" stroke-width="${f(z * .13)}" stroke-linecap="round"/><ellipse cx="${f(-z * .08)}" cy="0" rx="${f(z * .33)}" ry="${f(z * .52)}" fill="#14b8a6" stroke="#0f766e" stroke-width="1.4"/><ellipse cx="${f(z * .1)}" cy="0" rx="${f(z * .34)}" ry="${f(z * .27)}" fill="#fff" stroke="#0f766e" stroke-width="1.5"/></g>`;
    const sw = v > 1e-6 ? Math.sin(t * 5) * z * .34 : 0; return g + `<ellipse cx="${f(sw)}" cy="${f(-z * .24)}" rx="${f(z * .3)}" ry="${f(z * .15)}" fill="#334155"/><ellipse cx="${f(-sw)}" cy="${f(z * .24)}" rx="${f(z * .3)}" ry="${f(z * .15)}" fill="#334155"/><ellipse cx="0" cy="0" rx="${f(z * .32)}" ry="${f(z * .62)}" fill="#8b5cf6" stroke="#5b21b6" stroke-width="1.5"/><circle cx="${f(z * .05)}" cy="0" r="${f(z * .3)}" fill="#f1c7a0" stroke="#5b21b6" stroke-width="1.5"/></g>`;
  }
  function roadS(sp, C, R, F, t){
    const u = G.u, f = f1, x = F.cx, w = F.tw * .62, T = F.y - u * .5, B = F.B + u * 2.5, clip = `rc${G.card ? "c" : "b"}`; let h = `<clipPath id="${clip}"><rect x="${f(x - F.tw * .6)}" y="${f(T)}" width="${f(F.tw * 1.2)}" height="${f(B - T)}"/></clipPath><g clip-path="url(#${clip})">`;
    if(C.th === "lift"){ h += `<rect x="${f(x - w * .72)}" y="${f(T)}" width="${f(w * 1.44)}" height="${f(B - T)}" fill="#f1f5f9" stroke="#94a3b8" stroke-width="2"/>`; ticks(0, F.y1, C.yg).forEach(y => { h += `<path d="M${f(x - w * .72)} ${f(F.Y(y))}h${f(w * 1.44)}" stroke="#cbd5e1" stroke-width="2"/>`; }); }
    else { const c = { bus:"#94a3b8", bike:"#d5dbe5", run:"#e9dcc3", train:"#d6d3d1" }[C.th]; h += `<rect x="${f(x - F.tw / 2)}" y="${f(T)}" width="${f(F.tw)}" height="${f(B - T)}" fill="#dcf5e3"/><rect x="${f(x - w / 2)}" y="${f(T)}" width="${f(w)}" height="${f(B - T)}" fill="${c}"/>`;
      if(C.th === "train"){ for(let y = T; y < B; y += u * .62) h += `<path d="M${f(x - w * .4)} ${f(y)}h${f(w * .8)}" stroke="#a8a29e" stroke-width="${f(u * .16)}"/>`; h += `<path d="M${f(x - w * .24)} ${f(T)}V${f(B)}M${f(x + w * .24)} ${f(T)}V${f(B)}" stroke="#57534e" stroke-width="2.2"/>`; } else if(C.th !== "run") h += `<path d="M${f(x)} ${f(T)}V${f(B)}" stroke="#fff" stroke-width="2" stroke-dasharray="8 8"/>`;
      const post = (y, c) => `<path d="M${f(x + w * .5)} ${f(F.Y(y))}h${f(F.tw * .16)}" stroke="${c}" stroke-width="4" stroke-linecap="round"/><path d="M${f(x - w / 2)} ${f(F.Y(y))}h${f(w)}" stroke="${c}" stroke-width="2" opacity=".75"/>`; h += post(0, CS); const far = Math.max(...R.P.map(p => Math.max(p.d0, p.d1))); h += post(far, "#f59e0b"); }
    const p = R.at(t), dir = p.dir || (R.P.slice(0, p.i).reverse().find(z => z.dir) || { dir:1 }).dir, z = clamp(F.tw * .25, 8, 18); h += vehS(C, x, F.Y(R.f(t)), z, dir, t, R.v(t)) + "</g>"; sp.push(rawS("road", h, { z:1, fi:[0, .02] }));
  }
  function scTrip(sp, k){
    const R = S.R, C = R.C, u = G.u, id = idAt(k), live = id === "live", p = askP(k), fw = { x0:0, x1:C.X, y0:0, y1:C.Y }, A = k > 0 ? winT(k - 1) : fw, B = winT(k), e = k === S.step && G.e < 1 ? ease(seg(G.e, 0, .85)) : 1, W = e < 1 ? mixW(A, B, e) : B, z = !sameW(W, fw), xs1 = W.x1 - W.x0, ys1 = W.y1 - W.y0;
    const F = frameG(sp, k, { x0:W.x0, X:W.x1, y0:W.y0, Y:W.y1, xg:z ? niceN(xs1, 14) : C.xg, yg:z ? niceN(ys1, 9) : C.yg, xt:"Time (seconds)", yt:C.ax }, { pad:1.02, nw:sideW(0, C.Y, C.yg, null, u * .84) });
    const t = live ? (k === S.step && G.e >= 1 ? needLive().t : S.live && S.live.t != null ? S.live.t : 0) : id === "play" ? R.T * (k === S.step ? G.e : 1) : p ? lerp(p.t0, p.t1, rv(k, "p" + p.n)) : id === "ends" ? R.T * rv(k, "ends") : 0;
    const vis = q => q.t1 > W.x0 + 1e-9 && q.t0 < W.x1 - 1e-9;
    /* the parts, and the one that is asked about */
    let g = ""; R.P.forEach(q => { if(q.i && q.t0 > W.x0 && q.t0 < W.x1) g += `<path d="M${f1(F.X(q.t0))} ${f1(F.y - u * .2)}V${f1(F.B)}" stroke="#a5b4fc" stroke-width="1.6" stroke-dasharray="2 5"/>`; });
    if(p) g = `<rect x="${f1(F.X(Math.max(p.t0, W.x0)))}" y="${f1(F.y - u * .2)}" width="${f1(F.X(Math.min(p.t1, W.x1)) - F.X(Math.max(p.t0, W.x0)))}" height="${f1(F.B - F.y + u * .2)}" fill="#fef9c3"/>` + g; if(id !== "play" || G.card) sp.push(rawS("parts", g, { z:0, fi:[.2, .8] }));
    if(!G.card && id !== "ends") R.P.filter(vis).forEach(q => { const a = Math.max(q.t0, W.x0), b = Math.min(q.t1, W.x1), x = F.X((a + b) / 2), on = p === q, r = u * .56, y = F.y + u * .12; sp.push(rawS("lt" + q.n, `<circle cx="${f1(x)}" cy="${f1(y)}" r="${f1(r)}" fill="${on ? CP : "#eef2ff"}" stroke="${on ? CP : "#a5b4fc"}" stroke-width="1.4"/><text x="${f1(x)}" y="${f1(y + u * .27)}" font-size="${f1(u * .78)}" text-anchor="middle" class="ui" fill="${on ? "#fff" : "#4338ca"}">${q.n}</text>`, { z:3 })); });
    graphS(sp, "cv", F, R.f, 0, R.T, { n:200 });
    if(p && p.k !== "stop"){ const v = rv(k, "p" + p.n), two = C.id === "jog" && p.n === "D", N = two ? 8 : 5, xs = Array.from({ length:N + 1 }, (_, i) => p.t0 + (two ? 20 * i : p.dt * i / N)), xb = [0, 1, 2, 3, 4, 5].map(i => 10 + 20 * i); if(v > 0 && two) barsS(sp, "r", F, xb, xb.map(R.f), { g:i => stag(seg(v, 0, .55), i, 5), s:i => ease(stag(seg(v, .55, 1), i, 5, .5)) }); if(v > 0) barsS(sp, "s", F, xs, xs.map(R.f), { g:i => stag(seg(v, 0, .55), i, N), s:i => ease(stag(seg(v, .55, 1), i, N, .5)) }); }
    if(id === "ends"){ const v = rv(k, "ends"); if(v > 0) [["e0", 0, C.d0], ["e1", R.T, R.end]].forEach(([key, x, d], i) => { const q = F.P([x, d]); sp.push(dotS(key, q, i ? COL.ans : CS, u * .5, { o:i ? seg(v, .8, 1) : seg(v, 0, .2), z:4 }), txS(key + "t", q[0] + (i ? 0 : u * .7), q[1] - u * .85, `${vs(d)} m`, { fs:u, c:i ? COL.ans : CS, a:i ? "middle" : "start", cls:"ui", o:i ? seg(v, .8, 1) : seg(v, 0, .2), z:4, bg:"#fff", alts:[{ x:q[0] - u * .4, y:q[1] - u * 2 }, { x:q[0] - u * 2, y:q[1] - u * .7 }] })); }); }
    if(id === "fast"){ const v = rv(k, "fast"); if(v > 0) R.P.filter(q => q.k === "steady" && Math.abs(q.a - R.vm) < 1e-9).forEach(q => { const P = [F.P([q.t0, q.d0]), F.P([q.t1, q.d1])]; sp.push(plS("fs" + q.n, [P[0], lerp2(P[0], P[1], v)], COL.ans, { sw:lw() * 2, z:3 })); }); }
    roadS(sp, C, R, F, t); if(k > 0 && !(id === "fast")){ const q = [t, R.f(t)]; levelS(sp, F, q); if(id !== "ends" || rv(k, "ends") < 1) markS(sp, F, q); if(live) pillS(sp, "px", F.X(t), F.B, `${vs(t, 0)} s`, CP); }
    if(z && e >= 1 && !G.card) sp.push(txS("zm", F.R, F.B - u * .5, "zoomed in", { fs:u * .8, cls:"ui", a:"end", c:COL.muted, z:2, fix:true }));
    G.F = F;
  }

  /* =====================================================================
     TAB 4: inverse variation, and direct variation
     ===================================================================== */
  function scMore(sp, k){
    const R = S.R, C = R.C, u = G.u, id = idAt(k), live = id === "live", on = live && k === S.step && G.e >= 1, L = live ? on ? needLive() : S.live && S.live.v != null ? S.live : { v:C.P[0][0], m:0 } : null, z = k === 0 || k < IDX.row ? 0 : st(k, "row"), zw = ease(seg(z, 0, .3)), Z = C.dir, dr = live ? L.m : k === IDX.dir ? rv(k, "dir") : 0;
    const Y = lerp(C.Y1, C.Y2, zw), yg = niceN(zw < .5 ? C.Y1 : C.Y2, 9), inO = 1 - seg(dr, 0, .4), diO = seg(dr, .3, .7), nw = Math.max(sideW(0, C.Y2, niceN(C.Y2, 9), null, u * .84), sideW(0, Z.Y, niceN(Z.Y, 9), null, u * .84)), xg = C.dx, W = { X:C.X, xg, xt:C.xt };
    let F = null, D = null; if(inO > 0) F = frameG(sp, k, Object.assign({ Y, yg, yt:C.ax }, W), { th:0, nw, o:inO, key:"i", pad:1.04 }); if(diO > 0) D = frameG(sp, k, Object.assign({ Y:Z.Y, yg:niceN(Z.Y, 9), yt:Z.ax }, W), { th:0, nw, o:diO, key:"d", pad:1.04 });
    const n = R.n, small = i => Math.abs(R.ys[i + 1] - R.ys[i]);
    if(F){
      const f = R.f, x0 = Math.max(C.x0, C.k / F.y1), a = st(k, "pairA"), b = st(k, "pairB"), full = z > 0; const vt = id === "vote" || k === 0; if(vt){ C.P.forEach((p, i) => { const y = F.B - u * .55, c = i ? COL.times : CT; sp.push(lnS("vs" + i, [F.X(p[0]), y], [F.X(p[1]), y], c, { sw:u * .42, z:3, own:true }), txS("vt" + i, F.X((p[0] + p[1]) / 2), y - u * .75, `+${vs(C.dx)}`, { fs:u * .95, c, z:3 })); }); if(!G.card) sp.push(txS("vq", F.x + F.w / 2, F.y + F.h * .5, "?", { fs:u * 4, c:"#cbd5e1", cls:"ui", z:1 })); } else graphS(sp, "cv", F, f, x0, C.X, { o:inO });
      if(k > 0 && !live){ const o1 = st(k, "one"); if(o1 > 0) sp.push(dotS("q1", F.P([C.P[0][0], f(C.P[0][0])]), CS, u * .4, { o:o1 * inO, z:4 })); if(id === "one" && o1 > 0){ const q = F.P([C.P[0][0], f(C.P[0][0])]); sp.push(txS("q1t", q[0] + u * .5, q[1] - u * .7, yT(C, f(C.P[0][0])), { a:"start", fs:u, c:CS, cls:"ui", o:o1, z:4, bg:"#fff" })); } }
      const pr = (key, P, t, s) => { if(t <= 0 || full && z >= .35) return; barsS(sp, key, F, P, P.map(f), { bw:u * .72, g:() => t, lab:() => yT(C, s), o:inO * (1 - seg(z, 0, .3)) }); P.forEach((x, i) => sp.push(dotS(key + "d" + i, F.P([x, f(x)]), CTD, u * .34, { o:(i ? seg(t, .7, 1) : 1) * inO, z:3 }))); };
      if(!live){ pr("A", C.P[0], a, R.s1); pr("B", C.P[1], b, R.s2); }
      if(!live && z > .3){ R.xs.forEach((x, i) => sp.push(dotS("d" + i, F.P([x, R.ys[i]]), CTD, u * .28, { o:seg(z, .3, .4) * inO, z:3 }))); barsS(sp, "s", F, R.xs, R.ys, { f, g:i => stag(seg(z, .32, .62), i, n), s:i => ease(stag(seg(z, .68, 1), i, n, .5)), o:inO, lab:i => small(i) * F.sy > u * .5 || i < 6 ? (z > .84 ? "" : MINUS) + vs(small(i), 1) : null }); }
      if(live){ const xs = R.xs, v = L.v; barsS(sp, "s", F, xs, R.ys, { s:() => 1, o:inO * .55 }); barsS(sp, "A", F, [v, r6(v + C.dx)], [f(v), f(v + C.dx)], { o:inO }); [v, r6(v + C.dx)].forEach((x, i) => sp.push(i ? dotS("lv1", F.P([x, f(x)]), CTD, u * .4, { o:inO, z:4 }) : Object.assign(hdlS("hv", F.P([x, f(x)]), CP, u * .52), { o:inO }))); }
    }
    if(D){
      const f = x => Z.m * x, ys = R.xs.map(f); graphS(sp, "cd", D, f, 0, C.X, { o:diO, c:CP }); const t = live ? 1 : dr; barsS(sp, "t", D, R.xs, ys, { f, g:i => stag(seg(t, .4, .75), i, n), s:i => ease(stag(seg(t, .75, 1), i, n, .5)), o:diO * (live ? .55 : 1), lab:live ? null : i => vs(Z.m * C.dx) }); R.xs.forEach((x, i) => sp.push(dotS("e" + i, D.P([x, ys[i]]), COL.times, u * .28, { o:diO * (live ? .5 : 1), z:3 })));
      if(live){ const v = L.v; barsS(sp, "U", D, [v, r6(v + C.dx)], [f(v), f(v + C.dx)], { o:diO }); sp.push(Object.assign(hdlS("hw", D.P([v, f(v)]), CP, u * .52), { o:diO }), dotS("lw1", D.P([v + C.dx, f(v + C.dx)]), CTD, u * .4, { o:diO, z:4 })); }
    }
    G.F = F || D;
    if(live && L) pillS(sp, "px", G.F.X(L.v), G.F.B, `${vs(L.v)} ${C.xu}`, CP);
  }

  /* =====================================================================
     TAB 5: the curve that the class draws
     ===================================================================== */
  const HN = 240, HAND = { key:"", H:null, free:null };
  const handOf = w => { const key = qKey + ""; if(HAND.key !== key){ HAND.key = key; HAND.H = Array(HN + 1).fill(null); HAND.free = Array(HN + 1).fill(null); HAND.done = false; HAND.show = false; } return HAND[w || "H"]; };
  const fullH = H => H.every(v => v != null), hAt = (H, x, X) => { const i = clamp(x / X * HN, 0, HN), a = Math.floor(i), b = Math.min(HN, a + 1); return H[a] == null || H[b] == null ? null : lerp(H[a], H[b], i - a); };
  function handCurve(sp, key, F, H, X, c, o){ let P = [], j = 0; const out = () => { if(P.length > 1) sp.push(plS(key + j++, P, c, Object.assign({ sw:lw() * 1.12, z:2 }, o || {}))); P = []; }; for(let i = 0; i <= HN; i++){ if(H[i] == null){ out(); continue; } P.push(F.P([X * i / HN, H[i]])); } out(); }
  function scDraw(sp, k){
    const R = S.R, C = R.C, u = G.u, id = idAt(k), live = id === "live", X = C.X, H = handOf(live ? "free" : "H"), F = frameG(sp, k, { X, Y:1.06, xg:1, yg:.2, xt:C.xt, yt:live ? "The amount" : C.ax }, { th:0, nw:u * .3, bare:true, pad:1.03 }), n = !live && R.P.length > 1 ? 12 : 6, xs = Array.from({ length:n + 1 }, (_, i) => X * i / n);
    if(!live && R.P.length > 1) R.P.slice(1).forEach((p, i) => sp.push(lnS("pt" + i, [F.X(p.a), F.y - u * .2], [F.X(p.a), F.B], "#a5b4fc", { sw:2.2, dash:"2 6", z:1, own:true })));
    if(k === 0 || G.card){ G.F = F; if(G.card) sp.push(txS("qm", F.x + F.w / 2, F.y + F.h * .58, "?", { fs:u * 4, c:"#cbd5e1", cls:"ui", z:1 })); return; }
    const full = fullH(H), mine = x => full ? hAt(H, x, X) : R.f(x);
    if(live || id === "draw" || full) handCurve(sp, "h", F, H, X, CT, id === "zoe" ? { o:.35 } : null); else graphS(sp, "h0", F, R.f, 0, X, id === "zoe" ? { o:.35 } : null);
    if(id === "draw"){ const E = !H.some(v => v != null); if(E) sp.push(txS("hint", F.x + F.w / 2, F.y + F.h * .5, "Draw here, from left to right", { fs:u * 1.1, cls:"ui", c:COL.soft, z:1 })); if(HAND.show) graphS(sp, "sh", F, R.f, 0, X, { c:COL.ans, dash:"9 6", z:3 }); }
    if(live && full || id === "row"){ const ys = xs.map(mine), t = live ? 1 : G.e; barsS(sp, "s", F, xs, ys, { g:i => live ? 1 : stag(seg(t, 0, .5), i, n), s:i => live ? 1 : ease(stag(seg(t, .55, 1), i, n, .5)) }); }
    if(live && !H.some(v => v != null)) sp.push(txS("hint", F.x + F.w / 2, F.y + F.h * .5, "Draw any graph that goes one way", { fs:Math.min(u * 1.1, F.w * .9 / txW("Draw any graph that goes one way", 1, "ui")), cls:"ui", c:COL.soft, z:1 }));
    if(id === "zoe"){ const z = Math.max(0, R.P.findIndex(p => p.t !== 0)), g = zoeF(R, z), t = rv(k, "zoe"), p = R.P[z]; graphS(sp, "z", F, g, 0, X, { c:COL.unk }); if(t > 0){ const N = R.P.length > 1 ? 4 : 6, xz = Array.from({ length:N + 1 }, (_, i) => lerp(p.a, p.b, i / N)); barsS(sp, "s", F, xz, xz.map(g), { g:i => stag(seg(t, 0, .5), i, N), s:i => ease(stag(seg(t, .55, 1), i, N, .5)) }); } }
    G.F = F;
  }
  function zoeF(R, z){ return x => { const p = R.P[z]; if(x < p.a || x > p.b) return R.f(x); return EXPO(p.y0, p.y1, p.t === 0 ? 2.4 : -p.L)((x - p.a) / (p.b - p.a)); }; }

  function sceneRaw(k){ const sp = []; [null, scCon, scVar, scTrip, scMore, scDraw][S.q.tab](sp, k); return sp; }

  /* =====================================================================
     THE CARDS BESIDE THE BOARD
     ===================================================================== */
  /* the six names as six small graphs: down the side, which way it goes; across, what the steps do. act: they are buttons */
  const SIXT = [1, 0, -1], sixG = (d, t) => { const f = EXPO(d > 0 ? 25 : 5, d > 0 ? 5 : 25, t * 2.8), P = []; for(let i = 0; i <= 18; i++) P.push(`${(5 + i / 18 * 36).toFixed(1)},${f(i / 18).toFixed(1)}`); return `<svg viewBox="0 0 46 30" aria-hidden="true"><path d="M3 2V28H44" fill="none" stroke="#94a3b8" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/><polyline points="${P.join(" ")}" fill="none" stroke="${COL.teal}" stroke-width="2.8" stroke-linecap="round"/></svg>`; };
  function six(d, t, act){
    return `<div class="six"><i></i><i>steps get bigger</i><i>steps stay the same</i><i>steps get smaller</i>${[1, -1].map(y => `<i class="sd">${y > 0 ? "up" : "down"}</i>` + SIXT.map(x => { const on = y === d && x === t ? " class=\"on\"" : ""; return act ? `<button type="button"${on} data-act="six" data-v="${y},${x}" aria-label="${NM(y, x)}" aria-pressed="${!!on}">${sixG(y, x)}</button>` : `<span${on}>${sixG(y, x)}</span>`; }).join("")).join("")}</div>`;
  }
  const tOf = L => Math.abs(L) < .2 ? 0 : L > 0 ? 1 : -1;
  function live0(){ const R = S.R, lo = Math.min(...R.ys), hi = Math.max(...R.ys), d = R.two ? 1 : R.d, t = R.two ? -1 : R.t || 0; return { a:d > 0 ? lo : hi, b:d > 0 ? hi : lo, bL:t * 2.4, x:r6(R.X * .75) }; }
  const stepN = (v, n) => { const k = Math.pow(10, Math.floor(Math.log10(v / n))); return r6([1, 2, 5, 10].map(z => z * k).find(z => v / z <= n + 1e-9)); };
  /* on tab 1 the rate moves in friendly steps, and so does the start */
  const mSt = () => { const C = S.R.C; return C.id === "air" || C.id === "candle2" ? .5 : C.id === "fuel" ? .005 : C.id === "bamboo" ? .25 : C.id === "save" ? 5 : C.id === "batt" ? 1 : C.id === "candle" ? .5 : C.id === "bath" ? 1 : C.id === "pay20" ? 5 : C.id === "pay28" ? 2 : stepN(C.Y / C.X, 20); }, cSt = () => { const C = S.R.C; return C.id === "pay28" ? 10 : C.id === "pay20" ? 10 : stepN(C.Y, 28); };
  const snp = (v, s) => r6(Math.round(v / s) * s);
  function needLive(){
    if(S.live && S.live.tab === S.q.tab) return S.live; const q = S.q, R = S.R, C = R.C;
    S.live = Object.assign({ tab:q.tab }, q.tab === 1 ? { c1:C.c, e1:r6(C.c + C.m * C.X) } : q.tab === 2 ? live0() : q.tab === 3 ? { t:0 } : q.tab === 4 ? { v:C.P[0][0], m:0 } : { goal:null });
    return S.live;
  }
  function conCard(){
    const L = needLive(), C = S.R.C, m = r6((L.e1 - L.c1) / C.X), mm = Math.round(m * 1e4) / 1e4, d = Math.sign(mm), dv = d > 0 && Math.abs(L.c1) < 1e-9, w = val(C, Math.abs(mm));
    return `<div class="nmBig">${d ? NMH(d, 0) : `<span class="nm"><b class="d">not changing</b></span>`}</div>` + tiles([tile("start", C.own ? val(C, L.c1).replace(NBS, " ") : val(C, L.c1), "cS"), tile("rate", d ? `${d < 0 ? MINUS : ""}${vs(Math.abs(mm), 3)}` : "0", "cTimes")]) .replace('class="tiles"', 'class="tiles" style="margin-top:.55em"')
      + vsay(d ? `The gradient is ${vs(mm, 3)}: ${w} ${d > 0 ? "more" : "less"} for every ${C.x1}.` : "A flat line: the gradient is 0.", "ln2") + vsay(dv ? `It starts at 0. This is <b>direct variation</b>.` : d > 0 ? `It starts at ${val(C, L.c1)}, so it isn’t direct variation.` : "It doesn’t increase, so it isn’t direct variation.", dv ? "good ln2" : "ln2")
      + `<div class="ovBtns">${chip("back1", 1, "Back to the story")}</div>`;
  }
  function bendCard(){
    const L = needLive(), d = L.b > L.a ? 1 : -1, t = tOf(L.bL);
    return `<div class="nmBig">${NMH(d, t)}<small>${t === 0 ? "The steps stay the same." : `The steps get ${t > 0 ? "bigger" : "smaller"}.`}</small></div>${six(d, t, true)}`;
  }
  const DW3 = { faster:["Speeding up", "The graph gets steeper."], slower:["Slowing down", "The graph gets flatter."], steady:["Steady speed", "The graph is a straight line."], stop:["Stopped", "The graph is flat."] };
  function dialSvg(z){
    const a = -80 + 160 * clamp(z, 0, 1), r = 46, P = (g, q) => { const t = (g - 90) * Math.PI / 180; return [60 + Math.cos(t) * q, 58 + Math.sin(t) * q]; }, arc = (g0, g1, c, w) => { const p = P(g0, r), q = P(g1, r); return `<path d="M${f1(p[0])} ${f1(p[1])}A${r} ${r} 0 0 1 ${f1(q[0])} ${f1(q[1])}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round"/>`; }, n = P(a, 38);
    let tk = ""; for(let i = 0; i <= 8; i++){ const g = -80 + i * 20, p = P(g, 40), q = P(g, 35); tk += `M${f1(p[0])} ${f1(p[1])}L${f1(q[0])} ${f1(q[1])}`; }
    return `<svg viewBox="0 0 120 78" role="img" aria-label="A speedometer">${arc(-80, 80, "#e2e8f0", 9)}${z > .005 ? arc(-80, a, COL.teal, 9) : ""}<path d="${tk}" stroke="#94a3b8" stroke-width="1.6"/><path d="M60 58L${f1(n[0])} ${f1(n[1])}" stroke="${COL.red}" stroke-width="3.4" stroke-linecap="round"/><circle cx="60" cy="58" r="5" fill="#334155"/><text x="14" y="75" font-size="10.5" text-anchor="middle" fill="#64748b" style="font-family:var(--uiFont);font-weight:850">slow</text><text x="106" y="75" font-size="10.5" text-anchor="middle" fill="#64748b" style="font-family:var(--uiFont);font-weight:850">fast</text></svg>`;
  }
  const dialH = t => { const R = S.R, p = R.at(Math.min(t, R.T)), done = t >= R.T - 1e-6, D = done ? ["Stopped", "The trip is over."] : DW3[p.k], w = !done && p.dir < 0 && p.k !== "stop" ? (S.R.C.up ? "On the way down. " : "On the way back. ") : ""; return `<div class="dial">${dialSvg(R.v(t) / R.vm)}<b>${D[0]}</b><small>${w}${D[1]}</small></div>`; };
  const dialCard = t => dialH(t);
  function tripCard(){ const L = needLive(), R = S.R, k = kindP(R.at(Math.min(L.t, R.T))), d = R.C.up ? "height" : "distance"; return dialH(L.t) + vsay(k ? `The ${d} is ${NMH(k[0], k[1])}.` : `The ${d} is not changing.`, "ln2") + `<div class="ovBtns">${chip("play", 1, S.run && S.run.play ? "Pause" : L.t >= R.T ? "Play again" : "Play", " go")}</div>`; }
  function moreCard(){
    const L = needLive(), R = S.R, C = R.C, Z = C.dir, inv = L.m < .5, v = L.v, w = r6(v + C.dx), f = inv ? R.f : x => Z.m * x, y = inv ? x => yT(C, f(x)) : x => Z.u === "$" ? money(f(x)) : `${vs(f(x), 1)}${NBS}${Z.u}`, d = inv ? yT(C, f(v) - f(w)) : Z.u === "$" ? money(Z.m * C.dx) : `${vs(Z.m * C.dx, 1)}${NBS}${Z.u}`;
    return `<div class="ovBtns" style="margin:0 0 .55em">${tog("inv", inv, "Inverse")}${tog("dir", !inv, "Direct")}</div>` + cmpT([[C.xu, ""], [inv ? C.yq : C.id === "bill" ? "the whole bill" : "distance", "cT"]], [[vs(v), y(v)], [vs(w), y(w)]]) + `<div class="vSay"><b class="cStep">${inv ? "Down" : "Up"} by ${d}</b> for ${C.more}</div>` + vsay(inv ? "Drag to the right: the step gets smaller." : "Drag to the right: the step stays the same.");
  }

  /* ---------------- reading what was drawn ----------------
     One part of a drawing: which way it goes (d), and whether it is steeper at the end (t = 1) or at the start (−1). It is steepest at the end when the drawing sags below the straight line between its ends (or, going down, when it is above it) */
  function readP(H, X, a, b){
    const N = 40, y = Array.from({ length:N + 1 }, (_, i) => hAt(H, lerp(a, b, i / N), X)); if(y.some(v => v == null)) return null; const y0 = (y[0] + y[1]) / 2, y1 = (y[N] + y[N - 1]) / 2, D = y1 - y0, rg = Math.max(...y) - Math.min(...y); if(rg < .07) return { d:0, t:0, y0, y1 };
    const d = Math.sign(D); let back = 0; for(let i = 1; i <= N; i++) if((y[i] - y[i - 1]) * d < 0) back += Math.abs(y[i] - y[i - 1]); if(back > rg * .16 || Math.abs(D) < .05) return { mixed:true, y0, y1 };
    const dev = (i0, i1) => { let s = 0; for(let i = i0; i <= i1; i++) s += y[i] - lerp(y[i0], y[i1], (i - i0) / (i1 - i0)); return s / (i1 - i0 + 1) * d / Math.abs(D); }, c = dev(0, N), c1 = dev(0, N / 2), c2 = dev(N / 2, N);
    return { d, t:Math.abs(c) < .055 ? 0 : c < 0 ? 1 : -1, c, two:c1 * c2 < 0 && Math.min(Math.abs(c1), Math.abs(c2)) > .035, y0, y1 };
  }
  const WAYT = { "-1":"it changes quickly at first, and then slowly", 1:"it changes slowly at first, and then quickly", 0:"it changes by the same amount all the time" }, STP = { "-1":"steepest at the start", 1:"steepest at the end", 0:"straight" };
  function judge(){
    const R = S.R, C = R.C, H = handOf("H"), out = []; let ok = true; const add = (y, t) => { out.push([y, t]); if(!y) ok = false; };
    R.P.forEach((p, i) => {
      const r = readP(H, C.X, p.a, p.b), pre = R.P.length > 1 ? `${cap(PN5[i])} part: ` : "", lc = pre ? x => x : cap; if(!r) return;
      if(i === 0){ const y = r.y0 >= C.st[0] - .05 && r.y0 <= C.st[1] + .06; add(y, y ? "It starts in the right place." : `It should start ${C.st[2]}.`); }
      if(p.d === 0) add(r.d === 0 && !r.mixed, r.d === 0 && !r.mixed ? pre + "flat, because it stays the same." : pre + "the words say that it stays the same, so it should be flat.");
      else if(r.mixed) add(false, pre + lc(`yours goes up and down. The words say that it only goes ${p.d > 0 ? "up" : "down"}.`));
      else if(r.d === 0) add(false, pre + lc(`yours is flat. The words say that it goes ${p.d > 0 ? "up" : "down"}.`));
      else if(r.d !== p.d) add(false, pre + lc(`yours goes ${r.d > 0 ? "up" : "down"}. The words say that it goes ${p.d > 0 ? "up" : "down"}.`));
      else {
        if(!pre) add(true, `It goes ${p.d > 0 ? "up" : "down"}.`);
        if(r.two) add(false, pre + lc("yours bends one way and then the other. Use one bend."));
        else add(r.t === p.t, r.t === p.t ? pre + lc(`${pre ? DW(p.d) + ", and " : "it is "}${STP[p.t]}.`) : pre + lc(`yours is ${STP[r.t]}. The words say that ${WAYT[p.t]}.`));
      }
      if(C.en && i === R.P.length - 1){ const y = r.y1 <= C.en[1] + .05; add(y, y ? "It ends in the right place." : C.en[2]); }
    });
    return { ok, out };
  }
  /* the card doesn’t change while a graph is being drawn: on a phone that would move the graph under the finger */
  let CARD5 = ""; const still = f => S.drag && S.drag.ink && CARD5 ? `<div style="opacity:.4">${CARD5}</div>` : (CARD5 = f());
  const handCard = () => still(handCardH), freeCard = () => still(freeCardH);
  function handCardH(){
    const C = S.R.C, H = handOf("H"), full = fullH(H), any = H.some(v => v != null), J = HAND.done && full ? judge() : null;
    return `<div class="words">${C.w}</div>` + (J ? (J.ok ? `<div class="vSay good">That graph fits the words.</div>` : "") + `<ul class="chk">${J.out.map(([y, t]) => `<li class="${y ? "y" : ""}">${t}</li>`).join("")}</ul>` : any && !full && !S.drag ? `<div class="vSay ask">Carry on to the ${H[HN] == null ? "right" : "left"} side.</div>` : "") + `<div class="ovBtns">${chip("check", 1, "Check it", " go", !full || HAND.done)}${chip("clear", 1, "Clear", "", !any)}${chip("show5", 1, HAND.show ? "Hide it" : "Show me one")}</div>`;
  }
  const nameP = r => !r ? "" : r.mixed || r.d === 0 ? `<span class="nm"><b class="d">${r.mixed ? "going up and down" : "staying the same"}</b></span>` : NMH(r.d, r.t);
  function handName(){ const R = S.R, H = handOf("H"), full = fullH(H), N = R.P.map((p, i) => { const r = full ? readP(H, R.X, p.a, p.b) : { d:p.d, t:p.t }; return `<div class="nmL">${R.P.length > 1 ? `<small class="nmP">${cap(PN5[i])} part</small>` : ""}${nameP(r)}</div>`; }); return `<div><small class="nmP">${full ? "Your graph is" : "This graph is"}</small>${N.join("")}</div>`; }
  const GOALS = [[1, 1], [1, 0], [1, -1], [-1, 1], [-1, 0], [-1, -1]];
  function freeCardH(){
    const L = needLive(), H = handOf("free"), full = fullH(H), r = full ? readP(H, S.R.X, 0, S.R.X) : null, g = L.goal, one = r && !r.mixed && !r.two && r.d, hit = one && g && r.d === g[0] && r.t === g[1];
    return (g ? `<div class="vHead">Draw one that is</div><div class="nmBig">${NMH(g[0], g[1])}</div>` : `<div class="vHead">${full ? "Yours is" : "Draw a graph"}</div>`) + (r ? r.mixed ? vsay("It goes up and down. Give each part its own name.") : r.d === 0 ? vsay("It stays the same.") : r.two ? vsay("It bends one way and then the other: it has two parts.") : g ? vsay(hit ? "That’s it." : `Yours is ${NMH(r.d, r.t)}.`, hit ? "good" : "") : `<div class="nmBig">${NMH(r.d, r.t)}</div>` : "") + (g ? "" : six(one ? r.d : 9, one ? r.t : 9)) + `<div class="ovBtns">${chip("goal", 1, g ? "Another name" : "Give me a name", " go")}${chip("clear", 1, "Clear", "", !H.some(v => v != null))}</div>`;
  }

  /* =====================================================================
     EXPLORE, AND THE HANDS ON THE BOARD
     ===================================================================== */
  const inF = (p, F) => F && p[0] > F.x - G.u * 1.2 && p[0] < F.R + G.u * 1.6 && p[1] > F.y - G.u * 1.2 && p[1] < F.B + G.u * 3;
  function setE(y){ const L = needLive(), C = S.R.C, s = mSt(), m = snp((clamp(y, 0, C.Y) - L.c1) / C.X, s), e = r6(L.c1 + m * C.X); if(e >= -1e-9 && e <= C.Y + 1e-9) L.e1 = Math.max(0, e); }
  function setC1(y){ const L = needLive(), C = S.R.C, s = mSt(), m = (L.e1 - L.c1) / C.X, c = clamp(snp(y, cSt()), 0, r6(Math.floor(C.Y / cSt() + 1e-9) * cSt())); let e = r6(c + m * C.X); if(e < 0 || e > C.Y){ const z = (clamp(e, 0, C.Y) - c) / C.X; e = r6(c + Math.trunc(z / s + (z > 0 ? 1e-9 : -1e-9)) * s * C.X); } L.c1 = c; L.e1 = Math.max(0, e); }
  function setBend(y){ const L = needLive(), m = clamp((y - L.a) / (L.b - L.a), .05, .95), v = clamp(2 * Math.log(1 / m - 1), -5.5, 5.5); L.bL = Math.abs(v) < .3 ? 0 : v; }
  const vSt = () => { const C = S.R.C; return C.dx === 10 ? 5 : 1; }, setV = v => { const L = needLive(), C = S.R.C; L.v = clamp(snp(v, vSt()), C.x0, r6(C.X - C.dx)); };
  /* drawing: one height for each place across, so it is always a graph */
  function inkTo(p){
    const D = S.drag, F = G.F, H = handOf(curId() === "live" ? "free" : "H"), X = S.R.X, q = [clamp(F.ix(p[0]) / X * HN, 0, HN), clamp(F.iy(p[1]), 0, 1)], o = D.last || q, a = Math.min(o[0], q[0]), b = Math.max(o[0], q[0]);
    for(let i = Math.ceil(a - .001); i <= Math.floor(b + .001); i++) H[i] = Math.abs(q[0] - o[0]) < 1e-9 ? q[1] : lerp(o[1], q[1], (i - o[0]) / (q[0] - o[0])); D.last = q;
  }
  function inkEnd(){
    const H = handOf(curId() === "live" ? "free" : "H"), n = H.filter(v => v != null).length; if(!n) return; const a = H.findIndex(v => v != null), b = HN - H.slice().reverse().findIndex(v => v != null);
    /* the ends that were nearly reached carry on the way they were going, and small gaps are filled in */
    const g = 12, on = (i, s, n) => { if(b - a < g * 2) return H[i]; const m = (H[i + s * g] - H[i]) / g; return clamp(H[i] - m * n, 0, 1); }, A = [], Z = []; if(a <= HN * .06) for(let i = 0; i < a; i++) A[i] = on(a, 1, a - i); if(b >= HN * .94) for(let i = b + 1; i <= HN; i++) Z[i] = on(b, -1, i - b); A.forEach((v, i) => H[i] = v); Z.forEach((v, i) => H[i] = v);
    let i = 0; while(i <= HN){ if(H[i] != null){ i++; continue; } let j = i; while(j <= HN && H[j] == null) j++; if(i > 0 && j <= HN && j - i <= HN * .08) for(let k = i; k < j; k++) H[k] = lerp(H[i - 1], H[j], (k - i + 1) / (j - i + 1)); i = j; }
    /* a wobble in the hand is smoothed; the two ends stay where they are */
    for(let r = 0; r < 3; r++){ const c = H.slice(); for(let k = 0; k <= HN; k++){ if(c[k] == null) continue; let s = 0, m = 0; const w = Math.min(4, k, HN - k); for(let j = -w; j <= w; j++) if(c[k + j] != null){ s += c[k + j]; m++; } H[k] = s / m; } }
    REST.clear(); workFit = ""; topSig = "";
  }
  function handDown(p){
    if(!liveOn()) return false; const F = G.F, q = S.q, L = needLive(), h = hitHandle(p); if(!inF(p, F)) return false; S.run = null;
    if(q.tab === 5){ if(p[0] < F.x - G.u * 1.2 || p[1] > F.B + G.u * 1.4) return false; HAND.done = false; S.drag = { ink:true }; inkTo(p); return true; }
    if(q.tab === 1){ const a = h ? h.k : p[0] < F.x + F.w * .3 ? "hc" : "he", y = a === "hc" ? L.c1 : L.e1; S.drag = { k:a, d:h ? p[1] - F.Y(y) : 0 }; if(!h) handMove(p); return true; }
    if(q.tab === 2 && h && h.k === "hb" && p[1] < F.B){ S.drag = { k:"hb", d:p[1] - h.y }; return true; }
    const x0 = q.tab === 2 ? L.x : q.tab === 3 ? L.t : L.v, near = Math.abs(p[0] - F.X(x0)) < 34; S.drag = { k:"x", d:near ? p[0] - F.X(x0) : 0 }; if(!near) handMove(p); return true;
  }
  function handMove(p){
    const D = S.drag, F = G.F, L = needLive(); if(!D || !F) return; if(D.ink){ inkTo(p); return; }
    if(D.k === "hc"){ setC1(F.iy(p[1] - D.d)); return; } if(D.k === "he"){ setE(F.iy(p[1] - D.d)); return; } if(D.k === "hb"){ setBend(F.iy(p[1] - D.d)); return; }
    const x = F.ix(p[0] - D.d); if(S.q.tab === 2) L.x = clamp(r6(Math.round(x / (S.R.X / 200)) * (S.R.X / 200)), 0, S.R.X); else if(S.q.tab === 3) L.t = clamp(x, 0, S.R.T); else setV(x);
  }
  function handUp(){ if(S.drag && S.drag.ink) inkEnd(); }
  const handOver = p => liveOn() && inF(p, G.F) ? S.q.tab === 5 ? "cross" : "grab" : "";
  const rs0 = runStep;
  runStep = dt => { if(!(S.run && S.run.play)) return rs0(dt); const L = needLive(), T = S.R.T; L.t = Math.min(T, L.t + dt / 9000 * T); return L.t < T; };
  function onAct(act, v){
    if(!liveOn()) return; const L = needLive(), R = S.R, C = R.C;
    if(act === "back1"){ goLive({ c1:C.c, e1:r6(C.c + C.m * C.X) }, 600); return; }
    if(act === "six"){ const [d, t] = v.split(",").map(Number), lo = Math.min(L.a, L.b), hi = Math.max(L.a, L.b); goLive({ a:d > 0 ? lo : hi, b:d > 0 ? hi : lo, bL:t * 2.6 }, 800); return; }
    if(act === "play"){ if(S.run && S.run.play){ S.run = null; draw(); return; } if(L.t >= R.T) L.t = 0; S.run = { play:true }; wake(); return; }
    if(act === "inv" || act === "dir"){ goLive({ m:act === "dir" ? 1 : 0 }, 700); return; }
    if(act === "check"){ HAND.done = true; topSig = ""; draw(); return; }
    if(act === "clear"){ handOf().length; const w = curId() === "live" ? "free" : "H"; HAND[w] = Array(HN + 1).fill(null); HAND.done = false; REST.clear(); workFit = ""; draw(); return; }
    if(act === "show5"){ HAND.show = !HAND.show; draw(); return; }
    if(act === "goal"){ const old = L.goal; let g = old; while(g === old) g = pick(GOALS); L.goal = g; HAND.free = Array(HN + 1).fill(null); draw(); return; }
    draw();
  }
  function dynText(){ return null; }
  function liveKey(e){
    if(!liveOn()) return false; const d = e.key === "ArrowUp" ? 1 : e.key === "ArrowDown" ? -1 : 0; if(!d) return false; const L = needLive(), t = S.q.tab, R = S.R, C = R.C; S.run = null;
    if(t === 1){ const e1 = r6(L.e1 + d * mSt() * C.X); if(e1 >= -1e-9 && e1 <= C.Y + 1e-9) L.e1 = Math.max(0, e1); } else if(t === 2){ const v = clamp(L.bL * Math.sign(L.b - L.a) - d * .4, -5.5, 5.5) * Math.sign(L.b - L.a); L.bL = Math.abs(v) < .3 ? (Math.abs(L.bL) < .05 ? Math.sign(v) * .4 : 0) : v; } else if(t === 3) L.t = clamp(L.t + d * R.T / 60, 0, R.T); else if(t === 4) setV(L.v + d * vSt()); else return false;
    draw(); return true;
  }

  /* ---------------- the question card ---------------- */
  const lvlH = () => `<span class="lvlRow">Level <span class="lvls" role="group" aria-label="Level">${Object.keys(LVN).map(l => `<button type="button" data-lvl="${l}" aria-pressed="${LVL() === l}">${LVN[l]}</button>`).join("")}</span></span>`;
  $("qVeil").addEventListener("click", e => { const b = e.target.closest("[data-lvl]"); if(!b) return; S.set.lvl = b.dataset.lvl; S.set["c" + S.set.tab] = "mix"; delete urlKeep.lvl; delete urlKeep["c" + S.set.tab]; save(); $("lvlSel").value = S.set.lvl; paintRows(S.set.tab); newQ(); });
  function cardParts(){
    const q = S.q, R = S.R, C = R.C, fig = (w, h) => cardFig(w || 460, h || 232, 13), o = { t:C.t, s:C.s };
    if(q.tab === 1) return Object.assign(o, { slot:C.say, fig:fig(), note:`What will the graph look like?` + lvlH() });
    if(q.tab === 2) return Object.assign(o, { slot:C.say, fig:fig(), note:(C.note ? C.note + " " : "") + (C.own ? "How is it changing?" : "What will the graph look like?") + lvlH() });
    if(q.tab === 3) return Object.assign(o, { slot:C.say, fig:fig(460, 240), note:"What does each part of the graph say?" + lvlH() });
    if(q.tab === 4) return Object.assign(o, { slot:`${C.say} ${C.vq}`, fig:voteFig(C), note:"Vote before you work anything out." + lvlH() });
    return Object.assign(o, { slot:C.w, fig:"", note:"What does the graph look like? Try it on paper first." + lvlH() });
  }
  function voteFig(C){ const b = (p, c) => `<div style="flex:1;border:2px solid ${c};border-radius:16px;padding:.5em .4em;font-weight:900;font-size:clamp(1rem,2vw,1.3rem);line-height:1.3;color:var(--ink)">${vs(p[0])} <span style="color:${c}">→</span> ${vs(p[1])}<small style="display:block;font-weight:800;font-size:.68em;color:var(--muted)">${C.xu}</small></div>`; return `<div style="display:flex;gap:12px;width:min(420px,96%);margin:16px auto 0;text-align:center">${b(C.P[0], COL.teal)}${b(C.P[1], COL.times)}</div>`; }
  return {
      reset(){ lastSvg = ""; REST.clear(); HOLD.clear(); },
      get $(){ return $; },
      get CARD5(){ return CARD5; },
      get CC(){ return CC; },
      get CO(){ return CO; },
      get CODE(){ return CODE; },
      get COL(){ return COL; },
      get CON(){ return CON; },
      get CP(){ return CP; },
      get CS(){ return CS; },
      get CT(){ return CT; },
      get CTD(){ return CTD; },
      get DEC_EXACT(){ return DEC_EXACT; },
      get DEFQ(){ return DEFQ; },
      get DRAW(){ return DRAW; },
      get DW(){ return DW; },
      get DW3(){ return DW3; },
      get EQ(){ return EQ; },
      get EXPO(){ return EXPO; },
      get FIRST(){ return FIRST; },
      get FONTS(){ return FONTS; },
      get FR(){ return FR; },
      get G(){ return G; },
      get GOALS(){ return GOALS; },
      get GR(){ return GR; },
      get HAND(){ return HAND; },
      get HIDE(){ return HIDE; },
      get HMS(){ return HMS; },
      get HN(){ return HN; },
      get HOLD(){ return HOLD; },
      get IDX(){ return IDX; },
      get INV(){ return INV; },
      get KW(){ return KW; },
      get LISTS(){ return LISTS; },
      get LM(){ return LM; },
      get LV(){ return LV; },
      get LVL(){ return LVL; },
      get LVN(){ return LVN; },
      get MC(){ return MC; },
      get MINUS(){ return MINUS; },
      get NAMEW(){ return NAMEW; },
      get NB(){ return NB; },
      get NBS(){ return NBS; },
      get NICE(){ return NICE; },
      get NM(){ return NM; },
      get NMH(){ return NMH; },
      get NUM(){ return NUM; },
      get O(){ return O; },
      get OVS(){ return OVS; },
      get PLACE(){ return PLACE; },
      get PN(){ return PN; },
      get PN5(){ return PN5; },
      get PT(){ return PT; },
      get PU(){ return PU; },
      get RAD(){ return RAD; },
      get REST(){ return REST; },
      get REVEAL(){ return REVEAL; },
      get RV(){ return RV; },
      get RW(){ return RW; },
      get S(){ return S; },
      get SENT(){ return SENT; },
      get SET0(){ return SET0; },
      get SIXT(){ return SIXT; },
      get SQ(){ return SQ; },
      get ST(){ return ST; },
      get STEPL(){ return STEPL; },
      get STORE(){ return STORE; },
      get STP(){ return STP; },
      get TABS(){ return TABS; },
      get TAG(){ return TAG; },
      get THIN(){ return THIN; },
      get TRIP(){ return TRIP; },
      get TW(){ return TW; },
      get VAR(){ return VAR; },
      get VF(){ return VF; },
      get WAYT(){ return WAYT; },
      get WL(){ return WL; },
      get abY(){ return abY; },
      get aboutO(){ return aboutO; },
      get absR(){ return absR; },
      get alongF(){ return alongF; },
      get asDec(){ return asDec; },
      get askP(){ return askP; },
      get atRest(){ return atRest; },
      get atS(){ return atS; },
      get axesS(){ return axesS; },
      get barsS(){ return barsS; },
      get bendCard(){ return bendCard; },
      get blend(){ return blend; },
      get boxAt(){ return boxAt; },
      get boxOf(){ return boxOf; },
      get buildSteps(){ return buildSteps; },
      get cSt(){ return cSt; },
      get cand(){ return cand; },
      get cap(){ return cap; },
      get carA(){ return carA; },
      get cardFig(){ return cardFig; },
      get cardGraph(){ return cardGraph; },
      get cardParts(){ return cardParts; },
      get cardWrap(){ return cardWrap; },
      get chip(){ return chip; },
      get chips(){ return chips; },
      get chipsOf(){ return chipsOf; },
      get clamp(){ return clamp; },
      get cmpT(){ return cmpT; },
      get conCard(){ return conCard; },
      get ctxOf(){ return ctxOf; },
      get curId(){ return curId; },
      get curveS(){ return curveS; },
      get dSeg(){ return dSeg; },
      get dashA(){ return dashA; },
      get decE(){ return decE; },
      get decS(){ return decS; },
      get declutter(){ return declutter; },
      get derive(){ return derive; },
      get dialCard(){ return dialCard; },
      get dialH(){ return dialH; },
      get dialSvg(){ return dialSvg; },
      get difs(){ return difs; },
      get dist(){ return dist; },
      get doneS(){ return doneS; },
      get dotS(){ return dotS; },
      get draw(){ return draw; },
      get dynText(){ return dynText; },
      get ease(){ return ease; },
      get easeOf(){ return easeOf; },
      get eqP(){ return eqP; },
      get esc(){ return esc; },
      get everyT(){ return everyT; },
      get exT(){ return exT; },
      get exact(){ return exact; },
      get f1(){ return f1; },
      get farW(){ return farW; },
      get frame(){ return frame; },
      get frameG(){ return frameG; },
      get freeCard(){ return freeCard; },
      get freeCardH(){ return freeCardH; },
      get fullH(){ return fullH; },
      get gBtn(){ return gBtn; },
      get gcd(){ return gcd; },
      get graphS(){ return graphS; },
      get grows(){ return grows; },
      get hAt(){ return hAt; },
      get handCard(){ return handCard; },
      get handCardH(){ return handCardH; },
      get handCurve(){ return handCurve; },
      get handDown(){ return handDown; },
      get handMove(){ return handMove; },
      get handName(){ return handName; },
      get handOf(){ return handOf; },
      get handOver(){ return handOver; },
      get handUp(){ return handUp; },
      get hdlS(){ return hdlS; },
      get heads(){ return heads; },
      get hex3(){ return hex3; },
      get hitB(){ return hitB; },
      get idAt(){ return idAt; },
      get inF(){ return inF; },
      get inkEnd(){ return inkEnd; },
      get inkTo(){ return inkTo; },
      get inp(){ return inp; },
      get isHex(){ return isHex; },
      get isInt(){ return isInt; },
      get isS(){ return isS; },
      get judge(){ return judge; },
      get kindD(){ return kindD; },
      get kindP(){ return kindP; },
      get lastIds(){ return lastIds; },
      get lastStep(){ return lastStep; },
      get lastSvg(){ return lastSvg; },
      get layoutBoard(){ return layoutBoard; },
      get leftM(){ return leftM; },
      get lerp(){ return lerp; },
      get lerp2(){ return lerp2; },
      get levelS(){ return levelS; },
      get linS(){ return linS; },
      get listAnd(){ return listAnd; },
      get listD(){ return listD; },
      get live0(){ return live0; },
      get liveKey(){ return liveKey; },
      get liveOn(){ return liveOn; },
      get lnS(){ return lnS; },
      get lvlH(){ return lvlH; },
      get lw(){ return lw; },
      get mSt(){ return mSt; },
      get makeQ(){ return makeQ; },
      get mark(){ return mark; },
      get markS(){ return markS; },
      get met(){ return met; },
      get miniGraph(){ return miniGraph; },
      get mixC(){ return mixC; },
      get mixF(){ return mixF; },
      get mixV(){ return mixV; },
      get mixW(){ return mixW; },
      get money(){ return money; },
      get moreCard(){ return moreCard; },
      get mostOf(){ return mostOf; },
      get nameL(){ return nameL; },
      get nameOpts(){ return nameOpts; },
      get nameP(){ return nameP; },
      get needLive(){ return needLive; },
      get neg(){ return neg; },
      get niceN(){ return niceN; },
      get numV(){ return numV; },
      get okQ(){ return okQ; },
      get onAct(){ return onAct; },
      get onLine(){ return onLine; },
      get onLv(){ return onLv; },
      get onStepDone(){ return onStepDone; },
      get onVote(){ return onVote; },
      get oneText(){ return oneText; },
      get outcomeOf(){ return outcomeOf; },
      get ovFor(){ return ovFor; },
      get per(){ return per; },
      get pgS(){ return pgS; },
      get pick(){ return pick; },
      get pillS(){ return pillS; },
      get plS(){ return plS; },
      get plain(){ return plain; },
      get plotAt(){ return plotAt; },
      get plotF(){ return plotF; },
      get qSig(){ return qSig; },
      get r6(){ return r6; },
      get rat(){ return rat; },
      get ratH(){ return ratH; },
      get ratT(){ return ratT; },
      get rawS(){ return rawS; },
      get readP(){ return readP; },
      get recTable(){ return recTable; },
      get reduceMotion(){ return reduceMotion; },
      get renderBoard(){ return renderBoard; },
      get renderOverlay(){ return renderOverlay; },
      get renderSprite(){ return renderSprite; },
      get resFor(){ return resFor; },
      get rightA(){ return rightA; },
      get rnd(){ return rnd; },
      get roadS(){ return roadS; },
      get rs0(){ return rs0; },
      get runStep(){ return runStep; },
      get rv(){ return rv; },
      get sameW(){ return sameW; },
      get save(){ return save; },
      get saveT(){ return saveT; },
      get sayIt(){ return sayIt; },
      get scCon(){ return scCon; },
      get scDraw(){ return scDraw; },
      get scMore(){ return scMore; },
      get scTrip(){ return scTrip; },
      get scVar(){ return scVar; },
      get sceneAt(){ return sceneAt; },
      get sceneRaw(){ return sceneRaw; },
      get seg(){ return seg; },
      get setBend(){ return setBend; },
      get setC1(){ return setC1; },
      get setChips(){ return setChips; },
      get setE(){ return setE; },
      get setTab(){ return setTab; },
      get setV(){ return setV; },
      get sgn(){ return sgn; },
      get shufBy(){ return shufBy; },
      get shuffle(){ return shuffle; },
      get sideW(){ return sideW; },
      get signed(){ return signed; },
      get six(){ return six; },
      get sixG(){ return sixG; },
      get smooth(){ return smooth; },
      get snp(){ return snp; },
      get st(){ return st; },
      get stag(){ return stag; },
      get stepFor(){ return stepFor; },
      get stepMax(){ return stepMax; },
      get stepN(){ return stepN; },
      get stepS(){ return stepS; },
      get stepr(){ return stepr; },
      get stepsCon(){ return stepsCon; },
      get stepsDraw(){ return stepsDraw; },
      get stepsFor(){ return stepsFor; },
      get stepsMore(){ return stepsMore; },
      get stepsTrip(){ return stepsTrip; },
      get stepsVar(){ return stepsVar; },
      get stopLive(){ return stopLive; },
      get tOf(){ return tOf; },
      get tabV(){ return tabV; },
      get tabX(){ return tabX; },
      get tableR(){ return tableR; },
      get thW(){ return thW; },
      get thinN(){ return thinN; },
      get thingS(){ return thingS; },
      get thingSvg(){ return thingSvg; },
      get ticks(){ return ticks; },
      get tile(){ return tile; },
      get tiles(){ return tiles; },
      get tipOf(){ return tipOf; },
      get tog(){ return tog; },
      get told(){ return told; },
      get topHs(){ return topHs; },
      get topRes(){ return topRes; },
      get topSig(){ return topSig; },
      get tripCard(){ return tripCard; },
      get tsp(){ return tsp; },
      get txS(){ return txS; },
      get txW(){ return txW; },
      get uni(){ return uni; },
      get unit2(){ return unit2; },
      get vSt(){ return vSt; },
      get val(){ return val; },
      get vehS(){ return vehS; },
      get verdict(){ return verdict; },
      get voteFig(){ return voteFig; },
      get vs(){ return vs; },
      get vsay(){ return vsay; },
      get wake(){ return wake; },
      get wave(){ return wave; },
      get wide(){ return wide; },
      get winT(){ return winT; },
      get xT(){ return xT; },
      get xW(){ return xW; },
      get yT(){ return yT; },
      get ynumS(){ return ynumS; },
      get zoeF(){ return zoeF; }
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
const SG = ENG.sg, OL = ENG.ol, HC = ENG.hc;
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
  } catch(e){ if(window.__ROC_DEBUG__) console.error(e); out = ""; }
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
const UNIT_RE = /\s*(?:km\/h|m\/s|m each (?:second|minute)|km an hour|metres? (?:per|each) (?:second|minute)|°\s*[CF]|%|cm|mm|km|kL|mL|kJ|MB|kg|m|L|g|s|h|c|V|volts?|metres?|centimetres?|kilometres?|litres?|grams?|L|people|units?|miles?|inch(?:es)?|feet|foot|pounds?|lb|hectares?|ha|acres?|cups?|hands?|tablespoons?|(?:US )?gallons?|psi|kPa|knots?|kelvins?|(?:New Zealand |Singapore |Fijian |US |Australian )?dollars?|euros?|(?:British )?pounds?|(?:Japanese )?yen|(?:Chinese )?yuan|(?:Thai )?baht|(?:Indian )?rupees?|squares?|blocks?|seconds?|minutes?|mins?|hours?|hrs?|days?|weeks?|nights?|pages?|times|cents?|dollars?)\.?$/i;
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
const PARSE_MSG = { empty:"Type your answer first.", num:"Type a number, like 12, −3, 2/3 or 0.5.", zero:"You can’t divide by 0.", vals:"Fill in every box first.", cf:"Choose for every one, then check.", eqn:"Type an equation, like y = 2x + 1.", pad:"Drag something on the graph first." };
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
    view:o.view || "", key:o.key || "", same:o.same == null ? !!(o.mq && o.pic) : !!o.same, after:!!o.after, picB:o.picB || null, open:o.open || null, sideBy:!!o.sideBy, paper:o.paper || null, calc:!!o.calc };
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
   RATES OF CHANGE — the stories, and the pictures: a graph with its
   steps, a trip with lettered parts, a container that fills. The stories
   are the teaching tool's own (HC.VAR, HC.CON) with more of the same kind
   added to its lists, so that its board can show any of them.
   A kind is [d, t]: d up (1) or down (−1); t the steps get bigger (1),
   get smaller (−1), or stay the same (0).
   ===================================================================== */
const DNR = { 1:"increasing", "-1":"decreasing" }, RNR = { 1:"an increasing rate", "-1":"a decreasing rate", 0:"a constant rate" };
const nmR = (d, t) => `${DNR[d]} at ${RNR[t]}`, nmRB = (d, t) => `<b>${nmR(d, t)}</b>`, stR = t => t > 0 ? "get bigger" : t < 0 ? "get smaller" : "stay the same", upR = d => d > 0 ? "up" : "down";
const KINDS = [[1, 1], [1, -1], [-1, 1], [-1, -1]], CONK = [[1, 0], [-1, 0]], sameK = (a, b) => a[0] === b[0] && a[1] === b[1];
const NBR = "\u00a0", ORA = "#c2410c", TEA = "#0f766e", PURR = "#6d28d9", BLUR = "#1d4ed8", INKR = "#334155", GRNR = "#15803d";
/* a value with its unit */
const valR = (C, v) => C.$ ? money(v) : C.k === true ? `$${vs(v)}${NBR}000` : vs(v, 3) + (C.u ? (C.u === "%" ? "" : NBR) + C.u : "");
const xwR = (C, x) => `${vs(x)}${NBR}${C.xs || (x === 1 ? C.x1 : C.xn)}`, everyR = C => C.dx === 1 ? `every ${C.x1}` : `every ${xwR(C, C.dx)}`;
const listR = D => D.map(v => vs(Math.abs(v), 2)).join(", ");

/* ---------- more stories that change at a rate that isn't constant ----------
   each one makes itself with friendly numbers. fam its name (one story once on a paper) · mean [what its name means, two that are wrong] · opp the other side of the same story */
const HALF4 = n => [n, n / 2, n / 4, n / 8, n / 16];
const MORE_V = [
  { fam:"savemore", K:[1, 1], mk:() => { const a = pick([2, 4, 5, 10]); return { say:`Ruby saves $${a} in the first week, $${2 * a} in the second week, $${3 * a} in the third week, and so on.`, t:"Saving more each week", th:"coins", xn:"weeks", x1:"week", dx:1, ys:[0, 1, 3, 6, 10, 15].map(v => v * a), $:true, it:"her total", ax:"Total ($)", mean:["She saves more each week than the week before", "She saves the same amount every week", "She saves less each week than the week before"] }; } },
  { fam:"ramp", K:[1, 1], mk:() => { const a = pick([4, 5, 10, 20]); return { say:"A ball rolls down a long ramp. Someone measures how far it has gone every second.", t:"Down a ramp", xn:"seconds", x1:"second", dx:1, ys:[0, 1, 4, 9, 16, 25].map(v => v * a), sq:x => a * x * x, u:"cm", it:"the distance", ax:"Distance (cm)", mean:["It goes further every second than the second before", "It goes the same distance every second", "It goes less far every second"] }; } },
  { fam:"germs", K:[1, 1], mk:() => { const c = pick([5, 10, 20, 25]); return { say:`There are ${c} bacteria in a dish. Every hour, the number doubles.`, t:"Bacteria", xn:"hours", x1:"hour", dx:1, ys:[1, 2, 4, 8, 16].map(v => v * c), sq:x => c * Math.pow(2, x), u:"", it:"the number of bacteria", ax:"Number of bacteria", mean:["More new bacteria appear every hour than the hour before", "The same number of new bacteria appear every hour", "Fewer new bacteria appear every hour"] }; } },
  { fam:"rocket", K:[1, 1], mk:() => ({ say:"A rocket lifts off. Its height is measured every second.", t:"Lift-off", xn:"seconds", x1:"second", dx:1, ys:[0, 5, 20, 45, 80, 125], sq:x => 5 * x * x, u:"m", it:"its height", ax:"Height (m)", mean:["It rises further every second than the second before", "It rises the same distance every second", "It rises less far every second"] }) },
  { fam:"brake", K:[1, -1], mk:() => { const a = pick([1, 2, 3]); return { say:"A driver brakes, and the car comes to a stop. The graph shows how far it goes while it is stopping.", t:"Braking", xn:"seconds", x1:"second", dx:1, ys:[0, 7, 12, 15, 16].map(v => v * a), sq:x => a * (8 * x - x * x), u:"m", it:"the distance", ax:"Distance (m)", mean:["It goes less far every second than the second before", "It goes further every second than the second before", "It goes backwards"] }; } },
  { fam:"typing", K:[1, -1], mk:() => { const s = pick([10, 12, 15]), D = pick([[8, 6, 4, 2], [9, 6, 3, 1], [10, 6, 4, 2]]); return { say:"Tom is learning to type. Every week, he counts how many words he can type in a minute.", t:"Learning to type", xn:"weeks", x1:"week", dx:1, ys:D.reduce((a, v) => a.concat(a[a.length - 1] + v), [s]), u:"", it:"his speed", ax:"Words a minute", mean:["He keeps getting faster, but by less each week", "He gets faster by more each week", "He gets slower each week"] }; } },
  { fam:"widen", K:[1, -1], mk:() => ({ say:"A steady tap fills a vase that gets wider and wider towards the top.", t:"A vase that gets wider", xn:"seconds", x1:"second", dx:5, ys:pick([[0, 9, 15, 19, 22], [0, 8, 13, 16, 18], [0, 6, 10, 13, 15]]), u:"cm", it:"the depth", ax:"Depth (cm)", mean:["It keeps filling, and the depth goes up by less each time", "It keeps filling, and the depth goes up by more each time", "Water is leaking out"] }) },
  { fam:"cliff", K:[-1, 1], mk:() => { const n = pick([3, 4, 5]), H = 5 * n * n; return { say:`A stone is dropped from a cliff that is ${H} m high.`, t:"Dropped from a cliff", xn:"seconds", x1:"second", dx:1, ys:Array.from({ length:n + 1 }, (_, i) => H - 5 * i * i), sq:x => H - 5 * x * x, u:"m", it:"its height", ax:"Height (m)", mean:["It falls faster and faster", "It falls more and more slowly", "It goes back up"] }; } },
  { fam:"pages", K:[-1, 1], mk:() => { const [N, a] = pick([[75, 5], [150, 10], [200, 10]]); return { say:`A book has ${N} pages. Ella reads ${a} pages on the first day, ${2 * a} on the second day, ${3 * a} on the third day, and so on.`, t:"Reading a book", xn:"days", x1:"day", dx:1, ys:[0, 1, 3, 6, 10, 15].map(v => N - v * a), u:"", it:"the number of pages left", ax:"Pages left", mean:["She reads more pages each day than the day before", "She reads the same number of pages every day", "She reads fewer pages each day than the day before"] }; } },
  { fam:"lolly", K:[-1, -1], mk:() => { const n = pick([48, 64, 80, 96]); return { say:`A jar has ${n} lollies in it. Every day, half of the lollies that are left get eaten.`, t:"A jar of lollies", xn:"days", x1:"day", dx:1, ys:HALF4(n), sq:x => n * Math.pow(.5, x), u:"", it:"the number of lollies left", ax:"Lollies left", mean:["Fewer lollies get eaten each day than the day before", "The same number of lollies get eaten every day", "More lollies get eaten each day than the day before"] }; } },
  { fam:"med", K:[-1, -1], mk:() => { const n = pick([40, 80, 160]); return { say:`A patient is given ${n} mg of a medicine. Every 4 hours, half of what is left in the body is used up.`, t:"Medicine", xn:"hours", x1:"hour", dx:4, ys:HALF4(n), sq:x => n * Math.pow(.5, x / 4), u:"mg", it:"the amount left", ax:"Amount left (mg)", mean:["It keeps going down, by less each time", "It keeps going down, by more each time", "It goes down, and then back up"] }; } },
  { fam:"pie", K:[-1, -1], mk:() => ({ say:"A hot pie is left on the bench. The room is at 20 °C.", t:"A hot pie", xn:"minutes", x1:"minute", dx:10, ys:pick([[80, 56, 42, 33, 28], [90, 62, 45, 35, 29]]), u:"°C", it:"its temperature", ax:"Temperature (°C)", mean:["It keeps cooling, more and more slowly", "It cools faster and faster", "It starts to warm up again"] }) }
];
/* the tool's own stories (not the ones in two parts), and the other side of a story */
const TOOL_V = HC ? HC.VAR.filter(z => !z.part && z.id !== "vase").map(z => { const D = HC.difs(z.ys), k = HC.kindD(D); return { fam:z.id, K:[k.d, k.t], tool:true, mk:() => z }; }) : [];
const ALL_V = MORE_V.concat(TOOL_V);
let nR = 0; const seenR = [];
/* the top of an axis for these numbers, and a step for its grid */
const topR = (m, n) => { const g = HC.niceN(m * 1.02, n || 8); return [r6(Math.ceil(m * 1.02 / g - 1e-9) * g), g]; };
function addV(z){ const C = z.mk(); if(C.id) return Object.assign(C, { K:z.K, fam:z.fam, tl:true }); C.id = `q${++nR}${z.fam}`; C.lv = ""; C.s = ""; C.verb = "change"; C.K = z.K; C.fam = z.fam; C.Y = topR(Math.max(...C.ys), 9)[0]; HC.VAR.push(C); return C; }
/* a story of this kind, one that hasn't just been used */
function storyR(K, ok){
  const L = ALL_V.filter(z => sameK(z.K, K) && (!ok || ok(z))), F1 = L.filter(z => !seenR.includes(z.fam)), z = pick(F1.length ? F1 : L.length ? L : ALL_V.filter(z => sameK(z.K, K)));
  seenR.push(z.fam); if(seenR.length > 7) seenR.shift(); return addV(z);
}
/* the four names in turn, so that a paper has all of them */
const bagR = {}; const turnR = (key, L) => { const B = bagR[key] = bagR[key] && bagR[key].length ? bagR[key] : shuffle(L); return B.pop(); };
const kindR = (key, con) => turnR(key, con ? KINDS.concat(CONK) : KINDS);

/* ---------- constant rates: the tool's own, and some more ---------- */
const MORE_C = [
  { fam:"plane", mk:() => ({ say:"A plane comes in to land. It is 900 m up, and it comes down by the same amount every minute.", t:"Coming in to land", xn:"minutes", x1:"minute", dx:1, X:6, u:"m", c:900, m:-150, it:"its height", ax:"Height (m)" }) },
  { fam:"walkC", mk:() => { const m = pick([60, 70, 80]); return { say:"Ana walks along a straight path from her front gate. She never speeds up or slows down.", t:"A steady walk", xn:"minutes", x1:"minute", dx:1, X:6, u:"m", c:0, m, it:"her distance from the gate", ax:"Distance (m)" }; } },
  { fam:"book", mk:() => { const m = pick([20, 30, 40]); return { say:`Sam has ${m * 7} pages left to read. He reads the same number every night.`, t:"A few pages a night", xn:"nights", x1:"night", dx:1, X:6, u:"pages", c:m * 7, m:-m, it:"the number of pages left", ax:"Pages left" }; } },
  { fam:"printer", mk:() => { const m = pick([15, 20, 25]); return { say:"A printer prints at the same rate all the time.", t:"Printing", xn:"minutes", x1:"minute", dx:1, X:6, u:"pages", c:0, m, it:"the number of pages", ax:"Pages printed" }; } },
  { fam:"pump", mk:() => { const c = pick([40, 50, 60]), m = pick([12, 15, 25]); return { say:`There is already some water in a tank. A pump adds more at the same rate all the time.`, t:"Filling a tank", xn:"minutes", x1:"minute", dx:2, X:10, u:"L", c, m, it:"the water in the tank", ax:"Water (L)" }; } },
  { fam:"drain", mk:() => { const m = pick([15, 20, 25]); return { say:"A pump empties a pool at the same rate all the time.", t:"Emptying a pool", xn:"hours", x1:"hour", dx:2, X:10, u:"kL", c:m * 12, m:-m, it:"the water in the pool", ax:"Water (kL)" }; } }
];
const ALL_C = MORE_C.concat(HC ? HC.CON.map(z => ({ fam:z.id, tool:true, mk:() => z })) : []);
function conR(ok){
  const L = ALL_C.map(z => [z, z.mk()]).filter(([z, C]) => !ok || ok(C, z)), F1 = L.filter(([z]) => !seenR.includes(z.fam)), [z, C] = pick(F1.length ? F1 : L); seenR.push(z.fam); if(seenR.length > 7) seenR.shift();
  C.fam = z.fam; if(!C.id){ C.id = `c${++nR}${z.fam}`; C.lv = ""; C.s = ""; C.Y = topR(Math.max(C.c, C.c + C.m * C.X), 9)[0]; HC.CON.push(C); } return C;
}

/* ---------- the tool's board for a story ---------- */
const hcQ = (mq, o) => Object.assign({ eng:"hc", mq }, o), tab2 = C => ({ tab:2, kind:"q", id:C.id, lvl:"a" }), tab1 = C => ({ tab:1, kind:"q", id:C.id, lvl:"b" });
/* Sweet and Mild: the steps are drawn. Medium: the graph alone, its steps on request. Spicy: after checking */
const boardV = (C, level, o) => { const s = early(level); return hcQ(tab2(C), Object.assign({ start:s ? "steps" : "draw", stop:"steps", view:"How Is It Changing?", pic:ePic("hc", tab2(C), s ? "steps" : "draw", { scn:{ skip:["lev", "lev0", "mk"] }, aria:s ? "The graph of the story, with its steps" : "The graph of the story" }), scn:{ skip:["lev", "lev0", "mk"] }, only2:["draw", "steps", "size", "name"] }, o || {})); };

/* the same for a constant rate. nums: the steps say how big they are */
const NOLAB = Array.from({ length:12 }, (_, i) => "st" + i), boardC = (C, level, nums, o) => { const s = early(level), scn = { skip:["lev", "lev0", "mk"].concat(nums ? [] : NOLAB) }; return hcQ(tab1(C), Object.assign({ start:s ? "step" : "draw", stop:"step", open:["step"], view:"How Is It Changing?", pic:ePic("hc", tab1(C), s ? "step" : "draw", { votes:{ step:"a" }, scn, aria:s ? "The graph of the story, a straight line, with its steps" : "The graph of the story, a straight line" }), scn, only2:["draw", "step", "row", "name"] }, o || {})); };

/* ---------- a graph with its steps, on a grid ---------- */
function plR(C, R, o){ const [Y, yg] = topR(Math.max(...R.ys), 8), nx = Math.round(R.X / C.dx), ny = Math.round(Y / yg); return Object.assign({ win:[0, R.X, 0, Y], xg:C.dx, yg, sq:clamp(330 / nx, 34, 74), sqy:clamp(214 / ny, 24, 44), fs:12.5, xt:C.xt || cap(C.xn), yt:C.ax, yf:C.$ ? money : null }, o || {}); }
const derR = C => HC.derive(C.ys ? tab2(C) : tab1(C));
/* the steps: across, then up or down (how "at"), or standing in a row on the axis ("row") */
const stepsR = (xs, ys, how, o) => ({ raw:g => { o = o || {}; let h = ""; const c = o.c || ORA, bw = clamp((g.X(xs[1]) - g.X(xs[0])) * .34, 6, 24);
  for(let i = 0; i < xs.length - 1; i++){ const a = ys[i], b = ys[i + 1], x0 = g.X(xs[i]), x1 = g.X(xs[i + 1]), D = Math.abs(b - a); if(D < 1e-9 && how === "row") continue;
    if(how === "row"){ const y0 = g.Y(0), y1 = g.Y(D); h += `<rect x="${f1q(x1 - bw)}" y="${f1q(y1)}" width="${f1q(bw)}" height="${f1q(Math.max(y0 - y1, 1))}" rx="2" fill="#fed7aa" fill-opacity=".85" stroke="${c}" stroke-width="1.6"/>`; if(o.lab) h += `<text x="${f1q(x1 - bw / 2)}" y="${f1q(y1 - 4)}" font-size="${g.f}" text-anchor="middle" class="halo ui" fill="${c}">${vs(D, 2)}</text>`; continue; }
    const ya = g.Y(a), yb = g.Y(b); h += `<path d="M${f1q(x0)} ${f1q(ya)}H${f1q(x1)}" stroke="${c}" stroke-width="1.6" stroke-dasharray="4 4" fill="none"/>`; if(D > 1e-9) h += `<path d="M${f1q(x1)} ${f1q(ya)}V${f1q(yb)}" stroke="${c}" stroke-width="4" fill="none"/>`;
    if(o.lab){ const m = (ya + yb) / 2 + g.f * .35; h += `<text x="${f1q(x1 + 5)}" y="${f1q(Math.abs(ya - yb) < g.f * 1.2 ? (b > a ? ya - 3 : ya - 3) : m)}" font-size="${g.f}" class="halo ui" fill="${c}">${b > a ? "+" : "−"}${vs(D, 2)}</text>`; } }
  return h; } });
const picR = (C, how, o) => { const R = derR(C), L = [{ fn:R.f, from:0, to:R.X, c:TEA, sw:3.2 }, { dots:R.xs.map((x, i) => [x, R.ys[i]]), c:TEA, r:4.2 }]; if(how) L.unshift(stepsR(R.xs, R.ys, how, { lab:true })); const g = plR(C, R, o); g.win = [0, r6(R.X + C.dx), g.win[2], g.win[3]]; g.sq = clamp(330 / Math.round(g.win[1] / C.dx), 34, 74); /* one more column, so that the last step has room for its number */ return gridF(Object.assign({ aria:`The graph of ${plainT(C.ax).toLowerCase()} against ${C.xn}` }, g), L); };
/* a table: along, then up; more: a row of steps */
const tabR = (C, xs, ys, o) => { const D = HC.difs(ys); return tabQ([[cap(C.xn)].concat(xs.map(x => vs(x))), [C.ax].concat(ys.map(y => vs(y, 3)))].concat(o && o.steps ? [["Step", ""].concat(D.map(v => (v > 0 ? "+" : "−") + vs(Math.abs(v), 2)))] : [])); };

const inQR = h => h.replace('class="tq"', 'class="tq inQ"');
/* ---------- small graphs to choose from, one for each kind ---------- */
const EXR = (a, b, L) => HC.EXPO(a, b, L), MGK = k => { const [d, t] = k, a = d > 0 ? .4 : 9.2, b = d > 0 ? 9.2 : .4, g = EXR(a, b, t * 3); return x => g(x / 10); };
const NMG = { "1,1":"A graph that goes up and gets steeper", "1,-1":"A graph that goes up and gets flatter", "1,0":"A straight line that goes up", "-1,1":"A graph that goes down and gets steeper", "-1,-1":"A graph that goes down and gets flatter", "-1,0":"A straight line that goes down" };
const mgR = k => GOPT(HC.miniGraph({ win:[10.6, 10], lines:[{ f:MGK(k), a:0, b:10, c:INKR }] }), NMG[k.join()]), mgF = (f, nm) => GOPT(HC.miniGraph({ win:[10.6, 10], lines:[{ f, a:0, b:10, c:INKR }] }), nm);
/* why a graph of kind k is wrong when the right one is a */
const whyK = (k, a, it) => k[0] !== a[0] ? `That one goes ${upR(k[0])}. ${cap(it)} goes ${upR(a[0])}.` : k[1] === 0 ? "That one is straight, so every step would be the same." : a[1] === 0 ? `That one gets ${k[1] > 0 ? "steeper" : "flatter"}. Here every step is the same.` : `That one gets ${k[1] > 0 ? "steeper" : "flatter"}, so its steps ${stR(k[1])}. Here they ${stR(a[1])}.`;

/* ---------- the two rows that make a name ---------- */
const rowWay = (d, it, lab) => rowKeep(lab || `${cap(it)} is`, d > 0 ? "u" : "d", [["u", "increasing", d > 0 ? null : "Read it from left to right."], ["d", "decreasing", d < 0 ? null : "Read it from left to right."]]);
function rowRate(d, t, it, D, lab){
  /* the usual mix-up: what gets bigger or smaller is the amount, not its steps. (The steps themselves are in the explanation that follows) */
  const say = "Look at how big each step is.", up = d > 0 ? `It is ${it} that gets bigger, not the steps.` : say, dn = d < 0 ? `It is ${it} that gets smaller, not the steps.` : say;
  return rowKeep(lab || "at", t > 0 ? "i" : t < 0 ? "s" : "c", [["i", "an increasing rate", t > 0 ? null : up], ["s", "a decreasing rate", t < 0 ? null : dn], ["c", "a constant rate", t === 0 ? null : say]]);
}

/* ---------- trips ----------
   parts [seconds, speed at the start, speed at the end, which way]. A part where the speed changes is a curve; every other part is straight */
const WHO = [["Mia", "she", "her", "home", "rides", "ride"], ["Leo", "he", "his", "home", "jogs", "jog"], ["Zara", "she", "her", "home", "rides", "ride"], ["Noah", "he", "his", "home", "rides", "ride"]];
const VEH = [["A bus", "it", "its", "the first stop", "drives", "drive"], ["A tram", "it", "its", "the depot", "goes", "go"], ["A train", "it", "its", "the station", "goes", "go"]];
/* the shapes of a trip, as [kind, way, slow]: f faster, s steady, d slowing down, w waiting */
const TSH = {
  a:[["f1", "s1", "d1"], ["s1", "d1", "w"], ["f1", "s1", "w"]],
  b:[["f1", "s1", "d1", "w"], ["f1", "d1", "w", "s-1"], ["s1", "d1", "w", "f1"]],
  c:[["f1", "s1", "d1", "w", "s-1"], ["s-1", "d-1", "w", "f1"], ["f1", "d1", "w", "f-1", "s-1"]],
  d:[["f1", "s1", "d1", "w", "f-1", "d-1"], ["f-1", "s-1", "d-1", "w", "f1"], ["f1", "s1", "D1", "o1", "d1"]]
};
function tripR(li, pickS){
  const sh = pickS || pick(TSH["abcd"[li]]), away = sh[0].endsWith("-1"), ped = Math.random() < .6 || away || sh.some(z => z.endsWith("-1")), W = pick(ped ? WHO : VEH), jog = W[4] === "jogs", V = ped ? jog ? 3 : pick([5, 6]) : pick([10, 15]), P = [];
  /* f and d: from 0 to V. If the part next to one of them isn't steady, it is still smooth where it can be */
  sh.forEach(z => { const k = z[0], d = z.endsWith("-1") ? -1 : 1, T = 20; if(k === "f") P.push([T, 0, V, d]); else if(k === "d") P.push([T, V, 0, d]); else if(k === "s") P.push([pick([20, 30]), V, V, d]); else if(k === "w") P.push([pick([10, 20]), 0, 0, 0]); else if(k === "D") P.push([T, V, V / 2, d]); else if(k === "o") P.push([30, V / 2, V / 2, d]); });
  /* the last part of a trip that slows down after a slower part starts from the slower speed */
  for(let i = 1; i < P.length; i++) if(sh[i][0] === "d" && sh[i - 1][0] === "o") P[i][1] = V / 2;
  const dd = p => p[3] * (p[1] + p[2]) / 2 * p[0]; let d0 = 0, z = 0, lo = 0; P.forEach(p => { z += dd(p); lo = Math.min(lo, z); }); if(lo < -1e-9) d0 = -lo + (away && Math.random() < .5 ? 0 : 0);
  let m = d0, q = d0; P.forEach(p => { q += dd(p); m = Math.max(m, q); }); const [Y0, yg] = topR(m, 7), Y = m > Y0 - yg * .9 ? r6(Y0 + yg) : Y0, X = P.reduce((a, p) => a + p[0], 0), C = { id:`t${++nR}`, lv:"", t:"", who:W[0], he:W[1], his:W[2], from:W[3], verb:W[4], vb:W[5], ped, d0, parts:P, sh, X, Y, yg, xg:10, ax:`Distance from ${W[3]} (m)`, say:"" };
  HC.TRIP.push(C); const R = HC.derive({ tab:3, id:C.id }); HC.TRIP.pop(); R.X = X; R.xg = 10; return R;
}
const KWR = { faster:"speeding up", slower:"slowing down", steady:"going at a steady speed", stop:"not moving" }, kpR = p => p.k === "stop" ? null : [p.dir, p.k === "faster" ? 1 : p.k === "slower" ? -1 : 0];
/* its graph: the parts have letters, and a dotted line where one part changes to the next. col: curved parts in purple (once it is checked) */
function tripPic(R, col, o){
  const C = R.C, X = R.X, pl = Object.assign({ win:[0, X, 0, C.Y], xg:10, yg:C.yg, xe:X > 100 ? 2 : 1, sq:clamp(420 / (X / 10), 26, 60), sqy:clamp(220 / (C.Y / C.yg), 24, 44), fs:12.5, xt:"Time (s)", yt:C.ax, aria:"A distance–time graph with lettered parts" }, o || {});
  const L = o && o.steps ? [stepsR(Array.from({ length:X / 10 + 1 }, (_, i) => i * 10), Array.from({ length:X / 10 + 1 }, (_, i) => r6(R.f(i * 10))), "at")] : []; L.push(...R.P.flatMap(p => { const cur = p.k === "faster" || p.k === "slower"; return [{ fn:R.f, from:p.t0, to:p.t1, c:col && cur ? PURR : TEA, sw:3.4 }]; }));
  L.push({ raw:g => R.P.map((p, i) => `${i ? `<path d="M${f1q(g.X(p.t0))} ${f1q(g.Y(0))}V${f1q(g.Y(C.Y))}" stroke="#94a3b8" stroke-width="1.6" stroke-dasharray="2 5" fill="none"/>` : ""}<text x="${f1q(g.X((p.t0 + p.t1) / 2))}" y="${f1q(g.Y(C.Y) + g.f * 1.35)}" font-size="${g.f + 3}" font-weight="800" text-anchor="middle" class="halo ui" fill="${BLUR}">${p.n}</text>`).join("") });
  L.push({ dots:R.P.map(p => [p.t0, p.d0]).concat([[R.T, R.end]]), c:INKR, r:3.4 });
  return gridF(pl, L);
}

/* ---------- containers that a steady tap fills ----------
   r the inside radius at each height (0 the bottom, 1 the top) · k its kind, or two kinds with where one changes to the other */
const JARS = {
  straight:{ nm:"a glass with straight sides", r:() => .62, k:[[1, 0]] },
  tall:{ nm:"a narrow glass with straight sides", r:() => .36, k:[[1, 0]] },
  cone:{ nm:"a jar that gets narrower towards the top", r:h => .94 - .72 * h, k:[[1, 1]] },
  wide:{ nm:"a glass that gets wider towards the top", r:h => .22 + .72 * h, k:[[1, -1]] },
  bottle:{ nm:"a bottle with straight sides and a narrow neck", r:h => h < .58 ? .6 : .6 - .44 * (1 - Math.cos((h - .58) / .5 * Math.PI)) / 2, k:[[1, 0], [1, 1]] },
  round:{ nm:"a round vase", r:h => .3 + .58 * Math.sin(Math.PI * clamp(h * .94 + .03, 0, 1)), k:[[1, -1], [1, 1]] },
  waist:{ nm:"a vase with a narrow middle", r:h => .86 - .56 * Math.sin(Math.PI * h), k:[[1, 1], [1, -1]] }
};
/* the depth as it fills: time from 0 to 1, depth from 0 to 1 */
function fillR(id){ const J = JARS[id]; if(J.f) return J.f; const n = 240, V = [0]; for(let i = 1; i <= n; i++){ const r = J.r((i - .5) / n); V.push(V[i - 1] + r * r / n); } const T = V[n]; J.f = t => { const v = clamp(t, 0, 1) * T; let i = 1; while(i < n && V[i] < v) i++; return (i - 1 + (v - V[i - 1]) / (V[i] - V[i - 1])) / n; }; return J.f; }
/* where it changes from one kind to the other, as a time */
const turnJ = id => { const J = JARS[id], h = id === "bottle" ? .58 : .5, f = fillR(id); let a = 0, b = 1; for(let i = 0; i < 40; i++){ const m = (a + b) / 2; f(m) < h ? a = m : b = m; } return a; };
function jarS(id, o){
  o = o || {}; const J = JARS[id], H = 118, W = 122, tp = 20, y = h => tp + H * (1 - h), x = r => W / 2 + r * 46, n = 36, P = Array.from({ length:n + 1 }, (_, i) => i / n), fl = o.fill == null ? .3 : o.fill;
  const side = (a, b) => P.filter(h => h >= a - 1e-9 && h <= b + 1e-9), q = (L, s) => L.map(h => `${f1q(x(s * J.r(h)))} ${f1q(y(h))}`).join("L"), wl = side(0, fl);
  return `<svg class="pcPic jarS" viewBox="0 0 ${W} ${H + tp + 8}" role="img" aria-label="${esc(cap(J.nm))}">${fl ? `<path d="M${q(wl, 1)}L${q(wl.slice().reverse(), -1)}Z" fill="#7cc4f0"/>` : ""}<path d="M${q(P.slice().reverse(), -1)}L${q(P, 1)}" fill="none" stroke="#475569" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"/><path d="M${W / 2 - 17} ${3}h13q6 0 6 7v5h-6v-4q0-2-3-2h-10z" fill="#94a3b8"/>${fl ? `<path d="M${W / 2 - 1} 15V${f1q(y(fl))}" stroke="#55b3ea" stroke-width="3"/>` : ""}</svg>`;
}
/* =====================================================================
   TWO MORE KINDS OF ANSWER
     ord    sentences to put in order: tap what happens in part A, then
            what happens in part B, and so on
     (pad)  a graph to draw from words: drag where it starts and where each
            part ends, then drag the middle of a part to bend it
   ===================================================================== */
/* L: one for each part of the graph, in order: { h the sentence, k:[d, t] or null for not moving }. more: sentences that are left over */
const LETR = "ABCDEFGH";
/* never in the right order to begin with */
const mixUp = L => { for(let t = 0; t < 30; t++){ const S = shuffle(L), P = S.filter(z => z.i >= 0); if(P.filter((z, j) => z.i === j).length < Math.min(2, P.length - 1) && S[0].i !== 0) return S; } return shuffle(L); };
const ORDQ = (o, L, more, spec) => itemOf(o, stepOf(o.cat, "ord", Object.assign({ n:L.length, list:mixUp(L.map((z, i) => Object.assign({ i }, z)).concat((more || []).map(z => Object.assign({ i:-1 }, z)))), at:{}, why:o.why, miss:() => "" }, spec || {})));
/* at: the letter each sentence has now. The next letter is the first one that is free */
const freeR = s => { const U = Object.values(s.at); for(let i = 0; i < s.n; i++) if(!U.includes(i)) return i; return -1; };
const ordMsg = s => { const f = freeR(s), x = s.list.length - s.n; return f < 0 ? x ? "One sentence is left over. Tap one again to take its letter away." : "Tap one again to take its letter away." : `Tap what happens in part <b>${LETR[f]}</b>.`; };
function ordHTML(it, s){
  const lock = isDone(s);
  return `<div class="ordQ${lock ? " done" : ""}">${s.list.map((z, j) => { const a = s.at[j], on = a != null, m = s.marks && s.marks[j] != null ? s.marks[j] ? " right" : " wrong" : "", L = lock && !s.last ? z.i >= 0 ? LETR[z.i] : "" : on ? LETR[a] : "", ok = lock && z.i >= 0 && !s.last ? " right" : "";
    return `<button type="button" class="ordB${on ? " on" : ""}${lock ? ok || m : m}" data-ord="${j}" aria-pressed="${on}"${lock ? " disabled" : ""} aria-label="${esc((L ? `Part ${L}. ` : "") + plainT(z.h))}"><span class="ordK">${L || "&nbsp;"}</span><span class="ordW">${NB(z.h)}</span></button>`; }).join("")}</div>` + (lock ? "" : `<div class="plotF ordF"><span id="ordM" aria-live="polite">${ordMsg(s)}</span><button type="button" class="plotX" id="ordX"${Object.keys(s.at).length ? "" : " disabled"}>Clear</button></div>`);
}
function bindOrd(s){
  const card = $("qCard"), B = () => card.querySelectorAll("[data-ord]");
  const re = () => { B().forEach(b => { const j = +b.dataset.ord, a = s.at[j], on = a != null; b.classList.toggle("on", on); b.classList.remove("right", "wrong"); b.setAttribute("aria-pressed", on); b.setAttribute("aria-label", (on ? `Part ${LETR[a]}. ` : "") + plainT(s.list[j].h)); b.querySelector(".ordK").innerHTML = on ? LETR[a] : "&nbsp;"; }); $("ordM").innerHTML = ordMsg(s); $("ordX").disabled = !Object.keys(s.at).length; s.marks = null; };
  B().forEach(b => b.addEventListener("click", () => { const j = b.dataset.ord; if(s.at[j] != null) delete s.at[j]; else { const f = freeR(s); if(f < 0) return; s.at[j] = f; } re(); }));
  $("ordX").addEventListener("click", () => { s.at = {}; re(); });
}
function markOrd(it, s){
  const f = freeR(s); if(f >= 0) return { invalid:Object.keys(s.at).length ? `Part ${LETR[f]} has no sentence yet.` : "Tap the sentences in the order they happen." };
  /* two sentences that say the same thing about their parts can change places */
  const P = Array.from({ length:s.n }, (_, i) => s.list.find(z => z.i === i)), same = (a, b) => a.h === b.h, ok = j => { const z = s.list[j], a = s.at[j]; return a == null ? null : z.i === a || same(z, P[a]); };
  const marks = s.list.map((z, j) => ok(j)), all = marks.every(m => m !== false); if(all) return { ok:true, marks };
  const bad = s.list.map((z, j) => j).filter(j => marks[j] === false).sort((a, b) => s.at[a] - s.at[b]), j = bad[0], a = s.at[j];
  return { ok:false, marks, fix:`Look at part ${LETR[a]} again. ${s.miss(a, s.list[j])} ${s.why()}` };
}

/* ---------- a graph to draw ----------
   D: { X, ts:[0, …, X] where the parts begin and end, k:[[d, t], …] what the words say about each part, y0:[a, b, words] where it may start,
        en:[a, b, words] where it has to end (only if the words say so), fix:true (the ends are given, only the bends are asked for), ans:{ y, L }, st:{ y, L } or null,
        steps:true (the steps show while you draw), n steps in a part, xt, yt, it, pn names of the parts, f0:{ a graph that is there already }, one:i only this part can be moved, xn numbers along the axis } */
const CVS = .05, bendL = f => { const L = 2 * Math.log(1 / clamp(f, .1, .9) - 1); return Math.abs(L) < .55 ? 0 : Math.round(L * 100) / 100; }, midF = L => 1 / (Math.exp(L / 2) + 1);
const partF = (D, st, i) => { const a = D.ts[i], b = D.ts[i + 1], g = EXR(st.y[i], st.y[i + 1], st.L[i]); return x => g(clamp((x - a) / (b - a), 0, 1)); };
const cvF = (D, st) => x => { let i = D.ts.findIndex((t, j) => j && x <= t + 1e-9) - 1; if(i < 0) i = D.k.length - 1; return partF(D, st, i)(x); };
const PARTW = n => n === 2 ? ["first", "second"] : n === 3 ? ["first", "middle", "last"] : ["first", "second", "third", "last"], STW = { 1:"its steps get bigger", "-1":"its steps get smaller", 0:"its steps stay the same" };
/* what the words say about one part: "goes up, and its steps get smaller" */
const sayK = ([d, t]) => d === 0 ? "stays flat" : `goes ${upR(d)}, and ${STW[t]}`, steepAt = ([d, t]) => t > 0 ? "steepest at the end" : t < 0 ? "steepest at the start" : "a straight line";
/* look at a drawing: what is wrong with it (the first two things), or a nudge when it isn't clear yet */
function judgeCv(D, st){
  const out = [], n = D.k.length, pw = i => n > 1 ? `the ${PARTW(n)[i]} part` : "", nud = []; const put = t => out.push(t);
  if(D.y0 && !D.fix && (D.one == null || D.one === 0)){ const v = st.y[0]; if(v < D.y0[0] - .026 || v > D.y0[1] + .026) put(`It should start ${D.y0[2]}.`); }
  D.k.forEach(([d, t], i) => {
    if(D.one != null && D.one !== i) return; const a = st.y[i], b = st.y[i + 1], L = st.L[i], df = b - a, dd = Math.abs(df) < .026 ? 0 : Math.sign(df), Yr = n > 1 ? `In ${pw(i)}, yours` : "Yours", wd = n > 1 ? "The words say that it" : `But ${D.it}`;
    if(d === 0){ if(dd === 0) return; if(Math.abs(df) < .076) nud.push(`${n > 1 ? cap(pw(i)) + " is" : "It is"} nearly flat. Make it level.`); else put(`${Yr} goes ${upR(dd)}. The words say that it stays the same, so it should be flat.`); return; }
    if(dd === 0){ put(`${Yr} is flat. ${wd} goes ${upR(d)}.`); return; } if(dd !== d){ put(`${Yr} goes ${upR(dd)}. ${wd} goes ${upR(d)}.`); return; }
    const tt = Math.sign(L);
    if(tt !== t){ if(t === 0 && Math.abs(L) < .9) nud.push(`${n > 1 ? cap(pw(i)) + " is" : "It is"} nearly straight. Make it straight.`); else put(tt === 0 ? `${Yr} is straight, so every step is the same. It should bend: ${STW[t]}.` : t === 0 ? `${Yr} bends. Its steps stay the same, so it should be straight.` : `${Yr} bends the other way: it is ${steepAt([d, tt])}. It should be ${steepAt([d, t])}, because ${STW[t]}.`); return; }
    if(Math.abs(df) < .176) nud.push(`${n > 1 ? cap(pw(i)) + " goes" : "It goes"} the right way. Make it go further ${upR(d)}, so that the graph is clear.`); else if(t !== 0 && Math.abs(L) < 1) nud.push(`${n > 1 ? cap(pw(i)) + " bends" : "It bends"} the right way. Bend it a little more, so that it is clear.`);
  });
  if(D.en && !D.fix && (D.one == null || D.one === n - 1)){ const v = st.y[n]; if(v < D.en[0] - .026 || v > D.en[1] + .026) put(D.en[2]); }
  return out.length ? out.slice(0, 2).join(" ") : nud.length ? { nudge:nud[0] } : true;
}
/* the steps of a drawing, standing on the axis */
const cvSteps = (D, st, c, only) => ({ raw:g => { let h = ""; const n = D.n || (D.k.length > 1 ? 4 : 6); D.k.forEach((_, i) => { if(only != null && only !== i) return; const a = D.ts[i], b = D.ts[i + 1], f = partF(D, st, i), w = (g.X(b) - g.X(a)) / n, bw = clamp(w * .34, 5, 22); for(let j = 0; j < n; j++){ const x1 = a + (b - a) * (j + 1) / n, v = Math.abs(f(x1) - f(a + (b - a) * j / n)); if(v < .004) continue; const y1 = g.Y(v), y0 = g.Y(0); h += `<rect x="${f1q(g.X(x1) - bw - 2)}" y="${f1q(y1)}" width="${f1q(bw)}" height="${f1q(Math.max(1, y0 - y1))}" rx="2" fill="#fed7aa" fill-opacity=".8" stroke="${c || ORA}" stroke-width="1.4"/>`; } }); return h; } });
const cvLine = (D, st, g, c, o) => { o = o || {}; let h = ""; D.k.forEach((_, i) => { if(o.only != null && o.only !== i) return; const a = D.ts[i], b = D.ts[i + 1], f = partF(D, st, i), P = Array.from({ length:41 }, (_, j) => { const x = a + (b - a) * j / 40; return `${f1q(g.X(x))},${f1q(g.Y(f(x)))}`; }); h += `<polyline points="${P.join(" ")}" fill="none" stroke="${c}" stroke-width="${o.sw || 3.6}" stroke-linecap="round" stroke-linejoin="round"${o.dash ? ` stroke-dasharray="${o.dash}"` : ""}/>`; }); return h; };
/* the empty axes of a drawing: squares to judge heights with, a dotted line where one part ends */
const cvPlane = D => Object.assign({ win:[0, D.X, 0, 1], xg:D.X / 6, yg:.2, sq:66, sqy:46, fs:13, xt:D.xt || "Time", yt:D.yt, xf:() => "", yf:() => "", aria:`Axes to draw on: ${plainT(D.yt)} up the side, ${plainT(D.xt || "time").toLowerCase()} along the bottom` }, D.pl || {});
const cvEdges = D => ({ raw:g => D.ts.slice(1, -1).map(t => `<path d="M${f1q(g.X(t))} ${f1q(g.Y(0))}V${f1q(g.Y(1))}" stroke="#94a3b8" stroke-width="1.6" stroke-dasharray="2 5" fill="none"/>`).join("") });
/* a finished drawing, as a picture */
const cvPic = (D, st, o) => { o = o || {}; return gridF(Object.assign(cvPlane(D), o.pl || {}), [cvEdges(D)].concat(o.steps ? [cvSteps(D, st)] : [], [{ raw:g => cvLine(D, st, g, o.c || TEA) }, { dots:D.ts.map((t, i) => [t, st.y[i]]), c:o.c || TEA, r:4.2 }], o.more || [])); };
/* a small picture that belongs to the words of the question */
const withP = (it, svg) => { it.q += `<span class="qSm">${svg}</span>`; return it; };
function CURVQ(o, D){
  const n = D.k.length, st = D.st || { y:D.ts.map(() => .5), L:D.k.map(() => 0) }, hs = [], mine = i => D.one == null || i === D.one || i === D.one + 1, wd = i => i === 0 ? "Where it starts" : i === n ? "Where it ends" : `Where the ${PARTW(n)[i - 1]} part ends`;
  if(!D.fix) D.ts.forEach((t, i) => { if(D.one != null && !(i === D.one + 1)) return; hs.push({ name:wd(i), at:s => [t, s.y[i]], put:(s, x, y) => { s.y[i] = snapQ(y, CVS, 0, 1); return s; }, dir:"y", c:i === 0 ? BLUR : TEA, step:[1, CVS], say:s => `${Math.round(s.y[i] * 100)}% of the way up` }); });
  D.k.forEach((_, i) => { if(D.one != null && D.one !== i) return; const a = D.ts[i], b = D.ts[i + 1], m = (a + b) / 2; hs.push({ name:n > 1 ? `The bend of the ${PARTW(n)[i]} part` : "The bend", at:s => [m, partF(D, s, i)(m)], put:(s, x, y) => { const d = s.y[i + 1] - s.y[i]; if(Math.abs(d) < .026) return null; s.L[i] = bendL((y - s.y[i]) / d); return s; }, dir:"y", c:PURR, step:[1, .04], show:s => Math.abs(s.y[i + 1] - s.y[i]) >= .026, say:s => s.L[i] === 0 ? "straight" : s.L[i] > 0 ? "flatter at first, then steeper" : "steeper at first, then flatter" }); });
  const line = (s, g, how) => how === "ans" ? `${cvSteps(D, s, GRNR, D.one).raw(g)}${cvLine(D, s, g, GRNR, { only:D.one })}` : `${D.steps && how !== "bad" || how === "ok" ? cvSteps(D, s, null, D.one).raw(g) : ""}${cvLine(D, s, g, how === "ok" ? GRNR : how === "bad" ? "#64748b" : TEA, { only:D.one, dash:how === "bad" ? "7 6" : null })}`;
  const lay = [cvEdges(D)]; if(D.one != null) lay.push({ raw:g => D.k.map((_, i) => i === D.one ? "" : cvLine(D, D.ans, g, INKR, { only:i })).join("") });
  const tell = s => { const flat = D.k.every((_, i) => D.one != null && D.one !== i || Math.abs(s.y[i + 1] - s.y[i]) < .026), bent = s.L.some((v, i) => (D.one == null || D.one === i) && v); return D.fix ? "Drag the purple dot to bend it, or leave it straight." : flat ? D.one != null ? "Drag the end of this part up or down." : n > 1 ? "Drag the dots: the start, and the end of each part." : "Drag each end up or down." : bent ? D.one != null ? "Check the way it goes, and where it is steepest." : "Check the start, the way it goes, and where it is steepest." : `Drag ${n > 1 && D.one == null ? "a purple dot to bend that part" : "the purple dot to bend it"}, or leave it straight.`; };
  const it = PADQ(o, { plane:cvPlane(D), lay, st, hs, draw:(s, g, how) => line(s, g, how), chk:null, ans:D.ans, tell }), S0 = it.steps[0], w = S0.why; it.cv = D;
  /* what is wrong with it says enough: the whole explanation comes when it is right, or skipped */
  S0.chk = s => { const r = judgeCv(D, s); S0.off = typeof r === "string"; return r; }; S0.why = () => S0.off && !S0.skipped ? "" : w(); return it;
}
/* =====================================================================
   HOW IS IT CHANGING? — two questions make the name. Which way does it
   go? What do its steps do? Constant rates with their units, names and
   what they mean, trips with straight and curved parts, and the rate of
   change of direct and inverse variation.
   ===================================================================== */
const STEPW = "The orange lines are the steps: how much it changes each time.";
const factS = C => C.it.replace(/^./, m => m.toUpperCase());
/* why a name is right: the way, then the steps */
const whyNm = (C, D) => { const [d, t] = C.K || [Math.sign(C.m), 0]; return `${factS(C)} goes ${upR(d)}. Its steps ${stR(t)}${D ? `: ${listR(D)}` : ""}. So it is ${nmRB(d, t)}.`; };
const ptW = (C, o) => boardV(C, o.level, Object.assign({ key:C.fam }, o));

/* ---------- which way, and what the steps do (Sweet) ---------- */
function hcWay(level){
  const C = storyR(kindR("way" + level)), D = HC.difs(C.ys), [d, t] = C.K;
  return FORMQ(ptW(C, { level, cat:"hc-way", q:`${C.say} ${STEPW}`, why:() => whyNm(C, D) }), [
    rowKeep(`${factS(C)} goes`, d > 0 ? "u" : "d", [["u", "up", "Read the graph from left to right."], ["d", "down", "Read the graph from left to right."]]),
    rowKeep("Its steps", t > 0 ? "b" : "s", [["b", "get bigger", "Read the steps in order, from left to right."], ["s", "get smaller", "Read the steps in order, from left to right."], ["c", "stay the same", "Read the steps in order, from left to right."]])]);
}
/* ---------- the name: from the graph with its steps, or (from Medium) the graph alone ---------- */
function hcName(level){
  const K = kindR("nm" + level, true), con = K[1] === 0, C = con ? conR(c => Math.sign(c.m) === K[0]) : storyR(K), R = derR(C), D = R.D, [d, t] = K; if(con) C.K = K;
  const o = { cat:"hc-name", key:C.fam, q:`${C.say} How is ${C.it} changing?`, why:() => whyNm(C, D) }, mk = con ? boardC(C, level, true, o) : ptW(C, Object.assign({ level }, o));
  return FORMQ(mk, [rowWay(d, C.it), rowRate(d, t, C.it, D)]);
}
/* ---------- the name, from a table: work the steps out first ---------- */
function hcTab(level){
  const gap = level === "spicy" && Math.random() < .35, K = gap ? pick(CONK) : kindR("tb" + level, true), C = K[1] === 0 ? conR(c => Math.sign(c.m) === K[0]) : storyR(K), R = derR(C), [d, t] = K; let xs = R.xs, ys = R.ys; C.K = K;
  /* near miss: the values along the top aren't the same distance apart */
  if(gap){ const I = [0, 1, 2, 4, 6].filter(i => i < xs.length); xs = I.map(i => xs[i]); ys = I.map(i => ys[i]); const D = HC.difs(ys);
    return FORMQ({ cat:"hc-name", key:C.fam, q:`${inQR(tabR(C, xs, ys))}How is ${C.it} changing?`, why:() => `Look along the top first: ${xs.slice(0, 3).map(x => vs(x)).join(", ")}, and then ${xs.slice(3).map(x => vs(x)).join(", ")}. The later steps are for twice as long. ${cap(everyR(C))}, ${C.it} changes by the same amount: ${valR(C, Math.abs(r6(C.m * C.dx)))}. So it is ${nmRB(d, 0)}.` },
      [rowWay(d, C.it), rowKeep("at", "c", [["i", "an increasing rate", `The steps are ${listR(D)}. But look along the top: is every step for the same length of time?`], ["s", "a decreasing rate", `The steps are ${listR(D)}. But look along the top: is every step for the same length of time?`], ["c", "a constant rate", null]])]); }
  const D = HC.difs(ys), v = K[1] === 0 ? hcQ(tab1(C), { start:"draw", stop:"draw", only2:["draw", "step", "row", "name"] }) : hcQ(tab2(C), { start:"draw", stop:"draw", only2:["draw", "steps", "size", "name"] });
  return FORMQ(Object.assign(v, { after:true, view:"How Is It Changing?", cat:"hc-name", key:C.fam, same:false, q:`${C.say}${inQR(tabR(C, xs, ys))}How is ${C.it} changing?`, why:() => whyNm(C, D) }), [rowWay(d, C.it), rowRate(d, t, C.it, D)]);
}

/* ---------- a constant rate: how much, in which units, which way ---------- */
const uC = C => C.$ ? "dollars" : C.u === "%" ? "%" : C.u;
function hcRate(level){
  const li = LVN[level], sw = level === "sweet", C = conR((c, z) => z.fam !== "air" && (sw ? c.dx === 1 && isInt(c.m) : !/^pay/.test(z.fam) && (level === "mild" ? c.dx > 1 && isInt(c.m) || z.fam === "candle2" : level === "medium" ? !["fuel"].includes(z.fam) && c.dx > 1 : ["fuel", "bamboo", "candle2", "drain", "pump", "batt"].includes(z.fam)))), R = derR(C), a = Math.abs(C.m), st = Math.abs(r6(C.m * C.dx)), d = Math.sign(C.m), U = uC(C), one = C.x1, sayA = `${C.$ ? money(a) : vs(a, 3) + (C.u === "%" ? "%" : NBR + C.u)} every ${one}`;
  const F1 = F(a, { w:"co", neg:true, frac:false, al:"the size of the rate", slips:slipL(a, [C.dx === 1 ? null : [st, `That is how much it changes ${everyR(C)}, not every ${one}.`], C.c ? [C.c, `That is where it starts. How much does it change every ${one}?`] : null, R.ys[R.n] === 0 ? null : [Math.abs(R.ys[R.n]), `That is the last value. How much does it change every ${one}?`], [r6(st * C.dx), `Divide by ${vs(C.dx)}, not multiply.`], C.dx === 1 ? null : [r6(1 / a), `Divide the other way round: ${vs(st)} ÷ ${vs(C.dx)}.`]].filter(Boolean)), nudges:[{ x:-a, msg:"The minus sign says that it goes down. Type only the size of the rate here, and choose “decreasing” below." }] });
  const why = () => `${C.dx === 1 ? `Every ${one}, it goes ${upR(d)} by ${valR(C, a)}` : `${cap(everyR(C))}, it goes ${upR(d)} by ${valR(C, st)}, and ${NW(`${vs(st)} ÷ ${vs(C.dx)} = ${vs(a, 3)}`)}`}. ${factS(C)} is ${DNR[d]} at a constant rate of ${NW(sayA)}.`;
  const per = `${C.$ ? "dollars" : C.u === "%" ? "% of the charge" : C.u} every ${one}`, wr = `${C.xn} for every ${C.$ ? "dollar" : C.u === "%" ? "1%" : { cm:"centimetre", m:"metre", L:"litre", kL:"kilolitre", "°C":"degree", pages:"page" }[C.u] || C.u}`, ex = `${C.$ ? "dollars" : C.u === "%" ? "% of the charge" : C.u} in total`;
  const rows = [Object.assign({}, rowNum("The rate is", a, null), { field:Object.assign(F1, sw ? { unit:C.$ ? `dollars every ${one}` : `${C.u}${C.u === "%" ? "" : ""} every ${one}` } : {}) })];
  if(!sw) rows.push(rowPick("measured in", [[per], [wr, `That turns the rate upside down. ${factS(C)} is up the side, so its unit comes first.`], [ex, `A rate compares two amounts: how much for every ${one}.`]]));
  rows.push(rowWay(d, C.it));
  const n = Math.min(R.n, 4) + 1;
  return FORMQ(boardC(C, level, false, { cat:"hc-rate", key:C.fam, calc:true, only2:["draw", "step", "row", "rate"], q:`${C.say}${inQR(tabR(C, R.xs.slice(0, n), R.ys.slice(0, n)))}At what rate is ${C.it} changing?`, why }), rows);
}

/* ---------- steps in a table: fill them in ---------- */
function hcSteps(level){
  const K = kindR("st" + level), C = storyR(K, z => !["loan", "views"].includes(z.fam)), D = HC.difs(C.ys), n = Math.min(C.ys.length, 6), xs = C.ys.slice(0, n).map((_, i) => r6(i * C.dx)), ys = C.ys.slice(0, n), [d, t] = C.K, sw = level === "sweet", fields = [];
  const box = (ans, o) => { fields.push(F(ans, Object.assign({ w:"co", neg:true }, o))); return `@${fields.length - 1}@`; };
  /* Sweet: the steps. Mild: one step and one value are missing as well */
  const hideV = sw ? -1 : rnd(2, n - 2), stepB = i => { const a = Math.abs(D[i]); return box(a, { al:`the step from ${vs(xs[i])} to ${vs(xs[i + 1])}`, slips:slipL(a, [[ys[i + 1], "That is the value. The step is how much it changes from the one before."], [r6(ys[i] + ys[i + 1]), "Subtract: how far is it from one value to the next?"]]), nudges:[{ x:-a, msg:"Type how big the step is, without the minus sign." }] }); };
  const T = `<table class="tq bw stT"><tr><th>${cap(C.xn)}</th>${xs.map(x => `<td>${vs(x)}</td>`).join("")}</tr><tr><th>${C.ax}</th>${ys.map((y, i) => `<td>${i === hideV ? box(y, { al:`the value at ${vs(xs[i])}`, slips:slipL(y, [[r6(ys[i - 1] - (ys[i] - ys[i - 1])), `${factS(C)} goes ${upR(d)}, so ${d > 0 ? "add" : "take away"} the step.`], [Math.abs(D[i - 1]), "That is the step. Use it to find the next value."]]) }) : vs(y)}</td>`).join("")}</tr><tr class="stR"><th>Step</th><td class="no"></td>${ys.slice(1).map((_, i) => `<td>${!sw && (i === hideV - 1 || i !== hideV && i % 2) ? vs(Math.abs(D[i])) : stepB(i)}</td>`).join("")}</tr></table>`;
  const it = NUMQ(hcQ(tab2(C), { start:"draw", stop:"draw", after:true, view:"How Is It Changing?", only2:["draw", "steps", "size", "name"], cat:"hc-steps", key:C.fam, q:`${C.say} Fill in the table. A step is how much it changes from one value to the next.`, why:() => whyNm(C, D.slice(0, n - 1)) }), fields, T); it.wideTab = true; return it;
}

/* ---------- constant, or not? lists of numbers ---------- */
function hcConst(level){
  const mild = level !== "sweet", mk = { up:() => { const a = rnd(2, 9), s = pick([3, 4, 5, 6, 8]); return [0, 1, 2, 3, 4].map(i => a + s * i); }, dn:() => { const s = pick([3, 4, 5, 7]), a = s * 5 + rnd(0, 9); return [0, 1, 2, 3, 4].map(i => a - s * i); }, dbl:() => { const a = pick([2, 3, 5]); return [1, 2, 4, 8, 16].map(v => v * a); }, grow:() => { const a = rnd(1, 6), s = rnd(1, 3); let v = a; return [v].concat([1, 2, 3, 4].map(i => v += s * i)); }, slow:() => { const a = rnd(0, 9); let v = a; return [v].concat([12, 8, 4, 2].map(i => v += i)); }, half:() => { const a = pick([48, 80, 64]); return [1, 2, 4, 8, 16].map(i => a / i); }, drop:() => { let v = rnd(60, 80); return [v].concat([3, 6, 9, 12].map(i => v -= i)); } };
  const L = z => z.map(v => vs(v)).join(", "), a = o => Math.abs(o);
  if(!mild){ const rows = [[L(mk.up()), "c"], [L(mk.dn()), "c"], [L(mk.dbl()), "n"], [L(mk[pick(["slow", "half"])]()), "n"]]; return SORTQ({ cat:"hc-sort", key:"con", q:"These were measured once a minute. Is each one changing at a constant rate?", why:() => "A constant rate means that every step is the same. Find the steps between the numbers. Going down by the same amount each time is a constant rate too.", nudge:"Find the step from each number to the next." }, rows, [["c", "constant"], ["n", "not constant"]]); }
  const rows = [[L(mk[pick(["up", "dn"])]()), "c"], [L(mk.grow()), "i"], [L(mk.drop()), "i"], [L(mk.slow()), "s"], [L(mk.half()), "s"]].slice(0, 5); return SORTQ({ cat:"hc-sort", key:"con", q:"These were measured once a minute. What is the rate of change of each one?", why:() => "Look at how big the steps are, not at which way the numbers go. Steps that get bigger are an increasing rate, even when the numbers go down.", nudge:"Find the steps first. Are they getting bigger, or smaller?" }, rows, [["i", "increasing"], ["s", "decreasing"], ["c", "constant"]]);
}

/* ---------- which graph shows the story? ---------- */
function hcGraph(level){
  const con = Math.random() < .25, K = con ? pick(CONK) : kindR("gr" + level), C = con ? conR(c => Math.sign(c.m) === K[0]) : storyR(K, z => !z.tool || !["loan"].includes(z.fam)); C.K = K;
  const W = con ? [[K[0], 1], [K[0], -1], [-K[0], 0]] : [[K[0], -K[1]], [-K[0], K[1]], Math.random() < .5 ? [K[0], 0] : [-K[0], -K[1]]], sayD = con ? "" : C.tl || ["ramp", "rocket", "typing", "brake", "pie", "widen"].includes(C.fam) ? level === "sweet" ? ` ${factS(C)} goes ${upR(K[0])}, and its steps ${stR(K[1])}.` : ` ${factS(C)} is ${nmRB(...K)}.` : "";
  const v = con ? hcQ(tab1(C), { start:"draw", stop:"draw", only2:["draw", "step", "name"] }) : hcQ(tab2(C), { start:"draw", stop:"draw", only2:["draw", "steps", "name"] });
  return MC(Object.assign(v, { after:true, view:"How Is It Changing?", cat:"hc-graph", key:C.fam, gph:true, q:`${C.say}${sayD} Which graph could show ${C.it}?`, opts:[mgR(K)].concat(W.map(mgR)), whys:[null].concat(W.map(k => whyK(k, K, C.it))), why:() => whyNm(C) }));
}
/* ---------- what does the name mean? ---------- */
function hcMean(level){
  const C = storyR(kindR("mn" + level), z => { const c = z.tool ? z.mk() : 1; return c === 1 || !!c.mean; }), D = HC.difs(C.ys), [d, t] = C.K, M4 = d < 0 && t < 0 || d > 0 && t < 0 ? null : null;
  return MC(ptW(C, { level, cat:"hc-mean", q:`${C.say} ${factS(C)} is ${nmRB(d, t)}. What does that mean?`, opts:[C.mean[0], C.mean[1], C.mean[2]], whys:[null, `The steps ${stR(t)}: ${listR(D)}.`, d > 0 ? t < 0 ? `“A decreasing rate” is about the steps. ${factS(C)} still goes up, by less each time.` : `The steps ${stR(t)}: ${listR(D)}.` : `The first word says which way it goes: ${DNR[d]}.`], why:() => `“${cap(DNR[d])}”: ${C.it} goes ${upR(d)}. “At ${RNR[t]}”: its steps ${stR(t)}.` }));
}

/* ---------- where does it change fastest? ---------- */
/* S: an S-shaped story, or a curve that only bends one way; four places on it */
function hcFast(level){
  const C = level === "sweet" ? storyR(kindR("fs")) : pick([HC.VAR.find(z => z.id === "sun"), HC.VAR.find(z => z.id === "tide"), null]) || storyR(kindR("fs" + level)), R = derR(C), n = R.n, f = R.f, X = R.X, S = C.part, e = X * .015, sl = x => Math.abs(f(Math.min(x + e, X)) - f(Math.max(x - e, 0)));
  const at = S ? C.id === "sun" ? [.1, .5, .8, .97] : [.07, .5, .78, .97] : [.05, .36, .68, .95], xs = at.map(q => q * X), sp = xs.map(sl), best = sp.indexOf(Math.max(...sp)), hi = xs.map(f).indexOf(Math.max(...xs.map(f))), lt = i => "ABCD"[i];
  const [Yt, yg] = topR(Math.max(...R.ys) * 1.06, 8), pl = plR(C, R, { win:[0, X, 0, Yt], yg, xt:C.xt || cap(C.xn) }), LB = c => ({ raw:g => xs.map((x, i) => { const up = i && f(x) > f(xs[Math.max(0, i - 1)]) ? 1 : 0, r = i === best && c; return `<circle cx="${f1q(g.X(x))}" cy="${f1q(g.Y(f(x)))}" r="6" fill="${r ? GRNR : INKR}" stroke="#fff" stroke-width="2"/><text x="${f1q(g.X(x) + (R.d > 0 ? -11 : 11))}" y="${f1q(g.Y(f(x)) - 9)}" font-size="19" font-weight="800" text-anchor="${R.d > 0 ? "end" : "start"}" class="halo ui" fill="${r ? GRNR : INKR}">${lt(i)}</text>`; }).join("") });
  const pic = c => gridF(Object.assign({ aria:"The graph of the story, with four places marked A, B, C and D" }, pl), [early(level) || c ? stepsR(R.xs, R.ys, "at") : null, { fn:f, from:0, to:X, c:TEA, sw:3.2 }, LB(c)].filter(Boolean));
  const low = sp.indexOf(Math.min(...sp));
  return withS(MC({ cat:"hc-fast", key:"f" + C.id, row:true, keep:true, q:`${C.say} Where is ${C.id === "sun" ? "the height" : C.it} changing fastest?`, pic:pic(false), pic2:() => pic(true), opts:["A", "B", "C", "D"], right:best, whys:xs.map((x, i) => i === best ? null : i === hi && R.d > 0 ? `That is where the graph is highest. Look for where it is steepest.` : i === hi ? `That is where ${C.it} is biggest. But the graph isn’t steepest there.` : i === low ? "The graph is flattest there, so the steps are smallest." : "The graph is steeper somewhere else."), why:() => `Fastest means steepest: the steps are biggest near ${lt(best)}. How high the graph is doesn’t matter.` }), { lowI:low });
}

/* ---------- trips ---------- */
const S3 = (R, o) => Object.assign({ eng:null, mq:null, pic:tripPic(R, false, { steps:o.steps }), pic2:() => tripPic(R, true, { steps:true }) }, o);
const sayP = p => p.k === "stop" ? `Part ${p.n} is flat: the distance doesn’t change` : p.k === "steady" ? `Part ${p.n} is a straight line, so the speed is steady` : `Part ${p.n} is a curve that gets ${p.k === "faster" ? "steeper" : "flatter"}`;
function hcTrip(level){
  const li = LVN[level], R = tripR(li), C = R.C, W = R.P.map(p => p.k), sp = { faster:"f", steady:"s", slower:"d", stop:"w" };
  return SORTQ(S3(R, { steps:early(level), keep:true, cat:"hc-trip", key:C.sh.join(""), q:`The graph shows a trip. What is ${C.who.replace(/^A /, "the ")} doing in each part?`, nudge:"Straight, or curved? Then: does it get steeper, or flatter?", why:() => "Straight is a steady speed. A curve that gets steeper is speeding up, and one that gets flatter is slowing down. Flat is not moving." }), R.P.map(p => [`Part ${p.n}`, sp[p.k]]), [["f", "speeding up"], ["s", "steady speed"], ["d", "slowing down"], ["w", "not moving"]]);
}
/* the sentence for a part */
function sentT(R, i){
  const p = R.P[i], C = R.C, he = C.he, He = cap(he), h = C.from, v = C.ped, first = i === 0, last = i === R.P.length - 1, z = C.sh[i][0], nxt = R.P[i + 1], away = p.dir > 0, ends = !nxt || nxt.k === "stop", V = C.verb;
  if(p.k === "stop") return `${He} stops for a while.`;
  if(z === "D") return `${He} slows down, but ${he} doesn’t stop.`;
  if(z === "o") return `${He} goes on at a slower, steady speed.`;
  if(p.k === "faster") return `${first ? `${He} sets off` : `${He} starts moving again`}${away ? `, away from ${h}` : v ? `, back towards ${h}` : ""}, and gets faster and faster.`;
  if(p.k === "steady") return `${He} ${V} ${away ? `away from ${h}` : `towards ${h}`} at a steady speed.`;
  return away ? `${He} slows down${ends ? " and stops" : ""}, still going away from ${h}.` : `${He} slows down${ends ? " and stops" : ""} as ${he} comes towards ${h}.`;
}
const missT = R => (a, z) => { const p = R.P[a]; return z.hill ? "The graph isn’t a picture of the road. It shows how far away " + R.C.he + " is." : `${sayP(p)}${p.k === "stop" ? "" : p.dir > 0 ? `. It goes up, so ${R.C.he} is getting further from ${R.C.from}` : `. It goes down, so ${R.C.he} is coming back towards ${R.C.from}`}.`; };
function hcStory(level){
  const li = LVN[level], R = tripR(li), C = R.C, L = R.P.map((p, i) => ({ h:sentT(R, i), k:kpR(p) })), He = cap(C.he), more = li < 2 ? [] : [{ h:C.ped ? `${He} ${C.verb} up a steep hill.` : `${He} ${C.verb} up a steep hill.`, hill:true }];
  return ORDQ(S3(R, { steps:early(level), cat:"hc-story", key:"o" + C.sh.join(""), q:`This is a trip. Put its story in order: what happens in part A, then in part B, and so on?${li < 2 ? "" : " One sentence doesn’t belong."}`, why:() => `Read one part at a time. Does it go up (away), down (coming back) or stay flat? Is it straight, or does it bend?` }), L, more, { miss:missT(R) });
}

/* ---------- 10 km/h more: inverse variation changes by less and less ---------- */
const DRV = [[10, 20], [20, 30], [30, 40], [30, 50], [40, 60], [50, 60], [50, 100], [60, 100], [60, 120], [20, 40]], INVS = [
  { id:"drive", k:600, say:"A trip is 10 km long.", x:v => `${v} km/h`, X:"Speed (km/h)", Y:"Time (min)", u:"min", it:"the time", more:"10 km/h more", pairs:[[[10, 20], [50, 60]], [[20, 30], [50, 60]], [[10, 20], [30, 40]], [[20, 30], [30, 40]]], win:[0, 120, 0, 60], xg:10, yg:10, how:([a, b]) => `From ${a} km/h to ${b} km/h` },
  { id:"bill", k:60, say:"Some friends share a $60 bill equally.", x:v => plur(v, "person", "people"), X:"Number of people", Y:"Each pays ($)", $:true, it:"what each person pays", more:"1 more person", pairs:[[[2, 3], [5, 6]], [[2, 3], [4, 5]], [[3, 4], [5, 6]], [[1, 2], [4, 5]]], win:[0, 12, 0, 60], xg:1, yg:10, how:([a, b]) => `From ${a} ${a === 1 ? "person" : "people"} to ${b}` },
  { id:"hall", k:240, say:"Volunteers put out 240 chairs. They share the work equally.", x:v => plur(v, "volunteer", "volunteers"), X:"Number of volunteers", Y:"Chairs each", u:"chairs", it:"the number of chairs each", more:"1 more volunteer", pairs:[[[2, 3], [5, 6]], [[3, 4], [5, 6]], [[2, 3], [4, 5]], [[1, 2], [4, 5]]], win:[0, 12, 0, 240], xg:1, yg:40, how:([a, b]) => `From ${a} ${a === 1 ? "volunteer" : "volunteers"} to ${b}` }
];
function hcTen(level){
  const Z = pick(level === "mild" ? INVS.slice(0, 2) : INVS), P = pick(Z.pairs), f = x => Z.k / x, s = P.map(([a, b]) => r6(f(a) - f(b))), m = v => Z.$ ? money(v) : `${vs(v)}${NBR}${Z.u}`, g = early(level);
  const pl = { win:Z.win, xg:Z.xg, yg:Z.yg, sq:Z.xg === 10 ? 34 : 34, sqy:34, fs:12.5, xt:Z.X, yt:Z.Y, yf:Z.$ ? money : null, xe:Z.xg === 10 ? 2 : 1 }, bars = () => ({ raw:gg => P.map(([a, b]) => `<path d="M${f1q(gg.X(a))} ${f1q(gg.Y(f(a)))}H${f1q(gg.X(b))}" stroke="${ORA}" stroke-width="1.8" stroke-dasharray="4 4" fill="none"/><path d="M${f1q(gg.X(b))} ${f1q(gg.Y(f(a)))}V${f1q(gg.Y(f(b)))}" stroke="${ORA}" stroke-width="4.6" fill="none"/>`).join("") }), pic = b => gridF(Object.assign({ aria:`The graph of an inverse variation: ${Z.Y} against ${Z.X}` }, pl), [{ fn:f, from:Z.k / Z.win[3], to:Z.win[1], c:"#0369a1", sw:3.2 }, b ? bars() : null, { dots:P.flat().map(x => [x, f(x)]), c:"#0369a1", r:4.6 }].filter(Boolean));
  const fld = i => rowNum(`${Z.how(P[i])} ${Z.id === "hall" ? "is" : "saves"}`, s[i], { w:"co", unit:Z.$ ? null : Z.id === "hall" ? "fewer chairs each" : Z.u, post:"", slips:slipL(s[i], [[f(P[i][1]), `That is the new amount. How much less is it than ${m(f(P[i][0]))}?`], [f(P[i][0]), `That is the amount before. How much less is it after?`], [P[i][1] - P[i][0], `That is how far it goes along the bottom. Find the change up the side.`]]) }, Z.$ ? { pre:() => "$" } : {});
  const o = Object.assign(Z.id === "hall" ? { mq:null } : hcQ({ tab:4, kind:"q", id:Z.id, lvl:"b" }, { start:"one", stop:"one", after:true, same:false, only2:["one", "pairA", "pairB", "row", "name", "why"] }), { view:"How Is It Changing?", cat:"hc-ten", key:Z.id, calc:true, pic:level === "spicy" ? "" : pic(g), pic2:level === "spicy" ? null : () => pic(true), q:`${Z.say}${level === "spicy" ? Z.id === "drive" ? " At 10 km/h it takes 60 minutes. The time varies inversely as the speed." : "" : ` The graph shows ${Z.it}.`} Is ${Z.more} always worth the same?`, why:() => `${m(f(P[0][0]))} to ${m(f(P[0][1]))} is ${m(s[0])}. ${m(f(P[1][0]))} to ${m(f(P[1][1]))} is only ${m(s[1])}. This is an inverse variation: ${Z.it} is ${nmRB(-1, -1)}, so the same change along the bottom matters less and less.` });
  return FORMQ(o, [fld(0), fld(1), rowRate(-1, -1, Z.it, null, `So ${Z.it} is decreasing at`)]);
}

/* ---------- direct and inverse variation: the rate of change of each ---------- */
function hcVs(level){
  const k = pick([12, 24, 36, 60]), m = pick([2, 3, 4, 5]), xs = [1, 2, 3, 4], D = xs.map(x => m * x), I = xs.map(x => k / x), T = tabQ([[X_].concat(xs.map(x => vs(x))), [vrH(DIRV(m))].concat(D.map(v => vs(v))), [vrH(INVV(k))].concat(I.map(v => vs(v)))]), dI = HC.difs(I);
  return FORMQ({ cat:"hc-vs", key:"vs", q:`One of these is a direct variation, and one is an inverse variation. How does each one change as ${X_} goes up by 1?`, pic:T, why:() => `Direct: ${m}, ${m}, ${m}, always the same step up. Inverse: ${listR(dI)}, a smaller step down each time. That is true for every direct variation and every inverse variation where ${K_} is positive.` }, [
    rowKeep(`${vrH(DIRV(m))} is`, "a", [["a", "increasing at a constant rate"], ["b", "increasing at an increasing rate", `The values get bigger, but the step is ${m} every time.`], ["c", "decreasing at a decreasing rate", "Read its row from left to right: it goes up."]]),
    rowKeep(`${vrH(INVV(k))} is`, "c", [["a", "decreasing at a constant rate", `Its steps are ${listR(dI)}. They aren’t the same.`], ["b", "decreasing at an increasing rate", `Its steps are ${listR(dI)}. They get smaller.`], ["c", "decreasing at a decreasing rate"]])]);
}

/* ---------- which number could come next? ---------- */
function hcNext(level){
  const C = storyR(kindR("nx" + level), z => ["tea", "cold", "typing", "widen", "pie", "charge", "pages", "savemore", "cliff", "ramp", "car", "germs", "lolly"].includes(z.fam)), n = Math.min(4, C.ys.length - 2), ys = C.ys.slice(0, n + 1), D = HC.difs(ys), [d, t] = C.K, last = Math.abs(D[n - 1]), a = Math.abs(D[0]), g = Math.max(1, Math.round(Math.abs(Math.abs(D[n - 1]) - Math.abs(D[n - 2])))), y = ys[n];
  const ok = r6(y + d * Math.max(t > 0 ? last + g : last - g > .4 ? last - g : last * .5, .5)), same = r6(y + d * last), wr = r6(y + d * (t > 0 ? Math.max(last - g * 1, last / 2) : last + 2 * g)), op = r6(y - d * Math.max(last * .8, 1)), rn = v => isInt(ys[0]) && isInt(D[0]) ? Math.round(v) : r6(Math.round(v * 10) / 10), O = [ok, same, wr, op].map(rn); if(new Set(O).size < 4 || O.some(v => v < 0 || C.u === "%" && v > 100)) return null; const stp = v => Math.abs(r6(v - y)); if((t > 0 ? stp(O[0]) <= last : stp(O[0]) >= last) || (t > 0 ? stp(O[2]) >= last : stp(O[2]) <= last)) return null;
  const xs = ys.map((_, i) => r6(i * C.dx)), T = `<table class="tq"><tr><th>${cap(C.xn)}</th>${xs.concat(r6((n + 1) * C.dx)).map(x => `<td>${vs(x)}</td>`).join("")}</tr><tr><th>${C.ax}</th>${ys.map(v => `<td>${vs(v)}</td>`).join("")}<td class="ask">?</td></tr></table>`, U = v => valR(C, v);
  return MC(hcQ(tab2(C), { start:"draw", stop:"draw", after:true, same:false, only2:["draw", "steps", "size", "name"], view:"How Is It Changing?", cat:"hc-next", key:C.fam, row:true, q:`${factS(C)} is ${nmRB(d, t)}.${inQR(T)}Which number could come next?`, opts:O.map(U), whys:[null, `That is a step of ${vs(stp(O[1]))}, the same as the one before. The steps ${stR(t)}.`, `That is a step of ${vs(stp(O[2]))}, and the one before was ${vs(last)}. The steps should ${stR(t)}.`, `It goes the wrong way. ${factS(C)} is ${DNR[d]}.`], why:() => `The steps so far are ${listR(D)}. The next one has to be ${t > 0 ? "bigger" : "smaller"} than ${vs(last)}, going ${upR(d)}. ${U(O[0])} is a step of ${vs(stp(O[0]))}.` }));
}

/* ---------- a graph in two parts ---------- */
const nmOpt = (k, a) => [k.join("/"), cap(nmR(...k)), sameK(k, a) ? null : k[0] !== a[0] ? `It goes ${upR(a[0])} in that part.` : `In that part it gets ${a[1] > 0 ? "steeper" : a[1] < 0 ? "flatter" : "neither steeper nor flatter"}.`];
function rowNm(lab, a, o3){ const L = o3 || [a, [a[0], -a[1] || 1], [-a[0], a[1]]], S = L.slice().sort((x, y) => y[0] - x[0] || y[1] - x[1]); return rowKeep(lab, a.join("/"), S.map(k => nmOpt(k, a))); }
function hcTwo(level){
  const jar = Math.random() < .55;
  if(!jar){ const C = pick(["sun", "tide", "hit"].map(id => HC.VAR.find(z => z.id === id))), k = C.part.k; return FORMQ(hcQ({ tab:2, kind:"q", id:C.id, lvl:"c" }, { start:"draw", stop:"steps", view:"How Is It Changing?", only2:["draw", "steps", "nameA", "nameB", "when"], cat:"hc-two", key:C.id, pic:ePic("hc", { tab:2, kind:"q", id:C.id, lvl:"c" }, "draw", { aria:"The graph of the story, in two parts" }), q:`${C.say} The graph has two parts, and the second starts after ${xwR({ x1:C.x1, xn:C.xn }, C.part.at)}.`, why:() => `First ${C.it} is ${nmRB(...k[0])}. Then it is ${nmRB(...k[1])}.` }), [rowNm("In the first part it is", k[0]), rowNm("In the second part it is", k[1])]); }
  const id = pick(["bottle", "round", "waist"]), J = JARS[id], f = fillR(id), k = J.k, tn = turnJ(id), pl = { win:[0, 10, 0, 10], xg:1, yg:1, sq:28, sqy:22, fs:12, xf:() => "", yf:() => "", xt:"Time", yt:"Depth of the water", aria:"The depth of the water against time" }, sp = level === "spicy", ln = c => [{ raw:g => `<path d="M${f1q(g.X(tn * 10))} ${f1q(g.Y(0))}V${f1q(g.Y(10))}" stroke="#94a3b8" stroke-width="1.6" stroke-dasharray="2 5"/>` }, c ? stepsR([0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10], [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map(x => f(x / 10) * 9.4), "at") : null, { fn:x => f(x / 10) * 9.4, from:0, to:10, c:TEA, sw:3.2 }].filter(Boolean), pic = c => `<div class="jarG">${jarS(id)}${sp && !c ? "" : gridF(pl, ln(c))}</div>`;
  return FORMQ({ cat:"hc-two", key:id, q:`A steady tap fills ${J.nm}. ${sp ? "Think about the depth of the water, from empty to full." : "The graph shows the depth of the water."}`, pic:pic(false), pic2:() => pic(true), why:() => `${{ bottle:"The sides are straight at first, so the depth goes up by the same amount each time. In the neck there is less space, so it goes up faster and faster.", round:"It gets wider up to the middle, so the depth goes up more and more slowly. Then it gets narrower, so the depth goes up faster and faster.", waist:"It gets narrower up to the middle, so the depth goes up faster and faster. Then it gets wider, so the depth goes up more and more slowly." }[id]}` },
    [[0, "At first the depth is"], [1, "Then the depth is"]].map(([i, l]) => rowNm(l, k[i], [[1, 1], [1, 0], [1, -1]])));
}
/* ---------- the same story, told the other way ---------- */
const OPPS = { tower:["how far it has fallen", "The distance fallen"], cliff:["how far it has fallen", "The distance fallen"], loan:["how much they have paid off", "What they have paid off"], lolly:["how many lollies have been eaten", "The number eaten"], pages:["how many pages she has read", "The number of pages read"], tank:["how much the depth has dropped", "The drop"], med:["how much of the medicine has been used up", "The amount used up"] };
function hcOpp(level){
  const C = storyR(pick([[-1, 1], [-1, -1]]), z => !!OPPS[z.fam]), [q, W] = OPPS[C.fam], D = HC.difs(C.ys), [, t] = C.K, O = C.ys.map(y => r6(C.ys[0] - y)), DO = HC.difs(O), xs = C.ys.map((_, i) => r6(i * C.dx)), T = tabQ([[cap(C.xn)].concat(xs.map(x => vs(x))), [C.ax].concat(C.ys.map(y => vs(y)))]);
  return FORMQ(hcQ(tab2(C), { start:"draw", stop:"draw", after:true, same:false, only2:["draw", "steps", "name"], view:"How Is It Changing?", cat:"hc-opp", key:C.fam, q:`${C.say}${inQR(T)}${factS(C)} is ${nmRB(-1, t)}. Now think about ${q}. How does that change?`, why:() => `${W}: ${O.map(v => vs(v)).join(", ")}. That goes up, by ${listR(DO)}. The steps are the same size as before, so the rate is the same. Only the way it goes is different: it is ${nmRB(1, t)}.` }), [
    rowKeep(`${W} is`, "u", [["u", "increasing", null], ["d", "decreasing", `It starts at 0, and it gets bigger as time goes on.`]]), rowRate(1, t, W.toLowerCase(), DO)]);
}

/* ---------- what went wrong? ---------- */
/* what somebody said, inside the box of a mistake */
const SAYM = (who, t) => `<span class="sayM"><b>${who}:</b> ${t}</span>`;
function hcMis(level){
  const w = pick(PEOPLE), t = pick({ sweet:["flat", "line"], mild:["high", "units", "flat"], medium:["down", "slow", "high"], spicy:["down", "slow", "both"] }[level]);
  if(t === "flat"){ const R = tripR(Math.max(1, LVN[level])), i = R.P.findIndex(p => p.k === "stop"), p = R.P[i], C = R.C; if(i < 0) return null; return MISV("hc-mis", "flat", "The graph shows a trip.", [SAYM(w, `“Part ${p.n} is a straight line, so ${C.who.replace(/^A /, "the ")} is going at a steady speed.”`)], "In a flat part the distance doesn’t change, so there is no movement", [["A straight line means getting faster", "Getting faster makes a curve that gets steeper."], [`Part ${p.n} shows a flat road`, "The graph isn’t a picture of the road. It shows the distance."], ["Nothing went wrong", "How far does it go in that part?"]], () => `A steady speed is a straight line that slopes. In part ${p.n} the distance stays at ${NW(`${vs(p.d0)} m`)}, so ${C.he} isn’t moving.`, { pic:tripPic(R, false), pic2:() => tripPic(R, true) }); }
  if(t === "line"){ const C = conR(c => isInt(c.m) && c.dx === 1), R = derR(C); return MISV("hc-mis", "line", C.say, [SAYM(w, `“It is a constant rate, so ${C.it} stays the same.”`)], `The rate stays the same, but ${C.it} changes by that much every ${C.x1}`, [[`It isn’t a constant rate`, `Every step is ${valR(C, Math.abs(C.m))}. That is a constant rate.`], ["A constant rate means that it goes up", `It can go up or down. What matters is that the steps are the same.`], ["Nothing went wrong", `${factS(C)} goes from ${valR(C, R.ys[0])} to ${valR(C, R.ys[1])} in the first ${C.x1}.`]], () => `A constant rate means the same change every time: here ${valR(C, Math.abs(C.m))} every ${C.x1}.`, { pic:picR(C, "at") }); }
  if(t === "units"){ const C = conR(c => c.dx === 2 && isInt(c.m)), st = Math.abs(C.m * C.dx), U = valR(C, st); return MISV("hc-mis", "units", C.say, [SAYM(w, `“${factS(C)} changes at a rate of ${U} every ${C.x1}.”`)], `That is the change for 2 ${C.xn}. For 1 ${C.x1} it is half as much`, [[`It should be ${C.xn} for every ${C.$ ? "dollar" : "1 " + C.u}`, `The question is how much it changes every ${C.x1}.`], ["The rate isn’t constant", "Every step on the graph is the same."], ["Nothing went wrong", `Look along the bottom: how many ${C.xn} is one step?`]], () => `One step on the graph is 2 ${C.xn}: ${U}. So it is ${NW(`${vs(st)} ÷ 2 = ${vs(Math.abs(C.m))}`)}, or ${valR(C, Math.abs(C.m))} every ${C.x1}.`, { pic:picR(C, "at") }); }
  if(t === "high"){ const C = pick(["sun", "tide"].map(id => HC.VAR.find(z => z.id === id))), sun = C.id === "sun", R = derR(C); return MISV("hc-mis", "high" + C.id, C.say, [SAYM(w, sun ? "“It is growing fastest at the end, because that is where the graph is highest.”" : "“The water is rising fastest at high tide, because that is where the graph is highest.”")], sun ? "Highest is tallest. Fastest is where the graph is steepest, in the middle" : "Highest is deepest. Fastest is where the graph is steepest, in the middle", [[sun ? "It grows fastest at the start, where the graph is lowest" : "It rises fastest at the start, where the graph is lowest", "The first step is small. Look for the biggest step."], [sun ? "It grows at the same rate all the time" : "It rises at the same rate all the time", "Then the graph would be a straight line."], ["Nothing went wrong", "How big are the steps near the end?"]], () => `The steps are ${listR(HC.difs(C.ys))}. The biggest ones are in the middle, where the graph is steepest.`, { pic:picR(C, early(level) ? "at" : null), pic2:() => picR(C, "at") }); }
  if(t === "down"){ const C = storyR([-1, 1]), D = HC.difs(C.ys); return MISV("hc-mis", "down" + C.fam, `${C.say} ${factS(C)} is measured: ${NW(C.ys.slice(0, 5).map(v => vs(v)).join(", "))}${C.ys.length > 5 ? " …" : ""}`, [SAYM(w, "“The numbers go down, so it is decreasing at a decreasing rate.”")], "The numbers go down, but the steps get bigger: it is an increasing rate", [["It should be increasing at a decreasing rate", `${factS(C)} goes down, so “decreasing” comes first.`], ["The numbers go down, so there isn’t a rate", "A rate can go with something that goes down."], ["Nothing went wrong", `Work out the steps: ${NW(`${vs(C.ys[0])} − ${vs(C.ys[1])}`)}, then ${NW(`${vs(C.ys[1])} − ${vs(C.ys[2])}`)}.`]], () => `The steps are ${listR(D)}. ${factS(C)} is ${nmRB(-1, 1)}. The first word is about ${C.it}, and the second is about its steps.`); }
  if(t === "slow"){ const C = storyR([1, -1]), D = HC.difs(C.ys), y = C.ys; return MISV("hc-mis", "slow" + C.fam, `${C.say} ${factS(C)} is increasing at a decreasing rate.`, [SAYM(w, `“The rate is decreasing, so ${C.it} is getting smaller.”`)], `${factS(C)} still goes up. It goes up by less each time`, [["It should say “an increasing rate”, because the numbers go up", `The steps are ${listR(D)}. They get smaller.`], ["It isn’t changing any more", `It still goes up, from ${valR(C, y[y.length - 2])} to ${valR(C, y[y.length - 1])}.`], ["Nothing went wrong", `The values are ${NW(y.slice(0, 4).map(v => vs(v)).join(", "))} …`]], () => `The steps are ${listR(D)}. They get smaller, but every one of them is a step up.`); }
  /* both: a straight line isn't an increasing rate, even when it is steep */
  const C = conR(c => c.m > 0 && isInt(c.m)), R = derR(C); return MISV("hc-mis", "both", C.say, [SAYM(w, `“The graph goes up steeply, so ${C.it} is increasing at an increasing rate.”`)], "It is steep all the way, but it never gets steeper, so the rate is constant", [["It should be “increasing at a decreasing rate”", "Then the graph would get flatter."], ["A steep graph can’t have a rate", "Every graph like this has a rate: how much for every 1 along the bottom."], ["Nothing went wrong", `The steps are ${listR(R.D.slice(0, 4))}. Do they get bigger?`]], () => `The steps are ${listR(R.D.slice(0, 4))}: always the same. Steep means a big rate. Getting steeper means an increasing rate.`, { pic:picR(C, null), pic2:() => picR(C, "at") });
}
/* =====================================================================
   DRAW THE CHANGE — from words to a graph. The plan is the same every
   time: where does it start, which way does it go, and where is it
   steepest? The heights and the numbers don't matter, only the shape.
   ===================================================================== */
/* one part. s what is going on · p what happens, in plain words · it what the graph shows · K · st where it may start [from, to, words], c its class: 0 at 0, 1 a little above, 2 near the top · en where it has to end */
const TOPS = w => [.35, 1, `near the top: ${w}`], ZERO = w => [0, .1, `at 0: ${w}`], LOWS = w => [.05, .75, `above 0: ${w}`];
const DST = [
  { id:"soup", K:[-1, -1], c:2, s:"A bowl of hot soup is left on the bench.", p:"It cools quickly at first, and then more and more slowly.", it:"the temperature of the soup", ax:"Temperature", st:TOPS("the soup is hot"), v:[.92, .3] },
  { id:"matt", K:[-1, -1], c:2, s:"A blow-up mattress is full of air, and the plug is pulled out.", p:"The air rushes out at first, and then it comes out more and more slowly.", it:"the air in the mattress", ax:"Air in the mattress", st:TOPS("the mattress is full"), v:[.94, .08] },
  { id:"ice", K:[-1, -1], c:2, s:"Some ice is put in a drink.", p:"It melts quickly at first, and then more and more slowly.", it:"the mass of the ice", ax:"Mass of the ice", st:TOPS("the ice hasn’t melted yet"), v:[.9, .1] },
  { id:"med", K:[-1, -1], c:2, s:"A patient is given some medicine.", p:"Every hour, half of what is left in the body is used up.", it:"the medicine left in the body", ax:"Medicine left", st:TOPS("none of it has been used up yet"), v:[.92, .1] },
  { id:"bridge", K:[-1, 1], c:2, s:"A stone is dropped from a bridge.", p:"It falls faster and faster until it hits the water.", it:"its height above the river", ax:"Height above the river", st:TOPS("the stone is up on the bridge"), en:[0, .1, "It has to end at 0: the stone hits the water."], until:"until it hits the water", v:[.92, 0] },
  { id:"book", K:[-1, 1], c:2, s:"Ella starts to read a long book.", p:"She reads a few pages on the first day, and more pages every day after that, until she finishes it.", it:"the number of pages left", ax:"Pages left", st:TOPS("she hasn’t read any pages yet"), en:[0, .1, "It has to end at 0: she finishes the book."], until:"until she finishes it", v:[.92, 0] },
  { id:"skate", K:[1, 1], c:0, s:"A skater starts from rest at the top of a ramp.", p:"She rolls faster and faster.", it:"the distance she has gone", ax:"Distance gone", st:ZERO("she hasn’t gone anywhere yet"), v:[0, .92] },
  { id:"secret", K:[1, 1], c:1, s:"A few people know a secret.", p:"Every hour, more people hear it than in the hour before.", it:"the number of people who know it", ax:"People who know it", st:[.02, .5, "a little above 0: a few people know it already"], v:[.18, .94] },
  { id:"germ", K:[1, 1], c:1, s:"There are a few bacteria in a dish.", p:"The number doubles every hour.", it:"the number of bacteria", ax:"Number of bacteria", st:[.02, .5, "a little above 0: there are a few already"], v:[.18, .94] },
  { id:"song", K:[1, -1], c:0, s:"Lily starts to learn the words of a new song.", p:"She learns a lot in the first hour, and less every hour after that.", it:"the number of words she knows", ax:"Words she knows", st:ZERO("she doesn’t know any words yet"), v:[0, .9] },
  { id:"brake", K:[1, -1], c:0, s:"A driver brakes, and the car comes to a stop.", p:"It goes a long way in the first second, and less far every second after that.", it:"the distance it goes while stopping", ax:"Distance", st:ZERO("it has only just started to brake"), v:[0, .88] },
  { id:"vase", K:[1, -1], c:1, s:"A vase already has some water in it. A steady tap fills it.", p:"The vase gets wider and wider towards the top.", it:"the depth of the water", ax:"Depth of the water", st:LOWS("there is already some water"), v:[.22, .9] },
  { id:"batt", K:[1, -1], c:0, s:"A phone is completely flat, and it is plugged in.", p:"It charges quickly at first, and then more and more slowly.", it:"its charge", ax:"Charge", st:ZERO("the phone is flat"), v:[0, .94] },
  { id:"pool", K:[1, 0], c:0, s:"A pump starts to fill an empty pool.", p:"The pump never speeds up or slows down.", it:"the water in the pool", ax:"Water in the pool", st:ZERO("the pool is empty"), v:[0, .88] },
  { id:"save", K:[1, 0], c:1, s:"Ruby already has some money in the bank.", p:"She puts in the same amount every week.", it:"the money in the bank", ax:"Money in the bank", st:LOWS("she already has some money"), v:[.25, .9] },
  { id:"candle", K:[-1, 0], c:2, s:"A tall candle is lit.", p:"It burns down by the same amount every hour.", it:"the height of the candle", ax:"Height of the candle", st:TOPS("it has only just been lit"), v:[.9, .2] },
  { id:"plane", K:[-1, 0], c:2, s:"A plane is coming in to land.", p:"It comes down by the same amount every minute until it lands.", it:"its height above the ground", ax:"Height above the ground", st:TOPS("the plane is still in the air"), en:[0, .1, "It has to end at 0: the plane lands."], until:"until it lands", v:[.92, 0] }
];
const VBR = { 1:"increases", "-1":"decreases" }, vbN = (k, bold) => k[0] === 0 ? "<b>stays the same</b>" : `<b>${VBR[k[0]]} at ${RNR[k[1]]}</b>`;
const seenD = []; const dstR = (K, ok) => { const L = DST.filter(z => (!K || sameK(z.K, K)) && (!ok || ok(z))), F1 = L.filter(z => !seenD.includes(z.id)), z = pick(F1.length ? F1 : L.length ? L : DST); seenD.push(z.id); if(seenD.length > 9) seenD.shift(); return z; };
const kindD5 = key => turnR(key, KINDS.concat(KINDS, [pick(CONK)]));
/* the words of a story: plain, or with its NESA name */
const wordsD = (Z, named) => named ? `${Z.s} ${cap(Z.it)} ${vbN(Z.K)}${Z.until ? ` ${Z.until}` : ""}.` : `${Z.s} ${Z.p}`;
const DofS = (Z, o) => Object.assign({ X:6, ts:[0, 6], k:[Z.K], y0:Z.st, en:Z.en, it:Z.it, yt:Z.ax, xt:"Time", ans:{ y:Z.v, L:[Z.K[1] * 2.6] } }, o || {});
const PLANW = D => D.k.length > 1 ? "" : `It starts ${D.y0 ? D.y0[2].replace(/:.*/, "") : "there"}, ${D.k[0][0] > 0 ? "goes up" : "goes down"}, and is ${D.k[0][1] ? steepAt(D.k[0]) : "straight all the way"}: ${STW[D.k[0][1]]}.`;

/* ---------- plan it ---------- */
const CLS = ["at 0", "a little above 0", "near the top"];
function dcPlan(level){
  const Z = dstR(kindD5("pl" + level)), named = level === "medium" || level === "mild" && Math.random() < .5, [d, t] = Z.K, w = `It should start ${Z.st[2]}.`;
  return FORMQ({ cat:"dc-plan", key:Z.id, q:`${wordsD(Z, named)} You are going to draw ${Z.it}. Plan the graph first.`, pic2:() => cvPic(DofS(Z), { y:Z.v, L:[t * 2.6] }, { c:GRNR, steps:true }), why:() => PLANW(DofS(Z)) }, [
    rowKeep("It starts", "abc"[Z.c], CLS.map((c, i) => ["abc"[i], c, i === Z.c ? null : w])),
    rowKeep("It goes", d > 0 ? "u" : "d", [["u", "up", `${cap(Z.it)} gets smaller, so the graph goes down.`], ["d", "down", `${cap(Z.it)} gets bigger, so the graph goes up.`]]),
    rowKeep("It is steepest", t > 0 ? "e" : t < 0 ? "s" : "n", [["s", "at the start", t > 0 ? "It changes by more and more, so the biggest steps are at the end." : "It changes by the same amount all the time, so no part is steeper."], ["e", "at the end", t < 0 ? "It changes most at the start, so the biggest steps come first." : "It changes by the same amount all the time, so no part is steeper."], ["n", "nowhere: straight", `It doesn’t change by the same amount all the time: ${STW[t]}.`]])]);
}

/* ---------- draw one part ---------- */
function dcDraw(level){
  const Z = dstR(kindD5("dr" + level)), named = level === "medium" || level === "spicy" || level === "mild" && Math.random() < .6, D = DofS(Z, { steps:early(level) });
  return CURVQ({ cat:"dc-draw", key:Z.id, q:`${wordsD(Z, named)} Draw ${Z.it}.`, why:() => PLANW(D) }, D);
}
/* only the bend: the ends are there already */
function dcBend(level){
  const Z = dstR(kindD5("be" + level)), named = level !== "sweet", [d, t] = Z.K, D = DofS(Z, { fix:true, steps:early(level), st:{ y:Z.v.slice(), L:[t ? pick([0, -t * 2]) : pick([2, -2])] } });
  return CURVQ({ cat:"dc-bend", key:Z.id, q:`${wordsD(Z, named)} The graph starts and ends in the right places. Give it the right bend.`, why:() => t ? `${cap(STW[t].replace("its", "the"))}, so it is ${steepAt(Z.K)}.` : `The steps stay the same, so it is straight.` }, D);
}

/* ---------- which graph? each wrong one fails one of the three checks ---------- */
const descD = (D, st) => D.k.map((_, i) => { const a = st.y[i], b = st.y[i + 1], L = st.L[i]; return Math.abs(b - a) < .03 ? "is flat" : `goes ${b > a ? "up" : "down"}${L > 0 ? " and gets steeper" : L < 0 ? " and gets flatter" : " in a straight line"}`; }).join(", then "), hiW = v => v < .04 ? "at 0" : v < .5 ? "a little above 0" : "near the top";
const mgD = (D, st) => GOPT(HC.miniGraph({ win:[10.6, 10], lines:[{ f:x => .15 + 9.4 * cvF(D, st)(x * D.X / 10), a:0, b:10, c:INKR }] }), `A graph that starts ${hiW(st.y[0])}, and ${descD(D, st)}`);
/* a graph with one thing wrong. w: "start" | "way" | "bend" | "line". The axis has no numbers, so a graph that comes down can start at any height: only a start at 0, or one that should be at 0, can be wrong */
function wrongD(Z, w){
  const [d, t] = Z.K, y = Z.v, L = t * 2.6;
  if(w === "bend") return { y, L:[t ? -L : 2.6 * pick([1, -1])] }; if(w === "line") return t ? { y, L:[0] } : null;
  if(w === "way") return { y:[y[1], y[0]], L:[L] };
  return Z.c === 2 ? null : { y:Z.c === 0 ? [.4, .95] : [0, .9], L:[L] };
}
const whyW = (Z, w) => ({ start:`Check the start. It should start ${Z.st[2]}.`, way:`Check which way it goes. ${cap(Z.it)} gets ${Z.K[0] > 0 ? "bigger" : "smaller"}, so the graph goes ${upR(Z.K[0])}.`, bend:Z.K[1] ? `Check where it is steepest. ${cap(STW[Z.K[1]].replace("its", "the"))}, so it should be ${steepAt(Z.K)}.` : "Check the steps. They stay the same, so it should be straight.", line:`That one is straight. ${cap(STW[Z.K[1]].replace("its", "the"))}, so it should bend.` })[w];
function dcPick(level){
  if(level === "spicy") return dcPickM(level);
  const Z = dstR(kindD5("pi" + level)), D = DofS(Z), v = { y:Z.v, L:D.ans.L }, W = ["bend", "way", Z.c === 2 ? "line" : "start"].map(w => [wrongD(Z, w), whyW(Z, w)]); if(Z.c === 2 && !Z.K[1]){ const L0 = W[0][0].L[0]; W[2] = [{ y:Z.v, L:[-L0] }, whyW(Z, "bend")]; }
  return MC({ cat:"dc-pick", key:Z.id, gph:true, q:`${wordsD(Z, level === "medium")} Which graph shows ${Z.it}?`, opts:[mgD(D, v)].concat(W.map(w => mgD(D, w[0]))), whys:[null].concat(W.map(w => w[1])), why:() => PLANW(D) });
}

/* ---------- two parts, or three ---------- */
/* w with NESA's names · p in plain words */
const MLT = [
  { id:"tram", s:"A tram leaves a stop.", it:"its distance from the stop", ax:"Distance from the stop", k:[[1, 1], [1, 0], [1, -1]], st:ZERO("it is at the stop"), v:[0, .2, .72, .92], end:" until it stops", p:"It speeds up, goes along at a steady speed, and then slows down until it stops." },
  { id:"ball", s:"A ball is hit straight up.", it:"its height above the ground", ax:"Height above the ground", k:[[1, -1], [-1, 1]], st:[0, .3, "near 0: it is hit close to the ground"], en:[0, .1, "It has to end at 0: the ball lands."], v:[.05, .92, 0], end:" until it lands", p:"It goes up more and more slowly. Then it falls faster and faster until it lands." },
  { id:"bean", s:"A bean plant has just come up.", it:"its height", ax:"Height of the plant", k:[[1, 1], [1, -1]], st:[0, .15, "near 0: it has just come up"], v:[.04, .48, .92], p:"It grows more every day than the day before. After a few weeks, it grows less every day." },
  { id:"tank", s:"A water tank is full.", it:"the water in the tank", ax:"Water in the tank", k:[[-1, 0], [0, 0], [1, -1]], st:TOPS("the tank is full"), v:[.92, .32, .32, .86], p:"Water runs out at a steady rate. Then nobody uses any. Then it is filled again: quickly at first, and then more and more slowly." },
  { id:"oven", s:"An oven is at room temperature when it is turned on.", it:"the temperature", ax:"Temperature", k:[[1, -1], [0, 0], [-1, -1]], st:LOWS("the oven is at room temperature"), v:[.12, .85, .85, .25], p:"It heats up quickly at first, and then more and more slowly. It stays hot while a cake bakes. When it is turned off, it cools quickly at first, and then more and more slowly." },
  { id:"video", s:"A few people have seen a video.", it:"the total number of people who have seen it", ax:"People who have seen it", k:[[1, 1], [1, -1]], st:[0, .3, "near 0: only a few people have seen it"], v:[.05, .5, .94], p:"At first, more new people see it every day. After a week, fewer new people see it every day." },
  { id:"bath", s:"An empty bath is filled.", it:"the depth of the water", ax:"Depth of the water", k:[[1, 0], [0, 0], [-1, -1]], st:ZERO("the bath is empty"), en:[0, .1, "It has to end at 0: the bath is empty again."], v:[0, .85, .85, 0], end:" until it is empty", p:"The tap runs at a steady rate. The tap is turned off, and someone has a bath. Then the plug is pulled out: the water runs out quickly at first, and then more and more slowly, until it is empty." },
  { id:"dive", s:"A scuba diver is at the surface.", it:"her depth under the water", ax:"Depth under the water", k:[[1, 0], [0, 0], [-1, 0]], st:ZERO("she is at the surface"), en:[0, .1, "It has to end at 0: she is back at the surface."], v:[0, .85, .85, 0], end:" until she is back at the surface", p:"She goes down by the same amount every minute. She stays at one depth for a while. Then she comes back up to the surface by the same amount every minute." }
];
const namedM = Z => `${Z.s} ${cap(Z.it)} ${Z.k.map((k, i) => { const P = Z.k[i - 1], t = P && P[0] === k[0] && k[0] ? `<b>at ${RNR[k[1]]}</b>` : vbN(k); return `${i ? i === Z.k.length - 1 ? " and then " : " then " : ""}${t}`; }).join(",")}${Z.end || ""}.`;
const DofM = (Z, o) => { const n = Z.k.length; return Object.assign({ X:6, ts:Array.from({ length:n + 1 }, (_, i) => 6 * i / n), k:Z.k, y0:Z.st, en:Z.en, it:Z.it, yt:Z.ax, xt:"Time", ans:{ y:Z.v, L:Z.k.map(k => k[0] ? k[1] * 2.4 : 0) } }, o || {}); };
const seenM = []; const mltR = ok => { const L = MLT.filter(z => !ok || ok(z)), F1 = L.filter(z => !seenM.includes(z.id)), z = pick(F1.length ? F1 : L); seenM.push(z.id); if(seenM.length > 5) seenM.shift(); return z; };
const WHYM = Z => `${cap(PARTW(Z.k.length)[0])} part: ${sayK(Z.k[0])}. ${Z.k.slice(1).map((k, i) => `${cap(PARTW(Z.k.length)[i + 1])} part: ${sayK(k)}.`).join(" ")}`;
function dcMulti(level){
  const Z = mltR(z => level === "medium" ? true : z.id !== "dive"), D = DofM(Z);
  return CURVQ({ cat:"dc-multi", key:Z.id, q:`${level === "medium" ? namedM(Z) : `${Z.s} ${Z.p}`} Draw ${Z.it}.`, why:() => WHYM(Z) }, D);
}
/* the last part of a graph */
function dcPart(level){
  const Z = mltR(z => z.k[z.k.length - 1][1] !== 0), n = Z.k.length, D = DofM(Z, { one:n - 1, steps:early(level) }), y = Z.v.slice(); D.st = { y:y.slice(0, n).concat([y[n - 1]]), L:D.ans.L.slice(0, n - 1).concat([0]) }; if(Z.k[n - 1][0] < 0 && y[n - 1] < .3) return null;
  return CURVQ({ cat:"dc-part", key:Z.id, q:`${level === "spicy" ? `${Z.s} ${Z.p}` : namedM(Z)} The graph has been started. Draw the last part.`, why:() => `The last part ${sayK(Z.k[n - 1])}, so it is ${steepAt(Z.k[n - 1])}.` }, D);
}
function dcPickM(level){
  const Z = mltR(), D = DofM(Z), n = Z.k.length, A = D.ans, b = Z.k.map((k, i) => k[1] ? i : -1).filter(i => i >= 0), fl = i => ({ y:A.y, L:A.L.map((v, j) => j === i ? -v : v) }), O = [];
  if(b.length) O.push([fl(b[0]), `Look at the ${PARTW(n)[b[0]]} part: it should be ${steepAt(Z.k[b[0]])}.`]); if(b.length > 1) O.push([fl(b[1]), `Look at the ${PARTW(n)[b[1]]} part: it should be ${steepAt(Z.k[b[1]])}.`], [{ y:A.y, L:A.L.map(v => -v) }, `Every curved part bends the wrong way. Think about the size of the steps.`]);
  if(O.length < 3 && b.length) O.push([{ y:A.y, L:A.L.map(() => 0) }, `Not every part is straight. In the ${PARTW(n)[b[0]]} part, ${STW[Z.k[b[0]][1]]}.`]); if(O.length < 3){ const i = Z.k.findIndex(k => k[1] === 0 && k[0]); O.push([{ y:A.y, L:A.L.map((v, j) => j === i ? 2.4 : v) }, `The ${PARTW(n)[i]} part changes at a steady rate, so it should be straight.`]); } if(O.length < 3) return null;
  return MC({ cat:"dc-pick", key:Z.id, gph:true, q:`${Z.s} ${Z.p} Which graph shows ${Z.it}?`, opts:[mgD(D, A)].concat(O.slice(0, 3).map(z => mgD(D, z[0]))), whys:[null].concat(O.slice(0, 3).map(z => z[1])), why:() => WHYM(Z) });
}

/* ---------- points from steps ---------- */
const STP5 = [
  { K:[1, -1], y0:0, D:[8, 6, 4, 2], w:"A tank is empty. Water runs in: 8 L in the first minute, then 6 L, then 4 L, then 2 L.", it:"Water (L)", x:"Minutes" }, { K:[1, 1], y0:0, D:[2, 4, 6, 8], w:"A cyclist rolls down a hill. She goes 2 m in the first second, then 4 m, then 6 m, then 8 m.", it:"Distance (m)", x:"Seconds" },
  { K:[-1, -1], y0:20, D:[8, 6, 4, 2], w:"A tank has 20 L in it. Water runs out: 8 L in the first minute, then 6 L, then 4 L, then 2 L.", it:"Water left (L)", x:"Minutes" }, { K:[-1, 1], y0:20, D:[2, 4, 6, 8], w:"A drone is 20 m up. It comes down 2 m in the first second, then 4 m, then 6 m, then 8 m.", it:"Height (m)", x:"Seconds" },
  { K:[1, 0], y0:4, D:[4, 4, 4, 4], w:"A plant is 4 cm tall. It grows 4 cm every week.", it:"Height (cm)", x:"Weeks" }, { K:[1, 1], y0:2, D:[2, 4, 8], w:"There are 2 people at a bus stop. The number doubles every minute.", it:"People", x:"Minutes" }, { K:[-1, -1], y0:16, D:[8, 4, 2], w:"A jar has 16 lollies in it. Every day, half of them get eaten.", it:"Lollies left", x:"Days" }
];
function dcPlot(level){
  const Z = turnR("pt" + level, level === "sweet" ? STP5.slice(0, 5) : STP5), [d, t] = Z.K, ys = Z.D.reduce((a, v) => a.concat(a[a.length - 1] + d * v), [Z.y0]), P = ys.map((y, x) => [x, y]), n = P.length;
  const chk = pts => { const has = p => pts.some(q => eqPt(p, q)), miss = P.find(p => !has(p)); if(!miss) return true; const at = pts.find(q => q[0] === miss[0]), i = miss[0]; if(!at) return `Put one point at each time, from 0 to ${n - 1}.`; if(i === 0) return `It starts at ${vs(Z.y0)}.`; if(at[1] === Z.D[i - 1]) return `${vs(Z.D[i - 1])} is the step. Start from the point before: ${vs(ys[i - 1])} ${d > 0 ? "+" : "−"} ${vs(Z.D[i - 1])} = ${vs(ys[i])}.`; return `At ${vs(i)}, it is ${vs(ys[i - 1])} ${d > 0 ? "+" : "−"} ${vs(Z.D[i - 1])} = ${vs(ys[i])}.`; };
  const pl = { win:[0, n - 1, 0, 20], xg:1, yg:2, sq:62, sqy:25, snap:[1, 2], fs:12.5, xt:Z.x, yt:Z.it, aria:"Axes to plot points on. Use the arrow keys and Enter to place a point." };
  return PLOTQ({ cat:"dc-plot", key:"p" + Z.K.join("") + Z.y0, q:`${Z.w} Plot ${wordN(n)} points, starting at 0 ${Z.x.toLowerCase()}.`, why:() => `The heights are ${ys.map(v => vs(v)).join(", ")}. ${t ? `The steps ${stR(t)}, so the graph gets ${t > 0 ? "steeper" : "flatter"}` : "The steps stay the same, so the points are in a straight line"}: it is ${nmRB(d, t)}.` }, pl, n, chk, P, { join:"path", ansDraw:(g, line) => line(P, GRNR) });
}

/* ---------- containers ---------- */
const JW = { straight:["is a straight line", "is the same width all the way up"], cone:["gets steeper", "gets narrower towards the top"], wide:["gets flatter", "gets wider towards the top"], bottle:["is straight, and then gets steeper", "is the same width at first, and then gets narrower"], round:["gets flatter, and then steeper", "gets wider, and then narrower"], waist:["gets steeper, and then flatter", "gets narrower, and then wider"] };
const whyJ = a => a === "straight" ? "It is the same width all the way up, so the depth goes up by the same amount each time. The graph is a straight line." : `It ${JW[a][1]}. Where it is narrow, the depth goes up quickly. So the graph ${JW[a][0]}.`;
const mgJ = id => mgF(x => .15 + 9.4 * fillR(id)(x / 10), `A graph that ${JW[id][0]}`), jarO = id => GOPT(jarS(id, { fill:0 }), cap(JARS[id].nm));
const jarsR = (level, n) => { const one = ["straight", "cone", "wide"], two = ["bottle", "round", "waist"], a = level === "sweet" ? turnR("ja", one) : level === "mild" ? turnR("jb", one.concat(two)) : turnR("jc", two), O = level === "sweet" ? one.filter(z => z !== a).concat(pick(two)) : shuffle(one.concat(two).filter(z => z !== a)); return [a].concat(O.slice(0, n)); };
function dcJar(level){
  const L = jarsR(level, 3), a = L[0], back = level !== "sweet" && Math.random() < .5, J = JARS[a];
  if(back) return MC({ cat:"dc-jar", key:"b" + a, gph:true, q:"A steady tap fills one of these containers. The graph shows the depth of the water as it fills. Which container is it?", pic:gridF({ win:[0, 10, 0, 10], xg:1, yg:1, sq:30, sqy:20, fs:12.5, xf:() => "", yf:() => "", xt:"Time", yt:"Depth of the water", aria:`The depth against time: a graph that ${JW[a][0]}` }, [{ fn:x => 9.4 * fillR(a)(x / 10), from:0, to:10, c:TEA, sw:3.4 }]), opts:L.map(jarO), whys:[null].concat(L.slice(1).map(z => `That one ${JW[z][1]}, so its graph ${JW[z][0]}.`)), why:() => `The graph ${JW[a][0]}. So the container ${JW[a][1]}.${a === "straight" ? "" : " Where it is narrow, the depth goes up quickly."}` });
  return MC({ cat:"dc-jar", key:"j" + a, gph:true, q:`A steady tap fills ${J.nm}. Which graph shows the depth of the water as it fills?`, pic:jarS(a), opts:L.map(mgJ), whys:[null].concat(L.slice(1).map(z => `That graph ${JW[z][0]}. The container would be one that ${JW[z][1]}.`)), why:() => whyJ(a) });
}
function dcJarD(level){
  const a = turnR("jd" + level, level === "medium" ? ["cone", "wide", "bottle", "straight"] : ["bottle", "round", "waist"]), J = JARS[a], k = J.k, f = fillR(a), n = k.length, tn = n > 1 ? turnJ(a) : 1, hm = n > 1 ? f(tn) : 1;
  const D = { X:6, ts:n > 1 ? [0, 3, 6] : [0, 6], k, y0:ZERO("it is empty"), it:"the depth", yt:"Depth of the water", xt:"Time", ans:{ y:n > 1 ? [0, a === "bottle" ? .5 : .46, .92] : [0, .92], L:k.map(z => z[1] * 2.2) }, pl:{ sq:58, sqy:40 } };
  return withP(CURVQ({ cat:"dc-jar", key:"d" + a, q:`A steady tap fills ${J.nm}, from empty to full. Draw the depth of the water.`, why:() => whyJ(a) }, D), jarS(a));
}

/* ---------- a trip ---------- */
const TRD = [
  { id:"bus", s:"A bus is at its first stop.", it:"its distance from the first stop", k:[[1, 1], [1, 0], [1, -1]], v:[0, .2, .72, .92], st:ZERO("it is at the first stop"), p:"It sets off and speeds up. Then it drives at a steady speed. Then it slows down until it stops at the next stop." },
  { id:"jog", s:"Leo is at training, a long way from home.", it:"his distance from home", ax:"Distance from home", k:[[-1, 0], [-1, -1]], v:[.92, .4, 0], st:TOPS("he is a long way from home"), en:[0, .1, "It has to end at 0: he gets home."], p:"He jogs home at a steady speed. Near the end he gets tired, and slows down until he gets home." },
  { id:"shop", s:"Mia is at home.", it:"her distance from home", ax:"Distance from home", k:[[1, 0], [0, 0], [-1, 0]], v:[0, .8, .8, 0], st:ZERO("she is at home"), en:[0, .1, "It has to end at 0: she gets home."], p:"She walks to the shops at a steady speed. She spends some time there. Then she walks home at a steady speed." },
  { id:"ride", s:"Zara is at home with her bike.", it:"her distance from home", ax:"Distance from home", k:[[1, 1], [1, 0], [0, 0]], v:[0, .25, .85, .85], st:ZERO("she is at home"), p:"She sets off and speeds up. Then she rides at a steady speed. Then she stops to talk to a friend." },
  { id:"back", s:"Noah is at the beach, a long way from home.", it:"his distance from home", ax:"Distance from home", k:[[0, 0], [-1, 1], [-1, 0]], v:[.9, .9, .62, 0], st:TOPS("he is a long way from home"), en:[0, .1, "It has to end at 0: he gets home."], p:"He waits for a while. Then he sets off for home on his scooter, and speeds up. Then he goes at a steady speed until he gets home." },
  { id:"tr4", s:"A train is at a station.", it:"its distance from the station", k:[[1, 1], [1, 0], [1, -1], [0, 0]], v:[0, .2, .62, .85, .85], st:ZERO("it is at the station"), p:"It sets off and speeds up. It goes at a steady speed. It slows down until it stops. Then it waits.", sp:true },
  { id:"out4", s:"Ava is at home.", it:"her distance from home", ax:"Distance from home", k:[[1, 1], [1, -1], [0, 0], [-1, 0]], v:[0, .45, .85, .85, 0], st:ZERO("she is at home"), en:[0, .1, "It has to end at 0: she gets home."], p:"She sets off on her bike and speeds up. She slows down until she stops at the park. She stays there. Then she rides home at a steady speed.", sp:true }
];
function dcTrip(level){
  const Z = turnR("td" + level, level === "spicy" ? TRD.filter(z => z.sp || ["ride", "back"].includes(z.id)) : TRD.filter(z => !z.sp)), D = DofM(Object.assign({ ax:cap(Z.it.replace(/^(its|her|his) /, "")) }, Z));
  return CURVQ({ cat:"dc-trip", key:Z.id, q:`${Z.s} ${Z.p} Draw ${Z.it}.`, why:() => `${WHYM(Z)} Speeding up gets steeper, slowing down gets flatter, and a steady speed is straight.` }, D);
}

/* ---------- somebody's graph: which check does it fail? ---------- */
const CHK3 = ["It starts in the wrong place", "It goes the wrong way", "It is steepest in the wrong place", "Nothing is wrong"];
function dcLook(level){
  const w = turnR("lk", ["start", "bend", "bend", "way", null]), Z = dstR(null, z => w === "way" ? z.c === 1 : w === "bend" ? z.K[1] !== 0 : w === "start" ? z.c < 2 : true), D = DofS(Z), who = pick(PEOPLE), st = w === "way" ? { y:[.45, .06], L:D.ans.L } : w ? wrongD(Z, w) : { y:Z.v, L:D.ans.L }, right = w === "start" ? 0 : w === "way" ? 1 : w === "bend" ? 2 : 3, named = !early(level), why = w ? whyW(Z, w) : `${PLANW(D)} That is what ${who}’s graph does.`;
  const wn = i => i === right ? null : i === 3 ? why : i === 0 ? `It starts ${hiW(st.y[0])}, and that is right.` : i === 1 ? `It goes ${upR(Math.sign(st.y[1] - st.y[0]))}, and that is right.` : `It is ${Z.K[1] ? steepAt(Z.K) : "a straight line"}, and that is right.`;
  return MC({ cat:"dc-look", key:"l" + Z.id, keep:true, right, q:`${wordsD(Z, named)} ${who} drew ${Z.it}. Is anything wrong with the graph?`, pic:cvPic(D, st, { pl:{ sq:54, sqy:38 }, steps:early(level) }), pic2:w ? () => cvPic(D, D.ans, { pl:{ sq:54, sqy:38 }, steps:true, c:GRNR }) : null, opts:CHK3, whys:CHK3.map((_, i) => wn(i)), why:() => why });
}

/* ---------- what does the graph say? ---------- */
const SAYG = [
  { it:"the water in a tank", ax:"Water in the tank", up:"It fills", dn:"It empties", x:"minute" }, { it:"the number of people in a hall", ax:"People in the hall", up:"People come in", dn:"People leave", x:"minute" }, { it:"the temperature of an oven", ax:"Temperature", up:"It heats up", dn:"It cools down", x:"minute" }, { it:"how far a cyclist is from home", ax:"Distance from home", up:"She rides away", dn:"She comes back", x:"minute" }
];
const sayG = (Z, [d, t]) => `${d > 0 ? Z.up : Z.dn} ${t > 0 ? "slowly at first, and then faster and faster" : t < 0 ? "quickly at first, and then more and more slowly" : `at the same rate all the time`}`;
function dcSay(level){
  const Z = turnR("sy", SAYG), two = level === "spicy", k = two ? pick([[[1, 1], [1, -1]], [[1, -1], [-1, 1]], [[-1, -1], [1, 1]], [[1, 0], [-1, -1]], [[-1, 1], [1, 0]]]) : [kindD5("say")];
  const y = { "1,1/1,-1":[.05, .5, .94], "1,-1/-1,1":[.05, .92, .05], "-1,-1/1,1":[.92, .15, .92], "1,0/-1,-1":[.05, .92, .15], "-1,1/1,0":[.92, .15, .92] }[k.map(z => z.join()).join("/")] || (k[0][0] > 0 ? [.05, .92] : [.92, .08]), D = { X:6, ts:two ? [0, 3, 6] : [0, 6], k, yt:Z.ax, xt:"Time", ans:{ y, L:k.map(z => z[1] * 2.4) } };
  const fl = a => a[1] ? [a[0], -a[1]] : [a[0], pick([1, -1])], hw = t => t > 0 ? "slowly at first, then fast" : t < 0 ? "fast at first, then slowly" : "at the same rate all the time", vb = z => z[0] > 0 ? Z.up : Z.dn, T = K => two ? `${vb(K[0])}: ${hw(K[0][1])}. Then ${lc(vb(K[1]))}: ${hw(K[1][1])}` : sayG(Z, K[0]), O = two ? [[fl(k[0]), k[1]], [k[0], fl(k[1])], [fl(k[0]), fl(k[1])]] : [[fl(k[0])], [[-k[0][0], k[0][1]]], [k[0][1] ? [k[0][0], 0] : [k[0][0], -1]]];
  const wy = K => { const i = K.findIndex((z, j) => !sameK(z, k[j])), a = k[i], b = K[i], pr = two ? `In the ${PARTW(2)[i]} part, the` : "The"; return a[0] !== b[0] ? `The graph goes ${upR(a[0])}.` : `${pr} graph ${a[1] > 0 ? "gets steeper, so the change is faster and faster" : a[1] < 0 ? "gets flatter, so the change is slower and slower" : "is straight, so the rate stays the same"}.`; };
  const u = optsD([[T(k)]].concat(O.map(K => [T(K), wy(K)])), 4);
  return MC({ cat:"dc-say", key:"s" + Z.ax, q:`This graph shows ${Z.it}. What does it say?`, pic:cvPic(D, D.ans, { pl:{ sq:54, sqy:38 } }), pic2:() => cvPic(D, D.ans, { pl:{ sq:54, sqy:38 }, steps:true }), opts:u.opts, whys:u.whys, why:() => two ? k.map((z, i) => `${cap(PARTW(2)[i])} part: ${sayK(z)}.`).join(" ") : `The graph ${sayK(k[0])}.` });
}

/* ---------- draw the other side of the story ---------- */
const OTHD = { bridge:["how far the stone has fallen", "Distance fallen", "it hasn’t fallen yet"], book:["how many pages Ella has read", "Pages read", "she hasn’t read any yet"], soup:["how much the soup has cooled", "Drop in temperature", "it hasn’t cooled yet"], med:["how much medicine has been used up", "Medicine used up", "none has been used up yet"], ice:["how much ice has melted", "Ice melted", "none has melted yet"], matt:["how much air has come out", "Air that has come out", "none has come out yet"] };
function dcOther(level){
  const Z = dstR(pick([[-1, 1], [-1, -1]]), z => !!OTHD[z.id]), [q, ax, w0] = OTHD[Z.id], [, t] = Z.K, D = DofS(Z, { k:[[1, t]], y0:ZERO(w0), en:null, it:q, yt:ax, ans:{ y:[0, r6(Z.v[0] - Z.v[1])], L:[t * 2.6] }, pl:{ sq:54, sqy:36 } });
  return withP(CURVQ({ cat:"dc-other", key:Z.id, q:`${Z.s} The small graph shows ${Z.it}. Now draw ${q}.`, why:() => `It starts at 0 and goes up. The steps are the same size as in the first graph, so they ${stR(t)} here too.` }, D), cvPic(DofS(Z), { y:Z.v, L:[t * 2.6] }, { pl:{ sq:30, sqy:24, fs:12 } }));
}
/* =====================================================================
   MIXED: questions that need two ideas at once — which kind of variation
   it is, and how it changes
   ===================================================================== */
/* a story: direct or inverse, and so how it changes */
const RXS = [
  { d:1, s:"Kai is paid by the hour.", x:"the time he works", y:"his pay" }, { d:1, s:"A tap runs at the same rate all the time.", x:"the time it runs", y:"the water that comes out" }, { d:1, s:"Mandarins cost $4 a kilogram.", x:"the mass you buy", y:"the cost" }, { d:1, s:"A recipe is made for more and more people.", x:"the number of serves", y:"the flour you need" },
  { d:-1, s:"A trip is 100 km long.", x:"the speed", y:"the time it takes" }, { d:-1, s:"Friends share a $60 bill equally.", x:"the number of friends", y:"what each one pays" }, { d:-1, s:"A team paints a hall, and everyone works at the same rate.", x:"the number of painters", y:"the time it takes" }, { d:-1, s:"A bag of hen feed is shared equally.", x:"the number of hens", y:"the time it lasts" }
];
function rxStory(level){
  const Z = turnR("rx", RXS), v = Z.d > 0 ? "dir" : "inv", why = Z.d > 0 ? `Twice as much of ${Z.x} means twice ${Z.y}.` : `Twice as much of ${Z.x} means half ${Z.y}.`;
  return FORMQ({ cat:"rx-both", key:"rx" + Z.y, q:`${Z.s} Think about how ${Z.y} depends on ${Z.x}.`, why:() => Z.d > 0 ? `${why.replace("Twice as much of ", "Twice ")} So it is a direct variation: a straight line up from (0, 0), and the same step every time.` : `${why.replace("Twice as much of ", "Twice ")} So it is an inverse variation: it goes down, by less and less each time.` }, [
    rowKeep("It is", v, [["dir", "a direct variation"], ["inv", "an inverse variation"]]),
    rowKeep(`As ${Z.x} increases, ${Z.y} is`, Z.d > 0 ? "a" : "c", [["a", "increasing at a constant rate", "It goes down, not up."], ["b", "decreasing at a constant rate", Z.d > 0 ? "It goes up, not down." : "It goes down by a lot at first, and then by less and less."], ["c", "decreasing at a decreasing rate", "It goes up, not down."]])]);
}
/* always, sometimes or never: about every direct or inverse variation (k positive) */
const RXT = [["Direct variation increases at a constant rate.", true, "The graph of a direct variation is a straight line, so every step is the same."], ["Inverse variation decreases at a constant rate.", false, "The graph of an inverse variation bends: its steps get smaller and smaller."], ["Inverse variation decreases at a decreasing rate.", true, `Try an inverse variation with ${EQ0(`${K_} = 24`)}: 24, 12, 8. The steps are 12, then 4.`], ["If something decreases at a constant rate, it is an inverse variation.", false, "A candle burns down at a constant rate, but that isn’t an inverse variation: its graph is a straight line."], ["If something increases at a constant rate, it is a direct variation.", false, "The cost of a taxi that charges $5 to start increases at a constant rate, but it isn’t a direct variation: it doesn’t start at 0."], ["The constant rate of a direct variation is its value of " + K_ + ".", true, `In ${vrH(DIRV(3))}, ${Y_} goes up by 3 for every 1 along.`], ["Inverse variation gets to 0 in the end.", false, "An inverse variation gets closer and closer to 0. But 24 divided by any number is never 0."]];
function rxTrue(level){
  const L = shuffle(RXT), a = L.filter(z => z[1]).slice(0, 2), b = L.filter(z => !z[1]).slice(0, 2), R = shuffle(a.concat(b));
  return SORTQ({ cat:"rx-true", key:"rxt", q:`Are these true for every variation where ${K_} is positive?`, why:() => R.map((z, i) => z[2]).join(" "), nudge:"Try some numbers, or think about the graph." }, R.map(z => [z[0], z[1] ? "t" : "f"]), [["t", "true"], ["f", "false"]]);
}
/* find k, then the change: y = k/x from one pair, how much does y drop from x1 to x2? */
function rxDrop(level){
  const k = pick([60, 120, 240]), x0 = pick([2, 4, 5]), y0 = k / x0, a = pick([1, 2, 3]), b = a + 1, c = pick([4, 5]), e = c + 1, f = x => k / x, s1 = r6(f(a) - f(b)), s2 = r6(f(c) - f(e));
  return FORMQ({ cat:"rx-drop", key:"rxd", calc:true, q:`${Y_} varies inversely as ${X_}. When ${EQ0(`${X_} = ${vs(x0)}`)}, ${EQ0(`${Y_} = ${vs(y0)}`)}. How much does ${Y_} drop?`, why:() => `${K_} is ${NW(`${vs(x0)} × ${vs(y0)} = ${vs(k)}`)}. From ${vs(f(a))} to ${vs(f(b))} is ${vs(s1)}, and from ${vs(f(c))} to ${vs(f(e))} is only ${vs(s2)}: ${Y_} is ${nmRB(-1, -1)}.` }, [
    rowNum(`From ${EQ0(`${X_} = ${a}`)} to ${EQ0(`${X_} = ${b}`)}`, s1, { w:"co", slips:slipL(s1, [[f(b), `That is the new value of ${Y_}. How much less is it than ${vs(f(a))}?`], [f(a), `That is ${Y_} when ${X_} is ${a}.`]]) }), rowNum(`From ${EQ0(`${X_} = ${c}`)} to ${EQ0(`${X_} = ${e}`)}`, s2, { w:"co", slips:slipL(s2, [[f(e), `That is the new value of ${Y_}. How much less is it than ${vs(f(c))}?`], [s1, `The drops aren’t the same: work out both values of ${Y_}.`]]) }), rowRate(-1, -1, "it", null, `So ${Y_} is decreasing at`)]);
}
/* a graph that isn't a direct variation, but is still constant */
function rxLine(level){
  const m = pick([2, 3, 4, 5]), c = pick([4, 5, 6, 8]), xs = [0, 1, 2, 3, 4], start = Math.random() < .5, ys = xs.map(x => m * x + (start ? c : 0)), T = tabQ([[X_].concat(xs.map(x => vs(x))), [Y_].concat(ys.map(v => vs(v)))]);
  return FORMQ({ cat:"rx-both", key:"rxl", q:"Look at the pairs in the table.", pic:T, why:() => `Every step is ${m}, so the rate is constant. ${start ? `But when ${X_} is 0, ${Y_} is ${c}, so doubling doesn’t work: it isn’t a direct variation.` : `And it starts at 0, so it is a direct variation with ${EQ0(`${K_} = ${m}`)}.`}` }, [
    rowKeep(`${Y_} is increasing at`, "c", [["i", "an increasing rate", "Look at how big each step is."], ["s", "a decreasing rate", "Look at how big each step is."], ["c", "a constant rate"]]), rowYN("Is it a direct variation?", !start, start ? `Double ${X_} from 1 to 2: ${Y_} goes from ${ys[1]} to ${ys[2]}. That isn’t double.` : `Double ${X_} from 1 to 2: ${Y_} goes from ${ys[1]} to ${ys[2]}, which is double.`)]);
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
  const GRN = PLN.green;
  /* =====================================================================
     RATES OF CHANGE — the paper's sections (tools/rates-quiz/ws/roc.js).
     The rate with its units, from a graph (A). Constant or not, from the
     steps (B). Name the change (C). The four names, their graphs and their
     stories (D). Where is it changing fastest (E)? Tell the story of a
     trip with straight and curved parts (F). Draw it from the words: one
     part (G), then a story in parts (H). Containers and their graphs (I).
     10 more: inverse variation changes by less and less (J). Direct and
     inverse variation, side by side (K). A mistake (L). Fluency (M).
     Extensions, beyond the dot points for MA5-RAT-P-02: average rates (N)
     and changing the units of a rate (O).
     ===================================================================== */
  const PPR = (svg, k) => mmW(svg, k * DK()), PPN = (svg, k) => mmW(svg, k * Math.min(1, DK())), PCR = (C, how, k) => PPR(picR(C, how, { fs:14 }), k || .19), rtS = (C, v) => `${valR(C, Math.abs(v))} every ${C.x1}`;
  /* words to circle inside a table */
  const CWR = (labs, ok, key) => `<span class="rgC">${labs.map((w, j) => `<span class="cw${key && j === ok ? " hitC" : ""}">${w}</span>`).join("")}</span>`;
  const IDR = ["increasing", "decreasing"], RTW = ["an increasing rate", "a decreasing rate", "a constant rate"], tI = t => t > 0 ? 0 : t < 0 ? 1 : 2;
  /* the two circles that make a name; or a line to write it on */
  const NAMR = (it, [d, t], key, L_, lab) => L_ < 2 ? RING(lab || `${cap(it)} is`, IDR, d > 0 ? 0 : 1, key) + RING("at", t ? RTW.slice(0, 2) : RTW, tI(t), key) : PLK(lab || `${cap(it)} is`, nmR(d, t), key);
  /* a label that wraps, with its line underneath */
  const LNR = (lab, v, key) => key ? PLK(lab, v, key) : `<div class="mrow ind lq"><span class="wd">${lab}</span><span class="ln"></span></div>`;
  /* a table with a row of steps: blank says which rows are for the student */
  const STT = (rows, key) => TBi(rows.map(r => r.st ? { h:r.h, v:[""].concat(r.v), b:[false].concat(r.v.map(() => true)) } : r), key, "stpT");
  const sgS = v => `${v > 0 ? "+" : "−"}${vs(Math.abs(v), 2)}`;

  /* ---------- A: the rate, with its units ---------- */
  const TWOL = [
    { id:"candle", s:"Two candles are lit at the same time.", x1:"hour", xn:"hours", u:"cm", yt:"Height (cm)", A:[24, -4], B:[18, -2], X:6, Y:24, yg:2, at:3 },
    { id:"tank", s:"Tank A is being filled. Tank B is being emptied.", x1:"minute", xn:"minutes", u:"L", yt:"Water (L)", A:[0, 40], B:[300, -20], X:8, Y:350, yg:50, at:5 },
    { id:"bank", s:"Ana saves some money every week. Ben spends some of his every week.", x1:"week", xn:"weeks", $:true, yt:"Money ($)", A:[40, 20], B:[220, -10], X:10, Y:240, yg:20, at:6 },
    { id:"walk", s:"Ana walks from her home to school. At the same time, Ben walks from the school to Ana’s home.", x1:"minute", xn:"minutes", u:"m", yt:"Distance from Ana’s home (m)", A:[0, 80], B:[1000, -120], X:8, Y:1000, yg:100, at:5 },
    { id:"drone", s:"Drone A is going up. Drone B is coming down.", x1:"second", xn:"seconds", u:"m", yt:"Height (m)", A:[10, 5], B:[90, -15], X:6, Y:100, yg:10, at:4 }
  ];
  const twoP = (z, c) => { const ln = (L, col, n) => { const f = x => L[0] + L[1] * x, e = L[1] < 0 ? Math.min(z.X, -L[0] / L[1]) : z.X; return [{ fn:f, from:0, to:e, c:col, sw:3 }, { raw:g => { const x = z.X * .13, u = L[1] > 0 ? 1 : 1; return `<text x="${f1q(g.X(x))}" y="${f1q(g.Y(f(x)) - g.f * .75)}" font-size="${g.f + 4}" font-weight="800" class="halo ui" text-anchor="middle" fill="${col}">${n}</text>`; } }]; };
    return gridF({ win:[0, z.X, 0, z.Y], xg:1, yg:z.yg, ye:z.Y / z.yg > 8 ? 2 : 1, sq:clamp(330 / z.X, 34, 56), sqy:clamp(230 / (z.Y / z.yg), 19, 34), fs:14, xt:cap(z.xn), yt:z.yt, yf:z.$ ? money : null, aria:"Two straight-line graphs, A and B" }, [...ln(z.A, "#0f766e", "A"), ...ln(z.B, "#1d4ed8", "B"), c ? { dots:[[z.at, z.A[0] + z.A[1] * z.at]], c:GRN, r:5 } : null].filter(Boolean)); };
  function wRate(level, i, o, used){
    const li = LVI[level], n = nth(used, "A" + li);
    if(li === 3){
      const z = uniq(used, () => pick(TWOL), z => "A2" + z.id); if(!z) return null; const nm = L => `${DNR[L[1] > 0 ? 1 : -1]} at ${rtS(z, L[1])}`, y = z.A[0] + z.A[1] * z.at, fa = Math.abs(z.A[1]) > Math.abs(z.B[1]) ? "A" : "B";
      return drawnQ("two" + z.id, { cc:"wsRoc", ask:z.s, fig:() => PPR(twoP(z), .185), figKey:() => PPR(twoP(z, true), .185), steps:(L_, key) => PLK("A is", nm(z.A), key) + PLK("B is", nm(z.B), key) + LNR("Which one changes faster? How can you see that?", `${fa}: its line is steeper`, key) + PLK("They are the same after", `${xwR(z, z.at)}: ${valR(z, y)}`, key), why:"The gradient of each line is its rate of change. Read how far it goes up or down for 1 along." });
    }
    const up = n % 2 === 0, C = uniq(used, () => conR((c, z) => z.fam !== "air" && c.m > 0 === up && (li === 0 ? c.dx === 1 && isInt(c.m) : li === 1 ? isInt(c.m) : !isInt(c.m) || c.dx > 1)), c => "A" + c.fam); if(!C) return null;
    const a = Math.abs(C.m), st = r6(a * C.dx), d = up ? 1 : -1, U = C.$ ? "" : C.u, one = C.x1, dv = C.c === 0;
    return drawnQ("rt" + C.fam, { cc:"wsRoc", ask:C.say, fig:() => PCR(C, null), figKey:() => PCR(C, "at"), steps:(L_, key) => (L_ < 2 ? (C.dx > 1 ? LBX(key, `<span class="wdS">${cap(everyR(C))}, it goes ${upR(d)} by</span>`, C.$ ? "$" : "", B_(vs(st)), U) + LBX(key, `<span class="wdS">So the rate is</span>`, C.$ ? "$" : "", B_(vs(a, 3)), `<span class="wdS">${U} every ${one}.</span>`) : LBX(key, `<span class="wdS">The rate is</span>`, C.$ ? "$" : "", B_(vs(a, 3)), `<span class="wdS">${U} every ${one}.</span>`)) + RING(`${cap(C.it)} is`, IDR, up ? 0 : 1, key)
        : PLK("The rate, with its units:", rtS(C, a), key) + RING(`${cap(C.it)} is`, IDR, up ? 0 : 1, key)) + (li ? (L_ < 2 ? RING("Is it a direct variation?", ["yes", "no"], dv ? 0 : 1, key) : LNR("Is it a direct variation? How do you know?", dv ? "Yes: a constant rate that starts at 0" : up ? `No: it starts at ${valR(C, C.c)}, not at 0` : "No: it starts above 0 and goes down", key)) : ""),
      why:`${C.dx > 1 ? `${NW(`${vs(st)} ÷ ${vs(C.dx)} = ${vs(a, 3)}`)}. ` : ""}${factS(C)} is ${DNR[d]} at a constant rate, because the graph is a straight line.${li ? dv ? " It starts at 0, so it is a direct variation too." : ` It starts at ${valR(C, C.c)}, so it isn’t a direct variation.` : ""}` });
  }

  /* ---------- B: constant, or not? ---------- */
  function lstB(t, d, li){
    let D; if(t === 0) D = Array(4).fill(pick(li < 2 ? [3, 5, 8, 12, 20, 25] : [1.5, 2.5, 12.5, .4, 15])); else { const b = pick([[2, 4, 6, 8], [1, 3, 5, 7], [2, 4, 8, 16], [3, 6, 9, 12], [5, 10, 15, 20], [2, 5, 8, 11]].concat(li < 2 ? [] : [[.5, 1, 1.5, 2], [1, 2, 4, 8]])); D = t > 0 ? b : b.slice().reverse(); }
    const s = r6(D.reduce((a, v) => a + v, 0)), y0 = d > 0 ? pick([0, 4, 10, 25]) : r6(s + pick([0, 5, 10])), ys = D.reduce((a, v) => a.concat(r6(a[a.length - 1] + d * v)), [y0]); return { ys, D, t };
  }
  /* the times aren't equally spaced: [times, values, t]. The steps look one way, and the rate is another */
  const UNEV = [[[0, 1, 3, 6], [0, 4, 12, 24], 0], [[0, 1, 3, 6], [0, 6, 12, 18], -1], [[0, 1, 3, 4], [40, 30, 10, 0], 0], [[0, 3, 5, 6], [60, 45, 35, 30], 0], [[0, 4, 6, 7], [0, 8, 16, 24], 1], [[0, 2, 3, 5], [0, 2, 5, 15], 1], [[0, 1, 3, 6], [50, 40, 30, 21], -1], [[0, 2, 5, 9], [5, 11, 20, 32], 0]];
  function wCon(level, i, o, used){
    const li = LVI[level], g = v => NW(v.map(x => vs(x)).join(",&ensp;"));
    if(li === 3){
      const Z = shuffle([0, 0, 1, -1]).map(t => uniq(used, () => pick(UNEV.filter(z => z[2] === t)), z => "Bu" + z)); if(Z.some(z => !z)) return null;
      return drawnQ("bu" + Z, { full:true, cc:"wsRoc", ask:"The measurements weren’t taken at equal times. How much does it change every second, from each time to the next? Is the rate increasing, decreasing or constant?", steps:(L_, key) => TQ(["Seconds", "Metres", "Change every second", "The rate is"], Z.map(([x, y, t]) => [g(x), g(y), { a:g(y.slice(1).map((v, j) => r6(Math.abs(v - y[j]) / (x[j + 1] - x[j])))) }, CWR(["increasing", "decreasing", "constant"], tI(t), key)]), key, "conT unT"), why:"Divide each step in metres by its step in seconds. Equal steps in metres don’t mean a constant rate if the times are different." });
    }
    const kn = li === 0 ? [[0, 1], [0, -1], [1, 1], [-1, 1]] : [[0, 1], [0, -1], [1, 1], [-1, 1], pick([[1, -1], [-1, -1]])], R = shuffle(kn).map(([t, d]) => uniq(used, () => lstB(t, d, li), z => "B" + z.ys)); if(R.some(z => !z)) return null;
    return drawnQ("con" + R.map(z => z.ys), { full:true, cc:"wsRoc", ask:`Each list was measured once every minute. Write the steps. ${li ? "Is the rate increasing, decreasing or constant?" : "Is the rate constant?"}`, steps:(L_, key) => TQ(["The numbers", "The steps", li ? "The rate is" : "The rate is"], R.map(z => [g(z.ys), { a:g(z.D) }, li ? CWR(["increasing", "decreasing", "constant"], tI(z.t), key) : CWR(["constant", "not constant"], z.t ? 1 : 0, key)]), key, "conT"), why:"The rate is the size of each step. It is constant when every step is the same, whether the numbers go up or down." });
  }

  /* ---------- C: name the change ---------- */
  /* a story in two parts, with numbers. f when it changes fastest */
  const TWOP = [
    { id:"sun", s:"Scientists measured sunflowers as they grew. These are their average heights.", it:"the height", h:["Day", "Height (cm)"], xs:[0, 14, 28, 42, 56, 70], ys:[18, 68, 131, 206, 247, 254], k:[[1, 1], [1, -1]], f:"between day 28 and day 42" },
    { id:"tide", s:"It is low tide at a jetty. The water rises for 6 hours, until high tide.", it:"the depth", h:["Hours", "Depth (m)"], xs:[0, 1, 2, 3, 4, 5, 6], ys:[.4, .5, .7, 1, 1.3, 1.5, 1.6], k:[[1, 1], [1, -1]], f:"between 2 and 4 hours" },
    { id:"hit", s:"A ball is hit straight up. It goes up, and it comes back down.", it:"its height", h:["Seconds", "Height (m)"], xs:[0, 1, 2, 3, 4, 5, 6], ys:[0, 25, 40, 45, 40, 25, 0], k:[[1, -1], [-1, 1]], f:"in the first second and the last second" },
    { id:"flu", s:"A school keeps count of how many students have had the flu so far this winter.", it:"the total", h:["Week", "Total"], xs:[0, 1, 2, 3, 4, 5, 6], ys:[2, 6, 20, 52, 84, 98, 102], k:[[1, 1], [1, -1]], f:"between week 2 and week 4" },
    { id:"day", s:"The temperature is measured every 2 hours on a winter’s day, from 6 am.", it:"the temperature", h:["Hours after 6 am", "Temperature (°C)"], xs:[0, 2, 4, 6, 8, 10], ys:[4, 5, 8, 12, 15, 16], k:[[1, 1], [1, -1]], f:"between 10 am and 12 noon" }
  ];
  function wName(level, i, o, used){
    const li = LVI[level], n = nth(used, "C" + li);
    if(li === 3){ const Z = uniq(used, () => pick(TWOP), z => "C2" + z.id); if(!Z) return null; const D = HC.difs(Z.ys); return drawnQ("c2" + Z.id, { full:true, cc:"wsRoc", ask:Z.s, steps:(L_, key) => STT([{ h:Z.h[0], v:Z.xs }, { h:Z.h[1], v:Z.ys.map(v => vs(v)) }, { h:"Step", st:true, v:D.map(sgS) }], key) + PLK(`At first ${Z.it} is`, nmR(...Z.k[0]), key) + PLK(`Then ${Z.it} is`, nmR(...Z.k[1]), key) + PLK("It is changing fastest", Z.f, key), why:"Look for the place where the steps stop getting bigger, or stop getting smaller. That is where the name changes." }); }
    const C = uniq(used, () => storyR(KINDS[(n + (li === 1 ? 2 : li)) % 4], z => !["loan", "views"].includes(z.fam)), c => "C" + c.fam); if(!C) return null;
    const m = Math.min(C.ys.length, 6), xs = C.ys.slice(0, m).map((_, j) => r6(j * C.dx)), ys = C.ys.slice(0, m), D = HC.difs(ys);
    return drawnQ("nm" + C.fam, { cc:"wsRoc", ask:`${C.say}${li === 1 ? " Draw its steps on the graph." : ""}`, fig:li < 2 ? () => PCR(C, li ? null : "at", .165) : null, figKey:li < 2 ? () => PCR(C, "at", .165) : null,
      steps:(L_, key) => STT([{ h:cap(C.xn), v:xs }, { h:C.ax, v:ys.map(v => vs(v)) }, { h:"Step", st:true, v:D.map(sgS) }], key) + NAMR(C.it, C.K, key, L_) + (L_ >= 2 ? LNR("What does that mean here?", C.mean[0], key) : ""), why:li < 2 ? `${factS(C)} goes ${upR(C.K[0])}, and its steps ${stR(C.K[1])}.` : `The first word is about ${C.it}. The second is about its steps: ${listR(D)}.` });
  }

  /* ---------- D: four names ---------- */
  const MNP = { "1,1":"M10 56C40 54 62 40 70 10", "1,-1":"M10 56C15 30 36 13 72 10", "1,0":"M10 54L70 12", "-1,1":"M10 10C44 12 64 28 70 56", "-1,-1":"M10 10C16 40 36 53 72 55", "-1,0":"M10 12L68 54" };
  const mnR = (k, l, w) => `<span class="mnP"><b>${l}</b><svg viewBox="0 0 80 66" width="${((w || 24) * DK()).toFixed(1)}mm" height="${((w || 24) * .825 * DK()).toFixed(1)}mm" aria-hidden="true"><path d="M10 4V58H76" fill="none" stroke="#475569" stroke-width="1.6"/><path d="${MNP[k]}" fill="none" stroke="#0f172a" stroke-width="2.6" stroke-linecap="round"/></svg></span>`;
  function wFour(level, i, o, used){
    const li = LVI[level], K = li === 0 ? KINDS : li === 3 ? KINDS.concat(CONK) : KINDS.concat([pick(CONK)]), Z = K.map(k => uniq(used, () => pick(DST.filter(z => sameK(z.K, k))), z => "D" + z.id)); if(Z.some(z => !z)) return null;
    const S = shuffle(Z), G = shuffle(K), lt = k => "ABCDEF"[G.indexOf(k)], num = k => S.findIndex(z => z.K === Z[K.indexOf(k)].K) + 1, W = ["get bigger", "get smaller"].concat(li ? ["stay the same"] : []), R = shuffle(K);
    return drawnQ("four" + Z.map(z => z.id), { full:true, cc:"wsRoc", ask:li < 2 ? "Match each name with its graph and its story." : "Name the change in each story. Which graph is it?", body:() => `<div class="mnR">${G.map((k, j) => mnR(k.join(), "ABCDEF"[j], K.length > 5 ? 19 : 24)).join("")}</div><ol class="stL">${S.map(z => `<li>${z.s} ${z.p}</li>`).join("")}</ol>`,
      steps:(L_, key) => li < 2 ? TQ(["The name", "Its steps", "Graph", "Story"], R.map(k => [cap(nmR(...k)), CWR(W, tI(k[1]), key), { a:lt(k) }, { a:num(k) }]), key, "namT") : TQ(["Story", "What changes", "The name", "Graph"], S.map((z, j) => [String(j + 1), z.it, { a:nmR(...z.K) }, { a:lt(K.find(k => sameK(k, z.K))) }]), key, "namT nmS"), why:"The first word says whether it goes up or down. The second says whether its steps get bigger, get smaller or stay the same." });
  }

  /* ---------- E: where is it changing fastest? ---------- */
  function wFas(level, i, o, used){
    const li = LVI[level], it = freshIt(used, () => hcFast(level)); if(!it) return null; const op = it.steps[0].opts, a = op.findIndex(z => z.ok), lo = it.steps[0].lowI == null ? -1 : it.steps[0].lowI;
    const slow = li >= 2 && lo >= 0;
    return drawnQ("fas" + it.key, { it, cc:"wsRoc", ask:paperText(it.q), fig:() => PPR(it.pic, .185), figKey:() => PPR(typeof it.pic2 === "function" ? it.pic2() : it.pic2, .185), steps:(L_, key) => RING("Fastest at", ["A", "B", "C", "D"], a, key) + (slow ? RING("Slowest at", ["A", "B", "C", "D"], lo, key) : "") + LNR("How can you tell from the graph?", "Fastest is where it is steepest: the steps are biggest there", key), why:"How high the graph is doesn’t matter. Highest is most, and steepest is fastest." });
  }

  /* ---------- F: tell the story of a trip ---------- */
  function wTri(level, i, o, used){
    const li = LVI[level], R = uniq(used, () => tripR(li), r => "F" + r.C.sh) || uniq(used, () => tripR(li), r => "F" + r.C.sh + r.C.who); if(!R) return null; const C = R.C, who = C.who.replace(/^A /, "the "), He = cap(C.he), S = R.P.map((p, j) => sentT(R, j)), KW = ["speeding up", "steady speed", "slowing down", "not moving"], kx = p => ({ faster:0, steady:1, slower:2, stop:3 })[p.k];
    const ends = key => LBX(key, `<span class="wdS">${He} starts</span>`, B_(vs(R.P[0].d0)), `<span class="wdS">m from ${C.from}.</span>`) + LBX(key, `<span class="wdS">${He} ends</span>`, B_(vs(R.end)), `<span class="wdS">m from ${C.from}.</span>`);
    const far = Math.max(...R.P.map(p => Math.max(p.d0, p.d1 == null ? 0 : p.d1)), R.end);
    return drawnQ("tri" + C.id, { full:true, side:true, cc:"wsRoc wsTri", ask:li < 2 ? `This graph shows a trip. What is ${who} doing in each part?` : `This graph shows a trip. Tell its story, one sentence for each part.${li === 2 ? "" : " Say which way, and how the speed changes."}`, fig:() => PPN(tripPic(R, false, { fs:14 }), .175), figKey:() => PPN(tripPic(R, true, { fs:14 }), .175),
      steps:(L_, key) => (L_ < 2 ? `<table class="tblP ind triT${DK() > 1 ? " triW" : ""}">${R.P.map(p => `<tr><td class="tq"><b>${p.n}</b></td><td class="tc">${CWR(KW, kx(p), key)}</td></tr>`).join("")}</table>` + ends(key) : (li === 2 ? bankHTML(["sets off", "speeds up", "slows down", "stops", "steady speed", `away from ${C.from}`, `towards ${C.from}`], "Useful words:") : "") + R.P.map((p, j) => LNR(`<b>${p.n}</b>`, S[j], key)).join("") + PLK(`The furthest ${C.he} gets from ${C.from}:`, `${vs(far)} m`, key)),
      why:"Straight is a steady speed. A curve that gets steeper is speeding up, and one that gets flatter is slowing down. Flat is not moving." });
  }

  /* ---------- G: draw it from the words ---------- */
  const PLD = { fs:16 }, drwP = (D, k, F) => (F || PPR)(gridF(Object.assign(cvPlane(D), PLD), D.k.length > 1 && !D.bare ? [cvEdges(D)] : []), k), drwK = (D, k, st, F) => (F || PPR)(cvPic(D, D.ans, { c:GRN, steps:st, pl:PLD }), k);
  const PLN3 = (Z, key) => RING("It starts", CLS, Z.c, key) + RING("It goes", ["up", "down"], Z.K[0] > 0 ? 0 : 1, key) + RING("It is steepest", ["at the start", "at the end", "nowhere"], Z.K[1] < 0 ? 0 : Z.K[1] > 0 ? 1 : 2, key);
  function wDrw(level, i, o, used){
    const li = LVI[level], n = nth(used, "G" + li), kd = [[1, -1], [-1, -1], [1, 1], [-1, 1], [1, 0], [-1, 0]][(n + li * 2) % 6];
    if(li === 3 && n % 2 === 0){ const Z = uniq(used, () => pick(DST.filter(z => OTHD[z.id])), z => "Go" + z.id); if(Z){ const [q, ax] = OTHD[Z.id], D = DofS(Z), t = Z.K[1], Dq = DofS(Z, { ans:{ y:[Z.v[0], Z.v[1]], L:D.ans.L } }), O = { X:6, ts:[0, 6], k:[[1, t]], ans:{ y:[0, r6(Z.v[0] - Z.v[1])], L:[t * 2.6] } };
      return drawnQ("go" + Z.id, { cc:"wsRoc", ask:`${Z.s} The graph shows ${Z.it}. On the same axes, draw ${q}. Then name both changes.`, fig:() => PPR(gridF(Object.assign(cvPlane(D), PLD, { yt:"Amount" }), [{ raw:g => cvLine(D, D.ans, g, "#334155") }]), .165), figKey:() => PPR(gridF(Object.assign(cvPlane(D), PLD, { yt:"Amount" }), [{ raw:g => cvLine(D, D.ans, g, "#334155") + cvLine(O, O.ans, g, GRN) }]), .165), steps:(L_, key) => PLK("The first graph:", nmR(...Z.K), key) + PLK("Your graph:", nmR(1, t), key), why:`${ax}: it starts at 0, and its steps are the same size as the first graph’s, so they ${stR(t)} too.` }); } }
    const Z = uniq(used, () => pick(DST.filter(z => sameK(z.K, kd))), z => "G" + z.id) || uniq(used, () => pick(DST), z => "G" + z.id); if(!Z) return null; const D = DofS(Z), named = li === 1 || li === 2 && n % 2 === 0;
    return drawnQ("dr" + Z.id + li, { cc:"wsRoc", ask:`${wordsD(Z, named)} Draw ${Z.it}.`, fig:() => drwP(D, .165), figKey:() => drwK(D, .165, true), steps:(L_, key) => L_ < 2 ? PLN3(Z, key) : named ? PLK("It is steepest", Z.K[1] ? Z.K[1] > 0 ? "at the end" : "at the start" : "nowhere: it is straight", key) : PLK("Name the change:", nmR(...Z.K), key), why:`${PLANW(D)} Only the shape matters, not the height.` });
  }

  /* ---------- H: a story in parts ---------- */
  function wLon(level, i, o, used){
    const li = LVI[level], n = nth(used, "H" + li), T = li === 3 || li === 2 && n % 2 === 1, Z = uniq(used, () => pick(T ? TRD.filter(z => !z.sp === (li < 3)) : li === 0 ? MLT.filter(z => z.k.length === 2 || ["dive", "bath"].includes(z.id)) : MLT), z => "H" + z.id) || uniq(used, () => pick(MLT.concat(TRD)), z => "H" + z.id); if(!Z) return null;
    const trip = TRD.includes(Z), D = DofM(trip ? Object.assign({ ax:cap(Z.it) }, Z) : Z, { bare:li >= 2 }), P = PARTW(Z.k.length), W = ["straight", "steeper", "flatter"];
    return drawnQ("lo" + Z.id + li, { full:true, side:true, cc:"wsRoc wsLon", ask:`${li === 1 && !trip ? namedM(Z) : `${Z.s} ${Z.p}`} Draw ${Z.it}.`, fig:() => drwP(D, .175, PPN), figKey:() => drwK(D, .175, false, PPN), steps:(L_, key) => L_ < 2 ? TQ(["Part", "It goes", "Its shape"], Z.k.map(([d, t], j) => [cap(P[j]), CWR(["up", "down", "flat"], d > 0 ? 0 : d < 0 ? 1 : 2, key), CWR(W, t > 0 ? 1 : t < 0 ? 2 : 0, key)]), key, "lonT") : li === 2 ? LNR("Mark each part of your graph with a letter. What happens in each part?", Z.k.map((k, j) => `${"ABCD"[j]} ${sayK(k)}`).join("; "), key) : LNR("Which part has a constant rate that isn’t zero? How does your graph show it?", Z.k.some(k => k[0] && !k[1]) ? `The ${P[Z.k.findIndex(k => k[0] && !k[1])]} part: it is straight` : "None: every part that moves is curved", key),
      why:WHYM(Z) });
  }

  /* ---------- I: containers ---------- */
  const jrP = (id, k) => PPR(jarS(id, { fill:0 }), k), jgP = (id, c) => gridF({ win:[0, 1, 0, 1], xg:1 / 6, yg:.2, sq:66, sqy:46, fs:16, xt:"Time", yt:"Depth of the water", xf:() => "", yf:() => "", aria:"The depth of the water against time" }, c ? [{ fn:t => .94 * fillR(id)(t), from:0, to:1, c:c === true ? "#334155" : c, sw:3.4 }] : []);
  const jgM = (id, l) => { const f = fillR(id), P = Array.from({ length:31 }, (_, j) => `${f1q(10 + 60 * j / 30)},${f1q(58 - 48 * f(j / 30))}`).join(" "); return `<span class="mnP"><b>${l}</b><svg viewBox="0 0 80 66" width="${(25 * DK()).toFixed(1)}mm" height="${(20.6 * DK()).toFixed(1)}mm" aria-hidden="true"><path d="M10 4V58H76" fill="none" stroke="#475569" stroke-width="1.6"/><polyline points="${P}" fill="none" stroke="#0f172a" stroke-width="2.6" stroke-linecap="round"/></svg></span>`; };
  function wJar(level, i, o, used){
    const li = LVI[level], n = nth(used, "I" + li);
    if(li < 2){ const J = shuffle(li === 0 ? ["straight", "cone", "wide"] : n % 2 ? ["bottle", "round", "waist", "cone"] : ["straight", "cone", "wide", "bottle"]), G = shuffle(J), sig = "jm" + li + J.slice().sort() + (used.has("jm" + li + J.slice().sort()) ? n : ""); if(n > 1) return null; used.add(sig);
      return drawnQ(sig, { full:true, cc:"wsRoc", ask:"A steady tap fills each container. Which graph shows the depth of its water?", body:() => `<div class="mnR jrG">${G.map((g, j) => jgM(g, "PQRS"[j])).join("")}</div>`, steps:(L_, key) => `<div class="jrR ind">${J.map(id => `<div class="jrC">${jrP(id, .24)}<span class="jrA">graph ${key ? gK("PQRS"[G.indexOf(id)]) : '<span class="ln sh xs"></span>'}</span></div>`).join("")}</div>` + RING("Where a container is narrow, the depth goes up", ["quickly", "slowly"], 0, key), why:J.filter(a => a !== "straight").slice(0, 2).map(a => `${cap(JARS[a].nm)}: the graph ${JW[a][0]}.`).join(" ") }); }
    if(li === 2){ const id = uniq(used, () => pick(["cone", "wide", "bottle", "round"]), z => "I2" + z); if(!id) return null; return drawnQ("jd" + id, { cc:"wsRoc", ask:`A steady tap fills ${JARS[id].nm}. Draw the depth of the water, from empty to full.`, fig:() => `<div class="jrS">${jrP(id, .2)}${PPR(jgP(id), .125)}</div>`, figKey:() => `<div class="jrS">${jrP(id, .2)}${PPR(jgP(id, GRN), .125)}</div>`, steps:(L_, key) => LNR("Where does the depth go up fastest?", { cone:"near the top, where it is narrowest", wide:"near the bottom, where it is narrowest", bottle:"in the neck, where it is narrowest", round:"at the bottom and the top, where it is narrowest" }[id], key), why:whyJ(id) }); }
    const id = uniq(used, () => pick(["bottle", "round", "waist", "wide", "cone"]), z => "I3" + z); if(!id) return null;
    return drawnQ("jb" + id, { cc:"wsRoc", ask:"A steady tap fills a container. This is the graph of the depth of the water. Draw a container that fits it.", fig:() => `<div class="jrS">${PPR(jgP(id, true), .125)}<span class="jrB"></span></div>`, figKey:() => `<div class="jrS">${PPR(jgP(id, true), .125)}${jrP(id, .2)}</div>`, steps:(L_, key) => LNR("How do you know?", `The graph ${JW[id][0]}, so it ${JW[id][1]}`, key), why:"There is more than one right answer. Where the graph is steep the container is narrow, and where it is flatter the container is wide." });
  }

  /* ---------- J: 10 more ---------- */
  const TNS = [
    { id:"d10", s:"A trip is 10 km long.", xs:[10, 20, 30, 40, 50, 60], k:600, h:["Speed (km/h)", "Time (min)", "Time saved"], it:"the time", more:"10 km/h more", u:" min", a:1 },
    { id:"d120", s:"A trip is 120 km long.", xs:[40, 60, 80, 100, 120], k:7200, h:["Speed (km/h)", "Time (min)", "Time saved"], it:"the time", more:"20 km/h more", u:" min" },
    { id:"bill", s:"Some friends share a $60 bill equally.", xs:[1, 2, 3, 4, 5, 6], k:60, h:["People", "Each pays ($)", "Saving"], it:"what each one pays", more:"1 more person", $:true, a:1 },
    { id:"hall", s:"Volunteers put out 240 chairs. They share the work equally.", xs:[1, 2, 3, 4, 5, 6], k:240, h:["Volunteers", "Chairs each", "Fewer chairs"], it:"the number of chairs each", more:"1 more volunteer", u:" chairs", a:1 },
    { id:"taps", s:"One tap takes 48 hours to fill a pool.", xs:[1, 2, 3, 4], k:48, h:["Taps", "Time (h)", "Time saved"], it:"the time", more:"1 more tap", u:" hours" },
    { id:"rect", s:"A rectangle has an area of 72 cm². Its length changes.", xs:[1, 2, 3, 4, 5, 6], k:72, h:["Length (cm)", "Width (cm)", "Step"], it:"the width", more:"1 cm more", u:" cm" }
  ];
  const SPD = [[10, 50, 60, 100, 110], [15, 50, 60, 90, 100], [30, 50, 60, 90, 100], [12, 30, 40, 80, 90], [20, 40, 50, 90, 100]];
  function wTen(level, i, o, used){
    const li = LVI[level];
    if(li === 3){ const z = uniq(used, () => pick(SPD), z => "J3" + z); if(!z) return null; const [d, a, b, c, e] = z, T = v => r6(d * 60 / v), S = [r6(T(a) - T(b)), r6(T(c) - T(e))], w = v => isInt(r6(v * 10)) ? `${vs(v)} min` : `about ${Math.round(v * 60)} s`, m = v => isInt(r6(v * 10)) ? vs(v) : `≈ ${vs(v, 2)}`;
      return drawnQ("sp" + z, { cc:"wsRoc", ask:`A road is ${d} km long. How much time does 10 km/h more save?`, steps:(L_, key) => TQ(["Speed", "Time (min)", "Time saved"], [[NW(`${a} km/h`), { a:m(T(a)) }, ""], [NW(`${b} km/h`), { a:m(T(b)) }, { a:w(S[0]) }], [NW(`${c} km/h`), { a:m(T(c)) }, ""], [NW(`${e} km/h`), { a:m(T(e)) }, { a:w(S[1]) }]], key, "spdT") + LNR("Why isn’t it the same both times?", "The time is decreasing at a decreasing rate", key), why:`Time in minutes is ${NW(`${d} ÷ speed × 60`)}. The time varies inversely as the speed, so the same extra speed saves less and less.` }); }
    const Z = uniq(used, () => pick(TNS.filter(z => li > 0 || z.a)), z => "J" + z.id); if(!Z) return null; const ys = Z.xs.map(x => r6(Z.k / x)), D = ys.slice(1).map((v, j) => r6(ys[j] - v)), f = v => vs(v), val = v => Z.$ ? money(v) : `${vs(v)}${Z.u}`;
    return drawnQ("tn" + Z.id + li, { cc:"wsRoc", ask:`${Z.s} Finish the table.`, steps:(L_, key) => STT([{ h:Z.h[0], v:Z.xs }, { h:Z.h[1], v:ys.map(f), b:ys.map((_, j) => j > (li ? 0 : 1)) }, { h:Z.h[2], st:true, v:D.map(f) }], key) + (L_ < 2 ? RING("The rate of change is", ["increasing", "decreasing", "constant"], 1, key) : PLK(`${cap(Z.it)} is`, nmR(-1, -1), key)) + LNR(`Is ${Z.more} always worth the same?`, `No: ${val(D[0])} the first time, but only ${val(D[D.length - 1])} the last time`, key), why:`This is an inverse variation: ${Z.it} goes down by less and less each time.` });
  }

  /* ---------- K: direct and inverse variation, side by side ---------- */
  function wDiI(level, i, o, used){
    const li = LVI[level];
    if(li === 3){ const n = nth(used, "K3"); if(n) return null; const R = shuffle(RXT).slice(0, 6); return drawnQ("rxt", { full:true, cc:"wsRoc", ask:`Is each sentence true for every direct or inverse variation where ${K_} is positive? Give a reason.`, steps:(L_, key) => sortT(R.map(r => [r[0], r[1] ? "t" : "f", r[2].replace(/\.$/, "")]), [["t", "true"], ["f", "false"]], key, "The sentence", "Because", L_), why:"Test each one with a table: go up by 1 each time, and look at the steps." }); }
    const z = uniq(used, () => [pick([2, 3, 4, 5].concat(li === 2 ? [1.5, 2.5] : [])), pick(li === 0 ? [12, 24] : [12, 24, 36, 48, 60])], z => "K" + z); if(!z) return null; const [m, k] = z, xs = [1, 2, 3, 4], A = xs.map(x => r6(m * x)), I = xs.map(x => r6(k / x)), dI = HC.difs(I);
    const tb = KEY => STT([{ h:X_, v:xs }, { h:vrH(DIRV(m)), v:A.map(v => vs(v)), b:true }, { h:"Step", st:true, v:HC.difs(A).map(sgS) }, { h:vrH(INVV(k)), v:I.map(v => vs(v)), b:true }, { h:"Step", st:true, v:dI.map(sgS) }], KEY); return drawnQ("di" + z, { full:true, side:true, cc:"wsRoc", ask:li < 2 ? "One is a direct variation, and the other is an inverse variation. Work out the steps." : "One is a direct variation, and the other is an inverse variation. How is each one changing?", fig:() => tb(false), figKey:() => tb(true), steps:(L_, key) => (L_ < 2 ? RING(`${vrH(DIRV(m))} is`, ["increasing at a constant rate", "decreasing at a constant rate", "decreasing at a decreasing rate"], 0, key) + RING(`${vrH(INVV(k))} is`, ["increasing at a constant rate", "decreasing at a constant rate", "decreasing at a decreasing rate"], 2, key) : PLK(`${vrH(DIRV(m))} is`, nmR(1, 0), key) + PLK(`${vrH(INVV(k))} is`, nmR(-1, -1), key)) + PLK("The constant rate is", `${vs(m)}, the value of ${K_} and the gradient of the line`, key), why:`Every direct variation is increasing at a constant rate, and every inverse variation is decreasing at a decreasing rate, when ${K_} is positive.` });
  }

  /* ---------- L: spot the mistake ---------- */
  function wMisR(level, i, o, used){ const n = nth(used, "L"), it = freshIt(used, () => { const z = [hcMis, dcLook][n % 2](level); return z && n % 2 && /Nothing/.test(z.steps[0].opts.find(p => p.ok).h) ? null : z; }); return it ? MIS(it, level, { fig:() => it.pic ? PPR(it.pic, .17) : "" }) : null; }

  /* ---------- M: fluency ---------- */
  function wFluR(level, i, o, used){
    const li = LVI[level], g = v => NW(v.map(x => vs(x)).join(", ")), [a, b] = pick([[60, 4], [75, 5], [96, 3], [84, 6]]), [c, e] = pick([[30, 5], [48, 8], [54, 6], [45, 9]]), [p, q, r] = pick([[80, 62, 6], [50, 35, 5], [90, 50, 8], [64, 36, 7]]), A = lstB(1, 1, 0), B = lstB(-1, -1, 0), E = lstB(li < 2 ? 0 : -1, li < 2 ? -1 : 1, 0), m = pick(li < 2 ? [3, 7, 9, 12] : [1.5, 2.5, 4.5]), [k, x] = pick([[24, 2], [60, 3], [48, 2], [120, 4], [36, 2]]);
    const parts = [[`${NW(`$${a}`)} for ${b} hours: the rate is`, `$${vs(a / b)} every hour`, "m"], [`${NW(`${c} L`)} in ${e} minutes: the rate is`, `${vs(c / e)} L every minute`, "m"], [`From ${NW(`${p} cm`)} to ${NW(`${q} cm`)} in ${r} hours: it is decreasing at`, `${vs((p - q) / r)} cm every hour`, "m"], [`${g(A.ys)}: increasing at`, "an increasing rate", "m"], [`${g(B.ys)}: decreasing at`, "a decreasing rate", "m"], [`${g(E.ys)}: ${li < 2 ? "decreasing" : "increasing"} at`, RNR[E.t], "m"], [`${vrH(DIRV(m))}: ${Y_} is increasing at a constant rate of`, vs(m), "xs"], [`${vrH(INVV(k))}, from ${axR(x)} to ${axR(x + 1)}: ${Y_} goes down by`, vs(k / x - k / (x + 1)), "xs"]];
    return drawnQ("flu" + [a, c, p, A.ys, B.ys, E.ys, m, k], { full:true, cc:"wsFlu wsRoc", ask:"Quick ones.", steps:(L_, key) => PARTS(parts, key), why:"" });
  }
  const axR = x => EQ0(`${X_} = ${vs(x)}`);

  /* ---------- N: average rates. An extension: it is not in NESA's dot points for MA5-RAT-P-02 ---------- */
  const AVG = [
    { id:"drop", s:"A stone is dropped from a high cliff. The table shows how far it has fallen.", h:["Seconds", "Distance (m)"], x1:"second", u:"m", f:t => 5 * t * t, X:4 },
    { id:"car", s:"A car pulls away from the lights. The table shows how far it has gone.", h:["Seconds", "Distance (m)"], x1:"second", u:"m", f:t => 2 * t * t, X:5 },
    { id:"tank", s:"A tank has a hole near the bottom. The table shows the depth of the water.", h:["Minutes", "Depth (cm)"], x1:"minute", u:"cm", f:t => (6 - t) * (6 - t), X:4 },
    { id:"ramp", s:"A ball rolls down a ramp. The table shows how far it has gone.", h:["Seconds", "Distance (cm)"], x1:"second", u:"cm", f:t => 10 * t * t, X:4 }
  ];
  function wAvg(level, i, o, used){
    const li = LVI[level], Z = uniq(used, () => pick(AVG), z => "N" + z.id); if(!Z) return null; const xs = Array.from({ length:Z.X + 1 }, (_, j) => j), ys = xs.map(Z.f), D = HC.difs(ys), DD = D.slice(1).map((v, j) => r6(Math.abs(v) - Math.abs(D[j]))), P = Z.X === 5 ? [[0, 2], [2, 5], [0, 5]] : [[0, 2], [2, 4], [0, 4]], av = ([a, b]) => Math.abs((Z.f(b) - Z.f(a)) / (b - a));
    if(li >= 2) return drawnQ("dd" + Z.id, { cc:"wsRoc", ask:`${Z.s} Find the steps, then the steps of the steps.`, steps:(L_, key) => TBi([{ h:Z.h[0], v:xs }, { h:Z.h[1], v:ys }, { h:"Size of step", v:[""].concat(D.map(v => vs(Math.abs(v)))), b:[false].concat(D.map(() => true)) }, { h:"Step of the steps", v:["", ""].concat(DD.map(sgS)), b:[false, false].concat(DD.map(() => true)) }], key, "stpT") + LNR("What do you notice? What kind of relationship is it?", "The last row is all the same: it is quadratic", key) + PLK(`Average rate over all ${Z.X} ${Z.x1}s:`, `${vs(av([0, Z.X]), 2)} ${Z.u} every ${Z.x1}`, key), why:"In a linear relationship the steps are the same. In a quadratic one, the steps of the steps are." });
    return drawnQ("av" + Z.id, { cc:"wsRoc", ask:`${Z.s} An average rate is the total change divided by the time it took.`, steps:(L_, key) => TBi([{ h:Z.h[0], v:xs }, { h:Z.h[1], v:ys }], key, "stpT") + TQ([`From, to (${Z.x1}s)`, "Change", "Average rate"], P.map(p => [NW(`${p[0]} to ${p[1]}`), { a:`${vs(Math.abs(Z.f(p[1]) - Z.f(p[0])))} ${Z.u}` }, { a:`${vs(av(p), 2)} ${Z.u} every ${Z.x1}` }]), key, "avgT"), why:"The average rate is different in each part, because the rate isn’t constant." });
  }
  /* ---------- O: the units of a rate. An extension, like N ---------- */
  const CVR = [
    [["$15 every hour", "every 8-hour day", "$", 120, ""], ["3 L every minute", "every hour", "", 180, " L"], ["20 pages every day", "every week", "", 140, " pages"], ["2 cm every hour", "every day", "", 48, " cm"], ["$30 every week", "every year (52 weeks)", "$", 1560, ""], ["40 km every hour", "in 3 hours", "", 120, " km"], ["12 words every minute", "every hour", "", 720, " words"], ["6 L every hour", "every day", "", 144, " L"]],
    [["2 m every second", "every minute", "", 120, " m"], ["60 km every hour", "every minute", "", 1, " km"], ["1.5 L every minute", "every hour", "", 90, " L"], ["90 km every hour", "every minute", "", 1.5, " km"], ["250 mL every minute", "every hour", "", 15, " L"], ["$24 every hour", "every 30 minutes", "$", 12, ""], ["5 m every second", "every hour", "", 18, " km"], ["300 L every hour", "every minute", "", 5, " L"]],
    [["72 km/h", "every second", "", 20, " m"], ["36 km/h", "every second", "", 10, " m"], ["15 m/s", "every hour", "", 54, " km"], ["25 m/s", "every hour", "", 90, " km"], ["108 km/h", "every second", "", 30, " m"], ["0.5 L every second", "every hour", "", 1800, " L"], ["2.4 L every minute", "every second", "", 40, " mL"], ["10 m/s", "every hour", "", 36, " km"]],
    [["A tap drips 0.5 mL every second", "every day", "", 43.2, " L"], ["54 km/h", "every second", "", 15, " m"], ["Petrol is $1.80 a litre, and a car uses 8 L every 100 km", "every 100 km", "$", 14.4, ""], ["12 mm of rain every hour on a roof of 50 m²", "every hour", "", 600, " L"], ["A heart beats 70 times every minute", "every day", "", 100800, " beats"], ["8 m/s", "every hour", "", 28.8, " km"], ["A printer uses 5 mL of ink for every 200 pages", "for 5000 pages", "", 125, " mL"], ["Hair grows about 1.25 cm every month", "every year", "", 15, " cm"]]
  ];
  function wCnv(level, i, o, used){
    const li = LVI[level], R = [0, 1, 2, 3, 4].map(() => uniq(used, () => pick(CVR[li]), z => "O" + z[0] + z[1])); const Q = R.filter(Boolean); if(Q.length < 3) return null;
    return drawnQ("cnv" + Q.map(z => z[0] + z[1]), { full:true, cc:"wsRoc", ask:"The same rate, in other units.", steps:(L_, key) => TQ(["The rate", "How much is that", "Answer"], Q.map(([a, w, p, v, u]) => [a, w, { a:`${p === "$" ? money(v) : vs(v)}${u}` }]), key, "cnvT"), why:["Think: how many times does it happen in the longer time? Multiply.", "Multiply to go to a longer time, and divide to go to a shorter one.", "1 km/h is 1000 m in 3600 seconds, so divide by 3.6 to get metres every second, and multiply by 3.6 to go back.", "Write what each number is worth first: 1 mm of rain on 1 m² is 1 L."][li] });
  }

  /* ---------- the page ---------- */
  const TYPES = [
    T_("A", "#0f766e", "#f0fdfa", 2, "The rate, with its units", "A straight-line graph: how much does it change every minute, hour or week? Is it a direct variation too? At Spicy, two lines on one graph.", "decreasing at 25 kL every hour", "How much does it change for every 1 along the bottom?", wRate, { max:10, setN:4 }),
    T_("B", "#1d4ed8", "#eff6ff", 1, "Constant, or not?", "Lists of measurements. Write the steps, then decide. At Spicy, the times aren’t equally spaced.", "4, 6, 10, 16: steps of 2, 4, 6", "Look at the steps.", wCon, { max:4 }),
    T_("C", "#6d28d9", "#faf5ff", 2, "Name the change", "A story with its numbers. Find the steps, then give NESA’s name. At Spicy, stories in two parts.", "decreasing at a decreasing rate", "Up or down? Then: are the steps getting bigger or smaller?", wName, { max:12, setN:4 }),
    T_("D", "#a21caf", "#fdf4ff", 1, "Names, graphs and stories", "Match each name with its graph and its story. At Medium and Spicy, write the names.", "increasing at a decreasing rate: a phone charging", "One name, one graph, one story.", wFour, { max:2 }),
    T_("E", "#0e7490", "#ecfeff", 2, "Where is it changing fastest?", "Four places on a graph. The highest one isn’t always the fastest.", "steepest is fastest", "Steepest, not highest.", wFas, { max:8 }),
    T_("F", "#c2410c", "#fff7ed", 1, "The story of a trip", "Distance–time graphs with straight and curved parts. Circle what happens at Sweet and Mild; write the story at Medium and Spicy.", "sets off, speeds up, slows down, stops, comes back", "Straight, or curved? Steeper, or flatter?", wTri, { max:6, setN:3 }),
    T_("G", "#15803d", "#f0fdf4", 2, "Draw it from the words", "One change to draw on printed axes, with a plan to fill in first at Sweet and Mild. At Spicy, the other side of the story.", "It cools quickly at first, and then more and more slowly.", "Where does it start? Which way does it go? Where is it steepest?", wDrw, { max:12, setN:4 }),
    T_("H", "#b45309", "#fffbeb", 1, "Draw a story in parts", "An oven, a bath, a scuba diver, and trips: two, three or four parts on one pair of axes.", "fills, stays the same, empties", "One part at a time.", wLon, { max:8, setN:3 }),
    T_("I", "#0369a1", "#f0f9ff", 1, "Containers and their graphs", "A steady tap fills containers of different shapes. Match them at Sweet and Mild, draw the graph at Medium, and draw the container at Spicy.", "narrow: the depth goes up quickly", "Where is it narrow?", wJar, { max:4, setN:2 }),
    T_("J", "#be185d", "#fdf2f8", 2, "10 more", "Is 10 km/h more always worth the same? Tables of inverse variation, and the steps between their values.", "10 km: 30 min saved, then 10, then 5", "Find what each step saves.", wTen, { max:8 }),
    T_("K", "#4d7c0f", "#f7fee7", 1, "Direct and inverse, side by side", "The steps of y = 3x and of y = 24/x. At Spicy, true or false, with a reason.", "y = 3x: a constant rate of 3", "Go up by 1 in x. What does y do?", wDiI, { max:4 }),
    T_("L", "#dc2626", "#fef2f2", 2, "Spot the mistake", "Someone’s thinking to put right: a flat part read as a steady speed, highest taken for fastest, “decreasing rate” taken to mean getting smaller.", "“The rate is decreasing, so it is getting smaller.”", "Find it, and say what is right.", wMisR, { max:8 }),
    T_("M", "#334155", "#f8fafc", 1, "Fluency", "Eight quick ones: rates with their units, names from lists of numbers.", "$60 for 4 hours: $15 every hour", "Quick ones.", wFluR, { off:true, max:4 }),
    T_("N", "#0e7490", "#ecfeff", 2, "Extension: average rates", "Beyond the syllabus dot points for this outcome. The average rate over part of a table, and (Medium and Spicy) the steps of the steps.", "80 m in 4 seconds: 20 m every second on average", "Total change ÷ time.", wAvg, { off:true, max:4 }),
    T_("O", "#6d28d9", "#faf5ff", 1, "Extension: other units", "Beyond the syllabus dot points for this outcome. The same rate for a different time or unit.", "72 km/h is 20 m every second", "The same rate, in other units.", wCnv, { off:true, max:2 })
  ];
  function exampleR(){
    const a = onlyOf("ABNO", "ABNO")(TYPES), g = onlyOf("GHI", "GHI")(TYPES);
    if(a){ const C = Object.assign({}, MORE_C.find(z => z.fam === "drain").mk(), { c:240, m:-20 }); C.id = "exA"; C.lv = ""; C.s = ""; C.Y = 280; if(!HC.CON.some(z => z.id === "exA")) HC.CON.push(C); return exStrip(PCR(C, "at", .15), "A pump empties a pool. At what rate?", [["One step", "40 kL", "every 2 hours, and every step is the same"], ["For 1 hour", "40 ÷ 2 = 20", "20 kL every hour"], ["Which way?", "down", "so it is decreasing"], ["The rate", "decreasing at 20 kL every hour", "a constant rate: the graph is a straight line"]]); }
    if(g){ const Z = DST.find(z => z.id === "batt"), D = DofS(Z); return exStrip(drwK(D, .125, true), "A flat phone is plugged in. It charges quickly at first, and then more and more slowly. Draw its charge.", [["Start", "at 0", "the phone is flat"], ["Which way?", "up", "the charge gets bigger"], ["Steepest?", "at the start", "the biggest steps come first"], ["Its name", "increasing at a decreasing rate", "it goes up, by less each time"]]); }
    const C = HC.VAR.find(z => z.id === "tea"); return exStrip(PCR(C, "at", .15), "A cup of tea cools. How is its temperature changing?", [["Which way?", "down", "so it is decreasing"], ["The steps", "19, 14, 10, 7, 5", "they get smaller"], ["The name", "decreasing at a decreasing rate", "both words together"], ["It means", "it keeps cooling, more and more slowly", ""]]);
  }
  startPage({ title:"Rates of Change", paper:"Rates of Change", code:() => "Stage 5 · MA5\u2011RAT\u2011P\u201102 (Path)",
    types:TYPES, levels:LV_(["one thing at a time, with the steps drawn, boxes to fill and words to circle", "the steps to find, and the full name to put together", "names and sentences to write, with less help", "stories in parts, uneven times, and both ways between words and graphs"]), example:exampleR,
    yourTurn:n => { const P = [["ABM", "Write three rates that you know, with their units. Is each one constant?"], ["CD", "Think of something that is decreasing at an increasing rate. How do you know?"], ["CD", "Make a list of five numbers that is increasing at a decreasing rate. Give it to someone to check."], ["E", "Draw a graph that is highest at the end and fastest in the middle."], ["F", "Draw a distance–time graph of your trip to school. Give each part a letter, and tell its story."], ["GH", "Draw how full your water bottle is during a school day. Label each part with its name."], ["I", "Draw a strange container, and the graph of its depth. Ask someone to match them."], ["JK", "Would 1 more friend make a big difference to what you pay? When would it, and when wouldn’t it?"], ["K", "Write a story for y = 3x and a story for y = 24/x. How is y changing in each one?"], ["L", "“The rate is decreasing, so it is going down.” Draw a graph that proves this is wrong."], ["NO", "How far do you walk in a day? What is that in metres every minute, on average?"]], Q = P.filter(p => [...p[0]].some(onT)); return Q.length ? Q[n % Q.length][1] : P[1][1]; },
    api:{ HC, T:{} } });
