/* =====================================================================
   COMPLETE THE SQUARE — STUDENT QUIZZES (2026-12-12)    built file: do not edit
   ---------------------------------------------------------------------
   Source: tools/complete-the-square-quiz/quiz-src.js + the teaching tool's
   maths, question makers, steps, scenes and board (tools/tool-shell/src/
   complete-the-square.html), joined by tools/complete-the-square-quiz/build.py.
   Fix the engine in the tool, then re-run build.py so the quiz draws exactly
   what the class saw.

   Three pages, one engine (window.CTQ.scope): Completed square form ·
   Solve by completing the square · Mixed. Each runs Sweet to Spicy.

   THE LADDER (the same on every page) is what the student is asked to do,
   and how much of the tool they keep:
     Sweet   positive areas only (the tool's default), even x terms, a = 1.
             One step of the method at a time, in boxes: halve, the corner,
             x² + 6x + 9 = (x + 3)², (x + 3)² = 25, x + 3 = ±5. The model is
             beside every question.
     Mild    still positive areas; the whole method in boxes, halves (odd b),
             spot the mistake, expand to check, the smallest value. Model beside.
     Medium  NEGATIVE EXAMPLES (the tool's switch): a negative x term, too few
             ones, a square that is negative. Answers typed: the completed
             square form, exact surds. The model on request (recorded).
     Spicy   a ≠ 1, the turning point, why it is always positive, working
             backwards, a rectangle's area; on Mixed, the proof of the
             quadratic formula and the discriminant. Model on request.

   The card on the left is ONE question and ONE answer. The panel on the
   right is the TEACHING TOOL'S BOARD for that question and nothing else,
   stopped before the step that would show the answer (Show me ▸ steps it).
   Once the question is checked the rest unlocks; a wrong first answer plays
   it to the answer. Questions whose picture would give the answer away
   (expand to check, a missing number) show it after the check.

   Marking: only the FIRST check scores; Check again lets them fix it; an
   empty or unreadable check, or a nudge (equal but not in completed square
   form, a decimal where an exact answer is wanted, a surd that isn't in its
   simplest form, a sign typed in a box with a ± button), is free; Next on an
   unanswered question counts as wrong. The tempting mistakes are named when
   they are made (b not halved, the corner not taken away again, the corner
   added to one side only, one answer instead of two, the sign in the bracket,
   a not divided out, a corner not multiplied by a). Nothing typed is saved.
   ===================================================================== */
(() => {
"use strict";
const CFG = Object.assign({ scope:"mix", tool:"complete-the-square-mixed-student-quiz", title:"Complete the Square: Mixed", short:"Mixed", mastery:"complete-the-square-mixed" }, window.CTQ || {});
const QUIZ_N = 10;
const $ = id => document.getElementById(id);
const NS = "http://www.w3.org/2000/svg";
const reduceMotion = !!(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches);
const rnd = (lo, hi) => lo + Math.floor(Math.random() * (hi - lo + 1));
const pick = a => a[Math.floor(Math.random() * a.length)];
const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
const lerp = (a, b, t) => a + (b - a) * t;
const ease = t => t < .5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
const seg = (p, a, b) => b <= a ? (p >= b ? 1 : 0) : clamp((p - a) / (b - a), 0, 1);
const gcd = (a, b) => { a = Math.abs(a); b = Math.abs(b); while(b){ [a, b] = [b, a % b]; } return a; };
const shuffle = a => { const r = a.slice(); for(let i = r.length - 1; i > 0; i--){ const j = Math.floor(Math.random() * (i + 1)); [r[i], r[j]] = [r[j], r[i]]; } return r; };
const esc = s => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

/* the model's state: the shape the teaching tool's board expects. The tool's settings that change the story are fixed here:
   no tempting-mistake step (they break the flow, Jeff 2026-12-11), no "another way" ending, the smallest value only when asked. */
const S = {
  step:1, pr:1, tw:null, q:null, speed:1, settle:0,
  V:{ x:4.2 },
  probe:{ on:false, V:null, draw:null }, drag:null, dragged:false, vary:null,
  rows:[], sel:-1,
  set:{ tab:1, nums:"any", lead:"1", ans:"mix", eq:"mix", miscon:false, minstep:false, bridge:false, neg:false, negMode:"take" }
};
let MQ = null;                       /* the item whose model is on the board */

/* =====================================================================
   THE TEACHING TOOL'S ENGINE (cut from the tool by build.py)
   ===================================================================== */
  /* =====================================================================
     TYPE. Letters are drawn as Word's equation editor draws them: from the
     math-italic alphabet when the font has it (MALPHA), else CSS italic.
     Maths is a plain string with two tokens:
       ⟨N¦D⟩   a fraction (N over D)
       √⟪R⟫    a square root with its vinculum over R
     (F() and R() write them). It is turned into HTML (MH), SVG (svgMath)
     or plain text (PT) at the last moment.
     ===================================================================== */
  function mathItalic(str){
    let out = "";
    for(const ch of String(str)){
      const c = ch.codePointAt(0);
      if(ch === "h") out += "ℎ";
      else if(c >= 97 && c <= 122) out += String.fromCodePoint(0x1D44E + c - 97);
      else out += ch;
    }
    return out;
  }
  const MATH_STACK = '"Cambria Math","STIX Two Math","Latin Modern Math","Asana Math",Cambria,"Palatino Linotype","Book Antiqua",Palatino,"Times New Roman",Georgia,serif';
  const MALPHA = (() => { try {
    const cx = document.createElement("canvas").getContext("2d"); cx.font = "100px " + MATH_STACK;
    const real = cx.measureText("\u{1D465}\u{1D44E}\u{1D44F}\u{1D450}").width, gone = cx.measureText("").width;
    const ok = real > 0 && gone > 0 && Math.abs(real - gone) > 1;
    if(ok) document.documentElement.classList.add("malpha");
    return ok;
  } catch(e){ return false; } })();
  const mi = l => MALPHA ? mathItalic(l) : l;
  const LV = l => `<i class="lv">${mi(l)}</i>`;
  const F = (n, d) => `⟨${n}¦${d}⟩`;
  const R = x => `√⟪${x}⟫`;
  const pw2 = s => /[⟨√]/.test(s) ? `(${s})²` : `${s}²`;
  /* parse the tokens into nodes: { t:"s", s } | { t:"f", n, d } | { t:"r", r } */
  function mparse(s){
    s = String(s);
    const out = []; let i = 0, buf = "";
    const flush = () => { if(buf){ out.push({ t:"s", s:buf }); buf = ""; } };
    const grab = (open, close, from) => { let d = 0; for(let j = from; j < s.length; j++){ if(s[j] === open) d++; else if(s[j] === close){ d--; if(d === 0) return j; } } return s.length; };
    while(i < s.length){
      const ch = s[i];
      if(ch === "⟨"){
        flush(); const j = grab("⟨", "⟩", i), body = s.slice(i + 1, j);
        let d = 0, cut = -1;
        for(let k = 0; k < body.length; k++){ const c = body[k]; if(c === "⟨" || c === "⟪") d++; else if(c === "⟩" || c === "⟫") d--; else if(c === "¦" && d === 0){ cut = k; break; } }
        out.push({ t:"f", n:mparse(cut < 0 ? body : body.slice(0, cut)), d:mparse(cut < 0 ? "" : body.slice(cut + 1)) });
        i = j + 1;
      } else if(ch === "√" && s[i + 1] === "⟪"){
        flush(); const j = grab("⟪", "⟫", i + 1);
        out.push({ t:"r", r:mparse(s.slice(i + 2, j)) });
        i = j + 1;
      } else { buf += ch; i++; }
    }
    flush();
    return out;
  }
  const esc0 = s => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  const RADSVG = `<svg class="rt" viewBox="0 0 10 20" preserveAspectRatio="none" aria-hidden="true"><path d="M0.6 11.2 L2.8 9.6 L5.4 18.6 L9.6 0.8" fill="none" stroke="currentColor" stroke-width="1.25" stroke-linejoin="round" stroke-linecap="round" vector-effect="non-scaling-stroke"/></svg>`;
  function mhNodes(ns){
    /* letters are pronumerals, but "or", "only" … are words: upright. Escape AFTER, or "&gt;" grows italic letters */
    return ns.map(n => n.t === "s" ? n.s.replace(/\b(or|and|only|when)\b|([a-z])|([&<>])/g, (m, w, l, e) => w ? `<span class="tw">${w}</span>` : l ? LV(l) : esc0(e))
      : n.t === "f" ? `<span class="fr"><span class="fn">${mhNodes(n.n)}</span><span class="fd">${mhNodes(n.d)}</span></span>`
      : `<span class="rad">${RADSVG}<span class="ri">${mhNodes(n.r)}</span></span>`).join("");
  }
  /* a maths string as HTML */
  const MH = s => mhNodes(mparse(s));
  const MX = s => `<span class="mx">${MH(s)}</span>`;
  /* as plain text: fractions (N)/(D), roots sqrt(R) */
  function ptNodes(ns){ return ns.map(n => n.t === "s" ? n.s : n.t === "f" ? `(${ptNodes(n.n)})/(${ptNodes(n.d)})` : `sqrt(${ptNodes(n.r)})`).join(""); }
  const PT = s => ptNodes(mparse(s));
  /* a rough width in ems (for fitting labels before drawing) */
  function emNodes(ns){
    return ns.reduce((w, n) => w + (n.t === "s" ? [...n.s].reduce((v, ch) => v + (ch === " " ? .26 : /[−+=×±]/.test(ch) ? .72 : /[()]/.test(ch) ? .36 : /[²³⁴]/.test(ch) ? .38 : .56), 0)
      : n.t === "f" ? Math.max(emNodes(n.n), emNodes(n.d)) * .74 + .2 : emNodes(n.r) + .62), 0);
  }
  const emW = s => emNodes(mparse(s));
  const hasTok = s => /[⟨⟪]/.test(String(s));
  /* SVG text segments of a run: [{t, it}] */
  function segsOf(s){
    const out = [];
    for(const ch of String(s)){
      const it = ch >= "a" && ch <= "z";
      const t = it ? mi(ch) : ch;
      const last = out[out.length - 1];
      if(last && last.it === it) last.t += t; else out.push({ t, it });
    }
    return out;
  }
  /* numbers: 10 000 (a thin space from five digits on), negatives with a real minus */
  function nfmt(n){
    const neg = n < 0, a = Math.abs(n);
    let s = String(Math.round(a * 1e9) / 1e9);
    if(a >= 10000 && Number.isInteger(a)) s = s.replace(/\B(?=(\d{3})+(?!\d))/g, " ");
    return (neg ? "−" : "") + s;
  }

  /* =====================================================================
     EXACT NUMBERS. A fraction is { n, d } with d > 0 and no common factor.
     A surd answer is written from p + q√r over a denominator.
     ===================================================================== */
  const Fr = (n, d) => { d = d == null ? 1 : d; if(d < 0){ n = -n; d = -d; } const g = gcd(n, d) || 1; return { n:n / g, d:d / g }; };
  const fA = (a, b) => Fr(a.n * b.d + b.n * a.d, a.d * b.d);
  const fS = (a, b) => Fr(a.n * b.d - b.n * a.d, a.d * b.d);
  const fM = (a, b) => Fr(a.n * b.n, a.d * b.d);
  const fD = (a, b) => Fr(a.n * b.d, a.d * b.n);
  const fN = a => Fr(-a.n, a.d);
  const fV = a => a.n / a.d;
  const fInt = a => a.d === 1;
  const fAbs = a => Fr(Math.abs(a.n), a.d);
  const fEq = (a, b) => a.n === b.n && a.d === b.d;
  /* written: 3, −5, ⟨5¦2⟩, −⟨21¦4⟩ */
  const fW = a => (a.n < 0 ? "−" : "") + (a.d === 1 ? nfmt(Math.abs(a.n)) : F(nfmt(Math.abs(a.n)), nfmt(a.d)));
  /* the square root of a fraction, if it is one */
  function fSqrt(a){
    if(a.n < 0) return null;
    const rn = Math.round(Math.sqrt(a.n)), rd = Math.round(Math.sqrt(a.d));
    return rn * rn === a.n && rd * rd === a.d ? Fr(rn, rd) : null;
  }
  /* √n = m√r with r square-free */
  function simpSurd(n){ let m = 1, r = n; for(let k = 2; k * k <= r; k++){ while(r % (k * k) === 0){ r /= k * k; m *= k; } } return { m, r }; }
  /* the side of a square of area k, as simple as it goes: 7/4 → √7/2, 8 → 2√2, 1/2 → √2/2 */
  function rootW(k){
    if(k.n < 0) return R(fW(k));
    const sq = fSqrt(k); if(sq) return fW(sq);
    const dd = Math.round(Math.sqrt(k.d)), sqd = dd * dd === k.d;
    const s = simpSurd(sqd ? k.n : k.n * k.d);
    let m = s.m, den = sqd ? dd : k.d;
    const g = gcd(m, den); m /= g; den /= g;
    const top = (m === 1 ? "" : nfmt(m)) + R(nfmt(s.r));
    return den === 1 ? top : F(top, nfmt(den));
  }
  /* "a sum of terms" written with real minus signs: ["x²", "−6x", "+4"] parts already signed */
  const joinS = parts => parts.filter(p => p !== "" && p != null).map((p, i) => i === 0 ? p : p.startsWith("−") ? " − " + p.slice(1) : " + " + p.replace(/^\+/, "")).join("");
  /* a coefficient in front of x: 1 → "", −1 → "−", 2 → "2" */
  const coefX = (c, v) => c === 1 ? v : c === -1 ? "−" + v : nfmt(c) + v;
  /* ax² + bx + c written */
  function quadW(a, b, c, letter){
    const x = letter || "x";
    return joinS([coefX(a, x + "²"), b ? coefX(b, x) : "", c ? nfmt(c) : ""]);
  }
  /* x + h, x − h with h a fraction */
  const xh = h => h.n === 0 ? "x" : `x ${h.n < 0 ? "−" : "+"} ${fW(fAbs(h))}`;
  /* a term with a fraction value, signed: + ⟨5¦4⟩ or − 3 */
  const sgnW = v => (v.n < 0 ? "− " : "+ ") + fW(fAbs(v));

  /* =====================================================================
     QUESTIONS.
       tab 1 (form):  ax² + bx + c  =  a(x + h)² + q          h = b/2a, q = c − b²/4a
       tab 2 (solve): ax² + bx + c = 0, or ax² + bx = d        → (x + h)² = k, k = h² − c/a
       tab 3 (proof): ax² + bx + c = 0, all letters
     The picture is always the monic inside: x² + Bx with B = b/a.
     q = { tab, a, b, c, form ("zero" | "move"), d (for move), B, h, h2, C, k, q, ... }
     ===================================================================== */
  function derive(q){
    q.B = Fr(q.b, q.a); q.C = Fr(q.c, q.a);
    q.h = fD(q.B, Fr(2)); q.h2 = fM(q.h, q.h);
    q.qv = fS(Fr(q.c), fM(Fr(q.a), q.h2));            /* form: a(x + h)² + q */
    q.qin = fS(q.C, q.h2);                              /* the inside: (x + h)² + qin */
    q.k = fS(q.h2, q.C);                                /* solve: (x + h)² = k */
    q.sq = q.k.n >= 0 ? fSqrt(q.k) : null;
    return q;
  }
  /* the solutions, written, and their values */
  function sols(q){
    const k = q.k;
    if(k.n < 0) return { n:0, w:[], v:[] };
    if(k.n === 0) return { n:1, w:[fW(fN(q.h))], v:[-fV(q.h)] };
    if(q.sq){
      const r1 = fS(q.sq, q.h), r2 = fS(fN(q.sq), q.h);
      return { n:2, w:[fW(r1), fW(r2)], v:[fV(r1), fV(r2)], rat:true };
    }
    /* x = −h ± √k, k = n/d with d a square (1 or 4 here: d from 4a²) */
    const dd = Math.round(Math.sqrt(k.d));
    const s = simpSurd(k.n * (dd * dd === k.d ? 1 : k.d)), den = dd * dd === k.d ? dd : k.d;
    /* −h = −B/2 = P/Q; write over a common denominator */
    const mh = fN(q.h), L = den * mh.d / gcd(den, mh.d);
    let P = mh.n * (L / mh.d), M = s.m * (L / den);
    const g = gcd(gcd(Math.abs(P), Math.abs(M)), L);
    P /= g; M /= g; const DD = L / g;
    const surd = (M === 1 ? "" : nfmt(M)) + R(nfmt(s.r));
    const top = P === 0 ? `±${surd}` : `${nfmt(P)} ± ${surd}`;
    const w = DD === 1 ? top : F(top, nfmt(DD));
    const val = Math.sqrt(fV(k));
    return { n:2, w:[w], v:[-fV(q.h) + val, -fV(q.h) - val], surd:true, P, M, r:s.r, D:DD };
  }

  /* random questions. lvl: Settings › Numbers ("even" b, or "any" b with halves), lead: "1" or "a" */
  function pickB(set){
    if(set.nums === "even") return pick([-1, 1]) * 2 * rnd(1, 7);
    let b; do { b = pick([-1, 1]) * rnd(1, 13); } while(b === 0);
    return b;
  }
  /* THE TWO WORKING TABS SHOW POSITIVE AREAS ONLY (Jeff, 2026-12-11): a positive x term, and enough ones to fill
     the corner (form), or a positive number on the right (solve). Anything else is a Negative example (tab 3 on screen). */
  function isPos(q){
    if(q.tab === 3) return true;
    if(q.b <= 0) return false;
    if(q.tab === 1) return q.c > 0 && fV(q.qv) >= -1e-9;       /* c ≥ a·h²: the corner comes out of the ones */
    return q.c < 0;                                            /* ax² + bx = d, d > 0 */
  }
  const classify = q => { q.neg = !isPos(q); return q; };
  function makeForm(set, neg){
    for(let tries = 0; tries < 300; tries++){
      const a = set.lead === "a" && Math.random() < .5 ? pick([2, 3, 2, 4, 5]) : 1;
      let B = Math.abs(pickB(set));
      if(neg && Math.random() < .75) B = -B;
      const h2 = B * B / 4, ah2 = a * h2;
      let c;
      if(!neg) c = Math.floor(ah2 + 1e-9) + rnd(1, 14);                     /* the corner, and a few ones over */
      else if(B > 0) c = rnd(-12, Math.max(1, Math.ceil(ah2 - 1e-9) - 1));   /* not enough ones: a zero pair */
      else c = pick([1, 1, 1, -1]) * rnd(1, Math.max(4, Math.min(40, Math.round(h2) + 9)));
      if(c === 0 || Math.abs(c - ah2) < .01) continue;                       /* a perfect square already: Special Products */
      const q = classify(derive({ tab:1, a, b:a * B, c, form:"zero" }));
      if(Math.abs(fV(q.qv)) > 99 || q.neg !== !!neg) continue;
      q.text = quadW(q.a, q.b, q.c);
      return q;
    }
    const q = classify(derive(neg ? { tab:1, a:1, b:-6, c:4, form:"zero" } : { tab:1, a:1, b:6, c:11, form:"zero" }));
    q.text = quadW(q.a, q.b, q.c); return q;
  }
  function makeSolve(set, neg){
    /* chosen once: a question thrown away below must not shift the mix. One answer and none only happen with negative areas. */
    const want = set.ans === "whole" ? "whole" : set.ans === "surd" ? pick(["whole", "surd", "surd"])
      : neg ? pick(["whole", "whole", "surd", "one", "none"]) : pick(["whole", "whole", "surd"]);
    for(let tries = 0; tries < 600; tries++){
      const a = set.lead === "a" && Math.random() < .5 ? pick([2, 3, 2, 4]) : 1;
      let B, C;
      if(want === "whole"){
        /* from the answers: (x − r1)(x − r2). Positive: one answer positive, the other more negative (b > 0, d > 0) */
        let r1, r2;
        if(!neg){ r1 = rnd(1, 9); r2 = -rnd(r1 + 1, 12); }
        else { r1 = pick([-1, 1]) * rnd(1, 9); r2 = pick([-1, 1]) * rnd(0, 9); }
        if(r1 === r2) continue;
        B = -(r1 + r2); C = r1 * r2;
        if(set.nums === "even" && B % 2) continue;
      } else if(want === "surd"){
        B = neg ? pickB(set) : Math.abs(pickB(set)); C = (neg ? pick([-1, 1]) : -1) * rnd(1, 20);
        const k = B * B / 4 - C; if(k <= 0) continue;
        if(fSqrt(Fr(B * B - 4 * C, 4))) continue;
      } else if(want === "one"){
        const r = (Math.random() < .75 ? 1 : -1) * rnd(1, 7); B = -2 * r; C = r * r;
      } else {
        B = pickB(set); C = Math.round(B * B / 4) + rnd(1, 9);
      }
      if(B === 0) continue;
      /* negative examples: mostly a negative x term */
      if(neg && B > 0 && want !== "none" && Math.random() < .55) continue;
      const form = set.eq === "mix" ? pick(["zero", "move"]) : set.eq;
      const q = classify(derive({ tab:2, a, b:a * B, c:a * C, form }));
      if(q.neg !== !!neg) continue;
      /* the picture is drawn at the answer, so the two sides have the same area: the answer must be a length that can be
         drawn. Both answers negative (b > 0, d < 0): no length can, and x stays free (Negative examples only). */
      if(q.k.n >= 0){
        const pin = pinX(q), Hh = Math.abs(fV(q.h)), m = Math.sqrt(fV(q.k)), least = Math.max(.6, .2 * Hh);
        if(pin == null){ if(!neg || q.h.n < 0) continue; }
        /* drawn at the answer, x (or the square x − h) must be big enough to see beside the strips */
        else if(q.h.n > 0 ? pin < least : q.k.n > 0 && m < least) continue;
      }
      q.text = form === "zero" || q.c === 0 ? `${quadW(q.a, q.b, q.c)} = 0` : `${quadW(q.a, q.b, 0)} = ${nfmt(-q.c)}`;
      if(q.c === 0) q.form = "zero";
      q.sol = sols(q);
      return q;
    }
    const q = classify(derive(neg ? { tab:2, a:1, b:-6, c:8, form:"zero", text:"x² − 6x + 8 = 0" } : { tab:2, a:1, b:6, c:-7, form:"zero", text:"x² + 6x − 7 = 0" }));
    q.sol = sols(q); return q;
  }
  const makeProof = () => ({ tab:3, text:"ax² + bx + c = 0", proof:true });

  /* tempting mistakes, as { kind, s (written), P (a function of x) } that is never the answer */
  function mistakeOf(q){ return null; }
  function mistakeOfOld(q){
    if(q.tab === 1){
      const a = q.a, h = q.h, A = a === 1 ? "" : nfmt(a);
      const kinds = ["forgot", "nohalf"];
      if(q.b < 0) kinds.push("sign");
      const kind = pick(kinds);
      const V = x => a * Math.pow(x + fV(h), 2) + fV(q.qv);
      if(kind === "forgot") return { kind, s:`${A}(${xh(h)})² ${sgnW(Fr(q.c))}`.replace(/\+ −/, "− "), f:x => a * Math.pow(x + fV(h), 2) + q.c };
      if(kind === "nohalf"){ const H = q.B, Q = fS(Fr(q.c), fM(Fr(a), fM(H, H))); return { kind, s:`${A}(${xh(H)})² ${sgnW(Q)}`, f:x => a * Math.pow(x + fV(H), 2) + fV(Q) }; }
      return { kind, s:`${A}(${xh(fN(h))})² ${sgnW(q.qv)}`, f:x => a * Math.pow(x - fV(h), 2) + fV(q.qv), V };
    }
    if(q.tab === 2){
      if(q.k.n > 0 && Math.random() < .55) return { kind:"oneroot" };
      if(q.C.n !== 0) return { kind:"oneside" };
      return { kind:"oneroot" };
    }
    return null;
  }

  /* =====================================================================
     YOUR OWN: x² + 6x + 4 (tab 1), x² + 6x − 7 = 0 or x² + 6x = 7 (tab 2).
     ===================================================================== */
  function polyX(src){
    /* one side: terms in x with whole-number coefficients → [a, b, c] */
    let s = src.replace(/\s+/g, "").replace(/[−–]/g, "-").replace(/\^2/g, "²").replace(/\*/g, "").replace(/×/g, "");
    if(!s) return { err:"Each side needs something on it." };
    if(/[^0-9x²+\-().]/.test(s)) return { err:"Use x, whole numbers, + and −, and ² (or ^2)." };
    if(/[().]/.test(s)) return { err:"Leave out brackets and decimals: type the quadratic itself, like x² + 6x + 4." };
    if(!/^[+-]/.test(s)) s = "+" + s;
    const terms = s.match(/[+-][^+-]*/g) || [];
    const out = [0, 0, 0];
    for(const t of terms){
      const m = t.match(/^([+-])(\d*)(x²|x)?$/);
      if(!m || (m[2] === "" && !m[3])) return { err:`"${t.replace(/^\+/, "")}" isn't a term I can read: write terms like 3x², −6x or 4.` };
      const n = (m[1] === "-" ? -1 : 1) * (m[2] === "" ? 1 : +m[2]);
      out[m[3] === "x²" ? 0 : m[3] === "x" ? 1 : 2] += n;
    }
    return { v:out };
  }
  function parseOwn(src){
    const raw = String(src || "").trim();
    if(!raw) return { err:"Type a quadratic, like x² + 6x + 4, or an equation, like x² + 6x − 7 = 0." };
    const sides = raw.split("=");
    if(sides.length > 2) return { err:"One equals sign at most." };
    const L = polyX(sides[0]); if(L.err) return L;
    let v = L.v;
    if(sides.length === 2){ const Rr = polyX(sides[1]); if(Rr.err) return Rr; v = v.map((x, i) => x - Rr.v[i]); }
    let [a, b, c] = v;
    const eq = sides.length === 2;
    if(a === 0) return { err:"There's no x² term, so there's no square to complete." };
    if(a < 0){ if(!eq) return { err:"Take out −1 first: −(x² …). Then complete the square inside." }; a = -a; b = -b; c = -c; }
    if(b === 0) return { err:`There's no x term to halve: ${coefX(a, "x²")} ${c < 0 ? "−" : "+"} ${Math.abs(c)} is already a square plus a number.` };
    if(a > 9 || Math.abs(b) > 60 || Math.abs(c) > 999) return { err:"Keep the numbers smaller (up to 9x², 60x and 999) so the picture can show them." };
    if(b % a) return { err:`Take ${a} out of the x terms: ${b}x isn't a whole number of ${a}x's, so try ${a}x² + ${b - (b % a)}x + … or ${a}x² + ${b - (b % a) + (b > 0 ? a : -a)}x + ….` };
    if(!eq){
      const q = classify(derive({ tab:1, a, b, c, form:"zero", own:true }));
      q.text = quadW(a, b, c);
      return { q };
    }
    const rightOnly = sides[1].trim() && polyX(sides[1]).v.every((x, i) => i === 2 || x === 0) && polyX(sides[0]).v[2] === 0;
    const q = classify(derive({ tab:2, a, b, c, form:rightOnly ? "move" : "zero", own:true }));
    q.text = q.form === "move" ? `${quadW(a, b, 0)} = ${nfmt(-c)}` : `${quadW(a, b, c)} = 0`;
    q.sol = sols(q);
    return { q };
  }


  /* =====================================================================
     NAMES used in the words and the working
     ===================================================================== */
  const W = {};       /* filled per question by names() */
  function names(){
    const q = S.q;
    for(const k in W) delete W[k];
    if(q.tab === 3){
      Object.assign(W, { x:"x", B:F("b", "a"), hB:F("b", "2a"), h2:`(${F("b", "2a")})²`, xh:`x + ${F("b", "2a")}`, C:F("c", "a") });
      return;
    }
    const h = q.h, H = fAbs(h), up = h.n > 0;
    W.a = q.a; W.A = q.a === 1 ? "" : nfmt(q.a);
    W.B = fW(fAbs(q.B)); W.Bx = coefXf(fAbs(q.B)); W.H = fW(H); W.Hx = coefXf(H);
    W.h2 = fW(q.h2); W.sgn = up ? "+" : "−";
    W.Hp = hasTok(W.H) ? `(${W.H})` : W.H;           /* (3/2)², not 3/2² */
    W.xh = xh(h);
    W.sq = `(${xh(h)})²`;
    W.inner = `x² ${up ? "+" : "−"} ${W.Bx}`;
  }
  /* a fraction coefficient of x: 3x, ⟨5¦2⟩x, x */
  function coefXf(f){ return f.n === f.d ? "x" : fW(f) + "x"; }
  const Tsgn = (v, s) => (v.n < 0 ? "− " : "+ ") + s;

  /* =====================================================================
     THE STEPS. Each is { id, t, tip, btn, dur }.
     ===================================================================== */
  let ST = [], IDX = {};
  function stepIds(){
    const q = S.q, set = S.set, mis = set.miscon && q.mis ? ["mis"] : [];
    if(q.tab === 1){
      const out = ["card"];
      if(q.a !== 1) out.push("out");
      out.push("pieces", "halve", "L", "corner", "add", "read");
      /* with negative areas the corner is a zero pair (+ h² − h²), multiplied back and met by the ones; with positive
         areas it comes out of the ones, and (a = 1) the square read is the answer */
      if(q.neg){ if(q.a !== 1) out.push("back"); out.push("left"); }
      else if(q.a !== 1) out.push("left");
      out.push(...mis);
      if(set.minstep) out.push("min");
      return out;
    }
    if(q.tab === 2){
      const out = ["card"];
      if(q.a !== 1) out.push("div");
      if(q.C.n !== 0 && q.form === "zero") out.push("move");
      out.push("pieces", "halve", "L", "corner", "add", "read");
      const k = q.k;
      const misT = mis.filter(() => k.n > 0 || q.mis.kind === "oneside");
      if(k.n < 0) out.push("none", ...misT);
      else if(k.n === 0) out.push("zero", ...misT);
      else {
        /* the tempting mistake straight after the answer it is about; then another way */
        out.push("root", "solve", ...misT);
        if(set.bridge && q.sq) out.push("dos1", "dos2", "dos3");
      }
      if(q.sol.rat || k.n === 0) out.push("check");
      return out;
    }
    return ["card", "move", "div", "pieces", "halve", "L", "corner", "add", "read", "one", "root", "formula", "disc"];
  }
  function stepText(sid){
    const q = S.q;
    let t = "", tip = "", btn = "Next", dur = 2000;
    if(q.tab === 3) return proofText(sid);
    const up = q.h.n > 0, eq = q.tab === 2, pm = pieceMode(), pos = !q.neg;
    const side = eq ? " on the left" : "";
    const ah2 = fW(fM(Fr(q.a), q.h2));
    switch(sid){
      case "card": t = "The question"; break;
      case "out":
        t = `Take ${q.a} out of the x terms`;
        tip = `${MX(`${quadW(q.a, q.b, 0)} = ${q.a}(${W.inner})`)}. Complete the square inside the bracket; the ${MX(nfmt(q.c).replace(/^(\d)/, "+ $1").replace(/^−/, "− "))} waits outside.`;
        btn = "Take it out"; break;
      case "div":
        t = `Divide by ${q.a}`;
        tip = `A square needs one ${MX("x²")}, so divide every term by ${MX(nfmt(q.a))}: ${MX(`${W.inner} ${Tsgn(q.C, fW(fAbs(q.C)))} = 0`)}.`;
        btn = "Divide"; break;
      case "move": {
        const d = fN(q.C);
        t = "Move the number";
        tip = `${d.n > 0 ? "Add" : "Take"} ${MX(fW(fAbs(d)))} ${d.n > 0 ? "to" : "from"} both sides: ${MX(`${W.inner} = ${fW(d)}`)}. The ${MX("x")} terms make the shape; the number waits on the right.`;
        btn = "Move it"; break;
      }
      case "pieces":
        t = "The pieces";
        tip = up ? `${MX("x²")} is a square of side ${MX("x")}; ${MX(W.Bx)} is a strip ${MX("x")} long and ${MX(W.B)} wide.`
          : pm ? `${MX("x²")} is a square of side ${MX("x")}; ${MX("−" + W.Bx)} is a strip ${MX("x")} long and ${MX(W.B)} wide, a negative area.`
          : `${MX("x²")} is a square of side ${MX("x")}; ${MX("−" + W.Bx)} is a strip ${MX(W.B)} wide, taken away.`;
        if(eq) tip += ` On the right, ${MX(fW(fN(q.C)))}.`;
        else if(q.a === 1) tip += ` ${MX(nfmt(q.c))} is ${Math.abs(q.c)} one${Math.abs(q.c) === 1 ? "" : "s"}${q.c < 0 ? (pm ? ", negative" : ", taken away") : ""}.`;
        btn = "The pieces"; dur = 2200; break;
      case "halve":
        t = "Halve the strip";
        tip = `Cut ${MX((up ? "" : "−") + W.Bx)} down the middle: ${MX((up ? "" : "−") + W.Hx)} and ${MX((up ? "" : "−") + W.Hx)}. Half of ${MX(W.B)} is ${MX(W.H)}.`;
        btn = "Halve it"; dur = 1800; break;
      case "L":
        if(up){ t = "Make an L"; tip = `Put one ${MX(W.Hx)} on the right of the square and turn the other under it${side}: nearly a square of side ${MX(W.xh)}.`; btn = "Make the L"; }
        else if(pm){ t = "Make an L"; tip = `Put one ${MX("−" + W.Hx)} on the right of the square and turn the other under it${side}. Each side is ${MX(`x + (−${W.H})`)}: ${MX(W.xh)}.`; btn = "Make the L"; }
        else { t = "Take the strips away"; tip = `Take one ${MX(W.Hx)} off the right of the square and one off the bottom. In the top corner is a square of side ${MX(W.xh)}.`; btn = "Take them away"; }
        dur = 2600; break;
      case "corner":
        if(up){ t = "The missing corner"; tip = `The corner is ${MX(W.H)} by ${MX(W.H)}: ${MX(W.sq)} needs ${MX(`${W.Hp}² = ${W.h2}`)} more. It is the same ${MX(W.h2)} whatever ${MX("x")} is.`; }
        else if(pm){ t = "The missing corner"; tip = `The corner is ${MX("−" + W.H)} by ${MX("−" + W.H)}: ${MX(`(−${W.H})² = ${W.h2}`)}. A negative times a negative is positive, so ${MX(W.sq)} needs ${MX("+" + W.h2)} more.`; }
        else { t = "Taken away twice"; tip = `The ${MX(W.H)} by ${MX(W.H)} corner was in both strips, so it has been taken away twice. ${MX(W.sq)} takes it away only once: it needs ${MX(W.h2)} back.`; }
        btn = "The corner"; dur = 1800; break;
      case "add":
        if(eq){ t = `Add ${PTs(W.h2)} to both sides`; tip = `Fill the corner with ${MX(W.h2)}, and add ${MX(W.h2)} on the right too, so the two sides stay equal: ${MX(`${fW(fN(q.C))} + ${W.h2} = ${fW(q.k)}`)}.`; }
        else if(pos && q.a === 1){ t = "Fill the corner from the ones"; tip = `Move ${MX(W.h2)} of the ${MX(nfmt(q.c))} ones into the ${MX(W.H)} by ${MX(W.H)} corner. ${MX(`${nfmt(q.c)} − ${W.h2} = ${fW(q.qv)}`)} ${q.qv.n === q.qv.d ? "one is" : "are"} left.`; }
        else if(pos){ t = "Fill the corner from the number outside"; tip = `The corner ${MX(W.h2)} is inside the bracket, so it takes ${MX(`${q.a} × ${W.h2} = ${ah2}`)} of the ${MX(nfmt(q.c))} outside: ${MX(`${nfmt(q.c)} − ${ah2}`)}.`; }
        else { const fill = up || pm; t = fill ? `Add ${PTs(W.h2)}, and take ${PTs(W.h2)} away` : `Give the corner back`; tip = `${fill ? "Fill the corner with" : "Add"} ${MX(W.h2)}${fill ? "" : " to give the corner back"}, and take ${MX(W.h2)} away beside it so the value doesn't change: ${MX(`+ ${W.h2} − ${W.h2}`)} is a zero pair.`; }
        btn = "Fill the corner"; dur = 2600; break;
      case "read":
        t = eq ? "Two squares" : "Read the square";
        if(!eq && pos && q.a === 1) tip = `${MX(`${W.inner} + ${W.h2}`)} is the square of side ${MX(W.xh)}, so ${MX(`${q.text} = ${W.sq}${q.qv.n ? " " + sgnW(q.qv) : ""}`)}: ${q.qv.n ? `${MX(fW(q.qv))} more than a square.` : "exactly a square."}`;
        else if(!eq) tip = `${MX(`${W.inner} + ${W.h2}`)} is the square of side ${MX(W.xh)}: ${MX(W.sq)}.`;
        else {
          tip = `The left is ${MX(W.sq)}.`;
          if(q.k.n < 0) tip += ` The right is ${MX(fW(q.k))}: taken away, less than nothing.`;
          else if(q.k.n === 0) tip += ` The right is ${MX("0")}.`;
          else if(q.sq) tip += ` The right is ${MX(fW(q.k))} = ${MX(`${pw2(fW(q.sq))}`)}: a square too.`;
          else tip += ` The right is ${MX(fW(q.k))}: not a square number, but it is the area of a square of side ${MX(rootW(q.k))}.`;
        }
        btn = "Read it"; dur = 2400; break;
      case "back":
        t = "Multiply back";
        tip = `${MX(`${q.a}[${W.sq} − ${W.h2}] = ${q.a}${W.sq} − ${fW(fM(Fr(q.a), q.h2))}`)}.`;
        btn = "Multiply"; break;
      case "left": {
        const qv = q.qv;
        t = "What's left";
        const parts = pos ? MX(`${nfmt(q.c)} − ${ah2} = ${fW(qv)}`) : q.a === 1 ? `${MX(`−${W.h2} ${sgnW(Fr(q.c))} = ${fW(qv)}`)}` : `${MX(`−${fW(fM(Fr(q.a), q.h2))} ${sgnW(Fr(q.c))} = ${fW(qv)}`)}`;
        const ans = `${W.A}${W.sq}${qv.n ? " " + sgnW(qv) : ""}`;
        tip = `${parts.replace(/\+ −/, "− ")}. So ${MX(`${q.text} = ${ans}`)}` + (qv.n < 0 ? `: ${MX(fW(fAbs(qv)))} short of ${q.a === 1 ? "a square" : `${q.a} squares`}.` : qv.n > 0 ? `: ${MX(fW(qv))} more than ${q.a === 1 ? "a square" : `${q.a} squares`}.` : ": exactly a square.");
        btn = "What's left"; dur = 2400; break;
      }
      case "mis": ({ t, tip } = misText()); btn = "The mistake"; dur = 1800; break;
      case "min": {
        const qv = q.qv, x0 = fW(fN(q.h));
        t = "The smallest value";
        tip = `A square is never negative, so ${MX(`${W.A}${W.sq}`)} is never less than ${MX("0")} and ${MX(q.text)} is never less than ${MX(fW(qv))}. It is ${MX(fW(qv))} when ${MX(`${W.xh} = 0`)}: ${MX(`x = ${x0}`)}. Drag the side down to nothing.`;
        btn = "Smallest value"; dur = 2600; break;
      }
      case "root":
        t = "Equal squares, equal sides";
        tip = q.sq ? `${MX(`${W.sq} = ${fW(q.k)}`)}, so ${MX(`${W.xh} = ${fW(q.sq)}`)}. But ${MX(`(−${fW(q.sq)})² = ${fW(q.k)}`)} too, so ${MX(`${W.xh} = −${fW(q.sq)}`)} is the other answer.`
          : `The sides match: ${MX(`${W.xh} = ${rootW(q.k)}`)}, or ${MX(`${W.xh} = −${rootW(q.k)}`)}, since a negative squared is positive too: ${MX(`${W.xh} = ±${rootW(q.k)}`)}.`;
        btn = "Square root"; dur = 2400; break;
      case "solve":
        t = "Solve";
        tip = q.sq ? `${MX(`${W.xh} = ${fW(q.sq)}`)} gives ${MX(`x = ${q.sol.w[0]}`)}; ${MX(`${W.xh} = −${fW(q.sq)}`)} gives ${MX(`x = ${q.sol.w[1]}`)}.`
          : `Take ${MX((up ? "" : "−") + W.H)} from both sides: ${MX(`x = ${q.sol.w[0]}`)}. Two answers, one for + and one for −.`;
        btn = "Solve"; break;
      case "zero":
        t = "One answer";
        tip = `A square of area ${MX("0")} has side ${MX("0")}: ${MX(`${W.xh} = 0`)}, so ${MX(`x = ${q.sol.w[0]}`)}. Just one answer.`;
        btn = "Solve"; break;
      case "none":
        t = "No real solutions";
        tip = `${MX(`${W.sq} = ${fW(q.k)}`)}: a square can't have a negative area, and no real number squared is negative. No real solutions.`;
        btn = "Solve"; break;
      case "dos1": {
        t = "Another way: a square take a square";
        tip = `${MX(`${W.sq} − ${pw2(fW(q.sq))} = 0`)}: take the ${MX(fW(q.sq))} by ${MX(fW(q.sq))} square out of the corner. A difference of two squares.`;
        btn = "Another way"; dur = 2400; break;
      }
      case "dos2": {
        t = "Cut and turn";
        tip = `The L cuts and turns into a rectangle ${MX(`${W.xh} + ${fW(q.sq)}`)} by ${MX(`${W.xh} − ${fW(q.sq)}`)}: ${MX(dosFact(q) + " = 0")}.`;
        btn = "Cut and turn"; dur = 3000; break;
      }
      case "dos3":
        t = "The same answers";
        tip = `A product is ${MX("0")} only when a factor is ${MX("0")}: ${MX(`x = ${q.sol.w[1]}`)} or ${MX(`x = ${q.sol.w[0]}`)}, as before ✓.`;
        btn = "Read it"; break;
      case "check": {
        t = "Check";
        tip = "Put each answer back in: " + q.sol.v.map(v => MX(subCheck(q, v))).join(" and ") + ".";
        btn = "Check"; break;
      }
    }
    return { id:sid, t, tip, btn, dur };
  }
  const PTs = s => PT(s).replace(/\((\d+)\)\/\((\d+)\)/g, "$1/$2");
  /* (x + 3 + 4)(x + 3 − 4) → (x + 7)(x − 1) */
  function dosFact(q){
    const r1 = fA(q.h, q.sq), r2 = fS(q.h, q.sq);
    return `(${xh(r1)})(${xh(r2)})`;
  }
  /* the check: 1² + 6 × 1 − 7 = 0 */
  function subCheck(q, v){
    let f = Fr(Math.round(v), 1);
    for(let d = 1; d <= 24; d++){ const n = Math.round(v * d); if(Math.abs(n / d - v) < 1e-9){ f = Fr(n, d); break; } }
    const vw = fW(f), vb = f.n < 0 || f.d > 1 ? `(${vw})` : vw;
    const t1 = q.a === 1 ? `${vb}²` : `${q.a} × ${vb}²`;
    const t2 = `${nfmt(Math.abs(q.b))} × ${vb}`;
    /* back into the equation as it was asked */
    if(q.form === "move") return `${t1} ${q.b < 0 ? "−" : "+"} ${t2} = ${nfmt(-q.c)} ✓`;
    return `${t1} ${q.b < 0 ? "−" : "+"} ${t2}${q.c ? ` ${q.c < 0 ? "−" : "+"} ${nfmt(Math.abs(q.c))}` : ""} = 0 ✓`;
  }
  function misText(){
    const q = S.q, m = q.mis;
    if(q.tab === 1){
      const ah2 = fW(fM(Fr(q.a), q.h2));
      if(m.kind === "forgot" && !q.neg) return { t:"A tempting mistake", tip:q.a === 1 ? `${MX(m.s)}? The ${MX(W.h2)} in the corner came out of the ${MX(nfmt(q.c))} ones: only ${MX(fW(q.qv))} ${q.qv.n === q.qv.d ? "is" : "are"} left.`
        : `${MX(m.s)}? The corner is inside the bracket: it used ${MX(`${q.a} × ${W.h2} = ${ah2}`)} of the ${MX(nfmt(q.c))}, so ${MX(fW(q.qv))} is left.` };
      if(m.kind === "forgot") return { t:"A tempting mistake", tip:`${MX(m.s)}? The ${MX(W.h2)} was added to fill the corner but never taken away: that is ${MX(q.a === 1 ? W.h2 : ah2)} too much.` };
      if(m.kind === "nohalf") return { t:"A tempting mistake", tip:`${MX(m.s)}? Without halving, the strips are ${MX(W.B)} wide, and ${MX(`(${xh(q.B)})²`)} has ${MX(coefXf(fAbs(fM(Fr(2), q.B))))}, not ${MX(W.Bx)}.` };
      if(pieceMode()) return { t:"A tempting mistake", tip:`${MX(m.s)}? ${MX(`(${xh(fN(q.h))})²`)} has ${MX("+" + W.Bx)}: positive strips. These strips are negative, so the side is ${MX(`x + (−${W.H})`)}: ${MX(W.sq)}.` };
      return { t:"A tempting mistake", tip:`${MX(m.s)}? ${MX(`(${xh(fN(q.h))})²`)} has ${MX("+" + W.Bx)}. Taking strips away gives ${MX(W.sq)}.` };
    }
    if(m.kind === "oneroot") return { t:"A tempting mistake", tip:`${MX(`x = ${q.sol.w.length > 1 ? q.sol.w[0] : q.sol.w[0].replace(" ± ", " + ")}`)} only? A negative squared is positive too, so there are two answers.` };
    return { t:"A tempting mistake", tip:`${MX(`${W.inner} + ${W.h2} = ${fW(fN(q.C))}`)}? Adding ${MX(W.h2)} to one side only breaks the balance: the right needs ${MX("+ " + W.h2)} too.` };
  }
  function proofText(sid){
    let t = "", tip = "", btn = "Next", dur = 2000;
    const BA = F("b", "a"), B2 = F("b", "2a"), CA = F("c", "a");
    switch(sid){
      case "card": t = "The question"; break;
      case "move": t = "Take c across"; tip = `Subtract ${MX("c")} from both sides: ${MX("ax² + bx = −c")}.`; btn = "Move c"; break;
      case "div": t = "Divide by a"; tip = `A square needs one ${MX("x²")}, so divide every term by ${MX("a")}: ${MX(`x² + ${BA}x = −${CA}`)}.`; btn = "Divide"; break;
      case "pieces": t = "The pieces"; tip = `${MX("x²")} and a strip ${MX(`${BA}x`)}, ${MX(BA)} wide. On the right, ${MX(`−${CA}`)}.`; btn = "The pieces"; dur = 2200; break;
      case "halve": t = "Halve the strip"; tip = `${MX(`${BA}x`)} is two strips ${MX(`${B2}x`)}: half of ${MX(BA)} is ${MX(B2)}.`; btn = "Halve it"; dur = 1800; break;
      case "L": t = "Make an L"; tip = `One strip on the right, one turned under: nearly a square of side ${MX(`x + ${B2}`)}.`; btn = "Make the L"; dur = 2600; break;
      case "corner": t = "The missing corner"; tip = `The corner is ${MX(B2)} by ${MX(B2)}: it needs ${MX(`(${B2})²`)}.`; btn = "The corner"; dur = 1800; break;
      case "add": t = "Add the corner to both sides"; tip = `${MX(`x² + ${BA}x + (${B2})² = (${B2})² − ${CA}`)}.`; btn = "Fill the corner"; dur = 2600; break;
      case "read": t = "Read the square"; tip = `${MX(`(x + ${B2})² = ${F("b²", "4a²")} − ${CA}`)}.`; btn = "Read it"; dur = 2400; break;
      case "one": t = "One fraction"; tip = `Over ${MX("4a²")}: ${MX(`${F("b²", "4a²")} − ${F("4ac", "4a²")} = ${F("b² − 4ac", "4a²")}`)}.`; btn = "Simplify"; dur = 2200; break;
      case "root": t = "Square root both sides"; tip = `${MX(`x + ${B2} = ±${F(R("b² − 4ac"), "2a")}`)}: the side of the square on the right. ${MX(`${R("4a²")} = 2a`)}.`; btn = "Square root"; dur = 2400; break;
      case "formula": t = "The quadratic formula"; tip = `Take ${MX(B2)} from both sides: ${MX(`x = ${F(`−b ± ${R("b² − 4ac")}`, "2a")}`)}.`; btn = "The formula"; dur = 2000; break;
      case "disc": t = "The discriminant"; tip = `${MX("b² − 4ac")} decides it. Positive: a real square, two answers. ${MX("0")}: a square of side ${MX("0")}, one answer. Negative: no square has a negative area, no real answers.`; btn = "Discriminant"; dur = 4200; break;
    }
    return { id:sid, t, tip, btn, dur };
  }
  function buildSteps(){
    names();
    ST = stepIds().map(stepText);
    IDX = {}; ST.forEach((s, i) => { if(IDX[s.id] == null) IDX[s.id] = i; });
  }
  const lastStep = () => ST.length - 1;
  const stepId = k => ST[k] ? ST[k].id : "card";
  const atLeast = sid => IDX[sid] != null && S.step >= IDX[sid];
  /* the step at which the answer is on the board */
  const ansStepId = () => { const q = S.q; if(q.tab === 1) return IDX.left != null ? "left" : "read"; if(q.tab === 3) return "formula"; return q.k.n < 0 ? "none" : q.k.n === 0 ? "zero" : "solve"; };


  /* =====================================================================
     LENGTHS. x is a length that can be any size: dragged or varied.
     H is half the strip (|b|/2a), drawn to the same scale as x, so the
     corner is H by H whatever x is. The proof draws b/a at a made-up size.
     AN EQUATION'S TWO SIDES ARE DRAWN WITH THE SAME AREA, AT EVERY STEP (Jeff,
     2026-12-10): in the proof −c/a is drawn as big as x² + (b/a)x for the x on
     the board (so it follows x when x is dragged: c is any number); in Solve x
     is drawn at the answer (pinX), so the L has exactly the area of the tiles.
     ===================================================================== */
  const isUp = () => S.q.tab === 3 || S.q.h.n > 0;                 /* the sign: x + h */
  /* Negative examples, "Negative pieces": a negative x term drawn as negative strips joined on OUTSIDE the square (the
     corner, negative times negative, is positive) instead of strips taken away inside it (Jeff, 2026-12-11) */
  const pieceMode = () => !!(S.q && S.q.neg && S.q.tab !== 3 && S.q.h.n < 0 && S.set.negMode === "pieces");
  const upG = () => isUp() || pieceMode();                          /* the shape: strips outside the square */
  const Hnum = () => S.q.tab === 3 ? 1.25 : Math.abs(fV(S.q.h));
  /* Solve: the length x that makes the two sides equal (the larger positive answer), or null when no length can.
     Then x is fixed: no handle, no Vary (the picture would stop being true). */
  function pinX(q){
    if(!q || q.tab !== 2 || q.k.n < 0) return null;
    const H = Math.abs(fV(q.h)), m = Math.sqrt(fV(q.k));
    if(q.h.n > 0){ const r = m - H; return r >= .1 ? r : null; }
    return H + m;                               /* x − h may be 0: one answer, the square has side 0 */
  }
  const pinned = () => !!(S.q && S.q.tab === 2 && S.q.pin != null);
  function xRange(){
    const H = Hnum(), up = upG();
    const lo = up ? .9 : H + 1;
    const hi = up ? Math.max(8, 3.4 * H + 2) : H + Math.max(7, 2.6 * H);
    return { lo, hi };
  }
  function seedX(){
    const q = S.q, H = Hnum(), up = upG();
    let X = up ? Math.max(3.2, 1.8 * H) : H + Math.max(2.8, 1.5 * H);
    if(q.tab === 2 && q.sq && q.k.n > 0){ const m = fV(q.sq), side = isUp() ? X + H : X - H; if(side < m + 1.6) X += m + 1.6 - side; }
    if(q.tab === 3) X = 3.6;
    /* pinned, S.V.x is only the x of "another way" (a square take a square), which needs x bigger than the answer */
    if(q.tab === 2){ q.pin = pinX(q); if(q.pin != null) X = q.sq ? q.pin + Math.max(1.6, .35 * fV(q.sq), q.h.n < 0 ? .6 * H : 0) : q.pin; }
    S.V.x = X + .013;
  }
  /* the x drawn now: a tried number, a sweep, or the free length */
  function xNow(){
    if(S.probe.on && S.probe.draw != null) return S.probe.draw;
    if(pinned()) return S.q.pin;
    if(S.vary){ const v = S.vary, t = (performance.now() - v.t0) / v.dur;
      if(t >= 1){ S.vary = null; return S.V.x; }
      const w = (1 - Math.cos(t * Math.PI * 2)) / 2;
      return v.base + (v.dir < 0 ? -w * (v.base - v.lo) : w * (v.hi - v.base)) * (v.amp || 1);
    }
    return S.V.x;
  }
  /* in the smallest-value step the square's side x + h may shrink to nothing */
  const inMin = () => stepId(S.step) === "min";
  function okX(X){
    if(inMin()) return (isUp() ? X + Hnum() : X - Hnum()) >= -1e-9;
    const r = xRange(); return X >= r.lo - 1e-9 && X <= r.hi + 1e-9;
  }

  /* =====================================================================
     LAYOUT. The whole story is built once in units (ox = oy = 0, u = 1) at
     the largest x the scale allows; its extent sets the scale, so the
     board never zooms between steps.
     ===================================================================== */
  let G = null, TL = [], tlKey = "", scaleKey = "", SC = null;
  function toolLayout(){
    const wrap = $("boardWrap");
    const W = Math.max(260, wrap.clientWidth), H = Math.max(220, wrap.clientHeight);
    const fz = { s:1, m:1.12, l:1.24 }[$("app").dataset.fsz || "s"];
    const fs = clamp(Math.min(W / 44, H / 25), 12, 22) * fz;
    const st = $("stmt");
    const tp = $("testPop"), side = !tp.hidden && innerWidth > 640 ? Math.min(W * .55, tp.offsetWidth + fs * .8) : 0;
    $("app").style.setProperty("--side", side + "px");
    const top = st.offsetTop + Math.max(st.offsetHeight, S.q ? stmtReserve() : 0) + fs * .4;
    /* room on the left for the widest side label the story will write there */
    const q = S.q, xhL = q.tab === 3 ? `x + ${F("b", "2a")}` : W.xh || "x + 1";
    const leftLab = q.tab === 2 && q.sq && S.set.bridge ? `${xhL} − ${fW(q.sq)}` : xhL;
    const ml = fs * Math.max(4.2, 2 + emW(leftLab) * 1.02), mt = fs * 3.7, mr = fs * 1.6, mb = fs * (S.q.tab === 1 && S.set.minstep ? 2.3 : S.q.tab === 2 ? 1.9 : 1.2);
    /* a ≠ 1: the number outside the bracket is words, not tiles, so the scale doesn't see it: keep room for it */
    let pillPx = 0;
    if(q.tab === 1 && q.a !== 1){ const ah2 = fW(fM(Fr(q.a), q.h2)); pillPx = fs * (2.8 + 1.3 * Math.max(emW(nfmt(q.c)) + 1, emW(sgnW(q.qv)), q.neg ? 0 : emW(`+ ${nfmt(q.c)} − ${ah2}`))); }
    const box = { x:fs * .6 + ml, y:top + mt, w:Math.max(80, W - side - fs * 1.2 - ml - mr - pillPx), h:Math.max(80, H - top - mt - mb) };
    G = { W, H, fs, fz, top, side, box };
    const sk = [S.q.uid, W, H, fs, box.w, box.h, ST.length, S.probe.on && S.probe.draw].join("|");
    if(sk !== scaleKey || !SC){ scaleKey = sk; SC = scaleFor(box); }
    G.u = SC.u;
    G.ox = box.x - SC.x0 * SC.u + Math.max(0, (box.w - SC.w * SC.u) / 2);
    G.oy = box.y - SC.y0 * SC.u + Math.max(0, (box.h - SC.h * SC.u) / 2) * .35;
  }
  function scaleFor(box){
    const r = xRange();
    /* room to drag x bigger; pinned, x doesn't move (only "another way" draws a bigger one) */
    /* the proof's right side grows with x too, so it gets a little less room to grow */
    const room = S.q.tab === 3 ? Math.max(S.V.x * 1.25, S.V.x + .9) : Math.max(S.V.x * 1.4, S.V.x + 1.5);
    let X = pinned() ? S.q.pin : Math.min(r.hi, room), Xd = pinned() ? S.V.x : X;
    if(S.probe.on && S.probe.draw != null){ X = Math.max(X, S.probe.draw); Xd = Math.max(Xd, S.probe.draw); }
    const fs = G ? G.fs : 16;
    let res = measureAt(box, X, 1.5, Xd);
    /* the gap either side of "=" is at least a few letters wide, whatever the scale: measure again with it */
    const g2 = Math.max(1.5, fs * 2.6 / res.u);
    if(g2 > 1.5){ res = measureAt(box, X, g2, Xd); res.g2 = Math.max(1.5, Math.min(g2, fs * 2.6 / res.u)); }
    else res.g2 = 1.5;
    return res;
  }
  /* the x of "another way" (a square take a square): pinned, bigger than the answer */
  const xDos = () => S.probe.on && S.probe.draw != null ? S.probe.draw : pinned() ? S.V.x : xNow();
  function measureAt(box, X, g2, Xd){
    const tl = buildScenes({ ox:0, oy:0, u:1, X, Xd, measure:true, g2 });
    let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
    const grow = (a, b, c, d) => { x0 = Math.min(x0, a); y0 = Math.min(y0, b); x1 = Math.max(x1, c); y1 = Math.max(y1, d); };
    tl.forEach(kfs => kfs.forEach(kf => kf.sc.forEach(o => {
      if(o.o === 0) return;
      if(o.k === "pc" || o.k === "fr"){
        const rot = o.rot || 0, turned = Math.abs(Math.sin(rot * Math.PI / 180)) > .7;
        const cx = o.x + o.w / 2, cy = o.y + o.h / 2, w = turned ? o.h : o.w, h = turned ? o.w : o.h;
        grow(cx - w / 2, cy - h / 2, cx + w / 2, cy + h / 2);
      } else if(o.k === "eqs") grow(o.x - .6, o.y - .4, o.x + .6, o.y + .4);
    })));
    if(x1 < x0){ x0 = 0; y0 = 0; x1 = 6; y1 = 6; }
    const w = x1 - x0, h = y1 - y0;
    const u = Math.max(4, Math.min(box.w / w, box.h / h));
    return { u, x0, y0, w, h, X };
  }

  /* =====================================================================
     SPRITES. A scene is a Map id → sprite; a step is a list of keyframes
     [{ p, sc }]; a frame blends the keyframes either side of now.
     ===================================================================== */
  const pcS = (id, x, y, w, h, kind, lab, more) => Object.assign({ id, k:"pc", x, y, w, h, rot:0, kind, lab:lab || "", o:1, go:0, z:2 }, more || {});
  const rotS = (id, cx, cy, w, h, rot, kind, lab, more) => pcS(id, cx - w / 2, cy - h / 2, w, h, kind, lab, Object.assign({ rot }, more || {}));
  const brS = (id, x1, y1, x2, y2, side, lab, more) => Object.assign({ id, k:"br", x1, y1, x2, y2, side, lab, lv:0, o:1, z:6, col:"ink" }, more || {});
  const cutS = (id, x1, y1, x2, y2) => ({ id, k:"cut", x1, y1, x2, y2, o:1, z:5 });
  const frS = (id, x, y, w, h, col, more) => Object.assign({ id, k:"fr", x, y, w, h, col, o:1, z:4 }, more || {});
  const txS = (id, x, y, s, more) => Object.assign({ id, k:"tx", x, y, s, o:1, z:7, hs:1 }, more || {});
  const okS = (id, x, y, more) => Object.assign({ id, k:"ok", x, y, o:1, z:9 }, more || {});
  const eqS = (id, x, y, more) => Object.assign({ id, k:"eqs", x, y, o:1, z:7 }, more || {});
  const cloneM = m => { const n = new Map(); m.forEach((v, k) => n.set(k, Object.assign({}, v))); return n; };
  const put = (m, s) => { m.set(s.id, s); return s; };
  const mod = (m, id, o) => { const s = m.get(id); if(s) Object.assign(s, o); return s; };
  const KF = (...kfs) => kfs.map(([p, sc]) => ({ p, sc }));
  /* unit lines inside a length: 3 → [1/3, 2/3]; 2.5 → [0.4, 0.8] */
  function unitLines(len){ const out = []; if(len > 24 || Math.abs(len - Math.round(len)) > 1e-6) return out; for(let i = 1; i < len - 1e-6; i++) out.push(i / len); return out; }

  /* =====================================================================
     THE SCENES
     ===================================================================== */
  function buildScenes(g){
    const q = S.q, u = g.u, ox = g.ox, oy = g.oy, fs = G ? G.fs : 16, meas = !!g.measure;
    /* up: the shape (strips outside); neg: the sign of the x term; sUp: the sign, where only the true square will do */
    const H = Hnum(), up = upG(), sUp = isUp(), proof = q.tab === 3, neg = !proof && q.h.n < 0, pm = pieceMode();
    const P = (x, y) => [ox + x * u, oy + y * u];
    const HU = H * u;
    const g1 = .9, g2 = g.g2 || (SC && SC.g2) || 1.5;
    /* x for this step: "another way" (a square take a square) may draw a bigger x than the rest */
    let X, XU, figR, eqX, rx, pileX;
    const setX = v => {
      X = v; XU = X * u;
      figR = X + g1 + 2 * H;                     /* the right edge of the widest figure */
      eqX = figR + g2 * .55; rx = figR + g2 * 1.1; pileX = figR + g2;
    };
    setX(g.X);
    const gH = unitLines(proof ? 0 : H);
    /* the words on the pieces */
    const L = proof ? { x2:"x²", strip:`${F("b", "a")}x`, half:`${F("b", "2a")}x`, corner:`(${F("b", "2a")})²`, H:F("b", "2a"), B:F("b", "a"), xh:`x + ${F("b", "2a")}` }
      : { x2:"x²", strip:(neg ? "−" : "") + W.Bx, half:(neg ? "−" : "") + W.Hx, corner:W.h2, H:(pm ? "−" : "") + W.H, B:(pm ? "−" : "") + W.B, xh:W.xh };
    /* a length that is negative is pink */
    const hCol = pm ? "take" : "k0";
    const fig = (sc, stage) => {
      /* the x² square, and the strips at this stage */
      const [sx, sy] = P(0, 0);
      put(sc, pcS("sq", sx, sy, XU, XU, "k2", L.x2, { z:2 }));
      const sk = neg ? "take" : "k1", sk2 = neg ? "take2" : "k1";
      if(stage === "pieces"){
        put(sc, pcS("s1", ox + (X + g1) * u, oy, 2 * HU, XU, sk, L.strip, { gx:unitLines(proof ? 0 : 2 * H) }));
        put(sc, pcS("s2", ox + (X + g1 + H) * u, oy, HU, XU, sk, "", { o:0 }));
        put(sc, brS("bsw", ox + (X + g1) * u, oy, ox + (X + g1 + 2 * H) * u, oy, "t", L.B, { col:hCol }));
      } else if(stage === "halve"){
        put(sc, pcS("s1", ox + (X + g1) * u, oy, HU, XU, sk, L.half, { gx:gH }));
        put(sc, pcS("s2", ox + (X + g1 + H + .35) * u, oy, HU, XU, sk, L.half, { gx:gH }));
        put(sc, brS("bsw", ox + (X + g1) * u, oy, ox + (X + g1 + H) * u, oy, "t", L.H, { col:hCol }));
        put(sc, brS("bsw2", ox + (X + g1 + H + .35) * u, oy, ox + (X + g1 + 2 * H + .35) * u, oy, "t", L.H, { col:hCol }));
      } else {
        /* the L: one strip on the right, one turned under (or taken off both edges) */
        if(up){
          put(sc, pcS("s1", ox + XU, oy, HU, XU, sk, L.half, { gx:gH }));
          put(sc, rotS("s2", ox + XU / 2, oy + XU + HU / 2, HU, XU, 90, sk, L.half, { gx:gH }));
        } else {
          put(sc, pcS("s1", ox + XU - HU, oy, HU, XU, sk, L.half, { gx:gH, z:3 }));
          /* the strips' words go where only one strip is; when x − h is small (one answer: none) they share the square, so apart */
          const sm = X - H < 1, at = sm ? X * .28 : (X - H) / 2, room = sm ? X * .5 : X - H;
          put(sc, rotS("s2", ox + XU / 2, oy + XU - HU / 2, HU, XU, 90, sk2, L.half, { gx:gH, z:3, lx:ox + at * u, ly:oy + XU - HU / 2, lbw:room * u, lbh:HU }));
          mod(sc, "s1", { ly:oy + at * u, lbh:room * u });
          /* once the corner is back it covers them: no words under it */
          if(sm && (stage === "add" || stage === "read")){ mod(sc, "s1", { lab:"" }); mod(sc, "s2", { lab:"" }); }
          mod(sc, "sq", { lx:ox + (X - H) / 2 * u, ly:oy + (X - H) / 2 * u, lbw:Math.max(.001, (X - H) * u), lbh:Math.max(.001, (X - H) * u) });
        }
      }
      /* the side lengths */
      if(stage === "pieces" || stage === "halve" || (!up && stage !== "read")){
        put(sc, brS("bt", sx, sy, sx + XU, sy, "t", "x", { col:"k2", lv:up || stage === "pieces" || stage === "halve" ? 0 : 1 }));
        /* on the left only before the strips come off: its label would sit on the x − h label */
        if(up || stage === "pieces" || stage === "halve") put(sc, brS("bl", sx, sy, sx, sy + XU, "l", "x", { col:"k2" }));
      }
      if(up && (stage === "L" || stage === "corner" || stage === "add")){
        put(sc, brS("bt", sx, sy, sx + XU, sy, "t", "x", { col:"k2" }));
        put(sc, brS("bth", sx + XU, sy, sx + XU + HU, sy, "t", L.H, { col:hCol }));
        put(sc, brS("bl", sx, sy, sx, sy + XU, "l", "x", { col:"k2" }));
        put(sc, brS("blh", sx, sy + XU, sx, sy + XU + HU, "l", L.H, { col:hCol }));
      }
      if(!up && stage !== "pieces" && stage !== "halve"){
        put(sc, brS("bth", sx + XU - HU, sy, sx + XU, sy, "t", L.H, { col:hCol }));
        put(sc, brS("blh", sx, sy + XU - HU, sx, sy + XU, "l", L.H, { col:hCol }));
        if(stage === "read" || stage === "corner" || stage === "add"){
          put(sc, brS("btd", sx, sy, sx + XU - HU, sy, "t", L.xh));
          put(sc, brS("bld", sx, sy, sx, sy + XU - HU, "l", L.xh));
        }
      }
      if(up && stage === "read"){
        put(sc, brS("bt", sx, sy, sx + XU, sy, "t", "x", { col:"k2" }));
        put(sc, brS("bth", sx + XU, sy, sx + XU + HU, sy, "t", L.H, { col:hCol }));
        put(sc, brS("btd", sx, sy, sx + XU + HU, sy, "t", L.xh, { lv:1 }));
        put(sc, brS("bld", sx, sy, sx, sy + XU + HU, "l", L.xh));
      }
      /* the corner */
      const cx = up ? X : X - H;
      if(stage === "corner"){
        if(up) put(sc, frS("cor", ox + cx * u, oy + cx * u, HU, HU, "soft", { dash:1, lab:`${pm ? "+" : ""}${L.corner}?`, z:5 }));
        else { put(sc, frS("cor", ox + cx * u, oy + cx * u, HU, HU, "mis", { z:6, lw:2.6 })); if(!meas) put(sc, txS("twice", ox + (X + .3) * u, oy + (X - H / 2) * u, "taken away twice", { ui:1, anchor:"start", hs:.66, col:"take" })); }
      }
      if(stage === "add" || stage === "read"){
        put(sc, pcS("cor", ox + cx * u, oy + cx * u, HU, HU, "k0", up && !pm ? L.corner : "+" + L.corner, { gx:gH, gy:gH, go:proof ? 0 : 1, z:4 }));
      }
      if(stage === "read"){
        const side = up ? X + H : X - H;
        put(sc, frS("sqf", ox, oy, side * u, side * u, "ans", { lw:3.2, z:6 }));
      }
      return sc;
    };

    /* ones: a pile of unit tiles (and a part of one), or one block when there are very many */
    const tiles = (sc, pre, v, x0, y0, cols, kind, more) => {
      const a = Math.abs(typeof v === "number" ? v : fV(v)), n = Math.floor(a + 1e-9), f = a - n;
      if(a < 1e-9) return { w:0, h:0 };
      if(n > 100){ const w = cols, h = a / cols; put(sc, pcS(pre + "blk", ox + x0 * u, oy + y0 * u, w * u, h * u, kind, "", Object.assign({ z:3 }, more || {}))); return { w, h }; }
      for(let i = 0; i < n; i++) put(sc, pcS(pre + i, ox + (x0 + i % cols) * u, oy + (y0 + Math.floor(i / cols)) * u, u, u, kind, "", Object.assign({ z:3, tile:1 }, more || {})));
      if(f > .01) put(sc, pcS(pre + "f", ox + (x0 + n % cols) * u, oy + (y0 + Math.floor(n / cols)) * u, f * u, u, kind, "", Object.assign({ z:3, tile:1 }, more || {})));
      const k = n + (f > .01 ? 1 : 0);
      return { w:Math.min(cols, k), h:Math.ceil(k / cols) };
    };
    const colsFor = v => clamp(Math.ceil(Math.sqrt(Math.abs(typeof v === "number" ? v : fV(v)))), 2, 8);
    const tagS = (id, x, y, s, col) => txS(id, ox + x * u, oy + y * u - fs * .75, s, { hs:.9, col, anchor:"start" });

    /* ---------------- tab 1: the c pile (a = 1) or the number outside (a ≠ 1) ---------------- */
    /* the number outside the bracket: as big as fits on the board */
    const pillHs = str => meas || !G ? 1.3 : clamp((G.W - (ox + pileX * u) - fs * .8) / (Math.max(1, emW(str)) * fs), .75, 1.3);
    /* positive areas (no negative example): from "add" on, the corner has come out of the pile, and what is left stays put */
    const posAfter = stage => q.tab === 1 && !q.neg && ["add", "read", "left"].includes(stage);
    const cPile = (sc, stage) => {
      if(q.tab !== 1 || q.c === 0) return;
      const after = posAfter(stage), ah2 = fW(fM(Fr(q.a), q.h2));
      if(q.a !== 1){
        const s0 = after ? (stage === "left" ? sgnW(q.qv) : `+ ${nfmt(q.c)} − ${ah2}`) : nfmt(q.c).replace(/^(\d)/, "+ $1").replace(/^−/, "− ");
        put(sc, txS("cpill", ox + pileX * u, oy + X / 2 * u, s0, { hs:pillHs(s0), col:q.c < 0 ? "take" : "k0", anchor:"start" })); return;
      }
      if(after){
        if(q.qv.n){ tiles(sc, "c", q.qv, pileX, 0, colsFor(q.c), "k0"); put(sc, tagS("ctag", pileX, 0, fW(q.qv), "k0")); }
        else put(sc, txS("qz", ox + pileX * u, oy + X / 2 * u, "0 left", { ui:1, hs:.9, anchor:"start", col:"soft" }));
        return;
      }
      tiles(sc, "c", q.c, pileX, 0, colsFor(q.c), q.c < 0 ? "take" : "k0");
      put(sc, tagS("ctag", pileX, 0, nfmt(q.c), q.c < 0 ? "take" : "k0"));
    };
    /* the pink copy of the corner: the corner added, and the same taken away */
    const copyPos = () => up ? [X + H + g1 * .7, X] : [X + g1 * .8, X - H];
    const copyS = (sc, lab) => { const [cx, cy] = copyPos(); put(sc, pcS("cp", ox + cx * u, oy + cy * u, HU, HU, "take", lab || "−" + L.corner, { gx:gH, gy:gH, go:proof ? 0 : 1, z:4 })); };
    /* tab 2 and the proof: the right-hand side */
    /* "≠" when a tried x doesn't solve it: the two sides' areas really differ then */
    const eqSign = (sc, ne) => put(sc, eqS("eqs", ox + eqX * u, oy + Math.min(X, 4) / 2 * u, { ne:ne || (q.tab === 2 && S.probe.on && S.probe.draw != null && Math.abs(X * X + fV(q.B) * X + fV(q.C)) > 1e-6) ? 1 : 0 }));
    /* the proof's −c/a: the area of x² + (b/a)x, drawn as wide as the square x + b/2a will be (so the corner, added, makes a strip under it) */
    const pS = () => X + H, pA = () => X * X + 2 * H * X;
    const rcS = (sc, lab, more) => put(sc, pcS("rc", ox + rx * u, oy, pS() * u, pA() / pS() * u, "k0", lab == null ? `−${F("c", "a")}` : lab, Object.assign({ z:3 }, more || {})));
    const rightD = sc => {
      if(proof){ rcS(sc); return { w:pS(), h:pA() / pS() }; }
      const d = fN(q.C);
      if(d.n === 0){ put(sc, txS("r0", ox + (rx + .15) * u, oy + Math.min(X, 4) / 2 * u, "0", { hs:1.9, anchor:"start" })); return { w:1, h:1 }; }
      const r = tiles(sc, "d", d, rx, 0, colsFor(d), d.n < 0 ? "take" : "k0");
      put(sc, tagS("dtag", rx, 0, fW(d), d.n < 0 ? "take" : "k0"));
      return r;
    };
    /* the proof's corner goes just under −c/a: it will spread into the strip that makes −c/a a square */
    const rcpAt = () => [rx, pA() / pS() + .35];
    const rightAdd = (sc, wd) => {
      if(proof){ const [a0, b0] = rcpAt(); put(sc, pcS("rcp", ox + a0 * u, oy + b0 * u, HU, HU, "k0", "+" + L.corner, { z:4 })); return; }
      const x0 = rx + wd + .5;
      put(sc, pcS("rcp", ox + x0 * u, oy, HU, HU, "k0", "+" + L.corner, { gx:gH, gy:gH, go:proof ? 0 : 1, z:4 }));
    };
    /* the right side as one square of area k (or the proof's (b² − 4ac)/4a²) */
    /* THE RULE: when both sides are squares they are drawn the same size, whatever x is. Where no x can be the answer
       (both answers negative), x is free, so the right square is drawn as big as the left one; its label still says the area. */
    const kRoot = () => Math.sqrt(Math.max(0, fV(q.k)));
    const kSide = () => proof ? X + H : (!pinned() ? Math.abs(sUp ? X + H : X - H) : kRoot());
    const rightSquare = (sc, lab, more) => {
      const s = kSide();
      const gl = !proof && q.sq && fInt(q.sq) && Math.abs(s - kRoot()) < 1e-6 ? unitLines(s) : [];
      put(sc, pcS("rk", ox + rx * u, oy, s * u, s * u, "k0", lab, Object.assign({ gx:gl, gy:gl, go:gl.length ? 1 : 0, z:3 }, more || {})));
    };

    /* ---------------- the steps' keyframes ---------------- */
    const TLx = [];
    ST.forEach((st, k) => {
      const sid = st.id;
      setX(/^dos/.test(sid) && g.Xd != null ? g.Xd : g.X);
      let kf;
      const base = (stage, pile) => { const sc = new Map(); fig(sc, stage); if(q.tab === 1) cPile(sc, pile || stage); return sc; };
      const withRight = (sc, stage) => {
        eqSign(sc);
        const r = rightD(sc);
        if(stage === "add" && !(q.tab === 2 && S.q.mis && sid === "mis")) rightAdd(sc, r.w);
        return sc;
      };
      if(sid === "card") kf = KF([1, new Map()]);
      else if(sid === "out" || sid === "div" || sid === "move"){
        /* a step of pure algebra: the line before it, faint, and the new line, large */
        const P3 = q.tab === 3, c0 = !P3 && q.c ? " " + sgnW(Fr(q.c)) : "", sx = !P3 && q.h.n > 0 ? "+" : "−";
        const divL = P3 ? `x² + ${F("b", "a")}x = −${F("c", "a")}` : `${W.inner} ${q.C.n ? sgnW(q.C) : ""} = 0`.replace("  ", " ");
        const moveL = P3 ? "ax² + bx = −c" : `x² ${sx} ${W.Bx} = ${fW(fN(q.C))}`;
        let was, now;
        if(sid === "out"){ was = q.text; now = `= ${W.A}(${W.inner})${c0}`; }
        else if(sid === "div"){ was = q.tab === 3 ? "ax² + bx = −c" : q.text; now = divL; }
        else { was = q.tab === 3 ? "ax² + bx + c = 0" : q.a !== 1 ? divL : q.text; now = moveL; }
        const sc = new Map(), wide = Math.max(emW(was), emW(now), 4);
        const hs = Math.min(2.7, .84 * G.W / (wide * fs));
        /* keyed by the line itself: the line that was large moves up and fades back, the new line fades in
           under it, and the line above that goes. The first line comes off the question at the top. */
        const first = !["out", "div", "move"].includes(stepId(k - 1));
        put(sc, txS("al:" + was, G.W / 2, G.H * .36, was, { hs:hs * .72, o:.5, de:.62, fromQ:first ? 1 : 0, outE:.4, outDy:fs * hs * 1.2 }));
        put(sc, txS("al:" + now, G.W / 2, G.H * .36 + fs * hs * 1.9, now, { hs, dl:.42 }));
        kf = KF([1, sc]);
      }
      else if(sid === "pieces" || sid === "halve" || sid === "L" || sid === "corner" || sid === "add"){
        const sc = base(sid);
        if(q.tab !== 1) withRight(sc, sid);
        if(q.tab === 1 && sid === "add" && q.neg) copyS(sc);
        if(q.tab === 1 && sid === "add" && !q.neg){
          /* the corner comes out of the ones: whole tiles fly in one by one; a part of one, or the number outside, flies in as one piece */
          const n2 = fV(q.h2), Hi = Math.round(H);
          if(q.a === 1 && fInt(q.h2) && Math.abs(H - Hi) < 1e-9 && q.c <= 100){
            const k0 = base("corner"), q0 = Math.round(fV(q.qv));
            for(let j = 0; j < n2; j++){
              const id = "c" + (q0 + j), cx = X + j % Hi, cy = X + Math.floor(j / Hi);
              mod(k0, id, { x:ox + cx * u, y:oy + cy * u, dl:clamp(j / Math.max(1, n2) * .55, 0, .55) });
            }
            kf = KF([.62, k0], [1, sc]);
          } else {
            const f0 = q.a === 1 ? { x:ox + pileX * u, y:oy, w:Math.min(HU, u * 1.2), h:Math.min(HU, u * 1.2) } : { x:ox + pileX * u, y:oy + X / 2 * u - u * .5, w:u, h:u };
            mod(sc, "cor", { fly:f0 });
            kf = KF([1, sc]);
          }
        }
        else if(sid === "halve"){ const k0 = base("pieces"); if(q.tab !== 1) withRight(k0, "pieces"); put(k0, cutS("cut", ox + (X + g1 + H) * u, oy - fs * .3, ox + (X + g1 + H) * u, oy + XU + fs * .3)); kf = KF([.35, k0], [1, sc]); }
        else if(sid === "L" && up){
          /* the right strip slides in first, then the other turns under */
          const k0 = cloneM(sc); mod(k0, "s2", { x:ox + (X + g1 + H + .35) * u, y:oy, rot:0, w:HU, h:XU });
          k0.delete("blh"); k0.delete("bl");
          kf = KF([.5, k0], [1, sc]);
        }
        else kf = KF([1, sc]);
      }
      else if(sid === "read"){
        const sc = base("read");
        if(q.tab === 1){ if(q.neg) copyS(sc); }
        else {
          eqSign(sc);
          if(proof){ rcS(sc); const [a0, b0] = rcpAt(); put(sc, pcS("rcp", ox + a0 * u, oy + b0 * u, HU, HU, "k0", F("b²", "4a²"), { z:4 })); }
          else if(q.k.n > 0) rightSquare(sc, fW(q.k));
          else if(q.k.n === 0) put(sc, txS("r0", ox + (rx + .15) * u, oy + Math.min(X, 4) / 2 * u, "0", { hs:1.9, anchor:"start" }));
          else { tiles(sc, "kn", q.k, rx, 0, colsFor(q.k), "take"); put(sc, tagS("ktag", rx, 0, fW(q.k), "take")); }
        }
        kf = KF([1, sc]);
      }
      else if(sid === "back"){
        const sc = base("read"); copyS(sc, "−" + fW(fM(Fr(q.a), q.h2)));
        put(sc, txS("times", ox - .3 * u, oy - fs * 2.6, `${q.a} ×`, { hs:1.2, anchor:"end" }));
        kf = KF([1, sc]);
      }
      else if(sid === "left" && !q.neg){
        /* positive (a ≠ 1): the number outside is worked out */
        const sc = base("read", "left");
        put(sc, txS("times", ox - .3 * u, oy - fs * 2.6, `${q.a} ×`, { hs:1.2, anchor:"end" }));
        kf = KF([1, sc]);
      }
      else if(sid === "left"){
        const k0 = base("read"); copyS(k0, q.a === 1 ? undefined : "−" + fW(fM(Fr(q.a), q.h2)));
        const [cx, cy] = copyPos();
        const k1 = cloneM(k0);
        /* the ones meet the corner taken away: zero pairs */
        if(q.a === 1 && q.c > 0){
          const cols = Math.max(1, Math.floor(H + 1e-9));
          for(let i = 0; i < q.c && k1.has("c" + i); i++) mod(k1, "c" + i, { x:ox + (cx + (i % cols)) * u, y:oy + (cy + Math.floor(i / cols) % Math.max(1, Math.ceil(H))) * u });
        }
        const k2 = base("read"); [...k2.keys()].filter(id => /^c\d|^cf|^cblk|^ctag|^cpill/.test(id)).forEach(id => k2.delete(id));
        const qv = q.qv;
        if(q.a === 1){
          if(qv.n){ tiles(k2, "qv", qv, pileX, 0, colsFor(qv), qv.n < 0 ? "take" : "k0"); put(k2, tagS("qtag", pileX, 0, fW(qv), qv.n < 0 ? "take" : "k0")); }
          else put(k2, txS("qz", ox + pileX * u, oy + X / 2 * u, "0 left", { ui:1, hs:.9, anchor:"start", col:"soft" }));
        } else put(k2, txS("cpill", ox + pileX * u, oy + X / 2 * u, sgnW(qv), { hs:pillHs(sgnW(qv)), col:qv.n < 0 ? "take" : "k0", anchor:"start" }));
        if(q.a !== 1) put(k2, txS("times", ox - .3 * u, oy - fs * 2.6, `${q.a} ×`, { hs:1.2, anchor:"end" }));
        kf = q.a === 1 && q.c > 0 ? KF([.45, k1], [1, k2]) : KF([1, k2]);
      }
      else if(sid === "mis" && q.tab === 1){
        const m = q.mis, sc = base("read", IDX.left != null ? "left" : "read");
        if(q.a !== 1 && !q.neg) put(sc, txS("times", ox - .3 * u, oy - fs * 2.6, `${q.a} ×`, { hs:1.2, anchor:"end" }));
        if(m.kind === "forgot"){ mod(sc, "cor", { hl:1, hc:"mis" }); }
        else if(m.kind === "nohalf"){ if(q.neg) copyS(sc); put(sc, frS("mf", ox, oy, (X + 2 * H) * u, (X + 2 * H) * u, "mis", { dash:1, lw:2.4, z:7 })); put(sc, brS("bmf", ox, oy + (X + 2 * H) * u, ox + (X + 2 * H) * u, oy + (X + 2 * H) * u, "b", `x ${neg ? "−" : "+"} ${W.B}`, { col:"mis" })); }
        else if(pm){ copyS(sc); mod(sc, "s1", { hl:1, hc:"mis" }); mod(sc, "s2", { hl:1, hc:"mis" }); }
        else { copyS(sc); put(sc, frS("mf", ox, oy, (X + H) * u, (X + H) * u, "mis", { dash:1, lw:2.4, z:7 })); put(sc, brS("bmf", ox, oy + (X + H) * u, ox + (X + H) * u, oy + (X + H) * u, "b", `x + ${W.H}`, { col:"mis" })); }
        kf = KF([1, sc]);
      }
      else if(sid === "min"){
        const sc = new Map(), side = sUp ? X + H : X - H, sd = Math.max(0, side);
        put(sc, pcS("msq", ox, oy, sd * u, sd * u, "k2", sd * u > fs * 1.6 ? W.sq : "", { z:3 }));
        put(sc, frS("sqf", ox, oy, sd * u, sd * u, "ans", { lw:3.2, z:6 }));
        put(sc, brS("btd", ox, oy, ox + sd * u, oy, "t", L.xh));
        const qv = q.qv;
        if(q.a === 1 && qv.n){ tiles(sc, "qv", qv, pileX, 0, colsFor(qv), qv.n < 0 ? "take" : "k0"); put(sc, tagS("qtag", pileX, 0, fW(qv), qv.n < 0 ? "take" : "k0")); }
        else if(q.a !== 1){ put(sc, txS("cpill", ox + pileX * u, oy + X / 2 * u, sgnW(qv), { hs:pillHs(sgnW(qv)), col:qv.n < 0 ? "take" : "k0", anchor:"start" })); put(sc, txS("times", ox - .3 * u, oy - fs * 2.6, `${q.a} ×`, { hs:1.2, anchor:"end" })); }
        if(!meas){
          const x = side - (sUp ? H : -H), val = q.a * Math.pow(side, 2) + fV(qv);
          const xs = (Math.round(x * 10) / 10), vs = Math.round(val * 100) / 100;
          put(sc, txS("rd", ox, oy + sd * u + fs * 1.5, `x = ${nfmt(xs)}:  ${W.A}(${nfmt(Math.round(side * 10) / 10)})² ${sgnW(qv)} = ${nfmt(vs)}`, { hs:1, anchor:"start", col:Math.abs(side) < .05 ? "ans" : "ink" }));
        }
        kf = KF([1, sc]);
      }
      /* ---------------- tab 2 ---------------- */
      else if(q.tab === 2 && (sid === "root" || sid === "solve" || sid === "zero" || sid === "none" || sid === "check" || sid === "mis")){
        const sc = base("read"); eqSign(sc);
        if(sid === "mis" && q.mis.kind === "oneside"){
          rightD(sc); mod(sc, "cor", { hl:1, hc:"mis" }); if(pinned()) mod(sc, "eqs", { ne:1 });
        } else if(q.k.n > 0){
          rightSquare(sc, fW(q.k));
          const s = kSide();
          put(sc, brS("brk", ox + rx * u, oy, ox + (rx + s) * u, oy, "t", q.sq ? fW(q.sq) : rootW(q.k), { col:"k0" }));
          if(sid !== "mis"){ mod(sc, "sqf", { lw:3.6 }); mod(sc, "rk", { hl:sid === "root" ? 1 : 0 }); }
        } else if(q.k.n === 0) put(sc, txS("r0", ox + (rx + .15) * u, oy + Math.min(X, 4) / 2 * u, "0", { hs:1.9, anchor:"start" }));
        else { tiles(sc, "kn", q.k, rx, 0, colsFor(q.k), "take"); put(sc, tagS("ktag", rx, 0, fW(q.k), "take")); if(sid === "none" && !meas) put(sc, txS("nox", ox + rx * u, oy + (Math.ceil(Math.abs(fV(q.k)) / colsFor(q.k)) + .9) * u + fs * .6, "no square has this area", { ui:1, hs:.7, col:"mis", anchor:"start" })); }
        kf = KF([1, sc]);
      }
      else if(sid === "dos1" || sid === "dos2" || sid === "dos3"){
        /* (x + h)² − m² = 0: the right square goes into the corner, the L cuts and turns */
        const Sd = sUp ? X + H : X - H, m = fV(q.sq), Dd = Sd - m;
        const SU = Sd * u, MU = m * u, DU = Dd * u;
        const lbl = (sc, stage) => {
          put(sc, txS("z0", ox + (Sd + 1.2) * u, oy + Math.min(Sd, 4) / 2 * u, "= 0", { hs:1.5, anchor:"start" }));
        };
        const L1 = () => {
          const sc = new Map();
          put(sc, pcS("top", ox, oy, SU, DU, "k2", "", { z:2 }));
          put(sc, rotS("bot", ox + DU / 2, oy + DU + MU / 2, DU, MU, 0, "k2", "", { z:2 }));
          put(sc, pcS("hole", ox + DU, oy + DU, MU, MU, "take", `−${fW(q.k)}`, { z:3, gx:unitLines(m), gy:unitLines(m), go:fInt(q.sq) ? 1 : 0 }));
          put(sc, brS("btd", ox, oy, ox + SU, oy, "t", W.xh));
          put(sc, brS("bld", ox, oy, ox, oy + SU, "l", W.xh));
          put(sc, brS("bbm", ox + DU, oy + SU, ox + SU, oy + SU, "b", fW(q.sq), { col:"k0" }));
          lbl(sc); return sc;
        };
        if(sid === "dos1"){
          const k0 = base("read"); eqSign(k0); rightSquare(k0, fW(q.k)); k0.delete("sqf");
          const k1 = L1();
          /* the square on the right flies into the corner */
          mod(k0, "rk", { id:"hole" }); k0.set("hole", Object.assign(k0.get("rk"), { id:"hole", kind:"take" })); k0.delete("rk");
          kf = KF([.15, k0], [1, k1]);
        } else {
          const kA = L1();
          const kB = cloneM(kA); mod(kB, "bot", { y:oy + DU + .7 * u, hl:1 }); put(kB, cutS("cut", ox - fs * .3, oy + DU, ox + DU + fs * .3, oy + DU));
          const kC = new Map();
          put(kC, pcS("top", ox, oy, SU, DU, "k2", "", { z:2 }));
          put(kC, rotS("bot", ox + SU + MU / 2, oy + DU / 2, DU, MU, 90, "k2", "", { z:2 }));
          put(kC, pcS("hole", ox + DU, oy + DU, MU, MU, "take", "", { o:0, z:3 }));
          put(kC, brS("btd", ox, oy, ox + SU, oy, "t", W.xh));
          put(kC, brS("btm", ox + SU, oy, ox + SU + MU, oy, "t", fW(q.sq), { col:"k0" }));
          put(kC, brS("bto", ox, oy, ox + SU + MU, oy, "t", `${W.xh} + ${fW(q.sq)}`, { lv:1 }));
          put(kC, brS("bld", ox, oy, ox, oy + DU, "l", `${W.xh} − ${fW(q.sq)}`));
          put(kC, frS("rf", ox, oy, SU + MU, DU, "ans", { lw:3, z:6 }));
          put(kC, txS("z0", ox + (Sd + m + 1.2) * u, oy + Dd / 2 * u, "= 0", { hs:1.5, anchor:"start" }));
          if(sid === "dos2") kf = KF([.25, kA], [.5, kB], [1, kC]);
          else { const kD = cloneM(kC); const r1 = fA(q.h, q.sq), r2 = fS(q.h, q.sq); mod(kD, "bto", { lab:xh(r1) }); mod(kD, "bld", { lab:xh(r2) }); kf = KF([1, kD]); }
        }
      }
      /* ---------------- the proof's right side ---------------- */
      else if(sid === "one" || sid === "root" || sid === "formula" || sid === "disc"){
        const sc = base("read"); eqSign(sc);
        const s = kSide();
        if(sid === "one"){
          /* the corner (b/2a)² spreads into a strip under −c/a: the same area, and now one square, as big as the one on the left */
          const [a0, b0] = rcpAt(), k0 = base("read"); eqSign(k0); rcS(k0); put(k0, pcS("rcp", ox + a0 * u, oy + b0 * u, HU, HU, "k0", F("b²", "4a²"), { z:4 }));
          const hA = pA() / s, k1 = base("read"); eqSign(k1); rcS(k1); put(k1, pcS("rcp", ox + rx * u, oy + hA * u, s * u, (s - hA) * u, "k0", F("b²", "4a²"), { z:4 }));
          rcS(sc, F("b² − 4ac", "4a²"), { h:s * u }); put(sc, pcS("rcp", ox + rx * u, oy + hA * u, s * u, (s - hA) * u, "k0", "", { z:4, o:0 }));
          kf = KF([.25, k0], [.62, k1], [1, sc]);
        } else if(sid === "disc"){
          /* three cases: a square, a square of side 0, no square */
          const c1 = 1.8, gap = 1.1;
          put(sc, pcS("rc", ox + rx * u, oy, c1 * u, c1 * u, "k0", "", { z:3 }));
          put(sc, txS("d1t", ox + (rx + c1 / 2) * u, oy + c1 * u + fs * 1.1, "> 0: two", { ui:1, hs:.8 }));
          put(sc, okS("d2", ox + (rx + c1 + gap + .2) * u, oy + c1 / 2 * u, { dot:1 }));
          put(sc, txS("d2t", ox + (rx + c1 + gap + .2) * u, oy + c1 * u + fs * 1.1, "0: one", { ui:1, hs:.8 }));
          put(sc, frS("d3", ox + (rx + c1 + 2 * gap) * u, oy, c1 * u, c1 * u, "mis", { dash:1, lab:"?", z:3 }));
          put(sc, txS("d3t", ox + (rx + c1 * 1.5 + 2 * gap) * u, oy + c1 * u + fs * 1.1, "< 0: none", { ui:1, hs:.8 }));
          const k0 = base("read"); eqSign(k0); rcS(k0, F("b² − 4ac", "4a²"), { h:s * u });
          kf = KF([.35, k0], [1, sc]);
        } else {
          rcS(sc, F("b² − 4ac", "4a²"), { h:s * u });
          put(sc, brS("brk", ox + rx * u, oy, ox + (rx + s) * u, oy, "t", F(R("b² − 4ac"), "2a"), { col:"k0" }));
          mod(sc, "sqf", { lw:3.6 });
          kf = KF([1, sc]);
        }
      }
      else kf = KF([1, new Map()]);
      TLx.push(kf);
    });
    return TLx;
  }
  function buildTL(){ TL = buildScenes({ ox:G.ox, oy:G.oy, u:G.u, X:xNow(), Xd:xDos() }); }

  /* =====================================================================
     ONE FRAME: blend the keyframes either side of now
     ===================================================================== */
  const NUMK = ["x", "y", "w", "h", "rot", "o", "go", "hl", "lo", "lx", "ly", "x1", "y1", "x2", "y2", "lw", "hs"];
  const DEF = { o:1, go:0, hl:0, lo:1, rot:0, hs:1 };
  const SIGK = ["kind", "lab", "s", "col", "side", "dash", "lv"];
  function blend(Am, Bm, t){
    const out = [];
    const ids = new Set([...Am.keys(), ...Bm.keys()]);
    ids.forEach(id => {
      const a = Am.get(id), b = Bm.get(id);
      if(a && b){
        const lt = ease(seg(t, b.dl || 0, b.de == null ? 1 : b.de));
        const o = Object.assign({}, b);
        NUMK.forEach(k => { const va = a[k] == null ? DEF[k] : a[k], vb = b[k] == null ? DEF[k] : b[k]; if(va != null && vb != null) o[k] = lerp(va, vb, lt); });
        /* a sprite may say where it flies in from, instead of from its last place (the corner out of the ones) */
        if(b.fly){ ["x", "y", "w", "h"].forEach(k => { if(b.fly[k] != null) o[k] = lerp(b.fly[k], b[k], lt); }); }
        if(a.lx == null && b.lx != null){ o.lx = lerp(a.x + a.w / 2, b.lx, lt); o.ly = lerp(a.y + a.h / 2, b.ly, lt); }
        else if(a.lx != null && b.lx == null && a.k === "pc"){ o.lx = lerp(a.lx, b.x + b.w / 2, lt); o.ly = lerp(a.ly, b.y + b.h / 2, lt); }
        const diff = SIGK.some(k => (a[k] || "") !== (b[k] || ""));
        if(diff && lt < 1){
          const onlyLab = a.k === b.k && (a.kind || "") === (b.kind || "") && (a.col || "") === (b.col || "") && ((a.lab || "") !== (b.lab || "") || (a.s || "") !== (b.s || ""));
          if(onlyLab){ o.lab2 = a.lab; o.s2 = a.s; o.mix = lt; out.push(o); }
          else { const oa = Object.assign({}, o, { kind:a.kind, lab:a.lab, s:a.s, col:a.col, dash:a.dash, side:a.side, o:o.o * (1 - lt) }); if(b.fly) Object.assign(oa, { x:a.x, y:a.y, w:a.w, h:a.h, k:a.k }); const ob = Object.assign({}, o, { o:o.o * lt }); out.push(oa, ob); }
        } else out.push(o);
      } else if(b){
        const lt = ease(seg(t, b.dl || 0, b.de == null ? 1 : b.de));
        const o = Object.assign({}, b), f = (b.fromQ && qFrom()) || b.from || {};
        ["x", "y"].forEach(k => { if(f[k] != null) o[k] = lerp(f[k], b[k], lt); });
        if(f.hs != null){ o.hs = lerp(f.hs, b.hs == null ? 1 : b.hs, lt); o.o = lerp(1, b.o == null ? 1 : b.o, lt); }
        else o.o = (b.o == null ? 1 : b.o) * lt;
        out.push(o);
      } else {
        /* a sprite may say how it leaves: quicker (outE), drifting up as it fades (outDy) */
        const lt = ease(seg(t, 0, a.outE || .55)), o = Object.assign({}, a, { o:(a.o == null ? 1 : a.o) * (1 - lt) });
        if(a.outDy) o.y = a.y - a.outDy * lt;
        out.push(o);
      }
    });
    return out;
  }
  /* where the question sits on the board, as a text sprite would be drawn there */
  function qFrom(){
    const e = $("sQ"), sv = $("board"); if(!e || !sv || !G) return null;
    const r = e.getBoundingClientRect(), b = sv.getBoundingClientRect(); if(!r.width || !b.width) return null;
    const k = G.W / b.width, fz = parseFloat(getComputedStyle(e).fontSize) || G.fs;
    return { x:(r.left + r.width / 2 - b.left) * k, y:(r.top + r.height / 2 - b.top) * k, hs:fz * k / G.fs };
  }
  const EMPTY = new Map();
  function frameSprites(){
    const k = S.step, tl = TL[k] || [];
    const pl = k > 0 && TL[k - 1] ? TL[k - 1] : null;
    let a = { p:0, sc:pl ? pl[pl.length - 1].sc : EMPTY };
    for(const kf of tl){
      if(S.pr <= kf.p + 1e-9){ const t = kf.p > a.p ? (S.pr - a.p) / (kf.p - a.p) : 1; return blend(a.sc, kf.sc, t); }
      a = kf;
    }
    return blend(a.sc, a.sc, 1);
  }
  /* the tiles (Jeff, 2026-12-11: "in between" the 2026-08-31 sticky notes and the pale boxes): a little more colour,
     a thicker border, rounded corners, a white seam between pieces that touch, and a soft shadow, so the pieces pop */
  const PAL = {
    k2:{ f:"#d8cdfe", s:"#7c3aed", t:"#4c1d95" }, k1:{ f:"#b9d7fd", s:"#2563eb", t:"#1e3a8a" }, k0:{ f:"#fde27a", s:"#d97706", t:"#78350f" },
    plain:{ f:"#f8fafc", s:"#94a3b8", t:"#475569" }, take:{ f:"rgba(236,72,153,.14)", s:"#db2777", t:"#9d174d", h:"hA" },
    take2:{ f:"rgba(236,72,153,.14)", s:"#db2777", t:"#9d174d", h:"hB" }, hole:{ f:"rgba(255,255,255,.7)", s:"#db2777", t:"#9d174d", h:"hA", dash:1 },
    miss:{ f:"none", s:"#94a3b8", t:"#64748b", dash:1 }
  };
  const SOLID = new Set(["k2", "k1", "k0", "plain"]);
  const TXC = { ink:"#0f172a", soft:"#64748b", take:"#be185d", mis:"#dc2626", ans:"#15803d", k2:"#6d28d9", k1:"#1d4ed8", k0:"#b45309" };
  const FRC = { ans:"#16a34a", soft:"#94a3b8", k1:"#2563eb", mis:"#dc2626" };
  function E(tag, at, p){ const e = document.createElementNS(NS, tag); for(const k in at) if(at[k] != null) e.setAttribute(k, at[k]); if(p) p.appendChild(e); return e; }
  /* maths as SVG: text runs, stacked fractions, roots with their vinculum */
  function svgMath(p, str, x, y, h, fill, op, anchor){
    const g = E("g", { fill, opacity:op == null ? null : op }, p);
    const run = (par, nodes, sz, x0, base) => {
      let cx = x0;
      for(const n of nodes){
        if(n.t === "s"){
          if(!n.s) continue;
          const t = E("text", { x:cx.toFixed(2), y:base.toFixed(2), "font-size":sz.toFixed(2), class:"mt" }, par);
          t.setAttribute("xml:space", "preserve");
          segsOf(n.s).forEach(sg => { const sp = E("tspan", sg.it && !MALPHA ? { "font-style":"italic" } : {}, t); sp.textContent = sg.t.replace(/ /g, "\u00a0"); });
          let w = 0; try { w = t.getComputedTextLength(); } catch(e){}
          if(!w) w = emNodes([n]) * sz;
          cx += w;
        } else if(n.t === "f"){
          const s2 = sz * .74, gn = E("g", {}, par), gd = E("g", {}, par);
          const wn = run(gn, n.n, s2, 0, 0), wd = run(gd, n.d, s2, 0, 0);
          const w = Math.max(wn, wd) + sz * .26, axis = base - sz * .3;
          gn.setAttribute("transform", `translate(${(cx + (w - wn) / 2).toFixed(2)},${(axis - sz * .17).toFixed(2)})`);
          gd.setAttribute("transform", `translate(${(cx + (w - wd) / 2).toFixed(2)},${(axis + s2 * .9).toFixed(2)})`);
          E("line", { x1:(cx + sz * .07).toFixed(2), x2:(cx + w - sz * .07).toFixed(2), y1:axis.toFixed(2), y2:axis.toFixed(2), stroke:fill, "stroke-width":Math.max(1, sz * .065).toFixed(2), "stroke-linecap":"round", "paint-order":"normal" }, par);
          cx += w;
        } else {
          const gr = E("g", {}, par), wr = run(gr, n.r, sz, 0, 0), tw = sz * .52, top = base - sz * .86;
          E("path", { d:`M${cx.toFixed(2)},${(base - sz * .34).toFixed(2)}L${(cx + tw * .26).toFixed(2)},${(base - sz * .44).toFixed(2)}L${(cx + tw * .56).toFixed(2)},${(base + sz * .12).toFixed(2)}L${(cx + tw).toFixed(2)},${top.toFixed(2)}H${(cx + tw + wr + sz * .1).toFixed(2)}`,
            fill:"none", stroke:fill, "stroke-width":Math.max(1, sz * .068).toFixed(2), "stroke-linejoin":"round", "stroke-linecap":"round", "paint-order":"normal" }, par);
          gr.setAttribute("transform", `translate(${(cx + tw + sz * .04).toFixed(2)},0)`);
          gr.setAttribute("transform", `translate(${(cx + tw + sz * .04).toFixed(2)},${base.toFixed(2)})`);
          cx += tw + wr + sz * .16;
        }
      }
      return cx - x0;
    };
    const inner = E("g", {}, g);
    const w = run(inner, mparse(str), h, 0, 0);
    const dx = anchor === "start" ? x : anchor === "end" ? x - w : x - w / 2;
    inner.setAttribute("transform", `translate(${dx.toFixed(2)},${(y + h * .33).toFixed(2)})`);
    return g;
  }
  function mtext(p, str, x, y, h, fill, op, anchor, ui){
    if(!ui && hasTok(str)) return svgMath(p, str, x, y, h, fill, op, anchor);
    const t = E("text", { x:x.toFixed(1), y:y.toFixed(1), "font-size":h.toFixed(1), fill, "text-anchor":anchor || "middle", "dominant-baseline":"central", opacity:op == null ? null : op, class:ui ? "ui" : "mt" }, p);
    if(ui){ t.textContent = str; return t; }
    segsOf(str).forEach(sg => { const sp = E("tspan", sg.it && !MALPHA ? { "font-style":"italic" } : {}, t); sp.textContent = sg.t; });
    return t;
  }
  function defs(svg){
    const d = E("defs", {}, svg);
    [["hA", 45], ["hB", -45]].forEach(([id, ang]) => {
      const p = E("pattern", { id, width:9, height:9, patternUnits:"userSpaceOnUse", patternTransform:`rotate(${ang})` }, d);
      E("line", { x1:0, y1:0, x2:0, y2:9, stroke:"#db2777", "stroke-width":2.2, opacity:.55 }, p);
    });
    const f = E("filter", { id:"sh", x:"-20%", y:"-20%", width:"140%", height:"140%" }, d);
    E("feDropShadow", { dx:0, dy:6, stdDeviation:6, "flood-color":"#0f172a", "flood-opacity":.25 }, f);
  }
  function drawPiece(g, o){
    const op = clamp(o.o == null ? 1 : o.o, 0, 1); if(op < .004 || o.w < .5 || o.h < .5) return;
    const P = PAL[o.kind] || PAL.plain, cx = o.x + o.w / 2, cy = o.y + o.h / 2, r = o.rot || 0;
    const gg = E("g", { opacity:op.toFixed(3) }, g);
    const tg = E("g", { transform:`translate(${cx.toFixed(2)},${cy.toFixed(2)}) rotate(${r.toFixed(2)})`, filter:o.sh ? "url(#sh)" : null }, gg);
    const x = -o.w / 2, y = -o.h / 2, mn = Math.min(o.w, o.h);
    /* the look: a seam of white between pieces that touch (each drawn a little in from its edges), rounded corners,
       a border that thins on small tiles, and a shadow under the solid pieces (cast down the page whatever the turn) */
    const sw = clamp(mn * .11, 1.3, 2.7), gp = clamp(mn * .05, .5, 2.4), rr = clamp(mn * .09, 1.6, 7);
    const ix = x + gp, iy = y + gp, iw = Math.max(.5, o.w - 2 * gp), ih = Math.max(.5, o.h - 2 * gp);
    if(o.hl > .01){ const pd = 5; E("rect", { x:x - pd, y:y - pd, width:o.w + 2 * pd, height:o.h + 2 * pd, rx:rr + 3, fill:"none", stroke:o.hc === "mis" ? "#dc2626" : "#f59e0b", "stroke-width":4, opacity:o.hl.toFixed(3) }, tg); }
    if(SOLID.has(o.kind) && mn > 7 && !P.dash){
      const a = -r * Math.PI / 180, d = clamp(mn * .045, 1, 3), dx = -Math.sin(a) * d, dy = Math.cos(a) * d;
      E("rect", { x:ix + dx, y:iy + dy, width:iw, height:ih, rx:rr, fill:"rgba(15,23,42,.13)", stroke:"none" }, tg);
    }
    E("rect", { x:ix, y:iy, width:iw, height:ih, rx:rr, fill:P.f, stroke:"none" }, tg);
    if(P.h) E("rect", { x:ix, y:iy, width:iw, height:ih, rx:rr, fill:`url(#${P.h})`, stroke:"none" }, tg);
    /* the structure inside: letters and unit lengths */
    if(o.go > .01 && ((o.gx && o.gx.length) || (o.gy && o.gy.length))){
      const gl = E("g", { stroke:P.s, "stroke-width":1.1, opacity:(.42 * o.go).toFixed(3) }, tg);
      (o.gx || []).forEach(f => E("line", { x1:x + o.w * f, x2:x + o.w * f, y1:iy, y2:iy + ih }, gl));
      (o.gy || []).forEach(f => E("line", { y1:y + o.h * f, y2:y + o.h * f, x1:ix, x2:ix + iw }, gl));
    }
    E("rect", { x:ix, y:iy, width:iw, height:ih, rx:rr, fill:"none", stroke:P.s, "stroke-width":sw.toFixed(2), "stroke-dasharray":P.dash ? "7 5" : null }, tg);
    /* the label stays upright */
    const lab = o.lab, lab2 = o.lab2, mix = o.mix == null ? 1 : o.mix;
    const turned = Math.abs(Math.sin(r * Math.PI / 180)) > .7, vw = o.lbw || (turned ? o.h : o.w), vh = o.lbh || (turned ? o.w : o.h);
    const lx = o.lx != null ? o.lx : cx, ly = o.ly != null ? o.ly : cy, lo = o.lo == null ? 1 : o.lo;
    /* the size a label can have across the piece; too small, and it goes up the piece instead, or not at all */
    const fitAt = (s, w, h) => Math.min(G.fs * 1.6, h * (hasTok(s) ? .34 : .52), (w * .86) / Math.max(1, emW(s)));
    const same = (l, v) => String(l).replace(/[+\s]/g, "") === String(v).replace(/[+\s]/g, "");
    const val = o.val != null ? (same(lab, o.val) ? String(o.val) : `${lab} = ${o.val}`) : null;
    const draw = (s, a) => {
      if(!s || a < .01) return;
      let h = fitAt(s, vw, vh), up = false;
      if(h < 9.5){ const hr = fitAt(s, vh, vw); if(hr >= 9.5 && hr > h){ h = hr; up = true; } else if(h < 7.5) return; }
      const par = up ? E("g", { transform:`rotate(-90 ${lx.toFixed(1)} ${ly.toFixed(1)})` }, gg) : gg;
      const t = mtext(par, s, lx, ly, h, P.t, (a * lo).toFixed(3)); t.setAttribute("stroke", "rgba(255,255,255,.85)"); t.setAttribute("stroke-width", Math.max(2, h * .16).toFixed(1)); t.setAttribute("paint-order", "stroke"); t.setAttribute("stroke-linejoin", "round"); };
    if(val) draw(val, 1);
    else { draw(lab, mix); if(lab2 != null && mix < 1) draw(lab2, 1 - mix); }
  }
  function drawBrace(g, o){
    const op = clamp(o.o, 0, 1); if(op < .004) return;
    const fs = G.fs, col = TXC[o.col] || TXC.ink, gg = E("g", { opacity:op.toFixed(3) }, g);
    const lab = o.val != null && String(o.lab).replace(/\s/g, "") !== String(o.val).replace(/\s/g, "") ? `${o.lab} = ${o.val}` : o.lab;
    const h = fs * 1.02;
    if(o.side === "t" || o.side === "b"){
      if(o.x2 - o.x1 < 3) return;
      const d = fs * .6 + (o.lv || 0) * fs * 1.6, y = o.side === "t" ? o.y1 - d : o.y1 + d, tk = Math.min(fs * .22, (o.x2 - o.x1) * .2);
      E("path", { d:`M${o.x1 + 2},${y - tk}V${y + tk}M${o.x1 + 2},${y}H${o.x2 - 2}M${o.x2 - 2},${y - tk}V${y + tk}`, stroke:col, "stroke-width":1.6, fill:"none", opacity:.75 }, gg);
      mtext(gg, lab, (o.x1 + o.x2) / 2, o.side === "t" ? y - fs * .72 : y + fs * .78, h, col);
    } else {
      if(o.y2 - o.y1 < 3) return;
      const d = fs * .6 + (o.lv || 0) * fs * 1.6, x = o.side === "l" ? o.x1 - d : o.x1 + d, tk = Math.min(fs * .22, (o.y2 - o.y1) * .2);
      E("path", { d:`M${x - tk},${o.y1 + 2}H${x + tk}M${x},${o.y1 + 2}V${o.y2 - 2}M${x - tk},${o.y2 - 2}H${x + tk}`, stroke:col, "stroke-width":1.6, fill:"none", opacity:.75 }, gg);
      mtext(gg, lab, o.side === "l" ? x - fs * .45 : x + fs * .45, (o.y1 + o.y2) / 2, h, col, null, o.side === "l" ? "end" : "start");
    }
  }
  function drawSprite(g, o){
    const op = clamp(o.o == null ? 1 : o.o, 0, 1); if(op < .004) return;
    switch(o.k){
      case "pc": drawPiece(g, o); break;
      case "br": drawBrace(g, o); break;
      case "cut": E("line", { x1:o.x1, y1:o.y1, x2:o.x2, y2:o.y2, stroke:"#0f172a", "stroke-width":1.7, "stroke-dasharray":"7 5", opacity:(.6 * op).toFixed(3) }, g); break;
      case "fr": {
        const c = FRC[o.col] || FRC.soft, gg = E("g", { opacity:op.toFixed(3) }, g);
        E("rect", { x:o.x, y:o.y, width:o.w, height:o.h, rx:3, fill:o.col === "ans" && o.lab ? "rgba(34,197,94,.08)" : "none", stroke:c, "stroke-width":o.lw || 2, "stroke-dasharray":o.dash ? "7 5" : null }, gg);
        if(o.lab){
          if(o.lpos === "r") mtext(gg, o.lab, o.x + o.w + G.fs * .5, o.y + o.h / 2, G.fs * 1.05, c, null, "start");
          else { const h = Math.max(10, Math.min(G.fs * 1.4, o.h * .42, o.w * .86 / Math.max(1, emW(o.lab)))); const t = mtext(gg, o.lab, o.x + o.w / 2, o.y + o.h / 2, h, o.col === "ans" ? "#15803d" : c);
            t.setAttribute("stroke", "rgba(255,255,255,.9)"); t.setAttribute("stroke-width", (h * .18).toFixed(1)); t.setAttribute("paint-order", "stroke"); }
        }
        break;
      }
      case "tx": {
        const h = G.fs * (o.hs || 1), c = TXC[o.col] || TXC.ink;
        const tx = (s, a) => { const t = mtext(g, s, o.x, o.y, h, c, (op * a).toFixed(3), o.anchor, o.ui); if(o.rot) t.setAttribute("transform", `rotate(${o.rot} ${o.x} ${o.y})`); };
        tx(o.s, o.mix == null ? 1 : o.mix); if(o.s2 && o.mix != null && o.mix < 1) tx(o.s2, 1 - o.mix);
        break;
      }
      case "eqs": mtext(g, o.ne ? "≠" : "=", o.x, o.y, G.fs * 2.3, o.ne ? TXC.mis : TXC.ink, op.toFixed(3)); break;
      case "ok": {
        if(o.dot){ E("circle", { cx:o.x, cy:o.y, r:G.fs * .28, fill:PAL.k0.s, opacity:op.toFixed(3) }, g); break; }
        const r = G.fs * .78, gg = E("g", { opacity:op.toFixed(3) }, g);
        E("circle", { cx:o.x, cy:o.y, r, fill:"#16a34a" }, gg);
        E("path", { d:`M${o.x - r * .45},${o.y + r * .02}L${o.x - r * .1},${o.y + r * .38}L${o.x + r * .5},${o.y - r * .35}`, stroke:"#fff", "stroke-width":r * .26, fill:"none", "stroke-linecap":"round", "stroke-linejoin":"round" }, gg);
        break;
      }
    }
  }
  /* the handles: drag a letter's length along the top edge */
  /* the handle: drag x along the top edge (or, for the smallest value, the side x + h) */
  const HANDLE_STEPS = new Set(["pieces", "halve", "L", "corner", "add", "read", "back", "left", "mis", "min", "root", "solve", "zero", "none", "check", "one", "formula", "disc"]);
  function handlesNow(){
    if(S.tw || S.probe.on || S.vary || S.step === 0 || pinned()) return [];
    const sid = stepId(S.step);
    if(!HANDLE_STEPS.has(sid)) return [];
    const X = xNow(), u = G.u, H = Hnum(), up = isUp();   /* the smallest value is the true square, x + h */
    if(sid === "min"){ const side = Math.max(0, up ? X + H : X - H); return [{ x:G.ox + side * u, y:G.oy, col:"ans", min:true }]; }
    return [{ x:G.ox + X * u, y:G.oy, col:"k2" }];
  }
  function renderBoard(){
    const svg = $("board");
    svg.setAttribute("viewBox", `0 0 ${G.W.toFixed(1)} ${G.H.toFixed(1)}`);
    svg.textContent = "";
    defs(svg);
    if(S.step === 0) return;
    const sp = frameSprites().sort((a, b) => (a.z || 0) - (b.z || 0));
    const root = E("g", {}, svg);
    sp.forEach(o => drawSprite(root, o));
    handlesNow().forEach(h => {
      const r = G.fs * .5, c = TXC[h.col];
      const hg = E("g", { class:"grab" }, svg);
      if(!S.dragged) E("circle", { cx:h.x, cy:h.y, r, fill:"none", stroke:c, "stroke-width":2.5, class:"hPulse" }, hg);
      E("circle", { cx:h.x, cy:h.y, r:r * 1.9, fill:"transparent" }, hg);
      E("circle", { cx:h.x, cy:h.y, r, fill:"#fff", stroke:c, "stroke-width":3 }, hg);
      E("path", { d:`M${h.x - r * .45},${h.y}h${r * .9}M${h.x - r * .45},${h.y}l${r * .25},${-r * .22}M${h.x - r * .45},${h.y}l${r * .25},${r * .22}M${h.x + r * .45},${h.y}l${-r * .25},${-r * .22}M${h.x + r * .45},${h.y}l${-r * .25},${r * .22}`, stroke:c, "stroke-width":1.6, fill:"none", "stroke-linecap":"round" }, hg);
    });
  }

/* =====================================================================
   READING WHAT IS TYPED
   ===================================================================== */
const empty = s => String(s == null ? "" : s).trim() === "";
const clean = s => String(s == null ? "" : s).replace(/[−–—]/g, "-").replace(/[×✕]/g, "*").replace(/÷/g, "/").replace(/\s+/g, " ").trim();
const sgnOf = n => n < 0 ? -1 : 1;
/* a number: 3, −3, 5/2, −1/4, 2.5, 2 1/2 (a bracket round it is fine) */
function readQ(raw){
  let s = clean(raw).replace(/^\((.*)\)$/, "$1").replace(/\s*\/\s*/g, "/").replace(/^([+-])\s+/, "$1");
  let m;
  if((m = s.match(/^([+-]?)(\d+)$/))) return Fr((m[1] === "-" ? -1 : 1) * +m[2]);
  if((m = s.match(/^([+-]?)(\d+)\/(\d+)$/))) return +m[3] ? Fr((m[1] === "-" ? -1 : 1) * +m[2], +m[3]) : null;
  if((m = s.match(/^([+-]?)(\d*)\.(\d+)$/))){ const d = Math.pow(10, m[3].length); return Fr((m[1] === "-" ? -1 : 1) * (+(m[2] || 0) * d + +m[3]), d); }
  if((m = s.match(/^([+-]?)(\d+) (\d+)\/(\d+)$/))){ const w = +m[2], n = +m[3], d = +m[4]; return d && n < d ? Fr((m[1] === "-" ? -1 : 1) * (w * d + n), d) : null; }
  return null;
}
const isDec = raw => /\d\.\d/.test(String(raw || ""));
/* does a fraction have a terminating decimal? (only 2s and 5s under it) */
const terminates = f => { let d = f.d; while(d % 2 === 0) d /= 2; while(d % 5 === 0) d /= 5; return d === 1; };

/* an answer to an equation: a whole number, a fraction or a surd: −3 + √5, (−5 + √13)/2, −5/2 + √13/2, 2√3 */
function readRoot(raw){
  const s = clean(raw).replace(/sqrt/gi, "√").replace(/\s+/g, "");
  if(!s) return { err:"Type your answer first." };
  if(/[^0-9.+\-*/√()]/.test(s)) return { err:"Use numbers, √, +, −, / and brackets, like −3 + √5." };
  let i = 0;
  const info = { root:false, dec:/\d\.\d/.test(s), rads:[] };
  const peek = () => s[i];
  function expr(){ let v = term(); while(peek() === "+" || peek() === "-"){ const op = s[i++]; const w = term(); v = op === "+" ? v + w : v - w; } return v; }
  function term(){
    let v = unary();
    for(;;){
      const c = peek();
      if(c === "*"){ i++; v *= unary(); }
      else if(c === "/"){ i++; const w = unary(); if(w === 0) throw "div0"; v /= w; }
      else if(c === "√" || c === "("){ v *= unary(); }
      else return v;
    }
  }
  function unary(){ if(peek() === "-"){ i++; return -unary(); } if(peek() === "+"){ i++; return unary(); } return prim(); }
  function prim(){
    const c = peek();
    if(c === "√"){
      i++; info.root = true; let v;
      if(peek() === "("){ i++; v = expr(); if(peek() !== ")") throw "open"; i++; }
      else { const m = s.slice(i).match(/^\d+(\.\d+)?/); if(!m) throw "rad"; i += m[0].length; v = +m[0]; }
      if(v < 0) throw "neg";
      info.rads.push(v); return Math.sqrt(v);
    }
    if(c === "("){ i++; const v = expr(); if(peek() !== ")") throw "open"; i++; return v; }
    const m = s.slice(i).match(/^\d*\.?\d+/); if(!m) throw "gap";
    i += m[0].length; return +m[0];
  }
  try {
    const v = expr();
    if(i < s.length) throw "gap";
    if(!isFinite(v)) throw "gap";
    return Object.assign({ v }, info);
  } catch(e){
    return { err:e === "open" ? "A bracket is open: close it with )." : e === "neg" ? "There's no real square root of a negative number." : e === "rad" ? "Put a number after √, like √5." : e === "div0" ? "That divides by 0." : "That can't be read: type it like −3 + √5 or (−5 + √13)/2." };
  }
}
/* a surd in its simplest form? √8 is 2√2; √25 is 5 */
function surdNudge(info){
  for(const r of info.rads){
    if(!Number.isInteger(r)) continue;
    const s = simpSurd(r);
    if(s.r === 1) return `√${r} is ${s.m}: write it without the square root sign.`;
    if(s.m > 1) return `Simplify the surd: √${r} = ${s.m}√${s.r}.`;
  }
  return null;
}

/* a quadratic in x, typed: (x + 3)^2 + 2, 2(x − 3/2)² − 1/4, x^2 + 6x + 11. Exact: every coefficient a fraction.
   The tree is kept so the SHAPE can be checked (completed square form, or expanded). */
const PZ = () => [Fr(0), Fr(0), Fr(0)];
const pK = f => [f, Fr(0), Fr(0)];
const pAdd = (A, B, s) => A.map((a, k) => s < 0 ? fS(a, B[k]) : fA(a, B[k]));
function pMul(A, B){
  const o = [Fr(0), Fr(0), Fr(0), Fr(0), Fr(0)];
  for(let i = 0; i < 3; i++) for(let j = 0; j < 3; j++) o[i + j] = fA(o[i + j], fM(A[i], B[j]));
  if(o[3].n || o[4].n) throw "deg";
  return o.slice(0, 3);
}
const pDeg = A => A[2].n ? 2 : A[1].n ? 1 : 0;
const pEq = (A, B) => A.every((a, k) => fEq(a, B[k]));
const PARSE_MSG = { chars:"Use x, numbers, brackets, + and −. Type the square as ^2 (or ²).", x2:"Type the square as ^2 (or ²): (x + 3)^2.",
  pow:"Only squares here: type ^2.", gap:"Something is missing: check the + and − signs and the brackets.", inner:"A bracket needs something in it.",
  open:"A bracket is open: close it with ).", close:"There's a ) without its (.", deg:"That has a power of x higher than 2: check the brackets.", div:"Divide by a number only.", empty:"Type your answer first." };
function parsePoly(raw){
  const s = clean(raw).replace(/\^\s*2/g, "²").replace(/\s+/g, "").replace(/X/g, "x");
  if(!s) return { err:"empty" };
  if(/[^0-9x²+\-*/().]/.test(s)) return { err:/\^/.test(s) ? "pow" : "chars" };
  if(/x\d/.test(s) || /\)\d/.test(s)) return { err:"x2" };
  let i = 0;
  const peek = () => s[i];
  function sum(){
    const terms = [];
    let sg = 1;
    if(peek() === "+") i++; else if(peek() === "-"){ i++; sg = -1; }
    terms.push({ s:sg, n:prod() });
    while(peek() === "+" || peek() === "-"){ const g = s[i++] === "+" ? 1 : -1; terms.push({ s:g, n:prod() }); }
    let p = PZ(); terms.forEach(t => { p = pAdd(p, t.n.p, t.s); });
    return { k:"sum", terms, p };
  }
  function prod(){
    let a = pw();
    for(;;){
      const c = peek();
      if(c === "*"){ i++; const b = pw(); a = { k:"mul", a, b, p:pMul(a.p, b.p) }; }
      else if(c === "/"){ i++; const b = pw(); if(pDeg(b.p) || !b.p[0].n) throw "div"; a = { k:"div", a, b, p:a.p.map(f => fD(f, b.p[0])) }; }
      else if(c === "(" || c === "x" || (c && /[0-9.]/.test(c))){ const b = pw(); a = { k:"mul", a, b, p:pMul(a.p, b.p) }; }
      else return a;
    }
  }
  function pw(){ let a = atom(); while(peek() === "²"){ i++; a = { k:"pow", a, p:pMul(a.p, a.p) }; } return a; }
  function atom(){
    const c = peek();
    if(c === "("){ i++; if(peek() === ")") throw "inner"; const a = sum(); if(peek() !== ")") throw "open"; i++; return { k:"br", a, p:a.p }; }
    if(c === "x"){ i++; return { k:"x", p:[Fr(0), Fr(1), Fr(0)] }; }
    const m = s.slice(i).match(/^\d*\.?\d+/);
    if(m){ i += m[0].length; const f = readQ(m[0]); return { k:"num", v:f, p:pK(f) }; }
    throw c == null ? "gap" : c === ")" ? "close" : "gap";
  }
  try {
    const n = sum();
    if(i < s.length) throw s[i] === ")" ? "close" : "gap";
    return { n, p:n.p };
  } catch(e){ return { err:typeof e === "string" ? e : "gap" }; }
}
/* the shape of what was typed */
const isSq = u => u && u.k === "pow" && u.a.k === "br" && pDeg(u.a.p) === 1 && fEq(u.a.p[1], Fr(1));
const isSqAny = u => u && u.k === "pow" && u.a.k === "br" && pDeg(u.a.p) === 1;
function csfShape(n){
  const terms = n.k === "sum" ? n.terms : [{ s:1, n }];
  const withX = terms.filter(t => pDeg(t.n.p) > 0);
  if(withX.length !== 1) return { ok:false, why:withX.length ? "split" : "none" };
  const t = withX[0].n;
  const sq = isSq(t) || (t.k === "mul" && ((pDeg(t.a.p) === 0 && isSq(t.b)) || (pDeg(t.b.p) === 0 && isSq(t.a)))) || (t.k === "div" && isSq(t.a));
  if(sq) return { ok:true };
  const sqA = isSqAny(t) || (t.k === "mul" && ((pDeg(t.a.p) === 0 && isSqAny(t.b)) || (pDeg(t.b.p) === 0 && isSqAny(t.a))));
  return { ok:false, why:sqA ? "coef" : "notsq" };
}
const hasBr = n => !n ? false : n.k === "br" || n.k === "pow" ? true : n.k === "sum" ? n.terms.some(t => hasBr(t.n)) : n.k === "mul" || n.k === "div" ? hasBr(n.a) || hasBr(n.b) : false;
/* a, h, q of a(x + h)² + q read from a polynomial */
function ahq(P){ const a = P[2]; if(!a.n) return null; const h = fD(P[1], fM(Fr(2), a)); return { a, h, q:fS(P[0], fM(a, fM(h, h))) }; }
/* the typing set out as maths, as it is typed */
function polyH(raw){
  return MH(clean(raw).replace(/\^\s*2/g, "²").replace(/\*/g, " × ").replace(/\s*([+-])\s*/g, (m, o, k) => k === 0 ? (o === "-" ? "−" : "") : ` ${o === "-" ? "−" : "+"} `)
    .replace(/\(\s*([+−])\s/g, "($1").replace(/(\d+)\/(\d+)/g, (m, n, d) => F(n, d)));
}
function rootH(raw){
  let s = clean(raw).replace(/sqrt/gi, "√").replace(/\s+/g, "");
  s = s.replace(/√\(([^()]*)\)/g, (m, r) => R(r)).replace(/√(\d+)/g, (m, r) => R(r));
  s = s.replace(/\(([^()]*)\)\/(\d+)/g, (m, n, d) => F(n, d)).replace(/(\d+)\/(\d+)/g, (m, n, d) => F(n, d));
  s = s.replace(/([^⟨¦(])([+-])/g, (m, a, o) => `${a} ${o === "-" ? "−" : "+"} `).replace(/^-/, "−").replace(/\*/g, " × ");
  return MH(s);
}

/* =====================================================================
   THE QUESTIONS, made with the tool's own makers so the model can draw them
   ===================================================================== */
let UIDQ = 0;
/* form: ax² + bx + c */
function Q1(a, b, c){
  if(!b || !c) return null;
  if(b % a) return null;
  const q = classify(derive({ tab:1, a, b, c, form:"zero" }));
  if(!q.qv.n) return null;                                /* a perfect square already: Special Products */
  q.text = quadW(a, b, c);
  return q;
}
/* the picture is drawn at the answer: the tool's rule for which equations it can draw (from makeSolve) */
function drawable(q){
  if(q.k.n < 0) return true;
  const pin = pinX(q), Hh = Math.abs(fV(q.h)), m = Math.sqrt(fV(q.k)), least = Math.max(.6, .2 * Hh);
  if(pin == null) return !!q.neg && q.h.n > 0;
  return q.h.n > 0 ? pin >= least : !(q.k.n > 0 && m < least);
}
/* solve: ax² + bx + c = 0, written as = 0 (zero) or as ax² + bx = d (move) */
function Q2(a, b, c, form){
  if(!b || b % a) return null;
  const q = classify(derive({ tab:2, a, b, c, form:c ? form : "zero" }));
  q.text = q.form === "zero" ? `${quadW(a, b, c)} = 0` : `${quadW(a, b, 0)} = ${nfmt(-c)}`;
  q.sol = sols(q);
  return drawable(q) ? q : null;
}
/* from the answers r1, r2 (whole numbers): (x − r1)(x − r2) */
const fromRoots = (r1, r2, form, a) => Q2(a || 1, -(a || 1) * (r1 + r2), (a || 1) * r1 * r2, form);
let USED = new Set();
function fresh(gen, ok){
  let last = null;
  for(let t = 0; t < 600; t++){
    const q = gen(); if(!q) continue;
    last = q;
    const key = q.tab + "|" + q.a + "|" + q.b + "|" + q.c;
    if(USED.has(key)) continue;
    if(ok && !ok(q)) continue;
    USED.add(key); return q;
  }
  return last;
}
/* ---- the numbers, by level ---- */
const FM = {
  /* positive areas: enough ones to fill the corner, and some over */
  pos:(lo, hi) => () => { const B = 2 * rnd(lo, hi); return Q1(1, B, B * B / 4 + rnd(1, 14)); },
  /* odd b: half of it is a half, the corner a quarter */
  posOdd:(lo, hi) => () => { const B = 2 * rnd(lo || 1, hi || 6) + 1; return Q1(1, B, Math.ceil(B * B / 4) + rnd(0, 9)); },
  /* negative examples: a negative x term */
  negx:(lo, hi, odd) => () => { const B = -(odd ? 2 * rnd(lo, hi) + 1 : 2 * rnd(lo, hi)); return Q1(1, B, pick([1, 1, -1]) * rnd(1, Math.max(12, Math.min(40, B * B / 4 + 9)))); },
  /* negative examples: too few ones to fill the corner (the corner is a zero pair) */
  few:(lo, hi, odd) => () => { const B = odd ? 2 * rnd(lo, hi) + 1 : 2 * rnd(lo, hi), h2 = B * B / 4; return Q1(1, B, pick([1, 1, -1]) * rnd(1, Math.max(1, Math.ceil(h2) - 1))); },
  /* a ≠ 1: taken out of the x terms first */
  lead:(neg) => () => { const a = pick([2, 3, 2, 4, 5]), B = (neg ? pick([-1, 1]) : 1) * 2 * rnd(1, 5); return Q1(a, a * B, pick([1, -1]) * rnd(1, 30)); }
};
const SV = {
  /* positive areas: x² + bx = d with b, d > 0: one answer positive, the other more negative */
  pos:(form, hi, even) => () => { const r1 = rnd(1, 8), r2 = -rnd(r1 + 1, hi || 12); if(even !== false && (r1 + r2) % 2) return null; return fromRoots(r1, r2, form); },
  /* negative examples with whole answers: a negative x term (or both answers on one side) */
  negW:(form) => () => { const r1 = pick([-1, 1]) * rnd(1, 9), r2 = pick([-1, 1]) * rnd(1, 9); if(r1 === r2 || r1 + r2 <= 0) return null; return fromRoots(r1, r2, form); },
  /* surds: (x + p)² = m, m not a square. pos: b > 0 and d > 0 */
  surd:(neg, odd) => () => {
    const B = (neg ? -1 : 1) * (odd ? 2 * rnd(1, 6) + 1 : 2 * rnd(1, 7));
    const C = neg ? pick([1, -1]) * rnd(1, 20) : -rnd(1, 20);
    const k = Fr(B * B - 4 * C, 4);
    if(k.n <= 0 || fSqrt(k)) return null;
    return Q2(1, B, C, pick(["zero", "move"]));
  },
  /* one answer: (x − r)² = 0 */
  one:() => () => { const r = pick([-1, 1, 1]) * rnd(2, 8); return Q2(1, -2 * r, r * r, "zero"); },
  /* no real answers: (x + p)² = negative */
  none:(odd) => () => { const B = pick([-1, 1]) * (odd ? 2 * rnd(1, 5) + 1 : 2 * rnd(1, 6)); return Q2(1, B, Math.ceil(B * B / 4) + rnd(1, 9), "zero"); },
  /* a ≠ 1: divide first */
  lead:(surd) => () => {
    const a = pick([2, 3, 2, 4]);
    if(!surd){ const r1 = pick([-1, 1]) * rnd(1, 7), r2 = pick([-1, 1]) * rnd(1, 7); if(r1 === r2 || (r1 + r2) % 2) return null; return fromRoots(r1, r2, "zero", a); }
    const B = pick([-1, 1]) * 2 * rnd(1, 5), C = pick([1, -1]) * rnd(1, 12), k = Fr(B * B - 4 * C, 4);
    if(k.n <= 0 || fSqrt(k)) return null;
    return Q2(a, a * B, a * C, "zero");
  }
};
const F1 = (g, ok) => fresh(g, ok);

/* ---- written forms (the tool's maths strings: F() a fraction, R() a root) ---- */
const sqW = f => (f.n < 0 || !fInt(f) ? `(${fW(f)})` : fW(f)) + "²";            /* (−4)², (⟨5¦2⟩)², 3² */
const Atxt = q => q.a === 1 ? "" : nfmt(q.a);
const csfW = q => `${Atxt(q)}(${xh(q.h)})²${q.qv.n ? " " + sgnW(q.qv) : ""}`;      /* a(x + h)² + q */
const csfWith = (a, h, qv) => `${a === 1 ? "" : nfmt(a)}(${xh(h)})²${qv.n ? " " + sgnW(qv) : ""}`;
const MQx = s => `<span class="nw">${MH(s)}</span>`;
const SOL = s => `<span class="sol">${s}</span>`;
const cTerm = c => c ? (c < 0 ? " − " : " + ") + nfmt(Math.abs(c)) : "";
/* the right side of (x + h)² = k in Solve, and the line before the answer */
const rootLine = q => q.sq ? `${xh(q.h)} = ±${fW(q.sq)}` : `${xh(q.h)} = ±${rootW(q.k)}`;
const ansLine = q => q.sol.n === 0 ? "no real solutions" : q.sol.w.length === 2 ? `x = ${q.sol.w[0]} or x = ${q.sol.w[1]}` : `x = ${q.sol.w[0]}`;
/* the worked answers */
const tX = f => (f.n < 0 ? "− " : "+ ") + (fEq(fAbs(f), Fr(1)) ? "" : fW(fAbs(f))) + "x";      /* + 6x, − x, + ⟨5¦2⟩x */
function formWhy(q){
  const B = q.B, h = q.h, ah2 = fM(Fr(q.a), q.h2);
  let s = `Half of ${MQx(fW(B))} is ${MQx(fW(h))}, and ${MQx(`${sqW(h)} = ${fW(q.h2)}`)}. `;
  if(q.a === 1){
    s += MQx(`${q.text} = x² ${tX(B)} + ${fW(q.h2)} ${sgnW(q.qv)} = ${csfW(q)}`);
    if(!q.neg) s += `: the ${MQx(fW(q.h2))} comes out of the ${MQx(nfmt(q.c))} ones, and ${MQx(fW(q.qv))} ${fEq(q.qv, Fr(1)) ? "is" : "are"} left.`;
    else if(q.b < 0) s += `: the strips are taken away, so the corner is taken away twice; ${MQx(fW(q.h2))} is added back and taken from the number.`;
    else s += `: there aren't enough ones to fill the corner, so ${MQx(fW(q.h2))} is added and taken away (a zero pair).`;
  } else {
    s = `Take ${MQx(nfmt(q.a))} out of the ${MQx("x")} terms: ${MQx(`${q.text} = ${nfmt(q.a)}(x² ${tX(B)})${cTerm(q.c)}`)}. ` + s;
    s += `Inside the bracket ${MQx(`x² ${tX(B)} = (${xh(h)})² − ${fW(q.h2)}`)}, and ${MQx(`${nfmt(q.a)} × ${fW(q.h2)} = ${fW(ah2)}`)}: ${MQx(`${q.text} = ${nfmt(q.a)}(${xh(h)})² − ${fW(ah2)}${cTerm(q.c)} = ${csfW(q)}`)}.`;
  }
  return SOL(s);
}
function solveWhy(q, upTo){
  const parts = [];
  const B = q.B, d = fN(q.C);
  if(q.a !== 1) parts.push(`Divide every term by ${MQx(nfmt(q.a))}: ${MQx(`x² ${tX(B)}${q.C.n ? " " + sgnW(q.C) : ""} = 0`)}.`);
  if(q.form === "zero" && q.C.n) parts.push(`Move the number: ${MQx(`x² ${tX(B)} = ${fW(d)}`)}.`);
  parts.push(`Half of ${MQx(fW(B))} is ${MQx(fW(q.h))}; add ${MQx(`${sqW(q.h)} = ${fW(q.h2)}`)} to both sides: ${MQx(`(${xh(q.h)})² = ${fW(d)} + ${fW(q.h2)} = ${fW(q.k)}`)}.`);
  if(upTo === "sq") return SOL(parts.join(" "));
  if(q.k.n < 0) parts.push(`No square is negative, so there are no real solutions.`);
  else if(q.k.n === 0) parts.push(`${MQx(`${xh(q.h)} = 0`)}, so ${MQx(ansLine(q))}: one solution.`);
  else parts.push(`${MQx(rootLine(q))} (two square roots), so ${MQx(ansLine(q))}.`);
  return SOL(parts.join(" "));
}

/* =====================================================================
   ITEMS: one question, one answer
   ===================================================================== */
function item(o){
  let base = 0;
  (o.fields || []).forEach(f => { f.base = base; base += f.t === "frame" ? f.nb : f.t === "roots" ? f.n : 1; });
  const s = { t:o.mc ? "mc" : "fields", fields:o.fields || [], opts:o.mc || null, cat:o.cat, why:o.why,
    vals:[], sgn:[], first:null, last:false, marks:null, nudges:0, nudgeText:null, sel:null, fixText:null, skipped:false, slotOk:null };
  return Object.assign({ settled:false, correct:false, mStep:1, seen:false, lines:[], modelOpen:false, modelUsed:false }, o, { steps:[s] });
}
const why = h => () => h;
const NAMES = ["Ava", "Ben", "Zoe", "Leo", "Mia", "Kai", "Priya", "Noah", "Aisha", "Tane", "Grace", "Hassan", "Lily", "Oliver", "Sana", "Marco", "Chloe", "Jordan", "Ella", "Amira"];
let lastNames = [];
function who(){ let n; do { n = pick(NAMES); } while(lastNames.includes(n)); lastNames.unshift(n); lastNames.length = Math.min(lastNames.length, 6); return n; }
/* a model: the tool's question, its story stopped at `stop` until the question is checked */
function withModel(it, q, stop, o){
  if(!q) return it;
  q.uid = ++UIDQ;
  return Object.assign(it, { mq:q, stop:stop || null, minstep:!!(o && o.minstep), after:!!(o && o.after) });
}
/* ---- fields ---- */
/* a number box: whole numbers or fractions; slips are { v:Fr, msg } */
const NUM = (ans, slips, o) => Object.assign({ t:"num", ans, slips:slips || [] }, o || {});
/* a frame: maths printed (MH strings) and boxes { ans:Fr, signed, slips } */
function FRAME(parts){
  const toks = []; let nb = 0;
  parts.forEach(p => { if(typeof p === "string") toks.push({ t:"p", s:p }); else toks.push(Object.assign({ t:"box", i:nb++ }, p)); });
  return { t:"frame", toks, nb };
}
const BX = (ans, slips, signed, wide) => ({ ans, slips:slips || [], signed:!!signed, wide:!!wide || !fInt(ans) });
/* the answers to an equation, in any order: vals are numbers, w their exact form; surd = the answers are irrational */
const ROOTS = (q, o) => Object.assign({ t:"roots", n:q.sol.v.length, v:q.sol.v.slice(), w:q.sol.w.slice(), surd:!!q.sol.surd, lhs:"x", slips:[] }, o || {});
/* the typed completed square form of ax² + bx + c */
const EXPR = (q, o) => Object.assign({ t:"expr", mode:"csf", P:[Fr(q.c), Fr(q.b), Fr(q.a)], a:q.a, h:q.h, qv:q.qv, B:q.B, c:q.c }, o || {});
const qLine = (lhs, f) => `<span class="qx">${MH(lhs)}</span><span class="eqS">=</span>${f || "@F0@"}`;
const fracHint = q => !fInt(q.h) || !fInt(q.qv);

/* ---- the slips (the tempting mistakes), named when they are made ---- */
function cornerSlips(q){
  const B = fAbs(q.B), h = fAbs(q.h);
  return [
    { v:B, msg:`That's the ${MQx(fW(B) + "x")} strip's number: halve it, then square the half.` },
    { v:h, msg:`That's the corner's side, half of ${MQx(fW(B))}. The corner is a square: its area is ${MQx(sqW(h) + " = " + fW(q.h2))}.` },
    { v:fM(B, B), msg:`Halve first, then square: ${MQx(`(${fW(B)} ÷ 2)² = ${fW(q.h2)}`)}.` },
    { v:fM(Fr(2), h), msg:`The corner is ${MQx(fW(h))} by ${MQx(fW(h))}: multiply, don't add.` }
  ];
}
function hSlips(q){
  return [
    { v:q.B, msg:`Halve the ${MQx("x")} term: half of ${MQx(fW(q.B))} is ${MQx(fW(q.h))}. Each strip is half of it.` },
    { v:q.h2, msg:`That's the corner's area. The bracket has its side: half of ${MQx(fW(q.B))}.` },
    { v:fN(q.h), msg:`Check the sign: ${MQx(`(${xh(q.h)})²`)} gives ${MQx(`${tX(q.B)}`.replace(/^\+ /, ""))}.` }
  ];
}
function qvSlips(q){
  const c = Fr(q.c), ah2 = fM(Fr(q.a), q.h2);
  const out = [
    { v:c, msg:`The ${MQx(fW(ah2))} that completes the square has to be taken away again: ${MQx(`${nfmt(q.c)} − ${fW(ah2)} = ${fW(q.qv)}`)}.` },
    { v:fA(c, ah2), msg:`The corner is taken away, not added: ${MQx(`${nfmt(q.c)} − ${fW(ah2)} = ${fW(q.qv)}`)}.` },
    { v:ah2, msg:`That's the corner. What is left: ${MQx(`${nfmt(q.c)} − ${fW(ah2)} = ${fW(q.qv)}`)}.` }
  ];
  if(q.a !== 1) out.push({ v:fS(c, q.h2), msg:`The ${MQx(fW(q.h2))} is inside the bracket, so it is multiplied by ${MQx(nfmt(q.a))}: take away ${MQx(fW(ah2))}.` });
  return out;
}

/* Halve: the strip cut down the middle */
function qHalf(q){
  const it = item({ cat:"cts-half", q:`Cut the strip in half.`, lines:[qLine(`${coefX(q.b, "x")}`)],
    fields:[FRAME([BX(q.h, [{ v:q.B, msg:`That's the whole strip. Half of it goes on each side of the square.` }, { v:fM(Fr(2), q.B), msg:`Half, not double.` }]), "x + ",
      BX(q.h, [{ v:q.B, msg:`That's the whole strip. Half of it goes on each side of the square.` }]), "x"])],
    why:why(SOL(`Half of ${MQx(fW(q.B))} is ${MQx(fW(q.h))}: ${MQx(`${coefX(q.b, "x")} = ${fW(q.h)}x + ${fW(q.h)}x`)}.`)) });
  return withModel(it, q, "pieces");
}
/* The corner: what completes the square */
function qCorner(q){
  const it = item({ cat:"cts-corner", q:`What number completes the square?`,
    lines:[`<span class="qx">${MH(quadW(1, q.b, 0))}</span><span class="op">+</span>@F0@`],
    fields:[NUM(q.h2, cornerSlips(q))],
    why:why(SOL(`Half of ${MQx(fW(q.B))} is ${MQx(fW(q.h))}, and the corner is ${MQx(fW(q.h))} by ${MQx(fW(q.h))}: ${MQx(`${sqW(q.h)} = ${fW(q.h2)}`)}. ${MQx(`${quadW(1, q.b, 0)} + ${fW(q.h2)} = (${xh(q.h)})²`)}.`)) });
  return withModel(it, q, "L");
}
/* x² + 8x + □ = (x + □)²; the sign chosen with ± when the x term is negative */
function qIdentity(q, signed){
  const H = signed ? q.h : fAbs(q.h);
  const parts = [BX(q.h2, cornerSlips(q)), signed ? ` = (x ` : ` = (x ${q.h.n < 0 ? "−" : "+"} `, BX(H, hSlips(q), signed), ")²"];
  const it = item({ cat:"cts-identity", q:`Complete the square.`,
    lines:[`<span class="qx">${MH(quadW(1, q.b, 0))}</span><span class="op">+</span>@F0@`], fields:[FRAME(parts)],
    why:why(SOL(`Half of ${MQx(fW(q.B))} is ${MQx(fW(q.h))}; the corner is ${MQx(`${sqW(q.h)} = ${fW(q.h2)}`)}: ${MQx(`${quadW(1, q.b, 0)} + ${fW(q.h2)} = (${xh(q.h)})²`)}.`)) });
  return withModel(it, q, "L");
}
/* completed square form in boxes: x² + 6x + 11 = (x + □)² + □ (positive areas) */
function qFormBox(q, stop){
  const parts = [`(x + `, BX(q.h, hSlips(q)), `)² + `, BX(q.qv, qvSlips(q))];
  const it = item({ cat:"cts-form", q:`Write it in completed square form.`, lines:[qLine(q.text)], fields:[FRAME(parts)], why:why(formWhy(q)),
    hint:fracHint(q) ? "fr" : null });
  return withModel(it, q, stop || "corner");
}
/* completed square form, typed */
function qFormT(q, stop){
  const it = item({ cat:q.a !== 1 ? "cts-lead" : "cts-form", q:`Write it in completed square form.`, lines:[qLine(q.text)], fields:[EXPR(q)], why:why(formWhy(q)) });
  return withModel(it, q, stop || "corner");
}
/* expand to check: (x + 3)² + 2 = x² + □x + □ */
function qExpand(q, signed){
  const B = Fr(q.b), C = Fr(q.c);
  const cS = [{ v:fA(q.qv, fAbs(q.h)), msg:`Square the whole of ${MQx(fW(fAbs(q.h)))}: ${MQx(`(${xh(q.h)})² = x² ${tX(q.B)} + ${fW(q.h2)}`)}.` },
    { v:q.h2, msg:`Add the ${MQx(sgnW(q.qv))} on the end too.` }, { v:q.qv, msg:`${MQx(`(${xh(q.h)})²`)} has a number term of its own: ${MQx(fW(q.h2))}.` }];
  const bS = [{ v:q.h, msg:`The middle term is ${MQx(`2 × ${fW(q.h)}x = ${fW(q.B)}x`)}: one strip on each side of the square.` }, { v:fM(q.h, q.h), msg:`The middle term is twice ${MQx(fW(q.h) + "x")}, not its square.` }];
  const parts = signed ? ["x² ", BX(B, bS, true), "x ", BX(C, cS, true)] : ["x² + ", BX(B, bS), "x + ", BX(C, cS)];
  const it = item({ cat:"cts-check", q:`Expand and simplify.`, lines:[qLine(csfW(q))], fields:[FRAME(parts)],
    why:why(SOL(MQx(`${csfW(q)} = x² ${tX(q.B)} + ${fW(q.h2)} ${sgnW(q.qv)} = ${q.text}`))) });
  return withModel(it, q, null, { after:true });
}
/* which is the completed square form? */
function qWhichForm(q){
  const h = q.h, ah2 = fM(Fr(q.a), q.h2), c = Fr(q.c), A = q.a;
  const right = csfW(q);
  const cands = [
    csfWith(A, q.B, fS(c, fM(Fr(A), fM(q.B, q.B)))),     /* not halved */
    csfWith(A, h, c),                                   /* the corner not taken away */
    csfWith(A, h, fA(c, ah2)),                          /* the corner added */
    csfWith(A, fN(h), q.qv),                            /* the sign */
    A !== 1 ? csfWith(A, h, fS(c, q.h2)) : null,        /* the corner not multiplied by a */
    csfWith(A, h, fN(q.qv))
  ].filter(s => s && s !== right);
  const opts = [{ h:MQx(right), ok:true }];
  shuffle([...new Set(cands)]).slice(0, 3).forEach(s => opts.push({ h:MQx(s) }));
  const it = item({ cat:q.a !== 1 ? "cts-lead" : "cts-form", q:`Which is ${MQx(q.text)} in completed square form?`, mc:shuffle(opts), why:why(formWhy(q)) });
  return withModel(it, q, "corner");
}
/* spot the mistake (completed square form) */
function qMistakeForm(q, kind){
  const h = q.h, c = Fr(q.c), ah2 = fM(Fr(q.a), q.h2), A = q.a;
  const WR = { nohalf:csfWith(A, q.B, fS(c, fM(Fr(A), fM(q.B, q.B)))), forgot:csfWith(A, h, c), added:csfWith(A, h, fA(c, ah2)), sign:csfWith(A, fN(h), q.qv), lead:csfWith(A, h, fS(c, q.h2)) };
  const D = {
    nohalf:`The ${MQx("x")} term wasn't halved: the bracket should be ${MQx(`(${xh(h)})²`)}.`,
    forgot:`The ${MQx(fW(ah2))} added to make the square wasn't taken away again.`,
    added:`The ${MQx(fW(ah2))} was added to the number instead of taken away.`,
    sign:`The sign in the bracket is wrong: ${MQx(`x² ${tX(q.B)}`)} comes from ${MQx(`(${xh(h)})²`)}.`,
    lead:`The ${MQx(fW(q.h2))} inside the bracket wasn't multiplied by ${MQx(nfmt(A))}: take away ${MQx(fW(ah2))}.`,
    none:`Nothing: it's right.`
  };
  if(kind === "sign" && q.b > 0) kind = "forgot";
  if(kind === "lead" && A === 1) kind = "added";
  const pool = Object.keys(D).filter(k => k !== kind && (k !== "sign" || q.b < 0) && (k !== "lead" || A !== 1));
  const opts = [{ h:D[kind], ok:true }].concat(shuffle(pool).slice(0, 3).map(k => ({ h:D[k], none:k === "none" })));
  const name = who();
  const it = item({ cat:"cts-mistake", q:`${name} wrote:`, working:`<span class="nw">${MH(`${q.text} = ${WR[kind]}`)}</span>`, ask:`What went wrong?`,
    mc:shuffle(opts), why:why(formWhy(q)) });
  return withModel(it, q, "corner");
}
/* a missing number: x² + 10x + c = (x + 5)² + 3 */
function qMissingC(q){
  const it = item({ cat:"cts-back", q:`Find ${MQx("c")}.`, lines:[`<span class="qx">${MH(`x² ${tX(q.B)} + c = ${csfW(q)}`)}</span>`, qLine("c")],
    fields:[NUM(Fr(q.c), [{ v:q.qv, msg:`${MQx(`(${xh(q.h)})²`)} is ${MQx(`x² ${tX(q.B)} + ${fW(q.h2)}`)}: add its ${MQx(fW(q.h2))} too.` },
      { v:q.h2, msg:`${MQx(`(${xh(q.h)})² = x² ${tX(q.B)} + ${fW(q.h2)}`)}, and the ${MQx(sgnW(q.qv))} is added on.` },
      { v:fS(q.h2, q.qv), msg:`Add the ${MQx(sgnW(q.qv))}: ${MQx(`${fW(q.h2)} ${sgnW(q.qv)}`)}.` }])],
    why:why(SOL(`${MQx(`${csfW(q)} = x² ${tX(q.B)} + ${fW(q.h2)} ${sgnW(q.qv)} = x² ${tX(q.B)} ${sgnW(Fr(q.c))}`)}, so ${MQx(`c = ${nfmt(q.c)}`)}.`)) });
  return withModel(it, q, null, { after:true });
}
/* the smallest value, and where */
function qMin(q){
  const xv = fN(q.h), it = item({ cat:"cts-min", q:`What is the smallest value of ${MQx(q.text)}, and which ${MQx("x")} gives it?`,
    lines:[`<span class="lab">smallest value</span>@F0@<span class="lab">when</span><span class="qx">${MH("x")}</span><span class="eqS">=</span>@F1@`],
    fields:[NUM(q.qv, [{ v:Fr(q.c), msg:`Complete the square first: ${MQx(`${q.text} = ${csfW(q)}`)}.` }, { v:fM(Fr(q.a), q.h2), msg:`That's the corner. The smallest value is what's left when the square is 0.` }]),
      NUM(xv, [{ v:q.h, msg:`${MQx(`(${xh(q.h)})²`)} is 0 when ${MQx(`x = ${fW(xv)}`)}: check the sign.` }, { v:q.B, msg:`The square is 0 when ${MQx(`${xh(q.h)} = 0`)}.` }])],
    why:why(SOL(`${MQx(`${q.text} = ${csfW(q)}`)}. A square is never negative, so the smallest value is ${MQx(fW(q.qv))}, when ${MQx(`${xh(q.h)} = 0`)}: ${MQx(`x = ${fW(xv)}`)}.`)) });
  return withModel(it, q, "corner", { minstep:true });
}
/* the turning point of y = ax² + bx + c */
function qVertex(q){
  const xv = fN(q.h), it = item({ cat:"cts-min", q:`Complete the square to find the turning point of the parabola ${MQx("y = " + q.text)}.`,
    lines:[`<span class="lab">turning point</span>@F0@`],
    fields:[FRAME(["(", BX(xv, [{ v:q.h, msg:`${MQx(`(${xh(q.h)})²`)} is 0 when ${MQx(`x = ${fW(xv)}`)}: check the sign.` }]), ", ", BX(q.qv, qvSlips(q)), ")"])],
    why:why(SOL(`${MQx(`y = ${csfW(q)}`)}. The square is 0 when ${MQx(`x = ${fW(xv)}`)}, so the turning point is ${MQx(`(${fW(xv)}, ${fW(q.qv)})`)}.`)) });
  return withModel(it, q, "corner", { minstep:true });
}
/* why it is always positive */
function qPositive(q){
  const opts = [
    { h:`${MQx(`(${xh(q.h)})²`)} is never negative, so ${MQx(q.text)} is never less than ${MQx(fW(q.qv))}.`, ok:true },
    { h:`When ${MQx("x = 0")} it is ${MQx(nfmt(q.c))}, which is positive.` },
    { h:`${MQx("x²")} is always bigger than ${MQx(coefX(Math.abs(q.b), "x"))}.` },
    { h:`All of its terms are positive.` }
  ];
  const it = item({ cat:"cts-min", q:`${MQx(`${q.text} = ${csfW(q)}`)}`, ask:`Why is ${MQx(q.text)} positive for every value of ${MQx("x")}?`, mc:shuffle(opts),
    why:why(SOL(`${MQx(`(${xh(q.h)})²`)} is a square: 0 or more. Add ${MQx(fW(q.qv))} and it is at least ${MQx(fW(q.qv))}. One value of ${MQx("x")} (like ${MQx("x = 0")}) can't show every value is positive, and ${MQx(coefX(q.b, "x"))} is negative when ${MQx("x")} is positive.`)) });
  return withModel(it, q, "read", { minstep:true });
}
/* working backwards: b and c from the completed square form */
function qBack(q){
  const it = item({ cat:"cts-back", q:`${MQx(`x² + bx + c = ${csfW(q)}`)}. Find ${MQx("b")} and ${MQx("c")}.`,
    lines:[`<span class="qx">${MH("b")}</span><span class="eqS">=</span>@F0@<span class="gapW"></span><span class="qx">${MH("c")}</span><span class="eqS">=</span>@F1@`],
    fields:[NUM(Fr(q.b), [{ v:q.h, msg:`${MQx(`(${xh(q.h)})² = x² ${tX(q.B)} + ${fW(q.h2)}`)}: the middle term is twice ${MQx(fW(q.h))}.` }, { v:fN(Fr(q.b)), msg:`Check the sign of the middle term.` }]),
      NUM(Fr(q.c), [{ v:q.qv, msg:`Expand the square first: it has ${MQx(fW(q.h2))} of its own.` }, { v:q.h2, msg:`Add the ${MQx(sgnW(q.qv))} too.` }])],
    why:why(SOL(`${MQx(`${csfW(q)} = x² ${tX(q.B)} + ${fW(q.h2)} ${sgnW(q.qv)} = ${q.text}`)}: ${MQx(`b = ${nfmt(q.b)}`)}, ${MQx(`c = ${nfmt(q.c)}`)}.`)) });
  return withModel(it, q, null, { after:true });
}

/* ---- solving ---- */
const dOf = q => fN(q.C);               /* the number on the right once it is moved */
function qAddBoth(q){
  const it = item({ cat:"cts-step", q:`What number is added to both sides to complete the square?`, lines:[`<span class="qx">${MH(q.text)}</span>`, `<span class="lab">add</span>@F0@<span class="lab">to both sides</span>`],
    fields:[NUM(q.h2, cornerSlips(q))], why:why(solveWhy(q, "sq")) });
  return withModel(it, q, "L");
}
function qSquareEq(q, signed){
  const d = dOf(q);
  const kS = [{ v:d, msg:`Add the corner, ${MQx(fW(q.h2))}, to the right side too, so the two sides stay equal: ${MQx(`${fW(d)} + ${fW(q.h2)}`)}.` },
    { v:fS(d, q.h2), msg:`The corner is added to both sides, not taken away.` }];
  if(q.form === "zero" && q.C.n) kS.push({ v:fA(q.C, q.h2), msg:`Move the number first: ${MQx(`x² ${tX(q.B)} = ${fW(d)}`)}, then add ${MQx(fW(q.h2))}.` });
  const parts = signed ? ["(x ", BX(q.h, hSlips(q), true), ")² = ", BX(q.k, kS)] : [`(x ${q.h.n < 0 ? "−" : "+"} `, BX(fAbs(q.h), hSlips(q)), ")² = ", BX(q.k, kS)];
  const it = item({ cat:"cts-step", q:`Complete the square.`, lines:[`<span class="qx">${MH(q.text)}</span>`, `<span class="lab">becomes</span>@F0@`],
    fields:[FRAME(parts)], why:why(solveWhy(q, "sq")) });
  return withModel(it, q, "corner");
}
/* x + 3 = ±5: both square roots */
function qRootStep(q){
  const m = q.sq;
  const it = item({ cat:"cts-step", q:`Both sides are squares. Find the two values of ${MQx(xh(q.h))}.`, lines:[`<span class="qx">${MH(`(${xh(q.h)})² = ${fW(q.k)}`)}</span>`, `@F0@`],
    fields:[ROOTS(q, { lhs:xh(q.h), v:[fV(m), -fV(m)], w:[fW(m), fW(fN(m))], surd:false, kind:"pm",
      slips:[{ vals:[fV(q.k), -fV(q.k)], msg:`Take the square root: ${MQx(`${fW(m)}² = ${fW(q.k)}`)}.` }] })],
    why:why(SOL(`${MQx(`${fW(m)}² = ${fW(q.k)}`)} and ${MQx(`(${fW(fN(m))})² = ${fW(q.k)}`)}, so ${MQx(`${xh(q.h)} = ${fW(m)}`)} or ${MQx(`${xh(q.h)} = ${fW(fN(m))}`)}.`)) });
  return withModel(it, q, "add");
}
function qMove(q){
  const d = dOf(q);
  const it = item({ cat:"cts-step", q:`First move the number to the right side.`, lines:[`<span class="qx">${MH(q.text)}</span>`, qLine(`x² ${tX(q.B)}`)],
    fields:[NUM(d, [{ v:q.C, msg:`${d.n > 0 ? "Add" : "Take"} ${MQx(fW(fAbs(d)))} ${d.n > 0 ? "to" : "from"} both sides: the right side becomes ${MQx(fW(d))}.` }])],
    why:why(SOL(`${d.n > 0 ? "Add" : "Take"} ${MQx(fW(fAbs(d)))} ${d.n > 0 ? "to" : "from"} both sides: ${MQx(`x² ${tX(q.B)} = ${fW(d)}`)}.`)) });
  return withModel(it, q, null, { after:true });
}
/* the answers, in any order */
function rootSlips(q){
  const out = [];
  if(q.sol.n === 2){
    out.push({ vals:q.sol.v.map(v => -v), msg:`To get ${MQx("x")} on its own, ${q.h.n > 0 ? "take" : "add"} ${MQx(fW(fAbs(q.h)))} ${q.h.n > 0 ? "away from" : "to"} both sides: ${MQx(ansLine(q))}.` });
    const d = fV(dOf(q)), hv = fV(q.h);
    if(d >= 0) out.push({ vals:[-hv + Math.sqrt(d), -hv - Math.sqrt(d)], msg:`Add the corner, ${MQx(fW(q.h2))}, to the right side too: ${MQx(`(${xh(q.h)})² = ${fW(q.k)}`)}.` });
  }
  return out;
}
function qSolve(q, stop){
  const f = ROOTS(q, { slips:rootSlips(q) });
  const it = item({ cat:q.a !== 1 ? "cts-lead" : "cts-solve", q:`Solve by completing the square.${q.sol.surd ? " Leave the answers exact." : ""}`, lines:[`<span class="qx">${MH(q.text)}</span>`, `@F0@`],
    fields:[f], why:why(solveWhy(q)) });
  return withModel(it, q, stop || "corner");
}
/* how many solutions? */
function qHowMany(q){
  const n = q.sol.n;
  const opts = [{ h:`Two solutions`, ok:n === 2 }, { h:`One solution`, ok:n === 1 }, { h:`No real solutions`, ok:n === 0 }];
  const it = item({ cat:"cts-roots", q:`Complete the square. How many real solutions does ${MQx(q.text)} have?`, mc:opts, why:why(solveWhy(q)) });
  return withModel(it, q, "corner");
}
/* which is a solution? */
function qCheckSol(q){
  const r = pick(q.sol.v.filter(v => Number.isInteger(v)));
  const isRoot = v => q.sol.v.some(w => Math.abs(w - v) < 1e-9);
  const pool = [-r, r + 1, r - 1, -fV(q.h), fV(q.h), r + 2].filter(v => Number.isInteger(v) && !isRoot(v));
  const ds = [...new Set(pool)].slice(0, 3);
  const opts = [{ h:MQx(`x = ${nfmt(r)}`), ok:true }].concat(ds.map(v => ({ h:MQx(`x = ${nfmt(v)}`) })));
  const it = item({ cat:"cts-check", q:`Which of these is a solution of ${MQx(q.text)}?`, mc:shuffle(opts),
    why:why(SOL(`${solveWhy(q)} Check ${MQx(`x = ${nfmt(r)}`)}: ${MQx(subW(q, r))} ✓.`)) });
  return withModel(it, q, "L");
}
/* put a number in: x² + 6x = 16 at x = 2 → 2² + 6 × 2 = 16 */
function subW(q, v){
  const p = v < 0 ? `(${nfmt(v)})` : nfmt(v), A = q.a === 1 ? "" : `${q.a} × `;
  const bt = q.b ? ` ${q.b < 0 ? "−" : "+"} ${Math.abs(q.b) === 1 ? "" : Math.abs(q.b) + " × "}${p}` : "";
  if(q.form === "zero") return `${A}${p}² ${bt.trim()}${cTerm(q.c)} = 0`.replace("  ", " ");
  return `${A}${p}²${bt} = ${nfmt(-q.c)}`;
}
/* spot the mistake (solving) */
function qMistakeSolve(q, kind){
  const name = who();
  const d = dOf(q), m = q.sq ? fW(q.sq) : rootW(q.k);
  const W1 = {
    one:[`(${xh(q.h)})² = ${fW(q.k)}`, `${xh(q.h)} = ${m}, so x = ${q.sol.w[0]}`],
    side:[`(${xh(q.h)})² = ${fW(d)}`],
    sign:[`(${xh(q.h)})² = ${fW(q.k)}`, `${xh(q.h)} = ±${m}, so x = ${q.sq ? fW(fA(q.sq, q.h)) : "?"} or x = ${q.sq ? fW(fS(fN(q.sq), fN(q.h))) : "?"}`],
    div:[`(${xh(q.h)})² = ${fW(fA(Fr(-q.c), q.h2))}`]
  };
  const D = {
    one:`${MQx(xh(q.h))} could also be ${MQx("−" + m)}: there's a second answer.`,
    side:`The ${MQx(fW(q.h2))} was added to the left side only.`,
    sign:`To get ${MQx("x")} on its own, ${q.h.n > 0 ? "take away" : "add"} ${MQx(fW(fAbs(q.h)))}: the signs are wrong.`,
    div:`Every term had to be divided by ${MQx(nfmt(q.a))} first.`,
    half:`The corner should be ${MQx(fW(fAbs(q.B)))}, not ${MQx(fW(q.h2))}.`,
    none:`Nothing: it's right.`
  };
  if(kind === "div" && q.a === 1) kind = "side";
  const lines = W1[kind].map(s => `<span class="nw">${MH(s)}</span>`).join("<br>");
  const pool = Object.keys(D).filter(k => k !== kind && k !== "div" && (k !== "sign" || q.sq));
  const opts = [{ h:D[kind], ok:true }].concat(shuffle(pool).slice(0, 3).map(k => ({ h:D[k], none:k === "none" })));
  const it = item({ cat:"cts-mistake", q:`${name} solved ${MQx(q.text)}:`, working:lines, ask:`What went wrong?`, mc:shuffle(opts), why:why(solveWhy(q)) });
  return withModel(it, q, kind === "div" ? null : "corner", kind === "div" ? { after:true } : null);
}
/* a ≠ 1: divide every term first */
function qDivide(q){
  const it = item({ cat:"cts-lead", q:`A square needs one ${MQx("x²")}. Divide every term by ${MQx(nfmt(q.a))}.`, lines:[`<span class="qx">${MH(q.text)}</span>`, `<span class="lab">becomes</span>@F0@`],
    fields:[FRAME(["x² ", BX(q.B, [{ v:Fr(q.b), msg:`Divide the ${MQx("x")} term by ${MQx(nfmt(q.a))} too.` }], true), "x ", BX(q.C, [{ v:Fr(q.c), msg:`Divide the number by ${MQx(nfmt(q.a))} too.` }], true), " = 0"])],
    why:why(SOL(`${MQx(`${q.text}`)}: divide every term by ${MQx(nfmt(q.a))}: ${MQx(`x² ${tX(q.B)} ${sgnW(q.C)} = 0`)}.`)) });
  return withModel(it, q, null, { after:true });
}
/* in context: a rectangle; a number */
function qContext(kind){
  let q, it;
  for(let t = 0; t < 200; t++){
    const w = rnd(2, 9), p = 2 * rnd(1, 5);
    q = Q2(1, p, -w * (w + p), "move");
    if(q && !USED.has("ctx" + q.b + q.c)){ USED.add("ctx" + q.b + q.c); break; }
  }
  const w = q.sol.v.find(v => v > 0), neg = q.sol.v.find(v => v < 0), p = q.b, A = -q.c;
  if(kind === "rect"){
    it = item({ cat:"cts-context", q:`A rectangle is ${p} m longer than it is wide, and its area is ${A} m². Its width is ${MQx("x")} m, so ${MQx(`x(x + ${p}) = ${A}`)}: ${MQx(q.text)}. Find the width.`,
      lines:[`<span class="lab">width</span><span class="eqS">=</span>@F0@<span class="unitW">m</span>`],
      fields:[NUM(Fr(w), [{ v:Fr(neg), msg:`That answers the equation, but a width can't be negative: the other answer is the width.` }, { v:Fr(w + p), msg:`That's the length: the width is ${p} m less.` }])],
      why:why(SOL(`${solveWhy(q)} A width can't be negative, so the width is ${MQx(nfmt(w))} m (and the length ${MQx(nfmt(w + p))} m: ${MQx(`${w} × ${w + p} = ${A}`)}).`)) });
  } else {
    const name = who();
    it = item({ cat:"cts-context", q:`${name} thinks of a positive number. Its square, plus ${p} times the number, is ${A}. What is the number?`,
      lines:[`<span class="lab">the number</span><span class="eqS">=</span>@F0@`],
      fields:[NUM(Fr(w), [{ v:Fr(neg), msg:`That solves ${MQx(q.text)}, but the number is positive.` }])],
      why:why(SOL(`${MQx(q.text)}. ${solveWhy(q)} The number is positive: ${MQx(nfmt(w))}.`)) });
  }
  return withModel(it, q, "add");
}
/* Mixed, Spicy: the proof of the quadratic formula */
function qProof(kind){
  const q = makeProof();
  let it;
  if(kind === "add"){
    it = item({ cat:"cts-proof", q:`Proving the quadratic formula: ${MQx("ax² + bx + c = 0")} becomes ${MQx(`x² + ${F("b", "a")}x = −${F("c", "a")}`)}.`, ask:`What is added to both sides to complete the square?`,
      mc:shuffle([{ h:MQx(`(${F("b", "2a")})²`), ok:true }, { h:MQx(`(${F("b", "a")})²`) }, { h:MQx(F("b", "2a")) }, { h:MQx(F("b²", "2a")) }]),
      why:why(SOL(`Half of ${MQx(F("b", "a"))} is ${MQx(F("b", "2a"))}: the corner is ${MQx(`(${F("b", "2a")})² = ${F("b²", "4a²")}`)}, added to both sides.`)) });
    return withModel(it, q, "halve");
  }
  it = item({ cat:"cts-proof", q:`Proving the quadratic formula:`, working:`<span class="nw">${MH(`(x + ${F("b", "2a")})² = ${F("b² − 4ac", "4a²")}`)}</span>`, ask:`Which line comes next?`,
    mc:shuffle([{ h:MQx(`x + ${F("b", "2a")} = ±${F(R("b² − 4ac"), "2a")}`), ok:true }, { h:MQx(`x + ${F("b", "2a")} = ${F(R("b² − 4ac"), "2a")}`) },
      { h:MQx(`x + ${F("b", "2a")} = ±${F(R("b² − 4ac"), "4a²")}`) }, { h:MQx(`x = ±${F(R("b² − 4ac"), "2a")}`) }]),
    why:why(SOL(`Two squares are equal, so their sides are equal or opposite: the square root of both sides, ${MQx("±")}. ${MQx(`${R("4a²")} = 2a`)}. Then take ${MQx(F("b", "2a"))} away: ${MQx(`x = ${F(`−b ± ${R("b² − 4ac")}`, "2a")}`)}.`)) });
  return withModel(it, q, "one");
}
/* Mixed, Spicy: the discriminant */
function qDisc(q){
  const D = q.b * q.b - 4 * q.a * q.c, n = q.sol.n;
  const opts = [{ h:`Two solutions`, ok:n === 2 }, { h:`One solution`, ok:n === 1 }, { h:`No real solutions`, ok:n === 0 }];
  const it = item({ cat:"cts-roots", q:`Use ${MQx("b² − 4ac")} to decide how many real solutions ${MQx(`${quadW(q.a, q.b, q.c)} = 0`)} has.`, mc:opts,
    why:why(SOL(`${MQx(`b² − 4ac = ${q.b < 0 ? "(" + nfmt(q.b) + ")" : nfmt(q.b)}² − 4 × ${nfmt(q.a)} × ${q.c < 0 ? "(" + nfmt(q.c) + ")" : nfmt(q.c)} = ${nfmt(D)}`)}: ${D > 0 ? "positive, two solutions" : D === 0 ? "zero, one solution" : "negative, no real solutions"}. It is the square on the right, ${MQx(`(${xh(q.h)})² = ${fW(q.k)}`)}, times ${MQx(nfmt(4 * q.a * q.a))}.`)) });
  return withModel(it, q, "corner");
}

/* =====================================================================
   THE PAPERS
   ===================================================================== */
const LEVELS = {
  sweet:{ name:"Sweet", ico:"🍬" },
  mild:{ name:"Mild", ico:"🍃" },
  medium:{ name:"Medium", ico:"🌶️" },
  spicy:{ name:"Spicy", ico:"🔥" }
};
const ORDER = ["sweet", "mild", "medium", "spicy"];
const DESC = {
  form:{
    sweet:"Positive areas, even x terms: halve 10x, the corner that completes x² + 8x, x² + 8x + 16 = (x + 4)², the corner filled from the ones, expand to check. The model is beside you.",
    mild:"Bigger numbers and halves (x² + 5x): completed square form in boxes, spot the mistake, the missing number, the smallest value. The model is beside you.",
    medium:"Negative examples: x² − 8x + 5 and too few ones to fill the corner. Type the completed square form; the turning point. The model on request.",
    spicy:"a ≠ 1 (2x² + 12x + 5), halves with negatives, why x² − 6x + 13 is always positive, working backwards, the turning point. The model on request."
  },
  solve:{
    sweet:"Positive areas: x² + 6x = 16. Add the corner to both sides, (x + 3)² = 25, x + 3 = ±5, then both answers. The model is beside you.",
    mild:"x² + 10x − 11 = 0: move the number first. Bigger numbers, odd x terms, spot the mistake, which is a solution. The model is beside you.",
    medium:"Negative examples (x² − 6x + 8 = 0), exact surd answers like −3 ± √5, a square that is negative, one solution. The model on request.",
    spicy:"a ≠ 1 (divide first), surds over 2, a rectangle's width, a number puzzle, one answer or none, spot the mistake. The model on request."
  },
  mix:{
    sweet:"Both: the corner, completed square form in boxes, add the corner to both sides, x + 3 = ±5, both answers. The model is beside you.",
    mild:"Halves, completed square form, the smallest value, solving from = 0, spot the mistake, which is a solution. The model is beside you.",
    medium:"Negative examples in both: typed completed square forms, the turning point, surd answers, how many solutions. The model on request.",
    spicy:"a ≠ 1 in both, the proof of the quadratic formula, the discriminant, a rectangle's width, why it is always positive. The model on request."
  }
};
const posF = q => !q.neg;
const negF = q => q.neg;
const wholeRoots = q => q.sol.v.every(v => Number.isInteger(Math.round(v * 1e9) / 1e9));
const sqK = q => !!q.sq && q.k.n > 0;
function paperForm(lv){
  if(lv === "sweet") return [
    () => qHalf(F1(FM.pos(1, 6), posF)),
    () => qCorner(F1(FM.pos(1, 6), posF)),
    () => qIdentity(F1(FM.pos(1, 6), posF)),
    () => qFormBox(F1(FM.pos(1, 5), posF), "corner"),
    () => qFormBox(F1(FM.pos(2, 6), posF), "corner"),
    () => qIdentity(F1(FM.pos(4, 8), posF)),
    () => qExpand(F1(FM.pos(1, 6), posF)),
    () => qWhichForm(F1(FM.pos(1, 6), posF)),
    () => qFormBox(F1(FM.pos(3, 7), posF), "corner"),
    () => qCorner(F1(FM.pos(5, 9), posF))
  ];
  if(lv === "mild") return [
    () => qIdentity(F1(FM.posOdd(1, 5), posF)),
    () => qFormBox(F1(FM.pos(4, 10), posF), "L"),
    () => qFormBox(F1(FM.pos(2, 8), posF), "L"),
    () => qMistakeForm(F1(FM.pos(2, 7), posF), pick(["nohalf", "forgot", "added"])),
    () => qMissingC(F1(FM.pos(2, 9), posF)),
    () => qFormBox(F1(FM.posOdd(1, 5), posF), "L"),
    () => qExpand(F1(FM.pos(3, 9), posF)),
    () => qMin(F1(FM.pos(2, 8), posF)),
    () => qCorner(F1(FM.posOdd(2, 6), posF)),
    () => qFormBox(F1(FM.pos(6, 10), posF), "L")
  ];
  if(lv === "medium") return [
    () => qFormT(F1(FM.negx(1, 6), q => q.neg && q.b < 0)),
    () => qFormT(F1(FM.few(2, 6), q => q.neg && q.b > 0)),
    () => qFormT(F1(FM.posOdd(1, 6), posF)),
    () => qWhichForm(F1(FM.negx(2, 7), q => q.b < 0)),
    () => qMin(F1(FM.negx(1, 7), q => q.b < 0)),
    () => qMistakeForm(F1(FM.negx(2, 7), q => q.b < 0), pick(["sign", "forgot", "added"])),
    () => qIdentity(F1(FM.negx(2, 9), q => q.b < 0), true),
    () => qFormT(F1(FM.negx(4, 9), q => q.b < 0)),
    () => qVertex(F1(FM.few(2, 7), q => q.neg)),
    () => qExpand(F1(FM.negx(1, 6), q => q.b < 0 && q.c > 0), true)
  ];
  return [
    () => qFormT(F1(FM.lead(false), q => q.a !== 1)),
    () => qFormT(F1(FM.lead(true), q => q.a !== 1 && q.b < 0)),
    () => qPositive(F1(FM.negx(2, 8), q => q.b < 0 && q.qv.n > 0 && q.c > 0)),
    () => qVertex(F1(FM.lead(true), q => q.a !== 1)),
    () => qMin(F1(FM.negx(1, 5, true), q => q.b < 0)),
    () => qMistakeForm(F1(FM.lead(false), q => q.a !== 1), "lead"),
    () => qBack(F1(FM.negx(2, 8), q => q.b < 0)),
    () => qFormT(F1(FM.negx(2, 7, true), q => q.b < 0)),
    () => qWhichForm(F1(FM.lead(true), q => q.a !== 1)),
    () => qFormT(F1(FM.few(1, 6, true), q => q.neg))
  ];
}
function paperSolve(lv){
  if(lv === "sweet") return [
    () => qAddBoth(F1(SV.pos("move", 10), q => !q.neg && Math.abs(q.b) <= 12)),
    () => qSquareEq(F1(SV.pos("move", 10), q => !q.neg && Math.abs(q.b) <= 12)),
    () => qRootStep(F1(SV.pos("move", 10), q => !q.neg && sqK(q))),
    () => qSolve(F1(SV.pos("move", 9), q => !q.neg && Math.abs(q.b) <= 10), "read"),
    () => qSolve(F1(SV.pos("move", 10), q => !q.neg && Math.abs(q.b) <= 12), "read"),
    () => qAddBoth(F1(SV.pos("move", 12), q => !q.neg && q.b >= 8)),
    () => qSquareEq(F1(SV.pos("move", 12), q => !q.neg)),
    () => qCheckSol(F1(SV.pos("move", 10), q => !q.neg)),
    () => qSolve(F1(SV.pos("move", 12), q => !q.neg), "read"),
    () => qSolve(F1(SV.pos("move", 12), q => !q.neg), "read")
  ];
  if(lv === "mild") return [
    () => qMove(F1(SV.pos("zero", 14), q => !q.neg)),
    () => qSolve(F1(SV.pos("zero", 14), q => !q.neg), "add"),
    () => qSolve(F1(SV.pos("zero", 16), q => !q.neg), "add"),
    () => qMistakeSolve(F1(SV.pos("move", 12), q => !q.neg), "one"),
    () => qSquareEq(F1(SV.pos("zero", 14), q => !q.neg)),
    () => qSolve(F1(SV.pos("zero", 13, false), q => !q.neg && q.b % 2 !== 0), "add"),
    () => qMistakeSolve(F1(SV.pos("move", 12), q => !q.neg), "side"),
    () => qSolve(F1(SV.pos("zero", 16), q => !q.neg), "add"),
    () => qCheckSol(F1(SV.pos("zero", 14), q => !q.neg)),
    () => qSolve(F1(SV.pos("move", 13, false), q => !q.neg && q.b % 2 !== 0), "add")
  ];
  if(lv === "medium") return [
    () => qSolve(F1(SV.negW(pick(["zero", "move"])), q => q.neg && q.b < 0)),
    () => qSolve(F1(SV.negW("zero"), q => q.neg && q.b < 0)),
    () => qSolve(F1(SV.surd(false), q => !!q.sol.surd)),
    () => qSolve(F1(SV.surd(true), q => !!q.sol.surd && q.b < 0)),
    () => qHowMany(F1(SV.none(false), q => q.sol.n === 0)),
    () => qSquareEq(F1(SV.negW("move"), q => q.neg && q.b < 0), true),
    () => qSolve(F1(SV.surd(pick([true, false])), q => !!q.sol.surd)),
    () => qHowMany(F1(SV.one(), q => q.sol.n === 1)),
    () => qMistakeSolve(F1(SV.negW("move"), q => q.b < 0 && !!q.sq), "sign"),
    () => qSolve(F1(SV.surd(false, true), q => !!q.sol.surd))
  ];
  return [
    () => qDivide(F1(SV.lead(false), q => q.a !== 1)),
    () => qSolve(F1(SV.lead(false), q => q.a !== 1)),
    () => qSolve(F1(SV.lead(true), q => q.a !== 1 && !!q.sol.surd)),
    () => qContext("rect"),
    () => qSolve(F1(SV.one(), q => q.sol.n === 1)),
    () => qHowMany(F1(SV.none(true), q => q.sol.n === 0)),
    () => qSolve(F1(SV.surd(true, true), q => !!q.sol.surd)),
    () => qContext("num"),
    () => qMistakeSolve(F1(SV.lead(false), q => q.a !== 1 && !!q.sq), "div"),
    () => qSolve(F1(SV.surd(true), q => !!q.sol.surd && q.b < 0))
  ];
}
function paperMix(lv){
  if(lv === "sweet") return [
    () => qCorner(F1(FM.pos(1, 6), posF)),
    () => qIdentity(F1(FM.pos(2, 7), posF)),
    () => qFormBox(F1(FM.pos(1, 5), posF), "corner"),
    () => qAddBoth(F1(SV.pos("move", 10), q => !q.neg && Math.abs(q.b) <= 12)),
    () => qFormBox(F1(FM.pos(2, 7), posF), "corner"),
    () => qSquareEq(F1(SV.pos("move", 10), q => !q.neg)),
    () => qRootStep(F1(SV.pos("move", 10), q => !q.neg && sqK(q))),
    () => qSolve(F1(SV.pos("move", 10), q => !q.neg), "read"),
    () => qWhichForm(F1(FM.pos(1, 6), posF)),
    () => qSolve(F1(SV.pos("move", 12), q => !q.neg), "read")
  ];
  if(lv === "mild") return [
    () => qIdentity(F1(FM.posOdd(1, 5), posF)),
    () => qFormBox(F1(FM.pos(3, 9), posF), "L"),
    () => qMove(F1(SV.pos("zero", 14), q => !q.neg)),
    () => qMistakeForm(F1(FM.pos(2, 7), posF), pick(["nohalf", "forgot", "added"])),
    () => qSolve(F1(SV.pos("zero", 14), q => !q.neg), "add"),
    () => qMin(F1(FM.pos(2, 8), posF)),
    () => qMistakeSolve(F1(SV.pos("move", 12), q => !q.neg), pick(["one", "side"])),
    () => qFormBox(F1(FM.posOdd(1, 5), posF), "L"),
    () => qCheckSol(F1(SV.pos("zero", 14), q => !q.neg)),
    () => qSolve(F1(SV.pos("zero", 16), q => !q.neg), "add")
  ];
  if(lv === "medium") return [
    () => qFormT(F1(FM.negx(1, 6), q => q.neg && q.b < 0)),
    () => qSolve(F1(SV.negW("zero"), q => q.neg && q.b < 0)),
    () => qFormT(F1(FM.few(2, 6), q => q.neg && q.b > 0)),
    () => qSolve(F1(SV.surd(false), q => !!q.sol.surd)),
    () => qVertex(F1(FM.negx(1, 7), q => q.b < 0)),
    () => qHowMany(F1(SV.none(false), q => q.sol.n === 0)),
    () => qWhichForm(F1(FM.negx(2, 7), q => q.b < 0)),
    () => qSolve(F1(SV.surd(true), q => !!q.sol.surd && q.b < 0)),
    () => qMistakeSolve(F1(SV.negW("move"), q => q.b < 0 && !!q.sq), "sign"),
    () => qMin(F1(FM.few(2, 6), q => q.neg))
  ];
  return [
    () => qFormT(F1(FM.lead(true), q => q.a !== 1)),
    () => qSolve(F1(SV.lead(true), q => q.a !== 1 && !!q.sol.surd)),
    () => qProof("add"),
    () => qDisc(F1(SV.none(true), q => q.sol.n === 0)),
    () => qContext("rect"),
    () => qProof("next"),
    () => qPositive(F1(FM.negx(2, 8), q => q.b < 0 && q.qv.n > 0 && q.c > 0)),
    () => qSolve(F1(SV.surd(true, true), q => !!q.sol.surd)),
    () => qDisc(F1(SV.surd(false), q => !!q.sol.surd)),
    () => qBack(F1(FM.negx(2, 8), q => q.b < 0))
  ];
}
function buildPaper(lv, scope){
  scope = scope || CFG.scope;
  USED = new Set(); lastNames = []; UIDQ = 0;
  const gens = scope === "form" ? paperForm(lv) : scope === "solve" ? paperSolve(lv) : paperMix(lv);
  return gens.map(g => g());
}

/* =====================================================================
   THE MODEL: the tool's board for this question, stopped short of the answer
   ===================================================================== */
const onRequest = () => Q.levelKey === "medium" || Q.levelKey === "spicy";
/* gated: the gate covers the board (on request and not asked for yet, or a board that would give the answer away) */
const gated = it => !!(it && it.mq && !it.settled && (it.after || (onRequest() && !it.modelOpen)));
function quizSteps(){
  S.set.tab = S.q.tab; S.set.neg = !!S.q.neg; S.set.minstep = !!(MQ && MQ.minstep);
  buildSteps();
}
function limitStep(){
  if(!MQ || !MQ.mq || !S.q) return 1;
  if(MQ.settled) return lastStep();
  const i = MQ.stop ? IDX[MQ.stop] : null;
  return i == null ? lastStep() : Math.max(1, i);
}
/* a wrong first answer plays the model to the answer */
function ansStep(){
  const i = IDX[ansStepId()];
  return i == null ? lastStep() : i;
}
function keepModel(){ if(MQ && MQ.mq){ MQ.V = Object.assign({}, S.V); MQ.mStep = S.step; MQ.negMode = S.set.negMode; } }
function loadModel(it, force){
  if(MQ === it && !force) return;
  if(MQ !== it) keepModel();
  MQ = it; S.tw = null; S.vary = null; S.drag = null;
  if(!it || !it.mq){ S.q = null; ST = []; IDX = {}; return; }
  S.q = it.mq;
  if(it.negMode) S.set.negMode = it.negMode;
  quizSteps();
  if(it.V) S.V = Object.assign({}, it.V);
  else { seedX(); it.V = Object.assign({}, S.V); }
  tlKey = ""; scaleKey = ""; SC = null; hintKey = "";
  S.step = clamp(it.mStep || 1, 1, limitStep()); S.pr = 1;
}
/* the board in real pixels. The tool's layout() with the page around its board left out (no statement above it here):
   the same margins, the same scale rule (the whole story measured once, so the board never zooms between steps). */
function modelLayout(){
  const wrap = $("boardWrap");
  const Wd = Math.max(260, wrap.clientWidth), Hd = Math.max(220, wrap.clientHeight);
  const fs = clamp(Math.min(Wd / 40, Hd / 24), 12, 20);
  const q = S.q, top = fs * .2;
  const xhL = q.tab === 3 ? `x + ${F("b", "2a")}` : W.xh || "x + 1";
  const ml = fs * Math.max(4.2, 2 + emW(xhL) * 1.02), mt = fs * 3.7, mr = fs * 1.6, mb = fs * (q.tab === 1 && S.set.minstep ? 2.3 : q.tab === 2 ? 1.9 : 1.2);
  let pillPx = 0;
  if(q.tab === 1 && q.a !== 1){ const ah2 = fW(fM(Fr(q.a), q.h2)); pillPx = fs * (2.8 + 1.3 * Math.max(emW(nfmt(q.c)) + 1, emW(sgnW(q.qv)), q.neg ? 0 : emW(`+ ${nfmt(q.c)} − ${ah2}`))); }
  const box = { x:fs * .6 + ml, y:top + mt, w:Math.max(80, Wd - fs * 1.2 - ml - mr - pillPx), h:Math.max(80, Hd - top - mt - mb) };
  G = { W:Wd, H:Hd, fs, fz:1, top, side:0, box };
  const sk = [q.uid, Wd, Hd, fs, box.w, box.h, ST.length, S.set.negMode].join("|");
  if(sk !== scaleKey || !SC){ scaleKey = sk; SC = scaleFor(box); }
  G.u = SC.u;
  G.ox = box.x - SC.x0 * SC.u + Math.max(0, (box.w - SC.w * SC.u) / 2);
  G.oy = box.y - SC.y0 * SC.u + Math.max(0, (box.h - SC.h * SC.u) / 2) * .35;
}
function drawBoard(){
  modelLayout();
  const key = [S.q.uid, G.W, G.H, G.fs, G.ox, G.oy, G.u, ST.length, xNow(), S.set.negMode].join("|");
  if(key !== tlKey){ tlKey = key; buildTL(); }
  renderBoard();
}
let hintKey = "";
const LOCK = `<span class="lock">Check your answer to see the rest.</span>`;
function fitHint(){
  const h = $("bHint"), key = (S.q && S.q.uid) + "|" + ST.length + "|" + (MQ && MQ.settled) + "|" + S.set.negMode + "@" + h.clientWidth;
  if(key === hintKey) return;
  hintKey = key;
  const keep = h.innerHTML; h.style.minHeight = "";
  let mx = 0;
  ST.forEach((s, i) => { if(!i) return; h.innerHTML = `<span><b>${i}. ${s.t}</b> ${s.tip} ${LOCK}</span>`; mx = Math.max(mx, h.scrollHeight); });
  h.innerHTML = keep; h.dataset.sig = "\u0000";
  h.style.minHeight = Math.min(mx, 150) + "px";
}
function renderHint(){
  const h = $("bHint");
  if(!S.q || gated(MQ)){ if(h.dataset.sig !== ""){ h.innerHTML = ""; h.dataset.sig = ""; h.style.minHeight = ""; } return; }
  fitHint();
  const k = S.step, st = ST[k], lim = limitStep();
  const html = st ? `<span><b>${k}. ${st.t}</b> ${st.tip}${k >= lim && lim < lastStep() && !S.tw ? " " + LOCK : ""}</span>` : "";
  if(h.dataset.sig !== html){ h.innerHTML = html; h.dataset.sig = html; }
}
const VIEW = { 1:"The area model", 2:"Equal areas", 3:"The proof" };
const canVary = () => !!S.q && !pinned() && S.step > 0 && !(S.q.tab === 3 && stepId(S.step) === "card") && ["pieces", "halve", "L", "corner", "add", "read", "back", "left", "min", "one", "root", "formula", "disc"].includes(stepId(S.step));
const negPieces = () => !!(S.q && S.q.neg && S.q.tab !== 3 && S.q.h.n < 0);
function panelHead(){
  const has = !!S.q && !gated(MQ);
  $("stepBox").style.visibility = has ? "" : "hidden";
  $("varyBtn").style.visibility = has && canVary() ? "" : "hidden";
  $("viewTag").textContent = !S.q ? "" : (S.q.neg ? "Negative example" : VIEW[S.q.tab] || "The model");
  $("viewTag").classList.toggle("neg", !!(S.q && S.q.neg));
  const ns = $("negSeg"); ns.hidden = !(has && negPieces());
  if(!ns.hidden) ns.querySelectorAll("button").forEach(b => b.setAttribute("aria-pressed", String(b.dataset.nm === S.set.negMode)));
  if(!has) return;
  const n = lastStep(), k = S.step, st = ST[k], lim = limitStep();
  $("stepCap").innerHTML = `<b>${k}/${n}</b> ${st ? st.t : ""}`;
  $("mBack").disabled = k <= 1 && !S.tw;
  const locked0 = k >= lim && lim < n && !S.tw;
  $("mNext").disabled = (k >= lim) && !S.tw;
  $("mNext").innerHTML = locked0 ? "Check first" : "Show me &#9656;";
  $("mNext").title = locked0 ? "Check your answer to see the rest of the model" : "Next step of the model";
  $("varyBtn").classList.toggle("on", !!S.vary);
}
function paintModel(){
  const it = MQ, none = !it || !it.mq;
  $("work").classList.toggle("noModel", none);
  $("boardCard").hidden = none;
  if(none) return;
  const g = gated(it);
  $("gate").hidden = !g;
  if(g){
    const after = !!it.after;
    $("gateP").textContent = after ? "The picture for this one would give the answer away. It appears when you've checked your answer." : "Try it first. If you're stuck, the model can help: the area model, step by step.";
    $("gateBtn").hidden = after; $("gateSmall").hidden = after;
  }
  $("boardCard").classList.toggle("isGated", g);
  if(g){ $("board").textContent = ""; renderHint(); panelHead(); return; }
  panelHead(); renderHint();
  /* the head can wrap onto a second row (a long step name, the Take away | Negative pieces switch): the board gives up the room */
  const hh = $("boardCard").offsetHeight - $("boardWrap").offsetHeight;
  if(hh !== headH){ headH = hh; fitBoard(); }
  drawBoard();
  it.mStep = S.step;
}
let headH = 0;
let raf = 0, lastT = 0;
function wake(){ if(!raf){ lastT = performance.now(); raf = requestAnimationFrame(loop); } }
function loop(now){
  raf = 0;
  const dt = Math.min(64, Math.max(0, now - lastT)) * (S.speed || 1); lastT = now;
  let busy = false;
  if(S.tw){
    S.pr += S.tw.dir * dt / S.tw.dur;
    if(S.tw.dir > 0 && S.pr >= 1){ S.pr = 1; S.tw = null; }
    else if(S.tw.dir < 0 && S.pr <= 0){ S.step--; S.pr = 1; S.tw = null; afterStep(); }
    else busy = true;
  }
  if(S.vary) busy = true;
  if(MQ && MQ.mq && !gated(MQ)) paintModel();
  if(busy && !raf) raf = requestAnimationFrame(loop);
}
function startTw(dir){
  const st = ST[S.step];
  if(reduceMotion){ if(dir > 0) S.pr = 1; else { S.step--; S.pr = 1; afterStep(); } S.tw = null; paintModel(); return; }
  S.tw = { dir, dur:st && st.dur || 2000 };
  wake();
}
/* the tool's rules for x around the smallest-value step */
function afterStep(){ if(S.q && stepId(S.step) !== "min" && !pinned()){ const r = xRange(); if(S.V.x < r.lo) S.V.x = r.lo + .013; } }
function modelNext(){
  if(!MQ || !MQ.mq || gated(MQ)) return;
  if(S.tw){ if(S.tw.dir > 0){ S.pr = 1; S.tw = null; paintModel(); } else { S.tw.dir = 1; wake(); } return; }
  if(S.step >= limitStep()) return;
  S.vary = null;
  S.step++; S.pr = 0;
  if(stepId(S.step) === "min") S.xMin0 = S.V.x;
  startTw(1);
}
function modelBack(){
  if(!MQ || !MQ.mq || gated(MQ)) return;
  if(S.tw){ if(S.tw.dir < 0){ S.step--; S.pr = 1; S.tw = null; afterStep(); paintModel(); } else { S.tw.dir = -1; wake(); } return; }
  if(S.step <= 1) return;
  S.vary = null;
  if(stepId(S.step) === "min"){ const r = xRange(); if(S.V.x < r.lo || S.V.x > r.hi) S.V.x = S.xMin0 != null ? S.xMin0 : r.lo + .013; }
  S.pr = 1; startTw(-1);
}
$("mNext").addEventListener("click", modelNext);
$("mBack").addEventListener("click", modelBack);
/* Medium and Spicy: the model on request, and the request is recorded */
$("gateBtn").addEventListener("click", () => {
  const it = cur(); if(!it || !it.mq || it.after) return;
  it.modelOpen = true; if(!it.settled) it.modelUsed = true;
  S.step = 1; S.pr = reduceMotion ? 1 : 0;
  paintModel(); if(!reduceMotion) startTw(1);
});
/* Negative examples with a negative x term: the strips taken away inside the square, or joined on outside as negative pieces */
$("negSeg").addEventListener("click", e => {
  const b = e.target.closest("button[data-nm]"); if(!b || !S.q) return;
  if(S.set.negMode === b.dataset.nm) return;
  S.set.negMode = b.dataset.nm; if(MQ) MQ.negMode = S.set.negMode;
  S.tw = null; S.vary = null;
  const was = stepId(S.step);
  quizSteps(); seedX(); if(MQ) MQ.V = Object.assign({}, S.V);
  S.step = clamp(IDX[was] != null ? IDX[was] : S.step, 1, limitStep()); S.pr = 1;
  tlKey = ""; scaleKey = ""; SC = null; hintKey = "";
  paintModel();
});
/* vary: x sweeps longer and shorter on its own; every piece stretches with it (not when x is pinned at the answer) */
function xLims(){
  const r = xRange(), H = Hnum(), up = isUp(), hi = Math.min(r.hi, SC && SC.X ? SC.X : r.hi);
  if(stepId(S.step) === "min") return { lo:up ? -H : H, hi };
  return { lo:r.lo, hi };
}
function startVary(){
  if(!S.q || gated(MQ) || !G || !canVary()) return;
  if(S.vary){ S.vary = null; wake(); return; }
  const lim = xLims(), base = S.V.x, min = stepId(S.step) === "min";
  S.vary = min ? { t0:performance.now(), dur:3600, base, lo:lim.lo, hi:lim.hi, dir:-1 }
    : { t0:performance.now(), dur:3600, base, lo:lim.lo, hi:Math.min(lim.hi, base * 1.45 + .5), dir:base - lim.lo > (lim.hi - base) ? -1 : 1, amp:.85 };
  wake();
}
$("varyBtn").addEventListener("click", startVary);
document.addEventListener("keydown", e => {
  const tag = (e.target && e.target.tagName) || "";
  if(tag === "INPUT" || tag === "TEXTAREA" || e.ctrlKey || e.metaKey || e.altKey) return;
  if((e.key === "v" || e.key === "V") && MQ && !$("levelModal").classList.contains("open")){ startVary(); e.preventDefault(); }
});
/* drag x along the top edge (the tool's handle) */
const svgEl = $("board");
const live = () => !!(MQ && MQ.mq && S.q && !gated(MQ) && G);
function boardPt(e){ const r = svgEl.getBoundingClientRect(); return { x:(e.clientX - r.left) * G.W / r.width, y:(e.clientY - r.top) * G.H / r.height }; }
svgEl.addEventListener("pointerdown", e => {
  if(!live()) return;
  const h = e.target.closest && e.target.closest(".grab"); if(!h) return;
  e.preventDefault();
  S.vary = null;
  S.drag = { id:e.pointerId, min:stepId(S.step) === "min" };
  try { svgEl.setPointerCapture(e.pointerId); } catch(err){}
});
svgEl.addEventListener("pointermove", e => {
  if(!S.drag || !live()) return;
  const p = boardPt(e), lim = xLims(), H = Hnum(), up = isUp();
  let v = (p.x - G.ox) / G.u;
  if(S.drag.min){ v = up ? v - H : v + H; v = Math.round(v * 10) / 10; }
  S.V.x = clamp(v, lim.lo, lim.hi);
  S.dragged = true;
  paintModel();
});
const endDrag = () => { if(!S.drag) return; S.drag = null; if(MQ) MQ.V = Object.assign({}, S.V); paintModel(); };
svgEl.addEventListener("pointerup", endDrag);
svgEl.addEventListener("pointercancel", endDrag);

/* =====================================================================
   MARKING
   ===================================================================== */
const ROUNDED = "That's rounded: write it as a fraction, like 5/2 or −1/4.";
function markNum(f, raw){
  if(empty(raw)) return { invalid:"Type your answer first." };
  const v = readQ(raw);
  if(!v) return { invalid:/√|sqrt/i.test(String(raw)) ? "This answer doesn't need a square root: type a number." : "Type a number, like 9, −3 or 5/2." };
  if(fEq(v, f.ans)) return { ok:true };
  if(isDec(raw) && !terminates(f.ans) && Math.abs(fV(v) - fV(f.ans)) < .006) return { nudge:ROUNDED };
  const sl = (f.slips || []).find(x => x.v && fEq(x.v, v));
  if(sl) return { ok:false, why:sl.msg };
  if(fEq(fN(v), f.ans)) return { ok:false, why:"Check the sign." };
  return { ok:false };
}
function markFrame(f, s){
  const res = [];
  for(const tk of f.toks){
    if(tk.t !== "box") continue;
    const b = f.base + tk.i, raw = s.vals[b];
    if(empty(raw)) return { invalid:"Fill in every box." };
    let v = readQ(raw);
    if(!v) return { invalid:"Type a number in each box, like 3, −2 or 5/2." };
    if(tk.signed){
      const sg = s.sgn[b];
      if(!sg) return { invalid:"Choose + or − with the ± button." };
      if(v.n < 0) return { nudge:"The sign is chosen with the ± button: type just the number in the box." };
      if(sg < 0) v = fN(v);
    }
    const ok = fEq(v, tk.ans);
    let why = null;
    if(!ok){
      if(isDec(raw) && !terminates(tk.ans) && Math.abs(fV(v) - fV(tk.ans)) < .006) return { nudge:ROUNDED };
      const sl = (tk.slips || []).find(x => x.v && fEq(x.v, v));
      if(sl) why = sl.msg; else if(fEq(fN(v), tk.ans)) why = "Check the sign.";
    }
    res.push({ b, ok, why });
  }
  res.forEach(r => { s.boxOk[r.b] = r.ok; });
  const ok = res.every(r => r.ok);
  return { ok, why:ok ? null : ((res.find(r => !r.ok && r.why) || {}).why || null) };
}
function markRoots(f, s){
  const typed = [];
  for(let j = 0; j < f.n; j++){
    const raw = s.vals[f.base + j];
    if(empty(raw)) return { invalid:f.n > 1 ? "Fill in both answers." : "Type your answer first." };
    const r = readRoot(raw);
    if(r.err) return { invalid:r.err };
    typed.push(r);
  }
  for(const t of typed){
    if(f.surd && !t.root && f.v.some(v => Math.abs(v - t.v) < .02)) return { nudge:"That's a decimal, rounded. Leave the answer exact, with a square root sign: like −3 + √5." };
    const sn = surdNudge(t);
    if(sn && f.v.some(v => Math.abs(v - t.v) < 1e-7)) return { nudge:sn };
  }
  const left = f.v.slice();
  const okEach = typed.map(t => { const k = left.findIndex(v => Math.abs(v - t.v) < 1e-7); if(k >= 0){ left.splice(k, 1); return true; } return false; });
  okEach.forEach((ok, j) => { s.boxOk[f.base + j] = ok; });
  if(okEach.every(Boolean)) return { ok:true };
  const tv = typed.map(t => t.v);
  const same = (A, B) => A.length === B.length && A.every(a => B.some(b => Math.abs(a - b) < 1e-7)) && B.every(b => A.some(a => Math.abs(a - b) < 1e-7));
  const sl = (f.slips || []).find(x => same(x.vals, tv));
  if(sl) return { ok:false, why:sl.msg };
  if(f.n === 2 && Math.abs(tv[0] - tv[1]) < 1e-7 && okEach.some(Boolean)) return { ok:false, why:"There are two answers: the square root can be + or −." };
  if(f.n === 2 && okEach.some(Boolean)) return { ok:false, why:"One of them is right." };
  return { ok:false };
}
function markExpr(f, raw){
  if(empty(raw)) return { invalid:"Type your answer first." };
  const ex = parsePoly(raw);
  if(ex.err) return { invalid:PARSE_MSG[ex.err] || "That can't be read: type it like (x + 3)^2 + 2." };
  const sh = csfShape(ex.n), aw = f.a === 1 ? "" : f.a;
  if(pEq(ex.p, f.P)){
    if(sh.ok) return { ok:true };
    if(sh.why === "coef") return { nudge:`That's equal, but take ${f.a} out of the x terms first: write it as ${aw}(x + …)² + ….` };
    return { nudge:`That's equal, but it isn't in completed square form: write it as ${aw}(x + …)² + …, one square and a number.` };
  }
  const t = ahq(ex.p);
  if(!t) return { ok:false, why:`Completed square form still has an ${MQx("x²")} in it: ${aw}(x + …)² + ….` };
  if(!fEq(t.a, Fr(f.a))) return { ok:false, why:f.a === 1 ? `Expand yours: it has ${MQx(fW(t.a) + "x²")}, not ${MQx("x²")}.` : `The number in front of the bracket is the ${MQx(nfmt(f.a))} taken out of the ${MQx("x")} terms.` };
  if(!fEq(t.h, f.h)){
    if(fEq(t.h, f.B)) return { ok:false, why:`Halve the ${MQx("x")} term: half of ${MQx(fW(f.B))} is ${MQx(fW(f.h))}.` };
    if(fEq(t.h, fN(f.h))) return { ok:false, why:`Check the sign inside the bracket: ${MQx(`x² ${tX(f.B)}`)} comes from ${MQx(`(${xh(f.h)})²`)}.` };
    return { ok:false, why:`Check the number in the bracket: half of ${MQx(fW(f.B))}.` };
  }
  const c = Fr(f.c), ah2 = fM(Fr(f.a), fM(f.h, f.h));
  if(fEq(t.q, c)) return { ok:false, why:`The corner, ${MQx(fW(ah2))}, was added to make the square: take it away again.` };
  if(fEq(t.q, fA(c, ah2))) return { ok:false, why:`The corner is taken away, not added: ${MQx(`${nfmt(f.c)} − ${fW(ah2)}`)}.` };
  if(f.a !== 1 && fEq(t.q, fS(c, fM(f.h, f.h)))) return { ok:false, why:`The corner is inside the bracket, so it is multiplied by ${MQx(nfmt(f.a))}.` };
  return { ok:false, why:`The bracket is right; check the number on the end.` };
}
function markStep(it, s){
  if(s.t === "fields"){
    s.boxOk = {};
    const res = s.fields.map(f => f.t === "num" ? markNum(f, s.vals[f.base]) : f.t === "frame" ? markFrame(f, s) : f.t === "roots" ? markRoots(f, s) : markExpr(f, s.vals[f.base]));
    const inv = res.find(r => r.invalid); if(inv){ s.boxOk = null; return { invalid:inv.invalid }; }
    const nud = res.find(r => r.nudge); if(nud){ s.boxOk = null; return { nudge:nud.nudge }; }
    const marks = res.map(r => !!r.ok), ok = marks.every(Boolean), slip = res.map(r => r.why).find(Boolean);
    return { ok, marks, fix:ok ? null : (slip ? `${slip} ` : "") + s.why() };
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
const lvl = () => LEVELS[Q.levelKey];
const stacked = () => window.innerWidth <= 980;
function setPrompt(msg, kind){ const f = $("fb"); if(!f) return; f.className = "fb" + (kind ? " " + kind : ""); f.innerHTML = msg; }
function feedback(it){
  const s = it.steps[0];
  if(s.first === null){
    if(s.nudgeText) return setPrompt(s.nudgeText, "warn");
    if(!it.mq || it.after) return setPrompt("", "");
    const arr = `<span class="hIco" aria-hidden="true">${stacked() ? "↓" : "→"}</span>`;
    if(gated(it)) return setPrompt(`${arr}<span>Stuck? You can ask for the model.</span>`, "hint");
    return setPrompt(`${arr}<span>${it.mq.tab === 3 ? "The model shows the proof on the area model: Show me if it helps." : it.mq.tab === 2 ? "The model keeps the two sides equal: Show me if it helps." : "Use the model if it helps: Show me, or drag the length of " + LV("x") + "."}</span>`, "hint");
  }
  if(s.skipped) return setPrompt(`<b>Skipped.</b> ${s.why()}`, "bad");
  if(s.first) return setPrompt(`<b>✓ Right first time!</b>`, "good");
  if(s.last) return setPrompt(`<b>✓ Fixed — well done.</b>`, "fixed");
  if(s.nudgeText) return setPrompt(s.nudgeText, "warn");
  setPrompt(`<b>Not quite.</b> ${s.fixText || s.why()}`, "bad");
}
const markCls = (s, i) => s.marks ? (s.marks[i] ? " right" : " wrong") : "";
const boxCls = (s, b, i) => s.boxOk && s.boxOk[b] != null && s.marks ? (s.boxOk[b] ? " right" : " wrong") : markCls(s, i);
const sgnBtn = (s, b, locked) => { const sv = s.sgn[b]; return `<button class="sgn${sv ? " set" : ""}" type="button" data-sg="${b}"${locked ? " disabled" : ""} aria-label="Plus or minus">${sv === 1 ? "+" : sv === -1 ? "−" : "±"}</button>`; };
function fieldHTML(s, f, i){
  const locked = s.last || s.skipped, ro = locked ? " readonly" : "";
  const val = j => s.vals[j] == null ? "" : esc(s.vals[j]);
  if(f.t === "num") return `<input class="cell ans${f.wide || !fInt(f.ans) ? " wide" : ""}${boxCls(s, f.base, i)}" data-v="${f.base}" inputmode="text" autocomplete="off" autocapitalize="off" spellcheck="false" value="${val(f.base)}"${ro} aria-label="Your answer">`;
  if(f.t === "expr") return `<input class="cell expr${markCls(s, i)}" data-v="${f.base}" data-kind="expr" autocomplete="off" autocapitalize="off" spellcheck="false" value="${val(f.base)}"${ro} aria-label="Your answer">`;
  if(f.t === "roots"){
    const box = j => `<input class="cell rt${f.surd ? " surd" : ""}${boxCls(s, f.base + j, i)}" data-v="${f.base + j}" data-kind="root" inputmode="text" autocomplete="off" autocapitalize="off" spellcheck="false" value="${val(f.base + j)}"${ro} aria-label="Answer ${j + 1}">`;
    const L = `<span class="qx">${MH(f.lhs)}</span><span class="eqS">=</span>`;
    let h = `<span class="rootsRow">${L}${box(0)}`;
    for(let j = 1; j < f.n; j++) h += `<span class="orW">or</span>${L}${box(j)}`;
    return h + `</span>`;
  }
  /* a frame: the maths printed, a box (and a ± button) where a number goes */
  return `<span class="frame">` + f.toks.map(tk => {
    if(tk.t === "p") return `<span class="fp">${MH(tk.s)}</span>`;
    const b = f.base + tk.i;
    return (tk.signed ? sgnBtn(s, b, locked) : "") + `<input class="cell fbx${tk.wide ? " wide" : ""}${boxCls(s, b, i)}" data-v="${b}" inputmode="text" autocomplete="off" autocapitalize="off" spellcheck="false" value="${val(b)}"${ro} aria-label="A box">`;
  }).join("") + `</span>`;
}
const fillF = (h, s) => h.replace(/@F(\d+)@/g, (_, j) => fieldHTML(s, s.fields[+j], +j));
function answerHTML(it, s){
  if(s.t === "mc"){
    const locked = s.last || s.skipped;
    return `<div class="mcList">` + s.opts.map((o, i) => {
      const st = s.marks && s.marks[i] != null ? (s.marks[i] ? " right" : " wrong") : "", show = locked && o.ok ? " right" : "";
      return `<button class="mcOpt${s.sel === i ? " on" : ""}${st || show}${o.none ? " noneOpt" : ""}" type="button" data-opt="${i}"${locked ? " disabled" : ""}><span class="key">${"ABCD"[i]}</span><span class="mo">${o.h}</span></button>`;
    }).join("") + `</div>`;
  }
  let h = it.lines.map(L => `<div class="eqLine">${fillF(L, s)}</div>`).join("");
  const locked = s.last || s.skipped;
  if(locked) return h;
  const ex = s.fields.find(f => f.t === "expr"), rt = s.fields.find(f => f.t === "roots");
  if(ex){
    h += `<div class="preview" id="pv"></div><div class="keys">` + ["x", "²", "(", ")", "−", "/"].map(k => `<button type="button" class="kb" data-ins="${k}">${k === "x" ? LV("x") : k === "²" ? LV("x") + "²" : k}</button>`).join("")
      + `<span class="typeHint">Type it like <kbd>(x + 3)^2 + 2</kbd>${it.mq && it.mq.a !== 1 ? " or <kbd>2(x − 1)^2 − 5</kbd>" : ""}; a fraction like <kbd>5/2</kbd></span></div>`;
  } else if(rt){
    h += `<div class="preview" id="pv"></div><div class="keys">` + (rt.surd ? ["√", "(", ")", "−", "/"] : ["−", "/"]).map(k => `<button type="button" class="kb" data-ins="${k}"${k === "√" ? ' aria-label="Square root"' : ""}>${k === "√" ? `<span class="rad kbRad">${RADSVG}<span class="ri">&#8199;</span></span>` : k}</button>`).join("")
      + `<span class="typeHint">${rt.surd ? "Exact, with the √ key or sqrt: <kbd>−3 + sqrt5</kbd>, <kbd>(−5 + sqrt13)/2</kbd>" : rt.n > 1 ? "In either order" : "A whole number or a fraction, like <kbd>5/2</kbd>"}</span></div>`;
  } else if(s.fields.some(f => f.t === "frame" && f.toks.some(t => t.signed))){
    h += `<div class="typeHint">A number in each box${it.hint === "fr" ? " (a fraction like <kbd>5/2</kbd>)" : ""}. Press <b>±</b> to choose + or −.</div>`;
  } else if(it.hint === "fr" || s.fields.some(f => (f.t === "num" && !fInt(f.ans)) || (f.t === "frame" && f.toks.some(t => t.t === "box" && !fInt(t.ans))))){
    h += `<div class="typeHint">Type a fraction like <kbd>5/2</kbd> where it isn't a whole number.</div>`;
  }
  return h;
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
  preview();
}
/* a line of maths stays on one row: it is set smaller until it fits (no smaller than 60%), and only then wraps */
function fitEqs(){
  $("qCard").querySelectorAll(".eqLine, .working").forEach(el => {
    el.style.fontSize = ""; el.classList.add("one");
    const base = parseFloat(getComputedStyle(el).fontSize);
    let f = base, guard = 0;
    const over = () => el.scrollWidth > el.clientWidth + 1;
    while(over() && f > base * .6 && guard++ < 20){ f *= .95; el.style.fontSize = f + "px"; }
    if(over()) el.classList.remove("one");
  });
}
/* a typed answer, set out as maths as it is typed */
function preview(){
  const pv = $("pv"); if(!pv) return;
  const it = cur(), s = it.steps[0];
  const ex = s.fields.find(x => x.t === "expr"), rt = s.fields.find(x => x.t === "roots");
  if(ex){
    const raw = s.vals[ex.base];
    if(empty(raw)){ pv.innerHTML = `<span class="pvL">Reads as</span><span class="pvE muted">…</span>`; return; }
    const r = parsePoly(raw);
    pv.innerHTML = r.err ? `<span class="pvL">Reads as</span><span class="pvE bad">${PARSE_MSG[r.err] || "?"}</span>` : `<span class="pvL">Reads as</span><span class="pvE">${polyH(raw)}</span>`;
    return;
  }
  if(rt){
    const parts = [];
    for(let j = 0; j < rt.n; j++){
      const raw = s.vals[rt.base + j];
      if(empty(raw)){ parts.push(`<span class="muted">…</span>`); continue; }
      const r = readRoot(raw);
      parts.push(r.err ? `<span class="bad">?</span>` : rootH(raw));
    }
    pv.innerHTML = `<span class="pvL">Reads as</span><span class="pvE">${MH(rt.lhs)} = ${parts.join(` <span class="orW">or</span> ${MH(rt.lhs)} = `)}</span>`;
  }
}
let lastInput = null;
function bindCard(){
  const card = $("qCard"), it = cur(), s = it.steps[0];
  lastInput = card.querySelector("input[data-v]:not([readonly])");
  card.querySelectorAll("input[data-v]").forEach(inp => {
    inp.addEventListener("focus", () => { lastInput = inp; });
    inp.addEventListener("input", () => {
      const b = +inp.dataset.v;
      /* a sign typed into a box with a ± button moves onto the button */
      const sb = card.querySelector(`[data-sg="${b}"]`);
      if(sb){
        const m = inp.value.match(/^\s*([+\-−–])/);
        if(m){ s.sgn[b] = m[1] === "+" ? 1 : -1; inp.value = inp.value.replace(/^\s*[+\-−–]\s*/, ""); sb.textContent = s.sgn[b] > 0 ? "+" : "−"; sb.classList.add("set"); }
      }
      s.vals[b] = inp.value; card.querySelectorAll("input.right, input.wrong").forEach(x => x.classList.remove("right", "wrong"));
      if(inp.dataset.kind) preview();
    });
    inp.addEventListener("keydown", e => {
      if(e.key !== "Enter") return;
      e.preventDefault();
      if(s.last || s.skipped){ next(); return; }
      const all = [...card.querySelectorAll("input[data-v]:not([readonly])")], k = all.indexOf(inp);
      const nextEmpty = all.slice(k + 1).find(x => empty(x.value));
      if(nextEmpty){ nextEmpty.focus(); return; }
      check();
    });
  });
  card.querySelectorAll("[data-sg]").forEach(b => b.addEventListener("click", () => {
    const k = +b.dataset.sg; s.sgn[k] = s.sgn[k] === 1 ? -1 : 1;
    b.textContent = s.sgn[k] > 0 ? "+" : "−"; b.classList.add("set");
  }));
  card.querySelectorAll("[data-ins]").forEach(b => {
    b.addEventListener("mousedown", e => e.preventDefault());
    b.addEventListener("click", () => {
      const inp = lastInput && card.contains(lastInput) && lastInput.dataset.kind ? lastInput : card.querySelector("input[data-kind]:not([readonly])"); if(!inp) return;
      const ins = b.dataset.ins === "²" ? "^2" : b.dataset.ins;
      const a = inp.selectionStart == null ? inp.value.length : inp.selectionStart, z = inp.selectionEnd == null ? a : inp.selectionEnd;
      inp.value = inp.value.slice(0, a) + ins + inp.value.slice(z);
      inp.focus(); inp.setSelectionRange(a + ins.length, a + ins.length);
      s.vals[+inp.dataset.v] = inp.value; preview();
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
  if(it.mq){
    if(MQ !== it) loadModel(it, true);
    quizSteps(); hintKey = ""; tlKey = "";
    if(!ok){ S.tw = null; S.step = ansStep(); S.pr = reduceMotion ? 1 : 0; if(!reduceMotion) startTw(1); }
    else if(it.after || (onRequest() && !it.modelOpen)){ S.tw = null; S.step = it.after ? 1 : S.step; S.pr = reduceMotion ? 1 : 0; if(!reduceMotion) startTw(1); }
  }
  if(window.MMTSubmit && window.MMTSubmit.refresh) window.MMTSubmit.refresh();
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
  if(window.innerWidth <= 980 || $("boardCard").hidden){ if(wrap.style.height) wrap.style.height = ""; $("qCard").style.maxHeight = ""; return false; }
  const work = $("work"), card = $("boardCard");
  const wr = work.getBoundingClientRect(), nav = document.querySelector(".navRow").getBoundingClientRect();
  const lay = getComputedStyle(document.querySelector(".layout"));
  const outside = (wr.top + window.scrollY) + (nav.bottom - wr.bottom) + parseFloat(lay.paddingBottom) + document.querySelector(".brandFoot").offsetHeight;
  const extra = card.offsetHeight - wrap.offsetHeight;
  const want = Math.round(clamp(window.innerHeight - outside - extra - 2, 300, 620));
  const moved = Math.abs(wrap.offsetHeight - want) > 1;
  if(moved) wrap.style.height = want + "px";
  $("qCard").style.maxHeight = "";
  return moved;
}
let rz = 0;
const onResize = () => { cancelAnimationFrame(rz); rz = requestAnimationFrame(() => { fitEqs(); fitBoard(); hintKey = ""; paintModel(); }); };
window.addEventListener("resize", onResize);
if(window.ResizeObserver){ const ro = new ResizeObserver(onResize); ro.observe($("boardWrap")); }

/* =====================================================================
   SCORES, CERTIFICATE, SAVE
   ===================================================================== */
const CAT_NAMES = { "cts-half":"Halving the x term", "cts-corner":"The corner that completes the square", "cts-identity":"Perfect squares: x² + bx + (b/2)²",
  "cts-form":"Completed square form", "cts-check":"Checking: expanding and substituting", "cts-back":"Working backwards", "cts-min":"Smallest value and turning point",
  "cts-step":"A step of the method", "cts-solve":"Solving by completing the square", "cts-roots":"How many solutions", "cts-mistake":"Spot the mistake",
  "cts-lead":"When a ≠ 1", "cts-context":"In context", "cts-proof":"Proving the quadratic formula" };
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
  if(!onRequest()) return "model:beside";
  const withM = Q.items.filter(it => it.mq && !it.after);
  return "model:" + withM.filter(it => it.modelUsed).length + "/" + withM.length;
}
function renderCert(){
  const s = scores(), L0 = lvl();
  const pct = s.total ? Math.round(s.score / s.total * 100) : 0;
  $("certScore").textContent = `${s.score} / ${s.total}`;
  $("certLine").innerHTML = `${CFG.short} &middot; ${L0.name} &middot; ${pct}%`;   // .certSub belongs to the sign-in script
  $("certBreak").innerHTML = CATS.filter(c => s.cats[c]).map(c => `${CAT_NAMES[c]}: ${s.cats[c][0]} / ${s.cats[c][1]}`).join("<br>");
  return { s, pct };
}
function finish(){
  if(!isPartial()) Q.items.forEach(it => { if(!it.settled){ it.settled = true; it.correct = false; it.steps.forEach(s => { if(s.first === null) s.first = false; }); } });
  const { s, pct } = renderCert(), L0 = lvl();
  $("progressFill").style.width = "100%";
  $("certModal").classList.add("open");
  /* No typed answer is ever in the payload — only marks and counts. Object shape: the dashboard gets the labels. */
  const types = CATS.filter(c => s.cats[c]).map(c => ({ typeId:c, label:CAT_NAMES[c], correct:s.cats[c][0], total:s.cats[c][1] }))
    .concat(["level:" + Q.levelKey, "scope:" + CFG.scope, modelTag()]);
  if(window.MMTSave) window.MMTSave({
    tool:CFG.tool, topic:"algebra",
    level:L0.name, levelKey:Q.levelKey,
    score:s.score, total:s.total, percent:pct,
    masteryTopic:CFG.mastery,
    types,
    certificateText:CFG.title + " — " + L0.name + ": " + s.score + "/" + s.total,
    ...(window.MMTSubmit && window.MMTSubmit.fields ? window.MMTSubmit.fields() : {})
  });
}
const CONFETTI_COLOURS = ["#2563eb","#22c55e","#f59e0b","#ec4899","#7c3aed","#ef4444","#14b8a6"];
function confetti(scale){
  if(reduceMotion) return;
  const host = document.createElement("div");
  host.className = "confetti"; host.setAttribute("aria-hidden", "true");
  document.body.appendChild(host);
  const Wv = innerWidth, Hv = innerHeight, bits = [], n = Math.round(56 * (scale || 1));
  for(let i = 0; i < n; i++){
    const e = document.createElement("i"), size = 6 + Math.random() * 7;
    e.style.cssText = "position:absolute;top:0;left:0;width:" + size + "px;height:" + (size * .6) + "px;background:" + CONFETTI_COLOURS[i % CONFETTI_COLOURS.length] + ";border-radius:" + (Math.random() < .3 ? "50%" : "2px") + ";";
    host.appendChild(e);
    bits.push({ e, x:Wv * (.15 + Math.random() * .7), y:-20 - Math.random() * Hv * .35, vx:(Math.random() - .5) * 2.2, vy:2.6 + Math.random() * 3.4, rot:Math.random() * 360, vr:(Math.random() - .5) * 18 });
  }
  const t0 = performance.now();
  (function frameC(now){
    const t = now - t0; let alive = false;
    for(const b of bits){ b.x += b.vx; b.y += b.vy; b.vy += .06; b.rot += b.vr; if(b.y < Hv + 40) alive = true;
      b.e.style.transform = "translate(" + b.x.toFixed(1) + "px," + b.y.toFixed(1) + "px) rotate(" + b.rot.toFixed(0) + "deg)";
      b.e.style.opacity = t > 1500 ? String(Math.max(0, 1 - (t - 1500) / 700)) : "1"; }
    if(alive && t < 2300) requestAnimationFrame(frameC); else host.remove();
  })(t0);
}

/* =====================================================================
   LEVELS + WIRING
   ===================================================================== */
function buildLevelList(){
  $("lvlList").innerHTML = ORDER.map(k => { const L0 = LEVELS[k];
    return `<button class="lvlRow ${k}" type="button" data-k="${k}"><span class="lvlIco">${L0.ico}</span><strong>${L0.name}</strong><span class="d">${DESC[CFG.scope][k]}</span><span class="go">&rsaquo;</span></button>`; }).join("");
  $("lvlList").querySelectorAll(".lvlRow").forEach(b => b.addEventListener("click", () => startLevel(b.dataset.k)));
}
function openLevels(){ $("certModal").classList.remove("open"); $("levelModal").classList.add("open"); }
function startLevel(k){
  keepModel(); MQ = null; S.set.negMode = "take";
  Q.levelKey = k; Q.items = buildPaper(k); Q.i = 0;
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
  const line = "\u{1F3C6} Mills Maths Tools — " + CFG.title + "\n" + `${lvl().name}: ${s.score}/${s.total}\n` + (window.MMTAuth && window.MMTAuth.shareLine ? window.MMTAuth.shareLine() : "");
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
window.__CTQ__ = { S, Q, CFG, LEVELS, ORDER, buildPaper, startLevel, scores, finish, next, check, paint, markStep, markExpr, markFrame, markRoots, markNum,
  readQ, readRoot, parsePoly, csfShape, ahq, modelNext, modelBack, limitStep, ansStep, paintModel, modelTag, settle, loadModel, drawable,
  Q1, Q2, FM, SV, fresh, formWhy, solveWhy, csfW, ansLine,
  qHalf, qCorner, qIdentity, qFormBox, qFormT, qExpand, qWhichForm, qMistakeForm, qMissingC, qMin, qVertex, qPositive, qBack,
  qAddBoth, qSquareEq, qRootStep, qMove, qSolve, qHowMany, qCheckSol, qMistakeSolve, qDivide, qContext, qProof, qDisc,
  fV, fW, Fr, sols, derive, classify, PT,
  get ST(){ return ST; }, get IDX(){ return IDX; }, get MQ(){ return MQ; }, get G(){ return G; } };

})();
