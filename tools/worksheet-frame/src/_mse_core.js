  /* =====================================================================
     MULTISTAGE EXPERIMENTS: THE WORKSHEET'S BANK (built file: do not edit)
     Written by tools/probability-a-quiz/build.py: a teaching tool's engine, cut from its tool-shell source and wrapped;
     the quizzes' question makers; then the linear family's ws/common.js, the functions family's ws/fcom.js, the
     fractions family's ws/frc.js and this family's ws/prob.js and ws/mse.js. Change a tool's maths or these files,
     then re-run build.py and tools/worksheet-frame/rebuild.py . multistage-experiments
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
ENG.tw = (function(HOOK){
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
  const STORE = "mmt.twoShots.v1";
  const TABS = [1, 2, 3, 4, 5];
  const TAG = { 1:"Two shots", 2:"Price battle", 3:"Every outcome", 4:"Three in a row", 5:"Our class" };
  const SET0 = { tab:1, lvl:"a", ctx:"mix", form:"f", foe:"team" };
  /* the stalls: it = one go; y and n = it came off, or it didn't */
  const CX = {
    hoop:{ n:"Hoops", it:"shot", its:"shots", y:"in", x:"out", verb:"shoots" },
    bin:{ n:"Bin toss", it:"throw", its:"throws", y:"in", x:"out", verb:"throws" },
    ring:{ n:"Ring toss", it:"ring", its:"rings", y:"on", x:"off", verb:"throws" }
  };
  const IC = { hoop:`<path d="M5 3h14v9H5zM9.500 12.500h5M9.700 12.500l.900 6h2.800l.900-6"/><path d="M12 12v0"/>`, bin:`<path d="M6 8h12l-1.600 12H7.600zM6 8c0-1.300 12-1.300 12 0M10 11l.500 6M14 11l-.500 6"/><circle cx="12" cy="3.600" r="1.600"/>`, ring:`<path d="M10.500 3h3v5c2 1 2.500 2 2.500 4v8H8v-8c0-2 .500-3 2.500-4z"/><ellipse cx="12" cy="8.500" rx="6" ry="2.200"/>` };
  const LVW = { a:"Getting started", b:"Core", c:"Going further" };
  const outcomeOf = () => ["MA5-PRO-C-01", "Solves problems involving probabilities in multistage chance experiments and simulations", false];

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


  /* ---------------- tab 1: two shots, and where the crowd goes ---------------- */
  /* [first, second, prize, across, down]: across × down people, so that every group is a whole number of people */
  const Q1 = {
    a:[[[2, 5], [2, 5], 50, 10, 10], [[1, 2], [1, 2], 20, 10, 10], [[3, 5], [3, 5], 25, 10, 10], [[4, 5], [4, 5], 25, 10, 10], [[3, 10], [3, 10], 100, 10, 10], [[1, 5], [1, 5], 100, 10, 10], [[1, 10], [1, 10], 200, 10, 10]],
    b:[[[3, 5], [1, 2], 30, 10, 10], [[4, 5], [1, 2], 20, 10, 10], [[7, 10], [2, 5], 25, 10, 10], [[9, 10], [1, 5], 50, 10, 10], [[1, 2], [3, 10], 40, 10, 10], [[3, 5], [3, 10], 50, 10, 10], [[2, 5], [1, 2], 20, 10, 10], [[7, 10], [1, 2], 20, 10, 10], [[4, 5], [3, 10], 25, 10, 10]],
    c:[[[2, 3], [3, 4], 12, 12, 8], [[1, 4], [2, 3], 30, 12, 9], [[4, 5], [1, 5], 50, 10, 10, "back"], [[1, 3], [1, 4], 60, 12, 8], [[1, 2], [7, 10], 20, 10, 10, "back"], [[5, 6], [3, 5], 10, 12, 10], [[3, 5], [1, 10], 100, 10, 10, "back"], [[3, 4], [2, 3], 10, 12, 9], [[1, 6], [3, 4], 40, 12, 8], [[2, 5], [1, 5], 50, 10, 10, "back"]]
  };
  const mk1 = (z, l, cx) => ({ tab:1, l, cx, a:z[0], b:z[1], prize:z[2], C:z[3], D:z[4], k:z[5] || "two" });
  const ctxOf = set => set.ctx === "mix" ? pick(Object.keys(CX)) : set.ctx;
  function derive1(q){
    const a = Qr(q.a), b = Qr(q.b), N = q.C * q.D, na = qn(a), nb = qn(b), p = [qx(a, b), qx(a, nb), qx(na, b), qx(na, nb)], n = p.map(z => Math.round(z.v * N)), n1 = n[0] + n[1];
    return { a, b, na, nb, N, p, n, n1, n0:N - n1, one:qp(p[1], p[2]), any:qn(p[3]), be:r6(p[0].v * q.prize), pay:n[0] * q.prize, two:q.a[0] !== q.b[0] || q.a[1] !== q.b[1] };
  }
  const the = (n, w) => `${vs(n)} ${w}`, ppl = n => n === 1 ? "person" : "people";
  /* the chance of each go, said in words */
  const chW = (q, R) => { const c = CX[q.cx]; return R.two ? `The chance of the first ${c.it} going ${c.y} is ${cH(R.a)}. For the second it is ${cH(R.b)}.` : `The chance of each ${c.it} going ${c.y} is ${cH(R.a)}.`; };
  const T1 = q => { const c = CX[q.cx]; return { c, f:`first ${c.it}`, s:`second ${c.it}`, bothY:`both ${c.y}`, oneY:`exactly one ${c.y}`, noY:`none ${c.y}` }; };
  /* a crowd that splits badly, to compare with: does everybody stay whole? */
  const whole1 = (R, M) => [M * R.a.v, M * R.p[0].v, M * R.p[2].v].every(isInt);

  function steps1(add0, q, R, set){
    const add = mixAdd(add0, q), W = T1(q), c = W.c, N = R.N, A = cH(R.a), B = cH(R.b), back = q.k === "back", half = Math.round(R.n1 / 2), V = id => S.votes[id];
    if(!back && N !== 100){
      const bad = [100, 60, 90, 50, 80, 70].filter(M => !whole1(R, M)), why = M => isInt(M * R.a.v) ? `${cH(R.a)} of ${M} is ${M * R.a.v}, but ${cH(R.b)} of ${M * R.a.v} isn’t a whole number.` : `${cH(R.a)} of ${M} isn’t a whole number. You can’t send part of a person.`;
      add("send", "Choose the crowd", "Every group has to be a whole number of people.", { dur:900, ask:askN("How many people should we send, so that every group is a whole number?", [[N, Yes(`${cH(R.a)} of ${N} is ${R.n1}, and ${cH(R.b)} of ${R.n1} is ${R.n[0]}.`)], [bad[0], why(bad[0])], [bad[1], why(bad[1])]]) });
    }
    if(!back){
      const call = askN(`${N} people each have two ${c.its}. About how many get ${W.bothY}?`, [[R.n[0]], [R.n1], R.n1 + Math.round(N * R.b.v) < N ? [R.n1 + Math.round(N * R.b.v)] : [Math.round((R.n1 + N * R.b.v) / 2)], [half], [Math.round(N / 3)], [N]], null, { n:4, hold:true });
      R.call = call; add("call", "Call it", "Choose the number you expect. We’ll come back to it.", { dur:900, ask:call });
      add("play", "Try it", `Play for one person, then for ten more at a time. Left half: the ${W.f}. Right half: the second.`, { dur:900, side:playCard, sideKey:"play", hands:true, w:[SENT(() => { const t = playT(); return t.n ? `Our ${t.n} ${ppl(t.n)}: <b class="cG">${t.b} both</b>, ${t.o} exactly one, ${t.z} none.` : "We didn’t try it ourselves."; }, { live:true })] });
    }
    add("first", `The ${W.f}`, back ? `${N} people go through. Blue means the ${W.f} went ${c.y}.` : `Now the crowd you would expect. Blue means the ${W.f} went ${c.y}.`, { dur:3600, say:`${A} of ${N} people is ${R.n1}. The other ${R.n0} miss.`, w:[LINE(`${A} of ${N} = ${NUM(R.n1)}`)] });
    if(back) add("back", "Work backwards", `Look only at the ${R.n1} who got the ${W.f} ${c.y}.`, { dur:3200, ask:askD(`${R.n[0]} people get ${W.bothY}. What is the chance of the ${W.s} going ${c.y}?`, [[cH(R.b), Yes(`${R.n[0]} out of the ${R.n1} people is ${cH(R.b)}.`)], [cH(R.p[0]), `That is ${R.n[0]} of all ${N}. Only ${R.n1} people are on this branch.`], [cH(rat(R.n[0], R.n[1])), `That compares ${R.n[0]} with the ${R.n[1]} who missed. Compare it with all ${R.n1}.`], [cH(qn(R.b)), `That is the chance of missing the ${W.s}.`]]), w:[LINE(`${R.n[0]} out of ${R.n1} = ${B}`, { gate:"back" })] });
    else add("second", `The ${W.s}`, "", { dur:900, back:calledBack("call", R.call.words, R.call.ok), tipNow:() => `Look only at the ${R.n1} who got the first one ${c.y}.${V("second") != null ? verdict("call", R.call.words, R.call.ok) : ""}`, tip:`Look only at the ${R.n1} who got the first one ${c.y}. You said 100. Look again.`,
      ask:askN(`These ${R.n1} people have their ${W.s}. How many get it ${c.y}?`, [[R.n[0], Yes(`${B} of ${R.n1} is ${R.n[0]}. It is a share of a share.`)], [Math.round(N * R.b.v), `That is ${B} of all ${N}. Only ${R.n1} people are on this branch.`], [R.n[1], `Those are the ones who miss.`], [half, `Take ${B} of the ${R.n1} people.`], [R.n1, "Then nobody would miss."], [R.n1 + R.n[0], `Only ${R.n1} people are on this branch.`]]), w:[LINE(`${B} of ${R.n1} = ${NUM(R.n[0])} get ${W.bothY}`, { gate:"second", ans:true })] });
    const back1 = back ? `The ${R.n0} who missed have the same chance: ${B} of them get it ${c.y}.` : `The other ${R.n0} have a second go too. ${B} of them get it ${c.y}.`;
    add("rest", "Everyone else", back1, { dur:3400, ask:askN(`How many people get ${W.oneY}?`, [[R.n[1] + R.n[2], Yes(`there are two ways, so put the groups together: ${R.n[1]} + ${R.n[2]}.`)], [R.n[1], `That is only one way. You can also miss, then get one ${c.y}.`], [R.n[2], `That is only one way. You can also get one ${c.y}, then miss.`], [R.n[0] + R.n[1] + R.n[2], `That is at least one: it counts the ${R.n[0]} with ${W.bothY} too.`], [R.n[3], "Those people got none."]], null, { n:3 }),
      w:[LINE(`${R.n[1]} + ${R.n[2]} = ${NUM(R.n[1] + R.n[2])} get ${W.oneY}`, { gate:"rest" }), LINE(`${R.n[3]} get ${W.noY}`, { gate:"rest" })] });
    const eq = z => cEq(z) ? ` = ${cEq(z)}` : "";
    add("chances", "Say it with chances", "A share of the crowd is the same as the chance for one person.", { dur:1500, ask:askD(`What is the chance that one person gets ${W.bothY}?`, [[EQ(`${A} × ${B} <wbr>= ${cH(R.p[0])}`), Yes(`${B} of ${A}. For a share of a share, multiply.`)], [EQ(`${A} + ${B} <wbr>= ${cH(qp(R.a, R.b))}`), qp(R.a, R.b).v > 1 ? "That is more than 1, so it can’t be a chance." : qp(R.a, R.b).v === 1 ? "That says everybody gets both. Look at the tree." : `That is ${vs(qp(R.a, R.b).v * N)} of ${N}. Only ${R.n[0]} got both.`], [cH(R.a), `That is the ${W.f} only.`]]),
      w:[LINE(`P(both) = ${A} × ${B} = ${cH(R.p[0])}${eq(R.p[0])}`, { gate:"chances", ans:true }), LINE(`P(exactly one) = ${cH(R.p[1])} + ${cH(R.p[2])} = ${cH(R.one)}`, { gate:"chances" }), LINE(`P(none) = ${cH(R.na)} × ${cH(R.nb)} = ${cH(R.p[3])}`, { gate:"chances" })] });
    add("square", "Why we multiply", `Across for the ${W.f}, down for the second. The same ${N} people.`, { dur:3800, say:`${A} of the way across and ${B} of the way down: ${R.n[0]} of the ${N} people. Part of a part is an area, so we multiply.` });
    if(!back) add("price", "Set a fair price", "Break even: the tickets pay for the prizes, with nothing left over.", { dur:2600, ask:askN(`${N} people buy a go. ${R.n[0]} of them win ${money(q.prize)}. What price breaks even?`, [[R.be, Yes(`${money(R.pay)} in prizes, shared by ${N} tickets.`)], [r6(R.a.v * q.prize), `That is fair for one ${c.it}. With two, fewer people win.`], [q.prize, `Then ${N} tickets bring in ${money(q.prize * N)}, far more than the prizes.`], [R.n[0], `${R.n[0]} is a number of people, not a price.`], [r6(R.be / 2), `That brings in ${money(R.pay / 2)}: only half of the prizes.`]], money),
      w:[LINE(`${R.n[0]} × ${money(q.prize)} = ${money(R.pay)} in prizes`), LINE(`${money(R.pay)} ÷ ${N} = ${NUM(money(R.be))} a go`, { gate:"price", ans:true })] });
    add("live", "Explore", "Drag the two cuts, or use − and +. Watch the chances change.", liveD());
  }

  /* ---------------- trying it: real random goes ---------------- */
  const MAXP = 100;
  function needLive(){ const L = S.live; if(L && L.key === qKey) return L; return S.live = Object.assign({ key:qKey, play:[] }, firstLive()); }
  function firstLive(){ const t = S.q.tab, R = S.R; return t === 1 ? { i:R.n1 / S.q.D, j:Math.round(R.b.v * S.q.D), hi:"both", ch:null, test:null } : t === 2 ? live2() : t === 3 ? live3() : t === 4 ? live4() : live5(); }
  const isPlay = () => S.run && S.run.kind === "play";
  function playT(){ const P = S.live && S.live.key === qKey ? S.live.play : [], n = isPlay() ? S.run.shown : P.length, o = { n, b:0, o:0, z:0 }; for(let i = 0; i < n; i++){ const s = (P[i][0] === 1) + (P[i][1] === 1); if(s === 2) o.b++; else if(s) o.o++; else o.z++; } return o; }
  function playFor(m){
    const L = needLive(), R = S.R, from = L.play.length; m = Math.min(m, MAXP - from); if(m <= 0) return;
    for(let i = 0; i < m; i++) L.play.push([luck() < R.a.v ? 1 : 2, luck() < R.b.v ? 1 : 2]);
    if(reduceMotion){ draw(); return; }
    const one = m === 1, gap = one ? 0 : 190, len = one ? 2500 : 1050; S.run = { kind:"play", t:0, from, m, one, gap, len, shown:from, f(dt){ this.t += dt; const g = this; g.shown = from + (one ? (g.t >= len ? 1 : 0) : clamp(Math.floor((g.t - len) / gap) + 1, 0, m)); return g.t < len + gap * (m - 1); } }; wake();
  }
  function playCard(){
    const t = playT(), full = needLive().play.length >= MAXP, c = T1(S.q);
    return `<div class="vHead">${t.n} ${ppl(t.n)} so far</div>${tiles([tile("both", t.b, "cG"), tile("exactly one", t.o), tile("none", t.z)])}<div class="ovBtns">${chip("play", 1, "One person", " go", full)}${chip("play", 10, "Ten more", "", full)}${chip("play0", 1, "Start again", "", !t.n)}</div>${vsay(full ? "That is 100 people. What do you notice?" : `Is it going the way you called it?`, "ask")}`;
  }

  /* ---------------- the pictures ---------------- */
  /* a ball on its way from p to the target, then in or away: t from 0 (thrown) to 1 (there) to 1.4 */
  function flyH(kind, p, T, r, ok, t, j){
    const m = goIn[kind], w = m[2] * T.s * (ok ? 0 : kind === "bin" ? .62 : .5) * (j % 2 ? 1 : -1), e = [T.x + w, T.y + m[1] * T.s], up = Math.max(T.s * .55, Math.abs(p[0] - e[0]) * .22);
    if(t <= 1){ const x = lerp(p[0], e[0], t), y = lerp(p[1], e[1], t) - 4 * up * t * (1 - t); return ballH(kind, x, y, r, kind === "ring" ? Math.sin(t * 9) * 12 : t * 540); }
    const z = clamp((t - 1) / .4, 0, 1); if(ok) return kind === "ring" ? ballH(kind, T.x, lerp(e[1], T.y + T.s * .3, ease(z)), r, 0) : z < 1 ? `<g opacity="${(1 - z * z).toFixed(2)}">${ballH(kind, T.x, e[1] + z * T.s * .34, r * (1 - .15 * z), 540 + z * 90)}</g>` : "";
    return `<g opacity="${(1 - seg(z, .6, 1)).toFixed(2)}">${ballH(kind, e[0] + w * z * 1.1, lerp(e[1], T.y + T.s * .9, z * z), r, 540 + z * 200)}</g>`;
  }
  const TARG = (q, x, y, s) => TARGET[q.cx](x, y, s);
  /* the deal, on the question card: first go, second go, prize */
  function deal1(sp, b, q, R){
    const u = G.u, w = b.w / 3, S0 = standT(q.cx, 0, b.y + b.h - u * 2.1, Math.min(b.h * .74, w * .8) * (q.cx === "hoop" ? 1 : .74)), s = S0.s, cy = S0.y, back = q.k === "back", c = CX[q.cx]; let g = "";
    [0, 1].forEach(j => { const x = b.x + w * (j + .5) + w * .1, T = { x, y:cy, s }, m = goIn[q.cx], p = [x - w * .46, b.y + b.h - u * 3.4], e = [x, cy + m[1] * s], up = Math.min(b.h * .34, Math.max(u, (e[1] - b.y) * .8)); g += TARG(q, x, cy, s); let d = ""; for(let i = 0; i <= 20; i++){ const t = i / 20 * .8; d += (i ? "L" : "M") + f1(lerp(p[0], e[0], t)) + " " + f1(lerp(p[1], e[1], t) - 4 * up * t * (1 - t)); } g += `<path d="${d}" fill="none" stroke="${PC[j]}" stroke-width="2.6" stroke-dasharray="2 7" stroke-linecap="round"/>` + ballH(q.cx, lerp(p[0], e[0], .8), lerp(p[1], e[1], .8) - 4 * up * .16, u * .62, 30); });
    sp.push(rawS("deal", g, { z:1 }));
    [0, 1].forEach(j => { const x = b.x + w * (j + .5) + w * .02, y = b.y + b.h - u * 1.1, t = `${j ? "second" : "first"} ${c.it}`; sp.push(txS("dl" + j, x, y + u * .3, t, { cls:"ui", fs:ft(.9), c:PTX[j], fix:true, own:true })); if(j && back) sp.push(txS("dq", x + txW(t, ft(.9), "ui") / 2 + u * 1.2, y + u * .36, "?", { fs:u * 1.5, c:COL.unk, fix:true, own:true })); else cS(sp, "dc" + j, x + txW(t, ft(.9), "ui") / 2 + u * 1.2, y, j ? R.b : R.a, { fs:u * 1.05, c:PTX[j], bg:"none" }); });
    const x = b.x + w * 2.5, h = b.h * .5, y0 = b.y + b.h * .12, ww = Math.min(w * .78, u * 8.6); sp.push(rawS("sign", `<rect x="${f1(x - ww / 2)}" y="${f1(y0)}" width="${f1(ww)}" height="${f1(h)}" rx="${f1(u * .7)}" fill="#f0fdf4" stroke="${COL.ans}" stroke-width="2.6"/><path d="M${f1(x)} ${f1(y0 + h)}V${f1(b.y + b.h * .92)}" stroke="#94a3b8" stroke-width="5" stroke-linecap="round"/>`, { z:1 }));
    sp.push(txS("sg1", x, y0 + h * .36, back ? "both " + c.y : `both ${c.y} wins`, { cls:"ui", fs:ft(.92), c:COL.muted, fix:true, own:true, halo:false }), txS("sg2", x, y0 + h * .8, back ? `${R.n[0]} of ${R.N}` : money(q.prize), { fs:u * (back ? 1.3 : 1.9), c:COL.ans, fix:true, own:true, halo:false }));
  }
  /* each person: which group (0 both, 1 first only, 2 second only, 3 none), their place in it, their place in the queue and beside the first number */
  function crowd1(){
    const R = S.R; if(R.ppl) return R.ppl; const o = []; R.n.forEach((n, g) => { for(let j = 0; j < n; j++) o.push({ g, j }); });
    const s = kept(S.q, "q", R.N), w0 = kept(S.q, "in", R.n1), w1 = kept(S.q, "out", R.n0); let a = 0, b = 0; o.forEach((p, i) => { p.s = s[i]; p.w = p.g < 2 ? w0[a++] : w1[b++]; }); return R.ppl = o;
  }
  /* the target, beside the queue */
  function queueT(sp, b, q){ const T = standT(q.cx, b.x + b.w * .2, b.y + b.h * .8, Math.min(b.h * .66, b.w * (q.cx === "hoop" ? .56 : .42))); sp.push(rawS("tgt", TARG(q, T.x, T.y, T.s), { z:1 })); }
  const V1 = [[1, 1], [1, 2], [2, 1], [2, 2]];
  /* how far the answer to question id has moved in: a question that was passed over plays as the next step starts */
  const got = (k, id) => { const i = IDX[id]; return i == null || k < i ? 0 : k === i ? rv(k, id) : k === i + 1 && S.votes[id] == null ? ease(seg(G.e, 0, .4)) : 1; };
  const LAB1 = ["both", "first only", "second only", "none"], CL1 = [COL.ans, COL.ink, COL.ink, COL.muted];

  function scene1(k){
    const sp = [], u = G.u, q = S.q, R = S.R;
    if(G.card){ deal1(sp, { x:0, y:0, w:G.W, h:G.H }, q, R); return sp; }
    const b = roomK(k), id = idAt(k), c = CX[q.cx], back = q.k === "back";
    if(id === "play"){ playS(sp, b); return sp; }
    if(id === "price"){ priceS(sp, b, k); return sp; }
    if(id === "live"){ live1S(sp, b); return sp; }
    const PP = crowd1(), N = R.N, qb = { x:b.x + b.w * .4, y:b.y + u * 2, w:b.w * .6, h:b.h - u * 2.6 }, Q0 = blockIn(qb, N, { cols:q.C, max:u * 2.1 });
    if(!atS(k, "first")){
      queueT(sp, b, q);
      const dimC = IDX.send != null && got(k, "send") < 1 ? .35 + .65 * got(k, "send") : 1; crowdS(sp, "crowd", PP.map(p => Object.assign(seat(Q0, p.s), { L:[LK0, LK0], o:dimC })), { keep:{ x0:Q0.x, x1:Q0.x + Q0.w, y0:Q0.y, y1:Q0.y + Q0.h } });
      const hid = IDX.send != null && got(k, "send") < .5; sp.push(txS("cap0", Q0.x + Q0.w / 2, Q0.y - u * .55, hid ? "How many people?" : `${N} people`, { fs:u * 1.15, c:hid ? COL.unk : COL.line, fix:true, own:true, cnt:true })); return sp;
    }
    const lab = (txW("second only", ft(.8), "ui") + u * 1.1 + Math.max(u * 1.6, formOf(R.one) === "f" ? 0 : txW(cT(R.one), u) + u * .3)) / u, T = treeG(b, [[N], [R.n1, R.n0], R.n], { lab, pw:3.5, gap:clamp((b.w / u - lab - 15) / 2, 1.7, 3.6), minH:G.wide ? 2.6 : 3.1 }), W0 = waitB(T, T.node[1][0], T.right), W1 = waitB(T, T.node[1][1], T.right), F = [W0, W1];
    const e1 = isS(k, "first") ? G.e : 1, sid = back ? "back" : "second", g2 = back ? (isS(k, "back") ? G.e : atS(k, "back") ? 1 : 0) : got(k, sid), gB = got(k, "back"), g3 = isS(k, "rest") ? G.e : atS(k, "rest") ? 1 : 0, sq = isS(k, "square") ? G.e : 0;
    if(sq > 0){ squareS(sp, b, k, sq, T, PP); if(sq >= 1) return sp; }
    const fade = sq > 0 ? 1 - seg(sq, 0, .22) : 1;
    if(fade > 0){
      const tp = seg(e1, .42, .6), rt = T.node[0][0], n1 = T.node[1];
      pillS(sp, "p0", rt, vs(N), { o:tp * fade }); [0, 1].forEach(i => { const tc = i ? COL.muted : PTX[0]; branchS(sp, "br" + i, rt, n1[i], ease(seg(e1, .45, .75)), { c:i ? COL.soft : PC[0], sw:i ? 2.4 : 3.4, o:fade }); pillS(sp, "p1" + i, n1[i], `${i ? R.n0 : R.n1} ${i ? c.x : c.y}`, { c:tc, f:i ? "#f8fafc" : "#eff6ff", o:seg(e1, .5, .8) * fade }); });
      const show = [seg(g2, .3, .8), seg(g2, .3, .8), seg(g3, .3, .7), seg(g3, .3, .7)], grow = [show[0], show[1], seg(g3, .35, .75), seg(g3, .35, .75)];
      const ch = atS(k, "chances"), cr = got(k, "chances"), ce = isS(k, "chances") ? seg(G.e, .3, 1) : ch ? 1 : 0;
      T.leaf.forEach((l, i) => {
        const nd = n1[i >> 1], inn = i % 2 === 0; branchS(sp, "bs" + i, nd, l, ease(grow[i]), { c:inn ? PC[1] : COL.soft, sw:inn ? 3.4 : 2.4, o:fade });
        const o = show[i] * fade, x = T.xLab, fr = formOf(R.p[i]) === "f" && R.p[i].d !== 1; if(o > 0){
          if(cr < 1) sp.push(txS("lc" + i, x, l.cy + u * .12, vs(R.n[i]), { a:"start", fs:u * 1.3, c:CL1[i], fix:true, own:true, o:o * (1 - cr) }));
          if(cr > 0) cS(sp, "lp" + i, x + (fr ? fracW(R.p[i].n, R.p[i].d, u * .9) : txW(cT(R.p[i]), u * 1.08) + u * .3) / 2, l.cy - u * .38, R.p[i], { fs:u * 1.04, c:CL1[i], o:o * cr, bg:"none" });
          sp.push(txS("lw" + i, x, l.cy + u * .12 + (ft(.8) + u * .18) * (1 - cr) + (ft(.8) + u * .52) * cr, LAB1[i], { a:"start", cls:"ui", fs:ft(.8), c:i === 0 ? COL.ans : COL.muted, fix:true, own:true, o }));
        }
      });
      if(ce > 0){ const at = .5, L = [[rt, n1[0], R.a, 0], [rt, n1[1], R.na, 2], [n1[0], T.leaf[0], R.b, 1], [n1[0], T.leaf[1], R.nb, 2], [n1[1], T.leaf[2], R.b, 1], [n1[1], T.leaf[3], R.nb, 2]]; const tight = j => Math.abs(T.leaf[2 * j].cy - T.leaf[2 * j + 1].cy) * .56 < u * 2.2; L.forEach(([a, z, v, j], i) => { const p = midB(a, z, i < 2 ? .5 : tight(i > 3 ? 1 : 0) ? (i % 2 ? .76 : .34) : .56); cS(sp, "bc" + i, p[0], p[1], v, { fs:ft(.98), c:[COL.start, COL.step, COL.muted][j], o:ce * fade }); }); }
      if(back && isS(k, "back")){ const p = midB(n1[0], T.leaf[0], .5); if(gB < 1) sp.push(txS("bcq", p[0], p[1] + u * .5, "?", { fs:u * 1.7, c:COL.unk, fix:true, own:true, o:seg(G.e, .8, 1) * (1 - gB) })); if(gB > 0) cS(sp, "bcb", p[0], p[1], R.b, { fs:u * 1.1, c:COL.step, o:gB }); }
      const ones = atS(k, "rest") ? isS(k, "rest") ? rv(k, "rest") : 1 : 0; if(ones > 0){ const x = T.xLab + txW("second only", ft(.8), "ui") + u * .2, y0 = T.leaf[1].cy - u * .9, y1 = T.leaf[2].cy + u * 1.2, z = ones * fade; sp.push(rawS("onb", `<path d="M${f1(x)} ${f1(y0)}h${f1(u * .4)}V${f1(y1)}h${f1(-u * .4)}" fill="none" stroke="${COL.times}" stroke-width="2.4" stroke-linejoin="round"/>`, { o:z, z:1 })); if(cr < 1) sp.push(txS("ont", x + u * .75, (y0 + y1) / 2 + u * .4, String(R.n[1] + R.n[2]), { a:"start", fs:u * 1.2, c:COL.times, fix:true, own:true, o:z * (1 - cr) })); if(cr > 0) cS(sp, "onc", x + u * .7 + (formOf(R.one) === "f" && R.one.d !== 1 ? fracW(R.one.n, R.one.d, u * .9) : txW(cT(R.one), u) + u * .3) / 2, (y0 + y1) / 2, R.one, { fs:u, c:COL.times, o:z * cr, bg:"none" }); }
    }
    if(!sq){
      crowdS(sp, "crowd", PP.map((p, i) => {
        const v = V1[p.g], A0 = seat(Q0, p.s), A1 = seat(F[p.g < 2 ? 0 : 1], p.w), A2 = seat(T.leaf[p.g], p.j), top = p.g < 2, m = top ? g2 : g3, w1 = late(seg(e1, .42, 1), p.w, top ? R.n1 : R.n0, .35), w2 = late(top ? seg(m, .32, 1) : seg(m, .42, 1), p.w, top ? R.n1 : R.n0, .35), P = m > 0 ? walk(A1, A2, w2) : walk(A0, A1, w1);
        P.L = [look(v[0], 0, isS(k, "first") ? seg(e1, .16, .36) : 1), look(v[1], 1, top ? seg(m, 0, .28) : seg(m, .12, .38))]; return P;
      }), { fi:[0, .14] });
      if(isS(k, "first") && e1 < .5) sp.push(txS("cap0", Q0.x + Q0.w / 2, Q0.y - u * .55, `${N} people`, { fs:u * 1.15, c:COL.line, fix:true, own:true, o:1 - seg(e1, .36, .48) }));
    }
    return sp;
  }

  /* the square, with the crowd walking in from the tree (T) when sq < 1 */
  function squareS(sp, b, k, t, T, PP){
    const u = G.u, q = S.q, R = S.R, Z = squareG(b, q.C, q.D), c1 = Math.round(R.a.v * q.C), r1 = Math.round(R.b.v * q.D), o = seg(t, .5, .85);
    frameS(sp, Z, c1, r1, R.a, R.b, o, { grid:[R.a.d, R.b.d], win:1 });
    const cols = [c1, c1, q.C - c1, q.C - c1]; crowdS(sp, "crowd", PP.map(p => { const cc = cols[p.g], x = (p.g < 2 ? 0 : c1) + p.j % cc, y = (p.g % 2 ? r1 : 0) + Math.floor(p.j / cc), B = { x:Z.x + (x + .5) * Z.p, y:Z.y + (y + .5) * Z.p, h:Z.p * .86 }, P = walk(seat(T.leaf[p.g], p.j), B, late(seg(t, .08, .8), p.g * 20 + p.j, R.N + 60, .3)); P.L = [look(V1[p.g][0], 0, 1), look(V1[p.g][1], 1, 1)]; return P; }));
  }
  /* the square's tint, cuts and labels. c1 columns and r1 rows came off */
  function frameS(sp, Z, c1, r1, a, b, o, z){
    if(o <= 0) return; const u = G.u, X = Z.x + c1 * Z.p, Y = Z.y + r1 * Z.p, x1 = Z.x + Z.w, y1 = Z.y + Z.h, c = CX[S.q.cx]; let s = `<rect x="${f1(Z.x)}" y="${f1(Z.y)}" width="${f1(Z.w)}" height="${f1(Z.h)}" fill="#fff"/><rect x="${f1(Z.x)}" y="${f1(Z.y)}" width="${f1(c1 * Z.p)}" height="${f1(Z.h)}" fill="#dbeafe" opacity=".75"/><rect x="${f1(Z.x)}" y="${f1(Z.y)}" width="${f1(Z.w)}" height="${f1(r1 * Z.p)}" fill="#ffedd5" opacity=".75"/>`;
    if(z.win) s += `<rect x="${f1(Z.x)}" y="${f1(Z.y)}" width="${f1(c1 * Z.p)}" height="${f1(r1 * Z.p)}" fill="#dcfce7"/>`;
    if(z.grid) [z.grid[0], z.grid[1]].forEach((d, i) => { for(let j = 1; j < d; j++){ const v = i ? Z.y + Z.h * j / d : Z.x + Z.w * j / d; s += i ? `<line x1="${f1(Z.x)}" y1="${f1(v)}" x2="${f1(x1)}" y2="${f1(v)}"/>` : `<line x1="${f1(v)}" y1="${f1(Z.y)}" x2="${f1(v)}" y2="${f1(y1)}"/>`; } });
    sp.push(rawS("sqf", `<g stroke="#94a3b8" stroke-width="1.3" stroke-dasharray="4 4">${s.replace(/<rect /g, `<rect stroke="none" `)}</g>`, { z:0, o }));
    sp.push(rawS("sqe", `<rect x="${f1(Z.x)}" y="${f1(Z.y)}" width="${f1(Z.w)}" height="${f1(Z.h)}" fill="none" stroke="${COL.line}" stroke-width="2.4"/>${c1 > 0 && c1 < Z.C ? `<line x1="${f1(X)}" y1="${f1(Z.y - u * .3)}" x2="${f1(X)}" y2="${f1(y1)}" stroke="${COL.start}" stroke-width="3.2"/>` : ""}${r1 > 0 && r1 < Z.R ? `<line x1="${f1(Z.x - u * .3)}" y1="${f1(Y)}" x2="${f1(x1)}" y2="${f1(Y)}" stroke="${COL.step}" stroke-width="3.2"/>` : ""}${z.win && c1 && r1 ? `<rect x="${f1(Z.x)}" y="${f1(Z.y)}" width="${f1(c1 * Z.p)}" height="${f1(r1 * Z.p)}" fill="none" stroke="${COL.ans}" stroke-width="4" stroke-linejoin="round"/>` : ""}`, { z:3, o }));
    [[Z.x, X, a, `1st ${c.y}`, PTX[0], 0], [X, x1, qn(a), `1st ${c.x}`, COL.muted, 1]].forEach(([p, r, v, w, cl, i]) => { if(r - p < 2) return; const m = (p + r) / 2, ww = txW(w, ft(.82), "ui"), fw = formOf(v) === "f" && v.d !== 1 ? fracW(v.n, v.d, ft(.9) * .9) : txW(cT(v), ft(.9)) + u * .2, tot = ww + u * .35 + fw, x0 = clamp(m - tot / 2, i ? Math.max(Z.x + u, Math.min(X - (r - p < tot ? u * .3 : 0), (G.wide ? Math.min(Z.x + Z.w + u * 2.5, Z.rt) : G.W - 8) - tot)) : 2, Math.max(2, (G.wide ? Math.min(Z.x + Z.w + u * 2.5, Z.rt) : G.W - 8) - tot)); braceS(sp, "sbt" + i, "t", Z.y - u * .38, p, r, { c:cl, o }); sp.push(txS("swt" + i, x0, Z.y - u * 1.5, w, { a:"start", cls:"ui", fs:ft(.82), c:cl, fix:true, own:true, o })); cS(sp, "sct" + i, x0 + ww + u * .35 + fw / 2, Z.y - u * 1.78, v, { fs:ft(.9), c:cl, bg:"none", o }); });
    [[Z.y, Y, b, `2nd ${c.y}`, PTX[1], 0], [Y, y1, qn(b), `2nd ${c.x}`, COL.muted, 1]].forEach(([p, r, v, w, cl, i]) => { if(r - p < 2) return; const m = clamp((p + r) / 2, Z.y + (i ? u * 2.4 : u * .5), y1 - u * .9), x = Z.x - u * 1; braceS(sp, "sbl" + i, "l", Z.x - u * .38, p, r, { c:cl, o }); sp.push(txS("swl" + i, x, m - u * .75, w, { a:"end", cls:"ui", fs:ft(.82), c:cl, fix:true, own:true, o })); cS(sp, "scl" + i, x - u * 1, m + u * .42, v, { fs:ft(.9), c:cl, bg:"none", o }); });
    return { X, Y, x1, y1 };
  }

  /* trying it: someone has two goes, then goes to the tray for what happened */
  function trays(b, caps, words, cols){ const u = G.u, g = u * .7, w = (b.w - g * (caps.length - 1)) / caps.length; return caps.map((n, i) => { const F = { x:b.x + i * (w + g), y:b.y, w, h:b.h, i, word:words[i], c:cols[i] }, B = blockIn({ x:F.x + u * .3, y:F.y + u * .3, w:w - u * .6, h:b.h - u * .6 }, n, { max:u * 1.7 }); F.p = B.p; F.cols = Math.max(1, Math.floor((w - u * .6) / B.p)); F.x0 = F.x + (w - F.cols * F.p) / 2; F.yb = F.y + F.h - u * .3; return F; }); }
  const inTray = (F, i) => ({ x:F.x0 + (i % F.cols + .5) * F.p, y:F.yb - (Math.floor(i / F.cols) + .5) * F.p, h:F.p * .9 });
  function traysS(sp, F, n, o){ const u = G.u; F.forEach((f, i) => { sp.push(rawS("tr" + i, `<path d="M${f1(f.x)} ${f1(f.y)}V${f1(f.y + f.h - 6)}a6 6 0 0 0 6 6H${f1(f.x + f.w - 6)}a6 6 0 0 0 6 -6V${f1(f.y)}" fill="${["#f0fdf4", "#f8fafc", "#f8fafc", "#f8fafc"][f.win === false ? 1 : i]}" stroke="${f.c}" stroke-width="2.4" stroke-linecap="round"/>`, { z:0, o })); sp.push(txS("tw" + i, f.x + f.w / 2, f.y + f.h + u * 1.15, f.word, { cls:"ui", fs:ft(.86), c:f.c, fix:true, own:true, o }), txS("tn" + i, f.x + f.w / 2, f.y - u * .4, vs(n[i]), { fs:u * 1.2, c:f.c, fix:true, own:true, cnt:true, o })); }); }
  function playS(sp, b){
    const u = G.u, q = S.q, R = S.R, L = needLive(), W = T1(q), r = isPlay() ? S.run : null, P = L.play, zh = b.h * .44, mx = Math.max(R.n[0], R.n[1] + R.n[2], R.n[3]) / R.N * MAXP, cap = Math.min(MAXP, Math.ceil(mx * 1.18 + 7));
    const F = trays({ x:b.x, y:b.y + zh + u * 1.7, w:b.w, h:b.h - zh - u * 3.2 }, [cap, cap, cap], [cap3(W.bothY), cap3(W.oneY), cap3(W.noY)], [COL.ans, COL.line, COL.muted]), t = playT();
    traysS(sp, F, [t.b, t.o, t.z]);
    const gy = b.y + zh * .97, T = standT(q.cx, b.x + b.w * .74, gy, zh * (q.cx === "hoop" ? .95 : .62)), s = T.s, hh = Math.min(zh * .52, u * 5.5), me = { x:b.x + b.w * .2, y:gy - hh * .5, h:hh }, hand = [me.x + hh * .28, me.y - hh * .25], rb = Math.max(6, zh * .068), tr = v => { const n = (v[0] === 1) + (v[1] === 1); return n === 2 ? 0 : n ? 1 : 2; }; let bg = `<line x1="${f1(b.x)}" y1="${f1(gy)}" x2="${f1(b.x + b.w)}" y2="${f1(gy)}" stroke="${COL.faint}" stroke-width="2.4" stroke-linecap="round"/>` + TARG(q, T.x, T.y, s), front = "";
    const cnt = [0, 0, 0], PP = []; for(let i = 0; i < P.length; i++){ const z = tr(P[i]), at = inTray(F[z], cnt[z]++), lk = [look(P[i][0], 0, 1), look(P[i][1], 1, 1)];
      if(!r || i < r.from){ PP.push(Object.assign(at, { L:lk })); continue; }
      const tt = r.t - (i - r.from) * r.gap; if(tt < 0) continue;
      if(r.one){ const a = seg(tt, 0, 800), j1 = tt < 1120 ? tt / 760 : 9, j2 = (tt - 950) / 760; if(j1 <= 1.4) front += flyH(q.cx, hand, T, rb, P[i][0] === 1, j1, 0); if(j2 >= 0 && j2 <= 1.4) front += flyH(q.cx, hand, T, rb, P[i][1] === 1, j2, 1); const w = walk(me, at, ease(seg(tt, 1950, 2500))); w.L = [look(P[i][0], 0, seg(tt, 760, 900)), look(P[i][1], 1, seg(tt, 1710, 1850))]; PP.push(w); }
      else { const j1 = tt / 330, j2 = (tt - 150) / 330; if(j1 <= 1.4) front += flyH(q.cx, hand, T, rb * .8, P[i][0] === 1, j1, 0); if(j2 >= 0 && j2 <= 1.4) front += flyH(q.cx, hand, T, rb * .8, P[i][1] === 1, j2, 1); const w = walk(me, at, ease(seg(tt, 560, 1050))); w.L = [look(P[i][0], 0, seg(tt, 320, 380)), look(P[i][1], 1, seg(tt, 460, 520))]; w.o = seg(tt, 0, 120); PP.push(w); }
    }
    if(!r || !r.one && r.t > r.gap * r.m + 300) front += figH(me.x, me.y, me.h, [LK0, LK0]);
    sp.push(rawS("pbg", bg, { z:0 })); crowdS(sp, "pp", PP); sp.push(rawS("pfr", front, { z:4 }));
  }
  const cap3 = s => cap(s);

  /* what the stall pays out, and what it takes */
  function priceS(sp, b, k){
    const u = G.u, q = S.q, R = S.R, e = isS(k, "price") ? G.e : 1, g = got(k, "price"), n = R.n[0], w = b.w - u * 1.2, x = b.x + u * .6, h = u * 2.6, y1 = b.y + b.h * .36, y2 = b.y + b.h * .7, bw = w / n, L = w * (g > 0 ? 1 : 1);
    const rows = n > 48 ? 3 : n > 20 ? 2 : 1, pc = Math.ceil(n / rows), pw = Math.min(w / pc * 1.05, u * 2.6, (y1 - b.y - u * 2.4) / rows); crowdS(sp, "win", [...Array(n).keys()].map(i => ({ x:x + (i % pc + .5) * w / pc, y:y1 - u * .45 - (rows - Math.floor(i / pc) - .5) * pw, h:pw * .9, L:[LK1[0], LK1[1]], o:seg(e, .1 + i / n * .3, .2 + i / n * .3) })));
    sp.push(txS("prw", x, b.y + u * 1.1, `${n} winners`, { a:"start", cls:"ui", fs:ft(.95), c:COL.ans, fix:true, own:true }));
    let s = ""; for(let i = 0; i < n; i++){ const o = seg(e, .3 + i / n * .4, .4 + i / n * .4); s += `<rect x="${f1(x + i * bw + .7)}" y="${f1(y1)}" width="${f1(Math.max(.6, bw - 1.4))}" height="${f1(h)}" rx="${f1(Math.min(5, bw * .2))}" fill="#bbf7d0" stroke="${COL.ans}" stroke-width="${bw < 8 ? .8 : 1.6}" opacity="${o.toFixed(2)}"/>`; }
    sp.push(rawS("prb", s, { z:1 })); const lab = money(q.prize), fs = Math.min(u * .95, h * .5); if(bw > txW(lab, fs) + 4) for(let i = 0; i < n; i++) sp.push(txS("prl" + i, x + (i + .5) * bw, y1 + h * .5 + fs * .35, lab, { fs, c:"#166534", fix:true, own:true, halo:false, o:seg(e, .4 + i / n * .4, .5 + i / n * .4) }));
    sp.push(txS("pr1", x, y1 + h + u * 1.35, `Prizes: ${n} × ${money(q.prize)} = ${money(R.pay)}`, { a:"start", cls:"ui", fs:u, c:COL.ans, fix:true, own:true, o:seg(e, .6, .9) }));
    const N = R.N, tw = w / N; let v = ""; for(let i = 0; i < N; i++){ const o = seg(g, i / N * .7, i / N * .7 + .2); if(o > 0) v += `<rect x="${f1(x + i * tw + .5)}" y="${f1(y2)}" width="${f1(Math.max(.6, tw - 1))}" height="${f1(h)}" rx="1.5" fill="#fed7aa" stroke="#ea580c" stroke-width=".8" opacity="${o.toFixed(2)}"/>`; }
    sp.push(rawS("tkf", `<rect x="${f1(x)}" y="${f1(y2)}" width="${f1(w)}" height="${f1(h)}" rx="5" fill="#fff" stroke="${COL.soft}" stroke-width="2" stroke-dasharray="6 5"/>`, { z:0, o:seg(e, .6, 1) }), rawS("tkb", v, { z:1 }));
    sp.push(txS("tk1", x, y2 + h + u * 1.35, g > .5 ? `Tickets: ${N} × ${money(R.be)} = ${money(R.pay)}` : `Tickets: ${N} × ?`, { a:"start", cls:"ui", fs:u, c:COL.step, fix:true, own:true, cnt:true, o:seg(e, .6, 1) }));
  }

  /* ---------------- Explore: two cuts ---------------- */
  const HI1 = { both:"Both", one:"Exactly one", any:"At least one", none:"None" };
  const in1 = (hi, x, y) => hi === "both" ? x && y : hi === "one" ? x !== y : hi === "any" ? x || y : !x && !y;
  function cnt1(L, hi){ const C = S.q.C, D = S.q.D, i = L.i, j = L.j; return hi === "both" ? i * j : hi === "one" ? i * (D - j) + (C - i) * j : hi === "any" ? C * D - (C - i) * (D - j) : (C - i) * (D - j); }
  function live1S(sp, b){
    const u = G.u, q = S.q, L = needLive(), Z = squareG(b, q.C, q.D), W = frameS(sp, Z, L.i, L.j, rat(L.i, q.C), rat(L.j, q.D), 1, {}), P = []; G.sqL = Z;
    for(let y = 0; y < q.D; y++) for(let x = 0; x < q.C; x++){ const a = x < L.i, d = y < L.j, on = in1(L.hi, a, d); P.push({ x:Z.x + (x + .5) * Z.p, y:Z.y + (y + .5) * Z.p, h:Z.p * .86, L:[look(a ? 1 : 2, 0, 1), look(d ? 1 : 2, 1, 1)], o:on ? 1 : .2 }); }
    crowdS(sp, "crowd", P); sp.push(hdlS("hx", [Z.x + L.i * Z.p, Z.y + Z.h], COL.start, u * .62), hdlS("hy", [Z.x + Z.w, Z.y + L.j * Z.p], COL.step, u * .62));
  }
  const CH1 = [
    L => ({ h:"Make P(both) exactly 1/4.", ok:Z => cnt1(Z, "both") * 4 === S.R.N }), L => ({ h:"Make P(at least one) exactly 3/4.", ok:Z => cnt1(Z, "any") * 4 === S.R.N * 3 }),
    L => ({ h:"Make both and none equally likely.", ok:Z => cnt1(Z, "both") === cnt1(Z, "none") }), L => ({ h:"Make P(exactly one) exactly 1/2.", ok:Z => cnt1(Z, "one") * 2 === S.R.N }),
    L => ({ h:`Make each ${CX[S.q.cx].it} better than 1/2, but P(both) less than 1/2.`, ok:Z => Z.i * 2 > S.q.C && Z.j * 2 > S.q.D && cnt1(Z, "both") * 2 < S.R.N }),
    L => ({ h:"Make P(both) exactly 3/10.", ok:Z => cnt1(Z, "both") * 10 === S.R.N * 3 }), L => ({ h:"Make P(none) exactly 1/10.", ok:Z => cnt1(Z, "none") * 10 === S.R.N })
  ];
  const can1 = c => { for(let i = 1; i < S.q.C; i++) for(let j = 1; j < S.q.D; j++) if(c.ok({ i, j })) return true; return false; };
  function chal1(L){ const was = L.ch ? L.ch.h : ""; for(let t = 0; t < 60; t++){ const c = pick(CH1)(L); if(c.h !== was && !c.ok(L) && can1(c)) return c; } return null; }
  function live1Card(){
    const L = needLive(), q = S.q, R = S.R, c = CX[q.cx], N = R.N, a = rat(L.i, q.C), b = rat(L.j, q.D), n = cnt1(L, L.hi), p = rat(n, N), ch = L.ch, done = ch && ch.ok(L);
    const how = { both:`${cH(a)} × ${cH(b)}`, one:`${cH(qx(a, qn(b)))} + ${cH(qx(qn(a), b))}`, any:`1 − ${cH(qx(qn(a), qn(b)))}`, none:`${cH(qn(a))} × ${cH(qn(b))}` }[L.hi], t = L.test;
    return `${stepr("ci", `1st ${c.it} ${c.y}`, cH(a), L.i <= 1, L.i >= q.C - 1)}${stepr("cj", `2nd ${c.it} ${c.y}`, cH(b), L.j <= 1, L.j >= q.D - 1)}<div class="ovBtns">${Object.keys(HI1).map(h => chip("hi", h, HI1[h], L.hi === h ? " on" : "")).join("")}</div><div class="bigN sm pq">${EQ(`${how} <wbr>= ${cH(p)}`)}</div><div class="vSay tst">${t ? `Of ${vs(t.n)} people, <b>${vs(t.k)}</b> did. Expected: ${vs(p.v * t.n, 0)}.` : `That is ${n} of ${N} people.`} ${chip("test", 1, t ? "Another 1,000" : "Try 1,000 people")}</div>${chalB(L, ch && ch.h, done)}`;
  }

  /* ---------------- tab 2: the price battle ---------------- */
  /* [first, second, what wins, prize, across, down] */
  const Q2 = {
    a:[[[3, 5], [3, 5], "both", 25, 10, 10], [[1, 2], [1, 2], "both", 20, 10, 10], [[1, 2], [1, 2], "any", 8, 10, 10], [[2, 5], [2, 5], "both", 50, 10, 10], [[1, 2], [1, 2], "one", 12, 10, 10], [[3, 10], [3, 10], "both", 100, 10, 10], [[4, 5], [4, 5], "both", 25, 10, 10], [[1, 5], [1, 5], "both", 100, 10, 10]],
    b:[[[3, 5], [1, 2], "both", 30, 10, 10], [[1, 2], [1, 5], "any", 10, 10, 10], [[7, 10], [2, 5], "both", 25, 10, 10], [[3, 5], [1, 2], "one", 16, 10, 10], [[1, 5], [1, 5], "any", 25, 10, 10], [[1, 2], [2, 5], "one", 18, 10, 10], [[4, 5], [1, 2], "both", 20, 10, 10], [[7, 10], [1, 2], "one", 16, 10, 10]],
    c:[[[2, 3], [1, 4], "any", 12, 12, 8], [[1, 3], [1, 4], "both", 60, 12, 8], [[9, 10], [1, 10], "one", 10, 10, 10], [[5, 6], [3, 5], "both", 18, 12, 10], [[1, 4], [1, 2], "one", 20, 12, 8], [[1, 10], [1, 10], "any", 50, 10, 10], [[2, 3], [3, 4], "both", 20, 12, 8], [[3, 4], [1, 3], "one", 24, 12, 9]]
  };
  const WIN2 = { both:c => `both ${c.y}`, one:c => `exactly one ${c.y}`, any:c => `at least one ${c.y}` };
  /* how the computer thinks. Each one is a real way to work it out, right or wrong */
  const CPU = {
    right:["It worked it out the same way as us.", (q, R) => R.p2.v], first:["It used the chance of the first one only.", (q, R) => R.a.v], add:["It added the two chances.", (q, R) => qp(R.a, R.b).v],
    half:["It took the number halfway between the two chances and halved it.", (q, R) => qp(R.a, R.b).v / 4], both:["It only counted the people with both.", (q, R) => R.p[0].v], way:["It only counted one of the two ways.", (q, R) => R.p[1].v], any:["It counted the people with both as well.", (q, R) => R.any.v]
  };
  const CPUL = { both:["right", "right", "first", "add", "half"], any:["right", "right", "add", "first", "both"], one:["right", "right", "way", "any", "both"] };
  const cpuOf = q => { const R = derive2(q), L = CPUL[q.win].filter(k => { const v = CPU[k][1](q, R) * q.prize; return k === "right" || Math.abs(v - R.be) > .4 && v < q.prize && v > .6; }); return pick(L); };
  const mk2 = (z, l, cx) => { const q = { tab:2, l, cx, a:z[0], b:z[1], win:z[2], prize:z[3], C:z[4], D:z[5] }; q.cpu = cpuOf(q); return q; };
  function derive2(q){ const R = derive1(q), p2 = q.win === "both" ? R.p[0] : q.win === "any" ? R.any : R.one; return Object.assign(R, { p2, w:p2.v * R.N, be:r6(p2.v * q.prize), pay:r6(p2.v * R.N * q.prize) }); }
  const cpuPrice = () => { const R = S.R, v = CPU[S.q.cpu][1](S.q, R) * S.q.prize; return clamp(Math.floor(v * 2 + 1e-9) / 2 + (S.q.cpu === "right" ? .5 : .5), .5, S.q.prize); };
  const isCpu = () => S.set.foe === "cpu", foeN = () => isCpu() ? "Computer" : "Orange";
  const live2 = () => ({ pr:[Math.round(S.q.prize / 2), isCpu() ? cpuPrice() : Math.round(S.q.prize / 2)], hide:[false, isCpu()], day:null, days:null });
  const TC = [[COL.start, "#dbeafe", "#2563eb"], [COL.step, "#ffedd5", "#f97316"]];
  /* who goes where: the cheaper stall gets everyone, and the same price shares them */
  const custs = L => { const N = S.R.N; return L.pr[0] === L.pr[1] ? [Math.ceil(N / 2), Math.floor(N / 2)] : L.pr[0] < L.pr[1] ? [N, 0] : [0, N]; };
  /* one real day, and 100 more. New ones are only drawn when a price has changed */
  function dayOf(){ const L = needLive(), key = L.pr.join("|"); if(!L.day || L.day.key !== key){ const R = S.R, c = custs(L), P = [...Array(R.N)].map(() => [luck() < R.a.v ? 1 : 2, luck() < R.b.v ? 1 : 2]), won = P.map(v => wins2(v)), w = [won.slice(0, c[0]).filter(Boolean).length, won.slice(c[0]).filter(Boolean).length], pf = [0, 1].map(i => r6(c[i] * L.pr[i] - w[i] * S.q.prize)); L.day = { key, c, P, won, w, pf, days:[0, 1].map(i => c[i] ? [...Array(100)].map(() => r6(c[i] * L.pr[i] - tally(c[i], R.p2.v) * S.q.prize)) : []) }; } return L.day; }
  const wins2 = v => { const s = (v[0] === 1) + (v[1] === 1), w = S.q.win; return w === "both" ? s === 2 : w === "one" ? s === 1 : s > 0; };
  const mean = a => a.length ? a.reduce((x, y) => x + y, 0) / a.length : 0, longR = L => custs(L).map((c, i) => r6(c * (L.pr[i] - S.R.be)));
  const dol = v => money(Math.round(v)), dolC = v => v < 0 ? `<b class="cM">${dol(v)}</b>` : `<b class="${v > 0 ? "cG" : ""}">${dol(v)}</b>`;
  /* the scores: one line for each round played since the page was opened */
  const SCORE = new Map(); function bank(){ const L = needLive(); SCORE.set(qKey, { r:longR(L), pr:L.pr.slice() }); }
  /* the round on the board counts once its scores are reached; until then it is worked out, not kept */
  const totals = () => { const now = longR(needLive()); return [0, 1].map(i => [...SCORE.entries()].reduce((a, [k, r]) => a + (k === qKey ? 0 : r.r[i]), now[i])); }, rounds = () => SCORE.size + (SCORE.has(qKey) ? 0 : 1);
  function onDraw(){ if(S.q.tab === 2 && curId() === "score" && atRest()) bank(); }

  function steps2(add0, q, R){
    const add = mixAdd(add0, q), c = CX[q.cx], w = WIN2[q.win](c), N = R.N, A = cH(R.a), B = cH(R.b), W = isInt(R.w) ? vs(R.w) : `about ${vs(R.w, 1)}`, V = id => S.votes[id], pr = money(q.prize);
    add("bid", "Set your prices", isCpu() ? "Work out a price that beats the other stall and still makes money." : "Work it out on paper first. Take turns to set your price, and hide it from the other team.", { dur:900, side:bidCard, sideKey:"bid", hands:true });
    add("day", "Open for one day", `The cheaper stall gets all ${N} people. The same price shares them.`, { dur:5200, side:tillCard, sideKey:"till", w:[SENT(() => { const d = dayOf(); return `One day: Blue <span class="nw">${dol(d.pf[0])}</span>, ${foeN()} <span class="nw">${dol(d.pf[1])}</span>.`; }, { live:true })] });
    add("days", "Open for 100 days", "Each dot is one day. One day can be lucky. The average tells you about the price.", { dur:4200, side:daysCard, sideKey:"days", w:[SENT(() => { const d = dayOf(); return `100 days, on average: Blue <span class="nw">${dol(mean(d.days[0]))}</span>, ${foeN()} <span class="nw">${dol(mean(d.days[1]))}</span>.`; }, { live:true })] });
    const add2 = r6(qp(R.a, R.b).v * N), both = q.win === "both", any = q.win === "any";
    const how = both ? `${A} × ${B} = ${cH(R.p2)}` : any ? `1 − ${cH(R.na)} × ${cH(R.nb)} = ${cH(R.p2)}` : `${cH(R.p[1])} + ${cH(R.p[2])} = ${cH(R.p2)}`;
    add("win", "How many win?", `The winners are the people with ${w}.`, { dur:1600, ask:askN(`On an average day, how many of the ${N} people win?`, [[R.w, Yes(`${how} of ${N}.`)], both ? [add2 <= N ? add2 : r6(R.a.v * N), add2 <= N ? "That adds the two chances. You need both, so it must be fewer." : `That is the first ${c.it} only.`] : any ? [add2 <= N ? add2 : 0, `That adds the two groups, so it counts the ${R.n[0]} people with both twice.`] : [R.n[1], "That is only one of the two ways."], both ? [r6(R.a.v * N), `That is the first ${c.it} only.`] : any ? [R.n[0], "Those people got both. One is enough to win here."] : [r6(R.any.v * N), `That counts the ${R.n[0]} people with both. They don’t win here.`], [R.n[3], "Those people got none."]], v => isInt(v) ? vs(v) : `about ${vs(v, 1)}`), w:[LINE(`P(win) = ${how}`, { gate:"win" }), LINE(`${cH(R.p2)} of ${N} = ${NUM(W)} winners`, { gate:"win" })] });
    add("even", "What price breaks even?", "", { dur:1800, tipNow:() => told("even") && isCpu() ? `The computer charged ${money(cpuPrice())}. ${CPU[q.cpu][0]}` : "Below this price the stall loses money. Above it, the stall makes money.", tip:"The computer charged $00.00. It took the number halfway between the two chances and halved it.",
      ask:askN(`${cap(W)} winners at ${pr} each. What price breaks even?`, [[R.be, Yes(`${pr} × ${cH(R.p2)}. Each ticket pays for its share of the prizes.`)], [r6(R.a.v * q.prize), `That uses the first ${c.it} only.`], [q.prize, "Then nobody would play: you pay as much as you can win."], [r6(R.be / 2), "That pays for only half of the prizes."], [r6(R.be * 2), "That is twice what the prizes cost."]], money), w:[LINE(`${pr} × ${cH(R.p2)} = ${NUM(money(R.be))} breaks even`, { gate:"even", ans:true })] });
    add("score", "The scores", "Points are for the price, not the luck: the profit on an average day. Press New question for the next round.", { dur:1400, side:scoreCard, sideKey:"score", w:[SENT(() => { const r = longR(needLive()); return `An average day: Blue <span class="nw">${dol(r[0])}</span>, ${foeN()} <span class="nw">${dol(r[1])}</span>.`; }, { live:true })] });
  }

  /* ---------------- the cards ---------------- */
  const PSTEP = [.5, 1, 5, -.5, -1, -5];
  function bidRow(i, L){
    const v = L.pr[i], h = L.hide[i], n = i ? foeN() : "Blue", c = i ? "c2" : "c1"; if(i && isCpu()) return `<div class="bid o"><div class="bh"><b class="${c}">Computer</b><span class="bv">$ ?</span></div><small>It has set its price. You will see it when the stalls open.</small></div>`;
    return `<div class="bid ${i ? "o" : "b"}"><div class="bh"><b class="${c}">${n}</b><span class="bv">${h ? "$ ?" : v.toFixed(2).replace(/^/, "$")}</span>${isCpu() ? "" : `<button type="button" class="ovChip" data-act="hide" data-v="${i}" aria-pressed="${h}">${h ? "Show" : "Hide"}</button>`}</div><div class="bb">${PSTEP.map(s => `<button type="button" data-act="bid${i}" data-v="${s}"${h || s < 0 && v <= .5 || s > 0 && v >= S.q.prize ? " disabled" : ""} aria-label="${n}: ${s < 0 ? "down" : "up"} ${money(Math.abs(s))}">${s < 0 ? MINUS : "+"}${Math.abs(s) < 1 ? "50c" : "$" + Math.abs(s)}</button>`).join("")}</div></div>`;
  }
  const bidCard = () => { const L = needLive(); return `${bidRow(0, L)}${bidRow(1, L)}${vsay("A price has to beat the other stall, but it still has to pay for the prizes.", "ask")}`; };
  const tillRow = (i, d, e, L) => { const q = S.q, c = d.c[i], on = e == null ? 1 : seg(e, .55, .9), w = Math.round(d.w[i] * on), inn = r6(c * L.pr[i]), out = w * q.prize; return `<div class="till"><b class="${i ? "c2" : "c1"}">${i ? foeN() : "Blue"} at ${money(L.pr[i])}</b>${c ? `<table><tr><td>${c} tickets</td><td>${money(inn)}</td></tr><tr><td>${w} winner${w === 1 ? "" : "s"}</td><td>${MINUS}${money(out)}</td></tr><tr class="t"><td>Profit</td><td>${on >= 1 ? dolC(d.pf[i]) : "…"}</td></tr></table>` : `<div class="no">Nobody came. Profit $0.</div>`}</div>`; };
  const tillCard = (k, e) => { const d = dayOf(), L = needLive(); return tillRow(0, d, e, L) + tillRow(1, d, e, L); };
  function daysCard(){ const d = dayOf(), L = needLive(), m = d.days.map(mean), bad = d.days.map(x => x.filter(v => v < 0).length); return `<div class="vHead">Average profit a day</div>${tiles([tile("Blue at " + money(L.pr[0]), dolC(m[0])), tile(`${foeN()} at ${money(L.pr[1])}`, dolC(m[1]))])}${[0, 1].map(i => d.c[i] ? `<div class="vRow"><span>${i ? foeN() : "Blue"}: days that lost money</span><span>${bad[i]} of 100</span></div>` : "").join("")}${vsay(m.every((v, i) => !d.c[i] || v < 0) ? "On average, this loses money. How would you change the price?" : bad.some((v, i) => d.c[i] && v > 0) ? "Even a good price can have bad days. Which price would you keep?" : "No day lost money. Could the price be lower and still work?", "ask")}`; }
  function scoreCard(){ const L = needLive(), r = longR(L), T = totals(), n = rounds(), lead = T[0] === T[1] ? "It is a tie." : `${T[0] > T[1] ? "Blue" : foeN()} is in front.`, best = Math.floor(S.R.be * 2 + 1e-9) / 2 + .5; return `<div class="vHead">${n === 1 ? "After 1 round" : `After ${n} rounds`}</div>${tiles([tile("Blue", dolC(T[0])), tile(foeN(), dolC(T[1]))])}<div class="vRow wr"><span>This round</span><span>${dol(r[0])} and ${dol(r[1])}</span></div>${vsay(`${lead} The lowest price that makes money here is ${money(best)}.`, "good")}<div class="ovBtns">${chip("wipe", 1, "Start the scores again")}</div>`; }

  /* ---------------- the pictures ---------------- */
  function deal2(sp, b, q, R){
    const u = G.u, h = b.h * .8, w = Math.min(b.w * .36, h * 1.5), y = b.y + b.h * .06; [0, 1].forEach(i => { const x = i ? b.x + b.w - w - b.w * .03 : b.x + b.w * .03; sp.push(rawS("st" + i, stallH(x, y, w, h, TC[i][2], TC[i][1]), { z:1 }), txS("sp" + i, x + w / 2, y + h * .58, "$ ?", { fs:u * 2.2, c:TC[i][0], fix:true, own:true }), txS("sn" + i, x + w / 2, y + h * .9, i ? foeN() : "Blue", { cls:"ui", fs:u, c:TC[i][0], fix:true, own:true, halo:false })); });
    sp.push(txS("vs", b.x + b.w / 2, y + h * .58, "or", { cls:"ui", fs:u * 1.2, c:COL.muted, fix:true, own:true }));
  }
  function scene2(k){
    const sp = [], u = G.u, q = S.q, R = S.R; if(G.card){ deal2(sp, { x:0, y:0, w:G.W, h:G.H }, q, R); return sp; }
    const b = roomK(k), id = idAt(k), N = R.N, L = needLive();
    if(id === "days"){ days2(sp, b, G.e); return sp; }
    if(id === "win"){ const Z = squareG(b, q.C, q.D), c1 = R.n1 / q.D, r1 = Math.round(R.b.v * q.D), g = got(k, "win"), P = []; frameS(sp, Z, c1, r1, R.a, R.b, 1, {}); for(let y = 0; y < q.D; y++) for(let x = 0; x < q.C; x++){ const v = [x < c1 ? 1 : 2, y < r1 ? 1 : 2]; P.push({ x:Z.x + (x + .5) * Z.p, y:Z.y + (y + .5) * Z.p, h:Z.p * .86, L:[look(v[0], 0, 1), look(v[1], 1, 1)], o:wins2(v) ? 1 : 1 - .82 * g }); } crowdS(sp, "sqc", P); return sp; }
    if(id === "even"){ even2(sp, b, got(k, "even")); return sp; }
    /* the stalls */
    const sc = id === "score", sh = b.h * (sc ? .62 : .5), sw = Math.min(b.w * .44, sh * 1.35), y = b.y + u * 1.9 + (sc ? b.h * .05 : 0), X = [b.x + b.w * .25 - sw / 2, b.x + b.w * .75 - sw / 2], dy = id === "day", e = dy ? G.e : sc ? 1 : 0, T = sc ? longR(L) : null, tt = sc ? totals() : null;
    const c = CX[q.cx], f2 = u * .92, L1 = [["t", `${cap(WIN2[q.win](c))} wins ${money(q.prize)}`, COL.ans]]; sp.push(txS("dh", b.x + b.w / 2, b.y + u * .95, `${cap(WIN2[q.win](c))} wins ${money(q.prize)}`, { cls:"ui", fs:u * 1.05, c:COL.ans, fix:true, own:true }));
    [0, 1].forEach(i => { const hid = L.hide[i] && k < IDX.day || L.hide[i] && dy && G.e < .12, big = sc ? dol(T[i]) : hid ? "$ ?" : money(L.pr[i]); sp.push(rawS("st" + i, stallH(X[i], y, sw, sh, TC[i][2], TC[i][1]), { z:1 }), txS("sp" + i, X[i] + sw / 2, y + sh * .56, big, { fs:Math.min(sh * .2, u * 2.6), c:sc && T[i] < 0 ? COL.red : TC[i][0], fix:true, own:true }), txS("sn" + i, X[i] + sw / 2, y + sh * .9, sc ? "an average day" : i ? foeN() : "Blue", { cls:"ui", fs:Math.min(u * .95, sh * .1), c:TC[i][0], fix:true, own:true, halo:false })); if(sc) sp.push(txS("sq" + i, X[i] + sw / 2, y + sh + u * 2, `${i ? foeN() : "Blue"}: ${dol(tt[i])} in all`, { cls:"ui", fs:u * 1.05, c:TC[i][0], fix:true, own:true })); });
    if(sc){ const w = T[0] === T[1] ? -1 : T[0] > T[1] ? 0 : 1; if(w >= 0) sp.push(rawS("ros", `<path d="M${f1(X[w] + sw * .9)} ${f1(y + sh * .04)}l${f1(-u * .7)} ${f1(u * 2.6)}l${f1(u * .7)} ${f1(-u * .5)}l${f1(u * .7)} ${f1(u * .5)}z" fill="#facc15"/><circle cx="${f1(X[w] + sw * .9)}" cy="${f1(y)}" r="${f1(u * 1.15)}" fill="#fde047" stroke="#a16207" stroke-width="2.4"/><path d="M${f1(X[w] + sw * .9 - u * .45)} ${f1(y)}l${f1(u * .35)} ${f1(u * .4)}l${f1(u * .6)} ${f1(-u * .8)}" fill="none" stroke="#a16207" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>`, { z:3 })); return sp; }
    /* the crowd waits in the middle, then goes to the cheaper stall */
    const by = y + sh + u * .8, bh = b.y + b.h - by, mid = blockIn({ x:b.x + b.w * .12, y:by, w:b.w * .76, h:bh }, N, { max:u * 1.5 }); if(!dy){ crowdS(sp, "bcr", [...Array(N).keys()].map(i => Object.assign(seat(mid, i), { L:[LK0, LK0] }))); return sp; }
    const D = dayOf(), F = [0, 1].map(i => D.c[i] ? blockIn({ x:X[i] - b.w * .02, y:by, w:sw + b.w * .04, h:bh }, D.c[i], { max:u * 1.5, top:true }) : null), sd = kept(q, "day", N); let n = [0, 0]; crowdS(sp, "bcr", [...Array(N).keys()].map(i => { const s = i < D.c[0] ? 0 : 1, P = walk(seat(mid, sd[i]), seat(F[s], n[s]++), late(seg(e, .06, .46), sd[i], N, .4)), a = seg(e, .5 + sd[i] / N * .22, .56 + sd[i] / N * .22); P.L = [look(D.P[i][0], 0, a), look(D.P[i][1], 1, seg(a, .3, 1))]; P.o = D.won[i] ? 1 : 1 - .6 * seg(e, .82, 1); return P; }));
    return sp;
  }
  function days2(sp, b, e){
    const u = G.u, L = needLive(), D = dayOf(), h = b.h / 2, at = [0, 1].map(i => D.c[i] * L.pr[i]), F = dotsF({ x:b.x + u * .8, w:b.w - u * 1.6 }, D.days, { h:h - u * 6, lo:0, hi:0, step:S.q.prize, at });
    [0, 1].forEach(i => { const y = b.y + h * i + h - u * 2.3, X0 = F.X(0); sp.push(txS("dt" + i, b.x + u * .4, b.y + h * i + u * 1.15, `${i ? foeN() : "Blue"} at ${money(L.pr[i])}`, { a:"start", cls:"ui", fs:u, c:TC[i][0], fix:true, own:true })); sp.push(rawS("dz" + i, `<rect x="${f1(b.x + u * .8)}" y="${f1(y - h + u * 4.2)}" width="${f1(Math.max(0, X0 - b.x - u * .8))}" height="${f1(h - u * 4.2)}" fill="#fef2f2"/><line x1="${f1(X0)}" y1="${f1(y - h + u * 4.2)}" x2="${f1(X0)}" y2="${f1(y)}" stroke="${COL.soft}" stroke-width="2" stroke-dasharray="5 5"/>`, { z:0 })); axisS(sp, "dx" + i, F, y, { lab:v => dol(v) });
      if(!D.c[i]){ sp.push(txS("dn" + i, b.x + b.w / 2, y - h * .3, "Nobody came: $0 every day", { cls:"ui", fs:u, c:COL.muted, fix:true, own:true })); return; } dotsS(sp, "dd" + i, F, D.days[i], { y, at:at[i], t:seg(e, .05, .85), c:TC[i][2] }); const m = mean(D.days[i]), x = F.X(m), o = seg(e, .86, 1); sp.push(rawS("da" + i, `<line x1="${f1(x)}" y1="${f1(y)}" x2="${f1(x)}" y2="${f1(y - h + u * 3.8)}" stroke="${COL.ink}" stroke-width="3"/>`, { z:3, o }), txS("dl" + i, clamp(x, b.x + u * 1.2 + txW(`${i ? foeN() : "Blue"} at ${money(L.pr[i])}`, u, "ui") + txW(`average ${dol(m)}`, u * 1.05) / 2, b.x + b.w - u * 5), y - h + u * 3.2, `average ${dol(m)}`, { fs:u * 1.05, c:COL.ink, fix:true, own:true, o })); });
  }
  function even2(sp, b, g){
    const u = G.u, q = S.q, R = S.R, L = needLive(), mx = Math.max(q.prize, ...L.pr), F = { X:v => b.x + u * 1.6 + v / mx * (b.w - u * 3.2), lo:0, hi:mx }, y = b.y + b.h * .58, X = F.X(R.be), zw = [["loses money", F.X(0), X, "#991b1b"], ["makes money", X, F.X(mx), "#166534"]]; axisS(sp, "ex", F, y, { lab:v => money(v) });
    if(g > 0) sp.push(rawS("ez", `<rect x="${f1(F.X(0))}" y="${f1(y - u * 1.5)}" width="${f1((X - F.X(0)) * g)}" height="${f1(u * 1.5)}" fill="#fecaca"/><rect x="${f1(X)}" y="${f1(y - u * 1.5)}" width="${f1((F.X(mx) - X) * g)}" height="${f1(u * 1.5)}" fill="#bbf7d0"/><path d="M${f1(X)} ${f1(y + u * 1.9)}l${f1(-u * .5)} ${f1(u * .9)}h${f1(u)}z" fill="${COL.ink}"/><line x1="${f1(X)}" y1="${f1(y - u * 1.5)}" x2="${f1(X)}" y2="${f1(y + u * 1.9)}" stroke="${COL.ink}" stroke-width="2.6"/>`, { z:0 })); if(g > 0) zw.forEach(([t, p, r, c], i) => { if(txW(t, ft(.84), "ui") + u < r - p) sp.push(txS("ezt" + i, (p + r) / 2, y - u * .48, t, { cls:"ui", fs:ft(.84), c, fix:true, own:true, halo:false, o:seg(g, .5, 1) })); }); if(g > 0) sp.push(txS("eb", clamp(X, b.x + u * 5.4, b.x + b.w - u * 5.4), y + u * 4.1, `${money(R.be)} breaks even`, { fs:u * 1.15, c:COL.ink, fix:true, own:true, o:g }));
    const near2 = Math.abs(F.X(L.pr[0]) - F.X(L.pr[1])) < u * 9; [0, 1].forEach(i => { const x = F.X(L.pr[i]), up = near2 && i ? u * 5.4 : u * 2.4, tw = txW(`${i ? foeN() : "Blue"} ${money(L.pr[i])}`, ft(.95), "ui") + u * 1, x0 = clamp(x - (i ? 0 : tw), b.x, b.x + b.w - tw), yt = y - u * 1.5 - up; sp.push(rawS("ef" + i, `<line x1="${f1(x)}" y1="${f1(y)}" x2="${f1(x)}" y2="${f1(yt - u * .9)}" stroke="${TC[i][2]}" stroke-width="3.4"/><rect x="${f1(x0)}" y="${f1(yt - u * .95)}" width="${f1(tw)}" height="${f1(u * 1.7)}" rx="${f1(u * .4)}" fill="${TC[i][2]}"/>`, { z:2 }), txS("et" + i, x0 + tw / 2, yt + u * .25, `${i ? foeN() : "Blue"} ${money(L.pr[i])}`, { cls:"ui", fs:ft(.95), c:"#ffffff", fix:true, own:true, halo:false, z:4 })); });
  }

  /* ---------------- tab 3: every outcome of two things ---------------- */
  /* A and B: what each can show. res: what counts. order: the runners in the race, name(r) their words, most: the most likely one(s) */
  const D6 = [1, 2, 3, 4, 5, 6], num = v => String(v);
  const KD = {
    coins:{ t:"Two coins", go:"toss", A:["H", "T"], B:["H", "T"], art:["coin", "coin"], one:"coin", res:(a, b) => (a === "H") + (b === "H"), order:[0, 1, 2], what:"How many heads?", name:r => ["no heads", "one head", "two heads"][r], short:r => ["0 heads", "1 head", "2 heads"][r], P:"one head", t0:1, goal:8,
      where:[[2, "HT and TH. They are different outcomes: look at which coin is which."], [1, "HT and TH are different outcomes. Look at the first coin."], [3, "That counts HH too. It has two heads."]], list:[[4, "2 for the first coin, and 2 for each of those."], [3, "HT and TH are different outcomes, so “one head” is two of them."], [2, "Each coin has 2 sides, but there are two coins."]], bad:[[1, 3], "There are 3 results, but they aren’t equally likely. One head can happen in two ways."] },
    spins:{ t:"Two spinners", go:"spin", A:[1, 2, 3], B:[1, 2, 3], art:["spin", "spin"], one:"spinner", res:(a, b) => a + b, order:[2, 3, 4, 5, 6], what:"Add the two numbers.", name:r => `a total of ${r}`, short:num, P:"total of 4", t0:4, goal:8, sum:1,
      where:[[3, "1 + 3, 2 + 2 and 3 + 1."], [2, "1 + 3 and 3 + 1 are different outcomes: look at which spinner is which."], [4, "4 is the total. Count the squares that have it."]], list:[[9, "3 for the first spinner, and 3 for each of those."], [6, "That adds 3 and 3. Each of the 3 numbers can go with 3 others."], [5, "There are 5 totals, but some can happen in more than one way."]], bad:[[1, 5], "There are 5 totals, but they aren’t equally likely."] },
    sum:{ t:"Two dice", go:"roll", A:D6, B:D6, art:["die", "die"], one:"die", res:(a, b) => a + b, order:[2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12], what:"Add the two numbers.", name:r => `a total of ${r}`, short:num, P:"total of 7", t0:7, goal:8, sum:1,
      where:[[6, "one in every row: whatever the first die shows, one number on the second makes 7."], [3, "3 + 4 and 4 + 3 are different outcomes: look at which die is which."], [7, "7 is the total. Count the squares that have it."]], list:[[36, "6 for the first die, and 6 for each of those."], [12, "That adds 6 and 6. Each of the 6 numbers can go with 6 others."], [11, "There are 11 totals, but most can happen in more than one way."], [21, "That counts 3 + 4 and 4 + 3 as the same. Look at which die is which."]], bad:[[1, 11], "There are 11 totals, but they aren’t equally likely."] },
    diff:{ t:"Two dice", go:"roll", A:D6, B:D6, art:["die", "die"], one:"die", res:(a, b) => Math.abs(a - b), order:[0, 1, 2, 3, 4, 5], what:"Take the smaller number from the larger.", name:r => `a difference of ${r}`, short:num, P:"difference of 1", t0:1, goal:8,
      where:[[10, "five pairs of neighbours, and each pair can happen both ways round."], [5, "1 and 2, then 2 and 1: those are different outcomes."], [6, "That is how many doubles there are."]], list:[[36, "6 for the first die, and 6 for each of those."], [12, "That adds 6 and 6. Each of the 6 numbers can go with 6 others."], [6, "There are 6 differences, but most can happen in more than one way."]], bad:[[1, 6], "There are 6 differences, but they aren’t equally likely."] },
    prod:{ t:"Two dice", go:"roll", A:D6, B:D6, art:["die", "die"], one:"die", res:(a, b) => a * b % 2, cell:(a, b) => a * b, order:[1, 0], what:"Multiply. Is the answer odd or even?", name:r => r ? "an odd product" : "an even product", short:r => r ? "odd" : "even", P:"even product", t0:0, goal:12,
      where:[[27, "the answer is odd only when both numbers are odd: 9 squares."], [18, "Half of the numbers on a die are even, but one even number is enough to make the product even."], [9, "Those are the odd ones."]], list:[[36, "6 for the first die, and 6 for each of those."], [12, "That adds 6 and 6. Each of the 6 numbers can go with 6 others."], [2, "There are 2 results, but many ways to get each one."]], bad:[[1, 2], "There are 2 results, but they aren’t equally likely."] },
    max:{ t:"Two dice", go:"roll", A:D6, B:D6, art:["die", "die"], one:"die", res:(a, b) => Math.max(a, b), order:D6, what:"Keep the bigger number. For a double, keep that number.", name:r => `${r} is the bigger number`, short:num, P:"bigger number is 6", t0:6, goal:8,
      where:[[11, "a 6 on the first die, or on the second, or on both: 6 + 6 − 1."], [12, "That counts double 6 twice."], [6, "That is only when the first die shows 6."]], list:[[36, "6 for the first die, and 6 for each of those."], [12, "That adds 6 and 6. Each of the 6 numbers can go with 6 others."], [6, "There are 6 results, but most can happen in more than one way."]], bad:[[1, 6], "There are 6 results, but they aren’t equally likely."] },
    sd:{ t:"A spinner and a die", go:"go", A:[1, 2, 3, 4], B:D6, art:["spin", "die"], one:"spinner", res:(a, b) => a + b, order:[2, 3, 4, 5, 6, 7, 8, 9, 10], what:"Add the two numbers.", name:r => `a total of ${r}`, short:num, P:"total of 7", t0:7, goal:8, sum:1,
      where:[[4, "one in every row: 1 + 6, 2 + 5, 3 + 4 and 4 + 3."], [7, "7 is the total. Count the squares that have it."], [3, "Check every row. Each number on the spinner has one partner."]], list:[[24, "4 for the spinner, and 6 for each of those."], [10, "That adds 4 and 6. Each of the 4 numbers can go with 6 others."], [9, "There are 9 totals, but most can happen in more than one way."]], bad:[[1, 9], "There are 9 totals, but they aren’t equally likely."] }
  };

  /* a sum stays on one line */
  const tie = t => t.replace(/(\d) ([+−]) (\d)/g, "$1\u00a0$2\u00a0$3").replace(/(\d) ([+−]) (\d)/g, "$1\u00a0$2\u00a0$3");
  const mk3 = (kd, l) => ({ tab:3, l, kd });
  function derive3(q){
    const K = KD[q.kd], cells = []; K.A.forEach((a, i) => K.B.forEach((b, j) => cells.push({ i, j, a, b, r:K.res(a, b), v:K.cell ? K.cell(a, b) : K.res(a, b) }))); const n = {}; K.order.forEach(r => { n[r] = cells.filter(c => c.r === r).length; }); const mx = Math.max(...Object.values(n)), best = K.order.filter(r => n[r] === mx); return { K, cells, n, N:cells.length, mx, best, p:rat(n[K.t0], cells.length) };
  }
  const pair3 = (K, c) => K.art[0] === "coin" ? c.a + c.b : `${c.a}, ${c.b}`;
  function steps3(add0, q, R){
    const add = mixAdd(add0, q), K = R.K, others = K.order.filter(r => !R.best.includes(r)).sort((x, y) => R.n[y] - R.n[x]), pickO = [others[0], K.order[0], K.order[K.order.length - 1]].filter((v, i, a) => v != null && !R.best.includes(v) && a.indexOf(v) === i).slice(0, 2), list = R.best.concat(pickO).slice(0, 4).sort((x, y) => K.order.indexOf(x) - K.order.indexOf(y)), ids = "abcde", words = {}, opts = list.map((r, i) => { words[ids[i]] = K.name(r); return [ids[i], cap(K.name(r))]; }); { const t = K.order.length > 2 ? "hey are all the same" : "hey are both the same"; words.z = "t" + t; opts.push(["z", "T" + t]); }
    const right = R.best.map(r => ids[list.indexOf(r)]).filter(Boolean), call = { q:"Which one will win the race most often?", opts, ok:right[0], also:right, hold:true, keep:true, ms:900 }; R.call = { words, right };
    add("call", "Choose your runner", `${K.what} Each result is a runner. The first to ${K.goal} wins.`, { dur:900, ask:call });
    add("race", "Race", "Tap a column to back it: once for blue, twice for orange. Then race.", { dur:900, side:raceCard, sideKey:"race", hands:true, w:[SENT(() => { const L = S.live && S.live.key === qKey ? S.live : null, h = L ? L.hist : []; return h.length ? `Winners so far: ${h.map(r => K.short(r)).join(", ")}.` : "No race finished yet."; }, { live:true })] });
    add("list", "Every outcome", `Each branch is what the first ${K.one} shows. Its row is what the second can show.`, { dur:1600, ask:askN("How many different outcomes are there?", K.list.map(([n, w], i) => [n, i ? tie(w) : Yes(tie(w))])), w:[LINE(`${K.A.length} × ${K.B.length} = ${NUM(R.N)} outcomes`, { gate:"list" })] });
    add("where", "Which ones count?", "", { dur:1200, back:long => { const v = S.votes.call, C = S.R.call; return long ? " Your call: a difference of 1." : v == null ? "" : C.right.includes(v) ? " You called it." : ` Your call: ${C.words[v]}.`; }, tipNow:() => `Now each square shows ${K.cell ? "the product" : K.sum ? "the total" : q.kd === "coins" ? "what the two coins did" : "the result"}.${verdict3()}`, tip:"Now each square shows what the two coins did. You said a difference of 1. Look again.", ask:askN(`How many of the ${R.N} squares give ${K.name(K.t0)}?`.replace(`give ${K.t0} is the bigger number`, `have ${K.t0} as the bigger number`), K.where.map(([n, w], i) => [n, i ? tie(w) : Yes(tie(w))])), w:[LINE(`${R.n[K.t0]} of the ${R.N} outcomes`, { gate:"where" })] });
    add("stack", "Line them up", `The same ${R.N} squares, sorted by result. This is the shape of the race.`, { dur:4200, say:R.best.length === K.order.length ? "Every result has the same number of squares." : `${cap(listAnd(R.best.map(r => K.short(r))))} ${R.best.length > 1 ? "are" : "is"} the most likely: ${R.mx} of the ${R.N} outcomes${R.best.length > 1 ? " each" : ""}.` });
    const half = K.bad; add("chance", "The chance", "Count outcomes that are equally likely: the squares, not the columns.", { dur:900, ask:askD(`What is the chance of ${K.name(K.t0)}?`.replace(`of ${K.t0} is the bigger number`, `that ${K.t0} is the bigger number`), [[EQ(`${FR(R.n[K.t0], R.N)}${R.p.d !== R.N ? ` = ${cH(R.p)}` : ""}`), Yes(`${R.n[K.t0]} of ${R.N} equally likely outcomes.`)], [EQ(cH(Qr(half[0]))), half[1]], R.N - R.n[K.t0] !== R.n[K.t0] ? [EQ(FR(R.n[K.t0], R.N - R.n[K.t0])), "That compares it with the other squares. Compare it with all of them."] : [EQ(FR(1, R.N)), "That is the chance of one square."]]), w:[LINE(`P(${K.P}) = ${FR(R.n[K.t0], R.N)}${R.p.d !== R.N ? ` = ${cH(R.p)}` : ""}`, { gate:"chance", ans:true })] });
    add("live", "Explore", "Choose a rule, or tap squares to make your own event.", liveD());
  }
  function verdict3(){ const v = S.votes.call, C = S.R.call; if(v == null || !told("where")) return ""; return ` You said ${C.words[v]}. ${C.right.includes(v) ? "Yes." : "Look again."}`; }

  /* the race: a go puts a counter in the column for its result */
  const live3 = () => ({ goes:[], hist:[], back:{}, rule:RUL(S.R.K)[0].id, t:S.R.K.sum ? S.R.K.t0 : 6, paint:null, ch:null });
  const rolling = () => S.run && S.run.kind === "race";
  function raceN(L, m){ const o = {}; S.R.K.order.forEach(r => { o[r] = 0; }); L.goes.slice(0, m == null ? L.goes.length : m).forEach(c => { o[S.R.cells[c].r]++; }); return o; }
  function raceGo(m){
    const L = needLive(), R = S.R, K = R.K, from = L.goes.length; let n = raceN(L), won = K.order.find(r => n[r] >= K.goal), k = 0; if(won != null) return;
    while(won == null && k < m){ const c = Math.floor(luck() * R.N); L.goes.push(c); k++; if(++n[R.cells[c].r] >= K.goal) won = R.cells[c].r; }
    if(won != null) L.hist = L.hist.concat(won).slice(-12); if(reduceMotion){ draw(); return; }
    const gap = m === 1 ? 0 : clamp(2600 / k, 55, 260), len = m === 1 ? 1300 : 620; S.run = { kind:"race", t:0, from, m:k, gap, len, f(dt){ this.t += dt; return this.t < len + gap * (k - 1); } }; wake();
  }
  const raceWon = L => { const n = raceN(L); return S.R.K.order.find(r => n[r] >= S.R.K.goal); };
  function raceCard(){ const L = needLive(), K = S.R.K, busy = rolling(), w = busy ? null : raceWon(L), n = L.goes.length, b = Object.keys(L.back).map(Number), who = w == null ? "" : L.back[w] === 1 ? " Blue backed it!" : L.back[w] === 2 ? " Orange backed it!" : b.length ? " Nobody backed it." : ""; return `<div class="vHead">${w != null ? `${cap(K.name(w))} wins.${who}` : `${busy ? S.run.from : n} goes so far`}</div><div class="ovBtns">${chip("race", 1, "One go", " go", w != null)}${chip("race", 5, "Five more", "", w != null)}${chip("race", 999, "Race!", "", w != null)}${chip("race0", 1, "New race", w != null ? " go" : "", !n)}</div><div class="vSay ask rec">${L.hist.length ? `Winners: ${L.hist.map(r => `<b>${K.short(r)}</b>`).join(", ")}` : "Race a few times. Does the same one always win?"}</div>`; }
  function colsF(b, K, rows, o){ const u = G.u, n = K.order.length, w = Math.min(b.w / n, u * (n < 4 ? 8 : 5)), x = b.x + (b.w - n * w) / 2, h = Math.min((b.h - u * 3.4) / rows, u * (o && o.big ? 3 : 2.1)); return { x, w, h, y:b.y + b.h - u * 1.9, n, top:b.y + b.h - u * 1.9 - rows * h }; }
  const drawS3 = (art, x, y, s, v, col, turn) => art === "coin" ? coinH(x, y, s / 2, v) : art === "die" ? dieH(x, y, s, v, col, turn) : `<rect x="${f1(x - s / 2)}" y="${f1(y - s / 2)}" width="${f1(s)}" height="${f1(s)}" rx="${f1(s * .5)}" fill="#fff" stroke="${col}" stroke-width="${f1(Math.max(1.6, s * .07))}"/><text x="${f1(x)}" y="${f1(y + s * .2)}" font-size="${f1(s * .58)}" text-anchor="middle" class="mt" fill="${col}">${v}</text>`;
  const SPC = ["#bfdbfe", "#fed7aa", "#bbf7d0", "#ddd6fe"];
  /* a counter with what happened on it */
  const cellH = (x, y, w, h, t, f, c, o, fs) => `<g${o != null && o < 1 ? ` opacity="${o.toFixed(2)}"` : ""}><rect x="${f1(x - w / 2 + .8)}" y="${f1(y - h / 2 + .8)}" width="${f1(Math.max(1, w - 1.6))}" height="${f1(Math.max(1, h - 1.6))}" rx="${f1(Math.min(6, h * .2))}" fill="${f}" stroke="${c}" stroke-width="1.3"/>${t === "" || fs && fs < 8.4 ? "" : `<text x="${f1(x)}" y="${f1(y + (fs || h * .5) * .35)}" font-size="${f1(fs || h * .5)}" text-anchor="middle" class="mt" fill="${c}">${t}</text>`}</g>`;
  function race3(sp, b){
    const u = G.u, L = needLive(), R = S.R, K = R.K, r = rolling() ? S.run : null, th = u * 4.6, C = colsF({ x:b.x, y:b.y + th, w:b.w, h:b.h - th }, K, K.goal), n = {}, now = r ? r.t : 0; K.order.forEach(k => { n[k] = 0; }); const fs = Math.min(C.h * .6, C.w * .27, u); let s = "", cur = null;
    L.goes.forEach((ci, i) => { const c = R.cells[ci], j = K.order.indexOf(c.r), X = C.x + (j + .5) * C.w, Y = C.y - (n[c.r]++ + .5) * C.h, bk = L.back[c.r]; let x = X, y = Y, o = 1; if(r && i >= r.from){ const tt = now - (i - r.from) * r.gap; if(tt < 0) return; cur = c; const z = ease(seg(tt, r.m === 1 ? 700 : 120, r.len)); x = lerp(b.x + b.w / 2, X, z); y = lerp(b.y + th * .55, Y, z); o = seg(tt, r.m === 1 ? 560 : 60, r.m === 1 ? 720 : 160); } else cur = c; s += cellH(x, y, Math.min(C.w * .94, C.h * 2.6), C.h, pair3(K, c), bk ? TC[bk - 1][1] : "#f8fafc", bk ? TC[bk - 1][0] : COL.line, o, fs); });
    let g = `<line x1="${f1(C.x)}" y1="${f1(C.y)}" x2="${f1(C.x + C.w * C.n)}" y2="${f1(C.y)}" stroke="${COL.line}" stroke-width="2.6"/><line x1="${f1(C.x)}" y1="${f1(C.top)}" x2="${f1(C.x + C.w * C.n)}" y2="${f1(C.top)}" stroke="${COL.ans}" stroke-width="3" stroke-dasharray="8 6"/>`; for(let i = 0; i <= C.n; i++) g += `<line x1="${f1(C.x + i * C.w)}" y1="${f1(C.top)}" x2="${f1(C.x + i * C.w)}" y2="${f1(C.y)}" stroke="${COL.grid}" stroke-width="1.4"/>`;
    K.order.forEach((k, j) => { const bk = L.back[k]; if(bk) g += `<rect x="${f1(C.x + j * C.w + 1)}" y="${f1(C.top)}" width="${f1(C.w - 2)}" height="${f1(C.y - C.top)}" fill="${TC[bk - 1][1]}" opacity=".45"/>`; }); sp.push(rawS("rg", g, { z:0 }), rawS("rc", s, { z:2 }));
    K.order.forEach((k, j) => { const bk = L.back[k]; sp.push(txS("rl" + j, C.x + (j + .5) * C.w, C.y + u * 1.3, K.short(k), { cls:K.short(k).length > 2 ? "ui" : "mt", fs:u * (K.short(k).length > 2 ? .95 : 1.2), c:bk ? TC[bk - 1][0] : COL.ink, fix:true, own:true })); });
    sp.push(txS("fin", C.x + C.w * C.n, C.top - u * .4, `first to ${K.goal}`, { a:"end", cls:"ui", fs:ft(.8), c:COL.ans, fix:true, own:true })); G.col3 = { C, K };
    /* what was thrown last */
    const sz = u * 3, spin = r && r.m === 1 && now < 700, X = b.x + b.w * .5, y = b.y + th * .42; if(cur || !L.goes.length){ const c = cur || { a:K.A[0], b:K.B[0] }, f = spin ? Math.floor(now / 80) : 0, a = spin ? K.A[f % K.A.length] : c.a, d = spin ? K.B[(f * 5 + 2) % K.B.length] : c.b, tn = spin ? Math.sin(now / 60) * 12 : 0; if(!r || r.m === 1 || cur) sp.push(rawS("now", drawS3(K.art[0], X - sz * .75, y, sz, a, COL.start, tn) + drawS3(K.art[1], X + sz * .75, y, sz, d, COL.step, -tn), { z:3, o:cur || spin ? 1 : .35 })); if(cur && !spin) sp.push(txS("nowt", X + sz * 1.6, y + u * .4, K.art[0] === "coin" ? K.short(cur.r) : K.cell ? `${cur.a} × ${cur.b} = ${cur.v}` : K.sum ? `${cur.a} + ${cur.b} = ${cur.r}` : `→ ${cur.r}`, { a:"start", fs:u * 1.2, c:COL.ink, fix:true, own:true, cnt:true })); }
  }
  /* the grid: the first thing down the side (each with its branch), the second along the top */
  function gridF(b, K){ const u = G.u, l = u * 6.6, t = u * 2.7, nA = K.A.length, nB = K.B.length, h = Math.min((b.h - t - u * .3) / nA, u * (nA < 4 ? 5.8 : 4.4)), w = Math.min((b.w - l - u * .3) / nB, h * 1.55, u * (nA < 4 ? 7.4 : 5.6)), W = l + w * nB, H = t + h * nA, x = b.x + (b.w - W) / 2, y = b.y + (b.h - H) / 2; return { x:x + l, y:y + t, w, h, l, t, x0:x, nA, nB, X:j => x + l + (j + .5) * w, Y:i => y + t + (i + .5) * h }; }
  function gridS(sp, F, K, rows, o){
    const u = G.u, sz = Math.min(F.h * .78, u * 2.1), sx = F.x - u * 1.7, ry = F.y + F.h * F.nA / 2, rx = F.x0 + u * .3; let s = ""; for(let i = 0; i < F.nA; i++){ const y = F.Y(i); s += `<path d="M${f1(rx)} ${f1(ry)}L${f1(sx - sz * .6)} ${f1(y)}" stroke="${COL.soft}" stroke-width="2.4" stroke-linecap="round" fill="none"/>${drawS3(K.art[0], sx, y, sz, K.A[i], COL.start)}`; } s += `<circle cx="${f1(rx)}" cy="${f1(ry)}" r="${f1(u * .3)}" fill="${COL.line}"/>`;
    const st = Math.min(F.w * .7, u * 2); for(let j = 0; j < F.nB; j++) s += drawS3(K.art[1], F.X(j), F.y - u * 1.35, st, K.B[j], COL.step); sp.push(rawS("gr", s, { z:1, o }));
  }
  function scene3(k){
    const sp = [], u = G.u, q = S.q, R = S.R, K = R.K;
    if(G.card){ const s = G.H * .56, x = G.W / 2, y = G.H * .46; sp.push(rawS("c3", [0, 1].map(j => { const X = x + (j ? 1 : -1) * s * .9; return K.art[j] === "spin" ? spinH(X, y, s * .62, (j ? K.B : K.A).map(String), SPC, j ? 200 : 75) : drawS3(K.art[j], X, y, s, K.art[j] === "coin" ? (j ? "T" : "H") : j ? 3 : 4, j ? COL.step : COL.start, K.art[j] === "die" ? (j ? 9 : -7) : 0); }).join(""), { z:1 })); return sp; }
    const b = roomK(k), id = idAt(k); if(id === "card" || id === "call" || id === "race"){ race3(sp, b); return sp; }
    const F = gridF(b, K), W = Math.min(F.w, 1e3), h = F.h, L = id === "live" ? needLive() : null;
    if(id === "live"){ gridS(sp, F, K, 1, 1); const on = event3(L); let s = ""; R.cells.forEach((c, i) => { s += cellH(F.X(c.j), F.Y(c.i), W, h, K.art[0] === "coin" ? pair3(K, c) : showV(L, c), on[i] ? "#bbf7d0" : "#fff", on[i] ? "#166534" : PEDGE, 1, Math.min(h * .5, W * .34, u * 1.2)); }); sp.push(rawS("ce", s, { z:2 })); G.grid3 = F; return sp; }
    const e = isS(k, "list") ? G.e : 1, gl = got(k, "list"), gw = got(k, "where"), wh = isS(k, "where") ? G.e : atS(k, "where") ? 1 : 0, st = isS(k, "stack") ? G.e : atS(k, "stack") ? 1 : 0, sub = R.mx > 12 ? 4 : 1, C = colsF(b, K, Math.ceil(R.mx / sub), { big:true }), cn = {}; K.order.forEach(r => { cn[r] = 0; });
    if(st < 1) gridS(sp, F, K, 1, seg(e, .1, .5) * (1 - seg(st, 0, .25))); let s = ""; const cw = Math.min(C.w * .94 / sub, C.h * 2.6), fc = Math.min(h * .5, W * .34, u * 1.2);
    R.cells.forEach((c, i) => {
      const op = c.i === 0 ? seg(e, .35 + c.j * .06, .55 + c.j * .06) : seg(gl, (c.i - 1) / F.nA * .7 + c.j * .02, (c.i - 1) / F.nA * .7 + .25 + c.j * .02), j = K.order.indexOf(c.r), row = cn[c.r]++, hit = c.r === K.t0, z = late(seg(st, .15, 1), i, R.N, .45), x = lerp(F.X(c.j), C.x + (j + .5) * C.w + (row % sub - (sub - 1) / 2) * cw, z), y = lerp(F.Y(c.i), C.y - (Math.floor(row / sub) + .5) * C.h, z), ww = lerp(W, cw, z), hh = lerp(h, C.h, z), lit = hit ? gw : 0; if(op <= 0) return;
      const f = mixC("#ffffff", "#bbf7d0", lit), cc = mixC("#475569", "#166534", lit), fs = lerp(fc, Math.min(C.h * .6, cw * .3, u), z), res = K.art[0] === "coin" ? 0 : wh * (1 - seg(st, 0, .2)), t = res > .5 ? String(c.v) : pair3(K, c); s += cellH(x, y, ww, hh, t, f, cc, op * (hit ? 1 : 1 - .45 * gw * (1 - st)), res > .5 ? fs * 1.05 : fs * .92);
    });
    sp.push(rawS("ce", s, { z:2 })); if(st > 0){ sp.push(rawS("sb", `<line x1="${f1(C.x)}" y1="${f1(C.y)}" x2="${f1(C.x + C.w * C.n)}" y2="${f1(C.y)}" stroke="${COL.line}" stroke-width="2.6"/>`, { z:1, o:seg(st, .2, .5) })); K.order.forEach((r, j) => sp.push(txS("rl" + j, C.x + (j + .5) * C.w, C.y + u * 1.3, K.short(r), { cls:K.short(r).length > 2 ? "ui" : "mt", fs:u * (K.short(r).length > 2 ? .95 : 1.2), c:r === K.t0 ? COL.ans : COL.ink, fix:true, own:true, o:seg(st, .2, .5) }), txS("rn" + j, C.x + (j + .5) * C.w, C.y - Math.ceil(R.n[r] / sub) * C.h - u * .45, vs(R.n[r]), { fs:u, c:r === K.t0 ? COL.ans : COL.muted, fix:true, own:true, o:seg(st, .85, 1) }))); }
    return sp;
  }

  /* ---------------- Explore: rules and your own event ---------------- */
  const RUL = K => K.art[0] === "coin" ? [{ id:"one", w:"exactly one head", f:c => c.r === 1 }, { id:"any", w:"at least one head", f:c => c.r >= 1 }, { id:"same", w:"both the same", f:c => c.a === c.b }]
    : [{ id:"tot", w:"the total is", lo:K.A[0] + K.B[0], hi:K.A[K.A.length - 1] + K.B[K.B.length - 1], f:(c, t) => c.a + c.b === t }, { id:"atl", w:"the total is at least", lo:K.A[0] + K.B[0], hi:K.A[K.A.length - 1] + K.B[K.B.length - 1], f:(c, t) => c.a + c.b >= t }, { id:"any", w:"at least one is a", lo:1, hi:K.A.length, f:(c, t) => c.a === t || c.b === t }, { id:"same", w:"both the same", f:c => c.a === c.b }, { id:"dif", w:"the difference is", lo:0, hi:K.B.length - 1, f:(c, t) => Math.abs(c.a - c.b) === t }];
  const ruleOf = L => RUL(S.R.K).find(r => r.id === L.rule), rT = (r, t) => r.lo == null ? null : clamp(t, r.lo, r.hi);
  const event3 = L => L.paint || S.R.cells.map(c => { const r = ruleOf(L); return r.f(c, rT(r, L.t)); });
  const showV = (L, c) => { const r = L.paint ? null : L.rule; return r === "tot" || r === "atl" ? String(c.a + c.b) : r === "dif" ? String(Math.abs(c.a - c.b)) : `${c.a}, ${c.b}`; };
  function chal3(L){ const R = S.R, K = R.K, was = L.ch ? L.ch.h : "", have = new Set(); RUL(K).forEach(r => { for(let t = r.lo == null ? 0 : r.lo; t <= (r.lo == null ? 0 : r.hi); t++) have.add(R.cells.filter(c => r.f(c, t)).length); }); const now = L.paint ? -1 : event3(L).filter(Boolean).length, a = shuffle([...have].filter(n => n > 0 && n < R.N && n !== now)); for(const n of a){ const h = `Find a rule with a chance of ${cT(rat(n, R.N), "f")}.`; if(h !== was) return { h, ok:Z => !Z.paint && event3(Z).filter(Boolean).length === n }; } return null; }
  function live3Card(){
    const L = needLive(), R = S.R, K = R.K, r = ruleOf(L), t = rT(r, L.t), n = event3(L).filter(Boolean).length, p = rat(n, R.N), c = L.ch, done = c && c.ok(L), W = { tot:"Total is", atl:"Total at least", any:K.art[0] === "coin" ? "At least one head" : "At least one", same:"Both the same", dif:"Difference", one:"One head" };
    return `<div class="ovBtns" style="margin-top:0">${RUL(K).map(z => chip("rule", z.id, W[z.id], !L.paint && L.rule === z.id ? " on" : "")).join("")}</div>${K.art[0] === "coin" ? `<div class="hd4">${L.paint ? "Your own event" : cap(r.w)}</div>` : stepr("rt", L.paint ? "Your own event" : cap(r.w), L.paint || t == null ? "–" : t, L.paint || t == null || t <= r.lo, L.paint || t == null || t >= r.hi)}<div class="bigN sm pq">${EQ(`${FR(n, R.N)}${p.d !== R.N ? ` = ${cH(p)}` : ""}`)}</div>${vsay(`${n} of the ${R.N} outcomes${L.paint ? ". Say your event in words." : ""}`, "ask")}${chalB(L, c && c.h, done)}`;
  }

  /* ---------------- tab 4: three in a row ---------------- */
  /* [the three chances, people] */
  const Q4 = {
    a:[[[[1, 2], [1, 2], [1, 2]], 80], [[[3, 5], [3, 5], [3, 5]], 125], [[[2, 5], [2, 5], [2, 5]], 125], [[[3, 4], [3, 4], [3, 4]], 64]],
    b:[[[[4, 5], [4, 5], [4, 5]], 125], [[[1, 3], [1, 3], [1, 3]], 108], [[[2, 3], [2, 3], [2, 3]], 81], [[[1, 5], [1, 5], [1, 5]], 125], [[[1, 4], [1, 4], [1, 4]], 64]],
    c:[[[[1, 2], [2, 3], [3, 4]], 96], [[[4, 5], [1, 2], [1, 4]], 80], [[[3, 5], [1, 2], [1, 3]], 90], [[[3, 4], [2, 3], [1, 2]], 96], [[[5, 6], [3, 5], [1, 2]], 60], [[[1, 2], [1, 2], [4, 5]], 80]]
  };
  const mk4 = (z, l, cx) => ({ tab:4, l, cx, ps:z[0], N:z[1] });
  const PAT = [...Array(8).keys()].map(i => [i & 4 ? 2 : 1, i & 2 ? 2 : 1, i & 1 ? 2 : 1]), NIN = PAT.map(p => p.filter(v => v === 1).length);
  function derive4(q){ const p = q.ps.map(Qr), pr = PAT.map(P => P.reduce((a, v, j) => qx(a, v === 1 ? p[j] : qn(p[j])), rat(1, 1))), n = pr.map(z => Math.round(z.v * q.N)), k = [0, 1, 2, 3].map(j => n.reduce((a, v, i) => a + (NIN[i] === j ? v : 0), 0)), pk = [0, 1, 2, 3].map(j => pr.reduce((a, v, i) => NIN[i] === j ? qp(a, v) : a, rat(0, 1))), mx = Math.max(...k); return { p, pr, n, N:q.N, k, pk, mx, best:[0, 1, 2, 3].filter(j => k[j] === mx), g1:n[0] + n[1] + n[2] + n[3], g2:n[0] + n[1], eq:q.ps.every(z => z[0] === q.ps[0][0] && z[1] === q.ps[0][1]) }; }
  function steps4(add0, q, R){
    const add = mixAdd(add0, q), c = CX[q.cx], N = R.N, P = R.p.map(z => cH(z)), th = c.it, prod = P.join(" × "), all = R.n[0];
    const call = askN(`${N} people have three ${c.its} each. About how many get all three ${c.y}?`, [[all], [R.g1], [R.g2], [Math.round(R.g1 / 3)], [Math.round(N / 3)]], null, { n:4, hold:true }); R.call = call;
    add("call", "Call it", "Choose the number you expect. We’ll come back to it.", { dur:900, ask:call });
    add("go1", `The first ${th}`, `Blue means the first ${th} went ${c.y}.`, { dur:3200, say:`${P[0]} of ${N} people is ${R.g1}.`, w:[LINE(`${P[0]} of ${N} = ${NUM(R.g1)}`)] });
    add("go2", `The second ${th}`, "Follow the people who have got every one so far. The others wait.", { dur:3000, say:`${P[1]} of those ${R.g1} people is ${R.g2}.`, w:[LINE(`${P[1]} of ${R.g1} = ${NUM(R.g2)}`)] });
    add("go3", `The third ${th}`, "", { dur:900, back:calledBack("call", R.call.words, R.call.ok), tipNow:() => `Only ${R.g2} people can still get all three.${S.votes.go3 != null ? verdict("call", R.call.words, R.call.ok) : ""}`, tip:`Only ${R.g2} people can still get all three. You said 100. Look again.`, ask:askN(`These ${R.g2} people have their third ${th}. How many get it ${c.y}?`, [[all, Yes(`${P[2]} of ${R.g2} is ${all}. A share, of a share, of a share.`)], [R.n[1], "Those are the ones who miss."], [Math.round(R.p[2].v * N), `That is ${P[2]} of all ${N}. Only ${R.g2} people are left.`], [Math.round(R.p[2].v * R.g1), `That is ${P[2]} of ${R.g1}. Only ${R.g2} people got the first two.`], [R.g2, "Then nobody would miss."]]), w:[LINE(`${P[2]} of ${R.g2} = ${NUM(all)} get all three`, { gate:"go3", ans:true })] });
    const sum = R.p.reduce((a, z) => qp(a, z), rat(0, 1)), third = rat(R.p[0].n, R.p[0].d * 3); add("all3", "The chance of all three", "Go along the branches. At each one, take a share of the people who are left.", { dur:1500, ask:askD("What is the chance that one person gets all three?", [[EQ(`${prod} <wbr>= ${cH(R.pr[0])}`), Yes("multiply along the branches.")], [EQ(`${P.join(" + ")} <wbr>= ${cH(sum)}`), sum.v > 1 ? "That is more than 1, so it can’t be a chance." : sum.v > .9999 ? "That says everybody gets all three. Look at the tree." : `That is ${vs(sum.v * N, 0)} of ${N}. Only ${all} got all three.`], [EQ(R.eq ? `${P[0]} ÷ 3 = ${cH(third)}` : `${P[0]} × ${P[1]} = ${cH(qx(R.p[0], R.p[1]))}`), R.eq ? "Nobody shares the chance three ways. Each time, take a share of the people who are left." : `That is only the first two ${c.its}.`]]), w:[LINE(`P(all three) = ${prod} = ${cH(R.pr[0])}`, { gate:"all3", ans:true })] });
    const tw = [1, 2, 4].map(i => R.n[i]); add("two", "Exactly two", "Now everyone has three goes. There are 8 groups.", { dur:4200, ask:askN(`How many people get exactly two ${c.y}?`, [[R.k[2], Yes(`there are three ways. Put the groups together: ${tw.join(" + ")}.`)], [tw[0], "That is one way. The miss can be first, second or third."], [R.k[2] + all, `That is at least two: it counts the ${all} people with all three.`], [tw[0] + tw[1], "That is two of the ways. The miss can be first, second or third."]]), w:[LINE(`${tw.join(" + ")} = ${NUM(R.k[2])} get exactly two`, { gate:"two" })] });
    const oth = [0, 1, 2, 3].filter(j => !R.best.includes(j)), ids = "abcd"; add("shape", "0, 1, 2 or 3?", `Everyone stands with the people who got the same number ${c.y}.`, { dur:900, ask:{ q:`What is the most likely number ${c.y}?`, opts:[0, 1, 2, 3].map(j => [ids[j], String(j)]), ok:ids[R.best[0]], also:R.best.map(j => ids[j]), keep:true, ms:3200, why:[0, 1, 2, 3].reduce((m, j) => { m[ids[j]] = R.best.includes(j) ? Yes(`${R.k[j]} of the ${N} people.${R.best.length > 1 ? ` ${R.best.join(" and ")} are equally likely.` : ""}`) : `That is ${R.k[j]} people. ${R.k[R.best[0]]} people got ${R.best[0]}.`; return m; }, {}) }, w:[LINE(tabX([0, 1, 2, 3].map(j => [String(j), `${R.k[j]} of ${N}`]), [`number ${c.y}`, "people"]), { gate:"shape", tab:true })] });
    add("live", "Explore", "Change the chance, or the number of goes. Tap a column to see its chance.", liveD());
  }
  const P4 = () => { const R = S.R; if(R.ppl) return R.ppl; const o = []; R.n.forEach((n, g) => { for(let j = 0; j < n; j++) o.push({ g, j }); }); const q = S.q, ix = (f, salt) => { const L = o.filter(f), s = kept(q, salt, L.length); L.forEach((p, i) => { p[salt] = s[i]; }); }; ix(() => true, "s"); [0, 1].forEach(a => ix(p => p.g >> 2 === a, "w1")); [0, 1, 2, 3].forEach(a => ix(p => p.g >> 1 === a, "w2")); const c = [0, 0, 0, 0]; o.forEach(p => { p.c = c[NIN[p.g]]++; }); return R.ppl = o; };
  function scene4(k){
    const sp = [], u = G.u, q = S.q, R = S.R, c = CX[q.cx];
    if(G.card){ const w = G.W / 3.4, T0 = standT(q.cx, 0, G.H - 4, G.H * (q.cx === "hoop" ? .92 : .7)), s = T0.s; let g = ""; [0, 1, 2].forEach(j => { const x = G.W / 2 + (j - 1) * w; g += TARG(q, x, T0.y, s) + ballH(q.cx, x - w * .3, G.H * .2, u * .62, 20); }); sp.push(rawS("c4", g, { z:1 })); [0, 1, 2].forEach(j => cS(sp, "c4c" + j, G.W / 2 + (j - 1) * w - w * .3, G.H * .62, R.p[j], { fs:u * 1.15, c:PTX[j], bg:"none" })); return sp; }
    const b = roomK(k), id = idAt(k); if(id === "live"){ live4S(sp, b); return sp; }
    const PP = P4(), N = R.N, q0 = blockIn({ x:b.x + b.w * .4, y:b.y + u * 2, w:b.w * .6, h:b.h - u * 2.6 }, N, { max:u * 1.9 });
    if(!atS(k, "go1")){ queueT(sp, b, q); crowdS(sp, "crowd", PP.map(p => Object.assign(seat(q0, p.s), { L:[LK0, LK0, LK0] }))); sp.push(txS("cap0", q0.x + q0.w / 2, q0.y - u * .55, `${N} people`, { fs:u * 1.15, c:COL.line, fix:true, own:true })); return sp; }
    const Z = [[N], [R.g1, N - R.g1], [R.g2, R.g1 - R.g2, R.n[4] + R.n[5], R.n[6] + R.n[7]], R.n], T = treeG(b, Z, { lab:2.5, pw:2.7, gap:2.7, minH:1.35, g1:.3, g2:.62, max:1.5 }), gp = id => isS(k, id) ? G.e : atS(k, id) ? 1 : 0, e1 = gp("go1"), e2 = gp("go2"), g3 = got(k, "go3"), eT = gp("two"), col = got(k, "shape"), fade = 1 - seg(col, 0, .2);
    const W1 = T.node[1].map(n => waitB(T, n, T.right)), W2 = T.node[2].map(n => waitB(T, n, T.right)); const pill = (l, i, o) => { const nd = T.node[l][i], inn = i % 2 === 0; if(o * fade > 0) pillS(sp, `p${l}${i}`, Object.assign({}, nd, { h:u * (l === 2 ? 1.45 : 1.6) }), vs(nd.n), { c:l === 0 ? COL.line : inn ? PTX[l - 1] : COL.muted, f:l === 0 || !inn ? "#fff" : l === 1 ? "#eff6ff" : "#fff7ed", o:o * fade, fs:ft(.98) }); }, br = (l, i, t) => { const a = T.node[l][i >> 1], z = l === 2 ? T.leaf[i] : T.node[l + 1][i], inn = i % 2 === 0; if(t > 0 && fade > 0) branchS(sp, `b${l}${i}`, a, z, ease(t), { c:inn ? PC[l] : COL.soft, sw:inn ? 3.2 : 2.2, o:fade }); };
    pill(0, 0, seg(e1, .4, .55)); [0, 1].forEach(i => { br(0, i, seg(e1, .42, .7)); pill(1, i, seg(e1, .5, .8)); }); [0, 1].forEach(i => { br(1, i, seg(e2, .2, .5)); pill(2, i, seg(e2, .3, .6)); br(2, i, seg(g3, .3, .7)); }); [2, 3].forEach(i => { br(1, i, seg(eT, .02, .2)); pill(2, i, seg(eT, .06, .24)); }); for(let i = 2; i < 8; i++) br(2, i, seg(eT, .4, .6));
    const oL = i => i < 2 ? seg(g3, .4, .9) : seg(eT, .55, .9), hl = atS(k, "two") ? (isS(k, "two") ? rv(k, "two") : 1) : 0; T.leaf.forEach((l, i) => { const o = oL(i) * fade; if(o > 0) sp.push(txS("lc" + i, T.xLab, l.cy + u * .38, vs(R.n[i]), { a:"start", fs:u * 1.12, c:hl > .5 && NIN[i] === 2 ? COL.times : i === 0 ? COL.ans : COL.muted, fix:true, own:true, o })); if(hl > 0 && NIN[i] === 2) sp.push(rawS("hl" + i, `<rect x="${f1(l.x - u * .3)}" y="${f1(l.top - u * .06)}" width="${f1(T.right - l.x + u * .3)}" height="${f1(l.h + u * .12)}" rx="${f1(u * .4)}" fill="#f5f3ff" stroke="${COL.times}" stroke-width="2"/>`, { z:0, o:hl * fade })); });
    if(atS(k, "all3")){ const o = (isS(k, "all3") ? seg(G.e, .2, .9) : 1) * fade * (1 - seg(eT, 0, .2)); if(o > 0) [[T.node[0][0], T.node[1][0]], [T.node[1][0], T.node[2][0]], [T.node[2][0], T.leaf[0]]].forEach(([a, z], j) => { const p = midB(a, z, .5); cS(sp, "ac" + j, p[0], p[1], R.p[j], { fs:u, c:PTX[j], o }); }); }
    const cb = { x:b.x + u, y:b.y + u * 1.8, w:b.w - u * 2, h:b.h - u * 4 }, cw = cb.w / 4, cF = [0, 1, 2, 3].map(j => ({ j })), pC = (() => { let lo = 4, hi = u * 1.7; for(let t = 0; t < 20; t++){ const m = (lo + hi) / 2, cs = Math.max(1, Math.floor(cw * .86 / m)); if(Math.ceil(R.mx / cs) * m > cb.h) hi = m; else lo = m; } return lo; })(), cc = Math.max(1, Math.floor(cw * .86 / pC)), cSeat = p => { const j = NIN[p.g], X = cb.x + (j + .5) * cw - cc * pC / 2; return { x:X + (p.c % cc + .5) * pC, y:cb.y + cb.h - (Math.floor(p.c / cc) + .5) * pC, h:pC * .9 }; };
    if(col > 0){ sp.push(rawS("cl", `<line x1="${f1(cb.x)}" y1="${f1(cb.y + cb.h)}" x2="${f1(cb.x + cb.w)}" y2="${f1(cb.y + cb.h)}" stroke="${COL.line}" stroke-width="2.6"/>`, { z:0, o:seg(col, .1, .4) })); [0, 1, 2, 3].forEach(j => { const h = Math.ceil(R.k[j] / cc) * pC; sp.push(txS("cx" + j, cb.x + (j + .5) * cw, cb.y + cb.h + u * 1.5, `${j} ${c.y}`, { cls:"ui", fs:u, c:R.best.includes(j) ? COL.ans : COL.line, fix:true, own:true, o:seg(col, .1, .4) }), txS("cn" + j, cb.x + (j + .5) * cw, cb.y + cb.h - h - u * .4, vs(R.k[j]), { fs:u * 1.2, c:R.best.includes(j) ? COL.ans : COL.line, fix:true, own:true, o:seg(col, .85, 1) })); }); }
    crowdS(sp, "crowd", PP.map((p, i) => {
      const v = PAT[p.g], a = p.g >> 2, d = p.g >> 1, A0 = seat(q0, p.s), A1 = seat(W1[a], p.w1), A2 = seat(W2[d], p.w2), A3 = seat(T.leaf[p.g], p.j), n1 = a ? N - R.g1 : R.g1, L = [look(v[0], 0, isS(k, "go1") ? seg(e1, .14, .34) : 1), LK0, LK0]; let P;
      if(a === 0){ L[1] = look(v[1], 1, isS(k, "go2") ? seg(e2, 0, .2) : e2 ? 1 : 0); if(d === 0){ L[2] = look(v[2], 2, seg(g3, 0, .28)); P = g3 > 0 ? walk(A2, A3, late(seg(g3, .32, 1), p.w2, R.g2, .35)) : e2 > 0 ? walk(A1, A2, late(seg(e2, .26, 1), p.w1, n1, .35)) : walk(A0, A1, late(seg(e1, .4, 1), p.s, N, .4)); } else { L[2] = look(v[2], 2, seg(eT, .4, .5)); P = eT > 0 ? walk(A2, A3, late(seg(eT, .5, 1), p.w2, R.g1 - R.g2, .35)) : e2 > 0 ? walk(A1, A2, late(seg(e2, .26, 1), p.w1, n1, .35)) : walk(A0, A1, late(seg(e1, .4, 1), p.s, N, .4)); } }
      else { L[1] = look(v[1], 1, seg(eT, 0, .1)); L[2] = look(v[2], 2, seg(eT, .4, .5)); P = eT > .46 ? walk(A2, A3, late(seg(eT, .5, 1), p.w2, 40, .3)) : eT > 0 ? walk(A1, A2, late(seg(eT, .08, .46), p.w1, n1, .3)) : walk(A0, A1, late(seg(e1, .4, 1), p.s, N, .4)); }
      if(col > 0) P = walk(A3, cSeat(p), late(seg(col, .12, .9), i, N, .4)); if(P.o == null) P.o = hl > 0 && !col && NIN[p.g] !== 2 ? 1 - .65 * hl : 1; P.L = L; return P;
    }), { fi:[0, .14] });
    if(isS(k, "go1") && e1 < .5) sp.push(txS("cap0", q0.x + q0.w / 2, q0.y - u * .55, `${N} people`, { fs:u * 1.15, c:COL.line, fix:true, own:true, o:1 - seg(e1, .34, .46) }));
    return sp;
  }
  /* ---------------- Explore: the chance, and how many goes ---------------- */
  const live4 = () => ({ i:clamp(Math.round(S.R.p[0].v * 10), 1, 9), m:3, hi:3, any:false, test:null, ch:null });
  const cho = (n, k) => { let r = 1; for(let i = 0; i < k; i++) r = r * (n - i) / (i + 1); return Math.round(r); }, pows = (n, d, k) => rat(Math.pow(n, k), Math.pow(d, k));
  const dist4 = L => { const o = []; for(let k = 0; k <= L.m; k++) o.push(cho(L.m, k) * Math.pow(L.i, k) * Math.pow(10 - L.i, L.m - k) / Math.pow(10, L.m)); return o; };
  function live4S(sp, b){
    const u = G.u, L = needLive(), D = dist4(L), n = D.length, mx = Math.max(...D), w = Math.min(b.w / n, u * 6), x0 = b.x + (b.w - n * w) / 2, y = b.y + b.h - u * 2.2, h = b.h - u * 5, c = CX[S.q.cx]; let s = `<line x1="${f1(x0)}" y1="${f1(y)}" x2="${f1(x0 + n * w)}" y2="${f1(y)}" stroke="${COL.line}" stroke-width="2.6"/>`; G.bars4 = { x0, w, n, y, h };
    D.forEach((p, k) => { const H = p / Math.max(mx, .3) * h, on = L.any ? k > 0 : k === L.hi, X = x0 + k * w; s += `<rect x="${f1(X + w * .1)}" y="${f1(y - H)}" width="${f1(w * .8)}" height="${f1(Math.max(1.5, H))}" rx="4" fill="${on ? "#86efac" : "#dbeafe"}" stroke="${on ? COL.ans : COL.start}" stroke-width="2"/>`; sp.push(txS("bn" + k, X + w / 2, y - H - u * .45, p < .001 ? "<0.1%" : vs(p * 100, p < .1 ? 1 : 0) + "%", { fs:u * 1.05, c:on ? COL.ans : COL.line, fix:true, own:true }), txS("bx" + k, X + w / 2, y + u * 1.45, String(k), { fs:u * 1.2, c:on ? COL.ans : COL.ink, fix:true, own:true })); }); sp.push(rawS("bars", s, { z:1 })); sp.push(txS("bt", b.x + b.w / 2, b.y + u * 1.05, `How many of the ${L.m} go ${c.y}?`, { cls:"ui", fs:u * 1.05, c:COL.muted, fix:true, own:true }));
  }
  const topK = L => { const D = dist4(L), m = Math.max(...D); return D.map((v, i) => Math.abs(v - m) < 1e-9 ? i : -1).filter(i => i >= 0); };
  const CH4 = [
    { h:"Three goes. Make all three better than 1/2.", ok:L => L.m === 3 && Math.pow(L.i / 10, 3) > .5 }, { h:"A chance of 1/2 each time. How many goes until “all of them” is under 5%?", ok:L => L.i === 5 && L.m === 5 }, { h:"Make 2 the only most likely number.", ok:L => { const t = topK(L); return t.length === 1 && t[0] === 2; } },
    { h:"Make two numbers equally likely to be the most common.", ok:L => topK(L).length === 2 }, { h:"A chance of 2/10 each time. Make “at least one” better than 1/2.", ok:L => L.i === 2 && 1 - Math.pow(.8, L.m) > .5 }, { h:"Make “none” the most likely number, with 4 goes.", ok:L => L.m === 4 && topK(L)[0] === 0 }
  ];
  function chal4(L){ const was = L.ch ? L.ch.h : "", a = shuffle(CH4).filter(c => c.h !== was && !c.ok(L)); return a[0] || null; }
  function live4Card(){
    const L = needLive(), c = CX[S.q.cx], p = rat(L.i, 10), D = dist4(L), v = L.any ? 1 - D[0] : D[L.hi], P = cH(p), Q = cH(qn(p)), pw = (z, k) => k === 1 ? z : k === 0 ? "" : `${/fr"/.test(z) ? `(${z})` : z}<sup>${k}</sup>`, w = cho(L.m, L.hi), pct = x => vs(x * 100, 1) + "%";
    const how = L.any ? `1 − ${pw(Q, L.m)}` : L.hi === L.m ? pw(P, L.m) : L.hi === 0 ? pw(Q, L.m) : `${w} × ${pw(P, L.hi)} × ${pw(Q, L.m - L.hi)}`, ex = Math.abs(v * 1000 - Math.round(v * 1000)) < 1e-6, t = L.test, name = L.any ? "At least one" : L.hi === L.m ? L.m === 1 ? "The only one" : `All ${L.m}` : L.hi === 0 ? "None" : `Exactly ${L.hi}`;
    return `${stepr("fi", `Chance of each going ${c.y}`, P, L.i <= 1, L.i >= 9)}${stepr("fm", "Number of goes", L.m, L.m <= 1, L.m >= 6)}<div class="ovBtns">${chip("fh", "all", "All", !L.any && L.hi === L.m ? " on" : "")}${chip("fh", "none", "None", !L.any && L.hi === 0 ? " on" : "")}${chip("fh", "any", "At least one", L.any ? " on" : "")}</div><div class="hd4">${name}</div><div class="bigN sm pq">${EQ(`${how} ${ex ? "=" : "≈"} ${pct(v)}`)}</div><div class="vSay tst">${t ? `Of 1,000 people, <b>${vs(t.k)}</b> did.` : !L.any && L.hi > 0 && L.hi < L.m ? `${w} different orders.` : "Is it what you expected?"} ${chip("test4", 1, t ? "Another 1,000" : "Try 1,000 people")}</div>${chalB(L, L.ch && L.ch.h, L.ch && L.ch.ok(L))}`;
  }

  /* ---------------- tab 5: our class ---------------- */
  /* n = [both, first only, second only, none]. The class's own numbers are kept on this computer: counts only, no names */
  const OURS = "mmt.ourShots.v1", MIN5 = 10;
  const EX5 = { a:[[5, 7, 7, 11], [8, 8, 6, 8], [6, 9, 8, 7]], b:[[5, 7, 8, 8], [10, 7, 6, 3], [3, 9, 6, 10]], c:[[9, 3, 2, 14], [2, 11, 12, 5], [11, 9, 9, 7]] };
  const ours = () => { try { const o = JSON.parse(NOMEM.getItem(OURS) || "null"); return o && Array.isArray(o.n) && o.n.length === 4 && o.n.every(v => Number.isInteger(v) && v >= 0 && v < 1000) ? o : null; } catch(e){ return null; } };
  const keepOurs = q => { try { if(q.n.some(v => v)) NOMEM.setItem(OURS, JSON.stringify({ n:q.n, cx:q.cx })); else NOMEM.removeItem(OURS); } catch(e){} };
  const mk5 = (n, l, cx, src) => ({ tab:5, l, cx, n:n.slice(), src });
  const def5 = () => { const o = ours(); return o ? mk5(o.n, S.set.lvl, CX[o.cx] ? o.cx : "bin", "ours") : mk5([0, 0, 0, 0], S.set.lvl, S.set.ctx === "mix" ? "bin" : S.set.ctx, "ours"); };
  /* the exact chance of k from N, and of being at least this far from the middle */
  function binP(N, p){ const o = [Math.pow(1 - p, N)]; for(let k = 1; k <= N; k++) o.push(p >= 1 ? 0 : o[k - 1] * (N - k + 1) / k * p / (1 - p)); return o; }
  function derive5(q){
    const N = q.n.reduce((a, v) => a + v, 0), made = 2 * q.n[0] + q.n[1] + q.n[2], p = N ? rat(made, 2 * N) : rat(0, 1), ex = N ? [p.v * p.v * N, p.v * (1 - p.v) * N, p.v * (1 - p.v) * N, (1 - p.v) * (1 - p.v) * N] : [0, 0, 0, 0], B = N ? binP(N, p.v * p.v) : [1], d = Math.abs(q.n[0] - ex[0]) - 1e-9, far = B.reduce((a, v, k) => a + (Math.abs(k - ex[0]) >= d ? v : 0), 0);
    return { N, made, p, ex, far, ok:N >= MIN5 && made > 0 && made < 2 * N, pc:Math.round(far * 100) };
  }
  const n1d = v => vs(v, 1);
  function steps5(add0, q, R){
    const add = mixAdd(add0, q), c = CX[q.cx], N = R.N, p = cH(R.p), P = `${n1d(R.p.v * 100)}%`, src = q.src === "ours" ? "Our class" : "The example class";
    add("enter", "Do it, and count", R.ok ? `${src}: ${N} people, two ${c.its} each. Press Next when everyone is counted.` : `Two ${c.its} each. Hands up for each group, then count. You need at least ${MIN5} people.`, { dur:900, side:enterCard, sideKey:"enter", hands:true, w:R.ok ? [SENT(`${src}: ${q.n[0]} both, ${q.n[1]} first only, ${q.n[2]} second only, ${q.n[3]} none.`)] : [] });
    if(!R.ok) return;
    add("rate", `One ${c.it}`, `Put every ${c.it} together, first and second.`, { dur:1200, ask:askD(`${N} people had two ${c.its} each. ${R.made} went ${c.y}. What is the best estimate of the chance of one ${c.it} going ${c.y}?`, [[EQ(`${FR(R.made, 2 * N)}${R.p.d !== 2 * N ? ` = ${FR(R.p.n, R.p.d)}` : ""}`), Yes(`${N} people had ${2 * N} ${c.its}. That is about ${P}.`)], [EQ(FR(R.made, N)), `There were ${2 * N} ${c.its}, not ${N}: two for each person.`], [EQ(FR(q.n[0], N)), `That is the share of people with both.`]]), w:[LINE(`${R.made} of ${2 * N} ${c.its}: about ${NUM(P)}`, { gate:"rate" })] });
    const e0 = R.ex[0]; add("expect", "What the maths expects", "", { dur:1500, tipNow:() => told("expect") ? "The line across each tray is what we expect if one shot doesn’t change the next.".replace(/shot/, c.it) : `Suppose one ${c.it} doesn’t change the next one.`, tip:"The line across each tray is what we expect if one throw doesn’t change the next.", ask:askN(`Then how many of the ${N} people would we expect to get both?`, [[e0, Yes(`${P} of ${P} of ${N}. It doesn’t have to be a whole number: it is an average.`)], [R.p.v * N, `That is one ${c.it}. Take ${P} of those people again.`], [2 * R.p.v * N < N ? 2 * R.p.v * N : N / 2, 2 * R.p.v * N < N ? "That adds the two chances. For a share of a share, multiply." : "Half would need a much better chance."], [e0 / 2, "Take the share twice, once for each go."]], v => n1d(v)), w:[LINE(`${P} of ${P} of ${N} = ${NUM(n1d(e0))} expected`, { gate:"expect" }), LINE(`${q.src === "ours" ? "we" : "they"} got ${NUM(q.n[0])}`, { gate:"expect" })] });
    const usual = R.far >= .05, often = R.far >= .2, far = R.pc >= 95 ? "Nearly all of the pretend classes are" : R.pc < 1 ? "Fewer than 1 in 100 pretend classes are" : `About ${R.pc} in 100 pretend classes are`; add("luck", "Could that be luck?", `1,000 pretend classes of ${N}, all with a chance of ${P}. Each dot is 4 classes.`, { dur:4600, ask:askD(`${far} at least this far from ${n1d(e0)}. What does that say?`, [often ? ["Luck alone often does this.", Yes("the results fit the maths. They don’t prove that one go never changes the next.")] : usual ? ["Luck alone sometimes does this.", Yes("it could be luck, but it is not common. More people would tell us more.")] : ["Luck alone rarely does this.", Yes("maybe one go does change the next, or some people have a better chance than others.")], usual ? ["The maths must be wrong.", "A class is a small crowd, so its results jump around. Look at how wide the dots are."] : ["It is nothing special.", "Look where the class is: very few dots are out there."], ["Our count must be wrong.", "It could be, but these results can happen without a mistake. Look at the dots."]]), w:[SENT(`${far} at least this far from ${n1d(e0)}.`)] });
    add("live", "Explore", "What if more people took part? Watch how wide the dots spread.", liveD());
  }
  const TW5 = ["Both", "First only", "Second only", "None"], TC5 = [COL.ans, COL.start, COL.step, COL.muted];
  function enterCard(){
    const q = S.q, R = S.R; return `<div class="vHead">${R.N} ${ppl(R.N)}</div>${q.n.map((v, i) => `<div class="stepr en"><span style="color:${TC5[i]}">${TW5[i]}</span><button type="button" data-act="cnt" data-v="-${i + 1}" aria-label="${TW5[i]}: one fewer"${v ? "" : " disabled"}>−</button><b>${v}</b><button type="button" data-act="cnt" data-v="${i + 1}" aria-label="${TW5[i]}: one more"${v >= 200 ? " disabled" : ""}>+</button><button type="button" class="five" data-act="cnt5" data-v="${i + 1}" aria-label="${TW5[i]}: five more"${v >= 196 ? " disabled" : ""}>+5</button></div>`).join("")}<div class="ovBtns">${chip("exam", 1, "Example class")}${q.src === "ex" ? chip("mine", 1, "Our class", " go") : chip("clear5", 1, "Clear", "", !R.N)}</div>${vsay("Counts only, no names. They stay on this computer.", "ask")}`;
  }
  const live5 = () => ({ m:S.R.N, sim:null });
  /* 250 dots, each one standing for 4 of the 1,000 pretend classes, evenly through the order they came */
  const SIMN = 250; function simOf(N, p){ return [...Array(1000)].map(() => tally(N, p)).filter((v, i) => i % 4 === 0); }
  const sim5 = () => { const R = S.R; if(!R.sim) R.sim = simOf(R.N, R.p.v * R.p.v); return R.sim; };
  function scene5(k){
    const sp = [], u = G.u, q = S.q, R = S.R, c = CX[q.cx];
    if(G.card){ const T0 = standT(q.cx, G.W * .76, G.H * .92, G.H * (q.cx === "hoop" ? .88 : .62)); let g = TARG(q, T0.x, T0.y, T0.s) + ballH(q.cx, G.W * .58, G.H * .2, u * .62, 20); [[1, 1], [1, 2], [2, 1], [2, 2], [1, 1]].forEach((v, i) => { g += figH(G.W * (.1 + i * .085), G.H * .6, G.H * .4, [look(v[0], 0, 1), look(v[1], 1, 1)]); }); sp.push(rawS("c5", g, { z:1 })); return sp; }
    const b = roomK(k), id = idAt(k);
    if(id === "luck" || id === "live"){ const lv = id === "live" ? needLive() : null; luck5(sp, b, lv, id === "luck" ? G.e : 1); return sp; }
    const ex = got(k, "expect"), top = u * 1.9, mx = Math.max(12, ...q.n.map((v, i) => Math.ceil(v * 1.12)), ...R.ex.map(v => Math.ceil(v * 1.15))), F = trays({ x:b.x, y:b.y + top, w:b.w, h:b.h - top - u * 1.8 }, [mx, mx, mx, mx], TW5, TC5), P = []; F.forEach((f, i) => { if(i) f.win = false; }); traysS(sp, F, q.n);
    q.n.forEach((v, i) => { for(let j = 0; j < v; j++) P.push(Object.assign(inTray(F[i], j), { L:[look(V1[i][0], 0, 1), look(V1[i][1], 1, 1)] })); }); crowdS(sp, "ours", P);
    if(ex > 0) F.forEach((f, i) => { const y = f.yb - R.ex[i] / f.cols * f.p, t = n1d(R.ex[i]), w = txW(`expect ${t}`, ft(.85), "ui") + u * .6; sp.push(rawS("el" + i, `<line x1="${f1(f.x + 3)}" y1="${f1(y)}" x2="${f1(f.x + 3 + (f.w - 6) * ex)}" y2="${f1(y)}" stroke="${COL.unk}" stroke-width="3.4" stroke-dasharray="9 5"/><rect x="${f1(f.x + f.w / 2 - w / 2)}" y="${f1(f.y + u * .4)}" width="${f1(w)}" height="${f1(u * 1.32)}" rx="${f1(u * .4)}" fill="#fdf2f8" stroke="#f9a8d4" stroke-width="1.5"/>`, { z:3, o:seg(ex, 0, .3) }), txS("et" + i, f.x + f.w / 2, f.y + u * 1.36, `expect ${t}`, { cls:"ui", fs:ft(.85), c:COL.unk, fix:true, own:true, halo:false, z:4, o:seg(ex, .2, .8) })); });
    return sp;
  }
  function luck5(sp, b, L, e){
    const u = G.u, R = S.R, q = S.q, pb = R.p.v * R.p.v, N = L ? L.m : R.N; if(L && !L.sim) L.sim = simOf(N, pb); const V = (L ? L.sim : sim5()).map(v => v / N * 100), me = q.n[0] / R.N * 100, big = binP(R.N, pb); let lo = 0, hi = 0, a = 0; for(let k = 0; k <= R.N; k++){ a += big[k]; if(a < .999) hi = k + 1; } hi = Math.min(100, Math.max(hi / R.N * 100, me, 10) + 2);
    const y = b.y + b.h - u * 3.4, stepP = 100 / N, bw = b.w - u * 2.4, F = dotsF({ x:b.x + u * 1.2, w:bw }, [V], { lo:-stepP * .6, hi:Math.max(hi, 5), fixed:true, step:stepP, h:b.h - u * 7.8 });
    axisS(sp, "lx", F, y, { lab:v => v + "%" }); sp.push(txS("lxw", b.x + b.w / 2, y + u * 2.75, "people in the class with both", { cls:"ui", fs:ft(.9), c:COL.muted, fix:true, own:true }), txS("lt", b.x + b.w / 2, b.y + u * 1.05, `Pretend classes of ${vs(N)}`, { cls:"ui", fs:u * 1.05, c:COL.line, fix:true, own:true })); dotsS(sp, "ld", F, V, { y, t:seg(e, .04, .8), c:"#60a5fa" });
    /* the two lines carry their labels like flags, one to each side; stacked instead when there is no room for that */
    const M = [["le", pb * 100, `expected ${n1d(pb * 100)}%`, COL.unk, seg(e, .1, .3), 2.5], ["lm", me, `${q.src === "ours" ? "our class" : "this class"} ${n1d(me)}%`, COL.ink, seg(e, .82, 1), 4]].map(m => ({ k:m[0], x:F.X(m[1]), t:m[2], c:m[3], o:m[4], up:m[5], w:txW(m[2], ft(.95), "ui") })), li = me < pb * 100 ? 1 : 0, Lf = M[li], Rt = M[1 - li], flag = Lf.x - Lf.w - u * .5 > b.x + 2 && Rt.x + Rt.w + u * .5 < b.x + b.w - 2;
    M.forEach((m, i) => { const up = b.y + u * (flag ? 3.1 : m.up); sp.push(rawS(m.k, `<line x1="${f1(m.x)}" y1="${f1(y)}" x2="${f1(m.x)}" y2="${f1(up + (flag ? -u * .85 : u * .4))}" stroke="${m.c}" stroke-width="3"${i ? "" : ` stroke-dasharray="7 5"`}/>`, { z:3, o:m.o }), txS(m.k + "t", flag ? m.x + (i === li ? -u * .5 : u * .5) : clamp(m.x, b.x + m.w / 2 + 4, b.x + b.w - m.w / 2 - 4), up, m.t, { a:flag ? (i === li ? "end" : "start") : "middle", cls:"ui", fs:ft(.95), c:m.c, fix:true, own:true, o:m.o })); });
  }
  const SZ5 = [30, 60, 120, 240, 500, 1000];
  function live5Card(){ const L = needLive(), R = S.R, N = L.m, V = L.sim || [], s = V.slice().sort((a, b) => a - b), n = s.length, lo = n ? s[Math.floor(n * .05)] : 0, hi = n ? s[Math.ceil(n * .95) - 1] : 0, C = [R.N].concat(SZ5.filter(v => v !== R.N)).sort((a, b) => a - b); return `<div class="vHead">How many people?</div><div class="ovBtns" style="margin-top:0">${C.map(v => chip("size", v, vs(v), v === N ? " on" : "")).join("")}</div><div class="tiles" style="margin-top:.6em;grid-template-columns:1fr">${tile("9 in 10 pretend classes are between", n ? `${n1d(lo / N * 100)}% and ${n1d(hi / N * 100)}%` : "…")}</div><div class="ovBtns">${chip("resim", 1, "Try 1,000 more")}</div>${vsay("More people, less luck: the dots squeeze in around what we expect. That is why one class can’t settle it.", "ask")}`; }

  /* ---------------- which tab ---------------- */
  const REVEAL = ["send", "second", "back", "rest", "chances", "price", "win", "even", "list", "where", "go3", "two", "shape", "expect"];
  const DER = { 1:derive1, 2:derive2, 3:derive3, 4:derive4, 5:derive5 }, STP = { 1:steps1, 2:steps2, 3:steps3, 4:steps4, 5:steps5 }, SCN = { 1:scene1, 2:scene2, 3:scene3, 4:scene4, 5:scene5 };
  function derive(q){ return DER[q.tab](q); }
  function stepsFor(add, q, R, set){ STP[q.tab](add, q, R, set); }
  function sceneRaw(k){ return SCN[S.q.tab](k); }
  function liveCard(){ return { 1:live1Card, 3:live3Card, 4:live4Card, 5:live5Card }[S.q.tab](); }
  const listOf = (t, l) => t === 1 ? Q1[l].map(z => cx => mk1(z, l, cx)) : t === 2 ? Q2[l].map(z => cx => mk2(z, l, cx)) : t === 3 ? KD3[l].map(z => () => mk3(z, l)) : t === 4 ? Q4[l].map(z => cx => mk4(z, l, cx)) : EX5[l].map(z => cx => mk5(z, l, cx, "ex"));
  const KD3 = { a:["coins", "spins"], b:["sum", "diff", "prod"], c:["max", "sd", "sum"] };
  function makeQ(t, set){ return pick(listOf(t, set.lvl))(ctxOf(set)); }
  const DEFQ = {}; TABS.forEach(t => { DEFQ[t] = () => t === 5 ? def5() : listOf(t, S.set.lvl)[0](S.set.ctx === "mix" ? "hoop" : S.set.ctx); });
  const okQ = () => ({ ok:true });
  function qSig(q){ return JSON.stringify([q.tab, q.cx, q.a, q.b, q.win, q.prize, q.k, q.kd, q.ps, q.N, q.src, q.tab === 5 ? q.n : 0]); }

  /* ---------------- the question card ---------------- */
  const lvlH = () => `<span class="lvlRow">Level <span class="lvls" role="group" aria-label="Level">${Object.keys(LVW).map(l => `<button type="button" data-lvl="${l}" aria-pressed="${S.set.lvl === l}">${LVW[l]}</button>`).join("")}</span></span>`;
  function cardParts(){
    const q = S.q, R = S.R, c = CX[q.cx], H = 150, W = 520, fig = cardFig(W, H, 17); let t, s = c ? c.n : "", slot, note = "";
    if(q.tab === 1){ t = "Two shots".replace("shots", c.its); slot = q.k === "back" ? `The first ${c.it} goes ${c.y} with a chance of ${cH(R.a)}. Out of ${R.N} people, ${R.n[0]} get both ${c.y}. What is the chance for the second ${c.it}?` : `Get both ${c.y} and win ${money(q.prize)}.<br>What should a go cost?`; note = q.k === "back" ? "" : `${chW(q, R)} One ${c.it} doesn’t change the next.`; }
    else if(q.tab === 2){ t = "The price battle"; s = `${c.n} · round ${rounds()}`; slot = `${cap(WIN2[q.win](c))} wins ${money(q.prize)}.<br>Which stall sets the better price?`; note = `${chW(q, R)} ${R.N} people come, and they all go to the cheaper stall.`; }
    else if(q.tab === 3){ t = R.K.t; s = "Every outcome"; slot = `${R.K.what}<br>Which result will win the race?`; note = "Pick a runner first. Then find out if it was a good choice."; }
    else if(q.tab === 4){ t = "Three in a row"; slot = `${R.N} people have three ${c.its} each.<br>How many get all three ${c.y}?`; note = R.eq ? `The chance of each ${c.it} going ${c.y} is ${cH(R.p[0])}, whatever happened before.` : `The chances are ${cH(R.p[0])}, then ${cH(R.p[1])}, then ${cH(R.p[2])}.`; }
    else { t = "Our class"; slot = `Everyone has two ${c.its}.<br>How close will the maths get to our results?`; note = R.N && q.src === "ours" ? `Your last results are here: ${R.N} people.` : q.src === "ex" ? "This is an example class. You can count your own instead." : "Use a real bin and paper balls, or anything safe to throw."; }
    return { t, s, slot, fig, note:`${note}${lvlH()}`, ic:q.tab === 3 ? "" : IC[q.cx] };
  }
  HOOK.on("click", e => { const b = e.target.closest("[data-lvl]"); if(!b) return; const el = $("lvlSel"); el.value = b.dataset.lvl; el.dispatchEvent(new Event("change")); const n = document.querySelector(`[data-lvl="${b.dataset.lvl}"]`); if(n) n.focus({ preventScroll:true }); });

  /* ---------------- things that move by themselves ---------------- */
  { const rs0 = runStep; runStep = dt => { const r = S.run; return r && r.f ? r.f(dt) : rs0(dt); }; }

  /* ---------------- buttons and hands ---------------- */
  const stopRun = () => { if(S.run && S.run.f) S.run = null; };
  function onAct(act, v){
    if(!atRest()) return; const q = S.q, L = needLive(), d = +v; if(!(S.run && S.run.rv)) stopRun();
    if(act === "play") playFor(d); else if(act === "play0") L.play = [];
    else if(act === "ci"){ L.i = clamp(L.i + d, 1, q.C - 1); L.test = null; } else if(act === "cj"){ L.j = clamp(L.j + d, 1, q.D - 1); L.test = null; } else if(act === "hi"){ L.hi = v; L.test = null; }
    else if(act === "test") L.test = { n:1000, k:tally(1000, cnt1(L, L.hi) / S.R.N) };
    else if(act === "chal"){ L.ch = q.tab === 1 ? chal1(L) : q.tab === 3 ? chal3(L) : chal4(L); }
    else if(act === "bid0" || act === "bid1"){ const i = act === "bid1" ? 1 : 0; L.pr[i] = clamp(r6(L.pr[i] + d), .5, q.prize); } else if(act === "hide") L.hide[d] = !L.hide[d];
    else if(act === "wipe"){ SCORE.clear(); }
    else if(act === "race"){ if(L.goes.length && raceWon(L) != null) return; raceGo(d); } else if(act === "race0"){ L.goes = []; }
    else if(act === "rule"){ L.rule = v; L.paint = null; } else if(act === "rt"){ const r = ruleOf(L); L.t = clamp(rT(r, L.t) + d, r.lo, r.hi); L.paint = null; }
    else if(act === "fi"){ L.i = clamp(L.i + d, 1, 9); L.test = null; } else if(act === "fm"){ const all = L.hi === L.m; L.m = clamp(L.m + d, 1, 6); L.hi = all ? L.m : Math.min(L.hi, L.m); L.test = null; }
    else if(act === "fh"){ L.any = v === "any"; if(v === "all") L.hi = L.m; else if(v === "none") L.hi = 0; L.test = null; } else if(act === "test4") L.test = { k:tally(1000, L.any ? 1 - dist4(L)[0] : dist4(L)[L.hi]) };
    else if(act === "size"){ L.m = d; L.sim = simOf(d, S.R.p.v * S.R.p.v); } else if(act === "resim") L.sim = simOf(L.m, S.R.p.v * S.R.p.v);
    else if(act === "cnt" || act === "cnt5"){ const i = Math.abs(d) - 1; q.n[i] = clamp(q.n[i] + (act === "cnt5" ? 5 : Math.sign(d)), 0, 200); recount(); return; }
    else if(act === "exam"){ const was = q.n.join(); let n; do n = pick(EX5[S.set.lvl]); while(n.join() === was); q.n = n.slice(); q.src = "ex"; recount(true); return; }
    else if(act === "mine"){ const o = ours(); q.n = o ? o.n : [0, 0, 0, 0]; q.src = "ours"; recount(true); return; } else if(act === "clear5"){ q.n = [0, 0, 0, 0]; recount(); return; }
    REST.clear(); draw();
  }
  /* the numbers of a class have changed: the steps are written again with them */
  function recount(look){ const q = S.q; if(q.src === "ours" && !look) keepOurs(q); S.R = derive(q); rework(); }
  function hit3(p){ const F = G.grid3; if(!F) return null; const j = Math.floor((p[0] - F.x) / F.w), i = Math.floor((p[1] - F.y) / F.h); return i >= 0 && j >= 0 && i < F.nA && j < F.nB ? i * F.nB + j : null; }
  function hitCol(p){ const C = G.col3 && G.col3.C; if(!C) return null; const j = Math.floor((p[0] - C.x) / C.w); return j >= 0 && j < C.n && p[1] > C.top - G.u && p[1] < C.y + G.u * 2 ? j : null; }
  function hitBar(p){ const B = G.bars4; if(!B) return null; const j = Math.floor((p[0] - B.x0) / B.w); return j >= 0 && j < B.n && p[1] < B.y + G.u * 2 && p[1] > B.y - B.h - G.u * 2 ? j : null; }
  function handDown(p){
    if(!liveOn()) return false; const t = S.q.tab, id = curId(), L = needLive(); stopRun();
    if(t === 1 && id === "live"){ const Z = G.sqL, x = Z.x + L.i * Z.p, y = Z.y + L.j * Z.p, inY = p[1] > Z.y - G.u * 3 && p[1] < Z.y + Z.h + G.u, inX = p[0] > Z.x - G.u * 4 && p[0] < Z.x + Z.w + G.u, dx = inY ? Math.abs(p[0] - x) : 1e9, dy = inX ? Math.abs(p[1] - y) : 1e9, r = Math.max(20, G.u * 1.1), h = hitHandle(p), k = h ? (h.k === "hx" ? "x" : "y") : Math.min(dx, dy) > r ? "" : dx <= dy ? "x" : "y"; if(!k) return false; S.drag = { k }; return true; }
    if(t === 3 && id === "race"){ const j = hitCol(p); if(j == null) return false; const r = S.R.K.order[j], v = ((L.back[r] || 0) + 1) % 3; if(v) L.back[r] = v; else delete L.back[r]; draw(); return false; }
    if(t === 3 && id === "live"){ const i = hit3(p); if(i == null) return false; const on = event3(L).slice(); on[i] = !on[i]; L.paint = on; S.drag = { k:"paint", v:on[i], seen:new Set([i]) }; return true; }
    if(t === 4 && id === "live"){ const j = hitBar(p); if(j == null) return false; L.hi = j; L.any = false; L.test = null; draw(); return false; }
    return false;
  }
  function handMove(p){ const D = S.drag, L = needLive(); if(!D) return; if(D.k === "paint"){ const i = hit3(p); if(i != null && !D.seen.has(i)){ D.seen.add(i); L.paint[i] = D.v; } return; } const Z = G.sqL; if(D.k === "x") L.i = clamp(Math.round((p[0] - Z.x) / Z.p), 1, S.q.C - 1); else L.j = clamp(Math.round((p[1] - Z.y) / Z.p), 1, S.q.D - 1); L.test = null; }
  function handUp(){}
  function handOver(p){ if(!liveOn()) return ""; const t = S.q.tab, id = curId(); if(t === 1 && id === "live"){ const Z = G.sqL, L = needLive(); if(!Z) return ""; const r = Math.max(20, G.u * 1.1); return hitHandle(p) || p[1] > Z.y - G.u && p[1] < Z.y + Z.h + G.u && Math.abs(p[0] - Z.x - L.i * Z.p) < r || p[0] > Z.x - G.u && p[0] < Z.x + Z.w + G.u && Math.abs(p[1] - Z.y - L.j * Z.p) < r ? "grab" : ""; } return t === 3 && id === "race" && hitCol(p) != null || t === 3 && id === "live" && hit3(p) != null || t === 4 && id === "live" && hitBar(p) != null ? "pointer" : ""; }
  function dynText(){ return null; }
  return {
      reset(){ lastSvg = ""; REST.clear(); HOLD.clear(); },
      get $(){ return $; },
      get CC(){ return CC; },
      get CH1(){ return CH1; },
      get CH4(){ return CH4; },
      get CL1(){ return CL1; },
      get CODE(){ return CODE; },
      get COL(){ return COL; },
      get CPU(){ return CPU; },
      get CPUL(){ return CPUL; },
      get CX(){ return CX; },
      get D6(){ return D6; },
      get DEFQ(){ return DEFQ; },
      get DER(){ return DER; },
      get DN(){ return DN; },
      get DOT(){ return DOT; },
      get EQ(){ return EQ; },
      get EX5(){ return EX5; },
      get F1(){ return F1; },
      get FN(){ return FN; },
      get FONTS(){ return FONTS; },
      get FR(){ return FR; },
      get G(){ return G; },
      get GR(){ return GR; },
      get HC(){ return HC; },
      get HI1(){ return HI1; },
      get HIDE(){ return HIDE; },
      get HOLD(){ return HOLD; },
      get IC(){ return IC; },
      get IDX(){ return IDX; },
      get KD(){ return KD; },
      get KD3(){ return KD3; },
      get KEPT(){ return KEPT; },
      get LAB1(){ return LAB1; },
      get LASTR(){ return LASTR; },
      get LINE(){ return LINE; },
      get LK0(){ return LK0; },
      get LK1(){ return LK1; },
      get LK2(){ return LK2; },
      get LM(){ return LM; },
      get LV(){ return LV; },
      get LVW(){ return LVW; },
      get MAXP(){ return MAXP; },
      get MC(){ return MC; },
      get MIN5(){ return MIN5; },
      get MINUS(){ return MINUS; },
      get MN(){ return MN; },
      get NB(){ return NB; },
      get NIN(){ return NIN; },
      get NOMEM(){ return NOMEM; },
      get NUM(){ return NUM; },
      get N_(){ return N_; },
      get O(){ return O; },
      get ORD(){ return ORD; },
      get OURS(){ return OURS; },
      get OVS(){ return OVS; },
      get P4(){ return P4; },
      get PAT(){ return PAT; },
      get PC(){ return PC; },
      get PCN(){ return PCN; },
      get PEDGE(){ return PEDGE; },
      get PIP(){ return PIP; },
      get PN(){ return PN; },
      get PSTEP(){ return PSTEP; },
      get PT(){ return PT; },
      get PTX(){ return PTX; },
      get PU(){ return PU; },
      get PWAIT(){ return PWAIT; },
      get Q1(){ return Q1; },
      get Q2(){ return Q2; },
      get Q4(){ return Q4; },
      get Qr(){ return Qr; },
      get RAD(){ return RAD; },
      get REACH(){ return REACH; },
      get REST(){ return REST; },
      get REVEAL(){ return REVEAL; },
      get RN(){ return RN; },
      get RUL(){ return RUL; },
      get RV(){ return RV; },
      get S(){ return S; },
      get SCN(){ return SCN; },
      get SCORE(){ return SCORE; },
      get SENT(){ return SENT; },
      get SET0(){ return SET0; },
      get SIMN(){ return SIMN; },
      get SPC(){ return SPC; },
      get SQ(){ return SQ; },
      get ST(){ return ST; },
      get STOP(){ return STOP; },
      get STORE(){ return STORE; },
      get STP(){ return STP; },
      get SZ5(){ return SZ5; },
      get T1(){ return T1; },
      get TABS(){ return TABS; },
      get TAG(){ return TAG; },
      get TARG(){ return TARG; },
      get TARGET(){ return TARGET; },
      get TC(){ return TC; },
      get TC5(){ return TC5; },
      get TENS(){ return TENS; },
      get TW(){ return TW; },
      get TW5(){ return TW5; },
      get V1(){ return V1; },
      get VF(){ return VF; },
      get WIN2(){ return WIN2; },
      get WL(){ return WL; },
      get Yes(){ return Yes; },
      get absR(){ return absR; },
      get an(){ return an; },
      get asDec(){ return asDec; },
      get askD(){ return askD; },
      get askN(){ return askN; },
      get atRest(){ return atRest; },
      get atS(){ return atS; },
      get axisS(){ return axisS; },
      get ballH(){ return ballH; },
      get barP(){ return barP; },
      get bidCard(){ return bidCard; },
      get bidRow(){ return bidRow; },
      get binH(){ return binH; },
      get binP(){ return binP; },
      get blend(){ return blend; },
      get blockIn(){ return blockIn; },
      get boxAt(){ return boxAt; },
      get boxOf(){ return boxOf; },
      get braceS(){ return braceS; },
      get branchS(){ return branchS; },
      get buildSteps(){ return buildSteps; },
      get cEq(){ return cEq; },
      get cH(){ return cH; },
      get cS(){ return cS; },
      get cT(){ return cT; },
      get calledBack(){ return calledBack; },
      get can1(){ return can1; },
      get cand(){ return cand; },
      get cap(){ return cap; },
      get cap3(){ return cap3; },
      get capS(){ return capS; },
      get cardFig(){ return cardFig; },
      get cardParts(){ return cardParts; },
      get cardWrap(){ return cardWrap; },
      get cellH(){ return cellH; },
      get chW(){ return chW; },
      get chal1(){ return chal1; },
      get chal3(){ return chal3; },
      get chal4(){ return chal4; },
      get chalB(){ return chalB; },
      get chip(){ return chip; },
      get chips(){ return chips; },
      get chipsOf(){ return chipsOf; },
      get cho(){ return cho; },
      get clamp(){ return clamp; },
      get cmpQ(){ return cmpQ; },
      get cmpT(){ return cmpT; },
      get cnt1(){ return cnt1; },
      get coinH(){ return coinH; },
      get colsF(){ return colsF; },
      get cpuOf(){ return cpuOf; },
      get cpuPrice(){ return cpuPrice; },
      get crowd1(){ return crowd1; },
      get crowdS(){ return crowdS; },
      get ctxOf(){ return ctxOf; },
      get curId(){ return curId; },
      get curveS(){ return curveS; },
      get custs(){ return custs; },
      get dSeg(){ return dSeg; },
      get dashA(){ return dashA; },
      get dayOf(){ return dayOf; },
      get days2(){ return days2; },
      get daysCard(){ return daysCard; },
      get deal1(){ return deal1; },
      get deal2(){ return deal2; },
      get decE(){ return decE; },
      get decOf(){ return decOf; },
      get decS(){ return decS; },
      get decT(){ return decT; },
      get declutter(){ return declutter; },
      get def5(){ return def5; },
      get derive(){ return derive; },
      get derive1(){ return derive1; },
      get derive2(){ return derive2; },
      get derive3(){ return derive3; },
      get derive4(){ return derive4; },
      get derive5(){ return derive5; },
      get dieH(){ return dieH; },
      get dist(){ return dist; },
      get dist4(){ return dist4; },
      get dol(){ return dol; },
      get dolC(){ return dolC; },
      get doneS(){ return doneS; },
      get dotH(){ return dotH; },
      get dotS(){ return dotS; },
      get dots(){ return dots; },
      get dotsF(){ return dotsF; },
      get dotsS(){ return dotsS; },
      get draw(){ return draw; },
      get drawS3(){ return drawS3; },
      get dtS(){ return dtS; },
      get dynText(){ return dynText; },
      get ease(){ return ease; },
      get easeOf(){ return easeOf; },
      get ends10(){ return ends10; },
      get enterCard(){ return enterCard; },
      get eqP(){ return eqP; },
      get eqQ(){ return eqQ; },
      get esc(){ return esc; },
      get even2(){ return even2; },
      get event3(){ return event3; },
      get exact(){ return exact; },
      get f1(){ return f1; },
      get fH(){ return fH; },
      get facs(){ return facs; },
      get figH(){ return figH; },
      get firstLive(){ return firstLive; },
      get flyH(){ return flyH; },
      get foeN(){ return foeN; },
      get formOf(){ return formOf; },
      get fracS(){ return fracS; },
      get fracW(){ return fracW; },
      get frame(){ return frame; },
      get frameS(){ return frameS; },
      get ft(){ return ft; },
      get gBtn(){ return gBtn; },
      get gcd(){ return gcd; },
      get goIn(){ return goIn; },
      get got(){ return got; },
      get gridF(){ return gridF; },
      get gridS(){ return gridS; },
      get grows(){ return grows; },
      get handDown(){ return handDown; },
      get handMove(){ return handMove; },
      get handOver(){ return handOver; },
      get handUp(){ return handUp; },
      get hashS(){ return hashS; },
      get hdlS(){ return hdlS; },
      get hex3(){ return hex3; },
      get hit3(){ return hit3; },
      get hitB(){ return hitB; },
      get hitBar(){ return hitBar; },
      get hitCol(){ return hitCol; },
      get hoopH(){ return hoopH; },
      get idAt(){ return idAt; },
      get in1(){ return in1; },
      get inTray(){ return inTray; },
      get inkS(){ return inkS; },
      get inp(){ return inp; },
      get isCpu(){ return isCpu; },
      get isHex(){ return isHex; },
      get isInt(){ return isInt; },
      get isPlay(){ return isPlay; },
      get isS(){ return isS; },
      get keepOurs(){ return keepOurs; },
      get kept(){ return kept; },
      get lastStep(){ return lastStep; },
      get lastSvg(){ return lastSvg; },
      get late(){ return late; },
      get layoutBoard(){ return layoutBoard; },
      get lcm(){ return lcm; },
      get leftM(){ return leftM; },
      get lerp(){ return lerp; },
      get lerp2(){ return lerp2; },
      get linS(){ return linS; },
      get listAnd(){ return listAnd; },
      get listOf(){ return listOf; },
      get live1Card(){ return live1Card; },
      get live1S(){ return live1S; },
      get live2(){ return live2; },
      get live3(){ return live3; },
      get live3Card(){ return live3Card; },
      get live4(){ return live4; },
      get live4Card(){ return live4Card; },
      get live4S(){ return live4S; },
      get live5(){ return live5; },
      get live5Card(){ return live5Card; },
      get liveAt(){ return liveAt; },
      get liveCard(){ return liveCard; },
      get liveD(){ return liveD; },
      get liveOn(){ return liveOn; },
      get lnS(){ return lnS; },
      get longR(){ return longR; },
      get look(){ return look; },
      get luck(){ return luck; },
      get luck5(){ return luck5; },
      get lvlH(){ return lvlH; },
      get lw(){ return lw; },
      get makeQ(){ return makeQ; },
      get mean(){ return mean; },
      get met(){ return met; },
      get midB(){ return midB; },
      get mixAdd(){ return mixAdd; },
      get mixC(){ return mixC; },
      get mixV(){ return mixV; },
      get mixW(){ return mixW; },
      get mk1(){ return mk1; },
      get mk2(){ return mk2; },
      get mk3(){ return mk3; },
      get mk4(){ return mk4; },
      get mk5(){ return mk5; },
      get money(){ return money; },
      get mxH(){ return mxH; },
      get n1d(){ return n1d; },
      get needLive(){ return needLive; },
      get neg(){ return neg; },
      get niceT(){ return niceT; },
      get nlF(){ return nlF; },
      get nlS(){ return nlS; },
      get nmH(){ return nmH; },
      get nmS(){ return nmS; },
      get nmT(){ return nmT; },
      get nmW(){ return nmW; },
      get noDot(){ return noDot; },
      get noOrph(){ return noOrph; },
      get num(){ return num; },
      get numV(){ return numV; },
      get ofN(){ return ofN; },
      get okQ(){ return okQ; },
      get onAct(){ return onAct; },
      get onDraw(){ return onDraw; },
      get onLine(){ return onLine; },
      get onStepDone(){ return onStepDone; },
      get onVote(){ return onVote; },
      get oneText(){ return oneText; },
      get optsL(){ return optsL; },
      get ours(){ return ours; },
      get outcomeOf(){ return outcomeOf; },
      get ovFor(){ return ovFor; },
      get pN(){ return pN; },
      get pair3(){ return pair3; },
      get partN(){ return partN; },
      get partW(){ return partW; },
      get pctT(){ return pctT; },
      get pg(){ return pg; },
      get pgS(){ return pgS; },
      get pick(){ return pick; },
      get pillS(){ return pillS; },
      get plS(){ return plS; },
      get plain(){ return plain; },
      get playCard(){ return playCard; },
      get playFor(){ return playFor; },
      get playS(){ return playS; },
      get playT(){ return playT; },
      get plotAt(){ return plotAt; },
      get pows(){ return pows; },
      get ppl(){ return ppl; },
      get priceS(){ return priceS; },
      get qSig(){ return qSig; },
      get qn(){ return qn; },
      get qp(){ return qp; },
      get queueT(){ return queueT; },
      get qx(){ return qx; },
      get r6(){ return r6; },
      get rT(){ return rT; },
      get race3(){ return race3; },
      get raceCard(){ return raceCard; },
      get raceGo(){ return raceGo; },
      get raceN(){ return raceN; },
      get raceWon(){ return raceWon; },
      get rat(){ return rat; },
      get ratH(){ return ratH; },
      get ratT(){ return ratT; },
      get rawS(){ return rawS; },
      get readNum(){ return readNum; },
      get recount(){ return recount; },
      get reduceMotion(){ return reduceMotion; },
      get renderBoard(){ return renderBoard; },
      get renderOverlay(){ return renderOverlay; },
      get renderSprite(){ return renderSprite; },
      get resFor(){ return resFor; },
      get rightA(){ return rightA; },
      get ringsH(){ return ringsH; },
      get rnd(){ return rnd; },
      get rodS(){ return rodS; },
      get rolling(){ return rolling; },
      get roomK(){ return roomK; },
      get rounds(){ return rounds; },
      get ruleOf(){ return ruleOf; },
      get runStep(){ return runStep; },
      get rv(){ return rv; },
      get sRng(){ return sRng; },
      get save(){ return save; },
      get sayIt(){ return sayIt; },
      get scene1(){ return scene1; },
      get scene2(){ return scene2; },
      get scene3(){ return scene3; },
      get scene4(){ return scene4; },
      get scene5(){ return scene5; },
      get sceneAt(){ return sceneAt; },
      get sceneRaw(){ return sceneRaw; },
      get scoreCard(){ return scoreCard; },
      get seat(){ return seat; },
      get seg(){ return seg; },
      get setChips(){ return setChips; },
      get setTab(){ return setTab; },
      get showV(){ return showV; },
      get shufBy(){ return shufBy; },
      get shuffle(){ return shuffle; },
      get signed(){ return signed; },
      get sim5(){ return sim5; },
      get spinH(){ return spinH; },
      get squareG(){ return squareG; },
      get squareS(){ return squareS; },
      get stallH(){ return stallH; },
      get standT(){ return standT; },
      get stepr(){ return stepr; },
      get steps1(){ return steps1; },
      get steps2(){ return steps2; },
      get steps3(){ return steps3; },
      get steps4(){ return steps4; },
      get steps5(){ return steps5; },
      get stepsFor(){ return stepsFor; },
      get stopLive(){ return stopLive; },
      get stopRun(){ return stopRun; },
      get sumS(){ return sumS; },
      get tabX(){ return tabX; },
      get tally(){ return tally; },
      get the(){ return the; },
      get tie(){ return tie; },
      get tile(){ return tile; },
      get tiles(){ return tiles; },
      get tillCard(){ return tillCard; },
      get tillRow(){ return tillRow; },
      get tipOf(){ return tipOf; },
      get tog(){ return tog; },
      get told(){ return told; },
      get topHs(){ return topHs; },
      get topK(){ return topK; },
      get topRes(){ return topRes; },
      get topSig(){ return topSig; },
      get totals(){ return totals; },
      get trays(){ return trays; },
      get traysS(){ return traysS; },
      get treeG(){ return treeG; },
      get tsp(){ return tsp; },
      get txS(){ return txS; },
      get txW(){ return txW; },
      get uni(){ return uni; },
      get unit2(){ return unit2; },
      get verdict(){ return verdict; },
      get verdict3(){ return verdict3; },
      get vs(){ return vs; },
      get vsay(){ return vsay; },
      get wN(){ return wN; },
      get waitB(){ return waitB; },
      get wake(){ return wake; },
      get walk(){ return walk; },
      get whole1(){ return whole1; },
      get wholeS(){ return wholeS; },
      get wins2(){ return wins2; }
  };
})(HOOK);
/* @WS@ */
const r10 = x => Math.round(x * 1e9) / 1e9;
const rd = (x, dp) => { const f = Math.pow(10, dp); return Math.round(x * f + (x >= 0 ? 1e-9 : -1e-9)) / f; };
const MINUS = "−";
const TW = ENG.tw, DR = ENG.dr, AL = ENG.al, SN = ENG.sn, CHX = TW || DR || AL || SN;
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
  } catch(e){ if(window.__PAQ_DEBUG__) console.error(e); out = ""; }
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
const asnQ = (o, B, n) => { const G3 = ["a", "s", "n"].map(k => shuffle(B.filter(z => z[1] === k))), L = shuffle([G3[0][0], G3[1][0], G3[2][0]].concat(n > 3 ? [pick(G3.flatMap(g => g.slice(1)))] : [])); return SORTQ(Object.assign({ keep:true, why:() => L.map(z => z[2]).join(" "), nudge:"Try some numbers of your own." }, o), L.map(z => [z[0], z[1]]), AS_N); };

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
  return `${done ? "" : `<div class="oT">${s.L.map((z, i) => seq.includes(i) ? `<span class="oC gone">${nmH(z)}</span>` : C(i)).join("")}</div>`}<div class="oR">${s.L.map((z, k) => (k ? `<span class="oS">${k < seq.length && sameQ(s.L[seq[k]].q, s.L[seq[k - 1]].q) && done ? "=" : "&lt;"}</span>` : "") + (k < seq.length ? C(seq[k], k) : `<span class="oE">${k === 0 ? s.big ? "largest" : "smallest" : k === s.L.length - 1 ? s.big ? "smallest" : "largest" : ""}</span>`)).join("")}</div>`;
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
    const rv = sq.every((z, i) => !i || cmpQ(sq[i - 1].q, z.q) >= 0); if(rv) return { nudge:"That is from the largest to the smallest. Turn it round: the smallest goes first." }; s.mk = sq.map((z, i) => !(i === k || i === k - 1)); return bad(`${nmH(sq[k - 1])} isn’t less than ${nmH(sq[k])}.`); }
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
   EVERY OUTCOME (eo) — list them all, on a list, a grid or a tree; then
   count the ones that win. Two coins have four outcomes, not three; and
   when the first counter is kept, the same counter can't come twice.
   ===================================================================== */
const isP = n => n > 1 && ![2, 3, 5].some(d => d < n && n % d === 0), isSq = n => Number.isInteger(Math.sqrt(n));
/* events on two dice, or on two spinners numbered 1 to 4: [words after “the chance that”, test, what a class often gets wrong, levels] */
const EVD = [
  ["the total is 7", (a, b) => a + b === 7, "1 + 6 and 6 + 1 are different outcomes.", "mild"], ["the total is 5", (a, b) => a + b === 5, "1 + 4 and 4 + 1 are different outcomes.", "sweet mild"], ["the total is 4", (a, b) => a + b === 4, "2 + 2 is one outcome. 1 + 3 and 3 + 1 are two.", "sweet mild"], ["the total is 6", (a, b) => a + b === 6, "3 + 3 is one outcome, and every other pair can happen both ways round.", "sweet mild"],
  ["both numbers are the same", (a, b) => a === b, "There is one double for each number.", "sweet mild"], ["the total is 3", (a, b) => a + b === 3, "1 + 2 and 2 + 1 are different outcomes.", "sweet"], ["the first number is 3", (a, b) => a === 3, "The second number can be anything.", "sweet"], ["the total is 10 or more", (a, b) => a + b >= 10, "Count the totals 10, 11 and 12.", "mild"],
  ["the two numbers are 1 apart", (a, b) => Math.abs(a - b) === 1, "2 then 3 and 3 then 2 are different outcomes.", "sweet mild"], ["both numbers are even", (a, b) => a % 2 === 0 && b % 2 === 0, "The row and the column both have to be even.", "sweet mild"],
  ["there is at least one 6", (a, b) => a === 6 || b === 6, "Double 6 is one outcome, so don’t count it twice.", "medium"], ["there is exactly one 6", (a, b) => (a === 6) !== (b === 6), "Double 6 has two 6s, so leave it out.", "medium"], ["the first number is bigger", (a, b) => a > b, "Leave out the doubles.", "medium"], ["the two numbers multiply to 12", (a, b) => a * b === 12, "There are two pairs, and each can happen both ways round.", "medium"],
  ["the two numbers are 3 or more apart", (a, b) => Math.abs(a - b) >= 3, "Look in the two far corners.", "medium"], ["the total is a multiple of 5", (a, b) => (a + b) % 5 === 0, "Count the totals 5 and 10.", "medium"], ["both numbers are 4 or less", (a, b) => a <= 4 && b <= 4, "They make a square block.", "medium"],
  ["the total is a prime number", (a, b) => isP(a + b), "The prime totals are 2, 3, 5, 7 and 11.", "spicy"], ["the two numbers multiply to a square number", (a, b) => isSq(a * b), "Every double works. So do 1 and 4, both ways round.", "spicy"], ["one number is double the other", (a, b) => a === 2 * b || b === 2 * a, "1 and 2, 2 and 4, 3 and 6: each both ways round.", "spicy"], ["the total is a square number", (a, b) => isSq(a + b), "The square totals are 4 and 9.", "spicy"], ["the two numbers multiply to more than 20", (a, b) => a * b > 20, "Look near the corner with the big numbers.", "spicy"], ["the total is less than 5, or it is a double", (a, b) => a + b < 5 || a === b, "Don’t count 1, 1 or 2, 2 twice.", "spicy"]
];
const evOf = level => pick(EVD.filter(z => z[3].split(" ").includes(level))), sqD = (A, f) => { const o = []; A.forEach((a, i) => A.forEach((b, j) => { if(f(a, b)) o.push(i * A.length + j); })); return o; };
const DICE = (level, x) => level === "sweet" ? Object.assign({ A:D4, B:D4, art:["spin", "spin"], cw:62, ch:50, ax:["first spinner", "second spinner"] }, x) : Object.assign({ A:D6, B:D6, art:["die", "die"], cw:52, ch:41, ax:["first die", "second die"] }, x), THG = level => level === "sweet" ? ["two spinners, each numbered 1 to 4", "spin"] : ["two dice", "roll"];
const pairL = (A, L) => { const n = A.length, w = L.slice(0, 6).map(k => NW(`(${A[Math.floor(k / n)]}, ${A[k % n]})`)); return `${w.join(", ")}${L.length > 6 ? " and so on" : ""}`; };

/* ---------- which one is missing? ---------- */
function eoMiss(level){
  const Z = {
    sweet:[["You flip two coins.", ["HH", "HT", "TH", "TT"]], ["You flip a coin, then spin a spinner numbered 1 to 3.", ["H1", "H2", "H3", "T1", "T2", "T3"]], ["You choose a pie or a roll, then juice, milk or water.", ["pie, juice", "pie, milk", "pie, water", "roll, juice", "roll, milk", "roll, water"]]],
    mild:[["You flip three coins.", ["HHH", "HHT", "HTH", "HTT", "THH", "THT", "TTH", "TTT"]], ["You take two counters, one after the other, from a bag with 1 red, 1 blue and 1 green. You <b>keep</b> the first.", ["RB", "RG", "BR", "BG", "GR", "GB"], ["RR", "BB", "GG"]], ["You take a counter from a bag with 1 red, 1 blue and 1 green, <b>put it back</b>, then take another.", ["RR", "RB", "RG", "BR", "BB", "BG", "GR", "GB", "GG"]]]
  }, [q, L, no] = pick(Z[level] || Z.mild), i = rnd(1, L.length - 1), m = L[i], rev = m.includes(",") ? null : m.split("").reverse().join(""), others = (no || []).concat(rev && rev !== m && L.includes(rev) ? [rev] : [], shuffle(L.filter(z => z !== m && z !== rev))).slice(0, 3);
  return MC({ cat:"eo-list", key:"miss" + q.slice(0, 26), q:`${q} One outcome is missing from the list. Which one?`, row:true, pic:`<div class="outL">${L.map((z, k) => `<span${k === i ? ' class="gap"' : ""}>${k === i ? "?" : z}</span>`).join("")}</div>`, ...(q === Z.sweet[0][0] ? twQ({ tab:3, kd:"coins" }, { only:["list"], start:"list", stop:"list", after:true }) : {}),
    opts:[m].concat(others), whys:[null].concat(others.map(z => no && no.includes(z) ? "You kept the first counter, so the same one can’t come out again." : `${z} is on the list already.`)), why:() => `Work through them in order: change the last one first. ${NW(L.join(", ").length > 40 ? m : L.join(", "))}${L.join(", ").length > 40 ? " is the one that has been left out" : ""}.` });
}
/* ---------- how many outcomes? ---------- */
function eoCount(level){
  const Z = {
    sweet:[["You flip a coin and roll a die.", [2, 6]], ["You choose one of 3 drinks and one of 4 snacks.", [3, 4]], ["You spin two spinners, each numbered 1 to 4.", [4, 4]], ["You choose one of 5 rides, then one of 3 prizes.", [5, 3]], ["You flip two coins.", [2, 2]]],
    mild:[["You roll two dice.", [6, 6]], ["You flip three coins.", [2, 2, 2]], ["You flip a coin, then roll two dice.", [2, 6, 6]], ["You choose one of 4 rolls, one of 3 drinks and one of 2 fruits.", [4, 3, 2]], ["You take a counter from a bag of 5 different colours, <b>put it back</b>, then take another.", [5, 5]]],
    medium:[["You take a counter from a bag of 5 different colours, <b>keep</b> it, then take another.", [5, 4], [5, 5]], ["4 people line up. Any order is possible.", [4, 3, 2, 1], [4, 4]], ["A lock has 3 wheels, each numbered 0 to 9.", [10, 10, 10], [3, 10]], ["You flip five coins.", [2, 2, 2, 2, 2], [5, 2]], ["8 people are in a race. How many ways can first and second place be filled?", [8, 7], [8, 8]]],
    spicy:[["8 people are in a race. Count the ways to fill first, second and third place.", [8, 7, 6], [8, 8, 8]], ["A code has 2 letters from A to F, then 2 digits from 0 to 9. Letters and digits can repeat.", [6, 6, 10, 10], [6, 10]], ["You roll four dice.", [6, 6, 6, 6], [4, 6]], ["A code uses 3 different digits from 1 to 9.", [9, 8, 7], [9, 9, 9]]]
  }, [q, f, alt] = pick(Z[level]), N = f.reduce((a, b) => a * b, 1), sum = f.reduce((a, b) => a + b, 0), keep = alt && alt.length === f.length && new Set(alt).size === 1;
  return NUMQ({ cat:"eo-count", key:"cnt" + q.slice(0, 30), q:`${q}${/How many/.test(q) ? "" : " How many different outcomes are there?"}`, calc:!lowL(level) && N > 100, why:() => `${xL(f)} = ${N}. ${f.length > 2 && !keep && new Set(f).size > 1 ? "Each choice goes with every choice before it." : keep || f.some((v, i) => i && v === f[i - 1] - 1) ? "One is gone each time, so the next number is one smaller." : "Each one goes with every one of the others."}` },
    [Fn(N, { al:"How many outcomes" }, [[sum, `That adds ${NW(f.join(" + "))}. Each one goes with <b>every</b> one of the others, so multiply.`], alt ? [alt.reduce((a, b) => a * b, 1), keep ? "One is used each time, and it can’t be used again." : "Every place has its own choices. Multiply one number for each place."] : 0, f.length > 1 ? [f[0] * f[1], "That is only the first two."] : 0, f.length > 2 && new Set(f).size === 1 ? [f[0] * f.length, `Multiply ${f[0]} by itself, once for each go.`] : 0].filter(z => z && z[0] !== N))], "@0@ outcomes");
}
/* ---------- tap the squares ---------- */
function eoTap(level){
  const [w, f, tip] = evOf(level), A = level === "sweet" ? D4 : D6, sol = sqD(A, f), see = level === "sweet" && /total/.test(w), n = A.length; if(sol.length < 2) return null;
  return PKQ({ cat:"eo-tap", key:"tap" + w, q:`You ${THG(level)[1]} ${THG(level)[0]}. Tap every square where <b>${w}</b>.`, ...(/total is 7/.test(w) ? twQ({ tab:3, kd:"sum" }, { after:true, land:"stack" }) : {}), why:() => `${plur(sol.length, "square", "squares")}: ${pairL(A, sol)}. ${tip}` },
    { G:gridPk(DICE(level, { cell:see ? (i, j) => String(A[i] + A[j]) : null, al:(i, j) => `${A[i]} then ${A[j]}` })), sol, chk:onlyC(sol, ["square", "squares"]), big:level === "sweet" ? 1.3 : 1.18 });
}
/* ---------- the chance, from the grid ---------- */
function eoChance(level){
  const [w, f, tip] = evOf(level), A = level === "sweet" ? D4 : D6, sol = sqD(A, f), S = new Set(sol), n = A.length, N = n * n, k = sol.length, p = rat(k, N), low = lowL(level), sym = sol.every(i => S.has(i % n * n + Math.floor(i / n))), both = sym ? sol.filter(i => Math.floor(i / n) <= i % n).length : k;
  return NUMQ({ cat:"eo-chance", key:"ch" + w, q:`You ${THG(level)[1]} ${THG(level)[0]}. What is the chance that <b>${w}</b>?`, pic:gridQ(DICE(level, { cw:level === "sweet" ? 50 : 44, ch:level === "sweet" ? 38 : 32, hot:level === "sweet" ? (i, j) => S.has(i * n + j) : null })), pic2:level === "sweet" ? null : gridQ(DICE(level, { cw:44, ch:32, hot:(i, j) => S.has(i * n + j) }), `A grid with the ${k} squares that count shaded`), calc:false, why:() => `${k} of the ${N} squares count, and they are equally likely. ${tip} So the chance is ${cntF(k, N)}.` },
    [chF(p, "f", [[rat(k, N - k), `That compares them with the other squares. Compare them with all ${N}.`], both !== k ? [rat(both, N), "Each pair of different numbers can happen both ways round."] : 0, [rat(k, 2 * n), `There are ${n} × ${n} = ${N} squares, not ${2 * n}.`], [rat(1, N), "That is the chance of one square."], [rat(N - k, N), "That is the chance that it <b>doesn’t</b> happen."]])], "@0@");
}
/* ---------- which is more likely? ---------- */
function eoLikely(level){
  const Z = { sweet:[["total of 5", 4], ["total of 3", 2], ["total of 8", 1], ["double", 4], ["total of 6", 3], ["total of 2", 1]], mild:[["total of 7", 6], ["total of 2", 1], ["total of 10", 3], ["double", 6], ["total of 4", 3], ["total of 5", 4], ["total of 12", 1], ["total of 9", 4]], medium:[["at least one 6", 11], ["a total of 7", 6], ["a double", 6], ["a total of 10 or more", 6], ["both numbers even", 9], ["a product of 12", 4], ["two numbers 1 apart", 10], ["exactly one 6", 10]] }[lowL(level) ? level : "medium"], big = v => (/^(a|at|both|two|exactly)/.test(v) ? v : `a ${v}`), n = level === "sweet" ? 16 : 36;
  for(let t = 0; t < 60; t++){ const L = shuffle(Z).slice(0, 3), m = Math.max(...L.map(z => z[1])); if(L.filter(z => z[1] === m).length !== 1) continue; const top = L.find(z => z[1] === m);
    return MC({ cat:"eo-why", key:"like" + level, q:`You ${THG(level)[1]} ${THG(level)[0]}. Which is most likely?`, pic:gridQ(DICE(level === "sweet" ? "sweet" : "mild", { cw:level === "sweet" ? 50 : 44, ch:level === "sweet" ? 38 : 32, cell:lowL(level) ? (i, j) => String(i + j + 2) : null })), ...(level === "mild" ? twQ({ tab:3, kd:"sum" }, { after:true, land:"stack" }) : {}), opts:[top].concat(L.filter(z => z !== top)).map(z => cap(big(z[0]))), whys:[null].concat(L.filter(z => z !== top).map(z => `That is ${plur(z[1], "square", "squares")}. Is there one with more?`)), row:true,
      why:() => `Count the squares: ${L.slice().sort((a, b) => b[1] - a[1]).map(z => `${big(z[0])} has ${z[1]}`).join(", ")}, out of ${n}.` }); }
  return null;
}
/* ---------- “they are all equally likely” ---------- */
const EOM = {
  heads:() => ({ q:`“Two coins can show 0, 1 or 2 heads. That is 3 results, so the chance of 1 head is ${chT(rat(1, 3))}.”`, L:[["The 3 results aren’t equally likely"], ["There are only 2 results", "0, 1 and 2 heads can all happen."], ["A coin has no 0", "0 heads means two tails."]], w:`There are 4 equally likely outcomes: HH, HT, TH and TT. Two of them have 1 head, so the chance is ${cntF(2, 4)}.`, o:twQ({ tab:3, kd:"coins" }, { after:true }) }),
  total:() => ({ q:`“Two dice can make 11 different totals, so each total has a chance of ${chT(rat(1, 11))}.”`, L:[["Some totals can happen in more ways than others"], ["There are 12 totals, not 11", "The smallest total is 2, not 1."], ["There are 36 totals", "There are 36 outcomes, but only 11 different totals."]], w:`The grid has 36 equally likely squares. A total of 7 has 6 of them, and a total of 2 has only 1.`, o:twQ({ tab:3, kd:"sum" }, { after:true, land:"stack" }) }),
  order:() => ({ q:"“With two dice, 3 and 4 is the same as 4 and 3. So there are 21 outcomes, all equally likely.”", L:[["3 then 4 and 4 then 3 are different outcomes"], ["There are 12 outcomes", "6 for the first die, and 6 for each of those."], ["The doubles should be counted twice", "A double can happen in only one way."]], w:`Think of one red die and one blue die. A 3 and a 4 can happen in two ways, and a double 3 in only one. So count all 36 squares.`, o:{} }),
  spin:() => ({ q:`“This spinner has 3 colours, so blue has a chance of ${chT(rat(1, 3))}.”`, pic:spinQ2([[["R", 2], ["B", 1], ["G", 1]]]), L:[["The parts aren’t the same size"], ["The needle might land on a line", "Then you spin again. That doesn’t change the chances."], ["Blue is only a small part, so it can’t happen", "It can: a quarter of the spinner is blue."]], w:`Red takes up half of the spinner. Cut it into 4 equal parts: 2 red, 1 blue and 1 green. So blue has a chance of ${FR(1, 4)}.`, o:{} }),
  three:() => ({ q:`“Three coins can show 0, 1, 2 or 3 heads, so 2 heads has a chance of ${chT(rat(1, 4))}.”`, L:[["The 4 results aren’t equally likely"], ["You can’t get 0 heads", "Three tails is 0 heads."], ["There are 6 outcomes", "2 × 2 × 2 is 8."]], w:`There are 8 equally likely outcomes. Three of them have 2 heads: HHT, HTH and THH. So the chance is ${FR(3, 8)}.`, o:{} }),
  kept:() => ({ q:"“There are 3 red and 2 blue counters. I take two and keep them. There are 5 × 5 = 25 outcomes.”", L:[["The second one can’t be the counter that was kept"], ["Counters of one colour are the same outcome", "Number the counters. Each one is as likely as any other."], ["It should be 5 + 5", "Each first counter can go with every other one, so multiply."]], w:`There are 5 counters for the first, but only 4 are left for the second: ${NW("5 × 4")} = 20 outcomes.`, o:drQ({ tab:1, r:3, b:2, win:"m" }, { after:true, only:["back", "keep"] }) })
};
const eoSame = misQ("eo-mis", EOM, { sweet:["heads", "spin"], mild:["total", "heads", "spin"], medium:["order", "kept", "three"], spicy:["order", "three", "kept"] });
/* ---------- kept: some squares can't happen ---------- */
const bagN = (r, b, g) => { const L = []; for(let i = 0; i < r; i++) L.push([KRED, "R" + (i + 1)]); for(let i = 0; i < b; i++) L.push([KBLU, "B" + (i + 1)]); for(let i = 0; i < (g || 0); i++) L.push([KGRN, "G" + (i + 1)]); return L; };
const bagGr = (L, x) => Object.assign({ A:L, B:L, art:["ctr", "ctr"], cw:L.length > 5 ? 52 : 58, ch:L.length > 5 ? 42 : 46, ax:["first counter", "second counter"], al:(i, j) => `${L[i][1]} then ${L[j][1]}` }, x), colr = z => z[1][0];
function eoKept(level){
  if(level === "sweet"){ const r = rnd(1, 3), b = rnd(1, 4 - r), L = bagN(r, b), n = L.length; if(n < 3) return null; const sol = upTo(n).map(i => i * n + i);
    return PKQ({ cat:"eo-kept", key:"keep0", q:`A bag has ${bagW(r, b)} counters. You take one and <b>keep it</b>, then take another. Tap every square that <b>can’t</b> happen.`, ...drQ({ tab:1, r, b, win:"m" }, { after:true, only:["back", "keep"], stop:"keep" }), why:() => `The first counter is in your hand, so it can’t come out again. That is ${n} squares, one in each row. ${NW(`${n * n} − ${n}`)} = ${n * n - n} are left.` }, { G:gridPk(bagGr(L)), sol, chk:onlyC(sol, ["square", "squares"], "Two different counters of one colour can still happen.", "Look at one row at a time.") }); }
  if(level === "mild" || level === "medium" && half()){
    const r = rnd(2, 3), b = rnd(2, level === "mild" ? 2 : 3), L = bagN(r, b), n = L.length, m = half(), keep = level === "medium" || half(), ok = (i, j) => (!keep || i !== j) && (colr(L[i]) === colr(L[j])) === m, sol = []; L.forEach((x, i) => L.forEach((y, j) => { if(ok(i, j)) sol.push(i * n + j); })); if(sol.length > 18) return null;
    return PKQ({ cat:"eo-kept", key:"keep1" + m + keep, q:`A bag has ${bagW(r, b)} counters. You take one, <b>${keep ? "keep it" : "put it back"}</b>, then take another. Tap every square with <b>${m ? "two of the same colour" : "two different colours"}</b>.`, ...drQ({ tab:1, r, b, win:m ? "m" : "d" }, { after:true, only:keep ? ["back", "keep", "count"] : ["back", "same"], land:keep ? "count" : "same" }), why:() => `${m ? `Two reds: ${keep ? r * (r - 1) : r * r}. Two blues: ${keep ? b * (b - 1) : b * b}` : `Red then blue: ${r * b}. Blue then red: ${b * r}`}. That is ${sol.length} of the ${keep ? n * n - n : n * n} squares.` },
      { G:(() => { const G = gridPk(bagGr(L, { cell:(i, j) => keep && i === j ? { s:(x, y) => `<path d="M${x - 9} ${y - 9}l18 18m0 -18l-18 18" stroke="#94a3b8" stroke-width="3"/>` } : "" })); return G; })(), sol, chk:onlyC(sol, ["square", "squares"], "", m ? "Two reds and two blues both count." : "It can be red then blue, or blue then red.") });
  }
  /* back or kept: what happens to the chance? */
  const r = rnd(2, 5), b = rnd(2, 5), n = r + b, m = half(), kb = m ? r * r + b * b : 2 * r * b, kk = m ? r * (r - 1) + b * (b - 1) : 2 * r * b, a = rat(kb, n * n), z = rat(kk, n * (n - 1));
  return FORMQ({ cat:"eo-kept", key:"keep2" + m, q:`A bag has ${bagW(r, b)} counters. You take two, one after the other. You win if they are <b>${m ? "the same colour" : "different colours"}</b>.`, pic:bagQ([[r], [b]], { num:false }), ...drQ({ tab:1, r, b, win:m ? "m" : "d" }, { after:true }), calc:false, why:() => `Put back: ${cntF(kb, n * n)}, about ${abP(a.v, 0)}. Kept: ${cntF(kk, n * (n - 1))}, about ${abP(z.v, 0)}. ${m ? "Every outcome that goes is a match, so matches get rarer." : "Every outcome that goes is a match, so different colours become more likely."}` },
    [rowCh("Chance if you put the first one back", a, "f", [[rat(kb, n * (n - 1)), `The bag is full again, so there are ${n} × ${n} outcomes.`], !m ? [rat(r * b, n * n), "It can happen both ways round."] : [rat(r * r, n * n), "Two of the other colour match too."]]), rowCh("Chance if you keep it", z, "f", [[rat(kk, n * n), `There are only ${n} × ${n - 1} outcomes now.`], [a, "That is the chance when the first one goes back."], !m ? [rat(r * b, n * (n - 1)), "It can happen both ways round."] : 0])]);
}
/* ---------- a tree: which ends? ---------- */
function eoTree(level){
  const c = level !== "sweet", m = c ? 3 : 2, nd = (k, i) => i % 2 ? ["T", KGRY] : ["H", KYEL], L = 1 << m, ends = upTo(L).map(i => upTo(m).map(k => (i >> (m - 1 - k)) & 1 ? "T" : "H").join("")), H = e => [...e].filter(x => x === "H").length;
  const Z = c ? [["exactly two heads", e => H(e) === 2], ["at least two heads", e => H(e) >= 2], ["all three the same", e => H(e) % 3 === 0], ["exactly one head", e => H(e) === 1], ["a head on the last coin", e => e[2] === "H"], ["no two the same in a row", e => e[0] !== e[1] && e[1] !== e[2]]] : [["exactly one head", e => H(e) === 1], ["at least one head", e => H(e) >= 1], ["two the same", e => e[0] === e[1]]], [w, f] = pick(Z), sol = upTo(L).filter(i => f(ends[i]));
  return PKQ({ cat:"eo-tap", key:"tree" + w, q:`${c ? "Three" : "Two"} coins are flipped. Tap every end of the tree with <b>${w}</b>.`, why:() => `Follow each path from left to right. ${NW(sol.map(i => ends[i]).join(", "))}: that is ${sol.length} of the ${L} ends, a chance of ${cntF(sol.length, L)}.` }, { G:treePk({ br:upTo(m).map(() => 2), node:nd, ends, pw:34, endW:84, gap:c ? 40 : 58, W:c ? 420 : 380 }), sol, chk:onlyC(sol, ["end", "ends"]), what:["end", "ends"] });
}
/* ---------- less than half, half or more than half? ---------- */
function eoHalf(level){
  const B = level === "medium" || level === "spicy" ? [["a total of 7 or less", 21], ["an even product", 27], ["an odd total", 18], ["at least one 6", 11], ["the first number is bigger", 15], ["at least one even number", 27], ["no 6 at all", 25], ["a total of more than 7", 15], ["two numbers that are both odd or both even", 18]] : [["an even total", 18], ["a double", 6], ["a total of 4 or more", 33], ["the first number is even", 18], ["a total of 10 or more", 6], ["not a double", 30], ["the second number is more than 3", 18], ["a total of 7", 6], ["a total of less than 12", 35]];
  const G3 = [B.filter(z => z[1] < 18), B.filter(z => z[1] === 18), B.filter(z => z[1] > 18)].map(shuffle), L = [G3[0][0], G3[1][0], G3[2][0]].concat(level === "mild" ? [] : [pick([G3[0][1], G3[2][1]])]);
  return SORTQ({ cat:"eo-why", key:"half", q:"You roll two dice. Is each chance less than half, half, or more than half?", pic:gridQ(DICE("mild", { cw:44, ch:30, cell:level === "mild" ? (i, j) => String(i + j + 2) : null })), nudge:"Half of the 36 squares is 18.", why:() => `Half is 18 of the 36 squares. ${L.map(z => `${cap(z[0])}: ${z[1]}`).join(". ")}.` }, L.map(z => [cap(z[0]), z[1] < 18 ? "l" : z[1] > 18 ? "m" : "h"]), [["l", "Less"], ["h", "Half"], ["m", "More"]]);
}
/* ---------- three coins ---------- */
function eoThree(level){
  const n = level === "spicy" ? 4 : 3, k = level === "mild" ? pick([1, 2]) : pick(upTo(n).slice(1)), C = (a, b) => { let r = 1; for(let i = 0; i < b; i++) r = r * (a - i) / (i + 1); return Math.round(r); }, al = level !== "mild" && half(), N = 1 << n, cnt = al ? upTo(n + 1).filter(j => j >= k).reduce((a, j) => a + C(n, j), 0) : C(n, k), w = `${al ? "at least" : "exactly"} ${wordN(k)} head${k === 1 ? "" : "s"}`, p = rat(cnt, N), ends = upTo(N).map(i => upTo(n).map(j => (i >> (n - 1 - j)) & 1 ? "T" : "H").join("")).filter(e => { const h = [...e].filter(x => x === "H").length; return al ? h >= k : h === k; });
  return NUMQ({ cat:"eo-chance", key:"coins" + w, q:`${cap(wordN(n))} coins are flipped. What is the chance of <b>${w}</b>?`, calc:false, why:() => `There are ${xL(upTo(n).map(() => 2))} = ${N} outcomes. ${cnt} of them have ${w}${cnt <= 6 ? `: ${NW(ends.join(", "))}` : ""}. So the chance is ${cntF(cnt, N)}.` },
    [chF(p, "f", [[rat(k, n), `Count outcomes, not coins. There are ${N} outcomes.`], [rat(1, n + 1), `0 to ${n} heads aren’t equally likely.`], al ? [rat(C(n, k), N), `That is exactly ${wordN(k)}. At least ${wordN(k)} can be more.`] : 0, [rat(1, N), "The heads can come in a different order."], [rat(cnt, 2 * n), `${xL(upTo(n).map(() => 2))} is ${N}, not ${2 * n}.`]])], "@0@");
}
/* ---------- parts that aren't the same size ---------- */
function eoUneq(level){
  const Z = level === "medium" ? [[["R", 2], ["B", 1], ["G", 1]], [["R", 3], ["B", 1]], [["R", 1], ["B", 2], ["G", 1]]] : [[["R", 3], ["B", 2], ["G", 1]], [["R", 2], ["B", 3]], [["R", 1], ["B", 2], ["G", 3]]], P = pick(Z), T = P.reduce((a, z) => a + z[1], 0), W = { R:"red", B:"blue", G:"green" }, i = rnd(0, P.length - 1), j = level === "medium" ? i : (i + 1) % P.length, a = P[i][1], b = P[j][1], same = i === j, k = same ? a * a : 2 * a * b, p = rat(k, T * T);
  return NUMQ({ cat:"eo-chance", key:"uneq" + same, q:`You spin this spinner twice. What is the chance of <b>${same ? `${W[P[i][0]]} both times` : `one ${W[P[i][0]]} and one ${W[P[j][0]]}, in any order`}</b>?`, pic:spinQ2([P], { cut:true }), calc:false, why:() => `Cut it into ${T} equal parts. Two spins make ${T} × ${T} = ${T * T} squares. ${same ? `${cap(W[P[i][0]])} both times is ${a} × ${a} = ${k} of them` : `${cap(W[P[i][0]])} then ${W[P[j][0]]} is ${a * b}, and ${W[P[j][0]]} then ${W[P[i][0]]} is ${a * b} more`}: ${cntF(k, T * T)}.` },
    [chF(p, "f", [[rat(1, P.length * P.length), `The ${P.length} colours aren’t equally likely. Count the equal parts.`], !same ? [rat(a * b, T * T), "It can happen in either order."] : 0, same ? [rat(2 * a, T), "That adds. Think of a grid with a row for each part."] : [rat(a + b, T), "That is one spin, not two."], [rat(k, 2 * T), `Two spins make ${T} × ${T} outcomes, not ${2 * T}.`]])], "@0@");
}
/* ---------- is it fair? ---------- */
function eoFair(level){
  const Z = (level === "medium" ? [["the total is even", "the total is odd", (p, q) => (p + q) % 2 === 0], ["the product is odd", "the product is even", (p, q) => p * q % 2 === 1], ["the two numbers are 0, 1 or 2 apart", "they are 3, 4 or 5 apart", (p, q) => Math.abs(p - q) <= 2], ["the total is 7 or less", "the total is 8 or more", (p, q) => p + q <= 7]] : [["at least one die shows a 5 or a 6", "neither does", (p, q) => p > 4 || q > 4], ["the bigger number is 4 or less", "it is 5 or 6", (p, q) => Math.max(p, q) <= 4], ["the total is 2, 3, 4, 10, 11 or 12", "it is 5, 6, 7, 8 or 9", (p, q) => p + q < 5 || p + q > 9], ["the total can be divided by 2 or by 3", "it can’t", (p, q) => (p + q) % 2 === 0 || (p + q) % 3 === 0]]), [a, b, t] = pick(Z), x = sqD(D6, t).length, y = 36 - x, f = x === y, A = f ? 2 : x > y ? 0 : 1;
  return FORMQ({ cat:"eo-why", key:"fair", q:`Two dice are rolled. <b>Blue</b> gets a point if ${a}. <b>Orange</b> gets a point if ${b}. Is it a fair game?`, pic:gridQ(DICE("mild", { cw:44, ch:30 })), pic2:gridQ(DICE("mild", { cw:44, ch:30, fill:(i, j) => t(i + 1, j + 1) ? "#bfdbfe" : "#fed7aa" }), `A grid with ${x} blue squares and ${y} orange squares`), why:() => `Blue wins on ${x} of the 36 squares, and Orange on ${y}. ${f ? "They are the same, so it is fair." : `So ${x > y ? "Blue" : "Orange"} has the better chance.`}` },
    [rowF("Squares that win for Blue", Fn(x, { al:"Squares for Blue" }, [[y, "Those are Orange’s squares."], [36 - x + (x === 18 ? 1 : 0), "Count one row at a time."]])), rowOrd("The game", [["is better for Blue", null], ["is better for Orange", null], ["is fair", null]].map(z => [z[0], "Compare the two numbers of squares. All 36 squares belong to someone."]), A)]);
}
/* ---------- make a game fair ---------- */
function eoMake(level){
  const T = upTo(11).map(i => i + 2), W = T.map(t => 6 - Math.abs(t - 7)), G = pick([18, 12, 9]), ex = { 18:[5, 3, 4, 2], 12:[5, 3, 0, 10], 9:[5, 2] }[G], S = L => L.reduce((a, i) => a + W[i], 0); if(S(ex) !== G) return null;
  const fr = { 18:["exactly half of the time", FR(1, 2)], 12:["exactly a third of the time", FR(1, 3)], 9:["exactly a quarter of the time", FR(1, 4)] }[G];
  return PKQ({ cat:"eo-make", key:"make" + G, q:`Two dice are rolled. Choose the winning <b>totals</b> so that a player wins <b>${fr[0]}</b>.`, pic:"", why:() => `${fr[1]} of 36 is ${G} squares. The totals 2 to 12 have ${NW(W.join(", "))} squares. One way is ${listAnd(ex.map(i => i + 2).sort((a, b) => a - b).map(String))}: ${NW(ex.slice().sort((a, b) => a - b).map(i => W[i]).join(" + "))} = ${G}. There are many others.` },
    { G:rowPk(T, { w:46, h:54, g:7, per:6 }), sol:ex, uniq:false, what:["total", "totals"], none:"Choose some totals first.", chk:on => { const n = S(on); return n === G || `Your totals win on ${n} of the 36 squares. You need ${G}.`; } });
}
function eoMakeB(level){
  const r = rnd(2, 5), b = rnd(2, 4), n = r + b, N = n * (n - 1), k = 2 * r * b;
  return NUMQ({ cat:"eo-kept", key:"bagc", q:`A bag has ${bagW(r, b)} counters. You take two and keep them. In how many of the outcomes are the two counters <b>different colours</b>?`, pic:bagQ([[r], [b]], { num:false }), calc:false, ...drQ({ tab:1, r, b, win:"d" }, { after:true }), why:() => `Red then blue: ${NW(`${r} × ${b}`)} = ${r * b}. Blue then red: ${NW(`${b} × ${r}`)} = ${r * b}. That is ${k} of the ${NW(`${n} × ${n - 1}`)} = ${N} outcomes.` }, [Fn(k, { al:"Outcomes" }, [[r * b, "It can be red first or blue first."], [N - k, "Those are the ones that match."], [N, "That is every outcome."]])], `@0@ of the ${N} outcomes`);
}
/* ---------- how many times would you expect it? ---------- */
function eoExpect(level){
  const [w, f, tip] = evOf(pick(["mild", "medium"])), k = sqD(D6, f).length, p = rat(k, 36), N = pick([72, 144, 180, 360, 540, 900]), e = N * p.v; if(!isInt(e)) return null;
  return NUMQ({ cat:"eo-chance", key:"exp", q:`Two dice are rolled ${N} times. About how many times would you expect that <b>${w}</b>?`, calc:true, why:() => `The chance is ${cntF(k, 36)}. ${chT(p)} of ${N} is ${e}. It is what you expect, not a promise.` }, [Fn(e, { al:"How many times" }, [[k, `That is the number of squares out of 36. There are ${N} rolls.`], [N / 36, "That is how often to expect one square. Count all the squares that work."], [N - e, "That is how often it doesn’t happen."], [N / 6, "Count the squares that work, out of 36."]])], "about @0@ times");
}
const EOA = [
  ["If two dice are rolled, a total of 7 is more likely than a total of 6.", "a", "A total of 7 has 6 squares, and 6 has 5."], ["Two coins are flipped. One head and one tail is as likely as two heads.", "n", "HT and TH make it twice as likely as HH."], ["When the first counter is kept, there are fewer outcomes than when it goes back.", "a", "The same counter can’t come twice, so some outcomes go."],
  ["A bag has two colours. Two counters are less likely to match when the first is kept.", "a", "All the outcomes that go are matches."], ["If a game has two results, each one has a chance of a half.", "s", "Two results can have different chances: a 6, or not a 6."], ["Two events on one grid cover the same number of squares, so they have the same chance.", "a", "The squares are equally likely."], ["There are more ways to roll a double than a total of 7.", "n", "There are 6 of each."], ["Flipping two coins and counting heads gives three equally likely results.", "n", "One head can happen in two ways."], ["If two players each have the same number of winning totals, the game is fair.", "s", "Totals don’t all have the same number of squares."], ["Two counters from a bag are more likely to be different colours than to match.", "s", "It depends on what is in the bag."], ["Adding another coin doubles the number of outcomes.", "a", "Each old outcome can end in a head or a tail."]
];
const eoAsn = level => asnQ({ cat:"eo-mis", key:"asn", q:"Is each one always true, sometimes true or never true?", nudge:"Try it with coins, dice or a bag." }, EOA, 3);
/* =====================================================================
   A SHARE OF A SHARE (ss) — multiply along the branches, then put the
   groups together. The second share is of the people who are left on that
   branch; when the first counter is kept, it isn't the same share.
   ===================================================================== */
const CH1 = {                                                 /* [first, second] */
  sweet:[[[1, 2], [1, 2]], [[2, 5], [2, 5]], [[3, 5], [3, 5]], [[4, 5], [4, 5]], [[1, 5], [1, 5]], [[3, 10], [3, 10]], [[7, 10], [7, 10]], [[9, 10], [9, 10]]],
  mild:[[[3, 5], [1, 2]], [[4, 5], [1, 2]], [[2, 5], [1, 2]], [[7, 10], [1, 2]], [[4, 5], [3, 10]], [[3, 5], [3, 10]], [[9, 10], [2, 5]], [[1, 2], [3, 10]], [[7, 10], [2, 5]]],
  medium:[[[2, 3], [3, 4]], [[1, 4], [2, 3]], [[5, 6], [3, 5]], [[3, 4], [2, 3]], [[1, 3], [3, 4]], [[1, 6], [1, 2]], [[3, 4], [1, 3]], [[5, 6], [1, 4]], [[2, 3], [1, 4]]],
  spicy:[[[5, 8], [2, 5]], [[3, 7], [2, 3]], [[7, 9], [3, 5]], [[4, 9], [3, 8]], [[5, 6], [4, 5]], [[7, 8], [2, 7]], [[3, 8], [4, 9]]]
}, ch2 = (level, ok) => { for(let i = 0; i < 200; i++){ const [a, b] = pick(CH1[level]), z = half() ? [a, b] : [b, a], A = rat(...z[0]), B = rat(...z[1]); if(!ok || ok(A, B)) return [A, B]; } return [rat(1, 2), rat(1, 2)]; };
const cxI = level => pick(level === "sweet" ? ["hoop", "bin", "ring"] : ["hoop", "bin", "ring", "seed", "light"]), TWX = { hoop:"hoop", bin:"bin", ring:"ring" };
/* the first and second chance, said once when they are the same */
const eachW = (c, a, b, as) => sameQ(a, b) ? `${c.each(chT(a, as))}, and one doesn’t change the next.` : `The first ${c.it} ${c.f} with a chance of ${chT(a, as)}, and the second with a chance of ${chT(b, as)}. ${NOCH}`;
/* after a check it lands on the step that answers the question. The price is only for a question about money */
const landO = (d, ids, o) => { o = Object.assign({ land:d }, o); if(!o.only) o.only = o.land === "price" ? ids.concat(["price"]) : ids; return o; };
const modI = (k, a, b, o) => { o = landO("chances", ["first", "second", "rest", "chances", "square"], o); const f = crowdFor(a, b); return f && TWX[k] ? twQ({ tab:1, cx:k, a:[a.n, a.d], b:[b.n, b.d], C:f[0], D:f[1], prize:o.prize || 10 }, o) : {}; };
const allR = r => r === 2 ? "both" : `all ${r}`;
/* ---------- people on a tree: fill in the numbers ---------- */
function ssPeople(level){
  const [a, b] = ch2(level === "sweet" ? "sweet" : "mild"), k = pick(["hoop", "bin", "ring"]), c = INDC[k], N = 100, n1 = N * a.v, n = [n1 * b.v, n1 * (1 - b.v), (N - n1) * b.v, (N - n1) * (1 - b.v)].map(r6); if(![n1, ...n].every(isInt)) return null;
  const mix = level === "sweet" ? [[1, 0], [1, 1], [1, 2]] : [[1, 0], [1, 1], [1, 2], [1, 3]], val = [[n1, N - n1], n], P = trOv({ br:[2, 2], node:NDI(c), ch:[[chN(a), null], [chN(b), null, chN(b), null]], n:[[...val[0]], [...n]].map((R, s) => R.map((v, i) => mix.some(z => z[0] === s && z[1] === i) ? { box:1 } : `${v}`)), root:String(N), W:400, endW:30, gap:78, pw:52, sm:{ gap:86 }, md:{ gap:84 } }, "A tree with the number of people on each branch"), g = P.g;
  const L = [[n[0], "Both", [[N * b.v, `Take ${chT(b)} of the ${n1} people on that branch, not of all ${N}.`], [n[1], "Those are the ones who miss the second."], [n1, "That is everyone on that branch. Now split them."]]],
    [n[1], "First only", [[n[0], "Those are the ones who get both."], [N - n[0], `Only the ${n1} people on that branch can go there.`], [N * (1 - b.v), `Only the ${n1} people on that branch can go there.`]]],
    [n[2], "Second only", [[n[3], "Those are the ones who miss both."], [n[0], "Those are the ones who get both."], [N * b.v, `Take ${chT(b)} of the ${N - n1} people on that branch.`]]],
    [n[3], "Neither", [[n[2], "Those are the ones who get the second."], [n[1], "Those got the first one."]]]].slice(0, mix.length);
  return OVQ({ cat:"ss-people", key:"ppl", q:`${N} people each have two ${c.its}. ${eachW(c, a, b)} How many people do you expect on each branch?`, ...modI(k, a, b, { start:"first", stop:"first", help:null, land:"rest" }), why:() => `${ofS(b, n1)} is ${n[0]}, and ${ofS(b, N - n1)} is ${n[2]}. The rest of each group miss the second.` },
    L.map(([v, al, s]) => Fn(v, { al:`People: ${al}`, w:"sm" }, s)), P, mix.map(([s, i]) => [g.xs[s], g.node[s][i] + 36]));
}
/* ---------- which rectangle? the chance of both is an area ---------- */
function ssRect(level){
  const [a, b] = ch2(level === "sweet" ? "sweet" : "mild"), k = cxI("sweet"), c = INDC[k], A = a.n * 10 / a.d, B = b.n * 10 / b.d; if(!isInt(A) || !isInt(B)) return null; const n = A * B;
  return BDQ({ cat:"ss-area", key:"rect", q:`${eachW(c, a, b)} The big square is 100 people. Go <b>across</b> for the first ${c.it} and <b>down</b> for the second. Drag the corner to show the people when <b>${c.both}</b>.`, ...modI(k, a, b, { start:"second", stop:"second", land:"square" }), why:() => `Go ${A} tenths across and ${B} tenths down: ${NW(`${A} × ${B}`)} = ${n} of the 100 people. A share of a share is an area.` },
    { mode:"rect", da:10, db:10, H:1, V:1, W:360, fr:true, sol:[B, A], ask:"Drag the corner.", chk:(r, q) => r === B && q === A || (r === A && q === B && A !== B ? "Across is for the first one. Swap them round." : q === A ? "The first one is right. Look at the second." : r === B ? "The second one is right. Look at the first." : "Each small square is one tenth across and one tenth down.") });
}
/* ---------- the chance of both ---------- */
function ssBoth(level){
  const as = level === "medium" ? pick(["f", "d", "p"]) : level === "spicy" ? "f" : level === "mild" ? pick(["f", "d"]) : "f", [a, b] = as === "f" ? ch2(level) : [rat(pick([15, 35, 45, 60, 70, 85, 25, 65]), 100), rat(pick([20, 40, 60, 80, 30, 90]), 100)].map((z, i, L) => level === "mild" ? rat(rnd(2, 9), 10) : z), p = rMul(a, b), k = cxI(level), c = INDC[k], low = lowL(level), N = low ? 100 : 0;
  return NUMQ({ cat:"ss-both", key:"both" + as, q:`${c.two(nmI())} ${eachW(c, a, b, as)} What is the chance that <b>${c.both}</b>?`, pic:low && as === "f" ? treeQ({ br:[2, 2], node:NDI(c), ch:[[chN(a), chN(nQ(a))], [chN(b), chN(nQ(b)), chN(b), chN(nQ(b))]], ends:ENDI(c), hot:level === "sweet" ? [0] : [], endW:96, W:430, gap:58 }) : "", ...modI(k, a, b, { start:"first", stop:low ? "second" : "second" }), calc:as !== "f" && !low, why:() => `Multiply: it is a share of a share. ${NW(`${chT(a, as)} × ${chT(b, as)}`)} = ${as === "f" ? cntF(a.n * b.n, a.d * b.d) : chT(p, as)}.${as === "p" ? ` As decimals that is ${NW(`${vs(a.v)} × ${vs(b.v)}`)}.` : ""}` },
    [chF(p, as, [[rAdd(a, b), "That adds the chances. For both, take a share of a share: multiply."], [rat(a.n * b.n, a.d + b.d), "Multiply the tops, and multiply the bottoms."], as !== "f" ? [p.v * 10, "Check the decimal point: a tenth of a tenth is a hundredth."] : 0, as === "p" ? [p.v * 100, "Turn the percentages into decimals first."] : 0, [rMul(nQ(a), nQ(b)), `That is the chance that ${c.none}.`], [rMul(rAdd(a, b), rat(1, 2)), "That is halfway between the two chances. Both has to be less likely than either one."]])], "@0@");
}
/* ---------- which calculation? ---------- */
function ssWay(level){
  const [a, b] = ch2(level === "sweet" ? "mild" : level, (x, y) => !sameQ(x, y) || level === "sweet"), k = cxI(level), c = INDC[k], na = nQ(a), nb = nQ(b), T = z => chT(z), m2 = (x, y) => `${T(x)} × ${T(y)}`, w = pick(level === "sweet" ? ["both", "first", "none"] : level === "mild" ? ["first", "none", "one"] : ["one", "none", "second", "one"]);
  const Z = { both:[c.both, NW(m2(a, b)), "Both: a share of a share."], first:[`the first ${c.it} ${c.f} and the second ${c.nf}`, NW(m2(a, nb)), "Follow one branch, then the next."], second:[`the first ${c.it} ${c.nf} and the second ${c.f}`, NW(m2(na, b)), "Follow one branch, then the next."], none:[c.none, NW(m2(na, nb)), "Take the share that is left each time."], one:[c.one, `${NW(m2(a, nb))} <wbr>+ ${NW(m2(na, b))}`, "There are two ways, so put the two groups together."] }, L = [[Z[w][1]]].concat([[NW(`${T(a)} + ${T(b)}`), "Adding is for putting groups of people together, not for one thing then another."], [Z.both[1], "That is the chance of both."], [Z.first[1], w === "one" ? `That is only one of the two ways. The first can miss and the second ${c.f}.` : `That is the first only.`], [Z.none[1], "That is the chance of neither."], [`${NW(m2(a, nb))} <wbr>× ${NW(m2(na, b))}`, "One person can’t be on both branches. Put the two groups together."]].filter(z => z[0] !== Z[w][1]));
  return CH({ cat:"ss-way", key:"way" + w, q:`${eachW(c, a, b)} Which one gives the chance that <b>${Z[w][0]}</b>?`, pic:lowL(level) ? treeQ({ br:[2, 2], node:NDI(c), ch:[[chN(a), chN(na)], [chN(b), chN(nb), chN(b), chN(nb)]], ends:ENDI(c), endW:96, W:430, gap:60 }) : "", ...(lowL(level) ? {} : modI(k, a, b, { after:true, land:"chances" })), why:() => `${Z[w][2]} ${Z[w][1]}.` }, [L[0]].concat(w === "one" ? [L.find(z => (z[1] || "").startsWith("That is only one")), L.find(z => (z[1] || "").startsWith("One person")), L[1]] : shuffle(L.slice(1, -1)).slice(0, 3)).filter(Boolean), 4);
}
/* ---------- exactly one ---------- */
function ssOne(level){
  const as = level === "medium" ? pick(["f", "d"]) : "f", [a, b] = as === "f" ? ch2(level) : [rat(pick([6, 7, 8, 9]), 10), rat(pick([3, 5, 6, 8]), 10)], x = rMul(a, nQ(b)), y = rMul(nQ(a), b), p = rAdd(x, y), k = cxI(level), c = INDC[k], low = lowL(level), D = a.d * b.d;
  return NUMQ({ cat:"ss-one", key:"one" + as, q:`${c.two(nmI())} ${eachW(c, a, b, as)} What is the chance that <b>${c.one}</b>?`, pic:low ? treeQ({ br:[2, 2], node:NDI(c), ch:[[chN(a), chN(nQ(a))], [chN(b), chN(nQ(b)), chN(b), chN(nQ(b))]], ends:ENDI(c), endW:96, W:430, gap:56 }) : "", ...modI(k, a, b, { start:"first", stop:"second" }), calc:as !== "f", why:() => `There are two ways. ${cap(c.y)}, then ${c.x}: ${NW(`${chT(a, as)} × ${chT(nQ(b), as)}`)} = ${as === "f" ? FR(a.n * (b.d - b.n), D) : chT(x, as)}. ${cap(c.x)}, then ${c.y}: ${NW(`${chT(nQ(a), as)} × ${chT(b, as)}`)} = ${as === "f" ? FR((a.d - a.n) * b.n, D) : chT(y, as)}. Put them together: ${as === "f" ? cntF(a.n * (b.d - b.n) + (a.d - a.n) * b.n, D) : chT(p, as)}.` },
    [chF(p, as, [[x, `That is one way. The first can miss and the second ${c.f}.`], [y, `That is one way. The first ${c.f} and the second can miss.`], [nQ(rMul(nQ(a), nQ(b))), "That is at least one. It counts the people with both."], [nQ(rMul(a, b)), "That also counts the people with none."], [rMul(x, y), "One person can’t be on both branches. Add the two groups."], [rAdd(a, b), "Follow each branch, then add the two ends that count."]])], "@0@");
}
/* ---------- the second branches when one is kept ---------- */
const TK = [["counter", "counters", "a bag"], ["lolly", "lollies", "a jar"], ["sock", "socks", "a drawer"], ["ticket", "tickets", "a box"]], fN = (n, d) => FN(n, d);
function crowdK(r, b){ const n = r + b; for(const [C, D] of [[6, 5], [10, 4], [8, 6], [7, 6], [8, 7], [10, 9], [9, 8], [12, 11], [6, 10], [12, 5], [10, 6]]){ const N = C * D, n1 = N * r / n; if([C * r / n, n1, n1 * (r - 1) / (n - 1), (N - n1) * r / (n - 1), D * r / (n - 1), D * (r - 1) / (n - 1)].every(isInt)   /* whole people on every branch, and whole rows in the square with a step */) return [C, D]; } return null; }
const modK = (r, b, tg, o) => { o = landO("chances", ["first", "bag", "second", "other", "chances", "square"], o); const f = crowdK(r, b); return f ? drQ({ tab:2, r, b, C:f[0], D:f[1], tg, cx:"bag", find:0 }, o) : {}; };
function bagRB(level){ for(let i = 0; i < 400; i++){ const m = level === "sweet" ? 3 : level === "mild" ? 4 : 6, r = rnd(2, m), b = rnd(2, m), n = r + b; if(level === "sweet" && n > 5 || level !== "spicy" && !crowdK(r, b) || r === b && level !== "sweet") continue; return [r, b]; } return [3, 2]; }
function ssKept(level){
  const [r, b] = bagRB(level), n = r + b, keep = level === "sweet" || level === "medium" || half(), n2 = keep ? n - 1 : n, v = [[r, n], [b, n], [keep ? r - 1 : r, n2], [b, n2], [r, n2], [keep ? b - 1 : b, n2]], bx = level === "sweet" ? [2, 4] : level === "mild" ? [2, 5] : [2, 3, 4, 5], z = i => bx.includes(i) ? { box:1 } : fN(...v[i]);
  const P = trOv({ br:[2, 2], node:NDC(), ch:[[z(0), z(1)], [z(2), z(3), z(4), z(5)]], ends:["RR", "RB", "BR", "BB"], endW:56, W:470, gap:88, top:-18, pw:38, fc:18, sm:{ gap:106, top:-24 }, md:{ gap:96, top:-20 } }, "A tree diagram for two counters"), g = P.g, wR = (i) => i === 2 ? "Red, after a red" : i === 3 ? "Blue, after a red" : i === 4 ? "Red, after a blue" : "Blue, after a blue";
  return OVQ({ cat:"ss-kept", key:"kept" + keep, q:`A bag has ${bagW(r, b)} counters. You take one, <b>${keep ? "keep it" : "put it back"}</b>, then take another. Fill in the tree.`, pic:"", ...(keep ? modK(r, b, "rr", { start:"first", stop:"first", land:"other" }) : {}), why:() => keep ? `${n - 1} counters are left. After a red, ${r - 1} ${r === 2 ? "is" : "are"} red: ${FR(r - 1, n - 1)}. After a blue, ${allR(r)} reds are still there: ${FR(r, n - 1)}. The two branches always add to 1.` : `The bag is full again, so the chances are the same as the first time: ${FR(r, n)} and ${FR(b, n)}.` },
    bx.map(i => Fq(rat(...v[i]), { noW:true, ch:true, al:wR(i), slips:keep ? [[rat(i === 2 || i === 4 ? r : b, n), "That is the chance with a full bag. One counter is in your hand."], [rat(i === 2 || i === 4 ? r - 1 : b - 1, n), `Only ${n - 1} counters are left in the bag.`], i === 2 || i === 5 ? [rat(i === 2 ? r : b, n - 1), `There is one ${i === 2 ? "red" : "blue"} fewer too: it is in your hand.`] : [rat(i === 4 ? r - 1 : b - 1, n - 1), `You kept a ${i === 4 ? "blue" : "red"}, so every ${i === 4 ? "red" : "blue"} is still in the bag.`]] : [[rat(i === 2 || i === 4 ? r - 1 : b - 1, n - 1), "It went back, so the bag is full again."]] })), P, bx.map(i => g.mid(1, i - 2, .74)));
}
/* ---------- does it remember? ---------- */
const DEP = [
  ["Take a sock, put it on, then take another", "d", "The first sock is gone from the drawer."], ["Roll a die twice", "i", "A die has no memory."], ["Flip a coin, then roll a die", "i", "The coin can’t change the die."], ["Eat a lolly from a jar, then take another", "d", "There is one lolly fewer."], ["Take a counter, put it back, shake, then take another", "i", "The bag is full again."], ["Draw two raffle tickets, one after the other, without putting any back", "d", "The first ticket can’t win again."],
  ["Spin a spinner twice", "i", "The spinner is the same each time."], ["Choose a captain, then a vice-captain, from one team", "d", "The captain can’t be chosen again."], ["Choose a player from Team A, then one from Team B", "i", "They come from different teams."], ["Flip five heads in a row, then flip again", "i", "The coin doesn’t know what happened before."], ["Deal two word cards to one person from one pile", "d", "The first card has left the pile."], ["Guess two quiz questions on different topics", "i", "One guess doesn’t change the other."], ["Choose two different students for two jobs", "d", "The first student can’t have both jobs."], ["Plant a seed in each of two pots in different gardens", "i", "One seed doesn’t change the other."]
];
function ssRem(level){ const k = level === "sweet" ? 3 : 4, B = DEP.map(shuffle), G3 = ["d", "i"].map(z => shuffle(DEP.filter(x => x[1] === z))), L = shuffle([G3[0][0], G3[1][0]].concat(shuffle([G3[0][1], G3[1][1]]).slice(0, k - 2))); void B;
  return SORTQ({ cat:"ss-dep", key:"dep", q:level === "sweet" ? "Does the second one <b>depend</b> on the first?" : "Is each pair of events <b>independent</b> or <b>dependent</b>?", keep:true, nudge:"Ask: is anything missing, or changed, the second time?", why:() => L.map(z => `${z[0].split(",")[0]}: ${z[2].charAt(0).toLowerCase()}${z[2].slice(1)}`).join(" ") }, L.map(z => [z[0], z[1]]), level === "sweet" ? [["d", "Yes"], ["i", "No"]] : [["i", "Independent"], ["d", "Dependent"]]); }
/* ---------- two from a bag ---------- */
function ssColour(level){
  const [r, b] = bagRB(level === "sweet" ? "mild" : level), n = r + b, keep = half() || level === "spicy", w = pick(level === "mild" ? ["rr", "bb"] : ["rr", "one", "pair", "one"]), K = keep ? n * (n - 1) : n * n, q1 = keep ? r - 1 : r, q2 = keep ? b - 1 : b, rr = r * q1, bb = b * q2, rb = r * b, d2 = keep ? n - 1 : n, k = { rr, bb, one:2 * rb, pair:rr + bb }[w], W = { rr:"two reds", bb:"two blues", one:"one of each colour", pair:"two of the same colour" }[w], alt = keep ? { rr:r * r, bb:b * b, one:2 * rb, pair:r * r + b * b }[w] : { rr:r * (r - 1), bb:b * (b - 1), one:2 * rb, pair:r * (r - 1) + b * (b - 1) }[w], aK = keep ? n * n : n * (n - 1), p = rat(k, K), [it, its, at] = pick(TK), m = (x, y) => NW(`${FR(x, n)} × ${FR(y, d2)}`);
  return NUMQ({ cat:"ss-bag", key:"col" + w + keep, q:`${cap(at)} has ${bagW(r, b)} ${its}. You take one, <b>${keep ? "keep it" : "put it back"}</b>, then take another. What is the chance of <b>${W}</b>?`, pic:lowL(level) ? bagQ([[r], [b]]) : "", ...(keep ? modK(r, b, w, { start:"first", stop:"second" }) : drQ({ tab:1, r, b, win:w === "one" ? "d" : "m" }, { after:true, only:["back", "same"], land:"same" })), calc:false, why:() => `${w === "rr" ? `${m(r, q1)} = ${cntF(rr, K)}.` : w === "bb" ? `${m(b, q2)} = ${cntF(bb, K)}.` : w === "one" ? `Two ways: ${m(r, b)} + ${m(b, r)} = ${NW(`${FR(rb, K)} + ${FR(rb, K)}`)} = ${cntF(k, K)}.` : `Two ways: ${m(r, q1)} + ${m(b, q2)} = ${NW(`${FR(rr, K)} + ${FR(bb, K)}`)} = ${cntF(k, K)}.`}` },
    [chF(p, "f", [[rat(alt, aK), keep ? "That puts the first one back. Here you keep it." : "That keeps the first one. Here it goes back."], w === "one" ? [rat(rb, K), `It can be red then blue, or blue then red.`] : w === "pair" ? [rat(rr, K), "Two blues are the same colour too."] : [rat(w === "rr" ? 2 * r : 2 * b, n), "That adds. For one then another, multiply."], keep ? [rat(k, n * n), `The second one comes from ${n - 1}, not ${n}.`] : 0, [rat(K - k, K), "That is the chance that it doesn’t happen."]])], "@0@");
}
/* ---------- which tree? ---------- */
function ssTree(level){
  const [r, b] = bagRB("mild"), n = r + b, keep = level === "mild" ? half() : true; if(r === b) return null;
  const T = (a, c, d, e) => ({ svg:treeQ({ br:[2, 2], node:NDC(), ch:[[fN(...a[0]), fN(...a[1])], [fN(...c[0]), fN(...c[1]), fN(...d[0]), fN(...d[1])]], W:270, endW:14, gap:56, pw:30, fs:14, fc:15, at:.76 }, "A tree diagram", "mini"), name:e }), F1 = [[r, n], [b, n]], back = T(F1, F1, F1, "the second chances are the same as the first"), kept = T(F1, [[r - 1, n - 1], [b, n - 1]], [[r, n - 1], [b - 1, n - 1]], "one fewer of the colour that was taken"), half0 = T(F1, [[r - 1, n], [b, n]], [[r, n], [b - 1, n]], "one fewer on the top, but not on the bottom"), swap = T(F1, [[r, n - 1], [b - 1, n - 1]], [[r - 1, n - 1], [b, n - 1]], "one fewer of the other colour"), same = T(F1, [[r - 1, n - 1], [b, n - 1]], [[r - 1, n - 1], [b, n - 1]], "a red gone from both");
  const L = keep ? [[kept], [back, "That is the tree when the first counter goes back."], [swap, "Look at the branch after a red. Which colour is missing from the bag?"], [half(1) ? half0 : same, "Look at both parts of the second fractions."]] : [[back], [kept, "That is the tree when the first counter is kept."], [half0, "The bag is full again, so nothing changes."], [swap, "The bag is full again, so nothing changes."]];
  return MC({ cat:"ss-tree", key:"tree" + keep, q:`A bag has ${bagW(r, b)} counters. You take one, <b>${keep ? "keep it" : "put it back"}</b>, then take another. Which tree fits?`, gph:true, two:true, opts:L.map(z => z[0]), whys:L.map(z => z[1] || null), why:() => keep ? `After a red there are ${n - 1} left, and ${r - 1} ${r === 2 ? "is" : "are"} red. After a blue there are ${n - 1} left, and ${allR(r)} reds are still there.` : `It goes back, so every pair of branches is ${FR(r, n)} and ${FR(b, n)}.` });
}
/* ---------- a missing chance ---------- */
function ssBack(level){
  const [a, b] = ch2(level === "spicy" ? "medium" : "mild"), k = cxI(level), c = INDC[k], p = rMul(a, b), w = level === "spicy" && half(), pn = rMul(a, nQ(b)), g = w ? pn : p;
  return NUMQ({ cat:"ss-back", key:"back" + w, q:`${c.two(nmI())} The first ${c.it} ${c.f} with a chance of ${chT(a)}. The chance that ${w ? `the first ${c.f} and the second ${c.nf}` : c.both} is ${chT(g)}. One doesn’t change the next. What is the chance that the second ${c.it} ${c.f}?`, pic:treeQ({ br:[2, 2], node:NDI(c), ch:[[chN(a), chN(nQ(a))], [{ q:"?" }, null, null, null]], ends:[w ? null : fN(p.n, p.d), w ? fN(pn.n, pn.d) : null, null, null], endW:84, W:430, gap:54 }), ...(crowdFor(a, b) && TWX[k] && !w ? twQ({ tab:1, cx:k, a:[a.n, a.d], b:[b.n, b.d], C:crowdFor(a, b)[0], D:crowdFor(a, b)[1], prize:10, k:"back" }, { start:"first", stop:"first" }) : {}), calc:false, why:() => w ? `${NW(`${chT(a)} × ▢`)} = ${chT(pn)}, so the second misses with a chance of ${NW(`${chT(pn)} ÷ ${chT(a)}`)} = ${chT(nQ(b))}. It ${c.f} with a chance of ${chT(b)}.` : `${NW(`${chT(a)} × ▢`)} = ${chT(p)}, so divide: ${NW(`${chT(p)} ÷ ${chT(a)}`)} = ${chT(b)}. Check: ${NW(`${chT(a)} × ${chT(b)}`)} = ${chT(p)}.` },
    [chF(b, "f", [[rMul(a, g), "Multiplying again makes it smaller. Go back along the branch: divide."], w ? [nQ(b), `That is the chance that the second ${c.nf}.`] : [nQ(b), `That is the chance that the second ${c.nf}.`], g.v < a.v ? [rSub(a, g), "That subtracts. The two chances were multiplied, so divide."] : 0])], "@0@");
}
/* ---------- the price of a go ---------- */
const PRZ = [10, 20, 25, 50, 100];
function ssPrice(level){
  for(let i = 0; i < 300; i++){ const [a, b] = ch2(level === "spicy" ? "medium" : "mild"), w = level === "spicy" ? pick(["one", "both"]) : "both", p = w === "both" ? rMul(a, b) : rAdd(rMul(a, nQ(b)), rMul(nQ(a), b)), z = pick(PRZ), be = p.v * z, N = 100, win = p.v * N; if(!isInt(r6(be * 100)) || be < 1 || be > 40 || !isInt(r6(win)) && level !== "spicy") continue; const k = pick(["hoop", "bin", "ring"]), c = INDC[k];
    return NUMQ({ cat:"ss-price", key:"price" + w, q:`${c.two("At one stall, everyone")} They win $${z} if <b>${c[w]}</b>. ${eachW(c, a, b)} What price for a turn breaks even?`, ...modI(k, a, b, { start:"first", stop:"second", land:w === "both" ? "price" : "chances", prize:z }), calc:true, why:() => `${w === "both" ? `The chance of a win is ${NW(`${chT(a)} × ${chT(b)}`)} = ${chT(p)}` : `Two ways to win: ${NW(`${chT(a)} × ${chT(nQ(b))}`)} + ${NW(`${chT(nQ(a))} × ${chT(b)}`)} = ${chT(p)}`}. On average each turn costs the stall ${NW(`${chT(p)} × $${z}`)} = ${money(r6(be))}.` },
      [Fn(r6(be), { al:"The price in dollars" }, [[z * a.v, `That is for one ${c.it} only.`], [z, "Then you pay as much as you can win."], [z * rAdd(a, b).v, "That adds the chances. Both needs a share of a share."], w === "one" ? [z * rMul(a, nQ(b)).v, "That is only one of the two ways to win."] : 0, [z - be, "That is how much the stall keeps from one prize."]])], "$@0@"); }
  return null;
}
/* ---------- three in a row ---------- */
function ssThree(level){
  const bag = level !== "mild" && half(), pw = (L, x) => L.map(z => FR(...z)).join(" × ");
  if(bag){ const r = rnd(3, 5), b = rnd(2, 4), n = r + b, L = [[r, n], [r - 1, n - 1], [r - 2, n - 2]], N = n * (n - 1) * (n - 2), k = r * (r - 1) * (r - 2), p = rat(k, N);
    return NUMQ({ cat:"ss-three", key:"bag3", q:`A box has ${bagW(r, b)} tickets. Three are taken, one after the other, and <b>none go back</b>. What is the chance that <b>all three are red</b>?`, pic:level === "medium" ? bagQ([[r], [b]]) : "", calc:false, why:() => `One red and one ticket fewer each time: ${NW(pw(L))} = ${cntF(k, N)}.` }, [chF(p, "f", [[rat(r * r * r, n * n * n), "That puts the ticket back each time."], [rat(r * (r - 1), n * (n - 1)), "That is only the first two."], [rat(3 * r, n), "Multiply along the branches. A chance can’t be more than 1."], [rat(k, n * n * n), "There is one ticket fewer each time too."]])], "@0@"); }
  const same = level === "mild", a = same ? rat(...pick([[1, 2], [2, 3], [3, 4], [2, 5], [3, 5], [4, 5], [1, 3]])) : rat(...pick([[1, 2], [2, 3], [3, 4], [4, 5]])), L = same ? [a, a, a] : shuffle([a, rat(1, 2), rat(...pick([[3, 5], [1, 4], [5, 6]]))]), k = cxI(level), c = INDC[k], p = prodQ(L), N = L.reduce((x, z) => x * z.d, 1), T = L.reduce((x, z) => x * z.n, 1), Q4 = same && TWX[k] ? { 2:80, 3:81, 4:64, 5:125 }[a.d] : 0;
  return NUMQ({ cat:"ss-three", key:"three" + same, q:`${c.thr(nmI())} ${same ? `${c.each(chT(a))}, and one doesn’t change the next.` : `The chances are ${chT(L[0])}, then ${chT(L[1])}, then ${chT(L[2])}. ${NOCH}`} What is the chance that <b>${c.all}</b>?`, ...(Q4 ? twQ({ tab:4, cx:k, ps:L.map(z => [z.n, z.d]), N:Q4 }, { start:"go1", stop:"go2", land:"all3" }) : {}), calc:false, why:() => `A share, of a share, of a share: ${xL(L.map(z => chT(z)))} = ${cntF(T, N)}.` },
    [chF(p, "f", [[sumQ(L), "That adds. Take a share of the people who are left each time."], [rMul(L[0], L[1]), "That is only the first two."], same ? [rat(a.n, a.d * 3), "Multiply the chance by itself three times. Don’t share it into three."] : 0, [rat(T, a.d * 3), "Multiply the bottoms too."]])], "@0@");
}
/* ---------- what went wrong? ---------- */
const SSM = {
  add:l => { const [a, b] = ch2(l === "sweet" ? "sweet" : "mild", (x, y) => rAdd(x, y).v <= 1.4), s = rAdd(a, b); return { q:`“I have two goes, and one doesn’t change the next. The chances are ${chT(a)} and ${chT(b)}. So the chance of both is ${NW(`${chT(a)} + ${chT(b)}`)} = ${chT(s)}.”`, L:[["Both is a share of a share, so multiply"], ["The fractions were added the wrong way", "The adding is right, but it doesn’t answer the question."], ["The second chance should be smaller", "One go doesn’t change the next."]], w:`${NW(`${chT(a)} × ${chT(b)}`)} = ${chT(rMul(a, b))}. Both has to be less likely than either one alone.${s.v > 1 ? " A chance can’t be more than 1." : ""}`, o:modI("hoop", a, b, { after:true, land:"chances" }) }; },
  order:l => { const a = rat(...pick([[2, 5], [3, 5], [4, 5], [1, 4]])), x = rMul(a, nQ(a)); return { q:`“Each shot goes in with a chance of ${chT(a)}. Exactly one goes in: ${NW(`${chT(a)} × ${chT(nQ(a))}`)} = ${chT(x)}.”`, L:[["It can also be out, then in"], ["It should be ${a}".replace("${a}", `${chT(a)} + ${chT(nQ(a))}`), "That is 1: a shot goes in, or it doesn’t."], ["The second chance should change", "One shot doesn’t change the next."]], w:`In then out is ${chT(x)}, and out then in is ${chT(x)} too. Put the two groups together: ${chT(rAdd(x, x))}.`, o:modI("hoop", a, a, { after:true, land:"rest" }) }; },
  back:l => { const [r, b] = bagRB("mild"), n = r + b; return { q:`“A bag has ${bagW(r, b)} counters. I take two and keep them. Two reds: ${NW(`${FR(r, n)} × ${FR(r, n)}`)}.”`, L:[["After a red is kept, there are fewer reds and fewer counters"], ["Two reds is on two branches", "It is on one branch: red, then red."], ["It should be added", "One then another is a share of a share, so multiply."]], w:`The second chance is ${FR(r - 1, n - 1)}: one red is in your hand. So ${NW(`${FR(r, n)} × ${FR(r - 1, n - 1)}`)} = ${cntF(r * (r - 1), n * (n - 1))}.`, o:modK(r, b, "rr", { after:true, land:"chances" }) }; },
  top:l => { const [r, b] = bagRB("mild"), n = r + b; return { q:`“A jar has ${bagW(r, b)} lollies. I eat two. Two reds: ${NW(`${FR(r, n)} × ${FR(r, n - 1)}`)}.”`, L:[["There is one red fewer too"], [`The second bottom number should be ${n}`, "One lolly is gone, so there are fewer in the jar."], ["The first fraction should change", "Nothing has gone before the first one."]], w:`After a red is eaten, there ${r === 2 ? "is 1 red" : `are ${r - 1} reds`} in ${n - 1} lollies. So ${NW(`${FR(r, n)} × ${FR(r - 1, n - 1)}`)} = ${cntF(r * (r - 1), n * (n - 1))}.`, o:modK(r, b, "rr", { after:true, land:"chances" }) }; },
  mult:l => { const [r, b] = bagRB("mild"), n = r + b, K = n * (n - 1), A = FR(r * (r - 1), K), B = FR(b * (b - 1), K); return { q:`“Two reds has a chance of ${A}, and two blues ${B}. So a matching pair is ${NW(`${A} × ${B}`)}.”`, L:[["Nobody can be on both branches, so add"], ["The two chances should be the same", "There are different numbers of red and blue."], ["Two blues isn’t a matching pair", "They are the same colour, so they match."]], w:`Two reds is one group of people, and two blues is another. Put them together: ${NW(`${A} + ${B}`)} = ${cntF(r * (r - 1) + b * (b - 1), K)}.`, o:modK(r, b, "pair", { after:true, land:"chances" }) }; }
};
const ssMis = misQ("ss-mis", SSM, { sweet:["add"], mild:["add", "order", "back"], medium:["back", "top", "mult", "order"], spicy:["top", "mult", "back"] });
/* ---------- make one ---------- */
function ssMake(level){
  const p = pick([rat(3, 10), rat(1, 6), rat(2, 5), rat(1, 4), rat(3, 8), rat(2, 15), rat(1, 10)]), ex = { "3/10":[[3, 5], [1, 2]], "1/6":[[1, 2], [1, 3]], "2/5":[[4, 5], [1, 2]], "1/4":[[1, 2], [1, 2]], "3/8":[[3, 4], [1, 2]], "2/15":[[2, 5], [1, 3]], "1/10":[[1, 5], [1, 2]] }[`${p.n}/${p.d}`];
  return MAKEQ({ cat:"ss-make", key:"make", q:`Make a stall with two goes. The chance that <b>both</b> come off has to be exactly ${chT(p)}, and neither go can be certain. What could the two chances be?`, calc:false, why:() => `One way is ${NW(`${FR(...ex[0])} × ${FR(...ex[1])}`)} = ${chT(p)}. There are many others: choose the first, then divide.` },
    [Fq(rat(...ex[0]), { noW:true, al:"The first chance" }), Fq(rat(...ex[1]), { noW:true, al:"The second chance" })], `<span class="uw">first go</span> @0@ <span class="uw">second go</span> @1@`, ([x, y]) => { if(x.x >= 1 || y.x >= 1) return x.x > 1 || y.x > 1 ? "A chance can’t be more than 1." : { nudge:"A chance of 1 is certain. Choose two that aren’t." }; if(x.x <= 0 || y.x <= 0) return "Then nobody would win."; return Math.abs(x.x * y.x - p.v) < 1e-9 || `Yours multiply to ${chT(rat(Math.round(x.fn * y.fn), Math.round(x.fd * y.fd)))}.`; });
}
function ssFind(level){
  const Z = [[4, 6, 2], [6, 4, 1], [5, 5, 0], [3, 7, 0], [6, 9, 0], [4, 2, 0], [3, 1, 0], [6, 3, 0], [7, 3, 0]], [r, b] = pick(Z), n = r + b, p = rat(r * (r - 1), n * (n - 1));
  return NUMQ({ cat:"ss-back", key:"find", q:`A bag has ${n} counters. Some are red and the rest are blue. You take two and keep them. The chance of <b>two reds</b> is ${chT(p)}. How many counters are red?`, calc:false, ...(crowdK(r, b) ? drQ({ tab:2, r, b, C:crowdK(r, b)[0], D:crowdK(r, b)[1], tg:"rr", cx:"bag", find:1 }, { after:true, only:["rule", "which", "first", "second", "other", "square"], land:"which" }) : {}), why:() => `There are ${NW(`${n} × ${n - 1}`)} = ${n * (n - 1)} outcomes, and ${chT(p)} of them is ${r * (r - 1)}. Which number times the one below it is ${r * (r - 1)}? ${NW(`${r} × ${r - 1}`)}. So ${r} are red.` },
    [Fn(r, { al:"How many reds" }, [[r - 1, `${r - 1} × ${r - 2} = ${(r - 1) * (r - 2)}. You need ${r * (r - 1)}.`], [r + 1, `${r + 1} × ${r} = ${(r + 1) * r}. You need ${r * (r - 1)}.`], [p.v * n, "That uses the chance as if it were for one counter."], [b, "That is the number of blues."]])], "@0@ red");
}
/* ---------- kept or put back: which is better? ---------- */
function ssCmp(level){
  const [r, b] = bagRB("medium"), n = r + b, w = pick(["rr", "one"]), a = w === "rr" ? rat(r * r, n * n) : rat(2 * r * b, n * n), z = w === "rr" ? rat(r * (r - 1), n * (n - 1)) : rat(2 * r * b, n * (n - 1)), W = w === "rr" ? "two reds" : "one of each colour", A = a.v > z.v ? 0 : 1;
  return FORMQ({ cat:"ss-kept", key:"cmp" + w, q:`A bag has ${bagW(r, b)} counters. You take two, and you want <b>${W}</b>. Is it better to put the first one back, or to keep it?`, pic:level === "medium" ? bagQ([[r], [b]]) : "", ...modK(r, b, w, { after:true, land:"chances" }), why:() => `Put back: ${cntF(w === "rr" ? r * r : 2 * r * b, n * n)}, about ${abP(a.v)}. Kept: ${cntF(w === "rr" ? r * (r - 1) : 2 * r * b, n * (n - 1))}, about ${abP(z.v)}.` },
    [rowOrd("It is better to", [["put it back", null], ["keep it", null]].map(x => [x[0], w === "rr" ? "Think about how many reds are left for the second go." : "Think about how many of the other colour are left, out of how many."]), A), rowPick("Because", w === "rr" ? [["keeping a red leaves fewer reds"], ["keeping a red leaves fewer blues", "The blues are all still there."], ["it makes no difference to the bag", "One counter is missing from the bag when you keep it."]] : [["keeping one takes away a counter of the colour you don’t need next"], ["keeping one takes away a counter of the colour you need next", "After a red you need a blue. Which one is in your hand?"], ["there are more counters in the bag", "Keeping one leaves fewer."]])]);
}
const SSA = [
  ["The chance that both of two events happen is more than the chance of either one.", "n", "A share of a share is never more than the first share."], ["For two independent events, the chance of both is the two chances multiplied.", "a", "It is a share of a share."], ["The chances on two branches that start at the same place add to 1.", "a", "Everyone on that branch goes one way or the other."], ["When the first counter is kept, the second chance is smaller.", "s", "After a red, red is less likely, but blue is more likely."], ["Exactly one of two is more likely than both.", "s", "It depends on the chances. At 9 in 10, both is more likely."], ["When a counter is put back, the second chance is the same as the first.", "a", "The bag is the same again."], ["If the chance of both is 0.25, each chance is 0.5.", "s", "They could also be 0.25 and 1, or 0.4 and 0.625."], ["You add the chances of the ends of a tree that you want.", "a", "Nobody can be at two ends, so put the groups together."], ["A bag has some red counters. If the first is red and is kept, the next is more likely to be red.", "n", "There is one red fewer."], ["Two goes at 50% each make it certain that one of them comes off.", "n", "A quarter of the people miss both."]
];
const ssAsn = level => asnQ({ cat:"ss-mis", key:"asn", q:"Is each one always true, sometimes true or never true?", nudge:"Try some chances of your own, like 1/2 and 9/10." }, SSA, 3);
/* =====================================================================
   AT LEAST ONE (al) — the people with none are in one pile, so find that
   pile and take it from 1. Adding the chances counts some people twice.
   ===================================================================== */
const winN = n => `${wordN(n)} win${n === 1 ? "" : "s"}`, chooseN = (n, k) => { let r = 1; for(let i = 0; i < k; i++) r = r * (n - i) / (i + 1); return Math.round(r); };
/* the chance of exactly k wins in g goes, each with a chance of p */
const binQ = (g, k, p) => { const a = rMul(powQ(p, k), powQ(nQ(p), g - k)); return rat(a.n * chooseN(g, k), a.d); }, sumB = (g, S, p) => S.reduce((a, k) => rAdd(a, binQ(g, k, p)), rat(0, 1));
/* what a phrase means: which numbers of wins */
const phrQ = (id, g) => { const t = id.slice(0, 2), k = +id.slice(2), all = upTo(g + 1), T = { al:[v => v >= k, `at least ${winN(k)}`], am:[v => v <= k, `at most ${winN(k)}`], ex:[v => v === k, k ? `exactly ${winN(k)}` : "no wins"], mt:[v => v > k, `more than ${winN(k)}`], ft:[v => v < k, `fewer than ${winN(k)}`], nm:[v => v <= k, `no more than ${winN(k)}`], nf:[v => v >= k, `no fewer than ${winN(k)}`], na:[v => v < g, "not a win every time"] }[t]; return { set:all.filter(T[0]), w:T[1], who:t === "na" ? "Who did <b>not</b> win every time?" : `Who has <b>${T[1]}</b>?`, bit:t === "al" || t === "nf" ? `${cap(wordN(k))} and every bigger number count.` : t === "am" || t === "nm" ? `${cap(wordN(k))} counts, and every smaller number, right down to 0.` : t === "ex" ? "Only that number counts." : t === "mt" ? `${cap(wordN(k))} itself doesn’t count.` : t === "ft" ? `${cap(wordN(k))} itself doesn’t count.` : "Only a win every time is left out." }; };
const STALL = [["the ring toss", "goes"], ["the lucky dip", "goes"], ["the hoop stall", "shots"], ["the prize wheel", "spins"], ["the bottle stall", "throws"]], stl = () => pick(STALL);
const manyW = (g, u) => `${wordN(g)} ${u}`, al1Q = (ps, o, rv) => { const D = ps.reduce((a, p) => a * p.d, 1), N = { 25:100, 9:81, 16:64, 4:100, 100:100, 36:72, 125:125, 64:64, 27:81, 8:80 }[D] || (D <= 60 ? D * Math.max(1, Math.floor(100 / D)) : D <= 125 ? D : 0); return N && ps.length < 4 ? alQ({ tab:1, bag:null, ps:ps.map(p => [p.n, p.d]), N, sq:{ 81:9, 64:8, 72:12 }[N] || 10, rv:rv || [ps[0].n, ps[0].d], find:0 }, o) : {}; };

/* ---------- which numbers does it mean? ---------- */
const PHL = { sweet:["al1", "al2", "ex1", "am1"], mild:["am2", "mt1", "nm1", "al2", "ft2"], medium:["nf2", "ft3", "nm2", "na", "am1"], spicy:["nf2", "ft3", "nm2", "na", "mt1"] };
function alPhr(level){
  const g = lowL(level) ? 3 : 4, f = phrQ(pick(PHL[level]), g), S = new Set(f.set), [n, u] = stl();
  return SORTQ({ cat:"al-word", key:"phr" + f.w, q:`People have ${wordN(g)} ${u} at ${n}. ${f.who}`, keep:true, nudge:"Say it out loud with each number in turn.", why:() => `${cap(f.w)} means ${listOr(f.set.map(String))}. ${f.bit}` }, upTo(g + 1).map(k => [`Someone with ${k === 1 ? "1 win" : `${k} wins`}`, S.has(k) ? "y" : "n"]), [["y", "Yes"], ["n", "No"]]);
}
/* ---------- tap the ends ---------- */
function alTap(level){
  const m = level === "sweet" ? 2 : 3, L = 1 << m, k = pick(["hoop", "bin", "ring"]), c = INDC[k], W = upTo(L).map(i => upTo(m).map(j => (i >> (m - 1 - j)) & 1 ? 0 : 1)), H = W.map(z => z.reduce((a, b) => a + b, 0));
  const Z = m === 2 ? [["at least one", h => h >= 1], ["at most one", h => h <= 1], ["exactly one", h => h === 1]] : [["at least two", h => h >= 2], ["at most one", h => h <= 1], ["at least one", h => h >= 1], ["fewer than three", h => h < 3], ["exactly two", h => h === 2]], [w, f] = pick(Z), sol = upTo(L).filter(i => f(H[i]));
  return PKQ({ cat:"al-word", key:"tap" + w, q:`${c[m === 2 ? "two" : "thr"](nmI())} Tap every end of the tree with <b>${w} ${c.y}</b>.`, why:() => `Follow each path. How many are ${c.y}? ${cap(w)} means ${listOr([...new Set(sol.map(i => H[i]))].sort().map(String))}, so ${sol.length} of the ${L} ends count.` }, { G:treePk({ br:upTo(m).map(() => 2), node:NDI(c), ends:W.map(z => z.map(v => v ? c.y : c.x).join(", ")), endW:m === 3 ? 122 : 100, gap:m === 3 ? 40 : 56, W:m === 3 ? 470 : 400, pw:m === 3 ? 42 : 48 }), sol, chk:onlyC(sol, ["end", "ends"], "", w.startsWith("at least") ? "All of them counts too." : /^at most|^fewer/.test(w) ? "None at all counts too." : "They can come in any order."), what:["end", "ends"] });
}
/* ---------- the opposite ---------- */
const OPPZ = {
  sweet:[["at least one head", "no heads", ["at most one head", "One head is in both of those."], ["exactly one head", "That is part of it, not the opposite."], ["all heads", "All heads has at least one head."]], ["no rain all weekend", "rain on at least one day", ["rain on both days", "It could rain on just one of the days."], ["rain on exactly one day", "It could rain on both days."], ["no rain on Sunday", "That can be true at the same time."]], ["at least one win", "no wins", ["exactly one win", "That is part of it, not the opposite."], ["at least one loss", "You can have a win and a loss."], ["a win every time", "That has at least one win."]]],
  mild:[["both go in", "at least one misses", ["both miss", "What if just one goes in?"], ["exactly one goes in", "What if neither goes in?"], ["the first one misses", "What if only the second one misses?"]], ["at least one 6 in four rolls", "no 6s in four rolls", ["exactly one 6 in four rolls", "That is part of it, not the opposite."], ["four 6s in four rolls", "That has at least one 6."], ["at most one 6 in four rolls", "One 6 is in both of those."]], ["every light is green", "at least one light is red", ["every light is red", "Some could be green and some red."], ["exactly one light is red", "There could be more than one."], ["no light is red", "That says the same thing."]]],
  medium:[["at least two wins in five goes", "at most one win in five goes", ["at most two wins in five goes", "Two wins is in both of those."], ["exactly one win in five goes", "What about no wins at all?"], ["no wins in five goes", "What about exactly one win?"]], ["not all three are the same colour", "all three are the same colour", ["all three are different colours", "Two could match and one not."], ["at least two are the same colour", "That can be true at the same time."], ["exactly two are the same colour", "That is part of it, not the opposite."]], ["at most one seed fails", "at least two seeds fail", ["no seed fails", "That is part of it, not the opposite."], ["at least one seed fails", "One failing is in both of those."], ["exactly two seeds fail", "There could be more than two."]]],
  spicy:[["at least two wins in five goes", "at most one win in five goes", ["at most two wins in five goes", "Two wins is in both of those."], ["exactly one win in five goes", "What about no wins at all?"], ["no wins in five goes", "What about exactly one win?"]], ["more than two wins in six goes", "fewer than three wins in six goes", ["fewer than two wins in six goes", "What about exactly two?"], ["at least two wins in six goes", "Three wins is in both of those."], ["exactly two wins in six goes", "What about one win, or none?"]]]
};
function alOpp(level){ const [a, b, ...L] = pick(OPPZ[level]); return CH({ cat:"al-word", key:"opp" + a.slice(0, 14), q:`What is the opposite of “<b>${a}</b>”?`, why:() => `Exactly one of the two has to be true, whatever happens: ${a}, or ${b}. So the two chances add to 1.` }, [[cap(b)]].concat(shuffle(L).map(z => [cap(z[0]), z[1]])), 4); }
/* ---------- who is left? ---------- */
function alLeft(level){
  const Z = { sweet:[[1, 5, 100, 2], [1, 4, 64, 2], [1, 2, 80, 3], [1, 10, 100, 2], [1, 3, 81, 2], [2, 5, 100, 2]], mild:[[1, 5, 125, 3], [1, 4, 64, 3], [1, 3, 81, 3], [2, 5, 125, 3], [1, 2, 80, 4]], medium:[[1, 5, 625, 4], [1, 3, 81, 4], [2, 5, 625, 3], [1, 10, 1000, 3]] }, [a, d, N, g] = pick(Z[level] || Z.medium), [n, u] = stl(), L = [N]; upTo(g).forEach(i => L.push(L[i] - L[i] * a / d)); if(!L.every(isInt)) return null; const win = N - L[g], ask = level === "sweet" ? half() : false, p = rat(a, d);
  return NUMQ({ cat:"al-left", key:"left" + ask, q:`${N} people each have ${wordN(g)} ${u} at ${n}. Each go wins with a chance of ${chT(p)}. How many do you expect to win <b>${ask ? "at least once" : "nothing at all"}</b>?`, pic:level === "sweet" ? crowdQ([[win > 0 ? L[0] - L[1] : 0, FG.on(0), "win on go 1"], [L[1], FG.off, "no win yet"]], { p:L[0] > 90 ? 13 : 15 }) : "", ...(g < 4 && N <= 128 ? al1Q(upTo(g).map(() => p), { start:"first", stop:"first", land:g > 2 ? "third" : "second" }) : {}), calc:!lowL(level), why:() => `${chT(nQ(p))} of the people who are left miss each time: ${NW(L.join(" → "))}. ${ask ? `So ${win} of them win at least once.` : `So ${L[g]} have no win.`}` },
    [Fn(ask ? win : L[g], { al:"How many people" }, [[N - N * a / d * g, `The second go is only for the people who are left. Take ${chT(p)} of ${L[1]}, not of ${N}.`], [ask ? N * a / d * g : N * a / d * g, ask ? `Someone who has won already isn’t a new winner. Take ${chT(p)} of the people who are left.` : "That adds the winners. Some people win more than once."], [ask ? L[g] : win, ask ? "Those are the people with no win." : "Those are the people with at least one win."], [L[g - 1], "There is one more go."], [L[1], "That is after one go."]])], "@0@ people");
}
/* ---------- the chance of at least one ---------- */
const PWS = { sweet:[[1, 2, 2], [1, 3, 2], [1, 4, 2], [1, 5, 2], [1, 2, 3]], mild:[[1, 3, 3], [1, 4, 3], [1, 5, 3], [2, 5, 2], [2, 3, 2], [1, 6, 2], [3, 10, 2], [1, 2, 4]], medium:[[1, 6, 4], [1, 5, 4], [1, 3, 5], [1, 10, 5], [3, 10, 3], [1, 4, 5], [2, 5, 4]] };
function alCh(level){
  const med = !lowL(level), [a, d, g] = pick(PWS[level] || PWS.medium), p = rat(a, d), m = nQ(p), no = powQ(m, g), yes = nQ(no), [n, u] = stl(), as = med ? "p" : "f", add = p.v * g;
  return NUMQ({ cat:"al-ch", key:"ch" + g, q:`Each go at ${n} wins with a chance of ${chT(p)}. You have ${wordN(g)} ${u}. What is the chance of <b>at least one win</b>?${med ? " Give a percentage to 1 decimal place." : ""}`, pic:level === "sweet" && g === 2 ? treeQ({ br:[2, 2], node:(k, i) => i % 2 ? ["no", KGRY] : ["win", KS[k]], ch:[[chN(p), chN(m)], [chN(p), chN(m), chN(p), chN(m)]], hot:[0, 1, 2], W:340, endW:20, gap:52 }) : "", ...al1Q(upTo(g).map(() => p), { start:"first", stop:"second", land:"won" }), calc:med, why:() => `No win: ${xL(upTo(g).map(() => chT(m)))} = ${med ? `${vs(rd(no.v, 4), 4)}` : chT(no)}. At least one is everyone else: 1 − ${med ? vs(rd(no.v, 4), 4) : chT(no)} ${med ? `= ${vs(rd(yes.v, 4), 4)}, which is ${abD(yes.v)}` : `= ${chT(yes)}`}.` },
    [chF(yes, as, [[add, add >= 1 ? "Adding makes it certain, or more. Some people win twice, so adding counts them twice." : "Adding counts the people who win twice, two times. Find the ones with no win."], [no, "That is the chance of no win. At least one is the opposite."], [powQ(p, g), "That is a win every time."], [binQ(g, 1, p), "That is exactly one win. More than one counts too."], [m, "That is a miss on one go."], [p, "That is a win on one go."]], med ? { dp:1 } : {})], "@0@");
}
/* ---------- three or four coins ---------- */
function alCoin(level){
  const Z = [["coins are flipped", "at least one head", 2, 1, "no heads", "heads"], ["dice are rolled", "at least one 6", 6, 1, "no 6s", "6s"], ["dice are rolled", "at least one even number", 2, 1, "no even numbers", "even numbers"], ["dice are rolled", "at least one number more than 4", 3, 1, "no 5s or 6s", "5s and 6s"]], [w, ev, d, a, no] = pick(level === "sweet" ? [Z[0], Z[2]] : Z), g = d === 6 ? 2 : d === 3 ? pick([2, 3]) : level === "sweet" ? pick([2, 3]) : pick([3, 4]), p = rat(a, d), q0 = powQ(nQ(p), g), y = nQ(q0);
  return NUMQ({ cat:"al-ch", key:"coin" + ev, q:`${cap(wordN(g))} ${w}. What is the chance of <b>${ev}</b>?`, calc:false, why:() => `${cap(no)}: ${xL(upTo(g).map(() => chT(nQ(p))))} = ${chT(q0)}. So ${ev} has a chance of 1 − ${chT(q0)} = ${chT(y)}.` },
    [chF(y, "f", [[p.v * g, "Adding counts some outcomes twice."], [q0, `That is the chance of ${no}.`], [powQ(p, g), "That is every one of them."], [binQ(g, 1, p), "That is exactly one. More than one counts too."], [p, "That is for one of them."]])], "@0@");
}
/* ---------- what went wrong? ---------- */
const ALM = {
  add:l => { const [a, d, g] = pick([[1, 2, 2], [1, 5, 3], [1, 4, 3], [1, 3, 2], [3, 10, 3]]), p = rat(a, d), s = rat(a * g, d), y = nQ(powQ(nQ(p), g)); return { q:`“Each go wins with a chance of ${chT(p)}. So ${wordN(g)} goes give me ${NW(`${g} × ${chT(p)}`)} = ${chT(s)}.”`, L:[["It counts people who win twice as two people"], ["The chance changes on each go", "Each go has the same chance."], [`It should be ${NW(upTo(g).map(() => chT(p)).join(" × "))}`, "That is a win every time."]], w:`No win: ${xL(upTo(g).map(() => chT(nQ(p))))} = ${chT(powQ(nQ(p), g))}. So at least one win has a chance of ${chT(y)}.${s.v >= 1 ? " Even now it isn’t certain." : ""}`, o:al1Q(upTo(g).map(() => p), { after:true, land:"why" }) }; },
  due:() => ({ q:"“The coin has landed on tails four times in a row, so heads is more likely now.”", L:[["The coin doesn’t know what happened before"], ["Tails is more likely, because it is on a run", "A run doesn’t change the coin."], ["You need five tails before heads is due", "It is never due. Each flip is new."]], w:`Every flip is half and half, whatever came before. Of all the people with four tails in a row, half get heads next.`, o:alQ({ tab:2, k:"coin", N:32, tg:.9, st:[32] }, { after:true, only:["due"] }) }),
  one:() => { const p = rat(...pick([[1, 4], [1, 5], [1, 3]])), g = 2, y = binQ(g, 1, p), r = nQ(powQ(nQ(p), 2)); return { q:`“At least one win in two goes: win then lose, or lose then win. That is ${NW(`${chT(rMul(p, nQ(p)))} + ${chT(rMul(p, nQ(p)))}`)} = ${chT(y)}.”`, L:[["Two wins is at least one win as well"], ["Lose then win is the same as win then lose", "They are different branches, so both count."], ["The chances should be multiplied", "Nobody can be on both branches, so adding them is right."]], w:`Add two wins as well: ${chT(powQ(p, 2))} more makes ${chT(r)}. It is quicker to take no wins from 1: ${NW(`1 − ${chT(powQ(nQ(p), 2))}`)}.`, o:al1Q([p, p], { after:true, land:"won" }) }; },
  opp:() => ({ q:"“The opposite of at least one 6 is at least one that isn’t a 6.”", L:[["The opposite is no 6s at all"], ["The opposite is exactly one 6", "Exactly one 6 has at least one 6."], ["There is no opposite", "Either there is a 6, or there isn’t."]], w:"With a 6 and a 2, both of those are true. An opposite can’t be true at the same time. At least one 6, or none: exactly one of those happens.", o:{} }),
  none:() => { const p = rat(...pick([[1, 6], [1, 5], [1, 4]])), g = 3; return { q:`“Each go wins with a chance of ${chT(p)}. No win in three goes: ${NW(`1 − ${chT(p)}`)} = ${chT(nQ(p))}.”`, L:[["That is for one go, not three"], [`It should be ${NW(`3 × ${chT(nQ(p))}`)}`, "That is more than 1. Miss, then miss again, then again: multiply."], [`It should be ${NW(`${chT(p)} × ${chT(p)} × ${chT(p)}`)}`, "That is three wins."]], w:`Miss, then miss again, then miss again: ${xL(upTo(g).map(() => chT(nQ(p))))} = ${chT(powQ(nQ(p), g))}.`, o:al1Q([p, p, p], { after:true, land:"third" }) }; }
};
const alMis = misQ("al-mis", ALM, { sweet:["add"], mild:["add", "none"], medium:["one", "none", "due", "opp"], spicy:["one", "opp", "none"] });
/* ---------- is it due? ---------- */
function alDue(level){
  const Z = [["A coin has landed on tails five times in a row.", "it lands on heads next", rat(1, 2), "coin"], ["A die has not shown a 6 in the last ten rolls.", "the next roll is a 6", rat(1, 6), "die"], ["A spinner has 4 equal parts, and one is green. It hasn’t stopped on green for eight spins.", "it stops on green next", rat(1, 4), "four"], ["A ten-sided die has not shown a 10 in the last twenty rolls.", "the next roll is a 10", rat(1, 10), "ten"]], [a, b, p, k] = pick(level === "sweet" ? Z.slice(0, 3) : Z);
  return MC({ cat:"al-due", key:"due" + k, q:`${a} What is the chance that <b>${b}</b>?`, opts:[`${chT(p)}`, `More than ${chT(p)}, because it is due`, `Less than ${chT(p)}, because of the run`].concat(level === "sweet" ? [] : ["You can’t tell"]), whys:[null, "It doesn’t keep count. Nothing about it has changed.", "The run doesn’t change it. Nothing about it is different."].concat(level === "sweet" ? [] : ["Nothing has changed, so you can."]), ...alQ({ tab:2, k, N:30, tg:.5, st:[30] }, { after:true, only:["due"] }), why:() => `It has no memory. The chance is ${chT(p)} every time, whatever happened before.` });
}
/* ---------- back-ups ---------- */
const BKU = [["You set two alarms.", "alarm", "rings", "at least one rings", "neither rings"], ["The stall has two lights.", "light", "works", "at least one works", "both fail"], ["Two friends each bring a tent, in case.", "friend", "remembers", "at least one tent turns up", "neither turns up"]];
function alBack(level){
  const [a, it, w, y, no] = pick(BKU), P = level === "sweet" ? pick([[80, 80], [90, 90], [70, 70], [50, 50]]) : level === "mild" ? pick([[90, 80], [80, 70], [90, 60], [60, 60]]) : pick([[95, 80], [85, 85], [92, 75], [75, 60]]), p = P.map(v => rat(v, 100)), n0 = rMul(nQ(p[0]), nQ(p[1])), r = nQ(n0);
  return NUMQ({ cat:"al-back", key:"back" + P[0], q:`${a} ${P[0] === P[1] ? `Each ${it} ${w} ${P[0]}% of the time` : `One ${it} ${w} ${P[0]}% of the time, and the other ${P[1]}%`}. ${NOCH} What is the chance that <b>${y}</b>?`, ...(it !== "friend" && P[0] % 10 === 0 && P[1] % 10 === 0 ? alQ({ tab:5, cx:it === "alarm" ? "alarm" : "lamp", ps:p.map(z => [z.n, z.d]), N:100, rv:[p[0].n, p[0].d], goal:0 }, { start:"first", stop:"second", land:"won" }) : {}), calc:!lowL(level), why:() => `${cap(no)}: ${NW(`${vs(nQ(p[0]).v)} × ${vs(nQ(p[1]).v)}`)} = ${vs(n0.v, 4)}, or ${pcT(n0)}. So ${y} ${pcT(r)} of the time.` },
    [chF(r, "p", [[rMul(p[0], p[1]), `That is both of them. Only one is needed.`], [n0, `That is the chance that ${no}.`], [rat(P[0] + P[1], 200), "That is halfway between. A back-up makes it better than either one."], [rAdd(p[0], p[1]), "A chance can’t be more than 100%."], [nQ(rat(200 - P[0] - P[1], 100)), "Both have to fail together. Multiply those two chances."]])], "@0@");
}
/* ---------- from a bag, and kept ---------- */
function alBag(level){
  const g = level === "spicy" ? 3 : 2, r = level === "mild" ? rnd(1, 3) : rnd(2, 4), b = rnd(3, level === "mild" ? 4 : 6), n = r + b, no = prodQ(upTo(g).map(i => rat(b - i, n - i))), y = nQ(no), pp = upTo(g).map(i => FR(b - i, n - i)), N = upTo(g).reduce((a, i) => a * (n - i), 1), K = upTo(g).reduce((a, i) => a * (b - i), 1); if(y.d > 130) return null;
  return NUMQ({ cat:"al-bag", key:"bag" + g, q:`A bag has ${bagW(r, b)} counters. You take ${wordN(g)}, and keep them. What is the chance of <b>at least one red</b>?`, pic:level === "mild" ? bagQ([[r], [b]]) : "", calc:false, why:() => `No reds: ${xL(pp)} = ${cntF(K, N)}. So at least one red has a chance of 1 − ${chT(no)} = ${chT(y)}.` },
    [chF(y, "f", [[no, "That is no reds. At least one red is the opposite."], [nQ(powQ(rat(b, n), g)), `That puts the counter back. There is one counter fewer each time.`], [rat(r * g, n), "Adding counts the draws with two reds twice."], r >= g ? [prodQ(upTo(g).map(i => rat(r - i, n - i))), "That is every one red."] : 0, g === 2 ? [rat(2 * r * b, n * (n - 1)), "That is exactly one red. Two reds counts too."] : 0, [rat(r, n), "That is for one counter."]])], "@0@");
}
/* ---------- one better go, or more goes? ---------- */
function alCmp(level){
  const Z = lowL(level) ? [[[1, 2], 1, [1, 5], 3], [[1, 2], 1, [1, 4], 2], [[3, 5], 1, [2, 5], 2], [[3, 4], 1, [1, 2], 2], [[2, 5], 1, [1, 5], 2], [[1, 2], 1, [1, 3], 2], [[7, 10], 1, [2, 5], 3]] : [[[1, 2], 2, [1, 4], 4], [[1, 2], 1, [1, 6], 4], [[3, 5], 1, [1, 5], 4], [[2, 5], 2, [1, 5], 5], [[3, 10], 2, [1, 6], 4], [[3, 4], 1, [3, 10], 4]], [pa, ga, pb, gb] = pick(Z), A = rat(...pa), B = rat(...pb), a = nQ(powQ(nQ(A), ga)), b = nQ(powQ(nQ(B), gb)), eq = Math.abs(a.v - b.v) < 1e-9, G = (n, p) => `${n === 1 ? "one go" : `${wordN(n)} goes`} at ${chT(p)}`, ok = eq ? 2 : a.v > b.v ? 0 : 1, low = lowL(level), as = low ? "f" : "p";
  return FORMQ({ cat:"al-cmp", key:"cmp" + ok, q:`You can have ${G(ga, A)}, or ${G(gb, B)}. Which gives the better chance of <b>at least one win</b>?${low ? "" : " Give percentages to 1 decimal place where you need to."}`, calc:!low, ...al1Q(upTo(gb).map(() => B), { after:true, land:"won" }, ga === 1 ? pa : null), why:() => `${cap(G(ga, A))}: ${ga === 1 ? low ? chT(a) : `${chT(a)}, or ${pcT(a)}` : `${NW(`1 − ${vs(rd(powQ(nQ(A), ga).v, 4), 4)}`)} ${eqP(a.v)}`}. ${cap(G(gb, B))}: ${low ? `${NW(`1 − ${chT(powQ(nQ(B), gb))}`)} = ${chT(b)}, about ${abP(b.v)}` : `${NW(`1 − ${vs(rd(powQ(nQ(B), gb).v, 4), 4)}`)} ${eqP(b.v)}`}.` },
    [rowCh(`At least one win in ${wordN(gb)} goes at ${chT(B)}`, b, as, [[B.v * gb, "That adds them. Find the chance of no win first."], [powQ(nQ(B), gb), "That is no win."], [powQ(B, gb), "That is a win every time."]], low ? {} : { dp:1 }), rowOrd("The better chance is", [[cap(G(ga, A)), "Work out both chances of at least one win."], [cap(G(gb, B)), "Work out both chances of at least one win."], ["They are the same", "Work out both chances of at least one win."]], ok)]);
}
/* ---------- how many goes? ---------- */
function alFew(level){
  const [p, w] = pick([[rat(1, 6), "a 6 when you roll a die"], [rat(1, 2), "a head when you flip a coin"], [rat(1, 5), "a win on a wheel that wins 1 time in 5"], [rat(1, 4), "green on a spinner with 4 equal parts, one of them green"], [rat(1, 10), "a 10 when you roll a ten-sided die"], [rat(3, 10), "a win at a stall that 3 people in 10 win"]]), t = pick(level === "spicy" ? [80, 90, 95, 99] : [50, 75, 80, 90]), m = 1 - p.v; let n = 1; while(1 - Math.pow(m, n) < t / 100 - 1e-12) n++; if(n < 3 || n > 30 || Math.abs(1 - Math.pow(m, n - 1) - t / 100) < .004) return null;
  const mW = isInt(m * 1000) || isInt(r6(m * 1000)) ? vs(r6(m), 3) : `(${p.d - p.n} ÷ ${p.d})`, k = { "1/2":"coin", "1/6":"die", "1/4":"four", "1/10":"ten" }[`${p.n}/${p.d}`], st = n * 1;
  return NUMQ({ cat:"al-few", key:"few" + t, q:`You want ${w}. What is the smallest number of goes that gives you <b>at least ${t === 80 ? "an" : "a"} ${t}% chance</b> of one?`, calc:true, ...(k && n * 1 <= 32 && [50, 75, 90, 95].includes(t) ? alQ({ tab:2, k, N:Math.max(28, st), tg:t / 100, st:[Math.max(28, st)] }, { after:true, only:["expect", "half", "sure"], land:"half" }) : {}), why:() => `${n - 1} goes: ${NW(`1 − ${mW}<sup>${n - 1}</sup>`)} ≈ ${abD(1 - Math.pow(m, n - 1))}, which isn’t enough. ${n} goes: ${NW(`1 − ${mW}<sup>${n}</sup>`)} ≈ ${abD(1 - Math.pow(m, n))}.` },
    [Fn(n, { al:"How many goes" }, [[Math.ceil(t / 100 / p.v - 1e-9), `That comes from adding. ${Math.ceil(t / 100 / p.v - 1e-9)} goes give about ${abP(1 - Math.pow(m, Math.ceil(t / 100 / p.v - 1e-9)))}.`], [n - 1, `Nearly: ${n - 1} goes give about ${abP(1 - Math.pow(m, n - 1))}, which is just under.`], [n + 1, `That works, but ${n} is enough.`], [Math.round(1 / p.v), `${Math.round(1 / p.v)} goes give about ${abP(1 - Math.pow(m, Math.round(1 / p.v)))}.`]])], "@0@ goes");
}
/* ---------- at least two of three ---------- */
function alTwo(level){
  const p = rat(...pick(level === "spicy" ? [[2, 5], [3, 4], [1, 4], [3, 5], [1, 5], [3, 10]] : [[1, 2], [2, 3], [1, 3], [3, 5], [2, 5]])), k = pick(["hoop", "bin", "ring"]), c = INDC[k], x = binQ(3, 2, p), z = powQ(p, 3), r = rAdd(x, z), one = rMul(powQ(p, 2), nQ(p));
  return NUMQ({ cat:"al-two", key:"two", q:`${c.thr(nmI())} ${c.each(chT(p))}, and one doesn’t change the next. What is the chance that <b>at least two</b> are ${c.y}?`, calc:false, why:() => `All three: ${chT(z)}. Exactly two can happen in 3 orders, each with a chance of ${xL([chT(p), chT(p), chT(nQ(p))])} = ${chT(one)}, so ${NW(`3 × ${chT(one)}`)} = ${chT(x)}. Together that is ${chT(r)}.` },
    [chF(r, "f", [[x, "That is exactly two. All three is at least two as well."], [rAdd(one, z), `Exactly two can happen in 3 different orders. The ${c.it} that misses can be the first, second or third.`], [powQ(p, 2), "That is the first two. The third one matters too."], [z, "That is all three."], [nQ(r), "That is the opposite: fewer than two."], [nQ(powQ(nQ(p), 3)), "That is at least one."]])], "@0@");
}
/* ---------- find the chance of one go ---------- */
function alFind(level){
  const [a, d, g] = pick(level === "medium" ? [[2, 5, 2], [1, 5, 2], [3, 10, 2], [1, 10, 2], [1, 2, 3], [2, 5, 2]] : [[1, 5, 3], [2, 5, 3], [1, 4, 3], [1, 3, 3], [3, 10, 2], [1, 10, 3], [2, 3, 3]]), p = rat(a, d), no = powQ(nQ(p), g), y = nQ(no), as = d % 3 && d !== 4 ? "d" : "f", ask = level === "spicy";
  return NUMQ({ cat:"al-find", key:"find" + g, q:`Every go at a stall has the same chance of a win, whatever happened before. The chance of <b>${ask ? "at least one win" : "no win"}</b> in ${wordN(g)} goes is ${chT(ask ? y : no, as)}. What is the chance of a win on one go?`, calc:true, ...(g === 3 ? { ...al1Q([p, p, p], { after:true, land:"won" }) } : {}), why:() => `${ask ? `No win has a chance of 1 − ${chT(y, as)} = ${chT(no, as)}. ` : ""}What number, times itself${g === 3 ? " and itself again" : ""}, is ${chT(no, as)}? ${chT(nQ(p), as)}. So a miss is ${chT(nQ(p), as)}, and a win is ${chT(p, as)}.` },
    [chF(p, as, [[nQ(p), "That is the chance of a miss on one go."], [nQ(no).v / g, g === 2 ? "Halving undoes adding. The chances were multiplied, so take a square root." : "Sharing by 3 undoes adding. The chances were multiplied, so take a cube root."], [ask ? Math.pow(y.v, 1 / g) : 1 - Math.sqrt(y.v), ask ? "That is for a win every time. Find the chance of no win first." : "Start with the chance of no win."], [no.v / g, "The chances were multiplied, so undo it with a root."]])], "@0@");
}
/* ---------- 1 − , or directly? ---------- */
function alWay(level){
  const A = [["At least one 6 in five rolls", "o"], ["At least one win in four goes", "o"], ["At least one red in three draws", "o"], ["Not all of the ten seeds grow", "o"], ["At most five heads in six flips", "o"], ["Fewer than four wins in four goes", "o"]], B = [["No 6s in five rolls", "d"], ["A win on every one of four goes", "d"], ["All ten seeds grow", "d"], ["Heads on every one of six flips", "d"], ["No reds in three draws", "d"]], L = shuffle(A).slice(0, 2).concat(shuffle(B).slice(0, 2));
  return SORTQ({ cat:"al-word", key:"way", q:"Which is quicker each time: find it straight away, or find the opposite and take it from 1?", nudge:"How many different ways can it happen? How many ways can the opposite happen?", why:() => `Look for the one with a single way to happen. ${L.filter(z => z[1] === "o").map((z, i) => i ? z[0].charAt(0).toLowerCase() + z[0].slice(1) : z[0]).join(", and ")}: the opposite of each has just one way.` }, L, [["d", "Straight away"], ["o", "1 − the opposite"]]);
}
/* ---------- spend it well ---------- */
function alPlan(level){
  const [A, B, m, t] = pick([[[4, [1, 2]], [1, [1, 5]], 10, 80], [[3, [2, 5]], [2, [3, 10]], 10, 80], [[5, [3, 5]], [1, [1, 10]], 12, 85], [[3, [1, 2]], [2, [1, 4]], 10, 85], [[4, [3, 5]], [2, [3, 10]], 10, 85]]), pa = rat(...A[1]), pb = rat(...B[1]), ch = (x, y) => 1 - Math.pow(1 - pa.v, x) * Math.pow(1 - pb.v, y), all = []; for(let x = 0; x * A[0] <= m; x++) for(let y = 0; x * A[0] + y * B[0] <= m; y++) all.push([x, y, ch(x, y)]); all.sort((a, b) => b[2] - a[2]); const ok = all.filter(z => z[2] >= t / 100 - 1e-9); if(!ok.length || ok.length > all.length * .5) return null; const b = ok.find(z => z[0] && z[1]) || all[0];
  return MAKEQ({ cat:"al-make", key:"plan", q:`You have $${m}. A go at the hoops costs $${A[0]} and wins with a chance of ${chT(pa)}. A go at the rings costs $${B[0]} and wins with a chance of ${chT(pb)}. Plan your goes so that the chance of <b>at least one win</b> is ${t}% or more.`, calc:true, why:() => `One plan is ${b[0]} at the hoops and ${b[1]} at the rings. That costs $${b[0] * A[0] + b[1] * B[0]}, and ${NW(`1 − ${vs(nQ(pa).v)}<sup>${b[0]}</sup> × ${vs(nQ(pb).v)}<sup>${b[1]}</sup>`)} ≈ ${abP(b[2])}.` },
    [Fn(b[0], { al:"Goes at the hoops" }), Fn(b[1], { al:"Goes at the rings" })], "@0@ at the hoops and @1@ at the rings", ([x, y]) => { x = x.x; y = y.x; if(!isInt(x) || !isInt(y) || x < 0 || y < 0) return { nudge:"Use whole numbers of goes. 0 is allowed." }; const c = x * A[0] + y * B[0]; if(c > m) return `That costs $${c}, and you have $${m}.`; const v = ch(x, y); return v >= t / 100 - 1e-9 || `That gives a chance of about ${abP(v)}.`; });
}
/* ---------- three different chances ---------- */
function alDiff(level){
  const L = shuffle(pick([[[1, 2], [1, 3], [1, 4]], [[1, 2], [2, 5], [1, 3]], [[1, 5], [1, 4], [1, 3]], [[3, 4], [1, 2], [2, 3]], [[1, 2], [3, 5], [1, 4]]])).map(z => rat(...z)), no = prodQ(L.map(nQ)), y = nQ(no);
  return NUMQ({ cat:"al-ch", key:"diff", q:`You have one go at each of three stalls. The chances of a win are ${chT(L[0])}, ${chT(L[1])} and ${chT(L[2])}. One doesn’t change the next. What is the chance that you win <b>at least once</b>?`, calc:false, ...al1Q(L, { after:true, land:"won" }), why:() => `No win at all: ${xL(L.map(z => chT(nQ(z))))} = ${chT(no)}. So at least one has a chance of ${chT(y)}.` },
    [chF(y, "f", [[sumQ(L), "Adding counts the people who win twice, two times. Find the chance of no win."], [no, "That is no win at all."], [prodQ(L), "That is a win every time."], [nQ(prodQ(L)), "That is not winning every time."]])], "@0@");
}
const ALA = [
  ["At least one is the opposite of none.", "a", "One of the two always happens, and never both."], ["If each go wins 1 time in 4, more goes give a better chance of at least one win.", "a", "Each extra go wins for some of the people who are left."], ["Ten goes at a chance of 1 in 10 make a win certain.", "n", "It is about 65%. Some people miss every time."], ["At most one win is the opposite of at least one win.", "n", "One win is in both of them."], ["Two goes double the chance of at least one win.", "n", "People who win twice were counted once already, so it is always a bit less than double."], ["Three goes at a small chance are better than one go at a big one.", "s", "It depends on the chances."], ["At least two wins is more likely than at least one win.", "n", "Everyone with two wins has at least one."], ["At least one win is more likely than no wins.", "s", "It depends on the chance and the number of goes."], ["If a fair coin has just landed on tails, heads is more likely next.", "n", "It has no memory."], ["The chance of at least one win is 1 take away the chance of no win.", "a", "Everyone is in one pile or the other."], ["In three goes, exactly one win is less likely than at least one win.", "a", "At least one has the people with more wins as well."], ["A separate back-up that works half of the time makes the lights fail half as often.", "a", "Half of the time when the first fails, the second fails too."]
];
const alAsn = level => asnQ({ cat:"al-mis", key:"asn", q:"Is each one always true, sometimes true or never true?", nudge:"Try it with some chances of your own." }, ALA, 3);
/* ---------- the chance of none, and of all: the quick ones ---------- */
function alNone(level){
  const p = rat(...pick([[1, 2], [2, 3], [3, 4], [4, 5], [2, 5], [3, 5]])), c = INDC[pick(["hoop", "bin", "ring", "seed"])];
  return FORMQ({ cat:"al-ch", key:"none", q:`${c.two(nmI())} ${c.each(chT(p))}, and one doesn’t change the next.`, calc:false, ...al1Q([p, p], { start:"first", stop:"second", land:"won" }), why:() => `${cap(c.none)}: ${NW(`${chT(nQ(p))} × ${chT(nQ(p))}`)} = ${chT(rMul(nQ(p), nQ(p)))}. Everyone else has at least one: 1 − ${chT(rMul(nQ(p), nQ(p)))} = ${chT(nQ(rMul(nQ(p), nQ(p))))}.` },
    [rowCh(`Chance that ${c.none}`, rMul(nQ(p), nQ(p)), "f", [[rMul(p, p), `That is the chance that ${c.both}.`], [nQ(p), `That is for one ${c.it}.`], [rAdd(nQ(p), nQ(p)), "Miss, then miss again: multiply."]]), rowCh(`Chance that ${c.any}`, nQ(rMul(nQ(p), nQ(p))), "f", [[rAdd(p, p), "Adding counts some people twice. Take the first answer from 1."], [rMul(p, p), `That is the chance that ${c.both}.`], [p, `That is for one ${c.it}.`], [rMul(nQ(p), nQ(p)), "That is the first answer again. This is the opposite."]])]);
}
/* =====================================================================
   MIXED (mx) — choose the way in, and chance with other parts of the
   course: area, money and algebra.
   ===================================================================== */
function mxWay(level){
  const Z = [["The chance that both of two shots go in", "m"], ["The chance of at least one 6 in four rolls", "o"], ["The chance that a total of two dice is 7", "g"], ["How many packets it takes to get a full set of 20 stickers", "s"], ["The chance of no wins in five goes", "m"], ["The chance that you pass at least one of three tests", "o"], ["The chance that the product of two dice is more than 20", "g"], ["The chance that a queue at the fair gets longer than 10 people", "s"], ["The chance that three counters, none put back, are all red", "m"], ["The chance that it rains at least once in a week", "o"]], G = k => shuffle(Z.filter(z => z[1] === k)), L = level === "sweet" ? [G("m")[0], G("g")[0], G("s")[0]] : [G("m")[0], G("o")[0], G("g")[0], G("s")[0]];
  return SORTQ({ cat:"mx-way", key:"way", q:"What is the best way to find each one?", nudge:"Can you list them all? Is there one path? Is it “at least one”? Is it too hard to work out?", why:() => "Few outcomes, all equally likely: draw a grid. One path along a tree: multiply. At least one: take none from 1. Too many ways to work out: simulate it." }, L.map(z => [z[0], z[1]]), level === "sweet" ? [["g", "Grid"], ["m", "Multiply"], ["s", "Simulate"]] : [["g", "Grid"], ["m", "Multiply"], ["o", "1 − none"], ["s", "Simulate"]]);
}
/* ---------- a target: the chance is a share of the area ---------- */
function mxArea(level){
  const g = lowL(level) ? 1 : 2, Z = [[[40, 50], [20, 20]], [[50, 50], [25, 20]], [[60, 40], [30, 20]], [[50, 40], [25, 24]], [[60, 50], [30, 40]], [[80, 50], [40, 30]], [[60, 60], [30, 20]], [[50, 30], [30, 20]]], [[W, H], [w, h]] = pick(Z), p = rat(w * h, W * H), r = g === 1 ? p : powQ(p, 2), u = Math.min(220 / W, 150 / H), S = `<rect x="62" y="10" width="${f1n(W * u)}" height="${f1n(H * u)}" fill="#fff" stroke="${COLF.line}" stroke-width="2.6"/><rect x="${f1n(62 + (W - w) * u * .55)}" y="${f1n(10 + (H - h) * u * .45)}" width="${f1n(w * u)}" height="${f1n(h * u)}" fill="${KOK[1]}" stroke="${KOK[0]}" stroke-width="2.6"/>${txG(62 + (W - w) * u * .55 + w * u / 2, 10 + (H - h) * u * .45 + h * u / 2 + 6, `${w} × ${h}`, w * u < 76 ? 14 : 17, KOK[0], "middle", "ui")}${txG(62 + W * u / 2, 10 + H * u + 22, `${W} cm`, 16, COLF.mut)}${txG(55, 10 + H * u / 2 + 5, `${H} cm`, 16, COLF.mut, "end")}`;
  return NUMQ({ cat:"mx-other", key:"area" + g, q:`A bean bag lands somewhere on ${W === 80 ? "an" : "a"} ${W} cm by ${H} cm board, and every spot is equally likely. The green part is ${w} cm by ${h} cm. What is the chance that ${g === 1 ? "it lands on green" : "it lands on green <b>both times</b> in two throws"}?`, pic:svgQ(W * u + 72, H * u + 40, S, "areaP", `A board ${W} by ${H} with a green part ${w} by ${h}`), calc:false, why:() => `Green is ${NW(`${w} × ${h}`)} = ${w * h} of the ${NW(`${W} × ${H}`)} = ${W * H} square centimetres: ${cntF(w * h, W * H)}.${g === 2 ? ` Both times: ${NW(`${chT(p)} × ${chT(p)}`)} = ${chT(r)}.` : ""}` },
    [chF(r, "f", [[rat(w + h, W + H), "Use the areas, not the sides added together."], [rat(w * h, W * H - w * h), "Compare it with the whole board."], g === 2 ? [p, "That is one throw."] : [rat(w, W), "That compares only the widths."], g === 2 ? [rAdd(p, p), "Both: a share of a share, so multiply."] : 0])], "@0@");
}
/* ---------- an unknown number of counters ---------- */
function mxAlg(level){
  if(level === "medium"){ const b = rnd(3, 8), r = pick([2, 3, 4, 6].map(k => b * k).concat([b / 2, b / 3])), p = rat(r, r + b); if(!isInt(r) || r < 2 || r > 24) return null;
    return NUMQ({ cat:"mx-other", key:"alg1", q:`A bag has ${b} blue counters and <span class="vr">n</span> red ones. The chance of taking a red is ${chT(p)}. Find <span class="vr">n</span>.`, calc:false, why:() => `The ${b} blue counters are ${chT(nQ(p))} of the bag, so the bag has ${NW(`${b} ÷ ${chT(nQ(p))}`)} = ${r + b} counters. ${NW(`${r + b} − ${b}`)} = ${r}.` }, [Fn(r, { al:"n" }, [[r + b, "That is every counter in the bag. Take off the blue ones."], [b * p.v, `${chT(p)} is out of the whole bag, not out of the blue ones.`]])], `<span class="vr">n</span> = @0@`); }
  const r = rnd(3, 7), n = pick([10, 9, 8, 7, 6, 5].filter(z => z > r)), N = n * (n - 1), p = rat(2 * r * (n - r), N);
  const b = n - r, both = r !== b;
  return NUMQ({ cat:"mx-other", key:"alg2", q:`A bag has ${n} counters: <span class="vr">n</span> are red and the rest are blue. ${both ? `There are more ${r > b ? "red than blue" : "blue than red"}. ` : ""}You take two and keep them. The chance of <b>one of each colour</b> is ${chT(p)}. Find <span class="vr">n</span>.`, calc:true, why:() => `One of each: ${NW(`2 × <span class="vr">n</span>(${n} − <span class="vr">n</span>) ÷ ${N}`)} = ${chT(p)}, so ${NW(`<span class="vr">n</span>(${n} − <span class="vr">n</span>)`)} = ${r * b}. ${NW(`${r} × ${b}`)} = ${r * b}${both ? `, and there are more ${r > b ? "red" : "blue"}, so` : ", so"} <span class="vr">n</span> = ${r}.` }, [Fn(r, { al:"n" }, [[b, "That is the number of blue counters. Check which colour there is more of."], [r * b, `That is <span class="vr">n</span>(${n} − <span class="vr">n</span>). Which two numbers add to ${n} and multiply to that?`]])], `<span class="vr">n</span> = @0@`);
}
/* ---------- what the stall makes in a day ---------- */
function mxMoney(level){
  const Z = [[1, 5, 1, 5, 25, 2], [1, 2, 1, 4, 12, 3], [3, 10, 1, 2, 10, 3], [2, 5, 2, 5, 10, 3], [1, 5, 1, 2, 20, 3], [1, 4, 1, 2, 16, 4]], [a, d, c, e, z, pr] = pick(Z), A = rat(a, d), B = rat(c, e), p = rMul(A, B), N = pick([100, 200, 400]), w = N * p.v, take = N * pr, pay = w * z; if(!isInt(r6(w)) || take === pay) return null; const g = r6(take - pay);
  return FORMQ({ cat:"mx-other", key:"money", q:`A go costs $${pr}. To win $${z} you need ${sameQ(A, B) ? `two shots in, each with a chance of ${chT(A)}` : `a shot in with a chance of ${chT(A)}, and then another with a chance of ${chT(B)}`}. ${N} people play.`, calc:true, ...modI("hoop", A, B, { after:true, land:"price" }), why:() => `A win has a chance of ${NW(`${chT(A)} × ${chT(B)}`)} = ${chT(p)}, so expect ${w} winners. The stall takes ${NW(`${N} × $${pr}`)} = $${take} and pays ${NW(`${w} × $${z}`)} = $${pay}. That is $${Math.abs(g)} ${g > 0 ? "made" : "lost"}.` },
    [rowF("Winners to expect", Fn(w, { al:"Winners" }, [[N * A.v, "That is one shot in. They need both."], [N * rAdd(A, B).v, "Both: multiply the two chances."]])), rowF(`Money the stall ${g > 0 ? "makes" : "loses"}`, Fn(Math.abs(g), { al:"Dollars" }, [[take, "Take off the prizes."], [pay, "That is the prizes. Compare it with the money that comes in."], [Math.abs(take - w), `Each winner gets $${z}, not $1.`]]), { pre:() => "$" })]);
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
  const tplP = (s0, key) => { if(s0.over) return ovP(s0, key); const s = plW(s0); let t = s.tpl; const one = s.fields.length === 1 ? s.fields[0] : null; t = t.replace(/(<span class="f[nd]">)@(\d)@/g, (m, a, i) => a + (key ? gK(ansH(s.fields[+i])) : BX("n1"))).replace(/@(\d)@/g, (m, i) => key ? gK(ansH(s.fields[+i])) : LNF()); if(/bx n1/.test(t)) t = t.replace(/class="fr frT0"/g, 'class="fr big frT0"'); return `<div class="stp ind">${/^\s*@0@[ a-z]*$/.test(s0.tpl) ? WD0("Answer:") : ""}<span class="nwf">${t}</span>${one && one.unit ? `<span class="wd tl">${one.unit}</span>` : ""}</div>`; };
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
    if(s.mode === "ord") return ORDP(s.L, key);
    if(s.mode === "bar") return `<div class="figRow ind">${BARS([key ? { d:s.d, n:0, on:s.sol, f:COLF.okF } : { d:s.d, n:0, no:true }], { h:46, W:Math.max(440, s.d * 21) })}</div>`;
    const X = s.fix ? s.X.filter((z, i) => s.fix[i] == null) : s.X, F0 = s.fix ? s.X.map((z, i) => s.fix[i] == null ? null : [s.fix[i], z, COLF.a]).filter(Boolean) : [];
    if(s.fix) return `<div class="figRow ind">${picS(lineQ({ a:s.a, b:s.b, small:s.small, at:F0.concat(key ? [[X[0].q.v, "here", COLF.ok]] : []) }), .172, 150)}</div>`;
    return LETS(X) + `<div class="figRow ind">${DOTL(X, Object.assign({ a:s.a, b:s.b, small:s.small }, s.b - s.a < 1 ? { big:[s.a, s.b] } : {}), key)}</div>`;
  }
  const labsT = L => L.map(z => z[1]);
  function fromQ(it, sig, o){
    if(!it) return null; const s = it.steps[0], f = Object.assign({ fig:() => it.pic ? picS(it.pic) : "", why:s.why() }, o || {}), ask = f.ask || pTx(it.q), long = s.opts && s.opts.some(z => stripT(z.h).length > 44) || s.t === "form" && s.rows.some(r => r.opts && r.opts.some(z => stripT(z[1]).length > 52)) || !!s.over || s.t === "cf" && s.rows.some(r => stripT(r.h).length > 34), base = Object.assign({ full:f.full != null ? f.full : long, ask }, f);
    /* a sum on its own is the question; the answer goes under the working */
    const sum = s.t === "num" && !f.ask && stripT(it.q) === "What is the answer?" && /= @0@$/.test(s.tpl) && s.tpl.slice(0, -5); if(sum) base.ask = `<span class="nw">${sum}</span>`;
    const st = s.t === "ctx" ? (L, key) => (key ? "" : `<div class="ind wt0">${L <= 1 ? "Write them the same way, or say how you can tell:" : "Show how you know:"}</div>` + wls(L <= 1 ? 1 : 2)) + ANS("Answer:", s.ans, key) : s.t === "mc" ? (L, key) => TICKS("", s.opts.map(z => z.h && z.h.svg ? picS(z.h.svg, .15, 46) : z.h), s.opts.findIndex(z => z.ok), key) : s.t === "num" ? (L, key) => { const w = key ? "" : wls(f.n != null ? f.n : L >= 2 ? 2 : 1), t = tplP(sum ? Object.assign({}, s, { tpl:"= @0@" }) : s, key); return sum || /^\s*@0@[ a-z]*$/.test(s.tpl) ? w + t : t + w; } : s.t === "form" ? (L, key) => s.rows.map(r => rowP(r, L, key)).join("") : s.t === "cf" ? (L, key) => sortT(s.rows.map(r => [r.h, r.a]), s.labs, key, "", "", L) : (L, key) => bdP(s, key);
    return drawnQ(sig + (s.X ? s.X.map(nmT).sort().join() : stripT(it.q)) + "|" + (it.pic || "").length + "|" + (s.tpl || "") + (s.rows ? s.rows.map(r => stripT(r.h || r.lab)).join() : "") + (s.L ? s.L.map(nmT).join() : ""), Object.assign(base, { steps:f.steps || st }));
  }
  /* one from these makers that isn't on the paper yet, a different kind each time while there are any left */
  function quizQ(used, F, level, sig, o){
    const L = Array.isArray(F) ? F : [F]; for(let t = 0; t < 260; t++){ let it = null; try{ it = L[(nth0(used, sig) + t) % L.length](level); } catch(e){ it = null; } if(!it) continue; if(t < 60 && it.key && used.has(sig + "k:" + it.key) && L.length > 1) continue; const q = fromQ(it, sig, o); if(used.has(q.sigK)) continue; used.add(q.sigK); if(it.key) used.add(sig + "k:" + it.key); used.add(sig + "n" + (nth0(used, sig))); return q; } throw OUTQ;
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
  const fnZ = v => FN(v[0], v[1]), okT = (x, y, t, fs) => txG(x, y, t, fs, COLF.ok), plS = (x, y, w, h) => `<rect x="${f1n(x - w / 2)}" y="${f1n(y - h / 2)}" width="${f1n(w)}" height="${f1n(h)}" rx="7" fill="#fff"/>`;
  const bxS = (x, y, w, h) => `<rect x="${f1n(x - w / 2)}" y="${f1n(y - h / 2)}" width="${f1n(w)}" height="${f1n(h)}" rx="5" fill="#fff" stroke="#475569" stroke-width="1.8"/>`;
  /* a fraction to write on a picture, and a number to write: in the key they are filled in */
  const frS = (x, y, v, key, o) => { o = o || {}; const w = o.w || 40, h = o.h || 28; return key ? plS(x, y, w + 4, h * 1.9) + numG(x, y, fnZ(v), o.fs || 25, COLF.ok) : plS(x, y, w + 6, h * 2 + 10) + bxS(x, y - h / 2 - 4, w, h) + bxS(x, y + h / 2 + 4, w, h) + `<line x1="${f1n(x - w / 2 - 3)}" x2="${f1n(x + w / 2 + 3)}" y1="${f1n(y)}" y2="${f1n(y)}" stroke="${COLF.ink}" stroke-width="2.4"/>`; };
  const nbS = (x, y, v, key, o) => { o = o || {}; const w = o.w || 56, h = o.h || 30; return key ? plS(x, y, w, h) + okT(x, y + 7, v, o.fs || 21) : bxS(x, y, w, h); };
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
  const plW = s => Object.assign({}, s, { tpl:s.tpl.replace(/(^|>)([^<>]+)/g, (m, a, t) => a + t.replace(/[A-Za-z][a-z’]+(?:,? [A-Za-z][a-z’]*)*:?/g, w => `<span class="wd">${w}</span>`)) });
  /* numbers that are written on a picture */
  function ovP(s, key){ const { P, at } = s.over; return `<div class="figRow ind">${picS(svgQ(P.W, P.H, P.s + at.map(([x, y], i) => { const f = s.fields[i]; if(!f.fr) return nbS(x, y, vs(f.ans, 4), key, { w:52, h:30 }); const r = exQ(f.ans); return frS(x, y, [r.n, r.d], key); }).join(""), "ovP", P.aria), .172)}</div>`; }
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
     MULTISTAGE EXPERIMENTS (tools/probability-a-quiz/ws/mse.js): the
     sections and their questions. A list, a grid and a tree show the same
     outcomes; a share of a share; the groups go together at the end.
     ===================================================================== */
  /* ---------- A: list every outcome ---------- */
  const P2L = (A, B, j) => A.flatMap(a => B.map(b => a + (j || "") + b)), HT = ["H", "T"], cH = t => [...t].filter(x => x === "H").length;
  const LSTS = [[
    ["You flip a coin, then spin a spinner numbered 1 to 3.", P2L(HT, ["1", "2", "3"]), "a tail, then a number more than 1", t => t[0] === "T" && +t[1] > 1, 2],
    ["You flip two coins.", P2L(HT, HT), "one head and one tail", t => cH(t) === 1, 1],
    ["You flip a coin, then take a counter from a bag with 1 red, 1 blue, 1 green and 1 yellow.", P2L(HT, ["R", "B", "G", "Y"]), "a head and a counter that isn’t red", t => t[0] === "H" && t[1] !== "R", 2],
    ["You spin a spinner with two equal parts, red and blue. Then you spin one numbered 1 to 4.", P2L(["R", "B"], ["1", "2", "3", "4"]), "blue and an even number", t => t[0] === "B" && +t[1] % 2 === 0, 2],
    ["A lunch is a pie or a roll (P or R), with milk, juice or water (M, J or W). You take one without looking.", P2L(["P", "R"], ["M", "J", "W"]), "a lunch without milk", t => t[1] !== "M", 2]
  ], [
    ["You flip three coins.", P2L(P2L(HT, HT), HT), "exactly two heads", t => cH(t) === 2, 1],
    ["A bag has 1 red, 1 blue and 1 green counter. You take one, <b>put it back</b>, then take another.", P2L(["R", "B", "G"], ["R", "B", "G"]), "two different colours", t => t[0] !== t[1], 1],
    ["A bag has 1 red, 1 blue, 1 green and 1 yellow counter. You take one, <b>keep it</b>, then take another.", P2L(["R", "B", "G", "Y"], ["R", "B", "G", "Y"]).filter(t => t[0] !== t[1]), "red is one of them", t => t.includes("R"), 1],
    ["You flip a coin, then roll a die.", P2L(HT, ["1", "2", "3", "4", "5", "6"]), "a head and a number less than 5", t => t[0] === "H" && +t[1] < 5, 1]
  ], [
    ["Four people, A, B, C and D, put their names in a hat. The first name drawn is captain and the second is vice-captain.", P2L([..."ABCD"], [..."ABCD"]).filter(t => t[0] !== t[1]), "A is captain or vice-captain", t => t.includes("A"), 0],
    ["The digits 2, 3, 5 and 7 are on four cards. You take two cards, one after the other, to make a two-digit number.", P2L([..."2357"], [..."2357"]).filter(t => t[0] !== t[1]), "a number more than 50", t => +t > 50, 0],
    ["You flip four coins.", P2L(P2L(HT, HT), P2L(HT, HT)), "exactly two heads", t => cH(t) === 2, 0],
    ["Three people, A, B and C, stand in a line. Any order is possible.", ["ABC", "ACB", "BAC", "BCA", "CAB", "CBA"], "A and B are next to each other", t => /AB|BA/.test(t), 0]
  ], [
    ["A team of two is drawn from A, B, C, D and E. The order they are drawn in doesn’t matter, so AB and BA are one team.", ["AB", "AC", "AD", "AE", "BC", "BD", "BE", "CD", "CE", "DE"], "A is in the team", t => t.includes("A"), 0],
    ["Three letters are written, and three envelopes are addressed: 1, 2 and 3. The letters go in without looking. Write 213 when letter 2 is in envelope 1, letter 1 is in envelope 2, and letter 3 is in envelope 3.", ["123", "132", "213", "231", "312", "321"], "no letter is in its own envelope", t => [...t].every((c, i) => +c !== i + 1), 0],
    ["The digits 1, 2, 3 and 4 are on four cards. You take three cards, one after the other, to make a three-digit number less than 300.", ["123", "124", "132", "134", "142", "143", "213", "214", "231", "234", "241", "243"], "an even number, when every number on your list is equally likely", t => +t % 2 === 0, 0]
  ]];
  const BEST3 = { q:"Teams A and B play until one of them has won two games. Each game is 50–50.", L:["AA", "ABA", "ABB", "BAA", "BAB", "BB"] };
  function wList(level, i, o, used){
    const li = li_(level); if(li === 3 && !used.has("best3") && half()){ used.add("best3"); return DRQ("best3", { full:true, ask:`${BEST3.q} List every way it can go. Then find the chance that they need a third game.`, steps:(L, key) => (key ? OUTB(BEST3.L, key, 0, 15) : wls(1)) + CHB("A third game:", 1, 2, L, key) + QL("There are six ways on the list, and four of them have three games. Why isn’t the chance 4 out of 6?", `The ways aren’t equally likely: AA has a chance of ${FR(1, 4)}, and ABA only ${FR(1, 8)}`, key), why:`Two games are enough for AA and BB: ${NW(`${FR(1, 4)} + ${FR(1, 4)}`)} = ${FR(1, 2)}. So a third game has a chance of ${FR(1, 2)}.` }); }
    const z = uq(used, () => pick(LSTS[li]), y => "A" + y[0].slice(0, 60)), [q, L0, ev, f, g] = z, n = L0.filter(f).length, w = Math.max(...L0.map(t => t.length)) > 3 ? 17 : 13;
    return DRQ("ls" + q, { full:li > 0 || L0.length > 6 || q.length > 100, ask:`${q} List every outcome.`, steps:(L, key) => (L === 0 ? OUTB(L0, key, g, w) : (key ? OUTB(L0, key, 0, w) : L === 1 ? OUTB(L0, key, g, w) : wls(L0.length > 8 ? 2 : 1))) + (L >= 1 ? NBL("How many outcomes?", L0.length, key) : "") + CHB(`Chance of ${ev}:`.replace("Chance of A is", "Chance that A is").replace("Chance of red is", "Chance that red is").replace("Chance of A and", "Chance that A and").replace("Chance of no letter", "Chance that no letter"), n, L0.length, L, key), why:`Change the last one first, so that nothing is missed. ${n === 1 ? "One" : cap(wordN(n))} of the ${L0.length} outcomes ${n === 1 ? "works" : "work"}.` });
  }
  /* ---------- B: fill the grid, then use it ---------- */
  const DGT = { A:[2, 4, 9], B:[1, 6, 8], C:[3, 5, 7] }, DGT2 = { A:[2, 6, 7], B:[1, 5, 9], C:[3, 4, 8] };
  const gW = (L0, o, key, given) => { const z = Object.assign({}, L0, { hot:key && o.hot ? (i, j) => o.hot(L0.A[i], L0.B[j]) : null, cell:(i, j) => { const v = String(o.f(L0.A[i], L0.B[j])); return given && given(i, j) ? v : key ? { s:(x, y) => txG(x, y + 6, v, 18, COLF.ok) } : ""; } }); return z; };
  function wGrid(level, i, o, used){
    const li = li_(level);
    if(li === 3){ const kd = ["dice", "dice2", "sich"].find(k => !used.has("g" + k)); if(kd && kd !== "sich"){ used.add("g" + kd); const D = kd === "dice" ? DGT : DGT2, T = [["A", "B"], ["B", "C"], ["C", "A"]], pic = key => `<div class="g3R">${T.map(([a, b]) => picS(gridQ({ A:D[a], B:D[b], art:["num", "num"], cw:52, ch:44, ax:[`die ${a}`, `die ${b}`], cell:(r, c) => key ? { s:(x, y) => txG(x, y + 6, D[a][r] > D[b][c] ? a : b, 18, COLF.ok, "middle", "ui") } : "" }), .2, 52)).join("")}</div>`;
        return DRQ("dg" + kd, { full:true, cc:"wsG3", ask:`Three special dice. Each number is on two faces: die A has ${listAnd(D.A)}, die B has ${listAnd(D.B)}, and die C has ${listAnd(D.C)}. Two dice are rolled, and the higher number wins. In each square, write the letter of the die that wins.`, fig:() => pic(false), figKey:() => pic(true), steps:(L, key) => `<div class="p3">${T.map(([a, b]) => CHB(`${a} beats ${b}:`, 5, 9, 1, key)).join("")}</div>` + QL("Your friend chooses a die first, and then you choose. Which die do you take each time?", "When they take A, take C. When they take B, take A. When they take C, take B", key), why:"Each die beats the next one 5 times out of 9, all the way round. There is no best die." }); }
      if(kd){ used.add("gsich"); const S1 = [1, 2, 2, 3, 3, 4], S2 = [1, 3, 4, 5, 6, 8], Lx = { A:S1, B:S2, art:["num", "num"], cw:52, ch:41, ax:["special die 1", "special die 2"] }, f = (a, b) => a + b; return DRQ("sich", { full:true, ask:"These two dice have unusual numbers on them. Fill in the totals.", fig:() => picS(gridQ(gW(Lx, { f }, false)), .2, 84), figKey:() => picS(gridQ(gW(Lx, { f }, true)), .2, 84), steps:(L, key) => CHB("Chance of a total of 7:", 6, 36, 2, key) + CHB("Chance of a total of 4:", 3, 36, 2, key) + QL("Compare every total with two ordinary dice. What do you notice?", "Each total comes up just as often as with ordinary dice", key), why:"" }); }
      return qzQ(used, [eoTap, eoMakeB, eoChance], level, "B"); }
    const OP = [[["total", (a, b) => a + b], ["higher number", (a, b) => Math.max(a, b)], ["difference", (a, b) => Math.abs(a - b)]], [["total", (a, b) => a + b], ["difference", (a, b) => Math.abs(a - b)]], [["product", (a, b) => a * b], ["higher number", (a, b) => Math.max(a, b)], ["difference", (a, b) => Math.abs(a - b)]]][li], base = DICE(level, li === 0 ? { cw:58, ch:48 } : {});
    const EVS = { total:li === 0 ? [["a total of 5", v => v === 5], ["a total of 7 or more", v => v >= 7], ["an even total", v => v % 2 === 0], ["a total of 3", v => v === 3]] : [["a total of 8", v => v === 8], ["a total of 10 or more", v => v >= 10], ["a total less than 5", v => v < 5], ["a total of 7", v => v === 7]], difference:li === 0 ? [["a difference of 1", v => v === 1], ["a difference of 0", v => v === 0], ["a difference of 2 or more", v => v >= 2]] : [["a difference of 1", v => v === 1], ["a difference of 0", v => v === 0], ["a difference of 3 or more", v => v >= 3], ["a difference of 2", v => v === 2]], product:[["a product of 12", v => v === 12], ["an odd product", v => v % 2 === 1], ["a product more than 20", v => v > 20], ["a product of 6", v => v === 6]], "higher number":li === 0 ? [["a higher number of 4", v => v === 4], ["a higher number of 2", v => v === 2], ["a higher number of 3 or more", v => v >= 3]] : [["a higher number of 6", v => v === 6], ["a higher number of 3 or less", v => v <= 3], ["a higher number of 5", v => v === 5]] };
    const z = uq2(used, () => { const [w, f] = pick(OP), E = shuffle(EVS[w]).slice(0, 2); return { w, f, E }; }, y => "B" + li + y.w, y => "B" + li + y.w + y.E.map(e => e[0]).sort()), { w, f, E } = z, all = base.A.flatMap(a => base.B.map(b => f(a, b))), N = all.length, cnt = {}; all.forEach(v => { cnt[v] = (cnt[v] || 0) + 1; }); const top = Math.max(...Object.values(cnt)), best = Object.keys(cnt).filter(k => cnt[k] === top), giv = li === 0 ? (r, c) => r === 0 || c === 0 : li === 1 ? (r, c) => r === 0 && c < 3 || r === 1 && c < 2 : null;
    return DRQ("gr" + w + E.map(e => e[0]), { full:true, ask:`${li === 0 ? "Two spinners are each numbered 1 to 4." : "Two dice are rolled."} Fill in the ${w}${w === "difference" ? " (the bigger number take away the smaller one)" : w === "higher number" ? " (when they are the same, write that number)" : ""} in every square.`, fig:() => picS(gridQ(gW(base, { f }, false, giv)), .2, 84), figKey:() => picS(gridQ(gW(base, { f }, true, giv)), .2, 84),
      steps:(L, key) => NBL(best.length > 1 ? `Which ${w}s come up most often?` : `Which ${w} comes up most often?`, listAnd(best), key) + E.map(([t, g]) => CHB(`Chance of ${t}:`, all.filter(g).length, N, L, key)).join(""), why:`There are ${N} equally likely squares. Count the ones that work.` });
  }
  /* ---------- C: send a crowd down a tree ---------- */
  const NDP = c => (k, i) => i % 2 ? [c.x, KGRY] : [c.y, KS[k]];
  function wPeople(level, i, o, used){
    const li = li_(level), z = uq(used, () => { const [a, b] = ch2(level === "spicy" ? pick(["mild", "mild", "medium"]) : level), k = cxI("mild"); if(k === "light") return null; let N = 0; for(const m of li >= 2 && a.d % 5 && b.d % 5 ? [12, 24, 36, 48, 60, 72] : [100, 20, 50, 60, 120, 200]) if([m * a.v, m * a.v * b.v, m * (1 - a.v) * b.v].map(r6).every(isInt)){ N = m; break; } return N ? { a, b, k, N } : null; }, y => "C" + li + chT(y.a) + chT(y.b)), { a, b, k, N } = z, c = INDC[k], n1 = r6(N * a.v), n = [n1 * b.v, n1 * (1 - b.v), (N - n1) * b.v, (N - n1) * (1 - b.v)].map(r6), one = r6(n[1] + n[2]), bx = v => ({ bx:v });
    if(li === 3){ const pic = key => picS(trP({ br:[2, 2], node:NDP(c), ch:[[bx([a.n, a.d]), bx([a.d - a.n, a.d])], [bx([b.n, b.d]), null, bx([b.n, b.d]), null]], n:[[bx(n1), bx(N - n1)], n.map(String)], W:430, gap:92 }, key), .2, 112);
      return DRQ("cb" + stripT(chT(a)) + stripT(chT(b)), { full:true, ask:`${N} people each had two ${c.its}. The numbers at the ends show what happened. Work back along the tree. Write each fraction in simplest form.`, fig:() => pic(false), figKey:() => pic(true), steps:(L, key) => NBL("People at the start:", N, key) + CHB("Share with both:", n[0], N, L, key) + QL(`Did the first ${c.it} change the second one? How can you tell?`, `No: the share is ${FR(b.n, b.d)} on both branches`, key), why:`${n[0]} + ${n[1]} = ${n1} on the top branch, and ${n[0]} of those ${n1} is ${cntF(n[0], n1)}.` }); }
    const free = li === 2, pic = key => picS(trP({ br:[2, 2], node:NDP(c), ch:[[fnZ([a.n, a.d]), li ? bx([a.d - a.n, a.d]) : fnZ([a.d - a.n, a.d])], [fnZ([b.n, b.d]), li ? null : fnZ([b.d - b.n, b.d]), fnZ([b.n, b.d]), li ? null : fnZ([b.d - b.n, b.d])]], n:[[bx(n1), bx(N - n1)], n.map(bx)], root:free ? "" : String(N), W:430, gap:li ? 86 : 82 }, key), .2, 112);
    return DRQ("cp" + stripT(chT(a)) + stripT(chT(b)), { full:true, ask:`${free ? `Choose a crowd that splits into whole people. ` : `${N} people come to the stall. `}Each person has two ${c.its}. ${eachW(c, a, b)} Write how many people you expect at each place.`, fig:() => pic(false), figKey:() => pic(true),
      steps:(L, key) => free ? NBL("People at the start:", `${N} (or a multiple of ${a.d * b.d})`, key) + CHB("Chance of both:", n[0], N, L, key) + CHB("Chance of exactly one:", one, N, L, key) : NBL("Both:", n[0], key, `of the ${N} people`) + CHB("Chance of both:", n[0], N, L, key) + NBL("Exactly one:", `${n[1]} + ${n[2]} = ${one}`, key, "people") + CHB("Chance of exactly one:", one, N, L, key), why:`${stripT(chT(a)) ? chT(a) : ""} of ${N} is ${n1}. Then ${chT(b)} of ${n1} is ${n[0]}, and ${chT(b)} of the other ${N - n1} is ${n[2]}.` });
  }
  /* ---------- D: a tree with chances ---------- */
  function wTree(level, i, o, used){
    const li = li_(level), bx = v => ({ bx:v }), z = uq(used, () => { const [a, b] = ch2(level), k = cxI(li ? "mild" : "sweet"); return { a, b, k }; }, y => "D" + li + chT(y.a) + chT(y.b)), { a, b, k } = z, c = INDC[k], D = a.d * b.d, A = [a.n, a.d - a.n], B = [b.n, b.d - b.n], E = [A[0] * B[0], A[0] * B[1], A[1] * B[0], A[1] * B[1]], P = v => fnZ(v);
    const ch = [[li >= 2 ? bx([a.n, a.d]) : P([a.n, a.d]), li ? bx([A[1], a.d]) : P([A[1], a.d])], [li >= 2 ? bx([b.n, b.d]) : P([b.n, b.d]), li ? bx([B[1], b.d]) : P([B[1], b.d]), li >= 2 ? bx([b.n, b.d]) : P([b.n, b.d]), li ? bx([B[1], b.d]) : P([B[1], b.d])]];
    const pic = key => picS(trP({ br:[2, 2], node:NDP(c), ch, end:E.map(e => bx([e, D])), W:li ? 520 : 480, gap:li ? 88 : 78 }, key), .2, 118), ev = li < 2 ? [["both", E[0]], ["exactly one", E[1] + E[2]]] : li === 2 ? [["exactly one", E[1] + E[2]], ["at least one", D - E[3]]] : [["the same thing twice", E[0] + E[3]], ["at least one", D - E[3]], ["at most one", D - E[0]]];
    return DRQ("dt" + stripT(chT(a)) + stripT(chT(b)), { full:true, ask:`${c.two(nmI())} ${eachW(c, a, b)} ${li ? "Fill in the tree" : "Write the chance at each end of the tree"}.${li < 2 ? "" : " Don’t simplify the chances at the ends."}`, fig:() => pic(false), figKey:() => pic(true), steps:(L, key) => ev.map(([t, v]) => CHB(`Chance of ${t}:`, v, D, L, key)).join("") + (li === 0 ? NBL("The four ends add to:", "1", key) : ""), why:`Multiply along a branch. ${li === 3 ? `The four ends add to ${FR(D, D)} = 1, so you can also take one end away from 1.` : "Then put the groups together: add."}` });
  }
  /* ---------- E: a share of a share is an area ---------- */
  function sqS(C, D, o){ o = o || {}; const u = o.u ? o.u / C : 21, v0 = o.u ? o.u / D : 21, x0 = 34, y0 = 34, W = C * u, H = D * v0; let s = ""; (o.on || []).forEach(([x, y, w, h, f]) => { s += `<rect x="${f1n(x0 + x * u)}" y="${f1n(y0 + y * v0)}" width="${f1n(w * u)}" height="${f1n(h * v0)}" fill="${f || KOK[1]}"/>`; }); if(!o.bare) for(let i = 1; i < C; i++) s += `<line x1="${x0 + i * u}" x2="${x0 + i * u}" y1="${y0}" y2="${y0 + H}" stroke="#94a3b8" stroke-width="1.1"/>`; if(!o.bare) for(let j = 1; j < D; j++) s += `<line y1="${y0 + j * v0}" y2="${y0 + j * v0}" x1="${x0}" x2="${x0 + W}" stroke="#94a3b8" stroke-width="1.1"/>`;
    if(o.bare){ for(let i = 1; i < C; i++) s += `<line x1="${f1n(x0 + i * u)}" x2="${f1n(x0 + i * u)}" y1="${y0 - 7}" y2="${y0 + 7}" stroke="#334155" stroke-width="1.8"/>`; for(let j = 1; j < D; j++) s += `<line y1="${f1n(y0 + j * v0)}" y2="${f1n(y0 + j * v0)}" x1="${x0 - 7}" x2="${x0 + 7}" stroke="#334155" stroke-width="1.8"/>`; if(o.cut) s += `<path d="M${f1n(x0 + o.cut[0] * u)} ${y0}V${y0 + H}M${x0} ${f1n(y0 + o.cut[1] * v0)}H${x0 + W}" stroke="${COLF.ok}" stroke-width="3"/>`; }
    s += `<rect x="${x0}" y="${y0}" width="${W}" height="${H}" fill="none" stroke="${COLF.line}" stroke-width="2.8"/>` + txG(x0 + W / 2, 17, o.tx || "first", 15, KS[0][0], "middle", "ui") + `<text transform="translate(18 ${f1n(y0 + H / 2)}) rotate(-90)" font-size="15" text-anchor="middle" class="ui" fill="${KS[1][0]}">${o.ty || "second"}</text>`;
    if(o.bra){ const [a, b] = o.bra; s += `<path d="M${x0} ${y0 - 5}v-6h${a * u}v6" fill="none" stroke="${KS[0][0]}" stroke-width="2.4"/><path d="M${x0 - 5} ${y0}h-6v${b * v0}h6" fill="none" stroke="${KS[1][0]}" stroke-width="2.4"/>`; }
    (o.t || []).forEach(([x, y, v, w, h]) => { s += numG(x0 + x * u, y0 + y * v0, v, w ? Math.max(11, Math.min(20, h * v0 * .42, w * u * .62)) : 20, COLF.ok); }); return svgQ(x0 + W + 8, y0 + H + 8, s, "sqP", `A square cut into ${C} by ${D}`); }
  const itS = c => c.it === "set of lights" ? "light" : c.it;
  function wSquare(level, i, o, used){
    const li = li_(level);
    if(li < 2){ const z = uq(used, () => { const [a, b] = ch2(level, (A, B) => 10 % A.d === 0 && 10 % B.d === 0); return { a, b, k:cxI("sweet") }; }, y => "E" + chT(y.a) + chT(y.b)), { a, b, k } = z, c = INDC[k], x = 10 * a.v, y = 10 * b.v, pic = key => picS(sqS(10, 10, { tx:`first ${itS(c)}`, ty:`second ${itS(c)}`, bra:li === 0 || key ? [x, y] : null, on:key ? [[0, 0, x, y]] : [] }), .235, 60);
      return DRQ("sq" + stripT(chT(a)) + stripT(chT(b)), { ask:`${eachW(c, a, b)} The big square is 100 people. Shade the people when ${c.both}.`, fig:() => pic(false), figKey:() => pic(true), steps:(L, key) => (li === 0 ? `<div class="stp ind sen"><span class="nwf">${key ? gK(x) : BX("n1")} across × ${key ? gK(y) : BX("n1")} down = ${key ? gK(x * y) : BX("n1")} people</span></div>` : NBL("People shaded:", x * y, key)) + CHB("Chance of both:", x * y, 100, L, key), why:`${chT(b)} of ${chT(a)} is ${NW(`${chT(b)} × ${chT(a)}`)}.` }); }
    if(li === 2){ const z = uq(used, () => { const [a, b] = ch2("medium"); return { a, b, k:cxI("mild") }; }, y => "E2" + chT(y.a) + chT(y.b)), { a, b, k } = z, c = INDC[k], D = a.d * b.d, X = [a.n, a.d - a.n], Y = [b.n, b.d - b.n], pic = key => picS(sqS(a.d, b.d, { u:210, bare:true, tx:`first ${itS(c)}`, ty:`second ${itS(c)}`, cut:key ? [a.n, b.n] : null, on:key ? [[0, 0, a.n, b.n], [a.n, 0, X[1], b.n, "#fde68a"], [0, b.n, a.n, Y[1], "#fde68a"]] : [], t:key ? [[a.n / 2, b.n / 2, fnZ([X[0] * Y[0], D]), X[0], Y[0]], [a.n + X[1] / 2, b.n / 2, fnZ([X[1] * Y[0], D]), X[1], Y[0]], [a.n / 2, b.n + Y[1] / 2, fnZ([X[0] * Y[1], D]), X[0], Y[1]], [a.n + X[1] / 2, b.n + Y[1] / 2, fnZ([X[1] * Y[1], D]), X[1], Y[1]]] : [] }), .235, 60);
      return DRQ("sr" + stripT(chT(a)) + stripT(chT(b)), { ask:`${eachW(c, a, b)} Cut the square once down and once across to show the four results. Write the chance in each part.`, fig:() => pic(false), figKey:() => pic(true), steps:(L, key) => CHB("Exactly one:", X[1] * Y[0] + X[0] * Y[1], D, L, key) + QL("Which two parts did you add?", "the two that aren’t both or neither", key), why:`The whole square is ${D} equal parts: ${NW(`${a.d} × ${b.d}`)}.` }); }
    const [t, P] = uq(used, () => pick([[24, [[3, 8], [4, 6]]], [36, [[4, 9], [6, 6]]], [18, [[2, 9], [3, 6]]], [12, [[2, 6], [3, 4]]], [16, [[2, 8], [4, 4]]]]), y => "E3" + y[0]), pic = key => `<div class="sq2R">${P.map(([x, y]) => picS(sqS(10, 10, { u:160, on:key ? [[0, 0, x, y]] : [] }), .235, 46)).join("")}</div>`, dn = v => vs(v / 10, 1);
    return DRQ("s2" + t, { full:true, ask:`The chance of both is <b>0.${t}</b>, and neither one is certain. Shade a rectangle for it in two different ways. What are the two chances each time?`, fig:() => pic(false), figKey:() => pic(true), steps:(L, key) => P.map(([x, y], j) => NBL(`${j ? "Another" : "One"} way:`, NW(`${dn(x)} × ${dn(y)}`), key)).join("") + QL(`Could both chances be less than 0.${String(t)[0]}? Why?`, `No: a share of a share is smaller than both of them`, key), why:"The two chances can go the other way round too." });
  }
  /* ---------- F: put it back, or keep it? ---------- */
  function wKeep(level, i, o, used){
    const li = li_(level), z = uq(used, () => { const m = [3, 4, 5, 6][li], r = rnd(2, m), b = rnd(2, m); return li === 0 && r + b > 5 || li && r === b || r + b > 9 ? null : { r, b, th:pick(TK) }; }, y => "F" + y.r + "|" + y.b), { r, b, th } = z, n = r + b, bx = v => ({ bx:v });
    const tree = (kp, key) => { const m = kp ? n - 1 : n, S = [[kp ? r - 1 : r, m], [b, m], [r, m], [kp ? b - 1 : b, m]], f = i => li === 0 ? i === 1 || i === 3 ? fnZ(S[i]) : bx(S[i]) : bx(S[i]); return `<div class="tw"><div class="twH">${kp ? "Keep it" : "Put it back"}</div>${picS(trP({ br:[2, 2], node:NDC(), ch:[[li < 2 ? fnZ([r, n]) : bx([r, n]), li < 2 ? fnZ([b, n]) : bx([b, n])], [0, 1, 2, 3].map(f)], W:436, gap:84, pw:38 }, key), .2, 84)}</div>`; }, pic = key => `<div class="tw2">${tree(0, key)}${tree(1, key)}</div>`;
    const V = [["two reds", [r * r, n * n], [r * (r - 1), n * (n - 1)]], ["one of each", [2 * r * b, n * n], [2 * r * b, n * (n - 1)]], ["two blues", [b * b, n * n], [b * (b - 1), n * (n - 1)]]].filter((v, j) => li >= 2 || j < li + 1), more = V.map(v => [v[0], v[2][0] / v[2][1] > v[1][0] / v[1][1]]);
    return DRQ("kp" + r + b, { full:true, cc:"wsTw", ask:`${cap(th[2])} has ${r} red and ${b} blue ${th[1]}. You take one ${th[0]}, then another. Fill in both trees, then the table.`, fig:() => pic(false), figKey:() => pic(true), steps:(L, key) => TQF([""].concat(V.map(v => `Chance of ${v[0]}`)), [["Put it back"].concat(V.map(v => ({ a:cntF(...v[1]) }))), ["Keep it"].concat(V.map(v => ({ a:cntF(...v[2]) })))], key, "even kpT") + QL(li < 2 ? "Which is more likely to give two reds? Why?" : "Which chances go down when you keep the first one? Why?", li < 2 ? `Putting it back: ${th[2].replace(/^a /, "the ")} still has all ${r} reds` : `Two of the same colour: the one in your hand can’t match`, key), why:`When the first one is kept, there are ${n - 1} left.` });
  }
  /* ---------- G to K: in words ---------- */
  const wWords = (level, i, o, used) => qzQ(used, { sweet:[ssBoth, ssOne, ssColour, ssWay], mild:[ssOne, ssColour, ssWay, ssBoth], medium:[ssColour, ssOne, ssWay, ssBoth], spicy:[ssColour, ssOne, ssWay] }[level], level, "G");
  const wRem = (level, i, o, used) => i % 2 && li_(level) ? qzQ(used, [ssCmp], level, "H") : qzR(used, [ssRem], level, "H", { full:true });
  /* which tree? on paper it is drawn four across, so only one in a section */
  /* ---------- I: who is left? ---------- */
  const LFT = [[[80, 1, 2, 3], [100, 1, 2, 2], [64, 1, 4, 3], [100, 1, 10, 2]], [[64, 1, 4, 3], [125, 1, 5, 3], [81, 1, 3, 3], [125, 2, 5, 3], [100, 3, 10, 2]], [[1, 6, 6], [1, 5, 6], [1, 4, 6], [1, 3, 5]], [[1, 10, 90, [5, 10, 20, 21, 22]], [1, 6, 95, [5, 10, 15, 16, 17]], [1, 20, 50, [5, 10, 12, 13, 14]], [1, 8, 90, [5, 10, 15, 17, 18]]]];
  function wLeft(level, i, o, used){
    const li = li_(level); if(i % 2) return qzQ(used, { sweet:[alCoin, alPhr], mild:[alCh, alBack, alOpp], medium:[alBack, alDiff, alBag, alCmp], spicy:[alBag, alCmp, alPlan, alDiff] }[level], level, "I");
    if(li < 2){ const [N, a, d, g] = uq(used, () => pick(LFT[li]), y => "I" + y), [n, u] = stl(), R = [N]; for(let k = 0; k < g; k++) R.push(r6(R[k] * (d - a) / d)); const e = R[g];
      return DRQ("lf" + [N, a, d, g], { full:true, ask:`${N} people each have ${wordN(g)} ${u} at ${n}. Each go wins with a chance of ${FR(a, d)}. Follow the people who still have no win.`, steps:(L, key) => TQF(["Go", "People with no win yet", "Win on this go", "Still no win"], upTo(g).map(k => [n_(String(k + 1)), k ? { a:n_(R[k]) } : n_(N), { a:n_(R[k] - R[k + 1]) }, { a:n_(R[k + 1]) }]), key, "even lfT") + NBL("People with at least one win:", `${N} − ${e} = ${N - e}`, key) + CHB("Chance of at least one win:", N - e, N, L, key), why:`${FR(d - a, d)} of the people are left each time. Everyone else has won at least once.` }); }
    if(li === 2){ const [a, d, g] = uq(used, () => pick(LFT[2]), y => "I" + y), no = k => Math.pow(1 - a / d, k), nm = { 6:"You roll a die and want a 6", 5:"A stall wins 1 time in 5", 4:"One of four equal parts of a spinner is green, and you want green", 3:"A stall wins 1 time in 3" }[d], h = upTo(g).find(k => 1 - no(k + 1) > .5) + 1;
      return DRQ("lp" + d, { full:true, ask:`${nm}. Use a calculator. Give each percentage to 1 decimal place.`, steps:(L, key) => TQF(["Goes"].concat(upTo(g).map(k => n_(String(k + 1)))), [["No win"].concat(upTo(g).map(k => k ? { a:abD(no(k + 1)) } : n_(abD(no(1))))), ["At least one win"].concat(upTo(g).map(k => k ? { a:abD(1 - no(k + 1)) } : n_(abD(1 - no(1)))))], key, "even pcL") + NBL("When is at least one win more likely than not?", `from ${h} goes`, key), why:`No win in 3 goes: ${NW(`${FR(d - a, d)} × ${FR(d - a, d)} × ${FR(d - a, d)}`)}, and at least one win is 1 take away that.` }); }
    const [a, d, t, G] = uq(used, () => pick(LFT[3]), y => "I" + y), no = k => Math.pow(1 - a / d, k), ans = G[4];
    return DRQ("lt" + d, { full:true, ask:`Each go wins with a chance of ${FR(a, d)}. How many goes give at least a ${t}% chance of a win? Try some numbers of goes, and keep going until you find the smallest one.`, steps:(L, key) => TQF([""].concat(G.map((v, j) => `Try ${j + 1}`)), [["Goes"].concat(G.map((v, j) => j < 2 ? n_(v) : { a:n_(v) })), ["At least one win"].concat(G.map(v => ({ a:abD(1 - no(v)) })))], key, "even pcL") + NBL("Smallest number of goes:", ans, key) + QL("Why does the chance never get to 100%?", "However many goes, someone can still miss them all", key), why:`1 − ${FR(d - a, d)} multiplied by itself ${ans} times is ${abD(1 - no(ans))}. With ${ans - 1} goes it is ${abD(1 - no(ans - 1))}.` });
  }
  const wThree = (level, i, o, used) => qzQ(used, { sweet:[eoThree, eoTree], mild:[eoThree, ssThree, eoTree], medium:[ssThree, alTwo, alDiff], spicy:[alTwo, ssThree] }[level], level, "J");
  const wBack = (level, i, o, used) => qzQ(used, { mild:[ssBack], medium:[ssBack, ssFind, alFind], spicy:[ssFind, alFind, mxAlg, ssBack] }[lwL(level)], lwL(level), "K");
  /* ---------- L: set a price ---------- */
  const STLS = [["two coins", "2 heads", 1, 4], ["two dice", "a double", 1, 6], ["a coin and a die", "a head and a 6", 1, 12], ["two shots, 1/2 each", "both in", 1, 4], ["two shots, 2/5 each", "both in", 4, 25], ["two shots, 1/2 each", "at least one in", 3, 4], ["two spinners numbered 1 to 4", "a total of 5", 1, 4], ["three coins", "3 heads", 1, 8], ["two shots, 3/10 each", "both in", 9, 100], ["two shots, 1/5 each", "at least one in", 9, 25], ["a die and a spinner numbered 1 to 4", "the same number", 1, 6], ["two shots, 4/5 each", "both in", 16, 25], ["two dice", "a total of 7", 1, 6], ["three shots, 1/2 each", "exactly one in", 3, 8], ["two red counters from 2 red and 3 blue, none put back", "both red", 1, 10]];
  function wPrice(level, i, o, used){
    const li = li_(level), N = 100, m = li === 0 ? 1 : 3, PZ = [[4, 8, 12, 20], [6, 8, 10, 12, 20], [5, 10, 15, 24, 30], [7, 12, 18, 25, 40]][li];
    if(li === 0){ const [w, y, a, d, pz] = uq(used, () => { const s = pick(STLS.filter(z => N % z[3] === 0 && z[0] !== "two red counters from 2 red and 3 blue, none put back")), p = pick(PZ); return isInt(r6(p * s[2] / s[3] * 20)) ? s.concat([p]) : null; }, y => "L" + y[0] + y[1]), k = N * a / d; return DRQ("pr" + w + y + pz, { ask:`A stall uses ${FRZ(w)}. You win $${pz} for ${y}. The chance is ${FR(a, d)}. ${N} people play.`, steps:(L, key) => NBL("Winners to expect:", k, key) + NBL("Prize money:", amT(k * pz, "$"), key) + NBL("Price that breaks even:", amT(k * pz / N, "$"), key), why:`${amT(k * pz, "$")} shared by ${N} people. A price above that makes a profit.` }); }
    const R = uq(used, () => { const S = shuffle(STLS).slice(0, 3).map(s => s.concat([pick(PZ)])); return new Set(S.map(s => s[0] + s[1])).size === 3 && S.every(s => isInt(r6(s[4] * s[2] / s[3] * 100))) ? S : null; }, y => "L" + y.map(s => s[0] + s[1] + s[4]).sort().join());
    return DRQ("pt" + R.map(s => s[0] + s[1] + s[4]).join(), { full:true, ask:li < 3 ? "Fill in the table. The break-even price is what the stall pays out for each go, on average." : "Fill in the table. The last stall has to make $1 for each go, on average.", steps:(L, key) => TQF(["The go", "To win", "Prize", "Chance", li < 3 ? "Break-even price" : "Price"], R.map(([w, y, a, d, p], j) => { const v = p * a / d + (li === 3 && j === 2 ? 1 : 0); return [`<span class="wd2">${FRZ(w)}</span>`, `<span class="wd2">${y}</span>`, li === 2 && j === 2 ? { a:amT(p, "$") } : n_(`$${p}`), li === 1 && j === 0 ? FR(a, d) : { a:FR(a, d) }, li === 2 && j === 2 ? n_(amT(v, "$")) : { a:amT(v, "$") }]; }), key, "prT"), why:`For the first one, ${FR(R[0][2], R[0][3])} of $${R[0][4]} is ${amT(R[0][4] * R[0][2] / R[0][3], "$")}.` });
  }
  /* ---------- M, N: mistakes · always, sometimes, never ---------- */
  const wMis = (level, i, o, used) => qzQ(used, [eoSame, ssMis, alMis].map(f => l => f(lwL(l))), level, "M", { full:true });
  const wAsn = (level, i, o, used) => qzR(used, [eoAsn, ssAsn, alAsn], lwL(level), "N", { full:true });
  /* ---------- O: a stall of your own ---------- */
  function wStall(level, i, o, used){
    if(used.has("O")) return null; used.add("O"); const f = "Answers will be different.", T = () => { let s = ""; const x = [30, 190, 380], y = [[130], [70, 190], [36, 104, 156, 224]]; [[0, 0, 0], [0, 0, 1], [1, 0, 0], [1, 0, 1], [1, 1, 2], [1, 1, 3]].forEach(([k, a, b]) => { s += `<line x1="${x[k]}" y1="${y[k][a]}" x2="${x[k + 1]}" y2="${y[k + 1][b]}" stroke="#94a3b8" stroke-width="2.4"/>`; }); [1, 2].forEach(k => y[k].forEach(v => { s += `<rect x="${x[k] - 34}" y="${v - 15}" width="68" height="30" rx="8" fill="#fff" stroke="#475569" stroke-width="1.8"/>`; })); y[2].forEach(v => { s += `<line x1="430" x2="560" y1="${v + 12}" y2="${v + 12}" stroke="#94a3b8" stroke-width="1.6"/>`; }); return svgQ(570, 250, s + `<circle cx="30" cy="130" r="6" fill="${COLF.line}"/>`, "treeP", "An empty tree to fill in"); };
    return DRQ("stall", { full:true, cc:"wsStr", ask:"Plan a stall for the school fair, with play money. A go has to have two parts, and people should want to play it more than once.", fig:() => picS(T(), .24, 140), steps:(L, key) => key ? row(`<b class="gK wdK">${f} Check that the four ends of the tree add to 1, that the break-even price is the chance of a win times the prize, and that the prediction for 50 goes uses the same chance.</b>`) : `<div class="p2L">${["The name of the stall", "What one go is", "To win, you need", "Things you need to run it"].map(t => PLINE(t + ":")).join("")}</div><div class="prfH ind">The numbers</div><div class="p2L">${["Chance of a win", "Prize", "Break-even price", "The price you will charge"].map(t => PLINE(t + ":")).join("")}</div><div class="prfH ind">Before you open: in 50 goes, how many winners and how much profit do you expect?</div>${wls(1)}<div class="prfH ind">Run 50 goes. Tally the winners.</div><div class="tallyB ind"></div>` + QL("How close was it? What would you change, and why?", "", false) + wls(2), why:"" });
  }
  /* ---------- P: fluency ---------- */
  function wFlu(level, i, o, used){
    const li = li_(level), F2 = [[1, 2], [1, 3], [1, 4], [2, 3], [3, 4], [2, 5], [3, 5], [1, 5]], z = uq(used, () => { const [a, b] = ch2(level === "spicy" ? "medium" : level), r = rnd(2, 4), bl = rnd(2, 4), v = rat(...pick(F2)), e = evOf(level); return { a, b, r, bl, v, e, c:pick([2, 3, 4]) }; }, y => "P" + chT(y.a) + chT(y.b) + y.r + y.bl), { a, b, r, bl, v, e, c } = z, n = r + bl, AA = level === "sweet" ? D4 : D6, k = AA.flatMap(x => AA.map(y => e[1](x, y))).filter(Boolean).length, nb = nQ(powQ(nQ(v), 2)), I = (x, y) => NW(`${chT(x)} × ${chT(y)}`);
    const Q = [[`${I(a, b)}`, chT(rMul(a, b))], [`1 − ${chT(a)}`, chT(nQ(a))], [`Outcomes when you flip ${wordN(c)} coins`, String(2 ** c)], [`${li === 0 ? "Two spinners numbered 1 to 4" : "Two dice"}: chance that ${e[0]}`, cntF(k, AA.length ** 2)], [`${r} red, ${bl} blue, one is kept: chance of two reds`, cntF(r * (r - 1), n * (n - 1))], [`${r} red, ${bl} blue, put back: chance of two reds`, cntF(r * r, n * n)], [`Two goes at ${chT(v)}: chance of no win`, chT(powQ(nQ(v), 2))], [`Two goes at ${chT(v)}: chance of at least one win`, chT(nb)]];
    return DRQ("fl" + stripT(chT(a) + chT(b)) + r + bl, { full:true, cc:"wsFlu", ask:"Quick ones. Write each chance as a fraction.", steps:(L, key) => PARTS(Q, key), why:"" });
  }

  /* ---------- the page ---------- */
  const TYPES = [
    T_("A", "#1d4ed8", "#eff6ff", 2, "List every outcome", "Two or three stages, in order. Boxes first, then lines.", "a coin, then 1 to 3: H1, H2, H3, T1, T2, T3", "Change the last one first.", SAFE(wList), { max:5 }),
    T_("B", "#0369a1", "#f0f9ff", 1, "Fill the grid, then use it", "Totals, differences and products. Three special dice at Spicy.", "a total of 5 is 4 of the 16 squares", "Every square is one outcome.", SAFE(wGrid), { max:8 }),
    T_("C", "#c2410c", "#fff7ed", 1, "Send a crowd down a tree", "How many people at each place? Work back from the ends at Spicy.", "100 people, 2/5 then 1/2: 40, then 20", "A share of the people who are there.", SAFE(wPeople), { max:9 }),
    T_("D", "#6d28d9", "#faf5ff", 1, "A tree with chances", "Multiply along a branch, then put the groups together.", "3/5 × 1/2 = 3/10", "Along: multiply. Together: add.", SAFE(wTree), { max:9 }),
    T_("E", "#0f766e", "#f0fdfa", 2, "A share of a share is an area", "Shade it on a square of 100 people, then cut a square of your own.", "6 across and 5 down: 30 of 100", "Across for the first, down for the second.", SAFE(wSquare), { max:12 }),
    T_("F", "#be185d", "#fdf2f8", 1, "Put it back, or keep it?", "Two trees for the same bag, side by side.", "3 red, 2 blue: 3/5 × 3/5, or 3/5 × 2/4", "What is left in the bag?", SAFE(wKeep), { max:6 }),
    T_("G", "#4338ca", "#eef2ff", 2, "Both, exactly one, or none", "In words, with less and less of the tree.", "in then out, or out then in", "How many ways can it happen?", SAFE(wWords), { max:20 }),
    T_("H", "#a21caf", "#fdf4ff", 1, "Does it remember?", "Independent or dependent events, and what keeping one does.", "a coin doesn’t remember, a bag does", "Does the first one change the second?", SAFE(wRem), { max:6 }),
    T_("I", "#15803d", "#f0fdf4", 1, "At least one: who is left?", "Follow the people with no win. Percentages from Medium.", "64 people, 1/4 each go: 48, 36, 27 left", "Everyone else has at least one.", SAFE(wLeft), { max:8 }),
    T_("J", "#0e7490", "#ecfeff", 2, "Three stages", "Three coins, three shots, three counters.", "at least 2 of 3: 1/8 + 3/8", "One more branch each time.", SAFE(wThree), { max:12 }),
    T_("K", "#7c3aed", "#f5f3ff", 2, "Work backwards", "The chance of both is known. Find what is missing.", "3/5 × ? = 3/10, so it is 1/2", "Undo the last step.", SAFE(wBack), { max:12, na:LO_S, naWhy:"Mild and up" }),
    T_("L", "#b45309", "#fffbeb", 1, "Set the price", "The chance, the prize, and the price that breaks even.", "1/4 of $12 is $3 a go", "What does it pay out, on average?", SAFE(wPrice), { max:8 }),
    T_("M", "#dc2626", "#fef2f2", 1, "Spot the mistake", "Somebody’s working to put right.", "“Two goes at 1/2 make it certain”", "What went wrong?", SAFE(wMis), { max:9 }),
    T_("N", "#1e40af", "#eff6ff", 1, "Always, sometimes or never?", "Statements to test with chances of your own.", "“When one is kept, the next chance is smaller”", "Can you find one that breaks it?", SAFE(wAsn), { max:4 }),
    T_("O", "#334155", "#f8fafc", 1, "A stall of your own", "A page to do: plan it, price it, predict it, then run 50 goes.", "two rings, both on, wins $8", "Play money only.", SAFE(wStall), { max:1, off:true, tag:"project", tagCls:"extra" }),
    T_("P", "#475569", "#f8fafc", 1, "Fluency", "Eight quick ones from the whole topic.", "1/2 × 3/5 = 3/10", "Quick ones.", SAFE(wFlu), { max:12, off:true, tag:"extra", tagCls:"extra" })
  ];
  TYPES.forEach(z => { const h = z.head(), x = z.ex(); z.ex = () => `<span>${FRZ(x)}</span>`; z.head = () => FRZ(h); z.desc = FRZ(z.desc); });
  function example(o){
    OPTS = o; if(!"ABCDEFGHIJKLMN".split("").some(onT)) return "";
    const list = "AB".split("").some(onT), tree = "CDEFGHJK".split("").some(onT);
    if(list && !tree && !onT("I")) return exS(picS(gridQ(DICE("sweet", { cw:44, ch:36, cell:(i, j) => String(i + j + 2), hot:(i, j) => i + j === 3 })), .17, 52), "two spinners numbered 1 to 4. What is the chance of a total of 5?", [["Outcomes", "4 × 4 = 16", "one for each square"], ["Count", "4 squares", "1, 4 and 4, 1 are different outcomes"], ["Chance", "4/16 = 1/4", ""]].map(r => r.map(FRZ)));
    if(onT("I") && !tree) return exS("", "three goes at 1/4. What is the chance of at least one win?", [["No win", "3/4 × 3/4 × 3/4 = 27/64", "64 people: 48, then 36, then 27 left"], ["So", "1 − 27/64 = 37/64", "everyone else has at least one"]].map(r => r.map(FRZ)));
    return exS(picS(treeQ({ br:[2, 2], node:NDI(INDC.hoop), ch:[[FN(3, 5), FN(2, 5)], [FN(1, 2), FN(1, 2), FN(1, 2), FN(1, 2)]], hot:[1, 2], W:330, endW:24, gap:52 }), .17, 58), "the first shot goes in with a chance of 3/5, and the second with 1/2. What is the chance of exactly one in?".replace(/(\d)\/(\d)/g, (m, a, b) => FR(a, b)), [["In, out", "3/5 × 1/2 = 3/10", "half of the 3/5"], ["Out, in", "2/5 × 1/2 = 2/10", "half of the other 2/5"], ["Together", "3/10 + 2/10 = 5/10 = 1/2", "two groups of people, so add"]].map(r => r.map(FRZ)));
  }
  startPage({ title:"Multistage Experiments", paper:"Multistage Experiments", code:() => "Stage 5 · MA5\u2011PRO\u2011C\u201101",
    types:TYPES, levels:LV_(["whole people, and a box for every step", "more to fill in on each tree", "your own crowd, and chances only", "work back, and explain"]), example,
    yourTurn:turnOn([["AB", "Write an experiment with two stages that has exactly 12 outcomes."], ["CD", "Draw a tree for two things that could happen to you tomorrow. Put a chance on every branch."], ["E", "What does the part of the square that isn’t shaded show? Write its chance."], ["FH", "Write a bag where keeping the first counter hardly changes the second chance."], ["G", "Write two chances so that exactly one is as likely as both."], ["I", "How many goes at 1 in 10 do you think it takes to have a half chance of a win? Write your guess, then check."], ["JK", `Write a question like one of these where the answer is ${FR(1, 8)}.`], ["L", "Change one stall so that it makes $20 from every 100 goes."]], ["Which question did you check in a second way? Say how.", "Write a question like one of these for a friend, and its answer."]),
    api:{} });
