  /* =====================================================================
     PLAN, RUN AND JUDGE A SIMULATION: THE WORKSHEET'S BANK (built file: do not edit)
     Written by tools/probability-a-quiz/build.py: a teaching tool's engine, cut from its tool-shell source and wrapped;
     the quizzes' question makers; then the linear family's ws/common.js, the functions family's ws/fcom.js, the
     fractions family's ws/frc.js and this family's ws/prob.js and ws/prs.js. Change a tool's maths or these files,
     then re-run build.py and tools/worksheet-frame/rebuild.py . plan-run-and-judge-a-simulation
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
ENG.sn = (function(HOOK){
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
  const STORE = "mmt.standIn.v1";
  const TABS = [1, 2, 3, 4, 5];
  const TAG = { 1:"Full set", 2:"Build one", 3:"Tomorrow", 4:"What’s in the bag?", 5:"What’s wrong with it?" };
  const SET0 = { tab:1, lvl:"a", form:"p", foe:"team" };
  const IC = {
    set:`<circle cx="7" cy="7" r="4"/><circle cx="17" cy="7" r="4"/><circle cx="7" cy="17" r="4"/><circle cx="17" cy="17" r="4" stroke-dasharray="2.6 2.600"/>`,
    build:`<rect x="3" y="3" width="8" height="8" rx="1.600"/><rect x="13" y="3" width="8" height="8" rx="1.600" opacity=".55"/><rect x="3" y="13" width="8" height="8" rx="1.600" opacity=".55"/><rect x="13" y="13" width="8" height="8" rx="1.600"/><path d="M5.200 7l1.500 1.500L9 5.800M15.200 17l1.500 1.500 2.300-2.700"/>`,
    gift:`<rect x="3.500" y="10" width="17" height="10.500" rx="1"/><path d="M2.500 10h19V6.500h-19zM12 6.500v14M12 6.500c-2-4-6-4-6-1.500 0 1.500 3 1.500 6 1.500zM12 6.500c2-4 6-4 6-1.500 0 1.500-3 1.500-6 1.500z"/>`,
    bag:`<path d="M8.500 6.500C4 10 3 14 4 18.500c.500 2 2 2.500 8 2.500s7.500-.500 8-2.500c1-4.500 0-8.500-4.500-12M8.500 6.500L7 3h10l-1.500 3.500z"/><path d="M10 12.200c.300-2.600 4.200-2.400 4 .200-.100 1.500-2 1.500-2 3.100M12 18v.100"/>`,
    lens:`<circle cx="10.500" cy="10.500" r="7"/><path d="M15.800 15.800L21 21M8 8l5 5M13 8l-5 5"/>`
  };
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


  /* ================= chance/bag.js: bags, counters, socks and lollies, and what happens when you keep one (the Probability series) =================
     After crowd.js. A thing is red (R) or blue (B); for prizes, W is a prize and L is not. Keeping what you took changes the bag, so the second chance depends on the first.
       CL colours · lookC(c, t) how one strip of a person looks: person = figH(x, y, h, [lookC(first), lookC(second)]) · bagOf(r, b) the things in a bag, reds first, numbered
       thingH(kind, x, y, s, c, number) a counter, sock or lolly, s tall · bagS(sp, key, box, things, kind, o) the bag, drawer or jar they are in (a thing with out: true is an empty place) · pairH two counters side by side
       pairF(box, n, o) · pairG(sp, key, F, items, o) the grid of every pair: first down the side, second along the top. o = { win(i, j), g how much is filled in, s how strongly the winners are marked, d how far the diagonal has dropped out }
       stepF(box, C, D) · stepS(sp, F, c1, y1, y2, o) the square cut down for the first and across for the second: a straight cut if the second chance is always the same, a step if it isn’t
     ================= */
  const CL = { R:["#dc2626", "#991b1b", "#fee2e2", "red"], B:["#2563eb", "#1e40af", "#dbeafe", "blue"], W:["#22c55e", "#15803d", "#dcfce7", "prize"], L:["#ffffff", "#94a3b8", "#f8fafc", "nothing"] };
  const lookC = (c, t) => { if(!c || t != null && t <= 0) return LK0; const f = CL[c][0], e = c === "L" ? PEDGE : f; return t == null || t >= 1 ? [f, e] : [mixC(PWAIT, f, t), mixC(PWAIT, e, t)]; };
  const bagOf = (r, b) => [...Array(r + b).keys()].map(i => ({ c:i < r ? "R" : "B", t:i + 1 }));
  const gO = o => o != null && o < 1 ? ` opacity="${Math.max(0, o).toFixed(2)}"` : "";
  function counterH(x, y, s, c, t, o){ const r = s / 2, C = CL[c]; return `<g${gO(o)}><circle cx="${f1(x)}" cy="${f1(y)}" r="${f1(r * .94)}" fill="${C[0]}" stroke="${C[1]}" stroke-width="${f1(Math.max(.8, r * .12))}"/>${r > 5 ? `<circle cx="${f1(x)}" cy="${f1(y)}" r="${f1(r * .7)}" fill="none" stroke="${c === "L" ? "#cbd5e1" : "#fff"}" stroke-opacity=".5" stroke-width="${f1(Math.max(.7, r * .07))}"/>` : ""}${t != null && r >= 6.4 ? `<text x="${f1(x)}" y="${f1(y + r * .38)}" font-size="${f1(r * 1.08)}" text-anchor="middle" class="ui" fill="${c === "L" ? "#475569" : "#fff"}">${t}</text>` : ""}</g>`; }
  const sockH = (x, y, s, c, t, o) => { const C = CL[c]; return `<g transform="translate(${f1(x)} ${f1(y)}) scale(${(s / 100).toFixed(4)})"${gO(o)}><path d="M-22 -46H14V6Q14 14 21 17L34 23Q47 30 42 41Q37 50 24 46L-10 33Q-22 28 -22 14Z" fill="${C[0]}" stroke="${C[1]}" stroke-width="5" stroke-linejoin="round"/><path d="M-22 -32H14M-22 -20H14" stroke="#fff" stroke-width="6" stroke-opacity=".75"/><path d="M30 22Q24 32 29 47" stroke="#fff" stroke-width="4.500" stroke-opacity=".6" fill="none"/></g>`; };
  const lollyH = (x, y, s, c, t, o) => { const C = CL[c]; return `<g transform="translate(${f1(x)} ${f1(y)}) scale(${(s / 100).toFixed(4)})"${gO(o)}><path d="M-24 0L-47 -19L-43 0L-47 19ZM24 0L47 -19L43 0L47 19Z" fill="${C[2]}" stroke="${C[1]}" stroke-width="5" stroke-linejoin="round"/><circle r="29" fill="${C[0]}" stroke="${C[1]}" stroke-width="5"/><path d="M-15 9Q-17 -13 5 -15" stroke="#fff" stroke-width="6" stroke-opacity=".7" stroke-linecap="round" fill="none"/></g>`; };
  const THING = { bag:counterH, sock:sockH, lolly:lollyH }, thingH = (kind, ...a) => THING[kind](...a);
  const goneH = (x, y, s) => `<circle cx="${f1(x)}" cy="${f1(y)}" r="${f1(s * .42)}" fill="#fff" fill-opacity=".6" stroke="#94a3b8" stroke-width="${f1(Math.max(1, s * .05))}" stroke-dasharray="${f1(s * .14)} ${f1(s * .1)}"/>`;
  /* what holds them; the room inside is in(b) */
  const HOLD_ = {
    bag:{ in:b => ({ x:b.x + b.w * .13, y:b.y + b.h * .27, w:b.w * .74, h:b.h * .64 }), h:b => { const { x, y, w, h } = b, X = k => f1(x + w * k), Y = k => f1(y + h * k); return `<path d="M${X(.34)} ${Y(.16)}C${X(.1)} ${Y(.3)} ${X(-.02)} ${Y(.6)} ${X(.06)} ${Y(.84)}Q${X(.12)} ${Y(.99)} ${X(.5)} ${Y(.99)}Q${X(.88)} ${Y(.99)} ${X(.94)} ${Y(.84)}C${X(1.02)} ${Y(.6)} ${X(.9)} ${Y(.3)} ${X(.66)} ${Y(.16)}Z" fill="#fef3c7" fill-opacity=".75" stroke="#b45309" stroke-width="2.4" stroke-linejoin="round"/><path d="M${X(.34)} ${Y(.16)}Q${X(.22)} ${Y(.02)} ${X(.3)} ${Y(.01)}Q${X(.5)} ${Y(.07)} ${X(.7)} ${Y(.01)}Q${X(.78)} ${Y(.02)} ${X(.66)} ${Y(.16)}Z" fill="#fde68a" stroke="#b45309" stroke-width="2.4" stroke-linejoin="round"/><path d="M${X(.3)} ${Y(.17)}H${X(.7)}" stroke="#7c2d12" stroke-width="3.4" stroke-linecap="round"/>`; } },
    sock:{ in:b => ({ x:b.x + b.w * .08, y:b.y + b.h * .06, w:b.w * .84, h:b.h * .66 }), h:b => `<rect x="${f1(b.x + b.w * .03)}" y="${f1(b.y)}" width="${f1(b.w * .94)}" height="${f1(b.h * .8)}" fill="#fff7ed" stroke="#b45309" stroke-width="2.4"/><rect x="${f1(b.x)}" y="${f1(b.y + b.h * .76)}" width="${f1(b.w)}" height="${f1(b.h * .23)}" rx="4" fill="#fdba74" stroke="#b45309" stroke-width="2.4"/><rect x="${f1(b.x + b.w * .42)}" y="${f1(b.y + b.h * .84)}" width="${f1(b.w * .16)}" height="${f1(b.h * .06)}" rx="3" fill="#7c2d12"/>` },
    lolly:{ in:b => ({ x:b.x + b.w * .1, y:b.y + b.h * .24, w:b.w * .8, h:b.h * .69 }), h:b => `<rect x="${f1(b.x + b.w * .04)}" y="${f1(b.y + b.h * .15)}" width="${f1(b.w * .92)}" height="${f1(b.h * .84)}" rx="${f1(Math.min(b.w, b.h) * .16)}" fill="#f0f9ff" stroke="#0284c7" stroke-width="2.4"/><rect x="${f1(b.x + b.w * .14)}" y="${f1(b.y)}" width="${f1(b.w * .72)}" height="${f1(b.h * .15)}" rx="4" fill="#7dd3fc" stroke="#0284c7" stroke-width="2.4"/>` }
  };
  /* where each thing sits inside; the same size for bags drawn side by side if o.n says how many places to allow for */
  function bagF(b, n, kind){ const I = HOLD_[kind].in(b), F = blockIn(I, n, { max:Math.min(I.h, I.w) * .5 }); return Object.assign(F, { at:i => { const s = seat(F, i); return { x:s.x, y:s.y, s:F.p * .92 }; } }); }
  function bagS(sp, key, b, items, kind, o){ o = o || {}; const F = bagF(b, o.n || items.length, kind); sp.push(rawS(key + "h", HOLD_[kind].h(b), { z:o.z == null ? 0 : o.z, o:o.o }), rawS(key + "i", items.map((t, i) => { const p = F.at(i); return t.out ? goneH(p.x, p.y, p.s) : thingH(kind, p.x, p.y, p.s, t.c, o.num ? t.t : null, t.o); }).join(""), { z:(o.z == null ? 0 : o.z) + 1, o:o.o })); return F; }
  /* two things side by side, h tall in all, middle at (x, y) */
  const pairH = (kind, x, y, h, a, b, o, num) => thingH(kind, x - h * .5, y, h, a.c, num ? a.t : null, o) + thingH(kind, x + h * .5, y, h, b.c, num ? b.t : null, o);

  /* ---------------- every pair ---------------- */
  function pairF(b, n, o){ o = o || {}; const u = G.u, l = u * 3.3, t = u * 3.1, h = Math.min((b.h - t - u * .3) / n, u * (o.max || 4)), w = Math.min((b.w - l - u * .3) / n, h * 1.7), W = l + w * n, H = t + h * n, x = b.x + (b.w - W) / 2 + l, y = b.y + (b.h - H) / 2 + t; return { n, x, y, w, h, W:w * n, H:h * n, X:j => x + (j + .5) * w, Y:i => y + (i + .5) * h, l, t }; }
  function pairG(sp, key, F, T, o){
    const u = G.u, n = T.length, s = Math.min(F.h * .74, F.w * .43), hs = Math.min(F.h * .84, F.w * .84, u * 1.9), num = s >= 13; let head = "", c = "", e = "";
    T.forEach((a, i) => { head += thingH(o.kind, F.x - u * .35 - hs / 2, F.Y(i), hs, a.c, a.t) + thingH(o.kind, F.X(i), F.y - u * .35 - hs / 2, hs, a.c, a.t); });
    sp.push(rawS(key + "h", head, { z:1, o:o.ho }), txS(key + "s", F.x + F.W / 2, F.y - u * .8 - hs, "second counter", { cls:"ui", fs:ft(.84), c:COL.muted, fix:true, own:true, o:o.ho }), txS(key + "f", F.x - u * .85 - hs, F.y + F.H / 2, "first counter", { cls:"ui", fs:ft(.84), c:COL.muted, fix:true, own:true, rot:-90, o:o.ho, drop:true }));
    T.forEach((a, i) => T.forEach((b, j) => {
      const g = i === 0 ? 1 : o.g == null ? 1 : seg(o.g, (i - 1) / n * .7 + j * .02, (i - 1) / n * .7 + .28 + j * .02), dg = i === j, d = dg ? o.d || 0 : 0; if(g <= 0) return; const win = o.win(i, j), m = win ? (o.s || 0) * (dg && o.d === 1 ? 0 : 1) : 0, x = F.X(j), y = F.Y(i);
      if(dg && d > 0) e += `<rect x="${f1(x - F.w / 2 + 2)}" y="${f1(y - F.h / 2 + 2)}" width="${f1(F.w - 4)}" height="${f1(F.h - 4)}" rx="5" fill="none" stroke="#cbd5e1" stroke-width="1.4" stroke-dasharray="4 4" opacity="${d.toFixed(2)}"/>`; if(d >= 1) return;
      c += `<g transform="translate(${f1(x + d * d * F.w * .3)} ${f1(y + d * d * F.h * 1.3)}) rotate(${f1(d * 24)})" opacity="${(g * (1 - seg(d, .2, .62)) * (o.dim ? o.dim(i, j) : 1)).toFixed(2)}"><rect x="${f1(-F.w / 2 + 1)}" y="${f1(-F.h / 2 + 1)}" width="${f1(F.w - 2)}" height="${f1(F.h - 2)}" rx="${f1(Math.min(6, F.h * .2))}" fill="${mixC("#ffffff", "#bbf7d0", m)}" stroke="${mixC("#94a3b8", "#15803d", m)}" stroke-width="1.4"/>${pairH(o.kind, 0, 0, s, a, b, null, num)}</g>`;
    }));
    sp.push(rawS(key + "e", e, { z:1 }), rawS(key + "c", c, { z:2 }));
  }

  /* ---------------- the square with a step ---------------- */
  function stepF(b, C, D, o){ o = o || {}; const u = G.u, side = u * (o.side || 4.9), T = u * 2.9, W0 = b.w - side * 2, H0 = b.h - T - u * (o.bot || .5), p = Math.min(W0 / C, H0 / D), w = C * p, h = D * p; return { p, C, D, w, h, side, x:b.x + side + (W0 - w) / 2, y:b.y + T + Math.max(0, (H0 - h) / 2) }; }
  /* c1: how far across (0 to 1) the first cut is; y1 and y2: how far down (0 to 1) the second cut is on each side.
     o = { q:[first, second on the left, second on the right], each [how many, out of how many] as it is counted, c:["R", "B"], words:[top left, top right, sides], o, so how strongly the two side labels show } */
  const cntW = (a, fs) => { const p = rat(a[0], a[1]); return S.set.form === "f" || !ends10(p) ? fracW(vs(a[0]), vs(a[1]), fs * .9) : txW(cT(p), fs) + fs * .3; };
  function cntS(sp, key, x, y, a, o){ const p = rat(a[0], a[1]), fs = o.fs; if(S.set.form === "f" || !ends10(p)) fracS(sp, key, x, y, vs(a[0]), vs(a[1]), { fs:fs * .9, c:o.c, o:o.o, halo:false }); else sp.push(txS(key + "t", x, y + fs * .35, cT(p), { fs, c:o.c, o:o.o, fix:true, own:true, halo:false })); }
  function stepS(sp, F, c1, y1, y2, o){
    const u = G.u, op = o.o == null ? 1 : o.o, so = op * (o.so == null ? 1 : o.so), X = F.x + F.w * c1, x1 = F.x + F.w, yb = F.y + F.h, Y1 = F.y + F.h * y1, Y2 = F.y + F.h * y2, dk = c => c === "L" ? [CL.L[0], COL.muted, CL.L[2]] : CL[c], A = dk(o.c[0]), B = dk(o.c[1]), R = (x, y, a, b, f) => `<rect x="${f1(x)}" y="${f1(y)}" width="${f1(Math.max(0, a - x))}" height="${f1(Math.max(0, b - y))}" fill="${f}"/>`; if(op <= 0) return;
    sp.push(rawS("sqf", R(F.x, F.y, X, Y1, A[2]) + R(X, F.y, x1, Y2, A[2]) + R(F.x, Y1, X, yb, B[2]) + R(X, Y2, x1, yb, B[2]), { z:0, o:op }));
    sp.push(rawS("sqe", `<rect x="${f1(F.x)}" y="${f1(F.y)}" width="${f1(F.w)}" height="${f1(F.h)}" fill="none" stroke="${COL.line}" stroke-width="2.4"/><line x1="${f1(X)}" y1="${f1(F.y)}" x2="${f1(X)}" y2="${f1(yb)}" stroke="${COL.line}" stroke-width="2.8"/><path d="M${f1(F.x - u * .3)} ${f1(Y1)}H${f1(X)}V${f1(Y2)}H${f1(x1 + u * .3)}" fill="none" stroke="${COL.times}" stroke-width="4.6" stroke-linejoin="round"/>`, { z:3, o:op }));
    /* the first chance, along the top: each label over its own side, moved apart when they would touch */
    const fT = ft(.9), LB = [[F.x, X, o.q[0], o.words[0], A[1]], [X, x1, [o.q[0][1] - o.q[0][0], o.q[0][1]], o.words[1], B[1]]].map(([p, r, v, w, cl]) => { const ww = txW(w, ft(.82), "ui"), fw = cntW(v, fT); return { p, r, v, w, cl, ww, fw, tot:ww + u * .35 + fw, m:(p + r) / 2, on:r - p > 3 }; }), lo = F.x - F.side + 2, hi = x1 + F.side - 2; LB.forEach(z => { z.x = clamp(z.m - z.tot / 2, lo, hi - z.tot); }); if(LB[0].on && LB[1].on){ const g = LB[0].x + LB[0].tot + u - LB[1].x; if(g > 0){ LB[0].x = Math.max(lo, LB[0].x - g / 2); LB[1].x = Math.min(hi - LB[1].tot, Math.max(LB[1].x, LB[0].x + LB[0].tot + u)); LB[0].x = Math.max(lo, Math.min(LB[0].x, LB[1].x - u - LB[0].tot)); } }
    LB.forEach((z, i) => { if(!z.on) return; braceS(sp, "sbt" + i, "t", F.y - u * .38, z.p, z.r, { c:z.cl, o:op }); sp.push(txS("swt" + i, z.x, F.y - u * 1.5, z.w, { a:"start", cls:"ui", fs:ft(.82), c:z.cl, fix:true, own:true, o:op })); cntS(sp, "sct" + i, z.x + z.ww + u * .35 + z.fw / 2, F.y - u * 1.78, z.v, { fs:fT, c:z.cl, o:op }); });
    /* the second chance, down each side */
    [[F.x, Y1, o.q[1], -1], [x1, Y2, o.q[2], 1]].forEach(([x, y, v, d], i) => { if(!LB[i].on) return; const X0 = x + d * u * .4, r = Math.min(u * .42, Math.max(0, y - F.y) / 2); if(y - F.y > 3) sp.push(rawS("sbs" + i, `<path d="M${f1(X0)} ${f1(F.y + 1)}h${f1(d * r)}V${f1(y - 1)}h${f1(-d * r)}" fill="none" stroke="${A[1]}" stroke-width="2.4" stroke-linejoin="round"/>`, { z:1, o:op })); const cx = x + d * (F.side + u * .85) / 2, m = clamp((F.y + y) / 2, F.y + u * 1.1, yb - u * 1.8), fw = F.side - u * 1.1; sp.push(txS("sws" + i, cx, m - u * .6, o.words[2], { cls:"ui", fs:Math.min(ft(.82), fw / txW(o.words[2], 1, "ui")), c:A[1], fix:true, own:true, o:so })); cntS(sp, "scs" + i, cx, m + u * .75, v, { fs:Math.min(ft(1.04), ft(1.04) * fw / cntW(v, ft(1.04))), c:A[1], o:so }); });
  }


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
    sp.push(rawS(key, s, { z:1, o:o.o }), { t:"nums", k:key + "n", list:L, fs:u * .84, o:o.o == null ? 1 : o.o, z:1 }); if(o.xl) sp.push(txS(key + "l", F.x + F.W / 2, F.y + u * 2.5, o.xl, { cls:"ui", fs:Math.min(ft(.9), F.W / txW(o.xl, 1, "ui")), c:COL.muted, fix:true, own:true, o:o.o }));
  }
  const countM = L => { const m = new Map(); L.forEach(v => m.set(v, (m.get(v) || 0) + 1)); return m; }, meanL = L => L.length ? L.reduce((a, v) => a + v, 0) / L.length : 0;
  /* a small triangle under an axis, pointing at a value */
  const pinS2 = (sp, key, x, y, t, c, o) => { const u = G.u; o = o || {}; sp.push(rawS(key, `<path d="M${f1(x)} ${f1(y)}l${f1(u * .5)} ${f1(u * .8)}h${f1(-u)}z" fill="${c}"/>`, { z:4, o:o.o })); if(t) sp.push(txS(key + "t", o.tx == null ? x : o.tx, y + u * 1.75, t, { cls:"ui", fs:ft(.95), c, fix:true, own:true, o:o.o, cnt:true })); };


  /* ================= chance/standin.js: things that stand in for a chance: a coin, a die, digits, a spinner (the Probability series) =================
     After things.js and share.js. A stand-in gives one of n equally likely results, numbered 0 to n − 1.
       DEV[kind] = { n, one, many, use, take, face(i) }: coin, die, digit (0 to 9), two (00 to 99), spin3, spin4, spin5
       faceH(kind, x, y, s, i, c) one result drawn s tall; c = [fill, edge] when it has a meaning, null when it hasn’t
       YES / NO the colours for “it came off” and “it didn’t” · rollD(kind) one real random result
       faceF(box, kind) where every result goes when they are all laid out, and facesS draws them, o = { on(i) → true / false / null, g from 0 to 1 }
       stickerH(i, x, y, s, o) ten stickers to collect, the last one a gold crown; o.ghost for one that is still missing
     ================= */
  const pad2 = i => String(i).padStart(2, "0"), DEV = {
    coin:{ n:2, one:"flip", many:"flips", use:"a coin", take:"Flip a coin", face:i => ["heads", "tails"][i] },
    die:{ n:6, one:"roll", many:"rolls", use:"a die", take:"Roll a die", face:i => String(i + 1) },
    digit:{ n:10, one:"digit", many:"digits", use:"the digits 0 to 9", take:"Take a digit from 0 to 9", face:i => String(i) },
    two:{ n:100, one:"number", many:"numbers", use:"the numbers 00 to 99", take:"Take a number from 00 to 99", face:pad2 },
    spin3:{ n:3, one:"spin", many:"spins", use:"a spinner with 3 equal parts", take:"Spin a spinner with 3 equal parts", face:i => String(i + 1) },
    spin4:{ n:4, one:"spin", many:"spins", use:"a spinner with 4 equal parts", take:"Spin a spinner with 4 equal parts", face:i => String(i + 1) },
    spin5:{ n:5, one:"spin", many:"spins", use:"a spinner with 5 equal parts", take:"Spin a spinner with 5 equal parts", face:i => String(i + 1) }
  };
  const YES = ["#bbf7d0", "#15803d"], NO = ["#ffffff", "#94a3b8"], rollD = kind => Math.floor(luck() * DEV[kind].n);
  const tileH = (x, y, s, t, c) => `<rect x="${f1(x - s / 2)}" y="${f1(y - s / 2)}" width="${f1(s)}" height="${f1(s)}" rx="${f1(s * .2)}" fill="${c[0]}" stroke="${c[1]}" stroke-width="${f1(Math.max(1, s * .06))}"/><text x="${f1(x)}" y="${f1(y + s * (t.length > 1 ? .2 : .24))}" font-size="${f1(s * (t.length > 1 ? .56 : .7))}" text-anchor="middle" class="ui" font-weight="800" fill="${c[1] === NO[1] ? "#475569" : c[1]}">${t}</text>`;
  function faceH(kind, x, y, s, i, c){
    const k = c || NO; if(kind === "coin") return coinH(x, y, s * .48, i ? "T" : "H") + (c ? `<circle cx="${f1(x)}" cy="${f1(y)}" r="${f1(s * .56)}" fill="none" stroke="${c[1]}" stroke-width="${f1(Math.max(1.4, s * .07))}"/>` : "");
    if(kind === "die") return dieH(x, y, s, i + 1, k[1] === NO[1] ? "#64748b" : k[1]).replace(`fill="#fff"`, `fill="${k[0]}"`); if(kind.startsWith("spin")) return `<circle cx="${f1(x)}" cy="${f1(y)}" r="${f1(s * .48)}" fill="${k[0]}" stroke="${k[1]}" stroke-width="${f1(Math.max(1.2, s * .07))}"/><text x="${f1(x)}" y="${f1(y + s * .22)}" font-size="${f1(s * .62)}" text-anchor="middle" class="ui" font-weight="800" fill="${k[1] === NO[1] ? "#475569" : k[1]}">${i + 1}</text>`;
    return tileH(x, y, s, DEV[kind].face(i), k);
  }
  /* every result laid out: one row or two, or a square of a hundred, or a spinner’s parts */
  function faceF(b, kind, o){
    o = o || {}; const u = G.u, n = DEV[kind].n; if(kind.startsWith("spin")){ const r = Math.min(b.w, b.h) / 2 * .96, x = b.x + b.w / 2, y = b.y + b.h / 2; return { spin:1, n, r, cx:x, cy:y, s:r * .5, at:i => { const a = ((i + .5) / n * 2 - .5) * Math.PI; return [x + r * .62 * Math.cos(a), y + r * .62 * Math.sin(a)]; }, hit:p => { const dx = p[0] - x, dy = p[1] - y; if(Math.hypot(dx, dy) > r) return -1; return Math.floor(((Math.atan2(dy, dx) / Math.PI + .5 + 2) % 2) / 2 * n); } }; }
    const mx = kind === "two" ? u * 2.4 : o.max || u * 4.6, F = (kind === "two" ? [10] : n === 10 ? [10, 5] : n === 6 ? [6, 3] : [n]).map(c => blockIn(b, n, { max:mx, cols:c })).reduce((a, z) => z.p > a.p + 1e-6 ? z : a), at = i => { const s = seat(F, i), last = n - F.cols * Math.floor((n - 1) / F.cols), row = Math.floor(i / F.cols); return [s.x + (row === F.rows - 1 && kind !== "two" ? (F.cols - last) * F.p / 2 : 0), s.y]; }; return { n, s:F.p * (kind === "two" ? .94 : .84), p:F.p, F, at, hit:p => { for(let i = 0; i < n; i++){ const a = at(i); if(Math.abs(p[0] - a[0]) <= F.p / 2 && Math.abs(p[1] - a[1]) <= F.p / 2) return i; } return -1; } };
  }
  function facesS(sp, key, F, kind, o){
    let s = ""; if(F.spin){ for(let i = 0; i < F.n; i++){ const a = (i / F.n * 2 - .5) * Math.PI, z = ((i + 1) / F.n * 2 - .5) * Math.PI, v = o.on(i), c = v == null ? ["#f1f5f9", "#475569"] : v ? YES : ["#ffffff", "#475569"], m = F.at(i); s += `<path d="M${f1(F.cx)} ${f1(F.cy)}L${f1(F.cx + F.r * Math.cos(a))} ${f1(F.cy + F.r * Math.sin(a))}A${f1(F.r)} ${f1(F.r)} 0 0 1 ${f1(F.cx + F.r * Math.cos(z))} ${f1(F.cy + F.r * Math.sin(z))}Z" fill="${c[0]}" stroke="#475569" stroke-width="2" stroke-linejoin="round"/>${o.num === false ? "" : `<text x="${f1(m[0])}" y="${f1(m[1] + F.r * .1)}" font-size="${f1(F.r * .3)}" text-anchor="middle" class="ui" font-weight="800" fill="${c[1]}">${i + 1}</text>`}`; } sp.push(rawS(key, s, { z:1, o:o.o })); return; }
    for(let i = 0; i < F.n; i++){ const a = F.at(i), v = o.on(i); s += faceH(kind, a[0], a[1], F.s, i, v ? YES : v == null ? null : NO); } sp.push(rawS(key, s, { z:1, o:o.o }));
  }
  /* a spinner’s pointer, stopped in part i (z from 0 to 1 says where in it); t from 0 to 1 while it turns */
  const pointH = (x, y, r, n, i, z, t) => { const e = 1 - Math.pow(1 - clamp(t, 0, 1), 2.4), q = ((i + .2 + .6 * z) / n * 360 + 720) * e, a = (q - 90) * Math.PI / 180, nx = -Math.sin(a) * r * .07, ny = Math.cos(a) * r * .07; return `<path d="M${f1(x + r * .9 * Math.cos(a))} ${f1(y + r * .9 * Math.sin(a))}L${f1(x + nx)} ${f1(y + ny)}L${f1(x - nx)} ${f1(y - ny)}Z" fill="#0f172a"/><circle cx="${f1(x)}" cy="${f1(y)}" r="${f1(r * .1)}" fill="#0f172a"/>`; };

  /* ---------------- stickers ---------------- */
  const pet = [0, 1, 2, 3, 4].map(i => { const a = (i / 5 * 2 - .5) * Math.PI; return `<circle cx="${f1(20 * Math.cos(a))}" cy="${f1(20 * Math.sin(a))}" r="14"/>`; }).join(""), ray = [...Array(8).keys()].map(i => { const a = i / 4 * Math.PI; return `M${f1(25 * Math.cos(a))} ${f1(25 * Math.sin(a))}L${f1(36 * Math.cos(a))} ${f1(36 * Math.sin(a))}`; }).join("");
  const STK = [
    ["star", "#facc15", "#a16207", `<path d="M${[...Array(10).keys()].map(i => { const a = (i / 5 - .5) * Math.PI, k = i % 2 ? 16 : 36; return `${f1(k * Math.cos(a))} ${f1(k * Math.sin(a) + 3)}`; }).join("L")}Z"/>`], ["heart", "#f87171", "#b91c1c", `<path d="M0 34C-44 4 -36 -30 -16 -30Q-4 -30 0 -16Q4 -30 16 -30C36 -30 44 4 0 34Z"/>`],
    ["moon", "#a5b4fc", "#4338ca", `<path d="M10 -34A34 34 0 1 0 32 18A30 30 0 0 1 10 -34Z"/>`], ["leaf", "#86efac", "#15803d", `<path d="M-26 24Q-34 -26 32 -32Q36 28 -12 26Z"/><path d="M-32 32L8 -8" fill="none"/>`],
    ["fish", "#7dd3fc", "#0369a1", `<path d="M-16 0L-38 -20V20Z"/><ellipse cx="6" cy="0" rx="28" ry="19"/><circle cx="19" cy="-5" r="2.500" fill="#0c4a6e" stroke="none"/>`], ["sun", "#fdba74", "#c2410c", `<circle r="17"/><path d="${ray}" fill="none"/>`],
    ["flower", "#d8b4fe", "#7e22ce", `${pet}<circle r="10" fill="#fef08a"/>`], ["drop", "#67e8f9", "#0e7490", `<path d="M0 -36Q26 2 26 12A26 24 0 0 1 -26 12Q-26 2 0 -36Z"/>`], ["kite", "#f9a8d4", "#be185d", `<path d="M0 -36L22 -8L0 24L-22 -8Z"/><path d="M0 24Q12 28 2 34Q-8 38 4 42" fill="none"/>`],
    ["crown", "#fbbf24", "#92400e", `<path d="M-32 24V-18L-15 2L0 -28L15 2L32 -18V24Z"/>`]
  ];
  function stickerH(i, x, y, s, o){ o = o || {}; const k = STK[i], g = o.ghost; return `<g transform="translate(${f1(x)} ${f1(y)}) scale(${(s / 100).toFixed(4)})"${gO(o.o)}><circle r="46" fill="${g ? "#f8fafc" : "#fff"}" stroke="${g ? "#94a3b8" : k[2]}" stroke-width="${g ? 3 : 4.5}"${g ? ` stroke-dasharray="10 8"` : ""}/><g transform="scale(.82)" fill="${g ? "#e2e8f0" : k[1]}" stroke="${g ? "#cbd5e1" : k[2]}" stroke-width="4.500" stroke-linejoin="round" stroke-linecap="round">${g ? k[3].replace(/fill="#[^"]+"/g, `fill="#cbd5e1"`) : k[3]}</g></g>`; }
  /* a packet from the lucky dip, torn open when open is 1 */
  const packH = (x, y, s, open) => { const w = s * .36, h = s * .46; return `<g transform="translate(${f1(x)} ${f1(y)})"><path d="M${f1(-w)} ${f1(-h)}${[...Array(8).keys()].map(i => `L${f1(-w + (i + .5) * w / 4)} ${f1(-h + (i % 2 ? 0 : s * .05))}`).join("")}L${f1(w)} ${f1(-h)}V${f1(h)}H${f1(-w)}Z" fill="#c4b5fd" stroke="#6d28d9" stroke-width="${f1(Math.max(1.2, s * .035))}" stroke-linejoin="round"/><path d="M${f1(-w)} ${f1(-h * .62)}H${f1(w)}M${f1(-w)} ${f1(h * .7)}H${f1(w)}" stroke="#6d28d9" stroke-width="${f1(Math.max(.8, s * .02))}" stroke-dasharray="${f1(s * .05)} ${f1(s * .04)}"/><text y="${f1(s * .15)}" font-size="${f1(s * .42)}" text-anchor="middle" class="ui" font-weight="900" fill="#fff" stroke="#6d28d9" stroke-width="${f1(s * .02)}">${open ? "" : "?"}</text></g>`; };

  /* ---------------- tab 1: how many packets until you have the full set? ---------------- */
  /* w: how often each sticker comes, as parts of the whole · k: the stand-in, and m: which sticker each result means (−1: go again) · cl: answers to choose from, the right one first · sure: ask for 90% instead of the average */
  const Q1 = {
    a:[{ w:[1, 1, 1, 1], k:"spin4", m:[0, 1, 2, 3], cl:[8, 4, 12, 20] }, { w:[1, 1, 1], k:"die", m:[0, 0, 1, 1, 2, 2], cl:[5.5, 3, 9, 15] }, { w:[1, 1, 1, 1, 1], k:"digit", m:[0, 0, 1, 1, 2, 2, 3, 3, 4, 4], cl:[11, 5, 7, 20] }],
    b:[{ w:[1, 1, 1, 1, 1, 1], k:"die", m:[0, 1, 2, 3, 4, 5], cl:[15, 6, 10, 36] }, { w:[1, 1, 1, 1], k:"die", m:[0, 1, 2, 3, -1, -1], cl:[8, 4, 12, 20] }, { w:[1, 1, 1, 1, 1], k:"spin5", m:[0, 1, 2, 3, 4], cl:[11, 5, 7, 20] }],
    c:[{ w:[2, 2, 1], k:"digit", m:[0, 0, 0, 0, 1, 1, 1, 1, 2, 2], cl:[6.5, 3, 4, 12] }, { w:[1, 1, 1, 1, 1, 1], k:"die", m:[0, 1, 2, 3, 4, 5], cl:[23, 6, 15, 36], sure:1 }, { w:[1, 1, 1, 1, 1, 1, 1, 1], k:"digit", m:[-1, 0, 1, 2, 3, 4, 5, 6, 7, -1], cl:[22, 8, 14, 40] }, { w:[1, 1, 1, 1], k:"spin4", m:[0, 1, 2, 3], cl:[13, 4, 8, 20], sure:1 }]
  };
  const mk1 = (z, l) => ({ tab:1, l, w:z.w, k:z.k, m:z.m, cl:z.cl, sure:z.sure || 0 });
  /* the average number of packets, and the chance of a full set by packet t, exactly: take the stickers that are still missing in every possible way */
  function subs(P, f){ let a = 0; const go = (i, s, r) => { if(i === P.length){ if(r) a += (r % 2 ? 1 : -1) * f(s); return; } go(i + 1, s, r); go(i + 1, s + P[i], r + 1); }; go(0, 0, 0); return a; }
  const avg1 = P => subs(P, s => 1 / s), by1 = (P, t) => t < P.length ? 0 : 1 - subs(P, s => Math.pow(Math.max(0, 1 - s), t)), least1 = (P, v) => { let t = P.length; while(by1(P, t) < v - 1e-12) t++; return t; };
  const THOU = new Map(), keepT = (key, f) => { let v = THOU.get(key); if(!v){ if(THOU.size > 40) THOU.clear(); v = f(); THOU.set(key, v); } return v; };
  function packet1(q){ const f = []; let s = -1; while(s < 0){ const i = rollD(q.k); f.push(i); s = q.m[i]; } return { f, s, z:luck() }; }
  function go1(n, W, fr){ const c = Array(n).fill(0); let left = n, t = 0; while(left){ let r = luck() * W[n], i = 0; while(r >= W[i + 1]) i++; t++; if(++c[i] === fr) left--; } return t; }
  const cumW = w => w.reduce((a, v) => a.concat(a[a.length - 1] + v), [0]).map((v, i, a) => i ? v : 0), run1 = (w, m, fr) => { const c = cumW(w), W = c.concat(); W[w.length] = c[w.length]; return [...Array(m)].map(() => go1(w.length, W, fr || 1)); };
  const stk1 = (q, i) => q.w[i] < Math.max(...q.w) ? 9 : i, rare1 = q => q.w.some(v => v !== q.w[0]);
  function derive1(q){ const n = q.w.length, T = q.w.reduce((a, b) => a + b, 0), P = q.w.map(v => v / T), mean = avg1(P), buy = Math.round(mean), n90 = least1(P, .9), n97 = least1(P, .97), all = keepT(qSig(q), () => { let a; for(let i = 0; i < 60; i++){ a = run1(q.w, 1000); if(!q.sure || a.filter(v => v <= n90).length >= 900 && a.filter(v => v < n90).length < 900) break; } return a; }); return { n, T, P, p:q.w.map(v => rat(v, T)), mean, buy, pb:by1(P, buy), n90, n97, all, got:all.filter(v => v <= buy).length, m90:all.filter(v => v <= n90).length, hi:least1(P, .996) }; }
  const pk1 = v => v === 5.5 ? "5 or 6" : v === 6.5 ? "6 or 7" : vs(v), setW = n => ["both", "all three", "all four", "all five", "all six", "all seven", "all eight", "all nine", "all ten"][n - 2] || `all ${n}`;
  /* what could stand in for one packet, the right one first */
  function stand1(q, R){
    const n = R.n, D = DEV[q.k], each = q.m.filter(v => v === 0).length, skip = q.m.some(v => v < 0), rare = rare1(q);
    const right = q.k === "coin" ? "A coin: heads is one sticker, and tails is the other" : q.k.startsWith("spin") ? `A spinner with ${n} equal parts` : q.k === "die" ? skip ? `A die: 1 to ${n} are the stickers, and ${n === 5 ? "6 means" : "5 or 6 means"} roll again` : each === 1 ? "A die: one number for each sticker" : "A die: two numbers for each sticker" : rare ? `The digits 0 to 9: ${q.w.map((v, i) => wN(q.m.filter(x => x === i).length)).slice(0, -1).join(", ")}, and ${wN(q.m.filter(x => x === n - 1).length)} for the rare one` : skip ? `The digits 1 to ${n}. ${n === 9 ? "Skip a 0" : "Skip a 0 or a 9"}`.replace("Skip a 0 or a 9", n === 8 ? "Skip a 0 or a 9" : "Skip the others") : each === 1 ? "The digits 0 to 9: one digit for each sticker" : "The digits 0 to 9: two digits for each sticker";
    const why = rare ? "the rare one is still rare, and the others are equally likely." : skip ? `the ${n} stickers are still equally likely. ${q.k === "die" ? "Rolling again" : "Skipping"} doesn’t change that.` : `there are ${n} results, all equally likely, just like the stickers.`, tot = ["The total of two dice", "Some totals come up more often than others. The stickers are all equally likely."];
    const W = rare ? [[`${q.k === "digit" && n === 3 ? "A die: two numbers for each sticker" : "A spinner with 4 equal parts"}`, "Then the rare one wouldn’t be rare."], ["The total of two dice, with 2 for the rare one", "The other totals aren’t equally likely, but the other stickers are."]]
      : n === 2 ? [["The total of two dice, odd or even"], ["A die: 6 is the first sticker", "Then the second sticker comes up five times as often."]]
      : n === 3 ? [["Two coins: 0, 1 or 2 heads", "One head comes up twice as often as no heads or two heads."], ["A coin: heads, tails, or on its edge", "It hardly ever lands on its edge. The stickers are equally likely."]]
      : n === 4 && skip ? [["A die: 1 to 4 are the stickers, and 5 and 6 are sticker 4 too", "Then sticker 4 comes up three times as often as the others."], tot]
      : n === 4 ? [["A coin: heads or tails", "That gives only two results, and there are four stickers."], tot]
      : n === 5 ? [["A die: 1 to 5 are the stickers, and 6 is sticker 5 too", "Then sticker 5 comes up twice as often as the others."], ["Four coins: count the heads", "0 to 4 heads is five results, but 2 heads comes up far more often than 0."]]
      : n === 6 ? [["A coin: heads means a new sticker", "The chance of a new sticker changes as you go. A coin always gives a half."], tot]
      : [[`The digits 0 to 9, with the spare digits as sticker ${n} too`, `Then sticker ${n} comes up more often than the others.`], tot];
    if(n === 2) W[0] = ["The digits 0 to 9: 0 is the first sticker", "Then the second sticker comes up nine times as often."]; return { right, W, why, D };
  }

  const chunk1 = (L, n) => { const o = []; for(let i = 0; i < L.length; i += n) o.push(L.slice(i, i + n)); return o; };
  function steps1(add0, q, R){
    const add = mixAdd(add0, q), { n } = R, A = setW(n), rare = rare1(q), sure = q.sure, Z = stand1(q, R), call = askN(sure ? `How many packets would you need to open to be <b>90% sure</b> of ${A} stickers?` : `You open packets until you have ${A} stickers. How many packets would you expect that to take, on average?`, q.cl.map(v => [v]), v => sure ? pk1(v) : `About ${pk1(v)}`, { n:4, hold:true });
    const cw = Object.fromEntries(call.opts.map(o => [o[0], o[1].replace("About", "about")]));
    add("call", "Call it", rare ? "One sticker is rare. Commit before you open anything." : `The ${wN(n)} stickers are equally likely. Commit before you open anything.`, { dur:900, ask:call });
    add("stand", "Find a stand-in", "We can’t buy thousands of packets. Something else can stand in for one.", { dur:900, ask:askD("Which of these could stand in for opening one packet?", [[Z.right, Yes(Z.why)], ...Z.W]), w:[SENT(`A stand-in has <b>the same chances</b>. It doesn’t have to look the same.`, { gate:"stand" })] });
    add("trial", "What is one go?", "One run of a simulation is called a trial. We’ll call it a go.", { dur:900, ask:askD("What should one go be?", [[`Open pretend packets until you have ${A}. Write down how many it took.`, Yes("that is the whole story, once, with one number to write down.")], [`Open ${wN(n)} pretend packets. Write down how many are different.`, "That answers another question. We want to know how many packets it takes."], ["Open one pretend packet. Write down the sticker.", "That is only one packet. A go has to run until the set is full."]]), w:[SENT(`One go: open until the set is full, then write down the number of packets.`, { gate:"trial" })] });
    add("do", "Do it", "Open pretend packets until the set is full.", { dur:900, side:doCard1, sideKey:"do", hands:true, w:[SENT(() => { const L = needLive(), O = ours1(q), a = L.done.concat(O); return a.length ? `${gosW(a.length)}: ${vs(meanL(a), 1)} packets on average.` : curId() === "do" ? "No goes yet." : "We didn’t try it ourselves."; }, { live:true })] });
    add("many", "1,000 goes", `Each column counts the goes that took that many packets.`, { dur:3200, ask:askD(`Our 1,000 goes averaged ${vs(meanL(R.all), 1)} packets. If you buy ${R.buy}, are you ${sure ? "90% sure" : "sure"} of the full set?`, [[`No: only about ${vs(Math.round(R.got / 10))} in every 100 goes had it by then`, Yes(`${vs(R.got)} of our 1,000 goes had ${A} by packet ${R.buy}. The average isn’t a promise.`)], [`Yes: ${R.buy} is about the average`, `Look at the columns after ${R.buy}. Many goes took longer.`], [`No: only about ${vs(Math.round(R.got / 20))} in every 100 goes had it by then`, `Look at how much of the picture is at ${R.buy} or before.`]], { ms:2600 }), w:[LINE(`1,000 goes: ${NUM(vs(meanL(R.all), 2))} on average`), LINE(`By packet ${R.buy}: ${kn(R.got)} goes, or ${p1n(R.got / 1000)}`, { gate:"many" })] });
    if(sure) add("sure", "90% sure", "", { dur:1100, back:calledBack("call", cw, call.ok), tipNow:() => told("sure") ? `The average, about ${R.buy}, only got ${p0n(R.got / 1000)}.${verdict("call", cw, call.ok)}` : "The line climbs as you open more packets.", tip:`The average, about ${R.buy}, only got ${p0n(R.got / 1000)}. You said 23. Look again.`, ask:askN("After how many packets do 90% of the goes have the full set?", [[R.n90, Yes(`by packet ${R.n90}, ${vs(R.m90)} of our 1,000 goes had it.`)], [R.buy, `That is the average. Only ${p0n(R.got / 1000)} have it by then.`], [R.n90 + n, `They do have it by then, but the line passed 90% before that.`]]), w:[LINE(`90% sure: ${NUM(R.n90)} packets`, { gate:"sure", ans:true })] });
    else if(rare){
      const w = R.T / Math.min(...q.w), i = q.w.indexOf(Math.min(...q.w)); add("why", "What holds you up?", "", { dur:1100, back:calledBack("call", cw, call.ok), tipNow:() => told("why") ? `Altogether it is ${vs(R.mean, 1)} packets on average.${verdict("call", cw, call.ok)}` : "Think about the rare one by itself.", tip:`Altogether it is ${vs(R.mean, 1)} packets on average. You said about 6 or 7. Look again.`, ask:askN(`The chance of the rare one is ${cH(R.p[i])} each time. On average, how many packets until it turns up?`, [[w, Yes(`a ${q.w[i]} in ${R.T} chance comes up once in every ${w} packets, on average.`)], [1, "Only if it were in every packet."], [w / 2, `In ${vs(w / 2)} packets you would expect only half a rare one.`]], v => vs(v)), w:[LINE(`The rare one: ${NUM(vs(w))} on average`, { gate:"why" }), LINE(`The full set: ${NUM(vs(R.mean, 1))} on average`, { gate:"why", ans:true })] });
    } else { const W = [...Array(n).keys()].map(i => n / (n - i)), wx = v => vs(v, 2); add("why", "Why so many?", "", { dur:1600, back:calledBack("call", cw, call.ok), tipNow:() => told("why") ? `The last sticker takes the longest. Altogether, about ${vs(R.mean, 1)}.${verdict("call", cw, call.ok)}` : "Each new sticker is harder to get than the one before.", tip:`The last sticker takes the longest. Altogether, about ${vs(R.mean, 1)}. You said about 12. Look again.`, ask:askN(`You have ${n - 1 === 1 ? "one of the two" : `${wN(n - 1)} of the ${wN(n)}`}. On average, how many more packets until the last one?`, [[n, Yes(`only 1 packet in ${n} has the one you need, so it turns up once in every ${n} packets, on average.`)], [1, "Only if the next packet is certain to have it."], n > 3 ? [n / 2, `In ${vs(n / 2)} packets you would expect only half of what you need.`] : n === 3 ? [2, "Only 1 packet in 3 has the one you need."] : [4, "Then only 1 packet in 4 would have the one you need."]]), w:[SENT("Add up the average waits:", { gate:"why" }), ...chunk1(W.map(wx), 5).map((c, i) => LINE(`${i ? "+ " : ""}${c.join(" + ")}`, { gate:"why" })), LINE(`${isInt(r6(R.mean * 100)) && W.every(v => isInt(r6(v * 100))) ? "=" : "≈"} ${NUM(vs(R.mean, 1))} packets`, { gate:"why", ans:true })] }); }
    add("live", "Explore", "More stickers, or friends who swap. What changes?", liveD());
  }

  /* ---------------- doing it by hand ---------------- */
  const MAX1 = 60, OURS1 = "mmt.ourSets.v1";
  function ours1(q){ try { const o = JSON.parse(NOMEM.getItem(OURS1) || "null"); return o && o.k === q.w.join() && Array.isArray(o.v) && o.v.length <= MAX1 && o.v.every(v => Number.isInteger(v) && v >= q.w.length && v <= 200) ? o.v : []; } catch(e){ return []; } }
  const putOurs1 = (q, v) => { try { if(v.length) NOMEM.setItem(OURS1, JSON.stringify({ k:q.w.join(), v })); else NOMEM.removeItem(OURS1); } catch(e){} };
  const has1 = L => new Set(L.cur.map(p => p.s)).size, full1 = L => has1(L) === S.R.n;
  function open1(L, one){
    if(full1(L)) L.cur = []; const a = L.cur.length; if(one) L.cur.push(packet1(S.q)); else while(!full1(L)) L.cur.push(packet1(S.q)); const m = L.cur.length - a; if(full1(L)) L.done.push(L.cur.length); goRun("pk", a, m, { one:1500, gap:300, len:900, all:4200 });
  }
  function ten1(L){ if(L.cur.length && !full1(L)) L.cur = []; const a = L.done.length, m = Math.min(10, MAX1 - a); L.done.push(...run1(S.q.w, m)); L.cur = []; goRun("ten", a, m, { gap:170, len:620, all:2400 }); }
  function doCard1(){
    const L = needLive(), q = S.q, O = ours1(q), r = runOf("pk"), end = full1(L), cur = r ? r.shown : L.cur.length, nd = L.done.length - (r && end ? 1 : 0), all = L.done.slice(0, runOf("ten") ? runOf("ten").shown : nd).concat(O), cap_ = L.done.length >= MAX1;
    return `<div class="vHead">${L.cur.length ? `Go ${L.done.length + (end ? 0 : 1)}` : `Go ${L.done.length + 1}`}</div>${tiles([tile("packets", cur), tile("goes", all.length), tile("average", all.length ? vs(meanL(all), 1) : "–")])}<div class="ovBtns">${chip("pk", 1, end ? "Next go" : "Open one", " go", cap_ && (end || !L.cur.length))}${chip("pkf", 1, "Finish it", "", end && cap_ || cap_ && !L.cur.length)}${chip("pk10", 1, "Ten more", "", cap_)}${chip("pk0", 1, "Start again", "", !all.length && !cur)}</div>${stepr("our1", "Our own go took", L.our, L.our <= S.R.n, L.our >= 99)}<div class="ovBtns">${chip("add1", 1, "Add our go", "", O.length >= 40)}</div>${vsay(O.length ? `${gosW(O.length)} of your own, in orange. Counts only, kept on this computer.` : `${end && !r ? `Full set after ${L.cur.length} packets.` : `Do your own: ${DEV[q.k].take.charAt(0).toLowerCase() + DEV[q.k].take.slice(1)} until the set is full.`}`, "ask")}`;
  }
  const two1 = (b, f, g) => { const u = G.u; return b.w > b.h * 1.12 ? [{ x:b.x, y:b.y, w:b.w * f, h:b.h }, { x:b.x + b.w * f + u * 1.2, y:b.y, w:b.w * (1 - f) - u * 1.2, h:b.h }] : [{ x:b.x, y:b.y, w:b.w, h:b.h * (g || .54) }, { x:b.x, y:b.y + b.h * (g || .54) + u * .5, w:b.w, h:b.h * (1 - (g || .54)) - u * .5 }]; };
  /* the album: an empty place for each sticker, filled as they come, with how many you have */
  function albumS(sp, key, b, q, C, o){
    o = o || {}; const n = q.w.length, lb = o.lab || 0; let F = null; for(let c = 1; c <= n; c++){ const r = Math.ceil(n / c), p = Math.min(b.w / c, (b.h - lb * r) / r, G.u * (o.max || 4.6)); if(!F || p > F.p + 1e-6) F = { cols:c, rows:r, p }; } const ch = F.p + lb, last = n - F.cols * (F.rows - 1), x0 = b.x + (b.w - F.cols * F.p) / 2, y0 = b.y + (b.h - F.rows * ch) / 2; let s = ""; const at = i => { const c = i % F.cols, r = Math.floor(i / F.cols); return { x:x0 + (c + .5) * F.p + (r === F.rows - 1 ? (F.cols - last) * F.p / 2 : 0), y:y0 + r * ch + F.p / 2, s:F.p * .84 }; };
    for(let i = 0; i < n; i++){ const p = at(i), c = C[i] || 0; s += stickerH(stk1(q, i), p.x, p.y, p.s, { ghost:!c }); if(c > 1) s += `<circle cx="${f1(p.x + p.s * .38)}" cy="${f1(p.y - p.s * .36)}" r="${f1(p.s * .2)}" fill="#fff" stroke="#334155" stroke-width="1.6"/><text x="${f1(p.x + p.s * .38)}" y="${f1(p.y - p.s * .29)}" font-size="${f1(p.s * .24)}" text-anchor="middle" class="ui" font-weight="800" fill="#334155">${c}</text>`; } sp.push(rawS(key, s, { z:1, o:o.o })); return Object.assign(F, { at });
  }
  /* a result, and the sticker it means */
  function dev1S(sp, key, b, q, p, t, o){
    const u = G.u, spin = q.k.startsWith("spin"), n = DEV[q.k].n; if(spin){ const F = faceF(b, q.k), s = F.r * Math.min(.62, 1.7 / n + .16); facesS(sp, key, F, q.k, { on:() => null, num:false }); sp.push(rawS(key + "s", [...Array(n).keys()].map(i => { const a = F.at(i); return stickerH(stk1(q, q.m[i]), a[0], a[1], s); }).join("") + (p ? pointH(F.cx, F.cy, F.r, n, p.f[0], p.z, t) : ""), { z:2 })); const a = p ? F.at(p.f[0]) : [F.cx, F.cy]; return { x:a[0], y:a[1], s }; }
    const s = Math.min(b.h * .74, b.w * .26, u * 4.4), y = b.y + b.h / 2, L = p ? p.f : [0], m = L.length, at = Math.min(m - 1, Math.floor(clamp(t, 0, .999) * m)), f = clamp(t, 0, 1) * m - at, x0 = b.x + b.w * .3, x1 = b.x + b.w * .7; if(!p){ sp.push(rawS(key, faceH(q.k, x0, y, s, q.k === "die" ? 4 : 7, NO), { z:1, o:.35 })); return { x:x1, y, s }; }
    const rolling = t < 1 && f < .72, v = rolling ? (L[at] + Math.floor(f * 14) * 3 + 1) % n : L[at], again = !rolling && q.m[L[at]] < 0; sp.push(rawS(key, faceH(q.k, x0, y, s, v, rolling ? NO : again ? ["#f1f5f9", "#64748b"] : ["#fff", COL.start]), { z:1 })); const tx = again ? q.k === "die" ? "roll again" : "skip it" : m > 1 && !rolling ? `after ${m === 2 ? "one" : wN(m - 1)} skipped` : ""; if(tx) sp.push(txS(key + "t", again ? x1 : x0, again ? y + u * .35 : y + s / 2 + u * 1.05, tx, { cls:"ui", fs:ft(again ? 1 : .8), c:COL.muted, fix:true, own:true })); return { x:x1, y, s, hide:rolling || again, arrow:[x0 + s * .7, x1 - s * .7, y] };
  }
  /* dots for the goes, in two colours: the tool’s and the class’s own */
  function stack1(sp, key, F, L, y, o){ const m = new Map(), at = v => Math.round(v / F.bin) * F.bin, tot = countM(L.map(z => at(z[0]))); let s = ""; L.forEach((z, i) => { const v = at(z[0]), h = m.get(v) || 0, all = tot.get(v); m.set(v, h + 1); const a = o.t ? o.t(i) : 1; if(a <= 0) return; const row = Math.floor(h / F.cols), c = Math.min(F.cols, all - row * F.cols); s += `<circle cx="${f1(clamp(F.X(v), F.X(F.lo), F.X(F.hi)) + (h % F.cols - (c - 1) / 2) * F.d)}" cy="${f1(y - (row + .5) * F.d - (1 - a) * (1 - a) * G.u * 4)}" r="${f1(F.d * .45)}" fill="${z[1]}" opacity="${Math.min(1, a * 2).toFixed(2)}"/>`; }); sp.push(rawS(key, s, { z:2 })); }
  function do1S(sp, b){
    const u = G.u, q = S.q, R = S.R, L = needLive(), r = runOf("pk"), r10 = runOf("ten"), [A, B] = two1(b, .47, .56), n = R.n, tt = r ? r.t : 1e9, st = i => r ? (tt - (i - r.from) * r.gap) / r.len : 9, C = Array(n).fill(0), O = ours1(q); let now = -1;
    L.cur.forEach((p, i) => { const t = i < (r ? r.from : 1e9) ? 9 : st(i); if(t >= .94) C[p.s]++; if(t > 0) now = i; }); const land = r ? r.shown : L.cur.length, ah = A.h * (n > 5 ? .36 : .3), F = albumS(sp, "alb", { x:A.x, y:A.y + u * 1.7, w:A.w, h:ah }, q, C), y1 = A.y + u * 1.9 + ah, sh = Math.min(A.h * .2, u * 4), dh = A.h - (y1 - A.y) - sh - u * 1.9;
    const ttl = `${land} ${land === 1 ? "packet" : "packets"}${land && C.filter(Boolean).length === n ? ": a full set" : ""}`; sp.push(txS("at", A.x + A.w / 2, A.y + u * 1.05, ttl, { cls:"ui", fs:Math.min(ft(1.05), A.w / txW(ttl, 1, "ui")), c:C.filter(Boolean).length === n ? COL.ans : COL.line, fix:true, own:true, cnt:true }));
    const p = now >= 0 ? L.cur[now] : null, t = p ? now < (r ? r.from : 1e9) ? 9 : st(now) : 0, Z = dev1S(sp, "dv", { x:A.x + A.w * .06, y:y1 + u * .3, w:A.w * .88, h:dh - u * .5 }, q, p, seg(t, 0, .55));
    if(p && t < .94 && t > .56 || p && t >= .94 && !q.k.startsWith("spin")){ const to = F.at(p.s), f = ease(seg(t, .62, .94)), done = t >= .94, X = done ? Z.x : lerp(Z.x, to.x, f), Y = done ? Z.y : lerp(Z.y, to.y, f), sz = done ? Z.s * .9 : lerp(Z.s * .9, to.s, f); if(!Z.hide || !done) sp.push(rawS("fly", stickerH(stk1(q, p.s), X, Y, sz), { z:5 })); if(Z.arrow) sp.push(rawS("dar", `<path d="M${f1(Z.arrow[0])} ${f1(Z.arrow[2])}H${f1(Z.arrow[1])}M${f1(Z.arrow[1] - u * .5)} ${f1(Z.arrow[2] - u * .45)}l${f1(u * .5)} ${f1(u * .45)}l${f1(-u * .5)} ${f1(u * .45)}" fill="none" stroke="${COL.soft}" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>`, { z:1 })); }
    /* every packet of this go, in order */
    const sb = { x:A.x, y:A.y + A.h - sh, w:A.w, h:sh }, sm = Math.max(L.cur.length, 12), SF = blockIn(sb, sm, { max:u * 1.9 }); let g = ""; L.cur.forEach((z, i) => { if(i < land){ const s = seat(SF, i); g += stickerH(stk1(q, z.s), s.x, s.y, SF.p * .9); } }); sp.push(rawS("strip", g, { z:1 }));
    /* the goes so far */
    const D = L.done.slice(0, r && full1(L) ? -1 : undefined).map(v => [v, "#3b82f6"]), all = D.concat(O.map(v => [v, "#f97316"])), hi = Math.max(R.n97, ...all.map(z => z[0])), y = B.y + B.h - u * 3.9, DF = dotsF({ x:B.x + u * .8, w:B.w - u * 1.6 }, [all.map(z => z[0])], { lo:n - 1, hi:hi + 1, fixed:true, step:1, h:y - B.y - u * 2.4 }); DF.d = Math.min(DF.d, u * .95); axisS(sp, "dx", DF, y, {}); stack1(sp, "dd", DF, all, y, { t:i => r10 && i < D.length && i >= r10.from ? clamp((r10.t - (i - r10.from) * r10.gap) / r10.len, 0, 1) : 1 });
    const xl = "packets until the full set", tl = `Each dot is one go`; sp.push(txS("dxl", B.x + B.w / 2, y + u * 3.6, xl, { cls:"ui", fs:Math.min(ft(.9), B.w / txW(xl, 1, "ui")), c:COL.muted, fix:true, own:true }), txS("dtl", B.x + B.w / 2, B.y + u * 1.05, tl, { cls:"ui", fs:ft(1), c:COL.line, fix:true, own:true })); const shown = r10 ? L.done.slice(0, r10.shown).concat(O) : all.map(z => z[0]); if(shown.length > 1) pinS2(sp, "dm", DF.X(clamp(meanL(shown), DF.lo, DF.hi)), y + u * 1.55, null, COL.ans);
  }

  /* ---------------- the pictures ---------------- */
  /* every result, and which sticker it means */
  function map1S(sp, b, q, o){
    const u = G.u; if(q.k.startsWith("spin")){ dev1S(sp, "mp", b, q, null, 0); return; } const n = DEV[q.k].n, cols = b.w > u * 26 || n <= 6 ? n : 5, rows = Math.ceil(n / cols), w = Math.min(b.w / cols, u * 5.2), h = Math.min(b.h / rows, w * 2.2), s = Math.min(w * .78, h * .4), x0 = b.x + (b.w - w * cols) / 2, y0 = b.y + (b.h - h * rows) / 2; let g = "";
    for(let i = 0; i < n; i++){ const x = x0 + (i % cols + .5) * w, y = y0 + Math.floor(i / cols) * h, a = seg(o, i / n * .6, i / n * .6 + .4), k = q.m[i]; g += faceH(q.k, x, y + s * .6, s, i, k < 0 ? ["#f1f5f9", "#94a3b8"] : ["#fff", COL.start]); if(a > 0) g += k < 0 ? `<text x="${f1(x)}" y="${f1(y + s * 1.85)}" font-size="${f1(Math.min(u * 1.05, w * .34))}" text-anchor="middle" class="ui" fill="${COL.muted}" opacity="${a.toFixed(2)}">again</text>` : stickerH(stk1(q, k), x, y + s * 1.72, s * .98, { o:a }); } sp.push(rawS("mp", g, { z:1 }));
  }
  const EX1 = q => { const o = kept(q, "ex", 400), T = []; o.forEach(v => { const m = q.m[v % DEV[q.k].n]; if(m >= 0) T.push(m); }); const L = [], S1 = new Set(); for(const v of T){ L.push(v); S1.add(v); if(S1.size === q.w.length) break; } while(S1.size < q.w.length){ for(let i = 0; i < q.w.length; i++) if(!S1.has(i)){ L.push(i); S1.add(i); } } return L; };
  function scene1(k){
    const sp = [], u = G.u, q = S.q, R = S.R, n = R.n; if(G.card){ const s = Math.min(G.H * .66, G.W * .94 / (n + 1.3)); sp.push(rawS("cp", packH(G.W / 2 - (n * s * .5), G.H / 2, s * 1.05) + [...Array(n).keys()].map(i => stickerH(stk1(q, i), G.W / 2 - (n * s * .5) + s * (i + 1.05), G.H / 2, s * .86, { ghost:i === n - 1 })).join(""), { z:1 })); return sp; }
    const b = roomK(k), id = idAt(k); if(id === "do"){ do1S(sp, b); return sp; } if(id === "live"){ live1S(sp, b); return sp; } if(id === "many"){ many1S(sp, b, k); return sp; } if(id === "sure"){ sure1S(sp, b, k); return sp; } if(id === "why"){ why1S(sp, b, k); return sp; }
    const st = got(k, "stand"), tr = got(k, "trial");
    if(id === "call" || id === "stand"){ const h = b.h * lerp(.74, .36, st), F = albumS(sp, "alb", { x:b.x, y:b.y + u * .4 + (1 - st) * b.h * .06, w:b.w, h:h - u * 1.6 }, q, Array(n).fill(1), { max:6, lab:u * (formOf(R.p[0]) === "f" ? 2 : 1.3) }); R.p.forEach((p, i) => { const a = F.at(i); cS(sp, "ac" + i, a.x, a.y + a.s * .5 + u * (formOf(p) === "f" ? 1.15 : .8), p, { fs:ft(.95), c:COL.ans, bg:"none" }); }); if(st > 0) map1S(sp, { x:b.x, y:b.y + h + u * 1, w:b.w, h:b.h - h - u * 1.6 }, q, st); return sp; }
    /* one go, from the first packet to the last sticker */
    map1S(sp, { x:b.x, y:b.y + u * .4, w:b.w, h:b.h * .42 }, q, 1); const E = EX1(q), m = E.length, F = blockIn({ x:b.x + u, y:b.y + b.h * .52, w:b.w - u * 2, h:b.h * .3 }, m, { max:u * 2.7 }), seen = new Set(); let g = ""; E.forEach((v, i) => { const a = seg(tr, i / m * .75, i / m * .75 + .25), p = seat(F, i), nw = !seen.has(v); seen.add(v); if(a > 0) g += stickerH(stk1(q, v), p.x, p.y - (1 - a) * u, F.p * .86, { o:a }) + (nw ? `<circle cx="${f1(p.x)}" cy="${f1(p.y)}" r="${f1(F.p * .47)}" fill="none" stroke="${COL.ans}" stroke-width="2.6" opacity="${a.toFixed(2)}"/>` : ""); }); sp.push(rawS("eg", g, { z:1 }));
    const w1 = `One go: ${m} packets. Green rings are new stickers.`; if(tr > .8) sp.push(txS("egt", b.x + b.w / 2, b.y + b.h - u * 1.1, w1, { cls:"ui", fs:Math.min(ft(1), b.w / txW(w1, 1, "ui")), c:COL.line, fix:true, own:true, o:seg(tr, .8, 1) })); return sp;
  }
  function many1S(sp, b, k){
    const u = G.u, R = S.R, g = got(k, "many"), C = countM(R.all), F = barsF({ x:b.x + u * .6, y:b.y + u * 2.4, w:b.w - u * 1.2, h:b.h - u * 2.6 }, R.n, R.hi, Math.max(...C.values()) * 1.06), e = isS(k, "many") ? G.e : 1, av = meanL(R.all), mx = Math.max(...R.all); barsS2(sp, "h", F, C, { t:ease(e), on:v => v <= R.buy, m:g, xl:`packets until the full set (the longest go took ${mx})` });
    const x = F.X(clamp(av, F.lo, F.hi)), t = `average: ${vs(av, 1)}`, w = txW(t, ft(1), "ui"), o = seg(e, .85, 1); if(o > 0){ sp.push(rawS("avl", `<line x1="${f1(x)}" y1="${f1(b.y + u * 1.9)}" x2="${f1(x)}" y2="${f1(F.y)}" stroke="${COL.step}" stroke-width="3" stroke-dasharray="7 5"/>`, { z:3, o }), txS("avt", clamp(x, b.x + w / 2 + 2, b.x + b.w - w / 2 - 2), b.y + u * 1.25, t, { cls:"ui", fs:ft(1), c:COL.step, fix:true, own:true, o })); }
    if(g > .5){ const t2 = `${gosW(R.got)}`, t3 = `${gosW(1000 - R.got)}`, y = F.y - F.h * .82, xr = x + (F.x + F.W - x) * .5, xl = F.x + (x - F.x) * .3; sp.push(txS("gl", Math.max(xl, F.x + txW(t2, ft(1.05), "ui") / 2 + 2), y, t2, { cls:"ui", fs:ft(1.05), c:COL.ans, fix:true, own:true, o:seg(g, .5, 1) }), txS("gr", xr, y, t3, { cls:"ui", fs:ft(1.05), c:COL.start, fix:true, own:true, o:seg(g, .5, 1) })); }
  }
  /* the share of goes with a full set by each packet */
  function sure1S(sp, b, k){
    const u = G.u, R = S.R, g = got(k, "sure"), M = R.hi, F = gridF(b, M, {}), rr = Math.min(u * .34, F.w / M * .4); axesG(sp, F, "packets opened", "share of goes with the full set"); lineG(sp, "l9", F, .9, COL.unk); let c = 0, s = ""; const C = countM(R.all), e = isS(k, "sure") ? seg(G.e, 0, .8) : 1; for(let t = 0; t <= M; t++){ c += C.get(t) || 0; if(t / M <= e) s += `<circle cx="${f1(F.X(t))}" cy="${f1(F.Y(c / 1000))}" r="${f1(rr)}"/>`; } sp.push(rawS("sd", `<g fill="#2563eb">${s}</g>`, { z:3 })); tagG(sp, "l9t", F, F.x + u * 3, F.Y(.9), "90%", COL.unk, true); const m = (n, key, c2, o) => { if(o <= 0) return; const x = F.X(n), v = R.all.filter(z => z <= n).length / 1000; sp.push(rawS(key, `<circle cx="${f1(x)}" cy="${f1(F.Y(v))}" r="${f1(u * .7)}" fill="none" stroke="${c2}" stroke-width="3.4"/>`, { z:4, o })); if(o > .5) tagG(sp, key + "t", F, x + u * 2.4, F.Y(v), `${n} packets: ${p1n(v)}`, c2, false); }; m(R.buy, "ma", COL.step, 1); m(R.n90, "mb", COL.ans, g);
  }
  /* the wait for each new sticker, laid end to end */
  function why1S(sp, b, k){
    const u = G.u, q = S.q, R = S.R, n = R.n, g = got(k, "why"), rare = rare1(q), W = rare ? [R.T / Math.min(...q.w), R.mean - R.T / Math.min(...q.w)] : [...Array(n).keys()].map(i => n / (n - i)), x0 = b.x + u * .8, sc = (b.w - u * 1.6) / R.mean, h = Math.min(u * 4.4, b.h * .24), y = b.y + b.h * .5 - h / 2, e = isS(k, "why") ? G.e : 1; let x = x0;
    W.forEach((v, i) => {
      const w = v * sc, a = seg(e, i / W.length * .7, i / W.length * .7 + .3), last = rare ? i === 0 : i === n - 1, f = rare ? i ? "#dbeafe" : "#fde68a" : mixC("#dbeafe", "#60a5fa", n > 1 ? i / (n - 1) : 0), t = last && g < 1 ? "?" : vs(v, 2), fs = Math.min(u * 1.5, w * .8 / Math.max(.6, txW(t, 1))); if(a <= 0){ x += w; return; }
      sp.push(rawS("wb" + i, `<rect x="${f1(x)}" y="${f1(y)}" width="${f1(w * a)}" height="${f1(h)}" fill="${f}" stroke="${last ? COL.step : COL.start}" stroke-width="2"/>`, { z:1 })); if(fs > 10) sp.push(txS("wv" + i, x + w / 2, y + h / 2 + fs * .35, t, { fs, c:last ? COL.step : COL.start, fix:true, own:true, halo:false, z:3, o:a }));
      const sz = Math.min(u * 3, w * .86); if(rare){ const ty = i ? "then the others, if still missing" : "until the rare one turns up"; const tf = Math.min(ft(.95), b.w * .8 / txW(ty, 1, "ui")), tw = txW(ty, tf, "ui"); sp.push(txS("wt" + i, clamp(x + w / 2, b.x + tw / 2, b.x + b.w - tw / 2), y + h + u * 1.5 + (i ? u * 1.5 : 0), ty, { cls:"ui", fs:tf, c:COL.muted, fix:true, own:true })); if(!i) sp.push(rawS("wi", stickerH(9, x + w / 2, y - u * 2.2, u * 3.4), { z:2 })); }
      else { if(sz > u * .9) sp.push(rawS("wi" + i, stickerH(i, x + w / 2, y - sz * .62 - u * .2, sz, { ghost:last && g < 1 }), { z:2, o:a })); const p = rat(n - i, n), fw = formOf(p) === "f" ? fracW(p.n, p.d, ft(.9)) : txW(cT(p), ft(.9)); if(fw < w * .94) cS(sp, "wc" + i, x + w / 2, y + h + u * 1.4, p, { fs:ft(.95), c:COL.ans, bg:"none", o:a }); } x += w;
    });
    const t1 = rare ? "" : "chance that the next packet is a new one", t2 = `${vs(R.mean, 1)} packets on average`; if(t1) sp.push(txS("wcl", b.x + b.w / 2, y + h + u * 3.6, t1, { cls:"ui", fs:Math.min(ft(.92), b.w / txW(t1, 1, "ui")), c:COL.ans, fix:true, own:true })); if(g > 0){ const yb = y - (rare ? u * 4.6 : Math.min(u * 3, W[n - 1] * sc * .86) * 1.12 + u * 1.1); braceS(sp, "wbr", "t", yb, x0, x0 + R.mean * sc, { c:COL.ans, o:g }); sp.push(txS("wbt", b.x + b.w / 2, yb - u * .9, t2, { cls:"ui", fs:ft(1.08), c:COL.ans, fix:true, own:true, o:g })); }
  }

  /* ---------------- Explore: more stickers, and friends who swap ---------------- */
  /* friends share every packet until each of them has a full set; the average for each person, exactly (packets arriving at random times) */
  const FULL = new Map(); function each1(n, fr){ const key = n + "/" + fr; if(FULL.has(key)) return FULL.get(key); let s = 0; const d = .01; for(let x = d / 2; x < 60; x += d){ let t = 1, a = 1; for(let k = 1; k < fr; k++){ t *= x / k; a += t; } s += (1 - Math.pow(1 - Math.exp(-x) * a, n)) * d; } const v = n * s / fr; FULL.set(key, v); return v; }
  const live1 = () => ({ cur:[], done:[], our:S.R.n * 2, n:S.R.n, fr:1, sim:null, ch:null });
  const sim1 = L => { L.sim = run1(Array(L.n).fill(1), 1000, L.fr); };
  function live1S(sp, b){
    const u = G.u, L = needLive(); if(!L.sim) sim1(L); const V = L.sim.map(v => v / L.fr), m = each1(L.n, L.fr), hi = Math.ceil(m * (L.fr === 1 ? 2.7 : 2.1) + 2), W = V.filter((v, i) => i % 4 === 0).map(v => Math.min(v, hi)), y = b.y + b.h - u * 3.6, F = dotsF({ x:b.x + u * 1.2, w:b.w - u * 2.4 }, [W], { lo:0, hi:hi + 1, fixed:true, step:1 / L.fr, h:b.h - u * 9 }); axisS(sp, "lx", F, y, {}); dotsS(sp, "ld", F, W, { y, c:"#60a5fa" });
    const t = L.fr === 1 ? `1,000 goes with ${L.n} stickers` : `1,000 goes: ${wN(L.fr)} friends swap ${L.n} stickers`, x = F.X(m), t2 = `average ${vs(m, 1)}`, w = txW(t2, ft(1), "ui"), xl = L.fr === 1 ? "packets until the full set" : "packets each, until everyone has the full set"; sp.push(txS("lt", b.x + b.w / 2, b.y + u * 1.1, t, { cls:"ui", fs:Math.min(ft(1.08), b.w / txW(t, 1, "ui")), c:COL.line, fix:true, own:true, cnt:true }), txS("lxl", b.x + b.w / 2, y + u * 2.8, xl, { cls:"ui", fs:Math.min(ft(.9), b.w / txW(xl, 1, "ui")), c:COL.muted, fix:true, own:true }), rawS("lm", `<line x1="${f1(x)}" y1="${f1(y)}" x2="${f1(x)}" y2="${f1(b.y + u * 3.6)}" stroke="${COL.ans}" stroke-width="3" stroke-dasharray="7 5"/>`, { z:3 }), txS("lmt", clamp(x, b.x + w / 2 + 2, b.x + b.w - w / 2 - 2), b.y + u * 3, t2, { cls:"ui", fs:ft(1), c:COL.ans, fix:true, own:true, cnt:true }));
  }
  const CH1 = [
    { h:"On your own, find a set that takes about 29 packets.", ok:L => L.fr === 1 && L.n === 10 }, { h:"Collect 10 stickers with fewer than 20 packets each.", ok:L => L.n === 10 && each1(L.n, L.fr) < 20 },
    { h:"On your own, need more than 3 packets for every sticker in the set.", ok:L => L.fr === 1 && each1(L.n, 1) > 3 * L.n }, { h:"Swapping saves you more than 10 packets. How big is the set?", ok:L => each1(L.n, 1) - each1(L.n, L.fr) > 10 },
    { h:"Get the average below 4 packets.", ok:L => each1(L.n, L.fr) < 4 }, { h:"With two friends swapping, take about 12 packets each.", ok:L => L.fr === 2 && Math.abs(each1(L.n, 2) - 12) < .3 }
  ];
  function live1Card(){
    const L = needLive(); if(!L.sim) sim1(L); const c = L.ch, done = c && c.ok(L), m = each1(L.n, L.fr), a = each1(L.n, 1); return `${stepr("n1", "Stickers", L.n, L.n <= 2, L.n >= 12)}<div class="vHead" style="margin-top:.6em">Who is collecting?</div><div class="ovBtns" style="margin-top:0">${[[1, "Just me"], [2, "2 swap"], [4, "4 swap"]].map(z => chip("fr1", z[0], z[1], z[0] === L.fr ? " on" : "")).join("")}</div>${tiles([tile("packets each", vs(m, 1)), tile("for each sticker", vs(m / L.n, 2))])}<div class="vSay">${L.fr === 1 ? `The last sticker alone takes ${L.n} packets, on average.` : `Swapping saves each person ${vs(a - m, 1)} packets, on average.`}</div>${chalB(L, c && c.h, done, chip("sim1", 1, "Again"))}`;
  }
  const ACT1 = { pk:L => open1(L, true), pkf:L => open1(L, false), pk10:L => ten1(L), pk0:L => { L.cur = []; L.done = []; putOurs1(S.q, []); }, our1:(L, v) => { L.our = clamp(L.our + +v, S.R.n, 99); }, add1:L => { putOurs1(S.q, ours1(S.q).concat(L.our)); }, n1:(L, v) => { L.n = clamp(L.n + +v, 2, 12); sim1(L); }, fr1:(L, v) => { L.fr = +v; sim1(L); }, sim1:L => sim1(L), chal:L => nextCh(L, CH1) };

  /* ---------------- tab 2: build a stand-in ---------------- */
  /* p: how often it comes off · g: how many times · nd: how many have to come off (at least) · k: the stand-in · cl: answers to choose from, in %, the right one first · keep: nothing goes back in the box */
  const CX2 = {
    shots:{ t:"Three shots", lead:(a, d) => `Mia gets ${a} shots in every ${d} in the hoop.`, has:n => `She has ${wN(n)} shots.`, it:"shot", one:"goes in", many:"go in", yes:"in", no:"out" },
    cups:{ t:"Lucky cups", lead:(a, d) => `${cap(wN(a))} in every ${wN(d)} cups of lemonade at the fair ${a === 1 ? "has" : "have"} a star underneath.`, has:n => `You buy ${wN(n)}.`, it:"cup", one:"has a star", many:"have a star", yes:"a star", no:"no star" },
    seeds:{ t:"Seeds", lead:(a, d) => `${a} in every ${d} of these seeds grow.`, has:n => `You plant ${wN(n)}.`, it:"seed", one:"grows", many:"grow", yes:"it grows", no:"it doesn’t" },
    quiz:{ t:"Guess the quiz", lead:() => "A quiz has true or false questions, and you guess every one.", has:n => `There are ${wN(n)} questions.`, it:"question", one:"is right", many:"are right", yes:"right", no:"wrong" },
    stall:{ t:"Ring toss", lead:(a, d) => `The ring toss is won ${a === 1 ? "once" : `${wN(a)} times`} in every ${wN(d)} goes.`, has:n => `You have ${wN(n)} goes.`, it:"go", one:"is a win", many:"are wins", yes:"a win", no:"a miss" },
    serve:{ t:"Serves", lead:(a, d) => `Sam gets ${a} serves in every ${d} in.`, has:n => `Sam has ${wN(n)} serves.`, it:"serve", one:"goes in", many:"go in", yes:"in", no:"out" },
    raffle:{ t:"The raffle", lead:(a, d) => `A box holds ${wN(d)} tickets, and ${wN(a)} of them are yours.`, has:n => `${cap(wN(n))} tickets are drawn, and they stay out of the box.`, it:"ticket", one:"is yours", many:"are yours", yes:"yours", no:"not yours" },
    own:{ t:"Your own", lead:(a, d) => `It comes off ${a} times in every ${d}.`, has:n => `You have ${wN(n)} goes.`, it:"go", one:"comes off", many:"come off", yes:"it comes off", no:"it doesn’t" }
  };
  const Q2 = {
    a:[{ cx:"shots", p:[7, 10], g:3, nd:3, k:"digit", cl:[34, 70, 50] }, { cx:"cups", p:[3, 10], g:2, nd:1, k:"digit", cl:[51, 60, 30] }, { cx:"seeds", p:[9, 10], g:3, nd:3, k:"digit", cl:[73, 90, 50] }, { cx:"shots", p:[4, 10], g:2, nd:1, k:"digit", cl:[64, 80, 40] }],
    b:[{ cx:"quiz", p:[1, 2], g:5, nd:4, k:"coin", cl:[19, 50, 80] }, { cx:"cups", p:[1, 4], g:3, nd:1, k:"spin4", cl:[58, 75, 25] }, { cx:"stall", p:[1, 6], g:4, nd:1, k:"die", cl:[52, 67, 17] }, { cx:"seeds", p:[8, 10], g:5, nd:4, k:"digit", cl:[74, 80, 33] }, { cx:"shots", p:[2, 3], g:4, nd:3, k:"die", cl:[59, 67, 20] }],
    c:[{ cx:"raffle", p:[3, 10], g:3, nd:1, k:"digit", keep:1, cl:[71, 90, 30] }, { cx:"shots", p:[35, 100], g:3, nd:1, k:"two", cl:[73, 50, 35] }, { cx:"serve", p:[6, 10], g:5, nd:4, k:"digit", cl:[34, 60, 8] }, { cx:"raffle", p:[2, 10], g:3, nd:1, k:"digit", keep:1, cl:[53, 60, 20] }, { cx:"seeds", p:[85, 100], g:4, nd:4, k:"two", cl:[52, 85, 34] }]
  };
  const mk2 = (z, l) => ({ tab:2, l, cx:z.cx, p:z.p, g:z.g, nd:z.nd, k:z.k, keep:z.keep || 0, cl:z.cl });
  /* at least nd of g, when nothing goes back: exactly */
  const kept2 = (a, d, g, nd) => { const C = (n, r) => { let v = 1; for(let i = 0; i < r; i++) v = v * (n - i) / (i + 1); return r > n ? 0 : v; }; let s = 0; for(let i = nd; i <= g; i++) s += C(a, i) * C(d - a, g - i) / C(d, g); return s; };
  function derive2(q){ const c = CX2[q.cx], p = Qr(q.p), n = DEV[q.k].n, on = n * q.p[0] / q.p[1]; return { c, p, n, on, P:q.keep ? kept2(q.p[0], q.p[1], q.g, q.nd) : atLeast(q.g, p.v, q.nd), D:DEV[q.k] }; }
  const allW = n => n === 2 ? "both" : `all ${wN(n)}`, evW = (c, g, nd) => nd === g ? `${allW(g)} ${c.many}` : nd === 1 ? `at least one ${c.one}` : `at least ${wN(nd)} ${c.many}`;
  /* a chance inside a calculation: a decimal reads better than a percentage */
  const xH = p => formOf(p) === "f" ? cH(p) : cH(p, "d");
  function stand2(q, R){
    const { c, p, on, D } = R, few = `${wN(on)} of them ${on === 1 ? "means" : "mean"} ${c.yes}`, T = v => `That gives “${c.yes}” ${Math.abs(v * 100 - Math.round(v * 100)) > 1e-9 ? "about " : ""}${p0n(v)} of the time, not ${p0n(p)}.`, L = [];
    if(q.keep) return [[`The digits 0 to 9: one for each ticket, and ${wN(on)} of them are yours`, Yes("every ticket has the same chance of being drawn.")], [`The digits 0 ${on === 2 ? "and" : "to"} ${on - 1}: one for each of your tickets`, "The other tickets are in the box too."], ["A coin: heads is yours, tails isn’t", `That gives you half of the tickets. You have ${wN(on)} of ${wN(q.p[1])}.`]];
    const right = q.k === "coin" ? `A coin: heads means ${c.yes}` : q.k === "die" ? `A die: ${on === 1 ? "one number means" : `${wN(on)} of the numbers mean`} ${c.yes}` : q.k === "two" ? `The numbers 00 to 99: ${on} of them mean ${c.yes}` : q.k === "digit" ? `The digits 0 to 9: ${few}` : `${cap(D.use)}: ${on === 1 ? "one part means" : `${wN(on)} parts mean`} ${c.yes}`;
    L.push([right, Yes(`${q.k === "two" ? on : wN(on)} of the ${q.k === "two" ? 100 : wN(R.n)} results, all equally likely, is ${p1c(p)}.`)]); if(q.l !== "a") L.push([`A number from 0 to ${q.g}: it says how many ${c.many}`, `Then 0, ${q.g > 2 ? "1, " : ""}and ${q.g} would all be equally likely. They aren’t.`.replace("0, 1, and", "0, 1 and")]);
    if(q.k !== "coin") L.push([`A coin: heads means ${c.yes}`, T(.5)]); const j = [1, 2, 3, 4, 5].filter(v => q.k !== "die" && Math.abs(v / 6 - p.v) > .08 && Math.abs(v / 6 - p.v) < .3 && v !== 3).sort((a, b) => Math.abs(b / 6 - p.v) - Math.abs(a / 6 - p.v))[0]; if(j) L.push([`A die: ${j === 1 ? "one number means" : `${wN(j)} of the numbers mean`} ${c.yes}`, T(j / 6)]); if(q.k === "coin") L.push([`A die: a 6 means ${c.yes}`, T(1 / 6)]); if(q.k === "die") L.push([`The digits 0 to 9: ${wN(Math.max(1, Math.round(p.v * 10) + 1))} of them mean ${c.yes}`, T((Math.round(p.v * 10) + 1) / 10)]);
    return L;
  }
  /* the exact chance, and the ways it goes wrong */
  function exact2(q, R){
    const { c, p, P } = R, g = q.g, x = xH(p), m = xH(qn(p)), e = v => p1e(v), n = q.p, T = [...Array(g).keys()].map(i => FR(n[1] - n[0] - i, n[1] - i)).join(" × <wbr>");
    if(q.keep) return [[EQ(`1 − ${T} <wbr>${e(P)}`), Yes(`find the chance that none ${c.many}. Each ticket that comes out leaves one fewer in the box.`)], [EQ(`1 − ${powH(cH(qn(p), "f"), g)} <wbr>${e(1 - Math.pow(1 - p.v, g))}`), "That puts every ticket back before the next draw."], [EQ(`${g} × ${FR(n[0], n[1])} <wbr>${e(g * p.v)}`), "That adds the chances. It counts the times that two of yours come out twice."]];
    if(q.nd === g) return [[EQ(`${powH(x, g)} <wbr>${e(P)}`), Yes(`${g === 2 ? "a share of a share" : "a share of a share, and so on"}: ${p1n(p)} of the time the first one does, and then ${p1n(p)} of those.`)], [EQ(`${g} × ${x} <wbr>${e(g * p.v)}`), g * p.v > 1 ? "That is more than 100%, so it can’t be a chance." : "That adds the chances."], Math.abs(p.v / g - P) < 1e-9 ? [EQ(`1 − ${powH(m, g)} <wbr>${e(1 - Math.pow(1 - p.v, g))}`), `That is the chance that at least one ${c.one}.`] : [EQ(`${x} ÷ ${g} <wbr>${e(p.v / g)}`), `Each ${c.it} keeps ${p1n(p)} of what is left. It doesn’t divide it by ${g}.`]];
    if(q.nd === 1) return [[EQ(`1 − ${powH(m, g)} <wbr>${e(P)}`), Yes(`find the chance that none ${c.many}, then take it from 100%.`)], [EQ(`${g} × ${x} <wbr>${e(g * p.v)}`), g * p.v > 1 ? "That is more than 100%, so it can’t be a chance." : "That adds the chances. It counts the times that two come off twice."], [EQ(`${powH(x, g)} <wbr>${e(Math.pow(p.v, g))}`), `That is the chance that ${allW(g)} ${c.many}.`]];
    const a = powH(x, g - 1), ex = g * Math.pow(p.v, g - 1) * (1 - p.v); return [[EQ(`${g} × ${a} × ${m} <wbr>+ ${powH(x, g)} <wbr>${e(P)}`), Yes(`the one that misses can be in ${wN(g)} places. Then add the time that ${allW(g)} ${c.many}.`)], [EQ(`${g} × ${a} × ${m} <wbr>${e(ex)}`), `That is exactly ${wN(g - 1)}. At least ${wN(g - 1)} means ${allW(g)} as well.`], [EQ(`${a} <wbr>${e(Math.pow(p.v, g - 1))}`), `That says which ${wN(g - 1)} ${c.many}. Any ${wN(g - 1)} will do.`]];
  }

  function steps2(add0, q, R){
    const add = mixAdd(add0, q), { c, p, on, D, P } = R, ev = evW(c, q.g, q.nd), g = q.g, call = askN(`${c.lead(q.p[0], q.p[1])} ${c.has(g)} What is the chance that <b>${ev}</b>?`, q.cl.map(v => [v]), v => `About ${v}%`, { hold:true }), cw = Object.fromEntries(call.opts.map(o => [o[0], o[1].replace("About", "about")])), fw = q.k === "digit" ? "digits" : q.k === "two" ? "numbers" : q.k === "die" ? "numbers" : q.k === "coin" ? "sides" : "parts";
    add("call", "Call it", "Commit before you build anything.", { dur:900, ask:call });
    add("stand", "Choose a stand-in", `What could stand in for one ${c.it}?`, { dur:900, ask:askD("Which stand-in has the right chances?", stand2(q, R)), w:[SENT(`${cap(D.use)}${q.k === "coin" ? "" : `: ${q.k === "two" ? on : wN(on)} of the ${fw} ${on === 1 ? "means" : "mean"} “${c.yes.replace(/ /g, "\u00a0")}”`}.`, { gate:"stand" })] });
    add("paint", `Paint ${q.k === "two" ? on : wN(on)}`, q.k === "two" ? `Tap the last number that means “${c.yes}”.` : `Tap ${wN(on)} ${on === 1 ? fw.slice(0, -1) : fw} to mean “${c.yes}”. ${on === 1 ? "Any one will do." : "You choose which."}`, { dur:700, side:paintCard2, sideKey:"paint", hands:true });
    if(q.keep) add("again", "The same one again", "The tickets stay out of the box.", { dur:900, ask:askD("The first digit was 4. Then another 4 comes up. What should you do?", [["Skip it, and take another digit", Yes("ticket 4 is already out of the box, and the other nine are still equally likely.")], ["Use it: it is ticket 4 again", "That ticket is out of the box. It can’t be drawn twice."], ["Use the next one up: ticket 5", "Then ticket 5 would come up twice as often as the others."]]), w:[SENT("A digit that has already come up in this go is skipped.", { gate:"again" })] });
    else if(q.l === "a" && on > 1 && on < R.n) add("again", "Does it matter which?", `You painted ${wN(on)} of the ${fw}.`, { dur:900, ask:askD(`Would a different ${wN(on)} give a different answer?`, [[`No: any ${wN(on)} will do`, Yes("every digit is equally likely, so only how many you paint matters.")], [`Yes: it has to be 0 ${on === 2 ? "and" : "to"} ${on - 1}`, `0 ${on === 2 ? "and 1 work" : `to ${on - 1} works`}. So does any other ${wN(on)}.`], ["Yes: big digits should mean good luck", "A 9 is no more likely than a 0."]]) });
    add("trial", "What is one go?", "A go tells the whole story once.", { dur:900, ask:askD("What should one go be?", [[`${cap(wN(g))} ${D.many}. Write down whether ${ev}.`, Yes(`one ${D.one} for each ${c.it}, and one yes or no to write down.`)], [`One ${D.one}. Write down whether it ${c.one}.`, `That is only one ${c.it}. A go has to tell the whole story: ${wN(g)} of them.`], [`${g === 10 ? 20 : "Ten"} ${D.many}. Write down how many ${c.many}.`, `There are ${wN(g)}, not ${g === 10 ? 20 : "ten"}.`]]), w:[SENT(`One go: ${wN(g)} ${D.many}, then yes or no: ${ev}.`, { gate:"trial" })] });
    add("do", "Run it", "One go first, to see that it works. Then many.", { dur:900, side:runCard2, sideKey:"run", hands:true, w:[LINE(() => { const t = sum2(); return t.n ? `${kOf(t.k, t.n)} goes = ${NUM(p1n(t.k / t.n))}` : curId() === "do" ? "No goes yet" : "We didn’t run it."; }, { live:true })] });
    const X = exact2(q, R), pre = () => { const t = sum2(); const D2 = t.n ? null : done2(q); return t.n ? `Our ${t.n === 1 ? "one go" : gosW(t.n)} gave ${p1n(t.k / t.n)}.` : `1,000 goes, done for you, gave ${p1n(D2.reduce((a, v) => a + v, 0) / D2.length)}.`; };
    add("exact", "Check it", "", { dur:900, back:calledBack("call", cw, call.ok), tipNow:() => `${pre()}${told("exact") ? verdict("call", cw, call.ok) : " This one can be worked out as well."}`, tip:"Our 1,000 goes gave 34.3%. You said about 34%. Look again.", ask:askD(`Which working gives the chance that ${ev}?`, X, { ms:2400 }), w:[SENT(`The exact chance that ${ev}:`, { gate:"exact" }), LINE(X[0][0].replace(/<wbr>/g, ""), { gate:"exact", ans:true })] });
    add("trust", "How many goes are enough?", "Each dot is one class’s answer, after ten goes.", { dur:1800, ask:askD("Now each class does 1,000 goes instead of ten. What will the dots do?", [["Bunch up close to the exact chance", Yes("luck is still there, but it matters less and less.")], ["Spread out further", "More goes means luck matters less, not more."], ["All land exactly on it", "Even 1,000 goes have some luck in them. Look closely at the dots."]], { ms:2600 }), w:[SENT("Ten goes can say nearly anything. A thousand goes land close.", { gate:"trust" })] });
    add("live", "Explore: your own machine", "Paint some digits, choose what counts, and see what you have built.", liveD());
  }

  /* ---------------- painting and running ---------------- */
  const MAX2 = 1000, cntP = L => L.pt.filter(Boolean).length;
  /* the ones that mean yes: what was painted, or the first few if the number painted isn’t right */
  const paint2 = () => { const L = needLive(), R = S.R; return cntP(L) === R.on ? L.pt : L.pt.map((_, i) => i < R.on ? 1 : 0); };
  function paintCard2(){ const L = needLive(), R = S.R, n = cntP(L), d = R.on - n, w = S.q.k === "two"; return `<div class="vHead">Painted: “${R.c.yes}”</div>${tiles([tile("painted", `${n} of ${R.n}`), tile("chance", p1n(n / R.n))])}<div class="ovBtns">${chip("fill2", 1, "Paint them for us", d ? " go" : "")}${chip("clr2", 1, "Clear", "", !n)}</div>${vsay(!d ? `That is ${p1c(R.p)}. The chances match.` : d > 0 ? n ? `${w ? d : cap(wN(d))} more to go.` : "The rest will mean “" + R.c.no + "”." : `${w ? -d : cap(wN(-d))} too many.`, d ? "ask" : "")}`; }
  function one2(q, pt){ const f = []; while(f.length < q.g){ const i = rollD(q.k); if(q.keep && f.includes(i)) continue; f.push(i); } const k = f.filter(i => pt[i]).length; return { f, k, ok:k >= q.nd ? 1 : 0, z:f.map(() => luck()) }; }
  function go2(L, m){ const q = S.q, a = L.gos.length; m = Math.min(m, MAX2 - a); if(m <= 0) return; const pt = paint2(); for(let i = 0; i < m; i++) L.gos.push(one2(q, pt)); goRun("p2", a, m, { one:q.g * 520 + 500, gap:m <= 10 ? 220 : 3, len:420, all:m <= 10 ? 2400 : 2200 }); }
  function sum2(){ const L = S.live && S.live.key === qKey ? S.live : { gos:[] }, r = runOf("p2"), G2 = L.gos || [], n = r ? r.shown : G2.length; let k = 0; for(let i = 0; i < n; i++) k += G2[i].ok; return { n, k }; }
  function runCard2(){ const t = sum2(), full = needLive().gos.length >= MAX2, wrong = cntP(needLive()) !== S.R.on; return `<div class="vHead">${t.n ? gosW(t.n) : "No goes yet"}</div>${tiles([tile("yes", kn(t.k)), tile("share", t.n ? p1n(t.k / t.n) : "–")])}<div class="ovBtns">${chip("go2", 1, "One go", " go", full)}${chip("go2", 10, "Ten more", "", full)}${chip("go2", 100, "100 more", "", full)}${chip("go2", 1000, "Up to 1,000", "", full)}${chip("go20", 1, "Start again", "", !t.n)}</div>${vsay(wrong && !t.n ? `You didn’t paint ${S.q.k === "two" ? S.R.on : wN(S.R.on)}, so we have painted the first ones.` : full ? "Has it settled?" : t.n >= 10 ? "Does the line jump around less as the goes add up?" : `Yes means that ${evW(S.R.c, S.q.g, S.q.nd)}.`, "ask")}`; }
  /* if the class ran none, 1,000 goes that the tool did */
  const done2 = q => keepT("dn" + qSig(q), () => { const pt = [...Array(S.R.n)].map((_, i) => i < S.R.on ? 1 : 0); return [...Array(MAX2)].map(() => one2(q, pt).ok); });
  const niceM = n => [10, 20, 50, 100, 200, 500, 1000].find(v => v >= n) || 1000;
  const tick2 = (x, y, r, ok) => `<circle cx="${f1(x)}" cy="${f1(y)}" r="${f1(r)}" fill="${ok ? COL.ans : "#fff"}" stroke="${ok ? COL.ans : "#94a3b8"}" stroke-width="${f1(Math.max(1.2, r * .14))}"/>${ok ? `<path d="M${f1(x - r * .42)} ${f1(y + r * .02)}l${f1(r * .3)} ${f1(r * .34)}l${f1(r * .56)} ${f1(-r * .66)}" fill="none" stroke="#fff" stroke-width="${f1(r * .24)}" stroke-linecap="round" stroke-linejoin="round"/>` : `<path d="M${f1(x - r * .36)} ${f1(y - r * .36)}l${f1(r * .72)} ${f1(r * .72)}m0 ${f1(-r * .72)}l${f1(-r * .72)} ${f1(r * .72)}" stroke="#94a3b8" stroke-width="${f1(r * .22)}" stroke-linecap="round"/>`}`;
  function run2S(sp, b, o){
    const u = G.u, q = S.q, R = S.R, L = needLive(), pt = paint2(), r = runOf("p2"), t = sum2(), [A, B] = two1(b, .44, .47), g = q.g, one = r && r.one, tt = r ? r.t : 1e9, n = t.n, last = one ? L.gos[r.from] : n ? L.gos[n - 1] : null, s = Math.min(A.w / (g + .4) * .8, u * 4, A.h * .2), y = A.y + u * 1.9 + s * .6, mw = s * 1.14, x0 = A.x + A.w / 2 - g * mw / 2 + mw / 2; let h = "";
    for(let i = 0; i < g; i++){ const x = x0 + i * mw, a = one ? (tt - i * 520) / 420 : 2; if(!last || a <= 0){ h += `<rect x="${f1(x - s / 2)}" y="${f1(y - s / 2)}" width="${f1(s)}" height="${f1(s)}" rx="${f1(s * .2)}" fill="#f8fafc" stroke="#cbd5e1" stroke-width="2" stroke-dasharray="6 5"/>`; continue; } const v = a < .75 ? (last.f[i] + 1 + Math.floor(a * 12) * 3) % DEV[q.k].n : last.f[i]; h += faceH(q.k, x, y, s, v, a < .75 ? NO : pt[last.f[i]] ? YES : NO); } sp.push(rawS("now", h, { z:2 }));
    const dn = last && (!one || tt > g * 520 + 80), w1 = last ? dn ? last.ok ? `Yes: ${last.k} of ${g} ${last.k === 1 ? R.c.one : R.c.many}` : `No: ${last.k ? `only ${last.k}` : "none"} of ${g} ${last.k === 1 ? R.c.one : R.c.many}` : " " : `One ${DEV[q.k].one} for each ${R.c.it}`; sp.push(txS("w1", A.x + A.w / 2, y + s / 2 + u * 1.5, w1, { cls:"ui", fs:Math.min(ft(1), A.w / Math.max(1, txW(w1, 1, "ui"))), c:dn ? last.ok ? COL.ans : COL.muted : COL.muted, fix:true, own:true, cnt:true }), txS("w0", A.x + A.w / 2, A.y + u * 1.05, n || one ? `Go ${kn(one ? r.from + 1 : n)}` : "One go", { cls:"ui", fs:ft(1.02), c:COL.line, fix:true, own:true, cnt:true }));
    /* the last few goes, newest at the top */
    const y1 = y + s / 2 + u * 2.5, rows = Math.max(0, Math.min(8, Math.floor((A.y + A.h - y1) / (u * 1.55)))), sr = Math.min(u * 1.3, A.w * .7 / g), done = one && !dn ? n : n; let T = ""; for(let i = 0; i < rows && done - 1 - i >= 0; i++){ const z = L.gos[done - 1 - i], Y = y1 + (i + .5) * u * 1.55, w = (g + 1.3) * sr * 1.1, X = A.x + A.w / 2 - w / 2; z.f.forEach((v, j) => { T += faceH(q.k, X + (j + .5) * sr * 1.1, Y, sr, v, pt[v] ? YES : NO); }); T += tick2(X + w - sr * .5, Y, sr * .44, z.ok); } sp.push(rawS("tb", T, { z:1 }));
    graph2(sp, B, Math.max(n, 1), o); void L;
  }
  function graph2(sp, B, n, o){ const u = G.u, L = needLive(), q = S.q, R = S.R, F = gridF(B, niceM(n), {}), mine = L.gos.length > 0, G2 = mine ? L.gos.map(z => z.ok) : isS(S.step, "do") ? [] : done2(q), m = mine ? sum2().n : G2.length; o = o || {}; axesG(sp, F, "goes", "share of goes that were yes"); if(o.ex > 0){ lineG(sp, "ex", F, R.P, COL.ans, o.ex); if(o.ex > .5) tagG(sp, "ext", F, F.x + F.w * .8, F.Y(R.P), `exact: ${p1n(R.P)}`, COL.ans, R.P < .8); } if(m) runS(sp, "rn", F, G2, m, {}); void u; void q; return F; }

  /* ---------------- the pictures ---------------- */
  const pic2 = (q, x, y, s) => q.cx === "shots" ? hoopH(x, y, s) : q.cx === "stall" || q.cx === "own" ? ringsH(x, y, s) : q.cx === "cups" ? cupH(x, y, s) : q.cx === "seeds" ? seedH(x, y, s) : q.cx === "quiz" ? quizH(x, y, s) : q.cx === "serve" ? netH(x, y, s) : ticketH(x, y, s);
  const ZZ = (x, y, s, h) => `<g transform="translate(${f1(x)} ${f1(y)}) scale(${(s / 100).toFixed(4)})" stroke-linejoin="round" stroke-linecap="round">${h}</g>`;
  const cupH = (x, y, s) => ZZ(x, y, s, `<path d="M-30 -30H30L22 40H-22Z" fill="#fef08a" stroke="#a16207" stroke-width="4"/><path d="M-32 -30H32" stroke="#a16207" stroke-width="7"/><path d="M-26 -12H26" stroke="#facc15" stroke-width="6" opacity=".7"/><circle cx="0" cy="12" r="12" fill="#fff" stroke="#a16207" stroke-width="3"/><path d="M-5 9q5 -8 10 0q0 4 -5 6v3M0 22v.5" fill="none" stroke="#a16207" stroke-width="3.500"/>`);
  const seedH = (x, y, s) => ZZ(x, y, s, `<path d="M-26 14H26L19 44H-19Z" fill="#fdba74" stroke="#9a3412" stroke-width="4"/><path d="M-30 14H30" stroke="#9a3412" stroke-width="7"/><path d="M0 12V-18" stroke="#15803d" stroke-width="5"/><path d="M0 -14Q-4 -38 -28 -36Q-26 -14 0 -14ZM0 -18Q4 -44 30 -42Q28 -18 0 -18Z" fill="#86efac" stroke="#15803d" stroke-width="4"/>`);
  const quizH = (x, y, s) => ZZ(x, y, s, `<rect x="-30" y="-42" width="60" height="84" rx="5" fill="#fff" stroke="#334155" stroke-width="4"/>${[-24, 0, 24].map((v, i) => `<circle cx="-12" cy="${v}" r="7" fill="${i === 1 ? "#fff" : "#bbf7d0"}" stroke="${i === 1 ? "#94a3b8" : "#15803d"}" stroke-width="3"/><circle cx="12" cy="${v}" r="7" fill="${i === 1 ? "#bbf7d0" : "#fff"}" stroke="${i === 1 ? "#15803d" : "#94a3b8"}" stroke-width="3"/>`).join("")}`);
  const netH = (x, y, s) => ZZ(x, y, s, `<path d="M-44 40V-22M44 40V-22" stroke="#334155" stroke-width="6"/><path d="M-44 -20H44V12H-44ZM-44 -9H44M-44 1H44M-30 -20V12M-15 -20V12M0 -20V12M15 -20V12M30 -20V12" fill="none" stroke="#94a3b8" stroke-width="3"/><circle cx="18" cy="-34" r="11" fill="#fde68a" stroke="#a16207" stroke-width="3.500"/>`);
  const ticketH = (x, y, s) => ZZ(x, y, s, `<path d="M-42 -22H42V-8A8 8 0 0 0 42 8V22H-42V8A8 8 0 0 0 -42 -8Z" fill="#fde68a" stroke="#b45309" stroke-width="4"/><path d="M16 -20V20" stroke="#b45309" stroke-width="3" stroke-dasharray="5 6"/><path d="M-30 -8H4M-30 6H-6" stroke="#b45309" stroke-width="4"/>`);
  function scene2(k){
    const sp = [], u = G.u, q = S.q, R = S.R, g = q.g; if(G.card){ const s = Math.min(G.H * .9, G.W * .3); let h = pic2(q, G.W * .2, G.H * .5, s); const z = Math.min(G.H * .46, G.W * .56 / g * .84), pt = [...Array(R.n)].map((_, i) => i < R.on ? 1 : 0), o = kept(q, "cd", 60), F = []; o.forEach(v => { const i = q.k === "two" ? (v * 37 + 11) % 100 : v % R.n; if(F.length < g && !(q.keep && F.includes(i))) F.push(i); }); F.forEach((v, i) => { h += faceH(q.k, G.W * .42 + (i + .5) * z / .84, G.H * .5, z, v, pt[v] ? YES : NO); }); sp.push(rawS("c2", h, { z:1 })); return sp; }
    const b = roomK(k), id = idAt(k), L = needLive(); if(id === "do"){ run2S(sp, b); return sp; } if(id === "live"){ live2S(sp, b); return sp; } if(id === "trust"){ trust2S(sp, b, k); return sp; }
    if(id === "exact"){ graph2(sp, b, sum2().n || 1000, { ex:got(k, "exact") }); return sp; }
    const st = got(k, "stand"), pt = atS(k, "paint") && !isS(k, "paint") ? paint2() : L.pt;
    /* the things themselves, one for each time */
    const n = g, top = { x:b.x, y:b.y + u * .4, w:b.w, h:b.h * lerp(.84, .3, st) }, F = blockIn(top, n, { max:u * lerp(7.4, 5, st), cols:n <= 3 || b.w > b.h ? n : null }), o1 = atS(k, "paint") ? 0 : 1; if(o1){ let h = ""; for(let i = 0; i < n; i++){ const s = seat(F, i); h += pic2(q, s.x, s.y - (q.cx === "shots" ? F.p * .1 : 0), F.p * (q.cx === "shots" ? .7 : .84)); } sp.push(rawS("th", h, { z:1 })); const w = `${cap(p1c(R.p))} of the time, ${q.keep ? "the first ticket" : `one ${R.c.it}`} ${R.c.one}`; sp.push(txS("thw", b.x + b.w / 2, F.y + F.h + u * 1.3, w, { cls:"ui", fs:Math.min(ft(1), b.w / txW(w, 1, "ui")), c:COL.muted, fix:true, own:true })); }
    if(st > 0 || atS(k, "paint")){ const y = b.y + b.h * (o1 ? .46 : .06), H = b.h * (o1 ? .5 : atS(k, "trial") ? .44 : .84), P2 = faceF({ x:b.x + u, y, w:b.w - u * 2, h:H }, q.k, { max:atS(k, "paint") ? u * 5.4 : u * 4 }); G.p2 = isS(k, "paint") ? P2 : null; facesS(sp, "fc", P2, q.k, { on:i => atS(k, "paint") ? !!pt[i] : null, o:atS(k, "paint") ? 1 : st }); }
    if(isS(k, "trial")){ const t = got(k, "trial"), m = 3, s = Math.min(b.w * .5 / g, u * 2.6, b.h * .11), y0 = b.y + b.h * .58, pt2 = paint2(), o = kept(q, "eg", 400); let h = "", c = 0; for(let i = 0; i < m; i++){ const f = []; while(f.length < g){ const v = (o[c % 400] * 7 + c * 3) % R.n; c++; if(!(q.keep && f.includes(v))) f.push(v); } const a = seg(t, i * .22, i * .22 + .5), y = y0 + i * s * 1.36, x = b.x + b.w / 2 - (g + 1.6) * s * .56; if(a <= 0) continue; f.forEach((v, j) => { h += `<g opacity="${a.toFixed(2)}">${faceH(q.k, x + (j + .5) * s * 1.12, y, s, v, pt2[v] ? YES : NO)}</g>`; }); h += `<g opacity="${a.toFixed(2)}">${tick2(x + (g + 1.1) * s * 1.12, y, s * .42, f.filter(v => pt2[v]).length >= q.nd)}</g>`; } sp.push(rawS("eg", h, { z:2 })); }
    return sp;
  }
  /* 200 classes: the share each one got, after ten goes and after a thousand */
  function trust2S(sp, b, k){
    const u = G.u, q = S.q, R = S.R, V = keepT("tr" + qSig(q), () => [10, 1000].map(n => [...Array(200)].map(() => tally(n, R.P) / n * 100))), g = got(k, "trust"), e = isS(k, "trust") ? seg(G.e, 0, .9) : 1, rh = b.h / 2, X = { x:b.x + u * 1.4, w:b.w - u * 2.8 }; [0, 1].forEach(i => { const y = b.y + rh * (i + 1) - u * (i ? 2.9 : 2.6), F = dotsF(X, [V[i]], { lo:0, hi:100, fixed:true, step:i ? 1 : 10, h:rh - u * 5.2 }), t = i ? "1,000 goes each" : "Ten goes each", x = F.X(R.P * 100); axisS(sp, "tx" + i, F, y, { tick:F.X(20) - F.X(0) > u * 3 ? 20 : 25, lab:v => `${v}%` }); dotsS(sp, "td" + i, F, V[i], { y, t:i ? g : e, c:i ? "#22c55e" : "#60a5fa" }); sp.push(txS("tt" + i, b.x + u * .6, y - rh + u * (i ? 4.2 : 3.9), `200 classes, ${t.toLowerCase()}`, { a:"start", cls:"ui", fs:Math.min(ft(1), b.w * .9 / txW(`200 classes, ${t.toLowerCase()}`, 1, "ui")), c:COL.line, fix:true, own:true, o:i ? Math.max(.45, g) : 1 }), rawS("tl" + i, `<line x1="${f1(x)}" y1="${f1(y)}" x2="${f1(x)}" y2="${f1(y - rh + u * 5)}" stroke="${COL.ans}" stroke-width="2.6" stroke-dasharray="6 5"/>`, { z:1 })); }); sp.push(txS("tw", b.x + b.w / 2, b.y + b.h - u * .3, "share that were yes", { cls:"ui", fs:ft(.88), c:COL.muted, fix:true, own:true }));
  }

  /* ---------------- Explore: a machine of your own ---------------- */
  const live2 = () => ({ pt:Array(S.R.n).fill(0), gos:[], d:[...Array(10)].map((_, i) => i < 5 ? 1 : 0), g:4, nd:2, sim:null, ch:null });
  const n2 = L => L.d.filter(Boolean).length, P2v = L => atLeast(L.g, n2(L) / 10, L.nd), sim2 = L => { const p = n2(L) / 10; L.sim = [...Array(1000)].map(() => tally(L.g, p)); };
  function live2S(sp, b){
    const u = G.u, L = needLive(); if(!L.sim) sim2(L); const h1 = Math.min(b.h * .34, u * 9.6), F = faceF({ x:b.x + u * .5, y:b.y + u * .3, w:b.w - u, h:h1 - u * .6 }, "digit", { max:u * 5 }); G.p2 = F; facesS(sp, "fc", F, "digit", { on:i => !!L.d[i] }); const C = countM(L.sim), B = barsF({ x:b.x + u, y:b.y + h1 + u * 2.4, w:b.w - u * 2, h:b.h - h1 - u * 2.6 }, 0, L.g, 1000), k = L.sim.filter(v => v >= L.nd).length; B.top = Math.max(...C.values()) * 1.16; B.H = c => B.h * c / B.top; barsS2(sp, "lb", B, C, { on:v => v >= L.nd, xl:`painted digits in a go of ${wN(L.g)}` }); C.forEach((c, v) => sp.push(txS("lv" + v, B.X(v), B.y - B.H(c) - u * .35, kn(c), { cls:"ui", fs:Math.min(u * .9, B.w * .34), c:v >= L.nd ? COL.ans : COL.start, fix:true, own:true, cnt:true }))); const t = `${kn(k)} of 1,000 goes had at least ${wN(L.nd)}`; sp.push(txS("lt", b.x + b.w / 2, b.y + h1 + u * 1.5, t, { cls:"ui", fs:Math.min(ft(1.08), b.w / txW(t, 1, "ui")), c:COL.ans, fix:true, own:true, cnt:true }));
  }
  const HAND2 = { at:p => { const F = G.p2, id = curId(); if(!F || id !== "paint" && id !== "live") return null; const i = F.hit(p); return i < 0 ? null : { i, drag:false }; }, down:(z, L) => { if(curId() === "live"){ L.d[z.i] = L.d[z.i] ? 0 : 1; sim2(L); return false; } if(S.q.k === "two"){ const n = cntP(L); L.pt = L.pt.map((_, i) => i <= z.i && !(n === z.i + 1 && i === z.i) ? 1 : 0); } else L.pt[z.i] = L.pt[z.i] ? 0 : 1; L.gos = []; return false; }, move:() => {} };
  const CH2 = [
    { h:"Three shots, 7 in 10 each time. Build the chance that all three go in.", ok:L => n2(L) === 7 && L.g === 3 && L.nd === 3 }, { h:"Get between 49% and 51% without painting five digits.", ok:L => n2(L) !== 5 && Math.abs(P2v(L) - .5) <= .01001 },
    { h:"Paint more than half of the digits, and still make it happen less than 10% of the time.", ok:L => n2(L) > 5 && P2v(L) < .1 }, { h:"Paint only three digits, and still pass 80%.", ok:L => n2(L) === 3 && P2v(L) > .8 },
    { h:"Five true or false guesses. Build the chance of at least four right.", ok:L => n2(L) === 5 && L.g === 5 && L.nd === 4 }, { h:"Make it happen less than 1 time in 100, but not never.", ok:L => P2v(L) > 0 && P2v(L) < .01 }
  ];
  function live2Card(){
    const L = needLive(); if(!L.sim) sim2(L); const c = L.ch, done = c && c.ok(L), n = n2(L); return `<div class="vHead">${n} of 10 digits painted</div>${stepr("lg2", "Digits in a go", L.g, L.g <= 1, L.g >= 6)}${stepr("ln2", "Need at least", L.nd, L.nd <= 1, L.nd >= L.g)}${tiles([tile("1,000 goes", p1n(L.sim.filter(v => v >= L.nd).length / 1000)), tile("exact", p1n(P2v(L)))])}${chalB(L, c && c.h, done, chip("sim2", 1, "Another 1,000"))}`;
  }
  const ACT2 = { fill2:L => { const n = S.R.on; let c = cntP(L); if(S.q.k === "two") L.pt = L.pt.map((_, i) => i < n ? 1 : 0); else { L.pt.forEach((v, i) => { if(!v && c < n){ L.pt[i] = 1; c++; } }); for(let i = L.pt.length - 1; i >= 0 && c > n; i--) if(L.pt[i]){ L.pt[i] = 0; c--; } } L.gos = []; }, clr2:L => { L.pt.fill(0); L.gos = []; }, go2:(L, v) => go2(L, +v), go20:L => { L.gos = []; }, lg2:(L, v) => { L.g = clamp(L.g + +v, 1, 6); L.nd = Math.min(L.nd, L.g); sim2(L); }, ln2:(L, v) => { L.nd = clamp(L.nd + +v, 1, L.g); sim2(L); }, sim2:L => sim2(L), chal:L => nextCh(L, CH2) };

  /* ---------------- tab 3: how many prizes for tomorrow? a game for two teams ---------------- */
  /* today k0 of n0 people won; tomorrow M people play · co: what a spare prize costs, cu: what it costs for each winner who misses out · d2: how many of another class’s M people won */
  const Q3 = {
    a:[{ st:1, n0:40, k0:14, M:200, co:2, cu:2, d2:76 }, { st:0, n0:25, k0:10, M:100, co:1, cu:1, d2:45 }, { st:2, n0:50, k0:15, M:150, co:2, cu:2, d2:51 }],
    b:[{ st:1, n0:40, k0:14, M:200, co:2, cu:6, d2:76 }, { st:0, n0:50, k0:20, M:150, co:1, cu:4, d2:66 }, { st:2, n0:20, k0:5, M:180, co:2, cu:8, d2:54 }],
    c:[{ st:2, n0:40, k0:10, M:160, co:1, cu:19, d2:46 }, { st:0, n0:30, k0:12, M:170, co:3, cu:1, d2:73 }, { st:1, n0:40, k0:16, M:200, co:1, cu:9, d2:86 }]
  };
  const SN = ["hoops", "ring toss", "lucky ducks"], TEAM = [["Purple", "#7c3aed", "#f5f3ff", "#ddd6fe"], ["Teal", "#0f766e", "#f0fdfa", "#99f6e4"]], SC = [["#dc2626", "#fee2e2"], ["#d97706", "#fef3c7"], ["#0284c7", "#e0f2fe"]];
  const isCpu = () => S.set.foe === "cpu", teamN = i => i && isCpu() ? "the computer" : TEAM[i][0]; let ID3 = 0;
  /* the average cost of having s prizes ready, over every kind of day (exact) */
  const cost3 = (q, s) => { const P = S3P(q); let a = 0; for(let x = 0; x <= q.M; x++) a += P[x] * (x <= s ? q.co * (s - x) : q.cu * (x - s)); return a; }, S3P = q => keepT("p3" + [q.M, q.k0, q.n0].join(), () => q.k0 * 2 > q.n0 ? binP(q.M, 1 - q.k0 / q.n0).reverse() : binP(q.M, q.k0 / q.n0));
  const quant = (P, v) => { let c = 0, i = 0; for(; i < P.length; i++){ c += P[i]; if(c >= v - 1e-12) break; } return i; }, best3 = q => quant(S3P(q), q.cu / (q.co + q.cu));
  const start3 = q => Math.round(q.M / 20) * 10;
  /* the computer knows the average, but it doesn’t always think about what the mistakes cost */
  function cpu3(q){ const m = Math.round(q.M * q.k0 / q.n0), a = Math.random(); return clamp(a < .5 ? m : a < .75 ? best3(q) + Math.round(Math.random() * 4 - 2) : m + Math.round(Math.random() * 24 - 12), 0, q.M); }
  const mk3 = (z, l) => { const q = Object.assign({ tab:3, l }, z); q.pk = [start3(q), isCpu() ? cpu3(q) : start3(q)]; q.hide = [false, isCpu()]; q.id = ++ID3; return q; };
  function derive3(q){ const p = rat(q.k0, q.n0), P = S3P(q), mean = q.M * p.v, b = best3(q), c = q.pk.map(s => cost3(q, s)), d = c[0] - c[1]; return { p, P, mean, sd:Math.sqrt(mean * (1 - p.v)), b, bc:cost3(q, b), c, win:Math.abs(d) < 5e-3 ? -1 : d < 0 ? 0 : 1, at:P[Math.round(mean)], lo:quant(P, .05), hi:quant(P, .95), sp:Math.round(P.slice(quant(P, .05), quant(P, .95) + 1).reduce((a, v) => a + v, 0) * 100) }; }
  const SCORE = new Map(), rounds3 = () => SCORE.size + (SCORE.has(S.q.id) ? 0 : 1), pt3 = w => w < 0 ? [1, 1] : w ? [0, 1] : [1, 0];
  function bank3(){ SCORE.set(S.q.id, pt3(S.R.win)); }
  const totals3 = () => { const now = pt3(S.R.win); return [0, 1].map(i => [...SCORE.entries()].reduce((a, [k, v]) => a + (k === S.q.id ? 0 : v[i]), now[i])); };
  const m2 = v => money(r6(Math.round(v * 100) / 100));

  function steps3(add0, q, R){
    const add = mixAdd(add0, q), { p, mean } = R, m = Math.round(mean), sN = SN[q.st], ex = q.k0 + q.M - q.n0, call = askN(`Today ${q.n0} people played the ${sN}, and ${q.k0} of them won a prize. Tomorrow ${q.M} people will play. About how many will win?`, [[m], [ex], [Math.round(q.M / 2)], [q.k0 * 2], [Math.round(q.M * .75)], [q.k0]], v => `About ${vs(v)}`, { n:4, hold:true }), cw = Object.fromEntries(call.opts.map(o => [o[0], o[1].replace("About", "about")])), NM = i => cap(teamN(i));
    add("call", "Call it", "You run the stall. Commit to a number.", { dur:900, ask:call });
    add("share", "Use today to predict", "", { dur:900, back:calledBack("call", cw, call.ok), tipNow:() => told("share") ? `Tomorrow’s people are like today’s: about ${p1n(p)} of them should win.${verdict("call", cw, call.ok)}` : "Nothing has changed at the stall, so tomorrow should be like today.", tip:`Tomorrow’s people are like today’s: about ${p1n(p)} of them should win. You said about 100. Look again.`, ask:askD("Which working makes a good prediction?", [[EQ(`${FR(q.k0, q.n0)} = ${p1n(p)}, <wbr>and ${p1n(p)} of ${q.M} = ${m}`), Yes(`the share stays about the same, and the number of people changes.`)], [EQ(`${q.M} − ${q.n0} = ${q.M - q.n0}, <wbr>and ${q.k0} + ${q.M - q.n0} = ${ex}`), `That says that all ${q.M - q.n0} extra people win.`], Math.round(q.M / q.k0) === m ? [EQ(`half of ${q.M} = ${vs(q.M / 2)}`), `${q.k0} of ${q.n0} isn’t half.`] : [EQ(`${q.M} ÷ ${q.k0} ${isInt(q.M / q.k0) ? "=" : "≈"} ${vs(q.M / q.k0, 0)}`), `That shares out the people. What share of them won today?`]], { ms:2000 }), w:[LINE(`Today: ${FR(q.k0, q.n0)} = ${p1n(p)} won`, { gate:"share" }), LINE(`Tomorrow: ${p1n(p)} of ${q.M} = ${NUM(m)}`, { gate:"share", ans:true })] });
    add("day", "Pretend it is tomorrow", `For each person, take a number from 00 to 99. ${vs(p.v * 100)} of them mean a win.`, { dur:900, side:dayCard3, sideKey:"day", hands:true, w:[SENT(() => { const L = needLive(); return L.days.length ? `${plural(L.days.length, "pretend tomorrow")}: ${vs(meanL(L.days), 1)} winners on average.` : curId() === "day" ? "No pretend tomorrows yet." : "We didn’t try a pretend tomorrow."; }, { live:true })] });
    add("days", "1,000 tomorrows", "", { dur:3000, tipNow:() => told("days") ? `In 1,000 days there is still some luck, so a column beside ${m} can come out taller.` : "Each column counts the days with that many winners.", tip:`In 1,000 days there is still some luck, so a column beside ${m} can come out taller.`, ask:askD(`We expect ${m} winners. How often is it exactly ${m}?`, [[`About ${vs(Math.round(R.at * 100))} days in 100`, Yes(`it is the most likely number, but there are many others. On about ${R.sp} days in 100 it is from ${R.lo} to ${R.hi}.`)], ["On most days", `Look at the column for ${m}. Then look at all the others.`], ["Never: it is only an average", "It is the most likely number of all. It just isn’t very likely."]], { ms:2600 }), w:[LINE(`Exactly ${m}: about ${vs(Math.round(R.at * 100))} days in 100`, { gate:"days" }), LINE(`From ${R.lo} to ${R.hi}: about ${R.sp} days in 100`, { gate:"days" })] });
    add("stock", "How many prizes?", `A spare prize costs you ${money(q.co)}. Each winner who misses out costs you ${money(q.cu)}.`, { dur:900, side:setCard3, sideKey:"set", hands:true });
    add("open", "Tomorrow comes", "", { dur:3600, say:() => { const w = day3(), c = q.pk.map(s => m2(w <= s ? q.co * (s - w) : q.cu * (w - s))); return `${w} people won. ${TEAM[0][0]} lost ${c[0]}, and ${teamN(1)} lost ${c[1]}. That is one day’s luck, so now look at every kind of day.`; }, tip:"One real day, with its own luck." });
    const cmp = R.b > m ? "u" : R.b < m ? "d" : "e", close = q.cu !== q.co, O = { e:[`Right at ${m}`, cmp === "e" ? Yes(close ? `the two costs are so close that the best is still ${R.b}.` : `the two mistakes cost the same, so stay in the middle. The best is ${R.b}.`) : cmp === "u" ? `Then you run out on nearly half of the days, and that is the dearer mistake.` : `Then you have spares on about half of the days, and that is the dearer mistake.`], u:[`A few more than ${m}`, cmp === "u" ? Yes(`running out costs more than a spare, so some spares are worth having. The best is ${R.b}.`) : cmp === "e" ? close ? "The two costs are too close for that to help." : "Spares cost just as much as running out. There is nothing to gain." : "Spares are the dearer mistake here."], d:[`A few fewer than ${m}`, cmp === "d" ? Yes(`a spare costs more than running out, so it is better to have too few. The best is ${R.b}.`) : cmp === "e" ? close ? "The two costs are too close for that to help." : "Running out costs just as much as spares. There is nothing to gain." : "Running out is the dearer mistake here."] };
    add("best", "What does each number cost?", "The line is the average cost, over every kind of day.", { dur:900, ask:askD("Where is the cheapest number of prizes?", [O[cmp], ...["e", "u", "d"].filter(z => z !== cmp).map(z => O[z])], { ms:2200 }), w:[LINE(`Best: ${NUM(R.b)} prizes, ${m2(R.bc)} a day`, { gate:"best", ans:true })].concat([0, 1].map(i => LINE(`${TEAM[i][0]}: ${q.pk[i]} prizes, ${m2(R.c[i])} a day`, { gate:"best" }))) });
    add("score", "Who gets the point?", "", { dur:1200, tipNow:() => S.R.win < 0 ? "Both numbers cost the same on average, so both teams get a point." : `${NM(S.R.win)} had the cheaper number, on average.`, tip:"Both numbers cost the same on average, so both teams get a point.", side:score3, sideKey:"score", w:[SENT(R.win < 0 ? "A tie: a point each." : `${TEAM[R.win][0]} had the better call. One lucky day doesn’t change that.`)] });
    const tot = q.k0 + q.d2, all = q.n0 + q.M, av = (p.v + q.d2 / q.M) / 2; add("more", "More results", "Another class ran the same stall.", { dur:1200, ask:askD(`${q.d2} of their ${q.M} people won. What is the best estimate now?`, [[EQ(`${FR(`${q.k0} + ${q.d2}`, `${q.n0} + ${q.M}`)} = ${FR(tot, all)} <wbr>${p1e(tot / all)}`), Yes("put the groups together, and every person counts once.")], [`halfway between ${EQ(p1n(p))} and ${EQ(`${p1n(q.d2 / q.M)} <wbr>${p1e(av)}`)}`, `That counts our ${q.n0} people as much as their ${q.M}.`], [EQ(`${p1n(p)}, as before`), `That throws away ${q.M} results. It is the same stall.`]], { ms:2200 }), w:[LINE(`Together: ${FR(tot, all)} ${p1e(tot / all)}`, { gate:"more", ans:true })] });
    add("live", "Explore: stock the stall", "Move the line. How often do you run out, and what does it cost?", liveD());
  }

  /* ---------------- the cards ---------------- */
  function dayCard3(){ const L = needLive(), r = runOf("d3"), n = r ? r.shown : L.days.length, D = L.days.slice(0, n), full = L.days.length >= 100; return `<div class="vHead">${n ? plural(n, "pretend tomorrow") : "A pretend tomorrow"}</div>${tiles([tile("last day", n ? D[n - 1] : "–"), tile("average", n ? vs(meanL(D), 1) : "–")])}<div class="ovBtns">${chip("day3", 1, "One tomorrow", " go", full)}${chip("day3", 10, "Ten more", "", full)}${chip("day30", 1, "Start again", "", !n)}</div>${vsay(n >= 10 ? "How far from the average do the days get?" : `Each person who wins is green. ${S.q.M} people.`, "ask")}`; }
  function setCard3(){
    const q = S.q, stp = i => `<div class="stk">${[-10, -1, 1, 10].map(v => `<button type="button" data-act="st${i}" data-v="${v}" aria-label="${v < 0 ? `${-v} fewer` : `${v} more`}"${q.pk[i] + v < 0 || q.pk[i] + v > q.M ? " disabled" : ""}>${v < 0 ? "−" : "+"}${Math.abs(v)}</button>`).join("")}</div>`;
    return [0, 1].map(i => { const cpu = i && isCpu(), h = q.hide[i]; return `<div class="bid t${i}"><div class="bh"><b style="color:${TEAM[i][1]}">${cap(teamN(i))}</b>${cpu ? "" : `${h ? "" : `<span class="bv">${q.pk[i]}</span>`}<button type="button" class="ovChip" data-act="hide" data-v="${i}">${h ? "Show" : "Hide"}</button>`}</div>${cpu ? `<small>Its number is ready, and hidden.</small>` : h ? `<small>Ready, and hidden.</small>` : stp(i)}</div>`; }).join("") + vsay(`Spare: ${money(q.co)}. Missing out: ${money(q.cu)}.`, "ask");
  }
  function score3(){ const t = totals3(), n = rounds3(), lead = t[0] === t[1] ? "It is level." : `${cap(teamN(t[0] > t[1] ? 0 : 1))} is in front.`; return `<div class="vHead">${n === 1 ? "After 1 round" : `After ${n} rounds`}</div>${tiles([tile(TEAM[0][0], `<span style="color:${TEAM[0][1]}">${t[0]}</span>`), tile(isCpu() ? "Computer" : TEAM[1][0], `<span style="color:${TEAM[1][1]}">${t[1]}</span>`)])}<div class="ovBtns">${chip("again3", 1, "Next round", " go")}${chip("wipe", 1, "Start the scores again")}</div>${vsay(lead, "ask")}`; }
  function day3(){ const R = S.R, q = S.q; if(R.day == null) R.day = keepT("day3" + q.id, () => tally(q.M, R.p.v)); return R.day; }

  /* ---------------- the pictures ---------------- */
  const duckH = (x, y, s) => ZZ(x, y, s, `<path d="M-46 8Q-50 -12 -30 -4Q-14 2 0 -6Q-8 -44 20 -44Q44 -42 38 -14Q34 -4 40 8Q42 40 0 40Q-40 40 -46 8Z" fill="#fde047" stroke="#a16207" stroke-width="5"/><path d="M38 -28L56 -22L38 -16Z" fill="#fb923c" stroke="#a16207" stroke-width="4"/><circle cx="24" cy="-29" r="4.500" fill="#1e293b"/><path d="M-22 12Q-4 24 14 10" fill="none" stroke="#a16207" stroke-width="5"/>`), giftH = (x, y, s, o) => `<g${gO(o)}>${ZZ(x, y, s, `<rect x="-32" y="-14" width="64" height="50" fill="#fca5a5" stroke="#b91c1c" stroke-width="5"/><rect x="-37" y="-26" width="74" height="16" fill="#f87171" stroke="#b91c1c" stroke-width="5"/><path d="M0 -26V36M0 -27C-8 -46 -26 -44 -24 -34C-22 -28 -8 -27 0 -27C8 -27 22 -28 24 -34C26 -44 8 -46 0 -27Z" fill="none" stroke="#fef08a" stroke-width="7"/>`)}</g>`;
  const stall3 = (x, y, w, h, st) => stallH(x, y, w, h, SC[st][0], SC[st][1]) + (st === 0 ? hoopH : st === 1 ? ringsH : duckH)(x + w / 2, y + h * .5, h * .38), WON = [["#4ade80", "#15803d"]], LOST = [["#ffffff", "#94a3b8"]];
  /* a crowd in which some have won, in a mixed order that stays the same */
  function crowd3(b, N, won, o){ const F = blockIn(b, N, { max:o.max || G.u * 1.9 }), ord = kept({ tab:3, N, st:S.q.st }, o.salt || "c", N); let s = ""; for(let i = 0; i < N; i++){ const at = seat(F, i), z = o.t == null ? 1 : seg(o.t, i / N * .8, i / N * .8 + .2); s += figH(at.x, at.y, at.h, z < .5 ? [LK0] : ord[i] < won ? WON : LOST); } return { s, F }; }
  function scene3(k){
    const sp = [], u = G.u, q = S.q, R = S.R; if(G.card){ const h = G.H * .94, w = h * 1.05; const C = crowd3({ x:G.W * .42, y:G.H * .06, w:G.W * .54, h:G.H * .88 }, q.n0, q.k0, { max:99 }); sp.push(rawS("c3", stall3(G.W * .06, G.H * .03, w, h, q.st) + C.s, { z:1 })); return sp; }
    const b = roomK(k), id = idAt(k); if(id === "day"){ day3S(sp, b); return sp; } if(id === "days"){ days3S(sp, b, k); return sp; } if(id === "best" || id === "score"){ cost3S(sp, b, k); return sp; } if(id === "live"){ live3S(sp, b); return sp; } if(id === "more"){ more3S(sp, b, k); return sp; }
    if(id === "stock"){ const h1 = Math.min(b.h * .5, b.w * .5), w = Math.min(b.w * .5, h1 * 1.2); sp.push(rawS("st", stall3(b.x + b.w / 2 - w / 2, b.y + u * .4, w, h1, q.st), { z:1 })); const gp = u * 1.4, cw = (b.w - gp) / 2, y = b.y + h1 + u * 2.6, ch = b.y + b.h - y - u * 1.6; [0, 1].forEach(i => { const x = b.x + i * (cw + gp), hid = q.hide[i], n = q.pk[i], F = blockIn({ x:x + u * .4, y:y + u * .3, w:cw - u * .8, h:ch - u * .6 }, Math.max(hid ? 1 : n, 60), { max:u * 1.6, top:1 }); let s = `<rect x="${f1(x)}" y="${f1(y)}" width="${f1(cw)}" height="${f1(ch)}" rx="8" fill="${TEAM[i][2]}" stroke="${TEAM[i][3]}" stroke-width="2.4"/>`; if(!hid) for(let j = 0; j < n; j++){ const a = seat(F, j); s += giftH(a.x, a.y, F.p * .86); } sp.push(rawS("tr" + i, s, { z:1 }), txS("tn" + i, x + cw / 2, y - u * .5, cap(teamN(i)), { cls:"ui", fs:ft(1.05), c:TEAM[i][1], fix:true, own:true }), txS("tc" + i, x + cw / 2, hid ? y + ch / 2 + u * .5 : y + ch + u * 1.25, hid ? "?" : plural(n, "prize"), { cls:"ui", fs:hid ? u * 2.4 : ft(.95), c:hid ? "#94a3b8" : COL.muted, fix:true, own:true, cnt:true })); }); return sp; }
    if(id === "open"){ open3S(sp, b, G.e); return sp; }
    /* today beside tomorrow */
    const [A, B] = two1(b, .36, .36), m = Math.round(R.mean), g = got(k, "share"), C = crowd3({ x:A.x, y:A.y + u * 2.4, w:A.w, h:A.h - u * 4.4 }, q.n0, q.k0, { max:u * 2.4 }), D = blockIn({ x:B.x, y:B.y + u * 2.4, w:B.w, h:B.h - u * 4.4 }, q.M, { max:u * 1.9 }), ord = kept(q, "tm", q.M); let s = ""; for(let i = 0; i < q.M; i++){ const a = seat(D, i), z = seg(g, .2 + i / q.M * .5, .2 + i / q.M * .5 + .3); s += figH(a.x, a.y, a.h, z < .5 ? [["#dbeafe", "#93c5fd"]] : ord[i] < m ? WON : LOST); }
    sp.push(rawS("td", C.s, { z:1 }), rawS("tm", s, { z:1 })); const T = (key, X, Y, t, c) => sp.push(txS(key, X.x + X.w / 2, Y, t, { cls:"ui", fs:Math.min(ft(1.05), X.w / txW(t, 1, "ui")), c, fix:true, own:true })); T("h0", A, C.F.y - u * .8, `Today: ${q.n0} people`, COL.line); T("h1", B, D.y - u * .8, `Tomorrow: ${q.M} people`, COL.line); T("f0", A, C.F.y + C.F.h + u * 1.4, `${q.k0} won`, COL.ans); T("f1", B, D.y + D.h + u * 1.4, g > .8 ? `about ${m} should win` : "how many will win?", g > .8 ? COL.ans : COL.unk); return sp;
  }
  function day3S(sp, b){
    const u = G.u, q = S.q, R = S.R, L = needLive(), r = runOf("d3"), one = r && r.one, n = r ? r.shown : L.days.length, cur = one ? L.days[r.from] : n ? L.days[n - 1] : 0, t = one ? seg(r.t, 0, 1500) : 1, [A, B] = two1(b, .48, .48), C = crowd3({ x:A.x, y:A.y + u * 2, w:A.w, h:A.h - u * 2.6 }, q.M, cur, { max:u * 1.9, t:n || one ? t : 0, salt:"d" + (one ? r.from : n - 1) % 7 }), w1 = one && t < 1 ? "How many win?" : n ? `${cur} winners` : `${q.M} people`; sp.push(rawS("cr", C.s, { z:1 }), txS("cw", A.x + A.w / 2, C.F.y - u * .7, w1, { cls:"ui", fs:ft(1.05), c:n && !(one && t < 1) ? COL.ans : COL.line, fix:true, own:true, cnt:true }));
    const D = L.days, lo = Math.min(R.lo - 6, ...D), hi = Math.max(R.hi + 6, ...D), y = B.y + B.h - u * 3.4, F = dotsF({ x:B.x + u * .8, w:B.w - u * 1.6 }, [D], { lo:Math.max(0, lo), hi, fixed:true, step:(B.w - u * 1.6) / (hi - lo) < 10 ? 2 : 1, h:y - B.y - u * 2.6 }); axisS(sp, "dx", F, y, {}); const tot = D.map(v => [v, "#3b82f6"]); stack1(sp, "dd", F, tot, y, { t:i => r && i >= r.from ? one ? seg(r.t, 1500, 2100) : clamp((r.t - (i - r.from) * r.gap) / r.len, 0, 1) : 1 }); const xl = "winners in one day"; sp.push(txS("dl", B.x + B.w / 2, y + u * 2.9, xl, { cls:"ui", fs:Math.min(ft(.9), B.w / txW(xl, 1, "ui")), c:COL.muted, fix:true, own:true }), txS("dt", B.x + B.w / 2, B.y + u * 1.05, "Each dot is one day", { cls:"ui", fs:ft(1), c:COL.line, fix:true, own:true }));
  }
  const thou3 = q => keepT("t3" + [q.M, q.k0, q.n0].join(), () => [...Array(1000)].map(() => tally(q.M, q.k0 / q.n0)));
  function days3S(sp, b, k){
    const u = G.u, q = S.q, R = S.R, g = got(k, "days"), V = thou3(q), C = countM(V), m = Math.round(R.mean), lo = Math.max(0, Math.floor(R.mean - 3.4 * R.sd)), hi = Math.min(q.M, Math.ceil(R.mean + 3.4 * R.sd)), F = barsF({ x:b.x + u * .6, y:b.y + u * 4.8, w:b.w - u * 1.2, h:b.h - u * 5 }, lo, hi, Math.max(...C.values()) * 1.04), e = isS(k, "days") ? G.e : 1; barsS2(sp, "h", F, C, { t:ease(e), on:v => v === m, m:g, xl:"winners in one day" }); if(g > 0){ const c = C.get(m) || 0, t = `exactly ${m}: ${vs(c)} of our 1,000 days`; const hw = txW(t, ft(1), "ui") / 2, cx = clamp(F.X(m), b.x + hw, b.x + b.w - hw); let top = c; C.forEach((n, v) => { if(Math.abs(F.X(v) - cx) < hw + F.w / 2) top = Math.max(top, n); }); sp.push(txS("em", cx, F.y - F.H(top) - u * .5, t, { cls:"ui", fs:ft(1), c:COL.ans, fix:true, own:true, o:seg(g, .3, .7) })); braceS(sp, "br", "t", b.y + u * 2.6, F.X(R.lo) - F.w / 2, F.X(R.hi) + F.w / 2, { c:COL.start, o:seg(g, .6, 1) }); sp.push(txS("brt", (F.X(R.lo) + F.X(R.hi)) / 2, b.y + u * 1.5, `${R.lo} to ${R.hi}: about ${R.sp} days in 100`, { cls:"ui", fs:ft(1), c:COL.start, fix:true, own:true, o:seg(g, .6, 1) })); }
  }
  /* one day: people arrive, and each team hands out its prizes */
  function open3S(sp, b, e){
    const u = G.u, q = S.q, w = day3(), t = Math.round(w * seg(e, .05, .8)), h1 = b.h * .5, C = crowd3({ x:b.x, y:b.y + u * 2, w:b.w, h:h1 - u * 2.2 }, q.M, w, { max:u * 1.8, t:seg(e, .05, .85), salt:"op" }), gp = u * 1.4, cw = (b.w - gp) / 2; sp.push(rawS("cr", C.s, { z:1 }), txS("cw", b.x + b.w / 2, C.F.y - u * .7, `${t} winners`, { cls:"ui", fs:ft(1.08), c:COL.ans, fix:true, own:true, cnt:true }));
    const mx = Math.max(w, ...q.pk), y0 = b.y + h1 + u * 1.8, rh = (b.h - h1 - u * 2) / 2; [0, 1].forEach(i => { const s = q.pk[i], y = y0 + i * rh, bh = Math.min(u * 1.9, rh * .42), x = b.x + u * .2, W = b.w - u * .4, X = v => x + W * v / mx, use = Math.min(t, s), sh = Math.max(0, t - s), c = m2(w <= s ? q.co * (s - w) : q.cu * (w - s)), done = seg(e, .85, 1), t1 = w <= s ? w === s ? "exactly right" : `${plural(s - w, "spare")}: ${c}` : `${w - s} missed out: ${c}`; sp.push(txS("tn" + i, x, y + u * .3, `${cap(teamN(i))}: ${plural(s, "prize")}`, { a:"start", cls:"ui", fs:ft(1), c:TEAM[i][1], fix:true, own:true }), rawS("tb" + i, `<rect x="${f1(x)}" y="${f1(y + u * .75)}" width="${f1(Math.max(2, X(s) - x))}" height="${f1(bh)}" fill="${TEAM[i][2]}" stroke="${TEAM[i][1]}" stroke-width="2"/><rect x="${f1(x)}" y="${f1(y + u * .75)}" width="${f1(Math.max(0, X(use) - x))}" height="${f1(bh)}" fill="#86efac" stroke="${COL.ans}" stroke-width="2"/>${sh ? `<rect x="${f1(X(s))}" y="${f1(y + u * .75)}" width="${f1(X(s + sh) - X(s))}" height="${f1(bh)}" fill="#fecaca" stroke="#dc2626" stroke-width="2"/>` : ""}`, { z:1 })); if(done > 0) sp.push(txS("tc" + i, b.x + b.w - u * .2, y + u * .3, t1, { a:"end", cls:"ui", fs:ft(1), c:w > s ? COL.red : w === s ? COL.ans : COL.line, fix:true, own:true, o:done })); });
  }
  /* the average cost for every number of prizes */
  function costF3(b, q, lo, hi, pts){ const u = G.u, V = []; for(let s = lo; s <= hi; s++) V.push(cost3(q, s)); const top = Math.max(...V) * 1.08, x = b.x + u * 3.7, w = b.w - u * 4.6, y = b.y + b.h - u * 3, h = b.h - u * 4.8; void pts; return { lo, hi, V, top, x, w, y, h, X:s => x + w * (s - lo) / (hi - lo), Y:c => y - h * c / top }; }
  function costLS(sp, F){ const u = G.u, L = [], X = [], ty = niceT(F.top, 4), tx = Math.max(1, niceT(F.hi - F.lo, Math.max(3, Math.floor(F.w / (u * 3.4))))); let s = ""; for(let c = 0; c <= F.top; c += ty){ s += `<line x1="${f1(F.x)}" y1="${f1(F.Y(c))}" x2="${f1(F.x + F.w)}" y2="${f1(F.Y(c))}" stroke="#e2e8f0" stroke-width="1.4"/>`; L.push({ x:F.x - u * .5, y:F.Y(c) + u * .3, h:money(c), a:"end" }); } for(let v = Math.ceil(F.lo / tx) * tx; v <= F.hi; v += tx) X.push({ x:F.X(v), y:F.y + u * 1.25, h:vs(v), a:"middle" }); s += `<path d="M${f1(F.x)} ${f1(F.y - F.h)}V${f1(F.y)}H${f1(F.x + F.w)}" fill="none" stroke="${COL.line}" stroke-width="2.4"/><path d="${F.V.map((c, i) => `${i ? "L" : "M"}${f1(F.X(F.lo + i))} ${f1(F.Y(c))}`).join("")}" fill="none" stroke="#475569" stroke-width="3.4" stroke-linejoin="round"/>`; sp.push(rawS("ax", s, { z:0 }), { t:"nums", k:"axl", list:L, fs:u * .82, o:1, z:1 }, { t:"nums", k:"axm", list:X, fs:u * .82, o:1, z:1 }, txS("axr", F.x + F.w / 2, F.y + u * 2.65, "prizes ready", { cls:"ui", fs:ft(.9), c:COL.muted, fix:true, own:true }), txS("axy", F.x - u * 2.4, F.y - F.h - u * .75, "average cost a day", { a:"start", cls:"ui", fs:ft(.9), c:COL.muted, fix:true, own:true })); }
  function cost3S(sp, b, k){
    const u = G.u, q = S.q, R = S.R, g = got(k, "best"), sc = isS(k, "score") ? G.e : 0, lo = Math.max(0, Math.min(Math.floor(R.mean - 3.2 * R.sd), ...q.pk.map(v => v - 2))), hi = Math.min(q.M, Math.max(Math.ceil(R.mean + 3.2 * R.sd), ...q.pk.map(v => v + 2))), F = costF3(b, q, lo, hi); costLS(sp, F); const m = Math.round(R.mean), x = F.X(m); sp.push(rawS("mn", `<line x1="${f1(x)}" y1="${f1(F.y)}" x2="${f1(x)}" y2="${f1(F.y - F.h * .96)}" stroke="${COL.soft}" stroke-width="2" stroke-dasharray="5 5"/>`, { z:0 }));
    if(g > 0){ const X = F.X(R.b), y = F.y - F.h * .55; sp.push(rawS("bs", `<path d="M${f1(X)} ${f1(F.Y(R.bc))}V${f1(y)}" stroke="${COL.ans}" stroke-width="2.6" stroke-dasharray="6 4"/><circle cx="${f1(X)}" cy="${f1(F.Y(R.bc))}" r="${f1(u * .62)}" fill="#fff" stroke="${COL.ans}" stroke-width="4"/>`, { z:2, o:g })); if(g > .5) tagG(sp, "bst", F, X, y - u * 1.7, `best: ${R.b}, ${m2(R.bc)}`, COL.ans, false); }
    const same = q.pk[0] === q.pk[1], Y = [.93, .74]; [0, 1].forEach(i => { const s = q.pk[i], X = F.X(s), yt = F.y - F.h * Y[i], t = `${cap(teamN(i))}: ${s}${g > .6 ? `, ${m2(R.c[i])}` : ""}`, fs = ft(.98), w = txW(t, fs, "ui") + u * .9, tx = clamp(X + (same ? (i ? 1 : -1) * w * .3 : 0), F.x + w / 2 + 4, F.x + F.w - w / 2 - 2), win = sc > 0 && (R.win < 0 || R.win === i); sp.push(rawS("tl" + i, `<line x1="${f1(X)}" y1="${f1(F.Y(R.c[i]))}" x2="${f1(X)}" y2="${f1(yt)}" stroke="${TEAM[i][1]}" stroke-width="2.6"/><circle cx="${f1(X)}" cy="${f1(F.Y(R.c[i]))}" r="${f1(u * .42)}" fill="${TEAM[i][1]}" stroke="#fff" stroke-width="2"/>`, { z:3 }), rawS("tr" + i, `<rect x="${f1(tx - w / 2)}" y="${f1(yt - u * .82)}" width="${f1(w)}" height="${f1(u * 1.65)}" rx="${f1(u * .45)}" fill="${win ? "#dcfce7" : "#fff"}" stroke="${win ? COL.ans : TEAM[i][1]}" stroke-width="${win ? 3.4 : 2}"/>`, { z:5 }), txS("tt" + i, tx, yt + fs * .35, t, { cls:"ui", fs, c:TEAM[i][1], fix:true, own:true, halo:false, z:6, cnt:true })); });
  }
  /* our people and the other class’s, together */
  function more3S(sp, b, k){
    const u = G.u, q = S.q, g = got(k, "more"), t = ease(g), N = q.n0 + q.M, F = blockIn({ x:b.x, y:b.y + u * 2.4, w:b.w, h:b.h - u * 4.4 }, N, { max:u * 1.9 }), [A, B] = two1(b, .28, .3), C1 = blockIn({ x:A.x, y:A.y + u * 2.4, w:A.w, h:A.h - u * 4 }, q.n0, { max:u * 1.9 }), C2 = blockIn({ x:B.x, y:B.y + u * 2.4, w:B.w, h:B.h - u * 4 }, q.M, { max:u * 1.9 }), o1 = kept(q, "a", q.n0), o2 = kept(q, "b", q.M), P = []; let w = 0, l = q.k0 + q.d2; const put = (at, win) => { const to = seat(F, win ? w++ : l++); P.push(Object.assign(walk(at, to, t), { L:[win ? WON[0] : LOST[0]] })); }; for(let i = 0; i < q.n0; i++) put(seat(C1, i), o1[i] < q.k0); for(let i = 0; i < q.M; i++) put(seat(C2, i), o2[i] < q.d2); crowdS(sp, "all", P); const T = (key, X, Y, s, c, o) => { if(o > 0) sp.push(txS(key, X.x + X.w / 2, Y, s, { cls:"ui", fs:Math.min(ft(1.02), X.w / txW(s, 1, "ui")), c, fix:true, own:true, o })); }; const o = 1 - seg(t, 0, .4); T("m0", A, C1.y - u * .8, "Ours", COL.line, o); T("m1", B, C2.y - u * .8, "The other class", COL.line, o); T("m2", A, C1.y + C1.h + u * 1.4, `${q.k0} of ${q.n0}: ${p1n(q.k0 / q.n0)}`, COL.ans, o); T("m3", B, C2.y + C2.h + u * 1.4, `${q.d2} of ${q.M}: ${p1n(q.d2 / q.M)}`, COL.ans, o); T("m4", b, F.y + F.h + u * 1.4, `${q.k0 + q.d2} of ${N}: ${p1n((q.k0 + q.d2) / N)}`, COL.ans, seg(t, .7, 1));
  }

  /* ---------------- Explore: move the stock ---------------- */
  const M3 = [50, 100, 200, 400], live3 = () => ({ days:[], p:S.q.k0 / S.q.n0, M:M3.includes(S.q.M) ? S.q.M : 200, s:null, co:S.q.co, cu:S.q.cu, ch:null }), lq3 = L => ({ M:L.M, k0:Math.round(L.p * 100), n0:100, co:L.co, cu:L.cu }), mean3 = L => L.M * Math.round(L.p * 100) / 100, stk3 = L => L.s == null ? L.s = Math.round(mean3(L)) : L.s, out3 = L => 1 - S3P(lq3(L)).slice(0, stk3(L) + 1).reduce((a, v) => a + v, 0);
  function live3S(sp, b){
    const u = G.u, L = needLive(), q = lq3(L), P = S3P(q), m = mean3(L), sd = Math.sqrt(m * (1 - q.k0 / 100)), s = stk3(L), lo = Math.max(0, Math.floor(m - 4.2 * sd)), hi = Math.min(L.M, Math.ceil(m + 4.2 * sd)), C = new Map(); for(let x = lo; x <= hi; x++) C.set(x, P[x] * 1000); const F = barsF({ x:b.x + u * .6, y:b.y + u * 4.6, w:b.w - u * 1.2, h:b.h - u * 4.8 }, lo, hi, Math.max(...C.values()) * 1.04); G.g3 = F; barsS2(sp, "h", F, C, { on:v => v > s, onC:"#fca5a5", onE:"#dc2626", c:"#bbf7d0", e:"#15803d", xl:"winners in one day" }); const X = clamp(F.X(s) + F.w / 2, F.x, F.x + F.W), t = `${plural(s, "prize")} ready`, w = txW(t, ft(1.02), "ui"), out = out3(L); sp.push(rawS("ln", `<line x1="${f1(X)}" y1="${f1(F.y + u * .4)}" x2="${f1(X)}" y2="${f1(b.y + u * 1.9)}" stroke="${COL.times}" stroke-width="3.6"/><circle cx="${f1(X)}" cy="${f1(F.y - F.h * .5)}" r="${f1(u * .72)}" fill="#fff" stroke="${COL.times}" stroke-width="3.4"/><path d="M${f1(X - u * .14)} ${f1(F.y - F.h * .5 - u * .26)}l${f1(-u * .22)} ${f1(u * .26)}l${f1(u * .22)} ${f1(u * .26)}M${f1(X + u * .14)} ${f1(F.y - F.h * .5 - u * .26)}l${f1(u * .22)} ${f1(u * .26)}l${f1(-u * .22)} ${f1(u * .26)}" fill="none" stroke="${COL.times}" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>`, { z:4 }), txS("lt", clamp(X, b.x + w / 2, b.x + b.w - w / 2), b.y + u * 1.3, t, { cls:"ui", fs:ft(1.02), c:COL.times, fix:true, own:true, cnt:true }));
    const t1 = `enough: ${p0n(1 - out)}`, t2 = `run out: ${p0n(out)}`, y = b.y + u * 3.5; sp.push(txS("l1", b.x + u * .6, y, t1, { a:"start", cls:"ui", fs:ft(1), c:COL.ans, fix:true, own:true, cnt:true }), txS("l2", b.x + b.w - u * .6, y, t2, { a:"end", cls:"ui", fs:ft(1), c:COL.red, fix:true, own:true, cnt:true }));
  }
  const at3 = x => { const F = G.g3; return clamp(Math.round((x - F.x) / F.w - 1 + F.lo), 0, needLive().M); }, HAND3 = { at:p => { const F = G.g3; return curId() !== "live" || !F || p[0] < F.x - 8 || p[0] > F.x + F.W + 8 || p[1] < F.y - F.h - G.u * 3 || p[1] > F.y + G.u * 1.6 ? null : { s:at3(p[0]), drag:true }; }, down:(z, L) => { L.s = z.s; return true; }, move:(p, D, L) => { L.s = at3(p[0]); } };
  const CH3 = [
    { h:"Run out on fewer than 1 day in 20, with as few prizes as you can.", ok:L => { const P = S3P(lq3(L)); return stk3(L) === quant(P, .95 + 1e-9); } }, { h:"Find the cheapest number of prizes.", ok:L => cost3(lq3(L), stk3(L)) - cost3(lq3(L), best3(lq3(L))) < 1e-9 },
    { h:"Change the costs so that the best number is at least 10 more than the average.", ok:L => best3(lq3(L)) - mean3(L) >= 10 && stk3(L) === best3(lq3(L)) }, { h:"Make it cheapest to have fewer prizes than the average, and go there.", ok:L => L.co > L.cu && stk3(L) === best3(lq3(L)) && stk3(L) < mean3(L) },
    { h:"400 people. Have enough prizes on 99 days in 100.", ok:L => L.M === 400 && out3(L) <= .01 && out3(L) > .004 }
  ];
  const setS = L => { L.s = Math.round(mean3(L)); };
  function live3Card(){
    const L = needLive(), c = L.ch, done = c && c.ok(L), q = lq3(L), s = stk3(L); return `${stepr("lp3", "Winners in every 100", Math.round(L.p * 100), L.p <= .06, L.p >= .94)}<div class="vHead" style="margin-top:.5em">People</div><div class="ovBtns" style="margin-top:0">${M3.map(v => chip("lm3", v, v, v === L.M ? " on" : "")).join("")}</div>${stepr("ls3", "Prizes ready", s, s <= 0, s >= L.M)}${stepr("lco", "Spare costs $", L.co, L.co <= 1, L.co >= 20)}${stepr("lcu", "Missing out $", L.cu, L.cu <= 1, L.cu >= 20)}<div class="vSay">Average cost: <b>${m2(cost3(q, s))}</b> a day. Expect ${vs(mean3(L), 1)} winners.</div>${chalB(L, c && c.h, done)}`;
  }
  const ACT3 = { day3:(L, v) => { const a = L.days.length, m = Math.min(+v, 100 - a), q = S.q; for(let i = 0; i < m; i++) L.days.push(tally(q.M, S.R.p.v)); goRun("d3", a, m, { one:2100, gap:170, len:560, all:2400 }); }, day30:L => { L.days = []; }, st0:(L, v) => { const q = S.q; q.pk[0] = clamp(q.pk[0] + +v, 0, q.M); return "again"; }, st1:(L, v) => { const q = S.q; q.pk[1] = clamp(q.pk[1] + +v, 0, q.M); return "again"; }, hide:(L, v) => { S.q.hide[+v] = !S.q.hide[+v]; }, again3:() => { newQ(); return "new"; }, wipe:() => { SCORE.clear(); newQ(); return "new"; }, lp3:(L, v) => { L.p = clamp(Math.round(L.p * 100) + +v * 5, 5, 95) / 100; setS(L); }, lm3:(L, v) => { L.M = +v; setS(L); }, ls3:(L, v) => { L.s = clamp(stk3(L) + +v, 0, L.M); }, lco:(L, v) => { L.co = clamp(L.co + +v, 1, 20); }, lcu:(L, v) => { L.cu = clamp(L.cu + +v, 1, 20); }, chal:L => nextCh(L, CH3) };

  /* ---------------- tab 4: what’s in the bag? ---------------- */
  /* B: how many of the 10 counters are red in each bag it could be · cl: numbers of draws to choose from; the right one is the smallest that is right 9 times in 10 · N: the question asks about N draws and then 2N */
  const Q4 = {
    a:[{ B:[2, 5, 8], cl:[5, 10, 20, 50], N:10 }, { B:[3, 7], cl:[3, 10, 30, 100], N:5 }, { B:[1, 4, 7], cl:[5, 10, 20, 50], N:10 }],
    b:[{ B:[2, 4, 6, 8], cl:[10, 20, 50, 100], N:20 }, { B:[4, 6], cl:[5, 10, 20, 50], N:20 }, { B:[5, 8], cl:[5, 10, 20, 50], N:10 }, { B:[3, 5, 7], cl:[10, 20, 50, 100], N:20 }],
    c:[{ B:[6, 7], cl:[20, 50, 100, 200], N:50 }, { B:[1, 2, 3], cl:[20, 50, 100, 200], N:50 }, { B:[1, 2], cl:[10, 30, 100, 300], N:50 }]
  };
  const mk4 = (z, l) => ({ tab:4, l, B:z.B, cl:z.cl, N:z.N, r:pick(z.B) });
  const BP = new Map(), bin4 = (N, r) => { const k = N + "/" + r; let v = BP.get(k); if(!v){ if(BP.size > 3000) BP.clear(); v = r <= 0 ? [1].concat(Array(N).fill(0)) : r >= 10 ? Array(N).fill(0).concat([1]) : binP(N, r / 10); BP.set(k, v); } return v; };
  /* how often naming the most likely bag is right, after N draws, when each bag is as likely as the others (exact) */
  const right4 = (B, N) => { const P = B.map(r => bin4(N, r)); let a = 0; for(let k = 0; k <= N; k++) a += Math.max(...P.map(p => p[k])); return a / B.length; };
  /* out of 100 times that you see k reds in N draws, how often it is each bag */
  const post4 = (B, N, k) => { const P = B.map(r => bin4(N, r)[k]), t = P.reduce((a, v) => a + v, 0); return P.map(v => v / t); };
  function derive4(q){
    const B = q.B, need = q.cl.slice().sort((a, b) => a - b).find(n => right4(B, n) >= .9 - 1e-12), v1 = right4(B, q.N), v2 = right4(B, 2 * q.N); let best = null; for(let x = 0; x <= 10; x++){ const o = B.map((r, i) => [bin4(10, r)[x], i]).sort((a, b) => b[0] - a[0]); if(o[0][0] < 1.4 * o[1][0]) continue; if(!best || o[1][0] > best.p) best = { x, m1:B[o[0][1]], m2:B[o[1][1]], p:o[1][0], p1:o[0][0] }; } return { need, v1, v2, S2:best };
  }
  const rd = n => `${n} red`, drW = n => plural(n, "draw");
  function steps4(add0, q, R){
    const add = mixAdd(add0, q), { need, v1, v2, S2 } = R, B = q.B, L = q.cl.filter(v => v !== need), call = askN(`One of these ${wN(B.length)} bags is under the counter. You take out a counter, look, and put it back. How many draws until you can name the bag, and be right at least <b>9 times in 10</b>?`, [[need], ...L.map(v => [v])], v => drW(v), { n:4, hold:true }), cw = call.words;
    add("call", "Call it", `Each bag has 10 counters: ${listAnd(B.map(rd)).replace(/ and ([^ ]+ red)$/, " or $1")}.`, { dur:900, ask:call });
    add("draw", "Draw and name it", "Draw, look, put it back. Name the bag when you’re ready.", { dur:900, side:drawCard4, sideKey:"draw", hands:true, w:[SENT(() => { const t = sum4(); return t.n ? `${ofN(t.k, t.n)} draws were red: ${p1n(t.k / t.n)}.` : curId() === "draw" ? "No draws yet." : "We didn’t draw any."; }, { live:true })] });
    add("open", "Open the bag", "", { dur:2400, say:() => { const L4 = needLive(), t = sum4(), P = t.n ? post4(B, t.n, t.k) : null, i = P ? P.indexOf(Math.max(...P)) : -1, nm = L4.nm; return `It had ${rd(q.r)}. ${nm == null ? "You didn’t name one." : nm === q.r ? `You named it after ${drW(t.n)}.` : `You named ${rd(nm)}.`} ${P ? `${nm === B[i] ? "Yours was the best bag to name" : `The best bag to name was ${rd(B[i])}`}: right ${vs(Math.round(P[i] * 100))} times in 100.` : "With no draws, every bag is as likely as the others."}`; }, tip:"Was it a good call, or a lucky one?" });
    add("could", "Could it be the other one?", `Each dot is a class that drew 10 times from that bag.`, { dur:1600, ask:askD(`Someone draws 10 times and gets ${S2.x} red${S2.x === 1 ? "" : "s"}. Could it be the bag with ${rd(S2.m2)}?`, [[`Yes: it happens ${S2.p < .005 ? "fewer than 1 time" : `about ${plural(Math.round(S2.p * 100), "time")}`} in 100`, Yes(`the bag with ${rd(S2.m1)} is more likely, but more likely isn’t certain.`)], [`No: ${rd(S2.m2)} gives ${S2.m2} red${S2.m2 === 1 ? "" : "s"} in 10 draws`, "It does on average. Look how far the dots spread."], [S2.x === S2.m1 ? `No: ${S2.x} matches the bag with ${rd(S2.m1)}` : `No: ${S2.x} is closer to ${S2.m1}`, `So ${rd(S2.m1)} is more likely. The other bag can still do it.`]], { ms:2200 }), w:[SENT(`${S2.x} red${S2.x === 1 ? "" : "s"} in 10 draws: more likely the bag with ${rd(S2.m1)}, but the one with ${rd(S2.m2)} can do it too.`, { gate:"could" })] });
    add("enough", "How many draws are enough?", "", { dur:1100, back:calledBack("call", cw, call.ok), tipNow:() => told("enough") ? `The line first gets to 90% ${need <= 2 * q.N && right4(B, 2 * q.N) >= .9 ? `by ${drW(2 * q.N)}` : "further along"}.${verdict("call", cw, call.ok)}` : "The line shows how often the best bag to name is the right one.", tip:"The line first gets to 90% further along. You said 100 draws. Look again.", ask:askD(`After ${q.N} draws you would be right about ${p0n(v1)} of the time. What about after ${2 * q.N}?`, [[v2 >= .995 ? "Over 99%" : `About ${p0n(v2)}`, Yes("more draws help, but each one helps less than the one before.")], ["100%: no more doubt", "Even then, luck can point to another bag."], [`Still about ${p0n(v1)}`, "More draws tell you more. The dots bunch up."]], { ms:2200 }), w:[LINE(`${q.N} draws: right ${p0n(v1)} of the time`, { gate:"enough" }), LINE(`${2 * q.N} draws: right ${v2 >= .995 ? "over 99%" : p0n(v2)} of the time`, { gate:"enough" }), LINE(`9 times in 10: ${NUM(need)} draws is enough`, { gate:"enough", ans:true })] });
    add("live", "Explore: two bags", "Which bags are easy to tell apart, and which are hard?", liveD());
  }

  /* ---------------- drawing ---------------- */
  const MAX4 = () => S.set.lvl === "c" ? 300 : 100;
  function sum4(){ const L = S.live && S.live.key === qKey ? S.live : { dr:[] }, r = runOf("d4"), D = L.dr || [], n = r ? r.shown : D.length; let k = 0; for(let i = 0; i < n; i++) k += D[i]; return { n, k }; }
  function drawCard4(){ const L = needLive(), t = sum4(), q = S.q, full = L.dr.length >= MAX4(); return `<div class="vHead">${t.n ? drW(t.n) : "No draws yet"}</div>${tiles([tile("red", t.k), tile("share", t.n ? p1n(t.k / t.n) : "–")])}<div class="ovBtns">${chip("dr4", 1, "Draw one", " go", full)}${chip("dr4", 10, "Ten more", "", full)}${chip("dr40", 1, "Start again", "", !t.n)}</div><div class="vHead" style="margin-top:.6em">Name the bag</div><div class="ovBtns" style="margin-top:0">${q.B.map(r => chip("nm4", r, rd(r), L.nm === r ? " on" : "")).join("")}</div>${vsay(L.nm != null ? `You named ${rd(L.nm)}. Next opens the bag.` : t.n >= 10 ? "Are you ready to name it?" : "Ten counters in the bag. How many are red?", "ask")}`; }
  /* one of the bags, closed or open */
  function sack4(sp, key, b, r, open, o){ o = o || {}; const T = bagOf(r, 10 - r), sh = kept({ tab:4, B:[r] }, "in", 10); bagS(sp, key, b, open > 0 ? sh.map(i => Object.assign({ o:open }, T[i])) : [], "bag", { n:10, o:o.o }); if(open < 1) sp.push(txS(key + "q", b.x + b.w / 2, b.y + b.h * .7, "?", { cls:"ui", fs:b.h * .38, c:"#b45309", fix:true, own:true, halo:false, z:2, o:(1 - open) * (o.o == null ? 1 : o.o) })); }
  function bags4(sp, b, B, o){
    const u = G.u, n = B.length, cs = [n, Math.ceil(n / 2)]; let F = null; cs.forEach(c => { const r = Math.ceil(n / c), h = Math.min((b.h - u * 1.7 * r) / r, b.w / c * 1.02, u * 11); if(!F || h > F.h + 1) F = { c, r, h }; }); const w = Math.min(b.w / F.c, F.h * 1.25), rh = F.h + u * 1.7, y0 = b.y + (b.h - rh * F.r) / 2; return B.map((r, i) => { const row = Math.floor(i / F.c), inR = row === F.r - 1 ? n - F.c * row : F.c, x = b.x + b.w / 2 + (i % F.c - (inR - 1) / 2) * w, bw = F.h * .92, X = { x:x - bw / 2, y:y0 + row * rh, w:bw, h:F.h }; sack4(sp, "bg" + r, X, r, 1, {}); if(!o || o.t !== false) sp.push(txS("bt" + r, x, X.y + F.h + u * 1.2, rd(r), { cls:"ui", fs:ft(1.02), c:COL.red, fix:true, own:true })); return Object.assign(X, { cx:x }); });
  }
  const RB = ["#2563eb", "#dc2626"];
  function draw4S(sp, b){
    const u = G.u, q = S.q, L = needLive(), r = runOf("d4"), t = sum4(), one = r && r.one, tt = r ? r.t : 1e9, [A, B] = two1(b, .42, .46), last = one ? L.dr[r.from] : t.n ? L.dr[t.n - 1] : null, bh = Math.min(A.h * .56, A.w * .86, u * 14), X = { x:A.x + A.w / 2 - bh * .46, y:A.y + u * 3.4, w:bh * .92, h:bh }; sack4(sp, "bg", X, q.r, 0, {});
    if(last != null){ const f = one ? seg(tt, 0, 700) : 1, bk = one ? seg(tt, 1100, 1500) : 0, y = lerp(X.y + bh * .3, A.y + u * 1.7, ease(f) * (1 - ease(bk))), s = u * 3; sp.push(rawS("now", counterH(A.x + A.w / 2, y, s, last ? "R" : "B"), { z:3, o:(one ? seg(tt, 0, 160) : 1) * (1 - bk) })); }
    const y1 = X.y + bh + u * 1, H = A.y + A.h - y1, cap_ = Math.max(30, Math.min(100, L.dr.length)), F = blockIn({ x:A.x, y:y1, w:A.w, h:H }, cap_, { max:u * 1.6, top:1 }), from = Math.max(0, t.n - cap_); let s = ""; for(let i = from; i < t.n; i++){ const a = seat(F, i - from); s += counterH(a.x, a.y, F.p * .9, L.dr[i] ? "R" : "B"); } sp.push(rawS("sq", s, { z:1 }));
    share4(sp, B, L.dr, t.n, q.B);
  }
  function share4(sp, B, D, n, bags, o){ const u = G.u, F = gridF(B, niceM(Math.max(1, n)), {}); o = o || {}; axesG(sp, F, "draws", "share that were red"); bags.forEach(r => { const c = o.r === r ? COL.ans : "#fca5a5"; lineG(sp, "bl" + r, F, r / 10, c); const t = rd(r), fs = ft(.9), w = txW(t, fs, "ui") + u * .6, Y = F.Y(r / 10); sp.push(rawS("bw" + r, `<rect x="${f1(F.x + F.w - w - 2)}" y="${f1(Y - u * .72)}" width="${f1(w)}" height="${f1(u * 1.44)}" rx="${f1(u * .4)}" fill="#fff" stroke="${c}" stroke-width="2"/>`, { z:4 }), txS("bx" + r, F.x + F.w - w / 2 - 2, Y + fs * .35, t, { cls:"ui", fs, c:o.r === r ? COL.ans : COL.red, fix:true, own:true, halo:false, z:5 })); }); if(n) runS(sp, "rn", F, D, n, { c:"#334155" }); }

  /* ---------------- the pictures ---------------- */
  function scene4(k){
    const sp = [], u = G.u, q = S.q, R = S.R; if(G.card){ const n = q.B.length, h = Math.min(G.H * .92, G.W / (n + .3) * 1), w = h * 1.02; q.B.forEach((r, i) => sack4(sp, "bg" + r, { x:G.W / 2 + (i - (n - 1) / 2) * w - h * .46, y:G.H * .04, w:h * .92, h }, r, 1)); return sp; }
    const b = roomK(k), id = idAt(k), L = needLive(); if(id === "call"){ bags4(sp, { x:b.x, y:b.y + u * .4, w:b.w, h:b.h - u * .8 }, q.B); return sp; } if(id === "draw"){ draw4S(sp, b); return sp; } if(id === "live"){ live4S(sp, b); return sp; } if(id === "could"){ could4S(sp, b, k); return sp; } if(id === "enough"){ enough4S(sp, b, k); return sp; }
    /* open it, and see how good the call was */
    const e = G.e, t = sum4(), [A, B] = two1(b, .44, .5), h = Math.min(A.h * .72, A.w * .96, u * 17); sack4(sp, "bg", { x:A.x + A.w / 2 - h * .46, y:A.y + (A.h - h) / 2 - u * .6, w:h * .92, h }, q.r, seg(e, .1, .45)); sp.push(txS("bt", A.x + A.w / 2, A.y + (A.h + h) / 2 + u * .9, rd(q.r), { cls:"ui", fs:ft(1.2), c:COL.red, fix:true, own:true, o:seg(e, .3, .5) }));
    const P = t.n ? post4(q.B, t.n, t.k) : q.B.map(() => 1 / q.B.length), n = q.B.length, rh = Math.min((B.h - u * 3) / n, u * 5.4), y0 = B.y + (B.h - rh * n) / 2 + u * 1.2, tw = u * 4.2, W = B.w - tw - Math.max(u * 3.6, txW("99%+", ft(1), "ui") + u * .6), hd = t.n ? `${t.k} red in ${t.n}: how likely is each bag?` : "No draws: how likely is each bag?"; sp.push(txS("ph", B.x + B.w / 2, y0 - u * .9, hd, { cls:"ui", fs:Math.min(ft(1), B.w / txW(hd, 1, "ui")), c:COL.line, fix:true, own:true })); q.B.forEach((r, i) => { const y = y0 + i * rh, a = seg(e, .5 + i * .08, .85 + i * .05), me = L.nm === r, is = r === q.r; sp.push(txS("pt" + i, B.x + tw - u * .5, y + rh * .5 + u * .35, rd(r), { a:"end", cls:"ui", fs:ft(1), c:is && e > .45 ? COL.ans : COL.line, fix:true, own:true }), rawS("pb" + i, `<rect x="${f1(B.x + tw)}" y="${f1(y + rh * .22)}" width="${f1(W)}" height="${f1(rh * .56)}" fill="#f1f5f9"/><rect x="${f1(B.x + tw)}" y="${f1(y + rh * .22)}" width="${f1(W * P[i] * a)}" height="${f1(rh * .56)}" fill="${is && e > .45 ? "#86efac" : "#cbd5e1"}" stroke="${is && e > .45 ? COL.ans : "#64748b"}" stroke-width="2"/>`, { z:1 })); if(a > .3) sp.push(txS("pv" + i, B.x + tw + W * P[i] * a + u * .4, y + rh * .5 + u * .35, P[i] < .005 ? "0%" : P[i] > .995 && P[i] < 1 ? "99%+" : p0n(P[i]), { a:"start", cls:"ui", fs:ft(1), c:COL.line, fix:true, own:true, o:a })); if(me) sp.push(txS("pm" + i, B.x + tw + u * .4, y + rh * .5 + u * .3, W * P[i] > txW("your call", ft(.9), "ui") + u ? "your call" : "", { a:"start", cls:"ui", fs:ft(.9), c:COL.times, fix:true, own:true, halo:false, z:3 })); }); return sp;
  }
  /* a row of dots for each bag: what 200 classes got in 10 draws */
  function could4S(sp, b, k){
    const u = G.u, q = S.q, R = S.R, g = got(k, "could"), n = q.B.length, V = keepT("cd" + q.B.join(), () => q.B.map(r => [...Array(200)].map(() => tally(10, r / 10)))), lw = u * 5, X = { x:b.x + lw, w:b.w - lw - u * 1 }, rh = (b.h - u * 3) / n, e = isS(k, "could") ? G.e : 1, x = R.S2.x; let F = null; q.B.forEach((r, i) => { const y = b.y + rh * (i + 1) - u * .2; F = dotsF(X, V, { lo:-.5, hi:10.5, fixed:true, step:1, h:rh - u * .9 }); const y0 = b.y + rh * i; dotsS(sp, "cd" + i, F, V[i], { y, t:seg(e, i * .12, i * .12 + .6), c:"#f87171" }); sp.push(rawS("cl" + i, `<line x1="${f1(X.x)}" y1="${f1(y)}" x2="${f1(X.x + X.w)}" y2="${f1(y)}" stroke="${COL.soft}" stroke-width="1.8"/>`, { z:0 }), txS("ct" + i, b.x + lw - u * .7, (y0 + y) / 2 + u * .5, rd(r), { a:"end", cls:"ui", fs:ft(1.02), c:g > .5 && r === R.S2.m2 ? COL.times : COL.red, fix:true, own:true })); }); const yb = b.y + b.h - u * 3.2; const L = []; for(let v = 0; v <= 10; v++) L.push({ x:F.X(v), y:yb + u * 1.25, h:vs(v), a:"middle" }); sp.push({ t:"nums", k:"cn", list:L, fs:u * .86, o:1, z:1 }, txS("cx", X.x + X.w / 2, yb + u * 2.7, "reds in 10 draws", { cls:"ui", fs:ft(.9), c:COL.muted, fix:true, own:true }));
    const bw = (F.X(1) - F.X(0)) * .94; sp.push(rawS("cc", `<rect x="${f1(F.X(x) - bw / 2)}" y="${f1(b.y + u * .1)}" width="${f1(bw)}" height="${f1(yb - b.y + u * 1.6)}" rx="6" fill="${COL.times}" fill-opacity=".08" stroke="${COL.times}" stroke-width="2.4" stroke-dasharray="7 5"/>`, { z:0 }));
    if(g > .3){ const i = q.B.indexOf(R.S2.m2), c = V[i].filter(v => v === x).length, t = `${c} of these 200`, y = b.y + rh * i + u * 1.4, w = txW(t, ft(.95), "ui"); let tx = F.X(x) + bw / 2 + u * .5 + w / 2; if(tx + w / 2 > b.x + b.w) tx = F.X(x) - bw / 2 - u * .5 - w / 2; sp.push(rawS("cgr", `<rect x="${f1(tx - w / 2 - u * .4)}" y="${f1(y - u * 1.05)}" width="${f1(w + u * .8)}" height="${f1(u * 1.55)}" rx="${f1(u * .4)}" fill="#fff" stroke="${COL.times}" stroke-width="2"/>`, { z:4, o:g }), txS("cg", tx, y, t, { cls:"ui", fs:ft(.95), c:COL.times, fix:true, own:true, halo:false, z:5, o:g })); }
  }
  /* how often the best bag to name is right, after each number of draws */
  function enough4S(sp, b, k){
    const u = G.u, q = S.q, R = S.R, g = got(k, "enough"), M = Math.max(2 * q.N, R.need) * 1.25, F = gridF(b, niceT4(M), {}); axesG(sp, F, "draws", "share of the time you would be right"); lineG(sp, "l9", F, .9, COL.unk); const end = lerp(q.N, F.M, ease(g)); let d = ""; for(let n = 0; n <= end; n++) d += `${n ? "L" : "M"}${f1(F.X(n))} ${f1(F.Y(right4(q.B, n)))}`; sp.push(rawS("cv", `<path d="${d}" fill="none" stroke="#2563eb" stroke-width="3.4" stroke-linejoin="round"/>`, { z:3 })); const pt = (n, key, c, o, up) => { if(o <= 0) return; const v = right4(q.B, n); sp.push(rawS(key, `<circle cx="${f1(F.X(n))}" cy="${f1(F.Y(v))}" r="${f1(u * .5)}" fill="#fff" stroke="${c}" stroke-width="3.6"/>`, { z:4, o })); if(o > .5) tagG(sp, key + "t", F, F.X(n) + u * 1.5, F.Y(v) + (up ? 0 : u * .6), `${n}: ${v >= .995 ? "99%+" : p0n(v)}`, c, up); }; pt(q.N, "p1", COL.step, 1, false); pt(2 * q.N, "p2", COL.ans, seg(g, .5, 1), false); tagG(sp, "l9t", F, F.x + u * 2.6, F.Y(.9), "90%", COL.unk, true);
  }
  const niceT4 = v => [12, 20, 25, 50, 60, 100, 125, 150, 200, 250, 300, 400].find(z => z >= v - 1e-9) || Math.ceil(v);

  /* ---------------- Explore: two bags ---------------- */
  const N4 = [5, 10, 20, 50, 100], live4 = () => ({ dr:[], nm:null, a:3, b:5, N:10, ch:null });
  function live4S(sp, b){
    const u = G.u, L = needLive(), P = [bin4(L.N, L.a), bin4(L.N, L.b)]; let lo = L.N, hi = 0; P.forEach(p => p.forEach((v, i) => { if(v > .0015){ lo = Math.min(lo, i); hi = Math.max(hi, i); } })); const top = Math.max(...P[0], ...P[1]) * 1.1, rh = b.h / 2; [0, 1].forEach(i => { const r = i ? L.b : L.a, C = new Map(); for(let x = lo; x <= hi; x++) C.set(x, P[i][x]); const F = barsF({ x:b.x + u * .8, y:b.y + rh * i + u * 1.9, w:b.w - u * 1.6, h:rh - u * 1.9 + (i ? 0 : u * 1) }, lo, hi, top), ok = x => P[i][x] >= P[1 - i][x], good = P[i].reduce((a, v, x) => a + (ok(x) ? v : 0), 0), t = `The bag with ${rd(r)}: named correctly ${p0n(good)} of the time`; barsS2(sp, "lh" + i, F, C, { on:x => !ok(x), onC:"#fca5a5", onE:"#dc2626", c:"#bbf7d0", e:"#15803d", xl:i ? `reds in ${L.N} draws` : null }); sp.push(txS("lt" + i, b.x + b.w / 2, b.y + rh * i + u * 1.2, t, { cls:"ui", fs:Math.min(ft(1), b.w / txW(t, 1, "ui")), c:COL.line, fix:true, own:true, cnt:true })); });
  }
  const lr4 = L => right4([L.a, L.b], L.N), CH4 = [
    { h:"Tell 4 red from 6 red at least 9 times in 10.", ok:L => L.a === 4 && L.b === 6 && lr4(L) >= .9 }, { h:"Find two bags that five draws tell apart at least 95% of the time.", ok:L => L.N === 5 && lr4(L) >= .95 },
    { h:"Find two bags that are still hard to tell apart after 100 draws: right less than 90% of the time.", ok:L => L.N === 100 && lr4(L) < .9 }, { h:"Two bags just one counter apart. Be right at least 90% of the time.", ok:L => L.b - L.a === 1 && lr4(L) >= .9 },
    { h:"Make it close to a coin flip: right less than 60% of the time.", ok:L => lr4(L) < .6 }
  ];
  function live4Card(){ const L = needLive(), c = L.ch, done = c && c.ok(L), v = lr4(L); return `${stepr("ba", "Bag 1: red", L.a, L.a <= 0, L.a >= L.b - 1)}${stepr("bb", "Bag 2: red", L.b, L.b <= L.a + 1, L.b >= 10)}<div class="vHead" style="margin-top:.5em">Draws</div><div class="ovBtns" style="margin-top:0">${N4.map(n => chip("ln4", n, n, n === L.N ? " on" : "")).join("")}</div>${tiles([tile("right", p1n(v)), tile("wrong", p1n(1 - v))])}<div class="vSay">Red columns would be named as the other bag.</div>${chalB(L, c && c.h, done)}`; }
  const ACT4 = { dr4:(L, v) => { const a = L.dr.length, m = Math.min(+v, MAX4() - a); for(let i = 0; i < m; i++) L.dr.push(luck() < S.q.r / 10 ? 1 : 0); L.nm = null; goRun("d4", a, m, { one:1600, gap:170, len:420, all:2200 }); }, dr40:L => { L.dr = []; L.nm = null; }, nm4:(L, v) => { L.nm = L.nm === +v ? null : +v; }, ba:(L, v) => { L.a = clamp(L.a + +v, 0, L.b - 1); }, bb:(L, v) => { L.b = clamp(L.b + +v, L.a + 1, 10); }, ln4:(L, v) => { L.N = +v; }, chal:L => nextCh(L, CH4) };

  /* ---------------- tab 5: what’s wrong with it? ---------------- */
  /* q: the question they wanted to answer · si, go, wr, n: their plan · f: the results that mean yes · th: the chance their plan really measures, tr: the chance they wanted · bad: the part that is wrong · say: what they said, in % · T, R: the working for each */
  const GOAL = "There aren’t enough goes", PLENTY = "1,000 goes is plenty.", SIB = "The stand-in has the wrong chances", GOB = "One go is wrong", WRB = "They wrote down the wrong thing", MOREG = ["Do 10,000 goes", "That gets rid of the luck. The mistake is still there."];
  const PL = {
    coin:{ cx:"shots", q:"Zara scores 8 goals in every 10 shots. What is the chance that she scores both of her next two?", k:"coin", f:[0], si:"A coin: heads means a goal", go:"Flip it twice", wr:"Were both heads?", n:1000, th:.25, tr:.64, say:25, bad:"si", T:"0.5² = 25%", R:"0.8² = 64%",
      find:[[SIB, Yes("a coin gives a goal half of the time. Zara scores 8 in every 10.")], [GOB, "Two flips for two shots. That part is right."], [GOAL, PLENTY]], fx:"The digits 0 to 9: eight of them mean a goal", fix:[["Use the digits 0 to 9, and let eight of them mean a goal", Yes("eight digits in ten is 80%, the same as Zara.")], ["Flip the coin 8 times in each go", "She has only two shots."], MOREG] },
    cups:{ cx:"cups", q:"One in every four cups has a star underneath. You buy three. What is the chance of at least one star?", k:"spin4", f:[0], si:"A spinner with 4 equal parts: one part means a star", go:"Spin it once", wr:"Was it a star?", n:1000, th:.25, tr:37 / 64, say:25, bad:"go", T:"1 ÷ 4 = 25%", R:"1 − 0.75³ ≈ 57.8%",
      find:[[GOB, Yes("one spin is one cup, and you buy three.")], [SIB, "One part in four is 1 in 4. That part is right."], [GOAL, PLENTY]], fx:"Spin it three times", fix:[["Spin three times in each go, and look for at least one star", Yes("now one go tells the whole story: three cups.")], ["Let three parts of the spinner mean a star", "Then three cups in every four would have a star."], ["Do 3,000 goes of one spin", "That is still one cup at a time."]], fw:"Was at least one a star?" },
    few:{ cx:"quiz", q:"A quiz has five true or false questions, and you guess them all. What is the chance of at least four right?", k:"coin", f:[0], si:"A coin: heads means right", go:"Flip it five times", wr:"Were at least four heads?", n:5, th:6 / 32, tr:6 / 32, say:40, sayW:"2 of our 5 goes, so 40%", bad:"n", T:"", R:"6 ÷ 32 = 18.75%",
      find:[[GOAL, Yes("with five goes, the answer is nearly all luck.")], [SIB, "A guess is right half of the time, and so is heads."], [GOB, "Five flips for five questions. That part is right."]], fx:"1,000 goes", fix:[["Do 1,000 goes", Yes("then luck matters far less.")], ["Flip ten coins in each go", "There are only five questions."], ["Do the five goes again, and keep the better answer", "Choosing the answer that you like makes it worse."]] },
    seven:{ cx:"shots", q:"Mia gets 7 shots in every 10 in the hoop. What is the chance that she gets three in a row?", k:"digit", f:[1, 3, 5, 6, 7, 8, 9], si:"The digits 1, 3, 5, 6, 7, 8 and 9 mean in", go:"Take three digits", wr:"Do all three mean in?", n:1000, th:.343, tr:.343, say:34, bad:"", T:"", R:"0.7³ = 34.3%",
      find:[["Nothing is wrong", Yes("any seven digits will do.")], ["The stand-in should be the digits 0 to 6", "Any seven digits give 7 in 10. These seven are fine."], ["One go should be ten digits", "She has three shots, so three digits is right."]] },
    back:{ cx:"raffle", q:"A raffle has 6 tickets, and 2 are yours. Three tickets win a prize. What is the chance that you win something?", k:"die", f:[0, 1], si:"A die: 1 and 2 are your tickets", go:"Roll it three times", wr:"Was at least one yours?", n:1000, th:19 / 27, tr:.8, say:70, bad:"go", T:"1 − (4/6)³ ≈ 70.4%", R:"1 − 4/6 × 3/5 × 2/4 = 80%",
      find:[["One go lets the same ticket win twice", Yes("a die can show 2 and then 2 again. A ticket that has won stays out.")], [SIB, "Two numbers in six for two tickets in six. That part is right."], [WRB, "You win something if at least one is yours. That part is right."]], fx:"Roll until three different numbers have come up", fix:[["If a number comes up again, roll again", Yes("then the three winning tickets are all different.")], ["Let 1, 2 and 3 be your tickets", "You have two tickets."], ["Roll the die once in each go", "Three tickets win a prize."]] },
    dice:{ cx:"bag", q:"A bag holds counters numbered 2 to 12, one of each. You take one, put it back, and take another. What is the chance of at least one 7?", k:"dice2", f:[], si:"Two dice: the total is the counter", go:"Roll both dice, twice", wr:"Was a total 7?", n:1000, th:11 / 36, tr:21 / 121, say:31, bad:"si", T:"1 − (30/36)² ≈ 30.6%", R:"1 − (10/11)² ≈ 17.4%",
      find:[[SIB, Yes("a total of 7 comes up six times as often as a total of 2. The counters are all equally likely.")], [GOB, "Two totals for two counters. That part is right."], [GOAL, PLENTY]], fx:"A spinner with 11 equal parts, numbered 2 to 12", fix:[["Use a spinner with 11 equal parts, numbered 2 to 12", Yes("now every number has the same chance.")], ["Roll the dice more times in each go", "You take two counters."], ["Use three dice", "Then 7 isn’t as likely as the other totals either."]] },
    exact:{ cx:"serve", q:"Sam gets 7 serves in every 10 in. What is the chance that at least two of his next three are in?", k:"digit", f:[0, 1, 2, 3, 4, 5, 6], si:"The digits 0 to 6 mean in", go:"Take three digits", wr:"Do exactly two mean in?", n:1000, th:.441, tr:.784, say:44, bad:"wr", T:"3 × 0.7² × 0.3 = 44.1%", R:"3 × 0.7² × 0.3 + 0.7³ = 78.4%",
      find:[[WRB, Yes("all three in is at least two as well.")], [SIB, "Seven digits in ten is 7 in 10. That part is right."], [GOB, "Three digits for three serves. That part is right."]], fx:"Do at least two mean in?", fs:"write down whether at least two mean in", fix:[["Say yes when two or three are in", Yes("at least two means two or more.")], ["Say yes when two are in, then double the answer", "All three in isn’t as likely as exactly two in."], ["Take two digits in each go", "He has three serves."]] },
    map:{ cx:"pack", q:"Every packet holds one of 4 stickers, all equally likely. You open two. What is the chance that they are different?", k:"die", f:[], si:"A die: 1 to 4 are the stickers, and 5 and 6 are sticker 4 too", go:"Roll it twice", wr:"Are the two stickers different?", n:1000, th:2 / 3, tr:.75, say:67, bad:"si", T:"1 − (1/12 + 1/4) ≈ 66.7%", R:"3 ÷ 4 = 75%",
      find:[[SIB, Yes("sticker 4 has three of the six numbers, and the others have one each.")], [GOB, "Two rolls for two packets. That part is right."], [GOAL, PLENTY]], fx:"A die: 1 to 4 are the stickers. Roll again after 5 or 6", fix:[["When a 5 or a 6 comes up, roll again", Yes("then the four stickers are equally likely.")], ["Let 5 be sticker 1, and 6 be sticker 2", "Then two of the stickers are twice as likely as the others."], MOREG] },
    four:{ cx:"stall", q:"The ring toss is won once in every six goes. You have four goes. What is the chance of at least one win?", k:"die", f:[3], si:"A die: a 4 means a win", go:"Roll it four times", wr:"Was there at least one 4?", n:2000, th:671 / 1296, tr:671 / 1296, say:52, bad:"", T:"", R:"1 − (5/6)⁴ ≈ 51.8%",
      find:[["Nothing is wrong", Yes("one number in six is 1 in 6, whichever number it is.")], ["A win should be a 6", "A 4 comes up as often as a 6."], ["Four goes, not 2,000", "The four goes at the stall are the four rolls. They told the whole story 2,000 times."]] },
    stop:{ cx:"coin", q:"Leo has an ordinary coin. What share of its flips are heads?", k:"coin", f:[0], si:"The coin itself", go:"Flip it once", wr:"Was it heads?", n:100, nW:"Stop as soon as heads is in front, or after 100 flips", th:.7807, tr:.5, say:57, sayW:"4 of our 7 flips, so 57%", bad:"n", stop:1, T:"", R:"1 ÷ 2 = 50%",
      find:[["They stopped when it suited them", Yes("they only stop at a moment when heads is in front.")], [SIB, "It is the coin itself, so its chances are right."], [WRB, "Heads or not is what they need to know."]], fx:"Flip it 100 times, whatever happens", fix:[["Choose the number of flips before they start", Yes("then they can’t pick the moment that looks best.")], ["Stop as soon as tails is in front", "That is the same trick, the other way."], ["Stop when heads is in front, or after 1,000 flips", "They can still pick the best moment."]] },
    runs:{ cx:"rain", q:"It rains 1 day in 3 at the camp. After a wet day, the next is wet 2 times in 3. After a dry day, only 1 time in 6. What is the chance that three days stay dry?", k:"die", f:[0, 1], fN:"rain", si:"A die: 1 and 2 mean rain", go:"Roll it three times", wr:"Were all three dry?", n:1000, th:8 / 27, tr:25 / 54, say:30, bad:"go", T:"(2/3)³ ≈ 29.6%", R:"2/3 × 5/6 × 5/6 ≈ 46.3%",
      find:[["The days depend on each other, but the rolls don’t", Yes("wet days come in runs. A die doesn’t remember yesterday.")], [SIB, "Two numbers in six is 1 in 3. That is right for the first day."], [GOAL, PLENTY]], fx:"Roll it three times. After a dry day only 1 means rain, and after a wet day 1 to 4 do", fix:[["After a dry day let only 1 mean rain, and after a wet day 1 to 4", Yes("now each roll depends on the day before.")], ["Let 1, 2 and 3 mean rain every day", "Then the days still don’t depend on each other."], ["Roll three dice at once", "Three dice don’t know about each other either."]] },
    near:{ cx:"shots", q:"35% of people win at the hoops. Two friends play. What is the chance that both win?", k:"die", f:[0, 1], si:"A die: 1 and 2 mean a win", go:"Roll it twice", wr:"Were both a win?", n:1000, th:1 / 9, tr:.1225, say:11, bad:"si", T:"(2/6)² ≈ 11.1%", R:"0.35² = 12.25%",
      find:[["The stand-in is a little off", Yes("two numbers in six is 33.3%. That is close to 35%, but not equal.")], ["Nothing at all is wrong", "Nearly nothing. Compare 2 in 6 with 35%."], [GOB, "Two rolls for two friends. That part is right."]], fx:"The numbers 00 to 99: 35 of them mean a win", fix:[["Take a number from 00 to 99, and let 35 of them mean a win", Yes("that is exactly 35%.")], ["Let 1, 2 and 3 mean a win", "That is 50%, which is further away."], MOREG] },
    big:{ cx:"raffle", q:"A raffle has 1,000 tickets, and 100 are yours. Three tickets win. What is the chance that you win something?", k:"digit", f:[0], si:"The digits 0 to 9: a 0 is your ticket", go:"Take three digits. They can repeat", wr:"Was there at least one 0?", n:1000, th:.271, tr:1 - 900 * 899 * 898 / (1000 * 999 * 998), say:27, bad:"", T:"1 − 0.9³ = 27.1%", R:"1 − 0.9 × 899/999 × 898/998 ≈ 27.1%",
      find:[["Nothing that matters", Yes("winning tickets do stay out. But 1 ticket in 1,000 hardly changes the chances.")], ["Repeats make the answer much too low", "With 6 tickets they would. With 1,000, both ways give 27.1%."], [SIB, "100 in 1,000 is 1 in 10, and so is one digit in ten."]] }
  };
  const Q5 = { a:["coin", "cups", "few", "seven"], b:["back", "exact", "dice", "map", "four"], c:["runs", "stop", "big", "near"] };
  const mk5 = (z, l) => ({ tab:5, l, id:z });
  const own5 = q => { const { k, k2, g, n } = q.own5, th = Math.pow(k2 / 10, g), tr = Math.pow(k / 10, g), bad = k !== k2 ? "si" : n < 100 ? "n" : "", W = wN(g), kw = v => v === 10 ? "all ten" : wN(v); const say = keepT("say" + JSON.stringify(q.own5), () => { const h = tally(n, th); return [Math.round(h / n * 100), n < 100 ? `${h} of our ${n} goes, so ${vs(h / n * 100, 0)}%` : ""]; }); return { cx:"own", q:`It comes off ${k} times in every 10. You have ${W} goes. What is the chance that it comes off every time?`, k:"digit", f:[...Array(k2).keys()], si:`The digits 0 to 9: ${wN(k2)} of them mean yes`, go:`Take ${W} digits`, wr:`Do ${allW(g)} mean yes?`, n, th, tr, say:say[0], sayW:say[1], bad, T:bad === "si" ? `${vs(k2 / 10)}^${g} ${p1e(th)}` : "", R:`${vs(k / 10)}^${g} ${p1e(tr)}`,
    find:(L => bad === "si" ? [L.s, L.g, L.n] : bad === "n" ? [L.n, L.s, L.g] : [["Nothing is wrong", Yes("the chances match, one go tells the whole story, and there are plenty of goes.")], L.s, L.g])({ s:[SIB, bad === "si" ? Yes(`${wN(k2)} digits in ten is ${k2 * 10}%, not ${k * 10}%.`) : `${cap(wN(k2))} digits in ten is ${k * 10}%. That part is right.`], g:[GOB, `${cap(W)} digits for ${W} goes. That part is right.`], n:[GOAL, n < 100 ? bad === "n" ? Yes(`with ${gosW(n)}, the answer is mostly luck.`) : "More goes would help. But something else is wrong first." : `${gosW(n)} is plenty.`] }),
    fx:bad === "si" ? `The digits 0 to 9: ${wN(k)} of them mean yes` : "1,000 goes", fix:bad === "si" ? [[`Let ${kw(k)} digits mean yes`, Yes(`${wN(k)} digits in ten is ${k * 10}%.`)], [`Take ${wN(g + 1)} digits in each go`, `You have ${W} goes.`], MOREG] : [["Do 1,000 goes", Yes("then luck matters far less.")], [`Take ${wN(g + 1)} digits in each go`, `You have ${W} goes.`], ["Do it again, and keep the better answer", "Choosing the answer that you like makes it worse."]] }; };
  /* one class’s answer from this plan, in % */
  function ask5(p, th, n){ if(!p.stop) return tally(n, th) / n * 100; let h = 0; for(let i = 1; i <= n; i++){ if(luck() < .5) h++; if(h * 2 > i) return h / i * 100; } return h / n * 100; }
  function derive5(q){ const p = q.own5 ? own5(q) : PL[q.id], key = q.own5 ? JSON.stringify(q.own5) : q.id, V = keepT("w5" + key, () => ({ a:[...Array(100)].map(() => ask5(p, p.th, p.n)), b:[...Array(100)].map(() => tally(p.stop ? 100 : 1000, p.tr) / (p.stop ? 100 : 1000) * 100), c:[...Array(100)].map(() => ask5(p, p.th, 10000)) })), d = p.say / 100 - p.tr; return { p, V, ok:p.say === 0 ? "l" : Math.abs(d) < .03 ? "r" : d > 0 ? "h" : "l", off:Math.abs(p.th - p.tr) }; }
  const goesN = gosW;

  function steps5(add0, q, R){
    const add = mixAdd(add0, q), { p } = R, cw = { l:"too low", r:"about right", h:"too high" }, tr = p1n(p.tr), th = p1n(p.th), near = R.off < .03;
    add("call", "Read their plan", "Somebody else built this. It has four parts.", { dur:900, ask:{ q:`They say ${p.sayW ? `“${p.sayW}”` : `“about ${p.say}%”`}. What do you think?`, opts:[["l", "Too low"], ["r", "About right"], ["h", "Too high"]], ok:R.ok, hold:true, keep:true, ms:1300 } });
    add("find", "Check each part", "Same chances? The whole story? The right thing written down? Enough goes?", { dur:900, ask:askD("What is wrong with it?", p.find, { ms:2200 }), w:[SENT(`${p.find[0][0]}.`, { gate:"find" })] });
    if(p.bad) add("fix", "Fix it", "Change one thing.", { dur:900, ask:askD("How would you fix it?", p.fix, { ms:2200 }), w:[SENT(`Fixed: ${p.fs || p.fx.charAt(0).toLowerCase() + p.fx.slice(1)}.`, { gate:"fix" })] });
    const vd = () => verdict("call", cw, R.ok), sum = p.bad === "n" && !p.stop ? `The exact chance is ${tr}. With ${goesN(p.n)}, their plan can say nearly anything.` : p.stop ? `The right answer is ${tr}. Stopping when heads is in front nearly always says more.` : !p.bad ? `The exact chance is ${tr}, and that is where their plan lands.` : p.n < 100 ? `The exact chance is ${tr}. Their plan averages ${th}, and with only ${goesN(p.n)} it can say nearly anything.` : near ? `The exact chance is ${tr}. Their plan lands on ${th}: a little off, and still useful.` : `The exact chance is ${tr}. Their plan lands on ${th}, again and again.`;
    add("run", "Run it 100 times", "", { dur:3000, say:sum, tipNow:() => `Each dot is one class’s answer.${vd()}`, tip:"Each dot is one class’s answer. You said about right. Look again.", w:[p.T && p.bad ? SENT("What their plan measures:") : null, p.T && p.bad ? LINE(sup5(p.T)) : null, SENT("What the question asks for:"), LINE(sup5(p.R), { ans:true })].filter(Boolean) });
    const wrong = ["It would be anybody’s guess", "With more goes, luck matters less, not more."], ten = p.stop ? "10,000 flips at most, with the same rule for stopping" : "10,000 goes";
    add("more", "Would more goes help?", "Nothing else about their plan changes.", { dur:900, ask:askD(`What if each class did ${ten}?`, p.stop ? [["They would still stop when heads is in front", Yes("a longer limit doesn’t help. They still pick the moment.")], ["The answers would settle on 50%", "Only if they had to keep going. They stop as soon as they like the answer."], wrong] : p.bad === "n" ? [[`Their answers would bunch up close to ${tr}`, Yes("nothing else was wrong with their plan.")], [`They would all say about ${p.say}%`, `That ${p.say}% was mostly luck.`], wrong] : !p.bad ? [[`Their answers would bunch up even closer to ${tr}`, Yes("the plan is good, so more goes make it better.")], ["The answers would drift away from it", "Nothing in the plan would make them drift."], wrong] : [[`They would be even surer of the wrong answer: ${th}`, Yes("more goes get rid of luck. They don’t fix a plan.")], [`Their answers would move to ${tr}`, `Their plan measures ${th}. More goes only bring it closer to that.`], wrong], { ms:2400 }), w:[SENT(p.bad && p.bad !== "n" || p.stop ? "More goes make the answer steadier. They don’t make it right." : "More goes make the answer steadier.", { gate:"more" })] });
    add("live", "Explore: break it, fix it", "Mia gets 7 shots in every 10 in. What is the chance that she gets three in a row?", liveD());
  }
  /* 0.5² or (4/6)³ or 0.7^3, written properly */
  const sup5 = t => EQ(esc(t).replace(/\((\d+)\/(\d+)\)([²³⁴])/g, (m, a, b, e) => powH(FR(a, b), { "²":2, "³":3, "⁴":4 }[e])).replace(/(\d+)\/(\d+)/g, (m, a, b) => /<|>/.test(m) ? m : FR(a, b)).replace(/(\d)\^(\d)/g, "$1<sup>$2</sup>").replace(/([²³⁴])/g, e => `<sup>${{ "²":2, "³":3, "⁴":4 }[e]}</sup>`).replace(/ (=|≈|\+|−) /g, " <wbr>$1 "));

  /* ---------------- the pictures ---------------- */
  const PART = [["si", "Stand-in"], ["go", "One go"], ["wr", "Write down"], ["n", "How many"]];
  function wrap5(t, fs, w){ const L = []; let a = ""; t.split(" ").forEach(x => { const b = a ? a + " " + x : x; if(a && txW(b, 1, "ui") * fs > w){ L.push(a); a = x; } else a = b; }); if(a) L.push(a); return L; }
  /* their plan, part by part */
  function plan5S(sp, b, p, o){
    const u = G.u, lw = Math.min(b.w * .27, u * 6.6), tw = b.w - lw - u * 2.6, T = { si:p.si, go:p.go, wr:p.wr, n:p.nW || goesN(p.n) }, say = p.sayW ? `“${cap(p.sayW)}”` : `“About ${p.say}%”`, fk = p.k === "dice2" ? 0 : 1, CANF = b.h > u * 15 && fk && (p.f.length || p.k === "coin"); let fs = 0, R = null, showF = CANF;
    for(const wantF of CANF ? [true, false] : [false]){ showF = wantF; fs = Math.max(ft(1), 12); for(let i = 0; i < 30; i++){ const L = PART.map(([k]) => Math.max(wrap5(T[k], fs, tw).length, p.bad === k && o.fx > 0 ? wrap5(p.fx, fs, tw).length : 0)), hs = L.map((n, j) => n * fs * 1.24 + u * 1.1 + (j === 0 && showF ? u * 2.2 : 0)), tot = hs.reduce((a, v) => a + v, 0) + u * .45 * 3 + u * 2.7; const Q = wrap5(p.q, fs * 1.06, b.w), qh = Q.length * fs * 1.06 * 1.26 + u * .7; R = { L, hs, tot:tot + qh, Q, qh }; if(tot + qh <= b.h || fs <= 11.7) break; fs *= .96; } if(R.tot <= b.h) break; }
    const pad = Math.max(0, Math.min((b.h - R.tot) / 4, u * 1.4)); let y = b.y + Math.max(0, (b.h - R.tot - pad * 4) / 2); R.Q.forEach((s, j) => sp.push(txS("qq" + j, b.x + u * .1, y + fs * 1.06 * (.95 + j * 1.26), s, { a:"start", cls:"ui", fs:fs * 1.06, c:COL.ink, fix:true, own:true, halo:false, z:3 }))); y += R.qh;
    PART.forEach(([k, name], i) => {
      const h = R.hs[i] + pad, bad = p.bad === k, f = o.fd || 0, x = o.fx || 0, c = bad ? x > .5 ? COL.ans : f > .5 ? "#dc2626" : "#cbd5e1" : f > .5 ? "#86efac" : "#cbd5e1", bg = bad ? x > .5 ? "#f0fdf4" : f > .5 ? "#fef2f2" : "#ffffff" : "#ffffff", put = (t, key, op) => { const W = wrap5(t, fs, tw), ex = i === 0 && showF ? u * 2.2 : 0, y0 = y + (h - ex - W.length * fs * 1.24) / 2 + fs * .92; W.forEach((s, j) => sp.push(txS(key + i + "-" + j, b.x + lw + u * .5, y0 + j * fs * 1.24, s, { a:"start", cls:"ui", fs, c:COL.ink, fix:true, own:true, halo:false, z:3, o:op }))); };
      sp.push(rawS("pr" + i, `<rect x="${f1(b.x)}" y="${f1(y)}" width="${f1(b.w)}" height="${f1(h)}" rx="9" fill="${bg}" stroke="${c}" stroke-width="${bad && f > .5 ? 3 : 1.8}"/>`, { z:0 }), txS("pl" + i, b.x + u * .7, y + h / 2 + fs * .33, name, { a:"start", cls:"ui", fs:Math.min(fs, (lw - u * .9) / txW("Write down", 1, "ui")), c:COL.start, fix:true, own:true, halo:false, z:3 }));
      if(bad && x > 0){ if(x < .5) put(T[k], "pt", 1 - x * 2); else put(p.fx, "pf", x * 2 - 1); } else put(k === "wr" && p.fw && x > .5 ? p.fw : T[k], "pt", 1);
      if(i === 0 && showF && !(bad && x > 0)){ const n = DEV[p.k].n, s = Math.min(u * 1.7, (b.w - lw - u) / n * .86); let g = ""; for(let j = 0; j < n; j++) g += faceH(p.k, b.x + lw + u * .5 + s * .56 + j * s * 1.16, y + h - u * 1.35, s, j, p.f.includes(j) ? p.fN ? ["#dbeafe", "#1d4ed8"] : YES : NO); sp.push(rawS("pfa", g, { z:2 })); }
      if(f > 0) sp.push(rawS("pk" + i, tick2(b.x + b.w - u * 1.1, y + h / 2, u * .62, bad ? x > .5 : 1).replace(/#94a3b8/g, "#dc2626"), { z:3, o:f })); y += h + u * .45;
    });
    const w = txW(say, ft(1.1), "ui") + u * 1.6; sp.push(rawS("sb", `<rect x="${f1(b.x + b.w / 2 - w / 2)}" y="${f1(y + u * .1)}" width="${f1(w)}" height="${f1(u * 2)}" rx="${f1(u)}" fill="#fef3c7" stroke="#d97706" stroke-width="2"/>`, { z:1 }), txS("st", b.x + b.w / 2, y + u * 1.1 + ft(1.1) * .35, say, { cls:"ui", fs:ft(1.1), c:"#92400e", fix:true, own:true, halo:false, z:3 }));
  }
  const pic5 = (cx, x, y, s) => cx === "coin" ? coinH(x, y, s * .4, "H") : cx === "rain" ? ZZ(x, y, s, `<path d="M-30 10A18 18 0 0 1 -26 -24A24 24 0 0 1 18 -32A20 20 0 0 1 32 6Q30 12 22 12H-24Z" fill="#cbd5e1" stroke="#475569" stroke-width="4.500"/><path d="M-20 22l-6 14M0 22l-6 14M20 22l-6 14" stroke="#0284c7" stroke-width="5.500"/>`) : cx === "bag" ? HOLD_.bag.h({ x:x - s * .42, y:y - s * .46, w:s * .84, h:s * .92 }) : cx === "pack" ? packH(x, y, s) : pic2({ cx }, x, y, s);
  function scene5(k){
    const sp = [], u = G.u, q = S.q, R = S.R, p = R.p; if(G.card){ const s = G.H * .86; let h = pic5(p.cx, G.W * .25, G.H * .5, s); const n = p.k === "dice2" ? 2 : Math.min(4, DEV[p.k].n), z = Math.min(G.H * .42, G.W * .48 / n * .84); for(let i = 0; i < n; i++){ const j = p.k === "dice2" ? [2, 3][i] : p.k === "digit" ? i * 2 + 1 : i, on = p.f.includes(j); h += faceH(p.k === "dice2" ? "die" : p.k, G.W * .48 + (i + .5) * z / .84, G.H * .5, z, j, on ? p.fN ? ["#dbeafe", "#1d4ed8"] : YES : NO); } sp.push(rawS("c5", h, { z:1 })); return sp; }
    const b = roomK(k), id = idAt(k); if(id === "live"){ live5S(sp, b); return sp; } if(id === "run" || id === "more"){ rows5S(sp, b, k); return sp; }
    const B = { x:b.x + u * .2, y:b.y + u * .3, w:b.w - u * .4, h:b.h - u * .6 }; plan5S(sp, B, p, { fd:got(k, "find"), fx:p.bad ? got(k, "fix") : 0 }); return sp;
  }
  /* 100 classes and their answers, one row for each plan */
  function row5(sp, key, b, V, o){
    const u = G.u, y = b.y + b.h - u * 1.9, X = { x:b.x + u * 1.4, w:b.w - u * 2.8 }, F = dotsF(X, [V], { lo:o.few ? -50 / o.few : 0, hi:o.few ? 100 + 50 / o.few : 100, fixed:true, step:o.few ? 100 / o.few : 1, h:b.h - u * 5 }), x = F.X(o.tr * 100); axisS(sp, key + "x", F, y, { tick:F.X(20) - F.X(0) > u * 3 ? 20 : 25, lab:v => `${v}%`, o:o.o }); dotsS(sp, key + "d", F, V, { y, t:o.t, c:o.c }); sp.push(rawS(key + "l", `<line x1="${f1(x)}" y1="${f1(y)}" x2="${f1(x)}" y2="${f1(b.y + u * 1.9)}" stroke="${COL.ans}" stroke-width="2.8" stroke-dasharray="7 5"/>`, { z:1, o:o.o }), txS(key + "t", b.x + b.w / 2, b.y + u * 1.05, o.title, { cls:"ui", fs:Math.min(ft(1.02), b.w / txW(o.title, 1, "ui")), c:o.tc || COL.line, fix:true, own:true, o:o.o, cnt:true }));
  }
  function rows5S(sp, b, k){
    const u = G.u, R = S.R, { p, V } = R, g = got(k, "more"), e = isS(k, "run") ? G.e : 1, h = (b.h - u * 1.2) / 2, A = { x:b.x, y:b.y, w:b.w, h }, B = { x:b.x, y:b.y + h, w:b.w, h }, few = p.n <= 20 ? p.n : 0, c1 = p.bad ? "#f87171" : "#60a5fa", t1 = p.stop ? "Their plan, by 100 classes" : `Their plan, ${goesN(p.n)}, by 100 classes`, one = !p.bad && isS(k, "run");
    if(one){ row5(sp, "r1", { x:b.x, y:b.y + u * 1, w:b.w, h:b.h - u * 3 }, V.a, { tr:p.tr, few, t:e, c:c1, title:t1 }); }
    else { row5(sp, "r1", A, V.a, { tr:p.tr, few, t:seg(e, 0, p.bad ? .5 : 1), c:c1, title:t1 }); if(isS(k, "run")) row5(sp, "r2", B, V.b, { tr:p.tr, t:seg(e, .5, 1), c:"#22c55e", title:`Fixed, ${p.stop ? "100 flips" : "1,000 goes"}, by 100 classes`, tc:COL.ans, o:seg(e, .4, .55) }); else row5(sp, "r3", B, V.c, { tr:p.tr, t:g, c:c1, title:p.stop ? "Their plan, up to 10,000 flips" : "Their plan, 10,000 goes", o:Math.max(.45, g) }); }
    const t = `The dashed line is the exact chance: ${p1n(p.tr)}`; sp.push(txS("dl", b.x + b.w / 2, b.y + b.h - u * .1, t, { cls:"ui", fs:Math.min(ft(.95), b.w / txW(t, 1, "ui")), c:COL.ans, fix:true, own:true }));
  }

  /* ---------------- Explore: break it, and fix it ---------------- */
  const SI5 = [["d7", "Seven digits", .7], ["die", "A die: 1 to 4", 2 / 3], ["coin", "A coin", .5]], N5 = [10, 100, 1000, 10000], live5 = () => ({ si:"coin", g:1, n:10, V:null, ch:null }), pr5 = L => SI5.find(z => z[0] === L.si)[2], th5 = L => Math.pow(pr5(L), L.g), sim5 = L => { const t = th5(L); L.V = [...Array(100)].map(() => tally(L.n, t) / L.n * 100); }, TR5 = .343, off5 = L => Math.abs(th5(L) - TR5), sp5 = L => 1.645 * Math.sqrt(th5(L) * (1 - th5(L)) / L.n);
  function live5S(sp, b){ const u = G.u, L = needLive(); if(!L.V) sim5(L); row5(sp, "lv", { x:b.x, y:b.y + u * .6, w:b.w, h:b.h - u * 2.6 }, L.V, { tr:TR5, few:L.n === 10 ? 10 : 0, t:1, c:off5(L) < .01 ? "#22c55e" : "#f87171", title:`100 classes, ${goesN(L.n)} each` }); const t = "The dashed line is the exact chance: 34.3%"; sp.push(txS("dl", b.x + b.w / 2, b.y + b.h - u * .4, t, { cls:"ui", fs:Math.min(ft(.95), b.w / txW(t, 1, "ui")), c:COL.ans, fix:true, own:true })); }
  const CH5 = [
    { h:"Make a plan you would trust.", ok:L => off5(L) < .001 && L.n >= 1000 }, { h:"Bunched up in the wrong place: steady, but wrong.", ok:L => off5(L) > .1 && L.n >= 1000 }, { h:"In the right place, but too spread out to trust.", ok:L => off5(L) < .001 && L.n === 10 },
    { h:"A wrong stand-in that lands within 5 percentage points.", ok:L => L.si !== "d7" && off5(L) < .05 }, { h:"Land more than 30 percentage points away, with 10,000 goes.", ok:L => off5(L) > .3 && L.n === 10000 }
  ];
  function live5Card(){
    const L = needLive(), c = L.ch, done = c && c.ok(L), row = (act, A, v) => `<div class="ovBtns" style="margin-top:0">${A.map(z => chip(act, z[0], z[1], z[0] === v ? " on" : "")).join("")}</div>`, H = t => `<div class="vHead" style="margin-top:.5em">${t}</div>`; return `<div class="vHead">Stand-in</div>${row("si5", SI5, L.si)}${H("One go")}${row("g5", [[1, "One shot"], [3, "Three shots"]], L.g)}${H("How many goes")}${row("n5", N5.map(n => [n, kn(n)]), L.n)}<div class="vSay">Lands on <b>${p1n(th5(L))}</b>, give or take about ${vs(Math.max(1, sp5(L) * 100), 0)}. ${off5(L) < .001 ? "That is the right place." : `Off by ${vs(off5(L) * 100, 1)} percentage points.`}</div>${chalB(L, c && c.h, done)}`;
  }
  const ACT5 = { si5:(L, v) => { L.si = v; sim5(L); }, g5:(L, v) => { L.g = +v; sim5(L); }, n5:(L, v) => { L.n = +v; sim5(L); }, chal:L => nextCh(L, CH5) };

  /* ---------------- the five tabs, side by side ---------------- */
  const REVEALS = ["stand", "trial", "many", "sure", "why", "again", "exact", "trust", "share", "days", "best", "more", "could", "enough", "find", "fix"];
  const DER = { 1:derive1, 2:derive2, 3:derive3, 4:derive4, 5:derive5 }, STP = { 1:steps1, 2:steps2, 3:steps3, 4:steps4, 5:steps5 }, SCN = { 1:scene1, 2:scene2, 3:scene3, 4:scene4, 5:scene5 };
  const CARD = { 1:live1Card, 2:live2Card, 3:live3Card, 4:live4Card, 5:live5Card }, ACT = { 1:ACT1, 2:ACT2, 3:ACT3, 4:ACT4, 5:ACT5 }, HAND = { 2:HAND2, 3:HAND3 }, LISTS = { 1:Q1, 2:Q2, 3:Q3, 4:Q4, 5:Q5 }, MK = { 1:mk1, 2:mk2, 3:mk3, 4:mk4, 5:mk5 };
  const LIVE0 = { 1:live1, 2:live2, 3:live3, 4:live4, 5:live5 }, THK = { avg1, by1, least1, each1, kept2, cost3, best3, S3P, right4, post4, bin4, PL, K2:CX2, th5, off5, P2v, n2, lq3, out3, mean3, lr4, CHS:{ 1:CH1, 2:CH2, 3:CH3, 4:CH4, 5:CH5 } };
  const listOf = (t, l) => LISTS[t][l].map(z => () => MK[t](z, l));
  /* the question card */
  const CP = {
    1:(q, R) => ({ t:"Full set", s:"How many packets?", ic:"set", slot:`Every lucky packet holds one of ${wN(R.n)} stickers${rare1(q) ? ", and one of them is rare" : ""}.<br>${q.sure ? `How many packets to be 90% sure of ${setW(R.n)}?` : `How many packets until you have ${setW(R.n)}?`}`, note:"That is a lot of packets to buy, so something else will stand in for them." }),
    2:(q, R) => ({ t:"Build one", s:R.c.t, ic:"build", slot:`${R.c.lead(q.p[0], q.p[1])} ${R.c.has(q.g)}<br>What is the chance that <b>${evW(R.c, q.g, q.nd)}</b>?`, note:"Build a stand-in, run it, then check it." }),
    3:(q, R) => ({ t:"Tomorrow", s:`Round ${rounds3()}`, ic:"gift", slot:`Today ${q.k0} of the ${q.n0} people who played the ${SN[q.st]} won a prize. Tomorrow ${q.M} people will play.<br>How many prizes should be ready?`, note:"Play money. The better number gets the point, not the luckier one." }),
    4:(q, R) => ({ t:"What’s in the bag?", s:`${cap(wN(q.B.length))} bags it could be`, ic:"bag", slot:`One of these bags is under the counter. Draw a counter, look, and put it back.<br>Which bag is it, and when are you sure enough?`, note:"Every draw is one more clue." }),
    5:(q, R) => ({ t:"What’s wrong with it?", s:"Check their plan", ic:"lens", slot:`${R.p.q}<br>They say ${R.p.sayW ? `“${R.p.sayW}”` : `“about ${R.p.say}%”`}.`, note:"Somebody else built this simulation. Would you trust it?" })
  };
  /* your own */
  const OWN = { 1:["7"], 2:["6", "3", "1"], 3:["50", "20", "150", "2", "3"], 4:["2", "4", ""], 5:["8", "6", "2", "1000"] };
  const selW = (id, L, v, w) => `<select id="${id}" aria-label="${w}">${L.map(z => `<option value="${z[0]}"${String(z[0]) === String(v) ? " selected" : ""}>${z[1]}</option>`).join("")}</select>`, LW = t => `<span class="lab">${t}</span>`;
  /* wrong numbers to go with a right one: far enough away to be worth choosing between */
  const near1 = (v, L, gap, n) => { const o = [v]; L.forEach(z => { if(o.length < n && z > 0 && o.every(y => Math.abs(y - z) >= gap(y))) o.push(z); }); return o; };
  const OWNF = {
    1:{ form:() => ({ title:"Your own set", html:LW("Different stickers") + inW("oN", OWN[1][0], "How many different stickers"), note:"2 to 10 stickers, all equally likely." }), read:() => { const n = whole("oN"); if(!(n >= 2 && n <= 10)) return { err:"Use 2 to 10 stickers." }; OWN[1] = [String(n)]; const w = Array(n).fill(1), M = avg1(w.map(() => 1 / n)), Z = { 2:["coin", [0, 1]], 3:["die", [0, 0, 1, 1, 2, 2]], 4:["spin4", [0, 1, 2, 3]], 5:["digit", [0, 0, 1, 1, 2, 2, 3, 3, 4, 4]], 6:["die", [0, 1, 2, 3, 4, 5]] }[n] || ["digit", [...Array(10).keys()].map(i => n === 10 ? i : i >= 1 && i <= n ? i - 1 : -1)]; return { w, k:Z[0], m:Z[1], sure:0, cl:near1(n === 3 ? 5.5 : Math.round(M), [n, Math.round(M * .65), Math.round(M * 1.5), Math.round(M * 2.2), Math.round(M * 3)], y => Math.max(2, y * .2), 4).concat(n === 2 ? [2] : []).filter((v, i, a) => a.indexOf(v) === i).slice(0, 4) }; } },
    2:{ form:() => ({ title:"Your own chance", html:LW("It comes off") + inW("oA", OWN[2][0], "Times in every 10") + LW("times in every 10. Goes") + selW("oG", [["2", "two"], ["3", "three"], ["4", "four"], ["5", "five"]], OWN[2][1], "Goes") + LW("Needed") + selW("oE", [["all", "all of them"], ["1", "at least one"], ["b", "all but one, or all"]], OWN[2][2], "How many have to come off"), note:"1 to 9 times in every 10." }), read:() => { const a = whole("oA"), g = +$("oG").value, e = $("oE").value; if(!(a >= 1 && a <= 9)) return { err:"Use a whole number from 1 to 9." }; if(e === "b" && g === 2) return { err:"With two goes, that is the same as at least one. Choose that, or use more goes." }; const nd = e === "all" ? g : e === "1" ? 1 : g - 1, P = atLeast(g, a / 10, nd); if(P < .015) return { err:`That happens ${P < .005 ? "less than" : "about"} 1 time in 100. Use a bigger chance or fewer goes.` }; if(P > .985) return { err:"That nearly always happens. Use a smaller chance or fewer goes." }; OWN[2] = [String(a), String(g), e]; const v = Math.round(P * 100); return { cx:"own", p:[a, 10], g, nd, k:"digit", keep:0, cl:near1(v, [a * 10, 50, 25, 75, 90, 10, 60, 35], () => 9, 3) }; } },
    3:{ form:() => ({ title:"Your own stall", html:LW("Today") + inW("oK", OWN[3][1], "Winners today") + LW("of") + inW("oN", OWN[3][0], "People today") + LW("won. Tomorrow") + inW("oM", OWN[3][2], "People tomorrow") + LW("people. A spare costs $") + inW("oC", OWN[3][3], "Cost of a spare prize") + LW("and missing out $") + inW("oU", OWN[3][4], "Cost for each winner who misses out"), note:"Tomorrow needs at least twice as many people as today." }), read:() => { const n0 = whole("oN"), k0 = whole("oK"), M = whole("oM"), co = whole("oC"), cu = whole("oU"); if(!(n0 >= 10 && n0 <= 100)) return { err:"Use 10 to 100 people today." }; if(!(k0 >= 1 && k0 < n0)) return { err:"Some of today’s people have to win, but not all of them." }; if(!isInt(r6(k0 / n0 * 100))) return { err:`${k0} of ${n0} isn’t a whole percentage. Try something like 12 of 40.` }; if(!(M >= 2 * n0 && M <= 300)) return { err:`Use ${2 * n0} to 300 people tomorrow.` }; if(!isInt(r6(M * k0 / n0))) return { err:`${vs(k0 / n0 * 100)}% of ${M} is ${vs(M * k0 / n0, 1)}. Change the number of people, so that it comes out whole.` }; if(!(co >= 1 && co <= 50 && cu >= 1 && cu <= 50)) return { err:"Use costs from $1 to $50." }; OWN[3] = [n0, k0, M, co, cu].map(String); const m = Math.round(M * k0 / n0), up = Math.max(2, Math.round(M * .05)); return mk3({ st:S.q.st == null ? 1 : S.q.st, n0, k0, M, co, cu, d2:m + up < M ? m + up : m - up }, "own"); } },
    4:{ form:() => ({ title:"Your own bags", html:LW("Red counters: bag 1") + inW("o1", OWN[4][0], "Red counters in bag 1") + LW("bag 2") + inW("o2", OWN[4][1], "Red counters in bag 2") + LW("bag 3") + inW("o3", OWN[4][2], "Red counters in bag 3, or empty"), note:"Each bag has 10 counters. Leave bag 3 empty for two bags." }), read:() => { const L = ["o1", "o2", "o3"].map(id => $(id).value.trim()), V = L.filter(Boolean).map(z => /^\d{1,2}$/.test(z) ? +z : NaN); if(V.length < 2) return { err:"Fill in at least two bags." }; if(!V.every(v => v >= 1 && v <= 9)) return { err:"Use 1 to 9 red counters, so that every bag has both colours." }; if(new Set(V).size < V.length) return { err:"Make the bags different from each other." }; const B = V.slice().sort((a, b) => a - b), LD = [5, 10, 20, 50, 100, 200], i = LD.findIndex(n => right4(B, n) >= .9); if(i < 0) return { err:"Even 200 draws wouldn’t be right 9 times in 10. Make the bags less alike." }; OWN[4] = L; const s = clamp(i - 1, 0, 2), N = [2, 3, 5, 10, 20, 50].find(n => right4(B, 2 * n) >= .8 && right4(B, 2 * n) - right4(B, n) >= .025) || 5; return { B, cl:LD.slice(s, s + 4), N, r:pick(B) }; } },
    5:{ form:() => ({ title:"Your own plan to check", html:LW("It comes off") + inW("oA", OWN[5][0], "Times in every 10, really") + LW("times in 10. Their stand-in:") + inW("oB", OWN[5][1], "Digits in ten, in their stand-in") + LW("digits in 10. Goes in a row") + selW("oG", [["2", "two"], ["3", "three"], ["4", "four"]], OWN[5][2], "How many in a row") + LW("They did") + selW("oT", [["5", "5 goes"], ["10", "10 goes"], ["1000", "1,000 goes"], ["10000", "10,000 goes"]], OWN[5][3], "How many goes they did"), note:"Is their stand-in right? Did they do enough goes?" }), read:() => { const k = whole("oA"), k2 = whole("oB"), g = +$("oG").value, n = +$("oT").value; if(!(k >= 1 && k <= 9 && k2 >= 1 && k2 <= 9)) return { err:"Use whole numbers from 1 to 9." }; if(Math.pow(k / 10, g) < .01) return { err:"That nearly never happens. Use a bigger chance or fewer in a row." }; if(Math.pow(k2 / 10, g) < .01) return { err:"Their stand-in would nearly never say yes. Let more digits mean yes, or use fewer in a row." }; OWN[5] = [k, k2, g, n].map(String); return { id:"own", own5:{ k, k2, g, n } }; } }
  };
  /* for the checks: fill a hands-on step the way a class would */
  THK.PLAY = st => { const L = needLive(), t = S.q.tab, a = (...z) => { onAct(...z); S.run = null; }; if(st === "do" && t === 1){ a("pkf"); a("pk10"); a("pkf"); } if((st === "do" || st === "exact") && t === 2){ a("fill2"); a("go2", 100); } if(st === "paint") a("fill2"); if(st === "day"){ a("day3", 10); a("day3", 10); } if(t === 3 && ["stock", "open", "best", "score"].includes(st)){ S.q.pk = [Math.round(S.R.mean), Math.min(S.q.M, Math.round(S.R.mean) + 12)]; S.q.hide = [false, false]; S.R = derive(S.q); rework(); S.step = IDX[st]; S.pr = 1; } if(t === 4 && ["draw", "open"].includes(st)){ a("dr4", 10); a("dr4", 1); a("dr4", 1); if(st === "open") needLive().nm = S.q.B[1]; } void L; };


  /* ---------------- which tab ---------------- */
  const REVEAL = REVEALS;
  function derive(q){ return DER[q.tab](q); }
  function stepsFor(add, q, R, set){ STP[q.tab](add, q, R, set); }
  function sceneRaw(k){ return SCN[S.q.tab](k); }
  function liveCard(){ return CARD[S.q.tab](); }
  function makeQ(t, set){ return pick(listOf(t, set.lvl))(); }
  const DEFQ = {}; TABS.forEach(t => { DEFQ[t] = () => listOf(t, S.set.lvl)[0](); });
  const okQ = () => ({ ok:true });
  function qSig(q){ return JSON.stringify([q.tab, q.w, q.k, q.m, q.sure, q.cx, q.p, q.g, q.nd, q.keep, q.own5, q.st, q.n0, q.k0, q.M, q.co, q.cu, q.d2, q.B, q.r, q.id]); }

  /* ---------------- the question card ---------------- */
  const lvlH = () => `<span class="lvlRow">Level <span class="lvls" role="group" aria-label="Level">${Object.keys(LVW).map(l => `<button type="button" data-lvl="${l}" aria-pressed="${S.set.lvl === l}">${LVW[l]}</button>`).join("")}</span></span>`;
  function cardParts(){ const o = CP[S.q.tab](S.q, S.R); return { t:o.t, s:o.s, slot:o.slot, fig:cardFig(o.W || 520, o.H || 150, 17), note:`${o.note}${lvlH()}`, ic:IC[o.ic] }; }
  HOOK.on("click", e => { const b = e.target.closest("[data-lvl]"); if(!b) return; const el = $("lvlSel"); el.value = b.dataset.lvl; el.dispatchEvent(new Event("change")); const n = document.querySelector(`[data-lvl="${b.dataset.lvl}"]`); if(n) n.focus({ preventScroll:true }); });

  /* ---------------- buttons and hands ---------------- */
  function onAct(act, v){ if(!atRest()) return; topSig = ""; const f = ACT[S.q.tab][act]; if(!f) return; if(!(S.run && S.run.rv)) stopRun(); const z = f(needLive(), v); if(z === "new") return; if(z === "again"){ const id = curId(); S.R = derive(S.q); rework(); if(IDX[id] != null && S.step !== IDX[id]){ S.step = IDX[id]; S.pr = 1; REST.clear(); draw(); } return; } REST.clear(); draw(); }
  const HANDS = p => { const h = HAND[S.q.tab]; return h && liveOn() ? h.at(p) : null; };
  function handDown(p){ const z = HANDS(p); if(z == null) return false; stopRun(); if(HAND[S.q.tab].down(z, needLive())){ S.drag = z; return true; } REST.clear(); draw(); return false; }
  function handMove(p){ const D = S.drag; if(D) HAND[S.q.tab].move(p, D, needLive()); }
  function handUp(){}
  function handOver(p){ const z = HANDS(p); return z == null ? "" : z.drag ? "grab" : "pointer"; }
  function dynText(){ return null; }
  function onDraw(){ if(S.q.tab === 3 && curId() === "score" && atRest()) bank3(); }
  return {
      reset(){ lastSvg = ""; REST.clear(); HOLD.clear(); },
      get $(){ return $; },
      get ACT(){ return ACT; },
      get ACT1(){ return ACT1; },
      get ACT2(){ return ACT2; },
      get ACT3(){ return ACT3; },
      get ACT4(){ return ACT4; },
      get ACT5(){ return ACT5; },
      get BP(){ return BP; },
      get CARD(){ return CARD; },
      get CC(){ return CC; },
      get CH1(){ return CH1; },
      get CH2(){ return CH2; },
      get CH3(){ return CH3; },
      get CH4(){ return CH4; },
      get CH5(){ return CH5; },
      get CL(){ return CL; },
      get CODE(){ return CODE; },
      get COL(){ return COL; },
      get CP(){ return CP; },
      get CX2(){ return CX2; },
      get DEFQ(){ return DEFQ; },
      get DER(){ return DER; },
      get DEV(){ return DEV; },
      get DN(){ return DN; },
      get DOT(){ return DOT; },
      get EQ(){ return EQ; },
      get EX1(){ return EX1; },
      get F1(){ return F1; },
      get FN(){ return FN; },
      get FONTS(){ return FONTS; },
      get FR(){ return FR; },
      get FULL(){ return FULL; },
      get G(){ return G; },
      get GOAL(){ return GOAL; },
      get GOB(){ return GOB; },
      get GR(){ return GR; },
      get HAND(){ return HAND; },
      get HAND2(){ return HAND2; },
      get HAND3(){ return HAND3; },
      get HANDS(){ return HANDS; },
      get HC(){ return HC; },
      get HIDE(){ return HIDE; },
      get HOLD(){ return HOLD; },
      get HOLD_(){ return HOLD_; },
      get IC(){ return IC; },
      get IDX(){ return IDX; },
      get KEPT(){ return KEPT; },
      get LASTR(){ return LASTR; },
      get LINE(){ return LINE; },
      get LISTS(){ return LISTS; },
      get LIVE0(){ return LIVE0; },
      get LK0(){ return LK0; },
      get LK1(){ return LK1; },
      get LK2(){ return LK2; },
      get LM(){ return LM; },
      get LOST(){ return LOST; },
      get LV(){ return LV; },
      get LVW(){ return LVW; },
      get LW(){ return LW; },
      get M3(){ return M3; },
      get MAX1(){ return MAX1; },
      get MAX2(){ return MAX2; },
      get MAX4(){ return MAX4; },
      get MC(){ return MC; },
      get MINUS(){ return MINUS; },
      get MK(){ return MK; },
      get MN(){ return MN; },
      get MOREG(){ return MOREG; },
      get N4(){ return N4; },
      get N5(){ return N5; },
      get NB(){ return NB; },
      get NO(){ return NO; },
      get NOMEM(){ return NOMEM; },
      get NUM(){ return NUM; },
      get N_(){ return N_; },
      get O(){ return O; },
      get ORD(){ return ORD; },
      get OURS1(){ return OURS1; },
      get OVS(){ return OVS; },
      get OWN(){ return OWN; },
      get OWNF(){ return OWNF; },
      get P2v(){ return P2v; },
      get PART(){ return PART; },
      get PC(){ return PC; },
      get PCN(){ return PCN; },
      get PEDGE(){ return PEDGE; },
      get PIP(){ return PIP; },
      get PL(){ return PL; },
      get PLENTY(){ return PLENTY; },
      get PN(){ return PN; },
      get PT(){ return PT; },
      get PTX(){ return PTX; },
      get PU(){ return PU; },
      get PWAIT(){ return PWAIT; },
      get Q1(){ return Q1; },
      get Q2(){ return Q2; },
      get Q3(){ return Q3; },
      get Q4(){ return Q4; },
      get Q5(){ return Q5; },
      get Qr(){ return Qr; },
      get RAD(){ return RAD; },
      get RB(){ return RB; },
      get REACH(){ return REACH; },
      get REST(){ return REST; },
      get REVEAL(){ return REVEAL; },
      get REVEALS(){ return REVEALS; },
      get RN(){ return RN; },
      get RV(){ return RV; },
      get S(){ return S; },
      get S3P(){ return S3P; },
      get SC(){ return SC; },
      get SCN(){ return SCN; },
      get SCORE(){ return SCORE; },
      get SENT(){ return SENT; },
      get SET0(){ return SET0; },
      get SI5(){ return SI5; },
      get SIB(){ return SIB; },
      get SN(){ return SN; },
      get SQ(){ return SQ; },
      get ST(){ return ST; },
      get STK(){ return STK; },
      get STOP(){ return STOP; },
      get STORE(){ return STORE; },
      get STP(){ return STP; },
      get TABS(){ return TABS; },
      get TAG(){ return TAG; },
      get TARGET(){ return TARGET; },
      get TEAM(){ return TEAM; },
      get TENS(){ return TENS; },
      get THING(){ return THING; },
      get THK(){ return THK; },
      get THOU(){ return THOU; },
      get TR5(){ return TR5; },
      get TW(){ return TW; },
      get VF(){ return VF; },
      get WL(){ return WL; },
      get WON(){ return WON; },
      get WRB(){ return WRB; },
      get YES(){ return YES; },
      get Yes(){ return Yes; },
      get ZZ(){ return ZZ; },
      get absR(){ return absR; },
      get albumS(){ return albumS; },
      get allW(){ return allW; },
      get an(){ return an; },
      get asDec(){ return asDec; },
      get ask5(){ return ask5; },
      get askD(){ return askD; },
      get askN(){ return askN; },
      get at3(){ return at3; },
      get atLeast(){ return atLeast; },
      get atRest(){ return atRest; },
      get atS(){ return atS; },
      get avg1(){ return avg1; },
      get axesG(){ return axesG; },
      get axisS(){ return axisS; },
      get bagF(){ return bagF; },
      get bagOf(){ return bagOf; },
      get bagS(){ return bagS; },
      get bags4(){ return bags4; },
      get ballH(){ return ballH; },
      get bank3(){ return bank3; },
      get barP(){ return barP; },
      get barsF(){ return barsF; },
      get barsS2(){ return barsS2; },
      get best3(){ return best3; },
      get bin4(){ return bin4; },
      get binH(){ return binH; },
      get binP(){ return binP; },
      get blend(){ return blend; },
      get blockIn(){ return blockIn; },
      get boxAt(){ return boxAt; },
      get boxOf(){ return boxOf; },
      get braceS(){ return braceS; },
      get branchS(){ return branchS; },
      get buildSteps(){ return buildSteps; },
      get by1(){ return by1; },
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
      get cardParts(){ return cardParts; },
      get cardWrap(){ return cardWrap; },
      get chalB(){ return chalB; },
      get chip(){ return chip; },
      get chips(){ return chips; },
      get chipsOf(){ return chipsOf; },
      get chunk1(){ return chunk1; },
      get clamp(){ return clamp; },
      get cmpQ(){ return cmpQ; },
      get cmpT(){ return cmpT; },
      get cntP(){ return cntP; },
      get cntS(){ return cntS; },
      get cntW(){ return cntW; },
      get coinH(){ return coinH; },
      get cost3(){ return cost3; },
      get cost3S(){ return cost3S; },
      get costF3(){ return costF3; },
      get costLS(){ return costLS; },
      get could4S(){ return could4S; },
      get countM(){ return countM; },
      get counterH(){ return counterH; },
      get cpu3(){ return cpu3; },
      get crowd3(){ return crowd3; },
      get crowdS(){ return crowdS; },
      get cumW(){ return cumW; },
      get cupH(){ return cupH; },
      get curId(){ return curId; },
      get curveS(){ return curveS; },
      get dSeg(){ return dSeg; },
      get dashA(){ return dashA; },
      get day3(){ return day3; },
      get day3S(){ return day3S; },
      get dayCard3(){ return dayCard3; },
      get days3S(){ return days3S; },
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
      get derive5(){ return derive5; },
      get dev1S(){ return dev1S; },
      get dieH(){ return dieH; },
      get dist(){ return dist; },
      get do1S(){ return do1S; },
      get doCard1(){ return doCard1; },
      get done2(){ return done2; },
      get doneS(){ return doneS; },
      get dotH(){ return dotH; },
      get dotS(){ return dotS; },
      get dots(){ return dots; },
      get dotsF(){ return dotsF; },
      get dotsS(){ return dotsS; },
      get drW(){ return drW; },
      get draw(){ return draw; },
      get draw4S(){ return draw4S; },
      get drawCard4(){ return drawCard4; },
      get dtS(){ return dtS; },
      get duckH(){ return duckH; },
      get dynText(){ return dynText; },
      get ease(){ return ease; },
      get easeOf(){ return easeOf; },
      get ends10(){ return ends10; },
      get enough4S(){ return enough4S; },
      get eqP(){ return eqP; },
      get eqQ(){ return eqQ; },
      get esc(){ return esc; },
      get evW(){ return evW; },
      get exact(){ return exact; },
      get exact1(){ return exact1; },
      get exact2(){ return exact2; },
      get f1(){ return f1; },
      get fH(){ return fH; },
      get faceF(){ return faceF; },
      get faceH(){ return faceH; },
      get facesS(){ return facesS; },
      get facs(){ return facs; },
      get farW(){ return farW; },
      get figH(){ return figH; },
      get formOf(){ return formOf; },
      get fracS(){ return fracS; },
      get fracW(){ return fracW; },
      get frame(){ return frame; },
      get ft(){ return ft; },
      get full1(){ return full1; },
      get gBtn(){ return gBtn; },
      get gO(){ return gO; },
      get gcd(){ return gcd; },
      get giftH(){ return giftH; },
      get go1(){ return go1; },
      get go2(){ return go2; },
      get goIn(){ return goIn; },
      get goRun(){ return goRun; },
      get goesN(){ return goesN; },
      get goesW(){ return goesW; },
      get goneH(){ return goneH; },
      get gosW(){ return gosW; },
      get got(){ return got; },
      get graph2(){ return graph2; },
      get gridF(){ return gridF; },
      get grows(){ return grows; },
      get handDown(){ return handDown; },
      get handMove(){ return handMove; },
      get handOver(){ return handOver; },
      get handUp(){ return handUp; },
      get has1(){ return has1; },
      get hashS(){ return hashS; },
      get hdlS(){ return hdlS; },
      get hex3(){ return hex3; },
      get hitB(){ return hitB; },
      get hoopH(){ return hoopH; },
      get idAt(){ return idAt; },
      get in100(){ return in100; },
      get inP(){ return inP; },
      get inkS(){ return inkS; },
      get inp(){ return inp; },
      get isCpu(){ return isCpu; },
      get isHex(){ return isHex; },
      get isInt(){ return isInt; },
      get isS(){ return isS; },
      get kOf(){ return kOf; },
      get keepT(){ return keepT; },
      get kept(){ return kept; },
      get kept2(){ return kept2; },
      get kn(){ return kn; },
      get lastStep(){ return lastStep; },
      get lastSvg(){ return lastSvg; },
      get late(){ return late; },
      get layoutBoard(){ return layoutBoard; },
      get lcm(){ return lcm; },
      get least1(){ return least1; },
      get leftM(){ return leftM; },
      get lerp(){ return lerp; },
      get lerp2(){ return lerp2; },
      get linS(){ return linS; },
      get lineG(){ return lineG; },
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
      get live5(){ return live5; },
      get live5Card(){ return live5Card; },
      get live5S(){ return live5S; },
      get liveAt(){ return liveAt; },
      get liveCard(){ return liveCard; },
      get liveD(){ return liveD; },
      get liveOn(){ return liveOn; },
      get lnS(){ return lnS; },
      get lollyH(){ return lollyH; },
      get look(){ return look; },
      get lookC(){ return lookC; },
      get lq3(){ return lq3; },
      get lr4(){ return lr4; },
      get luck(){ return luck; },
      get lvlH(){ return lvlH; },
      get lw(){ return lw; },
      get m2(){ return m2; },
      get makeQ(){ return makeQ; },
      get many1S(){ return many1S; },
      get map1S(){ return map1S; },
      get mean3(){ return mean3; },
      get meanL(){ return meanL; },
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
      get more3S(){ return more3S; },
      get mxH(){ return mxH; },
      get n2(){ return n2; },
      get near1(){ return near1; },
      get needLive(){ return needLive; },
      get neg(){ return neg; },
      get netH(){ return netH; },
      get nextCh(){ return nextCh; },
      get niceM(){ return niceM; },
      get niceT(){ return niceT; },
      get niceT4(){ return niceT4; },
      get nlF(){ return nlF; },
      get nlS(){ return nlS; },
      get nmH(){ return nmH; },
      get nmS(){ return nmS; },
      get nmT(){ return nmT; },
      get nmW(){ return nmW; },
      get noDot(){ return noDot; },
      get noOrph(){ return noOrph; },
      get numV(){ return numV; },
      get ofN(){ return ofN; },
      get off5(){ return off5; },
      get okQ(){ return okQ; },
      get onAct(){ return onAct; },
      get onDraw(){ return onDraw; },
      get onLine(){ return onLine; },
      get onStepDone(){ return onStepDone; },
      get onVote(){ return onVote; },
      get one2(){ return one2; },
      get oneText(){ return oneText; },
      get open1(){ return open1; },
      get open3S(){ return open3S; },
      get optsL(){ return optsL; },
      get ours1(){ return ours1; },
      get out3(){ return out3; },
      get outcomeOf(){ return outcomeOf; },
      get ovFor(){ return ovFor; },
      get own5(){ return own5; },
      get p0n(){ return p0n; },
      get p1c(){ return p1c; },
      get p1e(){ return p1e; },
      get p1n(){ return p1n; },
      get pN(){ return pN; },
      get packH(){ return packH; },
      get packet1(){ return packet1; },
      get pad2(){ return pad2; },
      get paint2(){ return paint2; },
      get paintCard2(){ return paintCard2; },
      get pairF(){ return pairF; },
      get pairG(){ return pairG; },
      get pairH(){ return pairH; },
      get partN(){ return partN; },
      get partW(){ return partW; },
      get pctT(){ return pctT; },
      get pet(){ return pet; },
      get pg(){ return pg; },
      get pgS(){ return pgS; },
      get pic2(){ return pic2; },
      get pic5(){ return pic5; },
      get pick(){ return pick; },
      get pillS(){ return pillS; },
      get pinS2(){ return pinS2; },
      get pk1(){ return pk1; },
      get plS(){ return plS; },
      get plain(){ return plain; },
      get plan5S(){ return plan5S; },
      get plotAt(){ return plotAt; },
      get plural(){ return plural; },
      get pointH(){ return pointH; },
      get post4(){ return post4; },
      get powH(){ return powH; },
      get ppl(){ return ppl; },
      get pr5(){ return pr5; },
      get pt3(){ return pt3; },
      get putOurs1(){ return putOurs1; },
      get qSig(){ return qSig; },
      get qn(){ return qn; },
      get qp(){ return qp; },
      get quant(){ return quant; },
      get quizH(){ return quizH; },
      get qx(){ return qx; },
      get r6(){ return r6; },
      get rare1(){ return rare1; },
      get rat(){ return rat; },
      get ratH(){ return ratH; },
      get ratT(){ return ratT; },
      get rawS(){ return rawS; },
      get ray(){ return ray; },
      get rd(){ return rd; },
      get readNum(){ return readNum; },
      get reduceMotion(){ return reduceMotion; },
      get renderBoard(){ return renderBoard; },
      get renderOverlay(){ return renderOverlay; },
      get renderSprite(){ return renderSprite; },
      get resFor(){ return resFor; },
      get right4(){ return right4; },
      get rightA(){ return rightA; },
      get ringsH(){ return ringsH; },
      get rnd(){ return rnd; },
      get rodS(){ return rodS; },
      get rollD(){ return rollD; },
      get roomK(){ return roomK; },
      get rounds3(){ return rounds3; },
      get row5(){ return row5; },
      get rows5S(){ return rows5S; },
      get run1(){ return run1; },
      get run2S(){ return run2S; },
      get runCard2(){ return runCard2; },
      get runOf(){ return runOf; },
      get runS(){ return runS; },
      get runStep(){ return runStep; },
      get rv(){ return rv; },
      get sRng(){ return sRng; },
      get sack4(){ return sack4; },
      get save(){ return save; },
      get sayIt(){ return sayIt; },
      get scene1(){ return scene1; },
      get scene2(){ return scene2; },
      get scene3(){ return scene3; },
      get scene4(){ return scene4; },
      get scene5(){ return scene5; },
      get sceneAt(){ return sceneAt; },
      get sceneRaw(){ return sceneRaw; },
      get score3(){ return score3; },
      get seat(){ return seat; },
      get seedH(){ return seedH; },
      get seg(){ return seg; },
      get selW(){ return selW; },
      get setCard3(){ return setCard3; },
      get setChips(){ return setChips; },
      get setS(){ return setS; },
      get setTab(){ return setTab; },
      get setW(){ return setW; },
      get share4(){ return share4; },
      get shufBy(){ return shufBy; },
      get shuffle(){ return shuffle; },
      get signed(){ return signed; },
      get sim1(){ return sim1; },
      get sim2(){ return sim2; },
      get sim5(){ return sim5; },
      get sockH(){ return sockH; },
      get sp5(){ return sp5; },
      get spinH(){ return spinH; },
      get squareG(){ return squareG; },
      get stack1(){ return stack1; },
      get stall3(){ return stall3; },
      get stallH(){ return stallH; },
      get stand1(){ return stand1; },
      get stand2(){ return stand2; },
      get standT(){ return standT; },
      get start3(){ return start3; },
      get stepF(){ return stepF; },
      get stepS(){ return stepS; },
      get stepr(){ return stepr; },
      get steps1(){ return steps1; },
      get steps2(){ return steps2; },
      get steps3(){ return steps3; },
      get steps4(){ return steps4; },
      get steps5(){ return steps5; },
      get stepsFor(){ return stepsFor; },
      get stickerH(){ return stickerH; },
      get stk1(){ return stk1; },
      get stk3(){ return stk3; },
      get stopLive(){ return stopLive; },
      get stopRun(){ return stopRun; },
      get subs(){ return subs; },
      get sum2(){ return sum2; },
      get sum4(){ return sum4; },
      get sumS(){ return sumS; },
      get sup5(){ return sup5; },
      get sure1S(){ return sure1S; },
      get tabX(){ return tabX; },
      get tagG(){ return tagG; },
      get tally(){ return tally; },
      get teamN(){ return teamN; },
      get ten1(){ return ten1; },
      get th5(){ return th5; },
      get thingH(){ return thingH; },
      get thou3(){ return thou3; },
      get tick2(){ return tick2; },
      get ticketH(){ return ticketH; },
      get tile(){ return tile; },
      get tileH(){ return tileH; },
      get tiles(){ return tiles; },
      get tipOf(){ return tipOf; },
      get tog(){ return tog; },
      get told(){ return told; },
      get topHs(){ return topHs; },
      get topRes(){ return topRes; },
      get topSig(){ return topSig; },
      get totals3(){ return totals3; },
      get trayP(){ return trayP; },
      get trayS(){ return trayS; },
      get treeG(){ return treeG; },
      get trust2S(){ return trust2S; },
      get tsp(){ return tsp; },
      get two1(){ return two1; },
      get txS(){ return txS; },
      get txW(){ return txW; },
      get uni(){ return uni; },
      get unit2(){ return unit2; },
      get verdict(){ return verdict; },
      get vs(){ return vs; },
      get vsay(){ return vsay; },
      get wN(){ return wN; },
      get waitB(){ return waitB; },
      get wake(){ return wake; },
      get walk(){ return walk; },
      get wholeS(){ return wholeS; },
      get why1S(){ return why1S; },
      get wrap5(){ return wrap5; },
      get xH(){ return xH; }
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
   SIMULATIONS (sm) — a stand⁠-⁠in has the same chances; one go tells the
   whole story once; do many goes; the share that say yes is the estimate.
   More goes get rid of luck, but not of a mistake in the plan.
   ===================================================================== */
const kN = n => String(n).replace(/\B(?=(\d{3})+$)/g, ","), rDig = n => upTo(n).map(() => rnd(0, 9)), rangeW = (a, b) => a === b ? String(a) : b - a === 1 ? `${a} and ${b}` : `${a} to ${b}`, pc0 = v => `${vs(rd(v * 100, 1), 1)}%`;
const STY = {                                              /* [who and what, one, for one go: n things, words for one, said yes, all, n] */
  shot:{ s:(a, d) => `${nmI()} gets ${a} in every ${d} shots in.`, has:n => `There are ${wordN(n)} shots left.`, it:"shot", its:"shots", y:"goes in", all:n => n === 2 ? "both go in" : `all ${wordN(n)} go in`, any:"at least one goes in", none:"none goes in" },
  seed:{ s:(a, d) => `${a} in every ${d} of these seeds grow.`, has:n => `You plant ${wordN(n)}.`, it:"seed", its:"seeds", y:"grows", all:n => n === 2 ? "both grow" : `all ${wordN(n)} grow`, any:"at least one grows", none:"none grows" },
  cup:{ s:(a, d) => `${a} in every ${d} cups ${a === 1 ? "has" : "have"} a star underneath.`, has:n => `You buy ${wordN(n)}.`, it:"cup", its:"cups", y:"has a star", all:n => n === 2 ? "both have a star" : `all ${wordN(n)} have a star`, any:"at least one has a star", none:"none has a star" },
  bus:{ s:(a, d) => `The bus is on time on ${a} in every ${d} days.`, has:n => `Think about the next ${wordN(n)} days.`, it:"day", its:"days", y:"is on time", all:n => n === 2 ? "it is on time both days" : `it is on time on all ${wordN(n)} days`, any:"it is on time at least once", none:"it is never on time" }
}, styOf = (a, d, L) => STY[pick(L || (a / d > .55 ? ["shot", "seed", "bus"] : ["cup", "shot"]))];
/* ---------- which stand⁠-⁠in? ---------- */
const DVW = { coin:"Flip a coin: heads means yes", die:(a) => `Roll a die: ${rangeW(1, a)} ${a === 1 ? "means" : "mean"} yes`, dig:a => `Take a digit from 0 to 9: ${rangeW(0, a - 1)} ${a === 1 ? "means" : "mean"} yes`, sp:(a, n) => `Spin a spinner with ${n} equal parts: ${a} of them ${a === 1 ? "means" : "mean"} yes` };
/* a stand⁠-⁠in as a picture: the results that mean yes are green */
function stdP(k, a, n, al){
  const W = 300, cx = W / 2; let s = "";
  if(k === "coin") s = [["H", -1], ["T", 1]].map(([t, d]) => `<circle cx="${cx + d * 42}" cy="52" r="32" fill="${d < 0 ? KOK[1] : "#fff"}" stroke="${d < 0 ? KOK[0] : "#94a3b8"}" stroke-width="3"/>${txG(cx + d * 42, 61, t, 26, d < 0 ? KOK[0] : COLF.mut, "middle", "ui")}`).join("");
  if(k === "die") s = D6.map(v => { const x = cx + (v - 3.5) * 48, on = v <= a; return `<rect x="${f1n(x - 23)}" y="32" width="46" height="46" rx="9" fill="${on ? KOK[1] : "#fff"}" stroke="${on ? KOK[0] : "#cbd5e1"}" stroke-width="${on ? 3 : 1.6}"/>${dieH(x, 55, 32, v)}`; }).join("");
  if(k === "dig") s = upTo(10).map(v => { const x = cx + (v - 4.5) * 29, on = v < a; return `<rect x="${f1n(x - 13)}" y="37" width="26" height="36" rx="6" fill="${on ? KOK[1] : "#fff"}" stroke="${on ? KOK[0] : "#cbd5e1"}" stroke-width="${on ? 2.6 : 1.6}"/>${txG(x, 62, String(v), 19, on ? KOK[0] : COLF.mut)}`; }).join("");
  if(k === "sp") s = spinG(cx, 50, 43, a === n ? [["", n, KOK]] : [["", a, KOK], ["", n - a, [COLF.mut, "#fff"]]], { cut:true });
  return svgQ(W, 126, s + txG(cx, 119, k === "coin" ? "heads means yes" : k === "sp" ? `${a} of ${n} equal parts mean${a === 1 ? "s" : ""} yes` : `${k === "die" ? rangeW(1, a) : rangeW(0, a - 1)} mean${a === 1 ? "s" : ""} yes`, 18, COLF.ink, "middle", "ui"), "stdP", al);
}
function smFit(level){
  const Z = level === "sweet" ? [[1, 2], [7, 10], [1, 6], [1, 4], [3, 10]] : level === "mild" ? [[2, 3], [1, 3], [3, 4], [2, 5], [4, 5], [5, 6]] : [[2, 3], [3, 8], [3, 5], [5, 6], [3, 4]], [a, d] = pick(Z), p = rat(a, d), c = styOf(a, d, ["shot", "seed", "cup", "bus"]), A = [];
  const add = (t, v, w, P) => { if(!A.some(z => z[0] === t)) A.push([t, v, w, P]); }, low = lowL(level), hO = z => low ? { svg:stdP(...z[3], z[0]), name:z[0] } : z[0]; add(DVW.coin, .5, "Heads comes up half of the time.", ["coin", 1, 2]); [1, 2, 3, 4, 5].forEach(k => add(DVW.die(k), k / 6, `That is ${k} in 6.`, ["die", k, 6])); [1, 2, 3, 4, 6, 7, 8, 9].forEach(k => add(DVW.dig(k), k / 10, `That is ${k} digits in 10.`, ["dig", k, 10])); [[1, 4], [3, 4], [3, 8], [5, 8], [2, 5], [3, 5], [1, 3]].forEach(([k, n]) => add(DVW.sp(k, n), k / n, `That is ${k} part${k === 1 ? "" : "s"} in ${n}.`, ["sp", k, n]));
  const ok = A.filter(z => Math.abs(z[1] - p.v) < 1e-9), no = shuffle(A.filter(z => Math.abs(z[1] - p.v) > 1e-9)), kd = z => z.split(" ")[0], R = pick(ok), out = []; no.sort((x, y) => Math.abs(x[1] - p.v) - Math.abs(y[1] - p.v)); const near = no.slice(0, 9), like = near.find(z => z[0].includes(`${a}`)); if(like) out.push(like); shuffle(near).forEach(z => { if(out.length < 3 && !out.includes(z) && out.filter(x => kd(x[0]) === kd(z[0])).length < 2) out.push(z); });
  return CH({ cat:"sm-stand", key:"fit", q:`${c.s(a, d)} Which stand⁠-⁠in has the same chance?`, ...(low ? { gph:true, two:true } : {}), why:() => `The chance is ${chT(p)}. A stand⁠-⁠in is anything that comes up just as often. ${R[2].replace("That is", "Here it is")}` }, [[hO(R)]].concat(out.map(z => [hO(z), z[2]])), 4);
}
/* ---------- paint it ---------- */
function smPaint(level){
  const Z = level === "sweet" ? [["dig", 3, 10], ["dig", 7, 10], ["dig", 4, 10], ["dig", 6, 10], ["die", 1, 2], ["sp", 1, 4, 4]] : level === "mild" ? [["die", 2, 3], ["die", 1, 3], ["dig", 1, 5], ["dig", 4, 5], ["dig", 2, 5], ["sp", 3, 4, 8], ["die", 5, 6]] : [["sp", 5, 6, 12], ["sp", 2, 3, 12], ["die", 2, 3], ["sp", 3, 4, 12], ["dig", 3, 5], ["sp", 1, 6, 12]], [k, a, d, m] = pick(Z), n = k === "dig" ? 10 : k === "die" ? 6 : m, on = n * a / d, c = styOf(a, d), p = rat(a, d), what = k === "sp" ? ["part", "parts"] : k === "die" ? ["face", "faces"] : ["digit", "digits"];
  const G = k === "dig" ? rowPk(upTo(10), { w:36, h:46, g:6 }) : k === "die" ? rowPk(D6, { w:58, h:58, g:9, art:(x, y, i) => dieH(x, y, 42, i + 1) }) : spinPk(n);
  return PKQ({ cat:"sm-stand", key:"paint" + k, q:`${c.s(a, d)} Build a stand⁠-⁠in: choose the ${what[1]} that mean “${c.y}”.`, why:() => `${FR(a, d)} of ${n} is ${on}. ${on === 1 ? `Any one ${what[0]}` : `Any ${on} ${what[1]}`} will do, because every ${what[0]} is equally likely.` },
    { G, sol:upTo(on), uniq:false, what, big:k === "sp" ? 1 : 1.16, chk:L => L.length === on || (L.length === n - on ? `That is how many mean “no”.` : L.length === a && a !== on ? `${a} in ${n} isn’t ${chT(p)}.` : `You chose ${L.length} of the ${n}. The chance has to be ${chT(p)}.`) });
}
/* ---------- does it fit? ---------- */
function smFits(level){
  const Y = [["A coin, for guessing a true or false question", "Half and half."], ["A die, for a game won 1 time in 6", "One face in 6."], ["The digits 0 to 9, for a 40% chance", "Four digits in 10."], ["A die, for a chance of 1 in 3", "Two faces in 6."], ["The digits 0 to 9, for a chance of 1 in 5", "Two digits in 10."], ["The numbers 00 to 99, for a 35% chance", "35 numbers in 100."]], N = [["A coin, for a shot that goes in 8 times in 10", "Heads is only half."], ["A spinner with 3 equal parts, for a chance of 1 in 4", "One part in 3 is more than 1 in 4."], ["The digits 0 to 9, for a 35% chance", "One digit is 10%, so you can’t make 35%."], ["The total of two dice, for a number from 2 to 12", "The totals aren’t equally likely."], ["A coin, for a day with a 20% chance of rain", "Heads is a half. Two results don’t have to be equally likely."]], g = level === "sweet" ? [Y.slice(0, 4), [N[0], N[4]]] : [Y, N], L = shuffle(g[0]).slice(0, 2).concat(shuffle(g[1]).slice(0, 2));
  return SORTQ({ cat:"sm-stand", key:"fits", q:"Could each one be a stand⁠-⁠in with <b>exactly</b> the right chance?", nudge:"Count the equally likely results.", why:() => L.map(z => `${z[0]}: ${z[1].charAt(0).toLowerCase()}${z[1].slice(1)}`).join(" ") }, L.map(z => [z[0], Y.includes(z) ? "y" : "n"]), [["y", "Yes"], ["n", "No"]]);
}
/* ---------- what is one go? ---------- */
function smGo(level){
  const a = pick([3, 4, 6, 7, 8]), n = pick(level === "sweet" ? [2, 3] : [3, 4, 5]), c = styOf(a, 10), Q3 = pick(level === "sweet" ? ["all"] : ["all", "any"]), w = Q3 === "all" ? c.all(n) : c.any;
  return CH({ cat:"sm-plan", key:"go" + n, q:`${c.s(a, 10)} ${c.has(n)} You want the chance that <b>${w}</b>. The digits ${rangeW(0, a - 1)} mean “${c.y}”. What is <b>one go</b> of the simulation?`, why:() => `One go tells the whole story once: ${wordN(n)} ${c.its}, so ${wordN(n)} digits. Then you write down whether ${w}.` },
    [[`Take ${wordN(n)} digits`], ["Take one digit", `That is one ${c.it}. The story has ${wordN(n)}.`], ["Take ten digits", `Ten is how many digits there are to choose from. The story has ${wordN(n)} ${c.its}.`], [`Take 1,000 digits`, "That is many goes, not one."]].concat(a !== n ? [[`Take ${wordN(a)} digits`, `${cap(wordN(a))} is how many digits mean “${c.y}”.`]] : []), 4);
}
/* ---------- put the plan in order ---------- */
function smPlan(level){
  const c = styOf(3, 10, ["cup", "shot"]);
  return SORTQ({ cat:"sm-plan", key:"plan", q:"What comes first, second, third and fourth in a simulation?", nudge:"You can’t do a go until you know what one go is.", why:() => "Stand-in, one go, many goes, then the estimate." },
    pick([[["Work out the fraction of goes that said yes", "4"], ["Do 1,000 goes, and write down yes or no for each", "3"], ["Choose something with the same chance", "1"], ["Decide what one go is, and what counts as yes", "2"]], [[`Let 0, 1 and 2 mean “${c.y}”`, "1"], ["Divide the number of yes goes by 1,000", "4"], [`Say that one go is two digits, for two ${c.its}`, "2"], ["Do 1,000 goes and keep a tally", "3"]]]), [["1", "1st"], ["2", "2nd"], ["3", "3rd"], ["4", "4th"]]);
}
/* ---------- read random digits ---------- */
function smRead(level){
  for(let t = 0; t < 300; t++){
    const a = pick(level === "sweet" ? [5, 6, 7, 4] : [3, 4, 6, 7, 8]), g = level === "sweet" ? 2 : level === "mild" ? pick([2, 3]) : pick([3, 4]), R = level === "sweet" ? 8 : 10, c = styOf(a, 10), w = pick(level === "sweet" ? ["all", "any"] : level === "mild" ? ["all", "any", "one"] : ["two", "any", "one", "two"]), D = upTo(R).map(() => rDig(g)), H = D.map(z => z.filter(d => d < a).length), f = { all:h => h === g, any:h => h >= 1, one:h => h === 1, two:h => h >= 2 }[w], k = H.filter(f).length, W = { all:c.all(g), any:c.any, one:`exactly one ${c.y}`, two:`at least two ${ { "goes in":"go in", "grows":"grow", "has a star":"have a star", "is on time":"are on time" }[c.y]}` }[w]; if(k < 2 || k > R - 2) continue;
    const alt = H.filter(h => h === g).length, tot = H.reduce((x, y) => x + y, 0), est = level === "medium" || level === "spicy";
    return NUMQ({ cat:"sm-run", key:"read" + w, q:`${c.s(a, 10)} ${c.has(g)} The digits ${rangeW(0, a - 1)} mean “${c.y}”. Here are ${wordN(R)} goes. ${est ? `What does this estimate for the chance that <b>${W}</b>?` : `In how many goes is it true that <b>${W}</b>?`}`, pic:digH(D, { ok:level === "sweet" ? d => d < a : null }), calc:false, why:() => `Look at each go: how many of its digits are ${rangeW(0, a - 1)}? ${NW(H.join(", "))}. So ${k} of the ${R} goes say yes${est ? `, which is ${cntF(k, R)}, or ${pc0(k / R)}` : ""}.` },
      est ? [chF(rat(k, R), "p", [[rat(tot, R * g), "That counts digits. Count goes: does the whole go say yes?"], [rat(R - k, R), "Those are the goes that say no."], w !== "all" ? [rat(alt, R), "That is every one of them. Read the words again."] : 0])] : [Fn(k, { al:"How many goes" }, [[tot, "That counts digits. Count goes: does the whole go say yes?"], [R - k, "Those are the goes that say no."], w !== "all" ? [alt, w === "any" ? "At least one means one or more." : "That is every one of them. Read the words again."] : [H.filter(h => h >= 1).length, "Every digit in the go has to count."], w === "one" ? [H.filter(h => h >= 1).length, "Exactly one means one and no more."] : 0])], est ? "@0@" : "@0@ goes"); }
  return null;
}
/* ---------- estimate, then predict ---------- */
const RUNS = [["three shots in a row go in", [.2, .55]], ["at least one cup has a star", [.45, .75]], ["the raffle gives you a prize", [.1, .35]], ["both buses are on time", [.55, .85]], ["the full set takes 10 packets or fewer", [.3, .6]]];
function smEst(level){
  const [w, [lo, hi]] = pick(RUNS), R = level === "sweet" ? pick([100, 200, 50]) : level === "mild" ? pick([200, 400, 500, 1000]) : pick([250, 400, 800, 1000]), k = Math.round(R * (lo + Math.random() * (hi - lo))), p = rat(k, R); if(level === "sweet" ? !isInt(r6(p.v * 100)) : !isInt(r6(p.v * 1000))) return null;
  return NUMQ({ cat:"sm-est", key:"est", q:`A simulation runs ${kN(R)} goes. In ${kN(k)} of them, ${w}. What does it estimate for the chance that ${w}?`, calc:!lowL(level), why:() => `Yes goes out of all the goes: ${kN(k)} ÷ ${kN(R)} = ${vs(r6(p.v), 4)}, or ${pcT(p)}.` }, [chF(p, "p", [[rat(k, R - k), `Compare the yes goes with all ${kN(R)} goes.`], [nQ(p), "That is the chance that it doesn’t happen."], R !== 100 ? [rat(k, 100), `There were ${kN(R)} goes, not 100.`] : 0].filter(Boolean))], "@0@");
}
function smPred(level){
  const R = pick([100, 200, 500, 1000]), pr = pick([.12, .24, .3, .35, .42, .55, .64, .15]), k = Math.round(R * pr), M = pick(level === "sweet" ? [200, 300, 400] : [150, 250, 600, 1200, 350]), e = r6(M * k / R); if(!isInt(e) || M === R) return null;
  return NUMQ({ cat:"sm-est", key:"pred", q:`In a simulation of ${kN(R)} people, ${kN(k)} win a prize. ${kN(M)} people come to the real stall. About how many do you expect to win a prize?`, calc:!lowL(level), why:() => `The chance is about ${kN(k)} ÷ ${kN(R)} = ${pc0(k / R)}. ${pc0(k / R)} of ${kN(M)} is ${kN(e)}. It could easily be a few more or a few fewer.` }, [Fn(e, { al:"How many people" }, [[k, `That is out of ${kN(R)} people. There are ${kN(M)}.`], [M - e, "That is how many don’t win."], [k + M - R, "Use the fraction who win, not the difference."], [M * k / R / 10, "Check the place value."]])], "about @0@ people");
}
/* ---------- which one to trust? ---------- */
function smTrust(level){
  const p = pick([.35, .42, .28, .6, .55]), Z = level === "sweet" ? [10, 50, 1000] : level === "mild" ? [20, 200, 2000] : [40, 400, 10000], k = Z.map((n, i) => Math.round(n * Math.min(.95, Math.max(.05, p + [pick([-1, 1]) * .15, pick([-1, 1]) * .04, .004][i])))), T = Z.map((n, i) => `${pc0(k[i] / n)}, from ${kN(n)} goes`);
  return CH({ cat:"sm-luck", key:"trust", q:"Three groups run the same simulation, with the same plan. Their estimates are different. Which one would you trust most?", why:() => `The one with the most goes. With ${Z[0]} goes, luck can move the answer a long way. With ${kN(Z[2])}, it can’t move it far.` }, [[T[2]], [T[0], "Luck can move a small run a long way."], [T[1], "Another group has more goes."], ["They are all just as good", "The plans are the same, but the numbers of goes aren’t."]].concat([["The one in the middle", "Being in the middle doesn’t make it right."]]), 4);
}
/* ---------- luck, or a mistake? ---------- */
function smLuckQ(level){
  const Z = [["Ava and Leo run the same simulation, 50 goes each. Ava gets 44% and Leo gets 52%. What does that tell you?", "Nothing is wrong: it is luck", [["One of them made a mistake", "Two fair runs of 50 are hardly ever the same."], ["The chance changed between the two runs", "They used the same plan, so the chance is the same."], ["The stand⁠-⁠in isn’t fair", "A difference of 8% in 50 goes is ordinary."]], "50 goes leaves plenty of room for luck. They could put their goes together: 100 goes is better than 50."],
    ["The exact chance is 48.8%. A simulation of 1,000 goes gives 49.6%. What does that tell you?", "It is about as close as you would expect", [["The simulation has a mistake", "It is less than 1% away. That is luck."], ["The exact chance must be wrong", "An estimate is near the chance, not equal to it."], ["It should be 48.8% exactly", "Even 1,000 goes has a little luck in it."]], "An estimate from 1,000 goes is nearly always within about 3% of the chance."],
    ["The exact chance is 20%. A simulation of 1,000 goes gives 49%. What should you do?", "Check the plan: something is wrong", [["Do 10,000 goes", "More goes get rid of luck. They can’t fix a mistake in the plan."], ["Nothing: it is luck", "Luck doesn’t move 1,000 goes that far."], ["Take the number in the middle", "One of them is wrong. Halfway to wrong is still wrong."]], "1,000 goes can’t be 29% away by luck. The stand⁠-⁠in, or what counts as one go, has to be wrong."]], [q, a, L, w] = pick(level === "sweet" ? [Z[0]] : level === "mild" ? Z.slice(0, 2) : Z);
  return CH({ cat:"sm-luck", key:"luck" + a.length, q, why:() => w }, [[a]].concat(L), 4);
}
/* ---------- put two runs together ---------- */
function smPool(level){
  for(let t = 0; t < 60; t++){
    const n1 = pick([20, 40, 50, 100]), n2 = pick([60, 150, 80, 200, 160]), p1 = pick([.3, .35, .4, .45, .5, .6]), k1 = Math.round(n1 * p1), k2 = Math.round(n2 * (p1 + pick([-.1, -.06, .06, .1]))), p = rat(k1 + k2, n1 + n2), avg = rMul(rAdd(rat(k1, n1), rat(k2, n2)), rat(1, 2)); if(!isInt(r6(p.v * 1000)) || Math.abs(avg.v - p.v) < .004) continue;
    return NUMQ({ cat:"sm-est", key:"pool", q:`Two groups run the same simulation. One gets ${k1} yes in ${n1} goes, and the other ${k2} yes in ${n2} goes. What is the best estimate from <b>all</b> of their goes?`, calc:true, why:() => `Put the goes together: ${NW(`${k1} + ${k2}`)} = ${k1 + k2} yes in ${n1 + n2} goes. ${k1 + k2} ÷ ${n1 + n2} = ${pcT(p)}.` },
    [chF(p, "p", [[avg, `That is halfway between the two estimates. The run of ${Math.max(n1, n2)} goes should count for more.`], [rat(k1, n1), "That is only the first group."], [rat(k2, n2), "That is only the second group."]])], "@0@");
  }
  return null;
}
/* ---------- numbers 00 to 99 ---------- */
function smTwo(level){
  const a = pick([35, 65, 15, 85, 45, 28, 72, 12, 5, 38]), c = styOf(a, 100), w = half();
  if(w) return NUMQ({ cat:"sm-stand", key:"two1", q:`${c.s(a, 100)} You take numbers from 00 to 99. The numbers from 00 up to ▢ mean “${c.y}”. What goes in the box?`, calc:false, why:() => `${a} of the 100 numbers have to mean yes. Start at 00: the last one is ${String(a - 1).padStart(2, "0")}.` }, [Fn(a - 1, { al:"The last number" }, [[a, `00 to ${a} is ${a + 1} numbers, because 00 counts too.`], [100 - a, `That is how many numbers mean “no”.`], [99 - a, "That is counted from the wrong end."]])], "@0@");
  return CH({ cat:"sm-stand", key:"two2", q:`${c.s(a, 100)} Which stand⁠-⁠in has exactly that chance?`, why:() => `You need ${a} equally likely results in 100. ${String(0).padStart(2, "0")} to ${String(a - 1).padStart(2, "0")} is ${a} numbers.` }, [[`Numbers from 00 to 99: 00 to ${String(a - 1).padStart(2, "0")} mean yes`], [`Numbers from 00 to 99: 00 to ${a} mean yes`, `That is ${a + 1} numbers, because 00 counts too.`], [`Digits from 0 to 9: ${rangeW(0, Math.max(0, Math.round(a / 10) - 1))} ${Math.round(a / 10) <= 1 ? "means" : "mean"} yes`, `That is ${Math.max(1, Math.round(a / 10)) * 10}%.`], a === 35 || a === 28 || a === 38 ? ["A die: 1 and 2 mean yes", "That is about 33%. It is near, but not equal."] : ["A coin: heads means yes", "That is 50%."]], 4);
}
/* ---------- roll again ---------- */
function smAgain(level){
  const [n, k, D, x] = pick([[4, "die", "a die", "5 or 6"], [5, "die", "a die", "6"], [6, "dig", "the digits 0 to 9", "7, 8, 9 or 0"], [8, "dig", "the digits 0 to 9", "9 or 0"]]), v = k === "die" ? "roll" : "take another digit";
  return CH({ cat:"sm-stand", key:"again", q:`Every packet has one of ${wordN(n)} stickers, all equally likely. You use ${D}, and the numbers 1 to ${n} are the stickers. What do you do when ${x} comes up?`, ...(n === 4 ? snQ({ tab:1, w:[1, 1, 1, 1], k:"die", m:[0, 1, 2, 3, -1, -1], cl:[8, 4, 12, 20] }, { after:true, land:"trial" }) : {}), why:() => `Leave it out and ${v}${k === "die" ? " again" : ""}. Then the ${wordN(n)} stickers stay equally likely.` },
    [[k === "die" ? "Roll again" : "Take another digit"], [`Count it as sticker ${n}`, `Then sticker ${n} comes up more often than the others.`], ["Count it as a packet with no sticker", "Every packet has a sticker."], ["Count it as two stickers", "One packet has one sticker."]], 4);
}
/* ---------- the mean number of packets ---------- */
function smMean(level){
  for(let t = 0; t < 300; t++){ const g = pick([3, 4]), R = pick([10, 20]), lo = g, V = upTo(level === "medium" ? 5 : 6).map(i => lo + i), F0 = V.map((_, i) => 0); for(let i = 0; i < R; i++) F0[Math.min(V.length - 1, Math.floor(Math.random() * Math.random() * V.length * 1.15 + (Math.random() < .5 ? 1 : 0)))]++; const s = V.reduce((a, v, i) => a + v * F0[i], 0), m = s / R; if(F0.filter(z => z === 0).length > 1 || !isInt(r6(m * 10)) || isInt(m)) continue; const plain = V.reduce((a, b) => a + b, 0) / V.length; if(Math.abs(plain - m) < .05) continue;
    return NUMQ({ cat:"sm-est", key:"mean", q:`${cap(wordN(g))} stickers make a full set. The table shows how many packets it took in ${R} goes of a simulation. What is the <b>mean</b> number of packets?`, pic:tabQ([["Packets", ...V], ["Goes", ...F0]]), calc:true, why:() => `Multiply each number of packets by its goes, and add: ${s} packets altogether. ${s} ÷ ${R} goes = ${vs(r6(m))}.` }, [Fn(r6(m), { al:"The mean number of packets" }, [[plain, "That is the mean of the top row. Some of those happened more often than others."], [s / V.length, `Divide by the number of goes, ${R}, not by the number of columns.`], [s, `That is the total. Share it between the ${R} goes.`], [R / V.length, "That is the mean of the bottom row."]])], "@0@ packets"); }
  return null;
}
/* the same table with a row for each number: for a long one */
const tabV = R => `<table class="tabQ2 v"><thead><tr>${R.map(r => `<th scope="col">${r[0]}</th>`).join("")}</tr></thead><tbody>${R[0].slice(1).map((_, i) => `<tr>${R.map(r => `<td>${r[i + 1]}</td>`).join("")}</tr>`).join("")}</tbody></table>`;
const tabQ = R => `<table class="tabQ2"><tbody>${R.map(r => `<tr>${r.map((c, i) => i ? `<td>${c}</td>` : `<th scope="row">${c}</th>`).join("")}</tr>`).join("")}</tbody></table>`;
/* ---------- 90% sure ---------- */
function smSure(level){
  const V = [4, 6, 8, 10, 12, 14, 16, 18], c = pick([[2, 21, 24, 19, 14, 9, 6, 5], [1, 18, 26, 20, 13, 13, 5, 4], [3, 25, 27, 20, 9, 8, 5, 3]]); let s = 0, n = 0; for(let i = 0; i < V.length; i++){ s += c[i]; if(s >= 90){ n = V[i]; break; } } let h = 0, md = 0; for(let i = 0; i < V.length; i++){ h += c[i]; if(h >= 50){ md = V[i]; break; } }
  return NUMQ({ cat:"sm-est", key:"sure", q:"A simulation collects a full set of four stickers 100 times. The table shows how many packets it took. How many packets do you need to be <b>at least 90% sure</b> of a full set? Give the bigger number in the row.", pic:tabV([["Packets needed", ...V.map((v, i) => i ? `${V[i - 1] + 1}–${v}` : v)], ["Goes", ...c]]), calc:false, why:() => { let a = 0; return `Add the goes from the top until you reach 90: ${NW(V.filter(v => v <= n).map((v, i) => { a += c[i]; return a; }).join(", "))}. That happens at ${n} packets.`; } }, [Fn(n, { al:"How many packets" }, [[md, "That is enough for about half of the goes."], [n - 2, "Nearly: that row doesn’t reach 90 yet."], [18, "That is enough for every one of the 100 goes. You can stop at 90."]])], "@0@ packets");
}
/* ---------- the share so far, on a graph ---------- */
function runG(P, o){
  const W = 470, H = 236, x0 = 58, y0 = 200, X = n => x0 + n / o.N * (W - x0 - 14), Y = v => y0 - (v - o.lo) / (o.hi - o.lo) * (y0 - 14); let s = "";
  for(let v = o.lo; v <= o.hi + 1e-9; v += o.st) s += `<line x1="${x0}" x2="${W - 14}" y1="${f1n(Y(v))}" y2="${f1n(Y(v))}" stroke="#dbe3ee" stroke-width="1.4"/>${txG(x0 - 9, Y(v) + 5, `${Math.round(v * 100)}%`, 15, COLF.mut, "end")}`;
  for(let k = 0; k <= 5; k++){ const n = o.N * k / 5; s += `<line x1="${f1n(X(n))}" x2="${f1n(X(n))}" y1="${y0}" y2="${y0 + 6}" stroke="${COLF.line}" stroke-width="2"/>${txG(X(n), y0 + 22, kN(n), 14, COLF.mut, k === 5 ? "end" : "middle")}`; }
  s += `<path d="M${x0} 10V${y0}H${W - 10}" fill="none" stroke="${COLF.line}" stroke-width="2.4"/>`; P.forEach((L, j) => { s += `<path d="${L.map(([n, v], i) => `${i ? "L" : "M"}${f1n(X(n))} ${f1n(Y(clamp(v, o.lo, o.hi)))}`).join("")}" fill="none" stroke="${[COLF.a, COLF.b][j]}" stroke-width="2.8" stroke-linejoin="round"/>`; });
  return svgQ(W, H + 6, s, "runP", "A graph of the share of yes goes so far, against the number of goes");
}
const runLine = (p, N, pts) => { const L = []; let k = 0, n = 0; const st = N / pts; for(let i = 1; i <= N; i++){ n++; if(Math.random() < p) k++; if(i <= 5 || i % Math.max(1, Math.round(st)) === 0 || i === N) L.push([n, k / n]); } return L; };
function smGraph(level){
  const p = pick([.3, .4, .6, .7]), N = 1000; let L = null; for(let i = 0; i < 200; i++){ const z = runLine(p, N, 90), e = z[z.length - 1][1], b = Math.max(...z.filter(q => q[0] <= 30).map(q => Math.abs(q[1] - p))); if(Math.abs(e - p) < .008 && b > .16 && z.filter(q => q[0] > 400).every(q => Math.abs(q[1] - p) < .035)){ L = z; break; } } if(!L) return null; const pk = L.filter(q => q[0] <= 60).reduce((a, q) => Math.abs(q[1] - p) > Math.abs(a - p) ? q[1] : a, p);
  return FORMQ({ cat:"sm-luck", key:"graph", q:`The graph shows the share of yes goes so far, as a simulation runs to ${kN(N)} goes.`, pic:runG([L], { N, lo:0, hi:1, st:.2 }), why:() => `The line settles near ${pc0(p)}. At the start each go changes the share a lot. After ${kN(N)} goes, one more go hardly moves it.` },
    [rowPick("Best estimate of the chance", [[`About ${pc0(p)}`], [`About ${pc0(Math.round(clamp(pk, .05, .95) * 20) / 20 === p ? 1 - p : Math.round(clamp(pk, .05, .95) * 20) / 20)}`, "That is from the first few goes, where luck matters most."], ["About 50%", "Read where the line settles."], [`About ${pc0(1 - p)}`, "Read where the line settles."]].slice(0, p === .5 ? 2 : 3)), rowPick("The line jumps about at the start because", [["each go is a big share of a few goes"], ["the chance changes as you go", "The chance is the same for every go."], ["the stand⁠-⁠in needs to warm up", "A stand⁠-⁠in has no memory, and no warm-up."]])]);
}
/* ---------- build the whole plan ---------- */
function smBuild(level){
  const Z = [[2, 3, 4, 3, "die"], [1, 6, 4, 1, "die"], [7, 10, 5, 4, "dig"], [3, 10, 3, 1, "dig"], [1, 2, 5, 4, "coin"], [2, 5, 4, 2, "dig"]], [a, d, g, nd, k] = pick(Z), c = styOf(a, d, a / d > .5 ? ["shot", "seed"] : ["cup"]), on = { die:6, dig:10, coin:2 }[k] * a / d, S = (kk, n) => kk === "coin" ? "a coin, and heads means yes" : kk === "die" ? `a die, and ${rangeW(1, n)} ${n === 1 ? "means" : "mean"} yes` : `digits 0 to 9, and ${rangeW(0, n - 1)} ${n === 1 ? "means" : "mean"} yes`, bad = k === "die" ? S("dig", Math.max(1, Math.round(a / d * 10) - 1)) : k === "dig" ? S("die", Math.max(1, Math.min(5, a > 5 ? 5 : a === 3 ? 3 : 2))) : S("die", 2), W = n => `at least ${wordN(n)} say${n === 1 ? "s" : ""} yes`;
  return FORMQ({ cat:"sm-plan", key:"build", q:`${c.s(a, d)} ${c.has(g)} You want the chance that <b>at least ${wordN(nd)} ${nd === 1 ? c.y : { "goes in":"go in", "grows":"grow", "has a star":"have a star" }[c.y]}</b>. Choose a plan.`, ...(["die", "dig", "coin"].includes(k) ? snQ({ tab:2, cx:{ "goes in":"shots", "grows":"seeds", "has a star":"cups" }[c.y], p:[a, d], g, nd, k:k === "dig" ? "digit" : k, keep:0, cl:[50, 20, 80] }, { after:true, land:"again" }) : {}), why:() => `The stand⁠-⁠in says yes ${a === 1 ? "once" : `${wordN(a)} times`} in every ${d}. One go is ${wordN(g)} ${c.its}. Say yes when ${W(nd)}.` },
    [rowPick("The stand⁠-⁠in", [[S(k, on)], [bad, `That isn’t ${chT(rat(a, d))}.`]].concat(k !== "coin" ? [["a coin, and heads means yes", `Heads is a half, not ${chT(rat(a, d))}.`]] : [["digits 0 to 9, and 0 to 5 mean yes", "That is six digits in ten."]])), rowPick("One go", [[`${wordN(g)} results`], ["one result", `The story has ${wordN(g)} ${c.its}.`], g === d ? ["1,000 results", "That is many goes."] : [`${wordN(d)} results`, `${cap(wordN(d))} comes from the chance. The story has ${wordN(g)} ${c.its}.`]]), rowPick("Say yes when", [[W(nd)], [nd === g ? "any one says yes" : `exactly ${wordN(nd)} say${nd === 1 ? "s" : ""} yes`, "At least means that many or more."], nd > 1 ? ["at least one says yes", `The question needs at least ${wordN(nd)}.`] : ["they all say yes", "Only one is needed."]])]);
}
/* ---------- what is wrong with the plan? ---------- */
const PLQ = {
  coin:["Zara scores 8 in every 10 shots. To find the chance that she scores two in a row, they flip a coin twice, and heads means a goal.", "The stand⁠-⁠in has the wrong chance", [["One go should be ten flips", "She has two shots, so two is right."], ["They should look for at least one head", "Two in a row means both."], ["Nothing is wrong", "A coin gives a goal half of the time. Zara scores more often than that."]], "8 in 10 isn’t a half. Use the digits 0 to 9, and let eight of them mean a goal."],
  cups:["One cup in every four has a star, and you buy three. To find the chance of at least one star, they spin a spinner with four equal parts <b>once</b>, and one part means a star.", "One go should be three spins", [["The stand⁠-⁠in has the wrong chance", "One part in four is right."], ["They should look for three stars", "At least one is what the question asks."], ["Nothing is wrong", "One spin is one cup. You buy three."]], "One go has to tell the whole story: three cups, so three spins."],
  few:["A quiz has five true or false questions, and you guess. To find the chance of at least four right, they flip five coins, and do that 5 times.", "There aren’t enough goes", [["The stand⁠-⁠in has the wrong chance", "A guess is right half of the time, the same as heads."], ["One go should be four coins", "There are five questions."], ["Nothing is wrong", "With 5 goes, the answer is nearly all luck."]], "5 goes leaves the answer to luck. Do hundreds."],
  back:["A raffle has 6 tickets, and 2 are yours. Three different tickets win. They roll a die three times: 1 and 2 are your tickets.", "The same ticket can win twice", [["The stand⁠-⁠in should be a coin", "Two tickets in six is two faces in six."], ["They should roll the die once", "Three tickets win."], ["Nothing is wrong", "A die can show 2 and then 2 again. A ticket that has won stays out."]], "When a number comes up again, roll again. Then the three winning tickets are all different."],
  exact:["Sam gets 7 serves in every 10 in. To find the chance that at least two of three are in, they take three digits, 0 to 6 mean in, and say yes when exactly two are in.", "They say yes to the wrong thing", [["The stand⁠-⁠in has the wrong chance", "Seven digits in ten is right."], ["One go should be ten digits", "There are three serves."], ["Nothing is wrong", "What about a go with all three in?"]], "At least two means two or three. A go with all three in should be a yes too."],
  dice:["A bag has counters numbered 2 to 12, one of each. To stand in for taking one counter, they roll two dice and add.", "The totals aren’t equally likely", [["Two dice can’t make 12", "6 and 6 does."], ["They should multiply", "Then you can’t get 7 or 11."], ["Nothing is wrong", "A total of 7 comes up six times as often as a total of 2."]], "Every counter has the same chance. The totals of two dice don’t."],
  seven:["Mia gets 7 shots in every 10 in. To find the chance of three in a row, they take three digits. The digits 1, 3, 5, 6, 7, 8 and 9 mean in.", "Nothing is wrong", [["It has to be the digits 0 to 6", "Any seven digits give 7 in 10."], ["One go should be ten digits", "She has three shots."], ["They should use odd digits only", "That is five digits, a half."]], "Seven of the ten digits mean in. It doesn’t matter which seven."],
  stop:["To see whether a coin is fair, Leo flips it until heads is in front, and then stops.", "He stops when it suits him", [["He should use a different coin", "This is the coin he wants to test."], ["He should stop when tails is in front", "That is the same trick, the other way."], ["Nothing is wrong", "He only stops at a moment when heads is winning."]], "Choose the number of flips before you start. Then you can’t pick the moment that looks best."]
};
const smWrong = level => { const k = pick({ sweet:["coin", "cups", "few"], mild:["coin", "cups", "few", "seven"], medium:["back", "exact", "dice", "seven", "cups"], spicy:["back", "exact", "dice", "stop"] }[level]), [q, a, L, w] = PLQ[k]; return CH({ cat:"sm-wrong", key:"wr" + k, q:`${q} What is wrong with the plan?`, ...snQ({ tab:5, id:k }, { after:true, land:"more" }), why:() => w }, [[a]].concat(shuffle(L.slice(0, -1)).concat([L[L.length - 1]])), 4); };
function smMore(level){
  return SORTQ({ cat:"sm-wrong", key:"more", q:"Which of these can be fixed by doing <b>more goes</b>?", nudge:"More goes get rid of luck.", why:() => "More goes make luck matter less. They can’t fix a stand⁠-⁠in with the wrong chance, or a go that tells the wrong story." }, shuffle([["Two runs of 20 goes gave different answers", "y"], ["The estimate jumps about", "y"], ["Luck gave 5 wins in a row at the start", "y"]]).slice(0, 2).concat(shuffle([["A coin stands in for a 70% chance", "n"], ["One go is one shot, but the story has three", "n"], ["“At least two” was counted as “exactly two”", "n"], ["The raffle ticket goes back in the box, but it shouldn’t", "n"]]).slice(0, 2)), [["y", "Yes"], ["n", "No"]]);
}
/* ---------- against the exact chance ---------- */
function smExact(level){
  const Z = lowL(level) ? [[1, 2, 2, "all"], [1, 2, 3, "all"], [1, 5, 2, "all"], [1, 2, 3, "any"], [3, 10, 2, "all"], [7, 10, 2, "all"]] : [[7, 10, 3, "all"], [3, 10, 3, "any"], [2, 5, 3, "any"], [9, 10, 3, "all"], [1, 5, 4, "any"], [3, 5, 3, "any"]], [a, d, g, w] = pick(Z), p = rat(a, d), c = styOf(a, d, ["shot", "seed", "cup"]), ex = w === "all" ? powQ(p, g) : nQ(powQ(nQ(p), g)), R = 1000, k = Math.round(R * ex.v + pick([-1, 1]) * rnd(4, 21)); if(k === R * ex.v) return null;
  return FORMQ({ cat:"sm-exact", key:"exact" + w, q:`${c.s(a, d)} ${c.has(g)} ${kN(R)} goes of a simulation say yes ${k} times to “${w === "all" ? c.all(g) : c.any}”.`, calc:!lowL(level), ...(g >= 2 && d === 10 ? snQ({ tab:2, cx:{ "goes in":"shots", "grows":"seeds", "has a star":"cups" }[c.y], p:[a, d], g, nd:w === "all" ? g : 1, k:"digit", keep:0, cl:[Math.round(ex.v * 100), 50, 90] }, { after:true, land:"exact" }) : {}), why:() => `The estimate is ${pc0(k / R)}. The exact chance is ${w === "all" ? xL(upTo(g).map(() => vs(p.v))) : `1 − ${xL(upTo(g).map(() => vs(nQ(p).v)))}`} = ${pcT(ex)}. The two are about ${(g => `${vs(g, 1)} percentage point${g === 1 ? "" : "s"}`)(rd(Math.abs(k / R - ex.v) * 100, 1))} apart, which is ordinary for ${kN(R)} goes.` },
    [rowCh("What the simulation estimates", rat(k, R), "p", [[rat(R - k, R), "Those are the goes that say no."]]), rowCh("The exact chance", ex, "p", [[p.v * g, "That adds the chances."], [w === "all" ? nQ(powQ(nQ(p), g)) : powQ(p, g), w === "all" ? "That is at least one." : "That is all of them."], [w === "all" ? nQ(ex) : powQ(nQ(p), g), "That is the opposite."], [p, `That is for one ${c.it}.`]]), rowPick("The two are different because", [["there is still a little luck in 1,000 goes"], ["the plan has a mistake", "They are close. A mistake usually shows as a big gap."], ["the exact chance is only a guess", "It is worked out, so it has no luck in it."]])]);
}
/* ---------- work backwards ---------- */
function smBack(level){
  const n = pick([3, 4, 6, 7, 8, 9, 2]), g = level === "spicy" && n <= 5 ? pick([2, 3]) : 2, any = half() && g === 2, p = rat(n, 10), ex = any ? nQ(powQ(nQ(p), g)) : powQ(p, g);
  return NUMQ({ cat:"sm-exact", key:"back" + any, q:`In a simulation, one go is ${wordN(g)} digits from 0 to 9. Some of the digits mean “yes”. After 10,000 goes, about ${pcT(ex)} have <b>${any ? "at least one yes" : `${wordN(g)} yeses`}</b>. How many of the ten digits mean “yes”?`, calc:true, why:() => any ? `No yes has a chance of ${pcT(nQ(ex))}. ${NW(`${vs(nQ(p).v)} × ${vs(nQ(p).v)}`)} = ${vs(nQ(ex).v)}, so ${10 - n} digits mean “no” and ${n} mean “yes”.` : `What number, times itself${g === 3 ? " and itself again" : ""}, is ${vs(ex.v)}? ${vs(p.v)}. So ${n} of the ten digits mean “yes”.` },
    [Fn(n, { al:"How many digits" }, [[r6(ex.v * 10), "That would be for one digit in each go."], [r6(ex.v * 10 / g), "Sharing undoes adding. The chances were multiplied."], [10 - n, any ? "That is how many mean “no”." : "That is how many don’t mean “yes”."]])], "@0@ digits");
}
/* ---------- when the second depends on the first ---------- */
function smDep(level){
  const [r, n] = pick([[3, 10], [4, 10], [2, 10], [3, 6]]), k = n === 6 ? "a die" : "the digits 0 to 9";
  return CH({ cat:"sm-plan", key:"dep", q:`A box has ${n} tickets, and ${wordN(r)} are yours. Two tickets are drawn, and the first <b>stays out</b>. You use ${k}, with one number for each ticket. How should one go work?`, ...(n === 10 ? snQ({ tab:2, cx:"raffle", p:[r, 10], g:3, nd:1, k:"digit", keep:1, cl:[50, 20, 80] }, { after:true, land:"again" }) : {}), why:() => "Each number is one ticket. The first ticket stays out, so its number can’t come up again. If it does, leave it out and go again." },
    [["Take two numbers. If the second is the same as the first, take another"], ["Take two numbers. The same number can come up twice", "Then one ticket could be drawn twice."], ["Take one number, and double it", "Two tickets are drawn, so you need two numbers."], [`Take two numbers. If the first is yours, the second can’t be`, "You can win with both tickets."]], 4);
}
const SMA = [
  ["A stand⁠-⁠in has to look like the real thing.", "n", "It only needs the same chances."], ["The estimate from a simulation is the exact chance.", "s", "It can happen by luck, but it is usually a little off."], ["If the plan is right, more goes make luck matter less.", "a", "Each go is a smaller share of the total."], ["More goes fix a stand⁠-⁠in with the wrong chance.", "n", "The answer settles on the wrong number."], ["Two people who run the same simulation get the same estimate.", "s", "It can happen, but luck usually makes them different."], ["Any seven of the digits 0 to 9 can stand in for 7 in 10.", "a", "The digits are equally likely."], ["One go of a simulation is one flip, roll or spin.", "s", "Only when the story has one thing in it."], ["A die can stand in for a chance of 1 in 5, if you roll again after a 6.", "a", "Then five numbers are equally likely."], ["A simulation of 10 goes gives a better estimate than one of 1,000 goes of the same plan.", "s", "It can be closer by luck, but you can’t count on it."], ["You need a computer to run a simulation.", "n", "A coin, a die or a bag will do."]
];
const smAsn = level => asnQ({ cat:"sm-mis", key:"asn", q:"Is each one always true, sometimes true or never true?", nudge:"Think of one plan where it is true, and one where it isn’t." }, SMA, 3);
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
     PLAN, RUN AND JUDGE A SIMULATION (tools/probability-a-quiz/ws/prs.js):
     the sections and their questions, and the pages to cut out and fill in.
     A stand⁠-⁠in has the same chance; one go tells the whole story once; the
     share of goes that say yes is the estimate; then ask if it is any good.
     ===================================================================== */
  const DGR = (L, ok, key, o) => { o = o || {}; return `<div class="dgG ind${o.cls ? " " + o.cls : ""}">${L.map((g, i) => `<span class="dgC${key && ok && ok(g, i) ? " yes" : ""}">${g.map(d => `<i>${o.two ? String(d).padStart(2, "0") : d}</i>`).join("")}</span>`).join("")}</div>`; };
  const WD = (lab, v, key) => key ? row(`<span class="wt">${lab}</span>`, `<b class="gK wdK">${v}</b>`) : PLINE(lab), PCTL = v => pc0(v);
  /* ---------- A: the same chance ---------- */
  const wSame = (level, i, o, used) => qzQ(used, { sweet:[smFit, smFits], mild:[smFit, smFits, smAgain], medium:[smAgain, smTwo, smFit], spicy:[smTwo, smAgain, smFit] }[level], level, "A");
  /* ---------- B: paint the stand⁠-⁠in ---------- */
  const HUN = (a, key) => { const c = 30, h = 24; let s = ""; for(let v = 0; v < 100; v++){ const x = 4 + (v % 10) * c, y = 4 + Math.floor(v / 10) * h, on = key && v < a; s += `<rect x="${x}" y="${y}" width="${c}" height="${h}" fill="${on ? KOK[1] : "#fff"}" stroke="#94a3b8" stroke-width="1.1"/>${txG(x + c / 2, y + 17, String(v).padStart(2, "0"), 14, on ? KOK[0] : COLF.ink)}`; } return svgQ(10 * c + 8, 10 * h + 8, s + `<rect x="4" y="4" width="${10 * c}" height="${10 * h}" fill="none" stroke="${COLF.line}" stroke-width="2.4"/>`, "hunP", "The numbers 00 to 99"); };
  function wPaint(level, i, o, used){
    const li = li_(level); if(li < 2) return qzQ(used, [smPaint], level, "B");
    const z = uq(used, () => { const a = li === 2 ? pick([35, 45, 15, 65, 72, 28, 84]) : pick([125, 375, 625, 8, 96, 62.5, 37.5, 12.5]); return li === 2 ? { a } : { a }; }, y => "B" + y.a), a = z.a, S = pick([["shots in", "goes in", nmI()], ["games", "wins", nmI()]]);
    if(li === 2){ const c = styOf(a, 100, ["shot", "seed", "cup"]); return DRQ("hu" + a, { ask:`${c.s(a, 100)} You take numbers from 00 to 99. Shade the ones that mean “${c.y}”.`, fig:() => picS(HUN(a, false), .235, 74), figKey:() => picS(HUN(a, true), .235, 74), steps:(L, key) => NBL("How many numbers?", a, key) + NBL("They go from 00 to", String(a - 1).padStart(2, "0"), key), why:`${a} of the 100 numbers, starting at 00. Any other ${a} numbers would do as well.` }); }
    const D0 = { 125:[1, 8, "12.5%"], 12.5:[1, 8, "12.5%"], 375:[3, 8, "37.5%"], 37.5:[3, 8, "37.5%"], 625:[5, 8, "62.5%"], 62.5:[5, 8, "62.5%"], 8:[2, 25, "8%"], 96:[24, 25, "96%"] }[a], [n, d, p] = D0;
    if(used.has("Bp" + p)) return wPaint(level, i + 1, o, used); used.add("Bp" + p); const k3 = d === 8 ? [`the digits 1 to ${n} mean yes, 9 and 0 are skipped`.replace("1 to 1 mean", "1 means").replace("the digits 1 means", "the digit 1 means"), `000 to ${String(n * 125 - 1).padStart(3, "0")} mean yes`] : [`00 to ${String(n * 4 - 1).padStart(2, "0")} mean yes`, `000 to ${String(n * 40 - 1).padStart(3, "0")} mean yes`];
    return DRQ("pp" + p, { full:true, ask:`The chance is <b>${p}</b>. Write two stand⁠-⁠ins for it that use random digits. ${d === 8 ? "One of them can take only one digit at a time." : ""}`, steps:(L, key) => (d === 8 ? WD("One digit at a time:", k3[0], key) + WD("Three digits at a time:", k3[1], key) : WD("Two digits at a time:", k3[0], key) + WD("Three digits at a time:", k3[1], key)) + QL("How do you know that both have the right chance?", d === 8 ? `${n} of the 8 digits, and ${n * 125} of the 1,000 numbers, are both ${p}` : `${n * 4} of the 100 numbers, and ${n * 40} of the 1,000 numbers, are both ${p}`, key), why:"Other answers can be right. Count the ones that mean yes, out of all the ones you use." });
  }
  /* ---------- C: write the plan ---------- */
  const PLN_ = [[
    { q:"A coin decides who starts, in each of 3 games. What is the chance that your team starts all three?", si:"a coin: heads means your team starts", go:"3 flips", yes:"all 3 are heads" },
    { q:"A quiz has 4 true or false questions, and you guess. What is the chance that at least 3 are right?", si:"a coin: heads means right", go:"4 flips", yes:"3 or 4 are heads" },
    { q:"1 in every 6 packs of cards has a gold star. You buy 2 packs. What is the chance that at least one has a gold star?", si:"a die: 6 means a gold star", go:"2 rolls", yes:"there is at least one 6" },
    { q:"About half of the babies born are girls. A family has 3 children. What is the chance that exactly 2 are girls?", si:"a coin: heads means a girl", go:"3 flips", yes:"exactly 2 are heads" }
  ], [
    { q:"It rains on 3 days in every 10. What is the chance that it rains on both days of a weekend, if one day doesn’t change the next?", si:"digits 0 to 9: 0, 1 and 2 mean rain", go:"2 digits", yes:"both are 0, 1 or 2" },
    { q:"Mia gets 8 serves in every 10 in. What is the chance that at least 4 of her next 5 are in?", si:"digits 0 to 9: 0 to 7 mean in", go:"5 digits", yes:"at least 4 are from 0 to 7" },
    { q:"2 in every 3 seeds grow. You plant 4. What is the chance that all of them grow?", si:"a die: 1 to 4 mean it grows", go:"4 rolls", yes:"all 4 are from 1 to 4" },
    { q:"Each question in a quiz has 4 choices, and you guess 3 questions. What is the chance that at least one is right?", si:"a spinner with 4 equal parts: one means right", go:"3 spins", yes:"at least one is right" }
  ], [
    { q:"Every packet has one of 6 stickers, all equally likely. How many packets does it take to get the full set?", si:"a die: each number is a sticker", go:"roll until all 6 numbers have come up", yes:"write down the number of rolls, then find the mean" },
    { q:"A class has 10 students in a draw, and 3 of them are friends. Two different students win. What is the chance that both are friends?", si:"digits 0 to 9: one for each student, and 0, 1 and 2 are the friends", go:"2 digits. If the second is the same as the first, take another", yes:"both are 0, 1 or 2" },
    { q:"A bus is late 35 days in every 100. What is the chance that it is late at least twice in 5 days?", si:"numbers 00 to 99: 00 to 34 mean late", go:"5 numbers", yes:"2 or more are from 00 to 34" },
    { q:"Two teams play until one has won 3 games. Each game is 50–50. What is the chance that they need all 5 games?", si:"a coin: heads means Team A wins", go:"flip until there are 3 heads or 3 tails", yes:"it took 5 flips" }
  ], [
    { q:"There are 25 people at a party. What is the chance that at least two of them share a birthday?", si:"numbers 001 to 365: one for each day, and skip the rest", go:"25 numbers", yes:"any number comes up twice" },
    { q:"A stall has one server, and serving takes 2 minutes. Each minute, a new customer comes with a chance of 40%. How long does the line get in an hour?", si:"digits 0 to 9: 0 to 3 mean that a customer comes", go:"60 digits, one for each minute, with a record of the line", yes:"write down the longest the line gets" },
    { q:"Ava gets 60% of shots in, and Leo gets 45%. They take turns, Ava first, and the first one in wins. What is the chance that Leo wins?", si:"numbers 00 to 99: 00 to 59 mean in for Ava, and 00 to 44 mean in for Leo", go:"take numbers in turn until one is in", yes:"the first one in is Leo’s" }
  ]];
  function wPlan(level, i, o, used){
    const li = li_(level); if(li === 0 && i % 2) return qzQ(used, [smPlan], level, "C", { full:true }); if(li && i % 3 === 2) return qzQ(used, li === 1 ? [smGo, smPlan] : [smDep, smBuild], level, "C", { full:true });
    const z = uq(used, () => pick(PLN_[li]), y => "C" + y.q.slice(0, 40));
    return DRQ("pl" + z.q.slice(0, 50), { full:true, ask:`${z.q} Write a plan for a simulation.`, steps:(L, key) => (L === 0 && !key ? `<div class="ind wt0">Choose from: a coin, a die, a spinner, or the digits 0 to 9.</div>` : "") + WD(L <= 1 ? "The stand⁠-⁠in, and what it means:" : "The stand⁠-⁠in:", cap(z.si), key) + WD("One go is:", cap(z.go), key) + WD(L <= 1 ? "Count the go when:" : "What you write down for each go:", cap(z.yes), key) + WD("How many goes, and why?", "As many as you can: hundreds, so that luck matters less", key), why:"Other plans can work. Check that the stand⁠-⁠in has the same chance, and that one go tells the whole story once." });
  }
  /* ---------- D: read the goes · E: run it ---------- */
  const TSTS = [[[2, "both", (n, g) => n === g], [2, "at least one", n => n >= 1]], [[3, "at least two", n => n >= 2], [3, "all three", (n, g) => n === g], [3, "exactly one", n => n === 1]], [[4, "at least three", n => n >= 3], [3, "exactly two", n => n === 2], [4, "at most one", n => n <= 1]], [[5, "at least four", n => n >= 4], [5, "exactly three", n => n === 3], [4, "exactly two", n => n === 2]]];
  const upD = a => upTo(a).join(", ").replace(/, (\d)$/, " and $1");
  function runOf2(li, nG, used, pre){ return uq(used, () => { const [g, w, f] = pick(TSTS[li]), a = pick(li === 0 ? [5, 6, 7, 4] : [3, 4, 6, 7, 8]), R = upTo(nG).map(() => rDig(g)), k = R.filter(r => f(r.filter(d => d < a).length, g)).length, p = upTo(g + 1).filter(n => f(n, g)).reduce((s, n) => s + binQ(g, n, rat(a, 10)).v, 0); return k >= 2 && k <= nG - 2 && p > .15 && p < .85 && Math.abs(k / nG - p) < .2 && (nG % 20 || k % 1 === 0) ? { g, w, f, a, R, k, p } : null; }, y => pre + y.g + y.w + y.a); }
  const shotW = (a, g) => `${nmI()} gets ${a} shots in every 10 in, and has ${wordN(g)} left. The digits ${upD(a)} mean “in”.`;
  function wRead(level, i, o, used){
    const li = li_(level), nG = [10, 10, 20, 20][li], { g, w, f, a, R, k } = runOf2(li, nG, used, "D"), ok = r => f(r.filter(d => d < a).length, g);
    return DRQ("rd" + R.map(r => r.join("")).join(), { full:li > 0, ask:`${shotW(a, g)} Here are ${nG} goes. Ring each go with <b>${w} in</b>.`, steps:(L, key) => DGR(R, ok, key) + NBL("Goes ringed:", k, key, `out of ${nG}`) + NBL("The estimate:", pc0(k / nG), key), why:`${k} of the ${nG} goes say yes.` });
  }
  function wRun(level, i, o, used){
    const li = li_(level), nG = 20, { g, w, f, a, R, k, p } = runOf2(Math.min(li, 2), nG, used, "E"), S = R.flat(), ok = r => f(r.filter(d => d < a).length, g), cum = upTo(4).map(j => R.slice(0, 5 * (j + 1)).filter(ok).length), Np = pick([200, 300, 500]);
    return DRQ("rn" + S.join(""), { full:true, ask:`${shotW(a, g)} Estimate the chance of <b>${w} in</b>. Cut this line of digits into goes of ${wordN(g)}, and put a tick under each go that says yes.`, steps:(L, key) => `<div class="dgL ind${key ? " cutL" : ""}" style="--g:${g}">${key ? R.map(r => `<span class="dgS${ok(r) ? " yes" : ""}">${r.map(d => `<i>${d}</i>`).join("")}</span>`).join("") : S.map(d => `<i>${d}</i>`).join("")}</div>` + TQF(["After this many goes"].concat([5, 10, 15, 20].map(v => n_(v))), [["Yes so far"].concat(cum.map(v => ({ a:n_(v) }))), ["Share of yes"].concat(cum.map((v, j) => ({ a:pc0(v / (5 * (j + 1))) })))], key, "even") + NBL(`In ${Np} goes, about how many would you expect to say yes?`, `about ${vs(Math.round(k / nG * Np))}`, key) + (L >= 2 ? QL("Would you trust this estimate? Why?", "Not much: with only 20 goes, luck still matters a lot", key) : ""), why:li >= 2 ? `The exact chance is about ${pc0(p)}.` : "" });
  }
  /* ---------- F: the share so far ---------- */
  function shG(P, o){ o = o || {}; const W = 520, H = 210, x0 = 58, y0 = 12, w = W - x0 - 14, h = H - y0 - 40, N = P[P.length - 1][0], X = n => x0 + w * n / N, Y = v => y0 + h * (1 - v); let s = ""; for(let v = 0; v <= 10; v++) s += `<line x1="${x0}" x2="${x0 + w}" y1="${f1n(Y(v / 10))}" y2="${f1n(Y(v / 10))}" stroke="${v % 5 ? "#dbe2ea" : "#b6c2d0"}" stroke-width="1.2"/>${v % 2 ? "" : txG(x0 - 7, Y(v / 10) + 5, v * 10 + "%", 14, COLF.mut, "end")}`; P.forEach(([n]) => { s += `<line x1="${f1n(X(n))}" x2="${f1n(X(n))}" y1="${y0}" y2="${y0 + h}" stroke="#dbe2ea" stroke-width="1.2"/>${txG(X(n), y0 + h + 18, n, 14, COLF.mut)}`; });
    s += `<path d="M${x0} ${y0}V${y0 + h}H${x0 + w}" fill="none" stroke="${COLF.line}" stroke-width="2.2"/>` + txG(x0 + w / 2, H - 4, "goes", 14, COLF.mut, "middle", "ui"); if(o.key) s += `<polyline points="${P.map(([n, k]) => `${f1n(X(n))},${f1n(Y(k / n))}`).join(" ")}" fill="none" stroke="${COLF.ok}" stroke-width="2.6"/>` + P.map(([n, k]) => `<circle cx="${f1n(X(n))}" cy="${f1n(Y(k / n))}" r="5" fill="${COLF.ok}"/>`).join("") + (o.ln == null ? "" : `<line x1="${x0}" x2="${x0 + w}" y1="${f1n(Y(o.ln))}" y2="${f1n(Y(o.ln))}" stroke="${KS[1][0]}" stroke-width="2.2" stroke-dasharray="8 5"/>`); return svgQ(W, H, s, "shP", "A grid for the share of yes goes so far"); }
  function wShare(level, i, o, used){
    const li = li_(level), Ns = [[10, 20, 30, 40, 50], [10, 20, 40, 60, 80, 100], [20, 40, 60, 80, 100, 150, 200], [10, 25, 50, 100, 150, 200, 250]][li], CX = ["A drawing pin is dropped again and again. The table counts how often it lands point up.", "A bread roll is dropped again and again. The table counts how often it lands top side down.", "A paper cup is tossed again and again. The table counts how often it lands on its side.", "A simulation of two shots runs again and again. The table counts how often both go in.", "A simulation of three sets of traffic lights runs again and again. The table counts how often at least one is red."], c = pick(CX.filter(t => !used.has("F" + t)).length ? CX.filter(t => !used.has("F" + t)) : CX), z = uq(used, () => { const p = pick([.3, .4, .6, .7, .2, .55, .35]); let k = 0, n0 = 0; const P = Ns.map(n => { for(; n0 < n; n0++) if(Math.random() < p) k++; return [n, k]; }), e = k / n0; return Math.abs(e - p) < .05 && Math.abs(P[0][1] / P[0][0] - e) > .08 && P.every(([n, k0]) => isInt(r6(k0 / n * 1000)) || li > 0) ? { P, e } : null; }, y => "F" + y.P.map(q => q[1])), { P, e } = z, two = li === 3, fg = key => `<div class="shR">${TQF(["Goes", "Yes so far", "Share so far"], P.map(([n, k], j) => [n_(n), n_(k), j || li ? { a:pc0(k / n) } : n_(pc0(k / n))]), key, "shT")}${picS(shG(P, { key }), .225, 116)}</div>`; used.add("F" + c);
    return DRQ("sf" + P.map(q => q[1]).join(), { full:true, ask:`${c} Work out the share so far, then plot it.`, fig:() => fg(false), figKey:() => fg(true), cc:"wsSh", steps:(L, key) => NBL("Best estimate of the chance:", pc0(e), key) + (two ? QL("A friend stops after the first 10 goes. What would they say, and why is it a problem?", `${pc0(P[0][1] / P[0][0])}: with so few goes, one more yes changes the share a lot`, key) : QL("Where does the line jump about the most? Why?", "At the start: each go is a big share of a few goes", key)), why:"Use all the goes for the estimate, not the first few." });
  }
  /* ---------- G to J: estimate · luck or mistake · what is wrong · against the exact chance ---------- */
  const wEst = (level, i, o, used) => qzQ(used, { sweet:[smEst, smPred], mild:[smPred, smEst, smMean], medium:[smPool, smMean, smPred], spicy:[smSure, smMean, smPool] }[level], level, "G");
  const wLuck = (level, i, o, used) => qzQ(used, { sweet:[smLuckQ, smTrust], mild:[smTrust, smLuckQ, smMore], medium:[smMore, smLuckQ, smGraph], spicy:[smGraph, smLuckQ, smMore] }[level], level, "H", { full:true });
  const wWrg = (level, i, o, used) => qzQ(used, [smWrong], level, "I", { full:true });
  const wExact = (level, i, o, used) => qzQ(used, lowL(level) ? [smExact] : [smExact, smBack], level, "J", { full:true });
  /* ---------- K: how many does it take? ---------- */
  function wSet(level, i, o, used){
    const li = li_(level), m = [3, 4, 5, 6][li], nR = [5, 5, 6, 6][li], cols = [18, 18, 24, 30][li], who = [d => Math.ceil(d / 2), d => d <= 4 ? d : 0, d => d <= 5 ? d : 0, d => d][li], z = uq(used, () => { const R = upTo(nR).map(() => { const L = [], S = new Set(); while(S.size < m && L.length < 60){ const d = rnd(1, 6); L.push(d); if(who(d)) S.add(who(d)); } const n = L.length; while(L.length < cols) L.push(rnd(1, 6)); return { L, n, c:L.slice(0, n).filter(d => who(d)).length }; }); return R.every(r => r.n <= cols - 1) && isInt(r6(R.reduce((a, r) => a + r.c, 0) / nR * 10)) ? R : null; }, y => "K" + y.map(r => r.L.join("")).join()), T = z.reduce((a, r) => a + r.c, 0);
    const rule = [`Every packet has one of three stickers, A, B or C. Roll a die: 1 and 2 mean A, 3 and 4 mean B, and 5 and 6 mean C.`, `Every packet has one of four stickers. Roll a die: 1 to 4 are the stickers. Cross out every 5 and 6: they don’t count as packets.`, `Every packet has one of five stickers. Roll a die: 1 to 5 are the stickers. Cross out every 6: it doesn’t count as a packet.`, `Every packet has one of six stickers. Roll a die: each number is a sticker.`][li];
    return DRQ("st" + z.map(r => r.L.join("")).join(), { full:true, ask:`${rule} Each line is one go. Ring the roll that finishes the set, and count the packets up to it.`, steps:(L, key) => `<div class="stR ind">${z.map((r, j) => `<div class="stL"><span class="stG">Go ${j + 1}</span><span class="stD">${r.L.map((d, q) => `<i class="${key && q === r.n - 1 ? "fin" : ""}${key && !who(d) && q < r.n ? " skp" : ""}">${d}</i>`).join("")}</span><span class="stN">${key ? gK(r.c) : BX("n1")}</span></div>`).join("")}</div>` + NBL("Mean number of packets:", `${T} ÷ ${nR} = ${vs(T / nR, 1)}`, key) + QL("Would you buy exactly that many packets? Why?", "Not if you want to be sure: some of the goes needed more than the mean", key), why:"" });
  }
  /* ---------- L: always, sometimes, never ---------- */
  const wAsn = (level, i, o, used) => qzR(used, [smAsn], lwL(level), "L", { full:true });
  /* ---------- M: spinners to cut out · N: random digits · O: a recording sheet ---------- */
  function wCut(level, i, o, used){
    if(used.has("M")) return null; used.add("M"); const S = [2, 3, 4, 5, 6, 8, 10], one = (n, x, y, r) => { let s = `<circle cx="${x}" cy="${y}" r="${r}" fill="#fff" stroke="${COLF.ink}" stroke-width="2.4"/>`; for(let k = 0; k < n; k++){ const a = (k / n * 2 - .5) * Math.PI; s += `<line x1="${x}" y1="${y}" x2="${f1n(x + r * Math.cos(a))}" y2="${f1n(y + r * Math.sin(a))}" stroke="${COLF.ink}" stroke-width="1.8"/>`; } return s + `<circle cx="${x}" cy="${y}" r="4.5" fill="${COLF.ink}"/>` + txG(x, y + r + 24, `${n} equal parts`, 16, COLF.ink, "middle", "ui"); };
    const pic = () => { const r = 112, W = 880; let s = ""; S.concat([12]).forEach((n, j) => { s += one(n, 130 + (j % 3) * 310, 124 + Math.floor(j / 3) * 268, r); }); s += `<g transform="translate(750 660)"><rect x="-110" y="-112" width="220" height="224" rx="10" fill="#fff" stroke="#94a3b8" stroke-width="1.8" stroke-dasharray="7 5"/>${["To use one:", "Shade the parts that", "mean yes. Stand a", "pencil on the dot,", "inside a paper clip.", "Flick the clip."].map((t, j) => txG(0, -72 + j * 30, t, 17, COLF.ink, "middle", "ui")).join("")}</g>`; return svgQ(W, 800, s, "cutP", "Eight spinners with 2, 3, 4, 5, 6, 8, 10 and 12 equal parts"); };
    return DRQ("cut", { full:true, cc:"wsStr", ask:"Spinners to use as stand⁠-⁠ins. Choose one with the right number of parts for your chance.", fig:() => picS(pic(), .2, 176), steps:(L, key) => QL("Which spinners can stand in for a chance of 1 in 4? How many parts would you shade on each one?", "4 parts: shade 1. 8 parts: shade 2. 12 parts: shade 3", key) + QL("Which ones can’t you use for 2 in 5?", "2, 3, 4, 6, 8 and 12 parts: only 5 parts (shade 2) and 10 parts (shade 4) work", key), why:"" });
  }
  function wDig(level, i, o, used){
    if(used.has("N")) return null; used.add("N"); return DRQ("dig", { full:true, cc:"wsStr", ask:"Random digits, in groups of five. Start anywhere, choose a direction, and don’t look first.", steps:(L, key) => { const D = once({ anMemo:used.D0 || (used.D0 = {}) }, "d", () => upTo(24).map(() => upTo(10).map(() => rDig(5).join("")))); return `<table class="rdT ind">${D.map((r, j) => `<tr><th>${j + 1}</th>${r.map(g => `<td>${g}</td>`).join("")}</tr>`).join("")}</table>`; }, why:"" });
  }
  function wRec(level, i, o, used){
    if(used.has("O")) return null; used.add("O"); return DRQ("rec", { full:true, cc:"wsStr", ask:"A record of your simulation. Use it for any question on these pages, or for one of your own.", steps:(L, key) => key ? row(`<b class="gK wdK">Answers will be different. Check that the stand⁠-⁠in has the same chance, that one go tells the whole story once, that the estimate uses all 40 goes, and that the last answer says how luck comes into it.</b>`) : `<div class="p2L">${["The question", "The stand⁠-⁠in, and what it means", "One go is", "Count the go when"].map(t => PLINE(t + ":")).join("")}</div><div class="prfH ind">Predict first: what percentage of the goes do you think will say yes?</div>${wls(1)}<div class="prfH ind">40 goes: ✓ for yes, ✗ for no</div><table class="recT ind">${upTo(4).map(r => `<tr>${upTo(10).map(k => `<td><span>${r * 10 + k + 1}</span></td>`).join("")}</tr>`).join("")}</table>` + TQF(["After this many goes", "10", "20", "30", "40"], [["Yes so far"].concat(upTo(4).map(() => ({ a:"" }))), ["Share so far"].concat(upTo(4).map(() => ({ a:"" })))], false, "even") + `<div class="p2L">${["Estimate of the chance", "Whole class together", "In 200 goes, expect", "Exact chance, if you can"].map(t => PLINE(t + ":")).join("")}</div>` + `<div class="prfH ind">How good is the estimate? What would make it better?</div>` + wls(2), why:"" });
  }

  /* ---------- the page ---------- */
  const TYPES = [
    T_("A", "#1d4ed8", "#eff6ff", 2, "The same chance", "Coins, dice, spinners and digits: which one can stand in?", "7 in 10: the digits 0 to 6", "Does it come up just as often?", SAFE(wSame), { max:16 }),
    T_("B", "#15803d", "#f0fdf4", 2, "Paint the stand⁠-⁠in", "Ring or shade what means yes. Two digits at Medium.", "35 in 100: shade 00 to 34", "How many of them mean yes?", SAFE(wPaint), { max:10 }),
    T_("C", "#6d28d9", "#faf5ff", 1, "Write the plan", "The stand⁠-⁠in, one go, and what counts.", "five questions: five flips is one go", "One go tells the whole story once.", SAFE(wPlan), { max:6 }),
    T_("D", "#0369a1", "#f0f9ff", 2, "Read the goes", "Random digits, already in goes. Ring the ones that say yes.", "0 to 6 mean in: 3 8 1 is two in", "Yes or no, for each go.", SAFE(wRead), { max:10 }),
    T_("E", "#c2410c", "#fff7ed", 1, "Run it", "A line of digits to cut into goes, with a table and a prediction.", "9 yes in 20 goes: about 45%", "Cut it into goes first.", SAFE(wRun), { max:6 }),
    T_("F", "#0f766e", "#f0fdfa", 1, "The share so far", "Work it out, plot it, and watch it settle.", "4 of 10, 9 of 20, 21 of 50", "It jumps about, then it settles.", SAFE(wShare), { max:5 }),
    T_("G", "#be185d", "#fdf2f8", 2, "Estimate and predict", "From goes to a chance, and from a chance to a crowd.", "68 of 200 is 34%", "Use every go you have.", SAFE(wEst), { max:16 }),
    T_("H", "#a21caf", "#fdf4ff", 1, "Luck, or a mistake?", "Two answers are different. Is something wrong?", "44% and 52% from 50 goes: luck", "What would more goes fix?", SAFE(wLuck), { max:8 }),
    T_("I", "#dc2626", "#fef2f2", 1, "What is wrong with the plan?", "Somebody’s plan to put right.", "“Flip a coin for a shot that goes in 8 times in 10”", "The stand⁠-⁠in, the go, or the count?", SAFE(wWrg), { max:4 }),
    T_("J", "#4338ca", "#eef2ff", 1, "Against the exact chance", "When you can work it out, how close was it?", "49 of 100, and 0.7 × 0.7 = 0.49", "Close, or too far away?", SAFE(wExact), { max:8 }),
    T_("K", "#b45309", "#fffbeb", 1, "How many does it take?", "Collect a full set, one roll at a time, and find the mean.", "A, C, A, B: 4 packets", "Stop when the set is full.", SAFE(wSet), { max:4 }),
    T_("L", "#1e40af", "#eff6ff", 1, "Always, sometimes or never?", "Statements about simulations to test.", "“More goes fix a mistake in the plan”", "Can you find one that breaks it?", SAFE(wAsn), { max:3 }),
    T_("M", "#334155", "#f8fafc", 1, "Spinners to cut out", "Eight blank spinners, from 2 to 12 equal parts.", "a pencil and a paper clip", "Scissors.", SAFE(wCut), { max:1, off:true, tag:"scissors", tagCls:"extra" }),
    T_("N", "#475569", "#f8fafc", 1, "A page of random digits", "1,200 digits, new each time.", "38104 77259 …", "For any of your plans.", SAFE(wDig), { max:1, off:true, tag:"page", tagCls:"extra" }),
    T_("O", "#0e7490", "#ecfeff", 1, "A recording sheet", "Plan, predict, 40 goes, the share so far, and how good it is.", "for a question of your own", "Predict first.", SAFE(wRec), { max:1, off:true, tag:"page", tagCls:"extra" })
  ];
  TYPES.forEach(z => { const h = z.head(), x = z.ex(); z.ex = () => `<span>${FRZ(x)}</span>`; z.head = () => FRZ(h); z.desc = FRZ(z.desc); });
  function example(o){
    OPTS = o; if(!"ABCDEFGHIJL".split("").some(onT)) return "";
    return exS("", "Ava gets 7 shots in every 10 in. What is the chance that both of her last two go in?", [["Stand-in", "digits 0 to 9", "0 to 6 mean in: 7 of the 10 digits"], ["One go", "two digits", "she has two shots"], ["Run it", "3 8, 1 5, 9 9, 0 6, 2 7", "yes when both are 0 to 6: 1 5 and 0 6"], ["Estimate", "in 200 goes, 102 say yes: 51%", "the exact chance is 0.7 × 0.7 = 49%"]]);
  }
  startPage({ title:"Plan, Run and Judge a Simulation", paper:"Plan, Run and Judge a Simulation", code:() => "Stage 5 · MA5\u2011PRO\u2011C\u201101",
    types:TYPES, levels:LV_(["two in a go, and a coin, a die or ten digits", "three in a go, and at least or exactly", "two-digit numbers, and more to decide", "your own rules, and explain"]), example,
    yourTurn:turnOn([["AB", "Write three different stand⁠-⁠ins for a chance of 1 in 2."], ["C", "Think of something at school you could simulate. What is one go?"], ["DE", "Do ten more goes with digits of your own. Does the estimate change?"], ["F", "Sketch how the line would look after 1,000 goes. Why?"], ["GH", "Write two results from the same plan that are different only because of luck."], ["IJ", "Write a plan with one mistake in it for a friend to find."], ["K", "Without a simulation, guess how many packets it takes for a set of ten. How could you check?"]], ["What does a simulation tell you that one try doesn’t?", "Write a question like one of these for a friend, and its answer."]),
    api:{} });
