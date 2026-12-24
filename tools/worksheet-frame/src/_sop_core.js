  /* =====================================================================
     SHAPES ON THE PLANE: THE WORKSHEET'S BANK (built file: do not edit)
     Written by tools/linear-path-quiz/build.py: the teaching tools' engines, cut from their tool-shell sources and
     wrapped; the quizzes' question makers; then the linear family's ws/common.js, ws/pcom.js and ws/sop.js.
     Change a tool's maths or these files, then re-run build.py and tools/worksheet-frame/rebuild.py . shapes-on-the-plane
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
ENG.ot = (function(HOOK){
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
     THE MATHS: two points, one triangle, three questions
     ===================================================================== */
  /* everything about two points. L is the left-hand one (the lower one if they are in line), N the other */
  function intFacts(A, B){
    const lr = A[0] < B[0] || A[0] === B[0] && A[1] <= B[1], L = lr ? A : B, N = lr ? B : A, run = r6(N[0] - L[0]), rise = r6(N[1] - L[1]);
    return { A, B, L, N, ln:lr ? "A" : "B", rn:lr ? "B" : "A", run, rise, w:Math.abs(run), h:Math.abs(rise), up:run === 0, lev:rise === 0, m:rat(rise, run), M:[r6((A[0] + B[0]) / 2), r6((A[1] + B[1]) / 2)], d2:r6(run * run + rise * rise), d:Math.hypot(run, rise) };
  }
  const whole = d2 => isInt(Math.sqrt(d2) * 2);
  const dH = d2 => whole(d2) ? vs(Math.sqrt(d2)) : `${RAD(vs(d2))} ≈ ${vs(Math.sqrt(d2), 1)}`, dT = d2 => whole(d2) ? vs(Math.sqrt(d2)) : "about " + vs(Math.sqrt(d2), 1);

  /* ---------------- making questions ---------------- */
  const GDEN = [1, 2, 3, 4, 5, 6, 8], TRIP = [[4, 3], [3, 4], [8, 6], [6, 8], [12, 5]];
  const okM = r => GDEN.includes(r.d) && Math.abs(r.v) >= 1 / 6 - 1e-9 && Math.abs(r.v) <= 4;
  /* where the left-hand point can be */
  function place(run, rise){
    const q1 = S.set.quad === "first", X = q1 ? [0, 12] : [-7, 7], Y = q1 ? [0, 9] : [-6, 6], x = [X[0], X[1] - Math.max(0, run)], y = [Y[0] + Math.max(0, -rise), Y[1] - Math.max(0, rise)];
    if(x[1] < x[0] || y[1] < y[0]) return null; const L = [rnd(x[0], x[1]), rnd(y[0], y[1])], N = [L[0] + run, L[1] + rise];
    /* most of the time the interval crosses an axis, so negative numbers have to be counted through zero */
    if(!q1 && Math.random() < .6 && !(L[0] < 0 && N[0] > 0 || L[1] * N[1] < 0)) return null; return Math.random() < .78 ? [L, N] : [N, L];
  }
  function makeInt(o){
    for(let i = 0; i < 6000; i++){
      let run = rnd(2, 9), rise = rnd(1, 8); if(o.trip) [run, rise] = pick(TRIP); if(o.even){ run = 2 * rnd(1, 5); rise = 2 * rnd(1, 4); } if(o.odd && run % 2 === 0 && rise % 2 === 0) continue;
      if(o.grad && (!okM(rat(rise, run)) || run + rise < 5)) continue; if(o.root && (whole(run * run + rise * rise) || run === rise || run + rise < 6 || Math.min(run, rise) < 2)) continue; if(run + rise < 5) continue;
      if(o.sign === "up" || o.sign !== "down" && Math.random() < .55){} else rise = -rise;
      const P = place(run, rise); if(P) return { A:P[0], B:P[1] };
    }
    return { A:[-2, 1], B:[6, 7] };
  }
  function makeLevel(o){ for(let i = 0; i < 2000; i++){ const d = o.odd ? 2 * rnd(1, 4) + 1 : 2 * rnd(2, 5), lev = Math.random() < .55, P = place(lev ? d : 0, lev ? 0 : d); if(P && (lev || d <= 8)) return { A:P[0], B:P[1] }; } return { A:[-5, 2], B:[3, 2] }; }
  /* two ramps: [across, up]. tall: the taller one isn't the steeper one · diff: up is the same amount less than across in both · same: just as steep */
  const TWO = { tall:[[[4, 3], [8, 5]], [[2, 2], [8, 4]], [[3, 2], [8, 4]], [[5, 4], [9, 6]], [[2, 1], [8, 3]], [[3, 3], [8, 6]]], diff:[[[3, 1], [6, 4]], [[4, 2], [8, 6]], [[2, 1], [5, 4]], [[5, 3], [8, 6]], [[4, 1], [8, 5]]],
    same:[[[3, 2], [6, 4]], [[4, 3], [8, 6]], [[2, 1], [8, 4]], [[5, 2], [10, 4]], [[2, 2], [5, 5]]], plain:[[[6, 2], [5, 4]], [[4, 3], [8, 3]], [[6, 3], [6, 5]]] };
  /* A is the one with the smaller numbers in lowest terms, so there are other ramps just as steep to find at the end */
  function makeTwo(){ const t = pick(["tall", "tall", "diff", "diff", "same", "plain"]), p = pick(TWO[t]); return { kind:"two", type:t, a:p[0], b:p[1] }; }
  function makeFlat(){ const A = S.set.quad === "first" ? [rnd(1, 3), rnd(2, 3)] : [rnd(-4, 0), rnd(-2, 0)]; return Object.assign({ kind:"flat", A }, pick([{ R:6, lo:3, hi:6, runs:[6, 3, 2, 1, .5] }, { R:4, lo:2, hi:4, runs:[4, 2, 1, .5] }])); }
  /* five intervals, each in its own part of the plane: one level, one upright, and three that slope */
  function makeSort(){
    const q1 = S.set.quad === "first", X = q1 ? [[1, 4], [5, 8], [9, 12]] : [[-7, -4], [-2, 2], [4, 7]], Y = q1 ? [[5, 8], [1, 4]] : [[2, 5], [-5, -2]], cells = shuffle([[0, 0], [1, 0], [2, 0], [0, 1], [1, 1], [2, 1]]).slice(0, 5);
    const T = shuffle(["zero", "und", "pos", "neg", pick(["pos", "neg"])]), L = cells.map(([i, j], n) => {
      const t = T[n], [a, b] = X[i], [c, d] = Y[j], w = b - a;
      if(t === "zero"){ const y = rnd(c, d); return { t, p:[a, y], q:[b, y] }; }
      if(t === "und"){ const x = i === 1 && !q1 ? pick([-1, 1, 2, -2]) : rnd(a, b); return { t, p:[x, c], q:[x, d] }; }
      const run = rnd(Math.min(2, w), w), rise = rnd(1, d - c), x = rnd(a, b - run), y = rnd(c, d - rise); return t === "pos" ? { t, p:[x, y], q:[x + run, y + rise] } : { t, p:[x, y + rise], q:[x + run, y] };
    });
    return { kind:"sort", list:L.sort((a, b) => (a.p[0] + a.q[0]) - (b.p[0] + b.q[0])) };
  }
  /* an access ramp: rise and run in metres, always 1 in a whole number (or a half) */
  function makeRamp(){ return Object.assign({ kind:"ramp" }, pick([[.5, 4], [.5, 5], [.5, 7], [.5, 8], [.4, 4], [.4, 2.4], [.4, 6], [.3, 3], [.3, 4.8], [.6, 6], [.6, 4.8], [.6, 9], [.2, 2], [.2, 3]].map(([rise, run]) => ({ rise, run })))); }
  function makeRoof(){ return Object.assign({ kind:"roof" }, pick([[10, 3], [8, 3], [8, 4], [6, 2], [12, 4], [10, 2], [12, 3], [8, 2]].map(([w, h]) => ({ w, h })))); }
  /* a hill on a map: squares are 100 m, contours every 20 m. ups = how far apart the contours are, from A to B */
  function makeMap(){
    const [n, run] = pick([[3, 3], [3, 6], [4, 4], [4, 8], [5, 4], [5, 5], [5, 5]]), hA = pick([40, 60, 80]), p = pick([.62, 1.7, "s"]), g = t => p === "s" ? t + Math.sin(t * 2 * Math.PI) * .13 : Math.pow(t, p);
    return { kind:"map", hA, n, run, x0:1.4 + (8 - run) * .28, at:Array.from({ length:n + 1 }, (_, i) => r6(run * g(i / n))), sh:p === "s" ? "mid" : p < 1 ? "high" : "low", seed:rnd(1, 9) };
  }
  const CITY = [["the station", "the library"], ["the school", "the pool"], ["the bus stop", "the museum"], ["the market", "the park"]];
  /* two points and home: which is closer? Adding across and up, or looking at the bigger number, often says the wrong one */
  const WHICH = [[[5, 5], [7, 1]], [[4, 4], [6, 0]], [[3, 4], [5, 1]], [[2, 6], [5, 4]], [[6, 3], [7, 0]], [[4, 5], [6, 2]], [[5, 5], [7, 2]], [[3, 6], [7, 0]], [[1, 6], [4, 4]]];
  function makeWhich(){ const [a, b] = pick(WHICH), q1 = S.set.quad === "first", f = p => { let z = Math.random() < .5 ? [p[0], p[1]] : [p[1], p[0]]; return q1 ? z : [z[0] * pick([1, -1]), z[1] * pick([1, -1])]; }; for(let i = 0; i < 60; i++){ const P = f(a), Q = f(b); if(Math.hypot(P[0] - Q[0], P[1] - Q[1]) > 3 && Math.abs(P[1]) < 7 && Math.abs(Q[1]) < 7) return Object.assign({ kind:"which" }, Math.random() < .5 ? { P, Q } : { P:Q, Q:P }); } return { kind:"which", P:a, Q:[b[1], b[0]] }; }

  /* =====================================================================
     THE TOOL: its tabs, settings and questions
     ===================================================================== */
  const STORE = "mmt.oneTriangle.v1";
  const TABS = [1, 2, 3, 4];
  const TAG = { 1:"How steep?", 2:"Halfway", 3:"How far?", 4:"With formulas" };
  const SET0 = { tab:1, k1:"mix", k2:"mix", k3:"mix", k4:"all", quad:"all", sign:"mix", half:true, form:"frac", pred:true, what:true, sq:true };
  /* the kinds that are two points on the plane: they can be taken from tab to tab */
  const TWOP = ["one", "any", "level", "dist", "all", "m", "M", "d"], twoP = q => !!q && TWOP.includes(q.kind);
  const ON_TAB = { 1:"one", 2:"any", 3:"dist", 4:"all" };
  /* the same two points, another question: what is on the board goes with you to the next tab */
  function carry(t){
    const q = S.q; if(!twoP(q) || q.tab === t) return null; const L = S.live, A = L && L.A || q.A, B = L && L.B || q.B, k = t === 4 && ["m", "M", "d"].includes(S.set.k4) ? S.set.k4 : ON_TAB[t];
    return { tab:t, kind:t === 2 && (A[0] === B[0] || A[1] === B[1]) ? "level" : k, A:A.slice(), B:B.slice(), same:true, own:q.own };
  }
  const START = t => ({ tab:t, kind:ON_TAB[t], A:[-2, 1], B:[6, 7] });
  const DEFQ = { 1:() => carry(1) || START(1), 2:() => carry(2) || START(2), 3:() => carry(3) || START(3), 4:() => carry(4) || START(4) };
  function derive(q){
    if(twoP(q)) return intFacts(q.A, q.B);
    if(q.kind === "back"){ const B = [r6(2 * q.M[0] - q.A[0]), r6(2 * q.M[1] - q.A[1])]; return intFacts(q.A, B); }
    if(q.kind === "city") return Object.assign(intFacts(q.A, q.B), { city:true });
    if(q.kind === "two"){ const a = rat(q.a[1], q.a[0]), b = rat(q.b[1], q.b[0]); return { a, b, ok:Math.abs(a.v - b.v) < 1e-9 ? "s" : a.v > b.v ? "a" : "b" }; }
    if(q.kind === "flat") return { A:q.A, at:(run, rise) => [q.A[0] + run, q.A[1] + rise] };
    if(q.kind === "sort") return { list:q.list };
    if(q.kind === "ramp"){ const n = r6(q.run / q.rise); return { n, m:rat(q.rise, q.run), ok:n >= 14 - 1e-9 || q.run <= 1.9, need:r6(q.rise * 14) }; }
    if(q.kind === "roof") return { m:rat(q.h, q.w / 2) };
    if(q.kind === "map"){ const rise = q.n * 20; return { rise, run:q.run * 100, hB:q.hA + rise, m:rat(rise, q.run * 100) }; }
    if(q.kind === "which"){ const p = q.P[0] ** 2 + q.P[1] ** 2, r = q.Q[0] ** 2 + q.Q[1] ** 2; return { p, r, ok:p === r ? "s" : p < r ? "P" : "Q" }; }
    return {};
  }
  function makeQ(t, set){
    const m = (k, l) => k === "mix" ? pick(l) : k; let q;
    if(t === 1){ const k = m(set.k1, ["one", "one", "one", "two", "two", "flat", "sort", "ramp", "roof", "map"]); q = k === "one" ? Object.assign({ kind:"one" }, makeInt({ grad:true, sign:set.sign })) : k === "two" ? makeTwo() : k === "flat" ? makeFlat() : k === "sort" ? makeSort() : k === "ramp" ? makeRamp() : k === "roof" ? makeRoof() : makeMap(); }
    else if(t === 2){
      const k = m(set.k2, ["any", "any", "any", "level", "back"]), odd = set.half && Math.random() < .35;
      if(k === "level") q = Object.assign({ kind:"level" }, makeLevel({ odd }));
      else { q = Object.assign({ kind:"any" }, makeInt(odd ? { odd:true } : { even:true })); if(k === "back") q = { kind:"back", A:q.A, M:intFacts(q.A, q.B).M }; }
    }
    else if(t === 3){
      const k = m(set.k3, ["trip", "trip", "root", "root", "city", "which"]);
      if(k === "which") q = makeWhich();
      else if(k === "city"){ const [run, rise] = pick(TRIP.concat([[5, 4], [6, 3], [7, 4]])), up = Math.random() < .6; q = { kind:"city", A:[0, up ? 0 : rise], B:[run, up ? rise : 0], at:pick(CITY) }; }
      else q = Object.assign({ kind:"dist" }, makeInt(k === "trip" ? { trip:true } : { root:true }));
    }
    else { const k = m(set.k4, ["m", "M", "d"]); q = Object.assign({ kind:k }, makeInt(k === "m" ? { grad:true, sign:"mix" } : k === "M" ? { even:Math.random() < .6 } : k === "d" ? (Math.random() < .5 ? { trip:true } : { root:true }) : Math.random() < .6 ? { trip:true, even:false } : { grad:true })); }
    return Object.assign(q, { tab:t });
  }
  function okQ(q){
    if(!twoP(q)) return { ok:true }; if(eqP(q.A, q.B)) return { ok:false, msg:"Use two different points." };
    if([...q.A, ...q.B].some(v => Math.abs(v) > 40)) return { ok:false, msg:"Use numbers from −40 to 40." }; return { ok:true };
  }
  const qSig = q => JSON.stringify(Object.assign({}, q, { same:0, own:0 }));
  /* the outcome each question belongs to: [code, words, path?] */
  function outcomeOf(q){
    if(q.tab === 4) return ["MA5-LIN-P-01", "Path: apply formulas for the gradient, midpoint and distance", true];
    return ["MA5-LIN-C-01", q.tab === 3 ? "Core: find the distance between 2 points on the Cartesian plane" : "Core: find the midpoint and gradient of an interval on the Cartesian plane"];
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


  /* =====================================================================
     THE STEPS
     ===================================================================== */
  function stepsFor(add, q, R, set){
    if(q.kind === "one") stepsOne(add, q, R, set);
    else if(q.kind === "two") stepsTwo(add, q, R, set);
    else if(q.kind === "flat") stepsFlat(add, q, R, set);
    else if(q.kind === "sort") stepsSort(add, q, R, set);
    else if(q.kind === "ramp") stepsRamp(add, q, R, set);
    else if(q.kind === "roof") stepsRoof(add, q, R, set);
    else if(q.kind === "map") stepsMap(add, q, R, set);
    else if(q.kind === "back") stepsBack(add, q, R, set);
    else if(q.tab === 2) stepsMid(add, q, R, set);
    else if(q.kind === "which") stepsWhich(add, q, R, set);
    else if(q.tab === 3) stepsDist(add, q, R, set);
    else stepsForm(add, q, R, set);
  }
  const coW = (n, p) => `<b class="${n === "A" ? "cStart" : "cT"}">${n}</b>: ${p[0] ? `${vs(Math.abs(p[0]))} ${p[0] < 0 ? "left" : "right"}` : "0 across"}, ${p[1] ? `${vs(Math.abs(p[1]))} ${p[1] < 0 ? "down" : "up"}` : "0 up"}`;
  /* from −2 to 6: 2 to reach zero, then 6 more */
  const spanW = (a, b) => `from ${vs(a)} to ${vs(b)}` + (a * b < 0 ? ` (${vs(Math.abs(a))} to reach zero, then ${vs(Math.abs(b))} more)` : "");
  const plotStep = (add, R) => add("plot", "Plot and join", "The first number says how far along, the second how far up or down. Join the two points: that is the interval AB.", { dur:3600, lin:.04, say:`${coW("A", R.A)}<br>${coW("B", R.B)}` });
  const wayOf = R => R.rise < 0 ? "down" : "up";

  /* ---------------- tab 1: one interval ---------------- */
  function stepsOne(add, q, R, set){
    const P = R.ln, N = R.rn, dn = R.rise < 0, way = wayOf(R), run = vs(R.run), rise = vs(R.rise), h = vs(R.h), am = absR(R.m), gT = ratT(am), a = am.v;
    plotStep(add, R);
    if(R.lev || R.up){
      add("tri", R.lev ? "Across, then up" : "Across, then up", R.lev ? `Go across from ${P} until you are under ${N}. You are already there: there is no going up.` : `${N} is straight above ${P}. There is no going across.`, { dur:1800, say:R.lev ? `The run is ${O(run)}.<br>The rise is ${O(0)}.` : `The run is ${O(0)}.<br>The rise is ${O(rise)}.`, w:[`run = ${run}`, `rise = ${rise}`] });
      add("name", "The gradient", R.lev ? `Up 0 for every 1 across: a level interval has a gradient of 0.` : `Up how much for every 1 across? It never goes across, so there is no answer.`, { say:R.lev ? `gradient = ${FR("rise", "run")} = 0` : `gradient = ${FR("rise", "run")}<br>We can’t divide by 0.`, w:[{ h:`${LV("m")} = ${FR("rise", "run")} = ${FR(rise, run)}${R.lev ? " = 0" : ""}`, ans:R.lev }].concat(R.up ? [SENT("The gradient is undefined.", { ans:true })] : []) });
      add("live", "Explore", `Drag A and B. When is the gradient negative? When is it 0? When is there no gradient?`, { side:liveOne, sideKey:"live" });
      return;
    }
    add("dir", "Up or down?", "Read an interval from left to right, the way we read a line of writing.", { dur:1500, ask:{ q:"From left to right, the interval goes…", ok:way, opts:[["up", "up"], ["down", "down"]], why:{ [way]:`Yes: ${way}, so the gradient will be <b>${dn ? "negative" : "positive"}</b>.`, [dn ? "up" : "down"]:`Start at the left-hand end, ${P}, and follow it to the right.` } }, w:[SENT(`${cap(way)} from left to right: the gradient is ${dn ? "negative" : "positive"}.`, { gate:"dir" })] });
    if(set.pred) add("pred", "How steep, roughly?", `The dashed line goes ${way} 1 for every 1 across.`, { ask:{ q:"Is AB steeper than the dashed line?", hold:true, ok:Math.abs(a - 1) < 1e-9 ? "same" : a > 1 ? "more" : "less", opts:[["more", "Yes, steeper"], ["less", "No, not as steep"], ["same", "Just as steep"]] } });
    add("tri", `Across, then ${way}`, `From ${P}, go across until you are ${dn ? "above" : "under"} ${N}, then straight ${way}. The interval is the longest side of a right-angled triangle.`, { dur:2400, say:() => G.wide ? `The <b>run</b> is ${O(run)}: ${spanW(R.L[0], R.N[0])}.<br>The <b>rise</b> is ${O(rise)}: ${spanW(R.L[1], R.N[1])}${dn ? ". Going down, the rise is negative" : ""}.` : `run ${O(run)}, rise ${O(rise)}`, w:[`run = ${run}`, `rise = ${rise}`] });
    add("one", "For every 1 across", `Take the run 1 at a time. Every step goes ${way} by the same amount: ${h} ÷ ${run}.`, { dur:2800, say:`${cap(way)} ${O(gT)}<br>for every 1 across`, w:[{ h:tabX([[`${run} across`, `${h} ${way}`, `÷ ${run}`], ["1 across", `${gT} ${way}`]]), until:"what" }] });
    add("name", "The gradient", "", { tipNow:() => { const v = S.votes.pred, w = { more:"steeper than the dashed line", less:"not as steep as the dashed line", same:"just as steep as the dashed line" }[v], ok = v === (Math.abs(a - 1) < 1e-9 ? "same" : a > 1 ? "more" : "less"); return `The rise for every 1 of run is the gradient, m.${v ? ` You said ${w}. ${ok ? "Yes: " : "Look again: "}${gT} is ${Math.abs(a - 1) < 1e-9 ? "exactly" : a > 1 ? "more than" : "less than"} 1.` : ""}`; }, say:`gradient = ${FR("rise", "run")}`, w:[{ h:`${LV("m")} = ${FR("rise", "run")} = ${FR(rise, run)}${R.m.d === R.run ? "" : ` = ${ratH(R.m)}`}`, ans:true }] });
    add("any", "Any triangle on the line", "Drag the two purple points along the line to make other triangles. What changes? What stays the same?", { side:anyCard, sideKey:"any", w:[SENT(`Every triangle on this line has the same shape, so rise ÷ run is always ${ratT(R.m)}.`, { end:true, until:"live" })] });
    if(set.what){
      const m2 = rat(R.h + 2, R.run + 2), ok = Math.abs(m2.v - a) < 1e-9 ? "same" : m2.v > a ? "more" : "less", need = ratT({ n:am.n * 2 / gcd(am.n * 2, am.d), d:am.d / gcd(am.n * 2, am.d), v:a * 2 }), f = FR(vs(R.h + 2), vs(R.run + 2)), stay = `To stay on the line, 2 more across needs ${need} more ${way}`;
      add("what", "What if…?", `${N} moves 2 more across and 2 more ${way}. Decide first, then check with the triangles.`, { ask:{ q:"Is the new interval just as steep?", ok, opts:[["same", "Yes: 2 more each way"], ["more", "No, it’s steeper"], ["less", "No, not as steep"]], why:{ same:ok === "same" ? `Yes, this time. The gradient is 1, so 2 more across goes with 2 more ${way}.` : `${stay}, not 2. Steepness compares by dividing, not by adding.`, more:ok === "more" ? `Yes: ${f} is more than ${FR(h, run)}. ${stay}.` : `${stay}. This one goes ${2 > a * 2 ? "further" : "only"} 2.`, less:ok === "less" ? `Yes: ${f} is less than ${FR(h, run)}. ${stay}.` : `${stay}. This one goes ${2 > a * 2 ? "further: " : "only "}2.` } }, w:[{ h:`${FR(vs(R.h + 2), vs(R.run + 2))} ${decE(m2.v)} &nbsp; ${FR(h, run)} ${decE(a)}`, gate:"what", until:"live" }] });
    }
    add("live", "Explore", `Drag A and B. When is the gradient negative? When is it 0? When is there no gradient?`, { side:liveOne, sideKey:"live" });
  }

  /* ---------------- tab 1: which is steeper? ---------------- */
  function stepsTwo(add, q, R, set){
    const [ar, au] = q.a, [br, bu] = q.b, nm = { a:"ramp A", b:"ramp B", s:"just as steep" }, tall = au > bu ? "a" : bu > au ? "b" : null, FA = FR(au, ar), FB = FR(bu, br);
    const why = v => v === R.ok ? "" : v === "s" ? ` You said just as steep. ${ar - au === br - bu ? `Both go up ${vs(ar - au)} less than they go across, but steepness compares by dividing.` : ""}` : ` You said ${nm[v]}.${v === tall ? ` It is taller, but it also goes further across.` : ""}`;
    add("pred", "Which is steeper?", "Every square is 1 metre. Decide before anything is worked out.", { ask:{ q:"Which ramp is steeper?", hold:true, ok:R.ok, opts:[["a", "Ramp A"], ["b", "Ramp B"], ["s", "They are just as steep"]] }, w:[{ h:tabX([["A", `${ar} m across, ${au} m up`], ["B", `${br} m across, ${bu} m up`]]) }] });
    add("cut", "For every 1 metre across", "Cut each ramp into slices 1 m wide. How far does each one go up in the first metre?", { dur:2400, say:`<b class="cT">A</b> goes up ${O(ratT(R.a) + " m")}<br><b class="cTimes">B</b> goes up ${O(ratT(R.b) + " m")}<br>for every 1 m across`, w:[{ h:`A: ${FA} ${decE(R.a.v)}` }, { h:`B: ${FB} ${decE(R.b.v)}` }] });
    add("over", "From the same corner", "", { dur:2200, tipNow:() => `Slide B across so that both start at the same corner. ${R.ok === "s" ? "One ramp lies along the other: they are just as steep." : `Ramp ${R.ok.toUpperCase()} is above the other all the way: it is steeper.`}${S.votes.pred ? why(S.votes.pred) : ""}`, say:R.ok === "s" ? "One lies along the other." : `Ramp ${R.ok.toUpperCase()} is steeper.`, w:[SENT(R.ok === "s" ? `Just as steep: rise ÷ run is ${ratT(R.a)} for both.` : `${R.ok === "a" ? decS(R.a.v) + " is more than " + decS(R.b.v) : decS(R.b.v) + " is more than " + decS(R.a.v)}, so ramp ${R.ok.toUpperCase()} is steeper.`, { ans:true })] });
    add("live", "Make them just as steep", "Drag the top of the purple ramp to make it just as steep as the other one. How many ways can you find? What do you notice about them?", { side:matchCard, sideKey:"live" });
  }

  /* ---------------- tab 1: level and upright ---------------- */
  const flatT = rows => `<table class="tb"><tr><th>rise</th><th>run</th><th>rise ÷ run</th></tr>${rows.map(r => `<tr class="${r[3] || ""}"><td>${r[0]}</td><td>${r[1]}</td><td>${r[2]}</td></tr>`).join("")}</table>`;
  function stepsFlat(add, q, R, set){
    const r = q.R, rows1 = [], row = (rise, run) => [vs(rise), run === .5 ? "½" : vs(run), run === 0 ? "?" : ratT(rat(rise, run))];
    for(let y = q.lo; y >= -1; y--) rows1.push(row(y, r));
    const T1 = n => ({ h:() => { const a = rows1.slice(0, n).map(x => x.slice()); if(n === q.lo + 1 && S.step === IDX.level && S.votes.level == null) a[n - 1][2] = "?"; a[n - 1][3] = "on"; return flatT(a); }, tab:true, live:true }), rows2 = q.runs.map(x => row(q.hi, x));
    add("start", "An ordinary interval", `Up ${q.lo} for a run of ${r}. Now watch what happens when B comes down.`, { say:`gradient = ${FR(q.lo, r)}`, w:[Object.assign(T1(1), { until:"level" })] });
    add("level", "Bring B down until it is level", `The run stays ${r}. The rise gets smaller and smaller.`, { dur:3000, lin:.04, ask:{ q:"Now the rise is 0. What is the gradient?", ok:"0", opts:[["0", "0"], ["1", "1"], [String(r), vs(r)], ["u", "undefined"]], why:{ 0:`Yes: 0 ÷ ${r} = 0. It goes up 0 for every 1 across.`, 1:`A gradient of 1 goes up 1 for every 1 across. This doesn’t go up at all.`, [String(r)]:`${r} is the run. The gradient is rise ÷ run: 0 ÷ ${r}.`, u:`We can work out 0 ÷ ${r}: nothing shared into ${r} equal parts is 0 each.` } }, w:[Object.assign(T1(q.lo + 1), { until:"below" })] });
    add("below", "Keep going", `Below level, the rise is negative, so the gradient is negative too. A gradient of 0 sits between the positive and the negative ones.`, { dur:1600, say:`Level is ${GR(0)}:<br>not going up, not going down.`, w:[Object.assign(T1(q.lo + 2), { until:"stand" })] });
    add("stand", "Now stand it up", `Keep the rise at ${q.hi} and make the run smaller and smaller: ${q.runs.map(x => x === .5 ? "½" : x).join(", ")}…`, { dur:4600, lin:.04, ask:{ q:"The run keeps shrinking. What happens to the gradient?", ok:"big", opts:[["big", "It gets bigger and bigger"], ["zero", "It gets closer to 0"], ["hi", `It gets closer to ${q.hi}`]], why:{ big:`Yes: ${q.hi} ÷ ½ = ${q.hi * 2}, ${q.hi} ÷ 0.1 = ${q.hi * 10}, ${q.hi} ÷ 0.01 = ${q.hi * 100}. It never settles on a number.`, zero:"Look at the table: every new gradient is larger than the last.", hi:`It goes past ${q.hi}: ${q.hi} ÷ ½ = ${q.hi * 2}.` } }, w:[{ h:flatT(rows2.map((x, i) => i === rows2.length - 1 ? x.concat(["on"]) : x)), tab:true, until:"upr" }] });
    add("upr", "Straight up", `B is directly above A. The run is 0. The gradient is how far up for every 1 across, but it never goes across.`, { dur:1300, ask:{ q:`The gradient would be ${q.hi} ÷ 0. How many 0s make ${q.hi}?`, ok:"none", opts:[["0", "0"], [String(q.hi), vs(q.hi)], ["none", "No number of 0s makes " + q.hi]], why:{ none:"Yes: it can’t be done, so an upright interval has no gradient. We say it is <b>undefined</b>.", 0:`No 0s at all is still 0, not ${q.hi}.`, [String(q.hi)]:`${q.hi} lots of 0 is 0, not ${q.hi}.` } }, w:[{ h:flatT(rows2.concat([[vs(q.hi), "0", "–", "on"]])), tab:true }, SENT(`Level: the gradient is 0. Upright: it is undefined.`, { gate:"upr", ans:true })] });
    add("live", "Turn it round", "Drag B round A. Where is the gradient 0? Where is it 1? Where is there no gradient? What happens just past there?", { side:dialCard, sideKey:"live" });
  }

  /* ---------------- tab 1: positive, negative, zero or undefined ---------------- */
  const TYPE = { pos:["positive", "goes up"], neg:["negative", "goes down"], zero:["zero", "is level"], und:["undefined", "is upright"] };
  function stepsSort(add, q, R, set){
    R.list.forEach((x, i) => { const L = "PQRST"[i], w = { pos:"It goes up from left to right.", neg:"It goes down from left to right.", zero:"It is level: the rise is 0.", und:"It is upright: the run is 0, and we can’t divide by 0." }[x.t];
      add("s" + i, `Interval ${L}`, "Read it from left to right. Is the rise positive, negative or 0? Is the run 0?", { at:i, dur:900, ask:{ q:`The gradient of interval ${L} is…`, ok:x.t, opts:Object.keys(TYPE).map(k => [k, TYPE[k][0]]), why:Object.fromEntries(Object.keys(TYPE).map(k => [k, (k === x.t ? "Yes. " : "") + w])) }, w:[SENT(`${L}: ${TYPE[x.t][0]}`, { gate:"s" + i })] }); });
    add("live", "All five", "Which one is the steepest? Which two would you find hardest to tell apart, and how did you decide?", { say:`<b>Up</b>: positive<br><b>Down</b>: negative<br><b>Level</b>: 0<br><b>Upright</b>: undefined` });
  }

  /* ---------------- tab 1: real gradients ---------------- */
  /* the same steepness, written the way different people write it */
  const waysT = (r, o) => { const n = 1 / Math.abs(r.v); return `<table class="ways"><tr><th>Maths</th><td>${ratH(absR(r), "frac")}</td></tr><tr><th>${o.n || "Builders"}</th><td>1 in ${vs(n, 1)}</td></tr><tr><th>Maps</th><td>1 : ${vs(n, 1)}</td></tr><tr><th>Road signs</th><td>${vs(Math.abs(r.v) * 100, 1)}%</td></tr></table>`; };
  function stepsRamp(add, q, R, set){
    const n = vs(R.n), ok = R.ok, need = vs(R.need), d1 = vs(r6(q.run + 1)), d2 = vs(r6(q.rise + 14));
    add("scene", "A ramp to the door", `The doorway is ${vs(q.rise)} m above the path. The ramp covers ${vs(q.run)} m of ground.`, { dur:2600, say:"A true picture: 1 metre across is drawn the same length as 1 metre up." });
    add("tri", "The run and the rise", "The run is measured along the ground, not along the ramp.", { say:`run ${O(vs(q.run) + " m")}<br>rise ${O(vs(q.rise) + " m")}`, w:[{ h:`${LV("m")} = ${FR("rise", "run")} = ${FR(vs(q.rise), vs(q.run))} = ${ratH(R.m, "frac")}` }] });
    add("in", `1 in ${n}`, `How far across for every 1 up? ${vs(q.run)} ÷ ${vs(q.rise)} = ${n}. Builders call this a slope of 1 in ${n}.`, { say:`Up ${O(1)} for every ${O(n)} across`, w:[SENT(`1 in ${n}: up 1 for every ${n} across.`)] });
    add("rule", "Is it allowed?", "The Australian Standard for access (AS 1428.1): a ramp longer than 1.9 m can be no steeper than 1 in 14.", { ask:{ q:`This ramp is 1 in ${n}. Is it too steep?`, ok:ok ? "ok" : "no", opts:[["no", "Too steep"], ["ok", "It’s allowed"]], why:ok ? { ok:`Yes: 1 in ${n} ${R.n > 14 ? "is gentler than" : "is exactly"} 1 in 14.`, no:`It takes ${n} m to go up 1 m. 1 in 14 takes only 14 m, so 1 in 14 is ${R.n > 14 ? "steeper" : "the same"}.` } : { no:`Yes: it goes up 1 in only ${n} across. It needs at least 14 across for every 1 up.`, ok:`A bigger number means a gentler slope: 1 in 14 goes 14 across to climb 1. This one goes only ${n}.` } } });
    add("fix", ok ? "How short could it be?" : "How long does it need to be?", `1 in 14: 14 across for every 1 up. The ramp has to go up ${vs(q.rise)} m.`, { dur:2200, ask:{ q:"How far across for a slope of 1 in 14?", ok:"y", opts:shuffle([["y", `14 × ${vs(q.rise)} = ${need} m`], ["n", `14 ÷ ${vs(q.rise)} = ${vs(14 / q.rise, 1)} m`], ["a", `14 + ${vs(q.rise)} = ${d2} m`]]), why:{ y:`Yes: ${vs(q.rise)} lots of 14 is ${need} m.`, n:"That is far too long. For 1 m up it is 14 m, so for less than 1 m up it is less than 14 m.", a:`The run is 14 times the rise, not 14 more.` } }, w:[{ h:`run = 14 × ${vs(q.rise)} = ${need} m`, gate:"fix", ans:true }] });
    add("live", "Move the foot of the ramp", "Drag the foot of the ramp. What does the gradient do as the ramp gets longer?", { side:rampCard, sideKey:"live" });
  }
  function stepsRoof(add, q, R, set){
    const h = vs(q.h), w2 = vs(q.w / 2), mh = ratH(R.m), mt = ratT(R.m), inv = ratH(rat(q.w / 2, q.h));
    add("scene", "A roof from the end", `The walls are ${vs(q.w)} m apart. The ridge is in the middle, ${h} m higher than the tops of the walls.`, { dur:2600, say:"The two sides of the roof lean against each other." });
    add("left", "The left-hand side", `From the top of the wall to the ridge: across to the middle, then up.`, { say:`run ${O(w2 + " m")}<br>rise ${O(h + " m")}`, w:[{ h:`left: ${LV("m")} = ${FR(h, w2)}${R.m.d === q.w / 2 ? "" : ` = ${mh}`}` }] });
    add("right", "The right-hand side", "Keep reading from left to right: start at the ridge.", { ask:{ q:"What is the gradient of the right-hand side?", ok:"n", opts:shuffle([["n", MINUS + mt], ["p", mt], ["i", MINUS + ratT(rat(q.w / 2, q.h))]]), why:{ n:`Yes: ${w2} across and ${h} down. The rise is ${MINUS}${h}.`, p:"From left to right this side goes down, so its rise is negative.", i:`That is run ÷ rise. The gradient is rise ÷ run: ${MINUS}${h} ÷ ${w2}.` } }, w:[{ h:`right: ${LV("m")} = ${FR(MINUS + h, w2)}${R.m.d === q.w / 2 ? "" : ` = ${ratH(rat(-q.h, q.w / 2))}`}`, gate:"right" }] });
    add("same", "Which side is steeper?", `Fold one side over onto the other.`, { dur:2200, ask:{ q:"Which side is steeper?", ok:"s", opts:[["l", "The left"], ["r", "The right"], ["s", "Just as steep"]], why:{ s:`Yes: up ${mt} or down ${mt} for every 1 across. The sign only says which way.`, l:`${MINUS}${mt} is a smaller number than ${mt}, but it is just as steep: it goes down by the same amount.`, r:"Both are the same distance across and the same distance up or down." } }, w:[SENT("The size says how steep. The sign says up or down.", { gate:"same", ans:true })] });
    add("live", "Move the ridge", "Drag the ridge up, down or to one side. Can you make one side twice as steep as the other?", { side:roofCard, sideKey:"live" });
  }
  function stepsMap(add, q, R, set){
    const run = vs(R.run), rise = vs(R.rise), n = r6(R.run / R.rise), hs = shuffle([R.hB, R.hB - 20, R.hB + 20]).sort((a, b) => a - b), wh = { low:"near A", mid:"in the middle", high:"near B" }[q.sh];
    add("map", "A hill on a map", "A contour line joins places that are the same height above sea level. On this map there is a line for every 20 m of height.", { dur:3000, lin:.04, ask:{ q:"How high is B?", ok:String(R.hB), opts:hs.map(v => [String(v), `${v} m`]), why:Object.fromEntries(hs.map(v => [String(v), v === R.hB ? `Yes: A is at ${q.hA} m, and B is ${q.n} lines higher.` : `Start at ${q.hA} m and count up in 20s, one for each line, until you reach B.`])) } });
    add("close", "Where is it steepest?", "Between one line and the next the ground always rises 20 m. How far across does that take?", { ask:{ q:"Going from A to B, where is the hill steepest?", ok:"c", opts:[["c", "where the lines are closest"], ["f", "where the lines are furthest apart"], ["e", "it’s the same all the way"]], why:{ c:`Yes, ${wh}: up 20 m in the shortest distance across.`, f:"There the ground takes a long way to rise 20 m, so it is gentler.", e:"The rise is 20 m every time, but the run between the lines changes." } } });
    add("side", "Turn the hill side on", "Drop each contour down to its height. This is the same hill from the side, with 100 m drawn the same length up and across.", { dur:3200, lin:.04, say:`Close lines on the map: a steep part of the hill.` });
    add("tri", "From A to B", `The map gives the run: ${vs(q.run)} squares of 100 m. The contours give the rise: ${R.hB} ${MINUS} ${q.hA}.`, { say:`run ${O(run + " m")}<br>rise ${O(rise + " m")}`, w:[`run = ${vs(q.run)} × 100 = ${run} m`, `rise = ${R.hB} ${MINUS} ${q.hA} = ${rise} m`] });
    add("name", "The gradient", `Up 1 m for every ${vs(n)} m across. Geography, road signs and builders each have their own way to write it.`, { say:waysT(R.m, {}), w:[{ h:`${LV("m")} = ${FR("rise", "run")} = ${FR(rise, run)} = ${ratH(R.m, "frac")}`, ans:true }] });
    add("live", "Walk along the hill", "Drag A and B along the ground. Where is the steepest 100 m of the hill? How does the map show it?", { side:mapCard, sideKey:"live" });
  }

  /* ---------------- tab 2: halfway ---------------- */
  const meanH = (a, b) => `${FR(`${vs(a)} + ${neg(b)}`, 2)} = ${vs(r6((a + b) / 2))}`;
  function stepsMid(add, q, R, set){
    const run = vs(R.run), rise = vs(R.rise), M = R.M, hr = vs(r6(R.run / 2)), hh = vs(r6(R.h / 2)), P = R.ln, dn = R.rise < 0, way = wayOf(R), L = R.L, N = R.N, sg = (a, b) => `${vs(a)} ${b < 0 ? MINUS : "+"} ${vs(Math.abs(b))}`;
    plotStep(add, R);
    if(set.pred) add("spot", "Where is halfway?", "Click the place you think is halfway between A and B. You can move it.", { spot:true, side:spotCard, sideKey:"spot" });
    const gs = () => { const g = S.votes.spot; if(!g) return ""; const d = dist(g, M); return d < .01 ? " Your guess was exactly right." : d < 1.01 ? ` Your guess, ${PT(g)}, was very close.` : ` Your guess was ${PT(g)}.`; };
    if(R.lev || R.up){
      const i = R.lev ? 0 : 1, a = L[i], b = N[i], D = R.lev ? R.run : R.h, W1 = Math.abs(Math.abs(b) - Math.abs(a)), W2 = Math.abs(a) + Math.abs(b), o = [...new Set([D, W1 === D || W1 === 0 ? W2 : W1, D === W2 ? r6(D + 1) : W2 === W1 ? D + 1 : W2])].slice(0, 3), c = a * b < 0;
      while(o.length < 3) o.push(r6(Math.max(...o) + 1));
      add("len", "How long is it?", `Count along the ${R.lev ? "x" : "y"}-axis from ${vs(a)} to ${vs(b)}.`, { ask:{ q:`How far is it from ${vs(a)} to ${vs(b)}?`, ok:String(D), opts:o.sort((x, y) => x - y).map(v => [String(v), vs(v)]), why:Object.fromEntries(o.map(v => [String(v), v === D ? `Yes: ${c ? `${vs(Math.abs(a))} to reach zero, then ${vs(Math.abs(b))} more` : `${vs(b)} ${MINUS} ${neg(a)} = ${vs(D)}`}.` : c ? `${vs(a)} and ${vs(b)} are on opposite sides of zero: ${vs(Math.abs(a))} to reach zero, then ${vs(Math.abs(b))} more.` : `Both are on the same side of zero. Count from one to the other.`])) }, w:[SENT(`${vs(D)} units long`, { gate:"len" })] });
      add("half", "Half from each end", "", { dur:2000, tipNow:() => `Half of ${vs(D)} is ${vs(D / 2)}. Go ${vs(D / 2)} from either end and you reach the same place.${gs()}`, say:`${O(vs(D / 2))} from each end`, w:[`half of ${vs(D)} = ${vs(D / 2)}`] });
      add(i ? "shy" : "shx", "The mean", `Add the two numbers and halve: halfway between two numbers is their mean. ${R.lev ? `Every point on this interval has ${LV("y")} = ${vs(L[1])}` : `Every point on this interval has ${LV("x")} = ${vs(L[0])}`}, so that number stays.`, { dur:2200, say:`Halfway is the <b>mean</b>.`, w:[{ h:`${LV(R.lev ? "x" : "y")}: ${meanH(a, b)}` }, { h:PN("M", M), ans:true }] });
    } else {
      add("tri", "One triangle", `The same triangle as before: across, then ${way}.`, { dur:1800, say:`run ${O(run)}<br>rise ${O(rise)}`, w:[`run = ${run}`, `rise = ${rise}`] });
      add("half", "Half the run, half the rise", "", { dur:2600, tipNow:() => `From ${P}, go half the way across and half the way ${way}. The same step again lands on ${R.rn}, so that point is halfway.${gs()}`, say:`Two equal steps:<br>${O(hr)} across, ${O(hh)} ${way}`, w:[{ h:`M = (${sg(L[0], r6(R.run / 2))}, ${sg(L[1], r6(R.rise / 2))})` }, { h:`M = ${PT(M)}` }] });
      add("shx", "A quicker way: the x’s", `Look straight ${N[1] > 0 && L[1] > 0 ? "down" : "across"} at the x-axis. Walk in from ${vs(L[0])} and ${vs(N[0])} at the same speed. Where do you meet?`, { dur:2400, say:"Halfway between two numbers is their <b>mean</b>: add them, then halve.", w:[{ h:`${LV("x")}: ${meanH(L[0], N[0])}` }] });
      add("shy", "Then the y’s", `The same on the y-axis: walk in from ${vs(L[1])} and ${vs(N[1])}.`, { dur:2400, say:`The midpoint is the mean of the ${LV("x")}’s and the mean of the ${LV("y")}’s.`, w:[{ h:`${LV("y")}: ${meanH(L[1], N[1])}` }, { h:PN("M", M), ans:true }] });
    }
    if(set.what){ const rt = R.B[0] >= R.A[0], d = rt ? "right" : "left"; add("what", "What if…?", `B moves 4 to the ${d}. A stays where it is.`, { mv:rt ? 4 : -4, ask:{ q:"What happens to the midpoint?", ok:"2", opts:[["4", `It moves 4 to the ${d}`], ["2", `It moves 2 to the ${d}`], ["0", "It stays where it is"]], why:{ 2:"Yes: only one end moved, so halfway moves half as far.", 4:"It would move 4 if both ends moved 4. Only one of them did.", 0:"Then it wouldn’t be halfway any more: it would be closer to A." } } }); }
    add("live", "Explore", "Drag A or B. Keep M in one place: how do A and B have to move?", { side:liveMid, sideKey:"live" });
  }
  function stepsBack(add, q, R, set){
    const A = q.A, M = q.M, B = R.B, dx = r6(M[0] - A[0]), dy = r6(M[1] - A[1]), st = `${vs(Math.abs(dx))} ${dx < 0 ? "left" : "right"}, ${vs(Math.abs(dy))} ${dy < 0 ? "down" : "up"}`, sg = (a, b) => `${vs(a)} ${b < 0 ? MINUS : "+"} ${vs(Math.abs(b))}`;
    add("plot", "One end and the middle", `M is halfway from A to B. We know A and M, but not B.`, { dur:2600, lin:.04, say:`${coW("A", A)}<br><b class="cG">M</b>: the midpoint of AB` });
    if(set.pred) add("spot", "Where is B?", "Click the place where you think B is. You can move it.", { spot:true, side:spotCard, sideKey:"spot" });
    add("half", "From A to M", "How do you get from A to M? Go across, then up or down.", { dur:1800, say:`${O(st)}`, w:[SENT(`From A to M: ${st}`)] });
    add("again", "The same step again", "", { dur:2200, tipNow:() => { const g = S.votes.spot, d = g ? dist(g, B) : 0; return `M is halfway, so the second half is the same as the first.${g ? d < .01 ? " Your guess was exactly right." : ` Your guess was ${PT(g)}.` : ""}`; }, say:`Do it once more, from M.`, w:[{ h:`B = (${sg(M[0], dx)}, ${sg(M[1], dy)})` }, { h:PN("B", B), ans:true }] });
    add("shx", "Check with the mean", `The mean of A’s and B’s numbers has to give M.`, { dur:2000, both:true, say:"The mean of the two ends is M ✓", w:[{ h:`${LV("x")}: ${meanH(A[0], B[0])} ✓` }, { h:`${LV("y")}: ${meanH(A[1], B[1])} ✓` }] });
    add("live", "Explore", "M stays still. Drag A: what does B do?", { side:liveBack, sideKey:"live" });
  }

  /* ---------------- tab 3: how far? ---------------- */
  function stepsDist(add, q, R, set){
    const c = !!q.at, U = c ? "blocks" : "units", w = vs(R.w), h = vs(R.h), sum = r6(R.w + R.h), mx = Math.max(R.w, R.h), d = Math.sqrt(R.d2), wh = whole(R.d2), way = wayOf(R), P = R.ln;
    if(c) add("plot", "A map of the streets", `${cap(q.at[1])} is ${w} blocks east and ${h} blocks ${R.B[1] > R.A[1] ? "north" : "south"} of ${q.at[0]}.`, { dur:2600, lin:.04, say:`Walk along the streets, or fly straight there?` }); else plotStep(add, R);
    if(R.lev || R.up){
      const i = R.lev ? 0 : 1, a = R.L[i], b = R.N[i];
      add("dist", "Count along", `The interval is ${R.lev ? "level" : "upright"}, so there is no triangle to make. Count from ${vs(a)} to ${vs(b)}.`, { dur:1800, say:`${cap(spanW(a, b))}`, w:[{ h:`${vs(b)} ${MINUS} ${neg(a)} = ${vs(d)} ${U}`, ans:true }] });
      add("live", "Explore", "Drag B. When do you need a triangle, and when can you just count?", { side:liveDist, sideKey:"live" }); return;
    }
    if(set.pred) add("pred", c ? "How far does a drone fly?" : "How far, roughly?", c ? "A drone flies in a straight line. Decide before we work it out." : "Go in a straight line from A to B. Decide before we work it out.", { ask:{ q:c ? "How far does the drone fly?" : "How far is it from A to B?", hold:true, ok:"mid", opts:[["max", `${vs(mx)} ${U}`], ["mid", `more than ${vs(mx)}, less than ${vs(sum)}`], ["sum", `${vs(sum)} ${U}`]] } });
    const vd = () => { const v = S.votes.pred; return !v ? "" : v === "mid" ? " Yes: longer than either side, shorter than both together." : v === "sum" ? ` ${w} + ${h} = ${vs(sum)} is the way round two sides. The straight line is shorter.` : ` ${vs(mx)} is only as far as you go ${R.w >= R.h ? "across" : way}. You also go ${R.w >= R.h ? way : "across"} ${vs(Math.min(R.w, R.h))}, so it must be longer.`; };
    if(c) add("tri", "Along the streets", "", { dur:4200, lin:.04, tipNow:() => `Any way along the streets, without going back, is ${w} + ${h} = ${vs(sum)} blocks. Zigzagging doesn’t save anything.${vd()}`, say:`Both walks: ${O(vs(sum) + " blocks")}`, w:[SENT(`Walking: ${w} + ${h} = ${vs(sum)} blocks`)] });
    else add("tri", "One triangle", "", { dur:2200, tipNow:() => `Across, then ${way}. The interval is the longest side of the triangle.${vd()}`, say:() => G.wide ? `Across ${O(w)}: ${spanW(R.L[0], R.N[0])}.<br>${cap(way)} ${O(h)}: ${spanW(R.L[1], R.N[1])}.` : `across ${O(w)}, ${way} ${O(h)}`, w:[SENT(`Across ${w}, ${way} ${h}`)] });
    if(set.sq) add("sq", "Squares on the sides", "Build a square on each side. The two smaller squares together are as big as the largest one.", { dur:3000, say:`${O(vs(R.w * R.w))} + ${O(vs(R.h * R.h))} = ${GR(vs(R.d2))}`, w:[] });
    add("dist", "Pythagoras’ theorem", set.sq ? `The largest square has an area of ${vs(R.d2)}, so its side is the square root of ${vs(R.d2)}.` : "The square of the longest side is the sum of the squares of the other two.", { dur:1400, say:`${c ? "The drone flies" : "AB is"}<br>${GR(wh ? vs(d) : "about " + vs(d, 1))} ${U}`, w:[{ h:`${SQ(LV("d"))} = ${SQ(w)} + ${SQ(h)}` }, { h:`${SQ(LV("d"))} = ${vs(R.w * R.w)} + ${vs(R.h * R.h)} = ${vs(R.d2)}` }, { h:`${LV("d")} = ${wh ? `${RAD(vs(R.d2))} = ${vs(d)}` : dH(R.d2)}`, ans:true }] });
    add("swing", "Check it flat", `Swing the interval round ${c ? "its left-hand end" : P} until it is level. Now it can be measured along the grid.`, { dur:3400, say:wh ? `${GR(vs(d) + " " + U)} ✓` : `Between ${Math.floor(d)} and ${Math.ceil(d)}: ${GR("about " + vs(d, 1))} ✓`, w:c ? [SENT(`The drone saves ${wh ? vs(sum - d) : "about " + vs(sum - d, 1)} blocks.`)] : [] });
    if(set.what && !c){
      if(R.w !== R.h) add("what", "What if…?", `Swap them: go ${h} across and ${w} ${way}.`, { ask:{ q:"How far is it now?", ok:"s", opts:[["f", "further"], ["s", "the same distance"], ["l", "not as far"]], why:{ s:`Yes: the same two squares, ${vs(R.h * R.h)} + ${vs(R.w * R.w)}. The distance is the same, but the interval is ${R.h > R.w ? "less steep" : "steeper"}.`, f:`${SQ(h)} + ${SQ(w)} is still ${vs(R.d2)}.`, l:`${SQ(h)} + ${SQ(w)} is still ${vs(R.d2)}.` } } });
    }
    add("live", "Explore", c ? "Drag the two places. When does flying save the most?" : "Drag B. Can you find other points exactly as far from A?", { side:liveDist, sideKey:"live" });
  }
  function stepsWhich(add, q, R, set){
    const s = p => `${SQ(vs(Math.abs(p[0])))} + ${SQ(vs(Math.abs(p[1])))} = ${vs(p[0] ** 2 + p[1] ** 2)}`, cw = p => Math.abs(p[0]) + Math.abs(p[1]), nm = { P:"P", Q:"Q", s:"the same" };
    const vd = () => { const v = S.votes.pred; if(!v) return ""; if(v === R.ok) return " You were right."; return v === "s" ? " They aren’t quite the same." : cw(q[v]) < cw(q[v === "P" ? "Q" : "P"]) ? ` You said ${v}. It is fewer steps across and up, but that is the long way round.` : ` You said ${v}.`; };
    add("plot", "Two points and zero", "Which one is closer to the origin, O, in a straight line?", { dur:2600, lin:.04, say:`P${PT(q.P)}<br>Q${PT(q.Q)}` });
    if(set.pred) add("pred", "Which is closer?", "Decide before we work it out.", { ask:{ q:"Which point is closer to O?", hold:true, ok:R.ok, opts:[["P", "P"], ["Q", "Q"], ["s", "They are the same distance away"]] } });
    add("tri", "A triangle each", "The straight line to each point is the longest side of a right-angled triangle.", { dur:2000, say:`P: ${O(vs(Math.abs(q.P[0])))} across, ${O(vs(Math.abs(q.P[1])))} ${q.P[1] < 0 ? "down" : "up"}<br>Q: ${O(vs(Math.abs(q.Q[0])))} across, ${O(vs(Math.abs(q.Q[1])))} ${q.Q[1] < 0 ? "down" : "up"}` });
    add("dist", "Compare the squares", "The larger the square, the longer its side. So there is no need for the square roots.", { dur:1200, say:R.ok === "s" ? `Both squares are ${GR(vs(R.p))}.` : `${GR(vs(Math.min(R.p, R.r)))} is less than ${vs(Math.max(R.p, R.r))}.`, w:[{ h:`OP: ${s(q.P)}` }, { h:`OQ: ${s(q.Q)}` }, SENT(R.ok === "s" ? "The same distance from O." : `${R.ok} is closer to O.`, { ans:true })] });
    add("circ", "Check with a circle", "", { dur:2800, tipNow:() => `Every point on this circle is as far from O as P is. ${R.ok === "s" ? "Q is on it too." : R.ok === "P" ? "Q is outside it." : "Q is inside it."}${vd()}`, say:R.ok === "s" ? "Q is on the same circle ✓" : R.ok === "P" ? "Q is outside, so P is closer ✓" : "Q is inside, so Q is closer ✓" });
    add("live", "Explore", "Drag P or Q. Can you put them in different places, the same distance from O?", { side:whichCard, sideKey:"live" });
  }

  /* ---------------- tab 4: with formulas ---------------- */
  const X1 = `${LV("x")}<sub>1</sub>`, X2 = `${LV("x")}<sub>2</sub>`, Y1 = `${LV("y")}<sub>1</sub>`, Y2 = `${LV("y")}<sub>2</sub>`, C1 = x => `<span class="cStart">${x}</span>`, C2 = x => `<span class="cT">${x}</span>`;
  const FORM = { m:FR(`${C2(Y2)} ${MINUS} ${C1(Y1)}`, `${C2(X2)} ${MINUS} ${C1(X1)}`), M:`<span class="nw">(${FR(`${C1(X1)} + ${C2(X2)}`, 2)}, ${FR(`${C1(Y1)} + ${C2(Y2)}`, 2)})</span>`, d:RAD(`(${C2(X2)} ${MINUS} ${C1(X1)})<sup>2</sup> + (${C2(Y2)} ${MINUS} ${C1(Y1)})<sup>2</sup>`) };
  function stepsForm(add, q, R, set){
    const A = q.A, B = q.B, K = q.kind === "all" ? ["m", "M", "d"] : [q.kind], run = r6(B[0] - A[0]), rise = r6(B[1] - A[1]), has = x => K.includes(x), a1 = C1(vs(A[0])), n1 = C1(neg(A[0])), b1 = C1(vs(A[1])), nb1 = C1(neg(A[1])), a2 = C2(vs(B[0])), b2 = C2(vs(B[1])), m = rat(rise, run), d = Math.sqrt(R.d2), wh = whole(R.d2);
    plotStep(add, R);
    add("name", "Name the numbers", "The small number is only a label: x₁ belongs to the first point and x₂ to the second. It isn’t a power.", { dur:1600, say:`${C1("A")} is (${C1(X1)}, ${C1(Y1)})<br>${C2("B")} is (${C2(X2)}, ${C2(Y2)})`, w:[{ h:`(${C1(X1)}, ${C1(Y1)}) = (${a1}, ${b1})` }, { h:`(${C2(X2)}, ${C2(Y2)}) = (${a2}, ${b2})` }] });
    if(K.length === 1) add("choose", "Which formula?", "Think about the triangle. What does each formula do with the numbers?", { ask:{ q:{ m:"Which one gives the <b>gradient</b>?", M:"Which one gives the <b>midpoint</b>?", d:"Which one gives the <b>distance</b>?" }[K[0]], ok:K[0], opts:[["m", FORM.m], ["M", FORM.M], ["d", FORM.d]], why:{ m:K[0] === "m" ? "Yes: up divided by across, rise ÷ run." : "This divides the rise by the run: how steep.", M:K[0] === "M" ? `Yes: add and halve, the mean of the ${LV("x")}’s and the mean of the ${LV("y")}’s.` : "This adds and halves: the middle.", d:K[0] === "d" ? "Yes: square the two sides, add, then take the square root." : "This squares and adds: Pythagoras’ theorem, for how far." } } });
    if(has("m") || has("d")){
      const s1 = r6(A[0] + B[0]), D = Math.abs(run), op = [["d", `${X2} ${MINUS} ${X1}`], ["s", `${X1} + ${X2}`], ["x", X2]];
      add("sides", "The sides of the triangle", "How far from one number to the other? End take away start.", { dur:2000, ask:{ q:`How do we get the run from ${X1} and ${X2}?`, ok:"d", opts:op, why:{ d:`Yes: ${a2} ${MINUS} ${n1} = ${vs(run)}${run < 0 ? ". The minus sign says B is to the left of A" : A[0] < 0 && B[0] > 0 ? `. Taking away ${vs(A[0])} adds the ${vs(-A[0])} on the other side of zero` : ""}.`, s:`${a1} + ${neg(B[0])} = ${vs(s1)}. Count along the axis from ${vs(A[0])} to ${vs(B[0])}: it is ${vs(D)}.`, x:`${X2} is how far B is from zero, not from A.` } }, w:[{ h:`run = ${C2(X2)} ${MINUS} ${C1(X1)} = ${a2} ${MINUS} ${n1} = ${vs(run)}`, gate:"sides" }, { h:`rise = ${C2(Y2)} ${MINUS} ${C1(Y1)} = ${b2} ${MINUS} ${nb1} = ${vs(rise)}`, gate:"sides" }] });
    }
    const red = m.d === Math.abs(run) && run > 0 ? "" : ` = ${ratH(m)}`;
    if(has("m")) add("grad", "Gradient: rise ÷ run", run === 0 ? "The run is 0, and we can’t divide by 0." : "Put the two sides into rise ÷ run.", { dur:1200, say:`${LV("m")} = ${FORM.m}`, w:[{ h:`${LV("m")} = ${FR("rise", "run")} = ${FORM.m}`, until:K.length > 1 ? "mid" : null }, run === 0 ? SENT("The gradient is undefined.", { ans:true }) : { h:`${LV("m")} = ${FR(`${b2} ${MINUS} ${nb1}`, `${a2} ${MINUS} ${n1}`)} = ${FR(vs(rise), vs(run))}${red}`, ans:true }] });
    if(has("M")) add("mid", "Midpoint: the two means", "The sides were how far between, so we took away. The midpoint is a place in the middle.", { dur:2200, ask:{ q:`Halfway between ${X1} and ${X2}: what do we do?`, ok:"a", opts:[["a", "add them, then halve"], ["t", "take away, then halve"]], why:{ a:`Yes, the mean: <span class="nw">(${a1} + ${neg(B[0])}) ÷ 2</span> = ${vs(R.M[0])}.`, t:`<span class="nw">(${a2} ${MINUS} ${n1}) ÷ 2</span> = ${vs(run / 2)} is half the run: how far to go from A, not where you end up.` } }, w:[{ h:`M = ${FORM.M}`, gate:"mid", until:K.length > 1 ? "dist" : null }, { h:`M = <span class="nw">(${FR(`${a1} + ${C2(neg(B[0]))}`, 2)}, ${FR(`${b1} + ${C2(neg(B[1]))}`, 2)})</span> = ${PT(R.M)}`, gate:"mid", ans:true }] });
    if(has("d")) add("dist", "Distance: Pythagoras", "The two sides, squared and added. The distance is the square root.", { dur:1400, say:`${LV("d")} = ${FORM.d}`, w:[{ h:`${LV("d")} = ${FORM.d}` }, { h:`${LV("d")} = ${RAD(`${SQ(neg(run))} + ${SQ(neg(rise))}`)} = ${wh ? `${RAD(vs(R.d2))} = ${vs(d)}` : dH(R.d2)}`, ans:true }] });
    if(set.what) add("swap", "Which point is number 1?", "Now call B the first point and A the second.", { dur:1800, ask:{ q:`What changes in the answer${K.length > 1 ? "s" : ""}?`, ok:"n", opts:K[0] === "M" && K.length === 1 ? [["n", "Nothing"], ["s", "Both numbers change sign"], ["w", "The two numbers swap"]] : [["n", "Nothing"], ["s", K.includes("m") ? "The gradient changes sign" : "The distance is negative"], ["w", K.length > 1 ? "Everything changes" : "It’s a different number"]], why:(() => {
        const y = has("m") && run !== 0 ? `${FR(vs(-rise), vs(-run))} is still ${ratT(m)}: both sides changed sign.` : has("d") ? "Both differences change sign, but their squares don’t." : "Adding in the other order gives the same total."; return { n:"Yes. " + y, s:y, w:y }; })() } });
    add("live", "Explore", "Drag A and B, on any side of each other. The formulas always follow the triangle.", { side:liveForm, sideKey:"live" });
  }

  /* =====================================================================
     TWO POINTS ON THE PLANE (every tab)
     ===================================================================== */
  const CA = COL.start, CB = COL.tealD, CM = COL.ans, SUB = ["", "₁", "₂"];
  const LIVE = ["live", "any"];
  function liveOn(){ return !!(S.q && atRest() && LIVE.includes(curId()) && ST[S.step].side); }
  const inPlane = q => twoP(q) || q.kind === "back" || q.kind === "city" || q.kind === "which" || q.kind === "flat" || q.kind === "sort";
  const roamW = P => { const q1 = S.set.quad === "first" && P.every(p => p[0] >= 0 && p[1] >= 0); return q1 ? { x0:-1.5, x1:12.5, y0:-1.5, y1:9.5 } : { x0:-7.6, x1:7.6, y0:-6.3, y1:6.5 }; };
  const cornerOf = I => [I.N[0], I.L[1]];
  /* the squares on the three sides, all outside the triangle */
  function squaresOf(I){
    const { L, N, run, h } = I, C = cornerOf(I), s = I.rise >= 0 ? 1 : -1, n = [-h, s * run];
    return { run:[L, C, [C[0], C[1] - s * run], [L[0], L[1] - s * run]], rise:[C, N, [N[0] + h, N[1]], [C[0] + h, C[1]]], hyp:[L, N, [N[0] + n[0], N[1] + n[1]], [L[0] + n[0], L[1] + n[1]]] };
  }
  const flatEnd = I => [I.L[0] + I.d, I.L[1]], turnEnd = I => [I.L[0] + I.h, I.L[1] + (I.rise >= 0 ? 1 : -1) * I.run], moreEnd = I => [I.N[0] + 2, I.N[1] + (I.rise >= 0 ? 2 : -2)], moved = (q, R, k) => { const st = ST.find(s => s.mv); return st ? [R.B[0] + st.mv, R.B[1]] : R.B; };
  function winInt(k){
    const q = S.q, R = S.R, id = idAt(k), z = q.at ? { zero:false, pad:1.15 } : { side:[txW(q.tab === 4 && id !== "plot" ? "A(~x~₁, ~y~₁)" : PN("A", R.A), G.u * 1.02) + G.u * .75, boxAt(k).w] }, base = [R.A, R.B];
    if(id === "live") return q.at ? winOf(base.concat([[R.A[0] + 9, R.L[1] + 6]]), z) : zoomNow();
    if(q.tab === 1) return winOf(IDX.what != null ? base.concat([moreEnd(R)]) : base, z);
    if(q.tab === 2) return winOf(IDX.what != null ? base.concat([moved(q, R)]) : base, z);
    if(id === "sq" || id === "dist" && IDX.sq != null){ const Q = squaresOf(R); return winOf([].concat(Q.run, Q.rise, Q.hyp), { zero:false, pad:.8 }); }
    if(id === "swing") return winOf(base.concat([flatEnd(R), [R.L[0] - 1.6, R.L[1]]]), z); if(id === "what") return winOf(base.concat([turnEnd(R)]), z);
    return winOf(q.tab === 4 ? base.concat([[R.B[0] + (R.B[0] >= R.A[0] ? 1.2 : -1.2), R.M[1]]]) : base, z);
  }
  /* the plane of an Explore step: room to drag in. A circle that needs more room gets it: the plane glides out to hold it, and back */
  const roomFor = P => { const b = winOf(P, {}); return Math.max(b.x1 - b.x0, b.y1 - b.y0) > 24 ? { x0:b.x0 * 1.12 - .5, x1:b.x1 * 1.12 + .5, y0:b.y0 * 1.12 - .5, y1:b.y1 * 1.12 + .5 } : uni(b, roamW(P)); };
  function zoomNow(){ const L = S.live, R = S.R; return L && L.w1 ? mixW(L.w0, L.w1, L.zf) : roomFor([R.A, R.B]); }
  function zoomTo(){
    const L = needLive(), I = liveI(), c = S.q.tab === 2 ? I.M : I.A, r = (S.q.tab === 2 ? I.d / 2 : I.d) + .5, D = uni(roomFor([S.R.A, S.R.B]), winOf([I.A, I.B], { zero:false, pad:1 })), T = L.circ ? uni(D, { x0:c[0] - r, x1:c[0] + r, y0:c[1] - r, y1:c[1] + r }) : D, N = zoomNow();
    if(Math.abs(T.x0 - N.x0) + Math.abs(T.x1 - N.x1) + Math.abs(T.y0 - N.y0) + Math.abs(T.y1 - N.y1) < .05) return; L.w0 = N; L.w1 = T; L.zf = 0; goLive({ zf:1 }, 700);
  }
  const winFor = k => { const q = S.q; return q.kind === "two" ? winTwo(k) : q.kind === "flat" ? winFlat(k) : q.kind === "sort" ? winSort(k) : q.kind === "which" ? winWhich(k) : q.kind === "ramp" ? winRamp(k) : q.kind === "roof" ? winRoof(k) : winInt(k); };
  function planeNow(k){
    const at = j => planeF(boxAt(j), winFor(j)); let F = at(k);
    if(G.e < 1 && k > 0){ const A = at(k - 1), e = ST[k].lin ? ease(seg(G.e, 0, .12)) : G.e; if(Math.abs(A.x0 - F.x0) + Math.abs(A.x1 - F.x1) + Math.abs(A.y0 - F.y0) + Math.abs(A.y1 - F.y1) + Math.abs(A.h - F.h) + Math.abs(A.y - F.y) > .01) F = planeMix(A, F, e); }
    G.rc = { x0:F.x + 1, x1:F.R - 1, y0:F.y + 1, y1:F.B - 1 }; return F;
  }
  /* the plane at rest on this step, for a hand on the board */
  function planeAt(k){ const e = G.e; G.e = 1; const F = planeNow(k); G.e = e; return F; }

  /* which side of each end its name goes: away from the interval, and from the triangle under it */
  function offs(F, I){ const a = F.P(I.L), b = F.P(I.N), c = F.P(cornerOf(I)), f = (p, q) => { const v = unit2(p, q), w = dist(p, c) < 2 ? v : unit2(p, c); return [-(v[0] + w[0]), -(v[1] + w[1])]; }, l = f(a, b), n = f(b, a); return I.ln === "A" ? { A:l, B:n } : { A:n, B:l }; }
  function endsS(sp, F, I, o){
    o = o || {}; const z = offs(F, I), lab = o.lab || PN;
    ptS(sp, "A", F, I.A, { h:lab("A", I.A), c:CA, off:o.oA || z.A, o:o.a, lo:o.la, gap:o.gap }); ptS(sp, "B", F, I.B, { h:lab("B", I.B), c:CB, off:o.oB || z.B, o:o.b, lo:o.lb, gap:o.gap });
  }
  /* plot the points one after the other: along the x-axis first, then up or down; then join them */
  function plotS(sp, F, P, e, o){
    const { ax, ay } = axAt(F), n = P.length, w = .74 / n;
    P.forEach((p, i) => {
      const t = .03 + i * w, a = seg(e, t, t + w * .42), b = seg(e, t + w * .42, t + w * .8), Q = F.P(p.p), X = lerp(ax, Q[0], a), Y = lerp(ay, Q[1], b), fade = e >= 1 ? .45 : 1;
      if(a > 0){ sp.push(plS(p.k + "g", b > 0 ? [[ax, ay], [X, ay], [X, Y]] : [[ax, ay], [X, ay]], p.c, { sw:Math.max(2.4, G.u * .15), dash:"4 5", o:fade, z:1, soft:true, fi:[0, .01] })); if(b < 1) sp.push(Object.assign(dotS(p.k + "w", [X, Y], p.c, G.u * .26, { z:4 }), { fi:[0, .01] })); }
      if(b >= 1) ptS(sp, p.k, F, p.p, { h:p.h, c:p.c, off:p.off, o:1, lo:seg(e, t + w * .8, t + w * .98) });
    });
    const j = seg(e, .8, .98); if(j > 0 && o.join) sp.push(Object.assign(plS("AB", [F.P(o.join[0]), F.P(lerp2(o.join[0], o.join[1], j))], COL.line, { sw:Math.max(3.6, G.u * .24), z:2 }), { fi:[0, .01] }));
  }
  /* 1 across at a time, all along the interval */
  function cutS(sp, F, I, t, op){ const n = Math.floor(I.run + 1e-9), m = I.m.v, L = I.L; for(let i = 0; i < n; i++){ const o = seg(t, i / (n + 3), (i + 3) / (n + 3)); if(o > 0) sp.push(Object.assign(plS("cut" + i, [F.P([L[0] + i, L[1] + m * i]), F.P([L[0] + i + 1, L[1] + m * i]), F.P([L[0] + i + 1, L[1] + m * (i + 1)])], COL.step, { sw:Math.max(2, G.u * .13), o:o * op, z:2, soft:true }), { fi:[0, .01] })); } }
  /* where a dotted line from P to an axis stops: before the number there, when it comes from the number's side */
  function shortOf(F, P, i, v){ const { ax, ay, fs } = axAt(F), u = G.u; return i ? [P[0] < ax ? Math.max(P[0], ax - txW(vs(v), fs) - u * .7) : ax, P[1]] : [P[0], P[1] > ay ? Math.min(P[1], ay + fs * 1.45) : ay]; }
  /* the two ends seen on one axis: walk in from both at the same speed, and meet at the mean; then across to M */
  function meetS(sp, F, I, i, t, o){
    o = o || {}; const { ax, ay } = axAt(F), u = G.u, V = v => i ? [ax, F.Y(v)] : [F.X(v), ay], E = (P, v) => o.let ? shortOf(F, P, i, v) : V(v), a = I.A[i], b = I.B[i], m = I.M[i], K = i ? "y" : "x", PA = F.P(I.A), PB = F.P(I.B), d = seg(t, 0, .22), w = ease(seg(t, .25, .72)), z = seg(t, .74, .96), fx = { fi:[0, .01] }, dots = { dash:"4 5", sw:Math.max(2, u * .12), z:1, soft:true, ...fx }, half = vs(Math.abs(r6(m - a))), aw = (v, w) => (w < v ? 1 : -1) * (i ? -1 : 1);
    if(a !== b){
      sp.push(plS(K + "da", [PA, lerp2(PA, E(PA, a), d)], CA, dots), plS(K + "db", [PB, lerp2(PB, E(PB, b), d)], CB, dots));
      if(w > 0){ const A = V(a), B = V(b), Ma = lerp2(A, V(m), w), Mb = lerp2(B, V(m), w), sw = Math.max(4, u * .28); sp.push(plS(K + "sa", [A, Ma], COL.step, { sw, z:2, ...fx, soft:true }), plS(K + "sb", [B, Mb], "#fb923c", { sw, z:2, ...fx, soft:true })); if(w < 1) sp.push(dotS(K + "wa", Ma, CA, u * .3, { z:4, ...fx }), dotS(K + "wb", Mb, CB, u * .3, { z:4, ...fx }));
        if(!o.plain && w >= 1){ const f = u * .86, tx = (key, p, q) => { const x = (p[0] + q[0]) / 2, y = (p[1] + q[1]) / 2, wd = txW(half, f) / 2 + u * .5; sp.push(txS(key, i ? x + wd : x, i ? y + f * .34 : y - u * .5, half, { fs:f, c:COL.step, pri:4, alts:[{ x:i ? x + wd : x + (q[0] - p[0]) * .24, y:i ? y + (q[1] - p[1]) * .24 + f * .34 : y - u * .5, pen:2 }, { x:i ? x + wd : x - (q[0] - p[0]) * .24, y:i ? y - (q[1] - p[1]) * .24 + f * .34 : y - u * .5, pen:2 }, { x:i ? x + wd : x, y:i ? y - f : y - u * 1.5, pen:3 }, { x:i ? x - wd - u * 1.2 : x, y:i ? y + f * .34 : y + u * 2.5, pen:5 }, { x:i ? x + wd + u * 1.9 : x, y:i ? y + f * .34 : y - u * 2.4, pen:8 }, { x:i ? x + wd + u * 1.9 : x, y:i ? y + f * 1.1 : y + u * 3.5, pen:11 }], z:3, o:z, ...fx })); }; tx(K + "ha", A, V(m)); tx(K + "hb", B, V(m)); } }
      if(d >= 1){ const s = { s:{ ...fx } }; chipS(sp, K + "ca", F, i, a, o.let ? `~${K}~${SUB[1]}` : vs(a), CA, { opp:o.let, away:aw(a, b), ...s }); chipS(sp, K + "cb", F, i, b, o.let ? `~${K}~${SUB[2]}` : vs(b), CB, { opp:o.let, away:aw(b, a), ...s }); }
    }
    if(z > 0 || a === b){ const Mx = V(m), PM = F.P(I.M); if(a !== b){ sp.push(dotS(K + "m", Mx, CM, u * .3, { z:4, o:z, ...fx }), plS(K + "dm", [Mx, lerp2(Mx, PM, z)], CM, dots)); } chipS(sp, K + "cm", F, i, m, vs(m), CM, { s:{ o:a === b ? 1 : z, ...fx } }); }
  }

  /* ---------------- streets from above ---------------- */
  function streetsS(sp, F){
    let h = `<rect x="${f1(F.x)}" y="${f1(F.y)}" width="${f1(F.w)}" height="${f1(F.h)}" rx="${f1(G.u * .5)}" fill="#fff"/>`; const s = F.s, g = s * .13;
    for(let i = Math.floor(F.x0); i < F.x1; i++) for(let j = Math.floor(F.y0); j < F.y1; j++){
      const x0 = Math.max(F.x, F.X(i) + g), x1 = Math.min(F.R, F.X(i + 1) - g), y0 = Math.max(F.y, F.Y(j + 1) + g), y1 = Math.min(F.B, F.Y(j) - g); if(x1 - x0 < 2 || y1 - y0 < 2) continue;
      const z = Math.abs((i * 37 + j * 91 + i * j * 13) % 11), c = z === 3 ? "#cdeccf" : z === 7 ? "#d8f0da" : z % 2 ? "#e6ebf2" : "#edf1f6"; h += `<rect x="${f1(x0)}" y="${f1(y0)}" width="${f1(x1 - x0)}" height="${f1(y1 - y0)}" rx="${f1(s * .08)}" fill="${c}"/>`;
      if((z === 3 || z === 7) && x1 - x0 > s * .6 && y1 - y0 > s * .6) h += [[.3, .32], [.66, .42], [.42, .72]].map(([a, b]) => `<circle cx="${f1(lerp(x0, x1, a))}" cy="${f1(lerp(y0, y1, b))}" r="${f1(s * .085)}" fill="#86c98b"/>`).join("");
    }
    const nx = S.R.rise < 0 ? F.R - G.u * 1.4 : F.x + G.u * 1.4, ny = F.y + G.u * 2.4, z = G.u;
    h += `<rect x="${f1(F.x)}" y="${f1(F.y)}" width="${f1(F.w)}" height="${f1(F.h)}" rx="${f1(G.u * .5)}" fill="none" stroke="#dbe3ee" stroke-width="1.6"/><g><circle cx="${f1(nx)}" cy="${f1(ny - z * .55)}" r="${f1(z * 1.05)}" fill="#fff" opacity=".9"/><path d="M${f1(nx)} ${f1(ny - z * 1.05)}l${f1(z * .3)} ${f1(z * .95)}l${f1(-z * .3)} ${f1(-z * .24)}l${f1(-z * .3)} ${f1(z * .24)}z" fill="#334155"/><text x="${f1(nx)}" y="${f1(ny - z * 1.12)}" font-size="${f1(z * .62)}" text-anchor="middle" class="ui" fill="#334155">N</text></g>`;
    sp.push(rawS("streets", h, { z:0 }));
  }
  /* a way along the streets, one block at a time, turning as often as it can */
  function zigOf(I){ const C = [[...I.L]], s = I.rise >= 0 ? 1 : -1; let x = 0, y = 0; while(x < I.w || y < I.h){ if(x < I.w && (y >= I.h || (x + 1) / I.w <= (y + 1) / I.h + 1e-9)) x++; else y++; C.push([I.L[0] + x, I.L[1] + s * y]); } return C; }
  const partLine = (P, t) => { const D = P.slice(1).map((p, i) => dist(P[i], p)), T = D.reduce((a, b) => a + b, 0) * t; let s = 0; const out = [P[0]]; for(let i = 0; i < D.length; i++){ if(s + D[i] >= T){ out.push(lerp2(P[i], P[i + 1], D[i] ? (T - s) / D[i] : 0)); return out; } out.push(P[i + 1]); s += D[i]; } return out; };

  /* ---------------- the scene ---------------- */
  function sceneInt(k){
    const q = S.q, R = S.R, id = idAt(k), sp = [], u = G.u, e = G.e, F = planeNow(k), city = !!q.at, live = id === "live", v = S.votes[id], form = q.tab === 4, I = live ? liveI() : R, t1 = q.tab === 1, t2 = q.tab === 2, t3 = q.tab === 3, lw = Math.max(3.6, u * .24), w = vs(I.w), h = vs(I.h), Pl = p => F.P(p);
    if(city) streetsS(sp, F); else planeS(sp, F);
    const nice = n => cap(q.at[n].replace(/^the /, "")), z = offs(F, I);
    if(id === "card"){ if(G.card){ sp.push(plS("AB", [Pl(R.A), Pl(R.B)], COL.line, { sw:lw, z:2, dash:city ? "10 7" : null })); endsS(sp, F, R, city ? { lab:n => nice(n === "A" ? 0 : 1) } : {}); } return sp; }
    if(id === "plot"){
      if(city){ const a = seg(e, .1, .2), b = seg(e, .4, .5); endsS(sp, F, I, { lab:n => nice(n === "A" ? 0 : 1), a, la:seg(e, .15, .3), b, lb:seg(e, .45, .6) }); return sp; }
      plotS(sp, F, [{ k:"A", p:R.A, c:CA, h:PN("A", R.A), off:z.A }, { k:"B", p:R.B, c:CB, h:PN("B", R.B), off:z.B }], e, { join:[R.A, R.B] }); return sp;
    }
    /* the names of the two ends: their numbers, or (x₁, y₁) and (x₂, y₂) */
    const flip = form && IDX.swap != null && k >= IDX.swap && !live, letters = form && !live && atS(k, "name"), nm = (n, p) => city ? nice(n === "A" ? 0 : 1) : letters ? (x => `${n}(~x~${SUB[x]}, ~y~${SUB[x]})`)((n === "A") !== flip ? 1 : 2) : PN(n, p);
    const T = o => triS(sp, "T", F, form ? I.A : I.L, form ? I.B : I.N, Object.assign({ ax:t1 || t2 ? `run ${vs(I.run)}` : w, ay:t1 || t2 ? `rise ${vs(I.rise)}` : h }, form ? (live ? { ax:vs(r6(I.B[0] - I.A[0])), ay:vs(r6(I.B[1] - I.A[1])) } : flip ? { ax:"[t]~x~₂[/] − [b]~x~₁", ay:"[t]~y~₂[/] − [b]~y~₁" } : { ax:"[t]~x~₂[/] − [b]~x~₁", ay:"[t]~y~₂[/] − [b]~y~₁" }) : {}, o || {}));
    const quiet = { ax:null, ay:null, o:.42, mark:false };
    let ab = COL.line, dash = null;

    if(t1){
      /* read it from left to right: an arrow beside the interval */
      if(id === "dir"){ const a = Pl(I.L), b = Pl(I.N), d = unit2(a, b), g = midOff(F, I), t = ease(seg(e, .15, .95)), s0 = [a[0] + g[0] * u * 1.1 + d[0] * u, a[1] + g[1] * u * 1.1 + d[1] * u], s1 = [b[0] + g[0] * u * 1.1 - d[0] * u * .6, b[1] + g[1] * u * 1.1 - d[1] * u * .6]; if(t > 0) sp.push(Object.assign(linS("read", s0, lerp2(s0, s1, t), COL.teal, { sw:Math.max(3, u * .2), z:3 }), { fi:[0, .01] })); }
      if(id === "pred" || id === "name" && IDX.pred != null){ const m = I.rise < 0 ? -1 : 1, E = rayEnd(F, I.L, m, 1); sp.push(plS("yard", [Pl(I.L), Pl(E)], COL.muted, { dash:"9 7", sw:Math.max(2.4, u * .16), z:1, soft:true, o:id === "pred" ? 1 : .7 })); }
      if(id === "tri") T({ t:e }); if(id === "name") T(); if(id === "one"){ T(quiet); cutS(sp, F, I, e, 1); triS(sp, "one", F, I.L, [I.L[0] + 1, I.L[1] + I.m.v], { ax:"1", ay:ratT(absR(I.m)), mark:false, o:seg(e, .6, .9), pri:8, sw:Math.max(3, u * .2) }); }
      if(id === "any"){
        const L = needLive(), [x1, x2] = L.tri, y = x => r6(I.L[1] + I.m.v * (x - I.L[0])), a = [Math.min(x1, x2), y(Math.min(x1, x2))], b = [Math.max(x1, x2), y(Math.max(x1, x2))], E0 = rayEnd(F, I.L, I.m.v, -1), E1 = rayEnd(F, I.L, I.m.v, 1);
        sp.push(plS("ext", [Pl(E0), Pl(E1)], COL.soft, { sw:lw * .6, dash:"8 7", z:1, soft:true })); T(Object.assign({}, quiet, { o:.3 })); triS(sp, "P", F, a, b, { ax:decS(r6(b[0] - a[0])), ay:decS(r6(b[1] - a[1])), c:COL.times, pri:8 }); sp.push(hdlS("h1", Pl([x1, y(x1)]), COL.times, clamp(u * .55, 9, 15)), hdlS("h2", Pl([x2, y(x2)]), COL.times, clamp(u * .55, 9, 15)));
      }
      if(id === "what"){ const N2 = moreEnd(I), a = ratT({ n:0, d:1, v:0 }), t = seg(e, .1, .75), y2 = I.N[1] + I.m.v * 2; T(Object.assign({}, quiet, { o:.5 })); sp.push(plS("ext", [Pl(I.N), Pl([N2[0], y2])], COL.soft, { sw:lw * .7, dash:"8 6", z:2, soft:true })); triS(sp, "M2", F, I.N, N2, { ax:"2", ay:"2", c:COL.times, t }); if(t >= 1){ sp.push(Object.assign(dotS("N2", Pl(N2), COL.times, u * .34, { z:4 }), { fi:[.6, .7] }), Object.assign(plS("new", [Pl(I.L), Pl(lerp2(I.L, N2, seg(e, .75, 1)))], COL.times, { sw:lw * .8, z:2, soft:true }), { fi:[.6, .7] })); if(v != null && Math.abs(y2 - N2[1]) > .05) sp.push(dotS("on", Pl([N2[0], y2]), COL.soft, u * .24, { z:3 })); } }
      if(live){ const L = S.live || needLive(); if(!I.up) T(); else T({ ax:null }); if(L.ref){ const r = REFS[L.ref], E = rayEnd(F, I.L, r.m, 1), p = Pl(E), a = Pl(I.L); sp.push(plS("ref", [a, p], COL.times, { sw:lw * .85, dash:"10 7", z:2, soft:true })); const tx = r.s, W = txW(tx, u * .9, "ui"), mid = lerp2(a, p, .62); sp.push(txS("reft", mid[0], mid[1] - u * .8, tx, { fs:u * .9, cls:"ui", c:COL.times, pri:9, bg:"#f5f3ff", alts:[{ x:mid[0] + W / 2 + u, y:mid[1] + u * .3 }, { x:mid[0] - W / 2 - u, y:mid[1] + u * .3 }, { x:mid[0], y:mid[1] + u * 1.6 }] })); } }
    }
    if(t2){
      const g = S.votes.spot; if(id === "tri") T({ t:e });
      if(id === "len"){ const i = I.lev ? 0 : 1, { ax, ay } = axAt(F), V = x => i ? [ax, F.Y(x)] : [F.X(x), ay], a = I.L[i], b = I.N[i], s = { dash:"4 5", sw:Math.max(2, u * .12), z:1, soft:true }; sp.push(plS("xda", [Pl(I.L), V(a)], I.ln === "A" ? CA : CB, s), plS("xdb", [Pl(I.N), V(b)], I.ln === "A" ? CB : CA, s)); const segs = a * b < 0 ? [[a, 0], [0, b]] : [[a, b]]; segs.forEach(([p, r], n) => { const A = V(p), B = V(r), tx = vs(Math.abs(r - p)), f = u * .95; sp.push(linS("ls" + n, A, B, n ? "#ea580c" : COL.step, { h0:true, sw:Math.max(3, u * .2), z:3 })); if(v != null) sp.push(txS("lt" + n, i ? A[0] + u * .9 : (A[0] + B[0]) / 2, i ? (A[1] + B[1]) / 2 + f * .34 : A[1] - u * .6, tx, { fs:f, c:COL.step, pri:9, bg:"#fff7ed", alts:[{ x:i ? A[0] + u * .9 : (A[0] + B[0]) / 2, y:i ? (A[1] + B[1]) / 2 - f : A[1] - u * 1.8 }] })); }); }
      if(id === "half"){
        const M = I.M, a = seg(e, 0, .46), b = seg(e, .5, .96), one = { ax:I.run ? vs(r6(I.run / 2)) : null, ay:I.rise ? vs(r6(I.h / 2)) : null, pri:6 };
        if(!I.lev && !I.up){ T(quiet); triS(sp, "H1", F, I.L, M, Object.assign({ t:a }, one)); if(b > 0) triS(sp, "H2", F, M, I.N, Object.assign({ t:b, fillc:"#ffedd5" }, one)); }
        else { const i = I.lev ? 0 : 1, f = u, tx = vs(r6((I.run + I.rise) / 2)); [[I.L, "H1"], [I.N, "H2"]].forEach(([p, key], n) => { const A = Pl(p), B = Pl(M), Z = lerp2(A, B, a), y0 = (A[1] + B[1]) / 2, x0 = (A[0] + B[0]) / 2; sp.push(Object.assign(linS(key, A, Z, n ? "#ea580c" : COL.step, { sw:lw * 1.25, z:3 }), { fi:[0, .01] }), Object.assign(txS(key + "t", i ? x0 + u : x0, i ? y0 + f * .34 : y0 - u * .7, tx, { fs:f, c:COL.step, pri:6, o:seg(e, .4, .6), alts:[{ x:i ? x0 - u : x0, y:i ? y0 + f * .34 : y0 + u * 1.5 }, { x:i ? x0 + u : lerp(A[0], B[0], .28), y:i ? lerp(A[1], B[1], .28) + f * .34 : y0 - u * .7, pen:2 }, { x:i ? x0 - u : lerp(A[0], B[0], .28), y:i ? lerp(A[1], B[1], .28) + f * .34 : y0 + u * 1.5, pen:3 }] }), { fi:[0, .01] })); }); }
        if(a >= 1) ptS(sp, "M", F, M, { h:PN("M", M), c:CM, off:midOff(F, I), r:u * .4, o:1, lo:seg(e, .5, .7) });
      }
      if(id === "shx" || id === "shy"){ if(id === "shy" && IDX.shx != null && !I.up){ const { ax, ay } = axAt(F); chipS(sp, "xcm", F, 0, I.M[0], vs(I.M[0]), CM); sp.push(plS("xdm", [[F.X(I.M[0]), ay], Pl(I.M)], CM, { dash:"4 5", sw:Math.max(2, u * .12), z:1, soft:true })); } meetS(sp, F, I, id === "shx" ? 0 : 1, e); }
      if(["shx", "shy", "what"].includes(id)) ptS(sp, "M", F, I.M, id === "what" && v != null ? { h:PT(I.M), c:COL.soft, off:[-Math.sign(ST[k].mv), midOff(F, I)[1] || -1], r:u * .3 } : { h:PN("M", I.M), c:CM, off:midOff(F, I), r:u * .4 });
      if(id === "what"){ const mv = ST[k].mv, t = seg(e, .1, .8), B2 = [I.B[0] + mv * t, I.B[1]], M2 = [I.M[0] + mv / 2 * t, I.M[1]], A0 = Pl(I.B), A1 = Pl(B2); sp.push(plS("old", [Pl(I.A), Pl(I.B)], COL.faint, { sw:lw * .8, z:1, soft:true }), linS("mvB", A0, A1, COL.times, { sw:Math.max(3, u * .2), z:3 }), txS("mvt", (A0[0] + A1[0]) / 2, A0[1] - u * .6, "4", { c:COL.times, pri:6, alts:[{ x:(A0[0] + A1[0]) / 2, y:A0[1] + u * 1.4 }] })); if(v != null){ const m0 = Pl(I.M), m1 = Pl(M2); sp.push(linS("mvM", m0, m1, COL.times, { sw:Math.max(3, u * .2), z:3 }), txS("mvu", (m0[0] + m1[0]) / 2, m0[1] - u * .6, "2", { c:COL.times, pri:6, alts:[{ x:(m0[0] + m1[0]) / 2, y:m0[1] + u * 1.4 }, { x:(m0[0] + m1[0]) / 2, y:m0[1] - u * 1.7, pen:3 }, { x:(m0[0] + m1[0]) / 2, y:m0[1] + u * 2.4, pen:4 }] }), Object.assign({}, dotS("M2", m1, CM, u * .4, { z:4 }))); if(t >= 1) ptS(sp, "M2", F, [r6(I.M[0] + mv / 2), I.M[1]], { h:PN("M", [r6(I.M[0] + mv / 2), I.M[1]]), c:CM, off:[Math.sign(mv), .6], r:u * .4 }); } }
      if(live){ const L = needLive(); if(!I.lev && !I.up){ triS(sp, "H1", F, I.L, I.M, { mark:false, o:.75 }); triS(sp, "H2", F, I.M, I.N, { mark:false, o:.75 }); } if(L.circ){ const c = Pl(I.M), C = Pl(cornerOf(I)); ringS(sp, "round", F, I.M, I.d / 2, CM); if(!I.lev && !I.up) sp.push(plS("mc", [c, C], CM, { sw:2.4, dash:"3 5", z:2, soft:true }), dotS("C", C, COL.step, u * .3, { z:4 })); } ptS(sp, "M", F, I.M, { h:PN("M", I.M), c:CM, off:midOff(F, I), r:u * .4 }); }
      if(g && ["spot", "half"].includes(id)) guessS(sp, F, g);
    }
    if(t3){
      const unitT = vs(I.d, 1);
      if(id === "pred") dash = city ? "10 7" : null; if(id === "tri" && !city) T({ t:e });
      if(id === "tri" && city){
        const Lp = [I.L, cornerOf(I), I.N].map(p => Pl(p)), Zp = zigOf(I).map(p => Pl(p)), a = seg(e, .04, .46), b = seg(e, .5, .96), sw = Math.max(4.5, u * .32), A = partLine(Lp, a), B = partLine(Zp, b), fx = { fi:[0, .01] }; dash = "10 7";
        sp.push(Object.assign(plS("way1", A, COL.step, { sw, z:2, soft:true }), fx)); if(b > 0) sp.push(Object.assign(plS("way2", B, COL.times, { sw, z:2, soft:true }), fx)); if(a > 0 && a < 1) sp.push(Object.assign(dotS("wk", A[A.length - 1], COL.step, u * .42, { z:4 }), fx)); if(b > 0 && b < 1) sp.push(Object.assign(dotS("wk", B[B.length - 1], COL.times, u * .42, { z:4 }), fx));
      }
      if(id === "sq" || id === "dist" && IDX.sq != null){
        const Q = squaresOf(I), g = (id === "sq" ? e : 1), box = (key, P, t, c, f, tx) => { if(t <= 0) return; const [a, b, c1, d] = P, C = lerp2(b, c1, t), D = lerp2(a, d, t), mid = lerp2(a, c1, .5), s = Math.min(dist(Pl(a), Pl(b)) * .36, u * 1.7); sp.push(Object.assign(pgS(key, [a, b, C, D].map(p => Pl(p)), { fill:f, c, sw:2.4, z:1, o:1 }), { fi:[0, .01] }), Object.assign(txS(key + "t", Pl(mid)[0], Pl(mid)[1] + s * .35, tx, { fs:s, c, o:seg(t, .8, 1), pri:8, z:3 }), { fi:[0, .01] })); };
        box("sr", Q.run, seg(g, 0, .38), COL.step, "rgba(249,115,22,.17)", vs(I.w * I.w)); box("su", Q.rise, seg(g, .22, .6), "#b45309", "rgba(245,158,11,.2)", vs(I.h * I.h)); box("sh", Q.hyp, seg(g, .56, .98), COL.ans, "rgba(34,197,94,.17)", vs(I.d2)); T({ fillc:"#fff" });
      }
      if(id === "dist"){ if(IDX.sq == null) T(); const a = Pl(I.L), b = Pl(I.N), n = midOff(F, I), m = lerp2(a, b, .5), f = u * 1.12, tx = whole(I.d2) ? unitT : unitT, W = txW(tx, f); sp.push(txS("dt", m[0] + n[0] * (W / 2 + u * .7), m[1] + n[1] * u * 1.05 + f * .34, tx, { fs:f, c:CM, bg:"#fff", bc:"#86efac", pri:9, alts:[{ x:m[0], y:m[1] + f * .34 }, { x:lerp(a[0], b[0], .35), y:lerp(a[1], b[1], .35) + f * .34 }], z:4 })); ab = CM; }
      if(id === "swing"){
        const th = Math.atan2(I.rise, I.run), t = ease(seg(e, .06, .72)), a = th * (1 - t), P0 = I.L, end = [P0[0] + I.d * Math.cos(a), P0[1] + I.d * Math.sin(a)], A = Pl(P0), sw = Math.max(6, u * .44), n = Math.floor(I.d + 1e-6), done = seg(e, .74, .95), fx = { fi:[0, .01] };
        T(Object.assign({}, quiet)); const arc = []; for(let i = 0; i <= 24; i++){ const x = th * (1 - t * i / 24); arc.push(Pl([P0[0] + I.d * Math.cos(x), P0[1] + I.d * Math.sin(x)])); } sp.push(Object.assign(plS("arc", arc, CM, { sw:2.2, dash:"3 6", z:1, soft:true }), fx), Object.assign(plS("strip", [A, Pl(end)], CM, { sw, z:2, soft:true }), fx)); let h2 = ""; for(let i = 1; i <= n; i++){ const p = Pl([P0[0] + i * Math.cos(a), P0[1] + i * Math.sin(a)]), nx = -Math.sin(-a) * sw * .5, ny = Math.cos(-a) * sw * .5; h2 += `<path d="M${f1(p[0] - nx)} ${f1(p[1] - ny)}L${f1(p[0] + nx)} ${f1(p[1] + ny)}" stroke="#fff" stroke-width="1.8"/>`; if(done > 0 && F.s > u * 1.5) h2 += `<text x="${f1(p[0])}" y="${f1(p[1] + (I.rise >= 0 ? sw * .5 + u * .86 : -sw * .5 - u * .3))}" font-size="${f1(u * .74)}" text-anchor="middle" class="mt halo" fill="${CM}" opacity="${done.toFixed(2)}">${i}</text>`; }
        sp.push(Object.assign(rawS("marks", h2, { z:3 }), fx)); if(done > 0){ const E = Pl(flatEnd(I)), f = u * 1.12; sp.push(Object.assign(txS("dt", E[0], E[1] - u * .9, unitT, { fs:f, c:CM, bg:"#fff", bc:"#86efac", pri:9, o:done, alts:[{ x:E[0] - u, y:E[1] - u * .9 }, { x:E[0], y:E[1] + u * 2.4 }], z:4 }), fx)); }
      }
      if(id === "what"){ const N2 = turnEnd(I), t = seg(e, .05, .7), th0 = Math.atan2(I.rise, I.run), th1 = Math.atan2(N2[1] - I.L[1], N2[0] - I.L[0]); T(Object.assign({}, quiet, { o:.6, ax:w, ay:h })); triS(sp, "M2", F, I.L, N2, { ax:h, ay:w, c:COL.times, t }); if(t >= 1){ sp.push(Object.assign(plS("new", [Pl(I.L), Pl(lerp2(I.L, N2, seg(e, .7, .95)))], COL.times, { sw:lw, z:2 }), { fi:[.6, .7] }), Object.assign(dotS("N2", Pl(N2), COL.times, u * .34, { z:4 }), { fi:[.6, .7] })); if(v != null){ const arc = []; for(let i = 0; i <= 24; i++){ const x = lerp(th0, th1, i / 24); arc.push(Pl([I.L[0] + I.d * Math.cos(x), I.L[1] + I.d * Math.sin(x)])); } sp.push(plS("arc", arc, CM, { sw:2.6, dash:"4 6", z:1, soft:true })); } } }
      if(live){ const L = needLive(); if(!I.lev && !I.up) T(); if(L.circ && !city){ const f = () => { const o = []; for(let x = -Math.ceil(I.d); x <= I.d; x++) for(let y = -Math.ceil(I.d); y <= I.d; y++) if(Math.abs(x * x + y * y - I.d2) < 1e-6) o.push([I.A[0] + x, I.A[1] + y]); return o; }; ringS(sp, "round", F, I.A, I.d, CM); f().forEach((p, i) => { const z = Pl(p); if(z[0] > F.x + 4 && z[0] < F.R - 4 && z[1] > F.y + 4 && z[1] < F.B - 4) sp.push(dotS("lp" + i, z, CM, u * .24, { z:3 })); }); } }
    }
    if(form){
      if(letters && ["name", "choose"].includes(id)) nameChips(sp, F, I, flip, id === "name" ? e : 1);
      if(["sides", "grad", "dist", "swap"].includes(id) && (q.kind !== "M")){ T(id === "sides" ? { t:e } : {}); nameChips(sp, F, I, flip, 1, .9); }
      if(id === "swap" && q.kind === "M") nameChips(sp, F, I, flip, 1);
      if(id === "mid"){ const J = { A:I.A, B:I.B, M:I.M }; meetS(sp, F, J, 0, seg(e, 0, .62), { let:true, plain:true }); meetS(sp, F, J, 1, seg(e, .36, 1), { let:true, plain:true }); }
      if(id === "mid" || q.kind === "M" && id === "swap") ptS(sp, "M", F, I.M, { h:PN("M", I.M), c:CM, off:midOff(F, I), r:u * .4, o:id === "mid" ? seg(e, .8, .95) : 1 });
      if(id === "dist") ab = CM; if(live){ T(); const L = needLive(); ptS(sp, "M", F, I.M, { h:PN("M", I.M), c:CM, off:midOff(F, I), r:u * .34 }); }
    }
    sp.push(plS("AB", [Pl(I.A), Pl(id === "what" && t2 ? [I.B[0] + ST[k].mv * seg(e, .1, .8), I.B[1]] : I.B)], ab, { sw:lw, z:2, dash }));
    if(id === "what" && t2){ const mv = ST[k].mv, t = seg(e, .1, .8), B2 = [r6(I.B[0] + mv), I.B[1]]; ptS(sp, "A", F, I.A, { h:PN("A", I.A), c:CA, off:z.A }); ptS(sp, "B", F, [I.B[0] + mv * t, I.B[1]], { h:t >= 1 ? PN("B", B2) : "B", c:CB, off:[Math.sign(mv), z.B[1]] }); }
    else { const more = id === "what" && t1, z2 = I.rise >= 0 ? [-1, -1] : [0, -1]; endsS(sp, F, I, { lab:more ? n => n : nm, gap:live || id === "any" || more ? u * .5 : 0, oA:more && I.rn === "A" ? z2 : null, oB:more && I.rn === "B" ? z2 : null }); }
    if(live) [["hA", I.A, CA], ["hB", I.B, CB]].forEach(([key, p, c]) => { if(!(city && key === "hA")) sp.push(hdlS(key, Pl(p), c, clamp(u * .58, 10, 16))); });
    return sp;
  }
  /* M's name goes on the other side of the interval from the triangle */
  function midOff(F, I){ const a = F.P(I.L), b = F.P(I.N), c = F.P(cornerOf(I)), v = unit2(a, b), n = [-v[1], v[0]], s = (c[0] - a[0]) * n[0] + (c[1] - a[1]) * n[1]; return Math.abs(s) < 1 ? (Math.abs(v[0]) > .5 ? [0, -1] : [1, 0]) : s > 0 ? [-n[0], -n[1]] : n; }
  function guessS(sp, F, g){ const p = F.P(g), r = G.u * .42; sp.push(rawS("guess", `<circle cx="${f1(p[0])}" cy="${f1(p[1])}" r="${f1(r)}" fill="#fdf2f8" fill-opacity=".85" stroke="${COL.unk}" stroke-width="2.6"/><path d="M${f1(p[0] - r * 1.7)} ${f1(p[1])}H${f1(p[0] + r * 1.7)}M${f1(p[0])} ${f1(p[1] - r * 1.7)}V${f1(p[1] + r * 1.7)}" stroke="${COL.unk}" stroke-width="2" stroke-linecap="round"/>`, { z:4, keep:{ x0:p[0] - r * 1.3, x1:p[0] + r * 1.3, y0:p[1] - r * 1.3, y1:p[1] + r * 1.3 } })); }
  /* x₁, x₂ on the x-axis and y₁, y₂ on the y-axis, across from their numbers */
  function nameChips(sp, F, I, flip, e, op){
    const { ax, ay } = axAt(F), u = G.u, a = flip ? 2 : 1, b = flip ? 1 : 2, o = op == null ? 1 : op, s = { dash:"4 5", sw:Math.max(2, u * .12), z:1, soft:true, o:o * .8 };
    [["A", I.A, CA, a], ["B", I.B, CB, b]].forEach(([n, p, c, i]) => { const P = F.P(p); sp.push(plS(n + "dx", [P, shortOf(F, P, 0, p[0])], c, s), plS(n + "dy", [P, shortOf(F, P, 1, p[1])], c, s)); const same = n === "B" && I.A[0] === I.B[0], samey = n === "B" && I.A[1] === I.B[1]; if(!same) chipS(sp, n + "cx", F, 0, p[0], `~x~${SUB[i]}`, c, { opp:true, s:{ o } }); if(!samey) chipS(sp, n + "cy", F, 1, p[1], `~y~${SUB[i]}`, c, { opp:true, s:{ o } }); });
  }

  /* ---------------- one end and the middle: find the other end ---------------- */
  function sceneBack(k){
    const q = S.q, R = S.R, id = idAt(k), sp = [], u = G.u, e = G.e, F = planeNow(k), live = id === "live", I = live ? liveI() : R, M = I.M, Pl = p => F.P(p), lw = Math.max(3.6, u * .24), z = offs(F, I), g = S.votes.spot;
    planeS(sp, F); if(id === "card"){ if(G.card){ sp.push(plS("AB", [Pl(R.A), Pl(M)], COL.line, { sw:lw, z:2 })); ptS(sp, "A", F, R.A, { h:PN("A", R.A), c:CA, off:z.A }); ptS(sp, "M", F, M, { h:PN("M", M), c:CM, off:midOff(F, I) }); } return sp; }
    if(id === "plot"){ plotS(sp, F, [{ k:"A", p:R.A, c:CA, h:PN("A", R.A), off:z.A }, { k:"M", p:M, c:CM, h:PN("M", M), off:midOff(F, I) }], e, { join:[R.A, M] }); return sp; }
    const know = atS(k, "again"), dx = vs(Math.abs(r6(M[0] - I.A[0]))), dy = vs(Math.abs(r6(M[1] - I.A[1]))), lab = { ax:M[0] === I.A[0] ? null : dx, ay:M[1] === I.A[1] ? null : dy };
    if(["half", "again", "live"].includes(id)) triS(sp, "H1", F, I.A, M, Object.assign({ t:id === "half" ? e : 1 }, lab)); if(id === "again" || live) triS(sp, "H2", F, M, I.B, Object.assign({ t:id === "again" ? seg(e, 0, .85) : 1 }, lab));
    if(id === "shx"){ meetS(sp, F, I, 0, seg(e, 0, .8)); meetS(sp, F, I, 1, seg(e, .2, 1)); }
    const j = id === "again" ? seg(e, .7, .95) : know || live ? 1 : 0; sp.push(plS("AB", [Pl(I.A), Pl(M)], COL.line, { sw:lw, z:2 })); if(j > 0) sp.push(Object.assign(plS("MB", [Pl(M), Pl(lerp2(M, I.B, j))], COL.line, { sw:lw, z:2 }), { fi:[0, .01] }));
    ptS(sp, "A", F, I.A, { h:PN("A", I.A), c:CA, off:z.A }); ptS(sp, "M", F, M, { h:PN("M", M), c:CM, off:midOff(F, I), r:u * .4 }); if(j >= 1) ptS(sp, "B", F, I.B, { h:PN("B", I.B), c:CB, off:z.B });
    if(g && ["spot", "half", "again"].includes(id)) guessS(sp, F, g); if(live) sp.push(hdlS("hA", Pl(I.A), CA, clamp(u * .58, 10, 16)));
    return sp;
  }

  /* ---------------- which is closer to O? ---------------- */
  function winWhich(k){ const q = S.q, id = idAt(k), r = Math.sqrt(S.R.p) + .3, b = winOf([q.P, q.Q], { pad:1.3 }); return id === "circ" ? uni(b, { x0:-r, x1:r, y0:-r, y1:r }) : id === "live" ? uni(b, { x0:-8.2, x1:8.2, y0:-7.4, y1:7.4 }) : b; }
  function sceneWhich(k){
    const q = S.q, id = idAt(k), sp = [], u = G.u, e = G.e, F = planeNow(k), live = id === "live", L = live ? needLive() : q, P = L.P, Q = L.Q, Pl = p => F.P(p), O = [0, 0], lw = Math.max(3.4, u * .22), aw = p => { const n = Math.hypot(p[0], p[1]) || 1; return [p[0] / n, -p[1] / n]; }, CP = COL.start, CQ = COL.times;
    planeS(sp, F); if(id === "card"){ if(G.card){ sp.push(dotS("O", Pl(O), COL.ink, u * .3, { z:4 })); ptS(sp, "P", F, P, { h:PN("P", P), c:CP, off:aw(P) }); ptS(sp, "Q", F, Q, { h:PN("Q", Q), c:CQ, off:aw(Q) }); } return sp; }
    if(id === "plot"){ plotS(sp, F, [{ k:"P", p:P, c:CP, h:PN("P", P), off:aw(P) }, { k:"Q", p:Q, c:CQ, h:PN("Q", Q), off:aw(Q) }], e, {}); return sp; }
    const T = (key, p, c, o) => { if(p[0] && p[1]) triS(sp, key, F, O, p, Object.assign({ ax:vs(Math.abs(p[0])), ay:vs(Math.abs(p[1])), c, fillc:c + "1c", sw:Math.max(2.2, u * .14) }, o || {})); };
    if(id === "tri" || id === "dist" || live){ const s = id === "tri" ? { t:e } : {}; T("TP", P, CP, s); T("TQ", Q, CQ, s); }
    if(id === "circ" || live){ const r2 = P[0] ** 2 + P[1] ** 2, t = live ? 1 : ease(seg(e, .05, .85)), r = Math.sqrt(r2), th = Math.atan2(P[1], P[0]), arc = []; for(let i = 0; i <= 90; i++){ const a = th + 2 * Math.PI * t * i / 90; arc.push(Pl([r * Math.cos(a), r * Math.sin(a)])); } sp.push(Object.assign(plS("ring", arc, CP, { sw:Math.max(2.6, u * .17), dash:"8 6", z:1, soft:true, o:.9 }), { fi:[0, .01] })); if(t < 1) sp.push(Object.assign(dotS("pen", arc[90], CP, u * .3, { z:4 }), { fi:[0, .01] })); }
    sp.push(plS("OP", [Pl(O), Pl(P)], CP, { sw:lw, z:2 }), plS("OQ", [Pl(O), Pl(Q)], CQ, { sw:lw, z:2 }), dotS("O", Pl(O), COL.ink, u * .3, { z:4 }));
    ptS(sp, "P", F, P, { h:PN("P", P), c:CP, off:aw(P) }); ptS(sp, "Q", F, Q, { h:PN("Q", Q), c:CQ, off:aw(Q) });
    if(live) sp.push(hdlS("hP", Pl(P), CP, clamp(u * .58, 10, 16)), hdlS("hQ", Pl(Q), CQ, clamp(u * .58, 10, 16)));
    return sp;
  }

  /* =====================================================================
     WHICH IS STEEPER? · LEVEL AND UPRIGHT · POSITIVE, NEGATIVE, ZERO, UNDEFINED
     ===================================================================== */
  const groundS = (sp, F, key) => { const y = F.Y(0); if(y < F.B) sp.push(rawS(key || "ground", `<path d="M${f1(F.x + 1)} ${f1(y)}H${f1(F.R - 1)}V${f1(F.B - G.u * .5)}q0 ${f1(G.u * .5)} ${f1(-G.u * .5)} ${f1(G.u * .5)}H${f1(F.x + 1 + G.u * .5)}q${f1(-G.u * .5)} 0 ${f1(-G.u * .5)} ${f1(-G.u * .5)}z" fill="#dff0dc"/><path d="M${f1(F.x + 1)} ${f1(y)}H${f1(F.R - 1)}" stroke="#5b8a57" stroke-width="2.4"/>`, { z:0 })); };
  const cA2 = COL.teal, cB2 = COL.times, GAP = 1.7, MAXR = [10, 8];
  function winTwo(k){ const q = S.q, id = idAt(k), [ar, au] = q.a, [br, bu] = q.b, t = Math.max(au, bu) + 1.2; return id === "live" ? { x0:-1, x1:MAXR[0] + 1.2, y0:-1.3, y1:MAXR[1] + .8, ay:.2 } : id === "over" ? { x0:-1, x1:Math.max(ar, br) + 1.3, y0:-1.3, y1:t, ay:.25 } : { x0:-1, x1:ar + GAP + br + 1.2, y0:-1.3, y1:t, ay:.25 }; }
  /* a ramp from the side: o = { cut 0 to 1, run and rise words, name, o } */
  function rampS(sp, key, F, x0, run, rise, c, o){
    const u = G.u, P = F.P([x0, 0]), Q = F.P([x0 + run, 0]), T = F.P([x0 + run, rise]), op = o.o == null ? 1 : o.o, fs = u * .98;
    sp.push(pgS(key + "f", [P, Q, T], { fill:c + "2b", o:op, z:1 }), plS(key + "e", [P, Q, T], c, { sw:Math.max(2, u * .12), o:op * .8, z:1, soft:true }), plS(key + "r", [P, T], c, { sw:Math.max(4.4, u * .3), o:op, z:2 }));
    if(o.cut > 0) for(let i = 1; i <= run - 1e-9; i++){ const a = seg(o.cut, (i - 1) / (run + 2), (i + 1) / (run + 2)); if(a > 0 && i < run) sp.push(Object.assign(lnS(key + "c" + i, F.P([x0 + i, 0]), F.P([x0 + i, rise / run * i]), c, { sw:1.8, o:a * op, z:1, dash:null }), { fi:[0, .01] })); }
    if(o.one) sp.push(Object.assign(pgS(key + "1", [P, F.P([x0 + 1, 0]), F.P([x0 + 1, rise / run])], { fill:"rgba(249,115,22,.42)", c:COL.step, sw:2.2, o:o.one, z:2 }), { fi:[0, .01] }), Object.assign(txS(key + "1t", F.X(x0 + 1) - txW(o.oneT, fs) / 2 - u * .1, F.Y(rise / run) - u * 1.1, o.oneT, { fs, c:COL.step, o:o.one, pri:9, bg:"#fff7ed", alts:[{ x:F.X(x0 + .5), y:F.Y(rise / run) - u * 1.9 }, { x:F.X(x0) - u * .4, y:F.Y(rise / run) - u * .9 }] }), { fi:[0, .01] }));
    if(o.words !== false){ const a = `${vs(run)} m`, b = `${vs(rise)} m`; sp.push(txS(key + "a", (P[0] + Q[0]) / 2, P[1] + u * (o.low ? 2.2 : 1.12), a, { fs, c:o.wc || COL.step, o:op, pri:5, alts:[{ x:(P[0] + Q[0]) / 2, y:P[1] + u * 2.2 }] }), txS(key + "b", Q[0] + txW(b, fs) / 2 + u * .4, (Q[1] + T[1]) / 2 + fs * .34, b, { fs, c:o.wc || COL.step, o:op, pri:5, alts:[{ x:Q[0] - txW(b, fs) / 2 - u * .4, y:(Q[1] + T[1]) / 2 + fs * .34, pen:3 }] })); }
    if(o.name) sp.push(txS(key + "n", T[0], T[1] - u * .55, o.name, { fs:u * 1.3, c, cls:"ui", o:op, pri:8, alts:[{ x:T[0] + u, y:T[1] }, { x:T[0] - u, y:T[1] - u * .5 }] }));
  }
  function sceneTwo(k){
    const q = S.q, R = S.R, id = idAt(k), sp = [], u = G.u, e = G.e, F = planeNow(k), [ar, au] = q.a, [br, bu] = q.b, xB = ar + GAP, Pl = p => F.P(p);
    planeS(sp, F, { axes:false, paper:"#f8fcff" }); groundS(sp, F);
    if(id === "card" || id === "pred" || id === "cut"){
      const c = id === "cut" ? e : 0, o1 = id === "cut" ? seg(e, .72, .95) : 0, t = r => ({ cut:c, one:o1, oneT:`${ratT(r)} m` });
      rampS(sp, "A", F, 0, ar, au, cA2, Object.assign({ name:"A" }, t(R.a))); rampS(sp, "B", F, xB, br, bu, cB2, Object.assign({ name:"B" }, t(R.b))); return sp;
    }
    if(id === "over"){
      const x = lerp(xB, 0, ease(seg(e, .05, .75))), done = seg(e, .78, 1), big = ar >= br ? "a" : "b", m = big === "a" ? R.b.v : R.a.v, r0 = big === "a" ? br : ar, r1 = big === "a" ? ar : br;
      const B = () => rampS(sp, "B", F, x, br, bu, cB2, { words:false, name:"" }), A = () => rampS(sp, "A", F, 0, ar, au, cA2, { words:false, name:"" }); if(big === "a"){ A(); B(); } else { B(); A(); }
      if(done > 0 && r1 > r0 && R.ok !== "s") sp.push(Object.assign(plS("on", [Pl([r0, m * r0]), Pl([r1, m * r1])], big === "a" ? cB2 : cA2, { sw:Math.max(2.4, u * .16), dash:"7 7", o:done, z:2, soft:true }), { fi:[0, .01] }));
      const TA = Pl([ar, au]), TB = Pl([x + br, bu]), f = u * 1.3; sp.push(txS("An", TA[0], TA[1] - u * .55, "A", { fs:f, cls:"ui", c:cA2, pri:8, alts:[{ x:TA[0] + u, y:TA[1] }, { x:TA[0] - u, y:TA[1] - u * .5 }] }), txS("Bn", TB[0], TB[1] - u * .55, "B", { fs:f, cls:"ui", c:cB2, pri:7, alts:[{ x:TB[0] + u, y:TB[1] }, { x:TB[0] - u, y:TB[1] - u * .5 }, { x:TB[0] + u, y:TB[1] + u * 1.2 }] })); return sp;
    }
    const L = needLive(), [r, h] = L.top, T = Pl([ar, au]), all = twinsOf(q.a), hit = Math.abs(h / r - au / ar) < 1e-9;
    rampS(sp, "A", F, 0, ar, au, cA2, { words:false, name:"" }); rampS(sp, "B", F, 0, r, h, cB2, { name:"", wc:COL.step });
    if(L.found.length + 1 >= 3 || L.all){ const E = rayEnd(F, [0, 0], au / ar, 1); sp.push(plS("on", [Pl([0, 0]), Pl(E)], CM, { sw:Math.max(2.4, u * .15), dash:"7 7", z:2 })); }
    (L.all ? all : L.found).forEach((p, i) => sp.push(dotS("f" + p.join("_"), Pl(p), CM, u * .36, { z:4 })));
    sp.push(dotS("At", T, cA2, u * .32, { z:4 }), txS("An", T[0], T[1] - u * .6, "A", { fs:u * 1.25, cls:"ui", c:cA2, pri:8, alts:[{ x:T[0] + u, y:T[1] }, { x:T[0] - u, y:T[1] - u * .5 }, { x:T[0] - u * 1.2, y:T[1] + u * .3 }] }), hdlS("top", Pl([r, h]), hit ? CM : cB2, clamp(u * .58, 10, 16)));
    return sp;
  }
  /* the other ramps on whole metres that are just as steep */
  const twinsOf = a => { const g = gcd(a[0], a[1]), d = [a[0] / g, a[1] / g], o = []; for(let i = 1; d[0] * i <= MAXR[0] && d[1] * i <= MAXR[1]; i++) if(i !== g) o.push([d[0] * i, d[1] * i]); return o; };

  /* ---------------- level, then upright ---------------- */
  const DIAL = 5;
  function winFlat(k){ const q = S.q, A = q.A; if(idAt(k) === "live") return { x0:A[0] - DIAL - 1.3, x1:A[0] + DIAL + 1.3, y0:A[1] - DIAL - 1, y1:A[1] + DIAL + 1 }; return winOf([A, [A[0] + q.R, A[1] - 1], [A[0], A[1] + q.hi]], { pad:1.4 }); }
  /* where B is, as [run, rise] from A, and the last place it stopped */
  function flatAt(id, e){
    const q = S.q, hop = (L, t) => { const n = L.length - 1, x = clamp(t, 0, 1) * n, i = Math.min(n - 1, Math.floor(x)); return n < 1 ? { v:L[0], i:0 } : { v:lerp(L[i], L[i + 1], ease(seg(x - i, 0, .62))), i:x - i > .62 || t >= 1 ? i + 1 : i }; };
    if(id === "level"){ const L = Array.from({ length:q.lo + 1 }, (_, i) => q.lo - i), z = hop(L, seg(e, .04, .96)); return { p:[q.R, z.v], at:[q.R, L[z.i]] }; }
    if(id === "below"){ const v = -ease(seg(e, .1, .8)); return { p:[q.R, v], at:[q.R, v <= -.999 ? -1 : 0] }; }
    if(id === "stand"){ if(e < .22) return { p:[q.R, lerp(-1, q.hi, ease(seg(e, 0, .2)))], at:null }; const z = hop(q.runs, seg(e, .24, .97)); return { p:[z.v, q.hi], at:[q.runs[z.i], q.hi] }; }
    if(id === "upr"){ const v = lerp(q.runs[q.runs.length - 1], 0, ease(seg(e, .1, .8))); return { p:[v, q.hi], at:v < .001 ? [0, q.hi] : [q.runs[q.runs.length - 1], q.hi] }; }
    return { p:[q.R, q.lo], at:[q.R, q.lo] };
  }
  function sceneFlat(k){
    const q = S.q, id = idAt(k), sp = [], u = G.u, e = G.e, F = planeNow(k), A = q.A, Pl = p => F.P(p), live = id === "live", v = S.votes[id], lw = Math.max(3.6, u * .24); planeS(sp, F);
    if(id === "card"){ if(G.card) [["l", [A[0] + 1, A[1]], [A[0] + q.R, A[1]], "level", CA], ["u", [A[0], A[1] + 1], [A[0], A[1] + q.hi], "upright", CB]].forEach(([key, a, b, w, c], i) => { const P = Pl(a), Q = Pl(b); sp.push(plS(key, [P, Q], c, { sw:lw, z:2 }), dotS(key + "a", P, c, u * .3, { z:3 }), dotS(key + "b", Q, c, u * .3, { z:3 }), txS(key + "t", i ? P[0] + txW(w, u * 1.05, "ui") / 2 + u * .7 : (P[0] + Q[0]) / 2, i ? (P[1] + Q[1]) / 2 + u * .35 : P[1] - u * .7, w, { fs:u * 1.05, cls:"ui", c, fix:true, z:4 })); }); return sp; }
    let p, at, tx, B;
    if(live){ const L = needLive(), a = L.th * Math.PI / 180; p = [DIAL * Math.cos(a), DIAL * Math.sin(a)].map(r6); at = p; const c = Pl(A); sp.push({ t:"cir", k:"ring", x:c[0], y:c[1], r:DIAL * F.s, c:COL.faint, sw:2, dash:"5 6", o:1, z:1 }); }
    else { const z = flatAt(id, e); p = z.p; at = z.at; }
    B = [A[0] + p[0], A[1] + p[1]]; const I = intFacts(A, B), up = Math.abs(p[0]) < 1e-6, m = up ? NaN : I.m.v, on = Math.abs(p[1]) < 1e-6;
    if(!up && !on || !live) triS(sp, "T", F, I.L, I.N, { ax:up ? null : live ? decS(r6(I.run)) : `run ${p[0] === .5 ? "½" : vs(r6(p[0]), 1)}`, ay:on ? null : live ? decS(r6(I.rise)) : `rise ${vs(r6(p[1]), 0)}`, mark:!up, pri:7 });
    const ask = !live && v == null && (id === "level" && at && at[1] === 0 || id === "upr" && at && at[0] === 0); tx = live ? (up ? "undefined" : Math.abs(m) > 99 ? "" : decS(r6(m))) : !at ? "" : ask ? "?" : at[0] === 0 ? "undefined" : ratT(rat(at[1], at[0]));
    const a = Pl(A), b = Pl(B), mid = lerp2(a, b, .56), n = midOff(F, I), W = txW(tx, u * 1.15);
    if(tx) sp.push(txS("m", mid[0] + n[0] * (W / 2 + u * .8), mid[1] + n[1] * u * 1.1 + u * .4, tx, { fs:u * 1.15, c:ask ? COL.unk : at && at[0] === 0 || up ? COL.unk : CM, bg:"#fff", bc:ask || up ? "#f9a8d4" : "#86efac", pri:9, cnt:true, alts:[{ x:mid[0] + n[0] * (W / 2 + u * 1.7), y:mid[1] + n[1] * u * 2 + u * .4 }, { x:mid[0] - n[0] * (W / 2 + u * .8), y:mid[1] - n[1] * u * 1.1 + u * .4, pen:3 }], z:4 }));
    sp.push(plS("AB", [a, b], COL.line, { sw:lw, z:2 })); ptS(sp, "A", F, A, { n:"A", c:CA, off:[-1, 1] }); ptS(sp, "B", F, B, { n:"B", c:CB, off:up ? [-1, -.6] : [p[0] >= 0 ? 1 : -1, p[1] >= 0 ? -1 : 1] });
    if(live) sp.push(hdlS("hB", b, CB, clamp(u * .58, 10, 16))); return sp;
  }

  /* ---------------- five intervals ---------------- */
  const TCOL = { pos:"#0f766e", neg:"#c2410c", zero:"#1d4ed8", und:"#be185d" };
  const winSort = () => S.set.quad === "first" ? { x0:-1, x1:13, y0:-1, y1:9.3 } : { x0:-8, x1:8, y0:-6, y1:6.2 };
  function sceneSort(k){
    const q = S.q, sp = [], u = G.u, e = G.e, F = planeNow(k), at = ST[k].at, end = idAt(k) === "live"; planeS(sp, F);
    q.list.forEach((x, i) => {
      const a = F.P(x.p), b = F.P(x.q), now = at === i && !end, shown = end || i < (at == null ? -1 : at) || now && S.votes["s" + i] != null, c = shown ? TCOL[x.t] : now ? COL.ink : "#94a3b8", d = unit2(a, b), n = [d[1], -d[0]], m = lerp2(a, b, .5), w = shown ? (x.t === "und" ? "undefined" : TYPE[x.t][0]) : "", sw = Math.max(now ? 5 : 3.8, u * (now ? .34 : .24));
      if(now) sp.push(plS("glow", [a, b], "#fde68a", { sw:sw * 3, z:1, soft:true }));
      if(now && x.t !== "und"){ const t = ease(seg(e, .1, .95)), z = lerp2(a, b, t); sp.push(plS("i" + i, [a, b], c, { sw, z:2 })); if(t < 1) sp.push(Object.assign(dotS("roll", z, COL.step, u * .4, { z:4 }), { fi:[0, .01] })); else { const h = u * .85; sp.push(Object.assign(pgS("tip", [[b[0] + d[0] * h * .55, b[1] + d[1] * h * .55], [b[0] - d[0] * h * .5 + n[0] * h * .5, b[1] - d[1] * h * .5 + n[1] * h * .5], [b[0] - d[0] * h * .5 - n[0] * h * .5, b[1] - d[1] * h * .5 - n[1] * h * .5]], { fill:c, z:3 }), { fi:[0, .01] })); } }
      else sp.push(plS("i" + i, [a, b], c, { sw, z:2 }));
      sp.push(dotS("p" + i, a, c, u * .24, { z:3 })); if(!now || x.t === "und") sp.push(dotS("q" + i, b, c, u * .24, { z:3 }));
      const f = u * 1.15, L = "PQRST"[i], tx = w ? `${L} ${w}` : L, W = txW(tx, f, "ui"), off = s => ({ x:m[0] + n[0] * s * (W / 2 * Math.abs(n[0]) + u * .75) , y:m[1] + n[1] * s * u * 1.05 + f * .34 });
      sp.push(txS("l" + i, off(1).x, off(1).y, tx, { fs:f, cls:"ui", c, pri:now ? 9 : 5, alts:[Object.assign(off(-1), { pen:2 }), { x:b[0] + W / 2 + u * .5, y:b[1] + f * .3, pen:3 }, { x:a[0] - W / 2 - u * .5, y:a[1] + f * .3, pen:3 }, { x:m[0], y:Math.min(a[1], b[1]) - u * .7, pen:4 }, { x:m[0], y:Math.max(a[1], b[1]) + u * 1.3, pen:4 }] }));
    });
    return sp;
  }

  /* =====================================================================
     REAL GRADIENTS: a ramp to a door · a roof · a hill on a map. Always drawn with the same scale up and across
     ===================================================================== */
  const LAND = 1.9;
  function winRamp(k){ const q = S.q, R = S.R, live = idAt(k) === "live"; return { x0:-(live ? 10.7 : Math.max(q.run, atS(k, "fix") || IDX.fix != null ? R.need : 0) + .8), x1:LAND + .35, y0:-Math.max(.95, q.rise + .35), y1:3.5, ay:.3 }; }
  /* somebody in a wheelchair, from the side: s = pixels for a metre, a = the slope in degrees */
  const chairSvg = (p, s, a) => `<g transform="translate(${f1(p[0])} ${f1(p[1])}) rotate(${(-a).toFixed(2)}) scale(${(s / 100).toFixed(4)})"><g fill="none" stroke-linecap="round" stroke-linejoin="round"><circle cx="-8" cy="-31" r="30" stroke="#334155" stroke-width="5"/><circle cx="-8" cy="-31" r="21" stroke="#94a3b8" stroke-width="2"/><circle cx="42" cy="-10" r="9" stroke="#334155" stroke-width="5"/><path d="M-24 -88V-52H30L42 -12" stroke="#334155" stroke-width="6"/><path d="M-22 -92l-12 -4" stroke="#334155" stroke-width="6"/><path d="M-10 -60H26L36 -22h14" stroke="#1d4ed8" stroke-width="15"/><path d="M-10 -62L-8 -98" stroke="#0d9488" stroke-width="22"/><path d="M-6 -96L10 -72L2 -58" stroke="#0f766e" stroke-width="9"/></g><circle cx="-4" cy="-124" r="14" fill="#e0ac7e"/><path d="M-18 -126a14 14 0 0 1 26 -7q-10 3 -14 -2q-4 6 -12 9z" fill="#4b3621"/></g>`;
  function sceneRamp(k){
    const q = S.q, R = S.R, id = idAt(k), sp = [], u = G.u, e = G.e, F = planeNow(k), live = id === "live", L = live ? needLive() : q, run = L.run, rise = L.rise, s = F.s, X = x => F.X(x), Y = y => F.Y(y), Pl = p => F.P(p), v = S.votes[id];
    planeS(sp, F, { axes:false, paper:"#f3f9ff", grid:"#e3ecf6" });
    const bx = Math.max(X(-2.4), F.x + 2), by = Math.max(Y(3.05), F.y + u * .6), rr = F.R - 2, br = (x, y) => `<path d="M${f1(x)} ${f1(y)}h${f1(s * .28)}" stroke="#e3c3a2" stroke-width="1.5"/>`; let h = `<rect x="${f1(bx)}" y="${f1(by)}" width="${f1(rr - bx)}" height="${f1(Y(0) - by)}" fill="#f6e3cf" stroke="#d9b993" stroke-width="1.6"/>`;
    for(let i = 0; i < 26; i++){ const x = bx + ((i * 73) % 97) / 97 * (rr - bx - s * .4) + s * .06, y = by + ((i * 41) % 89) / 89 * (Y(0) - by - s * .2) + s * .1; h += br(x, y); }
    h += `<rect x="${f1(bx - s * .12)}" y="${f1(by - s * .1)}" width="${f1(rr - bx + s * .12)}" height="${f1(s * .14)}" fill="#b98a5e"/>`;
    const wx = X(-1.75), wy = Y(rise + 1.95); if(wx > bx + s * .1) h += `<rect x="${f1(wx)}" y="${f1(wy)}" width="${f1(s * 1.05)}" height="${f1(s * .85)}" fill="#cfe8fb" stroke="#8b6a47" stroke-width="2"/><path d="M${f1(wx + s * .525)} ${f1(wy)}v${f1(s * .85)}M${f1(wx)} ${f1(wy + s * .42)}h${f1(s * 1.05)}" stroke="#8b6a47" stroke-width="1.6"/>`;
    h += `<rect x="${f1(X(.45))}" y="${f1(Y(rise + 2.05))}" width="${f1(s)}" height="${f1(s * 2.05)}" fill="#2f7f79" stroke="#1f5a56" stroke-width="2"/><circle cx="${f1(X(1.28))}" cy="${f1(Y(rise + 1))}" r="${f1(s * .045)}" fill="#fde68a"/><rect x="${f1(X(.62))}" y="${f1(Y(rise + 1.85))}" width="${f1(s * .66)}" height="${f1(s * .6)}" fill="#bfe3f5" opacity=".9"/>`;
    sp.push(rawS("house", h, { z:0 })); groundS(sp, F, "path");
    const foot = [-run, 0], top = [0, rise], a = Math.atan2(rise, run) * 180 / Math.PI, conc = "#cbd5e1";
    sp.push(pgS("slab", [Pl(foot), Pl([0, 0]), Pl([LAND, 0]), Pl([LAND, rise]), Pl(top)], { fill:conc, c:"#64748b", sw:1.8, z:1 }), plS("deck", [Pl(foot), Pl(top)], cA2, { sw:Math.max(4, u * .26), z:2 }));
    /* the handrail, as high as a real one */
    const rail = []; for(let i = 0; i <= Math.max(2, Math.round(run / 1.3)); i++){ const t = i / Math.max(2, Math.round(run / 1.3)), p = Pl([-run * (1 - t), rise * t]); rail.push(`M${f1(p[0])} ${f1(p[1])}V${f1(p[1] - s * .92)}`); }
    sp.push(rawS("rail", `<path d="${rail.join("")}M${f1(X(-run) - s * .2)} ${f1(Y(0) - s * .92)}H${f1(X(-run))}L${f1(X(0))} ${f1(Y(rise) - s * .92)}H${f1(X(.3))}" fill="none" stroke="#64748b" stroke-width="${f1(Math.max(1.8, s * .035))}" stroke-linecap="round" stroke-linejoin="round" opacity=".7"/>`, { z:1 }));
    const w = id === "scene" ? lerp(-.12, .56, ease(e)) : id === "card" ? -.12 : .56, wp = w < 0 ? [-run + w * run, 0] : [-run * (1 - w), rise * w]; if(!live) { const c = Pl(wp); sp.push(rawS("chair", chairSvg(c, s, w < 0 ? 0 : a), { z:2, keep:{ x0:c[0] - s * .42, x1:c[0] + s * .6, y0:c[1] - s * 1.45, y1:c[1] - s * .1 } })); }
    if(id === "card" || id === "scene") return sp;
    const lab = { ax:`${vs(run)} m`, ay:`${vs(rise)} m`, mark:false, pri:7 };
    if(id === "tri" || id === "in") triS(sp, "T", F, foot, top, id === "in" ? Object.assign({}, lab, { ax:null, ay:null }) : lab);
    if(id === "in"){ const n = Math.round(R.n), t = seg(e, .1, .95); let g = ""; for(let i = 0; i < n; i++){ const o = seg(t, i / (n + 2), (i + 2) / (n + 2)); if(o <= 0) continue; const x = X(-(i + 1) * rise), z = rise * s; g += `<rect x="${f1(x)}" y="${f1(Y(0))}" width="${f1(z)}" height="${f1(z)}" fill="${i % 2 ? "#fed7aa" : "#ffedd5"}" stroke="${COL.step}" stroke-width="1.5" opacity="${o.toFixed(2)}"/>` + (z > u * .95 ? `<text x="${f1(x + z / 2)}" y="${f1(Y(0) + z / 2 + u * .28)}" font-size="${f1(Math.min(u * .8, z * .5))}" text-anchor="middle" class="mt" fill="${COL.step}" opacity="${o.toFixed(2)}">${i + 1}</text>` : ""); } const z = rise * s; g += `<rect x="${f1(X(0))}" y="${f1(Y(rise))}" width="${f1(z)}" height="${f1(z)}" fill="#fdba74" stroke="${COL.step}" stroke-width="1.8" opacity="${seg(t, 0, .1).toFixed(2)}"/>` + (z > u * .95 ? `<text x="${f1(X(0) + z / 2)}" y="${f1(Y(rise) + z / 2 + u * .28)}" font-size="${f1(Math.min(u * .8, z * .5))}" text-anchor="middle" class="mt" fill="#7c2d12">1</text>` : ""); sp.push(Object.assign(rawS("blocks", g, { z:3 }), { fi:[0, .01] })); }
    const legal = (o, tx) => { const f = [-r6(rise * 14), 0]; sp.push(plS("legal", [Pl(f), Pl(top)], CM, { sw:Math.max(3, u * .2), dash:"9 6", z:3, o })); if(tx) sp.push(txS("legt", X(f[0] / 2), Y(0) + u * 1.15, tx, { c:CM, pri:8, bg:"#f0fdf4", bc:"#86efac", o, alts:[{ x:X(f[0] / 2), y:Y(0) + u * 2.3 }, { x:X(f[0]) + u * 2.4, y:Y(0) + u * 1.15 }] })); };
    if(id === "rule"){ if(v != null) legal(1, "1 in 14"); sp.push(txS("nowt", X(-run * .86), Y(rise * .14) - s * .92 - u * .7, `1 in ${vs(R.n)}`, { c:COL.tealD, bg:"#fff", bc:"#99f6e4", pri:8, alts:[{ x:X(-run) - u * 1.4, y:Y(0) - s * .92 - u * .7 }, { x:X(-run) - u * 2.6, y:Y(0) - s * .55 }, { x:X(-run * .2), y:Y(rise * .8) - s * .92 - u * .9 }] })); }
    if(id === "fix"){ if(v != null) legal(1, `1 in 14: ${vs(R.need)} m`); else triS(sp, "T", F, foot, top, Object.assign({}, lab, { ax:null })); }
    if(live){
      const x14 = -rise * 14, zone = (a, b, c) => { const p = Math.max(F.x + 2, X(a)), q2 = Math.min(F.R - 2, X(b)); if(q2 > p) sp.push(rawS("z" + c, `<rect x="${f1(p)}" y="${f1(Y(0) + 2)}" width="${f1(q2 - p)}" height="${f1(u * .42)}" fill="${c}"/>`, { z:1 })); }; zone(-99, x14, "#86efac"); zone(x14, 0, "#fca5a5");
      triS(sp, "T", F, foot, top, Object.assign({}, lab, { ax:null })); sp.push(txS("runt", X(-run / 2), Y(0) + u * 1.55, `${vs(run)} m`, { c:COL.step, pri:8, alts:[{ x:X(-run / 2), y:Y(0) + u * 2.6 }] }), txS("m14", clamp(X(x14), F.x + u * 2, F.R), Y(0) + u * 2.9, "1 in 14", { c:CM, fs:u * .86, pri:5, alts:[{ x:clamp(X(x14), F.x + u * 2, F.R), y:Y(0) + u * 3.9 }] }), lnS("m14l", [X(x14), Y(0)], [X(x14), Y(0) + u * 2.1], CM, { sw:2, dash:"4 4", z:2 }), hdlS("foot", Pl(foot), cA2, clamp(u * .6, 11, 17)));
    }
    return sp;
  }

  /* ---------------- a roof ---------------- */
  const WALL = 2.4;
  function winRoof(k){ const q = S.q, live = idAt(k) === "live"; return { x0:-1.7, x1:q.w + 2.1, y0:-.7, y1:WALL + (live ? Math.max(q.h, 5) : q.h) + 1.2, ay:.2 }; }
  function sceneRoof(k){
    const q = S.q, id = idAt(k), sp = [], u = G.u, e = G.e, F = planeNow(k), live = id === "live", L = live ? needLive() : { x:q.w / 2, h:q.h }, s = F.s, Pl = p => F.P(p), W = q.w, T = [L.x, WALL + L.h], A = [0, WALL], B = [W, WALL], lw = Math.max(5, u * .34), v = S.votes[id];
    planeS(sp, F, { axes:false, paper:"#f3f9ff", grid:"#e3ecf6" }); groundS(sp, F);
    const o = .32, ov = p => lerp2(T, p, 1 + o / (dist(T, p) || 1)), g = seg(id === "scene" ? e : 1, .3, .95), top = [T[0], WALL + L.h * g], r = (x, y, w, h, f, c) => `<rect x="${f1(F.X(x))}" y="${f1(F.Y(y + h))}" width="${f1(w * s)}" height="${f1(h * s)}" fill="${f}" stroke="${c}" stroke-width="1.8"/>`, win = x => r(x, .7, 1.1, .9, "#cfe8fb", "#8b6a47") + `<path d="M${f1(F.X(x + .55))} ${f1(F.Y(1.6))}V${f1(F.Y(.7))}M${f1(F.X(x))} ${f1(F.Y(1.15))}h${f1(1.1 * s)}" stroke="#8b6a47" stroke-width="1.5"/>`;
    sp.push(rawS("walls", r(0, 0, W, WALL, "#fdf3e4", "#c8a97e") + win(W * .13) + win(W * .87 - 1.1) + r(W / 2 - .42, 0, .84, 1.75, "#2f7f79", "#1f5a56"), { z:0 }));
    sp.push(pgS("gable", [Pl(A), Pl(B), Pl(top)], { fill:"#fbe4d3", c:"none", z:0 }), plS("ra", [Pl(id === "scene" ? A : ov(A)), Pl(top)], "#b4532a", { sw:lw, z:2 }), plS("rb", [Pl(id === "scene" ? B : ov(B)), Pl(top)], "#b4532a", { sw:lw, z:2 }));
    if(id === "card" || id === "scene") return sp;
    const R1 = o2 => triS(sp, "L", F, A, T, Object.assign({ ax:`${vs(L.x)} m`, ay:`${vs(L.h)} m`, pri:7 }, o2 || {})), R2 = o2 => triS(sp, "R", F, T, B, Object.assign({ ax:`${vs(r6(W - L.x))} m`, ay:`${MINUS}${vs(L.h)} m`, c:COL.times, pri:7 }, o2 || {})), a = absR(rat(L.h, L.x)), b = absR(rat(L.h, W - L.x));
    const tag = (key, p, t, tx, c, dir) => { const m = lerp2(Pl(p), Pl(t), .5), f = u * 1.12, wd = txW(tx, f); sp.push(txS(key, m[0] + dir * (wd / 2 + u * 1.1), m[1] - u * .55, tx, { fs:f, c, bg:"#fff", bc:c + "66", pri:8, alts:[{ x:m[0] + dir * (wd / 2 + u * 1.9), y:m[1] - u * 1.3 }, { x:m[0] + dir * (wd / 2 + u * 2.6), y:m[1] + u * .3 }], z:4 })); };
    if(id === "left") R1({ t:e }); if(id === "right"){ R1({ ax:null, ay:null, o:.5 }); R2({ t:e, ay:v != null ? `${MINUS}${vs(L.h)} m` : `${vs(L.h)} m` }); }
    if(id === "right" || id === "same") tag("lt", A, T, ratT(a), COL.step, -1); if(id === "right" && v != null || id === "same") tag("rt", B, T, MINUS + ratT(b), COL.times, 1);
    if(id === "same"){ const c = Math.cos(Math.PI * ease(seg(e, .05, .9))), z = [T[0] + (W - T[0]) * c, WALL]; sp.push(plS("fold", [Pl(T), Pl(z)], COL.times, { sw:lw * .62, z:3 })); }
    if(live){ if(L.x > 0) R1({ mark:false }); if(L.x < W) R2({ mark:false }); tag("lt", A, T, L.x ? ratT(rat(L.h, L.x)) : "undefined", COL.step, L.x ? -1 : 1); tag("rt", B, T, L.x < W ? ratT(rat(-L.h, W - L.x)) : "undefined", COL.times, L.x < W ? 1 : -1); sp.push(hdlS("ridge", Pl(T), "#b4532a", clamp(u * .6, 11, 17))); }
    return sp;
  }

  /* ---------------- a hill on a map, and the same hill from the side ---------------- */
  /* a smooth curve through points that never overshoots them */
  function mono(P){
    const n = P.length, d = [], m = []; for(let i = 0; i < n - 1; i++) d.push((P[i + 1][1] - P[i][1]) / (P[i + 1][0] - P[i][0])); m.push(d[0]); for(let i = 1; i < n - 1; i++) m.push(d[i - 1] * d[i] <= 0 ? 0 : 2 * d[i - 1] * d[i] / (d[i - 1] + d[i])); m.push(d[n - 2]);
    return x => { if(x <= P[0][0]) return P[0][1]; if(x >= P[n - 1][0]) return P[n - 1][1]; let i = 0; while(x > P[i + 1][0]) i++; const h = P[i + 1][0] - P[i][0], t = (x - P[i][0]) / h, a = t * t * (3 - 2 * t), b = t * (1 - t) * (1 - t), c = t * t * (t - 1); return P[i][1] * (1 - a) + P[i + 1][1] * a + h * (b * m[i] + c * m[i + 1]); };
  }
  let HILL = null;
  function hillOf(q){
    const sig = qSig(q); if(HILL && HILL.sig === sig) return HILL; const xB = q.x0 + q.run, W = xB + 3.3, n = q.n, C = [], l1 = xB + .5, r1 = l1 + .95, d = (W - .35 - r1) / (n + 2);
    for(let i = -1; i <= n + 1; i++){ const l = i < 0 ? Math.max(.35, q.x0 - 1.05) : i > n ? l1 : q.x0 + q.at[i], r = r1 + (n + 1 - i) * d; C.push({ i, h:q.hA + 20 * i, l, r }); }
    const w0 = C[0].r - C[0].l; C.forEach(c => { c.ry = 1.72 * Math.pow((c.r - c.l) / w0, .82); });
    const top = (l1 + r1) / 2, P = [[-.6, q.hA - 34]].concat(C.map(c => [c.l, c.h]), [[top, q.hA + 20 * (n + 1) + 8]], C.slice().reverse().map(c => [c.r, c.h]), [[W + .6, q.hA - 34]]);
    return HILL = { sig, W, xB, C, g:mono(P), H:q.hA + 20 * (n + 1) + 8 };
  }
  const MAPH = 4.15;
  function mapLay(k){
    const q = S.q, H = hillOf(q), b = boxAt(k), u = G.u, sec = H.H / 100 + .25, gap = u * 1.5, U = Math.min(b.w / H.W, G.card ? b.h / MAPH : (b.h - gap - u * 1.7) / (MAPH + sec)), w = U * H.W, x = b.x + (b.w - w) / 2, all = U * (MAPH + sec) + gap + u * 1.7, y0 = b.y + Math.max(0, (b.h - all) / 2), solo = b.y + Math.max(0, (b.h - U * MAPH) / 2), z = atS(k, "side") ? 1 : 0;
    const at = z => { const y = lerp(solo, y0, z); return { M:plotF({ x, y, w, h:U * MAPH }, { x0:0, x1:H.W, y0:-MAPH / 2, y1:MAPH / 2 }), F:plotF({ x, y:y + U * MAPH + gap, w, h:U * sec }, { x0:0, x1:H.W, y0:0, y1:sec }), U }; };
    G.rc = { x0:b.x, x1:b.x + b.w, y0:b.y, y1:b.y + b.h }; if(G.e < 1 && idAt(k) === "side") return at(ease(seg(G.e, 0, .22))); return at(z);
  }
  function sceneMap(k){
    const q = S.q, R = S.R, id = idAt(k), sp = [], u = G.u, e = G.e, H = hillOf(q), { M, F, U } = mapLay(k), live = id === "live", L = live ? needLive() : { a:q.x0, b:H.xB }, seen = atS(k, "side"), v = S.votes[id];
    /* the map */
    const ringPt = (c, t) => [(c.l + c.r) / 2 + (c.r - c.l) / 2 * Math.cos(t) + .1 * Math.sin(t) * Math.sin(t) * Math.cos(t + q.seed), c.ry * Math.sin(t) * (1 + .1 * Math.sin(2 * t + q.seed) - .05 * Math.cos(3 * t))];
    const ring = c => { let p = ""; for(let i = 0; i <= 72; i++) p += (i ? "L" : "M") + M.P(ringPt(c, i / 72 * 2 * Math.PI)).map(f1).join(" "); return p + "Z"; };
    let h = `<rect x="${f1(M.x)}" y="${f1(M.y)}" width="${f1(M.w)}" height="${f1(M.h)}" rx="${f1(u * .4)}" fill="#f3f7e4"/>`; const grow = id === "map" ? e : 1, FL = ["#e9f1cf", "#e0ebbd", "#d6e3ab", "#ccda99", "#c6d08c", "#c6c484", "#c9ba80", "#cdb081"];
    H.C.forEach((c, i) => { const o = seg(grow, i / (H.C.length + 2), (i + 2) / (H.C.length + 2)); if(o > 0) h += `<path d="${ring(c)}" fill="${FL[i]}" stroke="#a16207" stroke-width="${f1(Math.max(1.4, u * .1))}" opacity="${o.toFixed(2)}"/>`; });
    let gl = ""; for(let x = 0; x <= H.W; x++) gl += `M${f1(M.X(x))} ${f1(M.y)}V${f1(M.B)}`; for(let y = -2; y <= 2; y++) gl += `M${f1(M.x)} ${f1(M.Y(y))}H${f1(M.R)}`; h += `<path d="${gl}" stroke="#64748b" stroke-width="1" opacity=".22" fill="none"/><path d="M${f1(M.x + 3)} ${f1(M.Y(0))}H${f1(M.R - 3)}" stroke="#334155" stroke-width="1.6" stroke-dasharray="6 5" opacity=".6"/><rect x="${f1(M.x)}" y="${f1(M.y)}" width="${f1(M.w)}" height="${f1(M.h)}" rx="${f1(u * .4)}" fill="none" stroke="#a3b18a" stroke-width="2"/>`;
    const bx = M.x + u * .7, bw = U; h += `<g><rect x="${f1(bx - u * .35)}" y="${f1(M.B - u * 2.05)}" width="${f1(bw + u * .7)}" height="${f1(u * 1.75)}" rx="${f1(u * .3)}" fill="#fff" opacity=".88"/><path d="M${f1(bx)} ${f1(M.B - u * .95)}v${f1(u * .3)}h${f1(bw)}v${f1(-u * .3)}" fill="none" stroke="#334155" stroke-width="2"/><text x="${f1(bx + bw / 2)}" y="${f1(M.B - u * 1.08)}" font-size="${f1(u * .74)}" text-anchor="middle" class="ui" fill="#334155">100 m</text></g>`;
    sp.push(rawS("map", h, { z:0, keep:{ x0:bx - u * .3, x1:bx + bw + u * .3, y0:M.B - u * 2, y1:M.B - u * .3 } }));
    /* each contour's height, written on it near the top of the map; B's own height isn't given away */
    if(grow >= 1){ const used = [[M.X(L.a), `A ${q.hA} m`], [M.X(L.b), `B ${R.hB} m`]].map(([x, t]) => { const w = txW(t, u) / 2 + u * .3; return { x0:x - w, x1:x + w, y0:M.Y(0) - u * .4, y1:M.Y(0) + u * 1.75 }; }); H.C.forEach((c, i) => { if(id === "map" && v == null && c.h >= R.hB - 20) return; const w = txW(String(c.h), u * .74) / 2 + u * .22; for(const a of [.58, .64, .52, .7, .46, .76, .4, .82, .34, .88, 1.36, 1.44, 1.52]){ const p = M.P(ringPt(c, Math.PI * a)), b = { x0:p[0] - w, x1:p[0] + w, y0:p[1] - u * .5, y1:p[1] + u * .5 }; if(b.y0 < M.y + 2 || b.y1 > M.B - 2 || used.some(z => hitB(z, b))) continue; used.push(b); sp.push(txS("c" + i, p[0], p[1] + u * .26, String(c.h), { fs:u * .74, c:"#854d0e", bg:FL[i], fix:true, pri:2, z:2, own:true })); break; } }); }
    const PM = x => [M.X(x), M.Y(0)], hA = H.g(L.a), hB = H.g(L.b), pa = PM(L.a), pb = PM(L.b);
    if(id === "close" && v != null){ let best = 0; for(let i = 1; i < q.n; i++) if(q.at[i + 1] - q.at[i] < q.at[best + 1] - q.at[best]) best = i; const a = PM(q.x0 + q.at[best]), b = PM(q.x0 + q.at[best + 1]); sp.push(rawS("tight", `<rect x="${f1(a[0] - 3)}" y="${f1(M.Y(.55))}" width="${f1(b[0] - a[0] + 6)}" height="${f1(U * 1.1)}" rx="6" fill="rgba(249,115,22,.28)" stroke="${COL.step}" stroke-width="2.4"/>`, { z:1 })); }
    /* the hill from the side */
    if(seen){
      const t = id === "side" ? e : 1, X1 = lerp(0, H.W, seg(t, .3, .98)), P = []; let s = `<rect x="${f1(F.x)}" y="${f1(F.y)}" width="${f1(F.w)}" height="${f1(F.h)}" fill="#f8fbff"/>`, gr = ""; for(let x = 0; x <= H.W; x++) gr += `M${f1(F.X(x))} ${f1(F.y)}V${f1(F.B)}`; for(let y = 0; y <= F.y1; y++) gr += `M${f1(F.x)} ${f1(F.Y(y))}H${f1(F.R)}`; s += `<path d="${gr}" stroke="#dbe3ee" stroke-width="1" fill="none"/>`;
      for(let i = 0; i <= 120; i++){ const x = X1 * i / 120; P.push([F.X(x), F.Y(H.g(x) / 100)]); } if(X1 > .02) s += `<path d="M${f1(F.x)} ${f1(F.B)}L${P.map(p => f1(p[0]) + " " + f1(p[1])).join("L")}V${f1(F.B)}Z" fill="#cfe3b0"/><path d="M${P.map(p => f1(p[0]) + " " + f1(p[1])).join("L")}" fill="none" stroke="#5b8a3a" stroke-width="${f1(Math.max(2.6, u * .17))}"/>`;
      s += `<path d="M${f1(F.x)} ${f1(F.B)}H${f1(F.R)}" stroke="#334155" stroke-width="2"/><text x="${f1(F.x + u * .3)}" y="${f1(F.B + u * .95)}" font-size="${f1(u * .74)}" class="ui" fill="#64748b">sea level</text>` + (F.y1 > 1 ? `<text x="${f1(F.x + u * .3)}" y="${f1(F.Y(1) - u * .25)}" font-size="${f1(u * .74)}" class="ui" fill="#64748b">100 m up</text>` : "");
      sp.push(rawS("side", s, { z:0, o:id === "side" ? seg(e, .12, .25) : 1 })); if(id === "side" || id === "tri") H.C.slice(1, q.n + 2).forEach((c, i) => { const o = id === "side" ? seg(e, .3 + .6 * c.l / H.W, .36 + .6 * c.l / H.W) : .5; if(o > 0) sp.push(Object.assign(lnS("dr" + i, PM(c.l), F.P([c.l, c.h / 100]), "#a16207", { sw:1.6, dash:"3 4", z:1, o, soft:true }), { fi:[0, .01] })); });
      const A = F.P([L.a, hA / 100]), B = F.P([L.b, hB / 100]), o = id === "side" ? seg(e, .9, 1) : 1; if(!live && id !== "side" || live){ const I = intFacts([L.a, r6(hA / 100)], [L.b, r6(hB / 100)]), rr = (Math.round(hB) - Math.round(hA)) * (L.b < L.a ? -1 : 1); if(I.run > .02) triS(sp, "T", F, I.L, I.N, { t:id === "tri" ? e : 1, ax:`${vs(Math.round(I.run * 100))} m`, ay:rr ? `${vs(rr)} m` : null, mark:false, pri:8, fs:u * .92 }); sp.push(plS("AB", [A, B], COL.line, { sw:Math.max(3.2, u * .22), z:2 })); }
      sp.push(dotS("A2", A, CA, u * .32, { z:4, o }), dotS("B2", B, CB, u * .32, { z:4, o }), txS("A2t", A[0] - u * .7, A[1] - u * .3, "A", { c:CA, pri:6, o, alts:[{ x:A[0], y:A[1] - u * .6 }, { x:A[0] - u * .8, y:A[1] + u * .8 }] }), txS("B2t", B[0] + u * .2, B[1] - u * .6, "B", { c:CB, pri:6, o, alts:[{ x:B[0] - u * .8, y:B[1] - u * .2 }, { x:B[0] + u * .8, y:B[1] }] }));
      if(live) sp.push(lnS("la", pa, A, CA, { sw:1.8, dash:"4 4", z:1, soft:true }), lnS("lb", pb, B, CB, { sw:1.8, dash:"4 4", z:1, soft:true }), hdlS("sa", pa, CA, clamp(u * .56, 10, 16)), hdlS("sb", pb, CB, clamp(u * .56, 10, 16)));
    }
    const nt = grow < 1 ? seg(grow, .8, 1) : 1; sp.push(dotS("A", pa, CA, u * .36, { z:4, o:nt }), dotS("B", pb, CB, u * .36, { z:4, o:nt }), txS("At", pa[0], pa[1] + u * 1.35, id === "map" || id === "close" ? `A ${q.hA} m` : "A", { c:CA, pri:7, bg:"#ffffffd9", o:nt, alts:[{ x:pa[0], y:pa[1] - u * .7 }] }), txS("Bt", pb[0], pb[1] + u * 1.35, id === "map" && v != null || id === "close" ? `B ${R.hB} m` : "B", { c:CB, pri:7, bg:"#ffffffd9", o:nt, alts:[{ x:pb[0], y:pb[1] - u * .7 }] }));
    return sp;
  }

  /* =====================================================================
     WHAT CAN BE DRAGGED, AND THE CARDS BESIDE IT
     ===================================================================== */
  /* real gradients to compare with: the ramp is AS 1428.1; the street is Guinness World Records' (34.8%); the railway is 52° (tan 52° = 1.28); the ladder is SafeWork NSW's 4 up for 1 out */
  const REFS = {
    ramp:{ m:1 / 14, s:"access ramp, 1 in 14", t:"An access ramp", d:"Up 1 for every 14 across: the steepest allowed for an access ramp longer than 1.9 m (AS 1428.1)." },
    street:{ m:.348, s:"Baldwin Street, 0.35", t:"The steepest street", d:"Baldwin Street in Dunedin, New Zealand. Its gradient is 34.8% at the steepest part, says Guinness World Records." },
    rail:{ m:1.28, s:"Scenic Railway, 1.28", t:"The Scenic Railway", d:"The railway at Katoomba goes down at 52°. That is a gradient of about 1.28: steeper than 1 for every 1." },
    ladder:{ m:4, s:"ladder, 4", t:"A ladder", d:"SafeWork NSW: the foot goes 1 m out for every 4 m of height. A gradient can be more than 1." }
  };
  /* round the dial, stop where run and rise are whole numbers, and halfway between the axes */
  const STOPS = [0, Math.atan2(3, 4), Math.PI / 4, Math.atan2(4, 3), Math.PI / 2].flatMap((a, i) => [0, 1, 2, 3].map(n => a + n * Math.PI / 2)).map(a => r6(a * 180 / Math.PI)).filter((a, i, z) => a < 359.9 && z.indexOf(a) === i).sort((a, b) => a - b);
  function needLive(){
    if(S.live) return S.live; const q = S.q, R = S.R;
    return S.live = twoP(q) || q.kind === "city" ? { A:R.A.slice(), B:R.B.slice(), tri:[R.L[0], r6(R.L[0] + Math.max(1, Math.round(R.run / 2)))], made:[], ref:null, circ:false, app:false }
      : q.kind === "back" ? { A:q.A.slice(), app:false } : q.kind === "two" ? { top:q.b.slice(), found:[], all:false } : q.kind === "flat" ? { th:STOPS[1] } : q.kind === "ramp" ? { run:q.run, rise:q.rise } : q.kind === "roof" ? { x:q.w / 2, h:q.h }
      : q.kind === "map" ? { a:q.x0, b:r6(q.x0 + q.run) } : q.kind === "which" ? { P:q.P.slice(), Q:q.Q.slice() } : {};
  }
  function liveI(){ const L = needLive(), q = S.q; if(q.kind === "back") return intFacts(L.A, [r6(2 * q.M[0] - L.A[0]), r6(2 * q.M[1] - L.A[1])]); return intFacts(L.A, L.B); }

  /* the same two points, another question; and the same thing in a graphing app */
  const nextQ = t => `<div class="tryL">The same two points</div><div class="ovBtns">${[[1, "How steep?"], [2, "Halfway"], [3, "How far?"]].filter(x => x[0] !== t).map(([n, w]) => chip("tab", n, w + " ▸")).join("")}${chip("app", 1, "On a grapher")}</div>`;
  function appCard(I, t){
    const p = a => `(${a[0]},${a[1]})`, n = v => v < 0 ? `(${v})` : v, row = (c, r) => `<div class="cd"><code>${c}</code><span>${r}</span></div>`, G1 = row(`(${I.B[1]}-${n(I.A[1])})/(${I.B[0]}-${n(I.A[0])})`, I.up ? "undefined" : decE(I.m.v)), M1 = row("midpoint(A,B)", PT(I.M)), D1 = row("distance(A,B)", decE(I.d));
    return `<div class="vHead">Check it on a grapher</div><div class="ovBtns"><button type="button" class="ovChip go" data-act="ours" data-v="${t}">Our grapher ▸</button></div><div class="tryL">Or type these into Desmos</div>${row(`A=${p(I.A)}`, "")}${row(`B=${p(I.B)}`, "")}${t === 1 || t === 4 ? G1 + M1 + D1 : t === 2 ? M1 + G1 + D1 : D1 + M1 + G1}<div class="ovBtns"><a class="ovChip" href="https://www.desmos.com/calculator" target="_blank" rel="noopener">Open Desmos ↗</a>${chip("app", 0, "Back")}</div>`;
  }
  /* the same two points in our own grapher, opened beside the tool, with the part this tab is about switched on */
  function toGrapher(I, t){
    const m = Math.max(10, ...[...I.A, ...I.B].map(v => Math.abs(v) * 1.15)), pt = (n, a) => ["e", `${n}(${a[0]}, ${a[1]})`, 0, 0], rows = [pt("A", I.A), pt("B", I.B), ["e", "AB", 1, 0, t === 4 ? { rr:1, md:1, le:1 } : t === 1 ? { rr:1 } : t === 2 ? { md:1 } : { rr:1, le:1 }]];
    if(window.MMTBeside) MMTBeside.open("grapher", rows, { a:m, b:m });
  }
  function spotCard(){ const g = S.votes.spot, b = S.q.kind === "back" ? "B" : "halfway"; return `<div class="vHead">${b === "B" ? "Where is B?" : "Where is halfway?"}</div>${vsay(g ? `Your guess: <b class="cUnk">${PT(g)}</b>` : "Click on the board.", "ask")}`; }
  function anyCard(){
    const L = needLive(), R = S.R, w = r6(Math.abs(L.tri[1] - L.tri[0])), h = r6(R.m.v * w), rows = L.made.slice(-4);
    return tiles([tile("run", decS(w), "cTimes"), tile("rise", decS(h), "cTimes"), tile("gradient", ratT(R.m), "cG")]) + (rows.length ? `<table class="tb"><tr><th>run</th><th>rise</th><th>rise ÷ run</th></tr>${rows.map(([a, b]) => `<tr><td>${decS(a)}</td><td>${decS(b)}</td><td>${ratT(R.m)}</td></tr>`).join("")}</table>` : vsay("Drag either purple point along the line.")) + (L.made.length > 1 ? vsay("The triangle grows and shrinks. The gradient stays the same.", "good") : "");
  }
  function liveOne(){
    const L = needLive(), I = liveI(); if(L.app) return appCard(I, 1); const r = L.ref ? REFS[L.ref] : null;
    const m = I.up ? `${FR(vs(I.rise), 0)} <span class="cUnk">undefined</span>` : `${FR(vs(I.rise), vs(I.run))} = ${I.lev ? "0" : ratH(I.m)}${!I.lev && I.m.d !== 1 && S.set.form !== "dec" ? ` <small>${decE(I.m.v)}</small>` : ""}`, w = I.up ? "Upright: it never goes across." : I.lev ? "Level: up 0 for every 1 across." : `${I.rise > 0 ? "Up" : "Down"} ${ratT(absR(I.m))} for every 1 across.`;
    return `<div class="bigN">${m}</div>${vsay(r ? r.d : w)}<div class="tryL">How steep is…</div><div class="ovBtns">${Object.keys(REFS).map(k => `<button type="button" class="ovChip${L.ref === k ? " on" : ""}" data-act="ref" data-v="${k}">${REFS[k].t}</button>`).join("")}</div>${nextQ(1)}`;
  }
  function matchCard(){
    const L = needLive(), R = S.R, [r, h] = L.top, m = rat(h, r), same = Math.abs(m.v - R.a.v) < 1e-9, all = twinsOf(S.q.a), n = L.found.length;
    return tiles([tile("ramp A", ratH(R.a), "cT"), tile("purple ramp", `${ratH(m)}`, same ? "cG" : "cTimes")]) + vsay(same ? "Just as steep ✓" : `${m.v > R.a.v ? "Steeper" : "Not as steep"}: ${decS(m.v)} is ${m.v > R.a.v ? "more" : "less"} than ${decS(R.a.v)}.`, same ? "good" : "") + `<div class="tryL">Found: ${n} of ${all.length}</div><div class="fnd">${L.found.map(p => `<span>${p[0]} across, ${p[1]} up</span>`).join("") || "<i>none yet</i>"}</div>${n >= 2 || L.all ? vsay("Look at the tops of the ramps. They are all on one straight line.", "ask") : ""}<div class="ovBtns">${chip("all", 1, L.all ? "Hide them" : "Show them all")}</div>`;
  }
  function dialCard(){
    const L = needLive(), a = L.th, x = r6(DIAL * Math.cos(a * Math.PI / 180)), y = r6(DIAL * Math.sin(a * Math.PI / 180)), up = Math.abs(x) < 1e-6, s = x < 0 ? -1 : 1, run = Math.abs(x), rise = y * s, m = up ? NaN : rise / run, t = ((a % 180) + 180) % 180;
    const w = up ? "Upright: the run is 0, so there is no gradient." : Math.abs(m) < 1e-6 ? "Level: a gradient of 0." : t === 45 ? "1 up for every 1 across." : t === 135 ? "1 down for every 1 across." : t > 80 && t < 90 ? "Nearly upright: a very large gradient." : t > 90 && t < 100 ? "Just past upright: a very large negative gradient. So there is no one number the upright one could have." : m > 0 ? "Going up from left to right." : "Going down from left to right.";
    return tiles([tile("run", decS(run), "cStep"), tile("rise", decS(rise), "cStep"), tile("gradient", up ? "–" : decS(m), up ? "cUnk" : "cG")]) + vsay(w, up ? "ask" : "") + `<div class="tryL">Turn to</div><div class="ovBtns">${[[0, "level"], [45, "1 for 1"], [84, "nearly up"], [90, "upright"], [96, "just past"], [135, "−1"]].map(([v, t2]) => chip("dial", v, t2, a === v ? " on" : "")).join("")}</div>`;
  }
  function rampCard(){
    const L = needLive(), n = L.run / L.rise, ok = n >= 14 - 1e-9;
    return tiles([tile("rise", vs(L.rise) + " m", "cStep"), tile("run", vs(L.run, 1) + " m", "cStep"), tile("1 in …", vs(n, 1), ok ? "cG" : "cM")]) + vsay(ok ? "No steeper than 1 in 14 ✓" : `Too steep. For a rise of ${vs(L.rise)} m the run has to be at least ${vs(r6(L.rise * 14), 1)} m.`, ok ? "good" : "bad") + waysT(rat(L.rise, L.run), {}) + `<div class="ovBtns">${chip("rise", -.1, "Lower the door", "", L.rise <= .2)}${chip("rise", .1, "Raise the door", "", L.rise >= .7)}</div>`;
  }
  function roofCard(){
    const L = needLive(), W = S.q.w, a = L.x ? L.h / L.x : NaN, b = L.x < W ? L.h / (W - L.x) : NaN, k = a / b, f = (h, w, s) => w ? `${FR((s < 0 ? MINUS : "") + vs(h), vs(w))}` : "–";
    return tiles([tile("left side", f(L.h, L.x, 1), "cStep"), tile("right side", f(L.h, r6(W - L.x), -1), "cTimes")]) + `<table class="tb"><tr><td>${isFinite(a) ? decS(a) : "undefined"}</td><td>${isFinite(b) ? MINUS + decS(b) : "undefined"}</td></tr></table>` + vsay(!isFinite(k) || k === 0 ? "One side is a wall: straight up." : Math.abs(k - 1) < 1e-9 ? "Just as steep, in opposite directions." : `The ${k > 1 ? "left" : "right"} side is ${vs(k > 1 ? k : 1 / k, 1)} times as steep.`, Math.abs(k - 2) < 1e-9 || Math.abs(k - .5) < 1e-9 ? "good" : "");
  }
  function mapCard(){
    const L = needLive(), H = hillOf(S.q), x0 = Math.min(L.a, L.b), x1 = Math.max(L.a, L.b), h0 = Math.round(H.g(x0)), h1 = Math.round(H.g(x1)), run = Math.round((x1 - x0) * 100), rise = h1 - h0;
    return tiles([tile("run", run + " m", "cStep"), tile("rise", (rise < 0 ? MINUS : "") + Math.abs(rise) + " m", "cStep"), tile("gradient", run ? decS(r6(rise / run)) : "–", "cG")]) + vsay(run && rise ? `${rise > 0 ? "Up" : "Down"} 1 m for every ${vs(run / Math.abs(rise), 1)} m across.` : "The same height at both ends.") + (run && rise ? waysT(rat(rise, run), {}).replace(/<tr><th>Maths.*?<\/tr>/, "") : "") + `<div class="ovBtns">${chip("hill", 0, "Steepest 100 m")}${chip("hill", 1, "A to B again")}</div>`;
  }
  function liveMid(){
    const L = needLive(), I = liveI(); if(L.app) return appCard(I, 2); const c = L.circ, ln = I.lev || I.up;
    return `<div class="lines"><div>${LV("x")}: ${meanH(I.A[0], I.B[0])}</div><div>${LV("y")}: ${meanH(I.A[1], I.B[1])}</div></div><div class="bigN cG">M${PT(I.M)}</div>${c ? vsay(ln ? "M is the centre of the circle and AB is a diameter." : "The circle goes through the corner of the triangle too: M is the same distance from all three.") : ""}<div class="ovBtns">${tog("circ", c, "Circle through A and B")}</div>${nextQ(2)}`;
  }
  function liveBack(){ const I = liveI(), M = I.M, dx = r6(M[0] - I.A[0]), dy = r6(M[1] - I.A[1]); return `<div class="lines"><div><b class="cStart">A</b>${PT(I.A)}</div><div><b class="cG">M</b>${PT(M)}</div><div><b class="cT">B</b>${PT(I.B)}</div></div>${vsay(`From A to M: ${vs(Math.abs(dx))} ${dx < 0 ? "left" : "right"}, ${vs(Math.abs(dy))} ${dy < 0 ? "down" : "up"}. From M to B: the same again.`)}${vsay("When A goes one way, B goes the opposite way.", "ask")}`; }
  function liveDist(){
    const L = needLive(), I = liveI(), q = S.q; if(L.app) return appCard(I, 3); const wh = whole(I.d2);
    if(q.at){ const sum = r6(I.w + I.h), sv = sum - I.d; return tiles([tile("walking", vs(sum), "cStep"), tile("flying", vs(I.d, 1), "cG"), tile("saves", vs(sv, 1), "cTimes")]) + vsay(I.lev || I.up ? "Along one street: flying is no shorter." : `${SQ(vs(I.w))} + ${SQ(vs(I.h))} = ${vs(I.d2)}, so the drone flies ${wh ? "" : "about "}${vs(I.d, 1)} blocks. That is ${Math.round(sv / sum * 100)}% less.`); }
    const n = L.circ ? (() => { let c = 0; for(let x = -Math.floor(I.d); x <= I.d; x++) for(let y = -Math.floor(I.d); y <= I.d; y++) if(Math.abs(x * x + y * y - I.d2) < 1e-6) c++; return c; })() : 0;
    return `<div class="lines"><div>${SQ(LV("d"))} = ${SQ(vs(I.w))} + ${SQ(vs(I.h))} = ${vs(I.d2)}</div></div><div class="bigN cG">${LV("d")} = ${dH(I.d2)}</div>${L.circ ? vsay(`Every point on the circle is this far from A. ${n} of them are where grid lines cross.`) : ""}<div class="ovBtns">${tog("circ", L.circ, "Everywhere this far from A")}</div>${nextQ(3)}`;
  }
  function whichCard(){ const L = needLive(), p = L.P[0] ** 2 + L.P[1] ** 2, r = L.Q[0] ** 2 + L.Q[1] ** 2, s = z => `${SQ(vs(Math.abs(z[0])))} + ${SQ(vs(Math.abs(z[1])))}`; return `<div class="lines"><div><b class="cStart">P</b>: ${s(L.P)} = ${vs(p)}</div><div><b class="cTimes">Q</b>: ${s(L.Q)} = ${vs(r)}</div></div>${vsay(p === r ? (eqP(L.P, L.Q) ? "They are the same point." : "The same distance from O ✓") : `${p < r ? "P" : "Q"} is closer to O.`, p === r && !eqP(L.P, L.Q) ? "good" : "")}`; }
  function liveForm(){
    const L = needLive(), I = liveI(), A = I.A, B = I.B; if(L.app) return appCard(I, 4); const run = r6(B[0] - A[0]), rise = r6(B[1] - A[1]), a = i => C1(neg(A[i])), b = i => C2(vs(B[i])), m = rat(rise, run);
    return `<div class="lines fm"><div>${LV("m")} = ${FR(`${b(1)} ${MINUS} ${a(1)}`, `${b(0)} ${MINUS} ${a(0)}`)} = <span class="cG">${run === 0 ? `<span class="cUnk">undefined</span>` : ratH(m)}</span></div><div>M = <span class="nw">(${FR(`${C1(vs(A[0]))} + ${C2(neg(B[0]))}`, 2)}, ${FR(`${C1(vs(A[1]))} + ${C2(neg(B[1]))}`, 2)})</span><br><span class="eq2">= <span class="cG">${PT(I.M)}</span></span></div><div>${LV("d")} = ${RAD(`${SQ(neg(run))} + ${SQ(neg(rise))}`)} = <span class="cG">${dH(I.d2)}</span></div></div><div class="ovBtns">${chip("swap", 1, "Swap A and B")}${chip("app", 1, "On a grapher")}</div>`;
  }

  /* ---------------- hands on the board ---------------- */
  const spotOn = () => !!(S.q && ST[S.step] && ST[S.step].spot);
  function handDown(p){
    if(spotOn()){ const F = planeAt(S.step); if(p[0] < F.x || p[0] > F.R || p[1] < F.y || p[1] > F.B) return false; S.drag = { k:"spot" }; handMove(p); return true; }
    if(!liveOn()) return false; const h = hitHandle(p); if(!h) return false; S.drag = { k:h.k }; return true;
  }
  function handMove(p){
    const k = S.drag && S.drag.k; if(!k) return;
    if(k === "sa" || k === "sb"){ const L = needLive(), { M } = mapLay(S.step), x = r6(clamp(Math.round(M.ix(p[0]) * 20) / 20, .3, hillOf(S.q).W - .3)); if(k === "sa") L.a = x; else L.b = x; return; }
    const F = planeAt(S.step);
    if(k === "spot"){ const g = snapP(F, p, .5); g[0] = clamp(g[0], Math.ceil(F.x0 * 2) / 2, Math.floor(F.x1 * 2) / 2); g[1] = clamp(g[1], Math.ceil(F.y0 * 2) / 2, Math.floor(F.y1 * 2) / 2); S.votes.spot = g; REST.clear(); hintKey = ""; return; }
    const L = needLive(), q = S.q, lo = S.set.quad === "first" || q.at ? 0 : -99, z = snapP(F, p, 1), at = [clamp(z[0], Math.max(lo, Math.ceil(F.x0 + .4)), Math.floor(F.x1 - .4)), clamp(z[1], Math.max(lo, Math.ceil(F.y0 + .4)), Math.floor(F.y1 - .4))];
    if(k === "hA"){ if(q.kind === "back"){ const b = [2 * q.M[0] - at[0], 2 * q.M[1] - at[1]]; if(!eqP(at, q.M) && b[0] > F.x0 && b[0] < F.x1 && b[1] > F.y0 && b[1] < F.y1) L.A = at; } else if(!eqP(at, L.B)) L.A = at; }
    else if(k === "hB"){ if(q.kind === "flat"){ let a = Math.atan2(F.iy(p[1]) - q.A[1], F.ix(p[0]) - q.A[0]) * 180 / Math.PI; a = (a + 360) % 360; const n = STOPS.concat([360]).reduce((p, x) => Math.abs(x - a) < Math.abs(p - a) ? x : p); L.th = Math.abs(a - n) < 2 ? n % 360 : Math.round(a); } else if(!eqP(at, L.A)) L.B = at; }
    else if(k === "h1" || k === "h2"){ const i = k === "h1" ? 0 : 1, I = S.R, a = rayEnd(F, I.L, I.m.v, -1), b = rayEnd(F, I.L, I.m.v, 1), x = clamp(Math.round(F.ix(p[0]) * 2) / 2, Math.ceil(a[0] * 2) / 2, Math.floor(b[0] * 2) / 2); if(Math.abs(x - L.tri[1 - i]) > .4) L.tri[i] = x; }
    else if(k === "top"){ L.top = [clamp(z[0], 1, MAXR[0]), clamp(z[1], 1, MAXR[1])]; }
    else if(k === "foot") L.run = r6(clamp(Math.round(-F.ix(p[0]) * 10) / 10, .4, 10.2));
    else if(k === "ridge"){ L.x = clamp(Math.round(F.ix(p[0]) * 2) / 2, 0, q.w); L.h = clamp(Math.round((F.iy(p[1]) - WALL) * 2) / 2, .5, 5); }
    else if(k === "hP" || k === "hQ"){ if(!eqP(at, [0, 0])) L[k[1]] = at; }
  }
  function handUp(){
    const L = S.live, k = S.drag && S.drag.k; if(!L) return;
    if(k === "h1" || k === "h2"){ const w = r6(Math.abs(L.tri[1] - L.tri[0])), z = L.made[L.made.length - 1]; if(!z || z[0] !== w) L.made.push([w, r6(S.R.m.v * w)]); }
    if((k === "hA" || k === "hB") && L.w1 && S.q.kind !== "flat") zoomTo();
    if(k === "top"){ const [r, h] = L.top, a = S.q.a; if(h * a[0] === r * a[1] && !eqP(L.top, a) && !L.found.some(p => eqP(p, L.top))) L.found.push(L.top.slice()); }
  }
  function handOver(p){ return spotOn() ? "cross" : liveOn() && hitHandle(p) ? "grab" : ""; }
  function onAct(act, v){
    if(act === "tab"){ setMode(+v); return; } if(!liveOn()) return; const L = needLive(), q = S.q;
    if(act === "ref") L.ref = L.ref === v ? null : v; else if(act === "app") L.app = v === "1"; else if(act === "ours"){ toGrapher(liveI(), +v); return; } else if(act === "circ"){ L.circ = !L.circ; zoomTo(); } else if(act === "all") L.all = !L.all;
    else if(act === "dial"){ goLive({ th:+v }, 600); return; } else if(act === "rise") L.rise = r6(clamp(L.rise + +v, .2, .7)); else if(act === "swap"){ const a = L.A; L.A = L.B; L.B = a; }
    else if(act === "hill"){ const H = hillOf(q); let a = q.x0, b = r6(q.x0 + q.run); if(v === "0"){ let best = -1; for(let x = .3; x + 1 <= H.W - .3; x += .05){ const m = Math.abs(H.g(x + 1) - H.g(x)); if(m > best + 1e-9){ best = m; a = r6(Math.round(x * 20) / 20); } } b = r6(a + 1); } goLive({ a, b }, 800); return; }
    draw();
  }
  function dynText(){ return null; }
  function runStep(){ return false; }
  function liveKey(e){ if(!liveOn()) return false; const d = e.key === "ArrowUp" ? 1 : e.key === "ArrowDown" ? -1 : 0; if(!d || S.q.kind !== "flat") return false; const L = needLive(); L.th = (Math.round(L.th) + d * 3 + 360) % 360; draw(); return true; }

  /* ---------------- the scene of a step, and the question card ---------------- */
  function sceneRaw(k){
    const q = S.q; G.hits = [];
    return q.kind === "two" ? sceneTwo(k) : q.kind === "flat" ? sceneFlat(k) : q.kind === "sort" ? sceneSort(k) : q.kind === "ramp" ? sceneRamp(k) : q.kind === "roof" ? sceneRoof(k) : q.kind === "map" ? sceneMap(k) : q.kind === "which" ? sceneWhich(k) : q.kind === "back" ? sceneBack(k) : sceneInt(k);
  }
  function cardParts(){
    const q = S.q, R = S.R, AB = twoP(q) || q.kind === "city" ? `${PN("A", R.A)} to ${PN("B", R.B)}` : "", nw = s => `<span class="nw">${s}</span>`, two = AB && `${nw(PN("A", R.A))} and ${nw(PN("B", R.B))}`, s = q.same ? "The same two points" : null, wide = innerWidth > 700, fig = (H, u) => cardFig(560, H, u || 15);
    if(q.kind === "one") return { t:"How steep?", s:s || "One interval", slot:`How steep is the interval from ${nw(PN("A", R.A))} to ${nw(PN("B", R.B))}?`, fig:fig(290), note:"How far up or down does it go for every 1 across?" };
    if(q.kind === "two") return { t:"Which is steeper?", s:"Two ramps", slot:`Ramp A goes ${vs(q.a[0])} m across and ${vs(q.a[1])} m up. Ramp B goes ${vs(q.b[0])} m across and ${vs(q.b[1])} m up.`, fig:fig(230), note:"Which one is steeper? How could you be sure?" };
    if(q.kind === "flat") return { t:"Level and upright", s:"Two special intervals", slot:"What is the gradient of a level interval? What about an upright one?", fig:fig(270), note:"Watch what happens to rise ÷ run on the way there." };
    if(q.kind === "sort") return { t:"What kind of gradient?", s:"Five intervals", slot:"Positive, negative, zero or undefined?", fig:fig(300, 14), note:"Read each one from left to right." };
    if(q.kind === "ramp") return { t:"An access ramp", s:"In real life", slot:`A doorway is ${vs(q.rise)} m above the path. A ramp with a run of ${vs(q.run)} m goes up to it.`, fig:fig(230, 14), note:"Is the ramp too steep?" };
    if(q.kind === "roof") return { t:"A roof", s:"In real life", slot:`The walls of a house are ${vs(q.w)} m apart. The ridge of the roof is ${vs(q.h)} m higher than the walls.`, fig:fig(250, 14), note:"What is the gradient of each side of the roof?" };
    if(q.kind === "map") return { t:"A hill on a map", s:"In real life", slot:"How steep is the hill from A to B?", fig:fig(250, 14), note:"The map shows the hill from above. The lines show its height." };
    if(q.kind === "back") return { t:"The other end", s:"Work backwards", slot:`${nw(PN("M", q.M))} is the midpoint of AB. One end is ${nw(PN("A", q.A))}. Where is B?`, fig:fig(290), note:"What does halfway tell you about the two halves?" };
    if(q.tab === 2) return { t:"Halfway", s:s || (q.kind === "level" ? "One interval" : "One interval"), slot:`Which point is halfway between ${two}?`, fig:fig(290), note:"Could you find it without measuring?" };
    if(q.kind === "city") return { t:"Streets and drones", s:"Seen from above", slot:`${cap(q.at[1])} is ${vs(R.w)} blocks east and ${vs(R.h)} blocks ${q.B[1] > q.A[1] ? "north" : "south"} of ${q.at[0]}.`, fig:fig(280, 14), note:"How far is it to walk? How far for a drone that flies straight there?" };
    if(q.kind === "which") return { t:"Which is closer?", s:"To the origin", slot:`Which is closer to the origin: ${nw(PN("P", q.P))} or ${nw(PN("Q", q.Q))}?`, fig:fig(290), note:"In a straight line, not along the grid." };
    if(q.tab === 3) return { t:"How far?", s:s || "One interval", slot:`How far is it from ${nw(PN("A", R.A))} to ${nw(PN("B", R.B))}, in a straight line?`, fig:fig(290), note:"Longer than going across? Longer than going up? Longer than both together?" };
    const w = { all:`For ${two}, find the gradient, the midpoint and the distance.`, m:`Find the gradient of the interval joining ${two}.`, M:`Find the midpoint of the interval joining ${two}.`, d:`Find the distance between ${two}.` }[q.kind];
    return { t:"With formulas", s:s || { all:"One triangle, three questions", m:"Gradient", M:"Midpoint", d:"Distance" }[q.kind], slot:w, fig:fig(280), note:"The same triangle, with letters for the numbers." };
  }
  return {
      reset(){ lastSvg = ""; REST.clear(); HOLD.clear(); },
      get $(){ return $; },
      get C1(){ return C1; },
      get C2(){ return C2; },
      get CA(){ return CA; },
      get CB(){ return CB; },
      get CC(){ return CC; },
      get CITY(){ return CITY; },
      get CM(){ return CM; },
      get CODE(){ return CODE; },
      get COL(){ return COL; },
      get DEFQ(){ return DEFQ; },
      get DIAL(){ return DIAL; },
      get DIR8(){ return DIR8; },
      get FONTS(){ return FONTS; },
      get FORM(){ return FORM; },
      get FR(){ return FR; },
      get G(){ return G; },
      get GAP(){ return GAP; },
      get GDEN(){ return GDEN; },
      get GR(){ return GR; },
      get HIDE(){ return HIDE; },
      get HILL(){ return HILL; },
      get HOLD(){ return HOLD; },
      get IDX(){ return IDX; },
      get LAND(){ return LAND; },
      get LIVE(){ return LIVE; },
      get LV(){ return LV; },
      get MAPH(){ return MAPH; },
      get MAXR(){ return MAXR; },
      get MC(){ return MC; },
      get MINUS(){ return MINUS; },
      get NB(){ return NB; },
      get NUM(){ return NUM; },
      get O(){ return O; },
      get ON_TAB(){ return ON_TAB; },
      get OVS(){ return OVS; },
      get PN(){ return PN; },
      get PT(){ return PT; },
      get PU(){ return PU; },
      get RAD(){ return RAD; },
      get REFS(){ return REFS; },
      get REST(){ return REST; },
      get S(){ return S; },
      get SENT(){ return SENT; },
      get SET0(){ return SET0; },
      get SQ(){ return SQ; },
      get ST(){ return ST; },
      get START(){ return START; },
      get STEPL(){ return STEPL; },
      get STOPS(){ return STOPS; },
      get STORE(){ return STORE; },
      get SUB(){ return SUB; },
      get TABS(){ return TABS; },
      get TAG(){ return TAG; },
      get TCOL(){ return TCOL; },
      get TRIP(){ return TRIP; },
      get TW(){ return TW; },
      get TWO(){ return TWO; },
      get TWOP(){ return TWOP; },
      get TYPE(){ return TYPE; },
      get VF(){ return VF; },
      get WALL(){ return WALL; },
      get WHICH(){ return WHICH; },
      get WL(){ return WL; },
      get X1(){ return X1; },
      get X2(){ return X2; },
      get Y1(){ return Y1; },
      get Y2(){ return Y2; },
      get absR(){ return absR; },
      get alongF(){ return alongF; },
      get anyCard(){ return anyCard; },
      get appCard(){ return appCard; },
      get asDec(){ return asDec; },
      get atRest(){ return atRest; },
      get atS(){ return atS; },
      get axAt(){ return axAt; },
      get axesS(){ return axesS; },
      get blend(){ return blend; },
      get boxAt(){ return boxAt; },
      get boxOf(){ return boxOf; },
      get buildSteps(){ return buildSteps; },
      get cA2(){ return cA2; },
      get cB2(){ return cB2; },
      get cand(){ return cand; },
      get cap(){ return cap; },
      get cardFig(){ return cardFig; },
      get cardGraph(){ return cardGraph; },
      get cardParts(){ return cardParts; },
      get cardWrap(){ return cardWrap; },
      get carry(){ return carry; },
      get chairSvg(){ return chairSvg; },
      get chip(){ return chip; },
      get chipS(){ return chipS; },
      get chips(){ return chips; },
      get chipsOf(){ return chipsOf; },
      get clamp(){ return clamp; },
      get coW(){ return coW; },
      get cornerOf(){ return cornerOf; },
      get curId(){ return curId; },
      get cutS(){ return cutS; },
      get dH(){ return dH; },
      get dSeg(){ return dSeg; },
      get dT(){ return dT; },
      get dashA(){ return dashA; },
      get decE(){ return decE; },
      get decS(){ return decS; },
      get declutter(){ return declutter; },
      get derive(){ return derive; },
      get dialCard(){ return dialCard; },
      get dist(){ return dist; },
      get dotS(){ return dotS; },
      get draw(){ return draw; },
      get dynText(){ return dynText; },
      get ease(){ return ease; },
      get easeOf(){ return easeOf; },
      get endsS(){ return endsS; },
      get eqP(){ return eqP; },
      get esc(){ return esc; },
      get exact(){ return exact; },
      get f1(){ return f1; },
      get flatAt(){ return flatAt; },
      get flatEnd(){ return flatEnd; },
      get flatT(){ return flatT; },
      get frame(){ return frame; },
      get gcd(){ return gcd; },
      get groundS(){ return groundS; },
      get guessS(){ return guessS; },
      get handDown(){ return handDown; },
      get handMove(){ return handMove; },
      get handOver(){ return handOver; },
      get handUp(){ return handUp; },
      get hdlS(){ return hdlS; },
      get hex3(){ return hex3; },
      get hillOf(){ return hillOf; },
      get hitB(){ return hitB; },
      get idAt(){ return idAt; },
      get inPlane(){ return inPlane; },
      get inp(){ return inp; },
      get intFacts(){ return intFacts; },
      get intS(){ return intS; },
      get isHex(){ return isHex; },
      get isInt(){ return isInt; },
      get isS(){ return isS; },
      get lastStep(){ return lastStep; },
      get lastSvg(){ return lastSvg; },
      get layoutBoard(){ return layoutBoard; },
      get lerp(){ return lerp; },
      get lerp2(){ return lerp2; },
      get linS(){ return linS; },
      get listAnd(){ return listAnd; },
      get liveBack(){ return liveBack; },
      get liveDist(){ return liveDist; },
      get liveForm(){ return liveForm; },
      get liveI(){ return liveI; },
      get liveKey(){ return liveKey; },
      get liveMid(){ return liveMid; },
      get liveOn(){ return liveOn; },
      get liveOne(){ return liveOne; },
      get lnS(){ return lnS; },
      get makeFlat(){ return makeFlat; },
      get makeInt(){ return makeInt; },
      get makeLevel(){ return makeLevel; },
      get makeMap(){ return makeMap; },
      get makeQ(){ return makeQ; },
      get makeRamp(){ return makeRamp; },
      get makeRoof(){ return makeRoof; },
      get makeSort(){ return makeSort; },
      get makeTwo(){ return makeTwo; },
      get makeWhich(){ return makeWhich; },
      get mapCard(){ return mapCard; },
      get mapLay(){ return mapLay; },
      get matchCard(){ return matchCard; },
      get meanH(){ return meanH; },
      get meetS(){ return meetS; },
      get midOff(){ return midOff; },
      get miniGraph(){ return miniGraph; },
      get mixC(){ return mixC; },
      get mixF(){ return mixF; },
      get mixV(){ return mixV; },
      get mixW(){ return mixW; },
      get money(){ return money; },
      get mono(){ return mono; },
      get moreEnd(){ return moreEnd; },
      get moved(){ return moved; },
      get nameChips(){ return nameChips; },
      get needLive(){ return needLive; },
      get neg(){ return neg; },
      get nextQ(){ return nextQ; },
      get numV(){ return numV; },
      get offs(){ return offs; },
      get okM(){ return okM; },
      get okQ(){ return okQ; },
      get onAct(){ return onAct; },
      get onLine(){ return onLine; },
      get oneText(){ return oneText; },
      get outcomeOf(){ return outcomeOf; },
      get ovFor(){ return ovFor; },
      get partLine(){ return partLine; },
      get pgS(){ return pgS; },
      get pick(){ return pick; },
      get pillS(){ return pillS; },
      get plS(){ return plS; },
      get place(){ return place; },
      get plain(){ return plain; },
      get planeAt(){ return planeAt; },
      get planeF(){ return planeF; },
      get planeMix(){ return planeMix; },
      get planeNow(){ return planeNow; },
      get planeS(){ return planeS; },
      get plotF(){ return plotF; },
      get plotS(){ return plotS; },
      get plotStep(){ return plotStep; },
      get ptS(){ return ptS; },
      get qSig(){ return qSig; },
      get r6(){ return r6; },
      get rampCard(){ return rampCard; },
      get rampS(){ return rampS; },
      get rat(){ return rat; },
      get ratH(){ return ratH; },
      get ratT(){ return ratT; },
      get rawS(){ return rawS; },
      get rayEnd(){ return rayEnd; },
      get recTable(){ return recTable; },
      get reduceMotion(){ return reduceMotion; },
      get renderBoard(){ return renderBoard; },
      get renderOverlay(){ return renderOverlay; },
      get renderSprite(){ return renderSprite; },
      get resFor(){ return resFor; },
      get rightA(){ return rightA; },
      get ringS(){ return ringS; },
      get rnd(){ return rnd; },
      get roamW(){ return roamW; },
      get roofCard(){ return roofCard; },
      get roomFor(){ return roomFor; },
      get roundP(){ return roundP; },
      get runStep(){ return runStep; },
      get save(){ return save; },
      get sayIt(){ return sayIt; },
      get sceneAt(){ return sceneAt; },
      get sceneBack(){ return sceneBack; },
      get sceneFlat(){ return sceneFlat; },
      get sceneInt(){ return sceneInt; },
      get sceneMap(){ return sceneMap; },
      get sceneRamp(){ return sceneRamp; },
      get sceneRaw(){ return sceneRaw; },
      get sceneRoof(){ return sceneRoof; },
      get sceneSort(){ return sceneSort; },
      get sceneTwo(){ return sceneTwo; },
      get sceneWhich(){ return sceneWhich; },
      get seg(){ return seg; },
      get setChips(){ return setChips; },
      get setTab(){ return setTab; },
      get shortOf(){ return shortOf; },
      get shuffle(){ return shuffle; },
      get sideW(){ return sideW; },
      get signed(){ return signed; },
      get snapP(){ return snapP; },
      get spanW(){ return spanW; },
      get spotCard(){ return spotCard; },
      get spotOn(){ return spotOn; },
      get squaresOf(){ return squaresOf; },
      get stepFor(){ return stepFor; },
      get stepMax(){ return stepMax; },
      get stepS(){ return stepS; },
      get stepsBack(){ return stepsBack; },
      get stepsDist(){ return stepsDist; },
      get stepsFlat(){ return stepsFlat; },
      get stepsFor(){ return stepsFor; },
      get stepsForm(){ return stepsForm; },
      get stepsMap(){ return stepsMap; },
      get stepsMid(){ return stepsMid; },
      get stepsOne(){ return stepsOne; },
      get stepsRamp(){ return stepsRamp; },
      get stepsRoof(){ return stepsRoof; },
      get stepsSort(){ return stepsSort; },
      get stepsTwo(){ return stepsTwo; },
      get stepsWhich(){ return stepsWhich; },
      get stopLive(){ return stopLive; },
      get streetsS(){ return streetsS; },
      get tabX(){ return tabX; },
      get ticks(){ return ticks; },
      get tile(){ return tile; },
      get tiles(){ return tiles; },
      get tipOf(){ return tipOf; },
      get toGrapher(){ return toGrapher; },
      get tog(){ return tog; },
      get topHs(){ return topHs; },
      get topRes(){ return topRes; },
      get topSig(){ return topSig; },
      get triS(){ return triS; },
      get tsp(){ return tsp; },
      get turnEnd(){ return turnEnd; },
      get twinsOf(){ return twinsOf; },
      get twoP(){ return twoP; },
      get txS(){ return txS; },
      get txW(){ return txW; },
      get uni(){ return uni; },
      get unit2(){ return unit2; },
      get vs(){ return vs; },
      get vsay(){ return vsay; },
      get wake(){ return wake; },
      get wayOf(){ return wayOf; },
      get waysT(){ return waysT; },
      get whichCard(){ return whichCard; },
      get whole(){ return whole; },
      get winFlat(){ return winFlat; },
      get winFor(){ return winFor; },
      get winInt(){ return winInt; },
      get winOf(){ return winOf; },
      get winRamp(){ return winRamp; },
      get winRoof(){ return winRoof; },
      get winSort(){ return winSort; },
      get winTwo(){ return winTwo; },
      get winWhich(){ return winWhich; },
      get ynumS(){ return ynumS; },
      get zigOf(){ return zigOf; },
      get zoomNow(){ return zoomNow; },
      get zoomTo(){ return zoomTo; }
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
   FORMULAS ON THE PLANE (C1 to C5) — one triangle, three questions, and
   the three formulas that say the same things. The numbers are there to
   put in; most of the thinking is order, signs, and what each formula is
   for.
   ===================================================================== */
const OTI = (kind, A, B, o) => OTQ({ tab:4, kind, A, B }, Object.assign({ start:"plot", view:"Two points", calc:false }, o));
const TPQ = { plot:["Two points", "The numbers in the brackets are how far across, then how far up."] };
/* the slips of a gradient */
const gSlips = (A, B) => { const g = gradQ(A, B), dx = B[0] - A[0], dy = B[1] - A[1], sx = A[0] + B[0], sy = A[1] + B[1], z = []; z.push([-g.v, "Take the two points in the same order, on the top and on the bottom."], [dx / dy, `That is run ÷ rise. The change in ${Y_} goes on top.`]); if(sx) z.push([sy / sx, "Those numbers were added. How far from one point to the other? Take away."]); if(sx) z.push([dy / sx, `Taking away a negative number is the same as adding: ${NW(`${minusH(B[0], A[0])} = ${vs(dx)}`)}.`]); z.push([sy / dx, `Taking away a negative number is the same as adding: ${NW(`${minusH(B[1], A[1])} = ${vs(dy)}`)}.`]); return slipL(g.v, z); };

/* ---------- which formula? ---------- */
const WHICHF = [
  ["m", 0, "How steep is the path from A to B?"], ["M", 0, "Where is halfway between A and B?"], ["d", 0, "How far is it from A to B in a straight line?"], ["d", 0, "How long is the fence from A to B?"], ["M", 0, "Two friends meet in the middle. Where?"], ["m", 0, "How much does the ramp go up for every metre across?"],
  ["m", 1, "Does the line go up or down from left to right, and how fast?"], ["d", 1, "Is the point within 5 units of A?"], ["M", 1, "Which point cuts the interval into two equal parts?"], ["d", 1, "Which of two shops is closer to home?"],
  ["m", 2, "Are two sides of a shape parallel?"], ["d", 2, "Are two sides of a shape the same length?"], ["M", 2, "Do two diagonals cut each other in half?"], ["d", 2, "What is the radius of a circle, from its centre and a point on it?"], ["M", 2, "Where is the centre of a circle, from the two ends of a diameter?"], ["m", 2, "Do two sides meet at a right angle?"],
  ["m", 3, "Are three points in line?"], ["d", 3, "Is a triangle isosceles?"], ["M", 3, "Where does the perpendicular bisector of an interval cross it?"], ["d", 3, "What is the perimeter of a triangle?"], ["m", 3, "What is the equation of the line through two points?"], ["M", 3, "The ends of a diameter are given. What point is every point of the circle the same distance from?"]
];
function fpWhich(level){
  const l = LVN[level], P = WHICHF.filter(z => l < 2 ? z[1] <= l : z[1] >= l - 1 && z[1] <= l), R = ["m", "M", "d"].map(k => pick(P.filter(z => z[0] === k))).concat(l ? [pick(P.filter(z => 1))] : []), rows = [...new Set(R)].map(z => [z[2], z[0]]);
  return SORTQ({ cat:"fp-which", key:"which", q:"You know the coordinates of the points. Which formula answers each question?", nudge:"Gradient: how steep. Midpoint: where halfway is. Distance: how far.", why:() => "Gradient says how steep, so it also settles parallel, perpendicular and in line. Midpoint says where halfway is. Distance says how far, so it settles equal sides." }, rows, [["m", "Gradient"], ["M", "Midpoint"], ["d", "Distance"]]);
}

/* ---------- put the numbers in ---------- */
function fpSubG(level){
  const [A, B] = pair2(level, (A, B, dx, dy) => Math.abs(dx) !== Math.abs(dy) && gradQ(A, B).d <= 4), V = [B[1], A[1], B[0], A[0]], fs = (P, Q) => [F(Q[1], cB4("The first number on top")), F(P[1], cB4("The second number on top")), F(Q[0], cB4("The first number underneath")), F(P[0], cB4("The second number underneath"))];
  return withS(NUMQ(OTI("m", A, B, { cat:"fp-sub", key:"subg", stop:level === "sweet" ? "name" : "plot", only:["plot", "name"], only2:["plot", "name", "sides", "grad"], stepT:TPQ, q:`${ABw(A, B)}. Put the numbers into the gradient formula. Don’t work it out.`, why:() => `The change in ${Y_} goes on top and the change in ${X_} goes underneath, both from A to B: ${workG(A, B)}. Starting from B is fine as well, as long as it is B on both.` }), fs(A, B), `${M_} = ${FR("@0@ − @1@", "@2@ − @3@")}`),
    { alts:[fs(B, A)], say:v => { const e = (a, b) => a.every((x, i) => x === b[i]); if(e(v, [B[1], A[1], A[0], B[0]]) || e(v, [A[1], B[1], B[0], A[0]])) return "The top goes from one point to the other, but the bottom goes back again. Use the same order on both."; if(e(v, [B[0], A[0], B[1], A[1]]) || e(v, [A[0], B[0], A[1], B[1]])) return `That is run over rise. The ${Y_}’s go on top.`; if(v[0] === A[0] && v[1] === A[1] || v[0] === B[0] && v[1] === B[1]) return `The top has both numbers of one point. It needs the two ${Y_}’s.`; return signSay(v, V) || signSay(v, [A[1], B[1], A[0], B[0]]); } });
}
function fpSubM(level){
  const [A, B] = pair2(level, (A, B, dx, dy) => level === "sweet" ? dx % 2 === 0 && dy % 2 === 0 : true), n = ["The first x", "The second x", "The first y", "The second y"], fs = (P, Q, R, T) => [F(P[0], cB4(n[0])), F(Q[0], cB4(n[1])), F(R[1], cB4(n[2])), F(T[1], cB4(n[3]))];
  return withS(NUMQ(OTI("M", A, B, { cat:"fp-sub", key:"subm", stop:"name", only:["plot", "name"], only2:["plot", "name", "mid"], stepT:TPQ, q:`${ABw(A, B)}. Put the numbers into the midpoint formula. Don’t work it out.`, why:() => `Add the two ${X_}’s and halve, then add the two ${Y_}’s and halve: ${workMd(A, B)}. It is the mean of the two ends.` }), fs(A, B, A, B), `M = (${FR("@0@ + @1@", "2")}, ${FR("@2@ + @3@", "2")})`),
    { alts:[fs(B, A, B, A), fs(A, B, B, A), fs(B, A, A, B)], say:v => v[0] === A[0] && v[1] === A[1] || v[0] === B[0] && v[1] === B[1] ? `The first bracket is the two ${X_}’s: one from A and one from B.` : v[0] === A[1] && v[1] === B[1] ? `The ${X_}’s go first and the ${Y_}’s go second, as in any point.` : signSay(v, [A[0], B[0], A[1], B[1]]) || signSay(v, [B[0], A[0], B[1], A[1]]) });
}
function fpSubD(level){
  const [A, B] = pair2(level, (A, B, dx, dy) => level === "sweet" ? isTrip(dx, dy) : Math.abs(dx) !== Math.abs(dy)), n = ["The first number in the first bracket", "The second number in the first bracket", "The first number in the second bracket", "The second number in the second bracket"], fs = v => v.map((x, i) => F(x, cB4(n[i]))), x1 = [B[0], A[0]], y1 = [B[1], A[1]], r = z => [z[1], z[0]], all = [[x1, y1], [r(x1), y1], [x1, r(y1)], [r(x1), r(y1)]].flatMap(([p, q]) => [p.concat(q), q.concat(p)]);
  return withS(NUMQ(OTI("d", A, B, { cat:"fp-sub", key:"subd", stop:"name", only:["plot", "name"], only2:["plot", "name", "sides", "dist"], stepT:TPQ, q:`${ABw(A, B)}. Put the numbers into the distance formula. Don’t work it out.`, why:() => `One bracket is the change in ${X_} and the other is the change in ${Y_}: ${NW(`(${minusH(B[0], A[0])})<sup>2</sup> + (${minusH(B[1], A[1])})<sup>2</sup>`)}. They are the two sides of the triangle, squared and added.` }), fs(all[0]), `${LV("d")} = ${RAD(`(@0@ − @1@)<sup>2</sup> + (@2@ − @3@)<sup>2</sup>`)}`),
    { alts:all.slice(1).map(fs), say:v => [A, B].some(P => v[0] === P[0] && v[1] === P[1] || v[0] === P[1] && v[1] === P[0]) ? `Each bracket is a side of the triangle: ${X_} take away ${X_}, and ${Y_} take away ${Y_}.` : signSay(v, all[0]) || signSay(v, all[3]) });
}

/* ---------- work them out ---------- */
function fpGrad(level){
  const [A, B] = pair2(level, (A, B, dx, dy) => { const g = gradQ(A, B); return Math.abs(dx) !== Math.abs(dy) && Math.abs(g.v) <= 4 && (level === "sweet" ? g.d === 1 && g.n > 0 : level === "mild" ? g.d <= 2 && g.n < 0 : g.d > 1 && Math.abs(g.n) > 1 && g.d <= 5); }), g = gradQ(A, B);
  return NUMQ(OTI("m", A, B, { cat:"fp-grad", key:"grad", stop:"sides", only:["plot", "name", "sides"], only2:["plot", "name", "sides", "grad"], stepT:TPQ, q:`${ABw(A, B)}. What is the gradient of AB?`, why:() => `Rise ÷ run: ${workG(A, B)}.` }), [F(g.v, { frac:g.d > 1, simp:g.d > 1, neg:true, slips:gSlips(A, B) })], `${M_} = @0@`);
}
function fpMid(level){
  const [A, B] = pair2(level, (A, B, dx, dy) => level === "sweet" || level === "mild" ? dx % 2 === 0 && dy % 2 === 0 : dx % 2 !== 0), Mi = midQ(A, B), sl = (a, b, L) => slipL((a + b) / 2, [[(b - a) / 2, `That is half the difference: how far to go from one end, not where you end up. Add, then halve.`], [(a - b) / 2, "That is half the difference. Add the two numbers, then halve."], [a + b, "That is the total. Now halve it."], [a < 0 || b < 0 ? (Math.abs(a) + Math.abs(b)) / 2 : null, "One of those numbers is negative. Count from it, through zero."]]);
  return NUMQ(OTI("M", A, B, { cat:"fp-mid", key:"mid", stop:"name", only:["plot", "name"], only2:["plot", "name", "mid"], stepT:TPQ, q:`${ABw(A, B)}. What is the midpoint of AB?`, why:() => `Add the two ends and halve, for ${X_} and then for ${Y_}: ${workMd(A, B)}.` }), [F(Mi[0], { w:"co", neg:true, al:"x", slips:sl(A[0], B[0]) }), F(Mi[1], { w:"co", neg:true, al:"y", slips:sl(A[1], B[1]) })], `(@0@, @1@)`);
}
const dSlips = (A, B) => { const a = Math.abs(B[0] - A[0]), b = Math.abs(B[1] - A[1]); return slipL(Math.hypot(a, b), [[a + b, `That is across and then up. In a straight line it is shorter: square both sides of the triangle and add.`], [Math.sqrt(Math.abs(a * a - b * b)), "Those squares were taken away. The long side is across from the right angle, so add them."], [Math.sqrt(a + b), "Square each side before you add."], [Math.hypot(A[0] + B[0], A[1] + B[1]), "The coordinates were added. The sides of the triangle are the differences."]]); };
function fpDist(level){
  const e = level === "sweet" || level === "mild", [A, B] = pair2(level, (A, B, dx, dy) => { const n = dx * dx + dy * dy; return e ? isTrip(dx, dy) : !isTrip(dx, dy) && Math.abs(dx) !== Math.abs(dy) && (level !== "spicy" || simpS(n)[0] > 1); }), n = d2Q(A, B);
  return NUMQ(OTI("d", A, B, { cat:"fp-dist", key:"dist", stop:"sides", only:["plot", "name", "sides"], only2:["plot", "name", "sides", "dist"], stepT:TPQ, q:`${ABw(A, B)}. How long is AB${e ? "" : ", exactly"}?`, why:() => `The sides of the triangle are ${vs(Math.abs(B[0] - A[0]))} and ${vs(Math.abs(B[1] - A[1]))}: ${workD(A, B)}${sqWhole(n) ? "" : simpS(n)[0] > 1 ? `, which is also ${root2H(n)}. That is about ${vs(rd(Math.sqrt(n), 1))}` : `, about ${vs(rd(Math.sqrt(n), 1))}`}.` }), [RT(n, { slips:dSlips(A, B) })], `${LV("d")} = @0@`);
}

/* ---------- where the formulas come from ---------- */
/* the triangle with letters: no numbers at all */
function picLet(o){
  o = o || {}; const p = [56, 168], q = [300, 48], t = (x, y, h, c, a) => `<text class="halo" x="${x}" y="${y}" font-size="16" text-anchor="${a || "middle"}" fill="${c || FCOL.ink}">${h}</text>`, su = (l, i) => `<tspan font-style="italic">${l}</tspan><tspan font-size="11" dy="4">${i}</tspan><tspan dy="-4" font-size="16">\u200a</tspan>`;
  return `<svg class="pcPic plnS" viewBox="0 0 372 216" role="img" aria-label="An interval from A to B, with the level and upright sides of its triangle"><path d="M${p}H${q[0]}V${q[1]}" fill="none" stroke="#94a3b8" stroke-width="2.4" stroke-dasharray="6 5"/><path d="M${p}L${q}" stroke="${FCOL.f}" stroke-width="3.6"/><path d="M${q[0] - 13} ${p[1]}v-13h13" fill="none" stroke="#94a3b8" stroke-width="1.8"/>${endQ(...p, "c", FCOL.in, 5.5)}${endQ(...q, "c", FCOL.out, 5.5)}${t(p[0] - 4, p[1] + 25, `A(${su("x", 1)}, ${su("y", 1)})`, FCOL.in)}${t(q[0] + 4, q[1] - 14, `B(${su("x", 2)}, ${su("y", 2)})`, FCOL.out)}${t(182, 188, "run", "#475569").replace("text ", 'text data-u="1" ')}${t(q[0] + 12, 114, "rise", "#475569", "start")}${o.d ? t(164, 92, `<tspan font-style="italic">d</tspan>`, FCOL.f, "end") : ""}</svg>`;
}
function fpWhy(level){
  const dX = NW(`${XS(2)} − ${XS(1)}`), dY = NW(`${YS(2)} − ${YS(1)}`), sX = NW(`${XS(1)} + ${XS(2)}`);
  if(level === "sweet") return FORMQ({ cat:"fp-why", key:"whyg", pic:picLet(), q:"Where does the gradient formula come from? Choose what each part is.", why:() => `From A to B, the run is ${dX} and the rise is ${dY}. Gradient is rise ÷ run, so ${FG}.` }, [rowPick("How far across is it from A to B?", [[dX], [sX, "Adding doesn’t give how far it is from one number to the other."], [NW(XS(2)), `${XS(2)} is how far B is from zero, not from A.`]]), rowPick("How far up?", [[dY], [NW(`${YS(1)} + ${YS(2)}`), "Adding doesn’t give how far it is from one number to the other."], [NW(YS(2)), `${YS(2)} is how high B is above zero, not above A.`]]), rowPick("So the gradient is", [[EQ0(FR(`${YS(2)} − ${YS(1)}`, `${XS(2)} − ${XS(1)}`))], [EQ0(FR(`${XS(2)} − ${XS(1)}`, `${YS(2)} − ${YS(1)}`)), "That is run ÷ rise."], [EQ0(FR(`${XS(1)} + ${XS(2)}`, "2")), "That one gives halfway across."]])]);
  if(level === "mild") return FORMQ({ cat:"fp-why", key:"whym", pic:picLet(), q:`Where does the midpoint formula come from? Take the ${X_}-coordinates first.`, why:() => `Halfway between two numbers is their mean: ${NW(`${EQ0(FR(`${XS(1)} + ${XS(2)}`, "2"))}`)}. Starting at ${XS(1)} and going half of the way to ${XS(2)} gives the same number.` }, [rowPick("From A, how far across do you go to be halfway?", [[EQ0(FR(`${XS(2)} − ${XS(1)}`, "2"))], [EQ0(`${XS(2)} − ${XS(1)}`), "That takes you all the way to B."], [EQ0(FR(XS(2), "2")), "That is halfway from zero to B, not from A to B."]]), rowPick(`You started at ${XS(1)}. So where are you now?`, [[EQ0(`${XS(1)} + ${FR(`${XS(2)} − ${XS(1)}`, "2")}`)], [EQ0(FR(`${XS(2)} − ${XS(1)}`, "2")), "That is how far you went. Where did you start?"], [EQ0(`${XS(2)} + ${FR(`${XS(2)} − ${XS(1)}`, "2")}`), "That starts from B and keeps going."]]), rowPick("That is the same as", [[EQ0(FR(`${XS(1)} + ${XS(2)}`, "2"))], [EQ0(FR(`${XS(2)} − ${XS(1)}`, "2")), `Put numbers in: from 4 to 10, halfway is 7, not 3.`], [EQ0(`${XS(1)} + ${XS(2)}`), "Put numbers in: from 4 to 10, halfway is 7, not 14."]])]);
  if(level === "medium") return FORMQ({ cat:"fp-why", key:"whyd", pic:picLet({ d:1 }), q:"Where does the distance formula come from? Choose what each part is.", why:() => `The run and the rise meet at a right angle, so Pythagoras’ theorem gives ${NW(`${LV("d")}<sup>2</sup> = (${dX})<sup>2</sup> + (${dY})<sup>2</sup>`)}. The formula is that, with a square root.` }, [rowPick("The two short sides are", [[`${dX}, ${dY}`], [`${NW(XS(2))}, ${NW(YS(2))}`, "Those are B’s distances from the axes, not from A."], [`${sX}, ${NW(`${YS(1)} + ${YS(2)}`)}`, "Adding doesn’t give how far it is from one point to the other."]]), rowPick("Square them and add. Why?", [["Right angle"], ["It’s the mean", "The mean gives the midpoint."], ["It’s the total", "Going across and then up is always further than straight there."]]), rowPick(`Why doesn’t the sign of ${dX} matter?`, [["It is squared"], [`${XS(2)} is bigger`, `Either point can be called B, so ${XS(2)} can be the smaller one.`], ["The √ undoes it", "The squares are never negative in the first place."]])]);
  const swap = Math.random() < .5; return FORMQ({ cat:"fp-why", key:"whys", pic:picLet({ d:1 }), q:"Call A the second point and B the first. What happens in each formula?", why:() => `In the gradient, the top and the bottom both change sign, and a negative ÷ a negative is the same as before. In the distance, both differences are squared. Adding doesn’t mind the order, so the midpoint stays the same too.` }, [rowPick("The top of the gradient formula", [["changes sign"], ["stays the same", `${NW("7 − 3 = 4")}, but ${NW("3 − 7 = −4")}.`]]), rowPick("The gradient", [["stays the same"], ["changes sign", "The bottom changes sign as well, and a negative divided by a negative is positive."], ["turns upside down", `The ${Y_}’s are still on top.`]]), swap ? rowPick("The distance", [["stays the same"], ["changes sign", "A distance is never negative: the differences are squared."]]) : rowPick("The midpoint", [["stays the same"], ["moves to the other side of A", `${NW("3 + 7")} and ${NW("7 + 3")} are the same.`]])]);
}

/* ---------- level and upright ---------- */
function fpZero(level){
  const up = Math.random() < .5, v = pick([-4, -3, 2, 3, 5]), a = pick([-5, -4, -2]), b = pick([1, 2, 4, 6]), A = up ? [v, a] : [a, v], B = up ? [v, b] : [b, v], n = b - a;
  return FORMQ({ cat:"fp-zero", key:"zero" + up, pic:picF(winF([A, B]), [{ poly:[A, B], open:true, c:FCOL.f }, { dots:[A, B], names:["A", "B"], c:FCOL.f }], "Two points on a grid"), q:`${ABw(A, B)}.`, why:() => up ? `The run is ${NW(`${minusH(v, v)} = 0`)}, and nothing can be divided by 0, so the gradient is undefined. The length is just the change in ${Y_}: ${vs(n)}.` : `The rise is ${NW(`${minusH(v, v)} = 0`)}, and 0 ÷ ${vs(n)} = 0, so the gradient is 0. The length is just the change in ${X_}: ${vs(n)}.` },
    [rowKeep("The gradient of AB is", up ? "u" : "0", [["0", "0", "The rise isn’t 0. What is the run?"], ["1", vs(n), "That is the length. Gradient is rise ÷ run."], ["u", "undefined", "The run isn’t 0, so it can be divided."]]), rowNum("The length of AB is", n, { slips:slipL(n, [[Math.abs(Math.abs(a) - Math.abs(b)), `From ${vs(a)} to ${vs(b)} goes through zero: count both parts.`]]) })]);
}

/* ---------- work backwards ---------- */
function fpEnd(level){
  const h = level === "spicy", q = tryQ(() => { const A = [rnd(-7, 7), rnd(-6, 6)], M0 = [rnd(-4, 4) + (h ? pick([0, .5]) : 0), rnd(-4, 4) + (h ? pick([0, .5]) : 0)]; return { A, M:M0, B:[r6(2 * M0[0] - A[0]), r6(2 * M0[1] - A[1])] }; }, q => inR(q.B) && Math.abs(q.B[0] - q.A[0]) > 3 && Math.abs(q.B[1] - q.A[1]) > 1 && !q.A.concat(q.M, q.B).includes(0) && new Set(q.A.concat(q.M)).size === 4), { A, M:Mi, B } = q, sl = i => slipL(B[i], [[(A[i] + Mi[i]) / 2, "That is halfway from A to M. B is on the other side of M, just as far again."], [Mi[i] - A[i], "That is how far it is from A to M. Go that far again, from M."], [2 * A[i] - Mi[i], "That goes the wrong way: M is the middle, not A."], [A[i] + Mi[i], "Go from A to M, then the same again."]]);
  return NUMQ(OTQ({ tab:2, kind:"back", A, M:Mi }, { cat:"fp-end", start:"plot", stop:"half", only:["plot", "half"], only2:["plot", "half", "again"], view:"Two points", key:"end", q:`${PNH("M", Mi)} is the midpoint of AB, and A is ${PTH(A)}. Where is B?`, why:() => `From A to M is ${NW(`${vs(Math.abs(r6(Mi[0] - A[0])))} ${rtL(Mi[0] - A[0])}`)} and ${NW(`${vs(Math.abs(r6(Mi[1] - A[1])))} ${upD(Mi[1] - A[1])}`)}. The same again from M gives ${PTH(B)}. Check: ${workMd(A, B)}.`, stepT:{ plot:["One end and the middle", "B is on the other side of M."] } }), [F(B[0], { w:"co", neg:true, al:"x", slips:sl(0) }), F(B[1], { w:"co", neg:true, al:"y", slips:sl(1) })], `B = (@0@, @1@)`);
}
/* a missing coordinate, from the gradient */
function fpUnk(level){
  const q = tryQ(() => { const g = level === "medium" ? rat(pick([2, 3, -2, -3]), 1) : rat(pick([1, -1, 2, -2, 3, -3]), pick([2, 3, 4])), t = rnd(1, 3) * pick([1, -1]), A = [rnd(-5, 5), rnd(-5, 5)], B = [A[0] + g.d * t, A[1] + g.n * t], up = Math.random() < .5; return { g, A, B, up }; }, q => inR(q.B) && !q.A.concat(q.B).includes(0) && Math.abs(q.B[0] - q.A[0]) + Math.abs(q.B[1] - q.A[1]) > 3 && (level === "medium" || q.g.d > 1)), { g, A, B, up } = q, K = LV("k"), k = B[up ? 1 : 0], dx = B[0] - A[0], dy = B[1] - A[1], Bk = up ? `(${vs(B[0])}, ${K})` : `(${K}, ${vs(B[1])})`;
  return NUMQ({ cat:"fp-unk", key:"unkg", q:`The line through ${PNH("A", A)} and ${EQ0(`B${Bk}`)} has a gradient of ${ratH(g)}. What is ${K}?`, why:() => up ? `The run is ${NW(`${minusH(B[0], A[0])} = ${vs(dx)}`)}, so the rise is ${NW(`${ratH(g)} × ${nP(dx)} = ${vs(dy)}`)}. Then ${NW(`${K} = ${plusH(A[1], dy)} = ${vs(k)}`)}.` : `The rise is ${NW(`${minusH(B[1], A[1])} = ${vs(dy)}`)}. The run is the rise ÷ the gradient: ${NW(`${vs(dy)} ÷ ${g.n < 0 || g.d > 1 ? `(${ratH(g)})` : ratH(g)} = ${vs(dx)}`)}. Then ${NW(`${K} = ${plusH(A[0], dx)} = ${vs(k)}`)}.` },
    [F(k, { neg:true, slips:slipL(k, up ? [[dy, `That is the rise. Start from A’s height, ${vs(A[1])}.`], [A[1] - dy, "That goes the wrong way from A."], [A[1] + g.v, `That is for a run of 1. The run is ${vs(dx)}.`]] : [[dx, `That is the run. Start from A, which is at ${vs(A[0])}.`], [A[0] - dx, "That goes the wrong way from A."], [r6(A[0] + dy * g.v), "Gradient = rise ÷ run, so the run is the rise divided by the gradient."]]) })], `${K} = @0@`);
}
/* a missing coordinate, from the distance: there are two */
function fpUnk2(level){
  const [a, b, c] = pick([[3, 4, 5], [4, 3, 5], [6, 8, 10], [8, 6, 10], [5, 12, 13], [12, 5, 13]]), A = [pick([-4, -3, -2, 1, 2, 3, 5]), pick([-5, -3, -2, 1, 2, 4])], s = pick([1, -1]), y = A[1] + b * s, K = LV("k"), lo = A[0] - a, hi = A[0] + a;
  return NUMQ({ cat:"fp-unk", key:"unkd", unord:true, q:`${EQ0(`(${K}, ${vs(y)})`)} is ${c} units from ${PTH(A)}. There are two possible values of ${K}. What are they?`, why:() => `Up or down it is ${vs(b)}, so across it is ${NW(`${RAD(`${c}<sup>2</sup> − ${b}<sup>2</sup>`)} = ${RAD(vs(a * a))} = ${a}`)}. That can be ${a} to the left or ${a} to the right of ${vs(A[0])}: ${NW(`${K} = ${vs(lo)}`)} or ${NW(`${K} = ${vs(hi)}`)}.` },
    [F(lo, { neg:true, w:"co", al:"One value" , slips:slipL(lo, [[a, `${a} is how far across. Start from ${vs(A[0])}.`], [-a, `${a} is how far across. Start from ${vs(A[0])}.`], [A[0] - c, `${c} is the slanted distance. How far is it straight across?`]]) }), F(hi, { neg:true, w:"co", al:"The other value", slips:slipL(hi, [[a, `${a} is how far across. Start from ${vs(A[0])}.`], [-a, `${a} is how far across. Start from ${vs(A[0])}.`], [A[0] + c, `${c} is the slanted distance. How far is it straight across?`]]) })], `${K} = @0@ &nbsp;<span class="bw">or</span>&nbsp; ${K} = @1@`);
}

/* ---------- which is longer? compare the squares ---------- */
function fpCmp(level){
  const same = Math.random() < .3, q = tryQ(() => { const p = () => [rnd(-6, 6), rnd(-5, 5)]; return { A:p(), B:p(), C:p(), D:p() }; }, q => { const a = d2Q(q.A, q.B), b = d2Q(q.C, q.D), sg = [Math.abs(q.A[0] - q.B[0]), Math.abs(q.A[1] - q.B[1])], th = [Math.abs(q.C[0] - q.D[0]), Math.abs(q.C[1] - q.D[1])]; return a >= 20 && b >= 20 && a < 90 && b < 90 && !sqWhole(a) && !sqWhole(b) && (same ? a === b && sg[0] !== th[0] && sg[0] !== th[1] || a === b && sg[0] === th[1] && sg[0] !== sg[1] : a !== b && Math.abs(Math.sqrt(a) - Math.sqrt(b)) < .45) && Math.min(...sg, ...th) > 0 && Math.min(dist0(q.A, q.C), dist0(q.A, q.D), dist0(q.B, q.C), dist0(q.B, q.D)) > 2.2 && !crossI(q.A, q.B, q.C, q.D); }, 40000);
  if(!q) return null; const { A, B, C, D } = q, a = d2Q(A, B), b = d2Q(C, D);
  return FORMQ({ cat:"fp-cmp", key:"cmp", pic:picF(winF([A, B, C, D]), [{ poly:[A, B], open:true, c:FCOL.in }, { poly:[C, D], open:true, c:FCOL.out }, { dots:[A, B], names:["A", "B"], c:FCOL.in }, { dots:[C, D], names:["C", "D"], c:FCOL.out }], "Two intervals on a grid"), q:`${NW(`A${PTH(A)}`)}, ${NW(`B${PTH(B)}`)}, ${NW(`C${PTH(C)}`)} and ${NW(`D${PTH(D)}`)}. Which interval is longer? Compare the squares of their lengths.`, why:() => `${NW(`AB<sup>2</sup> = ${sqs(A, B)} = ${a}`)} and ${NW(`CD<sup>2</sup> = ${sqs(C, D)} = ${b}`)}. ${a === b ? `They are the same length: ${rootH(a)}.` : `${a > b ? "AB" : "CD"} is longer: ${rootH(Math.max(a, b))} against ${rootH(Math.min(a, b))}.`} Comparing the squares means there is nothing to round.` },
    [rowNum(NW("AB<sup>2</sup> ="), a, { al:"AB squared", slips:slipL(a, [[Math.sqrt(a), "That is AB. This box is its square."]]) }), rowNum(NW("CD<sup>2</sup> ="), b, { al:"CD squared" }), rowKeep("So", a === b ? "s" : a > b ? "a" : "c", [["a", "AB is longer", "Compare the two squares."], ["c", "CD is longer", "Compare the two squares."], ["s", "They are the same", "The two squares are different, so the lengths are too."]])]);
}

/* ---------- what changes when the points move? ---------- */
function fpChange(level){
  const K = level === "spicy" ? pick(["twice", "neg"]) : pick(["slide", "slide", "twice"]), v = [pick([2, 3, 4, 5]), pick([1, 2, 3, 6])];
  const Z = { slide:[`A and B both slide ${v[0]} right and ${v[1]} up.`, { m:"s", M:"c", d:"s" }, `Both changes, across and up, stay the same, so the gradient and the distance do too. The midpoint slides with them, ${v[0]} right and ${v[1]} up.`], twice:["Every coordinate of A and B is doubled.", { m:"s", M:"c", d:"c" }, "Both changes double. The gradient is one ÷ the other, so it stays the same. The distance doubles, and so does each coordinate of the midpoint."], neg:[`Only the ${Y_}-coordinates of A and B change sign (none of them is 0).`, { m:"c", M:"c", d:"s" }, "The rise changes sign and the run doesn’t, so the gradient changes sign. The rise is squared in the distance, so that stays the same. The midpoint flips to the other side of the x-axis."] }[K];
  return SORTQ({ cat:"fp-change", key:"chg" + K, keep:true, q:`${Z[0]} AB isn’t level or upright, and its midpoint isn’t on an axis. What happens to each of these?`, nudge:"Try it with two points of your own.", why:() => Z[2] }, [["The gradient of AB", Z[1].m], ["The midpoint of AB", Z[1].M], ["The length of AB", Z[1].d]], [["s", "Stays the same"], ["c", "Changes"]]);
}

/* ---------- in a story ---------- */
const MAPS = [["the school", "the pool"], ["the station", "the library"], ["a lighthouse", "a boat"], ["base camp", "a hut"], ["the bus stop", "the park"]];
function fpReal(level){
  const [p, q] = pick(MAPS), T = level === "sweet" ? "d" : level === "mild" ? "M" : level === "medium" ? "more" : "circ", unit = "On this map, 1 unit is 1 km.", lay = (A, B, o) => picF(winF([A, B], { q1:level === "sweet" }), [{ poly:[A, B], open:true, c:FCOL.f, dash:o ? null : "7 6" }, { dots:[A, B], names:[o ? "A" : cap(p.replace(/^(the|a) /, "")), o ? "B" : cap(q.replace(/^(the|a) /, ""))], c:FCOL.f, nc:FCOL.ink }], "Two places on a grid");
  if(T === "d"){ const [A, B] = pair2("sweet", (A, B, dx, dy) => isTrip(dx, dy)), n = d2Q(A, B); return NUMQ({ cat:"fp-real", key:"reald", pic:lay(A, B), q:`${unit} ${cap(p)} is at ${PTH(A)} and ${q} is at ${PTH(B)}. How far apart are they, in a straight line?`, why:() => `Across is ${B[0] - A[0]} km and up or down is ${Math.abs(B[1] - A[1])} km: ${workD(A, B)}.` }, [RT(n, { unit:"km", slips:dSlips(A, B) })]); }
  if(T === "M"){ const [A, B] = pair2("mild", (A, B, dx, dy) => dx % 2 === 0 && dy % 2 === 0), Mi = midQ(A, B); return NUMQ({ cat:"fp-real", key:"realm", pic:lay(A, B), q:`${unit} ${cap(p)} is at ${PTH(A)} and ${q} is at ${PTH(B)}. Two friends walk straight towards each other from there, just as fast as each other. Where do they meet?`, why:() => `They meet halfway: ${workMd(A, B)}.` }, [F(Mi[0], { w:"co", neg:true, al:"x", slips:slipL(Mi[0], [[(B[0] - A[0]) / 2, "That is how far each one walks across. Where do they end up?"], [A[0] + B[0], "Now halve it."]]) }), F(Mi[1], { w:"co", neg:true, al:"y", slips:slipL(Mi[1], [[(B[1] - A[1]) / 2, "That is how far each one walks up or down. Where do they end up?"], [A[1] + B[1], "Now halve it."]]) })], `(@0@, @1@)`); }
  if(T === "more"){ const [A, B] = pair2("medium", (A, B, dx, dy) => isTrip(dx, dy) && Math.abs(dx) + Math.abs(dy) > 7), n = d2Q(A, B), w = sqWhole(n), a = Math.abs(B[0] - A[0]), b = Math.abs(B[1] - A[1]); return NUMQ({ cat:"fp-real", key:"realx", pic:lay(A, B), q:`${unit} The roads only go across and up, along the grid. How much shorter is it to fly from ${p} at ${PTH(A)} to ${q} at ${PTH(B)} than to drive?`, why:() => `By road it is ${NW(`${a} + ${b} = ${a + b} km`)}. Straight there it is ${NW(`${RAD(`${a}<sup>2</sup> + ${b}<sup>2</sup>`)} = ${w} km`)}. That is ${a + b - w} km shorter.` }, [F(a + b - w, { unit:"km", slips:slipL(a + b - w, [[w, "That is how far it is to fly. How much further is it by road?"], [a + b, "That is how far it is by road. How far is it to fly?"]]) })]); }
  const [A, B] = pair2("spicy", (A, B, dx, dy) => dx % 2 === 0 && dy % 2 === 0 && !isTrip(dx, dy) && Math.abs(dx) !== Math.abs(dy)), Mi = midQ(A, B), n = d2Q(A, B) / 4;
  return NUMQ({ cat:"fp-real", key:"realc", pic:picF(winF([A, B, [Mi[0] + Math.sqrt(n), Mi[1] + Math.sqrt(n)], [Mi[0] - Math.sqrt(n), Mi[1] - Math.sqrt(n)]], { pad:.3 }), [{ raw:g => `<circle cx="${f1q(g.X(Mi[0]))}" cy="${f1q(g.Y(Mi[1]))}" r="${f1q(Math.sqrt(n) * g.s)}" fill="none" stroke="${FCOL.slate}" stroke-width="2.4"/>` }, { poly:[A, B], open:true, c:FCOL.f }, { dots:[A, B], names:["A", "B"], c:FCOL.f }], "A circle with diameter AB on a grid"), q:`AB is a diameter of the circle. ${ABw(A, B)}. Where is the centre, and how long is the radius, exactly?`, why:() => `The centre is halfway: ${workMd(A, B, "O")}. The radius is the distance from there to A: ${workD(Mi, A, LV("r"))}.` },
    [F(Mi[0], { w:"co", neg:true, al:"The centre’s x" }), F(Mi[1], { w:"co", neg:true, al:"The centre’s y" }), RT(n, { al:"The radius", slips:slipL(Math.sqrt(n), [[Math.sqrt(4 * n), "That is the diameter. The radius is half as long."], [2 * n / 1, "Halve the length of AB, not the number under the root."], [Math.sqrt(2 * n), "Halving a length divides its square by 4, not by 2."]]) })], `Centre (@0@, @1@)|Radius @2@`);
}

/* ---------- spot the mistake ---------- */
function fpMis(level){
  const who = pick(PEOPLE), K = pick(level === "sweet" ? ["rr", "sub", "sum"] : level === "mild" ? ["mix", "neg", "sub"] : level === "medium" ? ["mix", "negsq", "root", "neg"] : ["root", "half", "negsq", "same"]);
  const mk = (kind, A, B, lines, right, wr, why) => MC({ cat:"fp-mis", key:"mis" + K, q:`${ABw(A, B)}. ${who} wants the ${kind}.<span class="claim work">${lines.map(l => `<span class="cl">${l}</span>`).join("")}</span>What went wrong?`, opts:[right].concat(wr.map(z => z[0])), whys:[null].concat(wr.map(z => z[1])), why });
  const dw = "Look again at the line where it first goes wrong.";
  if(K === "rr"){ const [A, B] = pair2(level, (A, B, dx, dy) => Math.abs(dx) !== Math.abs(dy) && gradQ(A, B).d <= 4); return mk("gradient", A, B, [EQ0(`${M_} = ${FR(minusH(B[0], A[0]), minusH(B[1], A[1]))} = ${ratH(rat(B[0] - A[0], B[1] - A[1]))}`)], `The ${X_}’s are on top. The ${Y_}’s should be`, [["The points are in different orders on the top and the bottom", "Both go from A to B."], ["The numbers should be added", "How far from one number to the other? Take away."], ["Nothing", "Is it rise ÷ run, or run ÷ rise?"]], () => `Gradient is rise ÷ run: ${workG(A, B)}.`); }
  if(K === "sub"){ const [A, B] = pair2(level, (A, B, dx, dy) => dx % 2 === 0 && dy % 2 === 0); return mk("midpoint", A, B, [EQ0(`M = (${FR(minusH(B[0], A[0]), "2")}, ${FR(minusH(B[1], A[1]), "2")}) = ${ptN([(B[0] - A[0]) / 2, (B[1] - A[1]) / 2])}`)], "The numbers were taken away. They should be added", [["Nobody halved them", "Both are divided by 2."], [`The ${X_} and the ${Y_} are in the wrong order`, `The ${X_}’s are first, as they should be.`], ["Nothing", "Is that point between A and B?"]], () => `Halfway is the mean, so add and halve: ${workMd(A, B)}. Half the difference is how far to go from A, not where you end up.`); }
  if(K === "sum"){ const [A, B] = pair2(level, (A, B, dx, dy) => isTrip(dx, dy)), a = Math.abs(B[0] - A[0]), b = Math.abs(B[1] - A[1]); return mk("distance", A, B, [EQ0(`${a} + ${b} = ${a + b}`)], "That is across and then up, not straight there", [["The sides are the wrong length", `Across is ${a} and up or down is ${b}.`], ["The numbers should be taken away", "Then two different sides of 5 would give a distance of 0."], ["Nothing", "Is the straight line as long as the two sides together?"]], () => `Square the sides, add, then take the square root: ${workD(A, B)}.`); }
  if(K === "mix"){ const [A, B] = pair2(level, (A, B, dx, dy) => Math.abs(dx) !== Math.abs(dy) && gradQ(A, B).d <= 5), g = gradQ(A, B); return mk("gradient", A, B, [EQ0(`${M_} = ${FR(minusH(B[1], A[1]), minusH(A[0], B[0]))} = ${ratH(rat(-g.n, g.d))}`)], "The top starts from B and the bottom starts from A", [[`The ${X_}’s should be on top`, "That would be run ÷ rise."], ["The numbers should be added", "How far from one number to the other? Take away."], ["Nothing", `Does the line go ${g.n > 0 ? "down" : "up"} from left to right?`]], () => `Use the same order on both: ${workG(A, B)}. B first or A first, but not one of each.`); }
  if(K === "neg"){ const [A, B] = pair2(level, (A, B, dx, dy) => A[0] < 0 && B[0] > 0 && A[1] > 0 && B[1] > 0 && B[0] + A[0] !== 0 && gradQ(A, B).d <= 9), s = B[0] + A[0], dy = B[1] - A[1]; return mk("gradient", A, B, [EQ0(`${M_} = ${FR(minusH(B[1], A[1]), `${vs(B[0])} − ${vs(-A[0])}`)} = ${ratH(rat(dy, s))}`)], `The ${X_} of A is ${vs(A[0])}, and the minus sign was left out`, [["The points are in different orders", "Both start from B."], [`The ${X_}’s should be on top`, "That would be run ÷ rise."], ["Nothing", `How far is it from ${vs(A[0])} to ${vs(B[0])}?`]], () => `From ${vs(A[0])} to ${vs(B[0])} is ${NW(`${minusH(B[0], A[0])} = ${vs(B[0] - A[0])}`)}: ${workG(A, B)}.`); }
  if(K === "negsq"){ const [A, B] = pair2(level, (A, B, dx, dy) => dx < 0 && dy > Math.abs(dx) && !sqWhole(dy * dy - dx * dx)), a = B[0] - A[0], b = B[1] - A[1]; return mk("distance", A, B, [EQ0(`${LV("d")} = ${RAD(`${nP(a)}<sup>2</sup> + ${nP(b)}<sup>2</sup>`)}`), EQ0(`= ${RAD(`${vs(-a * a)} + ${vs(b * b)}`)} = ${RAD(vs(b * b - a * a))}`)], `${NW(`${nP(a)}<sup>2</sup>`)} is ${vs(a * a)}, not ${vs(-a * a)}`, [["The differences are wrong", `${NW(`${minusH(B[0], A[0])} = ${vs(a)}`)}, and ${NW(`${minusH(B[1], A[1])} = ${vs(b)}`)}.`], ["The squares should be taken away", "The interval is the longest side of the triangle, so the squares are added."], ["Nothing", dw]], () => `A negative number times itself is positive: ${workD(A, B)}.`); }
  if(K === "root"){ const [A, B] = pair2(level, (A, B, dx, dy) => isTrip(dx, dy)), a = Math.abs(B[0] - A[0]), b = Math.abs(B[1] - A[1]); return mk("distance", A, B, [EQ0(`${LV("d")} = ${RAD(`${a * a} + ${b * b}`)}`), EQ0(`= ${a} + ${b} = ${a + b}`)], "The square root was taken before adding", [["The squares are wrong", `${a}<sup>2</sup> = ${a * a} and ${b}<sup>2</sup> = ${b * b}.`], ["The squares should be taken away", "The interval is the longest side of the triangle, so the squares are added."], ["Nothing", "Is the straight line as long as the two sides together?"]], () => `Add first, then take the root: ${workD(A, B)}.`); }
  if(K === "half"){ const q = tryQ(() => ({ A:[rnd(-6, 6), rnd(-5, 5)], M:[rnd(-3, 3), rnd(-3, 3)] }), q => inR([2 * q.M[0] - q.A[0], 2 * q.M[1] - q.A[1]]) && (q.A[0] + q.M[0]) % 2 === 0 && (q.A[1] + q.M[1]) % 2 === 0 && Math.abs(q.A[0] - q.M[0]) > 1 && Math.abs(q.A[1] - q.M[1]) > 1), { A, M:Mi } = q, B = [2 * Mi[0] - A[0], 2 * Mi[1] - A[1]]; return MC({ cat:"fp-mis", key:"mishalf", q:`${PNH("M", Mi)} is the midpoint of AB, and A is ${PTH(A)}. ${who} looks for B.<span class="claim work"><span class="cl">${EQ0(`B = (${FR(plusH(A[0], Mi[0]), "2")}, ${FR(plusH(A[1], Mi[1]), "2")}) = ${ptN(midQ(A, Mi))}`)}</span></span>What went wrong?`, opts:["That is the midpoint of AM, not B", "The numbers should be taken away, then halved", "The midpoint formula was used the wrong way up", "Nothing"], whys:[null, "Half of a difference isn’t a place at all.", "The formula is right for halfway between two points. Which two points?", "Is M halfway between A and that point?"], why:() => `M is in the middle, so B is as far past M as A is before it: ${PTH(B)}. Check: ${workMd(A, B)}.` }); }
  const [A, B] = pair2("spicy", (A, B, dx, dy) => gradQ(A, B).d <= 4 && Math.abs(dx) !== Math.abs(dy)); return MC({ cat:"fp-mis", key:"missame", q:`${ABw(A, B)}. ${who} works out the gradient with A first, and gets ${NW(`${FR(minusH(A[1], B[1]), minusH(A[0], B[0]))}`)}. Everyone else has B first: ${NW(`${FR(minusH(B[1], A[1]), minusH(B[0], A[0]))}`)}. Who is right?`, opts:["Both. The top and the bottom have both changed sign", `Only the ones with B first, because B is point 2`, `Only ${who}, because A comes before B`, "Neither"], whys:[null, "Point 2 is only a name. Either point can have it.", "The letters are only names.", dw], why:() => `Both give ${ratH(gradQ(A, B))}. Taking the points in the other order changes the sign of the top and of the bottom, and that leaves the gradient as it was.` });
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
     SHAPES ON THE PLANE — the paper's sections (tools/linear-path-quiz/ws/
     sop.js). The three formulas and where they come from (A, B); triangles
     and quadrilaterals (C, D); a proof to finish, to plan, and to judge
     (E, F, G); a missing corner, points in line, places equally far apart
     (H, I, J); join the midpoints (K); a mistake (L); fluency (M).
     ===================================================================== */
  const rH2 = n => rootB(n), SHF = "#0f766e", eqS = (a, b) => near0(a, b);
  const gridZ = (z, o) => { o = o || {}; const P = polyP(z); return GD(winF(P.concat(o.more || []), { q1:o.q1, pad:1, min:[9, 8] }), [{ poly:P, c:SHF, fill:.12, sw:2.4 }].concat(o.lay || [], [dotsL(P, NMZ(z))]), o.mm || 4.6, { maxW:o.maxW || 64 }); };
  const dW = (P, Q) => `${plur0(r6(Q[0] - P[0]), "right", "left") || "0 across"}, ${plur0(r6(Q[1] - P[1]), "up", "down") || "0 up"}`;
  const diagL = z => [{ poly:[z.A, z.C], open:true, c:"#94a3b8", sw:2, dash:"6 5" }, { poly:[z.B, z.D], open:true, c:"#94a3b8", sw:2, dash:"6 5" }];

  /* ---------- A: three questions, three formulas ---------- */
  function wThree(level, i, o, used){
    const li = LVI[level];
    if(li === 3){ const q = uniq(used, () => tryQ(() => { const A = [rnd(-7, 7), rnd(-6, 6)], Mi = [rnd(-3, 3) + pick([0, .5]), rnd(-3, 3) + pick([0, .5])]; return { A, M:Mi, B:[r6(2 * Mi[0] - A[0]), r6(2 * Mi[1] - A[1])] }; }, q => inR(q.B) && Math.abs(q.B[0] - q.A[0]) > 2 && Math.abs(q.B[1] - q.A[1]) > 1 && !q.A.concat(q.M, q.B).includes(0) && new Set(q.A.concat(q.M)).size === 4 && gradQ(q.A, q.B).d <= 5), q => "end" + q.A + q.M); if(!q) return null; const { A, M:Mi, B } = q;
      return drawnQ("e3" + A + Mi, { full:true, cc:"wsEq", ask:`${PNH("M", Mi)} is the midpoint of AB, and A is ${PTH(A)}.`, steps:(L_, key) => PLK("Where is B? Say how you know.", `${PNH("B", B)}: from A to M is ${dW(A, Mi)}, and the same again from M`, key) + PLK("Check it with the midpoint formula:", workMd(A, B), key) + PLK("The gradient of AB:", workG(A, B), key) + PLK("The exact length of AB:", `${workD(A, B, "AB")}${sqWhole(d2Q(A, B)) || simpS(d2Q(A, B))[0] === 1 ? "" : ` = ${root2H(d2Q(A, B))}`}`, key), why:`M is in the middle, so B is as far past M as A is before it. Averaging A and M gives halfway from A to M, not B.` }); }
    const p = uniq(used, () => pair2(level, (A, B, dx, dy) => gradQ(A, B).d <= (li ? 5 : 4) && (li === 0 ? isTrip(dx, dy) || Math.abs(dx) === 4 && Math.abs(dy) === 2 : li === 1 ? true : !isTrip(dx, dy))), z => "p3" + z); if(!p) return null; const [A, B] = p, n = d2Q(A, B), g = gradQ(A, B), dx = B[0] - A[0], dy = B[1] - A[1], Mi = midQ(A, B), win = winF([A, B], { q1:li === 0, pad:1, min:[10, 8] });
    return drawnQ("w3" + A + B, { full:true, side:li < 2, cc:"wsPl wsEq", ask:`${ABw(A, B)}. How steep is AB? Where is its middle? How long is it?`, fig:li < 2 ? () => GD(win, [{ poly:[A, B], open:true, c:SHF, sw:2.6 }, dotsL([A, B], ["A", "B"])], 4.7, { maxW:66 }) : "", figKey:li < 2 ? () => GD(win, [{ poly:[A, [B[0], A[1]], B], open:true, c:"#94a3b8", sw:2, dash:"5 4" }, { poly:[A, B], open:true, c:SHF, sw:2.6 }, dotsL([A, B], ["A", "B"]), dotsL([Mi], ["M"], PLN.green)], 4.7, { maxW:66 }) : null,
      steps:(L_, key) => L_ <= 1 ? row(W_("How steep?"), `<span class="nwf mth">${M_} = ${FBX(key, [B[1], A[1]], [B[0], A[0]])} = ${key ? gK(rH(g)) : `<span class="ln sh xs"></span>`}</span>`) + row(W_("Halfway?"), `<span class="nwf mth">M = ( ${FBX(key, [A[0], B[0]], [{ txt:"2" }], "+")} , ${FBX(key, [A[1], B[1]], [{ txt:"2" }], "+")} ) = ${key ? gK(PTH(Mi)) : PBL}</span>`) + row(W_("How far?"), `<span class="nwf mth">${LV("d")} = ${key ? gK(`${RAD(`${nP(dx)}<sup>2</sup> + ${nP(dy)}<sup>2</sup>`)} = ${rH2(n)}`) : `${RAD(`${SQB("", false)} + ${SQB("", false)}`)} = <span class="ln sh"></span>`}</span>`) : PLK("How steep?", workG(A, B), key) + PLK("Halfway?", workMd(A, B), key) + PLK("How far? Leave it exact.", `${workD(A, B)}${sqWhole(n) || simpS(n)[0] === 1 ? "" : ` = ${root2H(n)}`}`, key),
      why:`Take away to find how far apart two numbers are; add and halve to find the middle. ${li === 0 ? `Estimate first: the length is a bit more than ${vs(Math.max(Math.abs(dx), Math.abs(dy)))}.` : "Keep the same order on the top and the bottom of the gradient."}` });
  }

  /* ---------- B: where do they come from? ---------- */
  const PWH = [[[[2, 3], [8, 11]], [[1, 2], [5, 5]]], [[[3, 1], [9, 9]], [[2, 4], [14, 9]]], [[[-2, -1], [4, 7]], [[-3, 5], [5, 11]]]];
  function wWhyF(level, i, o, used){
    const li = LVI[level], j = nth(used, "B" + level), dX = NW(`${XS(2)} − ${XS(1)}`), dY = NW(`${YS(2)} − ${YS(1)}`), fig = () => mmW(picLet({ d:1 }), .168 * DK()); if(j >= (li === 3 ? 1 : 2)) return null;
    if(li === 3){ const R = [["The rise and the run", 0, "each one is the opposite of what it was"], ["The gradient", 1, "both the top and the bottom change sign"], ["The distance", 1, "the differences are squared"], ["The midpoint", 1, "adding doesn’t mind the order"]]; return drawnQ("why3", { full:true, cc:"wsPl wsEq wsUnder", ask:"Call A the second point and B the first. What happens to each one?", fig, steps:(L_, key) => sortT(R.map(r => [r[0], r[1] ? "s" : "c", r[2]]), [["c", "changes sign"], ["s", "stays the same"]], key, "In the formula", "Why?", L_), why:"So it never matters which point comes first, as long as you use the same order all the way through." }); }
    const [A, B] = PWH[li][j], dx = B[0] - A[0], dy = B[1] - A[1], g = gradQ(A, B), Mi = midQ(A, B), num = [`${minusH(B[0], A[0])} = ${dx}`, `${minusH(B[1], A[1])} = ${dy}`, `${FR(dy, dx)}${g.d === dx ? "" : ` = ${rH(g)}`}`, `${dx}<sup>2</sup> + ${dy}<sup>2</sup> = ${dx * dx + dy * dy}`, `${RAD(dx * dx + dy * dy)} = ${vs(Math.sqrt(dx * dx + dy * dy))}`, `${FR(plusH(A[0], B[0]), 2)} = ${vs(Mi[0])}`].map(EQ0), let_ = [dX, dY, EQ0(FR(`${YS(2)} − ${YS(1)}`, `${XS(2)} − ${XS(1)}`)), EQ0(`(${XS(2)} − ${XS(1)})<sup>2</sup> + (${YS(2)} − ${YS(1)})<sup>2</sup>`), EQ0(RAD(`(${XS(2)} − ${XS(1)})<sup>2</sup> + (${YS(2)} − ${YS(1)})<sup>2</sup>`)), EQ0(FR(`${XS(1)} + ${XS(2)}`, 2))], lab = ["The run", "The rise", "The gradient", `The square of AB, by Pythagoras’ theorem`, "The length of AB", `Halfway across, the mean of the two ${X_}’s`];
    return drawnQ("why" + li + j, { full:true, side:true, cc:"wsPl wsEqs", ask:`Work it out for ${ABw(A, B)}. Then write the same thing for any two points.`, fig, steps:(L_, key) => TQ(["", NW(`${ptN(A)} and ${ptN(B)}`), NW(`(${XS(1)}, ${YS(1)}) and (${XS(2)}, ${YS(2)})`)], lab.map((l, k) => [l, li === 0 && k < 2 ? num[k] : { a:num[k] }, li === 0 && k === 0 ? let_[k] : { a:let_[k] }]), key, "whT"), why:"The formulas are the triangle, written once for every pair of points." });
  }

  /* ---------- C: what sort of triangle? ---------- */
  function wTriQ(level, i, o, used){
    const li = LVI[level], z = uniq(used, () => { const k = pick(li === 0 ? ["isosceles", "right"] : ["isosceles", "right", "none"]); return k === "none" ? tryQ(() => IR.makeTri(pick(["right", "isosceles"]), false, LVQI[level]), z => !IR.trueNames(z).length, 100) : IR.makeTri(k, true, LVQI[level]); }, z => "tr" + polyP(z).join("|")); if(!z) return null;
    const T = IR.trueNames(z), S1 = IR.SIDES(z), n = S1.map(s => n2Of(z, s)), big = n.indexOf(Math.max(...n)), sh = [0, 1, 2].filter(i => i !== big), iso = [[0, 1], [1, 2], [0, 2]].find(([a, b]) => n[a] === n[b]), ra = n[sh[0]] + n[sh[1]] === n[big], ok = [iso ? 0 : -1, ra ? 1 : -1].filter(x => x >= 0), at0 = ra ? ["A", "B", "C"].find(c => S1[sh[0]].includes(c) && S1[sh[1]].includes(c)) : "";
    return drawnQ("tri" + polyP(z).join("|"), { full:true, side:li < 3, cc:"wsPl wsEqs", ask:`${cornH(z)}. What sort of triangle is ABC?`, fig:li < 3 ? () => gridZ(z, { q1:li === 0 }) : "", steps:(L_, key) => TQ(["Side", "Across and up", "Length, squared"], S1.map((s, k) => { const a = Math.abs(z[s[1]][0] - z[s[0]][0]), b = Math.abs(z[s[1]][1] - z[s[0]][1]); return [`<b>${s}</b>`, L_ === 0 && k === 0 ? `${vs(a)} and ${vs(b)}` : { a:`${vs(a)} and ${vs(b)}` }, L_ === 0 && k === 0 ? NW(`${vs(a)}<sup>2</sup> + ${vs(b)}<sup>2</sup> = ${n[k]}`) : { a:NW(`${vs(a)}<sup>2</sup> + ${vs(b)}<sup>2</sup> = ${n[k]}`) }]; }), key, "trT") + RING("It is", ["isosceles", "right-angled", "neither"], ok.length ? ok : 2, key) + PLK("because", iso ? `${S1[iso[0]]} and ${S1[iso[1]]} are both ${rootH(n[iso[0]])}${ra ? `, and ${NW(`${n[sh[0]]} + ${n[sh[1]]} = ${n[big]}`)}` : ""}` : ra ? NW(`${n[sh[0]]} + ${n[sh[1]]} = ${n[big]}`) : `all three are different, and ${NW(`${n[sh[0]]} + ${n[sh[1]]}`)} isn’t ${n[big]}`, key) + (li >= 2 && ra ? PLK("Its area:", `${EQ0(`${FR(1, 2)} × ${rootH(n[sh[0]])} × ${rootH(n[sh[1]])} = ${vs(Math.sqrt(n[sh[0]] * n[sh[1]]) / 2)}`)} square units`, key) : ""),
      why:`${ra ? `The two smaller squares add up to the biggest one, so Pythagoras’ theorem says there is a right angle, at ${at0}. ` : ""}Compare the squares: they are exact, and there is no root to round.${iso && !ra ? " Two equal sides is what isosceles means." : ""}` });
  }

  /* ---------- D: is it really? ---------- */
  const NMQ1 = ["parallelogram", "rectangle", "rhombus", "square", "kite", "trapezium"];
  function wIsIt(level, i, o, used){
    const li = LVI[level], j = nth(used, "D" + level), q = uniq(used, () => { const goal = pick([["parallelogram", "rectangle"], ["rectangle", "rhombus", "parallelogram"], ["rhombus", "square", "rectangle"], ["square", "rectangle", "rhombus", "kite"]][li]), yes = li === 3 ? true : (j + i) % 2 === 0 ? Math.random() < .6 : Math.random() < .4, z = IR.makeQuad(goal, yes, LVQI[level]), ask = li >= 2 ? ["g", "l"] : goal === "rhombus" ? ["l"] : ["g"], I = IR.infer(z, ask.flatMap(t => IR.SIDES(z).map(s => t + s))); return I.yes[goal] || I.no[goal] ? { goal, z, ask, I } : null; }, q => "is" + q.goal + polyP(q.z).join("|")); if(!q) return null;
    const { goal, z, ask, I } = q, yes = !!I.yes[goal], S1 = IR.SIDES(z), T = IR.trueNames(z), sp = IR.special(T), heads = ["Side"].concat(ask.includes("g") ? ["Gradient"] : [], ask.includes("l") ? ["Length, squared"] : []), W = IR.WHY[yes ? I.yes[goal] : I.no[goal]], rows = S1.map((s, k) => [`<b>${s}</b>`].concat(ask.includes("g") ? [L0_(k, li, gH(gOf_(z, s)))] : [], ask.includes("l") ? [L0_(k, li, String(n2Of(z, s)))] : []));
    const bad = !yes && ask.includes("g") ? evWhy(z, goal, "n", ask, I) : !yes ? evWhy(z, goal, "n", ["l"], I) : "";
    return drawnQ("isit" + polyP(z).join("|") + goal, { full:true, side:li < 3, cc:"wsPl wsEqs", ask:li === 3 ? `${cornH(z)}. What is ABCD? Give the name that says the most.` : `${cornH(z)}. It looks like ${aN(goal)}. Is it really one?`, fig:li < 3 ? () => gridZ(z, { q1:li === 0 }) : "", steps:(L_, key) => TQ(heads, rows, key, "isT") + (li === 3 ? RING("ABCD is a", NMQ1, NMQ1.indexOf(sp), key) : RING("Is it?", ["yes", "no"], yes ? 0 : 1, key)) + PLK("because", li === 3 ? IR.WHY[I.yes[sp]] || W : W, key) + (li === 2 && yes ? PLK("What else could you call it?", listAnd(T.filter(n => n !== sp && n !== goal).slice(0, 4).map(aN)) || "nothing: that name says the most", key) : ""),
      why:yes ? (li === 3 ? SAY3[sp] || "" : ({ parallelogram:"Equal gradients mean parallel.", rectangle:"Equal gradients mean parallel, and gradients that multiply to −1 mean a right angle.", rhombus:"Equal squares mean equal lengths, so there is no root to work out.", square:"Four equal sides make a rhombus. The right angle is what makes it a square." })[goal] || "") : `Looking isn’t proving.${bad}` });
  }
  const SAY3 = { square:"A square is a rectangle and a rhombus too, but square says the most.", rhombus:"It isn’t a square: the gradients of AB and BC don’t multiply to −1.", rectangle:"It isn’t a square: AB and BC aren’t equal.", parallelogram:"It has no right angle, and its sides aren’t all equal.", kite:"The equal sides meet, so it is a kite. In a parallelogram the equal sides are opposite each other.", trapezium:"Only one pair of sides is parallel." };
  const L0_ = (k, li, v) => li === 0 && k === 0 ? NW(v) : { a:v };

  /* ---------- E: finish the proof ---------- */
  function wProof(level, i, o, used){
    const sg = z => z.key + z.steps[0].rows.map(r => stripT(r.lab)).join(), kd = tryQ(() => spProve(level), z => !used.has("kd" + z.key), 30), it = kd || uniq(used, () => spProve(level), z => "pf" + sg(z)); if(!it) return null; used.add("kd" + it.key); used.add("pf" + sg(it)); const R = it.steps[0].rows, w = LVI[level] >= 2;
    return { it, sigK:sg(it), full:true, side:true, cc:"wsPl wsPr", ask:it.q, fig:() => mmW(it.pic, .17 * DK(), 62), steps:(L_, key) => R.map((r, k) => { const ok = r.opts.findIndex(z => z[0] === r.ans); return `<div class="prL ind"><span class="dL">${k + 1}</span><div><div class="prQ">${r.lab}</div>${w && OPTS.space !== "full" || OPTS.space === "lines" ? PLK("", r.opts[ok][1], key) : RING("", r.opts.map(z => z[1]), ok, key)}</div></div>`; }).join(""), why:it.steps[0].why() };
  }

  /* ---------- F: plan a proof ---------- */
  const STP = (z, m) => m[0] === "m" ? [`Midpoint of ${m.slice(1)}`, workMd(z[m[1]], z[m[2]], "")] : m[0] === "g" ? [`Gradient of ${m.slice(1)}`, workG(z[m[1]], z[m[2]], "")] : [`Length of ${m.slice(1)}, squared`, NW(`${sqs(z[m[1]], z[m[2]])} = ${n2Of(z, m.slice(1))}`)];
  const strp = h => h.replace(/(<span class="nw eqn">)\s*=\s*/, "$1");
  function wPlanP(level, i, o, used){
    const li = LVI[level], q = uniq(used, () => { const goal = pick([["parallelogram"], ["parallelogram", "rectangle"], ["rectangle", "rhombus"], ["square", "rhombus", "rectangle"]][li]), z = tryQ(() => IR.makeQuad(goal, true, LVQI[level]), z => ["AB", "BC", "AC", "BD"].every(s => !gOf_(z, s).up && gOf_(z, s).n), 100); return z && { goal, z }; }, q => "pl" + q.goal + polyP(q.z).join("|")); if(!q) return null; const { goal, z } = q, f = IR.fewest(z, I => I.yes[goal]), e = f.sets.find(s => s.includes("mAC") && s.includes("lAC") === (goal === "rectangle") && (goal !== "rhombus" || s.includes("gAC"))) || pick(f.sets), ord = e.slice().sort((a, b) => "mlg".indexOf(a[0]) - "mlg".indexOf(b[0])), R = ord.map(m => STP(z, m)), n = li === 3 ? f.n : Math.max(f.n, 4);
    const plan = li < 2, blank = () => ({ a:"" });
    return drawnQ("plan" + goal + polyP(z).join("|"), { full:true, side:li < 3, cc:"wsPl wsEqs", ask:`${cornH(z)}. Prove that ABCD is ${aN(goal)}${li >= 2 ? ", with as few calculations as you can" : ""}.`, fig:li < 3 ? () => gridZ(z, { q1:li === 0, lay:diagL(z) }) : "", steps:(L_, key) => TQ(["What I work out", "Working"], (key || plan ? R : Array.from({ length:n }, () => ["", ""])).map(r => [plan ? r[0] : { a:r[0] }, { a:strp(r[1]) }]), key, "plT") + PLK("So ABCD is one, because", IR.WHY[IR.infer(z, e).yes[goal]], key) + (li >= 2 ? PLK("Is there another way? What would you work out?", f.sets.length > 1 ? waySay((f.sets.find(s => s.join() !== e.join() && s.some(m => m[0] === "g") !== e.some(m => m[0] === "g")) || f.sets.find(s => s.join() !== e.join()))) : "this is the shortest way", key) : ""),
      why:`${cap(wordN(f.n))} calculations are enough here${f.sets.length > 1 ? `, and there is more than one way to choose them` : ""}. Any set that proves it is right.` });
  }

  const waySay = L => listAnd([["m", "the midpoint", "s"], ["g", "the gradient", "s"], ["l", "the length", "s"]].map(([k, w, p]) => [w, p, L.filter(m => m[0] === k).map(m => m.slice(1))]).filter(z => z[2].length).map(([w, p, t]) => `${w}${t.length > 1 ? p : ""} of ${listAnd(t)}`));
  /* ---------- G: is it enough? ---------- */
  const ENB = { rectangle:[["Opposite sides are parallel", 0, "every parallelogram has that", "a parallelogram that leans over"], ["Opposite sides are parallel, and one angle is 90°", 1, "a parallelogram with a right angle"], ["The diagonals are equal", 0, "an isosceles trapezium has that too", "an isosceles trapezium"], ["The diagonals are equal and share a midpoint", 1, "a parallelogram with equal diagonals"], ["Three of the angles are 90°", 1, "then the fourth has to be as well"], ["Opposite sides are equal", 0, "every parallelogram has that", "a parallelogram that leans over"]],
    rhombus:[["All four sides are equal", 1, "that is what a rhombus is"], ["The diagonals are perpendicular", 0, "a kite has that too", "a kite"], ["The diagonals are perpendicular and share a midpoint", 1, "a parallelogram with perpendicular diagonals"], ["Two sides that meet are equal", 0, "a kite has that too", "a kite"], ["It is a parallelogram, and two sides that meet are equal", 1, "then all four are equal"], ["The diagonals share a midpoint", 0, "every parallelogram has that", "a long rectangle"]],
    square:[["All four sides are equal", 0, "every rhombus has that", "a rhombus that leans over"], ["All four sides are equal, and one angle is 90°", 1, "a rhombus with a right angle"], ["All four angles are 90°", 0, "every rectangle has that", "a long rectangle"], ["The diagonals are equal, perpendicular and share a midpoint", 1, "a rectangle and a rhombus"], ["The diagonals are equal and perpendicular", 0, "a kite can have that", "a kite whose diagonals are equal"], ["It is a rectangle, and two sides that meet are equal", 1, "then all four are equal"]] };
  function wEnough(level, i, o, used){
    const li = LVI[level], g = nxt(used, "G" + level, [["rectangle"], ["rectangle", "rhombus"], ["rhombus", "square"], ["square", "rhombus", "rectangle"]][li]), Z = ENB[g], R = once({ anMemo:ENM }, "en" + g + level, () => shuffle(Z)).slice(0, li ? 6 : 4);
    return drawnQ("en" + g, { full:true, cc:"wsEqs", ask:`You know this about ABCD, and nothing else. Is it enough to prove that ABCD is ${aN(g)}?`, steps:(L_, key) => sortT(R.map(r => [r[0], r[1] ? "y" : "n", r[2]]), [["y", "enough"], ["n", "not enough"]], key, "What you know", "Because", L_) + PLK(`Choose one that isn’t enough. Sketch a shape that fits it and isn’t ${aN(g)}.`, R.filter(r => !r[1]).map(r => `“${lc(r[0])}”: ${r[3]}`).join("; "), key) + (key ? "" : `<div class="drawBox sm"></div>`), why:"One shape that fits the words and isn’t the answer is all it takes to show that they aren’t enough." });
  }
  const ENM = {};

  /* ---------- H: the missing corner ---------- */
  function wCorner(level, i, o, used){
    const li = LVI[level], j = nth(used, "H" + level);
    if(li === 2 || li === 3 && j % 2){ const di = li === 3, z = uniq(used, () => tryQ(() => IR.makeSq("c"), z => IR.squaresOf(z).flatMap(s => s.P).every(inR) && (!di || IR.squaresOf(z)[2].P.every(INw_)), 300), z => "sq" + z.A + z.B); if(!z) return null; const S1 = IR.squaresOf(z), G = di ? [S1[2].P] : [S1[0].P, S1[1].P], u = subP(z.B, z.A), win = winF(S1.flatMap(s => s.P).concat([z.A, z.B]).map(p => p.map(Math.round)), { pad:1, min:[12, 11] }), base = [{ poly:[z.A, z.B], open:true, c:SHF, sw:2.8 }, dotsL([z.A, z.B], ["A", "B"])];
      return drawnQ("sqr" + di + z.A + z.B, { full:true, side:true, cc:"wsPl wsEq", ask:di ? `AB is a <b>diagonal</b> of a square: ${ABw(z.A, z.B)}. Find the other two corners.` : `AB is one <b>side</b> of a square: ${ABw(z.A, z.B)}. Find the other two corners. There are two ways.`, fig:() => GD(win, base, 4.7, { maxW:66 }), figKey:() => GD(win, G.map(P => ({ poly:di ? [z.A, P[0], z.B, P[1]] : [z.A, z.B, ...ordSq(z, P)], c:PLN.green, fill:.08, sw:2.2 })).concat(base), 4.7, { maxW:66 }),
        steps:(L_, key) => di ? PLK("The middle of the square:", PTH(midQ(z.A, z.B)), key) + PLK("From the middle to B, then a quarter turn of that:", `${dW(midQ(z.A, z.B), z.B)}; then ${dW([0, 0], [-r6(u[1] / 2), r6(u[0] / 2)])}`, key) + PLK("The other two corners:", G[0].map(PTH).join(" and "), key) + PLK("The area of the square:", `${EQ0(`AB<sup>2</sup> ÷ 2 = ${d2Q(z.A, z.B)} ÷ 2 = ${vs(d2Q(z.A, z.B) / 2)}`)} square units`, key) : PLK("From A to B:", dW(z.A, z.B), key) + PLK("A quarter turn swaps the two numbers and changes one sign:", dW([0, 0], [-u[1], u[0]]), key) + PLK("The other two corners:", G[0].map(PTH).join(" and "), key) + PLK("Or, on the other side of AB:", G[1].map(PTH).join(" and "), key) + PLK("The area of the square:", `${EQ0(`AB<sup>2</sup> = ${d2Q(z.A, z.B)}`)} square units`, key), why:di ? "The two diagonals of a square are equal, perpendicular, and cut each other in half." : "Perpendicular gradients multiply to −1, and that is what the quarter turn does: across becomes up, and up becomes back." }); }
    const all = li === 3, z = uniq(used, () => tryQ(() => IR.make3(LVQI[li ? "mild" : "sweet"]), z => IR.thirds(z).every(p => all ? Math.abs(p[0]) <= 9 && Math.abs(p[1]) <= 9 : true) && (all || inR(IR.thirds(z)[0])), 200), z => "co" + z.A + z.B + z.C); if(!z) return null; const D = IR.thirds(z), P = [z.A, z.B, z.C], q1 = li === 0 && D[0].every(v => v >= 0), win = winF(all ? P.concat(D) : P.concat([D[0]]), { q1, pad:1, min:[11, 10] }), mm = Math.min(4.8, 66 / (win[1] - win[0])), base = [{ poly:all ? P : P, open:!all, c:SHF, fill:all ? .12 : 0, sw:2.6 }, dotsL(P, ["A", "B", "C"])];
    return drawnQ("cor" + all + P.join("|"), { full:true, side:true, cc:"wsPl wsEq", ask:all ? `${PNH("A", z.A)}, ${PNH("B", z.B)} and ${PNH("C", z.C)} are three corners of a parallelogram, in any order. Find all three places where the fourth corner could be.` : `ABCD is a parallelogram: ${PNH("A", z.A)}, ${PNH("B", z.B)} and ${PNH("C", z.C)}. Where is D?`, fig:() => GD(win, base, mm), figKey:() => GD(win, base.concat(all ? [{ poly:D, c:PLN.green, fill:0, sw:1.8, dash:"6 5" }, dotsL(D, null, PLN.green)] : [{ poly:[z.C, D[0], z.A], open:true, c:PLN.green, sw:2.4, dash:"7 5" }, dotsL([D[0]], ["D"], PLN.green)]), mm),
      steps:(L_, key) => all ? PLK("Opposite A:", PTH(D[2]), key) + PLK("Opposite B:", PTH(D[0]), key) + PLK("Opposite C:", PTH(D[1]), key) + PLK("Join the three new corners. What do you notice?", "A, B and C are the midpoints of its sides", key) : PLK("From B to C:", dW(z.B, z.C), key) + PTL_("The same step from A gives D =", D[0], key) + PLK("Check: the midpoints of AC and BD.", `both are ${PTH(midQ(z.A, z.C))}`, key), why:all ? "Any two of the corners can be opposite each other, so there are three parallelograms." : "Opposite sides of a parallelogram are parallel and equal, so they are the same step." });
  }
  const INw_ = p => p.every(v => isInt(v)), ordSq = (z, P) => dist0(z.B, P[0]) <= dist0(z.B, P[1]) ? P : [P[1], P[0]];

  /* ---------- I: in line? ---------- */
  function wInLine(level, i, o, used){
    const li = LVI[level], j = nth(used, "I" + level), K = LV("k");
    if(li < 2){ const yes = j % 2 ? Math.random() < .3 : Math.random() < .7, z = uniq(used, () => IR.makeLine(LVQI[level], yes), z => "ln" + z.A + z.B + z.C); if(!z) return null; const a = IR.gradP(z.A, z.B), b = IR.gradP(z.B, z.C), P = [z.A, z.B, z.C], same = near0(a.v, b.v);
      return drawnQ("lin" + P.join("|"), { cc:"wsPl wsEq", ask:`Are ${PNH("A", z.A)}, ${PNH("B", z.B)} and ${PNH("C", z.C)} in line?`, fig:() => GD(winF(P, { q1:li === 0, pad:1, min:[11, 7] }), [dotsL(P, ["A", "B", "C"])], 4.6, { maxW:64 }), steps:(L_, key) => PLK("Gradient of AB:", workG(z.A, z.B), key) + PLK("Gradient of BC:", workG(z.B, z.C), key) + RING("They are", ["in line", "not in line"], same ? 0 : 1, key), why:same ? "Both gradients are the same, and B is on both intervals, so it is one line all the way." : `${rH(a)} isn’t ${rH(b)}, so the line bends at B, however straight it looks.` }); }
    if(li === 3 && j % 2){ const z = uniq(used, () => IR.makeKra(), z => "kr" + z.A + z.B + z.C); if(!z) return null; const g = IR.gradP(z.A, z.B), w = IR.perpR(g), dy = z.C[1] - z.B[1], dx = z.C[0] - z.B[0]; return drawnQ("kra" + z.A + z.B + z.C, { cc:"wsEq", ask:`${PNH("A", z.A)}, ${PNH("B", z.B)} and ${EQ0(`C(${K}, ${vs(z.C[1])})`)}. The angle at B is a right angle. What is ${K}?`, steps:(L_, key) => PLK("Gradient of AB:", workG(z.A, z.B), key) + PLK("So the gradient of BC has to be", rH(w), key) + PLK(`${K} is`, vs(z.C[0]), key), why:`From B to C the rise is ${vs(dy)}, so the run is ${NW(`${vs(dy)} ÷ ${nPr(w)} = ${vs(dx)}`)}, and ${NW(`${plusH(z.B[0], dx)} = ${vs(z.C[0])}`)}.` }); }
    const z = uniq(used, () => IR.makeKl(LVQI[level]), z => "kl" + z.A + z.B + z.C); if(!z) return null; const g = IR.gradP(z.A, z.B), n = z.up ? 1 : 0, k = z.C[n], d = r6(z.C[1 - n] - z.B[1 - n]), e = r6(k - z.B[n]), Ck = z.up ? `(${vs(z.C[0])}, ${K})` : `(${K}, ${vs(z.C[1])})`;
    return drawnQ("kl" + z.A + z.B + z.C, { cc:"wsEq", ask:`${PNH("A", z.A)}, ${PNH("B", z.B)} and ${EQ0(`C${Ck}`)} are in line. What is ${K}?`, steps:(L_, key) => PLK("Gradient of AB:", workG(z.A, z.B), key) + PLK(`From B to C, the ${z.up ? "run" : "rise"} is`, `${vs(d)}, so the ${z.up ? "rise" : "run"} is ${vs(e)}`, key) + PLK(`${K} is`, NW(`${plusH(z.B[n], e)} = ${vs(k)}`), key), why:`BC has to be just as steep as AB: ${rH(g)}.` });
  }

  /* ---------- J: equally far ---------- */
  function wEqual(level, i, o, used){
    const li = LVI[level], pl = IR.PLACES[(nth(used, "J") + PLO) % IR.PLACES.length], N = cap(pl.one), nm = [`${N} A`, `${N} B`];
    if(li === 0){ const z = uniq(used, () => IR.makeNear("a"), z => "nr" + z.A + z.B + z.H); if(!z) return null; const a = d2Q(z.A, z.H), b = d2Q(z.B, z.H), L = IR.bisOf(z.A, z.B), Mi = midQ(z.A, z.B), win = winF([z.A, z.B, z.H], { pad:1, min:[12, 11] }), E3 = rngO(win).filter(p => near0(d2Q(z.A, p), d2Q(z.B, p))), base = [dotsL([z.A, z.B], ["A", "B"], "#1d4ed8"), dotsL([z.H], [cap(pl.me[0])], "#c2410c")];
      return drawnQ("near" + z.A + z.B + z.H, { full:true, side:true, cc:"wsPl wsEq", ask:`${nm[0]} is at ${PTH(z.A)} and ${pl.one} B is at ${PTH(z.B)}. The ${pl.me} is at ${PTH(z.H)}, marked ${cap(pl.me[0])}. ${pl.ask}`, fig:() => GD(win, base, 4.8, { maxW:66 }), figKey:() => GD(win, [{ L, c:PLN.green, sw:2.2, dash:"6 4" }].concat(base, [{ dots:E3, c:PLN.green, r:3.6 }]), 4.8, { maxW:66 }),
        steps:(L_, key) => PLK("To A, squared:", NW(`${sqs(z.H, z.A)} = ${a}`), key) + PLK("To B, squared:", NW(`${sqs(z.H, z.B)} = ${b}`), key) + RING("Closer:", nm, a < b ? 0 : 1, key) + PLK("Mark every point of the grid that is just as far from A as from B. What do you see?", E3.length ? `${E3.slice(0, 3).map(PTH).join(", ")}${E3.length > 3 ? " and more" : ""}: they are in line` : `they are in line, through ${PTH(Mi)}`, key), why:`The smaller square belongs to the shorter distance. The places that are equally far make a line: halfway between A and B, and square to AB.` }); }
    const z = uniq(used, () => tryQ(() => IR.makeAB(LVQI[level]), z => z.A[0] !== z.B[0] && z.A[1] !== z.B[1] && inR(z.A) && inR(z.B), 100), z => "eq" + z.A + z.B); if(!z) return null; const Mi = midQ(z.A, z.B), g = IR.gradP(z.A, z.B), w = IR.perpR(g), L = IR.bisOf(z.A, z.B), win = [-7, 7, -6, 6], base = [dotsL([z.A, z.B], ["A", "B"], "#1d4ed8")], X = AF.gridOf(L, 6, 6).find(p => !eqPt(p, Mi)), xi = L.k ? null : AF.xIntOf(L);
    return drawnQ("bis" + z.A + z.B, { full:true, side:true, cc:"wsPl wsEq", ask:`${pl.t} are at ${ABw(z.A, z.B)}. Draw the line of places that are just as far from A as from B, and find its equation.`, fig:() => GD(win, base, 4.6), figKey:() => GD(win, [{ poly:[z.A, z.B], open:true, c:"#94a3b8", sw:2, dash:"5 4" }, { L, c:PLN.green, sw:2.8 }].concat(base, [dotsL([Mi], ["M"], PLN.green)]), 4.6),
      steps:(L_, key) => PTL_("It goes through the midpoint:", Mi, key) + LBX(key, "Gradients:", W_("AB"), B_(rH(g)), W_(", the line"), B_(rH(w))) + PLK("Its equation:", PG(w, Mi) === eqA(L) ? eqA(L) : `${PG(w, Mi)}, or ${eqA(L)}`, key) + (X ? PLK("Choose another point on it. Check both distances.", `${PTH(X)}: ${NW(`${sqs(X, z.A)} = ${d2Q(X, z.A)}`)} and ${NW(`${sqs(X, z.B)} = ${d2Q(X, z.B)}`)}`, key) : "") + (li === 3 && xi ? PLK(`A road runs along the ${AXq}. Where on it is just as far from both?`, EQ0(`(${rH(xi)}, 0)`), key) : ""),
      why:`Halfway between them, and square to AB: ${NW(`${rH(g)} × ${nPr(w)} = −1`)}. This line is the perpendicular bisector of AB.` });
  }
  const AXq = `${X_}\u2011axis`, eqA = L => AF.eqH(L), rngO = w => { const L = []; for(let x = w[0]; x <= w[1]; x++) for(let y = w[2]; y <= w[3]; y++) L.push([x, y]); return L; }, PLO = rnd(0, 3);

  /* ---------- K: join the midpoints ---------- */
  const QDS = [[[[1, 1], [9, 3], [7, 9], [3, 7]], [[1, 3], [7, 1], [9, 7], [3, 9]], [[2, 1], [10, 3], [8, 7], [2, 9]]], [[[-5, -3], [3, -5], [5, 3], [-1, 5]], [[-4, -4], [6, -2], [2, 6], [-6, 2]], [[-5, 1], [1, -5], [5, -1], [3, 5]]], [[[-6, -1], [0, -5], [5, 2], [-3, 4]], [[-5, -4], [4, -3], [3, 5], [-4, 2]], [[-6, 2], [-1, -4], [6, 0], [1, 5]]]];
  function wMidp(level, i, o, used){
    const li = LVI[level], j = nth(used, "K" + level); if(j >= (li === 3 ? 1 : 3)) return null; const V4 = ["P", "Q", "R", "S"], SD = ["AB", "BC", "CD", "DA"];
    if(li === 3){ const e = h => EQ0(h), a = LV("a"), b = LV("b"), c = LV("c"), d = LV("d"), f = LV("e"); return drawnQ("midL", { full:true, cc:"wsEqs", ask:`Prove it for every quadrilateral. Put A at the origin and B on the ${AXq}: ${e(`A(0, 0)`)}, ${e(`B(2${a}, 0)`)}, ${e(`C(2${b}, 2${c})`)}, ${e(`D(2${d}, 2${f})`)}. P, Q, R and S are the midpoints of AB, BC, CD and DA.`, steps:(L_, key) => TQ(["Point", "Coordinates"], [["P", `(${a}, 0)`], ["Q", `(${a} + ${b}, ${c})`], ["R", `(${b} + ${d}, ${c} + ${f})`], ["S", `(${d}, ${f})`]].map(r => [`<b>${r[0]}</b>`, { a:EQ0(r[1]) }]), key, "miT") + PLK("From P to Q:", `${EQ0(b)} across and ${EQ0(c)} up`, key) + PLK("From S to R:", `${EQ0(b)} across and ${EQ0(c)} up`, key) + PLK("So PQRS is always a", "parallelogram: PQ and SR are parallel and equal", key) + PLK(`Why use 2${a} and 2${b}, and not ${a} and ${b}?`, "the midpoints come out without fractions", key), why:"Letters stand for any numbers, so this is every quadrilateral at once. That is what a proof with coordinates can do and a drawing can’t." }); }
    const P = QDS[li][j], Mq = P.map((p, k) => midQ(p, P[(k + 1) % 4])), win = li ? [-7, 7, -6, 7] : [0, 11, 0, 10], g1 = gradQ(Mq[0], Mq[1]), g2 = gradQ(Mq[1], Mq[2]), z = { A:P[0], B:P[1], C:P[2], D:P[3] };
    return drawnQ("mid" + P.join("|"), { full:true, side:true, cc:"wsPl wsEqs", ask:`ABCD isn’t a special shape at all. Find the midpoint of each side, and join them up in order. What do you get?`, fig:() => GD(win, [{ poly:P, c:SHF, fill:.1, sw:2.4 }, dotsL(P, ["A", "B", "C", "D"])], 4.8), figKey:() => GD(win, [{ poly:P, c:SHF, fill:.1, sw:2.4 }, { poly:Mq, c:PLN.green, fill:.14, sw:2.6 }, dotsL(P, ["A", "B", "C", "D"]), dotsL(Mq, null, PLN.green)], 4.8),
      steps:(L_, key) => TQ(["Side", "Midpoint"], SD.map((s, k) => [`<b>${s}</b>`, { a:`${V4[k]}${PTH(Mq[k]).replace(/^<span class="nw eqn">/, '<span class="nw eqn">')}` }]), key, "miT") + PLK("Gradients of PQ and SR:", g1.d === 0 ? "both undefined" : `both ${rH(g1)}`, key) + PLK("Gradients of QR and PS:", g2.d === 0 ? "both undefined" : `both ${rH(g2)}`, key) + PLK("So PQRS is a", "parallelogram", key) + PLK("Draw a strange quadrilateral of your own on the back. Does it happen again?", "yes, every time", key), why:"Each side of PQRS is parallel to a diagonal of ABCD, and half as long. So opposite sides are parallel, whatever you start with." });
  }

  /* ---------- L: spot the mistake ---------- */
  function wMisS(level, i, o, used){ const F1 = onT("A") || onT("B"), S2 = "CDEFGHIJ".split("").some(onT), j = nth(used, "L" + level), f = F1 === S2 ? j % 2 === 0 : F1, it = freshIt(used, () => f ? fpMis(level) : spMis(level)); return it ? MIS(it, level) : null; }

  /* ---------- M: fluency ---------- */
  function wFluS(level, i, o, used){
    const p = [0, 1, 2].map(k => pair2(level, (A, B, dx, dy) => k === 2 ? isTrip(dx, dy) : gradQ(A, B).d <= 4)); if(p.some(z => !z)) return null; const e = tryQ(() => LVI[level] ? [[rnd(-4, 6), rnd(-4, 6)], [rnd(-3, 4), rnd(-3, 4)]] : [[rnd(1, 6), rnd(1, 6)], [rnd(3, 6), rnd(3, 6)]], ([A, M0]) => A[0] !== M0[0] && A[1] !== M0[1] && (LVI[level] || 2 * M0[0] > A[0] && 2 * M0[1] > A[1])), g = pick([rat(2, 1), rat(3, 4), rat(-1, 2), rat(-2, 3), rat(4, 1)]), s = tryQ(() => { const b = LVI[level] ? [rnd(-5, 2), rnd(-5, 2)] : [rnd(0, 3), rnd(0, 3)], d = [pick([1, 2, 3]), LVI[level] > 1 ? pick([-3, -2, -1, 1, 2, 3]) : pick([1, 2, 3])], k = pick([2, 3]), e = Math.random() < .5 ? 0 : pick([1, -1]); return [b, [b[0] + d[0], b[1] + d[1]], [b[0] + d[0] * k, b[1] + d[1] * k + e]]; }, z => gradQ(z[0], z[1]).v !== 1), sg = near0(gradQ(s[0], s[1]).v, gradQ(s[1], s[2]).v);
    const parts = [[`The midpoint of ${PTH(p[0][0])} and ${PTH(p[0][1])}`, PTH(midQ(...p[0]))], [`The gradient from ${PTH(p[1][0])} to ${PTH(p[1][1])}`, rH(gradQ(...p[1])), "xs"], [`How far is it from ${PTH(p[2][0])} to ${PTH(p[2][1])}?`, rootH(d2Q(...p[2])), "xs"], [`The midpoint is ${PTH(e[1])} and one end is ${PTH(e[0])}. The other end?`, PTH([2 * e[1][0] - e[0][0], 2 * e[1][1] - e[0][1]])], [`One side of a rectangle has a gradient of ${rH(g)}. The side next to it?`, rH(IR.perpR(g)), "xs"], [`Are ${s.map(PTH).join(", ")} in line?`, sg ? "yes" : "no", "xs"]];
    return drawnQ("fls" + p.join(), { full:true, cc:"wsFlu", ask:"Quick ones.", steps:(L_, key) => PARTS(parts, key, true), why:"" });
  }

  /* ---------- the page ---------- */
  const TYPES = [
    T_("A", "#0f766e", "#f0fdfa", 1, "Three questions", "Two points. How steep? Where is the middle? How far? Put the numbers into the three formulas. At Spicy, find the other end.", "A(1, 2), B(7, 10): 4⁄3, (4, 6) and 10", "How steep? Halfway? How far?", wThree, { max:6 }),
    T_("B", "#0369a1", "#f0f9ff", 1, "Where the formulas come from", "A table with two columns: first with numbers, then the same thing with x₁, y₁, x₂ and y₂.", "8 − 2 = 6 becomes x₂ − x₁", "First with numbers, then for any two points.", wWhyF, { max:2 }),
    T_("C", "#6d28d9", "#faf5ff", 1, "What sort of triangle?", "Square each side and compare: isosceles, right-angled, both or neither?", "20 + 5 = 25: right-angled", "Compare the squares.", wTriQ, { max:4 }),
    T_("D", "#be185d", "#fdf2f8", 1, "Is it really?", "It looks like a rectangle. Gradients and lengths settle it. At Spicy there is no picture.", "gradients ⅙ and −5: not a right angle", "Looking isn’t proving.", wIsIt, { max:6 }),
    T_("E", "#a21caf", "#fdf4ff", 1, "Finish the proof", "The calculations are done. Choose, or write, what each line shows.", "m of AB = m of DC, so AB ∥ DC", "What does each line show?", wProof, { max:4 }),
    T_("F", "#1d4ed8", "#eff6ff", 1, "Plan a proof", "Prove that ABCD is a rhombus. What will you work out? From Medium, use as few calculations as you can.", "a parallelogram: two midpoints", "What is enough?", wPlanP, { max:4 }),
    T_("G", "#b45309", "#fffbeb", 1, "Is it enough?", "“The diagonals are equal.” Does that prove a rectangle? Sort, say why, and sketch one that isn’t.", "a trapezium can have equal diagonals", "Would it still be true of another shape?", wEnough, { off:true, mix:true, max:3 }),
    T_("H", "#0e7490", "#ecfeff", 1, "The missing corner", "Three corners of a parallelogram: where is the fourth? Medium finishes a square, and Spicy finds all three places.", "the same step from A as from B to C", "The same step again.", wCorner, { max:4 }),
    T_("I", "#15803d", "#f0fdf4", 2, "In line, or not?", "Two gradients and a shared point. From Medium, find the number that puts a point on the line.", "gradients ½ and ⅗: it bends", "Nearly isn’t enough.", wInLine, { max:6 }),
    T_("J", "#c2410c", "#fff7ed", 1, "Equally far", "Two schools, two towers: which is closer, and where is it just as far to both? From Mild, find the equation of the boundary.", "halfway, and square to AB", "Where would you be in the middle?", wEqual, { max:4 }),
    T_("K", "#334155", "#f8fafc", 1, "Join the midpoints", "Start with any quadrilateral and join the midpoints of its sides. Something happens every time. Spicy proves it with letters.", "it is always a parallelogram", "What do you get?", wMidp, { off:true, max:2, tag:"a surprise", tagCls:"extra" }),
    T_("L", "#dc2626", "#fef2f2", 2, "Spot the mistake", "Someone’s claim to put right, about the sections that are ticked.", "“four equal sides, so it’s a square”", "What went wrong?", wMisS, { max:6 }),
    T_("M", "#a16207", "#fefce8", 1, "Fluency", "Six quick ones: a midpoint, a gradient, a distance, the other end, a right angle, three points.", "from (1, 2) to (4, 6): 5", "Quick ones.", wFluS, { max:6, off:true, tag:"extra", tagCls:"extra" })
  ];
  const onlyF1 = onlyOf("ABLM", "AB");
  function example(o){
    OPTS = o;
    if(onlyF1(TYPES)){ const A = [1, 2], B = [7, 10]; return exStrip(GD([0, 9, 0, 11], [{ poly:[A, [7, 2], B], open:true, c:"#94a3b8", sw:2, dash:"5 4" }, { poly:[A, B], open:true, c:SHF, sw:2.6 }, dotsL([A, B], ["A", "B"]), dotsL([[4, 6]], ["M"], PLN.green)], 4.4), `three questions about ${ABw(A, B)}`, [["How steep?", workG(A, B), "rise over run"], ["Halfway?", workMd(A, B), "the mean of each pair"], ["How far?", workD(A, B), "Pythagoras’ theorem"]]); }
    const z = { A:[0, 0], B:[6, 1], C:[5, 6], D:[-1, 5] }; return exStrip(GD([-2, 8, -1, 7], [{ poly:polyP(z), c:SHF, fill:.12, sw:2.4 }].concat(diagL(z), [dotsL(polyP(z), NMZ(z))]), 5), "is ABCD really a rectangle?", [["AB and DC", `both ${FR(1, 6)}`, "so AB ∥ DC"], ["BC and AD", "both −5", "so BC ∥ AD: it is a parallelogram"], ["At B", `${FR(1, 6)} × (−5) = −${FR(5, 6)}`, "not −1, so there is no right angle"], ["So", "it isn’t a rectangle", `check: ${NW(`AC<sup>2</sup> = 61`)}, but ${NW(`BD<sup>2</sup> = 65`)}`]]);
  }
  startPage({ title:"Shapes on the Plane", paper:"Shapes on the Plane", code:() => "Stage 5 · MA5\u2011LIN\u2011P\u201101 (Path)",
    types:TYPES, levels:LV_(["first quadrant, with a picture", "negative numbers", "exact lengths, and reasons to write", "no picture; work backwards"]), example,
    yourTurn:n => { const P = [["CD", "Draw a shape that looks like a square and isn’t one. Swap with a partner: can they prove it?"], ["AB", "Choose two points that are exactly 5 apart and not level with each other. How many can you find from (0, 0)?"], ["DEF", "Write the corners of a rhombus that has no level sides. Prove that it is one."], ["H", "Three corners are (0, 0), (4, 1) and (2, 5). Find the area of the triangle that the three new corners make."], ["J", "Choose three places. Where are you just as far from all three? How many places like that are there?"], ["I", "Write three points that nearly make a straight line. How could you tell that they don’t?"], ["FG", "What is the least you need to know to be sure that a shape is a square?"], ["K", "What shape do you have to start with to get a rectangle in the middle? What about a square?"], ["C", "Can a triangle with whole-number corners be equilateral? Try to make one."]], Q = P.filter(p => [...p[0]].some(onT)); return Q.length ? Q[n % Q.length][1] : P[0][1]; },
    api:{ IR, T:{} } });
