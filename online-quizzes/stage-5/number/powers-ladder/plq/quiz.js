/* =====================================================================
   THE POWERS LADDER — STUDENT QUIZZES (2026-12-13)   built file: do not edit
   ---------------------------------------------------------------------
   Source: tools/powers-ladder-quiz/parts/*.js + the teaching tool's maths,
   steps and board (tools/tool-shell/src/powers-ladder.html), joined by
   tools/powers-ladder-quiz/build.py. Fix the engine in the tool, then re-run
   build.py so the quiz draws exactly what the class saw.

   Three pages, one engine (window.PLQ.scope): Index form (the ground rung,
   negative indices with numbers, a number as a power, many bases, changing
   the base, which is bigger: Core, MA5-IND-C-01) · Fractional indices
   (between the rungs: roots, m over n, below the ground, surd form and
   index form: Path, MA5-IND-P-02) · Mixed (5 + 5). Each runs Sweet to Spicy.

   The card on the left is ONE question and ONE answer. The panel on the
   right is THE MODEL: the tool's own ladder for that question, with
   Show me ▸ / ◀. Before checking it stops short of the answer (and on
   the many-ladders board the labels that would give it away are hidden),
   so the student finishes the thinking; after checking it unlocks, and a
   wrong first answer plays it to the end. Sweet and Mild: beside the
   question. Medium: on request (recorded). Spicy: no model at all.

   Answers: whole numbers, a value as a fraction (or a decimal) in two
   boxes, an index in a box up in the power (a whole number, or a small
   fraction of two boxes), a root drawn with a box for its index and one
   under it, and at Medium and Spicy a power typed in a maths box (^ goes
   up into the index, → comes back down). Marking is EXACT: values as
   fractions, powers and roots compared by the primes they are made of.
   Only the FIRST check scores; Check again lets them fix it; an empty or
   unreadable check, or a nudge (equal but not simplified, a fraction for
   a decimal, a different base from the one asked for) is free; Next on an
   unanswered question counts as wrong. Nothing typed is ever saved.
   ===================================================================== */
(() => {
"use strict";
const CFG = Object.assign({ scope:"mix", tool:"powers-ladder-mixed-student-quiz", title:"Powers Ladder: Mixed", short:"Mixed", mastery:"powers-ladder-mixed" }, window.PLQ || {});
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
const esc = s => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/"/g, "&quot;");
const escH = s => String(s).replace(/[&<>"']/g, c => ({ "&":"&amp;", "<":"&lt;", ">":"&gt;", '"':"&quot;", "'":"&#39;" }[c]));
const empty = v => v == null || String(v).trim() === "";

/* the model's state: the shape the teaching tool's board expects */
const S4 = false;
const S = {
  step:1, pr:1, tw:null, q:null, R:null, speed:1, settle:0, tv:0, ex:{},
  set:{ tab:1, kind1:"mix", kind2:"mix", kind3:"mix", kind4:"mix", bases:"std", deep:4, vals:"auto", letters:"mix", pos:true, miscon:false, law:false }
};
const genSet = () => ({ s4:false, bases:"std", deep:4, letters:"mix" });
let MQ = null;                       /* the item whose model is on the board */
let qKey = 0;

/* =====================================================================
   HIDING THE ANSWER — the tool passes its step words through HIDE.
   The model stops before any step that shows the answer; a mask is only
   needed where a step's words before the stop would say it.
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
     A rung is an index n on the ladder of a base b: its value is bⁿ, kept exactly
     as a fraction p/q of BigInts (q = 1 at and above the ground rung).
     ===================================================================== */
  const BI = v => BigInt(v);
  const gcdB = (a, b) => { a = a < 0n ? -a : a; b = b < 0n ? -b : b; while(b){ const t = a % b; a = b; b = t; } return a; };
  const gcd = (a, b) => { a = Math.abs(a); b = Math.abs(b); while(b){ const t = a % b; a = b; b = t; } return a; };
  const valOfRung = (b, n) => n >= 0 ? { p:BI(b) ** BI(n), q:1n } : { p:1n, q:BI(b) ** BI(-n) };
  const ratEq = (a, b) => a.p * b.q === b.p * a.q;
  const ratLt = (a, b) => a.p * b.q < b.p * a.q;
  function primesOf(n){ const out = []; for(let p = 2; p * p <= n; p++) while(n % p === 0){ out.push(p); n /= p; } if(n > 1) out.push(n); return out; }
  /* does 1/q end, written as a decimal? (q made of 2s and 5s only) */
  function terminates(q){ let x = q; while(x % 2n === 0n) x /= 2n; while(x % 5n === 0n) x /= 5n; return x === 1n; }
  /* an exact decimal for p/q when it ends, else null */
  function decOf(r){
    if(r.q === 1n) return String(r.p);
    if(!terminates(r.q)) return null;
    let k = 0, q = r.q, p = r.p;
    while(true){ const s = 10n ** BI(k); if(s % q === 0n){ p = p * (s / q); break; } k++; if(k > 12) return null; }
    let str = p.toString().padStart(k + 1, "0");
    str = str.slice(0, str.length - k) + "." + str.slice(str.length - k);
    return str.replace(/\.?0+$/, "");
  }
  /* the largest perfect power: N = r^e with r as small as it can be (64 → 2⁶, 81 → 3⁴, 1000 → 10³) */
  function rootOf(N){
    const n = Number(N);
    for(let r = 2; r <= 12; r++){ let v = 1, e = 0; while(v < n){ v *= r; e++; } if(v === n && e >= 1) return { r, e }; }
    return null;
  }
  /* the family of a root base r: the bases r, r², r³… that stay small enough to draw */
  const FAMILY = { 2:[2, 4, 8, 16], 3:[3, 9, 27], 5:[5, 25], 10:[10, 100, 1000], 6:[6, 36], 7:[7, 49] };
  const powK = (r, B) => { let v = r, k = 1; while(v < B){ v *= r; k++; } return v === B ? k : 0; };
  const SUPD = "⁰¹²³⁴⁵⁶⁷⁸⁹";
  const supT = n => n < 0 ? "−" + (-n) : String(n);
  const supS = n => (n < 0 ? "⁻" : "") + String(Math.abs(n)).split("").map(d => SUPD[+d]).join("");
  const thou = s => { const t = String(s); return t.length > 4 ? t.replace(/\B(?=(\d{3})+(?!\d))/g, " ") : t; };

  /* ---------------- maths as HTML ---------------- */
  const LV = l => `<i class="lv">${l}</i>`;
  const supH = n => `<span class="sp">${supT(n)}</span>`;
  const hf = (n, d, cls) => `<span class="fr${cls ? " " + cls : ""}"><span class="fn">${n}</span><span class="fd">${d}</span></span>`;
  const powH = (b, n, show1) => `${typeof b === "string" && /^[a-z]$/.test(b) ? LV(b) : b}${n === 1 && !show1 ? "" : supH(n)}`;
  /* a rung's value: a whole number, 1 over a whole number, or (base 10 and the setting) a decimal */
  function valH(r, form){
    if(r.q === 1n) return thou(r.p);
    const d = form === "dec" ? decOf(r) : null;
    if(d && d.length <= 9) return d;
    return hf(thou(r.p), thou(r.q), "sm");
  }
  const valS = (r, form) => { if(r.q === 1n) return String(r.p); const d = form === "dec" ? decOf(r) : null; return d && d.length <= 9 ? d : `${r.p}/${r.q}`; };

  /* =====================================================================
     QUESTIONS
       tab 1 Down the ladder (a number base b):
         value  bⁿ, n < 0: work it out                       { b, n }
         ground b⁰ (Stage 4): work it out                    { b, n:0 }
         two    bᵐ ÷ bᵏ, m < k: two ways, one answer        { b, m, k }
         move   bᵐ × bᵏ or bᵐ ÷ bᵏ, an index negative        { b, m, op, k }
         topow  1/bⁿ (or 0.001): write it as a power         { b, n }  (n < 0)
       tab 2 Many ladders (a root r and its family):
         same    N = r^e as a power of each base             { r, e, bases }
         change  B^n as a power of r (up), or r^e as B^?     { r, B, n | e, dir }
         find    1/N as powers (r, and r² if it fits)        { r, e, bases } (e < 0)
         compare bᵐ or cⁿ: which is bigger?                  { A:{ b, n }, C:{ b, n } }
       tab 3 Letters (Path):
         value  a⁻ⁿ with a positive index                    { l, n }
         move   xᵐ × xᵏ or xᵐ ÷ xᵏ                            { l, m, op, k }
         topow  1/xⁿ with a negative index                   { l, n }
         coef   cx⁻ⁿ with a positive index                   { l, c, n }
     ===================================================================== */
  const KINDS = {
    1:[["mix", "A mix"], ["value", "Work out a negative index (2⁻³)"], ["two", "Two ways, one answer (2³ ÷ 2⁵)"], ["move", "Up and down the ladder (2⁵ × 2⁻³)"], ["topow", "Write it as a power (1/32, 0.001)"]],
    2:[["mix", "A mix"], ["same", "One number, many bases (64 = 2⁶ = 4³)"], ["change", "Change the base (4⁵ = 2¹⁰)"], ["find", "Below the ground (1/81 = 3⁻⁴)"], ["compare", "Which is bigger? (2⁵ or 3³)"]],
    3:[["mix", "A mix"], ["value", "Write it with a positive index (a⁻³)"], ["move", "Up and down the ladder (x⁵ × x⁻²)"], ["topow", "Write it with a negative index (1/x⁴)"], ["coef", "A number in front (3x⁻²)"]],
    4:[["mix", "A mix"], ["root", "A root: 9 to the power ½, 8 to the power ⅓"], ["mn", "Up some small steps: 8 to the power ⅔"], ["neg", "Below the ground: 16 to the power −¾"], ["form", "Surd form and index form: ∛25 = 5 to the power ⅔"]]
  };
  const KINDS4 = { 1:["ground"], 2:["same", "change", "compare"] };
  const SHORT = { value:"Negative index", ground:"The zero index", two:"Two ways, one answer", move:"Up and down", topow:"As a power", same:"Many bases", change:"Change the base", find:"Below the ground", compare:"Compare", coef:"A number in front", root:"A root", mn:"Small steps", neg:"Below the ground", form:"Surd form" };
  const LETS = ["a", "x", "m", "n", "p", "k", "y", "t"];
  /* how far each base can go before the numbers stop being friendly to draw */
  const CAPB = { 2:6, 3:4, 4:3, 5:3, 6:3, 7:3, 8:3, 9:3, 10:4 };
  const basesFor = set => set.bases === "any" ? [2, 3, 4, 5, 6, 7, 8, 9, 10] : [2, 2, 3, 3, 5, 10, 10];
  const deepFor = (b, set) => Math.max(1, Math.min(CAPB[b] || 3, +set.deep || 4));

  function makeQ(set, tab, kind){
    if(tab === 4) return makeQ4(kind);
    if(kind === "mix"){
      const pool = { 1:["value", "value", "two", "move", "move", "topow"], 2:["same", "change", "change", "find", "compare"], 3:["value", "move", "topow", "coef"] }[tab];
      kind = pick(set.s4 ? KINDS4[tab] : pool);
    }
    if(tab === 1){
      const b = pick(basesFor(set)), D = deepFor(b, set);
      if(kind === "ground") return { tab, kind, b:pick([2, 3, 5, 10]), n:0 };
      if(kind === "value") return { tab, kind, b, n:-rnd(Math.min(2, D), D) };
      if(kind === "topow"){ const bb = pick([2, 2, 3, 5, 10, 10]); return { tab, kind, b:bb, n:-rnd(2, deepFor(bb, set)) }; }
      if(kind === "two"){ const m = rnd(1, 3); const k = m + rnd(1, Math.max(1, D - 1)); return { tab, kind, b, m, k }; }
      if(kind === "move"){
        for(let i = 0; i < 40; i++){
          const op = pick(["×", "×", "÷"]);
          const m = pick([rnd(2, 5), -rnd(1, 3)]), k = pick([rnd(1, 4), -rnd(1, 4)]);
          const e = op === "×" ? m + k : m - k;
          if(m >= 0 && k >= 0 && e >= 0) continue;                         /* a negative index somewhere */
          if(Math.abs(e) > D || Math.max(m, e, 0) - Math.min(m, e, 0) > 9 || e === m || Math.abs(k) < 1) continue;
          if(b >= 5 && Math.max(m, e) > 3) continue;
          return { tab, kind, b, m, op, k };
        }
        return { tab, kind, b:2, m:5, op:"×", k:-3 };
      }
    }
    if(tab === 3){
      const l = set.letters === "x" ? "x" : pick(LETS), D = Math.min(4, +set.deep || 4);
      if(kind === "value") return { tab, kind, l, n:-rnd(2, D) };
      if(kind === "topow") return { tab, kind, l, n:-rnd(2, D) };
      if(kind === "coef") return { tab, kind, l, c:pick([2, 3, 4, 5, 6, 7]), n:-rnd(1, Math.min(3, D)) };
      for(let i = 0; i < 40; i++){
        const op = pick(["×", "×", "÷"]);
        const m = pick([rnd(2, 5), -rnd(1, 3)]), k = pick([rnd(1, 4), -rnd(1, 4)]);
        const e = op === "×" ? m + k : m - k;
        if(m >= 0 && k >= 0 && e >= 0) continue;
        if(Math.abs(e) > D || Math.max(m, e, 0) - Math.min(m, e, 0) > 8 || e === m) continue;
        return { tab, kind:"move", l, m, op, k };
      }
      return { tab, kind:"move", l, m:5, op:"×", k:-2 };
    }
    /* tab 2 */
    const fams = set.s4 ? [2, 3, 10] : [2, 2, 3, 3, 10, 5];
    if(kind === "compare"){
      const C = pick([[{ b:2, n:5 }, { b:3, n:3 }], [{ b:2, n:4 }, { b:3, n:3 }], [{ b:2, n:6 }, { b:5, n:3 }], [{ b:2, n:10 }, { b:10, n:3 }], [{ b:3, n:4 }, { b:5, n:3 }],
        [{ b:2, n:7 }, { b:5, n:3 }], [{ b:3, n:2 }, { b:2, n:3 }], [{ b:2, n:-5 }, { b:3, n:-3 }], [{ b:2, n:-4 }, { b:3, n:-3 }], [{ b:3, n:-2 }, { b:2, n:-3 }]]
        .filter(p => !set.s4 || (p[0].n > 0 && p[1].n > 0)));
      return Math.random() < .5 ? { tab, kind, A:C[0], C:C[1] } : { tab, kind, A:C[1], C:C[0] };
    }
    const r = pick(fams), fam = FAMILY[r];
    if(kind === "same"){
      const opts = { 2:[4, 6, 8, 6, 12], 3:[4, 6], 5:[4], 10:[4, 6] }[r];
      const e = pick(opts), bases = fam.filter(B => e % powK(r, B) === 0);
      return { tab, kind, r, e, bases };
    }
    if(kind === "find"){
      const opts = { 2:[-4, -6, -3, -5], 3:[-4, -2, -3], 5:[-2, -3], 10:[-2, -3, -4, -6] }[r];
      const e = pick(opts), bases = fam.filter(B => -e % powK(r, B) === 0);
      return { tab, kind, r, e, bases };
    }
    /* change */
    const B = pick(fam.slice(1)), k = powK(r, B);
    const nMax = Math.max(1, Math.floor((r === 2 ? 12 : r === 3 ? 8 : 6) / k));
    if(Math.random() < .5 || set.s4){ const n = rnd(2, Math.max(2, nMax)) * (set.s4 || Math.random() < .8 ? 1 : -1); return { tab, kind, r, B, n, dir:"up" }; }
    const n = rnd(2, Math.max(2, nMax)); return { tab, kind, r, B, e:n * k, dir:"down" };
  }

  /* the question, as text (for Your own, the Law Book, the card) and as HTML */
  function qText(q){
    if(q.tab === 4) return qText4(q);
    const P = (b, n) => `${b}${supS(n)}`;
    switch(q.kind){
      case "value": case "ground": return q.tab === 3 ? P(q.l, q.n) : P(q.b, q.n);
      case "two": return `${P(q.b, q.m)} ÷ ${P(q.b, q.k)}`;
      case "move": return `${P(q.tab === 3 ? q.l : q.b, q.m)} ${q.op} ${P(q.tab === 3 ? q.l : q.b, q.k)}`;
      case "topow": return q.tab === 3 ? `1/${P(q.l, -q.n)}` : (q.b === 10 && valForm(10) === "dec" ? decOf(valOfRung(10, q.n)) : `1/${valOfRung(q.b, -q.n).p}`);
      case "coef": return `${q.c}${P(q.l, q.n)}`;
      case "same": return thou(valOfRung(q.r, q.e).p);
      case "find": return q.r === 10 && valForm(10) === "dec" ? decOf(valOfRung(10, q.e)) : `1/${valOfRung(q.r, -q.e).p}`;
      case "change": return q.dir === "up" ? P(q.B, q.n) : P(q.r, q.e);
      case "compare": return `${P(q.A.b, q.A.n)} or ${P(q.C.b, q.C.n)}`;
    }
    return "";
  }
  function qH(q){
    if(q.tab === 4) return qH4(q);
    switch(q.kind){
      case "value": case "ground": return q.tab === 3 ? powH(q.l, q.n) : powH(q.b, q.n, true);
      case "two": return `${powH(q.b, q.m, true)}<span class="op">÷</span>${powH(q.b, q.k, true)}`;
      case "move": { const B = q.tab === 3 ? q.l : q.b; return `${powH(B, q.m, true)}<span class="op">${q.op}</span>${powH(B, q.k, true)}`; }
      case "topow": return q.tab === 3 ? hf("1", powH(q.l, -q.n)) : valH(valOfRung(q.b, q.n), valForm(q.b));
      case "coef": return `${q.c}${powH(q.l, q.n)}`;
      case "same": return thou(valOfRung(q.r, q.e).p);
      case "find": return valH(valOfRung(q.r, q.e), valForm(q.r));
      case "change": return q.dir === "up" ? powH(q.B, q.n, true) : powH(q.r, q.e, true);
      case "compare": return `${powH(q.A.b, q.A.n, true)}<span class="or">or</span>${powH(q.C.b, q.C.n, true)}`;
    }
    return "";
  }
  /* is it a question this tool can draw well? */
  function okQ(q){
    if(q.tab === 4) return okQ4(q);
    const span = (a, b) => Math.max(a, b, 0) - Math.min(a, b, 0) + 1;
    if(q.tab === 1){
      if(!(q.b >= 2 && q.b <= 12)) return { ok:false, why:"base" };
      if(q.kind === "value" || q.kind === "topow"){ if(q.n > 0) return { ok:false, why:"pos" }; if(-q.n > (CAPB[q.b] || 3) + 1) return { ok:false, why:"far" }; return { ok:true }; }
      if(q.kind === "two"){ if(q.k <= q.m || q.m < 0) return { ok:false, why:"two" }; if(span(q.m, q.m - q.k) > 11) return { ok:false, why:"far" }; return { ok:true }; }
      if(q.kind === "move"){ const e = q.op === "×" ? q.m + q.k : q.m - q.k; if(span(q.m, e) > 11 || Math.abs(e) > 8 || Math.abs(q.m) > 8) return { ok:false, why:"far" }; if(q.b >= 5 && Math.max(q.m, e) > 4) return { ok:false, why:"big" }; return { ok:true }; }
      return { ok:true };
    }
    if(q.tab === 3){
      if(q.kind === "move"){ const e = q.op === "×" ? q.m + q.k : q.m - q.k; if(span(q.m, e) > 10 || Math.abs(e) > 7 || Math.abs(q.m) > 7) return { ok:false, why:"far" }; return { ok:true }; }
      if(Math.abs(q.n) > 6) return { ok:false, why:"far" };
      return { ok:true };
    }
    if(q.kind === "compare"){ const a = q.A, c = q.C; if(a.b === c.b) return { ok:false, why:"samebase" }; if(!(a.b >= 2 && c.b >= 2 && a.b <= 12 && c.b <= 12)) return { ok:false, why:"base" }; if(Math.abs(a.n) > 10 || Math.abs(c.n) > 10 || Math.max(Math.pow(a.b, Math.abs(a.n)), Math.pow(c.b, Math.abs(c.n))) > 1e7) return { ok:false, why:"far" }; return { ok:true }; }
    /* many ladders: the root ladder has to fit (up to 12 rungs) and its values have to fit a pill */
    const e = q.kind === "change" ? (q.dir === "up" ? q.n * powK(q.r, q.B) : q.e) : q.e;
    if(!Number.isInteger(e) || Math.abs(e) > 12 || Math.pow(q.r, Math.abs(e)) > 1e7) return { ok:false, why:"far" };
    if(q.kind === "change" && q.dir === "down" && e % powK(q.r, q.B) !== 0) return { ok:false, why:"far" };
    return { ok:true };
  }

  /* =====================================================================
     WORKING IT OUT: what each question needs for its steps
     ===================================================================== */
  const valForm = b => { const f = S.set.vals; return f === "frac" ? "frac" : f === "dec" ? "dec" : b === 10 ? "dec" : "frac"; };
  function derive(q){
    if(q.tab === 4) return derive4(q);
    const R = { story:q.kind, law:null };
    const res = q.op ? (q.op === "×" ? q.m + q.k : q.m - q.k) : null;
    if(q.tab === 1 || q.tab === 3){
      R.letter = q.tab === 3;
      R.B = R.letter ? q.l : q.b;
      if(q.kind === "value" || q.kind === "ground"){ R.top = Math.max(1, -q.n); R.lo = q.n; R.hi = R.top; R.target = q.n; R.law = q.n < 0 ? "neg" : "zero"; if(q.kind === "ground"){ R.hi = q.b >= 5 ? 2 : 3; R.lo = 0; } }
      else if(q.kind === "two"){ R.start = q.m; R.target = q.m - q.k; R.hops = -q.k; R.lo = R.target; R.hi = q.m; R.law = "neg"; }
      else if(q.kind === "move"){
        R.start = q.m; R.target = res; R.hops = q.op === "×" ? q.k : -q.k;
        R.lo = Math.min(q.m, res, 0); R.hi = Math.max(q.m, res, 0); R.law = q.op === "÷" ? "quot" : "prod";
        if(R.hi - R.lo < 2){ if(R.hi < 2) R.hi = R.lo + 2; else R.lo = R.hi - 2; }
      }
      else if(q.kind === "topow" || q.kind === "coef"){ R.target = q.n; R.lo = q.n; R.hi = -q.n; R.law = "neg"; }
      if(S4){ R.lo = Math.max(0, R.lo); }
      R.ansR = R.letter ? null : valOfRung(q.b, R.target);
      R.mis = misOf(q, R);
      return R;
    }
    /* tab 2 */
    if(q.kind === "same" || q.kind === "find"){
      R.r = q.r; R.e = q.e; R.bases = q.bases.slice(0, 3);
      R.lo = Math.min(0, q.e); R.hi = Math.max(0, q.e);
      if(q.kind === "find"){ R.hi = -q.e; }
      R.law = q.kind === "same" ? (R.bases.length > 1 ? "pow" : null) : "neg";
    } else if(q.kind === "change"){
      R.r = q.r; R.k = powK(q.r, q.B); R.bases = [q.r, q.B];
      R.e = q.dir === "up" ? q.n * R.k : q.e;
      R.lo = Math.min(0, R.e); R.hi = Math.max(0, R.e);
      R.law = "pow";
    } else if(q.kind === "compare"){
      R.vA = valOfRung(q.A.b, q.A.n); R.vC = valOfRung(q.C.b, q.C.n);
      R.bigger = ratLt(R.vC, R.vA) ? "A" : ratLt(R.vA, R.vC) ? "C" : "=";
    }
    R.mis = misOf(q, R);
    return R;
  }
  /* the tempting mistake for each question (never the right answer) */
  function misOf(q, R){
    const B = R.letter ? q.l : q.b;
    switch(q.kind){
      case "value": return R.letter ? { kind:"negL", h:`−${powH(B, -q.n)}` } : (Math.random() < .6 || q.n === -1 ? { kind:"neg", h:"−" + thou(valOfRung(q.b, -q.n).p) } : { kind:"mul", h:"−" + q.b * -q.n });
      case "ground": return { kind:"zero", h:"0" };
      case "two": return { kind:"neg", h:"−" + thou(valOfRung(q.b, q.k - q.m).p) };
      case "move": { const wrong = q.op === "×" ? q.m * q.k : null; return wrong != null && wrong !== R.target ? { kind:"mulidx", h:powH(B, wrong, true) } : { kind:"sign", h:powH(B, q.m + q.k === R.target ? q.m - q.k : q.m + q.k, true) }; }
      case "topow": return R.letter ? { kind:"negpow", h:`−${powH(B, -q.n)}` } : { kind:"negpow", h:`−${powH(B, -q.n, true)}` };
      case "coef": return { kind:"coef", h:hf("1", `${q.c}${powH(B, -q.n)}`) };
      case "same": { const B2 = R.bases[1]; return B2 ? { kind:"keep", h:powH(B2, q.e, true) } : null; }
      case "find": return { kind:"negpow", h:"−" + powH(q.r, -q.e, true) };
      case "change":
        if(q.dir === "up") return q.n + R.k !== q.n * R.k ? { kind:"add", h:powH(q.r, q.n + R.k, true) } : { kind:"keep", h:powH(q.r, q.n, true) };
        return q.e - R.k !== q.e / R.k ? { kind:"sub", h:powH(q.B, q.e - R.k, true) } : { kind:"keep", h:powH(q.B, q.e, true) };
      case "compare": { const bigBase = q.A.b > q.C.b ? "A" : "C"; return bigBase !== R.bigger && R.bigger !== "=" ? { kind:"base", side:bigBase } : null; }
    }
    return null;
  }
  /* the answer, as HTML */
  function ansH(q, R){
    if(q.tab === 4) return ansH4(q, R);
    const B = R.letter ? q.l : q.b;
    switch(q.kind){
      case "value": case "ground": return R.letter ? hf("1", powH(B, -q.n)) : valH(R.ansR, valForm(q.b));
      case "two": case "move": return R.letter ? (R.target < 0 ? hf("1", powH(B, -R.target)) : R.target === 0 ? "1" : powH(B, R.target)) : valH(R.ansR, valForm(q.b));
      case "topow": return powH(B, q.n, true);
      case "coef": return hf(String(q.c), powH(B, -q.n));
      case "same": case "find": return R.bases.map(b => powH(b, q.e / powK(q.r, b), true)).join(" = ");
      case "change": return q.dir === "up" ? powH(q.r, R.e, true) : powH(q.B, q.e / R.k, true);
      case "compare": return R.bigger === "=" ? "They are equal" : R.bigger === "A" ? powH(q.A.b, q.A.n, true) : powH(q.C.b, q.C.n, true);
    }
    return "";
  }
  const ansText = (q, R) => q.tab === 4 ? ansT4(q, R) : ansH(q, R).replace(/<span class="fr[^"]*"><span class="fn">([\s\S]*?)<\/span><span class="fd">([\s\S]*?)<\/span><\/span>/g, "$1/$2").replace(/<span class="sp">([^<]*)<\/span>/g, (m, e) => supS(+e.replace("−", "-"))).replace(/<[^>]+>/g, "");

  /* =====================================================================
     YOUR OWN: 2^-3 · 2^3 ÷ 2^5 · 2^5 × 2^-3 · 1/32 · 0.001 · 64 · 4^5 · 2^5 or 3^3 · a^-3 · x^5 × x^-2 · 1/x^4 · 3x^-2
     The text comes from the maths box: an index is written ^(n).
     ===================================================================== */
  function parseOwn(raw, tab){
    let s = String(raw || "").replace(/[−–—]/g, "-").replace(/\s+/g, "").replace(/\*/g, "×").replace(/·/g, "×").toLowerCase();
    s = s.replace(/⁻?[⁰¹²³⁴⁵⁶⁷⁸⁹]+/g, m => "^(" + (m[0] === "⁻" ? "-" : "") + [...m.replace("⁻", "")].map(ch => SUPD.indexOf(ch)).join("") + ")");
    { const r4 = parseOwn4(s); if(r4) return r4; }
    if(/\^\(-?\d+\/\d+\)/.test(s)) return { err:"A fractional index needs a whole-number base, like 8^(2/3) or 16^(−3/4)." };
    s = s.replace(/\^\((-?\d+)\)/g, "^$1").replace(/\//g, "÷");
    if(!s) return { err:"Type a question first." };
    const POW = "(\\d+|[a-z])\\^(-?\\d+)";
    let m;
    const num = t => /^\d+$/.test(t), let1 = t => /^[a-z]$/.test(t);
    const tabOfB = B => let1(B) ? 3 : 1;
    if((m = s.match(new RegExp("^" + POW + "(or|,|vs)" + POW + "$")))){
      if(!num(m[1]) || !num(m[4])) return { err:"Compare two powers of numbers, like 2^5 or 3^3." };
      return { q:{ tab:2, kind:"compare", A:{ b:+m[1], n:+m[2] }, C:{ b:+m[4], n:+m[5] } } };
    }
    if((m = s.match(new RegExp("^" + POW + "([×÷])" + POW + "$")))){
      if(m[1] !== m[4]) return { err:"Use the same base on both sides, like 2^5 × 2^-3: the ladder is for one base at a time." };
      const B = m[1], a = +m[2], op = m[3], k = +m[5];
      if(op === "÷" && a >= 0 && k > a && num(B)) return { q:{ tab:1, kind:"two", b:+B, m:a, k } };
      return { q:let1(B) ? { tab:3, kind:"move", l:B, m:a, op, k } : { tab:1, kind:"move", b:+B, m:a, op, k } };
    }
    if((m = s.match(/^(\d+)([a-z])\^(-\d+)$/))) return { q:{ tab:3, kind:"coef", l:m[2], c:+m[1], n:+m[3] } };
    if((m = s.match(/^1÷([a-z])\^(\d+)$/))) return { q:{ tab:3, kind:"topow", l:m[1], n:-(+m[2]) } };
    if((m = s.match(/^1÷([a-z])$/))) return { q:{ tab:3, kind:"topow", l:m[1], n:-1 } };
    if((m = s.match(new RegExp("^" + POW + "$")))){
      const B = m[1], n = +m[2];
      if(Math.abs(n) > 12) return { err:"That goes too far up or down the ladder to draw well: keep the indices from −8 to 8." };
      if(let1(B)){ if(n >= 0) return { err:"A positive index is already on top: try a negative one, like a^-3." }; return { q:{ tab:3, kind:"value", l:B, n } }; }
      const b = +B;
      if(b < 2) return { err:"Use a base of 2 or more." };
      if(n < 0) return { q:{ tab:1, kind:"value", b, n } };
      if(n === 0) return { q:{ tab:1, kind:"ground", b, n:0 } };
      const rt = rootOf(b);
      if(rt && rt.e > 1 && FAMILY[rt.r]) return { q:{ tab:2, kind:"change", r:rt.r, B:b, n, dir:"up" } };
      const all = rootOf(Math.pow(b, n));
      if(all && FAMILY[all.r]) return { q:{ tab:2, kind:"same", r:all.r, e:all.e, bases:FAMILY[all.r].filter(B2 => all.e % powK(all.r, B2) === 0) } };
      return { err:"That's a positive index: try a negative one (2^-3), or a number like 64 to write in index form." };
    }
    /* 1/N, a decimal, or a whole number */
    let N = null, below = false;
    if((m = s.match(/^1÷(\d+)$/))){ N = +m[1]; below = true; }
    else if((m = s.match(/^0?\.(0*)1$/))){ N = Math.pow(10, m[1].length + 1); below = true; }
    else if((m = s.match(/^(\d+)$/))){ N = +m[1]; }
    if(N != null){
      const rt = rootOf(N);
      if(!rt) return { err:`${N} isn't a power of a whole number up to 12. Try 64, 81, 1000 or 1/32.` };
      if(!FAMILY[rt.r] && below) return { q:{ tab:1, kind:"topow", b:rt.r, n:-rt.e } };
      if(!FAMILY[rt.r]) return { err:`${N} = ${rt.r}${supS(rt.e)}: try a number with more than one base, like 64 or 81.` };
      const bases = FAMILY[rt.r].filter(B2 => rt.e % powK(rt.r, B2) === 0);
      if(below) return tab === 1 || bases.length < 2 ? { q:{ tab:1, kind:"topow", b:rt.r, n:-rt.e } } : { q:{ tab:2, kind:"find", r:rt.r, e:-rt.e, bases } };
      if(rt.e === 1) return { err:`${N} is ${N}¹: try a bigger number, like 64.` };
      return { q:{ tab:2, kind:"same", r:rt.r, e:rt.e, bases } };
    }
    if(/[a-z]{2}/.test(s)) return { err:"One letter at a time: the ladder of a, the ladder of x…" };
    return { err:"Try something like 2^-3, 2^5 × 2^-3, 1/32, 0.001, 64, 4^5, a^-3 or 3x^-2." };
  }
  function ownWhy(q, why){
    if(why4[why]) return why4[why];
    return { base:"Use a base from 2 to 12.", pos:"Use a negative index (or 0): the ladder goes below the ground.", far:"That goes too far up or down the ladder to draw well: keep the indices from −8 to 8.",
      two:"For two ways, one answer, the bigger index goes underneath: like 2^3 ÷ 2^5.", big:"Those numbers get too big to draw: keep the indices smaller with a big base.",
      samebase:"Compare two different bases, like 2^5 or 3^3." }[why] || "That one can't be drawn well. Try another.";
  }

  /* =====================================================================
     THE LAWS (the Law Book is shared by the Indices tools, on this computer)
     ===================================================================== */
  const SA = x => `<span class="sp"><i class="lv">${x}</i></span>`;
  const brH = (inner, p) => `<span class="br">(</span>${inner}<span class="br">)</span>${p === 1 ? "" : supH(p)}`;
  const LAWS = {
    prod:   { n:1, name:"Multiplying", core:true, rule:`${LV("a")}${SA("m")} × ${LV("a")}${SA("n")} = ${LV("a")}${SA("m + n")}`, say:"Join the rows: add the indices. On the ladder: n rungs up (or down, when n is negative).", who:"for any base a and any whole numbers m and n", here:"Down the ladder: Up and down the ladder" },
    quot:   { n:2, name:"Dividing", core:true, rule:`${LV("a")}${SA("m")} ÷ ${LV("a")}${SA("n")} = ${LV("a")}${SA("m − n")}`, say:"Subtract the indices. On the ladder: n rungs down.", who:"for any base a (not 0) and any whole numbers m and n", here:"Down the ladder: Up and down the ladder, with ÷" },
    zero:   { n:3, name:"The zero index", core:true, rule:`${LV("a")}<span class="sp">0</span> = 1`, say:"The ground rung: a ÷ a = 1. No factors of a at all.", who:"for any base a except 0", here:"Down the ladder" },
    pow:    { n:4, name:"A power of a power", core:true, rule:`(${LV("a")}${SA("m")})${SA("n")} = ${LV("a")}${SA("mn")}`, say:"n rungs of m rungs each is m × n rungs: multiply the indices.", who:"for any base a and any whole numbers m and n", here:"Many ladders" },
    prodpow:{ n:5, name:"A power of a product", core:true, rule:`(${LV("ab")})${SA("n")} = ${LV("a")}${SA("n")}${LV("b")}${SA("n")}`, say:"Every factor in the bracket is copied n times.", who:"for any a and b and any whole number n", here:"" },
    quotpow:{ n:6, name:"A power of a fraction", core:true, rule:`${brH(hf(LV("a"), LV("b")), 1)}${SA("n")} = ${hf(LV("a") + SA("n"), LV("b") + SA("n"))}`, say:"The top and the bottom are each copied n times.", who:"for any a and b (b not 0) and any whole number n", here:"" },
    neg:    { n:7, name:"Negative indices", core:false, rule:`${LV("a")}${SA("−n")} = ${hf("1", LV("a") + SA("n"))}`, say:"Mirror rungs: n rungs below the ground is 1 over n rungs above.", who:"for any base a (not 0) and any whole number n", here:"Down the ladder" },
    root:   { n:9, name:"A fractional index: a root", core:false, rule:`${LV("a")}<span class="sp spf">${hf("1", LV("n"), "ef")}</span> = <span class="rad"><span class="rix">${LV("n")}</span><svg class="rsv" viewBox="0 0 10 24" preserveAspectRatio="none" aria-hidden="true"><path d="M.6 14.5 2.6 13 5.4 22.5 9.6 .9"/></svg><span class="rx">${LV("a")}</span></span>`, say:"n equal small steps make one rung: one small step is the number that, multiplied by itself n times, makes a.", who:"for any base a more than 0 and any whole number n more than 1", here:"The Powers Ladder: Between the rungs" },
    frac:   { n:10, name:"A fractional index: m over n", core:false, rule:`${LV("a")}<span class="sp spf">${hf(LV("m"), LV("n"), "ef")}</span> = <span class="rad"><span class="rix">${LV("n")}</span><svg class="rsv" viewBox="0 0 10 24" preserveAspectRatio="none" aria-hidden="true"><path d="M.6 14.5 2.6 13 5.4 22.5 9.6 .9"/></svg><span class="rx">${LV("a")}${SA("m")}</span></span> = (<span class="rad"><span class="rix">${LV("n")}</span><svg class="rsv" viewBox="0 0 10 24" preserveAspectRatio="none" aria-hidden="true"><path d="M.6 14.5 2.6 13 5.4 22.5 9.6 .9"/></svg><span class="rx">${LV("a")}</span></span>)${SA("m")}`, say:"Climb m small steps of the n-th root, or climb m rungs and split the climb into n: two ways, one answer.", who:"for any base a more than 0 and whole numbers m and n, n more than 1", here:"The Powers Ladder: Between the rungs" },
    negfrac:{ n:8, name:"A fraction to a negative power", core:false, rule:`${brH(hf(LV("a"), LV("b")), 1)}${SA("−n")} = ${brH(hf(LV("b"), LV("a")), 1)}${SA("n")}`, say:"Turn the fraction over, and the index becomes positive.", who:"for any a and b (neither 0) and any whole number n", here:"" }
  };
  const letIt = s => s.replace(/\b([abmn])\b/g, (x, ch) => LV(ch));
  const LBKEY = "mmt.lawBook.v1";
  function lbLoad(){ try { const o = JSON.parse(localStorage.getItem(LBKEY) || "null"); if(o && o.laws) return o; } catch(e){} return { v:1, laws:{} }; }
  function lbSave(o){ try { localStorage.setItem(LBKEY, JSON.stringify(o)); } catch(e){} }

  /* =====================================================================
     THE STEPS
     ===================================================================== */
  let ST = [], IDX = {};
  function buildSteps(){
    const q = S.q, R = S.R, k = q.kind, ids = ["card"];
    if(q.tab === 4) ids.push(...steps4());
    else if(q.tab !== 2){
      if(k === "value"){ ids.push("ladder"); if(R.top >= 2) ids.push("down"); ids.push("ground", "below", "mirror"); if(S.set.pos && !R.letter) ids.push("pos"); }
      else if(k === "ground") ids.push("ladder", "down", "ground");
      else if(k === "two") ids.push("ladder", "move", "tiles", "two");
      else if(k === "move") ids.push("ladder", "move", "land");
      else if(k === "topow") ids.push("ladder", "find", "mirror");
      else if(k === "coef") ids.push("ladder", "find", "coef");
    } else {
      if(k === "same"){ ids.push("root", "find"); if(R.bases.length > 1) ids.push("l2"); if(R.bases.length > 2) ids.push("l3"); if(R.bases.length > 1) ids.push("why"); }
      else if(k === "find"){ ids.push("root", "find", "mirror"); if(R.bases.length > 1) ids.push("l2"); }
      else if(k === "change"){ ids.push("two", "climb"); if(q.dir === "down") ids.push("across"); }
      else if(k === "compare") ids.push("ladders", "climb", "cmp");
    }
    if(S.set.miscon && R.mis) ids.push("mis");
    ids.push("ans");
    if(S.set.law && R.law) ids.push("law");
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

  /* ---------------- the words ---------------- */
  const MX = s => `<span class="mx">${String(s).replace(/[a-z]/g, ch => LV(ch))}</span>`;
  const mx = h => `<span class="mx">${h}</span>`;
  const PW = (b, n) => mx(powH(b, n, true));
  /* a rung's value: for a letter, x², 1, 1/x² */
  function rungV(B, n, form){
    if(typeof B === "string") return n > 0 ? powH(B, n) : n === 0 ? "1" : hf("1", powH(B, -n), "sm");
    return valH(valOfRung(B, n), form || valForm(B));
  }
  const RV = (B, n) => mx(rungV(B, n));
  const facs = (B, n) => Array(n).fill(typeof B === "string" ? LV(B) : B).join(" × ");
  const divChain = (B, n) => mx("1" + Array(n).fill(` ÷ ${typeof B === "string" ? LV(B) : B}`).join(""));
  /* the values met going from rung a to rung b: "8 → 4 → 2" */
  function chainV(B, a, b){
    const d = b > a ? 1 : -1, out = [];
    for(let n = a; n !== b + d; n += d) out.push(rungV(B, n));
    if(out.length > 7) return mx(out.slice(0, 3).join(" → ") + " → … → " + out.slice(-2).join(" → "));
    return mx(out.join(" → "));
  }
  function stepText(id){
    const q = S.q, R = S.R, k = q.kind;
    const B = R.B != null ? R.B : q.r, isL = !!R.letter;
    const Bh = typeof B === "string" ? LV(B) : B;
    let tip = "";
    if(id === "card") return { t:"The question", tip:"", btn:"Start" };
    if(q.tab === 4 && id !== "law") return stepText4(id);
    if(q.tab === 2 && (k === "change" || k === "compare") && id !== "mis" && id !== "ans" && id !== "law") return stepText2(id);
    switch(id){
      case "ladder": {
        if(k === "two" || k === "move"){
          tip = `${PW(B, R.start)} = ${RV(B, R.start)}: start ${R.start === 0 ? "on the ground rung" : `${plural(Math.abs(R.start), "rung")} ${R.start > 0 ? "above" : "below"} the ground`}.`;
          if(R.start > 0 && !isL && R.start <= 3) tip += ` (${PW(B, R.start)} = ${mx(facs(B, R.start))}.)`;
          return { t:"Start on the ladder", tip, btn:"The ladder", dur:2000 };
        }
        const top = k === "ground" ? R.hi : R.top;
        if(isL) tip = `Each rung up is one more factor of ${Bh}: ${PW(B, 1)} = ${Bh}, ${PW(B, 2)} = ${mx(facs(B, 2))}${top > 2 ? `, ${PW(B, 3)} = ${mx(facs(B, 3))}` : ""}.`;
        else tip = `Each rung up is one more factor of ${Bh}: ${PW(B, 1)} = ${B}, ${PW(B, 2)} = ${mx(facs(B, 2))} = ${RV(B, 2)}${top > 2 ? `, ${PW(B, 3)} = ${mx(facs(B, 3))} = ${RV(B, 3)}` : ""}.`;
        if(R.lo < 0) tip += ` Below the ground rung the indices keep counting down: 0, −1, −2${R.lo < -2 ? "…" : ""}`;
        if(k === "topow" && !isL) tip = `The ladder of ${B}. Above the ground: ${chainV(B, 1, R.hi)}. Below it, the values are still to find.`;
        if((k === "topow" || k === "coef") && isL) tip = `The ladder of ${Bh}: ${PW(B, 1)}, ${PW(B, 2)}… above the ground, and below it the indices count down: −1, −2${R.lo < -2 ? "…" : ""}.`;
        return { t:"The powers ladder", tip, btn:"The ladder", dur:2200 };
      }
      case "down": {
        const top = k === "ground" ? R.hi : R.top;
        if(isL) tip = `A rung down takes away one factor of ${Bh}, so it divides by ${Bh}: ${PW(B, 3 <= top ? 3 : 2)} ÷ ${Bh} = ${PW(B, 3 <= top ? 2 : 1)}${top >= 3 ? `, ${PW(B, 2)} ÷ ${Bh} = ${Bh}` : ""}.`;
        else tip = `A rung down takes away one factor of ${B}, so it divides by ${B}: ${chainV(B, top, 1)}.`;
        return { t:`Down a rung: ÷ ${Bh}`, tip, btn:"Down", dur:900 * Math.max(1, top - 1) + 700 };
      }
      case "ground":
        tip = `${mx(Bh + " ÷ " + Bh)} = 1, so ${PW(B, 0)} = 1. The index is 0: no factors of ${Bh} at all.` + (k === "ground" ? " This is the zero index." : "");
        return { t:"The ground rung", tip, btn:"The ground", dur:1500 };
      case "below": {
        const n = -R.target;
        if(isL) tip = `Keep going down: every rung is ÷ ${Bh} again. ${mx("1 ÷ " + Bh)} = ${RV(B, -1)}, then ${RV(B, -1)} ÷ ${Bh} = ${RV(B, -2)}${n > 2 ? "…" : ""}. ${PW(B, R.target)} is ${plural(n, "rung")} below the ground.`;
        else tip = `Keep going down: every rung is ÷ ${B} again. ${chainV(B, 0, R.target)}. A negative index counts the rungs below the ground.`;
        return { t:"Below the ground", tip, btn:"Below", dur:950 * n + 600 };
      }
      case "find": {
        if(k === "topow"){
          const n = -q.n;
          if(isL) tip = `${RV(B, q.n)} is ${plural(n, "rung")} below the ground: one factor of ${Bh} goes underneath for every rung down.`;
          else tip = `Down from the ground, ÷ ${B} each rung: ${chainV(B, -1, q.n)}. It's ${plural(n, "rung")} below the ground.`;
          return { t:`Find ${mx(rungV(B, q.n))}`, tip, btn:"Find it", dur:950 * n + 600 };
        }
        if(k === "coef"){ const n = -q.n; tip = `${PW(B, q.n)} is ${plural(n, "rung")} below the ground: ${RV(B, q.n)}.`; return { t:`Find ${PW(B, q.n)}`, tip, btn:"Find it", dur:950 * n + 600 }; }
        /* tab 2 */
        const e = Math.abs(q.e), r = q.r;
        tip = `${mx(thou(valOfRung(r, e).p))} is ${plural(e, "rung")} up the ladder of ${r}: ${mx(thou(valOfRung(r, e).p))} = ${PW(r, e)}.`;
        return { t:`Find ${mx(thou(valOfRung(r, e).p))}`, tip, btn:"Find it", dur:Math.min(5200, 700 * e + 700) };
      }
      case "mirror": {
        const n = q.kind === "find" ? -q.e : -(q.n != null ? q.n : R.target), b = q.kind === "find" ? q.r : B;
        const bh = typeof b === "string" ? LV(b) : b;
        if(q.kind === "find") tip = `Mirror it below the ground: ${RV(b, -n)} = ${mx(hf("1", powH(b, n, true), "sm"))} = ${PW(b, -n)}.`;
        else if(k === "topow") tip = `${cap(plural(n, "rung"))} above the ground is ${PW(b, n)}${isL ? "" : ` = ${RV(b, n)}`}, so ${RV(b, -n)} = ${mx(hf("1", powH(b, n, true), "sm"))} = ${PW(b, -n)}.`;
        else tip = `${PW(b, n)} is ${plural(n, "rung")} above the ground and ${PW(b, -n)} is ${plural(n, "rung")} below${isL ? "" : `: ${RV(b, n)} and ${RV(b, -n)}`}. One is 1 over the other: ${PW(b, -n)} = ${mx(hf("1", powH(b, n, true), "sm"))}.`;
        return { t:"Mirror rungs", tip, btn:"Mirror", dur:2200 };
      }
      case "pos":
        tip = `Every value on the ladder is more than 0. Below the ground they get smaller and smaller, but never reach 0: a negative index doesn't make a negative number.`;
        return { t:"Still more than 0", tip, btn:"More than 0?", dur:2000 };
      case "move": {
        const h = R.hops, n = Math.abs(h), dir = h > 0 ? "up" : "down";
        const opk = k === "two" ? "÷" : q.op, kk = k === "two" ? q.k : q.k;
        const what = `${opk} ${PW(B, kk)}`;
        let why;
        if(k === "two") why = `Dividing by ${PW(B, q.k)} divides by ${Bh} ${word(q.k) === "one" ? "once" : word(q.k) + " times"}: ${plural(q.k, "rung")} down, to ${PW(B, R.target)}. The law says the same: ${q.m} − ${q.k} = ${supT(R.target)}.`;
        else if(opk === "×" && kk > 0) why = `Multiplying by ${PW(B, kk)} multiplies by ${Bh} ${word(kk) === "one" ? "once" : word(kk) + " times"}: ${plural(n, "rung")} up.`;
        else if(opk === "×") why = `Multiplying by ${PW(B, kk)} is dividing by ${PW(B, -kk)}: ${plural(n, "rung")} down.`;
        else if(kk > 0) why = `Dividing by ${PW(B, kk)} divides by ${Bh} ${word(kk) === "one" ? "once" : word(kk) + " times"}: ${plural(n, "rung")} down.`;
        else why = `Dividing by ${PW(B, kk)} undoes ${plural(-kk, "rung")} down: ${plural(n, "rung")} up.`;
        if(!isL && k !== "two") why += ` ${chainV(B, R.start, R.target)}.`;
        return { t:`${mx(what)}: ${plural(n, "rung")} ${dir}`, tip:why, btn:"Move", dur:900 * n + 700 };
      }
      case "land": {
        const sum = q.op === "×" ? `${supT(q.m)} + ${q.k < 0 ? "(" + supT(q.k) + ")" : q.k}` : `${supT(q.m)} − ${q.k < 0 ? "(" + supT(q.k) + ")" : q.k}`;
        tip = `It lands on ${PW(B, R.target)}${isL ? "" : ` = ${RV(B, R.target)}`}. The index law still works, below the ground too: ${sum} = ${supT(R.target)}.`;
        return { t:"Where it lands", tip, btn:"Land", dur:1700 };
      }
      case "tiles": {
        const lft = q.k - q.m;
        tip = `As factors: ${plural(q.m, B + "")} on top and ${word(q.k)} underneath. Each pair is 1, and ${plural(lft, B + "")} ${lft === 1 ? "is" : "are"} left underneath: ${mx(hf("1", facs(B, lft), "sm"))} = ${mx(hf("1", powH(B, lft, true), "sm"))}.`;
        return { t:"As factor tiles", tip, btn:"Factor tiles", dur:3600 };
      }
      case "two": {
        const lft = q.k - q.m;
        tip = `The ladder lands on ${PW(B, R.target)}. The tiles leave ${mx(hf("1", powH(B, lft, true), "sm"))}. Both are right, so ${PW(B, R.target)} = ${mx(hf("1", powH(B, lft, true), "sm"))} = ${RV(B, R.target)}.`;
        return { t:"Two ways, one answer", tip, btn:"Two ways", dur:2400 };
      }
      case "coef": {
        const n = -q.n;
        tip = `The index ${supT(q.n)} belongs to the ${Bh} only: the ${q.c} isn't on the ladder. ${mx(q.c + powH(B, q.n))} = ${mx(q.c + " × " + powH(B, q.n))} = ${mx(q.c + " × " + hf("1", powH(B, n), "sm"))} = ${mx(hf(String(q.c), powH(B, n), "sm"))}.`;
        return { t:`The ${q.c} in front`, tip, btn:"The " + q.c, dur:2400 };
      }
      case "root": {
        const r = q.r, hi = R.hi;
        tip = q.kind === "find" ? `Each rung up is × ${r}: ${chainV(r, 0, Math.min(hi, 6))}. Below the ground, each rung is ÷ ${r}.` : `Each rung up is × ${r}: ${chainV(r, 0, Math.min(hi, 6))}${hi > 6 ? "…" : ""}.`;
        return { t:`The ladder of ${r}`, tip, btn:"The ladder", dur:2000 };
      }
      case "l2": case "l3": {
        const Bb = R.bases[id === "l2" ? 1 : 2], kk = powK(q.r, Bb), j = q.e / kk;
        const v = q.kind === "find" ? RV(q.r, q.e) : mx(thou(valOfRung(q.r, q.e).p));
        tip = `${Bb} = ${PW(q.r, kk)}, so each rung of the ${Bb}-ladder is ${word(kk)} rungs of the ${q.r}-ladder: they line up by value. ${v} is ${plural(Math.abs(j), "rung")} ${j > 0 ? "up" : "below the ground"} on it: ${v} = ${PW(Bb, j)}.`;
        return { t:`The ladder of ${Bb}`, tip, btn:`The ${Bb}-ladder`, dur:2600 };
      }
      case "why": {
        const Bb = R.bases[1], kk = powK(q.r, Bb), j = q.e / kk;
        tip = `${PW(Bb, j)} = ${mx(brH(powH(q.r, kk, true), j))}: ${plural(j, "rung")} of ${word(kk)} rungs each is ${j} × ${kk} = ${q.e} rungs. ${mx(brH(powH(q.r, kk, true), j))} = ${PW(q.r, q.e)}.`;
        return { t:"Why they line up", tip, btn:"Why", dur:2400 };
      }
    }
    if(id === "mis"){
      const m = R.mis, mf = mx(m.h);
      if(m.kind === "neg" || m.kind === "mul") tip = `${PW(B, q.kind === "two" ? R.target : q.n)} = ${mf}? The index is negative, not the value: ${mf} is less than 0, and every value on the ladder is more than 0.` + (m.kind === "mul" ? ` (And the index isn't multiplied by the base.)` : "");
      else if(m.kind === "negL") tip = `${PW(B, q.n)} = ${mf}? A negative index doesn't make it negative: it puts the factors underneath.`;
      else if(m.kind === "zero") tip = `${PW(B, 0)} = 0? The ground rung is ${mx(Bh + " ÷ " + Bh)}, and that is 1, not 0.`;
      else if(m.kind === "mulidx") tip = `${mf}? The indices count rungs, so they are added (${supT(q.m)} + ${q.k < 0 ? "(" + supT(q.k) + ")" : q.k}), not multiplied.`;
      else if(m.kind === "sign") tip = `${mf}? Check the direction: ${q.op === "÷" && q.k < 0 ? "dividing by a negative power goes up" : "a negative power goes down"} the ladder.`;
      else if(m.kind === "negpow") tip = `${mf}? A value below the ground is still more than 0: it's 1 over a power, not a negative number.`;
      else if(m.kind === "coef") tip = `${mf}? The index ${supT(q.n)} belongs to the ${Bh} only. The ${q.c} stays on top.`;
      else if(m.kind === "keep" && q.kind === "change") tip = q.dir === "up" ? `${mf}? Keeping the index doesn't work: a rung of ${q.B} is ${word(R.k)} rungs of ${q.r}, so the index of ${q.r} is ${R.k} times as big.` : `${mf}? Keeping the index doesn't work: a rung of ${q.B} is ${word(R.k)} rungs of ${q.r}, so the ${q.B}-ladder needs ${R.k} times fewer rungs.`;
      else if(m.kind === "keep") tip = `${mf}? The index counts the rungs of that ladder: ${q.e} rungs of the ${R.bases[1]}-ladder would be far higher.`;
      else if(m.kind === "add") tip = `${mf}? The indices aren't added: each of the ${Math.abs(q.n)} rungs of ${q.B} is ${word(R.k)} rungs of ${q.r}, so ${Math.abs(q.n)} × ${R.k} = ${Math.abs(q.n * R.k)}.`;
      else if(m.kind === "sub") tip = `${mf}? Taking ${R.k} from the index doesn't change the ladder: ${q.e} rungs of ${q.r} is ${q.e} ÷ ${R.k} = ${q.e / R.k} rungs of ${q.B}.`;
      else if(m.kind === "base"){ const big = m.side === "A" ? q.A : q.C; tip = `${PW(big.b, big.n)} must be bigger, because ${big.b} is the bigger base? Look at the heights: the other ladder has more rungs to climb.`; }
      return { t:"A tempting mistake", tip, btn:"The mistake", dur:1900 };
    }
    if(id === "ans"){
      const A = ansH(q, R);
      if(k === "value" || k === "ground"){
        if(isL) tip = `${PW(B, q.n)} = ${mx(A)}, with a positive index. True for every value of ${Bh} except 0.`;
        else if(q.n === 0) tip = `${PW(B, 0)} = 1. Every base to the power 0 is 1 (except 0).`;
        else { const d = valForm(B) === "dec" ? decOf(R.ansR) : null; tip = `${PW(B, q.n)} = ${mx(hf("1", powH(B, -q.n, true), "sm"))} = ${mx(hf("1", thou(R.ansR.q), "sm"))}${d ? ` = ${mx(d)}` : ""}. Write it with a positive index first, then work it out.`; }
      }
      else if(k === "two") tip = `${mx(qH(q))} = ${PW(B, R.target)} = ${mx(A)}.`;
      else if(k === "move") tip = `${mx(qH(q))} = ${PW(B, R.target)}${isL ? (R.target < 0 ? ` = ${mx(A)}, with a positive index` : "") : ` = ${mx(A)}`}.`;
      else if(k === "topow") tip = `${mx(qH(q))} = ${mx(A)}.`;
      else if(k === "coef") tip = `${mx(qH(q))} = ${mx(A)}. True for every value of ${Bh} except 0.`;
      else if(k === "same" || k === "find") tip = `${mx(qH(q))} = ${mx(A)}.`;
      else if(k === "change") tip = `${mx(qH(q))} = ${mx(A)}.`;
      else if(k === "compare") tip = R.bigger === "=" ? `They are equal.` : `${mx(A)} is bigger: ${RV(q.A.b, q.A.n)} ${R.bigger === "A" ? ">" : "<"} ${RV(q.C.b, q.C.n)}.`;
      return { t:"The answer", tip, btn:"Answer", dur:2000 };
    }
    if(id === "law"){
      const L = LAWS[R.law];
      tip = `The law, ${letIt(L.who)}: <span class="mx">${L.rule}</span>. ${letIt(L.say)} It goes in the Law Book.`;
      return { t:"The law", tip, btn:"The law", dur:2600 };
    }
    return { t:"", tip:"", btn:"Next" };
  }

  function stepText2(id){
    const q = S.q, R = S.R;
    let tip = "";
    if(q.tab === 2 && q.kind === "change"){
      const r = q.r, Bb = q.B, kk = R.k;
      if(id === "two"){ tip = `${Bb} = ${PW(r, kk)}: each rung of the ${Bb}-ladder is ${word(kk)} rungs of the ${r}-ladder, so they line up by value.`; return { t:`The ladders of ${r} and ${Bb}`, tip, btn:"The ladders", dur:2000 }; }
      if(id === "climb"){
        if(q.dir === "up"){
          const n = q.n, a = Math.abs(n), w = n > 0 ? "Up" : "Down";
          tip = `${w} the ${Bb}-ladder ${plural(a, "rung")}. The ${r}-ladder goes ${n > 0 ? "up" : "down"} ${word(kk)} rungs for each one: ${a} × ${kk} = ${a * kk} rungs. ${PW(Bb, n)} = ${PW(r, n * kk)}.`;
          return { t:`${cap(word(a))} ${a === 1 ? "rung" : "rungs"} of ${Bb}`, tip, btn:"Climb", dur:Math.min(6000, 1000 * a + 800) };
        }
        tip = `Up the ${r}-ladder ${plural(q.e, "rung")}, to ${PW(r, q.e)} = ${mx(thou(valOfRung(r, q.e).p))}.`;
        return { t:`${cap(word(q.e))} rungs of ${r}`, tip, btn:"Climb", dur:Math.min(6000, 450 * q.e + 800) };
      }
      if(id === "across"){ tip = `Each rung of the ${Bb}-ladder is ${word(kk)} rungs of ${r}: ${q.e} ÷ ${kk} = ${q.e / kk}. So ${PW(r, q.e)} = ${PW(Bb, q.e / kk)}.`; return { t:`Across to the ${Bb}-ladder`, tip, btn:"Across", dur:2000 }; }
    }
    if(q.kind === "compare"){
      const A = q.A, C = q.C, vA = RV(A.b, A.n), vC = RV(C.b, C.n);
      if(id === "ladders"){ tip = `The ladders of ${A.b} and ${C.b}, drawn on one scale of value: the higher up, the bigger. Both have 1 on the ground rung.`; return { t:"Two ladders, one scale", tip, btn:"The ladders", dur:2000 }; }
      if(id === "climb"){ tip = `${PW(A.b, A.n)} = ${vA} and ${PW(C.b, C.n)} = ${vC}.`; return { t:`${PW(A.b, A.n)} and ${PW(C.b, C.n)}`, tip, btn:"Climb", dur:Math.min(6000, 650 * Math.max(Math.abs(A.n), Math.abs(C.n)) + 900) }; }
      if(id === "cmp"){
        if(R.bigger === "=") tip = `They land at the same height: ${PW(A.b, A.n)} = ${PW(C.b, C.n)}.`;
        else { const W = R.bigger === "A" ? A : C, L = R.bigger === "A" ? C : A;
          tip = `${RV(W.b, W.n)} is higher up than ${RV(L.b, L.n)}, so ${PW(W.b, W.n)} is bigger` + (W.b < L.b ? `, even though ${L.b} is the bigger base.` : W.n < 0 ? ": below the ground, the value closer to 1 is the bigger one." : "."); }
        return { t:"Which is higher?", tip, btn:"Compare", dur:1800 };
      }
    }
    return { t:"", tip:"", btn:"Next" };
  }


  /* =====================================================================
     THE BOARD ("drawing" section: everything the picture needs is in here)
     Every step is a list of keyframe scenes. A scene is a map of sprites (a rung,
     an index, a value, the marker, an arrow, the picture...). A frame blends the
     scene before with the scene after, so a step is a pure function of the step
     and its progress, and Back plays it in reverse.
     ===================================================================== */
  function E(tag, at, p){ const e = document.createElementNS(NS, tag); for(const k in at) if(at[k] != null) e.setAttribute(k, at[k]); if(p) p.appendChild(e); return e; }
  const INK = "#0f172a", SOFT = "#94a3b8", GREEN = "#15803d", ONEC = "#16a34a", RED = "#dc2626", DOWN = "#7c3aed", UP = "#0d9488", BLUE = "#2563eb";
  const WOOD = "#c08a4a", WOODD = "#8a5a2b", SOIL = "#f6efe4", GRASS = "#65a30d";
  const VALF = "#f0fdf4", VALS = "#86efac", VALT = "#166534";
  const PAL = { num:{ f:"#fde68a", s:"#d97706", t:"#92400e" }, let:{ f:"#ddd6fe", s:"#7c3aed", t:"#4c1d95" } };
  let G = null, TL = [], tlKey = "";
  const put = (m, o) => { m.set(o.id, o); return o; };

  /* ---------------- text: a list of segments, set as maths ---------------- */
  function pSeg(B, n, one){ const s = [{ t:String(B), it:typeof B === "string" ? 1 : 0 }]; if(n !== 1 || one) s.push({ t:supT(n), sup:1 }); return s; }
  function txtSegs(str){
    if(/\^\(|[√∛∜]/.test(String(str))) return txtSegs4(str);
    const out = [];
    for(const ch of String(str)){
      let sg;
      const d = SUPD.indexOf(ch);
      if(d >= 0) sg = { t:String(d), sup:1 }; else if(ch === "⁻") sg = { t:"−", sup:1 };
      else if(/[a-z]/.test(ch)) sg = { t:ch, it:1 }; else sg = { t:ch, tx:1 };
      const last = out[out.length - 1];
      if(last && !!last.sup === !!sg.sup && !!last.it === !!sg.it && !sg.it) last.t += sg.t; else out.push(sg);
    }
    return out;
  }
  /* text with fractional indices and roots: 8^(2/3), ∛25, ∛(5^(2)), (∛8)^(2) */
  function txtSegs4(str){
    const s = String(str); let i = 0;
    function group(){
      const out = []; let plain = "";
      const flush = () => { if(plain){ txtSegs(plain).forEach(x => out.push(x)); plain = ""; } };
      while(i < s.length){
        const ch = s[i];
        if(ch === ")" ){ flush(); return out; }
        if(ch === "^" && s[i + 1] === "("){
          flush();
          const j = s.indexOf(")", i), inner = s.slice(i + 2, j); i = j + 1;
          const mm = /^([−-]?)(\w+)\/(\w+)$/.exec(inner);
          if(mm) out.push({ sfr:[mm[2], mm[3]], neg:!!mm[1], it:/[a-z]/.test(inner) ? 1 : 0 });
          else out.push({ t:inner.replace("-", "−"), sup:1, it:/^[a-z]+$/.test(inner) ? 1 : 0 });
          continue;
        }
        if("√∛∜".includes(ch)){
          flush();
          const n = ch === "∛" ? 3 : ch === "∜" ? 4 : 2; i++;
          let body;
          if(s[i] === "("){ i++; body = group(); i++; }
          else { const mm = /^[\d ]+/.exec(s.slice(i)); const t = mm ? mm[0] : ""; i += t.length; body = [{ t }]; }
          out.push({ rt:{ n, segs:body } });
          continue;
        }
        plain += ch; i++;
      }
      flush();
      return out;
    }
    return group();
  }
  function segW(segs){
    return segs.reduce((w, s) => {
      if(s.sfr) return w + .06 + (s.neg ? .3 : 0) + Math.max(s.sfr[0].length, s.sfr[1].length) * .26 + .14;
      if(s.rt) return w + (s.rt.n > 2 ? .12 : 0) + .54 + segW(s.rt.segs) + .12;
      if(s.sup) return w + .36 * s.t.length + .13;
      if(s.br) return w + .4;
      if(s.op){ const sp = (s.t.match(/ /g) || []).length; return w + .34 * sp + .6 * (s.t.length - sp); }
      if(s.it) return w + .52 * s.t.length;
      return w + (s.t === "−" ? .62 : .55 * s.t.length);
    }, 0);
  }
  /* a value (or "?") as something a pill can hold: { int }, { frac:[n, d] }, { dec } or { q:1 } */
  function vBox(B, n){
    if(typeof B === "string") return { let:B, n };
    const r = valOfRung(B, n), f = valForm(B);
    if(r.q === 1n) return { int:thou(r.p) };
    const d = f === "dec" ? decOf(r) : null;
    if(d && d.length <= 9) return { dec:d };
    return { frac:[thou(r.p), thou(r.q)] };
  }
  /* the width of a value, in units of the font size */
  function vW(v){
    if(v.q) return 1.6;
    if(v.int) return v.int.length * .58 + 1;
    if(v.dec) return v.dec.length * .56 + 1;
    if(v.frac) return Math.max(v.frac[0].length, v.frac[1].length) * .58 * .78 + 1.1;
    return 1.6;
  }

  /* =====================================================================
     LAYOUT: the ladder (tabs 1 and 3), many ladders (tab 2)
     ===================================================================== */
  function layout13(){
    const R = S.R, W = G.W, H = G.H, fz = G.fz, rows = R.hi - R.lo + 1;
    const pad = clamp(Math.min(W, H) * .028, 8, 22);
    const picW = clamp(W * (W < 640 ? .4 : .41), 140, 520);
    const hdr = clamp(H * .08, 24, 46 * fz);
    const top = pad + hdr, bot = H - pad;
    const rs = Math.min((bot - top) / rows, 84 * fz);
    const y0 = top + (bot - top - rs * rows) / 2 + rs / 2;
    G.rs = rs; G.pad = pad; G.hdr = hdr; G.top = top; G.bot = bot;
    G.yOf = n => y0 + (R.hi - n) * rs;
    let fs = clamp(rs * .44, 11, 30 * fz);
    const letter = !!R.letter;
    const maxT = Math.max(Math.abs(R.hi), Math.abs(R.lo), 1);
    let ts = clamp(rs * .42, 9, 34 * fz);
    const area = W - pad * 2.2 - picW;
    let kk = 1;
    const fit = () => {
      let valW = 0;
      for(let n = R.lo; n <= R.hi; n++) valW = Math.max(valW, letter ? (n === 0 ? fs * 1.6 : maxT * ts * 1.12 + ts * .6) : vW(vBox(R.B, n)) * fs);
      if(letter && S.tv) valW += fs * 3.2;
      const idxW = fs * (String(R.B).length * .62 + 1.25), railW = clamp(rs * 1.2, 30, 96) * kk, gap = fs * .55, arrW = Math.min(rs * .55, 26) * Math.max(kk, .6) + fs * 2.2, mirW = clamp(rs * 1.1, 16, 70) * kk;
      return { valW, idxW, railW, gap, arrW, mirW, total:mirW + idxW + gap + railW + gap * 1.3 + valW + gap + arrW };
    };
    let c = fit();
    for(let i = 0; i < 24 && c.total > area; i++){ if(fs > 9.5){ fs *= .94; ts *= .94; } kk = Math.max(.45, kk * .94); c = fit(); }
    G.fs = fs; G.ts = ts; G.mirW = c.mirW;
    const x0 = pad + Math.max(0, (area - c.total) / 2);
    G.xMir = x0 + c.mirW;                       /* the mirror arcs bulge to the left of here */
    G.xIdx = G.xMir + c.idxW;                   /* index labels end here */
    G.xRL = G.xIdx + c.gap; G.xRR = G.xRL + c.railW;
    G.xVal = G.xRR + c.gap * 1.3;               /* values start here */
    G.xValR = G.xVal + c.valW;
    G.xArr = G.xValR + c.gap;                   /* arrows */
    G.pic = { x:W - pad - picW, y:top, w:picW, hh:bot - top };
    G.hdrY = pad + hdr * .5; G.hdrX = pad + 2;
  }
  function layout2(){
    const q = S.q, R = S.R, W = G.W, H = G.H, fz = G.fz;
    const pad = clamp(Math.min(W, H) * .028, 8, 22);
    const hdr = clamp(H * .08, 24, 46 * fz);
    const top = pad + hdr, bot = H - pad;
    G.pad = pad; G.hdr = hdr; G.top = top; G.bot = bot; G.hdrY = pad + hdr * .5; G.hdrX = pad + 2;
    if(q.kind === "compare"){
      const A = q.A, C = q.C;
      const lA = Math.log(A.b), lC = Math.log(C.b);
      const yMin = Math.min(0, A.n * lA, C.n * lC), yMax = Math.max(0, A.n * lA, C.n * lC);
      const span = Math.max(yMax - yMin, Math.log(4));
      const sc = Math.min((bot - top - 40) / span, 90 * fz / Math.min(lA, lC));
      const yGround = top + 20 + (yMax) * sc + ((bot - top - 40) - span * sc) / 2;
      G.yv = lv => yGround - lv * sc;            /* lv = ln(value) */
      G.rs = Math.min(lA, lC) * sc;
      let fs = clamp(G.rs * .42, 11, 28 * fz), railW = clamp(G.rs * 1.1, 30, 80);
      const Ls = [A, C];
      const need = () => {
        const per = Ls.map(L => {
          let vw = 0; for(let j = Math.min(0, L.n); j <= Math.max(0, L.n); j++) vw = Math.max(vw, vW(vBox(L.b, j)) * fs * .92);
          const lab = fs * (String(L.b).length * .62 + 1.35);
          return { lab, vw, w:lab + railW + fs * .6 + vw + fs * .8 };
        });
        return { per, total:per[0].w + per[1].w + fs * 3.6 };
      };
      let c = need();
      for(let i = 0; i < 24 && c.total > W - pad * 2; i++){ if(fs > 9.5) fs *= .94; railW = Math.max(14, railW * .94); c = need(); }
      G.fs = fs;
      const extra = Math.max(0, W - pad * 2 - c.total);
      let x = pad + extra * .2;
      G.lad = Ls.map((L, i) => {
        const P = c.per[i], xRL = x + P.lab;
        const o = { b:L.b, n:L.n, xIdx:xRL - fs * .5, xRL, xRR:xRL + railW, xVal:xRL + railW + fs * .6, lo:Math.min(0, L.n), hi:Math.max(0, L.n), ln:Math.log(L.b) };
        x += P.w + extra * .4;
        return o;
      });
      return;
    }
    const rows = R.hi - R.lo + 1;
    const rs = Math.min((bot - top) / rows, 76 * fz);
    const y0 = top + (bot - top - rs * rows) / 2 + rs / 2;
    G.rs = rs; G.yOf = n => y0 + (R.hi - n) * rs;
    let fs = clamp(rs * .42, 10, 28 * fz), railW = clamp(rs * 1.05, 26, 78);
    const nL = R.bases.length;
    /* each ladder needs its index labels, its rails and room on the right (braces); the values go on the far right */
    const need = () => {
      let valW = 0; for(let n = R.lo; n <= R.hi; n++) valW = Math.max(valW, vW(vBox(R.r, n)) * fs);
      const labs = R.bases.map(Bb => fs * (String(Bb).length * .62 + 1.35));
      const per = labs.map(l => l + railW + fs * 2.6);
      return { valW, labs, per, total:per.reduce((a, b) => a + b, 0) + valW + fs };
    };
    let c = need();
    for(let i = 0; i < 24 && c.total > W - pad * 2; i++){ if(fs > 9.5) fs *= .94; railW = Math.max(14, railW * .94); c = need(); }
    const area = W - pad * 2 - c.valW - fs;
    const extra = Math.max(0, area - c.total + c.valW + fs), add = Math.min(extra / nL, fs * 3.6);
    let x = pad + Math.max(0, (extra - add * nL) / 2);
    G.fs = fs;
    G.lad = R.bases.map((Bb, i) => {
      const xRL = x + c.labs[i] + add * .45, L = { B:Bb, k:powK(R.r, Bb), xIdx:xRL - fs * .45, xRL, xRR:xRL + railW };
      x += c.per[i] + add;
      return L;
    });
    const valW = c.valW;
    G.xVal = W - pad - valW; G.xValR = W - pad;
    G.xGuide0 = G.lad[0].xRR; G.xGuide1 = G.xVal - fs * .4;
  }

  /* =====================================================================
     SCENES: a state of the board → a map of sprites
     ===================================================================== */
  const chip = (id, segs, x, y, h, o) => Object.assign({ id, k:"chip", segs, x, y, h, z:4 }, o || {});
  /* the ladder (tabs 1 and 3) in a given state:
     vals: { n:"v" | "q" }   mk: the marker's rung   arr: [[from, to]]   mir: [[n, bold]]   hl: rungs to ring
     pic: { lv } | null   nl: { mis } | null   mc: true   tw: tiles stage   ab: "val" | "idx"   hdr: answer html
  */
  function ladderScene(st){
    const R = S.R, q = S.q, m = new Map(), B = R.B, rs = G.rs, fs = G.fs;
    const yT = G.yOf(R.hi) - rs * .62, yB = G.yOf(R.lo) + rs * .62;
    /* the ground: the rung at ground level, and the soil below it */
    const yG = G.yOf(0) + rs * .5;
    put(m, { id:"soil", k:"soil", x0:0, x1:G.pic.x - G.pad * .6, y0:yG, y1:G.H, z:0 });
    put(m, { id:"grass", k:"grass", x0:G.pad * .4, x1:G.pic.x - G.pad * .8, y:yG, z:1, glow:st.gglow ? 1 : 0 });
    put(m, { id:"railL", k:"rail", x:G.xRL, y0:yT, y1:yB, z:2 });
    put(m, { id:"railR", k:"rail", x:G.xRR, y0:yT, y1:yB, z:2 });
    for(let n = R.lo; n <= R.hi; n++){
      const y = G.yOf(n);
      put(m, { id:"r" + n, k:"rung", x0:G.xRL, x1:G.xRR, y, z:2, g:n === 0 ? 1 : 0 });
      put(m, chip("i" + n, pSeg(B, n, true), G.xIdx, y, fs, { anchor:"end", col:n === 0 ? GREEN : INK, z:4, hl:st.hlI && st.hlI.includes(n) ? 1 : 0 }));
      const vs = st.vals[n];
      if(vs === "v") put(m, { id:"v" + n, k:"pill", v:vBox(B, n), x:G.xVal, y, h:fs, z:4, hl:st.hl && st.hl.includes(n) ? 1 : 0, dl:st.vdl || 0, tv:R.letter ? S.tv : 0, ts:G.ts });
      else if(vs === "q") put(m, { id:"vq" + n, k:"pill", v:{ q:1 }, x:G.xVal, y, h:fs, z:4 });
    }
    if(st.mk != null){
      const y = G.yOf(st.mk);
      put(m, { id:"mk", k:"mk", x0:G.xIdx - fs * 2.3, x1:G.xValR + fs * .35, y, hh:rs * .86, z:1 });
    }
    (st.arr || []).forEach(([a, b]) => {
      put(m, { id:(b < a ? "ad" : "au") + Math.min(a, b), k:"arrow", x:G.xArr, y0:G.yOf(a), y1:G.yOf(b), h:fs * .74, lab:(b < a ? "÷ " : "× ") + B, col:b < a ? DOWN : UP, z:5, dr:1, from:{ dr:0, o:0 } });
    });
    const NM = Math.max(1, ...(st.mir || []).map(x => x[0]));
    (st.mir || []).forEach(([n, bold]) => {
      put(m, { id:"mr" + n, k:"marc", x:G.xMir + fs * .15, y0:G.yOf(n), y1:G.yOf(-n), bold:bold ? 1 : 0, w:G.mirW * (.3 + .7 * n / NM), z:3, dr:1, from:{ dr:0, o:0 } });
    });
    if(st.ab){
      const y = G.yOf(st.abN);
      if(st.ab === "row") put(m, { id:"ab", k:"abox", x0:G.xIdx - fs * 2.3, x1:G.xValR + fs * .35, y, hh:rs * .86, z:1, fill:1 });
      else if(st.ab === "idx") put(m, { id:"ab", k:"abox", x0:G.xIdx - fs * 2.25, x1:G.xIdx + fs * .25, y, hh:rs * .8, z:3 });
      else { const vw = R.letter ? (st.abN === 0 ? fs * 1.4 : Math.abs(st.abN) * G.ts * 1.12 + G.ts * .5) + (S.tv ? fs * 3 : 0) : vW(vBox(B, st.abN)) * fs; put(m, { id:"ab", k:"abox", x0:G.xVal - fs * .25, x1:G.xVal + vw + fs * .2, y, hh:rs * .86, z:3 }); }
    }
    /* the header: the question (and, at the end, its answer) */
    const hs = [{ t:"", tx:1 }];
    put(m, { id:"hdr", k:"hdr", x:G.hdrX, y:G.hdrY, h:clamp(G.hdr * .62, 13, 30 * G.fz), html:qText(q), ans:st.hdr || "", z:6 });
    void hs;
    /* the picture beside the ladder */
    const P = G.pic;
    if(st.pic) put(m, R.letter ? { id:"lpic", k:"lpic", x:P.x, y:P.y, w:P.w, hh:P.hh, l:B, lv:st.pic.lv, c:st.pic.c || 0, cm:st.pic.cm || 0, z:2 } : { id:"pic", k:"pic", x:P.x, y:P.y, w:P.w, hh:P.hh, b:B, lv:st.pic.lv, z:2 });
    if(st.nl) put(m, { id:"nl", k:"nl", x:P.x, y:P.y, w:P.w, hh:P.hh, b:B, lo:R.lo < 0 ? R.lo : -3, hi:Math.max(1, R.hi), mis:st.nl.mis || null, z:2 });
    if(st.mc) put(m, { id:"mc", k:"mc", x:P.x, y:P.y, w:P.w, hh:P.hh, wrong:misText(), z:2 });
    if(st.tw != null) twoTiles(m, st.tw, st.twoBox);
    if(st.twoBox) put(m, { id:"twb", k:"twobox", x:P.x, y:P.y, w:P.w, hh:P.hh, z:3 });
    return m;
  }
  const misText = () => S.R.mis ? S.R.mis.h.replace(/<span class="fr[^"]*"><span class="fn">([\s\S]*?)<\/span><span class="fd">([\s\S]*?)<\/span><\/span>/g, "1/($2)").replace(/<span class="sp">([^<]*)<\/span>/g, (x, e) => supS(+e.replace("−", "-"))).replace(/<[^>]+>/g, "").replace(/\(([^()]*)\)/, (x, a) => /^\d+$/.test(a) ? a : x).replace("1/(1/", "1/(") : "";
  /* two ways, one answer: the tiles of bᵐ ÷ bᵏ in the picture's place.
     stage 1 shown, 2 the pairs, 3 each pair is 1, 4 what's left (and 1/bⁿ under it) */
  function twoTiles(m, stage, boxed){
    const q = S.q, P = G.pic, b = q.b, M = q.m, K = q.k;
    const ts = clamp(Math.min(P.w * .82 / (K * 1.18), P.hh * .13), 14, 64);
    const cx = P.x + P.w / 2, yT = P.y + P.hh * .24, yB = yT + ts * 1.65, yBar = (yT + yB) / 2;
    const st = ts * 1.18, xs = n => Array.from({ length:n }, (_, i) => cx + (i - (K - 1) / 2) * st);
    const xT = xs(M), xB = xs(K);
    put(m, { id:"twc", k:"card", x:P.x, y:P.y, w:P.w, hh:P.hh, z:1, title:"As factor tiles" });
    put(m, { id:"twbar", k:"bar", x:cx, y:yBar, w:(stage >= 4 ? Math.max(1, K - M) : K) * st + ts * .2, z:3, th:Math.max(2.4, ts * .06) });
    const left = K - M;
    for(let i = 0; i < M; i++){
      const paired = stage >= 3;
      put(m, { id:"twt" + i, k:"tile", key:String(b), x:xT[i], y:yT, s:ts, z:4, o:paired ? 0 : 1, de:.5 });
      if(stage >= 2) put(m, { id:"twl" + i, k:"link", x:xT[i], y0:yT + ts * .5, y1:yB - ts * .5, o:stage >= 3 ? 0 : 1, z:3, dl:.1 * i, de:Math.min(1, .5 + .1 * i) });
      if(stage >= 3) put(m, { id:"two" + i, k:"one", x:xT[i], y:yBar, r:ts * .34, z:5, o:stage >= 4 ? 0 : 1, dl:.25 });
    }
    if(stage >= 4) put(m, chip("twn", [{ t:"1" }], cx, yT, ts * .7, { col:INK, z:5, dl:.3 }));
    for(let i = 0; i < K; i++){
      const gone = stage >= 3 && i < M;
      const j = i - M, x = stage >= 4 && !gone ? cx + (j - (left - 1) / 2) * st : xB[i];
      put(m, { id:"twd" + i, k:"tile", key:String(b), x, y:yB, s:ts, z:4, o:gone ? 0 : 1, de:.5 });
    }
    if(stage >= 4 && !boxed){
      const y = yB + ts * 1.4;
      put(m, { id:"twr", k:"chip", segs:[{ t:"= 1/", tx:1 }].concat(pSeg(b, left, true)), x:cx, y, h:ts * .62, z:5, col:GREEN, dl:.4 });
    }
  }

  /* many ladders (tab 2) */
  function manyScene(st){
    const R = S.R, q = S.q, m = new Map(), fs = G.fs, rs = G.rs;
    put(m, { id:"hdr", k:"hdr", x:G.hdrX, y:G.hdrY, h:clamp(G.hdr * .62, 13, 30 * G.fz), html:qText(q), ans:st.hdr || "", rep:st.rep || "", z:6 });
    if(q.kind === "compare") return compareScene(m, st);
    const yG = G.yOf(0) + rs * .5;
    if(R.lo < 0) put(m, { id:"soil", k:"soil", x0:0, x1:G.W, y0:yG, y1:G.H, z:0 });
    put(m, { id:"grass", k:"grass", x0:G.pad * .4, x1:G.W - G.pad * .4, y:yG, z:1 });
    /* guides from each rung of the root ladder to its value */
    for(let n = R.lo; n <= R.hi; n++){
      const y = G.yOf(n), vs = st.vals[n];
      put(m, { id:"g" + n, k:"guide", x0:G.xGuide0, x1:G.xGuide1, y, z:1, o:st.guides ? (st.band === n ? 1 : .55) : 0 });
      if(vs === "v") put(m, { id:"v" + n, k:"pill", v:vBox(R.r, n), x:G.xVal, y, h:fs, z:4, hl:st.band === n ? 1 : 0 });
      else if(vs === "q") put(m, { id:"vq" + n, k:"pill", v:{ q:1 }, x:G.xVal, y, h:fs, z:4 });
    }
    if(st.band != null) put(m, { id:"band", k:"band", x0:G.pad * .5, x1:G.W - G.pad * .5, y:G.yOf(st.band), hh:rs * .82, z:0, ok:st.bandOk ? 1 : 0 });
    G.lad.forEach((L, i) => {
      if(i >= st.nLad) return;
      const lo = Math.ceil(R.lo / L.k), hi = Math.floor(R.hi / L.k);
      const yT = G.yOf(hi * L.k) - rs * .55, yB = G.yOf(lo * L.k) + rs * .55;
      const dl = st.ladIn === i ? .1 : 0;
      put(m, { id:`L${i}rl`, k:"rail", x:L.xRL, y0:yT, y1:yB, z:2, dl });
      put(m, { id:`L${i}rr`, k:"rail", x:L.xRR, y0:yT, y1:yB, z:2, dl });
      for(let j = lo; j <= hi; j++){
        const y = G.yOf(j * L.k);
        put(m, { id:`L${i}r${j}`, k:"rung", x0:L.xRL, x1:L.xRR, y, z:2, g:j === 0 ? 1 : 0, dl:dl + (st.ladIn === i ? .05 * Math.abs(j) : 0) });
        put(m, chip(`L${i}i${j}`, pSeg(L.B, j, true), L.xIdx, y, fs * (i ? .96 : 1), { anchor:"end", col:j === 0 ? GREEN : INK, z:4, dl:dl + .2 }));
      }
      const mk = st.mks && st.mks[i];
      if(mk != null) put(m, { id:`mk${i}`, k:"mk", x0:L.xIdx - fs * 2.2, x1:L.xRR + fs * .4, y:G.yOf(mk * L.k), hh:rs * .86, z:1 });
    });
    (st.braces || []).forEach(br => {
      const L = G.lad[br.lad], x = L.xRR + fs * .45, h = fs * .62;
      /* room to the right: up to the next ladder's index labels (or the guides' end) */
      const nx = br.lad + 1 < st.nLad ? G.lad[br.lad + 1] : null;
      const right = nx ? nx.xIdx - fs * (String(nx.B).length * .6 + 1.1) : G.xVal - fs * .5;
      const fits = t => x + 18 + t.length * h * .58 <= right;
      const lab = fits(br.lab) ? br.lab : String(L.k);
      put(m, { id:"bz" + br.lad + "_" + br.j, k:"vbrace", x, y0:G.yOf(br.j * L.k), y1:G.yOf((br.j + br.d) * L.k), lab, h, z:5, col:br.col || DOWN });
    });
    (st.mir || []).forEach(([n, bold]) => {
      const L = G.lad[0];
      put(m, { id:"mr" + n, k:"marc", x:L.xIdx - fs * 2.1, y0:G.yOf(n), y1:G.yOf(-n), bold:bold ? 1 : 0, w:Math.min(rs * (.4 + .12 * n), L.xIdx - fs * 2.1 - 4), z:3, dr:1, from:{ dr:0, o:0 } });
    });
    if(st.ab) put(m, { id:"ab", k:"abox", x0:G.pad * .5, x1:G.W - G.pad * .5, y:G.yOf(st.band), hh:rs * .9, z:0 });
    return m;
  }
  const P2 = L => `${L.b}${supS(L.n)}`;
  function compareScene(m, st){
    const q = S.q, R = S.R, fs = G.fs;
    const yG = G.yv(0) + G.rs * .45;
    put(m, { id:"grass", k:"grass", x0:G.pad * .4, x1:G.W - G.pad * .4, y:yG, z:1 });
    if(q.A.n < 0 || q.C.n < 0) put(m, { id:"soil", k:"soil", x0:0, x1:G.W, y0:yG, y1:G.H, z:0 });
    G.lad.forEach((L, i) => {
      const yT = G.yv(L.hi * L.ln) - G.rs * .5, yB = G.yv(L.lo * L.ln) + G.rs * .5;
      put(m, { id:`L${i}rl`, k:"rail", x:L.xRL, y0:yT, y1:yB, z:2 });
      put(m, { id:`L${i}rr`, k:"rail", x:L.xRR, y0:yT, y1:yB, z:2 });
      for(let j = L.lo; j <= L.hi; j++){
        const y = G.yv(j * L.ln);
        put(m, { id:`L${i}r${j}`, k:"rung", x0:L.xRL, x1:L.xRR, y, z:2, g:j === 0 ? 1 : 0 });
        put(m, chip(`L${i}i${j}`, pSeg(L.b, j, true), L.xIdx, y, fs, { anchor:"end", col:j === 0 ? GREEN : INK, z:4 }));
        const shown = st.vals === "all" || (st.vals === "path" && Math.abs(j) <= Math.abs(st.reach[i]));
        if(shown) put(m, { id:`L${i}v${j}`, k:"pill", v:vBox(L.b, j), x:L.xVal, y, h:fs * .92, z:4, hl:st.cmp && j === L.n ? 1 : 0 });
      }
      if(st.mks) put(m, { id:`mk${i}`, k:"mk", x0:L.xIdx - fs * 2.2, x1:L.xVal + vW(vBox(L.b, st.mks[i])) * fs * .92 + fs * .3, y:G.yv(st.mks[i] * L.ln), hh:G.rs * .8, z:1 });
    });
    if(st.cmp){
      const W_ = R.bigger === "C" ? 1 : 0, Lw = G.lad[W_], Ll = G.lad[1 - W_];
      const yw = G.yv(Lw.n * Lw.ln), yl = G.yv(Ll.n * Ll.ln);
      put(m, { id:"cmpL", k:"cmpline", x0:Math.min(G.lad[0].xIdx, G.lad[1].xIdx) - fs * 2, x1:G.W - G.pad, y:yw, y2:yl, z:3 });
    }
    if(st.ab){ const W_ = R.bigger === "C" ? 1 : 0, L = G.lad[W_]; put(m, { id:"ab", k:"abox", x0:L.xIdx - fs * 2.2, x1:L.xVal + vW(vBox(L.b, L.n)) * fs * .92 + fs * .3, y:G.yv(L.n * L.ln), hh:G.rs * .9, z:3 }); }
    return m;
  }

  /* =====================================================================
     THE TIMELINE: for each step, its keyframes (p from 0 to 1, each a scene)
     ===================================================================== */
  function buildTL(){
    TL = ST.map(() => []);
    const q = S.q;
    if(q.tab === 2) buildTL2(); else if(q.tab === 4) buildTL4(); else buildTL13();
    if(IDX.law != null) TL[IDX.law] = [{ p:1, sc:lawScene() }];
  }
  function buildTL13(){
    const q = S.q, R = S.R, k = q.kind;
    const vals = {}; for(let n = R.lo; n <= R.hi; n++) vals[n] = "q";
    const st = { vals, mk:null, arr:[], mir:[], hl:[], pic:null };
    const snap = () => JSON.parse(JSON.stringify(st));
    const K = (i, p) => { TL[i].push({ p, sc:ladderScene(snap()) }); };
    const reveal = (a, b) => { for(let n = a; n <= b; n++) if(vals[n] !== undefined) vals[n] = "v"; };
    const top = k === "ground" ? R.hi : R.top;
    let i;
    /* the ladder */
    if(IDX.ladder != null){
      i = IDX.ladder;
      if(k === "value" || k === "ground"){ reveal(1, R.hi); st.arr = []; for(let n = 1; n < R.hi; n++) st.arr.push([n, n + 1]); st.pic = { lv:top }; }
      else if(k === "two" || k === "move"){ reveal(0, R.hi); st.mk = R.start; st.pic = { lv:R.start }; }
      else { reveal(0, R.hi); st.pic = { lv:0 }; }
      K(i, 1);
    }
    /* hops from rung a to rung b: the marker moves, values appear, the picture follows */
    const hops = (idx, a, b, from, to, keepArr) => {
      const d = b > a ? 1 : -1, n = Math.abs(b - a);
      if(!keepArr) st.arr = [];
      for(let j = 1; j <= n; j++){
        const r = a + d * j;
        st.mk = r; st.arr.push([r - d, r]); if(vals[r] === "q") vals[r] = "v";
        if(st.pic) st.pic.lv = r;
        K(idx, from + (to - from) * j / n);
      }
    };
    if(IDX.down != null){ i = IDX.down; st.mk = top; st.arr = []; K(i, .14); hops(i, top, 1, .14, 1, true); }
    if(IDX.ground != null){ i = IDX.ground; st.mk = 0; st.arr.push([1, 0]); vals[0] = "v"; st.pic.lv = 0; st.gglow = 1; K(i, .7); K(i, 1); st.gglow = 0; }
    if(IDX.below != null){ i = IDX.below; hops(i, 0, R.target, 0, 1, true); }
    if(IDX.move != null){ i = IDX.move; hops(i, R.start, R.target, 0, 1); }
    if(IDX.find != null){ i = IDX.find; st.mk = 0; st.arr = []; K(i, .1); hops(i, 0, R.target, .1, 1, true); }
    if(IDX.land != null){ i = IDX.land; st.hlI = [R.target]; st.hl = [R.target]; K(i, 1); }
    if(IDX.mirror != null){
      i = IDX.mirror; const n = -R.target;
      reveal(1, n); st.arr = [];
      st.mir = []; for(let j = 1; j <= n; j++) st.mir.push([j, j === n]);
      st.hl = [n, -n]; st.hlI = [n, -n];
      K(i, 1);
    }
    if(IDX.coef != null){ i = IDX.coef; st.arr = []; st.hl = [R.target]; st.pic = { lv:R.target, c:q.c, cm:0 }; K(i, .45); st.pic.cm = 1; K(i, 1); }
    if(IDX.tiles != null){
      i = IDX.tiles; st.arr = []; st.pic = null;
      st.tw = 1; K(i, .25); st.tw = 2; K(i, .5); st.tw = 3; K(i, .72); st.tw = 4; K(i, 1);
    }
    if(IDX.two != null){ i = IDX.two; st.hl = [R.target]; st.hlI = [R.target]; st.twoBox = 1; K(i, 1); }
    if(IDX.pos != null){ i = IDX.pos; st.mir = []; st.hl = []; st.hlI = []; st.pic = null; st.nl = {}; K(i, 1); }
    if(IDX.mis != null){
      i = IDX.mis; st.twoBox = 0;
      const mk = R.mis.kind;
      if((mk === "neg" || mk === "mul" || mk === "negpow") && !R.letter){ st.pic = null; st.tw = null; st.nl = { mis:mk === "negpow" ? -Number(valOfRung(q.b, -q.n).p) : mk === "mul" ? -q.b * -q.n : -Number(valOfRung(q.b, q.kind === "two" ? q.k - q.m : -q.n).p) }; st.mc = 0; }
      else { st.pic = null; st.nl = null; st.tw = null; st.mc = 1; }
      K(i, 1);
    }
    if(IDX.ans != null){
      i = IDX.ans; st.mc = 0; st.nl = null; st.tw = null; st.twoBox = 0; st.arr = []; st.mir = [];
      st.mk = null; st.hl = k === "topow" ? [] : [R.target]; st.hlI = k === "topow" ? [R.target] : [];
      st.pic = { lv:R.target, c:k === "coef" ? q.c : 0, cm:k === "coef" ? 1 : 0 };
      st.ab = "row"; st.abN = R.target;
      st.hdr = ansText(q, R);
      K(i, 1);
    }
  }
  function buildTL2(){
    const q = S.q, R = S.R, k = q.kind;
    if(k === "compare"){
      const st = { vals:"all", reach:[0, 0], mks:null };
      const K = (i, p) => TL[i].push({ p, sc:manyScene(JSON.parse(JSON.stringify(st))) });
      K(IDX.ladders, 1);
      const i = IDX.climb, nA = q.A.n, nC = q.C.n, n = Math.max(Math.abs(nA), Math.abs(nC));
      for(let j = 0; j <= n; j++){ st.mks = [Math.sign(nA) * Math.min(j, Math.abs(nA)), Math.sign(nC) * Math.min(j, Math.abs(nC))]; K(i, j === 0 ? .08 : .08 + .92 * j / n); }
      st.cmp = 1; K(IDX.cmp, 1);
      if(IDX.mis != null) K(IDX.mis, 1);
      st.ab = 1; st.rep = R.bigger === "=" ? `${qText({ tab:1, kind:"value", b:q.A.b, n:q.A.n }).replace(/^/, "")} = ${qText({ tab:1, kind:"value", b:q.C.b, n:q.C.n })}` : R.bigger === "A" ? `${P2(q.A)} > ${P2(q.C)}` : `${P2(q.C)} > ${P2(q.A)}`; K(IDX.ans, 1);
      return;
    }
    const vals = {}; for(let n = R.lo; n <= R.hi; n++) vals[n] = "q";
    const st = { vals, nLad:1, mks:[null, null, null], guides:1, band:null, braces:[], mir:[] };
    const K = (i, p) => TL[i].push({ p, sc:manyScene(JSON.parse(JSON.stringify(st))) });
    const reveal = (a, b) => { for(let n = a; n <= b; n++) if(vals[n] !== undefined) vals[n] = "v"; };
    if(k === "same" || k === "find"){
      reveal(0, R.hi); K(IDX.root, 1);
      const i = IDX.find, e = Math.abs(q.e);
      for(let j = 0; j <= e; j++){ st.mks[0] = j; if(j === e) st.band = e; K(i, j === 0 ? .1 : .1 + .9 * j / e); }
      if(k === "find"){
        const i2 = IDX.mirror; st.mir = [[e, 1]]; reveal(R.lo, -1); st.mks[0] = q.e; st.band = q.e; K(i2, 1); st.mir = [];
      }
      ["l2", "l3"].forEach((id, t) => {
        if(IDX[id] == null) return;
        st.nLad = t + 2; st.ladIn = t + 1; st.mks[t + 1] = q.e / G.lad[t + 1].k; K(IDX[id], 1); st.ladIn = null;
      });
      if(IDX.why != null){
        const L1 = G.lad[1], j = q.e / L1.k;
        st.braces = []; for(let a = 0; a < Math.abs(j); a++) st.braces.push({ lad:1, j:a * Math.sign(j), d:Math.sign(j), lab:`${L1.k} rungs` });
        K(IDX.why, 1); st.braces = [];
      }
      if(IDX.mis != null) K(IDX.mis, 1);
      st.bandOk = 1; st.ab = 1; st.hdr = ansText(q, R); K(IDX.ans, 1);
      return;
    }
    /* change */
    st.nLad = 2; reveal(R.lo, R.hi); K(IDX.two, 1);
    const kk = R.k;
    if(q.dir === "up"){
      const i = IDX.climb, n = q.n, a = Math.abs(n), sg = Math.sign(n);
      st.mks = [0, 0]; K(i, .08);
      for(let j = 1; j <= a; j++){ st.mks = [sg * j * kk, sg * j]; st.braces.push({ lad:1, j:sg * (j - 1), d:sg, lab:`${kk} rungs` }); if(j === a) st.band = R.e; K(i, .08 + .92 * j / a); }
    } else {
      const i = IDX.climb; st.mks = [0, null]; K(i, .08);
      for(let j = 1; j <= q.e; j++){ st.mks = [j, null]; if(j === q.e) st.band = q.e; K(i, .08 + .92 * j / q.e); }
      const i2 = IDX.across;
      for(let j = 1; j <= q.e / kk; j++) st.braces.push({ lad:1, j:j - 1, d:1, lab:`${kk} rungs` });
      st.mks = [q.e, q.e / kk]; K(i2, 1);
    }
    if(IDX.mis != null) K(IDX.mis, 1);
    st.bandOk = 1; st.ab = 1; st.hdr = ansText(q, R); K(IDX.ans, 1);
  }

  /* ---------------- the law: every question so far that showed it, then the law ---------------- */
  const A_ = { t:"a", it:1 }, B_ = { t:"b", it:1 };
  const SUP = t => ({ t, sup:1, it:1 });
  const LAWSEGS = {
    prod:[A_, SUP("m"), { t:" × ", op:1 }, A_, SUP("n"), { t:" = ", op:1 }, A_, SUP("m + n")],
    quot:[A_, SUP("m"), { t:" ÷ ", op:1 }, A_, SUP("n"), { t:" = ", op:1 }, A_, SUP("m − n")],
    zero:[A_, { t:"0", sup:1 }, { t:" = 1", op:1 }],
    pow:[{ t:"(", br:1 }, A_, SUP("m"), { t:")", br:1 }, SUP("n"), { t:" = ", op:1 }, A_, SUP("mn")],
    root:[A_, { sfr:["1", "n"], it:1 }, { t:" = ", op:1 }, { rt:{ n:"n", segs:[A_] } }],
    frac:[A_, { sfr:["m", "n"], it:1 }, { t:" = ", op:1 }, { rt:{ n:"n", segs:[A_, SUP("m")] } }, { t:" = ", op:1 }, { t:"(", br:1 }, { rt:{ n:"n", segs:[A_] } }, { t:")", br:1 }, SUP("m")]
  };
  function exText(){ return `${qText(S.q)} = ${ansText(S.q, S.R)}`; }
  function lawScene(){
    const law = S.R.law, m = new Map(), cx = G.W / 2;
    const s = clamp(Math.min(G.W / 15, G.H / 8.6), 18, 96 * G.fz);
    const cur = exText();
    const exs = [cur].concat((S.ex[law] || []).filter(t => t !== cur)).slice(0, 3);
    const lh = Math.max(11, s * .28), hx = Math.min(s * .52, G.W * .8 / Math.max(6, ...exs.map(t => segW(txtSegs(t)))));
    put(m, { id:"lwT", k:"lbl", t:exs.length > 1 ? "Every question so far:" : "This question:", x:cx, y:G.H * .1, h:lh, col:SOFT, z:5, dl:.1 });
    exs.forEach((t, i) => put(m, chip("lwx" + i, txtSegs(t), cx, G.H * .1 + lh * 1.3 + (i + .55) * hx * 1.55, hx, { col:i ? "#475569" : INK, dl:.15 + i * .1, de:Math.min(1, .55 + i * .1) })));
    const ry = G.H * (exs.length > 2 ? .72 : .66);
    if(law === "neg"){
      const hr = Math.min(s * .95, G.W * .8 / 5.2), w = hr * 5.2;
      put(m, chip("lwa", [A_, SUP("−n"), { t:" = ", op:1 }], cx - hr * 1.15, ry, hr, { anchor:"middle", dl:.45 }));
      put(m, chip("lwn", [{ t:"1" }], cx + hr * 1.1, ry - hr * .68, hr * .84, { dl:.45 }));
      put(m, { id:"lwbar", k:"bar", x:cx + hr * 1.1, y:ry, w:hr * 1.5, z:4, th:Math.max(2, hr * .065), dl:.45 });
      put(m, chip("lwd", [A_, SUP("n")], cx + hr * 1.1, ry + hr * .68, hr * .84, { dl:.45 }));
      put(m, { id:"lwBox", k:"box", x:cx, y:ry, w:w + s * 1.2, hh:hr * 3.2, z:1, dl:.45, from:{ x:cx, y:ry, o:0, sc:.9 } });
      const lwT = "The law, " + LAWS[law].who;
      put(m, { id:"lwL", k:"lbl", sent:1, t:lwT, h:Math.min(lh, G.W * .94 / (lwT.length * .54)), x:cx, y:ry - hr * 1.6 - lh * 1.1, col:GREEN, z:5, dl:.5 });
      return m;
    }
    const segs = LAWSEGS[law], hr = Math.min(s * .95, G.W * .8 / Math.max(1, segW(segs)));
    put(m, chip("lwr", segs, cx, ry, hr, { dl:.45 }));
    put(m, { id:"lwBox", k:"box", x:cx, y:ry, w:segW(segs) * hr + s * 1.2, hh:hr * 1.9, z:1, dl:.45, from:{ x:cx, y:ry, o:0, sc:.9 } });
    const lwT = "The law, " + LAWS[law].who;
    put(m, { id:"lwL", k:"lbl", sent:1, t:lwT, h:Math.min(lh, G.W * .94 / (lwT.length * .54)), x:cx, y:ry - hr * .95 - lh * 1.1, col:GREEN, z:5, dl:.5 });
    return m;
  }

  /* ---------------- one frame: blend the keyframes either side of now ---------------- */
  const NUMK = ["x", "y", "s", "h", "w", "hh", "o", "sc", "hl", "r", "x0", "x1", "y0", "y1", "y2", "lv", "dr", "glow", "cm"];
  const DEF = { o:1, sc:1, hl:0, dr:1, glow:0, cm:0 };
  function blend(A, B, t){
    const out = [];
    const ids = new Set([...A.keys(), ...B.keys()]);
    ids.forEach(id => {
      const a = A.get(id), b = B.get(id);
      if(a && b){
        const lt = ease(seg(t, b.dl || 0, b.de == null ? 1 : b.de));
        const o = Object.assign({}, b);
        NUMK.forEach(k => { const va = a[k] == null ? DEF[k] : a[k], vb = b[k] == null ? DEF[k] : b[k]; if(va != null && vb != null) o[k] = lerp(va, vb, lt); });
        if(b.k === "pic" || b.k === "lpic") o.lv = lerp(a.lv, b.lv, seg(t, b.dl || 0, b.de == null ? 1 : b.de));   /* steady, so each rung takes its turn */
        out.push(o);
      } else if(b){
        const lt = ease(seg(t, b.dl || 0, b.de == null ? 1 : b.de));
        const f = b.from || {}, o = Object.assign({}, b);
        Object.keys(f).forEach(k => { if(k !== "o" && NUMK.includes(k)) o[k] = lerp(f[k], b[k] == null ? DEF[k] : b[k], lt); });
        o.o = lerp(f.o == null ? 0 : f.o, b.o == null ? 1 : b.o, lt);
        out.push(o);
      } else {
        const lt = ease(seg(t, 0, .6));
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
     DRAWING
     ===================================================================== */
  function geom(){
    const wrap = $("boardWrap");
    const W = Math.max(240, wrap.clientWidth), H = Math.max(180, wrap.clientHeight);
    const fz = { s:1, m:1.12, l:1.24 }[$("app").dataset.fsz || "s"];
    const key = [qKey, W, H, fz, ST.map(s => s.id).join(","), S.tv, S.set.vals, JSON.stringify(S.ex[S.R.law] || [])].join("|");
    if(key !== tlKey || !G){ tlKey = key; G = { W, H, fz }; if(S.q.tab === 2) layout2(); else if(S.q.tab === 4) layout4(); else layout13(); buildTL(); }
  }
  /* maths with fractional indices or roots: every piece placed, its width measured on a canvas */
  const MWC = new Map(); let mwCtx = null, mwFam = null, mwWt = null;
  function mWid(t, px, it){
    const key = t + "|" + (it ? 1 : 0);
    if(MWC.has(key)) return MWC.get(key) * px;
    let w = null;
    try {
      if(!mwCtx) mwCtx = document.createElement("canvas").getContext("2d");
      if(mwFam == null){ const cs = getComputedStyle(document.documentElement); mwFam = (cs.getPropertyValue("--mathFont") || "").trim() || "serif"; mwWt = (cs.getPropertyValue("--mathWeight") || "").trim() || "500"; }
      if(mwCtx && mwCtx.measureText){ mwCtx.font = `${it ? "italic " : ""}${mwWt} 100px ${mwFam}`; const v = mwCtx.measureText(String(t).replace(/ /g, "\u00a0")).width; if(v > 0) w = v / 100; }
    } catch(e){}
    if(w == null) w = segW([{ t:String(t), it:it ? 1 : 0 }]);
    MWC.set(key, w);
    return w * px;
  }
  if(document.fonts && document.fonts.ready) document.fonts.ready.then(() => MWC.clear());
  function laySegs(segs, h){
    const out = []; let x = 0, prevIt = false;
    segs.forEach(sg => {
      if(sg.sfr){
        const fh = h * .46, it = !!sg.it;
        x += h * (prevIt ? .1 : .04);
        if(sg.neg){ out.push({ t:"−", x, y:-h * .42, h:fh * 1.15, fill:sg.fill }); x += mWid("−", fh * 1.15) + h * .02; }
        const w = Math.max(mWid(sg.sfr[0], fh, it), mWid(sg.sfr[1], fh, it)) + fh * .3;
        out.push({ fr:1, x, w, n:sg.sfr[0], d:sg.sfr[1], fh, it, fill:sg.fill });
        x += w; prevIt = false; return;
      }
      if(sg.rt){
        const inner = laySegs(sg.rt.segs, h), ih = String(sg.rt.n) !== "2" ? h * .42 : 0, iw = ih ? mWid(String(sg.rt.n), ih, /[a-z]/.test(String(sg.rt.n))) : 0;
        const lead = Math.max(0, iw - h * .2), x0 = x + lead + h * .02, tick = h * .52;
        const up = inner.items.some(o => (o.y || 0) < 0 || o.fr);
        out.push({ rt:1, x:x0, tick, w:inner.w, inner:inner.items, idx:ih ? String(sg.rt.n) : null, ih, up, fill:sg.fill });
        x = x0 + tick + inner.w + h * .12; prevIt = false; return;
      }
      const it = !!sg.it, sup = !!sg.sup, sz = sup ? h * .62 : h;
      if(sup) x += h * (prevIt ? .13 : .06);
      out.push({ t:sg.t, x, y:sup ? -h * .42 : 0, h:sz, it, fill:sg.fill, br:sg.br });
      x += mWid(sg.t, sz, it); prevIt = it;
    });
    return { items:out, w:x };
  }
  function tx(p, t, x, y, h, fill, anchor, it){ const e = E("text", { x:x.toFixed(1), y:y.toFixed(1), "font-size":h.toFixed(1), fill, "text-anchor":anchor || "start", "dominant-baseline":"central", class:"mt", "font-style":it ? "italic" : null }, p); e.textContent = String(t).replace(/ /g, "\u00a0"); return e; }
  function drawLaid(p, items, x0, y, h, fill){
    items.forEach(o => {
      const c = o.fill || fill;
      if(o.fr){
        const cx = x0 + o.x + o.w / 2, yc = y - h * .44;
        tx(p, o.n, cx, yc - o.fh * .58, o.fh, c, "middle", o.it);
        tx(p, o.d, cx, yc + o.fh * .62, o.fh, c, "middle", o.it);
        E("line", { x1:(x0 + o.x + o.fh * .1).toFixed(1), x2:(x0 + o.x + o.w - o.fh * .1).toFixed(1), y1:yc.toFixed(1), y2:yc.toFixed(1), stroke:c, "stroke-width":Math.max(1, h * .05).toFixed(2), "stroke-linecap":"round" }, p);
      } else if(o.rt){
        const a = x0 + o.x, top = y - h * (o.up ? .86 : .6), rx = a + o.tick;
        E("path", { d:`M${(a).toFixed(1)},${(y + h * .04).toFixed(1)} l${(h * .1).toFixed(1)},${(-h * .06).toFixed(1)} l${(h * .15).toFixed(1)},${(h * .46).toFixed(1)} L${(rx - h * .03).toFixed(1)},${top.toFixed(1)} H${(rx + o.w + h * .06).toFixed(1)}`,
          fill:"none", stroke:c, "stroke-width":Math.max(1.2, h * .055).toFixed(2), "stroke-linejoin":"round", "stroke-linecap":"round" }, p);
        drawLaid(p, o.inner, rx, y, h, c);
        if(o.idx) tx(p, o.idx, a + h * .08, top + o.ih * .62, o.ih, c, "middle", /[a-z]/.test(o.idx));
      } else tx(p, o.t, x0 + o.x, y + (o.y || 0), o.h, c, "start", o.it);
    });
  }
  function mtext(p, segs, x, y, h, fill, op, anchor){
    if(segs.some(s => s.sfr || s.rt)){
      const g = E("g", { opacity:op, "data-mt":"1" }, p), Ly = laySegs(segs, h);
      drawLaid(g, Ly.items, anchor === "end" ? x - Ly.w : anchor === "start" ? x : x - Ly.w / 2, y, h, fill);
      return g;
    }
    const t = E("text", { x, y, "font-size":h.toFixed(1), fill, "text-anchor":anchor || "middle", "dominant-baseline":"central", opacity:op, class:"mt" }, p);
    let up = false, prevIt = false;
    segs.forEach(sg => {
      const at = {};
      if(sg.it) at["font-style"] = "italic";
      if(sg.sup){ at["font-size"] = (h * .62).toFixed(1); at.dx = (h * (prevIt ? .13 : .06)).toFixed(1); if(!up){ at.dy = (-h * .42).toFixed(1); up = true; } }
      else if(up){ at.dy = (h * .42).toFixed(1); up = false; }
      if(sg.br) at["font-weight"] = "400";
      if(sg.fill) at.fill = sg.fill;
      const sp = E("tspan", at, t); sp.textContent = sg.t.replace(/ /g, " "); prevIt = !!sg.it;
    });
    return t;
  }
  const ui = (p, t, x, y, h, fill, op, anchor, wt, halo) => { const e = E("text", { x, y, "font-size":h.toFixed(1), fill, "text-anchor":anchor || "middle", "dominant-baseline":"central", class:"ui", opacity:op, "font-weight":wt || null, stroke:halo ? "#fff" : null, "stroke-width":halo ? 4 : null, "paint-order":halo ? "stroke" : null, "stroke-linejoin":halo ? "round" : null }, p); e.textContent = t; return e; };
  function drawTile(g, o){
    const s = o.s * (o.sc == null ? 1 : o.sc), pal = /^[a-z]$/.test(o.key) ? PAL.let : PAL.num, op = clamp(o.o == null ? 1 : o.o, 0, 1);
    if(op < .005 || s < 1) return;
    const gg = E("g", { opacity:op.toFixed(3) }, g);
    E("rect", { x:o.x - s / 2, y:o.y - s / 2, width:s, height:s, rx:s * .22, fill:pal.f, stroke:pal.s, "stroke-width":Math.max(1.2, s * .05).toFixed(2) }, gg);
    const lab = o.key, fz = s * (lab.length > 2 ? .4 : lab.length > 1 ? .48 : .58);
    mtext(gg, [{ t:lab, it:/^[a-z]$/.test(lab) ? 1 : 0 }], o.x, o.y + s * .02, fz, pal.t);
  }
  /* a value in its pill: a whole number, a fraction, a decimal, a "?", or for a letter a stack of tiles */
  function drawPill(g, o){
    const op = clamp(o.o == null ? 1 : o.o, 0, 1); if(op < .005) return;
    const v = o.v, h = o.h, gg = E("g", { opacity:op.toFixed(3) }, g), hl = o.hl || 0;
    if(v.let != null){ drawStack(gg, o); return; }
    const rsp = G.rs || h * 2.4, w = vW(v) * h, ph = v.frac ? Math.min(h * 2.05, rsp * .92) : Math.min(h * 1.45, rsp * .86), x = o.x, y = o.y;
    if(v.q){
      E("rect", { x, y:y - ph / 2, width:w, height:ph, rx:ph * .32, fill:"#fff", stroke:"#cbd5e1", "stroke-width":1.6, "stroke-dasharray":"5 4" }, gg);
      ui(gg, "?", x + w / 2, y + h * .03, h * .86, SOFT, 1, "middle", 800);
      return;
    }
    E("rect", { x, y:y - ph / 2, width:w, height:ph, rx:ph * .32, fill:hl > .5 ? "#dcfce7" : VALF, stroke:hl > .02 ? GREEN : VALS, "stroke-width":(1.6 + hl * 1.4).toFixed(2) }, gg);
    const cx = x + w / 2;
    if(v.int) mtext(gg, [{ t:v.int }], cx, y + h * .02, h, VALT, 1);
    else if(v.dec) mtext(gg, [{ t:v.dec }], cx, y + h * .02, h * .95, VALT, 1);
    else {
      const fh = Math.min(h * .78, ph * .38);
      mtext(gg, [{ t:v.frac[0] }], cx, y - fh * .62, fh, VALT, 1);
      E("line", { x1:cx - w * .34, x2:cx + w * .34, y1:y, y2:y, stroke:VALT, "stroke-width":Math.max(1.5, h * .07).toFixed(2), "stroke-linecap":"round" }, gg);
      mtext(gg, [{ t:v.frac[1] }], cx, y + fh * .66, fh, VALT, 1);
    }
  }
  /* a letter's rung: x × x × x as tiles; 1; or 1 over tiles */
  function drawStack(gg, o){
    const v = o.v, n = v.n, ts = o.ts, x = o.x, y = o.y, st = ts * 1.12;
    const hl = o.hl || 0;
    if(n === 0){
      E("rect", { x, y:y - o.h * .72, width:o.h * 1.5, height:o.h * 1.44, rx:o.h * .4, fill:hl > .5 ? "#dcfce7" : VALF, stroke:hl > .02 ? GREEN : VALS, "stroke-width":1.8 }, gg);
      mtext(gg, [{ t:"1" }], x + o.h * .75, y + o.h * .02, o.h, VALT, 1);
    } else if(n > 0){
      for(let i = 0; i < n; i++) drawTile(gg, { key:v.let, x:x + ts * .5 + i * st, y, s:ts });
      if(hl > .02) E("rect", { x:x - ts * .2, y:y - ts * .72, width:n * st + ts * .25, height:ts * 1.44, rx:ts * .3, fill:"none", stroke:GREEN, "stroke-width":2 }, gg);
    } else {
      const a = -n, w = a * st, cx = x + w / 2 - ts * .06;
      mtext(gg, [{ t:"1" }], cx, y - ts * .62, ts * .8, VALT, 1);
      E("line", { x1:x - ts * .05, x2:x + w - ts * .07, y1:y, y2:y, stroke:INK, "stroke-width":Math.max(1.4, ts * .07), "stroke-linecap":"round" }, gg);
      for(let i = 0; i < a; i++) drawTile(gg, { key:v.let, x:x + ts * .5 + i * st, y:y + ts * .66, s:ts * .78 });
      if(hl > .02) E("rect", { x:x - ts * .25, y:y - ts * 1.12, width:w + ts * .3, height:ts * 2.24, rx:ts * .3, fill:"none", stroke:GREEN, "stroke-width":2 }, gg);
    }
    if(o.tv){
      const r = valOfRung(o.tv, n), t = r.q === 1n ? String(r.p) : `${r.p}/${r.q}`;
      const vx = x + (n === 0 ? o.h * 1.5 : Math.abs(n) * st) + ts * .5;
      ui(gg, "= " + t, vx, y, o.h * .7, "#0f766e", 1, "start", 800);
    }
  }
  /* the area picture: the value bⁿ as squares (one square is 1), or as part of the square */
  function arrOf(b, i){ let r = 1; for(let d = Math.floor(Math.sqrt(b)); d >= 1; d--) if(b % d === 0){ r = d; break; } const c = b / r; return i % 2 ? { rows:r, cols:c } : { rows:c, cols:r }; }
  function dimsUp(b, L){ let w = 1, h = 1; for(let i = 1; i <= L; i++){ const a = arrOf(b, i); w *= a.cols; h *= a.rows; } return { w, h }; }
  function dimsDown(b, L){ let w = 1, h = 1; for(let i = 1; i <= L; i++){ const a = arrOf(b, i); w /= a.cols; h /= a.rows; } return { w, h }; }
  function drawPic(g, o){
    const op = clamp(o.o == null ? 1 : o.o, 0, 1); if(op < .005) return;
    const gg = E("g", { opacity:op.toFixed(3) }, g), b = o.b, lv = o.lv;
    cardBg(gg, o, "What it looks like");
    const hh = o.hh, fsT = clamp(Math.min(o.w, hh) * .055, 11, 20);
    const ix = o.x + o.w * .1, iy = o.y + fsT * 3.4, iw = o.w * .8, ih = hh - fsT * 7.6;
    /* the camera: fit what's being shown (at least the one square) */
    const up = lv > 0, fl = Math.floor(lv), cl = Math.ceil(lv), fr = lv - fl;
    const dA = dimsUp(b, Math.max(0, fl)), dB = dimsUp(b, Math.max(0, cl));
    const cw = up ? Math.exp(lerp(Math.log(dA.w), Math.log(dB.w), ease(fr))) : 1, ch = up ? Math.exp(lerp(Math.log(dA.h), Math.log(dB.h), ease(fr))) : 1;
    const u = Math.min(iw / cw, ih / ch);
    const ox = ix + (iw - cw * u) / 2, oy = iy + (ih - ch * u) / 2;
    const cellLines = (x, y, w, h, op2) => {
      if(u < 3.2 || op2 < .01) return;
      let d = ""; for(let c = 1; c < Math.round(w); c++) d += `M${(x + c * u).toFixed(1)},${y.toFixed(1)}v${(h * u).toFixed(1)}`;
      for(let r = 1; r < Math.round(h); r++) d += `M${x.toFixed(1)},${(y + r * u).toFixed(1)}h${(w * u).toFixed(1)}`;
      E("path", { d, stroke:"#4ade80", "stroke-width":Math.max(.6, Math.min(1.4, u * .05)).toFixed(2), fill:"none", opacity:op2.toFixed(3) }, gg);
    };
    const blk = (x, y, w, h, opF, thick) => {
      E("rect", { x, y, width:w * u, height:h * u, fill:"#bbf7d0", stroke:GREEN, "stroke-width":thick, opacity:opF.toFixed(3), rx:Math.min(4, u * .15) }, gg);
      cellLines(x, y, w, h, opF);
    };
    if(lv >= 0){
      /* bᴸ squares: b blocks of b^(L−1); the first block is kept going down, the rest fade */
      const L = cl, fade = cl === fl ? 1 : fr;
      if(L === 0){ blk(ox, oy, 1, 1, 1, 2.6); }
      else {
        const a = arrOf(b, L), d = dimsUp(b, L - 1);
        for(let r = 0; r < a.rows; r++) for(let c = 0; c < a.cols; c++){
          const j = r * a.cols + c, x = ox + c * d.w * u, y = oy + r * d.h * u;
          blk(x, y, d.w, d.h, j === 0 ? 1 : fade, j === 0 && fade < 1 ? 2.4 : 1.8);
        }
      }
      /* the one square, ringed */
      E("rect", { x:ox, y:oy, width:u, height:u, fill:"none", stroke:VALT, "stroke-width":Math.max(1.6, Math.min(3, u * .06)), rx:Math.min(4, u * .15) }, gg);
    } else {
      /* below the ground: the one square, cut again and again; the part kept stays green */
      const a = -lv, Lf = Math.floor(a), Lc = Math.ceil(a), f = a - Lf;
      E("rect", { x:ox, y:oy, width:u, height:u, fill:"#fff", stroke:VALT, "stroke-width":2.4, rx:Math.min(4, u * .1) }, gg);
      const dF = dimsDown(b, Lf), dC = dimsDown(b, Lc);
      if(Lc === Lf) E("rect", { x:ox, y:oy, width:dF.w * u, height:dF.h * u, fill:"#bbf7d0", stroke:GREEN, "stroke-width":2 }, gg);
      else {
        E("rect", { x:ox, y:oy, width:dF.w * u, height:dF.h * u, fill:"#bbf7d0", "fill-opacity":(1 - ease(f)).toFixed(3), stroke:"none" }, gg);
        E("rect", { x:ox, y:oy, width:dC.w * u, height:dC.h * u, fill:"#bbf7d0", stroke:GREEN, "stroke-width":2 }, gg);
      }
      /* the cuts: each level cuts the part before it into b equal parts */
      for(let i = 1; i <= Lc; i++){
        const P = dimsDown(b, i - 1), ar = arrOf(b, i), o2 = i <= Lf ? .9 : ease(f);
        let d = "";
        for(let c = 1; c < ar.cols; c++) d += `M${(ox + c * P.w / ar.cols * u).toFixed(1)},${oy.toFixed(1)}v${(P.h * u).toFixed(1)}`;
        for(let r = 1; r < ar.rows; r++) d += `M${ox.toFixed(1)},${(oy + r * P.h / ar.rows * u).toFixed(1)}h${(P.w * u).toFixed(1)}`;
        if(d) E("path", { d, stroke:GREEN, "stroke-width":Math.max(1, 2.2 - i * .35).toFixed(2), fill:"none", opacity:o2.toFixed(3) }, gg);
      }
    }
    /* the caption: what the picture is now */
    const Ln = Math.round(lv), r = valOfRung(b, Ln);
    const cap = Ln >= 0 ? (r.p === 1n ? "1 square" : `${thou(r.p)} squares`) : `${valS(r, valForm(b))} of the square`;
    ui(gg, cap, o.x + o.w / 2, o.y + hh - fsT * 2.2, Math.min(fsT * 1.15, o.w * .9 / (cap.length * .56)), VALT, 1, "middle", 800);
    /* the key */
    const ks = fsT * .95;
    E("rect", { x:o.x + o.w * .1, y:o.y + fsT * 1.75 - ks / 2, width:ks, height:ks, fill:"#bbf7d0", stroke:VALT, "stroke-width":1.6, rx:2 }, gg);
    ui(gg, "is 1", o.x + o.w * .1 + ks * 1.45, o.y + fsT * 1.75, fsT * .9, "#475569", 1, "start", 750);
  }
  function cardBg(gg, o, title){
    E("rect", { x:o.x, y:o.y, width:o.w, height:o.hh, rx:Math.min(22, o.w * .06), fill:"#fff", stroke:"#e2e8f0", "stroke-width":1.6 }, gg);
    if(title){ const fsT = clamp(Math.min(o.w, o.hh) * .05, 10, 16); ui(gg, title.toUpperCase(), o.x + o.w - o.w * .07, o.y + fsT * 1.75, fsT * .8, SOFT, 1, "end", 900); }
  }
  /* the letter picture: the rung as tiles, big: x × x × x, 1, or 1 over x × x (and 3 × in front) */
  function drawLPic(g, o){
    const op = clamp(o.o == null ? 1 : o.o, 0, 1); if(op < .005) return;
    const gg = E("g", { opacity:op.toFixed(3) }, g), l = o.l, lv = o.lv;
    cardBg(gg, o, "What it means");
    const cx = o.x + o.w / 2, cy = o.y + o.hh * .46;
    const maxN = Math.max(3, Math.ceil(Math.abs(lv)) + 1);
    const ts = clamp(Math.min(o.w * .7 / (maxN * 1.16), o.hh * .14), 16, 64), st = ts * 1.16;
    const cm = o.c ? clamp(o.cm, 0, 1) : 0, coef = o.c ? 1 : 0;
    const xs = n => Array.from({ length:n }, (_, i) => cx + (i - (n - 1) / 2) * st);
    if(lv >= 0){
      const L = Math.ceil(lv), fade = L === Math.floor(lv) ? 1 : lv - Math.floor(lv);
      const n = Math.max(L, 0), X = xs(Math.max(n, 1));
      for(let i = 0; i < n; i++) drawTile(gg, { key:l, x:X[i], y:cy, s:ts, o:i === n - 1 ? fade : 1 });
      const oneO = L === 0 ? 1 : L === 1 ? 1 - fade : 0;
      if(oneO > .01){ const og = E("g", { opacity:oneO.toFixed(3) }, gg); E("circle", { cx, cy, r:ts * .5, fill:"#fff", stroke:ONEC, "stroke-width":2.4 }, og); mtext(og, [{ t:"1" }], cx, cy + ts * .03, ts * .7, ONEC, 1); }
      const words = n === 0 ? "1" : Array(n).fill(l).join(" × ");
      mtext(gg, txtSegs(words), cx, cy + ts * 1.25, ts * .48, "#475569", 1);
    } else {
      const a = -lv, L = Math.ceil(a), fade = L === Math.floor(a) ? 1 : a - Math.floor(a);
      const X = xs(L), yT = cy - ts * .78, yB = cy + ts * .78;
      if(coef){ const sx = cx - Math.max(1, L) * st / 2 - ts * 1.25; mtext(gg, [{ t:String(o.c) }], lerp(sx, cx, cm), lerp(cy, yT, cm), ts * .74, cm > .5 ? VALT : INK, 1); if(cm < 1) mtext(gg, [{ t:" × ", op:1 }], sx + ts * .62, cy, ts * .6, SOFT, (1 - cm).toFixed(3)); }
      const og = E("g", { opacity:(coef ? 1 - cm : 1).toFixed(3) }, gg);
      mtext(og, [{ t:"1" }], cx, yT, ts * .74, VALT, 1);
      E("line", { x1:cx - Math.max(1, L) * st / 2 - ts * .1, x2:cx + Math.max(1, L) * st / 2 + ts * .1, y1:cy, y2:cy, stroke:INK, "stroke-width":Math.max(2, ts * .06), "stroke-linecap":"round", opacity:Math.min(1, a * 2).toFixed(3) }, gg);
      for(let i = 0; i < L; i++) drawTile(gg, { key:l, x:X[i], y:yB, s:ts * .9, o:i === L - 1 ? fade : 1 });
      if(a < 1){ const o1 = E("g", { opacity:(1 - a).toFixed(3) }, gg); E("circle", { cx, cy:yT, r:ts * .5, fill:"#fff", stroke:ONEC, "stroke-width":2.4 }, o1); }
      const words = "1" + Array(L).fill(" ÷ " + l).join("");
      mtext(gg, txtSegs((coef ? o.c + " × " : "") + words), cx, yB + ts * 1.1, ts * .44, "#475569", 1);
    }
    if(S.tv){
      const Ln = Math.round(lv), r = valOfRung(S.tv, Ln), t = r.q === 1n ? String(r.p) : `${r.p}/${r.q}`;
      ui(gg, `${l} = ${S.tv}: ${o.c ? o.c + " × " : ""}${t}`, cx, o.y + o.hh - 26, clamp(o.w * .05, 11, 18), "#0f766e", 1, "middle", 800);
    }
  }
  /* where the values sit: between 0 and 1 below the ground, never less than 0 */
  function drawNL(g, o){
    const op = clamp(o.o == null ? 1 : o.o, 0, 1); if(op < .005) return;
    const gg = E("g", { opacity:op.toFixed(3) }, g), b = o.b;
    cardBg(gg, o, "Where the values sit");
    const fsT = clamp(Math.min(o.w, o.hh) * .055, 10, 18);
    const x0 = o.x + o.w * .3, x1 = o.x + o.w * .88, y = o.y + o.hh * .46;
    const X = v => x0 + (x1 - x0) * v;      /* 0 → x0, 1 → x1 */
    E("rect", { x:o.x + o.w * .04, y:y - fsT * 3.2, width:x0 - o.x - o.w * .06, height:fsT * 6.4, rx:10, fill:"rgba(220,38,38,.06)", stroke:"rgba(220,38,38,.35)", "stroke-dasharray":"5 4" }, gg);
    const rcx = (o.x + o.w * .04 + x0 - o.w * .02) / 2, rw = x0 - o.w * .06 - o.x, rf = Math.min(fsT * .74, rw / 6.4);
    ui(gg, "less than 0", rcx, y - fsT * 2.1, rf, "#b91c1c", 1, "middle", 800);
    if(o.mis == null) ui(gg, "no rung here", rcx, y + fsT * 2.1, rf * .92, "#b91c1c", .85, "middle", 700);
    E("line", { x1:o.x + o.w * .06, x2:o.x + o.w * .95, y1:y, y2:y, stroke:INK, "stroke-width":2.2 }, gg);
    E("path", { d:`M${o.x + o.w * .95},${y}l-8,-5v10z`, fill:INK }, gg);
    [[0, "0"], [1, "1"]].forEach(([v, t]) => { E("line", { x1:X(v), x2:X(v), y1:y - fsT * .7, y2:y + fsT * .7, stroke:INK, "stroke-width":2.2 }, gg); mtext(gg, [{ t }], X(v), y + fsT * 1.6, fsT * 1.2, INK, 1); });
    /* the values below the ground: b⁻¹, b⁻², … (labels staggered when they crowd) */
    let lastX = 1e9, row = 0;
    for(let n = -1; n >= o.lo; n--){
      const r = valOfRung(b, n), v = Number(r.p) / Number(r.q), x = X(v);
      const lab = valS(r, valForm(b));
      row = lastX - x < fsT * 2.6 ? row + 1 : 0; lastX = x;
      const ly = y - fsT * (1.5 + row * 1.25);
      E("circle", { cx:x, cy:y, r:fsT * .32, fill:GREEN }, gg);
      E("line", { x1:x, x2:x, y1:y - fsT * .4, y2:ly + fsT * .45, stroke:GREEN, "stroke-width":1.2, opacity:.7 }, gg);
      mtext(gg, txtSegs(lab), x, ly, fsT * .82, VALT, 1);
    }
    /* the values above the ground are off to the right */
    const ups = []; for(let n = 1; n <= Math.min(3, o.hi); n++) ups.push(thou(valOfRung(b, n).p));
    ui(gg, ups.join(", ") + (o.hi > 3 ? "…" : "") + " →", o.x + o.w * .94, y + fsT * 3.1, fsT * .8, "#475569", 1, "end", 800);
    ui(gg, "Every value is more than 0", o.x + o.w / 2, o.y + o.hh - fsT * 2, fsT * .95, VALT, 1, "middle", 850);
    if(o.mis != null){
      const x = o.x + o.w * .11;
      E("circle", { cx:x, cy:y, r:fsT * .45, fill:"#fff", stroke:RED, "stroke-width":2.4 }, gg);
      mtext(gg, [{ t:"✗" }], x, y, fsT * .7, RED, 1);
      mtext(gg, txtSegs(String(o.mis).replace("-", "−")), x, y + fsT * 1.6, fsT * .95, RED, 1);
    }
  }
  function drawMC(g, o){
    const op = clamp(o.o == null ? 1 : o.o, 0, 1); if(op < .005) return;
    const gg = E("g", { opacity:op.toFixed(3) }, g);
    cardBg(gg, o, "A tempting mistake");
    const cx = o.x + o.w / 2, cy = o.y + o.hh * .46, h = clamp(Math.min(o.w * .8 / Math.max(3, segW(txtSegs(o.wrong))), o.hh * .14), 9, 56);
    mtext(gg, txtSegs(o.wrong), cx, cy, h, RED, 1);
    const w = segW(txtSegs(o.wrong)) * h;
    E("line", { x1:cx - w * .6, x2:cx + w * .6, y1:cy + h * .55, y2:cy - h * .55, stroke:RED, "stroke-width":Math.max(2.4, h * .07), "stroke-linecap":"round", opacity:.8 }, gg);
    ui(gg, "Why is this wrong?", cx, cy + Math.max(h * 1.5, 20), Math.min(clamp(h * .4, 11, 18), o.w * .9 / 10.5), "#b91c1c", 1, "middle", 800);
  }
  function drawSprite(g, o){
    const op = clamp(o.o == null ? 1 : o.o, 0, 1);
    if(op < .005) return;
    const opS = op.toFixed(3), fs = G.fs;
    switch(o.k){
      case "soil": E("rect", { x:o.x0, y:o.y0, width:o.x1 - o.x0, height:o.y1 - o.y0, fill:SOIL, opacity:opS }, g); break;
      case "grass": {
        const gg = E("g", { opacity:opS }, g);
        if(o.glow > .01) E("rect", { x:o.x0, y:o.y - 10, width:o.x1 - o.x0, height:20, rx:10, fill:"rgba(101,163,13,.18)", opacity:o.glow.toFixed(3) }, gg);
        E("line", { x1:o.x0, x2:o.x1, y1:o.y, y2:o.y, stroke:GRASS, "stroke-width":3.2, "stroke-linecap":"round" }, gg);
        let d = ""; for(let x = o.x0 + 8; x < o.x1 - 6; x += 15) d += `M${x},${o.y}l-3,-6M${x + 3},${o.y}l1,-7M${x + 6},${o.y}l4,-5`;
        E("path", { d, stroke:GRASS, "stroke-width":1.6, "stroke-linecap":"round", fill:"none", opacity:.8 }, gg);
        if(o.y + 15 <= G.H && G.W >= 480) ui(gg, "ground", o.x0 + 2, o.y + 11, 10.5, "#4d7c0f", .9, "start", 800, 1);
        break;
      }
      case "rail": E("rect", { x:o.x - 4, y:o.y0, width:8, height:Math.max(0, o.y1 - o.y0), rx:4, fill:WOOD, stroke:WOODD, "stroke-width":1.2, opacity:opS }, g); break;
      case "srung": E("line", { x1:o.x0, x2:o.x1, y1:o.y, y2:o.y, stroke:"#a8763f", "stroke-width":2.6, "stroke-linecap":"round", "stroke-dasharray":"1 0", opacity:(op * .9).toFixed(3) }, g); break;
      case "rung": E("line", { x1:o.x0, x2:o.x1, y1:o.y, y2:o.y, stroke:o.g ? "#4d7c0f" : WOODD, "stroke-width":o.g ? 6 : 4.6, "stroke-linecap":"round", opacity:opS }, g); break;
      case "chip": {
        if(o.hl > .02){ const w = segW(o.segs) * o.h, x = o.anchor === "end" ? o.x - w : o.anchor === "start" ? o.x : o.x - w / 2;
          E("rect", { x:x - o.h * .3, y:o.y - o.h * .8, width:w + o.h * .6, height:o.h * 1.6, rx:o.h * .4, fill:"#dcfce7", stroke:GREEN, "stroke-width":1.8, opacity:(o.hl * op).toFixed(3) }, g); }
        mtext(g, o.segs, o.x, o.y, o.h, o.col || INK, opS, o.anchor);
        break;
      }
      case "hdr": {
        const segs = o.rep ? txtSegs(o.rep).map(x => Object.assign(x, { fill:GREEN })) : txtSegs(o.html).concat(o.ans ? [{ t:" = ", op:1, fill:GREEN }].concat(txtSegs(o.ans).map(x => Object.assign(x, { fill:GREEN }))) : []);
        mtext(g, segs, o.x, o.y, o.h, INK, opS, "start");
        break;
      }
      case "pill": drawPill(g, o); break;
      case "mk": E("rect", { x:o.x0, y:o.y - o.hh / 2, width:o.x1 - o.x0, height:o.hh, rx:o.hh * .3, fill:"rgba(239,246,255,.9)", stroke:BLUE, "stroke-width":2.2, opacity:opS }, g); break;
      case "abox": E("rect", { x:o.x0, y:o.y - o.hh / 2, width:o.x1 - o.x0, height:o.hh, rx:o.hh * .3, fill:o.fill ? "rgba(240,253,244,.94)" : "rgba(34,197,94,.12)", stroke:GREEN, "stroke-width":2.6, opacity:opS }, g); break;
      case "band": E("rect", { x:o.x0, y:o.y - o.hh / 2, width:o.x1 - o.x0, height:o.hh, rx:o.hh * .3, fill:o.ok ? "rgba(34,197,94,.10)" : "rgba(37,99,235,.06)", stroke:o.ok ? "rgba(21,128,61,.45)" : "rgba(37,99,235,.35)", "stroke-width":1.6, "stroke-dasharray":"7 5", opacity:opS }, g); break;
      case "guide": E("line", { x1:o.x0, x2:o.x1, y1:o.y, y2:o.y, stroke:"#cbd5e1", "stroke-width":1.4, "stroke-dasharray":"4 5", opacity:opS }, g); break;
      case "arrow": {
        const x = o.x, ya = o.y0, yb = o.y1, bulge = Math.min(G.rs * .55, 26), dr = clamp(o.dr, 0, 1);
        const d = `M${x},${ya}C${x + bulge},${ya} ${x + bulge},${yb} ${x + 2},${yb}`;
        const path = E("path", { d, fill:"none", stroke:o.col, "stroke-width":2.2, "stroke-linecap":"round", opacity:opS }, g);
        const L = 2.2 * Math.abs(yb - ya) + bulge;
        path.setAttribute("stroke-dasharray", `${(L * dr).toFixed(1)} ${L.toFixed(1)}`);
        if(dr > .9){ const s = yb > ya ? -1 : 1; E("path", { d:`M${x + 1},${yb}l7,${s * -2.5}l-2,${s * 5.5}z`, fill:o.col, opacity:opS }, g); }
        ui(g, o.lab, x + bulge + 4, (ya + yb) / 2, o.h, o.col, opS, "start", 850, 1);
        break;
      }
      case "marc": {
        const x = o.x, ya = o.y0, yb = o.y1, w = Math.max(6, o.w), dr = clamp(o.dr, 0, 1);
        const path = E("path", { d:`M${x},${ya}C${x - w},${ya} ${x - w},${yb} ${x},${yb}`, fill:"none", stroke:GREEN, "stroke-width":o.bold ? 2.6 : 1.4, "stroke-dasharray":o.bold ? null : "4 4", opacity:(o.bold ? 1 : .5) * op }, g);
        if(o.bold){ const L = Math.abs(yb - ya) * 1.2 + w; path.setAttribute("stroke-dasharray", `${(L * dr).toFixed(1)} ${L.toFixed(1)}`); }
        break;
      }
      case "vbrace": {
        const x = o.x, ya = Math.min(o.y0, o.y1) + 3, yb = Math.max(o.y0, o.y1) - 3, d = 7, ym = (ya + yb) / 2;
        E("path", { d:`M${x},${ya}q${d},0 ${d},${d}V${ym - d}q0,${d} ${d},${d}q-${d},0 -${d},${d}V${yb - d}q0,${d} -${d},${d}`, fill:"none", stroke:o.col, "stroke-width":2, opacity:opS }, g);
        ui(g, o.lab, x + d * 2 + 4, ym, o.h, o.col, opS, "start", 800, 1);
        break;
      }
      case "cmpline": {
        E("line", { x1:o.x0, x2:o.x1, y1:o.y, y2:o.y, stroke:GREEN, "stroke-width":2.2, "stroke-dasharray":"8 5", opacity:opS }, g);
        if(Math.abs(o.y2 - o.y) > 6){ const x = o.x1 - 18; E("line", { x1:x, x2:x, y1:o.y2, y2:o.y + (o.y2 > o.y ? 6 : -6), stroke:GREEN, "stroke-width":2.2, opacity:opS }, g);
          E("path", { d:`M${x},${o.y + (o.y2 > o.y ? 2 : -2)}l-5,${o.y2 > o.y ? 8 : -8}h10z`, fill:GREEN, opacity:opS }, g);
          ui(g, "higher", x - 8, (o.y + o.y2) / 2, fs * .62, GREEN, opS, "end", 850); }
        break;
      }
      case "pic": drawPic(g, o); break;
      case "lpic": drawLPic(g, o); break;
      case "nl": drawNL(g, o); break;
      case "mc": drawMC(g, o); break;
      case "card": { const gg = E("g", { opacity:opS }, g); cardBg(gg, o, o.title); break; }
      case "twobox": {
        const q = S.q, R = S.R, h = clamp(o.w * .065, 14, 28), gg = E("g", { opacity:opS }, g), cx = o.x + o.w / 2, y = o.y + o.hh - h * 1.9;
        const segs = pSeg(q.b, R.target, true).concat([{ t:" = 1/", op:1 }], pSeg(q.b, q.k - q.m, true), [{ t:" = ", op:1 }], txtSegs(valS(R.ansR, valForm(q.b))));
        const w = segW(segs) * h;
        E("rect", { x:cx - w / 2 - h * .5, y:y - h * .9, width:w + h, height:h * 1.8, rx:h * .5, fill:"rgba(34,197,94,.12)", stroke:GREEN, "stroke-width":2.2 }, gg);
        mtext(gg, segs, cx, y, h, GREEN, 1);
        break;
      }
      case "tile": drawTile(g, o); break;
      case "link": E("line", { x1:o.x, x2:o.x, y1:o.y0, y2:o.y1, stroke:ONEC, "stroke-width":3, "stroke-linecap":"round", opacity:opS }, g); break;
      case "one": { const gg = E("g", { opacity:opS }, g); E("circle", { cx:o.x, cy:o.y, r:o.r, fill:"#fff", stroke:ONEC, "stroke-width":2.2 }, gg); mtext(gg, [{ t:"1" }], o.x, o.y + o.r * .05, o.r * 1.25, ONEC, 1); break; }
      case "bar": if(o.w > 1) E("line", { x1:o.x - o.w / 2, x2:o.x + o.w / 2, y1:o.y, y2:o.y, stroke:o.col || INK, "stroke-width":(o.th || 2.4).toFixed(2), "stroke-linecap":"round", opacity:opS }, g); break;
      case "box": { const w = o.w * (o.sc || 1), hh = o.hh * (o.sc || 1); E("rect", { x:o.x - w / 2, y:o.y - hh / 2, width:w, height:hh, rx:Math.min(26, hh * .22), fill:"rgba(34,197,94,.1)", stroke:GREEN, "stroke-width":2.4, opacity:opS }, g); break; }
      case "lbl": {
        if(o.sent){
          const t = E("text", { x:o.x, y:o.y, "font-size":o.h.toFixed(1), fill:o.col || SOFT, "text-anchor":"middle", "dominant-baseline":"central", class:"ui", opacity:opS }, g);
          o.t.split(/(\b[a-z]\b)/).forEach(w => { if(!w) return; const sp = E("tspan", /^[a-z]$/.test(w) ? { class:"mt", "font-style":"italic", "font-size":(o.h * 1.15).toFixed(1) } : {}, t); sp.textContent = w; });
          break;
        }
        ui(g, o.t, o.x, o.y, o.h, o.col || SOFT, opS); break;
      }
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
    sp.forEach(o => drawSprite(root, o));
  }
  /* =====================================================================
     TAB 4 · BETWEEN THE RUNGS (Path, MA5-IND-P-02 fractional indices)
     Every rung of b is cut into n equal small steps, and the index counts small steps:
     b^(j/n) is j small steps up. When b = rⁿ, the r-ladder's rungs land on the small steps.
       root  b^(1/n), a whole number r with rⁿ = b         { b, m:1, n, r }
       mn    b^(m/n), m > 1                               { b, m, n, r }
       neg   b^(−m/n)                                     { b, m:−m, n, r }
       form  b^(m/n) as a root (dir "root"), or ⁿ√(bᵐ) as a power of b (dir "pow"); b not an n-th power
     ===================================================================== */
  function iroot(b, n){ const r = Math.round(Math.pow(b, 1 / n)); for(const c of [r - 1, r, r + 1]) if(c >= 1 && Math.pow(c, n) === b) return c; return null; }
  const ROOTSYM = n => n === 2 ? "√" : n === 3 ? "∛" : n === 4 ? "∜" : null;
  const mS = m => (m < 0 ? "−" : "") + Math.abs(m);
  /* text forms (the header, the Law Book, Your own): 8^(2/3), ∛25, ∛(5^(2)) */
  const P4T = (b, m, n) => `${b}^(${mS(m)}/${n})`;
  const RTT = (n, x) => (ROOTSYM(n) || "√") + (/^\d+$/.test(String(x)) ? x : `(${x})`);
  function approx(x){ const v = +x.toPrecision(4); return String(v); }
  /* HTML forms */
  const supFH = (m, n) => `<span class="sp spf">${m < 0 ? "−" : ""}${hf(String(Math.abs(m)), String(n), "ef")}</span>`;
  const pow4H = (b, m, n) => `${typeof b === "string" ? LV(b) : thou(b)}${m % n === 0 ? supH(m / n) : supFH(m, n)}`;
  const RADH = (x, idx) => `<span class="rad">${idx && idx !== 2 ? `<span class="rix">${idx}</span>` : ""}<svg class="rsv" viewBox="0 0 10 24" preserveAspectRatio="none" aria-hidden="true"><path d="M.6 14.5 2.6 13 5.4 22.5 9.6 .9"/></svg><span class="rx">${x}</span></span>`;
  const supFL = (m, n) => `<span class="sp spf">${hf(LV(m), LV(n), "ef")}</span>`;
  const PF = (b, m, n) => mx(pow4H(b, m, n));
  const RH = (n, x) => mx(RADH(x, n));
  /* a text form as HTML (the Law Book's examples): ^(a/b), ^(n), √ ∛ ∜ */
  function t4H(str){
    let i = 0; const s = String(str);
    function group(){
      let out = "";
      while(i < s.length){
        const ch = s[i];
        if(ch === ")") return out;
        if(ch === "^" && s[i + 1] === "("){
          const j = s.indexOf(")", i); const inner = s.slice(i + 2, j); i = j + 1;
          const mm = /^([−-]?)(\w+)\/(\w+)$/.exec(inner);
          out += mm ? `<span class="sp spf">${mm[1] ? "−" : ""}${hf(mm[2], mm[3], "ef")}</span>` : supH(inner.replace("-", "−"));
          continue;
        }
        if("√∛∜".includes(ch)){
          const idx = ch === "∛" ? 3 : ch === "∜" ? 4 : 2; i++;
          let body;
          if(s[i] === "("){ i++; body = group(); i++; }
          else { const mm = /^\d+/.exec(s.slice(i)); body = mm ? mm[0] : ""; i += body.length; }
          out += RADH(body, idx);
          continue;
        }
        out += escH(ch).replace(/[a-z]/g, c => LV(c)); i++;
      }
      return out;
    }
    return group();
  }

  const ROOTS4 = [[4, 2], [9, 2], [16, 2], [25, 2], [36, 2], [49, 2], [64, 2], [81, 2], [100, 2], [8, 3], [27, 3], [64, 3], [125, 3], [1000, 3], [16, 4], [81, 4], [32, 5]];
  const MN4 = [[4, 3, 2], [9, 3, 2], [16, 3, 2], [25, 3, 2], [36, 3, 2], [100, 3, 2], [4, 5, 2], [8, 2, 3], [27, 2, 3], [64, 2, 3], [125, 2, 3], [1000, 2, 3], [8, 4, 3], [27, 4, 3], [16, 3, 4], [81, 3, 4], [32, 2, 5], [32, 3, 5]];
  const NEG4 = [[4, 1, 2], [9, 1, 2], [16, 1, 2], [25, 1, 2], [100, 1, 2], [8, 1, 3], [27, 1, 3], [1000, 1, 3], [16, 3, 4], [81, 3, 4], [8, 2, 3], [27, 2, 3], [4, 3, 2], [9, 3, 2], [32, 2, 5], [16, 1, 4], [1000, 2, 3]];
  const FORM4 = [[2, 1, 2], [3, 1, 2], [5, 1, 2], [6, 1, 2], [7, 1, 2], [10, 1, 2], [11, 1, 2], [2, 1, 3], [3, 1, 3], [5, 2, 3], [2, 2, 3], [3, 2, 3], [7, 2, 3], [10, 2, 3], [2, 3, 4], [3, 3, 4], [5, 3, 2], [2, 3, 2], [3, 3, 2], [7, 3, 2]];
  function makeQ4(kind){
    if(kind === "mix") kind = pick(["root", "mn", "mn", "neg", "form", "form"]);
    if(kind === "root"){ const [b, n] = pick(ROOTS4); return { tab:4, kind, b, m:1, n, r:iroot(b, n) }; }
    if(kind === "mn"){ const [b, m, n] = pick(MN4); return { tab:4, kind, b, m, n, r:iroot(b, n) }; }
    if(kind === "neg"){ const [b, m, n] = pick(NEG4); return { tab:4, kind, b, m:-m, n, r:iroot(b, n) }; }
    const [b, m, n] = pick(FORM4);
    return { tab:4, kind:"form", b, m, n, r:null, dir:Math.random() < .5 ? "root" : "pow" };
  }
  const nPow = (b, m) => Math.pow(b, Math.abs(m));
  function qText4(q){ return q.kind === "form" && q.dir === "pow" ? RTT(q.n, thou(nPow(q.b, q.m))).replace(/ /g, "") : P4T(q.b, q.m, q.n); }
  function qH4(q){ return q.kind === "form" && q.dir === "pow" ? RADH(thou(nPow(q.b, q.m)), q.n) : pow4H(q.b, q.m, q.n); }
  function okQ4(q){
    const am = Math.abs(q.m), n = q.n;
    if(!(q.b >= 2 && q.b <= 1000) || !Number.isInteger(q.b)) return { ok:false, why:"base4" };
    if(!(n >= 2 && n <= 6) || !Number.isInteger(n) || !Number.isInteger(q.m) || !q.m) return { ok:false, why:"idx4" };
    if(q.m % n === 0) return { ok:false, why:"whole4" };
    if(gcd(am, n) !== 1) return { ok:false, why:"lowest4" };
    const pow = q.kind === "form" && q.dir === "pow";
    const other = !pow && (q.kind === "mn" || q.kind === "form") && am > 1 && am * n <= 12;
    const hi = Math.max(q.kind === "root" || (q.kind === "form" && !pow && am === 1) ? n * (n <= 3 ? 2 : 1) : n, am, other || pow ? am * n : 0), lo = Math.min(0, q.m);
    if(hi - lo + 1 > 13 || am > 12) return { ok:false, why:"far4" };
    if(pow && am * n > 12) return { ok:false, why:"far4" };
    if(q.r && Math.pow(q.r, Math.max(hi, -lo)) > 1e7) return { ok:false, why:"big4" };
    if(!q.r && Math.pow(q.b, Math.max(hi, -lo) / n) > 1e7) return { ok:false, why:"big4" };
    return { ok:true };
  }
  function derive4(q){
    const n = q.n, am = Math.abs(q.m);
    const R = { story:q.kind, law:q.kind === "root" ? "root" : "frac", B:q.b, b:q.b, n, m:q.m, am, r:q.r || null, letter:false };
    R.pow = q.kind === "form" && q.dir === "pow";
    R.other = !R.pow && (q.kind === "mn" || q.kind === "form") && am > 1 && am * n <= 12;
    R.target = q.m;
    R.hi = Math.max(q.kind === "root" || (q.kind === "form" && !R.pow && am === 1) ? n * (n <= 3 ? 2 : 1) : n, am, R.other || R.pow ? am * n : 0);
    R.lo = Math.min(0, q.m);
    R.N = nPow(q.b, q.m);
    R.ansR = R.r ? valOfRung(R.r, q.m) : null;
    R.dec = approx(Math.pow(q.b, q.m / n));
    R.mis = misOf4(q, R);
    return R;
  }
  function misOf4(q, R){
    const b = q.b, n = q.n, am = R.am;
    if(q.kind === "root" || q.kind === "mn" || (q.kind === "form" && am === 1 && !R.pow)){
      const g = gcd(b * am, n), t = b * am / g, d = n / g;
      if(d === 1 && (R.r ? t === Math.pow(R.r, q.m) : false)) return null;
      return { kind:"mul4", h:d === 1 ? String(t) : hf(String(t), String(d)) };
    }
    if(q.kind === "neg") return { kind:"neg4", h:"−" + thou(Math.pow(R.r, am)) };
    if(R.pow) return { kind:"swap", h:pow4H(b, n, am) };
    return { kind:"swap", h:RADH(thou(Math.pow(b, n)), am) };
  }
  function ansH4(q, R){
    if(R.pow) return pow4H(q.b, q.m, q.n);
    if(q.kind === "form") return RADH(thou(R.N), q.n);
    return valH(R.ansR, valForm(R.r));
  }
  function ansT4(q, R){
    if(R.pow) return P4T(q.b, q.m, q.n);
    if(q.kind === "form") return RTT(q.n, R.N);
    return valS(R.ansR, valForm(R.r));
  }
  /* Your own, on this tab: 8^(2/3) · 16^(−3/4) · 5^(2/3) · √7 · ∛25 · ∜27 */
  function parseOwn4(s){
    let m;
    if((m = s.match(/^(\d+)\^\((-?\d+)\/(\d+)\)$/))){
      let b = +m[1], a = +m[2], n = +m[3];
      if(!n) return { err:"The bottom of the index can't be 0." };
      if(!a) return { err:"An index of 0 is the ground rung: try a fraction like 2/3." };
      const g = gcd(Math.abs(a), n); a /= g; n /= g;
      if(n === 1) return { err:`That index is a whole number (${a}): try the Down the ladder tab, or a fraction like 2/3.` };
      const r = iroot(b, n);
      if(r && r > 1) return { q:{ tab:4, kind:a < 0 ? "neg" : a === 1 ? "root" : "mn", b, m:a, n, r } };
      if(a < 0) return { err:`${b} isn't a perfect ${n === 2 ? "square" : n === 3 ? "cube" : `power of ${n}`}, so this one has no exact value to find: try 16^(−3/4) or 8^(−2/3).` };
      return { q:{ tab:4, kind:"form", b, m:a, n, r:null, dir:"root" } };
    }
    if((m = s.match(/^(√|∛|∜|sqrt|cbrt)\(?(\d+)\)?$/))){
      const n = m[1] === "∛" || m[1] === "cbrt" ? 3 : m[1] === "∜" ? 4 : 2, N = +m[2];
      if(N < 2) return { err:"Use a number of 2 or more under the root." };
      const rt = rootOf(N), b = rt ? rt.r : N, e = rt ? rt.e : 1;
      const g = gcd(e, n);
      if(e % n === 0) return { err:`${RTT(n, N)} = ${Math.pow(b, e / n)}, a whole number: try one that isn't, like ∛25 or √7.` };
      return { q:{ tab:4, kind:"form", b:Math.pow(b, g), m:e / g, n:n / g, r:null, dir:"pow" } };
    }
    return null;
  }
  const why4 = { base4:"Use a base from 2 to 1000.", idx4:"Use a fraction for the index, like 2/3, with a bottom from 2 to 6.", whole4:"That index is a whole number: try a fraction like 2/3.",
    lowest4:"Write the fraction in its lowest terms first.", far4:"That goes too far up or down the ladder to draw well: keep the top of the fraction small.", big4:"Those numbers get too big to draw: try a smaller base." };

  /* ---------------- the steps ---------------- */
  function steps4(){
    const q = S.q, R = S.R, k = q.kind;
    if(k === "root") return ["ladder", "split", "keep", "find"];
    if(k === "mn") return ["ladder", "split", "find", "climb"].concat(R.other ? ["other"] : []);
    if(k === "neg") return ["ladder", "split", "find", "climb", "mirror"];
    if(R.pow) return ["ladder", "up", "share", "dec"];
    return ["ladder", "split", "find", "climb"].concat(R.other ? ["other"] : [], ["dec"]);
  }
  const FRW = n => n === 2 ? "halves" : n === 3 ? "thirds" : n === 4 ? "quarters" : n === 5 ? "fifths" : "sixths";
  const timesW = n => n === 2 ? "twice" : n === 3 ? "three times" : `${word(n)} times`;
  function stepText4(id){
    const q = S.q, R = S.R, k = q.kind, b = q.b, n = q.n, m = q.m, am = R.am, r = R.r;
    const step1 = r ? String(r) : RTH(n, b);
    let tip = "";
    switch(id){
      case "ladder":
        if(R.pow){ tip = `The ladder of ${b}: each rung up is × ${b}. ${chainV(b, 0, Math.min(R.hi / n, 4))}.`; return { t:`The ladder of ${b}`, tip, btn:"The ladder", dur:2000 }; }
        tip = `${PF(b, m, n)}: the index is a fraction, ${mx(hf(mS(m), String(n), "sm"))} of a rung` + (m < 0 ? `, below the ground. ` : `. `) +
          (am < n ? `It sits between the rungs ${PW(b, 0)} = 1 and ${PW(b, m < 0 ? -1 : 1)} = ${RV(b, m < 0 ? -1 : 1)}.` : `It sits between the rungs ${PW(b, Math.floor(am / n))} and ${PW(b, Math.ceil(am / n))}.`);
        return { t:`The ladder of ${b}`, tip, btn:"The ladder", dur:2000 };
      case "split":
        tip = `Cut each rung into ${word(n)} equal small steps. The index counts small steps now: ${PF(b, 1, n)}, ${n > 2 ? PF(b, 2, n) + ", " : ""}then ${PF(b, n, n)} = ${PW(b, 1)}.`;
        return { t:`${cap(FRW(n))} of a rung`, tip, btn:"Small steps", dur:1800 };
      case "keep": {
        const prod = Array(n).fill(PF(b, 1, n)).join(" × ");
        tip = `${cap(word(n))} small steps make one rung, so ${prod} = ${PF(b, n, n)} = ${b}. So ${PF(b, 1, n)} is the number that, multiplied by itself ${timesW(n)}, makes ${b}: ${RTH(n, b)}.`;
        return { t:"Keep the law working", tip, btn:"The law", dur:2200 };
      }
      case "find":
        if(r){
          tip = `${Array(n).fill(r).join(" × ")} = ${b}, so each small step is × ${r}: the ladder of ${r} fits the small steps exactly. ${PF(b, 1, n)} = ${RTH(n, b)} = ${r}.` + (n === 2 && k === "root" ? ` (${RTH(2, b)} is the side of a square of area ${b}.)` : "");
          return { t:`One small step: × ${r}`, tip, btn:`The ${r}-ladder`, dur:2400 };
        }
        { const lo = Math.floor(Math.pow(b, 1 / n) + 1e-9);
          tip = `${word(n)} equal small steps make × ${b}. ${Array(n).fill(lo).join(" × ")} = ${Math.pow(lo, n)} and ${Array(n).fill(lo + 1).join(" × ")} = ${Math.pow(lo + 1, n)}, so no whole number works: each small step is × ${RTH(n, b)}, an exact surd between ${lo} and ${lo + 1}. ${PF(b, 1, n)} = ${RTH(n, b)}.` + (n === 2 ? ` (${RTH(2, b)} is the side of a square of area ${b}.)` : "");
          return { t:"No whole number fits", tip:cap(tip), btn:"One step", dur:2200 }; }
      case "climb": {
        const up = Math.abs(m);
        if(k === "neg") tip = `First ${PF(b, am, n)}: up ${plural(am, "small step")}, × ${step1} each time. ${PF(b, am, n)} = ${mx("(" + RADH(b, n) + ")" + supH(am))} = ${r ? `${mx(r + supH(am))} = ${RV(r, am)}` : ""}.`;
        else tip = `Up ${plural(up, "small step")}, × ${step1} each time. ${PF(b, m, n)} = ${mx("(" + RADH(b, n) + ")" + supH(am))}` + (r ? ` = ${mx(r + supH(am))} = ${RV(r, am)}.` : ".");
        return { t:`${cap(word(up))} small step${up === 1 ? "" : "s"}`, tip, btn:"Climb", dur:Math.min(6000, 700 * up + 800) };
      }
      case "other":
        tip = `Or climb ${plural(am, "rung")} first, to ${PW(b, am)} = ${mx(thou(R.N))}, then split the climb into ${word(n)} equal parts: ${RH(n, thou(R.N))}` +
          (r ? ` = ${thou(r ** am)}` : "") + `. Two ways, one answer: ${mx("(" + RADH(b, n) + ")" + supH(am))} = ${mx(RADH(b + supH(am), n))}.`;
        return { t:"Two ways, one answer", tip, btn:"Other way", dur:3200 };
      case "mirror":
        tip = `${PF(b, m, n)} is the mirror of ${PF(b, am, n)} below the ground: ${mx(hf("1", pow4H(b, am, n), "sm"))} = ${mx(hf("1", thou(Math.pow(r, am)), "sm"))}. Still more than 0.`;
        return { t:"The mirror rung", tip, btn:"The mirror", dur:2000 };
      case "up":
        tip = `${thou(R.N)} = ${PW(b, am)}: ${plural(am, "rung")} up the ladder of ${b}.`;
        return { t:`${thou(R.N)} = ${PW(b, am)}`, tip, btn:"Climb", dur:Math.min(5000, 900 * am + 800) };
      case "share":
        tip = `${RH(n, thou(R.N))} is the number that, multiplied by itself ${timesW(n)}, makes ${thou(R.N)}: split the climb into ${word(n)} equal parts. Each part is ${plural(am, "small step")}, ${mx(hf(String(am), String(n), "sm"))} of a rung: ${RH(n, thou(R.N))} = ${PF(b, am, n)}.`;
        return { t:`Split it into ${word(n)}`, tip, btn:"Split it", dur:2600 };
      case "dec":
        tip = `On a calculator: ${RH(n, thou(R.N))} ≈ ${R.dec} and ${PF(b, m, n)} ≈ ${R.dec}, the same height. (Type ${b} ^ (${am} ÷ ${n}), with the brackets.)`;
        return { t:"Check on a calculator", tip, btn:"Calculator", dur:1600 };
      case "mis": {
        const mf = mx(R.mis.h);
        if(R.mis.kind === "mul4") tip = `${PF(b, m, n)} = ${mf}? The index isn't multiplied by the base. The index counts small steps of × ${step1}.`;
        else if(R.mis.kind === "neg4") tip = `${PF(b, m, n)} = ${mf}? A negative index is below the ground, not a negative number: every value on the ladder is more than 0.`;
        else tip = `${mf}? The top and the bottom have swapped: the bottom of the index is the root, the top is the power.`;
        return { t:"A tempting mistake", tip, btn:"The mistake", dur:1900 };
      }
      case "ans": {
        if(R.pow) tip = `${RH(n, thou(R.N))} = ${PF(b, am, n)}. The power goes on top of the index, the root underneath.`;
        else if(k === "form") tip = `${PF(b, m, n)} = ${am > 1 ? `${mx(RADH(b + supH(am), n))} = ` : ""}${RH(n, thou(R.N))}${am > 1 ? `, or ${mx("(" + RADH(b, n) + ")" + supH(am))}` : ""}. The bottom of the index is the root, the top is the power.`;
        else if(k === "neg") tip = `${PF(b, m, n)} = ${mx(hf("1", pow4H(b, am, n), "sm"))} = ${mx(ansH4(q, R))}.`;
        else if(k === "root") tip = `${PF(b, 1, n)} = ${RTH(n, b)} = ${r}. A power of ${mx(hf("1", String(n), "sm"))} is the ${n === 2 ? "square" : n === 3 ? "cube" : `${n}th`} root.`;
        else tip = `${PF(b, m, n)} = ${mx("(" + RADH(b, n) + ")" + supH(am))} = ${mx(ansH4(q, R))}. The bottom of the index is the root, the top is the power.`;
        return { t:"The answer", tip, btn:"Answer", dur:2000 };
      }
    }
    return { t:"", tip:"", btn:"Next" };
  }
  const RTH = (n, x) => mx(RADH(String(x), n));
  function work4(push, note){
    const q = S.q, R = S.R, k = q.kind, b = q.b, n = q.n, am = R.am, r = R.r;
    const rb = RADH(b, n), paren = `(${rb})${supH(am)}`;
    if(k === "root"){
      note("keep", .5, .95, Array(n).fill(pow4H(b, 1, n)).join(" × ") + ` = ${pow4H(b, n, n)} = ${b}`);
      push("find", .3, .6, rb);
      push("find", .7, .95, String(r) + mkH(`${Array(n).fill(r).join(" × ")} = ${b}`, "c1"));
    } else if(k === "mn"){
      push("find", .5, .9, paren + mkH(`${RADH(b, n)} = ${r}`, "c1"));
      push("climb", .55, .8, `${r}${supH(am)}`);
      push("climb", .85, .98, thou(Math.pow(r, am)));
      if(R.other) note("other", .55, .95, `Two ways: ${RADH(b + supH(am), n)} = ${RADH(thou(R.N), n)} = ${thou(Math.pow(r, am))}`);
    } else if(k === "neg"){
      note("climb", .55, .95, `${pow4H(b, am, n)} = ${paren} = ${r}${supH(am)} = ${thou(Math.pow(r, am))}`);
      push("mirror", .3, .6, hf("1", pow4H(b, am, n)));
      push("mirror", .7, .95, ansH4(q, R));
    } else if(R.pow){
      push("up", .5, .9, RADH(`${b}${supH(am)}`, n) + mkH(`${thou(R.N)} = ${b}${supS(am)}`, "c1"));
      push("share", .6, .95, pow4H(b, am, n) + mkH(`${am} rungs split into ${n}`, "c1"));
      note("dec", .4, .9, `${RADH(thou(R.N), n)} ≈ ${R.dec} on a calculator`);
    } else {
      push("climb", .5, .9, am > 1 ? paren : rb);
      if(R.other){ push("other", .4, .7, RADH(`${b}${supH(am)}`, n)); push("other", .75, .95, RADH(thou(R.N), n)); }
      else if(am > 1){ push("climb", .9, .99, RADH(`${b}${supH(am)}`, n)); }
      note("dec", .4, .9, `${pow4H(b, q.m, n)} ≈ ${R.dec} on a calculator`);
    }
  }

  /* ---------------- the board ---------------- */
  const p4Seg = (b, j, n) => j % n === 0 ? pSeg(b, j / n, true) : [{ t:String(b) }, { sfr:[String(Math.abs(j)), String(n)], neg:j < 0 }];
  function val4(j){
    const R = S.R;
    if(R.r) return vBox(R.r, j);
    if(j % R.n === 0) return vBox(R.b, j / R.n);
    return { dec:"≈ " + approx(Math.pow(R.b, j / R.n)) };
  }
  function layout4(){
    const R = S.R, W = G.W, H = G.H, fz = G.fz;
    const pad = clamp(Math.min(W, H) * .028, 8, 22), hdr = clamp(H * .08, 24, 46 * fz);
    const top = pad + hdr, bot = H - pad;
    G.pad = pad; G.hdr = hdr; G.top = top; G.bot = bot; G.hdrY = pad + hdr * .5; G.hdrX = pad + 2;
    const rows = R.hi - R.lo + 1;
    const rs = Math.min((bot - top) / rows, 72 * fz);
    const y0 = top + (bot - top - rs * rows) / 2 + rs / 2;
    G.rs = rs; G.yOf = j => y0 + (R.hi - j) * rs;
    let fs = clamp(rs * .5, 10, 27 * fz), railW = clamp(rs * 1.1, 26, 80);
    const need = () => {
      let idx0 = 0; for(let j = R.lo; j <= R.hi; j++) idx0 = Math.max(idx0, segW(p4Seg(R.b, j, R.n)) * fs * (j % R.n ? .9 : 1));
      idx0 += fs * .45;
      const idx1 = R.r ? fs * (String(R.r).length * .62 + 1.35) : 0;
      let valW = 0; for(let j = R.lo; j <= R.hi; j++) valW = Math.max(valW, vW(val4(j)) * fs);
      const mir = R.lo < 0 ? clamp(rs * 1.5, 22, 76) : fs * .3;
      const lane = fs * 5.4, lad1 = R.r ? idx1 + railW + fs * .7 : 0;
      return { idx0, idx1, valW, mir, lane, lad1, total:mir + idx0 + railW + lane + lad1 + fs * .9 + valW };
    };
    let c = need();
    for(let i = 0; i < 30 && c.total > W - pad * 2; i++){ if(fs > 9.5) fs *= .94; railW = Math.max(14, railW * .94); c = need(); }
    G.fs = fs;
    const extra = Math.max(0, W - pad * 2 - c.total);
    let x = pad + extra * .18;
    const L0 = G.L0 = {};
    L0.xMir = x + c.mir; L0.xLab = L0.xMir; L0.xIdx = L0.xMir + c.idx0 - fs * .2; L0.xRL = L0.xIdx + fs * .45; L0.xRR = L0.xRL + railW;
    L0.xLane = L0.xRR + fs * .3; L0.mirW = c.mir - 4;
    x = L0.xRR + c.lane + extra * .3;
    if(R.r){ const L1 = G.L1 = {}; L1.xIdx = x + c.idx1 - fs * .3; L1.xRL = L1.xIdx + fs * .45; L1.xRR = L1.xRL + railW; }
    else G.L1 = null;
    G.xVal = W - pad - c.valW; G.xValR = W - pad;
    G.xGuide0 = G.L1 ? G.L1.xRR : L0.xRR; G.xGuide1 = G.xVal - fs * .4;
  }
  function sc4(st){
    const q = S.q, R = S.R, m = new Map(), fs = G.fs, rs = G.rs, L0 = G.L0, L1 = G.L1, n = R.n;
    put(m, { id:"hdr", k:"hdr", x:G.hdrX, y:G.hdrY, h:clamp(G.hdr * .62, 13, 30 * G.fz), html:qText(q), ans:st.hdr || "", z:6 });
    const yG = G.yOf(0) + rs * .5;
    if(R.lo < 0) put(m, { id:"soil", k:"soil", x0:0, x1:G.W, y0:yG, y1:G.H, z:0 });
    put(m, { id:"grass", k:"grass", x0:G.pad * .4, x1:G.W - G.pad * .4, y:yG, z:1 });
    for(let j = R.lo; j <= R.hi; j++){
      const y = G.yOf(j), vs = st.vals[j];
      if(vs) put(m, { id:"g" + j, k:"guide", x0:G.xGuide0, x1:G.xGuide1, y, z:1, o:st.band === j ? 1 : .5 });
      if(vs === "v") put(m, { id:"v" + j, k:"pill", v:val4(j), x:G.xVal, y, h:fs, z:4, hl:st.band === j ? 1 : 0 });
      else if(vs === "q") put(m, { id:"vq" + j, k:"pill", v:{ q:1 }, x:G.xVal, y, h:fs, z:4 });
    }
    if(st.band != null) put(m, { id:"band", k:"band", x0:G.pad * .5, x1:G.W - G.pad * .5, y:G.yOf(st.band), hh:rs * .82, z:0, ok:st.bandOk ? 1 : 0 });
    const yT = G.yOf(R.hi) - rs * .5, yB = G.yOf(R.lo) + rs * .5;
    put(m, { id:"railL", k:"rail", x:L0.xRL, y0:yT, y1:yB, z:2 });
    put(m, { id:"railR", k:"rail", x:L0.xRR, y0:yT, y1:yB, z:2 });
    let si = 0;
    for(let j = R.lo; j <= R.hi; j++){
      const y = G.yOf(j);
      if(j % n === 0){
        put(m, { id:"r" + j, k:"rung", x0:L0.xRL, x1:L0.xRR, y, z:2, g:j === 0 ? 1 : 0 });
        put(m, chip("i" + j, pSeg(R.b, j / n, true), L0.xIdx, y, fs, { anchor:"end", col:j === 0 ? GREEN : INK, z:4 }));
      } else if(st.small){
        const dl = st.smallIn ? Math.min(.6, .08 * si++) : 0;
        put(m, { id:"s" + j, k:"srung", x0:L0.xRL, x1:L0.xRR, y, z:2, dl, de:Math.min(1, dl + .4), from:{ x1:L0.xRL } });
        put(m, chip("si" + j, p4Seg(R.b, j, n), L0.xIdx, y, fs * .9, { anchor:"end", col:"#475569", z:4, dl:dl + .1, de:Math.min(1, dl + .5) }));
      }
    }
    if(L1 && st.rl){
      put(m, { id:"r1L", k:"rail", x:L1.xRL, y0:yT, y1:yB, z:2, dl:.05, from:{ y0:yB } });
      put(m, { id:"r1R", k:"rail", x:L1.xRR, y0:yT, y1:yB, z:2, dl:.05, from:{ y0:yB } });
      for(let j = R.lo; j <= R.hi; j++){
        if(j < 0 && !st.rlNeg) continue;
        const y = G.yOf(j), dl = st.rlIn ? Math.min(.6, .15 + .05 * Math.abs(j)) : 0;
        put(m, { id:"q" + j, k:"rung", x0:L1.xRL, x1:L1.xRR, y, z:2, g:j === 0 ? 1 : 0, dl, de:Math.min(1, dl + .35) });
        put(m, chip("qi" + j, pSeg(R.r, j, true), L1.xIdx, y, fs * .9, { anchor:"end", col:j === 0 ? GREEN : INK, z:4, dl:dl + .05, de:Math.min(1, dl + .45) }));
      }
    }
    if(st.mk != null) put(m, { id:"mk", k:"mk", x0:L0.xLab - fs * .2, x1:G.xValR + fs * .35, y:G.yOf(st.mk), hh:rs * .86, z:1 });
    (st.arr || []).forEach(([a, b2, lab]) => put(m, { id:`ar${a}_${b2}_${lab}`, k:"arrow", x:L0.xLane, y0:G.yOf(a), y1:G.yOf(b2), h:fs * .74, lab, col:b2 < a ? DOWN : UP, z:5, dr:1, from:{ dr:0, o:0 } }));
    (st.braces || []).forEach(br => put(m, { id:`bz${br.j0}_${br.j1}_${br.k || ""}`, k:"vbrace", x:br.far ? L0.xLane + fs * 3 : L0.xLane + fs * .15, y0:G.yOf(br.j0), y1:G.yOf(br.j1), lab:br.lab, h:fs * .66, z:5, col:br.col || (/^×/.test(br.lab) ? UP : DOWN), dl:br.dl || 0 }));
    (st.mir || []).forEach(([a, bold]) => put(m, { id:"mr" + a, k:"marc", x:L0.xLab - 2, y0:G.yOf(a), y1:G.yOf(-a), bold:bold ? 1 : 0, w:L0.mirW, z:3, dr:1, from:{ dr:0, o:0 } }));
    if(st.ab) put(m, { id:"ab", k:"abox", x0:G.pad * .5, x1:G.W - G.pad * .5, y:G.yOf(st.band), hh:rs * .9, z:0 });
    return m;
  }
  function buildTL4(){
    const q = S.q, R = S.R, k = q.kind, n = R.n, am = R.am, b = q.b;
    const vals = {};
    const st = { vals, small:0, smallIn:0, rl:0, rlIn:0, rlNeg:0, mk:null, arr:[], braces:[], mir:[], band:null };
    const K = (id, p) => { if(IDX[id] == null) return; TL[IDX[id]].push({ p, sc:sc4(JSON.parse(JSON.stringify(st))) }); };
    const lab = R.r ? `× ${R.r}` : `× ${ROOTSYM(n) || "√"}${b}`;
    for(let j = 0; j <= R.hi; j++) if(j % n === 0) vals[j] = "v";
    if(!R.pow) st.band = R.target;
    K("ladder", 1);
    if(R.pow){
      st.mk = 0; K("up", .08);
      for(let i = 1; i <= am; i++){ st.mk = i * n; st.braces.push({ j0:(i - 1) * n, j1:i * n, lab:`× ${b}`, k:"u" }); if(i === am) st.band = am * n; K("up", .08 + .92 * i / am); }
      st.small = 1; st.smallIn = 1; st.braces = []; K("share", .35); st.smallIn = 0;
      for(let i = 0; i < n; i++) st.braces.push({ j0:i * am, j1:(i + 1) * am, lab:am === 1 ? "1 step" : `${am} steps`, k:"p" + i, dl:Math.min(.5, .12 * i) });
      K("share", .7);
      st.mk = am; st.band = am; vals[am] = "v"; K("share", 1);
      for(let j = 1; j <= R.hi; j++) if(j % n !== 0 && vals[j] == null) vals[j] = "v";
      st.braces = []; K("dec", 1);
    } else {
      st.small = 1; st.smallIn = 1;
      for(let j = 1; j <= R.hi; j++) if(j % n !== 0) vals[j] = "q";
      K("split", 1); st.smallIn = 0;
      if(k === "root"){
        for(let j = 0; j < n; j++) st.arr.push([j, j + 1, "× ?"]);
        st.braces = [{ j0:0, j1:n, lab:`× ${b}`, k:"all", far:1 }];
        K("keep", 1);
        st.arr = st.arr.map(([a, c]) => [a, c, lab]); st.braces = []; st.rl = 1; st.rlIn = 1;
        for(let j = 1; j <= R.hi; j++) vals[j] = "v";
        K("find", 1); st.rlIn = 0;
      } else {
        if(R.r){ st.rl = 1; st.rlIn = 1; }
        st.arr = [[0, 1, lab]]; vals[1] = "v"; K("find", 1); st.rlIn = 0;
        st.mk = 0; K("climb", .08);
        for(let i = 1; i <= am; i++){ st.mk = i; vals[i] = "v"; if(i > 1) st.arr.push([i - 1, i, lab]); K("climb", .08 + .92 * i / am); }
        if(k === "neg"){
          st.arr = []; st.mir = [[am, 1]]; st.rlNeg = 1; st.mk = -am; vals[-am] = "v"; st.band = -am;
          for(let j = -1; j >= R.lo; j--) if(vals[j] == null) vals[j] = j % n === 0 ? "v" : "q";
          K("mirror", 1);
        }
        if(R.other){
          st.arr = []; st.mk = am * n; K("other", .3);
          for(let i = 0; i < n; i++) st.braces.push({ j0:i * am, j1:(i + 1) * am, lab:am === 1 ? "1 step" : `${am} steps`, k:"p" + i, dl:Math.min(.5, .12 * i) });
          K("other", .72);
          st.mk = am; K("other", 1);
          st.braces = [];
        }
        if(k === "form"){ st.arr = []; for(let j = 1; j <= R.hi; j++) if(vals[j] === "q") vals[j] = "v"; K("dec", 1); }
      }
    }
    if(IDX.mis != null) K("mis", 1);
    st.arr = []; st.braces = []; st.bandOk = 1; st.ab = 1; st.band = R.target; st.mk = null; st.hdr = ansT4(q, R);
    for(let j = R.lo; j <= R.hi; j++) if(vals[j] === "q") vals[j] = "v";
    K("ans", 1);
  }


/* =====================================================================
   EXACT VALUES
   A value is a fraction p/q of BigInts (q > 0). A power or a root is the
   primes it is made of, each to a fractional index (a "prime map"), so
   8^(2/3), 2² and ∛64 are the same thing, and 1/8 is 2⁻³.
   ===================================================================== */
const rv = (p, q) => { p = BigInt(p); q = BigInt(q == null ? 1 : q); if(q < 0n){ p = -p; q = -q; } const g = gcdB(p, q) || 1n; return { p:p / g, q:q / g }; };
const rvEq = (a, b) => !!a && !!b && a.p * b.q === b.p * a.q;
const rvNum = r => Number(r.p) / Number(r.q);
const rvH = r => (r.p < 0n ? "−" : "") + (r.q === 1n ? thou(r.p < 0n ? -r.p : r.p) : hf(thou(r.p < 0n ? -r.p : r.p), thou(r.q), "sm"));
const rvS = r => (r.p < 0n ? "−" : "") + String(r.p < 0n ? -r.p : r.p) + (r.q === 1n ? "" : "/" + r.q);
/* a value as a decimal when it ends (base 10 questions), else null */
const rvDec = r => r.p < 0n ? (decOf({ p:-r.p, q:r.q }) ? "−" + decOf({ p:-r.p, q:r.q }) : null) : decOf(r);

const fr = (a, b) => { const g = gcd(a, b) || 1; let n = a / g, d = b / g; if(d < 0){ n = -n; d = -d; } return [n, d]; };
function pmOfInt(n){ const o = {}; if(n > 1) primesOf(n).forEach(p => { o[p] = (o[p] || 0) + 1; }); return o; }
function pmPow(n, e){
  const b = pmOfInt(n), o = {};
  for(const p in b){ const v = fr(b[p] * e[0], e[1]); if(v[0]) o[p] = v; }
  return o;
}
function pmMul(a, b){
  const o = {};
  new Set([...Object.keys(a), ...Object.keys(b)]).forEach(p => { const x = a[p] || [0, 1], y = b[p] || [0, 1]; const v = fr(x[0] * y[1] + y[0] * x[1], x[1] * y[1]); if(v[0]) o[p] = v; });
  return o;
}
const pmOfRat = r => pmMul(pmPow(Number(r.p), [1, 1]), pmPow(Number(r.q), [-1, 1]));
const pmKey = m => Object.keys(m).map(Number).sort((a, b) => a - b).map(p => p + ":" + m[p][0] + "/" + m[p][1]).join("|");
const pmEq = (a, b) => pmKey(a) === pmKey(b);
/* the value of a prime map, when it is a fraction (every index whole) */
function pmRat(m){
  let p = 1n, q = 1n;
  for(const k in m){ const [n, d] = m[k]; if(d !== 1) return null; if(n > 0) p *= BigInt(k) ** BigInt(n); else q *= BigInt(k) ** BigInt(-n); }
  return { p, q };
}
const pmNum = m => Object.keys(m).reduce((v, k) => v * Math.pow(+k, m[k][0] / m[k][1]), 1);

/* ---------------- reading what is typed ---------------- */
const MINUS = /[−–—]/g;
const clean = raw => String(raw == null ? "" : raw).replace(MINUS, "-").replace(/\s+/g, "");
function readInt(raw){ const s = clean(raw); return /^-?\d+$/.test(s) ? parseInt(s, 10) : null; }
/* a whole number or a decimal, exactly */
function readDec(raw){
  const s = clean(raw);
  const m = s.match(/^(-?)(\d*)(?:\.(\d+))?$/);
  if(!m || (!m[2] && !m[3])) return null;
  const k = (m[3] || "").length, digits = BigInt((m[2] || "0") + (m[3] || ""));
  return rv((m[1] ? -1n : 1n) * digits, 10n ** BigInt(k));
}
/* a value: a top box over a bottom box (an empty bottom is 1); a / in the top box splits it */
function readVal(rawT, rawB){
  let T = clean(rawT), B = clean(rawB);
  if(T.includes("/") && !B){ const k = T.indexOf("/"); B = T.slice(k + 1); T = T.slice(0, k); }
  if(!T) return { err:B ? "top" : "empty" };
  const t = readDec(T); if(!t) return { err:"num" };
  if(!B){ return { v:t, dec:/\./.test(T), frac:false, lowest:true }; }
  const b = readDec(B); if(!b) return { err:"num" };
  if(b.p === 0n) return { err:"zero" };
  if(/\./.test(T) || /\./.test(B)) return { err:"decfrac" };
  const tn = BigInt(T), bn = BigInt(B);
  return { v:rv(tn, bn), dec:false, frac:true, lowest:gcdB(tn, bn) === 1n && bn > 0n, botNeg:bn < 0n, one:bn === 1n };
}
/* an index that is a fraction: two small boxes (an empty bottom is a whole number) */
function readFid(rawT, rawB){
  let T = clean(rawT), B = clean(rawB);
  if(T.includes("/") && !B){ const k = T.indexOf("/"); B = T.slice(k + 1); T = T.slice(0, k); }
  if(!T) return { err:B ? "top" : "empty" };
  const t = readInt(T); if(t == null) return { err:"whole" };
  if(!B) return { e:[t, 1], lowest:true, whole:true };
  const b = readInt(B); if(b == null) return { err:"whole" };
  if(b === 0) return { err:"zero" };
  return { e:fr(t, b), lowest:gcd(t, b) === 1 && b > 0, whole:false, botNeg:b < 0 };
}
/* a root: a small box for its index (empty is a square root) and one under it */
function readRt(rawI, rawN){
  const I = clean(rawI), N = clean(rawN);
  if(!N) return { err:I ? "under" : "empty" };
  const n = I ? readInt(I) : 2, x = readInt(N);
  if(n == null || x == null) return { err:"whole" };
  if(n < 2) return { err:"ridx" };
  if(x < 0) return { err:"negroot" };
  return { n, N:x };
}
/* a power typed in the maths box: 8^(2/3), 2^(-5), 10^(-3) */
function readPw(raw){
  const s = clean(raw).replace(/\^\(([^)]*)\)/g, "^$1");
  if(!s) return { err:"empty" };
  const m = s.match(/^(\d+)\^(-?\d+)(?:\/(\d+))?$/);
  if(!m){
    if(/^\d+$/.test(s)) return { err:"nopow" };
    if(s.includes("/") && !s.includes("^")) return { err:"nopowf" };
    if(/^\(?1\/|^1÷/.test(s)) return { err:"one" };
    return { err:"read" };
  }
  const b = +m[1], d = m[3] ? +m[3] : 1;
  if(b < 2) return { err:"base" };
  if(!d) return { err:"zero" };
  return { b, e:fr(+m[2], d), lowest:gcd(+m[2], d) === 1, whole:d === 1 || +m[2] % d === 0 };
}
const PARSE_MSG = {
  empty:"Type your answer first.", top:"Fill in the top too.", num:"Type a whole number or a decimal in each box.", zero:"The bottom can't be 0.",
  decfrac:"Use whole numbers in a fraction (or type a decimal in the top box, with the bottom empty).", whole:"Type a whole number in each box.",
  under:"Fill in the number under the root.", ridx:"The small number on the root is 2 or more (leave it empty for a square root).",
  negroot:"No square or cube of a whole number is negative here: check the number under the root.",
  nopow:"Write it as a power: the base, then ^ to go up into the index.", nopowf:"Write it as one power, not a fraction: the base, then ^ and the index.",
  one:"Write it as one power, with no 1/… in front: a negative index puts it underneath.", read:"Write it as one power, like 2 ^ −5 or 8 ^ 2/3: the base, then ^ and the index.",
  base:"A power needs a base of 2 or more."
};

/* ---------------- maths in the card ---------------- */
const EQ = `<span class="eqS">=</span>`;
const M = h => `<span class="nw">${h}</span>`;
const QX = h => `<span class="qx">${h}</span>`;
const PWQ = (b, n) => M(powH(b, n, true));                 /* 2⁻³ */
const PFQ = (b, m, n) => M(pow4H(b, m, n));                 /* 8 to the power ⅔ */
const RTQ = (x, n) => M(RADH(thou(x), n));                  /* ∛25 */
const FRQ = (a, b) => M(hf(String(a), String(b), "sm"));
const PW_ICON = `<svg class="kbI" viewBox="0 0 26 22" aria-hidden="true"><rect x="2" y="8" width="11" height="12" rx="2" fill="none" stroke="currentColor" stroke-width="1.8"/><rect x="16" y="2" width="8" height="8" rx="1.6" fill="none" stroke="currentColor" stroke-width="1.6" stroke-dasharray="2.2 1.6"/></svg>`;
const ARROW_L = `<svg class="kbI" viewBox="0 0 20 20" aria-hidden="true"><path d="M12.5 4.5 7 10l5.5 5.5" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
const ARROW_R = `<svg class="kbI" viewBox="0 0 20 20" aria-hidden="true"><path d="M7.5 4.5 13 10l-5.5 5.5" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
const FR_ICON = `<svg class="kbI" viewBox="0 0 22 24" aria-hidden="true"><rect x="5" y="1.5" width="12" height="8" rx="2" fill="none" stroke="currentColor" stroke-width="1.6" stroke-dasharray="2.2 1.6"/><path d="M3 12h16" stroke="currentColor" stroke-width="2" stroke-linecap="round"/><rect x="5" y="14.5" width="12" height="8" rx="2" fill="none" stroke="currentColor" stroke-width="1.6" stroke-dasharray="2.2 1.6"/></svg>`;

/* =====================================================================
   THE MATHS BOX (a power typed: ^ goes up into the index, → comes back
   down; in the index a − may start it and a / makes it a fraction)
   ===================================================================== */
const SUPS = "⁰¹²³⁴⁵⁶⁷⁸⁹";
function seqOf(text){
  const s = String(text == null ? "" : text), out = [];
  let i = 0;
  while(i < s.length){
    const c0 = s[i];
    if(c0 === "^"){
      i++;
      if(s[i] === "("){ const j = s.indexOf(")", i), run = j < 0 ? s.slice(i + 1) : s.slice(i + 1, j); [...run].forEach(c => out.push({ c:c === "−" ? "-" : c, up:true })); i = j < 0 ? s.length : j + 1; }
      else { const st = i; if(s[i] === "-" || s[i] === "−") i++; while(i < s.length && /[0-9/]/.test(s[i])) i++; [...s.slice(st, i)].forEach(c => out.push({ c:c === "−" ? "-" : c, up:true })); }
      continue;
    }
    if(c0 === "⁻" || SUPS.includes(c0)){ out.push({ c:c0 === "⁻" ? "-" : String(SUPS.indexOf(c0)), up:true }); i++; continue; }
    if(/\s/.test(c0)){ i++; continue; }
    out.push({ c:c0, up:false }); i++;
  }
  return out;
}
function textOf(seq){
  let t = "", i = 0;
  while(i < seq.length){
    if(seq[i].up){ let run = ""; while(i < seq.length && seq[i].up) run += seq[i++].c; t += "^(" + run + ")"; }
    else t += seq[i++].c;
  }
  return t;
}
function meChar(c1, i){
  const c = c1.c;
  if(c === "-" || c === "−") return `<span class="mc" data-i="${i}">−</span>`;
  if(c === "/") return `<span class="mc sl" data-i="${i}">/</span>`;
  return `<span class="mc" data-i="${i}">${esc(c)}</span>`;
}
function meView(seq, pos, up, caret){
  const C = caret ? `<span class="meCar"></span>` : "";
  const emptyUp = caret && up && !(seq[pos] && seq[pos].up) && !(seq[pos - 1] && seq[pos - 1].up);
  let h = "", i = 0;
  while(i <= seq.length){
    if(i === pos && !up) h += C;
    if(i === pos && emptyUp) h += `<sup class="meS emp">${C}</sup>`;
    if(i === seq.length) break;
    if(seq[i].up){
      let run = `<sup class="meS">`;
      while(i < seq.length && seq[i].up){ if(i === pos && up) run += C; run += meChar(seq[i], i); i++; }
      if(i === pos && up) run += C;
      h += run + `</sup>`;
      if(i === seq.length){ if(i === pos && !up) h += C; break; }
      continue;
    }
    h += meChar(seq[i], i); i++;
  }
  return h;
}
const ME = new WeakMap();         /* the hidden input → its box */
function makeBox(inp, s){
  const box = inp.closest(".me"), view = box.querySelector(".meV"), v = +inp.dataset.v;
  const st = { seq:seqOf(s.vals[v]), pos:0, up:false, all:false };
  st.pos = st.seq.length;
  const focused = () => document.activeElement === inp;
  function draw(){
    view.innerHTML = meView(st.seq, st.pos, st.up, focused());
    box.classList.toggle("all", st.all);
    box.classList.toggle("isEmpty", !st.seq.length);
  }
  function commit(){
    s.vals[v] = textOf(st.seq);
    box.classList.remove("right", "wrong");
    draw();
    preview();
  }
  const isUp = i => !!(st.seq[i] && st.seq[i].up);
  function clearAll(){ st.seq = []; st.pos = 0; st.up = false; st.all = false; }
  function typeChar(c){
    if(st.all) clearAll();
    if(c === "^"){ if(st.pos > 0 && !st.up) st.up = true; return; }
    if(/\s/.test(c)) return;
    if(c === "−" || c === "–") c = "-";
    if(c === "÷") c = "/";
    if(SUPS.includes(c) || c === "⁻"){ st.seq.splice(st.pos, 0, { c:c === "⁻" ? "-" : String(SUPS.indexOf(c)), up:true }); st.pos++; st.up = false; return; }
    if(st.up){
      const runStart = !isUp(st.pos - 1);
      const okUp = /[0-9]/.test(c) || (c === "-" && runStart) || (c === "/" && !runStart);
      if(!okUp){ while(isUp(st.pos)) st.pos++; st.up = false; }       /* an index is a number or a fraction: anything else comes back down */
    }
    st.seq.splice(st.pos, 0, { c, up:st.up }); st.pos++;
  }
  function insert(text){ for(const c of String(text)) typeChar(c); commit(); }
  function back(){
    if(st.all){ clearAll(); return; }
    if(st.up && !isUp(st.pos - 1)){ st.up = false; return; }        /* at the start of the index: come back down */
    if(st.pos === 0) return;
    st.seq.splice(st.pos - 1, 1); st.pos--;
    if(st.up && !isUp(st.pos - 1) && !isUp(st.pos)) st.up = !!st.pos;
  }
  function del(){ if(st.all){ clearAll(); return; } if(st.pos >= st.seq.length) return; if(!st.up && isUp(st.pos)) st.up = true; st.seq.splice(st.pos, 1); }
  function move(d){
    st.all = false;
    if(d > 0){ if(st.pos >= st.seq.length){ st.up = false; return; } const nx = st.seq[st.pos]; if(nx.up === st.up){ st.pos++; return; } st.up = nx.up; }
    else { if(st.pos <= 0){ st.up = false; return; } const pv = st.seq[st.pos - 1]; if(pv.up === st.up){ st.pos--; return; } st.up = pv.up; }
  }
  function upDown(goUp){ st.all = false; if(goUp){ if(st.pos > 0 && !st.up) st.up = true; return; } if(st.up){ while(isUp(st.pos)) st.pos++; st.up = false; } }
  const api = { insert, move:d => { move(d); draw(); }, upDown:g => { upDown(g); draw(); }, back:() => { back(); commit(); },
    focus:() => inp.focus({ preventScroll:true }), get text(){ return textOf(st.seq); }, st, draw };
  ME.set(inp, api);
  if(inp.readOnly){ view.innerHTML = meView(st.seq, -1, false, false); box.classList.toggle("isEmpty", !st.seq.length); return api; }
  inp.addEventListener("keydown", e => {
    const k = e.key;
    if(k === "Enter") return;                      /* the card's own Enter handler checks */
    if((e.metaKey || e.ctrlKey) && (k === "a" || k === "A")){ e.preventDefault(); st.all = !!st.seq.length; draw(); return; }
    if(e.metaKey || e.ctrlKey || e.altKey) return;
    const nav = { ArrowLeft:() => move(-1), ArrowRight:() => move(1), ArrowUp:() => upDown(true), ArrowDown:() => upDown(false),
      Home:() => { st.pos = 0; st.up = false; st.all = false; }, End:() => { st.pos = st.seq.length; st.up = false; st.all = false; } }[k];
    if(nav){ e.preventDefault(); nav(); draw(); return; }
    if(k === "Backspace"){ e.preventDefault(); back(); commit(); return; }
    if(k === "Delete"){ e.preventDefault(); del(); commit(); return; }
  });
  inp.addEventListener("beforeinput", e => {
    const t = e.inputType || "";
    if(t === "insertCompositionText") return;
    if(t.startsWith("delete")){ if(e.cancelable) e.preventDefault(); if(t.includes("Forward")) del(); else back(); commit(); return; }
    if(t.startsWith("insert") && e.data != null){ if(e.cancelable){ e.preventDefault(); insert(e.data); } }
  });
  inp.addEventListener("input", () => { if(inp.value){ const x = inp.value; inp.value = ""; insert(x); } });
  inp.addEventListener("compositionend", () => { if(inp.value){ const x = inp.value; inp.value = ""; insert(x); } });
  inp.addEventListener("focus", draw);
  inp.addEventListener("blur", () => { st.all = false; draw(); });
  inp.addEventListener("click", e => {             /* put the caret where the box was clicked */
    st.all = false;
    const chars = [...view.querySelectorAll(".mc")];
    if(!chars.length){ st.pos = 0; st.up = false; draw(); return; }
    let best = null;
    chars.forEach(sp => {
      const r = sp.getBoundingClientRect(), i = +sp.dataset.i;
      const dx = e.clientX < r.left ? r.left - e.clientX : e.clientX > r.right ? e.clientX - r.right : 0;
      const dy = e.clientY < r.top ? r.top - e.clientY : e.clientY > r.bottom ? e.clientY - r.bottom : 0;
      const d = dx * dx + dy * dy * .5;
      if(!best || d < best.d - .01) best = { d, i, after:e.clientX > r.left + r.width / 2 };
    });
    st.pos = best.i + (best.after ? 1 : 0); st.up = st.seq[best.i].up;
    draw();
  });
  draw();
  return api;
}

/* =====================================================================
   THE QUESTIONS
   A question that has a model carries the tool's own question object
   (so the board can always draw it), where its model stops before the
   answer is checked, and (on the many-ladders board) which labels to
   hide until then.
   ===================================================================== */
const NAMES = ["Ava", "Ben", "Zoe", "Leo", "Mia", "Kai", "Priya", "Noah", "Aisha", "Tane", "Grace", "Hassan", "Lily", "Oliver", "Sana", "Marco", "Chloe", "Jordan", "Ella", "Amira"];
let lastNames = [];
function who(){ let n; do { n = pick(NAMES); } while(lastNames.includes(n)); lastNames.unshift(n); lastNames.length = Math.min(lastNames.length, 6); return n; }
let USED = new Set();
const LVI = { sweet:0, mild:1, medium:2, spicy:3 };
const atLeast = (lv, k) => LVI[lv] >= LVI[k];
/* a fresh pick from a pool: tries until the key is new on this paper */
function fresh(make, keyOf){
  for(let t = 0; t < 300; t++){ const x = make(); if(x == null) continue; const k = keyOf(x); if(USED.has(k)) continue; USED.add(k); return x; }
  for(let t = 0; t < 50; t++){ const x = make(); if(x != null) return x; }
  return null;
}
const freshPick = (pool, tag) => fresh(() => pick(pool), x => tag + JSON.stringify(x));

/* ---- one question = one item ---- */
const BOXES = { num:1, val:2, fid:2, rt:2, pw:1 };
function item(o){
  let base = 0;
  (o.fields || []).forEach(f => { f.base = base; base += BOXES[f.t]; });
  /* a listed wrong answer can never be the answer itself */
  (o.fields || []).forEach(f => {
    if(f.wrongs){ const seen = new Set([f.ans]); f.wrongs = f.wrongs.filter(x => x && Number.isFinite(x.v) && !seen.has(x.v) && seen.add(x.v)); }
    if(f.slips && f.t === "val") f.slips = f.slips.filter(x => x && !rvEq(x.v, f.ans));
    if(f.slips && f.t === "fid") f.slips = f.slips.filter(x => x && !(x.e[0] * f.ans[1] === f.ans[0] * x.e[1]));
    if(f.slips && f.t === "rt") f.slips = f.slips.filter(x => x && x.n >= 2 && !(x.n === f.ans.n && x.N === f.ans.N));
  });
  const s = { t:o.mc ? "mc" : "fields", fields:o.fields || [], opts:o.mc || null, cat:o.cat, why:o.why,
    vals:[], first:null, last:false, marks:null, nudges:0, nudgeText:null, sel:null, fixText:null, skipped:false };
  return Object.assign({ settled:false, correct:false, mStep:1, seen:false, lines:[], modelOpen:false, modelUsed:false, mq:null }, o, { steps:[s] });
}
const why = h => () => h;
/* the model for a question, where it stops before the answer is checked, and what it hides until then */
function withModel(it, mq, stop, extra){
  if(!mq || !okQ(mq).ok) return it;
  return Object.assign(it, { mq, stop:stop || "last" }, extra || {});
}
const stopAt = (lv, sweet, rest) => lv === "sweet" ? sweet : rest;
/* multiple choice: the right answer and up to three distinct wrong ones, shuffled */
function mcOf(right, wrongs){
  const seen = new Set([right]), opts = [{ h:right, ok:true }];
  wrongs.forEach(w => { if(opts.length < 4 && w != null && !seen.has(w)){ seen.add(w); opts.push({ h:w, ok:false }); } });
  return shuffle(opts);
}
const mcFixed = opts => shuffle(opts.map(([h, ok]) => ({ h, ok:!!ok })));

/* fields */
const num = (ans, o) => Object.assign({ t:"num", ans, neg:ans < 0, wrongs:[] }, o || {});
const val = (ans, o) => Object.assign({ t:"val", ans, want:"any", slips:[] }, o || {});
const fid = (ans, o) => Object.assign({ t:"fid", ans:fr(ans[0], ans[1]), slips:[] }, o || {});
const rtF = (n, N, o) => Object.assign({ t:"rt", ans:{ n, N }, slips:[] }, o || {});
const pwF = (target, o) => Object.assign({ t:"pw", target, pb:null, neg:false, slips:[] }, o || {});   /* pb: the base the answer must use */
const slipV = (v, msg) => ({ v, msg });
/* frames in a line of maths */
const IDXF = (b, j) => `<span class="nw pwF">${thou(b)}<span class="pwBox">@F${j || 0}@</span></span>`;
const FIDF = (b, j) => `<span class="nw pwF">${thou(b)}<span class="fiBox">@F${j || 0}@</span></span>`;
const ansLine = qh => `${QX(qh)}${EQ}@F0@`;
const between = qh => `${QX(qh)}<span class="whenL">is between</span>@F0@<span class="whenL">and</span>@F1@`;
/* a value as the question shows it: a decimal for base 10, else a fraction */
const valQ = (b, n) => { const r = valOfRung(b, n); return M(b === 10 && n < 0 ? decOf(r) : valH(r, "frac")); };

/* masks for the many-ladders board: the labels that would read off the answer */
function maskUp(k){
  return sp => {
    let m;
    if((m = /^L0i(-?\d+)$/.exec(sp.id)) && Math.abs(+m[1]) > k) return null;
    if((m = /^v(-?\d+)$/.exec(sp.id)) && Math.abs(+m[1]) > k) return Object.assign({}, sp, { v:{ q:1 } });
    return sp;
  };
}
/* the ladder's value at the rung the answer is on reads "?" until the question is checked */
const maskVal = n => sp => sp.id === "v" + n ? Object.assign({}, sp, { v:{ q:1 } }) : sp;
const maskDown = sp => { const m = /^L1i(-?\d+)$/.exec(sp.id); return m && Math.abs(+m[1]) >= 2 ? null : sp; };

/* =====================================================================
   INDEX FORM (tabs 1 and 2: Down the ladder, Many ladders)
   ===================================================================== */
const VAL_POOL = {
  sweet:[[2, -1], [2, -2], [2, -3], [3, -1], [3, -2], [10, -1], [10, -2], [5, -1], [4, -1]],
  mild:[[2, -4], [2, -5], [3, -3], [5, -2], [4, -2], [6, -2], [3, -4], [7, -2], [10, -3]],
  medium:[[2, -6], [5, -3], [4, -3], [7, -2], [3, -5], [9, -2], [8, -2], [6, -3], [10, -4]],
  spicy:[[2, -7], [4, -4], [5, -4], [12, -2], [3, -5], [7, -3], [9, -3], [11, -2], [10, -5]]
};
/* the value of b⁻ⁿ (as a fraction; base 10 as a decimal from Mild) */
function gVal(lv, ten){
  const pool = VAL_POOL[lv].filter(([b]) => ten ? b === 10 : b !== 10);
  const [b, n] = freshPick(pool.length ? pool : VAL_POOL[lv], "val");
  const P = valOfRung(b, -n).p, ans = rv(1n, P), dec = b === 10 && atLeast(lv, "mild");
  const it = item({ cat:"pl-neg", q:dec ? `Write ${PWQ(b, n)} as a decimal.` : `Work out ${PWQ(b, n)}.${b === 10 ? "" : " Write it as a fraction."}`, lines:[ansLine(powH(b, n, true))],
    fields:[val(ans, { want:dec ? "dec" : "any", slips:[
      slipV(rv(-P), `A negative index doesn't make a negative number: ${PWQ(b, n)} is ${word(-n)} rung${n === -1 ? "" : "s"} <b>below the ground</b>, still more than 0.`),
      slipV(rv(BigInt(b * n)), `${PWQ(b, n)} isn't ${b} × (−${-n}): the index counts rungs, and each rung down divides by ${b}.`),
      slipV(rv(P), `${M(thou(P))} is ${PWQ(b, -n)}, ${word(-n)} rung${n === -1 ? "" : "s"} <b>above</b> the ground. ${PWQ(b, n)} is the mirror rung below: 1 over that.`),
      slipV(rv(1n, BigInt(b * -n)), `Each rung down divides by ${b} again: that's ${M(`1 ÷ ${Array(-n).fill(b).join(" ÷ ")}`)}, not 1 ÷ (${b} × ${-n}).`)] })],
    why:why(`${PWQ(b, n)} = ${M(hf("1", powH(b, -n, true), "sm"))} = ${M(dec ? decOf(ans) : valH(ans, "frac"))}: ${word(-n)} rung${n === -1 ? "" : "s"} below the ground, ÷ ${b} each time from 1: ${M(chainTxt(b, 0, n))}.`) });
  return withModel(it, { tab:1, kind:"value", b, n }, "ground");
}
/* the values met going from rung a to rung b, as text */
function chainTxt(B, a, b){ const d = b > a ? 1 : -1, out = []; for(let n = a; n !== b + d; n += d) out.push(rungV(B, n, B === 10 ? "dec" : "frac")); return out.length > 6 ? out.slice(0, 3).join(" → ") + " → … → " + out.slice(-1) : out.join(" → "); }

/* the ground rung */
function gZero(lv){
  if(lv === "sweet"){
    const b = freshPick([2, 3, 5, 10, 4, 6], "z0");
    const it = item({ cat:"pl-zero", q:`Work out ${PWQ(b, 0)}.`, lines:[ansLine(powH(b, 0, true))],
      fields:[num(1, { wrongs:[{ v:0, msg:`${PWQ(b, 0)} isn't 0: it's the ground rung, ${b} ÷ ${b} = 1.` }, { v:b, msg:`${M(thou(b))} is ${PWQ(b, 1)}, one rung up. ${PWQ(b, 0)} is one rung down from there: ${b} ÷ ${b} = 1.` }] })],
      why:why(`Down the ladder each rung is ÷ ${b}: ${M(`${PWQ(b, 1)} = ${b}`)}, and one rung lower is ${b} ÷ ${b} = 1. So ${M(`${powH(b, 0, true)} = 1`)}: the ground rung.`) });
    return withModel(it, { tab:1, kind:"ground", b, n:0 }, "down");
  }
  if(lv === "mild"){
    const [a, c] = freshPick([[4, 9], [7, 3], [5, 12], [10, 2], [6, 8]], "z1");
    return item({ cat:"pl-zero", q:`Work out ${M(`${powH(a, 0, true)} + ${powH(c, 0, true)}`)}.`, lines:[ansLine(`${powH(a, 0, true)}<span class="op">+</span>${powH(c, 0, true)}`)],
      fields:[num(2, { wrongs:[{ v:0, msg:`Each one is the ground rung of its ladder: ${M(`${powH(a, 0, true)} = 1`)} and ${M(`${powH(c, 0, true)} = 1`)}.` }, { v:a + c, msg:`The index 0 makes each power 1, not the base: 1 + 1.` }, { v:1, msg:`There are two powers, and each is 1: 1 + 1.` }] })],
      why:why(`Every base to the power 0 is 1 (the ground rung): ${M(`1 + 1 = 2`)}.`) });
  }
  const [c, b] = freshPick([[6, 2], [5, 3], [8, 10], [3, 7], [9, 4]], "z2");
  return item({ cat:"pl-zero", q:`Work out ${M(`${c} × ${powH(b, 0, true)}`)}.`, lines:[ansLine(`${c}<span class="op">×</span>${powH(b, 0, true)}`)],
    fields:[num(c, { wrongs:[{ v:1, msg:`The index 0 belongs to the ${b} only: ${M(`${powH(b, 0, true)} = 1`)}, and ${c} × 1 = ${c}.` }, { v:0, msg:`${M(`${powH(b, 0, true)} = 1`)}, not 0: so it's ${c} × 1.` }, { v:c * b, msg:`${M(`${powH(b, 0, true)} = 1`)}, not ${b}: ${c} × 1 = ${c}.` }] })],
    why:why(`The power 0 belongs to the ${b} it touches: ${M(`${powH(b, 0, true)} = 1`)}, so ${M(`${c} × ${powH(b, 0, true)} = ${c} × 1 = ${c}`)}.`) });
}

/* a number as a power: 1/8 = 2^□ (a frame), typed at Medium */
function gToPow(lv, ten){
  const pool = VAL_POOL[lv].filter(([b]) => ten ? b === 10 : b !== 10);
  const [b, n] = freshPick(pool.length ? pool : VAL_POOL[lv], "tp");
  const P = valOfRung(b, -n).p, shown = valQ(b, n);
  const why0 = `${M(thou(P))} = ${PWQ(b, -n)}, ${word(-n)} rung${n === -1 ? "" : "s"} up the ladder of ${b}, so ${shown} is the mirror rung, ${word(-n)} below the ground: ${M(`${b === 10 ? decOf(valOfRung(b, n)) : hf("1", thou(P), "sm")} = ${hf("1", powH(b, -n, true), "sm")} = ${powH(b, n, true)}`)}.`;
  if(atLeast(lv, "medium")){
    const it = item({ cat:"pl-pow", q:`Write ${shown} as a power of ${b}.`, lines:[`${QX(shown)}${EQ}@F0@`],
      fields:[pwF(pmPow(b, [n, 1]), { pb:b, slips:[{ pm:pmPow(b, [-n, 1]), msg:`That's ${M(thou(P))}, above the ground. ${shown} is less than 1, so the index is negative.` }] })], why:why(why0) });
    return withModel(it, { tab:1, kind:"topow", b, n }, "ladder");
  }
  const it = item({ cat:"pl-pow", q:`Write ${shown} as a power of ${b}.`, lines:[`${QX(shown)}${EQ}${IDXF(b)}`],
    fields:[num(n, { neg:true, wrongs:[{ v:-n, msg:`${PWQ(b, -n)} = ${thou(P)}, above the ground. ${shown} is less than 1, so it's below the ground: a negative index.` }, { v:0, msg:`${PWQ(b, 0)} = 1, the ground rung. ${shown} is below it.` }] })],
    why:why(why0) });
  return withModel(it, { tab:1, kind:"topow", b, n }, "ladder");
}
/* two different ways, each with a negative index (Spicy, typed) */
function gToPow2(){
  const [r, e] = freshPick([[2, -6], [3, -4], [2, -4], [2, -8], [3, -6], [10, -6], [5, -4], [2, -12]], "tp2");
  const P = valOfRung(r, -e).p, target = pmPow(r, [e, 1]), shown = valQ(r, e);
  const fam = FAMILY[r].filter(B => -e % powK(r, B) === 0).concat([Number(P)]);
  return item({ cat:"pl-pow", q:`Write ${shown} as a power with a negative index in <b>two different ways</b>.`, lines:[`${QX(shown)}${EQ}@F0@${EQ}@F1@`],
    fields:[pwF(target, { neg:true }), pwF(target, { neg:true, other:0 })],
    why:why(`${M(thou(P))} = ${listAnd(fam.map(B => PWQ(B, -e / powK(r, B))))}, so ${shown} = ${listAnd(fam.map(B => PWQ(B, e / powK(r, B))))}: the mirror rung on each ladder. Any two of these.`) });
}

/* one number, many bases: 64 = 2⁶, so 64 = 4^□ (= 8^□) */
const MANY_POOL = { sweet:[[2, 6], [2, 4], [3, 4], [10, 4], [2, 8]], mild:[[2, 6], [2, 12], [3, 6], [10, 6], [2, 8], [5, 4]], medium:[[2, 12], [3, 6], [10, 6], [2, 6], [5, 6]], spicy:[[2, 12], [3, 6], [10, 6], [2, 6]] };
function gMany(lv){
  const [r, e] = freshPick(MANY_POOL[lv], "many");
  const bases = FAMILY[r].filter(B => e % powK(r, B) === 0);
  const others = bases.slice(1, lv === "sweet" ? 2 : 3), N = valOfRung(r, e).p;
  const given = lv === "sweet" || lv === "mild";
  const lines = [`${QX(thou(N))}${EQ}` + others.map((B, i) => IDXF(B, i)).join(EQ)];
  const it = item({ cat:"pl-many", q:given ? `${M(`${thou(N)} = ${powH(r, e, true)}`)}. Write ${thou(N)} as a power of ${listAnd(others.map(String))}.` : `Write ${thou(N)} as a power of ${listAnd(others.map(String))}.`,
    lines, fields:others.map(B => num(e / powK(r, B), { wrongs:[{ v:e, msg:`${PWQ(B, e)} is far bigger than ${thou(N)}: each rung of ${B} is ${word(powK(r, B))} rungs of ${r}, so the index is ${e} ÷ ${powK(r, B)}.` }, { v:e - powK(r, B), msg:`Each rung of ${B} is ${word(powK(r, B))} rungs of ${r}: divide, ${e} ÷ ${powK(r, B)}.` }] })),
    why:why(`${M(`${thou(N)} = ${powH(r, e, true)}`)}. ` + others.map(B => `${M(`${B} = ${powH(r, powK(r, B), true)}`)}, so each rung of ${B} is ${word(powK(r, B))} rungs of ${r}: ${M(`${e} ÷ ${powK(r, B)} = ${e / powK(r, B)}`)}, and ${M(`${thou(N)} = ${powH(B, e / powK(r, B), true)}`)}.`).join(" ")) });
  return withModel(it, { tab:2, kind:"same", r, e, bases:bases.slice(0, 3) }, "find");
}
/* below the ground, two bases: 1/16 = 2^□ = 4^□ */
function gFind(lv){
  const [r, e] = freshPick(lv === "mild" ? [[2, -4], [3, -2], [2, -6], [10, -2], [3, -4]] : [[2, -6], [3, -4], [10, -4], [2, -8], [5, -2], [10, -6]], "find");
  const bases = FAMILY[r].filter(B => -e % powK(r, B) === 0 && B !== r).slice(0, 1).concat([]);
  const B = bases[0], k = powK(r, B), N = valOfRung(r, -e).p, shown = valQ(r, e);
  const it = item({ cat:"pl-neg", q:`Write ${shown} as a power of ${r} and as a power of ${B}.`, lines:[`${QX(shown)}${EQ}${IDXF(r, 0)}${EQ}${IDXF(B, 1)}`],
    fields:[num(e, { neg:true, wrongs:[{ v:-e, msg:`${PWQ(r, -e)} = ${thou(N)}, above the ground: ${shown} is less than 1, so the index is negative.` }] }),
      num(e / k, { neg:true, wrongs:[{ v:-e / k, msg:`${PWQ(B, -e / k)} = ${thou(N)}, above the ground: the index on the ${B}-ladder is negative too.` }, { v:e, msg:`Each rung of ${B} is ${word(k)} rungs of ${r}: ${e} ÷ ${k}.` }] })],
    why:why(`${M(`${thou(N)} = ${powH(r, -e, true)} = ${powH(B, -e / k, true)}`)}, so its mirror below the ground is ${M(`${b10(r, e)} = ${powH(r, e, true)} = ${powH(B, e / k, true)}`)}: each rung of ${B} is ${word(k)} rungs of ${r}.`) });
  return withModel(it, { tab:2, kind:"find", r, e, bases:FAMILY[r].filter(B2 => -e % powK(r, B2) === 0).slice(0, 3) }, "find");
}
const b10 = (b, n) => b === 10 && n < 0 ? decOf(valOfRung(b, n)) : valH(valOfRung(b, n), "frac");

/* change the base: 4⁵ = 2^□ (up) or 2⁹ = 8^□ (down); Spicy between two bases of one family */
function gChange(lv){
  if(lv === "spicy"){
    const [r, B1, B2, x] = freshPick([[2, 16, 8, 3], [2, 8, 16, 4], [3, 27, 9, 2], [2, 4, 8, 6], [2, 8, 4, 2], [3, 9, 27, 3], [2, 16, 4, 3], [10, 100, 1000, 3], [2, 4, 16, -4], [3, 9, 27, -6]], "chx");
    const k1 = powK(r, B1), k2 = powK(r, B2), e = x * k1, y = e / k2;
    return item({ cat:"pl-change", q:`Write ${PWQ(B1, x)} as a power of ${B2}.`, lines:[`${QX(powH(B1, x, true))}${EQ}${IDXF(B2)}`],
      fields:[num(y, { neg:y < 0, wrongs:[{ v:x, msg:`${B1} and ${B2} are different bases, so the index changes: through ${r}, ${M(`${B1} = ${powH(r, k1, true)}`)} and ${M(`${B2} = ${powH(r, k2, true)}`)}.` }, { v:x * k1, msg:`${M(`${powH(B1, x, true)} = ${powH(r, e, true)}`)}: that's the power of ${r}. Now each rung of ${B2} is ${word(k2)} rungs of ${r}.` }] })],
      why:why(`Go through ${r}: ${M(`${powH(B1, x, true)} = (${powH(r, k1, true)})${supH(x)} = ${powH(r, e, true)}`)}, and ${M(`${B2} = ${powH(r, k2, true)}`)}, so ${M(`${e} ÷ ${k2} = ${y}`)}: ${M(`${powH(B1, x, true)} = ${powH(B2, y, true)}`)}.`) });
  }
  const up = lv === "sweet" || Math.random() < .55;
  if(up){
    const [r, B, n] = freshPick(lv === "sweet" ? [[2, 4, 3], [2, 4, 2], [3, 9, 2], [2, 8, 2], [10, 100, 2]] : lv === "mild" ? [[2, 4, 5], [2, 8, 3], [3, 9, 3], [2, 4, 4], [10, 100, 3], [2, 16, 2]]
      : [[2, 4, -3], [3, 9, -2], [2, 8, -2], [2, 4, 6], [10, 100, -2], [5, 25, 3], [2, 16, -2]], "chu");
    const k = powK(r, B), e = n * k;
    const it = item({ cat:"pl-change", q:`Write ${PWQ(B, n)} as a power of ${r}.`, lines:[`${QX(powH(B, n, true))}${EQ}${IDXF(r)}`],
      fields:[num(e, { neg:e < 0, wrongs:[{ v:n, msg:`Keeping the index ${n} gives ${PWQ(r, n)}, far smaller: each rung of ${B} is ${word(k)} rungs of ${r}.` }, { v:n + k, msg:`The rungs multiply, they don't add: ${word(Math.abs(n))} rungs of ${B}, each ${word(k)} rungs of ${r}, is ${n} × ${k}.` }] })],
      why:why(`${M(`${B} = ${powH(r, k, true)}`)}, so each rung of ${B} is ${word(k)} rungs of ${r}: ${M(`${powH(B, n, true)} = (${powH(r, k, true)})${supH(n)} = ${powH(r, e, true)}`)} (${n} × ${k} = ${e}).`) });
    const climb = `${n > 0 ? "Up" : "Down"} the ${B}-ladder ${word(Math.abs(n))} rungs. The ${r}-ladder goes ${word(k)} rungs for each one: how many rungs of ${r} is that?`;
    return withModel(it, { tab:2, kind:"change", r, B, n, dir:"up" }, "climb", { maskF:maskUp(k), mask:{ tip:{ climb } } });
  }
  const [r, B, e] = freshPick(lv === "mild" ? [[2, 8, 9], [2, 4, 8], [3, 9, 6], [2, 8, 6], [10, 100, 6]] : [[2, 8, 12], [3, 27, 6], [2, 16, 8], [10, 1000, 6], [2, 4, 10], [5, 25, 6]], "chd");
  const k = powK(r, B), y = e / k;
  const it = item({ cat:"pl-change", q:`Write ${PWQ(r, e)} as a power of ${B}.`, lines:[`${QX(powH(r, e, true))}${EQ}${IDXF(B)}`],
    fields:[num(y, { wrongs:[{ v:e, msg:`${PWQ(B, e)} is far bigger: each rung of ${B} is ${word(k)} rungs of ${r}, so divide.` }, { v:e - k, msg:`Each rung of ${B} is ${word(k)} rungs of ${r}: divide, ${e} ÷ ${k}.` }] })],
    why:why(`${M(`${B} = ${powH(r, k, true)}`)}, so ${word(k)} rungs of ${r} make one rung of ${B}: ${M(`${e} ÷ ${k} = ${y}`)}, and ${M(`${powH(r, e, true)} = ${powH(B, y, true)}`)}.`) });
  return withModel(it, { tab:2, kind:"change", r, B, e, dir:"down" }, "climb", { maskF:maskDown });
}

/* up and down the ladder: 2⁵ × 2⁻³ = 2^□ (Sweet), the value (Medium), different bases (Spicy) */
function gMove(lv){
  if(lv === "spicy"){
    const [b, m, B, k, op] = freshPick([[2, 4, 4, -3, "×"], [3, 2, 9, -2, "×"], [2, 3, 8, -2, "×"], [2, -1, 4, 2, "÷"], [3, 5, 27, 2, "÷"], [2, 5, 16, 2, "÷"], [10, 2, 100, -2, "×"], [5, -2, 25, -1, "÷"]], "mvx");
    const K = powK(b, B), e = op === "×" ? m + k * K : m - k * K;
    return item({ cat:"pl-move", q:`Write as a single power of ${b}.`, lines:[`${QX(`${powH(b, m, true)}<span class="op">${op}</span>${powH(B, k, true)}`)}${EQ}${IDXF(b)}`],
      fields:[num(e, { neg:true, wrongs:[{ v:op === "×" ? m + k : m - k, msg:`${B} isn't ${b}: first write ${M(`${powH(B, k, true)} = ${powH(b, k * K, true)}`)} (${B} = ${powH(b, K, true)}).` }] })],
      why:why(`${M(`${B} = ${powH(b, K, true)}`)}, so ${M(`${powH(B, k, true)} = ${powH(b, k * K, true)}`)}. Then ${M(`${powH(b, m, true)} ${op} ${powH(b, k * K, true)} = ${powH(b, e, true)}`)} (${m} ${op === "×" ? "+" : "−"} ${k * K < 0 ? `(${k * K})` : k * K} = ${e}).`) });
  }
  const q = fresh(() => { const q0 = makeQ(genSet(), 1, "move"); if(q0.kind !== "move") return null;
    const e = q0.op === "×" ? q0.m + q0.k : q0.m - q0.k;
    if(lv === "sweet" && (![2, 3].includes(q0.b) || e < -2 || Math.abs(q0.m) > 5)) return null;
    if(lv === "medium" && (e > 3 || e < -3 || ![2, 3, 5, 10].includes(q0.b))) return null;
    return okQ(q0).ok ? q0 : null; }, q0 => "mv" + qText(q0));
  const e = q.op === "×" ? q.m + q.k : q.m - q.k, b = q.b;
  const head = `${powH(b, q.m, true)}<span class="op">${q.op}</span>${powH(b, q.k, true)}`;
  const law = `${q.m} ${q.op === "×" ? "+" : "−"} ${q.k < 0 ? `(${q.k})` : q.k} = ${e}`;
  if(lv === "medium"){
    const r = valOfRung(b, e), ans = rv(r.p, r.q);
    const it = item({ cat:"pl-move", q:`Work out the value.${e < 0 && b !== 10 ? " Write it as a fraction." : ""}`, lines:[`${QX(head)}${EQ}@F0@`],
      fields:[val(ans, { slips:e < 0 ? [slipV(rv(-(valOfRung(b, -e).p)), `A negative index isn't a negative value: ${PWQ(b, e)} is below the ground, more than 0.`), slipV(rv(valOfRung(b, -e).p), `The law gives ${PWQ(b, e)}: below the ground, so it's 1 over ${thou(valOfRung(b, -e).p)}.`)]
        : [slipV(rv(1n, valOfRung(b, e).p), `The law gives ${PWQ(b, e)}: above the ground, a whole number. Check the sign of each index.`)] })],
      why:why(`On the ladder: start on ${PWQ(b, q.m)}, then ${q.op === "×" ? (q.k > 0 ? "up" : "down") : (q.k > 0 ? "down" : "up")} ${word(Math.abs(q.k))} rung${Math.abs(q.k) === 1 ? "" : "s"}. The law: ${M(law)}, so it's ${M(`${powH(b, e, true)} = ${b10(b, e)}`)}.`) });
    return withModel(it, q, "ladder", { maskF:maskVal(e) });
  }
  const it = item({ cat:"pl-move", q:`Write as a single power of ${b}.`, lines:[`${QX(head)}${EQ}${IDXF(b)}`],
    fields:[num(e, { neg:true, wrongs:[{ v:q.m * q.k, msg:`Multiplying powers adds the indices (rungs up or down): ${law}, not ${q.m} × ${q.k}.` }, { v:q.op === "×" ? q.m - q.k : q.m + q.k, msg:`Check the direction: ${q.op === "×" ? "× is the index added" : "÷ is the index taken away"}, so ${law}.` }] })],
    why:why(`Start on ${PWQ(b, q.m)} and move ${word(Math.abs(e - q.m))} rung${Math.abs(e - q.m) === 1 ? "" : "s"} ${e > q.m ? "up" : "down"}: ${M(law)}, so it's ${PWQ(b, e)}.`) });
  return withModel(it, q, "ladder");
}
/* two ways, one answer: 2³ ÷ 2⁵ as a value */
function gTwo(lv){
  const q = fresh(() => { const q0 = makeQ(genSet(), 1, "two"); if(q0.kind !== "two" || ![2, 3, 5, 10].includes(q0.b) || q0.k - q0.m > 3) return null; return okQ(q0).ok ? q0 : null; }, q0 => "two" + qText(q0));
  const b = q.b, e = q.m - q.k, r = valOfRung(b, e), ans = rv(r.p, r.q), P = valOfRung(b, -e).p;
  const it = item({ cat:"pl-move", q:`Work out the value.${b === 10 ? "" : " Write it as a fraction."}`, lines:[`${QX(`${powH(b, q.m, true)}<span class="op">÷</span>${powH(b, q.k, true)}`)}${EQ}@F0@`],
    fields:[val(ans, { slips:[slipV(rv(-P), `A negative index isn't a negative value: the answer is below the ground, more than 0.`), slipV(rv(P), `Upside down: ${word(q.k)} ${b}s underneath and ${word(q.m)} on top, so ${word(-e)} are left <b>underneath</b>.`)] })],
    why:why(`On the ladder: ${word(q.k)} rungs down from ${PWQ(b, q.m)} lands on ${PWQ(b, e)}. As factors: ${word(q.m)} ${b}s pair off and ${word(-e)} are left underneath. Both say ${M(`${hf("1", powH(b, -e, true), "sm")} = ${b10(b, e)}`)}.`) });
  return withModel(it, q, stopAt(lv, "move", "ladder"));
}

/* which is bigger? */
function gCmp(lv){
  if(lv === "spicy"){
    const sets = [[[2, -3], [3, -2], [4, -2], [10, -1]], [[2, 5], [3, 3], [5, 2], [6, 2]], [[2, -4], [3, -3], [5, -2], [10, -1]], [[2, 10], [10, 3], [3, 6], [5, 4]], [[2, -5], [3, -3], [6, -2], [10, -2]]];
    const S0 = freshPick(sets, "cmpS"), vals = S0.map(([b, n]) => valOfRung(b, n));
    let bi = 0; vals.forEach((v, i) => { if(ratLt(vals[bi], v)) bi = i; });
    return item({ cat:"pl-cmp", q:`Which is the <b>biggest</b>?`, mcMath:true, mcRow:true,
      mc:shuffle(S0.map(([b, n], i) => ({ h:PWQ(b, n), ok:i === bi }))),
      why:why(`As values: ${listAnd(S0.map(([b, n], i) => M(`${powH(b, n, true)} = ${b10(b, n)}`)))}. The biggest is ${PWQ(S0[bi][0], S0[bi][1])}.${S0.some(x => x[1] < 0) ? " Below the ground, a bigger base gives a smaller value." : ""}`) });
  }
  const pairs = lv === "sweet" ? [[[2, 5], [3, 3]], [[2, 4], [3, 3]], [[3, 2], [2, 3]], [[2, 6], [5, 3]], [[3, 4], [5, 3]]]
    : lv === "mild" ? [[[2, -4], [3, -3]], [[3, -2], [2, -3]], [[2, 7], [5, 3]], [[2, -5], [3, -3]], [[4, 3], [3, 4]]]
    : [[[2, 10], [10, 3]], [[2, -10], [10, -3]], [[3, 5], [5, 3]], [[2, -6], [4, -3]], [[2, 7], [5, 3]], [[3, -4], [4, -3]]];
  const [A, C] = shuffle(freshPick(pairs, "cmp")), vA = valOfRung(A[0], A[1]), vC = valOfRung(C[0], C[1]);
  const big = ratLt(vC, vA) ? "A" : ratLt(vA, vC) ? "C" : "=";
  return item({ cat:"pl-cmp", q:`Which is bigger?`, mcMath:true, mcRow:true,
    mc:[{ h:PWQ(A[0], A[1]), ok:big === "A" }, { h:PWQ(C[0], C[1]), ok:big === "C" }, { h:`<span class="wd">They are equal</span>`, ok:big === "=" }],
    why:why(`${M(`${powH(A[0], A[1], true)} = ${b10(A[0], A[1])}`)} and ${M(`${powH(C[0], C[1], true)} = ${b10(C[0], C[1])}`)}, so ${big === "=" ? "they are equal" : PWQ(...(big === "A" ? A : C)) + " is bigger"}.${(A[1] < 0 || C[1] < 0) ? " Below the ground the values are fractions: a bigger number underneath is a smaller value." : A[0] > C[0] && big === "C" || C[0] > A[0] && big === "A" ? " The bigger base isn't always the bigger number." : ""}`) });
}

/* spot the mistake */
function gMis(lv){
  const n = who();
  if(lv === "sweet"){
    if(Math.random() < .5){
      const [b, e] = freshPick([[2, 3], [3, 2], [10, 2], [2, 4], [5, 2]], "misS");
      const P = valOfRung(b, e).p;
      return item({ cat:"pl-mis", q:`${n} says ${M(`${powH(b, -e, true)} = −${thou(P)}`)}. What is ${PWQ(b, -e)} really?`, mcMath:true, mcRow:true,
        mc:mcOf(M(valH(rv(1n, P), "frac")), [M("−" + thou(P)), M("−" + b * e), M(thou(P))]),
        why:why(`A negative index counts rungs <b>below the ground</b>, not a negative number: ${M(`${powH(b, -e, true)} = ${hf("1", powH(b, e, true), "sm")} = ${valH(rv(1n, P), "frac")}`)}, still more than 0.`) });
    }
    const b = freshPick([5, 7, 9, 3, 8], "misZ");
    return item({ cat:"pl-mis", q:`${n} says ${M(`${powH(b, 0, true)} = 0`)}. What is ${PWQ(b, 0)} really?`, mcMath:true, mcRow:true,
      mc:mcOf(M("1"), [M("0"), M(String(b)), M(hf("1", String(b), "sm"))]),
      why:why(`${PWQ(b, 0)} is the ground rung: one rung below ${M(`${powH(b, 1, true)} = ${b}`)} is ${b} ÷ ${b} = 1.`) });
  }
  if(lv === "mild"){
    const [r, B, x] = freshPick([[2, 4, 5], [3, 9, 4], [2, 8, 3], [10, 100, 3], [2, 4, 6]], "misK");
    const k = powK(r, B);
    return item({ cat:"pl-mis", q:`${n} says ${M(`${powH(B, x, true)} = ${powH(r, x, true)}`)}, because ${M(`${B} = ${powH(r, k, true)}`)}. What should it be?`, mcMath:true, mcRow:true,
      mc:mcOf(PWQ(r, x * k), [PWQ(r, x), PWQ(r, x + k), PWQ(r, Math.pow(x, k))]),
      why:why(`Each rung of ${B} is ${word(k)} rungs of ${r}, so ${word(x)} rungs of ${B} is ${x} × ${k} = ${x * k} rungs of ${r}: ${M(`${powH(B, x, true)} = ${powH(r, x * k, true)}`)}. Keeping the index ${x} gives a much smaller number.`) });
  }
  if(lv === "medium"){
    const [A, C] = freshPick([[[2, 7], [5, 3]], [[3, 5], [5, 3]], [[2, 10], [10, 3]], [[2, 9], [7, 3]]], "misB");
    const vA = valOfRung(...A).p, vC = valOfRung(...C).p;
    return item({ cat:"pl-mis", q:`${n} says ${M(`${powH(C[0], C[1], true)} &gt; ${powH(A[0], A[1], true)}`)}, because ${C[0]} is the bigger base. Is ${n} right?`, mcRow:false,
      mc:mcFixed([[`No: ${M(`${powH(A[0], A[1], true)} = ${thou(vA)}`)} is bigger than ${M(`${powH(C[0], C[1], true)} = ${thou(vC)}`)}`, true], [`Yes: the bigger base always gives the bigger number`, false],
        [`Yes: ${M(`${powH(C[0], C[1], true)} = ${C[0] * C[1]}`)} and ${M(`${powH(A[0], A[1], true)} = ${A[0] * A[1]}`)}`, false], [`They are equal`, false]]),
      why:why(`Work them out: ${M(`${powH(A[0], A[1], true)} = ${thou(vA)}`)} and ${M(`${powH(C[0], C[1], true)} = ${thou(vC)}`)}. More rungs can beat a bigger base: ${PWQ(A[0], A[1])} is bigger.`) });
  }
  const [b, e] = freshPick([[2, 3], [3, 2], [10, 2], [5, 2]], "misN");
  return item({ cat:"pl-mis", q:`${n} says ${M(`${powH(b, -e - 1, true)} &gt; ${powH(b, -e, true)}`)}, because ${e + 1} is more than ${e}. Is ${n} right?`, mcRow:false,
    mc:mcFixed([[`No: ${M(`${powH(b, -e - 1, true)} = ${b10(b, -e - 1)}`)} is smaller than ${M(`${powH(b, -e, true)} = ${b10(b, -e)}`)}`, true], [`Yes: a bigger index always gives a bigger number`, false],
      [`Yes: ${M(`${powH(b, -e - 1, true)} = −${thou(valOfRung(b, e + 1).p)}`)} and ${M(`${powH(b, -e, true)} = −${thou(valOfRung(b, e).p)}`)}`, false], [`They are equal: both are below the ground`, false]]),
    why:why(`${PWQ(b, -e - 1)} is one rung <b>further down</b> than ${PWQ(b, -e)}: ÷ ${b} again. ${M(`${b10(b, -e - 1)} &lt; ${b10(b, -e)}`)}.`) });
}

/* working backwards: find the index */
function gBack(lv){
  if(lv === "spicy" && Math.random() < .6){
    const [B, r2, e] = freshPick([[27, 9, 6], [8, 2, -12], [4, 8, 4], [9, 27, 2], [100, 1000, -2], [16, 4, 6], [25, 125, -2]], "bkS");
    const R0 = rootOf(B).r, kB = powK(R0, B), kr = powK(R0, r2), total = e * kr, x = total / kB;
    return item({ cat:"pl-back", q:`Find ${M(LV("n"))}.`, lines:[`<span class="nw">${thou(B)}<span class="sp"><i class="lv">n</i></span></span>${EQ}${QX(powH(r2, e, true))}`, `${M(LV("n"))}${EQ}@F0@`],
      fields:[num(x, { neg:x < 0, wrongs:[{ v:e, msg:`The bases are different: write both as powers of ${R0} first.` }, { v:total, msg:`${M(`${thou(r2)}${supH(e)} = ${powH(R0, total, true)}`)}, but the left side is ${thou(B)} to the power ${M(LV("n"))}, and ${M(`${thou(B)} = ${powH(R0, kB, true)}`)}: divide by ${kB}.` }] })],
      why:why(`As powers of ${R0}: ${M(`${thou(r2)}${supH(e)} = ${powH(R0, total, true)}`)} (${kr === 1 ? "it is already a power of " + R0 : `${thou(r2)} = ${powH(R0, kr, true)}`}), and ${M(`${thou(B)} = ${powH(R0, kB, true)}`)}, so the left side is ${R0} to the power ${kB}${M(LV("n"))}. Then ${M(`${kB}${LV("n")} = ${total}`)}, so ${M(`${LV("n")} = ${x}`)}.`) });
  }
  const [b, n] = freshPick(lv === "mild" ? [[2, -5], [3, -4], [10, -3], [2, -6], [5, -3]] : lv === "medium" ? [[4, -3], [2, -7], [10, -4], [6, -2], [3, -5], [9, -2]] : [[4, -4], [2, -9], [10, -5], [7, -3], [12, -2]], "bk");
  const shown = valQ(b, n), P = valOfRung(b, -n).p;
  const it = item({ cat:"pl-back", q:`Find ${M(LV("n"))}.`, lines:[`<span class="nw">${b}<span class="sp"><i class="lv">n</i></span></span>${EQ}${QX(shown)}`, `${M(LV("n"))}${EQ}@F0@`],
    fields:[num(n, { neg:true, wrongs:[{ v:-n, msg:`${PWQ(b, -n)} = ${thou(P)}, above the ground. ${shown} is less than 1: a negative index.` }] })],
    why:why(`${M(`${thou(P)} = ${powH(b, -n, true)}`)}, so ${shown} is its mirror below the ground: ${M(`${powH(b, n, true)}`)}, and ${M(`${LV("n")} = ${n}`)}.`) });
  return lv === "mild" ? withModel(it, { tab:1, kind:"topow", b, n }, "ladder") : it;
}

/* in context: halving (Spicy) */
function gCtx(){
  const c = pick([
    { b:2, n:rnd(4, 7), t:n => `A square of paper is cut in half. One of the halves is cut in half again, and so on. After ${word(n)} cuts, what part of the square is the smallest piece?` },
    { b:10, n:rnd(3, 5), t:n => `A photo is shrunk to a tenth of its size. That copy is shrunk to a tenth again, and so on. After ${word(n)} shrinks, how big is the last copy compared with the photo?` },
    { b:2, n:rnd(4, 6), t:n => `In a puzzle game, round 1 lasts 1 minute, and every round after that lasts half as long as the one before. How long is round ${n + 1}, in minutes?` }]);
  const P = valOfRung(c.b, c.n).p, ans = rv(1n, P);
  const fs = c.b === 10 ? "as a decimal" : "as a fraction";
  return item({ cat:"pl-ctx", q:`${c.t(c.n)} Write it as a power of ${c.b}, then ${fs}.`,
    lines:[`<span class="whenL">as a power</span>${IDXF(c.b, 0)}`, `<span class="whenL">${fs}</span>@F1@`],
    fields:[num(-c.n, { neg:true, wrongs:[{ v:c.n, msg:`It gets smaller each time: below the ground, so the index is negative.` }] }), val(ans, { want:c.b === 10 ? "dec" : "any", slips:[slipV(rv(-P), `A size is never negative: below the ground is still more than 0.`)] })],
    why:why(`Each step is ÷ ${c.b}: ${word(c.n)} rungs below the ground. ${M(`${powH(c.b, -c.n, true)} = ${hf("1", powH(c.b, c.n, true), "sm")} = ${b10(c.b, -c.n)}`)}.`) });
}

/* =====================================================================
   FRACTIONAL INDICES (tab 4: Between the rungs)
   ===================================================================== */
const ROOT_POOL = { sweet:[[4, 2], [9, 2], [16, 2], [25, 2], [8, 3], [27, 3], [100, 2], [36, 2]], mild:[[49, 2], [64, 2], [81, 2], [64, 3], [125, 3], [1000, 3], [16, 4], [81, 4], [32, 5]],
  medium:[[121, 2], [144, 2], [216, 3], [343, 3], [625, 4], [243, 5], [64, 6], [1000, 3]], spicy:[[169, 2], [512, 3], [729, 3], [1296, 4], [3125, 5], [729, 6], [196, 2]] };
const ROOTW = n => n === 2 ? "square root" : n === 3 ? "cube root" : n === 4 ? "fourth root" : n === 5 ? "fifth root" : "sixth root";
function gRoot(lv){
  const [b, n] = freshPick(ROOT_POOL[lv], "rt"), r = iroot(b, n);
  const it = item({ cat:"pl-root", q:`Work out ${PFQ(b, 1, n)}.`, lines:[ansLine(pow4H(b, 1, n))],
    fields:[num(r, { wrongs:[b % n ? null : { v:b / n, msg:`An index of ${M(hf("1", String(n), "sm"))} isn't dividing by ${n}: it's the ${ROOTW(n)}, the number that multiplied by itself ${timesW(n)} makes ${b}.` }, { v:b * n, msg:`That's ${b} × ${n}. ${PFQ(b, 1, n)} is the ${ROOTW(n)} of ${b}.` }, n === 2 ? { v:b * b, msg:`That's ${b}², two rungs up. ${PFQ(b, 1, 2)} is half a rung: the square root.` } : null].filter(Boolean) })],
    why:why(`${PFQ(b, 1, n)} = ${RTQ(b, n)} = ${r}, because ${M(Array(n).fill(r).join(" × ") + " = " + thou(b))}: ${word(n)} small steps of × ${r} make one rung of × ${thou(b)}.`) });
  return withModel(it, { tab:4, kind:"root", b, m:1, n, r }, stopAt(lv, "keep", "split"));
}
/* what does it mean? (Sweet) */
function gMeans(){
  const [b, n] = freshPick([[8, 3], [16, 2], [27, 3], [9, 2], [64, 3], [16, 4]], "mean");
  return item({ cat:"pl-root", q:`What does ${PFQ(b, 1, n)} mean?`, mcRow:false,
    mc:mcFixed([[`The ${ROOTW(n)} of ${b}: ${RTQ(b, n)}`, true], [`${b} ÷ ${n}`, false], [`${b} × ${M(hf("1", String(n), "sm"))}`, false], [`${M(hf("1", powH(b, n, true), "sm"))}`, false]]),
    why:why(`${word(n)} small steps make one rung of the ladder of ${b}, so ${M(Array(n).fill(pow4H(b, 1, n)).join(" × ") + ` = ${b}`)}: ${PFQ(b, 1, n)} is the number that, multiplied by itself ${timesW(n)}, makes ${b}. That's ${RTQ(b, n)}${iroot(b, n) ? ` = ${iroot(b, n)}` : ""}.`) });
}
const MN_POOL = { sweet:[[4, 3, 2], [9, 3, 2], [8, 2, 3], [27, 2, 3]], mild:[[16, 3, 2], [25, 3, 2], [64, 2, 3], [16, 3, 4], [81, 3, 4], [32, 2, 5], [100, 3, 2]],
  medium:[[125, 2, 3], [1000, 2, 3], [8, 4, 3], [27, 4, 3], [32, 3, 5], [36, 3, 2], [4, 5, 2]], spicy:[[81, 5, 4], [64, 5, 6], [125, 4, 3], [243, 3, 5], [16, 5, 4], [49, 3, 2], [1000, 4, 3]] };
function gMN(lv){
  const [b, m, n] = freshPick(MN_POOL[lv], "mn"), r = iroot(b, n), A = Math.pow(r, m);
  const wrongs = [{ v:Math.round(b * m / n), msg:`${PFQ(b, m, n)} isn't ${b} × ${M(hf(String(m), String(n), "sm"))}: the bottom of the index is a root and the top is a power.` },
    { v:Math.pow(b, m), msg:`${M(thou(Math.pow(b, m)))} is ${PWQ(b, m)}: now take the ${ROOTW(n)} of it.` }, { v:r * m, msg:`One small step is × ${r}: ${word(m)} small steps is ${M(Array(m).fill(r).join(" × "))}, not ${r} × ${m}.` }];
  const it = item({ cat:"pl-mn", q:`Work out ${PFQ(b, m, n)}.`, lines:[ansLine(pow4H(b, m, n))],
    fields:[num(A, { wrongs:wrongs.filter(w => b * m % n === 0 || w.v !== Math.round(b * m / n)) })],
    why:why(`${PFQ(b, m, n)} = ${M("(" + RADH(thou(b), n) + ")" + supH(m))} = ${M(r + supH(m))} = ${thou(A)}: one small step is × ${r} (${M(Array(n).fill(r).join(" × ") + " = " + thou(b))}), and ${word(m)} small steps is × ${thou(A)}.`) });
  return withModel(it, { tab:4, kind:"mn", b, m, n, r }, stopAt(lv, "find", "split"));
}
const FNEG_POOL = { mild:[[9, 1, 2], [4, 1, 2], [8, 1, 3], [25, 1, 2], [100, 1, 2], [27, 1, 3]], medium:[[16, 3, 4], [8, 2, 3], [27, 2, 3], [4, 3, 2], [9, 3, 2], [1000, 1, 3], [32, 2, 5]],
  spicy:[[1000, 2, 3], [81, 3, 4], [16, 5, 4], [125, 2, 3], [64, 5, 6], [32, 3, 5], [100, 3, 2]] };
function gFNeg(lv){
  const [b, m, n] = freshPick(FNEG_POOL[lv === "sweet" ? "mild" : lv], "fn"), r = iroot(b, n), A = Math.pow(r, m), ans = rv(1n, BigInt(A));
  const it = item({ cat:"pl-fneg", q:`Work out ${PFQ(b, -m, n)}.${b === 100 || b === 1000 ? "" : " Write it as a fraction."}`, lines:[ansLine(pow4H(b, -m, n))],
    fields:[val(ans, { slips:[slipV(rv(-A), `A negative index isn't a negative value: it's below the ground, 1 over ${PFQ(b, m, n)}, still more than 0.`), slipV(rv(A), `${M(thou(A))} is ${PFQ(b, m, n)}, above the ground. The minus makes it the mirror rung: 1 over ${thou(A)}.`)] })],
    why:why(`First ${PFQ(b, m, n)} = ${M("(" + RADH(thou(b), n) + ")" + supH(m))} = ${M(r + supH(m))} = ${thou(A)}. The minus puts it below the ground, the mirror rung: ${M(`${pow4H(b, -m, n)} = ${hf("1", thou(A), "sm")}`)}.`) });
  return withModel(it, { tab:4, kind:"neg", b, m:-m, n, r }, "find");
}
/* index form → surd form: 5^(2/3) = ∛25 (a root frame) */
const FORM_POOL = { sweet:[[7, 1, 2], [3, 1, 2], [5, 1, 2], [10, 1, 2], [6, 1, 2]], mild:[[2, 1, 3], [5, 2, 3], [3, 2, 3], [7, 1, 2], [2, 2, 3], [11, 1, 2]],
  medium:[[2, 3, 4], [10, 2, 3], [7, 2, 3], [3, 3, 4], [5, 3, 2], [2, 3, 2]], spicy:[[7, 3, 2], [2, 5, 3], [3, 4, 3], [5, 3, 4], [6, 2, 3], [2, 3, 5]] };
function gFormRt(lv){
  const [b, m, n] = freshPick(FORM_POOL[lv], "fr"), N = Math.pow(b, m);
  const it = item({ cat:"pl-form", q:`Write ${PFQ(b, m, n)} in surd form, as one root with a whole number under it.`, lines:[`${QX(pow4H(b, m, n))}${EQ}@F0@`],
    fields:[rtF(n, N, { fixN:lv === "sweet" ? 2 : null, slips:m !== n ? [{ n:m, N:Math.pow(b, n), msg:`The top and the bottom are swapped: the bottom of the index (${n}) is the root, the top (${m}) is the power.` }] : [] })],
    why:why(`The bottom of the index is the root and the top is the power: ${M(`${pow4H(b, m, n)} = ${RADH(b + (m === 1 ? "" : supH(m)), n)}${m === 1 ? "" : ` = ${RADH(thou(N), n)}`}`)}.`) });
  return withModel(it, { tab:4, kind:"form", b, m, n, r:null, dir:"root" }, m === 1 ? "split" : "find");
}
/* surd form → index form: ∛25 = 5^□ (a fraction index) */
const FIDX_POOL = { sweet:[[7, 1, 2], [5, 1, 3], [3, 1, 2], [10, 1, 2], [2, 1, 3]], mild:[[5, 2, 3], [3, 3, 2], [2, 2, 3], [7, 1, 3], [10, 3, 2]],
  medium:[[2, 3, 4], [10, 2, 3], [3, 3, 4], [5, 3, 2], [7, 2, 3], [2, 5, 2]], spicy:[[2, 5, 3], [3, 4, 3], [5, 3, 4], [2, 3, 5], [7, 3, 2]] };
function gFormIdx(lv){
  const [b, m, n] = freshPick(FIDX_POOL[lv], "fi"), N = Math.pow(b, m);
  const it = item({ cat:"pl-form", q:`Write ${RTQ(N, n)} as a power of ${b}.`, lines:[`${QX(RADH(thou(N), n))}${EQ}${FIDF(b)}`],
    fields:[fid([m, n], { slips:m !== n ? [{ e:fr(n, m), msg:`Upside down: the root (${n}) goes on the <b>bottom</b> of the index, and the power (${m}) on top.` }] : [] })],
    why:why(`${m === 1 ? `${M(`${thou(N)} = ${powH(b, 1, true)}`)}` : `${M(`${thou(N)} = ${powH(b, m, true)}`)}: ${word(m)} rungs up the ladder of ${b}`}, and the ${ROOTW(n)} splits that climb into ${word(n)}: ${M(`${RADH(thou(N), n)} = ${pow4H(b, m, n)}`)}.`) });
  return withModel(it, { tab:4, kind:"form", b, m, n, r:null, dir:"pow" }, "up");
}
/* between which two whole numbers? */
function gNear(lv){
  const [b, m, n] = freshPick(lv === "spicy" ? [[2, 5, 3], [3, 4, 3], [5, 3, 4], [10, 2, 3], [7, 3, 2], [6, 2, 3]] : [[5, 2, 3], [10, 2, 3], [7, 1, 2], [2, 3, 2], [3, 2, 3], [5, 1, 3], [20, 1, 2]], "nr");
  const N = Math.pow(b, m); let lo = 1; while(Math.pow(lo + 1, n) <= N) lo++;
  const it = item({ cat:"pl-near", q:`${PFQ(b, m, n)} is between which two whole numbers?`, lines:[between(pow4H(b, m, n))], pairSwap:true,
    fields:[num(lo), num(lo + 1)],
    why:why(`${M(`${pow4H(b, m, n)} = ${RADH(thou(N), n)}`)}. ${M(`${lo}${supH(n)} = ${Math.pow(lo, n)}`)} and ${M(`${lo + 1}${supH(n)} = ${Math.pow(lo + 1, n)}`)}, and ${thou(N)} is between them, so ${PFQ(b, m, n)} is between ${lo} and ${lo + 1} (about ${approx(Math.pow(N, 1 / n))}).`) });
  return withModel(it, { tab:4, kind:"form", b, m, n, r:null, dir:"root" }, "split");
}
/* find the index: 4^x = 8 → x = 3/2 */
function gFBack(lv){
  const [r, k, j] = freshPick(lv === "spicy" ? [[2, 3, -2], [2, 2, -3], [3, 3, -1], [10, 2, -1], [2, 5, -2], [3, 2, -3], [2, 4, -3]] : [[2, 2, 1], [2, 3, 1], [2, 2, 3], [3, 2, 3], [3, 3, 2], [2, 3, 2], [2, 4, 3], [2, 5, 2], [5, 2, 3]], "fb");
  const b = Math.pow(r, k), c = j > 0 ? M(thou(Math.pow(r, j))) : valQ(r, j), x = fr(j, k);
  return item({ cat:"pl-fback", q:`Find ${M(LV("x"))}.`, lines:[`<span class="nw">${thou(b)}<span class="sp"><i class="lv">x</i></span></span>${EQ}${QX(c)}`, `${M(LV("x"))}${EQ}<span class="fiBox solo">@F0@</span>`],
    fields:[fid(x, { slips:[{ e:fr(k, j), msg:`Upside down: ${thou(b)} is ${word(k)} rungs of ${r}, and ${j > 0 ? "" : "1 over "}${thou(Math.pow(r, Math.abs(j)))} is ${word(Math.abs(j))}, so ${M(LV("x"))} = ${j} ÷ ${k}.` }, j < 0 ? { e:fr(-j, k), msg:`${c} is less than 1: below the ground, so ${M(LV("x"))} is negative.` } : null].filter(Boolean) })],
    why:why(`Write both as powers of ${r}: ${M(`${thou(b)} = ${powH(r, k, true)}`)} and ${M(`${j > 0 ? thou(Math.pow(r, j)) : (r === 10 ? decOf(valOfRung(r, j)) : hf("1", thou(Math.pow(r, -j)), "sm"))} = ${powH(r, j, true)}`)}. So ${k}${M(LV("x"))} = ${j}, and ${M(`${LV("x")} = ${x[1] === 1 ? x[0] : (x[0] < 0 ? "−" : "") + hf(String(Math.abs(x[0])), String(x[1]), "sm")}`)}: ${j > 0 ? "" : "below the ground, "}${word(Math.abs(j))} small step${Math.abs(j) === 1 ? "" : "s"} of a ${k}-way split rung.`) });
}
/* two ways, one answer: fill the working */
function gTwoWays(lv){
  const [b, m, n] = freshPick(lv === "mild" ? [[8, 2, 3], [27, 2, 3], [4, 3, 2], [9, 3, 2]] : [[16, 3, 4], [64, 2, 3], [25, 3, 2], [32, 2, 5], [125, 2, 3]], "tw"), r = iroot(b, n), A = Math.pow(r, m), P = Math.pow(b, m);
  return item({ cat:"pl-two", q:`Work out ${PFQ(b, m, n)} two ways. Fill in the boxes.`, lines:[
      `<span class="whenL">root first</span>${QX(pow4H(b, m, n))}${EQ}${QX("(" + RADH(thou(b), n) + ")" + supH(m))}${EQ}<span class="nw">@F0@${supH(m)}</span>${EQ}@F1@`,
      `<span class="whenL">power first</span>${QX(pow4H(b, m, n))}${EQ}${QX(RADH(thou(b) + supH(m), n))}${EQ}<span class="nw">${RADH("@F2@", n)}</span>${EQ}@F3@`],
    fields:[num(r), num(A), num(P), num(A)],
    why:why(`Root first: ${M(`${RADH(thou(b), n)} = ${r}`)}, then ${M(`${r}${supH(m)} = ${thou(A)}`)}. Power first: ${M(`${b}${supH(m)} = ${thou(P)}`)}, then ${M(`${RADH(thou(P), n)} = ${thou(A)}`)}. Two ways, one answer.`) });
}
/* spot the mistake */
function gFMis(lv){
  const n0 = who();
  const kind = lv === "sweet" ? "half" : lv === "mild" ? "mul" : lv === "medium" ? "neg" : "swap";
  if(kind === "half"){
    const [b, r] = freshPick([[9, 3], [16, 4], [36, 6], [4, 2], [100, 10]], "mh");
    return item({ cat:"pl-fmis", q:`${n0} says ${M(`${pow4H(b, 1, 2)} = ${b / 2}`)}. What is ${PFQ(b, 1, 2)} really?`, mcMath:true, mcRow:true,
      mc:mcOf(M(String(r)), [M(String(b / 2)), M(thou(b * b)), M(hf("1", String(b), "sm"))]),
      why:why(`An index of ${M(hf("1", "2", "sm"))} is half a <b>rung</b>, not half the number: two equal small steps make × ${b}, so each is × ${r} (${r} × ${r} = ${b}). ${M(`${pow4H(b, 1, 2)} = ${RADH(b)} = ${r}`)}.`) });
  }
  if(kind === "mul"){
    const [b, m, n] = freshPick([[8, 2, 3], [27, 2, 3], [64, 2, 3], [16, 3, 4]], "mm"), r = iroot(b, n), A = Math.pow(r, m);
    const g = gcd(b * m, n), wr = n / g === 1 ? String(b * m / n) : hf(String(b * m / g), String(n / g), "sm");
    return item({ cat:"pl-fmis", q:`${n0} says ${M(`${pow4H(b, m, n)} = ${wr}`)}, doing ${M(`${b} × ${hf(String(m), String(n), "sm")}`)}. What is ${PFQ(b, m, n)} really?`, mcMath:true, mcRow:true,
      mc:mcOf(M(thou(A)), [M(wr), M(thou(Math.pow(b, m))), M(String(r * m))]),
      why:why(`The index isn't a multiplier: the bottom (${n}) is a root and the top (${m}) is a power. ${M(`${pow4H(b, m, n)} = (${RADH(thou(b), n)})${supH(m)} = ${r}${supH(m)} = ${thou(A)}`)}.`) });
  }
  if(kind === "neg"){
    const [b, m, n] = freshPick([[16, 3, 4], [8, 2, 3], [9, 3, 2], [4, 3, 2], [27, 2, 3]], "mn2"), r = iroot(b, n), A = Math.pow(r, m);
    return item({ cat:"pl-fmis", q:`${n0} says ${M(`${pow4H(b, -m, n)} = −${A}`)}. What is ${PFQ(b, -m, n)} really?`, mcMath:true, mcRow:true,
      mc:mcOf(M(hf("1", String(A), "sm")), [M("−" + A), M(String(A)), M("−" + hf("1", String(A), "sm"))]),
      why:why(`The minus in the index puts it <b>below the ground</b>, the mirror rung of ${PFQ(b, m, n)} = ${A}: ${M(`${pow4H(b, -m, n)} = ${hf("1", String(A), "sm")}`)}, still more than 0.`) });
  }
  const [b, m, n] = freshPick([[5, 2, 3], [2, 3, 4], [7, 2, 3], [3, 3, 2]], "msw");
  return item({ cat:"pl-fmis", q:`${n0} wrote ${M(`${pow4H(b, m, n)} = ${RADH(thou(Math.pow(b, n)), m)}`)}. What should it be?`, mcMath:true, mcRow:true,
    mc:mcOf(RTQ(Math.pow(b, m), n), [RTQ(Math.pow(b, n), m), RTQ(b * m, n), RTQ(Math.pow(b, m), m)]),
    why:why(`${n0} swapped the top and the bottom. The bottom of the index is the root and the top is the power: ${M(`${pow4H(b, m, n)} = ${RADH(b + supH(m), n)} = ${RADH(thou(Math.pow(b, m)), n)}`)}.`) });
}
/* which is bigger? (fractional) */
function gFCmp(lv){
  if(lv === "spicy"){
    const S0 = freshPick([[[8, 2, 3], [4, 3, 2], [27, 1, 3], [16, 1, 4]], [[9, 3, 2], [16, 3, 4], [125, 2, 3], [32, 3, 5]], [[4, -1, 2], [8, -1, 3], [9, -1, 2], [27, -2, 3]]], "fcS");
    const vs = S0.map(([b, m, n]) => Math.pow(b, m / n)); let bi = 0; vs.forEach((v, i) => { if(v > vs[bi] + 1e-9) bi = i; });
    return item({ cat:"pl-mn", q:`Which is the <b>biggest</b>?`, mcMath:true, mcRow:true, mc:shuffle(S0.map(([b, m, n], i) => ({ h:PFQ(b, m, n), ok:i === bi }))),
      why:why(`As values: ${listAnd(S0.map(([b, m, n]) => { const r = iroot(b, n), A = Math.pow(r, Math.abs(m)); return M(`${pow4H(b, m, n)} = ${m < 0 ? hf("1", String(A), "sm") : A}`); }))}. The biggest is ${PFQ(...S0[bi])}.`) });
  }
  const [A, C] = shuffle(freshPick([[[8, 2, 3], [4, 3, 2]], [[27, 2, 3], [4, 3, 2]], [[16, 3, 4], [9, 3, 2]], [[32, 2, 5], [8, 1, 3]], [[25, 3, 2], [1000, 2, 3]]], "fc"));
  const vA = Math.pow(A[0], A[1] / A[2]), vC = Math.pow(C[0], C[1] / C[2]), big = Math.abs(vA - vC) < 1e-9 ? "=" : vA > vC ? "A" : "C";
  return item({ cat:"pl-mn", q:`Which is bigger?`, mcMath:true, mcRow:true,
    mc:[{ h:PFQ(...A), ok:big === "A" }, { h:PFQ(...C), ok:big === "C" }, { h:`<span class="wd">They are equal</span>`, ok:big === "=" }],
    why:why(`${M(`${pow4H(...A)} = ${Math.round(vA)}`)} and ${M(`${pow4H(...C)} = ${Math.round(vC)}`)}, so ${big === "=" ? "they are equal" : PFQ(...(big === "A" ? A : C)) + " is bigger"}.`) });
}
/* two fractional powers together (Spicy) */
function gFCombo(){
  const c = freshPick([[[4, 1, 2], "×", [8, 2, 3]], [[27, 1, 3], "+", [16, 3, 4]], [[9, 3, 2], "÷", [27, 2, 3]], [[100, 1, 2], "×", [1000, 1, 3]], [[25, 3, 2], "÷", [125, 2, 3]], [[16, 1, 2], "−", [8, 1, 3]]], "fco");
  const [A, op, C] = c, a = Math.pow(iroot(A[0], A[2]), A[1]), b = Math.pow(iroot(C[0], C[2]), C[1]);
  const ans = op === "×" ? a * b : op === "+" ? a + b : op === "−" ? a - b : a / b;
  return item({ cat:"pl-mn", q:`Work it out.`, lines:[ansLine(`${pow4H(...A)}<span class="op">${op}</span>${pow4H(...C)}`)],
    fields:[num(ans, { neg:ans < 0 })],
    why:why(`${M(`${pow4H(...A)} = ${a}`)} and ${M(`${pow4H(...C)} = ${b}`)}, so it's ${M(`${a} ${op} ${b} = ${ans}`)}.`) });
}
/* a power typed (Spicy): 1/√7 as a power of 7 */
function gFPw(){
  const c = freshPick([[7, -1, 2, "inv"], [5, -2, 3, "inv"], [2, 3, 2, "root"], [3, 5, 2, "root"], [10, -1, 2, "inv"], [2, -2, 3, "inv"], [3, 4, 3, "root"]], "fpw");
  const [b, m, n] = c, N = Math.pow(b, Math.abs(m));
  const shown = m < 0 ? hf("1", RADH(thou(N), n), "sm") : RADH(thou(N), n);
  return item({ cat:"pl-form", q:`Write ${M(shown)} as a power of ${b}.`, lines:[`${QX(shown)}${EQ}@F0@`],
    fields:[pwF(pmPow(b, [m, n]), { pb:b, slips:[{ pm:pmPow(b, [-m, n]), msg:`Check the sign: ${m < 0 ? "1 over a root is below the ground, so the index is negative." : "it's above the ground, so the index is positive."}` }, { pm:pmPow(b, [n, Math.abs(m)]), msg:`Upside down: the root goes on the bottom of the index, the power on top.` }] })],
    why:why(`${M(`${RADH(thou(N), n)} = ${RADH(b + (Math.abs(m) === 1 ? "" : supH(Math.abs(m))), n)} = ${pow4H(b, Math.abs(m), n)}`)}${m < 0 ? `, and 1 over it is the mirror rung below the ground: ${M(pow4H(b, m, n))}` : ""}.`) });
}

/* =====================================================================
   THE PAPERS (10 questions; the order is the order they are asked in)
   ===================================================================== */
const PLANS = {
  form:{
    sweet:[["zero"], ["val"], ["val"], ["topow"], ["topow", 1], ["many"], ["change"], ["move"], ["cmp"], ["mis"]],
    mild:[["val"], ["val", 1], ["topow"], ["find"], ["many"], ["change"], ["two"], ["cmp"], ["mis"], ["back"]],
    medium:[["zero"], ["val"], ["val", 1], ["topow"], ["find"], ["change"], ["move"], ["cmp"], ["mis"], ["back"]],
    spicy:[["val"], ["topow2"], ["change"], ["many"], ["move"], ["cmp"], ["back"], ["back"], ["ctx"], ["mis"]]
  },
  frac:{
    sweet:[["means"], ["root"], ["root"], ["root"], ["mn"], ["mn"], ["fidx"], ["fidx"], ["frt"], ["fmis"]],
    mild:[["root"], ["mn"], ["mn"], ["fneg"], ["fneg"], ["frt"], ["fidx"], ["two"], ["fmis"], ["fback"]],
    medium:[["root"], ["mn"], ["fneg"], ["fneg"], ["frt"], ["fidx"], ["near"], ["fback"], ["two"], ["fmis"]],
    spicy:[["fneg"], ["mn"], ["fpw"], ["fpw"], ["fback"], ["fback"], ["frt"], ["combo"], ["fcmp"], ["fmis"]]
  }
};
const MIXP = {
  sweet:[["zero"], ["val"], ["topow"], ["many"], ["cmp"], ["means"], ["root"], ["mn"], ["fidx"], ["fmis"]],
  mild:[["val"], ["topow"], ["change"], ["two"], ["mis"], ["root"], ["mn"], ["fneg"], ["frt"], ["fback"]],
  medium:[["val"], ["find"], ["change"], ["move"], ["back"], ["mn"], ["fneg"], ["fidx"], ["near"], ["fmis"]],
  spicy:[["topow2"], ["change"], ["move"], ["cmp"], ["back"], ["fneg"], ["fpw"], ["fback"], ["combo"], ["fmis"]]
};
const GEN = {
  zero:lv => gZero(lv), val:(lv, x) => gVal(lv, !!x), topow:(lv, x) => gToPow(lv, !!x), topow2:() => gToPow2(), many:lv => gMany(lv), find:lv => gFind(lv),
  change:lv => gChange(lv), move:lv => gMove(lv), two:(lv, x, sc) => sc === "frac" || (sc === "mix" && atLeast(lv, "mild") && x === "f") ? gTwoWays(lv) : gTwo(lv),
  cmp:lv => gCmp(lv), mis:lv => gMis(lv), back:lv => gBack(lv), ctx:() => gCtx(),
  means:() => gMeans(), root:lv => gRoot(lv), mn:lv => gMN(lv), fneg:lv => gFNeg(lv), frt:lv => gFormRt(lv), fidx:lv => gFormIdx(lv), near:lv => gNear(lv),
  fback:lv => gFBack(lv), fmis:lv => gFMis(lv), fcmp:lv => gFCmp(lv), combo:() => gFCombo(), fpw:() => gFPw()
};
function buildPaper(lv){
  USED = new Set(); lastNames = [];
  const plan = CFG.scope === "mix" ? MIXP[lv] : PLANS[CFG.scope][lv];
  return plan.map(([k, x]) => GEN[k](lv, x, CFG.scope));
}

/* =====================================================================
   THE MODEL ON THE BOARD: load, step, draw (with the labels that would
   read off the answer hidden until the question is checked)
   ===================================================================== */
const onRequest = () => Q.levelKey === "medium";            /* Spicy has no model at all */
const gated = it => !!(it && it.mq && onRequest() && !it.settled && !it.modelOpen);
function limitStep(){
  if(!MQ || !MQ.mq) return 1;
  if(MQ.settled || MQ.stop === "last") return lastStep();
  const i = IDX[MQ.stop];
  return i == null ? 1 : i;
}
const VIEW = mq => mq.tab === 1 ? "The ladder" : mq.tab === 2 ? (mq.kind === "change" ? "Two ladders" : "Many ladders") : "Between the rungs";
function loadModel(it, force){
  if(MQ === it && !force) return;
  MQ = it; S.tw = null;
  if(!it || !it.mq){ S.q = null; S.R = null; ST = []; IDX = {}; return; }
  S.set.tab = it.mq.tab;
  S.q = it.mq; S.R = derive(it.mq); qKey++;
  tlKey = ""; G = null;
  buildSteps(); hintKey = "";
  S.step = clamp(it.mStep || 1, 1, limitStep()); S.pr = 1;
  $("viewTag").textContent = VIEW(it.mq);
}
/* the tool's renderBoard, with the quiz's mask between the frame and the drawing */
function renderBoardQ(){
  const svg = $("board");
  if(!S.q){ svg.textContent = ""; return; }
  geom();
  svg.setAttribute("viewBox", `0 0 ${G.W.toFixed(1)} ${G.H.toFixed(1)}`);
  svg.textContent = "";
  if(S.step === 0) return;
  let sp = frameSprites();
  if(MQ && MQ.maskF && !MQ.settled) sp = sp.map(MQ.maskF).filter(Boolean);
  sp.sort((a, b) => (a.z || 0) - (b.z || 0));
  const root = E("g", {}, svg);
  sp.forEach(o => drawSprite(root, o));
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
  renderBoardQ(); renderHint(); panelHead();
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
  if(busy && !raf) raf = requestAnimationFrame(loop);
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
function markNum(f, raw){
  if(empty(raw)) return { invalid:"Fill in every box." };
  const v = readInt(raw);
  if(v == null) return { invalid:f.neg ? "Type a whole number (it may be negative)." : "Type a whole number." };
  if(v === +f.ans) return { ok:true };
  const w = (f.wrongs || []).find(x => +x.v === v);
  if(w) return { ok:false, why:w.msg };
  if(v === -f.ans && f.ans) return { ok:false, why:"Check the sign." };
  return { ok:false };
}
/* a value: a fraction or a decimal */
function markVal(f, top, bot){
  const r = readVal(top, bot);
  if(r.err) return { invalid:PARSE_MSG[r.err] || PARSE_MSG.num };
  if(rvEq(r.v, f.ans)){
    if(r.frac && r.botNeg) return { nudge:"That's equal, but put the − on the top (or nowhere, when it's more than 0), not the bottom." };
    if(r.frac && !r.lowest) return { nudge:"That's equal, but the fraction isn't in simplest form: divide the top and the bottom by the same number." };
    if(f.want === "dec" && !r.dec && !(f.ans.q === 1n)) return { nudge:"That's equal: now write it as a decimal, as the question asks." };
    if(f.want === "frac" && r.dec) return { nudge:"That's equal: now write it as a fraction, as the question asks." };
    return { ok:true };
  }
  if(r.dec && f.ans.q !== 1n && !decOf({ p:f.ans.p < 0n ? -f.ans.p : f.ans.p, q:f.ans.q }) && Math.abs(rvNum(r.v) - rvNum(f.ans)) < 0.01)
    return { nudge:"That's close, but this fraction's decimal never ends: write it as a fraction." };
  const sl = (f.slips || []).find(o => rvEq(r.v, o.v));
  if(sl) return { ok:false, why:sl.msg };
  if(rvEq(r.v, { p:-f.ans.p, q:f.ans.q })) return { ok:false, why:"Check the sign: every value on the ladder is more than 0." };
  return { ok:false };
}
/* an index that may be a fraction */
function markFid(f, top, bot){
  const r = readFid(top, bot);
  if(r.err) return { invalid:PARSE_MSG[r.err] || PARSE_MSG.whole };
  const [a, b] = f.ans;
  if(r.e[0] * b === a * r.e[1]){
    if(r.botNeg) return { nudge:"That's equal, but put the − on the top of the fraction." };
    if(!r.lowest) return { nudge:"That's equal, but write the fraction in its lowest terms." };
    return { ok:true };
  }
  const sl = (f.slips || []).find(o => o.e[0] * r.e[1] === r.e[0] * o.e[1]);
  if(sl) return { ok:false, why:sl.msg };
  return { ok:false };
}
/* a root: ⁿ√N (the same value as one root with the smallest index is the answer; an equal one is a nudge) */
function markRt(f, idx, rad){
  const r = readRt(f.fixN ? "" : idx, rad);
  if(r.err) return { invalid:PARSE_MSG[r.err] || PARSE_MSG.whole };
  const A = f.ans;
  if(r.n === A.n && r.N === A.N) return { ok:true };
  if(r.N > 0 && pmEq(pmPow(r.N, [1, r.n]), pmPow(A.N, [1, A.n]))){
    const w = iroot(r.N, r.n);
    if(w) return { nudge:`That's equal to ${w}, a whole number: but the question asks for it in surd form.` };
    return { nudge:`That's equal, but use the ${ROOTW(A.n)} with a whole number under it: ${M(RADH("…", A.n))}.` };
  }
  const sl = (f.slips || []).find(o => o.n === r.n && o.N === r.N);
  if(sl) return { ok:false, why:sl.msg };
  return { ok:false };
}
/* a power typed in the maths box */
function markPw(f, raw, s){
  const r = readPw(raw);
  if(r.err) return { invalid:PARSE_MSG[r.err] || PARSE_MSG.read };
  const pm = pmPow(r.b, r.e);
  if(pmEq(pm, f.target)){
    if(f.pb && r.b !== f.pb) return { nudge:`That's equal, but the question asks for a power of ${f.pb}.` };
    if(f.neg && r.e[0] >= 0) return { nudge:"That's equal, but the question asks for a negative index." };
    if(!r.lowest && !r.whole) return { nudge:"That's equal, but write the fraction in the index in its lowest terms." };
    if(r.e[1] === 1 && r.e[0] === 1 && f.neg) return { nudge:"That's equal, but the question asks for a negative index." };
    if(f.other != null){
      const o = readPw(s.vals[s.fields[f.other].base]);
      if(!o.err && o.b === r.b) return { nudge:"Both are the same way: use a different base for the second one." };
    }
    return { ok:true };
  }
  const sl = (f.slips || []).find(o => o.pm && pmEq(o.pm, pm));
  if(sl) return { ok:false, why:sl.msg };
  if(f.pb && r.b !== f.pb) return { ok:false, why:`Use the base ${f.pb}, as the question asks.` };
  return { ok:false };
}
function markField(f, s){
  const v = s.vals, b = f.base;
  if(f.t === "num") return markNum(f, v[b]);
  if(f.t === "val") return markVal(f, v[b], v[b + 1]);
  if(f.t === "fid") return markFid(f, v[b], v[b + 1]);
  if(f.t === "rt") return markRt(f, v[b], v[b + 1]);
  return markPw(f, v[b], s);
}
function markStep(it, s){
  if(s.t === "fields"){
    const res = s.fields.map(f => markField(f, s));
    const inv = res.find(r => r.invalid); if(inv) return { invalid:inv.invalid };
    const nud = res.find(r => r.nudge); if(nud) return { nudge:nud.nudge };
    if(it.pairSwap && !res.every(r => r.ok) && s.fields.length === 2){
      const a = readInt(s.vals[s.fields[0].base]), b = readInt(s.vals[s.fields[1].base]);
      if(a === +s.fields[1].ans && b === +s.fields[0].ans) return { nudge:"Right numbers: write the smaller one first." };
    }
    const marks = res.map(r => !!r.ok), ok = marks.every(Boolean);
    const sl = res.map(r => r.why).find(Boolean);
    return { ok, marks, fix:ok ? null : (sl ? `${sl} ` : "") + s.why() };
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
    if(gated(it)) return setPrompt(`<span class="hIco" aria-hidden="true">${stacked() ? "↓" : "→"}</span><span>Stuck? You can ask for the ladder.</span>`, "hint");
    return setPrompt(`<span class="hIco" aria-hidden="true">${stacked() ? "↓" : "→"}</span><span>Use the ladder if it helps: press Show me.</span>`, "hint");
  }
  if(s.skipped) return setPrompt(`<b>Skipped.</b> ${s.why()}`, "bad");
  if(s.first) return setPrompt(`<b>✓ Right first time!</b>`, "good");
  if(s.last) return setPrompt(`<b>✓ Fixed — well done.</b>`, "fixed");
  if(s.nudgeText) return setPrompt(s.nudgeText, "warn");
  setPrompt(`<b>Not quite.</b> ${s.fixText || s.why()}`, "bad");
}
const markCls = (s, i) => s.marks ? (s.marks[i] ? " right" : " wrong") : "";
const RSV = `<svg class="rsv" viewBox="0 0 10 24" preserveAspectRatio="none" aria-hidden="true"><path d="M.6 14.5 2.6 13 5.4 22.5 9.6 .9"/></svg>`;
function fieldHTML(s, f, i){
  const locked = s.last || s.skipped, m = markCls(s, i), ro = locked ? " readonly" : "";
  const val0 = j => s.vals[j] == null ? "" : esc(s.vals[j]);
  const inp = (cls, j, ty, label, mode) => `<input class="cell ${cls}${m}" data-v="${j}" data-ty="${ty}" inputmode="${mode || "text"}" autocomplete="off" autocorrect="off" spellcheck="false" value="${val0(j)}"${ro} aria-label="${label}">`;
  const b = f.base;
  if(f.t === "num") return inp("ans", b, "num", "Your answer", f.neg ? "text" : "numeric");
  if(f.t === "val") return `<span class="fIn">${inp("vT", b, "vt", "The top of the answer (or a decimal)")}<span class="bar"></span>${inp("vB", b + 1, "vb", "The bottom of the answer, empty if it isn't a fraction", "numeric")}</span>`;
  if(f.t === "fid") return `<span class="fIn fi">${inp("fT", b, "ft", "The top of the index")}<span class="bar"></span>${inp("fB", b + 1, "fb", "The bottom of the index", "numeric")}</span>`;
  if(f.t === "rt") return `<span class="rtF">${f.fixN ? "" : `<span class="rtI">${inp("rI", b, "ri", "The small number on the root, empty for a square root", "numeric")}</span>`}${RSV}<span class="rtX">${inp("rN", b + 1, "rn", "The number under the root", "numeric")}</span></span>`;
  return `<span class="cell me pwI${m}${locked ? " ro" : ""}"><span class="meV" aria-hidden="true"></span><input class="meIn" data-v="${b}" data-ty="pw" type="text" autocomplete="off" autocorrect="off" autocapitalize="off" spellcheck="false" enterkeyhint="done"${locked ? ' readonly tabindex="-1"' : ""} aria-label="Your answer as a power. Type the base, then ^ to go up into the index, then the right arrow to come back down"></span>`;
}
const fill = (h, s) => h.replace(/@F(\d+)@/g, (_, j) => fieldHTML(s, s.fields[+j], +j));
function answerHTML(it, s){
  if(s.t === "mc"){
    const locked = s.last || s.skipped;
    return `<div class="mcList${it.mcRow ? " row" : ""}${it.mcMath ? " math" : ""}">` + s.opts.map((o, i) => {
      const st = s.marks && s.marks[i] != null ? (s.marks[i] ? " right" : " wrong") : "", show = locked && o.ok ? " right" : "";
      return `<button class="mcOpt${s.sel === i ? " on" : ""}${st || show}" type="button" data-opt="${i}"${locked ? " disabled" : ""}><span class="key">${"ABCD"[i]}</span><span class="mo">${o.h}</span></button>`;
    }).join("") + `</div>`;
  }
  let h = it.lines.map(L => `<div class="eqLine">${fill(L, s)}</div>`).join("");
  const locked = s.last || s.skipped;
  if(locked) return h;
  const ts = new Set(s.fields.map(f => f.t));
  if(ts.has("pw")){
    h += `<div class="preview" id="pv"></div>`;
    h += `<div class="keys"><button type="button" class="kb pw" data-ins="^" title="Up into the index (^)" aria-label="Up into the index">${PW_ICON}</button>`
      + `<button type="button" class="kb" data-ins="−" title="Minus">−</button><button type="button" class="kb" data-ins="/" title="A fraction in the index (/)" aria-label="Fraction">${FR_ICON}</button>`
      + `<span class="kbGap"></span><button type="button" class="kb mv" data-mv="-1" title="Left" aria-label="Move left">${ARROW_L}</button><button type="button" class="kb mv" data-mv="1" title="Right (back down from the index)" aria-label="Move right">${ARROW_R}</button></div>`;
    h += `<div class="typeHint"><kbd class="ui">^</kbd> goes up into the index, <kbd class="ui">→</kbd> comes back down: <span class="nw">2 ^ −5 is ${M(powH(2, -5, true))}</span>, and <span class="nw">8 ^ 2/3 is ${M(pow4H(8, 2, 3))}</span></div>`;
  }
  else if(ts.has("val")) h += `<div class="typeHint">A fraction: the top and the bottom. A whole number or a decimal: the top box only.</div>`;
  else if(ts.has("fid")) h += `<div class="typeHint">Type the top and the bottom of the fraction. A minus goes on the top.</div>`;
  else if(ts.has("rt")) h += `<div class="typeHint">${s.fields.some(f => !f.fixN) ? "Type the small number on the root (2 for a square root) and the number under it." : "Type the number under the root."}</div>`;
  else if(ts.has("num")) h += `<div class="typeHint">${s.fields.some(f => f.neg) ? "Type a whole number (it may be negative)." : "Type a whole number" + (s.fields.length > 1 ? " in each box." : ".")}</div>`;
  return h;
}
/* what is typed in the maths box, set out as maths */
function preview(){
  const pv = $("pv"); if(!pv) return;
  const it = cur(), s = it.steps[0];
  const f = s.fields.find(x => x.t === "pw"); if(!f) return;
  const parts = s.fields.filter(x => x.t === "pw").map(x => {
    const raw = s.vals[x.base];
    if(empty(raw)) return `<span class="pvE muted">…</span>`;
    const r = readPw(raw);
    if(r.err) return `<span class="pvE bad">${r.err === "empty" ? "…" : "?"}</span>`;
    return `<span class="pvE">${M(r.e[1] === 1 ? powH(r.b, r.e[0], true) : pow4H(r.b, r.e[0], r.e[1]))}</span>`;
  });
  pv.innerHTML = `<span class="pvL">Reads as</span>` + parts.join(`<span class="pvSep">and</span>`);
}
function paint(){
  const it = cur(); if(!it) return;
  loadModel(it);
  $("qCounter").textContent = `Question ${Q.i + 1} / ${Q.items.length}`;
  $("progressFill").style.width = (Q.items.filter(x => x.settled).length / Q.items.length * 100) + "%";
  const s = it.steps[0];
  let h = `<div class="qBody${s.t === "mc" ? " isMC" : ""}">`;
  if(it.q) h += `<div class="qText">${it.q}</div>`;
  if(it.working) h += `<div class="working">${it.working}</div>`;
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
  preview();
}
/* a line of maths stays on one row: it is set smaller until it fits (no smaller than 60%), and only then wraps */
function fitEqs(){
  $("qCard").querySelectorAll(".eqLine").forEach(el => {
    el.style.fontSize = ""; el.classList.add("one");
    const base = parseFloat(getComputedStyle(el).fontSize);
    let f = base, guard = 0;
    const over = () => el.scrollWidth > el.clientWidth + 1;
    while(over() && f > base * .6 && guard++ < 20){ f *= .95; el.style.fontSize = f + "px"; }
    if(over()) el.classList.remove("one");
  });
}
function bindCard(){
  const card = $("qCard"), it = cur(), s = it.steps[0];
  lastInput = card.querySelector("input[data-v]:not([readonly])");
  card.querySelectorAll("input[data-v]").forEach(inp => {
    const isBox = inp.classList.contains("meIn");
    if(isBox) makeBox(inp, s);
    inp.addEventListener("focus", () => { lastInput = inp; });
    if(!isBox) inp.addEventListener("input", () => { s.vals[+inp.dataset.v] = inp.value; inp.classList.remove("right", "wrong"); });
    inp.addEventListener("keydown", e => {
      if(e.key !== "Enter") return;
      e.preventDefault();
      if(s.last || s.skipped){ next(); return; }
      const allI = [...card.querySelectorAll("input[data-v]:not([readonly])")], k = allI.indexOf(inp);
      const nextEmpty = allI.slice(k + 1).find(x => empty(s.vals[+x.dataset.v]));
      if(nextEmpty && nextEmpty.dataset.ty !== "vb" && nextEmpty.dataset.ty !== "ri"){ nextEmpty.focus(); return; }
      check();
    });
  });
  const boxNow = () => { const inp = lastInput && !lastInput.readOnly && lastInput.dataset.ty === "pw" ? lastInput : card.querySelector("input[data-ty='pw']:not([readonly])"); return inp ? ME.get(inp) : null; };
  card.querySelectorAll("[data-ins], [data-mv]").forEach(b => {
    b.addEventListener("mousedown", e => e.preventDefault());
    b.addEventListener("click", () => {
      const bx = boxNow(); if(!bx) return;
      if(b.dataset.mv) bx.move(+b.dataset.mv); else bx.insert(b.dataset.ins);
      bx.focus(); bx.draw();
    });
  });
  card.querySelectorAll("[data-opt]").forEach(b => b.addEventListener("click", () => {
    s.sel = +b.dataset.opt;
    b.parentNode.querySelectorAll(".mcOpt").forEach(x => x.classList.toggle("on", x === b));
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
const CAT_NAMES = { "pl-zero":"The zero index", "pl-neg":"Negative indices", "pl-pow":"A number as a power", "pl-many":"One number, many bases",
  "pl-change":"Changing the base", "pl-move":"Up and down the ladder", "pl-cmp":"Which is bigger?", "pl-back":"Working backwards", "pl-ctx":"In context",
  "pl-mis":"Spot the mistake", "pl-root":"A root as an index", "pl-mn":"m over n", "pl-fneg":"Negative fractional indices", "pl-form":"Surd form and index form",
  "pl-near":"Between two whole numbers", "pl-two":"Two ways, one answer", "pl-fback":"Find the index", "pl-fmis":"Spot the mistake (fractional)" };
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
const TAGS = { form:`<span class="lvTag core">Core</span>`, frac:`<span class="lvTag path">Path</span>`, mix:`<span class="lvTag core">Core</span> <span class="lvTag path">Path</span>` };
const DESC = {
  form:{ sweet:`The ground rung (5⁰ = 1), 2⁻³ as a fraction, 1/8 and 0.01 as powers, 64 = 2⁶ so 64 = 4<sup>?</sup>, 4³ as a power of 2, up and down the ladder, which is bigger, spot the mistake. The ladder beside.`,
    mild:`Values below the ground (3⁻³, 10⁻³ as a decimal), 1/81 as a power of 3, 1/16 as a power of 2 and of 4, many bases, change the base, 2³ ÷ 2⁵, which is bigger, working backwards. The ladder beside.`,
    medium:`6 × 2⁰, values like 5⁻³, powers typed in, two bases below the ground, 4⁻³ as a power of 2, the value of 3⁻² × 3⁴, more rungs or a bigger base, find n. The ladder on request.`,
    spicy:`Two ways with a negative index, 16³ as a power of 8, 2⁴ × 4⁻³, the biggest of four, 27ⁿ = 9⁶, halving in context, spot the mistake. No ladder.` },
  frac:{ sweet:`What 8 to the power ⅓ means, roots like 9 to the power ½, 8 to the power ⅔, √7 and ∛5 as powers, 7 to the power ½ in surd form, spot the mistake. The ladder beside.`,
    mild:`Bigger roots, m over n, 9 to the power −½, surd form both ways, two ways (root first or power first), spot the mistake, find x. The ladder beside.`,
    medium:`16 to the power −¾, ⁴√8 as a power of 2, between two whole numbers, 4ˣ = 8, two ways, spot the mistake. The ladder on request.`,
    spicy:`1000 to the power −⅔, 81 to the power ¾, 1/√7 as a power of 7 typed in, 8ˣ = 1/4, two powers together, the biggest of four. No ladder.` },
  mix:{ sweet:`Five on index form and negative indices, five on fractional indices. The ladder beside.`,
    mild:`The same mix, a step harder. The ladder beside.`,
    medium:`Below the ground, change the base, roots, m over n and surd form. The ladder on request.`,
    spicy:`The hardest of both halves. No ladder.` }
};
const SUB = { form:"Ten questions on index form and the zero and negative indices.", frac:"Ten questions on fractional indices.", mix:"Ten questions on index form, negative indices and fractional indices." };
function buildLevelList(){
  $("lvlSub").innerHTML = `${SUB[CFG.scope]} At Sweet and Mild the <b>ladder</b> from the teaching tool is beside each question: press <b>Show me</b> to step through it. At Medium you can ask for it; at Spicy there is none. The answer stays hidden until you check.`;
  $("lvlList").innerHTML = ORDER.map(k => { const L0 = LEVELS[k];
    return `<button class="lvlRow ${k}" type="button" data-k="${k}"><span class="lvlIco">${L0.ico}</span><strong>${L0.name}</strong><span class="d">${TAGS[CFG.scope]} ${DESC[CFG.scope][k]}</span><span class="go">&rsaquo;</span></button>`; }).join("");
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
window.__PLQ__ = { S, Q, CFG, LEVELS, ORDER, PLANS, MIXP, GEN, buildPaper, startLevel, scores, finish, next, check, paint, markStep, markField,
  readVal, readFid, readRt, readPw, rv, rvEq, pmPow, pmEq, pmKey, pmOfRat, valOfRung, iroot, seqOf, textOf, derive, makeQ, okQ, qText, frameSprites,
  modelNext, modelBack, limitStep, HIDE, paintModel, modelTag, ME, loadModel,
  get ST(){ return ST; }, get IDX(){ return IDX; }, get MQ(){ return MQ; }, get G(){ return G; } };

})();
