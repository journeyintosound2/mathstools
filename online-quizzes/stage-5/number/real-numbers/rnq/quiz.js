/* =====================================================================
   REAL NUMBERS: RATIONAL OR IRRATIONAL? — STUDENT QUIZZES (2026-12-12)   built file: do not edit
   ---------------------------------------------------------------------
   Source: tools/real-numbers-quiz/quiz-src.js + the teaching tool's maths,
   steps and board (tools/tool-shell/src/real-numbers.html), joined by
   tools/real-numbers-quiz/build.py. Fix the engine in the tool, then re-run
   build.py so the quiz draws exactly what the class saw.

   Four pages, one engine (window.RNQ.scope): Fraction to decimal · Decimal
   to fraction · Rational or irrational · Mixed (3 + 3 + 4). Each runs Sweet
   to Spicy. Sweet and Mild are the Stage 4 content (MA4-FRC-C-01: decimals
   that stop or loop, decimals that stop as fractions, the idea of an
   irrational number); Medium and Spicy add the Path (MA5-IND-P-02):
   recurring decimals as fractions, squeezing roots, exact lengths, proof.

   The card on the left is ONE question and ONE answer. The panel on the
   right is THE MODEL: the tool's own board for that question (the short
   division and the remainder dial, the place value chart or the tapes that
   shift and subtract, the number line), with Show me ▸ / ◀. Before checking
   it stops before the answer appears, so the student finishes the thinking;
   after checking it unlocks, and a wrong first answer plays it to the end.
   Sweet and Mild: beside the question. Medium: on request (recorded).
   Spicy: no model at all.

   Answers: a decimal box where the digits are typed and the repeating ones
   are TAPPED to put dots on them (0.1(6) typed also works); a fraction (top
   over bottom, a whole number box when it is more than 1); numbers; multiple
   choice; a sort into rational and irrational. Marking: only the FIRST check
   scores; Check again lets them fix it; an empty or unreadable check, or a
   nudge (the right digits with no dots, equal but not simplest, a longer
   block than needed) is free; Next on an unanswered question counts as
   wrong. Nothing typed is ever saved.
   ===================================================================== */
(() => {
"use strict";
const CFG = Object.assign({ scope:"mix", tool:"real-numbers-mixed-student-quiz", title:"Real Numbers: Mixed", short:"Mixed", mastery:"real-numbers-mixed" }, window.RNQ || {});
const QUIZ_N = 10;
const $ = id => document.getElementById(id);
const NS = "http://www.w3.org/2000/svg";
const reduceMotion = !!(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches);
const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
const lerp = (a, b, t) => a + (b - a) * t;
const ease = t => t < .5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
const seg = (p, a, b) => clamp((p - a) / (b - a), 0, 1);
const pick = a => a[Math.floor(Math.random() * a.length)];
const rnd = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
const WORD = ["no", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten", "eleven", "twelve"];
const word = n => WORD[n] || String(n);
const cap = s => s.charAt(0).toUpperCase() + s.slice(1);
const listAnd = a => a.length <= 1 ? a.join("") : a.slice(0, -1).join(", ") + " and " + a[a.length - 1];
const plural = (n, w) => n === 1 ? `one ${w}` : `${word(n)} ${w}s`;
const shuffle = a => { const b = a.slice(); for(let i = b.length - 1; i > 0; i--){ const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };
const wpick = list => { let t = 0; list.forEach(x => { t += x[1]; }); let r = Math.random() * t; for(const x of list){ r -= x[1]; if(r <= 0) return x[0]; } return list[list.length - 1][0]; };
const esc = s => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/"/g, "&quot;");
const empty = v => v == null || String(v).trim() === "";

/* the model's state: the shape the teaching tool's board expects */
const S = {
  step:1, pr:1, tw:null, q:null, R:null, speed:1, settle:0,
  set:{ tab:1, kind1:"mix", kind2:"mix", kind3:"mix", den:"12", rep:"dot", dial:true, why:true, check:true, pct:false, pct4:false, proof:false, mis:false }
};
const S4 = false;
const pctOn = () => S.set.pct;
const genSet = () => ({ s4:false, den:S.set.den });
let MQ = null;                       /* the item whose model is on the board */
let qKey = 0;

/* =====================================================================
   HIDING THE ANSWER — the tool passes its step words through HIDE
   (the model stops before any step that shows the answer, so a mask is
   only needed where a question asks for something the earlier words say)
   ===================================================================== */
function HIDE(k, s){
  const it = MQ; if(!it || it.settled) return s;
  const i = k.indexOf(":"), kind = i < 0 ? k : k.slice(0, i), id = i < 0 ? "" : k.slice(i + 1), m = it.mask || {};
  if((kind === "tip" || kind === "t") && m[kind] && m[kind][id] != null) return m[kind][id];
  return s;
}

/* =====================================================================
   THE TEACHING TOOL'S MATHS, STEPS AND BOARD (copied by build.py)
   ===================================================================== */
  /* =====================================================================
     MATHS ("maths" section: a quiz or worksheet can cut from here)
     Tab 1: a fraction p/q as a short division; every remainder is kept, so the
     decimal is exact (it stops, or a remainder comes back and the digits loop).
     Tab 2: a decimal w.a(b) (b repeats) as a fraction, by shifting and subtracting.
     Tab 3: square roots by squeezing (exact BigInt squares), π, and a sort.
     ===================================================================== */
  const gcd = (a, b) => { a = Math.abs(a); b = Math.abs(b); while(b){ const t = a % b; a = b; b = t; } return a; };
  function primesOf(n){ const out = []; n = Math.abs(n); for(let p = 2; p * p <= n; p++) while(n % p === 0){ out.push(p); n /= p; } if(n > 1) out.push(n); return out; }
  const only25 = q => primesOf(q).every(p => p === 2 || p === 5);
  /* the short division of p by q: whole part digit by digit, then the decimal digits until the
     remainder is 0 (it stops) or a remainder comes back (it loops) */
  function longDiv(p, q){
    const pd = String(p).split("").map(Number), wsteps = [];
    let c = 0;
    pd.forEach(d => { const cin = c, v = c * 10 + d, qd = Math.floor(v / q); c = v % q; wsteps.push({ cin, d, v, qd, cout:c }); });
    const r0 = c, ds = [], seen = new Map();
    let end = r0 === 0 ? "whole" : null, loopAt = -1, r = r0;
    if(r0 !== 0){
      seen.set(r0, 0);
      while(ds.length < 60){
        const v = r * 10, d = Math.floor(v / q), ro = v % q;
        ds.push({ rin:r, v, d, rout:ro });
        if(ro === 0){ end = "stop"; break; }
        if(seen.has(ro)){ end = "loop"; loopAt = seen.get(ro); break; }
        seen.set(ro, ds.length);
        r = ro;
      }
    }
    const D = ds.map(x => String(x.d)).join("");
    const w = String(Math.floor(p / q));
    const dec = end === "loop" ? { w, pre:D.slice(0, loopAt), blk:D.slice(loopAt) } : { w, pre:D, blk:"" };
    return { p, q, w:Math.floor(p / q), wsteps, r0, ds, end, loopAt, period:end === "loop" ? ds.length - loopAt : 0, dec };
  }
  /* a decimal {w, pre, blk} written out to n places after the point (the block repeated) */
  function digitsOf(dec, n){
    let s = dec.pre;
    if(dec.blk) while(s.length < n) s += dec.blk;
    return s.slice(0, n);
  }
  const decText = (dec, rep) => {
    const neg = dec.neg ? "−" : "";
    if(!dec.blk) return neg + dec.w + (dec.pre ? "." + dec.pre : "");
    return neg + dec.w + "." + dec.pre + (rep === "bar" ? dec.blk.split("").map(c => c + "̅").join("") :
      dec.blk.length === 1 ? dec.blk + "̇" : dec.blk[0] + "̇" + dec.blk.slice(1, -1) + dec.blk.slice(-1) + "̇");
  };
  /* ×100 (a percentage) moves the digits two places */
  function pctOf(p, q){ const L = longDiv(100 * p, q); return L.dec; }
  /* tab 2: x = w.a(b) as a fraction. s non-repeating places, t repeating places. */
  function fracOfDec(w, a, b){
    const s = a.length, t = b.length;
    if(!t){ const N = Number(String(w) + a), D = Math.pow(10, s); return { N, D, s, t, M1:1, M2:D }; }
    const big = Number(String(w) + a + b), small = Number(String(w) + a);
    const M1 = Math.pow(10, s), M2 = Math.pow(10, s + t);
    return { N:big - small, D:M2 - M1, s, t, M1, M2 };
  }
  /* exact square roots to k places (BigInt) */
  function isqrtB(n){ if(n < 2n) return n; let x = BigInt(Math.floor(Math.sqrt(Number(n)))); while(x * x > n) x--; while((x + 1n) * (x + 1n) <= n) x++; return x; }
  function sqrtScaled(n, k){ return isqrtB(BigInt(n) * 10n ** BigInt(2 * k)); }   /* floor(√n × 10^k) */
  const scaledStr = (v, k) => { const s = v.toString().padStart(k + 1, "0"); return k ? s.slice(0, s.length - k) + "." + s.slice(s.length - k) : s; };
  const trimZ = s => s.includes(".") ? s.replace(/0+$/, "").replace(/\.$/, "") : s;
  function sqrtDigits(n, k){ return scaledStr(sqrtScaled(n, k), k); }
  /* the squeeze at k decimal places: lo ≤ √n < hi, with the exact squares */
  function squeeze(n, k){
    const L = sqrtScaled(n, k), H = L + 1n;
    return { k, lo:scaledStr(L, k), hi:scaledStr(H, k), loV:Number(L) / Math.pow(10, k), hiV:Number(H) / Math.pow(10, k),
      lo2:trimZ(scaledStr(L * L, 2 * k)), hi2:trimZ(scaledStr(H * H, 2 * k)) };
  }
  const isSquare = n => { const r = Math.round(Math.sqrt(n)); return r * r === n; };
  /* a rectangle a by b whose diagonal is √n (a ≥ b ≥ 1, small enough to draw the big square) */
  const ABS = { 2:[1, 1], 5:[2, 1], 8:[2, 2], 10:[3, 1], 13:[3, 2], 17:[4, 1] };
  const PI_D = "3.14159265358979323846264338327950288";
  const PI = Math.PI;

  /* ---------------- the numbers to sort (tab 3) ---------------- */
  /* t: plain text, h: html, m: svg tokens, v: value, rat, dec: the decimal, why */
  const SORTPOOL = [
    { f:"int", t:"−2", bfr:["−2", "1"], v:-2, rat:true, dec:{ w:"−2", pre:"", blk:"" }, why:"A whole number is a fraction: −2 = −2/1." },
    { f:"int", t:"4", bfr:["4", "1"], v:4, rat:true, dec:{ w:"4", pre:"", blk:"" }, why:"A whole number is a fraction: 4 = 4/1." },
    { f:"term", t:"0.75", bfr:["3", "4"], v:.75, rat:true, dec:{ w:"0", pre:"75", blk:"" }, why:"It stops: 0.75 = 75/100 = 3/4." },
    { f:"term", t:"−1.5", bfr:["−3", "2"], v:-1.5, rat:true, dec:{ w:"−1", pre:"5", blk:"" }, why:"It stops: −1.5 = −3/2." },
    { f:"term", t:"2.25", bfr:["9", "4"], v:2.25, rat:true, dec:{ w:"2", pre:"25", blk:"" }, why:"It stops: 2.25 = 9/4." },
    { f:"frac", fr:[2, 3], v:2 / 3, rat:true, dec:{ w:"0", pre:"", blk:"6" }, why:"A fraction: its decimal loops, 0.666…" },
    { f:"frac", fr:[5, 11], v:5 / 11, rat:true, dec:{ w:"0", pre:"", blk:"45" }, why:"A fraction: its decimal loops, 0.4545…" },
    { f:"frac", fr:[7, 4], v:1.75, rat:true, dec:{ w:"1", pre:"75", blk:"" }, why:"A fraction: its decimal stops, 1.75." },
    { f:"frac", fr:[1, 6], v:1 / 6, rat:true, dec:{ w:"0", pre:"1", blk:"6" }, why:"A fraction: its decimal loops, 0.1666…" },
    { f:"rec", rd:{ w:"0", pre:"", blk:"45" }, bfr:["5", "11"], v:5 / 11, rat:true, dec:{ w:"0", pre:"", blk:"45" }, why:"It loops, so it is a fraction: 5/11." },
    { f:"rec", rd:{ w:"1", pre:"", blk:"3" }, bfr:["4", "3"], v:4 / 3, rat:true, dec:{ w:"1", pre:"", blk:"3" }, why:"It loops, so it is a fraction: 4/3." },
    { f:"sq", rad:"9", v:3, rat:true, dec:{ w:"3", pre:"", blk:"" }, why:"9 is a square number: √9 = 3 exactly." },
    { f:"sq", rad:"16", v:4, rat:true, dec:{ w:"4", pre:"", blk:"" }, why:"16 is a square number: √16 = 4 exactly." },
    { f:"sq", rad:"0.25", v:.5, rat:true, dec:{ w:"0", pre:"5", blk:"" }, why:"0.5 × 0.5 = 0.25, so √0.25 = 0.5 exactly." },
    { f:"cube", rad:"8", idx:"3", v:2, rat:true, dec:{ w:"2", pre:"", blk:"" }, why:"2 × 2 × 2 = 8, so ∛8 = 2 exactly." },
    { f:"pi7", fr:[22, 7], v:22 / 7, rat:true, dec:{ w:"3", pre:"", blk:"142857" }, why:"A fraction: its decimal loops. Close to π, but it is not π." },
    { f:"surd", rad:"2", v:Math.SQRT2, rat:false, dec:{ w:"1", pre:"41421356", blk:"", more:true }, why:"2 isn't a square number: the digits never stop or loop." },
    { f:"surd", rad:"3", v:Math.sqrt(3), rat:false, dec:{ w:"1", pre:"7320508", blk:"", more:true }, why:"3 isn't a square number: the digits never stop or loop." },
    { f:"surd", rad:"5", v:Math.sqrt(5), rat:false, dec:{ w:"2", pre:"2360679", blk:"", more:true }, why:"5 isn't a square number: the digits never stop or loop." },
    { f:"surd", rad:"7", v:Math.sqrt(7), rat:false, dec:{ w:"2", pre:"6457513", blk:"", more:true }, why:"7 isn't a square number: the digits never stop or loop." },
    { f:"surd", rad:"10", v:Math.sqrt(10), rat:false, dec:{ w:"3", pre:"1622776", blk:"", more:true }, why:"10 isn't a square number: the digits never stop or loop." },
    { f:"surd", rad:"12", v:Math.sqrt(12), rat:false, dec:{ w:"3", pre:"4641016", blk:"", more:true }, why:"12 isn't a square number: the digits never stop or loop." },
    { f:"cube", rad:"2", idx:"3", v:Math.cbrt(2), rat:false, dec:{ w:"1", pre:"2599210", blk:"", more:true }, why:"2 isn't a cube number: the digits never stop or loop." },
    { f:"pi", t:"π", v:PI, rat:false, dec:{ w:"3", pre:"1415926", blk:"", more:true }, why:"π's digits never stop or loop (proved in 1761)." },
    { f:"pi", fr:["π", "2"], v:PI / 2, rat:false, dec:{ w:"1", pre:"5707963", blk:"", more:true }, why:"Half of π: its digits never stop or loop either." },
    { f:"pat", t:"0.1010010001…", v:.1010010001, rat:false, dec:{ w:"0", pre:"1010010001", blk:"", more:true }, why:"A pattern, but no repeating block: the gaps between the 1s keep growing." },
    { f:"nsurd", rad:"2", neg:true, v:-Math.SQRT2, rat:false, dec:{ w:"−1", pre:"41421356", blk:"", more:true }, why:"−√2: the digits never stop or loop." }
  ];
  const sortKey = c => c.t || (c.fr ? c.fr.join("/") : c.rad ? (c.neg ? "−" : "") + (c.idx ? "∛" : "√") + c.rad : c.rd ? decText(c.rd) : "?");
  function makeSort(){
    for(let tries = 0; tries < 400; tries++){
      const nRat = rnd(2, 4), rats = shuffle(SORTPOOL.filter(c => c.rat)), irr = shuffle(SORTPOOL.filter(c => !c.rat));
      const out = [], fams = new Set();
      const take = (list, n) => { for(const c of list){ if(out.length >= 6 || n <= 0) break; if(fams.has(c.f) && c.f !== "surd") continue; if(out.some(o => Math.abs(o.v - c.v) < .3)) continue; out.push(c); fams.add(c.f); n--; } };
      take(rats, nRat); take(irr, 6 - out.length);
      if(out.length !== 6) continue;
      const lo = Math.min(...out.map(c => c.v)), hi = Math.max(...out.map(c => c.v));
      if(hi - lo > 5.2 || hi - lo < 2) continue;
      if(out.filter(c => c.rat).length < 2 || out.filter(c => !c.rat).length < 2) continue;
      return shuffle(out).map(c => SORTPOOL.indexOf(c));
    }
    return [11, 16, 5, 23, 2, 18];
  }

  /* ---------------- making questions ---------------- */
  const DENS = {
    "12":{ end:[2, 4, 5, 8, 10], loop:[3, 7, 9, 11], later:[6, 12] },
    "20":{ end:[2, 4, 5, 8, 10, 16, 20], loop:[3, 7, 9, 11, 13, 17, 19], later:[6, 12, 14, 15, 18] },
    "25":{ end:[2, 4, 5, 8, 10, 16, 20, 25], loop:[3, 7, 9, 11, 13, 17, 19, 21, 23], later:[6, 12, 14, 15, 18, 22, 24] }
  };
  const coprimeTo = (q, lo, hi) => { const c = []; for(let p = lo; p <= hi; p++) if(gcd(p, q) === 1) c.push(p); return c; };
  const KINDS = {
    1:[["mix", "A mix"], ["end", "Decimals that stop"], ["loop", "Decimals that loop at once"], ["later", "Decimals that loop after a start"], ["big", "More than 1 (like 22/7)"]],
    2:[["mix", "A mix"], ["end", "Decimals that stop"], ["loop", "Recurring decimals (Path)"], ["later", "Recurring after a start (Path)"], ["nine", "Is 0.999… = 1? (Path)"]],
    3:[["mix", "A mix"], ["root2", "√2, drawn exactly"], ["root", "A square root: where is it?"], ["pi", "Where is π?"], ["sort", "Rational or irrational? Sort them"]]
  };
  const KINDS4 = { 1:["end", "loop", "later", "big"], 2:["end"], 3:["root2", "root", "pi", "sort"] };
  const SHORT = { end:"stops", loop:"loops", later:"loops later", big:"more than 1", nine:"0.999…", root2:"√2", root:"square root", pi:"π", sort:"sort" };
  function makeQ(set, tab, kind){
    if(kind === "mix"){
      const ks = set.s4 ? KINDS4[tab] : KINDS[tab].map(k => k[0]).filter(k => k !== "mix");
      kind = tab === 1 ? wpick([["end", 3], ["loop", 3], ["later", 2.5], ["big", 1.5]]) :
        tab === 2 ? (set.s4 ? "end" : wpick([["end", 2.5], ["loop", 3], ["later", 2.5], ["nine", 1]])) :
        wpick([["root2", 2], ["root", 3], ["pi", 2], ["sort", 2.5]]);
      if(!ks.includes(kind)) kind = ks[0];
    }
    if(tab === 1){
      const D = DENS[set.den] || DENS["12"];
      if(kind === "big"){
        const q = pick(D.end.concat(D.loop, D.later).filter(x => x > 2 && x <= 12)), r = pick(coprimeTo(q, 1, q - 1)), w = rnd(1, q <= 4 ? 4 : 3);
        return { tab:1, kind, p:w * q + r, q };
      }
      const q = pick(D[kind] || D.end), p = pick(coprimeTo(q, 1, q - 1));
      return { tab:1, kind, p, q };
    }
    if(tab === 2){
      if(kind === "end"){
        const q = wpick([[4, 3], [5, 2], [8, 3], [20, 2], [25, 2], [40, 1.5], [16, 1], [50, 1], [125, .6]]), p = pick(coprimeTo(q, 1, q - 1));
        const L = longDiv(p, q), w = Math.random() < .22 ? rnd(1, 3) : 0;
        if(L.dec.pre.length > 4) return makeQ(set, tab, kind);
        return { tab:2, kind, w, a:L.dec.pre, b:"" };
      }
      if(kind === "loop"){
        const q = wpick([[3, 2.5], [9, 3], [11, 3], [33, 2], [27, 1.5], [37, 1.2], [99, 1], [7, .6], [13, .4]]), p = pick(coprimeTo(q, 1, q - 1));
        const L = longDiv(p, q), w = Math.random() < .18 ? rnd(1, 2) : 0;
        if(L.dec.pre || !L.dec.blk) return makeQ(set, tab, kind);
        return { tab:2, kind, w, a:"", b:L.dec.blk };
      }
      if(kind === "later"){
        const q = wpick([[6, 3], [12, 2.5], [15, 2], [18, 2], [22, 2], [30, 1.5], [36, 1], [45, 1], [44, .8]]), p = pick(coprimeTo(q, 1, q - 1));
        const L = longDiv(p, q);
        if(!L.dec.pre || !L.dec.blk || L.dec.pre.length > 2 || L.dec.blk.length > 2) return makeQ(set, tab, kind);
        return { tab:2, kind, w:0, a:L.dec.pre, b:L.dec.blk };
      }
      const n = wpick([[{ w:0, a:"", b:"9" }, 6], [{ w:0, a:"3", b:"9" }, 1.4], [{ w:2, a:"", b:"9" }, 1.4], [{ w:0, a:"4", b:"9" }, 1.2]]);
      return Object.assign({ tab:2, kind:"nine" }, n);
    }
    if(kind === "root2") return { tab:3, kind, n:2 };
    if(kind === "root"){
      const n = Math.random() < .5 ? pick([5, 8, 10, 13, 17]) : pick([3, 6, 7, 11, 12, 15, 19, 20, 24, 30, 40, 50]);
      return { tab:3, kind, n };
    }
    if(kind === "pi") return { tab:3, kind };
    return { tab:3, kind:"sort", cards:makeSort() };
  }
  /* is a question one the tool can draw? (used for Your own) */
  function okQ(q){
    if(q.tab === 1){
      if(!(q.q >= 2 && q.q <= 30)) return { ok:false, why:"den" };
      if(!(q.p >= 1) || q.p > q.q * 99) return { ok:false, why:"num" };
      if(q.p % q.q === 0) return { ok:false, why:"whole" };
      const L = longDiv(q.p, q.q);
      if(L.ds.length > 28) return { ok:false, why:"long" };
      if(String(q.p).length > 3) return { ok:false, why:"num" };
      return { ok:true };
    }
    if(q.tab === 2){
      if(q.a.length > 4 || q.b.length > 6 || q.a.length + q.b.length > 8) return { ok:false, why:"long" };
      if(!q.a && !q.b) return { ok:false, why:"whole" };
      if(q.w > 999) return { ok:false, why:"big" };
      if(q.b && /^0+$/.test(q.b)) return { ok:false, why:"zero" };
      return { ok:true };
    }
    if(q.kind === "root" || q.kind === "root2"){
      if(!(q.n >= 2 && q.n <= 99)) return { ok:false, why:"range" };
      if(isSquare(q.n)) return { ok:false, why:"square" };
      return { ok:true };
    }
    return { ok:true };
  }
  /* everything the steps and the board need, worked out once */
  function derive(q){
    if(q.tab === 1){
      const L = longDiv(q.p, q.q), g = gcd(q.p, q.q), ps = q.p / g, qs = q.q / g, pr = primesOf(qs);
      const n2 = pr.filter(x => x === 2).length, n5 = pr.filter(x => x === 5).length, term = only25(qs);
      const k = Math.max(n2, n5), add = term ? Array(k - n2).fill(2).concat(Array(k - n5).fill(5)) : [];
      const m = term ? Math.pow(10, k) / qs : 0;
      return Object.assign(L, { g, ps, qs, pr, term, tens:term ? { k, add, m, top:ps * m, bot:Math.pow(10, k) } : null, pct:pctOf(q.p, q.q) });
    }
    if(q.tab === 2){
      const F = fracOfDec(q.w, q.a, q.b), g = gcd(F.N, F.D), n = F.N / g, d = F.D / g;
      const x = { w:String(q.w), pre:q.a, blk:q.b };
      const L = d > 1 ? longDiv(n, d) : null;
      return Object.assign(F, { x, g, n, d, L, whole:d === 1, mixedW:Math.floor(n / d), mixedN:n % d });
    }
    if(q.kind === "root" || q.kind === "root2"){
      const n = q.n, a0 = Math.floor(Math.sqrt(n));
      const lv = [1, 2, 3, 4].map(k => squeeze(n, k));
      return { n, val:Math.sqrt(n), a0, lv, ab:ABS[n] || null, digits:sqrtDigits(n, 11) };
    }
    if(q.kind === "pi") return { val:PI, lv:[1, 2, 3].map(k => { const f = Math.pow(10, k), lo = Math.floor(PI * f) / f; return { k, lo:lo.toFixed(k), hi:(lo + 1 / f).toFixed(k), loV:lo, hiV:lo + 1 / f }; }) };
    const cards = q.cards.map(i => SORTPOOL[i]);
    return { cards, lo:Math.min(...cards.map(c => c.v)), hi:Math.max(...cards.map(c => c.v)) };
  }


  /* ---------------- maths as HTML ---------------- */
  const LV = l => `<i class="lv">${l}</i>`;
  const hf = (n, d, cls) => `<span class="fr${cls ? " " + cls : ""}"><span class="fn">${n}</span><span class="fd">${d}</span></span>`;
  const MX = h => `<span class="mx">${h}</span>`;
  const RAD = (x, idx) => `<span class="rad">${idx ? `<span class="rix">${idx}</span>` : ""}<svg class="rsv" viewBox="0 0 10 24" preserveAspectRatio="none" aria-hidden="true"><path d="M.6 14.5 2.6 13 5.4 22.5 9.6 .9"/></svg><span class="rx">${x}</span></span>`;
  const neg = s => String(s).replace(/^-/, "−");
  /* a decimal with dots (or a bar) over the digits that repeat */
  function RD(dec, opt){
    opt = opt || {};
    const rep = opt.rep || S.set.rep, more = dec.more || opt.more;
    let h = `<span class="dcm">${neg(dec.w)}`;
    if(dec.pre || dec.blk) h += ".";
    h += dec.pre;
    if(dec.blk){
      if(opt.spell){ const n = opt.spell; let s = ""; while(s.length < n) s += dec.blk; h += `<span class="rb">${s.slice(0, n)}</span>…`; }
      else if(rep === "bar") h += `<span class="vb">${dec.blk}</span>`;
      else if(dec.blk.length === 1) h += `<span class="rd">${dec.blk}</span>`;
      else h += `<span class="rd">${dec.blk[0]}</span>${dec.blk.slice(1, -1)}<span class="rd">${dec.blk.slice(-1)}</span>`;
    }
    if(more) h += "…";
    return h + `</span>`;
  }
  const decTxt = dec => decText(dec, S.set.rep) + (dec.more ? "…" : "");
  /* a number to sort, as HTML */
  function cardH(c){
    if(c.t) return c.t;
    if(c.fr) return hf(c.fr[0], c.fr[1]);
    if(c.rd) return RD(c.rd);
    if(c.rad) return (c.neg ? "−" : "") + RAD(c.rad, c.idx);
    return "?";
  }
  const thou = n => { const s = String(n); return s.length > 4 ? s.replace(/\B(?=(\d{3})+(?!\d))/g, " ") : s; };
  const mlab = m => m === 1 ? LV("x") : `${thou(m)}${LV("x")}`;
  const mlabT = m => m === 1 ? "x" : `${thou(m)}x`;
  function qText(q){
    if(q.tab === 1) return `${q.p}/${q.q}`;
    if(q.tab === 2) return decText({ w:String(q.w), pre:q.a, blk:q.b });
    if(q.kind === "pi") return "π";
    if(q.kind === "sort") return "sort: " + q.cards.map(i => sortKey(SORTPOOL[i])).join(", ");
    return "√" + q.n;
  }
  function qH(q){
    if(q.tab === 1) return hf(q.p, q.q);
    if(q.tab === 2) return RD({ w:String(q.w), pre:q.a, blk:q.b });
    if(q.kind === "pi") return "π";
    if(q.kind === "sort") return q.cards.map(i => `<span class="sc">${cardH(SORTPOOL[i])}</span>`).join("");
    return RAD(q.n);
  }
  /* the answer, written as it ends up */
  function ansH(q, R){
    if(q.tab === 1) return RD(R.dec);
    if(q.tab === 2){
      if(R.whole) return String(R.n);
      if(R.n > R.d) return `${hf(R.n, R.d)} = ${R.mixedW}${hf(R.mixedN, R.d, "sm")}`;
      return hf(R.n, R.d);
    }
    if(q.kind === "pi") return "π ≈ 3.14159…";
    if(q.kind === "sort") return "";
    return `${RAD(R.n)} ≈ ${R.lv[2].lo}…`;
  }

  /* =====================================================================
     THE STEPS
     ===================================================================== */
  let ST = [], IDX = {};
  function buildSteps(){
    const q = S.q, R = S.R, k = q.kind, ids = ["card"];
    if(q.tab === 1){
      ids.push("share", "whole");
      const n = R.ds.length;
      ids.push("d1"); if(n >= 2) ids.push("d2"); if(n >= 3) ids.push("more");
      if(R.end === "stop"){ ids.push("stop"); if(S.set.why) ids.push("tens"); }
      else { ids.push("back", "dots"); if(S.set.why) ids.push("why"); }
      if(pctOn()) ids.push("pct");
    } else if(q.tab === 2){
      if(k === "end"){ ids.push("place", "over"); if(R.g > 1) ids.push("simp"); }
      else {
        ids.push("x", "block");
        if(R.s > 0) ids.push("first");
        ids.push("shift", "line", "sub", "solve");
        if(R.g > 1 && !R.whole) ids.push("simp");
        if(k === "nine") ids.push("gap");
      }
      if(S.set.check && !R.whole) ids.push("check");
      if(k === "end" && pctOn()) ids.push("pct");
    } else {
      if(k === "root" || k === "root2"){
        ids.push("line");
        if(R.ab) ids.push("big", "tilt", "diag", "swing"); else ids.push("between");
        ids.push("z1", "z2"); if(R.ab) ids.push("z3");
        ids.push("more");
        if(S.set.proof && !S4 && k === "root2") ids.push("never");
      } else if(k === "pi") ids.push("line", "roll", "z1", "z2", "frac", "z3");
      else { ids.push("cards"); R.cards.forEach((c, i) => ids.push("c" + (i + 1))); ids.push("all"); }
    }
    if(S.set.mis && misOf(q, R)) ids.push("mis");
    if(!(q.tab === 3 && k === "sort")) ids.push("ans");
    IDX = {}; ids.forEach((id, i) => { IDX[id] = i; });
    ST = ids.map(id => { const t = stepText(id); t.tip = HIDE("tip:" + id, t.tip); t.t = HIDE("t:" + id, t.t); return Object.assign({ id }, t); });
  }
  const lastStep = () => ST.length - 1;
  function stepA(id, a, b){
    const i = IDX[id]; if(i == null) return 0;
    if(S.step > i) return 1;
    if(S.step < i) return 0;
    return seg(S.pr, a == null ? 0 : a, b == null ? 1 : b);
  }
  const introM = () => S.step === 0 ? 0 : S.step === 1 ? S.pr : 1;

  /* the tempting mistake for a question (or null) */
  function misOf(q, R){
    if(q.tab === 1){
      if(R.end === "loop"){ const n = Math.max(8, R.dec.pre.length + R.dec.blk.length + 2), s = R.dec.w + "." + digitsOf(R.dec, n + 1), v = Number(s);
        const r = (Math.round(v * Math.pow(10, n)) / Math.pow(10, n)).toFixed(n); return { h:r, t:r, say:"A calculator shows " + r + ". It ran out of room, so it rounded the last digit: the real digits go on forever." }; }
      return { h:`${q.p}.${q.q}`, t:`${q.p}.${q.q}`, say:`${q.p}/${q.q} is not ${q.p}.${q.q}: the fraction bar means divide, ${q.p} ÷ ${q.q}.` };
    }
    if(q.tab === 2){
      if(q.kind === "end"){ const D = Math.pow(10, Math.max(1, q.a.length - 1)); return { h:hf(thou(R.N), thou(D)), t:`${R.N}/${D}`, say:`Count the places: the last digit is in the ${PLACE[q.a.length]} column, so it is over ${thou(R.D)}, not ${thou(D)}.` }; }
      if(q.b.length >= 2) return { h:`${mlab(R.M1 * 10)} = …`, t:"×10", say:`×10 moves the digits only 1 place: the block has ${q.b.length} digits, so the tails would not line up.` };
      return { h:hf(q.b, "10"), t:`${q.b}/10`, say:`${decTxt(R.x)} is not ${q.b}/10 = 0.${q.b}: that decimal stops, and this one never does.` };
    }
    if(q.kind === "root2" || q.kind === "root"){ const L = R.lv[2]; return { h:`${L.lo}² = ${L.lo2}`, t:L.lo, say:`${L.lo} is close, but ${L.lo}² = ${L.lo2}, not ${R.n}. No decimal that stops squares to exactly ${R.n}.` }; }
    if(q.kind === "pi") return null;
    return null;
  }
  const PLACE = ["ones", "tenths", "hundredths", "thousandths", "ten-thousandths", "hundred-thousandths"];
  const PLACEU = ["", "10", "100", "1000", "10 000", "100 000"];

  /* ---------------- the words ---------------- */
  const remList = (ds, a, b) => ds.slice(a, b).map(d => `${d.v} ÷ ${S.q.q} = ${d.d} r ${d.rout}`).join(", ");
  function stepText(id){
    const q = S.q, R = S.R, k = q.kind;
    if(id === "card") return { t:"The question", tip:"" };
    if(q.tab === 1){
      const P = q.p, Q = q.q, D = R.ds;
      switch(id){
        case "share": return { t:"A fraction is a division", tip:`${MX(hf(P, Q))} means ${MX(`${P} ÷ ${Q}`)}: share ${P} equally into ${Q} parts.`, dur:1500 };
        case "whole": return R.w === 0 ?
          { t:"Whole ones first", tip:`${Q} into ${P} won't go: write 0 and the point. ${P} is left over: the first <b class="rm">remainder</b>.`, dur:1700 } :
          { t:"Whole ones first", tip:`${Q} into ${P} goes ${R.w} times, with ${R.r0} left over: the first <b class="rm">remainder</b>.`, dur:1900 };
        case "d1": return { t:"Tenths", tip:`${R.r0} left over is ${D[0].v} tenths. ${MX(`${D[0].v} ÷ ${Q} = ${D[0].d}`)}, remainder ${D[0].rout}.`, dur:1600 };
        case "d2": return { t:"Hundredths", tip:`${D[1].rin} left over is ${D[1].v} hundredths. ${MX(`${D[1].v} ÷ ${Q} = ${D[1].d}`)}, remainder ${D[1].rout}.`, dur:1600 };
        case "more": { const m = D.length - 2; return { t:"Keep sharing", tip:`Each remainder × 10 is the next amount to share: ${D.slice(2, Math.min(D.length, 6)).map(d => MX(`${d.v} ÷ ${S.q.q} = ${d.d} r ${d.rout}`)).join(", ")}${D.length > 6 ? ", …" : "."}`, dur:Math.min(9000, 700 + 800 * m) }; }
        case "stop": return { t:"Remainder 0: it stops", tip:`Nothing is left over, so the division is finished. ${MX(`${hf(P, Q)} = ${RD(R.dec)}`)} is a <b>terminating</b> decimal.`, dur:1500 };
        case "back": { const r = D[D.length - 1].rout, first = R.loopAt === 0;
          return { t:"A remainder comes back", tip:`Remainder ${r} again! From here the same divisions happen again, so ${first ? `the digits ${R.dec.blk}` : `${R.dec.blk.length === 1 ? "the" : "the digits"} ${R.dec.blk}`} repeat forever${first ? "" : ` (the ${R.dec.pre} before ${R.dec.blk.length === 1 ? "it" : "them"} never comes back)`}.`, dur:2000 }; }
        case "dots": return { t:"Dot notation", tip:S.set.rep === "bar" ?
          `Draw a bar over the digits that repeat: ${MX(RD(R.dec))} means ${MX(RD(R.dec, { spell:R.dec.blk.length * 2 + 1 }))} forever. It is a <b>recurring</b> decimal.` :
          `Put a dot over the first and last digits that repeat: ${MX(RD(R.dec))} means ${MX(RD(R.dec, { spell:Math.max(6, R.dec.blk.length * 2 + 1) }))} forever. A <b>recurring</b> decimal.`, dur:1500 };
        case "why": { const used = new Set(D.map(d => d.rin)).size;
          return { t:"It had to stop or loop", tip:`Dividing by ${Q} can only leave ${Q === 2 ? "0 or 1" : `0, 1, … ${Q - 1}`}. That is just ${Q - 1} remainders that aren't 0, so within ${Q - 1} steps one had to come back. ${only25(R.qs) ? "" : `And ${R.qs} isn't made of 2s and 5s, so it never reaches 0.`}${used === Q - 1 ? ` This one used all ${Q - 1}.` : ""}`, dur:1800 }; }
        case "tens": { const T = R.tens, ps = R.pr.length ? R.pr.join(" × ") : "1";
          return { t:"Why it stops: 2s and 5s", tip:`${R.qs} = ${ps}.${T.add.length ? ` × ${T.add.join(" × ")} makes ${thou(T.bot)}` : ""}, so ${MX(`${hf(R.ps, R.qs)} = ${hf(thou(T.top), thou(T.bot))}`)}. A denominator made of only 2s and 5s makes a decimal that stops.`, dur:2000 }; }
        case "pct": return { t:"As a percentage", tip:`× 100: the digits move two places. ${MX(`${RD(R.dec)} = ${RD(R.pct)}%`)}`, dur:1400 };
        case "mis": { const M = misOf(q, R); return { t:"A tempting mistake", tip:M.say, dur:1500 }; }
        case "ans": return { t:"The answer", tip:`${MX(`${hf(P, Q)} = ${RD(R.dec)}`)}: a ${R.end === "stop" ? "terminating" : "recurring"} decimal. It came from a fraction, so it is <b>rational</b>.`, dur:1300 };
      }
    }
    if(q.tab === 2){
      const X = RD(R.x), sp = R.x.w + "." + digitsOf(R.x, 8) + "…";
      switch(id){
        case "place": return { t:"Place value", tip:`The last digit, ${q.a.slice(-1)}, is in the ${PLACE[q.a.length]} column.`, dur:1500 };
        case "over": return { t:cap(PLACE[q.a.length]), tip:`So ${MX(X)} is ${thou(R.N)} ${PLACE[q.a.length]}: ${MX(hf(thou(R.N), thou(R.D)))}.`, dur:1700 };
        case "simp": { const F = factorsPair(R.N, R.D);
          return { t:"Simplest form", tip:`${MX(`${thou(R.N)} = ${F.topT}`)} and ${MX(`${thou(R.D)} = ${F.botT}`)}. A factor on top and the same one underneath make a pair, and a pair is 1: ${MX(hf(R.n, R.d))}.`, dur:2000 }; }
        case "x": return { t:"Call it x", tip:`Write the digits out: ${MX(`${LV("x")} = ${sp}`)}`, dur:1400 };
        case "block": return { t:"The repeating block", tip:`The block that repeats, ${q.b}, has ${plural(q.b.length, "digit")}.`, dur:1300 };
        case "first": return { t:"Move the start in front of the point", tip:`× ${R.M1} moves the ${q.a} (the part that doesn't repeat) in front of the point: ${MX(`${mlab(R.M1)} = ${shifted(R.x, R.s)}`)}`, dur:1800 };
        case "shift": { const by = R.M2 / R.M1;
          return { t:`Multiply by ${thou(by)}${R.s ? " again" : ""}`, tip:`× ${thou(by)} moves every digit ${plural(q.b.length, "place")} left (the point stays): ${MX(`${mlab(R.M2)} = ${shifted(R.x, R.s + R.t)}`)}`, dur:2000 }; }
        case "line": return { t:"Line up the tails", tip:`After the point, ${MX(mlab(R.M2))} and ${MX(mlab(R.M1))} have exactly the same digits, forever: every digit sits over its twin.`, dur:1800 };
        case "sub": return { t:"Subtract", tip:`${MX(`${mlab(R.M2)} − ${mlab(R.M1)} = ${mlab(R.M2 - R.M1)}`)}. The tails take away to 0 forever, so ${MX(`${mlab(R.M2 - R.M1)} = ${thou(R.N)}`)}.`, dur:2000 };
        case "solve": return { t:"Divide", tip:`${MX(`${LV("x")} = ${hf(thou(R.N), thou(R.D))}`)}${R.whole ? ` = ${R.n}` : ""}.`, dur:1300 };
        case "gap": return { t:"Is there a gap?", tip:`${q.a ? "" : "0.9 is 0.1 short of 1, 0.99 is 0.01 short, 0.999 is 0.001 short… "}The 9s never stop, so there is no gap: ${MX(X)} and ${MX(String(R.n / R.d))} are the same point on the line.`, dur:2400 };
        case "check": { const L = R.L; return { t:"Two ways, one answer", tip:`Divide back: ${MX(`${R.n} ÷ ${R.d} = ${RD(L.dec)}`)}, the same number.`, dur:2200 }; }
        case "pct": return { t:"As a percentage", tip:`× 100: ${MX(`${X} = ${RD(pctOf(R.n, R.d))}%`)}`, dur:1400 };
        case "mis": { const M = misOf(q, R); return { t:"A tempting mistake", tip:M.say, dur:1600 }; }
        case "ans": return q.kind === "nine" ?
          { t:"The answer", tip:`${MX(`${X} = ${ansH(q, R)}`)}. Two ways of writing the same number.`, dur:1300 } :
          { t:"The answer", tip:`${MX(`${X} = ${ansH(q, R)}`)}. A ${q.b ? "recurring" : "terminating"} decimal is a fraction, so it is <b>rational</b>.`, dur:1300 };
      }
    }
    /* tab 3 */
    if(k === "sort"){
      if(id === "cards") return { t:"Six real numbers", tip:"Each one is a point on the number line. Rational (a fraction: its decimal stops or loops) or irrational (never stops, never loops)?", dur:1500 };
      if(id === "all") return { t:"Every point is real", tip:"Rational and irrational numbers together fill the whole line: they are the <b>real numbers</b>.", dur:1600 };
      const c = R.cards[+id.slice(1) - 1];
      return { t:`Number ${id.slice(1)}`, tip:`${MX(c.f === "pat" || c.bfr ? cardH(c) : `${cardH(c)} = ${RD(c.dec)}`)}: ${c.why} <b class="${c.rat ? "ratW" : "irrW"}">${c.rat ? "Rational" : "Irrational"}</b>.`, dur:2200 };
    }
    if(k === "pi"){
      const L = R.lv;
      switch(id){
        case "line": return { t:"The number line", tip:"Every number is a point on the line. Where is π?", dur:1200 };
        case "roll": return { t:"Roll a circle", tip:`A circle 1 unit across rolls one full turn along the line. It travels its circumference, ${MX("π × 1 = π")}.`, dur:3200 };
        case "z1": return { t:"Zoom in × 10", tip:`π is between ${L[0].lo} and ${L[0].hi}.`, dur:2200 };
        case "z2": return { t:"Zoom in × 10", tip:`π is between ${L[1].lo} and ${L[1].hi}.`, dur:2200 };
        case "frac": return { t:"22/7 and 3.14", tip:`${MX(`${hf(22, 7)} = ${RD({ w:"3", pre:"", blk:"142857" })}`)} loops: a fraction, so rational, and it is not π. 3.14 stops: rational, and a little less than π.`, dur:1800 };
        case "z3": return { t:"Zoom in again", tip:`π is between ${L[2].lo} and ${L[2].hi}. 22/7 is out to the right. A calculator's π key shows 3.141592654: rounded, because π's digits never stop or loop.`, dur:2200 };
        case "ans": return { t:"The answer", tip:`π ≈ 3.14159…: a real number, and <b>irrational</b>. 22/7 and 3.14 are rational numbers close to it.`, dur:1300 };
      }
    }
    const n = R.n, lv = R.lv, ab = R.ab;
    const zt = i => `${MX(RAD(n))} is between ${lv[i].lo} and ${lv[i].hi}: ${MX(`${lv[i].lo}² = ${lv[i].lo2}`)} and ${MX(`${lv[i].hi}² = ${lv[i].hi2}`)}.`;
    switch(id){
      case "line": return { t:"The number line", tip:`Every number is a point on the line. Where is ${MX(RAD(n))}, the number that squares to ${n}?`, dur:1200 };
      case "big": { const s = ab[0] + ab[1]; return { t:`A square of area ${s * s}`, tip:`Draw a ${s} by ${s} square on the line: its area is ${s * s}.`, dur:1600 }; }
      case "tilt": { const s = ab[0] + ab[1], c = ab[0] * ab[1] / 2, cut = 4 * c;
        return { t:"Cut off the corners", tip:`Each corner is half of a ${ab[0]} by ${ab[1]} rectangle, ${c === .5 ? "½" : c} each. The tilted square left over has an area of ${MX(`${s * s} − ${cut} = ${n}`)}.`, dur:2000 }; }
      case "diag": return { t:`Its side is ${RAD(n)}`, tip:`A square of area ${n} has a side that squares to ${n}: that is ${MX(RAD(n))}. It is the diagonal of the ${ab[0]} by ${ab[1]} rectangle.`, dur:1700 };
      case "swing": return { t:"Swing it down", tip:`Put the compass on 0 and swing the diagonal down. It lands exactly at ${MX(RAD(n))}: a point on the line, a <b>real number</b>.`, dur:2400 };
      case "between": return { t:"Between two whole numbers", tip:`${MX(`${R.a0}² = ${R.a0 * R.a0}`)} and ${MX(`${R.a0 + 1}² = ${(R.a0 + 1) * (R.a0 + 1)}`)}, so ${MX(RAD(n))} is between ${R.a0} and ${R.a0 + 1}.`, dur:1900 };
      case "z1": return { t:"Zoom in × 10", tip:zt(0), dur:2300 };
      case "z2": return { t:"Zoom in × 10", tip:zt(1), dur:2300 };
      case "z3": return { t:"Zoom in × 10", tip:zt(2), dur:2300 };
      case "more": return { t:"The digits go on", tip:`Every zoom finds one more digit: ${MX(`${RAD(n)} = ${R.digits}…`)} The digits never stop and never settle into a repeating block.`, dur:2600 };
      case "never": return { t:"Why it can't be a fraction", tip:`If ${MX(`${RAD(2)} = ${hf(LV("a"), LV("b"))}`)}, then ${MX(`${LV("a")}² = 2 × ${LV("b")}²`)}. A square has every prime in pairs, so ${MX(`${LV("a")}²`)} has an even number of 2s, and ${MX(`2 × ${LV("b")}²`)} an odd number. They can't be equal.`, dur:2200 };
      case "mis": { const M = misOf(q, R); return { t:"A tempting mistake", tip:M.say, dur:1500 }; }
      case "ans": return { t:"The answer", tip:`${MX(`${RAD(n)} ≈ ${lv[2].lo}`)}: a real number (a point on the line) that is <b>irrational</b>. Its digits never stop or loop.`, dur:1300 };
    }
    return { t:id, tip:"" };
  }
  /* a decimal after a shift of k places, as HTML: 27.2727… */
  function shifted(dec, k){
    const ds = dec.w + "." + digitsOf(dec, k + 7);
    const [w0, f] = ds.split("."), whole = String(Number(w0 + f.slice(0, k)));
    return `${whole}.${f.slice(k, k + 6)}…`;
  }
  /* prime factors of a top and a bottom, paired */
  function factorsPair(N, D){
    const a = primesOf(N), b = primesOf(D), top = [], bot = [], pairs = [];
    const bb = b.slice();
    a.forEach(p => { const j = bb.indexOf(p); if(j >= 0){ pairs.push(p); bb.splice(j, 1); } else top.push(p); });
    return { a, b, pairs, top, bot:bb, topT:a.length ? a.join(" × ") : String(N), botT:b.length ? b.join(" × ") : String(D) };
  }


  /* =====================================================================
     THE BOARD ("drawing" section: everything the picture needs is in here)
     Every step is a list of keyframe scenes. A scene is a map of sprites (a digit,
     a remainder, a node of the dial, an arrow, a tile, the number line...). A frame
     blends the scene before with the scene after, so a step is a pure function of
     the step and its progress, and Back plays it in reverse.
     ===================================================================== */
  let G = null, TL = [], tlKey = "";
  const INK = "#0f172a", SOFT = "#94a3b8", MUTED = "#64748b", LINE = "#334155";
  const REM = "#7c3aed", REMF = "#ede9fe", REMD = "#5b21b6";
  const LOOP = "#ea580c", LOOPF = "#ffedd5", LOOPD = "#c2410c";
  const STOPC = "#16a34a", GREEN = "#15803d", GREENF = "#dcfce7";
  const BLUE = "#2563eb", BLUEF = "#dbeafe", BLUED = "#1d4ed8";
  const RATC = "#1d4ed8", RATF = "#dbeafe", IRRC = "#0f766e", IRRF = "#ccfbf1";
  const MISC = "#dc2626", MISF = "#fee2e2";
  const TILE = { f:"#fde68a", s:"#d97706", t:"#92400e" }, ONEC = "#16a34a";
  const NUMK = ["x", "y", "x0", "y0", "x1", "y1", "w", "hh", "h", "r", "o", "sw", "dr", "sc", "ang", "f", "lw", "v", "lp", "hl", "cur", "st", "fl", "cx", "rpx", "val", "val0", "val1", "rr", "dg"];
  const DEF = { o:1, sc:1, dr:1, hl:0, v:0, lp:0, cur:0, st:0, fl:0, dg:0 };
  function E(tag, at, p){ const e = document.createElementNS(NS, tag); for(const k in at) if(at[k] != null) e.setAttribute(k, at[k]); if(p) p.appendChild(e); return e; }
  const put = (m, o) => { m.set(o.id, o); return o; };

  function blend(A, B, t){
    const out = [];
    const ids = new Set([...A.keys(), ...B.keys()]);
    ids.forEach(id => {
      const a = A.get(id), b = B.get(id);
      if(a && b){
        const lt = ease(seg(t, b.dl || 0, b.de == null ? 1 : b.de));
        const o = Object.assign({}, b);
        NUMK.forEach(k => { const va = a[k] == null ? DEF[k] : a[k], vb = b[k] == null ? DEF[k] : b[k]; if(va != null && vb != null) o[k] = lerp(va, vb, lt); });
        if(a.pts && b.pts && a.pts.length === b.pts.length) o.pts = b.pts.map((p, i) => [lerp(a.pts[i][0], p[0], lt), lerp(a.pts[i][1], p[1], lt)]);
        if(b.lin) NUMK.forEach(k => { const va = a[k] == null ? DEF[k] : a[k], vb = b[k] == null ? DEF[k] : b[k]; if(b.lin.includes(k) && va != null && vb != null) o[k] = lerp(va, vb, seg(t, b.dl || 0, b.de == null ? 1 : b.de)); });
        out.push(o);
      } else if(b){
        const lt = ease(seg(t, b.dl || 0, b.de == null ? 1 : b.de));
        const f = b.from || {}, o = Object.assign({}, b);
        Object.keys(f).forEach(k => { if(k !== "o" && NUMK.includes(k)) o[k] = lerp(f[k], b[k] == null ? DEF[k] : b[k], lt); });
        o.o = lerp(f.o == null ? 0 : f.o, b.o == null ? 1 : b.o, lt);
        out.push(o);
      } else {
        const lt = ease(seg(t, 0, a.out || .6));
        const o = Object.assign({}, a); o.o = (a.o == null ? 1 : a.o) * (1 - lt); out.push(o);
      }
    });
    return out;
  }
  const EMPTY = new Map();
  function frameSprites(){
    const k = S.step, tl = TL[k] || [];
    const pl = (() => { for(let j = k - 1; j > 0; j--) if(TL[j] && TL[j].length) return TL[j]; return null; })();
    let a = { p:0, sc:pl ? pl[pl.length - 1].sc : EMPTY };
    if(!tl.length) return blend(a.sc, a.sc, 1);
    for(const kf of tl){
      if(S.pr <= kf.p + 1e-9){ const t = kf.p > a.p ? (S.pr - a.p) / (kf.p - a.p) : 1; return blend(a.sc, kf.sc, t); }
      a = kf;
    }
    return blend(a.sc, a.sc, 1);
  }

  /* =====================================================================
     MATHS ON THE BOARD: a small typesetter (text, fractions, roots, recurring decimals)
     A token list: "text", { fr:[n, d] }, { rad:"2", idx:"3" }, { dec:{ w, pre, blk, more } },
     { sp:k }, { sup:"2" }, { c:"#hex", t:"text" }.
     ===================================================================== */
  const CW = c => /[0-9]/.test(c) ? .5 : c === "." || c === "," ? .26 : c === " " ? .27 : "−+=×÷<>≈≠".includes(c) ? .68 : c === "…" ? .92 : c === "%" ? .82 : c === "π" ? .56 : /[a-z]/.test(c) ? .5 : c === "√" ? .62 : c === "(" || c === ")" ? .34 : c === "/" ? .36 : c === "?" ? .5 : c === "²" ? .34 : .56;
  const strW = s => [...String(s)].reduce((w, c) => w + CW(c), 0);
  const DADV = .52;   /* the advance of one digit in a drawn decimal */
  function decW(d, spell){
    const body = (d.w ? [...d.w].reduce((w, c) => w + (c === "−" ? .68 : DADV), 0) : 0) + ((d.pre || d.blk || spell) ? .27 : 0);
    const n = spell ? spell : (d.pre.length + d.blk.length);
    return body + n * DADV + ((d.more || spell) ? .95 : 0);
  }
  function tokW(tk){
    if(typeof tk === "string") return strW(tk);
    if(tk.sp != null) return tk.sp;
    if(tk.t != null) return strW(tk.t);
    if(tk.fr) return Math.max(strW(tk.fr[0]), strW(tk.fr[1])) * .72 + .3;
    if(tk.rad != null) return .58 + strW(tk.rad) + .12;
    if(tk.dec) return decW(tk.dec, tk.spell);
    if(tk.sup != null) return strW(tk.sup) * .6 + .06;
    return 0;
  }
  const mW = (toks, h) => toks.reduce((w, t) => w + tokW(t), 0) * h;
  function txtRun(g, s, x, y, h, fill, anchor){
    const t = E("text", { x:x.toFixed(1), y:y.toFixed(1), "font-size":h.toFixed(1), fill, "text-anchor":anchor || "start", "dominant-baseline":"central", class:"mt" }, g);
    String(s).split(/([a-z]+)/).forEach(part => { if(!part) return; const sp = E("tspan", /^[a-z]+$/.test(part) ? { "font-style":"italic" } : {}, t); sp.textContent = part.replace(/ /g, "\u00a0"); });
    return t;
  }
  function decDraw(g, d, x, y, h, fill, spell, rep){
    let cx = x;
    const put1 = (c, w) => { E("text", { x:(cx + w * h / 2).toFixed(1), y:y.toFixed(1), "font-size":h.toFixed(1), fill, "text-anchor":"middle", "dominant-baseline":"central", class:"mt" }, g).textContent = c; cx += w * h; };
    [...(d.w || "")].forEach(c => put1(c, c === "−" ? .68 : DADV));
    if(d.pre || d.blk || spell) put1(".", .27);
    [...d.pre].forEach(c => put1(c, DADV));
    if(spell){
      let s = ""; while(s.length < spell - d.pre.length) s += d.blk;
      [...s.slice(0, spell - d.pre.length)].forEach(c => put1(c, DADV));
      put1("…", .95); return cx - x;
    }
    const b0 = cx;
    [...d.blk].forEach(c => put1(c, DADV));
    if(d.blk){
      if((rep || S.set.rep) === "bar") E("line", { x1:(b0 + h * .04).toFixed(1), x2:(cx - h * .04).toFixed(1), y1:(y - h * .6).toFixed(1), y2:(y - h * .6).toFixed(1), stroke:fill, "stroke-width":Math.max(1.3, h * .065).toFixed(2), "stroke-linecap":"round" }, g);
      else {
        const dot = i => E("circle", { cx:(b0 + (i + .5) * DADV * h).toFixed(1), cy:(y - h * .62).toFixed(1), r:Math.max(1.5, h * .072).toFixed(2), fill }, g);
        dot(0); if(d.blk.length > 1) dot(d.blk.length - 1);
      }
    }
    if(d.more) put1("…", .95);
    return cx - x;
  }
  function mDraw(g, toks, x, y, h, fill, anchor){
    const W = mW(toks, h);
    let cx = anchor === "middle" ? x - W / 2 : anchor === "end" ? x - W : x;
    toks.forEach(tk => {
      const w = tokW(tk) * h;
      if(typeof tk === "string"){ const lead = tk.length - tk.trimStart().length; txtRun(g, tk.trim(), cx + strW(tk.slice(0, lead)) * h, y, h, fill); }
      else if(tk.t != null) txtRun(g, tk.t, cx, y, h, tk.c || fill);
      else if(tk.fr){
        const fh = h * .72, m = cx + w / 2, c = tk.c || fill;
        txtRun(g, tk.fr[0], m, y - h * .43, fh, c, "middle");
        txtRun(g, tk.fr[1], m, y + h * .47, fh, c, "middle");
        E("line", { x1:(cx + h * .1).toFixed(1), x2:(cx + w - h * .1).toFixed(1), y1:(y + h * .02).toFixed(1), y2:(y + h * .02).toFixed(1), stroke:c, "stroke-width":Math.max(1.3, h * .06).toFixed(2), "stroke-linecap":"round" }, g);
      } else if(tk.rad != null){
        const c = tk.c || fill, top = y - h * .64, rx = cx + h * .56;
        E("path", { d:`M${(cx + h * .02).toFixed(1)},${(y + h * .02).toFixed(1)} l${(h * .12).toFixed(1)},${(-h * .07).toFixed(1)} l${(h * .16).toFixed(1)},${(h * .5).toFixed(1)} L${(rx - h * .03).toFixed(1)},${top.toFixed(1)} H${(cx + w - h * .02).toFixed(1)}`,
          fill:"none", stroke:c, "stroke-width":Math.max(1.3, h * .06).toFixed(2), "stroke-linejoin":"round", "stroke-linecap":"round" }, g);
        txtRun(g, tk.rad, rx, y + h * .04, h, c);
        if(tk.idx) txtRun(g, tk.idx, cx + h * .12, y - h * .34, h * .44, c, "middle");
      } else if(tk.dec) decDraw(g, tk.dec, cx, y, h, tk.c || fill, tk.spell, tk.rep);
      else if(tk.sup != null) txtRun(g, tk.sup, cx + h * .04, y - h * .42, h * .6, tk.c || fill);
      cx += w;
    });
    return W;
  }
  const ui = (p, t, x, y, h, fill, op, anchor, wt, halo) => { const e = E("text", { x:x.toFixed(1), y:y.toFixed(1), "font-size":h.toFixed(1), fill, "text-anchor":anchor || "middle", "dominant-baseline":"central", class:"ui", opacity:op, "font-weight":wt || null, stroke:halo ? "#fff" : null, "stroke-width":halo ? Math.max(3, h * .3).toFixed(1) : null, "paint-order":halo ? "stroke" : null, "stroke-linejoin":halo ? "round" : null }, p); e.textContent = t; return e; };
  const uiW = (t, h) => [...String(t)].reduce((w, c) => w + (c === " " ? .28 : /[A-Z]/.test(c) ? .66 : /[mw]/.test(c) ? .82 : /[ijlt.,:;!'|]/.test(c) ? .3 : /[0-9]/.test(c) ? .56 : .54), 0) * h;
  /* tokens for numbers */
  const decTok = (dec, o) => Object.assign({ dec }, o || {});
  const fracTok = (n, d, c) => ({ fr:[String(n), String(d)], c });
  function cardToks(c){
    if(c.t) return [c.t];
    if(c.fr) return [{ fr:c.fr.map(String) }];
    if(c.rd) return [{ dec:c.rd }];
    if(c.rad) return (c.neg ? ["−"] : []).concat([{ rad:c.rad, idx:c.idx }]);
    return ["?"];
  }

  /* =====================================================================
     DRAWING
     ===================================================================== */
  function geom(){
    const wrap = $("boardWrap");
    const W = Math.max(240, wrap.clientWidth), H = Math.max(180, wrap.clientHeight);
    const fz = { s:1, m:1.12, l:1.24 }[$("app").dataset.fsz || "s"];
    const key = [qKey, W, H, fz, ST.map(s => s.id).join(","), S.set.rep, S.set.dial].join("|");
    if(key !== tlKey || !G){
      tlKey = key; G = { W, H, fz, fs:clamp(Math.min(W / 34, H / 17) * fz, 12, 30) };
      TL = ST.map(() => []);
      if(S.q.tab === 1) buildTL1(); else if(S.q.tab === 2) buildTL2(); else buildTL3();
    }
  }
  function arrowHead(g, x, y, ang, s, fill, op){
    const a1 = ang + 2.6, a2 = ang - 2.6;
    E("path", { d:`M${x.toFixed(1)},${y.toFixed(1)}L${(x + Math.cos(a1) * s).toFixed(1)},${(y + Math.sin(a1) * s).toFixed(1)}L${(x + Math.cos(a2) * s).toFixed(1)},${(y + Math.sin(a2) * s).toFixed(1)}Z`, fill, opacity:op }, g);
  }
  function drawSprite(g, o){
    const op = clamp(o.o == null ? 1 : o.o, 0, 1);
    if(op < .005) return;
    const opS = op.toFixed(3);
    switch(o.k){
      case "m": {
        const gg = E("g", { opacity:opS }, g);
        if(o.hl > .01 || o.box){
          const W = mW(o.toks, o.h), x = o.anchor === "middle" ? o.x - W / 2 : o.anchor === "end" ? o.x - W : o.x, ph = o.h * (o.tall || (o.toks.some(t => t && t.fr) ? 2.3 : 1.55));
          E("rect", { x:(x - o.h * .42).toFixed(1), y:(o.y - ph / 2).toFixed(1), width:(W + o.h * .84).toFixed(1), height:ph.toFixed(1), rx:(ph * .28).toFixed(1),
            fill:o.bf || GREENF, stroke:o.bs || GREEN, "stroke-width":2.2, opacity:o.box ? 1 : clamp(o.hl, 0, 1).toFixed(3) }, gg);
        }
        mDraw(gg, o.toks, o.x, o.y, o.h, o.col || INK, o.anchor);
        break;
      }
      case "u": ui(g, o.t, o.x, o.y, o.h, o.col || MUTED, opS, o.anchor, o.wt || 800, o.halo); break;
      case "line": {
        const dr = clamp(o.dr == null ? 1 : o.dr, 0, 1); if(dr < .005) break;
        const x1 = lerp(o.x0, o.x1, dr), y1 = lerp(o.y0, o.y1, dr);
        E("line", { x1:o.x0.toFixed(1), y1:o.y0.toFixed(1), x2:x1.toFixed(1), y2:y1.toFixed(1), stroke:o.col || INK, "stroke-width":(o.sw || 2).toFixed(2), "stroke-dasharray":o.dash || null, "stroke-linecap":"round", opacity:opS }, g);
        if(o.head && dr > .95) arrowHead(g, x1, y1, Math.atan2(o.y1 - o.y0, o.x1 - o.x0), o.head, o.col || INK, opS);
        break;
      }
      case "rect": E("rect", { x:o.x.toFixed(1), y:o.y.toFixed(1), width:Math.max(0, o.w).toFixed(1), height:Math.max(0, o.hh).toFixed(1), rx:(o.rx || 0).toFixed(1), fill:o.fill || "none", stroke:o.stroke || "none", "stroke-width":(o.sw || 0).toFixed(2), "stroke-dasharray":o.dash || null, opacity:opS }, g); break;
      case "circ": E("circle", { cx:o.x.toFixed(1), cy:o.y.toFixed(1), r:Math.max(0, o.r).toFixed(1), fill:o.fill || "none", stroke:o.stroke || "none", "stroke-width":(o.sw || 0).toFixed(2), "stroke-dasharray":o.dash || null, opacity:opS }, g); break;
      case "poly": E("polygon", { points:o.pts.map(p => p[0].toFixed(1) + "," + p[1].toFixed(1)).join(" "), fill:o.fill || "none", stroke:o.stroke || "none", "stroke-width":(o.sw || 0).toFixed(2), "stroke-linejoin":"round", opacity:opS }, g); break;
      case "brk": {
        const d = `M${(o.x - o.h * .3).toFixed(1)},${(o.y1).toFixed(1)}Q${(o.x + o.h * .05).toFixed(1)},${((o.y0 + o.y1) / 2).toFixed(1)} ${o.x.toFixed(1)},${o.y0.toFixed(1)}H${o.x1.toFixed(1)}`;
        E("path", { d, fill:"none", stroke:INK, "stroke-width":Math.max(1.6, o.h * .07).toFixed(2), "stroke-linecap":"round", "stroke-linejoin":"round", opacity:opS }, g);
        break;
      }
      case "tile": {
        const s = o.s * (o.sc == null ? 1 : o.sc), gg = E("g", { opacity:opS }, g), c = o.pal || TILE;
        E("rect", { x:(o.x - s / 2).toFixed(1), y:(o.y - s / 2).toFixed(1), width:s.toFixed(1), height:s.toFixed(1), rx:(s * .22).toFixed(1), fill:c.f, stroke:c.s, "stroke-width":Math.max(1.2, s * .05).toFixed(2) }, gg);
        const lab = String(o.t), fz = s * (lab.length > 2 ? .38 : lab.length > 1 ? .46 : .56);
        txtRun(gg, lab, o.x, o.y + s * .02, fz, c.t, "middle");
        if(o.dg > .01) E("line", { x1:(o.x - s * .38).toFixed(1), y1:(o.y + s * .38).toFixed(1), x2:(o.x + s * .38).toFixed(1), y2:(o.y - s * .38).toFixed(1), stroke:ONEC, "stroke-width":2.4, opacity:clamp(o.dg, 0, 1).toFixed(3) }, gg);
        break;
      }
      case "one": { const gg = E("g", { opacity:opS }, g); E("circle", { cx:o.x.toFixed(1), cy:o.y.toFixed(1), r:o.r.toFixed(1), fill:"#fff", stroke:ONEC, "stroke-width":2.2 }, gg); txtRun(gg, "1", o.x, o.y + o.r * .05, o.r * 1.25, ONEC, "middle"); break; }
      case "dnode": drawNode(g, o, opS); break;
      case "darr": drawDArr(g, o, opS); break;
      case "nl": drawNL(g, o, opS); break;
      case "vpin": drawPin(g, o, opS); break;
      case "card": drawCard(g, o, opS); break;
      case "lead": drawLead(g, o, opS); break;
      case "arcS": {
        const dr = clamp(o.dr, 0, 1); if(dr < .005) break;
        const a0 = o.a0, a1 = lerp(o.a0, o.a1, dr), r = o.r, n = 40;
        let d = ""; for(let i = 0; i <= n; i++){ const a = lerp(a0, a1, i / n); d += (i ? "L" : "M") + (o.x + Math.cos(a) * r).toFixed(1) + "," + (o.y - Math.sin(a) * r).toFixed(1); }
        E("path", { d, fill:"none", stroke:o.col || BLUE, "stroke-width":(o.sw || 2).toFixed(2), "stroke-dasharray":o.dash || null, "stroke-linecap":"round", opacity:opS }, g);
        break;
      }
      case "roll": drawRoll(g, o, opS); break;
    }
  }
  function renderBoard(){
    const svg = $("board");
    if(!S.q){ svg.textContent = ""; return; }
    geom();
    svg.setAttribute("viewBox", `0 0 ${G.W.toFixed(1)} ${G.H.toFixed(1)}`);
    svg.textContent = "";
    if(S.step === 0) return;
    const sp = frameSprites().sort((a, b) => (a.z || 0) - (b.z || 0));
    const root = E("g", {}, svg);
    G.win = null;
    sp.forEach(o => drawSprite(E("g", { "data-s":o.id }, root), o));
  }

  /* =====================================================================
     TAB 1: the short division, the remainder dial, the answer
     ===================================================================== */
  /* the short division laid out in a box: columns for the dividend p.000…, the quotient above */
  function busLayout(p, q, R, box, rowsBelow, extCols, maxH){
    const lenP = String(p).length, lenQ = String(q).length, n = R.ds.length;
    const nz = n + (R.end === "loop" ? 1 + extCols : 0);
    const cwU = .7 + .26 * (lenQ - 1), pwU = .36;
    const units = lenQ * .56 + .5 + .42 + lenP * cwU + pwU + nz * cwU + (R.end === "loop" ? .95 : 0) + .25;
    const rows = 2.85 + rowsBelow;
    const h = Math.max(11, Math.min(box.w / units, box.h / rows, maxH || G.fs * 2.4));
    const W = units * h, x0 = box.x + (box.w - W) / 2, y0 = box.y + Math.max(0, (box.h - rows * h) / 2);
    const xDiv = x0 + lenQ * .56 * h / 2, xs = x0 + (lenQ * .56 + .5 + .42) * h;
    const yq = y0 + .62 * h, yo = yq + .64 * h, yd = yo + .9 * h;
    const colW = j => xs + (j + .5) * cwU * h;
    const colP = xs + lenP * cwU * h + pwU * h / 2;
    const colZ = i => xs + lenP * cwU * h + pwU * h + (i + .5) * cwU * h;
    return { h, lenP, lenQ, n, nz, xDiv, xs, yq, yo, yd, colW, colP, colZ, cwU, x0, W, yBelow:yd + .95 * h, ext:extCols, cf:lenQ > 1 ? .38 : .46 };
  }
  /* the sprites of the division in a given state */
  function busSprites(m, B, R, st, pre, prev){
    const h = B.h, p = R.p, q = R.q, P = String(p), id = s => pre + s;
    const fresh = s => !prev || !prev.has(id(s));
    const add = (o, dl, de) => { if(fresh(o.id.slice(pre.length)) && dl != null){ o.dl = dl; o.de = de == null ? Math.min(1, dl + .4) : de; } put(m, o); return o; };
    const T = (s, t, x, y, hh, col, o) => Object.assign({ id:id(s), k:"m", toks:[t], x, y, h:hh, col:col || INK, anchor:"middle", z:5 }, o || {});
    if(!st.div) return;
    add(T("div", String(q), B.xDiv, B.yd, h), 0, .5);
    P.split("").forEach((d, j) => add(T("pd" + j, d, B.colW(j), B.yd, h), .1, .6));
    /* zeros shown: one for each decimal digit worked out, and one more with the next remainder */
    const nd = st.nd || 0, last = nd ? R.ds[nd - 1] : null;
    let zs = 0;
    if(st.wh){ zs = nd + 1; if(last && last.rout === 0) zs = nd; }
    if(st.ext) zs = B.nz;
    const brEnd = zs ? B.colZ(zs - 1) + B.cwU * h * .5 + h * .12 : B.colW(B.lenP - 1) + B.cwU * h * .5 + h * .12;
    add({ id:id("brk"), k:"brk", x:B.xs - h * .12, y0:B.yo, y1:B.yd + h * .52, x1:brEnd, h, z:4 }, 0, .5);
    if(st.wh){
      R.wsteps.forEach((w, j) => {
        if(j > 0 && w.cin > 0) add(T("cw" + j, String(w.cin), B.colW(j) - h * .3, B.yd - h * .5, h * B.cf, REM, { anchor:"end" }), .2 + j * .12);
        if(w.qd > 0 || j === B.lenP - 1) add(T("qw" + j, String(w.qd), B.colW(j), B.yq, h, INK, { from:{ y:B.yq + h * .3 } }), .1 + j * .12);
      });
      add(T("qp", ".", B.colP, B.yq, h), .45);
      add(T("pp", ".", B.colP, B.yd, h), .4);
    }
    for(let i = 0; i < zs; i++){
      const ext = i >= B.n + (R.end === "loop" ? 1 : 0) || (st.ext && i >= B.n && R.end === "loop" && i > B.n);
      const extA = st.ext && R.end === "loop" && i > B.n ? Math.max(.18, .6 - (i - B.n) * .1) : 1;
      add(T("pz" + i, "0", B.colZ(i), B.yd, h, INK, { o:extA }), i ? .15 : .55);
      /* the remainder carried into this zero */
      const rin = i < B.n ? R.ds[i].rin : R.ds[R.loopAt + ((i - B.n) % R.period)].rin;
      add(T("cz" + i, String(rin), B.colZ(i) - h * .3, B.yd - h * .5, h * B.cf, REM, { anchor:"end", o:extA }), i ? .55 : .7);
      void ext;
    }
    for(let i = 0; i < nd; i++) add(T("qd" + i, String(R.ds[i].d), B.colZ(i), B.yq, h, INK, { from:{ y:B.yq + h * .32 } }), .05, .45);
    if(st.ext && R.end === "loop"){
      for(let c = 0; c <= B.ext; c++){
        const i = B.n + c, a = Math.max(.18, .62 - c * .1);
        if(c < B.ext + 1 && i < B.nz) add(T("qx" + c, R.dec.blk[c % R.period], B.colZ(i), B.yq, h, LOOPD, { o:a }), .25 + c * .1);
      }
      const xe = B.colZ(B.nz - 1) + B.cwU * h * .5 + h * .5;
      add(T("ell1", "…", xe, B.yq, h, LOOPD, { o:.5 }), .7);
      add(T("ell2", "…", xe, B.yd, h, INK, { o:.4 }), .7);
    }
    if(st.rings && R.end === "loop"){
      const r = h * .34, i1 = R.loopAt, i2 = B.n;
      [[i1, "rg1"], [i2, "rg2"]].forEach(([i, s]) => add({ id:id(s), k:"circ", x:B.colZ(i) - h * (.3 + B.cf * .25 * String(R.ds[R.loopAt].rin).length), y:B.yd - h * .5, r:r * (B.cf > .4 ? 1 : 1.25), fill:"rgba(234,88,12,.12)", stroke:LOOP, sw:2.2, z:6, from:{ r:r * 2.2 } }, .1, .6));
    }
    if(st.qdots && R.end === "loop"){
      const s = (S.set.rep === "bar") ? null : 1;
      const i1 = R.loopAt, i2 = B.n - 1;
      if(s){ [[i1, "qdA"], [i2, "qdB"]].forEach(([i, nm]) => { if(nm === "qdB" && i2 === i1) return; add({ id:id(nm), k:"circ", x:B.colZ(i), y:B.yq - h * .66, r:Math.max(1.6, h * .075), fill:LOOPD, z:6 }, .2, .6); }); }
      else add({ id:id("qbar"), k:"line", x0:B.colZ(i1) - h * .26, x1:B.colZ(i2) + h * .26, y0:B.yq - h * .62, y1:B.yq - h * .62, col:LOOPD, sw:Math.max(1.4, h * .07), z:6 }, .2, .6);
      /* the block, lightly boxed */
      add({ id:id("qbox"), k:"rect", x:B.colZ(i1) - h * .36, y:B.yq - h * .55, w:B.colZ(i2) - B.colZ(i1) + h * .72, hh:h * 1.1, rx:h * .25, fill:"rgba(234,88,12,.08)", stroke:"rgba(234,88,12,.4)", sw:1.4, z:3 }, .1, .5);
    }
    if(st.zl && R.end === "stop"){
      const i = B.n - 1;
      add({ id:id("zl"), k:"u", t:"0 left over", x:B.colZ(i) + h * .2, y:B.yd + h * .95, h:Math.max(10, h * .42), col:GREEN, anchor:"middle", wt:900, z:6 }, .3);
    }
  }
  function layout1(){
    const W = G.W, H = G.H, q = S.q, R = S.R, pad = Math.max(10, G.fs * .8);
    const dialOn = S.set.dial;
    const wide = dialOn && W >= 560 && W / H >= 1.15;
    let busBox, dialBox = null;
    if(!dialOn) busBox = { x:pad, y:pad, w:W - 2 * pad, h:H - 2 * pad };
    else if(wide){ const sp = W * (q.q > 13 ? .56 : .6); busBox = { x:pad, y:pad, w:sp - pad * 1.5, h:H - 2 * pad }; dialBox = { x:sp + pad * .5, y:pad, w:W - sp - pad * 1.5, h:H - 2 * pad }; }
    const has = id => IDX[id] != null;
    const rowsBelow = 1.9 + (has("pct") ? 1.65 : 0) + (has("tens") || has("why") ? 2.5 : 0) + (has("mis") ? 1.65 : 0);
    const ext = R.end === "loop" ? Math.min(R.period, 4) : 0;
    if(dialOn && !wide){
      /* stacked: the division takes only the height it needs, the dial gets the rest */
      const B0 = busLayout(q.p, q.q, R, { x:pad, y:pad, w:W - 2 * pad, h:H * .62 }, rowsBelow, ext);
      const sp = Math.max(H * .38, Math.min(H * .62, pad + (2.85 + rowsBelow) * B0.h + pad * .4));
      busBox = { x:pad, y:pad, w:W - 2 * pad, h:sp - pad }; dialBox = { x:pad, y:sp, w:W - 2 * pad, h:H - sp - pad };
    }
    const B = busLayout(q.p, q.q, R, busBox, rowsBelow, ext);
    const h = B.h;
    let y = B.yBelow + h * .95;
    const slot = {};
    slot.ans = y; y += h * 1.65;
    if(has("pct")){ slot.pct = y; y += h * 1.65; }
    if(has("tens") || has("why")){ slot.tiles = y + h * .35; y += h * 2.5; }
    if(has("mis")){ slot.mis = y; y += h * 1.65; }
    G.B = B; G.slot = slot; G.busBox = busBox; G.cxBus = busBox.x + busBox.w / 2;
    if(dialBox){
      const lh = clamp(G.fs * .8, 13, 22), why = IDX.why != null ? 1.25 : 0;
      const room = dialBox.h - lh * (3.1 + why);
      const Rd = Math.max(26, Math.min(dialBox.w * .4, room / 2 / 1.17));
      const Q = q.q, nr = clamp(Rd * Math.sin(Math.PI / Q) * .62, 6, Math.min(Rd * .17, G.fs * 1.15));
      const cy = dialBox.y + lh * 1.6 + Rd + nr + Math.max(0, room - 2 * (Rd + nr)) / 2;
      const cx = dialBox.x + dialBox.w / 2;
      G.dial = { cx, cy, Rd, nr, lh, capY:cy - Rd - nr - lh * .8, botY:cy + Rd + nr + lh * .85, cntY:cy + Rd + nr + lh * 2.05, box:dialBox,
        pos:r => { const a = -Math.PI / 2 + 2 * Math.PI * r / Q; return [cx + Math.cos(a) * Rd, cy + Math.sin(a) * Rd, a]; } };
    } else G.dial = null;
  }
  /* the scene for a state of tab 1 */
  function sc1(st, prev){
    const m = new Map(), q = S.q, R = S.R, B = G.B, h = B.h, fs = G.fs;
    busSprites(m, B, R, st, "b", prev);
    const fresh = s => !prev || !prev.has(s);
    const add = (o, dl, de) => { if(fresh(o.id) && dl != null){ o.dl = dl; o.de = de == null ? Math.min(1, dl + .4) : de; } put(m, o); return o; };
    /* the dial */
    const D = G.dial, nd = st.nd || 0;
    if(D && st.wh){
      add({ id:"dring", k:"circ", x:D.cx, y:D.cy, r:D.Rd, stroke:"#e2e8f0", sw:2, z:1 }, 0, .5);
      const capF = clamp(fs * .82, 11, 18);
      add({ id:"dcap", k:"u", t:"Remainders", x:D.cx, y:D.capY, h:capF, col:REMD, wt:900, z:2 }, 0, .5);
      const c2 = `dividing by ${q.q} leaves 0 to ${q.q - 1}`;
      add({ id:"dcap2", k:"u", t:c2, x:D.cx, y:D.botY, h:Math.min(capF * .82, D.box.w * .96 / uiW(c2, 1)), col:MUTED, wt:800, z:2 }, .1, .6);
      const visited = [R.r0], seen = new Set([R.r0]);
      for(let i = 0; i < nd; i++){ const r = R.ds[i].rout; if(r === 0 || seen.has(r)) continue; visited.push(r); seen.add(r); }
      const cur = nd ? R.ds[nd - 1].rout : R.r0;
      const cyc = new Set(); if(st.loop && R.end === "loop") for(let i = R.loopAt; i < R.ds.length; i++) cyc.add(R.ds[i].rin);
      for(let r = 0; r < q.q; r++){
        const [x, y] = D.pos(r), v = seen.has(r) ? 1 : 0;
        add({ id:"dn" + r, k:"dnode", x, y, r:D.nr, lab:String(r), zero:r === 0, v, cur:(r === cur && !st.loop && !(st.stop && r === 0)) ? 1 : 0, lp:cyc.has(r) ? 1 : 0, st:(st.stop && r === 0) ? 1 : 0, un:(st.why && !seen.has(r) && r !== 0) ? 1 : 0, z:3 }, .1, .6);
      }
      for(let i = 0; i < nd; i++){
        const a = R.ds[i].rin, b = R.ds[i].rout, [x0, y0, a0] = D.pos(a), [x1, y1] = D.pos(b);
        add({ id:"da" + i, k:"darr", x0, y0, x1, y1, self:a === b, ang:a0, rr:D.nr, cx:D.cx, cy:D.cy, dr:1, lp:(st.loop && R.end === "loop" && i >= R.loopAt) ? 1 : 0, st:(st.stop && b === 0) ? 1 : 0, z:2, from:{ dr:0 } }, .2, .85);
      }
      if(st.why){
        const used = seen.size - (seen.has(0) ? 1 : 0);
        const ct = `${used} of the ${q.q - 1} remainders that aren't 0 ${used === 1 ? "was" : "were"} used`;
        add({ id:"dcnt", k:"u", t:ct, x:D.cx, y:D.cntY, h:Math.min(clamp(fs * .72, 10, 16), D.box.w * .96 / uiW(ct, 1)), col:REMD, wt:900, z:7 }, .3, .8);
      }
    }
    /* the answer and what follows it */
    const cx = G.cxBus, sl = G.slot;
    if(st.ans){
      const toks = [fracTok(q.p, q.q), " = ", decTok(R.dec)];
      add({ id:"ans", k:"m", toks, x:cx, y:sl.ans, h:h * .92, anchor:"middle", hl:st.ansHl ? 1 : 0, z:6, from:{ y:sl.ans + h * .4 } }, .15, .7);
      if(st.tag){
        const t = (R.end === "stop" ? "terminating" : "recurring") + " · rational";
        const tw = uiW(t, h * .42) + h * .7, ax = cx + mW(toks, h * .92) / 2 + h * .6 + tw / 2;
        const tx = ax + tw / 2 > G.busBox.x + G.busBox.w ? cx : ax, ty = tx === cx ? sl.ans + h * 1.05 : sl.ans;
        add({ id:"tagb", k:"rect", x:tx - tw / 2, y:ty - h * .36, w:tw, hh:h * .72, rx:h * .36, fill:GREENF, stroke:GREEN, sw:1.5, z:6 }, .3);
        add({ id:"tagt", k:"u", t, x:tx, y:ty, h:h * .42, col:GREEN, wt:900, z:7 }, .35);
      }
    }
    if(st.pct && sl.pct != null) add({ id:"pct", k:"m", toks:[decTok(R.dec), " = ", decTok(R.pct), "%"], x:cx, y:sl.pct, h:h * .8, anchor:"middle", z:6, col:BLUED }, .2, .7);
    if(st.mis && sl.mis != null){ const M = misOf(q, R); add({ id:"mis", k:"m", toks:[fracTok(q.p, q.q), " ≠ ", M.t], x:cx, y:sl.mis, h:h * .8, anchor:"middle", box:1, bf:MISF, bs:MISC, col:MISC, z:6 }, .2, .7); }
    if((st.tens || st.why) && sl.tiles != null) tileRow1(m, st, prev, add, cx, sl.tiles, h);
    return m;
  }
  /* the denominator as prime tiles: topped up to a power of 10, or with a prime that isn't 2 or 5 */
  function tileRow1(m, st, prev, add, cx, y, h){
    const R = S.R, bb = G.busBox;
    let ts = h * .9;
    if(st.tens && R.term){
      const T = R.tens, twos = R.pr.filter(p => p === 2).length, fives = R.pr.filter(p => p === 5).length, k = T.k;
      /* fit k pairs + "= 10 000" inside the division's own box */
      const eqU = .55 + mW([" = " + thou(T.bot)], .9);
      ts = Math.min(ts, (bb.w * .96) / (k * 2.18 + (k - 1) * .6 + eqU));
      cx = bb.x + bb.w / 2;
    }
    const gap = ts * .18;
    if(st.tens && R.term){
      const T = R.tens, twos = R.pr.filter(p => p === 2).length, fives = R.pr.filter(p => p === 5).length, k = T.k;
      /* k pairs of 2 and 5: those already there are amber, the ones added are blue */
      const pairW = ts * 2 + gap, W = k * pairW + (k - 1) * ts * .6, eqW = ts * (.55 + mW([" = " + thou(T.bot)], .9)), x0 = Math.max(bb.x + ts * .1, cx - (W + eqW) / 2);
      for(let i = 0; i < k; i++){
        const px = x0 + i * (pairW + ts * .6);
        const has2 = i < twos, has5 = i < fives;
        add({ id:"t2_" + i, k:"tile", t:"2", x:px + ts / 2, y, s:ts, pal:has2 ? TILE : { f:BLUEF, s:BLUE, t:BLUED }, z:5, from:has2 ? { y:y + ts * .3 } : { y:y - ts * .9, o:0 } }, has2 ? .05 : .35, has2 ? .4 : .75);
        add({ id:"t5_" + i, k:"tile", t:"5", x:px + ts * 1.5 + gap, y, s:ts, pal:has5 ? TILE : { f:BLUEF, s:BLUE, t:BLUED }, z:5, from:has5 ? { y:y + ts * .3 } : { y:y - ts * .9, o:0 } }, has5 ? .05 : .35, has5 ? .4 : .75);
        add({ id:"t10_" + i, k:"u", t:"10", x:px + pairW / 2, y:y + ts * .95, h:ts * .42, col:GREEN, wt:900, z:5 }, .6, .9);
      }
      const ex = x0 + W + ts * .55;
      add({ id:"tEq", k:"m", toks:[" = " + thou(T.bot)], x:ex, y, h:ts * .9, anchor:"start", col:GREEN, z:5 }, .7, 1);
      add({ id:"tCap", k:"u", t:`${R.qs} × ${T.m} = ${thou(T.bot)}`, x:cx, y:y - ts * 1.05, h:ts * .4, col:MUTED, wt:850, z:5 }, .4, .8);
    } else if(st.why){
      const pr = R.pr.length ? R.pr : [R.qs], W = pr.length * ts + (pr.length - 1) * gap, x0 = cx - W / 2;
      pr.forEach((p, i) => {
        const bad = p !== 2 && p !== 5;
        add({ id:"tw" + i, k:"tile", t:String(p), x:x0 + i * (ts + gap) + ts / 2, y, s:ts, pal:bad ? { f:LOOPF, s:LOOP, t:LOOPD } : TILE, z:5 }, .3, .7);
      });
      const badOnes = pr.filter(p => p !== 2 && p !== 5);
      const bads = [...new Set(badOnes)].map(String);
      add({ id:"twCap", k:"u", t:`${pr.length > 1 ? `${R.qs} = ${pr.join(" × ")}: ` : ""}${listAnd(bads)} ${bads.length > 1 ? "aren't" : "isn't"} a 2 or a 5, so it never reaches 0`, x:cx, y:y + ts * .95, h:ts * .4, col:LOOPD, wt:850, z:5 }, .5, .9);
    }
  }
  function buildTL1(){
    layout1();
    const R = S.R, n = R.ds.length;
    let st = {}, prev = null;
    const K = (id, p, ch) => { const i = IDX[id]; if(i == null) return; st = Object.assign({}, st, ch); const sc = sc1(st, prev); TL[i].push({ p, sc }); prev = sc; };
    K("share", 1, { div:1 });
    K("whole", 1, { wh:1, nd:0 });
    K("d1", 1, { nd:1 });
    K("d2", 1, { nd:2 });
    if(IDX.more != null){ const m = n - 2; for(let j = 1; j <= m; j++) K("more", j / m, { nd:2 + j }); }
    if(R.end === "stop"){
      K("stop", 1, { stop:1, ans:1, zl:1 });
      K("tens", 1, { tens:1 });
    } else {
      K("back", 1, { loop:1, rings:1, ext:1 });
      K("dots", 1, { rings:0, qdots:1, ans:1 });
      K("why", 1, { why:1 });
    }
    K("pct", 1, { pct:1 });
    K("mis", 1, { mis:1 });
    K("ans", 1, { ansHl:1, tag:1, why:0, tens:0, zl:0 });
  }
  /* a node of the dial */
  function drawNode(g, o, opS){
    const gg = E("g", { opacity:opS }, g), r = o.r;
    if(o.cur > .01) E("circle", { cx:o.x, cy:o.y, r:r * 1.55, fill:"rgba(124,58,237,.14)", opacity:clamp(o.cur, 0, 1).toFixed(3) }, gg);
    E("circle", { cx:o.x, cy:o.y, r, fill:"#fff", stroke:o.zero ? "#86efac" : "#cbd5e1", "stroke-width":o.zero ? 2.2 : 1.6 }, gg);
    const v = clamp(o.v, 0, 1), lp = clamp(o.lp, 0, 1), st = clamp(o.st, 0, 1);
    if(v > .01) E("circle", { cx:o.x, cy:o.y, r, fill:REM, opacity:(v * (1 - lp)).toFixed(3) }, gg);
    if(v * lp > .01) E("circle", { cx:o.x, cy:o.y, r, fill:LOOP, opacity:(v * lp).toFixed(3) }, gg);
    if(st > .01) E("circle", { cx:o.x, cy:o.y, r:r * (1 + .25 * st), fill:STOPC, opacity:st.toFixed(3) }, gg);
    if(o.un > .01) E("circle", { cx:o.x, cy:o.y, r:r * 1.32, fill:"none", stroke:REM, "stroke-width":1.4, "stroke-dasharray":"3 3", opacity:clamp(o.un, 0, 1).toFixed(3) }, gg);
    const lit = Math.max(v, st), fz = r * (o.lab.length > 1 ? .92 : 1.08);
    txtRun(gg, o.lab, o.x, o.y + r * .04, fz, lit > .5 ? "#fff" : (o.zero ? GREEN : MUTED), "middle");
  }
  /* an arrow from one remainder to the next (a bow towards the middle, or a small loop) */
  function drawDArr(g, o, opS){
    const dr = clamp(o.dr, 0, 1); if(dr < .01) return;
    const lp = clamp(o.lp, 0, 1), st = clamp(o.st, 0, 1), col = st > .5 ? STOPC : null;
    let pts = [];
    if(o.self){
      const ux = Math.cos(o.ang), uy = Math.sin(o.ang), lr = o.rr * 1.05, lx = o.x0 + ux * (o.rr + lr * .8), ly = o.y0 + uy * (o.rr + lr * .8);
      const a0 = o.ang + Math.PI + .95, a1 = o.ang + Math.PI - .95 + 2 * Math.PI;
      for(let i = 0; i <= 30; i++){ const a = lerp(a0, a1, i / 30); pts.push([lx + Math.cos(a) * lr, ly + Math.sin(a) * lr]); }
    } else {
      const mx = (o.x0 + o.x1) / 2, my = (o.y0 + o.y1) / 2, k = .32;
      const cxp = mx + (o.cx - mx) * k, cyp = my + (o.cy - my) * k;
      const Q = t => [(1 - t) * (1 - t) * o.x0 + 2 * (1 - t) * t * cxp + t * t * o.x1, (1 - t) * (1 - t) * o.y0 + 2 * (1 - t) * t * cyp + t * t * o.y1];
      const all = []; for(let i = 0; i <= 40; i++) all.push(Q(i / 40));
      const gap = o.rr + 3;
      pts = all.filter(p => Math.hypot(p[0] - o.x0, p[1] - o.y0) > gap && Math.hypot(p[0] - o.x1, p[1] - o.y1) > gap + 2);
      if(pts.length < 2) return;
    }
    const nShow = Math.max(2, Math.round(pts.length * dr)), sub = pts.slice(0, nShow);
    const d = sub.map((p, i) => (i ? "L" : "M") + p[0].toFixed(1) + "," + p[1].toFixed(1)).join("");
    const sw = Math.max(1.6, o.rr * .2).toFixed(2);
    const draw1 = (c, op) => { E("path", { d, fill:"none", stroke:c, "stroke-width":sw, "stroke-linecap":"round", opacity:op }, g);
      if(dr > .95){ const a = sub[sub.length - 1], b = sub[sub.length - 2]; arrowHead(g, a[0], a[1], Math.atan2(a[1] - b[1], a[0] - b[0]), Math.max(7, o.rr * .7), c, op); } };
    if(col) draw1(col, opS);
    else { if(lp < .99) draw1(REM, ((1 - lp) * +opS).toFixed(3)); if(lp > .01) draw1(LOOP, (lp * +opS).toFixed(3)); }
  }

  /* =====================================================================
     TAB 2: place value (terminating), or the tapes: shift, line up, subtract
     ===================================================================== */
  function lowerBoxes(y0){
    const W = G.W, H = G.H, pad = Math.max(10, G.fs * .7), box = { x:pad, y:y0, w:W - 2 * pad, h:H - y0 - pad };
    if(box.w >= 640) return { frac:{ x:box.x, y:box.y, w:box.w * .27, h:box.h }, tiles:{ x:box.x + box.w * .27, y:box.y, w:box.w * .37, h:box.h }, check:{ x:box.x + box.w * .64, y:box.y, w:box.w * .36, h:box.h }, wide:true, box };
    if(H > W * 1.1){
      /* portrait (phones): the fraction over the tiles, each across the whole width */
      const h1 = box.h * .42;
      return { frac:{ x:box.x, y:box.y, w:box.w, h:h1 }, tiles:{ x:box.x, y:box.y + h1, w:box.w, h:box.h - h1 }, check:box, wide:false, box };
    }
    const h2 = box.h / 2;
    return { frac:{ x:box.x, y:box.y, w:box.w * .36, h:h2 }, tiles:{ x:box.x + box.w * .36, y:box.y, w:box.w * .64, h:h2 }, check:{ x:box.x, y:box.y + h2, w:box.w, h:h2 }, wide:false, box };
  }
  /* the prime tiles of a top and a bottom, paired column by column */
  const resToks = (n, d) => [" = ", fracTok(n, d)].concat(n > d && d > 1 ? [" = " + Math.floor(n / d), fracTok(n % d, d)] : []);
  function tilesLayout(N, D, box, n, d){
    const F = factorsPair(N, D), cols = F.pairs.length + Math.max(F.top.length, F.bot.length);
    const tU = cols * 1.22, rU = 1.05 + mW(resToks(n, d), .95);
    const ts = Math.max(11, Math.min(box.h / 3.9, (box.w * .97) / (tU + rU + .4), Math.max(G.fs * 1.6, 30)));
    const gx = ts * 1.22, W = cols * gx, x0 = box.x + (box.w - (tU + rU) * ts) / 2 + gx / 2, yT = box.y + box.h / 2 - ts * .8, yB = box.y + box.h / 2 + ts * .8;
    return { F, cols, ts, gx, x0, yT, yB, yBar:(yT + yB) / 2, xEnd:x0 + W - gx / 2 + ts * .6, ok:cols <= 10 && F.a.length && F.b.length };
  }
  function tilesSprites(m, add, TLy, N, D, st, n, d){
    const { F, ts, gx, x0, yT, yB, yBar } = TLy;
    if(!TLy.ok){
      add({ id:"tgAlt", k:"m", toks:[fracTok(thou(N), thou(D)), " = ", fracTok(n, d)], x:TLy.x0, y:yBar, h:ts * .9, anchor:"start", z:5 }, .2, .7);
      return;
    }
    let c = 0;
    const tp = { f:TILE.f, s:TILE.s, t:TILE.t };
    F.pairs.forEach((p, i) => {
      const x = x0 + c * gx; c++;
      add({ id:"tpT" + i, k:"tile", t:String(p), x, y:yT, s:ts, pal:tp, dg:st.pair ? 1 : 0, o:st.pair ? .5 : 1, z:5, from:{ y:yT - ts * .4 } }, .05 + i * .05, .4);
      add({ id:"tpB" + i, k:"tile", t:String(p), x, y:yB, s:ts, pal:tp, dg:st.pair ? 1 : 0, o:st.pair ? .5 : 1, z:5, from:{ y:yB + ts * .4 } }, .05 + i * .05, .4);
      if(st.pair){ add({ id:"tl" + i, k:"line", x0:x, x1:x, y0:yT + ts * .5, y1:yB - ts * .5, col:ONEC, sw:2.6, z:4, from:{ dr:0 } }, .45 + i * .05, .7); add({ id:"to" + i, k:"one", x:x + ts * .62, y:yBar, r:ts * .3, z:6 }, .6 + i * .04, .85); }
    });
    const c0 = c;
    F.top.forEach((p, i) => add({ id:"trT" + i, k:"tile", t:String(p), x:x0 + (c0 + i) * gx, y:yT, s:ts, pal:tp, z:5, from:{ y:yT - ts * .4 } }, .1 + i * .05, .45));
    F.bot.forEach((p, i) => add({ id:"trB" + i, k:"tile", t:String(p), x:x0 + (c0 + i) * gx, y:yB, s:ts, pal:tp, z:5, from:{ y:yB + ts * .4 } }, .1 + i * .05, .45));
    if(!F.top.length) add({ id:"trT1", k:"m", toks:["1"], x:x0 + c0 * gx, y:yT, h:ts * .8, anchor:"middle", col:ONEC, z:5 }, .7);
    const xr = x0 + (TLy.cols - 1) * gx;
    add({ id:"tbar", k:"line", x0:x0 - ts * .6, x1:xr + ts * .6, y0:yBar, y1:yBar, col:INK, sw:Math.max(1.6, ts * .07), z:4 }, .1, .5);
    if(st.pair) add({ id:"tres", k:"m", toks:resToks(n, d), x:xr + ts * 1.05, y:yBar, h:ts * .95, anchor:"start", col:GREEN, hl:st.ansHl ? 1 : 0, tall:2.6, z:6 }, .75, 1);
  }
  function layout2(){
    const W = G.W, H = G.H, q = S.q, R = S.R, pad = Math.max(10, G.fs * .7), k = q.kind;
    const L = {};
    if(k === "end"){
      const places = q.a.length, wd = String(q.w).length, cols = wd + places;
      const topH = H * .4 - pad;
      const h = Math.max(12, Math.min(topH / 2.9, (W - 2 * pad) / (cols * 2.15 + 1.2), G.fs * 2.1));
      const cw = Math.max(h * 1.9, Math.min(h * 3.6, (W - 2 * pad) / (cols + .6))), pw = h * .6;
      const totW = cols * cw + pw, x0 = (W - totW) / 2, yHead = pad + h * .7, yDig = yHead + h * 1.45;
      L.chart = { h, cw, pw, x0, yHead, yDig, wd, places,
        colX:j => j < wd ? x0 + (j + .5) * cw : x0 + wd * cw + pw + (j - wd + .5) * cw, ptX:x0 + wd * cw + pw / 2 };
      L.lower = lowerBoxes(H * .42);
    } else {
      const s = R.s, t = R.t, k2 = s + t;
      const big = String(Number(R.x.w + R.x.pre + R.x.blk)), I = Math.max(big.length, String(R.N).length, R.x.w.length);
      const labs = [mlabT(R.M2), mlabT(R.M1), mlabT(R.M2 - R.M1), "x"];
      const labU = Math.max(...labs.map(x => strW(x))) + 1.1;
      const topH = H * .5 - pad;
      const h = Math.max(12, Math.min(topH / 4.7, (W - 2 * pad) / (labU + I * .7 + .5 + 7 * .7 + 1.2), Math.max(G.fs * 1.9, 24)));
      const cw = h * .7, xl = pad + labU * h, xp = xl + h * .35 + I * cw + h * .14;
      const nV = clamp(Math.floor((W - pad - (xp + h * .2) - h * 1.15) / cw), 4, 26);
      const y0 = pad + h * 1.15, y1 = y0 + h * 1.5, yR = y1 + h * .85, y2 = yR + h * .85;
      L.tape = { h, cw, xl, xp, nV, y0, y1, yR, y2, I, k2, s, t,
        intX:j => xp - h * .14 - (j - .5) * cw, decX:c => xp + h * .14 + (c - .5) * cw };
      L.lower = lowerBoxes(Math.max(y2 + h * 1.1, H * .5));
    }
    const lo = L.lower;
    L.fracBox = lo.frac; L.tilesBox = lo.tiles; L.narrow = !lo.wide; L.checkBox = L.narrow ? lo.box : lo.check;
    const cb = L.checkBox; if(R.L) L.chk = busLayout(R.n, R.d, R.L, { x:cb.x + 6, y:cb.y + Math.max(14, G.fs * .9), w:cb.w - 12, h:cb.h - Math.max(14, G.fs * .9) * 2 }, IDX.pct != null ? 1.7 : .3, R.L.end === "loop" ? Math.min(R.L.period, 3) : 0, Math.max(G.fs * 1.45, 24));
    if(!R.whole && R.g > 1) L.tiles = tilesLayout(R.N, R.D, L.tilesBox, R.n, R.d);
    G.L2 = L;
  }
  /* the digits of x (source index i: 0 = ones, 1 = tenths…) as they sit on a row shifted k places */
  function rowDigits(k){
    const R = S.R, T = G.L2.tape, X = R.x, out = [];
    const nDec = T.nV + k + 2, dstr = digitsOf(X, nDec), wstr = X.w;
    const intStr = String(Number(wstr + dstr.slice(0, k)));
    const keepInt = intStr.length;
    /* whole-number digits of x: source indices 1 − len … 0 */
    for(let j = 0; j < wstr.length; j++) out.push({ i:j - wstr.length + 1, ch:wstr[j] });
    for(let i = 1; i <= nDec; i++) out.push({ i, ch:dstr[i - 1] });
    return out.map(o => { const p = o.i - k; return Object.assign(o, { p }); })
      .filter(o => o.p > 0 ? o.p <= T.nV : (1 - o.p) <= keepInt);
  }
  function tapeRow(m, add, row, k, y, fromRow, st){
    const T = G.L2.tape, h = T.h, R = S.R, idp = "r" + row + "_";
    const digs = rowDigits(k);
    digs.forEach(o => {
      const x = o.p > 0 ? T.decX(o.p) : T.intX(1 - o.p), tail = o.p > 0 ? clamp((T.nV + .8 - o.p) / 3.2, .18, 1) : 1;
      const hot = st.lineHot && o.p > 0, gone = st.gone && o.p > 0;
      const spr = { id:idp + o.i, k:"m", toks:[o.ch], x, y, h, anchor:"middle", col:hot ? LOOPD : INK, o:gone ? tail * .22 : tail, z:5 };
      if(fromRow){ const fp = o.i - fromRow.k; spr.from = { x:fp > 0 ? T.decX(fp) : T.intX(1 - fp), y:fromRow.y, o:fp > 0 && fp <= T.nV ? clamp((T.nV + .8 - fp) / 3.2, .18, 1) : 0 }; }
      add(spr, fromRow ? .0 : .05, fromRow ? 1 : .6);
    });
    add({ id:idp + "pt", k:"m", toks:["."], x:T.xp, y, h, anchor:"middle", z:5 }, fromRow ? .3 : .05, fromRow ? .8 : .5);
    add({ id:idp + "ell", k:"m", toks:["…"], x:T.decX(T.nV) + T.cw * .5 + h * .45, y, h, anchor:"middle", col:INK, o:.4, z:5 }, .5);
  }
  function sc2(st, prev){
    const m = new Map(), q = S.q, R = S.R, L = G.L2, fs = G.fs;
    const fresh = s => !prev || !prev.has(s);
    const add = (o, dl, de) => { if(fresh(o.id) && dl != null){ o.dl = dl; o.de = de == null ? Math.min(1, dl + .4) : de; } put(m, o); return o; };
    const away = L.narrow && (st.check || st.gap || st.pct || st.mis);
    if(q.kind === "end"){
      const C = L.chart, h = C.h, digs = (String(q.w) + q.a).split("");
      if(st.chart){
        const nm = ["ones", "tens", "hundreds"];
        digs.forEach((ch, j) => {
          const isW = j < C.wd, name = isW ? nm[C.wd - 1 - j] : PLACE[j - C.wd + 1], last = j === digs.length - 1;
          const x = C.colX(j), hdF = clamp(Math.min(h * .44, C.cw / (name.length * .58)), 9, 17);
          add({ id:"ph" + j, k:"u", t:name, x, y:C.yHead, h:hdF, col:last && st.lastHl ? BLUED : MUTED, wt:900, z:4 }, .05 + j * .05);
          add({ id:"pb" + j, k:"rect", x:x - C.cw * .44, y:C.yDig - h * .78, w:C.cw * .88, hh:h * 1.56, rx:h * .3, fill:last && st.lastHl ? BLUEF : "#fff", stroke:last && st.lastHl ? BLUE : "#cbd5e1", sw:last && st.lastHl ? 2.2 : 1.5, z:3 }, .05 + j * .05);
          add({ id:"pd" + j, k:"m", toks:[ch], x, y:C.yDig, h, anchor:"middle", z:5 }, .15 + j * .05);
        });
        add({ id:"ppt", k:"m", toks:["."], x:C.ptX, y:C.yDig, h:h * 1.1, anchor:"middle", z:5 }, .15);
      }
      if(st.over && !away){
        const B = L.fracBox, fh = Math.min(B.w / (Math.max(String(R.N).length, String(R.D).length) * .55 + 1.6), B.h / 3.8, Math.max(G.fs * 2, 26)), cx = B.x + B.w / 2, cy = B.y + B.h * .4;
        const ns = String(R.N), off = digs.length - ns.length;
        ns.split("").forEach((ch, i) => {
          const j = i + off, x = cx + (i - (ns.length - 1) / 2) * fh * .55;
          add({ id:"fn" + i, k:"m", toks:[ch], x, y:cy - fh * .62, h:fh, anchor:"middle", z:6, from:{ x:C.colX(j), y:C.yDig, h:C.h, o:1 } }, .05 + i * .06, .7 + i * .04);
        });
        const dw = Math.max(ns.length, String(R.D).length) * fh * .55 + fh * .5;
        add({ id:"fbar", k:"line", x0:cx - dw / 2, x1:cx + dw / 2, y0:cy, y1:cy, col:INK, sw:Math.max(1.8, fh * .07), z:5, from:{ dr:0 } }, .4, .75);
        add({ id:"fden", k:"m", toks:[thou(R.D)], x:cx, y:cy + fh * .66, h:fh, anchor:"middle", col:BLUED, z:6 }, .6, .95);
        add({ id:"fdl", k:"u", t:PLACE[q.a.length], x:cx, y:cy + fh * 1.45, h:clamp(fh * .36, 10, 15), col:BLUED, wt:900, z:6 }, .7, 1);
        if(st.ansHl && !L.tiles) add({ id:"fhl", k:"rect", x:cx - dw / 2 - fh * .3, y:cy - fh * 1.3, w:dw + fh * .6, hh:fh * 2.6, rx:fh * .4, fill:"none", stroke:GREEN, sw:2.4, z:4 }, .3);
      }
    } else {
      const T = L.tape, h = T.h;
      const lab = (row, M, y, extra) => add(Object.assign({ id:"lab" + row + "_" + M, k:"m", toks:[mlabT(M) + " ="], x:T.xl, y, h, anchor:"end", z:5 }, extra || {}), .1, .5);
      if(st.x){
        const k1 = st.k1 || 0;
        lab(1, Math.pow(10, k1), T.y1);
        tapeRow(m, add, 1, k1, T.y1, st.k1from != null ? { k:st.k1from, y:T.y1 } : null, st);
      }
      if(st.block){
        const k1 = st.k1 || 0, t = R.t, s0 = R.s - k1 + 1;
        for(let b = 0; b < 8; b++){
          const c0 = s0 + b * t, c1 = c0 + t - 1;
          if(c0 > T.nV) break;
          const xa = T.decX(c0) - T.cw * .46, xb = T.decX(Math.min(c1, T.nV)) + T.cw * .46;
          add({ id:"blk" + b, k:"rect", x:xa, y:T.y1 - h * .66, w:xb - xa, hh:h * 1.32, rx:h * .22, fill:b % 2 ? "rgba(234,88,12,.06)" : "rgba(234,88,12,.15)", stroke:b ? "none" : LOOP, sw:b ? 0 : 1.8, z:2 }, .1 + b * .07, .5 + b * .05);
        }
        if(st.blockLab) add({ id:"blkL", k:"u", t:`block: ${R.x.blk} (${plural(t, "digit")})`, x:T.decX(s0) - T.cw * .46, y:T.y1 + h * 1.0, h:clamp(h * .42, 10, 16), col:LOOPD, wt:900, anchor:"start", z:6 }, .4);
      }
      if(st.top){
        lab(0, R.M2, T.y0, { from:{ y:T.y1 } });
        tapeRow(m, add, 0, T.k2, T.y0, st.topFrom ? { k:st.k1 || 0, y:T.y1 } : null, st);
      }
      if(st.line){
        for(let c = 1; c <= T.nV; c++){
          const x = T.decX(c), a = clamp((T.nV + .8 - c) / 3.2, .18, 1);
          add({ id:"lk" + c, k:"line", x0:x, x1:x, y0:T.y0 + h * .48, y1:T.y1 - h * .5, col:LOOP, sw:2, o:a, z:4, from:{ dr:0 } }, Math.min(.85, .05 + c * .045), Math.min(1, .3 + c * .045));
        }
        add({ id:"lkb0", k:"rect", x:T.decX(1) - T.cw * .5, y:T.y0 - h * .62, w:T.decX(T.nV) - T.decX(1) + T.cw, hh:h * 1.24, rx:h * .25, fill:"rgba(234,88,12,.07)", z:1 }, .1, .5);
        add({ id:"lkb1", k:"rect", x:T.decX(1) - T.cw * .5, y:T.y1 - h * .62, w:T.decX(T.nV) - T.decX(1) + T.cw, hh:h * 1.24, rx:h * .25, fill:"rgba(234,88,12,.07)", z:1 }, .1, .5);
        const lt = "after the point: the same digits forever", lh = Math.min(clamp(h * .4, 10, 15), (G.W - 12) / uiW(lt, 1)), lw = uiW(lt, lh);
        add({ id:"lkF", k:"u", t:lt, x:clamp((T.decX(1) + T.decX(Math.min(T.nV, 12))) / 2, 6 + lw / 2, G.W - 6 - lw / 2), y:T.y0 - h * .92, h:lh, col:LOOPD, wt:900, anchor:"middle", z:6 }, .7);
      }
      if(st.sub){
        add({ id:"minus", k:"m", toks:["−"], x:T.xl - strW(mlabT(R.M1) + " =") * h - h * .45, y:T.y1, h, anchor:"middle", col:INK, z:5 }, .05, .35);
        add({ id:"rule", k:"line", x0:T.xl - strW(mlabT(R.M2) + " =") * h - h * .3, x1:T.decX(Math.min(T.nV, 8)) + T.cw * .5, y0:T.yR, y1:T.yR, col:INK, sw:Math.max(1.8, h * .07), z:4, from:{ dr:0 } }, .1, .45);
        lab(2, R.M2 - R.M1, T.y2);
        const ns = String(R.N);
        ns.split("").forEach((ch, j) => add({ id:"res" + j, k:"m", toks:[ch], x:T.intX(ns.length - j), y:T.y2, h, anchor:"middle", col:INK, z:5 }, .35 + j * .04, .7));
        if(!st.zerosGone){
          add({ id:"respt", k:"m", toks:["."], x:T.xp, y:T.y2, h, anchor:"middle", col:LOOPD, z:5 }, .45, .75);
          for(let c = 1; c <= Math.min(T.nV, 8); c++) add({ id:"rz" + c, k:"m", toks:["0"], x:T.decX(c), y:T.y2, h, anchor:"middle", col:LOOPD, o:clamp((8.8 - c) / 3.2, .2, .8), z:5 }, Math.min(.9, .45 + c * .04));
        }
      }
      if(st.gap) gapSprites(m, add, st);
    }
    /* x = N/D, the tiles, the check */
    if(st.solve && q.kind !== "end" && !away){
      const B = L.fracBox, fh = Math.min(B.w / (Math.max(String(R.N).length, String(R.D).length) * .6 + 2.4), B.h / 3.4, Math.max(G.fs * 1.9, 30));
      add({ id:"sol", k:"m", toks:["x = ", fracTok(thou(R.N), thou(R.D))].concat(R.whole ? [" = " + R.n] : []), x:B.x + B.w / 2, y:B.y + B.h / 2, h:fh, anchor:"middle", hl:st.ansHl && !L.tiles ? 1 : 0, tall:2.6, z:6, from:{ y:B.y + B.h / 2 + fh * .5 } }, .1, .6);
    }
    if(st.tiles && L.tiles && !away) tilesSprites(m, add, L.tiles, R.N, R.D, st, R.n, R.d);
    if(st.check && L.chk){
      const C = L.chk;
      busSprites(m, C, R.L, { div:1, wh:1, nd:R.L.ds.length, ext:R.L.end === "loop" ? 1 : 0, qdots:R.L.end === "loop" ? 1 : 0 }, "c", prev);
      add({ id:"chkL", k:"u", t:"two ways, one answer: divide back", x:L.checkBox.x + L.checkBox.w / 2, y:L.checkBox.y + Math.max(8, fs * .5), h:clamp(fs * .62, 10, 14), col:GREEN, wt:900, z:6 }, .3);
      if(st.checkOk) add({ id:"chkOk", k:"u", t:"✓ the same number", x:L.checkBox.x + L.checkBox.w / 2, y:L.checkBox.y + L.checkBox.h - Math.max(8, fs * .5), h:clamp(fs * .7, 11, 16), col:GREEN, wt:950, z:6 }, .7);
      /* the whole check fades in step by step */
      [...m.values()].forEach(o => { if(o.id[0] === "c" && fresh(o.id) && o.dl == null){ o.dl = .1; o.de = .7; } });
    }
    if(st.pct){ const B = L.checkBox, C = L.chk, py = C && IDX.check != null ? C.yBelow + C.h * .9 : B.y + B.h / 2; add({ id:"pct", k:"m", toks:[decTok(R.x), " = ", decTok(pctOf(R.n, R.d)), "%"], x:B.x + B.w / 2, y:py, h:Math.min(G.fs * 1.3, B.w / 9, C ? C.h * .85 : 99), anchor:"middle", col:BLUED, z:6 }, .2, .7); }
    if(st.mis){
      const M = misOf(q, R), B = L.lower.box, mh = Math.min(G.fs * .95, B.w / 16);
      add({ id:"mis", k:"m", toks:q.kind === "end" ? [decTok(R.x), " ≠ ", fracTok(thou(R.N), thou(M.t.split("/")[1] || 10))] : M.t === "×10" ? [mlabT(R.M1 * 10) + ": the tails don't line up"] : [decTok(R.x), " ≠ ", fracTok(q.b, 10)], x:B.x + B.w / 2, y:B.y + B.h - mh * (q.kind === "end" ? 1.5 : 1.1), h:mh, anchor:"middle", box:1, tall:q.kind === "end" || M.t !== "×10" ? 2.5 : 1.55, bf:MISF, bs:MISC, col:MISC, z:7 }, .2, .7);
    }
    return m;
  }
  /* the gap between 0.999… and 1, shrinking ten times each digit */
  function gapSprites(m, add, st){
    const R = S.R, q = S.q, L = G.L2, B = L.checkBox;
    const target = R.n / R.d, s = q.a.length, step = Math.pow(10, -(s + 1));
    const fh = clamp(Math.min(G.fs * .8, B.h / 12.2), 9, 18);
    const lo = target - step, x0 = B.x + B.w * .1, x1 = B.x + B.w * .9, y = B.y + fh * 3.6;
    const X = v => x0 + (v - lo) / (target - lo) * (x1 - x0);
    const tStr = trimZ(String(+target.toFixed(6)));
    add({ id:"gl", k:"line", x0, x1, y0:y, y1:y, col:LINE, sw:2.4, z:4 }, .05, .4);
    add({ id:"gtB", k:"line", x0:x1, x1, y0:y - 12, y1:y + 12, col:GREEN, sw:2.6, z:4 }, .1);
    add({ id:"gLB", k:"u", t:tStr, x:x1, y:y + fh * 1.45, h:fh, col:GREEN, wt:900, z:5 }, .15);
    const xn = B.x + B.w * .42, rows = [];
    for(let j = 1; j <= 3; j++){
      const v = target - Math.pow(10, -(s + j)), x = X(v), lab = trimZ(v.toFixed(s + j)), gp = trimZ(Math.pow(10, -(s + j)).toFixed(s + j));
      add({ id:"gp" + j, k:"circ", x, y, r:Math.max(3.5, fh * .28), fill:BLUE, z:6 }, .1 + j * .18, .3 + j * .18);
      if(j < 3) add({ id:"gpl" + j, k:"u", t:lab, x, y:y - fh * (j === 1 ? 1.2 : 2.3), h:fh * .9, col:BLUED, wt:900, z:6 }, .15 + j * .18, .35 + j * .18);
      rows.push([lab, `is ${gp} short of ${tStr}`, BLUED]);
    }
    rows.push([null, `is not short at all: it is ${tStr}`, GREEN]);
    rows.forEach((r, i) => {
      const yy = y + fh * (3.1 + i * 1.45), dl = .3 + i * .16;
      if(r[0] == null) add({ id:"grn" + i, k:"m", toks:[decTok(R.x)], x:xn, y:yy, h:fh * 1.1, col:r[2], anchor:"end", z:6 }, dl, dl + .25);
      else add({ id:"grn" + i, k:"u", t:r[0], x:xn, y:yy, h:fh, col:r[2], wt:900, anchor:"end", z:6 }, dl, dl + .25);
      add({ id:"grt" + i, k:"u", t:r[1], x:xn + fh * .5, y:yy, h:fh * .9, col:i === 3 ? GREEN : MUTED, wt:i === 3 ? 950 : 800, anchor:"start", z:6 }, dl, dl + .25);
    });
  }
  function buildTL2(){
    layout2();
    const q = S.q, R = S.R;
    let st = {}, prev = null;
    const K = (id, p, ch) => { const i = IDX[id]; if(i == null) return; st = Object.assign({}, st, ch); const sc = sc2(st, prev); TL[i].push({ p, sc }); prev = sc; };
    if(q.kind === "end"){
      K("place", 1, { chart:1, lastHl:1 });
      K("over", 1, { over:1 });
      if(IDX.simp != null){ K("simp", .45, { tiles:1, pair:0 }); K("simp", 1, { pair:1 }); }
      K("check", 1, { check:1, checkOk:1 });
      K("pct", 1, { pct:1 });
      K("mis", 1, { mis:1, checkOk:0 });
      K("ans", 1, Object.assign({ ansHl:1, mis:0, checkOk:1 }, G.L2.narrow ? { check:0, checkOk:0, pct:0 } : {}));
      return;
    }
    K("x", 1, { x:1, k1:0 });
    K("block", 1, { block:1, blockLab:1 });
    if(R.s) K("first", 1, { block:0, blockLab:0, k1:R.s, k1from:0 });
    st.k1from = null;
    K("shift", 1, { block:0, blockLab:0, top:1, topFrom:1, k1from:null });
    st.topFrom = 0;
    K("line", 1, { line:1, lineHot:1, topFrom:0 });
    K("sub", .6, { sub:1, gone:1 }); K("sub", 1, { zerosGone:1 });
    K("solve", 1, { solve:1, line:0, lineHot:0 });
    if(IDX.simp != null){ K("simp", .45, { tiles:1, pair:0 }); K("simp", 1, { pair:1 }); }
    K("gap", 1, { gap:1 });
    K("check", 1, { gap:0, check:1, checkOk:1 });
    K("mis", 1, { mis:1, checkOk:0 });
    K("ans", 1, Object.assign({ ansHl:1, mis:0, checkOk:1 }, G.L2.narrow ? { check:0, checkOk:0, gap:0 } : {}));
  }

  /* =====================================================================
     TAB 3: the number line (it zooms), a square root drawn exactly, π rolled out,
     and six numbers sorted onto the line
     ===================================================================== */
  const fmtV = (v, dec) => { let s = v.toFixed(Math.max(0, dec)); if(/^-0(\.0*)?$/.test(s)) s = s.replace("-", ""); return s.replace("-", "−"); };
  function winAt(t, lo, hi, x0, x1, padU){
    const w = (hi - lo) * (padU || 1.7), a = (lo + hi) / 2 - w / 2;
    return { t, f:(t - a) / w, lw:Math.log10(w) };
  }
  function layout3(){
    const W = G.W, H = G.H, q = S.q, R = S.R, fs = G.fs, pad = Math.max(12, fs * .8), k = q.kind;
    const L = { pad, x0:pad + fs * .6, x1:W - pad - fs * .6, labF:clamp(fs * .74, 10, 17) };
    L.yZ = H * .44;
    if(k === "root2" || k === "root"){
      if(R.ab){
        const s = R.ab[0] + R.ab[1];
        L.yL = H - pad - L.labF * 2.4;
        const u = Math.min((L.x1 - L.x0) / (s + 1.3), (L.yL - pad - fs * 1.6) / (s + .2));
        const w0 = (L.x1 - L.x0) / u, a0 = s / 2 - w0 / 2 + .1;
        L.u = u; L.a0 = a0; L.w0 = w0; L.s = s;
        L.X = v => L.x0 + (v - a0) / w0 * (L.x1 - L.x0);
        L.Y = v => L.yL - v * u;
        L.win0 = { t:R.val, f:(R.val - a0) / w0, lw:Math.log10(w0) };
      } else {
        L.yL = L.yZ;
        const top = R.a0 + 2, a0 = -.6, w0 = top + 1.2;
        L.win0 = { t:R.val, f:(R.val - a0) / w0, lw:Math.log10(w0) };
        L.winB = winAt(R.val, R.a0, R.a0 + 1, L.x0, L.x1, 1.55);
      }
      L.wins = R.lv.map(v => winAt(R.val, v.loV, v.hiV, L.x0, L.x1, 1.7));
      const deep = Math.pow(10, -7), lo7 = Math.floor(R.val / deep) * deep;
      L.winMore = winAt(R.val, lo7, lo7 + deep, L.x0, L.x1, 1.7);
    } else if(k === "pi"){
      L.yL = H * .72;
      let w0 = 4.1, u = (L.x1 - L.x0) / w0;
      if(u > L.yL - pad - fs * 1.4){ u = L.yL - pad - fs * 1.4; w0 = (L.x1 - L.x0) / u; }
      const a0 = 1.65 - w0 / 2;
      L.u = u; L.a0 = a0; L.w0 = w0;
      L.win0 = { t:PI, f:(PI - a0) / w0, lw:Math.log10(w0) };
      L.wins = R.lv.map(v => winAt(PI, v.loV, v.hiV, L.x0, L.x1, v.k === 2 ? 2.2 : 1.7));
    } else {
      L.yL = H * .56;
      const lo = Math.floor(R.lo) - .6, hi = Math.ceil(R.hi) + .6, w0 = hi - lo;
      L.win0 = { t:lo, f:0, lw:Math.log10(w0) };
      L.X = v => L.x0 + (v - lo) / w0 * (L.x1 - L.x0);
      /* the cards: a row along the top, then a lane above the line (rational) or below it (irrational) */
      const ch = clamp(H * .105, 34, 66), fh = ch * .5;
      const cards = R.cards.map(c => {
        const ft = cardToks(c), fw = mW(ft, fh) + fh * 1.1;
        const bt = cardToks(c).concat(c.bfr ? [" = ", { fr:c.bfr }] : c.f === "pat" ? [] : [" = ", decTok(c.dec)]), bw = Math.max(mW(bt, fh * .78), uiW(c.rat ? "rational" : "irrational", fh * .5)) + fh * 1.1;
        return { c, ft, bt, fw, bw };
      });
      const tot = cards.reduce((s, c) => s + c.fw, 0), gap = Math.max(8, (W - 2 * pad - tot) / 7);
      let x = pad + gap;
      cards.forEach(c => { c.x0 = x + c.fw / 2; c.y0 = pad + ch * .62; x += c.fw + gap; });
      const yRat = L.yL - ch * 1.25 - 8, yIrr = L.yL + ch * 1.25 + L.labF * .9;
      ["rat", "irr"].forEach(side => {
        const list = cards.filter(c => (side === "rat") === c.c.rat).sort((p, r) => p.c.v - r.c.v);
        list.forEach(c => { c.x1 = L.X(c.c.v); c.y1 = side === "rat" ? yRat : yIrr; });
        for(let it = 0; it < 60; it++){
          for(let i = 1; i < list.length; i++){ const a = list[i - 1], b = list[i], need = (a.bw + b.bw) / 2 + 10; if(b.x1 - a.x1 < need){ const d = (need - (b.x1 - a.x1)) / 2; a.x1 -= d; b.x1 += d; } }
          list.forEach(c => { c.x1 = clamp(c.x1, pad + c.bw / 2, W - pad - c.bw / 2); });
        }
      });
      L.cards = cards; L.ch = ch; L.fh = fh; L.yRat = yRat; L.yIrr = yIrr;
    }
    G.L3 = L;
  }
  const nlS = (win, y, o) => Object.assign({ id:"nl", k:"nl", x0:G.L3.x0, x1:G.L3.x1, y, t:win.t, f:win.f, lw:win.lw, z:2 }, o || {});
  function sc3(st, prev){
    const m = new Map(), q = S.q, R = S.R, L = G.L3, fs = G.fs, k = q.kind;
    const fresh = s => !prev || !prev.has(s);
    const add = (o, dl, de) => { if(fresh(o.id) && dl != null){ o.dl = dl; o.de = de == null ? Math.min(1, dl + .4) : de; } put(m, o); return o; };
    const lf = L.labF;
    if(st.nl) add(nlS(st.win || L.win0, st.ny == null ? L.yL : st.ny, { de:st.nde }), 0, .5);
    if(k === "root2" || k === "root"){
      const ab = R.ab;
      if(ab && st.con){
        const [a, b] = ab, s = a + b, X = L.X, Y = L.Y, out = .3;
        const P = (x, y) => [X(x), Y(y)];
        add({ id:"bigSq", k:"rect", x:X(0), y:Y(s), w:X(s) - X(0), hh:Y(0) - Y(s), fill:"rgba(148,163,184,.06)", stroke:LINE, sw:2.2, z:3, out }, .05, .5);
        for(let i = 1; i < s; i++){
          add({ id:"gv" + i, k:"line", x0:X(i), x1:X(i), y0:Y(0), y1:Y(s), col:"#cbd5e1", sw:1.2, z:2, out }, .3, .7);
          add({ id:"gh" + i, k:"line", x0:X(0), x1:X(s), y0:Y(i), y1:Y(i), col:"#cbd5e1", sw:1.2, z:2, out }, .3, .7);
        }
        if(st.bigLab){
          const bt = `${s} × ${s} = ${s * s}`, bh = clamp(fs * .8, 11, 18), bw = uiW(bt, bh), right = X(s) + fs * .4 + bw <= G.W - 6;
          add({ id:"bigL", k:"u", t:bt, x:right ? X(s) + fs * .4 : (X(0) + X(s)) / 2, y:right ? Y(s) + fs * .7 : Y(s / 2), h:bh, col:LINE, wt:900, anchor:right ? "start" : "middle", halo:right ? 0 : 1, z:6, out }, .5);
        }
        if(st.tilt){
          const T = [[a, 0], [s, a], [b, s], [0, b]];
          const corners = [[[0, 0], [a, 0], [0, b]], [[a, 0], [s, 0], [s, a]], [[s, a], [s, s], [b, s]], [[b, s], [0, s], [0, b]]];
          corners.forEach((c, i) => add({ id:"cn" + i, k:"poly", pts:c.map(p => P(p[0], p[1])), fill:"rgba(148,163,184,.22)", stroke:"#94a3b8", sw:1.2, z:3, out }, .1 + i * .08, .45 + i * .08));
          add({ id:"tiltSq", k:"poly", pts:T.map(p => P(p[0], p[1])), fill:"rgba(34,197,94,.16)", stroke:GREEN, sw:2.6, z:4, out }, .45, .85);
          const ca = a * b / 2, cl = ca === .5 ? "½" : ca % 1 ? `${ca}` : String(ca);
          corners.forEach((c, i) => { const cx = (c[0][0] + c[1][0] + c[2][0]) / 3, cy = (c[0][1] + c[1][1] + c[2][1]) / 3; add({ id:"cl" + i, k:"m", toks:[cl], x:X(cx), y:Y(cy), h:clamp(L.u * .22, 10, fs), anchor:"middle", col:MUTED, z:5, out }, .3 + i * .08); });
          add({ id:"tiltL", k:"u", t:`area ${s * s} − ${4 * ca} = ${R.n}`, x:X(s / 2), y:Y(s * .7), h:clamp(L.u * .2 * Math.min(1, s / 2.2), 10, fs * .95), col:GREEN, wt:950, halo:1, z:6, out }, .75);
        }
        if(st.diag){
          add({ id:"rect", k:"rect", x:X(0), y:Y(b), w:X(a) - X(0), hh:Y(0) - Y(b), fill:"rgba(37,99,235,.08)", stroke:BLUE, sw:2, dash:"6 4", z:4, out }, .05, .4);
          add({ id:"side", k:"line", x0:X(0), y0:Y(b), x1:X(a), y1:Y(0), col:GREEN, sw:4, z:6, out }, .1, .5);
          add({ id:"diagL", k:"line", x0:X(0), y0:Y(0), x1:X(a), y1:Y(b), col:BLUE, sw:4, z:6, out, from:{ dr:0 } }, .45, .95);
          add({ id:"diagT", k:"m", toks:[{ rad:String(R.n) }], x:X(a / 2) - fs * .2, y:Y(b / 2) - fs * .55, h:clamp(fs * 1.05, 13, 26), anchor:"end", col:BLUED, z:7, out }, .8);
        }
        if(st.swing){
          const th0 = Math.atan2(b, a), r = Math.sqrt(R.n) * L.u;
          add({ id:"arc", k:"arcS", x:X(0), y:Y(0), r, a0:th0, a1:0, dr:1, col:BLUE, sw:2, dash:"7 5", z:5, out, from:{ dr:0 } }, .1, .9);
          add({ id:"rad", k:"line", x0:X(0), y0:Y(0), x1:X(0) + r, y1:Y(0), col:BLUE, sw:4, z:6, out, from:{ x1:X(a), y1:Y(b) } }, .1, .9);
          add({ id:"cmp", k:"circ", x:X(0), y:Y(0), r:5, fill:BLUE, z:7, out }, .05);
        }
      }
      /* the point, the interval, the squares */
      if(st.mark) add({ id:"mk", k:"vpin", pk:"dot", val:R.val, col:IRRC, toks:[{ rad:String(R.n) }].concat(st.digs ? [" = " + st.digs] : []), h:clamp(fs * 1.1, 13, 26), z:8 }, st.markDl == null ? .7 : st.markDl, 1);
      if(st.lvl != null){
        const v = st.lvl === "B" ? { loV:R.a0, hiV:R.a0 + 1, lo:String(R.a0), hi:String(R.a0 + 1), lo2:String(R.a0 * R.a0), hi2:String((R.a0 + 1) * (R.a0 + 1)) } : R.lv[st.lvl];
        const key = "L" + st.lvl;
        add({ id:"band" + key, k:"vpin", pk:"band", val0:v.loV, val1:v.hiV, fill:"rgba(15,118,110,.14)", stroke:"rgba(15,118,110,.55)", z:3, out:.25 }, .7, 1);
        add({ id:"sqA" + key, k:"vpin", pk:"chip", val:v.loV, dy:lf * 3.2, toks:[v.lo, { sup:"2" }, " = " + v.lo2], h:clamp(fs * .82, 11, 19), col:BLUED, cap:`less than ${R.n}`, capc:BLUED, z:6, out:.25 }, .72, 1);
        add({ id:"sqB" + key, k:"vpin", pk:"chip", val:v.hiV, dy:lf * 3.2, toks:[v.hi, { sup:"2" }, " = " + v.hi2], h:clamp(fs * .82, 11, 19), col:REMD, cap:`more than ${R.n}`, capc:REMD, z:6, out:.25 }, .78, 1);
      }
      if(st.never) neverSprites(m, add);
      if(st.mis){ const M = misOf(q, R); add({ id:"misc", k:"vpin", pk:"chip", val:R.val, dy:-(fs * 4.4), toks:[M.h.replace(/<[^>]+>/g, "")], h:clamp(fs * .9, 11, 19), col:MISC, box:1, bf:MISF, bs:MISC, z:9 }, .2, .7); }
    } else if(k === "pi"){
      if(st.roll != null) add({ id:"roll", k:"roll", cx:st.roll, lin:["cx"], diam:st.diam ? 1 : 0, z:5, out:.3 }, .05, .95);
      if(st.mark) add({ id:"mk", k:"vpin", pk:"dot", val:PI, col:IRRC, toks:["π"].concat(st.digs ? [" = " + st.digs] : []), h:clamp(fs * 1.1, 13, 26), below:st.roll != null ? 1 : 0, z:8 }, st.markDl == null ? .85 : st.markDl, 1);
      if(st.lvl != null){
        const v = R.lv[st.lvl];
        add({ id:"band" + st.lvl, k:"vpin", pk:"band", val0:v.loV, val1:v.hiV, fill:"rgba(15,118,110,.14)", stroke:"rgba(15,118,110,.55)", z:3, out:.25 }, .7, 1);
      }
      if(st.frac){
        add({ id:"p227", k:"vpin", pk:"dot", val:22 / 7, col:RATC, toks:[{ fr:["22", "7"] }, " = ", { dec:{ w:"3", pre:"", blk:"142857" } }], h:clamp(fs * .95, 12, 22), below:1, edge:1, z:7 }, .2, .7);
        add({ id:"p314", k:"vpin", pk:"dot", val:3.14, col:RATC, toks:["3.14"], h:clamp(fs * .95, 12, 22), below:1, lift:1, edge:1, z:7 }, .4, .8);
      }
    } else {
      const C = L.cards;
      C.forEach((c, i) => {
        const dec = st.dec > i, flip = st.flip === i;
        const on = dec || flip;
        const x = dec ? c.x1 : c.x0, y = dec ? c.y1 : c.y0;
        add({ id:"cd" + i, k:"card", x, y, w:on ? c.bw : c.fw, hh:L.ch * (on ? 1.18 : 1), fl:on ? 1 : 0, ci:i, z:dec ? 6 : 7 }, .05 + i * .06, .5 + i * .06);
        if(dec) add({ id:"ld" + i, k:"lead", x:c.x1, y:c.y1 + (c.c.rat ? 1 : -1) * L.ch * .59, val:c.c.v, col:c.c.rat ? RATC : IRRC, z:4, from:{ o:0 } }, .55, .95);
      });
      if(st.lanes){
        add({ id:"lnR", k:"u", t:"RATIONAL: the decimal stops or loops", x:L.pad, y:L.yRat - L.ch * .95, h:clamp(fs * .62, 10, 14), col:RATC, wt:950, anchor:"start", z:5 }, .2);
        add({ id:"lnI", k:"u", t:"IRRATIONAL: never stops, never loops", x:L.pad, y:Math.min(G.H - 10, L.yIrr + L.ch * .95), h:clamp(fs * .62, 10, 14), col:IRRC, wt:950, anchor:"start", z:5 }, .2);
      }
      if(st.all) add({ id:"real", k:"u", t:"rational + irrational = every point on the line: the real numbers", x:G.W / 2, y:Math.min(G.H - 8, L.yIrr + L.ch * 2.1), h:clamp(fs * .74, 11, 17), col:GREEN, wt:950, anchor:"middle", z:6 }, .3);
    }
    return m;
  }
  /* why √2 isn't a fraction: in a square every prime comes in pairs */
  function neverSprites(m, add){
    const W = G.W, H = G.H, fs = G.fs;
    const rowU = r => mW([r.lab], .78) + .6 + r.tiles.length * 1.2 + .3 + uiW(r.cap, .42);
    add({ id:"nvBg", k:"rect", x:W * .025, y:H * .06, w:W * .95, hh:H * .88, rx:22, fill:"#fff", stroke:"#e2e8f0", sw:1.5, z:20 }, .05, .4);
    const rows = [
      { lab:"6² = 36 = ", tiles:[2, 2, 3, 3], pairs:[[0, 1], [2, 3]], cap:"two 2s: an even number", col:GREEN },
      { lab:"2 × 5² = 50 = ", tiles:[2, 5, 5], pairs:[[1, 2]], cap:"one 2: an odd number", col:LOOPD }
    ];
    const uMax = Math.max(rowU(rows[0]), rowU(rows[1])), ts = Math.min(clamp(Math.min(H / 9, W / 16), 14, 46), W * .88 / uMax), gap = ts * .2;
    rows.forEach((r, ri) => {
      const y = H * (ri ? .52 : .3), lw = mW([r.lab], ts * .78), x0 = (W - uMax * ts) / 2;
      add({ id:"nvL" + ri, k:"m", toks:[r.lab], x:x0, y, h:ts * .78, anchor:"start", z:21 }, .15 + ri * .25);
      r.tiles.forEach((p, i) => add({ id:"nvT" + ri + "_" + i, k:"tile", t:String(p), x:x0 + lw + ts * .6 + i * (ts + gap), y, s:ts, pal:p === 2 ? { f:BLUEF, s:BLUE, t:BLUED } : TILE, z:22 }, .2 + ri * .25 + i * .04));
      r.pairs.forEach((pp, j) => { const xa = x0 + lw + ts * .6 + pp[0] * (ts + gap) - ts * .55, xb = x0 + lw + ts * .6 + pp[1] * (ts + gap) + ts * .55;
        add({ id:"nvP" + ri + "_" + j, k:"rect", x:xa, y:y - ts * .7, w:xb - xa, hh:ts * 1.4, rx:ts * .3, fill:"none", stroke:GREEN, sw:1.8, dash:"5 4", z:21 }, .35 + ri * .25); });
      add({ id:"nvC" + ri, k:"u", t:r.cap, x:x0 + lw + ts * .6 + r.tiles.length * (ts + gap) + ts * .3, y, h:ts * .42, col:r.col, wt:950, anchor:"start", z:22 }, .45 + ri * .25);
    });
    const s1 = "A square always has an even number of 2s; 2 × a square has an odd number.", s2 = "So a² = 2b² can't happen: √2 isn't a fraction.";
    const sh = Math.min(clamp(fs * .72, 11, 17), W * .9 / uiW(s1, 1));
    add({ id:"nvS", k:"u", t:s1, x:W / 2, y:H * .73, h:sh, col:INK, wt:850, z:22 }, .7);
    add({ id:"nvS2", k:"u", t:s2, x:W / 2, y:H * .73 + sh * 1.5, h:sh, col:IRRC, wt:950, z:22 }, .8);
  }
  function buildTL3(){
    layout3();
    const q = S.q, R = S.R, L = G.L3, k = q.kind;
    let st = {}, prev = null;
    const K = (id, p, ch) => { const i = IDX[id]; if(i == null) return; st = Object.assign({}, st, ch); const sc = sc3(st, prev); TL[i].push({ p, sc }); prev = sc; };
    if(k === "root2" || k === "root"){
      const dg = i => R.lv[i].lo + "…";
      K("line", 1, { nl:1 });
      if(R.ab){
        K("big", 1, { con:1, bigLab:1 });
        K("tilt", 1, { tilt:1, bigLab:0 });
        K("diag", 1, { diag:1 });
        K("swing", 1, { swing:1, mark:1 });
        K("z1", .35, { con:0, tilt:0, diag:0, swing:0, ny:L.yZ, nde:.35 });
        K("z1", 1, { win:L.wins[0], lvl:0, digs:dg(0), nde:1 });
      } else {
        K("between", 1, { win:L.winB, lvl:"B", mark:1, markDl:.45 });
        K("z1", 1, { win:L.wins[0], lvl:0, digs:dg(0) });
      }
      K("z2", 1, { win:L.wins[1], lvl:1, digs:dg(1) });
      K("z3", 1, { win:L.wins[2], lvl:2, digs:dg(2) });
      K("more", 1, { win:L.winMore, lvl:null, digs:R.digits + "…" });
      K("never", 1, { never:1 });
      K("mis", 1, { never:0, mis:1, win:L.wins[2], lvl:2 });
      K("ans", 1, { never:0, mis:0, win:L.wins[2], lvl:2, digs:R.lv[2].lo + "…" });
    } else if(k === "pi"){
      K("line", 1, { nl:1 });
      K("roll", 1, { roll:PI, diam:1, mark:1, markDl:.88 });
      K("z1", .3, { roll:null, ny:L.yZ, nde:.3 });
      K("z1", 1, { win:L.wins[0], lvl:0, digs:"3.1…", nde:1 });
      K("z2", 1, { win:L.wins[1], lvl:1, digs:"3.14…" });
      K("frac", 1, { frac:1 });
      K("z3", 1, { win:L.wins[2], lvl:2, digs:"3.141…" });
      K("ans", 1, { digs:"3.14159…" });
    } else {
      K("cards", 1, { nl:1, dec:0, flip:-1 });
      R.cards.forEach((c, i) => { K("c" + (i + 1), .4, { flip:i, lanes:1 }); K("c" + (i + 1), 1, { dec:i + 1, flip:-1 }); });
      K("all", 1, { all:1 });
    }
    /* the pi roll starts from a circle sitting at 0 */
    if(k === "pi" && IDX.roll != null){
      const sc0 = TL[IDX.line][0].sc, sc = new Map(sc0);
      put(sc, { id:"roll", k:"roll", cx:0, diam:1, z:5, out:.3 });
      TL[IDX.line][0].sc = sc;
    }
  }
  /* the number line: any window [a, a + w], with ticks and labels fading in as they gain room */
  function drawNL(g, o, opS){
    const w = Math.pow(10, o.lw), a = o.t - o.f * w, x0 = o.x0, x1 = o.x1, y = o.y, len = x1 - x0;
    const map = v => x0 + (v - a) / w * len;
    G.win = { a, w, x0, x1, y, map };
    const gg = E("g", { opacity:opS }, g), lf = G.L3 ? G.L3.labF : 13;
    E("line", { x1:(x0 - 10).toFixed(1), x2:(x1 + 10).toFixed(1), y1:y.toFixed(1), y2:y.toFixed(1), stroke:LINE, "stroke-width":2.4, "stroke-linecap":"round" }, gg);
    arrowHead(gg, x1 + 14, y, 0, 9, LINE, 1); arrowHead(gg, x0 - 14, y, Math.PI, 9, LINE, 1);
    const e0 = Math.floor(o.lw);
    for(let e = e0 - 3; e <= e0 + 1; e++){
      const s = Math.pow(10, e), px = s / w * len; if(px < 3 || w / s > 500) continue;
      const op = clamp((px - 3) / 8, 0, 1), L = clamp(3 + px * .06, 4, 14);
      const i0 = Math.ceil(a / s - 1e-9), i1 = Math.floor((a + w) / s + 1e-9);
      let d = ""; for(let i = i0; i <= i1; i++){ const x = map(i * s); d += `M${x.toFixed(1)},${(y - L).toFixed(1)}V${(y + L).toFixed(1)}`; }
      if(d) E("path", { d, stroke:LINE, "stroke-width":px > 40 ? 1.8 : 1.2, opacity:op.toFixed(3), fill:"none" }, gg);
    }
    const done = new Set();
    for(let e = e0 + 1; e >= e0 - 3; e--){
      const s = Math.pow(10, e), px = s / w * len; if(w / s > 200) continue;
      const dec = Math.max(0, -e), sample = fmtV(a + w / 2, dec), labW = strW(sample) * lf;
      const op = clamp((px - labW - 10) / 26, 0, 1); if(op < .02) continue;
      const i0 = Math.ceil(a / s - 1e-9), i1 = Math.floor((a + w) / s + 1e-9);
      for(let i = i0; i <= i1; i++){
        const v = i * s, key = Math.round(v * 1e9); if(done.has(key)) continue; done.add(key);
        const x = map(v); if(x < x0 - 2 || x > x1 + 2) continue;
        txtRun(gg, fmtV(v, dec), x, y + lf * 1.25, lf, MUTED, "middle").setAttribute("opacity", op.toFixed(3));
      }
    }
  }
  /* things pinned to a value on the line: the point, an interval, a chip */
  function drawPin(g, o, opS){
    const W = G.win; if(!W) return;
    const gg = E("g", { opacity:opS }, g), h = o.h || 14;
    if(o.pk === "band"){
      const xa = clamp(W.map(o.val0), W.x0 - 4, W.x1 + 4), xb = clamp(W.map(o.val1), W.x0 - 4, W.x1 + 4);
      if(xb - xa < 1) return;
      E("rect", { x:xa.toFixed(1), y:(W.y - 9).toFixed(1), width:(xb - xa).toFixed(1), height:18, rx:6, fill:o.fill, stroke:o.stroke, "stroke-width":1.4 }, gg);
      return;
    }
    let x = W.map(o.val);
    const out = x < W.x0 - 3 || x > W.x1 + 3;
    if(out){
      if(!o.edge) return;
      const right = x > W.x1, ex = right ? W.x1 - 4 : W.x0 + 4, ey = W.y - h * (o.below ? -2.6 : 2.2);
      E("line", { x1:(ex + (right ? -26 : 26)).toFixed(1), x2:ex.toFixed(1), y1:ey.toFixed(1), y2:ey.toFixed(1), stroke:o.col, "stroke-width":2.2 }, gg);
      arrowHead(gg, ex + (right ? 4 : -4), ey, right ? 0 : Math.PI, 8, o.col, 1);
      mDraw(gg, o.toks.slice(0, 1), ex + (right ? -32 : 32), ey, h * .85, o.col, right ? "end" : "start");
      return;
    }
    if(o.pk === "dot"){
      E("circle", { cx:x.toFixed(1), cy:W.y.toFixed(1), r:Math.max(4.5, h * .3).toFixed(1), fill:o.col, stroke:"#fff", "stroke-width":2 }, gg);
      const tw = mW(o.toks, h), dy = o.below ? h * (o.lift ? 4.6 : 2.9) : -h * 1.9;
      const lx = clamp(x, W.x0 + tw / 2 - 6, W.x1 - tw / 2 + 6), ly = W.y + dy;
      E("line", { x1:x.toFixed(1), x2:lx.toFixed(1), y1:(W.y + (o.below ? 7 : -7)).toFixed(1), y2:(ly + (o.below ? -h * .75 : h * .75)).toFixed(1), stroke:o.col, "stroke-width":1.6, opacity:.7 }, gg);
      E("rect", { x:(lx - tw / 2 - h * .35).toFixed(1), y:(ly - h * .78).toFixed(1), width:(tw + h * .7).toFixed(1), height:(h * 1.56).toFixed(1), rx:(h * .4).toFixed(1), fill:"rgba(255,255,255,.94)", stroke:o.col, "stroke-width":1.6 }, gg);
      mDraw(gg, o.toks, lx, ly, h, o.col, "middle");
      return;
    }
    if(o.pk === "chip"){
      const tw = mW(o.toks, h), cx = clamp(x, W.x0 + tw / 2, W.x1 - tw / 2), cy = W.y + (o.dy || 0);
      if(o.box) E("rect", { x:(cx - tw / 2 - h * .4).toFixed(1), y:(cy - h * .8).toFixed(1), width:(tw + h * .8).toFixed(1), height:(h * 1.6).toFixed(1), rx:(h * .4).toFixed(1), fill:o.bf, stroke:o.bs, "stroke-width":1.8 }, gg);
      mDraw(gg, o.toks, cx, cy, h, o.col, "middle");
      if(o.cap) ui(gg, o.cap, cx, cy + h * 1.05, h * .62, o.capc || MUTED, 1, "middle", 850);
    }
  }
  /* a number card for the sort: front (the number), back (its decimal and the verdict) */
  function drawCard(g, o, opS){
    const L = G.L3, c = L.cards[o.ci], fl = clamp(o.fl, 0, 1), sx = Math.abs(Math.cos(Math.PI * fl)), back = fl >= .5;
    if(sx < .02) return;
    const gg = E("g", { opacity:opS, transform:`translate(${o.x.toFixed(1)},${o.y.toFixed(1)}) scale(${sx.toFixed(3)},1)` }, g);
    const w = o.w, hh = o.hh, rat = c.c.rat, col = back ? (rat ? RATC : IRRC) : LINE;
    E("rect", { x:(-w / 2).toFixed(1), y:(-hh / 2).toFixed(1), width:w.toFixed(1), height:hh.toFixed(1), rx:(hh * .22).toFixed(1), fill:back ? (rat ? RATF : IRRF) : "#fff", stroke:col, "stroke-width":2 }, gg);
    if(!back) mDraw(gg, c.ft, 0, 0, L.fh, INK, "middle");
    else { mDraw(gg, c.bt, 0, -hh * .16, L.fh * .78, INK, "middle"); ui(gg, rat ? "rational" : "irrational", 0, hh * .27, L.fh * .5, col, 1, "middle", 950); }
  }
  function drawLead(g, o, opS){
    const W = G.win; if(!W) return;
    const x = W.map(o.val);
    E("line", { x1:o.x.toFixed(1), y1:o.y.toFixed(1), x2:x.toFixed(1), y2:W.y.toFixed(1), stroke:o.col, "stroke-width":1.8, opacity:(+opS * .8).toFixed(3) }, g);
    E("circle", { cx:x.toFixed(1), cy:W.y.toFixed(1), r:5.5, fill:o.col, stroke:"#fff", "stroke-width":2, opacity:opS }, g);
  }
  /* the circle 1 unit across, rolled along the line: after one turn it has gone π */
  function drawRoll(g, o, opS){
    const W = G.win; if(!W) return;
    const sc = (W.x1 - W.x0) / W.w, r = .5 * sc, th = o.cx / .5, X = W.map(o.cx), Yc = W.y - r - 1.2;
    const gg = E("g", { opacity:opS }, g);
    let d = ""; for(let i = 0; i <= 80; i++){ const t = th * i / 80; d += (i ? "L" : "M") + W.map(.5 * t - .5 * Math.sin(t)).toFixed(1) + "," + (W.y - 1.2 - (.5 - .5 * Math.cos(t)) * sc).toFixed(1); }
    if(th > .02) E("path", { d, fill:"none", stroke:"rgba(220,38,38,.55)", "stroke-width":1.8, "stroke-dasharray":"4 4" }, gg);
    E("circle", { cx:X.toFixed(1), cy:Yc.toFixed(1), r:r.toFixed(1), fill:"rgba(37,99,235,.07)", stroke:BLUE, "stroke-width":2.6 }, gg);
    for(let i = 0; i < 4; i++){ const a = th + i * Math.PI / 2; E("line", { x1:X.toFixed(1), y1:Yc.toFixed(1), x2:(X - r * Math.sin(a)).toFixed(1), y2:(Yc + r * Math.cos(a)).toFixed(1), stroke:"rgba(37,99,235,.35)", "stroke-width":1.4 }, gg); }
    E("circle", { cx:(X - r * Math.sin(th)).toFixed(1), cy:(Yc + r * Math.cos(th)).toFixed(1), r:6, fill:MISC, stroke:"#fff", "stroke-width":2 }, gg);
    if(o.diam > .01 && th < .05){
      E("line", { x1:(X).toFixed(1), y1:(Yc - r).toFixed(1), x2:X.toFixed(1), y2:(Yc + r).toFixed(1), stroke:BLUED, "stroke-width":2, opacity:o.diam.toFixed(3) }, gg);
      ui(gg, "1 unit across", X + r + 10, Yc, clamp(G.fs * .7, 10, 15), BLUED, o.diam.toFixed(3), "start", 900);
    }
  }

/* =====================================================================
   EXACT NUMBERS FOR THE QUIZ: a typed decimal (with its dots) or fraction
   is read into an exact fraction [N, D] of BigInts and compared by cross
   multiplying, so 0.1666 is never mistaken for 0.16̇.
   ===================================================================== */
const B = n => BigInt(n);
const P10 = k => 10n ** B(k);
const bgcd = (a, b) => { a = a < 0n ? -a : a; b = b < 0n ? -b : b; while(b){ const t = a % b; a = b; b = t; } return a; };
const eqV = (a, b) => a[0] * b[1] === b[0] * a[1];
const ltV = (a, b) => a[0] * b[1] * (a[1] * b[1] > 0n ? 1n : -1n) < b[0] * a[1] * (a[1] * b[1] > 0n ? 1n : -1n);
const valOf = (p, q) => [B(p), B(q)];
/* a decimal {w, pre, blk} as an exact fraction */
function decV(d){
  if(d.frac) return [d.n, d.d];
  const s = d.pre.length, t = d.blk.length;
  const wd = String(d.w).replace("−", "-").replace("-", "");
  let N, D;
  if(!t){ D = P10(s); N = B(wd) * D + B(d.pre || "0"); }
  else { N = B(wd + d.pre + d.blk) - B(wd + d.pre); D = P10(s + t) - P10(s); }
  return [d.neg || String(d.w).startsWith("−") ? -N : N, D];
}
/* read what was typed into a decimal box: digits, a point, maybe brackets round the
   digits that repeat; dots[] are the places (after the point) that were tapped */
function readDec(raw, dots, opt){
  opt = opt || {};
  let s = String(raw == null ? "" : raw).trim().replace(/[−–—]/g, "-").replace(/\s+/g, "").replace(/,/g, "").replace(/%$/, "");
  let ell = false;
  if(/(\.\.\.|…)$/.test(s)){ ell = true; s = s.replace(/(\.\.\.|…)$/, ""); }
  if(opt.frac && /^-?\d+\/\d+$/.test(s)){ const [a, b] = s.split("/"); if(/^0+$/.test(b)) return { err:"zero" }; return { frac:true, n:B(a), d:B(b), neg:a.startsWith("-") }; }
  if(/\//.test(s)) return { err:"slash" };
  const m = s.match(/^(-?)(\d*)(?:\.(\d*)(?:\((\d+)\))?)?$/);
  if(!m || (!m[2] && !m[3] && !m[4])) return { err:"read" };
  const neg = m[1] === "-", w = String(Number(m[2] || "0"));
  let pre, blk, trail = "", fd;
  if(m[4] != null){ pre = m[3] || ""; blk = m[4]; fd = pre + blk; }
  else {
    fd = m[3] || "";
    const ds = (dots || []).filter(i => i < fd.length).sort((a, b) => a - b);
    if(!ds.length){ pre = fd; blk = ""; }
    else { pre = fd.slice(0, ds[0]); blk = fd.slice(ds[0], ds[ds.length - 1] + 1); trail = fd.slice(ds[ds.length - 1] + 1); }
  }
  return { neg, w, pre, blk, trail, ell, fd, point:s.includes(".") };
}
const decOf = (p, q) => longDiv(p, q).dec;                  /* the exact decimal of p/q (the tool's short division) */
const qD = (p, q) => RD(decOf(p, q));
const EQ = `<span class="eqS">=</span>`;
const M = h => `<span class="nw">${h}</span>`;
const fr = (n, d) => hf(n, d);
const pctH = h => `${h}<span class="pc">%</span>`;
function frSimp(n, d){ const g = gcd(n, d); return [n / g, d / g]; }
function frH(n, d){ const [a, b] = frSimp(n, d); return b === 1 ? String(a) : hf(a, b); }
function mixedH(n, d){ const [a, b] = frSimp(n, d); if(b === 1) return String(a); if(a < b) return hf(a, b); return `${hf(a, b)} = ${Math.floor(a / b)}${hf(a % b, b, "sm")}`; }
const decFromParts = (w, a, b) => ({ w:String(w), pre:a, blk:b });

/* =====================================================================
   THE QUESTIONS
   ===================================================================== */
const NAMES = ["Ava", "Ben", "Zoe", "Leo", "Mia", "Kai", "Priya", "Noah", "Aisha", "Tane", "Grace", "Hassan", "Lily", "Oliver", "Sana", "Marco", "Chloe", "Jordan", "Ella", "Amira"];
let lastNames = [];
function who(){ let n; do { n = pick(NAMES); } while(lastNames.includes(n)); lastNames.unshift(n); lastNames.length = Math.min(lastNames.length, 6); return n; }
let USED = new Set();
const LVI = { sweet:0, mild:1, medium:2, spicy:3 };
/* a fresh pick: tries a maker until the key is new */
function fresh(make, keyOf){
  for(let t = 0; t < 400; t++){ const x = make(); if(x == null) continue; const k = keyOf(x); if(USED.has(k)) continue; USED.add(k); return x; }
  return make();
}
const fracPick = (qs, opt) => fresh(() => { const q = pick(qs); const ps = coprimeTo(q, 1, q - 1); if(!ps.length) return null; let p = pick(ps);
  if(opt && opt.big){ p = rnd(1, q <= 4 ? 4 : 2) * q + pick(ps); }
  if(opt && opt.ok && !opt.ok(p, q)) return null; return { p, q }; }, x => "f" + x.p + "/" + x.q);

/* ---- one question = one item ---- */
function item(o){
  let base = 0;
  (o.fields || []).forEach(f => { f.base = base; base += f.t === "frac" ? 3 : 1; });
  const s = { t:o.mc ? "mc" : o.sort ? "sort" : "fields", fields:o.fields || [], opts:o.mc || null, cards:o.sort || null, cat:o.cat, why:o.why,
    vals:[], dots:{}, picks:[], first:null, last:false, marks:null, nudges:0, nudgeText:null, sel:null, fixText:null, skipped:false };
  return Object.assign({ settled:false, correct:false, mStep:1, seen:false, lines:[], modelOpen:false, modelUsed:false, mq:null }, o, { steps:[s] });
}
const why = h => () => h;
function withModel(it, mq, stop, opt){
  if(!mq) return it;
  return Object.assign(it, { mq, stop:stop || "last", mqPct:!!(opt && opt.pct) });
}
/* where the model stops before checking, for each kind of board */
const STOP_DEC = "whole";                                    /* tab 1: 0 and the point, the first remainder */
const stopRootBefore = n => ABS[n] ? "swing" : "between";    /* the squeeze: the whole numbers shown, the zoom not */
const stopRootWhole = n => ABS[n] ? "diag" : "line";         /* between whole numbers: the root not on the line yet */
/* multiple choice: the right answer and three distinct wrong ones, shuffled */
function mcOf(right, wrongs, n){
  const seen = new Set([right]), opts = [{ h:right, ok:true }];
  wrongs.forEach(w => { if(opts.length < (n || 4) && !seen.has(w)){ seen.add(w); opts.push({ h:w, ok:false }); } });
  return shuffle(opts);
}
const mcFixed = (opts) => opts.map(([h, ok]) => ({ h, ok:!!ok }));

/* ---------------- FRACTION TO DECIMAL ---------------- */
const F2D_Q = {
  sweet:{ term:[2, 4, 5, 10, 20, 25], rec:[3, 9] },
  mild:{ term:[8, 16, 20, 25, 40], rec:[3, 9, 11], later:[6, 12, 15], big:[2, 4, 5, 8] },
  medium:{ rec:[11, 27, 33, 37], later:[6, 12, 15, 18, 22, 30, 36, 44], big:[3, 6, 7, 9] },
  spicy:{ rec:[7, 13, 14, 21, 26, 28], later:[12, 18, 22, 24, 30, 36, 44, 45] }
};
function decSlips(p, q){
  const out = [];
  if(String(p).length <= 3 && String(q).length <= 2) out.push({ V:decV({ w:String(p), pre:String(q), blk:"" }), msg:`${hf(p, q)} isn't ${p}.${q}: the fraction bar means divide, ${p} ÷ ${q}.` });
  out.push({ V:valOf(q, p), msg:`That's ${q} ÷ ${p}, upside down: ${hf(p, q)} means ${p} ÷ ${q}.` });
  return out;
}
/* write p/q as a decimal (the answer box takes dots) */
function gDec(lv, kind, opt){
  opt = opt || {};
  const Q = F2D_Q[lv], qs = kind === "big" ? Q.big : Q[kind];
  const { p, q } = fracPick(qs, { big:kind === "big", ok:(p, q) => { const L = longDiv(p, q); return L.ds.length <= 26 && (kind !== "term" || L.end === "stop") && (kind === "term" || kind === "big" || L.end === "loop"); } });
  const L = longDiv(p, q), D = L.dec;
  const it = { cat:"rn-dec", q:`Write as a decimal.${L.end === "loop" || lv !== "sweet" ? " If digits repeat, tap them to put dots on them." : " Tap to put dots on any digits that repeat."}`,
    lines:[`<span class="qx">${hf(p, q)}</span>${EQ}@F0@`], fields:[{ t:"dec", P:p, Q:q, dots:true, slips:decSlips(p, q) }],
    why:why(`${M(`${hf(p, q)} = ${p} ÷ ${q} = ${RD(D)}`)}: ${L.end === "stop" ? "the remainder reaches 0, so it stops" : `a remainder comes back, so ${D.blk.length === 1 ? "the " + D.blk : "the block " + D.blk} repeats forever`}.`) };
  return withModel(item(it), { tab:1, kind:L.end === "stop" ? "end" : (D.pre ? "later" : "loop"), p, q }, STOP_DEC);
}
/* does it stop or loop? */
function gStop(lv){
  const Q = F2D_Q[lv] || F2D_Q.mild, stop = Math.random() < .5;
  const qs = stop ? (Q.term || [8, 20, 25, 40]) : (Q.rec || [3, 9]).concat(Q.later || []);
  const { p, q } = fracPick(qs, { ok:(p, q) => longDiv(p, q).ds.length <= 26 });
  const L = longDiv(p, q), g = gcd(p, q), qs2 = q / g, pr = primesOf(qs2);
  const opts = mcFixed([["It stops: a <b>terminating</b> decimal", L.end === "stop"], ["The digits repeat forever: a <b>recurring</b> decimal", L.end === "loop"], ["The digits go on forever and never repeat", false]]);
  const it = { cat:"rn-stop", q:`Is the decimal for ${M(hf(p, q))} terminating or recurring?`, mc:opts,
    why:why(`${M(`${hf(p, q)} = ${RD(L.dec)}`)}. ${q} = ${primesOf(q).join(" × ")}: ${only25(qs2) ? "only 2s and 5s, so it stops" : `the ${pr.filter(x => x !== 2 && x !== 5)[0]} can't make a power of 10, so a remainder comes back and it repeats`}. A fraction never goes on forever without repeating.`) };
  return withModel(item(it), { tab:1, kind:L.end === "stop" ? "end" : "loop", p, q }, "d1");
}
/* what does the dot notation mean? */
function gDots(lv){
  const one = lv === "sweet" || Math.random() < .4;
  const d0 = String(rnd(1, 8)), d1 = String(pick([1, 2, 3, 4, 5, 6, 7, 8, 9].filter(x => String(x) !== d0)));
  const D = one ? { w:"0", pre:"", blk:d0 } : { w:"0", pre:"", blk:d0 + d1 };
  const spell = dd => "0." + digitsOf(dd, 8) + "…";
  const right = spell(D);
  const wrongs = one ? [`0.${d0}`, `0.${d0}0${d0}0${d0}0…`, `${d0}.${d0}${d0}${d0}${d0}…`] :
    [`0.${d0}${d1}`, spell({ w:"0", pre:d0, blk:d1 }), `0.${d0}${d1}${d1}${d0}${d1}${d1}…`];
  const it = { cat:"rn-dots", q:`What does ${M(RD(D))} mean?`, mc:mcOf(right, wrongs),
    why:why(one ? `One dot: just the ${d0} repeats, ${right}` : `Dots on the first and last digits that repeat: the block ${d0}${d1} repeats, ${right}`) };
  return item(it);
}
/* a fraction as a percentage */
function gPct(lv){
  const qs = lv === "sweet" ? [2, 4, 5, 10, 20, 25] : lv === "mild" ? [8, 40, 3, 16] : lv === "medium" ? [6, 12, 3, 9] : [12, 15, 6, 18, 7];
  const { p, q } = fracPick(qs, { ok:(p, q) => longDiv(100 * p, q).ds.length <= 12 });
  const D = pctOf(p, q);
  const it = { cat:"rn-pct", q:`Write as a percentage.${D.blk ? " If digits repeat, tap them to put dots on them." : ""}`,
    lines:[`<span class="qx">${hf(p, q)}</span>${EQ}@F0@<span class="unitW">%</span>`], fields:[{ t:"dec", P:100 * p, Q:q, dots:true, pct:true,
      slips:[{ V:decV(decOf(p, q)), msg:`That's the decimal: a percentage is out of 100, so × 100 moves the digits two places.` }] }],
    why:why(`${M(`${hf(p, q)} = ${qD(p, q)} = ${pctH(RD(D))}`)}: × 100 moves the digits two places.`) };
  return withModel(item(it), { tab:1, kind:"end", p, q }, STOP_DEC, { pct:true });
}
/* which is larger? a fraction against a decimal near it (or two recurring decimals) */
function gOrder(lv){
  if(lv === "medium" || lv === "spicy"){
    const a = String(rnd(1, 8)), b = String(rnd(+a + 1, 9));
    const pairs = [[{ w:"0", pre:"", blk:a + b }, { w:"0", pre:a, blk:b }], [{ w:"0", pre:a, blk:b }, { w:"0", pre:a + b, blk:"" }], [{ w:"0", pre:"", blk:a + b }, { w:"0", pre:a + b, blk:"" }]];
    const [x, y] = pick(pairs), vx = decV(x), vy = decV(y);
    const bigger = ltV(vx, vy) ? y : x;
    const opts = mcFixed([[RD(x), bigger === x], [RD(y), bigger === y], ["They are equal", false]]);
    const it = { cat:"rn-order", q:`Which is larger?`, mc:opts, mcMath:true,
      why:why(`Write the digits out: ${M(RD(x))} = 0.${digitsOf(x, 6)}… and ${M(RD(y))} = 0.${digitsOf(y, 6)}${y.blk ? "…" : ""}. Compare digit by digit: ${M(RD(bigger))} is larger.`) };
    return item(it);
  }
  const { p, q } = fracPick(lv === "sweet" ? [3, 4, 5, 8] : [3, 6, 8, 9, 11], { ok:(p, q) => p < q });
  const L = longDiv(p, q), v = p / q;
  const choices = [Math.floor(v * 10) / 10, Math.round(v * 100) / 100, Math.floor(v * 100) / 100, Math.ceil(v * 10) / 10].filter(x => x > 0 && x < 1);
  let dv = pick(choices); if(Math.abs(dv - v) < 1e-12 && Math.random() < .5) dv = pick(choices);
  const ds = String(+dv.toFixed(3)), dV = decV({ w:"0", pre:ds.split(".")[1] || "", blk:"" }), fV = valOf(p, q);
  const res = eqV(dV, fV) ? "eq" : ltV(dV, fV) ? "f" : "d";
  const opts = mcFixed([[hf(p, q), res === "f"], [ds, res === "d"], ["They are equal", res === "eq"]]);
  const it = { cat:"rn-order", q:`Which is larger?`, mc:opts, mcMath:true,
    why:why(`${M(`${hf(p, q)} = ${RD(L.dec)}`)}${L.end === "loop" ? " = 0." + digitsOf(L.dec, 5) + "…" : ""}. ${res === "eq" ? "They are the same number." : `So ${res === "f" ? M(hf(p, q)) : ds} is larger.`}`) };
  return withModel(item(it), { tab:1, kind:L.end === "stop" ? "end" : "loop", p, q }, STOP_DEC);
}
/* how many digits repeat? */
function gBlock(lv){
  const { p, q } = fracPick(lv === "mild" ? [11, 3, 9, 33] : [7, 13, 27, 37, 11, 33], { ok:(p, q) => longDiv(p, q).end === "loop" && longDiv(p, q).ds.length <= 26 });
  const L = longDiv(p, q);
  const it = { cat:"rn-dots", q:`${M(hf(p, q))} is a recurring decimal. How many digits are in the block that repeats?`,
    lines:[`<span class="whenL">digits in the block</span>@F0@`], fields:[{ t:"num", ans:String(L.period), int:true }],
    why:why(`${M(`${hf(p, q)} = ${RD(L.dec)}`)} = 0.${digitsOf(L.dec, Math.min(14, L.period * 2 + L.dec.pre.length))}…: the block ${L.dec.blk} has ${plural(L.period, "digit")}.`) };
  return withModel(item(it), { tab:1, kind:"loop", p, q }, "d1");
}
/* which of these fractions gives a decimal that stops (or loops)? */
function gWhich(lv){
  const wantStop = lv !== "spicy";
  const T = lv === "mild" ? [[3, 8], [7, 20], [3, 16], [9, 40], [7, 25]] : [[6, 15], [9, 12], [14, 35], [21, 56], [3, 24], [12, 30], [18, 48]];
  const R0 = lv === "mild" ? [[1, 3], [5, 6], [2, 7], [7, 12], [4, 9], [5, 11]] : [[5, 12], [7, 15], [4, 18], [5, 14], [11, 30], [7, 24], [2, 21]];
  let right, wrongs;
  if(wantStop){ right = pick(T); wrongs = shuffle(R0).slice(0, 3); }
  else { right = pick(R0.filter(x => x[1] !== 21)); wrongs = shuffle(T).slice(0, 3); }
  const opts = shuffle([{ h:hf(right[0], right[1]), ok:true }].concat(wrongs.map(x => ({ h:hf(x[0], x[1]), ok:false }))));
  const [a, b] = frSimp(right[0], right[1]);
  const it = { cat:"rn-why", q:`Which fraction gives a decimal that ${wantStop ? "<b>stops</b> (terminating)" : "<b>repeats</b> (recurring)"}?${lv !== "mild" ? " Simplify first." : ""}`, mc:opts, mcMath:true,
    why:why(`${M(hf(right[0], right[1]))}${a !== right[0] ? ` = ${M(hf(a, b))}` : ""}: ${b} = ${primesOf(b).join(" × ")}${only25(b) ? ", only 2s and 5s, so it stops" : `, and the ${primesOf(b).find(x => x !== 2 && x !== 5)} can never make a power of 10, so it repeats`}. ${wantStop ? "The others, in simplest form, have a 3, 7 or 11 in the denominator, so they repeat." : "The others simplify to denominators made of only 2s and 5s, so they stop."}`) };
  return item(it);
}
/* why does it stop, or loop? */
function gWhy(lv){
  const stop = Math.random() < .5;
  const [p, q] = stop ? pick([[7, 40], [3, 80], [9, 20], [11, 50], [7, 16]]) : pick([[5, 12], [7, 30], [1, 6], [4, 15], [5, 18]]);
  const ps = primesOf(q), odd = ps.find(x => x !== 2 && x !== 5);
  const right = stop ? `${q} = ${ps.join(" × ")}: only 2s and 5s, so ${hf(p, q)} can be written over a power of 10` : `${q} = ${ps.join(" × ")}: the ${odd} can't be made into a power of 10, so a remainder comes back`;
  const wrongs = stop ? [`${q} is an even number`, `${p} is a prime number`, `${q} is bigger than 10`] : [`${q} is an even number`, `${p} is an odd number`, `${q} is bigger than 10`];
  const it = { cat:"rn-why", q:`Why is ${M(hf(p, q))} a ${stop ? "terminating" : "recurring"} decimal?`, mc:mcOf(right, wrongs),
    why:why(`${M(`${hf(p, q)} = ${qD(p, q)}`)}. A fraction in simplest form stops exactly when its denominator is made of only 2s and 5s (the factors of 10).`) };
  return withModel(item(it), { tab:1, kind:stop ? "end" : "later", p, q }, "d2");
}
/* the longest a repeating block can be */
function gMax(lv){
  const q = fresh(() => pick(lv === "medium" ? [7, 13, 17] : [17, 19, 23, 29]), x => "max" + x);
  const it = { cat:"rn-why", q:`When you divide a whole number by ${q}, a remainder must come back. What is the <b>longest</b> the repeating block could be?`,
    lines:[`<span class="whenL">at most</span>@F0@<span class="unitW">digits</span>`], fields:[{ t:"num", ans:String(q - 1), int:true,
      wrongs:[{ v:String(q), msg:`A remainder of 0 means it stops: so only the ${q - 1} remainders 1 to ${q - 1} can be part of a loop.` }, { v:String(q - 2), msg:`The remainders could be anything from 1 to ${q - 1}: that is ${q - 1} of them.` }] }],
    why:why(`Dividing by ${q} leaves a remainder from 0 to ${q - 1}. 0 means it stops, so a loop can use at most the ${q - 1} others before one comes back: at most ${q - 1} digits.${q === 7 ? " And 1/7 = 0.1̇42857̇ uses all six." : q === 17 ? " 1/17 really does have a 16-digit block." : ""}`) };
  return withModel(item(it), lv === "medium" && q <= 13 ? { tab:1, kind:"loop", p:1, q } : null, "d2");
}
/* spot the mistake */
function gMisF(lv){
  const nm = who(), kind = lv === "mild" ? pick(["bar", "calc"]) : lv === "medium" ? pick(["calc", "dots"]) : pick(["calc", "dots", "dots"]);
  if(kind === "bar"){
    const { p, q } = fracPick([4, 5, 8], { ok:(p, q) => p < q });
    const it = { cat:"rn-mistake", q:`${nm} wrote ${M(`${hf(p, q)} = ${p}.${q}`)}. What went wrong?`,
      mc:mcOf(`The fraction bar means divide: ${hf(p, q)} = ${p} ÷ ${q} = ${qD(p, q)}`, [`It should be ${q}.${p}`, `It should be 0.${p}${q}`, `Nothing: ${hf(p, q)} = ${p}.${q}`]),
      why:why(`A fraction is a division: ${M(`${hf(p, q)} = ${p} ÷ ${q} = ${qD(p, q)}`)}, which is less than 1.`) };
    return item(it);
  }
  if(kind === "calc"){
    const { p, q } = fracPick(lv === "mild" ? [3, 6, 9] : [7, 11, 6, 12], { ok:(p, q) => longDiv(p, q).end === "loop" && longDiv(p, q).ds.length <= 26 });
    const L = longDiv(p, q), n = 10 - String(L.w).length;
    const shown = (Math.round(p / q * Math.pow(10, n)) / Math.pow(10, n)).toFixed(n);
    const it = { cat:"rn-mistake", q:`A calculator shows ${M(hf(p, q))} as ${M(shown)}. ${nm} writes ${M(`${hf(p, q)} = ${shown}`)}. What's wrong?`,
      mc:mcOf(`The calculator ran out of room and rounded: ${hf(p, q)} = ${RD(L.dec)} exactly`, [`Nothing: the calculator is exact`, `${hf(p, q)} is irrational, so it can't be written exactly`, `It should be rounded to 2 decimal places`]),
      why:why(`The digits of ${M(hf(p, q))} repeat forever, so the screen rounds the last digit. Dot notation writes it exactly: ${M(RD(L.dec))}. It is a fraction, so it is rational.`) };
    return item(it);
  }
  const { p, q } = fracPick(lv === "medium" ? [6, 12, 15] : [12, 18, 22, 36, 45], { ok:(p, q) => { const D = longDiv(p, q).dec; return D.pre.length >= 1 && D.blk.length >= 1; } });
  const D = decOf(p, q), wrong = { w:"0", pre:"", blk:D.pre + D.blk };
  const it = { cat:"rn-mistake", q:`${nm} wrote ${M(`${hf(p, q)} = ${RD(wrong)}`)}. What went wrong?`,
    mc:mcOf(`The ${D.pre} doesn't repeat: ${hf(p, q)} = ${RD(D)}, the dots go on the digits that repeat`, [`Nothing: that's right`, `The dots should be on every digit`, `It should be written ${RD({ w:"0", pre:D.pre + D.blk, blk:"" })}`]),
    why:why(`${M(`${hf(p, q)} = 0.${digitsOf(D, 8)}…`)}: the ${D.pre} comes once, then ${D.blk.length === 1 ? "the " + D.blk + " repeats" : "the block " + D.blk + " repeats"}, so ${M(RD(D))}. ${nm}'s ${M(RD(wrong))} means 0.${digitsOf(wrong, 8)}…`) };
  return withModel(item(it), { tab:1, kind:"later", p, q }, "d1");
}
/* Spicy: find a numerator that makes it stop */
function gRev(){
  const q = fresh(() => pick([12, 15, 30, 18, 24]), x => "rev" + x);
  const good = []; for(let p = 1; p < q; p++){ const g = gcd(p, q); if(only25(q / g)) good.push(p); }
  const it = { cat:"rn-why", q:`Find a whole number ${LV("p")} from 1 to ${q - 1} so that ${M(hf("<i class=\"lv\">p</i>", q))} is a <b>terminating</b> decimal.`,
    lines:[`<i class="lv">p</i>${EQ}@F0@`], fields:[{ t:"num", int:true, check:v => { const p = Number(v); if(!Number.isInteger(p) || p < 1 || p >= q) return { nudge:`Choose a whole number from 1 to ${q - 1}.` }; return only25(q / gcd(p, q)); } }],
    why:why(`${q} = ${primesOf(q).join(" × ")}. The ${primesOf(q).filter(x => x !== 2 && x !== 5).join(" and ")} must pair off, so ${LV("p")} must be a multiple of ${q / primesOf(q).filter(x => x === 2 || x === 5).reduce((a, b) => a * b, 1)}: ${listAnd(good.map(String))} all work (${M(`${hf(good[0], q)} = ${frH(good[0], q)} = ${qD(good[0], q)}`)}).`) };
  return item(it);
}
/* Spicy: a fraction between two decimals */
function gBetweenF(){
  const d = pick(["1", "2", "3", "4", "5", "6", "7", "8"]);
  const lo = { w:"0", pre:d, blk:"" }, hi = { w:"0", pre:"", blk:d }, vl = decV(lo), vh = decV(hi);
  const it = { cat:"rn-order", q:`Write a fraction that is between ${M(RD(lo))} and ${M(RD(hi))}.`,
    lines:[`@F0@`], fields:[{ t:"frac", check:V => ltV(vl, V) && ltV(V, vh) }],
    why:why(`${M(RD(hi))} = 0.${d}${d}${d}…, a little more than 0.${d}. Anything between works, like 0.${d}1 = ${M(hf(Number(d + "1"), 100))} or 0.${d}${d} = ${M(frH(Number(d + d), 100))}.`) };
  return item(it);
}

/* ---------------- DECIMAL TO FRACTION ---------------- */
function d2fPick(kind, lv){
  for(let t = 0; t < 600; t++){
    let q, w = 0, dec;
    if(kind === "end"){
      q = pick(lv === "sweet" ? [2, 4, 5, 10, 20, 25, 50] : [8, 40, 125, 16, 20, 25, 200]);
      const p = pick(coprimeTo(q, 1, q - 1)), D = decOf(p, q);
      const mx = lv === "sweet" ? 2 : lv === "mild" ? 3 : 3;
      if(D.blk || D.pre.length > mx || (lv === "mild" && D.pre.length < 2)) continue;
      dec = { w:0, a:D.pre, b:"" };
    } else if(kind === "loop"){
      q = pick(lv === "medium" ? [3, 9, 11, 33, 99] : [27, 37, 111, 11, 33]);
      const p = pick(coprimeTo(q, 1, q - 1)), D = decOf(p, q);
      if(D.pre || !D.blk || D.blk.length > (lv === "medium" ? 2 : 3)) continue;
      if(lv === "spicy" && D.blk.length < 2) continue;
      dec = { w:0, a:"", b:D.blk };
    } else {
      q = pick(lv === "medium" ? [6, 15, 18, 30, 45] : [12, 18, 22, 30, 36, 44, 45, 90]);
      const p = pick(coprimeTo(q, 1, q - 1)), D = decOf(p, q);
      if(!D.pre || !D.blk || D.pre.length > 2 || D.blk.length > 2) continue;
      dec = { w:0, a:D.pre, b:D.blk };
    }
    const k = "d" + JSON.stringify(dec);
    if(USED.has(k)) continue; USED.add(k);
    return dec;
  }
  return { w:0, a:"75", b:"" };
}
const qOf2 = (dec, kind) => ({ tab:2, kind:kind || (dec.b ? (dec.a ? "later" : "loop") : "end"), w:dec.w, a:dec.a, b:dec.b });
function fracSlips(dec, R){
  const out = [];
  if(!dec.b){
    const N = R.N, k = dec.a.length;
    if(k >= 2) out.push({ V:valOf(N, Math.pow(10, k - 1)), msg:`Count the places: the last digit is in the ${PLACE[k]} column, so it is over ${thou(Math.pow(10, k))}.` });
    out.push({ V:valOf(N, Math.pow(10, k + 1)), msg:`Count the places: the last digit is in the ${PLACE[k]} column, so it is over ${thou(Math.pow(10, k))}.` });
  } else {
    const t = dec.b.length, wd = String(dec.w), dig = dec.a + dec.b;
    out.push({ V:valOf(Number(wd + dig), Math.pow(10, dig.length)), msg:`That fraction is ${wd}.${dig}, a decimal that stops: this one never stops.` });
    if(dec.a) out.push({ V:valOf(Number(wd + dig), Number("9".repeat(dig.length))), msg:`The ${dec.a} doesn't repeat: it needs its own shift (× ${Math.pow(10, dec.a.length)} first).` });
    if(t >= 2 && !dec.a) out.push({ V:valOf(Number(dec.b), 9), msg:`The block has ${t} digits, so it is over ${"9".repeat(t)}, not 9.` });
  }
  return out;
}
/* a decimal as a fraction in simplest form */
function gFrac(lv, kind, opt){
  opt = opt || {};
  const dec = d2fPick(kind, lv);
  if(opt.whole) dec.w = rnd(1, 3);
  const q2 = qOf2(dec), R = derive(q2), X = RD(R.x);
  const it = { cat:dec.b ? "rn-rec" : "rn-frac", q:`Write as a fraction in simplest form.${dec.w ? " (An improper fraction or a mixed number.)" : ""}`,
    lines:[`<span class="qx">${X}</span>${EQ}@F0@`], fields:[{ t:"frac", n:R.n, d:R.d, mixed:dec.w > 0, slips:fracSlips(dec, R) }],
    why:why(dec.b ? `${M(`${LV("x")} = ${X}`)}. ${R.s ? `× ${R.M1} then ` : ""}× ${thou(R.M2 / (R.M1 || 1))} lines the tails up: ${M(`${mlab(R.M2)} − ${mlab(R.M1)} = ${thou(R.N)}`)}, so ${M(`${LV("x")} = ${hf(thou(R.N), thou(R.D))} = ${mixedH(R.N, R.D)}`)}.`
      : `${M(X)} is ${thou(R.N)} ${PLACE[dec.a.length]}: ${M(`${hf(thou(R.N), thou(R.D))} = ${mixedH(R.N, R.D)}`)}.`) };
  return withModel(item(it), q2, dec.b ? "line" : "place");
}
/* place value: which column is the last digit in? */
function gPlace(lv){
  const dec = d2fPick("end", lv === "sweet" ? "mild" : lv), k = dec.a.length, last = dec.a.slice(-1);
  const X = RD({ w:"0", pre:dec.a, blk:"" });
  const it = { cat:"rn-frac", q:`In ${M(X)}, the last digit ${last} is in which column?`, mc:mcFixed(PLACE.slice(1, 5).map((p, i) => [p, i + 1 === k])),
    why:why(`${M(X)}: ${dec.a.split("").map((c, i) => `${c} ${PLACE[i + 1]}`).join(", ")}. So ${M(X)} = ${thou(Number(dec.a))} ${PLACE[k]} = ${M(hf(thou(Number(dec.a)), thou(Math.pow(10, k))))}.`) };
  return item(it);
}
/* fill the fraction: 0.35 = □/100 = □/□ */
function gFillEnd(lv){
  const dec = d2fPick("end", lv), q2 = qOf2(dec), R = derive(q2), X = RD(R.x);
  const lines = [`<span class="qx">${X}</span>${EQ}<span class="fIn">@F0@<span class="bar"></span><span class="fixD">${thou(R.D)}</span></span>${EQ}<span class="fIn">@F1@<span class="bar"></span>@F2@</span>`];
  const it = { cat:"rn-frac", q:`Fill in the boxes. The last fraction is in simplest form.`, lines,
    fields:[{ t:"num", ans:String(R.N), int:true }, { t:"num", ans:String(R.n), int:true }, { t:"num", ans:String(R.d), int:true }],
    why:why(`${M(`${X} = ${hf(thou(R.N), thou(R.D))}`)} (${thou(R.N)} ${PLACE[dec.a.length]}). Divide the top and bottom by ${R.g}: ${M(hf(R.n, R.d))}.`) };
  it.simpCheck = true;
  return withModel(item(it), q2, "place");
}
/* which fraction equals this decimal? */
function gMatch(lv){
  if(lv === "mild"){
    const n = pick([1, 2, 4, 5, 7, 8]), D = { w:"0", pre:"", blk:String(n) };
    const right = n === 3 || n === 6 ? hf(n / 3, 3) : hf(n, 9);
    const it = { cat:"rn-rec", q:`Which fraction equals ${M(RD(D))}?`, mc:mcOf(right, [hf(n, 10), hf(n * 11, 100), hf(1, n === 1 ? 3 : n)]), mcMath:true,
      why:why(`${M(`${hf(1, 9)} = ${RD({ w:"0", pre:"", blk:"1" })}`)} (1 ÷ 9 = 0.111…), so ${M(RD(D))} = ${n} lots of that = ${M(right)}. ${M(hf(n, 10))} = 0.${n} stops.`) };
    return item(it);
  }
  const dec = d2fPick("end", lv), q2 = qOf2(dec), R = derive(q2), X = RD(R.x);
  const right = hf(R.n, R.d), N0 = Number(dec.a), k = dec.a.length;
  /* wrong fractions: never one that happens to have the same value */
  const cands = [[N0, Math.pow(10, k + 1)], [R.d, R.n], [N0, Math.pow(10, Math.max(1, k - 1))], [R.n + 1, R.d], [R.n, R.d + 1], [N0, 10 * Math.pow(10, k) + 1]]
    .filter(([n, d]) => n > 0 && d > 0 && n * R.d !== d * R.n).map(([n, d]) => hf(n, d));
  const it = { cat:"rn-frac", q:`Which fraction equals ${M(X)}?`, mc:mcOf(right, cands), mcMath:true,
    why:why(`${M(X)} = ${M(hf(thou(R.N), thou(R.D)))} = ${M(right)}.`) };
  return withModel(item(it), q2, "place");
}
/* a decimal as a percentage */
function gPctD(lv){
  const rec = lv !== "sweet" && Math.random() < (lv === "mild" ? .35 : .6);
  let D, P, Q;
  if(rec){ const n = pick([1, 2, 4, 5, 7, 8]); D = { w:"0", pre:"", blk:String(n) }; P = 100 * n; Q = 9; }
  else { const dec = d2fPick("end", lv); D = { w:"0", pre:dec.a, blk:"" }; const V = decV(D); P = Number(V[0]) * 100; Q = Number(V[1]); }
  const it = { cat:"rn-pct", q:`Write as a percentage.${rec ? " Tap to put dots on any digits that repeat." : ""}`,
    lines:[`<span class="qx">${RD(D)}</span>${EQ}@F0@<span class="unitW">%</span>`], fields:[{ t:"dec", P, Q, dots:true, pct:true }],
    why:why(`× 100 moves every digit two places left: ${M(`${RD(D)} = ${pctH(RD(longDiv(P, Q).dec))}`)}.`) };
  return item(it);
}
/* spot the mistake */
function gMisD(lv){
  const nm = who(), kind = lv === "mild" ? "place" : lv === "medium" ? pick(["over10", "place"]) : pick(["x10", "over10"]);
  if(kind === "place"){
    const dec = d2fPick("end", "mild"), k = dec.a.length, N0 = Number(dec.a), X = RD({ w:"0", pre:dec.a, blk:"" });
    const it = { cat:"rn-mistake", q:`${nm} wrote ${M(`${X} = ${hf(N0, Math.pow(10, k - 1))}`)}. What went wrong?`,
      mc:mcOf(`The last digit is in the ${PLACE[k]} column, so it is over ${thou(Math.pow(10, k))}`, [`${nm} should have written ${hf(Math.pow(10, k - 1), N0)}`, `Nothing: it's right`, `A decimal can't be written as a fraction`]),
      why:why(`${M(X)} = ${thou(N0)} ${PLACE[k]} = ${M(`${hf(thou(N0), thou(Math.pow(10, k)))} = ${frH(N0, Math.pow(10, k))}`)}. ${nm}'s fraction is ${M(String(N0 / Math.pow(10, k - 1)))}, ten times too big.`) };
    return item(it);
  }
  if(kind === "over10"){
    const n = pick([2, 4, 5, 7, 8]), D = { w:"0", pre:"", blk:String(n) };
    const it = { cat:"rn-mistake", q:`${nm} wrote ${M(`${RD(D)} = ${hf(n, 10)}`)}. What went wrong?`,
      mc:mcOf(`${hf(n, 10)} = 0.${n} stops; ${RD(D)} never stops, it is ${hf(n, 9)}`, [`Nothing: it's right`, `It should be ${hf(n, 100)}`, `A recurring decimal can't be a fraction`]),
      why:why(`${M(`${LV("x")} = 0.${String(n).repeat(4)}…`)}; ${M(`10${LV("x")} = ${n}.${String(n).repeat(4)}…`)}; subtract: ${M(`9${LV("x")} = ${n}`)}, so ${M(`${LV("x")} = ${hf(n, 9)}`)}. ${M(hf(n, 10))} is 0.${n}, which is smaller.`) };
    return withModel(item(it), qOf2({ w:0, a:"", b:String(n) }), "line");
  }
  const b = String(rnd(1, 8)) + String(rnd(1, 9)), D = { w:"0", pre:"", blk:b }, x10 = b[0] + "." + b[1] + b + "…";
  const it = { cat:"rn-mistake", q:`To write ${M(RD(D))} as a fraction, ${nm} multiplied by 10: ${M(`10${LV("x")} = ${x10}`)}. Why won't the tails take away?`,
    mc:mcOf(`The block ${b} has two digits, so × 100 is needed to shift it a whole block`, [`${nm} should have multiplied by 9`, `Recurring decimals can't be written as fractions`, `${nm} should subtract first, then multiply`]),
    why:why(`× 10 shifts the digits one place, so the tails are out of step. × 100 shifts a whole block: ${M(`100${LV("x")} = ${b}.${b}${b}…`)}, then ${M(`99${LV("x")} = ${Number(b)}`)} and ${M(`${LV("x")} = ${hf(Number(b), 99)}${gcd(Number(b), 99) > 1 ? " = " + frH(Number(b), 99) : ""}`)}.`) };
  return withModel(item(it), qOf2({ w:0, a:"", b }), "line");
}
/* use 0.1̇ = 1/9 (or 0.0̇1̇ = 1/99) */
function gNinth(lv){
  if(lv === "mild"){
    const n = fresh(() => pick([2, 4, 5, 7, 8]), x => "n9" + x), D = { w:"0", pre:"", blk:String(n) };
    const it = { cat:"rn-rec", q:`${M(`${RD({ w:"0", pre:"", blk:"1" })} = ${hf(1, 9)}`)}. Use it to write ${M(RD(D))} as a fraction.`,
      lines:[`<span class="qx">${RD(D)}</span>${EQ}@F0@`], fields:[{ t:"frac", n, d:9 }],
      why:why(`${M(RD(D))} is ${n} lots of ${M(RD({ w:"0", pre:"", blk:"1" }))}, so it is ${n} × ${M(hf(1, 9))} = ${M(hf(n, 9))}.`) };
    return item(it);
  }
  const b = fresh(() => { const x = rnd(2, 98); return x % 11 === 0 || x % 10 === 0 ? null : String(x).padStart(2, "0"); }, x => "n99" + x);
  const D = { w:"0", pre:"", blk:b };
  const it = { cat:"rn-rec", q:`${M(`${RD({ w:"0", pre:"", blk:"01" })} = ${hf(1, 99)}`)}. Use it to write ${M(RD(D))} as a fraction in simplest form.`,
    lines:[`<span class="qx">${RD(D)}</span>${EQ}@F0@`], fields:[{ t:"frac", n:frSimp(Number(b), 99)[0], d:frSimp(Number(b), 99)[1] }],
    why:why(`${M(RD(D))} is ${Number(b)} lots of ${M(RD({ w:"0", pre:"", blk:"01" }))}: ${M(`${hf(Number(b), 99)}${gcd(Number(b), 99) > 1 ? " = " + frH(Number(b), 99) : ""}`)}.`) };
  return item(it);
}
/* which number do you multiply by? */
function gMult(lv){
  if(lv === "spicy" && Math.random() < .5){
    const dec = d2fPick("later", "spicy"), X = RD(decFromParts(0, dec.a, dec.b)), s = dec.a.length, t = dec.b.length;
    const r1 = Math.pow(10, s), r2 = Math.pow(10, s + t);
    const right = `${thou(r1)} and ${thou(r2)}`;
    const it = { cat:"rn-shift", q:`To write ${M(X)} as a fraction, which two numbers do you multiply ${M(LV("x"))} by, so the tails line up?`,
      mc:mcOf(right, [`${thou(r1 * 10)} and ${thou(r2 * 10)}`, `1 and ${thou(Math.pow(10, t))}`, `${thou(r2)} and ${thou(r2 * 10)}`, `10 and 100`, `100 and 1000`]),
      why:why(`× ${r1} moves the ${dec.a} in front of the point; × ${thou(r2)} moves a whole block more. Both then have the same tail, so they take away.`) };
    return withModel(item(it), qOf2(dec), "block");
  }
  const t = lv === "medium" ? pick([1, 2, 2]) : pick([2, 3]);
  let b; do { b = String(rnd(Math.pow(10, t - 1), Math.pow(10, t) - 1)); } while(t > 1 && new Set(b).size === 1);
  const D = { w:"0", pre:"", blk:b }, right = thou(Math.pow(10, t));
  const it = { cat:"rn-shift", q:`To write ${M(RD(D))} as a fraction, what do you multiply ${M(LV("x"))} by, so the tails line up?`,
    mc:mcFixed([10, 100, 1000, 10000].map(n => [thou(n), n === Math.pow(10, t)])),
    why:why(`The block ${b} has ${plural(t, "digit")}, so × ${right} shifts it exactly one block: ${M(`${right}${LV("x")} = ${b}.${digitsOf(D, 6)}…`)}, with the same tail as ${M(LV("x"))}.`) };
  return withModel(item(it), qOf2({ w:0, a:"", b }), "block");
}
/* fill the working (one shift, or two) */
function gWork(lv){
  if(lv === "spicy"){
    const dec = d2fPick("later", "spicy"), q2 = qOf2(dec), R = derive(q2), X = RD(R.x), s = dec.a.length, t = dec.b.length;
    const lines = [
      `${M(`${LV("x")} = ${R.x.w}.${digitsOf(R.x, 6)}…`)}`,
      `${M(`@F0@${LV("x")} = ${shifted(R.x, s)}`)}`,
      `${M(`@F1@${LV("x")} = ${shifted(R.x, s + t)}`)}`,
      `${M(`@F2@${LV("x")} = @F3@`)}`,
      `${M(`${LV("x")} = `)}<span class="fIn">@F4@<span class="bar"></span>@F5@</span><span class="whenL">simplest form</span>`];
    const it = { cat:"rn-shift", q:`Fill in the working to write ${M(X)} as a fraction.`, workLines:lines,
      fields:[{ t:"num", ans:String(R.M1), int:true }, { t:"num", ans:String(R.M2), int:true }, { t:"num", ans:String(R.M2 - R.M1), int:true }, { t:"num", ans:String(R.N), int:true }, { t:"num", ans:String(R.n), int:true }, { t:"num", ans:String(R.d), int:true }],
      why:why(`${M(`${mlab(R.M2)} − ${mlab(R.M1)} = ${mlab(R.M2 - R.M1)}`)}; the tails take away, so ${M(`${mlab(R.M2 - R.M1)} = ${thou(R.N)}`)} and ${M(`${LV("x")} = ${hf(thou(R.N), thou(R.D))} = ${frH(R.N, R.D)}`)}.`) };
    return item(it);
  }
  const dec = d2fPick("loop", "medium"), q2 = qOf2(dec), R = derive(q2), X = RD(R.x);
  const lines = [
    `${M(`${LV("x")} = ${R.x.w}.${digitsOf(R.x, 6)}…`)}`,
    `${M(`@F0@${LV("x")} = ${shifted(R.x, R.t)}`)}`,
    `${M(`@F1@${LV("x")} = @F2@`)}`,
    `${M(`${LV("x")} = `)}<span class="fIn">@F3@<span class="bar"></span>@F4@</span><span class="whenL">simplest form</span>`];
  const it = { cat:"rn-shift", q:`Fill in the working to write ${M(X)} as a fraction.`, workLines:lines,
    fields:[{ t:"num", ans:String(R.M2), int:true }, { t:"num", ans:String(R.M2 - 1), int:true }, { t:"num", ans:String(R.N), int:true }, { t:"num", ans:String(R.n), int:true }, { t:"num", ans:String(R.d), int:true }],
    why:why(`× ${R.M2} shifts one whole block; subtract ${M(LV("x"))}: ${M(`${mlab(R.M2 - 1)} = ${R.N}`)}, so ${M(`${LV("x")} = ${hf(R.N, R.D)}${R.g > 1 ? " = " + frH(R.N, R.D) : ""}`)}.`) };
  return withModel(item(it), q2, "block");
}
/* 0.9̇ = 1 */
function gNine(lv){
  if(lv === "medium"){
    const it = { cat:"rn-nine", q:`Is ${M(RD({ w:"0", pre:"", blk:"9" }))} equal to 1?`,
      mc:mcFixed([["Yes: they are two ways of writing the same number", true], ["No: it is a tiny bit less than 1", false], ["No: it gets closer to 1 but never gets there", false], ["Only if you round it", false]]),
      why:why(`${M(`${LV("x")} = 0.999…`)}; ${M(`10${LV("x")} = 9.999…`)}; subtract: ${M(`9${LV("x")} = 9`)}, so ${M(`${LV("x")} = 1`)}. There is no gap between them: they are the same point on the number line.`) };
    return withModel(item(it), { tab:2, kind:"nine", w:0, a:"", b:"9" }, "line");
  }
  const pre = fresh(() => pick(["3", "4", "1", "7", "24", "62"]), x => "n9" + x), D = { w:"0", pre, blk:"9" };
  const V = decV(D), [n, d] = frSimp(Number(V[0]), Number(V[1]));
  const it = { cat:"rn-nine", q:`Write ${M(RD(D))} as a fraction in simplest form.`,
    lines:[`<span class="qx">${RD(D)}</span>${EQ}@F0@`], fields:[{ t:"frac", n, d }],
    why:why(`The 9s never stop, so there is no gap: ${M(RD(D))} = 0.${String(Number(pre) + 1).padStart(pre.length, "0")} = ${M(hf(n, d))}. (Shift and subtract gives the same.)`) };
  return item(it);
}
/* Spicy: add two recurring decimals */
function gSum(){
  const a = rnd(1, 6), b = rnd(1, 8 - a), A = { w:"0", pre:"", blk:String(a) }, Bd = { w:"0", pre:"", blk:String(b) };
  const it = { cat:"rn-rec", q:`Work out ${M(`${RD(A)} + ${RD(Bd)}`)}. Write the answer as a fraction in simplest form.`,
    lines:[`<span class="qx">${RD(A)} + ${RD(Bd)}</span>${EQ}@F0@`], fields:[{ t:"frac", n:frSimp(a + b, 9)[0], d:frSimp(a + b, 9)[1] }],
    why:why(`${M(`${hf(a, 9)} + ${hf(b, 9)} = ${hf(a + b, 9)}${gcd(a + b, 9) > 1 ? " = " + frH(a + b, 9) : ""}`)}, and ${M(RD({ w:"0", pre:"", blk:String(a + b) }))} as a decimal.`) };
  return item(it);
}

/* ---------------- RATIONAL OR IRRATIONAL ---------------- */
const nonSq = (lo, hi) => { const a = []; for(let n = lo; n <= hi; n++) if(!isSquare(n)) a.push(n); return a; };
const rootQ = n => ({ tab:3, kind:n === 2 ? "root2" : "root", n });
/* between which two whole numbers? */
function gBetween(lv){
  const pool = lv === "sweet" ? nonSq(2, 30) : lv === "mild" ? nonSq(30, 99) : lv === "medium" ? nonSq(20, 99) : nonSq(101, 200);
  const n = fresh(() => pick(pool), x => "rt" + x), a0 = Math.floor(Math.sqrt(n));
  const it = { cat:"rn-root", q:`${M(RAD(n))} is between which two whole numbers?`,
    lines:[`<span class="qx">${RAD(n)}</span><span class="whenL">is between</span>@F0@<span class="whenL">and</span>@F1@`],
    fields:[{ t:"num", ans:String(a0), int:true, wrongs:[{ v:String(Math.round(n / 2)), msg:`${M(RAD(n))} isn't half of ${n}: it is the number that squares to ${n}.` }] }, { t:"num", ans:String(a0 + 1), int:true }], pairSwap:true,
    why:why(`${M(`${a0}² = ${a0 * a0}`)} and ${M(`${a0 + 1}² = ${(a0 + 1) * (a0 + 1)}`)}. ${n} is between them, so ${M(RAD(n))} is between ${a0} and ${a0 + 1}.`) };
  return withModel(item(it), n <= 99 ? rootQ(n) : null, stopRootWhole(n));
}
/* squeeze to one decimal place (Mild: with a table of squares) */
function gSqueeze1(lv){
  const n = fresh(() => pick(nonSq(2, lv === "mild" ? 20 : 60)), x => "rt" + x), L = squeeze(n, 1);
  const lo = L.lo, hi = L.hi, j = Math.round(L.loV * 10);
  let table = "";
  if(lv === "mild"){
    const rows = [j - 1, j, j + 1, j + 2].map(k => { const v = (k / 10).toFixed(1); return `${v}² = ${trimZ((k * k / 100).toFixed(2))}`; });
    table = rows.map(r => `<span class="nw sq">${r}</span>`).join("");
  }
  const it = { cat:"rn-root", q:`${M(RAD(n))} is between which two numbers with <b>one</b> decimal place?${lv === "mild" ? " Use the squares." : " Square your guesses to check."}`,
    working:table || null,
    lines:[`<span class="qx">${RAD(n)}</span><span class="whenL">is between</span>@F0@<span class="whenL">and</span>@F1@`],
    fields:[{ t:"num", ans:lo }, { t:"num", ans:hi }], pairSwap:true,
    why:why(`${M(`${lo}² = ${L.lo2}`)}, less than ${n}, and ${M(`${hi}² = ${L.hi2}`)}, more than ${n}. So ${M(RAD(n))} is between ${lo} and ${hi}.`) };
  return withModel(item(it), n <= 99 ? rootQ(n) : null, stopRootBefore(n));
}
/* Spicy: squeeze to two decimal places from given squares */
function gSqueeze2(){
  const n = fresh(() => pick(nonSq(5, 60)), x => "s2" + x), L = squeeze(n, 2), L1 = squeeze(n, 1);
  const lo = L.lo, hi = L.hi, step = .01;
  const f = v => v.toFixed(2);
  const right = `${lo} and ${hi}`;
  const it = { cat:"rn-root", q:`${M(`${lo}² = ${L.lo2}`)} and ${M(`${hi}² = ${L.hi2}`)}. Which is true?`,
    mc:mcOf(`${RAD(n)} is between ${right}`, [`${RAD(n)} is between ${f(L.hiV)} and ${f(L.hiV + step)}`, `${RAD(n)} is between ${L.lo2} and ${L.hi2}`, `${RAD(n)} = ${lo} exactly`]),
    why:why(`${n} is between ${L.lo2} and ${L.hi2}, so ${M(RAD(n))} is between ${lo} and ${hi}. It is never exactly ${lo}: no decimal that stops squares to exactly ${n}.`) };
  return item(it);
}
/* a square of a decimal */
function gSquare(lv){
  const n = fresh(() => pick([2, 3, 5, 7, 10]), x => "rt" + x), k = lv === "sweet" ? 1 : 2, L = squeeze(n, k);
  const v = L.lo, sq = L.lo2;
  const it = { cat:"rn-root", q:`Work out ${M(`${v}²`)}. Is ${M(v)} exactly ${M(RAD(n))}?`,
    lines:[`<span class="qx">${v}²</span>${EQ}@F0@`], fields:[{ t:"num", ans:sq, wrongs:[{ v:trimZ((Number(v) * 2).toFixed(4)), msg:`Squaring means × itself: ${v} × ${v}, not ${v} × 2.` }] }],
    why:why(`${M(`${v} × ${v} = ${sq}`)}, a little ${Number(sq) < n ? "less" : "more"} than ${n}. So ${M(v)} is close to ${M(RAD(n))} but not exactly it.`) };
  return withModel(item(it), rootQ(n), stopRootBefore(n));
}
/* rational or irrational? (one number) */
const CL_F = { sweet:["int", "term", "frac", "sq", "surd", "pi"], mild:["int", "term", "frac", "rec", "sq", "surd", "pi", "pi7", "cube"], medium:["frac", "rec", "sq", "surd", "pi", "pi7", "cube", "pat", "nsurd"], spicy:["pat", "nsurd", "cube", "pi", "sq", "pi7", "rec", "surd"] };
function gClass(lv){
  const idx = fresh(() => { const ok = SORTPOOL.map((c, i) => [c, i]).filter(([c]) => CL_F[lv].includes(c.f) && !(c.f === "pi" && c.fr && lv === "sweet") && !(c.f === "sq" && c.rad === "0.25" && lv === "sweet")); return pick(ok)[1]; }, x => "c" + x);
  const c = SORTPOOL[idx];
  const it = { cat:"rn-class", q:`Is ${M(cardH(c))} rational or irrational?`, mc:mcFixed([["Rational: it can be written as a fraction", c.rat], ["Irrational: it can't be written as a fraction", !c.rat]]),
    why:why(`${c.why} ${c.rat ? "So it is <b>rational</b>." : "So it is <b>irrational</b>."}`) };
  return item(it);
}
/* sort six numbers */
function makeSortL(lv){
  const fams = CL_F[lv === "sweet" ? "sweet" : lv === "mild" ? "mild" : "medium"];
  for(let tries = 0; tries < 600; tries++){
    const pool = SORTPOOL.filter(c => fams.includes(c.f) || (lv === "spicy"));
    const nRat = rnd(2, 4), rats = shuffle(pool.filter(c => c.rat)), irr = shuffle(pool.filter(c => !c.rat));
    const out = [], famSeen = new Set();
    const take = (list, n) => { for(const c of list){ if(out.length >= 6 || n <= 0) break; if(famSeen.has(c.f) && c.f !== "surd") continue; if(out.some(o => Math.abs(o.v - c.v) < .3)) continue; out.push(c); famSeen.add(c.f); n--; } };
    take(rats, nRat); take(irr, 6 - out.length);
    if(out.length !== 6) continue;
    const lo = Math.min(...out.map(c => c.v)), hi = Math.max(...out.map(c => c.v));
    if(hi - lo > 5.2 || hi - lo < 2) continue;
    if(out.filter(c => c.rat).length < 2 || out.filter(c => !c.rat).length < 2) continue;
    const key = "sort" + out.map(c => SORTPOOL.indexOf(c)).sort().join(",");
    if(USED.has(key)) continue; USED.add(key);
    return shuffle(out).map(c => SORTPOOL.indexOf(c));
  }
  return makeSort();
}
function gSort(lv){
  const cards = makeSortL(lv);
  const it = { cat:"rn-class", q:`Sort each number: <b>rational</b> (a fraction: its decimal stops or repeats) or <b>irrational</b> (never stops, never repeats)?`,
    sort:cards.map(i => ({ i, c:SORTPOOL[i] })),
    why:why(cards.map(i => { const c = SORTPOOL[i]; return `${M(cardH(c))}: ${c.rat ? "rational" : "irrational"}`; }).join("; ") + ".") };
  return withModel(item(it), { tab:3, kind:"sort", cards }, "cards");
}
/* π */
function gPi(lv){
  if(lv === "sweet"){
    const it = { cat:"rn-pi", q:`Which is π correct to 2 decimal places?`, mc:mcFixed([["3.14", true], ["3.41", false], ["3.12", false], ["3.16", false]]),
      why:why(`π = 3.14159…, so to 2 decimal places π ≈ 3.14. It is irrational: its digits never stop or repeat.`) };
    return withModel(item(it), { tab:3, kind:"pi" }, "roll");
  }
  if(lv === "mild"){
    const it = { cat:"rn-pi", q:`Is ${M(hf(22, 7))} equal to π?`,
      mc:mcFixed([[`No: ${hf(22, 7)} is a fraction, so it is rational; π is irrational`, true], ["Yes: they are the same number", false], [`No: ${hf(22, 7)} is irrational and π is rational`, false], ["Yes, because they agree to 2 decimal places", false]]),
      why:why(`${M(`${hf(22, 7)} = ${RD({ w:"3", pre:"", blk:"142857" })}`)} repeats, so it is rational. π = 3.14159… never stops or repeats. They agree only to 2 decimal places.`) };
    return withModel(item(it), { tab:3, kind:"pi" }, "z2");
  }
  const it = { cat:"rn-pi", q:`Which is closer to π: ${M(hf(22, 7))} or ${M("3.14")}?`,
    mc:mcFixed([[hf(22, 7), true], ["3.14", false], ["They are equally close", false], ["Both are exactly π", false]]), mcMath:true,
    why:why(`π = 3.14159…; ${M(`${hf(22, 7)} = 3.14285…`)} is 0.00126… above it, and 3.14 is 0.00159… below it. So ${M(hf(22, 7))} is a little closer, but neither is π.`) };
  return withModel(item(it), { tab:3, kind:"pi" }, "z2");
}
/* which letter marks √n on the number line? */
function nlSVG(lo, hi, pts){
  const W = 520, H = 92, x0 = 26, x1 = W - 26, X = v => x0 + (v - lo) / (hi - lo) * (x1 - x0), y = 54;
  let s = `<svg class="nlQ" viewBox="0 0 ${W} ${H}" role="img" aria-label="A number line from ${lo} to ${hi} with points A, B, C and D">`;
  s += `<line x1="${x0 - 10}" y1="${y}" x2="${x1 + 10}" y2="${y}" stroke="#334155" stroke-width="2.4"/>`;
  for(let v = lo; v <= hi; v++){ s += `<line x1="${X(v)}" y1="${y - 8}" x2="${X(v)}" y2="${y + 8}" stroke="#334155" stroke-width="2"/><text x="${X(v)}" y="${y + 28}" text-anchor="middle" class="nlT">${v}</text>`;
    if(v < hi) for(let k = 1; k < 10; k++){ const xv = X(v + k / 10); s += `<line x1="${xv}" y1="${y - 4}" x2="${xv}" y2="${y + 4}" stroke="#94a3b8" stroke-width="1.2"/>`; } }
  pts.forEach(([v, lab]) => { s += `<circle cx="${X(v)}" cy="${y}" r="6.5" fill="#0f766e"/><text x="${X(v)}" y="${y - 16}" text-anchor="middle" class="nlL">${lab}</text>`; });
  return s + `</svg>`;
}
function gLetter(lv){
  const n = fresh(() => pick(lv === "sweet" ? [2, 3, 5, 7, 8, 10] : [11, 12, 13, 15, 17, 18, 19, 20, 24]), x => "rt" + x);
  const v = Math.sqrt(n), lo = Math.max(0, Math.floor(v) - 2), hi = lo + 5;
  const cand = [v, n / 2, v + .55, v - .6, Math.floor(v) + .15, v + 1.1].filter(x => x > lo + .1 && x < hi - .1);
  const vals = [v]; cand.slice(1).forEach(x => { if(vals.length < 4 && vals.every(y => Math.abs(y - x) > .32)) vals.push(x); });
  while(vals.length < 4){ const x = lo + .3 + Math.random() * 4.4; if(vals.every(y => Math.abs(y - x) > .32)) vals.push(x); }
  const sorted = vals.slice().sort((a, b) => a - b), labs = ["A", "B", "C", "D"], right = labs[sorted.indexOf(v)];
  const it = { cat:"rn-root", q:`Which point marks ${M(RAD(n))}?`, working:nlSVG(lo, hi, sorted.map((x, i) => [x, labs[i]])),
    mc:mcFixed(labs.map(l => [l, l === right])), mcRow:true,
    why:why(`${M(`${Math.floor(v)}² = ${Math.floor(v) ** 2}`)} and ${M(`${Math.floor(v) + 1}² = ${(Math.floor(v) + 1) ** 2}`)}, so ${M(RAD(n))} ≈ ${v.toFixed(2)}: point ${right}.${n / 2 > lo && n / 2 < hi ? ` (${n / 2} is half of ${n}, not its square root.)` : ""}`) };
  return withModel(item(it), n <= 99 ? rootQ(n) : null, stopRootWhole(n));
}
/* exact lengths: the diagonal of a rectangle */
function gExact(lv){
  const pairs = lv === "medium" ? [[1, 1], [2, 1], [2, 2], [3, 1], [3, 2], [4, 1]] : [[5, 2], [4, 2], [5, 3], [6, 1], [5, 4], [6, 2], [4, 3]];
  const [a, b] = fresh(() => pick(pairs), x => "e" + x), n = a * a + b * b;
  if(lv === "spicy"){
    const others = shuffle(pairs.filter(p => p[0] * p[0] + p[1] * p[1] !== n)).slice(0, 3);
    const it = { cat:"rn-exact", q:`Which rectangle has a diagonal of exactly ${M(isSquare(n) ? String(Math.sqrt(n)) : RAD(n))} units?`,
      mc:mcOf(`${a} by ${b}`, others.map(p => `${p[0]} by ${p[1]}`).concat([`${a + b} by ${Math.max(1, Math.abs(a - b))}`])),
      why:why(`The diagonal squared is ${M(`${a}² + ${b}² = ${a * a} + ${b * b} = ${n}`)}, so the diagonal is ${M(isSquare(n) ? String(Math.sqrt(n)) : RAD(n))}.`) };
    return item(it);
  }
  const it = { cat:"rn-exact", q:`A rectangle is ${a} by ${b}. What is the exact length of its diagonal?`,
    lines:[`<span class="whenL">diagonal</span>${EQ}<span class="qx">${RAD("@F0@")}</span>`], fields:[{ t:"num", ans:String(n), int:true,
      wrongs:[{ v:String(a + b), msg:`Add the squares of the sides, not the sides: ${a}² + ${b}².` }, { v:String((a + b) * (a + b)), msg:`That's the big ${a + b} by ${a + b} square: take away the four corners, or add ${a}² + ${b}².` }] }],
    why:why(`The tilted square on the diagonal has area ${M(`${a}² + ${b}² = ${n}`)} (the big square ${(a + b) ** 2} minus four corners of ${a * b / 2}), so its side is ${M(RAD(n))}.`) };
  return withModel(item(it), ABS[n] ? rootQ(n) : null, "big");
}
/* which of these is irrational (or rational)? */
function gSurd(lv){
  const wantIrr = Math.random() < .6;
  const R0 = [["16"], ["0.25"], ["49"], ["100"]].map(x => RAD(x[0])).concat([RD({ w:"0", pre:"", blk:"3" }), hf(22, 7), "0.75"]);
  const I0 = ["12", "20", "50", "8", "3", "15"].map(r => RAD(r)).concat(["π"]);
  const right = wantIrr ? pick(I0) : pick(R0), wrongs = shuffle(wantIrr ? R0 : I0).slice(0, 3);
  const it = { cat:"rn-class", q:`Which of these is <b>${wantIrr ? "irrational" : "rational"}</b>?`, mc:mcOf(right, wrongs), mcMath:true,
    why:why(wantIrr ? `${M(right)}: its digits never stop or repeat. The square root of a square number (like ${M(RAD(16))} = 4 or ${M(RAD("0.25"))} = 0.5) is rational, and so is any decimal that stops or repeats.`
      : `${M(right)} can be written as a fraction. The square root of a number that isn't a square (like ${M(RAD(12))}) is irrational, and so is π.`) };
  return item(it);
}
/* a rational number between two roots */
function gRatBetween(lv){
  const a = fresh(() => pick(lv === "medium" ? [2, 3, 5, 6, 7, 10] : [11, 13, 17, 18, 19, 23]), x => "rb" + x), b = a + 1;
  const vl = squeeze(a, 4), vh = squeeze(b, 4);
  const it = { cat:"rn-class", q:`Write a <b>rational</b> number that is between ${M(RAD(a))} and ${M(RAD(b))}. (A decimal that stops is fine.)`,
    lines:[`@F0@`], fields:[{ t:"dec", dots:true, anyRat:true, check:V => { /* a < V² < b, exactly */ const N = V[0], D = V[1]; return N > 0n && N * N > B(a) * D * D && N * N < B(b) * D * D; } }],
    why:why(`${M(RAD(a))} ≈ ${vl.lo} and ${M(RAD(b))} ≈ ${vh.lo}, so a number like ${((vl.loV + vh.loV) / 2).toFixed(2)} works: check, ${((vl.loV + vh.loV) / 2).toFixed(2)}² = ${(((vl.loV + vh.loV) / 2).toFixed(2) ** 2).toFixed(4)}, between ${a} and ${b}. A decimal that stops is a fraction, so it is rational.`) };
  return withModel(item(it), lv === "medium" ? rootQ(a) : null, stopRootBefore(a));
}
/* spot the mistake */
function gMisI(lv){
  const nm = who(), n = pick([2, 3, 5]), L = squeeze(n, 3);
  const it = { cat:"rn-mistake", q:`${nm} says ${M(`${RAD(n)} = ${L.lo}`)} exactly. Is ${nm} right?`,
    mc:mcOf(`No: ${L.lo}² = ${L.lo2}, not ${n}; ${RAD(n)} is irrational`, [`Yes: ${L.lo}² = ${n}`, `Yes, because a calculator shows it`, `No: ${RAD(n)} = ${(n / 2).toString()}`]),
    why:why(`${M(`${L.lo}² = ${L.lo2}`)}. No decimal that stops (or repeats) squares to exactly ${n}: ${M(RAD(n))} = ${sqrtDigits(n, 9)}… goes on forever without repeating.`) };
  return withModel(item(it), lv === "medium" ? rootQ(n) : null, stopRootBefore(n));
}
/* Spicy: why √2 can't be a fraction */
function gProof(){
  const it = { cat:"rn-proof", q:`Suppose ${M(`${RAD(2)} = ${hf(LV("a"), LV("b"))}`)}, a fraction. Then ${M(`${LV("a")}² = 2${LV("b")}²`)}. Why is that impossible?`,
    mc:mcFixed([[`A square has every prime factor in pairs: ${LV("a")}² has an even number of 2s, but 2${LV("b")}² has an odd number`, true],
      [`Because ${LV("a")} and ${LV("b")} would have to be equal`, false], [`Because 2 is a prime number, and primes have no square roots`, false], [`Because ${RAD(2)} = 1.414, which isn't a fraction`, false]]),
    why:why(`Write ${M(LV("a"))} and ${M(LV("b"))} as primes: squaring doubles every count, so ${M(`${LV("a")}²`)} and ${M(`${LV("b")}²`)} have an even number of 2s, and ${M(`2${LV("b")}²`)} one more: odd. A number can't have an even and an odd number of 2s, so ${M(RAD(2))} is not a fraction.`) };
  return item(it);
}
/* Spicy: an irrational number between two whole numbers */
function gIrrBetween(){
  const a = fresh(() => rnd(2, 6), x => "ib" + x), b = a + 1;
  const okR = RAD(a * a + rnd(1, 2 * a)), w1 = RAD((a + 1) * (a + 1)), w2 = `${a}.${rnd(1, 4)}`, w3 = hf(2 * a + 1, 2);
  const it = { cat:"rn-class", q:`Which of these is an <b>irrational</b> number between ${a} and ${b}?`, mc:mcOf(okR, [w1, w2, w3, `${RD({ w:String(a), pre:"", blk:"3" })}`]), mcMath:true,
    why:why(`${M(okR)}: its square is between ${a * a} and ${b * b}, and it isn't a square number, so it is irrational. ${M(w1)} = ${b}, and the others are fractions.`) };
  return item(it);
}
/* Spicy: k√m between two whole numbers */
function gSurdBetween(){
  const [k, m] = fresh(() => pick([[3, 5], [2, 7], [2, 10], [3, 3], [4, 2], [2, 11], [3, 2], [5, 2]]), x => "kb" + x), n = k * k * m, a0 = Math.floor(Math.sqrt(n));
  const it = { cat:"rn-root", q:`${M(`${k}${RAD(m)}`)} is between which two whole numbers?`,
    lines:[`<span class="qx">${k}${RAD(m)}</span><span class="whenL">is between</span>@F0@<span class="whenL">and</span>@F1@`],
    fields:[{ t:"num", ans:String(a0), int:true }, { t:"num", ans:String(a0 + 1), int:true }], pairSwap:true,
    why:why(`${M(`${k}${RAD(m)} = ${RAD(`${k * k} × ${m}`)} = ${RAD(n)}`)}, and ${M(`${a0}² = ${a0 * a0}`)}, ${M(`${a0 + 1}² = ${(a0 + 1) ** 2}`)}: between ${a0} and ${a0 + 1}.`) };
  return item(it);
}
/* Spicy: a product of two roots */
function gProduct(){
  const rat = Math.random() < .55;
  const [a, b] = fresh(() => pick(rat ? [[2, 8], [3, 12], [2, 18], [5, 20], [3, 27]] : [[2, 3], [2, 5], [3, 5], [2, 6], [3, 7]]), x => "p" + x), pr = a * b;
  const it = { cat:"rn-class", q:`Is ${M(`${RAD(a)} × ${RAD(b)}`)} rational or irrational?`,
    mc:mcFixed([["Rational", rat], ["Irrational", !rat]]),
    why:why(`${M(`${RAD(a)} × ${RAD(b)} = ${RAD(pr)}`)}${rat ? ` = ${Math.sqrt(pr)}, a whole number: rational. Two irrational numbers can multiply to a rational one.` : `, and ${pr} isn't a square number: irrational.`}`) };
  return item(it);
}
/* which is a whole number? */
function gWholeRoot(){
  const sq = pick([4, 9, 16, 25, 36, 49]), others = shuffle(nonSq(2, 50)).slice(0, 3);
  const it = { cat:"rn-root", q:`Which of these is a whole number?`, mc:mcOf(RAD(sq), others.map(n => RAD(n))), mcMath:true,
    why:why(`${M(`${RAD(sq)} = ${Math.sqrt(sq)}`)}, because ${M(`${Math.sqrt(sq)}² = ${sq}`)}. The others aren't square numbers, so their square roots are irrational.`) };
  return item(it);
}

/* ---------------- THE PAPERS ---------------- */
const PLANS = {
  f2d:{
    sweet:[lv => gDec(lv, "term"), lv => gDec(lv, "term"), gStop, lv => gDec(lv, "term"), lv => gDec(lv, "rec"), gDots, gStop, lv => gDec(lv, "rec"), gPct, gOrder],
    mild:[lv => gDec(lv, "term"), lv => gDec(lv, "rec"), lv => gDec(lv, "big"), lv => gDec(lv, "term"), gBlock, lv => gDec(lv, "later"), gWhich, gPct, gOrder, gMisF],
    medium:[lv => gDec(lv, "later"), lv => gDec(lv, "rec"), gWhich, lv => gDec(lv, "later"), gWhy, gMax, lv => gDec(lv, "big"), gPct, gOrder, gMisF],
    spicy:[lv => gDec(lv, "rec"), lv => gDec(lv, "later"), gRev, lv => gDec(lv, "rec"), gMax, gWhich, gMisF, gOrder, gPct, gBetweenF]
  },
  d2f:{
    sweet:[lv => gFrac(lv, "end"), lv => gFrac(lv, "end"), gPlace, gFillEnd, lv => gFrac(lv, "end"), gMatch, lv => gFrac(lv, "end", { whole:true }), gFillEnd, gPctD, lv => gFrac(lv, "end")],
    mild:[lv => gFrac(lv, "end"), lv => gFrac(lv, "end"), gFillEnd, lv => gFrac(lv, "end", { whole:true }), gMisD, lv => gFrac(lv, "end"), gPctD, gMatch, gNinth, lv => gFrac(lv, "end", { whole:true })],
    medium:[lv => gFrac(lv, "loop"), lv => gFrac(lv, "loop"), gMult, gWork, lv => gFrac(lv, "later"), lv => gFrac(lv, "loop", { whole:true }), gNine, gMisD, lv => gFrac("mild", "end", { whole:true }), lv => gFrac(lv, "loop")],
    spicy:[lv => gFrac(lv, "later"), lv => gFrac(lv, "loop"), gWork, lv => gFrac(lv, "later"), gMult, gNine, gMisD, lv => gFrac(lv, "loop", { whole:true }), gSum, gNinth]
  },
  irr:{
    sweet:[gBetween, gBetween, gClass, gPi, gSquare, gBetween, gClass, gSort, gWholeRoot, gLetter],
    mild:[gBetween, gSqueeze1, gClass, gBetween, gSqueeze1, gPi, gLetter, gClass, gSort, gSquare],
    medium:[gSqueeze1, gBetween, gExact, gSurd, gSqueeze1, gRatBetween, gPi, gSort, gMisI, gClass],
    spicy:[gSqueeze2, gSurdBetween, gExact, gProof, gIrrBetween, gRatBetween, gClass, gSort, gProduct, gClass]
  }
};
/* Mixed: 3 + 3 + 4 */
const MIXP = {
  sweet:{ f2d:[0, 2, 4], d2f:[0, 3, 8], irr:[0, 2, 3, 7] },
  mild:{ f2d:[0, 1, 6], d2f:[0, 3, 4], irr:[1, 2, 5, 8] },
  medium:{ f2d:[0, 2, 4], d2f:[0, 3, 4], irr:[0, 2, 5, 7] },
  spicy:{ f2d:[0, 2, 1], d2f:[0, 2, 5], irr:[0, 2, 3, 7] }
};
function buildPaper(lv){
  USED = new Set(); lastNames = [];
  let fns;
  if(CFG.scope === "mix"){ const m = MIXP[lv]; fns = [].concat(m.f2d.map(i => PLANS.f2d[lv][i]), m.d2f.map(i => PLANS.d2f[lv][i]), m.irr.map(i => PLANS.irr[lv][i])); }
  else fns = PLANS[CFG.scope][lv];
  return fns.map(fn => fn(lv)).map(it => { it.level = lv; return it; });
}

/* =====================================================================
   THE MODEL ON THE BOARD: load, step
   ===================================================================== */
const onRequest = () => Q.levelKey === "medium";            /* Spicy has no model at all */
const gated = it => !!(it && it.mq && onRequest() && !it.settled && !it.modelOpen);
function limitStep(){
  if(!MQ || !MQ.mq) return 1;
  if(MQ.settled || MQ.stop === "last") return lastStep();
  const i = IDX[MQ.stop];
  return i == null ? 1 : i;
}
const VIEW = mq => mq.tab === 1 ? "Short division" : mq.tab === 2 ? (mq.b ? "Shift and subtract" : "Place value") : mq.kind === "sort" ? "Sort them" : mq.kind === "pi" ? "Where is π?" : "The number line";
function loadModel(it, force){
  if(MQ === it && !force) return;
  MQ = it; S.tw = null;
  if(!it || !it.mq){ S.q = null; S.R = null; ST = []; IDX = {}; return; }
  S.set.pct = !!it.mqPct; S.set.proof = Q.levelKey !== "sweet" && Q.levelKey !== "mild";
  S.q = it.mq; S.R = derive(it.mq); qKey++;
  buildSteps(); hintKey = "";
  S.step = clamp(it.mStep || 1, 1, limitStep()); S.pr = 1;
  $("viewTag").textContent = VIEW(it.mq);
}
let hintKey = "";
function fitHint(){
  const h = $("bHint"), key = qKey + "|" + (MQ && MQ.settled) + "@" + h.clientWidth;
  if(key === hintKey) return;
  hintKey = key;
  const keep = h.innerHTML; h.style.minHeight = "";
  let mx0 = 0;
  ST.forEach((s, i) => { if(!i || i > limitStep()) return; h.innerHTML = `<span><b>${i}. ${s.t}</b> ${s.tip}${i >= limitStep() && limitStep() < lastStep() ? " " + LOCK : ""}</span>`; mx0 = Math.max(mx0, h.scrollHeight); });
  h.innerHTML = keep; h.dataset.sig = "\u0000";
  h.style.minHeight = mx0 + "px";
}
const LOCK = `<span class="lock">Check your answer to see the rest.</span>`;
function renderHint(){
  const h = $("bHint");
  if(!S.q || gated(MQ)){ if(h.dataset.sig !== ""){ h.innerHTML = ""; h.dataset.sig = ""; h.style.minHeight = ""; } return; }
  fitHint();
  const k = S.step, st = ST[k], lim = limitStep();
  const html = st ? `<span><b>${k}. ${st.t}</b> ${st.tip}${k >= lim && lim < lastStep() && !S.tw ? " " + LOCK : ""}</span>` : "";
  if(h.dataset.sig !== html){ h.innerHTML = html; h.dataset.sig = html; }
}
function panelHead(){
  const has = !!S.q && !gated(MQ);
  $("stepBox").style.visibility = has ? "" : "hidden";
  if(!has) return;
  const n = lastStep(), k = S.step, st = ST[k], lim = limitStep();
  $("stepCap").innerHTML = `<b>${k}/${n}</b> ${st ? st.t : ""}`;
  $("mBack").disabled = k <= 1 && !S.tw;
  const locked = k >= lim && lim < n && !S.tw;
  $("mNext").disabled = (k >= lim) && !S.tw;
  $("mNext").innerHTML = locked ? "Check first" : "Show me &#9656;";
  $("mNext").title = locked ? "Check your answer to see the rest" : "Next step";
}
function paintModel(){
  const it = MQ;
  const none = !it || !it.mq;
  $("work").classList.toggle("noModel", none);
  $("boardCard").hidden = none;
  if(none) return;
  const g = gated(it);
  $("gate").hidden = !g;
  $("boardCard").classList.toggle("isGated", g);
  if(g){ $("board").textContent = ""; renderHint(); panelHead(); return; }
  renderBoard(); renderHint(); panelHead();
  it.mStep = S.step;
}
let raf = 0, lastT = 0;
function wake(){ if(!raf){ lastT = performance.now(); raf = requestAnimationFrame(loop); } }
function loop(now){
  raf = 0;
  const dt = Math.min(64, Math.max(0, now - lastT)) * (S.speed || 1); lastT = now;
  let busy = false;
  if(S.tw){
    S.pr += S.tw.dir * dt / S.tw.dur;
    if(S.tw.dir > 0 && S.pr >= 1){ S.pr = 1; S.tw = null; }
    else if(S.tw.dir < 0 && S.pr <= 0){ S.step--; S.pr = 1; S.tw = null; }
    else busy = true;
  }
  paintModel();
  if(busy) raf = requestAnimationFrame(loop);
}
function startTw(dir){
  const st = ST[S.step];
  if(reduceMotion){ if(dir > 0) S.pr = 1; else { S.step--; S.pr = 1; } S.tw = null; paintModel(); return; }
  S.tw = { dir, dur:st && st.dur || 1700 };
  wake();
}
function modelNext(){
  if(!MQ || !MQ.mq || gated(MQ)) return;
  if(S.tw){ if(S.tw.dir > 0){ S.pr = 1; S.tw = null; paintModel(); } else { S.tw.dir = 1; wake(); } return; }
  if(S.step >= limitStep()) return;
  S.step++; S.pr = 0; startTw(1);
}
function modelBack(){
  if(!MQ || !MQ.mq || gated(MQ)) return;
  if(S.tw){ if(S.tw.dir < 0){ S.step--; S.pr = 1; S.tw = null; paintModel(); } else { S.tw.dir = -1; wake(); } return; }
  if(S.step <= 1) return;
  S.pr = 1; startTw(-1);
}
$("mNext").addEventListener("click", modelNext);
$("mBack").addEventListener("click", modelBack);
/* Medium: the model on request, and the request is recorded */
$("gateBtn").addEventListener("click", () => {
  const it = cur(); if(!it || !it.mq) return;
  it.modelOpen = true; if(!it.settled) it.modelUsed = true;
  S.step = 1; S.pr = reduceMotion ? 1 : 0;
  paintModel(); if(!reduceMotion) startTw(1);
});

/* =====================================================================
   MARKING
   ===================================================================== */
const DEC_MSG = { read:"Type a decimal, like 0.375 (digits and a point).", slash:"Type it as a decimal, like 0.375.", zero:"The bottom can't be 0." };
function markDec(f, raw, dots){
  if(empty(raw)) return { invalid:"Type your answer first." };
  const d = readDec(raw, dots, { frac:f.anyRat });
  if(d.err) return { invalid:f.anyRat && d.err === "slash" ? "Type a decimal, like 1.5, or a fraction, like 3/2." : DEC_MSG[d.err] };
  if(d.trail) return { nudge:"Stop writing after the last dot: the dots mark where the repeating block starts and ends." };
  const V = decV(d);
  if(f.check){
    const r = f.check(V);
    if(r && r.nudge) return { nudge:r.nudge };
    return r ? { ok:true } : { ok:false };
  }
  const A = valOf(f.P, f.Q), C = decOf(f.P, f.Q);
  if(eqV(V, A)){
    if(d.ell && !d.blk && C.blk) return { nudge:"“…” isn't exact: put dots on the digits that repeat." };
    if(d.blk){
      if(!C.blk) return { nudge:"That's equal, but this decimal stops: write it without dots." };
      if(d.blk.length > C.blk.length) return { nudge:"That's equal, but use the shortest block: put the dots on the digits that repeat just once." };
      if(d.pre.length > C.pre.length) return { nudge:"That's equal, but start the dots where the repeating starts." };
    }
    return { ok:true };
  }
  if(C.blk && !d.blk && String(d.w) === String(C.w)){
    const n = d.pre.length;
    if(n >= 1){
      if(d.pre === digitsOf(C, n)) return { nudge:d.ell ? "Right digits, but “…” isn't exact: tap the digits that repeat to put dots on them." : "Your digits are right, but they don't stop. Tap the digits that repeat to put dots on them." };
      const fl = B(f.P) * P10(n) / B(f.Q) - B(C.w) * P10(n);
      if(B(d.pre) === fl + 1n) return { nudge:"That's rounded: the real digits go on forever. Write it exactly: tap the digits that repeat to put dots on them." };
    }
  }
  const sl = (f.slips || []).find(o => eqV(V, o.V));
  if(sl) return { ok:false, why:sl.msg };
  if(C.blk && d.blk && String(d.w) === String(C.w) && (d.pre + d.blk) === digitsOf(C, (d.pre + d.blk).length))
    return { ok:false, why:"The digits are right; check which ones repeat. The dots go on the first and last digits of the block that repeats." };
  if(!C.blk && d.blk && String(d.w) === String(C.w) && (d.pre + d.blk).startsWith(C.pre)) return { ok:false, why:"This decimal stops: no digits repeat, so it needs no dots." };
  return { ok:false };
}
function readInt(raw){
  const s = String(raw == null ? "" : raw).trim().replace(/[−–—]/g, "-").replace(/\s+/g, "");
  return /^-?\d+$/.test(s) ? parseInt(s, 10) : null;
}
function markNum(f, raw){
  if(empty(raw)) return { invalid:"Fill in every box." };
  if(f.check){
    const v = readInt(raw); if(v == null) return { invalid:"Type a whole number." };
    const r = f.check(v); if(r && r.nudge) return { nudge:r.nudge }; return r ? { ok:true } : { ok:false };
  }
  const d = readDec(raw, []);
  if(d.err || d.blk) return { invalid:f.int ? "Type a whole number." : "Type a number, like 2.6." };
  if(f.int && d.pre && !/^0*$/.test(d.pre)) return { invalid:"Type a whole number." };
  const V = decV(d), A = decV(readDec(f.ans, []));
  if(eqV(V, A)) return { ok:true };
  const w = (f.wrongs || []).find(x => { const r = readDec(x.v, []); return !r.err && eqV(V, decV(r)); });
  if(w) return { ok:false, why:w.msg };
  return { ok:false };
}
function markFrac(f, rT, rB, rW){
  if(empty(rT) && empty(rW)) return { invalid:f.mixed ? "Fill in the fraction (the whole number box can stay empty)." : "Fill in the top of the fraction." };
  const t = empty(rT) ? 0 : readInt(rT), b = empty(rB) ? 1 : readInt(rB), w = empty(rW) ? 0 : readInt(rW);
  if(t == null || b == null || w == null) return { invalid:"Type whole numbers in the boxes." };
  if(b === 0) return { invalid:"The bottom can't be 0: dividing by 0 has no value." };
  if(!empty(rT) && empty(rB) && !(f.check)) return { invalid:"Fill in the bottom of the fraction too." };
  const V = [B(w) * B(b) + B(t), B(b)];
  if(f.check){ return f.check(V) ? { ok:true } : { ok:false }; }
  const A = valOf(f.n, f.d);
  if(eqV(V, A)){
    if(w > 0 && t >= b && t > 0) return { nudge:"That's equal, but in a mixed number the fraction part is less than 1." };
    if(t > 0 && gcd(t, b) > 1) return { nudge:"That's equal, but not in simplest form: a factor on top and the same factor underneath pair off. Divide both by it." };
    return { ok:true };
  }
  const sl = (f.slips || []).find(o => eqV(V, o.V));
  if(sl) return { ok:false, why:sl.msg };
  if(eqV([V[1], V[0]], A)) return { ok:false, why:"That's upside down." };
  return { ok:false };
}
function markStep(it, s){
  if(s.t === "fields"){
    const res = s.fields.map(f => f.t === "num" ? markNum(f, s.vals[f.base]) : f.t === "dec" ? markDec(f, s.vals[f.base], s.dots[f.base]) : markFrac(f, s.vals[f.base], s.vals[f.base + 1], s.vals[f.base + 2]));
    const inv = res.find(r => r.invalid); if(inv) return { invalid:inv.invalid };
    const nud = res.find(r => r.nudge); if(nud) return { nudge:nud.nudge };
    if(it.pairSwap && !res.every(r => r.ok) && s.fields.length === 2){
      const swapped = [markNum(s.fields[0], s.vals[s.fields[1].base]), markNum(s.fields[1], s.vals[s.fields[0].base])];
      if(swapped.every(r => r.ok)) return { nudge:"Right numbers: write the smaller one first." };
    }
    if(it.simpCheck && s.fields.length === 3 && !res[2].ok){
      /* the last fraction may be equal but not simplest: say so for free */
      const n = readInt(s.vals[s.fields[1].base]), d = readInt(s.vals[s.fields[2].base]);
      if(n && d && eqV([B(n), B(d)], valOf(Number(s.fields[1].ans), Number(s.fields[2].ans))) && gcd(n, d) > 1) return { nudge:"The last fraction is equal, but not in simplest form yet." };
    }
    const marks = res.map(r => !!r.ok), ok = marks.every(Boolean);
    const slip = res.map(r => r.why).find(Boolean);
    return { ok, marks, fix:ok ? null : (slip ? `${slip} ` : "") + s.why() };
  }
  if(s.t === "sort"){
    if(s.cards.some((c, i) => !s.picks[i])) return { invalid:"Sort every number: tap Rational or Irrational for each one." };
    const marks = s.cards.map((c, i) => (s.picks[i] === "r") === c.c.rat), ok = marks.every(Boolean);
    return { ok, marks, fix:ok ? null : s.why() };
  }
  if(s.sel == null) return { invalid:"Choose an answer first." };
  const ok = !!s.opts[s.sel].ok;
  return { ok, marks:s.opts.map((o, i) => i === s.sel ? ok : null), fix:ok ? null : s.why() };
}

/* =====================================================================
   THE CARD — one question, one answer
   ===================================================================== */
const Q = { levelKey:null, items:[], i:0 };
const cur = () => Q.items[Q.i];
const lv = () => LEVELS[Q.levelKey];
const stacked = () => window.innerWidth <= 980;
let lastInput = null;
function setPrompt(msg, kind){ const f = $("fb"); if(!f) return; f.className = "fb" + (kind ? " " + kind : ""); f.innerHTML = msg; }
function feedback(it){
  const s = it.steps[0];
  if(s.first === null){
    if(s.nudgeText) return setPrompt(s.nudgeText, "warn");
    if(!it.mq) return setPrompt("", "");
    if(gated(it)) return setPrompt(`<span class="hIco" aria-hidden="true">${stacked() ? "↓" : "→"}</span><span>Stuck? You can ask for the model.</span>`, "hint");
    return setPrompt(`<span class="hIco" aria-hidden="true">${stacked() ? "↓" : "→"}</span><span>Use the model if it helps: press Show me.</span>`, "hint");
  }
  if(s.skipped) return setPrompt(`<b>Skipped.</b> ${s.why()}`, "bad");
  if(s.first) return setPrompt(`<b>✓ Right first time!</b>`, "good");
  if(s.last) return setPrompt(`<b>✓ Fixed — well done.</b>`, "fixed");
  if(s.nudgeText) return setPrompt(s.nudgeText, "warn");
  setPrompt(`<b>Not quite.</b> ${s.fixText || s.why()}`, "bad");
}
const markCls = (s, i) => s.marks ? (s.marks[i] ? " right" : " wrong") : "";
function fieldHTML(s, f, i){
  const locked = s.last || s.skipped, m = markCls(s, i), ro = locked ? " readonly" : "";
  const val = j => s.vals[j] == null ? "" : esc(s.vals[j]);
  if(f.t === "num") return `<input class="cell ans${f.int ? "" : " wide"}${m}" data-v="${f.base}" inputmode="decimal" autocomplete="off" value="${val(f.base)}"${ro} aria-label="Your answer">`;
  if(f.t === "dec" && locked){
    /* settled: what was written, with its dots, in the green or red box */
    const raw = s.vals[f.base] || "", d = readDec(raw, s.dots[f.base] || [], { frac:f.anyRat });
    const shown = empty(raw) ? "—" : d.err ? esc(raw) : d.frac ? hf(String(d.n), String(d.d)) : RD({ w:(d.neg ? "−" : "") + d.w, pre:d.pre, blk:d.blk });
    return `<span class="cell ans decShow${m}">${shown}</span>`;
  }
  if(f.t === "dec") return `<input class="cell ans decIn${m}" data-v="${f.base}" data-dec="${i}" inputmode="decimal" autocomplete="off" autocorrect="off" spellcheck="false" value="${val(f.base)}"${ro} aria-label="Your answer as a ${f.pct ? "percentage" : "decimal"}"${f.pct || f.anyRat ? "" : ' placeholder="0."'}>`;
  const box = (j, cls, lab) => `<input class="cell ans ${cls}${m}" data-v="${j}" inputmode="numeric" autocomplete="off" value="${val(j)}"${ro} aria-label="${lab}">`;
  return `<span class="fracIn">${f.mixed ? box(f.base + 2, "whole", "Whole number (leave it empty for an improper fraction)") : ""}<span class="fIn">${box(f.base, "num", "The top of the fraction")}<span class="bar"></span>${box(f.base + 1, "den", "The bottom of the fraction")}</span></span>`;
}
const fill = (h, s) => h.replace(/@F(\d+)@/g, (_, j) => fieldHTML(s, s.fields[+j], +j));
/* the dot row: the digits after the point, each one a button that puts a dot on it */
function dotRowHTML(s, f){
  const raw = s.vals[f.base] || "", d = readDec(raw, s.dots[f.base] || []), locked = s.last || s.skipped;
  const dots = (s.dots[f.base] || []).slice();
  let digits = "";
  if(!d.err && d.point && !/\(/.test(raw) && d.fd.length){
    digits = `<span class="dgW">${esc(d.neg ? "−" : "")}${esc(d.w)}.</span>` + d.fd.split("").map((c, k) =>
      `<button type="button" class="dg${dots.includes(k) ? " on" : ""}" data-dg="${k}" data-f="${f.base}" aria-pressed="${dots.includes(k)}" aria-label="Digit ${c}, place ${k + 1} after the point: ${dots.includes(k) ? "dot on" : "no dot"}"${locked ? " disabled" : ""}>${c}</button>`).join("");
  }
  const pv = d.err || empty(raw) ? `<span class="pvE muted">…</span>` : `<span class="pvE">${d.frac ? hf(String(d.n), String(d.d)) : RD({ w:(d.neg ? "−" : "") + d.w, pre:d.pre, blk:d.blk }) + (d.trail ? `<span class="trail">${d.trail}</span>` : "")}${f.pct ? "%" : ""}</span>`;
  return `<div class="dotRow" data-dotrow="${f.base}">`
    + (digits ? `<span class="dotL">Tap a digit for a dot</span><span class="dgs">${digits}</span>` : `<span class="dotL">${/\(/.test(raw) ? "Brackets round the repeating digits" : "Type the digits, then tap any that repeat"}</span>`)
    + `<span class="pvL">Reads as</span>${pv}</div>`;
}
function answerHTML(it, s){
  if(s.t === "mc"){
    const locked = s.last || s.skipped;
    return `<div class="mcList${it.mcRow ? " row" : ""}${it.mcMath ? " math" : ""}">` + s.opts.map((o, i) => {
      const st = s.marks && s.marks[i] != null ? (s.marks[i] ? " right" : " wrong") : "", show = locked && o.ok ? " right" : "";
      return `<button class="mcOpt${s.sel === i ? " on" : ""}${st || show}" type="button" data-opt="${i}"${locked ? " disabled" : ""}><span class="key">${"ABCD"[i]}</span><span class="mo">${o.h}</span></button>`;
    }).join("") + `</div>`;
  }
  if(s.t === "sort"){
    const locked = s.last || s.skipped;
    return `<div class="sortList">` + s.cards.map((c, i) => {
      const mk = s.marks ? (s.marks[i] ? " right" : " wrong") : "";
      const btn = (k, lab) => `<button type="button" class="sBtn ${k}${s.picks[i] === k ? " on" : ""}${locked && ((k === "r") === c.c.rat) ? " truth" : ""}" data-sort="${i}" data-k="${k}"${locked ? " disabled" : ""}>${lab}</button>`;
      return `<div class="sRow${mk}"><span class="sNum">${cardH(c.c)}</span><span class="sBtns">${btn("r", "Rational")}${btn("i", "Irrational")}</span></div>`;
    }).join("") + `</div>`;
  }
  let h = "";
  if(it.workLines) h += `<div class="wSol">` + it.workLines.map(L => `<div class="wLine">${fill(L, s)}</div>`).join("") + `</div>`;
  else h += it.lines.map(L => `<div class="eqLine">${fill(L, s)}</div>`).join("");
  const locked = s.last || s.skipped;
  s.fields.forEach(f => { if(f.t === "dec" && f.dots && !locked) h += dotRowHTML(s, f); });
  const fx = s.fields.find(f => f.t === "frac");
  if(fx && !locked) h += `<div class="typeHint">${fx.mixed ? "A mixed number (2 and ¼: 2 in the big box) or an improper fraction (leave the big box empty)." : "Type the top and the bottom. Tab moves between the boxes."}</div>`;
  else if(s.fields.some(f => f.t === "num") && !locked && !s.fields.some(f => f.t === "dec")) h += `<div class="typeHint">${s.fields.every(f => f.int || f.check) ? "Type a whole number in each box." : "Type a number in each box."}</div>`;
  return h;
}
function paint(){
  const it = cur(); if(!it) return;
  loadModel(it);
  $("qCounter").textContent = `Question ${Q.i + 1} / ${Q.items.length}`;
  $("progressFill").style.width = (Q.items.filter(x => x.settled).length / Q.items.length * 100) + "%";
  const s = it.steps[0];
  let h = `<div class="qBody${s.t === "mc" ? " isMC" : ""}${s.t === "sort" ? " isSort" : ""}${it.workLines ? " isWork" : ""}">`;
  if(it.q) h += `<div class="qText">${it.q}</div>`;
  if(it.working) h += `<div class="working${it.working.startsWith("<svg") ? " pic" : it.working.includes("nw sq") ? " tbl" : ""}">${it.working}</div>`;
  if(it.ask) h += `<div class="qText ask">${it.ask}</div>`;
  h += answerHTML(it, s);
  h += `<div class="checkRow">` + (s.last || s.skipped ? "" : `<button class="checkBtn" type="button" data-check="0">${s.first === null ? "Check" : "Check again"}</button>`) + `</div>`;
  h += `<div class="fb" id="fb" aria-live="polite"></div></div>`;
  $("qCard").innerHTML = h;
  feedback(it);
  bindCard();
  if(it.mq && !it.seen && !gated(it)){ it.seen = true; S.step = 1; S.pr = reduceMotion ? 1 : 0; if(!reduceMotion) startTw(1); }
  fitEqs();
  paintModel();
  if(fitBoard()) paintModel();
  $("prevBtn").disabled = Q.i === 0;
  $("nextBtn").innerHTML = Q.i === Q.items.length - 1 ? "Finish →" : "Next →";
  $("nextBtn").classList.toggle("ready", !!it.settled);
}
/* a line of maths stays on one row: it is set smaller until it fits (no smaller than 60%), and only then wraps */
function fitEqs(){
  $("qCard").querySelectorAll(".eqLine, .wSol").forEach(el => {
    el.style.fontSize = ""; el.classList.add("one");
    const base = parseFloat(getComputedStyle(el).fontSize);
    let f = base, guard = 0;
    const over = () => [el].concat([...el.querySelectorAll(".wLine")]).some(x => x.scrollWidth > x.clientWidth + 1) || el.scrollWidth > el.clientWidth + 1;
    while(over() && f > base * .6 && guard++ < 20){ f *= .95; el.style.fontSize = f + "px"; }
    if(over()) el.classList.remove("one");
  });
}
function repaintDots(f){
  const s = cur().steps[0], el = $("qCard").querySelector(`[data-dotrow="${f.base}"]`);
  if(!el) return;
  const tmp = document.createElement("div"); tmp.innerHTML = dotRowHTML(s, f);
  el.replaceWith(tmp.firstElementChild);
  bindDots();
}
function bindDots(){
  const it = cur(), s = it.steps[0];
  $("qCard").querySelectorAll("[data-dg]").forEach(b => {
    if(b.dataset.bound) return; b.dataset.bound = "1";
    b.addEventListener("mousedown", e => e.preventDefault());
    b.addEventListener("click", () => {
      const base = +b.dataset.f, k = +b.dataset.dg, f = s.fields.find(x => x.base === base);
      let ds = (s.dots[base] || []).slice();
      if(ds.includes(k)) ds = ds.filter(x => x !== k);
      else { ds.push(k); if(ds.length > 2) ds.shift(); }
      s.dots[base] = ds;
      const inp = $("qCard").querySelector(`input[data-v="${base}"]`); if(inp) inp.classList.remove("right", "wrong");
      repaintDots(f);
      const nb = $("qCard").querySelector(`[data-dg="${k}"][data-f="${base}"]`); if(nb) nb.focus({ preventScroll:true });
    });
  });
}
function bindCard(){
  const card = $("qCard"), it = cur(), s = it.steps[0];
  lastInput = card.querySelector("input[data-v]:not([readonly])");
  card.querySelectorAll("input[data-v]").forEach(inp => {
    inp.addEventListener("focus", () => { lastInput = inp; });
    inp.addEventListener("input", () => {
      s.vals[+inp.dataset.v] = inp.value; inp.classList.remove("right", "wrong");
      if(inp.dataset.dec != null){
        const f = s.fields[+inp.dataset.dec], d = readDec(inp.value, []);
        const n = d.err ? 0 : d.fd.length; s.dots[f.base] = (s.dots[f.base] || []).filter(k => k < n);
        if(f.dots) repaintDots(f);
      }
    });
    inp.addEventListener("keydown", e => {
      if(e.key !== "Enter") return;
      e.preventDefault();
      if(s.last || s.skipped){ next(); return; }
      const allI = [...card.querySelectorAll("input[data-v]:not([readonly])")], k = allI.indexOf(inp);
      const nextEmpty = allI.slice(k + 1).find(x => empty(s.vals[+x.dataset.v]) && !x.classList.contains("whole"));
      if(nextEmpty){ nextEmpty.focus(); return; }
      check();
    });
  });
  bindDots();
  card.querySelectorAll("[data-opt]").forEach(b => b.addEventListener("click", () => {
    s.sel = +b.dataset.opt;
    b.parentNode.querySelectorAll(".mcOpt").forEach(x => x.classList.toggle("on", x === b));
  }));
  card.querySelectorAll("[data-sort]").forEach(b => b.addEventListener("click", () => {
    const i = +b.dataset.sort; s.picks[i] = b.dataset.k;
    b.parentNode.querySelectorAll(".sBtn").forEach(x => x.classList.toggle("on", x === b));
    b.closest(".sRow").classList.remove("right", "wrong");
  }));
  card.querySelectorAll("[data-check]").forEach(b => b.addEventListener("click", check));
}
function focusAnswer(){
  const el = $("qCard").querySelector("input[data-v]:not([readonly])");
  if(el && !("ontouchstart" in window)) el.focus({ preventScroll:true });
}
function settle(it, ok){
  it.settled = true; it.correct = ok; it.seen = true;     /* or the next paint restarts a model that was gated at Medium */
  if(window.MMTSubmit && window.MMTSubmit.refresh) window.MMTSubmit.refresh();
  if(!it.mq) return;
  const keep = S.step;
  loadModel(it, true);
  if(ok){ S.step = clamp(keep, 1, lastStep()); S.pr = 1; }
  else { S.step = lastStep(); S.pr = reduceMotion ? 1 : 0; if(!reduceMotion) startTw(1); }     /* a wrong first answer: the whole story */
}
function check(){
  const it = cur(), s = it.steps[0];
  if(s.last || s.skipped) return;
  const res = markStep(it, s);
  if(res.invalid){ setPrompt(res.invalid, "warn"); return; }
  if(res.nudge){ s.nudges++; s.nudgeText = res.nudge; setPrompt(res.nudge, "warn"); return; }
  s.nudgeText = null;
  s.marks = res.marks; s.last = res.ok; s.fixText = res.fix;
  if(s.first === null){
    s.first = res.ok;
    settle(it, res.ok);
    if(res.ok) confetti(1);
  }
  paint();
  const fb = $("fb"); if(fb && fb.scrollIntoView) fb.scrollIntoView({ block:"nearest", behavior:reduceMotion ? "auto" : "smooth" });
  if(res.ok) $("nextBtn").focus({ preventScroll:true }); else focusAnswer();
}
function next(){
  const it = cur();
  if(!it.settled){
    it.steps.forEach(s => { if(s.first === null){ s.first = false; s.last = false; s.skipped = true; } });
    settle(it, false);
  }
  if(Q.i < Q.items.length - 1){ Q.i++; paint(); focusAnswer(); window.scrollTo({ top:0, behavior:reduceMotion ? "auto" : "smooth" }); }
  else finish();
}

/* The panel is sized to the real page: the board gets what is left */
function fitBoard(){
  const wrap = $("boardWrap");
  if(window.innerWidth <= 980 || $("boardCard").hidden){ if(wrap.style.height) wrap.style.height = ""; return false; }
  const work = $("work"), card = $("boardCard");
  const wr = work.getBoundingClientRect(), nav = document.querySelector(".navRow").getBoundingClientRect();
  const lay = getComputedStyle(document.querySelector(".layout"));
  const outside = (wr.top + window.scrollY) + (nav.bottom - wr.bottom) + parseFloat(lay.paddingBottom) + document.querySelector(".brandFoot").offsetHeight;
  const cs = getComputedStyle(card);
  let extra = parseFloat(cs.paddingTop) + parseFloat(cs.paddingBottom) + parseFloat(cs.borderTopWidth) + parseFloat(cs.borderBottomWidth);
  const kids = [...card.children].filter(c => c !== wrap && !c.hidden && getComputedStyle(c).display !== "none");
  kids.forEach(c => { const m = getComputedStyle(c); extra += c.offsetHeight + parseFloat(m.marginTop) + parseFloat(m.marginBottom); });
  extra += (parseFloat(cs.rowGap) || 0) * kids.length;
  const want = Math.round(clamp(window.innerHeight - outside - extra - 2, 240, 600));
  const moved = Math.abs(wrap.offsetHeight - want) > 1;
  if(moved) wrap.style.height = want + "px";
  return moved;
}
let rz = 0;
const onResize = () => { cancelAnimationFrame(rz); rz = requestAnimationFrame(() => { fitEqs(); fitBoard(); hintKey = ""; paintModel(); }); };
window.addEventListener("resize", onResize);
if(window.ResizeObserver){ const ro = new ResizeObserver(onResize); ro.observe($("boardWrap")); }

/* =====================================================================
   SCORES, CERTIFICATE, SAVE
   ===================================================================== */
const CAT_NAMES = { "rn-dec":"Fraction to decimal", "rn-stop":"Terminating or recurring?", "rn-dots":"Dot notation", "rn-pct":"Percentages",
  "rn-why":"Why it stops or repeats", "rn-order":"Comparing and ordering", "rn-frac":"Decimal to fraction (terminating)", "rn-rec":"Recurring decimal to fraction",
  "rn-shift":"Shift and subtract", "rn-nine":"0.999… = 1", "rn-root":"Square roots on the number line", "rn-pi":"π", "rn-class":"Rational or irrational?",
  "rn-exact":"Exact lengths", "rn-proof":"Why √2 is irrational", "rn-mistake":"Spot the mistake" };
const CATS = Object.keys(CAT_NAMES);
function isPartial(){ return !!(window.MMTSubmit && window.MMTSubmit.isPartial && window.MMTSubmit.isPartial()); }
function scores(){
  const counted = isPartial() ? Q.items.filter(x => x.settled) : Q.items;
  const score = counted.filter(x => x.correct).length;
  const total = isPartial() && window.MMTSubmit.total ? window.MMTSubmit.total() : Q.items.length;
  const cats = {};
  counted.forEach(it => it.steps.forEach(s => { const c = s.cat; cats[c] = cats[c] || [0, 0]; cats[c][1]++; if(s.first === true) cats[c][0]++; }));
  return { score, total, counted:counted.length, cats };
}
function modelTag(){
  if(Q.levelKey === "spicy") return "model:none";
  if(!onRequest()) return "model:beside";
  const withM = Q.items.filter(it => it.mq);
  return "model:" + withM.filter(it => it.modelUsed).length + "/" + withM.length;
}
function renderCert(){
  const s = scores(), L0 = lv();
  const pct = s.total ? Math.round(s.score / s.total * 100) : 0;
  $("certScore").textContent = `${s.score} / ${s.total}`;
  $("certLine").innerHTML = `${CFG.short} &middot; ${L0.name} &middot; ${pct}%`;
  $("certBreak").innerHTML = CATS.filter(c => s.cats[c]).map(c => `${CAT_NAMES[c]}: ${s.cats[c][0]} / ${s.cats[c][1]}`).join("<br>");
  return { s, pct };
}
function finish(){
  if(!isPartial()) Q.items.forEach(it => { if(!it.settled){ it.settled = true; it.correct = false; it.steps.forEach(s => { if(s.first === null) s.first = false; }); } });
  const { s, pct } = renderCert(), L0 = lv();
  $("progressFill").style.width = "100%";
  $("certModal").classList.add("open");
  /* No typed answer is ever in the payload — only marks and counts. Object shape: the dashboard gets the labels. */
  const types = CATS.filter(c => s.cats[c]).map(c => ({ typeId:c, label:CAT_NAMES[c], correct:s.cats[c][0], total:s.cats[c][1] }))
    .concat(["level:" + Q.levelKey, "scope:" + CFG.scope, modelTag()]);
  if(window.MMTSave) window.MMTSave({
    tool:CFG.tool, topic:"number",
    level:L0.name, levelKey:Q.levelKey,
    score:s.score, total:s.total, percent:pct,
    masteryTopic:CFG.mastery,
    types,
    certificateText:CFG.short + " — " + L0.name + ": " + s.score + "/" + s.total,
    ...(window.MMTSubmit && window.MMTSubmit.fields ? window.MMTSubmit.fields() : {})
  });
}
const CONFETTI_COLOURS = ["#2563eb","#22c55e","#f59e0b","#ec4899","#7c3aed","#ef4444","#14b8a6"];
function confetti(scale){
  if(reduceMotion) return;
  const host = document.createElement("div");
  host.className = "confetti"; host.setAttribute("aria-hidden", "true");
  document.body.appendChild(host);
  const W = innerWidth, H = innerHeight, bits = [], n = Math.round(56 * (scale || 1));
  for(let i = 0; i < n; i++){
    const e = document.createElement("i"), size = 6 + Math.random() * 7;
    e.style.cssText = "position:absolute;top:0;left:0;width:" + size + "px;height:" + (size * .6) + "px;background:" + CONFETTI_COLOURS[i % CONFETTI_COLOURS.length] + ";border-radius:" + (Math.random() < .3 ? "50%" : "2px") + ";";
    host.appendChild(e);
    bits.push({ e, x:W * (.15 + Math.random() * .7), y:-20 - Math.random() * H * .35, vx:(Math.random() - .5) * 2.2, vy:2.6 + Math.random() * 3.4, rot:Math.random() * 360, vr:(Math.random() - .5) * 18 });
  }
  const t0 = performance.now();
  (function frameC(now){
    const t = now - t0; let alive = false;
    for(const b of bits){ b.x += b.vx; b.y += b.vy; b.vy += .06; b.rot += b.vr; if(b.y < H + 40) alive = true;
      b.e.style.transform = "translate(" + b.x.toFixed(1) + "px," + b.y.toFixed(1) + "px) rotate(" + b.rot.toFixed(0) + "deg)";
      b.e.style.opacity = t > 1500 ? String(Math.max(0, 1 - (t - 1500) / 700)) : "1"; }
    if(alive && t < 2300) requestAnimationFrame(frameC); else host.remove();
  })(t0);
}

/* =====================================================================
   LEVELS + WIRING
   ===================================================================== */
const LEVELS = {
  sweet:{ name:"Sweet", ico:"🍬" }, mild:{ name:"Mild", ico:"🍃" }, medium:{ name:"Medium", ico:"🌶️" }, spicy:{ name:"Spicy", ico:"🔥" }
};
const ORDER = ["sweet", "mild", "medium", "spicy"];
const S4T = `<span class="lvTag s4">Stage 4</span>`, PT = `<span class="lvTag path">Path</span>`;
const DESC = {
  f2d:{ sweet:`${S4T} Halves, quarters, fifths and thirds as decimals: does it stop or repeat? Dot notation, a percentage, which is larger. The model beside.`,
    mild:`${S4T} Eighths, elevenths and sixths, a fraction more than 1, how long the block is, which fraction stops, spot the mistake. The model beside.`,
    medium:`${PT} Blocks of two and three digits, simplify first, why 2s and 5s stop, the longest a block can be. The model on request.`,
    spicy:`${PT} Sevenths and thirteenths (six-digit blocks), find a numerator that makes it stop, a fraction between two decimals. No model.` },
  d2f:{ sweet:`${S4T} Decimals with 1 or 2 places as fractions in simplest form, place value, a percentage. The place value chart beside.`,
    mild:`${S4T} Three decimal places, a whole number part, spot the mistake, 0.3̇ as a fraction from 0.1̇ = 1/9. The model beside.`,
    medium:`${PT} Recurring decimals as fractions: shift, line up the tails, subtract. Fill in the working, 0.999… = 1. The model on request.`,
    spicy:`${PT} A part that doesn't repeat, blocks of three, two shifts, adding recurring decimals. No model.` },
  irr:{ sweet:`${S4T} Square roots between two whole numbers, rational or irrational, π, sort six numbers, a point on the number line. The model beside.`,
    mild:`${S4T} Squeeze a root between decimals using squares, 22/7 and π, sort, 1.41². The model beside.`,
    medium:`${PT} Squeeze by squaring, an exact length (the diagonal of a rectangle), a rational number between two roots. The model on request.`,
    spicy:`${PT} Two decimal places, why √2 can't be a fraction, 3√5 between whole numbers, products of roots. No model.` },
  mix:{ sweet:`${S4T} Three fractions to decimals, three decimals to fractions, four rational or irrational. The model beside.`,
    mild:`${S4T} The same mix, a step harder. The model beside.`,
    medium:`${PT} Recurring decimals both ways, squeezing roots, exact lengths. The model on request.`,
    spicy:`${PT} The hardest of all three. No model.` }
};
const SUB = { f2d:"Ten questions on writing a fraction as a decimal.", d2f:"Ten questions on writing a decimal as a fraction.", irr:"Ten questions on rational and irrational numbers.", mix:"Ten questions: fractions to decimals, decimals to fractions, and rational or irrational." };
function buildLevelList(){
  $("lvlSub").innerHTML = `${SUB[CFG.scope]} At Sweet and Mild the <b>model</b> from the teaching tool is beside each question: press <b>Show me</b> to step through it. At Medium you can ask for it; at Spicy there is none. The answer stays hidden until you check. Sweet and Mild are the Stage 4 work; Medium and Spicy are the Stage 5 Path.`;
  $("lvlList").innerHTML = ORDER.map(k => { const L0 = LEVELS[k];
    return `<button class="lvlRow ${k}" type="button" data-k="${k}"><span class="lvlIco">${L0.ico}</span><strong>${L0.name}</strong><span class="d">${DESC[CFG.scope][k]}</span><span class="go">&rsaquo;</span></button>`; }).join("");
  $("lvlList").querySelectorAll(".lvlRow").forEach(b => b.addEventListener("click", () => startLevel(b.dataset.k)));
}
function openLevels(){ $("certModal").classList.remove("open"); $("levelModal").classList.add("open"); }
function startLevel(k){
  Q.levelKey = k; Q.items = buildPaper(k); Q.i = 0; MQ = null;
  if(k === "spicy") Q.items.forEach(it => { it.mq = null; });
  $("levelModal").classList.remove("open"); $("certModal").classList.remove("open");
  const chip = $("levelChip"); chip.hidden = false; chip.className = "lvlChip " + k; chip.textContent = LEVELS[k].name;
  if(window.MMTSubmit && window.MMTSubmit.reset) window.MMTSubmit.reset();
  paint(); focusAnswer();
}
$("nextBtn").addEventListener("click", next);
$("prevBtn").addEventListener("click", () => { if(Q.i > 0){ Q.i--; paint(); } });
$("menuBtn").addEventListener("click", openLevels);
$("changeLvlBtn").addEventListener("click", openLevels);
$("againBtn").addEventListener("click", () => startLevel(Q.levelKey));
$("copyBtn").addEventListener("click", async () => {
  const s = scores();
  const line = "\u{1F3C6} Mills Maths Tools — " + CFG.title + "\n" + `${lv().name}: ${s.score}/${s.total}\n` + (window.MMTAuth && window.MMTAuth.shareLine ? window.MMTAuth.shareLine() : "");
  try{ await navigator.clipboard.writeText(line); $("copyBtn").textContent = "Copied ✓"; } catch(e){ $("copyBtn").textContent = "Couldn’t copy"; }
  setTimeout(() => { $("copyBtn").textContent = "Copy my result"; }, 1800);
});
if($("toolsBtn")){
  $("toolsBtn").addEventListener("click", e => {
    e.stopPropagation();
    const m = $("toolsMenu"), was = m.classList.contains("open");
    m.classList.toggle("open", !was); $("toolsBtn").setAttribute("aria-expanded", String(!was));
  });
  document.addEventListener("click", () => { $("toolsMenu").classList.remove("open"); $("toolsBtn").setAttribute("aria-expanded", "false"); });
  document.addEventListener("keydown", e => { if(e.key === "Escape") $("toolsMenu").classList.remove("open"); });
}

import("/portal/shared/earlySubmit.js").then(m => {
  window.MMTSubmit = m.MMTSubmit;
  m.MMTSubmit.register({
    progress: () => ({ attempted:Q.items.filter(x => x.settled).length, correct:Q.items.filter(x => x.correct).length, quizLength:QUIZ_N }),
    finish: () => finish()
  });
}).catch(() => {});

buildLevelList();
fitBoard();
openLevels();
const lvParam = (location.search.match(/[?&]level=(sweet|mild|medium|spicy)\b/) || [])[1];
if(lvParam) startLevel(lvParam);

/* a small surface for the automated checks; nothing in the page reads it */
window.__RNQ__ = { S, Q, CFG, LEVELS, ORDER, PLANS, buildPaper, startLevel, scores, finish, next, check, paint, markStep, markDec, markFrac, markNum,
  readDec, decV, eqV, ltV, longDiv, decOf, derive, modelNext, modelBack, limitStep, HIDE, paintModel, modelTag, SORTPOOL,
  get ST(){ return ST; }, get IDX(){ return IDX; }, get MQ(){ return MQ; }, get G(){ return G; } };

})();
