  /* =====================================================================
     MOVES AND SYMMETRY: THE WORKSHEET'S BANK (built file: do not edit)
     Written by tools/linear-path-quiz/build.py: the teaching tools' engines, cut from their tool-shell sources and
     wrapped; the quizzes' question makers; then the linear family's ws/common.js, ws/pcom.js and ws/mas.js.
     Change a tool's maths or these files, then re-run build.py and tools/worksheet-frame/rebuild.py . moves-and-symmetry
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
ENG.sf = (function(HOOK){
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


  /* ================= relate/moves.js: slides, flips and turns of points and shapes (shared by the Linear and Non-linear series) =================
     After util.js and bits.js. (Whole graphs, y = kf(a(x − b)) + c, are in graphmove.js.)
       a move      SL(4, -3) slide 4 right and 3 down · FL("x") flip in the x‑axis, FL("y", 2) in the upright line x = 2 · TN(90) turn 90° anticlockwise about the origin, TN(-90, [2, 1]) clockwise about (2, 1)
       moAt(m, p)  where p lands, exact · moPart(m, p, t) where it is on the way (t from 0 to 1): a slide goes across, then up or down; a flip turns over towards you; a turn goes round · moInv(m) the move that undoes it
       MAT(m)      any chain of moves as one: thenM(A, B) does A, then B · mAt(M, p) · moOf(M) the single move it is (a slide, a flip in a level or upright line, a turn through 90°, 180° or 270°), or null · turnsOver(M) back to front?
       words       wayW([4, -3]) "4 right and 3 down" · pathW([5, 2]) "right 5, up 2" · turnW(90) "90° anticlockwise" · turnO(90) the same turn named the other way, "270° clockwise" · moSay(m) "slide 4 right and 3 down"
       rules       moRule(m) as HTML, (x, y) → (x + 4, y − 3), for a slide, or a flip or a turn about the axes and the origin
       pieces      joinP(A, B) the outline of two pieces pushed together along an edge: { P } or { over } they overlap, { gap } they don't meet along an edge · nameP(P) its name (needs shapes.js)
       symmetry    symOf(P) for a polygon → { n how many times it fits in a full turn, L:[{ p, a }] its lines of symmetry (a point on each, and its angle in degrees), c its centre } */
  const SL = (a, b) => ({ t:"s", v:[a, b] }), FL = (ax, k) => ({ t:"f", ax, k:k || 0 }), TN = (d, c) => ({ t:"r", d, c:c || [0, 0] });
  const z0 = v => { const r = r6(v); return r === 0 ? 0 : r; }, COS4 = d => [1, 0, -1, 0][(((d / 90) % 4) + 4) % 4], SIN4 = d => [0, 1, 0, -1][(((d / 90) % 4) + 4) % 4];
  function moAt(m, p){
    if(m.t === "s") return [z0(p[0] + m.v[0]), z0(p[1] + m.v[1])];
    if(m.t === "f") return m.ax === "x" ? [z0(p[0]), z0(2 * m.k - p[1])] : [z0(2 * m.k - p[0]), z0(p[1])];
    const dx = p[0] - m.c[0], dy = p[1] - m.c[1], q = m.d % 90 === 0, c = q ? COS4(m.d) : Math.cos(m.d * Math.PI / 180), s = q ? SIN4(m.d) : Math.sin(m.d * Math.PI / 180);
    return [z0(m.c[0] + dx * c - dy * s), z0(m.c[1] + dx * s + dy * c)];
  }
  /* on the way. The sheet that turns over comes up towards you, so the near half looks a little bigger */
  function moPart(m, p, t){
    if(t <= 0) return p.slice(); if(t >= 1) return moAt(m, p);
    if(m.t === "s"){ const [a, b] = m.v, both = a && b, x = both ? ease(seg(t, 0, .5)) : ease(t), y = both ? ease(seg(t, .5, 1)) : ease(t); return [p[0] + a * x, p[1] + b * y]; }
    if(m.t === "f"){
      const w = Math.PI * ease(t), i = m.ax === "x" ? 1 : 0, d = p[i] - m.k, z = d * Math.sin(w), f = 26 / (26 - z), o = m.o || 0; const r = [0, 0]; r[i] = m.k + d * Math.cos(w) * f; r[1 - i] = o + (p[1 - i] - o) * f; return r;
    }
    return moAt({ t:"r", d:m.d * ease(t) + 1e-7, c:m.c }, p);
  }
  const moInv = m => m.t === "s" ? SL(-m.v[0], -m.v[1]) : m.t === "f" ? m : TN(-m.d, m.c);
  /* as a table of numbers: x′ = ax + by + e, y′ = cx + dy + f */
  function MAT(m){ const O = moAt(m, [0, 0]), X = moAt(m, [1, 0]), Y = moAt(m, [0, 1]); return { a:z0(X[0] - O[0]), b:z0(Y[0] - O[0]), c:z0(X[1] - O[1]), d:z0(Y[1] - O[1]), e:O[0], f:O[1] }; }
  const IDM = { a:1, b:0, c:0, d:1, e:0, f:0 }, mAt = (M, p) => [z0(M.a * p[0] + M.b * p[1] + M.e), z0(M.c * p[0] + M.d * p[1] + M.f)];
  const thenM = (A, B) => ({ a:z0(B.a * A.a + B.b * A.c), b:z0(B.a * A.b + B.b * A.d), c:z0(B.c * A.a + B.d * A.c), d:z0(B.c * A.b + B.d * A.d), e:z0(B.a * A.e + B.b * A.f + B.e), f:z0(B.c * A.e + B.d * A.f + B.f) });
  const sameM = (A, B) => ["a", "b", "c", "d", "e", "f"].every(k => Math.abs(A[k] - B[k]) < 1e-6), turnsOver = M => M.a * M.d - M.b * M.c < 0;
  function moOf(M){
    const { a, b, c, d, e, f } = M;
    if(turnsOver(M)){ if(a === 1 && d === -1 && !b && !c) return e ? null : FL("x", f / 2); if(a === -1 && d === 1 && !b && !c) return f ? null : FL("y", e / 2); return null; }
    if(a === 1 && d === 1) return SL(e, f);
    const deg = a === -1 ? 180 : c === 1 ? 90 : -90, C = COS4(deg), Z = SIN4(deg), k = 2 - 2 * C;   // the point that stays where it is
    return TN(deg, [z0((e * (1 - C) - f * Z) / k), z0((e * Z + f * (1 - C)) / k)]);
  }
  const wayW = v => { const L = []; if(v[0]) L.push(`${vs(Math.abs(v[0]))}\u00a0${v[0] > 0 ? "right" : "left"}`); if(v[1]) L.push(`${vs(Math.abs(v[1]))}\u00a0${v[1] > 0 ? "up" : "down"}`); return L.join(" and ") || "nowhere"; };
  const pathW = v => { const L = []; if(v[0]) L.push(`${v[0] > 0 ? "right" : "left"}\u00a0${vs(Math.abs(v[0]))}`); if(v[1]) L.push(`${v[1] > 0 ? "up" : "down"}\u00a0${vs(Math.abs(v[1]))}`); return L.join(", ") || "nowhere"; };
  /* the path after a turn, in the order it is walked: right 5, up 2 becomes up 5, left 2 */
  const pathT = (v, d) => { const A = moAt(TN(d), [v[0], 0]), B = moAt(TN(d), [0, v[1]]); return [A, B].filter(p => p[0] || p[1]).map(pathW).join(", "); };
  const turnW = d => `${vs(Math.abs(d))}°${Math.abs(d) % 360 === 180 || Math.abs(d) % 360 === 0 ? "" : d > 0 ? " anticlockwise" : " clockwise"}`;
  const turnO = d => { const a = Math.abs(d) % 360, o = 360 - a; return a === 180 ? "180° either way" : `${vs(o)}° ${d > 0 ? "clockwise" : "anticlockwise"}`; };
  const axN = m => m.k ? (m.ax === "x" ? `the line y\u00a0=\u00a0${vs(m.k)}` : `the line x\u00a0=\u00a0${vs(m.k)}`) : `the ${m.ax}‑axis`, cenN = c => c[0] || c[1] ? PT(c) : "the origin";
  const moSay = m => m.t === "s" ? `slide ${wayW(m.v)}` : m.t === "f" ? `flip in ${axN(m)}` : `turn ${turnW(m.d)} about ${cenN(m.c)}`;
  const xyI = (s, v) => `${s < 0 ? MINUS : ""}${LV(v)}`, addI = (v, n) => n ? `${LV(v)} ${n < 0 ? MINUS : "+"} ${vs(Math.abs(n))}` : LV(v), arrR = `<span class="arR">\u2192</span>`, pairI = (a, b) => `<span class="nw">(${a},\u00a0${b})</span>`;
  function moRule(m, one){
    let r; if(m.t === "s") r = pairI(addI("x", m.v[0]), addI("y", m.v[1])); else if(m.t === "f") r = m.ax === "x" ? pairI(LV("x"), xyI(-1, "y")) : pairI(xyI(-1, "x"), LV("y"));
    else { const c = COS4(m.d), s = SIN4(m.d); r = c ? pairI(xyI(c, "x"), xyI(c, "y")) : pairI(xyI(-s, "y"), xyI(s, "x")); }
    return one ? r : `<span class="nw eqn">${pairI(LV("x"), LV("y"))} ${arrR} ${r}</span>`;
  }

  /* ---------------- symmetry of a polygon ---------------- */
  const reflA = (p, L) => { const w = 2 * L.a * Math.PI / 180, dx = p[0] - L.p[0], dy = p[1] - L.p[1]; return [L.p[0] + dx * Math.cos(w) + dy * Math.sin(w), L.p[1] + dx * Math.sin(w) - dy * Math.cos(w)]; };
  const rotA = (p, c, deg) => { const w = deg * Math.PI / 180, dx = p[0] - c[0], dy = p[1] - c[1]; return [c[0] + dx * Math.cos(w) - dy * Math.sin(w), c[1] + dx * Math.sin(w) + dy * Math.cos(w)]; };
  /* does this list of corners make the same shape: the same corners joined in the same order, either way round */
  function sameP(P, Q, tol){ const n = P.length, e = tol || 1e-4, near = (a, b) => dist(a, b) < e; if(Q.length !== n) return false; for(let s = 0; s < n; s++){ if(!near(P[0], Q[s])) continue; if(P.every((p, i) => near(p, Q[(s + i) % n])) || P.every((p, i) => near(p, Q[(s - i + 2 * n) % n]))) return true; } return false; }
  function symOf(P){
    const c = [P.reduce((a, p) => a + p[0], 0) / P.length, P.reduce((a, p) => a + p[1], 0) / P.length]; let n = 1; for(let k = P.length; k > 1; k--) if(P.length % k === 0 && sameP(P, P.map(p => rotA(p, c, 360 / k)))){ n = k; break; }
    const A = []; P.forEach((p, i) => { [p, lerp2(p, P[(i + 1) % P.length], .5)].forEach(q => { if(dist(q, c) < 1e-6) return; const a = r6(((Math.atan2(q[1] - c[1], q[0] - c[0]) * 180 / Math.PI) % 180 + 180) % 180); if(!A.some(b => Math.abs(b - a) < 1e-4 || Math.abs(Math.abs(b - a) - 180) < 1e-4)) A.push(a); }); });
    return { n, c, L:A.filter(a => sameP(P, P.map(p => reflA(p, { p:c, a })))).sort((a, b) => a - b).map(a => ({ p:c, a })) };
  }

  /* ---------------- two pieces pushed together ---------------- */
  const areaP = P => P.reduce((a, p, i) => { const q = P[(i + 1) % P.length]; return a + p[0] * q[1] - q[0] * p[1]; }, 0) / 2, ccw = P => areaP(P) < 0 ? P.slice().reverse() : P;
  const insideP = (P, x, y) => { let c = false; P.forEach((a, i) => { const b = P[(i + P.length - 1) % P.length]; if((a[1] > y) !== (b[1] > y) && x < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]) c = !c; }); return c; };
  function joinP(A, B){
    A = ccw(A); B = ccw(B); const e = 1e-6, near = (p, q) => dist(p, q) < 1e-4, X = P => P.map(p => p[0]), Y = P => P.map(p => p[1]);
    const x0 = Math.max(Math.min(...X(A)), Math.min(...X(B))), x1 = Math.min(Math.max(...X(A)), Math.max(...X(B))), y0 = Math.max(Math.min(...Y(A)), Math.min(...Y(B))), y1 = Math.min(Math.max(...Y(A)), Math.max(...Y(B)));
    let n = 0; for(let i = 0; i < 26; i++) for(let j = 0; j < 26; j++){ const x = x0 + (x1 - x0) * (i + .53) / 26, y = y0 + (y1 - y0) * (j + .47) / 26; if(x1 - x0 > e && y1 - y0 > e && insideP(A, x, y) && insideP(B, x, y)) n++; } if(n > 2) return { over:true };
    /* every edge, cut wherever a corner of either piece sits on it */
    const V = A.concat(B), cut = P => P.flatMap((a, i) => { const b = P[(i + 1) % P.length], L = dist(a, b), on = V.filter(v => Math.abs(dist(a, v) + dist(v, b) - L) < 1e-6 && !near(v, a) && !near(v, b)).sort((p, q) => dist(a, p) - dist(a, q)), S2 = [a]; on.forEach(v => { if(!near(v, S2[S2.length - 1])) S2.push(v); }); S2.push(b); return S2.slice(1).map((q, k) => [S2[k], q]); });
    let EA = cut(A), EB = cut(B), m = 0; EA = EA.filter(a => { const j = EB.findIndex(b => near(a[0], b[1]) && near(a[1], b[0])); if(j < 0) return true; EB.splice(j, 1); m++; return false; }); if(!m) return { gap:true };
    const E2 = EA.concat(EB), P = [E2[0][0]]; let at = E2[0][1]; E2.splice(0, 1); while(E2.length && !near(at, P[0])){ P.push(at); const j = E2.findIndex(x => near(x[0], at)); if(j < 0) return { gap:true }; at = E2[j][1]; E2.splice(j, 1); } if(E2.length) return { gap:true, hole:true };
    const k = P.length, out = P.filter((p, i) => { const a = P[(i + k - 1) % k], b = P[(i + 1) % k]; return Math.abs((p[0] - a[0]) * (b[1] - a[1]) - (p[1] - a[1]) * (b[0] - a[0])) > 1e-6; }); return { P:out };
  }
  function nameP(P){
    P = ccw(P); const n = P.length, bent = P.some((p, i) => { const a = P[(i + n - 1) % n], b = P[(i + 1) % n]; return (p[0] - a[0]) * (b[1] - p[1]) - (p[1] - a[1]) * (b[0] - p[0]) < 0; });
    if(n === 3){ const T = trueNames({ A:P[0], B:P[1], C:P[2] }); return T.includes("equilateral") ? "an equilateral triangle" : T.includes("isosceles") ? "an isosceles triangle" : T.includes("right") ? "a right-angled triangle" : "a triangle"; }
    if(n === 4 && !bent){ const s = special(trueNames({ A:P[0], B:P[1], C:P[2], D:P[3] })); return s ? `a ${s}` : "a quadrilateral"; }
    return n === 4 ? "an arrowhead (a quadrilateral with one corner pushed in)" : `a shape with ${n} sides`;
  }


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
  const STORE = "mmt.slideFlipTurn.v1";
  const TABS = [1, 2, 3, 4, 5, 6];
  const TAG = { 1:"Slide", 2:"Flip", 3:"Turn", 4:"Which move?", 5:"Symmetry", 6:"Cut and move" };
  const SET0 = { tab:1, stage:"5", lvl:"a", k1:"mix", k2:"mix", k3:"mix", k4:"mix", k5:"mix", k6:"mix", paper:true, pred:true, sheet:true, co:true };
  const LVN = { a:"Sweet", b:"Mild", c:"Medium", d:"Spicy" }, LVL = () => S.set.lvl;
  const REVEAL = ["rule", "test", "one", "ord", "undo", "path", "name", "what", "stay", "oth", "sum2", "where", "turnq", "same", "more", "full", "kind", "b2f", "left", "read", "why2"];
  const TL = p => `/interactive-tools/${p}/`;
  const addV = (p, v) => [z0(p[0] + v[0]), z0(p[1] + v[1])], subV = (p, q) => [z0(p[0] - q[0]), z0(p[1] - q[1])];

  /* ---------------- the flag: a pole from P up to Q, and a pennant Q R S. It has no symmetry, so back to front shows ---------------- */
  const LIM = 6, FO = { 4:{ Q:[0, 4], R:[3, 3], S:[0, 2] }, 3:{ Q:[0, 3], R:[2, 2], S:[0, 1] } }, FN = ["P", "Q", "R"];
  const orient = (v, o) => moAt(TN(90 * (o % 4)), o >= 4 ? [-v[0], v[1]] : v);
  const flagOf = f => { const z = { P:f.P.slice() }; ["Q", "R", "S"].forEach(n => { z[n] = addV(f.P, orient(FO[f.h][n], f.o)); }); return z; };
  const ptsF = z => ["P", "Q", "R", "S"].map(n => z[n]), mapF = (z, m) => { const o = {}; Object.keys(z).forEach(n => { o[n] = moAt(m, z[n]); }); return o; };
  const inL = (P, l) => P.every(p => Math.abs(p[0]) <= (l || LIM) && Math.abs(p[1]) <= (l || LIM)), boxP = P => ({ x0:Math.min(...P.map(p => p[0])), x1:Math.max(...P.map(p => p[0])), y0:Math.min(...P.map(p => p[1])), y1:Math.max(...P.map(p => p[1])) });
  const apart = (A, B, g) => { const a = boxP(A), b = boxP(B); g = g || 0; return a.x1 + g <= b.x0 || b.x1 + g <= a.x0 || a.y1 + g <= b.y0 || b.y1 + g <= a.y0; };
  const inQ1 = z => ptsF(z).every(p => p[0] >= 1 && p[1] >= 1), oneQ = z => { const P = ptsF(z), s = [Math.sign(P[0][0]), Math.sign(P[0][1])]; return P.every(p => p[0] * s[0] >= 1 && p[1] * s[1] >= 1); };
  function aFlag(want){ for(let i = 0; i < 900; i++){ const f = { P:[rnd(-LIM, LIM), rnd(-LIM, LIM)], o:rnd(0, 7), h:pick([3, 4]) }, z = flagOf(f); if(inL(ptsF(z)) && want(z, f)) return f; } return null; }
  /* the flag for a point somebody typed: the way round that fits best */
  function flagAt(P, ms){ const G2 = []; [4, 3].forEach(h => { for(let o = 0; o < 8; o++){ const z = flagOf({ P, o, h }), all = [ptsF(z)]; let c = z; ms.forEach(m => { c = mapF(c, m); all.push(ptsF(c)); }); if(all.every(a => inL(a))) G2.push({ P, o, h, w:(oneQ(z) ? 0 : 2) + (apart(all[0], all[all.length - 1]) ? 0 : 3) + (4 - h) + o * .01 }); } }); G2.sort((a, b) => a.w - b.w); return G2[0] ? { P, o:G2[0].o, h:G2[0].h } : null; }
  /* a point that isn't on the flag, to test the rule on */
  function aTest(z, ms, on){ for(let i = 0; i < 400; i++){ const p = on ? (on.ax === "x" ? [rnd(-5, 5), 0] : [0, rnd(-5, 5)]) : [rnd(-5, 5), rnd(-5, 5)]; let c = p; const L = [p]; ms.forEach(m => { c = moAt(m, c); L.push(c); }); const F = ptsF(z).concat(...ms.map((m, j) => ptsF(ms.slice(0, j + 1).reduce((a, n) => mapF(a, n), z)))); if(inL(L, 6) && L.every(a => F.every(b => dist(a, b) > 1.4)) && (on || p[0] && p[1] && Math.abs(p[0]) !== Math.abs(p[1])) && (!on || p[0] || p[1])) return p; } return null; }
  const NZ = (a, b) => { let v = 0; while(!v) v = rnd(a, b); return v; };

  /* ---------------- shapes for the symmetry tab: corners round a centre near (0, 0) ---------------- */
  const reg = (n, r, t) => [...Array(n)].map((_, i) => { const a = Math.PI / 2 + (t || 0) * Math.PI / 180 + i * 2 * Math.PI / n; return [r * Math.cos(a), r * Math.sin(a)]; }), star = (n, r, s) => [...Array(2 * n)].map((_, i) => { const a = Math.PI / 2 + i * Math.PI / n, d = i % 2 ? s : r; return [d * Math.cos(a), d * Math.sin(a)]; });
  const wind = (n, B) => [...Array(n)].flatMap((_, i) => B.map(p => rotA(p, [0, 0], -360 * i / n)));
  /* id: { n name with a or an, P corners, or circle:r; ex other lines somebody might fold along: [point, angle] } */
  const SHAPES = {
    rect:{ n:"a rectangle", P:[[-5, -3], [5, -3], [5, 3], [-5, 3]], ex:[[[0, 0], "d"], [[0, 0], "e"]] },
    square:{ n:"a square", P:[[-4, -4], [4, -4], [4, 4], [-4, 4]], ex:[[[0, 0], 22.5]] },
    para:{ n:"a parallelogram", P:[[-5, -3], [2, -3], [5, 3], [-2, 3]], ex:[[[0, 0], "d"], [[0, 0], "e"], [[0, 0], 0], [[0, 0], 90]] },
    rhomb:{ n:"a rhombus", P:[[-5, 0], [0, -3], [5, 0], [0, 3]], ex:[[[0, 0], "s"], [[0, 0], "t"]] },
    kite:{ n:"a kite", P:[[0, -5], [3, 2], [0, 5], [-3, 2]], ex:[[[0, 2], 0]] },
    trap:{ n:"an isosceles trapezium", P:[[-5, -3], [5, -3], [3, 3], [-3, 3]], ex:[[[0, 0], 0], [[0, 0], "d"]] },
    iso:{ n:"an isosceles triangle", P:[[-3, -4], [3, -4], [0, 5]], ex:[[[0, -1], "m0"], [[0, -1], "m1"]] },
    equi:{ n:"an equilateral triangle", P:reg(3, 5), ex:[[[0, 0], 0]] },
    scal:{ n:"a scalene triangle", P:[[-5, -3], [5, -3], [-1, 4]], ex:[[[-1 / 3, -2 / 3], "m2"], [[-1, 0], 90]] },
    pent:{ n:"a regular pentagon", P:reg(5, 5), ex:[[[0, 0], 0]] },
    hex:{ n:"a regular hexagon", P:reg(6, 5), ex:[[[0, 0], 15]] },
    oct:{ n:"a regular octagon", P:reg(8, 5, 22.5), ex:[] },
    ell:{ n:"an L\u2011shape", P:[[-3, -5], [4, -5], [4, -2], [0, -2], [0, 5], [-3, 5]], ex:[[[0, -1], 90], [[-.5, -1.5], 45]] },
    N:{ n:"the letter N", P:[[-3, -4], [-1.5, -4], [-1.5, 1.4], [1.5, -4], [3, -4], [3, 4], [1.5, 4], [1.5, -1.4], [-1.5, 4], [-3, 4]], ex:[[[0, 0], 90], [[0, 0], 0], [[0, 0], 120]] },
    Z:{ n:"the letter Z", P:[[-3, -4], [3, -4], [3, -2.6], [-1, -2.6], [3, 2.6], [3, 4], [-3, 4], [-3, 2.6], [1, 2.6], [-3, -2.6]], ex:[[[0, 0], 90], [[0, 0], 0], [[0, 0], 52]] },
    H:{ n:"the letter H", P:[[-3, -4], [-1.4, -4], [-1.4, -.8], [1.4, -.8], [1.4, -4], [3, -4], [3, 4], [1.4, 4], [1.4, .8], [-1.4, .8], [-1.4, 4], [-3, 4]], ex:[[[0, 0], 45]] },
    T:{ n:"the letter T", P:[[-.8, -4], [.8, -4], [.8, 2.4], [3.4, 2.4], [3.4, 4], [-3.4, 4], [-3.4, 2.4], [-.8, 2.4]], ex:[[[0, 0], 0]] },
    E:{ n:"the letter E", P:[[-2.8, -4], [2.8, -4], [2.8, -2.5], [-1.2, -2.5], [-1.2, -.75], [2, -.75], [2, .75], [-1.2, .75], [-1.2, 2.5], [2.8, 2.5], [2.8, 4], [-2.8, 4]], ex:[[[0, 0], 90]] },
    arrow:{ n:"an arrow", P:[[-5, -1], [1, -1], [1, -3], [5, 0], [1, 3], [1, 1], [-5, 1]], ex:[[[0, 0], 90]] },
    plus:{ n:"a plus sign", P:[[-1.5, -5], [1.5, -5], [1.5, -1.5], [5, -1.5], [5, 1.5], [1.5, 1.5], [1.5, 5], [-1.5, 5], [-1.5, 1.5], [-5, 1.5], [-5, -1.5], [-1.5, -1.5]], ex:[[[0, 0], 22.5]] },
    star:{ n:"a five-pointed star", P:star(5, 5.2, 2.1), ex:[[[0, 0], 0]] },
    mill:{ n:"a windmill", P:wind(4, [[0, 0], [0, 5], [3, 3]]), ex:[[[0, 0], 0], [[0, 0], 90], [[0, 0], 45]] },
    prop:{ n:"a propeller", P:wind(3, [[0, 0], [-.4, 5], [2.4, 3.6]]), ex:[[[0, 0], 90], [[0, 0], 30]] },
    circ:{ n:"a circle", circle:4.6, ex:[] }
  };
  const symS = id => { const Z = SHAPES[id]; if(Z.sy) return Z.sy; if(Z.circle) return Z.sy = { n:Infinity, L:[], c:[0, 0] }; const s = symOf(Z.P); return Z.sy = s; };
  /* the lines somebody might fold along: the right ones and some that look right */
  function foldLines(id){
    const Z = SHAPES[id], s = symS(id), ang = (p, q) => ((Math.atan2(q[1] - p[1], q[0] - p[0]) * 180 / Math.PI) % 180 + 180) % 180, P = Z.P, L = s.L.map(l => ({ p:l.p, a:l.a, ok:true }));
    (Z.ex || []).forEach(([p, a]) => { let l; if(a === "d") l = { p, a:ang(P[0], P[2]) }; else if(a === "e") l = { p, a:ang(P[1], P[3]) }; else if(a === "s") l = { p, a:ang(lerp2(P[0], P[1], .5), lerp2(P[2], P[3], .5)) }; else if(a === "t") l = { p, a:ang(lerp2(P[1], P[2], .5), lerp2(P[3], P[0], .5)) }; else if(/^m/.test(a)){ const i = +a[1], n = P.length; l = { p:lerp2(P[(i + 1) % n], P[(i + 2) % n], .5), a:ang(P[i], lerp2(P[(i + 1) % n], P[(i + 2) % n], .5)) }; } else l = { p, a }; L.push(Object.assign(l, { ok:false })); });
    return L;
  }
  const SHL = { a:["rect", "square", "iso", "equi", "para", "kite"], b:["rhomb", "trap", "scal", "H", "T", "pent", "hex"], c:["N", "Z", "E", "arrow", "plus", "star", "ell", "circ"], d:["mill", "prop", "oct", "Z", "circ", "star"] };

  /* ---------------- graphs for the symmetry tab ----------------
     t what is true: fy flip in the y‑axis, fx flip in the x‑axis, h half-turn about the origin.  ax another mirror that works, c another pin that works.
     xs the table; al the algebra for each move that works, or the best reason one doesn't */
  const X2 = `${LV("x")}<sup>2</sup>`, X3 = `${LV("x")}<sup>3</sup>`, Xi = LV("x"), Yi = LV("y"), nX = `(${MINUS}${LV("x")})`;
  const GRAPHS = {
    sq:{ e:`${Yi} = ${X2}`, b:"~y~ = ~x~^{2}", g:"y = x^2", f:x => x * x, t:["fy"], xs:[-2, -1, 0, 1, 2], al:`${nX}<sup>2</sup> = ${X2}` },
    lin:{ e:`${Yi} = ${Xi}`, b:"~y~ = ~x~", g:"y = x", f:x => x, t:["h"], xs:[-4, -2, 0, 2, 4], al:`${Xi} becomes ${MINUS}${Xi}, and ${Yi} becomes ${MINUS}${Yi}`, line:true },
    lin2:{ e:`${Yi} = 2${Xi}`, b:"~y~ = 2~x~", g:"y = 2x", f:x => 2 * x, t:["h"], xs:[-2, -1, 0, 1, 2], al:`2 × ${nX} = ${MINUS}2${Xi}`, line:true },
    dome:{ e:`${Yi} = 4 ${MINUS} ${X2}`, b:"~y~ = 4 \u2212 ~x~^{2}", g:"y = 4 - x^2", f:x => 4 - x * x, t:["fy"], xs:[-2, -1, 0, 1, 2], al:`4 ${MINUS} ${nX}<sup>2</sup> = 4 ${MINUS} ${X2}` },
    flat:{ e:`${Yi} = 3`, b:"~y~ = 3", g:"y = 3", f:() => 3, t:["fy"], xs:[-4, -2, 0, 2, 4], al:`${Yi} is 3 whatever ${Xi} is` },
    exp:{ e:`${Yi} = 2<sup>${Xi}</sup>`, b:"~y~ = 2^{x}", g:"y = 2^x", f:x => Math.pow(2, x), t:[], xs:[-1, 0, 1, 2], none:"It climbs on one side and flattens on the other, so no flip and no turn can match them." },
    circ:{ e:`${X2} + ${Yi}<sup>2</sup> = 25`, b:"~x~^{2} + ~y~^{2} = 25", g:"x^2 + y^2 = 25", r:5, t:["fy", "fx", "h"], pt:[[3, 4], [4, 3], [5, 0], [-3, 4]], al:`${nX}<sup>2</sup> = ${X2} and (${MINUS}${Yi})<sup>2</sup> = ${Yi}<sup>2</sup>` },
    cub:{ e:`${Yi} = ${X3}`, b:"~y~ = ~x~^{3}", g:"y = x^3", f:x => x * x * x, t:["h"], xs:[-2, -1, 0, 1, 2], tall:true, al:`${nX}<sup>3</sup> = ${MINUS}${X3}` },
    hyp:{ e:`${Yi} = 4 ÷ ${Xi}`, b:"~y~ = 4 ÷ ~x~", g:"y = 4/x", f:x => 4 / x, gap:0, t:["h"], xs:[-4, -2, -1, 1, 2, 4], al:`4 ÷ ${nX} = ${MINUS}(4 ÷ ${Xi})`, more:`It has two lines of symmetry as well: ${Yi} = ${Xi} and ${Yi} = ${MINUS}${Xi}.` },
    sqR:{ e:`${Yi} = (${Xi} ${MINUS} 2)<sup>2</sup>`, b:"~y~ = (~x~ \u2212 2)^{2}", g:"y = (x - 2)^2", f:x => (x - 2) * (x - 2), t:[], ax:FL("y", 2), xs:[0, 1, 2, 3, 4], al:"" },
    lin3:{ e:`${Yi} = 2${Xi} + 1`, b:"~y~ = 2~x~ + 1", g:"y = 2x + 1", f:x => 2 * x + 1, t:[], c:[0, 1], xs:[-2, -1, 0, 1, 2], al:"", line:true },
    par2:{ e:`${Yi} = ${X2} ${MINUS} 2${Xi} ${MINUS} 3`, b:"~y~ = ~x~^{2} \u2212 2~x~ \u2212 3", g:"y = x^2 - 2x - 3", f:x => x * x - 2 * x - 3, t:[], ax:FL("y", 1), xs:[-1, 0, 1, 2, 3], al:"" },
    cub4:{ e:`${Yi} = ${X3} ${MINUS} 4${Xi}`, b:"~y~ = ~x~^{3} \u2212 4~x~", g:"y = x^3 - 4x", f:x => x * x * x - 4 * x, t:["h"], xs:[-2, -1, 0, 1, 2], al:`${nX}<sup>3</sup> ${MINUS} 4${nX} = ${MINUS}(${X3} ${MINUS} 4${Xi})` },
    cub1:{ e:`${Yi} = ${X3} + 1`, b:"~y~ = ~x~^{3} + 1", g:"y = x^3 + 1", f:x => x * x * x + 1, t:[], c:[0, 1], xs:[-1, 0, 1], al:"" },
    hyp1:{ e:`${Yi} = 4 ÷ ${Xi} + 1`, b:"~y~ = 4 ÷ ~x~ + 1", g:"y = 4/x + 1", f:x => 4 / x + 1, gap:0, t:[], c:[0, 1], xs:[-4, -2, -1, 1, 2, 4], al:"" }
  };
  const GRL = { a:["sq", "lin", "dome", "lin2"], b:["exp", "flat", "circ", "sq", "lin2"], c:["cub", "hyp", "sqR", "lin3", "circ"], d:["par2", "cub4", "cub1", "hyp1", "exp"] };
  /* is this point on the graph? */
  const onGr = (g, p) => g.r ? Math.abs(p[0] * p[0] + p[1] * p[1] - g.r * g.r) < 1e-6 : g.gap === p[0] ? false : Math.abs(g.f(p[0]) - p[1]) < 1e-6;
  const MV3 = { fy:FL("y"), fx:FL("x"), h:TN(180) }, M3N = { fy:"flip in the y‑axis", fx:"flip in the x‑axis", h:"half-turn about the origin" }, grPts = g => g.pt || g.xs.map(x => [x, z0(g.f(x))]);

  /* ---------------- shapes to cut once and make again (Stage 3) ----------------
     K the piece that stays, M the piece that moves; W the moves to choose from: s what is done, ok the one that works */
  const CUTS = {
    para:{ n:"a parallelogram", to:"a rectangle", K:[[-3, -2], [2, -2], [4, 2], [-3, 2]], M:[[-5, -2], [-3, -2], [-3, 2]], W:[{ s:[SL(7, 0)], ok:1 }, { s:[FL("y", -3)] }, { s:[TN(180, [-4, 0])] }] },
    rect:{ n:"a rectangle", to:"a parallelogram", K:[[-5, -2], [0, -2], [0, 2]], M:[[-5, -2], [0, 2], [-5, 2]], W:[{ s:[SL(5, 0)], ok:1 }, { s:[FL("y", 0)] }, { s:[TN(180, [-2.5, 0])] }] },
    right:{ n:"a right-angled triangle", to:"a rectangle", K:[[-4, -3], [4, -3], [0, 0], [-4, 0]], M:[[-4, 0], [0, 0], [-4, 3]], W:[{ s:[TN(180, [0, 0])], ok:1 }, { s:[SL(4, 0)] }, { s:[FL("x", 0)] }] },
    kite:{ n:"a parallelogram", to:"a kite", K:[[-4, 0], [4, 0], [2, 3]], M:[[-4, 0], [-2, -3], [4, 0]], W:[{ s:[FL("y", 0)], ok:1 }, { s:[SL(4, 0)] }, { s:[TN(180, [0, 0])] }] },
    tri:{ n:"a triangle", to:"a parallelogram", K:[[-6, -3], [2, -3], [-1, 0], [-5, 0]], M:[[-5, 0], [-1, 0], [-4, 3]], W:[{ s:[TN(180, [-1, 0])], ok:1 }, { s:[SL(4, 0)] }, { s:[FL("x", 0)] }] },
    trap:{ n:"a trapezium", to:"a parallelogram", K:[[-6, -2], [0, -2], [-1, 0], [-5, 0]], M:[[-5, 0], [-1, 0], [-2, 2], [-4, 2]], W:[{ s:[TN(180, [-1, 0])], ok:1 }, { s:[SL(4, 0)] }, { s:[FL("x", 0)] }] },
    rhomb:{ n:"a rhombus", to:"a parallelogram", K:[[-5, 0], [-1, -3], [3, 0]], M:[[-5, 0], [3, 0], [-1, 3]], W:[{ s:[SL(4, -3)], ok:1 }, { s:[FL("x", 0)] }, { s:[SL(4, 0)] }] },
    stair:{ n:"a rectangle", to:"a square", K:[[-4, -3], [2, -3], [2, -1], [-1, -1], [-1, 1], [-4, 1]], M:[[2, -3], [5, -3], [5, 1], [-1, 1], [-1, -1], [2, -1]], W:[{ s:[SL(-3, 2)], ok:1 }, { s:[SL(-3, 0)] }, { s:[SL(0, 2)] }] },
    iso:{ n:"an isosceles triangle", to:"a rectangle", K:[[0, -2], [5, -2], [0, 2]], M:[[-5, -2], [0, -2], [0, 2]], W:[{ s:[FL("x", 0), SL(5, 0)], ok:1 }, { s:[SL(5, 0)] }, { s:[TN(180, [0, 0])] }, { s:[FL("y", 0)] }] },
    isoB:{ n:"a rectangle", to:"an isosceles triangle", K:[[-5, -2], [0, -2], [0, 2]], M:[[-5, -2], [0, 2], [-5, 2]], W:[{ s:[FL("x", 0), SL(5, 0)], ok:1 }, { s:[SL(5, 0)] }, { s:[FL("x", 0)] }, { s:[TN(180, [-2.5, 0])] }] }
  };
  const moveP = (P, s) => s.reduce((Q, m) => Q.map(p => moAt(m, p)), P);
  /* what a choice makes: worked out from the pieces themselves, so the reason is always true */
  function madeBy(c, s){ const M = moveP(c.M, s), J = joinP(c.K, M); if(J.P) return { ok:nameP(J.P) === c.to, n:nameP(J.P), P:J.P }; if(J.over) return { ok:false, t:sameP(c.K, M) || c.K.every(p => M.some(q => eqP(p, q))) ? "It lands exactly on top of the other piece." : "It lands on top of the other piece." }; return { ok:false, t:"It only touches at a corner, so there is a gap." }; }
  const CUL = { a:["para", "rect"], b:["right", "kite", "para"], c:["tri", "trap", "rhomb"], d:["stair", "tri", "kite"] };

  /* ---------------- making a question ---------------- */
  function mkSlide(l, st){
    for(let i = 0; i < 60; i++){
      const f = aFlag(z => l === "a" && st === "5" ? inQ1(z) : true); if(!f) continue; const z = flagOf(f), v = [NZ(-9, 9), NZ(-9, 9)], m = SL(v[0], v[1]), w = mapF(z, m);
      if(!inL(ptsF(w)) || !apart(ptsF(z), ptsF(w)) || Math.abs(v[0]) === Math.abs(v[1])) continue; const T = aTest(z, [m]); if(!T) continue;
      return { kind:"slide", f, v, T, as:st === "5" && (l === "c" || l === "d") ? "rule" : "words" };
    }
    return null;
  }
  function mkTwo(l, st){
    for(let i = 0; i < 200; i++){
      const f = aFlag(() => true), z = flagOf(f), v = [NZ(-8, 8), NZ(-6, 6)], u = [NZ(-6, 6), NZ(-6, 6)], a = mapF(z, SL(...v)), b = mapF(a, SL(...u)), s = addV(v, u);
      if(!inL(ptsF(a)) || !inL(ptsF(b)) || !apart(ptsF(z), ptsF(b)) || !s[0] || !s[1] || Math.sign(v[0]) === Math.sign(u[0]) && Math.sign(v[1]) === Math.sign(u[1]) || Math.abs(s[0]) === Math.abs(s[1]) || !inL(ptsF(mapF(z, SL(...u))))) continue; return { kind:"two", f, v, u };
    }
    return null;
  }
  function mkFlip(l, st){
    for(let i = 0; i < 200; i++){
      const ax = pick(["x", "y"]);
      if(st === "5"){
        const cr = l !== "a" && Math.random() < .25, f = aFlag(z => l === "a" ? inQ1(z) : cr ? !oneQ(z) && Math.abs(z.P[ax === "x" ? 1 : 0]) >= 2 : oneQ(z)); if(!f) continue; const z = flagOf(f), m = FL(ax); if(Math.abs(z.P[0]) === Math.abs(z.P[1]) || !z.P[0] || !z.P[1]) continue;
        const T = aTest(z, [m], Math.random() < .5 ? m : null); if(!T) continue; return { kind:"flip", f, ax, k:0, T, as:l === "c" || l === "d" ? "rule" : "words" };
      }
      const f = aFlag(() => true), z = flagOf(f), b = boxP(ptsF(z)), i2 = ax === "x" ? ["y0", "y1"] : ["x0", "x1"], g = l === "a" ? rnd(0, 1) : l === "b" ? rnd(1, 2) : rnd(0, 3), k = l === "d" ? rnd(b[i2[0]], b[i2[1]]) : Math.random() < .5 ? b[i2[0]] - g : b[i2[1]] + g, m = FL(ax, k), w = mapF(z, m); if(!inL(ptsF(w)) || Math.abs(k) > 5 || Math.abs(z.P[ax === "x" ? 1 : 0] - k) < 1) continue;
      return { kind:"flip", f, ax, k, as:"words" };
    }
    return null;
  }
  function mkTurn(l, st){
    for(let i = 0; i < 200; i++){
      const d = pick(l === "a" ? (st === "3" ? [90, -90, 180, 90, -90] : [90, -90, 180]) : l === "b" ? [90, -90, 180, 270, -270] : st === "3" ? [90, -90, 180, 270, -270] : [270, -270, 450, -450, 540]);
      if(st === "5"){ const f = aFlag(z => (l === "a" ? inQ1(z) : oneQ(z)) && Math.abs(z.P[0]) !== Math.abs(z.P[1])); if(!f) continue; const z = flagOf(f), T = aTest(z, [TN(d)]); if(!T) continue; return { kind:"turn", f, d, c:[0, 0], T, as:"words" }; }
      const f = aFlag(() => true), z = flagOf(f), c = l === "a" ? z.P : pick([addV(z.P, orient([pick([-1, 1]), 0], f.o)), addV(z.P, orient([0, -1], f.o)), addV(z.P, orient([-2, pick([0, 1, 2])], f.o)), addV(z.R, orient([1, 0], f.o))]), w = mapF(z, TN(d, c)); if(!inL(ptsF(w)) || !inL([c], 5) || l !== "a" && FN.some(n => dist(z[n], c) < .9)) continue; return { kind:"turn", f, d, c, tr:l === "a" ? "R" : pick(["P", "R"]), as:"words" };
    }
    return null;
  }
  function mkBack(t, l, st){
    for(let i = 0; i < 200; i++){ const q = t === 1 ? mkSlide("b", st) : mkTurn(l === "a" ? "a" : "b", st); if(!q) continue; if(st === "5" && t === 3 && !oneQ(flagOf(q.f))) continue; delete q.T; q.as = "words"; q.kind = t === 1 ? "sback" : "tback"; return q; }
    return null;
  }
  function mkFb(){ const a = pick(["x", "y"]); for(;;){ const P = [NZ(-6, 6), NZ(-6, 6)]; if(Math.abs(P[0]) !== Math.abs(P[1]) && Math.min(Math.abs(P[0]), Math.abs(P[1])) > 1) return { kind:"fback", P, ax:a, k:0 }; } }
  function mkName(l, st){
    for(let i = 0; i < 200; i++){
      const t = pick(["s", "f", "r"]), q = t === "s" ? mkSlide(l === "a" ? "a" : "b", st) : t === "f" ? mkFlip(l === "a" ? "a" : "b", st) : mkTurn(l === "a" ? "a" : l === "d" && st === "5" ? "c" : "b", st); if(!q) continue;
      const m = t === "s" ? SL(...q.v) : t === "f" ? FL(q.ax, q.k) : TN(((q.d % 360) + 540) % 360 - 180 || 180, q.c); if(m.t === "r" && m.d === -180) m.d = 180; if(st === "3" && t === "r" && l !== "a" && !apart(ptsF(flagOf(q.f)), ptsF(mapF(flagOf(q.f), m)))) continue; return { kind:"name", f:q.f, m };
    }
    return null;
  }
  const FITS = (P, A) => [SL(...subV(A, P)), FL("x"), FL("y"), TN(90), TN(-90), TN(180)];
  function mkOne(l){
    for(let i = 0; i < 400; i++){
      const a = NZ(-5, 5), T = pick([[a, a], [a, -a], [a, 0], [0, a]].concat(l === "a" ? [] : [[a, NZ(-5, 5)]])), m0 = pick([FL("x"), FL("y"), TN(90), TN(-90), TN(180)]), A = moAt(m0, T); if(Math.abs(a) < 2 || eqP(A, T)) continue;
      const C = FITS(T, A), fit = C.filter(m => eqP(moAt(m, T), A)); if(fit.length < 2) continue; const Q = [rnd(-5, 5), rnd(-5, 5)], im = fit.map(m => moAt(m, Q)); if(!inL(im) || dist(Q, T) < 2 || dist(Q, A) < 1.5 || im.some((p, j) => dist(p, T) < 1.5 || dist(p, A) < 1.5 || dist(p, Q) < 1.5 || im.some((r, k) => k !== j && eqP(p, r)))) continue;
      return { kind:"one", P:T, A, Q, w:C.indexOf(pick(fit)) };
    }
    return null;
  }
  const PAIRS = [[FL("x"), FL("y")], [FL("y"), FL("x")], [TN(90), TN(90)], [TN(-90), TN(-90)], [TN(180), FL("x")], [TN(180), FL("y")], [FL("x"), TN(180)], [FL("y"), TN(180)], [TN(90), TN(180)], [TN(-90), TN(180)]];
  function mkBoth(){ for(let i = 0; i < 100; i++){ const p = pick(PAIRS), f = aFlag(z => oneQ(z) && Math.abs(z.P[0]) !== Math.abs(z.P[1])); if(f) return { kind:"both", f, m:p }; } return null; }
  function mkOrd(){
    for(let i = 0; i < 400; i++){ const m1 = SL(...pick([[NZ(-6, 6), 0], [0, NZ(-6, 6)], [NZ(-5, 5), NZ(-5, 5)]])), m2 = pick([FL("x"), FL("y"), FL("x"), FL("y"), TN(90), TN(-90), TN(180)]), f = aFlag(z => i > 250 || oneQ(z)), z = flagOf(f), A = mapF(z, m1), B = mapF(A, m2), C = mapF(z, m2), D = mapF(C, m1); if(![A, B, C, D].every(w => inL(ptsF(w)))) continue; const same = eqP(B.P, D.P); if(same && Math.random() < .6 || !same && !apart(ptsF(B), ptsF(D)) || !apart(ptsF(z), ptsF(B)) || !apart(ptsF(z), ptsF(D))) continue; return { kind:"ord", f, m:[m1, m2] }; }
    return null;
  }
  /* the questions the first time a tab is opened */
  const FIRST = (t, st) => Object.assign({ tab:t, first:true, stage:st || S.set.stage, as:"words" }, (st || S.set.stage) === "3" ? {
    1:{ kind:"slide", f:{ P:[2, -1], o:0, h:4 }, v:[-7, -3] }, 2:{ kind:"flip", f:{ P:[1, -2], o:0, h:4 }, ax:"y", k:0 }, 3:{ kind:"turn", f:{ P:[0, 0], o:0, h:4 }, d:-90, c:[0, 0], tr:"R" }, 4:{ kind:"name", f:{ P:[-2, -2], o:4, h:4 }, m:FL("y", 0) }, 5:{ kind:"shape", id:"rect" }, 6:{ kind:"cut", id:"para" }
  }[t] : {
    1:{ kind:"slide", f:{ P:[1, 1], o:0, h:4 }, v:[-5, -3], T:[4, -2] }, 2:{ kind:"flip", f:{ P:[1, 2], o:0, h:4 }, ax:"x", k:0, T:[-4, 0] }, 3:{ kind:"turn", f:{ P:[5, 2], o:4, h:4 }, d:90, c:[0, 0], T:[-3, -4] }, 4:{ kind:"name", f:{ P:[1, 2], o:0, h:4 }, m:FL("y", 0) }, 5:{ kind:"shape", id:"rect" }, 6:{ kind:"cut", id:"para" }
  }[t]);
  const DEFQ = {}; TABS.forEach(t => { DEFQ[t] = () => LVL() === "a" ? Object.assign(FIRST(t), { lvl:"a" }) : makeQ(t, S.set); });
  const MIX = { "5":{ 1:{ a:["slide"], b:["slide", "slide", "two"], c:["slide", "two"], d:["sback", "sback", "two"] }, 2:{ a:["flip"], b:["flip"], c:["flip"], d:["fback", "fback", "flip"] }, 3:{ a:["turn"], b:["turn"], c:["turn"], d:["tback", "tback", "turn"] }, 4:{ a:["name"], b:["name", "name", "one"], c:["one", "both"], d:["ord", "ord", "both"] }, 5:{ a:["shape", "shape", "graph"], b:["shape", "graph"], c:["shape", "graph", "graph"], d:["shape", "graph", "graph"] }, 6:{ a:["cut"], b:["cut"], c:["cut"], d:["cut2"] } },
    "3":{ 1:{ a:["slide"], b:["slide"], c:["two", "slide"], d:["sback", "two"] }, 2:{ a:["flip"], b:["flip"], c:["flip"], d:["flip"] }, 3:{ a:["turn"], b:["turn"], c:["turn"], d:["tback", "turn"] }, 4:{ a:["name"], b:["name"], c:["name"], d:["name"] }, 5:{ a:["shape"], b:["shape"], c:["shape"], d:["shape"] }, 6:{ a:["cut"], b:["cut"], c:["cut"], d:["cut2", "cut"] } } };
  const NO3 = ["fback", "one", "both", "ord", "graph"];
  function makeQ(t, set){
    const l = set.lvl, st = set.stage; let k = set["k" + t]; if(!k || k === "mix" || st === "3" && NO3.includes(k)) k = pick(MIX[st][t][l]);
    let q = null; for(let i = 0; i < 12 && !q; i++) q = k === "slide" ? mkSlide(l, st) : k === "two" ? mkTwo(l, st) : k === "sback" ? mkBack(1, l, st) : k === "flip" ? mkFlip(l, st) : k === "fback" ? mkFb() : k === "turn" ? mkTurn(l, st) : k === "tback" ? mkBack(3, l, st) : k === "name" ? mkName(l, st) : k === "one" ? mkOne(l) : k === "both" ? mkBoth() : k === "ord" ? mkOrd() : k === "shape" ? { kind:"shape", id:pick(st === "3" ? SHL[l].filter(x => x !== "circ" || l === "c") : SHL[l]) } : k === "graph" ? { kind:"graph", id:pick(GRL[l]) } : k === "cut2" ? { kind:"cut", id:pick(["iso", "isoB"]) } : { kind:"cut", id:pick(CUL[l]) };
    return q && Object.assign({ tab:t, stage:st, lvl:l, as:"words" }, q);
  }
  const okQ = q => q ? { ok:true } : { ok:false, msg:"Try again." };
  const qSig = q => JSON.stringify(Object.assign({}, q, { own:0, lvl:0, first:0 }));
  const is3 = q => (q || S.q || {}).stage === "3";
  function outcomeOf(q){
    const t = q.tab, st = q.stage || S.set.stage;
    return st === "3" ? ["MA3-2DS-01", ["", "Slide (translate) a shape", "Flip (reflect) a shape", "Turn (rotate) a shape", "Say which move was made", "Lines of symmetry and rotational symmetry of shapes", "Cut a shape and rearrange the pieces with slides, flips and turns"][t], false]
      : ["MA5-LIN-P-01", ["", "Path: translate a point one or more times, and name the image P′", "Path: reflect a point in the x‑axis or the y‑axis", "Path: rotate a point about the origin by a multiple of 90°", "Path: describe a translation, reflection or rotation using coordinates", "Path: line and rotational symmetry in plane shapes and in graphs", "Cut and rearrange"][t], true];
  }
  /* everything worked out once for a question */
  function derive(q){
    const R = {}, K = q.kind;
    if(q.f){ R.z = flagOf(q.f); }
    if(K === "slide" || K === "sback"){ R.m = SL(...q.v); } else if(K === "two"){ R.ms = [SL(...q.v), SL(...q.u)]; R.m = SL(...addV(q.v, q.u)); R.same = true; } else if(K === "flip" || K === "fback") R.m = FL(q.ax, q.k); else if(K === "turn" || K === "tback") R.m = TN(q.d, q.c); else if(K === "name") R.m = q.m;
    else if(K === "both" || K === "ord"){ R.ms = q.m; R.M = thenM(MAT(q.m[0]), MAT(q.m[1])); R.m = moOf(R.M); R.B = thenM(MAT(q.m[1]), MAT(q.m[0])); R.same = sameM(R.M, R.B); }
    if(K === "one"){ R.C = FITS(q.P, q.A); R.fit = R.C.map(m => eqP(moAt(m, q.P), q.A)); R.im = R.C.map(m => moAt(m, q.Q)); R.QA = R.im[q.w]; R.left = R.C.map((m, i) => R.fit[i] && eqP(R.im[i], R.QA)); }
    if(R.z && R.ms){ R.a = mapF(R.z, R.ms[0]); R.w = mapF(R.a, R.ms[1]); R.a2 = mapF(R.z, R.ms[1]); R.w2 = mapF(R.a2, R.ms[0]); } else if(R.z && R.m) R.w = mapF(R.z, R.m);
    if(K === "fback"){ R.P = q.P; R.A = moAt(R.m, q.P); }
    if(q.T && R.m) R.TA = moAt(R.m, q.T);
    if(K === "shape"){ R.sh = SHAPES[q.id]; R.sy = symS(q.id); R.L = foldLines(q.id); }
    if(K === "graph"){ R.g = GRAPHS[q.id]; }
    if(K === "cut"){ R.c = CUTS[q.id]; }
    /* Stage 3: two lines to choose from. The other one is a square or two away */
    if(K === "name" && q.m.t === "f" && q.stage === "3"){ const k = q.m.k, h = [...JSON.stringify(q.f) + k].reduce((a, c) => (a * 31 + c.charCodeAt(0)) >>> 0, 7), L = [k - 1, k + 1, k - 2, k + 2].filter(x => Math.abs(x) <= 5); R.k2 = L[h % L.length]; const first = q.m.ax === "x" ? k > R.k2 : k < R.k2; R.lineA = first ? "Line 1" : "Line 2"; R.lineB = first ? "Line 2" : "Line 1"; }
    R.tr = q.tr || "P"; return R;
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
  const PB = p => `<span class="nw">${PT(p)}</span>`, PM = "P\u2032", bB = t => `<b class="cL nw">${t}</b>`, gG = t => `<b class="cG nw">${t}</b>`, uniq = a => { const o = [], s = new Set(); a.forEach(x => { const k = String(x[1]).replace(/\s|\u00a0/g, " "); if(!s.has(k)){ s.add(k); o.push(x); } }); return o; };
  const DOT = q => is3(q) ? "the dot" : "P", dotAt = (q, R, z) => z[R.tr || "P"];
  /* the record: every point before, and after once it has moved. rows: [name, before, after, new] */
  const recT = (rows, h) => `<table class="mvT"><tr><th></th><th>${h ? h[0] : "before"}</th><th></th><th>${h ? h[1] : "after"}</th></tr>${rows.map(r => `<tr class="${r[3] ? "nu" : ""}"><td>${r[0]}</td><td class="a">${r[1] ? PB(r[1]) : `<b class="cUnk">?</b>`}</td><td class="ar">\u2192</td><td class="b">${r[2] ? PB(r[2]) : `<b class="cUnk">?</b>`}</td></tr>`).join("")}</table>`;
  const recF = (z, w, on) => recT(FN.map(n => [n, z[n], on ? w[n] : null]));
  /* choices that are points: the right one, and the usual slips */
  function ptOpts(ok, L, salt){ const o = [["a", PT(ok), ""]], S2 = [ok]; L.forEach(([p, why], i) => { if(p && o.length < 4 && !S2.some(x => eqP(x, p))){ S2.push(p); o.push(["bcdefgh"[i], PT(p), why]); } }); return o; }
  const askP = (q, qn, ok, okW, L, salt, ms) => { const o = ptOpts(ok, L), why = { a:okW }; o.slice(1).forEach(x => { why[x[0]] = x[2]; }); return { ms:ms || 1200, q:qn, ok:"a", opts:shufBy(q, o.map(x => [x[0], x[1]]), salt), why }; };

  /* ---------------- the steps every move has: on paper first, then a place to click ---------------- */
  const PRINT = q => `tracing-paper.html${is3(q) ? "?stage=3" : ""}`;
  function paperCard(q, R){
    const m = R.m, s3 = is3(q), how = m.t === "s" ? `Slide the sheet ${bB(wayW(q.v))}. Don’t let it twist.` : m.t === "f" ? `Flip the sheet over ${s3 ? "the mirror line" : `the ${q.ax}‑axis`}, like turning a page. The line stays where it is.` : `Hold your pencil on ${s3 ? "the pin" : "the origin"} and turn the sheet ${bB(s3 ? turn3(q.d) : turnW(q.d))}.`;
    return `<div class="vHead">On tracing paper</div><ol class="papL"><li><span>Lay the sheet over the ${s3 ? "grid" : "plane"}. Trace the flag${s3 ? "" : " and both axes"}.</span></li><li><span>${NB(how)}</span></li><li><span>Where is ${s3 ? "the dot" : "P"} now?${s3 ? "" : " Read its coordinates from the plane underneath."}</span></li></ol>${vsay("Baking paper works too.")}<div class="ovBtns"><a class="ovChip go" href="${PRINT(q)}" target="_blank" rel="noopener">Print the pages</a></div>`;
  }
  const addPaper = (add, q, R, set) => { if(q.first && set.paper && q.lvl !== "x") add("paper", "On paper first", "Everyone makes the move by hand. Then the board makes the same one.", { dur:700, side:() => paperCard(q, R), sideKey:"paper" }); };
  function landCard(){
    const q = S.q, R = S.R, v = S.votes.land, s3 = is3(q), back = q.kind === "sback" || q.kind === "tback";
    return `<div class="vHead">${back ? `Where was ${DOT(q)}?` : `Where does ${DOT(q)} land?`}</div>${v ? `<div class="bigN">${s3 ? "Marked" : PT(v)}</div>${vsay("Click again to change it. The board checks it on the next step.")}` : vsay(`Click the place on the ${s3 ? "grid" : "plane"}.`, "ask")}`;
  }
  const landOf = () => { const q = S.q, R = S.R; return q.kind === "sback" || q.kind === "tback" ? dotAt(q, R, R.z) : dotAt(q, R, R.w); };
  const landV = () => { const v = S.votes.land; if(!v) return ""; const ok = eqP(v, landOf()), s3 = is3(); return ` You chose ${s3 ? (ok ? "that place ✓" : "a different place") : PT(v) + (ok ? " ✓" : ". Look again")}${ok ? "" : "."}`; };
  const addLand = (add, q, R, set, tip) => { if(set.pred) add("land", R.back ? "Where was it?" : `Where does ${DOT(q)} land?`, tip, { dur:600, side:landCard, sideKey:"land", spot:"land" }); };
  const DASH = `Its image is called ${PM}. Say “P dash” or “P prime”.`;

  /* ---------------- 1 · slide ---------------- */
  const slideRows = (q, R) => ({ h:() => recT(FN.map(n => [n, R.z[n], doneS("go") ? R.w[n] : null]).concat(q.T && told("test") ? [["T", q.T, R.TA, true]] : [])), tab:true });
  function stepsSlide(add, q, R, set){
    const s3 = is3(q), v = q.v, w = wayW(v), P = R.z.P, A = R.w.P;
    if(q.as === "rule"){
      const o = [["a", cap(wayW(v))], ["b", cap(wayW([-v[0], -v[1]]))], ["c", cap(wayW([v[1], v[0]]))], ["d", cap(wayW([v[0], -v[1]]))]];
      add("read", "Read the rule", `The rule is the same for every point. What does it do to the flag?`, { dur:900, ask:{ ms:900, q:`${moRule(R.m)} slides every point…`, ok:"a", opts:shufBy(q, uniq(o), "rd"), why:{ a:`Yes. Adding ${vs(v[0])} to ${LV("x")} moves it ${v[0] > 0 ? "right" : "left"}, and adding ${vs(v[1])} to ${LV("y")} moves it ${v[1] > 0 ? "up" : "down"}.`, b:"That is the way back. A bigger x is further right, and a bigger y is further up.", c:"The first number is for x, which goes across. The second is for y, which goes up and down.", d:`Check the second number: y ${v[1] > 0 ? "gets bigger, so the flag goes up" : "gets smaller, so the flag goes down"}.` } }, w:[{ h:moRule(R.m) }] });
    }
    addPaper(add, q, R, set);
    addLand(add, q, R, set, `The sheet will slide ${w}. Follow ${s3 ? "the dot" : "one corner"} and click where it will be.`);
    add("go", s3 ? "Slide it" : "Slide it (translate)", "", { dur:2900, lin:true, tipNow:() => `${v[0] && v[1] ? "Across first, then up or down. " : ""}${s3 ? "" : DASH}${landV()}`, say:s3 ? `The flag slid ${w}. Another word for a slide is a <b>translation</b>.` : `${bB(PN("P", P))} lands on ${gG(PN(PM, A))}.`, w:s3 ? [SENT(`The flag slides ${w}.`)] : [slideRows(q, R)] });
    if(s3){
      add("each", "Every corner", "Count the squares for each corner. The arrows are all the same.", { dur:1300, say:`Every corner moved ${w}.`, w:[SENT(`Every corner moves ${w}.`)] });
      add("same", "What stayed the same?", "Compare the two flags.", { dur:500, ask:{ ms:900, q:"After a slide, what is the same as before?", ok:"a", opts:shufBy(q, [["a", "Its size, its shape and the way it faces"], ["b", "Only its size"], ["c", "Its place on the grid"]], "sm"), why:{ a:"Yes. Only its place has changed.", b:"Its shape is the same too, and it still faces the same way.", c:"Its place is the one thing that has changed." } }, w:[{ sent:"Size, shape and direction stay the same. Only the place changes.", gate:"same" }] });
    } else {
      if(q.as !== "rule"){
        const o = [["a", moRule(SL(v[0], v[1]), true)], ["b", moRule(SL(-v[0], -v[1]), true)], ["c", moRule(SL(v[1], v[0]), true)], ["d", pairI(`${vs(v[0])}${LV("x")}`, `${vs(v[1])}${LV("y")}`)]];
        add("rule", "Find the rule", "Look down the record. The same thing happened to every point.", { dur:600, ask:{ ms:1200, q:`Every point ${pairI(LV("x"), LV("y"))} went to…`, ok:"a", opts:shufBy(q, uniq(o), "ru"), why:{ a:`Yes: ${EQ(`${vs(P[0])} ${v[0] < 0 ? MINUS : "+"} ${vs(Math.abs(v[0]))} = ${vs(A[0])}`)} and ${EQ(`${vs(P[1])} ${v[1] < 0 ? MINUS : "+"} ${vs(Math.abs(v[1]))} = ${vs(A[1])}`)}.`, b:"Those are the moves back to the start.", c:"Across changes x, and up or down changes y. These two are the wrong way round.", d:"A slide adds the same amount to every point. It doesn’t multiply." } }, w:[{ h:`${LV("x")}: ${vs(P[0])} ${v[0] < 0 ? MINUS : "+"} ${vs(Math.abs(v[0]))} = ${gG(vs(A[0]))}`, gate:"rule" }, { h:`${LV("y")}: ${vs(P[1])} ${v[1] < 0 ? MINUS : "+"} ${vs(Math.abs(v[1]))} = ${gG(vs(A[1]))}`, gate:"rule" }, { h:moRule(R.m), gate:"rule", ans:true }] });
      }
      if(q.T) add("test", "Test it", "T isn’t on the flag, but the sheet covers the whole plane.", { dur:700, ask:askP(q, `Where does the rule send ${PNB("T", q.T)}?`, R.TA, `Yes: ${EQ(`${vs(q.T[0])} ${v[0] < 0 ? MINUS : "+"} ${vs(Math.abs(v[0]))} = ${vs(R.TA[0])}`)} and ${EQ(`${vs(q.T[1])} ${v[1] < 0 ? MINUS : "+"} ${vs(Math.abs(v[1]))} = ${vs(R.TA[1])}`)}. The rule works for every point, not only the flag.`, [[subV(q.T, v), "That goes the other way."], [addV(q.T, [v[1], v[0]]), "The two numbers are the wrong way round."], [addV(q.T, [v[0], -v[1]]), "Check the second number: up adds, down takes away."], [addV(q.T, [-v[0], v[1]]), "Check the first number: right adds, left takes away."]], "te") });
    }
    add("live", "Explore", s3 ? "Drag the sheet anywhere. What never changes?" : "Drag the sheet anywhere. The rule changes, but it is always one rule for every point.", { side:slideCard, sideKey:"live" });
  }
  const PNB = (n, p) => `<span class="nw">${PN(n, p)}</span>`;
  function stepsTwo(add, q, R, set){
    const s3 = is3(q), v = q.v, u = q.u, s = addV(v, u), P = R.z.P, B = R.a.P, A = R.w.P;
    addLand(add, q, R, set, `First ${wayW(v)}, then ${wayW(u)}. Click where ${DOT(q)} finishes.`);
    add("go", "The first slide", "", { dur:2400, lin:true, tipNow:() => `The sheet slides ${wayW(v)}.`, say:s3 ? `First, ${wayW(v)}.` : `${bB(PN("P", P))} goes to ${PNB("", B)} first.`, w:s3 ? [SENT(`First ${wayW(v)}.`)] : [{ h:() => recT([["P", P, B]].concat(doneS("go2") ? [["", B, A, true]] : [])), tab:true }] });
    add("go2", "The second slide", "", { dur:2400, lin:true, tipNow:() => `Now it slides ${wayW(u)}.${s3 ? "" : ` We only name the last place: it is still ${PM}, even after two slides.`}${landV()}`, say:s3 ? `Then ${wayW(u)}.` : `P finishes at ${gG(PN(PM, A))}.`, w:s3 ? [SENT(`Then ${wayW(u)}.`)] : [] });
    const abs = [Math.sign(s[0]) * (Math.abs(v[0]) + Math.abs(u[0])), Math.sign(s[1]) * (Math.abs(v[1]) + Math.abs(u[1]))];
    add("one", "One slide", "Two slides one after the other. Could one slide do the job?", { dur:600, ask:{ ms:1300, q:"Which one slide does the same job?", ok:"a", opts:shufBy(q, uniq([["a", cap(wayW(s))], ["b", cap(wayW(abs))], ["c", cap(wayW([-s[0], -s[1]]))], ["d", "No single slide can do it"]]), "on"), why:{ a:s3 ? "Yes. Count from the first flag to the last one." : `Yes: ${EQ(`${vs(v[0])} + ${neg(u[0])} = ${vs(s[0])}`)}, so ${wayW([s[0], 0])}, and ${EQ(`${vs(v[1])} + ${neg(u[1])} = ${vs(s[1])}`)}, so ${wayW([0, s[1]])}.`, b:"The two slides pull in different directions, so part of the first one is undone.", c:"That is the slide back to the start.", d:"Look at the first flag and the last one. It still faces the same way, so one slide will do." } }, w:s3 ? [{ sent:`Together: ${wayW(s)}.`, gate:"one" }] : [{ h:`${LV("x")}: ${vs(v[0])} + ${neg(u[0])} = ${O(vs(s[0]))}`, gate:"one" }, { h:`${LV("y")}: ${vs(v[1])} + ${neg(u[1])} = ${O(vs(s[1]))}`, gate:"one" }, { h:moRule(R.m), gate:"one", ans:true }] });
    add("ord", "Swap them", "Imagine the second slide going first.", { dur:600, ask:{ ms:1600, q:"Do the slides in the other order. Same finish?", ok:"y", opts:[["y", "Yes, the same place"], ["n", "No, somewhere else"]], why:{ y:"Yes. The two routes make a parallelogram, and they meet at the same corner.", n:"Watch the other route. Both of them add the same amounts, so they meet at the same corner." } }, w:[{ sent:"For two slides, the order doesn’t matter.", gate:"ord" }] });
    add("live", "Explore", "Change either slide. When do two slides bring the flag home?", { side:twoCard, sideKey:"live" });
  }
  function stepsSback(add, q, R, set){
    const s3 = is3(q), v = q.v, P = R.z.P, A = R.w.P, b = [-v[0], -v[1]]; R.back = true;
    add("undo", "How do you undo it?", s3 ? `The flag has already slid ${wayW(v)}. This is where it finished.` : `${PM} is where P finished, after a slide of ${wayW(v)}.`, { dur:800, ask:{ ms:900, q:"What takes the flag back to where it started?", ok:"a", opts:shufBy(q, uniq([["a", cap(wayW(b))], ["b", cap(wayW(v)) + " again"], ["c", cap(wayW([b[1], b[0]]))], ["d", cap(wayW([b[0], v[1]]))]]), "un"), why:{ a:"Yes. Each part is undone by going the same distance the other way.", b:"That goes on in the same direction, further from the start.", c:"Across undoes across, and up or down undoes up or down.", d:"Both parts have to be undone, not just the first." } }, w:s3 ? [{ sent:`To undo it, slide ${wayW(b)}.`, gate:"undo" }] : [{ h:() => recT([["P", doneS("go") ? P : null, A]]), tab:true }] });
    addLand(add, q, R, set, `Click where ${DOT(q)} was before the slide.`);
    add("go", "Slide it back", "", { dur:2700, lin:true, tipNow:() => `The sheet slides ${wayW(b)}.${landV()}`, say:s3 ? "This is where it started." : `P was at ${bB(PT(P))}.`, w:s3 ? [] : [{ h:`${LV("x")}: ${vs(A[0])} ${b[0] < 0 ? MINUS : "+"} ${vs(Math.abs(b[0]))} = ${bB(vs(P[0]))}` }, { h:`${LV("y")}: ${vs(A[1])} ${b[1] < 0 ? MINUS : "+"} ${vs(Math.abs(b[1]))} = ${bB(vs(P[1]))}` }] });
    if(!s3) add("chk", "Check it", "Make the first slide again from where we think P was.", { dur:900, say:`${EQ(`${vs(P[0])} ${v[0] < 0 ? MINUS : "+"} ${vs(Math.abs(v[0]))} = ${vs(A[0])}`)} ✓ and ${EQ(`${vs(P[1])} ${v[1] < 0 ? MINUS : "+"} ${vs(Math.abs(v[1]))} = ${vs(A[1])}`)} ✓`, w:[{ h:`${LV("x")}: ${vs(P[0])} ${v[0] < 0 ? MINUS : "+"} ${vs(Math.abs(v[0]))} = ${vs(A[0])} ✓` }, { h:`${LV("y")}: ${vs(P[1])} ${v[1] < 0 ? MINUS : "+"} ${vs(Math.abs(v[1]))} = ${vs(A[1])} ✓` }] });
    add("live", "Explore", "Drag the sheet, then ask: what would undo that?", { side:slideCard, sideKey:"live" });
  }

  /* ---------------- 2 · flip ---------------- */
  const signW = (ax) => ax === "x" ? `${LV("x")} stays the same and ${LV("y")} changes sign` : `${LV("y")} stays the same and ${LV("x")} changes sign`;
  const flipOpts = ax => [[ax, cap(ax === "x" ? "x stays, y changes sign" : "y stays, x changes sign")], [ax === "x" ? "y" : "x", cap(ax === "x" ? "y stays, x changes sign" : "x stays, y changes sign")], ["b", "Both change sign"], ["s", "They swap places"]].map(([v, t]) => [v, t.replace(/\b([xy])\b/gi, m => LV(m.toLowerCase()))]);
  function stepsFlip(add, q, R, set){
    const s3 = is3(q), ax = q.ax, ot = ax === "x" ? "y" : "x", P = R.z.P, A = R.w.P, i = ax === "x" ? 1 : 0, dd = Math.abs(P[i] - q.k), side = s3 ? ["one side", "the other side"] : ax === "x" ? (P[1] > 0 ? ["above", "below"] : ["below", "above"]) : (P[0] > 0 ? ["to the right of", "to the left of"] : ["to the left of", "to the right of"]);
    if(q.as === "rule") add("read", "Read the rule", "Which axis is the mirror?", { dur:900, ask:{ ms:900, q:`${moRule(R.m)} is a flip in…`, ok:"a", opts:shufBy(q, [["a", `The ${ax}‑axis`], ["b", `The ${ot}‑axis`], ["c", "Both axes at once"]], "rd"), why:{ a:`Yes. ${cap(ax)} stays the same, so the point moves straight ${ax === "x" ? "up or down, across the x‑axis" : "left or right, across the y‑axis"}.`, b:`In that mirror, ${ot} would stay the same. Here it is ${ax} that stays.`, c:"Then both numbers would change sign." } }, w:[{ h:moRule(R.m) }] });
    addPaper(add, q, R, set);
    addLand(add, q, R, set, s3 ? "The dashed line is the mirror. Click where the dot will land." : `The ${ax}‑axis is the mirror. Click where P will land.`);
    add("go", s3 ? "Flip it" : "Flip it (reflect)", "", { dur:2600, lin:true, tipNow:() => `The sheet turns over. The mirror line doesn’t move.${landV()}`, say:s3 ? "The flag is flipped over the mirror line. Another word for a flip is a <b>reflection</b>." : `${bB(PN("P", P))} lands on ${gG(PN(PM, A))}.`, w:s3 ? [SENT("The flag flips over the mirror line.")] : [slideRows(q, R)] });
    add("across", "Straight across", "Join each corner to its image. The mirror cuts every join in half, at a right angle.", { dur:1300, say:s3 ? `The dot is ${vs(dd)} ${dd === 1 ? "square" : "squares"} from the mirror. So is its image, on the other side.` : `P is ${vs(dd)} ${side[0]} the ${ax}‑axis, so ${PM} is ${vs(dd)} ${side[1]} it.`, w:[SENT(s3 ? "Each corner and its image are the same distance from the mirror." : `Each point and its image are the same distance from the ${ax}‑axis, straight across it.`)] });
    if(s3) add("same", "What changed?", "Compare the two flags.", { dur:500, ask:{ ms:900, q:"What does a flip change?", ok:"a", opts:shufBy(q, [["a", "It is back to front"], ["b", "It is a different size"], ["c", "It is a different shape"]], "sm"), why:{ a:"Yes. You can’t slide or turn the first flag to make it match.", b:"Count its squares: it is the same size.", c:"Its sides and corners are all the same." } }, w:[{ sent:"Its size and shape stay the same, but it is back to front.", gate:"same" }] });
    else {
      if(q.as !== "rule") add("what", "Which number changed?", "Look down the record.", { dur:500, ask:{ ms:1100, q:`Flip in the ${ax}‑axis. What happens to the coordinates?`, ok:ax, opts:shufBy(q, flipOpts(ax), "wh"), why:{ [ax]:`Yes. The ${ax}‑axis is the mirror, so ${ax === "x" ? "points move straight up or down" : "points move straight left or right"}. Only ${ot} changes.`, [ot]:`It is easy to think that flipping in the ${ax}‑axis changes ${ax}. But the ${ax}‑axis stays still, and points move ${ax === "x" ? "up or down" : "left or right"} across it.`, b:"Only one of them changes. Check the record.", s:"Look again: the numbers are still in the same places." } }, w:[{ h:moRule(R.m), gate:"what", ans:true }] });
      if(q.T){ const on = q.T[i] === 0; add("test", on ? "A point on the mirror" : "Test it", on ? `T is on the ${ax}‑axis.` : "T isn’t on the flag, but the sheet covers the whole plane.", { dur:700, ask:askP(q, `Where does ${PNB("T", q.T)} go?`, R.TA, on ? `Yes. It is on the mirror, so it doesn’t move. The rule agrees: 0 has no sign to change.` : `Yes. ${cap(signW(ax))}.`, [[moAt(FL(ot), q.T), `That is a flip in the ${ot}‑axis.`], [moAt(TN(180), q.T), "Only one of the numbers changes sign."], [[q.T[1], q.T[0]], "The numbers don’t swap places."], [[q.T[0] + (ax === "x" ? 0 : 1), q.T[1] + (ax === "x" ? 1 : 0)], "It is no distance from the mirror, so it stays no distance from it."], [[0, 0], "Only a point that starts at the origin stays there."]], "te") }); }
    }
    add("live", "Explore", s3 ? "Drag the flag, or drag the mirror. Can the flag touch its image?" : "Drag the flag about. Change the mirror. Where do the flag and its image meet?", { side:flipCard, sideKey:"live" });
  }
  function stepsFback(add, q, R, set){
    const ax = q.ax, ot = ax === "x" ? "y" : "x", P = q.P, A = R.A, st = ax === "x" ? P[0] : P[1], known = ax === "x" ? A[1] : A[0], a_ = LV("a"), b_ = LV("b");
    add("stay", "What stays the same?", `P and ${PM} are on opposite sides of the ${ax}‑axis.`, { dur:900, ask:{ ms:900, q:`Flip in the ${ax}‑axis. Which coordinate is the same for both?`, ok:ax, opts:[["x", LV("x")], ["y", LV("y")]], why:{ [ax]:`Yes. Points move straight ${ax === "x" ? "up or down" : "across"}, so ${ax} stays the same.`, [ot]:`The ${ot}‑coordinate is the one that changes sign. The ${ax}‑axis is the mirror.` } }, w:[{ h:`${ax === "x" ? `P${pairI(vs(P[0]), a_)}` : `P${pairI(a_, vs(P[1]))}`} ${arrR} ${ax === "x" ? `${PM}${pairI(b_, vs(A[1]))}` : `${PM}${pairI(vs(A[0]), b_)}`}` }, { h:`${b_} = ${gG(vs(st))}`, gate:"stay", ans:true }] });
    add("oth", "The other one", "Now the coordinate that changes sign.", { dur:600, ask:{ ms:1100, q:`So what is ${a_}?`, ok:"a", opts:shufBy(q, uniq([["a", vs(-known)], ["b", vs(known)], ["c", vs(st)], ["d", vs(-st)]]), "ot"), why:{ a:`Yes. ${PM} is ${vs(Math.abs(known))} on one side of the ${ax}‑axis, so P is ${vs(Math.abs(known))} on the other.`, b:`Then P and ${PM} would be on the same side of the mirror.`, c:`That is ${b_}, the coordinate that stays the same.`, d:`${a_} is matched with ${vs(known)}, not with ${vs(st)}.` } }, w:[{ h:`${a_} = ${gG(vs(-known))}`, gate:"oth", ans:true }] });
    add("go", "Check it", "Flip the sheet, and P lands where it should.", { dur:2300, lin:true, say:`${bB(PN("P", P))} lands on ${gG(PN(PM, A))} ✓`, w:[{ h:`${PN("P", P)} ${arrR} ${PN(PM, A)} ✓` }] });
    add("live", "Explore", "Drag P. Which coordinate do P and its image share?", { side:flipCard, sideKey:"live" });
  }

  /* ---------------- 3 · turn ---------------- */
  const turn3 = d => { const a = Math.abs(d); return a === 180 ? "a half turn" : `a ${a === 90 ? "quarter" : "three-quarter"} turn ${d > 0 ? "anticlockwise" : "clockwise"}`; };
  const deg4 = d => { const r = ((d % 360) + 360) % 360; return r === 270 ? -90 : r; };   // the short way: 90, -90, 180 or 0
  const ruleWhy = d => ({ "90":"a quarter turn anticlockwise", "-90":"a quarter turn clockwise", "180":"a half-turn" })[d];
  function ruleOpts(d){ const e = deg4(d), o = [["a", TN(e)]].concat([90, -90, 180].filter(x => x !== e).map((x, i) => ["bc"[i], TN(x)])); return { o:o.map(([v, m]) => [v, moRule(m, true)]).concat([["d", pairI(LV("y"), LV("x"))]]), why:{ b:`That is ${ruleWhy([90, -90, 180].filter(x => x !== e)[0])}.`, c:`That is ${ruleWhy([90, -90, 180].filter(x => x !== e)[1])}.`, d:`That swaps the numbers and changes no signs. It is a flip, in the slanted line ${LV("y")}\u00a0=\u00a0${LV("x")}.` } }; }
  function stepsTurn(add, q, R, set){
    const s3 = is3(q), d = q.d, e = deg4(d), P = R.z.P, A = R.w.P, tn = s3 ? turn3(d) : turnW(d), big = Math.abs(d) > 360, ab = "about the origin";
    if(big) add("more", "More than a full turn", "A full turn is 360°, and it brings everything home.", { dur:900, ask:{ ms:1000, q:`${turnW(d)} ends in the same place as…`, ok:"a", opts:shufBy(q, uniq([["a", turnW(d > 0 ? d - 360 : d + 360)], ["b", turnW(d > 0 ? 360 - d : -360 - d)], ["c", "270° " + (d > 0 ? "anticlockwise" : "clockwise")], ["e", "0°: it comes home"]]).filter((o, i, L) => L.findIndex(x => x[1] === o[1]) === i), "mo"), also:Math.abs(d) === 540 ? ["b"] : null, why:{ a:`Yes: ${EQ(`${vs(Math.abs(d))} ${MINUS} 360 = ${vs(Math.abs(d) - 360)}`)}.`, b:Math.abs(d) === 540 ? "Yes: half a turn is the same either way." : "Take off a full turn, but keep turning the same way.", c:`${EQ(`270 + 360 = 630`)}, not ${vs(Math.abs(d))}.`, e:`Only 360° and its multiples come home.` } }, w:[{ h:`${vs(Math.abs(d))}° ${MINUS} 360° = ${vs(Math.abs(d) - 360)}°`, gate:"more" }] });
    addPaper(add, q, R, set);
    addLand(add, q, R, set, s3 ? `The sheet will make ${tn} about the pin. Click where the dot will land.` : `The sheet will turn ${tn} ${ab}. Click where P will land.`);
    add("go", s3 ? "Turn it" : "Turn it (rotate)", "", { dur:big ? 4200 : 3000, lin:true, tipNow:() => `${s3 ? "The pin holds one point still." : "The pin is at the origin. P stays the same distance from it."}${landV()}`, say:s3 ? `The flag has made ${tn} (${vs(Math.abs(d))}°). Another word for a turn is a <b>rotation</b>.` : `${bB(PN("P", P))} lands on ${gG(PN(PM, A))}.`, w:s3 ? [SENT(`The flag makes ${tn} about the pin.`)] : [slideRows(q, R)] });
    if(!s3){
      const ways = [["a", cap(pathT(P, e))], ["b", cap(pathT(P, e === 180 ? 90 : -e))], ["c", cap(pathT(P, e === 180 ? -90 : 180))], ["d", cap(pathW(P)) + ", as before"]];
      add("path", "Turn the path", `The path from the origin to P is ${pathW(P)}. It is drawn on the sheet, so it turns too.`, { dur:900, ask:{ ms:1900, q:`After the turn, the path to ${PM} is…`, ok:"a", opts:shufBy(q, uniq(ways), "pa"), why:{ a:`Yes. ${P[0] > 0 ? "Right" : "Left"} turns into ${pathT([Math.sign(P[0]), 0], e).split("\u00a0")[0]}, and ${P[1] > 0 ? "up" : "down"} turns into ${pathT([0, Math.sign(P[1])], e).split("\u00a0")[0]}.`, b:"That is a turn the other way, or by a different amount.", c:"That is a different turn.", d:"The path is on the sheet, so its directions turn as well." } }, w:[SENT(`Path to P: ${pathW(P)}.`), { sent:`Path to ${PM}: ${pathT(P, e)}.`, gate:"path" }] });
      const ro = ruleOpts(d);
      add("what", "Find the rule", "Look down the record. What has happened to the two numbers?", { dur:600, ask:{ ms:1000, q:`${pairI(LV("x"), LV("y"))} goes to…`, ok:"a", opts:shufBy(q, ro.o, "wh"), why:Object.assign({ a:e === 180 ? "Yes. Every direction is reversed, so both numbers change sign." : `Yes. The number across becomes the number ${e > 0 ? "up" : "down"}, and the number up becomes the number ${e > 0 ? "left" : "right"}.` }, ro.why) }, w:[{ h:moRule(TN(e)), gate:"what", ans:true }] });
    }
    const half = Math.abs(d) % 360 === 180, oth = s3 ? (half ? "a half turn the other way" : turn3(d > 0 ? d - 360 : d + 360)) : turnO(d);
    if(!half && !big || half && !big) add("name", "Its other name", half ? "Half a turn one way, or half a turn the other way." : "You could have gone round the other way.", { dur:600, ask:half ? { ms:1500, q:`Turn it 180° the other way instead. Does ${DOT(q)} land in the same place?`, ok:"y", opts:[["y", "Yes, the same place"], ["n", "No, the opposite place"]], why:{ y:"Yes. That is why nobody says which way for 180°.", n:"Halfway round is halfway round, whichever way you go." } } : { ms:1700, q:s3 ? "Which turn the other way lands in the same place?" : `Which ${d > 0 ? "clockwise" : "anticlockwise"} turn does the same job?`, ok:"a", opts:shufBy(q, s3 ? [["a", cap(oth)], ["b", cap(turn3(-d))], ["c", "A half turn"]] : [["a", cap(oth)], ["b", cap(turnW(-d))], ["c", "180°"]], "nm"), why:{ a:`Yes: ${EQ(`${vs(Math.abs(d))} + ${vs(360 - Math.abs(d))} = 360`)}. Both names are right, so say whichever you like.`, b:"The same size the other way lands on the opposite side.", c:"Half a turn lands somewhere else." } }, w:[{ sent:half ? "180° is the same either way." : `${s3 ? cap(tn) : turnW(d)} is the same as ${oth}.`, gate:"name" }] });
    if(s3) add("same", "What stayed the same?", "Compare the two flags.", { dur:500, ask:{ ms:900, q:"What does a turn change?", ok:"a", opts:shufBy(q, [["a", "Only its place and the way it points"], ["b", "It is back to front"], ["c", "It is a different size"]], "sm"), why:{ a:"Yes. Its size and shape are the same, and it isn’t back to front.", b:"Turn the first flag in your mind: it fits on the second one without turning it over.", c:"Count its squares: it is the same size." } }, w:[{ sent:"Its size and shape stay the same.", gate:"same" }] });
    else if(!big && (q.lvl === "a" || q.lvl === "b")) add("round", "All the way round", "Four quarter turns bring it home.", { dur:1700, say:`P goes ${[0, 1, 2, 3].map(i => PB(moAt(TN(90 * i), P))).join(", then ")}, and home again.`, w:[{ h:recT([["90°", P, moAt(TN(90), P)], ["180°", P, moAt(TN(180), P)], ["270°", P, moAt(TN(270), P)]], ["P", "anticlockwise"]), tab:true }] });
    else if(q.T) add("test", "Test it", "T isn’t on the flag, but the sheet covers the whole plane.", { dur:700, ask:askP(q, `Where does ${PNB("T", q.T)} go?`, R.TA, `Yes: ${moRule(TN(e))}.`, [[moAt(TN(e === 180 ? 90 : -e), q.T), e === 180 ? "That is a quarter turn anticlockwise." : "That is the same turn the other way."], [moAt(TN(e === 180 ? -90 : 180), q.T), e === 180 ? "That is a quarter turn clockwise." : "That is a half-turn."], [[q.T[1], q.T[0]], "The numbers swap, but one of them has to change sign as well."]], "te") });
    add("live", "Explore", s3 ? "Drag the sheet round, or drag the pin somewhere else." : "Drag the sheet round. It says where P is at every quarter turn.", { side:turnCard, sideKey:"live" });
  }
  function stepsTback(add, q, R, set){
    const s3 = is3(q), d = q.d, P = R.z.P, A = R.w.P, e = deg4(d), tn = s3 ? turn3(d) : turnW(d), half = Math.abs(d) % 360 === 180, T = x => s3 ? cap(turn3(x)) : cap(turnW(x)); R.back = true;
    add("undo", "How do you undo it?", s3 ? `The flag has already made ${tn} about the pin.` : `${PM} is where P finished, after a turn of ${tn} about the origin.`, { dur:800, ask:{ ms:900, q:"What takes the flag back to where it started?", ok:"a", also:half ? null : ["b"], opts:shufBy(q, half ? [["a", "Another half-turn"], ["c", T(90)], ["d", T(-90)]] : [["a", T(-d)], ["b", T(d > 0 ? 360 - d : -360 - d)], ["c", T(d) + " again"], ["d", s3 ? "A half turn" : "180°"]], "un"), why:half ? { a:"Yes. Two halves make a full turn.", c:"That only goes part of the way.", d:"That only goes part of the way." } : { a:"Yes: the same turn the other way.", b:"Yes: carry on until it has made a full turn.", c:`Then it would have turned ${vs(2 * Math.abs(d))}° altogether.`, d:"Then it would still be a quarter turn out." } }, w:s3 ? [{ sent:`Undo it with ${half ? "another half turn" : turn3(-d)}.`, gate:"undo" }] : [{ h:() => recT([["P", doneS("go") ? P : null, A]]), tab:true }] });
    addLand(add, q, R, set, `Click where ${DOT(q)} was before the turn.`);
    add("go", "Turn it back", "", { dur:2900, lin:true, tipNow:() => `The sheet ${s3 ? `makes ${turn3(-d)}` : `turns ${turnW(-d)}`}.${landV()}`, say:s3 ? "This is where it started." : `P was at ${bB(PT(P))}.`, w:s3 ? [] : [SENT(`Path to ${PM}: ${pathW(A)}. Turned back: ${pathT(A, deg4(-d))}.`)] });
    if(!s3) add("chk", "Check it", "Make the first turn again from where we think P was.", { dur:1100, say:`${moRule(TN(e))} sends ${bB(PT(P))} to ${gG(PT(moAt(TN(e), P)))} ✓`, w:[{ h:`${moRule(TN(e))}` }, { h:`${PT(P)} ${arrR} ${PT(A)} ✓` }] });
    add("live", "Explore", s3 ? "Drag the sheet round, or drag the pin somewhere else." : "Drag the sheet round. It says where P is at every quarter turn.", { side:turnCard, sideKey:"live" });
  }

  /* ---------------- 4 · which move? ---------------- */
  const say3 = (q, m) => is3(q) ? (m.t === "s" ? `slide ${wayW(m.v)}` : m.t === "f" ? "flip over the mirror line" : `${turn3(m.d)} about the pin`) : moSay(m);
  const KW = { s:["Slide", "translation"], f:["Flip", "reflection"], r:["Turn", "rotation"] };
  function stepsName(add, q, R, set){
    const s3 = is3(q), m = R.m, over = m.t === "f", z = R.z, w = R.w, T = m.t;
    add("b2f", "Back to front?", "Look at the two flags before you decide anything else.", { dur:900, ask:{ ms:600, q:"Has the flag gone back to front?", ok:over ? "y" : "n", opts:[["y", "Yes"], ["n", "No"]], why:{ y:over ? "Yes. Only a flip can do that." : "Turn your head until the pole is upright on both. The pennant is on the same side each time.", n:over ? "Turn your head until the pole is upright on both. The pennant is on the other side now." : "Right. So the sheet wasn’t turned over." } }, w:s3 ? [] : [{ h:recF(z, w, true), tab:true }] });
    add("kind", "What kind of move?", "Now look at which way the flag points.", { dur:500, ask:{ ms:600, q:"So it was…", ok:T, opts:[["s", "A slide"], ["f", "A flip"], ["r", "A turn"]], why:{ s:T === "s" ? "Yes. It still points the same way, and it isn’t back to front." : T === "f" ? "A slide can’t turn a flag back to front." : "After a slide it would still point the same way.", f:T === "f" ? "Yes. It is back to front, so the sheet was turned over." : "It isn’t back to front, so it wasn’t flipped.", r:T === "r" ? "Yes. It points a different way, but it isn’t back to front." : T === "f" ? "A turn can’t make it back to front." : "It still points the same way, so it hasn’t turned." } }, w:[{ sent:over ? "Back to front, so it is a flip." : T === "s" ? "Not back to front, and it points the same way, so it is a slide." : "Not back to front, but it points a different way, so it is a turn.", gate:"kind" }] });
    let A;
    if(T === "s"){ const v = m.v; A = { q:"Slide it how far?", ok:"a", opts:uniq([["a", cap(wayW(v))], ["b", cap(wayW([-v[0], -v[1]]))], ["c", cap(wayW([v[1], v[0]]))], ["d", cap(wayW([v[0], -v[1]]))]]), why:{ a:s3 ? "Yes. Follow one corner and count." : `Yes: from ${PT(z.P)} to ${PT(w.P)} is ${vs(v[0])} across and ${vs(v[1])} up.`, b:"That goes from the image back to the start.", c:"Those are the wrong way round: count across first.", d:"Check up and down." } }; }
    else if(T === "f"){ const ot = m.ax === "x" ? "y" : "x"; A = s3 ? { q:"Which line is the mirror?", ok:"a", opts:[["a", R.lineA], ["b", R.lineB]].sort((p, q2) => p[1] < q2[1] ? -1 : 1), why:{ a:"Yes. Each corner and its image are the same distance from it.", b:"Measure from one corner to that line, and from its image. They aren’t the same." } } : { q:"Which mirror?", ok:"a", opts:[["a", `The ${m.ax}‑axis`], ["b", `The ${ot}‑axis`], ["c", "Either one would do"]], why:{ a:`Yes. Each point moved straight ${m.ax === "x" ? "up or down across the x‑axis" : "left or right across the y‑axis"}, and ${ot} changed sign.`, b:`Then ${ot} would stay the same, and ${m.ax} would change sign.`, c:"They land in different places. Check the record." } }; }
    else { const e = m.d, half = e === 180, L = s3 ? [["a", turn3(e)], ["b", half ? turn3(90) : turn3(e > 0 ? e - 360 : e + 360)], ["c", half ? turn3(-90) : turn3(-e)], ["d", half ? "" : "a half turn"]] : [["a", turnW(e)], ["b", half ? turnW(90) : turnO(e)], ["c", half ? turnW(-90) : turnW(-e)], ["d", half ? "" : "180°"]]; A = { q:s3 ? "How far round the pin, and which way?" : "How far round the origin, and which way?", ok:"a", also:half ? null : ["b"], opts:L.filter(o => o[1]).map(([v, t]) => [v, cap(t)]), why:{ a:half ? "Yes. It is halfway round, and either way will do." : `Yes. And ${s3 ? turn3(e > 0 ? e - 360 : e + 360) : turnO(e)} is right as well.`, b:half ? "That is only a quarter of the way round." : `Yes. And ${s3 ? turn3(e) : turnW(e)} is right as well.`, c:half ? "That is only a quarter of the way round." : "Follow one corner round. That is the other way.", d:"That would leave the flag pointing the opposite way." } }; }
    if(!(T === "f")) A.opts = shufBy(q, A.opts, "fu"); A.ms = 700;
    add("full", "Say all of it", T === "s" ? "A slide needs a distance and a direction, across and up or down." : T === "f" ? "A flip needs its mirror." : "A turn needs a centre, an angle and a direction.", { dur:500, ask:A, w:[{ sent:() => `${cap(say3(q, m))}${T === "f" && s3 ? `: ${R.lineA}` : ""}.`, gate:"full" }].concat(s3 ? [] : [{ h:moRule(m), gate:"full", ans:true }]) });
    add("chk", "Check with the sheet", "Trace the first flag, make the move, and see where it lands.", { dur:2700, lin:true, say:`${cap(say3(q, m))} ✓`, w:[] });
    add("live", "Explore", "Get the sheet onto the new flag. Any moves you like, in any order.", { side:movesCard, sideKey:"live" });
  }
  const FITN = (q, i) => { const m = S.R.C[i]; return m.t === "s" ? `slide ${wayW(m.v)}` : m.t === "f" ? `flip in the ${m.ax}‑axis` : m.d === 180 ? "half-turn" : `90° ${m.d > 0 ? "anticlockwise" : "clockwise"}`; };
  function stepsOne(add, q, R, set){
    const n = R.fit.filter(Boolean).length, F = R.C.map((m, i) => i).filter(i => R.fit[i]), nW = ["", "one", "two", "three", "four"][n];
    add("try", "Try every move", `All we know is that ${PNB("P", q.P)} landed on ${PNB(PM, q.A)}. Try each move.`, { dur:900, side:tryOne, sideKey:"try", hands:true, w:[{ h:`${PN("P", q.P)} ${arrR} ${PN(PM, q.A)}` }] });
    add("many", "How many fit?", "", { dur:900, tipNow:() => { const g = (S.votes.try || { done:[] }).done.filter(i => R.fit[i]).length; return `${g >= n ? `You found all ${nW}.` : g ? `You found ${g}. There are ${nW}.` : `There are ${nW}.`} One point can’t tell them apart.`; }, say:`${cap(nW)} different moves take P to ${PM}. One point isn’t enough.`, w:[SENT(`These all fit: ${listAnd(F.map(i => FITN(q, i)))}.`)] });
    add("left", "A second point", `The same move takes ${PNB("Q", q.Q)} to ${PNB("Q\u2032", R.QA)}.`, { dur:900, ask:{ ms:1500, q:`Q goes to ${PB(R.QA)}. Which move is left?`, ok:String(q.w), opts:shufBy(q, F.map(i => [String(i), cap(FITN(q, i))]), "le"), why:Object.fromEntries(F.map(i => [String(i), i === q.w ? `Yes. It takes Q to ${PT(R.im[i])} as well.` : `That one takes Q to ${PT(R.im[i])}.`])) }, w:[{ h:recT([["P", q.P, q.A], ["Q", q.Q, R.QA]]), tab:true }, { sent:`Only one move fits both: ${FITN(q, q.w)}.`, gate:"left" }] });
    add("live", "Explore", `Drag P and ${PM}. How many of the six moves join them?`, { side:oneCard, sideKey:"live" });
  }
  const chainW = (q, L) => `${moSay(L[0]).replace(" about the origin", "")}, then ${moSay(L[1]).replace(" about the origin", "")}`;
  function singleOpts(M){ const m = moOf(M), all = [["x", FL("x")], ["y", FL("y")], ["l", TN(90)], ["r", TN(-90)], ["h", TN(180)]], ok = all.find(([k, n]) => m && sameM(MAT(n), M))[0]; return { ok, all }; }
  function stepsBoth(add, q, R, set){
    const P = R.z.P, B = R.a.P, A = R.w.P, [m1, m2] = R.ms, Z = singleOpts(R.M), nm = { x:"Flip in the x‑axis", y:"Flip in the y‑axis", l:"90° anticlockwise", r:"90° clockwise", h:"180°, a half-turn", l2:"270° clockwise", r2:"270° anticlockwise" }, turned = turnsOver(R.M);
    addLand(add, q, R, set, `First ${moSay(m1)}. Then ${moSay(m2)}. Click where P finishes.`);
    add("go", "The first move", "", { dur:2300, lin:true, tipNow:() => `${cap(moSay(m1))}.`, say:`${bB(PN("P", P))} goes to ${PNB("", B)} first.`, w:[{ h:() => recT([["P", P, B]].concat(doneS("go2") ? [["", B, A, true]] : [])), tab:true }] });
    add("go2", "The second move", "", { dur:2300, lin:true, tipNow:() => `${cap(moSay(m2))}.${landV()}`, say:`P finishes at ${gG(PN(PM, A))}.`, w:[] });
    const pool = Z.ok === "h" ? ["h", "x", "y", "l"] : Z.ok === "l" ? ["l", "l2", "r", "h"] : Z.ok === "r" ? ["r", "r2", "l", "h"] : [Z.ok, Z.ok === "x" ? "y" : "x", "h", "l"], whyN = k => { const M = MAT({ x:FL("x"), y:FL("y"), l:TN(90), r:TN(-90), h:TN(180), l2:TN(90), r2:TN(-90) }[k]); return sameM(M, R.M) ? `Yes. ${turned ? "One flip and a half-turn leave it back to front, so it has to be a flip." : R.ms.every(x => x.t === "f") ? "Flipped over twice, so it isn’t back to front any more. It has to be a turn." : "The two turns add up."}` : turnsOver(M) !== turned ? (turned ? "The last flag is back to front, so it has to be a flip." : "The last flag isn’t back to front, so it can’t be a flip.") : `That takes P to ${PT(mAt(M, P))}.`; };
    add("one", "One move", "Compare the first flag with the last one.", { dur:600, ask:{ ms:1300, q:"Which single move does the same job?", ok:pool[0], also:["l2", "r2"].filter(k => pool.includes(k)), opts:shufBy(q, pool.map(k => [k, nm[k]]), "si"), why:Object.fromEntries(pool.map(k => [k, whyN(k)])) }, w:[{ h:moRule(R.m), gate:"one", ans:true }] });
    add("ord", "Swap them", "Imagine the second move going first.", { dur:600, ask:{ ms:1700, q:"Make the two moves in the other order. Same finish?", ok:R.same ? "y" : "n", opts:[["y", "Yes, the same place"], ["n", "No, somewhere else"]], why:R.same ? { y:"Yes, for these two. It isn’t true for every pair of moves.", n:"Watch the other route: it ends on the same flag. That isn’t true for every pair of moves." } : { y:"Watch the other route: it ends somewhere else.", n:"Right. The order matters for these two." } }, w:[{ sent:R.same ? "These two can be done in either order." : "The order matters for these two.", gate:"ord" }] });
    add("live", "Explore", "Choose any two moves. Then swap them.", { side:pairCard, sideKey:"live" });
  }
  const mvW = t => `<span class="mvW">${t}</span>`;
  function stepsOrd(add, q, R, set){
    const P = R.z.P, [m1, m2] = R.ms, A = R.w.P, C = R.a2.P, D = R.w2.P, B = R.a.P, sl = m1.v;
    add("guess", "Does the order matter?", "Decide before anything moves.", { dur:700, ask:{ hold:true, keep:true, q:"The same two moves in either order. Do they finish in the same place?", ok:R.same ? "y" : "n", opts:[["y", "Yes, the same place"], ["n", "No, somewhere else"]] }, w:[] });
    add("go", "One order", "", { dur:3900, lin:true, tipNow:() => `${cap(chainW(q, [m1, m2]))}.`, say:`Slide first: P finishes at ${gG(PT(A))}.`, w:[{ h:recT([[mvW("slide"), P, B], [mvW(m2.t === "f" ? "flip" : "turn"), B, A]], ["from", "to"]), tab:true }] });
    add("go2", "The other order", "", { dur:3900, lin:true, tipNow:() => `${cap(chainW(q, [m2, m1]))}.${verdict("guess", { y:"it would be the same", n:"it wouldn’t be the same" }, R.same ? "y" : "n")}`, say:`${m2.t === "f" ? "Flip" : "Turn"} first: P finishes at ${`<b class="cTimes">${PT(D)}</b>`}.${R.same ? " The same place." : ""}`, w:[{ h:recT([[mvW(m2.t === "f" ? "flip" : "turn"), P, C], [mvW("slide"), C, D]], ["from", "to"]), tab:true }] });
    const way = wayW(sl), im = subV(moAt(m2, sl), moAt(m2, [0, 0]));
    add("why2", "Why?", "Think about the slide’s arrow.", { dur:600, ask:{ ms:1300, q:R.same ? "Why does the order make no difference here?" : "Why are they different?", ok:"a", opts:shufBy(q, R.same ? [["a", "The slide goes along the mirror, so the flip leaves it alone"], ["b", "The order never matters"], ["c", "The flag is too small to tell"]] : [["a", `Slide first, and the ${m2.t === "f" ? "flip" : "turn"} changes the slide as well`], ["b", "One of the slides is longer"], ["c", `The ${m2.t === "f" ? "mirror" : "pin"} moved`]], "wy"), why:R.same ? { a:`Yes. ${cap(way)} is still ${way} after the flip.`, b:"It matters for most pairs. Try a slide across the mirror.", c:"Look at one point: it ends in the same place too." } : { a:`Yes. ${cap(way)} becomes ${wayW(im)}. In the other order it stays ${way}.`, b:"Both slides are the same length.", c:`The ${m2.t === "f" ? "mirror" : "origin"} stays still both times.` } }, w:[{ sent:R.same ? "The slide runs along the mirror, so the order doesn’t matter." : `${m2.t === "f" ? "Flipped" : "Turned"}, the slide ${way} becomes ${wayW(im)}. So the order matters.`, gate:"why2" }] });
    add("live", "Explore", "Choose any two moves. Then swap them. When does the order matter?", { side:pairCard, sideKey:"live" });
  }

  /* ---------------- 5 · symmetry ---------------- */
  const nLin = n => n === 0 ? "no lines of symmetry" : n === 1 ? "1 line of symmetry" : `${vs(n)} lines of symmetry`, ordW = n => n === 1 ? "no rotational symmetry" : `rotational symmetry of order ${vs(n)}`;
  const theS = n => n.replace(/^an? /, "the ");
  function stepsShape(add, q, R, set){
    const Z = R.sh, s = R.sy, L = s.L.length, n = s.n, inf = n === Infinity, near = [L, 0, 1, 2, 4, 3, 5, 6, 8].filter((x, i, a) => a.indexOf(x) === i), lo = near.slice(0, 1).concat(near.slice(1).filter(x => Math.abs(x - L) <= (L > 4 ? 4 : 2) || x === 0).slice(0, 3)).sort((a, b) => a - b), it = `<span class="nw">${theS(Z.n)}</span>`;
    if(inf){
      add("eye", "Lines of symmetry", "A line of symmetry is a fold line: one half lands exactly on the other.", { dur:800, ask:{ hold:true, keep:true, q:"How many ways can you fold a circle in half?", ok:"i", opts:[["2", "2"], ["4", "4"], ["8", "8"], ["i", "As many as you like"]] }, w:[] });
      add("fold", "Fold it", "", { dur:1300, tipNow:() => `Any line through the centre works, so there is no end to them.${verdict("eye", { 2:"2", 4:"4", 8:"8", i:"as many as you like" }, "i")}`, say:"Every line through the centre is a line of symmetry.", w:[SENT("Every line through its centre is a line of symmetry.")] });
      add("spin", "Turn it", "Turn it by any amount at all, and it fits.", { dur:2600, lin:true, say:"It fits after every turn about its centre, however small.", w:[SENT("It fits after any turn about its centre.")] });
    } else {
      add("eye", "Lines of symmetry", "A line of symmetry is a fold line: one half lands exactly on the other. Decide before you fold.", { dur:800, ask:{ hold:true, keep:true, q:`How many lines of symmetry does ${it} have?`, ok:String(L), opts:lo.map(x => [String(x), x === 0 ? "None" : vs(x)]) }, w:[] });
      add("fold", "Fold it", "Click a dashed line to fold along it. Does one half land exactly on the other?", { dur:700, side:foldCard, sideKey:"fold", hands:true });
      add("lines", "Lines of symmetry", "", { dur:900, tipNow:() => `${q.id === "rect" ? "The two halves cut by a diagonal are the same size, but one doesn’t fold onto the other." : q.id === "para" ? "Every line through the centre cuts it into two equal halves, but no fold matches them." : L ? "Each line is an axis of symmetry." : "No fold matches its two halves."}${verdict("eye", Object.fromEntries(lo.map(x => [String(x), x === 0 ? "none" : vs(x)])), String(L))}`, say:`<span class="nw">${cap(theS(Z.n))}</span> has <b>${nLin(L)}</b>.`, w:[SENT(`${cap(theS(Z.n))}: ${nLin(L)}.`)] });
      const no = [n, 1, 2, 4, 3].filter((x, i, a) => a.indexOf(x) === i).slice(0, 4).sort((a, b) => a - b);
      add("turnq", "Now turn it", "Trace it, put a pin in its centre, and turn the tracing all the way round.", { dur:700, ask:{ hold:true, keep:true, q:"In one full turn, how many times does it fit on top of itself?", ok:String(n), opts:no.map(x => [String(x), x === 1 ? "Once, at the end" : `${vs(x)} times`]) }, w:[] });
      add("spin", "All the way round", "", { dur:1800 + 900 * Math.min(n, 6), lin:true, tipNow:() => `${n === 1 ? "Everything fits after a full turn, so that doesn’t count as symmetry." : `It fits every ${vs(360 / n)}°, because ${EQ(`360 ÷ ${vs(n)} = ${vs(360 / n)}`)}.`}${verdict("turnq", Object.fromEntries(no.map(x => [String(x), x === 1 ? "once" : `${vs(x)} times`])), String(n))}`, say:n === 1 ? "It only fits when it gets home. It has <b>no rotational symmetry</b>." : `It fits <b>${vs(n)} times</b>: ${ordW(n)}.`, w:[SENT(n === 1 ? "It only fits after a full turn: no rotational symmetry (order 1)." : `It fits ${vs(n)} times in a full turn: ${ordW(n)}.`)] });
    }
    add("live", "Explore", "Turn the fold line to any angle, or turn the tracing. Then try another shape.", { side:symCard, sideKey:"live" });
  }
  function stepsGraph(add, q, R, set){
    const g = R.g, all = g.t.length === 3, ok = all ? "all" : g.t.length === 1 ? g.t[0] : "none", words = { fy:"flip in the y‑axis", fx:"flip in the x‑axis", h:"half-turn", none:"none of them", all:"all three" }, lv = q.lvl || "a";
    add("eye", "By eye", "Symmetry is a move that changes nothing. Decide before you test it.", { dur:800, ask:{ hold:true, keep:true, q:"Which move leaves the whole graph looking the same?", ok, opts:[["fy", "Flip in the y‑axis"], ["fx", "Flip in the x‑axis"], ["h", "Half-turn about the origin"], ["all", "All three"], ["none", "None of them"]] }, w:g.r ? [] : [{ h:() => tabG(g), tab:true }] });
    add("try", "Test it", "Trace the graph, make each move, and look for a point that misses.", { dur:700, side:tryCard, sideKey:"try", hands:true });
    const pass = g.t.length ? (all ? "All three moves leave it the same." : `Only the ${words[g.t[0]]} leaves it the same.`) : "None of the three leaves it the same.";
    add("sum2", "What we found", "", { dur:900, tipNow:() => `${g.t.length && g.al && !all ? `Why it works for every point: ${g.al}.` : all ? `The equation is the same with ${MINUS}x or ${MINUS}y in it.` : g.none || "A different mirror, or a different pin, might still work."}${verdict("eye", words, ok)}`, say:pass, w:[SENT(g.t.includes("fy") && !all ? `${g.line ? "One" : "Its"} axis of symmetry is the y‑axis, ${LV("x")} = 0.` : g.t.includes("h") && !all ? "It has rotational symmetry of order 2 about the origin." : all ? "Every line through its centre is an axis of symmetry, and it fits after any turn." : "No symmetry in the axes or about the origin.")].concat(g.al && !all ? [{ h:g.al }] : g.al ? [{ h:g.al }] : []) });
    if(g.ax){ const k = g.ax.k; add("where", "Another mirror?", "The mirror doesn’t have to be an axis of the plane.", { dur:600, ask:{ ms:2100, q:"Where could the mirror go?", ok:"a", opts:shufBy(q, uniq([["a", `${Xi} = ${vs(k)}`], ["b", `${Xi} = ${vs(-k)}`], ["c", `${Yi} = ${vs(k)}`], ["d", "Nowhere"]]), "we"), why:{ a:"Yes. Points at the same height are the same distance from it.", b:"That is on the wrong side. Find two points at the same height, and go halfway.", c:"That is a level line. The two sides match left and right, not top and bottom.", d:"Find two points at the same height. What is halfway between them?" } }, w:[{ sent:`Its axis of symmetry is ${LV("x")} = ${vs(k)}.`, gate:"where" }] }); }
    if(g.c) add("where", "Another pin?", "The pin doesn’t have to be at the origin.", { dur:600, ask:{ ms:2300, q:"Where could the pin go for a half\u2011turn?", ok:"a", opts:shufBy(q, uniq([["a", PT(g.c)], ["b", PT([g.c[1], g.c[0]])], ["c", PT([0, -g.c[1]])], ["d", "Nowhere"]]), "we"), why:{ a:g.line ? "Yes. In fact any point on the line will do." : `Yes. The graph was moved up ${vs(g.c[1])}, so its centre moved up ${vs(g.c[1])} too.`, b:"The graph crosses the y‑axis there, not the x‑axis.", c:"Look for the middle of the graph: the part on one side has to land on the part on the other.", d:"Look at the middle of the graph, where the two halves meet." } }, w:[{ sent:`It has rotational symmetry of order 2 about ${PT(g.c)}.`, gate:"where" }] });
    add("live", "Explore", "Drag the mirror or the pin. Choose another graph.", { side:graphCard, sideKey:"live" });
  }
  const tabG = g => `<table class="mvT"><tr><th>${LV("x")}</th>${grPts(g).map(p => `<td>${vs(p[0])}</td>`).join("")}</tr><tr><th>${LV("y")}</th>${grPts(g).map(p => `<td class="a">${vs(p[1])}</td>`).join("")}</tr></table>`;

  /* ---------------- 6 · cut and move ---------------- */
  const cutW = m => m.t === "s" ? `slide ${wayW(m.v)}` : m.t === "f" ? (m.ax === "x" ? "flip it top to bottom" : "flip it left to right") : "a half turn about the dot", seqW = s => s.map(cutW).join(", then "), sqU = n => `${vs(n)} squares`;
  function stepsCut(add, q, R, set){
    const c = R.c, r = c.W.find(w => w.ok), a1 = Math.abs(areaP(c.K)) + Math.abs(areaP(c.M)), pr = P => P.reduce((t, p, i) => t + dist(p, P[(i + 1) % P.length]), 0), J0 = joinP(c.K, c.M).P, J1 = joinP(c.K, moveP(c.M, r.s)).P, p0 = pr(J0), p1 = pr(J1), eqL = Math.abs(p0 - p1) < 1e-6;
    add("cut", "Cut it", `Cut ${c.n} into two pieces along the line.`, { dur:1100, say:`Move one piece to make ${c.to}.`, w:[SENT(`${cap(c.n)}, cut into two pieces.`)] });
    add("try", "Which move?", `Choose a move for the purple piece. Does it make ${c.to}?`, { dur:600, side:tryCut, sideKey:"try", hands:true });
    add("go", "The move that works", `${r.s.length > 1 ? "This one needs two moves. " : ""}The pieces meet edge to edge, with no gap and no overlap.`, { dur:r.s.length > 1 ? 3600 : 2300, lin:true, say:`${cap(seqW(r.s))}: ${c.to}.`, w:[SENT(`${cap(seqW(r.s))}. It makes ${c.to}.`)] });
    add("same", "What stayed the same?", "The same two pieces, in a new place.", { dur:600, ask:{ ms:900, q:"Which of these can’t have changed?", ok:"a", opts:shufBy(q, [["a", "Its area"], ["p", "Its perimeter"], ["n", "Its number of corners"]], "sm"), why:{ a:`Yes: ${sqU(a1)} before and after. Nothing was added or thrown away.`, p:eqL ? "Here it happens to be the same, but that is luck. Different edges are on the outside now." : `Different edges are on the outside now. It was about ${vs(p0, 1)} units round, and now it is about ${vs(p1, 1)}.`, n:"Look at the two shapes. Moving a piece can change that." } }, w:[{ sent:`The area is still ${sqU(a1)}.`, gate:"same" }] });
    add("live", "Explore", "Slide, flip and turn the purple piece. How many different shapes can you make?", { side:cutCard, sideKey:"live" });
  }

  const STEPS = { slide:stepsSlide, two:stepsTwo, sback:stepsSback, flip:stepsFlip, fback:stepsFback, turn:stepsTurn, tback:stepsTback, name:stepsName, one:stepsOne, both:stepsBoth, ord:stepsOrd, shape:stepsShape, graph:stepsGraph, cut:stepsCut };
  function stepsFor(add, q, R, set){ STEPS[q.kind](add, q, R, set); }

  /* =====================================================================
     THE PICTURES
     ===================================================================== */
  const CB_ = COL.start, CV = COL.times, CO = COL.step, CG = COL.ans, CR = COL.red, CM = "#0e7490", AMB = "#f59e0b", TF = "rgba(29,78,216,.16)", PF = "rgba(109,40,217,.2)", GF = "rgba(21,128,61,.18)";
  /* how far a move on a card has got. If something else was pressed on the way, it is finished */
  const tOf = l => S.go && S.live === l ? l.t : Math.round(l.t || 0);
  const spotOn = () => !!(S.q && atRest() && ST[S.step] && ST[S.step].spot), HR = () => clamp(G.u * .55, 9, 15), inBox = (F, p) => p[0] >= F.x && p[0] <= F.R && p[1] >= F.y && p[1] <= F.B;
  const snapG = (F, p) => { const z = snapP(F, p, 1); return [clamp(z[0], Math.ceil(F.x0 + .3), Math.floor(F.x1 - .3)), clamp(z[1], Math.ceil(F.y0 + .3), Math.floor(F.y1 - .3))].map(z0); };
  const WIN = { x0:-6.7, x1:6.7, y0:-6.7, y1:6.7 }, WSH = { x0:-6, x1:6, y0:-6, y1:6 }, WCUT = { x0:-6.8, x1:6.8, y0:-5.2, y1:5.2 };
  const noAx = q => is3(q) || q.kind === "shape" || q.kind === "cut";
  function planeNow(k){
    const q = S.q, W = q.kind === "shape" ? WSH : q.kind === "cut" ? WCUT : WIN, at = j => planeF(boxAt(j), W); let F = at(k);
    if(G.e < 1 && k > 0){ const A = at(k - 1); if(Math.abs(A.x0 - F.x0) + Math.abs(A.x1 - F.x1) + Math.abs(A.y0 - F.y0) + Math.abs(A.y1 - F.y1) + Math.abs(A.h - F.h) + Math.abs(A.y - F.y) > .01) F = planeMix(A, F, ST[k] && ST[k].lin ? ease(seg(G.e, 0, .2)) : ease(seg(G.e, 0, .7))); }
    G.rc = { x0:F.x + 1, x1:F.R - 1, y0:F.y + 1, y1:F.B - 1 }; return F;
  }
  function planeAt(k){ const e = G.e; G.e = 1; const F = planeNow(k); G.e = e; return F; }
  function clipSeg(F, a, b){ let t0 = 0, t1 = 1; const d = [b[0] - a[0], b[1] - a[1]]; for(const [p, q] of [[-d[0], a[0] - F.x], [d[0], F.R - a[0]], [-d[1], a[1] - F.y], [d[1], F.B - a[1]]]){ if(Math.abs(p) < 1e-9){ if(q < 0) return null; continue; } const r = q / p; if(p < 0) t0 = Math.max(t0, r); else t1 = Math.min(t1, r); } return t0 >= t1 ? null : [lerp2(a, b, t0), lerp2(a, b, t1)]; }
  function clipPoly(F, P){ [[0, F.x, 1], [0, F.R, -1], [1, F.y, 1], [1, F.B, -1]].forEach(([i, v, s]) => { const o = []; P.forEach((p, j) => { const q = P[(j + 1) % P.length], a = (p[i] - v) * s >= 0, b = (q[i] - v) * s >= 0; if(a) o.push(p); if(a !== b) o.push(lerp2(p, q, (v - p[i]) / (q[i] - p[i]))); }); P = o; }); return P; }
  const dStr = P => P.map((p, i) => `${i ? "L" : "M"}${f1(p[0])} ${f1(p[1])}`).join("");

  /* ---------------- the tracing paper: fn says where each point of the plane is now; b how far over it has turned (0 front, 1 back) ---------------- */
  const SHEET = 6.35;
  function sheetS(sp, F, fn, o){
    o = o || {}; if(!S.set.sheet && !o.force) return; const s = o.s || SHEET, C = [[-s, -s], [s, -s], [s, s], [-s, s]].map(p => F.P(fn(p))), P = clipPoly(F, C), op = o.o == null ? 1 : o.o; if(P.length < 3 || op <= .01) return;
    const h = o.lift || 0, u = G.u, back = o.back, fill = back ? "#ede9fe" : "#e0f2fe", edge = back ? "#a78bfa" : "#7dd3fc"; let g = "";
    if(h > .01){ const Q = clipPoly(F, C.map(p => [p[0] + u * .5 * h, p[1] + u * .7 * h])); if(Q.length > 2) g += `<path d="${dStr(Q)}Z" fill="#0f172a" opacity="${(.1 * h).toFixed(3)}"/>`; }
    g += `<path d="${dStr(P)}Z" fill="${fill}" fill-opacity=".62" stroke="${edge}" stroke-width="1.8" stroke-linejoin="round"/>`;
    /* the axes that were traced on it */
    if(o.axes !== false && !noAx(S.q)) [[[-s, 0], [s, 0]], [[0, -s], [0, s]]].forEach(([a, b]) => { const z = clipSeg(F, F.P(fn(a)), F.P(fn(b))); if(z) g += `<path d="${dStr(z)}" stroke="${CV}" stroke-width="1.7" stroke-dasharray="7 5" opacity="${(.42 * (o.ax == null ? 1 : o.ax)).toFixed(3)}" fill="none"/>`; });
    sp.push(rawS(o.key || "sheet", g, { z:0, o:op, fi:o.fi }));
  }
  /* a flag. z its points as they are now; o = { c, fill, names:{P:"P(1, 1)"}, dots, o, key } */
  const offF = (z, n) => { const c = [(z.P[0] + z.Q[0] + z.R[0]) / 3, (z.P[1] + z.Q[1] + z.R[1]) / 3], d = [z[n][0] - c[0], c[1] - z[n][1]]; return Math.hypot(...d) < .01 ? [0, -1] : d; };
  function flagS(sp, F, z, o){
    o = o || {}; const u = G.u, key = o.key || "f", c = o.c || CB_, op = o.o == null ? 1 : o.o; if(op <= .01) return;
    const T3 = [z.Q, z.R, z.S].map(F.P), PQ = [F.P(z.P), F.P(z.Q)], out = T3.concat(PQ).some(p => !inBox(F, p)), pen = out ? clipPoly(F, T3) : T3, pl = out ? clipSeg(F, ...PQ) : PQ; if(pen.length > 2) sp.push(pgS(key + "pen", pen, { fill:o.fill || TF, c, sw:Math.max(2, u * .12), o:op, z:o.z || 2, dash:o.dash })); if(pl) sp.push(plS(key + "pole", pl, c, { sw:Math.max(3.6, u * .26), o:op, z:o.z || 2, dash:o.dash }));
    const N = o.names || {}, D = o.dots || Object.keys(N); D.forEach(n => (out && !inBox(F, F.P(z[n]))) || ptS(sp, key + n, F, z[n], { h:N[n] || "", c:o.nc || c, r:u * (n === (o.tr || "P") ? .34 : .24), off:offF(z, n), pri:n === "P" ? 9 : 6, o:op, fs:u * (n === (o.tr || "P") ? 1.02 : .92), z:4 }));
  }
  const mapZ = (z, fn) => { const o = {}; Object.keys(z).forEach(n => { o[n] = fn(z[n]); }); return o; };
  /* what the points are called: before (P, Q, R) and after (P′, Q′, R′), with coordinates on the first one */
  const nmB = (q, z, co) => is3(q) ? {} : { P:co === false || !S.set.co ? "P" : PN("P", z.P), Q:"Q", R:"R" }, nmA = (q, z, co) => is3(q) ? {} : { P:co === false || !S.set.co ? PM : PN(PM, z.P), Q:"Q\u2032", R:"R\u2032" };
  const dotsOf = (q, R) => is3(q) ? [R.tr || "P"] : FN;

  /* a mirror, a pin, an arrow, a cross where the class clicked */
  function mirS(sp, F, ax, k, o){
    o = o || {}; const u = G.u, a = ax === "x" ? [F.x + u * .3, F.Y(k)] : [F.X(k), F.y + u * .3], b = ax === "x" ? [F.R - u * .3, F.Y(k)] : [F.X(k), F.B - u * .3], c = o.c || CM;
    sp.push(rawS(o.key || "mir", `<path d="${dStr([a, b])}" stroke="${c}" stroke-width="${f1(Math.max(5, u * .34))}" opacity=".2" stroke-linecap="round" fill="none"/><path d="${dStr([a, b])}" stroke="${c}" stroke-width="${f1(Math.max(2.6, u * .16))}" stroke-dasharray="${f1(u * .7)} ${f1(u * .36)}" fill="none"/>`, { z:1, o:o.o == null ? 1 : o.o, lines:[{ x1:a[0], y1:a[1], x2:b[0], y2:b[1] }] }));
    if(o.h){ const fs = u * .92, w = txW(o.h, fs, "ui"); const P = ax === "x" ? [[F.x + w / 2 + u * .5, F.Y(k) - u * .5], [F.R - w / 2 - u * .5, F.Y(k) - u * .5], [F.x + w / 2 + u * .5, F.Y(k) + u * 1.2], [F.R - w / 2 - u * .5, F.Y(k) + u * 1.2]] : [[F.X(k) + w / 2 + u * .45, F.B - u * .7], [F.X(k) - w / 2 - u * .45, F.B - u * .7], [F.X(k) + w / 2 + u * .45, F.y + u * 1.1], [F.X(k) - w / 2 - u * .45, F.y + u * 1.1]]; sp.push(txS((o.key || "mir") + "h", P[0][0], P[0][1], o.h, { fs, c, cls:"ui", pri:5, o:o.o == null ? 1 : o.o, alts:P.slice(1).map((p, i) => ({ x:p[0], y:p[1], pen:1 + i })) })); }
  }
  function pinS(sp, F, c, o){ const p = F.P(c), r = G.u * .42; sp.push(rawS((o && o.key) || "pin", `<circle cx="${f1(p[0])}" cy="${f1(p[1])}" r="${f1(r * 1.5)}" fill="#be123c" opacity=".16"/><circle cx="${f1(p[0])}" cy="${f1(p[1])}" r="${f1(r)}" fill="#e11d48" stroke="#fff" stroke-width="2"/><circle cx="${f1(p[0] - r * .28)}" cy="${f1(p[1] - r * .3)}" r="${f1(r * .26)}" fill="#fff" opacity=".85"/>`, { z:4, o:(o && o.o) == null ? 1 : o.o, keep:{ x0:p[0] - r, x1:p[0] + r, y0:p[1] - r, y1:p[1] + r, dot:true } })); }
  const arrS = (sp, key, F, a, b, c, o) => { const A = F.P(a), B = F.P(b); if(dist(A, B) < 3) return; sp.push(linS(key, A, B, c || CO, Object.assign({ sw:Math.max(2.6, G.u * .17), z:3 }, o || {}))); };
  /* the way from p to where the slide takes it, across first; t draws it */
  function legsS(sp, key, F, p, v, t, o){
    o = o || {}; const both = v[0] && v[1], x = both ? ease(seg(t, 0, .5)) : ease(t), y = both ? ease(seg(t, .5, 1)) : ease(t), m = [p[0] + v[0] * (v[0] ? x : 1), p[1]], e = [p[0] + v[0], p[1] + v[1] * y], c = o.c || CO, u = G.u, fs = u * .98, op = o.o == null ? 1 : o.o, I = o.fi ? { fi:o.fi } : {};
    if(v[0] && x > .02) arrS(sp, key + "x", F, p, m, c, { o:op, ...I }); if(v[1] && y > .02 && (!both || t > .5)) arrS(sp, key + "y", F, [p[0] + v[0], p[1]], e, c, { o:op, ...I });
    if(o.nums === false) return; const lab = (k, a, b, h, w) => { const A = F.P(a), B = F.P(b), M = lerp2(A, B, .5), n = Math.abs(A[0] - B[0]) > Math.abs(A[1] - B[1]) ? [0, 1] : [1, 0], W = n[0] ? txW(h, fs) / 2 + u * .4 : u * .78, at = (s, f) => { const m2 = lerp2(A, B, f); return { x:m2[0] + n[0] * W * s, y:m2[1] + n[1] * W * s + fs * .34 }; }, a0 = at(-1, .5); sp.push(txS(key + k, a0.x, a0.y, h, { fs, c, pri:7, o:op * w, ...I, alts:[Object.assign(at(1, .5), { pen:1 }), Object.assign(at(-1, .3), { pen:2 }), Object.assign(at(1, .3), { pen:2.5 }), Object.assign(at(-1, .75), { pen:3 }), Object.assign(at(1, .75), { pen:3.5 }), Object.assign(at(-2, .5), { pen:4 }), Object.assign(at(2, .5), { pen:4.5 }), Object.assign(at(-3, .5), { pen:6 }), Object.assign(at(3, .5), { pen:6.5 })] })); };
    if(v[0] && x > .5) lab("xn", p, [p[0] + v[0], p[1]], vs(Math.abs(v[0])), seg(x, .5, .9)); if(v[1] && y > .5 && (!both || t > .5)) lab("yn", [p[0] + v[0], p[1]], [p[0] + v[0], p[1] + v[1]], vs(Math.abs(v[1])), seg(y, .5, .9));
  }
  function crossS(sp, F, p, c, o){ const A = F.P(p), r = G.u * .42, h = G.u * .1; sp.push(rawS("mark", `<circle cx="${f1(A[0])}" cy="${f1(A[1])}" r="${f1(r * 1.7)}" fill="${c}" opacity=".15"/><path d="M${f1(A[0] - r)} ${f1(A[1] - r)}L${f1(A[0] + r)} ${f1(A[1] + r)}M${f1(A[0] + r)} ${f1(A[1] - r)}L${f1(A[0] - r)} ${f1(A[1] + r)}" stroke="#fff" stroke-width="${f1(h * 2 + 4)}" stroke-linecap="round"/><path d="M${f1(A[0] - r)} ${f1(A[1] - r)}L${f1(A[0] + r)} ${f1(A[1] + r)}M${f1(A[0] + r)} ${f1(A[1] - r)}L${f1(A[0] - r)} ${f1(A[1] + r)}" stroke="${c}" stroke-width="${f1(h * 2)}" stroke-linecap="round"/>`, Object.assign({ z:3, keep:{ x0:A[0] - r, x1:A[0] + r, y0:A[1] - r, y1:A[1] + r } }, o || {}))); }
  /* the path a point takes in a turn */
  function arcP(sp, key, F, c, p, d, t, col, o){ const n = Math.max(6, Math.ceil(Math.abs(d) * t / 5)), P = []; for(let i = 0; i <= n; i++){ const q = F.P(moAt({ t:"r", d:d * t * i / n + 1e-7, c }, p)); P.push(q); } for(let i = 1, run = [P[0]]; i <= n; i++){ const z = clipSeg(F, P[i - 1], P[i]); if(z) run.push(P[i]); if(i === n && run.length > 1) sp.push(plS(key, run, col, Object.assign({ sw:Math.max(2.2, G.u * .13), dash:"7 6", z:2, soft:true }, o || {}))); } }

  /* ---------------- a flag being moved ---------------- */
  const goT = (k, id) => { id = id || "go"; return !atS(k, id) ? 0 : isS(k, id) ? G.e : 1; }, onB = (m, t) => m.t === "f" && t > .5, liftT = t => Math.sin(Math.PI * clamp(t, 0, 1));
  /* the flag's middle, so that a sheet turning over looks bigger towards it and not towards the edge */
  const mPersp = (m, z) => m.t === "f" ? Object.assign({ o:m.ax === "x" ? (z.P[0] + z.R[0]) / 2 : (z.P[1] + z.R[1]) / 2 }, m) : m;
  function movedS(sp, F, z, m, t, o){
    o = o || {}; const mm = mPersp(m, z), fn = p => moPart(mm, p, t), q = S.q; if(t > 0 || o.rest) sheetS(sp, F, fn, { back:onB(m, t) || o.back, lift:liftT(t), o:o.so == null ? 1 : o.so, ax:t >= 1 ? 0 : 1, fi:o.fi });
    if(t > 0) flagS(sp, F, mapZ(z, fn), { key:o.key || "m", c:t >= 1 ? CG : CV, fill:t >= 1 ? GF : PF, names:t >= 1 ? o.names : {}, dots:dotsOf(q, S.R), tr:S.R.tr, o:seg(t, 0, .04), z:3 });
  }
  const swBack = () => S.R.back;
  function landS(sp, F, k){ const v = S.votes.land; if(!v || !atS(k, "land")) return; const go = goT(k), past = atS(k, "go") && !isS(k, "go"); if(past) return; const ok = eqP(v, landOf()); crossS(sp, F, v, go >= .98 ? (ok ? CG : CR) : AMB, { o:1 }); }

  /* one move of the flag: slides, flips, turns, and their opposites */
  function sceneMove(k){
    const q = S.q, R = S.R, F = planeNow(k), sp = [], s3 = is3(q), id = idAt(k), bk = !!R.back, m = R.m, u = G.u, K = q.kind; planeS(sp, F, { axes:!s3 });
    if(id === "live") return liveMove(sp, F, k);
    const t = goT(k), z = R.z, w = R.w, m1 = bk ? moInv(m) : m, zs = bk ? w : z, ze = bk ? z : w, early = q.lvl === "a" || !q.lvl || q.own, done = t >= 1;
    if(m.t === "f") mirS(sp, F, m.ax, m.k, { h:s3 ? "mirror" : "" }); if(m.t === "r"){ arcTurn(sp, F, k, t); pinS(sp, F, m.c); }
    /* the flag where it starts */
    flagS(sp, F, zs, { key:"a", c:bk ? CG : CB_, fill:bk ? GF : TF, names:bk ? nmA(q, w) : nmB(q, z), dots:dotsOf(q, R), tr:R.tr });
    if(k > 0 && t === 0 && early) sheetS(sp, F, p => p, { o:1 });
    const later = atS(k, "go") && !isS(k, "go") ? (isS(k, "across") || isS(k, "path") || isS(k, "round") ? 0 : .5) : 1;
    if(t > 0){ movedS(sp, F, zs, m1, t, { names:bk ? nmB(q, z) : nmA(q, w), so:later }); if(bk && done){ sp.filter(s => /^m(pen|pole|[PQR])/.test(s.k)).forEach(s => { if(s.c) s.c = CB_; if(s.t === "pg") s.fill = TF; }); } }
    /* the way it went */
    const P0 = dotAt(q, R, zs), v = m1.v, afterGo = t > 0;
    if(m.t === "s" && afterGo){ const fade = isS(k, "test") || isS(k, "chk") ? .4 : 1; legsS(sp, "l", F, P0, v, t, { o:fade, fi:[0, .05] }); if(atS(k, "each") && !isS(k, "go") && !isS(k, "live")) ["P", "Q", "R", "S"].filter(n => n !== (R.tr || "P")).forEach(n => legsS(sp, "l" + n, F, zs[n], v, isS(k, "each") ? G.e : 1, { nums:false, o:.55, fi:[0, .05] })); }
    if(isS(k, "chk") && m.t === "s" && bk){ /* forward again */ legsS(sp, "c", F, z.P, m.v, G.e, { c:CG, fi:[0, .05] }); }
    if(m.t === "f" && atS(k, "across") && id !== "live") joinsS(sp, F, z, w, m, isS(k, "across") ? G.e : 1, isS(k, "across") ? 1 : .35);
    if(m.t === "r" && !s3 && atS(k, "path") && !atS(k, "round")) pathS(sp, F, k);
    if(isS(k, "round")) [180, 270].forEach((d, i) => { const y = mapF(z, TN(q.d === 180 && i === 0 ? 90 : q.d === -90 && i === 1 ? 90 : d)), o = seg(G.e, .15 + i * .3, .5 + i * .3); flagS(sp, F, y, { key:"r" + i, c:COL.muted, fill:"rgba(100,116,139,.14)", names:{ P:S.set.co ? PT(y.P) : "" }, dots:["P"], o }); });
    if(isS(k, "test")) testS(sp, F, k);
    landS(sp, F, k);
    return sp;
  }
  /* a point nobody drew: it is on the sheet too */
  function testS(sp, F, k){ const q = S.q, R = S.R, r = rv(k, "test"), m = R.m, at = moPart(m, q.T, r), u = G.u; if(r > 0){ if(m.t === "s") legsS(sp, "t", F, q.T, m.v, r, { fi:[0, .01] }); else if(m.t === "r") arcP(sp, "tarc", F, m.c, q.T, deg4(q.d), r, CO, { o:1 }); else if(!eqP(q.T, R.TA)) sp.push(plS("tj", [F.P(q.T), F.P(at)], CO, { sw:2.4, dash:"6 5", z:2, soft:true })); } ptS(sp, "T", F, q.T, { h:PN("T", q.T), c:CB_, r:u * .34, off:[0, -1], pri:10 }); if(r > .02 && !eqP(q.T, R.TA)) ptS(sp, "T2", F, at, { h:r > .97 ? PN("T\u2032", R.TA) : "", c:r > .97 ? CG : CV, r:u * .34, off:[0, 1], pri:10 }); }
  /* each corner joined to its image: straight across the mirror, the same distance each side */
  function joinsS(sp, F, z, w, m, t, o){
    const u = G.u, i = m.ax === "x" ? 1 : 0, N = is3(S.q) ? ["P", "Q", "R"] : FN;
    N.forEach(n => { const a = z[n], b = w[n], M = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]; if(eqP(a, b)) return; const A = F.P(a), B = F.P(lerp2(a, b, t)); sp.push(plS("j" + n, [A, B], CO, { sw:Math.max(2, u * .12), dash:"6 5", z:2, o:o * (n === (S.R.tr || "P") ? 1 : .6), soft:true, fi:[0, .05] })); if(t < .75) return;
      const g = seg(t, .75, 1) * o, q = u * .5, Mx = F.P(M), s = Math.sign(a[1 - i] - M[1 - i]) || 1, e = i ? [[Mx[0] + q, Mx[1]], [Mx[0] + q, Mx[1] - q], [Mx[0], Mx[1] - q]] : [[Mx[0], Mx[1] - q], [Mx[0] + q, Mx[1] - q], [Mx[0] + q, Mx[1]]]; sp.push(plS("jr" + n, e, CO, { sw:1.8, z:2, o:g, soft:true, fi:[.7, 1] }));
      if(n === (S.R.tr || "P") && o > .5){ const d = Math.abs(a[i] - m.k), fs = u * .98; [["1", a], ["2", b]].forEach(([y, p]) => { const X = F.P([(p[0] + M[0]) / 2, (p[1] + M[1]) / 2]), at2 = (sx, k) => i ? { x:X[0] + sx * u * .75 * k, y:X[1] + fs * .34 } : { x:X[0], y:X[1] + sx * u * .85 * k + fs * .34 }; const c0 = at2(-1, 1); sp.push(txS("jn" + y, c0.x, c0.y, vs(d), { fs, c:CO, pri:7, o:g, fi:[.7, 1], alts:[Object.assign(at2(1, 1), { pen:1 }), Object.assign(at2(-1, 2), { pen:3 }), Object.assign(at2(1, 2), { pen:3 }), Object.assign(at2(-1, 3), { pen:5 }), Object.assign(at2(1, 3), { pen:5 }), Object.assign(at2(-1, 4), { pen:7 }), Object.assign(at2(1, 4), { pen:7 })] })); }); } });
  }
  function arcTurn(sp, F, k, t){ const q = S.q, R = S.R, bk = !!R.back, p = dotAt(q, R, bk ? R.w : R.z), d = bk ? -q.d : q.d, e = Math.abs(d) > 360 ? (d > 0 ? 360 : -360) : d; if(t <= 0 || isS(k, "round")) return; const f = isS(k, "path") || isS(k, "test") ? .35 : 1; arcP(sp, "arc", F, R.m.c, p, Math.abs(d) > 360 ? d : d, Math.abs(d) > 360 ? ease(t) : ease(t), CO, { o:f, fi:[0, .05] }); const c = R.m.c; [p, moAt({ t:"r", d:d * ease(t) + 1e-7, c }, p)].forEach((x, i) => { if(dist(x, c) > .1) sp.push(plS("rad" + i, [F.P(c), F.P(x)], CO, { sw:Math.max(1.8, G.u * .1), z:2, o:.5 * f, soft:true, fi:[0, .05] })); }); }
  /* the path from the origin, across then up, and what it turns into */
  function pathS(sp, F, k){
    const q = S.q, R = S.R, P = R.z.P, r = isS(k, "path") ? rv(k, "path") : 1, a = isS(k, "path") ? G.e : 1, e = deg4(q.d), f = isS(k, "path") ? 1 : isS(k, "what") ? .55 : .3, u = G.u, turn = x => moAt({ t:"r", d:e * r + 1e-7, c:[0, 0] }, x);
    const L = [[0, 0], [P[0], 0], P], leg = (key, X, c, o, h, t) => { [[0, 1], [1, 2]].forEach(([i, j]) => { const g = seg(t, i * .45, .5 + i * .45); if(g > .02) arrS(sp, key + i, F, X[i], lerp2(X[i], X[j], g), c, { o:o * f, sw:Math.max(3, u * .2), fi:[0, .05] }); });
      if(h && t >= 1) [[0, 1], [1, 2]].forEach(([i, j]) => { const A = F.P(X[i]), B = F.P(X[j]), M = lerp2(A, B, .5), hz = Math.abs(A[1] - B[1]) < Math.abs(A[0] - B[0]), n = vs(Math.abs(P[i])), fs = u * .98, w = hz ? u * .8 : txW(n, fs) / 2 + u * .4, at = s => hz ? { x:M[0], y:M[1] + s * w + fs * .34 } : { x:M[0] + s * w, y:M[1] + fs * .34 }; sp.push(txS(key + "n" + i, at(1).x, at(1).y, n, { fs, c, pri:7, o:o * f, alts:[Object.assign(at(-1), { pen:1 }), Object.assign(at(2), { pen:3 }), Object.assign(at(-2), { pen:3 })] })); }); };
    leg("pa", L, CO, 1, true, a); if(r > 0) leg("pb", L.map(turn), r >= 1 ? CG : CV, 1, r >= 1, 1);
  }

  /* two moves, one after the other */
  function sceneTwo(k){
    const q = S.q, R = S.R, F = planeNow(k), sp = [], s3 = is3(q), id = idAt(k), K = q.kind, [m1, m2] = R.ms, z = R.z; planeS(sp, F, { axes:!s3 }); if(id === "live") return liveMove(sp, F, k);
    const mirs = R.ms.filter(m => m.t === "f"), pin = R.ms.some(m => m.t === "r"), ord = K === "ord"; mirs.forEach((m, i) => mirS(sp, F, m.ax, m.k, { key:"mir" + i })); if(pin) pinS(sp, F, [0, 0]);
    flagS(sp, F, z, { key:"a", names:nmB(q, z), dots:dotsOf(q, R), tr:R.tr }); const early = q.lvl === "a" || !q.lvl;
    if(k > 0 && !atS(k, "go") && early) sheetS(sp, F, p => p);
    const ghost = (key, y, o, h) => flagS(sp, F, y, { key, c:COL.muted, fill:"rgba(100,116,139,.12)", dash:"5 4", names:h && !s3 ? { P:h } : {}, dots:dotsOf(q, R).slice(0, 1), tr:R.tr, o }), route = (key, p, m, t, o) => { if(t <= 0) return; if(m.t === "s") legsS(sp, key, F, p, m.v, t, { o, fi:[0, .05] }); else if(m.t === "r") arcP(sp, key, F, [0, 0], p, m.d, ease(t), CO, { o, fi:[0, .05] }); else sp.push(plS(key, [F.P(p), F.P(moPart(m, p, t))], CO, { sw:2.4, dash:"6 5", z:2, soft:true, o, fi:[0, .05] })); };
    if(!ord){
      const a = goT(k), b = goT(k, "go2"), P = dotAt(q, R, z), B = dotAt(q, R, R.a), so = atS(k, "one") ? .45 : 1, r1 = isS(k, "one") ? rv(k, "one") : atS(k, "one") ? 1 : 0, dim = 1 - .6 * r1;
      route("r1", P, m1, a, dim); if(b > 0) route("r2", B, m2, b, dim);
      if(b <= 0){ if(a > 0) movedS(sp, F, z, m1, a, { names:{ P:s3 ? "" : S.set.co ? PT(R.a.P) : "" } }); if(a >= 1) sp.filter(s => /^m(pen|pole|[PQR])/.test(s.k)).forEach(s => { if(s.c) s.c = CV; if(s.t === "pg") s.fill = PF; }); }
      else { ghost("g", R.a, .7 * dim, S.set.co && !s3 ? PT(R.a.P) : ""); movedS(sp, F, R.a, m2, b, { names:nmA(q, R.w), so, back:turnsOver(MAT(m1)) !== onB(m2, b) }); }
      if(r1 > 0){ if(R.m.t === "s") arrS(sp, "sum", F, P, lerp2(P, dotAt(q, R, R.w), ease(r1)), CG, { sw:Math.max(3.4, G.u * .24), fi:[0, .05] }); else if(R.m.t === "r"){ arcP(sp, "sum", F, [0, 0], P, R.m.d, ease(r1), CG, { sw:Math.max(3, G.u * .2), fi:[0, .05] }); pinS(sp, F, [0, 0], { key:"pin2" }); } else { mirS(sp, F, R.m.ax, 0, { key:"mirS", c:CG, o:r1 }); sp.push(plS("sum", [F.P(P), F.P(lerp2(P, R.w.P, ease(r1)))], CG, { sw:3, dash:"7 5", z:2, soft:true, fi:[0, .05] })); } }
      if(atS(k, "ord")){ const r = isS(k, "ord") ? rv(k, "ord") : 1; if(r > 0){ const x = seg(r, 0, .5), y = seg(r, .5, 1), C = dotAt(q, R, R.a2); if(m2.t === "s") legsS(sp, "o1", F, P, m2.v, x, { c:CV, fi:[0, .05] }); else if(m2.t === "r") arcP(sp, "o1", F, [0, 0], P, m2.d, ease(x), CV, { fi:[0, .05] }); else sp.push(plS("o1", [F.P(P), F.P(moPart(m2, P, x))], CV, { sw:2.6, dash:"6 5", z:2, soft:true, fi:[0, .05] })); if(x >= 1) ptS(sp, "oc", F, C, { h:"", c:CV, r:G.u * .26 }); if(y > 0){ if(m1.t === "s") legsS(sp, "o2", F, C, m1.v, y, { c:CV, fi:[0, .05] }); else if(m1.t === "r") arcP(sp, "o2", F, [0, 0], C, m1.d, ease(y), CV, { fi:[0, .05] }); else sp.push(plS("o2", [F.P(C), F.P(moPart(m1, C, y))], CV, { sw:2.6, dash:"6 5", z:2, soft:true, fi:[0, .05] })); if(!R.same && y >= 1) flagS(sp, F, R.w2, { key:"w2", c:CV, fill:PF, names:{ P:S.set.co ? PT(R.w2.P) : "" }, dots:["P"] }); } } }
      landS2(sp, F, k); return sp;
    }
    const a = goT(k), b = goT(k, "go2"), run = (key, L, mid, end, t, c, fl) => { const x = seg(t, 0, .5), y = seg(t, .5, 1), P = z.P, o = t >= 1 && atS(k, "go2") && key === "q" ? .55 : 1; route(key + "1", P, L[0], x, o); if(y > 0) route(key + "2", mid.P, L[1], y, o); if(t > 0 && t < 1){ if(y <= 0) movedS(sp, F, z, L[0], x, { names:{} }); else { ghost(key + "g", mid, .5); movedS(sp, F, mid, L[1], Math.max(y, 1e-4), { names:{}, back:turnsOver(MAT(L[0])) !== onB(L[1], y) }); } } else if(t >= 1){ ghost(key + "g", mid, .45); flagS(sp, F, end, { key:key + "e", c, fill:fl, names:{ P:S.set.co && !(key === "p" && R.same) ? PT(end.P) : "" }, dots:["P"] }); } };
    if(a > 0) run("q", [m1, m2], R.a, R.w, a, CG, GF); if(b > 0) run("p", [m2, m1], R.a2, R.w2, b, R.same ? CG : CV, R.same ? GF : PF);
    return sp;
  }
  function landS2(sp, F, k){ const v = S.votes.land; if(!v || !atS(k, "land") || atS(k, "one")) return; const g = goT(k, "go2"), ok = eqP(v, landOf()); crossS(sp, F, v, g >= .98 ? (ok ? CG : CR) : AMB); }

  /* name the move */
  function sceneName(k){
    const q = S.q, R = S.R, F = planeNow(k), sp = [], s3 = is3(q), id = idAt(k), m = R.m; planeS(sp, F, { axes:!s3 }); if(id === "live") return liveMoves(sp, F, k);
    const known = atS(k, "chk") ? 1 : isS(k, "full") ? rv(k, "full") : 0, t = goT(k, "chk");
    if(s3 && m.t === "f" && atS(k, "kind") && (S.votes.kind != null || atS(k, "full"))) [[m.k, R.lineA], [R.k2, R.lineB]].forEach(([y, h], i) => mirS(sp, F, m.ax, y, { key:"mr" + i, h, o:i && known ? 1 - known : 1 })); else if(m.t === "f" && known > 0) mirS(sp, F, m.ax, m.k, { o:known });
    if(m.t === "r" && (known > 0 || s3)) pinS(sp, F, m.c, { o:s3 ? 1 : known });
    flagS(sp, F, R.z, { key:"a", names:nmB(q, R.z), dots:dotsOf(q, R), tr:R.tr }); flagS(sp, F, R.w, { key:"b", c:CG, fill:GF, names:nmA(q, R.w), dots:dotsOf(q, R), tr:R.tr });
    if(m.t === "s" && known > 0) legsS(sp, "l", F, R.z.P, m.v, known, { fi:[0, .05] }); if(m.t === "r" && known > 0) arcP(sp, "arc", F, m.c, dotAt(q, R, R.z), m.d, ease(known), CO, { fi:[0, .05] }); if(m.t === "f" && known > 0) joinsS(sp, F, R.z, R.w, m, known, .8);
    if(t > 0){ const mm = mPersp(m, R.z), fn = p => moPart(mm, p, t); sheetS(sp, F, fn, { back:onB(m, t), lift:liftT(t), fi:[0, .05] }); flagS(sp, F, mapZ(R.z, fn), { key:"m", c:t >= 1 ? CG : CV, fill:t >= 1 ? GF : PF, dots:[], z:3, o:seg(t, 0, .05) }); }
    return sp;
  }
  /* one point: which moves join P to its image? */
  function sceneOne(k){
    const q = S.q, R = S.R, F = planeNow(k), sp = [], id = idAt(k), u = G.u; planeS(sp, F); if(id === "live") return liveOne(sp, F, k);
    const l = S.votes.try, here = isS(k, "try"), i = l && l.i != null ? l.i : -1, t = here && l ? tOf(l) : 0; if(here && i >= 0 && t > 0) tryMove(sp, F, R.C[i], q.P, t, eqP(moAt(R.C[i], q.P), q.A));
    if(isS(k, "many") || isS(k, "left")){ const e = isS(k, "many") ? G.e : 1; R.C.forEach((m, j) => { if(R.fit[j]) wayS(sp, "w" + j, F, m, q.P, e, isS(k, "left") ? .3 : .85); }); }
    ptS(sp, "P", F, q.P, { h:PN("P", q.P), c:CB_, off:[0, -1], pri:10 }); ptS(sp, "P2", F, q.A, { h:PN(PM, q.A), c:CG, off:[0, -1], pri:10 });
    if(isS(k, "left")){ const r = rv(k, "left"); ptS(sp, "Q", F, q.Q, { h:PN("Q", q.Q), c:CB_, off:[0, 1], pri:9 }); ptS(sp, "Q2", F, R.QA, { h:PN("Q\u2032", R.QA), c:CG, off:[0, 1], pri:9 }); if(r > 0){ wayS(sp, "z", F, R.C[q.w], q.Q, r, 1); wayS(sp, "zp", F, R.C[q.w], q.P, r, 1); const m = R.C[q.w]; if(m.t === "f") mirS(sp, F, m.ax, 0, { o:r }); if(m.t === "r") pinS(sp, F, [0, 0], { o:r }); } }
    return sp;
  }
  function wayS(sp, key, F, m, p, t, o){ if(t <= .01) return; if(m.t === "s") arrS(sp, key, F, p, lerp2(p, moAt(m, p), ease(t)), CO, { o, fi:[0, .05] }); else if(m.t === "r") arcP(sp, key, F, m.c, p, m.d, ease(t), CO, { o, fi:[0, .05] }); else sp.push(plS(key, [F.P(p), F.P(lerp2(p, moAt(m, p), ease(t)))], CO, { sw:2.6, dash:"6 5", z:2, soft:true, o, fi:[0, .05] })); }
  function tryMove(sp, F, m, p, t, ok){ sheetS(sp, F, x => moPart(m, x, t), { back:onB(m, t), lift:liftT(t), force:true }); if(m.t === "f") mirS(sp, F, m.ax, m.k); if(m.t === "r") pinS(sp, F, m.c); wayS(sp, "way", F, m, p, t, .9); const at = moPart(m, p, t); ptS(sp, "pt", F, at, { h:t >= 1 && !ok ? PT(at) : "", c:t >= 1 ? (ok ? CG : CR) : CV, r:G.u * .36, off:[0, 1], pri:9 }); }

  /* ---------------- shapes: folding and turning ---------------- */
  const circP = r => reg(72, r), shP = id => SHAPES[id].circle ? circP(SHAPES[id].circle) : SHAPES[id].P;
  /* one side of a line: s = 1 or -1 */
  function halfP(P, L, s){ const w = L.a * Math.PI / 180, n = [-Math.sin(w), Math.cos(w)], d = p => ((p[0] - L.p[0]) * n[0] + (p[1] - L.p[1]) * n[1]) * s, o = []; P.forEach((p, i) => { const q = P[(i + 1) % P.length], a = d(p), b = d(q); if(a >= -1e-9) o.push(p); if(a > 1e-9 && b < -1e-9 || a < -1e-9 && b > 1e-9) o.push(lerp2(p, q, a / (a - b))); }); return o; }
  function foldAt(p, L, t){ if(t >= 1) return reflA(p, L); const w = L.a * Math.PI / 180, dx = p[0] - L.p[0], dy = p[1] - L.p[1], a = dx * Math.cos(w) + dy * Math.sin(w), b = -dx * Math.sin(w) + dy * Math.cos(w), g = Math.PI * ease(t), f = 26 / (26 - Math.abs(b) * Math.sin(g)), A = a * f, B = b * Math.cos(g) * f; return [L.p[0] + A * Math.cos(w) - B * Math.sin(w), L.p[1] + A * Math.sin(w) + B * Math.cos(w)]; }
  function axisS(sp, key, F, L, c, o){ o = o || {}; const w = L.a * Math.PI / 180, d = [Math.cos(w) * 20, Math.sin(w) * 20], z = clipSeg(F, F.P([L.p[0] - d[0], L.p[1] - d[1]]), F.P([L.p[0] + d[0], L.p[1] + d[1]])); if(!z) return null; const r = o.r ? [lerp2(z[0], z[1], o.r), lerp2(z[1], z[0], o.r)] : z; sp.push(plS(key, r, c, Object.assign({ sw:Math.max(2.4, G.u * .15), dash:"9 6", z:3, soft:true }, o))); return z; }
  /* a number near the end of a fold line. The end is off the shape, and round the outside so that two numbers don't meet */
  const endL = (F, L) => { const w = L.a * Math.PI / 180, d = [Math.cos(w), Math.sin(w)], z = clipSeg(F, F.P([L.p[0] - 20 * d[0], L.p[1] - 20 * d[1]]), F.P([L.p[0] + 20 * d[0], L.p[1] + 20 * d[1]])), c = F.P(L.p), r = 5.75 * F.s, e = d[1] < -1e-6 || Math.abs(d[1]) < 1e-6 && d[0] < 0 ? -1 : 1; return z && [c[0] + e * d[0] * r, c[1] - e * d[1] * r]; };
  function numL(sp, F, L, i, c){ const p = endL(F, L); if(!p) return; const r = G.u * .62; sp.push(rawS("nl" + i, `<circle cx="${f1(p[0])}" cy="${f1(p[1])}" r="${f1(r)}" fill="#fff" stroke="${c}" stroke-width="2"/><text x="${f1(p[0])}" y="${f1(p[1] + r * .52)}" font-size="${f1(r * 1.45)}" text-anchor="middle" class="ui" fill="${c === COL.muted ? COL.line : c}">${i + 1}</text>`, { z:4 })); }
  let CLN = 0;
  function foldS(sp, F, P, L, t, ok, o){
    o = o || {}; const A = halfP(P, L, 1), B = halfP(P, L, -1), big = Math.abs(areaP(A)) > Math.abs(areaP(B)) + 1e-6, M = big ? B : A, N = big ? A : B, u = G.u, T2 = M.map(p => F.P(foldAt(p, L, t))), NN = N.map(F.P), d = X => dStr(X) + "Z", w = Math.max(2.4, u * .14), end = t >= 1, id = "clF" + (++CLN); if(M.length < 3 || N.length < 3) return;
    let g = `<path d="${d(P.map(F.P))}" fill="none" stroke="${COL.soft}" stroke-width="1.8" stroke-dasharray="5 4"/>`;
    if(end && !ok) g += `<clipPath id="${id}"><path d="${d(NN)}" clip-rule="evenodd"/></clipPath><path d="${d(NN)}" fill="#fde68a" stroke="${CB_}" stroke-width="${f1(w)}" stroke-linejoin="round"/><path d="${d(T2)}" fill="#fca5a5" fill-opacity=".9"/><path d="${d(T2)}" fill="#c7d2fe" clip-path="url(#${id})"/><path d="${d(T2)}" fill="none" stroke="${CR}" stroke-width="${f1(w)}" stroke-linejoin="round"/>`;
    else g += `<path d="${d(NN)}" fill="${end ? "#dcfce7" : "#dbeafe"}" stroke="${end ? CG : CB_}" stroke-width="${f1(w)}" stroke-linejoin="round"/>` + `<path d="${d(T2.map(p => [p[0] + u * .3 * liftT(t), p[1] + u * .45 * liftT(t)]))}" fill="#0f172a" opacity="${(.12 * liftT(t)).toFixed(3)}"/><path d="${d(T2)}" fill="${end ? "#bbf7d0" : t > .5 ? "#ddd6fe" : "#dbeafe"}" fill-opacity="${end ? .8 : .86}" stroke="${end ? CG : CV}" stroke-width="${f1(w)}" stroke-linejoin="round"/>`;
    sp.push(rawS(o.key || "fold", g, { z:2 }));
  }
  const solidS = (sp, F, P, o) => { o = o || {}; const u = G.u; sp.push(rawS(o.key || "sh", `<path d="${dStr(P.map(F.P))}Z" fill="${o.fill || "#dbeafe"}" fill-opacity="${o.fo == null ? 1 : o.fo}" stroke="${o.c || CB_}" stroke-width="${f1(Math.max(2.6, u * .16))}" stroke-linejoin="round"${o.dash ? ` stroke-dasharray="${o.dash}"` : ""}/>`, { z:o.z || 1, o:o.o == null ? 1 : o.o })); };
  function sceneShape(k){
    const q = S.q, R = S.R, F = planeNow(k), sp = [], id = idAt(k), u = G.u, P = shP(q.id), inf = R.sy.n === Infinity; planeS(sp, F, { axes:false, grid:"#eef2f7" }); if(id === "live") return liveSym(sp, F, k);
    if(id === "fold" && !inf){ const l = S.votes.fold || { t:0 }, L = l.i != null ? R.L[l.i] : null, on = tOf(l); if(L && on > 0) foldS(sp, F, P, L, on, L.ok); else solidS(sp, F, P); R.L.forEach((x, i) => { const d = (l.done || {})[i], c = i === l.i && on > 0 ? (on >= 1 ? (x.ok ? CG : CR) : CV) : d == null ? COL.muted : d ? CG : "#fca5a5"; axisS(sp, "ax" + i, F, x, c, { sw:Math.max(2.4, u * (i === l.i && on > 0 ? .22 : .14)), o:i === l.i && on > 0 ? 1 : d === false ? .5 : .8 }); numL(sp, F, x, i, i === l.i && on > 0 ? c : COL.muted); }); return sp; }
    const spin = goT(k, "spin");
    solidS(sp, F, P, atS(k, "turnq") || inf && atS(k, "spin") ? { fill:"#eff6ff" } : {});
    if(inf && atS(k, "fold") && !atS(k, "spin")){ const e = isS(k, "fold") ? G.e : 1; for(let i = 0; i < 12; i++) axisS(sp, "ax" + i, F, { p:[0, 0], a:i * 15 }, CG, { o:.85 * seg(e, i / 14, i / 14 + .15), sw:Math.max(2, u * .12) }); }
    if(!inf && atS(k, "lines") && !atS(k, "spin")) R.sy.L.forEach((x, i) => axisS(sp, "ay" + i, F, x, CG, { o:isS(k, "lines") ? 1 : .35 }));
    if(!inf && isS(k, "lines") && !R.sy.L.length) R.L.forEach((x, i) => axisS(sp, "ay" + i, F, x, "#fca5a5", { o:.6 }));
    if(atS(k, "turnq") || atS(k, "spin")){
      const n = inf ? 1 : R.sy.n, c = R.sy.c, g = spin >= 1 ? 1 : spin, part = inf ? g : (() => { const x = g * n, i = Math.min(n - 1, Math.floor(x)); return (i + ease(seg(x - i, 0, .74))) / n; })(), a = 360 * part, fit = inf ? 0 : Math.floor(g * n + .27), at = P.map(p => rotA(p, c, -a)), on = inf || Math.abs((a * n / 360) - Math.round(a * n / 360)) < 1e-6;
      solidS(sp, F, at, { key:"tr", c:on && spin > 0 ? CG : CV, fill:on && spin > 0 ? "#bbf7d0" : "#ddd6fe", fo:.5, z:2, o:atS(k, "spin") ? 1 : .8 }); pinS(sp, F, c);
      /* a mark on the tracing, so that a turn can be seen */
      const far = P.reduce((b, p) => dist(p, c) > dist(b, c) ? p : b, P[0]), mk = lerp2(c, far, .72), M = rotA(mk, c, -a); if(spin > 0) arcP(sp, "sarc", F, c, mk, -Math.max(a, 1), 1, CO, { o:.8, dash:"4 5" }); sp.push(dotS("mk", F.P(M), CO, u * .3, { z:3 }));
      if(!inf && atS(k, "spin")) sp.push(txS("cnt", F.x + u * 1, F.y + u * 1.7, `fits: ${vs(Math.min(n, fit))}`, { fs:u * 1.25, a:"start", c:fit ? CG : COL.muted, cls:"ui", fix:true, cnt:true }));
    }
    return sp;
  }

  /* ---------------- graphs ---------------- */
  function grS(g){ if(g.S) return g.S; const L = []; if(g.r){ L.push(reg(120, g.r).concat([reg(120, g.r)[0]])); return g.S = L; } let run = []; for(let i = -300; i <= 300; i++){ const x = i * .03; if(g.gap != null && Math.abs(x - g.gap) < .02){ if(run.length > 1) L.push(run); run = []; continue; } const y = g.f(x); if(Math.abs(y) > 60){ if(run.length > 1) L.push(run); run = []; continue; } run.push([x, y]); } if(run.length > 1) L.push(run); return g.S = L; }
  function graphS(sp, key, F, g, fn, c, o){
    o = o || {}; let d = ""; grS(g).forEach(P => { let last = null; const Q = P.map(p => F.P(fn ? fn(p) : p)); for(let i = 1; i < Q.length; i++){ const z = clipSeg(F, Q[i - 1], Q[i]); if(!z){ last = null; continue; } if(!last || dist(last, z[0]) > .6) d += `M${f1(z[0][0])} ${f1(z[0][1])}`; d += `L${f1(z[1][0])} ${f1(z[1][1])}`; last = z[1]; } });
    if(d) sp.push(rawS(key, `<path d="${d}" fill="none" stroke="${c}" stroke-width="${f1(o.sw || Math.max(3.2, G.u * .22))}" stroke-linejoin="round" stroke-linecap="round"${o.dash ? ` stroke-dasharray="${o.dash}"` : ""}/>`, { z:o.z || 2, o:o.o == null ? 1 : o.o, fi:o.fi }));
  }
  /* a point that shows it: on the graph before, and off it after (or on it, when the move works) */
  function eviP(g, m){ const P = grPts(g).filter(p => Math.abs(p[1]) <= 6.2 && Math.abs(p[0]) <= 6.2), off = P.filter(p => { const a = moAt(m, p); return !onGr(g, a) && Math.abs(a[0]) <= 6.2 && Math.abs(a[1]) <= 6.2; }); if(off.length) return { p:off.sort((a, b) => Math.abs(Math.abs(a[0]) - 2) - Math.abs(Math.abs(b[0]) - 2))[0], ok:false }; const on = P.filter(p => !eqP(moAt(m, p), p) && Math.abs(moAt(m, p)[1]) <= 6.2); return { p:(on.sort((a, b) => Math.abs(Math.abs(a[0]) - 2) - Math.abs(Math.abs(b[0]) - 2))[0] || P[0]), ok:true }; }
  function graphMove(sp, F, g, m, t, o){
    const fits = grTest(g, m), E = eviP(g, m), mm = m, fn = p => moPart(mm, p, t), u = G.u; if(t > 0) sheetS(sp, F, fn, { back:onB(m, t), lift:liftT(t), force:true, ax:t >= 1 ? 0 : 1 }); if(m.t === "f") mirS(sp, F, m.ax, m.k); if(m.t === "r") pinS(sp, F, m.c);
    graphS(sp, "gr", F, g, null, CB_); if(t > 0) graphS(sp, "gm", F, g, fn, t >= 1 ? (fits ? CG : CR) : CV, { z:3, dash:t >= 1 && fits ? "10 7" : "", sw:Math.max(3, u * .2) });
    if(t > .02 && E.p){ const a = fn(E.p); ptS(sp, "ev", F, E.p, { h:PT(E.p), c:CB_, off:[Math.sign(E.p[0]) || 1, -1], pri:9 }); ptS(sp, "ev2", F, a, { h:t >= 1 ? PT(a.map(z0)) : "", c:t >= 1 ? (fits ? CG : CR) : CV, off:[Math.sign(a[0]) || 1, a[1] < 0 ? 1 : -1], pri:9 }); }
  }
  function grTest(g, m){ const P = []; for(let i = -40; i <= 40; i++){ const x = i / 8; if(g.r){ if(Math.abs(x) <= g.r){ const y = Math.sqrt(g.r * g.r - x * x); P.push([x, y], [x, -y]); } } else if(x !== g.gap) P.push([x, g.f(x)]); } return P.every(p => { const a = m.t === "f" ? (m.ax === "x" ? [p[0], 2 * m.k - p[1]] : [2 * m.k - p[0], p[1]]) : [2 * m.c[0] - p[0], 2 * m.c[1] - p[1]]; return g.r ? Math.abs(Math.hypot(a[0], a[1]) - g.r) < 1e-6 : a[0] === g.gap ? false : Math.abs(g.f(a[0]) - a[1]) < 1e-6 * (1 + Math.abs(a[1])); }); }
  function eqLab(sp, F, g){ const u = G.u, fs = u * 1.2, w = txW(g.b, fs), y = F.y + u * 1.75; sp.push(txS("eq", F.x + w / 2 + u * .8, y, g.b, { fs, c:CB_, bg:"#fff", pri:8, alts:[{ x:F.R - w / 2 - u * .8, y, pen:1 }, { x:F.x + w / 2 + u * .8, y:F.B - u * .8, pen:2 }, { x:F.R - w / 2 - u * .8, y:F.B - u * .8, pen:3 }] })); }
  function sceneGraph(k){
    const q = S.q, R = S.R, g = R.g, F = planeNow(k), sp = [], id = idAt(k), u = G.u; planeS(sp, F); if(id === "live") return liveGraph(sp, F, k);
    if(id === "try"){ const l = S.votes.try || { t:0 }; if(l.m && tOf(l) > 0){ graphMove(sp, F, g, MV3[l.m], tOf(l)); eqLab(sp, F, g); return sp; } }
    if(id === "where"){ const r = rv(k, "where"), m = g.ax || TN(180, g.c); if(r > 0){ graphMove(sp, F, g, m, seg(r, .25, 1)); eqLab(sp, F, g); return sp; } }
    graphS(sp, "gr", F, g, null, CB_); if(atS(k, "sum2")){ if(g.t.includes("fy")) mirS(sp, F, "y", 0, { c:CG }); if(g.t.includes("h")) pinS(sp, F, [0, 0]); if(g.t.includes("fx")) mirS(sp, F, "x", 0, { key:"mir2", c:CG }); }
    eqLab(sp, F, g); return sp;
  }

  /* ---------------- pieces ---------------- */
  function pieceS(sp, F, key, P, c, fill, o){ solidS(sp, F, P, Object.assign({ key, c, fill, z:2 }, o || {})); }
  function moveSeq(P, s, t){ const n = s.length, x = t * n, i = Math.min(n - 1, Math.floor(x)); let Q = P; for(let j = 0; j < i; j++) Q = Q.map(p => moAt(s[j], p)); return Q.map(p => moPart(s[i], p, x - i)); }
  function sceneCut(k){
    const q = S.q, R = S.R, c = R.c, F = planeNow(k), sp = [], id = idAt(k), u = G.u, J = joinP(c.K, c.M).P; planeS(sp, F, { axes:false, grid:"#dbe3ee" }); if(id === "live") return liveCut(sp, F, k);
    const cut = goT(k, "cut"), W = c.W, r = W.find(w => w.ok); if(cut < 1 && cut <= .02){ solidS(sp, F, J, { key:"wh", fill:"#dbeafe" }); }
    let M = c.M, pin = null, on = 0, okNow = false, lift = 0;
    if(id === "try"){ const l = S.votes.try || { t:0 }, lt = tOf(l); if(l.i != null && lt > 0){ const s = W[l.i].s; M = moveSeq(c.M, s, lt); lift = lt < 1 ? 1 : 0; okNow = lt >= 1 && !!W[l.i].ok; on = lt; pin = s.find(m => m.t === "r"); } }
    if(atS(k, "go")){ const t = goT(k); M = moveSeq(c.M, r.s, t); okNow = t >= 1; lift = t > 0 && t < 1 ? 1 : 0; pin = r.s.find(m => m.t === "r"); }
    if(cut > .02 || k > 0 && !isS(k, "cut")){
      if(atS(k, "try")) solidS(sp, F, J, { key:"was", fill:"none", c:COL.soft, dash:"6 5", z:1, fo:0 });
      const gap = isS(k, "cut") ? .28 * Math.sin(Math.PI * seg(G.e, .3, 1)) : 0, cK = mean(c.K), cM = mean(c.M), d = unit2(cK, cM), sh = P => P.map(p => [p[0] + d[0] * gap, p[1] + d[1] * gap]);
      pieceS(sp, F, "K", c.K, okNow ? CG : CB_, okNow ? "#dcfce7" : "#dbeafe"); if(lift) pieceS(sp, F, "Msh", M.map(p => [p[0] + .18, p[1] - .22]), "none", "#0f172a", { o:.12, z:3 }); pieceS(sp, F, "M", sh(M), okNow ? CG : CV, okNow ? "#bbf7d0" : "#ddd6fe", { z:3, fo:.86 });
      if(isS(k, "cut") && G.e < .4){ const sE = sharedE(c.K, c.M); if(sE) sp.push(plS("sc", [F.P(sE[0]), F.P(lerp2(sE[0], sE[sE.length - 1], seg(G.e, 0, .35)))], CR, { sw:3, dash:"7 5", z:4 })); }
    } else if(isS(k, "cut")) solidS(sp, F, J, { key:"wh", fill:"#dbeafe" });
    if(pin) pinS(sp, F, pin.c); return sp;
  }
  const mean = P => [P.reduce((a, p) => a + p[0], 0) / P.length, P.reduce((a, p) => a + p[1], 0) / P.length];
  const sharedE = (A, B) => A.filter(p => B.some(q => eqP(p, q)));

  const SCENE = { slide:sceneMove, sback:sceneMove, flip:sceneMove, turn:sceneMove, tback:sceneMove, fback:sceneFb, two:sceneTwo, both:sceneTwo, ord:sceneTwo, name:sceneName, one:sceneOne, shape:sceneShape, graph:sceneGraph, cut:sceneCut };
  function sceneFb(k){
    const q = S.q, R = S.R, F = planeNow(k), sp = [], t = goT(k), u = G.u, P = q.P, A = R.A; planeS(sp, F); if(idAt(k) === "live") return liveMove(sp, F, k); mirS(sp, F, q.ax, 0);
    const a = isS(k, "stay") ? rv(k, "stay") : atS(k, "stay") ? 1 : 0, b = isS(k, "oth") ? rv(k, "oth") : atS(k, "oth") ? 1 : 0, y = q.ax === "x", hA = b >= 1 || atS(k, "go") ? PN(PM, A) : a >= 1 ? PN(PM, A) : y ? `${PM}(~b~, ${vs(A[1])})` : `${PM}(${vs(A[0])}, ~b~)`, hP = b >= 1 || atS(k, "go") ? PN("P", P) : y ? `P(${vs(P[0])}, ~a~)` : `P(~a~, ${vs(P[1])})`;
    /* the one we know stands on its line until the other is found */
    const line = (key, v, up, c, o) => { const z = up ? [[F.X(v), F.y + 4], [F.X(v), F.B - 4]] : [[F.x + 4, F.Y(v)], [F.R - 4, F.Y(v)]]; sp.push(plS(key, z, c, { sw:2, dash:"5 6", z:1, soft:true, o })); };
    if(a < 1){ line("lp", y ? P[0] : P[1], y, CB_, .7 * (1 - a)); line("la", y ? A[1] : A[0], !y, CG, .7 * (1 - a)); }
    if(a > 0) ptS(sp, "A", F, A, { h:hA, c:CG, off:[Math.sign(A[0]), -Math.sign(A[1])], pri:10, o:a }); if(a > 0 && b < 1) line("lp", y ? P[0] : P[1], y, CB_, .6 * (1 - b));
    if(b > 0){ sp.push(plS("j", [F.P(A), F.P(lerp2(A, P, b))], CO, { sw:2.6, dash:"6 5", z:2, soft:true, fi:[0, .05] })); ptS(sp, "P", F, lerp2(A, P, ease(b)), { h:b >= 1 ? hP : "", c:b >= 1 ? CB_ : CV, off:[Math.sign(P[0]), -Math.sign(P[1])], pri:10, o:seg(b, 0, .1) }); }
    if(t > 0){ sheetS(sp, F, p => moPart(R.m, p, t), { back:onB(R.m, t), lift:liftT(t), o:1 }); if(inBox(F, F.P(moPart(R.m, P, t)))) sp.push(dotS("pm", F.P(moPart(R.m, P, t)), t >= 1 ? CG : CV, u * .36, { z:4, o:seg(t, 0, .05) })); }
    return sp;
  }

  /* ---------------- Explore ---------------- */
  /* the same arrow, or the same turn, for every point of the plane */
  function everyS(sp, F, m){ for(let x = -6; x <= 6; x += 2) for(let y = -6; y <= 6; y += 2){ const p = [x, y], a = moAt(m, p); if(m.t === "r"){ if(!eqP(p, a)) arcP(sp, `e${x},${y}`, F, m.c, p, m.d, .28, CO, { o:.5, sw:2, dash:"" }); sp.push(dotS(`d${x},${y}`, F.P(p), CO, G.u * .12, { o:.6, z:2 })); } else { const z = clipSeg(F, F.P(p), F.P(a)); if(z && dist(...z) > 6) sp.push(linS(`e${x},${y}`, z[0], z[1], CO, { sw:1.8, o:.45, z:2, soft:true })); sp.push(dotS(`d${x},${y}`, F.P(p), CO, G.u * .12, { o:.6, z:2 })); } } }
  const midF = z => [(z.Q[0] + z.R[0] + z.S[0]) / 3, (z.Q[1] + z.R[1] + z.S[1]) / 3], farN = (z, c) => ["R", "Q", "P", "S"].reduce((b, n) => dist(z[n], c) > dist(z[b], c) + 1e-6 ? n : b, "R");
  /* the same direction from the pin, but still on the plane, so that it can always be reached */
  const onRay = (F, c, p) => { const A = F.P(c), B = F.P(p), m = G.u * .8; let s = 1; [[0, F.x + m, F.R - m], [1, F.y + m, F.B - m]].forEach(([i, lo, hi]) => { const d = B[i] - A[i]; if(B[i] > hi) s = Math.min(s, (hi - A[i]) / d); if(B[i] < lo) s = Math.min(s, (lo - A[i]) / d); }); return lerp2(c, p, Math.max(s, .15)); };
  function hdlP(sp, key, F, p, c){ const A = F.P(p); sp.push(hdlS(key, A, c, HR())); }
  function liveMove(sp, F, k){
    const q = S.q, s3 = is3(q), l = needLive("live"), t3 = q.tab, z = flagOf(l.f), dots = s3 ? [S.R.tr || "P"] : FN, u = G.u;
    if(t3 === 1 && !l.u){ const m = SL(...l.v), w = mapF(z, m); if(l.arr) everyS(sp, F, m); sheetS(sp, F, p => moAt(m, p), { ax:1 }); flagS(sp, F, z, { key:"a", names:nmB(q, z), dots }); if(!l.arr) legsS(sp, "l", F, z.P, l.v, 1); flagS(sp, F, w, { key:"m", c:CG, fill:GF, names:nmA(q, w), dots, z:3 }); hdlP(sp, "hM", F, midF(w), CV); return sp; }
    if(t3 === 1){ const a = SL(...l.v), b = SL(...l.u), B = mapF(z, a), w = mapF(B, b); flagS(sp, F, z, { key:"a", names:s3 ? {} : { P:nmB(q, z).P }, dots:["P"] }); flagS(sp, F, B, { key:"g", c:COL.muted, fill:"rgba(100,116,139,.12)", dash:"5 4", names:{}, dots:[] }); arrS(sp, "v", F, z.P, B.P, CO); arrS(sp, "u", F, B.P, w.P, CO); if(l.sw){ const C = moAt(b, z.P); arrS(sp, "u2", F, z.P, C, CV, { dash:"6 5" }); arrS(sp, "v2", F, C, w.P, CV, { dash:"6 5" }); } if(!eqP(z.P, w.P)) arrS(sp, "s", F, z.P, w.P, CG, { sw:Math.max(3.4, u * .24) }); flagS(sp, F, w, { key:"m", c:CG, fill:GF, names:s3 ? {} : { P:nmA(q, w).P }, dots:["P"], z:3 }); hdlP(sp, "hB", F, B.P, CO); hdlP(sp, "hA", F, w.P, CG); return sp; }
    if(t3 === 2){ const m = FL(l.ax, l.k), w = mapF(z, m); mirS(sp, F, l.ax, l.k, { h:s3 ? "mirror" : l.ax === "x" ? "mirror: x‑axis" : "mirror: y‑axis" }); if(l.arr) everyS(sp, F, m); else joinsS(sp, F, z, w, m, 1, .7); flagS(sp, F, z, { key:"a", names:nmB(q, z), dots }); flagS(sp, F, w, { key:"m", c:CG, fill:GF, names:nmA(q, w), dots, z:3 }); hdlP(sp, "hF", F, midF(z), CB_); if(s3) hdlP(sp, "hK", F, l.ax === "x" ? [F.x1 - 1.1, l.k] : [l.k, F.y1 - 1.1], CM); return sp; }
    const c = l.c, m = { t:"r", d:l.a, c }, fn = p => moAt(m, p), w = mapZ(z, fn), quart = Math.abs(l.a / 90 - Math.round(l.a / 90)) < 1e-6; sheetS(sp, F, fn, { ax:1 }); if(l.arr) everyS(sp, F, { t:"r", d:l.a, c }); arcP(sp, "arc", F, c, z[s3 ? S.R.tr || "P" : "P"], l.a || 1e-3, 1, CO); [z, w].forEach((y, i) => sp.push(plS("rad" + i, [F.P(c), F.P(y[s3 ? S.R.tr || "P" : "P"])], CO, { sw:1.8, o:.5, z:2, soft:true })));
    flagS(sp, F, z, { key:"a", names:s3 ? {} : { P:nmB(q, z).P }, dots:s3 ? dots : ["P"], tr:S.R.tr }); flagS(sp, F, w, { key:"m", c:quart ? CG : CV, fill:quart ? GF : PF, names:s3 ? {} : { P:quart ? (S.set.co ? PN(PM, w.P.map(z0)) : PM) : PM }, dots:s3 ? dots : ["P"], tr:S.R.tr, z:3 }); pinS(sp, F, c); hdlP(sp, "hT", F, onRay(F, c, w[farN(z, c)]), CV); if(s3) hdlP(sp, "hC", F, c, "#e11d48"); else hdlP(sp, "hF", F, midF(z), CB_); return sp;
  }
  function liveMoves(sp, F, k){
    const q = S.q, s3 = is3(q), l = needLive("live"), z = flagOf(l.f), an = S.go ? l.an : null, at = p => { const a = mAt(l.M, p); return an ? moPart(an, a, l.t) : a; }, w = mapZ(z, p => mAt(l.G, p)), now = mapZ(z, at), hit = !an && sameM(l.M, l.G), over = turnsOver(l.M) !== !!(an && an.t === "f" && l.t > .5);
    sheetS(sp, F, at, { back:over, lift:an ? liftT(l.t) : 0, force:true }); if(s3){ mirS(sp, F, "x", 0, { key:"m1", o:.6 }); mirS(sp, F, "y", 0, { key:"m2", o:.6 }); } if(!s3 && an && an.t === "f") mirS(sp, F, an.ax, 0); pinS(sp, F, [0, 0], { o:.8 });
    flagS(sp, F, z, { key:"a", c:COL.soft, fill:"rgba(148,163,184,.14)", names:{}, dots:[], dash:"5 4" }); flagS(sp, F, w, { key:"b", c:CG, fill:GF, names:s3 ? {} : { P:hit ? PN(PM, w.P) : PM }, dots:["P"] }); flagS(sp, F, now, { key:"m", c:hit ? CG : CV, fill:hit ? "rgba(21,128,61,.35)" : PF, names:s3 || hit || an ? {} : { P:"P" }, dots:["P"], z:3 }); if(!hit && !an) hdlP(sp, "hS", F, midF(now), CV); return sp;
  }
  const PMV = [["s1", SL(4, 0), "Slide 4 right"], ["s2", SL(0, 3), "Slide 3 up"], ["fx", FL("x"), "Flip in the x‑axis"], ["fy", FL("y"), "Flip in the y‑axis"], ["l", TN(90), "90° anticlockwise"], ["r", TN(-90), "90° clockwise"], ["h", TN(180), "Turn 180°"]];
  const pmv = id => PMV.find(x => x[0] === id)[1];
  function livePair(sp, F, k){
    const l = needLive("live"), z = flagOf(l.f), L = l.sw ? [pmv(l.b), pmv(l.a)] : [pmv(l.a), pmv(l.b)], t = tOf(l), x = clamp(t, 0, 1), y = clamp(t - 1, 0, 1), mid = mapF(z, L[0]), end = mapF(mid, L[1]), K = l.sw ? [pmv(l.a), pmv(l.b)] : [pmv(l.b), pmv(l.a)], oth = mapF(mapF(z, K[0]), K[1]);
    [...new Set(L.filter(m => m.t === "f").map(m => m.ax))].forEach((a, i) => mirS(sp, F, a, 0, { key:"mi" + i })); if(L.some(m => m.t === "r")) pinS(sp, F, [0, 0]);
    flagS(sp, F, z, { key:"a", names:{ P:S.set.co ? PN("P", z.P) : "P" }, dots:["P"] }); if(l.seen && t >= 2 && !eqP(oth.P, end.P)) flagS(sp, F, oth, { key:"o", c:COL.muted, fill:"rgba(100,116,139,.14)", names:{ P:S.set.co ? PT(oth.P) : "" }, dots:["P"], dash:"5 4" });
    if(t > 0) wayS(sp, "w1", F, L[0], z.P, x, 1); if(y > 0) wayS(sp, "w2", F, L[1], mid.P, y, 1);
    if(t > 0 && y <= 0) movedS(sp, F, z, L[0], x, { names:{ P:S.set.co && t < 2 ? PT(mid.P) : "" } }); if(y > 0) movedS(sp, F, mid, L[1], y, { names:{ P:S.set.co ? PN(PM, end.P) : PM }, back:turnsOver(MAT(L[0])) !== onB(L[1], y) });
    return sp;
  }
  function liveOne(sp, F, k){ const l = needLive("live"), C = FITS(l.P, l.A), same = eqP(l.P, l.A); if(!same) C.forEach((m, j) => { if(eqP(moAt(m, l.P), l.A)) wayS(sp, "w" + j, F, m, l.P, 1, .85); }); ptS(sp, "P", F, l.P, { h:PN("P", l.P), c:CB_, off:[0, -1], pri:10, r:0.1 }); if(!same) ptS(sp, "P2", F, l.A, { h:PN(PM, l.A), c:CG, off:[0, 1], pri:10, r:0.1 }); hdlP(sp, "hP", F, l.P, CB_); hdlP(sp, "hA", F, l.A, CG); return sp; }
  function liveSym(sp, F, k){
    const l = needLive("live"), Z = SHAPES[l.id], s = symS(l.id), P = shP(l.id), c = s.c, u = G.u, L = { p:c, a:l.a }, inf = !!Z.circle;
    if(l.mode === "fold"){ const ok = foldFits(l.id, l.a); const t = tOf(l); if(t > 0) foldS(sp, F, P, L, t, ok); else solidS(sp, F, P); axisS(sp, "ax", F, L, t >= 1 ? (ok ? CG : CR) : CV, { sw:Math.max(2.8, u * .18) }); const w = l.a * Math.PI / 180, h = onRay(F, c, [c[0] + 5.3 * Math.cos(w), c[1] + 5.3 * Math.sin(w)]); hdlP(sp, "hL", F, h, CV); if(l.all) s.L.forEach((x, i) => axisS(sp, "al" + i, F, x, CG, { o:.45, sw:2 })); return sp; }
    solidS(sp, F, P, { fill:"#eff6ff" }); const fit = inf || Math.abs(l.r * s.n / 360 - Math.round(l.r * s.n / 360)) < 1e-3, at = P.map(p => rotA(p, c, -l.r)); solidS(sp, F, at, { key:"tr", c:fit ? CG : CV, fill:fit ? "#bbf7d0" : "#ddd6fe", fo:.55, z:2 }); pinS(sp, F, c); const far = P.reduce((b, p) => dist(p, c) > dist(b, c) + 1e-6 ? p : b, P[0]); if(l.r > 1) arcP(sp, "sarc", F, c, lerp2(c, far, .72), -l.r, 1, CO, { dash:"4 5" }); hdlP(sp, "hR", F, rotA(lerp2(c, far, .72), c, -l.r), CO); return sp;
  }
  const foldFits = (id, a) => SHAPES[id].circle ? true : symS(id).L.some(x => Math.abs(x.a - a) < .6 || Math.abs(Math.abs(x.a - a) - 180) < .6);
  const gMove = l => l.mode === "y" ? FL("y", l.k) : l.mode === "x" ? FL("x", l.k) : TN(180, l.c);
  function liveGraph(sp, F, k){ const l = needLive("live"), g = GRAPHS[l.id], m = gMove(l); graphMove(sp, F, g, m, tOf(l)); eqLab(sp, F, g); if(tOf(l) <= 0) hdlP(sp, l.mode === "h" ? "hC" : "hK", F, l.mode === "h" ? l.c : l.mode === "y" ? [l.k, F.y0 + 1.2] : [F.x1 - 1.2, l.k], l.mode === "h" ? "#e11d48" : CM); return sp; }
  function liveCut(sp, F, k){
    const q = S.q, l = needLive("live"), c = S.R.c, an = S.go ? l.an : null, at = p => { const a = mAt(l.M, p); return an ? moPart(an, a, l.t) : a; }, M = c.M.map(at), J = an ? {} : joinP(c.K, M), ok = !!J.P; pieceS(sp, F, "K", c.K, ok ? CG : CB_, ok ? "#dcfce7" : "#dbeafe"); if(an) pieceS(sp, F, "Msh", M.map(p => [p[0] + .18, p[1] - .22]), "none", "#0f172a", { o:.12, z:3 }); pieceS(sp, F, "M", M, ok ? CG : J.over ? CR : CV, ok ? "#bbf7d0" : J.over ? "#fecaca" : "#ddd6fe", { z:3, fo:.86 }); if(!an) hdlP(sp, "hM", F, grabP(M), CV); return sp;
  }
  /* a place inside the piece to hold it by */
  const grabP = P => { const m = mean(P); if(insideP(P, m[0], m[1])) return m; let b = m, bd = -1; for(let i = 0; i < P.length; i++) for(let j = i + 2; j < P.length; j++){ const x = lerp2(P[i], P[j], .5); if(insideP(P, x[0], x[1])){ const d = Math.min(...P.map((p, n) => dSeg(x, p, P[(n + 1) % P.length]))); if(d > bd){ bd = d; b = x; } } } return b; };
  function sceneRaw(k){ G.hits = []; return idAt(k) === "live" && S.q.tab === 4 && (S.q.kind === "both" || S.q.kind === "ord") ? (() => { const F = planeNow(k), sp = []; planeS(sp, F); return livePair(sp, F, k); })() : SCENE[S.q.kind](k); }

  /* =====================================================================
     WHAT CAN BE CLICKED AND DRAGGED, AND THE CARDS BESIDE IT
     ===================================================================== */
  const T_MTG = ["Move the Graph", TL("stage-5/algebra/move-the-graph"), "slides and flips of any graph"];
  /* each step that can be played with keeps its own state, so going back finds it as it was left */
  let LVS = {};
  const firstF = () => FIRST(S.q.tab).f || { P:[1, 1], o:0, h:4 };
  function newLive(id){
    const q = S.q, R = S.R, K = q.kind;
    if(id === "fold") return S.votes.fold = { i:null, t:0, done:{} };
    if(id === "try") return S.votes.try = { i:null, m:"", t:0, done:[] };
    const f = q.f ? JSON.parse(JSON.stringify(q.f)) : null;
    if(q.tab === 1) return { f, v:q.v.slice(), u:K === "two" ? q.u.slice() : null, sw:false, arr:false };
    if(q.tab === 2) return { f:f || flagAt(q.P, [R.m]) || firstF(), ax:q.ax, k:q.k || 0, arr:false };
    if(q.tab === 3) return { f, c:q.c.slice(), a:Math.abs(q.d) > 360 ? q.d - Math.sign(q.d) * 360 : q.d, arr:false };
    if(K === "name"){ const G2 = MAT(R.m); return { f, G:G2, M:IDM, log:[], an:null, t:0 }; }
    if(K === "one") return { P:q.P.slice(), A:q.A.slice() };
    if(K === "both" || K === "ord"){ const nm = m => { const x = PMV.find(p => sameM(MAT(p[1]), MAT(m))); return x ? x[0] : m.t === "s" ? (Math.abs(m.v[0]) >= Math.abs(m.v[1]) ? "s1" : "s2") : "fx"; }, l = { a:nm(R.ms[0]), b:nm(R.ms[1]), sw:false, seen:false, t:0, f }; pairFit(l); return l; }
    if(K === "shape") return { id:q.id, mode:"fold", a:R.sh.circle ? 60 : R.L.length ? R.L[0].a : 90, t:0, r:0, all:false, seen:[q.id] };
    if(K === "graph") return { id:q.id, mode:R.g.ax ? "y" : R.g.c || R.g.t[0] === "h" ? "h" : "y", k:R.g.ax ? R.g.ax.k : 0, c:(R.g.c || [0, 0]).slice(), t:0 };
    const l = { M:IDM, an:null, t:0, made:[] }; madeNow(l); return l;
  }
  function needLive(id){ id = id || idAt(S.step); if(LVS.q !== S.q) LVS = { q:S.q }; if(!LVS[id]) LVS[id] = newLive(id); if(idAt(S.step) === id) S.live = LVS[id]; return LVS[id]; }
  /* a move that was on its way is finished before anything else happens */
  function settle(l){ if(!l || !l.an) return; const m = l.an; l.an = null; l.t = 0; l.M = thenM(l.M, MAT(m)); if(l.log) logM(l, m); if(l.made) madeNow(l); }
  const SM = (d, x) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d.map((p, i) => `<path d="${p}"${x && x[i] ? ` ${x[i]}` : ""}/>`).join("")}</svg>`, DSH = `stroke-dasharray="2.6 2.6"`;
  const IC = {
    s:SM(["M3 12h16", "M14 6.500L19.500 12 14 17.500"]), x:SM(["M2.500 12h19", "M7 9V2.500L16 9z", "M7 15v6.500L16 15z"], [DSH]), y:SM(["M12 2.500v19", "M9 7H2.500L9 16z", "M15 7h6.500L15 16z"], [DSH]),
    l:SM(["M19.500 13a7.500 7.500 0 1 0-3.600 5.300", "M23 9.500l-3.500 3.700-3.700-3.400"].slice(0, 0).concat(["M5.500 10.500a7.500 7.500 0 1 1 1.700 6.300", "M5 4.800v6h6"])), r:SM(["M18.500 10.500a7.500 7.500 0 1 0-1.700 6.300", "M19 4.800v6h-6"]), h:SM(["M4.800 9.500a7.700 7.700 0 0 1 14.400 0", "M20 4.500v5.300h-5.300", "M19.200 14.500a7.700 7.700 0 0 1-14.400 0", "M4 19.500v-5.300h5.300"]),
    "0":SM(["M19 12H5", "M10.500 6.500L5 12l5.500 5.500"]), "1":SM(["M12 19V5", "M6.500 10.500L12 5l5.500 5.500"]), "2":SM(["M12 5v14", "M6.500 13.500L12 19l5.500-5.500"]), "3":SM(["M5 12h14", "M13.500 6.500L19 12l-5.500 5.500"])
  };
  const mvB = (act, v, ic, t, o) => { o = o || {}; return `<button type="button" data-act="${act}" data-v="${v}" class="${o.cls || ""}"${o.on == null ? "" : ` aria-pressed="${!!o.on}"`}${o.lab ? ` aria-label="${o.lab}"` : ""}${o.dis ? " disabled" : ""}>${IC[ic]}${t ? `<span>${t}</span>` : ""}</button>`; };
  const PADV = [[-1, 0], [0, 1], [0, -1], [1, 0]], padH = (act, w) => `<div class="mvG pad" role="group" aria-label="${w || "Slide it"}">${["left", "up", "down", "right"].map((t, i) => mvB(act, i, String(i), "", { lab:t })).join("")}</div>`;
  const bk = t => chip("back0", 1, t || "Back to the question");

  /* ---------------- fold it, try it: the cards on the way through ---------------- */
  function foldCard(){
    const l = needLive("fold"), L = S.R.L, t = tOf(l), n = Object.keys(l.done).length, y = Object.values(l.done).filter(Boolean).length, x = l.i != null && t >= 1 ? L[l.i] : null;
    return `<div class="vHead">Fold along…</div><div class="ovBtns" role="group" aria-label="Fold lines">${L.map((z, i) => chip("ln", i, `${i + 1}${l.done[i] == null ? "" : l.done[i] ? " ✓" : " ✗"}`, l.i === i && t > 0 ? " on" : "")).join("")}</div>${x ? vsay(x.ok ? "One half lands exactly on the other ✓ It is a line of symmetry." : "The halves don’t match. Red sticks out, and yellow isn’t covered.", x.ok ? "good" : "bad") : vsay("Click a line on the board, or its number here.", "ask")}${n ? `<div class="met">${n === L.length ? `All ${vs(n)} tried. ${y ? `${vs(y)} ${y === 1 ? "is a line" : "are lines"} of symmetry.` : "None of them is a line of symmetry."}` : `${vs(n)} of ${vs(L.length)} tried`}</div>` : ""}${x ? `<div class="ovBtns">${chip("unf", 1, "Unfold it")}</div>` : ""}`;
  }
  const ONEI = ["s", "x", "y", "l", "r", "h"];
  function tryOne(){
    const l = needLive("try"), R = S.R, q = S.q, t = tOf(l), n = l.done.length, i = l.i, at = i != null && t >= 1 ? moAt(R.C[i], q.P) : null;
    return `<div class="vHead">P${arrT}${PM}</div><div class="mvG" role="group" aria-label="Moves">${R.C.map((m, j) => mvB("one", j, ONEI[j], m.t === "r" && m.d !== 180 ? "Turn 90°" : cap(FITN(q, j)), { lab:cap(FITN(q, j)), on:i === j && t > 0, cls:l.done.includes(j) ? (R.fit[j] ? "y" : "n") : "" })).join("")}</div>${at ? vsay(R.fit[i] ? `P lands on ${PM} ✓` : `P lands at ${PT(at)}, not ${PT(q.A)}.`, R.fit[i] ? "good" : "bad") : vsay("Click a move to try it.", "ask")}<div class="met">${vs(n)} of 6 tried</div>`;
  }
  const arrT = " → ";
  function tryCard(){
    const l = needLive("try"), g = S.R.g, t = tOf(l), m = l.m, E = m && t >= 1 ? eviP(g, MV3[m]) : null, D = l.done;
    return `<div class="vHead">Make the move</div><div class="mvG one" role="group" aria-label="Moves">${["fy", "fx", "h"].map((k, i) => mvB("gm", k, "yxh"[i], cap(M3N[k]), { on:m === k && t > 0, cls:D.includes(k) ? (g.t.includes(k) ? "y" : "n") : "" })).join("")}</div>${E ? vsay(g.t.includes(m) ? `${PB(E.p)} lands on ${PB(moAt(MV3[m], E.p))}, which is on the graph too. So does every other point ✓` : `${PB(E.p)} lands on ${PB(moAt(MV3[m], E.p))}. That isn’t on the graph.`, g.t.includes(m) ? "good" : "bad") : vsay("Click a move to try it.", "ask")}`;
  }
  const cutI = s => s.length > 1 ? "x" : s[0].t === "s" ? "s" : s[0].t === "f" ? s[0].ax : "h";
  function tryCut(){
    const l = needLive("try"), c = S.R.c, t = tOf(l), i = l.i, W = i != null && t >= 1 ? madeBy(c, c.W[i].s) : null;
    return `<div class="vHead">Make ${c.to}</div><div class="mvG one" role="group" aria-label="Moves">${cutO().map(j => mvB("cm", j, cutI(c.W[j].s), cap(seqW(c.W[j].s)), { on:i === j && t > 0, cls:l.done.includes(j) ? (c.W[j].ok ? "y" : "n") : "" })).join("")}</div>${W ? vsay(W.ok ? `It makes ${c.to} ✓` : W.n ? `It makes ${W.n}, not ${c.to}.` : W.t, W.ok ? "good" : "bad") : vsay("Click a move to try it.", "ask")}`;
  }
  /* the right one isn't always first */
  const cutO = () => shufBy(S.q, S.R.c.W.map((w, i) => i), "co");

  /* ---------------- the live cards ---------------- */
  const row2 = (a, b) => `<div><span>${a}</span> <span>${b}</span></div>`, pLine = (z, w) => `<div>${bB(PN("P", z.P))} ${arrR} ${gG(PN(PM, w.P))}</div>`;
  function slideCard(){
    const q = S.q, s3 = is3(q), l = needLive("live"), z = flagOf(l.f), m = SL(...l.v), w = mapF(z, m), no = !l.v[0] && !l.v[1];
    return `<div class="bigN sm">${no ? "It hasn’t moved" : cap(wayW(l.v))}</div>${s3 ? vsay(no ? "Drag the purple handle." : `Every corner has moved ${wayW(l.v)}.`) : `<div class="lines"><div>${moRule(m)}</div>${pLine(z, w)}</div>`}${padH("nud")}<div class="ovBtns">${tog("arr", l.arr, s3 ? "An arrow for every dot" : "An arrow for every point")}${chip("undo1", 1, "Undo it", "", no)}${bk()}</div>${s3 ? "" : met(T_MTG)}`;
  }
  function twoCard(){
    const q = S.q, s3 = is3(q), l = needLive("live"), s = addV(l.v, l.u), home = !s[0] && !s[1];
    return `<div class="lines"><div>first ${O(wayW(l.v))}</div><div>then ${O(wayW(l.u))}</div></div><div class="bigN sm">${home ? "Home again ✓" : `Together: ${wayW(s)}`}</div>${s3 ? "" : `<div class="lines"><div>${moRule(SL(...s))}</div></div>`}${vsay(home ? "Each slide undoes the other." : "Can you make the second slide bring it home?", home ? "good" : "ask")}<div class="ovBtns">${tog("sw", l.sw, "The other order")}${bk()}</div>`;
  }
  function flipCard(){
    const q = S.q, s3 = is3(q), l = needLive("live"), z = flagOf(l.f), m = FL(l.ax, l.k), w = mapF(z, m), i = l.ax === "x" ? 1 : 0, P = ptsF(z), b = P.map(p => p[i] - l.k), cr = Math.min(...b) < 0 && Math.max(...b) > 0, tch = Math.min(...b.map(Math.abs)) === 0;
    return `${s3 ? "" : `<div class="ovBtns" role="group" aria-label="Mirror" style="margin-top:0">${["x", "y"].map(a => chip("ax", a, `The ${a}‑axis`, l.ax === a ? " on" : "")).join("")}</div><div class="lines"><div>${moRule(m)}</div>${pLine(z, w)}</div>`}${vsay(cr ? "They cross on the mirror. Points on the mirror don’t move." : tch ? "They touch on the mirror. A point on the mirror doesn’t move." : s3 ? "Each corner and its image are the same number of squares from the mirror." : `${l.ax === "x" ? "Above and below" : "Left and right"} have changed places.`, cr || tch ? "good" : "")}${padH("nudF", "Move the flag")}<div class="ovBtns">${s3 ? chip("ax", l.ax === "x" ? "y" : "x", l.ax === "x" ? "Upright mirror" : "Level mirror") : ""}${s3 ? "" : tog("arr", l.arr, "Every point")}${bk()}</div>${s3 ? "" : met(T_MTG)}`;
  }
  function turnCard(){
    const q = S.q, s3 = is3(q), l = needLive("live"), z = flagOf(l.f), a = l.a, m = TN(a, l.c), w = mapZ(z, p => moAt(m, p)), qt = Math.abs(a / 90 - Math.round(a / 90)) < 1e-6 && a !== 0, full = Math.abs(a) === 360, half = Math.abs(a) === 180;
    const nm = !a ? "It hasn’t turned" : full ? "A full turn: home again" : `${vs(Math.abs(Math.round(a)))}°${half ? "" : a > 0 ? " anticlockwise" : " clockwise"}`;
    return `<div class="bigN sm">${nm}</div>${a && !full ? vsay(half ? "180° is the same either way." : `or ${vs(360 - Math.abs(Math.round(a)))}° ${a > 0 ? "clockwise" : "anticlockwise"}`) : ""}${s3 || !qt || full ? "" : `<div class="lines"><div>${moRule(TN(deg4(a)))}</div>${pLine(z, w)}</div>`}<div class="mvG six" role="group" aria-label="Turn it">${mvB("qt", 90, "l", s3 ? "¼ turn" : "+90°", { lab:"A quarter turn anticlockwise", dis:a > 270 })}${mvB("qt", 180, "h", s3 ? "½ turn" : "180°", { lab:"A half turn", dis:a > 180 })}${mvB("qt", -90, "r", s3 ? "¼ turn" : MINUS + "90°", { lab:"A quarter turn clockwise", dis:a < -270 })}</div>${s3 ? vsay("Which point never moves?", "ask") : vsay(qt ? "How far is P from the origin? And P′?" : "Stop at a quarter turn to see the rule.", "ask")}<div class="ovBtns">${chip("qt0", 1, "Back to 0°", "", !a)}${bk()}</div>`;
  }
  /* get the sheet onto the flag */
  const MV5 = q => is3(q) ? [["fy", FL("y"), "y", "Flip left to right"], ["fx", FL("x"), "x", "Flip top to bottom"], ["h", TN(180), "h", "Half turn"], ["l", TN(90), "l", "¼ turn left"], ["r", TN(-90), "r", "¼ turn right"]] : [["fx", FL("x"), "x", "Flip in x‑axis"], ["fy", FL("y"), "y", "Flip in y‑axis"], ["h", TN(180), "h", "Turn 180°"], ["l", TN(90), "l", "Turn 90°", "Turn 90° anticlockwise"], ["r", TN(-90), "r", "Turn 90°", "Turn 90° clockwise"]];
  const fewM = M => { const id = M.a === 1 && M.d === 1, dg = turnsOver(M) && M.a === 0; return (id ? 0 : dg ? 2 : 1) + (M.e || M.f ? 1 : 0); };
  const logW = (q, m) => m.t === "s" ? "slide " + wayW(m.v) : m.t === "f" ? (is3(q) ? (m.ax === "x" ? "flip top to bottom" : "flip left to right") : `flip in ${m.ax}‑axis`) : m.d === 180 ? (is3(q) ? "half turn" : "turn 180°") : is3(q) ? `¼ turn ${m.d > 0 ? "left" : "right"}` : `90° ${m.d > 0 ? "anticlockwise" : "clockwise"}`;
  function logM(l, m){ const L = l.log, z = L[L.length - 1]; if(m.t === "s" && z && z.t === "s"){ const v = addV(z.v, m.v); L.pop(); if(v[0] || v[1]) L.push(SL(...v)); } else L.push(m); }
  function movesCard(){
    const q = S.q, l = needLive("live"), hit = !(S.go && l.an) && sameM(l.M, l.G), n = l.log.length, mn = fewM(l.G);
    return `<div class="mvG six" role="group" aria-label="Moves">${MV5(q).map(x => mvB("mv", x[0], x[2], x[3], { lab:x[4] || "" })).join("")}</div>${padH("mvs")}${hit ? vsay(`There ✓ ${n === mn ? (n === 1 ? "One move, and it can’t be fewer." : `${vs(n)} moves, and it can’t be fewer.`) : `${vs(n)} moves. It can be done in ${vs(mn)}.`}`, "good") : vsay(n ? "Not there yet. Is it back to front?" : "Get the sheet onto the green flag. Drag it, or press a move.", "ask")}${n ? `<div class="logL">${l.log.slice(-5).map(m => `<span>${logW(q, m)}</span>`).join("")}</div>` : ""}<div class="ovBtns">${chip("clrM", 1, "Start again", "", !n)}${chip("chal", 1, "Another one", hit ? " go" : "")}</div>`;
  }
  function oneCard(){
    const l = needLive("live"), C = FITS(l.P, l.A), same = eqP(l.P, l.A), F = C.map(m => eqP(moAt(m, l.P), l.A)), n = same ? 0 : F.filter(Boolean).length, nm = m => m.t === "s" ? (l.P[0] === l.A[0] && l.P[1] === l.A[1] ? "slide nowhere" : `slide ${wayW(m.v)}`) : m.t === "f" ? `flip in the ${m.ax}‑axis` : m.d === 180 ? "half-turn" : `90° ${m.d > 0 ? "anticlockwise" : "clockwise"}`;
    return `<div class="bigN">${same ? "–" : vs(n)} <small>of the 6 moves ${n === 1 ? "fits" : "fit"}</small></div><div class="evC">${C.map((m, i) => `<div class="${!same && F[i] ? "y" : ""}">${!same && F[i] ? "✓ " : ""}${cap(nm(m))}</div>`).join("")}</div>${vsay(same ? `Move ${PM} away from P.` : n === 1 ? "A slide always fits. Can you find a place where more of them do?" : n >= 3 ? "Where are P and P′ when three moves fit?" : "Two moves fit. Can you find a place with three?", "ask")}<div class="ovBtns">${bk()}</div>`;
  }
  const selH = (id, label, L, v) => `<label class="selL"><span>${label}</span><select data-sel="${id}">${L.map(([a, t]) => `<option value="${a}"${a === v ? " selected" : ""}>${t}</option>`).join("")}</select></label>`;
  /* the two moves as one: a slide, a flip or a turn, or none of them */
  function asOne(M){
    const m = moOf(M); if(m) return m.t === "s" && !m.v[0] && !m.v[1] ? "It is back where it started." : `One move does the same job: ${moSay(m)}.`;
    if(M.a === 0 && !M.e && !M.f) return `One flip does the same job, but its mirror slants: the line y\u00a0=\u00a0${M.b > 0 ? "" : MINUS}x.`;
    if(M.a === 0 && (M.b > 0 ? M.e === -M.f : M.e === M.f)) return `One flip does the same job, but its mirror slants: the line y\u00a0=\u00a0${M.b > 0 ? `x ${M.f < 0 ? MINUS : "+"} ${vs(Math.abs(M.f))}` : `${MINUS}x ${M.e < 0 ? MINUS : "+"} ${vs(Math.abs(M.e))}`}.`;
    return "It is back to front, but no single flip does this. No slide or turn does either.";
  }
  function pairFit(l){
    const A = pmv(l.a), B = pmv(l.b), ok = f => { const z = flagOf(f), P = [z]; [[A, B], [B, A]].forEach(([m, n]) => { const x = mapF(z, m); P.push(x, mapF(x, n)); }); return P.every(w => inL(ptsF(w))); };
    if(l.f && ok(l.f)) return; const f = aFlag((z, g) => ok(g) && oneQ(z) && Math.abs(z.P[0]) !== Math.abs(z.P[1])) || aFlag((z, g) => ok(g)); if(f) l.f = f;
  }
  function pairCard(){
    const l = needLive("live"), A = pmv(l.sw ? l.b : l.a), B = pmv(l.sw ? l.a : l.b), M = thenM(MAT(A), MAT(B)), N = thenM(MAT(B), MAT(A)), t = tOf(l), z = flagOf(l.f), L = PMV.map(x => [x[0], x[2]]);
    return `${selH(l.sw ? "pb" : "pa", "First", L, l.sw ? l.b : l.a)}${selH(l.sw ? "pa" : "pb", "Then", L, l.sw ? l.a : l.b)}${t >= 2 ? `<div class="lines"><div>${bB(PN("P", z.P))} ${arrR} ${PT(moAt(A, z.P))} ${arrR} ${gG(PT(mAt(M, z.P)))}</div></div>${vsay(asOne(M))}${l.seen ? vsay(sameM(M, N) ? "The same in either order." : "The other order ends somewhere else (grey).", sameM(M, N) ? "good" : "ask") : ""}` : vsay("Choose two moves. Will the order matter?", "ask")}<div class="ovBtns">${chip("pgo", 1, t >= 2 ? "Make them again" : "Make the moves", " go")}${chip("psw", 1, "Swap the order")}</div><div class="ovBtns">${bk()}</div>`;
  }
  const lnN = id => SHAPES[id].circle ? "no end" : vs(symS(id).L.length), orN = id => SHAPES[id].circle ? "no end" : vs(symS(id).n);
  function symCard(){
    const l = needLive("live"), Z = SHAPES[l.id], s = symS(l.id), fold = l.mode === "fold", t = tOf(l), ok = foldFits(l.id, l.a), n = s.n, inf = !!Z.circle, near = inf || Math.abs(l.r * n / 360 - Math.round(l.r * n / 360)) < 1e-3, L = Object.keys(SHAPES).map(k => [k, cap(SHAPES[k].n.replace(/^an? /, ""))]).sort((a, b) => a[1] < b[1] ? -1 : 1);
    const say = fold ? (t >= 1 ? vsay(ok ? "The halves match ✓ A line of symmetry." : "The halves don’t match.", ok ? "good" : "bad") : vsay("Drag the round handle to turn the line. Then fold.", "ask")) : l.r < .5 ? vsay("Drag the orange handle right round.", "ask") : vsay(near ? `It fits after ${vs(Math.round(l.r))}° ✓` : `${vs(Math.round(l.r))}°: it doesn’t fit here.`, near ? "good" : "");
    return `${selH("sh", "Shape", L, l.id)}<div class="ovBtns" role="group" aria-label="What to do" style="margin-top:0">${chip("sm", "fold", "Fold it", fold ? " on" : "")}${chip("sm", "turn", "Turn it", fold ? "" : " on")}</div>${say}<div class="ovBtns">${fold ? chip("fo", 1, t >= 1 ? "Unfold" : "Fold here", t >= 1 ? "" : " go") + tog("all", l.all, inf ? "" : "Every line").replace(/<button[^>]*><\/button>/, "") : chip("rt", 1, "Turn it right round", " go")}</div>${l.seen.length > 1 ? `<table class="symT"><tr><th></th><th>lines</th><th>order</th></tr>${l.seen.slice(-4).map(k => `<tr><td style="text-align:left;font-size:.82em;font-family:var(--uiFont);font-weight:800">${SHAPES[k].n.replace(/^an? /, "")}</td><td>${lnN(k)}</td><td>${orN(k)}</td></tr>`).join("")}</table>${vsay("Compare the two columns. What do you notice?", "ask")}` : ""}`;
  }
  function graphCard(){
    const l = needLive("live"), g = GRAPHS[l.id], m = gMove(l), t = tOf(l), fits = grTest(g, m), E = t >= 1 ? eviP(g, m) : null, L = Object.keys(GRAPHS).map(k => [k, plainE(GRAPHS[k])]);
    const w = l.mode === "y" ? `${LV("x")} = ${vs(l.k)}` : l.mode === "x" ? `${LV("y")} = ${vs(l.k)}` : PT(l.c), ev = E && E.p ? `${PB(E.p)} lands on ${PB(moAt(m, E.p).map(z0))}` : "";
    return `${selH("gr", "Graph", L, l.id)}<div class="ovBtns" role="group" aria-label="Which move" style="margin-top:0">${chip("gmo", "y", "Upright mirror", l.mode === "y" ? " on" : "")}${chip("gmo", "x", "Level mirror", l.mode === "x" ? " on" : "")}${chip("gmo", "h", "Half-turn", l.mode === "h" ? " on" : "")}</div>${l.mode === "h" ? `<div class="lines"><div>pin at ${O(w)}</div></div>` : stepr("gk", "mirror", w, l.k <= -5, l.k >= 5)}${t >= 1 ? vsay(fits ? `It matches ✓ ${l.mode === "h" ? "Rotational symmetry of order 2 about" : "An axis of symmetry:"} ${w}.` : `${ev}. That isn’t on the graph.`, fits ? "good" : "bad") : vsay(l.mode === "h" ? "Drag the pin, then turn the tracing." : "Drag the mirror, then flip the tracing.", "ask")}<div class="ovBtns">${chip("gt", 1, t >= 1 ? "Put it back" : l.mode === "h" ? "Turn it" : "Flip it", t >= 1 ? "" : " go")}${g.r ? "" : gBtn}</div>${met(T_MTG)}`;
  }
  const plainE = g => g.g.replace(/\^2/g, "²").replace(/\^3/g, "³").replace(/\^x/g, "ˣ").replace(/\//g, " ÷ ").replace(/ - /g, ` ${MINUS} `);
  const cutKey = P => { const pr = P.reduce((t, p, i) => t + dist(p, P[(i + 1) % P.length]), 0); return `${nameP(P)}|${P.length}|${pr.toFixed(3)}`; };
  function madeNow(l){ const c = S.R.c, J = joinP(c.K, c.M.map(p => mAt(l.M, p))); if(J.P){ const k = cutKey(J.P); if(!l.made.includes(k)) l.made.push(k); } }
  function cutCard(){
    const l = needLive("live"), c = S.R.c, J = S.go && l.an ? {} : joinP(c.K, c.M.map(p => mAt(l.M, p))), nm = [...new Set(l.made.map(k => k.split("|")[0]))];
    return `<div class="vHead">${J.P ? cap(nameP(J.P)) : J.over ? "Overlapping" : "Not touching"}</div><div class="mvG six" role="group" aria-label="Moves">${mvB("cv", "fy", "y", "Flip", { lab:"Flip left to right" })}${mvB("cv", "fx", "x", "Flip", { lab:"Flip top to bottom" })}${mvB("cv", "h", "h", "½ turn")}${mvB("cv", "l", "l", "¼ left")}${mvB("cv", "r", "r", "¼ right")}</div>${padH("cvs")}${vsay(J.P ? "The pieces meet edge to edge ✓" : J.over ? "The pieces can’t overlap. Slide it off." : "Drag the purple piece until an edge of it meets the blue piece.", J.P ? "good" : J.over ? "bad" : "ask")}${l.made.length ? `<div class="met">${vs(l.made.length)} different ${l.made.length === 1 ? "shape" : "shapes"} so far</div><div class="logL">${nm.slice(-5).map(n => `<span>${n.replace(/ \(.*/, "")}</span>`).join("")}</div>` : ""}<div class="ovBtns">${chip("clrC", 1, "Start again")}</div>`;
  }

  /* ---------------- the grapher beside this ---------------- */
  function toGrapher(){
    if(!window.MMTBeside) return; const l = needLive("live"), g = GRAPHS[l.id], E = (t, c) => ["e", t, c || 0, 0, {}]; let rows;
    if(g.r) return;   // the grapher can’t draw a circle yet, so there is no button for one
    { const s = g.g.replace(/^y = /, ""), k = l.k; rows = [E(`f(x) = ${s}`, 0)].concat(l.mode === "y" ? [E(k ? `y = f(${2 * k} - x)` : "y = f(-x)", 2), E(`x = ${k}`, 1)] : l.mode === "x" ? [E(k ? `y = ${2 * k} - f(x)` : "y = -f(x)", 2), E(`y = ${k}`, 1)] : [E(`y = ${l.c[1] ? 2 * l.c[1] + " " : ""}- f(${l.c[0] ? 2 * l.c[0] + " " : ""}- x)`.replace("= - f", "= -f").replace("(- x", "(-x"), 2)]); }
    window.MMTBeside.open("grapher", rows, { a:8, b:8 });
  }

  /* ---------------- hands on the board ---------------- */
  const spin1 = (p, c) => Math.atan2(p[1] - c[1], p[0] - c[0]) * 180 / Math.PI, near = (x, y) => Math.round((y - x) / 360) * 360;
  const unP = (F, p) => [F.x0 + (p[0] - F.x) / F.s, F.y1 - (p[1] - F.y) / F.s];
  /* move by whole squares, as far as it can go: both ways at once, or one of them */
  function step2(d, ok, put){ for(const v of [d, [d[0], 0], [0, d[1]]]){ if(ok(v)){ put(v); return; } } }
  function handDown(p){
    if(spotOn()){ const F = planeAt(S.step); if(!inBox(F, p)) return false; S.votes.land = snapG(F, p); REST.clear(); hintKey = ""; S.drag = { k:"none" }; return true; }
    if(!liveOn()) return false;
    const id = curId(), F = planeAt(S.step), q = S.q;
    if(id === "fold"){ const i = nearL(F, p); if(i < 0) return false; S.drag = { k:"none" }; setTimeout(() => doFold(i), 0); return true; }
    if(id === "try") return false;
    const h = hitHandle(p); if(!h) return false; const l = needLive("live"); settle(l); if((q.kind === "shape" || q.kind === "graph") && l.t) l.t = 0;
    S.drag = { k:h.k, p0:unP(F, p), l0:JSON.parse(JSON.stringify(l)), a0:null }; return true;
  }
  /* the fold line nearest the finger */
  function nearL(F, p){ const L = S.R.L.map((x, i) => { const w = x.a * Math.PI / 180, c = F.P(x.p), d = [Math.cos(w), -Math.sin(w)], r = 6.4 * F.s, e = endL(F, x); return { i, d:Math.min(dSeg(p, [c[0] - d[0] * r, c[1] - d[1] * r], [c[0] + d[0] * r, c[1] + d[1] * r]), e ? dist(p, e) * .35 : 99), c:dist(p, c) }; }).sort((a, b) => a.d - b.d)[0]; return L && L.d < Math.max(14, G.u * .8) && L.c > G.u * .8 ? L.i : -1; }
  function handMove(p){
    const D = S.drag, k = D && D.k; if(!k || k === "none") return; const F = planeAt(S.step), l = needLive("live"), q = S.q, o = D.l0, P = unP(F, p), d = [Math.round(P[0] - D.p0[0]), Math.round(P[1] - D.p0[1])], z0f = o.f && flagOf(o.f), s3 = is3(q);
    const fl = v => Object.assign({}, o.f, { P:addV(o.f.P, v) });
    if(q.tab === 1){
      if(k === "hM"){ step2(d, v => inL(ptsF(mapF(z0f, SL(...addV(o.v, v))))), v => { l.v = addV(o.v, v); }); return; }
      const A = v => mapF(z0f, SL(...v)); if(k === "hB") step2(d, v => inL(ptsF(A(addV(o.v, v)))) && inL(ptsF(A(addV(addV(o.v, v), o.u)))), v => { l.v = addV(o.v, v); }); else step2(d, v => inL(ptsF(A(addV(addV(o.v, o.u), v)))), v => { l.u = addV(o.u, v); }); return;
    }
    if(q.tab === 2){
      if(k === "hK"){ const i = l.ax === "x" ? 1 : 0, n = clamp(Math.round(P[i]), -5, 5); let j = n; const s = Math.sign(o.k - n) || 1; for(let t = 0; t < 11 && !inL(ptsF(mapF(z0f, FL(l.ax, j)))); t++) j += s; if(inL(ptsF(mapF(z0f, FL(l.ax, j))))) l.k = j; return; }
      step2(d, v => { const z = flagOf(fl(v)); return inL(ptsF(z)) && inL(ptsF(mapF(z, FL(l.ax, l.k)))); }, v => { l.f = fl(v); }); return;
    }
    if(q.tab === 3){
      if(k === "hC"){ const c = [clamp(Math.round(P[0]), -4, 4), clamp(Math.round(P[1]), -4, 4)]; l.c = c; return; } if(k === "hF"){ step2(d, v => inL(ptsF(flagOf(fl(v)))), v => { l.f = fl(v); }); return; }
      if(dist(P, o.c) < .3) return; const z = z0f, n = farN(z, o.c), b = spin1(z[n], o.c); let a = spin1(P, o.c) - b; a += near(a, D.a0 == null ? o.a : D.a0); D.a0 = a; a = clamp(a, -360, 360); const r = Math.round(a / 90) * 90; l.a = Math.abs(a - r) < 7 ? r : Math.round(a); return;
    }
    if(q.kind === "name"){ step2(d, v => inL([mAt(thenM(o.M, MAT(SL(...v))), midF(z0f))], 6.2), v => { l.M = thenM(o.M, MAT(SL(...v))); D.v = v; }); return; }
    if(q.kind === "one"){ const z = snapG(F, p), n = k === "hP" ? "P" : "A"; l[n] = [clamp(z[0], -6, 6), clamp(z[1], -6, 6)]; return; }
    if(q.kind === "shape"){
      const s = symS(l.id), c = s.c; if(dist(P, c) < .4) return; if(k === "hL"){ let a = spin1(P, c); a += near(a, D.a0 == null ? o.a : D.a0); D.a0 = a; const c5 = Math.round(a / 5) * 5, L = SHAPES[l.id].circle ? [] : s.L.map(x => x.a).concat(foldLines(l.id).filter(x => dist(x.p, c) < 1e-6).map(x => x.a)); let v = c5; L.forEach(x => { const y = x + Math.round((a - x) / 180) * 180; if(Math.abs(y - a) < 2.4) v = y; }); l.a = v; return; }
      const far = shP(l.id).reduce((b, p2) => dist(p2, c) > dist(b, c) + 1e-6 ? p2 : b, shP(l.id)[0]); let r = spin1(far, c) - spin1(P, c); r += near(r, D.a0 == null ? o.r : D.a0); D.a0 = r; r = clamp(r, 0, 360); if(!SHAPES[l.id].circle){ const st = 360 / s.n, j = Math.round(r / st) * st; if(Math.abs(r - j) < 3) r = j; } l.r = r; return;
    }
    if(q.kind === "graph"){ const z = snapG(F, p); if(k === "hC") l.c = [clamp(z[0], -5, 5), clamp(z[1], -5, 5)]; else l.k = clamp(z[l.mode === "y" ? 0 : 1], -5, 5); return; }
    if(q.kind === "cut"){ step2(d, v => S.R.c.M.map(a => addV(mAt(o.M, a), v)).every(a => Math.abs(a[0]) <= 7 && Math.abs(a[1]) <= 5), v => { l.M = thenM(o.M, MAT(SL(...v))); }); return; }
  }
  function handUp(){ const D = S.drag, l = S.live; if(!D || !l) return; if(S.q.kind === "name" && D.v && (D.v[0] || D.v[1])) logM(l, SL(...D.v)); if(S.q.kind === "cut" && curId() === "live") madeNow(l); }
  function handOver(p){ if(spotOn()) return inBox(planeAt(S.step), p) ? "cross" : ""; if(!liveOn()) return ""; if(curId() === "fold") return nearL(planeAt(S.step), p) >= 0 ? "pointer" : ""; return hitHandle(p) ? "grab" : ""; }
  function doFold(i){ if(curId() !== "fold") return; const l = needLive("fold"); if(l.i === i && tOf(l) >= 1){ goLive({ t:0 }, 700); return; } l.i = i; l.t = 0; goLive({ t:1 }, 1250, () => { l.done[i] = !!S.R.L[i].ok; }); }
  /* a sheet or a piece makes a move from a button */
  function anM(l, m, dur){ settle(l); l.an = m; l.t = 0; goLive({ t:1 }, dur || 1100, () => settle(l)); }
  function onAct(act, v){
    /* pressed while the picture is still arriving: finish that first */
    if(S.tw && S.tw.dir > 0 && ST[S.step] && (ST[S.step].hands || ST[S.step].sideKey === "live")) next();
    if(!liveOn()) return; const q = S.q, R = S.R, id = curId();
    if(id === "fold"){ const l = needLive("fold"); if(act === "ln") doFold(+v); else if(act === "unf") goLive({ t:0 }, 700); return; }
    if(id === "try"){
      const l = needLive("try"), go = (k, x, d) => { l[k] = x; l.t = 0; goLive({ t:1 }, d, () => { if(!l.done.includes(x)) l.done.push(x); }); };
      if(act === "one") go("i", +v, 1300); else if(act === "gm") go("m", v, 1700); else if(act === "cm") go("i", +v, R.c.W[+v].s.length > 1 ? 2300 : 1400); return;
    }
    const l = needLive("live"), z = l.f && flagOf(l.f); if(act === "grapher"){ toGrapher(); return; } settle(l);
    const nud = i => PADV[+i];
    if(act === "back0"){ delete LVS.live; S.live = null; }
    else if(act === "arr") l.arr = !l.arr; else if(act === "sw") l.sw = !l.sw; else if(act === "all") l.all = !l.all;
    else if(act === "nud"){ const n = addV(l.v, nud(v)); if(inL(ptsF(mapF(z, SL(...n))))) l.v = n; } else if(act === "undo1"){ goLive({ v:[0, 0] }, 900); return; }
    else if(act === "nudF"){ const f = Object.assign({}, l.f, { P:addV(l.f.P, nud(v)) }), y = flagOf(f); if(inL(ptsF(y)) && inL(ptsF(mapF(y, FL(l.ax, l.k))))) l.f = f; }
    else if(act === "ax"){ l.ax = v; if(is3(q)){ l.k = 0; } if(!inL(ptsF(mapF(z, FL(l.ax, l.k))))) l.k = 0; }
    else if(act === "qt"){ goLive({ a:clamp(Math.round((l.a + +v) / 90) * 90, -360, 360) }, 1000); return; } else if(act === "qt0"){ goLive({ a:0 }, 900); return; }
    else if(act === "mv"){ anM(l, MV5(q).find(x => x[0] === v)[1], 1200); return; } else if(act === "mvs"){ const m = SL(...nud(v)); if(inL([mAt(thenM(l.M, MAT(m)), midF(z))], 6.2)){ l.M = thenM(l.M, MAT(m)); logM(l, m); } }
    else if(act === "clrM"){ l.M = IDM; l.log = []; }
    else if(act === "chal"){ const A = MV5(q).map(x => x[1]); for(let i = 0; i < 300; i++){ let M = IDM; const n = rnd(1, 2); for(let j = 0; j < n; j++) M = thenM(M, MAT(pick(A))); if(Math.random() < .7) M = thenM(M, MAT(SL(rnd(-5, 5), rnd(-5, 5)))); const w = mapZ(z, p => mAt(M, p)); if(!inL(ptsF(w)) || sameM(M, IDM) || sameM(M, l.G) || !apart(ptsF(z), ptsF(w))) continue; l.G = M; break; } l.M = IDM; l.log = []; }
    else if(act === "pgo"){ l.t = 0; goLive({ t:2 }, 2800); return; } else if(act === "psw"){ l.sw = !l.sw; l.seen = true; l.t = 0; goLive({ t:2 }, 2800); return; }
    else if(act === "sm"){ l.mode = v; l.t = 0; } else if(act === "fo"){ goLive({ t:tOf(l) >= 1 ? 0 : 1 }, 1100); return; } else if(act === "rt"){ l.r = 0; goLive({ r:360 }, 5200); return; }
    else if(act === "gmo"){ l.mode = v; l.t = 0; if(v !== "h") l.k = 0; } else if(act === "gk"){ l.k = clamp(l.k + +v, -5, 5); l.t = 0; } else if(act === "gt"){ goLive({ t:tOf(l) >= 1 ? 0 : 1 }, 1700); return; }
    else if(act === "cv"){ const M = R.c.M.map(p => mAt(l.M, p)), c = [Math.round(mean(M)[0]), Math.round(mean(M)[1])], m = { fy:FL("y", c[0]), fx:FL("x", c[1]), h:TN(180, c), l:TN(90, c), r:TN(-90, c) }[v]; anM(l, m, 1000); return; }
    else if(act === "cvs"){ const n = thenM(l.M, MAT(SL(...nud(v)))); if(R.c.M.map(p => mAt(n, p)).every(a => Math.abs(a[0]) <= 7 && Math.abs(a[1]) <= 5)){ l.M = n; madeNow(l); } } else if(act === "clrC"){ l.M = IDM; }
    draw();
  }
  $("bOv").addEventListener("change", e => {
    const s = e.target.closest("[data-sel]"); if(!s || !liveOn()) return; const l = needLive("live"), v = s.value, k = s.dataset.sel; s.blur(); S.go = null;
    if(k === "sh"){ l.id = v; l.t = 0; l.r = 0; l.all = false; l.a = SHAPES[v].circle ? 60 : 90; if(!l.seen.includes(v)) l.seen.push(v); } else if(k === "gr"){ l.id = v; l.t = 0; l.k = 0; l.c = [0, 0]; } else { l[k === "pa" ? "a" : "b"] = v; l.t = 0; l.seen = false; pairFit(l); } draw();
  });
  function dynText(){ return null; }
  /* ↑ and ↓ move the sheet up and down, or a quarter of the way round */
  function liveKey(e){
    if(e.key === "6" && !is3({ stage:S.set.stage })) return true; if(!liveOn() || curId() !== "live") return false; const d = e.key === "ArrowUp" ? 1 : e.key === "ArrowDown" ? -1 : 0, t = S.q.tab; if(!d) return false;
    if(t === 1 && !needLive("live").u) onAct("nud", d > 0 ? 1 : 2); else if(t === 2) onAct("nudF", d > 0 ? 1 : 2); else if(t === 3) onAct("qt", d * 90); else if(S.q.kind === "name") onAct("mvs", d > 0 ? 1 : 2); else if(S.q.kind === "cut") onAct("cvs", d > 0 ? 1 : 2); else return false; return true;
  }

  /* ---------------- the question card ---------------- */
  const lvlH = () => `<span class="lvlRow">Level <span class="lvls" role="group" aria-label="Level">${Object.keys(LVN).map(l => `<button type="button" data-lvl="${l}" aria-pressed="${LVL() === l}">${LVN[l]}</button>`).join("")}</span></span>`;
  $("qVeil").addEventListener("click", e => { const b = e.target.closest("[data-lvl]"); if(!b) return; S.set.lvl = b.dataset.lvl; delete urlKeep.lvl; save(); $("lvlSel").value = S.set.lvl; newQ(); });
  function cardParts(){
    const q = S.q, R = S.R, K = q.kind, s3 = is3(q), fig = H => cardFig(560, Math.round(H * clamp((innerHeight - 560) / 208, .72, 1)), 15), N = t => t + lvlH(), P = R.z && R.z.P, PP = P && PNB("P", P), m = R.m, dt = s3 ? "the dot" : PP;
    if(K === "slide") return q.as === "rule" ? { t:"Use the rule", s:"A slide, or translation", slot:`A slide has the rule ${moRule(m)}. Where does it take ${PP}?`, fig:fig(262), note:N("What does each part of the rule do?") } : { t:"Slide it", s:"A slide, or translation", slot:`Slide the flag ${wayW(q.v)}. Where does ${dt} land?`, fig:fig(262), note:N(s3 ? "Does it matter which corner you follow?" : "What will happen to the other points?") };
    if(K === "two") return { t:"Two slides", s:"One after the other", slot:`Slide the flag ${wayW(q.v)}, then ${wayW(q.u)}. Where does ${dt} finish?`, fig:fig(262), note:N("Could one slide do the same job?") };
    if(K === "sback") return { t:"Undo the slide", s:"Work backwards", slot:s3 ? `This flag has already slid ${wayW(q.v)}. Where did it start?` : `After a slide of ${wayW(q.v)}, P is at ${PNB(PM, R.w.P)}. Where was P?`, fig:fig(262), note:N("What would take it back?") };
    if(K === "flip") return s3 ? { t:"Flip it", s:"A flip, or reflection", slot:"Flip the flag over the mirror line. Where does the dot land?", fig:fig(262), note:N("How far from the mirror is it?") } : { t:"Flip it", s:"A flip, or reflection", slot:q.as === "rule" ? `A flip has the rule ${moRule(m)}. Where does it take ${PP}?` : `Flip the flag in the ${q.ax}‑axis. Where does ${PP} land?`, fig:fig(262), note:N(q.as === "rule" ? "Which axis is the mirror?" : "Which of the two numbers will change?") };
    if(K === "fback"){ const y = q.ax === "x"; return { t:"Find the missing numbers", s:"A point and its image", slot:`${nw(y ? `P(${vs(q.P[0])},\u00a0${LV("a")})` : `P(${LV("a")},\u00a0${vs(q.P[1])})`)} is flipped in the ${q.ax}‑axis. Its image is ${nw(y ? `${PM}(${LV("b")},\u00a0${vs(R.A[1])})` : `${PM}(${vs(R.A[0])},\u00a0${LV("b")})`)}. Find ${LV("a")} and ${LV("b")}.`, fig:fig(262), note:N("Which coordinate stays the same?") }; }
    if(K === "turn") return s3 ? { t:"Turn it", s:"A turn, or rotation", slot:`Give the flag ${turn3(q.d)} about the pin. Where does the dot land?`, fig:fig(262), note:N("Which point doesn’t move?") } : { t:"Turn it", s:"A turn, or rotation", slot:`Turn the flag ${turnW(q.d)} about the origin. Where does ${PP} land?`, fig:fig(262), note:N("Which way will the flag point?") };
    if(K === "tback") return { t:"Undo the turn", s:"Work backwards", slot:s3 ? `This flag has already made ${turn3(q.d)} about the pin. Where did it start?` : `After a turn of ${turnW(q.d)} about the origin, P is at ${PNB(PM, R.w.P)}. Where was P?`, fig:fig(262), note:N("What would take it back?") };
    if(K === "name") return { t:"Which move?", s:"A flag, before and after", slot:`The blue flag moved to the green one${s3 ? " in one move" : ` in one move, and ${PP} went to ${PNB(PM, R.w.P)}`}. What was the move?`, fig:fig(262), note:N("Is it back to front?") };
    if(K === "one") return { t:"Is one point enough?", s:"A point, before and after", slot:`${PNB("P", q.P)} moved to ${PNB(PM, q.A)}. Was it a slide, a flip or a turn?`, fig:fig(262), note:N("How many moves would do it?") };
    if(K === "both") return { t:"Two moves, one name", s:"One after the other", slot:`${cap(moSay(R.ms[0]))}. Then ${moSay(R.ms[1])}. Which single move does the same job?`, fig:fig(256), note:N("Will the flag be back to front?") };
    if(K === "ord") return { t:"Does the order matter?", s:"The same two moves", slot:`${cap(moSay(R.ms[0]))}, then ${moSay(R.ms[1])}. Or the other way round. Is it the same?`, fig:fig(256), note:N("Decide before anything moves.") };
    if(K === "shape") return { t:"Which moves change nothing?", s:"The symmetry of a shape", slot:`How can you fold or turn ${R.sh.n.replace(/ /g, "\u00a0")} so that it fits exactly on itself?`, fig:fig(256), note:N("How many ways are there?") };
    if(K === "graph") return { t:"Which moves change nothing?", s:"The symmetry of a graph", slot:`Which move leaves the graph of ${nw(R.g.e)} looking exactly the same?`, fig:fig(262), note:N("What would you look for?") };
    return { t:"Cut it and move it", s:"The same pieces, a new shape", slot:`Cut ${R.c.n} into two pieces. Can you make ${R.c.to} with them?`, fig:fig(250), note:N("Will you slide, flip or turn?") };
  }
  const nw = t => `<span class="nw">${t}</span>`;
  return {
      reset(){ lastSvg = ""; REST.clear(); HOLD.clear(); },
      get $(){ return $; },
      get ALLM(){ return ALLM; },
      get AMB(){ return AMB; },
      get BELOW(){ return BELOW; },
      get CB_(){ return CB_; },
      get CC(){ return CC; },
      get CG(){ return CG; },
      get CLN(){ return CLN; },
      get CM(){ return CM; },
      get CO(){ return CO; },
      get CODE(){ return CODE; },
      get COL(){ return COL; },
      get CORNER(){ return CORNER; },
      get COS4(){ return COS4; },
      get CR(){ return CR; },
      get CUL(){ return CUL; },
      get CUTS(){ return CUTS; },
      get CV(){ return CV; },
      get DASH(){ return DASH; },
      get DEFQ(){ return DEFQ; },
      get DIR8(){ return DIR8; },
      get DOT(){ return DOT; },
      get DSH(){ return DSH; },
      get EQ(){ return EQ; },
      get FIRST(){ return FIRST; },
      get FITN(){ return FITN; },
      get FITS(){ return FITS; },
      get FL(){ return FL; },
      get FN(){ return FN; },
      get FO(){ return FO; },
      get FONTS(){ return FONTS; },
      get FR(){ return FR; },
      get G(){ return G; },
      get GF(){ return GF; },
      get GR(){ return GR; },
      get GRAPHS(){ return GRAPHS; },
      get GRL(){ return GRL; },
      get HIDE(){ return HIDE; },
      get HOLD(){ return HOLD; },
      get HR(){ return HR; },
      get IC(){ return IC; },
      get IDM(){ return IDM; },
      get IDX(){ return IDX; },
      get INTS(){ return INTS; },
      get KW(){ return KW; },
      get LIM(){ return LIM; },
      get LM(){ return LM; },
      get LN(){ return LN; },
      get LV(){ return LV; },
      get LVL(){ return LVL; },
      get LVN(){ return LVN; },
      get LVS(){ return LVS; },
      get M3N(){ return M3N; },
      get MAT(){ return MAT; },
      get MC(){ return MC; },
      get MEAS(){ return MEAS; },
      get MINUS(){ return MINUS; },
      get MIX(){ return MIX; },
      get MV3(){ return MV3; },
      get MV5(){ return MV5; },
      get NAMEQ(){ return NAMEQ; },
      get NAMET(){ return NAMET; },
      get NB(){ return NB; },
      get NO3(){ return NO3; },
      get NUM(){ return NUM; },
      get NZ(){ return NZ; },
      get O(){ return O; },
      get ONEI(){ return ONEI; },
      get OVS(){ return OVS; },
      get PADV(){ return PADV; },
      get PAIRS(){ return PAIRS; },
      get PB(){ return PB; },
      get PF(){ return PF; },
      get PM(){ return PM; },
      get PMV(){ return PMV; },
      get PN(){ return PN; },
      get PNB(){ return PNB; },
      get PRINT(){ return PRINT; },
      get PT(){ return PT; },
      get PU(){ return PU; },
      get RAD(){ return RAD; },
      get REST(){ return REST; },
      get REVEAL(){ return REVEAL; },
      get RV(){ return RV; },
      get S(){ return S; },
      get SCENE(){ return SCENE; },
      get SENT(){ return SENT; },
      get SET0(){ return SET0; },
      get SHAPES(){ return SHAPES; },
      get SHEET(){ return SHEET; },
      get SHL(){ return SHL; },
      get SIDES(){ return SIDES; },
      get SIN4(){ return SIN4; },
      get SL(){ return SL; },
      get SM(){ return SM; },
      get SQ(){ return SQ; },
      get ST(){ return ST; },
      get STEPL(){ return STEPL; },
      get STEPS(){ return STEPS; },
      get STORE(){ return STORE; },
      get TABS(){ return TABS; },
      get TAG(){ return TAG; },
      get TF(){ return TF; },
      get TL(){ return TL; },
      get TN(){ return TN; },
      get TW(){ return TW; },
      get T_MTG(){ return T_MTG; },
      get UP(){ return UP; },
      get VF(){ return VF; },
      get WCUT(){ return WCUT; },
      get WH(){ return WH; },
      get WHY(){ return WHY; },
      get WIN(){ return WIN; },
      get WL(){ return WL; },
      get WSH(){ return WSH; },
      get WT(){ return WT; },
      get X2(){ return X2; },
      get X3(){ return X3; },
      get Xi(){ return Xi; },
      get Yi(){ return Yi; },
      get aFlag(){ return aFlag; },
      get aTest(){ return aTest; },
      get absR(){ return absR; },
      get addI(){ return addI; },
      get addLand(){ return addLand; },
      get addPaper(){ return addPaper; },
      get addV(){ return addV; },
      get alongF(){ return alongF; },
      get anM(){ return anM; },
      get angAt(){ return angAt; },
      get apart(){ return apart; },
      get arcP(){ return arcP; },
      get arcTurn(){ return arcTurn; },
      get areaP(){ return areaP; },
      get arrR(){ return arrR; },
      get arrS(){ return arrS; },
      get arrT(){ return arrT; },
      get asDec(){ return asDec; },
      get asOne(){ return asOne; },
      get askP(){ return askP; },
      get atRest(){ return atRest; },
      get atS(){ return atS; },
      get axAt(){ return axAt; },
      get axN(){ return axN; },
      get axesS(){ return axesS; },
      get axisS(){ return axisS; },
      get bB(){ return bB; },
      get bk(){ return bk; },
      get blend(){ return blend; },
      get boxAt(){ return boxAt; },
      get boxOf(){ return boxOf; },
      get boxP(){ return boxP; },
      get buildSteps(){ return buildSteps; },
      get cand(){ return cand; },
      get cap(){ return cap; },
      get cardFig(){ return cardFig; },
      get cardGraph(){ return cardGraph; },
      get cardParts(){ return cardParts; },
      get cardWrap(){ return cardWrap; },
      get ccw(){ return ccw; },
      get cenN(){ return cenN; },
      get chainW(){ return chainW; },
      get chip(){ return chip; },
      get chipS(){ return chipS; },
      get chips(){ return chips; },
      get chipsOf(){ return chipsOf; },
      get circP(){ return circP; },
      get clamp(){ return clamp; },
      get clipL(){ return clipL; },
      get clipPoly(){ return clipPoly; },
      get clipSeg(){ return clipSeg; },
      get cmpT(){ return cmpT; },
      get cross3(){ return cross3; },
      get crossOf(){ return crossOf; },
      get crossS(){ return crossS; },
      get curId(){ return curId; },
      get curveS(){ return curveS; },
      get cutCard(){ return cutCard; },
      get cutI(){ return cutI; },
      get cutKey(){ return cutKey; },
      get cutO(){ return cutO; },
      get cutW(){ return cutW; },
      get d2(){ return d2; },
      get dSeg(){ return dSeg; },
      get dStr(){ return dStr; },
      get dashA(){ return dashA; },
      get decE(){ return decE; },
      get decS(){ return decS; },
      get declutter(){ return declutter; },
      get deg4(){ return deg4; },
      get derive(){ return derive; },
      get dist(){ return dist; },
      get doFold(){ return doFold; },
      get doneS(){ return doneS; },
      get dotAt(){ return dotAt; },
      get dotS(){ return dotS; },
      get dotsOf(){ return dotsOf; },
      get draw(){ return draw; },
      get dynText(){ return dynText; },
      get ease(){ return ease; },
      get easeOf(){ return easeOf; },
      get endL(){ return endL; },
      get endsOf(){ return endsOf; },
      get eqH(){ return eqH; },
      get eqLab(){ return eqLab; },
      get eqLabS(){ return eqLabS; },
      get eqP(){ return eqP; },
      get eqParts(){ return eqParts; },
      get eqR(){ return eqR; },
      get eqT(){ return eqT; },
      get esc(){ return esc; },
      get everyS(){ return everyS; },
      get eviP(){ return eviP; },
      get exact(){ return exact; },
      get f1(){ return f1; },
      get factsOf(){ return factsOf; },
      get farN(){ return farN; },
      get fewM(){ return fewM; },
      get fewest(){ return fewest; },
      get firstF(){ return firstF; },
      get flagAt(){ return flagAt; },
      get flagOf(){ return flagOf; },
      get flagS(){ return flagS; },
      get flipCard(){ return flipCard; },
      get flipOpts(){ return flipOpts; },
      get foldAt(){ return foldAt; },
      get foldCard(){ return foldCard; },
      get foldFits(){ return foldFits; },
      get foldLines(){ return foldLines; },
      get foldS(){ return foldS; },
      get frame(){ return frame; },
      get gBtn(){ return gBtn; },
      get gG(){ return gG; },
      get gMove(){ return gMove; },
      get gOf(){ return gOf; },
      get gcd(){ return gcd; },
      get goT(){ return goT; },
      get goodQ(){ return goodQ; },
      get grPts(){ return grPts; },
      get grS(){ return grS; },
      get grTest(){ return grTest; },
      get grabP(){ return grabP; },
      get gradP(){ return gradP; },
      get graphCard(){ return graphCard; },
      get graphMove(){ return graphMove; },
      get graphS(){ return graphS; },
      get grows(){ return grows; },
      get halfP(){ return halfP; },
      get handDown(){ return handDown; },
      get handMove(){ return handMove; },
      get handOver(){ return handOver; },
      get handUp(){ return handUp; },
      get hdlP(){ return hdlP; },
      get hdlS(){ return hdlS; },
      get hex3(){ return hex3; },
      get hitB(){ return hitB; },
      get idAt(){ return idAt; },
      get inBox(){ return inBox; },
      get inL(){ return inL; },
      get inQ1(){ return inQ1; },
      get infer(){ return infer; },
      get inp(){ return inp; },
      get insideP(){ return insideP; },
      get intS(){ return intS; },
      get is3(){ return is3; },
      get isHex(){ return isHex; },
      get isInt(){ return isInt; },
      get isQ(){ return isQ; },
      get isS(){ return isS; },
      get joinP(){ return joinP; },
      get joinsS(){ return joinsS; },
      get lOf(){ return lOf; },
      get landCard(){ return landCard; },
      get landOf(){ return landOf; },
      get landS(){ return landS; },
      get landS2(){ return landS2; },
      get landV(){ return landV; },
      get lastStep(){ return lastStep; },
      get lastSvg(){ return lastSvg; },
      get layoutBoard(){ return layoutBoard; },
      get leftM(){ return leftM; },
      get legsS(){ return legsS; },
      get lerp(){ return lerp; },
      get lerp2(){ return lerp2; },
      get liftT(){ return liftT; },
      get linS(){ return linS; },
      get lineS(){ return lineS; },
      get listAnd(){ return listAnd; },
      get liveCut(){ return liveCut; },
      get liveGraph(){ return liveGraph; },
      get liveKey(){ return liveKey; },
      get liveMove(){ return liveMove; },
      get liveMoves(){ return liveMoves; },
      get liveOn(){ return liveOn; },
      get liveOne(){ return liveOne; },
      get livePair(){ return livePair; },
      get liveSym(){ return liveSym; },
      get lnN(){ return lnN; },
      get lnS(){ return lnS; },
      get logM(){ return logM; },
      get logW(){ return logW; },
      get lvlH(){ return lvlH; },
      get lw(){ return lw; },
      get mAt(){ return mAt; },
      get mOf(){ return mOf; },
      get mPersp(){ return mPersp; },
      get madeBy(){ return madeBy; },
      get madeNow(){ return madeNow; },
      get makeQ(){ return makeQ; },
      get mapF(){ return mapF; },
      get mapZ(){ return mapZ; },
      get mean(){ return mean; },
      get met(){ return met; },
      get midF(){ return midF; },
      get midP(){ return midP; },
      get miniGraph(){ return miniGraph; },
      get mirS(){ return mirS; },
      get mixC(){ return mixC; },
      get mixF(){ return mixF; },
      get mixV(){ return mixV; },
      get mixW(){ return mixW; },
      get mkBack(){ return mkBack; },
      get mkBoth(){ return mkBoth; },
      get mkFb(){ return mkFb; },
      get mkFlip(){ return mkFlip; },
      get mkName(){ return mkName; },
      get mkOne(){ return mkOne; },
      get mkOrd(){ return mkOrd; },
      get mkSlide(){ return mkSlide; },
      get mkTurn(){ return mkTurn; },
      get mkTwo(){ return mkTwo; },
      get moAt(){ return moAt; },
      get moInv(){ return moInv; },
      get moOf(){ return moOf; },
      get moPart(){ return moPart; },
      get moRule(){ return moRule; },
      get moSay(){ return moSay; },
      get money(){ return money; },
      get moveP(){ return moveP; },
      get moveSeq(){ return moveSeq; },
      get movedS(){ return movedS; },
      get movesCard(){ return movesCard; },
      get mvB(){ return mvB; },
      get mvW(){ return mvW; },
      get nLin(){ return nLin; },
      get nX(){ return nX; },
      get nameP(){ return nameP; },
      get near(){ return near; },
      get nearL(){ return nearL; },
      get needLive(){ return needLive; },
      get neg(){ return neg; },
      get newLive(){ return newLive; },
      get nmA(){ return nmA; },
      get nmB(){ return nmB; },
      get noAx(){ return noAx; },
      get numH(){ return numH; },
      get numL(){ return numL; },
      get numT(){ return numT; },
      get numV(){ return numV; },
      get nw(){ return nw; },
      get offF(){ return offF; },
      get okQ(){ return okQ; },
      get onAct(){ return onAct; },
      get onB(){ return onB; },
      get onGr(){ return onGr; },
      get onLine(){ return onLine; },
      get onRay(){ return onRay; },
      get onStepDone(){ return onStepDone; },
      get onVote(){ return onVote; },
      get oneCard(){ return oneCard; },
      get oneQ(){ return oneQ; },
      get oneText(){ return oneText; },
      get orN(){ return orN; },
      get ordW(){ return ordW; },
      get orient(){ return orient; },
      get outcomeOf(){ return outcomeOf; },
      get ovFor(){ return ovFor; },
      get pLine(){ return pLine; },
      get padH(){ return padH; },
      get pairCard(){ return pairCard; },
      get pairFit(){ return pairFit; },
      get pairI(){ return pairI; },
      get paperCard(){ return paperCard; },
      get pathS(){ return pathS; },
      get pathT(){ return pathT; },
      get pathW(){ return pathW; },
      get perpG(){ return perpG; },
      get pgS(){ return pgS; },
      get pick(){ return pick; },
      get pieceS(){ return pieceS; },
      get pillS(){ return pillS; },
      get pinS(){ return pinS; },
      get plS(){ return plS; },
      get plain(){ return plain; },
      get plainE(){ return plainE; },
      get planeAt(){ return planeAt; },
      get planeF(){ return planeF; },
      get planeMix(){ return planeMix; },
      get planeNow(){ return planeNow; },
      get planeS(){ return planeS; },
      get plotAt(){ return plotAt; },
      get plotF(){ return plotF; },
      get pmv(){ return pmv; },
      get ptOpts(){ return ptOpts; },
      get ptS(){ return ptS; },
      get ptsF(){ return ptsF; },
      get qSig(){ return qSig; },
      get r6(){ return r6; },
      get rat(){ return rat; },
      get ratH(){ return ratH; },
      get ratT(){ return ratT; },
      get rawS(){ return rawS; },
      get rayEnd(){ return rayEnd; },
      get readL(){ return readL; },
      get readM(){ return readM; },
      get recF(){ return recF; },
      get recT(){ return recT; },
      get recTable(){ return recTable; },
      get reduceMotion(){ return reduceMotion; },
      get reflA(){ return reflA; },
      get reg(){ return reg; },
      get renderBoard(){ return renderBoard; },
      get renderOverlay(){ return renderOverlay; },
      get renderSprite(){ return renderSprite; },
      get resFor(){ return resFor; },
      get rightA(){ return rightA; },
      get ringS(){ return ringS; },
      get rnd(){ return rnd; },
      get rotA(){ return rotA; },
      get roundP(){ return roundP; },
      get row2(){ return row2; },
      get ruleOpts(){ return ruleOpts; },
      get ruleWhy(){ return ruleWhy; },
      get runStep(){ return runStep; },
      get rv(){ return rv; },
      get sameG(){ return sameG; },
      get sameL(){ return sameL; },
      get sameM(){ return sameM; },
      get sameP(){ return sameP; },
      get save(){ return save; },
      get say3(){ return say3; },
      get sayIt(){ return sayIt; },
      get sceneAt(){ return sceneAt; },
      get sceneCut(){ return sceneCut; },
      get sceneFb(){ return sceneFb; },
      get sceneGraph(){ return sceneGraph; },
      get sceneMove(){ return sceneMove; },
      get sceneName(){ return sceneName; },
      get sceneOne(){ return sceneOne; },
      get sceneRaw(){ return sceneRaw; },
      get sceneShape(){ return sceneShape; },
      get sceneTwo(){ return sceneTwo; },
      get seg(){ return seg; },
      get selH(){ return selH; },
      get seqW(){ return seqW; },
      get setChips(){ return setChips; },
      get setTab(){ return setTab; },
      get settle(){ return settle; },
      get shP(){ return shP; },
      get sharedE(){ return sharedE; },
      get sheetS(){ return sheetS; },
      get shufBy(){ return shufBy; },
      get shuffle(){ return shuffle; },
      get sideW(){ return sideW; },
      get signW(){ return signW; },
      get signed(){ return signed; },
      get singleOpts(){ return singleOpts; },
      get slideCard(){ return slideCard; },
      get slideRows(){ return slideRows; },
      get snapG(){ return snapG; },
      get snapP(){ return snapP; },
      get solidS(){ return solidS; },
      get special(){ return special; },
      get spin1(){ return spin1; },
      get spotOn(){ return spotOn; },
      get sqU(){ return sqU; },
      get stairS(){ return stairS; },
      get star(){ return star; },
      get step2(){ return step2; },
      get stepFor(){ return stepFor; },
      get stepMax(){ return stepMax; },
      get stepS(){ return stepS; },
      get stepr(){ return stepr; },
      get stepsBoth(){ return stepsBoth; },
      get stepsCut(){ return stepsCut; },
      get stepsFback(){ return stepsFback; },
      get stepsFlip(){ return stepsFlip; },
      get stepsFor(){ return stepsFor; },
      get stepsGraph(){ return stepsGraph; },
      get stepsName(){ return stepsName; },
      get stepsOne(){ return stepsOne; },
      get stepsOrd(){ return stepsOrd; },
      get stepsSback(){ return stepsSback; },
      get stepsShape(){ return stepsShape; },
      get stepsSlide(){ return stepsSlide; },
      get stepsTback(){ return stepsTback; },
      get stepsTurn(){ return stepsTurn; },
      get stepsTwo(){ return stepsTwo; },
      get stopLive(){ return stopLive; },
      get subH(){ return subH; },
      get subV(){ return subV; },
      get subsetsOf(){ return subsetsOf; },
      get swBack(){ return swBack; },
      get symCard(){ return symCard; },
      get symOf(){ return symOf; },
      get symS(){ return symS; },
      get tOf(){ return tOf; },
      get tabG(){ return tabG; },
      get tabX(){ return tabX; },
      get testS(){ return testS; },
      get theS(){ return theS; },
      get thenM(){ return thenM; },
      get ticks(){ return ticks; },
      get tile(){ return tile; },
      get tiles(){ return tiles; },
      get tipOf(){ return tipOf; },
      get toGrapher(){ return toGrapher; },
      get toR(){ return toR; },
      get tog(){ return tog; },
      get told(){ return told; },
      get topHs(){ return topHs; },
      get topRes(){ return topRes; },
      get topSig(){ return topSig; },
      get triS(){ return triS; },
      get trueNames(){ return trueNames; },
      get tryCard(){ return tryCard; },
      get tryCut(){ return tryCut; },
      get tryMove(){ return tryMove; },
      get tryOne(){ return tryOne; },
      get tsp(){ return tsp; },
      get turn3(){ return turn3; },
      get turnCard(){ return turnCard; },
      get turnO(){ return turnO; },
      get turnW(){ return turnW; },
      get turnsOver(){ return turnsOver; },
      get twoCard(){ return twoCard; },
      get txS(){ return txS; },
      get txW(){ return txW; },
      get unP(){ return unP; },
      get uni(){ return uni; },
      get uniq(){ return uniq; },
      get unit2(){ return unit2; },
      get verdict(){ return verdict; },
      get vs(){ return vs; },
      get vsay(){ return vsay; },
      get wake(){ return wake; },
      get wayS(){ return wayS; },
      get wayW(){ return wayW; },
      get winOf(){ return winOf; },
      get wind(){ return wind; },
      get xyI(){ return xyI; },
      get yOf(){ return yOf; },
      get ynumS(){ return ynumS; },
      get z0(){ return z0; }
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
   MOVES AND SYMMETRY (C14 to C19) — every move is a move of the whole
   plane, so one rule sends every point where it goes. A symmetry is a
   move that changes nothing. Sweet and Mild put the flag where it lands;
   from Medium it is the numbers.
   ===================================================================== */
const NZ = (a, b) => { let v; do v = rnd(a, b); while(!v); return v; };
const LVS_ = { sweet:"a", mild:"b", medium:"c", spicy:"d" }, sfM = (t, a, c) => t === "s" ? SF.SL(...a) : t === "f" ? SF.FL(a) : SF.TN(a);
/* the plain word and the word in the syllabus: both at Sweet, then the second */
const doW = (m, level, what) => { const w = what || "the flag", b = level === "sweet"; return m.t === "s" ? `${b ? "Slide (translate)" : "Translate"} ${w} ${SF.wayW(m.v)}` : m.t === "f" ? `${b ? "Flip (reflect)" : "Reflect"} ${w} in ${SF.axN(m)}` : `${b ? "Turn (rotate)" : "Rotate"} ${w} ${SF.turnW(m.d)} about the origin`; };
const doneW = m => m.t === "s" ? `translated ${SF.wayW(m.v)}` : m.t === "f" ? `reflected in ${SF.axN(m)}` : `rotated ${SF.turnW(m.d)} about the origin`;
const nameW = m => m.t === "s" ? `a translation, ${SF.wayW(m.v)}` : m.t === "f" ? `a reflection in ${SF.axN(m)}` : `a rotation, ${SF.turnW(m.d)}`;
const ruleW = m => SF.moRule(m), ruR = m => SF.moRule(m, 1), at_ = (m, p) => SF.moAt(m, p), sameMv = (a, b) => SF.sameM(SF.MAT(a), SF.MAT(b)), M4 = () => [SF.FL("x"), SF.FL("y"), SF.TN(90), SF.TN(-90), SF.TN(180)];
const ptF = (p, o) => [F(p[0], Object.assign({ w:"co", neg:true, al:"x-coordinate" }, o || {})), F(p[1], Object.assign({ w:"co", neg:true, al:"y-coordinate" }, o || {}))];
/* the two numbers of a point; near: [[point, what went wrong]…] */
const PTQ = (o, p, near, tpl) => withS(NUMQ(Object.assign({ calc:false }, o), ptF(p), tpl || `${PTH ? "" : ""}P′ = (@0@, @1@)`), { say:v => { const z = (near || []).find(([q]) => q && !eqPt(q, p) && eqPt(q, v)); return z ? z[1] : ""; } });
const negV = p => [-p[0], -p[1]], isAx = p => !p[0] || !p[1];

/* ---------- slide ---------- */
function msSlide(level){
  const mv = SF.mkSlide(level === "sweet" ? "a" : level === "mild" ? "b" : "c", "5"); if(!mv) return null; const v = mv.v, m = SF.SL(...v), P = mv.f.P, A = at_(m, P);
  const why = () => `Every point goes ${SF.wayW(v)}: ${ruleW(m)}. So ${PNH("P", P)} goes to ${PNH("P′", A)}, and the rest of the flag goes with it, still the same way round.`;
  if(LVN[level] < 2) return flagQ({ cat:"ms-slide", key:"slide", q:level === "sweet" ? `${doW(m, level)}. Drag it to where it lands.` : `Every point moves by the same rule: ${ruleW(m)}. Drag the flag to where it lands.`, why }, mv.f, SF.MAT(m), { slips:[[SF.MAT(SF.SL(-v[0], -v[1])), "That goes the opposite way."], [SF.MAT(SF.SL(-v[0], v[1])), "Right and left are the wrong way round."], [SF.MAT(SF.SL(v[0], -v[1])), "Up and down are the wrong way round."], [SF.MAT(SF.SL(v[1], v[0])), `The first number is across and the second is up or down: ${SF.wayW(v)}.`]] });
  const T = mv.T, B = at_(m, T);
  return PTQ(SFQ(Object.assign({}, mv, { tab:1, lvl:"c" }), { cat:"ms-slide", key:"slideT", start:"card", stop:"card", only:["card"], only2:["go", "rule", "test"], view:"Slide (translate)", q:`The whole plane is translated by the rule ${ruleW(m)}. What is the image of ${PNH("T", T)}?`, why:() => `The rule is the same for every point: ${v[0] < 0 ? `take ${-v[0]} from` : `add ${v[0]} to`} ${X_}, and ${v[1] < 0 ? `take ${-v[1]} from` : `add ${v[1]} to`} ${Y_}. ${NW(`${plusH(T[0], v[0])} = ${vs(B[0])}`)} and ${NW(`${plusH(T[1], v[1])} = ${vs(B[1])}`)}.` }), B, [[at_(SF.SL(-v[0], -v[1]), T), "That goes the opposite way."], [at_(SF.SL(v[1], v[0]), T), "The first part of the rule is for x and the second is for y."], [v, "That is the slide itself. Where does T land?"], [[B[1], B[0]], "Those are the right numbers, in the wrong order."]], "T′ = (@0@, @1@)");
}
/* ---------- flip ---------- */
function msFlip(level){
  const mv = SF.mkFlip(level === "sweet" ? "a" : "b", "5"); if(!mv) return null; const m = SF.FL(mv.ax), o = SF.FL(mv.ax === "x" ? "y" : "x"), P = mv.f.P, A = at_(m, P), c = mv.ax === "x" ? Y_ : X_, s = mv.ax === "x" ? X_ : Y_;
  const rl = `${ruleW(m)}: ${s} stays the same and ${c} changes sign`;
  if(LVN[level] < 2) return flagQ({ cat:"ms-flip", key:"flip", q:level === "sweet" ? `${doW(m, level)}. Drag it to where it lands. Is it still the same way round?` : `Every point moves by the rule ${ruleW(m)}. Put the flag where it lands.`, why:() => `${rl}. So ${PNH("P", P)} goes to ${PNH("P′", A)}, just as far from ${SF.axN(m)} on the other side, and the flag is back to front.` }, mv.f, SF.MAT(m), { slips:[[SF.MAT(o), `That is a reflection in ${SF.axN(o)}. Use ${SF.axN(m)} as the mirror.`], [SF.MAT(SF.TN(180)), "That is a half-turn. A flip turns the flag back to front."]] });
  const T = mv.T, B = at_(m, T);
  return PTQ(SFQ(Object.assign({}, mv, { tab:2, lvl:"c", as:"words" }), { cat:"ms-flip", key:"flipT", start:"card", stop:"card", only:["card"], only2:["go", "across", "what", "test"], view:"Flip (reflect)", q:`The plane is ${doneW(m)}. What is the image of ${PNH("T", T)}?`, why:() => `${rl}. ${PNH("T", T)} goes to ${PNH("T′", B)}, straight across the mirror and just as far away.` }), B, [[at_(o, T), `That is a reflection in ${SF.axN(o)}. On ${SF.axN(m)}, points don’t move.`], [negV(T), "Only one of the numbers changes sign."], [T, "Only a point on the mirror stays where it is."], [[T[1], T[0]], `That is a reflection in the line ${EQ0(`${Y_} = ${X_}`)}.`]], "T′ = (@0@, @1@)");
}
/* ---------- turn ---------- */
const turnR = d => { const a = ((d % 360) + 360) % 360; return a === 180 ? 180 : a === 90 ? 90 : -90; };
function msTurn(level){
  const mv = SF.mkTurn({ sweet:"a", mild:"b", medium:"b", spicy:"d" }[level], "5"); if(!mv) return null; const m = SF.TN(mv.d), e = SF.TN(turnR(mv.d)), op = SF.TN(-e.d), P = mv.f.P, A = at_(m, P), big = Math.abs(mv.d) > 180, eq = big ? `${SF.turnW(mv.d)} finishes in the same place as ${SF.turnW(e.d)}. ` : "";
  const path = p => `The path from the origin to the point is ${SF.pathW(p)}. After the turn it is ${SF.pathT(p, e.d)}.`;
  if(LVN[level] < 2) return flagQ({ cat:"ms-turn", key:"turn" + Math.abs(mv.d), q:`${doW(m, level)}. ${level === "sweet" ? "Put it where it lands. Use the buttons to turn it." : "Put it where it lands."}`, why:() => `${eq}${path(P)} So ${PNH("P", P)} goes to ${PNH("P′", A)}, by the rule ${ruleW(e)}. The flag points a new way, and it isn’t back to front.` }, mv.f, SF.MAT(m), { slips:[[SF.MAT(op), Math.abs(e.d) === 180 ? "" : "That goes round the other way. Anticlockwise is the opposite way to the hands of a clock."], [SF.MAT(SF.TN(180)), "That is a half-turn, 180°."], [SF.MAT(SF.FL("x")), "That is a flip. A turn never turns the flag back to front."], [SF.MAT(SF.FL("y")), "That is a flip. A turn never turns the flag back to front."]] });
  const T = mv.T, B = at_(m, T);
  return PTQ(SFQ(Object.assign({}, mv, { tab:3, lvl:"c" }), { cat:"ms-turn", key:"turnT", start:"card", stop:"card", only:["card"], only2:["go", "path", "what", "name", "test"], view:"Turn (rotate)", q:`The plane is ${doneW(m)}. What is the image of ${PNH("T", T)}?`, why:() => `${eq}${path(T)} The rule is ${ruleW(e)}, so T goes to ${PTH(B)}.` }), B, [[at_(op, T), Math.abs(e.d) === 180 ? "" : "That goes round the other way."], [at_(SF.TN(180), T), "That is a half-turn. A quarter turn swaps the two numbers as well."], [[T[1], T[0]], "The numbers swap, but one of them changes sign as well."], [negV([T[1], T[0]]), "The numbers swap, but only one of them changes sign."], [at_(SF.FL("x"), T), "That is a reflection in the x-axis."], [at_(SF.FL("y"), T), "That is a reflection in the y-axis."]], "T′ = (@0@, @1@)");
}

/* ---------- rules ---------- */
function msRule(level){
  if(level === "sweet"){
    const a = NZ(-6, 6), b = NZ(-6, 6), S1 = SF.SL(a, 0), S2 = SF.SL(NZ(-6, 6), b), fl = pick(["x", "y"]), rows = [[ruleW(pick([S1, SF.SL(0, b)])), "s"], [ruleW(S2), "s"], [ruleW(SF.FL(fl)), "f"], [ruleW(SF.FL(fl === "x" ? "y" : "x")), "f"], [ruleW(SF.TN(180)), "r"], [ruleW(SF.TN(pick([90, -90]))), "r"]], P = shuffle([rows[pick([0, 1])], rows[pick([2, 3])], rows[4], rows[5]]);
    return SORTQ({ cat:"ms-rule", key:"sort", q:"Each rule moves every point on the plane. What sort of move is it?", nudge:`Try it on a point, such as ${PTH([4, 1])}. Where does it land?`, why:() => "Adding or taking away is a slide. One change of sign is a flip in an axis. Two changes of sign is a half-turn. Swapping the numbers with one change of sign is a quarter turn." }, P, [["s", "Slide"], ["f", "Flip"], ["r", "Turn"]]);
  }
  if(level === "spicy"){
    const f = SF.FL(pick(["x", "y"])), k = NZ(-7, 7), ac = f.ax === "y", s = ac ? SF.SL(k, 0) : SF.SL(0, k), fst = Math.random() < .5 ? [f, s] : [s, f], kk = fst[0] === f ? k : -k, C0 = ac ? X_ : Y_, neg = j => `−${C0}${j ? ` ${j < 0 ? "−" : "+"} ${Math.abs(j)}` : ""}`, pr = c => EQ0(`(${X_}, ${Y_}) → (${ac ? c : X_}, ${ac ? Y_ : c})`), pl = j => `${C0} ${j < 0 ? "−" : "+"} ${Math.abs(j)}`;
    return MC({ cat:"ms-rule", key:"ruletwo", q:`${doW(fst[0], level, "the plane")}, then ${lc(doW(fst[1], level, "it"))}. Which rule does both?`, opts:[pr(neg(kk)), pr(neg(-kk)), pr(pl(kk)), pr(neg(0))], whys:[null, "That makes the two moves in the other order.", "That is only the translation.", "That is only the reflection."], why:() => { const p = ac ? [2, 1] : [1, 2], a = at_(fst[0], p), b = at_(fst[1], a); return `Follow one point: ${PTH(p)} goes to ${PTH(a)}, then to ${PTH(b)}. ${fst[0] === f ? "The sign changes first, and then the translation is added." : "The translation comes first, so it changes sign as well."}`; } });
  }
  const m = pick(M4()), p = [5, 2], opts = [m].concat(shuffle(M4().filter(x => x !== m && !sameMv(x, m))).slice(0, 2));
  if(level === "mild") return MC({ cat:"ms-rule", key:"which" + m.t, q:`Which rule is ${nameW(m)}${m.t === "r" ? " about the origin" : ""}?`, opts:opts.map(ruleW).concat([EQ0(`(${X_}, ${Y_}) → (${Y_}, ${X_})`)]), whys:opts.map((x, i) => i ? `That sends ${PTH(p)} to ${PTH(at_(x, p))}: it is ${nameW(x)}.` : null).concat([`That sends ${PTH(p)} to ${PTH([2, 5])}: a reflection in the line y = x.`]), why:() => `Try ${PTH(p)}. ${cap(doneW(m))}, it lands on ${PTH(at_(m, p))}. So the rule is ${ruleW(m)}.` });
  return MC({ cat:"ms-rule", key:"move" + m.t, q:`What move is the rule ${ruleW(m)}?`, opts:opts.map(x => cap(nameW(x)) + (x.t === "r" ? " about the origin" : "")).concat([`A reflection in the line ${EQ0(`${Y_} = ${X_}`)}`]), whys:opts.map((x, i) => i ? `That sends ${PTH(p)} to ${PTH(at_(x, p))}. Where does the rule send it?` : null).concat([`That sends ${PTH(p)} to ${PTH([2, 5])}. Where does the rule send it?`]), why:() => `Try ${PTH(p)}: it lands on ${PTH(at_(m, p))}. ${m.t === "f" ? "One change of sign, and nothing swapped, is a reflection in an axis." : m.d === 180 ? "Both signs change, so it finishes on the opposite side of the origin: a half-turn." : "The numbers swap and one sign changes, so it is a quarter turn."}` });
}

/* ---------- which move was it? ---------- */
function msName(level){
  const mv = SF.mkName({ sweet:"a", mild:"b", medium:"b", spicy:"d" }[level], "5"); if(!mv) return null; const m = mv.m, z = SF.flagOf(mv.f), w = SF.mapF(z, m), t = m.t, b = LVN[level], wd = b ? ["a translation", "a reflection", "a rotation"] : ["a slide", "a flip", "a turn"];
  const alt = t === "s" ? [SF.SL(-m.v[0], -m.v[1]), SF.SL(m.v[1], m.v[0])] : t === "f" ? [SF.FL(m.ax === "x" ? "y" : "x")] : [SF.TN(m.d === 180 ? 90 : -m.d), SF.TN(m.d === 180 ? -90 : 180)], sh = x => x.t === "s" ? cap(SF.wayW(x.v)) : x.t === "f" ? cap(`in ${SF.axN(x)}`) : cap(SF.turnW(x.d));
  const pic = b < 2, win = winF(SF.ptsF(z).concat(SF.ptsF(w)), { pad:1, min:[13, 11] }), rows = [rowKeep(`${b ? "Has it gone" : "Is it"} back to front?`, t === "f" ? "y" : "n", [["y", "Yes", "Trace it in your mind. Could you slide or turn it to fit, without lifting it?"], ["n", "No", "Trace it in your mind. You would have to turn the tracing over."]]), rowKeep("So it was", t, [["s", wd[0], t === "f" ? "A slide never turns the flag back to front." : "Does it still point the same way?"], ["f", wd[1], "A flip turns the flag back to front."], ["r", wd[2], t === "f" ? "A turn never turns the flag back to front." : "Does it point a new way?"]])];
  const od = t === "f" ? SF.TN(180) : t === "r" ? SF.FL(pick(["x", "y"])) : pick(M4()), A3 = t === "f" ? alt.concat(od) : [pick(alt), od]; /* the third line doesn’t give the second one away */
  if(b) rows.push(rowPick("Say all of it", [[sh(m)]].concat(A3.map(x => [sh(x), `That would take P to ${PTH(at_(x, z.P))}.`]))));
  if(b > 2) rows.push(rowPick("Its rule is", [[ruR(m)]].concat(alt.concat(t === "f" ? [SF.TN(90)] : []).map(x => [ruR(x), `That would take P to ${PTH(at_(x, z.P))}.`]))));
  const N = ["P", "Q", "R", "S"];
  return FORMQ({ cat:"ms-name", key:"name" + t, pic:pic ? picF(win, [{ flag:z, c:FCOL.f, nm:"P" }, { flag:w, c:FCOL.g, nm:"P′" }], "A flag on a grid, and its image") : "", q:pic ? "One move took the green flag to the purple one. What was it?" : `One move took PQRS to P′Q′R′S′. What was it? Sketch it if that helps.${tabQ([["Before"].concat(N.map(n => PNH(n, z[n]))), ["After"].concat(N.map(n => PNH(n + "′", w[n])))])}`, why:() => `It was ${nameW(m)}${t === "r" ? " about the origin" : ""}: ${ruleW(m)}. ${t === "f" ? "Only a flip turns the flag back to front." : t === "s" ? "It isn’t back to front, and every side still points the same way." : "It isn’t back to front, but it points a new way."}` }, rows);
}

/* ---------- where did it start? ---------- */
function msBack(level){
  if(level === "spicy" && Math.random() < .6){
    const q = SF.mkFb(), P = q.P, m = SF.FL(q.ax), A = at_(m, P), x = q.ax === "x", a = x ? P[1] : P[0], b = x ? A[0] : A[1], La = LV("a"), Lb = LV("b");
    return NUMQ(SFQ(Object.assign({ tab:2, lvl:"d" }, q), { cat:"ms-back", key:"fback", after:true, only:["stay", "oth", "go"], view:"Flip (reflect)", calc:false, q:`${doW(m, level, EQ0(`P(${x ? `${vs(P[0])}, ${La}` : `${La}, ${vs(P[1])}`})`))} and it lands on ${EQ0(`P′(${x ? `${Lb}, ${vs(A[1])}` : `${vs(A[0])}, ${Lb}`})`)}. Find ${La} and ${Lb}.`, why:() => `In ${SF.axN(m)}, ${x ? X_ : Y_} stays the same, so ${EQ0(`${Lb} = ${vs(b)}`)}. ${x ? Y_ : X_} changes sign, so ${EQ0(`${La} = ${vs(a)}`)}.` }), [F(a, { w:"co", neg:true, al:"a", slips:slipL(a, [[-a, "That one changes sign in this mirror."]]) }), F(b, { w:"co", neg:true, al:"b", slips:slipL(b, [[-b, "That one stays the same in this mirror."]]) })], `${La} = @0@ ,&ensp; ${Lb} = @1@`);
  }
  const t = pick([1, 3]), q = SF.mkBack(t, t === 1 ? "b" : "b", "5"); if(!q) return null; const m = t === 1 ? SF.SL(...q.v) : SF.TN(q.d), P = q.f.P, A = at_(m, P), un = t === 1 ? SF.SL(-q.v[0], -q.v[1]) : SF.TN(-q.d);
  return PTQ(SFQ(Object.assign({ tab:t, lvl:"c" }, q), { cat:"ms-back", key:"back" + t, after:true, only:["undo", "go", "chk"], view:t === 1 ? "Slide (translate)" : "Turn (rotate)", q:`P is ${doneW(m)}, and it lands on ${PNH("P′", A)}. Where was P?`, why:() => `Undo it: ${t === 1 ? SF.wayW(un.v) : SF.turnW(un.d)}. That takes ${PTH(A)} back to ${PTH(P)}. Check: ${NW(`${PTH(P)} → ${PTH(A)}`)}.` }), P, [[at_(m, A), "That makes the same move again. Go back the other way."], [A, "That is where it finished."], [[P[1], P[0]], "Those are the right numbers, in the wrong order."]], "P = (@0@, @1@)");
}

/* ---------- two moves ---------- */
function msTwo(level){
  if(level === "medium" && Math.random() < .5){
    const q = SF.mkTwo("b", "5"); if(!q) return null; const s = [q.v[0] + q.u[0], q.v[1] + q.u[1]];
    return withS(NUMQ(SFQ(Object.assign({ tab:1, lvl:"c" }, q), { cat:"ms-two", key:"twos", after:true, only:["go", "go2", "one", "ord"], view:"Slide (translate)", calc:false, q:`Translate the plane ${SF.wayW(q.v)}, then ${SF.wayW(q.u)}. Which one translation does the same job? Use a negative number for left or down.`, why:() => `Across: ${NW(`${plusH(q.v[0], q.u[0])} = ${vs(s[0])}`)}. Up: ${NW(`${plusH(q.v[1], q.u[1])} = ${vs(s[1])}`)}. So it is ${SF.wayW(s)}, in either order.` }), [F(s[0], { neg:true, al:"across", w:"co" }), F(s[1], { neg:true, al:"up", w:"co" })], `(${X_}, ${Y_}) → (${X_} + @0@ , ${Y_} + @1@)`), { say:v => eqPt(v, [q.v[0] - q.u[0], q.v[1] - q.u[1]]) ? "That takes the second slide away. Do one and then the other." : eqPt(v, negV(s)) ? "The signs are the wrong way round: right and up are positive." : eqPt(v, [Math.abs(s[0]), Math.abs(s[1])]) ? "Look at the directions: left and down are negative." : "" });
  }
  const q = SF.mkBoth(); if(!q) return null; const m = SF.moOf(SF.thenM(SF.MAT(q.m[0]), SF.MAT(q.m[1]))), same = SF.sameM(SF.MAT(m), SF.MAT(SF.moOf(SF.thenM(SF.MAT(q.m[1]), SF.MAT(q.m[0]))))), o = shuffle(M4().filter(x => !sameMv(x, m))).slice(0, 3), nm = x => cap(nameW(x)) + (x.t === "r" ? " about the origin" : ""), P = q.f.P, A = at_(q.m[0], P), B = at_(q.m[1], A);
  return MC(SFQ(Object.assign({ tab:4, lvl:"c" }, q), { cat:"ms-two", key:"both", after:true, only:["go", "go2", "one", "ord"], view:"Two moves", q:`${doW(q.m[0], level, "the flag")}, then ${lc(doW(q.m[1], level, "it"))}. Which one move does the same job?`, opts:[m].concat(o).map(nm), whys:[null].concat(o.map(x => `That sends ${PTH(P)} to ${PTH(at_(x, P))}. Follow it through the two moves.`)), why:() => `Follow one point: ${PTH(P)} goes to ${PTH(A)}, then to ${PTH(B)}. That is ${ruleW(m)}. ${q.m.every(x => x.t === "f") ? "Each flip turns the flag back to front, so two of them put it right again." : q.m.every(x => x.t === "r") ? "Turns about the same point just add." : "One flip and one turn leave the flag back to front, so it has to be a flip."}` }));
}

/* ---------- does the order matter? ---------- */
const ORDS = [["Translate 3 right, then translate 2 up", 1, "translations just add"], ["Reflect in the x‑axis, then in the y‑axis", 1, "each one changes the sign of a different number"], ["Rotate 90° clockwise, then 180°, about the origin", 1, "turns about the same point just add"], ["Reflect in the x‑axis, then translate 4 right", 1, "the translation goes along the mirror"], ["Reflect in the y‑axis, then translate 3 up", 1, "the translation goes along the mirror"], ["Reflect in the y‑axis, then translate 4 right", 0, "the reflection turns 4 right into 4 left"], ["Rotate 90° about the origin, then translate 2 up", 0, "the turn turns the translation as well"], ["Reflect in the x‑axis, then translate 3 down", 0, "the reflection turns 3 down into 3 up"], ["Rotate 180° about the origin, then translate 5 left", 0, "the turn makes 5 left into 5 right"], ["Rotate 90° about the origin, then reflect in the x‑axis", 0, "one order is a flip in y = x and the other is a flip in y = −x"]];
function msOrd(level){
  const y = shuffle(ORDS.filter(z => z[1])).slice(0, 2), n = shuffle(ORDS.filter(z => !z[1])).slice(0, 2);
  return SORTQ({ cat:"ms-ord", key:"order", q:"Make the same two moves in the other order. Does everything finish in the same place?", nudge:`Try one point, such as ${PTH([2, 1])}, both ways round.`, why:() => `Same: ${y.map(z => `${lc(z[0])} (${z[2]})`).join("; ")}. Different: ${n.map(z => `${lc(z[0])} (${z[2]})`).join("; ")}.` }, y.concat(n).map(z => [z[0], z[1] ? "y" : "n"]), [["y", "Same"], ["n", "Different"]]);
}

/* ---------- one point isn't enough ---------- */
function msOne(level){
  const a = pick([2, 3, 4, 5]) * pick([1, -1]), P = Math.random() < .6 ? [a, a * pick([1, -1])] : pick([[a, 0], [0, a]]), m0 = pick(M4().filter(m => !eqPt(at_(m, P), P))), A = at_(m0, P), d = [A[0] - P[0], A[1] - P[1]], L = [SF.SL(...d)].concat(M4()), yes = L.filter(m => eqPt(at_(m, P), A)), no = L.filter(m => !eqPt(at_(m, P), A)); if(yes.length < 2 || no.length < 2) return null; const Y1 = shuffle(yes.slice(1)).slice(0, 1).concat(yes[0]), N1 = shuffle(no).slice(0, 2), nm = m => cap(nameW(m)) + (m.t === "r" ? " about the origin" : "");
  return SORTQ({ cat:"ms-one", key:"one", q:`All you know is that ${PNH("P", P)} landed on ${PNH("P′", A)}. Which moves could it have been?`, nudge:`Make each move on ${PTH(P)}. Does it land on ${PTH(A)}?`, why:() => `It could be ${yes.map(m => nameW(m)).join(", or ")}. One point can’t settle it: follow a second point, or look at the whole shape.` }, Y1.map(m => [nm(m), "y"]).concat(N1.map(m => [nm(m), "n"])), [["y", "Could be"], ["n", "Can’t be"]]);
}

/* ---------- the symmetry of a shape ---------- */
const SYMP = { sweet:["rect", "square", "iso", "equi", "H", "T", "E", "arrow"], mild:["para", "rhomb", "kite", "trap", "N", "Z", "ell", "scal"], medium:["pent", "hex", "oct", "star", "mill", "prop", "plus", "rhomb"] };
const SORTSH = [["A kite", "l"], ["An isosceles trapezium", "l"], ["An isosceles triangle (not equilateral)", "l"], ["A parallelogram (not a rectangle or a rhombus)", "t"], ["The letter N", "t"], ["The letter S", "t"], ["A rectangle", "b"], ["A rhombus", "b"], ["An equilateral triangle", "b"], ["A regular pentagon", "b"], ["A scalene triangle", "n"], ["The letter F", "n"]];
function msSym(level){
  if(level === "spicy"){
    if(Math.random() < .5){ const P = ["l", "t", "b", "n"].map(k => pick(SORTSH.filter(z => z[1] === k))); return SORTQ({ cat:"ms-sym", key:"sortsym", q:"What sort of symmetry does each one have?", nudge:"Fold it in your mind, then turn it less than a full turn.", why:() => P.map(z => `${lc(z[0])}: ${{ l:"lines only", t:"it turns, but it doesn’t fold", b:"both", n:"neither" }[z[1]]}`).map((s, i) => i ? s : cap(s)).join(". ") + "." }, P, [["l", "Lines only"], ["t", "Turns only"], ["b", "Both"], ["n", "Neither"]]); }
    const n = pick([8, 9, 10, 12, 15, 18, 20]), a = 360 / n; return NUMQ({ cat:"ms-sym", key:"poly", q:`A regular polygon fits on itself every time it is turned ${vs(a)}°. How many sides does it have?`, why:() => `It fits ${NW(`360 ÷ ${vs(a)} = ${n}`)} times in a full turn, once for each side. It has ${n} lines of symmetry as well.` }, [F(n, { slips:slipL(n, [[180 / a, "Go all the way round: a full turn is 360°."], [a, "That is the angle. How many of them are there in a full turn?"]]) })], "@0@ sides");
  }
  const id = pick(SYMP[level]), Z = SF.SHAPES[id], s = SF.symS(id), L = s.L.length, n = s.n;
  return FORMQ(SFQ({ tab:5, kind:"shape", id, lvl:LVS_[level] }, { cat:"ms-sym", key:id, start:"card", stop:"card", only:["card"], only2:["fold", "lines", "spin"], view:"Symmetry", stepT:{ card:["Look first", "Where would you fold it? And if you turned it, when would it fit?"] }, q:`Here is ${Z.n}. Fold it in your mind, then turn it.`, why:() => `${cap(Z.n)} has ${L ? plur(L, "line", "lines") : "no lines"} of symmetry. It fits on itself ${n === 1 ? "only once, at the end of a full turn, so it has no rotational symmetry" : `${n} times in a full turn, every ${vs(360 / n)}°: rotational symmetry of order ${n}`}.` }), [rowNum("How many lines of symmetry?", L, { slips:slipL(L, [id === "para" ? [2, "The diagonals cut it into two equal halves, but one half doesn’t fold onto the other."] : id === "rect" ? [4, "Fold along a diagonal: the corners don’t meet."] : [2 * L, "Each line goes right through the shape. Count it once."], [n, "That is how many times it fits when it turns."]]) }), rowNum("In one full turn, how many times does it fit on itself?", n, { slips:slipL(n, [[0, "At the end of a full turn it always fits, so the least it can be is 1."], [2 * n, "Stop when you are back where you started."], n > 1 ? [n - 1, "Count the last one as well, at the end of the full turn."] : null].filter(Boolean)) })]);
}

/* ---------- where is the mirror? ---------- */
const flW = win => win, FLIPX = P => P.map(p => [p[1], p[0]]);
function msMir(level){
  if(LVN[level] < 1){ // a shape on the grid
    const k = NZ(-3, 3), c = rnd(-2, 1), T0 = pick([[[-4, -3], [4, -3], [2, 2], [-2, 2]], [[0, -4], [3, 1], [0, 3], [-3, 1]], [[-3, -3], [3, -3], [0, 3]], [[-3, -2], [0, 0], [3, -2], [0, 4]]]), up = Math.random() < .6, P0 = T0.map(p => [p[0] + k, p[1] + c]), P = up ? P0 : FLIPX(P0), ax = up ? "y" : "x", on = p => P.some(q => eqPt(p, q));
    return mirQ({ cat:"ms-mir", key:"mirS", q:"This shape has one line of symmetry. Drag the line until one half would fold onto the other.", why:() => `The line is ${EQ0(mirW({ ax, k }, 1))}. Each corner on one side has a partner just as far away on the other side.` }, [-8, 8, -7, 7], [{ poly:P, c:FCOL.f, fill:.14 }], { ans:[{ ax, k }], on, pts:P, no:"a corner of the shape" });
  }
  const k = level === "mild" ? NZ(-3, 3) : pick([-2.5, -1.5, -.5, .5, 1.5, 2.5, NZ(-3, 3)]), hf = !isInt(k), dn = Math.random() < .4 ? -1 : 1, c0 = dn > 0 ? rnd(-6, -2) : rnd(2, 6), c = hf ? c0 + (dn > 0 ? .75 : .25) : c0, f = x => dn * (x - k) * (x - k) + c, win = [-8, 8, -7, 7];
  if(level === "mild") return mirQ({ cat:"ms-mir", key:"mirP", q:"This graph has one line of symmetry. Drag the line until one half would fold onto the other.", why:() => `The line is ${EQ0(mirW({ ax:"y", k }, 1))}: it goes through the turning point. Points at the same height are just as far from it, on each side.` }, win, [{ fn:f, c:FCOL.f }], { ans:[{ ax:"y", k }], on:p => near0(f(p[0]), p[1]), pts:[[k + 1, f(k + 1)], [k, f(k)], [k + 2, f(k + 2)]], no:"on the graph" });
  const d = pick(hf ? [1.5, 2.5, 3.5, 4.5] : [2, 3, 4, 5]), h = NZ(-6, 6), e = pick([1, 2]) + (hf ? .5 : 0) + d, y2 = tryQ(() => NZ(-6, 6), y => y !== h);
  return withS(NUMQ({ cat:"ms-mir", key:"mirN", q:`A parabola has an upright line of symmetry. It goes through ${PTH([k - d, h])}, ${PTH([k + d, h])} and ${PTH([k + e, y2])}. Where is the line, and which other point has to be on the parabola?`, why:() => `Points at the same height are the same distance from the line, so it is halfway between them: ${EQ0(`${X_} = ${FR(plusH(k - d, k + d), 2)} = ${vs(k)}`)}. ${PTH([k + e, y2])} is ${vs(e)} to the right of it, so its partner is ${vs(e)} to the left: ${PTH([k - e, y2])}.` }, [F(k, { neg:true, al:"the line", slips:slipL(k, [[2 * k, "Add, then halve."], [d, "That is how far it is from the line. Where is the line?"]]) }), F(k - e, { neg:true, w:"co", al:"x-coordinate", slips:slipL(k - e, [[-(k + e), "That uses the y-axis as the mirror."], [k + e, "That is the point you were given."]]) }), F(y2, { neg:true, w:"co", al:"y-coordinate", slips:slipL(y2, [[-y2, "Folding over an upright line doesn’t change the height."]]) })], `${X_} = @0@ ,&ensp; (@1@, @2@)`), {});
}

/* ---------- the symmetry of a graph ---------- */
const GRP = { sweet:["sq", "lin", "flat", "circ"], mild:["dome", "lin2", "cub", "hyp", "exp"], medium:["sqR", "lin3", "cub4", "par2", "cub1", "hyp1", "hyp"] };
const ALGS = [[`${X_}<sup>4</sup> + 3${X_}<sup>2</sup>`, "e"], [`${X_}<sup>2</sup> − 5`, "e"], [`7 − 2${X_}<sup>2</sup>`, "e"], [`${X_}<sup>3</sup> + ${X_}`, "o"], [`2${X_}<sup>3</sup> − 5${X_}`, "o"], [`−4${X_}`, "o"], [`${X_}<sup>2</sup> + ${X_}`, "n"], [`${X_}<sup>3</sup> + 2`, "n"], [`3${X_} − 2`, "n"], [`${X_}<sup>3</sup> − ${X_}<sup>2</sup>`, "n"]];
const ALGF = [x => x ** 4 + 3 * x * x, x => x * x - 5, x => 7 - 2 * x * x, x => x ** 3 + x, x => 2 * x ** 3 - 5 * x, x => -4 * x, x => x * x + x, x => x ** 3 + 2, x => 3 * x - 2, x => x ** 3 - x * x];
function msGr(level){
  if(level === "spicy"){
    const i = rnd(0, ALGS.length - 1), [e, t] = ALGS[i], f = ALGF[i], a = 2, A = f(a), B = f(-a);
    return FORMQ({ cat:"ms-gr", key:"alg" + t, q:`${EQ0(`${Y_} = ${e}`)}. You don’t need to draw it: put −${X_} in place of ${X_}.`, why:() => `At ${EQ0(`${X_} = 2`)}, ${EQ0(`${Y_} = ${vs(A)}`)}. At ${EQ0(`${X_} = −2`)}, ${EQ0(`${Y_} = ${vs(B)}`)}. ${t === "e" ? `Every power of ${X_} is even, so the sign disappears: ${Y_} is the same on both sides.` : t === "o" ? `Every power of ${X_} is odd, so every term changes sign, and ${Y_} does as well.` : "Some terms change sign and some don’t, so neither move works."}` }, [rowKeep(`When ${X_} changes sign, ${Y_}`, t, [["e", "stays the same", `Try ${EQ0(`${X_} = 2`)} and ${EQ0(`${X_} = −2`)}.`], ["o", "changes sign", `Try ${EQ0(`${X_} = 2`)} and ${EQ0(`${X_} = −2`)}.`], ["n", "does neither", `Try ${EQ0(`${X_} = 2`)} and ${EQ0(`${X_} = −2`)}.`]]), rowKeep("So the graph lands on itself after", t, [["e", "a reflection in the y‑axis", `That sends ${PTH([2, A])} to ${PTH([-2, A])}. Is it on the graph?`], ["o", "a half-turn about the origin", `That sends ${PTH([2, A])} to ${PTH([-2, -A])}. Is it on the graph?`], ["n", "neither of those", "One of them does work."]])]);
  }
  const id = pick(GRP[level]), G = SF.GRAPHS[id], MV = { fy:SF.FL("y"), fx:SF.FL("x"), h:SF.TN(180) }, onG = p => G.r ? near0(p[0] * p[0] + p[1] * p[1], G.r * G.r) : G.gap === p[0] ? false : near0(G.f(p[0]), p[1]), Ps = G.pt || G.xs.map(x => [x, r6(G.f(x))]), miss = k => { const p = Ps.find(p => !onG(at_(MV[k], p)) && isInt(p[1])) || Ps.find(p => !onG(at_(MV[k], p))); return p ? `${PTH(p)} goes to ${PTH(at_(MV[k], p))}, which isn’t on the graph.` : ""; }, row = (k, w) => rowYN(w, G.t.includes(k), G.t.includes(k) ? "Try some points. Every one of them lands on the graph." : miss(k));
  return FORMQ(SFQ({ tab:5, kind:"graph", id, lvl:LVS_[level] }, { cat:"ms-gr", key:id, start:"card", stop:"card", only:["card"], only2:["try", "sum2"], view:"A graph", stepT:{ card:["Look first", "Imagine a tracing of the graph on top of it."] }, q:`This is ${EQ0(G.e)}. Which moves leave the whole graph looking the same?`, why:() => { const L = G.t.map(k => ({ fy:"a reflection in the y‑axis", fx:"a reflection in the x‑axis", h:"a half-turn about the origin" })[k]); return `${L.length ? `It lands on itself after ${L.join(", or ")}.` : "None of the three."}${["fy", "fx", "h"].filter(k => !G.t.includes(k)).slice(0, 1).map(k => ` In ${k === "h" ? "a half-turn" : `a reflection in the ${k[1]}‑axis`}, ${miss(k)}`).join("")}${G.ax ? ` It does have a line of symmetry, but a different one: ${EQ0(`${X_} = ${vs(G.ax.k)}`)}.` : G.c && level === "medium" ? ` It does have half-turn symmetry, but about ${PTH(G.c)}.` : ""}`; } }), [row("fy", "Reflect in the y‑axis"), row("fx", "Reflect in the x‑axis"), row("h", "Rotate 180° about the origin")]);
}
/* the other half of a graph */
function msTab(level){
  const half = LVN[level] > 1 || level !== "sweet" && Math.random() < .5, a = pick([1, 2, 3]), y0 = half ? 0 : rnd(-3, 1), sg = pick([1, -1]), f = half ? x => sg * (x * x * x - 9 * x) / 5 : x => sg * (x * x / 2 + y0), win = [-6, 6, -6, 6], X0 = half ? [1, 2, 3, 4].map(x => [x, f(x)]).filter(p => isInt(p[1]) && Math.abs(p[1]) <= 6 && p[1]) : [2, 4].map(x => [x, f(x)]).filter(p => Math.abs(p[1]) <= 6 && p[1]);
  const P = half ? tryQ(() => [rnd(2, 5), NZ(-5, 5)], p => Math.abs(p[0]) !== Math.abs(p[1])) : X0.length ? pick(X0) : null; if(!P) return null; const g = half ? x => P[1] * Math.pow(x / P[0], 3) : f, m = half ? SF.TN(180) : SF.FL("y"), B = at_(m, P);
  return PTQ({ cat:"ms-tab", key:half ? "halfT" : "halfF", pic:picF(win, [{ fn:g, from:0, c:FCOL.f }, { dots:[P], names:[plainT(PTH(P))], c:FCOL.f }], "Half of a graph"), pic2:() => picF(win, [{ fn:g, from:0, c:FCOL.f }, { fn:g, to:0, c:FCOL.g }, { dots:[P], names:[plainT(PTH(P))], c:FCOL.f }, { dots:[B], names:[plainT(PTH(B))], c:FCOL.g }], "The whole graph"), q:`Here is half of a graph. The whole graph lands on itself after ${half ? "a half-turn about the origin" : "a reflection in the y‑axis"}. Which other point has to be on it?`, why:() => `${half ? "A half-turn changes both signs" : `A reflection in the y‑axis keeps the height and changes the sign of ${X_}`}, so ${PTH(P)} has to land on ${PTH(B)}, and that has to be on the graph.` }, B, [[at_(half ? SF.FL("y") : SF.TN(180), P), half ? "That is a reflection. A half-turn changes both signs." : "That is a half-turn. A reflection in the y-axis keeps the height."], [at_(SF.FL("x"), P), "That is a reflection in the x-axis."], [P, "That one is on it already."]], "(@0@, @1@)");
}

/* ---------- a quarter turn and the gradient ---------- */
function msPerp(level){
  const p = tryQ(() => [NZ(1, 6), NZ(-6, 6)], v => Math.abs(v[0]) !== Math.abs(v[1]) && gcdA(v[0], Math.abs(v[1])) === 1 && (level === "spicy" || Math.abs(v[1]) % v[0] === 0 || v[0] <= 3)), d = pick([90, -90]), w = at_(SF.TN(d), p), g = rat(p[1], p[0]), h = rat(w[1] * Math.sign(w[0]), Math.abs(w[0]));
  return FORMQ({ cat:"ms-perp", key:"perp", pic:picF([-7, 7, -7, 7], [{ poly:[[0, 0], p], open:true, c:FCOL.f }, { dots:[[0, 0], p], names:["O", plainT(PNH("P", p))], c:FCOL.f }], "The interval from the origin to P"), pic2:() => picF([-7, 7, -7, 7], [{ poly:[[0, 0], p], open:true, c:FCOL.f }, { poly:[[0, 0], w], open:true, c:FCOL.g }, { dots:[[0, 0], p], names:["O", plainT(PNH("P", p))], c:FCOL.f }, { dots:[w], names:[plainT(PNH("P′", w))], c:FCOL.g }], "OP and its image after a quarter turn"), q:`Turn OP ${SF.turnW(d)} about the origin. What happens to its gradient?`, why:() => `The path from O was ${SF.pathW(p)}. After a quarter turn it is ${SF.pathW(w)}: the rise and the run have swapped, and one of them has changed sign. So ${ratH(g)} becomes ${ratH(h)}, and ${NW(`${ratH(g)} × ${h.n < 0 ? `(${ratH(h)})` : ratH(h)} = −1`)}. That is why perpendicular gradients multiply to −1.` }, [rowNum("Gradient of OP", g.v, { neg:true, frac:g.d > 1, slips:slipL(g.v, [[-g.v, "Does it go up or down from left to right?"], [1 / g.v, "That is run ÷ rise."]]) }), rowPick("P′ is", [[PTH(w)], [PTH([p[1], p[0]]), "The numbers swap, but one of them changes sign as well."], [PTH(negV(w)), "That goes round the other way."]]), rowNum("Gradient of OP′", h.v, { neg:true, frac:h.d > 1, slips:slipL(h.v, [[-h.v, "Look at the signs of the two coordinates of P′."], [1 / h.v, "That is run ÷ rise."], [g.v, "It has turned, so it isn’t as steep any more."]]) })]);
}
const gcdA = (a, b) => b ? gcdA(b, a % b) : a;

/* ---------- spot the mistake ---------- */
function msMis(level){
  const who = pick(PEOPLE), K = pick({ sweet:["axis", "slide", "count"], mild:["swap", "para", "slide2"], medium:["b2f", "cubic", "one2"], spicy:["order", "cubic", "dist"] }[level]), mk = (q, says, opts, why) => MC({ cat:"ms-mis", key:"mis" + K, q:`${q}${CLAIM(who, `“${says}”`)}What is wrong with that?`, opts:opts.map(o => o[0]), whys:opts.map((o, i) => i ? o[1] : null), why });
  const P = tryQ(() => [NZ(-6, 6), NZ(-6, 6)], p => Math.abs(p[0]) !== Math.abs(p[1]) && Math.min(Math.abs(p[0]), Math.abs(p[1])) > 1);
  if(K === "axis"){ const A = at_(SF.FL("x"), P); return mk(`Flip ${PTH(P)} in the x‑axis.`, `It is the x‑axis, so ${X_} changes: ${PTH(at_(SF.FL("y"), P))}.`, [[`${cap("the")} x‑axis is the mirror, so it is ${Y_} that changes sign`], ["Both numbers change sign", "That would be a half-turn."], ["The two numbers swap", "Try it: how far is each point from the mirror?"], ["Nothing. That is right", "Is that point just as far below or above the x-axis?"]], () => `The mirror is the x‑axis, so a point goes straight up or down across it: ${PTH(P)} lands on ${PTH(A)}.`); }
  if(K === "slide" || K === "slide2"){ const v = tryQ(() => [NZ(-6, 6), NZ(-6, 6)], v => Math.abs(v[0]) !== Math.abs(v[1])), A = at_(SF.SL(...v), P), W = at_(SF.SL(v[1], v[0]), P); if(K === "slide") return mk(`Slide ${PTH(P)} ${SF.wayW(v)}.`, `It lands on ${PTH(W)}.`, [["Across changes the first number, and up or down changes the second"], ["Up is negative", "Up is positive on the y-axis."], ["You have to multiply, not add", "Sliding adds or takes away."], ["Nothing. That is right", "Which number says how far across?"]], () => `${NW(`${plusH(P[0], v[0])} = ${vs(A[0])}`)} across, and ${NW(`${plusH(P[1], v[1])} = ${vs(A[1])}`)} up, so it lands on ${PTH(A)}.`); return mk(`The rule is ${ruleW(SF.SL(...v))}.`, `It moves the flag ${SF.wayW(negV(v))}.`, [["The signs are the wrong way round: adding goes right and up"], ["The two directions have been swapped over", "The first part is across. Is it?"], ["It turns the flag as well", "A slide doesn’t turn anything."], ["Nothing. That is right", `Try ${PTH([0, 0])}. Where does the rule send it?`]], () => `The rule sends ${PTH([0, 0])} to ${PTH(v)}. So it is ${SF.wayW(v)}.`); }
  if(K === "count") return mk("How many lines of symmetry does a rectangle have?", "Four: across the middle, down the middle, and the two diagonals.", [["A rectangle doesn’t fold onto itself along a diagonal"], ["It only folds across the middle", "Try folding it the other way as well."], ["Every shape with four sides has four lines", "A kite has one, and a parallelogram has none."], ["Nothing. That is right", "Take a sheet of paper and fold it along a diagonal."]], () => "The two halves are the same size, but the corners don’t meet. A rectangle has two lines of symmetry. A square has four.");
  if(K === "swap"){ const A = at_(SF.TN(90), P); return mk(`Turn ${PTH(P)} 90° anticlockwise about the origin.`, `A quarter turn swaps the numbers, so it lands on ${PTH([P[1], P[0]])}.`, [["One of the numbers has to change sign as well"], ["Both of the numbers have to change sign as well", "Then it would be a flip in the line y = −x."], ["The numbers don’t swap in a quarter turn", "They do: across becomes up, and up becomes across."], ["Nothing. That is right", "Join both points to the origin. Is the angle between them 90°?"]], () => `The path ${SF.pathW(P)} becomes ${SF.pathT(P, 90)}, so it lands on ${PTH(A)}. Swapping and nothing else is a flip in the line ${EQ0(`${Y_} = ${X_}`)}.`); }
  if(K === "para") return mk("Does a parallelogram have a line of symmetry?", "Yes. A diagonal cuts it into two equal triangles.", [["The two halves are equal, but one doesn’t fold onto the other"], ["The two triangles aren’t equal", "They are. But do they fold onto each other?"], ["It has two of them, not one", "Try folding along each diagonal."], ["Nothing. That is right", "Cut one out of paper and fold it."]], () => "One triangle has to be turned half-way round to fit on the other, not folded. A parallelogram has rotational symmetry of order 2, and no lines.");
  if(K === "b2f") return mk("A flag points right. After a move, it points left.", "It points the other way, so it was a flip.", [["A half-turn points it the other way too. Is it back to front?"], ["Only a slide can do that", "A slide never changes which way it points."], ["A flip can’t change which way it points", "It can. But so can something else."], ["Nothing. That is right", "Which other move points it the other way?"]], () => "A flip in an upright line and a half-turn both make it point left. Only the flip leaves it back to front, so look for that first.");
  if(K === "cubic"){ const x = pick([2, 3]); return mk(`The graph of ${EQ0(`${Y_} = ${X_}<sup>3</sup>`)} looks balanced on each side of the y‑axis.`, "So the y‑axis is a line of symmetry.", [[`${PTH([x, x ** 3])} would fold onto ${PTH([-x, x ** 3])}, which isn’t on it`], ["The x‑axis is its line of symmetry instead", `Would ${PTH([x, x ** 3])} fold onto a point on the graph?`], ["Curves can’t have lines of symmetry", "A parabola does."], ["Nothing. That is right", `What is ${EQ0(`(−${x})<sup>3</sup>`)}?`]], () => `${EQ0(`(−${x})<sup>3</sup> = −${x ** 3}`)}, so the other side goes down, not up. It has half-turn symmetry about the origin: ${PTH([x, x ** 3])} and ${PTH([-x, -(x ** 3)])} are both on it.`); }
  if(K === "one2"){ const a = pick([2, 3, 4, 5]); return mk(`${PNH("P", [a, a])} landed on ${PNH("P′", [-a, a])}.`, "So the plane was reflected in the y‑axis.", [["Other moves do that too. One point isn’t enough"], ["That is a reflection in the x‑axis", "Did the height change?"], ["A point can’t move on its own", "Every point moved. We only know about one of them."], ["Nothing. It has to be that", `Try turning ${PTH([a, a])} 90° anticlockwise about the origin.`]], () => `A slide of ${2 * a} left does it, and so does a turn of 90° anticlockwise about the origin. A second point would settle it.`); }
  if(K === "order"){ const k = pick([2, 3, 4, 5]); return mk(`Reflect in the y‑axis, then translate ${k} right.`, `That is the same as translating ${k} right first, and then reflecting.`, [["Reflecting last turns the translation round as well"], ["Two moves always give the same result in either order", "Follow the origin through both orders."], ["The order never matters for a reflection", "Sometimes it does. Follow a point through."], ["Nothing. They finish in the same place", `Start at ${PTH([1, 0])} and try both.`]], () => `${PTH([1, 0])} goes to ${PTH([-1, 0])}, then ${PTH([k - 1, 0])}. The other way round it goes to ${PTH([k + 1, 0])}, then ${PTH([-k - 1, 0])}.`); }
  const A = at_(SF.TN(90), P), n = P[0] ** 2 + P[1] ** 2; return mk(`${PTH(P)} is turned 90° anticlockwise about the origin, and lands on ${PTH(A)}.`, "It has moved a long way, so it is further from the origin now.", [["A turn keeps every point the same distance from the pin"], ["It is closer to the origin now", "Work out both distances from the origin."], ["Turning makes the whole shape bigger", "A turn never changes the size of anything."], ["Nothing. That is right", "Work out both distances from the origin."]], () => `Both are ${EQ0(`√${n}`).replace(`√${n}`, rootH(n))} from the origin: ${NW(`${sqs([0, 0], P)} = ${NW(`${sqs([0, 0], A)}`)}`)}. The point goes round a circle.`);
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
     MOVES AND SYMMETRY — the paper's sections (tools/linear-path-quiz/ws/
     mas.js). Slide, flip and turn, drawn and then written as a rule (A, B,
     C, D); name the move (E), undo it (F), two in a row (G); symmetry in
     shapes and in graphs (H, I, J); does the order matter (K); a flag to
     cut out (L); a mistake (M); fluency (N).
     ===================================================================== */
  const FC1 = "#0f766e", AXm = m => SF.axN ? SF.axN(m) : `the ${m.ax}\u2011axis`, W7 = [-7, 7, -7, 7], PG4 = ["P", "Q", "R", "S"], AR_ = `<span class="arR">→</span>`;
  const flL = (z, c, nm, o) => Object.assign({ flag:z, c:c || FC1, nm:nm || "P" }, o || {}), trL = (P, c, tag) => [{ poly:P, c, fill:.14, sw:2.4 }, dotsL(P, ["A", "B", "C"].map(n => n + (tag || "")), c)], mirL = ax => ({ poly:ax === "y" ? [[0, -7], [0, 7]] : [[-7, 0], [7, 0]], open:true, c:"#db2777", sw:3.4 });
  const pinL = { raw:g => `<circle cx="${f1q(g.X(0))}" cy="${f1q(g.Y(0))}" r="5.4" fill="#fff" stroke="#db2777" stroke-width="2.6"/>` };
  const AXF = t => t.replace(/([xy])\u2011axis/g, (m, v) => `${LV(v)}\u2011axis`), doS = (m, w) => AXF(doW(m, "sweet", w));
  const RULB = (lab, m, key) => key ? row(W_(lab), gK(ruleW(m))) : row(W_(lab), `<span class="nw">(${X_}, ${Y_}) ${AR_} ( <span class="ln sh s2"></span> , <span class="ln sh s2"></span> )</span>`);
  /* corners before and after */
  const BA = (names, pre, post, key, L, heads) => TQ(heads || ["Corner", "Before", "After"], names.map((n, k) => [`<b>${n}</b>`, PTH(pre[k]), L === 0 && k === 0 && !heads ? PTH(post[k]) : { a:PTH(post[k]), f:PBL }]), key, "baT");
  /* triangles by their corners */
  const TRB = [[[1, 1], [5, 2], [2, 5]], [[-5, 1], [-1, 2], [-4, 6]], [[-6, -2], [-2, -5], [-1, -1]], [[2, -1], [6, -3], [3, -6]], [[-4, 2], [-1, 5], [-1, 1]], [[1, -2], [4, -1], [5, -5]], [[2, 1], [6, 1], [3, 4]], [[-5, -1], [-2, -4], [-6, -5]]];
  const fitT = (used, k, f) => uniq(used, () => { const T = pick(TRB), m = f(); return m && T.map(p => at_(m, p)).every(p => Math.abs(p[0]) <= 7 && Math.abs(p[1]) <= 7) ? { T, m } : null; }, z => k + z.T + ruleW(z.m));
  const cSay = m => m.t === "s" ? "the same way round, and pointing the same way" : m.t === "f" ? "back to front" : "the same way round, but pointing another way";

  /* ---------- A, B, C: one move ---------- */
  function flagCard(level, used, sec, mv, m, o){
    const li = LVI[level], z = SF.flagOf(mv.f), w = SF.mapF(z, m), ex = o.lay || [], pre = PG4.slice(0, 3).map(n => z[n]), post = PG4.slice(0, 3).map(n => w[n]);
    return drawnQ(sec + JSON.stringify(mv.f) + ruleW(m), { full:true, side:true, cc:"wsPl wsMv", ask:`${li === 0 ? doS(m) : cap(doneQ(m))}. Draw where it lands.`, fig:() => GD(W7, ex.concat([flL(z)]), 4.7), figKey:() => GD(W7, ex.concat([flL(z), flL(w, PLN.green, "P′")]), 4.7),
      steps:(L_, key) => (o.pre ? o.pre(L_, key, z) : "") + BA(["P", "Q", "R"], pre, post, key, L_) + RING("The flag is now", ["the same way round", "back to front"], m.t === "f" ? 1 : 0, key) + (o.ask ? PLK(o.ask, o.ans, key) : "") + (li >= 1 ? RULB("Every point:", m, key) : ""), why:o.why(z, w) });
  }
  const doneQ = m => m.t === "s" ? `translate the flag ${SF.wayW(m.v)}` : m.t === "f" ? `reflect the flag in ${axW(m)}` : `rotate the flag ${SF.turnW(m.d)} about the origin`, axW = m => `the ${m.ax === "x" ? X_ : Y_}\u2011axis`;
  function wSlideM(level, i, o, used){
    const li = LVI[level];
    if(li < 2){ const mv = uniq(used, () => SF.mkSlide(LVS_[level], "5"), z => "sl" + JSON.stringify([z.f, z.v])); if(!mv) return null; const m = SF.SL(...mv.v), v = mv.v; return flagCard(level, used, "A", mv, m, { ask:li ? null : "What happens to the first number? And the second?", ans:`${v[0] < 0 ? "take away" : "add"} ${Math.abs(v[0])}; ${v[1] < 0 ? "take away" : "add"} ${Math.abs(v[1])}`, why:(z, w) => `Every point goes ${SF.wayW(v)}, so the flag doesn’t turn: ${NW(`${PTH(z.P)} ${AR_} ${PTH(w.P)}`)}.` }); }
    if(li === 2){ const q = fitT(used, "slT", () => SF.SL(NZ(-8, 8), NZ(-8, 8))); if(!q) return null; const { T, m } = q, B = T.map(p => at_(m, p)); return drawnQ("slT" + T + m.v, { full:true, side:true, cc:"wsPl wsMv", ask:`ABC is translated by the rule ${ruleW(m)}. Work out where it lands, then draw both triangles.`, fig:() => GD(W7, [], 4.7), figKey:() => GD(W7, trL(T, FC1).concat(trL(B, PLN.green, "′")), 4.7), steps:(L_, key) => BA(["A", "B", "C"], T, B, key, L_) + PLK("In words, the move is", SF.wayW(m.v), key) + PLK("AB and A′B′: what is the same?", "the length and the gradient", key), why:`The first part of the rule is across and the second is up or down. Nothing turns, so every side stays parallel to where it was.` }); }
    const q = uniq(used, () => { const T = pick(TRB), a = [NZ(-6, 6), NZ(-6, 6)], b = [NZ(-6, 6), NZ(-6, 6)], s = [a[0] + b[0], a[1] + b[1]], ok = v => T.every(p => Math.abs(p[0] + v[0]) <= 7 && Math.abs(p[1] + v[1]) <= 7); return ok(a) && ok(s) && s[0] && s[1] ? { T, a, b, s } : null; }, z => "sl2" + z.T + z.a + z.b); if(!q) return null; const m1 = SF.SL(...q.a), m2 = SF.SL(...q.b), ms = SF.SL(...q.s), un = SF.SL(-q.s[0], -q.s[1]), F2 = q.T.map(p => at_(ms, p));
    return drawnQ("sl2" + q.T + q.a + q.b, { full:true, side:true, cc:"wsPl wsMv", ask:`ABC is translated ${SF.wayW(q.a)}, and then ${SF.wayW(q.b)}. ${["A", "B", "C"].map((n, k) => PNH(n, q.T[k])).join(", ")}. Draw where it starts and where it finishes.`, fig:() => GD(W7, [], 4.7), figKey:() => GD(W7, trL(q.T, FC1).concat(trL(F2, PLN.green, "′")), 4.7), steps:(L_, key) => RULB("The first rule:", m1, key) + RULB("The second rule:", m2, key) + RULB("One rule for both:", ms, key) + PLK("It finishes at", F2.map((p, k) => PNH(["A′", "B′", "C′"][k], p)).join(", "), key) + RULB("The rule that takes it back:", un, key), why:`Two slides make one slide: add the steps across, and add the steps up. In either order, it finishes in the same place.` });
  }
  function wFlipM(level, i, o, used){
    const li = LVI[level], j = nth(used, "B" + level);
    if(li < 2){ const mv = uniq(used, () => { const z = SF.mkFlip(LVS_[level], "5"); return z && z.ax === (j % 2 ? "x" : "y") ? z : null; }, z => "fl" + JSON.stringify([z.f, z.ax])); if(!mv) return null; const m = SF.FL(mv.ax); return flagCard(level, used, "B", mv, m, { lay:[mirL(mv.ax)], ask:li ? null : "Which of the two numbers changes? How?", ans:`the ${mv.ax === "x" ? "second" : "first"} one: its sign`, why:(z, w) => `The mirror is ${axW(m)}. Each point goes straight across it, to just as far on the other side, so ${mv.ax === "x" ? X_ : Y_} stays the same and ${mv.ax === "x" ? Y_ : X_} changes sign: ${NW(`${PTH(z.P)} ${AR_} ${PTH(w.P)}`)}.` }); }
    if(li === 2){ const q = uniq(used, () => ({ T:pick(TRB) }), z => "fT" + z.T); if(!q) return null; const T = q.T, A = T.map(p => at_(SF.FL("x"), p)), B = T.map(p => at_(SF.FL("y"), p)); return drawnQ("fT" + T, { full:true, side:true, cc:"wsPl wsMv", ask:`Reflect ABC in the ${X_}\u2011axis. Then start again, and reflect it in the ${Y_}\u2011axis.`, fig:() => GD(W7, trL(T, FC1), 4.7), figKey:() => GD(W7, trL(T, FC1).concat(trL(A, PLN.green, ""), trL(B, "#6d28d9", "")), 4.7), steps:(L_, key) => TQ(["Corner", `In the ${X_}\u2011axis`, `In the ${Y_}\u2011axis`], ["A", "B", "C"].map((n, k) => [PNH(n, T[k]), { a:PTH(A[k]), f:PBL }, { a:PTH(B[k]), f:PBL }]), key, "baT") + RULB(`In the ${X_}\u2011axis:`, SF.FL("x"), key) + RULB(`In the ${Y_}\u2011axis:`, SF.FL("y"), key) + PLK("One move takes one image to the other. What is it?", "a rotation of 180° about the origin", key), why:`A point on the mirror doesn’t move. For the ${X_}\u2011axis it is ${Y_} that changes, because ${Y_} is how far away from that mirror you are.` }); }
    const q = uniq(used, () => { const ax = pick(["x", "y"]), k = NZ(-5, 5), T = pick(TRB), f = SF.FL(ax), s = ax === "y" ? SF.SL(k, 0) : SF.SL(0, k), A = T.map(p => at_(s, at_(f, p))), B = T.map(p => at_(f, at_(s, p))); return A.concat(B, T.map(p => at_(f, p)), T.map(p => at_(s, p))).every(p => Math.abs(p[0]) <= 7 && Math.abs(p[1]) <= 7) ? { ax, k, T, f, s, A, B } : null; }, z => "fsl" + z.ax + z.k + z.T); if(!q) return null; const c = q.ax === "y" ? X_ : Y_, w = j => `−${c} ${j < 0 ? "−" : "+"} ${Math.abs(j)}`, R = j => EQ0(`(${X_}, ${Y_}) ${AR_} (${q.ax === "y" ? w(j) : X_}, ${q.ax === "y" ? Y_ : w(j)})`), blank = `<span class="nw">(${X_}, ${Y_}) ${AR_} ( <span class="ln sh s2"></span> , <span class="ln sh s2"></span> )</span>`;
    return drawnQ("fsl" + q.ax + q.k + q.T, { full:true, side:true, cc:"wsPl wsMv", ask:`Reflect ABC in ${axW(q.f)}, then translate it ${SF.wayW(q.s.v)}. Now start again and make the same two moves in the other order.`, fig:() => GD(W7, [mirL(q.ax)].concat(trL(q.T, FC1)), 4.7), figKey:() => GD(W7, [mirL(q.ax)].concat(trL(q.T, FC1), trL(q.A, PLN.green, ""), trL(q.B, "#6d28d9", "")), 4.7), steps:(L_, key) => TQ(["Corner", "Reflect first", "Translate first"], ["A", "B", "C"].map((n, k) => [PNH(n, q.T[k]), { a:PTH(q.A[k]), f:PBL }, { a:PTH(q.B[k]), f:PBL }]), key, "baT") + row(W_("Reflect first:"), key ? gK(R(q.k)) : blank) + row(W_("Translate first:"), key ? gK(R(-q.k)) : blank) + PLK("Why are they different?", "reflecting last turns the translation round as well", key), why:`Here the translation goes ${q.ax === "y" ? "towards or away from" : "towards or away from"} the mirror, so the order matters. Along the mirror, it wouldn’t.` });
  }
  function wTurnM(level, i, o, used){
    const li = LVI[level];
    if(li < 2){ const mv = uniq(used, () => SF.mkTurn(LVS_[level], "5"), z => "tn" + JSON.stringify([z.f, z.d])); if(!mv) return null; const m = SF.TN(mv.d), e = SF.TN(turnR(mv.d)); return flagCard(level, used, "C", mv, m, { lay:[pinL], pre:(L_, key, z) => L_ === 0 ? row(W_(`The path to P is ${SF.pathW(z.P)}.`)) + PLK("After the turn, the path is", SF.pathT(z.P, e.d), key) : PLK("The path to P, before and after:", `${SF.pathW(z.P)}; ${SF.pathT(z.P, e.d)}`, key), why:(z, w) => `Turn the path and not only the point: ${SF.pathW(z.P)} becomes ${SF.pathT(z.P, e.d)}, so ${NW(`${PTH(z.P)} ${AR_} ${PTH(w.P)}`)}. ${Math.abs(e.d) === 180 ? "A half-turn changes both signs." : "A quarter turn swaps the two numbers, and one of them changes sign."}` }); }
    if(li === 2){ const q = uniq(used, () => ({ T:pick(TRB), d:pick([90, -90]) }), z => "tT" + z.T + z.d); if(!q) return null; const { T, d } = q, A = T.map(p => at_(SF.TN(d), p)), B = T.map(p => at_(SF.TN(180), p)); return drawnQ("tT" + T + d, { full:true, side:true, cc:"wsPl wsMv", ask:`Rotate ABC ${SF.turnW(d)} about the origin. Then start again, and rotate it 180°.`, fig:() => GD(W7, trL(T, FC1).concat([pinL]), 4.7), figKey:() => GD(W7, trL(T, FC1).concat(trL(A, PLN.green, ""), trL(B, "#6d28d9", ""), [pinL]), 4.7), steps:(L_, key) => TQ(["Corner", SF.turnW(d), "180°"], ["A", "B", "C"].map((n, k) => [PNH(n, T[k]), { a:PTH(A[k]), f:PBL }, { a:PTH(B[k]), f:PBL }]), key, "baT") + RULB(`${cap(SF.turnW(d))}:`, SF.TN(d), key) + RULB("180°:", SF.TN(180), key) + PLK("Why don’t we say which way for 180°?", "it finishes in the same place either way", key), why:`Every corner stays the same distance from the origin: it goes round a circle.` }); }
    const q = uniq(used, () => tryQ(() => ({ p:[NZ(1, 6), NZ(-6, 6)], d:pick([90, -90, 270, -270]) }), z => Math.abs(z.p[0]) !== Math.abs(z.p[1]) && gcdA(z.p[0], Math.abs(z.p[1])) === 1), z => "tp" + z.p + z.d); if(!q) return null; const { p, d } = q, e = SF.TN(turnR(d)), w = at_(e, p), g = rat(p[1], p[0]), h = rat(w[1] * Math.sign(w[0]), Math.abs(w[0]));
    return drawnQ("tp" + p + d, { full:true, side:true, cc:"wsPl wsMv", ask:`O is the origin, and P is ${PTH(p)}. Rotate OP ${SF.turnW(d)} about O. What happens to its gradient?`, fig:() => GD(W7, [{ poly:[[0, 0], p], open:true, c:FC1, sw:2.8 }, dotsL([p], ["P"], FC1), pinL], 4.7), figKey:() => GD(W7, [{ poly:[[0, 0], p], open:true, c:FC1, sw:2.8 }, { poly:[[0, 0], w], open:true, c:PLN.green, sw:2.8 }, dotsL([p], ["P"], FC1), dotsL([w], ["P′"], PLN.green), pinL], 4.7),
      steps:(L_, key) => (Math.abs(d) === 270 ? PLK(`Which quarter turn finishes in the same place?`, SF.turnW(e.d), key) : "") + PLK("The path to P, before and after:", `${SF.pathW(p)}; ${SF.pathT(p, e.d)}`, key) + PTL_("P′ is", w, key) + LBX(key, "Gradients:", W_("OP"), B_(ratH(g)), W_(", OP′"), B_(ratH(h))) + PLK("Multiply them.", `${NW(`${ratH(g)} × ${h.n < 0 ? `(${ratH(h)})` : ratH(h)} = −1`)}`, key) + PLK("Will that happen every time? Why?", "yes: the rise and the run swap, and one of them changes sign", key), why:`That is why perpendicular lines have gradients that multiply to −1.` });
  }

  /* ---------- D: one point, every rule ---------- */
  function wRulesM(level, i, o, used){
    const li = LVI[level], T = uniq(used, () => tryQ(() => li === 0 ? [rnd(1, 7), rnd(1, 7)] : [NZ(-7, 7), NZ(-7, 7)], p => p[0] !== p[1] && p[0] !== -p[1] && (li === 0 || p[0] < 0 || p[1] < 0)), p => "ru" + p); if(!T) return null; const s = SF.SL(NZ(-6, 6), NZ(-6, 6)), L = [s, SF.FL("x"), SF.FL("y"), SF.TN(90), SF.TN(-90), SF.TN(180)], R = li === 0 ? [L[0], L[1], L[2], L[5]] : li === 3 ? shuffle(L.slice(1)).slice(0, 3).concat([L[0]]) : [L[0]].concat(shuffle(L.slice(1))), wd = m => cap(m.t === "s" ? `translate ${SF.wayW(m.v)}` : m.t === "f" ? `reflect in ${axW(m)}` : `rotate ${SF.turnW(m.d)}`), show = li === 2 ? k => k % 2 : () => 0;
    const E3 = li === 3 ? [[-270, "Rotate 270° clockwise"], [270, "Rotate 270° anticlockwise"]].map(([d, w]) => [SF.TN(turnR(d)), w]) : [], RW = R.map((m, k) => [m, wd(m), show(k)]).concat(shuffle(E3).slice(0, 1).map(z => [z[0], z[1], 0]));
    return drawnQ("ru" + T + li + s.v, { full:true, cc:"wsEqs", ask:`T is ${PTH(T)}. Every turn is about the origin.${li === 2 ? " Some of the moves are missing, and some of the rules." : ""}`, steps:(L_, key) => TQ(["The move", "The rule for every point", "T lands on"], RW.map(([m, w, b]) => [b && !key ? `<span class="ln sh w2"></span>` : b ? gK(w) : w, b || L_ === 0 && m.t === "s" ? ruleW(m) : { a:ruleW(m), f:`<span class="nw rlB">(${X_}, ${Y_}) ${AR_} ( <span class="ln sh s2"></span> , <span class="ln sh s2"></span> )</span>` }, { a:PTH(at_(m, T)), f:PBL }]), key, "ruT") + (li >= 1 ? PLK(`Which moves keep T the same distance from the origin?`, "all of them except the translation", key) : ""), why:`Adding or taking away is a translation. One change of sign is a reflection in an axis. Swapping the numbers and changing one sign is a quarter turn. Two changes of sign is a half-turn.` });
  }

  /* ---------- E: which move was it? ---------- */
  function wNameM(level, i, o, used){
    const li = LVI[level], j = nth(used, "E" + level), mv = uniq(used, () => { const z = SF.mkName(LVS_[level] === "c" ? "b" : LVS_[level], "5"); return z && z.m.t === ["f", "s", "r"][(j + li) % 3] ? z : null; }, z => "nm" + JSON.stringify([z.f, z.m])); if(!mv) return null; const m = mv.m, z = SF.flagOf(mv.f), w = SF.mapF(z, m), W = li ? ["a translation", "a reflection", "a rotation"] : ["a slide (translation)", "a flip (reflection)", "a turn (rotation)"], pic = li < 3;
    return drawnQ("nm" + JSON.stringify([mv.f, m]), { full:true, side:pic, cc:pic ? "wsPl wsMv" : "wsEqs wsMv", ask:pic ? "One move took P to P′. What was it?" : "One move took PQRS to P′Q′R′S′. What was it? Sketch it if that helps.", fig:pic ? () => GD(W7, [flL(z), flL(w, "#6d28d9", "P′")], 4.7) : "", steps:(L_, key) => (pic ? "" : BA2(PG4.map(n => z[n]), PG4.map(n => w[n]))) + RING("Is it back to front?", ["yes", "no"], m.t === "f" ? 0 : 1, key) + RING("So it was", W, { s:0, f:1, r:2 }[m.t], key) + PLK("Describe it fully:", m.t === "s" ? SF.wayW(m.v) : m.t === "f" ? `in ${axW(m)}` : `${SF.turnW(m.d)}, about the origin`, key) + (li >= 1 ? RULB("Every point:", m, key) : "") + (li >= 2 ? m.t === "r" ? PLK("Another way to say the same turn:", Math.abs(m.d) === 180 ? "180° the other way" : SF.turnW(m.d > 0 ? m.d - 360 : m.d + 360), key) : m.t === "f" ? PLK("Which points wouldn’t move at all?", `the points on ${axW(m)}`, key) : PLK("Which move takes it back?", `a translation ${SF.wayW([-m.v[0], -m.v[1]])}`, key) : ""),
      why:m.t === "f" ? "Only a flip turns the flag back to front. The mirror is halfway between P and P′." : m.t === "s" ? "It isn’t back to front, and it still points the same way. Count the squares from P to P′." : "It isn’t back to front, but it points a new way. Join P and P′ to the origin to see the angle." });
  }
  const BA2 = (a, b) => `<table class="tblP ind baT"><tr><th></th>${PG4.map(n => `<th>${n}</th>`).join("")}</tr><tr><td class="tq"><b>Before</b></td>${a.map(p => `<td>${PTH(p)}</td>`).join("")}</tr><tr><td class="tq"><b>After</b></td>${b.map(p => `<td>${PTH(p)}</td>`).join("")}</tr></table>`;

  /* ---------- F: where did it start? ---------- */
  function wBackM(level, i, o, used){
    const li = LVI[level], mk1 = t => uniq(used, () => { const m = t === "s" ? SF.SL(NZ(-6, 6), NZ(-6, 6)) : t === "f" ? SF.FL(pick(["x", "y"])) : t === "h" ? SF.TN(180) : SF.TN(li === 3 ? pick([90, -90, 270, -270]) : pick([90, -90])), P = [NZ(-6, 6), NZ(-6, 6)]; return Math.abs(P[0]) !== Math.abs(P[1]) ? { m, P } : null; }, z => "bk" + ruleW(z.m) + z.P), R = [["s", "f", "h"], ["s", "f", "r", "h"], ["r", "s", "f", "h"], ["r", "s", "r"]][li].map(mk1); if(R.some(z => !z)) return null; const undo = m => m.t === "s" ? SF.wayW([-m.v[0], -m.v[1]]) : m.t === "f" ? "the same reflection again" : Math.abs(m.d) === 180 ? "another half-turn" : SF.turnW(-m.d);
    const byR = li === 2, fb = li === 3 ? uniq(used, () => SF.mkFb(), z => "fb" + z.P + z.ax) : null, a = LV("a"), b = LV("b");
    return drawnQ("bk" + R.map(z => ruleW(z.m) + z.P).join(), { full:true, cc:"wsEqs", ask:byR ? "Every point was moved by a rule. Which move undoes it, and where did each point start?" : "Each point has been moved. Where was it before? Every turn is about the origin.", steps:(L_, key) => TQ([byR ? "The rule" : "The move", "It landed on", "To undo it", "It started at"], R.map(({ m, P }) => [byR ? ruleW(m) : cap(m.t === "s" ? `translate ${SF.wayW(m.v)}` : m.t === "f" ? `reflect in ${axW(m)}` : `rotate ${SF.turnW(m.d)}`), PTH(at_(m, P)), { a:byR ? { s:`translate ${undo(m)}`, f:`reflect in ${axW(m)}`, r:`rotate ${Math.abs(m.d) === 180 ? "180°" : undo(m)}` }[m.t] : undo(m) }, { a:PTH(P), f:PBL }]), key, "bkT") + (fb ? (A => PLK(`A reflection in ${axW(SF.FL(fb.ax))} takes ${EQ0(`P(${fb.ax === "x" ? `${vs(fb.P[0])}, ${a}` : `${a}, ${vs(fb.P[1])}`})`)} to ${EQ0(`P′(${fb.ax === "x" ? `${b}, ${vs(A[1])}` : `${vs(A[0])}, ${b}`})`)}. Find ${a} and ${b}.`, `${EQ0(`${a} = ${vs(fb.ax === "x" ? fb.P[1] : fb.P[0])}`)}, ${EQ0(`${b} = ${vs(fb.ax === "x" ? A[0] : A[1])}`)}`, key))(at_(SF.FL(fb.ax), fb.P)) : ""), why:"Go back the other way. A reflection and a half-turn undo themselves. Check by making the move again." });
  }

  /* ---------- G: two moves ---------- */
  const TWP = (T => [null, [["x", "y"], [180, "x"], ["y", 180], ["y", "x"]], [[90, 90], [90, 180], [-90, -90], [180, -90], [-270, 180], [90, -270]], [[90, "x"], ["y", 90], ["x", 180], [-90, "y"], ["x", -90], [90, "y"]]].map(z => z && z.map(w => w.map(T))))(v => typeof v === "string" ? SF.FL(v) : SF.TN(v));
  const twoAt = (a, b, p) => at_(b, at_(a, p)), DG = (a, b) => (z => z.join() === "2,1" ? 1 : z.join() === "-2,-1" ? -1 : 0)(twoAt(a, b, [1, 2])), mirD = g => EQ0(`${Y_} = ${g < 0 ? "−" : ""}${X_}`), rulD = g => EQ0(`(${X_}, ${Y_}) ${AR_} (${g < 0 ? "−" : ""}${Y_}, ${g < 0 ? "−" : ""}${X_})`);
  function wTwoM(level, i, o, used){
    const li = LVI[level], j = nth(used, "G" + level), q = uniq(used, () => { const z = li === 0 ? SF.mkTwo("a", "5") : SF.mkTurn("b", "5"); if(!z) return null; const M_ = li === 0 ? [SF.SL(...z.v), SF.SL(...z.u)] : TWP[li][j % TWP[li].length], f = SF.flagOf(z.f), a = SF.mapF(f, M_[0]), b = SF.mapF(a, M_[1]); return SF.ptsF(f).concat(SF.ptsF(a), SF.ptsF(b)).every(p => Math.abs(p[0]) <= 7 && Math.abs(p[1]) <= 7) ? { M:M_, f, a, b, z } : null; }, z => "tw" + JSON.stringify([z.z.f, z.M])); if(!q) return null;
    const [m1, m2] = q.M, one = SF.moOf(SF.thenM(SF.MAT(m1), SF.MAT(m2))), same = PG4.every(n => twoAt(m1, m2, q.f[n]).join() === twoAt(m2, m1, q.f[n]).join()), ln = DG(m1, m2), an = m => m.t === "s" ? `translate ${SF.wayW(m.v)}` : m.t === "f" ? `reflect in ${axW(m)}` : `rotate ${SF.turnW(m.d)} about the origin`;
    return drawnQ("tw" + JSON.stringify([q.z.f, q.M]), { full:true, side:true, cc:"wsPl wsMv", ask:`${li === 0 ? doS(m1) : cap(doneQ(m1))}, then ${li === 0 ? lc(doS(m2, "it")) : doneQ(m2).replace("the flag", "it")}. Draw both images.`, fig:() => GD(W7, [flL(q.f)], 4.7), figKey:() => GD(W7, [flL(q.f), flL(q.a, "#94a3b8", " "), flL(q.b, PLN.green, "P′")], 4.7),
      steps:(L_, key) => PLK("P goes to, and then to", `${PTH(q.a.P)}, and then ${PTH(q.b.P)}`, key) + (li === 3 ? RING("After both moves, is it back to front?", ["yes", "no"], ln || one.t === "f" ? 0 : 1, key) : "") + (ln ? row(W_("One rule that does the same job:"), key ? gK(rulD(ln)) : `<span class="nw">(${X_}, ${Y_}) ${AR_} ( <span class="ln sh s2"></span> , <span class="ln sh s2"></span> )</span>`) : RULB("One rule that does the same job:", one, key)) + PLK(ln ? "So the one move is a flip. What is the mirror line?" : "So the one move is", ln ? mirD(ln) : an(one), key) + (li === 2 ? PLK("One move that takes it back to the start:", an(SF.TN(-one.d)), key) : "") + (li === 3 ? PLK("In the other order, where does P finish? So does the order matter?", `${PTH(twoAt(m2, m1, q.f.P))}, so ${same ? "no" : "yes"}`, key) : ""),
      why:q.M.every(m => m.t === "s") ? "Slides add: across with across, up with up." : q.M.every(m => m.t === "f") ? "Two flips put it the right way round again, so together they are a turn." : q.M.every(m => m.t === "r") ? "Turns about the same point add." : `One flip leaves it back to front, so the one move has to be a flip.${ln ? " Join P to P′: the mirror cuts that line in half, at right angles." : ""}` });
  }

  /* ---------- H: the symmetry of shapes ---------- */
  const SYB = [["rect", "iso", "square", "arrow", "equi", "H", "T", "kite"], ["para", "rhomb", "trap", "N", "scal", "E", "ell", "rect"], ["hex", "pent", "para", "plus", "Z", "kite", "star", "N"], ["mill", "oct", "prop", "star", "hex", "ell", "rhomb", "Z"]];
  function shpF(id, key, u){
    const Z = SF.SHAPES[id], s = SF.symS(id), S = (u || 2.9) * DK(), W = 11.4, H = 11, X = p => `${f1q((p[0] + W / 2) * 10)} ${f1q((H / 2 - p[1]) * 10)}`, ls = key ? s.L.map(l => { const a = l.a * Math.PI / 180, d = [Math.cos(a) * 5.5, Math.sin(a) * 5.5], t = v => [l.p[0] + d[0] * v, l.p[1] + d[1] * v], cl = p => [clamp(p[0], -5.6, 5.6), clamp(p[1], -5.4, 5.4)]; return `<path d="M${X(cl(t(-1)))}L${X(cl(t(1)))}" stroke="#15803d" stroke-width="2.6" stroke-dasharray="7 5"/>`; }).join("") : "";
    return `<svg class="pcPic shpP" viewBox="0 0 ${W * 10} ${H * 10}" width="${(W * S).toFixed(1)}mm" height="${(H * S).toFixed(1)}mm" role="img" aria-label="${Z.n}"><path d="M${Z.P.map(X).join("L")}Z" fill="#0f766e" fill-opacity=".1" stroke="#0f172a" stroke-width="2.6" stroke-linejoin="round"/>${ls}</svg>`;
  }
  function wSymS(level, i, o, used){
    const li = LVI[level], j = nth(used, "H" + level); if(j >= 2) return null; const ids = SYB[li].slice(j * 4, j * 4 + 4);
    return drawnQ("sy" + ids, { full:true, cc:"wsSy", ask:`Draw every line of symmetry. Then turn each shape in your mind: how many times does it fit on itself in one full turn?`, steps:(L_, key) => `<div class="shR ind">${ids.map(id => { const s = SF.symS(id); return `<div class="shC">${shpF(id, key)}<div class="shN">${cap(SF.SHAPES[id].n)}</div><div class="shA"><span>Lines</span>${key ? gK(s.L.length) : '<span class="ln sh s2"></span>'}<span>Fits</span>${key ? gK(s.n) : '<span class="ln sh s2"></span>'}</div></div>`; }).join("")}</div>` + (li >= 1 ? PLK("Which of them turn onto themselves but have no fold line?", listAnd(ids.filter(id => SF.symS(id).n > 1 && !SF.symS(id).L.length).map(id => SF.SHAPES[id].n)) || "none of them", key) : PLK("A shape that fits only once in a full turn: does it have rotational symmetry?", "no: everything fits after a full turn", key)),
      why:`The number of times it fits is its order of rotational symmetry. ${ids.includes("para") ? "A parallelogram’s diagonals cut it into two equal halves, but one half doesn’t fold onto the other." : ids.includes("rect") ? "A rectangle’s diagonals aren’t lines of symmetry: the corners don’t meet." : ids.includes("hex") || ids.includes("pent") || ids.includes("oct") ? "A regular polygon has as many lines of symmetry as it has sides, and fits that many times." : "Trace one and turn the tracing if you aren’t sure."}` });
  }

  /* ---------- I: the symmetry of graphs ---------- */
  const GRB = [["sq", "lin", "flat", "circ", "dome", "lin2"], ["cub", "sq", "exp", "hyp", "lin2", "dome"], ["cub4", "sqR", "circ", "lin3", "hyp", "flat"], ["par2", "cub1", "hyp1", "cub4", "exp", "lin3"]];
  const MVG = [["fy", `fold in the ${Y_}\u2011axis`], ["fx", `fold in the ${X_}\u2011axis`], ["h", "half\u2011turn about the origin"]];
  const grG = (id, o) => { const G = SF.GRAPHS[id]; return G.r ? { ring:G.r, c:FC1, sw:2.6 } : Object.assign({ fn:G.f, c:FC1, sw:2.8 }, G.gap != null ? { gaps:[G.gap] } : {}, o || {}); };
  function wGrS(level, i, o, used){
    const li = LVI[level], j = nth(used, "I" + level); if(j >= 2) return null; const ids = GRB[li].slice(j * 3, j * 3 + 3), oth = { sqR:`it folds in ${EQ0(`${X_} = 2`)}`, par2:`it folds in ${EQ0(`${X_} = 1`)}`, lin3:`it has half\u2011turn symmetry about ${PTH([0, 1])}`, cub1:`it has half\u2011turn symmetry about ${PTH([0, 1])}`, hyp1:`it has half\u2011turn symmetry about ${PTH([0, 1])}` };
    return drawnQ("gs" + ids, { full:true, cc:"wsSy", ask:"Imagine a tracing on top of each graph. Circle every move that leaves the whole graph looking the same.", steps:(L_, key) => `<div class="shR g3 ind">${ids.map(id => { const G = SF.GRAPHS[id], none = !G.t.length; return `<div class="shC">${GD([-6, 6, -6, 6], [grG(id)], 3.9)}<div class="shN">${EQ0(G.e)}</div><div class="shK">${MVG.map(([k, w]) => `<span class="cw${key && G.t.includes(k) ? " hitC" : ""}">${w}</span>`).join("")}<span class="cw${key && none ? " hitC" : ""}">none of these</span></div></div>`; }).join("")}</div>` + (li === 1 ? PLK(`Choose a graph that isn’t symmetrical in the ${Y_}\u2011axis. Give a point that shows it.`, showP(ids), key) : li > 1 ? PLK("If you circled “none of these”, can you find another symmetry?", ids.filter(id => !SF.GRAPHS[id].t.length).map(id => `${EQ0(SF.GRAPHS[id].e)}: ${oth[id] || "no, it has none"}`).join("; "), key) : ""),
      why:"To test a fold, take a point on the graph and find its image: if the image isn’t on the graph, that isn’t a symmetry. One point is enough to say no. To say yes, it has to work for every point." });
  }
  const showP = ids => { const id = ids.find(k => !SF.GRAPHS[k].t.includes("fy")), G = SF.GRAPHS[id], x = G.xs.filter(x => x > 0 && isInt(G.f(x)))[0]; return `${EQ0(G.e)}: ${PTH([x, G.f(x)])} is on it, but ${PTH([-x, G.f(x)])} isn’t`; };

  /* ---------- J: finish the graph ---------- */
  const HZ = [[[0, 4], [2, 1], [4, 3], [6, -1]], [[0, -2], [1, 2], [4, 2], [6, 5]], [[0, 1], [3, 4], [5, -2], [6, -2]], [[0, -4], [2, -1], [3, -3], [6, 3]]], HT = [[[0, 0], [2, 3], [4, 1], [6, 5]], [[0, 0], [1, -3], [4, -1], [6, -4]], [[0, 0], [2, 4], [3, 1], [6, 2]], [[0, 0], [2, -2], [4, 4], [6, 1]]];
  function wHalfM(level, i, o, used){
    const li = LVI[level], j = nth(used, "J" + level), hf = li === 0 ? false : li === 1 ? j % 2 === 0 : j % 2 === 1; if(j >= 4) return null;
    if(li < 2){ const P = (hf ? HT : HZ)[(j + li) % 4], m = hf ? SF.TN(180) : SF.FL("y"), Q = P.map(p => at_(m, p)); return drawnQ("hf" + hf + P, { cc:"wsPl wsMv", ask:`This is half of a graph. The whole graph has ${hf ? "half\u2011turn symmetry about the origin" : `a fold line: the ${Y_}\u2011axis`}. Draw the other half.`, fig:() => GD(W7, [{ poly:P, open:true, c:FC1, sw:2.8 }, dotsL(P, null, FC1)], 4.5), figKey:() => GD(W7, [{ poly:P, open:true, c:FC1, sw:2.8 }, { poly:Q, open:true, c:PLN.green, sw:2.8 }, dotsL(P, null, FC1), dotsL(Q, null, PLN.green)], 4.5), steps:(L_, key) => row(W_(`${plainT("")}So these are on it as well:`), key ? gK(Q.slice(1).map(PTH).join(", ")) : `<span class="nw">${PBL}</span> <span class="nw">${PBL}</span>`), why:hf ? "In a half-turn both signs change." : `Folding over the ${Y_}\u2011axis keeps the height and changes the sign of ${X_}.` }); }
    if(li === 2){ const id = ["dome", "cub4", "sq", "cub"][j], G = SF.GRAPHS[id], odd = G.t.includes("h"), pt = (id === "cub4" ? [1, 2] : id === "cub" ? [1] : id === "sq" ? [1, 2] : [1, 2, 3]).map(x => [x, G.f(x)]), m = odd ? SF.TN(180) : SF.FL("y"), Q = pt.map(p => at_(m, p)); return drawnQ("hfc" + id, { cc:"wsPl wsMv", ask:`Here is ${EQ0(G.e)} for ${EQ0(`${X_} ≥ 0`)}. Use its symmetry to draw the rest.`, fig:() => GD(W7, [Object.assign(grG(id), { from:0 }), dotsL(pt, null, FC1)], 4.5), figKey:() => GD(W7, [Object.assign(grG(id), { from:0 }), Object.assign(grG(id), { to:0, c:PLN.green }), dotsL(pt, null, FC1), dotsL(Q, null, PLN.green)], 4.5), steps:(L_, key) => PLK(`When ${X_} changes sign, what happens to ${Y_}?`, odd ? "it changes sign as well" : "it stays the same", key) + RING("So it has", ["a fold line", "half\u2011turn symmetry"], odd ? 1 : 0, key), why:`${EQ0(G.al)}. ${odd ? "Both signs change, and that is a half-turn." : `The height is the same on both sides, and that is a fold in the ${Y_}\u2011axis.`}` }); }
    const q = uniq(used, () => { const k = NZ(-2, 2), dn = pick([1, -1]), c = dn > 0 ? rnd(-6, -2) : rnd(2, 6); return { k, dn, c }; }, z => "pb" + z.k + z.dn + z.c); if(!q) return null; const f = x => q.dn * (x - q.k) ** 2 + q.c, P = [0, 1, 2].map(d => [q.k + d, f(q.k + d)]).filter(p => Math.abs(p[1]) <= 7), Q = P.map(p => [2 * q.k - p[0], p[1]]);
    return drawnQ("pb" + q.k + q.dn + q.c, { cc:"wsPl wsMv", ask:`This is half of a parabola. It turns at ${PTH([q.k, q.c])}. Draw the other half.`, fig:() => GD(W7, [{ fn:f, from:q.k, c:FC1, sw:2.8 }, dotsL(P, null, FC1)], 4.5), figKey:() => GD(W7, [{ poly:[[q.k, -7], [q.k, 7]], open:true, c:"#db2777", sw:2.2, dash:"6 5" }, { fn:f, from:q.k, c:FC1, sw:2.8 }, { fn:f, to:q.k, c:PLN.green, sw:2.8 }, dotsL(P, null, FC1), dotsL(Q.slice(1), null, PLN.green)], 4.5), steps:(L_, key) => PLK("The equation of its line of symmetry:", EQ0(`${X_} = ${vs(q.k)}`), key) + PLK(`Its height is ${vs(f(q.k + 5))} at ${EQ0(`${X_} = ${vs(q.k + 5)}`)}. Where else?`, `at ${EQ0(`${X_} = ${vs(q.k - 5)}`)}`, key), why:`The line of symmetry goes through the turning point. ${vs(q.k + 5)} and ${vs(q.k - 5)} are both 5 from it, and ${NW(`(${vs(q.k + 5)} + ${nP(q.k - 5)}) ÷ 2 = ${vs(q.k)}`)}.` });
  }

  /* ---------- K: does the order matter? ---------- */
  function wOrdM(level, i, o, used){
    const j = nth(used, "K"); if(j >= 2) return null; const S = ORDK || (ORDK = [shuffle(ORDS.filter(z => z[1])), shuffle(ORDS.filter(z => !z[1]))]), a = S[0].length, b = S[1].length, R = once({ anMemo:ORM }, "or" + j, () => shuffle((j ? S[0].slice(3) : S[0].slice(0, 3)).concat(j ? S[1].slice(2) : S[1].slice(0, 2))));
    return drawnQ("ord" + j, { full:true, cc:"wsEqs", ask:"Make the two moves, then start again and make them in the other order. Does everything finish in the same place? Try it on " + PTH([2, 1]) + ".", steps:(L_, key) => sortT(R.map(z => [z[0].replace(/([xy])\u2011axis/g, (m, v) => `${LV(v)}\u2011axis`), z[1] ? "y" : "n", z[2].replace(/y = (−?)x/g, (m, g) => EQ0(`${Y_} = ${g}${X_}`))]), [["y", "same"], ["n", "different"]], key, "Two moves", "Why?", L_), why:"Translations add in any order, and so do turns about one point. A reflection or a turn can change the direction of a translation, and then the order matters." });
  }
  let ORDK = null; const ORM = {};

  /* ---------- L: a flag on an arm ---------- */
  const ARM = { P:[4, 1], Q:[4, 4], R:[6, 3], S:[4, 2] };
  function armS(cut, key){
    const u = 5.5 * Math.min(1, DK()), n = 7.4, W = cut ? 8.2 : 2 * n, H = cut ? 6.7 : 2 * n, ox = cut ? 1 : n, oy = cut ? 5.4 : n, X = p => `${f1q((ox + p[0]) * 20)} ${f1q((oy - p[1]) * 20)}`, T = (p, t, a, c) => `<text x="${X(p).split(" ")[0]}" y="${X(p).split(" ")[1]}" font-size="12.5" text-anchor="${a || "middle"}" fill="${c || "#0f172a"}">${t}</text>`;
    let h = ""; if(!cut){ let d = ""; for(let i = -7; i <= 7; i++) d += `M${X([i, -7])}L${X([i, 7])}M${X([-7, i])}L${X([7, i])}`; h += `<path d="${d}" stroke="#cbd5e1" stroke-width="1" fill="none"/><path d="M${X([-7.3, 0])}L${X([7.3, 0])}M${X([0, -7.3])}L${X([0, 7.3])}" stroke="#334155" stroke-width="1.8" fill="none"/>`; for(let i = -7; i <= 7; i++) if(i) h += T([i, -.62], vs(i), "middle", "#64748b") + T([-.25, i - .2], vs(i), "end", "#64748b"); h += `<circle cx="${X([0, 0]).split(" ")[0]}" cy="${X([0, 0]).split(" ")[1]}" r="6" fill="#fff" stroke="#db2777" stroke-width="2.4"/>`; }
    else { const O = [[-.6, -1.05], [5.75, -1.05], [5.75, 2], [6.7, 3], [4.7, 5], [3.4, 5], [3.4, .6], [-.6, .6]]; h += `<path d="M${O.map(X).join("L")}Z" fill="#fff" stroke="#0f172a" stroke-width="1.4" stroke-dasharray="6 4"/><path d="M${X([0, 0])}L${X([4, 0])}L${X([4, 1])}" fill="none" stroke="#c2410c" stroke-width="2.4"/><path d="M${["Q", "R", "S"].map(k => X(ARM[k])).join("L")}Z" fill="#0f766e" fill-opacity=".25" stroke="#0f766e" stroke-width="2"/><path d="M${X(ARM.P)}L${X(ARM.Q)}" stroke="#0f766e" stroke-width="4" stroke-linecap="round"/><circle cx="${X(ARM.P).split(" ")[0]}" cy="${X(ARM.P).split(" ")[1]}" r="4.6" fill="#0f766e"/><circle cx="${X([0, 0]).split(" ")[0]}" cy="${X([0, 0]).split(" ")[1]}" r="6" fill="#fff" stroke="#db2777" stroke-width="2.4"/>${T([4.32, .98], "P", "start", "#0f766e")}${T([4, 4.3], "Q", "middle", "#0f766e")}${T([2, -.74], "right 4", "middle", "#c2410c")}${T([4.18, .28], "up 1", "start", "#c2410c")}`; }
    return `<svg class="pcPic armP" viewBox="0 0 ${f1q(W * 20)} ${f1q(H * 20)}" width="${f1q(W * u)}mm" height="${f1q(H * u)}mm" role="img" aria-label="${cut ? "A flag on an arm, to cut out" : "A grid from −7 to 7"}">${h}</svg>`;
  }
  function wArm(level, i){
    if(i) return null; const M4_ = [[SF.SL(-5, -4), "Slide it 5 left and 4 down. Keep the arm level."], [SF.FL("x"), `Turn it over along the ${X_}\u2011axis. Keep the hole on the origin.`], [SF.FL("y"), `Turn it over along the ${Y_}\u2011axis. Keep the hole on the origin.`], [SF.TN(90), "Put your pencil through the hole. Turn it 90° anticlockwise."], [SF.TN(180), "The same again, but turn it 180°."], [SF.TN(-90), "The same again, but turn it 90° clockwise."]];
    return drawnQ("arm", { full:true, cc:"wsArm wsEqs", ask:"Cut out the flag on its arm, and colour in the back. Put the hole on the origin with the arm along the axis. Make each move from there.", steps:(L_, key) => `<div class="armR ind">${armS(false, key)}<div class="armC">${armS(true)}<div class="armN">Cut along the dashed line. Make a small hole in the circle. Mark P and Q on the back as well.</div></div></div>` + TQ(["What you do", "P(4, 1) lands on", "Q(4, 4) lands on", "Which side shows?"], M4_.map(([m, w]) => [w, { a:PTH(at_(m, ARM.P)), f:PBL }, { a:PTH(at_(m, ARM.Q)), f:PBL }, { a:m.t === "f" ? "the back" : "the front" }]), key, "arT") + PLK("Look at the arm in the quarter turns. What happens to “right 4, up 1”?", "it becomes up 4, left 1, or down 4, right 1: the two numbers swap, and one changes sign", key), why:"Only the flips show the back. The arm is the path to P, so turning the arm shows why the numbers swap in a quarter turn." });
  }

  /* ---------- M: spot the mistake ---------- */
  function wMisM3(level, i, o, used){ const it = freshIt(used, () => msMis(level)); if(!it) return null; const dp = v => typeof v === "string" ? AXF(v) : Array.isArray(v) ? v.map(dp) : v && typeof v === "object" ? Object.keys(v).reduce((o, k) => (o[k] = dp(v[k]), o), {}) : v; return MIS(dp(it), level); }

  /* ---------- N: fluency ---------- */
  function wFluMv(level, i, o, used){
    const li = LVI[level], P = [0, 1, 2, 3].map(() => tryQ(() => li ? [NZ(-7, 7), NZ(-7, 7)] : [rnd(1, 7), rnd(1, 7)], p => Math.abs(p[0]) !== Math.abs(p[1]))), s = SF.SL(NZ(-6, 6), NZ(-6, 6)), ax = pick(["x", "y"]), d = pick([90, -90]), sh = pick([["a rhombus", 2, 2], ["an equilateral triangle", 3, 3], ["a parallelogram", 0, 2], ["a kite", 1, 1], ["a regular hexagon", 6, 6], ["a rectangle", 2, 2]]), h = pick([1, 2, 3, 4]), k = pick([-3, -2, 1, 2, 3]);
    const T3 = [s, SF.FL(ax), SF.TN(180), SF.TN(li === 3 ? pick([270, -270]) : d)], mv = m => m.t === "s" ? `translated ${SF.wayW(m.v)}` : m.t === "f" ? `reflected in ${axW(m)}` : `rotated ${SF.turnW(m.d)}`, back = li === 3 ? [1, 3] : [], byR = li === 2 ? [0, 1, 3] : [];
    const parts = T3.map((m, k) => back.includes(k) ? [`${cap(mv(m))}, a point lands on ${PTH(at_(m, P[k]))}. It started at`, PTH(P[k])] : byR.includes(k) ? [`${PTH(P[k])}, by the rule ${ruleW(m)}`, PTH(at_(m, P[k]))] : [`${PTH(P[k])}, ${mv(m)}`, PTH(at_(m, P[k]))]).concat([[`${cap(sh[0])}: how many lines of symmetry, and what order?`, `${sh[1]}, ${sh[2] < 2 ? "and no rotational symmetry" : `order ${sh[2]}`}`], [`A parabola goes through ${PTH([k - h, 5])} and ${PTH([k + h, 5])}. Its line of symmetry:`, EQ0(`${X_} = ${vs(k)}`)]]);
    return drawnQ("flm" + P.join() + s.v, { full:true, cc:"wsFlu", ask:"Quick ones. Every turn is about the origin.", steps:(L_, key) => PARTS(parts, key, true), why:"" });
  }

  /* ---------- the page ---------- */
  const TYPES = [
    T_("A", "#0f766e", "#f0fdfa", 1, "Slide it", "Draw where the flag lands, and write down each corner. From Medium it is a triangle and a rule; Spicy makes two slides into one.", "(x, y) → (x + 4, y − 3)", "Every point makes the same move.", wSlideM, { max:4 }),
    T_("B", "#db2777", "#fdf2f8", 1, "Flip it", "The mirror is an axis. Which number changes? Medium flips in both; Spicy flips and slides, both ways round.", "in the x‑axis: (5, 2) → (5, −2)", "Straight across, and just as far.", wFlipM, { max:4 }),
    T_("C", "#1d4ed8", "#eff6ff", 1, "Turn it", "Turn the path to the point: right 5, up 2 becomes up 5, left 2. Spicy finds out why perpendicular gradients multiply to −1.", "90° anticlockwise: (5, 2) → (−2, 5)", "Turn the path as well as the point.", wTurnM, { max:4 }),
    T_("D", "#6d28d9", "#faf5ff", 1, "One point, every rule", "A table of moves: write the rule for each one, and where the point lands. At Medium, some of the moves are missing.", "rotate 180°: (−x, −y)", "One rule for the whole plane.", wRulesM, { max:3 }),
    T_("E", "#b45309", "#fffbeb", 1, "Which move was it?", "Two flags. Is it back to front? Then say all of it: how far, which mirror, or how much and which way.", "a rotation, 90° clockwise, about the origin", "Back to front, or not?", wNameM, { max:6 }),
    T_("F", "#0369a1", "#f0f9ff", 1, "Where did it start?", "The point has landed. Undo the move to find where it was.", "undo 90° clockwise with 90° anticlockwise", "Go back the other way.", wBackM, { max:3 }),
    T_("G", "#a21caf", "#fdf4ff", 1, "Two moves, one move", "Make both moves and draw both images. Which one move does the same job?", "a flip in each axis is a half‑turn", "Is there a short cut?", wTwoM, { max:4 }),
    T_("H", "#15803d", "#f0fdf4", 1, "Fold it, turn it", "Four shapes: draw every line of symmetry, and count how many times each one fits in a full turn.", "a parallelogram: no lines, order 2", "A move that changes nothing.", wSymS, { max:2 }),
    T_("I", "#0e7490", "#ecfeff", 1, "Which moves leave it the same?", "Three graphs. Circle every move that puts the graph back on top of itself.", "y = x³: a half‑turn about the origin", "Test it with a point.", wGrS, { max:2 }),
    T_("J", "#c2410c", "#fff7ed", 2, "Finish the graph", "Half of a graph, and its symmetry. Draw the other half. Spicy uses the turning point of a parabola.", "(3, 4) is on it, so (−3, 4) is too", "The other half is there already.", wHalfM, { max:4 }),
    T_("K", "#7c3aed", "#f5f3ff", 1, "Does the order matter?", "Five pairs of moves: the same place, or not, when you swap them?", "flip, then slide along the mirror: the same", "Try one point, both ways round.", wOrdM, { off:true, mix:true, max:2 }),
    T_("L", "#334155", "#f8fafc", 1, "A flag on an arm", "A page to cut out: slide it, turn it over, and spin it round a pencil. You need scissors.", "the arm is the path to P", "Hands-on: scissors and a pencil.", wArm, { off:true, max:1, tag:"hands-on", tagCls:"extra" }),
    T_("M", "#dc2626", "#fef2f2", 2, "Spot the mistake", "Someone’s claim to put right: the wrong number changed, a turn the wrong way, a diagonal called a fold line.", "“flip in the x‑axis, so x changes”", "What would you say?", wMisM3, { max:6 }),
    T_("N", "#a16207", "#fefce8", 1, "Fluency", "Six quick ones: a slide, a flip, two turns, a shape and a graph.", "(3, −1) turned 180°: (−3, 1)", "Quick ones.", wFluMv, { max:6, off:true, tag:"extra", tagCls:"extra" })
  ];
  const onlyS = onlyOf("HIJMN", "HIJ");
  function example(o){
    OPTS = o;
    if(onlyS(TYPES)) return exStrip(shpF("para", false, 4), "the symmetry of a parallelogram", [["Fold along a diagonal", "the halves don’t meet", "they are equal, but not mirror images"], ["Fold across the middle", "the halves don’t meet", "so it has no lines of symmetry"], ["Turn it 180°", "it fits", "before the end of a full turn"], ["Turn it 360°", "it fits again", "twice in a full turn: rotational symmetry of order 2"]]);
    const z = SF.flagOf({ P:[4, 1], o:0, h:3 }), w = SF.mapF(z, SF.TN(90)); return exStrip(GD([-6, 7, -2, 7], [{ poly:[[0, 0], [4, 0], [4, 1]], open:true, c:"#c2410c", sw:2.2, dash:"5 4" }, { poly:[[0, 0], [0, 4], [-1, 4]], open:true, c:"#c2410c", sw:2.2, dash:"5 4" }, flL(z), flL(w, PLN.green, "P′"), pinL], 4.6), "turn the flag 90° anticlockwise about the origin", [["The path to P", "right 4, up 1", "from the origin"], ["Turn the path", "up 4, left 1", "right becomes up, and up becomes left"], ["So P lands on", PTH([-1, 4]), "the numbers swap, and one changes sign"], ["Every point", ruleW(SF.TN(90)), "the same rule for the whole plane"]]);
  }
  startPage({ title:"Moves and Symmetry", paper:"Moves and Symmetry", code:() => "Stage 5 · MA5\u2011LIN\u2011P\u201101 (Path)",
    types:TYPES, levels:LV_(["slides, flips and turns on squares", "four quadrants, and the rule", "work from the coordinates", "two moves, and work backwards"]), example,
    yourTurn:n => { const P = [["ABCEL", "Draw a letter that isn’t symmetrical. Make one move, and give the page to a partner. Can they name the move fully?"], ["GK", "Find two moves that finish in the same place in either order, and two that don’t."], ["CDLN", "Turn (3, 1) through 90° four times in a row. What shape do the four points make?"], ["H", "Design a logo that has order 4 but no lines of symmetry."], ["IJ", "Draw a graph that folds in both axes. Does it have to have half\u2011turn symmetry as well?"], ["BDN", "What happens to (x, y) if you reflect it in one axis and then in the other? Does the order matter?"], ["HN", "Which letters of the alphabet have a fold line? Which ones only turn?"], ["FL", "Make up three moves in a row. Give a partner the last point only. Can they find where it started?"], ["JN", "Two points on a parabola are (−1, 6) and (7, 6). What do you know about its turning point?"], ["M", "Write a claim about a flip or a turn that sounds right and isn’t. Can a partner put it right?"], ["CGL", "Which rotation undoes a rotation of 90° clockwise? Find two different ones."]], Q = P.filter(p => [...p[0]].some(onT)); return Q.length ? Q[n % Q.length][1] : P[0][1]; },
    api:{ SF, T:{} } });
