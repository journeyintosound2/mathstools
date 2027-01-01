  /* =====================================================================
     PARALLEL LINES: SLIDE, TURN, EXPLAIN: THE WORKSHEET'S BANK (built file: do not edit)
     Written by tools/parallel-lines-quiz/build.py: the engine that the fractions family's cards use, the
     quiz's figure and its question makers, then the linear, functions and fractions families' ws files,
     and this family's ws/pls.js. Change those files, then re-run build.py and
     tools/worksheet-frame/rebuild.py . parallel-lines-slide-turn-explain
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
ENG.hm = (function(HOOK){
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
     HOW MANY FIT?: settings
     ===================================================================== */
  const STORE = "mmt.howManyFit.v1";
  const TABS = [1, 2, 3, 4, 5];
  const TAG = { 1:"Bigger or smaller?", 2:"Rectangle", 3:"How many fit?", 4:"Turn it over", 5:"About how much?" };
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
      case "nums": return s.list.map(n => { const w = txW(n.h, s.fs), x0 = n.x - (n.a === "end" ? w : n.a === "middle" ? w / 2 : 0), b = { x0, x1:x0 + w, y0:n.y - s.fs * .7, y1:n.y }, z = o * (1 - Math.max(0, ...chips.filter(c => hitB(c.b, b)).map(c => c.o))); return z > .01 ? `<text x="${f1(n.x)}" y="${f1(n.y)}" font-size="${f1(s.fs)}" text-anchor="${n.a}" class="mt${n.halo ? " halo" : ""}" fill="${s.c || COL.muted}"${z < 1 ? ` opacity="${z.toFixed(3)}"` : ""}>${esc(n.h)}</text>` : ""; }).join("");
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
  function optsL(L, n){ const O2 = [], W = {}, seen = new Set(); L.forEach(z => { if(!z) return; const [h, why, svg] = z, key = String(h).replace(/<span class="fd">/g, "/").replace(/<span class="rd">/g, "^").replace(/<[^>]+>/g, "").replace(/\s/g, "") + (svg || ""); if(seen.has(key) || O2.length >= (n || 3)) return; seen.add(key); const id = "abcdef"[O2.length]; O2.push(svg ? [id, String(h), svg] : [id, String(h)]); W[id] = why; }); return { ok:"a", opts:O2, why:W }; }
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


  /* =====================================================================
     THE QUESTIONS: numbers are kept the way they are written, "2 1/2" or "0.35"
     ===================================================================== */
  const LMIX = ["sweet", "mild", "mild", "med", "med", "spicy"], F_A = "#bfdbfe", F_B = "#fed7aa";
  const q2 = t => N_(t).q, rM = (a, b) => rat(a.n * b.n, a.d * b.d), rD = (a, b) => rat(a.n * b.d, a.d * b.n), rAdd = (a, b) => rat(a.n * b.d + b.n * a.d, a.d * b.d), rSub = (a, b) => rat(a.n * b.d - b.n * a.d, a.d * b.d), R1 = n => rat(n, 1), flo = r => Math.floor(r.n / r.d);
  /* a value as the question writes its numbers: decimals, or fractions and mixed numbers */
  const vH = (r, dec) => dec ? `<span class="nw">${dotH(decT(r))}</span>` : r.d === 1 ? vs(r.n) : mxH(r.n, r.d);
  const xOf = (r, dec) => { const w = flo(rat(Math.abs(r.n), r.d)), n = Math.abs(r.n) % r.d; return dec || r.d === 1 ? decOf(r).rep ? RN(`${decOf(r).w}.${decOf(r).s}`, decOf(r).rep, r.n < 0) : DN(decT(r)) : w ? MN(w, n, r.d, r.n < 0) : FN(r.n, r.d); };
  const E2 = L => pick(L);

  /* ---------------- tab 1: a number is stretched, or cut into pieces ---------------- */
  const SORT = { x:{ lo:["0.98", "0.4", "1/3", "0.75", "4/5", "0.09"], hi:["1.02", "1.4", "2 1/2", "4/3", "1.05"] }, d:{ lo:["1.02", "1.4", "2 1/2", "4/3", "1.05"], hi:["0.98", "0.4", "1/3", "0.75", "4/5", "0.09"] } };
  function sortQ(up){   // three calculations: only one is more than the start (up), or only one is less
    const one = up ? "hi" : "lo", two = up ? "lo" : "hi", o = pick(["x", "d"]), used = [], get = (op, k) => { const L = SORT[op][k].filter(z => !used.includes(z)), z = pick(L); used.push(z); return [op, z]; };
    return [get(o, one), get("x", two), get("d", two)];
  }
  function mkBig(l){
    const m = (S_, K) => { const s = E2(S_), k = E2(K); return { kind:"mul", s, k }; }, d = (S_, K) => { const s = E2(S_), k = E2(K); return { kind:"div", s, k }; };
    if(l === "sweet") return pick([() => m([8, 12, 16, 20], ["1/2", "1/4", "1/2", "1 1/2"]), () => d([4, 6, 8, 10], ["1/2", "1/2", "1/4", "1/3"])])();
    if(l === "mild") return pick([() => m([12, 20, 24, 40], ["3/4", "0.9", "0.1", "1.1", "1 1/4"]), () => { const s = pick([10, 15, 20, 30]); return { kind:"mul", s, k:pick(["0.8", "2/5", "0.6", "1.2"]) }; }, () => d([3, 4, 5, 6], ["1/5", "0.25", "0.2", "0.1"]), () => d([6, 12], ["2/3", "3/4", "1.5"])])();
    if(l === "med") return { kind:"sort", s:pick([15, 24, 36, 50, 120]), A:sortQ(true), B:sortQ(false), k:pick(["0.25", "0.5", "0.1", "0.2"]) };
    return Math.random() < .5 ? { kind:"neg", s:pick([6, 8, 10, 12, 20]), k:pick(["1/2", "0.5", "1/4", "0.2", "0.1"]) } : { kind:"sort", s:pick(["0.6", "3/4", "0.08", "2/3"]), A:sortQ(true), B:sortQ(false), k:pick(["0.25", "0.5", "0.1", "0.2"]) };
  }

  /* ---------------- tab 2: the area of a rectangle, a down and b across ---------------- */
  function mkRect(l){
    const f = (lo, hi) => { for(;;){ const d = rnd(lo, hi), n = rnd(1, d - 1); if(gcd(n, d) === 1) return `${n}/${d}`; } }, t = (a, b) => (rnd(a, b) / 10).toFixed(1), nz = f_ => { for(;;){ const x = f_(); if(+x % 1) return x; } };
    const mk = (a, b) => ({ kind:"rect", a:String(a), b:String(b), dec:/\./.test(`${a}${b}`) });
    if(l === "sweet") return pick([() => mk(rnd(2, 3), t(2, 9)), () => mk(t(2, 6), t(2, 9)), () => mk(rnd(2, 3), f(3, 6)), () => mk("1/2", f(3, 5))])();
    if(l === "mild") return pick([() => mk(t(1, 9), t(1, 9)), () => mk(rnd(2, 3), `2 ${f(2, 5)}`), () => mk(rnd(2, 3), nz(() => t(12, 28))), () => mk(f(3, 6), f(3, 6))])();
    if(l === "med") return pick([() => mk(`1 ${f(2, 4)}`, `${rnd(1, 2)} ${f(2, 5)}`), () => mk(nz(() => t(11, 19)), nz(() => t(11, 28))), () => mk(f(2, 4), `2 ${f(2, 5)}`), () => mk(t(2, 9), nz(() => t(12, 28)))])();
    return pick([() => mk(`2 ${f(2, 5)}`, `3 ${f(2, 5)}`), () => mk(nz(() => t(21, 28)), nz(() => t(21, 38))), () => mk(`1 ${f(3, 6)}`, `2 ${f(3, 6)}`)])();
  }

  /* ---------------- tab 3: how many b fit in a ---------------- */
  const FITC = [{ t:"Ribbon", u:"m", q:(a, b) => `How many ${b} m pieces can you cut from ${a} m of ribbon?` }, { t:"Juice", u:"L", q:(a, b) => `How many ${b} L glasses can you fill from ${a} L of juice?` }, { t:"A walk", u:"km", q:(a, b) => `A lap is ${b} km. How many laps make ${a} km?` }];
  function fitQ(a, b){ const A = q2(a), B = q2(b), dec = /\./.test(a + b), p = dec ? Math.pow(10, Math.max(N_(a).dp || 0, N_(b).dp || 0)) : 0, L = dec ? p : lcm(A.d, B.d); return { L, N:Math.round(A.v * L), M:Math.round(B.v * L), dec }; }
  function mkFit(l){
    const f = (lo, hi, ok) => { for(;;){ const d = rnd(lo, hi), n = rnd(1, d - 1); if(gcd(n, d) === 1 && (!ok || ok(n, d))) return `${n}/${d}`; } }, t = (a, b) => (rnd(a, b) / 10).toFixed(1);
    const go = (F, ok) => { for(let i = 0; i < 900; i++){ const [a, b] = F(), Z = fitQ(a, b); if(Z.N > 0 && Z.N !== Z.M && Z.N <= (Z.dec ? 400 : 48) && (Z.dec || Z.L <= 24) && Z.N / Z.M <= 12 && ok(Z)) return { kind:"fit", a, b, c:rnd(0, 2) }; } return { kind:"fit", a:"2", b:"3/4", c:0 }; }, whole = Z => Z.N % Z.M === 0, part = Z => Z.N % Z.M !== 0 && Z.N > Z.M;
    if(l === "sweet") return pick([() => go(() => [String(rnd(2, 5)), f(2, 5, n => n === 1)], whole), () => go(() => [String(rnd(1, 3)), pick(["0.1", "0.2", "0.5"])], whole), () => go(() => { const d = rnd(3, 8); return [`${rnd(2, d - 1)}/${d}`, `1/${d}`]; }, whole)])();
    if(l === "mild") return pick([() => go(() => [String(rnd(2, 6)), f(3, 6, n => n > 1)], whole), () => go(() => [t(6, 36), t(2, 9)], whole), () => go(() => { const d = rnd(4, 10); return [`${rnd(3, d - 1)}/${d}`, `${rnd(2, 4)}/${d}`]; }, Z => whole(Z) || part(Z)), () => go(() => [String(rnd(1, 3)), f(3, 5, n => n > 1)], part)])();
    if(l === "med") return pick([() => go(() => [String(rnd(1, 4)), f(3, 6, n => n > 1)], part), () => go(() => [f(2, 6), f(2, 6)], part), () => go(() => [`${rnd(1, 2)} ${f(2, 4)}`, f(2, 5)], part), () => go(() => [t(6, 36), pick(["0.25", "0.15", "0.05", "0.12"])], whole), () => go(() => [t(6, 30), t(3, 9)], Z => part(Z) && [2, 4, 5].includes(Z.M / gcd(Z.N, Z.M)))])();
    return pick([() => go(() => [f(2, 6), f(2, 8)], Z => Z.N < Z.M), () => go(() => [`${rnd(2, 3)} ${f(2, 4)}`, `1 ${f(2, 4)}`], part), () => go(() => [f(5, 9), f(3, 6)], part), () => go(() => [t(2, 7), t(5, 9)], Z => Z.N < Z.M && [2, 4, 5, 8].includes(Z.M / gcd(Z.N, Z.M))), () => go(() => [`${rnd(1, 3)} ${f(3, 5)}`, f(2, 6, n => n > 1)], part)])();
  }

  /* ---------------- tab 4: some of it is this much. How much is all of it? ---------------- */
  const TANK = [{ t:"A water tank", x:"tank", xs:"tanks", u:"L", w:"a full tank" }, { t:"A trip", x:"trip", xs:"trips", u:"min", w:"the whole trip", h:"long" }, { t:"A roll of tape", x:"roll", xs:"rolls", u:"m", w:"a full roll", h:"long" }, { t:"A bag of rice", x:"bag", xs:"bags", u:"kg", w:"a full bag" }];
  function mkOver(l){
    const c = () => rnd(0, 3), fr = (lo, hi, ok) => { for(;;){ const d = rnd(lo, hi), n = rnd(1, d - 1); if(gcd(n, d) === 1 && (!ok || ok(n, d))) return [n, d]; } };
    const tank = (z, m) => ({ kind:"tank", n:z[0], d:z[1], m:String(m), c:c() }), one = (z, a) => ({ kind:"one", n:z[0], d:z[1], a });
    if(l === "sweet") return tank([1, rnd(2, 6)], rnd(2, 8));
    if(l === "mild"){ const z = fr(3, 6, n => n > 1); return Math.random() < .75 ? tank(z, z[0] * rnd(2, 6)) : one([1, rnd(2, 6)], rnd(3, 6)); }
    if(l === "med"){ const z = fr(3, 7, n => n > 1); return Math.random() < .5 ? one(z, rnd(2, 6)) : tank(z, (() => { let m; do m = rnd(3, 11); while(m % z[0] === 0); return m; })()); }
    return pick([() => { const d = rnd(2, 4), w = rnd(1, 2), n = w * d + rnd(1, d - 1); return gcd(n, d) === 1 ? tank([n, d], n * rnd(2, 5)) : tank([5, 2], 15); }, () => { const z = fr(3, 5, n => n > 1), y = fr(2, 5, (n, d) => n * z[1] !== z[0] * d); return tank(z, `${y[0]}/${y[1]}`); }, () => one(fr(4, 9, n => n > 1), rnd(3, 7))])();
  }

  /* ---------------- tab 5: problems. One of them is r, there are q of them, and that makes t ---------------- */
  /* words: t_, q_, r_ ask for the total, how many, and one of them; ob "of a tin" when there is less than one; wh what is counted, when only full ones count */
  const PC = {
    app:{ t:"Apples", o:"1 kg", rU:"$", qU:"kg", tU:"$", t_:(r, q) => `Apples cost ${r} a kilogram. How much does ${q} cost?`, q_:(r, t) => `Apples cost ${r} a kilogram. How much can you buy for ${t}?`, r_:(q, t) => `${q} of apples costs ${t}. What does 1 kg cost?` },
    chs:{ t:"Cheese", o:"1 kg", rU:"$", qU:"kg", tU:"$", t_:(r, q) => `Cheese costs ${r} a kilogram. How much does ${q} cost?`, q_:(r, t) => `Cheese costs ${r} a kilogram. How much can you buy for ${t}?`, r_:(q, t) => `${q} of cheese costs ${t}. What does 1 kg cost?` },
    rib:{ t:"Shelves", o:"1 shelf", rU:"m", qU:"shelves", ob:"of a shelf", tU:"m", wh:"shelves", t_:(r, q, v) => `Each shelf is ${r} long. How much timber ${v} ${q} use?`, q_:(r, t) => `Each shelf is ${r} long. How many can you cut from ${t} of timber?`, r_:(q, t) => `${q} use ${t} of timber. How long is each one?` },
    gla:{ t:"Juice", o:"1 glass", rU:"L", qU:"glasses", ob:"of a glass", tU:"L", wh:"glasses", t_:(r, q, v) => `A glass holds ${r}. How much juice ${v} ${q} hold?`, q_:(r, t) => `A glass holds ${r}. How many glasses can you fill from ${t} of juice?`, r_:(q, t) => `${t} of juice fills ${q}. How much does each glass hold?` },
    wlk:{ t:"Walking", o:"1 h", rU:"km", qU:"h", ob:"of an hour", tU:"km", t_:(r, q) => `Ava walks ${r} in an hour. How far does she walk in ${q}?`, q_:(r, t) => `Ava walks ${r} in an hour. How many hours does it take her to walk ${t}?`, r_:(q, t) => `Ava walks ${t} in ${q}. At that speed, how far does she walk in an hour?` },
    pnt:{ t:"Paint", o:"1 tin", rU:"m\u00b2", qU:"tins", ob:"of a tin", tU:"m\u00b2", t_:(r, q, v) => `A tin of paint covers ${r}. How much ${v} ${q} cover?`, q_:(r, t) => `A tin of paint covers ${r}. How many tins of paint cover ${t}?`, r_:(q, t, v) => `${q} ${v === "does" ? "covers" : "cover"} ${t}. How much does a full tin cover?` },
    rec:{ t:"Baking", o:"1 batch", rU:"cups", qU:"batches", ob:"of a batch", tU:"cups", t_:(r, q, v) => `One batch of biscuits uses ${r} of flour. How much ${v} ${q} use?`, q_:(r, t) => `One batch of biscuits uses ${r} of flour. How many batches can you make with ${t}?`, r_:(q, t, v) => `${q} ${v === "does" ? "uses" : "use"} ${t} of flour. How much does one batch use?` },
    lap:{ t:"Laps", o:"1 lap", rU:"km", qU:"laps", ob:"of a lap", tU:"km", t_:(r, q) => `One lap of the oval is ${r}. How far is ${q}?`, q_:(r, t) => `One lap of the oval is ${r}. How many laps make ${t}?`, r_:(q, t) => `${q} of the oval is ${t}. How long is one lap?` }
  };
  /* [context, one of them, how many, what to find, easy numbers to estimate with (when near() doesn’t pick good ones)]. f: how many full ones, and then the third number is the total */
  const PB = {
    sweet:[["app", "4", "1/2", "t"], ["app", "6", "2.5", "t"], ["rib", "0.5", "6", "q"], ["gla", "1/4", "8", "q"], ["gla", "0.2", "10", "q"], ["wlk", "4", "1/2", "t"], ["wlk", "5", "1.5", "t"], ["rec", "1/2", "6", "t"], ["rec", "3", "1/2", "t"], ["lap", "1/2", "7", "t"], ["lap", "0.5", "8", "q"], ["pnt", "10", "1/2", "t"], ["pnt", "12", "1 1/2", "t"], ["rib", "1/2", "10", "q"], ["app", "5", "0.5", "t"], ["lap", "1/4", "12", "q"]],
    mild:[["app", "4.50", "0.8", "t"], ["app", "3.20", "1.5", "t"], ["rib", "0.6", "7", "q"], ["gla", "0.25", "6", "q"], ["gla", "1/3", "9", "q", ["3", "1/3"]], ["wlk", "4.8", "0.5", "t"], ["wlk", "4", "3/4", "t"], ["rec", "3/4", "4", "t"], ["rec", "2/3", "6", "q"], ["lap", "0.4", "9", "q", ["4", "0.5"]], ["lap", "0.4", "12.5", "t", ["0.5", "12"]], ["pnt", "12", "3/4", "t"], ["pnt", "14", "2 1/2", "t"], ["app", "6", "0.4", "t"], ["wlk", "5", "0.6", "t"], ["gla", "0.3", "8", "q"], ["rec", "1 1/2", "3", "t"]],
    med:[["app", "4.60", "1.8", "t"], ["app", "5", "0.8", "r"], ["app", "8", "0.35", "q", ["3", "10"]], ["wlk", "6", "3/4", "r"], ["wlk", "4.5", "0.7", "t", ["5", "0.7"]], ["wlk", "5", "0.7", "q", ["4", "5"]], ["pnt", "16", "3/4", "r"], ["pnt", "12", "2/3", "r"], ["pnt", "15", "2.2", "q", ["30", "15"]], ["rec", "2/3", "2 1/2", "t", ["2/3", "3"]], ["rec", "3/4", "2 1/2", "t"], ["rec", "2/3", "4 1/2", "q"], ["lap", "0.4", "7.5", "q"], ["lap", "3/4", "3 1/3", "q"], ["rib", "0.35", "8", "q", ["3", "0.3"]], ["gla", "0.15", "12", "q"], ["app", "12.50", "0.4", "t", ["12", "0.5"]], ["wlk", "4.8", "1.25", "q"]],
    spicy:[["app", "3.80", "0.65", "t"], ["app", "7.50", "0.36", "r", ["3", "0.5"]], ["wlk", "4 1/2", "2/3", "r"], ["wlk", "5 1/4", "2/3", "q"], ["pnt", "13 1/2", "2/3", "r"], ["pnt", "12.5", "0.64", "r"], ["rec", "1 3/4", "2/3", "t"], ["rec", "1 1/4", "2 2/5", "q"], ["lap", "0.45", "6.2", "t"], ["lap", "2/3", "4 1/2", "q"], ["gla", "0.35", "5", "f", ["5", "0.5"]], ["rib", "0.85", "5.5", "f"], ["rib", "3/4", "5 1/2", "f"], ["gla", "2/5", "3 1/2", "f"], ["chs", "24", "0.125", "q", ["3", "30"]], ["chs", "28.60", "0.35", "t", ["30", "0.3"]]]
  };
  const mkProb = l => { const z = pick(PB[l]); return Object.assign({ kind:"prob", c:z[0], r:z[1], q:z[2], f:z[3] }, z[4] ? { e:z[4] } : {}); };
  /* a calculator answer: is it about right? sl: the slip, what was pressed (1 none, 10 one number ten times too big, 0.1 ten times too small) */
  function mkTrust(l){
    const D = (lo, hi, p) => (rnd(lo, hi) / Math.pow(10, p)).toFixed(p), ok = z => !/0$/.test(z), get = (lo, hi, p) => { for(;;){ const z = D(lo, hi, p); if(!p || ok(z)) return z; } };
    for(;;){
      const op = l === "sweet" ? "x" : pick(["x", "x", "d"]), a = l === "sweet" ? String(rnd(12, 48)) : l === "mild" ? get(21, 98, 1) : l === "med" ? get(120, 980, 1) : get(105, 960, 2), b = l === "sweet" ? get(11, 48, 1) : l === "mild" ? get(11, 95, 1) : l === "med" ? get(2, 9, 1) : pick([get(11, 48, 2), get(12, 88, 1)]);
      const v = op === "x" ? +a * +b : +a / +b; if(op === "d" && !isInt(r6(v * 1000)) || v < .2 || v > 5000 || !neatE(estOf(q2(a), q2(b), op).e)) continue;
      return { kind:"trust", a, b, op, sl:pick([1, 10, .1, 10, .1]) };
    }
  }

  let lastL = "", lastK = "";
  const FIRST = {
    1:{ sweet:{ kind:"div", s:6, k:"1/2" }, mild:{ kind:"mul", s:20, k:"3/4" }, med:{ kind:"sort", s:24, A:[["d", "0.75"], ["x", "0.98"], ["d", "1.4"]], B:[["x", "4/5"], ["x", "1.05"], ["d", "1/3"]], k:"0.25" }, spicy:{ kind:"neg", s:12, k:"1/2" } },
    2:{ sweet:{ kind:"rect", a:"0.3", b:"0.4", dec:true }, mild:{ kind:"rect", a:"2", b:"2 1/3", dec:false }, med:{ kind:"rect", a:"1 1/2", b:"2 1/3", dec:false }, spicy:{ kind:"rect", a:"2.3", b:"3.4", dec:true } },
    3:{ sweet:{ kind:"fit", a:"3", b:"1/4", c:0 }, mild:{ kind:"fit", a:"1.2", b:"0.3", c:1 }, med:{ kind:"fit", a:"2", b:"3/4", c:0 }, spicy:{ kind:"fit", a:"1/2", b:"3/4", c:1 } },
    4:{ sweet:{ kind:"tank", n:1, d:4, m:"5", c:0 }, mild:{ kind:"tank", n:3, d:4, m:"6", c:0 }, med:{ kind:"one", n:3, d:4, a:5 }, spicy:{ kind:"tank", n:5, d:2, m:"15", c:0 } },
    5:{ sweet:{ kind:"prob", c:"gla", r:"1/4", q:"8", f:"q" }, mild:{ kind:"prob", c:"app", r:"4.50", q:"0.8", f:"t" }, med:{ kind:"prob", c:"wlk", r:"6", q:"3/4", f:"r" }, spicy:{ kind:"prob", c:"rib", r:"3/4", q:"5 1/2", f:"f" } }
  };
  function atLev(t, l, i){
    if(!["sweet", "mild", "med", "spicy"].includes(l)) l = "sweet";
    const q = i === 0 ? JSON.parse(JSON.stringify(FIRST[t][l])) : [mkBig, mkRect, mkFit, mkOver, z => Math.random() < .3 ? mkTrust(z) : mkProb(z)][t - 1](l);
    return Object.assign({ tab:t, l }, q);
  }
  function makeQ(t, set){ let l = set.lev; if(l === "mix"){ do l = pick(LMIX); while(l === lastL && Math.random() < .8); } lastL = l; let q; for(let i = 0; i < 6; i++){ q = atLev(t, l); if(q.kind !== lastK) break; } lastK = q.kind; return q; }
  const DEFQ = {}; TABS.forEach(t => { DEFQ[t] = () => atLev(t, S.set.lev === "mix" ? "sweet" : S.set.lev, 0); });
  const qSig = q => q.kind + JSON.stringify([q.s, q.k, q.A, q.B, q.a, q.b, q.c, q.n, q.d, q.m, q.r, q.q, q.f, q.op, q.sl]);
  const okQ = q => ({ ok:true, msg:"" });
  const outcomeOf = () => ["MA4-FRC-C-01", "Represents and operates with fractions, decimals and percentages to solve problems", false];

  /* ---------------- what follows from the question ---------------- */
  /* a friendly number close to v, to estimate with */
  function near(v){ if(isInt(v) && v <= 12) return rat(v, 1); if(v >= 200) return rat(Math.round(v / 100) * 100, 1); if(v >= 20) return rat(Math.round(v / 10) * 10, 1); if(v >= 5) return rat(Math.round(v), 1); if(v >= .85) return rat(Math.round(v * 2) / 2, 1); return [[1, 1], [1, 2], [1, 4], [1, 5], [1, 10], [1, 20], [1, 100]].map(z => rat(...z)).sort((a, b) => Math.abs(Math.log(a.v / v)) - Math.abs(Math.log(b.v / v)))[0]; }
  const neatE = e => { const D = decOf(e); return !D.rep && `${D.w}${D.s}`.replace(/^0+/, "").replace(/0+$/, "").length <= 2; };
  function estOf(a, b, op){ const f = op === "x" ? rM : rD, v = f(a, b).v, A = near(a.v), B = near(b.v), T = [[A, B]], r5 = a.v / B.v, p5 = Math.pow(10, Math.floor(Math.log10(r5) + 1e-9)), g5 = Math.max(1, Math.round(r5 / p5));
    if(op === "d" && B.v >= 1) T.push([rM(B, R1(Math.max(1, Math.round(a.v / B.v)))), B], [A, R1(Math.round(b.v))]); T.push([a, B], [A, b]);
    if(op === "d" && B.v >= 1) T.push([rM(B, p5 >= 1 ? R1(g5 * p5) : rat(g5, Math.round(1 / p5))), B]); for(const ok of [neatE, () => true]) for(const [x, y] of T){ const e = f(x, y); if(e.v / v > .66 && e.v / v < 1.5 && ok(e)) return { a:x, b:y, e }; } return { a, b, e:f(a, b) }; }
  function derive(q){
    const R = {}, K = q.kind;
    if(K === "mul" || K === "div" || K === "neg" || K === "sort"){ R.s = typeof q.s === "number" ? rat(q.s, 1) : q2(q.s); R.S = typeof q.s === "number" ? DN(String(q.s)) : N_(q.s); if(q.k){ R.k = q2(q.k); R.K = N_(q.k); R.dec = /\./.test(q.k); R.p = rM(R.s, R.k); R.c = rD(R.s, R.k); } R.v = K === "div" ? R.c : R.p; return R; }
    if(K === "rect"){
      R.A = N_(q.a); R.B = N_(q.b); const a = R.A.q, b = R.B.q; R.dec = !!q.dec; R.da = R.A.k === "d" && a.d > 1 ? Math.pow(10, R.A.dp) : a.d; R.db = R.B.k === "d" && b.d > 1 ? Math.pow(10, R.B.dp) : b.d; R.na = Math.round(a.v * R.da); R.nb = Math.round(b.v * R.db);
      const cut = (r, x) => { const w = flo(r), f = rSub(r, R1(w)); return [w ? { r:R1(w), w:1 } : null, f.n ? { r:f } : null].filter(Boolean); }; R.PA = cut(a); R.PB = cut(b); R.np = R.PA.length * R.PB.length; R.v = rM(a, b);
      R.P = []; R.PA.forEach((x, i) => R.PB.forEach((y, j) => R.P.push({ i, j, a:x.r, b:y.r, v:rM(x.r, y.r) }))); return R;
    }
    if(K === "fit"){ Object.assign(R, fitQ(q.a, q.b)); R.A = N_(q.a); R.B = N_(q.b); R.w = Math.floor(R.N / R.M); R.r = R.N % R.M; R.v = rat(R.N, R.M); R.C = FITC[q.c || 0]; R.same = R.A.q.d === R.B.q.d && !R.dec; return R; }
    if(K === "tank"){ R.f = rat(q.n, q.d); R.m = q2(q.m); R.Mx = N_(q.m); R.dec = /\./.test(q.m); R.one = rD(R.m, R1(q.n)); R.v = rM(R.one, R1(q.d)); R.C = TANK[q.c || 0]; R.fx = q.n > q.d ? MN(Math.floor(q.n / q.d), q.n % q.d, q.d) : FN(q.n, q.d); return R; }
    if(K === "one"){ R.f = rat(q.n, q.d); R.rc = rat(q.d, q.n); R.a = R1(q.a); R.v = rM(R.a, R.rc); return R; }
    if(K === "prob"){
      const C = PC[q.c]; R.C = C; R.r = q2(q.r); if(q.f === "f"){ R.t = q2(q.q); R.q = rD(R.t, R.r); } else { R.q = q2(q.q); R.t = rM(R.r, R.q); } R.dec = /\./.test(q.r + q.q) || C.rU === "$" && !/\//.test(q.r + q.q); R.f = q.f === "f" ? "q" : q.f; R.full = q.f === "f" ? flo(R.q) : 0;
      const fr = (x, src) => /\//.test(src) || !/\./.test(src) && !decOf(x).rep && x.d > 1 && !R.dec ? mxH(x.n, x.d) : vH(x, R.dec); R.wd = (x, u, src) => { const n = u === "$" ? `$${isInt(x.v) ? vs(x.v) : x.v.toFixed(2)}` : src && /\//.test(src) ? nmH(N_(src)) : vH(x, R.dec); if(u === "$") return `<span class="nw">${n}</span>`; if(u === "cups") return `${n} ${x.v <= 1 && x.d === 1 ? "cup" : x.v < 1 ? "of a cup" : "cups"}`; if(C.ob && u === C.qU && x.v < 1) return R.dec && u === "h" ? `${n}\u00a0h` : `${n} ${C.ob}`; const one = x.d === 1 && x.n === 1; return `${n}\u00a0${one && /s$/.test(u) ? ({ shelves:"shelf", glasses:"glass", batches:"batch" }[u] || u.replace(/s$/, "")) : u}`; };
      R.rW = R.wd(R.r, C.rU, q.r); R.qW = R.wd(R.q, C.qU, q.f === "f" ? "" : q.q); R.tW = R.wd(R.t, C.tU, q.f === "f" ? q.q : ""); R.vb = R.q.v <= 1 ? "does" : "do";
      R.txt = R.f === "t" ? C.t_(R.rW, R.qW, R.vb) : R.f === "q" ? C.q_(R.rW, R.tW) : C.r_(R.qW, R.tW, R.vb); R.txt = R.txt.replace(/^([a-z])/, m => m.toUpperCase());
      R.op = R.f === "t" ? "x" : "d"; R.a = R.f === "t" ? R.r : R.t; R.b = R.f === "t" ? R.q : R.f === "q" ? R.r : R.q; R.v = R[R.f]; R.vU = R.f === "t" ? C.tU : R.f === "q" ? C.qU : C.rU; if(q.e){ const [x, y] = q.e.map(q2); R.E = { a:x, b:y, e:R.op === "x" ? rM(x, y) : rD(x, y) }; } else R.E = estOf(R.a, R.b, R.op); R.money = C.rU === "$" && R.f !== "q"; return R;
    }
    /* is it about right? */
    R.a = q2(q.a); R.b = q2(q.b); R.v = q.op === "x" ? rM(R.a, R.b) : rD(R.a, R.b); R.E = estOf(R.a, R.b, q.op); R.sh = rat(Math.round(R.v.v * q.sl * 1e5) / 1e5, 1); const sl = q.op === "x" ? q.sl : 1 / q.sl; R.bx = z => decT(rat(Math.round(R.b.v * z * 1e4), 1e4)); R.sl = sl; R.dec = true; return R;
  }
  const dT = v => decT(rat(Math.round(v * 1e4), 1e4));

  /* =====================================================================
     THE STEPS
     ===================================================================== */
  const REVEAL = ["a", "b", "same", "run", "x", "d", "whole", "count", "est", "pcs", "sum", "imp", "cut", "fit", "left", "one", "all", "in1", "sc", "op", "calc", "judge", "int", "res"];
  const STEPS = { mul:stepsMul, div:stepsDiv, sort:stepsSort, neg:stepsNeg, rect:stepsRect, fit:stepsFit, tank:stepsTank, one:stepsOne, prob:stepsProb, trust:stepsTrust };
  function stepsFor(add0, q, R, set){ STEPS[q.kind](mixAdd(add0, q), q, R, set); }
  /* the wrong choices, without any that are worth the same as the right one or as each other. L = [[words, reason, value], …] */
  const holdA = (q1, opts) => ({ q:q1, opts, ok:"", hold:true, why:{} });
  function wrongs(v, L){ const seen = [v]; return L.filter(z => z && isFinite(z[2]) && !seen.some(x => Math.abs(x - z[2]) < 1e-9 * Math.max(1, Math.abs(x))) && seen.push(z[2])).map(z => [z[0], z[1]]); }
  const askV = (q1, right, v, L, o) => askD(q1, [right].concat(wrongs(v, L)), o), XD = { x:"×", d:"÷" };
  const ex = (a, op, b) => `<span class="nw">${a} ${XD[op]} ${b}</span>`;

  /* ---------------- tab 1: bigger or smaller? ---------------- */
  const MUL5 = ["2", "1 1/2", "1", "1/2", "1/4"], DIV5 = ["4", "2", "1", "1/2", "1/4"], MLS = [["m", "More"], ["l", "Less"], ["s", "The same"]], W3 = { m:"more", l:"less", s:"the same" }, side1 = (v, s) => v > s + 1e-9 ? "m" : v < s - 1e-9 ? "l" : "s";
  const RULE1 = "Multiplying by less than 1 makes it <b>smaller</b>. Dividing by less than 1 makes it <b>bigger</b>. With 1, nothing changes.";
  function stepsMul(add, q, R, set){
    const s = q.s, K = nmH(R.K), k = R.k.v, v = vH(R.v, R.dec);
    add("vote", "Decide first", "No working yet. What do you think?", { ask:holdA(`Will ${ex(s, "x", K)} be more than ${s}, or less?`, MLS) });
    add("see", "Watch it", "", { dur:1800, say:`${ex(s, "x", K)} = ${v}. ${k < 1 ? `That is only part of ${s}, so it is <b>less</b>.` : `That is all of ${s} and some more, so it is <b>more</b>.`}`, tipNow:() => (k < 1 ? `Less than 1 lot of ${s}.` : `More than 1 lot of ${s}.`) + verdict("vote", W3, side1(R.v.v, s)), w:[LINE(`${s} × ${K} = ${v}`, { ans:true })] });
    if(set.what) add("why", "What does it mean?", `Think of ${ex(s, "x", K)} without a calculator.`, { ask:askD(`What is ${ex(s, "x", K)}?`, [k < 1 ? [`${K} of ${s}`, Yes(`so it is less than all of it.`)] : [`${s}, and ${vH(rSub(R.k, R1(1)), R.dec)} of ${s} more`, Yes(`more than 1 lot of ${s}.`)], [`${s} and ${K} more`, `That is ${s} + ${K}.`], k < 1 ? [`${s} cut into pieces of ${K}`, `Cutting into pieces is dividing.`] : [`${s} pieces of 1`, `That is ${s} × 1.`]]) });
    add("run", "Change what you multiply by", `The dashed line is ${s}.`, { ask:askD(`When is the answer less than ${s}?`, [["When you multiply by less than 1", Yes(`less than 1 lot of ${s}.`)], ["When you multiply by a fraction", `1${FR(1, 2)} is ${FR(3, 2)}, a fraction too. It makes ${s} bigger.`], ["Never. Multiplying makes things bigger", `Look at × ${FR(1, 2)}.`]], { ms:2600 }), w:MUL5.map(z => LINE(`${s} × ${nmH(N_(z))} = ${vH(rM(R.s, q2(z)))}`, { gate:"run" })) });
    add("rule", "The rule", "Think of 1 as the place where nothing changes.", { say:RULE1, w:[SENT(RULE1)] });
    add("live", "Explore", "Drag the pointer, or try the challenge.", liveD());
  }
  function stepsDiv(add, q, R, set){
    const s = q.s, K = nmH(R.K), k = R.k.v, v = vH(R.v, R.dec);
    add("vote", "Decide first", "No working yet. What do you think?", { ask:holdA(`Will ${ex(s, "d", K)} be more than ${s}, or less?`, MLS) });
    add("see", "How many fit?", "", { dur:2200, lin:.1, say:`${ex(s, "d", K)} asks how many pieces of ${K} fit in ${s}. <b>${v}</b> of them.`, tipNow:() => (k < 1 ? `Each piece is less than 1, so more than ${s} of them fit.` : `Each piece is more than 1, so fewer than ${s} fit.`) + verdict("vote", W3, side1(R.v.v, s)), w:[LINE(`${s} ÷ ${K} = ${v}`, { ans:true })] });
    add("run", "Change the size of the pieces", `Always ${s} long. Only the pieces change.`, { ask:askD(`When is the answer more than ${s}?`, [["When you divide by less than 1", Yes("smaller pieces, so more of them fit.")], ["When you divide by more than 1", "Look at ÷ 4. How many pieces fit?"], ["Never. Dividing makes things smaller", `Look at ÷ ${FR(1, 2)}.`]], { ms:2600 }), w:DIV5.map(z => LINE(`${s} ÷ ${nmH(N_(z))} = ${vH(rD(R.s, q2(z)))}`, { gate:"run" })) });
    if(set.what || set.tem) add("half", "Is it halving?", `Look at ÷ 2 and ÷ ${FR(1, 2)}.`, { ask:askD(`Is ${ex(s, "d", FR(1, 2))} the same as half of ${s}?`, [["No, they are different", Yes(`half of ${s} is ${ex(s, "d", 2)} = ${vH(rat(s, 2))}. But ${2 * s} halves fit in ${s}.`)], [`Yes, both are ${vs(s / 2)}`, `How many halves fit in ${s}?`], [`Yes, both are ${2 * s}`, `Half of ${s} is ${vH(rat(s, 2))}.`]]), w:[SENT(`Half of ${s} is ${s} ÷ 2, or ${s} × ${FR(1, 2)}.`, { gate:"half" })] });
    add("rule", "The rule", "Think of 1 as the place where nothing changes.", { say:RULE1, w:[SENT(RULE1)] });
    add("live", "Explore", "Drag the pointer, or try the challenge.", liveD());
  }
  function why1([op, z], s){ const k = q2(z).v, Z = nmH(N_(z)); return op === "x" ? k < 1 ? `less than 1 lot of ${s}, so it is smaller.` : `more than 1 lot of ${s}, so it is bigger.` : k < 1 ? `pieces of ${Z} are smaller than 1, so more than ${s} of them fit.` : `pieces of ${Z} are bigger than 1, so fewer than ${s} of them fit.`; }
  function stepsSort(add, q, R, set){
    const s = nmH(R.S), E = z => ex(s, z[0], nmH(N_(z[1]))), Q = (id, L, more) => add(id, more ? "Which one is more?" : "Which one is less?", "You don’t need to work them out. Compare each number with 1.", { ask:askD(`Which one is <b>${more ? "more" : "less"}</b> than ${s}?`, L.map((z, i) => [E(z), i ? cap(why1(z, s)) : Yes(why1(z, s))]), { ms:1600 }), w:[LINE(`${E(L[0])} ${more ? "&gt;" : "&lt;"} ${s}`, { gate:id, ans:true })] });
    Q("a", q.A, true); Q("b", q.B, false);
    const k = R.k, K = nmH(R.K), t = rD(R1(1), k); add("same", "The same answer", `How many ${K}s make 1?`, { ask:askD(`Which one is the same as ${ex(s, "d", K)}?`, [[ex(s, "x", vH(t)), Yes(`${vH(t)} lots of ${K} fit in every 1.`)], [ex(s, "x", K), `That is less than ${s}. Dividing by ${K} makes more.`], [ex(s, "d", vH(t)), `That is less than ${s}. Dividing by ${K} makes more.`]]), w:[LINE(`${s} ÷ ${K} = ${s} × ${vH(t)}`, { gate:"same" })] });
    add("rule", "The rule", "Think of 1 as the place where nothing changes.", { say:RULE1, w:[SENT(RULE1)] });
    add("live", "Explore", "Drag the pointer, or try the challenge.", liveD());
  }
  function stepsNeg(add, q, R, set){
    const s = q.s, K = nmH(R.K), M = MINUS, nk = `(${M}${K})`, p = `${M}${vH(R.p, R.dec)}`, c = `${M}${vH(R.c, R.dec)}`, O3 = (a, b, d) => [[`Between ${M}${s} and 0`, a], [`Between 0 and ${s}`, b], [`To the left of ${M}${s}`, d]], sw = (L, i) => [L[i]].concat(L.filter((z, j) => j !== i));
    add("x", "Multiply", "The minus sign turns it round. What does the size of the number do?", { ask:askD(`Where is ${ex(s, "x", nk)}?`, sw(O3(Yes(`it turns to the other side of zero, and it is only ${K} as far.`), "The minus sign turns it to the other side of zero.", `${K} is less than 1, so it ends up closer to zero, not further away.`), 0), { ms:1700 }), w:[LINE(`${s} × ${nk} = ${p}`, { gate:"x" })] });
    add("d", "Divide", `How many pieces of ${K} fit in ${s}? Then the sign.`, { ask:askD(`Where is ${ex(s, "d", nk)}?`, sw(O3(`${vH(R.c, R.dec)} pieces of ${K} fit in ${s}. That is further from zero than ${s}.`, "The minus sign turns it to the other side of zero.", Yes(`${vH(R.c, R.dec)} pieces of ${K} fit in ${s}, and the minus sign turns it round.`)), 2), { ms:1700 }), w:[LINE(`${s} ÷ ${nk} = ${c}`, { gate:"d" })] });
    add("size", "What decides it?", `${M}${K} is ${K} from zero.`, { ask:askD("What decides how far from zero the answer is?", [["How far the number is from zero, without its sign", Yes(`${K} is less than 1. So × brings it closer to zero, and ÷ sends it further away.`)], ["The minus sign", "The sign only decides which side of zero."], ["Nothing: it is always further away", `Look at ${ex(s, "x", nk)}.`]]), w:[SENT("The sign decides which side of zero. The size of the number, compared with 1, decides how far.", { gate:"size", ans:true })] });
    add("live", "Explore", "Drag the pointer, or try the challenge.", liveD());
  }

  /* ---------------- tab 2: the area of a rectangle ---------------- */
  function stepsRect(add, q, R, set){
    const { A, B, da, db, na, nb, dec, v, np, P } = R, a = nmH(A), b = nmH(B), V = vH(v, dec), cells = da * db, n = na * nb, cw = partN(cells, 2), H = r => vH(r, dec), va = A.q.v, vb = B.q.v;
    if(np === 1){
      const row = da === 1;
      add("whole", "What is one whole?", row ? "Each dashed square is 1 by 1." : "The dashed square is 1 by 1.", { ask:row ? askV("How many parts are in one whole square?", [String(db), Yes(`each part is ${an(db)} ${partN(db, 1)}.`)], db, [[String(n), `That is how many are shaded. Count the parts in <b>one</b> square.`, n], [String(db * na), `That is ${na} squares. Count the parts in <b>one</b>.`, db * na], [String(db + na), "Count the parts in one square.", db + na], [String(db + 1), "Count the parts in one square.", db + 1]])
        : askV("How many small parts are in the whole square?", [String(cells), Yes(`${da} rows of ${db}. Each one is ${an(cells)} ${partN(cells, 1)}.`)], cells, [[String(da + db), `There are ${da} <b>rows</b> of ${db}.`, da + db], [String(n), "That is how many are in the rectangle. Count the whole square.", n], [String(db), "That is one row.", db], [String(da), "That is one column.", da]]) });
      add("count", "Count the parts", `${na} ${na === 1 ? "row" : "rows"} of ${nb}.`, { ask:askV("How many are in the rectangle?", [String(n), Yes(`${na} × ${nb}.`)], n, [[String(na + nb), `It is ${na} ${na === 1 ? "row" : "rows"} <b>of</b> ${nb}.`, na + nb], [String(cells), "That is the whole square.", cells], cells > n ? [String(cells - n), "Those are the ones that are left out.", cells - n] : null, [String(n + nb), "Count the rows again.", n + nb], [String(n + da * db), "That is one whole square too many.", n + cells]]) });
      const bad = dec ? rat(n * 10, cells) : null; add("res", "So how big is it?", `${pN(n, cells)}.`, { ask:askV(`So what is ${ex(a, "x", b)}?`, [V, Yes(`${pN(n, cells)}${!dec && (rat(n, cells).d !== cells || n > cells) ? `, which is ${V}` : ""}.`)], v.v, [bad && [H(bad), `That is ${dec ? `${pN(n * 10, cells)}` : ""}. There are only ${n}.`, bad.v], dec ? [H(rat(n, cells * 10)), `That is ${pN(n, cells * 10)}. The parts are ${cw}.`, n / cells / 10] : row ? [FR(n, db * na), `One whole is ${db} parts, not ${db * na}.`, n / (db * na)] : [FR(na + nb, da + db), `The rows and columns <b>multiply</b>: ${na} rows of ${nb}, out of ${da} rows of ${db}.`, (na + nb) / (da + db)], [H(rAdd(A.q, B.q)), "That is adding. It is an area, so multiply.", va + vb], !dec && !row ? [FR(n, da + db), `There are ${da} rows of ${db} in the whole square: ${cells} parts.`, n / (da + db)] : null]), w:[row ? LINE(dec ? `${a} × ${b} = ${pN(n, cells)} = ${V}` : `${a} × ${b} = ${FR(n, cells)}${v.d !== cells || n > cells ? ` = ${V}` : ""}`, { gate:"res", ans:true }) : LINE(dec ? `${a} × ${b} = ${FR(n, cells)} = ${V}` : `${a} × ${b} = ${FR(`${na} × ${nb}`, `${da} × ${db}`)} = ${FR(n, cells)}${v.d !== cells || n > cells ? ` = ${V}` : ""}`, { gate:"res", ans:true })] });
      if(set.what && !row) add("less", "Is that possible?", `Compare it with ${b}.`, { ask:askD(`${V} is less than ${a} and less than ${b}. Why?`, [["Each number is less than 1, so it is part of a part", Yes(`it is ${a} <b>of</b> ${b}.`)], ["It must be wrong. Multiplying makes things bigger", "Only when you multiply by more than 1."], [dec ? "Decimals always get smaller" : "Fractions always get smaller", dec ? "1.5 is a decimal, and × 1.5 makes things bigger." : `1${FR(1, 2)} is ${FR(3, 2)}, and × 1${FR(1, 2)} makes things bigger.`]]) });
    } else {
      const lo = Math.floor(va + 1e-9) * Math.floor(vb + 1e-9), hi = Math.ceil(va - 1e-9) * Math.ceil(vb - 1e-9), f1_ = Math.floor(va), f2_ = Math.floor(vb), c1 = Math.ceil(va - 1e-9), c2 = Math.ceil(vb - 1e-9);
      if(va < 1) add("est", "More or less?", `${a} is less than 1.`, { ask:askD(`Will ${ex(a, "x", b)} be more than ${b}, or less?`, [["Less", Yes(`it is only ${a} of it.`)], ["More", `Multiplying by less than 1 makes it smaller.`], ["The same", "Only × 1 does that."]], { ms:1500 }) });
      else add("est", "About how big?", "Look at the whole numbers on each side.", { ask:askD(`About how big is ${ex(a, "x", b)}?`, [[`Between ${lo} and ${hi}`, Yes(`${f1_} × ${f2_} fits inside it, and ${c1} × ${c2} covers it.`)], [`Less than ${lo}`, `${f1_} × ${f2_} = ${lo} fits inside it.`], [`More than ${hi}`, `${c1} × ${c2} = ${hi} covers it.`]], { ms:1500 }), w:[SENT(`About: between ${lo} and ${hi}.`, { gate:"est" })] });
      const z = P[P.length - 1], za = H(z.a), zb = H(z.b), sm = (z.a.d > 1 && z.b.d > 1); add("pcs", "Cut it at the whole numbers", `${np === 4 ? "Four" : "Two"} pieces. Find the one marked ?.`, { ask:askV(`The piece marked ? is ${ex(za, "x", zb)}. How big is it?`, [H(z.v), Yes(sm ? dec ? `${Math.round(z.a.v * 10)} ${Math.round(z.a.v * 10) === 1 ? "row" : "rows"} of ${Math.round(z.b.v * 10)}, in hundredths.` : `multiply the tops, multiply the bottoms.` : z.a.d === 1 ? `${z.a.n} lots of ${zb}.` : `${za} of ${zb}.`)], z.v.v, [[H(rAdd(z.a, z.b)), "That adds the sides. An area multiplies them.", z.a.v + z.b.v], dec && sm ? [H(rM(z.v, R1(10))), `Tenths of tenths are <b>hundredths</b>.`, z.v.v * 10] : null, [H(z.b), `That is 1 × ${zb}.`, z.b.v], [H(z.a), `That is ${za} × 1.`, z.a.v], [H(rat(z.v.n, z.v.d * 2)), "Look at the sides again.", z.v.v / 2]]), w:[LINE(P.map(p => `${H(p.a)} × ${H(p.b)}`).join(" + "), { gate:"pcs" })] });
      const d1 = np === 4 ? rAdd(P[0].v, P[3].v) : null, frac = d1 && vH(d1, dec);
      add("sum", "Add the pieces", "Every piece counts.", { ask:askV(`So what is ${ex(a, "x", b)}?`, [V, Yes(`${P.map(p => H(p.v)).join(" + ")}.`)], v.v, [d1 ? [frac, `That is only two of the pieces: ${ex(H(P[0].a), "x", H(P[0].b))} and ${ex(H(P[3].a), "x", H(P[3].b))}. There are four.`, d1.v] : null, np === 2 ? [H(P[0].v), "That is only one of the pieces.", P[0].v.v] : null, np === 4 ? [H(rAdd(rAdd(P[0].v, P[1].v), P[2].v)), "The smallest piece is missing.", v.v - P[3].v.v] : null, [H(rAdd(A.q, B.q)), "That is adding. It is an area, so multiply.", va + vb], [H(rAdd(v, R1(1))), "Add the pieces again.", v.v + 1]]), w:[LINE(`= ${P.map(p => H(p.v)).join(" + ")} = ${V}`, { gate:"sum", ans:true })] });
      if(set.what) add("imp", "The same parts everywhere", dec ? `Cut all of it into ${cw}.` : `Cut all of it into ${cw}. ${cells} make one whole.`, { ask:askV(`${na} ${na === 1 ? "row" : "rows"} of ${nb} small parts. How many is that?`, [String(n), Yes(`${pN(n, cells)}, and that is ${V}.`)], n, [[String(na + nb), `It is ${na} rows <b>of</b> ${nb}.`, na + nb], [String(n + nb), "Count the rows again.", n + nb], [String(cells), "That is one whole square.", cells]]), w:[LINE(dec ? `${na} × ${nb} = ${n}, so ${a} × ${b} = ${FR(n, cells)} = ${V}` : `${a} × ${b} = ${da > 1 ? FR(na, da) : na} × ${db > 1 ? FR(nb, db) : nb} = ${FR(n, cells)}${n === v.n && cells === v.d && n < cells ? "" : ` = ${V}`}`, { gate:"imp" })] });
      if(set.tem && np === 4) add("tem", "A tempting mistake", "Look at the picture.", { ask:askD(`Someone does ${ex(H(P[0].a), "x", H(P[0].b))} and ${ex(H(P[3].a), "x", H(P[3].b))}, and gets ${frac}. What is missing?`, [["The other two pieces", Yes(`${H(P[1].v)} and ${H(P[2].v)}.`)], ["Nothing. That is right", "How many pieces are in the picture?"], ["They should have added the sides", "An area multiplies its sides."]]) });
    }
    add("live", "Explore", "Drag the corner of the rectangle.", liveD());
  }

  /* ---------------- tab 3: how many fit? ---------------- */
  function stepsFit(add, q, R, set){
    const { A, B, N, M, L, w, r, v, dec, C } = R, a = nmH(A), b = nmH(B), V = vH(v, dec), P2 = partN(L, 2), av = A.q.v, bv = B.q.v, s1 = side1(v.v, av), wholeA = A.q.d === 1, simp = !dec && r > 0 && gcd(r, M) > 1, lf = rat(r, M);
    add("vote", "Decide first", `Is ${b} more than 1, or less?`, { ask:holdA(`Will ${ex(a, "d", b)} be more than ${a}, or less?`, MLS) });
    const dA = dec ? Math.pow(10, A.dp || 0) : A.q.d, dB = dec ? Math.pow(10, B.dp || 0) : B.q.d;
    if(wholeA || dec) add("cut", "Cut both into the same parts", `${b} is ${pN(M, L)}.`, { ask:askV(`How many ${P2} are in ${a}?`, [String(N), Yes(dec && !wholeA ? dA === L ? `${a} is ${pN(N, L)}.` : `${a} is ${pN(Math.round(av * dA), dA)}, and each one is ${pN(L / dA, L)}.` : `${av} ${av === 1 ? "whole" : "wholes"}, with ${L} in each.`)], N, [dec ? [String(N * 10), `${pN(L, L)} make 1.`, N * 10] : null, [String(av < 1 ? N + M : L), av < 1 ? `Count the ${P2} in ${a} only.` : av === 1 ? "" : `That is how many are in 1.`, av < 1 ? N + M : L], [String(M), `That is how many are in ${b}.`, M], [String(N + M), `Count the ${P2} in ${a} only.`, N + M], [String(N + 1), "Count again.", N + 1]].filter(z => z && z[1])), w:[LINE(`${a} ÷ ${b} = ${pN(N, L)} ÷ ${pN(M, L)}`, { gate:"cut" })] });
    else if(dA !== dB) add("cut", "Cut both into the same parts", "So that they can be counted together.", { ask:askD(`Which parts would work for both ${a} and ${b}?`, [[cap(P2), Yes(`${dA} and ${dB} both go into ${L}. That is ${pN(N, L)} and ${pN(M, L)}.`)], [cap(partN(dA + dB, 2)), (dA + dB) % dA || (dA + dB) % dB ? `You can’t cut ${partN((dA + dB) % dA ? dA : dB, 2)} into ${partN(dA + dB, 2)}.` : ""], [cap(partN(L === Math.max(dA, dB) ? Math.min(dA, dB) : Math.max(dA, dB), 2)), `You can’t cut ${partN(L === Math.max(dA, dB) ? Math.max(dA, dB) : Math.min(dA, dB), 2)} into ${partN(L === Math.max(dA, dB) ? Math.min(dA, dB) : Math.max(dA, dB), 2)}.`]].filter(z => z[1])), w:[LINE(`${a} ÷ ${b} = ${FR(N, L)} ÷ ${FR(M, L)}`, { gate:"cut" })] });
    else add("cut", "The same parts already", `Both are in ${P2}.`, { say:`${a} is ${pN(N, L)}, and each piece is ${pN(M, L)}. The parts are already the same size.` });
    const nf = w === 0 ? "None" : String(w); add("fit", "How many whole pieces?", `${N} ${partN(L, N)}, with ${M} in each piece.`, { ask:w ? askV(`How many whole pieces of ${b} fit in ${a}?`, [nf, Yes(r ? `${w} × ${M} = ${w * M}, and ${r} ${r === 1 ? "is" : "are"} left over.` : `${w} × ${M} = ${N}, with nothing left over.`)], w, [[String(w + 1), r ? "The last one isn’t whole. Look at what is left." : `${w + 1} × ${M} is ${(w + 1) * M}, and there are only ${N}.`, w + 1], N - M > 0 ? [String(N - M), `That takes ${M} away once. How many times do ${M} go into ${N}?`, N - M] : null, [String(N), `That is how many ${P2} there are. Each piece uses ${M} of them.`, N], [String(N * M), `Each piece uses ${M} of the ${N}. Divide.`, N * M], w > 1 ? [String(w - 1), "One more fits.", w - 1] : null])
      : askD(`How many whole pieces of ${b} fit in ${a}?`, [["None", Yes(`the piece is ${pN(M, L)} and there ${N === 1 ? "is" : "are"} only ${N}.`)], ["1", `A piece needs ${M} ${P2}. There ${N === 1 ? "is" : "are"} only ${N}.`], ["It can’t be done", "A whole one doesn’t fit, but part of one does."]]) });
    if(r) add("left", w ? "What about the bit left over?" : "How much of a piece fits?", `The dashed shape is one whole piece: ${M} ${partN(L, M)}.`, { ask:askV(w ? `${r} ${r === 1 ? "part is" : "parts are"} left. What fraction of a <b>piece</b> is that?` : `What fraction of a <b>piece</b> fits?`, [`${FR(r, M)}${simp ? `, or ${FR(lf.n, lf.d)}` : ""}`, Yes(`${r} of the ${M} parts that a piece needs.`)], r / M, [[FR(r, L), `That is ${r} ${partN(L, r)} of 1. But a <b>piece</b> is ${M} ${partN(L, M)}.`, r / L], [FR(M - r, M), "That is what the piece is missing.", (M - r) / M], [FR(r, N), `A piece is ${M} parts, not ${N}.`, r / N], [FR(M, r), "That is more than one piece.", M / r]]) });
    const chk = `${V} × ${b} = ${a}`; add("res", "The answer", "", { say:r ? w ? `${w} ${w === 1 ? "piece" : "pieces"} and ${FR(lf.n, lf.d)} of another: ${ex(a, "d", b)} = <b>${V}</b>.` : `${ex(a, "d", b)} = <b>${V}</b>: less than one whole piece.` : `${ex(a, "d", b)} = <b>${V}</b>.`, tipNow:() => `Once the parts are the same size, divide the counts: ${N} ÷ ${M}.` + verdict("vote", W3, s1), w:[LINE(`${a} ÷ ${b} = ${N} ÷ ${M} = ${V}`, { ans:true }), LINE(chk)] });
    if(set.what && dec) add("ten", "Why can we do that?", `${a} ÷ ${b} and ${N} ÷ ${M}`, { ask:askD(`Why is ${ex(a, "d", b)} the same as ${N} ÷ ${M}?`, [[`Both numbers are ${L} times bigger, so the same number of pieces fit`, Yes([`the ribbon is ${L} times longer, and so is each piece.`, `there is ${L} times as much juice, and each glass is ${L} times bigger.`, `the walk is ${L} times longer, and so is each lap.`][q.c || 0])], ["The decimal points don’t matter", `They do: ${ex(a, "d", M)} is a different answer.`], [`Both numbers were divided by ${L}`, `${a} became ${N}. Is that bigger or smaller?`]]) });
    if(set.tem && r && w && Math.abs(r / L - r / M) > 1e-9){ const t = dec ? vH(rAdd(R1(w), rat(r, L)), true) : `${w}${FR(r, L)}`; add("tem", "A tempting mistake", "Look at the dashed shape.", { ask:askD(`Someone says the answer is ${t}, because ${pN(r, L)} ${r === 1 ? "is" : "are"} left. What went wrong?`, [["The answer counts pieces, so what is left is part of a piece", Yes(`${r} out of the ${M} parts in a piece: ${FR(lf.n, lf.d)}.`)], ["Nothing. That is right", `Is ${pN(r, L)} ${FR(r, L)} of a <b>piece</b>?`], ["They should have rounded down", "The question asks how many fit. Part of one counts."]]) }); }
    add("live", "Explore", "Change the length and the piece.", liveD());
  }

  /* ---------------- tab 4: why do we turn it over? ---------------- */
  function stepsTank(add, q, R, set){
    const { n, d } = q, { C, one, m, v, dec } = R, H = r => vH(r, dec), f = nmH(R.fx), fi = FR(n, d), M = nmH(R.Mx), u = C.u, U = x => `${x}\u00a0${u}`, pt = partN(d, 1), imp = n > d, rc = d === 1 ? d : n === 1 ? String(d) : FR(d, n);
    if(n > 1) add("one", `One ${pt}`, `${U(M)} is ${pN(n, d)}.`, { ask:askV(`${pN(n, d)} ${imp ? `of a ${C.x} are` : `of the ${C.x} is`} ${U(M)}. How ${C.h || "much"} is <b>one</b> ${pt}?`, [U(H(one)), Yes(`${M} ÷ ${n}.`)], one.v, [[U(H(rD(m, R1(d)))), `${U(M)} is only ${n} of the parts, not ${d}. Share it between ${n}.`, m.v / d], [U(H(rM(m, R.f))), `That is ${f} of ${M}. But ${M} is ${f} of the ${C.x}.`, m.v * n / d], [U(M), `That is all ${n} of them.`, m.v], [U(H(rAdd(one, R1(1)))), `${n} of those would be more than ${U(M)}.`, one.v + 1]], { ms:1500 }), w:[LINE(`One ${pt}: ${M} ÷ ${n} = ${H(one)}`, { gate:"one" })] });
    add("all", "Now all of it", `${pN(d, d)} make one whole ${C.x}.`, { ask:askV(`So how ${C.h || "much"} is ${C.w}?`, [U(H(v)), Yes(`${d} × ${H(one)}.`)], v.v, [[U(H(rAdd(m, R1(d)))), `Each ${pt} is ${U(H(one))}. There are ${d} of them.`, m.v + d], [U(H(rM(one, R1(n + d)))), `There are ${d} parts in one ${C.x}, not ${n + d}.`, one.v * (n + d)], [U(H(rM(m, R.f))), imp ? `That is more than ${U(M)}, and ${M} is more than one ${C.x}.` : `That is less than ${U(M)}. But ${M} is only part of it.`, m.v * n / d], [U(H(rAdd(v, one))), `Count the parts again: ${d} of them.`, v.v + one.v]], { ms:1500 }), w:[LINE(`${cap(C.w.replace(/^(a|the) /, ""))}: ${H(one)} × ${d} = ${H(v)}`, { gate:"all" })] });
    add("name", "Which calculation is that?", `${f} × ? = ${M}`, { ask:askD(`${imp ? `${f} ${C.xs} are` : `${f} of ${C.w} is`} ${U(M)}. Which calculation finds ${C.w}?`, [[ex(M, "d", f), Yes(`${f} × ${H(v)} = ${M}, so ${M} ÷ ${f} = ${H(v)}.`)], [ex(M, "x", f), imp ? `That makes it bigger. One ${C.x} is less than ${U(M)}.` : `That finds ${f} of ${M}. But ${M} is already ${f} of it.`], [ex(f, "d", M), `That asks how many ${M}s fit in ${f}.`]]), w:[LINE(`${M} ÷ ${f} = ${H(v)}`, { gate:"name", ans:true })] });
    add("rule", n > 1 ? "Two steps in one" : "Turn it over", n > 1 ? `Divide by ${n}, then multiply by ${d}.` : `Multiply by ${d}.`, { ask:askD(n > 1 ? `We did ÷ ${n}, then × ${d}. Which one step is the same?` : `All we did was × ${d}. So ÷ ${f} is the same as…`, n > 1 ? [[`× ${rc}`, Yes(`${rc} is ${d} lots of ${FR(1, n)}. It is ${fi} turned over: its <b>reciprocal</b>.`)], [`× ${fi}`, `That is × ${n}, then ÷ ${d}.`], [`× ${FR(1, n * d)}`, `That divides by ${n} <b>and</b> by ${d}.`]] : [[`× ${d}`, Yes(`${d} ${partN(d, d)} make 1. ${d} is ${fi} turned over: its <b>reciprocal</b>.`)], [`÷ ${d}`, `That makes it smaller. ${cap(C.w)} is more than ${U(M)}.`], [`× ${fi}`, `That makes it smaller. ${cap(C.w)} is more than ${U(M)}.`]]), w:[LINE(`${M} ÷ ${fi} = ${M} × ${n > 1 ? FR(d, n) : d} = ${H(v)}`, { gate:"rule" }), SENT(`To divide by a fraction, multiply by its reciprocal.`, { gate:"rule" })] });
    if(set.tem) add("tem", "A tempting mistake", "Which number is turned over?", { ask:askD(`Someone turns over the wrong one: ${m.d === 1 ? FR(1, m.n) : FR(m.d, m.n)} × ${fi}. How can you tell it is wrong?`, [[`It doesn’t match the picture: ${C.w} is ${U(H(v))}`, Yes("only the number you divide <b>by</b> is turned over.")], ["You can’t tell", "Estimate first."], ["It isn’t wrong", `It gives ${vH(rD(R.f, m))}. Is that enough for ${C.w}?`]]) });
    add("live", "Explore", "Change the fraction and the amount.", liveD());
  }
  function stepsOne(add, q, R, set){
    const { n, d, a } = q, { rc, v } = R, f = FR(n, d), w = Math.floor(d / n), r = d % n, rH = vH(rc), rF = n === 1 ? String(d) : FR(d, n), V = vH(v);
    add("in1", "How many fit in 1?", `1 is ${pN(d, d)}. Each piece is ${pN(n, d)}.`, { ask:askV(`How many pieces of ${f} fit in <b>1</b>?`, [rH, Yes(r ? `${w} whole ${w === 1 ? "one" : "ones"}, and ${r} of the ${n} parts of another.` : `${d} ÷ ${n}.`)], rc.v, [[f, `That is the size of the piece. How many fit?`, n / d], r ? [`${w}${FR(r, d)}`, `${pN(r, d)} ${r === 1 ? "is" : "are"} left, but a piece needs ${n}. That is ${FR(r, n)} of a piece.`, w + r / d] : null, [String(w + 1), r ? "The last one isn’t whole." : "Count them again.", w + 1], [String(n), "Count how many fit along the bar.", n]], { ms:1700 }), w:[LINE(`1 ÷ ${f} = ${d} ÷ ${n} = ${rF}`, { gate:"in1" })] });
    add("rec", "Look at the two fractions", `${f} and ${rF}`, { say:`${rF} pieces of ${f} fit in 1. ${rF} is ${f} <b>turned over</b>: its <b>reciprocal</b>. ${f} × ${rF} = 1.`, w:[SENT(`${f} × ${rF} = 1, so they are reciprocals.`)] });
    add("sc", `How many fit in ${a}?`, `${a} is ${a} times as long as 1.`, { ask:askV(`So how many fit in <b>${a}</b>?`, [`${a} × ${rF}, which is ${V}`, Yes(`${a} times as many as in 1.`)], v.v, [[`${a} × ${f}, which is ${vH(rat(a * n, d))}`, `That is less than ${a}. Each piece is less than 1, so more than ${a} fit.`, a * n / d], [`${a} + ${rF}, which is ${vH(rAdd(R1(a), rc))}`, `${rF} fit in <b>every</b> 1. So multiply.`, a + rc.v], [`${rF}, the same as in 1`, `${a} is longer than 1.`, rc.v]], { ms:1800 }), w:[LINE(`${a} ÷ ${f} = ${a} × ${rF} = ${V}`, { gate:"sc", ans:true })] });
    add("rule", "So that is why", "The number you divide by is the one that is turned over.", { say:`Dividing by ${f} is multiplying by ${rF}, because ${rF} of them fit in <b>every 1</b>.`, w:[SENT("To divide by a fraction, multiply by its reciprocal.")] });
    if(set.tem) add("tem", "A tempting mistake", "Which number is turned over?", { ask:askD(`Someone turns over the wrong one: ${FR(1, a)} × ${f}. How can you tell it is wrong?`, [[`It is less than 1, and more than ${a} pieces fit`, Yes("only the number you divide <b>by</b> is turned over.")], ["You can’t tell", "Estimate first."], ["It isn’t wrong", `It gives ${vH(rat(n, d * a))}. Is that how many fit in ${a}?`]]) });
    add("live", "Explore", "Change the piece and the length.", liveD());
  }

  /* ---------------- tab 5: about how much? ---------------- */
  function stepsProb(add, q, R, set){
    const { C, a, b, op, v, E, vU } = R, full = q.f === "f", W = (r, u) => R.wd(r, u), H = (r, m) => m ? money(r.v) : vH(r, R.dec), A = R.f === "t" ? H(a, C.rU === "$") : H(a, C.tU === "$"), Bm = R.f === "q" && C.rU === "$", B = H(b, Bm), X = ex(A, op, B), lt = b.v < 1;
    const why = { t:`${R.qW} is ${lt ? "less" : "more"} than ${C.o}, so it is ${lt ? "less" : "more"} than ${R.rW}.`, q:C.rU === "$" ? `${R.tW} is ${R.q.v < 1 ? "less" : "more"} than ${R.rW}, so it is ${R.q.v < 1 ? "less" : "more"} than ${C.o}.` : `${R.rW} is ${lt ? "less" : "more"} than 1, so ${lt ? "more" : "fewer"} than ${vH(R.t, R.dec)} fit.`, r:`${R.qW} is ${R.q.v < 1 ? "less" : "more"} than ${C.o}, so for ${C.o} it is ${R.q.v < 1 ? "more" : "less"} than ${R.tW}.` }[R.f];
    const Q = R.f === "t" ? [[X, Yes(`it is ${b.v < 1 ? `${B} of ${A}` : `${B} lots of ${A}`}.`)], [ex(A, "d", B), lt ? `That would make it more than ${A}.` : `That would make it less than ${A}.`], Math.abs(a.v + b.v - v.v) > 1e-9 ? [`${A} + ${B}`, "Those are different things, so they can’t be added."] : [ex(B, "d", A), "That is upside down, and it isn’t a total."]]
      : R.f === "q" ? [[X, Yes(`how many times does ${R.rW} go into ${R.tW}?`)], [ex(B, "d", A), `That asks how many times ${R.tW} goes into ${R.rW}.`], [ex(A, "x", B), `Multiplying finds a total. ${R.tW} is the total already.`]]
      : [[X, Yes(`${B} × ? = ${A}.`)], [ex(A, "x", B), `Multiplying finds a total. ${R.tW} is the total already.`], [ex(B, "d", A), "That is upside down. Try it with easier numbers."]];
    add("op", "Which calculation?", "Try it with easy numbers first if you’re not sure.", { ask:askD(`<span class="prbS">${R.txt}</span> Which calculation?`, Q), w:[SENT(R.txt), LINE(X, { gate:"op" })] });
    const uE = r => W(r, vU), e = E.e, alt = op === "x" ? rD(a, b) : rM(a, b), out = x => Math.abs(Math.log(x / v.v)) > Math.log(1.7) && Math.abs(Math.log(x / e.v)) > Math.log(1.7), tidy = x => { const r = near(x); return rat(Math.round(r.v * 100), 100); }, wr = [tidy(alt.v), rM(e, R1(10)), tidy(e.v / 10), rM(e, R1(4))].reduce((L, x) => { if(out(x.v) && L.every(y => Math.abs(Math.log(x.v / y.v)) > Math.log(1.7))) L.push(x); return L; }, []), exE = `${H(E.a, R.f === "t" ? C.rU === "$" : C.tU === "$")} ${XD[op]} ${H(E.b, Bm)} = ${H(e, R.money)}`;
    const dirT = E.a.v === a.v && Math.abs(E.b.v - b.v) > 1e-9 ? ` ${B} is ${b.v < E.b.v ? "less" : "more"} than ${H(E.b, Bm)}, so it is really a bit ${(op === "x") === (b.v < E.b.v) ? "less" : "more"}.` : "";
    add("est", "About how much?", "Use numbers that are close and easy.", { ask:askV("About how much will it be?", [`About ${uE(e)}`, Yes(`${exE}.${dirT}`)], e.v, wr.map(x => [`About ${uE(x)}`, (x.v > (R.f === "t" ? R.r.v : R.f === "r" ? R.t.v : C.rU === "$" ? 1 : R.t.v)) !== (v.v > (R.f === "t" ? R.r.v : R.f === "r" ? R.t.v : C.rU === "$" ? 1 : R.t.v)) ? why : `Try easy numbers: ${exE}.`, x.v])), w:[SENT(`About ${uE(e)}`, { gate:"est" })] });
    const cv = [[rM(v, R1(10)), "That is ten times too big. Compare it with the estimate."], [rD(v, R1(10)), "That is ten times too small. Compare it with the estimate."], [alt, `That is ${ex(A, op === "x" ? "d" : "x", B)}.`], [op === "x" ? rAdd(a, b) : rD(b, a), op === "x" ? "That is adding." : `That is ${ex(B, "d", A)}.`]];
    const cH = r => R.money ? money(Math.round(r.v * 100) / 100) : R.dec ? shortD(r) : vH(r); add("calc", "Work it out", "By hand, or with the calculator (C).", { ask:askV(`What is ${X}?`, [cH(v), Yes(op === "d" && !(R.dec && decOf(v).rep) ? `check it: ${ex(cH(v), "x", B)} = ${A}.` : "close to the estimate.")], v.v, (R.dec ? cv : [cv[2], cv[3], [rAdd(v, R1(1)), `Check it with the estimate.`]]).map(([r, w]) => [cH(r), w, r.v])), w:[LINE(`${X} = ${cH(v)}`, { gate:"calc", ans:!full })] });
    if(full) add("int", "What does it mean?", `You can’t count part of one.`, { ask:askV(`So how many full ${C.wh}?`, [String(R.full), Yes(`${R.full} full ones, with some left over.`)], R.full, [[String(R.full + 1), `There isn’t enough for ${R.full + 1}.`, R.full + 1], [cH(v), "Only full ones count.", v.v], [String(R.full - 1), "There is enough for one more.", R.full - 1]]), w:[SENT(`${R.full} full ${C.wh}.`, { gate:"int", ans:true })] });
    const ansW = full ? `${R.full} full ${C.wh}` : W(v, vU); add("comp", "Does it make sense?", why, { say:`Estimate: about ${uE(e)}. Answer: <b>${ansW}</b>. ${full ? "Close, and it had to be a whole number." : "They are close, so trust it."}`, w:full ? [] : [SENT(`Answer: ${ansW}`)] });
    add("live", "Explore", "Estimate as many as you can.", liveD());
  }
  /* a decimal cut off at a sensible place */
  const shortD = r => { const D = decOf(r); return D.rep || D.s.length > 4 ? `${D.w}.${(D.s + D.rep.repeat(6)).slice(0, 3)}…` : decT(r); };
  const saysT = () => S.q.sl === 1 ? shortD(S.R.v) : dT(S.R.sh.v);   // what the calculator shows
  function stepsTrust(add, q, R, set){
    const { E, v, sh } = R, X = ex(q.a, q.op, q.b), sT = saysT(), big = q.sl > 1, e = E.e, eT = shortD(e), exE = `${dT(E.a.v)} ${XD[q.op]} ${dT(E.b.v)} = ${eT}`, bx = R.bx;
    add("est", "Estimate first", "Use numbers that are close and easy.", { ask:askV(`About how much is ${X}?`, [`About ${eT}`, Yes(`${exE}.`)], e.v, [[`About ${shortD(rM(e, R1(10)))}`, `Try easy numbers: ${exE}.`, e.v * 10], [`About ${shortD(rD(e, R1(10)))}`, `Try easy numbers: ${exE}.`, e.v / 10]]), w:[SENT(`About ${eT}`, { gate:"est" })] });
    const J = [["Yes, it is close to the estimate", "e"], ["No, it is about 10 times too big", "b"], ["No, it is about 10 times too small", "s"]], ok = q.sl === 1 ? 0 : big ? 1 : 2, rs = [`${sT} isn’t close to ${eT}.`, q.sl === 1 ? `${sT} is close to ${eT}.` : `${sT} is less than ${eT}.`, q.sl === 1 ? `${sT} is close to ${eT}.` : `${sT} is more than ${eT}.`];
    add("judge", "Would you trust it?", `The calculator says ${sT}.`, { ask:askD(`The calculator says ${sT}. Would you trust it?`, [ok, 0, 1, 2].filter((x, i, A) => A.indexOf(x) === i).map(i => [J[i][0], i === ok ? Yes(`the estimate is ${eT}.`) : rs[i]])) });
    if(q.sl !== 1){ const w1 = bx(R.sl), w2 = bx(1 / R.sl); add("fix", "What went wrong?", "One of the numbers was typed wrongly.", { ask:askD(`What was probably pressed?`, [[ex(q.a, q.op, w1), Yes(`that is ${sT}. The decimal point was in the wrong place.`)], [ex(q.a, q.op, w2), `That is ${dT(v.v / q.sl)}.`], [X, `That is ${shortD(v)}, and it is close to the estimate.`]]) }); }
    add("res", "The right answer", "The calculator only knows what you press.", { say:`${X} = <b>${shortD(v)}</b>, close to the estimate of ${eT}.`, w:[LINE(`${X} = ${shortD(v)}`, { ans:true })] });
    add("live", "Explore", "Estimate as many as you can.", liveD());
  }

  /* =====================================================================
     THE PICTURES
     ===================================================================== */
  function sceneRaw(k){ const q = S.q, sp = [], b = roomK(k); ({ mul:pMul, div:pDiv, sort:pSort, neg:pNeg, rect:pRect, fit:pFit, tank:pTank, one:pOne, prob:pProb, trust:pTrust })[q.kind](sp, k, b); return sp; }
  const rectS = (sp, key, x, y, w, h, f, c, o) => { o = o || {}; if(w > .3) sp.push(rawS(key, `<rect x="${f1(x)}" y="${f1(y)}" width="${f1(w)}" height="${f1(h)}" rx="${f1(o.r == null ? Math.min(5, h * .2, w * .3) : o.r)}" fill="${f}" stroke="${c}" stroke-width="${o.sw || 2}"${o.dash ? ` stroke-dasharray="${o.dash}"` : ""}/>`, { z:o.z == null ? 1 : o.z, o:o.o == null ? 1 : o.o })); };
  const colOf = (v, s) => v > s + 1e-9 ? ["#dcfce7", COL.ans] : v < s - 1e-9 ? ["#fce7f3", COL.unk] : ["#e2e8f0", COL.line];

  /* ---------------- tab 1 ---------------- */
  /* the line of what you multiply or divide by: 1 in the middle of everything */
  function kLine(sp, F, op, o){
    const u = G.u, X1 = F.X(1), up = op === "d", h = u * (o.tall ? 2.2 : 1.5), O_ = (o.o == null ? 1 : o.o), bO = o.band == null ? 1 : o.band, lab = o.s, band = (key, x0, x1, big, w) => { rectS(sp, key, x0, F.y - h, x1 - x0, h, big ? "#dcfce7" : "#fce7f3", "none", { z:0, o:O_ * bO, r:4, sw:.01 }); capS(sp, key + "t", (x0 + x1) / 2, F.y - h * (o.tall ? .56 : .34), w, { c:big ? COL.ans : COL.unk, fs:u * .86, o:O_ * bO * (x1 - x0 > txW(w, u * .86, "ui") + 6 ? 1 : 0) }); };
    band("kl" + op, F.X(0), X1, up, up ? `more than ${lab}` : `less than ${lab}`); band("kh" + op, X1, F.x1, !up, up ? `less than ${lab}` : `more than ${lab}`);
    nlS(sp, "kn" + op, F, { big:o.big || [0, 1, 2], small:.1, o:O_ }); sp.push(lnS("k1" + op, [X1, F.y - h - u * .2], [X1, F.y + u * .5], COL.ink, { sw:3.2, o:O_ })); capS(sp, "kw" + op, F.x0 - u * .5, F.y - h - u * .45, o.w || (up ? "divide by" : "multiply by"), { a:"start", c:COL.line, fs:u * .92, o:O_ });
  }
  const kF = (b, y, hi) => nlF(b.x + G.u * 1.2, b.x + b.w - G.u * 1.5, y, 0, hi || 2.2);
  function rows5(sp, b, s, f, t, o){   // five rows, one after the other
    const u = G.u, n = 5, top = b.y + u * 1.9, rh = Math.min(u * 3.1, (b.h - u * 2.4) / n), h = rh * .62, lw = u * 4, x0 = b.x + lw, sc = o.sc; for(let i = 0; i < n; i++){ const a = clamp(t * n - i, 0, 1); f(i, top + i * rh, h, x0, sc, a); }
    if(o.at) sp.push(lnS("base", [x0 + s * sc, top - u * .7], [x0 + s * sc, top + n * rh - rh * .3], COL.line, { sw:2.2, dash:"6 5", z:2 })); capS(sp, "baset", x0 + s * sc, top - u * .95, String(s), { c:COL.line });
  }
  function pMul(sp, k, b){
    const q = S.q, R = S.R, u = G.u, L = liveAt(k), s = q.s; if(L) return pLiveB(sp, b, L);
    if(isS(k, "run")){ const t = rv(k, "run"), sc = (b.w - u * 9) / (s * 2); rows5(sp, b, s, (i, y, h, x0, sc_, a) => { const m = q2(MUL5[i]), v = rM(R.s, m), [f, c] = colOf(v.v, s); sumS(sp, "rl" + i, b.x + u * 1.9, y + h / 2, [["t", "×", COL.muted], ["x", N_(MUL5[i]), COL.ink]], u * 1.15, 9); if(a > 0) rectS(sp, "rb" + i, x0, y, v.v * sc_ * a, h, f, c); if(a > .5) nmS(sp, "rv" + i, x0 + v.v * sc_ + u * 1.6, y + h / 2, xOf(v), { fs:u * 1.2, c, o:seg(a, .5, 1) }); }, t, { sc, at:1 }); return; }
    const rule = isS(k, "rule") ? pg(k, "rule", .1, .9) : 0; if(rule > 0 || isS(k, "rule")){ rule2(sp, b, String(s), []); return; }
    const kk = R.k.v, sc = (b.w - u * 5) / (s * Math.max(1.3, kk * 1.08)), h = Math.min(u * 3.4, b.h * .17), x0 = b.x + u * .8, y1 = b.y + Math.max(u * 2.2, b.h * .16), y2 = y1 + h + u * 3.6, t = pg(k, "see", .1, .95), m = lerp(1, kk, ease(t)), done = t >= 1, [f, c] = done ? colOf(R.v.v, s) : ["#fed7aa", COL.step];
    capS(sp, "n1", x0, y1 - u * .6, String(s), { a:"start", c:COL.start, fs:u * 1.15 }); rectS(sp, "b1", x0, y1, s * sc, h, F_A, COL.start);
    capS(sp, "n2", x0, y2 - u * 1.05, `${s} × `, { a:"start", c:COL.step, fs:u * 1.15 }); const w = txW(`${s} × `, u * 1.15, "ui") + u * .3; nmS(sp, "n2k", x0 + w + nmW(R.K, u * 1.15) / 2, y2 - u * 1.45, R.K, { fs:u * 1.15, c:COL.step });
    if(t > 0) rectS(sp, "b2", x0, y2, s * sc * m, h, f, c); else { rectS(sp, "b2", x0, y2, s * sc, h, "#fff", COL.unk, { dash:"7 5" }); capS(sp, "q2", x0 + s * sc / 2, y2 + h / 2 + u * .75, "?", { fs:u * 2, c:COL.unk }); }
    sp.push(lnS("base", [x0 + s * sc, y1 - u * .5], [x0 + s * sc, y2 + h + u * .6], COL.line, { sw:2.2, dash:"6 5", z:2 }));
    if(done && !G.card) nmS(sp, "v2", x0 + Math.max(s * sc * m, 0) / 2, y2 + h / 2, xOf(R.v, R.dec), { fs:u * 1.6, c });
  }
  /* a length cut into pieces of k: every piece is drawn, and the one that isn't whole is dashed */
  function cutS(sp, key, x, y, len, sc, h, kk, a, o){ const n = Math.floor(len / kk + 1e-9), left = r6(len - n * kk), px = kk * sc, show = Math.ceil((n + (left ? 1 : 0)) * a - 1e-9); let s = ""; for(let i = 0; i < Math.min(n, show); i++) s += `<rect x="${f1(x + i * px + .6)}" y="${f1(y)}" width="${f1(Math.max(.4, px - 1.2))}" height="${f1(h)}" rx="${f1(Math.min(4, px * .25))}" fill="${i % 2 ? "#5eead4" : "#99f6e4"}" stroke="${COL.tealD}" stroke-width="${px < 7 ? .7 : 1.4}"/>`; if(left && show > n) s += `<rect x="${f1(x + n * px + .6)}" y="${f1(y)}" width="${f1(Math.max(.4, left * sc - 1.2))}" height="${f1(h)}" fill="#fee2e2" stroke="${COL.red}" stroke-width="1.4" stroke-dasharray="4 3"/>`; sp.push(rawS(key, s, Object.assign({ z:1 }, o || {}))); return { n, left }; }
  function pDiv(sp, k, b){
    const q = S.q, R = S.R, u = G.u, L = liveAt(k), s = q.s; if(L) return pLiveB(sp, b, L);
    if(isS(k, "run") || isS(k, "half")){ const t = isS(k, "half") ? 1 : rv(k, "run"), sc = (b.w - u * 9) / s, hi = isS(k, "half"); rows5(sp, b, s, (i, y, h, x0, sc_, a) => { const m = q2(DIV5[i]), v = rD(R.s, m), c = colOf(v.v, s)[1], o = hi && i !== 1 && i !== 3 ? .25 : 1; sumS(sp, "rl" + i, b.x + u * 1.9, y + h / 2, [["t", "÷", COL.muted], ["x", N_(DIV5[i]), COL.ink]], u * 1.15, 9); if(a > 0) cutS(sp, "rb" + i, x0, y, s, sc_, h, m.v, a, { o }); else rectS(sp, "rb0" + i, x0, y, s * sc_, h, "#f8fafc", COL.faint); if(a > .5) nmS(sp, "rv" + i, x0 + s * sc_ + u * 2, y + h / 2, xOf(v), { fs:u * 1.2, c, o:seg(a, .5, 1) * o }); }, t, { sc }); return; }
    if(isS(k, "rule")){ rule2(sp, b, String(s), []); return; }
    const kk = R.k.v, sc = (b.w - u * 1.8) / s, h = Math.min(u * 3.4, b.h * .17), x0 = b.x + u * .8, y1 = b.y + Math.max(u * 2.2, b.h * .16), y2 = y1 + h + u * 3.6, t = pg(k, "see", .1, .95);
    capS(sp, "n1", x0, y1 - u * .6, String(s), { a:"start", c:COL.start, fs:u * 1.15 }); barP(sp, "b1", { x:x0, y:y1, w:sc, h }, { n:s, d:1, W:s });
    capS(sp, "n2", x0, y2 - u * 1.05, "Pieces of", { a:"start", c:COL.tealD, fs:u * 1.05 }); const w = txW("Pieces of", u * 1.05, "ui") + u * .4; nmS(sp, "n2k", x0 + w + nmW(R.K, u * 1.15) / 2, y2 - u * 1.45, R.K, { fs:u * 1.15, c:COL.tealD });
    if(t > 0) cutS(sp, "b2", x0, y2, s, sc, h, kk, t); else { cutS(sp, "b2", x0, y2, kk, sc, h, kk, 1); capS(sp, "q2", x0 + s * sc / 2, y2 + h / 2 + u * .75, "?", { fs:u * 2, c:COL.unk }); }
    if(t > 0 && !G.card){ const n = Math.floor(s / kk * t + 1e-9); if(t >= 1 && R.v.d > 1) sumS(sp, "cntf", x0 + s * sc / 2, y2 + h + u * 2.2, [["x", xOf(R.v, R.dec), COL.tealD], ["t", "pieces", COL.tealD]], u * 1.4, 9); else sp.push(txS("cnt", x0 + s * sc / 2, y2 + h + u * 2, t >= 1 ? `${decT(R.v)} pieces` : `${n}`, { fs:u * 1.5, c:COL.tealD, fix:true, own:true, cls:"ui", cnt:true })); }
  }
  /* × and ÷, side by side. M = [[op, k as written, colour, how much of it is there], …] */
  function rule2(sp, b, s, M, band){
    const u = G.u, gap = Math.min(u * 7.4, b.h * .4), y1 = b.y + b.h * .36, F1 = kF(b, y1), F2 = kF(b, y1 + gap); kLine(sp, F1, "x", { s, band }); kLine(sp, F2, "d", { s, band });
    const at = M.map(z => (z[0] === "x" ? F1 : F2).X(Math.min(q2(z[1]).v, 2.12))), tx = at.slice(), wd = M.map(z => nmW(N_(z[1]), u * 1.1));   // two labels too close together move apart
    M.forEach((z, i) => M.forEach((y, j) => { if(i !== j && z[0] === y[0] && at[i] < at[j]){ const over = (wd[i] + wd[j]) / 2 + u * .5 - (at[j] - at[i]); if(over > 0){ tx[i] -= over / 2; tx[j] += over / 2; } } }));
    M.forEach(([op, z, c, o], i) => { const F = op === "x" ? F1 : F2, x = at[i]; if(o > .01){ sp.push(rawS("mk" + i, `<circle cx="${f1(x)}" cy="${f1(F.y)}" r="${f1(u * .42)}" fill="${c}" stroke="#fff" stroke-width="2"/>`, { z:3, o })); nmS(sp, "mt" + i, tx[i], F.y + u * (N_(z).k === "d" ? 3.1 : 3.5), N_(z), { fs:u * 1.1, c, o }); } });
  }
  function pSort(sp, k, b){
    const q = S.q, R = S.R, L = liveAt(k); if(L) return pLiveB(sp, b, L); const s = noDot(nmT(R.S)), M = [], put = (Z, id) => Z.forEach((z, i) => M.push([z[0], z[1], i ? COL.soft : COL.ans, isS(k, id) ? rv(k, id) : 0]));
    if(isS(k, "a")) put(q.A, "a"); if(isS(k, "b")) put(q.B, "b"); rule2(sp, b, s, M, G.card || k < IDX.a ? 0 : k > IDX.a ? 1 : rv(k, "a"));
  }
  /* below zero: how far, and which way */
  function negAx(b, m, y){ return nlF(b.x + G.u * 1.4, b.x + b.w - G.u * 1.4, y, -m, m); }
  function arrow0(sp, key, F, v, y, c, t){ if(Math.abs(v) * t * (F.x1 - F.x0) / (F.b - F.a) > 2) sp.push(linS(key, [F.X(0), y], [F.X(v * t), y], c, { sw:4.4, h0:false })); }
  function pNeg(sp, k, b){
    const q = S.q, R = S.R, u = G.u, L = liveAt(k); if(L) return pLiveB(sp, b, L); const s = q.s, dv = isS(k, "d") || isS(k, "size"), m = (dv ? Math.max(s, R.c.v) : s) * 1.12, F = negAx(b, m, b.y + b.h * .56), st = nice5(m), mu = R.p.v, t = G.card ? 0 : k < IDX.x ? 0 : k > IDX.x ? 1 : rv(k, "x"), t2 = isS(k, "d") ? rv(k, "d") : k > IDX.d ? 1 : 0;
    const big = []; for(let i = Math.ceil(-m / st); i * st <= m; i++) big.push(r6(i * st)); nlS(sp, "ln", F, { big, small:0 }); sp.push(lnS("z", [F.X(0), F.y - u], [F.X(0), F.y + u], COL.ink, { sw:3.4 }));
    arrow0(sp, "a1", F, s, F.y - u * 1.5, COL.start, 1); capS(sp, "a1t", Math.max(F.X(s / 2), F.X(0) + txW(String(s), u * 1.25, "ui") / 2 + u * .4), F.y - u * 2, String(s), { c:COL.start, fs:u * 1.25 });
    const kT = (key, v, tt, y, val, c) => { if(tt <= 0) return; arrow0(sp, key, F, v, y, c, tt); if(tt > .6) nmS(sp, key + "v", clamp(Math.min(F.X(v), F.X(0) - nmW(xOf(rat(-val.n, val.d), R.dec), u * 1.3) / 2 - u * .4), F.x0 + u, F.x1 - u), y - u * 1.3, xOf(rat(-val.n, val.d), R.dec), { fs:u * 1.3, c, o:seg(tt, .6, 1) }); };
    if(isS(k, "x") || dv && isS(k, "size")) kT("a2", -mu, isS(k, "size") ? 1 : t, F.y - u * 1.5, R.p, COL.step); if(dv) kT("a3", -R.c.v, t2, F.y - u * (isS(k, "size") ? 4.2 : 1.5), R.c, COL.times);
  }
  const nice5 = m => { for(const s of [1, 2, 5, 10, 20, 50, 100, 200]) if(m / s <= 6) return s; return 500; };
  /* Explore, for all of tab 1 */
  function pLiveB(sp, b, L){
    const q = S.q, u = G.u, s0 = S.R.s.v, s = noDot(nmT(S.R.S)), k = L.k, neg = q.kind === "neg", yk = b.y + b.h - u * 2.6; G.kF = null;
    if(neg){ const F = nlF(b.x + u * 1.2, b.x + b.w - u * 1.2, yk, -2, 2), v = L.op === "x" ? s0 * k : s0 / k, m = Math.max(s0, Math.min(Math.abs(v), s0 * 10)) * 1.12, A = negAx(b, m, b.y + (b.h - u * 5) * .62), st = nice5(m), big = []; for(let i = Math.ceil(-m / st); i * st <= m; i++) big.push(r6(i * st)); nlS(sp, "ln", A, { big, small:0 }); sp.push(lnS("z", [A.X(0), A.y - u], [A.X(0), A.y + u], COL.ink, { sw:3.4 })); arrow0(sp, "a1", A, s0, A.y - u * 1.3, COL.start, 1); arrow0(sp, "a2", A, clamp(v, -m, m), A.y - u * 3.1, L.op === "x" ? COL.step : COL.times, 1); capS(sp, "a1t", A.X(s0 / 2), A.y - u * 1.75, s, { c:COL.start }); capS(sp, "a2t", clamp(A.X(clamp(v, -m, m) / 2), A.x0 + u * 2, A.x1 - u * 2), A.y - u * 3.6, vs(v, 3), { c:L.op === "x" ? COL.step : COL.times, fs:u * 1.1 }); nlS(sp, "kn", F, { big:[-2, -1, 0, 1, 2], small:.1 }); capS(sp, "kw", F.x0, F.y - u * 1.1, L.op === "x" ? "multiply by" : "divide by", { a:"start", c:COL.line }); sp.push(hdlS("kh", [F.X(k), F.y], COL.live, u * .55)); G.kF = F; return; }
    const F = kF(b, yk, 2.5), x0 = b.x + u * .8, v = L.op === "x" ? s0 * k : s0 / k, room = yk - u * 5.2 - b.y, h = Math.min(u * 3, room * .27), y1 = b.y + u * 1.8, y2 = y1 + h + Math.min(u * 2.4, room * .2), sc = (b.w - u * 1.8) / (s0 * (L.op === "x" ? 2.5 : 1)); kLine(sp, F, L.op, { s, big:[0, 1, 2], tall:true }); sp.push(hdlS("kh", [F.X(k), F.y], COL.live, u * .55)); G.kF = F;
    capS(sp, "n1", x0, y1 - u * .5, s, { a:"start", c:COL.start }); rectS(sp, "b1", x0, y1, s0 * sc, h, F_A, COL.start);
    if(L.op === "x"){ const [f, c] = colOf(v, s0); rectS(sp, "b2", x0, y2, v * sc, h, f, c); capS(sp, "n2", x0, y2 - u * .5, `${s} × ${vs(k)} = ${vs(v, 4)}`, { a:"start", c }); sp.push(lnS("base", [x0 + s0 * sc, y1 - u * .3], [x0 + s0 * sc, y2 + h + u * .4], COL.line, { sw:2, dash:"6 5", z:2 })); }
    else { if(s0 >= 1 && s0 / k <= 130) cutS(sp, "b2", x0, y2, s0, sc, h, k, 1); else rectS(sp, "b2", x0, y2, s0 * sc, h, "#99f6e4", COL.tealD); capS(sp, "n2", x0, y2 - u * .5, `${s} ÷ ${vs(k)} ${isInt(r6(v * 1000)) ? "=" : "≈"} ${vs(v, 3)}`, { a:"start", c:colOf(v, s0)[1] }); }
  }

  /* ---------------- tab 2 ---------------- */
  const PF = [["#bfdbfe", COL.start], ["#fed7aa", COL.step], ["#99f6e4", COL.tealD], ["#ddd6fe", COL.times]];
  /* the rectangle, and how it sits in whole squares. H down and W across are how many whole squares there is room for */
  function rectF(b, H, W, o){ const u = G.u, l = u * 3.4, t = u * 3, bot = u * (o && o.bot || 1), s = Math.min((b.w - l - u) / W, (b.h - t - bot) / H); return { x:b.x + l + Math.max(0, (b.w - l - u - W * s) * .4), y:b.y + t + Math.max(0, (b.h - t - bot - H * s) * .3), s }; }
  function gridS(sp, key, F, a, b_, da, db, t, o){ const px = F.s / db, py = F.s / da; if(t <= .01 || Math.min(px, py) < 3) return; let s = ""; const w = b_ * F.s, h = a * F.s; for(let i = 1; i * py < h - .5; i++) s += `<line x1="${f1(F.x)}" y1="${f1(F.y + i * py)}" x2="${f1(F.x + w * t)}" y2="${f1(F.y + i * py)}"/>`; for(let j = 1; j * px < w - .5; j++) s += `<line x1="${f1(F.x + j * px)}" y1="${f1(F.y)}" x2="${f1(F.x + j * px)}" y2="${f1(F.y + h * t)}"/>`; sp.push(rawS(key, `<g stroke="${(o && o.c) || COL.line}" stroke-width="${Math.min(px, py) < 8 ? .7 : 1.1}" opacity=".6">${s}</g>`, { z:2, o:o && o.o != null ? o.o : 1 })); }
  function sideL(sp, F, PB_, PA_, dec, o){   // the sides, along the top and down the left
    const u = G.u; o = o || {}; let x = F.x; PB_.forEach((p, j) => { const w = p.r.v * F.s; nmS(sp, "sb" + j, x + w / 2, F.y - u * 1.6, xOf(p.r, dec && p.r.d > 1), { fs:Math.min(u * 1.2, Math.max(u * .85, w * .9)), c:COL.ink, o:o.o }); if(PB_.length > 1 || o.br) sp.push(rawS("sbb" + j, `<path d="M${f1(x + 2)} ${f1(F.y - u * .35)}H${f1(x + w - 2)}" stroke="${COL.soft}" stroke-width="2"/>`, { z:1 })); x += w; });
    let y = F.y; PA_.forEach((p, i) => { const h = p.r.v * F.s; nmS(sp, "sa" + i, F.x - u * 1.7, y + h / 2, xOf(p.r, dec && p.r.d > 1), { fs:Math.min(u * 1.2, Math.max(u * .85, h * .7)), c:COL.ink, o:o.o }); if(PA_.length > 1 || o.br) sp.push(rawS("sab" + i, `<path d="M${f1(F.x - u * .35)} ${f1(y + 2)}V${f1(y + h - 2)}" stroke="${COL.soft}" stroke-width="2"/>`, { z:1 })); y += h; });
  }
  function wholesS(sp, F, H, W, o){ let s = ""; for(let i = 0; i < H; i++) for(let j = 0; j < W; j++) s += `<rect x="${f1(F.x + j * F.s)}" y="${f1(F.y + i * F.s)}" width="${f1(F.s)}" height="${f1(F.s)}"/>`; sp.push(rawS("wq", `<g fill="none" stroke="${COL.soft}" stroke-width="1.8" stroke-dasharray="6 5">${s}</g>`, { z:0, o:o == null ? 1 : o })); }
  function pRect(sp, k, b){
    const q = S.q, R = S.R, u = G.u, L = liveAt(k); if(L) return pRectL(sp, b, L);
    const { np, da, db, na, nb, dec, P } = R, a = R.A.q.v, bb = R.B.q.v, H = Math.ceil(a - 1e-9), W = Math.ceil(bb - 1e-9), F = rectF(b, H, W), tm = isS(k, "tem");
    if(np === 1){
      const row = da === 1, tw = G.card ? 0 : rv(k, "whole"), tc = G.card ? 0 : rv(k, "count"); wholesS(sp, F, H, W);
      rectS(sp, "ar", F.x, F.y, bb * F.s, a * F.s, F_A, COL.start, { r:2, sw:2.6 }); sideL(sp, F, [{ r:R.B.q }], [{ r:R.A.q }], dec, { br:true });
      if(row) for(let i = 0; i < H; i++) gridS(sp, "g" + i, { x:F.x, y:F.y + i * F.s, s:F.s }, 1, 1, 1, db, i ? tc > 0 ? 1 : tw : tw); else gridS(sp, "g", F, 1, 1, da, db, tw);
      if(tc > 0 && !(dec && da === 10 && F.s / 10 < 3)){ gridS(sp, "gc", F, a, bb, da, db, 1, { c:COL.start, o:tc }); }
      return;
    }
    const pc = G.card ? 0 : k < IDX.pcs ? 0 : k > IDX.pcs ? 1 : 1, tp = isS(k, "pcs") ? rv(k, "pcs") : k > IDX.pcs ? 1 : 0, gap = pc * u * .16 * (isS(k, "imp") ? 0 : 1), imp = isS(k, "imp") ? pg(k, "imp", .1, .9) : 0, est = isS(k, "est") && a > 1 ? rv(k, "est") : 0; wholesS(sp, F, H, W, 1);
    if(est > 0){ sp.push(rawS("lo", `<rect x="${f1(F.x)}" y="${f1(F.y)}" width="${f1(Math.floor(bb) * F.s)}" height="${f1(Math.floor(a) * F.s)}" fill="none" stroke="${COL.ans}" stroke-width="4"/><rect x="${f1(F.x)}" y="${f1(F.y)}" width="${f1(W * F.s)}" height="${f1(H * F.s)}" fill="none" stroke="${COL.unk}" stroke-width="4"/>`, { z:3, o:est })); }
    sideL(sp, F, pc ? R.PB : [{ r:R.B.q }], pc ? R.PA : [{ r:R.A.q }], dec, { br:true });
    if(!pc){ rectS(sp, "ar", F.x, F.y, bb * F.s, a * F.s, F_A, COL.start, { r:2, sw:2.6 }); return; }
    const xs = [0].concat(R.PB.map(p => p.r.v)), ys = [0].concat(R.PA.map(p => p.r.v)); P.forEach((p, i) => { const x = F.x + (p.j ? xs[1] : 0) * F.s, y = F.y + (p.i ? ys[1] : 0) * F.s, w = p.b.v * F.s, h = p.a.v * F.s, c = PF[np === 4 ? i : i ? 3 : 0], last = i === P.length - 1, o = tm && (i === 1 || i === 2) ? .35 : 1; rectS(sp, "p" + i, x + (p.j ? gap : 0), y + (p.i ? gap : 0), w - (p.j ? gap : 0), h - (p.i ? gap : 0), c[0], c[1], { r:2, sw:2.4, o, dash:tm && (i === 1 || i === 2) ? "6 5" : "" });
      if(imp) return; const fs = Math.min(u * 1.5, w * .5, h * .55), xm = x + w / 2, ym = y + h / 2; if(fs > 7 || !last) if(last && tp < 1) capS(sp, "pq", xm, ym + fs * .36, "?", { fs:Math.max(fs * 1.2, u * .9), c:COL.unk, o:1 - tp }); if(!last || tp > 0){ const X = xOf(p.v, dec), big = nmW(X, Math.max(fs, 7)) < w * .95 && fs > u * .66; if(big) nmS(sp, "pv" + i, xm, ym, X, { fs, c:c[1], o:(last ? tp : 1) * o }); else if(p.i && !p.j) nmS(sp, "pv" + i, xm, y + h + u * (X.k === "d" ? 1.1 : 1.6), X, { fs:u * .95, c:c[1], o }); else { const lx = x + w + u * 1.2, fu = u * .95; sp.push(lnS("pl" + i, [x + w * .8, ym], [F.x + bb * F.s + u * .6, ym], c[1], { sw:1.4, o:last ? tp : 1 })); nmS(sp, "pv" + i, Math.min(F.x + bb * F.s + u * .8 + nmW(X, fu) / 2, b.x + b.w - nmW(X, fu) / 2), ym, X, { fs:fu, c:c[1], o:last ? tp : 1 }); } } });
    if(imp) gridS(sp, "gi", F, a, bb, da, db, imp);
  }
  /* how many whole squares there is room for in Explore */
  function rcLim(){ const c = r => Math.ceil(r.q.v - 1e-9), a = c(S.R.A), b = c(S.R.B); return { H:Math.max(a, Math.min(3, a + 1)), W:Math.max(b, Math.min(4, b + 1)) }; }
  function pRectL(sp, b, L){
    const R = S.R, u = G.u, { H:RH, W:RW } = rcLim(), F = rectF(b, RH, RW, { bot:1.4 }), a = L.a / L.da, bb = L.b / L.db, wa = Math.floor(a + 1e-9), wb = Math.floor(bb + 1e-9); wholesS(sp, F, RH, RW);
    const ca = [wa, a - wa], cb = [wb, bb - wb]; let i = 0; [0, 1].forEach(r => [0, 1].forEach(c => { const h = ca[r], w = cb[c]; if(h > 1e-9 && w > 1e-9){ const z = PF[r * 2 + c]; rectS(sp, "p" + i, F.x + (c ? wb : 0) * F.s, F.y + (r ? wa : 0) * F.s, w * F.s, h * F.s, z[0], z[1], { r:2 }); const fs = Math.min(u * 1.3, w * F.s * .4, h * F.s * .5), X = xOf(rat(Math.round(h * L.da) * Math.round(w * L.db), L.da * L.db), R.dec); if(fs > 8 && nmW(X, fs) < w * F.s * .95) nmS(sp, "pv" + i, F.x + ((c ? wb : 0) + w / 2) * F.s, F.y + ((r ? wa : 0) + h / 2) * F.s, X, { fs, c:z[1] }); } i++; }));
    gridS(sp, "gl", F, a, bb, L.da, L.db, 1, { o:.55 });
    nmS(sp, "sb", F.x + bb * F.s / 2, F.y - u * 1.6, xOf(rat(L.b, L.db), R.dec), { fs:u * 1.2 }); nmS(sp, "sa", F.x - u * 1.7, F.y + a * F.s / 2, xOf(rat(L.a, L.da), R.dec), { fs:u * 1.2 }); sp.push(hdlS("cr", [F.x + bb * F.s, F.y + a * F.s], COL.live, u * .55)); G.rF = F;
  }

  /* ---------------- tab 3 ---------------- */
  /* N small parts in the length, M in each piece, L of them make 1 */
  function fitS(sp, b, Z, o){
    const u = G.u, tg = o.tag || "", { N, M, L } = Z, w = Math.floor(N / M), r = N % M, tot = Math.max(N, (w + (r ? 1 : 0)) * M), pw = Math.min((b.w - u * 1.8) / tot, u * 9), x0 = b.x + (b.w - pw * tot) / 2, h = Math.min(u * 3.6, b.h * .18), y1 = b.y + Math.max(u * 2.4, b.h * .15), y2 = y1 + h + u * 3.7, ct = o.cut, F1 = { x:x0, y:y1, w:pw * L, h }, fine = pw < 3.2 ? 10 : 1;
    /* the length, with its whole ones marked */
    let s = `<rect x="${f1(x0)}" y="${f1(y1)}" width="${f1(pw * N)}" height="${f1(h)}" rx="5" fill="${F_A}" stroke="${COL.start}" stroke-width="2.6"/>`; if(ct > 0) for(let i = fine; i < N; i += fine) s += `<line x1="${f1(x0 + i * pw)}" y1="${f1(y1)}" x2="${f1(x0 + i * pw)}" y2="${f1(y1 + h * ct)}" stroke="${COL.start}" stroke-width="${pw < 9 ? .9 : 1.5}" opacity=".75"/>`; for(let i = L; i < N; i += L) s += `<line x1="${f1(x0 + i * pw)}" y1="${f1(y1)}" x2="${f1(x0 + i * pw)}" y2="${f1(y1 + h)}" stroke="${COL.ink}" stroke-width="3"/>`; sp.push(rawS("len" + tg, s, { z:1 }));
    nmS(sp, "la" + tg, x0 + nmW(o.A, u * 1.25) / 2, y1 - u * 1.5, o.A, { fs:u * 1.25, c:COL.start }); if(ct > .5) capS(sp, "na_t" + tg, x0 + pw * N, y1 - u * .55, `${N} ${partN(L, N)}`, { a:"end", c:COL.start, o:seg(ct, .5, 1) * (pw * N > u * 9 ? 1 : 0) });
    /* the pieces */
    const n = o.n == null ? w : o.n, one = (i, a, gh) => { const x = x0 + i * M * pw; let t = gh ? `<rect x="${f1(x + 1)}" y="${f1(y2)}" width="${f1(M * pw - 2)}" height="${f1(h)}" rx="5" fill="#fff" stroke="${COL.unk}" stroke-width="2.2" stroke-dasharray="7 5"/><rect x="${f1(x + 1)}" y="${f1(y2)}" width="${f1(Math.max(1, r * pw - 1))}" height="${f1(h)}" fill="#fbcfe8" stroke="${COL.unk}" stroke-width="1.6"/>` : `<rect x="${f1(x + 1)}" y="${f1(y2)}" width="${f1(M * pw - 2)}" height="${f1(h)}" rx="5" fill="${i % 2 ? "#5eead4" : "#99f6e4"}" stroke="${COL.tealD}" stroke-width="2.4"/>`; if(ct > 0) for(let j = fine; j < M; j += fine) t += `<line x1="${f1(x + j * pw)}" y1="${f1(y2)}" x2="${f1(x + j * pw)}" y2="${f1(y2 + h * ct)}" stroke="${gh ? COL.unk : COL.tealD}" stroke-width="${pw < 9 ? .8 : 1.3}" opacity=".7"/>`; sp.push(rawS("pc" + tg + (gh ? "g" : i), t, { z:1, o:a })); };
    if(n <= 0 && !o.g) one(0, 1, false); for(let i = 0; i < Math.ceil(n - 1e-9); i++) one(i, clamp(n - i, 0, 1), false); if(r && o.g > 0) one(w, o.g, true);
    capS(sp, "nb_w", x0, y2 - u * 1.05, "One piece:", { a:"start", c:COL.tealD, fs:u * .95 }); nmS(sp, "lb", x0 + txW("One piece:", u * .95, "ui") + u * .4 + nmW(o.B, u * 1.15) / 2, y2 - u * 1.42, o.B, { fs:u * 1.15, c:COL.tealD });
    if(ct > .5){ const t = `${M} ${partN(L, M)}`, xx = x0 + txW("One piece:", u * .95, "ui") + u * 1.1 + nmW(o.B, u * 1.15); if(xx + txW(`= ${t}`, u * .92, "ui") < b.x + b.w) capS(sp, "nb_t" + tg, xx, y2 - u * 1.05, `= ${t}`, { a:"start", c:COL.tealD, o:seg(ct, .5, 1) }); }
    if(o.num) for(let i = 0; i < Math.ceil(n - 1e-9); i++){ const f = Math.min(u * 1.2, M * pw * .6); if(f > 7) sp.push(txS("pn" + tg + i, x0 + (i + .5) * M * pw, y2 + h + u * 1.4, String(i + 1), { fs:f, c:COL.tealD, fix:true, own:true, o:clamp(n - i, 0, 1), cls:"ui" })); }
    if(o.num && r && o.g > .3 && o.part){ const f = u * 1.05; fracS(sp, "pg" + tg, clamp(x0 + (w + .5) * M * pw, x0 + u, b.x + b.w - u), y2 + h + u * 1.9, r, M, { fs:f, c:COL.unk, o:o.part }); }
    return { y:y2 + h, x0, w:pw * tot };
  }
  function pFit(sp, k, b){
    const q = S.q, R = S.R, u = G.u, L = liveAt(k); if(L){ const Z = { N:L.N, M:L.M, L:R.L }; fitS(sp, b, Z, { A:xOf(rat(L.N, R.L), R.dec), B:xOf(rat(L.M, R.L), R.dec), cut:1, g:1, num:true, part:1 }); return; }
    const ct = G.card ? 0 : IDX.cut == null ? 1 : ST[IDX.cut].ask ? rv(k, "cut") : pg(k, "cut", .1, .9), ft = G.card ? 0 : rv(k, "fit"), tm = isS(k, "tem"), g = R.r ? (IDX.left != null && k >= IDX.left ? 1 : k > IDX.fit ? 1 : 0) : 0, lf = IDX.left == null ? 0 : rv(k, "left");
    const E_ = fitS(sp, b, R, { A:R.A, B:R.B, cut:ct, n:R.w ? R.w * ft : 0, g:R.w ? g : ft > 0 ? 1 : 0, num:k >= IDX.fit, part:lf }); if(G.card) return;
    const V = xOf(R.v, R.dec), done = pg(k, "res", .2, .8), fs = u * 1.6; sumS(sp, "sm", b.x + b.w / 2, Math.min(E_.y + u * 5.2, b.y + b.h - u * 1.7), [["x", R.A, COL.start], ["t", "÷", COL.muted], ["x", R.B, COL.tealD], ["t", "=", COL.muted], done > .5 ? ["x", V, COL.ans] : ["t", "?", COL.unk]], fs, 9);
  }

  /* ---------------- tab 4 ---------------- */
  function pTank(sp, k, b){
    const q = S.q, R = S.R, u = G.u, L = liveAt(k), n = L ? L.n : q.n, d = L ? L.d : q.d, m = L ? rat(L.m, 1) : R.m, W = Math.max(1, Math.ceil(n / d - 1e-9)), g = u * .9, dec = R.dec && !L, C = R.C, one = rD(m, R1(n)), t1 = G.card ? 0 : L ? 1 : n === 1 ? 1 : rv(k, "one"), t2 = G.card ? 0 : L ? 1 : rv(k, "all");
    const Fw = Math.min((b.w - u * 1.6 - g * (W - 1)) / W, b.w * (W > 1 ? 1 : .86)), h = Math.min(u * 5.4, b.h * .28), y = b.y + Math.max(u * 5, b.h * .26), x0 = b.x + (b.w - Fw * W - g * (W - 1)) / 2, X = i => x0 + Math.floor(i / d) * (Fw + g) + (i % d) * Fw / d, pw = Fw / d;
    for(let i = 0; i < W; i++) barP(sp, "t" + i, { x:x0 + i * (Fw + g), y, w:Fw, h }, { n:clamp(n - i * d, 0, d), d, c:COL.water, f:"#bae6fd" });
    /* what is known: a bracket over the parts that are filled */
    const xa = x0, xb = X(n - 1) + pw, yb = y - u * .9; sp.push(rawS("kb", `<path d="M${f1(xa + 1)} ${f1(yb + u * .4)}V${f1(yb)}H${f1(xb - 1)}V${f1(yb + u * .4)}" fill="none" stroke="${COL.waterD}" stroke-width="2.4"/>`, { z:1 }));
    const lab = L ? DN(String(L.m)) : R.Mx, fx = n > d ? MN(Math.floor(n / d), n % d, d) : FN(n, d), wl = nmW(lab, u * 1.3), wu = txW(` ${C.u}`, u * 1.1, "ui"), cx = (xa + xb) / 2; nmS(sp, "kv", cx - wu / 2, yb - u * 1.3, lab, { fs:u * 1.3, c:COL.waterD }); capS(sp, "ku", cx + wl / 2 - wu / 2 + u * .35, yb - u * .85, C.u, { a:"start", c:COL.waterD, fs:u * 1.1 });
    /* one part, then every part */
    const V1 = xOf(one, dec), f1_ = Math.min(u * 1.25, pw * .62); if(t1 > 0 && f1_ > 6){ for(let i = 0; i < Math.max(n, W > 1 ? n : Math.ceil(lerp(n, d, t2))); i++) nmS(sp, "o" + i, X(i) + pw / 2, y + h / 2, V1, { fs:f1_ * (V1.k === "m" ? .9 : 1), c:i < n ? COL.waterD : COL.unk, o:i < n ? t1 : t2 }); }
    if(t2 > 0){ const y2 = y + h + u * .9; sp.push(rawS("ab", `<path d="M${f1(x0 + 1)} ${f1(y2 - u * .4)}V${f1(y2)}H${f1(x0 + Fw - 1)}V${f1(y2 - u * .4)}" fill="none" stroke="${COL.ans}" stroke-width="2.4"/>`, { z:1, o:t2 })); const v = rM(one, R1(d)), VV = xOf(v, dec), w2 = nmW(VV, u * 1.5), wu2 = txW(` ${C.u}`, u * 1.15, "ui"); nmS(sp, "av", x0 + Fw / 2 - wu2 / 2, y2 + u * 1.7, VV, { fs:u * 1.5, c:COL.ans, o:t2 }); capS(sp, "au", x0 + Fw / 2 + w2 / 2 - wu2 / 2 + u * .35, y2 + u * 2.15, C.u, { a:"start", c:COL.ans, fs:u * 1.15, o:t2 }); capS(sp, "aw", x0 + Fw / 2, y2 + u * 4, `one ${C.x}`, { c:COL.ans, o:t2 }); }
    else if(!G.card) capS(sp, "aw", x0 + Fw / 2, y + h + u * 1.7, `one ${C.x}: ?`, { c:COL.unk, fs:u * 1.05 });
  }
  function pOne(sp, k, b){
    const q = S.q, R = S.R, u = G.u, L = liveAt(k), n = L ? L.n : q.n, d = L ? L.d : q.d, a = L ? L.a : G.card || k < IDX.sc ? 1 : q.a, big = !L && k >= IDX.sc, Z = { N:a * d, M:n, L:d }, w = Math.floor(Z.N / n), r = Z.N % n, t1 = G.card ? 0 : k < IDX.in1 ? 0 : rv(k, "in1"), t = L ? 1 : big ? rv(k, "sc") : t1, tag = big && !L ? "b" : "";
    const E_ = fitS(sp, b, Z, { A:DN(String(a)), B:FN(n, d), cut:1, n:L ? w : w * t, g:r ? L ? 1 : t >= 1 ? 1 : 0 : 0, num:t > 0, part:t >= 1 ? 1 : 0, tag }); if(G.card) return;
    if(!L && (IDX.rec != null && k >= IDX.rec) && !big) sumS(sp, "sr", b.x + b.w / 2, Math.min(E_.y + u * 5.2, b.y + b.h - u * 1.7), [["f", n, d, COL.tealD], ["t", "×", COL.muted], ["f", d, n, COL.ans], ["t", "=", COL.muted], ["t", "1", COL.ink]], u * 1.5, 9);
    else if(big) sumS(sp, "sm", b.x + b.w / 2, Math.min(E_.y + u * 5.2, b.y + b.h - u * 1.7), [["t", String(a), COL.start], ["t", "÷", COL.muted], ["f", n, d, COL.tealD], ["t", "=", COL.muted], t >= 1 ? ["x", xOf(R.v), COL.ans] : ["t", "?", COL.unk]], u * 1.5, 9);
  }

  /* ---------------- tab 5 ---------------- */
  /* one line with two scales: how many along the top, what that makes along the bottom */
  function pProb(sp, k, b){
    const q = S.q, R = S.R, u = G.u, L = liveAt(k); if(L) return pGuess(sp, b, L);
    const C = R.C, qv = R.q.v, m = Math.max(1, qv) * 1.12, F = nlF(b.x + u * 2.6, b.x + b.w - u * 2.2, b.y + b.h * .46, 0, m), f = R.f, done = G.card ? 0 : rv(k, "calc"), tkn = (key, v, top, bot, c, un) => { const x = F.X(v); sp.push(lnS(key, [x, F.y - u * 1.2], [x, F.y + u * 1.2], c, { sw:3 })); if(top) lab(key + "a", x, F.y - u * 2.45, top, un === "a", c); if(bot) lab(key + "b", x, F.y + u * 2.9, bot, un === "b", c); };
    const X = (r, src) => src && /\//.test(src) ? N_(src) : R.dec || r.d === 1 ? xOf(r, true) : xOf(r), lab = (key, x, y, z, un, c) => { const [r, src, unit] = z, hid = un && done < 1; if(hid) sp.push(txS(key + "q", x, y + u * .4, "?", { fs:u * 1.9, c:COL.unk, fix:true, own:true, o:1 - seg(done, 0, .5) })); if(!un || done > .5){ const col = un ? COL.ans : c, o = un ? seg(done, .5, 1) : 1; if(unit === "$") capS(sp, key, Math.max(x, F.X(0) + u * .8 + txW(money(Math.round(r.v * 100) / 100), u * 1.15, "ui") / 2), y + u * .3, money(Math.round(r.v * 100) / 100), { c:col, fs:u * 1.15, o }); else { const xr = decOf(r).rep && R.dec ? DN((Math.floor(r.v * 100) / 100).toFixed(2)) : X(r, src), fs = u * 1.2, w = nmW(xr, fs), uu = unit === "h" || unit === "kg" || unit === "km" || unit === "m" || unit === "L" || /m²/.test(unit) ? unit : "", wu = uu ? txW(` ${uu}`, u, "ui") : 0, xc = clamp(x, F.X(0) + u * .8 + (w + wu) / 2, b.x + b.w - (w + wu) / 2 - 2); nmS(sp, key, xc - wu / 2, y, xr, { fs, c:col, o }); if(uu) capS(sp, key + "u", xc + w / 2 - wu / 2 + u * .2, y + u * .38, uu, { a:"start", c:col, fs:u, o }); } } };
    nlS(sp, "ln", F, { big:[0], small:0, lab:() => "" });
    tkn("t0", 0, null, null, COL.line); capS(sp, "z0", F.X(0), F.y - u * 2.1, "0", { c:COL.line, fs:u * 1.1 }); capS(sp, "z1", F.X(0), F.y + u * 3.2, "0", { c:COL.line, fs:u * 1.1 }); tkn("t1", 1, [R1(1), "", ""], [R.r, q.r, C.rU], COL.step, f === "r" ? "b" : ""); tkn("tq", qv, [R.q, q.f === "f" ? "" : q.q, C.qU], [R.t, q.f === "f" ? q.q : "", C.tU], COL.start, f === "q" ? "a" : f === "t" ? "b" : "");
    capS(sp, "wt", F.x0 - u * 1.4, F.y - u * 4.9, { kg:"kilograms", h:"hours" }[C.qU] || C.qU, { a:"start", c:COL.line }); capS(sp, "wb", F.x0 - u * 1.4, F.y + u * 5.4, { $:"cost", m:"metres", L:"litres", km:"kilometres", cups:"cups of flour" }[C.tU] || "square metres", { a:"start", c:COL.line });
  }
  function pTrust(sp, k, b){
    const q = S.q, R = S.R, u = G.u, L = liveAt(k); if(L) return pGuess(sp, b, L); const shown = G.card ? 0 : k >= IDX.judge ? 1 : 0, jd = isS(k, "judge") ? rv(k, "judge") : k > IDX.judge ? 1 : 0, last = isS(k, "res"), w = Math.min(b.w - u * 3, u * 19), h = u * 4.6, x = b.x + (b.w - w) / 2, y = b.y + Math.max(u * 1.4, b.h * .08);
    sp.push(rawS("cal", `<rect x="${f1(x)}" y="${f1(y)}" width="${f1(w)}" height="${f1(h)}" rx="${f1(u * .7)}" fill="#0f172a"/><rect x="${f1(x + u * .4)}" y="${f1(y + u * .4)}" width="${f1(w - u * .8)}" height="${f1(h - u * .8)}" rx="${f1(u * .5)}" fill="#ecfccb"/>`, { z:1 })); const X = `${q.a} ${XD[q.op]} ${q.b}`; capS(sp, "cx", x + u * 1.1, y + u * 1.75, X, { a:"start", c:"#365314", fs:u * 1.15 }); sp.push(txS("cv", x + w - u * 1.1, y + h - u * .95, last ? shortD(R.v) : shown ? saysT() : "?", { fs:u * 1.9, a:"end", c:shown ? "#1a2e05" : COL.unk, fix:true, own:true, halo:false }));
    if(G.card) return; const e = R.E.e.v, lo = Math.floor(Math.log10(Math.min(e, R.sh.v, R.v.v)) + 1e-9), hi = Math.ceil(Math.log10(Math.max(e, R.sh.v, R.v.v)) - 1e-9), F = nlF(b.x + u * 2, b.x + b.w - u * 2, y + h + Math.min(u * 7.6, (b.h - h) * .55), lo, Math.max(hi, lo + 1)), P = v => F.X(Math.log10(v)), te = rv(k, "est"); const big = []; for(let i = F.a; i <= F.b; i++) big.push(i); nlS(sp, "ln", F, { big, small:0, lab:i => dT(Math.pow(10, i)) }); capS(sp, "lw", (F.x0 + F.x1) / 2, F.y + u * 3.3, "each mark is 10 times the one before", { fs:u * .86 });
    const xs = P(last ? R.v.v : R.sh.v), xe = P(e), mk = (key, v, t, c, o, dy, a) => { if(o <= 0) return; const xx = P(v); sp.push(rawS(key, `<circle cx="${f1(xx)}" cy="${f1(F.y)}" r="${f1(u * .42)}" fill="${c}" stroke="#fff" stroke-width="2"/><path d="M${f1(xx)} ${f1(F.y - u * .5)}V${f1(F.y - dy + u * .3)}" stroke="${c}" stroke-width="2"/>`, { z:3, o })); const ww = txW(t, u * .98, "ui"); capS(sp, key + "t", a === "end" ? Math.max(xx + u * .3, b.x + ww + 2) : a === "start" ? Math.min(xx - u * .3, b.x + b.w - ww - 2) : a === "right" ? Math.max(xx, xs) + u * .5 + ww < b.x + b.w - 2 ? Math.max(xx, xs) + u * .5 : Math.min(xx, xs) - u * .5 - ww : clamp(xx, b.x + ww / 2 + 2, b.x + b.w - ww / 2 - 2), F.y - dy, t, { c, fs:u * .98, o, a:a === "right" ? "start" : a || "middle" }); };
    mk("me", e, `estimate: ${shortD(R.E.e)}`, COL.ans, te, u * 1.7, shown && Math.abs(xs - xe) < u * 7 ? Math.abs(xs - xe) < u * .7 ? "right" : xs > xe ? "end" : "start" : ""); if(shown) mk(last ? "ma" : "ms", last ? R.v.v : R.sh.v, last ? `answer: ${shortD(R.v)}` : `calculator: ${saysT()}`, last ? COL.start : jd > 0 && q.sl !== 1 ? COL.red : COL.start, 1, u * 3.4);
  }
  /* Explore on tab 5: one calculation after another */
  function pGuess(sp, b, L){
    const u = G.u, Z = L.g, w = Math.min(b.w - u * 3, u * 19), h = u * 5, x = b.x + (b.w - w) / 2, y = b.y + Math.max(u * 1.6, b.h * .16); sp.push(rawS("cal", `<rect x="${f1(x)}" y="${f1(y)}" width="${f1(w)}" height="${f1(h)}" rx="${f1(u * .8)}" fill="#fff" stroke="${COL.start}" stroke-width="3"/>`, { z:1 })); sumS(sp, "gx", x + w / 2, y + h / 2, [["x", N_(Z.a), COL.ink], ["t", XD[Z.op], COL.muted], ["x", N_(Z.b), COL.ink]], u * 2.1, 9);
    if(L.pick != null){ capS(sp, "ge", x + w / 2, y + h + u * 2, Z.ex, { c:COL.ans, fs:u * 1.2 }); capS(sp, "gv", x + w / 2, y + h + u * 4, `exactly: ${Z.v}`, { c:COL.start, fs:u * 1.1 }); }
    if(L.n) capS(sp, "gs", x + w / 2, y - u * .6, `${L.ok} right out of ${L.n}`, { c:COL.muted });
  }

  /* ---------------- the question card ---------------- */
  function cardParts(){
    const q = S.q, R = S.R, K = q.kind, fig = (w, h, u) => cardFig(w, h, u), lin = h => `<span class="eqn">${h}</span>`, s = R.S ? nmH(R.S) : "";
    if(K === "mul") return { t:"Bigger or smaller?", s:"Multiply", slot:lin(ex(s, "x", nmH(R.K))), note:`Will the answer be more than ${s}, or less?` };
    if(K === "div") return { t:"Bigger or smaller?", s:"Divide", slot:lin(ex(s, "d", nmH(R.K))), note:`Will the answer be more than ${s}, or less?` };
    if(K === "sort") return { t:"More or less?", s:"No working out", slot:lin(s), note:`Which calculations make ${s} bigger, and which make it smaller? Look at the numbers, and don’t work them out.` };
    if(K === "neg") return { t:"Below zero", s:"Multiply, then divide", slot:lin(ex(s, "x", `(${MINUS}${nmH(R.K)})`)), note:"Which side of zero? Closer to zero than you started, or further away?" };
    if(K === "rect") return { t:"The area of a rectangle", s:"Multiply", slot:lin(ex(nmH(R.A), "x", nmH(R.B))), fig:fig(380, 200, 12), note:"The sides are the two numbers. The area is the answer." };
    if(K === "fit") return { t:R.C.t, s:"How many fit?", slot:lin(ex(nmH(R.A), "d", nmH(R.B))), fig:fig(460, 150, 12), note:R.C.q(nmH(R.A), nmH(R.B)) };
    if(K === "tank") return { t:R.C.t, s:R.C.h ? "How long is all of it?" : "How much is all of it?", slot:`<div class="prb">${q.n > q.d ? `${nmH(R.fx)} ${R.C.xs} are` : `${nmH(R.fx)} of ${R.C.w} is`} ${nmH(R.Mx)}\u00a0${R.C.u}.</div>`, fig:fig(440, 190, 12), note:`How ${R.C.h || "much"} is ${q.n > q.d ? `one ${R.C.x}` : R.C.w}?` };
    if(K === "one") return { t:"How many fit?", s:"In 1, and then in more", slot:lin(ex(q.a, "d", FR(q.n, q.d))), fig:fig(460, 150, 12), note:`Start with how many ${FR(q.n, q.d)}s fit in 1.` };
    if(K === "prob") return { t:R.C.t, s:"Estimate, then work it out", slot:`<div class="prb">${R.txt}</div>`, note:"About how much will it be? Decide before you calculate." };
    return { t:"Would you trust it?", s:"Estimate, then check", slot:lin(ex(q.a, q.op, q.b)), note:`Someone’s calculator says ${saysT().replace(/([^…])$/, "$1.")} Is that about right?` };
  }

  /* =====================================================================
     EXPLORE
     ===================================================================== */
  function mkGuess(l){
    const C = { sweet:[["12", "20", "8", "30", "15"], ["0.48", "0.52", "1.9", "2.1", "0.98"]], mild:[["4.1", "7.9", "19.8", "30.2", "11.9"], ["0.48", "0.51", "0.97", "2.1", "0.26", "4.9"]], med:[["6.1", "39.5", "2.97", "80.4", "0.9"], ["0.49", "0.24", "0.19", "3.1", "0.11", "5.1"]], spicy:[["0.62", "5.94", "48.7", "0.81", "121"], ["0.098", "0.26", "0.48", "0.19", "4.03", "0.052"]] }[l] || [["6.1", "19.8", "4.1"], ["0.48", "0.26", "2.1", "0.97"]];
    for(let i = 0; i < 80; i++){
      const a = pick(C[0]), b = pick(C[1]), op = pick(["x", "d"]), A = q2(a), B = q2(b), E = estOf(A, B, op), v = op === "x" ? rM(A, B) : rD(A, B), alt = (op === "x" ? rD : rM)(E.a, E.b), n2 = x => dT(near(x).v < 1 ? x : near(x).v), opts = [E.e.v]; [alt.v, pick([E.e.v * 10, E.e.v / 10]), E.e.v * 10, E.e.v / 10].forEach(x => { if(opts.length < 3 && x > .01 && opts.every(y => Math.abs(Math.log(x / y)) > Math.log(2)) && Math.abs(Math.log(x / v.v)) > Math.log(1.8)) opts.push(x); });
      if(opts.length === 3 && !decOf(E.e).rep) return { a, b, op, L:shuffle(opts.map((x, j) => [dT(x), j === 0])), ex:`${dT(E.a.v)} ${XD[op]} ${dT(E.b.v)} = ${dT(E.e.v)}`, v:shortD(v), up:v.v > A.v, k:B.v < 1 };
    }
    return { a:"6.1", b:"0.48", op:"d", L:[["12", true], ["3", false], ["120", false]], ex:"6 ÷ 0.5 = 12", v:"12.708…", up:true, k:true };
  }
  function firstLive(){
    const q = S.q, R = S.R, K = q.kind;
    if(K === "mul" || K === "div" || K === "sort") return { op:K === "div" ? "d" : "x", k:clamp(Math.round((K === "sort" ? .75 : R.k.v) * 20) / 20, .05, 2.5), ch:null };
    if(K === "neg") return { op:"x", k:-clamp(Math.round(R.k.v * 20) / 20, .05, 2), ch:null };
    if(K === "rect"){ const da = R.dec ? 10 : R.da > 1 ? R.da : 2, db = R.dec ? 10 : R.db > 1 ? R.db : 2; return { a:Math.max(1, Math.round(R.A.q.v * da)), b:Math.max(1, Math.round(R.B.q.v * db)), da, db, ch:null }; }
    if(K === "fit") return { N:R.N, M:R.M, ch:null };
    if(K === "tank") return { n:q.n, d:q.d, m:Math.max(1, Math.round(R.m.v)), ch:null }; if(K === "one") return { n:q.n, d:q.d, a:q.a, ch:null };
    return { g:mkGuess(q.l), pick:null, ok:0, n:0 };
  }
  function needLive(){ if(S.live && S.live.key === qKey) return S.live; S.live = Object.assign({ key:qKey }, firstLive()); return S.live; }

  /* things to make. Each one is found by looking through what the buttons can do, so it can be done */
  const valB = L => (L.op === "x" ? S.R.s.v * L.k : S.R.s.v / L.k);
  const CH = {
    big:[() => { const k = pick([.25, .5, .75, .1, .2, 1.25, 1.5]), v = r6(S.R.s.v * k); return { h:`Make ${vs(v, 4)} by <b>multiplying</b>.`, chk:L => L.op === "x" && Math.abs(valB(L) - v) < 1e-9 }; }, () => { const k = pick([.25, .5, .1, .2, .8, 1.25, 2]), v = r6(S.R.s.v / k); return { h:`Make ${vs(v, 4)} by <b>dividing</b>.`, chk:L => L.op === "d" && Math.abs(valB(L) - v) < 1e-6 }; }, () => ({ h:`Find a number that gives the same answer whether you multiply or divide.`, chk:L => L.k === 1 }), () => ({ h:`Multiply, and end up just a little more than ${noDot(nmT(S.R.S))}.`, chk:L => L.op === "x" && L.k > 1 && L.k <= 1.1 }), () => ({ h:`Divide, and end up just a little less than ${noDot(nmT(S.R.S))}.`, chk:L => L.op === "d" && L.k > 1 && L.k <= 1.1 }), () => ({ h:`Divide, and make it more than 5 times as big.`, chk:L => L.op === "d" && L.k < .2 })],
    neg:[() => ({ h:`Multiply, and land between ${MINUS}${S.q.s} and 0.`, chk:L => L.op === "x" && L.k < 0 && L.k > -1 }), () => ({ h:`Divide, and land to the left of ${MINUS}${S.q.s}.`, chk:L => L.op === "d" && L.k < 0 && L.k > -1 }), () => ({ h:`Divide, and land between 0 and ${S.q.s}.`, chk:L => L.op === "d" && L.k > 1 }), () => ({ h:`Divide, and land between ${MINUS}${S.q.s} and 0.`, chk:L => L.op === "d" && L.k < -1 }), () => ({ h:`Get to exactly ${MINUS}${S.q.s}.`, chk:L => L.k === -1 }), () => { const k = pick([.5, .25, .2]); return { h:`Get to ${MINUS}${vs(r6(S.q.s / k), 3)} by dividing.`, chk:L => L.op === "d" && Math.abs(L.k + k) < 1e-9 }; }],
    rect:[() => { const L = needLive(), Z = rcLim(), a = rnd(1, Z.H * L.da), b = rnd(1, Z.W * L.db), v = a * b; return { h:`Make an area of exactly ${vH(rat(v, L.da * L.db), S.R.dec)}.`, chk:Z => Z.a * Z.b === v }; }, () => ({ h:"Make an area that is less than both sides.", chk:L => L.a < L.da && L.b < L.db }), () => ({ h:"Make an area of exactly 1, with no side of 1.", chk:L => L.a * L.b === L.da * L.db && L.a !== L.da && L.b !== L.db }), () => ({ h:"Make an area that is more than one side and less than the other.", chk:L => (L.a < L.da) !== (L.b < L.db) && L.a !== L.da && L.b !== L.db }), () => ({ h:"Make four pieces, with the smallest one as small as it can be.", chk:L => L.a > L.da && L.b > L.db && L.a % L.da === 1 && L.b % L.db === 1 && L.da > 1 && L.db > 1 })],
    fit:[() => { const j = rnd(2, 6); return { h:`Make exactly ${j} fit.`, chk:L => L.N === j * L.M }; }, () => { const j = rnd(1, 4); return { h:`Make ${j}${FR(1, 2)} fit.`, chk:L => 2 * L.N === (2 * j + 1) * L.M }; }, () => ({ h:"Make less than one whole piece fit.", chk:L => L.N < L.M }), () => ({ h:"Make the answer bigger than the length.", chk:L => L.M < S.R.L }), () => ({ h:"Make the answer smaller than the length.", chk:L => L.M > S.R.L }), () => ({ h:`Make ${FR(2, 3)} of a piece fit.`, chk:L => 3 * L.N === 2 * L.M })],
    tank:[() => ({ h:`Make ${S.R.C.w} exactly twice the amount.`, chk:L => 2 * L.n === L.d }), () => { const d = rnd(3, 6), n = rnd(2, d - 1), j = rnd(2, 5); return { h:`Make ${S.R.C.w} ${d * j} ${S.R.C.u}, starting from ${n * j} ${S.R.C.u}.`, chk:L => L.m === n * j && L.n * d === n * L.d }; }, () => ({ h:`Make ${S.R.C.w} less than the amount.`, chk:L => L.n > L.d }), () => ({ h:`Make ${S.R.C.w} one and a half times the amount.`, chk:L => 3 * L.n === 2 * L.d })],
    one:[() => ({ h:`Make 1${FR(1, 2)} fit in 1.`, chk:L => 3 * L.n === 2 * L.d }), () => { const j = rnd(6, 15); return { h:`Make exactly ${j} fit.`, chk:L => L.a * L.d === j * L.n }; }, () => ({ h:"Make exactly twice as many fit as the length.", chk:L => 2 * L.n === L.d }), () => ({ h:"Find a piece whose reciprocal is a whole number.", chk:L => L.d % L.n === 0 })]
  };
  function can(K, c){   // is there a way? (for the ones with numbers in them)
    if(K === "rect"){ const L = needLive(), Z = rcLim(); for(let a = 1; a <= Z.H * L.da; a++) for(let b = 1; b <= Z.W * L.db; b++) if(c.chk({ a, b, da:L.da, db:L.db })) return true; return false; }
    if(K === "fit"){ const Z = fitLim(); for(let N = Z.st; N <= Z.N; N += Z.st) for(let M = Z.st; M <= Z.M; M += Z.st) if(c.chk({ N, M })) return true; return false; }
    if(K === "one"){ for(let d = 2; d <= 10; d++) for(let n = 1; n < d; n++) for(let a = 1; a <= 6; a++) if(c.chk({ n, d, a }) && a * d <= 48) return true; return false; } return true;
  }
  function newChal(L, K){ for(let i = 0; i < 80; i++){ const c = pick(CH[K])(); if(!c.chk(L) && !(L.ch && L.ch.h === c.h) && can(K, c)) return c; } return null; }
  /* how far the buttons go on tab 3 */
  function fitLim(){ const L = S.R.L, st = L >= 1000 ? 50 : L >= 100 ? 5 : 1; return { st, N:Math.floor(Math.min(5 * L, L < 100 ? Math.max(40, 2 * L) : 5 * L) / st) * st, M:Math.floor(2 * L / st) * st }; }
  const opsT = L => `<div class="ovBtns">${tog("op", L.op === "x", "Multiply").replace('data-act="op"', 'data-act="op" data-v="x"')}${tog("op", L.op === "d", "Divide").replace('data-act="op"', 'data-act="op" data-v="d"')}</div>`;

  function liveCard(){
    const L = needLive(), q = S.q, R = S.R, K = q.kind, c = L.ch, done = c && c.chk(L);
    if(K === "mul" || K === "div" || K === "sort" || K === "neg"){
      const s = nmH(R.S), v = valB(L), neg = K === "neg", kT = L.k < 0 ? `(${vs(L.k)})` : vs(L.k), s0 = R.s.v, a = Math.abs(v), w = neg ? `${a > s0 + 1e-9 ? "Further from zero than" : a < s0 - 1e-9 ? "Closer to zero than" : "As far from zero as"} ${s}${v < 0 ? ", on the other side." : "."}` : v > s0 + 1e-9 ? `More than ${s}.` : v < s0 - 1e-9 ? `Less than ${s}.` : `Still ${s}.`;
      return `${opsT(L)}<div class="bigX">${ex(s, L.op, kT)}</div><div class="bigN" style="text-align:center">${isInt(r6(v * 1e4)) ? "=" : "≈"} ${vs(v, 4)}</div>${vsay(w, "ask")}<div class="ovBtns">${chip("kv", -1, "◂")}${chip("kv", 1, "▸")}${chip("k1", 1, "1", "", L.k === 1)}</div>${chalB(L, c && c.h, done)}`;
    }
    if(K === "rect"){
      const { a, b, da, db } = L, { H:RH, W:RW } = rcLim(), n = a * b, cl = da * db, H = (x, y) => vH(rat(x, y), R.dec); return `${stepr("ra", "Down", H(a, da), a <= 1, a >= RH * da)}${stepr("rb", "Across", H(b, db), b <= 1, b >= RW * db)}<div class="bigN">${ex(H(a, da), "x", H(b, db))} <span class="nw">= ${H(n, cl)}</span></div>${vsay(`${a} × ${b} = ${pN(n, cl)}.`, "ask")}${chalB(L, c && c.h, done)}`;
    }
    if(K === "fit"){
      const Z = fitLim(), H = x => vH(rat(x, R.L), R.dec), v = rat(L.N, L.M), V = R.dec ? decOf(v).rep || decOf(v).s.length > 4 ? shortD(v) : decT(v) : vH(v); return `${stepr("fn", "Length", H(L.N), L.N <= Z.st, L.N >= Z.N)}${stepr("fm", "One piece", H(L.M), L.M <= Z.st, L.M >= Z.M)}<div class="bigN">${ex(H(L.N), "d", H(L.M))} <span class="nw">${/…/.test(V) ? "≈" : "="} ${V}</span></div>${vsay(`${L.N} ${partN(R.L, L.N)}, with ${L.M} in each piece: ${L.N} ÷ ${L.M}.`, "ask")}${chalB(L, c && c.h, done)}`;
    }
    if(K === "tank" || K === "one"){
      const tk = K === "tank", { n, d } = L, a = tk ? L.m : L.a, v = rat(a * d, n), fx = n > d && n % d ? mxH(n, d) : n % d === 0 ? String(n / d) : FR(n, d), u = tk ? `\u00a0${R.C.u}` : "";
      return `${stepr("tn", tk ? "Parts filled" : "Parts in a piece", n, n <= 1, tk ? n >= 3 * d : n >= d - 1)}${stepr("td", tk ? `Parts in one ${R.C.x}` : "Parts in 1", d, tk ? d <= 2 : d <= Math.max(2, n + 1), d >= 10 || !tk && a * (d + 1) > 48)}${stepr("tm", tk ? "That is" : "Length", `${a}${u}`, a <= 1, tk ? a >= 60 : a >= 6 || (a + 1) * d > 48)}<div class="bigN">${ex(a, "d", fx)} <span class="nw">= ${vH(v)}${u}</span></div>${vsay(n > 1 ? `${a} × ${d}, then ÷ ${n}: that is ${a} × ${FR(d, n)}.` : tk ? `${d} parts, with ${a}${u} in each.` : `${d} fit in every 1, so ${a} × ${d}.`, "ask")}${chalB(L, c && c.h, done)}`;
    }
    const g = L.g; return `<div class="vHead">About how much is ${ex(nmH(N_(g.a)), g.op, nmH(N_(g.b)))}?</div><div class="askL two">${g.L.map(([t, ok], i) => chip("gs", i, `<span>${t}</span>`, L.pick == null ? "" : ok ? " ok" : L.pick === i ? " no" : "")).join("")}</div>${L.pick == null ? "" : vsay(g.L[L.pick][1] ? `Yes: ${g.ex}.` : `${g.k ? `${g.b} is less than 1, so ${g.op === "x" ? "×" : "÷"} makes it ${g.up ? "bigger" : "smaller"}.` : ""} Try easy numbers: ${g.ex}.`, g.L[L.pick][1] ? "good" : "bad")}<div class="ovBtns">${chip("gn", 1, "Next one", L.pick == null ? "" : " go")}</div>${L.n ? `<div class="tryL">${L.ok} right out of ${L.n}</div>` : ""}`;
  }

  /* ---------------- hands on the board ---------------- */
  const setK = (L, v) => { const neg = S.q.kind === "neg", r = Math.round(v * 20) / 20; L.k = neg ? clamp(r, -2, 2) : clamp(r, 0, 2.5); if(L.op === "d" && Math.abs(L.k) < .05) L.k = neg && v < 0 ? -.05 : .05; if(Object.is(L.k, -0)) L.k = 0; L.k = r6(L.k); };
  function handDown(p){
    if(!liveOn()) return false; const L = needLive(), K = S.q.kind;
    if(G.kF && ["mul", "div", "sort", "neg"].includes(K)){ const F = G.kF; if(Math.abs(p[1] - F.y) < G.u * 2.2 && p[0] > F.x0 - G.u * 2 && p[0] < F.x1 + G.u * 2){ const x = F.X(L.k); S.drag = { k:true, dx:Math.abs(p[0] - x) < G.u * 1.6 ? x - p[0] : 0 }; setK(L, F.V(p[0] + S.drag.dx)); return true; } return false; }
    if(K === "rect" && G.rF){ const F = G.rF, c = [F.x + L.b / L.db * F.s, F.y + L.a / L.da * F.s]; if(dist(p, c) < Math.max(26, G.u * 1.8)){ S.drag = { c:true, dx:c[0] - p[0], dy:c[1] - p[1] }; return true; } }
    return false;
  }
  function handMove(p){
    const D = S.drag, L = needLive(); if(!D) return; if(D.k){ setK(L, G.kF.V(p[0] + D.dx)); return; }
    const F = G.rF, { H:RH, W:RW } = rcLim(); L.b = clamp(Math.round((p[0] + D.dx - F.x) / F.s * L.db), 1, RW * L.db); L.a = clamp(Math.round((p[1] + D.dy - F.y) / F.s * L.da), 1, RH * L.da);
  }
  function handUp(){}
  function handOver(p){ if(!liveOn()) return ""; const L = needLive(), K = S.q.kind; if(G.kF && ["mul", "div", "sort", "neg"].includes(K)) return Math.abs(p[1] - G.kF.y) < G.u * 2.2 ? "grab" : ""; if(K === "rect" && G.rF) return dist(p, [G.rF.x + L.b / L.db * G.rF.s, G.rF.y + L.a / L.da * G.rF.s]) < Math.max(26, G.u * 1.8) ? "grab" : ""; return ""; }
  function onAct(act, v){
    if(!liveOn()) return; const L = needLive(), q = S.q, K = q.kind, d = +v;
    if(act === "op"){ L.op = v; if(v === "d" && Math.abs(L.k) < .05) L.k = .05; }
    else if(act === "kv"){ let k = L.k + d * .05; if(L.op === "d" && Math.abs(k) < .049) k += d * .05; setK(L, k); } else if(act === "k1") L.k = 1;
    else if(act === "ra") L.a = clamp(L.a + d, 1, rcLim().H * L.da); else if(act === "rb") L.b = clamp(L.b + d, 1, rcLim().W * L.db);
    else if(act === "fn" || act === "fm"){ const Z = fitLim(), k = act === "fn" ? "N" : "M"; L[k] = clamp(Math.round((L[k] + d * Z.st) / Z.st) * Z.st, Z.st, Z[k]); }
    else if(act === "tn") L.n = clamp(L.n + d, 1, K === "tank" ? 3 * L.d : L.d - 1); else if(act === "td"){ L.d = clamp(L.d + d, 2, 10); if(K === "tank") L.n = Math.min(L.n, 3 * L.d); else L.n = Math.min(L.n, L.d - 1); }
    else if(act === "tm"){ if(K === "tank") L.m = clamp(L.m + d, 1, 60); else L.a = clamp(L.a + d, 1, 6); }
    else if(act === "gs"){ if(L.pick == null){ L.pick = d; L.n++; if(L.g.L[d][1]) L.ok++; } } else if(act === "gn"){ let g; do g = mkGuess(q.l); while(g.a === L.g.a && g.b === L.g.b); L.g = g; L.pick = null; }
    else if(act === "chal") L.ch = newChal(L, K === "neg" ? "neg" : K === "rect" ? "rect" : K === "fit" ? "fit" : K === "tank" ? "tank" : K === "one" ? "one" : "big");
    draw();
  }
  function dynText(){ return null; }
  return {
      reset(){ lastSvg = ""; REST.clear(); HOLD.clear(); },
      get $(){ return $; },
      get CC(){ return CC; },
      get CH(){ return CH; },
      get CODE(){ return CODE; },
      get COL(){ return COL; },
      get DEFQ(){ return DEFQ; },
      get DIV5(){ return DIV5; },
      get DN(){ return DN; },
      get DOT(){ return DOT; },
      get E2(){ return E2; },
      get EQ(){ return EQ; },
      get F1(){ return F1; },
      get FIRST(){ return FIRST; },
      get FITC(){ return FITC; },
      get FN(){ return FN; },
      get FONTS(){ return FONTS; },
      get FR(){ return FR; },
      get F_A(){ return F_A; },
      get F_B(){ return F_B; },
      get G(){ return G; },
      get GR(){ return GR; },
      get HC(){ return HC; },
      get HIDE(){ return HIDE; },
      get HOLD(){ return HOLD; },
      get IDX(){ return IDX; },
      get LASTR(){ return LASTR; },
      get LINE(){ return LINE; },
      get LM(){ return LM; },
      get LMIX(){ return LMIX; },
      get LV(){ return LV; },
      get MC(){ return MC; },
      get MINUS(){ return MINUS; },
      get MLS(){ return MLS; },
      get MN(){ return MN; },
      get MUL5(){ return MUL5; },
      get NB(){ return NB; },
      get NUM(){ return NUM; },
      get N_(){ return N_; },
      get O(){ return O; },
      get ORD(){ return ORD; },
      get OVS(){ return OVS; },
      get PB(){ return PB; },
      get PC(){ return PC; },
      get PCN(){ return PCN; },
      get PF(){ return PF; },
      get PN(){ return PN; },
      get PT(){ return PT; },
      get PU(){ return PU; },
      get R1(){ return R1; },
      get RAD(){ return RAD; },
      get REST(){ return REST; },
      get REVEAL(){ return REVEAL; },
      get RN(){ return RN; },
      get RULE1(){ return RULE1; },
      get RV(){ return RV; },
      get S(){ return S; },
      get SENT(){ return SENT; },
      get SET0(){ return SET0; },
      get SORT(){ return SORT; },
      get SQ(){ return SQ; },
      get ST(){ return ST; },
      get STEPS(){ return STEPS; },
      get STOP(){ return STOP; },
      get STORE(){ return STORE; },
      get TABS(){ return TABS; },
      get TAG(){ return TAG; },
      get TANK(){ return TANK; },
      get TENS(){ return TENS; },
      get TW(){ return TW; },
      get VF(){ return VF; },
      get W3(){ return W3; },
      get WL(){ return WL; },
      get XD(){ return XD; },
      get Yes(){ return Yes; },
      get absR(){ return absR; },
      get an(){ return an; },
      get arrow0(){ return arrow0; },
      get asDec(){ return asDec; },
      get askD(){ return askD; },
      get askV(){ return askV; },
      get atLev(){ return atLev; },
      get atRest(){ return atRest; },
      get atS(){ return atS; },
      get barP(){ return barP; },
      get blend(){ return blend; },
      get boxAt(){ return boxAt; },
      get boxOf(){ return boxOf; },
      get buildSteps(){ return buildSteps; },
      get calledBack(){ return calledBack; },
      get can(){ return can; },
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
      get clamp(){ return clamp; },
      get cmpQ(){ return cmpQ; },
      get cmpT(){ return cmpT; },
      get colOf(){ return colOf; },
      get curId(){ return curId; },
      get curveS(){ return curveS; },
      get cutS(){ return cutS; },
      get dSeg(){ return dSeg; },
      get dT(){ return dT; },
      get dashA(){ return dashA; },
      get decE(){ return decE; },
      get decOf(){ return decOf; },
      get decS(){ return decS; },
      get decT(){ return decT; },
      get declutter(){ return declutter; },
      get derive(){ return derive; },
      get dist(){ return dist; },
      get doneS(){ return doneS; },
      get dotH(){ return dotH; },
      get dotS(){ return dotS; },
      get dots(){ return dots; },
      get draw(){ return draw; },
      get dtS(){ return dtS; },
      get dynText(){ return dynText; },
      get ease(){ return ease; },
      get easeOf(){ return easeOf; },
      get eqP(){ return eqP; },
      get eqQ(){ return eqQ; },
      get esc(){ return esc; },
      get estOf(){ return estOf; },
      get ex(){ return ex; },
      get exact(){ return exact; },
      get f1(){ return f1; },
      get fH(){ return fH; },
      get facs(){ return facs; },
      get firstLive(){ return firstLive; },
      get fitLim(){ return fitLim; },
      get fitQ(){ return fitQ; },
      get fitS(){ return fitS; },
      get flo(){ return flo; },
      get fracS(){ return fracS; },
      get fracW(){ return fracW; },
      get frame(){ return frame; },
      get gBtn(){ return gBtn; },
      get gcd(){ return gcd; },
      get gridS(){ return gridS; },
      get grows(){ return grows; },
      get handDown(){ return handDown; },
      get handMove(){ return handMove; },
      get handOver(){ return handOver; },
      get handUp(){ return handUp; },
      get hdlS(){ return hdlS; },
      get hex3(){ return hex3; },
      get hitB(){ return hitB; },
      get holdA(){ return holdA; },
      get idAt(){ return idAt; },
      get inp(){ return inp; },
      get isHex(){ return isHex; },
      get isInt(){ return isInt; },
      get isS(){ return isS; },
      get kF(){ return kF; },
      get kLine(){ return kLine; },
      get lastK(){ return lastK; },
      get lastL(){ return lastL; },
      get lastStep(){ return lastStep; },
      get lastSvg(){ return lastSvg; },
      get layoutBoard(){ return layoutBoard; },
      get lcm(){ return lcm; },
      get leftM(){ return leftM; },
      get lerp(){ return lerp; },
      get lerp2(){ return lerp2; },
      get linS(){ return linS; },
      get listAnd(){ return listAnd; },
      get liveAt(){ return liveAt; },
      get liveCard(){ return liveCard; },
      get liveD(){ return liveD; },
      get liveOn(){ return liveOn; },
      get lnS(){ return lnS; },
      get lw(){ return lw; },
      get makeQ(){ return makeQ; },
      get met(){ return met; },
      get mixAdd(){ return mixAdd; },
      get mixC(){ return mixC; },
      get mixV(){ return mixV; },
      get mixW(){ return mixW; },
      get mkBig(){ return mkBig; },
      get mkFit(){ return mkFit; },
      get mkGuess(){ return mkGuess; },
      get mkOver(){ return mkOver; },
      get mkProb(){ return mkProb; },
      get mkRect(){ return mkRect; },
      get mkTrust(){ return mkTrust; },
      get money(){ return money; },
      get mxH(){ return mxH; },
      get near(){ return near; },
      get neatE(){ return neatE; },
      get needLive(){ return needLive; },
      get neg(){ return neg; },
      get negAx(){ return negAx; },
      get newChal(){ return newChal; },
      get nice5(){ return nice5; },
      get nlF(){ return nlF; },
      get nlS(){ return nlS; },
      get nmH(){ return nmH; },
      get nmS(){ return nmS; },
      get nmT(){ return nmT; },
      get nmW(){ return nmW; },
      get noDot(){ return noDot; },
      get noOrph(){ return noOrph; },
      get numV(){ return numV; },
      get okQ(){ return okQ; },
      get onAct(){ return onAct; },
      get onLine(){ return onLine; },
      get onStepDone(){ return onStepDone; },
      get onVote(){ return onVote; },
      get oneText(){ return oneText; },
      get opsT(){ return opsT; },
      get optsL(){ return optsL; },
      get outcomeOf(){ return outcomeOf; },
      get ovFor(){ return ovFor; },
      get pDiv(){ return pDiv; },
      get pFit(){ return pFit; },
      get pGuess(){ return pGuess; },
      get pLiveB(){ return pLiveB; },
      get pMul(){ return pMul; },
      get pN(){ return pN; },
      get pNeg(){ return pNeg; },
      get pOne(){ return pOne; },
      get pProb(){ return pProb; },
      get pRect(){ return pRect; },
      get pRectL(){ return pRectL; },
      get pSort(){ return pSort; },
      get pTank(){ return pTank; },
      get pTrust(){ return pTrust; },
      get partN(){ return partN; },
      get partW(){ return partW; },
      get pctT(){ return pctT; },
      get pg(){ return pg; },
      get pgS(){ return pgS; },
      get pick(){ return pick; },
      get plS(){ return plS; },
      get plain(){ return plain; },
      get plotAt(){ return plotAt; },
      get q2(){ return q2; },
      get qSig(){ return qSig; },
      get r6(){ return r6; },
      get rAdd(){ return rAdd; },
      get rD(){ return rD; },
      get rM(){ return rM; },
      get rSub(){ return rSub; },
      get rat(){ return rat; },
      get ratH(){ return ratH; },
      get ratT(){ return ratT; },
      get rawS(){ return rawS; },
      get rcLim(){ return rcLim; },
      get readNum(){ return readNum; },
      get rectF(){ return rectF; },
      get rectS(){ return rectS; },
      get reduceMotion(){ return reduceMotion; },
      get renderBoard(){ return renderBoard; },
      get renderOverlay(){ return renderOverlay; },
      get renderSprite(){ return renderSprite; },
      get resFor(){ return resFor; },
      get rightA(){ return rightA; },
      get rnd(){ return rnd; },
      get rodS(){ return rodS; },
      get roomK(){ return roomK; },
      get rows5(){ return rows5; },
      get rule2(){ return rule2; },
      get runStep(){ return runStep; },
      get rv(){ return rv; },
      get save(){ return save; },
      get sayIt(){ return sayIt; },
      get saysT(){ return saysT; },
      get sceneAt(){ return sceneAt; },
      get sceneRaw(){ return sceneRaw; },
      get seg(){ return seg; },
      get setChips(){ return setChips; },
      get setK(){ return setK; },
      get setTab(){ return setTab; },
      get shortD(){ return shortD; },
      get shufBy(){ return shufBy; },
      get shuffle(){ return shuffle; },
      get side1(){ return side1; },
      get sideL(){ return sideL; },
      get signed(){ return signed; },
      get sortQ(){ return sortQ; },
      get stepr(){ return stepr; },
      get stepsDiv(){ return stepsDiv; },
      get stepsFit(){ return stepsFit; },
      get stepsFor(){ return stepsFor; },
      get stepsMul(){ return stepsMul; },
      get stepsNeg(){ return stepsNeg; },
      get stepsOne(){ return stepsOne; },
      get stepsProb(){ return stepsProb; },
      get stepsRect(){ return stepsRect; },
      get stepsSort(){ return stepsSort; },
      get stepsTank(){ return stepsTank; },
      get stepsTrust(){ return stepsTrust; },
      get stopLive(){ return stopLive; },
      get sumS(){ return sumS; },
      get tabX(){ return tabX; },
      get tile(){ return tile; },
      get tiles(){ return tiles; },
      get tipOf(){ return tipOf; },
      get tog(){ return tog; },
      get told(){ return told; },
      get topHs(){ return topHs; },
      get topRes(){ return topRes; },
      get topSig(){ return topSig; },
      get tsp(){ return tsp; },
      get txS(){ return txS; },
      get txW(){ return txW; },
      get uni(){ return uni; },
      get unit2(){ return unit2; },
      get vH(){ return vH; },
      get valB(){ return valB; },
      get verdict(){ return verdict; },
      get vs(){ return vs; },
      get vsay(){ return vsay; },
      get wN(){ return wN; },
      get wake(){ return wake; },
      get wholeS(){ return wholeS; },
      get wholesS(){ return wholesS; },
      get why1(){ return why1; },
      get wrongs(){ return wrongs; },
      get xOf(){ return xOf; }
  };
})(HOOK);
/* @WS@ */
const r10 = x => Math.round(x * 1e9) / 1e9;
const rd = (x, dp) => { const f = Math.pow(10, dp); return Math.round(x * f + (x >= 0 ? 1e-9 : -1e-9)) / f; };
const MINUS = "−";
const WB = ENG.wb, HM = ENG.hm, MXE = ENG.mx, EOE = ENG.eo;
/* the kit's small helpers: numbers, fractions, points */
const { vs, money, r6, NB:NB0, LV, isInt, listAnd, rat, ratH, ratT, absR, FR, RAD, SQ, PT, PN, neg, decS } = ENG.bits;
/* a sum, an equation or a measurement doesn't break across lines */
const NB = t => glueP(NB0(String(t))).replace(/ (−|\+) (?=\d|<)/g, "\u00a0$1\u00a0").replace(/((?:<i class="lv">[xy]<\/i>|\b[xy])-axis)(?![^<]*<\/span><!--ax-->)/g, `<span class="nb">$1</span>`);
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
  } catch(e){ if(window.__PLQ_DEBUG__) console.error(e); out = ""; }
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
const UNIT_RE = /\s*(?:km\/h|m\/s|m each (?:second|minute)|km an hour|metres? (?:per|each) (?:second|minute)|°\s*[CF]|°|deg|degrees?|%|cm|mm|km|kL|mL|kJ|MB|kg|m|L|g|s|h|c|V|volts?|metres?|centimetres?|kilometres?|litres?|grams?|units?|squares?|blocks?|seconds?|minutes?|mins?|hours?|hrs?|days?|weeks?|nights?|pages?|times|cents?|dollars?)\.?$/i;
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
  return { cat:o.cat, eng:o.mq ? o.eng : null, mq:o.mq || null, mq2:o.mq2 || null, view2:o.view2 || "", sig:o.sig || "", stop:o.stop || o.start, start:o.start || null, land:o.land || null, help:o.help || null, pic2:o.pic2 || null, only:o.only || null, only2:o.only2 || null, scn:o.scn || null, scn2:o.scn2 || null, stepT:o.stepT || null, tips:o.tips || null, extra:o.extra || null, set:o.set || null, q:NB(o.q), pic:o.pic || "", steps:[step],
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
const FX = WB || HM || MXE || EOE;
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
const wbQ = (mq, o) => mqOf("wb", Object.assign({ cmp:{ tab:3 }, dec:{ tab:3 }, btw:{ tab:3 }, hcf:{ tab:1 }, ord:{ tab:4 } }[mq.kind] || { tab:2 }, mq), o), hmQ = (mq, o) => mqOf("hm", Object.assign({ tab:{ mul:1, div:1, sort:1, neg:1, rect:2, fit:3, tank:4, one:4, prob:5, trust:5 }[mq.kind] }, mq), o), mxQ = (mq, o) => mqOf("mx", Object.assign({ tab:mq.kind === "whole" ? 4 : 3, c:0 }, mq), o), eoQ = (mq, o) => mqOf("eo", Object.assign({ tab:3 }, mq), o);
/* the four teaching tools, as the model’s panel names them */
const VIEW = { wb:"Which Is Bigger?", hm:"How Many Fit?", mx:"Adding and Subtracting", eo:"Exact or about?" };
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
  const L = [DN(dT3(R[0] / s.da)), DN(dT3(R[1] / s.db))], fm = s.fr ? [xq(rat(R[0], s.da)), xq(rat(R[1], s.db))] : L, cx = B.x + R[1] / s.db * u, cy = B.y + R[0] / s.da * u; h += numG(B.x - 27, B.y + (cy - B.y) / 2, fm[0], 19, done ? COLF.ok : COLF.a) + numG(B.x + (cx - B.x) / 2, B.y - 18, fm[1], 19, done ? COLF.ok : COLF.a);
  if(!done) h += `<g class="bdH" data-h="0" tabindex="0" role="slider" aria-label="The corner of the rectangle. Use the arrow keys."><circle cx="${f1n(cx)}" cy="${f1n(cy)}" r="12" fill="${COLF.a}" stroke="#fff" stroke-width="3"/><path d="M${f1n(cx - 5)} ${f1n(cy + 1)}l5 5l5 -5M${f1n(cx + 1)} ${f1n(cy - 5)}l5 5" fill="none" stroke="#fff" stroke-width="0"/></g>`;
  return h;
}
const dT3 = v => String(r6(v)), xq = r => { const w = floQ(r), n = r.n - w * r.d; return r.d === 1 ? DN(String(r.n)) : w ? MN(w, n, r.d) : FN(r.n, r.d); };
const rectB = s => { const u = Math.min((s.W - 80) / s.V, 250 / s.H), w = u * s.V; return { u, x:Math.max(56, (s.W - w) / 2 + 16), y:40, w, h:u * s.H, Ht:50 + u * s.H + 8 }; };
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

/* ---------- an engine with the same handles as the teaching tools' (c7_model.js drives it) ---------- */
function mkEng(api){
  const S = { set:{ tab:1 }, q:null, R:null, step:1, pr:1, votes:{} }, G = {}, ST = [], IDX = {};
  return { S, G, ST, IDX, NB, reset(){ if(api.reset) api.reset(); }, derive:q => api.derive(q), tipOf:s => s.tip || "",
    buildSteps(){ ST.length = 0; Object.keys(IDX).forEach(k => delete IDX[k]); [{ id:"_", t:"", tip:"" }].concat(api.steps(S.R, S.q)).forEach(z => ST.push(Object.assign({ dur:1300 }, z))); ST.forEach((s, i) => { IDX[s.id] = i; }); },
    layoutBoard(){ const w = $("boardWrap"); G.W = Math.max(260, w.clientWidth); G.H = Math.max(170, w.clientHeight); $("board").setAttribute("viewBox", `0 0 ${G.W} ${G.H}`); },
    renderBoard(){ $("board").innerHTML = api.draw(S.R, ST[S.step], S.step > 1 ? ST[S.step - 1] : null, S.pr, G); } };
}
/* =====================================================================
   THE FIGURE: two lines and a line that crosses them (the transversal).
   q = { th, tilt, rot, gap, g, x, par, seq … }
     th    the size of the angle between “up the transversal” and “right”
     tilt  how far the second line is turned (0: they are parallel)
     rot   how far the whole figure is turned
     g, x  the angle that is known, and the one that isn’t: "pUR" … "qLR"
           (p, q: the crossing; U, L: above or below its line; R, L: side)
     par   the arrowheads are there: the lines are marked parallel
   THE TRACING is a disc of tracing paper with a copy of the known angle.
   It moves the way the teaching tool moves its angle: it slides along the
   transversal, or takes a half-turn about M, the middle of PQ; it can also
   take a half-turn on the spot. Where the lines are parallel it fits.
   ===================================================================== */
const APC = { ink:"#0f172a", tr:"#475569", soft:"#94a3b8", blue:"#2563eb", blueD:"#1e40af", blueF:"rgba(59,130,246,.30)", or:"#ea580c", orD:"#c2410c", orF:"rgba(249,115,22,.13)", gr:"#15803d", grF:"rgba(34,197,94,.26)", pu:"#7c3aed", puD:"#6d28d9", puF:"rgba(124,58,237,.18)", red:"#dc2626", redF:"rgba(239,68,68,.20)", am:"#b45309", amF:"rgba(245,158,11,.55)", pap:"rgba(186,214,254,.42)", papL:"#60a5fa" };
const D2R = Math.PI / 180, f2 = v => (Math.round(v * 100) / 100).toString(), easeM = t => t < .5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2, lpM = (a, b, t) => a + (b - a) * t;
const SECT = ["UR", "UL", "LL", "LR"], OPQ = { UR:"LL", LL:"UR", UL:"LR", LR:"UL" }, ADJ = { UR:["UL", "LR"], UL:["UR", "LL"], LL:["UL", "LR"], LR:["LL", "UR"] }, K8 = ["p", "q"].flatMap(v => SECT.map(s => v + s)), oV = v => v === "p" ? "q" : "p", oppK = k => k[0] + OPQ[k.slice(1)], corrK = k => oV(k[0]) + k.slice(1), mvK = (k, v, rot) => v + (rot ? OPQ[k.slice(1)] : k.slice(1));
const lnA = (q, k) => k[0] === "p" ? 0 : q.tilt || 0;
const sizeK = (q, k) => { const h = lnA(q, k), s = k.slice(1); return s === "UR" || s === "LL" ? q.th - h : 180 - q.th + h; };
/* where a corner starts, turning to the left, and how wide it is */
const secK = (q, k) => { const h = lnA(q, k), s = k.slice(1); return [{ UR:h, UL:q.th, LL:h + 180, LR:q.th + 180 }[s], sizeK(q, k)]; };
/* what two angles at different crossings are to each other: corr, alt, coint; out: outside the lines, on opposite sides (equal); mix: the other pairs (180°) */
const inS = k => k[0] === "p" ? k[1] === "L" : k[1] === "U";
function pairK(a, b){ if(a[0] === b[0]) return b === a ? "same" : b === oppK(a) ? "vert" : "line"; const s = a.slice(1), t = b.slice(1); if(s === t) return "corr"; if(OPQ[s] === t) return inS(a) && inS(b) ? "alt" : "out"; return inS(a) && inS(b) ? "coint" : "mix"; }
const eqPair = k => k === "corr" || k === "alt" || k === "out" || k === "vert" || k === "same";
const DGR = v => `${v}°`;
/* the points, in pixels: the figure fills W × H */
function apGeo(q, W, H, o){
  o = o || {}; const t = q.th * D2R, gp = q.gap || .94, d = 2 * gp / Math.sin(t), L = q.fix ? 3.55 : q.len || 2.75, ext = q.ext || .98, ph = (q.rot || 0) * D2R, c = Math.cos(ph), s = Math.sin(ph), u = [Math.cos(t), Math.sin(t)], z = (q.tilt || 0) * D2R, tu = [Math.cos(z), Math.sin(z)];
  const P = [d / 2 * u[0], d / 2 * u[1]], Qp = [-P[0], -P[1]], R = p => [p[0] * c - p[1] * s, p[0] * s + p[1] * c], on = x => { const k = (x - Qp[0]) / tu[0]; return [x, Qp[1] + k * tu[1]]; };
  const Lp = q.short === "p" ? L * .62 : L, Lq = q.short === "q" ? L * .62 : L, raw = { A:[-Lp, P[1]], B:[Lp, P[1]], C:on(-Lq), D:on(Lq), E:[P[0] + ext * u[0], P[1] + ext * u[1]], F:[Qp[0] - ext * u[0], Qp[1] - ext * u[1]], P, Q:Qp, M:[0, 0] }, pts = {}; Object.keys(raw).forEach(k => { pts[k] = R(raw[k]); });
  const V = q.fix ? [[-3.6, 1.98], [3.6, 1.98], [3.6, -1.98], [-3.6, -1.98]].map(R) : ["A", "B", "C", "D", "E", "F"].map(k => pts[k]), x0 = Math.min(...V.map(p => p[0])), x1 = Math.max(...V.map(p => p[0])), y0 = Math.min(...V.map(p => p[1])), y1 = Math.max(...V.map(p => p[1])), pad = o.pad == null ? 12 : o.pad, S = Math.min((W - 2 * pad) / (x1 - x0), (H - 2 * pad) / (y1 - y0), o.mx || 1e9), g = { S, W, H };
  Object.keys(pts).forEach(k => { g[k] = [W / 2 + (pts[k][0] - (x0 + x1) / 2) * S, H / 2 - (pts[k][1] - (y0 + y1) / 2) * S]; });
  g.r = o.r || clamp(S * .5, 17, 46); g.fs = o.fs || clamp(S * .34, 15, 25); g.rt = Math.min(S * .88, S * d * .47); g.rot = q.rot || 0; return g;
}
const dirA = a => [Math.cos(a * D2R), -Math.sin(a * D2R)], atA = (V, a, r) => { const e = dirA(a); return [V[0] + e[0] * r, V[1] + e[1] * r]; };
/* a sector: its corner, where it starts (turning to the left), how wide */
const sector = (V, a, z, r) => { const p = atA(V, a, r), e = atA(V, a + z, r); return `M${f2(V[0])} ${f2(V[1])}L${f2(p[0])} ${f2(p[1])}A${f2(r)} ${f2(r)} 0 ${z > 180 ? 1 : 0} 0 ${f2(e[0])} ${f2(e[1])}Z`; };
/* where its label goes: outside the arc, and clear of both arms */
function labAt(V, a, z, r, w, h){
  for(let R = r + h * .56; R < r + h * 5; R += 1.5){ const m = atA(V, a + z / 2, R), ok = [[-1, -1], [1, -1], [1, 1], [-1, 1], [0, -1], [0, 1], [1, 0], [-1, 0]].every(([i, j]) => { const x = m[0] + i * w / 2 - V[0], y = m[1] + j * h / 2 - V[1], n = Math.hypot(x, y), b = Math.atan2(-y, x) / D2R, f = ((b - a) % 360 + 360) % 360; return f > 0 && f < z && n * Math.sin(Math.min(f, 90) * D2R) > 3.5 && n * Math.sin(Math.min(z - f, 90) * D2R) > 3.5 && n > r + 2; }); if(ok) return m; }
  return Object.assign(atA(V, a + z / 2, r + h * 1.3), { bad:true });
}
const labG = (m, t, fs, c, cls) => `<text x="${f2(m[0])}" y="${f2(m[1] + fs * .35)}" font-size="${f2(fs)}" text-anchor="middle" fill="${c}" class="halo${/^[a-z]$/.test(t) ? " lv" : ""}${cls ? " " + cls : ""}"${m.bad ? ' data-bad="1"' : ""}>${t}</text>`;
const LOOK = { blue:[APC.blueF, APC.blue, APC.blueD], x:[APC.orF, APC.or, APC.orD, "5 4"], ok:[APC.grF, APC.gr, APC.gr], pu:[APC.puF, APC.pu, APC.puD], bad:[APC.redF, APC.red, APC.red], dim:["rgba(148,163,184,.14)", APC.soft, APC.tr], tap:["rgba(148,163,184,.10)", APC.soft, APC.tr, "3 4"], cur:["rgba(245,158,11,.25)", "#f59e0b", APC.am], let:["rgba(255,255,255,0)", APC.soft, APC.ink] };
/* an angle at a corner: { k, t (its label), c (a look), op, r (bigger or smaller), only: "w" the wedge, "t" its label } */
function wedG(q, g, z){
  if(z.op != null && z.op < .01) return ""; const [a0, sz] = secK(q, z.k), V = g[z.k[0] === "p" ? "P" : "Q"], a = a0 + g.rot, r = g.r * (z.r || 1), [f, c, tc, ds] = LOOK[z.c || "blue"], fs = g.fs * (z.fs || 1);
  const h = (z.only === "t" ? "" : `<path d="${z.c === "let" ? sector(V, a, sz, r).replace(/^M[^L]*L/, "M").replace(/Z$/, "") : sector(V, a, sz, r)}" fill="${z.c === "let" ? "none" : f}" stroke="${c}" stroke-width="${z.w || 2.4}" stroke-linejoin="round"${ds ? ` stroke-dasharray="${ds}"` : ""}${z.id ? ` data-k="${z.k}"` : ""}/>`) + (z.t && z.only !== "w" ? labG(labAt(V, a, sz, r, chW(z.t, fs), fs * .92), z.t, fs, tc) : "");
  return z.op != null && z.op < .995 ? `<g opacity="${f2(z.op)}">${h}</g>` : h;
}
/* the tracing. at: its corner (a point), turn: degrees turned to the left from the known angle */
function traceG(q, g, at, turn, op, o){
  o = o || {}; const [a0, sz] = secK(q, q.g), a = a0 + g.rot + turn, R = g.rt, p = atA(at, a, R), e = atA(at, a + sz, R);
  return `<g${op < .995 ? ` opacity="${f2(op)}"` : ""} class="trc"><circle cx="${f2(at[0])}" cy="${f2(at[1])}" r="${f2(R)}" fill="${APC.pap}" stroke="${o.on ? "#f59e0b" : APC.papL}" stroke-width="${o.on ? 3.4 : 1.8}"/><path d="${sector(at, a, sz, g.r * 1.26)}" fill="rgba(37,99,235,.34)"/><path d="M${f2(p[0])} ${f2(p[1])}L${f2(at[0])} ${f2(at[1])}L${f2(e[0])} ${f2(e[1])}" fill="none" stroke="${APC.blueD}" stroke-width="4.6" stroke-linejoin="round" stroke-linecap="round"/><circle cx="${f2(at[0])}" cy="${f2(at[1])}" r="5" fill="${APC.blueD}" stroke="#fff" stroke-width="1.6"/></g>`;
}
/* the lines themselves. skin: a gate, two streets */
const SKC = { road:"#cbd5e1", mid:"#475569", post:"#a16207", rail:"#ca8a04", edge:"#451a03" };
function linesG(q, g){
  const ln = (a, b, w, c, x) => `<path d="M${f2(a[0])} ${f2(a[1])}L${f2(b[0])} ${f2(b[1])}" stroke="${c}" stroke-width="${w}" stroke-linecap="round"${x || ""}/>`; let h = "";
  if(q.skin === "road"){ [["E", "F"], ["A", "B"], ["C", "D"]].forEach(([a, b]) => { h += ln(g[a], g[b], 21, SKC.road); }); [["E", "F"], ["A", "B"], ["C", "D"]].forEach(([a, b]) => { h += ln(g[a], g[b], 2.4, SKC.mid); }); }
  else if(q.skin === "gate"){ const ends = z => z.map((p, i) => [p[0] + (i ? 1 : -1) * 0, p[1]]); const [A, B] = ends([g.A, g.B]), [C, D] = ends([g.C, g.D]), up = 18; [[A, C], [B, D]].forEach(([a, b]) => { h += ln([a[0], a[1] - up], [b[0], b[1] + up], 13, SKC.post); }); h += ln(A, B, 9, SKC.rail) + ln(C, D, 9, SKC.rail) + ln(g.P, g.Q, 7, SKC.rail) + ln(A, B, 2, SKC.edge) + ln(C, D, 2, SKC.edge) + ln(g.P, g.Q, 2, SKC.edge); }
  else h += ln(g.A, g.B, 3.4, APC.ink) + ln(g.C, g.D, 3.4, APC.ink) + ln(g.E, g.F, 3.4, APC.tr);
  const pk = q.pk != null ? q.pk : q.par === false ? 0 : 1; if(pk > .5 && Math.abs(q.tilt || 0) < .6 && q.skin !== "gate") [["A", "B", 0], ["C", "D", q.tilt || 0]].forEach(([a, b, z]) => { const m = [lpM(g[a][0], g[b][0], .075), lpM(g[a][1], g[b][1], .075)], an = z + g.rot, s = clamp(g.S * .15, 7, 11), k1 = atA(m, an + 145, s), k2 = atA(m, an - 145, s); h += `<path d="M${f2(k1[0])} ${f2(k1[1])}L${f2(m[0])} ${f2(m[1])}L${f2(k2[0])} ${f2(k2[1])}" fill="none" stroke="${APC.ink}" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round" class="parM"/>`; });
  return h;
}
/* M, the middle of PQ, with its name beside the transversal, on the side with no angle in the way */
const inL = k => !!k && inS(k) && k[2] === "L", inR = k => !!k && inS(k) && k[2] === "R", sideM = q => (inL(q.g) || inL(q.x)) && !(inR(q.g) || inR(q.x)) ? -90 : 90;
const midG = (q, g, op) => op < .01 ? "" : `<g opacity="${f2(op)}"><circle cx="${f2(g.M[0])}" cy="${f2(g.M[1])}" r="5.500" fill="${APC.pu}" stroke="#fff" stroke-width="2"/>${labG(atA(g.M, q.th + g.rot + sideM(q), g.fs * .95), "M", g.fs * 1.04, APC.puD, "ui")}</g>`;
/* the F, the Z or the C that the tool shows */
function shapeG(q, g, op){
  if(op < .01 || !q.x) return ""; const pr = pairK(q.g, q.x); if( !["corr", "alt", "coint"].includes(pr)) return ""; const L = g.S * 1.15, side = k => atA(g[k[0] === "p" ? "P" : "Q"], lnA(q, k) + g.rot + (k[2] === "R" ? 0 : 180), L), up = k => atA(g[k[0] === "p" ? "P" : "Q"], q.th + g.rot + (k[1] === "U" ? 0 : 180), L * .8), s = p => `${f2(p[0])} ${f2(p[1])}`, k1 = q.g[0] === "p" ? q.g : q.x, k2 = q.g[0] === "p" ? q.x : q.g;
  const d = pr === "corr" ? k1[1] === "U" ? `M${s(up(k1))}L${s(g.Q)}` : `M${s(g.P)}L${s(up(k2))}` : `M${s(g.P)}L${s(g.Q)}`;
  return `<path d="${d}M${s(g.P)}L${s(side(k1))}M${s(g.Q)}L${s(side(k2))}" fill="none" stroke="rgba(124,58,237,.34)" stroke-width="15" stroke-linecap="round" stroke-linejoin="round" opacity="${f2(op)}"/>`;
}
/* half a turn, dotted: two angles side by side make a straight line. V, the ray it starts from, its radius */
const halfG = (V, a, r, op) => { if(op < .01) return ""; const p = atA(V, a, r), e = atA(V, a + 180, r); return `<path d="M${f2(p[0])} ${f2(p[1])}A${f2(r)} ${f2(r)} 0 0 0 ${f2(e[0])} ${f2(e[1])}" fill="none" stroke="${APC.gr}" stroke-width="4" stroke-dasharray="2 7" stroke-linecap="round" opacity="${f2(op)}"/>`; };
/* two corners that share an arm: where the straight line starts */
const lineRay = (q, k1, k2) => { const [a, s] = secK(q, k1), [b] = secK(q, k2); return ((a + s - b) % 360 + 360) % 360 < 1e-6 ? a : b; };

/* ---------- what is on the picture, from 0 to 1 ----------
   tr the tracing · tx slid along · sp turned on the spot · hf the half-turn about M · sh the F, Z or C
   ln side by side · an the answer · al all eight · pk the arrowheads (null: as in q.par) · mis the part that sticks out · m the middle, M
   th, gap, tilt: the figure itself (null: as it is in q) */
const P0A = { tr:0, tx:0, sp:0, hf:0, sh:0, ln:0, an:0, al:0, mis:0, m:0 };
function apG(q0, p, W, H, o){
  o = o || {}; p = Object.assign({}, P0A, p); const q = Object.assign({}, q0); ["th", "gap", "tilt", "pk"].forEach(k => { if(p[k] != null) q[k] = p[k]; });
  const g = apGeo(q, W, H, o), gV = g[q.g && q.g[0] === "q" ? "Q" : "P"], xV = g[q.g && q.g[0] === "q" ? "P" : "Q"], num = k => DGR(Math.round(sizeK(q, k))); let h = shapeG(q, g, p.sh) + linesG(q, g);
  if(p.al > .01) K8.forEach(k => { if(k !== q.g) h += wedG(q, g, { k, t:num(k), c:eqPair(pairK(q.g, k)) ? "blue" : "pu", op:p.al, fs:.84 }); });
  (q.W || []).forEach(z => { h += wedG(q, g, Object.assign({}, z, z.live ? { t:num(z.k) } : null, p.al > 0 ? { op:1 - p.al } : null)); });
  const top = []; if(q.g && !q.noG) top.push({ k:q.g, t:q.gT || num(q.g), c:"blue" });
  if(q.x && p.al < .5){ const xt = q.xN ? num(q.x) : q.xT || "x"; top.push({ k:q.x, t:p.an > .5 ? num(q.x) : xt, c:p.an > .5 ? "ok" : "x" }); }
  top.forEach(z => { h += wedG(q, g, Object.assign({ only:"w" }, z)); });
  if(p.tr > .01 && q.g){
    let at = [lpM(gV[0], xV[0], p.tx), lpM(gV[1], xV[1], p.tx)], tn = 180 * p.sp; if(p.hf > 0){ const v = [gV[0] - g.M[0], gV[1] - g.M[1]], b = -180 * p.hf * D2R, c = Math.cos(b), s = Math.sin(b); at = [g.M[0] + v[0] * c - v[1] * s, g.M[1] + v[0] * s + v[1] * c]; tn = 180 * p.hf; }
    h += traceG(q, g, at, tn, p.tr, o);
    if(p.mis > .01){ const dl = (q.tilt || 0) * (q.g[0] === "p" ? 1 : -1), arm = lnA(q, q.g) + g.rot + (q.g[2] === "R" ? 0 : 180) + tn; h += `<path d="${dl > 0 ? sector(at, arm, dl, g.rt * 1.34) : sector(at, arm + dl, -dl, g.rt * 1.34)}" fill="${APC.amF}" stroke="${APC.am}" stroke-width="1.4" opacity="${f2(p.mis)}"/>`; }
  }
  if(o.trace) h += traceG(q, g, o.trace.at || gV, o.trace.turn || 0, o.trace.op || 1, o.trace);
  if(p.ln > .01){ const c = mvK(q.g, q.x[0], p.hf > .5 || p.sp > .5); h += halfG(xV, lineRay(q, c, q.x) + g.rot, g.rt * 1.1, p.ln); }
  top.forEach(z => { h += wedG(q, g, Object.assign({ only:"t" }, z)); });      /* a size can be read through the paper */
  h += midG(q, g, Math.max(p.m, q.M ? 1 : 0));
  return h;
}
/* a picture for a card */
const LINE_W = q => `Two lines${q.par === false ? "" : " marked parallel"}, crossed by a third line`;
function apP(q, p, o){ o = Object.assign({ W:440, H:270 }, o || {}); return svgQ(o.W, o.H, apG(q, p || {}, o.W, o.H, o), "apP " + (o.cls || ""), o.aria || (q.g ? `${LINE_W(q)}. The blue angle is ${q.gT || DGR(Math.round(sizeK(q, q.g)))}.` : LINE_W(q)), ` style="--gw:${Math.round(o.W * (o.up || 1))}px"`); }
/* the same, closer: for a card with a lot under it */
const apC = (q, p, o) => apP(Object.assign({}, q, { len:Math.min(q.len || 2.2, 2.2) }), p, Object.assign({ W:330, H:212, fs:21, pad:9 }, o || {}));

/* ---------- the model ---------- */
const PRN = { corr:"corresponding", alt:"alternate", coint:"co-interior", vert:"vertically opposite" };
const RSN = { corr:"Corresponding angles on parallel lines are equal.", alt:"Alternate angles on parallel lines are equal.", coint:"Co-interior angles on parallel lines add to 180°.", vert:"Vertically opposite angles are equal.", line:"Angles on a straight line add to 180°." };
const WHE = { corr:["The same place at each crossing", "Both angles are in the same corner of their crossing. They are corresponding angles."], alt:["Between the lines, on opposite sides", "Both angles are between the two lines, on opposite sides of the transversal (the line that crosses them). They are alternate angles."], coint:["Between the lines, on the same side", "Both angles are between the two lines, on the same side of the transversal (the line that crosses them). They are co-interior angles."] };
const sgn = v => v > 0 ? "smaller" : "bigger", XB = `<i class="lv xB">x</i>`;
ENG.ap = mkEng({
  derive:q => ({ q, v:q.g ? sizeK(q, q.g) : 0, x:q.x ? sizeK(q, q.x) : 0, pr:q.g && q.x ? pairK(q.g, q.x) : "" }),
  steps(R, q){
    const v = Math.round(R.v), x = Math.round(R.x), pr = R.pr, par = !q.tilt, sum = !eqPair(pr), off = Math.abs(q.tilt || 0), D = {
      fig:() => ({ t:par && q.par !== false ? "Parallel lines" : par ? "Two lines, and one that crosses them" : "Are they parallel?", tip:`The blue angle is ${v}°.${q.par === false ? " Nothing on the picture says that the lines are parallel." : " The arrowheads say that the lines are parallel."}`, sc:{} }),
      shape:() => WHE[pr] ? { t:WHE[pr][0], tip:WHE[pr][1], dur:900, sc:{ sh:1 } } : null,
      trace:() => ({ t:"Trace it", dur:700, tip:"Put tracing paper on the blue angle, and copy it.", sc:{ tr:1 } }),
      slide:() => ({ t:"Slide it", dur:1500, tip:par ? "Slide the tracing along the transversal to the other crossing. The lines are parallel, so its arms lie along the lines again." : "Slide the tracing along the transversal to the other crossing. One arm doesn’t lie along the line.", sc:{ tr:1, tx:1 } }),
      spot:() => ({ t:"Turn it on the spot", dur:1500, tip:"A half-turn about its corner takes each arm to the other side. It lands on the angle that is vertically opposite.", sc:{ tr:1, tx:1, sp:1 } }),
      spotP:() => ({ t:"Turn it on the spot", dur:1500, tip:"A half-turn about its corner takes each arm to the other side. It lands on the angle that is vertically opposite.", sc:{ tr:1, sp:1 } }),
      mid:() => ({ t:"Find the middle, M", dur:600, tip:"M is halfway between the two crossings.", sc:{ tr:1, m:1 } }),
      half:() => ({ t:"A half-turn about M", dur:1900, tip:par ? "A half-turn about M takes each crossing to the other one, and each line to the other line. The tracing fits." : "The tracing lands on the other crossing, but one arm doesn’t lie along the line.", sc:{ tr:1, m:1, hf:1 } }),
      line:() => ({ t:"Side by side", dur:800, tip:`The tracing and ${XB} make a straight line, so together they are 180°.`, sc:{ tr:1, tx:1, ln:1 } }),
      ans:() => ({ t:sum ? "So they add to 180°" : "So they are equal", dur:600, tip:sum ? `${XB} = 180° − ${v}° = ${x}°. ${RSN[pr] || ""}` : `${XB} = ${x}°. ${RSN[pr] || "The tracing fits exactly, so they are the same size."}`, sc:sum ? { tr:.55, tx:1, ln:1, an:1 } : (q.seq.includes("half") ? { tr:.45, m:1, hf:1, an:1 } : q.seq.includes("spot") ? { tr:.45, tx:1, sp:1, an:1 } : q.seq.includes("spotP") ? { tr:.45, sp:1, an:1 } : { tr:.45, tx:1, an:1 }) }),
      mis:() => ({ t:sum ? "Not quite a straight line" : "It doesn’t fit", dur:800, tip:sum ? `${v + x < 180 ? `There is a gap of ${off}°` : `They overlap by ${off}°`}, because ${v}° + ${x}° = ${v + x}°. The two lines aren’t parallel.` : `The tracing is ${off}° ${x < v ? "too big" : "too small"} for ${XB}. The two lines aren’t parallel.`, sc:q.seq.includes("half") ? { tr:1, m:1, hf:1, mis:1 } : { tr:1, tx:1, mis:1 } }),
      eight:() => ({ t:par && !q.tilt2 ? "Only two sizes" : "Four sizes", dur:900, tip:par && !q.tilt2 ? `Four angles are ${v}° and four are ${180 - v}°. Any two of different sizes add to 180°.` : (w => `At one crossing they are ${v}° and ${180 - v}°. At the other they are ${w}° and ${180 - w}°.`)(Math.round(sizeK(q.tilt2 ? Object.assign({}, q, { tilt:q.tilt2 }) : q, corrK(q.g)))), sc:{ al:1 } }),
      turn:() => ({ t:"Turn the transversal", dur:1700, tip:q.turnW || "", sc:{ th:q.th2 } }),
      far:() => ({ t:"Move the line away", dur:1700, tip:"The lines are still parallel, and the transversal hasn’t turned. The slide is longer, and the tracing still fits.", sc:{ gap:q.gap2 } }),
      lean:() => ({ t:"Turn the lower line", dur:1500, tip:q.leanW || "Only the angles at that crossing change.", sc:{ tilt:q.tilt2, pk:q.tilt2 === 0 ? 1 : 0 } })
    };
    let last = {}; return q.seq.map(k => { const z = D[k](); if(!z) return null; z.id = k; if(q.keep) z.sc = Object.assign({}, last, z.sc); last = z.sc; if(q.say && q.say[k]) z.tip = q.say[k]; if(q.sayT && q.sayT[k]) z.t = q.sayT[k]; return z; }).filter(Boolean);
  },
  draw(R, cur, prev, pr, G){
    const q = R.q, base = { th:q.th, gap:q.gap || .94, tilt:q.tilt || 0, pk:q.par === false ? 0 : 1 }, B = Object.assign({}, P0A, base, cur.sc); let p = B;
    if(pr < 1 && prev){ const A = Object.assign({}, P0A, base, prev.sc), e = easeM(clamp(pr, 0, 1)); p = {}; if(!A.tr && B.tr) ["tx", "sp", "hf"].forEach(k => { A[k] = B[k]; }); if(A.tr && !B.tr) ["tx", "sp", "hf"].forEach(k => { B[k] = A[k]; }); Object.keys(B).forEach(k => { p[k] = lpM(A[k], B[k], e); }); }
    return apG(q, p, G.W, G.H, { pad:16, mx:104 });
  }
});
/* =====================================================================
   AN ANSWER THAT IS MADE ON THE FIGURE (step type "an")
     trace  a tracing of the blue angle: slide it (drag it, or press Slide),
            give it a half-turn about M, or turn it on the spot. goal:
            "on" exactly on x · "by" beside x, to make a straight line ·
            null: it is there to try things with, and isn’t marked
     tap    choose corners: s.sol is the set that is right
     turn   turn the transversal, or the lower line, a degree at a time
   A step can have lines under it as well (rows: a choice, or a number),
   as in a form. What is made is tested, never compared with ours.
   ===================================================================== */
const ANW = 440, ANH = 272;
const ANQ = (o, z) => {
  const it = itemOf(o, stepOf(o.cat, "an", Object.assign({ why:o.why, rows:[], picks:{}, H:ANH, tip:o.tip || "" }, z))), s = it.steps[0]; s.fields = s.rows.map(r => r.field || null); s.vals = s.rows.map(() => ""); it.calc = false;
  if(s.mode === "trace") Object.assign(s, { at:s.q.g[0], rot:0, xy:null, moved:false }); if(s.mode === "tap") s.on = new Set(); if(s.mode === "turn") s.v0 = s.v; return it;
};
/* the figure of a “turn” question, as it is now */
const figNow = (s, v) => Object.assign({}, s.q, { fix:true }, s.what === "line" ? { tilt:v } : { th:v });
const whereT = s => s.at ? mvK(s.q.g, s.at, s.rot) : null;
function anIn(s){
  const done = isDone(s), ok = !!s.last, bad = !done && s.mk, W = ANW, H = s.H; let h = "", q = s.q;
  if(s.mode === "trace"){
    const g = apGeo(q, W, H, { pad:16 }); s.geo = g; const P = z => g[z === "p" ? "P" : "Q"], end = done && !ok && s.goal ? s.end : null;
    h = apG(q, { m:s.noM ? 0 : 1, an:done && s.goal ? 1 : 0 }, W, H, { pad:16, trace:{ at:end ? P(end[0]) : s.xy || P(s.at), turn:end ? 180 * end[1] : 180 * s.rot + (s.tw || 0), op:done ? .7 : 1, on:s.focus && !done } });
  } else if(s.mode === "tap"){
    const g = apGeo(q, W, H, { pad:16 }); s.geo = g; const W1 = K8.filter(k => k !== q.g).map(k => { const on = s.on.has(k), sol = s.sol.has(k); return { k, id:1, t:done && sol && !s.noT ? DGR(Math.round(sizeK(q, k))) : "", c:done ? sol ? "ok" : "tap" : on ? bad && !sol ? "bad" : "pu" : "tap", r:1.12 }; });
    h = apG(Object.assign({}, q, { W:W1 }), {}, W, H, { pad:16 }); if(s.cur && !done) h += wedG(q, g, { k:s.cur, c:"cur", r:1.5 });
  } else {
    const v = done && !ok ? s.end : s.v, q1 = figNow(s, v), g = apGeo(q1, W, H, { pad:10 }); s.geo = g; q = q1;
    h = apG(Object.assign({}, q1, { W:(s.W || []).map(z => Object.assign({}, z, { live:z.live || done })) }), { an:done ? 1 : 0 }, W, H, { pad:10 });
    if(!done){ const a = s.what === "line" ? v + g.rot : v + g.rot, c = s.what === "line" ? g.Q : g.M, hp = s.what === "line" ? atA(c, a, g.S * 3.05) : g.E; s.hp = hp; h += `<circle cx="${f2(hp[0])}" cy="${f2(hp[1])}" r="13" fill="#fff" stroke="${s.focus ? "#f59e0b" : APC.blue}" stroke-width="3.4" class="hdlT"/><path d="M${f2(hp[0] - 6)} ${f2(hp[1])}h12M${f2(hp[0] - 3)} ${f2(hp[1] - 3.5)}l-3.500 3.500l3.500 3.500M${f2(hp[0] + 3)} ${f2(hp[1] - 3.5)}l3.500 3.500l-3.500 3.500" fill="none" stroke="${APC.blue}" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" transform="rotate(${f2(-(a - 90))} ${f2(hp[0])} ${f2(hp[1])})"/>`; }
  }
  const al = { trace:"The figure, with a tracing of the blue angle on it. Use the buttons below to move it. The arrow keys slide it, and the space bar turns it on the spot.", tap:"The figure. Use the arrow keys to move from one angle to the next, and the space bar to choose it.", turn:"The figure. Use the left and right arrow keys to turn the line." }[s.mode];
  return `<svg class="pcPic apP anS m-${s.mode}" id="anS" viewBox="0 0 ${W} ${H}" tabindex="${done ? -1 : 0}" role="application" aria-label="${al}">${h}</svg>`;
}
const anB = (k, t, ico, off) => `<button type="button" class="anB" data-an="${k}"${off ? " disabled" : ""}>${ico ? `<span class="anI" aria-hidden="true">${ico}</span>` : ""}<span>${t}</span></button>`;
const ICM = { slide:`<svg viewBox="0 0 24 24" width="19" height="19"><path d="M17 4L7 20M17 4l-5.500 1.200M17 4l1.200 5.500M7 20l-1.200-5.500M7 20l5.500-1.200" fill="none" stroke="currentColor" stroke-width="2.200" stroke-linecap="round" stroke-linejoin="round"/></svg>`, half:`<svg viewBox="0 0 24 24" width="19" height="19"><path d="M5 15a7.500 7.500 0 0 1 14-3M19 5v7h-7" fill="none" stroke="currentColor" stroke-width="2.200" stroke-linecap="round" stroke-linejoin="round"/><circle cx="12" cy="17.500" r="2.300" fill="currentColor"/></svg>`, spot:`<svg viewBox="0 0 24 24" width="19" height="19"><path d="M6.200 17a8 8 0 1 1 11.600 0M17.800 17v-5.200M17.800 17h-5.200" fill="none" stroke="currentColor" stroke-width="2.200" stroke-linecap="round" stroke-linejoin="round"/></svg>` };
const MVN = { slide:"slide", half:"half-turn about M", spot:"half-turn on the spot" };
function anCt(s){
  if(isDone(s)) return s.mode === "trace" && !s.goal ? "" : "";
  if(s.mode === "trace"){ const L = (s.log || []), m = L.length ? `${L.map(k => MVN[k]).join(", then ")}` : s.goal ? "Drag the tracing, or use the buttons." : "Try it: drag the tracing, or use the buttons."; return `<div class="anR">${anB("slide", "Slide it", ICM.slide)}${s.noM ? "" : anB("half", "Half-turn about M", ICM.half)}${s.noS ? "" : anB("spot", "Turn on the spot", ICM.spot)}${anB("home", "Start again", "", !s.moved)}</div><div class="anM" aria-live="polite">${L.length ? "Your moves: " : ""}${m}${L.length ? "." : ""}</div>`; }
  if(s.mode === "tap") return `<div class="plotF"><span id="anMs" aria-live="polite">${s.on.size ? `${s.on.size} chosen.` : "Click the angles. Click again to take one away."}</span><button type="button" class="plotX" data-an="clear"${s.on.size ? "" : " disabled"}>Clear</button></div>`;
  const st = (d, t) => `<button type="button" class="anT" data-an="t${d}" aria-label="${d < 0 ? "Turn it to the right" : "Turn it to the left"}, ${Math.abs(d)} degree${Math.abs(d) === 1 ? "" : "s"}">${t}</button>`;
  return `<div class="anR tn">${st(5, "↺ 5°")}${st(1, "↺ 1°")}<span class="anL">${s.what === "line" ? "Turn the lower line" : "Turn the transversal"}</span>${st(-1, "1° ↻")}${st(-5, "5° ↻")}</div>`;
}
const anHTML = (it, s) => `<div class="plotQ anQ m-${s.mode}${isDone(s) ? " done" : ""}${s.rows.length ? " wR" : ""}" id="anQ"><div id="anBx">${anIn(s)}</div><div id="anCx">${anCt(s)}</div></div>${s.rows.length ? formHTML(it, s) : ""}`;
function bindAn(it, s){
  const box = $("anQ"), draw = (k, svgOnly) => { $("anBx").innerHTML = anIn(s); if(!svgOnly) $("anCx").innerHTML = anCt(s); if(k === "svg") $("anS").focus({ preventScroll:true }); else if(k){ const e = box.querySelector(`[data-an="${k}"]`); if(e && !e.disabled) e.focus({ preventScroll:true }); } };
  const at = e => { const v = $("anS"), r = v.getBoundingClientRect(), b = v.viewBox.baseVal, z = Math.min(r.width / b.width, r.height / b.height); return [(e.clientX - r.left - (r.width - b.width * z) / 2) / z, (e.clientY - r.top - (r.height - b.height * z) / 2) / z, z]; };
  const PT_ = v => s.geo[v === "p" ? "P" : "Q"], near = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]), B = $("anBx"), log = k => { s.log = (s.log || []).concat(k).slice(-4); s.moved = true; };
  let D = null, raf1 = 0;
  const glide = (from, to, tn, fin) => { cancelAnimationFrame(raf1); if(reduceMotion){ fin(); return; } const t0 = performance.now(), M_ = s.geo.M; s.busy = true; const go = now => { if(!document.body.contains(box)) return; const t = clamp((now - t0) / (tn ? 900 : 620), 0, 1), e = easeM(t); if(tn === "M"){ const v = [from[0] - M_[0], from[1] - M_[1]], b = -Math.PI * e, c = Math.cos(b), z = Math.sin(b); s.xy = [M_[0] + v[0] * c - v[1] * z, M_[1] + v[0] * z + v[1] * c]; s.tw = 180 * e; } else { s.xy = [lpM(from[0], to[0], e), lpM(from[1], to[1], e)]; s.tw = tn ? 180 * e : 0; } if(t < 1){ draw(null, true); raf1 = requestAnimationFrame(go); } else { s.busy = false; s.tw = 0; fin(); } }; raf1 = requestAnimationFrame(go); };
  const land = (v, rot, k) => { s.at = v; s.rot = rot; s.xy = null; s.tw = 0; draw(k); };
  const move = (k, foc) => { if(s.busy || isDone(s)) return; s.mk = null; const v = s.at || (near(s.xy, PT_("p")) < near(s.xy, PT_("q")) ? "p" : "q"), from = s.xy || PT_(v); if(k === "home"){ s.log = []; s.moved = false; land(s.q.g[0], 0, foc ? "slide" : null); return; } log(k); $("anCx").innerHTML = anCt(s); const f = foc === "svg" ? "svg" : foc ? k : null; s.xy = from.slice(); s.at = null; if(k === "slide") glide(from, PT_(oV(v)), 0, () => land(oV(v), s.rot, f)); else if(k === "half") glide(from, null, "M", () => land(oV(v), 1 - s.rot, f)); else glide(from, from, 1, () => land(v, 1 - s.rot, f)); };
  const setV = v => { const [a, b] = s.lim, n = clamp(Math.round(v), a, b); if(n === s.v) return; s.v = n; s.mk = null; draw(null, true); };
  const tapK = k => { s.mk = null; if(s.on.has(k)) s.on.delete(k); else s.on.add(k); };
  B.addEventListener("pointerdown", e => {
    if(isDone(s) || e.button || s.busy) return; const p = at(e), g = s.geo; s.focus = false;
    if(s.mode === "trace"){ const c = s.xy || PT_(s.at); if(near(p, c) > g.rt + 12) return; e.preventDefault(); s.mk = null; D = { o:[c[0] - p[0], c[1] - p[1]], from:s.at, go:false, p0:p }; }
    else if(s.mode === "tap"){ let best = null; K8.forEach(k => { if(k === s.q.g) return; const [a, z] = secK(s.q, k), V = g[k[0] === "p" ? "P" : "Q"], n = near(p, V), b = Math.atan2(V[1] - p[1], p[0] - V[0]) / D2R, f = ((b - a - g.rot) % 360 + 360) % 360; if(n > 3 && n < g.r * 2.1 && f < z && (!best || n < best[1])) best = [k, n]; }); if(!best) return; e.preventDefault(); s.cur = null; tapK(best[0]); draw(); return; }
    else { if(near(p, s.hp) > 40) return; e.preventDefault(); D = { turn:true }; }
    try{ B.setPointerCapture(e.pointerId); } catch(x){}
  });
  B.addEventListener("pointermove", e => {
    if(!D) return; const p = at(e), g = s.geo;
    if(D.turn){ const c = s.what === "line" ? g.Q : g.M; let a = Math.atan2(c[1] - p[1], p[0] - c[0]) / D2R - g.rot; a = ((a % 360) + 360) % 360; if(s.what === "line"){ if(a > 180) a -= 360; } else if(a > 270) a -= 360; setV(a); return; }
    if(!D.go && near(p, D.p0) < 3) return; D.go = true; const c = [p[0] + D.o[0], p[1] + D.o[1]], v = near(c, g.P) < 15 ? "p" : near(c, g.Q) < 15 ? "q" : null; s.moved = true; if(v){ s.at = v; s.xy = null; } else { s.at = null; s.xy = [clamp(c[0], 6, ANW - 6), clamp(c[1], 6, s.H - 6)]; } draw(null, true);
  });
  const up = () => { if(!D) return; const d = D; D = null; if(d.turn){ draw(); return; } if(!d.go) return; if(!s.at){ const v = near(s.xy, s.geo.P) < near(s.xy, s.geo.Q) ? "p" : "q"; if(near(s.xy, PT_(v)) < 46){ s.at = v; s.xy = null; } } if(s.at && s.at !== d.from) log("slide"); draw(); };
  ["pointerup", "pointercancel"].forEach(t => B.addEventListener(t, up));
  B.addEventListener("focusin", () => { if(!s.focus && $("anS").matches(":focus-visible")){ s.focus = true; } });
  B.addEventListener("keydown", e => {
    if(isDone(s)) return; const ar = { ArrowLeft:-1, ArrowUp:-1, ArrowRight:1, ArrowDown:1 }[e.key];
    if(e.key === "Enter"){ e.preventDefault(); check(); return; }
    if(s.mode === "trace"){ if(ar){ e.preventDefault(); s.focus = true; move("slide", "svg"); } else if(e.key === " " && !s.noS){ e.preventDefault(); s.focus = true; move("spot", "svg"); } }
    else if(s.mode === "tap"){ const L = K8.filter(k => k !== s.q.g); if(ar){ e.preventDefault(); const i = L.indexOf(s.cur); s.cur = L[i < 0 ? 0 : (i + ar + L.length) % L.length]; draw("svg"); } else if(e.key === " " && s.cur){ e.preventDefault(); tapK(s.cur); draw("svg"); } }
    else if(ar){ e.preventDefault(); s.focus = true; setV(s.v - ar); $("anS").focus({ preventScroll:true }); }
  });
  $("anCx").addEventListener("click", e => { const b = e.target.closest("[data-an]"); if(!b || b.disabled || isDone(s)) return; const k = b.dataset.an; if(k === "clear"){ s.on = new Set(); s.cur = null; s.mk = null; draw(); } else if(k[0] === "t" && s.mode === "turn"){ setV(s.v + +k.slice(1)); draw(k); } else move(k, true); });
}
const typL = L => L.length > 1 ? `${L.slice(0, -1).join(", ")} and ${L[L.length - 1]}` : L[0];
function markAn(it, s){
  const bad = m => { s.mk = 1; return { ok:false, fix:`${m ? m + " " : ""}${s.why()}` }; }, q = s.q; let mb = null;
  if(s.busy) return { invalid:"Wait for the tracing to land." };
  if(s.mode === "trace" && s.must && !s.moved) return { invalid:`Move the tracing to ${XB} first, and look along its arms.` };
  if(s.mode === "trace" && s.goal){
    if(!s.at) return { invalid:"Put the corner of the tracing on one of the crossings first." };
    if(!s.moved) return { invalid:"Move the tracing first." }; const k = whereT(s), v = Math.round(sizeK(q, q.g));
    if(s.goal === "on"){ if(k !== q.x){ const r = pairK(k, q.x); mb = k === q.g ? `The tracing is back where it started.` : k[0] !== q.x[0] ? `The tracing isn’t at the crossing where ${XB} is yet.` : r === "vert" ? `The tracing is on the angle opposite ${XB}.` : `The tracing is beside ${XB}, not on it.`; } }
    else { if(k[0] !== q.x[0]) mb = `The tracing isn’t at the crossing where ${XB} is yet.`; else if(pairK(k, q.x) !== "line") mb = `The tracing isn’t beside ${XB}.`; }
  }
  if(s.mode === "tap"){ if(!s.on.size) return { invalid:"Choose an angle first." }; const more = [...s.on].filter(k => !s.sol.has(k)), less = [...s.sol].filter(k => !s.on.has(k)); if(more.length || less.length) mb = s.say ? s.say(more, less) : more.length ? `${more.length === 1 ? "One of those isn’t" : `${cap(wordN(more.length))} of those aren’t`} right.` : `Those are right, but there ${less.length === 1 ? "is one more" : `are ${wordN(less.length)} more`}.`; }
  if(s.mode === "turn"){ if(s.v === s.v0) return { invalid:`Turn ${s.what === "line" ? "the lower line" : "the transversal"} first: drag the white handle, or use the buttons.` }; const c = s.chk(s.v); if(c !== true) mb = c || " "; }
  if(!s.rows.length) return mb ? bad(mb.trim()) : { ok:true, marks:[true] };
  const f = markForm(it, s); if(f.invalid || f.nudge && !mb) return f; if(mb){ s.mk = 1; return { ok:false, marks:f.marks, fix:`${mb.trim()} ${s.why()}` }; } return f;
}
/* =====================================================================
   PARALLEL LINES: SLIDE, TURN, EXPLAIN — THE QUESTIONS (MA4-ANG-C-01)
   ===================================================================== */
let usedM = [];
const until = (f, ok, n) => { for(let i = 0; i < (n || 3000); i++){ const z = f(); if(z && (!ok || ok(z))) return z; } return null; };
const X = XB, VX = s => `<i class="lv">${s}</i>`, DGU = (ans, L, o) => Fn(ans, Object.assign({ unit:"°", w:"dg" }, o || {}), L);
/* the sizes for this level, never close to a right angle, never the same one twice on a paper */
const thR = (level, lo, hi) => { const five = level === "sweet"; for(let i = 0; i < 400; i++){ let t = rnd(lo || 42, hi || 138); if(five) t = Math.round(t / 5) * 5; if(Math.abs(t - 90) < 9) continue; const k = Math.min(t, 180 - t); if(i < 300 && usedM.includes(k)) continue; usedM.push(k); return t; } return 62; };
const rotR = level => lvAt(level, [0, pick([-1, 1]) * rnd(6, 16), pick([-1, 1]) * rnd(10, 26), pick([-1, 1]) * rnd(12, 32)]);
const PAIRX = { corr:K8.map(k => [k, corrK(k)]), alt:["pLL", "pLR", "qUL", "qUR"].map(k => [k, oV(k[0]) + OPQ[k.slice(1)]]), out:["pUL", "pUR", "qLL", "qLR"].map(k => [k, oV(k[0]) + OPQ[k.slice(1)]]), coint:[["pLL", "qUL"], ["pLR", "qUR"], ["qUL", "pLL"], ["qUR", "pLR"]], vert:K8.map(k => [k, oppK(k)]), mix:[["pUL", "qLL"], ["pUR", "qLR"], ["qLL", "pUL"], ["qLR", "pUR"]] };
const SEQP = { corr:["fig", "shape", "trace", "slide", "ans"], alt:["fig", "shape", "trace", "mid", "half", "ans"], out:["fig", "trace", "mid", "half", "ans"], coint:["fig", "shape", "trace", "slide", "line", "ans"], vert:["fig", "trace", "spotP", "ans"], mix:["fig", "trace", "slide", "line", "ans"] };
/* a figure with a known angle and x. o: tilt, rot, par, gap … */
const figA = (level, type, o) => { const [g, x] = pick(PAIRX[type]); return Object.assign({ th:thR(level), tilt:0, rot:rotR(level), g, x, ty:type }, o || {}); };
const vG = q => Math.round(sizeK(q, q.g)), vX = q => Math.round(sizeK(q, q.x)), tiltR = () => pick([-1, 1]) * rnd(6, 10);
/* another one of the same kind on the board, and this one’s own once it is checked */
const exA = (level, q, o, seq) => { o = o || {}; const ty = o.ty || q.ty, e = Object.assign(figA(level === "spicy" ? "medium" : level, ty, { rot:0, par:q.par }), o.ex || {}); return Object.assign({ eng:"ap", mq:Object.assign({ tab:1, seq:SEQP[ty] }, e), view:"Another one", view2:"The figure", start:"fig", stop:"last", land:"ans", same:false, mq2:Object.assign({ tab:1, seq:seq || SEQP[q.ty] }, q) }, o.more || {}); };
/* this question’s own figure, up to the step that would answer it */
const ownA = (q, seq, stop, o) => Object.assign({ eng:"ap", mq:Object.assign({ tab:1, seq }, q), view:"The figure", start:"fig", stop:stop || "fig", land:seq[seq.length - 1], same:true }, o || {});
const PARW = "The lines are parallel. ";
const whyP = q => { const v = vG(q), x = vX(q); return { corr:`The slide puts the tracing exactly on ${X}, so ${X} = ${x}°. ${RSN.corr}`, alt:`A half-turn about M puts the tracing exactly on ${X}, so ${X} = ${x}°. ${RSN.alt}`, out:`A half-turn about M puts the tracing exactly on ${X}, so ${X} = ${x}°. (A slide, and then a turn on the spot, does it too.)`, vert:`A half-turn on the spot puts the tracing exactly on ${X}, so ${X} = ${x}°. ${RSN.vert}`, coint:`The slide puts the tracing beside ${X}. Together they make a straight line, so ${X} = 180° − ${v}° = ${x}°. ${RSN.coint}`, mix:`The slide puts the tracing beside ${X}. Together they make a straight line, so ${X} = 180° − ${v}° = ${x}°.` }[q.ty]; };
/* the usual slips in finding x */
const slX = q => { const v = vG(q), eq = eqPair(pairK(q.g, q.x)); return eq ? [[180 - v, `Think of the tracing: it fits exactly on ${X}. What does that say about its size?`], [Math.abs(90 - v), "There is no right angle here."]] : [[v, `The tracing doesn’t fit on ${X}: it sits beside it.`], [Math.abs(90 - v), "Side by side they make a straight line, not a right angle."], [360 - v, "Side by side they make a straight line. That is half a turn."]]; };

/* ---------- move the tracing onto x ---------- */
const apCover = ty => level => {
  if(level === "spicy"){ const q = figA(level, pick(["alt", "alt", "out"])), v = vG(q); return ANQ(Object.assign({ cat:"ap-move", key:"noM", sig:q.g + q.th, q:`${PARW}Put the tracing exactly on ${X}. This time there is <b>no</b> half-turn about M.`, why:() => `Slide it: it lands on the angle that matches it. Turn it on the spot: it lands on the opposite one, and that is ${X}. So ${X} = ${v}°, and nobody has to measure it.` }, exA(level, q, null, ["fig", "trace", "slide", "spot", "ans"])), { mode:"trace", goal:"on", q, noM:true, end:[q.x[0], 1], rows:[rowPick("Which two facts does that use?", [["corresponding, and vertically opposite"], ["alternate, and a straight line", "Alternate angles are what we want to show. Which facts take the tracing there?"], ["co-interior, and vertically opposite", "The tracing lands on angles of its own size both times. Co-interior angles sit beside each other instead."]])] }); }
  const t = typeof ty === "string" ? ty : pick(["corr", "alt", "alt", "out", "vert"]), q = figA(level, t), num = level !== "sweet", v = vG(q);
  return ANQ(Object.assign({ cat:"ap-move", key:"on" + t, sig:q.g + q.th, q:`${PARW}There is a tracing on the blue angle. Move it so that it covers ${X} exactly.${num ? ` Then write the size of ${X}.` : ""}`, why:() => whyP(q) }, exA(level, q)), { mode:"trace", goal:"on", q, end:[q.x[0], t === "corr" ? 0 : 1], rows:num ? [rowF(`${X} is`, DGU(vX(q), slX(q)))] : [] });
};
/* beside x, to make a straight line */
const apBeside = level => { const q = figA(level, "coint"); return ANQ(Object.assign({ cat:"ap-line", key:"beside", sig:q.g + q.th, q:`${PARW}Move the tracing so that it and ${X} make a straight line together. Then write the size of ${X}.`, why:() => whyP(q) }, exA(level, q)), { mode:"trace", goal:"by", q, end:[q.x[0], 0], rows:[rowF(`${X} is`, DGU(vX(q), slX(q)))] }); };
const apLineS = level => { const q = figA(level, "coint", { rot:0 }), v = vG(q); return FORMQ(Object.assign({ cat:"ap-line", key:"lineS", sig:q.g + q.th, pic:apP(q, { tr:1, tx:1 }, { H:250, aria:`Two parallel lines, crossed by a third line. A tracing of the ${v} degree angle has been slid to the other crossing. It sits beside x.` }), q:`${PARW}A tracing of the blue angle has been slid to the other crossing. It sits beside ${X}.`, why:() => `They make a straight line, and that is 180°. So ${X} = 180° − ${v}° = ${vX(q)}°.` }, exA(level, q)), [rowPick(`The tracing and ${X} make`, [["a straight line"], ["a right angle", "Look at the two of them together. A right angle is a square corner."], ["a full turn", "They only fill one side of the line. A full turn goes all the way round."]]), rowF(`${X} is`, DGU(vX(q), slX(q)))]); };
/* which move? */
const apWhich = level => { const t = pick(["corr", "alt", "coint"]), lo = level === "sweet", q = figA(level, t, { M:true }), S_ = lo ? "Slide it along the line that crosses them" : "Slide it along the transversal", H_ = "Give it a half-turn about M", N_1 = `Neither of them: it lands beside ${X}`;
  const L = { corr:[[S_], [H_, `A half-turn takes it to the other crossing, but to the angle opposite ${X}.`], [N_1, "One of the moves does it. Picture the tracing at the other crossing."]], alt:[[H_], [S_, `The slide takes it to the other crossing, but to the angle opposite ${X}.`], [N_1, "One of the moves does it. Picture the tracing the other way up."]], coint:[[N_1], [S_, `The slide takes it to the other crossing, beside ${X}.`], [H_, `The half-turn takes it to the other crossing, beside ${X}.`]] }[t];
  return CH(Object.assign({ cat:"ap-move", key:"which" + t, sig:q.g + q.th, pic:apC(q), q:`${PARW}Which move puts a tracing of the blue angle exactly on ${X}?`, why:() => t === "coint" ? `Both moves put it beside ${X}, to make a straight line. ${RSN.coint}` : whyP(q) }, exA(level, q, { ty:pick(["corr", "alt", "coint"].filter(z => z !== t)) })), L, 3); };
/* in which picture …? */
const apPic = level => { const t = pick(["corr", "alt", "coint"]), others = shuffle(["corr", "alt", "coint"].filter(z => z !== t)), sm = z => { const q = figA(level === "sweet" ? "sweet" : "mild", z, { rot:level === "sweet" ? 0 : rotR("mild"), M:t === "alt", gT:" ", len:2.05 }); return { q, svg:apP(q, {}, { W:232, H:188, pad:7, fs:21, aria:`Two parallel lines and a third line, with a blue angle and x` }), name:`the blue angle and x are ${PRN[z]}` }; };
  const A = [t, ...others, "vert"].map(sm), W1 = z => ({ corr:"There, a slide puts it exactly on x.", alt:"There, a half-turn about the middle puts it on x. A slide puts it on the angle opposite x.", coint:"There, it sits beside x, to make a straight line.", vert:"There, x is at the same crossing. The tracing doesn’t have to leave it." }[z]).replace(/\bx\b/g, X);
  return CH(Object.assign({ cat:"ap-name", key:"pic" + t, gph:true, sig:A.map(z => z.q.g + z.q.th).join(), q:{ corr:`${PARW}In which picture does a <b>slide</b> put the blue angle exactly on ${X}?`, alt:`${PARW}In which picture does a <b>half-turn about M</b> put the blue angle exactly on ${X}?`, coint:`${PARW}In which picture does a slide put the blue angle <b>beside</b> ${X}, to make a straight line?` }[t], why:() => ({ corr:"They are corresponding angles: the same place at each crossing.", alt:"They are alternate angles: between the lines, on opposite sides of the transversal.", coint:"They are co-interior angles: between the lines, on the same side of the transversal." }[t]) }, exA(level, A[0].q, { ty:others[0] })), [[{ svg:A[0].svg, name:A[0].name }], ...others.concat(level === "sweet" ? [] : ["vert"]).map((z, i) => [{ svg:A[i + 1].svg, name:A[i + 1].name }, W1(z)])], 4); };
/* the names, and what the tracing does */
const apNameM = level => { const q = figA(level, pick(["corr", "alt", "coint"])), v = vG(q), t = q.ty, NM = { corr:"corresponding", alt:"alternate", coint:"co-interior" }, MV = { corr:"slide: it fits", alt:"half-turn: it fits", coint:`slide: beside ${X}` };
  return FORMQ(Object.assign({ cat:"ap-name", key:"names" + t, sig:q.g + q.th, pic:apC(q), q:`${PARW}Finish the three lines about the blue angle and ${X}.`, why:() => `${WHE[t][1].replace(/^Both angles are/, "They are both").replace(/ \(the line that crosses them\)/, "").replace(/ They are (corresponding|alternate|co-interior) angles\.$/, `: ${NM[t]} angles.`).replace(/\.:/, ":")} ${whyP(q)}` }, exA(level, q, { ty:pick(["corr", "alt", "coint"].filter(z => z !== t)) })), [rowOrd("They are", ["corr", "alt", "coint"].map(k => [NM[k], k === t ? null : `${cap(NM[k])} angles are ${{ corr:"in the same place at each crossing", alt:"between the lines, on opposite sides", coint:"between the lines, on the same side" }[k]}.`]), ["corr", "alt", "coint"].indexOf(t)), rowOrd("The move", ["corr", "alt", "coint"].map(k => [MV[k], k === t ? null : `Picture the tracing at the other crossing. Is it on ${X}, opposite it, or beside it?`]), ["corr", "alt", "coint"].indexOf(t)), rowF(`${X} is`, DGU(vX(q), slX(q)))]); };

/* ---------- every angle of one size ---------- */
const apTap = level => {
  if(level === "medium"){ const q = Object.assign(figA(level, "corr"), { x:null, tilt:tiltR(), par:false }), v = vG(q), o = oppK(q.g), w = Math.round(sizeK(q, corrK(q.g))); return ANQ(Object.assign({ cat:"ap-tap", key:"tapNo", sig:q.g + q.th + q.tilt, q:`These lines are <b>not</b> parallel. Choose every angle that is ${v}°.`, why:() => `Only the angle opposite it is ${v}°. The lines aren’t parallel, so a tracing doesn’t fit at the other crossing: the angles there are ${w}° and ${180 - w}°.` }, ownA(Object.assign({}, q, { x:corrK(q.g), xT:" ", say:{ mis:`The tracing is ${Math.abs(q.tilt)}° ${w < v ? "too big" : "too small"} for the angle there. The two lines aren’t parallel.` } }), ["fig", "trace", "slide", "mis", "eight"], "slide")), { mode:"tap", q, sol:new Set([o]), say:(more, less) => more.some(k => k[0] !== q.g[0]) ? "Slide a tracing to the other crossing: it doesn’t fit there." : more.length ? "The angles beside the blue one make a straight line with it." : "" }); }
  if(level === "spicy"){ const q = Object.assign(figA(level, "corr", { g:pick(["pUR", "pUL", "pLL", "pLR"]) }), { x:null, rot:pick([-1, 1]) * rnd(4, 14) }), v = vG(q), t2 = tiltR(); return ANQ(Object.assign({ cat:"ap-tap", key:"tapTurn", sig:q.g + q.th, q:`${PARW}The <b>lower</b> line is going to turn a little about its crossing. Choose every other angle that will still be ${v}°.`, why:() => `The upper crossing doesn’t change, so the angle opposite the blue one is still ${v}°. All four angles at the lower crossing change.` }, ownA(Object.assign({}, q, { tilt2:t2, x:null, keep:true, leanW:"Only the angles at that crossing change. The two crossings aren’t copies of each other any more." }), ["fig", "lean", "eight"], "fig", { after:true })), { mode:"tap", q, sol:new Set([oppK(q.g)]), say:(more, less) => more.some(k => k[0] === "q") ? "One arm of every angle at the lower crossing is on the line that turns." : more.length ? `At the moment, those aren’t ${v}°.` : "" }); }
  const q = Object.assign(figA(level, "corr"), { x:null }), v = vG(q), oth = level === "mild" && half(), sol = new Set(K8.filter(k => k !== q.g && eqPair(pairK(q.g, k)) !== oth)); return ANQ(Object.assign({ cat:"ap-tap", key:oth ? "tap180" : "tapEq", sig:q.g + q.th, q:oth ? `${PARW}Choose <b>every</b> angle that adds to 180° with the blue one.` : `${PARW}Choose <b>every</b> other angle that is ${v}°.`, why:() => oth ? `There are four: two at each crossing, and each of them is 180° − ${v}° = ${180 - v}°.` : "There are three more: the opposite one, and the same two at the other crossing. A tracing fits on all of them." }, ownA(Object.assign({}, q, { x:null }), ["fig", "trace", "slide", "eight"], level === "sweet" ? "slide" : "trace")), { mode:"tap", q, sol, say:(more, less) => more.length ? (oth ? "Some of those are the same size as the blue one." : `${more.length === 1 ? "One of those makes" : "Some of those make"} a straight line with an angle of ${v}°. A tracing wouldn’t fit.`) : less.length ? `Those are right. There ${less.length === 1 ? "is one more" : `are ${wordN(less.length)} more`}. Look at ${less.every(k => k[0] !== q.g[0]) ? "the other crossing" : "both crossings"}.` : "" });
};
/* one angle gives the others */
const letQ = (q, L) => Object.assign({}, q, { x:null, W:L.map(([k, t]) => ({ k, t, c:"x" })) });
const apEight = level => {
  const no = level === "medium", q = Object.assign(figA(level, "corr"), no ? { tilt:tiltR(), par:false } : {}), v = vG(q), g = q.g, c = corrK(g), nb = ADJ[g.slice(1)].map(s => g[0] + s);
  if(no){ const w = Math.round(sizeK(q, c)), G2 = pick([c, oppK(c)]), a = pick([oppK(g), ...nb]), rest = shuffle(K8.filter(k => k[0] === c[0] && k !== G2)).sort((m, n) => (pairK(G2, m) === "vert") - (pairK(G2, n) === "vert")), L = [[a, "a"], [oppK(G2), "b"], [rest.find(k => k !== oppK(G2)), "c"]], z = letQ(q, L); z.W.push({ k:G2, t:DGR(w), c:"pu" }); const val = k => Math.round(sizeK(q, k));
    return FORMQ(Object.assign({ cat:"ap-eight", key:"eightNo", sig:g + q.th + q.tilt, pic:apP(z, {}, { aria:`Two lines that aren't parallel, crossed by a third line. One angle is ${v} degrees, and one at the other crossing is ${w} degrees.` }), q:"These lines are <b>not</b> parallel, so each crossing needs an angle of its own. Find <i class=\"lv\">a</i>, <i class=\"lv\">b</i> and <i class=\"lv\">c</i>.", why:() => `Stay at one crossing: opposite angles are equal, and angles on a straight line add to 180°. ${L.map(([k, t]) => `${VX(t)} = ${val(k)}°`).join(", ")}.` }, ownA(Object.assign({}, z), ["fig", "eight"], "fig")), L.map(([k, t], i) => { const own = k[0] === g[0] ? v : w, ot = k[0] === g[0] ? w : v; return rowF(VX(t), DGU(val(k), [[180 - val(k), pairK(k, k[0] === g[0] ? g : G2) === "vert" ? "It is opposite the angle that you know at that crossing." : "It makes a straight line with the angle that you know at that crossing."], [ot, "That size belongs to the other crossing."], [180 - ot, "That uses the angle at the other crossing. The lines aren’t parallel."]])); })); }
  const L = level === "sweet" ? [[oppK(g), "a"], [pick(nb), "b"], [pick([c, oppK(c)]), "c"]] : ["UL", "UR", "LL", "LR"].map((s, i) => [c[0] + s, "abcd"[i]]), val = k => sizeK(q, k), z = letQ(q, L);
  return FORMQ(Object.assign({ cat:"ap-eight", key:"eight", sig:g + q.th, pic:apP(z, {}, {}), q:level === "sweet" ? `${PARW}One angle is ${v}°. Find ${VX("a")}, ${VX("b")} and ${VX("c")}.` : `${PARW}One angle is ${v}°. Slide the whole crossing along the transversal, and find the four angles at the other crossing.`, why:() => `${L.map(([k, t]) => `${VX(t)} = ${val(k)}°`).join(", ")}. ${level === "sweet" ? "A tracing fits on the ones that are the same size. The others make a straight line with it." : `The two crossings are copies of each other, so there are only two sizes: ${v}° and ${180 - v}°.`}` }, ownA(Object.assign({}, z), ["fig", "trace", "slide", "eight"], "slide")), L.map(([k, t]) => rowF(VX(t), DGU(val(k), [[180 - val(k), eqPair(pairK(g, k)) ? `A tracing of the blue angle fits on ${VX(t)}.` : `${VX(t)} is beside an angle of ${v}°, on a straight line.`]]))));
};
/* does the tracing fit? */
const apFits = level => { const t = pick(["corr", "alt"]), yes = Math.random() < .36, q = figA(level, t, { par:false, tilt:yes ? 0 : tiltR() }), v = vG(q), x = vX(q), k = yes ? 1 : x > v ? 0 : 2, nm = cap(PRN[t]);
  return ANQ(Object.assign({ cat:"ap-not", key:"fits" + (yes ? 1 : 0), sig:q.g + q.th + q.tilt, q:`Nothing here says that the lines are parallel. Move the tracing to ${X}, and compare.`, why:() => yes ? `The tracing fits exactly, so ${X} is ${x}° too. ${nm} angles are equal, so the lines are parallel.` : `One arm doesn’t lie along the line: ${X} is ${x}°, not ${v}°. ${nm} angles aren’t equal, so the lines aren’t parallel.` }, exA(level, q, { ex:{ par:false, tilt:tiltR(), g:q.g, x:q.x }, more:{ land:yes ? "ans" : "mis" } }, SEQP[t].slice(0, -1).concat(yes ? "ans" : "mis"))), { mode:"trace", goal:null, must:true, q, rows:[rowOrd(`${cap("the")} angle ${X} is`, [["bigger", `Look along the tracing’s arms: is there any of ${X} left over?`], ["the same size", "Look along both arms. One of them doesn’t lie on the line."], ["smaller", `Look along the tracing’s arms: does it stick out past ${X}?`]].map((z, i) => i === k ? [z[0]] : [z[0], yes ? "Look again: both arms lie along the lines." : z[1]]), k), rowYN("So the two lines are", yes, "If the tracing fits exactly, they are parallel. If it doesn’t, they aren’t.", "parallel", "not parallel")] }); };
/* what is still true? */
const STILL = [["Opposite angles at one crossing are equal", "y"], ["Two angles side by side on a line add to 180°", "y"], ["The four angles at each crossing add to 360°", "y"], ["All eight angles add to 720°", "y"], ["A tracing that slides to the other crossing fits", "n"], ["Alternate angles are equal", "n"], ["Co-interior angles add to 180°", "n"], ["The eight angles come in only two sizes", "n"], ["A half-turn about M puts one line on the other", "n"]];
const apStill = level => { const q = Object.assign(figA(level, "corr"), { tilt:tiltR(), par:false }), Y = shuffle(STILL.filter(z => z[1] === "y")).slice(0, 2), N = shuffle(STILL.filter(z => z[1] === "n")).slice(0, 2), L = shuffle(Y.concat(N)); return SORTQ(Object.assign({ cat:"ap-not", key:"still", sig:L.map(z => z[0]).join(), pic:apC(Object.assign({}, q, { x:null, M:true })), q:"These lines are <b>not</b> parallel. What is still true?", nudge:"Ask whether it is about one crossing, or about both.", why:() => "What happens at one crossing hasn’t changed. Anything that takes an angle from one crossing to the other needs the lines to be parallel." }, ownA(q, ["fig", "trace", "slide", "mis", "eight"], "slide", { same:false })), L, [["y", "Still true"], ["n", "Not true now"]]); };

/* ---------- something moves ---------- */
const apFar = level => { const q = figA(level, pick(["corr", "alt", "coint"]), { gap:.8, len:2.9, th:pick([1, -1]) > 0 ? thR(level, 55, 75) : thR(level, 105, 125) }); q.gap2 = 1.35; return CH(Object.assign({ cat:"ap-change", key:"far", sig:q.g + q.th, two:true, pic:apC(q), q:`${PARW}Now one of them moves further away, and it stays parallel. The line that crosses them doesn’t turn. What happens to ${X}?`, why:() => `The tracing has further to slide, but its arms still lie along the lines. ${X} stays ${vX(q)}°.` }, ownA(Object.assign({}, q, { }), ["fig", "far"], "fig")), [["It stays the same size"], ["It gets bigger", "The size of an angle is how far one arm is turned from the other. Has either line turned?"], ["It gets smaller", "The size of an angle is how far one arm is turned from the other. Has either line turned?"], ["Nobody can say without measuring it", "Think of the tracing. Does it still fit when it slides further?"]], 4); };
const apTurnE = level => { const t = pick(["corr", "alt", "coint", "coint"]), n = pick([5, 8, 10, 12, 15]), up = half(), q = figA(level, t, { th:thR(level, 58, 122) }), v = vG(q), x = vX(q), eq = t !== "coint", s = q.g.slice(1), one = s === "UR" || s === "LL" ? 1 : -1; q.th2 = q.th + one * (up ? n : -n); const q2 = Object.assign({}, q, { th:q.th2 }), v2 = vG(q2), x2 = vX(q2), w = up ? "bigger" : "smaller", o = up ? "smaller" : "bigger", same = eq ? w : o, diff = eq ? o : w;
  if(Math.abs(q.th2 - 90) < 3 || v2 < 35 || v2 > 145) return null; const turnW = `The blue angle goes from ${v}° to ${v2}°, and ${X} goes from ${x}° to ${x2}°. They ${eq ? "are still equal" : "still add to 180°"}.`;
  return CH(Object.assign({ cat:"ap-change", key:"turn" + (eq ? "e" : "s"), sig:q.g + q.th + n, two:true, pic:apC(q), q:`${PARW}The transversal turns until the blue angle is ${n}° <b>${w}</b>. What happens to ${X}?`, why:() => eq ? `The tracing always fits on ${X}, so the two angles change together.` : `The tracing and ${X} always make a straight line. When one gets ${w}, the other gets ${o} by the same amount.` }, ownA(Object.assign({}, q, { turnW }), ["fig", "turn"], "fig", { tips:null })), [[`It gets ${n}° ${same}`], [`It gets ${n}° ${diff}`, eq ? `Is ${X} the same size as the blue angle, or do they make a straight line?` : `The two angles add to 180°. If one gets ${w}, what must the other one do?`], ["It stays the same", `One arm of ${X} is on the transversal, and that has turned.`], [`It gets ${2 * n}° ${same}`, "The transversal only turned once."]], level === "mild" ? 3 : 4); };
const apLean = level => { const q = figA(level, pick(["corr", "alt", "coint"])), P = PAIRX[q.ty].filter(z => z[0][0] === "p"), [g, x] = pick(P); Object.assign(q, { g, x, rot:pick([-1, 1]) * rnd(4, 12), tilt2:tiltR() }); const x2 = Math.round(sizeK(Object.assign({}, q, { tilt:q.tilt2 }), x)); return CH(Object.assign({ cat:"ap-change", key:"lean", sig:q.g + q.th, two:true, pic:apC(q), q:`${PARW}The <b>lower</b> line turns a little about its crossing. The other two lines don’t move. What happens?`, why:() => `Only the lower line turns, so only the angles at its crossing change. The two lines aren’t parallel any more.` }, ownA(Object.assign({}, q, { leanW:`The blue angle is still ${vG(q)}°. ${X} was ${vX(q)}°, and now it is ${x2}°.` }), ["fig", "lean"], "fig")), [[`${X} changes, and the blue angle stays the same`], ["Both change by the same amount", "Both arms of the blue angle are on lines that don’t move."], ["Neither of them changes", `One arm of ${X} is on the line that turns.`], [`The blue angle changes, and ${X} stays the same`, "Which of the two has an arm on the line that turns?"]], 4); };
/* turn it until … */
const thFor = (q, k, v) => { const s = k.slice(1); return s === "UR" || s === "LL" ? v : 180 - v; };
const apSet = level => {
  if(level === "medium"){ const t = pick(["corr", "alt", "coint", "coint"]), [g, x] = pick(PAIRX[t].filter(z => z[0][0] === "p")), q = { th:thR(level, 48, 132), tilt:0, rot:0, g, x:null, par:false, ty:t }, v = vG(q), T = sizeK(q, x), v0 = pick([-1, 1]) * rnd(7, 13), at = z => Math.round(sizeK(Object.assign({}, q, { tilt:z }), x)); return ANQ(Object.assign({ cat:"ap-set", key:"line" + t, sig:g + q.th, q:"Turn the lower line until the two lines are <b>parallel</b>. Both shaded angles are measured for you.", why:() => `They are ${PRN[t]} angles, so on parallel lines they ${t === "coint" ? `add to 180°: ${v}° + ${T}° = 180°` : `are equal: both ${v}°`}.` }, ownA(Object.assign({}, q, { x, xN:true, tilt:v0, tilt2:0, leanW:`Now the lines are parallel. The two angles are ${v}° and ${T}°.` }), ["fig", "shape", "lean"], "shape")), { mode:"turn", what:"line", q, v:v0, lim:[-20, 20], end:0, H:262, W:[{ k:x, c:"pu", live:true }], chk:z => z === 0 ? true : t === "coint" && at(z) === v ? `Now both are ${v}°. Look at where they are: do they match, or do they sit on the same side?` : `Now they are ${v}° and ${at(z)}°.` }); }
  if(level === "spicy"){ const [g, x] = pick(PAIRX.coint), k = pick([2, 3, 4, 5, 0, 0]), d = pick([20, 30, 40, 50]), b = k ? 180 / (k + 1) : (180 - d) / 2, q = { th:0, tilt:0, rot:0, g, x, ty:"coint" }, end = thFor(q, g, b), st = until(() => rnd(40, 140), z => Math.abs(z - end) > 18 && Math.abs(z - 90) > 4); q.th = st; const at = z => { const u = Object.assign({}, q, { th:z }); return [vG(u), vX(u)]; }, q2 = Object.assign({}, q, { th:end });
    return ANQ(Object.assign({ cat:"ap-set", key:"ratio", sig:g + b, q:k ? `${PARW}Turn the transversal until ${X} is <b>${["", "", "twice", "three times", "four times", "five times"][k]}</b> the size of the blue angle.` : `${PARW}Turn the transversal until ${X} is <b>${d}° bigger</b> than the blue angle.`, why:() => k ? `They make a straight line. ${X} is ${wordN(k)} parts and the blue angle is one part, so ${k + 1} parts are 180° and one part is ${b}°.` : `They make a straight line: 180° in all. Take off the extra ${d}°, and share out the ${180 - d}°: ${b}° and ${b + d}°.` }, ownA(q2, SEQP.coint, "fig", { after:true })), { mode:"turn", what:"tr", q, v:st, lim:[24, 156], end, H:262, chk:z => { if(z === end) return true; const [a, c] = at(z); return `Now the blue angle is ${a}° and ${X} is ${c}°.`; } }); }
  const t = pick(["corr", "alt", "coint", "coint"]), [g, x] = pick(PAIRX[t]), q = { th:0, tilt:0, rot:0, g, x, ty:t }, T = pick([35, 40, 50, 55, 65, 70, 105, 110, 115, 125, 130, 140]), end = thFor(q, x, T), st = until(() => rnd(45, 135), z => Math.abs(z - end) > 15 && Math.abs(180 - z - end) > 5 && Math.abs(z - 90) > 4); q.th = st; const at = z => { const u = Object.assign({}, q, { th:z }); return [vG(u), vX(u)]; };
  return ANQ(Object.assign({ cat:"ap-set", key:"set" + (t === "coint" ? "s" : "e"), sig:g + T, q:`${PARW}Turn the transversal until ${X} is <b>${T}°</b>. Only the blue angle is measured for you.`, why:() => t === "coint" ? `${X} and the blue angle make 180°, so the blue angle has to be ${180 - T}°.` : `${X} and the blue angle are the same size, so the blue angle has to be ${T}°.` }, exA(level, Object.assign({}, q, { th:end }))), { mode:"turn", what:"tr", q, v:st, lim:[24, 156], end, H:262, chk:z => { if(z === end) return true; const [a, c] = at(z); return `Now the blue angle is ${a}°, and that makes ${X} ${c}°.`; } });
};
/* two people, two ways */
const apSame = level => { const q = figA(level, pick(["alt", "out"])), [A, B] = shuffle(PEOPLE).slice(0, 2), v = vG(q); return ANQ(Object.assign({ cat:"ap-why", key:"same", sig:q.g + q.th, q:`${PARW}${A} slides the tracing, and then turns it on the spot. ${B} gives it one half-turn about M. Where do they end up?`, why:() => `Both tracings are on ${X}. ${q.ty === "alt" ? "So alternate angles are equal" : `So ${X} is ${v}°`}, because corresponding angles are equal and opposite angles are equal.` }, exA(level, q, null, ["fig", "trace", "slide", "spot", "ans"])), { mode:"trace", goal:null, q, rows:[rowPick("They end up", [[`in the same place, on ${X}`], [`at the same crossing, but only ${B}’s is on ${X}`, `Try both. Where does the turn on the spot take ${A}’s?`], [`at the same crossing, but only ${A}’s is on ${X}`, `Try both. Which way up is ${B}’s after the half-turn?`], null])] }); };

/* ---------- why it works ---------- */
const apWhy = level => { const t = level === "spicy" ? pick(["mix", "mix", "out"]) : pick(["alt", "coint"]), q = figA(level, t), v = vG(q), x = vX(q), c = corrK(q.g), eq = eqPair(pairK(q.g, q.x)), z = Object.assign({}, q, { W:[{ k:c, t:"c", c:"pu" }] });
  return FORMQ(Object.assign({ cat:"ap-why", key:"why" + t, sig:q.g + q.th, pic:apC(z), q:`${PARW}${level === "spicy" ? `The blue angle and ${X} aren’t corresponding, alternate or co-interior. Go through ${VX("c")} to find ${X}.` : `Use ${VX("c")} to show why ${t === "alt" ? `${X} is the same size as the blue angle` : `${X} and the blue angle add to 180°`}.`}`, why:() => `Slide the blue angle onto ${VX("c")}: corresponding angles, so ${VX("c")} = ${v}°. Then ${eq ? `${X} is opposite ${VX("c")}, so ${X} = ${x}°.` : `${VX("c")} and ${X} make a straight line, so ${X} = 180° − ${v}° = ${x}°.`}` }, ownA(z, ["fig", "trace", "slide"].concat(eq ? ["spot", "ans"] : ["line", "ans"]), "trace")), [rowF(`${VX("c")} is`, DGU(v, [[180 - v, "A slide puts the tracing exactly there."]])), rowPick(`because the blue angle and ${VX("c")} are`, [["corresponding"], ["alternate", "Alternate angles are between the lines, on opposite sides."], ["co-interior", "Co-interior angles are between the lines, on the same side, and they add to 180°."]]), rowPick(`${VX("c")} and ${X} are`, [[eq ? "opposite each other" : "on a straight line"], [eq ? "on a straight line" : "opposite each other", eq ? `Do they share an arm? Look at where they meet.` : "They share an arm. Opposite angles don’t."]]), rowF(`so ${X} is`, DGU(x, slX(q)))]); };
const BEST = {
  alt:["alternate angles on parallel lines are always equal", "Slide one along: it lands on the angle opposite the other one, and opposite angles are equal", [["They make a Z when you follow the lines, and the two angles in a Z are equal", "That is a name for the picture. A Z between lines that aren’t parallel has two different angles."], ["I measured two pairs with a protractor, and the angles were equal both times", "That is true of two pictures. The reason has to work for every one."], ["They are both between the parallel lines, on opposite sides of the transversal", "That says where they are. It doesn’t say why they are the same size."]]],
  coint:["co-interior angles on parallel lines always add to 180°", "Slide one along: it lands beside the other one, and together they make a straight line", [["They make a C when you follow the lines, and the angles in a C add to 180°", "That is a name for the picture. A C between lines that aren’t parallel doesn’t make 180°."], ["I measured two pairs with a protractor, and they added to 180° both times", "That is true of two pictures. The reason has to work for every one."], ["One of them is less than 90°, and the other one is more than 90°", "They can both be 90°. And 40° and 120° are like that too, but they don’t add to 180°."]]],
  corr:["corresponding angles on parallel lines are always equal", "The lines point the same way, so a slide along the transversal puts one crossing exactly on the other", [["They make an F when you follow the lines, and the angles in an F are equal", "That is a name for the picture. An F with arms that aren’t parallel has two different angles."], ["I measured two pairs with a protractor, and the angles were equal both times", "That is true of two pictures. The reason has to work for every one."], ["They are on the same side of the transversal, and in the same corner", "That says where they are. It doesn’t say why they are the same size."]]] };
const apBest = level => { const t = pick(["alt", "coint", "corr"]), [w, ok, L] = BEST[t], q = figA(level, t); return CH(Object.assign({ cat:"ap-why", key:"best", sig:t, q:`Which of these explains <b>why</b> ${w}?`, pic:apC(q), why:() => ({ alt:"It goes one step at a time, each step has a reason, and it works for any angle.", coint:"It goes one step at a time, each step has a reason, and it works for any angle.", corr:"It says what being parallel does, and it works for any angle." }[t]) }, ownA(q, t === "alt" ? ["fig", "trace", "slide", "spot", "ans"] : SEQP[t], "fig", { after:true })), [[ok], ...L], 4); };

/* ---------- only two sizes ---------- */
const apTwo = level => { const k = level === "medium" ? "sum" : pick(["times", "more"]), q0 = o => { const q = figA(level, "corr", o); q.x = null; return q; };
  if(k === "sum"){ const a = until(() => rnd(38, 142), z => Math.abs(z - 90) > 8 && !usedM.includes(Math.min(z, 180 - z))) || 62; usedM.push(Math.min(a, 180 - a)); const q = q0({ th:a, g:"pUR", rot:0 }); return FORMQ(Object.assign({ cat:"ap-two", key:"sum", sig:"s" + a, q:`Two parallel lines are crossed by a transversal. Two of the eight angles add to <b>${2 * a}°</b>. Find both sizes of angle in the picture.`, why:() => `There are only two sizes, and one of each adds to 180°. These two don’t, so they are the same size: ${2 * a}° ÷ 2 = ${a}°. The other size is 180° − ${a}° = ${180 - a}°.` }, ownA(q, ["fig", "eight"], "fig", { after:true })), [rowF("Each of those two is", DGU(a, [[2 * a, "That is the two of them together."], [180 - a, "That is the other size."], [Math.abs(180 - 2 * a), "Two angles of different sizes always add to 180° here. So what must these two be?"]])), rowF("The other size is", DGU(180 - a, [[a, "That is the size of those two."], [Math.abs(180 - 2 * a), "What do the two sizes add to?"]]))]); }
  const n = pick([2, 3, 4]), d = pick([12, 18, 24, 26, 34, 38, 42, 46, 54, 62]), a = k === "times" ? 180 / (n + 1) : (180 - d) / 2, b = 180 - a, q = q0({ th:Math.max(a, 26) === a ? a : a, g:"pUR", rot:0 }), slip = k === "times" ? [[180 / n, `One part and ${wordN(n)} parts make ${n + 1} parts.`], [180 / n * (n - 1), `One part and ${wordN(n)} parts make ${n + 1} parts.`]] : [[90 - d, `The two sizes add to 180°. Do these?`], [180 - d, `Take off the extra ${d}° first, and then share the rest equally.`]];
  return MAKEQ(Object.assign({ cat:"ap-two", key:k, sig:k + a, calc:false, q:`Two parallel lines are crossed by a transversal. One of the eight angles is <b>${k === "times" ? `${["", "", "twice", "three times", "four times"][n]} the size of` : `${d}° bigger than`}</b> another one. What are the two sizes?`, why:() => k === "times" ? `The two sizes add to 180°. That is ${n + 1} equal parts, so one part is ${a}°. The sizes are ${a}° and ${b}°.` : `The two sizes add to 180°. Take off the extra ${d}°, and halve what is left: ${a}°. The sizes are ${a}° and ${b}°.` }, ownA(q, ["fig", "eight"], "fig", { after:true })), [DGU(a, null, { al:"One size" }), DGU(b, null, { al:"The other size" })], "@0@ and @1@", ([x, y]) => { const m = Math.min(x.x, y.x), M_ = Math.max(x.x, y.x); if(near1(m, a) && near1(M_, b)) return true; if(near1(m + M_, 180)) return k === "times" ? `Those add to 180°, but ${M_} isn’t ${wordN(n)} times ${m}.` : `Those add to 180°, but one isn’t ${d}° bigger than the other.`; if(k === "times" ? near1(m * n, M_) : near1(M_ - m, d)) return "Those are the right distance apart, but they don’t add to 180°.".replace("the right distance apart", k === "times" ? `right for “${["", "", "twice", "three times", "four times"][n]}”` : `${d}° apart`); const z = slip.find(s => near1(s[0], m) || near1(s[0], M_)); return z ? z[1] : ""; }); };
const near1 = (a, b) => Math.abs(a - b) < 1e-9;
/* more than two lines */
const manyG = (nh, nv, th, W, H, g0, all) => { const sx = 1.15, sy = 1, t = th * D2R, hx = 1 / Math.tan(t), Ys = upTo(nh).map(i => ((nh - 1) / 2 - i) * sy), Xs = upTo(nv).map(j => (j - (nv - 1) / 2) * sx * 1.5), e = .62, top = Ys[0] + e, bot = Ys[nh - 1] - e, wL = Math.min(...Xs.map(x => Math.min(x + top * hx, x + bot * hx))), wR = Math.max(...Xs.map(x => Math.max(x + top * hx, x + bot * hx))), x0 = Math.min(wL, Xs[0] - 1.3) - .35, x1 = Math.max(wR, Xs[nv - 1] + 1.3) + .35, S = Math.min((W - 20) / (x1 - x0), (H - 20) / (top - bot)), T = (x, y) => [W / 2 + (x - (x0 + x1) / 2) * S, H / 2 - (y - (top + bot) / 2) * S], ln = (a, b, c) => `<path d="M${f2(a[0])} ${f2(a[1])}L${f2(b[0])} ${f2(b[1])}" stroke="${c}" stroke-width="3" stroke-linecap="round"/>`, ar = (m, an, s, c, k) => upTo(k).map(i => { const q = atA(m, an, i * 6.5), p = atA(q, an + 145, s), r = atA(q, an - 145, s); return `<path d="M${f2(p[0])} ${f2(p[1])}L${f2(q[0])} ${f2(q[1])}L${f2(r[0])} ${f2(r[1])}" fill="none" stroke="${c}" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>`; }).join(""); let h = "";
  Ys.forEach(y => { h += ln(T(x0, y), T(x1, y), APC.ink) + ar(T(x0 + .28, y), 0, 7.5, APC.ink, 1); }); Xs.forEach(x => { h += ln(T(x + top * hx, top), T(x + bot * hx, bot), APC.tr); if(nv > 1) h += ar(T(x + (bot + .22) * hx, bot + .22), th, 7.5, APC.tr, 2); });
  const V = T(Xs[g0[1]] + Ys[g0[0]] * hx, Ys[g0[0]]), r = clamp(S * .34, 14, 26), fs = clamp(S * .27, 14, 19); h += `<path d="${sector(V, 0, th, r)}" fill="${APC.blueF}" stroke="${APC.blue}" stroke-width="2.4"/>` + labG(labAt(V, 0, th, r, chW(DGR(th), fs), fs * .92), DGR(th), fs, APC.blueD); if(all) upTo(nh).forEach(i => upTo(nv).forEach(j => [[0, th], [th, 180 - th], [180, th], [180 + th, 180 - th]].forEach(([a, z], k) => { if(i === g0[0] && j === g0[1] && !k) return; const V1 = T(Xs[j] + Ys[i] * hx, Ys[i]); h += labG(labAt(V1, a, z, r * .35, chW(DGR(z), fs * .82), fs * .76), DGR(z), fs * .82, APC.gr); }))); return h; };
const apCount = level => { const [nh, nv] = level === "medium" ? pick([[3, 1], [4, 1], [5, 1]]) : pick([[2, 2], [2, 3], [3, 2]]), th = thR("medium", 52, 78), n = nh * nv, W = 440, H = nh > 3 ? 300 : 250, tot = 4 * n, desc = nv === 1 ? `${cap(wordN(nh))} parallel lines are crossed by one line.` : `${cap(wordN(nh))} parallel lines cross ${wordN(nv)} other parallel lines.`;
  return NUMQ({ cat:"ap-two", key:"count", sig:[nh, nv, th].join(), calc:false, pic:svgQ(W, H, manyG(nh, nv, th, W, H, [0, nv - 1]), "apP", `${desc} One angle is ${th} degrees.`, ` style="--gw:${W}px"`), q:`${desc} They make ${tot} angles. How many of the ${tot} are ${th}°?`, why:() => `Every crossing is a copy of the first one, because a tracing fits at all of them. Each has two angles of ${th}°, so there are ${n} × 2 = ${2 * n}.` }, [Fn(2 * n, { al:"How many", int:true }, [[tot, `At each crossing, the angles beside it are ${180 - th}°.`], [n, "Look at one crossing: how many of its four angles are that size?"], [2 * n - 1, "Count the blue one as well."], [2, `That is one crossing. There are ${n} of them.`], [2 * nh, nv > 1 ? "That is along one line. What about the others?" : ""]])], "@0@"); };
/* which way do they lean? */
const apTilt = level => { const t = pick([-1, 1]) * rnd(5, 11), th = thR(level, 55, 125), side = pick(["R", "L"]), a = "pL" + side, b = "qU" + side, q = { th, tilt:t, rot:0, g:a, x:null, par:false, W:[{ k:b, t:DGR(Math.round(sizeK({ th, tilt:t }, b))), c:"pu" }], ty:"coint" }, v = vG(q), w = Math.round(sizeK(q, b)), sum = v + w, here = side === "R" ? "right" : "left", other = side === "R" ? "left" : "right", meet = sum < 180 ? here : other;
  return FORMQ(Object.assign({ cat:"ap-not", key:"tilt", sig:[th, t, side].join(), pic:apC(q, {}, { aria:`Two lines crossed by a third line. Between them, on the ${here}, the angles are ${v} degrees and ${w} degrees.` }), q:"Are these two lines parallel? Use the two angles, not your eyes.", why:() => `${v}° + ${w}° = ${sum}°. On parallel lines it would be 180°, so the lower line has to turn by ${Math.abs(t)}°. The angles on the ${here} are ${sum < 180 ? "too small" : "too big"}, so the lines lean towards each other on the ${meet}.` }, ownA(Object.assign({}, q, { x:b, xN:true, W:null, tilt2:0, leanW:`Turned by ${Math.abs(t)}°, the angles are ${v}° and ${180 - v}°, and the lines are parallel.` }), ["fig", "trace", "slide", "mis", "lean"], "fig", { after:true })), [rowF("The two angles add to", DGU(sum, [[180, "That is what they would add to on parallel lines. Add these two."]])), rowOrd("If you draw the lines longer, they meet", [["on the left", meet === "left" ? null : "They get closer on the side where the two angles add to less than 180°."], ["on the right", meet === "right" ? null : "They get closer on the side where the two angles add to less than 180°."], ["nowhere", "They would never meet if the angles added to exactly 180°."]], meet === "left" ? 0 : 1), rowF("To be parallel, one line has to turn by", DGU(Math.abs(t), [[Math.abs(t) * 2, "Only one of the lines turns."], [sum, "How far is that from 180°?"]]))]); };

/* ---------- in real things ---------- */
const STR = {
  gate:{ skin:"gate", ty:{ sweet:["alt"], mild:["alt", "coint"] }, th:[[34, 50], [130, 146]], q:(v, r) => `The two rails of a gate are parallel. The brace makes an angle of ${v}° with the top rail. What angle ${X} does it make with the bottom rail?` },
  road:{ skin:"road", ty:{ sweet:["corr", "alt"], mild:["coint", "coint", "alt"] }, th:[[52, 78], [102, 128]], q:v => `Two streets are parallel, and another street crosses them. One corner is ${v}°. What is the corner ${X}?` } };
const apStory = level => { const z = STR[level === "sweet" ? pick(["gate", "road"]) : pick(["road", "road", "gate"])], t = pick(z.ty[level]), R = pick(z.th), th = thR(level, R[0], R[1]), P = PAIRX[t].filter(k => k[0][0] === "p" && (z.skin !== "gate" || k[0][1] === "L" && sizeK({ th }, k[0]) < 90)), [g, x] = pick(P), q = { th, tilt:0, rot:0, g, x, ty:t, skin:z.skin, gap:z.skin === "gate" ? .92 : .94, len:z.skin === "gate" ? 2.35 : 2.75, par:true }; if(z.skin === "gate") q.ext = .001; return NUMQ(Object.assign({ cat:"ap-story", key:z.skin, sig:g + q.th, calc:false, pic:apP(q, {}, { H:z.skin === "gate" ? 230 : 250, pad:z.skin === "gate" ? 30 : 14, aria:z.skin === "gate" ? "A gate with two rails and a sloping brace" : "Two parallel streets and a street that crosses them" }), q:z.q(vG(q)), why:() => whyP(q).replace("a half-turn about M", "a half-turn about the middle").replace("half-turn about M", "half-turn about the middle") }, exA(level, q)), [DGU(vX(q), slX(q))], `${X} = @0@`); };

/* ---------- somebody’s reasoning ---------- */
const PLMIS = {
  co:l => { const q = figA(l, "coint"), v = vG(q); return { q:`${X} is ${v}° too, because the lines are parallel.`, L:[[`The tracing slides beside ${X}, not onto it: they add to 180°`], [`A half-turn would put it on ${X}, so ${X} is ${180 - v}°`, `A half-turn about M puts it beside ${X} as well.`], ["Angles on parallel lines are never equal", "Some of them are: a tracing fits exactly on three of the others."]], w:whyP(q), f:q }; },
  nopar:l => { const t = pick(["alt", "corr"]), q = figA(l, t, { par:false }), v = vG(q); return { q:`${X} is ${v}°, because ${PRN[t]} angles are equal.`, L:[["Nothing says that the lines are parallel"], [`They aren’t ${PRN[t]} angles`, `They are: ${{ alt:"between the lines, on opposite sides", corr:"in the same place at each crossing" }[t]}.`], [`${cap(PRN[t])} angles add to 180°`, "On parallel lines they are equal. So what is missing here?"]], w:"Look for the arrowheads, or for words that say so. Without them, the two crossings might not be copies of each other.", f:q, ex:{ par:false, tilt:tiltR() }, seq:["fig", "shape"] }; },
  far:l => { const q = figA(l, pick(["corr", "alt"]), { gap:1.25 }), v = vG(q); return { q:`The lines are a long way apart, so ${X} is smaller than ${v}°.`, L:[["The tracing slides further, but it still fits exactly"], [`There is more room between them, so ${X} is bigger`, "The room between the lines doesn’t change how far one arm is turned from the other."], ["You have to know how far apart the lines are", "A tracing fits after a long slide, and after a short one."]], w:`Parallel lines point the same way everywhere. ${X} is ${v}°.`, f:q }; },
  arms:l => { const q = figA(l, pick(["corr", "alt"]), { th:thR(l, 58, 122) }), v = vG(q); q.short = q.g[0]; return { q:`The arms of ${X} are longer than the arms of the blue angle, so ${X} is bigger.`, L:[["How long the arms are doesn’t change the size of an angle"], [`Longer arms make ${X} smaller, not bigger`, "Make the arms of the tracing longer. Do they turn any further?"], ["All of the arms are the same length, so the angles are equal", "They aren’t the same length, and it doesn’t matter."]], w:`The size of an angle is how far one arm is turned from the other. The tracing fits, so ${X} is ${v}° too.`, f:q }; },
  turned:l => { const q = figA(l, "alt"), v = vG(q); return { q:`I gave the tracing a half-turn, so ${X} is 180° − ${v}° = ${180 - v}°.`, L:[["The turn moves the angle. It doesn’t change its size"], [`A half-turn adds 180°, so ${X} is ${180 + v}°`, "The half-turn is how far the tracing moved. The angle on it is the same as before."], ["The tracing should have been slid, not turned", `A slide puts it on the angle opposite ${X}.`]], w:`It is ${v}° whichever way up it is, so ${X} = ${v}°.`, f:q }; },
  one:l => { const q = figA(l, "corr", { par:false }); return { q:"I traced two corresponding angles, and the tracing fitted. So corresponding angles are always equal.", L:[["It only works when the lines are parallel"], ["Corresponding angles always add to 180°", "On parallel lines they are equal."], ["A tracing can’t show that two angles are equal", "If it fits exactly, they are."]], w:"One picture shows that those two lines are parallel. On other lines the tracing doesn’t fit.", f:q, ex:{ par:false, tilt:tiltR() }, seq:SEQP.corr }; },
  close:l => { const t = pick([-1, 1]) * rnd(3, 5), th = thR(l, 55, 125), sd = pick(["R", "L"]), a = "pL" + sd, b = "qU" + sd, q = { th, tilt:t, rot:0, g:a, x:null, par:false, ty:"coint", W:[{ k:b, t:DGR(Math.round(sizeK({ th, tilt:t }, b))), c:"pu" }] }, v = vG(q), w = Math.round(sizeK(q, b)); return { q:`${v}° + ${w}° = ${v + w}°. That is close to 180°, so the lines are parallel.`, L:[["It has to be exactly 180°. These lines meet if you draw them long enough"], ["The two angles have to be equal", "Those are between the lines on the same side. On parallel lines they add to 180°."], ["They have to add to 360°", "Slide one beside the other: on parallel lines they make a straight line."]], w:`One line would have to turn by ${Math.abs(t)}° to be parallel to the other.`, f:q, own:Object.assign({}, q, { x:b, xN:true, W:null, tilt2:0, leanW:`Turned by ${Math.abs(t)}°, the lines are parallel.` }), seq:["fig", "trace", "slide", "mis", "lean"] }; }
};
const PLML = { sweet:["far", "arms", "co"], mild:["co", "far", "turned", "nopar"], medium:["nopar", "one", "turned", "close"], spicy:["one", "close", "nopar"] };
const apMis = level => { const k = pick(PLML[level]), z = PLMIS[k](level), who = pick(PEOPLE), q = z.f, own = z.own || q; return CH(Object.assign({ cat:"ap-mis", key:"m" + k, sig:k + q.g + q.th, pic:apC(q), q:`${CLAIM(who, z.q)}That isn’t right. What went wrong?`, why:() => z.w }, z.own ? ownA(own, z.seq, "fig", level === "spicy" ? { after:true } : null) : level === "sweet" || level === "mild" ? exA(level, q, { ex:z.ex, ty:z.ex ? null : q.ty }, z.seq || SEQP[q.ty]) : ownA(q, z.seq || SEQP[q.ty], "fig", level === "spicy" ? { after:true } : null)), z.L, 3); };

/* always, sometimes or never? */
const ASNP = [
  ["On parallel lines, alternate angles are equal.", "a", "A half-turn about M puts one on the other."],
  ["The eight angles add to 720°.", "a", "Each crossing makes a full turn, 360°, parallel or not."],
  ["Vertically opposite angles are equal.", "a", "A half-turn on the spot puts one on the other. The other line doesn’t matter."],
  ["If co-interior angles add to 180°, the lines are parallel.", "a", "The tracing sits beside the other angle and makes a straight line, so its arm lies along the second line."],
  ["Corresponding angles are equal.", "s", "They are when the lines are parallel, and not when they aren’t."],
  ["On parallel lines, co-interior angles are equal.", "s", "They are when both are 90°."],
  ["On parallel lines, all eight angles are the same size.", "s", "They are when the transversal makes right angles."],
  ["On parallel lines, alternate angles add to 180°.", "s", "They do when both are 90°."],
  ["On parallel lines, one angle is 50° and another is 140°.", "n", "Two different sizes add to 180°, and these add to 190°."],
  ["On parallel lines, exactly three of the eight angles are 70°.", "n", "There are four of each size."],
  ["On parallel lines, two co-interior angles are both more than 90°.", "n", "They would add to more than 180°."],
  ["A slide along the transversal fits exactly, but the lines aren’t parallel.", "n", "If it fits, both lines are turned the same way from the transversal."] ];
const asnL = (o, B, n) => { const G3 = ["a", "s", "n"].map(k => shuffle(B.filter(z => z[1] === k))), L = shuffle([G3[0][0], G3[1][0], G3[2][0]].concat(n > 3 ? [pick(G3.flatMap(g => g.slice(1)))] : [])); return SORTQ(Object.assign({ keep:true, sig:L.map(z => z[0]).join(), why:() => L.map((z, i) => `<span class="kL"><b>${i + 1}.</b>&nbsp;${z[2]}</span>`).join("") }, o), L.map((z, i) => [`<b class="nR">${i + 1}.</b> ${z[0]}`, z[1]]), AS_N); };
const apAsn = level => asnL({ cat:"ap-asn", key:"asn", q:"Two lines are crossed by a third one. Is each sentence always true, sometimes true or never true?", nudge:"Think of parallel lines, lines that aren’t, and a crossing with right angles." }, ASNP, 4);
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
     PARALLEL LINES: SLIDE, TURN, EXPLAIN (tools/parallel-lines-quiz/ws/
     pls.js): the sections and their questions. A is a page to do with
     tracing paper; B one angle that gives all eight; C which move; D slide
     it beside its partner; E every angle of one size; F say why; G lines
     that aren't parallel; H what changes; I a parallel line through a
     point; J only two sizes; K gates and streets; L mistakes; M draw your
     own; N discs to cut out. The figure is the quiz's (parts/m1_lines.js),
     drawn in black: the known angle is shaded, x has a dashed arc. The
     quiz's makers give the questions, set out here for a pencil.
     ===================================================================== */
  const KOK = "#15803d", INKX = "#111827";
  Object.assign(LOOK, { blue:["#d1d5db", INKX, INKX], x:["rgba(255,255,255,0)", INKX, INKX, "4 3"], pu:["#f3f4f6", INKX, INKX], ok:["rgba(34,197,94,.20)", KOK, KOK], let:["rgba(255,255,255,0)", "#9ca3af", INKX] });
  Object.assign(APC, { tr:INKX, blue:INKX, blueD:INKX, blueF:"#d1d5db", pu:INKX, puD:INKX, gr:KOK }); Object.assign(SKC, { road:"#e5e7eb", mid:"#374151", post:"#9ca3af", rail:"#d1d5db", edge:"#374151" });
  /* the screen's words, for a pencil */
  const XP = s => String(s || "").replace(/\bblue angle\b/g, "shaded angle").replace(/\bblue one\b/g, "shaded one").replace(/Choose (<b>)?every(<\/b>)? /g, "Mark <b>every</b> ").replace(/Finish the three lines about the shaded angle and/, "Finish the lines about the shaded angle and").replace(/ There is a tracing on the shaded angle\./, "");
  const NIL = '<i class="nil"></i>', PRQ = (sig, o) => drawnQ(sig, Object.assign({ fig:"" }, o)), PK = .172;
  /* window.__WSQ, when a test makes it, is given every question, so the answers on the key can be checked */
  const paperP = f => l => { if(usedM.length > 34) usedM = []; const it = f(l); if(!it) return it; const s = it.steps[0], w0 = s.why; it.q = XP(it.q); s.why = () => XP(w0()); if(s.rows) s.rows.forEach(r => { r.lab = XP(r.lab); if(r.opts) r.opts.forEach(z => { if(typeof z[1] === "string") z[1] = XP(z[1]); }); }); if(s.opts) s.opts.forEach(o => { if(typeof o.h === "string") o.h = XP(o.h); }); if(window.__WSQ) window.__WSQ.push(it); return it; };
  const asL = (f, l) => () => f(l), sayP = it => it.key + "|" + stripT(it.q) + "|" + (it.sig || "");
  /* one of the quiz's questions, with its own picture. x: more for it */
  const oneP = (L, k, x) => (level, i, o0, used) => {
    const F = L[level]; for(let t = 0; t < 400; t++){
      let it = null; try{ it = paperP(F[(nth0(used, k) + t) % F.length])(level); } catch(e){ if(window.__WSQ) window.__WSE = String(e); it = null; } if(!it || t < 60 && F.length > 1 && used.has(k + "k:" + it.key)) continue;
      const id = k + sayP(it); if(used.has(id) || t < 200 && it.sig && used.has(k + "s:" + it.sig)) continue; used.add(id); if(it.sig) used.add(k + "s:" + it.sig); used.add(k + "k:" + it.key); used.add(k + "n" + nth0(used, k));
      const q = it.steps[0].t === "an" ? PRQ(id, { ask:it.q, why:it.steps[0].why() }) : fromQ(it, k); if(!q) continue; const m = typeof x === "function" ? x(it, level) : x || {}; return Object.assign(q, m, m.fig || it.pic ? {} : { fig:"" }, { sigK:id, src:it });
    }
    throw OUTQ;
  };
  const figP = (q, p, o) => () => picS(apP(q, p || {}, Object.assign({ W:440, H:262, pad:8 }, o || {})), (o || {}).k || PK, (o || {}).mx);
  const LETP = { pUL:"a", pUR:"b", pLL:"c", pLR:"d", qUL:"e", qUR:"f", qLL:"g", qLR:"h" }, LTS = K8.map(k => ({ k, t:LETP[k], c:"let" }));
  const DEGL = (lab, v, key) => ANS(lab, `${v}°`, key, key ? "" : "°").replace("frLn w", "frLn s"), lvw = (v, key, n) => GAP(v, key, n || "s"), SENL = (...L) => `<div class="ind">${L.filter(Boolean).map(h => `<span class="senL">${h}</span>`).join("")}</div>`;

  /* ---------- A: trace it, and move it ---------- */
  const bigF = (q, W1) => () => picS(apP(Object.assign({}, q, { g:null, x:null, M:true, W:W1 }), {}, { W:620, H:330, pad:12, mx:86, fs:23, r:27, aria:`Two lines crossed by a third line. The eight angles are named a to h, and M is halfway between the crossings.` }), .236, 150);
  function wTrace(level, i, o, used){
    const li = li_(level), rot = [0, pick([-1, 1]) * rnd(9, 16), pick([-1, 1]) * rnd(4, 10), 0][li], th = uq(used, () => pick([58, 62, 66, 114, 118, 122, 64, 116]), z => "A" + Math.min(z, 180 - z)), tilt = li === 2 ? pick([-1, 1]) * rnd(8, 11) : 0, q = { th, tilt, rot, par:!tilt, len:3.2 }, Z = i_ => `<i class="lv">${i_}</i>`;
    if(li === 3) return PRQ("trS" + th, { full:true, cc:"wsWide wsTr", ask:"You need a ruler and tracing paper. Draw two parallel lines (use both edges of the ruler), and a line that crosses them, not at a right angle.", fig:() => "", steps:(L, key) => `<div class="ind">${key ? "" : '<div class="drawBox sb" style="height:calc(62mm * var(--fs))"></div>'}</div>` + [["Trace one of the angles. Counting the one that you traced, how many of the eight does the tracing fit on?", "4"], ["Put a dot halfway between the two crossings. Hold the tracing there with your pencil, and give it a half-turn. What happens to the two lines on your tracing?", "each line lands on the other one"], ["Now draw a third line across, through the lower crossing, so that it isn’t parallel to the other two. Slide your tracing there. Does it fit between the new line and the line that crosses? Why?", "no: the new line has turned, and the tracing hasn’t"]].map(([h, a], k) => `<div class="prfH ind">${k + 1}. ${h}</div>` + (key ? row(`<b class="gK wdK">${a}</b>`) : wls(k === 1 ? 2 : 1))).join(""), why:"A tracing fits when both lines of the angle point the same way as the lines that you traced." });
    const T3 = shuffle(["pUL", "pUR", "pLL", "pLR"]).slice(0, li ? 3 : 2), do_ = `<ol class="doL ind"><li>Put tracing paper on the figure. Trace the angle, with both of its arms.</li><li><b>Slide</b> it along the line that crosses, without turning it, until its corner is on the other crossing.</li><li>Go back. Hold your pencil on <b>M</b>, and give the paper a <b>half-turn</b>.</li><li>Go back. Hold your pencil on the corner, and give it a half-turn <b>on the spot</b>.</li></ol>`;
    if(li === 2){ const g = pick(["pUL", "pUR", "pLL", "pLR"]), n = Math.abs(tilt), R = [["Slide it to the other crossing", `no: about ${n}° out`], ["Give it a half-turn about M", `no: about ${n}° out`], ["Give it a half-turn on the spot", `yes: on ${LETP[oppK(g)]}`]]; return PRQ("trN" + th + tilt, { full:true, cc:"wsWide wsTr", ask:`These lines aren’t parallel. Trace angle ${Z(LETP[g])}, and move it. Does it still fit?`, fig:bigF(q, LTS), steps:(L, key) => TQF(["Trace", "Move it", "Does it fit exactly? If not, about how many degrees out?"], R.map(([m, a]) => [Z(LETP[g]), m, { a }]), key, "trT fitT") + QL("One of the moves still works. Why does that one not need the lines to be parallel?", "it stays at one crossing, where the same two lines make both angles", key), why:"Your answer may be 2° or 3° out. Going from one crossing to the other only works when the lines are parallel." }); }
    return PRQ("tr" + th + rot, { full:true, cc:"wsWide wsTr", ask:"You need tracing paper. The two lines are parallel, and M is halfway between the crossings.", fig:bigF(q, LTS), steps:(L, key) => (key ? "" : do_) + TQF(["Trace", "Slide it: it covers", "Half-turn about M: it covers", "Turn on the spot: it covers"], T3.map(g => [Z(LETP[g]), { a:LETP[corrK(g)] }, { a:LETP[mvK(g, "q", 1)] }, { a:LETP[oppK(g)] }]), key, "trT") + QL(li ? "The tracing fits four of the eight angles. What do the other four have in common?" : "How many of the eight angles does one tracing fit on, with the one that you traced?", li ? "they are all one size too: each makes a straight line with the traced angle" : "4", key), why:"The lines are parallel, so one crossing is a copy of the other." });
  }
  /* ---------- B: one angle gives you all eight ---------- */
  function wEightP(level, i, o, used){
    const li = li_(level);
    if(li === 3){ const [nh, nv, th] = uq(used, () => [...pick([[2, 2], [2, 3], [3, 2]]), thR("medium", 54, 78)], z => "B" + z), W = 620, H = nh > 2 ? 330 : 250, F = all => () => picS(svgQ(W, H, manyG(nh, nv, th, W, H, [0, nv - 1], all), "apP", `${nh} parallel lines cross ${nv} other parallel lines. One angle is ${th} degrees`), .24, 150); return PRQ("eg" + [nh, nv, th], { full:true, cc:"wsWide wsTr", ask:`${cap(wordN(nh))} parallel lines cross ${wordN(nv)} other parallel lines. Write the size of <b>every</b> angle on the figure.`, fig:F(false), figKey:F(true), steps:() => NIL, why:`Every crossing is a copy of the first one, so there are only two sizes: ${th}° and ${180 - th}°.` }); }
    const th = thR(level), q = Object.assign(figA(level, "corr"), { th, x:null, gap:1.02, ext:1.06, rot:[0, pick([-1, 1]) * rnd(8, 18), pick([-1, 1]) * rnd(4, 14)][li], tilt:li === 2 ? tiltR() : 0, par:li !== 2 }), g2 = li === 2 ? pick(K8.filter(k => k[0] !== q.g[0])) : null, W1 = g2 ? [{ k:g2, live:true, c:"blue" }] : [], KW = K8.filter(k => k !== q.g && k !== g2).map(k => ({ k, live:true, c:"ok" })), key8 = "ei" + q.g + th + q.tilt; if(used.has(key8)) return wEightP(level, i, o, used); used.add(key8);
    const a = vG(q), b = g2 ? Math.round(sizeK(q, g2)) : 0, f = { r:20, fs:21, H:290, pad:16 };
    return PRQ(key8, { ask:li === 2 ? "These lines are <b>not</b> parallel, so each crossing has an angle of its own. Write the other six sizes on the figure." : `The lines are parallel, and one angle is ${a}°. Write the other seven sizes on the figure.`, fig:figP(Object.assign({}, q, { W:W1 }), {}, f), figKey:figP(Object.assign({}, q, { W:W1.concat(KW) }), {}, f), steps:(L, key) => L === 0 || L === 1 && li < 2 ? SENL(`Four of the angles are ${lvw(a + "°", key)}`, `The other four: <span class="nw">180° − ${lvw(a + "°", key)} = ${lvw(180 - a + "°", key)}</span>`) : NIL, why:li === 2 ? `At one crossing: ${a}° and ${180 - a}°. At the other: ${b}° and ${180 - b}°.` : "" });
  }
  /* ---------- C: which move? ---------- */
  const wMove = oneP({ sweet:[apNameM], mild:[apNameM], medium:[apNameM], spicy:[asL(apCover(), "mild"), asL(apWhich, "medium")] }, "C", (it, level) => { const s = it.steps[0], q = it.mq2, x = vX(q), pic = figP(q, {}, {}); if(level === "sweet" || level === "mild") return { fig:pic }; return { fig:pic, ask:`${PARW}Say how to move a tracing of the shaded angle to ${X}, and what happens. Then find ${X}.`, steps:(L, key) => (key ? "" : wls(2)) + DEGL(`${X} is`, x, key), why:XP(whyP(q)) }; });
  /* ---------- D: slide it beside its partner ---------- */
  function wBeside(level, i, o, used){
    const li = li_(level), ty = li === 3 && i % 2 ? "mix" : "coint", q = uq(used, () => figA(level, ty), z => "D" + z.g + z.th), v = vG(q), x = vX(q), fig = figP(q), figKey = () => picS(apP(q, { tr:.85, tx:1, ln:1, an:1 }, { W:440, H:262, pad:8 }).replace(/rgba\(186,214,254,\.42\)/, "rgba(34,197,94,.10)").replace(/#60a5fa/, KOK).replace(/rgba\(37,99,235,\.34\)/, "rgba(34,197,94,.28)"), PK);
    return PRQ("bs" + q.g + q.th, { ask:li < 2 ? `${PARW}Slide the shaded angle to the other crossing, and draw it where it lands. Then finish the lines.` : ty === "mix" ? `${PARW}These two don’t have one of the three names. Draw where the shaded angle lands when it slides to the other crossing. Use it to find ${X}.` : `${PARW}Draw where the shaded angle lands when it slides to the other crossing. Use it to explain why it and ${X} add to 180°.`, fig, figKey,
      steps:(L, key) => L <= 1 ? SENL(`It lands ${lvw("beside", key, "m")} ${X}.`, `Together they make a ${lvw("straight line", key, "m")}`, `A straight line is ${lvw("180°", key)}`, `<span class="nw">${X} = 180° − ${lvw(v + "°", key)} = ${lvw(x + "°", key)}</span>`) : (key ? "" : wls(2)) + DEGL(`${X} is`, x, key), why:li < 2 ? (ty === "coint" ? RSN.coint : "") : XP(whyP(q)) });
  }
  /* ---------- E: every angle of one size ---------- */
  const wEvery = oneP({ sweet:[apTap], mild:[apTap], medium:[apTap, asL(apTap, "mild")], spicy:[apTap, asL(apTap, "medium")] }, "E", it => { const s = it.steps[0], q = s.q, n = s.sol.size, K = [...s.sol]; return { fig:figP(q), figKey:figP(Object.assign({}, q, { W:K.map(k => ({ k, live:it.key !== "x", c:"ok" })) })), ask:it.q.replace(/^(.*?)Mark /, "$1Shade ").replace(/with the shaded one\.$/, "with the one that is shaded."), steps:(L, key) => ANS("How many are there?", String(n), key).replace("frLn w", "frLn s") + (L >= 2 ? QL("How do you know?", stripT(XP(s.why())), key) : NIL), why:li_(it.lv || "sweet") >= 0 && !/tapNo|tapTurn/.test(it.key) ? XP(s.why()) : "" }; });
  /* ---------- F: say why ---------- */
  const wWhyP = oneP({ sweet:[asL(apWhy, "medium")], mild:[asL(apWhy, "medium")], medium:[asL(apWhy, "medium"), asL(apBest, "medium")], spicy:[apWhy, apBest] }, "F", (it, level) => { const c = `<i class="lv">c</i>`; if(it.key === "best") return { full:true, fig:figP(it.mq, {}, { mx:66 }) }; const q = it.mq, v = vG(q), x = vX(q), eq = eqPair(pairK(q.g, q.x)); return level === "sweet" || level === "mild" ? { fig:figP(q), steps:(L, key) => SENL(`Slide it onto ${c}, so ${c} = ${lvw(v + "°", key)}`, `Why? ${lvw("corresponding", key, "pv")} angles`, eq ? `${c} and ${X} are ${lvw("vertically opposite", key, "pv")}` : `${c} and ${X}: on a ${lvw("straight line", key, "pv")}`, `So ${X} = ${eq ? "" : `180° − ${lvw(v + "°", key)} = `}${lvw(x + "°", key)}`), why:"" } : { fig:figP(q), ask:it.q.replace(/ Use (<i[^>]*>c<\/i>) to show why/, " Use $1 to explain why"), steps:(L, key) => (key ? "" : wls(3)) + DEGL(`${X} is`, x, key) }; });
  /* ---------- G: when the lines aren't parallel ---------- */
  const wNotP = oneP({ sweet:[asL(apFits, "mild")], mild:[asL(apFits, "mild")], medium:[apStill, asL(apFits, "mild")], spicy:[apTilt, asL(apStill, "medium")] }, "G", it => { const s = it.steps[0]; if(it.key === "still") return { full:true, fig:figP(Object.assign({}, it.mq, { x:null, M:true }), {}, { mx:66 }) }; if(it.key === "tilt") return { full:true, fig:figP(Object.assign({}, it.mq, { x:null, xN:null, W:[{ k:it.mq.x, live:true, c:"blue" }] })) }; return { full:true, fig:figP(s.q, {}, { W:440, H:270, k:.23, mx:96 }), ask:`Nothing here says that the lines are parallel. Trace the shaded angle, and slide it to the other crossing${s.q.ty === "alt" ? ". Then turn it on the spot" : ""}. Compare it with ${X}.`, steps:(L, key) => rowP(s.rows[0], L, key) + ANS("About how many degrees out is it?", `${Math.abs(s.q.tilt || 0)}°`, key).replace("frLn w", "frLn s") + rowP(s.rows[1], L, key) + (L >= 2 ? QL("How do you know?", stripT(s.why()).replace(/^.*?\. /, ""), key) : "") }; });
  /* ---------- H: what changes? ---------- */
  const wChange = oneP({ sweet:[apFar, asL(apTurnE, "mild")], mild:[apTurnE, asL(apFar, "sweet")], medium:[apTurnE, apLean], spicy:[apLean, apTurnE] }, "H", (it, level) => { const s = it.steps[0], q = it.mq; return { fig:figP(q, {}, it.key === "far" ? { H:240 } : {}), steps:(L, key) => TICKS("", s.opts.map(z => z.h), s.opts.findIndex(z => z.ok), key) + (level === "sweet" ? "" : key ? "" : `<div class="ind wt0">Why?</div>` + wls(level === "spicy" ? 2 : 1)) }; });
  /* ---------- I: a parallel line through a point ---------- */
  function wDrawPar(level, i, o, used){
    const li = li_(level), th = uq(used, () => thR(li ? "medium" : "sweet", 48, 132), z => "I" + z), top = half(), gs = pick(["UR", "UL", "LL", "LR"]), g = "p" + gs, rot = [0, pick([-1, 1]) * rnd(6, 14), pick([-1, 1]) * rnd(6, 16), pick([-1, 1]) * rnd(8, 20)][li], q = { th, tilt:0, rot, g:li === 2 ? pick(["pLL", "pLR"]) : g, x:null, par:false, gap:1.05, len:2.6 }, v = vG(q), ty = li === 2 ? pick(["alt", "coint"]) : "corr", xk = ty === "alt" ? "q" + OPQ[q.g.slice(1)] : ty === "coint" ? "qU" + q.g[2] : "q" + q.g.slice(1), xs = ty === "coint" ? 180 - v : v;
    const F = key => () => { const W = 440, H = 285, g0 = apGeo(q, W, H, { pad:10 }), ln = (a, b, c, w) => `<path d="M${f2(a[0])} ${f2(a[1])}L${f2(b[0])} ${f2(b[1])}" stroke="${c}" stroke-width="${w}" stroke-linecap="round"/>`; let h = ""; if(key) h += wedG(q, g0, { k:xk, t:li === 3 ? "" : DGR(xs), c:"ok" }) + (li === 3 ? wedG(q, g0, { k:q.g, t:"", c:"ok" }) : ""); h += ln(g0.A, g0.B, INKX, 3); if(li < 3) h += ln(g0.E, g0.F, INKX, 3); else if(key) h += ln(g0.E, g0.F, KOK, 2.6); if(key) h += ln(g0.C, g0.D, KOK, 3.4); if(li < 3) h += wedG(q, g0, { k:q.g, t:DGR(v), c:"blue" }); h += `<circle cx="${f2(g0.Q[0])}" cy="${f2(g0.Q[1])}" r="5" fill="${INKX}"/>` + labG(atA(g0.Q, rot + (th < 90 ? (th + 180) / 2 : th / 2) + (xk === (th < 90 ? "qLR" : "qLL") ? 0 : 180), 21), "Q", 21, INKX, "ui"); return picS(svgQ(W, H, h, "apP", "A line, and a point Q that isn’t on it"), PK); };
    return PRQ("dp" + th + level, { cc:"wsTrue", ask:[`Draw a line through Q that is parallel to the other line. Trace the shaded angle, and slide it to Q.`, `Draw a line through Q that is parallel to the other line. Use a protractor: make a corresponding angle at Q.`, `Draw a line through Q that is parallel to the other line. This time, make <b>${ty === "alt" ? "an alternate" : "a co-interior"}</b> angle at Q. How big must it be?`, `Draw a line through Q that is parallel to the other line. Choose your own line to cross them, and mark the two angles that make it work.`][li], fig:F(false), figKey:F(true), steps:(L, key) => li === 2 ? DEGL("The angle at Q is", xs, key) : li === 3 ? QL("How do your two angles show that the lines are parallel?", "they are corresponding angles (or alternate angles) and they are equal, or co-interior angles that add to 180°", key) : NIL, why:li === 3 ? "One way is shown. Any line across works." : `Check with a ruler: the two lines should be the same distance apart all the way along.` });
  }
  /* ---------- J: only two sizes · K: gates and streets ---------- */
  const wTwoP = oneP({ sweet:[asL(apCount, "medium"), asL(apTwo, "medium")], mild:[asL(apTwo, "medium"), asL(apCount, "medium")], medium:[apTwo, asL(apTwo, "spicy"), apCount], spicy:[apTwo, apTwo, apCount] }, "J", (it, level) => it.key === "times" || it.key === "more" ? { steps:(L, key) => (key ? "" : wls(L >= 2 ? 2 : 1)) + row(WD0("The two sizes:"), key ? gK(`${it.steps[0].fields[0].ans}° and ${it.steps[0].fields[1].ans}°`) : `<span class="nwf">${LNF("s")}<span class="wd">and</span>${LNF("s")}</span>`) } : {}), wStoryP = oneP({ sweet:[apStory], mild:[apStory], medium:[asL(apStory, "mild")], spicy:[asL(apStory, "mild")] }, "K", (it, level) => { const f = it.steps[0].fields[0]; return { steps:(L, key) => (key ? "" : level === "sweet" ? wls(1) : `<div class="ind wt0">Say how you know:</div>` + wls(L >= 2 ? 2 : 1)) + DEGL(`${X} is`, f.ans, key) }; });
  /* ---------- L: spot the mistake ---------- */
  const wMisP = oneP({ sweet:[apMis], mild:[apMis], medium:[apMis], spicy:[apMis, apAsn] }, "L", (it, level) => { const s = it.steps[0]; if(it.key === "asn") return { full:true, fig:"" }; const w = level === "medium" || level === "spicy"; return { full:true, fig:() => picS(it.pic, PK, 60), steps:(L, key) => w && L >= 2 && !key ? `<div class="ind wt0">What would you say?</div>` + wls(2) : TICKS("", s.opts.map(z => z.h), s.opts.findIndex(z => z.ok), key) }; });
  /* ---------- M: draw your own ---------- */
  const OWNP = [
    [[60, "one of the angles is 60°"], [45, "one of the angles is 45°"], [70, "one of the angles is 70°"], [110, "one of the angles is 110°"], [50, "one of the angles is 50°"], [125, "one of the angles is 125°"]],
    [[55, "two <b>alternate</b> angles are both 55°"], [70, "two <b>co-interior</b> angles are 70° and 110°"], [65, "two <b>corresponding</b> angles are both 65°"], [50, "two <b>co-interior</b> angles are 50° and 130°"], [115, "two <b>alternate</b> angles are both 115°"], [75, "two <b>corresponding</b> angles are both 75°"]],
    [[60, "one <b>co-interior</b> angle is twice as big as the other"], [65, "two of the angles add to 130°"], [45, "one <b>co-interior</b> angle is three times as big as the other"], [55, "three of the angles, not all one size, add to 235°"], [70, "two of the angles add to 220°"]],
    [[70, "one of the angles is 40° bigger than another one"], [36, "one of the angles is four times as big as another one"], [90, "all eight angles are the same size"], [80, "one of the angles is 20° bigger than another one"], [72, "one of the angles is one and a half times as big as another one"], [40, "three of the angles, not all one size, add to 220°"]]];
  function wOwn(level, i, o, used){
    const li = li_(level), [a, w] = uq(used, () => pick(OWNP[li]), z => "M" + z[1]), F = key => () => { const q = { th:a, tilt:0, rot:0, g:"pLL", x:null, fix:true, gap:1.02 }, W = 440, H = 262, g = apGeo(q, W, H, { pad:12 }), ln = (p, r, c, k) => `<path d="M${f2(p[0])} ${f2(p[1])}L${f2(r[0])} ${f2(r[1])}" stroke="${c}" stroke-width="${k}" stroke-linecap="round"/>`; let h = ln(g.A, g.B, INKX, 3) + ln(g.C, g.D, INKX, 3); [["A", "B"], ["C", "D"]].forEach(([p, r]) => { const m = [lpM(g[p][0], g[r][0], .06), g[p][1]]; h += `<path d="M${f2(m[0] - 7)} ${f2(m[1] - 6)}L${f2(m[0])} ${f2(m[1])}L${f2(m[0] - 7)} ${f2(m[1] + 6)}" fill="none" stroke="${INKX}" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>`; }); if(key) h += K8.map(k => wedG(q, g, { k, t:DGR(Math.round(sizeK(q, k))), c:"ok", fs:.86 })).join("") + ln(g.E, g.F, KOK, 3.2); return picS(svgQ(W, H, h, "apP", "Two parallel lines"), PK); };
    const b = 180 - a; return PRQ("ow" + w, { cc:"wsTrue", ask:`Draw a line across the two parallel lines so that ${w}. Write the size of ${li < 2 ? "all eight" : "each different"} angle${li < 2 ? "s" : ""} on it.`, fig:F(false), figKey:F(true), steps:(L, key) => li < 2 ? NIL : (key ? "" : wls(1)) + DEGL("The line crosses at", a, key), why:li < 2 ? "Yours may lean the other way." : { "one <b>co-interior</b> angle is twice as big as the other":"Three equal parts make 180°, so one part is 60°.", "one <b>co-interior</b> angle is three times as big as the other":"Four equal parts make 180°, so one part is 45°.", "two of the angles add to 130°":"130° isn’t 180°, so they are the same size: 65° each.", "two of the angles add to 220°":"220° isn’t 180°, so they are the same size: 110° each, and the other size is 70°.", "three of the angles, not all one size, add to 235°":"Two different ones make 180°, and that leaves 55°.", "three of the angles, not all one size, add to 220°":"Two different ones make 180°, and that leaves 40°.", "one of the angles is 40° bigger than another one":"180° − 40° = 140°, and half of that is 70°.", "one of the angles is 20° bigger than another one":"180° − 20° = 160°, and half of that is 80°.", "one of the angles is four times as big as another one":"Five equal parts make 180°, so one part is 36°.", "all eight angles are the same size":"The two sizes add to 180°, so both are 90°.", "one of the angles is one and a half times as big as another one":"Two and a half parts make 180°, so one part is 72°, and the other angle is 108°." }[w] || "" });
  }
  /* ---------- N: discs to cut out ---------- */
  function wDisc(level, i, o, used){
    const th = uq(used, () => pick([62, 118, 58, 122]), z => "N"), q = { th, tilt:0, rot:0, len:3.2, par:true }, Sx = 86, R = Sx * .88, one = (z, n) => { const c = R + 6, W = 2 * R + 12; return `<svg class="pcPic apP" viewBox="0 0 ${f1n(W)} ${f1n(W)}" role="img" aria-label="A disc with an angle of ${z} degrees on it"><circle cx="${c}" cy="${c}" r="${f1n(R)}" fill="none" stroke="${INKX}" stroke-width="1.6" stroke-dasharray="6 4"/><path d="${sector([c, c], 0, z, R * .5)}" fill="#d1d5db"/><path d="M${f2(c + R)} ${c}H${c}L${atA([c, c], z, R).map(f2).join(" ")}" fill="none" stroke="${INKX}" stroke-width="4.4" stroke-linejoin="round"/>${labG(atA([c, c], z / 2, R * .7), n, 25, INKX, "ui")}</svg>`; };
    const big = Math.max(th, 180 - th), sm = 180 - big;
    return PRQ("disc", { full:true, cc:"wsCut", ask:"No tracing paper? Cut out the two discs, and move them on the figure. The lines are parallel, and M is halfway between the crossings.", fig:() => `<div class="fldR">${picS(apP(Object.assign({}, q, { M:true, W:LTS }), {}, { W:620, H:330, pad:12, mx:Sx, fs:23, r:27, aria:"Two parallel lines crossed by a third line. The eight angles are named a to h." }), .236, 150)}<div class="dscR">${mmW(one(sm, "1"), .236)}${mmW(one(big, "2"), .236)}</div></div>`, figKey:() => "", steps:(L, key) => [["Put disc 1 on an angle that it fits. Slide it along to the other crossing. Does it still fit?", "yes"], ["How many of the eight angles does disc 1 fit on? How many does disc 2 fit on?", "4 and 4"], ["Put disc 1 and disc 2 side by side at one crossing. What do they make together?", "a straight line, 180°"], ["Hold disc 1 on an angle between the lines. Move it to the other crossing with a half-turn about M. Which angle does it land on?", "the one between the lines on the opposite side: the alternate angle"]].map(([h, a], k) => `<div class="prfH ind">${k + 1}. ${h}</div>` + (key ? row(`<b class="gK wdK">${a}</b>`) : wls(1))).join(""), why:"" });
  }

  /* ---------- the page ---------- */
  const TYPES = [
    T_("A", "#1d4ed8", "#eff6ff", 1, "Trace it, and move it", "A page to do with tracing paper: slide it, turn it, and see which angles it covers.", "slide a: it covers e", "Which angles does one tracing fit on?", SAFE(wTrace), { max:2 }),
    T_("B", "#6d28d9", "#faf5ff", 2, "One angle gives you all eight", "Write every size on the figure. At Medium the lines aren’t parallel.", "65° gives four of 65° and four of 115°", "How many different sizes are there?", SAFE(wEightP), { max:8 }),
    T_("C", "#0f766e", "#f0fdfa", 2, "Which move?", "The name of the pair, how the tracing gets there, and x.", "alternate: a half-turn about M, and it fits", "Slide it, or turn it?", SAFE(wMove), { max:10 }),
    T_("D", "#b45309", "#fffbeb", 2, "Slide it beside its partner", "Draw where the angle lands: the two make a straight line.", "x = 180° − 62° = 118°", "What do the two of them make together?", SAFE(wBeside), { max:10 }),
    T_("E", "#be185d", "#fdf2f8", 2, "Every angle of one size", "Shade them all. From Medium, not every line is parallel.", "three more on parallel lines, one more when they aren’t", "Would a tracing fit there?", SAFE(wEvery), { max:10 }),
    T_("F", "#0369a1", "#f0f9ff", 2, "Say why", "Two steps that show why angles are equal, or add to 180°.", "slide it onto c, and c is opposite x", "What do you know, and why?", SAFE(wWhyP), { max:8 }),
    T_("G", "#7c2d12", "#fff7ed", 1, "When the lines aren’t parallel", "Compare with a tracing, and decide what is still true.", "the tracing is 8° too big, so they aren’t parallel", "Don’t trust your eyes.", SAFE(wNotP), { max:6 }),
    T_("H", "#15803d", "#f0fdf4", 2, "What changes?", "A line moves away, or turns. What happens to x?", "the shaded angle gets 10° bigger, so x gets 10° smaller", "Picture the tracing as the line moves.", SAFE(wChange), { max:8 }),
    T_("I", "#a16207", "#fefce8", 2, "Draw a parallel line", "Through a point, with a tracing, a protractor, or a line of your own.", "make an equal corresponding angle at Q", "Which angle do you need at Q?", SAFE(wDrawPar), { max:6 }),
    T_("J", "#7c3aed", "#f5f3ff", 2, "Only two sizes", "Work backwards from what is said about two of the angles.", "one is 4 times the other: 36° and 144°", "What do the two sizes add to?", SAFE(wTwoP), { max:8 }),
    T_("K", "#4338ca", "#eef2ff", 2, "Gates and streets", "Parallel lines in real things.", "the brace of a gate", "Where are the parallel lines?", SAFE(wStoryP), { max:8 }),
    T_("L", "#b91c1c", "#fef2f2", 1, "Spot the mistake", "Somebody’s reasoning to put right. At Spicy: always, sometimes or never.", "“176° is close to 180°”", "What went wrong?", SAFE(wMisP), { max:6 }),
    T_("M", "#334155", "#f8fafc", 2, "Draw your own", "A line across two parallel lines, to fit what is said.", "so that two of the angles add to 130°", "Work out the angle first.", SAFE(wOwn), { max:5 }),
    T_("N", "#475569", "#f8fafc", 1, "Discs to cut out", "For a class with no tracing paper: two discs to move on the figure.", "disc 1 fits four of the eight", "What do the discs show you?", SAFE(wDisc), { max:1, off:true, tag:"scissors", tagCls:"extra" })
  ];
  function example(o){
    OPTS = o; if(!"ABCDEFGHIJKLM".split("").some(onT)) return ""; const q = { th:62, tilt:0, rot:0, g:"pLR", x:"qUR", ty:"coint" };
    return exS(picS(apP(q, { tr:.8, tx:1, ln:1 }, { W:440, H:262, pad:8, aria:"Two parallel lines crossed by a third line. The shaded angle of 118 degrees has been slid to the other crossing, beside x" }).replace(/rgba\(186,214,254,\.42\)/, "rgba(148,163,184,.10)").replace(/#60a5fa/, "#6b7280").replace(/rgba\(37,99,235,\.34\)/, "rgba(107,114,128,.35)"), .15, 60), `find ${X}, and say why.`, [["Move it", "slide 118° along", "the lines are parallel, so it fits"], ["Look", "it is beside " + X, "they make a straight line"], ["Work it out", `${X} = 180° − 118° = 62°`, "co-interior angles add to 180°"]]);
  }
  startPage({ title:"Parallel Lines: Slide, Turn, Explain", paper:"Parallel Lines: Slide, Turn, Explain", code:() => "Stage 4 · MA4‑ANG‑C‑01",
    types:TYPES, levels:LV_(["level lines, and sentences to finish", "lines that are turned, and sentences to finish", "lines that aren’t parallel, and reasons to write", "work backwards, and “explain it”"]), example,
    yourTurn:turnQ([["AB", "Find two parallel lines in this room, and something that crosses them. Which angles match?"], ["CD", "Draw a pair of angles for a friend. Which move takes one to the other?"], ["EF", "How would you explain to somebody at home why alternate angles are equal, with only a piece of paper?"], ["G", "How could a builder check that two rails are parallel, with only one angle to copy?"], ["H", "What happens to all eight angles when the transversal turns until one of them is 90°?"], ["IM", "Use the two edges of a ruler to draw parallel lines. Check them with an angle."], ["J", "Make up a clue about two of the eight angles for a friend. Is there only one answer?"], ["K", "Where have you seen parallel lines with something across them? What was the angle for?"], ["L", "Write a mistake that somebody could make here. What would you say to them?"]], ["Which question made you think the most? Why?", "Write a question like one of these for a friend, and its answer."]),
    api:{ apP, sizeK } });
