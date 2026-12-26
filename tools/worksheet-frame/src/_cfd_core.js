  /* =====================================================================
     COMPARING AND ORDERING FRACTIONS AND DECIMALS: THE WORKSHEET'S BANK (built file: do not edit)
     Written by tools/fractions-quiz/build.py: the teaching tools' engines, cut from their tool-shell sources and
     wrapped; the quizzes' question makers; then the linear family's ws/common.js, the functions family's ws/fcom.js,
     and this family's ws/frc.js and ws/cfd.js. Change a tool's maths or these files, then re-run build.py and
     tools/worksheet-frame/rebuild.py . comparing-fractions-and-decimals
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
ENG.wb = (function(HOOK){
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
     WHICH IS BIGGER?: settings
     ===================================================================== */
  const STORE = "mmt.whichIsBigger.v1";
  const TABS = [1, 2, 3, 4];
  const TAG = { 1:"What fits both?", 2:"Same amount", 3:"Which is bigger?", 4:"Put them in order" };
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


  /* =====================================================================
     THE QUESTIONS
     ===================================================================== */
  const LMIX = ["sweet", "mild", "mild", "med", "med", "spicy"];
  const F_A = "#bfdbfe", F_B = "#fed7aa";

  /* ---------------- tab 1: two ropes ---------------- */
  const ROPE = [{ t:"Two ropes", o:"rope", u:"m" }, { t:"Two ribbons", o:"ribbon", u:"cm" }, { t:"Two planks", o:"plank", u:"cm" }];
  function mkHcf(l){
    for(let i = 0; i < 400; i++){
      const z = { sweet:[rnd(2, 5), rnd(2, 3), rnd(3, 4), 20], mild:[rnd(3, 8), rnd(2, 4), rnd(3, 6), 40], med:[rnd(4, 12), rnd(3, 5), rnd(4, 7), 72], spicy:Math.random() < .25 ? [1, rnd(8, 21), rnd(9, 25), 25] : [rnd(6, 15), rnd(4, 8), 0, 108] }[l], g = z[0], p = z[1], q = z[2] || p + rnd(1, 2);
      if(q <= p || gcd(p, q) !== 1 || g * q > z[3] || g === 1 && (facs(p).length < 3 || facs(q).length < 3)) continue;
      return { kind:"hcf", a:g * p, b:g * q, c:rnd(0, 2) };
    }
    return { kind:"hcf", a:12, b:18, c:0 };
  }
  /* ---------------- tab 2: one bar, cut or joined ---------------- */
  const prop = (n, d) => gcd(n, d) === 1;
  function mkSame(l){
    const cut = (dm, km, top) => { for(;;){ const d = rnd(2, dm), n = rnd(1, d - 1), k = rnd(2, km); if(prop(n, d) && d * k <= top) return { kind:"cut", n, d, k }; } };
    const join = (gm, dm, top, two) => { for(;;){ const d = rnd(2, dm), n = rnd(1, d - 1), g = rnd(2, gm); if(prop(n, d) && d * g <= top && d > 2 && (two ? !isP(g) : isP(g)) && (d * g <= 60)) return { kind:"join", n:n * g, d:d * g }; } };
    const miss = (dm, km, top) => { for(;;){ const d = rnd(3, dm), n = rnd(1, d - 1), k = rnd(3, km); if(prop(n, d) && d * k <= top) return { kind:"miss", n, d, D:d * k, want:Math.random() < .7 ? "top" : "bot" }; } };
    const via = () => { for(;;){ const p = rnd(3, 7), n = rnd(1, p - 1), g = rnd(2, 4), k = rnd(2, 8); if(prop(n, p) && prop(g, k) && k > g && k % g && p * k <= 50) return { kind:"miss", n:n * g, d:p * g, D:p * k, want:"top" }; } };
    const mix = (dm, wm, ok) => { for(;;){ const d = rnd(2, dm), w = rnd(1, wm), r = rnd(1, d - 1); if(prop(r, d) && (!ok || ok.includes(d))) return { kind:"mix", n:w * d + r, d }; } };
    const unmix = (dm, wm, dec) => { for(;;){ const d = dec ? pick([2, 4, 5, 10, 20]) : rnd(2, dm), w = rnd(1, wm), n = rnd(1, d - 1); if(prop(n, d)) return { kind:"unmix", w, n, d, dec:!!dec }; } };
    return { sweet:[() => cut(5, 3, 15), () => cut(4, 4, 16), () => mix(4, 2)], mild:[() => cut(8, 5, 32), () => join(5, 6, 24), () => miss(6, 5, 24), () => mix(6, 3), () => unmix(6, 3)], med:[() => join(8, 8, 48, 1), () => miss(9, 6, 45), () => mix(5, 3, [2, 4, 5]), () => unmix(8, 4), () => join(12, 6, 60, 1)], spicy:[via, () => join(12, 9, 60, 1), () => mix(9, 5, [3, 6, 8, 9]), () => unmix(0, 3, 1), via] }[l];
  }
  const isP = n => facs(n).length === 2;
  /* ---------------- tab 3: two numbers ---------------- */
  /* the quick ways, and whether each one works for A and B */
  const under = z => z[1] - z[0], sideH = z => Math.sign(2 * z[0] - z[1]);
  const QW = { bot:(a, b) => a[1] === b[1], top:(a, b) => a[0] === b[0], half:(a, b) => sideH(a) !== sideH(b), one:(a, b) => under(a) === under(b) && under(a) > 0 };
  const wayOf = (a, b) => QW.bot(a, b) ? "bot" : QW.top(a, b) ? "top" : QW.one(a, b) && under(a) < 3 ? "one" : QW.half(a, b) ? "half" : QW.one(a, b) ? "one" : "den";
  function mkCmp(l){
    const two = f => { for(let i = 0; i < 900; i++){ const z = f(); if(z && (cmpQ(rat(...z[0]), rat(...z[1])) !== 0 || z[2])) return Object.assign({ kind:"cmp", A:z[0], B:z[1] }, z[3]); } return { kind:"cmp", A:[2, 3], B:[3, 5] }; }, fr = (lo, hi) => { const d = rnd(lo, hi); return [rnd(1, d - 1), d]; };
    const want = (w, lo, hi, x) => () => two(() => { const a = fr(lo, hi), b = fr(lo, hi); return wayOf(a, b) === w && (!x || x(a, b)) ? [a, b] : null; });
    const bot = () => two(() => { const d = rnd(5, 12), a = rnd(1, d - 1), b = rnd(1, d - 1); return a !== b ? [[a, d], [b, d]] : null; }), top = want("top", 3, 12, (a, b) => a[0] > 1), one = want("one", 3, 12, a => under(a) === 1), half = want("half", 5, 12, (a, b) => prop(...a) && prop(...b));
    const mult = want("den", 3, 12, (a, b) => b[1] % a[1] === 0 && b[1] <= 24 && prop(...a) && prop(...b)), den = m => want("den", 3, 12, (a, b) => { const L = lcm(a[1], b[1]); return prop(...a) && prop(...b) && L !== a[1] && L !== b[1] && L <= m; });
    const same = () => two(() => { const a = fr(3, 6), k = rnd(2, 4); return prop(...a) && a[1] * k <= 20 ? [a, [a[0] * k, a[1] * k], true] : null; });
    const close = () => two(() => { const a = fr(5, 12), b = fr(5, 12), L = lcm(a[1], b[1]), d = Math.abs(a[0] / a[1] - b[0] / b[1]); return wayOf(a, b) === "den" && prop(...a) && prop(...b) && L <= 60 && L !== a[1] && L !== b[1] && d < .055 ? [a, b] : null; }), over = () => two(() => { const d = rnd(3, 6), e = rnd(3, 7), a = [rnd(d + 1, 2 * d - 1), d], b = [rnd(e + 1, 2 * e - 1), e], L = lcm(d, e); return wayOf(a, b) === "den" && prop(...a) && prop(...b) && L <= 42 && L > Math.max(d, e) && Math.abs(a[0] / d - b[0] / e) < .16 ? [a, b] : null; }), two2 = want("one", 5, 12, (a, b) => under(a) === 2 && prop(...a) && prop(...b));
    const dec = (p, eq) => { for(;;){ const [x, y] = p(); if(+x !== +y || eq) return Math.random() < .5 ? { kind:"dec", A:x, B:y } : { kind:"dec", A:y, B:x }; } }, D = (n, p) => (n / Math.pow(10, p)).toFixed(p);
    /* the longer one is the smaller one, or the longer one is the bigger one */
    const d12 = () => dec(() => { const t = rnd(2, 9); return Math.random() < .6 ? [D(t, 1), D(rnd(11, t * 10 - 1), 2)] : [D(t, 1), D(t * 10 + rnd(1, 9), 2)]; }), d0 = () => dec(() => { const t = rnd(2, 9); return [D(t, 2), D(rnd(1, t), 1)]; }), dq = () => { const t = rnd(2, 9); return dec(() => [D(t, 1), D(t * 10, 2)], true); };
    const d23 = () => dec(() => { const t = rnd(12, 97); return Math.random() < .6 ? [D(t, 2), D(t * 10 - rnd(1, 9), 3)] : [D(t, 2), D(t * 10 + rnd(1, 9), 3)]; }), d13 = () => dec(() => { const t = rnd(2, 9); return [D(t, 1), D(t * 100 - rnd(1, 99), 3)]; }), dz = () => dec(() => { const t = rnd(2, 9), x = rnd(1, 9); return [D(t * 10 + x, 2), D(t * 100 + x, 3)]; }), dw = () => dec(() => { const w = rnd(1, 3), t = rnd(2, 9); return [D(w * 10 + t, 1), D(w * 100 + rnd(11, t * 10 - 1), 2)]; });
    const btw = () => { for(;;){ const d = rnd(4, 9), n = rnd(1, d - 2); return { kind:"btw", n, d }; } }, btd = () => { const p = pick([1, 2]), n = rnd(p === 1 ? 2 : 13, p === 1 ? 8 : 87); return { kind:"btw", n, d:Math.pow(10, p), dec:p }; };
    return { sweet:[bot, top, top, () => dec(() => { const a = rnd(1, 9), b = rnd(1, 9); return [D(a, 1), D(b, 1)]; })], mild:[half, one, mult, mult, d12, d0, dq, same], med:[() => den(40)(), () => den(60)(), one, half, d23, d13, dw, () => den(40)()], spicy:[close, close, over, btw, btd, dz, two2] }[l];
  }
  /* ---------------- tab 4: cards for the number line ---------------- */
  const P4 = {
    sweet:{ r:[0, 1], n:4, gap:.099, L:() => [FN(1, 2), FN(1, 4), FN(3, 4), FN(1, 10), FN(7, 10), FN(9, 10), FN(1, 5), FN(2, 5), DN("0.2"), DN("0.3"), DN("0.4"), DN("0.6"), DN("0.7"), DN("0.8"), DN("0.9"), PCN("10"), PCN("20"), PCN("30"), PCN("40"), PCN("60"), PCN("70"), PCN("80"), PCN("90")] },
    mild:{ r:[0, 2], n:4, gap:.13, L:() => [MN(1, 1, 4), MN(1, 1, 2), MN(1, 3, 4), MN(1, 1, 5), MN(1, 9, 10), FN(3, 2), FN(5, 4), FN(6, 5), FN(7, 4), FN(2, 5), FN(3, 5), FN(4, 5), FN(3, 10), DN("0.35"), DN("0.05"), DN("0.65"), DN("1.1"), DN("1.85"), DN("0.15"), DN("0.9"), DN("1.45"), PCN("5"), PCN("45"), PCN("75"), PCN("110"), PCN("125"), PCN("150"), PCN("165")] },
    med:{ r:[-1, 1], n:3, gap:.13, L:() => [FN(1, 3), FN(2, 3), FN(3, 8), FN(5, 8), FN(7, 8), FN(1, 8), FN(5, 6), FN(1, 6), DN("0.45"), DN("0.08"), DN("0.7"), DN("0.62"), DN("0.305"), PCN("4"), PCN("15"), PCN("58"), PCN("85"), PCN("37.5")] }
  };
  const NEG = [["-3/4", "-0.7"], ["-2/5", "-0.35"], ["-1/4", "-0.3"], ["-5/8", "-0.7"], ["-1/2", "-0.45"], ["-0.6", "-0.55"], ["-1/10", "-0.05"], ["-3/5", "-0.65"], ["-4/5", "-0.9"], ["-0.2", "-0.25"], ["-7/8", "-0.8"], ["-1/3", "-0.4"]];
  const CLOSE = [[1, 3], [2, 3], [1, 6], [5, 6], [3, 8], [5, 9], [4, 9], [5, 11], [7, 8], [3, 7], [7, 9], [2, 11]];
  function mkOrd(l){
    if(l === "spicy"){
      const [n, d] = pick(CLOSE), v = n / d, lo = Math.floor(v * 100 + 1e-9), s = Math.random() < .3 ? -1 : 1, sg = s < 0 ? "-" : "", D = decOf(rat(n, d)), F = FN(s * n, d), X = DN(`${sg}0.${String(lo).padStart(2, "0")}`), Y = PCN(`${sg}${lo + 1}`);
      let L = [F, X, Y], eq = false; if(D.rep && D.rep.length < 3 && Math.random() < .3){ L = [F, RN(`${D.w}.${D.s}`, D.rep, s < 0), pick([X, Y])]; eq = true; }
      const K = L.length, far = [FN(1, 2), DN("0.05"), PCN("12"), DN("0.9"), FN(1, 4), PCN("70"), FN(-1, 2), DN("-0.75"), PCN("95"), DN("-0.2"), FN(-1, 10), DN("0.6"), FN(3, 4)];
      for(const x of shuffle(far)){ if(L.length >= 5) break; if(L.every(y => Math.abs(y.q.v - x.q.v) > .17)) L.push(x); }
      const w = [s * lo / 100 - .01, s * lo / 100 + .02], win = s > 0 ? w : [s * lo / 100 - .02, s * lo / 100 + .01];
      return { kind:"ord", L:shuffle(L), r:L.some(x => x.q.v < 0) ? [-1, 1] : [0, 1], pair:eq ? null : Math.random() < .5 ? [nmT(F), nmT(X)] : [nmT(F), nmT(Y)], zoom:win.map(r6), eq:eq ? [nmT(F), nmT(L[1])] : null, trio:[...Array(K).keys()].map(i => nmT(L[i])) };
    }
    const Z = P4[l], pool = shuffle(Z.L()), L = []; let pair = null;
    if(l === "med"){ const p = pick(NEG).map(N_); L.push(...p); pair = p.map(nmT); }
    const want = Z.n + L.length; for(const x of pool){ if(L.length >= want) break; if(L.every(y => Math.abs(y.q.v - x.q.v) >= Z.gap) && L.filter(y => y.k === x.k).length < 2) L.push(x); }
    return { kind:"ord", L:shuffle(L), r:Z.r, pair, neg:!!pair };
  }

  let lastL = "", lastK = "";
  function atLev(t, l, i){
    if(!["sweet", "mild", "med", "spicy"].includes(l)) l = "sweet";
    const first = i === 0; let q = null;
    if(t === 1) q = first ? { sweet:{ kind:"hcf", a:12, b:18, c:0 }, mild:{ kind:"hcf", a:24, b:30, c:0 }, med:{ kind:"hcf", a:48, b:60, c:1 }, spicy:{ kind:"hcf", a:84, b:98, c:2 } }[l] : mkHcf(l);
    else if(t === 2) q = first ? { sweet:{ kind:"cut", n:3, d:4, k:3 }, mild:{ kind:"join", n:9, d:12 }, med:{ kind:"join", n:12, d:18 }, spicy:{ kind:"miss", n:6, d:8, D:20, want:"top" } }[l] : pick(mkSame(l))();
    else if(t === 3) q = first ? { sweet:{ kind:"cmp", A:[3, 8], B:[3, 5] }, mild:{ kind:"cmp", A:[5, 6], B:[7, 8] }, med:{ kind:"cmp", A:[5, 8], B:[7, 12] }, spicy:{ kind:"btw", n:3, d:7 } }[l] : pick(mkCmp(l))();
    else q = first ? { sweet:{ kind:"ord", L:[PCN("40"), FN(3, 4), DN("0.9"), FN(1, 5)], r:[0, 1] }, mild:{ kind:"ord", L:[MN(1, 1, 4), DN("0.35"), PCN("150"), FN(4, 5)], r:[0, 2] }, med:{ kind:"ord", L:[DN("-0.7"), PCN("15"), FN(3, 8), FN(-3, 4), DN("0.62")], r:[-1, 1], pair:["\u22123/4", "\u22120.7"], neg:true }, spicy:{ kind:"ord", L:[DN("0.33"), PCN("70"), FN(1, 3), DN("0.05"), PCN("34")], r:[0, 1], pair:["1/3", "0.33"], zoom:[.32, .35], trio:["0.33", "1/3", "34%"] } }[l] : mkOrd(l);
    return Object.assign({ tab:t, l }, q);
  }
  function makeQ(t, set){ let l = set.lev; if(l === "mix"){ do l = pick(LMIX); while(l === lastL && Math.random() < .8); } lastL = l; let q; for(let i = 0; i < 8; i++){ q = atLev(t, l); if(q.kind + (q.A && q.A.length ? wayOf(q.A, q.B) : "") !== lastK) break; } lastK = q.kind + (q.kind === "cmp" ? wayOf(q.A, q.B) : ""); return q; }
  const DEFQ = {}; TABS.forEach(t => { DEFQ[t] = () => atLev(t, S.set.lev === "mix" ? "sweet" : S.set.lev, 0); });
  const qSig = q => q.kind + JSON.stringify([q.a, q.b, q.n, q.d, q.k, q.D, q.want, q.w, q.dec, q.A, q.B, q.L && q.L.map(nmT)]);
  const okQ = q => ({ ok:true, msg:"" });
  const outcomeOf = () => ["MA4-FRC-C-01", "Represents and operates with fractions, decimals and percentages to solve problems", false];

  /* ---------------- what follows from the question ---------------- */
  const fr2 = z => fH(z[0], z[1]), sgn = c => c < 0 ? "&lt;" : c > 0 ? "&gt;" : "=", sgT = c => c < 0 ? "<" : c > 0 ? ">" : "=";
  function derive(q){
    const R = {};
    if(q.kind === "hcf"){
      const g = HC(q.a, q.b), fa = facs(q.a), fb = facs(q.b), C = ROPE[q.c || 0]; Object.assign(R, { g, fa, fb, cf:fa.filter(x => q.b % x === 0), df:Math.abs(q.b - q.a), C });
      const lo = Math.min(q.a, q.b), only = [fa.filter(x => q.b % x && x <= Math.max(q.a, q.b)), fb.filter(x => q.a % x && x <= Math.max(q.a, q.b))], near = a => a.sort((x, y) => Math.abs(x - g) - Math.abs(y - g))[0];
      const mid = R.cf.filter(x => x > 1 && x < g), r0 = g === 1 ? 1 : mid.length && q.l !== "sweet" ? mid[mid.length - 1] : g, W = [near(only[0]), near(only[1])]; if(W[0] == null || W[1] == null || W[0] === W[1]){ const x = [...Array(lo).keys()].map(i => i + 1).filter(i => q.a % i && q.b % i); W[0] == null ? W[0] = x[0] : W[1] = x[0]; }
      R.fit = [r0, ...W.filter(x => x != null)]; R.r0 = fa.filter(x => q.b % x && x < q.a).pop() || fb.filter(x => q.a % x && x < lo).pop() || Math.min(lo, 5); return R;
    }
    if(q.kind === "join"){ const g = HC(q.n, q.d), ps = facs(g).filter(x => x > 1 && x < g); R.g = g; R.s = [q.n / g, q.d / g]; R.f1 = ps.length ? ps[0] : g; R.f2 = g / R.f1; R.m1 = [q.n / R.f1, q.d / R.f1]; return R; }
    if(q.kind === "cut"){ R.to = [q.n * q.k, q.d * q.k]; return R; }
    if(q.kind === "miss"){ const g = HC(q.n, q.d), direct = q.D % q.d === 0; R.via = direct ? null : [q.n / g, q.d / g]; R.g = g; const b = R.via || [q.n, q.d]; R.b = b; R.k = q.D / b[1]; R.N = b[0] * R.k; return R; }
    if(q.kind === "mix"){ R.w = Math.floor(q.n / q.d); R.r = q.n % q.d; R.W = R.w + (R.r ? 1 : 0); R.v = rat(q.n, q.d); return R; }
    if(q.kind === "unmix"){ R.N = q.w * q.d + q.n; R.W = q.w + 1; R.v = rat(R.N, q.d); if(q.dec){ const D = decOf(R.v); R.ds = D.s; R.p10 = Math.pow(10, D.s.length); R.g = R.p10 / q.d; } return R; }
    if(q.kind === "cmp"){ const a = q.A, b = q.B, L = lcm(a[1], b[1]); Object.assign(R, { way:wayOf(a, b), L, ka:L / a[1], kb:L / b[1], na:a[0] * L / a[1], nb:b[0] * L / b[1] }); R.c = Math.sign(R.na - R.nb); R.W = Math.max(1, Math.ceil(Math.max(a[0] / a[1], b[0] / b[1]) - 1e-9)); R.big = R.c > 0 ? a : b; R.sml = R.c > 0 ? b : a; return R; }
    if(q.kind === "dec"){ const A = DN(q.A), B = DN(q.B), p = Math.max(A.dp, B.dp), P = Math.pow(10, p); Object.assign(R, { A, B, p, P, na:Math.round(A.q.v * P), nb:Math.round(B.q.v * P) }); R.c = Math.sign(R.na - R.nb); R.sh = A.dp <= B.dp ? "A" : "B"; R.S = R.sh === "A" ? A : B; R.Lg = R.sh === "A" ? B : A; R.ns = R.sh === "A" ? R.na : R.nb; R.nl = R.sh === "A" ? R.nb : R.na; R.W = Math.max(1, Math.ceil(Math.max(A.q.v, B.q.v) - 1e-9)); return R; }
    if(q.kind === "btw"){ R.lab = (n, d) => q.dec ? DN((n / d).toFixed(Math.round(Math.log10(d)))) : FN(n, d); return R; }
    /* the cards */
    R.X = q.L; R.ix = s => q.L.findIndex(x => nmT(x) === s); R.o = [...q.L.keys()].sort((i, j) => cmpQ(q.L[i].q, q.L[j].q)); R.pair = q.pair ? q.pair.map(R.ix) : null; R.trio = q.trio ? q.trio.map(R.ix) : null; R.eq = q.eq ? q.eq.map(R.ix) : null;
    const hard = x => (x.k === "d" ? 0 : x.k === "r" ? 1 : x.k === "p" ? Math.abs(x.q.v) < .1 ? 5 : Math.abs(x.q.v) > 1 ? 4 : 2 : x.k === "m" ? 5 : [2, 10].includes(x.d) ? 2 : 6) - (q.trio && !q.trio.includes(nmT(x)) ? 4 : 0); R.cx = [...q.L.keys()].sort((i, j) => hard(q.L[j]) - hard(q.L[i]) || i - j)[0]; return R;
  }

  /* =====================================================================
     THE STEPS
     ===================================================================== */
  const REVEAL = ["fit", "use", "cut", "grp", "j1", "j2", "k", "top", "whole", "left", "wh", "add", "parts", "to", "unit", "mid", "close", "hund"];
  const STEPS = { hcf:stepsHcf, cut:stepsCut, join:stepsJoin, miss:stepsMiss, mix:stepsMix, unmix:stepsUnmix, cmp:stepsCmp, dec:stepsDec, btw:stepsBtw, ord:stepsOrd };
  function stepsFor(add0, q, R, set){ STEPS[q.kind](mixAdd(add0, q), q, R, set); }

  const ops = (n, d, k, s) => `${FR(`${n} ${s || "×"} ${k}`, `${d} ${s || "×"} ${k}`)}`;

  /* ---------------- tab 1: what fits both? ---------------- */
  function stepsHcf(add, q, R, set){
    const { a, b } = q, { g, C, fa, fb, cf, df } = R, u = C.u, M = x => `${x}\u00a0${u}`, r1 = R.fit[0], over = x => { const [p, s] = a % x ? [a, b % x === 0 ? b : 0] : [b, a % x === 0 ? a : 0]; return s ? `${M(x)} pieces fit ${M(s)} exactly. But on ${M(p)} there is ${M(p % x)} left over.` : `Neither ${C.o} works: ${M(a % x)} is left over on one, and ${M(b % x)} on the other.`; };
    add("try", "Try some lengths", `Change how long the pieces are. Do they fit both ${C.o}s?`, { dur:600, hands:true, sideKey:"try", side:() => tryCard() });
    add("fit", "Which one fits both?", `It has to fit both ${C.o}s, with nothing left over.`, { ask:askD(`Which length fits both ${C.o}s?`, R.fit.map((x, i) => [M(x), i ? over(x) : Yes(g === 1 ? `and it is the only one that does.` : `${a / x} pieces in one, and ${b / x} in the other.`)]), { ms:1600 }) });
    if(set.what && g > 1 && a !== b && (q.l === "med" || q.l === "spicy" || q.own && df <= Math.min(a, b))) add("dif", "A shortcut", `One ${C.o} is ${M(df)} longer than the other.`, { ask:askD(`Do the pieces have to fit the extra ${M(df)} as well?`, [["Yes", `Yes: the pieces line up as far as ${M(Math.min(a, b))}. So the extra ${M(df)} has to be whole pieces too.`], [`No, only the two ${C.o}s`, `Lay the pieces along both. They line up as far as ${M(Math.min(a, b))}. What is left on the longer ${C.o}?`], [`Only if they are 1 ${u} long`, `Try it with ${M(r1)} pieces.`]]), w:[SENT(`Pieces that fit both must fit the difference, ${M(df)}. So only try the factors of ${df}: ${facs(df).join(", ")}.`, { gate:"dif" })] });
    add("all", "All the lengths that work", `A length that fits exactly is a <b>factor</b>.`, { dur:Math.min(5200, 900 + cf.length * 800), lin:.1, say:cf.length === 1 ? `Only 1 is a factor of both ${a} and ${b}.` : `${listAnd(cf.map(String))} fit both. They are the <b>common factors</b> of ${a} and ${b}.`, w:[SENT(`<span class="fac">Factors of ${a}: ${fa.map(x => b % x ? x : `<b>${x}</b>`).join(", ")}</span>`), SENT(`<span class="fac">Factors of ${b}: ${fb.map(x => a % x ? x : `<b>${x}</b>`).join(", ")}</span>`)] });
    add("hcf", "The longest one", `The <b>highest common factor</b>, or HCF.`, { say:`The longest piece that fits both is ${M(g)}. So <b>${g}</b> is the <b>highest common factor</b> of ${a} and ${b}.`, w:[LINE(`HCF of ${a} and ${b} = ${g}`, { ans:true })] });
    const sh = Math.min(a, b), lg = Math.max(a, b), s = sh / g, l = lg / g;
    if(a !== b && g > 1) add("use", "Count in pieces", `${M(sh)} out of ${M(lg)} is ${FR(sh, lg)}. Now count the pieces.`, { ask:askD(`What fraction of the longer ${C.o} is the shorter one?`, [[FR(s, l), Yes(`${s} pieces out of ${l}. ${sh}/${lg} and ${s}/${l} are the same amount, counted in bigger pieces.`)], [FR(l, s), `That is more than 1. The shorter ${C.o} is less than all of the longer one.`], [FR(s, lg), `That mixes pieces with ${u === "m" ? "metres" : "centimetres"}. Count both ${C.o}s in pieces.`]]), w:[LINE(`${FR(sh, lg)} = ${FR(s, l)}`, { gate:"use" }), SENT(`Dividing the numerator and the denominator by the HCF counts in the biggest pieces.`, { gate:"use" })] });
    else if(g === 1 && a !== b) add("use", "Count in pieces", `Only 1 ${u} pieces fit both.`, { ask:askD(`Can ${FR(sh, lg)} be written with smaller numbers?`, [["No", Yes(`the only piece that fits both is 1 ${u}, so ${FR(sh, lg)} is already as simple as it can be.`)], [`Yes, by dividing both by ${facs(sh)[1]}`, `${facs(sh)[1]} fits ${sh}, but it doesn’t fit ${lg}.`], [`Yes, by dividing both by ${facs(lg)[1]}`, `${facs(lg)[1]} fits ${lg}, but it doesn’t fit ${sh}.`]]), w:[SENT(`${FR(sh, lg)} is in its <b>simplest form</b>.`, { gate:"use" })] });
    add("live", "Explore", `Change the ${C.o}s and the pieces.`, liveD());
  }

  /* ---------------- tab 2: the same amount ---------------- */
  function stepsCut(add, q, R, set){
    const { n, d, k } = q, [N, D] = R.to, t = pick10(n, d, k);
    add("cut", `Cut every part into ${k}`, `Every part is cut into ${k}: the ${n} shaded ${n === 1 ? "one" : "ones"} and the rest.`, { ask:askD(`Cut every part into ${k}. What fraction is shaded now?`, [[FR(N, D), Yes(`${k} times as many parts, and ${k} times as many of them are shaded.`)], [FR(n, D), `The shaded ${n === 1 ? "part is" : "parts are"} cut up too. Count the shaded ones again.`], [FR(n + k, d + k), `Every part turns into ${k}. So there are ${k} <b>times</b> as many, not ${k} more.`]], { ms:1500 }) });
    add("same", "Is it more?", "Look at how much of the bar is shaded.", { ask:askD("Is more of the bar shaded than before?", [["No, the same amount", Yes("cutting the parts up doesn’t change how much is shaded.")], ["Yes, there are more parts", "There are more parts, but each one is smaller."], ["No, it is less now", "Each part is smaller, but there are more of them."]]), w:[LINE(`${FR(n, d)} = ${ops(n, d, k)} = ${FR(N, D)}`, { gate:"same", ans:true })] });
    if(set.what) add("why", "What did we multiply by?", `The top and the bottom were both multiplied by ${k}.`, { ask:askD(`We multiplied by ${FR(k, k)}. What number is that?`, [["1", Yes(`${pN(k, k)} make one whole. Multiplying by 1 changes nothing.`)], [String(k), `${pN(k, k)}: how much of a whole is that?`], ["It depends on the fraction", `${pN(k, k)} always make one whole.`]]), w:[SENT(`${FR(k, k)} = 1, so multiplying the numerator and the denominator by ${k} doesn’t change the amount.`, { gate:"why" })] });
    add("more", "Which one is equal?", `Any number of cuts will do, as long as every part gets the same.`, { ask:askD(`Which of these is also equal to ${FR(n, d)}?`, [[FR(n * t, d * t), Yes(`every part was cut into ${t}.`)], [FR(n + t, d + t), `That adds ${t} to both. Cutting <b>multiplies</b> both by the same number.`], [FR(n * t, d * (t + 1)), `The top was multiplied by ${t} and the bottom by ${t + 1}. Every part has to be cut the same way.`]]), w:[LINE(`${FR(n, d)} = ${FR(n * 2, d * 2)} = ${FR(n * 3, d * 3)} = ${FR(n * t, d * t)} = …`, { gate:"more" })] });
    if(set.tem) addTem2(add, n, d, k);
    add("live", "Explore", "Cut the parts, or join them back together.", liveD());
  }
  const pick10 = (n, d, k) => k === 10 ? 5 : 10;
  function addTem2(add, n, d, k){ add("tem", "A tempting mistake", "Look at the two bars.", { ask:askD(`Someone adds ${k} to the top and the bottom: ${FR(n + k, d + k)}. Is that equal to ${FR(n, d)}?`, [["No, it is more", Yes(`every part that was added is shaded, so more of the bar is shaded.`)], ["Yes, both went up by the same", `Look at the bars. Is the same amount shaded?`], ["No, it is less", `Look at the bars. Which one has more shaded?`]]) }); }
  function stepsJoin(add, q, R, set){
    const { n, d } = q, { g, s, f1, f2, m1 } = R, bad = x => n % x && d % x ? `Neither number goes into ${x}s.` : n % x ? `${d} parts make groups of ${x}. But the ${n} shaded parts don’t: ${n % x} ${n % x === 1 ? "is" : "are"} left over.` : `The ${n} shaded parts make groups of ${x}. But all ${d} parts don’t: ${d % x} ${d % x === 1 ? "is" : "are"} left over.`;
    const X = [...facs(d).filter(x => x > 1 && x < d && n % x), ...facs(n).filter(x => x > 1 && d % x)].sort((x, y) => Math.abs(x - f1) - Math.abs(y - f1) || x - y); for(let x = 2; X.length < 2; x++) if((n % x || d % x) && !X.includes(x)) X.push(x);
    const gp = (x, y) => [[FR(n / x, d / x), Yes(`${n / x} ${n / x === 1 ? "group" : "groups"} shaded out of ${d / x}.`)], [FR(n / x, d), `The parts that aren’t shaded are joined up too. How many groups are there in the whole bar?`], n - x > 0 && (n - x) * d !== n * (d - x) && d - x > 0 ? [FR(n - x, d - x), `Joining makes groups. It doesn’t take ${x} parts away.`] : [FR(n, d / x), `The shaded parts are joined up too. How many shaded groups are there?`]];
    add("grp", "Join the parts up", "The groups must all be the same size, with no group half shaded.", { ask:askD(`Join the parts into bigger equal parts. What size group works?`, [[`Groups of ${f1}`, Yes(`${f1} fits ${n} and it fits ${d}.`)], [`Groups of ${X[0]}`, bad(X[0])], [`Groups of ${X[1]}`, bad(X[1])]], { ms:1500 }) });
    add("j1", "Now count the groups", `Each group of ${f1} is one bigger part.`, { ask:askD("What fraction is shaded now?", gp(f1)), w:[LINE(`${FR(n, d)} = ${ops(n, d, f1, "÷")} = ${FR(m1[0], m1[1])}`, { gate:"j1", ans:f2 === 1 })] });
    if(f2 > 1){
      const [p, r] = m1, w2 = facs(p).concat(facs(r)).filter(x => x > 1 && (p % x || r % x))[0];
      add("j2", "Can we go further?", `Is there a number that fits both ${p} and ${r}?`, { ask:askD(`Can ${FR(p, r)} be joined up again?`, [[`Yes, in groups of ${f2}`, Yes(`${f2} fits ${p} and ${r}.`)], ["No, that is the simplest", `Look for a number that goes into both ${p} and ${r}.`], w2 ? [`Yes, in groups of ${w2}`, `${w2} fits ${p % w2 ? r : p}, but it doesn’t fit ${p % w2 ? p : r}.`] : null], { ms:1500 }), w:[LINE(`${FR(p, r)} = ${ops(p, r, f2, "÷")} = ${FR(s[0], s[1])}`, { gate:"j2", ans:true })] });
      if(set.what) add("once", "All in one go", `${g} is the highest common factor of ${n} and ${d}.`, { dur:2600, lin:.12, say:`Groups of ${f1}, then groups of ${f2}, is the same as groups of ${g}. Use the <b>highest common factor</b>, and it takes one step.`, w:[LINE(`${FR(n, d)} = ${ops(n, d, g, "÷")} = ${FR(s[0], s[1])}`)] });
    }
    add("simp", "The simplest form", "Fewer parts, and the same amount.", { say:`Nothing bigger than 1 fits both ${s[0]} and ${s[1]}. So ${FR(s[0], s[1])} is the <b>simplest form</b> of ${FR(n, d)}.`, w:[SENT("Simplest form: only 1 goes into both the numerator and the denominator.")] });
    if(set.tem) add("tem", "A tempting mistake", "Look at the two bars.", { ask:askD(`Someone takes ${Math.min(n - 1, 2) || 1} from the top and the bottom. Is that the same amount?`, [["No, it is less", Yes("every part that was taken away was a shaded one, so less of the bar is shaded.")], ["Yes, both went down by the same", "Look at the bars. Is the same amount shaded?"], ["No, it is more", "Look at the bars. Which one has more shaded?"]]) });
    add("live", "Explore", "Cut the parts, or join them back together.", liveD());
  }
  function stepsMiss(add, q, R, set){
    const { n, d, D, want } = q, { via, g, b, k, N } = R, [bn, bd] = b;
    if(via) add("j1", "Join them first", `${d} doesn’t go into ${D}.`, { ask:askD(`${pN(d, d).replace(/^\d+ /, "").replace(/^./, c => c.toUpperCase())} can’t be cut into ${partN(D, 2)}. What can we do first?`, [[`Join them up: ${FR(bn, bd)}`, Yes(`${FR(n, d)} is ${FR(bn, bd)}, and ${bd} goes into ${D}.`)], [`Add ${Math.abs(D - d)} to the top and the bottom`, "Adding changes how much is shaded."], [`Nothing: ${partN(D, 2)} won’t work`, `Is there a simpler way to write ${FR(n, d)}?`]]), w:[LINE(`${FR(n, d)} = ${FR(bn, bd)}`, { gate:"j1" })] });
    if(want === "bot"){
      add("k", "How was it cut?", `${bn} shaded ${bn === 1 ? "part" : "parts"} became ${N}.`, { ask:askD(`${bn} ${bn === 1 ? "part has" : "parts have"} become ${N}. How many was each part cut into?`, [[String(k), Yes(`${bn} × ${k} = ${N}.`)], [String(N - bn), `That is how many <b>more</b> there are. How many did <b>each</b> part become?`], [String(N), bn === 1 ? "" : `There are ${N} altogether, from ${bn} parts.`]].filter(z => z[1] || z[0] === String(k)).concat([[String(k + 1), `${bn} × ${k + 1} is ${bn * (k + 1)}.`]]), { ms:1500 }) });
      add("top", "So how many altogether?", `Every part was cut into ${k}.`, { ask:askD(`How many parts are in the whole bar now?`, [[String(D), Yes(`${bd} × ${k} = ${D}.`)], [String(bd + N - bn), `That adds ${N - bn}. Every one of the ${bd} parts was cut into ${k}.`], [String(bd), `The other parts are cut up too.`]]), w:[LINE(`${FR(bn, bd)} = ${ops(bn, bd, k)} = ${FR(N, D)}`, { gate:"top", ans:true })] });
    } else {
      add("k", "How is it cut?", `${bd} parts have to become ${D}.`, { ask:askD(`To make ${D} parts, how many is each ${partN(bd, 1)} cut into?`, [[String(k), Yes(`${bd} × ${k} = ${D}.`)], [String(D - bd), `That is how many <b>more</b> parts there are. How many does <b>each</b> part become?`], [String(k + 1), `${bd} × ${k + 1} is ${bd * (k + 1)}.`]], { ms:1500 }) });
      add("top", "So how many are shaded?", `The shaded ${bn === 1 ? "part is" : "parts are"} cut into ${k} too.`, { ask:askD(`How many of the ${D} parts are shaded?`, [[String(N), Yes(`${bn} × ${k} = ${N}.`)], bn + D - bd < D && bn + D - bd !== N ? [String(bn + D - bd), `That adds ${D - bd}. Every shaded part was cut into ${k}.`] : null, [String(bn), `The shaded ${bn === 1 ? "part is" : "parts are"} cut up too.`], [String(N + 1), `Count them: ${bn} lots of ${k}.`]]), w:[LINE(`${FR(bn, bd)} = ${ops(bn, bd, k)} = ${FR(N, D)}`, { gate:"top", ans:!via })].concat(via ? [LINE(`${FR(n, d)} = ${FR(N, D)}`, { gate:"top", ans:true })] : []) });
    }
    add("done", "The same amount", "Different numbers, and the same length shaded.", { say:`${FR(n, d)} and ${FR(N, D)} are <b>equivalent fractions</b>: two names for the same amount.` });
    if(set.tem) addTem2(add, bn, bd, k);
    add("live", "Explore", "Cut the parts, or join them back together.", liveD());
  }
  function stepsMix(add, q, R, set){
    const { n, d } = q, { w, r, v } = R, ps = partN(d, 2), D = decOf(v), wd = `${w}.${r}`, wd2 = `${w}.${r}${d}`;
    add("whole", "How many wholes?", `${d} ${ps} make one whole.`, { ask:askD(`${pN(n, d)}. How many wholes is that?`, [[r ? `${w}, and some more` : String(w), Yes(`${w} × ${d} = ${w * d}.${r ? ` ${n} is ${r} more than that.` : ""}`)], [r ? `${w + 1}, and some more` : String(w + 1), `${w + 1} wholes would be ${pN((w + 1) * d, d)}.`], [String(n), `${n} is how many ${ps} there are. How many ${ps} make one whole?`]], { ms:1700 }) });
    if(r) add("left", "What is left over?", `The parts are still ${ps}.`, { ask:askD(`${w} ${w === 1 ? "whole" : "wholes"} and what else?`, [[FR(r, d), Yes(`${pN(r, d)}: the parts haven’t changed.`)], [FR(r, n), `There are ${n} parts altogether, but one whole is ${d} of them.`], [FR(d - r, d), `That is how much is <b>missing</b> from the last whole.`], [String(r), `${r} what? The parts are ${ps}.`]], { ms:1300 }), w:[LINE(`${FR(n, d)} = ${mxH(n, d)}`, { gate:"left", ans:true })] });
    add("div", "It is a division", `${FR(n, d)} means ${n} ÷ ${d}.`, { say:`${n} ÷ ${d} is ${w}${r ? `, with ${r} left over. Each one left over is ${an(d)} ${partN(d, 1)}` : " exactly"}.`, w:[SENT(`${n} ÷ ${d} = ${w} remainder ${r}`)] });
    if(set.what && r && (D.s.length < 4 && !D.rep || D.rep.length === 1)) add("dec", "As a decimal", `${w} ${w === 1 ? "whole" : "wholes"}, then ${FR(r, d)} as a decimal.`, { ask:askD(`What is ${mxH(n, d)} as a decimal?`, [[dotH(decT(v)), Yes(`${FR(r, d)} is ${dotH(decT(rat(r, d)))}.`)], [wd, `${wd} is ${w} and ${pN(r, 10)}. These are ${ps}.`], [wd2, `${wd2} is ${w} and ${r}${d} hundredths. ${FR(r, d)} isn’t ${r}${d} hundredths.`]].filter((z, i) => !i || Math.abs(+z[0] - v.v) > 1e-9).concat([[`${w + 1}.${r}`, `It has only ${w} wholes.`]])), w:[LINE(`${mxH(n, d)} = ${dotH(decT(v))}`, { gate:"dec" })] });
    add("live", "Explore", "Change how many parts there are, and how big they are.", liveD());
  }
  function stepsUnmix(add, q, R, set){
    const { w, n, d } = q, { N, W, v } = R, ps = partN(d, 2), M = mxH(N, d);
    if(q.dec){ const t = +R.ds, P = R.p10, g = R.g; add("hund", "Read the decimal", `${decT(v)} is ${w} and some ${partN(P, 2)}.`, { ask:askD(`${decT(v)} is ${w} ${w === 1 ? "whole" : "wholes"} and how much more?`, g > 1 ? [[`${pN(t, P)}, which is ${FR(n, d)}`, Yes(`join the ${partN(P, 2)} up in groups of ${g}.`)], [`${pN(t, P)}, which is ${FR(1, t)}`, `${pN(t, P)} is ${FR(t, P)}. What does ${t} out of ${P} join up to make?`], [`${pN(t, P * 10)}`, `The last digit is in the ${partN(P, 2)} place.`]] : [[`${pN(t, P)}, or ${FR(n, d)}`, Yes(`the last digit is in the ${partN(P, 2)} place.`)], [`${pN(t, P * 10)}`, `The last digit is in the ${partN(P, 2)} place.`], t === 1 ? ["1 more whole", `The 1 after the point is a tenth, not a whole.`] : [`${FR(1, t)}`, `It is ${pN(t, P)}: ${t} parts, each ${an(P)} ${partN(P, 1)}.`]]), w:[LINE(`${decT(v)} = ${w}${FR(t, P)}${g > 1 ? ` = ${M}` : ""}`, { gate:"hund" })] }); }
    add("wh", "Cut up the wholes", `Cut every whole into ${ps}.`, { ask:askD(`How many ${ps} are in ${w} ${w === 1 ? "whole" : "wholes"}?`, [[String(w * d), Yes(w === 1 ? `one whole is ${pN(d, d)}.` : `${w} lots of ${d}.`)], w * d !== w + d ? [String(w + d), w === 1 ? `One whole is ${pN(d, d)}.` : `Each whole is ${d} ${ps}, so it is ${w} lots of ${d}.`] : null, w > 1 ? [String(d), `That is one whole. There are ${w} of them.`] : null, [String(w * d + 1), `Count them on the bar.`], [String(w * d + 2), `Count them on the bar.`]], { ms:1500 }) });
    const bad3 = [`${w}${n}`, d], bad2 = [w * d + n, w * d + d]; add("add", "Count them all", `Now count the other ${pN(n, d)} too.`, { ask:askD(`So ${M} is what fraction?`, [[FR(N, d), Yes(`${w * d} and ${n} more is ${N}.`)], [FR(bad3[0], bad3[1]), `That puts ${w} and ${n} side by side. Count the ${ps}.`], [FR(bad2[0], bad2[1]), `One whole is ${d} parts, not ${bad2[1]}. The parts are still ${ps}.`], [FR(w * d, d), `That is only the ${w === 1 ? "whole" : "wholes"}.`]].filter((z, i) => !i || z[0] !== FR(N, d))), w:[LINE(`${M} = ${FR(`${w} × ${d} + ${n}`, d)} = ${FR(N, d)}`, { gate:"add", ans:true })] });
    if(set.what) add("why", "Why write it like this?", "The same amount, two ways.", { say:`${M} tells you the size: between ${w} and ${w + 1}. ${FR(N, d)} counts equal parts, which is easier to multiply and divide with.` });
    add("live", "Explore", "Change how many parts there are, and how big they are.", liveD());
  }

  /* ---------------- tab 3: which is bigger? ---------------- */
  const thsN = d => partN(d, 2), gapT = z => { const g = under(z); return g > 0 ? `${fr2(z)} is ${pN(g, z[1])} short of 1` : g === 0 ? `${fr2(z)} is exactly 1` : `${fr2(z)} is more than 1`; }, halfT = (a, b) => sideH(a) > 0 && sideH(b) > 0 ? "Both are more than a half." : sideH(a) < 0 && sideH(b) < 0 ? "Both are less than a half." : "";
  const holdA = (q1, opts) => ({ q:q1, opts, ok:"", hold:true, why:{} });
  function quickQ(q, R){
    const { A, B } = q, W = R.way, T = { bot:"The parts are the same size, so count them", top:"The same number of parts, so compare their size", one:`Each one is ${under(A) === 1 ? "one part" : `${wN(under(A))} parts`} short of 1, so compare what is missing`, half:"One is more than a half, and the other is less", den:"No quick way: make the parts the same size first" };
    if(W !== "one") T.one = "Each one is one part short of 1, so compare what is missing";
    const Y = { bot:`both are in ${thsN(A[1])}.`, top:`${pN(A[0], A[1])} and ${pN(B[0], B[1])}.`, one:`${pN(under(A), A[1])} missing, and ${pN(under(B), B[1])} missing.`, half:sideH(A) * sideH(B) === 0 ? "one of them is exactly a half." : `half of ${A[1]} is ${vs(A[1] / 2)}, and half of ${B[1]} is ${vs(B[1] / 2)}.`, den:`the tops are different, the bottoms are different, and ${under(A) < 0 && under(B) < 0 ? "both are more than 1" : `both are ${sideH(A) > 0 ? "more" : "less"} than a half`}.` };
    if(W === "half" && sideH(A) * sideH(B) === 0) T.half = "One is a half, so compare the other one with a half";
    const N = { bot:`${cap(thsN(A[1]))} and ${thsN(B[1])} are different sizes.`, top:`One has ${pN(A[0], A[1])} and the other has ${pN(B[0], B[1])}.`, one:`${gapT(A)}, and ${gapT(B)}.`, half:halfT(A, B), den:W === "bot" ? `The parts are already the same size.` : W === "top" ? `Both have ${A[0]} parts. Which parts are bigger?` : W === "one" ? "Look at how much is missing from each one." : "Compare each one with a half." };
    const wr = ["top", "half", "one", "bot", "den"].filter(w => w !== W && (w === "den" || !QW[w](A, B))); if(W === "den") wr.sort((x, y) => (x === "bot") - (y === "bot"));
    return askD("Is there a quick way to tell?", [[T[W], Yes(Y[W])], ...shufBy(q, wr, "w").sort((x, y) => (y === "den") - (x === "den")).map(w => [T[w], N[w]])]);
  }
  /* someone's mistake about these two, if one fits them */
  function temQ(q, R){
    const g = R.big, s = R.sml, nothing = why => ["Nothing. That works", why];
    if(R.c === 0) return null;
    if(R.way === "top") return askD(`Someone says ${fr2(s)} is bigger, “because ${s[1]} is bigger than ${g[1]}”. What went wrong?`, [["More parts means smaller parts", Yes(`${thsN(s[1])} are smaller than ${thsN(g[1])}.`)], nothing(`${s[1]} is bigger than ${g[1]}. But is ${an(s[1])} ${partN(s[1], 1)} bigger than ${an(g[1])} ${partN(g[1], 1)}?`), ["They should have looked at the tops", `The tops are both ${s[0]}. The difference is in the bottoms.`]]);
    if(R.way === "one") return askD(`Someone says they are equal, “because each one is ${wN(under(g))} short”. What went wrong?`, [["The missing parts are different sizes", Yes(`${pN(under(g), g[1])} is a smaller gap than ${pN(under(s), s[1])}.`)], nothing(`${pN(under(g), g[1])} and ${pN(under(s), s[1])}: are they the same size?`), ["They counted the missing parts wrong", `${cap(wN(under(g)))} missing from each one is right. What size are they?`]]);
    if(s[0] > g[0] && s[1] > g[1]) return askD(`Someone says ${fr2(s)} is bigger, “because both of its numbers are bigger”. What went wrong?`, [["It has more parts, but they are smaller", Yes(`${pN(s[0], s[1])} is less than ${pN(g[0], g[1])}.`)], nothing(`Look at the bars.`), ["They read the fractions upside down", `${s[0]} is bigger than ${g[0]}, and ${s[1]} is bigger than ${g[1]}. That is true either way up.`]]);
    if(under(s) > 0 && under(g) > under(s)) return askD(`Someone says ${fr2(s)} is bigger, “because it is only ${wN(under(s))} short”. What went wrong?`, [["The parts aren’t the same size, so you can’t just count them", Yes(`${pN(under(s), s[1])} is more than ${pN(under(g), g[1])}.`)], nothing(`${pN(under(s), s[1])}, or ${pN(under(g), g[1])}: which gap is bigger?`), ["They counted the missing parts wrong", `${pN(under(s), s[1])} is missing from ${fr2(s)}. That is right.`]]);
    return null;
  }
  function stepsCmp(add, q, R, set){
    const { A, B } = q, { L, na, nb, c, way } = R, a = fr2(A), b = fr2(B), ans = c ? "ab"[c > 0 ? 0 : 1] : "s", W3 = { a, b, s:"they are the same" };
    add("vote", "Decide first", "No working yet. What do you think?", { ask:holdA("Which is bigger?", [["a", a], ["b", b], ["s", "They’re the same"]]) });
    add("quick", "Is there a quick way?", "Look at the tops (numerators), the bottoms (denominators), a half and 1.", { ask:quickQ(q, R) });
    const res = c ? `${a} ${sgn(c)} ${b}` : `${a} = ${b}`, tipV = t => ({ tipNow:() => t + verdict("vote", W3, ans) });
    if(way !== "den"){
      const say = { bot:`${pN(Math.max(A[0], B[0]), A[1])} is more than ${pN(Math.min(A[0], B[0]), A[1])}.`, top:`${cap(thsN(R.big[1]))} are bigger than ${thsN(R.sml[1])}. So ${A[0]} of them is more.`, half:`${fr2(R.big)} is ${sideH(R.big) > 0 ? "more than" : "exactly"} a half, and ${fr2(R.sml)} is ${sideH(R.sml) < 0 ? "less" : "exactly a half"}.`, one:`${pN(under(R.big), R.big[1])} is a smaller piece than ${pN(under(R.sml), R.sml[1])}. So ${fr2(R.big)} is closer to 1.` }[way];
      add("see", "See if it works", "", Object.assign({ say, w:[LINE(res, { ans:true }), SENT(say)] }, tipV(way === "one" ? "The bigger gap is the smaller fraction." : way === "half" ? "The line is at a half." : "The same whole, cut two ways.")));
      if(set.what && way !== "bot" && L <= 90) add("sure", "Check it the sure way", `Cut both into ${thsN(L)}.`, { dur:2400, say:`${pN(na, L)} and ${pN(nb, L)}. ${c ? "It agrees" : "The same"}: ${res}.`, w:[R.ka > 1 ? LINE(`${a} = ${FR(na, L)}`) : null, R.kb > 1 ? LINE(`${b} = ${FR(nb, L)}`) : null].filter(Boolean) });
    } else {
      const mx = Math.max(A[1], B[1]), mn = Math.min(A[1], B[1]), pr = A[1] * B[1], badD = x => x % A[1] && x % B[1] ? `You can’t cut ${thsN(A[1])} or ${thsN(B[1])} into ${thsN(x)}.` : `You can’t cut ${thsN(x % A[1] ? A[1] : B[1])} into ${thsN(x)}: ${x % A[1] ? A[1] : B[1]} doesn’t go into ${x}.`;
      const wr = [A[1] + B[1], mx + mn / 2, mx, L - 2, L + 2, mx + 1].filter(x => isInt(x) && x > 1 && (x % A[1] || x % B[1])), al = pr !== L && pr <= 90;
      const ask = askD("To be sure, make the parts the same size. How many equal parts would work for both?", [[String(L), Yes(`${A[1]} and ${B[1]} both go into ${L}. It is the <b>lowest common denominator</b>.`)], al ? [String(pr), `Yes, that works: ${A[1]} × ${B[1]}. ${L} works too, with smaller numbers.`] : [String(wr[1]), badD(wr[1])], [String(wr[0]), badD(wr[0])]]); if(al) ask.also = ["b"];
      add("parts", "Make the parts the same size", `Which number do ${A[1]} and ${B[1]} both go into?`, { ask });
      const both = A[1] !== L && B[1] !== L, one = A[1] === L ? "B" : "A", Z = both || one === "B" ? B : A, nz = both || one === "B" ? nb : na, k = L / Z[1], o = both ? A : null;
      add("to", `Cut into ${thsN(L)}`, `Every ${partN(Z[1], 1)} is cut into ${k}.`, { ask:askD(`${both ? `${a} is ${FR(na, L)}. ` : ""}What is ${fr2(Z)} in ${thsN(L)}?`, [[FR(nz, L), Yes(`${Z[0]} × ${k} = ${nz}.`)], [FR(Z[0], L), `The shaded parts are cut up too: ${Z[0]} lots of ${k}.`], [FR(Z[0] + L - Z[1], L), `That adds ${L - Z[1]} to both. Every part was cut into ${k}, so <b>multiply</b> by ${k}.`]], { ms:1500 }), w:[both ? LINE(`${a} = ${ops(A[0], A[1], R.ka)} = ${FR(na, L)}`, { gate:"to" }) : null, LINE(`${fr2(Z)} = ${ops(Z[0], Z[1], k)} = ${FR(nz, L)}`, { gate:"to" })].filter(Boolean) });
      add("res", "Now compare", "", Object.assign({ say:c ? `The parts are the same size now. ${Math.max(na, nb)} is more than ${Math.min(na, nb)}, so <b>${fr2(R.big)} is bigger</b>, by ${FR(Math.abs(na - nb), L)}.` : `Both are ${FR(na, L)}. They are <b>the same amount</b>.`, w:[LINE(res, { ans:true })] }, tipV("Same-sized parts, so count them.")));
    }
    const tq = set.tem ? temQ(q, R) : null; if(tq) add("tem", "A tempting mistake", "What would you say to them?", { ask:tq });
    add("live", "Explore", "Change either fraction. Can you do the challenge?", liveD());
  }
  function stepsDec(add, q, R, set){
    const { A, B, p, P, na, nb, c, S:Sx, Lg, ns, nl } = R, a = nmH(A), b = nmH(B), pn = thsN(P), ans = c ? "ab"[c > 0 ? 0 : 1] : "s", res = `${a} ${sgn(c)} ${b}`, sm = nmH(Sx), dg = Math.round(Sx.q.v * Math.pow(10, Sx.dp));
    add("vote", "Decide first", "No working yet. What do you think?", { ask:holdA("Which is bigger?", [["a", a], ["b", b], ["s", "They’re the same"]]) });
    if(Sx.dp < p) add("unit", "Make the parts the same size", `${sm} is ${pN(dg, Math.pow(10, Sx.dp))}. Cut each one into ${Math.pow(10, p - Sx.dp)}.`, { ask:askD(`How many ${pn} are in ${sm}?`, [[String(ns), Yes(`${dg} × ${Math.pow(10, p - Sx.dp)} = ${ns}. So ${sm} = ${Sx.q.v.toFixed(p)}.`)], [String(dg), `That is how many ${thsN(Math.pow(10, Sx.dp))} there are. Each one is ${pN(Math.pow(10, p - Sx.dp), P)}.`], [String(ns * 10), `${pN(P, P)} make a whole. ${sm} is ${pN(ns, P)}.`]], { ms:1500 }), w:[LINE(`${sm} = ${Sx.q.v.toFixed(p)}`, { gate:"unit" })] });
    add("res", "Now compare", "", { say:c ? `${pN(na, P)} and ${pN(nb, P)}. So <b>${c > 0 ? a : b} is bigger</b>.` : `Both are ${pN(na, P)}. They are <b>the same amount</b>.`, tipNow:() => (Sx.dp < p ? "How long a decimal is doesn’t tell you how big it is." : "The parts are the same size, so count them.") + verdict("vote", { a, b, s:"they are the same" }, ans), w:[SENT(`${pN(na, P)} and ${pN(nb, P)}`), LINE(res, { ans:true })] });
    if(set.tem && c && Sx.dp < p){
      const lo = c > 0 ? B : A, hi = c > 0 ? A : B, long = lo.dp > hi.dp, ds = z => String(+z.s.split(".")[1]);
      if(long && +ds(lo) > +ds(hi)) add("tem", "A tempting mistake", "What would you say to them?", { ask:askD(`Someone says ${nmH(lo)} is bigger, “because ${ds(lo)} is bigger than ${ds(hi)}”. What went wrong?`, [["The digits count different-sized parts", Yes(`${ds(lo)} ${thsN(Math.pow(10, lo.dp))}, but ${ds(hi)} ${partN(Math.pow(10, hi.dp), +ds(hi))}.`)], ["Nothing. That works", `${ds(lo)} what? And ${ds(hi)} what?`], ["They should count the digits", `${nmH(lo)} has more digits. That doesn’t make it bigger.`]]) });
      else if(!long) add("tem", "A tempting mistake", "What would you say to them?", { ask:askD(`Someone says ${nmH(lo)} is bigger, “because ${thsN(Math.pow(10, lo.dp))} are bigger than ${thsN(Math.pow(10, hi.dp))}”. What went wrong?`, [["Count how many there are, not just their size", Yes(`${pN(Math.round(hi.q.v * Math.pow(10, hi.dp)), Math.pow(10, hi.dp))} can be more than ${pN(Math.round(lo.q.v * Math.pow(10, lo.dp)), Math.pow(10, lo.dp))}.`)], ["Nothing. That works", `One ${partN(Math.pow(10, lo.dp), 1)} is bigger than one ${partN(Math.pow(10, hi.dp), 1)}. But how many are there of each?`], ["They should always choose the longer one", "Longer doesn’t mean bigger either. Make the parts the same size."]]) });
    }
    add("live", "Explore", "Change either number. Can you do the challenge?", liveD());
  }
  function stepsBtw(add, q, R, set){
    const { n, d, dec } = q, X = (a, b) => nmH(R.lab(a, b)), k = dec ? 10 : 2, m = dec ? 5 : 1, un = dec ? thsN(d) : thsN(d), nx = thsN(d * k);
    add("vote", "Decide first", `${n + 1} comes straight after ${n}.`, { ask:holdA(`Is there a ${dec ? "decimal" : "fraction"} between ${X(n, d)} and ${X(n + 1, d)}?`, [["y", "Yes, lots"], ["o", "Yes, just one"], ["n", `No, ${n + 1} comes straight after ${n}`]]) });
    add("mid", `Cut the ${un} up`, `Cut every ${partN(d, 1)} into ${k}.`, { ask:askD(`${X(n, d)} is ${X(n * k, d * k)} and ${X(n + 1, d)} is ${X((n + 1) * k, d * k)}. Which of these is between them?`, [[X(n * k + m, d * k), Yes(`${n * k + m} is between ${n * k} and ${(n + 1) * k}.`)], dec ? [X(m, d * k), `That is only ${pN(m, d * k)}.`] : [X(n * k + m, d), `That is ${pN(n * k + m, d)}, and ${n + 1} is already the end.`], [X(n * k - 1, d * k), `${n * k - 1} is less than ${n * k}.`]], { ms:1700 }), w:[LINE(`${X(n * k, d * k)} &lt; ${X(n * k + m, d * k)} &lt; ${X((n + 1) * k, d * k)}`, { gate:"mid" })] });
    add("more", "Cut them smaller", `Now every ${partN(d, 1)} is cut into ${dec ? 100 : 10}.`, { dur:2200, say:dec ? `Cut into 100, there are 99 decimals between them.` : `Cut into 10, there are 9 fractions between them. Cut into 100, there are 99.`, w:[SENT(`Cut into 10: 9 between them. Cut into 100: 99 between them.`)] });
    add("no", "Is there a next one?", "", { say:`However close two numbers are, you can cut smaller and find more in between. So there is <b>no next ${dec ? "decimal" : "fraction"}</b>.`, tipNow:() => "Counting on works for whole numbers. It doesn’t work here." + verdict("vote", { y:"yes, lots", o:"just one", n:"no" }, "y"), w:[SENT(`There are always more numbers between ${X(n, d)} and ${X(n + 1, d)}.`, { ans:true })] });
    add("live", "Explore", "Cut the gap smaller and smaller.", liveD());
  }

  /* ---------------- tab 4: put them in order ---------------- */
  /* a decimal long enough to compare: 0.333… or 0.330 */
  const longD = (x, dp) => { const D = decOf(x.q); return D.rep ? `${D.neg ? MINUS : ""}${D.w}.${(D.s + D.rep.repeat(12)).slice(0, dp)}…` : `${D.neg ? MINUS : ""}${D.w}.${D.s.padEnd(dp, "0")}`; };
  function convQ(x){
    const s = x.q.v < 0 ? MINUS : "", right = dotH(decT(x.q)), v = x.q.v, W = []; let y;
    if(x.k === "f" || x.k === "m"){
      const n = Math.abs(x.n), d = x.d, w = x.k === "m" ? x.w : 0; y = `${n} ÷ ${d}${w ? `, and ${w} more` : ""}.`; if(x.k === "f" && s) y = `${n} ÷ ${d}, and it is below zero.`;
      if(w) W.push([`${s}${w}.${n}${d}`, `The digits of a fraction don’t become the digits of the decimal. What is ${FR(n, d)}?`], [`${s}${w}.${n}`, `.${n} is ${pN(n, 10)}. ${FR(n, d)} is ${n} ÷ ${d}.`]); else W.push([`${s}${n}.${d}`, `${FR(n, d)} is ${n} <b>divided by</b> ${d}. The line isn’t a decimal point.`], [`${s}0.${n}${d}`, `That is ${pN(+`${n}${d}`, Math.pow(10, `${n}${d}`.length))}. ${FR(n, d)} is ${n} ÷ ${d}.`], [`${s}0.${d}`, `Divide: ${n} ÷ ${d}.`]);
      W.push([dotH(decT(rat(x.q.n * 10, x.q.d))), `Is ${nmH(x)} that big?`]);
    } else if(x.k === "p"){ const p = Math.abs(v * 100); y = `% means out of 100, so ${x.s} ÷ 100.`; W.push([decT(rat(x.q.n * 10, x.q.d)), `That is ${pctT(rat(x.q.n * 10, x.q.d))}. % means out of <b>100</b>.`], [decT(rat(x.q.n, x.q.d * 10)), `That is ${pctT(rat(x.q.n, x.q.d * 10))}.`], [`${s}${x.s}`, `${x.s} would be ${x.s} wholes. % means out of 100.`]); }
    else { y = ""; W.push([dotH(decT(rat(x.q.n * 10, x.q.d))), ""]); }
    const val = h => +noDot(String(h).replace(/<[^>]+>/g, "").replace(MINUS, "-"));
    return askD(`Write them all the same way. What is ${nmH(x)} as a decimal?`, [[right, Yes(y)], ...W.filter(z => z[0] !== right && Math.abs(val(z[0]) - v) > 1e-9)]);
  }
  function stepsOrd(add, q, R, set){
    const { X, o, pair, eq, cx } = R, H = i => nmH(X[i]), dp = 3;
    add("place", "Where do they go?", "Drag each card to where you think it belongs.", { dur:700, hands:true, sideKey:"place", side:() => placeCard() });
    if(X[cx].k !== "d") add("same", "Write them the same way", "As decimals, they are all counted in the same way.", { ask:convQ(X[cx]), w:[LINE(cmpT([["card", ""], ["decimal", "cTimes"]], [...X.keys()].map(i => [H(i), dotH(decT(X[i].q))]), cx), { tab:true, gate:"same" })] });
    if(pair){
      const [i, j] = pair, c = cmpQ(X[i].q, X[j].q), hi = c > 0 ? i : j, lo = c > 0 ? j : i, L = z => longD(X[z], dp);
      if(q.neg) add("close", "Below zero", "Which one is further right on the line?", { ask:askD(`Which is bigger, ${H(i)} or ${H(j)}?`, [[H(hi), Yes(`it is closer to zero, so it is further right. ${L(hi).replace(/0+$/, "")} is more than ${L(lo).replace(/0+$/, "")}.`)], [H(lo), `It is further from zero. Below zero, that makes it <b>smaller</b>.`], ["They’re the same", `As decimals they are ${dotH(decT(X[i].q))} and ${dotH(decT(X[j].q))}.`]], { ms:1500 }), w:[LINE(`${H(lo)} &lt; ${H(hi)}`, { gate:"close" })] });
      else { const s = q.zoom[0] < 0; add("close", "Too close to see", "Zoom in on the line.", { ask:askD(`Which is bigger, ${H(i)} or ${H(j)}?`, [[H(hi), Yes(`${L(hi)} is more than ${L(lo)}.${s ? " It is closer to zero." : ""}`)], [H(lo), `As decimals: ${H(lo)} is ${L(lo)} and ${H(hi)} is ${L(hi)}.`], ["They’re the same", `They are close. But one is ${L(lo)} and the other is ${L(hi)}.`]], { ms:2000 }), w:[LINE(`${L(lo)} &lt; ${L(hi)}`, { gate:"close" })] }); }
    } else if(eq){ const [i, j] = eq, rp = !!decOf(X[i].q).rep, Dt = z => dotH(decT(X[z].q)); add("close", "Too close to see", "Zoom in on the line.", { ask:askD(`Which is bigger, ${H(i)} or ${H(j)}?`, [["They’re the same", Yes(rp ? `${H(i)} is ${longD(X[i], 5)} for ever, and that is ${H(j)}. One number, written two ways.` : `both are ${Dt(i)}. One number, written two ways.`)], [H(i), rp ? `Divide: ${Math.abs(X[i].n)} ÷ ${X[i].d} = ${longD(X[i], 5)}` : `As decimals they are ${Dt(i)} and ${Dt(j)}.`], [H(j), rp ? X[j].k === "r" ? `The dot means the digits go on for ever: ${longD(X[j], 5)}` : `Write ${H(i)} as a decimal: ${longD(X[i], 5)}` : `As decimals they are ${Dt(i)} and ${Dt(j)}.`]], { ms:2000 }), w:[LINE(`${H(i)} = ${H(j)}`, { gate:"close" })] }); }
    const ch = o.map((i, t) => (t ? eqQ(X[o[t - 1]].q, X[i].q) ? " = " : " &lt; " : "") + H(i));
    add("ord", "In order", "Smallest on the left, biggest on the right.", { dur:2200, say:"From smallest to biggest. How close were your cards?", w:[SENT(`<span class="numL">${ch.map(x => `<span class="nw">${x}</span>`).join(" ")}</span>`, { ans:true })] });
    add("live", "Explore", "Drag the pointer. Zoom in to see between the cards.", liveD());
  }

  /* =====================================================================
     THE PICTURES
     ===================================================================== */

  function sceneRaw(k){ const q = S.q, sp = [], b = roomK(k); ({ hcf:pHcf, cut:pCut, join:pJoin, miss:pMiss, mix:pMix, unmix:pMix, cmp:pCmp, dec:pDec, btw:pBtw, ord:pOrd })[q.kind](sp, k, b); return sp; }

  /* ---------------- tab 1: two ropes, and pieces along them ---------------- */
  const votedR = () => { const v = S.votes.fit; return v == null ? null : S.R.fit["abc".indexOf(v)]; };
  function pHcf(sp, k, b){
    const q = S.q, R = S.R, L = liveAt(k), T = isS(k, "try") ? tryOf() : null, a = L ? L.a : q.a, d = L ? L.b : q.b, u = Math.min(G.u, b.h / 16.4), x0 = b.x + G.u * .9, s = (b.w - G.u * 1.8) / Math.max(a, d), hr = u * 1.5, hd = u * 2.2, top = b.y + Math.max(0, (b.h - 16.2 * u) * .4), Y = [top + u * 1.4, top + u * 8.1], U = R.C.u, N = [a, d], C = [COL.start, COL.step], F = ["#dbeafe", "#ffedd5"];
    let r = null, t = 1, tag = "";
    if(L) r = L.r; else if(T) r = T.r; else if(isS(k, "fit")){ r = votedR(); t = rv(k, "fit"); } else if(atS(k, "fit")){ r = isS(k, "dif") ? R.fit[0] : R.g; if(isS(k, "all")){ const n = R.cf.length, i = Math.min(n - 1, Math.floor(G.e * n * .999)); r = R.cf[i]; } }
    N.forEach((v, i) => {
      const y = Y[i], w = v * s; capS(sp, "nm" + i, x0, y - u * .45, `${vs(Math.round(v))} ${U}`, { a:"start", fs:u * 1.05, c:C[i] });
      sp.push(rawS("rp" + i, `<rect x="${f1(x0)}" y="${f1(y)}" width="${f1(w)}" height="${f1(hr)}" rx="${f1(hr * .32)}" fill="${F[i]}" stroke="${C[i]}" stroke-width="2.4"/>`, { z:1 }));
      if(r) { const key = `rd${i}_${r}`, z = rodS(sp, key, { x:x0, y:y + hr + u * .35, s, h:hd }, v, r, { t }); if(t >= 1 && (z.left > 0 || z.n) && !(isS(k, "dif") && v === Math.max(a, d))) capS(sp, "ct" + i + "_" + r, x0 + w, y - u * .45, z.left ? `${z.n} ${z.n === 1 ? "piece" : "pieces"}, ${vs(z.left)} ${U} left` : `${z.n} ${z.n === 1 ? "piece" : "pieces"}`, { a:"end", c:z.left ? COL.red : COL.tealD, o:w > txW(`${v} ${U}  12 pieces, 12 ${U} left`, u, "ui") ? 1 : 0 }); }
    });
    if(r && t >= 1 && !G.card) capS(sp, "len", x0, top + 14.1 * u, `Pieces ${vs(r)} ${U} long`, { a:"start", c:COL.tealD, fs:u * 1.05 });
    if(isS(k, "dif")){ const lo = Math.min(a, d), hi = Math.max(a, d), i = d > a ? 1 : 0, y = Y[i], xa = x0 + lo * s, xb = x0 + hi * s; sp.push(rawS("df", `<path d="M${f1(xa)} ${f1(Y[0])}V${f1(Y[1] + hr + hd + u)}" stroke="${COL.unk}" stroke-width="2" stroke-dasharray="6 5"/><rect x="${f1(xa)}" y="${f1(y - 2)}" width="${f1(xb - xa)}" height="${f1(hr + hd + u * .35 + 4)}" fill="${COL.unk}" opacity=".13"/>`, { z:2 })); capS(sp, "dft", xb, y + hr + hd + u * 1.5, `${hi - lo} ${U} more`, { a:"end", c:COL.unk, fs:u }); }
    const uy = top + 14.4 * u; if(IDX.use != null && atS(k, "use") && !L && R.g > 1){ const lo = Math.min(a, d), hi = Math.max(a, d); sumS(sp, "sm", b.x + b.w * .62, uy, [["f", lo, hi, COL.ink], ["t", "=", COL.muted, 0], ["f", lo / R.g, hi / R.g, COL.ans, 0]], u * 1.5, rv(k, "use")); }
  }

  /* ---------------- tab 2: one bar ---------------- */
  function barF(b, top, sumH){ const u = G.u, h = Math.min(u * 6.6, Math.max(u * 2.6, (b.h - (top + sumH) * u))), tot = (top + sumH) * u + h; return { x:b.x + u * .6, w:b.w - u * 1.2, h, y:b.y + top * u + Math.max(0, (b.h - tot) * .38) }; }
  function sameLive(sp, L, b){
    const u = G.u, F = barF(b, 2.4, 6), lab = L.mk; wholeS(sp, F); const t = L.t == null ? 1 : L.t;
    if(lab && t < 1 && lab[0] === "cut") barP(sp, "bar", F, { n:lab[1], d:lab[2], m:lab[3], mt:t }); else if(lab && t < 1) barP(sp, "bar", F, { n:lab[1], d:lab[2], g:lab[3], gt:t }); else barP(sp, "bar", F, { n:L.n, d:L.d });
    fracS(sp, "sm", b.x + b.w / 2, F.y + F.h + u * 3, L.n, L.d, { fs:u * 2.1, c:COL.start });
  }
  /* a tempting mistake: the two bars, one under the other */
  function pTem(sp, b, A, B){ const u = G.u, Z = rows2(b, 1, { lab:3.4, bot:1.4 }); wholeS(sp, { x:Z.x, y:Z.y[0], w:Z.w }); [A, B].forEach((z, i) => { barP(sp, "tm" + i, { x:Z.x, y:Z.y[i], w:Z.w, h:Z.h }, { n:z[0], d:z[1], c:i ? COL.step : COL.start, f:i ? F_B : F_A }); fracS(sp, "tl" + i, Z.xl, Z.y[i] + Z.h / 2, z[0], z[1], { fs:u * 1.4, c:i ? COL.step : COL.start }); }); const x = Z.x + Z.w * A[0] / A[1]; sp.push(lnS("tal", [x, Z.y[0] + Z.h], [x, Z.yb], COL.unk, { sw:2.4, dash:"6 5", z:2 })); }
  function pCut(sp, k, b){
    const L = liveAt(k); if(L) return sameLive(sp, L, b);
    const q = S.q, u = G.u, [N, D] = S.R.to, F = barF(b, 2.4, 6), t = pick10(q.n, q.d, q.k), mo = rv(k, "more") > 0; if(isS(k, "tem")) return pTem(sp, b, [q.n, q.d], [q.n + q.k, q.d + q.k]); wholeS(sp, F);
    barP(sp, "bar", F, { n:q.n, d:q.d, m:mo ? t : q.k, mt:mo ? rv(k, "more") : rv(k, "cut") });
    const yS = F.y + F.h + u * 3, fs = u * 1.9, Z = [["f", q.n, q.d, COL.start], ["t", "=", COL.muted, 0], ["f", N, D, COL.times, 0]]; if(IDX.more != null) Z.push(["t", "=", COL.muted, 1], ["f", q.n * t, q.d * t, COL.times, 1]);
    sumS(sp, "sm", b.x + b.w / 2, yS, Z, fs, G.card ? 0 : rv(k, "cut") + (atS(k, "more") ? rv(k, "more") : 0));
  }
  function pJoin(sp, k, b){
    const L = liveAt(k); if(L) return sameLive(sp, L, b);
    const q = S.q, R = S.R, u = G.u, F = barF(b, 2.4, 6), x = Math.min(q.n - 1, 2) || 1; if(isS(k, "tem")) return pTem(sp, b, [q.n, q.d], [q.n - x, q.d - x]); wholeS(sp, F);
    if(isS(k, "once")){ const e = seg(G.e, .2, .85); barP(sp, "bar", F, { n:q.n, d:q.d, g:R.g, gt:G.e < .02 ? 0 : e }); }
    else if(R.f2 > 1 && k >= IDX.j2) barP(sp, "bar", F, { n:R.m1[0], d:R.m1[1], g:R.f2, gt:rv(k, "j2") });
    else barP(sp, "bar", F, { n:q.n, d:q.d, g:R.f1, gt:k < IDX.grp ? 0 : Math.max(rv(k, "grp") * (S.votes.grp === "a" || k > IDX.grp ? .72 : 0), k >= IDX.j1 ? .72 + .28 * rv(k, "j1") : 0) });
    const fs = u * 1.9, Z = [["f", q.n, q.d, COL.start], ["t", "=", COL.muted, 0], ["f", R.m1[0], R.m1[1], R.f2 === 1 ? COL.ans : COL.times, 0]]; if(R.f2 > 1) Z.push(["t", "=", COL.muted, 1], ["f", R.s[0], R.s[1], COL.ans, 1]);
    const yS = F.y + F.h + u * 3; sumS(sp, "sm", b.x + b.w / 2, yS, Z, fs, G.card ? 0 : rv(k, "j1") + (R.f2 > 1 ? rv(k, "j2") : 0));
  }
  /* two bars, one under the other, with their numbers at the side */
  function rows2(b, W, o){ o = o || {}; const u = G.u, lab = (o.lab || 3) * u, top = (o.top == null ? 2.2 : o.top) * u, bot = (o.bot == null ? 5 : o.bot) * u, gap = (o.gap || 1.7) * u, h = clamp((b.h - top - bot - gap) / 2, u * 2, u * 5.2), tot = top + bot + gap + 2 * h, y = b.y + top + Math.max(0, (b.h - tot) * .4), w = (b.w - lab - u * .8) / W; return { x:b.x + lab, w, h, xl:b.x + lab / 2 - u * .1, y:[y, y + h + gap], yb:y + 2 * h + gap }; }
  function pMiss(sp, k, b){
    const L = liveAt(k); if(L) return sameLive(sp, L, b);
    const q = S.q, R = S.R, u = G.u; if(isS(k, "tem")) return pTem(sp, b, R.b, [R.b[0] + R.k, R.b[1] + R.k]);
    const Z = rows2(b, 1, { lab:3.4, bot:2.4 }), F1 = { x:Z.x, y:Z.y[0], w:Z.w, h:Z.h }, F2 = Object.assign({}, F1, { y:Z.y[1] }), j = R.via ? rv(k, "j1") : 1, c = rv(k, "k"), t = rv(k, "top"), bot = q.want === "bot"; wholeS(sp, F1);
    if(R.via && j < 1) barP(sp, "b1", F1, { n:q.n, d:q.d, g:R.g, gt:j }); else barP(sp, "b1", F1, { n:R.b[0], d:R.b[1] });
    if(R.via){ fracS(sp, "l0", Z.xl, F1.y + F1.h / 2, q.n, q.d, { fs:u * 1.4, c:COL.start, o:1 - seg(j, 0, .5) }); fracS(sp, "l1", Z.xl, F1.y + F1.h / 2, R.b[0], R.b[1], { fs:u * 1.4, c:COL.start, o:seg(j, .5, 1) }); } else fracS(sp, "l1", Z.xl, F1.y + F1.h / 2, R.b[0], R.b[1], { fs:u * 1.4, c:COL.start });
    barP(sp, "b2", F2, { n:R.b[0], d:R.b[1], cut:seg(c, 0, .4), m:R.k, mt:seg(c, .3, 1), show:bot ? 1 : t, c:COL.times, f:"#ddd6fe" });
    const Q = (n, d, o, key, un) => { const y = F2.y + F2.h / 2; fracS(sp, key, Z.xl, y, n, d, { fs:u * 1.4, c:o < 1 && un ? COL.unk : COL.times, o }); };
    if(t < 1) { const y = F2.y + F2.h / 2, fs = u * 1.4, o = 1 - seg(t, 0, .5), N = bot ? String(R.N) : "?", D = bot ? "?" : String(q.D), w = Math.max(txW(N, fs), txW(D, fs)) + fs * .3; sp.push(txS("un", Z.xl, y - fs * .28, N, { fs, c:bot ? COL.times : COL.unk, fix:true, own:true, o }), txS("ud", Z.xl, y + fs * .98, D, { fs, c:bot ? COL.unk : COL.times, fix:true, own:true, o }), lnS("ul", [Z.xl - w / 2, y], [Z.xl + w / 2, y], COL.times, { sw:2, o })); }
    if(t > .5) Q(R.N, q.D, seg(t, .5, 1), "l2");
    const x = F1.x + F1.w * R.b[0] / R.b[1], o = bot ? 1 : t; if(o > .02 && !G.card) sp.push(lnS("al", [x, F1.y + F1.h], [x, F2.y], COL.ans, { sw:2.4, dash:"6 5", o }));
  }
  /* wholes side by side: N parts of 1/d. t how far apart the wholes have moved, cut how much of the cuts */
  function wholes(sp, F, N, d, t, o){
    const W = Math.ceil(N / d - 1e-9), g = o.g; if(t < .01){ barP(sp, "strip", F, { n:N, d, W:N / d, flat:true }); return i => F.x + i * F.w; } for(let i = 0; i < W; i++){ const n = Math.min(d, N - i * d), x = F.x + i * (F.w + g * t), Fi = { x, y:F.y, w:F.w, h:F.h }, full = n === d; if(full) barP(sp, "w" + i, Fi, { n, d, cut:o.cut == null ? 1 : o.cut }); else { if(t > 0) barP(sp, "w" + i, Fi, { n, d, o:t }); if(t < 1) barP(sp, "wp" + i, Fi, { n, d, W:n / d, o:1 - seg(t, .5, 1) }); } }
    return i => F.x + i * (F.w + g * t);
  }
  function pMix(sp, k, b){
    const q = S.q, R = S.R, u = G.u, L = liveAt(k), un = q.kind === "unmix", d = L ? L.d : q.d, N = L ? L.n : un ? R.N : q.n, W = Math.max(1, Math.ceil(N / d - 1e-9)), w = Math.floor(N / d), r = N % d, g = u * .9, t = L || un ? 1 : rv(k, "whole"), Fw = (b.w - u * 1.2 - g * (W - 1)) / W, F = Object.assign(barF(b, 2.4, 6), { w:Math.min(Fw, b.w * .46) });
    F.x = b.x + (b.w - (F.w * W + g * (W - 1))) / 2; F.h = Math.min(F.h, Math.max(u * 2.6, F.w * .8)); const X = wholes(sp, F, N, d, t, { g, cut:un && !L ? rv(k, "wh") : 1 });
    if(un && q.dec && !L && k <= IDX.hund){ const j = rv(k, "hund"); if(j < 1){ sp.splice(sp.findIndex(s => s.k === "w" + (W - 1)), 1); barP(sp, "wh_", { x:X(W - 1), y:F.y, w:F.w, h:F.h }, { n:+R.ds, d:R.p10, g:R.g, gt:j }); } }
    for(let i = 0; i < W; i++){ const full = i < w, o = un || L ? 1 : full ? t : rv(k, "left"), cn = un && !L ? rv(k, "wh") : 0, x = X(i) + F.w / 2; if(full){ capS(sp, "n" + i, x, F.y - u * .55, "1", { fs:u * 1.15, c:COL.ink, o:o * (1 - cn) }); if(un && !L) capS(sp, "c" + i, x, F.y - u * .55, `${d} parts`, { fs:u * .9, c:COL.times, o:cn * (F.w > u * 3.6 ? 1 : 0) }); } else if(!(un && q.dec && !L && (k < IDX.hund || rv(k, "hund") < 1))) fracS(sp, "nl", x, F.y - u * 1.35, r, d, { fs:u * .95, c:COL.ink, o }); }
    const y = F.y + F.h + u * 3, fs = u * 1.9, FNN = ["f", N, d, COL.start], M = r ? ["x", MN(w, r, d), COL.ans, 0] : ["x", DN(String(w)), COL.ans, 0]; if(!w && r) M[1] = FN(r, d);
    if(L) sumS(sp, "sm", b.x + b.w / 2, y, w ? [FNN, ["t", "=", COL.muted], M] : [FNN], fs, 9);
    else if(un){ const a = rv(k, "add"), z = q.dec ? rv(k, "hund") : 1, D = ["x", DN(decT(R.v)), COL.ink]; sumS(sp, "sm", b.x + b.w / 2, y, [...(q.dec ? [D, ["t", "=", COL.muted, 0]] : []), ["x", MN(q.w, q.n, q.d), COL.start, q.dec ? 0 : null], ["t", "=", COL.muted, 1], ["f", N, d, COL.ans, 1]], fs, z + a); }
    else sumS(sp, "sm", b.x + b.w / 2, y, [FNN, ["t", "=", COL.muted, 0], M].concat(IDX.dec != null ? [["t", "=", COL.muted, 1], ["x", decOf(R.v).rep ? RN(`${w}.${decOf(R.v).s}`, decOf(R.v).rep) : DN(decT(R.v)), COL.ans, 1]] : []), fs, r ? rv(k, "left") + (IDX.dec != null ? rv(k, "dec") : 0) : rv(k, "whole"));
  }

  /* ---------------- tab 3: two bars ---------------- */
  function pCmp(sp, k, b){
    const q = S.q, R = S.R, u = G.u, L = liveAt(k), A = L ? L.A : q.A, B = L ? L.B : q.B, D = lcm(A[1], B[1]), W = L ? Math.max(1, Math.ceil(Math.max(A[0] / A[1], B[0] / B[1]) - 1e-9)) : R.W, way = L ? "" : R.way, Z = rows2(b, W, { lab:3.2 }), c = Math.sign(A[0] * B[1] - B[0] * A[1]);
    const shown = G.card ? 0 : L ? 1 : way !== "den" ? pg(k, "see", 0, .8) : k > IDX.quick ? k === IDX.parts ? seg(G.e, 0, .9) : 1 : 0;
    const cut = L ? L.same ? 1 : 0 : IDX.sure != null ? pg(k, "sure", .1, .8) : IDX.to != null && k >= IDX.to ? 1 : 0, cz = z => { if(L || IDX.to == null) return cut; const both = A[1] !== R.L && B[1] !== R.L, last = both || A[1] === R.L ? B : A; return k < IDX.to ? 0 : z === last ? rv(k, "to") : both ? pg(k, "to", 0, .8) : 0; }, tm = isS(k, "tem") && R.way !== "one" ? 0 : 1;
    [A, B].forEach((z, i) => {
      const F = { x:Z.x, y:Z.y[i], w:Z.w, h:Z.h }, C = i ? COL.step : COL.start, f = i ? F_B : F_A, m = D / z[1], mt = cz(z) * (isS(k, "tem") ? 0 : 1), hat = (way === "one" && shown > 0) ? [z[0] / z[1], 1, COL.unk] : null;
      barP(sp, "b" + i, F, { n:z[0], d:z[1], W, show:shown, cut:shown, c:C, f, m:m > 1 && mt > .01 ? m : 1, mt, hat:hat && shown >= 1 ? hat : null });
      fracS(sp, "l" + i, Z.xl, F.y + F.h / 2, z[0], z[1], { fs:u * 1.5, c:C });
      if(mt > .3 && m >= 1 && !L) capS(sp, "p" + i, F.x, F.y - u * .4, `${z[0] * m} ${partN(D, z[0] * m)}`, { a:"start", c:COL.times, o:seg(mt, .5, 1) });
      if(L && L.same) capS(sp, "p" + i, F.x, F.y - u * .4, `${z[0] * m} ${partN(D, z[0] * m)}`, { a:"start", c:COL.times });
    });
    if(way === "half" && shown > 0){ const x = Z.x + Z.w / 2; sp.push(lnS("hf", [x, Z.y[0] - u * .5], [x, Z.yb + u * .4], COL.unk, { sw:2.6, dash:"7 5", o:shown, z:2 })); capS(sp, "hft", x, Z.y[0] - u * .8, "a half", { c:COL.unk, o:shown }); }
    if(!(way === "half" && shown > 0) && W === 1 && !(cut > .01) && !(IDX.to != null && k >= IDX.to)) wholeS(sp, { x:Z.x, y:Z.y[0], w:Z.w });
    else if(W > 1){ for(let i = 0; i <= W; i++) capS(sp, "wn" + i, Z.x + i * Z.w, Z.yb + u * 1.2, String(i), { fs:u * .9, o:shown }); }
    const done = L ? 1 : way !== "den" ? pg(k, "see", .5, 1) : pg(k, "res", .2, .9), y = Z.yb + u * (W > 1 ? 3.7 : 2.9); sumS(sp, "sm", Z.x + Z.w * W / 2, y, [["f", A[0], A[1], COL.start], ["t", done >= .5 ? sgT(c) : " ? ", done >= .5 ? COL.ans : COL.unk], ["f", B[0], B[1], COL.step]], u * 1.7, 9);
  }
  function pDec(sp, k, b){
    const q = S.q, R = S.R, u = G.u, L = liveAt(k), X = L ? [DN(L.A), DN(L.B)] : [R.A, R.B], p = Math.max(X[0].dp, X[1].dp), W = Math.max(1, Math.ceil(Math.max(X[0].q.v, X[1].q.v) - 1e-9)), Z = rows2(b, W, { lab:4.6 }), c = cmpQ(X[0].q, X[1].q), P = Math.pow(10, p);
    const shown = G.card ? 0 : L ? 1 : k > IDX.vote ? k === IDX.vote + 1 ? seg(G.e, 0, .9) : 1 : 0;
    X.forEach((x, i) => {
      const F = { x:Z.x, y:Z.y[i], w:Z.w, h:Z.h }, C = i ? COL.step : COL.start, f = i ? F_B : F_A, short = !L && IDX.unit != null && (R.sh === "A") === (i === 0), h = L ? x.dp > 1 || L.same ? 1 : 0 : x.dp > 1 ? shown : short ? rv(k, "unit") : 0;
      barP(sp, "b" + i, F, { n:x.q.v * 10, d:10, W, show:shown, cut:shown, c:C, f, m:h > .01 && p > 1 ? 10 : 1, mt:h });
      nmS(sp, "l" + i, Z.x - u * 2.35, F.y + F.h / 2, x, { fs:u * Math.min(1.7, 7.4 / Math.max(3.8, x.s.length + .4)), c:C });
      const now = !short || rv(k, "unit") >= 1 || L && L.same, dg = short && !now ? [Math.round(x.q.v * Math.pow(10, x.dp)), Math.pow(10, x.dp)] : L && !L.same ? [Math.round(x.q.v * Math.pow(10, x.dp)), Math.pow(10, x.dp)] : [Math.round(x.q.v * P), P];
      if(shown > .5 && x.q.v > 0) capS(sp, "p" + i, F.x, F.y - u * .4, `${dg[0]} ${partN(dg[1], dg[0])}`, { a:"start", c:COL.times, o:seg(shown, .5, 1) });
    });
    if(W > 1) for(let i = 0; i <= W; i++) capS(sp, "wn" + i, Z.x + i * Z.w, Z.yb + u * 1.2, String(i), { fs:u * .9, o:shown });
    const done = L ? 1 : pg(k, "res", .2, .9); sumS(sp, "sm", Z.x + Z.w * W / 2, Z.yb + u * (W > 1 ? 3.3 : 2.9), [["x", X[0], COL.start], ["t", done >= .5 ? sgT(c) : " ? ", done >= .5 ? COL.ans : COL.unk], ["x", X[1], COL.step]], u * 1.6, 9);
  }
  /* the gap between two neighbours, on a line */
  function pBtw(sp, k, b){
    const q = S.q, R = S.R, u = G.u, L = liveAt(k), dec = !!q.dec, n = L ? L.n : q.n, d = L ? L.d : q.d, kk = L ? L.k : dec ? 10 : 2, y = b.y + b.h * .5, F = nlF(b.x + u * 1.6, b.x + b.w - u * 1.6, y, n - .35, n + 1.35), t = L ? L.t == null ? 1 : L.t : rv(k, "mid"), mo = L ? 0 : pg(k, "more", .1, .8), lab = (key, v, a, z, o) => nmS(sp, key, F.X(v), y + u * (dec ? 1.9 : 2.5), R.lab(a, z), Object.assign({ fs:u * (dec ? 1.25 : 1.5) }, o));
    nlS(sp, "ln", F, { big:[], small:0 }); [0, 1].forEach(i => { const x = F.X(n + i); sp.push(lnS("e" + i, [x, y - u * 1.2], [x, y + u * 1.2], i ? COL.step : COL.start, { sw:4 })); lab("el" + i, n + i, n + i, d, { c:i ? COL.step : COL.start }); });
    const kn = mo > 0 && !L ? dec ? 100 : 10 : kk, tt = mo > 0 ? mo : t; if(mo > 0) for(let i = 1; i < kk; i++){ const x = F.X(n + i / kk); sp.push(lnS("m" + i, [x, y - u * .8], [x, y + u * .8], COL.times, { sw:2.2 })); }
    if(tt > 0) for(let i = 1; i < kn; i++){ const a = clamp(tt * 1.6 - Math.abs(i / kn - .5) * 1.2, 0, 1), x = F.X(n + i / kn), hh = u * (kn > 40 ? i % 10 ? .4 : .65 : .8) * a; if(hh > .5) sp.push(lnS("c" + kn + "_" + i, [x, y - hh], [x, y + hh], COL.times, { sw:kn > 40 ? 1.2 : 2.2 })); }
    if(L){ const wL = nmW(R.lab(n * kk + 1, d * kk), u) + u * .5, gp = (F.X(1) - F.X(0)) / kk, st = Math.max(1, Math.ceil(wL / gp)); for(let i = st; i < kk; i += st) if(kk - i >= st || i * gp < (kk * gp - wL)) nmS(sp, "ml" + i, F.X(n + i / kk), y - u * (dec ? 1.5 : 2.1), R.lab(n * kk + i, d * kk), { fs:u * .95, c:COL.times }); }
    else if(t > .4 && mo < .5){ const m = dec ? 5 : 1, o = seg(t, .4, 1) * (1 - seg(mo, 0, .5)); nmS(sp, "ml", F.X(n + m / kk), y - u * (dec ? 1.6 : 2.3), R.lab(n * kk + m, d * kk), { fs:u * (dec ? 1.25 : 1.5), c:COL.times, o }); }
    if(!L && IDX.mid != null && k >= IDX.mid){ const nm = (key, z, o) => { if(o > .01) [0, 1].forEach(i => { const x = F.X(n + i), l = R.lab((n + i) * z, d * z), fs = u * (dec ? 1.1 : 1.3), W = nmW(l, fs), yy = y + u * (dec ? 3.9 : 5.6); nmS(sp, key + i, x + u * .5, yy, l, { fs, c:COL.times, o }); sp.push(txS(key + "q" + i, x + u * .5 - W / 2 - u * .7, yy + fs * .34, "=", { fs, c:COL.muted, fix:true, own:true, o })); }); }; nm("e2", kk, pg(k, "mid", .2, .9) * (1 - seg(mo, 0, .5))); nm("e3", dec ? 100 : 10, seg(mo, .5, 1)); }
    if(!L && mo > .5) capS(sp, "cnt", F.X(n + .5), y - u * 1.7, dec ? "99 in between" : "9 in between", { c:COL.times, fs:u * 1.1, o:seg(mo, .5, 1) });
    if(!L && t < .02 && !G.card) sp.push(txS("qm", F.X(n + .5), y - u * 1.1, "?", { fs:u * 2.2, c:COL.unk, fix:true, own:true, o:1 }));
  }

  /* ---------------- tab 4: the number line and its cards ---------------- */
  const CK = { f:["#1d4ed8", "#eff6ff"], m:["#1d4ed8", "#eff6ff"], d:["#0f766e", "#f0fdfa"], r:["#0f766e", "#f0fdfa"], p:["#c2410c", "#fff7ed"] };
  function lineW(w0, w1, t){ if(!w1 || t <= 0) return w0; if(t >= 1) return w1; const a = w0[1] - w0[0], z = w1[1] - w1[0], w = a * Math.pow(z / a, t), f = (a - w) / (a - z || 1), l = lerp(w0[0], w1[0], f); return [l, l + w]; }
  /* numbers on the line, as many as there is room for */
  function ticksOf(F){ const u = G.u, w = F.b - F.a, px = (F.x1 - F.x0) / w; for(const [s, dp] of [[.001, 3], [.01, 2], [.1, 1], [.5, 1], [1, 0]]) if(s * px > txW("\u22120." + "0".repeat(Math.max(1, dp)), u) * 1.25){ const L = []; for(let i = Math.ceil(F.a / s - 1e-6); i * s <= F.b + 1e-9; i++) L.push(r6(i * s)); return { s, L, dp }; } return { s:1, L:[Math.ceil(F.a)], dp:0 }; }
  function smallOf(F, s){ const px = (F.x1 - F.x0) / (F.b - F.a); return (s >= .5 ? [.1, .5] : [s / 10, s / 2]).find(x => x * px > 6) || 0; }
  function ordF(b, w){ const u = G.u; return nlF(b.x + u * 1.3, b.x + b.w - u * 1.3, b.y + b.h - u * 2.4, w[0], w[1]); }
  function cardGeo(b, n){ const u = G.u, room = b.h - u * 3.6, ch = Math.min(u * 3.1, room / (n + 1) - u * .28), st = ch + Math.max(u * .28, 4); return { ch, st, fs:ch * .47, y:i => b.y + b.h - u * 3.6 - (i + .5) * st, top:b.y + ch / 2 + 2 }; }
  const cardW = (x, fs) => Math.max(nmW(x, fs) + fs * .95, fs * 2.4);
  /* the lowest row where each card fits */
  function levels(F, X, V, fs){ const o = [...X.keys()].sort((i, j) => V[i] - V[j]), end = [], lv = []; o.forEach(i => { const x = F.X(V[i]), w = cardW(X[i], fs) + fs * .3; let l = 0; while(end[l] != null && end[l] > x - w / 2) l++; end[l] = x + w / 2; lv[i] = l; }); return lv; }
  function cardS(sp, i, x, y, z, fs, ch, o){ const w = cardW(z, fs), [c, f] = CK[z.k], op = o.o == null ? 1 : o.o; if(op <= .01) return; sp.push(rawS("cd" + i, `<rect x="${f1(x - w / 2)}" y="${f1(y - ch / 2)}" width="${f1(w)}" height="${f1(ch)}" rx="${f1(ch * .2)}" fill="${o.ok === 1 ? "#dcfce7" : o.ok === 0 ? "#ffe4e6" : f}" stroke="${o.ok === 1 ? COL.ans : o.ok === 0 ? "#e11d48" : c}" stroke-width="${o.sel ? 3.6 : 2.2}"/>`, { z:2, o:op })); nmS(sp, "ct" + i, x, y, z, { fs, c, o:op }); }
  function pOrd(sp, k, b){
    const q = S.q, R = S.R, u = G.u, X = R.X, n = X.length, L = liveAt(k), P = G.card ? {} : placed(), on = atS(k, "ord") ? isS(k, "ord") ? G.e : 1 : 0, cl = IDX.close != null && !q.neg ? isS(k, "close") ? rv(k, "close") : isS(k, "ord") ? 1 - seg(G.e, 0, .45) : 0 : 0, mv = isS(k, "ord") ? seg(G.e, cl || q.zoom ? .4 : .1, .95) : on;
    const w = L ? L.z1 && L.zt < 1 ? lineW(L.z0, L.z1, L.zt) : L.w : lineW(q.r, q.zoom, cl), F = ordF(b, w), T = ticksOf(F), D = cardGeo(b, n), V = X.map(x => x.q.v), Fe = ordF(b, L ? L.w : q.r), lvN = levels(Fe, X, V, D.fs), zg = L && L.z1 && L.zt < 1, lvO = zg ? levels(ordF(b, L.z0), X, V, D.fs) : null, lv = zg ? lvN.map((z, i) => lerp(lvO[i], z, L.zt)) : lvN, trio = R.trio || R.eq || [], neg = q.neg && IDX.close != null ? isS(k, "close") ? rv(k, "close") : k > IDX.close ? 1 : 0 : 0;
    nlS(sp, "ln", F, { big:T.L, small:smallOf(F, T.s), lab:v => vs(v, 3) }); if(w[0] < 0 && w[1] > 0) sp.push(lnS("z0", [F.X(0), F.y - u * .95], [F.X(0), F.y + u * .95], COL.ink, { sw:3.6 }));
    if(G.card){ G.hit4 = null; return; }
    const lvZ = cl > 0 ? levels(ordF(b, q.zoom), trio.map(i => X[i]), trio.map(i => V[i]), D.fs) : null, H = [], drag = S.drag && S.drag.i != null && isS(k, "place") ? S.drag : null;
    /* where the cards wait: along the top */
    const ws = X.map(x => cardW(x, D.fs)), gp = Math.min(u * .8, (b.w - ws.reduce((a, x) => a + x, 0)) / (n + 1)), sx = i => b.x + (b.w - ws.reduce((a, x) => a + x, 0) - gp * (n - 1)) / 2 + ws.slice(0, i).reduce((a, x) => a + x + gp, 0) + ws[i] / 2, order = [...X.keys()];
    order.forEach(i => {
      const at = P[i], inT = trio.includes(i), inN = neg > 0 && R.pair && R.pair.includes(i), go = L ? 1 : Math.max(mv, inT ? isS(k, "ord") ? 1 : cl : 0, inN ? neg : 0), p0 = at == null ? [sx(i), D.top] : [F.X(at), D.y(i)], p1 = [F.X(V[i]), D.y(inT && cl > 0 && lvZ ? lerp(lv[i], lvZ[trio.indexOf(i)], cl) : lv[i])];
      let x = lerp(p0[0], p1[0], go), y = lerp(p0[1], p1[1], go), op = 1, tip = [x, F.y]; if(drag && drag.i === i){ x = drag.x; y = drag.y; tip = [F.X(at), F.y]; } else if(L == null && S.live && S.live.off && S.live.off[0] === i && isS(k, "place")) y += S.live.off[1];
      if(!inT) op *= 1 - seg(cl, 0, .5); if(L) op *= x < F.x0 - u * .8 || x > F.x1 + u * .8 ? 0 : 1; else x = clamp(x, F.x0 - u, F.x1 + u);
      if(!(drag && drag.i === i)){ tip = [x, F.y]; x = clamp(x, b.x + ws[i] / 2, Math.max(b.x + ws[i] / 2, b.x + b.w - ws[i] / 2)); }
      const st = at == null && !L ? go : 1; if(st > .4 && op > .01) sp.push(lnS("s" + i, [clamp(tip[0], x - ws[i] / 2 + 4, x + ws[i] / 2 - 4), y + D.ch / 2], tip, CK[X[i].k][0], { sw:2, o:op * seg(st, .4, 1), z:1 }), rawS("sd" + i, `<circle cx="${f1(tip[0])}" cy="${f1(tip[1])}" r="${f1(u * .24)}" fill="${CK[X[i].k][0]}"/>`, { z:1, o:op * seg(st, .4, 1) }));
      const ck = isS(k, "place") && S.live && S.live.chk && at != null ? near4(i) ? 1 : 0 : null; cardS(sp, i, x, y, X[i], D.fs, D.ch, { o:op, ok:ck, sel:isS(k, "place") && S.live && S.live.sel === i }); H.push({ i, x, y, w:ws[i], h:D.ch });
    });
    if(neg > 0 && !on && R.pair) R.pair.forEach((i, j) => { const xa = F.X(0), xb = F.X(V[i]); sp.push(linS("ar" + j, [xa, F.y - u * (.3 + j * .42)], [lerp(xa, xb, neg), F.y - u * (.3 + j * .42)], CK[X[i].k][0], { sw:3, o:.85, h0:false })); });
    if(L){ const x = F.X(L.v); sp.push(lnS("mk", [x, b.y + u * 1.6], [x, F.y + u * .5], COL.live, { sw:2.4, dash:"6 5", z:0 }), hdlS("mkh", [x, F.y], COL.live, u * .55)); G.mk = { x, F }; }
    G.hit4 = { H, F, D, k };
  }

  /* ---------------- the question card ---------------- */
  function cardParts(){
    const q = S.q, R = S.R, K = q.kind, fig = (w, h, u) => cardFig(w, h, u), eqn = `<span class="vs">or</span>`, lin = h => `<span class="eqn">${h}</span>`, un = `<b class="cUnk">?</b>`;
    if(K === "hcf") return { t:R.C.t, s:"Cut them into equal pieces", slot:`<div class="taskL">${q.a} ${R.C.u} and ${q.b} ${R.C.u}</div>`, fig:fig(460, 170, 12), note:`Every piece has to be the same length, a whole number of ${R.C.u === "m" ? "metres" : "centimetres"}, with nothing left over. How long can the pieces be?` };
    if(K === "cut") return { t:"The same amount", s:"Cut the parts smaller", slot:lin(`${FR(q.n, q.d)} = ${FR(un, un)}`), fig:fig(440, 170, 12), note:`Cut every part into ${q.k}. What fraction is shaded now?` };
    if(K === "join") return { t:"The same amount", s:"Join the parts up", slot:lin(`${FR(q.n, q.d)} = ${FR(un, un)}`), fig:fig(440, 170, 12), note:"Can you make the parts bigger, and keep the same amount shaded?" };
    if(K === "miss") return { t:"The same amount", s:"Find the missing number", slot:lin(q.want === "bot" ? `${FR(q.n, q.d)} = ${FR(R.N, un)}` : `${FR(q.n, q.d)} = ${FR(un, q.D)}`), note:"What do you have to do to every part?" };
    if(K === "mix") return { t:"More than one whole", s:"How many wholes?", slot:lin(FR(q.n, q.d)), fig:fig(460, 150, 12), note:`${pN(q.n, q.d)}. How many wholes is that, and what is left over?` };
    if(K === "unmix") return { t:"More than one whole", s:`Count the ${partN(q.d, 2)}`, slot:lin(`${q.dec ? decT(R.v) : mxH(R.N, q.d)} = ${FR(un, q.dec ? un : q.d)}`), note:q.dec ? "Write it as one fraction." : `How many ${partN(q.d, 2)} is that altogether?` };
    if(K === "cmp") return { t:"Which is bigger?", s:"Two fractions of the same whole", slot:lin(`${fr2(q.A)}${eqn}${fr2(q.B)}`), note:"Decide first. Then find a way to be sure." };
    if(K === "dec") return { t:"Which is bigger?", s:"Two decimals", slot:lin(`${nmH(R.A)}${eqn}${nmH(R.B)}`), note:"Decide first. Then find a way to be sure." };
    if(K === "btw") return { t:"What is in between?", s:q.dec ? "Two decimals" : "Two fractions", slot:lin(`${nmH(R.lab(q.n, q.d))}<span class="vs">and</span>${nmH(R.lab(q.n + 1, q.d))}`), note:`Is there a ${q.dec ? "decimal" : "fraction"} between them?` };
    return { t:"Put them in order", s:"One number line", slot:`<div class="cds">${q.L.map(x => `<span>${nmH(x)}</span>`).join("")}</div>`, fig:fig(480, 84, 12.5), note:"Where does each one go on the number line?" };
  }

  /* =====================================================================
     EXPLORE, AND THE OTHER STEPS WHERE THINGS ARE MOVED
     ===================================================================== */
  function firstLive(){
    const q = S.q, R = S.R, K = q.kind;
    if(K === "hcf") return { a:q.a, b:q.b, r:R.g, all:false, ch:null, tr:{ r:R.r0, seen:{} } };
    if(K === "cut" || K === "join" || K === "miss"){ const z = K === "miss" ? R.b : [q.n, q.d]; return { n:z[0], d:z[1], hist:[[z[0], z[1]]], mk:null, t:1, goal:null, msg:"" }; }
    if(K === "mix") return { n:q.n, d:q.d, ch:null }; if(K === "unmix") return { n:R.N, d:q.d, ch:null };
    if(K === "cmp") return { A:q.A.slice(), B:q.B.slice(), same:false, ch:null, moved:false };
    if(K === "dec") return { A:q.A, B:q.B, same:false, ch:null };
    if(K === "btw") return { n:q.n, d:q.d, k:q.dec ? 10 : 3, z:0, t:1 };
    return { P:{}, sel:null, chk:false, off:null, w:q.r.slice(), z0:null, z1:null, zt:1, v:r6((q.r[0] + q.r[1]) / 2 + (q.r[0] < 0 ? .5 : 0)), ch:null };
  }
  function needLive(){ if(S.live && S.live.key === qKey) return S.live; S.live = Object.assign({ key:qKey }, firstLive()); return S.live; }
  const placed = () => S.live && S.live.key === qKey && S.live.P || {}, tryOf = () => needLive().tr;
  const near4 = i => { const P = placed()[i], q = S.q; return P != null && Math.abs(P - S.R.X[i].q.v) <= .06 * (q.r[1] - q.r[0]) + 1e-9; };

  /* ---------------- the cards ---------------- */
  const pcs = (T, r, u) => { const n = Math.floor(T / r), z = T - n * r; return z ? `${n} ${n === 1 ? "piece" : "pieces"}, and ${z} ${u} left over` : `${n} ${n === 1 ? "piece" : "pieces"} exactly`; };
  function tryCard(){
    const q = S.q, T = tryOf(), u = S.R.C.u, r = T.r, okA = q.a % r === 0, okB = q.b % r === 0; if(okA && okB) T.seen[r] = 1; const L = Object.keys(T.seen).map(Number).sort((a, b) => a - b);
    return `${stepr("tr", "Pieces", `${r} ${u}`, r <= 1, r >= Math.min(q.a, q.b))}<ul class="ck"><li class="${okA ? "y" : "n"}">${q.a} ${u}: ${pcs(q.a, r, u)}</li><li class="${okB ? "y" : "n"}">${q.b} ${u}: ${pcs(q.b, r, u)}</li></ul>${okA && okB ? vsay(`${r} ${u} pieces fit both.`, "good") : ""}<div class="tryL">${L.length ? `Fit both so far: ${L.join(", ")}` : "Nothing fits both yet."}</div>`;
  }
  function placeCard(){
    const L = needLive(), X = S.R.X, n = X.length, on = Object.keys(L.P).filter(i => L.P[i] != null).length, good = [...X.keys()].filter(near4).length;
    return `<div class="goL">${X.map((x, i) => chip("sel", i, nmH(x), L.sel === i ? " on" : "")).join("")}</div><div class="ovBtns">${chip("nud", -1, "◂", "", L.sel == null)}${chip("nud", 1, "▸", "", L.sel == null)}${chip("chk", 1, "Check", " go", !on)}</div>${L.chk ? vsay(good === n ? "All of them are close. Now let’s be exact." : `${good} of ${n} ${good === 1 ? "is" : "are"} close.${on < n ? ` ${n - on} still to place.` : ""}`, good === n ? "good" : "ask") : `<div class="tryL">${on ? `${on} of ${n} placed` : "Drag a card, or choose one and click the line."}</div>`}`;
  }
  /* things to make in Explore. Each one can be done with the buttons that are there */
  const val2 = z => z[0] / z[1], CH = {
    hcf:[() => { const g = rnd(3, 9); return { h:`Make two different lengths whose longest piece is ${g} ${S.R.C.u}.`, chk:L => L.a !== L.b && gcd(L.a, L.b) === g }; }, () => ({ h:"Make two lengths, both more than 10, that only 1 fits.", chk:L => L.a > 10 && L.b > 10 && L.a !== L.b && gcd(L.a, L.b) === 1 }), () => ({ h:"Make two different lengths with exactly 4 pieces that fit both.", chk:L => L.a !== L.b && facs(gcd(L.a, L.b)).length === 4 }), () => ({ h:"Make the shorter one fit into the longer one exactly.", chk:L => L.a !== L.b && Math.max(L.a, L.b) % Math.min(L.a, L.b) === 0 && Math.min(L.a, L.b) > 1 })],
    mix:[() => { const d = rnd(2, 8), w = rnd(1, 4), r = rnd(1, d - 1); return { h:`Make ${mxH(w * d + r, d)}.`, chk:L => L.n * d === (w * d + r) * L.d }; }, () => { const w = rnd(2, 5), d = rnd(3, 9); return { h:`Make exactly ${w} wholes out of ${partN(d, 2)}.`, chk:L => L.d === d && L.n === w * d }; }, () => { const w = rnd(1, 4), d = rnd(4, 9); return { h:`Make a number that is one ${partN(d, 1)} short of ${w + 1}.`, chk:L => L.d === d && L.n === (w + 1) * d - 1 }; }, () => { const x = pick([1.5, 2.25, 2.75, 1.2, 2.4, 3.5, 1.75, 3.25]); return { h:`Make ${x}.`, chk:L => Math.abs(L.n / L.d - x) < 1e-9 }; }],
    cmp:[() => ({ h:"Make them equal, with different bottoms.", chk:L => L.A[1] !== L.B[1] && L.A[0] * L.B[1] === L.B[0] * L.A[1] && L.A[0] > 0 }), () => ({ h:"Make them less than 1/20 apart, but not equal.", chk:L => { const d = Math.abs(val2(L.A) - val2(L.B)); return d > 1e-9 && d < .05; } }), () => ({ h:"Make the fraction with the bigger top and the bigger bottom the smaller one.", chk:L => (L.A[0] > L.B[0] && L.A[1] > L.B[1] && val2(L.A) < val2(L.B) - 1e-9) || (L.B[0] > L.A[0] && L.B[1] > L.A[1] && val2(L.B) < val2(L.A) - 1e-9) }), () => ({ h:"Make each one 2 parts short of 1, with the orange one bigger.", chk:L => under(L.A) === 2 && under(L.B) === 2 && val2(L.B) > val2(L.A) }), () => ({ h:"Make both equal to a half, with different bottoms.", chk:L => L.A[1] !== L.B[1] && val2(L.A) === .5 && val2(L.B) === .5 }), () => ({ h:"Give them the same top, and make the blue one bigger.", chk:L => L.A[0] === L.B[0] && val2(L.A) > val2(L.B) }), () => ({ h:"Make both more than 1, but less than 1/4 apart, with different bottoms.", chk:L => val2(L.A) > 1 && val2(L.B) > 1 && L.A[1] !== L.B[1] && Math.abs(val2(L.A) - val2(L.B)) < .25 })],
    dec:[() => ({ h:"Make them equal, with a different number of digits.", chk:L => +L.A === +L.B && L.A.length !== L.B.length }), () => ({ h:"Make the one with more digits the smaller one.", chk:L => (L.A.length > L.B.length && +L.A < +L.B) || (L.B.length > L.A.length && +L.B < +L.A) }), () => ({ h:"Make the one with more digits the bigger one.", chk:L => (L.A.length > L.B.length && +L.A > +L.B) || (L.B.length > L.A.length && +L.B > +L.A) }), () => ({ h:"Make them less than 0.01 apart, but not equal.", chk:L => +L.A !== +L.B && Math.abs(+L.A - +L.B) < .01 - 1e-9 }), () => ({ h:"Make both of them between 0.7 and 0.8.", chk:L => +L.A > .7 && +L.A < .8 && +L.B > .7 && +L.B < .8 && +L.A !== +L.B })]
  };
  function newChal(L, K){ const G_ = CH[K]; for(let i = 0; i < 60; i++){ const c = pick(G_)(); if(!c.chk(L) && !(L.ch && L.ch.h === c.h)) return c; } return null; }
  function sameCard(){
    const L = needLive(), { n, d } = L, g = gcd(n, d), ks = [2, 3, 5], js = [2, 3, 5, 7].filter(x => x <= 5 || g % x === 0), G_ = L.goal, done = G_ && G_[0] === n && G_[1] === d, h = L.hist.slice(-4);
    return `<div class="hist">${L.hist.length > 4 ? "… = " : ""}${h.map(z => `<span class="nw">${FR(z[0], z[1])}</span>`).join(" = ")}</div>${L.msg ? vsay(L.msg, "bad") : g === 1 ? vsay("Simplest form: only 1 fits both.", "ask") : ""}<div class="goL"><small>Cut each part into</small>${ks.map(x => chip("cutk", x, x)).join("")}</div><div class="goL"><small>Join in groups of</small>${js.map(x => chip("joink", x, x)).join("")}</div>${G_ ? `<div class="chal${done ? " done" : ""}">${done ? `Done ✓ In ${L.mv} ${L.mv === 1 ? "move" : "moves"}.` : `Get to ${FR(G_[0], G_[1])}.`}</div>` : ""}<div class="ovBtns">${chip("goal", 1, G_ ? done ? "Another one" : "Skip this one" : "Give me a target", done ? " go" : "")}${chip("fresh", 1, "Another fraction")}</div>`;
  }
  const lcd = L => lcm(L.A[1], L.B[1]);
  function liveCard(){
    const L = needLive(), q = S.q, R = S.R, K = q.kind;
    if(K === "hcf"){
      const u = R.C.u, okA = L.a % L.r === 0, okB = L.b % L.r === 0, cf = facs(gcd(L.a, L.b)), c = L.ch, done = c && c.chk(L);
      return `${stepr("la", `<b class="cStart">First</b>`, `${L.a} ${u}`, L.a <= 2, L.a >= 120)}${stepr("lb", `<b class="cStep">Second</b>`, `${L.b} ${u}`, L.b <= 2, L.b >= 120)}${stepr("lr", "Pieces", `${L.r} ${u}`, L.r <= 1, L.r >= Math.min(L.a, L.b))}${vsay(okA && okB ? `${L.r} ${u} fits both.` : okA || okB ? `${L.r} ${u} fits ${okA ? L.a : L.b} ${u} only.` : `${L.r} ${u} doesn’t fit either of them.`, okA && okB ? "good" : "ask")}<div class="ovBtns">${tog("all", L.all, "All that fit both")}${chip("hc", 1, "Longest", "", L.r === cf[cf.length - 1])}</div>${L.all ? `<div class="tryL">Fit both: ${cf.join(", ")}</div>` : ""}${chalB(L, c && c.h, done)}`;
    }
    if(K === "cut" || K === "join" || K === "miss") return sameCard();
    if(K === "mix" || K === "unmix"){
      const w = Math.floor(L.n / L.d), c = L.ch, done = c && c.chk(L); return `${stepr("ln", "Parts", L.n, L.n <= 1, L.n >= 6 * L.d)}${stepr("ld", "Parts in one whole", L.d, L.d <= 2, L.d >= 12)}${tiles([tile("Fraction", FR(L.n, L.d)), tile("Mixed number", mxH(L.n, L.d), "cG")])}${tiles([tile("Decimal", dotH(decS2(rat(L.n, L.d)))), tile("Division", `<span class="sm2">${L.n} ÷ ${L.d}</span>`)])}${chalB(L, c && c.h, done)}`;
    }
    if(K === "cmp"){
      const c = Math.sign(L.A[0] * L.B[1] - L.B[0] * L.A[1]), ch = L.ch, done = ch && ch.chk(L), D = lcd(L), col = (z, s, w) => `${stepr(s + "n", `${w} top`, z[0], z[0] <= 0, z[0] >= 3 * z[1])}${stepr(s + "d", `${w} bottom`, z[1], z[1] <= 1 || z[0] > 3 * (z[1] - 1), z[1] >= 12)}`;
      return `<div class="four">${col(L.A, "a", `<b class="cStart">Blue</b>`)}${col(L.B, "b", `<b class="cStep">Orange</b>`)}</div>${vsay(`${fH(...L.A)} ${sgn(c)} ${fH(...L.B)}${L.same ? `, because ${L.A[0] * D / L.A[1]} ${sgn(c)} ${L.B[0] * D / L.B[1]}` : ""}`, "ask")}<div class="ovBtns">${tog("same", L.same, "Same-sized parts")}</div>${chalB(L, ch && ch.h, done)}`;
    }
    if(K === "dec"){
      const c = Math.sign(+L.A - +L.B), ch = L.ch, done = ch && ch.chk(L), col = (z, s, w) => { const p = z.split(".")[1].length; return `${stepr(s + "v", w, z, +z <= 0, +z >= 3.95)}${stepr(s + "p", "digits after the point", p, p <= 1, p >= 3)}`; }, P = Math.max(L.A.split(".")[1].length, L.B.split(".")[1].length), T = Math.pow(10, P);
      return `<div class="four">${col(L.A, "a", `<b class="cStart">Blue</b>`)}${col(L.B, "b", `<b class="cStep">Orange</b>`)}</div>${vsay(`${L.A} ${sgn(c)} ${L.B}${L.same ? `, because ${Math.round(+L.A * T)} ${sgn(c)} ${Math.round(+L.B * T)} ${thsN(T)}` : ""}`, "ask")}<div class="ovBtns">${tog("same", L.same, "Same-sized parts")}</div>${chalB(L, ch && ch.h, done)}`;
    }
    if(K === "btw"){ const X = (a, b) => nmH(R.lab(a, b)), n = L.k - 1; return `${stepr("bk", "Cut the gap into", L.k, L.k <= 2 || q.dec, L.k >= 10 || q.dec)}${vsay(`${n} ${q.dec ? n === 1 ? "decimal" : "decimals" : n === 1 ? "fraction" : "fractions"} between ${X(L.n, L.d)} and ${X(L.n + 1, L.d)}.`, "ask")}<div class="tryL">The first one is ${X(L.n * L.k + 1, L.d * L.k)}.</div><div class="ovBtns">${chip("bz", 1, "Zoom in on the first gap", "", L.z >= 4)}${chip("bo", 1, "Start again", "", !L.z)}</div>${L.z ? `<div class="tryL">Zoomed in ${L.z === 1 ? "once" : `${wN(L.z)} times`}. ${L.z >= 4 ? "It never runs out." : "Is there still room?"}</div>` : ""}`; }
    /* the pointer on the number line */
    const x = rat(L.v, 1), O_ = R.o, V = i => R.X[i].q.v, eq = O_.filter(i => Math.abs(V(i) - L.v) < 1e-9), lo = O_.filter(i => V(i) < L.v - 1e-9).pop(), hi = O_.find(i => V(i) > L.v + 1e-9), H = i => nmH(R.X[i]), c = L.ch, done = c && c.chk(L), wd = L.w[1] - L.w[0];
    const w = eq.length ? `Exactly at ${H(eq[0])}.` : lo == null ? `Less than ${H(hi)}.` : hi == null ? `More than ${H(lo)}.` : `Between ${H(lo)} and ${H(hi)}.`;
    return `<div class="bigN">${vs(L.v, 4)}<small>${pctT(x)}</small></div>${vsay(w, "ask")}${tiles([tile("Fraction", fH(x.n, x.d)), tile("From zero", vs(Math.abs(L.v), 4))])}<div class="ovBtns">${chip("mv", -1, "◂")}${chip("mv", 1, "▸")}${chip("zi", 1, "Zoom in", "", wd < .011)}${chip("zo", 1, "Zoom out", "", wd >= q.r[1] - q.r[0] - 1e-9)}</div>${chalB(L, c && c.h, done)}`;
  }
  /* a decimal for a tile: exact, recurring, or cut off with three dots */
  const decS2 = r => { const D = decOf(r); return D.rep ? D.s.length + D.rep.length <= 3 ? decT(r) : `${D.w}.${(D.s + D.rep.repeat(6)).slice(0, 4)}…` : D.s.length > 5 ? `${D.w}.${D.s.slice(0, 5)}…` : decT(r); };
  function chalOrd(L){
    const R = S.R, O_ = R.o, V = i => R.X[i].q.v, H = i => nmH(R.X[i]), C = []; for(let t = 1; t < O_.length; t++){ const a = O_[t - 1], b = O_[t]; if(V(b) - V(a) > .0025) C.push({ h:`Put the pointer between ${H(a)} and ${H(b)}.`, chk:L_ => L_.v > V(a) + 1e-9 && L_.v < V(b) - 1e-9 }); }
    [["1/2", .5], ["3/4", .75], ["2/5", .4], ["7%", .07], ["0.25", .25], ["1/8", .125], ["85%", .85], ["−1/4", -.25], ["−60%", -.6], ["1 1/5", 1.2], ["130%", 1.3]].forEach(([t, v]) => { if(v > S.q.r[0] && v < S.q.r[1]) C.push({ h:`Put the pointer at ${nmH(N_(t))}.`, chk:L_ => Math.abs(L_.v - v) < 1e-9 }); });
    for(let i = 0; i < 60; i++){ const c = pick(C); if(!c.chk(L) && !(L.ch && L.ch.h === c.h)) return c; } return null;
  }

  /* ---------------- hands on the board ---------------- */
  const winDp = L => { const wd = L.w[1] - L.w[0]; return wd > .5 ? 2 : wd > .05 ? 3 : 4; };
  function setV(L, v){ const p = Math.pow(10, winDp(L)), a = Math.ceil(L.w[0] * p - 1e-6), b = Math.floor(L.w[1] * p + 1e-6); L.v = r6(clamp(Math.round(v * p), a, b) / p); }
  const zooming = L => L.z1 && L.zt < 1;
  const cardAt = p => { const Z = G.hit4; return Z ? Z.H.slice().reverse().find(h => Math.abs(p[0] - h.x) < Math.max(h.w / 2 + 4, 20) && Math.abs(p[1] - h.y) < Math.max(h.h / 2 + 3, 18)) : null; };
  function handDown(p){
    if(!liveOn() || S.q.kind !== "ord" || S.go && curId() === "live") return false; const L = needLive(), Z = G.hit4; if(!Z) return false;
    if(curId() === "place"){
      const h = cardAt(p); if(h){ L.sel = h.i; S.drag = { i:h.i, off:[h.x - p[0], h.y - p[1]], from:p, x:h.x, y:h.y, was:L.P[h.i], moved:false }; if(L.P[h.i] == null) S.drag.fresh = true; REST.clear(); return true; }
      if(L.sel != null && Math.abs(p[1] - Z.F.y) < G.u * 2.2){ putAt(L.sel, Z.F.V(p[0])); draw(); } return false;
    }
    if(Math.abs(p[1] - Z.F.y) < G.u * 2.4 || Math.abs(p[0] - G.mk.x) < 14){ S.drag = { mk:true, dx:Math.abs(p[0] - G.mk.x) < G.u * 1.6 ? G.mk.x - p[0] : 0 }; setV(L, Z.F.V(p[0] + S.drag.dx)); return true; }
    return false;
  }
  function putAt(i, v){ const L = needLive(), r = S.q.r; L.P[i] = clamp(Math.round(v * 200) / 200, r[0], r[1]); L.chk = false; REST.clear(); }
  function handMove(p){
    const D = S.drag, Z = G.hit4; if(!D || !Z) return; const L = needLive();
    if(D.mk){ setV(L, Z.F.V(p[0] + D.dx)); return; }
    if(!D.moved && dist(p, D.from) < 6) return; D.moved = true; D.x = clamp(p[0] + D.off[0], Z.F.x0, Z.F.x1); D.y = clamp(p[1] + D.off[1], Z.D.top - 4, Z.F.y - Z.D.ch); putAt(D.i, Z.F.V(D.x));
  }
  function handUp(){ const D = S.drag; if(!D || D.mk || !D.moved) return; const L = needLive(), Z = G.hit4; L.off = [D.i, D.y - Z.D.y(D.i)]; goLive({ off:[D.i, 0] }, 220, () => { L.off = null; }); }
  function handOver(p){ if(!liveOn() || S.q.kind !== "ord" || !G.hit4) return ""; if(curId() === "place") return cardAt(p) ? "grab" : needLive().sel != null && Math.abs(p[1] - G.hit4.F.y) < G.u * 2.2 ? "pointer" : ""; return Math.abs(p[1] - G.hit4.F.y) < G.u * 2.4 || Math.abs(p[0] - G.mk.x) < 14 ? "grab" : ""; }

  function onAct(act, v){
    if(!liveOn()) return; const L = needLive(), q = S.q, K = q.kind, d = +v;
    if(act === "tr"){ const T = L.tr; T.r = clamp(T.r + d, 1, Math.min(q.a, q.b)); draw(); return; }
    if(K === "hcf"){ if(act === "la" || act === "lb"){ const k = act[1]; L[k] = clamp(L[k] + d, 2, 120); L.r = Math.min(L.r, L.a, L.b); } else if(act === "lr") L.r = clamp(L.r + d, 1, Math.min(L.a, L.b)); else if(act === "all") L.all = !L.all; else if(act === "hc") L.r = gcd(L.a, L.b); else if(act === "chal") L.ch = newChal(L, "hcf"); }
    else if(K === "cut" || K === "join" || K === "miss"){
      if(S.go) return; const go = (n, e, mk) => { L.mk = mk; L.n = n; L.d = e; L.t = 0; L.msg = ""; L.mv = (L.mv || 0) + 1; L.hist.push([n, e]); goLive({ t:1 }, 850); };
      if(act === "cutk"){ if(L.d * d > 72) L.msg = `That makes ${L.d * d} parts: too many to see. Join some first.`; else { go(L.n * d, L.d * d, ["cut", L.n, L.d, d]); return; } }
      else if(act === "joink"){ if(L.n % d || L.d % d) L.msg = L.d % d ? `${L.d} parts don’t go into groups of ${d}.` : `The ${L.n} shaded parts don’t go into groups of ${d}.`; else { go(L.n / d, L.d / d, ["join", L.n, L.d, d]); return; } }
      else if(act === "goal"){ const g = gcd(L.n, L.d), s = [L.n / g, L.d / g], o = [2, 3, 4, 5, 6, 8, 9, 10, 12].filter(k => s[1] * k <= 60 && k !== g && !(L.goal && L.goal[1] === s[1] * k)), hard = o.filter(k => k % g), k = pick(hard.length && Math.random() < .8 ? hard : o.length ? o : [1]); L.goal = [s[0] * k, s[1] * k]; L.mv = 0; L.msg = ""; L.hist = [[L.n, L.d]]; }
      else if(act === "fresh"){ let z; do { const e = rnd(3, 9), n = rnd(1, e - 1), g = rnd(1, 3); z = [n * g, e * g]; } while(z[0] === L.n && z[1] === L.d); L.n = z[0]; L.d = z[1]; L.hist = [z]; L.goal = null; L.msg = ""; L.mk = null; }
    }
    else if(K === "mix" || K === "unmix"){ if(act === "ln") L.n = clamp(L.n + d, 1, 6 * L.d); else if(act === "ld"){ L.d = clamp(L.d + d, 2, 12); L.n = Math.min(L.n, 6 * L.d); } else if(act === "chal") L.ch = newChal(L, "mix"); }
    else if(K === "cmp"){ const Z = act[0] === "a" ? L.A : L.B; if(/^[ab]n$/.test(act)) Z[0] = clamp(Z[0] + d, 0, 3 * Z[1]); else if(/^[ab]d$/.test(act)){ const e = clamp(Z[1] + d, 1, 12); if(Z[0] <= 3 * e) Z[1] = e; } else if(act === "same") L.same = !L.same; else if(act === "chal") L.ch = newChal(L, "cmp"); }
    else if(K === "dec"){ const k = act[0] === "a" ? "A" : "B", p = L[k].split(".")[1].length, T = Math.pow(10, p); if(/^[ab]v$/.test(act)) L[k] = (clamp(Math.round(+L[k] * T) + d, 0, 4 * T - 1) / T).toFixed(p); else if(/^[ab]p$/.test(act)){ const e = clamp(p + d, 1, 3); L[k] = d > 0 ? L[k] + (e > p ? "0" : "") : (Math.floor(+L[k] * Math.pow(10, e) + 1e-9) / Math.pow(10, e)).toFixed(e); } else if(act === "same") L.same = !L.same; else if(act === "chal") L.ch = newChal(L, "dec"); }
    else if(K === "btw"){ if(act === "bk") L.k = clamp(L.k + d, 2, 10); else if(act === "bz" && L.z < 4){ L.n = L.n * L.k; L.d = L.d * L.k; L.z++; L.t = 0; goLive({ t:1 }, 900); return; } else if(act === "bo"){ L.n = q.n; L.d = q.d; L.z = 0; L.t = 0; goLive({ t:1 }, 900); return; } }
    else {
      const r = q.r;
      if(act === "sel") L.sel = L.sel === d ? null : d; else if(act === "nud" && L.sel != null) putAt(L.sel, (L.P[L.sel] == null ? (r[0] + r[1]) / 2 : L.P[L.sel]) + d * (r[1] - r[0]) / 40); else if(act === "chk"){ L.chk = true; REST.clear(); }
      else if(act === "mv") setV(L, L.v + d / Math.pow(10, winDp(L))); else if(act === "chal") L.ch = chalOrd(L);
      else if(act === "zi" || act === "zo"){ if(S.go) return; const wd = L.w[1] - L.w[0], full = r[1] - r[0], nw = act === "zi" ? r6(wd / 10) : r6(Math.min(full, wd * 10)), s = nw / 10; let a = r6(Math.round((L.v - nw / 2) / s) * s); a = r6(clamp(a, r[0], r[1] - nw)); L.z0 = L.w; L.z1 = [a, r6(a + nw)]; L.w = L.z1; L.zt = 0; goLive({ zt:1 }, 1000); return; }
    }
    draw();
  }
  function dynText(){ return null; }
  return {
      reset(){ lastSvg = ""; REST.clear(); HOLD.clear(); },
      get $(){ return $; },
      get CC(){ return CC; },
      get CH(){ return CH; },
      get CK(){ return CK; },
      get CLOSE(){ return CLOSE; },
      get CODE(){ return CODE; },
      get COL(){ return COL; },
      get DEFQ(){ return DEFQ; },
      get DN(){ return DN; },
      get DOT(){ return DOT; },
      get EQ(){ return EQ; },
      get F1(){ return F1; },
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
      get MN(){ return MN; },
      get NB(){ return NB; },
      get NEG(){ return NEG; },
      get NUM(){ return NUM; },
      get N_(){ return N_; },
      get O(){ return O; },
      get ORD(){ return ORD; },
      get OVS(){ return OVS; },
      get P4(){ return P4; },
      get PCN(){ return PCN; },
      get PN(){ return PN; },
      get PT(){ return PT; },
      get PU(){ return PU; },
      get QW(){ return QW; },
      get RAD(){ return RAD; },
      get REST(){ return REST; },
      get REVEAL(){ return REVEAL; },
      get RN(){ return RN; },
      get ROPE(){ return ROPE; },
      get RV(){ return RV; },
      get S(){ return S; },
      get SENT(){ return SENT; },
      get SET0(){ return SET0; },
      get SQ(){ return SQ; },
      get ST(){ return ST; },
      get STEPS(){ return STEPS; },
      get STOP(){ return STOP; },
      get STORE(){ return STORE; },
      get TABS(){ return TABS; },
      get TAG(){ return TAG; },
      get TENS(){ return TENS; },
      get TW(){ return TW; },
      get VF(){ return VF; },
      get WL(){ return WL; },
      get Yes(){ return Yes; },
      get absR(){ return absR; },
      get addTem2(){ return addTem2; },
      get an(){ return an; },
      get asDec(){ return asDec; },
      get askD(){ return askD; },
      get atLev(){ return atLev; },
      get atRest(){ return atRest; },
      get atS(){ return atS; },
      get barF(){ return barF; },
      get barP(){ return barP; },
      get blend(){ return blend; },
      get boxAt(){ return boxAt; },
      get boxOf(){ return boxOf; },
      get buildSteps(){ return buildSteps; },
      get cand(){ return cand; },
      get cap(){ return cap; },
      get capS(){ return capS; },
      get cardAt(){ return cardAt; },
      get cardFig(){ return cardFig; },
      get cardGeo(){ return cardGeo; },
      get cardParts(){ return cardParts; },
      get cardS(){ return cardS; },
      get cardW(){ return cardW; },
      get cardWrap(){ return cardWrap; },
      get chalB(){ return chalB; },
      get chalOrd(){ return chalOrd; },
      get chip(){ return chip; },
      get chips(){ return chips; },
      get chipsOf(){ return chipsOf; },
      get clamp(){ return clamp; },
      get cmpQ(){ return cmpQ; },
      get cmpT(){ return cmpT; },
      get convQ(){ return convQ; },
      get curId(){ return curId; },
      get curveS(){ return curveS; },
      get dSeg(){ return dSeg; },
      get dashA(){ return dashA; },
      get decE(){ return decE; },
      get decOf(){ return decOf; },
      get decS(){ return decS; },
      get decS2(){ return decS2; },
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
      get exact(){ return exact; },
      get f1(){ return f1; },
      get fH(){ return fH; },
      get facs(){ return facs; },
      get firstLive(){ return firstLive; },
      get fr2(){ return fr2; },
      get fracS(){ return fracS; },
      get fracW(){ return fracW; },
      get frame(){ return frame; },
      get gBtn(){ return gBtn; },
      get gapT(){ return gapT; },
      get gcd(){ return gcd; },
      get grows(){ return grows; },
      get halfT(){ return halfT; },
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
      get isP(){ return isP; },
      get isS(){ return isS; },
      get lastK(){ return lastK; },
      get lastL(){ return lastL; },
      get lastStep(){ return lastStep; },
      get lastSvg(){ return lastSvg; },
      get layoutBoard(){ return layoutBoard; },
      get lcd(){ return lcd; },
      get lcm(){ return lcm; },
      get leftM(){ return leftM; },
      get lerp(){ return lerp; },
      get lerp2(){ return lerp2; },
      get levels(){ return levels; },
      get linS(){ return linS; },
      get lineW(){ return lineW; },
      get listAnd(){ return listAnd; },
      get liveAt(){ return liveAt; },
      get liveCard(){ return liveCard; },
      get liveD(){ return liveD; },
      get liveOn(){ return liveOn; },
      get lnS(){ return lnS; },
      get longD(){ return longD; },
      get lw(){ return lw; },
      get makeQ(){ return makeQ; },
      get met(){ return met; },
      get mixAdd(){ return mixAdd; },
      get mixC(){ return mixC; },
      get mixV(){ return mixV; },
      get mixW(){ return mixW; },
      get mkCmp(){ return mkCmp; },
      get mkHcf(){ return mkHcf; },
      get mkOrd(){ return mkOrd; },
      get mkSame(){ return mkSame; },
      get money(){ return money; },
      get mxH(){ return mxH; },
      get near4(){ return near4; },
      get needLive(){ return needLive; },
      get neg(){ return neg; },
      get newChal(){ return newChal; },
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
      get ops(){ return ops; },
      get optsL(){ return optsL; },
      get ordF(){ return ordF; },
      get outcomeOf(){ return outcomeOf; },
      get ovFor(){ return ovFor; },
      get pBtw(){ return pBtw; },
      get pCmp(){ return pCmp; },
      get pCut(){ return pCut; },
      get pDec(){ return pDec; },
      get pHcf(){ return pHcf; },
      get pJoin(){ return pJoin; },
      get pMiss(){ return pMiss; },
      get pMix(){ return pMix; },
      get pN(){ return pN; },
      get pOrd(){ return pOrd; },
      get pTem(){ return pTem; },
      get partN(){ return partN; },
      get partW(){ return partW; },
      get pcs(){ return pcs; },
      get pctT(){ return pctT; },
      get pg(){ return pg; },
      get pgS(){ return pgS; },
      get pick(){ return pick; },
      get pick10(){ return pick10; },
      get plS(){ return plS; },
      get placeCard(){ return placeCard; },
      get placed(){ return placed; },
      get plain(){ return plain; },
      get plotAt(){ return plotAt; },
      get prop(){ return prop; },
      get putAt(){ return putAt; },
      get qSig(){ return qSig; },
      get quickQ(){ return quickQ; },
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
      get rnd(){ return rnd; },
      get rodS(){ return rodS; },
      get roomK(){ return roomK; },
      get rows2(){ return rows2; },
      get runStep(){ return runStep; },
      get rv(){ return rv; },
      get sameCard(){ return sameCard; },
      get sameLive(){ return sameLive; },
      get save(){ return save; },
      get sayIt(){ return sayIt; },
      get sceneAt(){ return sceneAt; },
      get sceneRaw(){ return sceneRaw; },
      get seg(){ return seg; },
      get setChips(){ return setChips; },
      get setTab(){ return setTab; },
      get setV(){ return setV; },
      get sgT(){ return sgT; },
      get sgn(){ return sgn; },
      get shufBy(){ return shufBy; },
      get shuffle(){ return shuffle; },
      get sideH(){ return sideH; },
      get signed(){ return signed; },
      get smallOf(){ return smallOf; },
      get stepr(){ return stepr; },
      get stepsBtw(){ return stepsBtw; },
      get stepsCmp(){ return stepsCmp; },
      get stepsCut(){ return stepsCut; },
      get stepsDec(){ return stepsDec; },
      get stepsFor(){ return stepsFor; },
      get stepsHcf(){ return stepsHcf; },
      get stepsJoin(){ return stepsJoin; },
      get stepsMiss(){ return stepsMiss; },
      get stepsMix(){ return stepsMix; },
      get stepsOrd(){ return stepsOrd; },
      get stepsUnmix(){ return stepsUnmix; },
      get stopLive(){ return stopLive; },
      get sumS(){ return sumS; },
      get tabX(){ return tabX; },
      get temQ(){ return temQ; },
      get thsN(){ return thsN; },
      get ticksOf(){ return ticksOf; },
      get tile(){ return tile; },
      get tiles(){ return tiles; },
      get tipOf(){ return tipOf; },
      get tog(){ return tog; },
      get told(){ return told; },
      get topHs(){ return topHs; },
      get topRes(){ return topRes; },
      get topSig(){ return topSig; },
      get tryCard(){ return tryCard; },
      get tryOf(){ return tryOf; },
      get tsp(){ return tsp; },
      get txS(){ return txS; },
      get txW(){ return txW; },
      get under(){ return under; },
      get uni(){ return uni; },
      get unit2(){ return unit2; },
      get val2(){ return val2; },
      get verdict(){ return verdict; },
      get votedR(){ return votedR; },
      get vs(){ return vs; },
      get vsay(){ return vsay; },
      get wN(){ return wN; },
      get wake(){ return wake; },
      get wayOf(){ return wayOf; },
      get wholeS(){ return wholeS; },
      get wholes(){ return wholes; },
      get winDp(){ return winDp; },
      get zooming(){ return zooming; }
  };
})(HOOK);
ENG.eo = (function(HOOK){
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
     EXACT OR ABOUT? An answer needs to be as close as the job needs. Settings
     ===================================================================== */
  const STORE = "mmt.zoomRound.exact.v1";
  const TABS = [3];
  const TAG = { 3:"Exact or about?" };
  const SET0 = { tab:3, lev:"mix", what:true, tem:false };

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


  /* =====================================================================
     NUMBERS WITH A PLACE: N counts pieces of 10^s, so 5.87 is N 587, s −2. Everything is whole-number arithmetic
     ===================================================================== */
  const P10 = k => Math.pow(10, k), val = (N, s) => s >= 0 ? N * P10(s) : N / P10(-s), rnd2 = (N, s, p) => p <= s ? N : Math.round(N / P10(p - s)) * P10(p - s);
  /* written to place p (its zeros stay: 5.90), the thousands in groups */
  function fx(N, s, p){ p = Math.min(p == null ? s : p, 0); const d = -p, neg = N < 0, t = val(Math.abs(N), s).toFixed(d), [a, b] = t.split("."); return (neg ? MINUS : "") + (a.length > 4 ? a.replace(/\B(?=(\d{3})+(?!\d))/g, "\u00a0") : a) + (b ? "." + b : ""); }
  /* a word such as people is said in the story, and then left out */
  const WU = /^(people|students|votes)$/, un = (C, t) => C.u === "$" ? "$" + t : C.u && !WU.test(C.u) ? t + "\u00a0" + C.u : t, UW = (C, h) => WU.test(C.u) ? `<span class="nw">${h}\u00a0${C.u}</span>` : h, W1 = h => `<span class="nw">${h}</span>`, TT = (C, N, p) => un(C, fx(N, C.s, C.u === "$" && p === -1 ? -2 : p)), NN = (C, N, p) => W1(TT(C, N, p));   // money has cents or it doesn’t: never $48.0
  const place = (C, p) => C.u === "$" ? p === 0 ? "the nearest dollar" : p === -1 ? "the nearest 10 cents" : p === -2 ? "the nearest cent" : p === -3 ? "the nearest tenth of a cent" : `the nearest $${fx(1, p, 0)}` : p >= 1 ? `the nearest ${fx(1, p, 0)}` : p === 0 ? "the nearest whole number" : `${-p} decimal place${p === -1 ? "" : "s"}`;
  const nice = r => r.d === 1 ? vs(r.n) : decT(r);

  /* ---------------- how close? One number and a job. p: the place that does the job, tol: how far out it may be (in pieces of 10^s) ---------------- */
  const J_ = {
    crowd:{ t:"The crowd", u:"people", s:0, p:3, tol:1000, P:[2, 3, 4], lo:21000, hi:69000, st:1, q:n => `${n} came to a game. A headline has to be within 1000 people. What will you write?`, need:["About: a headline gives the size of the crowd", "Exact: rounding is always a mistake", "It doesn’t matter: any number will do"], bad:["Rounding is fine when close is enough.", "It has to be within 1000 people."], far:"The headline has to be within 1000 people.", say:"a few hundred people more or less won’t change the picture", other:["The team is paid $2 for every ticket. What does that job need?", 1, "Exact", "every ticket is $2."] },
    drive:{ t:"The drive", u:"km", s:-1, p:1, tol:50, P:[0, 1, 2], lo:1230, hi:4860, st:1, q:n => `A drive is ${n} long. You are telling a friend how far it is, to within 5 km. What will you say?`, need:["About: your friend wants an idea of how far it is", "Exact: 0.1 km could matter", "It doesn’t matter: any distance will do"], bad:["On a long drive, 0.1 km is a few seconds.", "Your friend wants it to within 5 km."], far:"Your friend wants it to within 5 km.", say:"your friend can picture that", other:["The odometer is checked against the map, to 0.1 km. What does that job need?", 1, "As exact as it can be", "0.1 km is what is being checked."] },
    form:{ t:"Height on a form", u:"cm", s:-1, p:0, tol:10, P:[-1, 0, 1], lo:1410, hi:1790, st:1, q:n => `Ava is ${n} tall. A form asks for her height to within 1 cm. What will she write?`, need:["About: to the nearest centimetre is close enough", "Exact: she must write every decimal place", "It doesn’t matter: any number will do"], bad:["The form only asks for it to within 1 cm.", "It has to be within 1 cm."], far:"The form asks for it to within 1 cm.", say:"her height changes a little during the day anyway", other:["A doctor checks how much Ava grows each month. What does that job need?", 1, "Millimetres", "in one month she may only grow a few millimetres."] },
    shelf:{ t:"The shelf", u:"cm", s:-2, p:-1, tol:10, P:[-2, -1, 0], lo:6120, hi:9480, st:1, q:n => `A shelf should be ${n} long. It fits if it is within 0.1 cm. What will you cut?`, need:["About: to the millimetre is close enough", "Exact: a saw can cut to any length", "It doesn’t matter: shelves fit anywhere"], bad:["No saw is that good, and the shelf doesn’t need it.", "It has to be within 0.1 cm."], far:"It has to be within 0.1 cm.", say:"0.1 cm is one millimetre, and a ruler shows millimetres", other:["You are guessing whether the shelf will go in the car. What does that job need?", 0, "About", "to the nearest 10 cm will tell you."] },
    cake:{ t:"The cake", u:"g", s:-1, p:1, tol:50, P:[0, 1, 2], lo:1230, hi:3860, st:1, q:n => `A recipe for one cake is changed to feed more people, and it says ${n} of butter. The cake works if it is within 5 g. How much will you use?`, need:["About: the cake works if it is close", "Exact: the 0.1 g will change the taste", "It doesn’t matter: any amount will do"], bad:["The cake works if the butter is within 5 g.", "It has to be within 5 g."], far:"It has to be within 5 g.", say:"kitchen scales are easy to read to 10 g", other:["A tiny amount of gold is weighed to be sold. What does that job need?", 1, "As exact as it can be", "a tenth of a gram of gold is worth a lot."] },
    pool:{ t:"The pool", u:"°C", s:-2, p:0, tol:50, P:[-1, 0, 1], lo:2210, hi:2890, st:1, q:n => `The water in a pool is ${n}. A sign says how warm it is, to within half a degree. What will it say?`, need:["About: swimmers want to know if it is warm", "Exact: swimmers can feel 0.01 °C", "It doesn’t matter: any temperature will do"], bad:["Nobody can feel 0.01 °C.", "The sign has to be within half a degree."], far:"The sign has to be within half a degree.", say:"swimmers can’t feel the difference", other:["The pool heater turns on when the water falls by 0.2 °C. What does that job need?", 1, "Decimal places", "a change of 0.2 °C has to show."] },
    petrol:{ t:"Petrol", u:"$", s:-4, p:-2, tol:50, P:[-3, -2, -1], lo:423100, hi:918900, st:1, q:n => `The petrol comes to ${n}. You pay by card. What will the screen say?`, need:["To the cent: there is nothing smaller to pay with", "Exact: all four decimal places", "To the dollar: cents don’t matter"], bad:["You can’t pay part of a cent.", "Then the shop, or you, would lose money every time."], far:"You pay to the cent.", say:"a cent is the smallest amount you can pay", other:["You want to know if $100 is enough for the petrol. What does that job need?", 0, "About", "to the nearest $10 will tell you."] }
  };
  /* one number that has to be exact. p: the place that is tried. up / dn: what goes wrong when it is rounded up or down */
  const X_ = {
    beds:{ t:"Beds for a camp", u:"students", s:0, p:1, lo:21, hi:89, q:n => `${n} are going to a camp. The camp asks how many beds to get ready.`, need:["Exact: every student needs a bed", "About: a few more or less won’t matter", "About: big groups are always rounded"], bad:["A student would have no bed, or a bed would be paid for and empty.", "It depends on the job, not on the size of the group."], dn:d => `${d} student${d === 1 ? " has" : "s have"} no bed`, up:d => `${d} bed${d === 1 ? " is" : "s are"} paid for, and empty`, say:"one student out is one too many", look:"people", other:["A friend asks how big the camp is. What does that job need?", 0, "About", "close is enough to picture it."] },
    roll:{ t:"After an excursion", u:"students", s:0, p:1, lo:21, hi:58, q:n => `${n} went on an excursion. The teacher counts them back onto the bus.`, need:["Exact: every student has to be there", "About: most of them is close enough", "About: counting takes too long"], bad:["Then someone could be left behind.", "It takes a minute, and it has to be right."], dn:d => `${d} student${d === 1 ? "" : "s"} could be missing, and nobody would know`, up:d => `the teacher would look for ${d} student${d === 1 ? "" : "s"} who never came`, say:"one student missing matters", look:"people", other:["The teacher tells a friend how big the group was. What does that job need?", 0, "About", "nobody is left behind if it is a few out."] },
    house:{ t:"A house number", u:"", s:0, p:1, lo:111, hi:189, q:n => `A parcel is for house number ${n}.`, need:["Exact: it is the name of one house", "About: the nearest 10 is close enough", "About: big numbers can be rounded"], bad:["That is somebody else’s house.", "This number doesn’t count anything. It says which house."], dn:() => "the parcel goes to a different house", up:() => "the parcel goes to a different house", say:"it isn’t an amount. It says which one", look:"street", alt:[["It gets there, but it is late", "Nobody there is waiting for it."], ["Nothing: it is only a few houses away", "It is still the wrong house."]], other:["Someone asks how long the street is. What does that job need?", 0, "About", "about how many houses there are will do."] },
    change:{ t:"Change", u:"$", s:-2, p:0, lo:215, hi:1885, q:(n, N) => `You pay $20 for something that costs ${W1("$" + fx(2000 - N, -2))}. The change is ${n}.`, need:["Exact: it is your money", "About: to the nearest dollar is close enough", "About: cents can always be left off"], bad:["Then you lose money, or the shop does.", "They add up. A cent is still money."], dn:d => `you lose ${d} cents`, up:d => `the shop loses ${d} cents`, say:"money that is owed is exact", other:["You check in your head that the change looks right. What does that job need?", 0, "About", "$20 take away a whole number of dollars is quick to do."] }
  };
  /* two numbers that are close. p: the place where they look the same. big: the bigger one wins */
  const D_ = {
    jump:{ t:"Long jump", u:"m", s:-2, p:-1, lo:480, hi:690, q:(a, b) => `Two long jumps: Zoe ${a}, Kim ${b}. Who jumped further?`, n:["Zoe", "Kim"], big:1, tell:"who won", look:"It looks like a tie", same:"Nothing changes: you can still see who won", swap:"The other jumper wins" },
    race:{ t:"100 m race", u:"s", s:-2, p:-1, lo:1140, hi:1490, q:(a, b) => `Two times for 100 m: Lee ${a}, Sam ${b}. Who was faster?`, n:["Lee", "Sam"], big:0, tell:"who won", look:"It looks like a tie", same:"Nothing changes: you can still see who won", swap:"The other runner wins" },
    race3:{ t:"Cycling sprint", u:"s", s:-3, p:-1, lo:10120, hi:11880, q:(a, b) => `Two times for a cycling sprint: Lee ${a}, Sam ${b}. Who was faster?`, n:["Lee", "Sam"], big:0, tell:"who won", look:"It looks like a tie", same:"Nothing changes: you can still see who won", swap:"The other rider wins" },
    truck:{ t:"Under the bridge", u:"m", s:-2, p:-1, lo:320, hi:470, q:(a, b) => `A truck is ${a} high. A bridge is ${b} high. Does the truck fit?`, n:["Truck", "Bridge"], big:1, tell:"if it fits", look:"They look the same height, so you can’t tell", same:"Nothing changes: you can still see if it fits", swap:"The other one looks higher" },
    votes:{ t:"Votes", u:"votes", s:0, p:2, lo:1120, hi:4880, q:(a, b) => `Two people want to be captain of a big club: Ana gets ${a}, Ben gets ${b}. Who wins?`, n:["Ana", "Ben"], big:1, tell:"who won", look:"It looks like a tie", same:"Nothing changes: you can still see who won", swap:"The other person wins", other:["Someone writes about how many people voted. What does that job need?", 0, "About", "close is enough to show how big the club is."] }
  };
  /* groups: T shared into groups of g. way: up (how many are needed), dn (how many are full), nr (about how much each) */
  const G_ = {
    cars:{ w:"up", t:"Cars", v:["takes", "take"], T:"people", g:"people", o:"car", os:"cars", look:"dot", G:[4, 5], lo:3, hi:8, q:(T, g) => `${T} people are going by car. Each car takes ${g}. How many cars do they need?`, r:(n, o) => `${n} still need${o ? "s" : ""} a car` },
    boats:{ w:"up", t:"Boats", v:["takes", "take"], T:"students", g:"students", o:"boat", os:"boats", look:"dot", G:[4, 5, 8], lo:3, hi:7, q:(T, g) => `${T} students want to row. Each boat takes ${g}. How many boats do they need?`, r:(n, o) => `${n} still need${o ? "s" : ""} a boat` },
    tables:{ w:"up", t:"Tables", v:["seats", "seat"], T:"guests", g:"guests", o:"table", os:"tables", look:"dot", G:[5, 8, 10], lo:3, hi:7, q:(T, g) => `${T} guests are coming to dinner. Each table seats ${g}. How many tables are needed?`, r:(n, o) => `${n} still need${o ? "s" : ""} a seat` },
    boxes:{ w:"dn", t:"Boxes to sell", ask:"How many full boxes can she sell?", T:"muffins", g:"muffins", o:"full box", os:"full boxes", b:"box", look:"dot", G:[4, 5, 8, 10], lo:3, hi:8, q:(T, g) => `A baker has ${T} muffins. She sells them in full boxes of ${g}. How many boxes can she sell?`, r:(n, o) => `${n} ${o ? "is" : "are"} left, not enough for a box` },
    teams:{ w:"dn", t:"Teams", ask:"How many full teams can they make?", T:"players", g:"players", o:"full team", os:"full teams", b:"team", look:"dot", G:[4, 5, 8], lo:3, hi:7, q:(T, g) => `${T} players make teams of ${g}. How many full teams can they make?`, r:(n, o) => `${n} ${o ? "is" : "are"} left, not enough for a team` },
    tickets:{ w:"dn", t:"Tickets", ask:"How many tickets can you buy?", u:"$", o:"ticket", os:"tickets", b:"ticket", look:"rod", G:[8, 4, 5], lo:3, hi:7, q:(T, g) => `You have $${T}. A ticket costs $${g}. How many tickets can you buy?`, r:n => `$${n} is left, not enough for a ticket` },
    ribbon:{ w:"dn", t:"Ribbon bows", ask:"How many bows can you make?", u:"m", o:"bow", os:"bows", b:"bow", look:"rod", dec:1, G:[.4, .5, .8], lo:3, hi:8, q:(T, g) => `A ribbon is ${T}\u00a0m long. Each bow takes ${g}\u00a0m. How many bows can you make?`, r:n => `${n}\u00a0m is left, not enough for a bow` },
    paint:{ w:"up", t:"Tins of paint", v:["covers", "cover"], u:"m²", o:"tin", os:"tins", look:"rod", dec:1, G:[2.5, 1.6, 2], k:1, lo:3, hi:7, q:(T, g) => `A wall is ${T}\u00a0m². A small tin of paint covers ${g}\u00a0m². How many tins do you need?`, r:n => `${n}\u00a0m² still has no paint` },
    walk:{ w:"nr", t:"A long walk", u:"km", o:"km a day", os:"km a day", look:"line", G:[4, 5, 8], lo:3, hi:9, q:(T, g) => `A walk of ${T}\u00a0km takes ${g} days. About how many km is that each day, to the nearest km?` },
    share:{ w:"nr", t:"Sharing the cost", u:"$", o:"dollars each", os:"dollars each", look:"line", G:[4, 5, 8], lo:3, hi:9, q:(T, g) => `Lunch costs $${T} for ${g} friends. About how much is that each, to the nearest dollar?` }
  };
  /* rounding too early: a fraction, dp decimal places, and how many times it is used */
  const C_ = { laps:{ t:"Laps", u:"km", q:(f, n) => `One lap is ${f}\u00a0km. You run ${n} laps. How far is that?`, one:"One lap", all:"laps" }, jugs:{ t:"Cups of milk", u:"L", q:(f, n) => `A cup holds ${f}\u00a0L of milk. You fill ${n} cups. How much milk is that?`, one:"One cup", all:"cups" }, nails:{ t:"Fence posts", u:"m", q:(f, n) => `The gap between posts is ${f}\u00a0m. A fence has ${n} gaps. How long is it?`, one:"One gap", all:"gaps" } };
  const pickN = (lo, hi, ok) => { for(let i = 0; i < 5000; i++){ const n = rnd(lo, hi); if(!ok || ok(n)) return n; } return lo; };
  const five = (N, s, p) => N % P10(p - s) === P10(p - s) / 2;   // exactly halfway: left for tabs 1 and 2

  function mkUse(id){ const C = J_[id], w = P10(C.p - C.s), W = w * 10; return { kind:"use", c:id, N:pickN(C.lo, C.hi, n => n % 10 && Math.abs(rnd2(n, C.s, C.p) - n) > w * .08 && Math.abs(rnd2(n, C.s, C.p) - n) < w * .46 && Math.abs(rnd2(n, C.s, C.p) - n) <= C.tol && Math.abs(rnd2(n, C.s, C.p + 1) - n) > Math.max(C.tol * 1.4, W * .12) && n % W > W * .12 && n % W < W * .88 && !five(n, C.s, C.p + 1)) }; }
  function mkOne(id){ const C = X_[id], w = P10(C.p - C.s); return { kind:"one", c:id, N:pickN(C.lo, C.hi, n => { const m = n % w; return m && m !== w / 2 && (id !== "change" || m >= 15 && m <= 85 && m % 5 === 0 && n % 100 !== 50); }) }; }
  function mkPair(id){ const C = D_[id], w = P10(C.p - C.s); for(;;){ const a = rnd(C.lo, C.hi), b = rnd(C.lo, C.hi); if(rnd2(a, C.s, C.p) !== rnd2(b, C.s, C.p) || five(a, C.s, C.p) || five(b, C.s, C.p) || a % 10 === 0 || b % 10 === 0) continue; const d = Math.abs(a - b); if(d < w * .36 || d > w * .84) continue; if(P10(C.p - C.s) > 10 && rnd2(a, C.s, C.p - 1) === rnd2(b, C.s, C.p - 1)) continue; if(id === "truck" && a === b) continue; return { kind:"pair", c:id, A:a, B:b }; } }
  /* hard: the closer whole number is the wrong one for this story */
  function mkWay(id, hard){
    const C = G_[id]; for(let i = 0; i < 4000; i++){ const g = pick(C.G), n = rnd(C.lo, C.hi), k = C.dec ? 10 : 1, gi = Math.round(g * k), r = rnd(1, gi - 1), T = n * gi + r, f = r / gi; if(f === .5) continue; if(C.w === "nr"){ if(f < .15 || f > .85) continue; } else if(hard ? (C.w === "up") !== f < .5 : (C.w === "up") === f < .5) continue; if(!C.dec && T > 64) continue; if(C.dec && T % 10 === 0) continue; return { kind:"way", c:id, T, g:gi }; }
    return { kind:"way", c:"cars", T:36, g:5 };
  }
  function mkChain(dp, F){ const [n, d] = pick(F), k = pick([1, 2, 3, 4].filter(z => z * d >= 9 && z * d <= 30).concat([Math.ceil(9 / d)])); return { kind:"chain", c:pick(Object.keys(C_)), n, d, m:k * d, dp }; }

  const LMIX = ["sweet", "sweet", "mild", "mild", "med", "med", "spicy"];
  const FIRST = { sweet:{ kind:"use", c:"crowd", N:47312 }, mild:{ kind:"way", c:"cars", T:36, g:5 }, med:{ kind:"pair", c:"jump", A:587, B:591 }, spicy:{ kind:"chain", c:"laps", n:2, d:3, m:12, dp:1 } };
  let lastC = "";
  function mk1(l){
    if(l === "sweet") return pick([() => mkUse(pick(["crowd", "drive", "form"])), () => mkOne(pick(["beds", "roll", "house"])), () => mkWay(pick(["cars", "boats", "boxes", "teams"]), false)])();
    if(l === "mild") return pick([() => mkUse(pick(["shelf", "cake", "pool"])), () => mkOne("change"), () => mkWay(pick(["cars", "boats", "tables"]), true), () => mkWay(pick(["boxes", "teams", "tickets"]), true)])();
    if(l === "med") return pick([() => mkPair(pick(["jump", "race", "truck", "votes"])), () => mkPair(pick(["jump", "race", "truck", "votes"])), () => mkUse("petrol"), () => mkWay(pick(["walk", "share"])), () => mkWay(pick(["ribbon", "paint"]), true), () => mkChain(1, [[1, 3], [2, 3]])])();
    return pick([() => mkChain(1, [[1, 3], [2, 3], [1, 6], [5, 6], [4, 9], [5, 9], [2, 9]]), () => mkChain(2, [[1, 3], [2, 3], [1, 6], [5, 6], [4, 9], [7, 9], [3, 7], [5, 7]]), () => mkPair("race3"), () => mkWay(pick(["ribbon", "paint"]), true)])();
  }
  function atLev(t, l, i){ if(!["sweet", "mild", "med", "spicy"].includes(l)) l = "sweet"; return Object.assign({ tab:3, l }, i === 0 ? JSON.parse(JSON.stringify(FIRST[l])) : mk1(l)); }
  let lastL = "";
  function makeQ(t, set){ let l = set.lev; if(l === "mix"){ do l = pick(LMIX); while(l === lastL && Math.random() < .8); } lastL = l; let q; for(let i = 0; i < 9; i++){ q = atLev(3, l); if(q.kind + q.c !== lastC) break; } lastC = q.kind + q.c; return q; }
  const DEFQ = { 3:() => atLev(3, S.set.lev === "mix" ? "sweet" : S.set.lev, 0) };
  const qSig = q => q.kind + JSON.stringify([q.c, q.N, q.A, q.B, q.T, q.g, q.n, q.d, q.m, q.dp, q.s, q.p, q.w]);
  const okQ = () => ({ ok:true, msg:"" });
  const outcomeOf = () => ["MA4-FRC-C-01", "Represents and operates with fractions, decimals and percentages to solve problems", false];

  /* ---------------- what follows from the question ---------------- */
  function derive(q){
    const R = {}, K = q.kind;
    if(K === "use" || K === "one"){ const C = K === "use" ? J_[q.c] : X_[q.c]; Object.assign(R, { C, s:C.s, p:C.p, w:P10(C.p - C.s) }); R.W = K === "use" ? R.w * 10 : R.w; R.L = Math.floor(q.N / R.W) * R.W; R.r = rnd2(q.N, C.s, C.p); R.d = Math.abs(R.r - q.N); R.rc = rnd2(q.N, C.s, C.p + 1); R.dc = Math.abs(R.rc - q.N); }
    else if(K === "pair"){ const C = q.own ? { s:q.s, p:q.p, u:"", n:["First", "Second"], big:1, tell:"which is bigger", look:"They look the same", same:"Nothing changes: you can still see which is bigger", swap:"The other one looks bigger", t:"Two numbers", q:(a, b) => `Two numbers: ${a} and ${b}. Which is bigger?` } : D_[q.c]; Object.assign(R, { C, s:C.s, p:C.p, w:P10(C.p - C.s) }); R.m = rnd2(q.A, C.s, C.p); R.P = [C.p - 2 < C.s ? C.p + 1 : C.p - 2, C.p - 1, C.p].sort((a, b) => a - b); R.best = Math.max(...R.P.filter(p => rnd2(q.A, C.s, p) !== rnd2(q.B, C.s, p))); R.win = (q.A > q.B) === !!C.big ? 0 : 1; R.D = Math.abs(q.A - q.B); }
    else if(K === "way"){ const C = q.own ? G_[q.w === "up" ? "cars" : "boxes"] : G_[q.c]; Object.assign(R, { C, k:C.dec ? 10 : 1 }, waySt(q.T, q.g)); R.ans = C.w === "up" ? (R.rem ? R.n + 1 : R.n) : C.w === "dn" ? R.n : R.nr; }
    else { const C = C_[q.c]; R.C = C; Object.assign(R, chSt(q.n, q.d, q.m, q.dp)); }
    return R;
  }
  /* T shared into groups of g */
  function waySt(T, g){ const n = Math.floor(T / g), rem = T - n * g, Q = rat(T, g); return { n, rem, Q, nr:Math.round(T / g), f:rat(rem, g) }; }
  function chSt(n, d, m, dp){ const F = rat(n, d), p = P10(dp), rr = rat(Math.round(n * p / d), p), g1 = rat(rr.n * d - n * rr.d, rr.d * d); return { F, rr, g1, tot:rat(n * m, d), tr:rat(rr.n * m, rr.d), gap:rat(g1.n * m, g1.d), m, dp }; }
  /* a value as a decimal: exact when it stops within 4 places, else about */
  const exD = r => { const D = decOf(r); return !D.rep && D.s.length <= 4; }, dT = (r, dp) => exD(r) ? vs(r.v, 4) : vs(r.v, dp || 2), eqD = r => (exD(r) ? "= " : "≈ ") + dT(r), absQ = r => ({ n:Math.abs(r.n), d:r.d, v:Math.abs(r.v) });
  const small = r => { const a = absQ(r); if(exD(a)) return vs(a.v, 4); const k = Math.max(2, 1 - Math.floor(Math.log10(a.v))); return `about ${vs(a.v, k)}`; };

  /* =====================================================================
     THE STEPS
     ===================================================================== */
  const REVEAL = ["close", "sign", "bad", "way", "gap"];
  function stepsFor(add0, q, R, set){ ({ use:stUse, one:stOne, pair:stPair, way:stWay, chain:stChain })[q.kind](mixAdd(add0, q), q, R, set); }
  const nwj = (...a) => W1(a.join(" ")), live = (add, tip) => add("live", "Explore", tip, liveD());
  /* the same number, another job */
  function stOther(add, O_, set){ if(!set.what || !O_) return; const [q1, ex, right, why] = O_; add("why", "The same number, another job", "Does the job need the same thing?", { ask:askD(q1, [[right, Yes(why)], [ex ? "About, the same as before" : "Exact, the same as before", "The number is the same, but the job has changed."], ["It depends on how big the number is", "It is the same number. What changed is the job."]]) }); }

  function stUse(add, q, R, set){
    const C = R.C, X = NN(C, q.N), r = NN(C, R.r, C.p), rc = NN(C, R.rc, C.p + 1), money4 = C.u === "$", out = (d, p) => W1(TT(C, d));
    add("need", "What does the job need?", "Think about who uses the number, and what for.", { ask:askD("What does this job need?", [[C.need[0], Yes(`${C.say}.`)], [C.need[1], C.bad[0]], [C.need[2], C.bad[1]]]), w:[SENT(C.far)] });
    if(set.tem) add("tem", "A tempting mistake", "Round it as much as you can. Short numbers are easy to say.", { say:`${rc}? That is out by ${out(R.dc)}. ${C.far}` });
    const F_ = C.P[0], rf = rnd2(q.N, C.s, F_);
    add("close", "How close is close enough?", "The shaded part shows what is close enough.", { ask:askD("What is the most you can round it, and still do the job?", [[cap(place(C, C.p)), Yes(`that is ${r}, out by ${out(R.d)}.`)], [cap(place(C, C.p + 1)), `That is ${rc}, out by ${out(R.dc)}. ${C.far}`], [F_ === C.s ? "Don’t round it" : cap(place(C, F_)), `That is close enough, but you can round it more.`]], { ms:1500 }), w:[LINE(`${X} ≈ ${r}`, { gate:"close" })] });
    const z = C.p > 0 ? R.r / P10(C.p - C.s) : null, w3 = z != null ? [nwj(X, "≈", W1(un(C, vs(z)))), `The zeros hold the digits in their places. ${W1(un(C, vs(z)))} is much too small.`] : [nwj(X, "≈", W1(un(C, fx(R.r / P10(Math.max(0, C.p - C.s)), 0) + (C.p === 0 ? "0" : "")))), `That is ${C.p === 0 ? 10 : P10(-C.p)} times as much. Keep the decimal point in its place.`];
    add("sign", "How do you write it?", "One of these signs says “about”.", { ask:askD("Which one is true?", [[nwj(X, "≈", r), Yes("≈ says “is about equal to”.")], [nwj(X, "=", r), `They aren’t equal. They are ${out(R.d)} apart.`], w3]), w:[SENT("≈ means “is approximately equal to”.")] });
    stOther(add, C.other, set); live(add, "Drag the number, and choose how much to round it.");
  }

  function stOne(add, q, R, set){
    const C = R.C, X = NN(C, q.N), Xs = X, r = NN(C, R.r, C.p), down = R.r < q.N, D = C.u === "$" ? R.d : R.d;
    add("need", "What does the job need?", "Think about who uses the number, and what for.", { ask:askD("What does this job need?", [[C.need[0], Yes(`${C.say}.`)], [C.need[1], C.bad[0]], [C.need[2], C.bad[1]]]) });
    const good = cap(down ? C.dn(D) : C.up(D)), dir = `${Xs} rounds ${down ? "down" : "up"} to ${r}.`;
    const L = C.alt ? C.alt.map(z => [z[0], `${dir} ${z[1]}`]) : [[cap(down ? C.up(D) : C.dn(D)), dir + (C.u === "$" ? ` ${down ? "You get less than you should." : "You get more than you should."}` : ` That is ${D} too ${down ? "few" : "many"}.`)], ["Nothing: it is close enough", `${dir} That is out by ${C.u === "$" ? `${D} cents` : D}, and this job needs the exact number.`]];
    add("bad", "Try rounding it", `Round it to ${place(C, C.p)}.`, { ask:askD(`Round ${Xs} to ${place(C, C.p)}. What goes wrong?`, [[good, Yes(dir.replace(/\.$/, "") + ".")]].concat(L), { ms:1600 }), w:[LINE(`${Xs} ≈ ${r}`, { gate:"bad" })] });
    add("res", "Exact", C.u === "" ? "This number is a name, not an amount." : "Close isn’t enough here.", { say:C.u === "" ? `Number ${Xs} is one house. No other number will do.` : `Out by ${C.u === "$" ? `${D} cents` : D} is too far, so keep <b>${X}</b>.`, w:[SENT(C.u === "" ? "Some numbers are names. You can’t round a name." : "Things you count, and money that is owed, can be exact.")] });
    stOther(add, C.other, set); live(add, "Drag the number. When does rounding do no harm?");
  }

  function stPair(add, q, R, set){
    const C = R.C, A = NN(C, q.A), B = NN(C, q.B), m = NN(C, R.m, C.p), D = NN(C, R.D), [n0, n1] = C.n, pl = place(C, C.p), pB = p => p <= C.s ? "Don’t round them" : cap(place(C, p)), two = p => `${NN(C, rnd2(q.A, C.s, p), p)} and ${NN(C, rnd2(q.B, C.s, p), p)}`;
    const T3 = q.c === "truck" ? ["Yes, it fits", "No, it is too high"] : C.n.map((x, i) => q.own ? `The ${x.toLowerCase()}` : x), wi = q.c === "truck" ? (q.A < q.B ? 0 : 1) : R.win, hi = q.A > q.B ? [A, B] : [B, A];
    const rs = `${hi[0]} is ${D} more than ${hi[1]}`;
    add("see", "What do the numbers say?", "Look at the numbers as they are.", { ask:askD(q.c === "truck" ? "Does the truck fit?" : q.c === "votes" ? "Who wins?" : q.c === "jump" ? "Who jumped further?" : q.own ? "Which is bigger?" : "Who was faster?", [[T3[wi], Yes(`${rs}${C.big ? "" : ", and less time is faster"}.`)], [T3[1 - wi], cap(rs) + (C.big ? "." : ". Less time is faster.")], ["You can’t tell", `You can: ${rs}.`]]), w:[LINE(q.A > q.B ? `${A} &gt; ${B}` : `${A} &lt; ${B}`)] });
    add("bad", "Round them both", `Both to ${pl}.`, { ask:askD(`Round both to ${pl}. What happens?`, [[C.look, Yes(`both are ${m}.`)], [C.same, `Round them: ${two(C.p)}.`], [C.swap, `Neither is more than the other now: ${two(C.p)}.`]], { ms:1600 }), w:[LINE(`${A} ≈ ${m}`, { gate:"bad" }), LINE(`${B} ≈ ${m}`, { gate:"bad" })] });
    if(set.tem) add("tem", "A tempting mistake", "Both round to the same number, so call them equal.", { say:`Both are about ${m}, but they aren’t equal. ${cap(rs)}.` });
    const L = R.P.filter(p => p !== R.best).map(p => p < R.best ? [pB(p), `That works, but you can round them more: ${two(R.best)} are still different.`] : [pB(p), `That gives ${two(p)}, so you can’t tell.`]);
    add("close", "How much can you round?", `You still have to be able to tell ${C.tell}.`, { ask:askD(`What is the most you can round them, and still tell ${C.tell}?`, [[pB(R.best), Yes(R.best <= C.s ? "every digit is needed here." : `that is ${two(R.best)}, and they are different.`)]].concat(L), { ms:1500 }), w:[SENT(`The closer two numbers are, the less you can round them.`)] });
    if(C.other) stOther(add, C.other, set); else if(set.what && !q.own) add("why", "Can it be exact?", "How do you find out the number?", { ask:askD("Which of these can be exact?", [["The number of people watching", Yes("you can count people, and get a whole number.")], [q.c === "truck" ? "The height of the bridge" : q.c === "jump" ? "The length of a jump" : "The time for a race", `You measure it, and a measurement is always to the nearest something: here, ${place(C, C.s)}.`], ["The mass of a bag", "A scale always rounds: to the nearest gram, or to the nearest 0.1 kg."]]) });
    live(add, "Drag the two numbers. When do they look the same?");
  }

  const SG = { people:"person", students:"student", guests:"guest", muffins:"muffin", players:"player" }, cntT = (C, z) => `${z} ${z === 1 ? SG[C.T] : C.T}`;
  function stWay(add, q, R, set){
    const C = R.C, k = R.k, V = N => vs(N / k), u = C.u, Tm = t => u === "$" ? "$" + t : u ? t + "\u00a0" + u : t, Q = dT(R.Q, 3), sQ = eqD(R.Q), n = R.n, a = R.ans, f = dT(R.f, 3), X = nwj(V(q.T), "÷", V(q.g)), o = C.b || C.o, ob = z => z === 1 ? C.o : C.os, left = C.r ? C.T ? C.r(cntT(C, R.rem), R.rem === 1) : C.r(V(R.rem)) : "", near = R.nr;
    const sgl = SG, cnt = z => C.T ? cntT(C, z) : Tm(V(z)), XQ = W1(`${V(q.T)} ÷ ${V(q.g)} ${sQ}`);
    if(C.w !== "nr"){
      const dg = String(f).replace("0.", ""), alt = C.T ? cnt(+dg) : Tm(vs(+dg)), w1 = +dg !== R.rem / (C.T ? 1 : k) && dg.length === 1 ? [alt, `0.${dg} of a ${o} isn’t ${alt}. A whole ${o} is ${cnt(q.g)}.`] : [cnt(q.g - R.rem), `That is what is missing. Look at what is left over.`];
      const L = [[C.T ? `${cnt(R.rem)}: ${f} of a ${o}` : `${cnt(R.rem)}: ${f} of a ${o}`, Yes(`${W1(`${f} × ${V(q.g)} = ${V(R.rem)}`)}.`)], w1, C.T ? [`${f} of a ${sgl[C.T]}`, `You can’t have part of a ${sgl[C.T]}. ${X} counts ${C.b ? o + (/x$/.test(o) ? "es" : "s") : C.os}.`] : [`${f}${u === "$" ? " of a dollar" : "\u00a0" + u}`, `${X} counts ${C.b ? C.os : C.os}, so it is ${f} of a ${o}.`]];
      add("mean", "What is left over?", `The calculator says ${Q}.`, { ask:askD(`${XQ}. What does the ${f} mean?`, L), w:[LINE(`${X} ${sQ}`)] });
    } else add("mean", "Which is closer?", "Halfway is marked.", { ask:askD(`${XQ}. Which whole number is closer?`, [[String(near), Yes(`${Q} is ${near > R.Q.v ? "more" : "less"} than halfway from ${n} to ${n + 1}.`)], [String(near === n ? n + 1 : n), `Halfway is ${vs(n + .5)}, and ${Q} is ${near > R.Q.v ? "more" : "less"} than that.`], ["They are the same distance away", `Only ${vs(n + .5)} is halfway.`]]), w:[LINE(`${X} ${sQ}`)] });
    if(set.tem && C.w !== "nr" && near !== a) add("tem", "A tempting mistake", "Round to the nearest whole number, as always.", { say:`${Q} is closer to ${near}. But ${C.w === "up" ? `with ${near} ${ob(near)}, ${left}` : `that would take ${cnt(near * q.g)}, and there ${C.T ? "are" : "is"} only ${cnt(q.T)}`}.` });
    const ask1 = C.w === "nr" ? (u === "$" ? "What will you write, to the nearest dollar?" : "What will you write, to the nearest km?") : C.ask || `How many ${C.os} are needed?`;
    const other = C.w === "up" ? n : n + 1, wO = C.w === "up" ? [`${n}`, `${n} ${ob(n)} ${C.v[n === 1 ? 0 : 1]} ${cnt(n * q.g)}, and ${left}.`] : C.w === "dn" ? [`${n + 1}`, `${n + 1} would need ${cnt((n + 1) * q.g)}. There ${C.T ? "are" : "is"} only ${cnt(q.T)}.`] : [String(near === n ? n + 1 : n), `${Q} is closer to ${near}.`];
    const NRW = z => u === "$" ? "$" + z : `${z}\u00a0km`;
    add("way", C.w === "nr" ? "Write it" : "Up, or down?", C.w === "nr" ? "Say that it is about." : "The story decides, not the decimal.", { ask:C.w === "nr" ? askD(ask1, [[`About ${NRW(near)}`, Yes(`${Q} ≈ ${near}.`)], [`About ${NRW(near === n ? n + 1 : n)}`, `${Q} is closer to ${near}.`], [`Exactly ${NRW(near)}`, `Then the total would be ${cnt(near * q.g)}, not ${cnt(q.T)}.`]], { ms:1300 }) : askD(ask1, [[String(a), Yes(C.w === "up" ? `with ${n} ${ob(n)}, ${left}.` : `${left}.`)], wO, [Q, `You can’t have part of a ${C.w === "up" ? C.o : o} here. It has to be a whole number.`]], { ms:1300 }), w:[LINE(C.w === "nr" ? `${X} ≈ ${NRW(near)}` : `${C.w === "up" ? "Needed" : C.T ? "Full" : cap(C.os)}: ${a}`, { gate:"way", ans:true })] });
    if(set.what) add("why", "The same numbers, another story", "Will the answer be the same?", { ask:stSwap(q, R) });
    live(add, "Change the numbers, and watch the three answers.");
  }
  function stSwap(q, R){
    const C = R.C, T = vs(q.T / R.k), g = vs(q.g / R.k), Q = dT(R.Q, 3), n = R.n, up = C.w !== "up";
    const h = up ? (C.dec ? `A wall is ${T}\u00a0m². A small tin of paint covers ${g}\u00a0m². How many tins are needed?` : `${T} people are going by car, ${g} in each car. How many cars are needed?`) : (C.dec ? `A ribbon is ${T}\u00a0m long. Each bow takes ${g}\u00a0m. How many bows can you make?` : `${T} muffins go into boxes of ${g}. How many boxes are full?`), a = up ? n + 1 : n;
    return askD(h, [[String(a), Yes(up ? `${n} ${n === 1 ? "isn’t" : "aren’t"} enough, so one more is needed.` : C.dec ? "what is left isn’t enough for another bow." : "the ones left over don’t fill a box.")], [String(up ? n : n + 1), up ? `Then ${C.dec ? "some of the wall has no paint" : "some people have no seat"}.` : `There aren’t enough for ${n + 1}.`], [Q, "Here it has to be a whole number."]]);
  }

  function stChain(add, q, R, set){
    const C = R.C, u = C.u, Fh = FR(q.n, q.d), r = fx(Math.round(q.n * P10(q.dp) / q.d), -q.dp), r2 = fx(Math.round(q.n * P10(q.dp + 1) / q.d), -q.dp - 1), U = t => W1(`${t}\u00a0${u}`), tot = vs(R.tot.v, 4), tr = vs(R.tr.v, 4), g = vs(Math.abs(R.gap.v), 4), g1 = small(R.g1), more = R.gap.v > 0, D = W1(dotH(decT(R.F))), rep = decOf(R.F).rep;
    const chk = (t, dp) => `${nwj(q.d, "×", t)} = ${vs(q.d * +t, 4)}, not ${q.n}.`;
    add("ex", "Which one is exact?", `One of these is ${Fh}. The others are close to it.`, { ask:askD(`Which of these is <b>exactly</b> ${Fh}?`, [[D, Yes(rep.length > 1 ? "the dots say that those digits go on for ever." : `the dot says that the ${rep} goes on for ever.`)], [W1(r), chk(r)], [W1(r2), chk(r2)]]), w:[LINE(`${Fh} = ${D}`), LINE(`${Fh} ≈ ${r}`)] });
    if(set.tem) add("tem", "A tempting mistake", "Round first, so the numbers are easy.", { say:`${r} is out by only ${g1} ${u}. But it is used ${q.m} times.` });
    add("gap", `${q.m} ${C.all}`, `One is out by ${g1}\u00a0${u}.`, { ask:askD(`With ${r}, how far out is the total for ${q.m} ${C.all}?`, [[U(g), Yes(`every one adds to the gap, so it is ${q.m} times as big.`)], [cap(`${g1}\u00a0${u}`), `That is for one. Here there are ${q.m}.`], ["Nothing: it is close enough", `${nwj(r, "×", q.m)} = ${tr}, and ${nwj(Fh, "×", q.m)} = ${tot}.`]], { ms:1700 }), w:[LINE(`${Fh} × ${q.m} = ${tot}`, { gate:"gap", ans:true }), LINE(`${r} × ${q.m} = ${tr}`, { gate:"gap" })] });
    add("when", "When do you round?", "Think about what makes the gap grow.", { ask:askD("When is the best time to round?", [["At the end, if the job needs it", Yes("then there is only one small gap.")], ["At the start, so the numbers are easy", `Then the gap grows ${q.m} times.`], ["After every step", "Then every step adds a new gap."]]), w:[SENT("Keep the exact number while you work. Round the answer.")] });
    live(add, "Change how much you round, and how many times it is used.");
  }
  /* =====================================================================
     THE PICTURES
     ===================================================================== */
  function sceneRaw(k){ const sp = [], b = roomK(k), L = liveAt(k); G.ends = []; ({ use:pUse, one:pOne, pair:pPair, way:pWay, chain:pChain })[S.q.kind](sp, k, b, L); return sp; }
  const BLU = COL.start, UPc = COL.ans, BAD = COL.red;
  const lineAt = (b, f, a, z) => { const m = G.u * (G.card ? 2.4 : 2.6); return nlF(b.x + m, b.x + b.w - m, b.y + b.h * f, a, z); };
  const keepX = (b, x, t, fs) => { const w = txW(noDot(t), fs, "ui") / 2 + 3; return clamp(x, b.x + w, b.x + b.w - w); };
  function endD(sp, key, x, y, c){ sp.push(hdlS(key, [x, y], c, G.u * .5)); G.ends.push({ k:key, p:[x, y] }); }
  /* an arrow along the line's level, from one number to another */
  function goS(sp, key, xa, xb, y, c, t){ if(t <= .02 || Math.abs(xb - xa) < G.u * .45) return; const u = G.u, x = lerp(xa, xb, t), d = Math.sign(xb - xa) || 1, a = Math.min(u * .5, Math.abs(xb - xa) * .5); sp.push(rawS(key, `<path d="M${f1(xa)} ${f1(y - u * .4)}V${f1(y + u * .4)}M${f1(xa)} ${f1(y)}H${f1(x - d * a * .6)}" stroke="${c}" stroke-width="2.6" fill="none"/>${t > .3 ? `<path d="M${f1(x)} ${f1(y)}L${f1(x - d * a)} ${f1(y - a * .62)}V${f1(y + a * .62)}Z" fill="${c}"/>` : ""}`, { z:2 })); }
  /* the number itself, over its place on the line */
  function numS(sp, key, b, F, v, y, t, c, o){ o = o || {}; const u = G.u, fs = u * (o.fs || 1.3), x = F.X(v), up = o.up || 2.5; sp.push(lnS(key + "l", [x, y], [x, y - u * (up - .9)], c, { sw:2, z:1, o:o.o }), dotS(key, [x, y], c, u * .42, { o:o.o })); const tx = keepX(b, x, t, fs); sp.push(txS(key + "t", tx, y - u * up + u * .3, t, { fs, c, fix:true, own:true, o:o.o })); if(o.nm) capS(sp, key + "n", keepX(b, x, o.nm, u * .95), y - u * (up + 1.15), o.nm, { c, fs:u * .95, o:o.o }); }
  const eqS = (sp, x, y, L, fs, t) => { fs = Math.min(fs, fs * G.rc && fs); sumS(sp, "sm", x, y, L, fs, t); };

  /* ---------------- how close is close enough? ---------------- */
  function pUse(sp, k, b, L){
    const q = S.q, R = S.R, C = R.C, u = G.u, N = L ? L.N : q.N, p = L ? L.p : R.p, r = rnd2(N, R.s, p), F = lineAt(b, G.card ? .56 : .46, R.L, R.L + R.W), y = F.y, tc = L ? 1 : G.card ? 0 : rv(k, "close"), ok = Math.abs(r - N) <= C.tol, tem = isS(k, "tem"), wy = isS(k, "why");
    nlS(sp, "ln", F, { big:[R.L, R.L + R.W], small:R.w, lab:v => TT(C, v, Math.min(0, C.p)) });
    if(!wy){ const xa = Math.max(F.x0 - u * .4, F.X(N - C.tol)), xb = Math.min(F.x1 + u * .4, F.X(N + C.tol)); sp.push(rawS("bd", `<rect x="${f1(xa)}" y="${f1(y - u * .85)}" width="${f1(xb - xa)}" height="${f1(u * 1.7)}" rx="5" fill="#bbf7d0" opacity=".75"/>`, { z:0 })); if(!G.card) capS(sp, "bdt", keepX(b, (xa + xb) / 2, "close enough", u * .9), y + u * 3.35, "close enough", { c:COL.ans, fs:u * .9 }); }
    numS(sp, "n", b, F, N, y, TT(C, N), BLU); if(G.card) return;
    if(tc > 0 && !wy){
      const x = F.X(r), end = r === R.L || r === R.L + R.W, t = TT(C, r, Math.min(p, 0)), c = ok ? COL.ans : BAD; if(r !== N) sp.push(dotS("r", [x, y], c, u * .42, { o:tc }));
      const wm = (txW(t, u * 1.05) + txW(TT(C, R.L + R.W, Math.min(0, C.p)), u * .92)) / 2 + u * .35; if(!end) sp.push(txS("rt", clamp(x, F.x0 + wm, F.x1 - wm), y + u * 1.75, t, { fs:u * 1.05, c, fix:true, own:true, o:tc }));
      if(L){ if(r !== N){ goS(sp, "g", F.X(N), x, y + u * 5, c, 1); const t2 = `out by ${TT(C, Math.abs(r - N))}`; capS(sp, "gt", keepX(b, (F.X(N) + x) / 2, t2, u * .95), y + u * 6.6, t2, { c, fs:u * .95 }); } }
      else { goS(sp, "g2", F.X(N), F.X(R.rc), y + u * 5, BAD, tc); const t2 = `too far: out by ${TT(C, R.dc)}`; capS(sp, "g2t", keepX(b, (F.X(N) + F.X(R.rc)) / 2, t2, u * .95), y + u * 6.6, t2, { c:BAD, fs:u * .95, o:tc }); }
    }
    if(tem){ goS(sp, "g2", F.X(N), F.X(R.rc), y + u * 5, BAD, pg(k, "tem", .1, .9)); const t2 = `out by ${TT(C, R.dc)}`; capS(sp, "g2t", keepX(b, (F.X(N) + F.X(R.rc)) / 2, t2, u * .95), y + u * 6.6, t2, { c:BAD, fs:u * .95, o:pg(k, "tem", .6, 1) }); }
    const ts = L ? 0 : IDX.sign == null ? 0 : k > IDX.sign ? 1 : rv(k, "sign"); if(L || ts > 0 && !wy){ const a = TT(C, N), z = TT(C, r, Math.min(p, 0)), fs = Math.min(u * 1.5, (b.w - u) / (txW(a + z + " ≈ ", 10) / 10) * .92); sumS(sp, "sm", b.x + b.w / 2, b.y + Math.max(u * 1.6, (y - u * 4.4 - b.y) * .45), [["t", a, BLU], ["t", r === N ? "=" : "≈", COL.muted], ["t", z, L && !ok ? BAD : COL.ans]], fs, 9); }
    if(L){ G.kF = F; endD(sp, "N", F.X(N), y, BLU); }
  }

  /* ---------------- one number that has to be exact ---------------- */
  function pOne(sp, k, b, L){
    const q = S.q, R = S.R, C = R.C, u = G.u, N = L ? L.N : q.N, r = rnd2(N, R.s, R.p), tb = L ? 1 : G.card || isS(k, "why") ? 0 : rv(k, "bad"), dn = r < N, d = Math.abs(r - N), P = C.look === "people", St = C.look === "street", F = lineAt(b, G.card ? P ? .8 : .62 : P ? .68 : .56, R.L, R.L + R.W), y = F.y, un_ = u;
    if(St){
      const sc = (F.x1 - F.x0) / 10, w = Math.min(sc * .8, u * 3), h = w * 1.05; let s = `<line x1="${f1(F.x0 - sc * .5)}" y1="${f1(y)}" x2="${f1(F.x1 + sc * .5)}" y2="${f1(y)}" stroke="${COL.line}" stroke-width="3"/>`; const house = (i, f, c, sw) => { const x = F.x0 + i * sc; return `<path d="M${f1(x - w * .42)} ${f1(y)}V${f1(y - h * .62)}L${f1(x)} ${f1(y - h)}L${f1(x + w * .42)} ${f1(y - h * .62)}V${f1(y)}Z" fill="${f}" stroke="${c}" stroke-width="${sw}"/><rect x="${f1(x - w * .1)}" y="${f1(y - h * .36)}" width="${f1(w * .2)}" height="${f1(h * .36)}" fill="${c}" opacity=".55"/>`; };
      for(let i = 0; i <= 10; i++) s += house(i, "#f1f5f9", COL.soft, 1.5); sp.push(rawS("st", s, { z:0 })); sp.push(rawS("hn", house(N - R.L, "#bbf7d0", COL.ans, 2.6), { z:1 })); if(tb > 0 && d) sp.push(rawS("hr", house(r - R.L, "#fecaca", BAD, 2.6), { z:1, o:tb }));
      const fs = Math.min(u * .92, sc / (txW("888", 10) / 10) * .84); for(let i = 0; i <= 10; i++){ const v = R.L + i, me = v === N; sp.push(txS("h" + i, F.x0 + i * sc, y + u * 1.5, String(v), { fs, c:me ? COL.ans : v === r && tb > .5 ? BAD : COL.muted, fix:true, own:true })); }
      if(G.card) return; const x = F.X(N), yt = y - h - u * 1.4; capS(sp, "pc", keepX(b, x, "the parcel", u), yt, "the parcel", { c:COL.ans, fs:u }); if(tb > 0 && d){ goS(sp, "g", x, F.X(r), y + u * 3.2, BAD, tb); const t = `rounded: number ${r}`; capS(sp, "gt", keepX(b, (x + F.X(r)) / 2, t, u * .95), y + u * 4.8, t, { c:BAD, o:tb, fs:u * .95 }); }
      if(L){ G.kF = F; endD(sp, "N", x, y, COL.ans); } return;
    }
    nlS(sp, "ln", F, { big:[R.L, R.L + R.W], small:R.w / 10, lab:v => C.u === "$" ? TT(C, v, 0) : fx(v, R.s, 0) }); const t0 = C.u === "$" ? TT(C, N) : fx(N, R.s); numS(sp, "n", b, F, N, y, t0, BLU, { up:P && !G.card ? 2.2 : 2.5 });
    if(tb > 0 && d){ goS(sp, "g", F.X(N), F.X(r), y + u * 3.1, BAD, tb); const t = C.u === "$" ? `out by ${d} cents` : `out by ${d}`; capS(sp, "gt", keepX(b, (F.X(N) + F.X(r)) / 2, t, u * .95), y + u * 4.7, t, { c:BAD, o:tb, fs:u * .95 }); }
    if(P){
      const y1 = y - u * (G.card ? 3.4 : 3.9), H = y1 - b.y, tot = Math.max(N, r, L ? R.L + R.W : 0), per = b.w > u * 26 ? 20 : 10, rows = Math.ceil(tot / per), s = Math.min((b.w - u * 2) / (per + (per === 20 ? 1 : 0)), H / rows, u * 2.3), x0 = b.x + (b.w - s * (per + (per === 20 ? .8 : 0))) / 2, yT = b.y + (H - s * rows) / 2; let a = "", z = ""; const pt = i => [x0 + (i % per) * s + (i % per >= 10 ? s * .8 : 0) + s / 2, yT + Math.floor(i / per) * s + s / 2], fig = (i, f, c, dsh) => { const [x, yy] = pt(i); return `<circle cx="${f1(x)}" cy="${f1(yy - s * .2)}" r="${f1(s * .17)}" fill="${f}" stroke="${c}" stroke-width="1.6"${dsh}/><path d="M${f1(x - s * .3)} ${f1(yy + s * .38)}a${f1(s * .3)} ${f1(s * .34)} 0 0 1 ${f1(s * .6)} 0Z" fill="${f}" stroke="${c}" stroke-width="1.6"${dsh}/>`; };
      for(let i = 0; i < N; i++) a += fig(i, dn && tb > .5 && i >= r ? "#fecaca" : "#bfdbfe", dn && tb > .5 && i >= r ? BAD : BLU, ""); if(!dn && tb > 0) for(let i = N; i < r; i++) z += fig(i, "#fff", BAD, ` stroke-dasharray="3 3"`); sp.push(rawS("pp", a, { z:1 })); if(z) sp.push(rawS("pg", z, { z:1, o:tb }));
    } else if(tb > 0 && !G.card){ const c = COL.ans, a = TT(C, N), z = TT(C, r, 0), fs = u * 1.5; sumS(sp, "sm", b.x + b.w / 2, b.y + Math.max(u * 1.8, (y - u * 4.4 - b.y) * .5), [["t", a, BLU], ["t", d ? "≈" : "=", COL.muted], ["t", z, d ? BAD : c]], fs, 9); }
    if(L){ G.kF = F; endD(sp, "N", F.X(N), y, BLU); }
  }

  /* ---------------- two numbers that are close ---------------- */
  function pPair(sp, k, b, L){
    const q = S.q, R = S.R, C = R.C, u = G.u, A = L ? L.A : q.A, B = L ? L.B : q.B, w = R.w, F = lineAt(b, G.card ? .66 : .5, R.m - w, R.m + w), y = F.y, bad = L ? 0 : G.card ? 0 : k === IDX.bad ? rv(k, "bad") : isS(k, "tem") ? 1 : isS(k, "close") ? 1 - rv(k, "close") : 0, cl = L ? 1 : G.card || IDX.close == null || k < IDX.close ? 0 : k > IDX.close ? 1 : rv(k, "close"), p = L ? L.p : cl > 0 ? R.best : R.p;
    nlS(sp, "ln", F, { big:[R.m - w, R.m, R.m + w], small:w / 10, lab:v => fx(v, R.s, R.p) }); const cA = COL.times, cB = COL.start, tA = fx(A, R.s), tB = fx(B, R.s), xa = F.X(A), xb = F.X(B), wd = Math.max(txW(tA, u * 1.3), txW(C.n[0], u * .95, "ui"), txW(C.n[1], u * .95, "ui")) + u * .6, near = Math.abs(xa - xb) < wd, hiA = near && xa < xb ? 0 : 1;
    numS(sp, "a", b, F, A, y, tA, cA, { nm:C.n[0], up:near && hiA ? 5.6 : 2.5 }); numS(sp, "b", b, F, B, y, tB, cB, { nm:C.n[1], up:near && !hiA ? 5.6 : 2.5 }); if(G.card) return; if(isS(k, "why")) return;
    const xm = F.X(R.m); if(bad > 0){ goS(sp, "ga", xa, xm, y + u * 3, cA, bad); goS(sp, "gb", xb, xm, y + u * 4.2, cB, bad); const t = `both ${TT(C, R.m, C.p)}`; capS(sp, "gt", keepX(b, xm, t, u * 1.15), y + u * 6.2, t, { c:BAD, fs:u * 1.15, o:seg(bad, .5, 1) }); }
    if(cl > 0){
      const ra = rnd2(A, R.s, p), rb = rnd2(B, R.s, p), eq = ra === rb, inF = v => v >= F.a - 1e-9 && v <= F.b + 1e-9, dr = (key, v, x, yy, c, t) => { const X = F.X(clamp(v, F.a, F.b)); if(v !== (key === "ga2" ? A : B)) goS(sp, key, x, X, yy, c, cl); };
      dr("ga2", ra, xa, y + u * 3, cA); dr("gb2", rb, xb, y + u * 4.2, cB); const ta = fx(ra, R.s, p), tb2 = fx(rb, R.s, p), ch = eq ? "=" : ra > rb ? ">" : "<", fs = u * 1.5; sumS(sp, "sm", b.x + b.w / 2, Math.min(y + u * 7.2, b.y + b.h - u * 1.6), [["t", ta, cA], ["t", ch, eq ? BAD : COL.ans], ["t", tb2, cB]], fs, 9); const t = eq ? "They look the same" : p <= R.s ? "Not rounded: they are different" : "Still different"; if(cl > .6) capS(sp, "smt", b.x + b.w / 2, Math.min(y + u * 9.3, b.y + b.h - u * .2), t, { c:eq ? BAD : COL.ans, o:seg(cl, .6, 1) });
    }
    if(L){ G.kF = F; endD(sp, "A", xa, y, cA); endD(sp, "B", xb, y, cB); }
  }

  /* ---------------- groups ---------------- */
  function dotBox(x, y, s, g, fill, c, on, gh){   // a box with room for g, on of them there
    const cols = g <= 4 ? Math.min(g, 2) : g <= 6 ? 3 : g <= 8 ? 4 : 5, rows = Math.ceil(g / cols), w = s * (cols + .5), h = s * (rows + .5); let t = `<rect x="${f1(x)}" y="${f1(y)}" width="${f1(w)}" height="${f1(h)}" rx="${f1(s * .35)}" fill="${gh ? "#fff" : fill}" stroke="${c}" stroke-width="2.2"${gh ? ` stroke-dasharray="6 4"` : ""}/>`;
    for(let i = 0; i < g; i++){ const cx = x + s * (.75 + i % cols), cy = y + s * (.75 + Math.floor(i / cols)); t += i < on ? `<circle cx="${f1(cx)}" cy="${f1(cy)}" r="${f1(s * .33)}" fill="${gh ? BAD : c}"/>` : `<circle cx="${f1(cx)}" cy="${f1(cy)}" r="${f1(s * .3)}" fill="none" stroke="${COL.faint}" stroke-width="1.4"/>`; } return t;
  }
  const boxDim = g => { const cols = g <= 4 ? Math.min(g, 2) : g <= 6 ? 3 : g <= 8 ? 4 : 5; return [cols + .5, Math.ceil(g / cols) + .5]; };
  function pWay(sp, k, b, L){
    const q = S.q, R = S.R, C = R.C, u = G.u, T = L ? L.T : q.T, g = L ? L.g : q.g, Z = L ? waySt(T, g) : R, { n, rem, Q } = Z, tot = n + (rem ? 1 : 0), tw = L ? 1 : G.card || IDX.way == null || k < IDX.way ? 0 : k > IDX.way ? 1 : rv(k, "way"), tm = L ? 1 : G.card ? 0 : IDX.mean == null || k > IDX.mean ? 1 : rv(k, "mean"), wy = isS(k, "why"), cu = wy ? "" : C.u, ln = C.look === "line", top = ln ? b.h * .3 : b.h * (G.card ? .92 : .56), c1 = COL.tealD, f1_ = "#ccfbf1", K = "" + (L ? `L${T}/${g}` : "");
    if(C.look === "dot"){
      const [dw, dh] = boxDim(g), gp = .55; let best = null; for(let per = tot; per >= 1; per--){ const rows = Math.ceil(tot / per), s = Math.min((b.w - u) / (per * dw + (per - 1) * gp), (top - u * 1.2) / (rows * dh + (rows - 1) * gp), u * 1.75); if(!best || s > best.s + 1e-6) best = { s, per, rows }; } const { s, per, rows } = best, W = s * (per * dw + (per - 1) * gp), H = s * (rows * dh + (rows - 1) * gp), x0 = b.x + (b.w - W) / 2, y0 = b.y + (top - H) / 2 + u * .2, at = i => [x0 + (i % per) * s * (dw + gp), y0 + Math.floor(i / per) * s * (dh + gp)]; let a = "", z = "";
      for(let i = 0; i < n; i++) a += dotBox(...at(i), s, g, f1_, c1, g); if(rem) z = dotBox(...at(n), s, g, "#fff", BAD, rem, true); sp.push(rawS("bx", a, { z:1 })); if(z) sp.push(rawS("bz", z, { z:1 }));
    } else if(C.look === "rod"){
      const x0 = b.x + u * .8, W = b.w - u * 1.6, mx = Math.max(T, (n + 1) * g), sc = W / mx, h = Math.min(u * 3, top * .24), y1 = b.y + Math.max(u * 2.2, top * .16), y2 = y1 + h + u * 1.1, tl = cu === "$" ? "$" + vs(T / R.k) : `${vs(T / R.k)}${cu ? "\u00a0" + cu : ""}`; capS(sp, "tl", x0, y1 - u * .6, tl, { a:"start", c:BLU, fs:u * 1.1 }); sp.push(rawS("tb", rectH(x0, y1, T * sc, h, "#bfdbfe", BLU, 2.4), { z:1 })); let a = ""; for(let i = 0; i < n; i++) a += rectH(x0 + i * g * sc + 1, y2, g * sc - 2, h, f1_, c1, 2); sp.push(rawS("bx", a, { z:1 }));
      if(rem) sp.push(rawS("bz", rectH(x0 + n * g * sc + 1, y2, g * sc - 2, h, "#fff", BAD, 2, "6 4") + `<rect x="${f1(x0 + n * g * sc + 2)}" y="${f1(y2 + 1)}" width="${f1(Math.max(1, rem * sc - 3))}" height="${f1(h - 2)}" fill="#fecaca"/>`, { z:1 })); const gl = cu === "$" ? "$" + vs(g / R.k) : vs(g / R.k), fs = Math.min(u, g * sc / (txW(gl, 10, "ui") / 10) * .8); if(fs > 6.5) for(let i = 0; i < n; i++) capS(sp, "gl" + i, x0 + (i + .5) * g * sc, y2 + h / 2 + fs * .36, gl, { fs, c:"#115e59", halo:false }); if(G.card) return;
      if(rem){ const t = `left over: ${cu === "$" ? "$" + vs(rem / R.k) : `${vs(rem / R.k)}${cu ? "\u00a0" + cu : ""}`}`; capS(sp, "lf", keepX(b, x0 + (n * g + rem / 2) * sc, t, u * .92), y2 + h + u * 1.4, t, { c:BAD, o:tm }); }
    } else { const t = cu === "$" ? "$" + T : cu ? `${T}\u00a0${cu}` : String(T); sumS(sp, "sm", b.x + b.w / 2, b.y + b.h * (G.card ? .24 : .2), [["t", t, BLU], ["t", "÷", COL.muted], ["t", String(g), c1]].concat(G.card ? [] : [["t", exD(Q) ? "=" : "≈", COL.muted], ["t", dT(Q, 3), COL.ink]]), u * 1.7, 9); }
    if(G.card && !ln) return;
    /* the answer on the calculator, between two whole numbers */
    const F = lineAt(b, ln ? .56 : .76, n, n + 1), y = F.y; if(wy && !ln) return; nlS(sp, "ln", F, { big:[n, n + 1], small:.1 }); if(G.card) return; if(ln || L) { sp.push(lnS("hf", [F.X(n + .5), y - u * .8], [F.X(n + .5), y + u * .8], COL.times, { sw:2.2, dash:"4 4" })); capS(sp, "hft", F.X(n + .5), y + u * 1.75, "halfway", { c:COL.times, fs:u * .85 }); }
    if(rem) numS(sp, "q", b, F, Q.v, y, dT(Q, 3), COL.ink, { fs:1.25, up:2.4 }); else sp.push(dotS("q", [F.X(n), y], COL.ink, u * .42));
    if(tw > 0 && !L && rem && !wy){ const v = lerp(Q.v, R.ans, ease(tw)), up = R.ans > Q.v; goS(sp, "g", F.X(Q.v), F.X(R.ans), y + u * 3.2, COL.ans, tw); const t = C.w === "nr" ? `about ${R.ans}` : `${R.ans} ${R.ans === 1 ? C.o : C.os}`; capS(sp, "gt", keepX(b, (F.X(Q.v) + F.X(R.ans)) / 2, t, u * 1.1), y + u * 5, t, { c:COL.ans, fs:u * 1.1, o:tw }); sp.push(dotS("an", [F.X(R.ans), y], COL.ans, u * .45, { o:tw })); }
  }
  const rectH = (x, y, w, h, f, c, sw, dash) => `<rect x="${f1(x)}" y="${f1(y)}" width="${f1(Math.max(1, w))}" height="${f1(h)}" rx="${f1(Math.min(4, w * .2))}" fill="${f}" stroke="${c}" stroke-width="${sw}"${dash ? ` stroke-dasharray="${dash}"` : ""}/>`;

  /* ---------------- rounding too early ---------------- */
  function pChain(sp, k, b, L){
    const q = S.q, R = S.R, C = R.C, u = G.u, Z = L ? chSt(FR_[L.i][0], FR_[L.i][1], L.m, L.dp) : R, n = L ? FR_[L.i][0] : q.n, d = L ? FR_[L.i][1] : q.d, { F:Fq, rr, m, dp } = Z, rT = rr.v.toFixed(dp), more = Z.gap.v > 0, first = !L && !G.card && (k <= (IDX.tem == null ? IDX.ex : IDX.tem));
    const zoom = (F, y, a, bv, ta, tb, gt, key, o) => { const xa = F.X(a), xb = F.X(bv), l = Math.min(xa, xb), w = Math.abs(xb - xa); sp.push(rawS(key + "z", `<rect x="${f1(l)}" y="${f1(y - u * .8)}" width="${f1(Math.max(1, w))}" height="${f1(u * 1.6)}" fill="#fecaca" opacity=".8"/>`, { z:0, o })); };
    if(first){
      const p = P10(dp), lo = Math.floor(Fq.v * p) / p, F = lineAt(b, .5, lo, lo + 1 / p), y = F.y; nlS(sp, "ln", F, { big:[lo, lo + 1 / p], small:.1 / p, lab:v => v.toFixed(dp) }); const t = rv(k, "ex"); zoom(F, y, Fq.v, rr.v, "", "", "", "o", t); sp.push(lnS("fl", [F.X(Fq.v), y], [F.X(Fq.v), y - u * 1.6], BLU, { sw:2 }), dotS("f", [F.X(Fq.v), y], BLU, u * .42)); fracS(sp, "ft", F.X(Fq.v), y - u * 3.1, n, d, { fs:u * 1.35, c:BLU });
      if(t > 0){ sp.push(dotS("r", [F.X(rr.v), y], BAD, u * .42, { o:t })); const g = `out by ${small(Z.g1)} ${C.u}`; goS(sp, "g", F.X(Fq.v), F.X(rr.v), y + u * 3.2, BAD, t); capS(sp, "gt", keepX(b, (F.X(Fq.v) + F.X(rr.v)) / 2, g, u), y + u * 4.9, g, { c:BAD, fs:u, o:t }); capS(sp, "zt", b.x + b.w / 2, b.y + u * 1.4, `${C.one}, magnified`, { c:COL.muted }); } return;
    }
    const t = L ? 1 : G.card ? 0 : rv(k, "gap"), mx = Math.max(Z.tot.v, G.card || t > 0 ? Z.tr.v : 0, Z.tot.v), x0 = b.x + u * .8, W = b.w - u * 1.6, sc = W / Math.max(Z.tot.v, Z.tr.v), h = Math.min(u * 2.2, b.h * .12), y1 = b.y + Math.max(u * 2.4, b.h * (G.card ? .36 : .13)), y2 = y1 + h + u * 2.7, row = (key, yy, v, f, c, o) => { const w = v * sc; let s = ""; if(w >= 3.4) for(let i = 0; i < m; i++) s += rectH(x0 + i * w + .8, yy, w - 1.6, h, f, c, w < 8 ? 1 : 1.8); else s = rectH(x0, yy, m * w, h, f, c, 2); sp.push(rawS(key, s, { z:1, o })); };
    const tt = `${m} ${C.all} of`; capS(sp, "l1", x0, y1 - u * .95, tt, { a:"start", c:BLU, fs:u * .95 }); const x1 = x0 + txW(tt, u * .95, "ui") + u * .4; fracS(sp, "l1f", x1, y1 - u * 1.25, n, d, { fs:u * .9, c:BLU, a:"start" }); capS(sp, "l1u", x1 + fracW(n, d, u * .9) + u * .3, y1 - u * .95, C.u, { a:"start", c:BLU, fs:u * .95 }); row("r1", y1, Fq.v, "#bfdbfe", BLU); if(G.card) return;
    if(t > 0){ capS(sp, "l2", x0, y2 - u * .6, `${m} ${C.all} of ${rT}\u00a0${C.u}`, { a:"start", c:BAD, fs:u * .95, o:t }); row("r2", y2, rr.v, "#fee2e2", BAD, t); }
    if(t > 0){ const a = Z.tot.v, z = Z.tr.v, g = Math.abs(z - a), yz = Math.min(y2 + h + u * 6.6, b.y + b.h - u * 4.2), lo = Math.min(a, z) - g * .6, hi = Math.max(a, z) + g * .6, F = { x0:b.x + u * 2.6, x1:b.x + b.w - u * 2.6, y:yz }, X = v => F.x0 + (v - lo) / (hi - lo) * (F.x1 - F.x0), xa = X(a), xz = X(z), ea = x0 + a * sc, ez = x0 + z * sc, yb = y2 + h;
      sp.push(rawS("zm", `<path d="M${f1(Math.min(ea, ez))} ${f1(yb + 2)}L${f1(Math.min(xa, xz))} ${f1(yz - u * .9)}H${f1(Math.max(xa, xz))}L${f1(Math.max(ea, ez))} ${f1(yb + 2)}Z" fill="#fee2e2" opacity=".55"/><rect x="${f1(Math.min(xa, xz))}" y="${f1(yz - u * .8)}" width="${f1(Math.abs(xa - xz))}" height="${f1(u * 1.6)}" fill="#fecaca"/><line x1="${f1(F.x0)}" y1="${f1(yz)}" x2="${f1(F.x1)}" y2="${f1(yz)}" stroke="${COL.line}" stroke-width="3" stroke-linecap="round"/>`, { z:0, o:t }));
      const ex = r => exD(r) ? vs(r.v, 4) : `about ${vs(r.v, 2)}`, one = (key, xx, v, c) => { sp.push(dotS(key, [xx, yz], c, u * .42, { o:t })); sp.push(txS(key + "t", keepX(b, xx, v, u * 1.15), yz + u * 1.9, v, { fs:u * 1.15, c, fix:true, own:true, o:t })); }; one("ea", xa, ex(Z.tot), BLU); one("ez", xz, ex(Z.tr), BAD); const gt = `the gap: ${exD(Z.gap) ? vs(g, 4) : `about ${vs(g, Math.max(2, 1 - Math.floor(Math.log10(g || 1))))}`}\u00a0${C.u}`; capS(sp, "zg", (xa + xz) / 2, yz + u * 3.6, gt, { c:BAD, fs:u * 1.05, o:t }); }
  }

  /* ---------------- the question card ---------------- */
  function cardParts(){
    const q = S.q, R = S.R, C = R.C, K = q.kind, fig = cardFig(460, K === "way" && C.look === "dot" ? 160 : 140, 12), pr = h => `<div class="prb">${h}</div>`;
    if(K === "use") return { t:C.t, s:"How close is close enough?", slot:pr(C.q(UW(C, NN(C, q.N)))), fig, note:"Exact, or about? What does the job need?" };
    if(K === "one") return { t:C.t, s:"What does the job need?", slot:pr(C.q(UW(C, NN(C, q.N)), q.N)), fig, note:"Exact, or about? What does the job need?" };
    if(K === "pair") return { t:C.t, s:"Two numbers that are close", slot:pr(C.q(UW(C, NN(C, q.A)), UW(C, NN(C, q.B)))), fig, note:"What happens if you round them both?" };
    if(K === "way") return { t:C.t, s:C.w === "nr" ? "About how much?" : "Up, or down?", slot:pr(C.q(vs(q.T / R.k), vs(q.g / R.k))), fig, note:C.w === "nr" ? "It doesn’t come out to a whole number. What will you write?" : "It doesn’t come out to a whole number. Up, or down?" };
    return { t:C.t, s:"Rounding too early", slot:pr(C.q(FR(q.n, q.d), q.m)), fig, note:`Someone uses ${R.rr.v.toFixed(q.dp)} for the fraction. Does it matter?` };
  }

  /* =====================================================================
     EXPLORE
     ===================================================================== */
  const FR_ = [[1, 9], [1, 6], [2, 9], [1, 3], [3, 7], [4, 9], [5, 9], [2, 3], [5, 7], [7, 9], [5, 6], [8, 9]];
  const stN = () => { const R = S.R, K = S.q.kind; return K === "use" ? R.w / 10 >= 1 ? R.w / 10 : 1 : K === "one" ? S.q.c === "change" ? 5 : 1 : R.w >= 100 ? 5 : 1; };
  function needLive(){
    if(S.live && S.live.key === qKey) return S.live; const q = S.q, R = S.R, K = q.kind, L = { key:qKey, ch:null };
    if(K === "use"){ const st = stN(); Object.assign(L, { N:q.N, p:R.p }); } else if(K === "one") L.N = q.N; else if(K === "pair") Object.assign(L, { A:q.A, B:q.B, p:R.p }); else if(K === "way") Object.assign(L, { T:q.T, g:q.g }); else { const i = FR_.findIndex(z => z[0] === q.n && z[1] === q.d); if(i < 0) FR_.push([q.n, q.d]); Object.assign(L, { i:i < 0 ? FR_.length - 1 : i, m:q.m, dp:q.dp }); }
    S.live = L; return L;
  }
  const limW = L => { const k = S.R.k; return { gs:k === 1 ? [2, 3, 4, 5, 6, 8, 10] : [4, 5, 8, 10, 16, 20, 25], tm:g => g * 9 + g - 1 }; };
  const CH = {
    use:[() => ({ h:"Round it as much as you can, and still do the job.", chk:L => { const R = S.R, ok = p => Math.abs(rnd2(L.N, R.s, p) - L.N) <= R.C.tol; return L.p === R.p + 1 ? ok(L.p) : L.p === R.p && ok(R.p) && !ok(R.p + 1); }, pre:L => { L.p = S.R.s; } }), () => ({ h:() => `Find a number that you can round to ${place(S.R.C, S.R.p + 1)}, and still do the job.`, chk:L => { const R = S.R; return L.p === R.p + 1 && Math.abs(rnd2(L.N, R.s, L.p) - L.N) <= R.C.tol; } }), () => ({ h:() => `Round to ${place(S.R.C, S.R.p)}. Make it as far out as it can be.`, chk:L => { const R = S.R; return L.p === R.p && Math.abs(rnd2(L.N, R.s, L.p) - L.N) >= R.w / 2 - stN(); } })],
    one:[() => ({ h:"Find a number where rounding changes nothing.", chk:L => rnd2(L.N, S.R.s, S.R.p) === L.N }), () => { const d = S.R.w === 100 ? pick([10, 20, 35, 45]) : pick([1, 2, 4]); return { h:S.R.C.u === "$" ? `Make rounding down cost you exactly ${d} cents.` : S.R.C.look === "street" ? `Send the parcel exactly ${d} house${d === 1 ? "" : "s"} too low.` : `Make rounding lose exactly ${d} student${d === 1 ? "" : "s"}.`, chk:L => L.N - rnd2(L.N, S.R.s, S.R.p) === d }; }, () => { const d = S.R.w === 100 ? pick([10, 25, 40]) : pick([1, 3, 4]); return { h:S.R.C.u === "$" ? `Make rounding up cost the shop exactly ${d} cents.` : S.R.C.look === "street" ? `Send the parcel exactly ${d} house${d === 1 ? "" : "s"} too high.` : `Make rounding count exactly ${d} student${d === 1 ? "" : "s"} too many.`, chk:L => rnd2(L.N, S.R.s, S.R.p) - L.N === d }; }],
    pair:[() => ({ h:() => `Put them as close together as you can, and still see they are different at ${place(S.R.C, S.R.p)}.`, chk:L => L.p === S.R.p && Math.abs(L.A - L.B) === stN() && rnd2(L.A, S.R.s, L.p) !== rnd2(L.B, S.R.s, L.p) }), () => ({ h:() => `Put them as far apart as you can, and make them look the same at ${place(S.R.C, S.R.p)}.`, chk:L => L.p === S.R.p && rnd2(L.A, S.R.s, L.p) === rnd2(L.B, S.R.s, L.p) && Math.abs(L.A - L.B) >= S.R.w - stN() }), () => ({ h:() => `Move one of them, so that they are different at ${place(S.R.C, S.R.p)}.`, chk:L => L.p === S.R.p && rnd2(L.A, S.R.s, L.p) !== rnd2(L.B, S.R.s, L.p) })],
    way:[() => ({ h:"Make all three answers the same.", chk:L => waySt(L.T, L.g).rem === 0 }), () => ({ h:"Make the nearest whole number not enough.", chk:L => { const z = waySt(L.T, L.g); return z.rem > 0 && z.nr === z.n; } }), () => ({ h:"Make the nearest whole number more than you can fill.", chk:L => { const z = waySt(L.T, L.g); return z.rem > 0 && z.nr > z.n; } }), () => ({ h:"Make it only just miss another full one.", chk:L => { const z = waySt(L.T, L.g); return z.rem === L.g - 1; } })],
    chain:[() => ({ h:() => `Keep the gap under 0.01, without changing how many ${S.R.C.all} there are.`, m0:1, chk:(L, c) => L.m === c.m && L.i === c.i && Math.abs(lvC(L).gap.v) < .01 }), () => ({ h:() => `Use 1 decimal place. Make the gap bigger than half a ${{ km:"kilometre", L:"litre", m:"metre" }[S.R.C.u]}.`, chk:L => L.dp === 1 && Math.abs(lvC(L).gap.v) > .5 }), () => ({ h:"Find a fraction where rounding makes the total too small.", chk:L => lvC(L).gap.v < -1e-9 }), () => ({ h:"Find a fraction where rounding makes the total too big.", chk:L => lvC(L).gap.v > 1e-9 })]
  };
  const lvC = L => chSt(FR_[L.i][0], FR_[L.i][1], L.m, L.dp);
  function newChal(L){ const K = S.q.kind; for(let i = 0; i < 60; i++){ const c = pick(CH[K])(); if(typeof c.h === "function") c.h = c.h(); if(c.m0){ c.m = L.m; c.i = L.i; } if(L.ch && L.ch.h === c.h) continue; if(c.pre) c.pre(L); if(!c.chk(L, c)) return c; } return null; }

  function liveCard(){
    const L = needLive(), q = S.q, R = S.R, C = R.C, K = q.kind, c = L.ch, done = c && c.chk(L, c), st = stN(); let h = "";
    if(K === "use" || K === "pair"){
      const P0 = R.s, P1 = R.p + 1, pw = L.p <= R.s ? "not rounded" : place(C, L.p).replace(/^the nearest /, "nearest ");
      if(K === "use"){ const r = rnd2(L.N, R.s, L.p), d = Math.abs(r - L.N), ok = d <= C.tol; h = stepr("N", "Number", NN(C, L.N), L.N - st < R.L, L.N + st > R.L + R.W) + `<div class="taskL">${cap(pw)}</div><div class="ovBtns">${chip("p", 1, "Round more", "", L.p >= P1)}${chip("p", -1, "Round less", "", L.p <= P0)}</div><div class="bigN">${W1(TT(C, r, Math.min(L.p, 0)))}</div>` + vsay(d === 0 ? "Nothing has changed." : ok ? `Out by ${W1(TT(C, d))}: close enough.` : `Out by ${W1(TT(C, d))}: too far. ${C.far}`, d && !ok ? "bad" : ""); }
      else { const a = rnd2(L.A, R.s, L.p), b = rnd2(L.B, R.s, L.p), lo = R.m - R.w, hi = R.m + R.w; h = stepr("A", C.n[0], W1(fx(L.A, R.s)), L.A - st < lo, L.A + st > hi) + stepr("B", C.n[1], W1(fx(L.B, R.s)), L.B - st < lo, L.B + st > hi) + `<div class="taskL">${cap(pw)}</div><div class="ovBtns">${chip("p", 1, "Round more", "", L.p >= P1)}${chip("p", -1, "Round less", "", L.p <= P0)}</div>` + vsay(L.A === L.B ? "They are the same number." : a === b ? `${W1(fx(Math.abs(L.A - L.B), R.s))} apart, but they look the same.` : `${W1(fx(Math.abs(L.A - L.B), R.s))} apart, and they look different.`, L.A !== L.B && a === b ? "bad" : ""); }
    } else if(K === "one"){ const r = rnd2(L.N, R.s, R.p), d = Math.abs(r - L.N), dn = r < L.N, X = N => C.u === "$" ? W1(TT(C, N)) : W1(fx(N, R.s)); h = stepr("N", C.u === "$" ? "Change" : C.look === "street" ? "House" : "Students", X(L.N), L.N - st < R.L, L.N + st > R.L + R.W) + `<div class="taskL">${cap(place(C, R.p))}</div><div class="bigN">${C.u === "$" ? W1(TT(C, r, 0)) : W1(fx(r, R.s))}</div>` + vsay(d === 0 ? "Rounding changes nothing here." : `Out by ${C.u === "$" ? `${d} cents` : d}: ${dn ? C.dn(d) : C.up(d)}.`, d ? "bad" : ""); }
    else if(K === "way"){
      const z = waySt(L.T, L.g), k = R.k, { gs, tm } = limW(L), i = gs.indexOf(L.g), un1 = t => C.u === "$" ? "$" + t : C.u ? `${t}\u00a0${C.u}` : t, need = z.rem ? z.n + 1 : z.n, lab = C.look === "dot" ? "In each" : C.look === "line" ? "Shared by" : "Each"; h = stepr("T", "Total", W1(un1(vs(L.T / k))), L.T <= L.g, L.T >= tm(L.g)) + stepr("g", lab, W1(C.look === "line" ? String(L.g) : un1(vs(L.g / k))), i <= 0, i >= gs.length - 1) + `<div class="bigN"><span class="nw">${vs(L.T / k)} ÷ ${vs(L.g / k)} ${eqD(z.Q)}</span></div>` + `<div class="tiles three"><div><small>needed</small><b class="cG">${need}</b></div><div><small>full</small><b class="cG">${z.n}</b></div><div><small>nearest</small><b class="cG">${z.nr}</b></div></div>`;
    } else { const z = lvC(L), g = absQ(z.gap); h = stepr("i", "Fraction", FR(...FR_[L.i]), L.i <= 0, L.i >= FR_.length - 1) + stepr("m", cap(C.all), L.m, L.m <= 1, L.m >= 40) + stepr("dp", "Decimal places", L.dp, L.dp <= 1, L.dp >= 4) + `<div class="bigN">${W1(z.rr.v.toFixed(L.dp))}</div>` + vsay(`One is out by ${small(z.g1)}\u00a0${C.u}. The total is out by ${small(z.gap)}\u00a0${C.u}.`); }
    return h + chalB(L, c && c.h, done);
  }

  /* ---------------- hands on the board ---------------- */
  const endAt = p => (G.ends || []).map(z => ({ z, d:dist(p, z.p) })).filter(x => x.d < Math.max(28, G.u * 2)).sort((a, b) => a.d - b.d).map(x => x.z)[0];
  const winOf = () => { const R = S.R; return S.q.kind === "pair" ? [R.m - R.w, R.m + R.w] : [R.L, R.L + R.W]; }, snapN = v => { const [a, z] = winOf(), st = stN(); return clamp(Math.round(v / st) * st, a, z); };
  function handDown(p){ if(!liveOn()) return false; const z = endAt(p); if(!z) return false; S.drag = { k:z.k, dx:z.p[0] - p[0] }; return true; }
  function handMove(p){ const D = S.drag, L = needLive(), F = G.kF; if(!D || !F) return; L[D.k] = snapN(F.V(p[0] + D.dx)); }
  function handUp(){}
  function handOver(p){ return liveOn() && endAt(p) ? "grab" : ""; }
  function onAct(act, v){
    if(!liveOn()) return; const L = needLive(), d = +v, R = S.R;
    if(act === "N" || act === "A" || act === "B"){ const st = stN(), [a, z] = winOf(), x = d > 0 ? Math.floor(L[act] / st) * st + st : Math.ceil(L[act] / st) * st - st; L[act] = clamp(x, a, z); }
    else if(act === "p") L.p = clamp(L.p + d, R.s, R.p + 1); else if(act === "T") L.T = clamp(L.T + d, L.g, limW(L).tm(L.g)); else if(act === "g"){ const { gs, tm } = limW(L), i = clamp(gs.indexOf(L.g) + d, 0, gs.length - 1); L.g = gs[i]; L.T = clamp(L.T, L.g, tm(L.g)); }
    else if(act === "i") L.i = clamp(L.i + d, 0, FR_.length - 1); else if(act === "m") L.m = clamp(L.m + d, 1, 40); else if(act === "dp") L.dp = clamp(L.dp + d, 1, 4); else if(act === "chal") L.ch = newChal(L);
    draw();
  }
  function dynText(){ return null; }
  return {
      reset(){ lastSvg = ""; REST.clear(); HOLD.clear(); },
      get $(){ return $; },
      get BAD(){ return BAD; },
      get BLU(){ return BLU; },
      get CC(){ return CC; },
      get CH(){ return CH; },
      get CODE(){ return CODE; },
      get COL(){ return COL; },
      get C_(){ return C_; },
      get DEFQ(){ return DEFQ; },
      get DN(){ return DN; },
      get DOT(){ return DOT; },
      get D_(){ return D_; },
      get EQ(){ return EQ; },
      get F1(){ return F1; },
      get FIRST(){ return FIRST; },
      get FN(){ return FN; },
      get FONTS(){ return FONTS; },
      get FR(){ return FR; },
      get FR_(){ return FR_; },
      get G(){ return G; },
      get GR(){ return GR; },
      get G_(){ return G_; },
      get HC(){ return HC; },
      get HIDE(){ return HIDE; },
      get HOLD(){ return HOLD; },
      get IDX(){ return IDX; },
      get J_(){ return J_; },
      get LASTR(){ return LASTR; },
      get LINE(){ return LINE; },
      get LM(){ return LM; },
      get LMIX(){ return LMIX; },
      get LV(){ return LV; },
      get MC(){ return MC; },
      get MINUS(){ return MINUS; },
      get MN(){ return MN; },
      get NB(){ return NB; },
      get NN(){ return NN; },
      get NUM(){ return NUM; },
      get N_(){ return N_; },
      get O(){ return O; },
      get ORD(){ return ORD; },
      get OVS(){ return OVS; },
      get P10(){ return P10; },
      get PCN(){ return PCN; },
      get PN(){ return PN; },
      get PT(){ return PT; },
      get PU(){ return PU; },
      get RAD(){ return RAD; },
      get REST(){ return REST; },
      get REVEAL(){ return REVEAL; },
      get RN(){ return RN; },
      get RV(){ return RV; },
      get S(){ return S; },
      get SENT(){ return SENT; },
      get SET0(){ return SET0; },
      get SG(){ return SG; },
      get SQ(){ return SQ; },
      get ST(){ return ST; },
      get STOP(){ return STOP; },
      get STORE(){ return STORE; },
      get TABS(){ return TABS; },
      get TAG(){ return TAG; },
      get TENS(){ return TENS; },
      get TT(){ return TT; },
      get TW(){ return TW; },
      get UPc(){ return UPc; },
      get UW(){ return UW; },
      get VF(){ return VF; },
      get W1(){ return W1; },
      get WL(){ return WL; },
      get WU(){ return WU; },
      get X_(){ return X_; },
      get Yes(){ return Yes; },
      get absQ(){ return absQ; },
      get absR(){ return absR; },
      get an(){ return an; },
      get asDec(){ return asDec; },
      get askD(){ return askD; },
      get atLev(){ return atLev; },
      get atRest(){ return atRest; },
      get atS(){ return atS; },
      get barP(){ return barP; },
      get blend(){ return blend; },
      get boxAt(){ return boxAt; },
      get boxDim(){ return boxDim; },
      get boxOf(){ return boxOf; },
      get buildSteps(){ return buildSteps; },
      get cand(){ return cand; },
      get cap(){ return cap; },
      get capS(){ return capS; },
      get cardFig(){ return cardFig; },
      get cardParts(){ return cardParts; },
      get cardWrap(){ return cardWrap; },
      get chSt(){ return chSt; },
      get chalB(){ return chalB; },
      get chip(){ return chip; },
      get chips(){ return chips; },
      get chipsOf(){ return chipsOf; },
      get clamp(){ return clamp; },
      get cmpQ(){ return cmpQ; },
      get cmpT(){ return cmpT; },
      get cntT(){ return cntT; },
      get curId(){ return curId; },
      get curveS(){ return curveS; },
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
      get dotBox(){ return dotBox; },
      get dotH(){ return dotH; },
      get dotS(){ return dotS; },
      get dots(){ return dots; },
      get draw(){ return draw; },
      get dtS(){ return dtS; },
      get dynText(){ return dynText; },
      get ease(){ return ease; },
      get easeOf(){ return easeOf; },
      get endAt(){ return endAt; },
      get endD(){ return endD; },
      get eqD(){ return eqD; },
      get eqP(){ return eqP; },
      get eqQ(){ return eqQ; },
      get eqS(){ return eqS; },
      get esc(){ return esc; },
      get exD(){ return exD; },
      get exact(){ return exact; },
      get f1(){ return f1; },
      get fH(){ return fH; },
      get facs(){ return facs; },
      get five(){ return five; },
      get fracS(){ return fracS; },
      get fracW(){ return fracW; },
      get frame(){ return frame; },
      get fx(){ return fx; },
      get gBtn(){ return gBtn; },
      get gcd(){ return gcd; },
      get goS(){ return goS; },
      get grows(){ return grows; },
      get handDown(){ return handDown; },
      get handMove(){ return handMove; },
      get handOver(){ return handOver; },
      get handUp(){ return handUp; },
      get hdlS(){ return hdlS; },
      get hex3(){ return hex3; },
      get hitB(){ return hitB; },
      get idAt(){ return idAt; },
      get inp(){ return inp; },
      get isHex(){ return isHex; },
      get isInt(){ return isInt; },
      get isS(){ return isS; },
      get keepX(){ return keepX; },
      get lastC(){ return lastC; },
      get lastL(){ return lastL; },
      get lastStep(){ return lastStep; },
      get lastSvg(){ return lastSvg; },
      get layoutBoard(){ return layoutBoard; },
      get lcm(){ return lcm; },
      get leftM(){ return leftM; },
      get lerp(){ return lerp; },
      get lerp2(){ return lerp2; },
      get limW(){ return limW; },
      get linS(){ return linS; },
      get lineAt(){ return lineAt; },
      get listAnd(){ return listAnd; },
      get live(){ return live; },
      get liveAt(){ return liveAt; },
      get liveCard(){ return liveCard; },
      get liveD(){ return liveD; },
      get liveOn(){ return liveOn; },
      get lnS(){ return lnS; },
      get lvC(){ return lvC; },
      get lw(){ return lw; },
      get makeQ(){ return makeQ; },
      get met(){ return met; },
      get mixAdd(){ return mixAdd; },
      get mixC(){ return mixC; },
      get mixV(){ return mixV; },
      get mixW(){ return mixW; },
      get mk1(){ return mk1; },
      get mkChain(){ return mkChain; },
      get mkOne(){ return mkOne; },
      get mkPair(){ return mkPair; },
      get mkUse(){ return mkUse; },
      get mkWay(){ return mkWay; },
      get money(){ return money; },
      get mxH(){ return mxH; },
      get needLive(){ return needLive; },
      get neg(){ return neg; },
      get newChal(){ return newChal; },
      get nice(){ return nice; },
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
      get nwj(){ return nwj; },
      get okQ(){ return okQ; },
      get onAct(){ return onAct; },
      get onLine(){ return onLine; },
      get onStepDone(){ return onStepDone; },
      get onVote(){ return onVote; },
      get oneText(){ return oneText; },
      get optsL(){ return optsL; },
      get outcomeOf(){ return outcomeOf; },
      get ovFor(){ return ovFor; },
      get pChain(){ return pChain; },
      get pN(){ return pN; },
      get pOne(){ return pOne; },
      get pPair(){ return pPair; },
      get pUse(){ return pUse; },
      get pWay(){ return pWay; },
      get partN(){ return partN; },
      get partW(){ return partW; },
      get pctT(){ return pctT; },
      get pg(){ return pg; },
      get pgS(){ return pgS; },
      get pick(){ return pick; },
      get pickN(){ return pickN; },
      get plS(){ return plS; },
      get place(){ return place; },
      get plain(){ return plain; },
      get plotAt(){ return plotAt; },
      get qSig(){ return qSig; },
      get r6(){ return r6; },
      get rat(){ return rat; },
      get ratH(){ return ratH; },
      get ratT(){ return ratT; },
      get rawS(){ return rawS; },
      get readNum(){ return readNum; },
      get rectH(){ return rectH; },
      get reduceMotion(){ return reduceMotion; },
      get renderBoard(){ return renderBoard; },
      get renderOverlay(){ return renderOverlay; },
      get renderSprite(){ return renderSprite; },
      get resFor(){ return resFor; },
      get rightA(){ return rightA; },
      get rnd(){ return rnd; },
      get rnd2(){ return rnd2; },
      get rodS(){ return rodS; },
      get roomK(){ return roomK; },
      get runStep(){ return runStep; },
      get rv(){ return rv; },
      get save(){ return save; },
      get sayIt(){ return sayIt; },
      get sceneAt(){ return sceneAt; },
      get sceneRaw(){ return sceneRaw; },
      get seg(){ return seg; },
      get setChips(){ return setChips; },
      get setTab(){ return setTab; },
      get shufBy(){ return shufBy; },
      get shuffle(){ return shuffle; },
      get signed(){ return signed; },
      get small(){ return small; },
      get snapN(){ return snapN; },
      get stChain(){ return stChain; },
      get stN(){ return stN; },
      get stOne(){ return stOne; },
      get stOther(){ return stOther; },
      get stPair(){ return stPair; },
      get stSwap(){ return stSwap; },
      get stUse(){ return stUse; },
      get stWay(){ return stWay; },
      get stepr(){ return stepr; },
      get stepsFor(){ return stepsFor; },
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
      get un(){ return un; },
      get uni(){ return uni; },
      get unit2(){ return unit2; },
      get val(){ return val; },
      get verdict(){ return verdict; },
      get vs(){ return vs; },
      get vsay(){ return vsay; },
      get wN(){ return wN; },
      get wake(){ return wake; },
      get waySt(){ return waySt; },
      get wholeS(){ return wholeS; },
      get winOf(){ return winOf; }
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
  } catch(e){ if(window.__FRQ_DEBUG__) console.error(e); out = ""; }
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

/* =====================================================================
   COMPARE AND ORDER (cm) — the highest common factor, equivalent
   fractions, simplest form, mixed numbers and decimals, which is bigger
   and why, and numbers of every kind on one number line. From Which Is
   Bigger? NESA dot points 1 to 5, 16, 21 and 22.
   ===================================================================== */
const HCFX = [["Two ropes are", "m", "rope"], ["Two ribbons are", "cm", "ribbon"], ["Two planks are", "cm", "plank"]];
const hcfPair = level => { const [g0, g1, top] = { sweet:[2, 6, 24], mild:[4, 9, 48], medium:[6, 12, 72], spicy:[8, 15, 108] }[level]; for(let i = 0; i < 900; i++){ const g = rnd(g0, g1), p = rnd(2, 4), q = rnd(p + 1, 7); if(prop(p, q) && g * q <= top) return [g * p, g * q, g]; } return [12, 18, 6]; };
function cmRope(level){
  const [a, b, g] = hcfPair(level), c = rnd(0, 2), [w, u, o] = HCFX[c], cf = facs(a).filter(x => b % x === 0);
  return NUMQ({ cat:"cm-fac", key:"rope", q:`${w} ${a} ${u} and ${b} ${u} long. You cut both into pieces of the same length, with nothing left over. What is the <b>longest</b> the pieces can be?`, ...wbQ({ kind:"hcf", a, b, c }, { start:"fit", stop:"fit", view:VIEW.wb }), calc:false,
    why:() => `These lengths fit both: ${listAnd(cf.map(String))}. The longest is ${g} ${u}. ${g} is the <b>highest common factor</b> of ${a} and ${b}.` },
    [Fn(g, { unit:u, int:1 }, cf.filter(x => x < g).map(x => [x, `${x} ${u} pieces do fit both. But longer pieces fit too.`]).concat([[b - a, `${b - a} ${u} is how much longer one ${o} is. Do ${b - a} ${u} pieces fit ${a} ${u} exactly?`], [lcm(a, b), `The pieces are cut from the ${o}s, so they can’t be longer than them.`], [a, `A ${a} ${u} piece fits one ${o}, but not the other.`]].filter(z => a % z[0] || b % z[0])))], "@0@");
}
function cmCut(level){
  const [n, d] = frR(2, 5), k = rnd(2, d > 3 ? 3 : 4), N = n * k, D = d * k;
  return NUMQ({ cat:"cm-same", key:"cut", q:`${fH(n, d)} of this bar is shaded. Now cut <b>every</b> part into ${k}. What fraction is shaded, counted in the new parts?`, pic:barsQ([{ n, d }], { aria:`A bar cut into ${d} parts with ${n} shaded` }), ...wbQ({ kind:"cut", n, d, k }, { start:"cut", stop:"cut", view:VIEW.wb }), calc:false,
    why:() => `Every part turns into ${k}. So there are ${d} × ${k} = ${D} parts, and ${n} × ${k} = ${N} of them are shaded: ${fH(N, D)}. It is the same amount as ${fH(n, d)}.` },
    [Fq(rat(n, d), { noW:true, den:D, denN:"That is the same amount. Count the new, smaller parts.", slips:[[rat(n, D), `The shaded ${n === 1 ? "part is" : "parts are"} cut up as well.`], [rat(n + k, d + k), `Every part turns into ${k}. That is ${k} <b>times</b> as many, not ${k} more.`], [rat(N, d), "All of the parts are cut, not only the shaded ones."], [rat(N, D - N), "Count all of the parts for the bottom number, shaded or not."]] })], "@0@");
}
function cmShade(level){
  const [n, d] = frR(2, level === "sweet" ? 5 : 8, (n, d) => d > 2 || level === "sweet"), k = rnd(2, level === "sweet" ? Math.floor(15 / d) : Math.floor(24 / d)), D = d * k, N = n * k;
  return BDQ({ cat:"cm-same", key:"shade", q:`Shade ${fH(n, d)} of this bar.`, ...wbQ({ kind:"miss", n, d, D, want:"top" }, { start:"k", stop:"top", view:VIEW.wb }), sideBy:false, why:() => `${D} parts make ${d} equal groups of ${k}, so ${pN(1, d)} is ${k} parts. ${fH(n, d)} is ${n} × ${k} = ${N} parts: ${fH(N, D)}.` },
    { mode:"bar", d:D, sol:upTo(N), chk:c => c === N || (c === n ? `You shaded ${n} parts. But ${fH(n, d)} means ${n} out of every ${d} parts.` : c === D - N ? `That is what should be left over.` : `You shaded ${c} of the ${D} parts. Think of the bar in ${d} equal groups.`) });
}
function cmTop(level){
  const same = half(), z = (() => { for(;;){ if(same){ const d = rnd(5, 12), a = rnd(1, d - 1), b = rnd(1, d - 1); if(a !== b) return [[a, d], [b, d]]; } else { const n = rnd(1, 5), a = rnd(n + 1, 12), b = rnd(n + 1, 12); if(a !== b) return [[n, a], [n, b]]; } } })(), [A, B] = z, w = A[0] * B[1] > B[0] * A[1] ? 0 : 1, big = z[w], sm = z[1 - w];
  return FORMQ({ cat:"cm-big", key:"top" + same, q:`Which is bigger, ${fH(...A)} or ${fH(...B)}?`, pic:barsQ(z.map((f, i) => ({ n:f[0], d:f[1], no:true, lab:FN(...f), c:i ? COLF.b : COLF.a })), { aria:`Two bars of the same length, cut into ${A[1]} and ${B[1]} parts, not shaded` }), ...wbQ({ kind:"cmp", A, B }, { start:"quick", stop:"quick", view:VIEW.wb }), same:false,
    why:() => same ? `Both are in ${partsW(A[1])}, and ${big[0]} of them is more than ${sm[0]}. So ${fH(...big)} is bigger.` : `It is ${A[0] === 1 ? "one part" : `${wordN(A[0])} parts`} of each bar. ${cap(partsW(big[1]))} are bigger than ${partsW(sm[1])}, because the bar is cut into fewer of them. So ${fH(...big)} is bigger.` },
    [rowPick("The bigger one is", [[fH(...big)], [fH(...sm), "Think of shading each bar. Which one has more shaded?"]]), rowPick("Because", same ? [["the parts are the same size, and there are more of them"], [`${big[0]} is closer to ${big[1]} than to 0`, "That doesn’t compare the two fractions."], ["the bigger the bottom number, the bigger the fraction", "The bottom numbers are the same here."]] : [[`${partsW(big[1])} are bigger parts than ${partsW(sm[1])}`], [`${sm[1]} is more than ${big[1]}, so its parts are bigger`, `Look at the bars. Cutting into ${sm[1]} makes smaller parts than cutting into ${big[1]}.`], ["they both have the same top number, so they are equal", "The same number of parts, yes. But the parts are not the same size."]])]);
}
function cmMixed(level){
  for(let i = 0; i < 400; i++){ const d = rnd(2, level === "sweet" ? 6 : 8), w = rnd(1, level === "sweet" ? 2 : 3), r = rnd(1, d - 1), n = w * d + r; if(!prop(r, d) || n > 23) continue; const W = w + 1;
    return NUMQ({ cat:"cm-mix", key:"mixed", q:`How many bars are shaded? Write it as a mixed number.`, pic:barsQ([{ n, d, W }], { h:46, aria:`${W} bars, each cut into ${d} parts. ${n} parts are shaded` }), same:false, ...wbQ({ kind:"mix", n, d }, { start:"whole", stop:"left", view:VIEW.wb }), calc:false,
      why:() => `${pN(n, d)} are shaded: ${fH(n, d)}. ${w * d} of them fill ${w === 1 ? "1 whole bar" : `${w} whole bars`}, and ${pN(r, d)} ${isA(r)} left. So ${fH(n, d)} = ${wH(w, r, d)}.` },
      [Fq(rat(n, d), { mixd:true, slips:[[rat(n, d * W), `One whole is <b>one</b> bar, which is ${d} parts, not all ${d * W}.`], [rat(w * d + d - r, d), "Count the part of the last bar that is shaded, not the part that is left."], [Rq(n), `That is how many parts are shaded. ${d} of them make one bar.`], [Rq(W), "The last bar isn’t full."]] })], "@0@"); } return null;
}
function cmHalf(level){
  const L = [], seen = {}, add = (n, d) => { const k = Math.sign(2 * n - d); if((seen[k] || 0) >= 2 || L.some(z => z[0] === n && z[1] === d) || L.some(z => z[1] === d)) return; seen[k] = (seen[k] || 0) + 1; L.push([n, d, k]); }; const e = rnd(2, 6); add(e, 2 * e); for(let i = 0; i < 300 && L.length < 4; i++){ const d = rnd(5, level === "sweet" ? 12 : 15), k = pick([-1, 1]), n = d % 2 ? (d + k) / 2 : d / 2 + k; if(n > 0) add(n, d); } if(L.length < 4) return null; L.sort(() => Math.random() - .5);
  return SORTQ({ cat:"cm-big", key:"half", keep:true, q:`Is each one less than ${fH(1, 2)}, equal to ${fH(1, 2)} or more than ${fH(1, 2)}?`, nudge:"Compare the top number with half of the bottom number.", why:() => `Compare the top with half of the bottom. ${L.map(([n, d, k]) => `${fH(n, d)}: half of ${d} is ${vs(d / 2)}, and ${n} is ${k ? k < 0 ? "less" : "more" : "the same"}.`).join(" ")}` }, L.map(([n, d, k]) => [fH(n, d), k < 0 ? "l" : k ? "m" : "e"]), [["l", "Less"], ["e", "Equal"], ["m", "More"]]);
}
/* numbers to put on a line. small: a mark every so often, snap: they stop on the marks */
function cmPlace(level){
  if(level === "sweet"){ const d = rnd(3, 6), W = d < 5 ? 2 : 1, z = []; for(let i = 0; i < 99 && z.length < 2; i++){ const n = rnd(1, d * W - 1); if(n % d && prop(n % d, d) && !z.some(x => Math.abs(x - n) < 2)) z.push(n); } if(z.length < 2) return null; const X = z.map(n => n > d ? MN(1, n - d, d) : FN(n, d));
    return BDQ({ cat:"cm-line", key:"place", q:`Put ${listAnd(X.map(nmH))} on the number line.`, why:() => `Each whole is cut into ${d} equal spaces, so each space is ${fH(1, d)}. ${X.map(x => `${nmH(x)} is ${x.k === "m" ? `${x.n} ${x.n === 1 ? "space" : "spaces"} past 1` : `${x.n} ${x.n === 1 ? "space" : "spaces"} from 0`}.`).join(" ")}` }, { mode:"line", X, a:0, b:W, small:1 / d, snap:1 / d, whyX:(i, v) => { const n = Math.round(v * d); return `You put ${nmH(X[i])} ${n} ${n === 1 ? "space" : "spaces"} from 0. Count the spaces, not the marks.`; } }); }
  if(level === "mild"){ const t = pick([[MN(1, 3, 4), DN("0.5"), .25], [MN(1, 1, 4), DN("0.75"), .25], [FN(7, 4), DN("1.25"), .25], [MN(1, 1, 2), DN("0.8"), .1], [FN(2, 5), DN("1.3"), .1], [MN(1, 3, 5), DN("0.9"), .1], [FN(1, 2), PCN("120"), .1], [FN(9, 5), PCN("30"), .1], [MN(1, 1, 5), PCN("70"), .1], [FN(3, 5), DN("1.4"), .1], [FN(5, 4), PCN("50"), .25], [MN(1, 7, 10), DN("0.2"), .1]]), X = shuffle([t[0], t[1]]), s = t[2];
    return BDQ({ cat:"cm-line", key:"place", q:`Put ${listAnd(X.map(nmH))} on the number line.`, why:() => `Each small space is ${s === .25 ? `${fH(1, 4)}, or 0.25` : "0.1"}. ${X.map(x => `${nmH(x)} is ${x.k === "d" ? Math.round(x.q.v / s) + ` of them` : `${dH(x.q)}`}.`).join(" ")}` }, { mode:"line", X, a:0, b:2, small:s, snap:s, whyX:(i, v) => `You put ${nmH(X[i])} at ${vs(r6(v))}. One small space is ${vs(s)}.` }); }
  /* medium: below zero as well, with marks at the wholes and the halves only. Near enough is right */
  const P = pick([[FN(-3, 4), DN("0.4")], [DN("-0.3"), FN(3, 4)], [FN(-1, 4), DN("-0.8")], [DN("-1.2"), FN(-2, 3)], [MN(1, 1, 4, true), DN("-0.7")], [FN(-9, 5), FN(1, 5)], [DN("-1.75"), FN(-1, 3)], [FN(-1, 5), PCN("80")], [MN(1, 2, 3, true), FN(-3, 10)], [DN("-0.1"), FN(-7, 4)], [FN(-4, 3), PCN("25")], [DN("-0.6"), FN(-1, 10)]]), X = shuffle(P);
  return BDQ({ cat:"cm-line", key:"placeN", q:`Put ${listAnd(X.map(nmH))} on the number line. Close is good enough.`, why:() => X.map(x => `${nmH(x)} is ${x.q.v < 0 ? "to the left of 0" : "to the right of 0"}, ${x.k === "d" ? "" : `${dH(rat(Math.abs(x.q.n), x.q.d)).replace(/(\d\.\d\d)\d+/, "$1")} `}${x.k === "d" ? vs(Math.abs(x.q.v)) + " " : ""}away from it.`).join(" ") }, { mode:"line", X, a:-2, b:1, small:.5, tol:.09, whyX:(i, v) => Math.sign(v) !== Math.sign(X[i].q.v) && Math.abs(v) > .02 ? `${nmH(X[i])} is ${X[i].q.v < 0 ? "less" : "more"} than 0.` : `${nmH(X[i])} is ${Math.abs(X[i].q.v) > Math.abs(v) ? "further from" : "closer to"} 0 than that.` });
}
function cmSquare(level){
  const eq = Math.random() < .2, t = rnd(2, 8), h = eq ? t * 10 : (() => { for(;;){ const x = rnd(11, 89); if(x % 10 && Math.abs(x - t * 10) < 26 && x !== t * 10) return x; } })(), a = `0.${t}`, b = eq ? `0.${t}0` : `0.${h}`, big = eq ? 2 : t * 10 > h ? 0 : 1, sw = half(), P = [{ n:t * 10, f:COLF.aF, lab:a }, { n:h, f:COLF.bF, lab:b }]; if(sw) P.reverse(); const [x, y] = P;
  return FORMQ({ cat:"cm-dec", key:"sq", q:`Each big square is 1, cut into 100 small squares. Which is bigger, ${a} or ${b}?`, pic:hundQ(P.map(p => Object.assign({}, p))), same:false, why:() => `${a} is ${t} columns of 10: ${t * 10} small squares. ${b} is ${h} small squares. ${eq ? "They are the same amount: 10 hundredths make 1 tenth." : `So ${big ? b : a} is bigger.`}` },
    [rowF(`Small squares shaded for ${x.lab}`, Fn(x.n, {}, [[+x.lab.slice(2), x.n === +x.lab.slice(2) ? "" : `${x.lab} is ${x.lab.slice(2)} whole columns. How many small squares is that?`]].filter(z => z[1]))), rowF(`Small squares shaded for ${y.lab}`, Fn(y.n, {}, [[+y.lab.slice(2), y.n === +y.lab.slice(2) ? "" : `${y.lab} is ${y.lab.slice(2)} whole columns. How many small squares is that?`]].filter(z => z[1]))), rowOrd("The bigger one is", [[a, "Look at which square has more shaded."], [b, "Look at which square has more shaded."], ["they are equal", "Count the small squares in each."]], big)]);
}
function cmArrow(level){
  const d = rnd(3, 8), W = d <= 5 && half() ? 2 : 1, n = (() => { for(;;){ const x = rnd(1, d * W - 1); if(x % d && prop(x % d, d)) return x; } })(), v = rat(n, d);
  return NUMQ({ cat:"cm-line", key:"arrow", q:"What number is the arrow pointing to?", pic:lineQ({ a:0, b:W, small:1 / d, arrow:[n / d], aria:`A number line from 0 to ${W}. Each whole is cut into ${d} equal spaces. The arrow is ${n} spaces from 0` }), calc:false,
    why:() => `There are ${d} equal spaces between 0 and 1, so each one is ${fH(1, d)}. The arrow is ${n} ${n === 1 ? "space" : "spaces"} along: ${fH(n, d)}${n > d ? ` = ${vH(v)}` : ""}.` },
    [Fq(v, { slips:[[rat(n + 1, d + 1), "Count the spaces between the marks, not the marks."], [rat(n, d + 1), `Count the spaces between 0 and 1, not the marks.`], [rat(n, d - 1), `Count the spaces between 0 and 1 again.`], W > 1 ? [rat(n, d * W), `One whole is from 0 to 1, not from 0 to ${W}.`] : null, W > 1 && n > d ? [rat(n - d, d), "The arrow is past 1."] : null, [rat(d * W - n, d), "Count from 0, not from the other end."], [Rq(n), `The arrow is between ${Math.floor(v.v)} and ${Math.floor(v.v) + 1}.`]] })], "@0@");
}
/* cards in order: the tool’s own sets, and sets with the same tops or the same bottoms */
function cmOrd(level){
  let L = null, o = {}, tip = "";
  if(level === "sweet" && Math.random() < .55){ const top = half(), a = rnd(1, 3), S4 = shuffle([...Array(9).keys()].map(i => i + 2).filter(x => top ? x > a : x < 11)).slice(0, 4); L = top ? S4.map(x => FN(a, x)) : (() => { const D = rnd(7, 12); return shuffle([...Array(D - 1).keys()].map(i => i + 1)).slice(0, 4).map(n => FN(n, D)); })(); tip = top ? `The tops are the same, so it is about the size of the parts. The more parts one whole is cut into, the smaller they are.` : `The bottoms are the same, so the parts are the same size. Count how many there are.`; }
  else { const q = WB.atLev(4, LVE[level], 1); L = q.L; o = wbQ(q, { start:"place", stop:"place", after:level !== "sweet" && level !== "mild", view:VIEW.wb }); tip = "Write them all the same way, or think about where each one goes on a number line."; }
  if(L.some((x, i) => L.some((y, j) => j < i && sameQ(x.q, y.q))) && level !== "spicy") return null; const s = L.slice().sort((a, b) => a.q.v - b.q.v);
  return BDQ(Object.assign({ cat:"cm-ord", key:"ord", q:`Put them in order. Click the <b>smallest</b> first.${s.some((z, i) => i && sameQ(z.q, s[i - 1].q)) ? " Two of them are equal, so either of those can go first." : ""}`, why:() => `${tip} ${s.map((z, i) => (i ? sameQ(z.q, s[i - 1].q) ? " = " : " &lt; " : "") + nmH(z)).join("")}.${L.some(z => z.q.v < 0) ? " Below zero, the further from 0, the smaller." : ""}` }, o), { mode:"ord", L:shuffle(L) });
}

/* ---------- Mild ---------- */
function cmHcf(level){
  const [a, b, g] = hcfPair(level), S2 = rat(a, b), cf = facs(a).filter(x => b % x === 0);
  return FORMQ({ cat:"cm-fac", key:"hcf", q:`Use the highest common factor to write ${fH(a, b)} in its simplest form.`, ...wbQ({ kind:"hcf", a, b, c:0 }, { start:"fit", stop:"fit", view:VIEW.wb }), why:() => `The common factors are ${listAnd(cf.map(String))}, and the highest is ${g}. ${a} ÷ ${g} = ${S2.n} and ${b} ÷ ${g} = ${S2.d}, so ${fH(a, b)} = ${fH(S2.n, S2.d)}.` },
    [rowF(`HCF of ${a} and ${b}`, Fn(g, {}, cf.filter(x => x < g).map(x => [x, `${x} goes into both. A bigger number does too.`]).concat([[lcm(a, b), "That is the lowest common <b>multiple</b>. A factor goes <b>into</b> both numbers."]]))), rowF(`${fH(a, b)} in simplest form`, Fq(S2, { noW:true, simp:true, slips:[[rat(a - g, b - g), `Divide the top and the bottom by ${g}. Don’t take ${g} away.`]] }))]);
}
function cmJoin(level){
  const [n, d] = frR(2, level === "mild" ? 6 : 9), g = rnd(2, level === "mild" ? Math.floor(24 / d) : Math.floor(48 / d)), N = n * g, D = d * g;
  return NUMQ({ cat:"cm-simp", key:"join", q:`Write ${fH(N, D)} in its simplest form.`, pic:D <= 24 ? barsQ([{ n:N, d:D }], { aria:`A bar cut into ${D} parts with ${N} shaded` }) : "", ...wbQ({ kind:"join", n:N, d:D }, { start:"grp", stop:"grp", view:VIEW.wb }), calc:false, why:() => `Join the parts in groups of ${g}: ${N} ÷ ${g} = ${n} and ${D} ÷ ${g} = ${d}. So ${fH(N, D)} = ${fH(n, d)}, and nothing but 1 goes into both ${n} and ${d}.` },
    [Fq(rat(n, d), { noW:true, simp:true, slips:[N > g ? [rat(N - g, D - g), "Divide both by the same number. Taking the same number away changes the amount."] : null, [rat(n, D), "Divide the bottom as well."], [rat(N, d), "Divide the top as well."], [rat(d, n), "The top is how many parts are shaded."]] })], "@0@");
}
function cmMiss(level){
  const top = Math.random() < .7, [n, d] = frR(3, level === "mild" ? 6 : 9), k = rnd(3, level === "mild" ? 5 : 7), D = d * k, N = n * k, ans = top ? N : D;
  return NUMQ({ cat:"cm-same", key:"miss" + top, q:"What is the missing number?", ...wbQ({ kind:"miss", n, d, D, want:"top" }, { start:"k", stop:"k", view:VIEW.wb, after:!top }), calc:false, why:() => `${top ? `${d} × ${k} = ${D}, so the top is multiplied by ${k} as well: ${n} × ${k} = ${N}.` : `${n} × ${k} = ${N}, so the bottom is multiplied by ${k} as well: ${d} × ${k} = ${D}.`} ${fH(n, d)} = ${fH(N, D)}.` },
    [Fn(ans, { al:"The missing number" }, top ? [[n + D - d, `${d} to ${D} is ${D - d} more, but the amount only stays the same when you <b>multiply</b> both.`], [n, "If the parts are smaller, you need more of them."], [k, `That is how many each part is cut into. How many are shaded?`]] : [[d + N - n, `${n} to ${N} is ${N - n} more, but the amount only stays the same when you <b>multiply</b> both.`], [d, "There are more parts now, so they must be smaller."], [k, "That is what both are multiplied by."]])], `${FR(n, d)} = ${top ? FRB("@0@", D) : FRB(N, "@0@")}`);
}
function cmMult(level){
  for(let i = 0; i < 900; i++){ const [n, d] = frR(3, 9), k = rnd(2, Math.floor(24 / d)), D = d * k, m = n * k + pick([-1, 1, 1, -2, 2]); if(k < 2 || m < 1 || m >= D || !prop(m, D) || WB.wayOf([n, d], [m, D]) !== "den") continue; const N = n * k, big = N > m ? [n, d] : [m, D], sm = N > m ? [m, D] : [n, d], sw = half();
    return FORMQ({ cat:"cm-big", key:"mult", q:`Which is bigger, ${sw ? `${fH(n, d)} or ${fH(m, D)}` : `${fH(m, D)} or ${fH(n, d)}`}? Make the parts the same size first.`, ...wbQ({ kind:"cmp", A:[n, d], B:[m, D] }, { only:["to"], start:"to", stop:"to", view:VIEW.wb }), why:() => `Cut each ${partN(d, 1)} into ${k}: ${fH(n, d)} = ${fH(N, D)}. Then ${fH(N, D)} is ${N > m ? "more" : "less"} than ${fH(m, D)}, so ${fH(...big)} is bigger.` },
      [{ lab:`${fH(n, d)} = ${FRB("?", D)}. The missing number`, field:Fn(N, { al:"The missing number" }, [[n + D - d, "Multiply the top and the bottom by the same number."], [n, "The parts are smaller now, so you need more of them."]]) }, rowPick("The bigger one is", [[fH(...big)], [fH(...sm), "Compare them in the same parts."]])]); } return null;
}
const WAYT = {
  half:(A, B) => { const [u, v] = 2 * A[0] > A[1] ? [A, B] : [B, A]; return [`${fH(...u)} is more than a half, and ${fH(...v)} is less than a half`, u]; },
  one:(A, B) => { const g = A[1] - A[0], [u, v] = A[1] > B[1] ? [A, B] : [B, A]; return [`each is ${g === 1 ? "one part" : `${wordN(g)} parts`} short of 1, and ${partN(u[1], 2)} are smaller than ${partN(v[1], 2)}`, u]; },
  top:(A, B) => { const [u, v] = A[1] < B[1] ? [A, B] : [B, A]; return [`the tops are the same, and ${partN(u[1], 2)} are bigger than ${partN(v[1], 2)}`, u]; }
};
function cmpPair(way, lo, hi, x){ for(let i = 0; i < 9000; i++){ const a = frR(lo, hi), b = frR(lo, hi); if(a[1] === b[1] || a[0] * b[1] === b[0] * a[1]) continue; if(WB.wayOf(a, b) === way && (!x || x(a, b))) return [a, b]; } return null; }
function cmOne(level){ const p = cmpPair("one", 3, 12, a => a[1] - a[0] === 1); if(!p) return null; const [A, B] = p, [r, u] = WAYT.one(A, B), v = u === A ? B : A;
  return FORMQ({ cat:"cm-big", key:"one", q:`Which is bigger, ${fH(...A)} or ${fH(...B)}?`, pic:barsQ([A, B].map((f, i) => ({ n:f[0], d:f[1], lab:FN(...f), no:true, c:i ? COLF.b : COLF.a })), { aria:"Two bars of the same length, not shaded" }), same:false, ...wbQ({ kind:"cmp", A, B }, { start:"quick", stop:"quick", view:VIEW.wb }), why:() => `Both are one part short of 1. ${cap(partN(u[1], 2))} are smaller parts than ${partN(v[1], 2)}, so ${fH(...u)} has less missing. It is bigger.` },
    [rowPick("The bigger one is", [[fH(...u)], [fH(...v), "How much is missing from each one?"]]), rowPick("Because", [["it has less missing: its missing part is smaller"], ["they are both one part short of 1, so they are equal", "One part each, yes. But the missing parts are not the same size."], [`${v[1]} is less than ${u[1]}, so it is less`, "The bottom number alone doesn’t say how much there is."]])]); }
function cmDecL(level){
  const [sh, lg, p] = level === "mild" ? (() => { for(;;){ const t = rnd(2, 9), h = rnd(11, 98); if(h % 10 && h !== t * 10 && Math.abs(h - t * 10) < 45) return [`0.${t}`, `0.${h}`, 100]; } })() : (() => { for(;;){ const t = rnd(12, 97), h = t * 10 + pick([-1, 1]) * rnd(1, 9); if(t % 10 && h % 10) return [`0.${t}`, `0.${h}`, 1000]; } })(), s = Math.round(+sh * p), l = Math.round(+lg * p), big = s > l ? sh : lg, sm = s > l ? lg : sh, sw = half(), raw = +sh.slice(2);
  return FORMQ({ cat:"cm-dec", key:"decL", q:`Which is bigger, ${sw ? `${sh} or ${lg}` : `${lg} or ${sh}`}? Count both in ${partsW(p)}.`, ...wbQ({ kind:"dec", A:sh, B:lg }, { start:"unit", stop:"unit", view:VIEW.wb }), why:() => `${sh} is ${s} ${partsW(p)}, and ${lg} is ${l} ${partsW(p)}. So ${big} is bigger.` },
    [rowF(`${sh} is how many ${partsW(p)}?`, Fn(s, {}, [[raw, `${raw} ${partsW(p / 10)} is ${raw * 10} ${partsW(p)}: each ${partN(p / 10, 1)} is 10 ${partsW(p)}.`]])), rowF(`${lg} is how many ${partsW(p)}?`, Fn(l, {}, [])), rowPick("The bigger one is", [[big], [sm, "Compare the two counts."]])]);
}
function cmImp(level){
  for(let i = 0; i < 300; i++){ const d = rnd(3, level === "mild" ? 6 : 9), w = rnd(2, level === "mild" ? 4 : 5), n = rnd(1, d - 1); if(!prop(n, d)) continue; const N = w * d + n;
    return FORMQ({ cat:"cm-mix", key:"imp", q:`Write ${wH(w, n, d)} as one fraction, with no whole number in front.`, ...wbQ({ kind:"unmix", w, n, d }, { start:"wh", stop:"add", view:VIEW.wb }), why:() => `Each whole is ${d} ${partsW(d)}, so ${w} wholes are ${w} × ${d} = ${w * d}. Then ${w * d} + ${n} = ${N}: ${wH(w, n, d)} = ${fH(N, d)}.` },
      [rowF(`${cap(partsW(d))} in ${w} wholes`, Fn(w * d, {}, [[w + d, `Each whole is ${d} ${partsW(d)}. How many in ${w} of them?`], [d, "That is how many are in 1 whole."]])), rowF(`${wH(w, n, d)} as one fraction`, Fq(rat(N, d), { noW:true, imp:true, slips:[[rat(w * n + d, d), `Cut up the wholes first: ${w} × ${d}.`], [rat(w + n, d), `The ${w} is ${w} wholes, not ${w} ${partsW(d)}.`], [rat(N, w * d), `The parts are still ${partsW(d)}.`], [rat(w * d, d), `Don’t forget the ${pN(n, d)}.`], [rat(w * n, d), `Count the ${partsW(d)} in the wholes, then add the ${pN(n, d)}.`]] }))]); } return null;
}
function cmEqual(level){
  const [n, d] = frR(2, 6), v = n / d, T = [], ks = shuffle([2, 3, 4, 5, 6, 10]).filter(k => d * k <= 60), add = (a, b, e, why) => { if(a > 0 && a < b && !T.some(t => t[0] === a && t[1] === b) && (Math.abs(a / b - v) < 1e-9) === e) T.push([a, b, e, why]); };
  add(n * ks[0], d * ks[0], true, `× ${ks[0]}`); add(n * ks[1], d * ks[1], true, `× ${ks[1]}`); const j = rnd(2, 5); add(n + j, d + j, false, `${j} was added to both. That changes the amount`); add(n * ks[2], d * (ks[2] + 1), false, `the top is × ${ks[2]}, and the bottom is × ${ks[2] + 1}`); add(n * 2, d, false, "only the top is × 2"); const L = shuffle(T.slice(0, 2).concat(shuffle(T.slice(2)).slice(0, 2))); if(L.length < 4 || L.filter(z => z[2]).length !== 2) return null;
  return SORTQ({ cat:"cm-same", key:"equal", keep:true, q:`Which of these are the same amount as ${fH(n, d)}?`, nudge:"The top and the bottom have to be multiplied by the same number.", why:() => L.map(([a, b, e, w]) => `${fH(a, b)}: ${e ? `both are ${w}, so it is equal` : w}.`).join(" ") }, L.map(([a, b, e]) => [fH(a, b), e ? "y" : "n"]), [["y", "Equal"], ["n", "Not equal"]]);
}

/* ---------- Medium ---------- */
function cmDen(level){
  const p = cmpPair("den", 3, 12, (a, b) => { const L = lcm(a[1], b[1]); return L !== a[1] && L !== b[1] && L <= 60 && Math.abs(a[0] / a[1] - b[0] / b[1]) < .2; }); if(!p) return null; const [A, B] = p, L = lcm(A[1], B[1]), na = A[0] * L / A[1], nb = B[0] * L / B[1], big = na > nb ? A : B, sm = na > nb ? B : A;
  return FORMQ({ cat:"cm-big", key:"den", q:`Which is bigger, ${fH(...A)} or ${fH(...B)}?`, ...wbQ({ kind:"cmp", A, B }, { only:["parts"], start:"parts", stop:"parts", view:VIEW.wb }), why:() => `${L} parts work for both. ${fH(...A)} = ${fH(na, L)} and ${fH(...B)} = ${fH(nb, L)}, so ${fH(...big)} is bigger.` },
    [rowF("How many equal parts would work for both?", F(L, { test:r => r.frac || !isInt(r.x) || r.x < 1 ? "It has to be a whole number of parts." : r.x % A[1] === 0 && r.x % B[1] === 0 ? true : r.x === A[1] + B[1] ? `You can’t cut ${partsW(A[1])} into ${partsW(r.x)}. The number has to be a multiple of both.` : `${r.x % A[1] ? cap(partsW(A[1])) : cap(partsW(B[1]))} can’t be cut into ${partsW(r.x)}. It has to be a multiple of both ${A[1]} and ${B[1]}.` })), rowPick("The bigger one is", [[fH(...big)], [fH(...sm), "Write both in the same parts, then compare the tops."]])]);
}
function cmWay(level){
  const w = pick(["half", "half", "one", "top"]), p = cmpPair(w, 5, 13, (a, b) => Math.abs(a[0] / a[1] - b[0] / b[1]) > .01 && (w !== "one" || a[1] - a[0] < 3) && (w !== "top" || a[0] > 1)); if(!p) return null; const [A, B] = p, [r, u] = WAYT[w](A, B), v = u === A ? B : A;
  const wrong = [w !== "half" ? ["one is more than a half, and the other is less", `Check: half of ${A[1]} is ${vs(A[1] / 2)}, and half of ${B[1]} is ${vs(B[1] / 2)}.`] : null, u[0] > v[0] && u[1] > v[1] ? ["both of its numbers are bigger", `That is not a reason: ${fH(2, 3)} is bigger than ${fH(3, 9)}.`] : null, u[0] < v[0] || u[1] < v[1] ? [`${u[1] < v[1] ? `${partN(u[1], 2)} are always more than ${partN(v[1], 2)}` : `it has fewer parts shaded`}`, u[1] < v[1] ? `Not always: ${fH(1, u[1])} is less than ${fH(v[1] - 1, v[1])}.` : "Fewer parts doesn’t make it bigger."] : null, w !== "one" ? ["they are the same number of parts short of 1", `${fH(...u)} is ${pN(u[1] - u[0], u[1])} short of 1, and ${fH(...v)} is ${pN(v[1] - v[0], v[1])} short.`] : null, ["the gap between the top and the bottom is smaller", `The gap is ${u[1] - u[0]} here and ${v[1] - v[0]} there, but the parts are not the same size, so the gaps can’t be compared.`]].filter(Boolean).slice(0, 2);
  return FORMQ({ cat:"cm-big", key:"way" + w, q:`Which is bigger, ${fH(...A)} or ${fH(...B)}? There is a quick way to tell.`, ...wbQ({ kind:"cmp", A, B }, { start:"quick", stop:"quick", after:true, view:VIEW.wb }), why:() => `${cap(r)}. So ${fH(...u)} is bigger.` }, [rowPick("The bigger one is", [[fH(...u)], [fH(...v), "Is each one more or less than a half? How far is each one from 1?"]]), rowPick("The quick way", [[r]].concat(wrong))]);
}
const NEGP = [["-3/4", "-0.7"], ["-2/5", "-0.35"], ["-1/4", "-0.3"], ["-5/8", "-0.7"], ["-1/2", "-0.45"], ["-3/5", "-0.65"], ["-4/5", "-0.9"], ["-7/8", "-0.8"], ["-1/10", "-0.15"], ["-1 1/4", "-1.2"], ["-1 1/2", "-1.6"], ["-3/10", "-0.25"]];
function cmNeg(level){
  const P = shuffle(pick(NEGP)).map(N_), [a, b] = P, g = a.q.v > b.q.v ? a : b, l = g === a ? b : a, abs = x => nmH(Object.assign({}, x, x.k === "f" ? { n:Math.abs(x.n) } : { neg:false }));
  return FORMQ({ cat:"cm-line", key:"neg", q:`Which is greater, ${nmH(a)} or ${nmH(b)}?`, why:() => `${P.filter(z => z.k !== "d").map(z => `${abs(z)} is ${dH(rat(Math.abs(z.q.n), z.q.d))}`).join(" and ")}. So ${nmH(g)} is closer to 0. On a number line it is further to the right, so it is greater.` },
    [rowPick("The greater one is", [[nmH(g)], [nmH(l), "On a number line, the greater number is further to the right."]]), rowPick("Because", [["it is closer to 0, so it is further to the right"], ["it is further from 0, so it is greater", "Below zero, further from 0 is further to the <b>left</b>."], [`${abs(l)} is greater than ${abs(g)}, so ${nmH(l)} is greater too`, "The minus sign turns the order round."]])]);
}
function cmBoth(level){
  for(let i = 0; i < 300; i++){ const d = pick([2, 4, 5, 8, 10, 20]), w = rnd(1, 4), r = rnd(1, d - 1), n = w * d + r; if(!prop(r, d) || n > 60 || d === 10 && w > 3) continue; const v = rat(n, d), wrongD = +`${w}.${r}`;
    return FORMQ({ cat:"cm-mix", key:"both", q:`Write ${fH(n, d)} in two other ways.`, ...wbQ({ kind:"mix", n, d }, { start:"whole", stop:"left", after:n > 30, view:VIEW.wb }), why:() => `${w * d} of the ${n} ${partsW(d)} make ${w} ${w === 1 ? "whole" : "wholes"}, and ${r} ${isA(r)} left: ${wH(w, r, d)}. ${fH(r, d)} is ${dH(rat(r, d))}, so it is ${dH(v)}.` },
      [rowF("As a mixed number", Fq(v, { mixd:true, slips:[[rat(w * n + r, n), `The parts are still ${partsW(d)}.`], [rat((w + 1) * d + r, d), `${w + 1} wholes would be ${(w + 1) * d} ${partsW(d)}.`], [rat(w * d + d - r, d), `${n} − ${w * d} = ${r}, so ${pN(r, d)} ${isA(r)} left over.`]] })), rowF("As a decimal", F(v.v, { al:"As a decimal", test:x => eqv(x.x, v.v) ? x.frac ? { nudge:"That is right as a fraction. Now write it as a decimal." } : true : eqv(x.x, wrongD) ? `${fH(r, d)} isn’t 0.${r}. Work out ${r} ÷ ${d}.` : eqv(x.x, +`${n}.${d}`) ? `${fH(n, d)} means ${n} ÷ ${d}.` : null }))]); } return null;
}
const CMMIS = {
  long:() => { const t = rnd(3, 9), h = rnd(11, t * 10 - 5), a = `0.${t}`, b = `0.${h % 10 ? h : h + 1}`; return { q:`${b} is bigger than ${a}, because ${b.slice(2)} is bigger than ${t}.`, L:[[`${a} is ${t * 10} hundredths, and ${b} is only ${b.slice(2)} hundredths`], [`${b} has more digits, and more digits always means smaller`, `Not always: 0.95 has more digits than 0.9, and it is bigger.`], ["You can’t compare decimals with different numbers of digits", `You can: write ${a} as ${a}0.`]], w:`${a} = ${a}0. Compare ${t * 10} hundredths with ${b.slice(2)} hundredths: ${a} is bigger.` }; },
  short:() => { const t = rnd(2, 8), h = t * 10 + rnd(1, 9), a = `0.${t}`, b = `0.${h}`; return { q:`${a} is bigger than ${b}, because tenths are bigger than hundredths.`, L:[[`${b} is ${t} tenths and ${h % 10} hundredths more, so it is bigger`], ["Hundredths are bigger than tenths", "One tenth is 10 hundredths, so a tenth is bigger. But how many of each are there?"], ["They are equal", `${a} is ${t * 10} hundredths, and ${b} is ${h}.`]], w:`A tenth is bigger than a hundredth. But ${b} has the same ${t} tenths, and ${h % 10} hundredths as well.` }; },
  gap:() => { const [A, B] = cmpPair("one", 4, 12, a => a[1] - a[0] === 1) || [[5, 6], [7, 8]], [, u] = WAYT.one(A, B), v = u === A ? B : A; return { q:`${fH(...A)} and ${fH(...B)} are equal, because each one is 1 part away from a whole.`, L:[[`The missing parts are different sizes: ${fH(1, u[1])} is smaller than ${fH(1, v[1])}`], [`${fH(...v)} is bigger, because ${partsW(v[1])} are bigger parts`, `${fH(...v)} has a bigger part <b>missing</b>, so it is smaller.`], ["You can’t compare fractions with different bottoms", "You can: cut both into the same parts, or look at what is missing."]], w:`${fH(...u)} has only ${fH(1, u[1])} missing, and ${fH(...v)} has ${fH(1, v[1])} missing. So ${fH(...u)} is bigger.` }; },
  add:() => { const [n, d] = frR(3, 7), k = rnd(2, 4); return { q:`${fH(n, d)} is the same as ${fH(n + k, d + k)}, because I added ${k} to the top and the bottom.`, L:[[`The amount only stays the same if you multiply or divide both by the same number`], ["You have to add the same number to the top only", "That would change the amount as well."], [`${fH(n + k, d + k)} is less than ${fH(n, d)}`, `Each part that was added is shaded, so more of the bar is shaded: ${fH(n + k, d + k)} is more.`]], w:`Cutting every part into ${k} gives ${fH(n * k, d * k)}, which is equal to ${fH(n, d)}. Adding ${k} to both puts ${k} more shaded parts in, so the amount goes up.` }; },
  neg:() => { const p = pick([["3/4", "1/2"], ["0.8", "0.3"], ["2/3", "1/3"], ["1.5", "0.5"], ["4/5", "3/5"]]), [a, b] = p.map(nH), m = x => `<span class="nw">${MINUS}${x}</span>`; return { q:`${m(a)} is greater than ${m(b)}, because ${a} is greater than ${b}.`, L:[[`${m(a)} is further to the left of 0, so it is less`], ["Negative numbers can’t be compared", "They can: the one further to the right is greater."], [`${a} is not greater than ${b}`, `It is. But the minus sign turns the order round.`]], w:`${m(a)} is further from 0, to the left. So ${m(a)} is less than ${m(b)}.` }; },
  bot:() => { const n = rnd(1, 3), a = rnd(n + 2, 7), b = a + rnd(1, 4); return { q:`${fH(n, b)} is bigger than ${fH(n, a)}, because ${b} is bigger than ${a}.`, L:[[`The more parts you cut one whole into, the smaller each part is`], [`${fH(n, b)} and ${fH(n, a)} are equal, because the tops are the same`, "The same number of parts, but the parts are not the same size."], ["The bottom number doesn’t matter", "It says how big the parts are."]], w:`${cap(partsW(b))} are smaller than ${partsW(a)}. With ${n} of each, ${fH(n, a)} is bigger.` }; },
  pct:() => { const t = rnd(2, 9); return { q:`${t}% is the same as 0.${t}.`, L:[[`${t}% is ${t} out of 100, which is 0.0${t}`], [`${t}% is ${t} out of 10`, `${t} out of 10 is ${t * 10}%.`], [`${t}% is more than 0.${t}, because it is more than 1`, `${t}% is ${t} out of 100, which is less than 1.`]], w:`${t}% = ${fH(t, 100)} = 0.0${t}. And 0.${t} = ${fH(t, 10)} = ${t * 10}%.` }; },
  rec:() => { const [f, a] = pick([[[1, 3], "0.3"], [[2, 3], "0.6"], [[1, 3], "0.33"], [[2, 3], "0.66"], [[1, 6], "0.16"], [[1, 9], "0.1"], [[4, 9], "0.4"]]), F_ = rat(...f); return { q:`${fH(...f)} is exactly ${a}.`, L:[[`${a} stops. ${fH(...f)} is a little more, because its digits never end`], [`${a} is a little more than ${fH(...f)}`, `${fH(...f)} is ${dH(F_)}, with digits that go on. That is more than ${a}.`], ["A fraction can’t be written as a decimal", `It can: ${fH(...f)} = ${dH(F_)}.`]], w:`${fH(...f)} = ${dH(F_)}, and the digits go on for ever. ${a} is close to it, but not equal.` }; }
};
const cmMis = misQ("cm-mis", CMMIS, { medium:["long", "short", "gap", "add", "neg", "bot", "pct"], spicy:["gap", "neg", "rec", "rec", "short"], mild:["long", "bot", "add"] });
function cmSteps(level){
  const [n, d] = frR(3, 9, (n, d) => n > 1), a = pick([2, 2, 3, 5]), b = pick([2, 3, 3, 5]), N = n * a * b, D = d * a * b, n1 = N / a, d1 = D / a; if(D > 180) return null; const who = pick(PEOPLE), fin = facs(b).filter(x => x > 1);
  return FORMQ({ cat:"cm-simp", key:"steps", q:`${who} is writing ${fH(N, D)} in its simplest form. ${who} divides the top and the bottom by ${a}, and gets ${fH(n1, d1)}. Is it finished?`, ...(D <= 60 ? wbQ({ kind:"join", n:N, d:D }, { after:true, view:VIEW.wb }) : {}), why:() => `${b} goes into both ${n1} and ${d1}. So divide again: ${fH(n1, d1)} = ${fH(n, d)}. In one step, that is dividing by the HCF, ${a} × ${b} = ${a * b}.` },
    [rowPick("Is it finished?", [[`No, ${b} goes into both ${n1} and ${d1}`], [`Yes, it was divided by ${a}`, "Look for a number that still goes into both."], [`Yes, it is a smaller fraction now`, `${fH(n1, d1)} and ${fH(N, D)} are the same amount.`]]), rowF("The simplest form", Fq(rat(n, d), { noW:true, simp:true, slips:[] })), rowF("The one number that does it in one step", Fn(a * b, {}, [[a + b, `Dividing by ${a}, then by ${b}, is dividing by ${a} × ${b}.`], [a, `Dividing by ${a} was only the first step.`], [b, `Dividing by ${b} was the second step. What is ÷ ${a}, then ÷ ${b}, in one step?`]]))]);
}
/* a number between two others: any one that fits */
function btwT(lo, hi, L, H_){ return r => r.x > lo + 1e-12 && r.x < hi - 1e-12 ? true : Math.abs(r.x - lo) < 1e-12 ? `That is equal to ${L}. It has to be more.` : Math.abs(r.x - hi) < 1e-12 ? `That is equal to ${H_}. It has to be less.` : r.x < lo ? `That is less than ${L}.` : `That is more than ${H_}.`; }
function cmBtwD(level){
  const med = level === "medium", p = med ? 1 : 2, t = rnd(med ? 1 : 11, med ? 8 : 88), a = (t / Math.pow(10, p)).toFixed(p), b = ((t + 1) / Math.pow(10, p)).toFixed(p), neg = !med && half(), L = neg ? `<span class="nw">${MINUS}${b}</span>` : a, H_ = neg ? `<span class="nw">${MINUS}${a}</span>` : b, lo = neg ? -b : +a, hi = neg ? -a : +b, ex = (t * 10 + 5) / Math.pow(10, p + 1);
  return NUMQ({ cat:"cm-btw", key:"btwd", q:`Write a decimal that is between ${L} and ${H_}. There is more than one right answer.`, ...(neg ? {} : wbQ({ kind:"btw", n:t, d:Math.pow(10, p), dec:p }, { after:true, view:VIEW.wb })), calc:false, why:() => `Cut the space into ten smaller parts: ${a} = ${a}0 and ${b} = ${b}0. Anything between those works, such as ${neg ? MINUS : ""}${vs(ex, 4)}.` },
    [F((lo + hi) / 2, { neg, test:r => { const z = btwT(lo, hi, L, H_)(r); return z === true && r.frac ? { nudge:"That is between them. Now write it as a decimal." } : z; } })], "@0@");
}
function cmShadeB(level){
  const P = pick([[[1, 2], [3, 4], 16], [[1, 2], [3, 4], 20], [[1, 3], [1, 2], 18], [[2, 3], [5, 6], 18], [[1, 4], [2, 5], 20], [[3, 5], [3, 4], 20], [[1, 2], [2, 3], 18], [[1, 3], [1, 2], 24], [[5, 8], [3, 4], 24], [[2, 3], [3, 4], 24], [[1, 4], [1, 3], 24], [[1, 6], [1, 3], 18]]), [a, b, D] = P, lo = a[0] * D / a[1], hi = b[0] * D / b[1], ok = [...Array(D).keys()].filter(c => c > lo && c < hi);
  return BDQ({ cat:"cm-btw", key:"shadeB", q:`Shade more than ${fH(...a)} of this bar, but less than ${fH(...b)}.`, why:() => `There are ${D} parts. ${fH(...a)} of them is ${vs(lo)}, and ${fH(...b)} is ${vs(hi)}. So shade ${ok.length === 1 ? `${ok[0]} parts` : `${listOr(ok.map(String))} parts`}.` }, { mode:"bar", d:D, sol:upTo(ok[0]), chk:c => ok.includes(c) || (c === lo ? `${c} parts is exactly ${fH(...a)}. It has to be more.` : c === hi ? `${c} parts is exactly ${fH(...b)}. It has to be less.` : c < lo ? `${c} parts is less than ${fH(...a)}.` : `${c} parts is more than ${fH(...b)}.`) });
}

/* ---------- Spicy ---------- */
function cmBtwF(level){
  const u = half(), [A, B] = u ? (() => { const d = rnd(4, 9), n = rnd(1, d - 2); return [[n, d], [n + 1, d]]; })() : pick([[[1, 3], [1, 2]], [[1, 4], [1, 3]], [[1, 2], [3, 5]], [[2, 5], [1, 2]], [[2, 3], [3, 4]], [[3, 4], [4, 5]], [[1, 5], [1, 4]], [[3, 5], [2, 3]]]), k = u ? 2 : 1, L = lcm(A[1], B[1]) * 2, ex = rat(A[0] * L / A[1] + B[0] * L / B[1], 2 * L), a = fH(...A), b = fH(...B);
  return NUMQ({ cat:"cm-btw", key:"btwf", q:`Write a fraction that is between ${a} and ${b}. There is more than one right answer.`, ...(u ? wbQ({ kind:"btw", n:A[0], d:A[1] }, { after:true, view:VIEW.wb }) : {}), calc:false, why:() => `Cut both into smaller parts: ${a} = ${fH(A[0] * L / A[1], L)} and ${b} = ${fH(B[0] * L / B[1], L)}. Then there is room between them, such as ${fH(Math.round(ex.v * L), L)}. You can always cut again, so there is always another one.` },
    [F(ex.v, { fr:true, noW:true, test:r => { const z = btwT(A[0] / A[1], B[0] / B[1], a, b)(r); return z === true && !r.frac ? { nudge:"That is between them. Now write it as a fraction." } : z; } })], "@0@");
}
function cmDigits(level){
  const S4 = pick([[3, 4, 5, 8], [2, 3, 5, 7], [1, 3, 4, 6], [2, 5, 6, 9], [3, 5, 7, 8], [1, 2, 5, 9], [2, 4, 7, 9], [3, 4, 7, 9]]), sols = []; S4.forEach(a => S4.forEach(b => S4.forEach(c => S4.forEach(d => { if(new Set([a, b, c, d]).size === 4 && a < b && c < d && a * d < c * b) sols.push([a, b, c, d]); })))); if(!sols.length) return null; const z = pick(sols);
  return MAKEQ({ cat:"cm-btw", key:"digits", q:`Use the digits ${listAnd(S4.map(String))} once each. Make two fractions that are less than 1, with the smaller one first. There is more than one right answer.`, calc:false, why:() => `One way: ${fH(z[0], z[1])} &lt; ${fH(z[2], z[3])}. In the same parts, that is ${fH(z[0] * z[3], z[1] * z[3])} and ${fH(z[2] * z[1], z[1] * z[3])}.` }, [F(z[0] / z[1], { fr:true, noW:true, al:"The smaller fraction", show:fH(z[0], z[1]) }), F(z[2] / z[3], { fr:true, noW:true, al:"The bigger fraction", show:fH(z[2], z[3]) })], "@0@ &lt; @1@", ([p, q]) => {
    const D = [p.fn, p.fd, q.fn, q.fd]; if(!p.frac || !q.frac) return { invalid:"Make two fractions, each with a top and a bottom." }; if(D.slice().sort().join() !== S4.slice().sort().join()) return { nudge:`Use each of the digits ${listAnd(S4.map(String))} once.` }; if(p.x >= 1 || q.x >= 1) return `${fH(...(p.x >= 1 ? [p.fn, p.fd] : [q.fn, q.fd]))} is more than 1.`; return p.x < q.x || `${fH(p.fn, p.fd)} is more than ${fH(q.fn, q.fd)}. In the same parts: ${fH(p.fn * q.fd, p.fd * q.fd)} and ${fH(q.fn * p.fd, p.fd * q.fd)}.`; });
}
function cmFits(level){
  for(let i = 0; i < 400; i++){ const D = pick([10, 12, 15, 16, 18, 20, 24]), A = frR(2, 6), B = frR(2, 6), lo = A[0] / A[1] * D, hi = B[0] / B[1] * D, W = upTo(D + 1).filter(c => c > lo + 1e-9 && c < hi - 1e-9); if(W.length < 2 || W.length > 6 || A[1] === B[1]) continue; const inc = upTo(D + 1).filter(c => c >= lo - 1e-9 && c <= hi + 1e-9).length;
    return FORMQ({ cat:"cm-btw", key:"fits", q:`${FRB("□", D)} is more than ${fH(...A)} and less than ${fH(...B)}. The box holds a whole number.`, why:() => `${fH(...A)} of ${D} is ${vs(r6(lo), 2)} and ${fH(...B)} of ${D} is ${vs(r6(hi), 2)}. The whole numbers between them are ${listAnd(W.map(String))}: ${wordN(W.length)} of them.` },
      [rowF("One number that fits", F(W[0], { al:"One number that fits", test:r => !isInt(r.x) || r.frac ? { nudge:"It has to be a whole number." } : W.includes(r.x) ? true : eqv(r.x, lo) ? `${fH(r.x, D)} is equal to ${fH(...A)}. It has to be more.` : eqv(r.x, hi) ? `${fH(r.x, D)} is equal to ${fH(...B)}. It has to be less.` : `${fH(r.x, D)} is ${r.x < lo ? `less than ${fH(...A)}` : `more than ${fH(...B)}`}.` })), rowF("How many whole numbers fit?", Fn(W.length, {}, [[inc, "The ends don’t count: it can’t be equal to either of them."], [hi - lo, "Count the whole numbers between the two ends."]]))]); } return null;
}
function cmVia(level){
  for(let i = 0; i < 900; i++){ const [n, p] = frR(3, 7), g = rnd(2, 4), k = rnd(2, 8); if(!prop(g, k) || k <= g || k % g === 0 || p * k > 50) continue; const a = n * g, b = p * g, D = p * k, N = n * k;
    return NUMQ({ cat:"cm-same", key:"via", q:"What is the missing number?", ...wbQ({ kind:"miss", n:a, d:b, D, want:"top" }, { after:true, view:VIEW.wb }), calc:false, why:() => `${b} doesn’t go into ${D}. So make it simpler first: ${fH(a, b)} = ${fH(n, p)}. Then × ${k}: ${fH(n, p)} = ${fH(N, D)}.` }, [Fn(N, { al:"The missing number" }, [[a + D - b, "Adding the same to both changes the amount."], [a, "The parts are smaller, so you need more of them."], [k, "That is what the simplest form is multiplied by."]])], `${FR(a, b)} = ${FRB("@0@", D)}`); } return null;
}
const RECF = [[1, 3, "0.33"], [2, 3, "0.67"], [2, 3, "0.66"], [1, 6, "0.17"], [5, 6, "0.83"], [1, 9, "0.11"], [4, 9, "0.44"], [5, 9, "0.56"], [2, 11, "0.18"], [7, 9, "0.78"]];
function cmRec(level){
  const [n, d, t] = pick(RECF), F_ = rat(n, d), D = decOf(F_), up = +t > F_.v, dots = `${D.w}.${D.s}${D.rep}`, full = dH(F_), stop1 = `0.${(D.s + D.rep.repeat(3)).slice(0, 3)}`;
  return FORMQ({ cat:"cm-dec", key:"rec", q:`Compare ${fH(n, d)} with ${t}.`, why:() => `${fH(n, d)} = ${n} ÷ ${d} = ${full}. The digits repeat for ever. ${t} is close, but it is a little ${up ? "more" : "less"}.` },
    [rowOrd(`${fH(n, d)} is`, [[`less than ${t}`, `Write out more digits of ${n} ÷ ${d}: 0.${(D.s + D.rep.repeat(5)).slice(0, 5)}…`], [`equal to ${t}`, `${t} stops, and ${n} ÷ ${d} never does.`], [`more than ${t}`, `Write out more digits of ${n} ÷ ${d}: 0.${(D.s + D.rep.repeat(5)).slice(0, 5)}…`]], up ? 0 : 2), rowPick(`${fH(n, d)} as an exact decimal`, [[full], [t, "That is rounded."], [stop1, "That stops after three digits. The real one goes on."], [`0.${(D.s + D.rep.repeat(5)).slice(0, 5)}`, "However many digits you write, it still stops."]].filter((z, i, A) => i === 0 || A.findIndex(y => plainM(y[0]) === plainM(z[0])) === i).slice(0, 3))]);
}
const ASNC = [
  ["Cut every part of a bar into 3. The fraction shaded stays the same amount.", "a", "Cutting every part never changes how much is shaded."], ["Between two different fractions there is another fraction.", "a", "You can always cut into smaller parts, so there is always one between."], ["A fraction with its top bigger than its bottom is more than 1. (Both are positive.)", "a", "More parts than one whole has is more than 1."], ["Add 1 to the top and to the bottom of a fraction between 0 and 1. The new fraction is bigger.", "a", "One more part, and it is shaded: it gets closer to 1."],
  ["The fraction with the bigger bottom number is the smaller one.", "s", `It depends on the tops as well: ${fH(1, 5)} is less than ${fH(1, 2)}, but ${fH(4, 5)} is more.`], ["The decimal with more digits is the bigger one.", "s", "0.25 is more than 0.2, but 0.15 is less."], ["Of two fractions, the one with the bigger top is bigger.", "s", `${fH(3, 5)} is more than ${fH(2, 5)}, but ${fH(3, 8)} is less than ${fH(2, 3)}.`], ["A decimal between 0 and 1 is more than a half.", "s", "0.7 is, and 0.3 isn’t."],
  ["Of two negative numbers, the one further from 0 is greater.", "n", "Below zero, further from 0 is further to the left, so it is less."], ["Halve the top and the bottom of a fraction (not 0), and it is half the amount.", "n", "Dividing both by 2 joins the parts up. The amount stays the same."], ["Two fractions have the same top (more than 0). The one with the bigger bottom is bigger.", "n", "A bigger bottom means smaller parts, so it is less."], ["Put a 0 on the right-hand end of a decimal that is more than 0. It is 10 times bigger.", "n", "0.4 and 0.40 are the same amount."]
];
const cmAsn = level => asnQ({ cat:"cm-mis", key:"asn", q:"Is each one always true, sometimes true or never true?" }, ASNC, 3);
function cmBest(level){
  for(let i = 0; i < 500; i++){ const [a, b] = [pick([20, 25, 40]), pick([25, 30, 40, 50])], P = shuffle(PEOPLE).slice(0, 3); if(a === b) continue; const x = rnd(Math.ceil(a * .7), a - 1), y = rnd(Math.ceil(b * .7), b - 1), X = 100 * x / a, Y = 100 * y / b, Z = rnd(70, 95); if(!isInt(r6(X)) || Math.abs(X - Y) < .8 || Math.abs(X - Z) < .8 || Math.abs(Y - Z) < .8 || Math.max(X, Y, Z) - Math.min(X, Y, Z) > 9 || !isInt(r6(Y))) continue; const V = [X, Y, Z], w = V.indexOf(Math.max(...V)), mis = a - x < b - y ? 0 : 1;
    return FORMQ({ cat:"cm-big", key:"best", calc:true, q:`Three students did different tests. ${P[0]} got ${x} out of ${a}, ${P[1]} got ${y} out of ${b}, and ${P[2]} got ${Z}%. Who did best?`, why:() => `Write them all as percentages: ${fH(x, a)} = ${vs(X)}%, ${fH(y, b)} = ${vs(Y)}%, and ${Z}%. So ${P[w]} did best.` },
      [rowF(`${P[0]}, as a percentage`, Fn(r6(X), { unit:"%" }, [[r6(X / 100), "That is the decimal. Write it as a percentage."], [x, `${x} out of ${a}. How many is that out of 100?`]])), rowF(`${P[1]}, as a percentage`, Fn(r6(Y), { unit:"%" }, [[r6(Y / 100), "That is the decimal. Write it as a percentage."], [y, `${y} out of ${b}. How many is that out of 100?`]])), rowPick("Who did best?", [[P[w]], ...upTo(3).filter(j => j !== w).map(j => [P[j], j === mis ? "Fewer marks lost doesn’t settle it: the tests have different totals." : "Compare the three percentages."])])]); } return null;
}
function cmZoom(level){
  const Z = pick([[FN(1, 3), DN("0.36"), .3], [FN(2, 3), DN("0.62"), .6], [FN(3, 8), PCN("31"), .3], [FN(1, 6), DN("0.12"), .1], [FN(5, 8), PCN("67"), .6], [FN(4, 9), DN("0.48"), .4], [FN(7, 8), DN("0.82"), .8], [FN(1, 8), PCN("18"), .1], [FN(5, 9), PCN("52"), .5], [FN(3, 7), DN("0.47"), .4], [FN(5, 6), PCN("88"), .8]]), X = shuffle([Z[0], Z[1]]), a = Z[2], b = r6(a + .1), D3 = x => vs(x.q.v, 3);
  return BDQ({ cat:"cm-line", key:"zoom", q:`This line goes from ${vs(a)} to ${vs(b)}. Put ${listAnd(X.map(nmH))} on it. Close is good enough.`, why:() => `Each small space is 0.01. ${X.map(x => `${nmH(x)} ${x.k === "f" ? `= ${x.n} ÷ ${x.d} ${decOK(x.q) ? "=" : "≈"} ${D3(x)}` : x.k === "p" ? `= ${dH(x.q)}` : `is ${Math.round((x.q.v - a) * 100)} spaces from ${vs(a)}`}.`).join(" ")}` }, { mode:"line", X, a, b, small:.01, big:[a, b], lab:v => vs(r6(v)), tol:.0036, whyX:(i, v) => `You put ${nmH(X[i])} near ${vs(v, 2)}.` });
}
/* =====================================================================
   ONLY IN THE MIXED PAPER (mx) — exact or about (from Decimal Zoom
   Rounding: dot point 8, with 6 and 7), and fractions and decimals
   inside other topics: equations, chance, averages, perimeter and area.
   ===================================================================== */
const eoN = (C, N, p) => EOE.NN(C, N, p), eoR = q => EOE.derive(Object.assign({ tab:3, l:"sweet" }, q));
/* what does this job need, and what would you write? */
function mxNeed(level){
  const id = pick({ sweet:["crowd", "drive", "form"], mild:["shelf", "cake", "pool", "form"], medium:["petrol", "shelf", "pool", "cake"], spicy:["petrol", "pool", "shelf"] }[level]), q = EOE.mkUse(id), R = eoR(q), C = R.C, X = eoN(C, q.N), lo = C.P[0], rL = EOE.fx(1, 0, 0) && eoN(C, Math.round(q.N / Math.pow(10, lo - C.s)) * Math.pow(10, lo - C.s), lo);
  return FORMQ({ cat:"mx-abt", key:"need" + id, q:C.q(EOE.TT(C, q.N) && EOE.NN(C, q.N) && (/^(people|students|votes)$/.test(C.u) ? `${X} ${C.u}` : X)), ...eoQ(q, { after:true, view:VIEW.eo }), why:() => `${C.far} ${eoN(C, R.r, C.p)} is close enough, and it is the shortest number that is. ${eoN(C, R.rc, C.p + 1)} would be too far out.` },
    [rowPick("What does the job need?", [[C.need[0]], [C.need[1], C.bad[0]], [C.need[2], C.bad[1]]]), rowPick("The shortest number that does the job", [[`≈ ${eoN(C, R.r, C.p)}`], [`≈ ${eoN(C, R.rc, C.p + 1)}`, `That is too far out. ${C.far}`], lo === C.s ? [`= ${X}`, "That does the job, but a shorter number does it too."] : [`≈ ${rL}`, "That does the job, but a shorter number does it too."]])]);
}
/* a number that has to be exact, and one that doesn’t */
function mxSortJ(level){
  const T = [["How many students are on the bus home", "e", "One student missing matters."], ["Your phone number", "e", "It is a name, not an amount. Every digit matters."], ["The change you get in a shop", "e", "It is your money."], ["The number of tickets sold, when $5 is paid for each", "e", "Every ticket is $5."], ["The score that decides who wins", "e", "One point can decide it."], ["How many beds a camp needs", "e", "Every student needs a bed."],
    ["How far it is to the beach, for a friend", "a", "Your friend wants an idea of how far."], ["How many people live in a city, in a news story", "a", "It changes every day, and close is enough."], ["How long a movie is, to plan your night", "a", "A minute or two won’t change the plan."], ["How warm it is outside, to choose a jacket", "a", "Nobody can feel a tenth of a degree."], ["The mass of a dog, for a friend", "a", "Close is enough to picture it."], ["How much shopping will cost, to check that $50 is enough", "a", "You only need to know if it is under $50."]], L = shuffle(shuffle(T.filter(z => z[1] === "e")).slice(0, 2).concat(shuffle(T.filter(z => z[1] === "a")).slice(0, 2)));
  return SORTQ({ cat:"mx-abt", key:"sortJ", keep:true, q:"Which of these need the exact number, and for which is about close enough?", nudge:"Who uses the number, and what for?", why:() => L.map(z => z[2]).join(" ") }, L.map(z => [z[0], z[1]]), [["e", "Exact"], ["a", "About"]]);
}
/* groups: round up, or down? */
function mxWay(level){
  const ids = { sweet:["cars", "boats", "boxes", "teams"], mild:["cars", "tables", "boxes", "tickets", "boats"], medium:["ribbon", "paint", "tables", "tickets"], spicy:["ribbon", "paint"] }[level], q = EOE.mkWay(pick(ids), level !== "sweet"), R = eoR(q), C = R.C, k = R.k, T = vs(q.T / k), g = vs(q.g / k), up = C.w === "up", w = C.os, ans = R.ans, near = Math.round(q.T / q.g), D = r6(q.T / q.g), one = C.o;
  return FORMQ({ cat:"mx-way", key:"way" + q.c, q:`${C.q(T, g)}<br>${j3(T, "÷", g)} ${isInt(r6(D * 1000)) ? "=" : "≈"} ${vs(D, 3)}`, ...eoQ(q, { after:true, view:VIEW.eo }), why:() => `${R.n} ${R.n === 1 ? one : w} ${up ? (R.n === 1 ? C.v[0] : C.v[1]) : R.n === 1 ? "uses" : "use"} ${vs(R.n * q.g / k)}${C.u === "m" || C.u === "m²" ? ` ${C.u}` : ""}. Then ${C.r(C.u === "$" ? R.rem / k : vs(R.rem / k), R.rem === 1)}. So ${up ? `one more is needed: ${ans}` : `the answer is ${ans}`}.` },
    [rowF("The answer", Fn(ans, {}, [[up ? R.n : R.n + 1, up ? `Then ${C.r(vs(R.rem / k), R.rem === 1)}.` : "There isn’t enough for another full one."], [D, "It has to be a whole number."]])), rowPick("Because", [[up ? "what is left over still needs one, so round up" : "part of one doesn’t count here, so round down"], [up ? "part of one doesn’t count here, so round down" : "what is left over still needs one, so round up", `${cap(C.r(vs(R.rem / k), R.rem === 1))}.`], [`${vs(D, 3)} is closer to ${near}`, near === ans ? `It is, but that isn’t the reason. Think about what is left over.` : "The closest whole number isn’t always the one you need."]])]);
}
/* two numbers that round to the same thing */
function mxPair(level){
  const q = EOE.mkPair(pick(["jump", "race", "votes"].concat(level === "spicy" ? ["race3", "race3"] : []))), R = eoR(q), C = R.C, A = eoN(C, q.A), B = eoN(C, q.B), pl = EOE.place(C, C.p), w = C.n[R.win], l = C.n[1 - R.win], D = eoN(C, R.D);
  return FORMQ({ cat:"mx-abt", key:"pair" + q.c, q:C.q(A, B), ...eoQ(q, { after:true, view:VIEW.eo }), why:() => `${w}: the two are ${D} apart${C.big ? "" : ", and less time is faster"}. Rounded to ${pl}, both are ${eoN(C, R.m, C.p)}, so you can’t tell. The closer two numbers are, the less you can round them.` },
    [rowPick("The answer", [[w], [l, C.big ? "Look at the digits from the left. Where do they first differ?" : "Less time is faster."]]), rowPick(`If both are rounded to ${pl}`, [[C.look.replace(/^./, c => c.toLowerCase())], [C.same.replace(/^./, c => c.toLowerCase()), `Both round to ${eoN(C, R.m, C.p)}.`], [C.swap.replace(/^./, c => c.toLowerCase()), `Both round to ${eoN(C, R.m, C.p)}.`]])]);
}
/* rounding too early */
function mxChain(level){
  const sp = level === "spicy", q = EOE.mkChain(sp ? pick([1, 2]) : 1, sp ? [[1, 3], [2, 3], [1, 6], [5, 6], [4, 9], [5, 9]] : [[1, 3], [2, 3]]), R = eoR(q), C = R.C, f = fH(q.n, q.d), r = vs(R.rr.v, 3), tr = R.tr, tot = R.tot, dT = x => decOK(x, 4) ? vs(x.v, 4) : null; if(!dT(tr) || !decOK(tot, 2) && !sp) return null; if(!decOK(tot, 2)) return null;
  return FORMQ({ cat:"mx-chain", key:"chain" + q.c, calc:true, q:`${C.q(f, q.m)} Work it out exactly. Then see what happens if you round ${f} to ${r} first.`, ...eoQ(q, { after:true, view:VIEW.eo }), why:() => `Exactly: ${f} × ${q.m} = ${dT(tot)} ${C.u}. Rounded first: ${r} × ${q.m} = ${dT(tr)} ${C.u}. A small mistake is multiplied ${q.m} times, so keep the exact number and round at the end.` },
    [rowF(`${f} × ${q.m}`, Fn(tot.v, { unit:C.u }, [[tr.v, `That uses ${r}, which is rounded.`]])), rowF(`${r} × ${q.m}`, Fn(tr.v, { unit:C.u }, [[tot.v, `That is the exact one. Use ${r}.`]])), rowPick("When is the best time to round?", [["at the end, once"], ["at the start", "Then the mistake is multiplied."], ["at every step", "Then the mistakes add up."]])]);
}
/* inside other topics */
function mxEq(level){
  const X = LV("x"), k = level === "sweet" ? 0 : level === "mild" ? pick([0, 1]) : level === "medium" ? pick([1, 2, 3]) : pick([2, 3, 4]);
  if(k < 2){ const mq = mxLev(k ? 3 : 4, LVN[level] < 2 ? level : "medium", q => q.kind === (k ? "msub" : "whole") && !/^\d+\/\d+$/.test(q.b) || q.kind === "whole" && !k && floQ(qOf(q.b)) === 0), z = mnVals(mq), A = vH(z.a), B = vH(z.b); return NUMQ({ cat:"mx-eq", key:"eq" + k, q:`Solve ${j3(X, "+", B)} = ${A}.`, calc:false, why:() => `Take ${B} from both sides: ${X} = ${j3(A, MINUS, B)} = ${vH(z.v)}.` }, [Fq(z.v, { slips:mnSlips(mq).map(y => y[1] === "That is adding." ? [y[0], `Undo the + ${B}: take it away from both sides.`] : y) })], `${X} = @0@`); }
  if(k === 2){ const [n, d] = frR(2, 6, n => n > 0), v = rnd(2, 6) * d, m = v * n / d; return NUMQ({ cat:"mx-eq", key:"eq2", q:`Solve ${j3(FR(n, d), "×", X)} = ${m}.`, calc:false, why:() => `${n > 1 ? `${pN(n, d)} of ${X} are ${m}, so one ${partN(d, 1)} is ${m} ÷ ${n} = ${m / n}. ` : `One ${partN(d, 1)} of ${X} is ${m}. `}All of it is ${d} × ${m / n} = ${v}. That is ${m} ÷ ${fH(n, d)}.` }, [Fn(v, {}, [[m * n / d, `That is ${m} × ${n}/${d}. ${m} is already ${n}/${d} of it.`], [m / n, `That is one ${partN(d, 1)} of it.`], [m * d, n > 1 ? `Divide by ${n} as well.` : ""]].filter(z => z[1]))], `${X} = @0@`); }
  if(k === 3){ const a = pick([.2, .4, .5, .6, .8, .3, 1.5, 2.5, 1.2]), v = pick([1.5, 2.5, 3.5, 4, 6, .5, .7, 12, 4.5]), m = r6(a * v); return NUMQ({ cat:"mx-eq", key:"eq3", q:`Solve ${vs(a)}${X} = ${vs(m)}.`, calc:true, why:() => `Divide both sides by ${vs(a)}: ${X} = ${vs(m)} ÷ ${vs(a)} = ${vs(v)}. Check: ${vs(a)} × ${vs(v)} = ${vs(m)}.` }, [Fn(v, {}, [[r6(m * a), "Undo multiplying by dividing."], [r6(m - a), `${vs(a)}${X} means ${vs(a)} <b>times</b> ${X}.`], [v * 10, "Ten times too big. Check it in the equation."], [v / 10, "Ten times too small. Check it in the equation."]])], `${X} = @0@`); }
  const [n, d] = frR(2, 5), v = rat(...frR(2, 6)), m = rMul(rat(n, d), v); return NUMQ({ cat:"mx-eq", key:"eq4", q:`Solve ${j3(FR(n, d), "×", X)} = ${vH(m)}.`, calc:false, why:() => `Divide both sides by ${fH(n, d)}, which is multiplying by ${n === 1 ? d : fH(d, n)}: ${X} = ${vH(m)} × ${n === 1 ? d : fH(d, n)} = ${vH(v)}.` }, [Fq(v, { slips:[[rMul(m, rat(n, d)), "Undo multiplying by dividing."], [rSub(m, rat(n, d)), `It is ${n}/${d} <b>times</b> ${X}.`], [rDiv(rat(n, d), m), "That is the other way round."]] })], `${X} = @0@`);
}
function mxChance(level){
  const dec = level !== "sweet" && half(), Z = pick([["It rains tomorrow", "it does not rain"], ["The bus is late", "the bus is not late"], ["A spinner lands on red", "it does not land on red"], ["Mia wins the game", "Mia does not win"]]);
  if(level === "spicy" || level === "medium" && half()){ for(;;){ const a = rat(...frR(2, 6)), b = rat(...frR(3, 8)), s = rAdd(a, b), v = rSub(Rq(1), s); if(v.v < .05 || lcm(a.d, b.d) > 24 || a.d === b.d) continue; return NUMQ({ cat:"mx-chance", key:"ch3", q:`A spinner has only red, blue and green on it. The probability of red is ${vH(a)}, and of blue is ${vH(b)}. What is the probability of green?`, calc:false, why:() => `The three probabilities add to 1. ${j3(vH(a), "+", vH(b))} = ${vH(s)}, and ${j3(1, MINUS, vH(s))} = ${vH(v)}.` }, [Fq(v, { slips:[[s, "That is red or blue. Something has to come up, so all three add to 1."], [rSub(Rq(1), a), "Take blue away as well."], [rSub(Rq(1), b), "Take red away as well."], [rSub(Rq(1), rat(a.n + b.n, a.d + b.d)), "Don’t add the bottoms. Make the parts the same size first."]] })], "@0@"); } }
  if(dec){ const p = rnd(5, 95) / 100, v = r6(1 - p); return NUMQ({ cat:"mx-chance", key:"chd", q:`${Z[0]}: the probability is ${vs(p)}. What is the probability that ${Z[1]}?`, calc:false, why:() => `The two add to 1, because one of them has to happen. 1 − ${vs(p)} = ${vs(v)}.` }, [Fn(v, {}, [[p, "That is the probability that it happens."], [r6(10 - p * 10) / 10 === v ? NaN : r6(1.1 - p), "Check it: the two have to add to 1."], [r6(v + .1), "Check it: the two have to add to 1."]])], "@0@"); }
  const [n, d] = frR(3, 10), v = rat(d - n, d); return NUMQ({ cat:"mx-chance", key:"chf", q:`${Z[0]}: the probability is ${fH(n, d)}. What is the probability that ${Z[1]}?`, calc:false, why:() => `The two add to 1, because one of them has to happen. ${j3(1, MINUS, fH(n, d))} = ${fH(d - n, d)}.` }, [Fq(v, { slips:[[rat(n, d), "That is the probability that it happens."], [rat(d, n), "A probability is never more than 1."]] })], "@0@");
}
function mxMean(level){
  if(level === "medium" || level === "mild"){ for(;;){ const k = pick([3, 4, 5]), L = [...Array(k)].map(() => rnd(12, 88) / 10), s = r6(L.reduce((a, b) => a + b, 0)), m = r6(s / k); if(!isInt(r6(m * 100)) || L.some(isInt)) continue; const lo = Math.min(...L), hi = Math.max(...L); return NUMQ({ cat:"mx-mean", key:"meanD", q:`These are the lengths of ${wordN(k)} leaves, in centimetres: ${listAnd(L.map(x => vs(x)))}. What is their mean?`, calc:level === "medium", why:() => `They add to ${vs(s)}. ${vs(s)} ÷ ${k} = ${vs(m)} cm. It is between the shortest and the longest, as it should be.` }, [Fn(m, { unit:"cm" }, [[s, `That is the total. Share it between the ${wordN(k)} leaves.`], [r6((lo + hi) / 2), "Use all of them, not only the shortest and the longest."], [m * 10, `The mean has to be between ${vs(lo)} and ${vs(hi)}.`], [m / 10, `The mean has to be between ${vs(lo)} and ${vs(hi)}.`]])], "@0@"); } }
  for(;;){ const a = rat(...frR(2, 4)), b = rat(...frR(2, 6)), v = rat(a.n * b.d + b.n * a.d, 2 * a.d * b.d); if(sameQ(a, b) || a.d === b.d && level === "spicy" || v.d > 24) continue; return NUMQ({ cat:"mx-mean", key:"meanF", q:`What number is exactly half-way between ${vH(a)} and ${vH(b)}?`, calc:false, why:() => `It is their mean. ${j3(vH(a), "+", vH(b))} = ${vH(rAdd(a, b))}, and half of that is ${vH(v)}.` }, [Fq(v, { slips:[[rAdd(a, b), "That is the total. Now halve it."], [rSub(a, b).v > 0 ? rSub(a, b) : rSub(b, a), "That is how far apart they are."], [rat(a.n + b.n, a.d + b.d), "Adding the tops and the bottoms gives a number between them, but not the middle one."]] })], "@0@"); }
}
function mxArea(level){
  for(let i = 0; i < 400; i++){ const dec = level === "mild" || level === "medium" && half(), a = dec ? rat(rnd(12, 48), 10) : rAdd(Rq(rnd(1, 2)), rat(...frR(2, 4))), b = dec ? rat(rnd(12, 38), 10) : rAdd(Rq(rnd(1, 3)), rat(...frR(2, 4))); if(sameQ(a, b) || a.d === 1 || b.d === 1 || a.v < b.v) continue; const P = rMul(Rq(2), rAdd(a, b)), A = rMul(a, b), H = r => numT(r, dec), u = Math.min(230 / a.v, 120 / b.v), w = a.v * u, h = b.v * u, z = x => dec ? DN(decT(x)) : xq(x);
    const pic = svgQ(w + 100, h + 58, `<rect x="16" y="14" width="${f1n(w)}" height="${f1n(h)}" fill="#eff6ff" stroke="${COLF.a}" stroke-width="3"/>` + numG(16 + w / 2, h + 38, z(a), 21) + numG(16 + w + 34, 14 + h / 2, z(b), 21), "areaP", "A rectangle with its sides labelled");
    return FORMQ({ cat:"mx-area", key:"area" + dec, calc:dec, q:`The sides of this rectangle are in metres.`, pic, why:() => `Perimeter: ${j3(H(a), "+", H(b))} = ${H(rAdd(a, b))}, and twice that is ${H(P)} m. Area: ${j3(H(a), "×", H(b))} = ${H(A)} m².` }, [rowF("Its perimeter", valF(P, dec, { unit:"m" }, [[rAdd(a, b), "That is two of the sides. There are four."], [A, "That is the area."]])), rowF("Its area", valF(A, dec, { unit:"m²" }, [[P, "That is the perimeter."], [rAdd(Rq(floQ(a) * floQ(b)), rMul(frcQ(a), frcQ(b))), "Two of the four pieces are missing. Draw it, cut at the whole numbers."], [rMul(A, Rq(10)), "Ten times too big. Compare it with the whole numbers on each side."]]))]); } return null;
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
     COMPARING AND ORDERING FRACTIONS AND DECIMALS (ws/cfd.js): the
     sections, their questions, and the page of strips to cut out.
     ===================================================================== */
  /* ---------- A: the same amount in smaller parts ---------- */
  function wSame(level, i, o, used){
    const li = li_(level);
    if(li <= 1){ const z = uq2(used, () => { const [n, d] = frR(2, li ? 8 : 5), k = rnd(2, Math.floor((li ? 24 : 15) / d)); return k < 2 ? null : { n, d, k }; }, y => "A" + [y.n, y.d], y => "A" + [y.n, y.d, y.k]), { n, d, k } = z, D = d * k, N = n * k, B = on => BARS([{ n, d, lab:FN(n, d) }, { n:on ? N : 0, d:D, no:!on, f:COLF.okF, lab:"" }], { h:36, lw:46 });
      return drawnQ("sm" + [n, d, k], { ask:`Shade the same amount of the second bar.${li ? " What fraction is it now?" : ""}`, fig:() => B(false), figKey:() => B(true), steps:(L, key) => SENP(`${fH(n, d)} = ${L === 0 ? FB1(N, D, "n", key) : FBX(key, N, D)}`) + (li ? SENP(`${WD0("Each part was cut into")} ${BXK(k, key, "s")}`) : ""), why:`Each ${partN(d, 1)} is ${k} of the small parts, so ${n === 1 ? `it is ${k}` : `${n} of them are ${n} × ${k} = ${N}`}.` }); }
    const R = [...Array(3).keys()].map(() => uq2(used, () => { const [n, d] = frR(3, li === 2 ? 8 : 9), g = li === 2 ? 1 : pick([1, 2, 3, 4, 6]), a = rnd(2, 9), b = rnd(2, 9); if(new Set([a, b, g]).size < 3 || d * Math.max(a, b, g) > 90) return null; return { n, d, g, a, b }; }, y => "A" + [y.n * y.g, y.d * y.g].join("/"), y => "A" + [y.n, y.d, y.g, y.a, y.b]));
    return drawnQ("ch" + R.map(r => [r.n, r.d, r.g, r.a, r.b].join()).join("|"), { ask:"Write the missing numbers. All the fractions in a row are equal.", steps:(L, key) => R.map(({ n, d, g, a, b }) => SENP(`${fH(n * g, d * g)} = ${FB1(n * a, d * a, "n", key)} = ${FB1(n * b, d * b, "d", key)}`)).join(""), why:R.some(r => r.g > 1) ? "When there is no whole number to multiply by, go through the simplest form first." : "Multiply the top and the bottom by the same number." });
  }
  /* ---------- B: simplest form ---------- */
  function wSimp(level, i, o, used){
    const li = li_(level);
    if(li >= 1 && i % 3 === 2) return quizQ(used, li >= 2 ? [cmSteps, cmRope] : [cmRope], level, "B");
    if(li <= 1){ const [a, b, g] = uq(used, () => hcfPair(level), y => "B" + y.slice(0, 2)), fa = facs(a), fb = facs(b), S2 = rat(a, b), Lx = L => L.map(x => `<span class="cw fcW${a % x === 0 && b % x === 0 ? " hitC" : ""}">${x}</span>`).join(""), plain = h => h.replace(/ hitC/g, "");
      return drawnQ("hc" + [a, b], { ask:li ? `Write all the factors of ${a} and of ${b}. Ring the ones they share.` : `These are the factors of ${a} and of ${b}. Ring the ones they share.`, steps:(L, key) => [[a, fa], [b, fb]].map(([n, F]) => key || L === 0 ? `<div class="stp ind facR">${WD0(`${n}:`)}<span>${key ? Lx(F) : plain(Lx(F))}</span></div>` : PLINE(`${n}:`)).join("") + SENP(`${WD0("Highest common factor:")} ${BXK(g, key, "s")}`) + SENP(`${WD0("Simplest form:")} ${fH(a, b)} = ${FBX(key, S2.n, S2.d)}`), why:`${a} ÷ ${g} = ${S2.n} and ${b} ÷ ${g} = ${S2.d}.` }); }
    const R = [...Array(4).keys()].map(() => uq(used, () => { const [n, d] = frR(3, li === 2 ? 9 : 12), g = rnd(2, li === 2 ? 9 : 14); return d * g > (li === 2 ? 72 : 144) || g * n < 6 ? null : { n, d, g }; }, y => "B" + [y.n * y.g, y.d * y.g]));
    return drawnQ("sf" + R.map(r => [r.n, r.d, r.g].join()).join("|"), { ask:"Write each fraction in its simplest form.", steps:(L, key) => `<div class="fGrid ind frG">${R.map(({ n, d, g }, j) => `<div class="fPart"><span class="dL">${"abcd"[j]}</span><span class="nwf">${fH(n * g, d * g)} = ${key ? gK(fH(n, d)) : FBX(false)}</span></div>`).join("")}</div>`, why:`The highest common factors are ${listAnd(R.map(r => String(r.g)))}.` });
  }
  /* ---------- C: wholes and parts ---------- */
  function wMix(level, i, o, used){
    const li = li_(level); if(li === 0) return quizQ(used, [cmMixed, cmArrow], level, "C"); if(li === 1 && i % 2 === 0 || li === 2 && i % 2) return quizQ(used, li === 2 ? [cmBoth, cmImp] : [cmImp], level, "C");
    const Ds = li === 1 ? [2, 4, 5, 10] : li === 2 ? [4, 5, 8, 10, 20] : [4, 8, 20, 25, 5, 40], R = [...Array(4).keys()].map(j => uq(used, () => { const d = pick(Ds), n = rnd(1, d - 1), w = rnd(1, li === 1 ? 3 : 6), neg = li === 3 && j % 2 === 1; return prop(n, d) ? { d, n, w, neg } : null; }, y => "C" + [y.w, y.n, y.d, y.neg])), S = r => r.neg ? MINUS : "", M = r => `<span class="nw">${S(r)}${wH(r.w, r.n, r.d)}</span>`, F_ = r => `<span class="nw">${S(r)}${fH(r.w * r.d + r.n, r.d)}</span>`, D_ = r => `${S(r)}${decT(rat(r.w * r.d + r.n, r.d))}`;
    return drawnQ("mx" + R.map(r => [r.w, r.n, r.d].join()).join("|"), { full:true, ask:"Each row is one amount, written three ways. Fill in the gaps.", steps:(L, key) => TQF(["Mixed number", "One fraction", "Decimal"], R.map((r, j) => { const C = [M(r), F_(r), D_(r)], k = j % 3; return C.map((c, q) => q === k ? c : { a:c }); }), key, "even"), why:R.map(r => `${S(r)}${wH(r.w, r.n, r.d)}: ${r.w} × ${r.d} + ${r.n} = ${r.w * r.d + r.n}`).slice(0, 2).join(". ") + "." });
  }
  /* ---------- D: which is bigger, and why ---------- */
  const wBig = (level, i, o, used) => quizQ(used, { sweet:[cmTop, cmHalf], mild:[cmOne, cmMult], medium:[cmWay, cmDen, cmMult], spicy:[cmDen, cmWay] }[level], level, "D");
  /* ---------- E: decimals side by side ---------- */
  function wDec(level, i, o, used){
    const li = li_(level), sg = (a, b) => a > b + 1e-12 ? "&gt;" : a < b - 1e-12 ? "&lt;" : "=";
    if(li === 0){ const z = uq(used, () => { const t = rnd(2, 9), h = Math.random() < .2 ? t * 10 : rnd(12, 95); return Math.abs(h - t * 10) > 35 || h % 10 === 0 && h !== t * 10 ? null : { t, h }; }, y => "E" + y.t + "|" + y.h), { t, h } = z, a = `0.${t}`, b = `0.${h}`, P = k => picS(hundQ([{ n:k ? t * 10 : 0, f:COLF.okF, lab:a }, { n:k ? h : 0, f:COLF.okF, lab:b }]), .19);
      return drawnQ("dq" + [t, h], { ask:"Each big square is 1. Shade each number. Then write &lt;, = or &gt; in the box.", fig:() => P(0), figKey:() => P(1), steps:(L, key) => SENP(`${a} ${BXK(sg(+a, +b), key, "sgB")} ${b}`), why:`${a} is ${t * 10} small squares, and ${b} is ${h}.` }); }
    const p = li === 1 ? 100 : 1000, e0 = rnd(0, 5), R = [...Array(4).keys()].map(j => uq(used, () => { let a, b; if(li === 1){ const t = rnd(1, 9), h = j === e0 ? t * 10 : rnd(3, 97); if(j !== e0 && h % 10 === 0) return null; a = `0.${t}`; b = h < 10 ? `0.0${h}` : `0.${h}`; } else { const t = rnd(11, 98), f = k => k >= 1000 ? (k / 1000).toFixed(3) : `0.${String(k).padStart(3, "0")}`; a = `0.${t}`; b = pick([f(t * 10 + pick([-6, -3, -1, 1, 4, 7])), f(Math.max(2, Math.round(t * pick([1, 1.01, .1]) * (li === 3 ? 10 : 1))))]); if(li === 3 && half()){ a = `${rnd(1, 9)}${a.slice(1)}`; b = a.slice(0, 2) + b.slice(2); } } if(Math.abs(+a - +b) > (li === 1 ? .3 : .4)) return null; return half() ? { a, b } : { a:b, b:a }; }, y => "E" + y.a + "|" + y.b)), c = x => String(Math.round(+x * p));
    return drawnQ("dt" + R.map(r => r.a + r.b).join(), { full:true, ask:`Count both numbers in ${partsW(p)}. Then write &lt;, = or &gt;.`, steps:(L, key) => TQF(["", "", "", `In ${partsW(p)}`, ""], R.map((r, j) => [r.a, { a:sg(+r.a, +r.b) }, r.b, { a:`${c(r.a)} and ${c(r.b)}`, f:`${LNF("xs")}<span class="wd"> and </span>${LNF("xs")}` }]), key, "decT").replace(/<th><\/th><\/tr>/, "</tr>"), why:`The number with more digits isn’t always bigger: count both in the same parts.` });
  }
  /* ---------- F: on the number line ---------- */
  const LNP = ["-1 3/4", "-7/4", "-1.6", "-1.5", "-4/3", "-1.1", "-9/10", "-3/4", "-0.7", "-2/3", "-0.45", "-1/3", "-0.3", "-1/5", "0.15", "1/4", "0.35", "2/5", "0.6", "5/8", "80%", "0.95", "6/5", "1 1/3", "1.4", "150%", "5/3", "1.85", "1 9/10"];
  function wLine(level, i, o, used){
    const li = li_(level); if(li === 0) return quizQ(used, i % 2 ? [cmArrow] : [cmPlace], level, "F"); if(li < 3 || i % 2) return quizQ(used, [li < 3 ? cmPlace : cmZoom], level, "F");
    const X = uq(used, () => { const L = shuffle(LNP).slice(0, 5).map(N_), V = L.map(z => z.q.v).sort((a, b) => a - b); return V.some((v, j) => j && v - V[j - 1] < .22) || V[0] > -.5 || new Set(L.map(z => z.k)).size < 3 ? null : L; }, y => "F" + y.map(nmT).join()), s = X.map((z, j) => [z, LTR[j]]).sort((a, b) => a[0].q.v - b[0].q.v), P = key => picS(lineQ({ W:860, a:-2, b:2, small:.5, at:key ? X.map((z, j) => [z.q.v, LTR[j], COLF.ok]) : [] }), .2, 172);
    return drawnQ("ln" + X.map(nmT).join(), { full:true, ask:"Mark each number on the line with a dot, and write its letter above it. Then write the letters in order, smallest first.", fig:() => P(false), figKey:() => P(true), body:LETS(X), steps:(L, key) => ANS("In order:", s.map(z => z[1]).join(", "), key), why:`${s.filter(z => z[0].k !== "d").slice(0, 3).map(z => `${nmH(z[0])} ${decOK(rat(Math.abs(z[0].q.n), z[0].q.d), 3) ? "=" : "≈"} ${vs(Math.round(z[0].q.v * 1000) / 1000, 3)}`).join(". ")}.` });
  }
  /* ---------- G: in order ---------- */
  const wOrder = (level, i, o, used) => quizQ(used, [cmOrd], level, "G", { full:true });
  /* ---------- H: in between ---------- */
  const wBtw = (level, i, o, used) => quizQ(used, { sweet:[cmShadeB], mild:[cmShadeB, cmBtwD], medium:[cmBtwD, cmBtwF], spicy:[cmFits, cmBtwF] }[level], level, "H");
  /* ---------- I: a fraction, a decimal, a picture ---------- */
  function wThree(level, i, o, used){
    const li = li_(level);
    if(li <= 1){ const R = [...Array(4).keys()].map(() => uq(used, () => li ? pick([5, 12, 15, 24, 25, 35, 36, 45, 48, 55, 64, 65, 75, 85, 88, 95, 8, 4]) : rnd(1, 9) * 10, y => "I" + y)), sq = n => picS(hundQ([{ n }]).replace(/viewBox="0 0 162\.0 184\.0"/, 'viewBox="0 0 162.0 162.0"'), .15, 30);
      return drawnQ("hs" + R.join(), { full:true, ask:"Each big square is 1. Write how much is shaded in three ways.", steps:(L, key) => `<div class="hsG">${R.map((n, j) => { const r = rat(n, 100); return `<div class="hsC">${sq(n)}<div class="stp">${li ? FB1(n, 100, "n", key) : FB1(n / 10, 10, "n", key)}</div><div class="stp">${key ? gK(vH(r)) : FBX(false)}<span class="wd">simplest</span></div><div class="stp">${key ? gK(decT(r)) : LNF("xs")}<span class="wd">decimal</span></div></div>`; }).join("")}</div>`, why:"" }); }
    const P = li === 2 ? [[3, 8], [5, 8], [7, 20], [9, 25], [1, 3], [2, 3], [5, 6], [1, 8], [3, 16], [1, 6], [11, 20], [4, 9]] : [[5, 12], [7, 16], [3, 11], [5, 6], [13, 40], [7, 9], [1, 7], [9, 32], [11, 15], [4, 11], [17, 25], [7, 12], [8, 15], [5, 24], [21, 80]], R = [...Array(4).keys()].map(() => uq(used, () => pick(P), y => "I" + y.join("/"))), D_ = ([n, d]) => { const t = decOf(rat(n, d)), stop = !t.rep, p2 = Math.round(n / d * 100) / 100; return [stop ? decT(rat(n, d)) : d === 7 ? "0.142857…" : dotH(decT(rat(n, d))), stop ? 0 : 1, vs(p2, 2)]; };
    return drawnQ("dv" + R.map(r => r.join("/")).join(), { full:true, ask:"Divide the top by the bottom. Does the decimal stop, or does it go on forever?", steps:(L, key) => TQF(["Fraction", "Decimal", "", "To 2 decimal places"], R.map(r => { const z = D_(r); return [fH(...r), { a:z[0] }, `<span class="cw${key && !z[1] ? " hitC" : ""}">stops</span><span class="cw${key && z[1] ? " hitC" : ""}">goes on</span>`, { a:`≈ ${z[2]}` }]; }), key, "dvT").replace(/≈ (0\.\d+)<\/b>/g, (m, a) => `${R.some(r => Math.abs(r[0] / r[1] - +a) < 1e-9) ? "=" : "≈"} ${a}</b>`), why:"It stops when the bottom, in simplest form, has no prime factors except 2 and 5." });
  }
  /* ---------- J: exact or about? ---------- */
  const wAbout = (level, i, o, used) => quizQ(used, { sweet:[mxSortJ, mxWay, mxNeed], mild:[mxWay, mxNeed, mxSortJ], medium:[mxPair, mxChain, mxWay, mxNeed], spicy:[mxChain, mxPair, mxNeed] }[level], level, "J");
  /* ---------- K: around us ---------- */
  const wReal = (level, i, o, used) => quizQ(used, { sweet:[ctx(0)], mild:[ctx(1)], medium:[ctx(2)], spicy:[ctx(3), cmBest] }[level], level, "K");
  /* two amounts from around us. Each is written its own way; the reason is written */
  const CTXK = [
    [["Ava has read 2/5 of a book. Ben has read 3/5 of the same book. Who has read more?", "Ava", "2/5", "Ben", "3/5"], ["Two pizzas are the same size. Mia eats 1/3 of hers, and Leo eats 1/4 of his. Who eats more?", "Mia", "1/3", "Leo", "1/4"], ["One jug holds 0.7 L, and one bottle holds 0.55 L. Which holds more?", "the jug", "0.7", "the bottle", "0.55"], ["A nail is 0.4 cm wide, and a screw is 0.38 cm wide. Which is wider?", "the nail", "0.4", "the screw", "0.38"], ["Tank A is 3/8 full, and tank B is 5/8 full. They are the same size. Which has more water?", "tank A", "3/8", "tank B", "5/8"], ["A red ribbon is 5/6 m, and a blue ribbon is 5/8 m. Which is longer?", "the red one", "5/6", "the blue one", "5/8"]],
    [["A recipe needs 2/3 of a cup of milk. Sam has 3/4 of a cup. Is that enough?", "the milk Sam has", "3/4", "the milk he needs", "2/3", 1], ["Zoe runs 1.35 km, and Max runs 1.4 km. Who runs further?", "Zoe", "1.35", "Max", "1.4"], ["One bag has a mass of 7/4 kg, and another is 1 1/2 kg. Which is heavier?", "the first bag", "7/4", "the second bag", "1 1/2"], ["A bolt is 5/8 of an inch wide. Will it go through a hole that is 9/16 of an inch wide?", "the bolt", "5/8", "the hole", "9/16", 2], ["Team A wins 4/5 of its games, and team B wins 7/10. Which team wins a bigger part of its games?", "team A", "4/5", "team B", "7/10"], ["A plant was 0.95 m tall in March, and it was 1.1 m tall in May. In which month was it taller?", "in May", "1.1", "in March", "0.95"]],
    [["Phone A is 5/8 charged, and phone B shows 60%. Which has more charge left?", "phone A", "5/8", "phone B", "60%"], ["Lin gets 17 out of 20 in one test and 22 out of 25 in the next. In which one does she do better?", "the first test", "17/20", "the second test", "22/25"], ["Shop A takes 1/3 off, and shop B takes 30% off the same price. Which saves you more?", "shop A", "1/3", "shop B", "30%"], ["The temperature was −1.5 °C at 6 am and −1.25 °C at 7 am. Did it get warmer or colder?", "at 7 am", "-1.25", "at 6 am", "-1.5", 1], ["One drink is 0.125 sugar, and another is 1/9 sugar. Which has more sugar in the same sized cup?", "the first drink", "0.125", "the second drink", "1/9"], ["Mix A is 3/7 juice, and mix B is 5/12 juice. Which tastes more of juice?", "mix A", "3/7", "mix B", "5/12"]],
    [["A diver is at −12 3/4 m, and a camera is at −12.8 m. Which is deeper?", "the diver", "-12 3/4", "the camera", "-12.8", 3], ["Kim gets in 13 of her 18 shots, and Jo gets in 0.72 of hers. Who has the better record?", "Kim", "13/18", "Jo", "0.72"], ["A drill bit is 0.31 of an inch wide, and a hole has to be at least 5/16 of an inch. Is the bit wide enough?", "the bit", "0.31", "the hole", "5/16", 4], ["One tap fills 5/11 of a tank in an hour, and another fills 0.45 of it. Which tap is faster?", "the first tap", "5/11", "the second tap", "0.45"], ["Oil A is $7 for 2 1/2 L, and oil B is $8 for 3 L. Which costs less for each litre?", "oil A", "2.8", "oil B", "8/3", 5]]
  ];
  /* why: both written the same way, then compared */
  function ctx(k){ return level => { const j = rnd(0, CTXK[k].length - 1), [q, a, x, b, y, m] = CTXK[k][j], X = N_(x), Y = N_(y), d = X.q.v - Y.q.v, win = m === 3 || m === 5 ? d < 0 ? a : b : d > 0 ? a : b, L = lcm(X.q.d, Y.q.d), same = L <= 60 && X.k !== "d" && Y.k !== "d" && X.k !== "p" && Y.k !== "p", dl = z => (vs(Math.abs(z.q.v), 4).split(".")[1] || "").length, p = decOK(X.q.v < 0 ? rat(-X.q.n, X.q.d) : X.q, 4) && decOK(Y.q.v < 0 ? rat(-Y.q.n, Y.q.d) : Y.q, 4) ? Math.max(dl(X), dl(Y)) : 4;
    const V = z => same ? fH(z.q.n * L / z.q.d, L) : z.q.v.toFixed(p).replace("-", MINUS), nm = z => { const h = V(z), w = nmH(z); return stripT(w).replace(/\s/g, "") === stripT(h).replace(/\s/g, "") ? "" : `${w} ${same || Math.abs(+z.q.v.toFixed(p) - z.q.v) < 1e-9 ? "=" : "≈"} ${h}`; }, hi = d > 0 ? X : Y, lo = d > 0 ? Y : X, P0 = [nm(X), nm(Y)].filter(Boolean).join(" and ");
    const ans = /warmer/.test(q) ? "Warmer" : m === 1 ? "Yes" : m === 2 || m === 4 ? "No" : cap(win), why = m === 5 ? "Oil A: 7 ÷ 2.5 = 2.80. Oil B: 8 ÷ 3 ≈ 2.67. So a litre of oil B costs about 13 cents less." : `${P0 ? P0 + ". " : ""}${V(hi)} &gt; ${V(lo)}.${m === 3 ? " The one further below 0 is deeper." : /warmer/.test(q) ? " Below 0, the one closer to 0 is warmer." : ""}`;
    return { cat:"cm-big", key:"ctx" + k + j, q:FRZ(q), pic:"", steps:[{ t:"ctx", why:() => why, ans }] }; }; }
  /* ---------- L: always, sometimes, never ---------- */
  const wAsn = (level, i, o, used) => quizQ(used, [cmAsn], level, "L", { full:true, steps:null });
  /* ---------- M: spot the mistake ---------- */
  const wMis = (level, i, o, used) => quizQ(used, [() => cmMis(level === "sweet" || level === "mild" ? "medium" : level)], level, "M", { full:true });
  /* ---------- N: strips to cut out ---------- */
  const STR = [1, 2, 3, 4, 5, 6, 8, 10, 12];
  function stripsS(){ const W = 880, h = 45, gp = 6; let s = "", y = 2; STR.forEach((d, j) => { const w = W / d; for(let k = 0; k < d; k++) s += (k ? `<line x1="${f1n(k * w)}" x2="${f1n(k * w)}" y1="${y}" y2="${y + h}" stroke="${COLF.line}" stroke-width="1.6"${" stroke-dasharray=\"5 4\""}/>` : "") + numG(k * w + w / 2, y + h / 2, d === 1 ? DN("1") : FN(1, d), d === 1 ? 24 : d > 9 ? 19.5 : 21, COLF.ink); s = `<rect x="1" y="${y}" width="${W - 2}" height="${h}" fill="${["#ffffff", "#dbeafe", "#fef3c7", "#dcfce7", "#fce7f3", "#ede9fe", "#ffedd5", "#ccfbf1", "#f1f5f9"][j]}" stroke="${COLF.ink}" stroke-width="2"/>` + s; y += h + gp; }); const back = s; return svgQ(W, y, back, "stripP", "Nine strips of the same length: one whole, and cut into halves, thirds, quarters, fifths, sixths, eighths, tenths and twelfths"); }
  function wStrips(level, i, o, used){
    if(used.has("N")) return null; used.add("N"); const li = Math.max(...o.levels.map(l => LVI[l]));
    const T = [[fH(1, 2), ["2/4", "3/6", "4/8", "5/10", "6/12"]], [fH(1, 3), ["2/6", "4/12"]], [fH(3, 4), ["6/8", "9/12"]], [fH(2, 5), ["4/10"]], [fH(5, 6), ["10/12"]]], C = [["2/3", "3/4"], ["3/5", "5/8"], ["5/6", "7/8"], ["3/10", "1/3"]].map(z => z.map(qOf));
    return drawnQ("strips", { full:true, cc:"wsStr", ask:"Cut out the nine strips. They are all one whole long. Fold or lay one strip against another to see which fractions line up.", fig:() => picS(stripsS(), .2, 176), steps:(L, key) => `<div class="prfH ind">1&ensp;Find every strip that has a fold line in the same place.</div>` + TQF(["Fraction", "Equal to"], T.map(([a, S]) => [a, { a:S.map(nH).join(", ") }]), key, "eqS") + `<div class="prfH ind">2&ensp;Lay the strips one above the other. Ring the bigger one.</div><div class="stp ind">${C.map(([a, b]) => `<span class="nwf"><span class="cw${key && a.v > b.v ? " hitC" : ""}">${vH(a)}</span><span class="cw${key && b.v > a.v ? " hitC" : ""}">${vH(b)}</span></span>`).join("&emsp;")}</div>` + QL("3&ensp;Which strip has no line in the same place as thirds or quarters, except at the ends? Why?", "Fifths. 5 shares no factor with 3 or 4, except 1", key) + (li >= 2 ? QL("4&ensp;Which strip would you add to show thirds, quarters and fifths together?", "Sixtieths: 60 is the lowest common multiple of 3, 4 and 5", key) : ""), why:"" });
  }
  /* ---------- O: fit the digits ---------- */
  function wDig(level, i, o, used){
    const li = li_(level); if(li === 3 && i % 2 === 1) return quizQ(used, [cmVia, cmDigits], level, "O"); if(li >= 2) return quizQ(used, [cmDigits], level, "O");
    const D = uq(used, () => { const s = shuffle([1, 2, 3, 4, 5, 6, 7, 8, 9]).slice(0, 3).sort((a, b) => a - b), V = [s[0] / s[1], s[0] / s[2], s[1] / s[2]]; return new Set(V.map(v => v.toFixed(4))).size === 3 && (li ? s[2] > 6 : s[2] <= 6) ? s : null; }, y => "O" + y), [a, b, c] = D, S = [[a, b], [a, c], [b, c]].sort((x, y) => x[0] / x[1] - y[0] / y[1]);
    return drawnQ("d3" + D, { ask:`Use two of the digits ${listAnd(D.map(String))} to make a fraction that is less than 1. There are three. Find them all, and write them in order, smallest first.`, steps:(L, key) => `<div class="stp ind ordP">${S.map((z, j) => (j ? `<span class="lt">&lt;</span>` : "") + FBX(key, ...z)).join("")}</div>`, why:`${fH(...S[0])}: ${S[0][0] === a && S[0][1] === c ? "the smallest top with the biggest bottom" : ""}.` });
  }
  /* ---------- P: fluency ---------- */
  function wFlu(level, i, o, used){
    const li = li_(level), fr = (hi, k) => uq2(used, () => frR(2, hi), y => "P" + k + y, () => "r" + Math.random()), a = fr([5, 8, 9, 12][li], "a"), k = rnd(2, [4, 6, 8, 12][li]), b = fr([5, 6, 9, 12][li], "b"), g = rnd(2, [3, 6, 9, 12][li]), m = fr([4, 6, 8, 12][li], "c"), w = rnd(1, [2, 4, 7, 11][li]), e = pick([[1, 2], [1, 4], [3, 4], [1, 5], [2, 5], [3, 10], [7, 10], [4, 5]].concat(li > 1 ? [[3, 8], [7, 20], [9, 25], [5, 8]] : [])), t = rnd(11, 97), tt = t % 10 ? t : t + 1, c1 = fr([6, 8, 10, 12][li], "d"), c2 = (() => { for(;;){ const z = frR(3, [6, 8, 10, 12][li]); if(z[0] * c1[1] !== c1[0] * z[1]) return z; } })(), big = c1[0] / c1[1] > c2[0] / c2[1];
    const Q = [[`${fH(...a)} = ${FB1("?", a[1] * k, "", false)}`, a[0] * k], [`${fH(b[0] * g, b[1] * g)} in simplest form`, fH(...b)], [`${wH(w, ...m)} as one fraction`, fH(w * m[1] + m[0], m[1])], [`${fH(w * m[1] + m[0] + m[1], m[1])} as a mixed number`, wH(w + 1, ...m)], [`${fH(...e)} as a decimal`, decT(rat(...e))], [`${li > 1 ? `0.${tt}` : `0.${tt % 10}`} as a fraction in simplest form`, vH(rat(li > 1 ? tt : tt % 10, li > 1 ? 100 : 10))], [`Which is bigger, 0.${Math.floor(tt / 10)} or 0.${String(tt).padStart(2, "0")}?`, tt % 10 ? `0.${tt}` : "equal"], [`&lt; or &gt;? ${fH(...c1)} □ ${fH(...c2)}`, big ? "&gt;" : "&lt;"]];
    return drawnQ("fl" + [a, b, m, c1].join(), { full:true, cc:"wsFlu", ask:"Quick ones.", steps:(L, key) => PARTS(Q, key), why:"" });
  }

  /* ---------- the page ---------- */
  const TYPES = [
    T_("A", "#1d4ed8", "#eff6ff", 2, "The same amount, smaller parts", "Bars to shade at Sweet and Mild. From Medium, chains of equal fractions.", "2/3 = 8/12: each third is cut into 4", "Cut every part.", SAFE(wSame), { max:30 }),
    T_("B", "#6d28d9", "#faf5ff", 2, "Simplest form", "Factor lists, the highest common factor, and pieces of the same length.", "12 and 18 share 1, 2, 3 and 6, so 12/18 = 2/3", "What goes into both?", SAFE(wSimp), { max:30 }),
    T_("C", "#0f766e", "#f0fdfa", 2, "Wholes and parts", "Mixed numbers from bars and lines, as one fraction, and as a decimal.", "2 3/4 = 11/4 = 2.75", "How many parts in the wholes?", SAFE(wMix), { max:20 }),
    T_("D", "#c2410c", "#fff7ed", 2, "Which is bigger, and why?", "The same tops, one part short of 1, more or less than a half, or parts of the same size. The reason is chosen, then written from Medium.", "5/6 is bigger than 4/5: less is missing", "What makes it bigger?", SAFE(wBig), { max:20 }),
    T_("E", "#0369a1", "#f0f9ff", 2, "Decimals side by side", "Hundredths to shade at Sweet. Then count both numbers in the same parts.", "0.4 is 40 hundredths, so 0.4 > 0.37", "Count them in the same parts.", SAFE(wDec), { max:20 }),
    T_("F", "#a21caf", "#fdf4ff", 2, "On the number line", "Read a line, and mark one. Below zero from Medium.", "−3/4 is between −1 and −0.5", "How big is one space?", SAFE(wLine), { max:12 }),
    T_("G", "#15803d", "#f0fdf4", 1, "Put them in order", "Four or five numbers, smallest first. Every kind of number, and below zero, at Medium and Spicy.", "−0.8 < −2/3 < 1/4 < 0.3", "Smallest first.", SAFE(wOrder), { max:20 }),
    T_("H", "#be185d", "#fdf2f8", 2, "Something in between", "Shade, or write, an amount between two others. More than one answer is right.", "between 1/3 and 1/2: 5/12", "Cut the parts smaller.", SAFE(wBtw), { max:20 }),
    T_("I", "#0e7490", "#ecfeff", 1, "Fractions and decimals", "Hundred squares, then dividing: does the decimal stop, or go on forever?", "3/8 = 0.375, and 1/3 = 0.333…", "Two ways to write one amount.", SAFE(wThree), { max:4 }),
    T_("J", "#b45309", "#fffbeb", 2, "Exact or about?", "What does the job need? Round up or down for groups, and when to round.", "7.3 cars: you need 8", "Who uses the number?", SAFE(wAbout), { max:12 }),
    T_("K", "#4338ca", "#eef2ff", 2, "Around us", "Two amounts, written in different ways. Which is more, and how do you know?", "5/8 of a charge is more than 60%", "Write them the same way.", SAFE(wReal), { max:6 }),
    T_("L", "#7c3aed", "#f5f3ff", 1, "Always, sometimes or never?", "Statements to test with numbers of your own.", "“a bigger bottom number is a bigger fraction”", "Can you find one that breaks it?", SAFE(wAsn), { max:3, na:LO, naWhy:"Medium and Spicy" }),
    T_("M", "#dc2626", "#fef2f2", 1, "Spot the mistake", "Somebody’s claim to put right.", "“0.35 is bigger than 0.4, because 35 is bigger than 4”", "What would you say?", SAFE(wMis), { max:6 }),
    T_("N", "#334155", "#f8fafc", 1, "Fraction strips", "A page to cut out: nine strips of the same length, and what to find with them.", "1/2 lines up with 2/4, 3/6, 4/8 …", "Scissors.", SAFE(wStrips), { max:1, off:true, tag:"scissors", tagCls:"extra" }),
    T_("O", "#a16207", "#fefce8", 2, "Fit the digits", "Make fractions from the digits you are given.", "2, 3, 5: 2/5 < 3/5 < 2/3", "Try them all.", SAFE(wDig), { max:12, off:true, mix:true, tag:"puzzle", tagCls:"extra" }),
    T_("P", "#475569", "#f8fafc", 1, "Fluency", "Eight quick ones.", "5/8 = 0.625", "Quick ones.", SAFE(wFlu), { max:12, off:true, tag:"extra", tagCls:"extra" })
  ];
  TYPES.forEach(z => { const h = z.head(), x = z.ex(); z.ex = () => `<span>${FRZ(x)}</span>`; z.head = () => FRZ(h); z.desc = FRZ(z.desc); });
  function example(o){
    OPTS = o; if(!["A", "B", "C", "D", "E", "F", "G", "H", "I", "J", "K", "L", "M", "O", "P"].some(onT)) return "";
    const same = ["A", "B", "C"].some(onT), big = ["D", "E", "F", "G", "H", "K", "M"].some(onT);
    if(same && !big) return exS(BARS([{ n:2, d:3, lab:FN(2, 3) }, { n:8, d:12, lab:FN(8, 12) }], { h:30, k:.16 }), `write ${fH(2, 3)} in twelfths`, [["Cut", "3 × 4 = 12", "each third is cut into 4"], ["Count", "2 × 4 = 8", "the shaded parts are cut as well"], ["So", `${fH(2, 3)} = ${fH(8, 12)}`, "the same amount"]]);
    return exS(BARS([{ n:3, d:4, lab:FN(3, 4) }, { n:2, d:3, lab:FN(2, 3), c:COLF.b, f:COLF.bF }], { h:30, k:.16 }), `which is bigger, ${fH(3, 4)} or ${fH(2, 3)}?`, [["Look", "each is one part short of 1", ""], ["Think", "a quarter is less than a third", ""], ["So", `${fH(3, 4)} is bigger`, "it has less missing"], ["Check", `${fH(9, 12)} &gt; ${fH(8, 12)}`, "both in twelfths"]]);
  }
  startPage({ title:"Comparing and Ordering Fractions and Decimals", paper:"Comparing and Ordering Fractions and Decimals", code:() => "Stage 4 · MA4\u2011FRC\u2011C\u201101",
    types:TYPES, levels:LV_(["bars to shade, and lines to read", "count both in the same parts", "say why first, and below zero", "find numbers that fit, and explain"]), example,
    yourTurn:turnQ([["AB", "Write a fraction that isn’t in simplest form. Can someone simplify it in one step?"], ["C", "Write the same amount in as many ways as you can in one minute."], ["DE", "Write two fractions that are hard to compare. Can someone find a quick way?"], ["FG", "Write five numbers between −1 and 1 for someone to put in order."], ["H", "Choose two fractions that are very close. Can someone find one between them?"], ["I", "Find a fraction with a decimal that repeats three digits over and over."], ["J", "Write about one job that needs an exact number, and one that doesn’t."], ["K", "Find two amounts at home that are written in different ways. Which is more?"], ["O", "Choose four digits. What is the smallest fraction you can make with them?"]], ["Write a question like one on this page, and its answer. Swap with someone.", "Explain to someone how you can compare two fractions without a common denominator."]),
    api:{} });
