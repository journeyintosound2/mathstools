  /* =====================================================================
     COMPLETE THE SQUARE — WORKSHEET CORE (rebuilt 2026-12-12 on the new teaching tool)
     The maths (exact fractions and surds, the Word-style letters, ax² + bx + c
     → a(x + h)² + q, the solutions) is the TEACHING TOOL'S OWN, copied
     verbatim below from tools/tool-shell/src/complete-the-square.html
     (sections TYPE, EXACT NUMBERS and the start of QUESTIONS, up to
     makeForm). The student quizzes cut the same code from the tool, so the
     paper, the quizzes and the tool agree on every answer. Change those
     sections in the tool → copy them here again.
     The pictures are the tool's pictures drawn in millimetres for paper, in
     its colours: x² purple, the x strips blue, the ones and the corner amber,
     what is taken away pink and hatched.
     ===================================================================== */
  const SITE = "https://www.millsmathstools.au";
  const $ = id => document.getElementById(id);
  const NS = "http://www.w3.org/2000/svg";
  const reduceMotion = false;
  const rnd = (lo, hi) => lo + Math.floor(Math.random() * (hi - lo + 1));
  const pick = a => a[Math.floor(Math.random() * a.length)];
  const coin = () => Math.random() < .5;
  const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
  const lerp = (a, b, t) => a + (b - a) * t;
  const ease = t => t;
  const seg = (p, a, b) => b <= a ? (p >= b ? 1 : 0) : clamp((p - a) / (b - a), 0, 1);
  const gcd = (a, b) => { a = Math.abs(a); b = Math.abs(b); while(b){ [a, b] = [b, a % b]; } return a; };
  const shuffle = a => { const r = a.slice(); for(let i = r.length - 1; i > 0; i--){ const j = Math.floor(Math.random() * (i + 1)); [r[i], r[j]] = [r[j], r[i]]; } return r; };
  const esc = s => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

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

  /* =====================================================================
     ON THE PAPER: maths, gaps, checks
     ===================================================================== */
  const M = s => `<span class="mx">${MH(s)}</span>`;                   /* a piece of maths, Word-style */
  /* a ruled gap to write on (never a box); the key writes the value on the line */
  const GP = (val, key, w) => key ? `<span class="gp k${w ? " " + w : ""}">${val == null ? "" : M(val)}</span>` : `<span class="gp${w ? " " + w : ""}"></span>`;
  const gpW = f => fInt(f) ? (Math.abs(f.n) >= 100 ? "w" : "") : "f";
  /* the checks the automated test reads: every key equation as plain text (not printed) */
  const plain = s => PT(s).replace(/²/g, "^2").replace(/−/g, "-").replace(/×/g, "*").replace(/±/g, "+-");
  const CHK = o => `<span class="eqn chk" data-chk='${JSON.stringify(o).replace(/'/g, "&#39;")}'></span>`;
  const chkId = list => CHK({ t:"id", e:list.map(plain) });                 /* the same polynomial, every x */
  const chkRoots = (q, extra) => CHK(Object.assign({ t:"roots", e:plain(`${quadW(q.a, q.b, q.c)}`), v:q.sol.v }, extra || {}));
  const chkVal = (e, v) => CHK({ t:"val", e:plain(e), v });                 /* a number equals a value */
  const sqW = f => (f.n < 0 || !fInt(f) ? `(${fW(f)})` : fW(f)) + "²";
  const tX = f => (f.n < 0 ? "− " : "+ ") + (fEq(fAbs(f), Fr(1)) ? "" : fW(fAbs(f))) + "x";
  const cTerm = c => c ? (c < 0 ? " − " : " + ") + nfmt(Math.abs(c)) : "";
  const csfW = q => `${q.a === 1 ? "" : nfmt(q.a)}(${xh(q.h)})²${q.qv.n ? " " + sgnW(q.qv) : ""}`;
  const csfWith = (a, h, qv) => `${a === 1 ? "" : nfmt(a)}(${xh(h)})²${qv.n ? " " + sgnW(qv) : ""}`;
  const rootLine = q => q.sq ? `${xh(q.h)} = ±${fW(q.sq)}` : `${xh(q.h)} = ±${rootW(q.k)}`;
  const ansLine = q => q.sol.n === 0 ? "no real solutions" : q.sol.w.length === 2 ? `x = ${q.sol.w[0]} or x = ${q.sol.w[1]}` : `x = ${q.sol.w[0]}`;
  const dOf = q => fN(q.C);

  /* =====================================================================
     THE QUESTIONS (the tool's derive and sols, numbers by level)
     ===================================================================== */
  function Q1(a, b, c){
    if(!b || !c || b % a) return null;
    const q = classify(derive({ tab:1, a, b, c, form:"zero" }));
    if(!q.qv.n) return null;
    q.text = quadW(a, b, c);
    return q;
  }
  function Q2(a, b, c, form){
    if(!b || b % a) return null;
    const q = classify(derive({ tab:2, a, b, c, form:c ? form : "zero" }));
    q.text = q.form === "zero" ? `${quadW(a, b, c)} = 0` : `${quadW(a, b, 0)} = ${nfmt(-c)}`;
    q.sol = sols(q);
    return q;
  }
  const fromRoots = (r1, r2, form, a) => Q2(a || 1, -(a || 1) * (r1 + r2), (a || 1) * r1 * r2, form);
  /* no repeats on a paper */
  function fresh(gen, ok, used, keyOf){
    let last = null;
    for(let t = 0; t < 500; t++){
      const q = gen(); if(!q) continue;
      last = q;
      const key = keyOf ? keyOf(q) : q.tab + "|" + q.a + "|" + q.b + "|" + q.c;
      if(used.has(key)) continue;
      if(ok && !ok(q)) continue;
      used.add(key); return q;
    }
    return last;
  }
  const FM = {
    pos:(lo, hi, cmax) => () => { const B = 2 * rnd(lo, hi); return Q1(1, B, B * B / 4 + rnd(1, cmax || 12)); },
    posOdd:(lo, hi) => () => { const B = 2 * rnd(lo, hi) + 1; return Q1(1, B, Math.ceil(B * B / 4) + rnd(0, 9)); },
    negx:(lo, hi, odd) => () => { const B = -(odd ? 2 * rnd(lo, hi) + 1 : 2 * rnd(lo, hi)); return Q1(1, B, pick([1, 1, -1]) * rnd(1, Math.max(12, Math.min(40, B * B / 4 + 9)))); },
    few:(lo, hi, odd) => () => { const B = odd ? 2 * rnd(lo, hi) + 1 : 2 * rnd(lo, hi), h2 = B * B / 4; return Q1(1, B, pick([1, 1, -1]) * rnd(1, Math.max(1, Math.ceil(h2) - 1))); },
    lead:(neg) => () => { const a = pick([2, 3, 2, 4, 5]), B = (neg ? pick([-1, 1]) : 1) * 2 * rnd(1, 5); return Q1(a, a * B, pick([1, -1]) * rnd(1, 30)); }
  };
  const SV = {
    pos:(form, hi, even) => () => { const r1 = rnd(1, 8), r2 = -rnd(r1 + 1, hi || 12); if(even !== false && (r1 + r2) % 2) return null; return fromRoots(r1, r2, form); },
    negW:(form) => () => { const r1 = pick([-1, 1]) * rnd(1, 9), r2 = pick([-1, 1]) * rnd(1, 9); if(r1 === r2 || r1 + r2 <= 0) return null; return fromRoots(r1, r2, form); },
    surd:(neg, odd) => () => {
      const B = (neg ? -1 : 1) * (odd ? 2 * rnd(1, 6) + 1 : 2 * rnd(1, 7));
      const C = neg ? pick([1, -1]) * rnd(1, 20) : -rnd(1, 20);
      const k = Fr(B * B - 4 * C, 4);
      if(k.n <= 0 || fSqrt(k)) return null;
      return Q2(1, B, C, pick(["zero", "move"]));
    },
    one:() => () => { const r = pick([-1, 1, 1]) * rnd(2, 8); return Q2(1, -2 * r, r * r, "zero"); },
    none:(odd) => () => { const B = pick([-1, 1]) * (odd ? 2 * rnd(1, 5) + 1 : 2 * rnd(1, 6)); return Q2(1, B, Math.ceil(B * B / 4) + rnd(1, 9), "zero"); },
    lead:(surd, pos) => () => {
      const a = pick([2, 3, 2, 4]);
      if(!surd){
        let r1, r2;
        if(pos){ r1 = rnd(1, 6); r2 = -rnd(r1 + 1, 9); } else { r1 = pick([-1, 1]) * rnd(1, 7); r2 = pick([-1, 1]) * rnd(1, 7); }
        if(r1 === r2 || (r1 + r2) % 2) return null; return fromRoots(r1, r2, "zero", a);
      }
      const B = (pos ? 1 : pick([-1, 1])) * 2 * rnd(1, 5), C = pos ? -rnd(1, 12) : pick([1, -1]) * rnd(1, 12), k = Fr(B * B - 4 * C, 4);
      if(k.n <= 0 || fSqrt(k)) return null;
      return Q2(a, a * B, a * C, "zero");
    }
  };

  /* =====================================================================
     THE PICTURES, in millimetres (1 unit = 1 mm). x is drawn at a set size;
     half the strip grows with √|h| (as the tool's), so 13 looks bigger
     than 3 but never swamps x. Labels: maths in the maths font, letters
     in the maths italic.
     ===================================================================== */
  const n2 = v => (Math.round(v * 100) / 100).toString();
  const hSize = (H, X) => clamp(X * .2 + Math.sqrt(H) * 2.6, X * .22, X * .62);
  /* one label: a run of text, or a stacked fraction (the tool's ⟨n¦d⟩) with what follows it */
  function svgT(x, y, s, size, cls, anchor){
    s = String(s);
    const tsp = str => esc(str).replace(/[a-z]+/g, w => `<tspan class="it">${MALPHA ? mathItalic(w) : w}</tspan>`);
    const m = s.match(/^(−?)⟨([^¦⟩]+)¦([^⟩]+)⟩(.*)$/);
    if(!m) return `<text x="${n2(x)}" y="${n2(y)}" font-size="${n2(size)}" class="mt ${cls || ""}" text-anchor="${anchor || "middle"}" dominant-baseline="central">${tsp(s)}</text>`;
    const fs = size * .72, wn = Math.max(m[2].length, m[3].length) * fs * .56 + fs * .2, sg = m[1] ? size * .55 : 0, tail = m[4] ? m[4].length * size * .5 : 0;
    const W = sg + wn + tail, x0 = anchor === "start" ? x : anchor === "end" ? x - W : x - W / 2;
    let o = `<g class="mt ${cls || ""}">`;
    if(sg) o += `<text x="${n2(x0 + sg / 2)}" y="${n2(y)}" font-size="${n2(size)}" text-anchor="middle" dominant-baseline="central">−</text>`;
    o += `<text x="${n2(x0 + sg + wn / 2)}" y="${n2(y - fs * .48)}" font-size="${n2(fs)}" text-anchor="middle" dominant-baseline="central">${esc(m[2])}</text>`;
    o += `<line x1="${n2(x0 + sg + fs * .08)}" x2="${n2(x0 + sg + wn - fs * .08)}" y1="${n2(y)}" y2="${n2(y)}" class="fbar" stroke-width="${n2(fs * .07)}"/>`;
    o += `<text x="${n2(x0 + sg + wn / 2)}" y="${n2(y + fs * .52)}" font-size="${n2(fs)}" text-anchor="middle" dominant-baseline="central">${esc(m[3])}</text>`;
    if(tail) o += `<text x="${n2(x0 + sg + wn + tail / 2)}" y="${n2(y)}" font-size="${n2(size)}" text-anchor="middle" dominant-baseline="central">${tsp(m[4])}</text>`;
    return o + `</g>`;
  }
  const RECT = (x, y, w, h, cls, extra) => `<rect x="${n2(x)}" y="${n2(y)}" width="${n2(w)}" height="${n2(h)}" rx="1.1" class="${cls}"${extra || ""}/>`;
  /* a gap drawn in the picture (a short ruled line), or the value in the key */
  const svgGap = (x, y, val, key, size, anchor) => key && val != null ? svgT(x, y, val, size, "kv", anchor)
    : `<line x1="${n2(anchor === "end" ? x - 9 : x - 4.5)}" x2="${n2(anchor === "end" ? x : x + 4.5)}" y1="${n2(y + size * .45)}" y2="${n2(y + size * .45)}" class="gapLine"/>`;
  /* dimension bracket: a thin line with end ticks, its label beside it */
  function dimH(x1, x2, y, lab, size, cls){ return `<path d="M${n2(x1)},${n2(y - 1.1)}v2.2M${n2(x1)},${n2(y)}H${n2(x2)}M${n2(x2)},${n2(y - 1.1)}v2.2" class="dim ${cls || ""}"/>` + (lab ? svgT((x1 + x2) / 2, y - size * .75, lab, size, cls) : ""); }
  function dimV(y1, y2, x, lab, size, cls){ return `<path d="M${n2(x - 1.1)},${n2(y1)}h2.2M${n2(x)},${n2(y1)}V${n2(y2)}M${n2(x - 1.1)},${n2(y2)}h2.2" class="dim ${cls || ""}"/>` + (lab ? svgT(x - size * .5, (y1 + y2) / 2, lab, size, cls, "end") : ""); }
  const HATCH = `<defs><pattern id="hA" width="2.2" height="2.2" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><line x1="0" y1="0" x2="0" y2="2.2" class="hl"/></pattern>`
    + `<pattern id="hB" width="1.5" height="1.5" patternUnits="userSpaceOnUse" patternTransform="rotate(-45)"><line x1="0" y1="0" x2="0" y2="1.5" class="hl"/></pattern></defs>`;
  /* the area model of x² + Bx (and its ones). o: { q, key, lab:{ side, strip, corner } (print it; otherwise the student
     writes it: a ruled gap for the side, a ? in the corner, a blank strip), ones:true, X }. In the key every value is
     printed, what the student wrote in green. */
  function modelSVG(o){
    const q = o.q, H = fAbs(q.h), Hv = fV(H), neg = q.h.n < 0, key = !!o.key, L = o.lab || {};
    const X = o.X || 30, hs = hSize(Hv, X), fs = o.fs || 4.6;
    const ox = 12, oy = 11;
    const sideTxt = fW(H), stripTxt = (neg ? "−" : "") + (fEq(H, Fr(1)) ? "" : fW(H)) + "x", cornerTxt = fW(q.h2);
    const cls = known => known ? "" : " kv";
    let body = "", W, Hh;
    const sideLab = (x, y) => L.side || key ? svgT(x, y, sideTxt, fs, "tx" + cls(L.side)) : svgGap(x, y, null, false, fs);
    if(!neg){
      W = ox + X + hs; Hh = oy + X + hs;
      body += RECT(ox, oy, X, X, "pk2") + svgT(ox + X / 2, oy + X / 2, "x²", fs * 1.25, "t2");
      body += RECT(ox + X + .5, oy, hs - .5, X, "pk1") + RECT(ox, oy + X + .5, X, hs - .5, "pk1");
      if(L.strip || key){ body += svgT(ox + X + hs / 2, oy + X / 2, stripTxt, fs * .92, "t1" + cls(L.strip)) + svgT(ox + X / 2, oy + X + hs / 2, stripTxt, fs * .92, "t1" + cls(L.strip)); }
      const cornerKnown = L.corner || key;
      body += RECT(ox + X + .5, oy + X + .5, hs - .5, hs - .5, cornerKnown ? "pk0" : "pcorner") + (cornerKnown ? svgT(ox + X + hs / 2, oy + X + hs / 2, cornerTxt, fs * .9, "t0" + cls(L.corner)) : svgT(ox + X + hs / 2, oy + X + hs / 2, "?", fs * 1.1, "tq"));
      body += dimH(ox, ox + X, oy - 3, "x", fs, "tx") + dimH(ox + X, ox + X + hs, oy - 3, "", fs, "tx") + sideLab(ox + X + hs / 2, oy - 3 - fs * .75);
      body += dimV(oy, oy + X, ox - 3, "x", fs, "tx") + dimV(oy + X, oy + X + hs, ox - 3, "", fs, "tx") + (L.side || key ? svgT(ox - 3 - fs * .5, oy + X + hs / 2, sideTxt, fs, "tx" + cls(L.side), "end") : "");
    } else {
      /* a negative x term: the strips are taken away INSIDE the square (the tool's Take away), so the corner is taken away twice */
      W = ox + X; Hh = oy + X + fs * 1.9;
      body += RECT(ox, oy, X, X, "pk2") + svgT(ox + (X - hs) / 2, oy + (X - hs) / 2, "x²", fs * 1.2, "t2");
      body += RECT(ox + X - hs, oy, hs, X, "ptk", ` fill="url(#hA)"`) + RECT(ox, oy + X - hs, X, hs, "ptk", ` fill="url(#hA)"`);
      body += RECT(ox + X - hs, oy + X - hs, hs, hs, "ptk2", ` fill="url(#hB)"`);
      if(L.strip || key) body += svgT(ox + X - hs / 2, oy + (X - hs) / 2, stripTxt, fs * .85, "tk" + cls(L.strip)) + svgT(ox + (X - hs) / 2, oy + X - hs / 2, stripTxt, fs * .85, "tk" + cls(L.strip));
      body += L.corner || key ? svgT(ox + X - hs / 2, oy + X - hs / 2, cornerTxt, fs * .8, "tk" + cls(L.corner)) : svgT(ox + X - hs / 2, oy + X - hs / 2, "?", fs, "tq");
      body += dimH(ox, ox + X, oy - 3, "x", fs, "tx") + dimH(ox + X - hs, ox + X, oy + X + 3, "", fs, "tx") + sideLab(ox + X - hs / 2, oy + X + 3 + fs * .95);
      body += dimV(oy, oy + X, ox - 3, "x", fs, "tx");
    }
    /* the ones beside it, as tiles (or a block when there are many) */
    let ow = 0;
    if(o.ones){
      const c = q.c, tile = 3.3, cols = Math.min(6, Math.max(3, Math.ceil(Math.sqrt(c * 1.3)))), rows = Math.ceil(c / cols);
      const gx = W + 7;
      if(c <= 42 && rows * tile <= X + hs + 2){
        for(let i = 0; i < c; i++) body += RECT(gx + (i % cols) * tile, oy + Math.floor(i / cols) * tile, tile - .5, tile - .5, "pk0 tile");
        body += svgT(gx + cols * tile / 2, oy - 3.8, nfmt(c), fs * .9, "t0");
        ow = 7 + cols * tile;
      } else {
        body += RECT(gx, oy, 16, 16, "pk0") + svgT(gx + 8, oy + 8, nfmt(c), fs, "t0") + svgT(gx + 8, oy + 20.5, "ones", fs * .62, "tw");
        ow = 7 + 16;
      }
    }
    const vbW = W + ow + 3, vbH = Hh + 3;
    return `<svg class="cpic" viewBox="0 0 ${n2(vbW)} ${n2(vbH)}" width="${n2(vbW)}mm" height="${n2(vbH)}mm" role="img" aria-label="Area model">${HATCH}${body}</svg>`;
  }
  /* Solve, positive areas: the two sides drawn as two squares of the same size (the tool's rule) */
  function eqSVG(o){
    const q = o.q, key = !!o.key, fs = o.fs || 4.4, H = fAbs(q.h), Hv = fV(H);
    const S = 34, hs = clamp(S * Hv / (Math.sqrt(fV(q.k)) || 1), S * .18, S * .5), X = S - hs;
    const ox = 11, oy = 10;
    let b = RECT(ox, oy, X, X, "pk2") + svgT(ox + X / 2, oy + X / 2, "x²", fs * 1.15, "t2");
    b += RECT(ox + X + .5, oy, hs - .5, X, "pk1") + RECT(ox, oy + X + .5, X, hs - .5, "pk1");
    /* the student finds the corner (halve, square it): a ? on the paper, the value in the key */
    b += key ? RECT(ox + X + .5, oy + X + .5, hs - .5, hs - .5, "pk0") + svgT(ox + X + hs / 2, oy + X + hs / 2, fW(q.h2), fs * .8, "kv")
             : RECT(ox + X + .5, oy + X + .5, hs - .5, hs - .5, "pcorner") + svgT(ox + X + hs / 2, oy + X + hs / 2, "?", fs, "tq");
    b += `<rect x="${n2(ox)}" y="${n2(oy)}" width="${n2(S)}" height="${n2(S)}" class="sqOut"/>`;
    b += dimH(ox, ox + S, oy - 3, "", fs, "tx") + dimV(oy, oy + S, ox - 3, "", fs, "tx")
      + (key ? svgT(ox + S / 2, oy - 3 - fs * .75, `x + ${fW(H)}`, fs, "kv") : svgT(ox + S / 2 - 1, oy - 3 - fs * .75, "x +", fs, "tx", "end") + svgGap(ox + S / 2 + 4.5, oy - 3 - fs * .75, null, false, fs));
    const rx = ox + S + 13;
    b += svgT(ox + S + 6.5, oy + S / 2, "=", fs * 1.5, "tx");
    b += RECT(rx, oy, S, S, "pk0") + (key ? svgT(rx + S / 2, oy + S / 2, fW(q.k), fs * 1.3, "kv") : svgT(rx + S / 2, oy + S / 2, "?", fs * 1.3, "tq"));
    b += dimH(rx, rx + S, oy - 3, key ? fW(q.sq) : "", fs, key ? "kv" : "tx");
    const W = rx + S + 3, Hh = oy + S + 3;
    return `<svg class="cpic" viewBox="0 0 ${n2(W)} ${n2(Hh)}" width="${n2(W)}mm" height="${n2(Hh)}mm" role="img" aria-label="Two squares with equal area">${HATCH}${b}</svg>`;
  }

  /* =====================================================================
     WORDS: English, or Arabic / Farsi above English (the teaching tool's
     convention); maths and numerals stay Western and left to right.
     ===================================================================== */
  let LANG = "en";
  try { LANG = localStorage.getItem("mmt-cts-ws-lang") || "en"; } catch(_){ }
  function TR(o){
    if(o == null) return "";
    if(typeof o === "string") o = { en:o };
    if(LANG === "en" || !o[LANG]) return o.en || "";
    return `<span class="tl" dir="rtl" lang="${LANG}">${o[LANG]}</span><span class="el">${o.en || ""}</span>`;
  }
  const WS = {
    name:{ en:"Name", ar:"الاسم", fa:"نام" },
    date:{ en:"Date", ar:"التاريخ", fa:"تاریخ" },
    model:{ en:"Complete the area model. Halve the x term, find the corner, then complete the square.",
      ar:"أكمل نموذج المساحة. نصِّف حدّ x، وجد الزاوية، ثم أكمل المربع.",
      fa:"مدل مساحت را کامل کن. جملهٔ x را نصف کن، گوشه را پیدا کن، سپس مربع را کامل کن." },
    gap:{ en:"Fill the gaps so that each statement is true.",
      ar:"املأ الفراغات ليصبح كل بيان صحيحًا.",
      fa:"جاهای خالی را پر کن تا هر گزاره درست شود." },
    ones:{ en:"Fill the corner from the ones. How many are left? Write the completed square form.",
      ar:"املأ الزاوية من الآحاد. كم يتبقى؟ اكتب صورة المربع الكامل.",
      fa:"گوشه را با یکان‌ها پر کن. چند تا می‌ماند؟ صورت مربع کامل را بنویس." },
    form:{ en:"Write each expression in completed square form.",
      ar:"اكتب كل عبارة على صورة المربع الكامل.",
      fa:"هر عبارت را به صورت مربع کامل بنویس." },
    solve:{ en:"Solve each equation by completing the square. Leave any surds exact.",
      ar:"حل كل معادلة بإكمال المربع. اترك الجذور بصورتها الدقيقة.",
      fa:"هر معادله را با کامل کردن مربع حل کن. رادیکال‌ها را دقیق بگذار." },
    min:{ en:"Complete the square to find the smallest value, and where it happens.",
      ar:"أكمل المربع لتجد أصغر قيمة، وأين تحدث.",
      fa:"مربع را کامل کن تا کمترین مقدار و جای آن را پیدا کنی." },
    mistake:{ en:"Spot the mistake. Say what went wrong, then write it correctly.",
      ar:"اكتشف الخطأ. قل ما الذي حدث، ثم اكتبه بشكل صحيح.",
      fa:"اشتباه را پیدا کن. بگو چه چیزی اشتباه شد، سپس درستش را بنویس." },
    use:{ en:"Use completing the square to answer each question.",
      ar:"استخدم إكمال المربع للإجابة عن كل سؤال.",
      fa:"برای پاسخ به هر پرسش از کامل کردن مربع استفاده کن." },
    proof:{ en:"Fill the gaps to prove the quadratic formula by completing the square.",
      ar:"املأ الفراغات لتبرهن صيغة المعادلة التربيعية بإكمال المربع.",
      fa:"جاهای خالی را پر کن تا فرمول معادلهٔ درجهٔ دو را با کامل کردن مربع ثابت کنی." },
    flu:{ en:"Fluency. Complete the square; solve the equations.",
      ar:"طلاقة. أكمل المربع؛ وحل المعادلات.",
      fa:"روانی. مربع را کامل کن؛ معادله‌ها را حل کن." },
    half:{ en:"Half of", ar:"نصف", fa:"نصفِ" },
    corner:{ en:"The corner", ar:"الزاوية", fa:"گوشه" },
    left:{ en:"left", ar:"متبقٍّ", fa:"باقی‌مانده" },
    takes:{ en:"The corner takes", ar:"تأخذ الزاوية", fa:"گوشه برمی‌دارد" },
    ofthe:{ en:"of the ones", ar:"من الآحاد", fa:"از یکان‌ها" },
    small:{ en:"smallest value", ar:"أصغر قيمة", fa:"کمترین مقدار" },
    when:{ en:"when", ar:"عندما", fa:"وقتی" },
    tp:{ en:"turning point", ar:"نقطة الانعطاف", fa:"نقطهٔ بازگشت" },
    add:{ en:"Add", ar:"أضف", fa:"اضافه کن" },
    both:{ en:"to both sides", ar:"إلى الطرفين", fa:"به هر دو طرف" },
    move:{ en:"Move the number", ar:"انقل العدد", fa:"عدد را جابه‌جا کن" },
    divide:{ en:"Divide by", ar:"اقسم على", fa:"تقسیم بر" },
    or:{ en:"or", ar:"أو", fa:"یا" },
    wrong:{ en:"What went wrong?", ar:"ما الخطأ؟", fa:"چه چیزی اشتباه است؟" },
    right:{ en:"Write it correctly", ar:"اكتبه بشكل صحيح", fa:"درستش را بنویس" },
    why:{ en:"Why?", ar:"لماذا؟", fa:"چرا؟" }
  };
  const W1 = o => { const t = TR(o); return LANG === "en" ? t : `<span class="trw">${t}</span>`; };
  /* the words of a sentence in the chosen language (no English beneath: used inside a line of maths) */
  const WD = o => LANG === "en" || !o[LANG] ? o.en : `<span dir="rtl" lang="${LANG}">${o[LANG]}</span>`;

  /* =====================================================================
     THE SECTIONS. Every maker takes (level, i, n, opts, used) and returns a
     question; every card takes (q, number, opts, key, width in mm).
     opts.neg      Negative examples (off by default, as in the tool): from
                   Medium, negative x terms, too few ones, a negative square
     opts.lead     a ≠ 1 at Spicy (on by default)
     opts.space    "fade" steps printed at Sweet and Mild, working lines above
                   them; "lines" working lines; "answer" the answer line only
     opts.pics     "fade" pictures at Sweet and Mild; "all"; "none"
     ===================================================================== */
  const LVI = { sweet:0, mild:1, medium:2, spicy:3 };
  const usedOf = used => used.cts || (used.cts = new Set());
  const NAMES = ["Ava", "Ben", "Zoe", "Leo", "Mia", "Kai", "Priya", "Noah", "Aisha", "Tane", "Grace", "Hassan", "Lily", "Oliver", "Sana", "Marco", "Chloe", "Jordan", "Ella", "Amira"];
  let lastNames = [];
  function who(){ let n; do { n = pick(NAMES); } while(lastNames.includes(n)); lastNames.unshift(n); lastNames.length = Math.min(lastNames.length, 6); return n; }
  const picOn = (lv, o) => o.pics === "all" || (o.pics !== "none" && LVI[lv] <= 1);
  const stepsOn = (lv, o) => o.space === "fade" && LVI[lv] <= 1;
  const badge = q => `<span class="qNum ${q.cls}">${q.qn}</span>`;
  const WL = n => Array.from({ length:n }, () => `<div class="wl"></div>`).join("");
  const KEYW = (h, k) => k ? `<div class="keyWhy">${h}</div>` : "";

  /* A. The area model: x² + 6x, halve it, find the corner */
  function mkModel(lv, i, n, o, used){
    const U = usedOf(used);
    const g = [() => FM.pos(1, 5)(), () => FM.pos(3, 8)(), o.neg ? () => FM.negx(1, 6)() : () => FM.posOdd(1, 5)(), o.neg ? () => FM.negx(1, 5, true)() : () => FM.posOdd(3, 7)()][LVI[lv]];
    const q = fresh(g, x => (o.neg && LVI[lv] >= 2) === (x.b < 0), U, x => "b|" + x.b);
    return { kind:"model", q };
  }
  function cardModel(q0, n, o, key){
    const q = q0.q, B = fAbs(q.B), H = fAbs(q.h), lhs = quadW(1, q.b, 0), sx = q.h.n < 0 ? "−" : "+";
    const pic = modelSVG({ q, key, lab:{}, X:24, fs:4.2 });
    const l1 = `<span class="lw">${WD(WS.half)}</span> ${M(fW(B))} <span class="eqS">=</span>${GP(fW(H), key, gpW(H))}<span class="sepW"></span><span class="lw">${WD(WS.corner)}</span><span class="eqS">=</span>${GP(fW(q.h2), key, gpW(q.h2))}`;
    const l2 = `${M(lhs)} <span class="op">+</span>${GP(fW(q.h2), key, gpW(q.h2))}<span class="eqS">=</span>${M(`(x ${sx}`)}${GP(fW(H), key, gpW(H))}${M(")²")}`;
    const why = key ? KEYW(`Half of ${M(fW(B))} is ${M(fW(H))}; the corner is ${M(`${sqW(H)} = ${fW(q.h2)}`)}${q.h.n < 0 ? ": the strips are taken away, so the corner was taken away twice and is added back once" : ""}. ${M(`${lhs} + ${fW(q.h2)} = (${xh(q.h)})²`)}.` + chkId([`${lhs} + ${fW(q.h2)}`, `(${xh(q.h)})²`]), true) : "";
    return `<div class="qCard cts"><div class="qTop">${badge(q0)}<span class="mq">${M(lhs)}</span></div>`
      + `<div class="figRow"><div class="figL">${pic}</div><div class="figR"><div class="boxLine">${l1}</div><div class="boxLine">${l2}</div></div></div>${why}</div>`;
  }

  /* B. Perfect squares: x² + 10x + ___ = (x + ___)² */
  function mkGap(lv, i, n, o, used){
    const U = usedOf(used);
    const g = [() => FM.pos(1, 8)(),
               () => (i % 2 ? FM.posOdd(1, 5) : FM.pos(5, 10))(),
               o.neg ? () => (i % 2 ? FM.negx(1, 6, true) : FM.negx(2, 10))() : () => (i % 3 === 2 ? FM.pos(6, 12) : FM.posOdd(2, 8))(),
               o.neg ? () => (i % 2 ? FM.negx(4, 11, true) : FM.negx(6, 15))() : () => (i % 3 === 2 ? FM.pos(8, 15) : FM.posOdd(5, 13))()][LVI[lv]];
    return { kind:"gap", q:fresh(g, x => (o.neg && LVI[lv] >= 2) === (x.b < 0), U, x => "b|" + x.b) };
  }
  function cardGap(q0, n, o, key){
    const q = q0.q, H = fAbs(q.h), lhs = quadW(1, q.b, 0), sx = q.h.n < 0 ? "−" : "+";
    return `<div class="qCard cts"><div class="qTop">${badge(q0)}<span class="boxLine bl0">${M(lhs)} <span class="op">+</span>${GP(fW(q.h2), key, gpW(q.h2))}<span class="eqS">=</span>${M(`(x ${sx}`)}${GP(fW(H), key, gpW(H))}${M(")²")}</span></div>`
      + (key ? KEYW(`${M(`${sqW(q.h)} = ${fW(q.h2)}`)}` + chkId([`${lhs} + ${fW(q.h2)}`, `(${xh(q.h)})²`]), true) : "") + `</div>`;
  }

  /* C. Fill the corner from the ones (positive areas): x² + 6x + 11 */
  function mkOnes(lv, i, n, o, used){
    const U = usedOf(used);
    const g = [() => FM.pos(1, 4, 10)(), () => FM.pos(2, 6, 12)(), () => FM.posOdd(1, 4)(), () => FM.posOdd(3, 6)()][LVI[lv]];
    return { kind:"ones", q:fresh(g, x => !x.neg && x.a === 1, U) };
  }
  function cardOnes(q0, n, o, key){
    const q = q0.q, H = fAbs(q.h), pic = picOn(q0.level, o) ? modelSVG({ q, key, lab:{ side:true, strip:true }, ones:true }) : "";
    const l1 = `<span class="lw">${WD(WS.takes)}</span>${GP(fW(q.h2), key, gpW(q.h2))}<span class="lw">${WD(WS.ofthe)}</span><span class="sepW"></span>${GP(fW(q.qv), key, gpW(q.qv))}<span class="lw">${WD(WS.left)}</span>`;
    const l2 = `${M(q.text)}<span class="eqS">=</span>${M("(x +")}${GP(fW(H), key, gpW(H))}${M(")² +")}${GP(fW(q.qv), key, gpW(q.qv))}`;
    const why = key ? KEYW(`${M(`${nfmt(q.c)} − ${fW(q.h2)} = ${fW(q.qv)}`)}: ${M(`${q.text} = x² ${tX(q.B)} + ${fW(q.h2)} + ${fW(q.qv)} = ${csfW(q)}`)}.` + chkId([q.text, `x² ${tX(q.B)} + ${fW(q.h2)} + ${fW(q.qv)}`, csfW(q)]), true) : "";
    if(!pic) return `<div class="qCard cts"><div class="qTop">${badge(q0)}<span class="boxLine bl0">${l2}</span></div><div class="boxLine ind">${l1}</div>${why}</div>`;
    return `<div class="qCard cts"><div class="qTop">${badge(q0)}<span class="mq">${M(q.text)}</span></div><div class="figRow"><div class="figL">${pic}</div><div class="figR"><div class="boxLine">${l1}</div><div class="boxLine">${l2}</div></div></div>${why}</div>`;
  }

  /* D. Completed square form */
  function mkForm(lv, i, n, o, used){
    const U = usedOf(used), L = LVI[lv];
    let g, ok;
    if(L === 0){ g = FM.pos(1, 6); ok = x => !x.neg; }
    else if(L === 1){ g = i % 3 === 2 ? FM.posOdd(1, 5) : FM.pos(3, 10, 20); ok = x => !x.neg; }
    else if(L === 2){ if(o.neg){ g = [FM.negx(1, 7), FM.few(2, 7), FM.negx(1, 5, true)][i % 3]; ok = x => x.neg; } else { g = i % 2 ? FM.posOdd(2, 7) : FM.pos(6, 12, 30); ok = x => !x.neg; } }
    else if(o.lead && i % 2 === 0){ g = FM.lead(o.neg); ok = x => x.a !== 1 && (o.neg || !x.neg); }
    else if(o.neg){ g = [FM.negx(2, 8, true), FM.few(2, 7, true)][i % 2]; ok = x => x.neg; }
    else { g = FM.posOdd(4, 10); ok = x => !x.neg; }
    return { kind:"form", q:fresh(g, ok, U) };
  }
  function formWhy(q){
    const B = q.B, h = q.h, ah2 = fM(Fr(q.a), q.h2);
    if(q.a === 1) return `${M(`${q.text} = x² ${tX(B)} + ${fW(q.h2)} ${sgnW(q.qv)} = ${csfW(q)}`)}` + chkId([q.text, `x² ${tX(B)} + ${fW(q.h2)} ${sgnW(q.qv)}`, csfW(q)]);
    return `${M(`${q.text} = ${nfmt(q.a)}(x² ${tX(B)})${cTerm(q.c)} = ${nfmt(q.a)}(${xh(h)})² − ${fW(ah2)}${cTerm(q.c)} = ${csfW(q)}`)}`
      + chkId([q.text, `${nfmt(q.a)}(x² ${tX(B)})${cTerm(q.c)}`, `${nfmt(q.a)}(${xh(h)})² − ${fW(ah2)}${cTerm(q.c)}`, csfW(q)]);
  }
  function cardForm(q0, n, o, key){
    const q = q0.q, steps = stepsOn(q0.level, o), H = fAbs(q.h);
    const ans = key ? `<div class="keyAns">${M(`= ${csfW(q)}`)}</div>${KEYW(formWhy(q), true)}` : "";
    if(steps && q.a === 1 && !q.neg){
      return `<div class="qCard cts"><div class="qTop">${badge(q0)}<span class="boxLine bl0">${M(q.text)}<span class="eqS">=</span>${M("(x +")}${GP(fW(H), key, gpW(H))}${M(")² +")}${GP(fW(q.qv), key, gpW(q.qv))}</span></div>${key ? KEYW(formWhy(q), true) : ""}</div>`;
    }
    const lines = o.space === "answer" ? 0 : q.a !== 1 ? 3 : LVI[q0.level] >= 2 ? 2 : 1;
    return `<div class="qCard cts"><div class="qTop">${badge(q0)}<span class="mq">${M(q.text)}</span></div>`
      + (key ? ans : `<div class="work">${WL(lines)}</div><div class="ansLine"><span class="pre">${M("=")}</span><span class="ln"></span></div>`) + `</div>`;
  }

  /* E. Solve by completing the square */
  function mkSolve(lv, i, n, o, used){
    const U = usedOf(used), L = LVI[lv];
    let g, ok = null;
    if(L === 0){ g = SV.pos("move", 10); ok = x => !x.neg && Math.abs(x.b) <= 12; }
    else if(L === 1){ g = i % 3 === 2 ? SV.pos("zero", 13, false) : SV.pos("zero", 15); ok = x => !x.neg; }
    else if(L === 2){ if(o.neg){ g = [SV.negW("zero"), SV.surd(true), SV.surd(false)][i % 3]; ok = x => x.sol.n === 2; } else { g = i % 2 ? SV.surd(false) : SV.pos("zero", 16, false); ok = x => !x.neg && x.sol.n === 2; } }
    else {
      const k = i % 4;
      if(o.lead && k === 0){ g = SV.lead(false, !o.neg); ok = x => x.a !== 1 && (o.neg || !x.neg); }
      else if(o.lead && k === 2){ g = SV.lead(true, !o.neg); ok = x => x.a !== 1 && !!x.sol.surd && (o.neg || !x.neg); }
      else if(o.neg && k === 3){ g = pick([SV.none(true), SV.one()]); ok = x => x.sol.n < 2; }
      else { g = SV.surd(o.neg && coin(), true); ok = x => !!x.sol.surd && (o.neg || !x.neg); }
    }
    return { kind:"solve", q:fresh(g, ok, U) };
  }
  function solveSteps(q, key){
    /* the method with gaps: add the corner to both sides, the two squares, both square roots, both answers */
    const H = fAbs(q.h), sx = q.h.n < 0 ? "−" : "+", d = dOf(q);
    const rows = [];
    if(q.form === "zero" && q.C.n) rows.push(`<span class="lw">${WD(WS.move)}:</span> ${M(`x² ${tX(q.B)}`)}<span class="eqS">=</span>${GP(fW(d), key, gpW(d))}`);
    rows.push(`<span class="lw">${WD(WS.add)}</span>${GP(fW(q.h2), key, gpW(q.h2))}<span class="lw">${WD(WS.both)}</span>`);
    rows.push(`${M(`(x ${sx}`)}${GP(fW(H), key, gpW(H))}${M(")²")}<span class="eqS">=</span>${GP(fW(q.k), key, gpW(q.k))}`);
    if(q.sq){
      rows.push(`${M(xh(q.h))}<span class="eqS">=</span>${M("±")}${GP(fW(q.sq), key, gpW(q.sq))}`);
      rows.push(`${M("x")}<span class="eqS">=</span>${GP(q.sol.w[0], key, "w")}<span class="lw">${WD(WS.or)}</span>${M("x")}<span class="eqS">=</span>${GP(q.sol.w[1], key, "w")}`);
    }
    return rows.map(r => `<div class="boxLine">${r}</div>`).join("");
  }
  function solveWhy(q){
    const B = q.B, d = dOf(q), parts = [];
    if(q.a !== 1) parts.push(`${M(`x² ${tX(B)}${q.C.n ? " " + sgnW(q.C) : ""} = 0`)}`);
    if(q.form === "zero" && q.C.n) parts.push(M(`x² ${tX(B)} = ${fW(d)}`));
    parts.push(M(`x² ${tX(B)} + ${fW(q.h2)} = ${fW(d)} + ${fW(q.h2)}`));
    parts.push(M(`(${xh(q.h)})² = ${fW(q.k)}`));
    if(q.k.n > 0) parts.push(M(rootLine(q)));
    return parts.join(" → ") + (q.k.n < 0 ? ": no square is negative, so there are no real solutions" : "") + chkId([`(${xh(q.h)})² − ${fW(q.k)}`, `x² ${tX(B)} ${q.C.n ? sgnW(q.C) : ""}`.trim()]) + chkRoots(q);
  }
  function cardSolve(q0, n, o, key){
    const q = q0.q, lv = q0.level, steps = stepsOn(lv, o) && q.a === 1 && q.sol.n === 2 && !!q.sq;
    const pic = steps && picOn(lv, o) && LVI[lv] === 0 && q.sq && q.b > 0 && q.k.n > 0 && fV(q.k) <= 225 ? `<div class="figL">${eqSVG({ q, key })}</div>` : "";
    const ans = key ? `<div class="keyAns">${M(ansLine(q))}</div>${KEYW(solveWhy(q), true)}` : "";
    if(steps){
      const body = `<div class="figR">${solveSteps(q, key)}</div>`;
      return `<div class="qCard cts${pic ? " full" : ""}"><div class="qTop">${badge(q0)}<span class="mq">${M(q.text)}</span></div>${pic ? `<div class="figRow">${pic}${body}</div>` : body}${key ? KEYW(solveWhy(q), true) : ""}</div>`;
    }
    const lines = o.space === "answer" ? 0 : q.a !== 1 ? 5 : 4;
    return `<div class="qCard cts"><div class="qTop">${badge(q0)}<span class="mq">${M(q.text)}</span></div>`
      + (key ? ans : `<div class="work">${WL(lines)}</div><div class="ansLine"><span class="pre">${M("x =")}</span><span class="ln"></span></div>`) + `</div>`;
  }

  /* F. The smallest value, the turning point, always positive */
  function mkMin(lv, i, n, o, used){
    const U = usedOf(used), L = LVI[lv];
    if(L <= 1) return { kind:"min", sub:L === 0 ? "given" : "find", q:fresh(L === 0 ? FM.pos(1, 6) : FM.pos(2, 9, 20), x => !x.neg, U) };
    if(L === 2) return { kind:"min", sub:i % 2 ? "tp" : "find", q:fresh(o.neg ? FM.negx(1, 7) : FM.posOdd(1, 6), x => o.neg ? x.b < 0 : !x.neg, U) };
    const k = i % 3;
    if(k === 0 && o.lead) return { kind:"min", sub:"tp", q:fresh(FM.lead(o.neg), x => x.a !== 1 && (o.neg || !x.neg), U) };
    if(k === 1) return { kind:"min", sub:"pos", q:fresh(o.neg ? FM.negx(2, 8) : FM.posOdd(2, 7), x => x.qv.n > 0 && x.c > 0 && (o.neg ? x.b < 0 : !x.neg), U) };
    return { kind:"min", sub:"find", q:fresh(o.neg ? FM.negx(1, 5, true) : FM.posOdd(3, 8), x => o.neg ? x.b < 0 : !x.neg, U) };
  }
  function cardMin(q0, n, o, key){
    const q = q0.q, xv = fN(q.h), sub = q0.sub;
    const chk = chkId([q.text, csfW(q)]) + chkVal(`(${fW(xv)} ${q.h.n < 0 ? "−" : "+"} ${fW(fAbs(q.h))})`, 0);
    if(sub === "pos"){
      const txt = `Show that ${M(q.text)} is positive for every value of ${M("x")}.`;
      return `<div class="qCard cts"><div class="qHead">${badge(q0)}<div class="qText">${txt}</div></div>`
        + (key ? `<div class="keyAns">${M(`${q.text} = ${csfW(q)}`)}</div>${KEYW(`${M(`(${xh(q.h)})²`)} is never negative, so ${M(q.text)} is never less than ${M(fW(q.qv))}, which is positive.` + chkId([q.text, csfW(q)]), true)}` : `<div class="work">${WL(o.space === "answer" ? 1 : 3)}</div>`) + `</div>`;
    }
    const intro = sub === "given" ? `${M(`${q.text} = ${csfW(q)}`)}.` : sub === "tp" ? `The parabola ${M(`y = ${q.text}`)}.` : `${M(q.text)}`;
    const ask = sub === "tp" ? `<span class="lw">${WD(WS.tp)}</span> ${M("(")}${GP(fW(xv), key, gpW(xv))}${M(",")}${GP(fW(q.qv), key, gpW(q.qv))}${M(")")}`
      : `<span class="lw">${WD(WS.small)}</span><span class="eqS">=</span>${GP(fW(q.qv), key, gpW(q.qv))}<span class="lw">${WD(WS.when)}</span>${M("x")}<span class="eqS">=</span>${GP(fW(xv), key, gpW(xv))}`;
    const work = sub === "given" || key ? "" : `<div class="work">${WL(o.space === "answer" ? 0 : q.a !== 1 ? 3 : 2)}</div>`;
    return `<div class="qCard cts"><div class="qHead">${badge(q0)}<div class="qText">${intro}</div></div>${work}<div class="boxLine ind">${ask}</div>`
      + (key ? KEYW(`${M(`${q.text} = ${csfW(q)}`)}: a square is never negative, so the smallest value is ${M(fW(q.qv))}, when ${M(`${xh(q.h)} = 0`)}, ${M(`x = ${fW(xv)}`)}.` + chk, true) : "") + `</div>`;
  }

  /* G. Spot the mistake */
  function mkMis(lv, i, n, o, used){
    const U = usedOf(used), L = LVI[lv];
    const solveIt = i % 2 === 1;
    if(!solveIt){
      const kinds = L === 0 ? ["nohalf", "forgot"] : L === 1 ? ["nohalf", "forgot", "added"] : L === 2 ? (o.neg ? ["sign", "added"] : ["added", "forgot"]) : (o.lead ? ["lead"] : o.neg ? ["sign"] : ["added"]);
      const kind = pick(kinds);
      const g = kind === "lead" ? FM.lead(o.neg) : kind === "sign" ? FM.negx(2, 8) : L >= 2 ? FM.posOdd(1, 6) : FM.pos(1, 7);
      const q = fresh(g, x => kind === "lead" ? x.a !== 1 && (o.neg || !x.neg) : kind === "sign" ? x.b < 0 : !x.neg, U);
      return { kind:"mis", form:true, mk:kind, q, name:who() };
    }
    const kinds = L <= 1 ? ["one", "side"] : L === 2 ? (o.neg ? ["sign", "one"] : ["one", "side"]) : (o.lead ? ["div"] : o.neg ? ["sign"] : ["side"]);
    const kind = pick(kinds);
    const g = kind === "div" ? SV.lead(false, !o.neg) : kind === "sign" ? SV.negW("move") : SV.pos("move", 12);
    const q = fresh(g, x => !!x.sq && x.sol.n === 2 && (kind === "div" ? x.a !== 1 : kind === "sign" ? x.b < 0 : !x.neg), U);
    return { kind:"mis", form:false, mk:kind, q, name:who() };
  }
  function misWork(q0){
    const q = q0.q, A = q.a, h = q.h, c = Fr(q.c), ah2 = fM(Fr(A), q.h2), d = dOf(q), m = q.sq ? fW(q.sq) : rootW(q.k);
    if(q0.form){
      const WR = { nohalf:csfWith(A, q.B, fS(c, fM(Fr(A), fM(q.B, q.B)))), forgot:csfWith(A, h, c), added:csfWith(A, h, fA(c, ah2)), sign:csfWith(A, fN(h), q.qv), lead:csfWith(A, h, fS(c, q.h2)) };
      const WHY = { nohalf:`The ${M("x")} term wasn't halved: half of ${M(fW(q.B))} is ${M(fW(h))}.`, forgot:`The ${M(fW(ah2))} added to make the square wasn't taken away again.`,
        added:`The corner ${M(fW(ah2))} came out of the ${M(nfmt(q.c))}: take it away, don't add it.`, sign:`${M(`x² ${tX(q.B)}`)} comes from ${M(`(${xh(h)})²`)}: the sign in the bracket is wrong.`,
        lead:`The ${M(fW(q.h2))} is inside the bracket, so it is multiplied by ${M(nfmt(A))}: take away ${M(fW(ah2))}.` };
      return { lines:[`${q.text} = ${WR[q0.mk]}`], why:WHY[q0.mk], right:`${q.text} = ${csfW(q)}`, chk:chkId([q.text, csfW(q)]) };
    }
    const W = {
      one:[`(${xh(h)})² = ${fW(q.k)}`, `${xh(h)} = ${m}`, `x = ${q.sol.w[0]}`],
      side:[`x² ${tX(q.B)} + ${fW(q.h2)} = ${fW(d)}`, `(${xh(h)})² = ${fW(d)}`],
      sign:[`(${xh(h)})² = ${fW(q.k)}`, `${xh(h)} = ±${m}`, `x = ${fW(fA(q.sq, h))} or x = ${fW(fS(fN(q.sq), fN(h)))}`],
      div:[`${q.text}`, `(${xh(h)})² = ${fW(fA(Fr(-q.c), q.h2))}`]
    };
    const WHY = { one:`${M(xh(h))} could also be ${M("−" + m)}: there is a second answer.`, side:`The ${M(fW(q.h2))} was added to the left side only: add it to both sides.`,
      sign:`To get ${M("x")} on its own, ${q.h.n > 0 ? "take away" : "add"} ${M(fW(fAbs(h)))}: the signs of the answers are wrong.`,
      div:`Every term must be divided by ${M(nfmt(q.a))} first: a square needs one ${M("x²")}.` };
    return { lines:W[q0.mk], why:WHY[q0.mk], right:ansLine(q), chk:chkRoots(q) };
  }
  function cardMis(q0, n, o, key){
    const q = q0.q, w = misWork(q0);
    const head = q0.form ? `${esc(q0.name)} wrote ${M(q.text)} in completed square form:` : `${esc(q0.name)} solved ${M(q.text)}:`;
    return `<div class="qCard cts"><div class="qHead">${badge(q0)}<div class="qText">${head}</div></div>`
      + `<div class="saidM">${w.lines.map(l => `<div>${M(l)}</div>`).join("")}</div>`
      + (key ? `<div class="keyWhy">${w.why}</div><div class="keyAns">${M(w.right)}</div>${w.chk}`
        : `<div class="ansLine fa"><span class="lab">${W1(WS.wrong)}</span><span class="ln"></span></div><div class="ansLine fa"><span class="lab">${W1(WS.right)}</span><span class="ln"></span></div>${o.space === "answer" ? "" : WL(1)}`) + `</div>`;
  }

  /* H. In context */
  function mkCtx(lv, i, n, o, used){
    const L = LVI[lv], U = usedOf(used);
    const kinds = L === 0 ? ["rect"] : L === 1 ? ["rect", "num"] : L === 2 ? ["rect", "num", "rectS"] : (o.neg ? ["perim", "rectS", "num"] : ["rectS", "num", "rect"]);
    const kind = kinds[i % kinds.length];
    if(kind === "perim"){
      const w = rnd(2, 6), l = w + rnd(1, 5), P = w + l, A = w * l;       /* half the perimeter is P */
      const q = Q2(1, -P, A, "zero");
      return { kind:"ctx", sub:kind, q, P, A, w, l };
    }
    if(kind === "rectS"){
      const q = fresh(() => { const p = 2 * rnd(1, 4), A = rnd(5, 40); return Q2(1, p, -A, "move"); }, x => !!x.sol.surd, U);
      return { kind:"ctx", sub:kind, q, p:q.b, A:-q.c };
    }
    const top = L === 0 ? 6 : 10;
    const q = fresh(() => { const w = rnd(2, top), p = 2 * rnd(1, L === 0 ? 4 : 6); return Q2(1, p, -w * (w + p), "move"); }, x => !x.neg, U);
    return { kind:"ctx", sub:kind, q, p:q.b, A:-q.c, name:who() };
  }
  function cardCtx(q0, n, o, key){
    const q = q0.q, sub = q0.sub;
    let txt, ans, why;
    const pos = q.sol.v.find(v => v > 0);
    if(sub === "perim"){
      txt = `A rectangle has a perimeter of ${2 * q0.P} m and an area of ${q0.A} m². Its width is ${M("x")} m. Show that ${M(q.text)}, then find its length and width.`;
      ans = `width ${M(nfmt(q0.w))} m, length ${M(nfmt(q0.l))} m`;
      why = `The length is ${M(`${q0.P} − x`)}: ${M(`x(${q0.P} − x) = ${q0.A}`)}, so ${M(q.text)}. ${solveWhy(q)}: the two answers are the width and the length.`;
    } else if(sub === "num"){
      txt = `${esc(q0.name)} thinks of a positive number. Its square, plus ${q.b} times the number, is ${q0.A}. What is the number?`;
      ans = `${M(nfmt(pos))}`;
      why = `${M(q.text)}. ${solveWhy(q)}: the number is positive.`;
    } else {
      txt = `A rectangle is ${q0.p} m longer than it is wide, and its area is ${q0.A} m². Find its width${sub === "rectS" ? ", exactly" : ""}.`;
      ans = sub === "rectS" ? `${M(q.sol.w[0].replace(" ± ", " + "))} m` : `${M(nfmt(pos))} m`;
      why = `${M(`x(x + ${q0.p}) = ${q0.A}`)}, so ${M(q.text)}. ${solveWhy(q)}: a width can't be negative.`;
    }
    return `<div class="qCard cts"><div class="qHead">${badge(q0)}<div class="qText">${txt}</div></div>`
      + (key ? `<div class="keyAns">${ans}</div>${KEYW(why, true)}` : `<div class="work">${WL(o.space === "answer" ? 1 : 4)}</div>`) + `</div>`;
  }

  /* I. The proof of the quadratic formula: fill the gaps */
  function mkProof(){ return { kind:"proof" }; }
  function cardProof(q0, n, o, key){
    const B2 = F("b", "2a"), BA = F("b", "a"), CA = F("c", "a");
    const rows = [
      `${M("ax² + bx + c = 0")}`,
      `${M(`x² + ${BA}x`)}<span class="eqS">=</span>${GP(`−${CA}`, key, "w")}`,
      `${M(`x² + ${BA}x +`)}${GP(`(${B2})²`, key, "w")}<span class="eqS">=</span>${M(`${F("b²", "4a²")} − ${CA}`)}`,
      `${M("(x +")}${GP(B2, key, "f")}${M(")²")}<span class="eqS">=</span><span class="fr frG"><span class="fn">${MH("b² − 4ac")}</span><span class="fd">${GP("4a²", key, "f")}</span></span>`,
      `${M(`x + ${B2}`)}<span class="eqS">=</span>${M("±")}${GP(F(R("b² − 4ac"), "2a"), key, "w")}`,
      `${M("x")}<span class="eqS">=</span>${GP(F(`−b ± ${R("b² − 4ac")}`, "2a"), key, "w")}`
    ];
    const why = key ? KEYW(`Divide by ${M("a")} and move ${M(CA)}; add the corner ${M(`(${B2})²`)} to both sides; ${M(`${F("b²", "4a²")} − ${CA} = ${F("b² − 4ac", "4a²")}`)}; the square root of both sides, ${M("±")}, with ${M(`${R("4a²")} = 2a`)}; take ${M(B2)} away.`, true) : "";
    return `<div class="qCard cts"><div class="qTop">${badge(q0)}<span class="qText" style="margin:0">Complete the square on ${M("ax² + bx + c = 0")}.</span></div><div class="wsol">${rows.map(r => `<div class="wrow">${r}</div>`).join("")}</div>${why}</div>`;
  }

  /* J. Fluency */
  function mkFlu(lv, i, n, o, used){
    return i % 2 ? Object.assign(mkSolve(lv, i, n, o, used), { kind:"flu", fl:"solve" }) : Object.assign(mkForm(lv, i, n, o, used), { kind:"flu", fl:"form" });
  }
  function cardFlu(q0, n, o, key){
    const q = q0.q;
    if(q0.fl === "form") return `<div class="qCard cts flu"><div class="qTop">${badge(q0)}<span class="fluE">${M(q.text)}</span><span class="eqS">=</span>${key ? `<span class="fluAns">${M(csfW(q))}</span>${chkId([q.text, csfW(q)])}` : `<span class="ln"></span>`}</div></div>`;
    return `<div class="qCard cts flu"><div class="qTop">${badge(q0)}<span class="fluE">${M(q.text)}</span></div><div class="ansLine"><span class="pre">${M("x =")}</span>${key ? `<span class="fluAns">${M(ansLine(q).replace(/^x = /, ""))}</span>${chkRoots(q)}` : `<span class="ln"></span>`}</div></div>`;
  }
  const CARD = { model:cardModel, gap:cardGap, ones:cardOnes, form:cardForm, solve:cardSolve, min:cardMin, mis:cardMis, ctx:cardCtx, proof:cardProof, flu:cardFlu };
  const card = (q, n, o, key, w) => CARD[q.kind](q, n, o, key, w);
