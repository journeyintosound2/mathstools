  /* =====================================================================
     ANGLES AND SIDES WITH REASONS: THE WORKSHEET'S BANK (built file: do not edit)
     Written by tools/figures-quiz/build.py: the engines of the teaching tools, cut from their tool-shell sources
     and wrapped; the quizzes' question makers; then the linear family's ws/common.js, the functions family's
     ws/fcom.js, the fractions family's ws/frc.js, and this family's ws/gcom.js and ws/asr.js. Change a tool's
     maths or these files, then re-run build.py and tools/worksheet-frame/rebuild.py . angles-and-sides-with-reasons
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
/* the first letter of a sentence, but never x (x = 45°) */
const upX = c => c === "x" ? c : c.toUpperCase();
/* what every teaching tool is told before one of its questions is loaded */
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
ENG.mb = (function(HOOK){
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
     MUST IT BE?: settings
     ===================================================================== */
  const STORE = "mmt.mustItBe.v1";
  const TABS = [1, 2, 3, 4];
  const TAG = { 1:"Always 180°?", 2:"The angle outside", 3:"Four corners", 4:"Find it, and say why" };
  const SET0 = { tab:1, lev:"mix", what:true, tem:false };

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


  /* ================= relate/tri.js: triangles, their marks, and every place a corner can go (the Properties of Geometrical Figures series, Stage 4) =================
     After stage.js, bits.js, steps.js and parts.js. A triangle is P = [[x, y], [x, y], [x, y]], anticlockwise, y up; corner i is opposite side i.
       facts      sidesOf(P), angsOf(P) · kindS(P) "e", "i" or "s" (isosceles is AT LEAST two equal sides, so eqAt(P) is not empty for "e" either) · kindA(P) "a", "r", "o" or "f" (flat: no triangle) · eqAt(P) the corners where two equal sides meet
                  angW(P) the three angles in whole degrees: they add to 180, equal ones stay equal, and only a right angle says 90
       making     triSS(a, b, c) from its sides · triAA(A, B, C, size) from its angles · turnP(p, deg)
       places     locOf(P, i, f) every place for corner i that keeps the fact f true: a line or a circle. f = { t:"eq", v } two equal sides meet at corner v, { t:"ra", v } a right angle at v, or { t:"an", v, d } an angle of d degrees at v
                  onto(l, p) the nearest place on it · meetL(l, m) where two of them cross · snapC(P, i, p, o) where a dragged corner lands: o.hold a fact that stays true, o.facts the ones it can land on, o.tol
       names      sN(i, n) the side opposite corner i, letters in order · aN_(i, n) ∠A · KS, KA the words · fullK(P) "right-angled isosceles"
       drawing    viewIn(b, win) the model in the room b · tiltW(P, deg, m) a window that fits · triS the triangle: letters, tick marks, arcs, the right-angle box, lengths and angle sizes · placeS a line or a circle of places, drawn as far as t and cut off at the room (clipB) · angS an angle with no triangle yet · zoneS the regions by angle · mapW the window for the whole map
     The picture never says more than the marks: a tick, an arc and a box are only drawn when the step gives them. */
  const TRC = { eq:"#6d28d9", ra:"#c2410c", eqL:"#a78bfa", raL:"#fb923c", ac:"#1d4ed8", ob:"#be185d", acF:"#e8f1ff", obF:"#fdeaf3", raF:"#ffedd5", fill:"#f4f7fb", edge:"#1e293b" }, DEG = Math.PI / 180;
  const KS = { e:"equilateral", i:"isosceles", s:"scalene" }, KA = { a:"acute-angled", r:"right-angled", o:"obtuse-angled" }, KC = { a:TRC.ac, r:TRC.ra, o:TRC.ob };
  const sidesOf = P => [dist(P[1], P[2]), dist(P[2], P[0]), dist(P[0], P[1])], midP = (p, q) => [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2];
  const angsOf = P => P.map((p, i) => { const q = P[(i + 1) % 3], r = P[(i + 2) % 3], a = [q[0] - p[0], q[1] - p[1]], b = [r[0] - p[0], r[1] - p[1]]; return Math.atan2(Math.abs(a[0] * b[1] - a[1] * b[0]), a[0] * b[0] + a[1] * b[1]) / DEG; });
  const sameL = (a, b) => Math.abs(a - b) < 1e-4 * Math.max(a, b);
  const eqAt = P => { const s = sidesOf(P); return [0, 1, 2].filter(i => sameL(s[(i + 1) % 3], s[(i + 2) % 3])); };
  const flatP = P => { const s = sidesOf(P); return Math.abs((P[1][0] - P[0][0]) * (P[2][1] - P[0][1]) - (P[1][1] - P[0][1]) * (P[2][0] - P[0][0])) < .012 * Math.max(...s) ** 2; };
  const kindS = P => { const n = eqAt(P).length; return n === 3 ? "e" : n ? "i" : "s"; };
  const bigA = P => { const a = angsOf(P); return a.indexOf(Math.max(...a)); };
  const kindA = P => { if(flatP(P)) return "f"; const m = Math.max(...angsOf(P)); return Math.abs(m - 90) < .02 ? "r" : m > 90 ? "o" : "a"; };
  function angW(P){
    const a = angsOf(P), k = kindA(P), q = eqAt(P), r = a.map(Math.round); if(k === "f") return r;
    if(q.length === 3) return [60, 60, 60];
    if(q.length){ const v = q[0], i = (v + 1) % 3, j = (v + 2) % 3; let z = k === "r" ? Math.round(a[i]) : clamp(Math.round(a[i]), 1, 89); if(k === "a" && 180 - 2 * z >= 90) z = 46; if(k === "o" && 180 - 2 * z <= 90) z = 44; const o = []; o[i] = o[j] = z; o[v] = 180 - 2 * z; return o; }
    const b = a.indexOf(Math.max(...a)); if(k === "r") r[b] = 90; if(k === "o" && r[b] <= 90) r[b] = 91; if(k === "a" && r[b] >= 90) r[b] = 89;
    const [i, j] = [0, 1, 2].filter(x => x !== b).sort((x, y) => a[x] - a[y]); r[i] = Math.max(1, r[i]); r[j] = 180 - r[b] - r[i]; if(r[j] >= 90){ r[j] = 89; r[i] = 180 - r[b] - r[j]; } return r;
  }
  const turnP = (p, d) => { const c = Math.cos(d * DEG), s = Math.sin(d * DEG); return [p[0] * c - p[1] * s, p[0] * s + p[1] * c]; };
  /* its middle at (0, 0); AB runs across */
  const centred = P => { const m = [(P[0][0] + P[1][0] + P[2][0]) / 3, (P[0][1] + P[1][1] + P[2][1]) / 3]; return P.map(p => [p[0] - m[0], p[1] - m[1]]); };
  const triSS = (a, b, c) => { const x = (b * b + c * c - a * a) / (2 * c); return [[-c / 2, 0], [c / 2, 0], [x - c / 2, Math.sqrt(Math.max(0, b * b - x * x))]]; };
  const triAA = (A, B, C, z) => { const s = [A, B, C].map(d => Math.sin(d * DEG)), k = (z || 10) / Math.max(...s); return triSS(s[0] * k, s[1] * k, s[2] * k); };

  /* ---------------- places ---------------- */
  const dirP = (a, b) => { const d = dist(a, b) || 1; return [(b[0] - a[0]) / d, (b[1] - a[1]) / d]; }, perpP = d => [-d[1], d[0]];
  function locOf(P, i, f){
    const j = (i + 1) % 3, k = (i + 2) % 3;
    if(f.t === "an"){ if(f.v !== i) return { p:P[f.v], d:dirP(P[f.v], P[i]) }; const m = midP(P[j], P[k]), a = dirP(P[j], P[k]), n = perpP(a), up = (P[i][0] - m[0]) * n[0] + (P[i][1] - m[1]) * n[1] < 0 ? -1 : 1, h = dist(P[j], P[k]) / 2, z = h / Math.tan(f.d * DEG) * up; return { c:[m[0] + n[0] * z, m[1] + n[1] * z], r:h / Math.sin(f.d * DEG) }; }
    if(f.t === "eq"){ if(f.v === i) return { p:midP(P[j], P[k]), d:perpP(dirP(P[j], P[k])) }; const w = f.v === j ? k : j; return { c:P[f.v], r:dist(P[f.v], P[w]) }; }
    if(f.v === i) return { c:midP(P[j], P[k]), r:dist(P[j], P[k]) / 2 }; const w = f.v === j ? k : j; return { p:P[f.v], d:perpP(dirP(P[f.v], P[w])) };
  }
  const onto = (l, p) => { if(l.c){ const d = dist(l.c, p); return d < 1e-9 ? [l.c[0], l.c[1] + l.r] : [l.c[0] + (p[0] - l.c[0]) / d * l.r, l.c[1] + (p[1] - l.c[1]) / d * l.r]; } const t = (p[0] - l.p[0]) * l.d[0] + (p[1] - l.p[1]) * l.d[1]; return [l.p[0] + l.d[0] * t, l.p[1] + l.d[1] * t]; };
  function meetL(l, m){
    if(l.c && m.c){ const d = dist(l.c, m.c); if(d < 1e-9 || d > l.r + m.r + 1e-9 || d < Math.abs(l.r - m.r) - 1e-9) return []; const a = (l.r * l.r - m.r * m.r + d * d) / (2 * d), h = Math.sqrt(Math.max(0, l.r * l.r - a * a)), u = dirP(l.c, m.c), q = [l.c[0] + u[0] * a, l.c[1] + u[1] * a]; return h < 1e-6 ? [q] : [[q[0] - u[1] * h, q[1] + u[0] * h], [q[0] + u[1] * h, q[1] - u[0] * h]]; }
    if(m.c) return meetL(m, l);
    if(l.c){ const q = onto(m, l.c), d = dist(q, l.c); if(d > l.r + 1e-9) return []; const h = Math.sqrt(Math.max(0, l.r * l.r - d * d)); return h < 1e-6 ? [q] : [[q[0] + m.d[0] * h, q[1] + m.d[1] * h], [q[0] - m.d[0] * h, q[1] - m.d[1] * h]]; }
    const z = l.d[0] * m.d[1] - l.d[1] * m.d[0]; if(Math.abs(z) < 1e-9) return []; const t = ((m.p[0] - l.p[0]) * m.d[1] - (m.p[1] - l.p[1]) * m.d[0]) / z; return [[l.p[0] + l.d[0] * t, l.p[1] + l.d[1] * t]];
  }
  const EQS = [{ t:"eq", v:0 }, { t:"eq", v:1 }, { t:"eq", v:2 }], RAS = [{ t:"ra", v:0 }, { t:"ra", v:1 }, { t:"ra", v:2 }];
  /* the corner lands on a place that means something when it is close to one, so that "equal" and "90°" are exact */
  function snapC(P, i, p, o){
    const tol = o.tol, near = L => L.map(q => [q, dist(q, p)]).filter(z => z[1] < tol * 1.5).sort((a, b) => a[1] - b[1])[0], put = q => P.map((z, k) => k === i ? q : z), ok = q => !flatP(put(q)), F = (o.facts || []).map(f => locOf(P, i, f));
    if(o.hold){ const H = o.hold.map(f => locOf(P, i, f)); if(H.length > 1) return P[i]; const q = onto(H[0], p), c = [].concat(...F.map(l => meetL(H[0], l))).filter(ok).map(z => [z, dist(z, q)]).filter(z => z[1] < tol * 1.3).sort((a, b) => a[1] - b[1])[0]; return c ? c[0] : q; }
    const X = []; F.forEach((l, a) => F.forEach((m, b) => { if(b > a) X.push(...meetL(l, m)); })); const x = near(X.filter(ok)); if(x) return x[0];
    const c = F.map(l => onto(l, p)).filter(ok).map(q => [q, dist(q, p)]).filter(z => z[1] < tol).sort((a, b) => a[1] - b[1])[0]; return c ? c[0] : p;
  }

  /* ---------------- names ---------------- */
  const sN = (i, n) => [n[1] + n[2], n[0] + n[2], n[0] + n[1]][i], aN_ = (i, n) => `∠${n[i]}`, fullK = P => { const a = kindA(P), s = kindS(P); return s === "e" ? KS.e : `${KA[a]} ${KS[s]}`; };
  const cmT = v => `${vs(v, 1)} cm`;

  /* ---------------- drawing ---------------- */
  function viewIn(b, w){ const s = Math.min(b.w / (w.x1 - w.x0), b.h / (w.y1 - w.y0)), ox = b.x + b.w / 2 - (w.x0 + w.x1) / 2 * s, oy = b.y + b.h / 2 + (w.y0 + w.y1) / 2 * s; return { s, b, pt:p => [ox + p[0] * s, oy - p[1] * s], inv:q => [(q[0] - ox) / s, (oy - q[1]) / s] }; }
  /* a window round some triangles, each turned: m = room round the outside, as a part of the size */
  function tiltW(L, m){ const Q = [].concat(...L.map(([P, d]) => P.map(p => turnP(p, d || 0)))), x = Q.map(q => q[0]), y = Q.map(q => q[1]), W = { x0:Math.min(...x), x1:Math.max(...x), y0:Math.min(...y), y1:Math.max(...y) }, g = Math.max(W.x1 - W.x0, W.y1 - W.y0) * (m == null ? .17 : m); return { x0:W.x0 - g, x1:W.x1 + g, y0:W.y0 - g, y1:W.y1 + g }; }
  const mapW = (L, up) => up ? { x0:-1.56 * L, x1:1.56 * L, y0:-.3 * L, y1:up * L } : { x0:-1.56 * L, x1:1.56 * L, y0:-1.09 * L, y1:1.09 * L };
  const out1 = (q, c) => { const d = dist(q, c); return d < 1e-6 ? [0, -1] : [(q[0] - c[0]) / d, (q[1] - c[1]) / d]; };
  /* q = the corners on the screen. o: n letters · t tick marks on each side · a arcs at each corner · box corners with a right-angle box · sl, al words on the sides and in the angles · sc, ac their colours · hs side to light up · ha angle to light up · fill · o */
  function triS(sp, key, q, o){
    const u = G.u, op = o.o == null ? 1 : o.o, c = [(q[0][0] + q[1][0] + q[2][0]) / 3, (q[0][1] + q[1][1] + q[2][1]) / 3], lw_ = Math.max(2.6, u * .19), S3 = [[1, 2], [2, 0], [0, 1]], len = sidesOf(q), mn = Math.min(...len), an = angsOf(q);
    if(o.fill !== "none") sp.push(pgS(key + "f", q, { fill:o.fill || TRC.fill, c:"none", sw:0, o:op * (o.fo == null ? 1 : o.fo), z:o.z || 0 }));
    [0, 1, 2].forEach(i => {
      const p = q[i], a = out1(q[(i + 1) % 3], p), b = out1(q[(i + 2) % 3], p), th = an[i] * DEG, rr = Math.min(u * 1.75, len[(i + 1) % 3] * .42, len[(i + 2) % 3] * .42), box = o.box && o.box.includes(i), n = o.a ? o.a[i] : 0, hot = o.ha === i || o.ac && o.ac[i], col = hot ? (o.ac && o.ac[i]) || TRC.ra : box ? TRC.ra : n ? TRC.eq : COL.muted;
      const arc = r => { const s = [p[0] + a[0] * r, p[1] + a[1] * r], e = [p[0] + b[0] * r, p[1] + b[1] * r], w = a[0] * b[1] - a[1] * b[0] > 0 ? 1 : 0; return `M${f1(s[0])} ${f1(s[1])}A${f1(r)} ${f1(r)} 0 0 ${w} ${f1(e[0])} ${f1(e[1])}`; };
      if(hot && an[i] > .5) sp.push(rawS(key + "w" + i, `<path d="${arc(rr)}L${f1(p[0])} ${f1(p[1])}Z" fill="${col}" opacity=".17"/>`, { z:1, o:op }));
      if(box){ const r = Math.min(u * .92, rr * .7), s = [p[0] + a[0] * r, p[1] + a[1] * r], e = [p[0] + b[0] * r, p[1] + b[1] * r]; sp.push(rawS(key + "b" + i, `<path d="M${f1(s[0])} ${f1(s[1])}L${f1(s[0] + b[0] * r)} ${f1(s[1] + b[1] * r)}L${f1(e[0])} ${f1(e[1])}" fill="none" stroke="${TRC.ra}" stroke-width="${f1(lw_ * .82)}" stroke-linejoin="round"/>`, { z:2, o:op })); }
      else if(n || hot){ let h = ""; const m = Math.max(1, n); for(let j = 0; j < m; j++) h += `<path d="${arc(rr - j * u * .32)}" fill="none" stroke="${col}" stroke-width="${f1(lw_ * .78)}"/>`; if(an[i] > .5) sp.push(rawS(key + "a" + i, h, { z:2, o:op })); }
      const al = o.al && o.al[i]; if(al){
        const fs = (o.fs || u) * .98, w = txW(al, fs), w_ = w, hs = Math.min(89, an[i] / 2) * DEG; let d = [a[0] + b[0], a[1] + b[1]]; const dl = Math.hypot(...d); d = dl < .05 ? [-(a[1]), a[0]] : [d[0] / dl, d[1] / dl]; if(dl < .05 && d[1] > 0) d = [-d[0], -d[1]];
        const hw = Math.abs(d[1]) * w / 2 + Math.abs(d[0]) * fs * .42 + fs * .16, hl = Math.abs(d[0]) * w / 2 + Math.abs(d[1]) * fs * .42, r0 = box ? u * 1.25 : (n || hot) ? rr : 0, dd = Math.max(r0 + hl + fs * .28, hl + hw / Math.tan(hs)), at = z => ({ x:p[0] + d[0] * z, y:p[1] + d[1] * z + fs * .35 });
        /* a narrow angle is labelled beside its corner, outside the triangle; a right angle has its box, so its 90° is left out when there is no room */
        const e0 = [[a, b], [b, a]].map(([t, w]) => { let m = [-t[1], t[0]]; if(m[0] * w[0] + m[1] * w[1] > 0) m = [-m[0], -m[1]]; const k = Math.abs(m[1]) * fs * .95 + Math.abs(m[0]) * (w_ / 2 + fs * .45); return { x:p[0] + t[0] * fs * 2.4 + m[0] * k, y:p[1] + t[1] * fs * 2.4 + m[1] * k + fs * .35 }; }), nd = (z, k) => { const c0 = at(z); return { x:c0.x + (b[0] - a[0]) * fs * k, y:c0.y + (b[1] - a[1]) * fs * k }; }, C_ = [at(dd), nd(dd, .22), nd(dd, -.22), at(dd + fs * .5), nd(dd + fs * .5, .3), nd(dd + fs * .5, -.3), at(dd + fs * 1.1)], far = dd > 5.4 * fs || dd > .62 * Math.min(len[(i + 1) % 3], len[(i + 2) % 3]), Z_ = box ? C_ : far ? e0.concat(C_) : C_.concat(e0);
        sp.push(txS(key + "A" + i, Z_[0].x, Z_[0].y, al, { fs, c:hot ? col : box ? TRC.ra : COL.line, o:op, pri:6, z:3, alts:Z_.slice(1), drop:!!box || !!o.dropA }));
      }
    });
    S3.forEach(([a, b], i) => {
      const hot = o.sc && o.sc[i], col = hot || (o.t && o.t[i] ? TRC.eq : TRC.edge); if(!(o.ds === i && flatP(q))) sp.push(lnS(key + "s" + i, q[a], q[b], col, { sw:lw_ * (o.hs === i ? 1.9 : 1), o:op, z:2, dash:o.ds === i ? `${f1(u * .5)} ${f1(u * .42)}` : null }));
      const n = o.t ? o.t[i] : 0, m = midP(q[a], q[b]), d = out1(q[b], q[a]), nr = [-d[1], d[0]];
      if(n && len[i] > 4){ let h = ""; const K = []; for(let j = 0; j < n; j++){ const z = (j - (n - 1) / 2) * u * .36, x = m[0] + d[0] * z, y = m[1] + d[1] * z, L = u * .42; const L_ = L * 1.35; K.push({ x1:x - nr[0] * L_, y1:y - nr[1] * L_, x2:x + nr[0] * L_, y2:y + nr[1] * L_ }); h += `M${f1(x - nr[0] * L)} ${f1(y - nr[1] * L)}L${f1(x + nr[0] * L)} ${f1(y + nr[1] * L)}`; } sp.push(rawS(key + "t" + i, `<path class="tk" d="${h}" fill="none" stroke="${col}" stroke-width="${f1(lw_ * .95)}" stroke-linecap="round"/>`, { z:3, o:op, lines:K })); }
      const s = o.sl && o.sl[i]; if(s && len[i] > 4){ const fs = o.fs || u, w = txW(s, fs), v = o.flat ? [0, 1] : (nr[0] * (m[0] - c[0]) + nr[1] * (m[1] - c[1])) < 0 ? [-nr[0], -nr[1]] : nr, off = Math.abs(v[0]) * w / 2 + Math.abs(v[1]) * fs * .45 + fs * (n ? .72 : .5), at = (z, t) => ({ x:m[0] + v[0] * off * z + d[0] * t * len[i], y:m[1] + v[1] * off * z + d[1] * t * len[i] + fs * .35 }); const p0 = at(1, 0); sp.push(txS(key + "S" + i, p0.x, p0.y, s, { fs, drop:!!o.dropA, c:hot || COL.ink, o:op, pri:7, z:3, alts:[at(1, .16), at(1, -.16), at(1.35, 0), at(1.35, .2), at(1.35, -.2), Object.assign(at(-1, 0), { pen:4 })] })); }
    });
    if(o.n) [0, 1, 2].forEach(i => {
      const p = q[i], a = out1(q[(i + 1) % 3], p), b = out1(q[(i + 2) % 3], p); let d = [-(a[0] + b[0]), -(a[1] + b[1])]; const dl = Math.hypot(...d); if(dl < .12){ const m = out1(p, c); d = Math.hypot(...m) < .5 ? [0, -1] : m; } else d = [d[0] / dl, d[1] / dl];
      const fs = (o.fs || u) * 1.12, z = o.hd && o.hd.includes(i) ? u * 1.55 : u * .98, at = k => ({ x:p[0] + d[0] * z * k, y:p[1] + d[1] * z * k + fs * .35 }), sd = [[1, 0], [-1, 0], [0, -1], [0, 1]].map(v => ({ x:p[0] + v[0] * z * 1.12, y:p[1] + v[1] * z * 1.12 + fs * .35, pen:2 }));
      sp.push(txS(key + "N" + i, at(1).x, at(1).y, o.n[i], { fs, c:o.nc && o.nc[i] || COL.ink, o:op, pri:8, z:4, alts:[at(1.3)].concat(sd, [at(1.7)]) }));
    });
  }
  /* a line or a circle of places. V the view, l from locOf, t how much of it is drawn: for a line, how far (in model units) from its middle; for a circle, degrees each way from the heading h0 */
  function placeS(sp, key, V, l, t, o){
    o = o || {}; const c = o.c || TRC.eqL, sw = o.sw || Math.max(2.8, G.u * .21), op = o.o == null ? 1 : o.o, b = V.b; if(!(t > 1e-6) || op <= 0) return;
    if(l.c){
      const m = V.pt(l.c), r = l.r * V.s, h = (o.h0 || 0) * DEG, T = Math.min(180, t) * DEG, at = g => [m[0] + r * Math.cos(g), m[1] - r * Math.sin(g)], n = 28, seg_ = []; for(let i = 0; i < n; i++){ const p = at(h - T + 2 * T * i / n), q = at(h - T + 2 * T * (i + 1) / n); seg_.push({ x1:p[0], y1:p[1], x2:q[0], y2:q[1] }); }
      const a = at(h - T), z = at(h), e = at(h + T), over = m[0] - r < b.x - 1 || m[0] + r > b.x + b.w + 1 || m[1] - r < b.y - 1 || m[1] + r > b.y + b.h + 1, id = `cp${[b.x, b.y, b.w, b.h].map(v => Math.round(v)).join("_")}`;
      const p = `<path d="${t >= 180 ? `M${f1(m[0] - r)} ${f1(m[1])}A${f1(r)} ${f1(r)} 0 1 1 ${f1(m[0] + r)} ${f1(m[1])}A${f1(r)} ${f1(r)} 0 1 1 ${f1(m[0] - r)} ${f1(m[1])}Z` : `M${f1(a[0])} ${f1(a[1])}A${f1(r)} ${f1(r)} 0 0 0 ${f1(z[0])} ${f1(z[1])}A${f1(r)} ${f1(r)} 0 0 0 ${f1(e[0])} ${f1(e[1])}`}" fill="none" stroke="${c}" stroke-width="${f1(sw)}" stroke-linecap="${o.dash ? "butt" : "round"}"${o.dash ? ` stroke-dasharray="${o.dash}"` : ""}/>`;
      sp.push(rawS(key, over ? `<defs><clipPath id="${id}"><rect x="${f1(b.x)}" y="${f1(b.y)}" width="${f1(b.w)}" height="${f1(b.h)}"/></clipPath></defs><g clip-path="url(#${id})">${p}</g>` : p, { z:1, o:op, lines:o.quiet ? null : seg_ }));
    } else {
      const p = V.pt([l.p[0] - l.d[0] * t, l.p[1] - l.d[1] * t]), q = V.pt([l.p[0] + l.d[0] * t, l.p[1] + l.d[1] * t]), k = clipB(p, q, b); if(k) sp.push(lnS(key, k[0], k[1], c, { sw, o:op, z:1, dash:o.dash }));
    }
  }
  /* the part of a line that is inside the room */
  function clipB(p, q, b){ let t0 = 0, t1 = 1; const dx = q[0] - p[0], dy = q[1] - p[1]; for(const [d, s, lo, hi] of [[dx, p[0], b.x, b.x + b.w], [dy, p[1], b.y, b.y + b.h]]){ if(Math.abs(d) < 1e-9){ if(s < lo - .5 || s > hi + .5) return null; continue; } let a = (lo - s) / d, c = (hi - s) / d; if(a > c) [a, c] = [c, a]; t0 = Math.max(t0, a); t1 = Math.min(t1, c); if(t0 > t1) return null; } return [[p[0] + dx * t0, p[1] + dy * t0], [p[0] + dx * t1, p[1] + dy * t1]]; }
  /* an angle on its own at a (screen), from heading h0 turning through d degrees (anticlockwise), with its size. A right angle gets its box */
  function angS(sp, key, a, h0, d, o){
    const u = G.u, r = o.r || u * 1.75, c = o.c || KC[d === 90 ? "r" : d > 90 ? "o" : "a"], at = (g, z) => [a[0] + z * Math.cos(g * DEG), a[1] - z * Math.sin(g * DEG)], s = at(h0, r), e = at(h0 + d, r), op = o.o == null ? 1 : o.o, w = Math.max(2.2, u * .15);
    if(Math.abs(d - 90) < .02){ const z = u * .92, p = at(h0, z), q = at(h0 + 90, z); sp.push(rawS(key, `<path d="M${f1(p[0])} ${f1(p[1])}L${f1(p[0] + q[0] - a[0])} ${f1(p[1] + q[1] - a[1])}L${f1(q[0])} ${f1(q[1])}" fill="none" stroke="${c}" stroke-width="${f1(w)}" stroke-linejoin="round"/>`, { z:2, o:op })); }
    else sp.push(rawS(key, `<path d="M${f1(s[0])} ${f1(s[1])}A${f1(r)} ${f1(r)} 0 0 0 ${f1(e[0])} ${f1(e[1])}L${f1(a[0])} ${f1(a[1])}Z" fill="${c}" opacity=".15"/><path d="M${f1(s[0])} ${f1(s[1])}A${f1(r)} ${f1(r)} 0 0 0 ${f1(e[0])} ${f1(e[1])}" fill="none" stroke="${c}" stroke-width="${f1(w)}"/>`, { z:1, o:op }));
    if(o.lab){ const m = h0 + d / 2, n = d < 20, z = Math.max(d === 90 ? u * 2.1 : r + u * 1.2, u * .75 / Math.sin(Math.min(80, d / 2) * DEG)), up = Math.cos(m * DEG) > 0 ? h0 + d : h0, t = at(up, u * 2.6), p = n ? [t[0], t[1] - u * .95] : at(m, z), q = n ? [t[0], t[1] + u * 1.2] : at(m, z * 1.35); sp.push(txS(key + "L", p[0], p[1] + u * .35, o.lab, { c, o:op, pri:6, z:3, alts:[{ x:q[0], y:q[1] + u * .35 }] })); }
  }
  /* which kind of triangle C makes, as colours on the board. L = AB, z = { A, B, C, m } how strong each part is: past the line at A, past the line at B, inside the circle, the rest */
  function zoneS(sp, key, V, L, z, words){
    const b = V.b, xa = clamp(V.pt([-L / 2, 0])[0], b.x, b.x + b.w), xb = clamp(V.pt([L / 2, 0])[0], b.x, b.x + b.w), m = V.pt([0, 0]), r = L / 2 * V.s, u = G.u, rc = (k, x0, x1, c, o) => { if(o > 0 && x1 > x0) sp.push(rawS(key + k, `<rect x="${f1(x0)}" y="${f1(b.y)}" width="${f1(x1 - x0)}" height="${f1(b.h)}" fill="${c}"/>`, { z:0, o })); };
    rc("m", xa, xb, TRC.acF, z.m || 0); rc("A", b.x, xa, TRC.obF, z.A || 0); rc("B", xb, b.x + b.w, TRC.obF, z.B || 0);
    if(z.C > 0) sp.push(rawS(key + "C", `<circle cx="${f1(m[0])}" cy="${f1(m[1])}" r="${f1(r)}" fill="${TRC.obF}"/>`, { z:0, o:z.C }));
    if(words){ const T = (k, x, y, t, c, o, alts) => { if(o > .02) sp.push(txS(key + "w" + k, x, y, t, { cls:"ui", fs:u * .84, c, o, pri:1, drop:true, alts, z:2 })); }, y = b.y + u * 1.5;
      T("A", (b.x + xa) / 2, y, "obtuse", TRC.ob, z.A || 0, [[.8], [.65]].map(([k]) => ({ x:(b.x + xa) / 2, y:b.y + b.h * k }))); T("B", (b.x + b.w + xb) / 2, y, "obtuse", TRC.ob, z.B || 0, [.8, .65].map(k => ({ x:(b.x + b.w + xb) / 2, y:b.y + b.h * k })));
      T("C", m[0], m[1] + r * .62, "obtuse", TRC.ob, z.C || 0, [{ x:m[0], y:m[1] - r * .5 }, { x:m[0] - r * .45, y:m[1] + r * .4 }]); T("m", m[0], y, "acute", TRC.ac, z.m || 0, [{ x:(xa + m[0]) / 2, y }, { x:(xb + m[0]) / 2, y }, { x:m[0], y:b.y + b.h - u * .8 }, { x:(xa + m[0]) / 2, y:b.y + b.h - u * .8 }]); }
  }


  /* ================= relate/four.js: quadrilaterals, their marks, and what stays true when they are pulled (the Properties of Geometrical Figures series, Stage 4) =================
     After stage.js, bits.js, steps.js, parts.js and tri.js. A quadrilateral is P = [[x, y] × 4], anticlockwise, y up. Side 0 is AB, 1 BC, 2 DC, 3 AD, so that AB ∥ DC and AD ∥ BC are written the same way round.
       making     sqQ(a) · reQ(w, h) · rhQ(a, deg) · paQ(a, b, deg) · kiQ(w, down, up) A at the bottom, AB = AD · trQ(a, c, h, x) AB = a, DC = c, starting x along · QD(p, q, r, s, f, g) from its diagonals: AM, BM, CM, DM, the angle AMB and the heading of AC · all with their middle at (0, 0)
       changing   dOf(P) its diagonals (null when they don’t cross inside it) · mixQ(P, Q, t) part of the way from one to the other: equal halves, equal diagonals, a right angle where they cross and AB ∥ DC stay true all the way, if they are true at both ends · turnQ(P, d)
       facts      fxQ(P) → { par:[AB ∥ DC, AD ∥ BC], len, dia, half, ang, eqo, all, adj:[AB = AD, CB = CD, BA = BC, DA = DC], ra, bis:[AC is cut in half, BD is], deq, dpp } · namesQ(P) every name it has · bestQ(P) the one that says the most · shapeQ(P) "c" convex, "n" a corner points in (v: which), "x" two sides cross, "f" a flat corner
       names      INCLUSIVE: a trapezium has at least one pair of parallel sides, a kite two pairs of equal sides next to each other. UPN a name’s own list of names, KIN[name] the kinds inside it
       pulling    pullQ(P, i, T, cons) corner i goes towards T, and the others move only as much as the facts need: ["eq", [0, 1], [0, 3]] two equal lengths · ["par", [0, 1], [3, 2]] · ["ra", i] · ["perp"] · ["mid"] the diagonals bisect each other · ["eqd"] equal diagonals.  CONQ[name] what makes that name true
                  snapQ(P, i, T, cons, tol) the same, landing exactly on a fact that it is close to · resQ(P, cons) how far from true
       drawing    quadS draws only the marks it is given: letters n, ticks t and arrows ar on the sides, arcs a, boxes box, diagonals dg with ticks dt and a box db where they cross, half angles dh, lengths sl, angles al · thumbQ a small one for a choice */
  const mean4 = P => [(P[0][0] + P[1][0] + P[2][0] + P[3][0]) / 4, (P[0][1] + P[1][1] + P[2][1] + P[3][1]) / 4], mid0 = P => { const m = mean4(P); return P.map(p => [p[0] - m[0], p[1] - m[1]]); };
  const dir = d => [Math.cos(d * DEG), Math.sin(d * DEG)], add2 = (a, b, k) => [a[0] + b[0] * (k == null ? 1 : k), a[1] + b[1] * (k == null ? 1 : k)], crs = (a, b) => a[0] * b[1] - a[1] * b[0], sb = (a, b) => [a[0] - b[0], a[1] - b[1]], dt2 = (a, b) => a[0] * b[0] + a[1] * b[1];
  const QD = (p, q, r, s, f, g) => mid0([add2([0, 0], dir(g), -p), add2([0, 0], dir(g + 180 + f), q), add2([0, 0], dir(g), r), add2([0, 0], dir(g + f), s)]);
  const reQ = (w, h) => [[-w / 2, -h / 2], [w / 2, -h / 2], [w / 2, h / 2], [-w / 2, h / 2]], sqQ = a => reQ(a, a), paQ = (a, b, d) => { const v = add2([0, 0], dir(d), b); return mid0([[0, 0], [a, 0], [a + v[0], v[1]], v]); }, rhQ = (a, d) => paQ(a, a, d);
  const kiQ = (w, dn, up) => mid0([[0, -dn], [w, 0], [0, up], [-w, 0]]), trQ = (a, c, h, x) => mid0([[0, 0], [a, 0], [x + c, h], [x, h]]);
  const turnQ = (P, d) => P.map(p => turnP(p, d));
  /* the diagonals: where they cross, the four parts, the angle AMB and the heading of AC */
  function dOf(P){
    const a = sb(P[2], P[0]), b = sb(P[3], P[1]), z = crs(a, b); if(Math.abs(z) < 1e-9) return null; const t = crs(sb(P[1], P[0]), b) / z, u = crs(sb(P[1], P[0]), a) / z; if(t <= 1e-6 || t >= 1 - 1e-6 || u <= 1e-6 || u >= 1 - 1e-6) return null;
    const A = Math.hypot(...a), B = Math.hypot(...b), ga = Math.atan2(a[1], a[0]) / DEG, gb = Math.atan2(b[1], b[0]) / DEG; let f = ((gb - ga) % 360 + 360) % 360; return { p:A * t, q:B * u, r:A * (1 - t), s:B * (1 - u), f, g:ga, m:add2(P[0], a, t) };
  }
  function mixQ(P, Q, t){
    if(t <= 0) return P; if(t >= 1) return Q; const a = dOf(P), b = dOf(Q); if(!a || !b) return P.map((p, i) => lerp2(p, Q[i], t));
    const L = (x, y) => lerp(x, y, t), g = a.g + (((b.g - a.g) % 360 + 540) % 360 - 180) * t, on = D => Math.abs(D.r / D.p - D.s / D.q) < 1e-6, p = L(a.p, b.p), q = L(a.q, b.q); let r = L(a.r, b.r), s = L(a.s, b.s); if(on(a) && on(b)){ const z = L(a.r / a.p, b.r / b.p); r = p * z; s = q * z; }
    const m = lerp2(mean4(P), mean4(Q), t); return QD(p, q, r, s, L(a.f, b.f), g).map(z => add2(z, m));
  }
  /* ---------------- what is true ---------------- */
  const same2 = (a, b) => Math.abs(a - b) < 1e-4 * Math.max(a, b), S4 = [[0, 1], [1, 2], [3, 2], [0, 3]], turnA = (P, i) => { const p = P[i], a = sb(P[(i + 1) % 4], p), b = sb(P[(i + 3) % 4], p), d = Math.atan2(crs(a, b), dt2(a, b)) / DEG; return d < 0 ? d + 360 : d; };
  const angsQ = P => [0, 1, 2, 3].map(i => turnA(P, i)), parQ = (P, s, t) => { const a = sb(P[s[1]], P[s[0]]), b = sb(P[t[1]], P[t[0]]); return Math.abs(crs(a, b)) < 2e-5 * Math.hypot(...a) * Math.hypot(...b); };
  function fxQ(P){
    const L = S4.map(([a, b]) => dist(P[a], P[b])), A = angsQ(P), d = dOf(P), D = [dist(P[0], P[2]), dist(P[1], P[3])], par = [parQ(P, S4[0], S4[2]), parQ(P, S4[1], S4[3])], h = d ? [d.p, d.q, d.r, d.s] : null, nA = (x, y) => Math.abs(x - y) < .01;
    return { len:L, ang:A, dia:D, half:h, par, both:par[0] && par[1], eqo:same2(L[0], L[2]) && same2(L[1], L[3]), all:L.every(x => same2(x, L[0])), adj:[same2(L[0], L[3]), same2(L[1], L[2]), same2(L[0], L[1]), same2(L[2], L[3])], opA:[nA(A[0], A[2]), nA(A[1], A[3])], ra:A.map(x => nA(x, 90)), bis:h ? [same2(h[0], h[2]), same2(h[1], h[3])] : [false, false], deq:same2(D[0], D[1]), dpp:!!d && nA(d.f, 90) };
  }
  const QN = ["square", "rectangle", "rhombus", "parallelogram", "kite", "trapezium"], UPN = { square:["square", "rectangle", "rhombus", "parallelogram", "kite", "trapezium"], rectangle:["rectangle", "parallelogram", "trapezium"], rhombus:["rhombus", "parallelogram", "kite", "trapezium"], parallelogram:["parallelogram", "trapezium"], kite:["kite"], trapezium:["trapezium"], quadrilateral:[] };
  const KIN = {}; QN.forEach(n => { KIN[n] = Object.keys(UPN).filter(k => UPN[k].includes(n)); });
  function namesQ(P){ if(shapeQ(P).k !== "c") return []; const f = fxQ(P), R = f.ra.every(x => x), K = f.adj[0] && f.adj[1] || f.adj[2] && f.adj[3], T = { square:R && f.all, rectangle:R, rhombus:f.all, parallelogram:f.both, kite:K, trapezium:f.par[0] || f.par[1] }; return QN.filter(n => T[n]); }
  const bestQ = P => namesQ(P)[0] || "quadrilateral";
  const segX = (a, b, c, d) => { const s = (p, q, r) => crs(sb(q, p), sb(r, p)); return s(a, b, c) * s(a, b, d) < 0 && s(c, d, a) * s(c, d, b) < 0; };
  function shapeQ(P){ if(segX(P[0], P[1], P[2], P[3]) || segX(P[1], P[2], P[3], P[0])) return { k:"x", s:segX(P[0], P[1], P[2], P[3]) ? 0 : 1 }; let A = angsQ(P); const back = A.reduce((a, b) => a + b, 0) > 500; if(back) A = A.map(x => 360 - x); const f = A.findIndex(x => Math.abs(x - 180) < .3); if(f >= 0) return { k:"f", v:f }; const v = A.findIndex(x => x > 180); return v >= 0 ? { k:"n", v, a:A, back } : { k:"c", a:A, back }; }

  /* ---------------- pulling a corner while some facts stay true (least squares, as in Definitions, Properties and Tests) ---------------- */
  const EQa = ["eq", [0, 1], [0, 3]], EQc = ["eq", [2, 1], [2, 3]], PAR1 = ["par", [0, 1], [3, 2]], PAR2 = ["par", [0, 3], [1, 2]];
  const CONQ = { square:[["mid"], ["perp"], ["eqd"]], rectangle:[["mid"], ["eqd"]], rhombus:[["mid"], ["perp"]], parallelogram:[["mid"]], kite:[EQa, EQc], trapezium:[PAR1], quadrilateral:[] };
  function res1(P, c){
    const v = s => sb(P[s[1]], P[s[0]]), n = a => { const z = Math.hypot(...a) || 1e-9; return [a[0] / z, a[1] / z]; }, l = s => dist(P[s[0]], P[s[1]]);
    switch(c[0]){ case "eq": return [l(c[1]) - l(c[2])]; case "par": return [4 * crs(n(v(c[1])), n(v(c[2])))]; case "ra": return [4 * dt2(n(sb(P[(c[1] + 1) % 4], P[c[1]])), n(sb(P[(c[1] + 3) % 4], P[c[1]])))]; case "perp": return [4 * dt2(n(sb(P[2], P[0])), n(sb(P[3], P[1])))]; case "eqd": return [dist(P[0], P[2]) - dist(P[1], P[3])]; case "mid": return [(P[0][0] + P[2][0] - P[1][0] - P[3][0]) / 2, (P[0][1] + P[2][1] - P[1][1] - P[3][1]) / 2]; } return [];
  }
  const resQ = (P, C) => Math.max(0, ...[].concat(...C.map(c => res1(P, c))).map(Math.abs));
  function gaussQ(M, b){ const n = b.length, A = M.map((r, i) => r.concat([b[i]])); for(let c = 0; c < n; c++){ let p = c; for(let r = c + 1; r < n; r++) if(Math.abs(A[r][c]) > Math.abs(A[p][c])) p = r; if(Math.abs(A[p][c]) < 1e-14) return null; [A[c], A[p]] = [A[p], A[c]]; for(let r = 0; r < n; r++){ if(r === c) continue; const f = A[r][c] / A[c][c]; if(f) for(let k = c; k <= n; k++) A[r][k] -= f * A[c][k]; } } return A.map((r, i) => r[n] / r[i]); }
  function lsQ(p0, f, it){
    let p = p0.slice(), r = f(p), e = r.reduce((s, x) => s + x * x, 0), lam = 1e-3;
    for(let k = 0; k < it && e > 1e-24; k++){ const J = p.map((_, j) => { const q = p.slice(); q[j] += 1e-6; return f(q).map((x, i) => (x - r[i]) / 1e-6); }), A = J.map(a => J.map(b => a.reduce((s, x, i) => s + x * b[i], 0))), g = J.map(a => a.reduce((s, x, i) => s + x * r[i], 0)); let mv = false; for(let t = 0; t < 10; t++){ const d = gaussQ(A.map((w, i) => w.map((v, j) => i === j ? v + lam * (v + 1e-9) : v)), g.map(x => -x)); if(d){ const q = p.map((v, i) => v + d[i]), rq = f(q), eq = rq.reduce((s, x) => s + x * x, 0); if(eq < e){ const small = e - eq < 1e-13 * (1 + e); p = q; r = rq; e = eq; lam = Math.max(1e-9, lam / 4); mv = !small; break; } } lam *= 8; } if(!mv) break; }
    return p;
  }
  const un4 = q => [0, 1, 2, 3].map(k => [q[2 * k], q[2 * k + 1]]);
  function pullQ(P, i, T, C){
    if(!C.length) return P.map((p, k) => k === i ? T.slice() : p.slice());
    let p = lsQ(P.flat(), q => { const Q = un4(q), r = [Q[i][0] - T[0], Q[i][1] - T[1]]; for(let k = 0; k < 4; k++) if(k !== i) r.push(.3 * (Q[k][0] - P[k][0]), .3 * (Q[k][1] - P[k][1])); C.forEach(c => res1(Q, c).forEach(x => r.push(40 * x))); return r; }, 24);
    const p1 = p.slice(); p = lsQ(p, q => { const Q = un4(q), r = []; C.forEach(c => res1(Q, c).forEach(x => r.push(x))); q.forEach((v, k) => r.push(1e-4 * (v - p1[k]))); return r; }, 18); p = lsQ(p, q => { const Q = un4(q), r = []; C.forEach(c => res1(Q, c).forEach(x => r.push(x))); q.forEach((v, k) => r.push(1e-7 * (v - p1[k]))); return r; }, 8);
    const Q = un4(p); return resQ(Q, C) < 1e-6 ? Q : null;
  }
  const XTRA = [["mid"], ["eqd"], ["perp"], PAR1, PAR2, EQa, EQc, ["eq", [1, 0], [1, 2]], ["eq", [3, 0], [3, 2]], ["ra", 0], ["ra", 1], ["ra", 2], ["ra", 3]];
  /* close to a fact is on it: "equal" and "90°" are exact, or clearly not */
  function snapQ(P, i, T, C, tol, no){
    const P1 = pullQ(P, i, T, C); if(!P1) return null; const far = Q => Math.max(...Q.map((p, k) => dist(p, P1[k]))), X = XTRA.filter(c => !(no || []).includes(c[0])).map(c => [c, resQ(P1, [c])]).filter(z => z[1] > 1e-6 && z[1] < tol * 1.6).sort((a, b) => a[1] - b[1]).slice(0, 5); let cur = C.slice(), best = P1;
    X.forEach(([c]) => { if(resQ(best, [c]) < 1e-6) return; const Q = pullQ(best, i, T, cur.concat([c])); if(Q && far(Q) < tol) { best = Q; cur = cur.concat([c]); } }); return best;
  }

  /* ---------------- drawing ---------------- */
  /* a segment’s marks: n short strokes across it, or n arrowheads along it. at: how far along */
  function markS(sp, key, p, q, n, o){
    const u = G.u, L = dist(p, q), d = [(q[0] - p[0]) / (L || 1), (q[1] - p[1]) / (L || 1)], v = [-d[1], d[0]], at = o.at == null ? .5 : o.at, m = [p[0] + (q[0] - p[0]) * at, p[1] + (q[1] - p[1]) * at], w = Math.max(2.2, u * .165), K = []; if(!n || L < u * 1.1) return; let h = "";
    for(let j = 0; j < n; j++){ const z = (j - (n - 1) / 2) * u * (o.arrow ? .5 : .36), x = m[0] + d[0] * z, y = m[1] + d[1] * z, g = u * (o.arrow ? .36 : .42); K.push({ x1:x - v[0] * g * 1.35, y1:y - v[1] * g * 1.35, x2:x + v[0] * g * 1.35, y2:y + v[1] * g * 1.35 }); h += o.arrow ? `M${f1(x - d[0] * g - v[0] * g)} ${f1(y - d[1] * g - v[1] * g)}L${f1(x + d[0] * g * .2)} ${f1(y + d[1] * g * .2)}L${f1(x - d[0] * g + v[0] * g)} ${f1(y - d[1] * g + v[1] * g)}` : `M${f1(x - v[0] * g)} ${f1(y - v[1] * g)}L${f1(x + v[0] * g)} ${f1(y + v[1] * g)}`; }
    sp.push(rawS(key, `<path class="tk" d="${h}" fill="none" stroke="${o.c || TRC.eq}" stroke-width="${f1(w)}" stroke-linecap="round" stroke-linejoin="round"/>`, { z:3, o:o.o == null ? 1 : o.o, lines:K }));
  }
  const hdS = (a, b) => Math.atan2(a[1] - b[1], b[0] - a[0]) / DEG, onS = (p, g, r) => [p[0] + r * Math.cos(g * DEG), p[1] - r * Math.sin(g * DEG)];
  const arcQ = (p, h, d, r) => { const s = onS(p, h, r), e = onS(p, h + d, r); return `M${f1(s[0])} ${f1(s[1])}A${f1(r)} ${f1(r)} 0 ${d > 180 ? 1 : 0} 0 ${f1(e[0])} ${f1(e[1])}`; };
  const PARC = "#0f766e";
  function quadS(sp, key, q, o){
    const u = G.u, op = o.o == null ? 1 : o.o, lw_ = Math.max(2.6, u * .19), c = mean4(q), len = [0, 1, 2, 3].map(i => dist(q[i], q[(i + 1) % 4])), H = [0, 1, 2, 3].map(i => hdS(q[i], q[(i + 1) % 4])), back = o.back, A = [0, 1, 2, 3].map(i => { const h0 = back ? hdS(q[i], q[(i + 3) % 4]) : H[i], h1 = back ? H[i] : hdS(q[i], q[(i + 3) % 4]); return [h0, ((h1 - h0) % 360 + 360) % 360]; });
    if(o.fill !== "none") sp.push(pgS(key + "f", q, { fill:o.fill || TRC.fill, c:"none", sw:0, o:op * (o.fo == null ? 1 : o.fo), z:0 }));
    const M = o.dg || o.db ? (() => { const a = sb(q[2], q[0]), b = sb(q[3], q[1]), z = crs(a, b); return Math.abs(z) < 1e-6 ? c : add2(q[0], a, crs(sb(q[1], q[0]), b) / z); })() : null;
    if(o.dg) [[0, 2], [1, 3]].forEach(([a, b], i) => { const z = o.dg[i]; if(!(z > 0)) return; const t = o.dgt ? o.dgt[i] : 1; sp.push(lnS(key + "d" + i, q[a], lerp2(q[a], q[b], t), o.dc && o.dc[i] || COL.start, { sw:lw_ * .86 * (o.dsw || 1), dash:o.dd && o.dd[i] ? `${f1(u * .5)} ${f1(u * .4)}` : null, o:op * z, z:1 })); });
    if(o.dt && M) [0, 1, 2, 3].forEach(i => markS(sp, key + "h" + i, q[i], M, o.dt[i], { o:op, c:TRC.eq }));
    if(o.db && M){ const h = hdS(M, q[1]), r = u * .8, d = ((hdS(M, q[2]) - h) % 360 + 360) % 360, s = onS(M, h, r), e = onS(M, h + d, r); sp.push(rawS(key + "db", `<path d="M${f1(s[0])} ${f1(s[1])}L${f1(s[0] + e[0] - M[0])} ${f1(s[1] + e[1] - M[1])}L${f1(e[0])} ${f1(e[1])}" fill="none" stroke="${TRC.ra}" stroke-width="${f1(lw_ * .82)}" stroke-linejoin="round"/>`, { z:2, o:op * (o.db === true ? 1 : o.db), keep:{ x0:Math.min(M[0], s[0], e[0], s[0] + e[0] - M[0]), x1:Math.max(M[0], s[0], e[0], s[0] + e[0] - M[0]), y0:Math.min(M[1], s[1], e[1], s[1] + e[1] - M[1]), y1:Math.max(M[1], s[1], e[1], s[1] + e[1] - M[1]) } })); }
    if(o.m && M) sp.push(txS(key + "M", M[0] + u * 1.15, M[1] + u * .4, o.m, { fs:u * .98, o:op, c:COL.line, pri:5, z:3, alts:[[-1.15, .4], [0, -.75], [0, 1.4], [1.3, 1.1], [-1.3, -.5]].map(([x, y]) => ({ x:M[0] + x * u, y:M[1] + y * u })) }));
    [0, 1, 2, 3].forEach(i => {
      const p = q[i], [h, d] = A[i], rr = Math.min(u * 1.7, len[i] * .4, len[(i + 3) % 4] * .4), box = o.box && o.box.includes(i), n = o.a ? o.a[i] : 0, hot = o.ac && o.ac[i], col = hot || (box ? TRC.ra : TRC.eq);
      if(hot && d > .5) sp.push(rawS(key + "w" + i, `<path d="${arcQ(p, h, d, rr)}L${f1(p[0])} ${f1(p[1])}Z" fill="${hot}" opacity=".16"/>`, { z:1, o:op }));
      if(box){ const r = Math.min(u * .92, rr * .7), s = onS(p, h, r), e = onS(p, h + d, r); sp.push(rawS(key + "b" + i, `<path d="M${f1(s[0])} ${f1(s[1])}L${f1(s[0] + e[0] - p[0])} ${f1(s[1] + e[1] - p[1])}L${f1(e[0])} ${f1(e[1])}" fill="none" stroke="${TRC.ra}" stroke-width="${f1(lw_ * .82)}" stroke-linejoin="round"/>`, { z:2, o:op })); }
      else if(n || hot){ let z = ""; for(let j = 0; j < Math.max(1, n); j++) z += `<path d="${arcQ(p, h, d, rr - j * u * .32)}" fill="none" stroke="${col}" stroke-width="${f1(lw_ * .78)}"/>`; if(d > .5) sp.push(rawS(key + "a" + i, z, { z:2, o:op })); }
      /* the two halves of a corner that a diagonal cuts: the same arcs, one a little larger */
      if(o.dh && o.dh[i]){ const g = hdS(p, q[(i + 2) % 4]), d1 = ((g - h) % 360 + 360) % 360, r = rr * 1.02; let z = ""; for(let j = 0; j < o.dh[i]; j++) z += `<path d="${arcQ(p, h + 1, d1 - 2, r * .84 - j * u * .28)}${arcQ(p, h + d1 + 1, d - d1 - 2, r - j * u * .28)}" fill="none" stroke="${TRC.eq}" stroke-width="${f1(lw_ * .72)}"/>`; sp.push(rawS(key + "dh" + i, z, { z:2, o:op })); }
      const al = o.al && o.al[i]; if(al){ const fs = (o.fs || u) * .98, w = txW(al, fs), hs = Math.min(89, d / 2) * DEG, v = onS([0, 0], h + d / 2, 1), hw = Math.abs(v[1]) * w / 2 + Math.abs(v[0]) * fs * .42 + fs * .16, hl = Math.abs(v[0]) * w / 2 + Math.abs(v[1]) * fs * .42, r0 = box ? u * 1.25 : n || hot ? rr : 0, dd = Math.max(r0 + hl + fs * .28, d >= 180 ? 0 : hl + hw / Math.tan(hs)), at = (z, k) => ({ x:p[0] + v[0] * z - v[1] * (k || 0) * fs, y:p[1] + v[1] * z + v[0] * (k || 0) * fs + fs * .35 }), z0_ = at(dd); sp.push(txS(key + "A" + i, z0_.x, z0_.y, al, { fs, c:hot || (box ? TRC.ra : COL.line), o:op, pri:6, z:3, alts:(d > 150 ? [at(dd, 1.2), at(dd, -1.2)] : []).concat([at(dd, .25), at(dd, -.25), at(dd + fs * .5), at(dd + fs * .5, .4), at(dd + fs * .5, -.4), at(dd + fs * 1.1)]), drop:!!o.dropA })); }
    });
    [0, 1, 2, 3].forEach(i => {
      const a = q[i], b = q[(i + 1) % 4], hs = o.hs && o.hs.includes(i), t = o.t ? o.t[i] : 0, ar = o.ar ? o.ar[i] : 0, col = o.sc && o.sc[i] || (t ? TRC.eq : TRC.edge), z = o.so == null ? 1 : o.so; if(z <= 0) return; sp.push(lnS(key + "s" + i, a, b, col, { sw:lw_ * (hs ? 1.9 : 1), o:op * z, z:2 }));
      if(t) markS(sp, key + "t" + i, a, b, t, { o:op, c:TRC.eq, at:ar ? .4 : .5 }); if(ar) markS(sp, key + "r" + i, i > 1 ? b : a, i > 1 ? a : b, ar, { o:op, arrow:1, c:PARC, at:t ? (i > 1 ? .4 : .6) : .52 });
      const s = o.sl && o.sl[i]; if(s && len[i] > 4){ const fs = o.fs || u, w = txW(s, fs), m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], g = (H[i] + (back ? 90 : -90)) * DEG, v = [Math.cos(g), -Math.sin(g)], e = [(b[0] - a[0]) / len[i], (b[1] - a[1]) / len[i]], off = Math.abs(v[0]) * w / 2 + Math.abs(v[1]) * fs * .45 + fs * (t || ar ? .72 : .5), at = (k, j) => ({ x:m[0] + v[0] * off * k + e[0] * j * len[i], y:m[1] + v[1] * off * k + e[1] * j * len[i] + fs * .35 }), p0 = at(1, 0); sp.push(txS(key + "S" + i, p0.x, p0.y, s, { fs, c:o.sc && o.sc[i] || COL.ink, o:op, pri:7, z:3, drop:!!o.dropA, alts:[at(1, .16), at(1, -.16), at(1.35, 0), at(1.35, .2), at(1.35, -.2), at(-1, 0)] })); }
    });
    if(o.dl) [[0, 2, 1], [1, 3, 0]].forEach(([a, b], i) => { const s = o.dl[i]; if(!s) return; const fs = o.fs || u, w = txW(s, fs), e = unit2(q[a], q[b]), v = [-e[1], e[0]], L = dist(q[a], q[b]), off = Math.abs(v[0]) * w / 2 + Math.abs(v[1]) * fs * .45 + fs * (o.dt && (o.dt[a] || o.dt[b]) ? .75 : .4), at = (t, k) => ({ x:q[a][0] + e[0] * L * t + v[0] * off * k, y:q[a][1] + e[1] * L * t + v[1] * off * k + fs * .35 }), p0 = at(i ? .28 : .38, 1); sp.push(txS(key + "D" + i, p0.x, p0.y, s, { fs, c:o.dc && o.dc[i] || COL.start, o:op, pri:6, z:3, drop:!!o.dropA, alts:[at(i ? .28 : .38, -1), at(i ? .38 : .28, 1), at(i ? .38 : .28, -1), at(.72, 1), at(.72, -1), at(.62, 1), at(.62, -1), at(.2, 1), at(.2, -1), at(.8, 1), at(.8, -1)] })); });
    if(o.n) [0, 1, 2, 3].forEach(i => { const p = q[i], [h, d] = A[i], v = onS([0, 0], h + d / 2 + 180, 1), fs = (o.fs || u) * 1.12, z = o.hd && o.hd.includes(i) ? u * 1.55 : u * .98, at = k => ({ x:p[0] + v[0] * z * k, y:p[1] + v[1] * z * k + fs * .35 }), sd = [[1, 0], [-1, 0], [0, -1], [0, 1]].map(w => ({ x:p[0] + w[0] * z * 1.12, y:p[1] + w[1] * z * 1.12 + fs * .35, pen:2 })); sp.push(txS(key + "N" + i, at(1).x, at(1).y, o.n[i], { fs, c:o.nc && o.nc[i] || COL.ink, o:op * (o.no == null ? 1 : o.no), pri:8, z:4, alts:[at(1.3)].concat(sd, [at(1.7)]) })); });
    return M;
  }
  /* a small picture for a choice */
  function thumbQ(P, o, m){
    const sv = { W:G.W, H:G.H, u:G.u, wide:G.wide, card:G.card, rc:G.rc, e:G.e }, ch = chips; let out = ""; Object.assign(G, { W:150, H:112, u:16, wide:false, card:true, e:1, rc:null });
    try { const sp = [], V = viewIn({ x:16, y:5, w:118, h:102 }, tiltW([[P, 0]], m == null ? .2 : m)), L = [[], [], [], [], []]; quadS(sp, "t", P.map(V.pt), o); declutter(sp).forEach(s => { const h = renderSprite(s); if(h) L[clamp(s.z == null ? 1 : s.z, 0, 4)].push(h); }); out = L.map(a => a.join("")).join(""); } finally { Object.assign(G, sv); chips = ch; }
    return `<svg viewBox="0 0 150 112" class="thb" role="img" aria-label="${esc(o.alt || "A quadrilateral with marks")}">${out}</svg>`;
  }


  /* ================= relate/figs.js: figures made of points and lines, their angles, and the reasons for them (the Properties of Geometrical Figures series, Stage 4) =================
     After stage.js, bits.js, steps.js, parts.js, tri.js and four.js.
       reasons    RZ the reasons in NSW wording, in one place: t the name of one, full the fact itself, w(p) how it is written beside a line of working · rzW(key, p)
       a figure   F = { p:{ A:[x, y], … } (y up), nm:{ A:"P" } other letters, fill:["ABC", ["ACD", colour, strength]], seg:["AB", ["AC", { c, w, d dashed, o, t how much of it }]], t:{ AB:1 } tick marks, ar:{ AB:1, DC:1 } arrows,
                  an:{ BAC:{ l:"50°", c, n arcs, f filled, k size, box, rf the reflex one, o } } angles by three letters, sl:{ AB:"7 cm" or ["7 cm", colour, −1 for the other side, how far along] }, no:"M" points with no letter, dot:"M" }
                  hdF(F, "AB") the heading of a line in degrees · anF(F, "BAC", rf) → [heading, turn] · szF(F, "BAC") its size · lnF(F, "AB") · figW([F, …], m) a window that fits · mapF(F, f) every point moved
       drawing    figS(sp, key, V, F, o) · wedS an angle at a screen point · tornS a torn-off corner · sumT(…) a coloured sum for the board
       pictures   thumbF(F, o) a small one, for a choice
     The picture never says more than it is given: a size, an arc, a tick or an arrow is drawn only when it is in F. */
  const RZ = {
    line:{ t:"angles on a straight line", full:"Angles on a straight line add to 180°.", w:() => "angles on a straight line" },
    point:{ t:"angles at a point", full:"Angles at a point add to 360°.", w:() => "angles at a point" },
    vert:{ t:"vertically opposite angles", full:"Vertically opposite angles are equal.", w:() => "vertically opposite angles" },
    alt:{ t:"alternate angles", full:"Alternate angles on parallel lines are equal.", w:p => `alternate angles, ${p.par}` },
    corr:{ t:"corresponding angles", full:"Corresponding angles on parallel lines are equal.", w:p => `corresponding angles, ${p.par}` },
    coint:{ t:"co‑interior angles", full:"Co‑interior angles on parallel lines add to 180°.", w:p => `co‑interior angles, ${p.par}` },
    tri:{ t:"angle sum of a triangle", full:"The angles of a triangle add to 180°.", w:p => `angle sum of △${p.t}` },
    quad:{ t:"angle sum of a quadrilateral", full:"The angles of a quadrilateral add to 360°.", w:p => `angle sum of quadrilateral ${p.q}` },
    triExt:{ t:"exterior angle of a triangle", full:"An exterior angle of a triangle equals the sum of the two interior opposite angles.", w:p => `exterior angle of △${p.t}` },
    iso:{ t:"base angles of an isosceles triangle", full:"The angles opposite the equal sides of a triangle are equal.", w:p => `base angles of isosceles △${p.t}` },
    isoS:{ t:"sides opposite equal angles", full:"The sides opposite the equal angles of a triangle are equal.", w:p => `sides opposite equal angles in △${p.t}` },
    equi:{ t:"angles of an equilateral triangle", full:"Each angle of an equilateral triangle is 60°.", w:p => `angle of equilateral △${p.t}` },
    pA:{ t:"opposite angles of a parallelogram", full:"Opposite angles of a parallelogram are equal.", w:p => `opposite angles of parallelogram ${p.q}` },
    pS:{ t:"opposite sides of a parallelogram", full:"Opposite sides of a parallelogram are equal.", w:p => `opposite sides of parallelogram ${p.q}` },
    pD:{ t:"diagonals of a parallelogram", full:"The diagonals of a parallelogram bisect each other.", w:p => `diagonals of parallelogram ${p.q} bisect each other` },
    reD:{ t:"diagonals of a rectangle", full:"The diagonals of a rectangle are equal, and bisect each other.", w:p => `diagonals of rectangle ${p.q}` },
    rS:{ t:"sides of a rhombus", full:"All four sides of a rhombus are equal.", w:p => `sides of rhombus ${p.q}` },
    rP:{ t:"diagonals of a rhombus", full:"The diagonals of a rhombus cross at 90°.", w:p => `diagonals of rhombus ${p.q} cross at 90°` },
    rB:{ t:"diagonals of a rhombus bisect its angles", full:"The diagonals of a rhombus bisect its angles.", w:p => `diagonal of rhombus ${p.q} bisects the angle` },
    kA:{ t:"equal angles of a kite", full:"In a kite, the two angles between the unequal sides are equal.", w:p => `equal angles of kite ${p.q}` }
  };
  const rzW = (r, p) => RZ[r].w(p || {});
  /* the colours of the corners, and their codes for words on the board */
  const FC = { A:"#1d4ed8", B:"#c2410c", C:"#0f766e", D:"#6d28d9", x:"#db2777" }, FK = { A:"b", B:"o", C:"t", D:"p", x:"e" };

  /* ---------------- facts about a figure ---------------- */
  const hdM = (a, b) => Math.atan2(b[1] - a[1], b[0] - a[0]) / DEG, md360 = d => ((d % 360) + 360) % 360;
  const hdF = (F, s) => hdM(F.p[s[0]], F.p[s[1]]), lnF = (F, s) => dist(F.p[s[0]], F.p[s[1]]);
  function anF(F, z, rf){ const h0 = hdM(F.p[z[1]], F.p[z[0]]), h1 = hdM(F.p[z[1]], F.p[z[2]]), d = md360(h1 - h0); return (d > 180) !== !!rf ? [h1, 360 - d] : [h0, d]; }
  const szF = (F, z, rf) => anF(F, z, rf)[1], mapF = (F, f) => Object.assign({}, F, { p:Object.fromEntries(Object.entries(F.p).map(([k, v]) => [k, f(v)])) });
  function figW(L, m){ const Q = [].concat(...L.map(F => Object.values(F.p || F))), x = Q.map(q => q[0]), y = Q.map(q => q[1]), W = { x0:Math.min(...x), x1:Math.max(...x), y0:Math.min(...y), y1:Math.max(...y) }, g = Math.max(W.x1 - W.x0, W.y1 - W.y0) * (m == null ? .12 : m); return { x0:W.x0 - g, x1:W.x1 + g, y0:W.y0 - g, y1:W.y1 + g }; }
  /* where two lines cross: through p and q, and through r and s */
  const meetF = (p, q, r, s) => { const a = sb(q, p), b = sb(s, r), z = crs(a, b); return Math.abs(z) < 1e-9 ? null : add2(p, a, crs(sb(r, p), b) / z); };

  /* ---------------- drawing ---------------- */
  /* places for the words of an angle at p: from heading h, turning d. r0 what is already there (an arc), reach how far the arms go */
  function spotA(p, h, d, r0, txt, fs, reach){
    const w = txW(txt, fs), hs = Math.min(89, d / 2) * DEG, v = onS([0, 0], h + d / 2, 1), hw = Math.abs(v[1]) * w / 2 + Math.abs(v[0]) * fs * .42 + fs * .16, hl = Math.abs(v[0]) * w / 2 + Math.abs(v[1]) * fs * .42, dd = Math.max(r0 + hl + fs * .28, d >= 180 ? 0 : hl + hw / Math.tan(hs));
    const at = (z, k) => ({ x:p[0] + v[0] * z - v[1] * (k || 0) * fs, y:p[1] + v[1] * z + v[0] * (k || 0) * fs + fs * .35 }), C_ = (d > 150 ? [at(dd), at(dd, 1.2), at(dd, -1.2)] : [at(dd), at(dd, .25), at(dd, -.25)]).concat([at(dd + fs * .5), at(dd + fs * .5, .4), at(dd + fs * .5, -.4), at(dd + fs * 1.1)]);
    const e0 = [[h, -1], [h + d, 1]].map(([g, s]) => { const t = onS([0, 0], g, 1), m = onS([0, 0], g + 90 * s, 1), k = Math.abs(m[1]) * fs * .95 + Math.abs(m[0]) * (w / 2 + fs * .45), z = Math.max(fs * 2.3, r0 + fs * .5); return { x:p[0] + t[0] * z + m[0] * k, y:p[1] + t[1] * z + m[1] * k + fs * .35 }; }), far = dd > 5.2 * fs || dd > .74 * reach;
    const L = far ? e0.concat(C_) : C_.concat(e0); return { x:L[0].x, y:L[0].y, alts:L.slice(1) };
  }
  /* an angle: from heading h, turning d degrees anticlockwise, at the screen point p. o: c, r, n arcs, f how filled, l words, box, reach, o */
  function wedS(sp, key, p, h, d, o){
    const u = G.u, op = o.o == null ? 1 : o.o, c = o.c || COL.muted, r = o.r || u * 1.8, w = Math.max(2.2, u * .155); if(op <= 0 || d < .4) return;
    if(o.f) sp.push(rawS(key + "w", `<path d="${arcQ(p, h, d, r)}L${f1(p[0])} ${f1(p[1])}Z" fill="${c}" opacity="${o.f}"/>`, { z:1, o:op }));
    if(o.box){ const z = Math.min(u * .92, r * .7), s = onS(p, h, z), e = onS(p, h + d, z); sp.push(rawS(key + "b", `<path d="M${f1(s[0])} ${f1(s[1])}L${f1(s[0] + e[0] - p[0])} ${f1(s[1] + e[1] - p[1])}L${f1(e[0])} ${f1(e[1])}" fill="none" stroke="${o.c || TRC.ra}" stroke-width="${f1(w)}" stroke-linejoin="round"/>`, { z:2, o:op })); }
    else if(o.n !== 0){ let t = ""; for(let j = 0; j < (o.n || 1); j++) t += `<path d="${arcQ(p, h, d, r - j * u * .32)}" fill="none" stroke="${c}" stroke-width="${f1(w)}"/>`; sp.push(rawS(key + "a", t, { z:2, o:op })); }
    if(o.l){ const fs = (o.fs || u) * .98, s = spotA(p, h, d, o.box ? u * 1.2 : o.n === 0 && !o.f ? 0 : r, o.l, fs, o.reach || 1e4); sp.push(txS(key + "l", s.x, s.y, o.l, { fs, c:o.lc || o.c || COL.line, o:op, pri:6, z:3, alts:s.alts, drop:!!o.drop })); }
  }
  /* a corner torn off: its tip at p. o: c, l its letter, o, s which way it is torn */
  function tornS(sp, key, p, h, d, r, o){
    const op = o.o == null ? 1 : o.o; if(op <= 0) return; const n = Math.max(3, Math.round(d / 9)), P = [p]; for(let i = 0; i <= n; i++) P.push(onS(p, h + d * i / n, r * (i === 0 || i === n ? 1 : 1 + .07 * Math.sin(i * 2.6 + (o.s || 0)))));
    sp.push(pgS(key + "p", P, { fill:o.f || "#fff", c:o.c, sw:Math.max(2, G.u * .14), o:op, z:o.z == null ? 2 : o.z })); sp.push(rawS(key + "t", `<path d="M${P.map(q => f1(q[0]) + " " + f1(q[1])).join("L")}Z" fill="${o.c}" opacity=".18"/>`, { o:op, z:o.z == null ? 2 : o.z }));
    if(o.l){ const fs = Math.min(G.u * 1.05, r * .4), z = d < 27 ? r + fs * .75 : d < 34 ? r * .72 : d > 200 ? r * .5 : r * .56, t = onS(p, h + d / 2, z); sp.push(txS(key + "n", t[0], t[1] + fs * .35, o.l, { fs, c:o.c, o:op, fix:true, own:true, z:o.z == null ? 3 : o.z + 1, halo:false })); }
  }
  function figS(sp, key, V, F, o){
    o = o || {}; const u = G.u, op = o.o == null ? 1 : o.o, lw_ = Math.max(2.6, u * .19), q = {}, N = Object.keys(F.p), nm = F.nm || {}; if(op <= 0) return q; N.forEach(k => { q[k] = V.pt(F.p[k]); });
    const mid = N.reduce((a, k) => [a[0] + q[k][0] / N.length, a[1] + q[k][1] / N.length], [0, 0]), arms = Object.fromEntries(N.map(k => [k, []]));
    (F.fill || []).forEach(z => { const [s, c, a] = Array.isArray(z) ? z : [z]; if(a === 0) return; sp.push(pgS(key + "f" + s, [...s].map(k => q[k]), { fill:c || TRC.fill, c:"none", sw:0, o:op * (a == null ? 1 : a), z:0 })); });
    (F.seg || []).forEach(z => { const [s, e] = Array.isArray(z) ? z : [z, {}], a = q[s[0]], b0 = q[s[1]], t = e.t == null ? 1 : e.t, so = e.o == null ? 1 : e.o; if(t <= 0 || so <= 0) return; const b = lerp2(a, b0, t); arms[s[0]].push(hdS(a, b0)); if(t >= 1) arms[s[1]].push(hdS(b0, a)); sp.push(lnS(key + "s" + s, a, b, e.c || (F.t && F.t[s] ? TRC.eq : TRC.edge), { sw:lw_ * (e.w || 1), dash:e.d ? `${f1(u * .5)} ${f1(u * .4)}` : null, o:op * so, z:e.z == null ? 2 : e.z })); });
    /* a point in the middle of a line keeps its letter off that line */
    N.forEach(k => { (F.seg || []).forEach(z => { const [s, e] = Array.isArray(z) ? z : [z, {}], a = q[s[0]], b = q[s[1]], p = q[k]; if(s.includes(k) || e.t < 1 || e.o <= 0) return; const L = dist(a, b), d = unit2(a, b), t = (p[0] - a[0]) * d[0] + (p[1] - a[1]) * d[1], h = Math.abs((p[0] - a[0]) * d[1] - (p[1] - a[1]) * d[0]); if(t > 1 && t < L - 1 && h < 1) arms[k].push(hdS(p, a), hdS(p, b)); }); });
    const both = s => (F.t && F.t[s] ? 1 : 0) + (F.ar && F.ar[s] ? 2 : 0);
    Object.keys(F.t || {}).forEach(s => { if(F.t[s]) markS(sp, key + "t" + s, q[s[0]], q[s[1]], F.t[s], { o:op, c:TRC.eq, at:both(s) === 3 ? .38 : .5 }); });
    Object.keys(F.ar || {}).forEach(s => { if(F.ar[s]) markS(sp, key + "r" + s, q[s[0]], q[s[1]], F.ar[s], { o:op, arrow:1, c:PARC, at:both(s) === 3 ? .62 : F.arAt && F.arAt[s] || .52 }); });
    Object.keys(F.an || {}).forEach(z => { const e = F.an[z]; if(!e || e.o === 0) return; const [hm, d] = anF(F, z, e.rf), p = q[z[1]], la = dist(p, q[z[0]]), lb = dist(p, q[z[2]]), r = Math.min(u * 1.8 * (e.k || 1), la * .46 * Math.max(1, e.k || 1), lb * .46 * Math.max(1, e.k || 1)); wedS(sp, key + "a" + z + (e.rf ? "r" : ""), p, hm, d, Object.assign({}, e, { r, o:op * (e.o == null ? 1 : e.o), reach:Math.min(la, lb), drop:e.drop || F.dropA })); });
    Object.keys(F.sl || {}).forEach(s => { const z = F.sl[s]; if(!z) return; const [t, c, sd, z0] = Array.isArray(z) ? z : [z], a = q[s[0]], b = q[s[1]], L = dist(a, b), d = unit2(a, b), m = lerp2(a, b, z0 || .5), n0 = [-d[1], d[0]], fs = u, w = txW(t, fs), out = (n0[0] * (m[0] - mid[0]) + n0[1] * (m[1] - mid[1])) < 0 ? [-n0[0], -n0[1]] : n0, v = sd === -1 ? [-out[0], -out[1]] : out, off = Math.abs(v[0]) * w / 2 + Math.abs(v[1]) * fs * .45 + fs * (both(s) ? .75 : .5), at = (k, j) => ({ x:m[0] + v[0] * off * k + d[0] * j * L, y:m[1] + v[1] * off * k + d[1] * j * L + fs * .35 }); sp.push(txS(key + "S" + s, at(1, 0).x, at(1, 0).y, t, { fs, c:c || COL.ink, o:op, pri:7, z:3, drop:!!F.dropA, alts:[at(1, .15), at(1, -.15), at(-1, 0), at(1.35, 0), at(-1, .15), at(-1, -.15), at(1.35, .2), at(1.35, -.2)] })); });
    if(F.dot) [...F.dot].forEach(k => sp.push(dotS(key + "d" + k, q[k], F.dc || TRC.edge, u * .26, { o:op, z:3 })));
    if(!o.quiet) N.forEach(k => { if(F.no && F.no.includes(k)) return; const p = q[k], fs = u * 1.12, H = (arms[k].length ? arms[k] : [hdS(p, mid)]).map(md360).sort((a, b) => a - b), gp = H.map((h, i) => [h, H.length === 1 ? 360 : md360(H[(i + 1) % H.length] - h)]).sort((a, b) => b[1] - a[1]), hd = o.hd && o.hd.includes(k), P = []; gp.slice(0, 3).forEach(([h, g], i) => { const z = Math.max(u * (hd ? 1.55 : 1.02), g < 170 ? u * .72 / Math.sin(Math.max(14, g / 2) * DEG) : 0); [1, 1.32].forEach((f, j) => { const t = onS(p, h + g / 2, z * f); P.push({ x:t[0], y:t[1] + fs * .35, pen:i * 3 + j }); }); }); const l = nm[k] || k; sp.push(txS(key + "N" + k, P[0].x, P[0].y, l, { fs, c:F.nc && F.nc[k] || COL.ink, o:op * (F.nop && F.nop[k] != null ? F.nop[k] : 1), pri:8, z:4, alts:P.slice(1) })); });
    return q;
  }
  /* a small one, for a choice */
  function thumbF(F, o){
    o = o || {}; const sv = { W:G.W, H:G.H, u:G.u, wide:G.wide, card:G.card, rc:G.rc, e:G.e }, ch = chips; let out = ""; Object.assign(G, { W:170, H:118, u:o.u || 15, wide:false, card:true, e:1, rc:null });
    try { const sp = [], V = viewIn({ x:12, y:6, w:146, h:106 }, figW([F], o.m == null ? .14 : o.m)), L = [[], [], [], [], []]; figS(sp, "t", V, F, {}); declutter(sp).forEach(s => { const h = renderSprite(s); if(h) L[clamp(s.z == null ? 1 : s.z, 0, 4)].push(h); }); out = L.map(a => a.join("")).join(""); } finally { Object.assign(G, sv); chips = ch; }
    return `<svg viewBox="0 0 170 118" class="thb" role="img" aria-label="${esc(o.alt || "A figure")}">${out}</svg>`;
  }
  /* a sum in the colours of its corners, for the board: [["50°", "b"], …] and what they add to */
  const sumT = (L, tot, c) => L.map(([t, k]) => k ? `[${k}]${t}[/]` : t).join(" + ") + (tot == null ? "" : ` = ${c ? `[${c}]${tot}[/]` : tot}`);


  /* =====================================================================
     THE QUESTIONS. Points are A, B, C, … in the maths. q.L gives them other letters: q.L = "PQRST" writes P for A
     ===================================================================== */
  const LMIX = ["sweet", "mild", "mild", "med", "med", "spicy"], nw1 = t => `<span class="nw">${t}</span>`, nw = t => t.length > 16 && !/</.test(t) ? t.split(/ (?=[=+\u2212] )/).map(nw1).join(" ") : nw1(t), plainT = s => String(s).replace(/<[^>]+>/g, "");
  const LT = ["PQRSTN", "EFGHJK", "KLMNPR", "RSTUVW"], TURN = [25, 50, 100, 140, 160, 200, 230, 310, 335], turned = () => pick(TURN);
  /* letters: q.L or A, B, C, D, E, M */
  const IL = { A:0, B:1, C:2, D:3, E:4, M:5, F:5 };
  const mapL = L => s => [...s].map(c => IL[c] == null ? c : (L || "ABCDEM")[IL[c]] || c).join("");

  /* ---------------- triangles: the angles at A and B ---------------- */
  const TR = [[50, 60], [65, 45], [40, 75], [70, 55], [35, 85], [55, 48], [62, 70], [80, 38]];
  const PO = [[70, 60, 60], [50, 60, 80], [90, 45, 45], [100, 50, 40], [75, 65, 40], [35, 45, 90], [120, 25, 35], [80, 70, 40]];
  const triF = (a, b, z) => { const P = triAA(a, b, 180 - a - b, z || 8); return { A:P[0], B:P[1], C:P[2] }; };
  function mk180(l){
    if(l === "sweet") return { kind:"tear", c:rnd(0, TR.length - 1) };
    if(l === "mild") return Math.random() < .45 ? { kind:"always", c:rnd(0, 3) } : { kind:"tear", c:rnd(0, TR.length - 1), d:turned(), L:pick(LT) };
    if(l === "med") return Math.random() < .55 ? { kind:"fill", c:rnd(0, TR.length - 1), v:rnd(0, 2), d:turned(), L:pick(LT) } : { kind:"poss", c:rnd(0, PO.length - 1) };
    return Math.random() < .5 ? { kind:"who", c:rnd(0, 3) } : { kind:"other", c:rnd(0, 3), f:pick([.35, .45, .6]) };
  }

  /* ---------------- the angle outside: AB goes on to D. The angles at A and at C ---------------- */
  const OU = [[50, 60], [40, 75], [65, 45], [35, 55], [70, 62], [48, 84]], BK = [[130, 70], [115, 45], [140, 85], [105, 38], [96, 52]];
  /* always, sometimes, never about the exterior angle at B. to: triangles (angles at A and C) to look at, y the first is true */
  const AX = [
    { t:"The exterior angle is bigger than ∠A.", r:"a", to:[[50, 60], [80, 30], [30, 25], [60, 80]] }, { t:"The exterior angle is obtuse.", r:"s", to:[[50, 60], [35, 30]] }, { t:"The exterior angle is equal to ∠ABC, the angle beside it.", r:"s", to:[[40, 50], [60, 65]] },
    { t:"The exterior angle is smaller than ∠C.", r:"n", to:[[50, 60], [20, 100], [70, 30], [40, 80]] }, { t:"The exterior angle is exactly twice ∠A.", r:"s", to:[[55, 55], [40, 70]] }
  ];
  function mkOut(l){
    if(l === "sweet") return { kind:"ext", c:rnd(0, OU.length - 1) };
    if(l === "mild") return Math.random() < .45 ? { kind:"extp", c:rnd(0, 3) } : { kind:"ext", c:rnd(0, OU.length - 1), d:turned(), L:pick(LT) };
    if(l === "med") return { kind:"back", c:rnd(0, BK.length - 1), d:Math.random() < .5 ? 0 : turned() };
    return Math.random() < .5 ? { kind:"asx", c:rnd(0, AX.length - 1) } : { kind:"alg", c:rnd(0, 3) };
  }

  /* ---------------- four corners: the angles at A, B, C and D, then how long AB and AD are ---------------- */
  const QA = [[75, 85, 110, 90, 7, 4.4], [100, 70, 105, 85, 6, 5], [80, 65, 125, 90, 7.4, 4.2], [110, 60, 100, 90, 6.2, 4], [68, 92, 80, 120, 6, 5.4]], DA = [[50, 35, 235, 40, 6.6, 6.2], [60, 25, 245, 30, 7, 6.6], [45, 40, 220, 55, 6.8, 5.8], [70, 28, 230, 32, 6.4, 6.2]];
  /* a quadrilateral from its angles: C is where the other two sides meet */
  function quadF(a, b, d, w, h){ const A = [0, 0], B = [w, 0], u = dir(a), D = [u[0] * h, u[1] * h], C = meetF(B, add2(B, dir(180 - b)), D, add2(D, dir(a + 180 + d))); return { A, B, C, D }; }
  function mkFour(l){
    if(l === "sweet") return { kind:"four", c:rnd(0, QA.length - 1) };
    if(l === "mild") return Math.random() < .45 ? { kind:"cut", c:rnd(0, 3) } : { kind:"four", c:rnd(0, QA.length - 1), d:turned(), L:pick(LT) };
    if(l === "med") return { kind:"dart", c:rnd(0, DA.length - 1), d:Math.random() < .5 ? 0 : turned() };
    return Math.random() < .5 ? { kind:"cross", c:rnd(0, 2) } : { kind:"alg", c:rnd(4, 7) };
  }

  /* =====================================================================
     TAB 4: THE FIGURES. Each one is worked out from its numbers p, so that a number can change and the reasons still hold.
       lv    1 one step · 2 two or three steps          par  [name, least, most, words, step] what can be changed in Explore
       build(p, m, N) → { F the figure with its marks and what is given (m writes letters) · giv what we are told · x { an | sl, u unit } what to find
              links [{ r the reason · rp · st what it gives · v its size · put what to write on the figure · hi the angles it uses · vis what to show · w the wrong reasons, each with why · vw the wrong sizes }]
              keep  { to other numbers, q, a [right, why], w wrong ones } what must stay true when the figure changes }
     ===================================================================== */
  const dg = v => `${vs(v, 1)}°`, cm = v => `${vs(v, 1)}\u00a0cm`, An = s => nw(`∠${s}`), Is = (a, b) => nw(`${a} = ${b}`);
  const GRY = COL.line, LK = () => ({ c:COL.tealD, f:.15 }), giv = l => ({ l, c:GRY });
  const PG = (w, h, a) => { const P = paQ(w, h, a); return { A:P[0], B:P[1], C:P[2], D:P[3] }; }, KIT = (w, dn, up) => { const P = kiQ(w, dn, up); return { A:P[0], B:P[1], C:P[2], D:P[3] }; };
  const SQ4 = ["AB", "BC", "DC", "AD"], dia = p => Object.assign({}, p, { M:lerp2(p.A, p.C, .5) });
  const FAM = {
    /* ---------- one step ---------- */
    tri:{ lv:1, nm:"Two angles of a triangle", par:{ a:[25, 100, "∠A"], b:[25, 100, "∠B"] }, ok:p => p.a + p.b <= 150 && p.a + p.b >= 50, make:() => pick([{ a:50, b:60 }, { a:70, b:45 }, { a:35, b:80 }, { a:64, b:58 }, { a:28, b:95 }]),
      build(p, m){ const x = 180 - p.a - p.b; return { F:{ p:triF(p.a, p.b), fill:["ABC"], seg:["AB", "BC", "CA"], an:{ BAC:giv(dg(p.a)), ABC:giv(dg(p.b)) } }, giv:`In △${m("ABC")}, ${Is("∠" + m("A"), dg(p.a))} and ${Is("∠" + m("B"), dg(p.b))}.`, x:{ an:"ACB" },
        links:[{ yes:"we know the other two, and x is what is left.", r:"tri", rp:{ t:m("ABC") }, st:`x = 180° − ${dg(p.a)} − ${dg(p.b)}`, v:x, hi:["BAC", "ABC"], vis:{ k:"line" }, w:[["iso", "No sides are marked as equal."], ["triExt", "x is inside the triangle, not outside."], ["quad", "This figure has three corners."]], vw:[[p.a + p.b, "That is the two angles that we know. x is what is left of 180°."], [180 - p.a, `Take away ${dg(p.b)} as well.`], [360 - p.a - p.b, "That uses 360°. A triangle has 180°."]] }],
        keep:{ to:{ a:p.a, b:p.b > 70 ? p.b - 25 : p.b + 25 }, q:`${An(m("A"))} stays the same, and ${An(m("B"))} gets ${p.b > 70 ? "smaller" : "bigger"}. What must happen to x?`, a:[p.b > 70 ? "It gets bigger, by the same amount" : "It gets smaller, by the same amount", "the three still add to 180°."], w:[["It stays the same", "Then the three wouldn’t add to 180° any more."], [p.b > 70 ? "It gets smaller too" : "It gets bigger too", "Then the total would change."]] } }; } },
    iso1:{ lv:1, nm:"Two equal sides", par:{ b:[25, 80, "∠A"] }, make:() => pick([{ b:65 }, { b:50 }, { b:72 }, { b:38 }]),
      build(p, m){ return { F:{ p:triF(p.b, p.b, 7), nm0:"CAB", fill:["ABC"], seg:["AB", "BC", "CA"], t:{ CA:1, BC:1 }, an:{ BAC:giv(dg(p.b)) } }, giv:`In △${m("ABC")}, ${Is(m("CA"), m("CB"))} and ${Is("∠" + m("A"), dg(p.b))}.`, x:{ an:"ABC" },
        links:[{ yes:"x is opposite one of the two equal sides.", r:"iso", rp:{ t:m("ABC") }, st:"", v:p.b, hi:["BAC"], vis:{ k:"fold", poly:"AMC", line:"MC", mid:"AB" }, w:[["equi", "Only two sides are marked as equal, not three."], ["tri", "We would need two angles first."], ["isoS", "That goes from equal angles to equal sides. Here we know the sides."]], vw:[[180 - 2 * p.b, `That is ${An(m("C"))}, the one at the top.`], [180 - p.b, "That is what the other two angles add to."], [90 - p.b, "Nothing here says 90°."]] }],
        keep:{ to:{ b:p.b > 55 ? p.b - 22 : p.b + 22 }, q:`Keep the marks, and pull ${nw(m("C"))} ${p.b > 55 ? "down" : "up"}. What must still be true?`, a:[Is("∠" + m("A"), "∠" + m("B")), `${nw(m("CA"))} and ${nw(m("CB"))} are still equal.`], w:[[Is("∠" + m("B"), dg(p.b)), "Its size can change. Only the match has to stay."], [Is(m("AB"), m("CA")), "Only two sides are marked as equal."]] } }; } },
    isoS:{ lv:1, nm:"Two equal angles", par:{ s:[4, 12, "AC", 1], b:[35, 75, "the equal angles"] }, ok:p => p.b !== 60, make:() => pick([{ s:7, b:62 }, { s:9, b:48 }, { s:6, b:70 }]),
      build(p, m){ const w = 2 * p.s * Math.cos(p.b * DEG); return { F:{ p:triF(p.b, p.b, 7), fill:["ABC"], seg:["AB", "BC", "CA"], an:{ BAC:{ c:TRC.eq, n:1 }, ABC:{ c:TRC.eq, n:1 } }, sl:{ CA:cm(p.s), AB:cm(Math.round(w * 10) / 10) } }, giv:`In △${m("ABC")}, ${Is("∠" + m("A"), "∠" + m("B"))}. ${Is(m("AC"), cm(p.s))} and ${Is(m("AB"), cm(Math.round(w * 10) / 10))}.`, x:{ sl:"BC", u:" cm" },
        links:[{ yes:"x is opposite one of the two equal angles.", r:"isoS", rp:{ t:m("ABC") }, st:"", v:p.s, hs:["CA"], vis:{ k:"fold", poly:"AMC", line:"MC", mid:"AB" }, w:[["iso", "That goes from equal sides to equal angles. Here we know the angles."], ["equi", "Only two angles are marked as equal, not three."], ["pS", "This figure is a triangle."]], vw:[[Math.round(w * 10) / 10, `That is ${nw(m("AB"))}, the side between the two equal angles.`], [2 * p.s, "The two sides match. Nothing is doubled."]] }],
        keep:{ to:{ s:p.s, b:p.b > 58 ? p.b - 18 : p.b + 14 }, q:"Keep the two angles equal, and change their size. What must still be true?", a:[Is(m("CA"), m("CB")), "the two angles still match, so it still folds in half."], w:[[Is(m("AB"), m("CB")), `${nw(m("AB"))} isn’t opposite one of the equal angles.`], [nw(`∠${m("A")} + ∠${m("B")} = ${dg(2 * p.b)}`), "They change together, so what they add to changes."]] } }; } },
    equi:{ lv:1, nm:"Three equal sides", par:{ s:[4, 12, "each side", 1] }, make:() => pick([{ s:6 }, { s:9 }]),
      build(p, m){ return { F:{ p:triF(60, 60, 5 + p.s * .25), fill:["ABC"], seg:["AB", "BC", "CA"], t:{ AB:1, BC:1, CA:1 }, an:{} }, giv:`△${m("ABC")} has three equal sides.`, x:{ an:"BAC" },
        links:[{ yes:"all three sides are marked as equal.", r:"equi", rp:{ t:m("ABC") }, st:"x = 180° ÷ 3", v:60, vis:{ k:"turn", poly:"ABC", d:120 }, w:[["iso", "That is true, but it only says that they match. It doesn’t say how big they are."], ["line", "x isn’t on a straight line with angles that we know."], ["triExt", "x is inside the triangle."]], vw:[[90, "Three of those would make 270°, not 180°."], [45, "Three of those would make only 135°."], [120, "That is the angle outside, beside x."]] }],
        keep:{ to:{ s:p.s > 8 ? p.s - 4 : p.s + 5 }, q:`Make every side ${p.s > 8 ? "shorter" : "longer"}, and keep them equal. What must still be true?`, a:["Each angle is 60°", "three equal angles that add to 180°."], w:[[p.s > 8 ? "The angles get smaller" : "The angles get bigger", "They would have to add to 180° still."], ["The angles are no longer equal", "All three sides still match."]] } }; } },
    ex1:{ lv:1, nm:"An exterior angle", par:{ a:[25, 90, "∠A"], c:[25, 90, "∠C"] }, ok:p => p.a + p.c <= 150 && p.a + p.c >= 55, make:() => pick([{ a:55, c:62 }, { a:40, c:85 }, { a:72, c:36 }]),
      build(p, m){ const P = triF(p.a, 180 - p.a - p.c); P.D = [P.B[0] + 3.4, P.B[1]]; return { F:{ p:P, fill:["ABC"], seg:["AB", "BC", "CA", "BD"], an:{ BAC:giv(dg(p.a)), ACB:giv(dg(p.c)) } }, giv:`${nw(m("AB"))} is extended to ${nw(m("D"))}. ${Is("∠" + m("A"), dg(p.a))} and ${Is("∠" + m("C"), dg(p.c))}.`, x:{ an:"CBD" },
        links:[{ yes:"x is outside, and we know the two far angles.", r:"triExt", rp:{ t:m("ABC") }, st:`x = ${dg(p.a)} + ${dg(p.c)}`, v:p.a + p.c, hi:["BAC", "ACB"], vis:{ k:"out" }, w:[["iso", "No sides are marked as equal."], ["vert", "x doesn’t have an angle opposite it at a crossing."], ["alt", "No lines are marked as parallel."]], vw:[[180 - p.a - p.c, `That is ${An(m("ABC"))}, inside the triangle.`], [180 - p.a, `${An(m("A"))} isn’t beside x.`], [360 - p.a - p.c, "The full turn isn’t needed here."]] }],
        keep:{ to:{ a:p.a, c:p.c > 60 ? p.c - 24 : p.c + 24 }, q:`Pull ${nw(m("C"))}, and keep ${An(m("A"))} the same. What must still be true?`, a:[nw(`x = ∠${m("A")} + ∠${m("C")}`), "the two far angles always fill it exactly."], w:[[nw(`x = ${dg(p.a + p.c)}`), "Its size changes when a far angle changes."], ["x is obtuse", "It is acute when the angle beside it is obtuse."]] } }; } },
    pA:{ lv:1, nm:"Opposite angles of a parallelogram", par:{ a:[40, 140, "∠A"] }, ok:p => Math.abs(p.a - 90) > 4, make:() => pick([{ a:110 }, { a:65 }, { a:122 }, { a:58 }]),
      build(p, m){ return { F:{ p:PG(6.6, 4.4, p.a), fill:["ABCD"], seg:SQ4, ar:{ AB:1, DC:1, AD:2, BC:2 }, an:{ BAD:giv(dg(p.a)) } }, giv:`${nw(m("ABCD"))} is a parallelogram. ${Is("∠" + m("A"), dg(p.a))}.`, x:{ an:"BCD" },
        links:[{ yes:"x is across from the angle that we know.", r:"pA", rp:{ q:m("ABCD") }, st:"", v:p.a, hi:["BAD"], vis:{ k:"turn", poly:"ABCD", d:180 }, w:[["coint", `That gives the angles beside ${An(m("A"))}. x is across from it.`], ["quad", "We would need three angles first."], ["kA", "It is a parallelogram, not a kite."]], vw:[[180 - p.a, `That is the size of ${An(m("B"))} and ${An(m("D"))}, the ones beside it.`], [360 - p.a, "That is the other three angles together."]] }],
        keep:{ to:{ a:180 - p.a }, q:"Lean it over the other way, and keep it a parallelogram. What must still be true?", a:[Is("∠" + m("A"), "∠" + m("C")), "turn it halfway round, and it still fits."], w:[[Is("∠" + m("A"), "∠" + m("B")), "Those two are beside each other. They add to 180°."], [Is("∠" + m("C"), dg(p.a)), "Its size can change. The match has to stay."]] } }; } },
    pC:{ lv:1, nm:"Angles beside each other, with parallel sides", par:{ a:[45, 135, "∠A"], t:[0, 1, "", 1] }, ok:p => Math.abs(p.a - 90) > 4, make:() => pick([{ a:112, t:0 }, { a:64, t:0 }, { a:70, t:1 }, { a:105, t:1 }]),
      build(p, m){ const P = PG(6.6, 4.4, p.a); if(p.t) P.C = lerp2(P.D, P.C, p.a > 90 ? 1.3 : .55); return { F:{ p:P, fill:["ABCD"], seg:SQ4, ar:p.t ? { AB:1, DC:1 } : { AB:1, DC:1, AD:2, BC:2 }, an:{ BAD:giv(dg(p.a)) } }, giv:p.t ? `${nw(m("ABCD"))} is a trapezium with ${nw(`${m("AB")} ∥ ${m("DC")}`)}. ${Is("∠" + m("A"), dg(p.a))}.` : `${nw(m("ABCD"))} is a parallelogram. ${Is("∠" + m("A"), dg(p.a))}.`, x:{ an:"ADC" },
        links:[{ yes:`they are between the parallel lines, on the same side of ${nw(m("AD"))}.`, r:"coint", rp:{ par:`${m("AB")} ∥ ${m("DC")}` }, st:`x = 180° − ${dg(p.a)}`, v:180 - p.a, hi:["BAD"], hs:["AB", "DC"], vis:{ k:"coint" }, w:[[p.t ? "quad" : "pA", p.t ? "We would need three angles first." : `x is beside ${An(m("A"))}, not across from it.`], ["alt", `Both angles are on the same side of ${nw(m("AD"))}, so they aren’t alternate.`], ["line", "The two angles are at different corners."]], vw:[[p.a, `They would match if they were alternate. These are on the same side of ${nw(m("AD"))}.`], [360 - p.a, "Co‑interior angles add to 180°, not 360°."]] }],
        keep:{ to:{ a:p.a > 90 ? p.a - 45 : p.a + 45, t:p.t }, q:`Lean ${nw(m("AD"))} the other way, and keep ${nw(`${m("AB")} ∥ ${m("DC")}`)}. What must still be true?`, a:[nw(`∠${m("A")} + ∠${m("D")} = 180°`), "they are co‑interior angles on parallel lines."], w:[[nw(`∠${m("A")} + ∠${m("C")} = 180°`), "Those two are across from each other."], [Is("∠" + m("A"), "∠" + m("D")), "Only when both of them are 90°."]] } }; } },
    pS:{ lv:1, nm:"Opposite sides of a parallelogram", par:{ s:[5, 12, "AB", 1], a:[50, 130, "how it leans"] }, make:() => pick([{ s:8, a:68 }, { s:11, a:115 }, { s:9, a:60 }]),
      build(p, m){ const b = Math.round(p.s * .62); return { F:{ p:PG(6.8, 6.8 * b / p.s, p.a), fill:["ABCD"], seg:SQ4, ar:{ AB:1, DC:1, AD:2, BC:2 }, an:{}, sl:{ AB:cm(p.s), BC:cm(b) } }, giv:`${nw(m("ABCD"))} is a parallelogram. ${Is(m("AB"), cm(p.s))} and ${Is(m("BC"), cm(b))}.`, x:{ sl:"DC", u:" cm" },
        links:[{ yes:"x is across from the side that we know.", r:"pS", rp:{ q:m("ABCD") }, st:"", v:p.s, hs:["AB"], vis:{ k:"turn", poly:"ABCD", d:180 }, w:[["rS", "Nothing says that all four sides are equal."], ["pD", "x is a side, not half of a diagonal."], ["isoS", "This figure isn’t a triangle."]], vw:[[b, `That is ${nw(m("BC"))}, the side beside it.`], [p.s + b, "That is two sides together."]] }],
        keep:{ to:{ s:p.s, a:p.a > 90 ? p.a - 45 : p.a + 45 }, q:"Lean it over, and keep all the lengths the same. What must still be true?", a:[Is(m("AB"), m("DC")), "turn it halfway round, and it still fits."], w:[[Is(m("AB"), m("BC")), "Those two are beside each other. They can be different."], ["The angles stay the same", "They change as it leans."]] } }; } },
    pD:{ lv:1, nm:"Diagonals of a parallelogram", par:{ s:[3, 9, "half of AC", 1], a:[50, 130, "how it leans"] }, ok:p => Math.abs(p.a - 90) > 4, make:() => pick([{ s:5, a:70 }, { s:7, a:112 }, { s:4, a:62 }]),
      build(p, m){ const P = dia(PG(6.8, 4.6, p.a)), k = p.s / dist(P.A, P.M), b = Math.round(dist(P.B, P.M) * k * 10) / 10; return { F:{ p:P, fill:["ABCD"], seg:SQ4.concat([["AC", { c:COL.start, w:.85, z:1 }], ["BD", { c:COL.start, w:.85, z:1 }]]), ar:{ AB:1, DC:1, AD:2, BC:2 }, an:{}, sl:{ AM:cm(p.s), BM:cm(b) } }, giv:`${nw(m("ABCD"))} is a parallelogram. Its diagonals cross at ${nw(m("M"))}. ${Is(m("AM"), cm(p.s))} and ${Is(m("BM"), cm(b))}.`, x:{ sl:"MC", u:" cm" },
        links:[{ yes:`${nw(m("AM"))} and x are the two halves of ${nw(m("AC"))}.`, r:"pD", rp:{ q:m("ABCD") }, st:"", v:p.s, hs:["AM"], vis:{ k:"turn", poly:"ABCD", d:180 }, w:[["reD", "Nothing says that it is a rectangle."], ["pS", "x is half of a diagonal, not a side."], ["rS", "Nothing says that it is a rhombus."]], vw:[[b, `That is half of the other diagonal, ${nw(m("BD"))}.`], [2 * p.s, `That is all of ${nw(m("AC"))}.`]] }],
        keep:{ to:{ s:p.s, a:180 - p.a }, q:"Lean it over the other way, and keep it a parallelogram. What must still be true?", a:[`${nw(m("M"))} is halfway along both diagonals`, "turn it halfway round, and the crossing stays where it is."], w:[["The two diagonals are equal", "Only when it has right angles."], ["The diagonals cross at 90°", "Only when all four sides are equal."]] } }; } },
    reD:{ lv:1, nm:"Diagonals of a rectangle", par:{ s:[6, 16, "AC", 1], h:[3, 6, "how tall", .5] }, make:() => pick([{ s:10, h:4 }, { s:13, h:3.5 }, { s:9, h:5 }]),
      build(p, m){ const P = PG(7, p.h, 90); return { F:{ p:P, fill:["ABCD"], seg:SQ4.concat([["AC", { c:COL.start, w:.85, z:1 }], ["BD", { c:COL.start, w:.85, z:1 }]]), an:{ DAB:{ box:1 }, ABC:{ box:1 }, BCD:{ box:1 }, CDA:{ box:1 } }, sl:{ AC:[cm(p.s), COL.start, 1, .24] } }, giv:`${nw(m("ABCD"))} is a rectangle. ${Is(m("AC"), cm(p.s))}.`, x:{ sl:"BD", at:.24, u:" cm" },
        links:[{ yes:"x is one diagonal, and we know the other one.", r:"reD", rp:{ q:m("ABCD") }, st:"", v:p.s, vis:{ k:"fold", poly:"APQD", line:"PQ", mid2:1 }, w:[["pD", "That cuts each diagonal in half. It doesn’t compare the two."], ["pS", "x is a diagonal, not a side."], ["rP", "Nothing says that all four sides are equal."]], vw:[[p.s / 2, "That is half of it."], [2 * p.s, "That is both diagonals together."]] }],
        keep:{ to:{ s:p.s, h:p.h > 4.4 ? 3 : 6 }, q:`Make it ${p.h > 4.4 ? "shorter" : "taller"}, and keep it a rectangle. What must still be true?`, a:[Is(m("AC"), m("BD")), "fold it down the middle, and one lands on the other."], w:[["The diagonals cross at 90°", "Only when it is a square."], [Is(m("AB"), m("BC")), "Only when it is a square."]] } }; } },
    rS:{ lv:1, nm:"Sides of a rhombus", par:{ s:[4, 12, "AB", 1], a:[45, 135, "how it leans"] }, ok:p => Math.abs(p.a - 90) > 4, make:() => pick([{ s:6, a:65 }, { s:9, a:118 }]),
      build(p, m){ return { F:{ p:PG(5.4, 5.4, p.a), fill:["ABCD"], seg:SQ4, t:{ AB:1, BC:1, DC:1, AD:1 }, an:{}, sl:{ AB:cm(p.s) } }, giv:`${nw(m("ABCD"))} is a rhombus. ${Is(m("AB"), cm(p.s))}.`, x:{ sl:"BC", u:" cm" },
        links:[{ yes:"x is one of its four sides, and we know another one.", r:"rS", rp:{ q:m("ABCD") }, st:"", v:p.s, hs:["AB"], vis:{ k:"fold", poly:"ABD", line:"BD" }, w:[["pS", `x is beside ${nw(m("AB"))}, not opposite it.`], ["rP", "x is a side, not a diagonal."], ["reD", "Nothing says that it is a rectangle."]], vw:[[2 * p.s, "The sides match. Nothing is doubled."], [4 * p.s, "That is all the way round."]] }],
        keep:{ to:{ s:p.s, a:180 - p.a }, q:"Lean it over the other way, and keep it a rhombus. What must still be true?", a:["All four sides are equal", "that is what makes it a rhombus."], w:[["All four angles are equal", "Only when it is a square."], ["The two diagonals are equal", "Only when it is a square."]] } }; } },
    rP:{ lv:1, nm:"Where the diagonals of a rhombus cross", par:{ a:[45, 135, "how it leans"] }, ok:p => Math.abs(p.a - 90) > 4, make:() => pick([{ a:62 }, { a:112 }, { a:74 }]),
      build(p, m){ const P = dia(PG(5.4, 5.4, p.a)); return { F:{ p:P, fill:["ABCD"], seg:SQ4.concat([["AC", { c:COL.start, w:.85, z:1 }], ["BD", { c:COL.start, w:.85, z:1 }]]), t:{ AB:1, BC:1, DC:1, AD:1 }, an:{} }, giv:`${nw(m("ABCD"))} is a rhombus. Its diagonals cross at ${nw(m("M"))}.`, x:{ an:"BMC" },
        links:[{ yes:"x is where the two diagonals cross.", r:"rP", rp:{ q:m("ABCD") }, st:"", v:90, vis:{ k:"fold", poly:"ABC", line:"AC" }, w:[["pD", "That is about lengths. x is an angle."], ["equi", `Nothing says that ${nw(m("BC"))} is equal to a diagonal.`], ["rS", "That is about the sides. x is at the crossing."]], vw:[[60, "Fold it along a diagonal: the two angles at the crossing match, and make a straight line."], [180, "That is a straight line: two of them together."], [45, "The two angles beside each other make 180°, and they match."]] }],
        keep:{ to:{ a:180 - p.a }, q:"Lean it over the other way, and keep it a rhombus. What must still be true?", a:["The diagonals cross at 90°", "it still folds along both of them."], w:[["The diagonals are equal", "Only when it is a square."], [`${An(m("A"))} is acute`, "It can be acute or obtuse."]] } }; } },
    kA:{ lv:1, nm:"Equal angles of a kite", par:{ b:[95, 130, "∠B"], a:[40, 80, "∠A"] }, ok:p => p.a + p.b < 176 && p.a / 2 + p.b < 166, make:() => pick([{ b:110, a:60 }, { b:118, a:48 }, { b:102, a:70 }]),
      build(p, m){ const w = 2.8, dn = w / Math.tan(p.a / 2 * DEG), t = p.b - (90 - p.a / 2), P = KIT(w, dn, w * Math.tan(t * DEG)); return { F:{ p:P, fill:["ABCD"], seg:SQ4, t:{ AB:1, AD:1, BC:2, DC:2 }, an:{ ABC:giv(dg(p.b)) } }, giv:`${nw(m("ABCD"))} is a kite. ${Is("∠" + m("B"), dg(p.b))}.`, x:{ an:"ADC" },
        links:[{ yes:`${nw(m("B"))} and ${nw(m("D"))} are the two corners where a short side meets a long one.`, r:"kA", rp:{ q:m("ABCD") }, st:"", v:p.b, hi:["ABC"], vis:{ k:"fold", poly:"ABC", line:"AC" }, w:[["pA", "Its opposite sides aren’t parallel."], ["quad", "We would need three angles first."], ["coint", "No sides are marked as parallel."]], vw:[[180 - p.b, "Nothing says that they add to 180°."], [360 - 2 * p.b, `That is ${An(m("A"))} and ${An(m("C"))} together.`]] }],
        keep:{ to:{ b:p.b, a:p.a > 60 ? p.a - 18 : p.a + 14 }, q:"Pull it, and keep it a kite. What must still be true?", a:[Is("∠" + m("B"), "∠" + m("D")), `fold it along ${nw(m("AC"))}, and one lands on the other.`], w:[[Is("∠" + m("A"), "∠" + m("C")), "Only when all four sides are equal."], ["Its opposite sides are equal", "The equal sides are next to each other."]] } }; } },
    quad:{ lv:1, nm:"Three angles of a quadrilateral", par:{ a:[60, 115, "∠A"], b:[60, 115, "∠B"], d:[60, 115, "∠D"] }, ok:p => { const c = 360 - p.a - p.b - p.d; return c >= 45 && c <= 150 && (() => { const P = quadF(p.a, p.b, p.d, 6.6, 4.6); return P.C && shapeQ([P.A, P.B, P.C, P.D]).k === "c" && Math.min(dist(P.B, P.C), dist(P.C, P.D)) > 1.6; })(); }, make:() => pick([{ a:75, b:82, d:98 }, { a:95, b:70, d:80 }, { a:88, b:64, d:105 }]),
      build(p, m){ const x = 360 - p.a - p.b - p.d; return { F:{ p:quadF(p.a, p.b, p.d, 6.6, 4.6), fill:["ABCD"], seg:SQ4, an:{ BAD:giv(dg(p.a)), ABC:giv(dg(p.b)), ADC:giv(dg(p.d)) } }, giv:`In quadrilateral ${nw(m("ABCD"))}, ${Is("∠" + m("A"), dg(p.a))}, ${Is("∠" + m("B"), dg(p.b))} and ${Is("∠" + m("D"), dg(p.d))}.`, x:{ an:"BCD" },
        links:[{ yes:"we know the other three, and x is what is left.", r:"quad", rp:{ q:m("ABCD") }, st:`x = 360° − ${dg(p.a)} − ${dg(p.b)} − ${dg(p.d)}`, v:x, hi:["BAD", "ABC", "ADC"], vis:{ k:"diag", s:"AC" }, w:[["pA", "No sides are marked as parallel."], ["tri", "This figure has four corners."], ["kA", "No sides are marked as equal."]], vw:[[p.a + p.b + p.d, "That is the three angles that we know. x is what is left of 360°."], [p.b, `It isn’t a parallelogram, so nothing says that x matches ${An(m("B"))}.`], [360 - p.a - p.b, `Take away ${dg(p.d)} as well.`]] }],
        keep:{ to:{ a:p.a, b:p.b, d:p.d > 90 ? p.d - 14 : p.d + 14 }, q:`${An(m("D"))} gets ${p.d > 90 ? "smaller" : "bigger"}. The angles at ${nw(m("A"))} and ${nw(m("B"))} stay the same. What must happen to x?`, a:[p.d > 90 ? "It gets bigger, by the same amount" : "It gets smaller, by the same amount", "the four still add to 360°."], w:[["It stays the same", "Then the four wouldn’t add to 360° any more."], ["We can’t say", "The other three decide it."]] } }; } },
    /* ---------- two or three steps ---------- */
    apex:{ lv:2, nm:"Isosceles: from the top angle", par:{ a:[20, 130, "∠C"] }, ok:p => p.a % 2 === 0, make:() => pick([{ a:40 }, { a:76 }, { a:104 }, { a:52 }]),
      build(p, m){ const b = (180 - p.a) / 2; return { F:{ p:triF(b, b, 7), fill:["ABC"], seg:["AB", "BC", "CA"], t:{ CA:1, BC:1 }, an:{ ACB:giv(dg(p.a)) } }, giv:`In △${m("ABC")}, ${Is(m("CA"), m("CB"))} and ${Is("∠" + m("C"), dg(p.a))}.`, x:{ an:"ABC" },
        links:[{ r:"iso", rp:{ t:m("ABC") }, ask:`Which fact tells us about ${An(m("A"))}?`, st:nw(`∠${m("A")} = x`), put:{ BAC:{ l:"x", c:FC.x } }, vis:{ k:"fold", poly:"AMC", line:"MC", mid:"AB" }, w:[["equi", "Only two sides are marked as equal."], ["isoS", "We know about the sides already, not about the angles."], ["triExt", "No side is extended here."]] },
          { r:"tri", rp:{ t:m("ABC") }, ask:"Which fact finds x now?", st:`x = (180° − ${dg(p.a)}) ÷ 2`, v:b, hi:["ACB"], vis:{ k:"line" }, w:[["quad", "This figure has three corners."], ["iso", "We have used that. It only says that the two match."], ["line", "x isn’t on a straight line with an angle that we know."]], vw:[[180 - p.a, "That is the two equal angles together."], [p.a, `${An(m("C"))} isn’t opposite one of the equal sides.`], [180 - 2 * p.a, `Take ${An(m("C"))} away once, then halve what is left.`]] }],
        keep:{ to:{ a:p.a > 70 ? p.a - 30 : p.a + 36 }, q:`Keep the marks, and pull ${nw(m("C"))} ${p.a > 70 ? "up" : "down"}. What must still be true?`, a:[`The two angles at ${nw(m("AB"))} are equal, and acute`, "two equal angles can’t both be 90° or more."], w:[[`${An(m("C"))} is acute`, "Pull it down far enough, and it is obtuse."], [nw(`x = ${dg(b)}`), "Its size changes."]] } }; } },
    base:{ lv:2, nm:"Isosceles: from a base angle", par:{ b:[25, 80, "∠A"] }, make:() => pick([{ b:65 }, { b:38 }, { b:72 }]),
      build(p, m){ const x = 180 - 2 * p.b; return { F:{ p:triF(p.b, p.b, 7), fill:["ABC"], seg:["AB", "BC", "CA"], t:{ CA:1, BC:1 }, an:{ BAC:giv(dg(p.b)) } }, giv:`In △${m("ABC")}, ${Is(m("CA"), m("CB"))} and ${Is("∠" + m("A"), dg(p.b))}.`, x:{ an:"ACB" },
        links:[{ r:"iso", rp:{ t:m("ABC") }, ask:`Which fact gives ${An(m("B"))}?`, st:nw(`∠${m("B")} = ${dg(p.b)}`), put:{ ABC:{ l:dg(p.b), c:COL.tealD } }, hi:["BAC"], vis:{ k:"fold", poly:"AMC", line:"MC", mid:"AB" }, w:[["equi", "Only two sides are marked as equal."], ["tri", "We would need two angles first."], ["isoS", "That goes from equal angles to equal sides."]] },
          { r:"tri", rp:{ t:m("ABC") }, ask:"Which fact finds x now?", st:`x = 180° − ${dg(p.b)} − ${dg(p.b)}`, v:x, hi:["BAC", "ABC"], vis:{ k:"line" }, w:[["quad", "This figure has three corners."], ["triExt", "x is inside the triangle."], ["iso", `x isn’t opposite one of the equal sides. It is between them.`]], vw:[[p.b, "x is between the two equal sides, so it isn’t one of the equal angles."], [180 - p.b, `Take away ${An(m("B"))} as well.`], [2 * p.b, "That is the two equal angles together."]] }],
        keep:{ to:{ b:p.b > 50 ? p.b - 20 : p.b + 24 }, q:"Keep the marks, and change x. What must still be true?", a:[Is("∠" + m("A"), "∠" + m("B")), "the two sides still match."], w:[[nw(`x = ∠${m("A")}`), "Only if all three sides are equal."], [nw(`x = ${dg(x)}`), "Its size changes."]] } }; } },
    isoX:{ lv:2, nm:"Isosceles, with an angle outside", par:{ e:[95, 160, "the angle outside"] }, make:() => pick([{ e:115 }, { e:128 }, { e:142 }]),
      build(p, m){ const b = 180 - p.e, x = 180 - 2 * b, P = triF(b, b, 6.4); P.D = [P.B[0] + 3.2, P.B[1]]; return { F:{ p:P, fill:["ABC"], seg:["AB", "BC", "CA", "BD"], t:{ CA:1, BC:1 }, an:{ CBD:giv(dg(p.e)) } }, giv:`${Is(m("CA"), m("CB"))}, and ${nw(m("AB"))} is extended to ${nw(m("D"))}. ${Is("∠" + m("CBD"), dg(p.e))}.`, x:{ an:"ACB" },
        links:[{ r:"line", ask:`Which fact gives ${An(m("ABC"))}?`, st:nw(`∠${m("ABC")} = 180° − ${dg(p.e)} = ${dg(b)}`), put:{ ABC:{ l:dg(b), c:COL.tealD } }, hi:["CBD"], hs:["AB", "BD"], w:[["vert", `${An(m("ABC"))} is beside the angle that we know, not opposite it.`], ["triExt", "That gives the two far angles together, not the one beside it."], ["alt", "No lines are marked as parallel."]] },
          { r:"iso", rp:{ t:m("ABC") }, ask:`Which fact gives ${An(m("A"))}?`, st:nw(`∠${m("A")} = ${dg(b)}`), put:{ BAC:{ l:dg(b), c:COL.tealD } }, hi:["ABC"], vis:{ k:"fold", poly:"AMC", line:"MC", mid:"AB" }, w:[["equi", "Only two sides are marked as equal."], ["line", `${An(m("A"))} isn’t on a straight line with an angle that we know.`], ["isoS", "That goes from equal angles to equal sides."]] },
          { r:"tri", rp:{ t:m("ABC") }, ask:"Which fact finds x now?", st:`x = 180° − ${dg(b)} − ${dg(b)}`, v:x, hi:["BAC", "ABC"], vis:{ k:"line" }, w:[["quad", "The triangle has three corners."], ["point", "x is inside the triangle, not all the way round a point."], ["iso", "x is between the equal sides. It isn’t opposite one of them."]], vw:[[b, "x is between the two equal sides, so it isn’t one of the equal angles."], [180 - b, "Take away both of the equal angles."], [p.e, `${An(m("CBD"))} is ${An(m("A"))} and x together.`]] }],
        keep:{ to:{ e:p.e > 125 ? p.e - 25 : p.e + 28 }, q:"Keep the marks, and pull the figure. What must still be true?", a:[nw(`∠${m("CBD")} = ∠${m("A")} + x`), "an exterior angle equals the two far angles."], w:[[nw(`∠${m("CBD")} = 2 × ∠${m("A")}`), "Only when x is the same size as the equal angles."], ["x is acute", "It is obtuse when the equal angles are small."]] } }; } },
    twoI:{ lv:2, nm:"Two isosceles triangles", par:{ b:[40, 80, "∠A"] }, ok:p => p.b % 2 === 0, make:() => pick([{ b:70 }, { b:64 }, { b:52 }]),
      build(p, m){ const P = triF(p.b, p.b, 5), s = dist(P.B, P.C); P.D = [P.B[0] + s, P.B[1]]; return { F:{ p:P, fill:["ABC", ["BDC", "#fff7ed"]], seg:["AB", "BC", "CA", "BD", "CD"], t:{ CA:1, BC:1, BD:1 }, an:{ BAC:giv(dg(p.b)) } }, giv:`${nw(m("ABD"))} is a straight line. ${nw(`${m("CA")} = ${m("CB")} = ${m("BD")}`)} and ${Is("∠" + m("A"), dg(p.b))}.`, x:{ an:"BDC" },
        links:[{ r:"iso", rp:{ t:m("ABC") }, ask:`Which fact gives ${An(m("ABC"))}?`, st:nw(`∠${m("ABC")} = ${dg(p.b)}`), put:{ ABC:{ l:dg(p.b), c:COL.tealD } }, hi:["BAC"], vis:{ k:"fold", poly:"AMC", line:"MC", mid:"AB" }, w:[["line", `We don’t know ${An(m("CBD"))} yet.`], ["equi", "Nothing says that the third side is equal too."], ["tri", "We would need two angles first."]] },
          { r:"iso", rp:{ t:m("BDC") }, ask:`Now look at △${m("BDC")}. Which fact tells us about ${An(m("BCD"))}?`, st:nw(`∠${m("BCD")} = x`), put:{ BCD:{ l:"x", c:FC.x } }, vis:{ k:"fold", poly:"CNB", line:"NB", midN:"CD" }, w:[["equi", "Only two sides of this triangle are equal."], ["alt", "No lines are marked as parallel."], ["triExt", "That gives both of them together. First we need to know that they match."]] },
          { r:"triExt", rp:{ t:m("BDC") }, ask:"Which fact finds x now?", st:`x + x = ${dg(p.b)}, so x = ${dg(p.b)} ÷ 2`, v:p.b / 2, hi:["ABC"], w:[["iso", "We have used that. It only says that the two match."], ["pA", "No sides are marked as parallel."], ["vert", `x isn’t opposite ${An(m("ABC"))} at a crossing.`]], vw:[[p.b, `That is both far angles of △${m("BDC")} together.`], [180 - p.b, `That is ${An(m("CBD"))}.`], [180 - 2 * p.b, `That is ${An(m("ACB"))}.`]] }],
        keep:{ to:{ b:p.b > 60 ? p.b - 16 : p.b + 18 }, q:"Keep the marks, and pull the figure. What must still be true?", a:[nw(`x is half of ∠${m("A")}`), "the same two facts work, whatever the size."], w:[[nw(`x = ${dg(p.b / 2)}`), "Its size changes."], [nw(`∠${m("ACD")} = 90°`), "It changes as you pull."]] } }; } },
    pTri:{ lv:2, nm:"A parallelogram and its diagonal", par:{ b:[95, 130, "∠B"], c:[20, 45, "∠BAC"] }, ok:p => p.b + p.c <= 160, make:() => pick([{ b:110, c:30 }, { b:102, c:40 }, { b:120, c:24 }]),
      build(p, m){ const y = 180 - p.b - p.c, k = 6.4, bc = k * Math.sin(p.c * DEG) / Math.sin(y * DEG), P = PG(k, bc, 180 - p.b); return { F:{ p:P, fill:["ABCD"], seg:SQ4.concat([["AC", { c:COL.start, w:.85, z:1 }]]), ar:{ AB:1, DC:1, AD:2, BC:2 }, an:{ ABC:giv(dg(p.b)), BAC:giv(dg(p.c)) } }, giv:`${nw(m("ABCD"))} is a parallelogram. ${Is("∠" + m("B"), dg(p.b))} and ${Is("∠" + m("BAC"), dg(p.c))}.`, x:{ an:"CAD" },
        links:[{ r:"tri", rp:{ t:m("ABC") }, ask:`Which fact gives ${An(m("ACB"))}?`, st:nw(`∠${m("ACB")} = 180° − ${dg(p.b)} − ${dg(p.c)} = ${dg(y)}`), put:{ ACB:{ l:dg(y), c:COL.tealD } }, hi:["ABC", "BAC"], w:[["iso", "Nothing says that the two sides are equal."], ["pA", `That gives ${An(m("D"))}. ${An(m("ACB"))} is only part of a corner.`], ["alt", `That would give ${An(m("ACD"))}, the other part of the corner.`]] },
          { r:"alt", rp:{ par:`${m("AD")} ∥ ${m("BC")}` }, ask:"Which fact finds x now?", st:nw(`x = ∠${m("ACB")}`), v:y, hi:["ACB"], hs:["AD", "BC"], vis:{ k:"mv", an:"ACB", h:"AC" }, w:[["corr", `The two angles are on opposite sides of ${nw(m("AC"))}, so they aren’t corresponding.`], ["coint", `They are on opposite sides of ${nw(m("AC"))}, so they aren’t co‑interior.`], ["rB", "Nothing says that it is a rhombus."]], vw:[[p.c, `That is ${An(m("BAC"))}. The diagonal doesn’t have to cut the corner in half.`], [180 - p.b, `That is all of ${An(m("DAB"))}: ${dg(p.c)} and x together.`], [p.b, `That is ${An(m("B"))}.`]] }],
        keep:{ to:{ b:p.b, c:p.c > 30 ? p.c - 14 : p.c + 14 }, q:`Make it longer or shorter, and keep it a parallelogram. What must still be true?`, a:[nw(`x = ∠${m("ACB")}`), "they are alternate angles on parallel lines."], w:[[nw(`x = ∠${m("BAC")}`), "Only when all four sides are equal."], [nw(`x = ${dg(y)}`), "Its size changes."]] } }; } },
    rhB:{ lv:2, nm:"A rhombus and its diagonal", par:{ a:[40, 130, "∠A"] }, ok:p => p.a % 2 === 0, make:() => pick([{ a:70 }, { a:56 }, { a:112 }]),
      build(p, m){ const x = (180 - p.a) / 2; return { F:{ p:PG(5.4, 5.4, p.a), fill:["ABCD"], seg:SQ4.concat([["BD", { c:COL.start, w:.85, z:1 }]]), an:{ BAD:giv(dg(p.a)) }, t:{} }, giv:`${nw(m("ABCD"))} is a rhombus. ${Is("∠" + m("A"), dg(p.a))}.`, x:{ an:"ABD" },
        links:[{ r:"rS", rp:{ q:m("ABCD") }, ask:`Look at △${m("ABD")}. Which fact says that ${Is(m("AB"), m("AD"))}?`, st:Is(m("AB"), m("AD")), tk:{ AB:1, AD:1 }, vis:{ k:"fold", poly:"ABC", line:"AC", ln:1 }, w:[["pS", `Those two sides are beside each other, not opposite.`], ["rP", "That is about the diagonals."], ["isoS", "We don’t know that two angles are equal yet."]] },
          { r:"iso", rp:{ t:m("ABD") }, ask:`Which fact tells us about ${An(m("ADB"))}?`, st:nw(`∠${m("ADB")} = x`), put:{ ADB:{ l:"x", c:FC.x } }, w:[["equi", `Nothing says that ${nw(m("BD"))} is equal to the sides.`], ["alt", `${An(m("ADB"))} and x are in the same triangle.`], ["pA", "They are parts of two corners, not whole corners."]] },
          { r:"tri", rp:{ t:m("ABD") }, ask:"Which fact finds x now?", st:`x = (180° − ${dg(p.a)}) ÷ 2`, v:x, hi:["BAD"], w:[["quad", `x is in △${m("ABD")}, which has three corners.`], ["iso", "We have used that. It only says that the two match."], ["triExt", "No side is extended here."]], vw:[[180 - p.a, `That is all of ${An(m("ABC"))}, or the two x’s together.`], [p.a, `${An(m("A"))} is between the equal sides.`], [p.a / 2, `The diagonal ${nw(m("BD"))} doesn’t cut ${An(m("A"))}.`]] }],
        keep:{ to:{ a:p.a > 80 ? p.a - 44 : p.a + 40 }, q:"Pull it, and keep it a rhombus. What must still be true?", a:[nw(`∠${m("ABD")} = ∠${m("ADB")}`), "the triangle is always isosceles."], w:[[nw(`∠${m("ABD")} = ∠${m("A")}`), "Only when the diagonal is as long as the sides."], [`${An(m("A"))} is acute`, "It can be obtuse."]] } }; } },
    rhX:{ lv:2, nm:"The diagonals of a rhombus", par:{ a:[20, 70, "∠MAB"] }, ok:p => p.a !== 45, make:() => pick([{ a:35 }, { a:28 }, { a:54 }]),
      build(p, m){ const P = dia(PG(5.4, 5.4, 2 * p.a)); return { F:{ p:P, fill:["ABCD"], seg:SQ4.concat([["AC", { c:COL.start, w:.85, z:1 }], ["BD", { c:COL.start, w:.85, z:1 }]]), t:{ AB:1, BC:1, DC:1, AD:1 }, an:{ MAB:giv(dg(p.a)) } }, giv:`${nw(m("ABCD"))} is a rhombus. Its diagonals cross at ${nw(m("M"))}, and ${Is("∠" + m("MAB"), dg(p.a))}.`, x:{ an:"ABM" },
        links:[{ r:"rP", rp:{ q:m("ABCD") }, ask:`Which fact gives ${An(m("AMB"))}?`, st:nw(`∠${m("AMB")} = 90°`), put:{ AMB:{ box:1 } }, vis:{ k:"fold", poly:"ABC", line:"AC" }, w:[["tri", "We would need two angles first."], ["pD", "That is about lengths, not angles."], ["vert", `We don’t know the angle opposite it either.`]] },
          { r:"tri", rp:{ t:m("ABM") }, ask:"Which fact finds x now?", st:`x = 180° − 90° − ${dg(p.a)}`, v:90 - p.a, hi:["MAB"], w:[["iso", `Nothing says that ${nw(m("AM"))} and ${nw(m("BM"))} are equal.`], ["quad", `x is in △${m("ABM")}, which has three corners.`], ["rS", "That is about the sides."]], vw:[[p.a, "The two match only when it is a square."], [180 - p.a, "Take away the 90° as well."], [2 * p.a, `That is all of ${An(m("DAB"))}.`]] }],
        keep:{ to:{ a:p.a > 45 ? p.a - 24 : p.a + 24 }, q:"Pull it, and keep it a rhombus. What must still be true?", a:[nw(`∠${m("MAB")} + x = 90°`), "the third angle of the small triangle is always 90°."], w:[[nw(`x = ∠${m("MAB")}`), "Only when it is a square."], [Is(m("AC"), m("BD")), "Only when it is a square."]] } }; } },
    reX:{ lv:2, nm:"The diagonals of a rectangle", par:{ a:[20, 65, "∠MAB"] }, ok:p => p.a !== 45, make:() => pick([{ a:35 }, { a:28 }, { a:58 }]),
      build(p, m){ const w = 7.4 * Math.cos(p.a * DEG), P = dia(PG(w, 7.4 * Math.sin(p.a * DEG), 90)); return { F:{ p:P, fill:["ABCD"], seg:SQ4.concat([["AC", { c:COL.start, w:.85, z:1 }], ["BD", { c:COL.start, w:.85, z:1 }]]), t:{}, an:{ MAB:giv(dg(p.a)), BCD:{ box:1 }, CDA:{ box:1 } } }, giv:`${nw(m("ABCD"))} is a rectangle. Its diagonals cross at ${nw(m("M"))}, and ${Is("∠" + m("MAB"), dg(p.a))}.`, x:{ an:"AMB" },
        links:[{ r:"reD", rp:{ q:m("ABCD") }, ask:`Which fact says that ${Is(m("MA"), m("MB"))}?`, st:Is(m("MA"), m("MB")), tk:{ AM:1, BM:1 }, vis:{ k:"fold", poly:"APQD", line:"PQ", mid2:1 }, w:[["pS", "Those are halves of the diagonals, not sides."], ["rS", "Nothing says that all four sides are equal."], ["isoS", "We don’t know that two angles are equal yet."]] },
          { r:"iso", rp:{ t:m("ABM") }, ask:`Which fact gives ${An(m("MBA"))}?`, st:nw(`∠${m("MBA")} = ${dg(p.a)}`), put:{ ABM:{ l:dg(p.a), c:COL.tealD } }, hi:["MAB"], w:[["alt", `Those two angles are in the same triangle.`], ["equi", `Nothing says that ${nw(m("AB"))} is equal to them.`], ["rB", "Nothing says that it is a rhombus."]] },
          { r:"tri", rp:{ t:m("ABM") }, ask:"Which fact finds x now?", st:`x = 180° − ${dg(p.a)} − ${dg(p.a)}`, v:180 - 2 * p.a, hi:["MAB", "ABM"], w:[["rP", "Nothing says that it is a rhombus."], ["line", "We don’t know the angle beside x."], ["quad", `x is in △${m("ABM")}, which has three corners.`]], vw:[[90, "The diagonals of a rectangle don’t have to cross at 90°."], [180 - p.a, "Take away both of the equal angles."], [2 * p.a, "That is the angle beside x."]] }],
        keep:{ to:{ a:p.a > 42 ? p.a - 24 : p.a + 26 }, q:"Pull it, and keep it a rectangle. What must still be true?", a:[Is(m("MA"), m("MB")), "the diagonals are always equal, and cut in half."], w:[["x is obtuse", `It is acute when ${An(m("MAB"))} is more than 45°.`], ["x = 90°", "Only when it is a square."]] } }; } },
    kiX:{ lv:2, nm:"Angles of a kite", par:{ b:[95, 130, "∠B"], a:[40, 80, "∠A"] }, ok:p => p.a + p.b < 176 && p.a / 2 + p.b < 160, make:() => pick([{ b:110, a:60 }, { b:118, a:48 }, { b:102, a:66 }]),
      build(p, m){ const w = 2.8, P = KIT(w, w / Math.tan(p.a / 2 * DEG), w * Math.tan((p.b - 90 + p.a / 2) * DEG)), x = 360 - p.a - 2 * p.b; return { F:{ p:P, fill:["ABCD"], seg:SQ4, t:{ AB:1, AD:1, BC:2, DC:2 }, an:{ ABC:giv(dg(p.b)), BAD:giv(dg(p.a)) } }, giv:`${nw(m("ABCD"))} is a kite. ${Is("∠" + m("A"), dg(p.a))} and ${Is("∠" + m("B"), dg(p.b))}.`, x:{ an:"BCD" },
        links:[{ r:"kA", rp:{ q:m("ABCD") }, ask:`Which fact gives ${An(m("D"))}?`, st:nw(`∠${m("D")} = ${dg(p.b)}`), put:{ ADC:{ l:dg(p.b), c:COL.tealD } }, hi:["ABC"], vis:{ k:"fold", poly:"ABC", line:"AC" }, w:[["pA", "Its opposite sides aren’t parallel."], ["quad", "We would need three angles first."], ["coint", "No sides are marked as parallel."]] },
          { r:"quad", rp:{ q:m("ABCD") }, ask:"Which fact finds x now?", st:`x = 360° − ${dg(p.a)} − ${dg(p.b)} − ${dg(p.b)}`, v:x, hi:["BAD", "ABC", "ADC"], vis:{ k:"diag", s:"AC" }, w:[["tri", "This figure has four corners."], ["kA", `That is about ${An(m("B"))} and ${An(m("D"))}.`], ["pA", "Its opposite sides aren’t parallel."]], vw:[[p.a, `${An(m("A"))} and x match only when all four sides are equal.`], [360 - p.a - p.b, `Take away ${An(m("D"))} as well.`], [180 - p.a, "Nothing says that those two add to 180°."]] }],
        keep:{ to:{ b:p.b, a:p.a > 58 ? p.a - 14 : p.a + 14 }, q:`Pull ${nw(m("A"))}, and keep it a kite. What must still be true?`, a:[Is("∠" + m("B"), "∠" + m("D")), `it still folds along ${nw(m("AC"))}.`], w:[[nw(`x = ∠${m("A")}`), "Only when all four sides are equal."], ["It has a right angle", "It can have one. It doesn’t have to."]] } }; } },
    quX:{ lv:2, nm:"A quadrilateral, with an angle outside", par:{ e:[65, 115, "the angle outside"], a:[65, 110, "∠A"], d:[65, 115, "∠D"] }, ok:p => FAM.quad.ok({ a:p.a, b:180 - p.e, d:p.d }), make:() => pick([{ e:100, a:76, d:98 }, { e:96, a:92, d:80 }, { e:78, a:84, d:72 }]),
      build(p, m){ const b = 180 - p.e, x = 360 - p.a - b - p.d, P = quadF(p.a, b, p.d, 6, 4.4); P.E = [P.B[0] + 2.8, 0]; return { F:{ p:P, fill:["ABCD"], seg:SQ4.concat(["BE"]), an:{ CBE:giv(dg(p.e)), BAD:giv(dg(p.a)), ADC:giv(dg(p.d)) } }, giv:`${nw(m("AB"))} is extended to ${nw(m("E"))}. ${Is("∠" + m("CBE"), dg(p.e))}, ${Is("∠" + m("A"), dg(p.a))} and ${Is("∠" + m("D"), dg(p.d))}.`, x:{ an:"BCD" },
        links:[{ r:"line", ask:`Which fact gives ${An(m("ABC"))}?`, st:nw(`∠${m("ABC")} = 180° − ${dg(p.e)} = ${dg(b)}`), put:{ ABC:{ l:dg(b), c:COL.tealD } }, hi:["CBE"], hs:["AB", "BE"], w:[["triExt", "This figure isn’t a triangle."], ["coint", "No sides are marked as parallel."], ["vert", "It is beside the angle that we know, not opposite it."]] },
          { r:"quad", rp:{ q:m("ABCD") }, ask:"Which fact finds x now?", st:`x = 360° − ${dg(p.a)} − ${dg(b)} − ${dg(p.d)}`, v:x, hi:["BAD", "ABC", "ADC"], vis:{ k:"diag", s:"AC" }, w:[["tri", "This figure has four corners."], ["pA", "No sides are marked as parallel."], ["point", "x is a corner, not all the way round a point."]], vw:[[360 - p.a - p.e - p.d, `${An(m("CBE"))} is outside. Use the angle inside at ${nw(m("B"))}.`], [p.e, `${An(m("CBE"))} doesn’t have to match x.`], [p.a + b + p.d, "That is the three angles that we know."]] }],
        keep:{ to:{ e:p.e, a:p.a > 80 ? p.a - 10 : p.a + 10, d:p.d }, q:`${An(m("A"))} gets ${p.a > 80 ? "smaller" : "bigger"}. The angles at ${nw(m("B"))} and ${nw(m("D"))} stay the same. What must happen to x?`, a:[p.a > 80 ? "It gets bigger, by the same amount" : "It gets smaller, by the same amount", "the four inside still add to 360°."], w:[["It stays the same", "Then the four wouldn’t add to 360° any more."], ["We can’t say", "The other three decide it."]] } }; } },
    pIso:{ lv:2, nm:"A triangle inside a parallelogram", par:{ a:[50, 80, "∠A"] }, make:() => pick([{ a:65 }, { a:72 }, { a:58 }]),
      build(p, m){ const P = PG(7.6, 4.2, p.a), k = 2 * 4.2 * Math.cos(p.a * DEG); P.E = add2(P.C, dirP(P.C, P.D), k); return { F:{ p:P, fill:["ABCD", ["BCE", "#fff7ed"]], seg:SQ4.concat(["BE"]), ar:{ AB:1, DC:1, AD:2, BC:2 }, arAt:{ DC:.22 }, t:{ BC:1, BE:1 }, an:{ BAD:giv(dg(p.a)) } }, giv:`${nw(m("ABCD"))} is a parallelogram. ${nw(m("E"))} is on ${nw(m("DC"))}, with ${Is(m("BE"), m("BC"))}. ${Is("∠" + m("A"), dg(p.a))}.`, x:{ an:"ABE" },
        links:[{ r:"pA", rp:{ q:m("ABCD") }, ask:`Which fact gives ${An(m("C"))}?`, st:nw(`∠${m("C")} = ${dg(p.a)}`), put:{ BCD:{ l:dg(p.a), c:COL.tealD } }, hi:["BAD"], vis:{ k:"turn", poly:"ABCD", d:180 }, w:[["coint", `That gives the angles beside ${An(m("A"))}. ${An(m("C"))} is across from it.`], ["quad", "We would need three angles first."], ["iso", `${An(m("A"))} isn’t in the isosceles triangle.`]] },
          { r:"iso", rp:{ t:m("BCE") }, ask:`Which fact gives ${An(m("BEC"))}?`, st:nw(`∠${m("BEC")} = ${dg(p.a)}`), put:{ BEC:{ l:dg(p.a), c:COL.tealD } }, hi:["BCD"], vis:{ k:"fold", poly:"CNB", line:"NB", midN:"CE" }, w:[["equi", "Only two sides are marked as equal."], ["tri", "We would need two angles first."], ["pS", "That is about sides. Here we need an angle."]] },
          { r:"alt", rp:{ par:`${m("AB")} ∥ ${m("DC")}` }, ask:"Which fact finds x now?", st:nw(`x = ∠${m("BEC")}`), v:p.a, hi:["BEC"], hs:["AB", "DC"], vis:{ k:"mv", an:"BEC", h:"BE" }, w:[["corr", `The two angles are on opposite sides of ${nw(m("BE"))}, so they aren’t corresponding.`], ["coint", `They are on opposite sides of ${nw(m("BE"))}, so they aren’t co‑interior.`], ["iso", `x isn’t in the isosceles triangle.`]], vw:[[180 - 2 * p.a, `That is ${An(m("CBE"))}.`], [180 - p.a, `That is all of ${An(m("ABC"))}.`], [90, "Nothing here is marked as 90°."]] }],
        keep:{ to:{ a:p.a > 65 ? p.a - 12 : p.a + 13 }, q:"Pull it, and keep the marks. What must still be true?", a:[nw(`x = ∠${m("A")}`), "the same three facts work, whatever the size."], w:[[nw(`x = ${dg(p.a)}`), "Its size changes."], [`${nw(m("E"))} is halfway along ${nw(m("DC"))}`, `It moves so that ${nw(m("BE"))} stays equal to ${nw(m("BC"))}.`]] } }; } },
    /* ---------- used where a working goes wrong, or where there are two ways ---------- */
    xtri:{ lv:3, nm:"Back from an exterior angle", par:{ e:[70, 150, "∠CBD"], c:[25, 100, "∠C"] }, ok:p => p.e - p.c >= 22 && p.e - p.c <= 110, make:() => pick([{ e:130, c:70 }, { e:118, c:44 }]),
      build(p, m){ const x = p.e - p.c, P = triF(x, 180 - p.e, 7); P.D = [P.B[0] + 3, P.B[1]]; return { F:{ p:P, fill:["ABC"], seg:["AB", "BC", "CA", "BD"], an:{ CBD:giv(dg(p.e)), ACB:giv(dg(p.c)) } }, giv:`${nw(m("AB"))} is extended to ${nw(m("D"))}. ${Is("∠" + m("CBD"), dg(p.e))} and ${Is("∠" + m("C"), dg(p.c))}.`, x:{ an:"BAC" },
        links:[{ r:"triExt", rp:{ t:m("ABC") }, st:`x = ${dg(p.e)} − ${dg(p.c)}`, v:x, hi:["CBD", "ACB"], vis:{ k:"out" }, w:[["iso", "No sides are marked as equal."], ["alt", "No lines are marked as parallel."], ["vert", `x isn’t opposite ${An(m("CBD"))} at a crossing.`]], vw:[[180 - p.e, `That is ${An(m("ABC"))}, the angle beside it.`], [p.e, "That is x and the other far angle together."]] }] }; } },
    outC:{ lv:3, nm:"Isosceles, and the angle outside", par:{ c:[20, 130, "∠C"] }, ok:p => p.c % 2 === 0, make:() => pick([{ c:50 }, { c:68 }]),
      build(p, m){ const b = (180 - p.c) / 2, P = triF(b, b, 6.4); P.D = [P.B[0] + 3.2, P.B[1]]; return { F:{ p:P, fill:["ABC"], seg:["AB", "BC", "CA", "BD"], t:{ CA:1, BC:1 }, an:{ ACB:giv(dg(p.c)) } }, giv:`${Is(m("CA"), m("CB"))}, and ${nw(m("AB"))} is extended to ${nw(m("D"))}. ${Is("∠" + m("C"), dg(p.c))}.`, x:{ an:"CBD" },
        links:[{ r:"iso", rp:{ t:m("ABC") }, st:nw(`∠${m("A")} = ∠${m("ABC")}`), w:[], vw:[] }, { r:"tri", rp:{ t:m("ABC") }, st:nw(`∠${m("ABC")} = (180° − ${dg(p.c)}) ÷ 2 = ${dg(b)}`), put:{ ABC:{ l:dg(b), c:COL.tealD }, BAC:{ l:dg(b), c:COL.tealD } }, w:[], vw:[] }, { r:"line", st:`x = 180° − ${dg(b)}`, v:180 - b, w:[], vw:[] }] }; } }
  };
  /* the other figure in “what must stay true?” has to be one that can be drawn: the same change, a little more of it or less */
  function fixK(f, p, b){ const k = b.keep; if(!k) return b; const g = o => { return Object.keys(o).every(n => { const l = FAM[f].par[n]; return !l || o[n] >= l[0] && o[n] <= l[1]; }) && (!FAM[f].ok || FAM[f].ok(o)); }; if(g(k.to)) return b; const n = Object.keys(k.to).find(x => k.to[x] !== p[x]); if(n == null){ b.keep = null; return b; } const d = k.to[n] - p[n], s = Math.sign(d), D = Math.abs(d), T = []; for(let i = 1; i <= 25; i++) T.push(D + i); for(let i = 1; D - i >= 8; i++) T.push(D - i); const t = T.map(x => Object.assign({}, k.to, { [n]:p[n] + s * x })).find(g); if(t) k.to = t; else b.keep = null; return b; }
  const F1K = Object.keys(FAM).filter(k => FAM[k].lv === 1), F2K = Object.keys(FAM).filter(k => FAM[k].lv === 2);

  /* a working with one line that goes wrong. ln the lines, each with its reason · bad which one · why, fix */
  const FLW = [
    { f:"xtri", p:{ e:120, c:56 }, who:"Sam", ln:(m, x) => [[nw(`∠${m("ABC")} = 180° − 120° = 60°`), "angles on a straight line"], [nw(`x = ∠${m("ABC")}`), `base angles of isosceles △${m("ABC")}`], ["x = 60°", ""]], bad:1, ot:{ 0:"That one is right: the two angles make a straight line.", 2:"It follows from the line before. The mistake is already there." },
      why:m => [["No sides are marked as equal", "it only looks isosceles."], [`${An(m("ABC"))} isn’t 60°`, "It is: 180° − 120° = 60°."], ["The base angles aren’t equal in an isosceles triangle", "They are. But is this one isosceles?"]], fix:[[60, "That is Sam’s answer. Use a fact that we know."], [56, "That is the other far angle."]] },
    { f:"apex", p:{ a:50 }, who:"Mia", ln:m => [[nw(`∠${m("A")} = ∠${m("C")} = 50°`), `base angles of isosceles △${m("ABC")}`], ["x = 180° − 50° − 50°", `angle sum of △${m("ABC")}`], ["x = 80°", ""]], bad:0, ot:{ 1:"The right fact, but one of the numbers in it is wrong already.", 2:"The sum is done correctly. The mistake is further up." },
      why:m => [[`The equal angles are ${An(m("A"))} and ${An(m("B"))}, opposite the equal sides`, `${An(m("C"))} is between the equal sides.`], ["The triangle isn’t isosceles", "Two of its sides are marked as equal."], [`${An(m("C"))} isn’t 50°`, "We are told that it is."]], fix:[[80, "That is Mia’s answer. Which two angles match?"], [130, "That is the two equal angles together."]] },
    { f:"pTri", p:{ b:110, c:30 }, who:"Ben", ln:m => [[nw(`∠${m("DAB")} = 180° − 110° = 70°`), `co‑interior angles, ${m("AD")} ∥ ${m("BC")}`], ["x = 70° ÷ 2", `the diagonal ${m("AC")} cuts the angle in half`], ["x = 35°", ""]], bad:1, ot:{ 0:"That one is right: the two angles are co‑interior.", 2:"It follows from the line before. The mistake is already there." },
      why:m => [["The diagonals of a parallelogram cut each other in half, not the angles", "they cut the angles in half only in a rhombus."], [`${An(m("DAB"))} isn’t 70°`, "It is: 180° − 110° = 70°."], [`${nw(m("AC"))} isn’t a diagonal`, "It joins two opposite corners, so it is."]], fix:[[35, `That is Ben’s answer. But ${nw("30°")} and 35° don’t make 70°.`], [30, "That is the other part of the corner."]] },
    { f:"xtri", p:{ e:130, c:70 }, who:"Ava", ln:m => [[nw(`∠${m("ABC")} = 180° − 130° = 50°`), "angles on a straight line"], [nw("130° is an exterior angle"), `${m("AB")} is extended to ${m("D")}`], ["x = 130° − 50° = 80°", `exterior angle of △${m("ABC")}`]], bad:2, ot:{ 0:"That one is right: the two angles make a straight line.", 1:"That one is right: it is between a side and the next side carried on." },
      why:m => [["An exterior angle equals the two <b>far</b> angles, not the one beside it", `the far ones are x and ${An(m("C"))}.`], [`${An(m("ABC"))} isn’t 50°`, "It is: 180° − 130° = 50°."], [`${An(m("CBD"))} isn’t an exterior angle`, "It is: one side is extended."]], fix:[[80, "That is Ava’s answer. Which angles are the far ones?"], [50, "That is the angle beside it."]] }
  ];
  /* two ways to the same answer. one: the first way · two: the second, a step at a time */
  const WYS = [
    { f:"outC", p:{ c:50 }, who:"Ella", two:(p, m) => [{ r:"triExt", rp:{ t:m("ABC") }, q:`Ella has ${Is("∠" + m("A"), "65°")}. Which fact gives x from there, without the straight line?`, st:nw(`x = ∠${m("A")} + ∠${m("C")} = 65° + 50° = 115°`), w:[["vert", "x isn’t opposite one of them at a crossing."], ["alt", "No lines are marked as parallel."], ["quad", "The figure is a triangle."]] }] },
    { f:"pA", p:{ a:110 }, who:"Noah", two:(p, m) => [{ r:"coint", rp:{ par:`${m("AD")} ∥ ${m("BC")}` }, q:`Start at ${An(m("B"))} this time. Which fact gives it?`, st:nw(`∠${m("B")} = 180° − 110° = 70°`), put:{ ABC:{ l:"70°", c:COL.tealD } }, w:[["alt", `${An(m("A"))} and ${An(m("B"))} are on the same side of ${nw(m("AB"))}.`], ["pA", `${An(m("B"))} is beside ${An(m("A"))}, not across from it.`]] }, { r:"coint", rp:{ par:`${m("AB")} ∥ ${m("DC")}` }, q:"And x, from there?", st:"x = 180° − 70° = 110°", w:[["line", "The two angles are at different corners."], ["corr", `They are on the same side of ${nw(m("BC"))}, between the parallel lines.`]] }] },
    { f:"rhB", p:{ a:70 }, who:"Zoe", two:(p, m) => [{ r:"coint", rp:{ par:`${m("AD")} ∥ ${m("BC")}` }, q:`Start with all of ${An(m("ABC"))}. Which fact gives it?`, st:nw(`∠${m("ABC")} = 180° − 70° = 110°`), w:[["pA", `${An(m("ABC"))} is beside ${An(m("A"))}, not across from it.`], ["alt", `${An(m("A"))} and ${An(m("ABC"))} are on the same side of ${nw(m("AB"))}.`]] }, { r:"rB", rp:{ q:m("ABCD") }, q:`x is part of ${An(m("ABC"))}. Which part, and why?`, st:"x = 110° ÷ 2 = 55°", w:[["rP", "That is about where the diagonals cross."], ["pD", "That is about lengths."]] }] },
    { f:"xtri", p:{ e:130, c:70 }, who:"Leo", two:(p, m) => [{ r:"line", q:`Start at ${An(m("ABC"))} this time. Which fact gives it?`, st:nw(`∠${m("ABC")} = 180° − 130° = 50°`), put:{ ABC:{ l:"50°", c:COL.tealD } }, w:[["vert", `${An(m("ABC"))} is beside the angle that we know, not opposite it.`], ["iso", "No sides are marked as equal."]] }, { r:"tri", rp:{ t:m("ABC") }, q:"And x, from there?", st:"x = 180° − 70° − 50° = 60°", w:[["quad", "The triangle has three corners."], ["point", "x isn’t all the way round a point."]] }] }
  ];

  /* ---------------- x in the angles. S: angle, how many x, and what is added · eq, x · t which tab it belongs to ---------------- */
  const exT = (k, c) => k === 0 ? dg(c) : `${k === 1 ? "" : k}x${c > 0 ? ` + ${c}` : c < 0 ? ` ${MINUS} ${-c}` : ""}`, exL = (k, c) => k === 0 ? dg(c) : c ? `(${exT(k, c)})°` : `${exT(k, 0)}°`;
  const outF = (a, c) => { const P = triF(a, 180 - a - c, 7); P.D = [P.B[0] + 3.2, P.B[1]]; return { p:P, fill:["ABC"], seg:["AB", "BC", "CA", "BD"] }; };
  const ALG = [
    { t:2, r:"triExt", S:[["BAC", 1, 0], ["ACB", 2, 0], ["CBD", 0, 120]], x:40, F:outF(40, 80), eq:"x + 2x = 120", ew:[["x + 2x = 180", "The two far angles make the exterior angle, not 180°."], ["x + 2x + 120 = 180", "120° is outside the triangle, not one of its three angles."]], ls:["3x = 120", "x = 40"], xw:[[60, "Three x’s make 120, so divide by 3."], [20, "Three of those would make only 60."]], big:1, chk:"40° + 80° = 120°" },
    { t:2, r:"triExt", S:[["BAC", 2, 0], ["ACB", 3, 0], ["CBD", 0, 130]], x:26, F:outF(52, 78), eq:"2x + 3x = 130", ew:[["2x + 3x = 180", "The two far angles make the exterior angle, not 180°."], ["2x + 130 = 3x", `130° and 2x aren’t the two far angles.`]], ls:["5x = 130", "x = 26"], xw:[[50, "That would make 250°."], [13, "Five of those would make only 65."]], big:1, chk:"52° + 78° = 130°" },
    { t:2, r:"triExt", S:[["BAC", 0, 65], ["ACB", 1, 0], ["CBD", 3, 5]], x:30, F:outF(65, 30), eq:"65 + x = 3x + 5", ew:[["65 + x + 3x + 5 = 180", "The exterior angle isn’t one of the triangle’s three angles."], ["65 = x + 3x + 5", "65° is one of the two far angles, not the exterior angle."]], ls:["60 = 2x", "x = 30"], xw:[[35, "Take 5 from both sides, not 5 from one and 30 from the other."], [60, "That is 2x."]], big:2, chk:"65° + 30° = 95°, and 3 × 30 + 5 = 95" },
    { t:2, r:"triExt", S:[["BAC", 1, 10], ["ACB", 1, 0], ["CBD", 0, 110]], x:50, F:outF(60, 50), eq:"x + 10 + x = 110", ew:[["x + 10 = x + 110", "That says that a far angle is bigger than the exterior angle."], ["x + 10 + x = 180", "The two far angles make the exterior angle, not 180°."]], ls:["2x = 100", "x = 50"], xw:[[55, "Take away the 10 first."], [100, "That is 2x."]], big:0, chk:"60° + 50° = 110°" },
    { t:3, r:"quad", S:[["BAD", 1, 0], ["ABC", 2, 0], ["BCD", 3, 0], ["ADC", 4, 0]], x:36, F:{ p:quadF(36, 72, 144, 8, 3.2), fill:["ABCD"], seg:SQ4 }, eq:"x + 2x + 3x + 4x = 360", ew:[["x + 2x + 3x + 4x = 180", "Four corners add to 360°, not 180°."], ["x + 4x = 2x + 3x", "Nothing says that opposite corners match."]], ls:["10x = 360", "x = 36"], xw:[[18, "Ten of those would make only 180."], [90, "The four angles aren’t equal."]], big:3, chk:"36° + 72° + 108° + 144° = 360°" },
    { t:3, r:"quad", S:[["BAD", 0, 90], ["ABC", 0, 90], ["BCD", 1, 0], ["ADC", 2, 0]], x:60, F:{ p:quadF(90, 90, 120, 6.4, 3), fill:["ABCD"], seg:SQ4 }, eq:"90 + 90 + x + 2x = 360", ew:[["x + 2x = 90", "Take the two right angles from 360°, and see what is left."], ["90 + 90 + x + 2x = 180", "Four corners add to 360°, not 180°."]], ls:["3x = 180", "x = 60"], xw:[[90, "That would make 90 + 90 + 90 + 180 = 450."], [30, "Three of those would make only 90."]], big:3, chk:"90° + 90° + 60° + 120° = 360°" },
    { t:3, r:"quad", S:[["BAD", 1, 0], ["ABC", 1, 20], ["BCD", 0, 120], ["ADC", 0, 100]], x:60, F:{ p:quadF(60, 80, 100, 7, 4.2), fill:["ABCD"], seg:SQ4 }, eq:"x + x + 20 + 120 + 100 = 360", ew:[["x + x + 20 + 120 + 100 = 180", "Four corners add to 360°, not 180°."], ["x + 120 = x + 20 + 100", "Nothing says that opposite corners make the same total."]], ls:["2x + 240 = 360", "2x = 120, so x = 60"], xw:[[120, "That is 2x."], [70, "Take away the 20 as well."]], big:1, chk:"60° + 80° + 120° + 100° = 360°" },
    { t:3, r:"quad", S:[["BAD", 0, 80], ["ABC", 3, 0], ["BCD", 0, 130], ["ADC", 2, 0]], x:30, F:{ p:quadF(80, 90, 60, 5.4, 6.4), fill:["ABCD"], seg:SQ4 }, eq:"80 + 3x + 130 + 2x = 360", ew:[["3x + 2x = 80 + 130", "Take 80 and 130 away from 360. That is what the x’s make."], ["3x = 2x", `Nothing says that those two corners match.`]], ls:["5x = 150", "x = 30"], xw:[[42, "That comes from 210 ÷ 5. The x’s make 360 − 210."], [150, "That is 5x."]], big:1, chk:"80° + 90° + 130° + 60° = 360°" },
    { t:4, r:"tri", S:[["BAC", 1, 0], ["ABC", 2, 0], ["ACB", 3, 0]], x:30, F:{ p:triF(30, 60), fill:["ABC"], seg:["AB", "BC", "CA"] }, eq:"x + 2x + 3x = 180", ew:[["x + 2x = 3x", "It is true, but it is true for every x, so it doesn’t find it."], ["x + 2x + 3x = 360", "Three corners add to 180°, not 360°."]], ls:["6x = 180", "x = 30"], xw:[[60, "Six of those would make 360."], [36, "There are six x’s, not five."]], big:2, chk:"30° + 60° + 90° = 180°" },
    { t:4, r:"iso", S:[["BAC", 3, -5], ["ABC", 2, 15]], x:20, F:{ p:triF(55, 55, 7), fill:["ABC"], seg:["AB", "BC", "CA"], t:{ CA:1, BC:1 } }, eq:"3x − 5 = 2x + 15", ew:[["3x − 5 + 2x + 15 = 180", "The third angle isn’t 0°. These two are only part of the 180°."], ["3x − 5 + 2x + 15 = 90", "Nothing says 90°."]], ls:["x − 5 = 15", "x = 20"], xw:[[10, "Add 5 to both sides: x = 15 + 5."], [55, "That is the size of each angle. x is what makes it."]], big:0, chk:"3 × 20 − 5 = 55, and 2 × 20 + 15 = 55" },
    { t:4, r:"pA", S:[["BAD", 2, 10], ["BCD", 3, -25]], x:35, F:{ p:PG(6.6, 4.4, 80), fill:["ABCD"], seg:SQ4, ar:{ AB:1, DC:1, AD:2, BC:2 } }, eq:"2x + 10 = 3x − 25", ew:[["2x + 10 + 3x − 25 = 180", "Those two are across from each other. The ones beside each other add to 180°."], ["2x + 10 + 3x − 25 = 360", "All four angles add to 360°, not just two."]], ls:["10 = x − 25", "x = 35"], xw:[[15, "Add 25 to both sides: 10 + 25 = x."], [80, "That is the size of each angle. x is what makes it."]], big:0, chk:"2 × 35 + 10 = 80, and 3 × 35 − 25 = 80" },
    { t:4, r:"coint", rp:{ par:"AB ∥ DC" }, S:[["BAD", 2, 0], ["ADC", 3, 0]], x:36, F:{ p:PG(6.6, 4.6, 72), fill:["ABCD"], seg:SQ4, ar:{ AB:1, DC:1, AD:2, BC:2 } }, eq:"2x + 3x = 180", ew:[["2x = 3x", "Those two are beside each other, so they don’t have to match."], ["2x + 3x = 360", "Two angles beside each other add to 180°. All four add to 360°."]], ls:["5x = 180", "x = 36"], xw:[[72, "That is 2x."], [18, "Five of those would make only 90."]], big:1, chk:"72° + 108° = 180°" },
    { t:4, r:"pS", S:[["AB", 3, -1], ["DC", 2, 3]], x:4, cm:1, F:{ p:PG(6.8, 4.2, 68), fill:["ABCD"], seg:SQ4, ar:{ AB:1, DC:1, AD:2, BC:2 } }, eq:"3x − 1 = 2x + 3", ew:[["3x − 1 + 2x + 3 = 180", "These are lengths, not angles."], ["3x − 1 = 2 × (2x + 3)", "Opposite sides match. Neither one is doubled."]], ls:["x − 1 = 3", "x = 4"], xw:[[2, "Add 1 to both sides: x = 3 + 1."], [11, "That is the length. x is what makes it."]], big:0, chk:"3 × 4 − 1 = 11, and 2 × 4 + 3 = 11" }
  ];
  const ALY = { triExt:"two of them are the far angles, and the other one is outside.", quad:"they are its four corners.", tri:"they are its three corners.", iso:"each one is opposite one of the equal sides.", pA:"they are across from each other.", coint:"they are between the parallel lines, on the same side.", pS:"they are across from each other." };
  const ALW = { triExt:["tri", "line", "vert"], quad:["tri", "pA", "point"], tri:["quad", "iso", "triExt"], iso:["tri", "equi", "isoS"], pA:["coint", "quad", "kA"], coint:["pA", "alt", "line"], pS:["pD", "rS", "isoS"] };

  /* ---------------- can we work it out? The picture looks special, but look at the marks ---------------- */
  const CAN = [
    { k:"tri", no:1, a:65, giv:m => `${Is("∠" + m("A"), "65°")}. That is all we are told.`, sh:[[65, 65], [65, 45], [65, 80], [65, 65]], F:([a, b]) => ({ p:triF(a, b, 7), fill:["ABC"], seg:["AB", "BC", "CA"], an:{ BAC:giv("65°") } }), x:"ABC", say:m => `${An(m("A"))} is still 65°, and x has changed. Nothing holds it still.`, look:"isosceles", mk:{ t:{ CA:1, BC:1 } }, st:m => [Is(m("CA"), m("CB")), "then the triangle folds in half, and x lands on 65°."], sw:m => [[`How long ${nw(m("AB"))} is`, "A length makes the figure bigger or smaller. It doesn’t fix an angle."], [`That ${An(m("C"))} is acute`, "There are still many sizes that x could be."]], r:"iso", rp:m => ({ t:m("ABC") }), v:65, vw:[[50, "That is the angle at the top."], [115, "That is what the other two add to."]] },
    { k:"par", no:1, giv:m => `${Is("∠" + m("A"), "110°")}. That is all we are told.`, sh:[[110, 70, 70], [110, 84, 78], [110, 60, 88], [110, 70, 70]], F:([a, b, d]) => ({ p:quadF(a, b, d, 6.4, 4.2), fill:["ABCD"], seg:SQ4, an:{ BAD:giv("110°") } }), x:"BCD", say:m => `${An(m("A"))} is still 110°, and x has changed. Nothing holds it still.`, look:"a parallelogram", mk:{ ar:{ AB:1, DC:1, AD:2, BC:2 } }, st:m => [`That both pairs of opposite sides are parallel`, "then it is a parallelogram, and x matches 110°."], sw:m => [[`That only ${nw(`${m("AB")} ∥ ${m("DC")}`)}`, `Then we would know ${An(m("D"))}, but not x.`], [`How long ${nw(m("AB"))} is`, "A length doesn’t fix an angle."]], r:"pA", rp:m => ({ q:m("ABCD") }), v:110, vw:[[70, "That is the size of the ones beside it."], [250, "That is the other three together."]] },
    { k:"kit", no:0, giv:m => `${Is("∠" + m("B"), "112°")}. Look at the marks.`, sh:[[112, 60], [112, 46], [112, 66], [112, 60]], F:([b, a]) => { const w = 2.8; return { p:KIT(w, w / Math.tan(a / 2 * DEG), w * Math.tan((b - 90 + a / 2) * DEG)), fill:["ABCD"], seg:SQ4, t:{ AB:1, AD:1, BC:2, DC:2 }, an:{ ABC:giv("112°") } }; }, x:"ADC", say:m => "The marks stay true, and x never changes. It can’t.", r:"kA", rp:m => ({ q:m("ABCD") }), v:112, vw:[[68, "Nothing says that they add to 180°."], [136, "That is the other two together."]] },
    { k:"tr2", no:0, giv:m => `${Is("∠" + m("A"), "56°")}. Look at the marks.`, sh:[[56, 56], [56, 56]], z:[7, 4.4, 8, 7], F:([a, b], z) => ({ p:triF(a, b, z || 7), fill:["ABC"], seg:["AB", "BC", "CA"], t:{ CA:1, BC:1 }, an:{ BAC:giv("56°") } }), x:"ABC", say:m => "It gets bigger and smaller, and x never changes. It can’t.", r:"iso", rp:m => ({ t:m("ABC") }), v:56, vw:[[68, "That is the angle at the top."], [124, "That is what the other two add to."]] }
  ];

  function mkFind(l){
    if(l === "sweet"){ const f = pick(F1K); return { kind:"one", f, p:FAM[f].make() }; }
    if(l === "mild"){ if(Math.random() < .3) return { kind:"can", c:rnd(0, CAN.length - 1), d:Math.random() < .5 ? 0 : turned() }; const f = pick(F1K); return { kind:"one", f, p:FAM[f].make(), d:turned(), L:pick(LT) }; }
    if(l === "med"){ const f = pick(F2K); return { kind:"chain", f, p:FAM[f].make(), d:Math.random() < .55 ? 0 : turned(), L:Math.random() < .5 ? "" : pick(LT) }; }
    const z = Math.random(); return z < .36 ? { kind:"alg", c:rnd(8, ALG.length - 1) } : z < .68 ? { kind:"flaw", c:rnd(0, FLW.length - 1) } : { kind:"ways", c:rnd(0, WYS.length - 1) };
  }

  let lastL = "", lastK = "", lastF = "";
  const FIRST = {
    1:{ sweet:{ kind:"tear", c:0 }, mild:{ kind:"always", c:0 }, med:{ kind:"fill", c:2, v:2, d:0, L:"PQRST" }, spicy:{ kind:"who", c:0 } },
    2:{ sweet:{ kind:"ext", c:0 }, mild:{ kind:"extp", c:0 }, med:{ kind:"back", c:0, d:0 }, spicy:{ kind:"asx", c:1 } },
    3:{ sweet:{ kind:"four", c:0 }, mild:{ kind:"cut", c:0 }, med:{ kind:"dart", c:0, d:0 }, spicy:{ kind:"cross", c:0 } },
    4:{ sweet:{ kind:"one", f:"iso1", p:{ b:65 } }, mild:{ kind:"can", c:0, d:0 }, med:{ kind:"chain", f:"base", p:{ b:65 } }, spicy:{ kind:"flaw", c:0 } }
  };
  function atLev(t, l, i){
    if(!["sweet", "mild", "med", "spicy"].includes(l)) l = "sweet";
    const q = i === 0 ? JSON.parse(JSON.stringify(FIRST[t][l])) : [mk180, mkOut, mkFour, mkFind][t - 1](l);
    return Object.assign({ tab:t, l }, q);
  }
  function makeQ(t, set){ let l = set.lev; if(l === "mix"){ do l = pick(LMIX); while(l === lastL && Math.random() < .8); } lastL = l; let q; for(let i = 0; i < 5; i++){ q = atLev(t, l); if(q.f ? q.f !== lastF : q.kind !== lastK) break; } lastK = q.kind; lastF = q.f || ""; return q; }
  const DEFQ = {}; TABS.forEach(t => { DEFQ[t] = () => atLev(t, S.set.lev === "mix" ? "mild" : S.set.lev, 0); });
  const qSig = q => q.kind + JSON.stringify([q.c, q.f, q.p, q.v, q.d, q.L, q.a, q.b, q.s]);
  const okQ = () => ({ ok:true, msg:"" });
  const outcomeOf = () => ["MA4-GEO-C-01", "Identifies and applies the properties of triangles and quadrilaterals to solve problems", false];

  /* ---------------- what follows from the question ---------------- */
  const LINE_V = [[0, 1, 2], [1, 2, 0], [2, 0, 1]];   /* the corner the line goes through, then the other two in order */
  /* a line through corner V of △ABC, parallel to the side opposite: D on the side of the first other corner, E on the side of the next one */
  function parL(F, v, k){ const [V, I, J] = v, d = dirP(F.p[I], F.p[J]); k = k || 3.6; return { D:add2(F.p[V], d, -k), E:add2(F.p[V], d, k) }; }
  const triB = (a, b, z) => ({ p:triF(a, b, z), fill:["ABC"], seg:["AB", "BC", "CA"] });
  /* the angle beside it: AB goes on to D */
  function outB(a, c, z, k){ const F = triB(a, 180 - a - c, z || 7.4); F.p.D = [F.p.B[0] + (k || 3.6), F.p.B[1]]; F.seg = ["AB", "BC", "CA", "BD"]; return F; }
  function derive(q){
    const R = {}, K = q.kind; R.m = mapL(q.L); const m = R.m; R.N = s => nw(m(s)); R.A = s => An(m(s)); R.T = s => `△${nw(m(s))}`; R.Z = s => m(s);
    if(K === "tear" || K === "always"){ const [a, b] = q.own ? [q.a, q.b] : TR[q.c]; Object.assign(R, { a, b, c:180 - a - b }); }
    if(K === "fill"){ const [a, b] = TR[q.c]; Object.assign(R, { a, b, c:180 - a - b }); const V = "CAB"[q.v], I = "ABC"[q.v], J = "BCA"[q.v]; R.V = V; R.I = I; R.J = J; }
    if(K === "poss"){ R.t = q.own ? q.p : PO[q.c]; R.s = R.t.reduce((x, y) => x + y, 0); R.yes = R.s === 180; R.du = R.t[2] > 24 ? 15 : -Math.min(15, Math.floor(R.t[1] / 2)); }
    if(K === "who" || K === "other"){ const [a, b] = TR[q.c]; Object.assign(R, { a, b, c:180 - a - b, f:q.f }); }
    if(K === "ext" || K === "extp"){ const [a, c] = q.own ? [q.a, q.b] : OU[q.c]; Object.assign(R, { a, c, b:180 - a - c, e:a + c }); }
    if(K === "back"){ const [e, c] = BK[q.c]; Object.assign(R, { e, c, a:e - c, b:180 - e }); }
    if(K === "asx") R.a = AX[q.c];
    if(K === "four" || K === "cut"){ const z = q.own ? q.p : QA[q.c]; Object.assign(R, { a:z[0], b:z[1], c:z[2], d:z[3], w:z[4], h:z[5] }); }
    if(K === "dart"){ const z = q.own ? q.p : DA[q.c]; Object.assign(R, { a:z[0], b:z[1], c:z[2], d:z[3], w:z[4], h:z[5] }); }
    if(K === "cross") R.P = [[[-3.6, -2.4], [3.9, -2.7], [3, 2.6], [-2.5, 2.9]], [[-3.4, -2.6], [3.6, -2.2], [2.4, 3], [-3.2, 2.2]], [[-4, -2], [3.4, -2.8], [3.6, 2.2], [-1.6, 3]]][q.c];
    if(K === "one" || K === "chain"){ R.B = p => FAM[q.f].build(p, m); R.b = fixK(q.f, q.p, R.B(q.p)); }
    if(K === "flaw"){ R.w = FLW[q.c]; R.B = p => FAM[R.w.f].build(p, m); R.b = fixK(R.w.f, R.w.p, R.B(R.w.p)); }
    if(K === "ways"){ R.w = WYS[q.c]; R.B = p => FAM[R.w.f].build(p, m); R.b = fixK(R.w.f, R.w.p, R.B(R.w.p)); R.two = R.w.two(R.w.p, m); }
    if(K === "alg") R.g = ALG[q.c];
    if(K === "can") R.k = CAN[q.c];
    return R;
  }

  /* =====================================================================
     THE STEPS
     ===================================================================== */
  const REVEAL = ["half", "find", "pull", "a1", "a2", "sum", "r1", "r2", "r3", "so", "fix", "ava", "cam", "e1", "e2", "e3", "mv", "rule", "chk", "how", "last", "two", "parts", "diag", "which", "sumd", "out", "extra", "take", "any", "side", "crn", "f0", "f1", "f2", "v0", "v1", "v2", "keep", "settle", "t0", "t1", "fixf"];
  const STEPS = { tear:stepsTear, always:stepsAlways, fill:stepsFill, poss:stepsPoss, who:stepsWho, other:stepsOther, ext:stepsExt, extp:stepsExtp, back:stepsBack, asx:stepsAsx, four:stepsFour, cut:stepsCut, dart:stepsDart, cross:stepsCross, one:stepsOne, chain:stepsChain, can:stepsCan, alg:stepsAlg, flaw:stepsFlaw, ways:stepsWays };
  /* a right answer that starts with "No" is met with "Right:", not with "Yes:" */
  const tie = s => typeof s === "string" ? s.replace(/(\d°?) ([×÷]) (\d)/g, "$1\u00a0$2\u00a0$3") : s;
  function stepsFor(add0, q, R, set){ const add = mixAdd(add0, q); STEPS[q.kind]((id, t, tip, o) => { if(o && o.ask && o.ask.why) o.ask.opts.forEach(z => { if(/^(No|Never|None|Nothing)\b/.test(plainT(z[1])) && o.ask.why[z[0]]) o.ask.why[z[0]] = o.ask.why[z[0]].replace(/^Yes: /, "Right: "); }); if(o && o.ask && o.tipNow){ const f = o.tipNow, t0 = tip; o.tipNow = () => told(id) ? f() : t0; } if(o && o.ask){ const a = o.ask; a.q = tie(a.q); a.opts.forEach(z => { z[1] = tie(z[1]); }); if(a.why) Object.keys(a.why).forEach(z => { a.why[z] = tie(a.why[z]); }); } add(id, t, tip, o); }, q, R, set); }
  const liveS = () => liveD({ side:liveCard }), low1 = t => t && (/^(I|D|Ben|Mia)\b/.test(t) ? t : t.charAt(0).toLowerCase() + t.slice(1)), vw = L => ({ a:low1(L[0]), b:low1(L[1]), c:low1(L[2]) });
  /* a line of the record: words are a sentence that can wrap, short maths is large */
  const LN = (h, o) => typeof h === "string" && (plainT(h).length > 26 || !(o && o.ans) && !/[=∥⊥∠]/.test(h)) ? SENT(h, o) : LINE(h, o), because = (h, r) => `${h} <span class="rsn">(${r})</span>`, LR = (h, r, o) => SENT(because(h, r), o);
  const ordA = (a, L) => Object.assign(a, { keep:1, opts:a.opts.slice().sort((x, y) => L.indexOf(x[1]) - L.indexOf(y[1])) });
  const holdA = (q, L, o) => askD(q, L.map(t => [t, ""]), Object.assign({ hold:true }, o || {}));
  /* numbers to choose from: the right one, then wrong ones that are different, positive, and not the right one */
  const numA = (q, v, why, W, u, o) => { const f = x => nw(`${vs(x, 1)}${u}`), seen = [v]; return askD(q, [[f(v), Yes(why)]].concat(W.filter(z => z[0] > 0 && !seen.includes(z[0]) && seen.push(z[0])).map(z => [f(z[0]), z[1]])), o); };

  /* ---------------- tab 1: always 180°? ---------------- */
  const SUM3 = (m, t) => nw(`∠${m("A")} + ∠${m("B")} + ∠${m("C")}${t || ""}`);
  function stepsTear(add, q, R, set){
    const { a, b, c, A, N, T, m } = R, W = ["A straight line", "A full turn", "A right angle"];
    add("call", "What will they make?", "Think of a real triangle, cut out of paper.", { ask:holdA(`Tear off the three corners of ${T("ABC")}, and put their points together. What do they make?`, W) });
    add("tear", "Tear them off", "", { dur:4600, lin:.08, say:"The three corners fit along a straight line.", tipNow:() => `A straight line.${verdict("call", vw(W), "a")}`, w:[LN("Together: a straight line", { end:true })] });
    add("half", "How many degrees?", "Think of a full turn.", { ask:askD("How many degrees is a straight line?", [["180°", Yes("half of a full turn of 360°.")], ["90°", "That is a right angle: a quarter of a turn."], ["360°", "That is all the way round."]], { ms:700 }), w:[LN(SUM3(m, " = 180°"), { gate:"half", ans:true })] });
    add("find", `Find ${plainT(A("C"))}`, "What is left of 180°?", { ask:numA(`${Is("∠" + m("A"), dg(a))} and ${Is("∠" + m("B"), dg(b))}. How big is ${A("C")}?`, c, `180° − ${dg(a)} − ${dg(b)} = ${dg(c)}.`, [[a + b, `That is ${A("A")} and ${A("B")} together. ${A("C")} is what is left.`], [180 - a, `Take away ${A("B")} as well.`], [180 - b, `Take away ${A("A")} as well.`]], "°", { ms:900 }), w:[LN(nw(`∠${m("C")} = 180° − ${dg(a)} − ${dg(b)} = ${dg(c)}`), { gate:"find" })] });
    if(set.what) add("pull", `Pull ${plainT(N("C"))} further away`, `${plainT(N("A"))} and ${plainT(N("B"))} stay where they are.`, { ask:askD(`Pull ${N("C")} further from ${N("AB")}. ${A("C")} gets smaller. What happens to ${nw(`∠${m("A")} + ∠${m("B")}`)}?`, [["It gets bigger, by the same amount", Yes("the three still add to 180°.")], ["It stays the same", "Then the three wouldn’t add to 180° any more."], ["It gets smaller too", "Then the three would add to less than 180°."]], { ms:2600 }), w:[LN(`${A("C")} smaller, ${nw(`∠${m("A")} + ∠${m("B")}`)} bigger`, { gate:"pull" })] });
    add("live", "Explore", "Pull any corner.", liveS());
  }
  const FIVE = [[62, 71, 179], [104, 41, 181], [48, 90, 180], [33, 58, 182], [77, 52, 179]];
  function stepsAlways(add, q, R, set){
    const { A, N, T, m } = R, W = ["It stays the same", "It gets bigger", "It gets smaller"], par = nw("DE ∥ AB");
    add("call", "Pull C as far as you like", "Think of a very tall triangle, and a very flat one.", { ask:holdA(`Pull ${N("C")} anywhere. What happens to ${SUM3(m)}?`, W) });
    add("tear", "Tear off the corners", "", { dur:4600, lin:.08, say:"They look as if they fit along a straight line.", tipNow:() => "It looks like 180°. We will judge your call later.", w:[LN("Torn off: it looks like 180°", { end:true })] });
    if(set.what) add("sure", "Are we sure?", "One degree is very thin.", { ask:askD("Are we sure that it is exactly 180°?", [["No: 179° would look straight too", Yes("eyes can’t tell 179° from 180°.")], ["Yes: we can see that it is straight", "Could you see a gap of one degree?"], ["Yes: it worked for this triangle", "That is one triangle. What about all the others?"]]), w:[LN("Looking straight isn’t proof", { gate:"sure" })] });
    add("meas", "Measure five more", "Each group measured its own triangle with a protractor.", { ask:askD("Five groups measured their triangles. What do their totals tell us?", [["It is close to 180° each time, but that isn’t proof", Yes("a protractor is a little bit out, and there are always more triangles.")], ["Different triangles have different totals", "Each one is within 2° of 180°. Measuring is never exact."], ["It is proved: the middle total is 180°", "Five triangles can’t speak for all of them."]]), w:[LN("Measured: 179°, 181°, 180°, 182°, 179°", { gate:"meas" })] });
    if(set.tem) add("tem", "Is Leo right?", "How many triangles are there?", { ask:ordA(askD("Leo says: “All 28 of us tore up a triangle, and they all fitted. So it is proved.” Is he right?", [["No: there are more triangles than anyone can tear", Yes("we need a reason that works for all of them at once.")], ["Yes: 28 is plenty", "The 29th one might be different. How would we know?"]]), ["Yes: 28 is plenty", "No: there are more triangles than anyone can tear"]) });
    add("line", "Draw one line", "", { dur:1900, say:`Draw a line through ${N("C")}, parallel to ${N("AB")}. Call it ${nw("DE")}.`, tipNow:() => "One line, and nothing torn.", w:[LN(par)] });
    add("a1", "The angle on the left", "Look for angles between the parallel lines.", { ask:askD(`Which angle at ${N("C")} is equal to ${A("A")}?`, [[An("DCA"), Yes("alternate angles on parallel lines are equal.")], [An("ECB"), `That one is on the other side. It goes with ${A("B")}.`], [An("ACB"), "That is the third angle of the triangle."]], { ms:2200 }), w:[LR(nw("∠DCA = ∠A"), `alternate angles, ${par}`, { gate:"a1" })] });
    add("a2", "The angle on the right", "The same reason, on the other side.", { ask:askD(`${nw("∠ECB = ∠B")}. What is the reason?`, [["Alternate angles, " + par, Yes("they are between the parallel lines, on opposite sides of BC.")], ["Corresponding angles, " + par, "Corresponding angles are in the same position at the two crossings. These are on opposite sides of BC."], ["They look equal", "They do. But we want a reason, not a look."]], { ms:2200 }), w:[LR(nw("∠ECB = ∠B"), `alternate angles, ${par}`, { gate:"a2" })] });
    add("sum", "Put them together", `Look at the three angles at ${plainT(N("C"))}.`, { ask:askD(`What do the three angles at ${N("C")} add to?`, [["180°, because DCE is a straight line", Yes("we drew it straight. Nothing is torn, and nothing is measured.")], ["180°, because the angles of a triangle add to 180°", "That is what we are trying to prove. We can’t use it yet."], ["360°, because they are at a point", "They are on one side of the line only."]], { ms:900 }), w:[LR(nw("∠DCA + ∠ACB + ∠ECB = 180°"), "angles on a straight line", { gate:"sum" }), LN(SUM3(m, " = 180°"), { gate:"sum", ans:true })] });
    add("pull", "Now pull C anywhere", "Which part of the reason would break?", { ask:askD(`Pull ${N("C")} somewhere else. Which step stops working?`, [["None of them", "Right: we can always draw the line, and the angles always match."], ["The parallel line", "Draw it through the new C. There is always one."], ["The alternate angles", "They match whenever the lines are parallel."]], { ms:6200 }), tipNow:() => `It stays the same, whatever the triangle.${verdict("call", vw(W), "a")}`, w:[LN("It works for every triangle", { gate:"pull" })] });
    add("live", "Explore", "Pull any corner. The reason never breaks.", liveS());
  }
  function stepsFill(add, q, R, set){
    const { A, N, T, m, V, I, J } = R, n3 = s => An(m(s)), D = `D${V}${I}`, E = `E${V}${J}`, vI = `${V}${I}${J}`, vJ = `${V}${J}${I}`, own = `${I}${V}${J}`, par = nw(`${m("DE")} ∥ ${m(I + J)}`), altW = `alternate angles, ${par}`;
    add("r0", "Which line?", "The proof needs one line, drawn in the right way.", { ask:askD(`${nw(m("DE"))} goes through ${N(V)}. What must be true of it, for the proof to work?`, [[par, Yes("then we can use alternate angles.")], [`${nw(m("DE"))} is level`, "Turn the page, and nothing changes. Level has nothing to do with it."], [nw(`${m("DE")} = ${m(I + J)}`), "The line can be as long as you like."]]), w:[LN(par, { gate:"r0" })] });
    add("r1", "The first match", "Look at where the two angles sit.", { ask:askD(`${nw(`∠${m(D)} = ∠${m(vI)}`)}. What is the reason?`, [["Alternate angles", Yes(`they are between the parallel lines, on opposite sides of ${N(V + I)}.`)], ["Corresponding angles", `Those are in the same position at each crossing. These two are on opposite sides of ${N(V + I)}.`], ["Base angles of an isosceles triangle", "No sides are marked as equal."]], { ms:2200 }), w:[LR(nw(`∠${m(D)} = ∠${m(vI)}`), altW, { gate:"r1" })] });
    add("r2", "The second match", "The same reason, on the other side.", { ask:askD(`Which angle at ${N(V)} is equal to ${n3(vJ)}?`, [[n3(E), Yes(`alternate angles again, on the other side of ${N(V + J)}.`)], [n3(own), "That is the third angle of the triangle."], [n3(D), `We have used that one. It goes with ${n3(vI)}.`]], { ms:2200 }), w:[LR(nw(`∠${m(E)} = ∠${m(vJ)}`), altW, { gate:"r2" })] });
    add("r3", "Add the three", `Look at the three angles at ${plainT(N(V))}.`, { ask:askD(`${nw(`∠${m(D)} + ∠${m(own)} + ∠${m(E)} = 180°`)}. What is the reason?`, [["Angles on a straight line", Yes(`${nw(m(`D${V}E`))} is a straight line.`)], ["Angle sum of a triangle", "That is what we are trying to prove. We can’t use it yet."], ["Angles at a point", "That is 360°, all the way round."]], { ms:800 }), w:[LR(nw(`∠${m(D)} + ∠${m(own)} + ∠${m(E)} = 180°`), "angles on a straight line", { gate:"r3" })] });
    add("so", "So what is proved?", "Swap each angle for the one that it matches.", { ask:askD("Put the triangle’s own angles in. What have we proved?", [[nw(`∠${m("A")} + ∠${m("B")} + ∠${m("C")} = 180°`), Yes("each angle at the line is one of the triangle’s angles.")], [par, "We didn’t prove that. We drew it that way."], [nw(`∠${m(D)} = ∠${m(E)}`), "Only in an isosceles triangle. We didn’t use that."]]), w:[LN(nw(`∠${m("A")} + ∠${m("B")} + ∠${m("C")} = 180°`), { gate:"so", ans:true })] });
    if(set.what) add("size", "No numbers", "Look back at the lines of the proof.", { ask:askD("The proof never used the size of an angle. What does that mean?", [["It works for every triangle", Yes("nothing in it depends on this one.")], ["It isn’t finished: it needs the sizes", "Sizes would make it true for one triangle only."], ["It works only for this triangle", "Which step needs this triangle, and no other?"]]), w:[LN("No sizes used: true for every triangle", { gate:"size" })] });
    add("live", "Explore", "Pull any corner. The reason never breaks.", liveS());
  }
  function stepsPoss(add, q, R, set){
    const { t, s, yes } = R, L = t.map(dg), W = yes ? ["Yes", "No"] : ["No", "Yes"], big = t[0], two = t[0] + t[1], need = 180 - two;
    add("call", "Can it be done?", "Try to picture it before you add.", { ask:ordA(holdA(`Can a triangle have angles of ${L[0]}, ${L[1]} and ${L[2]}?`, W), ["Yes", "No"]) });
    add("show", "Put them side by side", "", { dur:3600, lin:.1, say:yes ? `${L.join(" + ")} = 180°. They fit along the line exactly.` : s > 180 ? `${L.join(" + ")} = ${dg(s)}. They go past the line.` : `${L.join(" + ")} = ${dg(s)}. They leave a gap of ${dg(180 - s)}.`, tipNow:() => `${yes ? "Yes" : "No"}.${verdict("call", vw(W), "a")}`, w:[LN(nw(`${L.join(" + ")} = ${dg(s)}`)), LN(yes ? "Yes: it can be made" : "No: it can’t be made", { ans:true, end:true })] });
    if(yes){ const u = t[1] + R.du; add("fix", "Change one", `${L[0]} stays as it is.`, { ask:numA(`Keep ${L[0]}, and change ${L[1]} to ${dg(u)}. What does the third angle have to be?`, 180 - big - u, `180° − ${L[0]} − ${dg(u)} = ${dg(180 - big - u)}.`, [[t[2], `Then the total would be ${dg(180 + R.du)}.`], [t[2] + R.du, `Then the total would be ${dg(180 + 2 * R.du)}.`]], "°", { ms:1500 }), w:[LN(nw(`180° − ${L[0]} − ${dg(u)} = ${dg(180 - big - u)}`), { gate:"fix" })] }); }
    else add("fix", "Put it right", `${L[0]} and ${L[1]} stay as they are.`, { ask:numA(`Keep ${L[0]} and ${L[1]}. What does the third angle have to be?`, need, `180° − ${L[0]} − ${L[1]} = ${dg(need)}.`, [[two, "That is the first two together."], [t[2], `That is the one that ${s > 180 ? "went past the line" : "left a gap"}.`], [180 - big, `Take away ${L[1]} as well.`]], "°", { ms:1500 }), w:[LN(nw(`180° − ${L[0]} − ${L[1]} = ${dg(need)}`), { gate:"fix" })] });
    if(set.what) add("free", "How many can you choose?", "Try it: choose one, choose another, and then …", { ask:askD("How many angles of a triangle can you choose freely?", [["Two: then the third one is decided", Yes("it has to be what is left of 180°.")], ["Three", "The third one has no choice left."], ["One: then the other two are decided", "Lots of pairs could make up the rest."]]), w:[LN("Choose two, and the third is decided", { gate:"free" })] });
    add("live", "Explore", "Choose two angles.", liveS());
  }
  function stepsWho(add, q, R, set){
    const { A, N, m } = R;
    add("who", "Who has proved it?", "A proof has to work for every triangle.", { ask:askD("Four students say that the angles of every triangle add to 180°. Who has <b>proved</b> it?", [
      ["Cam: “I drew a line parallel to one side, and used alternate angles.”", Yes("that reason works for any triangle at all.")],
      ["Ava: “I tore up five triangles. The corners always fit.”", "Five isn’t every triangle, and “fit” is only as good as your eyes."],
      ["Ben: “I measured 40 triangles. The mean was 180.1°.”", "It is good evidence. But 40 isn’t every triangle, and he didn’t get 180."],
      ["Dee: “In an equilateral triangle, 3 × 60° = 180°.”", "That is only one kind of triangle."]], { n:4 }), w:[LN("Cam has a proof", { gate:"who", ans:true })] });
    add("ava", "Ava tore up triangles", "Look at the two halves.", { ask:askD("One of these is exactly 180°, and the other is 178°. Can you tell which is which?", [["No: both look straight", Yes("so “it fits” can’t tell 178° from 180°.")], ["The one on the left is 178°", "Look again when the numbers come. Were you sure, or did you guess?"], ["The one on the right is 178°", "It is. Were you sure, or did you guess?"]], { ms:1100 }), w:[LN("Ava: it looks right, but only looks", { gate:"ava" })] });
    add("dee", "Dee used one kind", "Which triangles does her reason cover?", { ask:askD("What is wrong with Dee’s reason?", [["It is about equilateral triangles only", Yes("and we know that 60° because the sum is 180°. She used what she wanted to prove.")], ["3 × 60° isn’t 180°", "It is. The sum is right. The reason isn’t enough."], ["Nothing: one example is enough", "One example shows that it can happen, not that it must."]]), w:[LN("Dee: one kind of triangle isn’t all", { gate:"dee" })] });
    add("cam", "Cam gave a reason", "Look for the part that needs this triangle.", { ask:askD(`Pull ${N("C")} somewhere else. Which part of Cam’s reason stops working?`, [["None of it", "Right: the line can always be drawn, and the angles always match."], ["The parallel line", "Draw it through the new C. There is always one."], ["The straight line", "It is still straight."]], { ms:6200 }), w:[LN("Cam: it works for every triangle", { gate:"cam" })] });
    if(set.what) add("must", "“Does” and “must”", "What can each kind of reason tell you?", { ask:askD("What does a proof tell you that 40 measured triangles don’t?", [["That it <b>must</b> be 180°, every time", Yes("measuring shows what happens. A proof shows why it has to.")], ["The exact size of each angle", "The proof never used one."], ["Which triangles don’t work", "There aren’t any."]]), w:[LN("Measuring: it does. Proof: it must", { gate:"must" })] });
    add("live", "Explore", "Pull any corner. Cam’s reason never breaks.", liveS());
  }
  function stepsOther(add, q, R, set){
    const { A, N, m } = R, pa = nw("DE ∥ AC"), pb = nw("DF ∥ BC");
    add("line", "Another way in", "", { dur:2600, say:`Choose any point ${nw("D")} on ${N("AB")}. Draw ${pa} and ${pb}.`, tipNow:() => "This time the three angles will meet on a side.", w:[LN(`${pa}, ${pb}`)] });
    add("e1", "The first match", "Slide A along AB.", { ask:askD(`Which angle at ${nw("D")} is equal to ${A("A")}?`, [[An("BDE"), Yes("corresponding angles: slide it along AB, and it fits.")], [An("ADF"), `That one goes with ${A("B")}.`], [An("FDE"), "That is the one in the middle."]], { ms:2000 }), w:[LR(nw("∠BDE = ∠A"), `corresponding angles, ${pa}`, { gate:"e1" })] });
    add("e2", "The second match", "Slide B along AB.", { ask:askD(`${nw("∠ADF = ∠B")}. What is the reason?`, [["Corresponding angles, " + pb, Yes("they are in the same position at the two crossings.")], ["Alternate angles, " + pb, "They are on the same side of AB, so they aren’t alternate."], ["Vertically opposite angles", "They are at two different points."]], { ms:2000 }), w:[LR(nw("∠ADF = ∠B"), `corresponding angles, ${pb}`, { gate:"e2" })] });
    add("e3", "The one in the middle", "What kind of shape is DECF?", { ask:askD(`${nw("∠FDE = ∠C")}. Why?`, [["They are opposite angles of a parallelogram", Yes("both pairs of sides of DECF are parallel.")], ["They are the biggest two angles", "They match, whatever their size."], ["They look equal", "They do. But we want a reason, not a look."]], { ms:2200 }), w:[LR(nw("∠FDE = ∠C"), "opposite angles of parallelogram DECF", { gate:"e3" })] });
    add("sum", "Put them together", "Look at the three angles at D.", { ask:askD(`What do the three angles at ${nw("D")} add to?`, [["180°, because ADB is a straight line", Yes("so the three angles of the triangle add to 180° as well.")], ["360°, because they are at a point", "They are on one side of the line only."], ["180°, because it is a triangle", "That is what we are trying to prove. We can’t use it yet."]], { ms:800 }), w:[LN(SUM3(m, " = 180°"), { gate:"sum", ans:true })] });
    add("mv", "Slide D along AB", "D was any point on AB.", { ask:askD(`Slide ${nw("D")} along ${N("AB")}. What changes?`, [["The places change, but not the angles", Yes("the lines stay parallel, so the angles stay the same.")], ["The three angles change", "They are still equal to the triangle’s angles."], ["Nothing at all", "The lines move, and DECF changes shape."]], { ms:5200 }), w:[LN("Any point on AB will do", { gate:"mv" })] });
    if(set.what) add("same", "Two proofs", "Think back to the line through a corner.", { ask:askD("What do this proof and the one with a line through a corner have in common?", [["Parallel lines bring all three angles to a straight line", Yes("different pictures, and the same idea.")], ["Both of them measure the angles", "Neither of them needs a protractor."], ["Both of them need a special triangle", "They both work for every triangle."]]), w:[LN("Same idea: three angles, one straight line", { gate:"same" })] });
    add("live", "Explore", "Pull any corner. The reason never breaks.", liveS());
  }

  /* ---------------- tab 2: the angle outside ---------------- */
  function stepsExt(add, q, R, set){
    const { a, c, b, e, A, N, T, m } = R, W = [e, b, 180 - a].filter((v, i, L) => L.indexOf(v) === i); if(W.length < 3) W.push(e + 20); const x = An(m("CBD"));
    add("call", "How big?", `${plainT(N("AB"))} goes on past ${plainT(N("B"))}. The angle outside is called an exterior angle.`, { ask:holdA(`${Is("∠" + m("A"), dg(a))} and ${Is("∠" + m("C"), dg(c))}. How big is the exterior angle, ${x}?`, W.map(v => nw(dg(v)))) });
    add("fit", "Bring the two far angles", "", { dur:3400, lin:.1, say:`${A("A")} and ${A("C")} fill it exactly.`, tipNow:() => `${dg(a)} + ${dg(c)} = ${dg(e)}.${verdict("call", vw(W.map(dg)), "a")}`, w:[LN(nw(`${dg(a)} + ${dg(c)} = ${dg(e)}`), { end:true })] });
    add("rule", "Say the rule", "Which two angles filled it?", { ask:askD(`So what is ${x} equal to?`, [[nw(`∠${m("A")} + ∠${m("C")}`), Yes("the two angles that are far from it. They are called the interior opposite angles.")], [nw(`∠${m("A")} + ∠${m("ABC")}`), `${An(m("ABC"))} is right beside it. That one didn’t move.`], [nw(`2 × ∠${m("C")}`), "Only if the two far angles happen to match."]], { ms:700 }), w:[LN(nw(`∠${m("CBD")} = ∠${m("A")} + ∠${m("C")}`), { gate:"rule", ans:true })] });
    if(set.what) add("chk", "Check it another way", "Use the angle beside it.", { ask:numA(`${nw(`∠${m("ABC")} = 180° − ${dg(a)} − ${dg(c)} = ${dg(b)}`)}. What does the straight line ${N("ABD")} say about ${x}?`, e, `180° − ${dg(b)} = ${dg(e)}. The two ways agree.`, [[b, "Those two are beside each other. They add to 180°."], [360 - b, "That is the full turn, with this angle taken out."], [180 + b, "Take it away from 180°, don’t add it."]], "°", { ms:900 }), w:[LN(nw(`180° − ${dg(b)} = ${dg(e)}`), { gate:"chk" })] });
    add("live", "Explore", "Pull any corner.", liveS());
  }
  function stepsExtp(add, q, R, set){
    const { A, N, m } = R, x = An("CBD"), W = [nw("∠A + ∠C"), nw("∠A + ∠ABC"), nw("180° − ∠A")], par = nw("BE ∥ AC");
    add("call", "Which one always works?", "Try to picture it with a different triangle.", { ask:holdA(`Pull ${N("C")} anywhere you like. Which of these is <b>always</b> equal to ${x}?`, W) });
    add("fit", "Bring the two far angles", "", { dur:3400, lin:.1, say:`${A("A")} and ${A("C")} look as if they fill it.`, tipNow:() => "It looks right. Now we need a reason.", w:[LN("It looks like ∠A + ∠C", { end:true })] });
    add("line", "Draw one line", "", { dur:1700, say:`Draw ${par}. It cuts the exterior angle into two parts.`, tipNow:() => `${plainT(x)} is now ${plainT(An("CBE"))} and ${plainT(An("EBD"))}.`, w:[LN(par)] });
    add("a1", "The top part", "Where do the two angles sit?", { ask:askD(`${nw("∠CBE = ∠C")}. What is the reason?`, [["Alternate angles, " + par, Yes("they are between the parallel lines, on opposite sides of BC.")], ["Corresponding angles, " + par, "Corresponding angles are in the same position at each crossing. These are on opposite sides of BC."], ["Angles on a straight line", "They are at two different points."]], { ms:2200 }), w:[LR(nw("∠CBE = ∠C"), `alternate angles, ${par}`, { gate:"a1" })] });
    add("a2", "The lower part", "Slide it along the line.", { ask:askD(`${nw("∠EBD = ∠A")}. What is the reason?`, [["Corresponding angles, " + par, Yes("slide it along AB, and it fits.")], ["Alternate angles, " + par, "They are on the same side of AB, so they aren’t alternate."], ["Vertically opposite angles", "They are at two different points."]], { ms:2000 }), w:[LR(nw("∠EBD = ∠A"), `corresponding angles, ${par}`, { gate:"a2" })] });
    add("sum", "Put them together", "The two parts make the whole.", { ask:askD(`So what is ${x}?`, [[nw("∠A + ∠C"), Yes("the two parts are the two far angles.")], [nw("∠A + ∠ABC"), "The angle ABC is beside it, not part of it."], ["180°", "That is the exterior angle and the one beside it together."]], { ms:700 }), tipNow:() => `The two far angles.${verdict("call", { a:"∠A + ∠C", b:"∠A + ∠ABC", c:"180° − ∠A" }, "a")}`, w:[LN(nw("∠CBD = ∠A + ∠C"), { gate:"sum", ans:true })] });
    if(set.what) add("two", "A second proof", "No new line this time.", { ask:askD(`${nw("∠ABC + ∠CBD = 180°")}, and ${nw("∠ABC + ∠A + ∠C = 180°")}. What do those two lines tell us?`, [[nw("∠CBD = ∠A + ∠C"), Yes("take ∠ABC away from both, and the same amount is left.")], [nw("∠CBD = ∠ABC"), "Only when both of them are 90°."], ["Nothing new", "They both have ∠ABC in them, and the same total."]], { ms:800 }), w:[SENT(`${nw("180° − ∠ABC")} is both of them`, { gate:"two" })] });
    if(set.tem) add("tem", "Is Mia right?", "Which angle does the straight line make?", { ask:askD(`Mia says: “The exterior angle at B is everything outside the triangle: 360° − ∠ABC.” Is she right?`, [["No: it is between one side and the next side carried on", Yes("so it makes a straight line with the angle inside, not a full turn.")], ["Yes: exterior means outside", "It does. But this name is only for the angle beside the inside one."]]) });
    add("pull", "Pull C anywhere", "Does the reason need this triangle?", { ask:askD(`Pull ${N("C")} somewhere else. Which step stops working?`, [["None of them", "Right: we can always draw the line, and the two parts always match."], ["The parallel line", "Draw it again through B. There is always one."], ["The corresponding angles", "They match whenever the lines are parallel."]], { ms:6200 }), w:[LN("It works for every triangle", { gate:"pull" })] });
    add("live", "Explore", "Pull any corner.", liveS());
  }
  function stepsBack(add, q, R, set){
    const { e, c, a, b, A, N, m } = R, x = An("CBD"), t0 = [55, 60], pic = k => { const F = outB(...t0, 6, 3); F.nm = {}; F.an = k === 0 ? { CBD:{ c:FC.x, f:.3 } } : k === 1 ? { ABC:{ c:FC.x, f:.3, rf:1 } } : {}; if(k === 1) { F.seg = ["AB", "BC", "CA"]; delete F.p.D; } if(k === 2){ const u = dirP(F.p.C, F.p.B); F.p.E = add2(F.p.B, u, 2.6); F.seg.push("BE"); F.an = { EBD:{ c:FC.x, f:.3 } }; } F.no = "DE"; return thumbF(F, { m:k === 1 ? .36 : .16, alt:["The angle between BC and AB carried on past B", "The whole of the outside at B", "The angle between two sides, both carried on past B"][k] }); };
    add("spot", "Which one is it?", "One side is carried on. The other side isn’t.", { ask:Object.assign({ q:`Which picture shows an <b>exterior angle</b> at ${N("B")}?`, ms:400, sml:1 }, optsL([["", Yes("it is between a side and the next side carried on. It makes a straight line with the angle inside."), pic(0)], ["", "That is the whole of the outside: a reflex angle.", pic(1)], ["", "Both sides are carried on here. That one is vertically opposite the angle inside, so it is equal to it.", pic(2)]])), w:[LN("Exterior + the angle inside = 180°", { gate:"spot" })] });
    add("how", `Find ${plainT(A("A"))}`, "The two far angles make the exterior angle.", { ask:askD(`${Is(plainT(x), dg(e))} and ${Is("∠C", dg(c))}. How do we find ${A("A")}?`, [[nw(`${dg(e)} − ${dg(c)}`), Yes(`${dg(a)} and ${dg(c)} together make ${dg(e)}.`)], [nw(`180° − ${dg(e)}`), `That gives ${An("ABC")}, the angle beside it.`], [nw(`${dg(e)} + ${dg(c)}`), `${A("A")} and ${A("C")} together only make ${dg(e)}.`]], { ms:1500 }), w:[LR(nw(`∠A = ${dg(e)} − ${dg(c)} = ${dg(a)}`), `exterior angle of △${nw("ABC")}`, { gate:"how", ans:true })] });
    add("last", "The angle beside it", "Use the straight line.", { ask:numA(`How big is ${An("ABC")}?`, b, `180° − ${dg(e)} = ${dg(b)}.`, [[e, "Those two are beside each other. They add to 180°."], [180 - a, `Use the straight line ${nw("ABD")}.`], [a, "That one is far away from it."]], "°", { ms:800 }), w:[LR(nw(`∠ABC = 180° − ${dg(e)} = ${dg(b)}`), "angles on a straight line", { gate:"last" })] });
    add("chk", "Check all three", "", { dur:1100, say:nw(`${dg(a)} + ${dg(b)} + ${dg(c)} = 180°`) + ". It fits.", tipNow:() => "The three angles inside still have to add to 180°.", w:[LN(nw(`${dg(a)} + ${dg(b)} + ${dg(c)} = 180° ✓`))] });
    if(set.what) add("lim", "How big could it be?", `${plainT(x)} stays the same.`, { ask:askD(`Keep ${Is(plainT(x), dg(e))}, and pull ${N("C")}. Could ${A("C")} be ${dg(Math.min(170, e + 10))}?`, [["No: a far angle is always smaller than the exterior angle", Yes(`${A("A")} has to have some of the ${dg(e)} as well.`)], ["Yes: pull C close to AB", `${A("A")} and ${A("C")} share ${dg(e)}. Neither one can have more.`], ["Only if the triangle is isosceles", `Then each one would be ${dg(e / 2)}.`]]), w:[LN("Each far angle is less than the exterior angle", { gate:"lim" })] });
    add("live", "Explore", "Pull any corner.", liveS());
  }
  const ASW = { a:"Always", s:"Sometimes", n:"Never" };
  const AXW = [
    { why:["Why is it always bigger?", [["It is ∠A <b>and</b> ∠C together", Yes("∠C is always more than 0°, so there is always some more.")], ["It is outside the triangle", "Being outside doesn’t make an angle bigger."], ["It is always obtuse", "It can be acute, and still be bigger than ∠A."]]], tn:["The exterior angle is bigger than ∠ABC, the angle beside it.", "s", "only when it is more than 90°."] },
    { why:["When is it acute?", [["When ∠ABC, beside it, is obtuse", Yes("the two of them make 180°.")], ["When ∠A is acute", "∠A is acute in both pictures."], ["When the triangle is small", "Size makes no difference to an angle."]]], tn:["The exterior angle and ∠ABC add to 180°.", "a", "they make a straight line."] },
    { why:["When are the two equal?", [["When both of them are 90°", Yes("two equal angles that make a straight line.")], ["When the triangle is isosceles", "That is about the angles inside."], ["When ∠A = ∠C", "Then the exterior angle is twice ∠A."]]], tn:["The exterior angle is equal to ∠A + ∠C.", "a", "the two far angles always fill it."] },
    { why:["Why can it never be smaller?", [["∠C is only one part of it", Yes("∠A is the other part.")], ["∠C is always acute", "It can be obtuse. The exterior angle is still bigger."], ["Exterior angles are always obtuse", "They can be acute."]]], tn:["The exterior angle is smaller than ∠ABC, the angle beside it.", "s", "when it is acute."] },
    { why:["When is it twice ∠A?", [["When ∠A = ∠C", Yes("then the two far angles match, and so do the sides BA and BC.")], ["When ∠A = ∠ABC", "The angle beside it isn’t one of the two far angles."], ["When ∠A is 45°", "Only if ∠C is 45° as well."]]], tn:["The exterior angle is exactly half of ∠C.", "n", "it is always bigger than ∠C."] }
  ];
  function stepsAsx(add, q, R, set){
    const a = R.a, X = AXW[q.c], L = ["a", "s", "n"], W = [ASW[a.r]].concat(L.filter(x => x !== a.r).map(x => ASW[x])), O3 = ["Always", "Sometimes", "Never"];
    add("call", "Always, sometimes or never?", "Try to think of a triangle where it is true, and one where it isn’t.", { ask:ordA(holdA(`“${a.t}”`, W), O3) });
    add("show", a.r === "s" ? "One that is, and one that isn’t" : "Try to break it", "", { dur:a.r === "s" ? 3000 : 5200, lin:.08, say:a.r === "s" ? "It is true of one of these, and not of the other." : a.r === "a" ? "Pull it anywhere. It is true every time." : "Pull it anywhere. It is never true.", tipNow:() => `${ASW[a.r]}.${verdict("call", vw(W), "a")}`, w:[SENT(`“${a.t}”`), LN(ASW[a.r], { ans:true, end:true })] });
    add("why", "Say why", "Think about what the exterior angle is made of.", { ask:askD(X.why[0], X.why[1]), w:[LN(X.why[1][0][0], { gate:"why" })] });
    add("turnB", "Another one", "Always, sometimes or never?", { ask:ordA(askD(`“${X.tn[0]}”`, [[ASW[X.tn[1]], Yes(X.tn[2])]].concat(L.filter(x => x !== X.tn[1]).map(x => [ASW[x], x === "n" ? "Try to find one where it is true." : x === "a" ? "Try to find one where it isn’t true." : "Try to find one that is different."]))), O3), w:[SENT(`“${X.tn[0]}” ${ASW[X.tn[1]]}`, { gate:"turnB" })] });
    add("live", "Explore", "Pull any corner.", liveS());
  }

  /* ---------------- tab 3: four corners ---------------- */
  const SUM4 = (m, t) => nw(`∠${m("A")} + ∠${m("B")} + ∠${m("C")} + ∠${m("D")}${t || ""}`);
  function stepsFour(add, q, R, set){
    const { a, b, c, d, A, N, m } = R, W = ["A full turn", "A straight line", "Three quarters of a turn"], x = "C", k = c, sm = a + b + d;
    add("call", "What will they make?", "Think of a real one, cut out of paper.", { ask:holdA(`Tear off the four corners of ${N("ABCD")}, and put their points together. What do they make?`, W) });
    add("tear", "Tear them off", "", { dur:5200, lin:.08, say:"The four corners go all the way round.", tipNow:() => `A full turn.${verdict("call", vw(W), "a")}`, w:[LN("Together: a full turn", { end:true })] });
    add("half", "How many degrees?", "Two straight lines, back to back.", { ask:askD("How many degrees is a full turn?", [["360°", Yes("two straight lines of 180°.")], ["180°", "That is a straight line: half of a turn."], ["400°", "Four right angles make a full turn, and 4 × 90° = 360°."]], { ms:700 }), w:[LN(SUM4(m, " = 360°"), { gate:"half", ans:true })] });
    add("find", `Find ${plainT(A(x))}`, "What is left of 360°?", { ask:numA(`${Is("∠" + m("A"), dg(a))}, ${Is("∠" + m("B"), dg(b))} and ${Is("∠" + m("D"), dg(d))}. How big is ${A(x)}?`, k, `360° − ${dg(a)} − ${dg(b)} − ${dg(d)} = ${dg(k)}.`, [[sm, `That is the other three together. ${A(x)} is what is left.`], [360 - a - b, `Take away ${A("D")} as well.`], [sm - 180, "Start from 360°, not from 180°."]], "°", { ms:900 }), w:[LN(nw(`∠${m("C")} = 360° − ${dg(sm)} = ${dg(k)}`), { gate:"find" })] });
    if(set.what) add("sq", "Think of a square", "A square is a quadrilateral too.", { ask:askD("How does a square fit with this?", [["Four right angles: 4 × 90° = 360°", Yes("and now we know that the others have the same total.")], ["It doesn’t: a square has 180°", "4 × 90° = 360°."], ["A bigger square has more degrees", "Every square has four angles of 90°."]]), w:[LN(nw("4 × 90° = 360°"), { gate:"sq" })] });
    add("live", "Explore", "Pull any corner.", liveS());
  }
  function stepsCut(add, q, R, set){
    const { A, N, m } = R, W = ["It stays 360°", "It gets bigger", "It gets smaller"];
    add("call", "Pull a corner out", "Nothing else moves.", { ask:holdA(`A square has 4 × 90° = 360°. Pull ${N("C")} away from the middle. What happens to the total?`, W) });
    add("diag", "One cut", "Join two opposite corners.", { ask:askD(`Cut along ${nw("AC")}. What does each piece give us?`, [["Each piece is a triangle, so 180°", Yes("we have proved that already.")], ["Each piece is half, so 90°", "Each piece has three corners of its own."], ["It depends on the size of the piece", "Every triangle has 180°, big or small."]], { ms:1500 }), w:[LN(`${nw("AC")} makes two triangles`, { gate:"diag" })] });
    add("parts", "Do they match up?", "Two triangles have six angles. The shape has four corners.", { ask:askD("Do the six angles of the triangles make the four corners?", [["Yes: ∠A and ∠C are each in two parts", Yes("put the parts together, and you have the four corners. Nothing is left over.")], ["No: six is more than four", "Look at A and at C. How many parts does each one have?"], ["Only if AC cuts ∠A in half", "The parts don’t have to match. They only have to fill the corner."]], { ms:1500 }), w:[LN("6 angles fill the 4 corners", { gate:"parts" })] });
    add("sum", "Put them together", "Two triangles.", { ask:askD("So what do the four angles add to?", [["2 × 180° = 360°", Yes("two triangles, and nothing left over.")], ["180°", "That is only one of the triangles."], ["4 × 180° = 720°", "There are two triangles, not four."]]), tipNow:() => `360°, every time.${verdict("call", vw(W), "a")}`, w:[LN(nw("2 × 180° = 360°"), { gate:"sum", ans:true })] });
    if(set.tem) add("tem", "Is Ben right?", "How many triangles does a big one make?", { ask:askD("Ben says: “A bigger quadrilateral has more degrees.” Is he right?", [["No: big or small, it is two triangles", Yes("and every triangle has 180°.")], ["Yes: there is more room inside", "There is more area. The turns at the corners are the same."]]) });
    if(set.what) add("two", "The other cut", "", { ask:askD(`Cut along ${nw("BD")} instead. What changes?`, [["Nothing: it is two triangles again", "Right: a different pair of triangles, and 2 × 180° again."], ["The total: the pieces have changed size", "Each piece is still a triangle, so 180°."], ["It doesn’t work: BD isn’t a line of symmetry", "The cut only has to make two triangles."]], { ms:1500 }), w:[LN(`${nw("BD")} works too`, { gate:"two" })] });
    add("pull", "Now pull it anywhere", "Does the cut always work?", { ask:askD("Pull any corner, and keep the shape convex. Which step stops working?", [["None of them", "Right: one cut always makes two triangles."], ["The cut", "Join two opposite corners, and it is there again."], ["The 180° in each triangle", "Every triangle has 180°."]], { ms:6000 }), w:[LN("It works for every one of them", { gate:"pull" })] });
    add("live", "Explore", "Pull any corner, even past the diagonal.", liveS());
  }
  function stepsDart(add, q, R, set){
    const { a, b, c, d, A, N, m } = R, W = ["360°", "More than 360°", "Less than 360°"], sm = a + b + d, o = 360 - c;
    add("call", "A corner that points in", `The angle inside at C is more than 180°. It is a reflex angle.`, { ask:holdA(`${nw("ABCD")} is non‑convex: ${N("C")} points in. What do its four angles add to?`, W) });
    add("which", "Which cut?", "Two triangles, and nothing left over.", { ask:askD("Which diagonal cuts it into two triangles?", [[nw("AC"), Yes("it starts at the corner that points in, so it stays inside.")], [nw("BD"), "That one is outside the shape. It cuts nothing."], ["Neither of them", `Try ${nw("AC")}.`]], { ms:1800 }), w:[LN(`${nw("AC")} is inside. ${nw("BD")} isn’t`, { gate:"which" })] });
    add("sumd", "Put them together", "Two triangles again.", { ask:askD("So what do the four angles inside add to?", [["2 × 180° = 360°", Yes("the same as for a convex one.")], ["More, because one of them is so big", "The other three are small. It evens out."], ["2 × 180° + 180°", "There are only two triangles."]]), tipNow:() => `360°, even with a reflex angle.${verdict("call", vw(W), "a")}`, w:[LN(nw("2 × 180° = 360°"), { gate:"sumd", ans:true })] });
    add("find", "Find the reflex angle", "What is left of 360°?", { ask:numA(`${Is("∠A", dg(a))}, ${Is("∠B", dg(b))} and ${Is("∠D", dg(d))}. How big is the angle <b>inside</b> at ${N("C")}?`, c, `360° − ${dg(sm)} = ${dg(c)}.`, [[o, "That is the small angle outside. Inside, it is more than 180°."], [360 - a - b, `Take away ${A("D")} as well.`]], "°", { ms:900 }), w:[LN(nw(`∠C = 360° − ${dg(sm)} = ${dg(c)}`), { gate:"find" })] });
    add("out", "And the small one, outside?", "All the way round C.", { ask:numA(`How big is the small angle outside at ${N("C")}, between ${nw("CB")} and ${nw("CD")}?`, o, `360° − ${dg(c)} = ${dg(o)}.`, [[c - 180, "They make a full turn, not a straight line."], [c, "That is the one inside."], [180 - d, "Use the full turn at C."]], "°", { ms:900 }), w:[LR(nw(`360° − ${dg(c)} = ${dg(o)}`), "angles at a point", { gate:"out" })] });
    if(set.what) add("acc", "Is that an accident?", `Add ${plainT(A("A"))}, ${plainT(A("B"))} and ${plainT(A("D"))}.`, { ask:askD(`${nw(`${dg(a)} + ${dg(b)} + ${dg(d)} = ${dg(sm)}`)}. That is the same as the small angle outside. Will that always happen?`, [["Yes: both are what is left of 360° without ∠C", Yes("the three corners and the small angle outside each go with ∠C to make 360°.")], ["No: only for these numbers", "Try it with other numbers. Both of them are 360° − ∠C."], ["Only when the shape folds in half", "Nothing here needs it to fold."]]), w:[LN(nw("∠A + ∠B + ∠D = the angle outside at C"), { gate:"acc" })] });
    add("live", "Explore", "Pull any corner.", liveS());
  }
  function stepsCross(add, q, R, set){
    const W = ["360°: she counted some extra angles", "720°: four triangles have more than two", "Both: it depends on how you cut it"];
    add("call", "720° or 360°?", "They can’t both be right.", { ask:holdA("Mia cuts along <b>both</b> diagonals. She gets four triangles, and 4 × 180° = 720°. One cut gave us 360°. Which is right?", W), w:[LN("Four triangles: 4 × 180° = 720°")] });
    add("extra", "Look at the four triangles", "Which of their angles aren’t corners of the shape?", { ask:askD("Which angles did she count that aren’t at the corners?", [["The four where the cuts cross", Yes("they belong to the triangles, but not to the corners.")], ["The parts at A and C", "Those fill the corners of the shape. We need them."], ["None: they are all needed", "Look in the middle."]], { ms:900 }), tipNow:() => `She counted extra angles.${verdict("call", { a:"360°", b:"720°", c:"both" }, "a")}`, w:[LN("The four in the middle aren’t corners", { gate:"extra" })] });
    add("take", "Take them away", "All the way round a point.", { ask:askD("How much do the four in the middle add to?", [["360°: a full turn", Yes("720° − 360° = 360°. Both ways agree.")], ["180°: a straight line", "They go all the way round, not halfway."], ["720°: all of it", "Then nothing would be left for the corners."]], { ms:900 }), w:[LN(nw("720° − 360° = 360°"), { gate:"take", ans:true })] });
    add("any", "Does it have to be the crossing?", "Join the four corners to another point inside.", { ask:askD("Use <b>any</b> point inside, in place of the crossing. Does it still work?", [["Yes: four triangles, take away one full turn", Yes("wherever the point is, the angles round it make 360°.")], ["No: the point has to be on both diagonals", "Count the triangles again. There are still four."], ["Only if the point is in the middle", "The angles round any point make a full turn."]], { ms:3600 }), w:[LN("Any point inside: 720° − 360°", { gate:"any" })] });
    add("side", "Put it on a side", "Count the triangles again.", { ask:askD("Now put the point on a <b>side</b>. How many triangles are there, and what do we take away?", [["3 triangles, and take away 180°", Yes("540° − 180° = 360°. The angles at the point make a straight line.")], ["4 triangles, and take away 360°", "One of the four has been squashed flat."], ["3 triangles, and take away 360°", "On a side, the angles at the point only go halfway round."]], { ms:2400 }), w:[LN(nw("540° − 180° = 360°"), { gate:"side" })] });
    if(set.what) add("crn", "Put it on a corner", "Slide it along the side to A.", { ask:askD("Slide it to a <b>corner</b>. What is left?", [["2 triangles, and nothing to take away", Yes("2 × 180° = 360°. That is the one cut that we started with.")], ["1 triangle", "The corner joins to the corner opposite. That makes two."], ["2 triangles, and take away 180°", "The angles there are part of the shape’s own corner."]], { ms:2000 }), w:[LN(nw("2 × 180° = 360°"), { gate:"crn" })] });
    add("live", "Explore", "Move the point, or pull a corner.", liveS());
  }

  /* ---------------- tab 4: find it, and say why ---------------- */
  /* the reasons to choose from: in full at Sweet and Mild, by name after that */
  const factA = (q, l, full, o) => { const T = r => full ? RZ[r].full : cap(RZ[r].t); return askD(q, [[T(l.r), Yes(l.yes || (full ? "that is the one we need here." : low1(RZ[l.r].full)))]].concat(l.w.map(([r, why]) => [T(r), why])), Object.assign({ ms:l.vis ? 2600 : 500 }, o || {})); };
  const unitX = b => b.x.u || "°";
  const endV = /(^|=)\s*[\d.]+\s*(°|cm)?$/, lineOf = (l, u) => l.st ? l.v == null || endV.test(plainT(l.st)) ? l.st : `${l.st} = ${vs(l.v, 1)}${u}` : `x = ${vs(l.v, 1)}${u}`;
  function keepStep(add, b){ const k = b.keep; if(!k) return; const hap = /happen to x/.test(k.q); add("keep", hap ? "What must happen?" : "What must stay true?", "Hold the facts still, and let the figure change.", { ask:askD(k.q, [[k.a[0], Yes(k.a[1])]].concat(k.w), { ms:2600 }), w:[LN(hap ? k.a[0].replace(/^It /, "x ") : `Must be true: ${/^</.test(k.a[0]) ? k.a[0] : low1(k.a[0])}`, { gate:"keep" })] }); }
  function stepsOne(add, q, R, set){
    const b = R.b, l = b.links[0], u = unitX(b), full = q.l === "sweet" || q.l === "mild" || q.own;
    add("f0", "Which fact?", "Look at what is marked, and at where x is.", { ask:factA("Which fact gives x in one step?", l, full), w:[LN(RZ[l.r].full, { gate:"f0" })] });
    add("v0", "Find x", l.st || l.r === "rP" ? "Use the fact." : "They match.", { ask:numA("So how big is x?", l.v, l.st ? `${plainT(l.st)} = ${vs(l.v, 1)}${u}.` : `x = ${vs(l.v, 1)}${u}.`, l.vw, u, { ms:800 }), w:[LR(nw(lineOf(l, u)), rzW(l.r, l.rp), { gate:"v0", ans:true })] });
    if(set.tem && (q.f === "iso1" || q.f === "isoS")) add("tem", "Is Mia right?", "Turn it round in your head.", { ask:askD("Mia says: “The equal angles are always the two at the bottom.” Is she right?", [["No: they are the ones opposite the equal sides", Yes("turn the triangle, and they come with it.")], ["Yes: that is what “base angles” means", "The base is the side that isn’t marked, wherever it is."]]) });
    if(set.what) keepStep(add, b);
    add("live", "Explore", "Change the figure. The fact still holds.", liveS());
  }
  function stepsChain(add, q, R, set){
    const b = R.b, u = unitX(b), n = b.links.length;
    b.links.forEach((l, i) => {
      const last = i === n - 1; add("f" + i, last ? "Now x" : i ? "What next?" : "What first?", last ? "Use what you have found." : "What do the marks tell us?", { ask:factA(l.ask, l, false), w:last ? [] : [LR(l.st, rzW(l.r, l.rp), { gate:"f" + i })] });
      if(last) add("v" + i, "How big is x?", RZ[l.r].full, { ask:numA("So how big is x?", l.v, `${plainT(l.st)} = ${vs(l.v, 1)}${u}.`, l.vw, u, { ms:800 }), w:[LR(nw(lineOf(l, u)), rzW(l.r, l.rp), { gate:"v" + i, ans:true })] });
    });
    if(set.what) keepStep(add, b);
    add("live", "Explore", "Change the figure. The same reasons still work.", liveS());
  }
  function stepsCan(add, q, R, set){
    const k = R.k, m = R.m, W = k.no ? ["No: there isn’t enough", "Yes"] : ["Yes", "No: there isn’t enough"], x = "°";
    add("call", "Is there enough?", "Use the marks, not the looks.", { ask:ordA(holdA(`${k.giv(m)} Can we work out x?`, W), ["Yes", "No: there isn’t enough"]), w:[SENT(k.giv(m))] });
    add("show", "Pull it, and see", "", { dur:4600, lin:.08, say:k.say(m), tipNow:() => `${k.no ? "No" : "Yes"}.${verdict("call", vw(W.map(s => s.split(":")[0])), "a")}`, w:[LN(k.no ? "x can change: not enough" : "x can’t change: enough", { end:true })] });
    if(k.no) add("settle", "What would settle it?", `It looks like ${/^a /.test(k.look) ? k.look : "an isosceles triangle"}. Looking isn’t enough.`, { ask:askD("Which one more fact would let us work out x?", [[k.st(m)[0], Yes(k.st(m)[1])]].concat(k.sw(m)), { ms:900 }), w:[LN(`Now we are told: ${/^</.test(k.st(m)[0]) ? k.st(m)[0] : low1(k.st(m)[0]).replace(/^that /, "")}`, { gate:"settle" })] });
    add("v0", "Find x", k.no ? "Now there is enough." : "Use the marks.", { ask:numA("So how big is x?", k.v, low1(RZ[k.r].full), k.vw, x, { ms:900 }), w:[LR(nw(`x = ${dg(k.v)}`), rzW(k.r, k.rp(m)), { gate:"v0", ans:true })] });
    if(set.what) add("must", "Looks and facts", "What can a picture tell you?", { ask:askD(`When can you say that two sides are ${k.k === "par" ? "parallel" : "equal"}?`, [["When they are marked, or when you have a reason", Yes(`they can look ${k.k === "par" ? "parallel" : "equal"} and be a little bit out.`)], [`When they look ${k.k === "par" ? "parallel" : "equal"}`, "In this picture you could be wrong by one degree, and not see it."], ["When you measure them on the page", "Measuring is never exact, and the drawing may not be to scale."]]), w:[LN("Marks and reasons, not looks", { gate:"must" })] });
    add("live", "Explore", k.no ? "Pull a corner. Then mark the sides, and pull it again." : "Pull a corner. The marks stay true.", liveS());
  }
  function stepsAlg(add, q, R, set){
    const g = R.g, u = g.cm ? "\u00a0cm" : "°", l = { r:g.r, yes:ALY[g.r], w:ALW[g.r].map(r => [r, { tri:"There is a faster way: look at the angle outside, or at how many corners there are.", line:"The angles with x in them aren’t on one straight line.", vert:"They aren’t opposite each other at a crossing.", quad:"This figure has three corners.", iso:"No sides are marked as equal.", triExt:"No side is extended here.", equi:"Only two sides are marked as equal.", isoS:"That goes from equal angles to equal sides. Here we know the sides.", pA:g.r === "coint" ? "Those two are beside each other, not across." : "No sides are marked as parallel.", point:"The four angles are at four different corners.", coint:"That is for two angles beside each other. These are across from each other.", kA:"It is a parallelogram, not a kite.", alt:"They are on the same side of the line that crosses, so they aren’t alternate.", pD:"The two expressions are on sides, not on diagonals.", rS:"Nothing says that all four sides are equal." }[r]]) };
    if(g.r === "quad") l.w[0][1] = "This figure has four corners."; if(g.r === "triExt") l.w[0][1] = "One of the angles is outside the triangle.";
    add("f0", "Which fact?", g.cm ? "Which sides have x in them?" : "Where are the angles with x in them?", { ask:factA(g.cm ? "Which fact connects the two sides?" : g.S.length > 2 ? "Which fact connects all of these angles?" : "Which fact connects the two angles?", l, true), w:[LN(RZ[g.r].full, { gate:"f0" })] });
    add("eq", "Write it as an equation", "Say the fact, with x in it.", { ask:askD("Which equation says that?", [[nw(g.eq), Yes("that is the fact, in symbols.")]].concat(g.ew.map(([t, w]) => [nw(t), w]))), w:[LR(nw(g.eq), rzW(g.r, { t:"ABC", q:"ABCD", par:"AB ∥ DC" }), { gate:"eq" })] });
    add("v0", "Solve it", "Do the same to both sides.", { ask:numA("What is x?", g.x, `${g.ls.join(", then ")}.`, g.xw, "", { ms:700 }), w:g.ls.map(t => LN(nw(t), { gate:"v0", ans:/^x = |so x = /.test(t) })) });
    const [z, k, c0] = g.S[g.big], v = k * g.x + c0; add("size", "Go back to the figure", "x isn’t the answer yet.", { ask:numA(g.cm ? `How long is ${nw(z)}?` : `How big is the angle marked ${nw(exL(k, c0))}?`, v, k === 1 && !c0 ? `it is x.` : `${k > 1 ? `${k} × ${g.x}` : g.x}${c0 > 0 ? ` + ${c0}` : c0 < 0 ? ` ${MINUS} ${-c0}` : ""} = ${v}.`, [[g.x, k === 1 && !c0 ? "" : "That is x. Put it into the expression."], [k * g.x, c0 ? "There is something to add or take away as well." : ""], c0 ? [k * g.x - c0, c0 > 0 ? `Add the ${c0}, don’t take it away.` : `Take away the ${-c0}, don’t add it.`] : [(k + 1) * g.x, `That would be ${k + 1} × ${g.x}.`]].filter(t => t[1]), u, { ms:700 }), w:[LN(nw(`${g.cm ? z : exT(k, c0)} = ${v}${u}`), { gate:"size" })] });
    add("chk", "Check it", "", { dur:1000, say:`${g.chk.split(", and ").map(nw).join(", and ")}. It fits.`, tipNow:() => "A check takes a few seconds, and finds most mistakes.", w:[SENT(tie(`Check: ${g.chk} ✓`))] });
    add("live", "Explore", "Try other values of x.", liveS());
  }
  const wkRow = (t, i, cls) => `<div class="wk${cls || ""}"><b>${i + 1}</b><span>${/</.test(t[0]) ? t[0] : nw(t[0])}${t[1] ? ` <span class="rsn">(${t[1]})</span>` : ""}</span></div>`;
  function stepsFlaw(add, q, R, set){
    const w = R.w, m = R.m, b = R.b, L = w.ln(m, b), last = b.links[b.links.length - 1], v = last.v;
    const lo = i => `<b>${i + 1}.</b>\u2002${/</.test(L[i][0]) ? L[i][0] : nw(L[i][0])}${L[i][1] ? ` <span class="rsn">(${L[i][1]})</span>` : ""}`, lt = i => `Line ${i + 1}: ${plainT(L[i][0])}${L[i][1] ? ` (${L[i][1]})` : ""}.`;
    add("read", `${w.who}’s working`, "Read one line at a time. Ask why, each time.", { ask:ordA(askD(`${w.who} is finding x. Which line goes wrong first?`, [[lo(w.bad), Yes(w.bad ? "everything before it is right." : "it is wrong, and the other two lines follow from it.")]].concat([0, 1, 2].filter(i => i !== w.bad).map(i => [lo(i), w.ot[i]]))), [0, 1, 2].map(lo)), w:[{ sent:() => `<div class="wkT">${L.map((t, i) => wkRow(t, i, told("read") && i === w.bad ? " bad" : "")).join("")}</div>`, tab:true }] });
    add("why", "What is wrong with it?", lt(w.bad), { ask:askD(`What is wrong with line ${w.bad + 1}?`, w.why(m).map((z, i) => i ? z : [z[0], Yes(z[1])])), w:[LN(w.why(m)[0][0], { gate:"why" })] });
    const lk = b.links.filter(l => l.r), one = lk.length === 1, ln = lk[lk.length - 1];
    add("fixf", "Put it right", RZ[ln.r].full, { ask:numA("So how big is x?", v, `${plainT(lineOf(ln, "°"))}.`, w.fix, "°", { ms:900 }), w:lk.slice(0, -1).filter(l => l.st && !/^Look/.test(l.st)).map(l => LR(l.st, rzW(l.r, l.rp), { gate:"fixf" })).concat([LR(nw(lineOf(ln, "°")), rzW(ln.r, ln.rp), { gate:"fixf", ans:true })]) });
    if(set.what) add("must", "Why it matters", "What if the numbers had been different?", { ask:askD(`${w.who} was ${dg(Math.abs(v - w.fix[0][0]))} out this time. Why does the <b>reason</b> matter?`, [["A wrong reason can be nearly right once, and far out the next time", Yes("a right reason works every time.")], ["It doesn’t, if the answer is close", "Change the numbers, and it won’t be close."], ["Reasons are only for marks in a test", "The reason is how you know that you are right."]]), w:[LN("The reason is how you know", { gate:"must" })] });
    add("live", "Explore", "Change the numbers. The right reason still works.", liveS());
  }
  function stepsWays(add, q, R, set){
    const w = R.w, b = R.b, L = b.links, v = L[L.length - 1].v, u = "°";
    add("one", `${w.who}’s way`, "", { dur:1000, say:`${w.who} has found x: it is ${dg(v)}. Read the reasons.`, tipNow:() => "Every line has a reason.", w:[SENT(`<b>${w.who}’s way</b>`)].concat(L.map((l, i) => LR(i === L.length - 1 ? nw(lineOf(l, u)) : l.st, rzW(l.r, l.rp)))) });
    R.two.forEach((t, i) => add("t" + i, i ? "And then?" : "Another way", i ? "Use what you have just found." : "Use a different fact.", { ask:factA(t.q, Object.assign({ yes:/\d°$/.test(plainT(t.st)) ? `${plainT(t.st)}.` : null }, t), false, { ms:900 }), w:(i ? [] : [SENT("<b>Another way</b>", { gate:"t0" })]).concat([LR(t.st, rzW(t.r, t.rp), { gate:"t" + i, ans:i === R.two.length - 1 })]) }));
    add("same", "Two ways, one answer", `Both ways give ${dg(v)}.`, { ask:askD("Could two correct ways ever give different answers?", [["No: x has only one size", Yes("if two ways disagree, one of them has a mistake in it.")], ["Yes: the longer way is less exact", "Nothing is measured, so nothing gets less exact."], ["Yes: it depends on the reasons", "The reasons are different, but the angle is the same angle."]]), w:[LN("Two ways that agree: a good check", { gate:"same" })] });
    if(set.what) keepStep(add, b);
    add("live", "Explore", "Change the numbers. Both ways still work.", liveS());
  }

  /* =====================================================================
     THE PICTURES. One function for each kind of question: k = the step, G.e = how far it has gone. It says what the picture is (st), and drawS draws it
     ===================================================================== */
  const rvE = (k, id) => rv(k, id) * (k === IDX[id] ? G.e : 1), at01 = (k, id, a, b) => !atS(k, id) ? 0 : isS(k, id) ? seg(G.e, a || 0, b == null ? 1 : b) : 1;
  const foldF = f => f <= 0 || f >= 1 ? 0 : f < .38 ? ease(f / .38) : f < .62 ? 1 : 1 - ease((f - .62) / .38), PIN = COL.unk;
  const rotP = (p, c, d) => add2(c, turnP(sb(p, c), d)), rotF = (F, d) => d ? mapF(F, p => turnP(p, d)) : F, PL = (F, s) => [...s].map(k => F.p[k]);
  /* the picture gets smaller while a corner is pulled about, and comes back at the end */
  const camW = (t, a, w, b) => t <= 0 ? a : t >= 1 ? b || a : t < .5 ? mixW(a, w, ease(seg(t, 0, .1))) : mixW(w, b || a, ease(seg(t, .88, 1)));
  /* from one set of numbers to the next, with a rest at each */
  function tourN(e, L){ const n = L.length - 1; if(n < 1 || e <= 0) return { v:L[0], i:0, r:1 }; if(e >= 1) return { v:L[n], i:n, r:1 }; const z = e * n, i = Math.floor(z), f = clamp((z - i) / .72, 0, 1); return { v:mixV(L[i], L[i + 1], ease(f)), i:f >= 1 ? i + 1 : i, r:f <= 0 || f >= 1 ? 1 : 0 }; }
  /* where an angle of the figure is on its way to another corner. h:"AC" half a turn about the middle of AC · s:"AB" a slide from A to B */
  function goA(F, z, how, t){ const [h, d] = anF(F, z), p = F.p[z[1]]; if(how.h){ const c = lerp2(F.p[how.h[0]], F.p[how.h[1]], .5); const g = 180 * (how.tw || 1) * t; return { p:rotP(p, c, g), h:h + g, d }; } const a = F.p[how.s[0]], b = F.p[how.s[1]]; return { p:add2(p, sb(b, a), t), h, d }; }
  /* the angles of a triangle in whole degrees, by letter */
  const wh3 = P => { const T = [P.A, P.B, P.C], a = angsOf(T); let w; if(eqAt(T).length || kindA(T) === "r") w = angW(T); else { w = a.map(Math.round); const e = 180 - w[0] - w[1] - w[2]; if(e){ const i = [0, 1, 2].sort((x, y) => e * (a[y] - w[y]) - e * (a[x] - w[x]))[0]; w[i] += e; } } return { A:w[0], B:w[1], C:w[2] }; };

  function drawS(sp, k, b0, st){
    const u = G.u, card = G.card, b = st.sum && !card ? { x:b0.x, y:b0.y, w:b0.w, h:b0.h - u * 2.1 } : b0; if(st.five > 0) fiveS(sp, b0, st.five); if(st.fans) fansS(sp, b0, st); if(st.pair) pairS(sp, b0, st.pair);
    if(!st.win) return; const V = G.V = viewIn(b, st.win), T = p => V.pt(p), o = st.o == null ? 1 : st.o;
    if(st.gh) sp.push(pgS("gh", st.gh.map(T), { c:COL.soft, sw:2, dash:"7 6", o:st.gho == null ? 1 : st.gho, z:1 }));
    let q = {}; (st.F ? [["F", st.F, o]] : []).concat(st.more || []).forEach(([key, F, op], i) => { const z = figS(sp, key, V, F, { o:op == null ? 1 : op, hd:st.hd }); if(!i) q = z; else Object.keys(z).forEach(n => { if(!q[n]) q[n] = z[n]; }); });
    (st.mv || []).forEach((m, i) => { if(!m || !(m.t > 0) || m.o === 0) return; const g = m.g || goA(st.F, m.z, m, m.t), p = T(g.p), r = (m.r || 1.5) * V.s; wedS(sp, "mv" + (m.k || i), p, g.h, g.d, { c:m.c, f:.34, r:Math.min(r, u * 3), o:m.o == null ? 1 : m.o }); if(m.l){ const w = onS(p, g.h + g.d / 2, g.d < 24 ? Math.min(r, u * 3) + u * (i && i === st.mv.length - 1 ? 1.7 : .75) : Math.min(r, u * 3) * (g.d < 34 ? .74 : .58)); sp.push(txS("mvl" + (m.k || i), w[0], w[1] + u * .35, m.l, { fs:Math.min(u * .98, r * .5), c:m.c, fix:true, own:true, z:4, o:m.o == null ? 1 : m.o })); } });
    if(st.base){ const [p, r] = st.base.p.map(T); sp.push(lnS("bs", p, r, st.base.c || COL.line, { sw:Math.max(2.6, u * .17), o:st.base.o == null ? 1 : st.base.o, z:1 })); }
    (st.torn || []).forEach((t, i) => tornS(sp, "tn" + t.k, T(t.p), t.h, t.d, t.r * V.s, { c:t.c, l:t.l, o:t.o, s:i * 2 }));
    if(st.arc){ const c = T(st.arc.p), r = st.arc.r * V.s, h = st.arc.h, d = st.arc.d, z = seg(st.arc.t, 0, 1); if(z > .01){ sp.push(rawS("arc", `<path d="${d >= 359.9 && z >= 1 ? `M${f1(c[0] - r)} ${f1(c[1])}A${f1(r)} ${f1(r)} 0 1 1 ${f1(c[0] + r)} ${f1(c[1])}A${f1(r)} ${f1(r)} 0 1 1 ${f1(c[0] - r)} ${f1(c[1])}Z` : arcQ(c, h, d * z, r)}" fill="none" stroke="${COL.ans}" stroke-width="${f1(Math.max(2.6, u * .18))}"/>`, { z:2 })); const w = onS(c, h + (d >= 359 ? 90 : d / 2), r + u * .95); sp.push(txS("arcl", w[0], w[1] + u * .35, st.arc.l, { fs:u * 1.12, c:COL.ans, z:3, o:z, pri:6, alts:[60, 120, 40, 140, 20, 160].map(g => { const v = onS(c, h + (d >= 359 ? g : d * g / 180), r + u * 1.1); return { x:v[0], y:v[1] + u * .35 }; }) })); } }
    /* a copy on tracing paper: it carries its letters with it, so you can see what landed where */
    if(st.copy && st.copy.o > 0){ const z = st.copy.P.map(T), c = z.reduce((a, p) => [a[0] + p[0] / z.length, a[1] + p[1] / z.length], [0, 0]); sp.push(pgS("cp", z, { fill:"rgba(139,92,246,.2)", c:TRC.eq, sw:Math.max(2.6, u * .18), z:3, o:st.copy.o })); z.forEach((p, i) => { const v = dirP(p, c); sp.push(txS("cl" + i, p[0] + v[0] * u * 1.6, p[1] + v[1] * u * 1.6 + u * .35, st.copy.n[i], { fs:u * .92, c:TRC.eq, o:st.copy.o, fix:true, own:true, z:4 })); }); sp.push(dotS("cpin", T(st.copy.c), TRC.eq, u * .26, { z:4, o:st.copy.o })); }
    if(st.fold && st.fold.f > .001){ const [a, c] = st.fold.line.map(T), d = dirP(a, c), w = Math.cos(Math.PI * st.fold.f), mv = p => { const s = T(p), t = (s[0] - a[0]) * d[0] + (s[1] - a[1]) * d[1], m = [a[0] + d[0] * t, a[1] + d[1] * t]; return [m[0] + (s[0] - m[0]) * w, m[1] + (s[1] - m[1]) * w]; }, pts = st.fold.pts.map(mv), cc = pts.reduce((x, y) => [x[0] + y[0] / pts.length, x[1] + y[1] / pts.length], [0, 0]); sp.push(pgS("fd", pts, { fill:"#ddd6fe", c:TRC.eq, sw:2.6, o:.92, z:3 })); (st.fold.n || []).forEach(([l, p]) => { const s = mv(p), v = dirP(s, cc); sp.push(txS("fl" + l, s[0] + v[0] * u * 1.35, s[1] + v[1] * u * 1.35 + u * .35, l, { fs:u * .92, c:TRC.eq, fix:true, own:true, z:4 })); }); }
    if(st.axis > 0){ const [a, c] = st.axisL.map(T), d = dirP(a, c), g = u * 1.2; sp.push(lnS("ax", [a[0] - d[0] * g, a[1] - d[1] * g], [c[0] + d[0] * g, c[1] + d[1] * g], TRC.eq, { sw:2.2, dash:"7 6", o:st.axis, z:2 })); }
    if(st.pt) sp.push(dotS("pt", T(st.pt), PIN, u * .34, { z:4 }));
    if(st.sum && !card){ const fs = Math.min(u * 1.3, b0.w / (plain(st.sum).length * .56)); sp.push(txS("sum", b0.x + b0.w / 2, b0.y + b0.h - u * .6, st.sum, { fs, c:COL.ink, fix:true, own:true, z:3, o:st.so == null ? 1 : st.so, cnt:true })); }
    if(st.hd){ G.hd = {}; st.hd.forEach(n => { const p = n === "O" ? T(st.pt) : q[n]; if(!p) return; G.hd[n] = p; sp.push(hdlS("h" + n, p, n === "O" ? PIN : TRC.eq, u * .56)); }); }
  }
  /* two figures side by side, or one above the other, with words under each */
  function pairS(sp, b, L){
    const u0 = G.u, wide = b.w > b.h * .95, cw = wide ? b.w / 2 : b.w, ch = wide ? b.h : b.h / 2; L.forEach((z, i) => { if(!(z.o > 0)) return; const x = b.x + (wide ? cw * i : 0), y = b.y + (wide ? 0 : ch * i); G.u = Math.max(10, Math.min(u0, cw / 17)); const V = viewIn({ x:x + cw * .05, y:y + ch * .06, w:cw * .9, h:ch * .74 }, figW([z.F], .1)); figS(sp, "pr" + i, V, z.F, { o:z.o }); G.u = u0; if(z.w){ const lo = Math.max(...Object.values(z.F.p).map(p => V.pt(p)[1])); sp.push(txS("prw" + i, x + cw / 2, Math.min(y + ch * .95, lo + u0 * 2.9), z.w, { cls:"ui", fs:u0 * 1.1, c:z.c, fix:true, own:true, z:4 })); } });
  }
  /* five small triangles, each with the total that was measured */
  function fiveS(sp, b, o){
    const wide = b.w > b.h * 1.15, R_ = wide ? [3, 2] : [2, 2, 1], u0 = G.u; let i = 0; const ch = b.h / R_.length; R_.forEach((n, r) => { const cw = b.w / Math.max(...R_); for(let j = 0; j < n; j++, i++){ const [a, c, s] = FIVE[i], x = b.x + (b.w - n * cw) / 2 + cw * j, y = b.y + ch * r, F = triB(a, c), fs = Math.min(u0 * 1.05, ch * .15); G.u = Math.max(9, Math.min(cw, ch) * .07); figS(sp, "v" + i, viewIn({ x:x + cw * .12, y:y + ch * .1, w:cw * .76, h:ch * .58 }, figW([F], .02)), Object.assign({}, F, { an:{ BAC:{ c:FC.A }, ABC:{ c:FC.B }, ACB:{ c:FC.C } } }), { o, quiet:true }); G.u = u0; sp.push(txS("vt" + i, x + cw / 2, y + ch * .9, `total ${s}°`, { cls:"ui", fs, c:s === 180 ? COL.ans : COL.line, fix:true, own:true, o, z:3 })); } });
  }
  /* corners side by side along a line. L = [[turn, colour, words], …] */
  function fanS(sp, key, c, r, L, o){ let h = 0; const t = o.t == null ? L.length : o.t; sp.push(lnS(key + "b", [c[0] - r * 1.25, c[1]], [c[0] + r * 1.25, c[1]], COL.line, { sw:Math.max(2.6, G.u * .17), o:o.o, z:1 })); L.forEach(([d, col, l], i) => { const z = clamp(t - i, 0, 1); if(z > 0) tornS(sp, key + i, [c[0], c[1] - (1 - ease(z)) * r * .9], h, d, r, { c:col, l:z >= .9 ? l : "", o:(o.o == null ? 1 : o.o) * seg(z, 0, .3), s:i * 2 }); h += d; }); }
  function fansS(sp, b, st){ const f = st.fans, n = f.length, cw = b.w / n; f.forEach((g, i) => { const over = Math.max(0, g.L.reduce((s, z) => s + z[0], 0) - 180), r = Math.min(cw * .39, b.h * (over ? .46 : .56), G.u * 9.5), c = [b.x + cw * (i + .5), b.y + b.h * .5 + r * .42]; fanS(sp, "fn" + i, c, r, g.L, { t:g.t, o:g.o }); if(g.w) sp.push(txS("fw" + i, c[0], c[1] + G.u * (over ? 3.4 : 2.1), g.w, { cls:"ui", fs:G.u * 1.15, c:g.wc || COL.line, fix:true, own:true, z:4, o:g.wo == null ? 1 : g.wo })); if(g.gap){ const s = g.L.reduce((x, z) => x + z[0], 0); sp.push(rawS("gp" + i, `<path d="${arcQ(c, s, 180 - s, r * .8)}L${f1(c[0])} ${f1(c[1])}Z" fill="${PIN}" opacity="${(.2 * g.gap).toFixed(3)}"/>`, { z:1 })); } }); }

  /* ---------------- tab 1 ---------------- */
  const TC = { A:FC.A, B:FC.B, C:FC.C, D:FC.D };
  /* the triangle P with its corners torn off (t) and put on a line under it. When AB is level, A and B slide there, and C turns halfway round */
  function tearSt(P, t, m, o){
    o = o || {}; const lo = Math.min(P.A[1], P.B[1], P.C[1]), s = [dist(P.A, P.B), dist(P.B, P.C), dist(P.C, P.A)], r = o.r || Math.min(2.1, Math.min(...s) * .44), O_ = o.O || [(Math.min(P.A[0], P.B[0], P.C[0]) + Math.max(P.A[0], P.B[0], P.C[0])) / 2, lo - r - 1.15], F = { p:P }, a = anF(F, "BAC"), b = anF(F, "ABC"), c = anF(F, "ACB"), h0 = 0, T = [["A", a, h0], ["B", b, h0 + 180 - b[1]], ["C", c, h0 + a[1]]], z = (i) => ease(seg(t, .12 + i * .24, .5 + i * .24));
    const torn = t <= 0 ? [] : T.map(([l, [h, d], g], i) => { const e = z(i), p0 = add2(P[l], dir(h + d / 2 + 180), .28 * seg(t, 0, .12)); let dh = ((g - h) % 360 + 540) % 360 - 180; return { k:l, p:lerp2(p0, O_, e), h:h + dh * e, d, r, c:TC[l], l:o.words ? o.words[l] : m(l), o:seg(t, 0, .08) }; });
    return { torn, O:O_, r, h0, base:{ p:[add2(O_, dir(h0), -r * 1.35), add2(O_, dir(h0), r * 1.35)], o:seg(t, 0, .15) }, box:[add2(O_, dir(h0), -r * 1.35), add2(O_, dir(h0), r * 1.35), add2(O_, dir(h0 + 90), r)] };
  }
  const winP = (L, m) => figW(L.map(p => Array.isArray(p) ? Object.assign({}, p) : p), m);
  const cor3 = (W, o) => { const r = {}; [["A", "BAC"], ["B", "ABC"], ["C", "ACB"]].forEach(([l, z]) => { if(W[l] != null) r[z] = Object.assign({ l:W[l], c:FC[l], f:.16 }, o && o[l]); }); return r; };
  /* C pulled away from AB, to where the angles are whole numbers again */
  function farC(P){ const h = hdM(P.A, P.B), C = add2(P.C, dir(h + 90), 2.6), F = { p:{ A:P.A, B:P.B, C } }, a = Math.round(szF(F, "BAC")), b = Math.round(szF(F, "ABC")); return Object.assign({}, P, { C:meetF(P.A, add2(P.A, dir(h + a)), P.B, add2(P.B, dir(h + 180 - b))) }); }
  function pTear(k){
    const R = S.R, m = R.m, d = S.q.d || 0, P0 = Object.fromEntries(Object.entries(triF(R.a, R.b, 7.4)).map(([a, p]) => [a, turnP(p, d)])), P1 = farC(P0), up = rvE(k, "pull"), P = up > 0 ? Object.assign({}, P0, { C:lerp2(P0.C, P1.C, up) }) : P0, t = at01(k, "tear", .04, .96), T = tearSt(P, t, m, { O:tearSt(P0, 1, m).O, r:tearSt(P0, 1, m).r }), f = rvE(k, "find"), F = { p:P, nm:{ A:m("A"), B:m("B"), C:m("C") }, fill:["ABC"], seg:["AB", "BC", "CA"], an:{} }, w = wh3(P);
    const st = { F, win:G.card ? winP([P0], .16) : atS(k, "pull") ? mixW(winP([P0, T.box], .07), winP([P0, T.box, P1], .07), ease(seg(up, 0, .35))) : winP([P0, T.box], .07), torn:T.torn, base:t > 0 ? T.base : null, gh:up > .02 ? PL({ p:P0 }, "ABC") : null };
    if(t > 0 && !atS(k, "find")) st.o = lerp(1, .38, seg(t, 0, .15)); if(isS(k, "find")) st.o = lerp(.38, 1, G.e);
    if(atS(k, "find")) F.an = cor3({ A:dg(w.A), B:dg(w.B), C:f > .5 || up > 0 ? dg(w.C) : "?" }, f > .5 ? null : { C:{ c:PIN } });
    if(rvE(k, "half") > 0 && !atS(k, "pull")) st.arc = { p:T.O, r:T.r * 1.16, h:T.h0, d:180, t:rvE(k, "half"), l:"180°" };
    return st;
  }
  /* the proof: a line through a corner. v = the corner it goes through, then the other two in order. t: how much of the line, a and b: the two angles on their way */
  function proofSt(P, v, m, o){
    const F = { p:Object.assign({}, P), nm:Object.fromEntries(Object.keys(Object.assign({ D:0, E:0 }, P)).map(l => [l, m(l)])), fill:["ABC"], seg:["AB", "BC", "CA"], an:{}, ar:{} }, [V, I, J] = v, dI = I + V + J, L = parL(F, v, o.k || 3.4), zI = J + I + V, zJ = I + J + V; void dI;
    if(o.t > 0){ F.p.D = L.D; F.p.E = L.E; F.seg.push([V + "D", { c:PARC, t:o.t }], [V + "E", { c:PARC, t:o.t }]); if(o.t < 1) F.no = "DE"; else { F.ar[V + "E"] = 1; F.ar[I + J] = 1; F.arAt = { [V + "E"]:.62 }; } }
    if(o.show){ F.an[zI] = { c:FC[I], f:.2 }; F.an[zJ] = { c:FC[J], f:.2 }; F.an[I + V + J] = { c:FC[V], f:o.own ? .3 : .2 }; }
    const st = { F, mv:[{ z:zI, h:I + V, t:o.a, c:FC[I], l:m(I), k:"a" }, { z:zJ, h:J + V, tw:-1, t:o.b, c:FC[J], l:m(J), k:"b" }] }; if(o.own > 0) st.mv.push({ g:{ p:P[V], h:anF(F, I + V + J)[0], d:anF(F, I + V + J)[1] }, t:1, o:o.own, c:FC[V], l:m(V), k:"c" }); return st;
  }
  const TOUR3 = [[50, 60], [28, 112], [84, 62], [34, 40], [50, 60]], tri3 = ([a, b]) => { const c = 180 - a - b, k = Math.sin(c * DEG); return triSSq(a, b, 6.6 * Math.min(1, k * 1.5 + .25)); };
  /* AB is as long as w, and stays level */
  function triSSq(a, b, w){ const c = 180 - a - b, h = w * Math.sin(b * DEG) / Math.sin(c * DEG); const P = { A:[-w / 2, 0], B:[w / 2, 0], C:[-w / 2 + h * Math.cos(a * DEG), h * Math.sin(a * DEG)] }; return P; }
  const boxL = L => { const b = []; L.forEach(P => Object.values(P).forEach(p => b.push(p))); return b; };
  function pAlways(k){
    const R = S.R, m = R.m, base = [R.a, R.b], P0 = triSSq(R.a, R.b, 6.6), t = at01(k, "tear", .04, .96), ln = at01(k, "line"), pl = rvE(k, "pull"), T4 = [base].concat(TOUR3.slice(1, 4), [base]), tr = tourN(pl, T4), P = pl > 0 ? tri3(tr.v) : P0, me = at01(k, "meas");
    if(!atS(k, "line")){ const T = tearSt(P0, t, m), st = { F:{ p:P0, fill:["ABC"], seg:["AB", "BC", "CA"] }, win:G.card ? winP([P0], .16) : winP([P0, T.box], .07), torn:T.torn, base:t > 0 ? T.base : null }; st.o = t > 0 ? lerp(1, .38, seg(t, 0, .15)) : 1; if(me > 0){ st.five = seg(me, .4, 1); const f = 1 - seg(me, 0, .4); st.o *= f; st.torn.forEach(z => { z.o = f; }); if(st.base) st.base.o = f; if(f <= 0) return { five:st.five }; } return st; }
    const su = rvE(k, "sum"), st = proofSt(P, "CAB", m, { t:ln, show:1, a:atS(k, "a1") ? rvE(k, "a1") : 0, b:atS(k, "a2") ? rvE(k, "a2") : 0, own:su }), wide = Q => { const L = parL({ p:Q }, "CAB", 3.4); return Object.assign({ D:L.D, E:L.E }, Q); }, W0 = figW([wide(P0)], .06), W1 = figW([wide(tri3(base))], .06); st.win = atS(k, "pull") ? pl > 0 ? camW(pl, W0, winP([boxL(T4.map(tri3).map(wide))], .06), W1) : W0 : W0; st.o = 1;
    if(su > 0) st.sum = `[b]∠A[/] + [t]∠C[/] + [o]∠B[/] = 180°`, st.so = su; return st;
  }
  function pFill(k){
    const R = S.R, m = R.m, { V, I, J } = R, d = S.q.d || 0, P = Object.fromEntries(Object.entries(triF(R.a, R.b, 7)).map(([a, p]) => [a, turnP(p, d)])), st = proofSt(P, V + I + J, m, { t:1, show:1, a:rvE(k, "r1"), b:rvE(k, "r2"), own:rvE(k, "r3") }), r0 = atS(k, "r0") && (rvE(k, "r0") > .5 || k > IDX.r0); if(!r0){ st.F.ar = {}; } st.win = figW([st.F], .08); return st;
  }
  function pPoss(k){
    const R = S.R, t = R.t, C3 = [FC.A, FC.B, FC.C], sh = at01(k, "show", .04, .94), f = rvE(k, "fix"), to = R.yes ? [t[0], t[1] + R.du, 180 - t[0] - t[1] - R.du] : [t[0], t[1], 180 - t[0] - t[1]], w = f > 0 ? mixV(t, to, f) : t, s = t[0] + t[1] + t[2], arr = atS(k, "show") ? sh * 3 : 0, g = { L:w.map((d, i) => [d, C3[i], dg(Math.round(d))]), t:G.card || k === 0 ? 0 : arr };
    if(!atS(k, "show")){ const xs = [-1, 0, 1]; return { more:[], win:{ x0:-6.4, x1:6.4, y0:-2.6, y1:3.6 }, torn:t.map((d, i) => ({ k:"q" + i, p:[xs[i] * 3.9 - 1.1, -1.2], h:0, d, r:2.5, c:C3[i], l:dg(d) })) }; }
    if(sh >= .97){ g.w = f > .5 ? "180°" : dg(s); g.wc = f > .5 || R.yes ? COL.ans : PIN; } if(sh >= .97 && s < 180 && f <= 0) g.gap = 1; return { fans:[g] };
  }
  function pWho(k){
    const R = S.R, m = R.m, P0 = triSSq(R.a, R.b, 6.6), av = isS(k, "ava") ? G.e : 0, rl = rvE(k, "ava");
    if(isS(k, "ava") || isS(k, "dee") && G.e < .5){ const o = isS(k, "ava") ? 1 : 1 - G.e * 2; void av; return { fans:[{ L:[[52, FC.A, "A"], [75, FC.C, "C"], [53, FC.B, "B"]], w:rl > .5 ? "180°" : "", o }, { L:[[62, FC.A, "A"], [49, FC.C, "C"], [67, FC.B, "B"]], w:rl > .5 ? "178°" : "", wc:PIN, o }] }; }
    if(atS(k, "dee") && !atS(k, "cam")){ const P = triSSq(60, 60, 6); return { F:{ p:P, fill:["ABC"], seg:["AB", "BC", "CA"], t:{ AB:1, BC:1, CA:1 }, an:cor3({ A:"60°", B:"60°", C:"60°" }) }, win:figW([{ p:P }], .14), o:isS(k, "dee") ? seg(G.e, .5, 1) : 1 }; }
    if(atS(k, "cam")){ const c = rvE(k, "cam"), T4 = [[R.a, R.b]].concat(TOUR3.slice(1, 4), [[R.a, R.b]]), P = c > 0 ? tri3(tourN(c, T4).v) : P0, st = proofSt(P, "CAB", m, { t:1, show:1, a:1, b:1, own:1 }); const wide = Q => { const L = parL({ p:Q }, "CAB", 3.4); return Object.assign({ D:L.D, E:L.E }, Q); }; st.win = camW(c, figW([wide(P0)], .06), winP([boxL(T4.map(tri3).map(wide))], .06), figW([wide(tri3(T4[0]))], .06)); return st; }
    return { F:{ p:P0, fill:["ABC"], seg:["AB", "BC", "CA"], an:cor3({ A:"", B:"", C:"" }) }, win:figW([{ p:P0 }], .16) };
  }
  function pOther(k){
    const R = S.R, m = R.m, mv = rvE(k, "mv"), P = triF(R.a, R.b, 8.6), f = mv > 0 ? tourN(mv, [[R.f], [.78], [.2], [R.f]]).v[0] : R.f, ln = at01(k, "line"), D = lerp2(P.A, P.B, f), E = lerp2(P.B, P.C, 1 - f), Fp = lerp2(P.A, P.C, f), F = { p:Object.assign({ D, E, F:Fp }, P), nm:{}, fill:["ABC"], seg:["AB", "BC", "CA", ["DE", { c:PARC, t:ln }], ["DF", { c:PARC, t:ln }]], an:{ BAC:{ c:FC.A, f:.2 }, ABC:{ c:FC.B, f:.2 }, ACB:{ c:FC.C, f:.2 } }, ar:{} };
    /* DE ∥ AC, DF ∥ BC */ if(ln >= 1) F.ar = { DE:1, AC:1, DF:2, BC:2 }; else F.no = "EF"; if(!atS(k, "line")){ F.no = "DEF"; F.seg = ["AB", "BC", "CA"]; delete F.p.D; delete F.p.E; delete F.p.F; } F.arAt = { AC:.3, BC:.74 };
    const st = { F, win:figW([{ p:P }], .1), mv:[] }; if(atS(k, "line")) st.mv = [{ z:"BAC", s:"AD", t:rvE(k, "e1"), c:FC.A, l:"A", k:"a", r:1.25 }, { z:"ABC", s:"BD", t:rvE(k, "e2"), c:FC.B, l:"B", k:"b", r:1.25 }, { z:"ACB", h:"CD", t:rvE(k, "e3"), c:FC.C, l:"C", k:"c", r:1.25 }]; const su = rvE(k, "sum"); if(su > 0){ st.sum = `[b]∠A[/] + [t]∠C[/] + [o]∠B[/] = 180°`; st.so = su; } return st;
  }

  /* ---------------- tab 2 ---------------- */
  /* o: fit how far the two far angles have come · t the line BE · a, b its two parts · lab what is written · tr the angles to show */
  function outSt(P0, m, o){
    const P = Object.assign({}, P0), F = { p:P, nm:Object.fromEntries(["A", "B", "C", "D", "E"].map(l => [l, m(l)])), fill:["ABC"], seg:["AB", "BC", "CA", "BD"], an:{}, ar:{} }; if(!P.D) P.D = add2(P.B, dirP(P.A, P.B), 3.6);
    if(o.t > 0){ P.E = add2(P.B, dirP(P.A, P.C), Math.min(4.4, dist(P.A, P.C) * .92)); F.seg.push(["BE", { c:PARC, t:o.t }]); if(o.t < 1) F.no = "E"; else F.ar = { BE:1, AC:1 }; }
    F.an.BAC = { c:FC.A, f:.2, l:o.lab && o.lab.A }; F.an.ACB = { c:FC.C, f:.2, l:o.lab && o.lab.C }; if(o.lab && o.lab.x) F.an.CBD = { c:o.xc || PIN, l:o.lab.x, k:o.a > 0 || o.fit > 0 ? 1.75 : 1.1, f:o.fit > 0 || o.a > 0 ? 0 : .14 }; if(o.lab && o.lab.B) F.an.ABC = { c:COL.line, l:o.lab.B };
    const a = o.a == null ? o.fit || 0 : o.a, b = o.b == null ? o.fit || 0 : o.b; return { F, mv:[{ z:"BAC", s:"AB", t:o.a == null ? ease(seg(a, 0, .55)) : a, o:a > 0 ? 1 : 0, c:FC.A, l:m("A"), k:"a" }, { z:"ACB", h:"CB", t:o.b == null ? ease(seg(b, .4, 1)) : b, o:o.b == null ? b > .38 ? 1 : 0 : b > 0 ? 1 : 0, c:FC.C, l:m("C"), k:"b" }] };
  }
  const outP = (a, c, w) => { const P = triSSq(a, 180 - a - c, w || 6); P.D = [P.B[0] + 3.4, 0]; return P; }, outT = ([a, c]) => { const b = 180 - a - c; return outP(a, c, 6 * Math.min(1, Math.sin(c * DEG) * 1.35 + .1) * (b > 120 ? .8 : 1)); };
  const TOURO = [[50, 60], [28, 40], [70, 75], [36, 100], [50, 60]], turnO = (P, d) => Object.fromEntries(Object.entries(P).map(([a, p]) => [a, turnP(p, d)]));
  function pExt(k){
    const R = S.R, d = S.q.d || 0, P = turnO(outP(R.a, R.c, 6.4), d), f = at01(k, "fit", .04, .94), ck = rvE(k, "chk"), st = outSt(P, R.m, { fit:f, lab:{ A:dg(R.a), C:dg(R.c), x:f >= .97 ? dg(R.e) : "?", B:ck > .5 ? dg(R.b) : "" }, xc:f >= .97 ? COL.ans : PIN }); if(f > 0 && f < 1) st.F.an.CBD.l = ""; st.win = figW([st.F], .1); return st;
  }
  function pExtp(k){
    const R = S.R, m = R.m, base = [R.a, R.c], T4 = [base].concat(TOURO.slice(1, 4), [base]), pl = rvE(k, "pull"), P = pl > 0 ? outT(tourN(pl, T4).v) : outT(base), f = atS(k, "line") ? 0 : at01(k, "fit", .04, .94), ln = at01(k, "line"), st = outSt(P, m, atS(k, "line") ? { t:ln, a:rvE(k, "a2"), b:rvE(k, "a1"), lab:{} } : { fit:f, lab:{} }), su = rvE(k, "sum"); if(!atS(k, "fit")) st.F.an.CBD = { c:PIN, f:.16 };
    const wide = Q => Object.assign({}, Q, { E:add2(Q.B, dirP(Q.A, Q.C), Math.min(4.4, dist(Q.A, Q.C) * .92)) }); st.win = camW(pl, figW([wide(outT(base))], .08), winP([boxL(T4.map(outT).map(wide))], .08)); if(su > 0){ st.sum = "∠CBD = [b]∠A[/] + [t]∠C[/]"; st.so = su; } return st;
  }
  function pBack(k){
    const R = S.R, P = turnO(outP(R.a, R.c, 6.2), S.q.d || 0), h = rvE(k, "how"), l = rvE(k, "last"), st = outSt(P, R.m, { lab:{ x:atS(k, "how") || G.card ? dg(R.e) : "", C:atS(k, "how") || G.card ? dg(R.c) : "", A:h > .5 ? dg(R.a) : atS(k, "how") || G.card ? "?" : "", B:l > .5 ? dg(R.b) : "" }, xc:FC.D, a:isS(k, "how") ? h * .999 : 0, b:isS(k, "how") ? seg(h, .3, 1) : 0 }); if(h <= .5) st.F.an.BAC.c = PIN; if(!isS(k, "how")) st.mv = []; st.win = figW([st.F], .1); return st;
  }
  function pAsx(k){
    const R = S.R, a = R.a, m = R.m, e = at01(k, "show", .04, .98), L = a.r === "s" ? [a.to[0], a.to[1]] : a.to.concat([a.to[0]]), t = tourN(e, L), P = outT(t.v), w = wh3(P), sh = atS(k, "show"), st = outSt(P, m, { lab:sh ? { A:dg(w.A), C:dg(w.C), x:dg(w.A + w.C), B:/ABC/.test(a.t) ? dg(w.B) : "" } : {}, xc:PIN }); if(!sh) st.F.an.CBD = { c:PIN, f:.16 }; st.win = camW(e, figW([outT(L[0])], .1), winP([boxL(L.map(outT))], .1));
    if(sh && a.r === "s"){ const o = isS(k, "show") ? [seg(G.e, .08, .3), seg(G.e, .5, .75)] : [1, 1]; return { pair:a.to.map(([x, c], n) => { const Q = outP(x, c, 6), y = 180 - x - c, F = outSt(Q, m, { lab:{ A:dg(x), C:dg(c), x:dg(x + c), B:/ABC/.test(a.t) ? dg(y) : "" }, xc:PIN }).F; return { F, o:o[n], w:!atS(k, "turnB") && o[n] > .9 ? n ? "not true here" : "true here" : "", c:n ? PIN : COL.ans }; }) }; }
    return st;
  }

  /* ---------------- tab 3 ---------------- */
  const CQ4 = ["A", "B", "C", "D"], Q4z = ["BAD", "ABC", "BCD", "ADC"], quF = (R, d) => { const P = quadF(R.a, R.b, R.d, R.w, R.h), c = [(P.A[0] + P.B[0] + P.C[0] + P.D[0]) / 4, (P.A[1] + P.B[1] + P.C[1] + P.D[1]) / 4]; return Object.fromEntries(Object.entries(P).map(([k, p]) => [k, turnP(sb(p, c), d || 0)])); };
  const an4 = (P, i) => anF({ p:P }, Q4z[i], turnA([P.A, P.B, P.C, P.D], i) > 180), whQ = P => { const L = [P.A, P.B, P.C, P.D], a = angW4(L); return a; };
  /* whole degrees that add to 360, with 90 and equal ones kept exact */
  function angW4(P){ const s = shapeQ(P); if(s.k !== "c" || s.back){ const a = [0, 1, 2, 3].map(i => turnA(P, i)), r = a.map(Math.round); let e = 360 - r.reduce((x, y) => x + y, 0); while(e){ const g = Math.sign(e), i = [0, 1, 2, 3].sort((x, y) => g * (a[y] - r[y]) - g * (a[x] - r[x]))[0]; r[i] += g; e -= g; } return r; }
    const a = angsQ(P), f = fxQ(P), r = a.map(Math.round); f.ra.forEach((x, i) => { if(x) r[i] = 90; else if(r[i] === 90) r[i] = a[i] > 90 ? 91 : 89; }); if(f.both){ r[2] = r[0]; r[1] = r[3] = 180 - r[0]; return r; } if(f.par[0]){ r[3] = 180 - r[0]; r[2] = 180 - r[1]; return r; } if(f.par[1]){ r[1] = 180 - r[0]; r[3] = 180 - r[2]; return r; }
    let e = 360 - r.reduce((x, y) => x + y, 0); const g = Math.sign(e), c = [0, 1, 2, 3].filter(i => !f.ra[i]); for(; e && c.length; e -= g){ const L = c.filter(i => r[i] + g !== 90); if(!L.length) break; const m = L.sort((x, y) => g * (a[y] - r[y]) - g * (a[x] - r[x]))[0]; r[m] += g; } return r; }
  const cor4 = (P, lab, o) => { const r = {}; CQ4.forEach((l, i) => { const t = lab ? lab[i] : ""; r[Q4z[i]] = Object.assign({ l:t, c:FC[l], f:.16, rf:turnA([P.A, P.B, P.C, P.D], i) > 180 ? 1 : 0 }, o && o[l]); }); return r; };
  function tear4(P, t, m, side){
    const s = [dist(P.A, P.B), dist(P.B, P.C), dist(P.C, P.D), dist(P.D, P.A)], r = Math.min(2, Math.min(...s) * .44), xs = CQ4.map(l => P[l][0]), ys = CQ4.map(l => P[l][1]), O_ = side ? [Math.max(...xs) + r + 1.3, (Math.min(...ys) + Math.max(...ys)) / 2] : [(Math.min(...xs) + Math.max(...xs)) / 2, Math.min(...ys) - r - 1.2]; let g = an4(P, 0)[0];
    const torn = CQ4.map((l, i) => { const [h, d] = an4(P, i), e = ease(seg(t, .1 + i * .2, .38 + i * .2)), p0 = add2(P[l], dir(h + d / 2 + 180), .28 * seg(t, 0, .1)), to = g, dh = ((to - h) % 360 + 540) % 360 - 180; g += d; return { k:l, p:lerp2(p0, O_, e), h:h + dh * e, d, r, c:TC[l], l:m(l), o:seg(t, 0, .08) }; }); return { torn:t > 0 ? torn : [], O:O_, r, box:[add2(O_, [-r, -r]), add2(O_, [r, r])] };
  }
  const F4 = (P, m) => ({ p:P, nm:Object.fromEntries(CQ4.map(l => [l, m(l)])), fill:["ABCD"], seg:["AB", "BC", ["DC", {}], "AD"], an:{} });
  function pFour(k){
    const R = S.R, m = R.m, P = quF(R, S.q.d), t = at01(k, "tear", .04, .97), side = !G.card && G.W > 620, T = tear4(P, t, m, side), f = rvE(k, "find"), F = F4(P, m), h = rvE(k, "half"), st = { F, win:winP([P, T.box], .07), torn:T.torn }; if(G.card) st.win = winP([P], .16);
    if(t > 0 && !atS(k, "find")) st.o = lerp(1, .38, seg(t, 0, .12)); if(isS(k, "find")) st.o = lerp(.38, 1, G.e); if(atS(k, "find")){ const L = [dg(R.a), dg(R.b), f > .5 ? dg(R.c) : "?", dg(R.d)]; F.an = cor4(P, L, f > .5 ? null : { C:{ c:PIN } }); }
    if(h > 0) st.arc = { p:T.O, r:T.r * 1.16, h:0, d:360, t:h, l:"360°" }; return st;
  }
  /* cut along a diagonal: two triangles, as far apart as g. cut "AC" or "BD" */
  function cutSt(P, m, o){
    const cut = o.cut || "AC", T = cut === "AC" ? ["ABC", "CDA"] : ["BCD", "DAB"], n = perpP(dirP(P[cut[0]], P[cut[1]])), g = (o.g || 0) * .55, sg = (sb(P[T[0][1]], P[cut[0]])[0] * n[0] + sb(P[T[0][1]], P[cut[0]])[1] * n[1]) > 0 ? 1 : -1, C2 = ["#e0ecff", "#ffedd5"], cc = [FC.A, FC.B], st = { more:[] };
    if(!(o.t > 0)){ const F = F4(P, m); if(o.an) F.an = cor4(P); return { F }; }
    T.forEach((z, i) => { const v = i ? -sg : sg, Q = {}; [...z].forEach(l => { Q[l] = add2(P[l], n, g * v); }); const F = { p:Q, nm:Object.fromEntries([...z].map(l => [l, m(l)])), fill:[[z, C2[i], o.t]], seg:[z[0] + z[1], z[1] + z[2], [cut, { c:COL.start, t:o.t, w:.9, d:o.bad }]], an:{}, nop:i && g < .1 ? { [cut[0]]:0, [cut[1]]:0 } : {} }; if(o.an > 0) [[z[2], z[0], z[1]], [z[0], z[1], z[2]], [z[1], z[2], z[0]]].forEach(a => { F.an[a.join("")] = { c:cc[i], f:.24 * o.an, o:o.an, k:i ? 1 : 1.16 }; }); if(i) st.more.push(["G", F, 1]); else st.F = F; }); return st;
  }
  const sqP = () => ({ A:[-2.4, -2.4], B:[2.4, -2.4], C:[2.4, 2.4], D:[-2.4, 2.4] }), CUT4 = [{ A:[-3.2, -2.5], B:[3.4, -2.7], C:[4.4, 3], D:[-2.2, 2.5] }, { A:[-3.4, -2.2], B:[2.4, -3], C:[4.2, 2.4], D:[-1.4, 3.2] }, { A:[-2.6, -2.9], B:[4, -2], C:[3, 2.9], D:[-3.6, 1.7] }];
  function pCut(k){
    const R = S.R, m = R.m, P1 = CUT4[S.q.c % 3], P0 = sqP(), wn = winP([P0].concat(CUT4), .1), L = [P1, CUT4[(S.q.c + 1) % 3], CUT4[(S.q.c + 2) % 3], P1], dc = rvE(k, "diag"), pa = rvE(k, "parts"), tw = rvE(k, "two"), pl = rvE(k, "pull"); let st;
    if(!atS(k, "diag")) st = cutSt(G.card || k === 0 ? P0 : mixV(P0, P0, 0), m, {}); else { const P = isS(k, "diag") ? mixV(P0, P1, ease(seg(G.e, .1, 1))) : pl > 0 ? tourN(pl, L).v : P1; st = isS(k, "two") && tw > 0 ? cutSt(P, m, { cut:"BD", t:seg(tw, 0, .5), g:Math.sin(Math.PI * seg(tw, .4, 1)) }) : cutSt(P, m, { t:isS(k, "diag") ? seg(dc, 0, .5) : isS(k, "two") ? 1 : 1, g:isS(k, "diag") ? seg(dc, .4, 1) : isS(k, "parts") ? 1 - pa : 0, an:atS(k, "parts") ? 1 : 0 }); }
    if(!atS(k, "diag") && st.F){ st.F.an = Object.fromEntries(Q4z.map(z => [z, { box:1 }])); } st.win = wn; return st;
  }
  function pDart(k){
    const R = S.R, m = R.m, P = quF(R, S.q.d), w = rvE(k, "which"), f = rvE(k, "find"), o = rvE(k, "out"), lab = atS(k, "find"); let st = atS(k, "which") && w > 0 && !lab ? cutSt(P, m, { t:seg(w, 0, .6), an:atS(k, "sumd") ? 1 : 0 }) : { F:F4(P, m) };
    if(isS(k, "which") && w > 0) st.more = (st.more || []).concat([["X", { p:{ B:P.B, D:P.D }, seg:[["BD", { c:PIN, d:1, t:seg(w, .4, 1) }]], no:"BD" }, 1]]);
    if(!atS(k, "which") || G.card) st.F.an.BCD = { c:PIN, f:.16, rf:1 }; if(lab){ st.F.an = cor4(P, [dg(R.a), dg(R.b), f > .5 ? dg(R.c) : "?", dg(R.d)], f > .5 ? null : { C:{ c:PIN } }); if(atS(k, "out")) st.more = [["Y", { p:{ B:P.B, C:P.C, D:P.D }, an:{ BCD:{ c:COL.ans, l:o > .5 ? dg(360 - R.c) : "?", k:1.35, f:.1 } }, no:"BCD" }, 1]]; } st.win = winP([P], .12); return st;
  }
  /* cut from a point inside to every corner. O_: the point · mid: how much of the angles round the point to show */
  function ptSt(P, O_, m, o){
    const F = { p:Object.assign({ O:O_ }, P), nm:Object.assign({ O:"" }, Object.fromEntries(CQ4.map(l => [l, m(l)]))), no:"O", fill:[], seg:["AB", "BC", "DC", "AD"], an:{} }, col = ["#e0ecff", "#ffedd5", "#ccfbf1", "#ede9fe"], big = Math.max(...[[P.A, P.B], [P.B, P.C], [P.C, P.D], [P.D, P.A]].map(([a, b]) => dist(a, b)));
    CQ4.forEach((l, i) => { const n = CQ4[(i + 1) % 4], a = Math.abs(crs(sb(P[l], O_), sb(P[n], O_))) / big; if(a > .04) F.fill.push([l + n + "O", col[i], Math.min(1, a * 4)]); if(dist(P[l], O_) > .15) F.seg.push(["O" + l, { c:COL.start, w:.85, z:1 }]); if(o.mid > 0 && dist(P[l], O_) > .35 && dist(P[n], O_) > .35 && a > .04) F.an[l + "O" + n] = { c:PIN, f:.3 * o.mid, o:o.mid, k:.8 }; }); return { F, pt:O_ };
  }
  function pCross(k){
    const R = S.R, m = R.m, L = R.P, P = { A:L[0], B:L[1], C:L[2], D:L[3] }, X = meetF(P.A, P.C, P.B, P.D), any = rvE(k, "any"), sd = rvE(k, "side"), cr = rvE(k, "crn"), I1 = lerp2(X, P.B, .42), I2 = add2(lerp2(X, P.D, .5), [.3, -.5]), SD = lerp2(P.A, P.B, .55); let O_ = X; if(any > 0) O_ = tourN(any, [X, I1, I2]).v; if(atS(k, "side")) O_ = lerp2(I2, SD, sd); if(atS(k, "crn")) O_ = lerp2(SD, P.A, cr);
    const st = ptSt(P, O_, m, { mid:atS(k, "extra") ? rvE(k, "extra") * (1 - seg(cr, .7, 1)) : 0 }); st.win = winP([P], .1); return st;
  }

  /* ---------------- tab 4 ---------------- */
  /* the figure of b, with what has been found so far. n: how many links are done · val: x has been found · hi: light up what link i uses */
  function famF(b, o){
    const F = Object.assign({}, b.F, { an:{}, sl:{}, t:Object.assign({}, b.F.t) }); Object.entries(b.F.an || {}).forEach(([z, e]) => { F.an[z] = Object.assign({}, e); }); Object.entries(b.F.sl || {}).forEach(([z, e]) => { F.sl[z] = e; });
    const same = (z, y) => z[1] === y[1] && (z === y || z[0] === y[2] && z[2] === y[0]), put = (z, e) => { const k = Object.keys(F.an).find(y => same(y, z)) || z; F.an[k] = Object.assign({}, F.an[k], e); };
    b.links.forEach((l, i) => { if(i < o.n){ Object.entries(l.put || {}).forEach(([z, e]) => put(z, e)); if(l.tk) Object.assign(F.t, l.tk); } }); const hl = b.links[o.hi]; if(hl){ (hl.hi || []).forEach(z => put(z, { f:.2 })); if(hl.hs) F.seg = F.seg.map(z => { const s = Array.isArray(z) ? z[0] : z; return hl.hs.some(y => y === s || y === s[1] + s[0]) ? [s, Object.assign({ w:1.7 }, Array.isArray(z) ? z[1] : {})] : z; }); }
    const last = b.links[b.links.length - 1], u = b.x.u || "°", tx = o.val ? `${vs(last.v, 1)}${u}` : "x", c = o.val ? COL.ans : PIN; if(b.x.an) put(b.x.an, { l:tx, c, f:.14, n:1, box:o.val && last.v === 90 ? 1 : 0 }); else F.sl[b.x.sl] = [tx, c, 1, b.x.at]; if(o.val) Object.keys(F.an).forEach(z => { if(F.an[z].l === "x") F.an[z] = Object.assign({}, F.an[z], { l:tx, c }); }); return F;
  }
  /* what a fact looks like: a fold, a turn, or the angles that move */
  function visSt(st, b, l, t, d, m){
    const v = l.vis; if(!v || t <= 0 || t >= 1) return st; const P = b.F.p, X = Object.assign({}, P); if(v.mid) X.M = lerp2(P[v.mid[0]], P[v.mid[1]], .5); if(v.midN) X.N = lerp2(P[v.midN[0]], P[v.midN[1]], .5); if(v.mid2){ X.P = lerp2(P.A, P.B, .5); X.Q = lerp2(P.D, P.C, .5); } const Y = Object.fromEntries(Object.entries(X).map(([a, p]) => [a, turnP(p, d)])), in_ = seg(t, 0, .1) * (1 - seg(t, .9, 1));
    if(v.k === "fold"){ st.axisL = [...v.line].map(c => Y[c]); st.axis = in_; st.fold = { line:st.axisL, pts:[...v.poly].map(c => Y[c]), f:foldF(t), n:[...v.poly].filter(c => !v.line.includes(c) && P[c]).map(c => [m(c), Y[c]]) }; }
    if(v.k === "turn"){ const c = [...v.poly].reduce((a, n) => [a[0] + Y[n][0] / v.poly.length, a[1] + Y[n][1] / v.poly.length], [0, 0]); st.copy = { P:[...v.poly].map(n => rotP(Y[n], c, v.d * ease(seg(t, .12, .8)))), n:[...v.poly].map(n => m(n)), c, o:in_ }; st.vw = winP([].concat(...[30, 60, 90, 120, 150].map(a => a <= v.d ? [[...v.poly].map(n => rotP(Y[n], c, a))] : [])), .08); st.vt = ease(seg(t, 0, .12)) * (1 - ease(seg(t, .82, .95))); }
    const F = st.F, w = ease(seg(t, .1, .8)), Mv = (z, how, l2, c, k) => ({ z, h:how.h, s:how.s, t:Math.max(.001, w), o:in_, c, l:l2, k });
    if(v.k === "out") st.mv = [Mv("BAC", { s:"AB" }, m("A"), FC.A, "a"), Mv("ACB", { h:"CB" }, m("C"), FC.C, "b")];
    if(v.k === "mv") st.mv = [Mv(v.an, { h:v.h }, "", FC.C, "a")];
    if(v.k === "coint"){ st.mv = [Mv("BAD", { s:"AD" }, m("A"), FC.A, "a")]; }
    if(v.k === "diag"){ const q = { p:{ A:Y[v.s[0]], C:Y[v.s[1]] }, seg:[["AC", { c:TRC.eq, d:1, t:seg(t, 0, .5) }]], no:"AC" }; st.more = (st.more || []).concat([["dg", q, in_]]); }
    if(v.k === "line"){ const x = b.x.an[1], O2 = "ABC".replace(x, ""), [i, j] = x === "B" ? ["C", "A"] : x === "C" ? ["A", "B"] : ["B", "C"], L = parL({ p:Y }, x + i + j, 2.8); void O2; st.more = (st.more || []).concat([["pl", { p:{ D:L.D, E:L.E }, seg:[["DE", { c:PARC, t:seg(t, 0, .25) }]], no:"DE" }, in_]]); const zi = j + i + x, zj = i + j + x, e = ease(seg(t, .25, .8)); st.mv = [{ z:zi, h:i + x, t:Math.max(.001, e), o:in_, c:FC.A, l:m(i), k:"a" }, { z:zj, h:j + x, tw:-1, t:Math.max(.001, e), o:in_, c:FC.B, l:m(j), k:"b" }]; } return st;
  }
  /* the figure when its numbers are changing: the words are in whole numbers, and the drawing follows smoothly */
  function famAt(R, q, p, o){ const z = Object.fromEntries(Object.entries(p).map(([k, v]) => [k, k === "h" ? v : Math.round(v)])), b = R.B(z), g = R.B(p); b.F = Object.assign({}, b.F, { p:g.F.p }); return Object.assign(b, { FF:famF(b, o) }); }
  const lenOf = b => b.links.length, famW = (F, d, m) => figW([rotF({ p:F.p }, d)], m == null ? .14 : m);
  function pFam(k){
    const R = S.R, q = S.q, d = q.d || 0, b = R.b, n = lenOf(b), m = R.m, kp = rvE(k, "keep"), hasK = atS(k, "keep") && b.keep; let done = 0, hi = null, vis = null; b.links.forEach((l, i) => { const id = "f" + i; if(k > IDX[id]) done = i + 1; if(isS(k, id)){ const t = rvE(k, id); if(t > 0){ hi = i; vis = [l, rv(k, id) * G.e]; } if(t >= 1) done = i + 1; } if(isS(k, "v" + i)) hi = i; }); const val = IDX["v" + (n - 1)] != null && rvE(k, "v" + (n - 1)) >= .5;
    let bb = b, Fz; if(hasK && kp > 0){ const p = mixV2(q.p, b.keep.to, kp); bb = famAt(R, q, p, { n, val:true }); Fz = bb.FF; } else Fz = famF(b, { n:Math.min(done, n - (val ? 0 : 1)), val, hi });
    const st = { F:rotF(Object.assign({ nm:nmF(m) }, Fz), d) }; if(vis) visSt(st, b, vis[0], vis[1], d, m); st.win = hasK ? uni(famW(b.F, d), famW(R.B(b.keep.to).F, d)) : famW(b.F, d); if(st.vw) st.win = mixW(st.win, uni(st.win, st.vw), st.vt); if(hasK && kp > .02) st.gh = PL(rotF({ p:b.F.p }, d), polyK(b.F)); return st;
  }
  const mixV2 = (a, b, t) => Object.fromEntries(Object.keys(a).map(k => [k, lerp(a[k], b[k], t)])), nmF = m => Object.fromEntries(["A", "B", "C", "D", "E", "M"].map(l => [l, m(l)])), polyK = F => { const z = F.fill[0]; return Array.isArray(z) ? z[0] : z; };
  function pCan(k){
    const R = S.R, c = R.k, m = R.m, d = S.q.d || 0, e = at01(k, "show", .04, .98), t = tourN(e, c.sh), zz = c.z ? tourN(e, c.z.map(v => [v])).v[0] : null, F = c.F(t.v, zz), se = c.no ? rvE(k, "settle") : 0, v = rvE(k, "v0"); F.an = Object.assign({}, F.an, { [c.x]:{ l:v > .5 ? dg(c.v) : c.no && e > .03 && e < .97 && isS(k, "show") ? dg(Math.round(szF(F, c.x))) : "x", c:v > .5 ? COL.ans : PIN, f:.14 } }); if(se > .4 && c.mk){ F.t = c.mk.t; F.ar = c.mk.ar; }
    F.nm = nmF(m); const L = c.sh.map((s, i) => c.F(s, c.z ? c.z[i] : null)); return { F:rotF(F, d), win:figW(L.map(z => rotF({ p:z.p }, d)), .13), gh:isS(k, "show") && e > .02 ? PL(rotF({ p:L[0].p }, d), polyK(L[0])) : null };
  }
  function algF(g, vals){ const F = Object.assign({}, g.F, { an:{}, sl:{} }), cs = [FC.x, FC.x, FC.x, FC.x]; g.S.forEach(([z, a, c], i) => { const t = vals ? `${a * g.x + c}${g.cm ? "\u00a0cm" : "°"}` : g.cm ? `(${exT(a, c)})\u00a0cm` : exL(a, c), col = vals ? a ? COL.ans : GRY : a ? cs[i] : GRY; if(g.cm) F.sl[z] = [t, col]; else F.an[z] = a * g.x + c === 90 && !a ? { box:1 } : { l:t, c:col, f:a ? .12 : 0 }; }); return F; }
  function pAlg(k){ const g = S.R.g, F = algF(g, atS(k, "size") && rvE(k, "size") > .5); return { F, win:figW([{ p:g.F.p }], .14) }; }
  function pFlaw(k){ const R = S.R, b = R.b, v = rvE(k, "fixf") >= .5, F = Object.assign({ nm:nmF(R.m) }, famF(b, { n:v ? lenOf(b) : 0, val:v })); return { F, win:famW(b.F, 0) }; }
  function pWays(k){
    const R = S.R, b = R.b, n = lenOf(b), on = atS(k, "one"), t2 = R.two.length, d2 = rvE(k, "t" + (t2 - 1)); let bb = b, F; if(atS(k, "keep") && b.keep && rvE(k, "keep") > 0){ bb = famAt(R, S.q, mixV2(R.w.p, b.keep.to, rvE(k, "keep")), { n, val:true }); F = bb.FF; } else { F = famF(b, { n:on && !atS(k, "t0") ? n : 0, val:on }); if(atS(k, "t0")){ if(R.w.f === "outC") Object.assign(F.an, { BAC:{ l:"65°", c:COL.tealD } }); R.two.forEach((t, i) => { if(rvE(k, "t" + i) > .5) Object.entries(t.put || {}).forEach(([z, e]) => { F.an[z] = Object.assign({}, F.an[z], e); }); }); } } void d2;
    const st = { F:Object.assign({ nm:nmF(R.m) }, F), win:atS(k, "keep") && b.keep ? uni(famW(b.F, 0), famW(R.B(b.keep.to).F, 0)) : famW(b.F, 0) }; return st;
  }

  const PIC = { tear:pTear, always:pAlways, fill:pFill, poss:pPoss, who:pWho, other:pOther, ext:pExt, extp:pExtp, back:pBack, asx:pAsx, four:pFour, cut:pCut, dart:pDart, cross:pCross, one:pFam, chain:pFam, can:pCan, alg:pAlg, flaw:pFlaw, ways:pWays };
  /* the picture on step k. Explore has a picture of its own */
  function stOf(k){ if(isS(k, "live") && !G.card) return liveSt(k); return PIC[S.q.kind](k); }
  function sceneRaw(k){ const sp = [], b = roomK(k); G.hd = null; G.hits = []; drawS(sp, k, b, stOf(k)); return sp; }

  /* =====================================================================
     THE QUESTION CARD
     ===================================================================== */
  function cardParts(){
    const q = S.q, R = S.R, K = q.kind, m = R.m, prb = h => `<div class="prb">${tie(h)}</div>`, F = (w, h) => cardFig(w || 330, h || 185, 14), abc = `△${nw(m("ABC"))}`;
    if(K === "tear") return { t:"Tear off the corners", s:"What do they make?", slot:prb(`Tear off the three corners of ${abc}, and put their points together.`), fig:F(), note:"What will the three corners make? Try it with a real paper triangle first, if you can." };
    if(K === "always") return { t:"Always 180°?", s:"From looking to a reason", slot:prb(`The angles of ${abc} add to 180°. What about <b>every</b> triangle?`), fig:F(), note:"Pull C anywhere you like. How could we be sure that nothing changes?" };
    if(K === "fill") return { t:"Give the reasons", s:"A proof with gaps", slot:prb(`A line through ${R.N(R.V)} shows that the angles of ${abc} add to 180°.`), fig:F(), note:"What is the reason for each line of the proof?" };
    if(K === "poss") return { t:"Can it be made?", s:"Three angles", slot:prb(`A triangle with angles of ${listAnd(R.t.map(dg).map(nw))}.`), fig:F(), note:"Can there be a triangle like that? How do you know?" };
    if(K === "who") return { t:"Who has proved it?", s:"Four students, four reasons", slot:prb("“The angles of <b>every</b> triangle add to 180°.”"), fig:F(), note:"One of the four has a reason that covers every triangle. What would that take?" };
    if(K === "other") return { t:"Another proof", s:"Two lines from one point", slot:prb(`${nw("D")} is any point on ${nw("AB")}. ${nw("DE ∥ AC")} and ${nw("DF ∥ BC")}.`), fig:F(), note:"How do those two lines show that the three angles add to 180°?" };
    if(K === "ext") return { t:"The angle outside", s:"An exterior angle", slot:prb(`${nw(m("AB"))} is extended to ${nw(m("D"))}. ${Is("∠" + m("A"), dg(R.a))} and ${Is("∠" + m("C"), dg(R.c))}.`), fig:F(), note:`How big is ${An(m("CBD"))}? Can you find it without finding ${An(m("ABC"))} first?` };
    if(K === "extp") return { t:"Why does it work?", s:"The two far angles", slot:prb(`${nw("AB")} is extended to ${nw("D")}. The angle outside is ${An("CBD")}.`), fig:F(), note:"What is it always equal to? And why?" };
    if(K === "back") return { t:"Work backwards", s:"From the angle outside", slot:prb(`${nw("AB")} is extended to ${nw("D")}. ${Is("∠CBD", dg(R.e))} and ${Is("∠C", dg(R.c))}.`), fig:F(), note:`Find ${An("A")} and ${An("ABC")}, and say why.` };
    if(K === "asx") return { t:"Always, sometimes, never?", s:"The exterior angle at B", slot:prb(`“${R.a.t}”`), fig:F(), note:"Think of a triangle where it is true, and one where it isn’t." };
    if(K === "four") return { t:"Four corners", s:"What do they make?", slot:prb(`Tear off the four corners of quadrilateral ${nw(m("ABCD"))}, and put their points together.`), fig:F(), note:"What will the four corners make?" };
    if(K === "cut") return { t:"Why 360°?", s:"One cut", slot:prb("The four angles of a square add to 4 × 90° = 360°."), fig:F(), note:"Pull a corner out, and it isn’t a square any more. What happens to the total?" };
    if(K === "dart") return { t:"A corner that points in", s:"A non‑convex quadrilateral", slot:prb(`In quadrilateral ${nw("ABCD")}, the angle inside at ${nw("C")} is more than 180°.`), fig:F(), note:"Do its four angles still add to 360°?" };
    if(K === "cross") return { t:"Two cuts", s:"720° or 360°?", slot:prb("Mia cuts a quadrilateral along both diagonals. She gets 4 triangles, and 4 × 180° = 720°."), fig:F(), note:"One cut makes 2 triangles, and 2 × 180° = 360°. Which is right?" };
    if(K === "one") return { t:"Find x", s:"One fact, one step", slot:prb(R.b.giv), fig:F(), note:"Which fact gives x straight away?" };
    if(K === "chain") return { t:"Find x", s:`${R.b.links.length === 2 ? "Two" : "Three"} steps, each with a reason`, slot:prb(R.b.giv), fig:F(), note:"What can you find first? Which fact tells you?" };
    if(K === "can") return { t:"Can we work it out?", s:"Marks, not looks", slot:prb(R.k.giv(m)), fig:F(), note:"Can we work out x for certain, or do we need to be told more?" };
    if(K === "alg") return { t:"x in the figure", s:"Say the fact, then solve it", slot:prb(g2T(R.g)), fig:F(), note:R.g.cm ? "Which fact connects the two sides?" : "Which fact connects the angles?" };
    if(K === "flaw") return { t:`${R.w.who}’s working`, s:"Which line goes wrong?", slot:prb(R.b.giv), fig:F(), note:`${R.w.who} has found x, but there is a mistake. Work it out for yourself first.` };
    return { t:"Two ways", s:"Will they agree?", slot:prb(R.b.giv), fig:F(), note:`${R.w.who} has found x one way. How many ways can you find?` };
  }
  const g2T = g => g.r === "triExt" ? `${nw("AB")} is extended to ${nw("D")}. Three of the angles are marked, some with x in them.` : g.r === "quad" ? `The four angles of quadrilateral ${nw("ABCD")}, with x in them.` : g.r === "tri" ? `The three angles of △${nw("ABC")}, with x in them.` : g.r === "iso" ? `In △${nw("ABC")}, ${Is("CA", "CB")}.` : `${nw("ABCD")} is a parallelogram.`;

  /* =====================================================================
     THINGS TO PRESS AND PULL
     ===================================================================== */
  const endOf = k => { const e = G.e; G.e = 1; const st = PIC[S.q.kind](k); G.e = e; return st; };
  const w4 = w => [w.x0, w.x1, w.y0, w.y1], unW = a => ({ x0:a[0], x1:a[1], y0:a[2], y1:a[3] }), grow = (w, m) => { const g = Math.max(w.x1 - w.x0, w.y1 - w.y0) * m; return { x0:w.x0 - g, x1:w.x1 + g, y0:w.y0 - g, y1:w.y1 + g }; };
  const pick3 = (P, s) => Object.fromEntries([...s].map(k => [k, P[k].slice()]));
  let LVS = {};
  /* the room for the corners, and the room for the torn pieces under it */
  const pieceR = L => (L.lim.x1 - L.lim.x0) * .2, winT = L => L.tr ? { x0:L.lim.x0, x1:L.lim.x1, y0:L.lim.y0 - pieceR(L) * 1.45, y1:L.lim.y1 } : L.lim;
  const isTri = () => S.q.tab === 1 && S.q.kind !== "poss", isFam = () => ["one", "chain", "flaw", "ways"].includes(S.q.kind);
  function newState(){
    const q = S.q, R = S.R, K = q.kind, t = q.tab, e = endOf(ST.length - 2);
    if(K === "poss"){ const v = R.yes ? [R.t[0], R.t[1] + R.du] : [R.t[0], R.t[1]]; return { v }; }
    if(t === 1){ const P = K === "other" ? triF(R.a, R.b, 8.6) : e.F && e.F.p.A && e.F.p.C ? pick3(e.F.p, "ABC") : triSSq(R.a, R.b, 6.6), L = { P, f:q.f || .5, m:K !== "fill", ln:K !== "tear", tr:K === "tear", lim:grow(figW([{ p:P }], .06), K === "other" ? .1 : .13) }; L.w = w4(winT(L)); return L; }
    if(K === "alg") return { x:R.g.cm ? 1 : 10 };
    if(t === 2){ const P = e.F && e.F.p.A ? pick3(e.F.p, "ABC") : pick3(outP(50, 60, 6), "ABC"), D = add2(P.B, dirP(P.A, P.B), 3.4), L = { P, m:true, fit:true, ln:K === "extp", lim:grow(figW([{ p:Object.assign({ D }, P) }], .06), .13) }; L.w = w4(L.lim); return L; }
    if(t === 3){ const P = K === "cross" ? { A:R.P[0], B:R.P[1], C:R.P[2], D:R.P[3] } : K === "cut" ? CUT4[q.c % 3] : quF(R, q.d), L = { P:pick3(P, "ABCD"), m:K !== "cross", cut:true, lim:grow(figW([{ p:P }], .06), .15) }; if(K === "cross") L.O = meetF(P.A, P.C, P.B, P.D); L.w = w4(L.lim); return L; }
    if(K === "can") return { v:R.k.sh[0].slice(), z:7, on:false };
    const p = K === "one" || K === "chain" ? q.p : R.w.p, ks = Object.keys(p), v = ks.map(k => (R.b.keep && atS(ST.length - 1, "keep") ? R.b.keep.to : p)[k]); return { ks, v, hide:false };
  }
  function stateOf(id){ if(LVS.q !== S.q) LVS = { q:S.q }; if(id === "live" && !LVS.live && curId() !== "live") return newState(); if(!LVS[id]) LVS[id] = newState(); return LVS[id]; }
  function needLive(id){ id = id || "live"; const L = stateOf(id); if(ST[S.step] && id === "live") S.live = L; return L; }
  const pOf = L => Object.fromEntries(L.ks.map((k, i) => [k, L.v[i]]));
  /* a corner with its line has to stay on the board */
  const roomTo = (p, d, w, mx) => { let k = mx; const g = (w.x1 - w.x0) * .05; [[0, w.x0 + g, w.x1 - g], [1, w.y0 + g, w.y1 - g]].forEach(([i, a, b]) => { if(d[i] > 1e-6) k = Math.min(k, (b - p[i]) / d[i]); if(d[i] < -1e-6) k = Math.min(k, (a - p[i]) / d[i]); }); return Math.max(.9, k); };
  function outD(L){ const d = dirP(L.P.A, L.P.B); return add2(L.P.B, d, roomTo(L.P.B, d, L.lim, 3.6)); }
  const inkM = (F, L, w, ks, c) => ks.forEach(([z, l]) => { const e = F.an[z] = Object.assign({}, F.an[z], { l:L.m ? dg(w[l]) : F.an[z] && F.an[z].l }); if(c) e.c = c; });

  function liveSt(k){
    const q = S.q, R = S.R, L = needLive("live"), t = q.tab, K = q.kind, e = isS(k, "live") ? ease(seg(G.e, 0, .8)) : 1, was = e < 1 ? endOf(k - 1) : null; let st;
    if(K === "poss"){
      const [a, b] = L.v, c = 180 - a - b; if(c > .5){ const P = triSSq(a, b, 6.6 * Math.min(1, Math.sin(c * DEG) * 1.5 + .25)), T = tearSt(P, 1, x => x, { r:1.75, O:[0, -2.9] }), w = [Math.round(a), Math.round(b)]; w.push(180 - w[0] - w[1]); st = { F:{ p:P, no:"ABC", fill:["ABC"], seg:["AB", "BC", "CA"], an:{ BAC:{ c:FC.A, l:dg(w[0]) }, ABC:{ c:FC.B, l:dg(w[1]) }, ACB:{ c:FC.C, l:dg(w[2]) } } }, torn:T.torn, base:T.base, win:figW([{ p:{ a:[-4, -3], b:[4, 5.4], c:P.C } }], .02) }; ["A", "C", "B"].forEach((l, i) => { st.torn[i].l = ""; }); }
      else st = { fans:[{ L:[[a, FC.A, dg(Math.round(a))], [b, FC.B, dg(Math.round(b))]], w:c < 0 ? "no room for a third angle" : "nothing left for a third angle", wc:PIN }] };
    } else if(isTri()){
      const w = wh3(L.P), W = unW(L.w); if(K === "other"){ const F = pOtherL(L); st = F; } else {
        const V = K === "fill" ? R.V + R.I + R.J : "CAB", d = dirP(L.P[V[1]], L.P[V[2]]), kk = L.ln ? Math.min(roomTo(L.P[V[0]], d, W, 3.4), roomTo(L.P[V[0]], [-d[0], -d[1]], W, 3.4)) : 0; st = L.ln ? proofSt(L.P, V, R.m, { t:1, show:1, a:1, b:1, own:1, k:kk }) : { F:{ p:L.P, nm:nmF(R.m), fill:["ABC"], seg:["AB", "BC", "CA"], an:{ BAC:{ c:FC.A, f:.2 }, ABC:{ c:FC.B, f:.2 }, ACB:{ c:FC.C, f:.2 } } } };
        if(L.tr){ const r = pieceR(L) * .82, T = tearSt(L.P, 1, R.m, { r, O:[(L.lim.x0 + L.lim.x1) / 2, L.lim.y0 - r * 1.35] }); st.torn = T.torn; st.base = T.base; } }
      if(K !== "other") st.F.no = "DE"; if(angsOf([L.P.A, L.P.B, L.P.C]).some(x => x < 17)) st.F.ar = {}; if(L.m && st.mv && K !== "other") st.mv[2].l = ""; if(L.m) inkM(st.F, L, w, [["BAC", "A"], ["ABC", "B"], ["ACB", "C"]]); st.F.dropA = 1; st.hd = K === "other" ? ["A", "B", "C", "D"] : ["A", "B", "C"]; st.win = W;
    } else if(K === "alg"){ st = { F:algF(R.g, false), win:figW([{ p:R.g.F.p }], .14) };
    } else if(t === 2){
      const w = wh3(L.P), P = Object.assign({ D:outD(L) }, L.P); st = outSt(P, R.m, { t:L.ln ? 1 : 0, a:L.fit ? 1 : 0, b:L.fit ? 1 : 0, lab:L.m ? { A:dg(w.A), C:dg(w.C), x:dg(w.A + w.C), B:dg(w.B) } : {}, xc:COL.ans }); if(L.ln){ const d = dirP(L.P.A, L.P.C); st.F.p.E = add2(L.P.B, d, Math.min(roomTo(L.P.B, d, L.lim, 9), 4.4, dist(L.P.A, L.P.C) * .92)); } st.F.no = "E"; if(Math.min(w.A, w.B, w.C) < 17) st.F.ar = {}; if(!L.m) st.F.an.CBD = { c:PIN, f:L.fit ? 0 : .16, n:L.fit ? 0 : 1 }; st.F.dropA = 1; st.hd = ["A", "B", "C"]; st.win = unW(L.w);
    } else if(K === "cross"){ st = ptSt(L.P, L.O, R.m, { mid:lvO(L) === "c" ? 0 : 1 }); st.hd = ["A", "B", "C", "D", "O"]; st.win = unW(L.w);
    } else if(t === 3){
      const A = CQ4.map(l => L.P[l]), s = shapeQ(A), cut = s.k !== "c" && s.v % 2 ? "BD" : "AC"; st = L.cut ? cutSt(L.P, R.m, { cut, t:1, an:L.m ? 0 : 1 }) : { F:F4(L.P, R.m) }; if(L.m){ const o = ["M", { p:L.P, an:cor4(L.P, angW4(A).map(dg)), no:"ABCD", dropA:1 }, 1]; st.more = (st.more || []).concat([o]); } st.hd = CQ4; st.win = unW(L.w);
    } else if(K === "can"){ st = canL(L);
    } else { const b = R.B(Object.fromEntries(L.ks.map((k2, i) => [k2, k2 === "h" ? L.v[i] : Math.round(L.v[i])]))), g = R.B(pOf(L)); b.F = Object.assign({}, b.F, { p:g.F.p }); const F = famF(b, { n:lenOf(b), val:!L.hide }), d = q.d || 0; if(L.hide) b.links.forEach(l => Object.keys(l.put || {}).forEach(z => { const y = Object.keys(F.an).find(x => x === z || x[1] === z[1] && x[0] === z[2] && x[2] === z[0]); if(y && F.an[y].l && F.an[y].l !== "x" && !(b.F.an || {})[y]) delete F.an[y]; })); st = { F:rotF(Object.assign({ nm:nmF(R.m) }, F), d), win:famW(g.F, d) }; }
    if(was && was.win && st.win) st.win = mixW(was.win, st.win, e); if(e < 1) st.hd = null; return st;
  }
  function pOtherL(L){ const P = L.P, D = lerp2(P.A, P.B, L.f), E = lerp2(P.B, P.C, 1 - L.f), Q = lerp2(P.A, P.C, L.f), F = { p:Object.assign({ D, E, F:Q }, P), fill:["ABC"], seg:["AB", "BC", "CA", ["DE", { c:PARC }], ["DF", { c:PARC }]], an:{ BAC:{ c:FC.A, f:.2 }, ABC:{ c:FC.B, f:.2 }, ACB:{ c:FC.C, f:.2 } }, ar:{ DE:1, AC:1, DF:2, BC:2 }, arAt:{ AC:.3, BC:.74 } }; return { F, mv:[{ z:"BAC", s:"AD", t:1, c:FC.A, l:"A", k:"a", r:1.25 }, { z:"ABC", s:"BD", t:1, c:FC.B, l:"B", k:"b", r:1.25 }, { z:"ACB", h:"CD", t:1, c:FC.C, l:"C", k:"c", r:1.25 }] }; }
  /* the figure of “can we work it out?”: what holds it, and what can move */
  function canL(L){
    const R = S.R, c = R.k, d = S.q.d || 0, F = c.k === "tr2" || c.k === "tri" && L.on ? (c.k === "tri" ? c.F([65, 65]) : c.F(L.v, L.z)) : c.F(L.v), P = F.p; if(c.k === "tri" && L.on) F.p = triF(65, 65, L.z); void P; if(c.no && L.on){ F.t = c.mk.t; F.ar = c.mk.ar; } const x = canX(L); F.an = Object.assign({}, F.an, { [c.x]:{ l:dg(x), c:COL.ans, f:.14 } }); F.nm = nmF(R.m);
    const all = c.k === "tri" ? [triF(65, 25, 7), triF(65, 100, 7), triF(65, 65, 9)] : c.k === "tr2" ? [triF(56, 56, 9)] : c.sh.map(s => c.F(s).p), st = { F:rotF(F, d), hd:c.k === "tri" ? ["C"] : c.k === "par" ? ["B", "D", "C"] : c.k === "kit" ? ["A"] : ["C"], win:figW(all.map(p => rotF({ p }, d)), .13) }; if(c.k === "par") st.win = grow(st.win, .08); return st;
  }
  const canX = L => { const c = S.R.k; return c.no ? c.k === "tri" ? L.on ? 65 : Math.round(L.v[1]) : L.on ? 110 : 360 - 110 - Math.round(L.v[1]) - Math.round(L.v[2]) : c.v; };

  /* ---------------- Explore: the card ---------------- */
  const evS = (s, x) => { let g = 1, t = 0; s.split(/\s+/).forEach(z => { if(z === "+") g = 1; else if(z === MINUS) g = -1; else t += g * (/x$/.test(z) ? (z === "x" ? 1 : parseInt(z, 10)) * x : +z); }); return t; };
  const tl3 = (w, m, L) => tiles([["A", "cAc"], ["B", "cRa"], ["C", "cTl"]].map(([l, c]) => tile(`∠${m(l)}`, L.m ? dg(w[l]) : "?", c)));
  const angE = (P, l) => wh3(P)[l], q4 = L => angW4(CQ4.map(l => L.P[l])), shp = L => shapeQ(CQ4.map(l => L.P[l]));
  const lvO = L => { const s = CQ4.map(l => L.P[l]); if(s.some(p => dist(p, L.O) < 1e-6)) return "c"; return s.some((p, i) => { const n = s[(i + 1) % 4]; return Math.abs(crs(sb(n, p), sb(L.O, p))) / dist(n, p) < 1e-6; }) ? "s" : "i"; };
  const CH = {
    1:[m => ({ h:`Make ${An(m("C"))} exactly 90°.`, chk:L => angE(L.P, "C") === 90 }), m => ({ h:"Make all three angles 60°.", chk:L => { const w = wh3(L.P); return w.A === 60 && w.B === 60; } }), m => ({ h:`Make ${An(m("C"))} more than 150°.`, chk:L => angE(L.P, "C") > 150 }), m => ({ h:`Make ${nw(`∠${m("A")} = ∠${m("B")}`)}.`, chk:L => { const w = wh3(L.P); return w.A === w.B; } }), m => ({ h:`Make ${nw(`∠${m("A")} + ∠${m("B")} = 90°`)}.`, chk:L => angE(L.P, "C") === 90 }), m => ({ h:`Make ${An(m("C"))} less than 15°.`, chk:L => angE(L.P, "C") < 15 }), m => ({ h:"Make a right‑angled triangle with two angles of 45°.", chk:L => { const w = wh3(L.P); return [w.A, w.B, w.C].sort((a, b) => a - b).join() === "45,45,90"; } })],
    p:[m => ({ h:"Choose two angles so that the third one is <b>100°</b>.", chk:L => 180 - L.v[0] - L.v[1] === 100 }), m => ({ h:"Choose two angles so that the third one is <b>90°</b>.", chk:L => 180 - L.v[0] - L.v[1] === 90 }), m => ({ h:"Choose two angles so that all three are <b>the same</b>.", chk:L => L.v[0] === 60 && L.v[1] === 60 }), m => ({ h:"Choose two angles that leave <b>nothing</b> for the third.", chk:L => L.v[0] + L.v[1] >= 180 }), m => ({ h:"Choose two angles so that the third one is the <b>same as the first</b>.", chk:L => 180 - L.v[0] - L.v[1] === L.v[0] })],
    2:[m => ({ h:"Make the exterior angle <b>acute</b>.", chk:L => 180 - angE(L.P, "B") < 90 }), m => ({ h:"Make the exterior angle exactly <b>90°</b>.", chk:L => angE(L.P, "B") === 90 }), m => ({ h:`Make the exterior angle exactly <b>twice</b> ${An(m("A"))}.`, chk:L => { const w = wh3(L.P); return w.A === w.C; } }), m => ({ h:"Make the exterior angle more than <b>150°</b>.", chk:L => 180 - angE(L.P, "B") > 150 }), m => ({ h:"Make the exterior angle <b>equal</b> to the angle beside it.", chk:L => angE(L.P, "B") === 90 }), m => ({ h:"Make the exterior angle exactly <b>120°</b>, with the two far angles equal.", chk:L => { const w = wh3(L.P); return w.A === 60 && w.C === 60; } })],
    3:[m => ({ h:"Make all four angles <b>90°</b>.", chk:L => q4(L).every(x => x === 90) }), m => ({ h:"Make one angle more than <b>180°</b>.", chk:L => shp(L).k === "n" }), m => ({ h:"Make exactly <b>two</b> right angles.", chk:L => q4(L).filter(x => x === 90).length === 2 }), m => ({ h:"Make <b>three</b> of the angles less than 45°.", chk:L => q4(L).filter(x => x < 45).length === 3 }), m => ({ h:"Make three of the angles <b>obtuse</b>.", chk:L => q4(L).filter(x => x > 90 && x < 180).length === 3 }), m => ({ h:`Make ${nw(`∠${m("A")} = ∠${m("C")}`)}.`, chk:L => { const a = q4(L); return a[0] === a[2]; } })],
    x:[m => ({ h:"Put the point on a <b>side</b>.", chk:L => lvO(L) === "s" }), m => ({ h:"Put the point on a <b>corner</b>.", chk:L => lvO(L) === "c" }), m => ({ h:"Put the point back <b>inside</b>.", chk:L => lvO(L) === "i" })],
    c:[m => ({ h:"Make x exactly <b>90°</b>, and keep the 65°.", k:"tri", chk:L => !L.on && canX(L) === 90 }), m => ({ h:"Make x <b>smaller</b> than 40°.", k:"tri", chk:L => !L.on && canX(L) < 40 }), m => ({ h:"Make x exactly <b>90°</b>, and keep the 110°.", k:"par", chk:L => !L.on && canX(L) === 90 }), m => ({ h:"Make x <b>bigger</b> than 125°.", k:"par", chk:L => !L.on && canX(L) > 125 }), m => ({ h:"Make x <b>smaller</b> than 80°.", k:"par", chk:L => !L.on && canX(L) < 80 })]
  };
  /* the sizes of x that the buttons can reach */
  function reachX(L){ const seen = new Set(), M = Object.assign({}, L, { v:L.v.slice() }); for(let i = 0; i < 160; i++){ const n = stepPar(M, rnd(0, M.ks.length - 1), Math.random() < .5 ? -1 : 1); if(n) M.v = n; seen.add(xOf(M)); } return [...seen]; }
  const xOf = L => { const b = S.R.B(pOf(L)); return r6(b.links[b.links.length - 1].v); };
  const famOf = () => FAM[S.q.f || S.R.w.f];
  function stepPar(L, i, dir_){ const f = famOf(), k = L.ks[i], [lo, hi, , st0] = f.par[k], st = st0 || 5; let v = L.v[i] + dir_ * st; for(let j = 0; j < 40; j++, v = r6(v + dir_ * (st0 || 1))){ if(v < lo || v > hi) return null; const n = L.v.slice(); n[i] = v; if(!f.ok || f.ok(pOf({ ks:L.ks, v:n }))) return n; } return null; }
  const okCh = (c, L) => c.chk(L), chL = () => { const q = S.q; return q.kind === "poss" ? CH.p : q.kind === "cross" ? CH.x : q.kind === "can" ? CH.c : CH[q.tab]; };
  function newChal(L){
    if(isFam()){ const c = xOf(L), A = reachX(L).filter(x => x !== c && !(L.ch && L.ch.x === x)), u = unitX(S.R.b); if(!A.length) return null; const x = pick(A); return { h:`Make x exactly <b>${vs(x, 1)}${u}</b>.`, x, chk:Z => xOf(Z) === x }; }
    const A = chL(); for(let i = 0; i < 60; i++){ const c = pick(A)(S.R.m); if(c.k && c.k !== S.R.k.k) continue; if(!okCh(c, L) && !(L.ch && L.ch.h === c.h)) return c; } return null;
  }
  const goT = (act, v, on, t) => tog(act, on, t).replace(`data-act="${act}"`, `data-act="${act}" data-v="${v}"`);
  function liveCard(){
    const L = needLive("live"), q = S.q, R = S.R, m = R.m, K = q.kind, t = q.tab, c = L.ch, done = c && okCh(c, L), chal = chalB(L, c && c.h, done);
    if(K === "poss"){ const [a, b] = L.v.map(Math.round), z = 180 - a - b; return `<div class="vHead">Choose two angles</div>${stepr("pa", "First", dg(a), a <= 10, a >= 160)}${stepr("pb", "Second", dg(b), b <= 10, b >= 160)}${vsay(z > 0 ? `The third has to be ${nw(`180° − ${dg(a)} − ${dg(b)} = ${dg(z)}`)}.` : z === 0 ? "They use up all of the 180°. There is no triangle." : `They are already ${dg(a + b)}. There is no triangle.`, z > 0 ? "good" : "ask")}${chal}`; }
    if(t === 1){ const w = wh3(L.P); return `${tl3(w, m, L)}${vsay(L.m ? nw(`${dg(w.A)} + ${dg(w.B)} + ${dg(w.C)} = 180°`) : "What do the three add to?", L.m ? "good" : "ask")}<div class="ovBtns">${goT("m", 1, L.m, "Measure")}${K === "other" ? "" : goT("ln", 1, L.ln, "Parallel line") + goT("tr", 1, L.tr, "Torn corners")}</div>${chal}`; }
    if(K === "alg"){ const g = R.g, [l, r] = g.eq.split(" = "), a = evS(l, L.x), b = evS(r, L.x), num = !/x/.test(r); return `<div class="vHead">Try x = ${vs(L.x)}</div><div class="ovBtns">${g.cm ? "" : chip("ax", -10, "−10") }${chip("ax", -1, "−1")}${chip("ax", 1, "+1")}${g.cm ? "" : chip("ax", 10, "+10")}</div>${tiles([tile(l, vs(a), a === b ? "cG" : ""), tile(num ? "It has to be" : r, vs(b), a === b ? "cG" : "")])}${vsay(a === b ? `The two sides match, so x = ${vs(L.x)} fits.` : num ? a < b ? `${vs(b - a)} too small.` : `${vs(a - b)} too big.` : `The two sides are ${vs(Math.abs(a - b))} apart.`, a === b ? "good" : "ask")}`; }
    if(t === 2){ const w = wh3(L.P), x = w.A + w.C; return `<div class="bigN">${nw(`∠${m("CBD")} = ${L.m ? dg(x) : "?"}`)}</div>${vsay(L.m ? nw(`${dg(w.A)} + ${dg(w.C)} = ${dg(x)}`) : `It is ${nw(`∠${m("A")} + ∠${m("C")}`)}. How big is that?`, L.m ? "good" : "ask")}<div class="ovBtns">${goT("m", 1, L.m, "Measure")}${goT("fit", 1, L.fit, "The two far angles")}${goT("ln", 1, L.ln, "Parallel line")}</div>${chal}`; }
    if(K === "cross"){ const o = lvO(L); return `<div class="bigN">${o === "c" ? "2 triangles" : o === "s" ? "3 triangles" : "4 triangles"}</div>${vsay(o === "c" ? nw("2 × 180° = 360°") : o === "s" ? `${nw("3 × 180° = 540°")}. Take away the straight line: ${nw("540° − 180° = 360°")}.` : `${nw("4 × 180° = 720°")}. Take away the full turn: ${nw("720° − 360° = 360°")}.`, "good")}${chal}`; }
    if(t === 3){ const a = q4(L), s = shp(L); return `${tiles(CQ4.map((l, i) => tile(`∠${m(l)}`, L.m ? dg(a[i]) : "?", ["cAc", "cRa", "cTl", "cPu"][i])))}${vsay(L.m ? nw(`${a.map(dg).join(" + ")} = 360°`) : "What do the four add to?", L.m ? "good" : "ask")}${s.k === "n" ? vsay(`Non‑convex. The cut has to start at ${nw(m(CQ4[s.v]))}.`) : ""}<div class="ovBtns">${goT("m", 1, L.m, "Measure")}${goT("cut", 1, L.cut, "Cut it in two")}</div>${chal}`; }
    if(K === "can"){ const k = R.k, x = canX(L); return `<div class="bigN">${nw(`x = ${dg(x)}`)}</div>${k.no ? `${vsay(L.on ? `Now x has to be ${dg(k.v)}.` : "Just now. Nothing holds it still.", L.on ? "good" : "ask")}<div class="ovBtns">${goT("on", 1, L.on, k.k === "tri" ? "Mark the equal sides" : "Mark the parallel sides")}</div>${L.on ? "" : chal}` : vsay("Pull it as far as you like. Does x ever change?", "ask")}`; }
    const b = R.B(pOf(L)), l = b.links[b.links.length - 1], u = unitX(b), par = famOf().par, many = xMany(L);
    return `<div class="bigN">${nw(`x = ${L.hide ? "?" : vs(l.v, 1) + u}`)}</div>${vsay(`${l.st && !L.hide ? nw(lineOf(l, u)) + ". " : ""}${cap(RZ[l.r].t)}.`, L.hide ? "ask" : "good")}${L.ks.map((k, i) => par[k][2] ? stepr("par" + i, cap(parW(par[k][2], m)), k === "s" || k === "h" ? cm(L.v[i]) : dg(Math.round(L.v[i])), !stepPar(L, i, -1), !stepPar(L, i, 1)) : "").join("")}<div class="ovBtns">${goT("hide", 1, L.hide, "Cover x")}</div>${many ? chal : ""}`;
  }
  /* the letters of a figure in the name of a number: ∠A is ∠P when A is called P */
  const parW = (s, m) => s.replace(/∠([A-DM]+)/g, (_, z) => `∠${m(z)}`).replace(/\b(A[BC])\b/g, (_, z) => m(z)), xMany = (() => { let key = "", v = false; return L => { const k = S.q.kind + (S.q.f || S.q.c); if(k !== key){ key = k; v = reachX(L).length > 1; } return v; }; })();

  /* ---------------- hands on the board ---------------- */
  const reach = () => Math.max(28, G.u * 2), nearH = p => G.hd ? Object.keys(G.hd).map(k => [k, dist(p, G.hd[k])]).filter(z => z[1] < reach()).sort((a, b) => a[1] - b[1])[0] : null;
  function handDown(p){ if(!liveOn()) return false; const h = nearH(p); if(!h) return false; const w = G.hd[h[0]]; S.drag = { i:h[0], dx:w[0] - p[0], dy:w[1] - p[1] }; return true; }
  function handMove(p){ const D = S.drag; if(!D || !G.V) return; pullL(needLive(), D.i, G.V.inv([p[0] + D.dx, p[1] + D.dy])); }
  function handUp(){}
  function handOver(p){ return liveOn() && nearH(p) ? "grab" : ""; }
  const inLim = (p, w, m) => { const g = (w.x1 - w.x0) * m; return [clamp(p[0], w.x0 + g, w.x1 - g), clamp(p[1], w.y0 + g, w.y1 - g)]; };
  const F3 = [0, 1, 2].map(v => ({ t:"ra", v })).concat([0, 1, 2].map(v => ({ t:"eq", v })));
  const okT = P => { const A = [P.A, P.B, P.C]; if(crs(sb(P.B, P.A), sb(P.C, P.A)) <= 0) return false; const a = angsOf(A), s = sidesOf(A); return Math.min(...a) > 9.6 && Math.max(...a) < 160.4 && Math.min(...s) > 1.3; };
  const okQ4 = (P, L, cvx) => { const A = CQ4.map(l => P[l]), s = shapeQ(A); if(s.k === "x" || s.back || cvx && s.k !== "c") return false; const a = [0, 1, 2, 3].map(i => turnA(A, i)); return Math.min(...a) > 9 && Math.max(...a) < 325 && [[0, 1], [1, 2], [2, 3], [3, 0], [0, 2], [1, 3]].every(([i, j]) => dist(A[i], A[j]) > (L.lim.x1 - L.lim.x0) * .07); };
  function pullL(L, n, p){
    const K = S.q.kind, t = S.q.tab; if(K === "can"){ pullC(L, n, p); return; } const w = L.lim, z = w.x1 - w.x0, tol = clamp(12 / G.V.s, z * .012, z * .03);
    if(n === "O"){ L.O = nearIn(L.P, p, tol * 1.4); return; } if(K === "other" && n === "D"){ const a = L.P.A, b = L.P.B, d = dirP(a, b); L.f = clamp(dt2(sb(p, a), d) / dist(a, b), .14, .86); return; }
    const c = inLim(p, w, .07), put = q => Object.assign({}, L.P, { [n]:q });
    if(t === 3){ const cv = K === "cross", T = [snap4(CQ4.map(l => L.P[l]), CQ4.indexOf(n), c, tol, q => okQ4(put(q), L, cv)), c].concat([.75, .5, .25].map(f => lerp2(L.P[n], c, f))).find(q => okQ4(put(q), L, cv)); if(T){ L.P = put(T); if(cv) L.O = nearIn(L.P, L.O, .06); } return; }
    const i = "ABC".indexOf(n), q = snapC([L.P.A, L.P.B, L.P.C], i, c, { facts:F3, tol }), T = [q, c].find(x => okT(put(x)) && (t !== 2 || okD(put(x), L))); if(T){ L.P = put(T); return; }
    for(const f of [.75, .5, .25]){ const x = lerp2(L.P[n], c, f); if(okT(put(x)) && (t !== 2 || okD(put(x), L))){ L.P = put(x); return; } }
  }
  /* one corner of a quadrilateral, the other three still: it lands on a right angle, a parallel side, two equal sides, or an angle equal to the one across from it */
  function snap4(A, i, p, tol, ok){ const n = A[(i + 1) % 4], m = A[(i + 3) % 4], o = A[(i + 2) % 4], h = midP(m, n), e = dirP(m, n), t = dt2(sb(o, m), e), f = add2(m, e, t), R = [2 * f[0] - o[0], 2 * f[1] - o[1]], F = [{ c:h, r:dist(m, n) / 2 }, { p:n, d:perpP(dirP(n, o)) }, { p:m, d:perpP(dirP(m, o)) }, { p:n, d:dirP(m, o) }, { p:m, d:dirP(n, o) }, { p:h, d:perpP(e) }], z = 2 * crs(sb(n, m), sb(R, m)); if(Math.abs(z) > .5){ const a = sb(n, m), b = sb(R, m), a2 = dt2(a, a), b2 = dt2(b, b), c = [m[0] + (b[1] * a2 - a[1] * b2) / z, m[1] + (a[0] * b2 - b[0] * a2) / z]; F.push({ c, r:dist(c, m) }); }
    const X = []; F.forEach((l, a) => F.forEach((k, b) => { if(b > a) X.push(...meetL(l, k)); })); const near = (L, d) => L.map(q => [q, dist(q, p)]).filter(q => q[1] < d && ok(q[0])).sort((x, y) => x[1] - y[1])[0], x = near(X, tol * 1.5) || near(F.map(l => onto(l, p)), tol); return x ? x[0] : p; }
  /* the side carried on past B needs some room */
  const okD = (P, L) => roomTo(P.B, dirP(P.A, P.B), L.lim, 9) > 1.5;
  /* the nearest place inside, landing on a corner or a side that is close */
  function nearIn(P, p, tol){ const A = CQ4.map(l => P[l]), s = A.map((a, i) => { const b = A[(i + 1) % 4], d = dirP(a, b); return add2(a, d, clamp(dt2(sb(p, a), d), 0, dist(a, b))); }), out = A.some((a, i) => crs(sb(A[(i + 1) % 4], a), sb(p, a)) < 0), b = s.map(q => [q, dist(q, p)]).sort((x, y) => x[1] - y[1])[0]; const q = out || b[1] < tol ? b[0] : p, c = A.find(a => dist(a, q) < tol); if(c) return c.slice(); const X = meetF(P.A, P.C, P.B, P.D); return dist(X, q) < tol ? X : q; }
  function pullC(L, n, p0){
    const c = S.R.k, p = turnP(p0, -(S.q.d || 0));
    if(c.k === "tri" && !L.on){ const P = c.F(L.v).p, u = dir(65), t = Math.max(.4, dt2(sb(p, P.A), u)), C = add2(P.A, u, t), b = Math.atan2(C[1] - P.B[1], P.B[0] - C[0]) / DEG; L.v = [65, clamp(Math.round(b), 25, 100)]; return; }
    if(c.k === "tri" || c.k === "tr2"){ const a = c.k === "tri" ? 65 : 56, P = triF(a, a, 1), r = P.C[1]; L.z = clamp(p[1] / r, 4, 9); return; }
    if(c.k === "kit"){ const cur = c.F(L.v).p, w = 2.8, dn = clamp(cur.B[1] - p[1], 3.9, 8.2); L.v = [112, clamp(Math.round(2 * Math.atan2(w, dn) / DEG), 38, 70)]; return; }
    const P = c.F(L.v).p, t = L.v.slice(), B = P.B, D = P.D, bnd = v => { const x = 250 - v[1] - v[2]; return v[1] >= 50 && v[1] <= 100 && v[2] >= 50 && v[2] <= 100 && x >= 66 && x <= 140; }; if(L.on){ L.v = [110, 70, 70]; return; }
    if(n === "C"){ t[1] = Math.round(szF({ p:{ A:P.A, B, C:p } }, "ABC")); t[2] = Math.round(szF({ p:{ A:P.A, D, C:p } }, "ADC")); } else if(n === "B") t[2] = Math.round(clamp(L.v[2] + (dt2(sb(p, B), dirP(P.A, B)) > 0 ? -1 : 1) * Math.min(3, dist(p, B) * 6), 50, 100)); else t[1] = Math.round(clamp(L.v[1] + (dt2(sb(p, D), dirP(P.A, D)) > 0 ? -1 : 1) * Math.min(3, dist(p, D) * 6), 50, 100)); if(bnd(t)) L.v = t;
  }
  function onAct(act, v){
    if(!liveOn()) return; const L = needLive(), q = S.q;
    if(act === "m" || act === "cut" || act === "fit" || act === "hide") L[act] = !L[act];
    else if(act === "ln"){ L.ln = !L.ln; }
    else if(act === "tr"){ L.tr = !L.tr; goLive({ w:w4(winT(L)) }, 500); return; }
    else if(act === "on"){ L.on = !L.on; if(L.on){ L.ch = null; if(S.R.k.k === "par"){ goLive({ v:[110, 70, 70] }, 600); return; } L.v = S.R.k.sh[0].slice(); } }
    else if(act === "pa" || act === "pb"){ const i = act === "pa" ? 0 : 1, n = L.v.map(Math.round); n[i] = clamp(n[i] + 5 * +v, 10, 160); goLive({ v:n }, 260); return; }
    else if(act === "ax"){ L.x = clamp(L.x + +v, 1, 90); }
    else if(/^par\d$/.test(act)){ L.v = L.v.map(r6); if(S.go && S.go.to.v) L.v = S.go.to.v.slice(); const n = stepPar(L, +act.slice(3), +v); if(n){ goLive({ v:n }, 420); return; } }
    else if(act === "chal") L.ch = newChal(L);
    void q; draw();
  }
  function dynText(){ return null; }
  return {
      reset(){ lastSvg = ""; REST.clear(); HOLD.clear(); },
      get $(){ return $; },
      get ALG(){ return ALG; },
      get ALW(){ return ALW; },
      get ALY(){ return ALY; },
      get ASW(){ return ASW; },
      get AX(){ return AX; },
      get AXW(){ return AXW; },
      get An(){ return An; },
      get BK(){ return BK; },
      get CAN(){ return CAN; },
      get CC(){ return CC; },
      get CH(){ return CH; },
      get CODE(){ return CODE; },
      get COL(){ return COL; },
      get CONQ(){ return CONQ; },
      get CQ4(){ return CQ4; },
      get CUT4(){ return CUT4; },
      get DA(){ return DA; },
      get DEFQ(){ return DEFQ; },
      get DEG(){ return DEG; },
      get DN(){ return DN; },
      get DOT(){ return DOT; },
      get EQ(){ return EQ; },
      get EQS(){ return EQS; },
      get EQa(){ return EQa; },
      get EQc(){ return EQc; },
      get F1(){ return F1; },
      get F1K(){ return F1K; },
      get F2K(){ return F2K; },
      get F3(){ return F3; },
      get F4(){ return F4; },
      get FAM(){ return FAM; },
      get FC(){ return FC; },
      get FIRST(){ return FIRST; },
      get FIVE(){ return FIVE; },
      get FK(){ return FK; },
      get FLW(){ return FLW; },
      get FN(){ return FN; },
      get FONTS(){ return FONTS; },
      get FR(){ return FR; },
      get G(){ return G; },
      get GR(){ return GR; },
      get GRY(){ return GRY; },
      get HC(){ return HC; },
      get HIDE(){ return HIDE; },
      get HOLD(){ return HOLD; },
      get IDX(){ return IDX; },
      get IL(){ return IL; },
      get Is(){ return Is; },
      get KA(){ return KA; },
      get KC(){ return KC; },
      get KIN(){ return KIN; },
      get KIT(){ return KIT; },
      get KS(){ return KS; },
      get LASTR(){ return LASTR; },
      get LINE(){ return LINE; },
      get LINE_V(){ return LINE_V; },
      get LK(){ return LK; },
      get LM(){ return LM; },
      get LMIX(){ return LMIX; },
      get LN(){ return LN; },
      get LR(){ return LR; },
      get LT(){ return LT; },
      get LV(){ return LV; },
      get LVS(){ return LVS; },
      get MC(){ return MC; },
      get MINUS(){ return MINUS; },
      get MN(){ return MN; },
      get NB(){ return NB; },
      get NUM(){ return NUM; },
      get N_(){ return N_; },
      get O(){ return O; },
      get ORD(){ return ORD; },
      get OU(){ return OU; },
      get OVS(){ return OVS; },
      get PAR1(){ return PAR1; },
      get PAR2(){ return PAR2; },
      get PARC(){ return PARC; },
      get PCN(){ return PCN; },
      get PG(){ return PG; },
      get PIC(){ return PIC; },
      get PIN(){ return PIN; },
      get PL(){ return PL; },
      get PN(){ return PN; },
      get PO(){ return PO; },
      get PT(){ return PT; },
      get PU(){ return PU; },
      get Q4z(){ return Q4z; },
      get QA(){ return QA; },
      get QD(){ return QD; },
      get QN(){ return QN; },
      get RAD(){ return RAD; },
      get RAS(){ return RAS; },
      get REST(){ return REST; },
      get REVEAL(){ return REVEAL; },
      get RN(){ return RN; },
      get RV(){ return RV; },
      get RZ(){ return RZ; },
      get S(){ return S; },
      get S4(){ return S4; },
      get SENT(){ return SENT; },
      get SET0(){ return SET0; },
      get SQ(){ return SQ; },
      get SQ4(){ return SQ4; },
      get ST(){ return ST; },
      get STEPS(){ return STEPS; },
      get STOP(){ return STOP; },
      get STORE(){ return STORE; },
      get SUM3(){ return SUM3; },
      get SUM4(){ return SUM4; },
      get TABS(){ return TABS; },
      get TAG(){ return TAG; },
      get TC(){ return TC; },
      get TENS(){ return TENS; },
      get TOUR3(){ return TOUR3; },
      get TOURO(){ return TOURO; },
      get TR(){ return TR; },
      get TRC(){ return TRC; },
      get TURN(){ return TURN; },
      get TW(){ return TW; },
      get UPN(){ return UPN; },
      get VF(){ return VF; },
      get WL(){ return WL; },
      get WYS(){ return WYS; },
      get XTRA(){ return XTRA; },
      get Yes(){ return Yes; },
      get aN_(){ return aN_; },
      get absR(){ return absR; },
      get add2(){ return add2; },
      get algF(){ return algF; },
      get an(){ return an; },
      get an4(){ return an4; },
      get anF(){ return anF; },
      get angE(){ return angE; },
      get angS(){ return angS; },
      get angW(){ return angW; },
      get angW4(){ return angW4; },
      get angsOf(){ return angsOf; },
      get angsQ(){ return angsQ; },
      get arcQ(){ return arcQ; },
      get asDec(){ return asDec; },
      get askD(){ return askD; },
      get at01(){ return at01; },
      get atLev(){ return atLev; },
      get atRest(){ return atRest; },
      get atS(){ return atS; },
      get barP(){ return barP; },
      get because(){ return because; },
      get bestQ(){ return bestQ; },
      get bigA(){ return bigA; },
      get blend(){ return blend; },
      get boxAt(){ return boxAt; },
      get boxL(){ return boxL; },
      get boxOf(){ return boxOf; },
      get buildSteps(){ return buildSteps; },
      get calledBack(){ return calledBack; },
      get camW(){ return camW; },
      get canL(){ return canL; },
      get canX(){ return canX; },
      get cand(){ return cand; },
      get cap(){ return cap; },
      get capS(){ return capS; },
      get cardFig(){ return cardFig; },
      get cardParts(){ return cardParts; },
      get cardWrap(){ return cardWrap; },
      get centred(){ return centred; },
      get chL(){ return chL; },
      get chalB(){ return chalB; },
      get chip(){ return chip; },
      get chips(){ return chips; },
      get chipsOf(){ return chipsOf; },
      get clamp(){ return clamp; },
      get clipB(){ return clipB; },
      get cm(){ return cm; },
      get cmT(){ return cmT; },
      get cmpQ(){ return cmpQ; },
      get cmpT(){ return cmpT; },
      get cor3(){ return cor3; },
      get cor4(){ return cor4; },
      get crs(){ return crs; },
      get curId(){ return curId; },
      get curveS(){ return curveS; },
      get cutSt(){ return cutSt; },
      get dOf(){ return dOf; },
      get dSeg(){ return dSeg; },
      get dashA(){ return dashA; },
      get decE(){ return decE; },
      get decOf(){ return decOf; },
      get decS(){ return decS; },
      get decT(){ return decT; },
      get declutter(){ return declutter; },
      get derive(){ return derive; },
      get dg(){ return dg; },
      get dia(){ return dia; },
      get dir(){ return dir; },
      get dirP(){ return dirP; },
      get dist(){ return dist; },
      get doneS(){ return doneS; },
      get dotH(){ return dotH; },
      get dotS(){ return dotS; },
      get dots(){ return dots; },
      get draw(){ return draw; },
      get drawS(){ return drawS; },
      get dt2(){ return dt2; },
      get dtS(){ return dtS; },
      get dynText(){ return dynText; },
      get ease(){ return ease; },
      get easeOf(){ return easeOf; },
      get endOf(){ return endOf; },
      get endV(){ return endV; },
      get eqAt(){ return eqAt; },
      get eqP(){ return eqP; },
      get eqQ(){ return eqQ; },
      get esc(){ return esc; },
      get evS(){ return evS; },
      get exL(){ return exL; },
      get exT(){ return exT; },
      get exact(){ return exact; },
      get f1(){ return f1; },
      get fH(){ return fH; },
      get facs(){ return facs; },
      get factA(){ return factA; },
      get famAt(){ return famAt; },
      get famF(){ return famF; },
      get famOf(){ return famOf; },
      get famW(){ return famW; },
      get fanS(){ return fanS; },
      get fansS(){ return fansS; },
      get farC(){ return farC; },
      get figS(){ return figS; },
      get figW(){ return figW; },
      get fiveS(){ return fiveS; },
      get fixK(){ return fixK; },
      get flatP(){ return flatP; },
      get foldF(){ return foldF; },
      get fracS(){ return fracS; },
      get fracW(){ return fracW; },
      get frame(){ return frame; },
      get fullK(){ return fullK; },
      get fxQ(){ return fxQ; },
      get g2T(){ return g2T; },
      get gBtn(){ return gBtn; },
      get gaussQ(){ return gaussQ; },
      get gcd(){ return gcd; },
      get giv(){ return giv; },
      get goA(){ return goA; },
      get goT(){ return goT; },
      get grow(){ return grow; },
      get grows(){ return grows; },
      get handDown(){ return handDown; },
      get handMove(){ return handMove; },
      get handOver(){ return handOver; },
      get handUp(){ return handUp; },
      get hdF(){ return hdF; },
      get hdM(){ return hdM; },
      get hdS(){ return hdS; },
      get hdlS(){ return hdlS; },
      get hex3(){ return hex3; },
      get hitB(){ return hitB; },
      get holdA(){ return holdA; },
      get idAt(){ return idAt; },
      get inLim(){ return inLim; },
      get inkM(){ return inkM; },
      get inp(){ return inp; },
      get isFam(){ return isFam; },
      get isHex(){ return isHex; },
      get isInt(){ return isInt; },
      get isS(){ return isS; },
      get isTri(){ return isTri; },
      get keepStep(){ return keepStep; },
      get kiQ(){ return kiQ; },
      get kindA(){ return kindA; },
      get kindS(){ return kindS; },
      get lastF(){ return lastF; },
      get lastK(){ return lastK; },
      get lastL(){ return lastL; },
      get lastStep(){ return lastStep; },
      get lastSvg(){ return lastSvg; },
      get layoutBoard(){ return layoutBoard; },
      get lcm(){ return lcm; },
      get leftM(){ return leftM; },
      get lenOf(){ return lenOf; },
      get lerp(){ return lerp; },
      get lerp2(){ return lerp2; },
      get linS(){ return linS; },
      get lineOf(){ return lineOf; },
      get listAnd(){ return listAnd; },
      get liveAt(){ return liveAt; },
      get liveCard(){ return liveCard; },
      get liveD(){ return liveD; },
      get liveOn(){ return liveOn; },
      get liveS(){ return liveS; },
      get liveSt(){ return liveSt; },
      get lnF(){ return lnF; },
      get lnS(){ return lnS; },
      get locOf(){ return locOf; },
      get low1(){ return low1; },
      get lsQ(){ return lsQ; },
      get lvO(){ return lvO; },
      get lw(){ return lw; },
      get makeQ(){ return makeQ; },
      get mapF(){ return mapF; },
      get mapL(){ return mapL; },
      get mapW(){ return mapW; },
      get markS(){ return markS; },
      get md360(){ return md360; },
      get mean4(){ return mean4; },
      get meetF(){ return meetF; },
      get meetL(){ return meetL; },
      get met(){ return met; },
      get mid0(){ return mid0; },
      get midP(){ return midP; },
      get mixAdd(){ return mixAdd; },
      get mixC(){ return mixC; },
      get mixQ(){ return mixQ; },
      get mixV(){ return mixV; },
      get mixV2(){ return mixV2; },
      get mixW(){ return mixW; },
      get mk180(){ return mk180; },
      get mkFind(){ return mkFind; },
      get mkFour(){ return mkFour; },
      get mkOut(){ return mkOut; },
      get money(){ return money; },
      get mxH(){ return mxH; },
      get namesQ(){ return namesQ; },
      get nearH(){ return nearH; },
      get nearIn(){ return nearIn; },
      get needLive(){ return needLive; },
      get neg(){ return neg; },
      get newChal(){ return newChal; },
      get newState(){ return newState; },
      get nlF(){ return nlF; },
      get nlS(){ return nlS; },
      get nmF(){ return nmF; },
      get nmH(){ return nmH; },
      get nmS(){ return nmS; },
      get nmT(){ return nmT; },
      get nmW(){ return nmW; },
      get noDot(){ return noDot; },
      get noOrph(){ return noOrph; },
      get numA(){ return numA; },
      get numV(){ return numV; },
      get nw(){ return nw; },
      get nw1(){ return nw1; },
      get okCh(){ return okCh; },
      get okD(){ return okD; },
      get okQ(){ return okQ; },
      get okQ4(){ return okQ4; },
      get okT(){ return okT; },
      get onAct(){ return onAct; },
      get onLine(){ return onLine; },
      get onS(){ return onS; },
      get onStepDone(){ return onStepDone; },
      get onVote(){ return onVote; },
      get oneText(){ return oneText; },
      get onto(){ return onto; },
      get optsL(){ return optsL; },
      get ordA(){ return ordA; },
      get out1(){ return out1; },
      get outB(){ return outB; },
      get outD(){ return outD; },
      get outF(){ return outF; },
      get outP(){ return outP; },
      get outSt(){ return outSt; },
      get outT(){ return outT; },
      get outcomeOf(){ return outcomeOf; },
      get ovFor(){ return ovFor; },
      get pAlg(){ return pAlg; },
      get pAlways(){ return pAlways; },
      get pAsx(){ return pAsx; },
      get pBack(){ return pBack; },
      get pCan(){ return pCan; },
      get pCross(){ return pCross; },
      get pCut(){ return pCut; },
      get pDart(){ return pDart; },
      get pExt(){ return pExt; },
      get pExtp(){ return pExtp; },
      get pFam(){ return pFam; },
      get pFill(){ return pFill; },
      get pFlaw(){ return pFlaw; },
      get pFour(){ return pFour; },
      get pN(){ return pN; },
      get pOf(){ return pOf; },
      get pOther(){ return pOther; },
      get pOtherL(){ return pOtherL; },
      get pPoss(){ return pPoss; },
      get pTear(){ return pTear; },
      get pWays(){ return pWays; },
      get pWho(){ return pWho; },
      get paQ(){ return paQ; },
      get pairS(){ return pairS; },
      get parL(){ return parL; },
      get parQ(){ return parQ; },
      get parW(){ return parW; },
      get partN(){ return partN; },
      get partW(){ return partW; },
      get pctT(){ return pctT; },
      get perpP(){ return perpP; },
      get pg(){ return pg; },
      get pgS(){ return pgS; },
      get pick(){ return pick; },
      get pick3(){ return pick3; },
      get pieceR(){ return pieceR; },
      get plS(){ return plS; },
      get placeS(){ return placeS; },
      get plain(){ return plain; },
      get plainT(){ return plainT; },
      get plotAt(){ return plotAt; },
      get polyK(){ return polyK; },
      get proofSt(){ return proofSt; },
      get ptSt(){ return ptSt; },
      get pullC(){ return pullC; },
      get pullL(){ return pullL; },
      get pullQ(){ return pullQ; },
      get q4(){ return q4; },
      get qSig(){ return qSig; },
      get quF(){ return quF; },
      get quadF(){ return quadF; },
      get quadS(){ return quadS; },
      get r6(){ return r6; },
      get rat(){ return rat; },
      get ratH(){ return ratH; },
      get ratT(){ return ratT; },
      get rawS(){ return rawS; },
      get reQ(){ return reQ; },
      get reach(){ return reach; },
      get reachX(){ return reachX; },
      get readNum(){ return readNum; },
      get reduceMotion(){ return reduceMotion; },
      get renderBoard(){ return renderBoard; },
      get renderOverlay(){ return renderOverlay; },
      get renderSprite(){ return renderSprite; },
      get res1(){ return res1; },
      get resFor(){ return resFor; },
      get resQ(){ return resQ; },
      get rhQ(){ return rhQ; },
      get rightA(){ return rightA; },
      get rnd(){ return rnd; },
      get rodS(){ return rodS; },
      get roomK(){ return roomK; },
      get roomTo(){ return roomTo; },
      get rotF(){ return rotF; },
      get rotP(){ return rotP; },
      get runStep(){ return runStep; },
      get rv(){ return rv; },
      get rvE(){ return rvE; },
      get rzW(){ return rzW; },
      get sN(){ return sN; },
      get same2(){ return same2; },
      get sameL(){ return sameL; },
      get save(){ return save; },
      get sayIt(){ return sayIt; },
      get sb(){ return sb; },
      get sceneAt(){ return sceneAt; },
      get sceneRaw(){ return sceneRaw; },
      get seg(){ return seg; },
      get segX(){ return segX; },
      get setChips(){ return setChips; },
      get setTab(){ return setTab; },
      get shapeQ(){ return shapeQ; },
      get shp(){ return shp; },
      get shufBy(){ return shufBy; },
      get shuffle(){ return shuffle; },
      get sidesOf(){ return sidesOf; },
      get signed(){ return signed; },
      get snap4(){ return snap4; },
      get snapC(){ return snapC; },
      get snapQ(){ return snapQ; },
      get spotA(){ return spotA; },
      get sqP(){ return sqP; },
      get sqQ(){ return sqQ; },
      get stOf(){ return stOf; },
      get stateOf(){ return stateOf; },
      get stepPar(){ return stepPar; },
      get stepr(){ return stepr; },
      get stepsAlg(){ return stepsAlg; },
      get stepsAlways(){ return stepsAlways; },
      get stepsAsx(){ return stepsAsx; },
      get stepsBack(){ return stepsBack; },
      get stepsCan(){ return stepsCan; },
      get stepsChain(){ return stepsChain; },
      get stepsCross(){ return stepsCross; },
      get stepsCut(){ return stepsCut; },
      get stepsDart(){ return stepsDart; },
      get stepsExt(){ return stepsExt; },
      get stepsExtp(){ return stepsExtp; },
      get stepsFill(){ return stepsFill; },
      get stepsFlaw(){ return stepsFlaw; },
      get stepsFor(){ return stepsFor; },
      get stepsFour(){ return stepsFour; },
      get stepsOne(){ return stepsOne; },
      get stepsOther(){ return stepsOther; },
      get stepsPoss(){ return stepsPoss; },
      get stepsTear(){ return stepsTear; },
      get stepsWays(){ return stepsWays; },
      get stepsWho(){ return stepsWho; },
      get stopLive(){ return stopLive; },
      get sumS(){ return sumS; },
      get sumT(){ return sumT; },
      get szF(){ return szF; },
      get tabX(){ return tabX; },
      get tear4(){ return tear4; },
      get tearSt(){ return tearSt; },
      get thumbF(){ return thumbF; },
      get thumbQ(){ return thumbQ; },
      get tie(){ return tie; },
      get tile(){ return tile; },
      get tiles(){ return tiles; },
      get tiltW(){ return tiltW; },
      get tipOf(){ return tipOf; },
      get tl3(){ return tl3; },
      get tog(){ return tog; },
      get told(){ return told; },
      get topHs(){ return topHs; },
      get topRes(){ return topRes; },
      get topSig(){ return topSig; },
      get tornS(){ return tornS; },
      get tourN(){ return tourN; },
      get trQ(){ return trQ; },
      get tri3(){ return tri3; },
      get triAA(){ return triAA; },
      get triB(){ return triB; },
      get triF(){ return triF; },
      get triS(){ return triS; },
      get triSS(){ return triSS; },
      get triSSq(){ return triSSq; },
      get tsp(){ return tsp; },
      get turnA(){ return turnA; },
      get turnO(){ return turnO; },
      get turnP(){ return turnP; },
      get turnQ(){ return turnQ; },
      get turned(){ return turned; },
      get txS(){ return txS; },
      get txW(){ return txW; },
      get un4(){ return un4; },
      get unW(){ return unW; },
      get uni(){ return uni; },
      get unit2(){ return unit2; },
      get unitX(){ return unitX; },
      get verdict(){ return verdict; },
      get viewIn(){ return viewIn; },
      get visSt(){ return visSt; },
      get vs(){ return vs; },
      get vsay(){ return vsay; },
      get vw(){ return vw; },
      get w4(){ return w4; },
      get wN(){ return wN; },
      get wake(){ return wake; },
      get wedS(){ return wedS; },
      get wh3(){ return wh3; },
      get whQ(){ return whQ; },
      get wholeS(){ return wholeS; },
      get winP(){ return winP; },
      get winT(){ return winT; },
      get wkRow(){ return wkRow; },
      get xMany(){ return xMany; },
      get xOf(){ return xOf; },
      get zoneS(){ return zoneS; }
  };
})(HOOK);
/* @WS@ */
const r10 = x => Math.round(x * 1e9) / 1e9;
const rd = (x, dp) => { const f = Math.pow(10, dp); return Math.round(x * f + (x >= 0 ? 1e-9 : -1e-9)) / f; };
const MINUS = "−";
const WC = ENG.wc, SQE = ENG.sq, MB = ENG.mb;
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
  } catch(e){ if(window.__TQQ_DEBUG__) console.error(e); out = ""; }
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
const UNIT_RE = /\s*(?:km\/h|m\/s|m each (?:second|minute)|km an hour|metres? (?:per|each) (?:second|minute)|°\s*[CF]?|degrees?|%|cm|mm|km|kL|mL|kJ|MB|kg|m|L|g|s|h|c|V|volts?|metres?|centimetres?|kilometres?|litres?|grams?|units?|squares?|blocks?|seconds?|minutes?|mins?|hours?|hrs?|days?|weeks?|nights?|pages?|times|cents?|dollars?)\.?$/i;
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
  return { cat:o.cat, eng:o.mq ? o.eng : null, mq:o.mq || null, stop:o.stop || o.start, start:o.start || null, land:o.land || null, help:o.help || null, pic2:o.pic2 || null, sig:o.sig || "", only:o.only || null, only2:o.only2 || null, scn:o.scn || null, scn2:o.scn2 || null, stepT:o.stepT || null, tips:o.tips || null, extra:o.extra || null, set:o.set || null, q:NB(o.q), pic:o.pic || "", steps:[step],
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
const SORTQ = (o, rows, labs) => itemOf(Object.assign({ sig:rows.map(z => z[0]).join() }, o), stepOf(o.cat, "cf", { rows:(o.keep ? rows : shuffle(rows)).map(([h, a]) => ({ h, a })), labs, picks:{}, nudge:o.nudge || "", why:o.why }));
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
const noYes = h => String(h || "").replace(/^(Yes|Right)[:.]\s*(.)/, (m, a, c) => upX(c)).replace(/^<b>(Yes|Right)[:.]<\/b>\s*/, "");
function fromAsk(o, s){ const a = s.ask, ok = a.opts.find(x => String(x[0]) === String(a.ok)), rest = a.opts.filter(x => x !== ok); return MC(Object.assign({ q:a.q, opts:[ok].concat(rest).map(x => cap(x[1])), whys:[null].concat(rest.map(x => a.why ? a.why[x[0]] : null)), why:() => noYes(a.why && a.why[a.ok]) }, o)); }
/* =====================================================================
   WHAT THE FOUR PAPERS SHARE: figures on a card (drawn by the tools' own
   figS, tools/relate/figs.js), triangles and quadrilaterals to make, exact
   geometry on a grid of dots, and the words.
   INCLUSIVE names (Jeff, 19 Dec): isosceles is at least two equal sides, a
   trapezium has at least one pair of parallel sides, a square is a
   rectangle and a rhombus.
   ===================================================================== */
const FX = WC || SQE || MB;
const { RZ, rzW, triAA, triSS, turnP, centred, mid0, eqAt, kindS, kindA, sidesOf, angsOf, paQ, rhQ, reQ, sqQ, kiQ, trQ, QD, fxQ, namesQ, shapeQ, UPN, KIN, QN, turnQ, viewIn, figW, anF, meetF } = FX;
const f1n = v => v.toFixed(1), LVE = { sweet:"sweet", mild:"mild", medium:"med", spicy:"spicy" }, lowL = l => l === "sweet" || l === "mild", upTo = n => [...Array(n).keys()], half = () => Math.random() < .5;
const CQ = { ok:"#15803d", okF:"#bbf7d0", bad:"#dc2626", badF:"#fecaca", pick:"#6d28d9", pickF:"#ddd6fe", ink:"#0f172a", line:"#334155", soft:"#94a3b8", grid:"#cbd5e1", eq:"#6d28d9", ra:"#c2410c", par:"#0f766e", hot:"#c2410c", x:"#db2777" };
const TL3 = ["ABC", "PQR", "DEF", "XYZ", "KLM", "RST", "GHJ"], TL4 = ["PQRS", "KLMN", "EFGH", "WXYZ", "JKLM"], nwm = s => `<span class="nw">${s}</span>`, TRN = [30, 55, 105, 140, 160, 200, 235, 290, 325];
const tl3 = level => level === "sweet" ? "ABC" : pick(TL3.slice(1)), tl4 = level => level === "sweet" ? "ABCD" : pick(TL4), trnL = level => level === "sweet" ? 0 : pick(TRN);
/* names of parts, for letters n: a side by its opposite corner (triangle) or its number (quadrilateral), an angle by its corner */
const S3 = [[1, 2], [0, 2], [0, 1]], S4Q = [[0, 1], [1, 2], [3, 2], [0, 3]], K3 = ["BC", "AC", "AB"], K4 = ["AB", "BC", "DC", "AD"], Z3 = ["BAC", "ABC", "ACB"], Z4 = ["BAD", "ABC", "BCD", "ADC"], LT4 = "ABCD";
const sd3 = (n, i) => nwm(S3[i].map(k => n[k]).join("")), sd4 = (n, i) => nwm(S4Q[i].map(k => n[k]).join("")), an1 = c => nwm(`∠${c}`), tri_ = n => nwm(`△${n}`), eqN = (a, b) => nwm(`${plainT(a)} = ${plainT(b)}`), prN = (a, b) => nwm(`${plainT(a)} ∥ ${plainT(b)}`), dgN = v => nwm(`${vs(v)}°`), cmN = v => nwm(`${vs(v)}\u00a0cm`);
const aA = w => (/^[aeiou]/.test(plainT(w)) ? "an " : "a ") + w, plQ = z => z === "rhombus" ? "rhombuses" : z === "square" ? "squares" : z + "s", listOr = L => L.length < 2 ? L.join("") : L.slice(0, -1).join(", ") + " or " + L[L.length - 1];
const KSW = { e:"equilateral", i:"isosceles", s:"scalene" }, KAW = { a:"acute-angled", r:"right-angled", o:"obtuse-angled" };

/* ---------- a figure for the card ----------
   triFig(P, o): n letters · t ticks on [BC, CA, AB] · a arcs at each corner · box corners with a right-angle box · al words in the angles · sl words on the sides
   quaFig(P, o): the same for [AB, BC, DC, AD], with ar arrows · dg draw the diagonals (M is where they cross) · dt ticks on AM, BM, CM, DM · db a right-angle box at M */
const markZ = (o, i, z, an) => { const e = {}; if(o.box && o.box.includes(i)) e.box = 1; if(o.a && o.a[i]) Object.assign(e, { n:o.a[i], c:CQ.eq }); if(o.al && o.al[i]){ e.l = o.al[i]; if(!e.c) e.c = /x/.test(o.al[i]) ? CQ.x : CQ.line; if(/x/.test(o.al[i])) e.f = .16; } if(Object.keys(e).length) an[z] = e; };
function triFig(P, o){ o = o || {}; const F0 = { p:{ A:P[0], B:P[1], C:P[2] }, nm:o.n ? { A:o.n[0], B:o.n[1], C:o.n[2] } : null, fill:["ABC"], seg:["BC", "AC", "AB"], t:{}, an:{}, sl:{} }; if(!F0.nm) delete F0.nm; if(o.no) F0.no = "ABC"; upTo(3).forEach(i => { if(o.t && o.t[i]) F0.t[K3[i]] = o.t[i]; if(o.sl && o.sl[i]) F0.sl[K3[i]] = o.sl[i]; markZ(o, i, Z3[i], F0.an); }); return F0; }
function quaFig(P, o){
  o = o || {}; const F0 = { p:{ A:P[0], B:P[1], C:P[2], D:P[3] }, fill:["ABCD"], seg:K4.slice(), t:{}, ar:{}, an:{}, sl:{} }; if(o.n) F0.nm = Object.fromEntries(upTo(4).map(i => [LT4[i], o.n[i]]));
  upTo(4).forEach(i => { if(o.t && o.t[i]) F0.t[K4[i]] = o.t[i]; if(o.ar && o.ar[i]) F0.ar[K4[i]] = o.ar[i]; if(o.sl && o.sl[i]) F0.sl[K4[i]] = o.sl[i]; markZ(o, i, Z4[i], F0.an); });
  if(o.dg){ const m = meetF(P[0], P[2], P[1], P[3]); F0.p.M = m; if(!o.nM) F0.no = "M"; else if(F0.nm) F0.nm.M = o.nM; const c = { c:"#1d4ed8", w:.85, z:1 }; F0.seg = F0.seg.concat([["AC", c], ["BD", c]]); if(o.dt) ["AM", "BM", "CM", "DM"].forEach((s, i) => { if(o.dt[i]) F0.t[s] = o.dt[i]; }); if(o.db) F0.an.BMC = { box:1 }; }
  return F0;
}
/* its drawing: the inside of the svg, where every point is, and the size. o: W the widest, H the highest, u the size of the letters */
function figD(F0, o){
  o = o || {}; const G = FX.G, sv = { W:G.W, H:G.H, u:G.u, wide:G.wide, card:G.card, rc:G.rc, e:G.e, obst:G.obst }, u = o.u || 15, px = o.px == null ? u * 1.9 : o.px, w0 = o.win || figW([F0], 0), a = (w0.y1 - w0.y0) / (w0.x1 - w0.x0), W = o.W || 400, H = o.H || 250, s = Math.min((W - 2 * px) / (w0.x1 - w0.x0), (H - 2 * px) / (w0.y1 - w0.y0)), w = s * (w0.x1 - w0.x0) + 2 * px, h = s * (w0.y1 - w0.y0) + 2 * px; let inner = "", q = null; void a;
  Object.assign(G, { W:w, H:h, u, wide:false, card:true, e:1, rc:null });
  try{ const sp = [], V = viewIn({ x:px, y:px, w:w - 2 * px, h:h - 2 * px }, w0), L = [[], [], [], [], []]; q = FX.figS(sp, "f", V, F0, o.fo || {}); if(o.more) o.more(sp, V, q); FX.setChips(sp); FX.declutter(sp).forEach(z => { const t = FX.renderSprite(z); if(t) L[clamp(z.z == null ? 1 : z.z, 0, 4)].push(t); }); inner = L.map(z => z.join("")).join(""); }
  finally { Object.keys(sv).forEach(k => { if(sv[k] === undefined) delete G[k]; else G[k] = sv[k]; }); picDirty = true; }
  return { inner, q, W:w, H:h, u, F:F0 };
}
const svgF = (D, cls, aria, a) => `<svg class="pcPic ePic gfP ${cls || ""}" viewBox="0 0 ${f1n(D.W)} ${f1n(D.H)}" role="img" aria-label="${esc(aria || "The figure for this question")}"${a || ""}>${D.inner}</svg>`;
const figP = (F0, o) => { o = o || {}; const D = figD(F0, o); return svgF(D, o.cls, o.aria, ` style="--vw:${Math.round(D.W)}"`); };
/* a small one, to choose from */
const figO = (F0, name, px) => ({ svg:svgF(figD(F0, { W:186, H:122, u:14.5, px:px == null ? 15 : px }), "gfO"), name });
/* two or more side by side, each with a line under it */
const rowF_ = (L, cls) => `<div class="gfRow ${cls || ""}">${L.map(([h, t]) => `<figure>${h}${t ? `<figcaption>${t}</figcaption>` : ""}</figure>`).join("")}</div>`;

/* ---------- triangles ---------- */
const spin = (P, d) => { const Q = P.length === 3 ? centred(P) : mid0(P); return d ? Q.map(p => turnP(p, d)) : Q; };
const triA = (a, d, z) => spin(triAA(a[0], a[1], a[2], z || 9), d);
/* angles for a kind. The special corner is v */
const angK = (ka, ks, v) => { v = v == null ? rnd(0, 2) : v; const i = (v + 1) % 3, j = (v + 2) % 3, a = []; if(ks === "e") return [60, 60, 60]; if(ks === "i"){ a[v] = ka === "r" ? 90 : ka === "o" ? pick([100, 104, 110, 116, 120, 130]) : pick([30, 36, 40, 44, 50, 70, 76, 80]); a[i] = a[j] = (180 - a[v]) / 2; return a; } const z = ka === "r" ? 90 : ka === "o" ? pick([100, 105, 110, 118, 125]) : pick([72, 75, 78, 80, 84]); a[v] = z; const r = 180 - z; let x; do { x = ka === "a" ? rnd(r - 86, 86) : rnd(18, r - 18); } while(Math.abs(x - (r - x)) < 12 || Math.abs(x - z) < 9 || Math.abs(r - x - z) < 9 || ka === "a" && (x < 34 || r - x < 34)); a[i] = x; a[j] = r - x; return a; };
const tikV = v => [0, 1, 2].map(i => i === v ? 0 : 1);

/* ---------- on a grid of dots everything is exact ---------- */
const d2 = (p, q) => (p[0] - q[0]) ** 2 + (p[1] - q[1]) ** 2, crG = (a, b, c) => (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]), dtG = (a, b, c) => (b[0] - a[0]) * (c[0] - a[0]) + (b[1] - a[1]) * (c[1] - a[1]);
const flat3 = P => crG(P[0], P[1], P[2]) === 0;
/* { s "e" "i" "s", a "a" "r" "o", eq the corners where two equal sides meet, v the largest angle's corner } */
function kind3G(P){ if(flat3(P)) return null; const L = [d2(P[1], P[2]), d2(P[2], P[0]), d2(P[0], P[1])], eq = [0, 1, 2].filter(i => L[(i + 1) % 3] === L[(i + 2) % 3]), D = [0, 1, 2].map(i => dtG(P[i], P[(i + 1) % 3], P[(i + 2) % 3])), o = D.findIndex(x => x < 0), r = D.findIndex(x => x === 0); return { s:eq.length === 3 ? "e" : eq.length ? "i" : "s", a:o >= 0 ? "o" : r >= 0 ? "r" : "a", eq, v:o >= 0 ? o : r >= 0 ? r : L.indexOf(Math.max(...L)), L }; }
/* a quadrilateral on dots, in order: what is true of it */
function kind4G(P){
  const v = (a, b) => [P[b][0] - P[a][0], P[b][1] - P[a][1]], cr = (a, b) => a[0] * b[1] - a[1] * b[0], dt = (a, b) => a[0] * b[0] + a[1] * b[1], T = [0, 1, 2, 3].map(i => crG(P[i], P[(i + 1) % 4], P[(i + 2) % 4])), sg = T.map(Math.sign);
  const X = (a, b, c, d) => { const s = (p, q, r) => Math.sign(crG(p, q, r)); return s(a, b, c) * s(a, b, d) < 0 && s(c, d, a) * s(c, d, b) < 0; };
  if(X(P[0], P[1], P[2], P[3]) || X(P[1], P[2], P[3], P[0])) return { k:"x" }; if(sg.includes(0) || new Set(P.map(String)).size < 4) return { k:"f" };
  const pos = sg.filter(x => x > 0).length; if(pos !== 4 && pos !== 0) return { k:"n", v:(sg.indexOf(pos > 2 ? -1 : 1) + 1) % 4 };
  const L = [d2(P[0], P[1]), d2(P[1], P[2]), d2(P[3], P[2]), d2(P[0], P[3])], par = [cr(v(0, 1), v(3, 2)) === 0, cr(v(1, 2), v(0, 3)) === 0], ra = [0, 1, 2, 3].map(i => dtG(P[i], P[(i + 1) % 4], P[(i + 3) % 4]) === 0), all = L.every(x => x === L[0]), R = ra.every(x => x), kit = L[0] === L[3] && L[1] === L[2] || L[0] === L[1] && L[2] === L[3], deq = d2(P[0], P[2]) === d2(P[1], P[3]), dpp = dt(v(0, 2), v(1, 3)) === 0, T_ = { square:R && all, rectangle:R, rhombus:all, parallelogram:par[0] && par[1], kite:kit, trapezium:par[0] || par[1] }, names = QN.filter(n => T_[n]);
  return { k:"c", L, par, ra, all, kit, deq, dpp, names, best:names[0] || "quadrilateral" };
}

/* ---------- fields and choices ---------- */
const slipA = (ans, L) => slipL(ans, (L || []).filter(z => z && z[0] != null && isFinite(z[0])));
const Fd = (ans, L, o) => F(ans, Object.assign({ unit:"°", al:"The size of the angle", slips:slipA(ans, L) }, o || {}));
const Fc = (ans, L, o) => F(ans, Object.assign({ unit:"cm", al:"The length", slips:slipA(ans, L) }, o || {}));
const Fn = (ans, L, o) => F(ans, Object.assign({ al:"Your answer", slips:slipA(ans, L) }, o || {}));
/* rows of a form: a choice, the right one first · yes or no · a number */
const rowPick = (lab, list, keep) => { const L = []; list.filter(Boolean).forEach(z => { if(!L.some(y => y[1] === z[0])) L.push(["abcdef"[L.length], z[0], z[1]]); }); return { lab, opts:(keep ? keep.map(i => L[i]).filter(Boolean) : shuffle(L)).map(z => [z[0], z[1]]), ans:"a", whys:Object.fromEntries(L.map(z => [z[0], z[2] || null])) }; };
/* choices that keep their order: L = [[words, why not] …], ok which one is right */
const rowOrd = (lab, L, ok) => ({ lab, opts:L.map((z, i) => ["abcdef"[i], z[0]]), ans:"abcdef"[ok], whys:Object.fromEntries(L.map((z, i) => ["abcdef"[i], z[1] || null])) });
const rowF = (lab, field) => ({ lab, field:Object.assign(field, { al:plainT(lab) }) });
/* choices with a reason for each: the right one first. n: how many to show (the right one and the first of the rest) */
const optsD = (L, n) => { const seen = new Set(), out = []; L.filter(Boolean).forEach(z => { const k = typeof z[0] === "string" ? plainT(z[0]) : z[0].svg; if(seen.has(k) || out.length >= (n || 4)) return; seen.add(k); out.push(z); }); return { opts:out.map(z => z[0]), whys:out.map(z => z[1] || null) }; };
const CH = (o, L, n) => MC(Object.assign({}, o, optsD(L, n || 4)));
const chN = level => level === "sweet" ? 3 : 4;
const mqOf = (eng, mq, o) => Object.assign({ eng, mq:Object.assign({ l:"sweet" }, mq) }, o || {});
/* what was wrong with what somebody said? Z: { q, L:[[right reason], [wrong, why] …], w, … } */
const misQ = (cat, M, L) => level => { const k = pick(L[level]), z = M[k](level); if(!z) return null; return MC(Object.assign({ cat, key:"m" + k, q:`${CLAIM(z.who || pick(PEOPLE), z.q)}${z.ask || "That isn’t right. What went wrong?"}`, pic:z.pic || "", why:() => z.w }, z.o || {}, optsD(z.L))); };
/* statements: always, sometimes or never. B = [[words, "a" "s" "n", why] …] */
const AS_N = [["a", "Always"], ["s", "Sometimes"], ["n", "Never"]];
/* several statements in one question: each has a number, and so does its reason */
const rwN = i => `<b class="rwN">${i + 1}</b>`, whyL = L => L.map((h, i) => `<span class="whL">${rwN(i)}<span>${h}</span></span>`).join("");
const asnQ = (o, B, n) => { const G3 = ["a", "s", "n"].map(k => shuffle(B.filter(z => z[1] === k))), L = shuffle([G3[0][0], G3[1][0], G3[2][0]].concat(n > 3 ? [pick(G3.flatMap(g => g.slice(1)))] : []).filter(Boolean)); return SORTQ(Object.assign({ keep:true, why:() => whyL(L.map(z => z[2])), nudge:"Draw one, and try to pull it out of shape.", sig:L.map(z => z[0]).join() }, o), L.map((z, i) => [rwN(i) + z[0], z[1]]), AS_N); };
/* the boards of the three tools, in the parts a question uses */
const wcQ = (tab, mq, o) => mqOf("wc", Object.assign({ tab }, mq), o), sqQ_ = (tab, mq, o) => mqOf("sq", Object.assign({ tab }, mq), o), mbQ = (tab, mq, o) => mqOf("mb", Object.assign({ tab }, mq), o);
/* the three teaching tools, as the model’s panel names them */
const VIEW = { wc:"Where Can C Go?", sq:"Is a Square a Rectangle?", mb:"Must It Be?" };
/* =====================================================================
   A SIZE AND ITS REASON (say): lines of working, each with a box for the
   size and a place for the reason. One bank of reasons for all the lines.
   A line is { lhs what stands before the box, field, or st a line that is
   finished already · r the right reason · no: { reason: why not } }.
   The question is right when every size and every reason is right, and
   each part is marked by itself.
   ===================================================================== */
const SAYQ = (o, lines, bank, more) => { const it = itemOf(o, stepOf(o.cat, "say", Object.assign({ L:lines, bank, vals:lines.map(() => ""), rs:lines.map(() => null), act:0, mN:null, mR:null, why:o.why, full:!!o.full }, more || {}))); it.calc = !!o.calc; return it; };
/* the names of the reasons, each one plain enough to choose by itself */
const RTN = { pD:"diagonals of a parallelogram bisect each other", reD:"diagonals of a rectangle are equal, and bisect each other", rP:"diagonals of a rhombus cross at 90°" }, rtN = k => RTN[k] || RZ[k].t;
const RT = (s, k) => s.full ? RZ[k].full : cap(rtN(k));
const sayLine = (s, i, lock) => {
  const L = s.L[i], f = L.field, mN = s.mN && s.mN[i] != null ? s.mN[i] ? " right" : " wrong" : "", mR = s.mR && s.mR[i] != null ? s.mR[i] ? " right" : " wrong" : "", k = lock ? L.r : s.rs[i], one = s.L.length === 1;
  const box = f ? `<input class="cell ans${lock ? " right" : mN}" data-v="${i}" inputmode="decimal" autocomplete="off" autocorrect="off" spellcheck="false" value="${lock && !s.last ? esc(vs(f.ans)) : esc(s.vals[i] == null ? "" : s.vals[i])}"${lock ? " readonly" : ""} aria-label="${esc((s.L.length > 1 ? `Line ${i + 1}: ` : "") + (f.al || "the size"))}">${f.unit ? `<span class="unitS">${f.unit}</span>` : ""}` : "";
  const slot = one && !lock ? "" : `<button type="button" class="syR${s.act === i && !lock ? " act" : ""}${k ? " has" : ""}${lock ? " right" : mR}" data-ln="${i}"${lock ? " disabled" : ""} aria-label="${esc(`${s.L.length > 1 ? `Line ${i + 1}, ` : ""}reason: ${k ? rtN(k) : "not chosen yet"}`)}">${k ? `(${esc(rtN(k))})` : s.act === i ? "choose its reason below" : "reason?"}</button>`;
  return `<div class="syL${one ? " one" : ""}${!one && plainT(L.lhs || L.st || "").length > 19 ? " wide" : ""}${s.act === i && !lock && !one ? " act" : ""}" data-row="${i}">${s.L.length > 1 ? `<span class="syN">${i + 1}</span>` : ""}<span class="syS eqLine">${NB(L.lhs || L.st || "")}${box}</span>${slot}</div>`;
};
const sayBank = s => { const k = s.rs[s.act], m = s.mR && s.L.length === 1 ? s.mR[0] : null; return `<div class="syB${s.full ? " full" : ""}" role="group" aria-label="Reasons">${s.bank.map(r => `<button type="button" class="syO${k === r ? " on" : ""}${k === r && m === false ? " wrong" : k === r && m ? " right" : ""}" data-rk="${r}" aria-pressed="${k === r}">${RT(s, r)}</button>`).join("")}</div>`; };
const sayTop = s => s.L.length === 1 ? `<div class="syH">Because…</div>` : `<div class="syH">Reasons <span>for line ${s.act + 1}</span></div>`;
const sayHTML = (it, s) => { const lock = isDone(s); return `<div class="syQ${s.L.length === 1 ? " s1" : ""}" id="syQ"><div class="syLs">${s.L.map((z, i) => sayLine(s, i, lock)).join("")}</div>${lock ? "" : `<div id="syBk">${sayTop(s)}${sayBank(s)}</div>`}</div>`; };
function bindSay(s){
  const box = $("syQ"), many = s.L.length > 1;
  const rows = () => { s.L.forEach((z, i) => { const row = box.querySelector(`[data-row="${i}"]`), b = row.querySelector(".syR"); row.classList.toggle("act", many && s.act === i); if(b){ const t = document.createElement("div"); t.innerHTML = sayLine(s, i, false); b.replaceWith(t.querySelector(".syR")); } }); $("syBk").innerHTML = sayTop(s) + sayBank(s); };
  box.addEventListener("click", e => {
    const r = e.target.closest("[data-rk]"), l = e.target.closest("[data-ln]");
    if(r){ const k = r.dataset.rk, at = s.act; s.rs[at] = s.rs[at] === k ? null : k; if(s.mR) s.mR[at] = null; if(many && s.rs[at]){ const n = s.L.map((z, i) => i).find(i => i > at && !s.rs[i]); if(n != null) s.act = n; } rows(); const f = box.querySelector(`[data-rk="${k}"]`); if(f && e.detail === 0) f.focus({ preventScroll:true }); }
    else if(l){ s.act = +l.dataset.ln; rows(); if(e.detail === 0){ const f = box.querySelector(`[data-ln="${s.act}"]`); if(f) f.focus({ preventScroll:true }); } }
  });
  box.querySelectorAll("input[data-v]").forEach(inp => inp.addEventListener("focus", () => { const i = +inp.dataset.v; if(many && s.act !== i && !s.rs[i]){ s.act = i; rows(); } }));
}
function markSay(it, s){
  const n = s.L.length, need = s.L.map((L, i) => [L.field && empty(s.vals[i]), !s.rs[i]]), at = need.findIndex(z => z[0] || z[1]);
  if(at >= 0){ const [a, b] = need[at], w = n > 1 ? ` in line ${at + 1}` : ""; return { invalid:a && b && need.every(z => z[1]) && !s.vals.some(v => !empty(v)) ? `Find the size, and choose the reason${n > 1 ? " for each line" : ""}.` : a ? `Now the size${w}.` : `Now choose the reason${w}.` }; }
  const N0 = s.L.map((L, i) => L.field ? markNum(L.field, s.vals[i]) : { ok:true }), inv = N0.find(r => r.invalid); if(inv) return { invalid:inv.invalid }; const nu = N0.find(r => r.nudge); if(nu && N0.every(r => r.ok || r.nudge)) return { nudge:nu.nudge };
  s.mN = s.L.map((L, i) => L.field ? !!N0[i].ok : null); s.mR = s.L.map((L, i) => s.rs[i] === L.r); const ok = N0.every(r => r.ok) && s.mR.every(x => x); if(ok) return { ok:true };
  const say = i => { const L = s.L[i], a = !L.field || N0[i].ok, b = s.mR[i], no = (L.no || {})[s.rs[i]] || "That fact doesn’t give this line.", sl = N0[i].why || "Work it out again."; return !L.field ? no : `<b>Size:</b> ${a ? "right." : sl} <b>Reason:</b> ${b ? "right." : no}`; };
  const bad = s.L.map((L, i) => i).filter(i => (L => !(!L.field || N0[i].ok) || !s.mR[i])(s.L[i])); s.act = bad[0];
  return { ok:false, fix:`${n > 1 ? `<b>Line ${bad[0] + 1}.</b> ${say(bad[0])}` : say(0)} ${s.why()}` };
}

/* =====================================================================
   PARTS OF A FIGURE TO CLICK (tap): sides "AB", angles "∠BAC", corners
   "·A". ans the right ones; max how many (1: another click changes it).
   ===================================================================== */
const TAPQ = (o, z) => { const s = stepOf(o.cat, "tap", Object.assign({ picks:[], mk:null, max:z.ans.length, why:o.why, H:236 }, z)); s.D = figD(s.F, { W:430, H:s.H, u:16, px:30 }); const it = itemOf(Object.assign({ sig:z.ans.join() + JSON.stringify(s.F.nm || 0) }, o), s); it.calc = false; return it; };
const tpN = (s, k) => { const F0 = s.F, m = x => F0.nm && F0.nm[x] || x; return k[0] === "∠" ? `∠${[...k.slice(1)].map(m).join("")}` : k[0] === "·" ? m(k[1]) : [...k].map(m).join(""); };
const lerpQ = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
/* where a part is: a line, or a wedge */
function partG(s, k, c, on, hit){
  const D = s.D, q = D.q; if(k[0] === "∠"){ const z = k.slice(1), p = q[z[1]], [h, d] = anF(s.F, z, s.F.an[z] && s.F.an[z].rf), r = Math.min(hit ? 46 : 38, FX.dist(p, q[z[0]]) * .6, FX.dist(p, q[z[2]]) * .6); return `<path d="${FX.arcQ(p, h, d, r)}L${f1n(p[0])} ${f1n(p[1])}Z"${hit ? ' fill="transparent"' : ` fill="${c}" fill-opacity=".3" stroke="${c}" stroke-width="3" stroke-linejoin="round"`}/>`; }
  if(k[0] === "·"){ const p = q[k[1]]; return `<circle cx="${f1n(p[0])}" cy="${f1n(p[1])}" r="${hit ? 26 : 12}"${hit ? ' fill="transparent"' : ` fill="${c}" fill-opacity=".25" stroke="${c}" stroke-width="3"`}/>`; }
  const a = q[k[0]], b = q[k[1]], e = hit ? .1 : 0, p1 = lerpQ(a, b, e), p2 = lerpQ(a, b, 1 - e); return `<line x1="${f1n(p1[0])}" y1="${f1n(p1[1])}" x2="${f1n(p2[0])}" y2="${f1n(p2[1])}"${hit ? ' stroke="transparent" stroke-width="30" pointer-events="stroke"' : ` stroke="${c}" stroke-width="${on ? 7 : 5}" stroke-linecap="round" stroke-opacity="${on ? .85 : .5}"`}/>`;
}
function tapG(s){ const done = isDone(s), ok = !!s.last, L = done && !ok ? s.ans : s.picks; return L.map(k => partG(s, k, done ? CQ.ok : s.mk && s.mk[k] === false ? CQ.bad : CQ.pick, true)).join(""); }
const tapW = s => { const k = s.parts[0][0]; return k === "∠" ? ["angle", "angles"] : k === "·" ? ["corner", "corners"] : [s.noun || "side", (s.noun || "side") + "s"]; };
const tapMsg = s => { const w = tapW(s), n = s.picks.length, L = s.picks.map(k => nwm(tpN(s, k))); return !n ? `Click ${s.any ? `every ${w[0]} that fits` : s.max === 1 ? `${/^[aeiou]/.test(w[0]) ? "an" : "a"} ${w[0]} in the figure` : `${wordN(s.max)} ${w[1]} in the figure`}.` : n < s.max && !s.any ? `${listAnd(L)}, and ${s.max - n === 1 ? "one more" : `${wordN(s.max - n)} more`}.` : `${listAnd(L)}.`; };
const tapHTML = (it, s) => { const done = isDone(s), D = s.D; return `<div class="plotQ gfQ${done ? " done" : ""}"><svg class="pcPic ePic gfS" id="gfS" viewBox="0 0 ${f1n(D.W)} ${f1n(D.H)}" style="--vw:${Math.round(D.W)}" role="group" aria-label="${esc(`A figure. Click ${tapW(s)[1]}.`)}">${D.inner}<g id="gfG" class="gfSel">${tapG(s)}</g>${done ? "" : `<g>${s.parts.map(k => `<g class="gfH" data-k="${k}" tabindex="0" role="button" aria-pressed="${s.picks.includes(k)}" aria-label="${esc(cap(tapW(s)[0]) + " " + tpN(s, k))}">${partG(s, k, "", false, true)}<g class="gfO">${partG(s, k, "#7c3aed", false)}</g></g>`).join("")}</g>`}</svg>${done ? "" : `<div class="plotF"><span id="gfM" aria-live="polite">${tapMsg(s)}</span></div>`}</div>`; };
function bindTap(s){
  const svg = $("gfS"), put = k => { s.mk = null; const i = s.picks.indexOf(k); if(i >= 0) s.picks.splice(i, 1); else { if(!s.any && s.picks.length >= s.max) s.picks.shift(); s.picks.push(k); } $("gfG").innerHTML = tapG(s); $("gfM").innerHTML = tapMsg(s); svg.querySelectorAll(".gfH").forEach(g => g.setAttribute("aria-pressed", s.picks.includes(g.dataset.k))); };
  svg.querySelectorAll(".gfH").forEach(g => { g.addEventListener("click", () => put(g.dataset.k)); g.addEventListener("keydown", e => { if(e.key === "Enter" || e.key === " "){ e.preventDefault(); e.stopPropagation(); put(g.dataset.k); } }); });
}
function markTap(it, s){
  const w = tapW(s); if(!s.picks.length) return { invalid:`Click ${s.max === 1 && !s.any ? `${/^[aeiou]/.test(w[0]) ? "an" : "a"} ${w[0]}` : `the ${w[1]}`} first.` }; if(!s.any && s.picks.length < s.max) return { invalid:`Click ${s.max - s.picks.length === 1 ? "one more" : `${wordN(s.max - s.picks.length)} more`}.` };
  const wr = s.picks.filter(k => !s.ans.includes(k)), ms = s.ans.filter(k => !s.picks.includes(k)); if(!wr.length && !ms.length) return { ok:true };
  s.mk = Object.fromEntries(s.picks.map(k => [k, s.ans.includes(k)])); return { ok:false, fix:`${wr.length ? (s.whyK && s.whyK(wr[0]) || `${nwm(tpN(s, wr[0]))} isn’t one.`) : `${ms.length === 1 ? "One is" : `${cap(wordN(ms.length))} are`} missing.`} ${s.why()}` };
}

/* =====================================================================
   PUT THE MARKS ON (mark): t equal lengths, ar parallel sides, bx a right
   angle, a equal angles. A click changes the mark: none, one, two, none.
   What the marks say is tested, not how many strokes are used.
   want: { t:[["AB", "AD"], …], ar:[…], bx:["A"], a:[["B", "D"]] }
   ===================================================================== */
const MKT = { t:"Equal sides", ar:"Parallel sides", bx:"Right angle", a:"Equal angles" }, MKN = { t:3, ar:3, bx:2, a:3 };
const MARKQ = (o, z) => { const s = stepOf(o.cat, "mark", Object.assign({ m:{ t:{}, ar:{}, bx:{}, a:{} }, why:o.why, H:232, tools:["t"], sides:null, cor:null }, z)); s.tool = s.tools[0]; const it = itemOf(Object.assign({ sig:JSON.stringify([z.want, z.F.nm || 0]) }, o), s); it.calc = false; return it; };
const angOf4 = (s, c) => s.F.p.D ? Z4["ABCD".indexOf(c)] : Z3["ABC".indexOf(c)];
/* the figure with these marks on it */
function mkFig(s, m, col){ const F0 = Object.assign({}, s.F, { t:Object.assign({}, m.t), ar:Object.assign({}, m.ar), an:{} }); Object.keys(m.bx).forEach(c => { if(m.bx[c]) F0.an[c === "M" ? "BMC" : angOf4(s, c)] = { box:1, c:col }; }); Object.keys(m.a).forEach(c => { if(m.a[c]) F0.an[angOf4(s, c)] = Object.assign(F0.an[angOf4(s, c)] || {}, { n:m.a[c], c:col || CQ.eq }); }); return figD(F0, { W:430, H:s.H, u:16, px:30 }); }
/* groups that share a mark */
const grpM = o => { const g = {}; Object.keys(o).forEach(k => { if(o[k]) (g[o[k]] = g[o[k]] || []).push(k); }); return Object.values(g).map(L => L.sort()); }, sigM = L => L.map(g => g.slice().sort().join("+")).sort().join("|");
const wantM = s => { const m = { t:{}, ar:{}, bx:{}, a:{} }; ["t", "ar", "a"].forEach(k => (s.want[k] || []).forEach((g, i) => g.forEach(x => { m[k][x] = i + 1; }))); (s.want.bx || []).forEach(x => { m.bx[x] = 1; }); return m; };
const mkSays = (s, m) => { const n = x => nwm(tpN(s, x)), L = []; grpM(m.t).forEach(g => L.push(g.length > 1 ? nwm(g.map(x => tpN(s, x)).join(" = ")) : `${n(g[0])} has a mark that nothing else has`)); grpM(m.ar).forEach(g => L.push(g.length > 1 ? nwm(g.map(x => tpN(s, x)).join(" ∥ ")) : `${n(g[0])} has an arrow that nothing else has`)); grpM(m.a).forEach(g => L.push(g.length > 1 ? nwm(g.map(x => `∠${tpN(s, "·" + x)}`).join(" = ")) : `the arc at ${n("·" + g[0])} is on its own`)); Object.keys(m.bx).forEach(x => { if(m.bx[x]) L.push(x === "M" ? "the diagonals cross at 90°" : nwm(`∠${tpN(s, "·" + x)} = 90°`)); }); return L; };
const mkPrts = s => s.tool === "t" ? s.sides || s.F.seg.filter(z => typeof z === "string") : s.tool === "ar" ? K4 : (s.cor || Object.keys(s.F.p).filter(k => k !== "M")).concat(s.tool === "bx" && s.F.p.M && s.atM ? ["M"] : []).map(c => "·" + c);
const mkMsg = s => { const L = mkSays(s, s.m); return L.length ? s.quiet ? "Click again for two marks, and again to take them off." : `Your marks say: ${listAnd(L)}.` : `Click ${s.tool === "t" ? aA(s.noun || "side") : s.tool === "ar" ? "a side" : s.atM ? "where the diagonals cross" : "a corner"} to put a mark ${s.atM && s.tool === "bx" ? "there" : "on it"}.`; };
/* each fact that the marks state, and whether it is true of the figure as it is drawn */
function mkFacts(s, m){
  const p = s.F.p, V = k => [p[k[1]][0] - p[k[0]][0], p[k[1]][1] - p[k[0]][1]], hy = v => Math.hypot(v[0], v[1]), near = (a, b, e) => Math.abs(a - b) < e, one = (k, g) => mkSays(s, Object.assign({ t:{}, ar:{}, bx:{}, a:{} }, { [k]:g.reduce((o, x) => (o[x] = 1, o), {}) }))[0], L = [];
  const ang = c => { const z = p.D ? "ABCD" : "ABC", i = z.indexOf(c), n = z.length, a = V(c + z[(i + 1) % n]), b = V(c + z[(i + n - 1) % n]); return Math.acos((a[0] * b[0] + a[1] * b[1]) / hy(a) / hy(b)) * 180 / Math.PI; };
  grpM(m.t).forEach(g => L.push({ k:"t", g, s:one("t", g), tru:g.every(x => near(hy(V(x)), hy(V(g[0])), .02)) }));
  grpM(m.ar).forEach(g => L.push({ k:"ar", g, s:one("ar", g), tru:g.every(x => { const a = V(x), b = V(g[0]); return near((a[0] * b[1] - a[1] * b[0]) / hy(a) / hy(b), 0, .004); }) }));
  grpM(m.a).forEach(g => L.push({ k:"a", g, s:one("a", g), tru:g.every(x => near(ang(x), ang(g[0]), .3)) }));
  Object.keys(m.bx).filter(x => m.bx[x]).forEach(x => { const a = x === "M" ? V("AC") : null, b = a && V("BD"); L.push({ k:"bx", g:[x], s:one("bx", [x]), tru:x === "M" ? near((a[0] * b[0] + a[1] * b[1]) / hy(a) / hy(b), 0, .004) : near(ang(x), 90, .3) }); });
  return L;
}
/* a place to click at a corner is inside the shape */
const mkHit = (s, D, k) => { const S2 = { D, F:s.F }; if(k[0] !== "·") return partG(S2, k, "", false, true); if(k[1] === "M") return partG(S2, k, "", false, true); return partG({ D, F:Object.assign({}, s.F, { an:{} }) }, "∠" + angOf4(s, k[1]), "", false, true); };
function markG(s){ const done = isDone(s), D = mkFig(s, done && !s.last ? wantM(s) : s.m, done ? CQ.ok : null); s.D = D; return D.inner + (done ? "" : `<g>${mkPrts(s).map(k => `<g class="gfH" data-k="${k}" tabindex="0" role="button" aria-label="${esc((k[0] === "·" ? k[1] === "M" ? "The crossing" : "Corner " + tpN(s, k) : "Side " + tpN(s, k)))}">${mkHit(s, D, k)}<g class="gfO">${k[0] === "·" && k[1] !== "M" ? partG({ D, F:s.F }, "∠" + angOf4(s, k[1]), "#7c3aed", false) : partG({ D, F:s.F }, k, "#7c3aed", false)}</g></g>`).join("")}</g>`); }
const markHTML = (it, s) => { const done = isDone(s), inner = markG(s); return `<div class="plotQ gfQ mkQ${done ? " done" : ""}">${done || s.tools.length < 2 ? "" : `<div class="mkT" role="group" aria-label="Which mark?">${s.tools.map(t => `<button type="button" class="mkB${s.tool === t ? " on" : ""}" data-tl="${t}" aria-pressed="${s.tool === t}">${MKT[t]}</button>`).join("")}</div>`}<svg class="pcPic ePic gfS" id="gfS" viewBox="0 0 ${f1n(s.D.W)} ${f1n(s.D.H)}" style="--vw:${Math.round(s.D.W)}" role="group" aria-label="A figure to put marks on"><g id="gfG">${inner}</g></svg>${done ? "" : `<div class="plotF"><span id="gfM" aria-live="polite">${mkMsg(s)}</span><button type="button" class="plotX" id="gfC">Clear</button></div>`}</div>`; };
function bindMark(s){
  const svg = $("gfS"), box = svg.closest(".mkQ"), draw = k => { $("gfG").innerHTML = markG(s); $("gfM").innerHTML = mkMsg(s); if(k){ const e = svg.querySelector(`[data-k="${k}"]`); if(e) e.focus({ preventScroll:true }); } };
  const put = (k, key) => { const t = s.tool, c = k[0] === "·" ? k[1] : k, o = s.m[t]; o[c] = ((o[c] || 0) + 1) % MKN[t]; if(t === "bx" && o[c]) delete s.m.a[c]; if(t === "a" && o[c]) delete s.m.bx[c]; draw(key ? k : null); };
  svg.addEventListener("click", e => { const g = e.target.closest(".gfH"); if(g) put(g.dataset.k); });
  svg.addEventListener("keydown", e => { const g = e.target.closest && e.target.closest(".gfH"); if(g && (e.key === "Enter" || e.key === " ")){ e.preventDefault(); e.stopPropagation(); put(g.dataset.k, true); } });
  box.querySelectorAll("[data-tl]").forEach(b => b.addEventListener("click", () => { s.tool = b.dataset.tl; box.querySelectorAll("[data-tl]").forEach(x => { x.classList.toggle("on", x === b); x.setAttribute("aria-pressed", x === b); }); draw(); }));
  $("gfC").addEventListener("click", () => { s.m = { t:{}, ar:{}, bx:{}, a:{} }; draw(); });
}
function markMk(it, s){
  const m = s.m, n = x => nwm(tpN(s, x)); if(!["t", "ar", "bx", "a"].some(k => Object.values(m[k]).some(Boolean))) return { invalid:"Put some marks on the figure first." };
  const one = grpM(m.t).concat(grpM(m.ar)).find(g => g.length < 2); if(one) return { nudge:`The mark on ${n(one[0])} doesn’t say anything yet. What does it match?` }; const o2 = grpM(m.a).find(g => g.length < 2); if(o2) return { nudge:`One arc on its own doesn’t say anything yet. What does ${nwm("∠" + tpN(s, "·" + o2[0]))} match?` };
  const w = wantM(s), D = ["t", "ar", "a", "bx"].filter(k => k === "bx" ? sigM([Object.keys(m.bx).filter(x => m.bx[x])]) !== sigM([Object.keys(w.bx)]) : sigM(grpM(m[k])) !== sigM(grpM(w[k]))); if(!D.length) return { ok:true };
  /* a fact that is there and shouldn't be, or one that is missing */
  const says = mkFacts(s, m), wd = mkFacts(s, w), XS = says.filter(x => !wd.some(y => y.s === x.s)), ex = XS.find(x => !x.tru) || XS.find(x => !wd.some(y => y.k === x.k && x.g.every(z => y.g.includes(z)))) || XS[0], ms = wd.find(x => !says.some(y => y.s === x.s));
  if(!ex) return { ok:false, fix:`Right so far, but nothing on your figure says ${ms.s} yet. ${s.why()}` };
  const part = ex.tru && wd.some(y => y.k === ex.k && ex.g.every(z => y.g.includes(z)));
  return { ok:false, fix:`Your marks say ${ex.s}. ${s.whyX && s.whyX(plainT(ex.s)) || (part ? "That is true, but there is more to show." : ex.tru ? "That is true, but it isn’t what the question asks for." : s.quiet ? "Nothing that we are told makes that certain." : "That isn’t what we are told.")} ${s.why()}` };
}

/* =====================================================================
   PULL A CORNER ON A GRID OF DOTS (pull): it lands on a dot, so equal and
   90° are exact. chk(P) is true, or what is wrong with it. Or choose dots
   (dots): every place that works.
   g: [across, up] · P the corners · mv the ones that move · n letters
   ===================================================================== */
const PULLQ = (o, z) => { const s = stepOf(o.cat, "pull", Object.assign({ why:o.why, moved:false, say:"" }, z)); s.P = z.P.map(p => p.slice()); s.P0 = z.P.map(p => p.slice()); const it = itemOf(Object.assign({ sig:JSON.stringify([z.P, z.sol, z.n]) }, o), s); it.calc = false; return it; };
const DOTSQ = (o, z) => { const s = stepOf(o.cat, "dots", Object.assign({ why:o.why, on:[], mk:null }, z)); const it = itemOf(Object.assign({ sig:JSON.stringify([z.P, z.ans]) }, o), s); it.calc = false; return it; };
const grdG = s => { const [w, h] = s.g, c = Math.min(420 / w, 262 / h, 40), m = 17; return { c, m, W:w * c + 2 * m, H:h * c + 2 * m, X:x => m + x * c, Y:y => m + (h - y) * c, inv:(px, py) => [clamp(Math.round((px - m) / c), 0, w), clamp(Math.round(h - (py - m) / c), 0, h)] }; };
/* equal sides and right angles of what was made, marked once it is checked */
function factG(s, P, g, c){
  const n = P.length, L = P.map((p, i) => d2(p, P[(i + 1) % n])), grp = {}, out = []; L.forEach((l, i) => { (grp[l] = grp[l] || []).push(i); }); let k = 0; Object.values(grp).filter(z => z.length > 1).forEach(z => { k++; z.forEach(i => { const a = P[i], b = P[(i + 1) % n], q = [g.X(a[0]), g.Y(a[1])], r = [g.X(b[0]), g.Y(b[1])], d = Math.hypot(r[0] - q[0], r[1] - q[1]) || 1, u = [(r[0] - q[0]) / d, (r[1] - q[1]) / d]; for(let j = 0; j < k; j++){ const t = (j - (k - 1) / 2) * 6, x = (q[0] + r[0]) / 2 + u[0] * t, y = (q[1] + r[1]) / 2 + u[1] * t; out.push(`<path d="M${f1n(x - u[1] * 7)} ${f1n(y + u[0] * 7)}L${f1n(x + u[1] * 7)} ${f1n(y - u[0] * 7)}" stroke="${CQ.eq}" stroke-width="3" stroke-linecap="round"/>`); } }); });
  P.forEach((p, i) => { const a = P[(i + 1) % n], b = P[(i + n - 1) % n]; if(dtG(p, a, b) || !crG(p, a, b)) return; const q = [g.X(p[0]), g.Y(p[1])], u = z => { const v = [g.X(z[0]) - q[0], g.Y(z[1]) - q[1]], d = Math.hypot(...v) || 1; return [v[0] / d * 13, v[1] / d * 13]; }, s1 = u(a), s2 = u(b); out.push(`<path d="M${f1n(q[0] + s1[0])} ${f1n(q[1] + s1[1])}l${f1n(s2[0])} ${f1n(s2[1])}L${f1n(q[0] + s2[0])} ${f1n(q[1] + s2[1])}" fill="none" stroke="${CQ.ra}" stroke-width="2.6"/>`); }); void c; return out.join("");
}
/* letters outside the shape, and never on a line of it */
function letG(s, P, g){ const n = P.length, c = [P.reduce((a, p) => a + p[0], 0) / n, P.reduce((a, p) => a + p[1], 0) / n]; return P.map((p, i) => { const a = P[(i + 1) % n], b = P[(i + n - 1) % n], u = z => { const v = [z[0] - p[0], z[1] - p[1]], d = Math.hypot(...v) || 1; return [v[0] / d, v[1] / d]; }, x = u(a), y = u(b); let v = [-(x[0] + y[0]), -(x[1] + y[1])], d = Math.hypot(...v); if(d < .15){ v = [-x[1], x[0]]; if(v[0] * (p[0] - c[0]) + v[1] * (p[1] - c[1]) < 0) v = [-v[0], -v[1]]; d = 1; } const R = 21; let tx = g.X(p[0]) + v[0] / d * R, ty = g.Y(p[1]) - v[1] / d * R + 6; if(ty < 15 || ty > g.H - 3){ ty = clamp(ty, 15, g.H - 4); tx = g.X(p[0]) + (v[0] < 0 || v[0] === 0 && p[0] * 2 > s.g[0] ? -R : R); } if(tx < 9 || tx > g.W - 9){ tx = clamp(tx, 9, g.W - 9); ty = clamp(g.Y(p[1]) + (v[1] > 0 ? -R + 5 : R + 7), 15, g.H - 4); } return `<text class="ui halo" x="${f1n(tx)}" y="${f1n(ty)}" font-size="18" text-anchor="middle" fill="${CQ.ink}">${s.n[i]}</text>`; }).join(""); }
function pullG(s){
  const g = grdG(s), done = isDone(s), ok = !!s.last, P = done && !ok ? s.sol : s.P, col = done ? CQ.ok : s.mk ? CQ.bad : CQ.line; let h = "";
  h += `<path d="M${P.map(p => f1n(g.X(p[0])) + " " + f1n(g.Y(p[1]))).join("L")}Z" fill="${done ? "#dcfce7" : s.mk ? "#fee2e2" : "#eef2ff"}" fill-opacity=".75" stroke="${col}" stroke-width="3" stroke-linejoin="round"/>`;
  if(done || s.facts) h += factG(s, P, g); h += letG(s, P, g);
  P.forEach((p, i) => { const mv = s.mv.includes(i); h += mv && !done ? `<g class="gfP1" data-h="${i}" tabindex="0" role="slider" aria-label="${esc(`Corner ${s.n[i]}. Use the arrow keys.`)}" aria-valuetext="${p[0]} across, ${p[1]} up"><circle cx="${f1n(g.X(p[0]))}" cy="${f1n(g.Y(p[1]))}" r="11" fill="${CQ.pick}" stroke="#fff" stroke-width="3"/></g>` : `<circle cx="${f1n(g.X(p[0]))}" cy="${f1n(g.Y(p[1]))}" r="5" fill="${done ? CQ.ok : CQ.ink}"/>`; });
  return h;
}
function dotsG(s){ const g = grdG(s), done = isDone(s), ok = !!s.last, [a, b] = s.P, L = done && !ok ? s.ans : s.on; let h = s.ln ? `<line x1="${f1n(g.X(s.ln[0][0]))}" y1="${f1n(g.Y(s.ln[0][1]))}" x2="${f1n(g.X(s.ln[1][0]))}" y2="${f1n(g.Y(s.ln[1][1]))}" stroke="#fdba74" stroke-width="13" stroke-linecap="round" stroke-opacity=".55"/>` : "";
  L.forEach(i => { const c = s.cand[i]; h += `<path d="M${f1n(g.X(a[0]))} ${f1n(g.Y(a[1]))}L${f1n(g.X(c[0]))} ${f1n(g.Y(c[1]))}L${f1n(g.X(b[0]))} ${f1n(g.Y(b[1]))}" fill="none" stroke="${done ? "#86efac" : "#c4b5fd"}" stroke-width="1.8"/>`; });
  h += `<path d="M${f1n(g.X(a[0]))} ${f1n(g.Y(a[1]))}L${f1n(g.X(b[0]))} ${f1n(g.Y(b[1]))}" stroke="${CQ.line}" stroke-width="4" stroke-linecap="round"/>`; [a, b].forEach((p, i) => { h += `<circle cx="${f1n(g.X(p[0]))}" cy="${f1n(g.Y(p[1]))}" r="5" fill="${CQ.ink}"/><text class="ui halo" x="${f1n(g.X(p[0]) + (i ? 10 : -10))}" y="${f1n(Math.min(g.H - 3, g.Y(p[1]) + 17))}" font-size="18" text-anchor="middle" fill="${CQ.ink}">${s.n[i]}</text>`; });
  s.cand.forEach((p, i) => { const on = L.includes(i), bad = !done && s.mk && on && !s.ans.includes(i); h += `<circle class="gfD" data-d="${i}"${done ? "" : ` tabindex="0" role="button" aria-pressed="${on}" aria-label="Dot ${i + 1}"`} cx="${f1n(g.X(p[0]))}" cy="${f1n(g.Y(p[1]))}" r="${on ? 9 : 6.500}" fill="${on ? done ? CQ.ok : bad ? CQ.bad : CQ.pick : "#fff"}" stroke="${on ? "#fff" : "#c2410c"}" stroke-width="2.4"/>`; }); return h; }
const dotBg = s => { const g = grdG(s); let h = `<rect x="0" y="0" width="${f1n(g.W)}" height="${f1n(g.H)}" fill="#fff"/>`; for(let x = 0; x <= s.g[0]; x++) for(let y = 0; y <= s.g[1]; y++) h += `<circle cx="${f1n(g.X(x))}" cy="${f1n(g.Y(y))}" r="2.2" fill="#94a3b8"/>`; return h; };
const pullMsg = s => s.t === "dots" ? s.on.length ? `${cap(wordN(s.on.length))} chosen. Click one again to take it off.` : "Click the dots." : s.say ? `<b class="nSay">${s.say}</b>` : s.moved ? "" : `Drag ${listOr(s.mv.map(i => nwm(s.n[i])))}, or click a dot.`;
const pullHTML = (it, s) => { const g = grdG(s), done = isDone(s); return `<div class="plotQ gfQ grQ${done ? " done" : ""}"><svg class="pcPic ePic gfS" id="gfS" viewBox="0 0 ${f1n(g.W)} ${f1n(g.H)}" style="--vw:${Math.round(g.W)}" role="group" aria-label="A grid of dots">${dotBg(s)}<g id="gfG">${s.t === "dots" ? dotsG(s) : pullG(s)}</g></svg>${done ? "" : `<div class="plotF"><span id="gfM" aria-live="polite">${pullMsg(s)}</span></div>`}</div>`; };
function bindPull(s){
  const svg = $("gfS"), g = grdG(s), draw = k => { $("gfG").innerHTML = s.t === "dots" ? dotsG(s) : pullG(s); $("gfM").innerHTML = pullMsg(s); if(k != null){ const e = svg.querySelector(k); if(e) e.focus({ preventScroll:true }); } };
  const at = e => { const r = svg.getBoundingClientRect(), z = Math.min(r.width / g.W, r.height / g.H); return [(e.clientX - r.left - (r.width - g.W * z) / 2) / z, (e.clientY - r.top - (r.height - g.H * z) / 2) / z]; };
  if(s.t === "dots"){
    const put = i => { s.mk = null; const k = s.on.indexOf(i); if(k >= 0) s.on.splice(k, 1); else s.on.push(i); };
    svg.addEventListener("click", e => { const p = at(e), b = s.cand.map((c, i) => [i, Math.hypot(g.X(c[0]) - p[0], g.Y(c[1]) - p[1])]).sort((x, y) => x[1] - y[1])[0]; if(b && b[1] < 24){ put(b[0]); draw(); } });
    svg.addEventListener("keydown", e => { const d = e.target.dataset && e.target.dataset.d; if(d != null && (e.key === "Enter" || e.key === " ")){ e.preventDefault(); e.stopPropagation(); put(+d); draw(`[data-d="${d}"]`); } }); return;
  }
  let D = null; const nearH = p => { const b = s.mv.map(i => [i, Math.hypot(g.X(s.P[i][0]) - p[0], g.Y(s.P[i][1]) - p[1])]).sort((x, y) => x[1] - y[1])[0]; return b && b[1] < 34 ? b[0] : null; };
  const put = (i, q) => { if(s.P.some((z, k) => k !== i && z[0] === q[0] && z[1] === q[1])) return; if(q[0] === s.P[i][0] && q[1] === s.P[i][1]) return; s.P[i] = q; s.moved = true; s.mk = null; s.say = ""; draw(); };
  svg.addEventListener("pointerdown", e => { if(e.button) return; const p = at(e), h = nearH(p); D = { h, from:p, mv:false }; if(h == null) return; e.preventDefault(); try{ svg.setPointerCapture(e.pointerId); } catch(z){} svg.classList.add("drag"); });
  svg.addEventListener("pointermove", e => { const p = at(e); if(!D){ if(e.pointerType === "mouse") svg.style.cursor = nearH(p) != null ? "grab" : "pointer"; return; } if(D.h == null) return; if(Math.hypot(p[0] - D.from[0], p[1] - D.from[1]) > 5) D.mv = true; if(D.mv) put(D.h, g.inv(p[0], p[1])); });
  const up = e => { const d = D; D = null; svg.classList.remove("drag"); if(!d || e.type === "pointercancel") return; const p = at(e); if(d.h == null && Math.hypot(p[0] - d.from[0], p[1] - d.from[1]) < 9 && s.mv.length === 1) put(s.mv[0], g.inv(p[0], p[1])); };
  svg.addEventListener("pointerup", up); svg.addEventListener("pointercancel", up);
  /* a finger that starts on the corner moves it; anywhere else it scrolls the page */
  svg.addEventListener("touchstart", e => { if(e.touches.length === 1 && e.cancelable && nearH(at(e.touches[0])) != null) e.preventDefault(); }, { passive:false });
  svg.addEventListener("keydown", e => { const h = e.target.closest && e.target.closest("[data-h]"), k = { ArrowLeft:[-1, 0], ArrowRight:[1, 0], ArrowUp:[0, 1], ArrowDown:[0, -1] }[e.key]; if(!h || !k) return; e.preventDefault(); const i = +h.dataset.h; let q = s.P[i].slice(); do { q = [q[0] + k[0], q[1] + k[1]]; } while(s.P.some((z, j) => j !== i && z[0] === q[0] && z[1] === q[1])); if(q[0] < 0 || q[1] < 0 || q[0] > s.g[0] || q[1] > s.g[1]) return; put(i, q); const el = svg.querySelector(`[data-h="${i}"]`); if(el) el.focus({ preventScroll:true }); });
}
function markPull(it, s){
  if(s.t === "dots"){ if(!s.on.length) return { invalid:"Click the dots first." }; const wr = s.on.find(i => !s.ans.includes(i)), ms = s.ans.filter(i => !s.on.includes(i)).length; if(wr == null && !ms) return { ok:true }; s.mk = 1; return { ok:false, fix:`${wr != null ? s.whyD ? s.whyD(s.cand[wr]) : "One of them doesn’t work." : `Those work, but there ${ms === 1 ? "is one more" : `are ${wordN(ms)} more`}.`} ${s.why()}` }; }
  if(!s.moved) return { invalid:`Drag ${listOr(s.mv.map(i => nwm(s.n[i])))} first.` }; const c = s.chk(s.P); if(c === true) return { ok:true }; if(c && c.nudge) return { nudge:c.nudge }; if(c && c.invalid) return { invalid:c.invalid }; s.mk = 1; return { ok:false, fix:`${c ? c + " " : ""}${s.why()}` };
}

/* numbers that a student finds: they are tested together */
const MAKEQ = (o, fields, tpl, chk) => { const it = NUMQ(o, fields, tpl); it.steps[0].chk = chk; it.calc = !!o.calc; return it; };
function markMake(it, s){
  const one = s.fields.map((f, i) => { const raw = s.vals[i]; if(empty(raw)) return { invalid:PARSE_MSG.vals }; const r = readNum(raw); return r.err ? { invalid:"Type a number in every box." } : r; }), bad = one.find(r => r.invalid); if(bad) return bad; const c = s.chk(one);
  return c === true ? { ok:true, marks:one.map(() => true) } : c && c.nudge ? { nudge:c.nudge } : c && c.invalid ? { invalid:c.invalid } : { ok:false, marks:one.map(() => false), fix:`${c ? c + " " : ""}${s.why()}` };
}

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
    const gph = r.opts.some(z => typeof z[1] !== "string"), long = !gph && Math.max(...r.opts.map(z => plainT(z[1]).length)) > (r.opts.length > 2 ? 15 : 26);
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

/* =====================================================================
   FIND IT AND SAY WHY (fd) — a size and its reason, one line at a time;
   the proofs of 180°, 360° and the exterior angle; what must stay true;
   which line goes wrong; x in the angles (Spicy only). From Must It Be?
   NESA dot points 9 to 12.
   ===================================================================== */
const FAM = MB.FAM, LTF = ["PQRSTN", "EFGHJK", "KLMNPR", "RSTUVW", "FGHJKL"];
const rsn = (r, rp) => `<span class="rsn">(${rzW(r, rp || {})})</span>`;
/* numbers for a figure: any that it allows. st: in steps of */
function genP(f, st, bad){
  const A = FAM[f]; for(let i = 0; i < 500; i++){ const p = {}; Object.keys(A.par).forEach(k => { const [lo, hi, , s0] = A.par[k], s = s0 || st || 1, a = Math.ceil(lo / s), b = Math.floor(hi / s); p[k] = s * rnd(a, b); }); if(A.ok && !A.ok(p)) continue; const b0 = A.build(p, x => x), l = b0.links[b0.links.length - 1]; if(!isInt(r6(l.v)) || l.v === 90 && f !== "rP" || l.v === 60 && ["apex", "base", "isoX", "twoI", "reX", "rhB"].includes(f) || (l.vw || []).filter(z => z[0] > 0 && z[0] !== l.v).length < 1 || bad && bad(p, b0)) continue; return p; }
  return A.make();
}
/* the tool's question for a figure, with its numbers and letters */
const figMQ = (f, level, o) => { o = o || {}; const L = level === "sweet" ? "" : pick(LTF), d = o.up || level === "sweet" ? 0 : half() ? 0 : pick(TRN); return { tab:4, l:LVE[level], kind:FAM[f].lv === 1 ? "one" : "chain", f, p:o.p || genP(f, level === "sweet" ? 5 : 1, o.bad), d, L }; };
const bOf = mq => { const m = MB.mapL(mq.L); return { m, b:MB.fixK(mq.f, mq.p, FAM[mq.f].build(mq.p, m)) }; };
const uOf = b => b.x.u || "°", fldOf = (b, l, k) => { const u = uOf(b), L = (l.vw || []).filter(z => z[0] > 0 && z[0] !== l.v); return u === "°" ? Fd(l.v, L) : Fc(l.v, L); };
/* the lines of the working, each with its reason */
const solB = b => SOL(...b.links.map(l => `${nwm(plainT(MB.lineOf(l, uOf(b))))} ${rsn(l.r, l.rp)}`));
const CATF = { tri:"fd-tri", iso1:"fd-iso", isoS:"fd-iso", equi:"fd-iso", ex1:"fd-ext", xtri:"fd-ext", pA:"fd-spec", pC:"fd-spec", kA:"fd-spec", rP:"fd-spec", pS:"fd-side", pD:"fd-side", reD:"fd-side", rS:"fd-side", quad:"fd-quad" };

/* ---------- one line ---------- */
const askX = b => uOf(b) === "°" ? `How big is ${X_}, and why?` : `How long is ${X_}, and why?`;
function oneOf(F0, o){ o = o || {}; return level => {
  const f = pick(F0), mq = figMQ(f, level, o); if(f === "xtri") mq.kind = "one"; const { b } = bOf(mq), l = b.links[0], n = level === "sweet" ? 2 : 3, W = l.w.slice(0, n), no = Object.fromEntries(l.w), bank = shuffle([l.r].concat(W.map(z => z[0])));
  return SAYQ({ cat:CATF[f], key:f, q:`${b.giv}<br><b>${askX(b)}</b>`, pic:ePic("mb", mq, "f0"), eng:"mb", mq, start:"f0", stop:"f0", land:"v0", full:lowL(level), why:() => `${RZ[l.r].full} ${solB(b)}` }, [{ lhs:nwm("x ="), field:fldOf(b, l), r:l.r, no }], bank);
}; }
const fdTri = oneOf(["tri"]), fdQuad = oneOf(["quad"]), fdIso = oneOf(["iso1", "isoS"]), fdEqu = oneOf(["equi"]), fdExt = oneOf(["ex1"]), fdBack = oneOf(["xtri"]), fdPar = oneOf(["pA", "pC"]), fdSpe = oneOf(["kA", "rP", "rS", "reD"]), fdSid = oneOf(["pS", "pD", "reD", "rS"]), fdKit = oneOf(["kA", "pC"]);

/* ---------- two or three lines, with one bank of reasons ---------- */
const TOT = { tri:180, line:180, coint:180, quad:360, point:360 }, LEN = new Set(["isoS", "pS", "pD", "reD", "rS"]), PRL = new Set(["alt", "corr", "coint"]);
/* why a reason doesn't give this line, when the figure's own list doesn't say */
function whyR(b, i, k){
  const l = b.links[i], own = l.w.find(z => z[0] === k), r = l.r, st = plainT(l.st), par = !!(b.F.ar && Object.keys(b.F.ar).length), rh = /rhombus/.test(b.giv), sp = ["pA", "pS", "pD"].includes(k), rx = r === "triExt"; if(own) return own[1];
  const tot = !!TOT[r] || rx;
  if(k === "equi") return "Nothing says that three sides are equal."; if(k === "rP") return rh ? "That is about where the diagonals cross." : "Nothing says that it is a rhombus."; if(k === "rB" || k === "rS") return rh ? "That is about the rhombus. This line is about one of its triangles." : "Nothing says that it is a rhombus.";
  if(k === "reD" && !/rectangle/.test(b.giv)) return "Nothing says that it is a rectangle."; if(k === "kA") return "It isn’t about those two corners."; if((PRL.has(k) || sp) && !par && !rh && !/rectangle|parallelogram/.test(b.giv)) return "No sides are marked as parallel.";
  if(!tot && (TOT[k] || k === "triExt")) return "This line says that two sizes match. That fact is about a total.";
  if(LEN.has(k)) return LEN.has(r) ? "Those aren’t the lengths in this line." : "That is about lengths. This line is about angles."; if(LEN.has(r)) return "That is about angles. This line is about lengths.";
  if(rx) return "This line is about the angle outside and the two far angles."; if(k === "triExt") return r === "line" ? "These two angles make a straight line." : "This line doesn’t use an angle outside.";
  if(TOT[k] && TOT[r]) return TOT[k] !== TOT[r] ? `That is a total of ${TOT[k]}°. This line starts from ${TOT[r]}°.` : r === "line" ? "The two angles in this line make a straight line. They aren’t the corners of a triangle." : k === "line" ? "The angles in this line are the three corners of a triangle. They don’t sit on one line." : "Those two angles would have to be between parallel lines, on the same side.";
  if(tot) return "That says that two angles match. This line uses a total."; if(PRL.has(k)) return "Those two angles don’t sit like that on the parallel lines."; if(k === "vert") return "They aren’t opposite each other where two lines cross."; void st; return k === "iso" ? "Those two angles aren’t opposite the equal sides of one triangle." : "That isn’t about the two angles in this line.";
}
/* a line without its answer: "∠ABC =" and a box, or a statement that is finished */
function lineF(b, l, last, sl){
  const st = plainT(MB.lineOf(l, uOf(b))), m = /^(.*?)=\s*([^=]*)$/.exec(st); if(last) return { lhs:nwm("x ="), field:fldOf(b, l) };
  const v = l.st && /=\s*([\d.]+)\s*°$/.exec(st); if(!v) return { st:nwm(st) }; const h = st.split("=")[0].trim(); void m; return { lhs:nwm(`${h} =`), field:Fd(+v[1], sl || []) };
}
/* usual wrong sizes for the lines before the last */
const midW = (f, i, p) => ({ isoX:[[[p.e, "That is the angle outside. The two make a straight line."], [360 - p.e, "A straight line is 180°, not 360°."]], [[p.e, "That is the angle outside."], [180 - 2 * (180 - p.e), "That is the angle at the top."]]], base:[[[180 - 2 * p.b, "That is the angle between the equal sides."], [180 - p.b, "The two angles match. Nothing is taken away."]]], twoI:[[[180 - p.b, "That is the angle beside it."], [180 - 2 * p.b, "That is the angle between the equal sides."]]], pTri:[[[p.c, "That is {BAC}. No sides are marked as equal here."], [p.b, "That is {B}."], [180 - p.b, "Take away the other angle as well."]]], rhX:[[[p.a, "That is {A}."]]], reX:[[], [[180 - 2 * p.a, "That is the angle at the crossing."], [90 - p.a, "That is the other part of the corner."]]], kiX:[[[180 - p.b, "Nothing says that they add to 180°."], [p.a, "The equal angles of a kite are between the unequal sides."]]], quX:[[[p.e, "That is the angle outside. The two make a straight line."], [360 - p.e, "A straight line is 180°, not 360°."]]], pIso:[[[180 - p.a, "That is the angle beside it. This one is across from it."]], [[180 - 2 * p.a, "That is the angle between the equal sides."], [180 - p.a, "The two angles match."]]] }[f] || [])[i] || [], ltrW = (L, m) => L.map(z => [z[0], z[1].replace(/\{([A-E]+)\}/g, (_, s) => nwm("∠" + m(s)))]);
function chainOf(F0, o){ o = o || {}; return level => {
  const f = pick(F0), mq = figMQ(f, level === "spicy" ? "medium" : level, o); mq.l = LVE[level]; const { b, m } = bOf(mq), n = b.links.length, right = [...new Set(b.links.map(l => l.r))], W = [...new Set(b.links.flatMap(l => l.w.map(z => z[0])))].filter(k => !right.includes(k)), bank = shuffle(right.concat(shuffle(W).slice(0, level === "mild" ? 2 : 3)));
  const lines = b.links.map((l, i) => Object.assign(lineF(b, l, i === n - 1, ltrW(midW(f, i, mq.p), m)), { r:l.r, no:Object.fromEntries(bank.filter(k => k !== l.r).map(k => [k, whyR(b, i, k)])) }));
  return SAYQ({ cat:n > 2 ? "fd-three" : "fd-two", key:f, q:`${b.giv}<br><b>Find ${X_}. Give a reason for every line.</b>`, pic:ePic("mb", mq, "f0"), eng:"mb", mq, start:"f0", stop:"f0", land:"v" + (n - 1), calc:true, why:() => solB(b) }, lines, bank);
}; }
const fdTwoA = chainOf(["apex", "base", "rhX"]), fdTwoB = chainOf(["kiX", "quX", "pTri"]), fdThrA = chainOf(["isoX", "twoI"]), fdThrB = chainOf(["reX", "rhB", "pIso"]);

/* ---------- torn corners ---------- */
function fdTorn(level){
  const four = level !== "sweet" ? half() : Math.random() < .35, c = rnd(0, four ? MB.QA.length - 1 : MB.TR.length - 1), mq = four ? { tab:3, l:"sweet", kind:"four", c } : { tab:1, l:"sweet", kind:"tear", c }, z = four ? MB.QA[c] : MB.TR[c], G = four ? [z[0], z[1], z[3]] : z, tot = four ? 360 : 180, v = tot - G.reduce((a, x) => a + x, 0), s = G.reduce((a, x) => a + x, 0);
  return NUMQ({ cat:four ? "fd-quad" : "fd-tri", key:"torn", q:`The ${four ? "four" : "three"} corners of ${four ? nwm("ABCD") : tri_("ABC")} are torn off, and their points are put together. ${eqN("∠A", G[0] + "°")}${four ? `, ${eqN("∠B", G[1] + "°")} and ${eqN("∠D", G[2] + "°")}` : ` and ${eqN("∠B", G[1] + "°")}`}. How big is ${an1("C")}?`, pic:ePic("mb", mq, "tear"), eng:"mb", mq, start:"tear", stop:"half", land:"find", calc:false, why:() => `${four ? "They go all the way round, so they add to 360°." : "They make a straight line, so they add to 180°."} ${SOL(nwm(`${tot}° − ${G.map(x => x + "°").join(" − ")} = ${v}°`))}` }, [Fd(v, [[s, "That is the ones that we know, put together."], [(four ? 180 : 360) - s, four ? "They go all the way round. That is more than a straight line." : "They make a straight line, not a full turn."], [tot - G[0], "Take away the others as well."]])], `${nwm("∠C =")} @0@`);
}

/* ---------- could these be its angles? ---------- */
function fdCanB(level){
  const S5 = level === "sweet" ? 10 : 5, T = [], mk = (ok, four) => { const tot = four ? 360 : 180; for(let i = 0; i < 900; i++){ const n = four ? 4 : 3, a = upTo(n - 1).map(() => S5 * rnd(3, Math.floor((four ? 130 : 95) / S5))), s = a.reduce((x, y) => x + y, 0), z = tot + (ok ? 0 : pick([-S5, S5, -2 * S5, 2 * S5])) - s; if(z < 20 || z > (four ? 150 : 130) || z === 90 && a.includes(90) && !four) continue; const A = shuffle(a.concat([z])), k = A.join(); if(T.some(t => t[3] === k)) continue; return [A, ok, four, k]; } return null; };
  const kinds = level === "sweet" ? [[1, 0], [0, 0], [1, 0], [0, 0]] : [[1, 0], [0, 0], [1, 1], [0, 1]]; kinds.forEach(([ok, four]) => { const z = mk(!!ok, !!four); if(z) T.push(z); }); const L = shuffle(T), row = ([A, , four]) => `${level === "sweet" ? "" : four ? "Quadrilateral: " : "Triangle: "}${nwm(A.map(x => x + "°").join(", "))}`;
  return SORTQ({ cat:"fd-can", key:"canB", keep:true, q:level === "sweet" ? "Could these be the three angles of a triangle?" : "Could these be the angles of a triangle, or of a quadrilateral?", nudge:"Add them.", why:() => L.map(([A, ok, four]) => `${nwm(A.map(x => x + "°").join(" + "))} = ${A.reduce((x, y) => x + y, 0)}°${ok ? " ✓" : `, not ${four ? 360 : 180}°`}.`).join(" ") }, L.map(z => [row(z), z[1] ? "y" : "n"]), [["y", "Yes"], ["n", "No"]]);
}

/* ---------- is there enough? ---------- */
const CANW = {
  tri:["It only looks isosceles. Nothing is marked", ["No lengths are given", "Lengths would only make it bigger or smaller. Two marks for equal sides would be enough."], ["The two angles at the bottom are always equal", "Only when the sides opposite them are equal."], "Two of its sides are equal"],
  par:["It only looks like a parallelogram. Nothing is marked", ["No lengths are given", "Lengths alone wouldn’t fix it. Arrows for parallel sides would be enough."], ["Opposite angles are always equal", "Only in some quadrilaterals. This one isn’t marked as one."], "Its opposite sides are parallel"],
  kit:["The marks make it a kite", ["It looks the same on both sides", "Looking isn’t a reason. The marks are."], ["The four angles add to 360°", "That is true, but we only know one of them."], "The marks make it a kite"],
  tr2:["Two sides are marked as equal", ["It looks the same on both sides", "Looking isn’t a reason. The marks are."], ["The three angles add to 180°", "That is true, but we only know one of them."], "Two sides are marked as equal"]
};
function fdEnough(level){
  const c = rnd(0, MB.CAN.length - 1), k = MB.CAN[c], mq = { tab:4, l:LVE[level], kind:"can", c, d:level === "mild" ? 0 : pick(TRN) }, W = CANW[k.k], id = x => x, no = !!k.no;
  return FORMQ({ cat:"fd-enough", key:"en" + (no ? 0 : 1), q:`${k.giv(id)} Is there enough to work out ${X_}?`, pic:ePic("mb", mq, "call"), eng:"mb", mq, start:"call", stop:"call", land:no ? "show" : "v0", why:() => no ? `Pull a corner, and x changes. ${W[0]}, so there isn’t enough.` : `${W[0]}, so x can’t change: ${nwm(`x = ${k.v}°`)} ${rsn(k.r, k.rp(id))}.` },
    [rowOrd("Is there enough?", [["Yes", "Use only what is marked, not what it looks like."], ["No", "Look at the marks again. They hold x still."]], no ? 1 : 0), rowPick("Because…", [[W[0]], W[1], W[2]])]);
}

/* ---------- what must stay true? ---------- */
function fdKeep(level){
  const f = pick(level === "mild" ? ["iso1", "isoS", "ex1", "pA", "pC", "pS", "pD", "reD", "rS", "rP", "kA"] : ["apex", "base", "isoX", "twoI", "pTri", "rhB", "rhX", "reX", "kiX", "pIso"]); for(let i = 0; i < 30; i++){
    const mq = figMQ(f, level === "mild" ? "mild" : "medium", { up:true }), { b } = bOf(mq), k = b.keep; if(!k || /happen to x/.test(k.q)) continue; mq.l = LVE[level];
    return CH({ cat:"fd-keep", key:"keep" + f, q:`${b.giv}<br>${k.q}`, pic:ePic("mb", mq, "f0"), eng:"mb", mq, start:"f0", stop:"f0", stepT:{ f0:["Pull it", "Some things change when it is pulled. Some can’t."] }, set:{ what:true }, land:"keep", why:() => `${k.a[0]}: ${k.a[1]}` }, [[cap(k.a[0])]].concat(k.w.map(z => [cap(z[0]), z[1]])), 4);
  } return null;
}

/* ---------- finish the proof ---------- */
const PRF = {
  sum:level => { const c = rnd(0, MB.TR.length - 1), v = rnd(0, 2), L = level === "mild" ? "ABCDE" : pick(["PQRST", "KLMNP", "EFGHJ"]), mq = { tab:1, l:"med", kind:"fill", c, v, d:0, L }, m = MB.mapL(L), V = "CAB"[v], I = "ABC"[v], J = "BCA"[v], A = z => nwm(`∠${m(z)}`), prl = `${m("DE")} ∥ ${m(I + J)}`;
    return { mq, at:"r0", q:`${nwm(m("DE"))} is drawn through ${nwm(m(V))}, with ${nwm(prl)}. Finish the proof that the angles of △${nwm(m("ABC"))} add to 180°.`, land:"so", end:`Swap each one for the angle that it matches: ${nwm(`∠${m("A")} + ∠${m("B")} + ∠${m("C")} = 180°`)}.`,
      L:[[`${A("D" + V + I)} = ${A(V + I + J)}`, "alt"], [`${A(J + V + "E")} = ${A(V + J + I)}`, "alt"], [`${A("D" + V + I)} + ${A(I + V + J)} + ${A(J + V + "E")} = 180°`, "line"]], bank:["alt", "line", "tri", "corr"].concat(level === "mild" ? [] : ["coint", "point"]),
      no:{ tri:"That is what we are trying to prove, so we can’t use it yet.", corr:"They are on opposite sides of the line that crosses, so they aren’t corresponding.", coint:"Those two match. Co‑interior angles add to 180°.", point:"They only go halfway round: a straight line.", alt:"This line is a total. Alternate angles say that two angles match.", line:"This line says that two angles match. That fact is about a total." } }; },
  out:level => { const c = rnd(0, 3), mq = { tab:2, l:"mild", kind:"extp", c }, A = z => nwm(`∠${z}`); void level;
    return { mq, at:"line", q:`${nwm("AB")} is extended to ${nwm("D")}, and ${nwm("BE")} is drawn with ${nwm("BE ∥ AC")}. Finish the proof about the exterior angle ${nwm("∠CBD")}.`, land:"sum", end:`The two parts make ${nwm("∠CBD")}, so ${nwm("∠CBD = ∠A + ∠C")}.`,
      L:[[`${A("CBE")} = ${A("C")}`, "alt"], [`${A("EBD")} = ${A("A")}`, "corr"]], bank:["alt", "corr", "coint", "triExt"].concat(["line"]), no:{ triExt:"That is what we are trying to prove, so we can’t use it yet.", coint:"Those two match. Co‑interior angles add to 180°.", line:"The two angles are at different points.", alt:"They are on the same side of the line that crosses, so they aren’t alternate.", corr:"They are on opposite sides of the line that crosses, so they aren’t corresponding." } }; },
  out2:level => { const c = rnd(0, 3), mq = { tab:2, l:"mild", kind:"extp", c }, L = level === "medium" ? pick(["ABCD", "PQRS", "KLMN"]) : "ABCD", m = s => [...s].map(z => L["ABCD".indexOf(z)]).join(""), A = z => nwm(`∠${m(z)}`);
    return { mq:null, fig:() => { const [a, c0] = [rnd(44, 62), rnd(48, 74)], P = triAA(a, 180 - a - c0, c0, 8), F0 = triFig(P, { n:L }); F0.p.D = [P[1][0] + 3.6, P[1][1]]; if(F0.nm) F0.nm.D = L[3]; F0.seg.push("BD"); return figP(F0, { H:200 }); }, q:`${nwm(m("AB"))} is extended to ${nwm(m("D"))}. Here is another proof about ${A("CBD")}. Finish it.`, land:null, end:`Both make 180° with ${A("ABC")}, so ${nwm(`∠${m("CBD")} = ∠${m("A")} + ∠${m("C")}`)}.`,
      L:[[`${A("A")} + ${A("C")} + ${A("ABC")} = 180°`, "tri"], [`${A("CBD")} + ${A("ABC")} = 180°`, "line"]], bank:["tri", "line", "triExt", "vert", "quad"], no:{ triExt:"That is what we are trying to prove, so we can’t use it yet.", vert:"Vertically opposite angles match. This line is a total.", quad:"There are only three corners here, and a total of 180°.", tri:"One of these two angles is outside the triangle.", line:"These three are the corners of the triangle. They don’t sit on one line." } }; }
};
const proofOf = K => level => { const z = PRF[pick(K)](level), mk = l => ({ st:l[0], r:l[1], no:z.no }); return SAYQ(Object.assign({ cat:"fd-proof", key:"proof", q:z.q, pic:z.mq ? ePic("mb", z.mq, z.at, { vote:true }) : z.fig(), why:() => `${SOL(...z.L.map(l => `${l[0]} <span class="rsn">(${RZ[l[1]].t})</span>`))}${z.end}` }, z.mq ? { eng:"mb", mq:z.mq, start:z.at, stop:z.at, stepT:{ [z.at]:["The figure", "The line is there. Now say why each step works."] }, land:z.land } : {}), z.L.map(mk), shuffle(z.bank)); };
const fdProof = proofOf(["sum"]), fdProofX = proofOf(["out", "out2"]);

/* ---------- which one is the exterior angle? ---------- */
function fdExtW(level){
  const a = rnd(48, 66), c = rnd(44, 72), P = triAA(a, 180 - a - c, c, 7), B = P[1], d = level === "medium" ? pick([0, 0, 200, 140, 325]) : 0, up = FX.dirP(B, P[2]), pt = (x, y) => [B[0] + x, B[1] + y], pic = (seg, an, extra, px) => { const F0 = triFig(P, {}); F0.no = "ABCDEG"; Object.assign(F0.p, extra); F0.seg = F0.seg.concat(seg); F0.an = an; const R = spinF(F0, d); return figO(R, "a triangle with an angle marked", px); }, D = pt(3.2, 0), E = [B[0] - up[0] * 2.8, B[1] - up[1] * 2.8], mk = { c:CQ.x, f:.26 };
  const right = pic(["BD"], { CBD:mk }, { D }), full = pic([], { ABC:Object.assign({ rf:1 }, mk) }, {}, 28), ins = pic(["BD"], { ABC:mk }, { D }), vert = pic(["BD", "BE"], { DBE:mk }, { D, E }), off = pic(["BG"], { CBG:mk }, { G:pt(2.7, 1.55) });
  return CH({ cat:"fd-ext", key:"extW", gph:true, q:"In which picture is an <b>exterior angle</b> of the triangle marked?", eng:"mb", mq:{ tab:2, l:"med", kind:"back", c:rnd(0, 4), d:0 }, after:true, land:"how", why:() => "It is between a side of the triangle and the next side carried on. With the angle inside, it makes a straight line." }, [[right], [full, "That is everything outside, all the way round: a reflex angle."], [vert, "Both sides are carried on, and that angle is opposite the one inside. It is equal to it."], pick([[off, "That line isn’t a side carried on. It bends at the corner."], [ins, "That one is inside the triangle."]])], 4);
}
const spinF = (F0, d) => d ? FX.mapF(F0, p => turnP(p, d)) : F0;

/* ---------- a corner that points in ---------- */
function fdDart(level){
  const c = rnd(0, MB.DA.length - 1), z = MB.DA[c], inn = half(), ask = inn ? 2 : pick([0, 1, 3]), v = z[ask], K = [0, 1, 2, 3].filter(i => i !== ask), L = pick(LTF), m = MB.mapL(L), P0 = MB.quadF(z[0], z[1], z[3], z[4], z[5]), P = ["A", "B", "C", "D"].map(k => P0[k]), F0 = quaFig(spin(P, pick([0, 0, 25, 340])), { n:m("ABCD") }); Z4.forEach((t, i) => { F0.an[t] = Object.assign({ l:i === ask ? "x" : `${z[i]}°`, c:i === ask ? CQ.x : CQ.line }, i === ask ? { f:.16 } : {}, i === 2 ? { rf:1 } : {}); }); void level;
  const s = K.reduce((a, i) => a + z[i], 0), F2 = Object.assign({}, F0, { seg:F0.seg.concat([["AC", { c:"#1d4ed8", w:.85, d:1, z:1 }]]), an:Object.assign({}, F0.an, { [Z4[ask]]:Object.assign({}, F0.an[Z4[ask]], { l:v + "°", c:CQ.ok }) }) });
  return SAYQ({ cat:"fd-quad", key:"dart", q:`${nwm(m("ABCD"))} is a quadrilateral, and one corner points in. How big is ${X_}, and why?`, pic:figP(F0, { H:250 }), pic2:figP(F2, { H:250 }), calc:true, why:() => `One cut from the corner that points in makes two triangles, so it is still 360°. ${SOL(`${nwm(`x = 360° − ${K.map(i => z[i] + "°").join(" − ")} = ${v}°`)} ${rsn("quad", { q:m("ABCD") })}`)}` },
    [{ lhs:nwm("x ="), field:Fd(v, [[s, "That is the three angles that we know."], [360 - v, inn ? "That is the small angle outside. The one inside is more than 180°." : "That is the other three together."], [Math.abs(180 - s), "Four corners add to 360°."]]), r:"quad", no:{ tri:"This figure has four corners.", point:"x is one corner. The four angles don’t go round one point.", pA:"No sides are marked as parallel.", line:"The angles aren’t on a straight line.", kA:"No sides are marked as equal." } }], shuffle(["quad", "tri", "point", "pA"]));
}

/* ---------- somebody’s working: which line goes wrong, and why? ---------- */
const wkF = L => `<div class="wkQ">${L.map((t, i) => `<div><b>${i + 1}</b><span>${nwm(plainT(t[0]))}${t[1] ? ` <span class="rsn">(${t[1]})</span>` : ""}</span></div>`).join("")}</div>`;
/* { F the figure · giv · ln the lines · bad the first one that isn't true · why the choices · fix } */
const FLB = {
  top:() => { const a = 2 * rnd(18, 42), L = pick(["ABC", "PQR", "KLM"]), [A, B, C] = L; return { F:triFig(spin(triAA((180 - a) / 2, (180 - a) / 2, a, 7), pick([0, 30, 335])), { n:L, t:[1, 1, 0], al:["", "x", dgT(a)] }), giv:`${eqN(C + A, C + B)} and ${eqN("∠" + C, dgT(a))}.`, ln:[[`∠${A} = ∠${C} = ${a}°`, `base angles of isosceles △${L}`], [`x = 180° − ${a}° − ${a}°`, `angle sum of △${L}`], [`x = ${180 - 2 * a}°`]], bad:0, why:[[`${an1(C)} isn’t one of the equal angles: it is between the equal sides`], ["The triangle isn’t isosceles", "Two of its sides are marked as equal."], ["The angles should add to 360°", "A triangle has 180°."]], fix:`The equal angles are ${an1(A)} and ${an1(B)}, opposite the equal sides: ${nwm(`x = (180° − ${a}°) ÷ 2 = ${(180 - a) / 2}°`)}.` }; },
  look:() => { const c = rnd(52, 68), b0 = rnd(50, 70); if(Math.abs(b0 - (180 - b0 - c)) < 3) return null; const e = 180 - b0, L = pick(["ABCD", "PQRS", "KLMN"]), [A, B, C, D] = L, P = triAA(180 - b0 - c, b0, c, 7), F0 = triFig(P, { n:L.slice(0, 3), al:["x", "", dgT(c)] }); F0.p.D = [P[1][0] + 3.3, P[1][1]]; F0.nm.D = D; F0.seg.push("BD"); F0.an.CBD = { l:dgT(e), c:CQ.line }; return { F:F0, giv:`${nwm(A + B)} is extended to ${nwm(D)}.`, ln:[[`∠${A}${B}${C} = 180° − ${e}° = ${b0}°`, "angles on a straight line"], [`x = ∠${A}${B}${C}`, `base angles of isosceles △${A}${B}${C}`], [`x = ${b0}°`]], bad:1, why:[["No sides are marked as equal. It only looks isosceles"], [`${an1(A + B + C)} isn’t ${dgN(b0)}`, `It is: 180° − ${e}° = ${b0}°.`], ["The base angles of an isosceles triangle aren’t equal", "They are. But nothing says that this one is isosceles."]], fix:`Use the exterior angle: ${nwm(`x = ${e}° − ${c}° = ${e - c}°`)}.` }; },
  cut:() => { const b = rnd(104, 124), c = rnd(24, 40), d0 = 180 - b; if(Math.abs(c * 2 - d0) < 8 || b + c > 158) return null; const y = 180 - b - c, k = 6.4, bc = k * Math.sin(c * Math.PI / 180) / Math.sin(y * Math.PI / 180), L = pick(["ABCD", "PQRS", "KLMN"]), [A, B, C, D] = L, F0 = quaFig(paQ(k, bc, 180 - b), { n:L, ar:[1, 2, 1, 2] }); F0.seg.push(["AC", { c:"#1d4ed8", w:.85, z:1 }]); F0.an = { ABC:{ l:dgT(b), c:CQ.line }, BAC:{ l:dgT(c), c:CQ.line }, CAD:{ l:"x", c:CQ.x, f:.16 } }; return { F:F0, giv:`${nwm(L)} is a parallelogram.`, ln:[[`∠${D}${A}${B} = 180° − ${b}° = ${d0}°`, `co‑interior angles, ${A}${D} ∥ ${B}${C}`], [`x = ${d0}° ÷ 2`, `the diagonal ${A}${C} cuts the angle in half`], [`x = ${vs(d0 / 2)}°`]], bad:1, why:[["The diagonals of a parallelogram cut each other in half, not the angles"], [`${an1(D + A + B)} isn’t ${dgN(d0)}`, `It is: 180° − ${b}° = ${d0}°.`], [`${nwm(A + C)} isn’t a diagonal`, "It joins two opposite corners, so it is."]], fix:`The two parts make ${dgN(d0)}: ${nwm(`x = ${d0}° − ${c}° = ${d0 - c}°`)}.` }; },
  near:() => { const c = rnd(58, 80), b0 = rnd(42, 58); if(Math.abs(b0 - c) < 6) return null; const e = 180 - b0, L = pick(["ABCD", "PQRS", "KLMN"]), [A, B, C, D] = L, P = triAA(180 - b0 - c, b0, c, 7), F0 = triFig(P, { n:L.slice(0, 3), al:["x", "", dgT(c)] }); F0.p.D = [P[1][0] + 3.3, P[1][1]]; F0.nm.D = D; F0.seg.push("BD"); F0.an.CBD = { l:dgT(e), c:CQ.line }; return { F:F0, giv:`${nwm(A + B)} is extended to ${nwm(D)}.`, ln:[[`∠${A}${B}${C} = 180° − ${e}° = ${b0}°`, "angles on a straight line"], [`x = ${e}° − ${b0}°`, `exterior angle of △${A}${B}${C}`], [`x = ${e - b0}°`]], bad:1, why:[["The exterior angle equals the two far angles, not the one beside it"], [`${an1(A + B + C)} isn’t ${dgN(b0)}`, `It is: 180° − ${e}° = ${b0}°.`], [`${an1(C + B + D)} isn’t an exterior angle`, "It is: a side is carried on."]], fix:`The far angles are x and ${an1(C)}: ${nwm(`x = ${e}° − ${c}° = ${e - c}°`)}.` }; },
  opp:() => { const a = pick([[62, 78], [70, 64], [58, 75], [66, 80]]), L = pick(["PQRS", "KLMN", "EFGH"]), [A, B, C, D] = L, P = [[0, 0], [8, 0], null, null], h = 4, r = Math.PI / 180; P[3] = [h / Math.tan(a[0] * r), h]; P[2] = [8 - h / Math.tan(a[1] * r), h]; if(P[2][0] - P[3][0] < 1.6) return null; return { F:quaFig(P, { n:L, ar:[1, 0, 1, 0], al:[dgT(a[0]), "", "x", ""] }), giv:`${nwm(L)} is a trapezium, with ${prN(A + B, D + C)}. ${eqN("∠" + B, dgT(a[1]))}.`, ln:[[`x = ∠${A}`, `opposite angles of ${L}`], [`x = ${a[0]}°`]], bad:0, two:1, why:[["Opposite angles match in a parallelogram. Only one pair of sides is parallel here"], [`${an1(A)} isn’t opposite x`, "It is: they are across from each other."], ["The angles of a trapezium don’t add to 360°", "They do, in every quadrilateral."]], fix:`Use the parallel sides: ${nwm(`x = 180° − ${a[1]}° = ${180 - a[1]}°`)} (co‑interior angles).` }; }
};
const dgT = v => `${vs(v)}°`;
function flawQ(K, n){ return level => { let z = null, k = ""; for(let i = 0; i < 40 && !z; i++){ k = pick(K); z = FLB[k](); } if(!z) return null; const who = pick(PEOPLE);
  return FORMQ({ cat:"fd-flaw", key:"flaw" + k, q:`${z.giv} ${who} worked out x. One line is the first to go wrong.${wkF(z.ln)}`, pic:figP(z.F, { H:200 }), why:() => `Line ${z.bad + 1}: ${lc1(plainT(z.why[0][0]) === z.why[0][0] ? z.why[0][0] : z.why[0][0])}. ${z.fix}` },
    [rowOrd("Which line?", z.ln.map((t, i) => [`Line ${i + 1}`, i < z.bad ? `Line ${i + 1} is right.` : "It follows from a line that was wrong already."]), z.bad), rowPick("What is wrong with it?", z.why)]); }; }
const lc1 = s => /^(<|A |I |[A-Z]{2})/.test(s) ? s : s.charAt(0).toLowerCase() + s.slice(1);
const fdFlawA = flawQ(["top", "look"]), fdFlawB = flawQ(["cut", "near", "opp"]), fdFlaw = flawQ(["top", "look", "cut", "near", "opp"]);

/* ---------- does it show that it must be true? ---------- */
const PROOF_Y = [
  ["I drew a line through C parallel to AB. The alternate angles match, and the three make a straight line.", "It works for every triangle, whatever its angles are."],
  ["One diagonal cuts any quadrilateral into two triangles, and 2 × 180° = 360°.", "There is always a cut like that, and every triangle has 180°."],
  ["The exterior angle and the two far angles both make 180° with the angle beside it.", "It uses two facts that are true for every triangle."]
];
const PROOF_N = [
  ["I measured the angles of 50 triangles. They always came to about 180°.", "50 isn’t every triangle, and “about” isn’t exactly."],
  ["I tore off the corners, and they fitted along my ruler.", "It is one triangle, and 179° would look the same."],
  ["In an equilateral triangle, 60° + 60° + 60° = 180°.", "That is only one kind of triangle."],
  ["I pulled the corner on the screen, and the total never changed.", "The screen shows that it happens, not why it has to."],
  ["Our whole class cut out a triangle, and everyone got 180°.", "That is one triangle each. It isn’t a reason."],
  ["A square has four right angles, and 4 × 90° = 360°.", "That is only one kind of quadrilateral."]
];
function fdWho(level){ void level; const L = shuffle(shuffle(PROOF_Y).slice(0, 2).map(z => z.concat("y")).concat(shuffle(PROOF_N).slice(0, 2).map(z => z.concat("n")))); return SORTQ({ cat:"fd-proof", key:"who", keep:true, q:"Is it a proof, or is it only an example?", nudge:"Would it still work for a triangle that nobody has drawn yet?", why:() => whyL(L.map(z => z[1])) }, L.map((z, i) => [`${rwN(i)}“${z[0]}”`, z[2]]), [["y", "A proof"], ["n", "Not a proof"]]); }

/* ---------- always, sometimes, never ---------- */
const FD_AS = [
  ["An exterior angle of a triangle is bigger than each of the two far angles.", "a", "An exterior angle is the two far angles together, so it is bigger than each one."],
  ["An exterior angle of a triangle is obtuse.", "s", "An exterior angle is acute when the angle beside it is obtuse."],
  ["An exterior angle and the angle beside it add to 180°.", "a", "They make a straight line."],
  ["The angles of a big triangle add to more than those of a small one.", "n", "Every triangle has 180°, big or small."],
  ["Two angles of a triangle add to more than 90°.", "s", "In a right-angled triangle the two small ones add to exactly 90°."],
  ["The largest angle of a triangle is 60° or more.", "a", "If all three were less than 60°, they would add to less than 180°."],
  ["A triangle has two angles of 95°.", "n", "Two angles of 95° are more than 180° already."],
  ["A quadrilateral has four obtuse angles.", "n", "Four angles of more than 90° would add to more than 360°."],
  ["A quadrilateral has three obtuse angles.", "s", "100°, 100°, 100° and 60° add to 360°, and a square has none."],
  ["In a parallelogram, two angles next to each other add to 180°.", "a", "They are co‑interior angles on parallel lines."],
  ["The angles of a non-convex quadrilateral add to 360°.", "a", "One cut still makes two triangles."],
  ["Opposite angles of a kite are equal.", "s", "One pair always matches. Both pairs match only in a rhombus."],
  ["The equal angles of an isosceles triangle are 90° each.", "n", "Two of them would make 180°, with nothing left for the third."]
];
const fdAsn = level => asnQ({ cat:"fd-always", key:"asn", q:"Is it always true, sometimes true or never true?", nudge:"Think of a very thin one, and a very wide one." }, FD_AS, level === "spicy" ? 4 : 3);

/* ---------- 720° or 360°? ---------- */
function fdCross(level){
  void level; const c = rnd(0, 2), side = half(), mq = { tab:3, l:"spicy", kind:"cross", c };
  return side ? CH({ cat:"fd-proof", key:"cross", q:"A point on one side of a quadrilateral is joined to the other two corners. That makes 3 triangles, and <span class=\"nw\">3 × 180° = 540°</span>. What has to be taken away to get the four corners?", eng:"mb", mq, after:true, land:"side", why:() => "The three angles at the point make a straight line, and they aren’t corners. 540° − 180° = 360°." }, [["180°: the angles at the point make a straight line"], ["360°: the angles at the point make a full turn", "The point is on a side, so they only go halfway round."], ["Nothing: a quadrilateral like this has 540°", "Every quadrilateral has 360°."], ["90°: there is a right angle at the point", "Nothing says that there is."]])
    : CH({ cat:"fd-proof", key:"cross", q:`${CLAIM(pick(PEOPLE), "Both diagonals cut a quadrilateral into 4 triangles, and <span class=\"nw\">4 × 180° = 720°</span>. So its angles add to 720°.")}What is the mistake?`, pic:ePic("mb", mq, "call"), eng:"mb", mq, start:"call", stop:"call", stepT:{ call:["Four triangles", "Look for angles that aren’t corners of the shape."] }, land:"take", why:() => "The four angles where the diagonals cross make a full turn, 360°, and they aren’t corners. 720° − 360° = 360°." }, [["The four angles in the middle aren’t corners of the shape"], ["Those triangles don’t have 180° each", "Every triangle has 180°."], ["The diagonals make only two triangles", "Two cuts that cross make four."], ["It works, because it isn’t a square", "Every quadrilateral has the same total."]]);
}

/* ---------- another way to the same answer ---------- */
function fdWays(level){
  void level; const c = rnd(0, MB.WYS.length - 1), w = MB.WYS[c], id = x => x, b = FAM[w.f].build(w.p, id), two = w.two(w.p, id), mq = { tab:4, l:"spicy", kind:"ways", c }, right = [...new Set(two.map(t => t.r))], W = [...new Set(two.flatMap(t => t.w.map(z => z[0])))].filter(k => !right.includes(k)), extra = b.links.map(l => l.r).filter(k => !right.includes(k)), bank = shuffle(right.concat([...new Set(W.concat(extra))].slice(0, 3)));
  const own = (t, k) => { const z = t.w.find(y => y[0] === k); return z ? z[1] : b.links.some(l => l.r === k) ? `That is the first way. This one doesn’t use it.` : right.includes(k) ? "That is the reason for the other line." : "That fact doesn’t give this line."; };
  return SAYQ({ cat:"fd-ways", key:"ways", q:`${b.giv} ${w.who} found x like this:${wkF(b.links.map(l => [MB.lineOf(l, "°"), rzW(l.r, l.rp)]))}Here is another way${two.length > 1 ? "" : " for the last line"}. Give the reason${two.length > 1 ? "s" : ""}.`, pic:ePic("mb", mq, "one", { vote:true }), eng:"mb", mq, start:"one", stop:"one", stepT:{ one:["The first way", "The sizes in green were found the first way."] }, land:two.length > 1 ? "t1" : "t0", why:() => SOL(...two.map(t => `${t.st} ${rsn(t.r, t.rp)}`)) }, two.map(t => ({ st:t.st, r:t.r, no:Object.fromEntries(bank.filter(k => k !== t.r).map(k => [k, own(t, k)])) })), bank);
}

/* ---------- x in the angles: Spicy only (Jeff, 27 Dec) ---------- */
const algF = g => { const F0 = Object.assign({}, g.F, { an:{}, sl:{} }); g.S.forEach(([z, a, c]) => { const e = MB.exL(a, c); if(g.cm) F0.sl[z] = [`${MB.exT(a, c)} cm`, a ? CQ.x : null]; else F0.an[z] = { l:e, c:a ? CQ.x : CQ.line, f:a ? .1 : 0 }; }); return F0; };
const EQH = t => `<span class="eqn nb">${t.replace(/x/g, X_)}</span>`;
const algOf = L => level => {
  void level; const c = pick(L), g = MB.ALG[c], mq = { tab:g.t, l:"spicy", kind:"alg", c }, [bz, ba, bc] = g.S[g.big], V = ba * g.x + bc, un = g.cm ? "cm" : "°", id = x => x, who = g.cm ? nwm(bz) : bz === "ACB" || bz === "ABC" || bz === "BAC" ? an1(bz) : an1(bz);
  void id; return FORMQ({ cat:"fd-alg", key:"alg" + g.r, q:`${g.r === "triExt" ? `${nwm("AB")} is extended to ${nwm("D")}. ` : g.r === "pA" || g.r === "coint" || g.r === "pS" ? `${nwm("ABCD")} is a parallelogram. ` : g.r === "iso" ? `${eqN("CA", "CB")}. ` : ""}Choose the equation, solve it, and find ${who}.`, pic:ePic("mb", mq, "f0"), eng:"mb", mq, start:"f0", stop:"f0", land:"size", calc:true, why:() => `${RZ[g.r].full} ${SOL(EQH(g.eq), ...g.ls.map(EQH), nwm(g.chk))}` },
    [rowPick("Which equation?", [[EQH(g.eq)]].concat(g.ew.map(z => [EQH(z[0]), z[1]]))), rowF(EQH("x ="), Fn(g.x, g.xw.concat(V !== g.x ? [[V, "That is the size. x is what makes it."]] : []))), rowF(nwm(`${plainT(who)} =`), Object.assign(Fn(V, V !== g.x ? [[g.x, "That is x. Put it into the size."]] : []), { unit:un }))]);
};
const fdAlgA = algOf([0, 1, 2, 3, 4, 5, 6, 7]), fdAlgB = algOf([8, 9, 10, 11, 12]);

/* ---------- mistakes ---------- */
const FDMIS = {
  ext:() => { const a = rnd(40, 64), b = rnd(50, 75); return { q:`The angle inside is ${a}°, so the exterior angle is 360° − ${a}° = ${360 - a}°.`, L:[["An exterior angle makes a straight line with the angle inside, not a full turn"], [`It should be ${a}° too`, "They would match only if they were both 90°."], [`It should be 90° − ${a}°`, "Nothing here says 90°."]], w:`A side is carried on, so the two make 180°: ${nwm(`180° − ${a}° = ${180 - a}°`)}.`, b }; },
  bot:() => ({ q:"The equal angles of an isosceles triangle are always the two at the bottom.", L:[["They are opposite the equal sides, whichever way the triangle is turned"], ["They are always the two at the top", "Turn it round, and they move. The equal sides decide."], ["An isosceles triangle has no equal angles", "It has two. The equal sides decide which."]], w:"Turn the triangle, and the equal angles go with it. Each one is opposite one of the equal sides." }),
  half:() => { const a = 2 * rnd(20, 38); return { q:`The top angle of my isosceles triangle is ${a}°, so each of the others is ${a / 2}°.`, L:[[`Take ${a}° away from 180° first, then halve what is left`], [`They are ${a}° each`, "That is only true when all three sides are equal."], [`They are 180° − ${a}° = ${180 - a}° each`, "That is the two of them together."]], w:`${nwm(`(180° − ${a}°) ÷ 2 = ${(180 - a) / 2}°`)}. Check: ${nwm(`${a}° + ${(180 - a) / 2}° + ${(180 - a) / 2}° = 180°`)}.` }; },
  co:() => { const a = rnd(100, 128); return { q:`In my parallelogram ${nwm("∠A")} is ${a}°, so ${nwm("∠B")} is ${a}° too.`, L:[["Angles next to each other are co‑interior. They add to 180°"], ["All four angles add to 180°", "They add to 360°."], ["Angles next to each other add to 90°", "They are co‑interior angles on parallel lines."]], w:`${nwm(`∠B = 180° − ${a}° = ${180 - a}°`)}. The one that matches ${nwm("∠A")} is ${nwm("∠C")}, across from it.` }; },
  big:() => ({ q:"If I make every side of a triangle twice as long, its angles add to 360°.", L:[["Longer sides don’t change the angles. They still add to 180°"], ["They add to 180° × 3", "The angles stay as they were."], ["It isn’t a triangle any more", "It still has three straight sides."]], w:"Every triangle has 180°, whatever its size." })
};
const fdMis = misQ("fd-mis", FDMIS, { sweet:["bot", "big"], mild:["bot", "ext", "co", "big"], medium:["half", "ext", "co"], spicy:["half", "ext"] });

/* ---------- which two things could it be? ---------- */
function fdIso2(level){
  void level; const a = pick([40, 50, 70, 80, 36, 72, 44, 52, 64, 76]), p = 180 - 2 * a, q = (180 - a) / 2, L = pick(["ABC", "PQR", "KLM"]);
  return MAKEQ({ cat:"fd-two", key:"iso2", q:`One angle of an isosceles triangle is ${dgN(a)}. There are <b>two</b> different triangles that it could be. What are the other two angles in each one?`, eng:"mb", mq:{ tab:4, l:"med", kind:"chain", f:"apex", p:{ a }, d:0, L:"" }, after:true, land:"v1", calc:true, sig:String(a), why:() => `If ${dgN(a)} is one of the equal angles, the others are ${dgN(a)} and ${dgN(p)}. If it is between the equal sides, the others are ${dgN(q)} and ${dgN(q)}.` }, upTo(4).map(i => F([a, p, q, q][i], { unit:"°", al:"An angle" })), `<span class="tw">One triangle:</span> @0@ <span class="tw">and</span> @1@|<span class="tw">The other:</span> @2@ <span class="tw">and</span> @3@`, xs => {
    const A = xs.map(z => z.x), pr = [[A[0], A[1]], [A[2], A[3]]].map(z => z.slice().sort((x, y) => x - y)), W = [[Math.min(a, p), Math.max(a, p)], [q, q]], is = z => W.findIndex(w => eqv(w[0], z[0]) && eqv(w[1], z[1])), i = is(pr[0]), j = is(pr[1]); if(i >= 0 && j >= 0) return i !== j ? true : { nudge:"Both of yours are the same triangle. Find the other one." }; const k = i < 0 ? 0 : 1, s = pr[k][0] + pr[k][1]; void L; return !eqv(s + a, 180) ? `${nwm(`${a}° + ${vs(pr[k][0])}° + ${vs(pr[k][1])}° = ${vs(s + a)}°`)}, not 180°.` : "Two of the three angles have to be equal."; });
}
/* =====================================================================
   MIXED (mx) — only in the whole-outcome quiz: the same facts put to work
   somewhere else in Stage 4. Perimeter, the number plane, ratio, averages
   and chance. No model beside them: the figure is on the card.
   ===================================================================== */
const CM = v => cmN(v), DGR = v => dgN(v), nw = nwm, CS = v => `${vs(v)}\u00a0cm`;
const fgQ = (P, o, H) => figP(quaFig(P, o), { H:H || 210 }), fgT = (P, o, H) => figP(triFig(P, o), { H:H || 210 });
/* ---------- sides and perimeter ---------- */
function mxPerim(level){
  const n = tl4(level), t = n.slice(0, 3), S = i => sd4(n, i), k = pick(lvAt(level, [["rho", "iso", "par"], ["rhoB", "isoB", "par", "kit"], ["isoC", "parB", "kitB"], ["two", "one", "same"]])), d = trnL(level);
  if(k === "rho"){ const a = rnd(6, 14); return NUMQ({ cat:"mx-perim", key:"rho", calc:false, q:`${nwm(n)} has the marks shown. What is its perimeter?`, pic:fgQ(turnQ(rhQ(5.2, 64), d), { n, t:[1, 1, 1, 1], sl:[CS(a), "", "", ""] }), why:() => `The marks say that all four sides are ${CM(a)}. 4 × ${a} = ${4 * a}.` }, [Fc(4 * a, [[a, "That is one side. Go all the way round."], [2 * a, "There are four equal sides."], [a * a, "That multiplies two sides. The perimeter is the distance round the edge."]], { al:"The perimeter" })]); }
  if(k === "rhoB"){ const a = rnd(6, 16); return NUMQ({ cat:"mx-perim", key:"rhoB", calc:false, q:`The perimeter of a rhombus is ${CM(4 * a)}. How long is each side?`, why:() => `All four sides of a rhombus are equal: ${4 * a} ÷ 4 = ${a}.` }, [Fc(a, [[2 * a, "That is half of it. There are four equal sides."], [16 * a, "That makes it longer. Share the perimeter between four sides."]])]); }
  if(k === "iso" || k === "isoC" || k === "isoB"){
    const e = rnd(8, 15), b = rnd(5, e - 2), P = 2 * e + b, pic = o => fgT(turnQ([[0, 0], [5, 0], [2.5, 6]], 0), Object.assign({ n:t, t:[1, 1, 0] }, o));
    if(k === "iso") return NUMQ({ cat:"mx-perim", key:"iso", calc:false, q:"What is the perimeter of this triangle?", pic:pic({ sl:[CS(e), "", CS(b)] }), why:() => `The marks say that two sides are ${CM(e)}. ${e} + ${e} + ${b} = ${P}.` }, [Fc(P, [[e + b, "One side has no measurement. Its mark tells you how long it is."], [e + 2 * b, `The two sides with marks are both ${CM(e)}.`]], { al:"The perimeter" })]);
    if(k === "isoB") return NUMQ({ cat:"mx-perim", key:"isoB", calc:false, q:`The perimeter of this triangle is ${CM(P)}. How long is ${sd3(t, 2)}?`, pic:pic({ sl:["", CS(e), ""] }), why:() => `Both marked sides are ${CM(e)}. ${P} − ${e} − ${e} = ${b}.` }, [Fc(b, [[P - e, "Take away both of the equal sides."], [r6((P - e) / 2), "The other marked side is the same length as this one."]])]);
    return NUMQ({ cat:"mx-perim", key:"isoC", calc:false, q:`The perimeter of this triangle is ${CM(P)}. How long is each of the two equal sides?`, pic:pic({ sl:["", "", CS(b)] }), why:() => `Take away the side that we know: ${P} − ${b} = ${2 * e}. The other two share it equally: ${2 * e} ÷ 2 = ${e}.` }, [Fc(e, [[2 * e, "That is the two equal sides together."], [r6(P / 2), "Take away the side that we know first."], [r6(P / 3), "That shares it between three equal sides."]])]);
  }
  if(k === "par" || k === "parB"){
    const a = rnd(9, 16), b = rnd(4, a - 2), P = 2 * (a + b), F0 = o => fgQ(turnQ(paQ(6.8, 4.2, 62), d), Object.assign({ n, ar:[1, 2, 1, 2] }, o));
    if(k === "par") return NUMQ({ cat:"mx-perim", key:"par", calc:false, q:`What is the perimeter of ${nwm(n)}?`, pic:F0({ sl:[CS(a), CS(b), "", ""] }), why:() => `Its opposite sides are parallel, so it is a parallelogram, and its opposite sides are equal. ${a} + ${b} + ${a} + ${b} = ${P}.` }, [Fc(P, [[a + b, "Two sides have no measurement. Use opposite sides."], [a * b, "That multiplies two sides. The perimeter is the distance round the edge."], [4 * a, "Its four sides aren’t all equal."]], { al:"The perimeter" })]);
    return NUMQ({ cat:"mx-perim", key:"parB", calc:false, q:`The perimeter of ${nwm(n)} is ${CM(P)}. How long is ${S(1)}?`, pic:F0({ sl:[CS(a), "", "", ""] }), why:() => `Opposite sides are equal, so ${S(0)} and ${S(2)} are both ${CM(a)}. ${P} − ${2 * a} = ${2 * b}, and ${2 * b} ÷ 2 = ${b}.` }, [Fc(b, [[P - a, `${S(2)} is ${CM(a)} as well.`], [2 * b, "That is two sides together."], [r6((P - a) / 3), "The other three sides aren’t all equal."]])]);
  }
  if(k === "kit" || k === "kitB"){
    const a = rnd(5, 9), b = a + rnd(3, 7), P = 2 * (a + b), F0 = o => fgQ(kiQ(2.7, 4.8, 1.9), Object.assign({ n, t:[1, 2, 2, 1] }, o)), L4 = SQE.fxQ(kiQ(2.7, 4.8, 1.9)).len, sh = L4[0] < L4[1] ? 0 : 1, sl = [0, 1, 2, 3].map(() => ""); sl[sh] = CS(a); if(k === "kit") sl[1 - sh] = CS(b);
    if(k === "kit") return NUMQ({ cat:"mx-perim", key:"kit", calc:false, q:"What is the perimeter of this kite?", pic:F0({ sl }), why:() => `Sides with the same mark are equal: ${a} + ${a} + ${b} + ${b} = ${P}.` }, [Fc(P, [[a + b, "Two sides have no measurement. Their marks tell you how long they are."], [a * b, "That multiplies two sides. The perimeter is the distance round the edge."]], { al:"The perimeter" })]);
    return NUMQ({ cat:"mx-perim", key:"kitB", calc:false, q:`The perimeter of this kite is ${CM(P)}. How long is each of its <b>long</b> sides?`, pic:F0({ sl }), why:() => `The two short sides are ${CM(2 * a)} together. ${P} − ${2 * a} = ${2 * b}, and ${2 * b} ÷ 2 = ${b}.` }, [Fc(b, [[2 * b, "That is the two long sides together."], [P - a, "There are two short sides."], [r6((P - a) / 3), "The other three sides aren’t all equal."]])]);
  }
  if(k === "two"){ const a = rnd(7, 10), b = a + rnd(1, 3); return MAKEQ({ cat:"mx-perim", key:"two", calc:false, q:`Two sides of an isosceles triangle are ${CM(a)} and ${CM(b)}. Its perimeter could be two different lengths. What are they?`, why:() => `The third side matches one of the two: ${a} + ${a} + ${b} = ${2 * a + b}, or ${a} + ${b} + ${b} = ${a + 2 * b}.` }, [Fc(2 * a + b, [], { al:"One perimeter" }), Fc(a + 2 * b, [], { al:"The other perimeter" })], "@0@ or @1@", Vr => { const V = Vr.map(z => z.x), s = V.slice().sort((x, y) => x - y), w = [2 * a + b, a + 2 * b]; return s[0] === w[0] && s[1] === w[1] ? true : w.includes(V[0]) || w.includes(V[1]) ? "One of them is right. The third side could match the other side instead." : "Two of its three sides are equal, so the third side matches one of these."; }); }
  if(k === "one"){ const [a, b] = pick([[4, 9], [5, 11], [3, 8], [6, 14]]); return NUMQ({ cat:"mx-perim", key:"one", calc:false, q:`Two sides of an isosceles triangle are ${CM(a)} and ${CM(b)}. Only one perimeter is possible. What is it?`, why:() => `With sides of ${a}, ${a} and ${b}, the two short sides don’t reach each other, because ${a} + ${a} is less than ${b}. So its sides are ${a}, ${b} and ${b}.` }, [Fc(a + 2 * b, [[2 * a + b, `Try to draw it: ${a} + ${a} is less than ${b}, so the sides don’t meet.`], [a + b, "It has a third side, and that matches one of these."]], { al:"The perimeter" })]); }
  const m = pick([2, 3, 4, 5]), T = 4 * m, R = 3 * m, z = pick(["rhombus", "square"]); return NUMQ({ cat:"mx-perim", key:"same", calc:false, q:`An equilateral triangle and a ${z} have the same perimeter. Each side of the triangle is ${CM(T)}. How long is each side of the ${z}?`, why:() => `The perimeter is 3 × ${T} = ${3 * T} cm. The ${z} shares it between four equal sides: ${3 * T} ÷ 4 = ${R}.` }, [Fc(R, [[3 * T, "That is the perimeter. Share it between four sides."], [T, "The same perimeter, but one more side to share it."]])]);
}
/* ---------- the number plane ---------- */
const xyT = p => nw(`(${vs(p[0])}, ${vs(p[1])})`), cor2 = (z, W) => [F(z[0], { al:"x", slips:slipA(z[0], W || []) }), F(z[1], { al:"y", slips:[] })];
function mxPlane(level){
  const n = pick(["ABCD", "PQRS", "EFGH"]), neg = level === "medium" || level === "spicy", win = neg ? [-6, 6, -5, 5] : [0, 10, 0, 7], c = p => p.map(v => v), K = lvAt(level, [["rec"], ["par", "iso"], ["parN", "kit"], ["mid", "rhN"]]), k = pick(K);
  const ink = "#1e293b", draw = (P, nm, line, ex) => planeSVG(Object.assign({ win, sq:neg ? 23 : 28, lines:line ? [{ pts:P, c:PLN.teal }] : [], pts:P.map((p, i) => { const l = P.reduce((a, q) => a + q[0], 0) / P.length, h = P.reduce((a, q) => a + q[1], 0) / P.length; return [p[0], p[1], nm[i], ink, p[0] < l ? -9 : 9, p[1] < h ? 17 : -7]; }), aria:`Points ${P.map((p, i) => `${nm[i]} (${p[0]}, ${p[1]})`).join(", ")}` }, ex || {}));
  if(k === "iso"){ const x0 = rnd(1, 3), w = 2 * rnd(2, 3), y0 = 1, h = rnd(3, 5), t = n.slice(0, 3), C = [x0 + w / 2, y0 + h]; return NUMQ({ cat:"mx-plane", key:"iso", calc:false, tight:true, q:`${nwm(t[0])}, ${nwm(t[1])} and ${nwm(t[2])} make an isosceles triangle with ${eqN(sd3(t, 0), sd3(t, 1))}. ${nwm(t[2])} is above ${sd3(t, 2)}, and its y-coordinate is ${C[1]}. Where is ${nwm(t[2])}?`, pic:draw([[x0, y0], [x0 + w, y0]], t, true), why:() => `${nwm(t[2])} is the same distance from both, so it is straight above the middle of ${sd3(t, 2)}: ${xyT(C)}.` }, cor2(C, [[x0, `That is straight above ${nwm(t[0])}. Then the two sides aren’t equal.`], [x0 + w, `That is straight above ${nwm(t[1])}. Then the two sides aren’t equal.`], [w / 2, `That is half the length of ${sd3(t, 2)}. Start from ${nwm(t[0])}.`]]), "( @0@ , @1@ )"); }
  if(k === "kit"){ const [x, w] = pick([[1, 2], [2, 2], [2, 3], [1, 4], [-2, 3], [3, 2]]), y0 = -4, y1 = rnd(1, 2), y2 = 4, P = [[x, y0], [x + w, y1], [x, y2], [x - w, y1]]; return NUMQ({ cat:"mx-plane", key:"kit", calc:false, tight:true, q:`${nwm(n)} is a kite, with ${eqN(sd4(n, 0), sd4(n, 3))}. Where is ${nwm(n[3])}?`, pic:draw(P.slice(0, 3), n, true), why:() => `${nwm(n[0] + n[2])} is its line of symmetry. ${nwm(n[1])} is ${w} to the right of it, so ${nwm(n[3])} is ${w} to the left: ${xyT(P[3])}.` }, cor2(P[3], [[-P[1][0], `The fold is along ${nwm(n[0] + n[2])}, not along the y-axis.`], [x, `That is on the line ${nwm(n[0] + n[2])}.`]]), "( @0@ , @1@ )"); }
  if(k === "mid"){ let A, M; do { A = [rnd(-5, -2), rnd(-4, 4)]; M = [rnd(1, 2), rnd(-3, 3)]; } while([0, -1].includes(A[1]) || [0, -1].includes(M[1]) || 2 * M[1] - A[1] < -5 || A[0] === M[0] || A[1] === M[1] || 2 * M[0] - A[0] > 6 || 2 * M[1] - A[1] > 5); const C = [2 * M[0] - A[0], 2 * M[1] - A[1]]; return NUMQ({ cat:"mx-plane", key:"mid", calc:false, tight:true, q:`${nwm(n)} is a parallelogram. Its diagonals cross at ${nwm("M")}. Where is ${nwm(n[2])}?`, pic:planeSVG({ win, sq:23, lines:[{ pts:[A, M], c:PLN.teal, dash:"6 5" }], pts:[[A[0], A[1], n[0], ink, -9, 17], [M[0], M[1], "M", PLN.purple, 9, -7]], aria:`${n[0]} (${A}), M (${M})` }), why:() => `The diagonals bisect each other, so ${nwm("M")} is halfway from ${nwm(n[0])} to ${nwm(n[2])}. Make the same move again: ${xyT(C)}.` }, cor2(C, [[r6((A[0] + M[0]) / 2), `That is halfway to ${nwm("M")}. Go past ${nwm("M")}, by the same move again.`], [M[0] - A[0], `That is the move from ${nwm(n[0])} to ${nwm("M")}. Make it again, starting at ${nwm("M")}.`]]), "( @0@ , @1@ )"); }
  let P, z = "parallelogram";
  if(k === "rec"){ const x = rnd(1, 3), y = rnd(1, 2), w = rnd(4, 6), h = rnd(3, 4); P = [[x, y], [x + w, y], [x + w, y + h], [x, y + h]]; z = "rectangle"; }
  else if(k === "par"){ const x = rnd(1, 2), y = rnd(1, 2), w = rnd(4, 5), s = rnd(1, 3), h = rnd(3, 4); P = [[x, y], [x + w, y], [x + w + s, y + h], [x + s, y + h]]; }
  else if(k === "rhN"){ const [u, v] = pick([[[4, 1], [1, 4]], [[4, -1], [1, 4]], [[3, 2], [2, 3]], [[5, 1], [1, 5]]]); const x = rnd(-5, -2), y = rnd(-4, -2); P = [[x, y], [x + u[0], y + u[1]], [x + u[0] + v[0], y + u[1] + v[1]], [x + v[0], y + v[1]]]; z = "rhombus"; }
  else { let u, v; do { u = [rnd(3, 5), rnd(-2, 2)]; v = [rnd(-2, 3), rnd(3, 5)]; const x = rnd(-4, -1), y = rnd(-4, -1); P = [[x, y], [x + u[0], y + u[1]], [x + u[0] + v[0], y + u[1] + v[1]], [x + v[0], y + v[1]]]; } while(!u[1] || P.some(p => p[0] < -5 || p[0] > 5 || p[1] < -4 || p[1] > 4) || !P.some(p => p[0] < 0) || kind4G(P).names.includes("rectangle")); }
  if(neg && P.slice(0, 3).some(p => [0, -1].includes(p[0]) || [0, -1].includes(p[1]))) return null;
  if(P.some(p => p[0] < win[0] || p[0] > win[1] || p[1] < win[2] || p[1] > win[3])) return null;
  const u = [P[0][0] - P[1][0], P[0][1] - P[1][1]], mv = v => [v[0] ? `${Math.abs(v[0])} ${v[0] > 0 ? "right" : "left"}` : "", v[1] ? `${Math.abs(v[1])} ${v[1] > 0 ? "up" : "down"}` : ""].filter(Boolean).join(" and "), D = P[3], al = [P[0][0] + P[1][0] - P[2][0], P[0][1] + P[1][1] - P[2][1]];
  return NUMQ({ cat:"mx-plane", key:k, calc:false, tight:true, q:`${nwm(n)} is a <b>${z}</b>. Where is ${nwm(n[3])}?`, pic:draw(P.slice(0, 3), n, true), why:() => `Opposite sides are parallel and equal, so they make the same move. From ${nwm(n[1])} to ${nwm(n[0])} is ${mv(u)}. From ${nwm(n[2])}, that lands on ${xyT(D)}.` }, cor2(D, k === "rec" ? [[P[1][0], `That is straight above ${nwm(n[1])}. That is where ${nwm(n[2])} is.`]] : al[0] !== D[0] ? [[al[0], `That makes a parallelogram, but its corners don’t go round in the order ${nwm(n)}.`]] : []), "( @0@ , @1@ )");
}
/* ---------- angles in a ratio ---------- */
const RT3 = [[1, 2, 3], [2, 3, 4], [1, 3, 5], [3, 4, 5], [1, 4, 5], [2, 3, 5], [1, 1, 4], [2, 5, 5], [1, 2, 6], [3, 4, 8], [2, 3, 10], [4, 5, 6], [1, 4, 4]], RT4 = [[1, 2, 3, 4], [2, 3, 3, 4], [1, 2, 4, 5], [3, 4, 5, 6], [2, 3, 4, 6], [1, 3, 4, 4], [3, 5, 5, 7]];
function mxRatio(level){
  const quad = level === "spicy" && half(), R = pick(quad ? RT4 : RT3), s = R.reduce((a, b) => a + b, 0), S = quad ? 360 : 180, u = S / s, big = half(), v = (big ? Math.max(...R) : R[0]) * u, o = (big ? R[0] : Math.max(...R)) * u, rs = nw(R.join(" : "));
  if(!Number.isInteger(u)) return null;
  const fd = Fd(v, [[u, "That is one part. How many parts does this angle have?"], [o, big ? "That is the smallest one." : "That is the largest one."], [r6((quad ? 180 : 360) / s * (big ? Math.max(...R) : R[0])), quad ? "The four angles add to 360°." : "The three angles add to 180°."]], {});
  if(quad) return NUMQ({ cat:"mx-ratio", key:"r4", calc:true, q:`The four angles of a quadrilateral are in the ratio ${rs}. How big is the ${big ? "largest" : "smallest"} one?`, why:() => `The four angles add to 360°, and there are ${s} parts. One part is 360° ÷ ${s} = ${DGR(u)}, so it is ${big ? Math.max(...R) : R[0]} × ${DGR(u)} = ${DGR(v)}.` }, [fd]);
  const A = R.map(r => r * u), mx = Math.max(...A), kd = mx === 90 ? 1 : mx > 90 ? 2 : 0;
  return FORMQ({ cat:"mx-ratio", key:"r3", calc:true, q:`The three angles of a triangle are in the ratio ${rs}.`, why:() => `The three angles add to 180°, and there are ${s} parts. One part is 180° ÷ ${s} = ${DGR(u)}, so the angles are ${listAnd(A.map(DGR))}.` }, [rowF(big ? "The largest angle" : "The smallest angle", fd), rowOrd("What kind of triangle is it?", [["Acute-angled", "All three angles would be less than 90°. Work out the largest one."], ["Right-angled", "One angle would be exactly 90°. Work out the largest one."], ["Obtuse-angled", "One angle would be more than 90°. Work out the largest one."]], kd)]);
}
/* ---------- angles and averages ---------- */
function mxMean(level){
  const k = pick(level === "medium" ? ["t3", "med", "miss"] : ["miss4", "med", "t3x"]);
  if(k === "t3"){ const nm = pick(["quadrilateral", "triangle"]), S = nm === "triangle" ? 180 : 360, c = nm === "triangle" ? 3 : 4; return NUMQ({ cat:"mx-mean", key:"t3" + c, calc:false, q:`Nobody has measured the angles of this ${nm}. What is the <b>mean</b> of its ${c === 3 ? "three" : "four"} angles?`, pic:c === 3 ? fgT([[0, 0], [7, 0], [2, 4.6]], { n:"ABC" }) : fgQ(SQE.CV[rnd(0, 3)], { n:"ABCD" }), why:() => `They always add to ${DGR(S)}, so the mean is ${DGR(S)} ÷ ${c} = ${DGR(S / c)}, whatever the shape.` }, [Fd(S / c, [[S, `That is the total. The mean shares it between ${c} angles.`], [c === 3 ? 90 : 60, c === 3 ? "That is for a quadrilateral. A triangle’s angles add to 180°." : "That is for a triangle. A quadrilateral’s angles add to 360°."]], { al:"The mean" })]); }
  if(k === "miss"){ const m = pick([50, 55, 62, 65, 70, 72, 75]); return NUMQ({ cat:"mx-mean", key:"miss", calc:true, q:`Two angles of a triangle have a mean of ${DGR(m)}. How big is the third angle?`, why:() => `Two angles with a mean of ${DGR(m)} add to 2 × ${DGR(m)} = ${DGR(2 * m)}. The third is 180° − ${DGR(2 * m)} = ${DGR(180 - 2 * m)}.` }, [Fd(180 - 2 * m, [[180 - m, `That takes away the mean only once. The two angles add to ${DGR(2 * m)}.`], [2 * m, "That is the two angles together."], [360 - 2 * m, "The angles of a triangle add to 180°."]])]); }
  if(k === "miss4"){ const m = pick([75, 80, 85, 95, 100, 105]); return NUMQ({ cat:"mx-mean", key:"miss4", calc:true, q:`Three angles of a quadrilateral have a mean of ${DGR(m)}. How big is the fourth angle?`, why:() => `Three angles with a mean of ${DGR(m)} add to 3 × ${DGR(m)} = ${DGR(3 * m)}. The fourth is 360° − ${DGR(3 * m)} = ${DGR(360 - 3 * m)}.` }, [Fd(360 - 3 * m, [[360 - m, `That takes away the mean only once. The three angles add to ${DGR(3 * m)}.`], [3 * m, "That is the three angles together."]])]); }
  if(k === "t3x"){ const a = pick([40, 50, 60, 70, 80]), b = pick([80, 90, 100, 110]), t = a + b, r = 360 - t; if(r / 2 === a || r / 2 === b) return null; return NUMQ({ cat:"mx-mean", key:"rest", calc:true, q:`Two angles of a quadrilateral are ${DGR(a)} and ${DGR(b)}. What is the <b>mean</b> of the other two?`, why:() => `The other two add to 360° − ${DGR(a)} − ${DGR(b)} = ${DGR(r)}. Their mean is ${DGR(r)} ÷ 2 = ${DGR(r / 2)}.` }, [Fd(r / 2, [[r, "That is the two of them together."], [90, "That is the mean of all four."], [t / 2, "That is the mean of the two that we know."]], { al:"The mean" })]); }
  const a = pick([94, 100, 104, 110, 116, 120, 130]), b = (180 - a) / 2; return NUMQ({ cat:"mx-mean", key:"med", calc:true, q:`One angle of an isosceles triangle is ${DGR(a)}. What is the <b>median</b> of its three angles?`, why:() => `${DGR(a)} can’t be one of the equal ones, so the other two are (180° − ${DGR(a)}) ÷ 2 = ${DGR(b)}. In order: ${b}, ${b}, ${a}. The middle one is ${DGR(b)}.` }, [Fd(b, [[60, "That is the mean. The median is the middle one, in order."], [a, "In order, that is the last one."], [180 - a, "That is the other two together."]], { al:"The median" })]);
}
/* ---------- chance ---------- */
const CHQ = [["always has four right angles", ["rectangle", "square"], "sweet"], ["always has four equal sides", ["rhombus", "square"], "sweet"], ["always has two pairs of parallel sides", ["parallelogram", "rectangle", "rhombus", "square"], "sweet"], ["always has equal diagonals", ["rectangle", "square"], "mild"], ["always has diagonals that cross at 90°", ["rhombus", "square", "kite"], "mild"], ["always has diagonals that bisect each other", ["parallelogram", "rectangle", "rhombus", "square"], "mild"], ["is always a square", ["square"], "sweet"], ["is always a trapezium", ["parallelogram", "rectangle", "rhombus", "square", "trapezium"], "mild"], ["is always a kite", ["rhombus", "square", "kite"], "mild"]];
function mxChance(level){
  const z = pick(CHQ.filter(c => level === "mild" || c[2] === "sweet")), v = z[1].length, W = [1, 2, 3, 4, 5].filter(x => x !== v).sort((a, b) => Math.abs(a - v) - Math.abs(b - v)).slice(0, 3), T = x => `${x} out of 6`;
  return CH({ cat:"mx-chance", key:"card" + v, sig:z[0], q:`Six cards say: square, rectangle, rhombus, parallelogram, kite, trapezium. You take one without looking. What is the chance that the shape on it <b>${z[0]}</b>?`, why:() => `${v === 1 ? "Only one of the six" : `${cap(["", "", "Two", "Three", "Four", "Five"][v].toLowerCase())} of the six`}: ${listAnd(z[1])}.` }, [[T(v)]].concat(W.map(x => [T(x), x < v ? "There are more than that. Go through all six names." : "That is too many. It has to be true every time."])), 4);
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
        cardEl.querySelectorAll(".ptAns, .mrow, .keyAns, .mcP, .stp, .rBank, .solL, .tblP, .valT, .fQ, .fGrid, .sen, .lets, .tkR, .syP, .fgA, .optP").forEach(el => {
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
  const tplP = (s, key) => { let t = s.tpl; const one = s.fields.length === 1 ? s.fields[0] : null; t = t.replace(/(<span class="f[nd]">)@(\d)@/g, (m, a, i) => a + (key ? gK(ansH(s.fields[+i])) : BX("n1"))).replace(/@(\d)@/g, (m, i) => key ? gK(ansH(s.fields[+i])) : LNF()); if(/bx n1/.test(t)) t = t.replace(/class="fr frT0"/g, 'class="fr big frT0"'); return `<div class="stp ind">${/^\s*(@0@)\s*$/.test(s.tpl) ? WD0("Answer:") : ""}<span class="nwf">${t}</span>${one && one.unit ? `<span class="wd tl">${one.unit}</span>` : ""}</div>`; };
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
    if(s.mode === "ord") return ORDP(s.L, key);
    if(s.mode === "bar") return `<div class="figRow ind">${BARS([key ? { d:s.d, n:0, on:s.sol, f:COLF.okF } : { d:s.d, n:0, no:true }], { h:46, W:Math.max(440, s.d * 21) })}</div>`;
    const X = s.fix ? s.X.filter((z, i) => s.fix[i] == null) : s.X, F0 = s.fix ? s.X.map((z, i) => s.fix[i] == null ? null : [s.fix[i], z, COLF.a]).filter(Boolean) : [];
    if(s.fix) return `<div class="figRow ind">${picS(lineQ({ a:s.a, b:s.b, small:s.small, at:F0.concat(key ? [[X[0].q.v, "here", COLF.ok]] : []) }), .172, 150)}</div>`;
    return LETS(X) + `<div class="figRow ind">${DOTL(X, Object.assign({ a:s.a, b:s.b, small:s.small }, s.b - s.a < 1 ? { big:[s.a, s.b] } : {}), key)}</div>`;
  }
  const labsT = L => L.map(z => z[1]);
  function fromQ(it, sig, o){
    if(!it) return null; const s = it.steps[0], f = Object.assign({ fig:() => it.pic ? picS(it.pic) : "", why:s.why() }, o || {}), ask = f.ask || pTx(it.q), long = s.opts && s.opts.some(z => stripT(z.h).length > 44) || s.t === "form" && s.rows.some(r => r.opts && r.opts.some(z => stripT(z[1]).length > 52)) || s.t === "cf" && s.rows.some(r => stripT(r.h).length > 34), base = Object.assign({ full:f.full != null ? f.full : long, ask }, f);
    /* a sum on its own is the question; the answer goes under the working */
    const sum = s.t === "num" && !f.ask && stripT(it.q) === "What is the answer?" && /= @0@$/.test(s.tpl) && s.tpl.slice(0, -5); if(sum) base.ask = `<span class="nw">${sum}</span>`;
    const st = s.t === "ctx" ? (L, key) => (key ? "" : `<div class="ind wt0">${L <= 1 ? "Write them the same way, or say how you can tell:" : "Show how you know:"}</div>` + wls(L <= 1 ? 1 : 2)) + ANS("Answer:", s.ans, key) : s.t === "mc" ? (L, key) => TICKS("", s.opts.map(z => z.h), s.opts.findIndex(z => z.ok), key) : s.t === "num" ? (L, key) => { const w = key ? "" : wls(f.n != null ? f.n : L >= 2 ? 2 : 1), t = tplP(sum ? Object.assign({}, s, { tpl:"= @0@" }) : s, key); return sum || /^\s*@0@\s*$/.test(s.tpl) ? w + t : t + w; } : s.t === "form" ? (L, key) => s.rows.map(r => rowP(r, L, key)).join("") : s.t === "cf" ? (L, key) => sortT(s.rows.map(r => [r.h, r.a]), s.labs, key, "", "", L) : (L, key) => bdP(s, key);
    return drawnQ(sig + (s.X ? s.X.map(nmT).sort().join() : stripT(it.q)) + "|" + (it.pic || "").length + "|" + (s.tpl || "") + (s.rows ? s.rows.map(r => stripT(r.h || r.lab)).join() : "") + (s.L ? s.L.map(nmT).join() : ""), Object.assign(base, { steps:f.steps || st }));
  }
  /* one from these makers that isn't on the paper yet, a different kind each time while there are any left */
  function quizQ(used, F, level, sig, o){
    const L = Array.isArray(F) ? F : [F]; for(let t = 0; t < 260; t++){ let it = null; try{ it = L[(nth0(used, sig) + t) % L.length](level); } catch(e){ it = null; } if(!it) continue; if(t < 60 && it.key && used.has(sig + "k:" + it.key) && L.length > 1) continue; const q = fromG(it, sig, o); if(used.has(q.sigK)) continue; used.add(q.sigK); if(it.key) used.add(sig + "k:" + it.key); used.add(sig + "n" + (nth0(used, sig))); return q; } throw OUTQ;
  }
  const nth0 = (used, sig) => { let c = 0; while(used.has(sig + "n" + c)) c++; return c; };
  /* a table with a line for each question; the cells to fill in are { a:… } */
  const TQF = (heads, rows, key, cls) => TQ(heads, rows, key, "frT " + (cls || ""));
  const exS = (fig, head, rows) => `<div class="exStrip">${fig}<div class="exBody"><div class="exHead">Worked example: <span style="text-transform:none;letter-spacing:0">${head}</span></div>${rows.map(([a, m, w]) => `<div class="exLine"><span class="k wk">${a}</span><span class="nw">${m}</span><span class="w">&ensp;${w || ""}</span></div>`).join("")}</div></div>`;
  const ytQ = (P, G) => n => { const L = P.filter(p => [...p[0]].some(onT)).map(p => p[1]); G.forEach(t => { if(!L.includes(t)) L.push(t); }); return L[n % L.length]; };
  const LO = o => !(o.levels || []).some(l => LVI[l] >= 2);
  /* words with fractions in them, set as fractions */
  const FRZ = h => String(h).replace(/(?:(\d+) )?(\d+)\/(\d+)/g, (m, w, n, d) => wH(w ? +w : 0, +n, +d)).replace(/(−)(<span class="nw">|<span class="fr">)/g, '<span class="nb">$1</span>$2');
  /* =====================================================================
     THE PAPER, TRIANGLES AND QUADRILATERALS (tools/figures-quiz/ws/gcom.js):
     what Triangles and Quadrilaterals and Angles and Sides with Reasons share
     on paper: a size with its reason in brackets, a figure to put marks on,
     dots to join, parts of a figure to go over, and pictures to choose from.
     The card, the scaffolds and the key are the linear family's
     (tools/linear-quiz/ws/common.js), with ws/fcom.js of the functions family
     and ws/frc.js of the fractions family.
     ===================================================================== */
  const FK = .172, isP = h => h && typeof h === "object" && h.svg;
  /* the screen's words, for a pencil */
  const GWORDS = [[/Pull a corner/g, "Move a corner"], [/Click the side/g, "Go over the side"], [/Click side/g, "Go over side"], [/Click the <b>longest side<\/b>/g, "Go over the <b>longest side</b>"], [/Click the <b>two sides<\/b>/g, "Go over the <b>two sides</b>"], [/Click the angle/g, "Shade the angle"], [/Click the corner/g, "Put a ring round the corner"], [/Click the/g, "Mark the"],
    [/Pull (<span class="nw">\w<\/span>) so that it is/g, "Choose a dot for $1, and draw the triangle, so that it is"], [/Pull (<span class="nw">\w<\/span>) so that/g, "Choose a dot for $1, and join it up, so that"], [/Click <b>every<\/b> dot where/g, "Put a ring round <b>every</b> dot on the line where"], [/Pull it, and keep the marks\./g, "The figure is pulled out of shape, but every mark stays true."], [/Pull (<span class="nw">\w<\/span>), and keep/g, "$1 is moved, keeping"], [/Pull it, and keep it/g, "It is pulled out of shape, but it is still"], [/ One line is the first to go wrong\./g, " One line is the first to go wrong."]];
  const gTx = h => GWORDS.reduce((s, [a, b]) => s.replace(a, b), pTx(String(h || "")));
  const picG = (it, k, mx) => it.pic ? picS(it.pic, k || FK, mx) : it.mq && !it.after ? picS(ePic(it.eng, it.mq, it.start), k || FK, mx) : "";
  /* a line for a reason, in brackets */
  const RSNL = (r, key, w) => `<span class="rsP">(${key ? `<b class="gK">${r}</b>` : `<span class="ln rl${w ? " " + w : ""}"></span>`})</span>`;
  const BANKR = L => bankHTML(L.map(k => cap(rtN(k))), "Reasons:");
  function sayP(s, L, key){
    const n = s.L.length, bank = L <= 1 ? BANKR(s.bank) : "";
    if(!key && L >= 3) return wls(n + 1) + `<div class="ind wt0">Write a reason in brackets for every line.</div>`;
    return (key ? "" : bank) + s.L.map((z, i) => `<div class="stp ind syP">${n > 1 ? `<b class="syI">${i + 1}</b>` : ""}<span class="nwf">${z.lhs || z.st || ""}${z.field ? ` ${key ? gK(vs(z.field.ans)) : `<span class="ln sh sz"></span>`}<span class="un">${z.field.unit === "°" ? "°" : " " + (z.field.unit || "")}</span>` : ""}</span>${RSNL(rtN(z.r), key)}</div>`).join("");
  }
  /* pictures to choose from, each with a box */
  const OPTP = (L, ok, key, k) => `<div class="optG ind n${L.length}">${L.map((h, i) => `<div class="optP${key && i === ok ? " hitP" : ""}"><span class="mcL">${MCLET[i]}</span>${mmW(h.svg, (k || .15) * DK())}</div>`).join("")}</div>`;
  const isFull4 = L => L.length > 3;
  /* a figure with something put on it in the key */
  const tapFig = (s, key) => { const q = Object.assign({}, s, { picks:key ? s.ans.slice() : [], mk:null, done:!!key, solved:!!key, last:true }); const D = s.D; return picS(`<svg class="pcPic ePic" viewBox="0 0 ${f1n(D.W)} ${f1n(D.H)}" role="img" aria-label="A figure">${D.inner}${key ? `<g>${q.picks.map(k => partG(q, k, CQ.ok, true)).join("")}</g>` : ""}</svg>`, .16); };
  const markFig = (s, key) => { const m = key ? wantM(s) : { t:{}, ar:{}, bx:{}, a:{} }, D = mkFig(s, m, key ? CQ.ok : null); return picS(`<svg class="pcPic ePic" viewBox="0 0 ${f1n(D.W)} ${f1n(D.H)}" role="img" aria-label="A figure to put marks on">${D.inner}</svg>`, .16); };
  /* a grid of dots 5.2 mm apart: the corners that stay, and in the key the finished shape */
  function dotFig(s, key){
    const g = grdG(s), P = s.t === "dots" ? s.P : s.P0, k = 5.2 / g.c; let h = dotBg(s);
    if(s.t === "dots"){
      h += s.ln ? `<line x1="${f1n(g.X(s.ln[0][0]))}" y1="${f1n(g.Y(s.ln[0][1]))}" x2="${f1n(g.X(s.ln[1][0]))}" y2="${f1n(g.Y(s.ln[1][1]))}" stroke="#f59e0b" stroke-width="2.4" stroke-dasharray="8 6"/>` : "";
      if(key) s.ans.forEach(i => { const c = s.cand[i]; h += `<path d="M${f1n(g.X(P[0][0]))} ${f1n(g.Y(P[0][1]))}L${f1n(g.X(c[0]))} ${f1n(g.Y(c[1]))}L${f1n(g.X(P[1][0]))} ${f1n(g.Y(P[1][1]))}" fill="none" stroke="#86efac" stroke-width="2"/><circle cx="${f1n(g.X(c[0]))}" cy="${f1n(g.Y(c[1]))}" r="9" fill="none" stroke="${CQ.ok}" stroke-width="3"/>`; });
      h += `<path d="M${f1n(g.X(P[0][0]))} ${f1n(g.Y(P[0][1]))}L${f1n(g.X(P[1][0]))} ${f1n(g.Y(P[1][1]))}" stroke="${CQ.line}" stroke-width="3.4" stroke-linecap="round"/>`; P.forEach((p, i) => { h += `<circle cx="${f1n(g.X(p[0]))}" cy="${f1n(g.Y(p[1]))}" r="4.6" fill="${CQ.ink}"/><text class="ui halo" x="${f1n(g.X(p[0]) + (i ? 12 : -12))}" y="${f1n(Math.min(g.H - 3, g.Y(p[1]) + 18))}" font-size="17" text-anchor="middle" fill="${CQ.ink}">${s.n[i]}</text>`; });
    } else {
      const Q = key ? s.sol : P, on = i => !s.mv.includes(i), keep = Q.map((p, i) => i).filter(on), pt = p => f1n(g.X(p[0])) + " " + f1n(g.Y(p[1]));
      if(key) h += `<path d="M${Q.map(pt).join("L")}Z" fill="#dcfce7" fill-opacity=".75" stroke="${CQ.ok}" stroke-width="3" stroke-linejoin="round"/>` + factG(s, Q, g); else h += `<path d="M${keep.map(i => pt(Q[i])).join("L")}" fill="none" stroke="${CQ.line}" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"/>`;
      const T = letG(s, Q, g).split("</text>").filter(Boolean); T.forEach((t, i) => { if(key || on(i)) h += t + "</text>"; }); Q.forEach((p, i) => { if(key || on(i)) h += `<circle cx="${f1n(g.X(p[0]))}" cy="${f1n(g.Y(p[1]))}" r="4.6" fill="${key ? CQ.ok : CQ.ink}"/>`; });
    }
    return mmW(`<svg class="pcPic ePic" viewBox="0 0 ${f1n(g.W)} ${f1n(g.H)}" role="img" aria-label="A grid of dots">${h}</svg>`, k * DK(), 176);
  }
  /* a question from these quizzes */
  function fromG(it, sig, o){
    if(!it) return null; const s = it.steps[0], f = Object.assign({}, o || {}), ask = f.ask || gTx(it.q), why = gTx(s.why()), k = sig + it.key + "|" + stripT(it.q) + "|" + (it.sig || "") + "|" + (it.pic || "").length, B = x => drawnQ(k, Object.assign({ ask, why, it }, f, x));
    if(s.t === "say") return B({ fig:() => picG(it), why:"", steps:(L, key) => key ? `<div class="keyS ind">${NB(why)}</div>` : sayP(s, L, key), full:f.full != null ? f.full : s.L.length > 1 });
    if(s.t === "tap") return B({ fig:() => tapFig(s, false), figKey:() => tapFig(s, true), steps:() => "<span></span>" });
    if(s.t === "mark") return B({ fig:() => markFig(s, false), figKey:() => markFig(s, true), steps:() => "<span></span>" });
    if(s.t === "pull" || s.t === "dots") return B({ sigK:sig + it.key + JSON.stringify([s.t === "dots" ? s.P : s.P0.filter((p, i) => !s.mv.includes(i)), s.ans || 0]), fig:() => dotFig(s, false), figKey:() => dotFig(s, true), steps:() => "<span></span>", why:(s.t === "pull" && s.ways !== 1 ? "One way is shown. " : "") + why });
    if(s.t === "mc" && isP(s.opts[0].h)) return B({ fig:() => picG(it), steps:(L, key) => OPTP(s.opts.map(z => z.h), s.opts.findIndex(z => z.ok), key), full:true });
    if(s.t === "form"){ it.steps[0].rows.forEach(r => { r.lab = String(r.lab).replace(/^Because…$/, "Because").replace(/\.$/, "").replace(/ ?=<\/span>$/, "</span> ="); }); if(!o || o.full == null) f.full = true; }
    if(s.t === "num"){ if(/\|/.test(s.tpl)) f.full = true; s.fields.forEach(F0 => { if(!F0.show && F0.unit) F0.show = vs(F0.ans, 4); }); }
    const q = fromQ(Object.assign({}, it, { q:gTx(it.q) }), sig, Object.assign({ fig:() => picG(it) }, f)); if(q) q.sigK = k; return q;
  }
  const gq = (used, L, level, sig, o) => quizQ(used, L, level, sig, o), PIN = (sig, o) => drawnQ(sig, o);
  /* several small figures in a row, a letter under each, and places to write */
  const FIGR = (L, key, o) => { o = o || {}; return `<div class="fgG ind n${L.length}${o.cls ? " " + o.cls : ""}">${L.map((z, i) => `<div class="fgC"><div class="fgP">${mmW(z.svg, (o.k || .15) * DK())}</div>${z.A.map(([lab, a]) => `<div class="fgA">${lab ? WD0(lab) : ""}${key ? `<b class="gK wdK">${a}</b>` : `<span class="ln fw"></span>`}</div>`).join("")}</div>`).join("")}</div>`; };
  const figOf = (F0, o) => { const D = figD(F0, Object.assign({ W:250, H:190, u:15.5, px:22 }, o || {})); return `<svg class="pcPic ePic" viewBox="0 0 ${f1n(D.W)} ${f1n(D.H)}" role="img" aria-label="A figure">${D.inner}</svg>`; };
  /* a worked example: words are set as words, and maths as maths */
  const exG = (fig, head, rows) => exS(fig, head, rows.map(([a, m, w]) => [a, /class="nw"/.test(m) ? m : `<span class="exW">${m}</span>`, w]));
  /* =====================================================================
     ANGLES AND SIDES WITH REASONS (tools/figures-quiz/ws/asr.js): the
     sections and their questions. The reasons are in a bank at Sweet and
     Mild, and written from Medium.
     ===================================================================== */
  const upL = (l, m) => LVI[l] < LVI[m] ? m : l, dnL = (l, m) => LVI[l] > LVI[m] ? m : l;
  /* ---------- A: the corners torn off, and could these be its angles? ---------- */
  const wTear = (level, i, o, used) => gq(used, { sweet:[fdTorn, fdCanB], mild:[fdTorn, fdCanB], medium:[fdCanB, fdTorn], spicy:[l => fdCanB("medium"), fdCross] }[level], level, "A");
  /* ---------- B: finish the proof ---------- */
  const wProof = (level, i, o, used) => gq(used, LVI[level] >= 2 ? [fdProofX, l => fdProof("medium")] : [l => fdProof("mild"), l => fdProofX("medium")], level, "B", { full:true });
  /* ---------- C: triangles, one step · D: the angle outside · E: quadrilaterals · F: special ones ---------- */
  const one = (L, k) => (level, i, o, used) => gq(used, L[level], level, k), sm = f => l => f(dnL(l, "mild"));
  const wTri = one({ sweet:[fdTri, fdIso, fdEqu], mild:[fdIso, fdTri], medium:[sm(fdIso), sm(fdTri), sm(fdEqu)], spicy:[fdIso2, sm(fdIso), sm(fdTri)] }, "C");
  const wOut = one({ sweet:[fdExt], mild:[fdExt, fdExtW], medium:[fdExtW, fdBack], spicy:[fdBack, fdExtW] }, "D");
  const wQuad = one({ sweet:[fdQuad], mild:[fdQuad], medium:[sm(fdQuad), fdDart], spicy:[fdDart, fdCross] }, "E");
  const wSpec = one({ sweet:[fdPar, fdSpe], mild:[fdPar, fdSpe, fdKit], medium:[sm(fdSpe), sm(fdPar), sm(fdSid)], spicy:[sm(fdSpe), sm(fdKit), sm(fdSid)] }, "F");
  /* ---------- G: two steps · H: three steps ---------- */
  const wTwoS = one({ sweet:[l => fdTwoA("mild")], mild:[fdTwoA], medium:[fdTwoA, fdTwoB], spicy:[l => fdTwoB("medium"), l => fdTwoA("medium")] }, "G");
  const wThrS = one({ sweet:[l => fdThrA("medium")], mild:[l => fdThrA("medium")], medium:[fdThrA, fdThrB], spicy:[l => fdThrB("medium"), l => fdThrA("medium")] }, "H");
  /* ---------- I: is there enough? · J: x in the angles · K: which line goes wrong · L: two ways, and what is a proof ---------- */
  const wEn = one({ sweet:[l => fdEnough("mild")], mild:[fdEnough, fdKeep], medium:[fdEnough, fdKeep], spicy:[l => fdEnough("medium"), l => fdKeep("medium")] }, "I");
  const wAlg = (level, i, o, used) => { const q = gq(used, [fdAlgA, fdAlgB], "spicy", "J"); if(q) q.level = "spicy"; return q; };
  const wFlaw = (level, i, o, used) => gq(used, { sweet:[fdMis], mild:[fdMis], medium:[l => fdFlaw("medium"), fdMis], spicy:[fdFlawB, fdFlawA] }[level], level, "K", { full:true });
  const wWays = (level, i, o, used) => gq(used, { sweet:[l => fdWho("mild")], mild:[fdWho], medium:[fdWho], spicy:[fdWays, fdWho] }[level], level, "L", { full:true });
  const wAsn = (level, i, o, used) => gq(used, [fdAsn], upL(level, "mild"), "M", { full:true });
  const wMix = one({ sweet:[l => mxRatio("medium")], mild:[l => mxRatio("medium")], medium:[mxRatio, mxMean], spicy:[mxRatio, mxMean] }, "N");
  /* ---------- O: fluency ---------- */
  function wFlu(level, i, o, used){
    const li = li_(level), S5 = li ? 1 : 5, r5 = (a, b) => S5 * rnd(Math.ceil(a / S5), Math.floor(b / S5)), a = r5(35, 75), b = r5(40, 80), t = 2 * r5(16, 50), e = r5(50, 72), p = r5(50, 85), q = [r5(70, 110), r5(75, 115), r5(60, 100)], L = 2 * rnd(4, 12), n = tl3(level), m = tl4(level), dg = v => dgN(v);
    const POOL = [[`Two angles of a triangle are ${dg(a)} and ${dg(b)}. The third is`, dg(180 - a - b)], [`Three angles of a quadrilateral are ${q.map(dg).join(", ")}. The fourth is`, dg(360 - q[0] - q[1] - q[2])], [`Each base angle, when the angle between the equal sides is ${dg(t)}`, dg((180 - t) / 2)], [`The angle between the equal sides, when each base angle is ${dg(e)}`, dg(180 - 2 * e)], [`The exterior angle, when the two far angles are ${dg(a)} and ${dg(b)}`, dg(a + b)], [`In parallelogram ${nwm(m)}, ${an1(m[0])} = ${dg(p)}. ${an1(m[2])} is`, dg(p)], [`In parallelogram ${nwm(m)}, ${an1(m[0])} = ${dg(p)}. ${an1(m[1])} is`, dg(180 - p)], [`In rectangle ${nwm(m)}, ${nwm(m[0] + m[2])} = ${cmN(L)}. ${nwm(m[1] + m[3])} is`, cmN(L)]].concat(li ? [[`In rhombus ${nwm(m)}, the diagonals cross at`, "90°"], [`The diagonals of a parallelogram cross at M, and ${nwm(`${m[0]}M = ${L / 2} cm`)}. ${nwm(m[0] + m[2])} is`, cmN(L)], [`The exterior angle of an equilateral triangle`, "120°"]] : []);
    const Q = uq(used, () => shuffle(POOL).slice(0, 8), y => "O" + a + b + t + e + p + q.join() + y.length);
    if(180 - a - b < 20 || 360 - q[0] - q[1] - q[2] < 40 || 360 - q[0] - q[1] - q[2] > 140) return wFlu(level, i, o, used);
    return PIN("fl" + [a, b, t, e, p, q].join(), { full:true, cc:"wsFlu", ask:"Quick ones.", steps:(L0, key) => PARTS(Q.map(z => [z[0] + (/ (is|at)$/.test(stripT(z[0])) ? "" : ":"), z[1]]), key, true), why:"" });
  }

  /* ---------- the page ---------- */
  const LOS = o => !(o.levels || []).some(l => LVI[l] >= 3), LO2 = o => !(o.levels || []).some(l => LVI[l] >= 1), TYPES = [
    T_("A", "#1d4ed8", "#eff6ff", 2, "The corners, torn off", "Three corners make a straight line, and four go all the way round. Could these be the angles?", "65°, 45° and 70° make 180°", "Put the points together.", SAFE(wTear), { max:16 }),
    T_("B", "#6d28d9", "#faf5ff", 1, "Finish the proof", "Why the angles of a triangle add to 180°, and why the angle outside is the two far ones.", "a line through C, parallel to AB", "Why does each line follow?", SAFE(wProof), { max:4 }),
    T_("C", "#0f766e", "#f0fdfa", 2, "Triangles", "A size and its reason: angle sum, isosceles and equilateral triangles.", "x = 180° − 70° − 60° = 50° (angle sum of △ABC)", "What do the marks say?", SAFE(wTri), { max:24 }),
    T_("D", "#c2410c", "#fff7ed", 2, "The angle outside", "The exterior angle of a triangle, and back to an angle inside.", "x = 50° + 65° = 115° (exterior angle of △ABC)", "Which two are far away?", SAFE(wOut), { max:16 }),
    T_("E", "#0369a1", "#f0f9ff", 2, "Quadrilaterals", "The four angles add to 360°, even when one corner points in.", "x = 360° − 95° − 80° − 110° = 75°", "Two triangles.", SAFE(wQuad), { max:16 }),
    T_("F", "#be185d", "#fdf2f8", 2, "Parallelograms, rhombuses and kites", "Angles, sides and diagonals of the special quadrilaterals.", "x = 118° (opposite angles of parallelogram ABCD)", "Which property?", SAFE(wSpec), { max:24 }),
    T_("G", "#15803d", "#f0fdf4", 2, "Two steps", "Two lines of working, with a reason for each.", "find ∠B first, then x", "What can you find first?", SAFE(wTwoS), { max:16 }),
    T_("H", "#4338ca", "#eef2ff", 1, "Three steps", "Three lines of working, with a reason for each.", "straight line, then isosceles, then angle sum", "One line at a time.", SAFE(wThrS), { max:12, na:LO, naWhy:"Medium and Spicy" }),
    T_("I", "#a21caf", "#fdf4ff", 1, "Is there enough?", "Can x be worked out from what is marked? What must stay true?", "it looks isosceles, but nothing is marked", "Marks, not looks.", SAFE(wEn), { max:12, na:LO2, naWhy:"Mild and up" }),
    T_("J", "#7c3aed", "#f5f3ff", 1, "Angles with x in them", "Write an equation from the property, then solve it.", "x + 2x + 60 = 180", "Which property gives the equation?", SAFE(wAlg), { max:10, na:LOS, naWhy:"Spicy" }),
    T_("K", "#dc2626", "#fef2f2", 1, "Which line goes wrong?", "Mistakes to find, and to put right.", "“the equal angles are at the bottom”", "Check every reason.", SAFE(wFlaw), { max:8 }),
    T_("L", "#0e7490", "#ecfeff", 1, "Is it a proof? Two ways", "A proof, or only an example? At Spicy, find x in two different ways.", "measuring three triangles isn’t a proof", "Does it work for every one?", SAFE(wWays), { max:6, na:LO2, naWhy:"Mild and up" }),
    T_("M", "#1e40af", "#eff6ff", 1, "Always, sometimes or never?", "Statements about angles to test with a sketch.", "“A triangle has two obtuse angles”: never", "Try a thin one and a wide one.", SAFE(wAsn), { max:6 }),
    T_("N", "#b45309", "#fffbeb", 2, "In other topics", "Angles in a ratio, and the mean and median of angles.", "angles in the ratio 1 : 2 : 3 are 30°, 60° and 90°", "What do they add to?", SAFE(wMix), { max:12, na:LO, naWhy:"Medium and Spicy" }),
    T_("O", "#475569", "#f8fafc", 1, "Fluency", "Eight quick ones. Say the reason to yourself each time.", "the third angle of 50°, 60°: 70°", "Quick ones.", SAFE(wFlu), { max:12, off:true, tag:"extra", tagCls:"extra" })
  ];
  function example(o){
    OPTS = o; if(!"ABCDEFGHIJKLMN".split("").some(onT)) return "";
    const quad = "EF".split("").some(onT) && !"CDGH".split("").some(onT);
    if(quad) return exG(picS(figOf(quaFig(paQ(6.8, 4.2, 68), { n:"ABCD", ar:[1, 2, 1, 2], al:["68°", "", "x", ""] }), { W:300, H:200 }), .17), "how big is x, and why?", [["Marks", "two pairs of parallel sides", "so ABCD is a parallelogram"], ["Which fact?", "x is opposite ∠A", "opposite angles are equal"], ["So", nwm("x = 68°"), "(opposite angles of parallelogram ABCD)"]]);
    return exG(picS(figOf(triFig(triA([40, 70, 70], 0), { n:"ABC", t:[0, 1, 1], al:["x", "70°", ""] }), { W:240, H:220 }), .17), "find x. Give a reason for every line.", [["Marks", nwm("AB = AC"), "so the angles opposite them are equal"], ["1", nwm("∠C = 70°"), "(base angles of isosceles △ABC)"], ["2", nwm("x = 180° − 70° − 70° = 40°"), "(angle sum of △ABC)"], ["Check", nwm("40° + 70° + 70° = 180°"), ""]]);
  }
  startPage({ title:"Angles and Sides with Reasons", paper:"Angles and Sides with Reasons", code:() => "Stage 4 · MA4\u2011GEO\u2011C\u201101",
    types:TYPES, levels:LV_(["one step, multiples of 5, reasons in a bank", "one or two steps, and is there enough?", "two or three steps, reasons written", "x in the angles, two ways, and what a proof is"]), example,
    yourTurn:ytQ([["AC", "Draw a triangle with a ruler and measure its three angles. How close to 180° did you get, and why isn’t it exact?"], ["B", "Explain to a friend why measuring a hundred triangles isn’t a proof."], ["D", "Draw a triangle with an exterior angle of 110°. Can you make a different one?"], ["E", "Draw a quadrilateral with three angles of 80°. What is the fourth?"], ["F", "Draw a parallelogram and give the size of one angle. Ask a friend for the other three."], ["GH", "Write a question that takes two steps, and the reasons for both."], ["I", "Draw a figure where x can’t be worked out. What one mark would be enough?"], ["J", "Write three angles with x in them that make a right-angled triangle."], ["KL", "Write a proof with one wrong line for a friend to find."]], ["Which reason did you use the most? Write it in your own words.", "Write a question like one of these for a friend, and its answer."]),
    api:{} });
