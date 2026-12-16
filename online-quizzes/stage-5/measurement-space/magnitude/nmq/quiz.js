/* =====================================================================
   NUMBERS OF ANY MAGNITUDE — STUDENT QUIZZES (2026-12-16)   built file: do not edit
   ---------------------------------------------------------------------
   Source: tools/magnitude-quiz/parts/*.js + the three teaching tools'
   engines (tools/tool-shell/src/scientific-notation.html,
   rounding-significant-figures.html, absolute-percentage-error.html),
   each wrapped in a factory of its own by tools/magnitude-quiz/build.py.
   Fix an engine in its tool, then re-run build.py.

   Four pages, one engine (window.NMQ.scope): Scientific Notation · Rounding
   and Significant Figures · Absolute and Percentage Error · Mixed (all
   three in turn). Each runs Sweet to Spicy, ten questions, MA5-MAG-C-01.

   The card on the left is ONE question and ONE answer. The panel on the
   right is THE MODEL: the teaching tool's own board for that question,
   with Show me ▸ / ◀. Before checking it stops short of the answer, so
   the student finishes the thinking; after checking it unlocks, and a
   wrong first answer plays it to the end. Sweet and Mild: beside the
   question. Medium: on request (recorded). Spicy: no model at all.

   Answers: a number (exact; the written form matters when the question
   asks for decimal places or significant figures, so 10 for "9.97 to
   1 decimal place" is a free nudge to write 10.0), scientific notation
   in a maths box (× 10, then ^ goes up into the power), two numbers for
   the limits, or a choice. Only the FIRST check scores; an empty or
   unreadable check, or a nudge (equal but in the wrong form), is free;
   Next on an unanswered question counts as wrong. A calculator in the
   top bar (with × 10ⁿ). Nothing typed is ever saved.
   ===================================================================== */
(() => {
"use strict";
const CFG = Object.assign({ scope:"mix", tool:"magnitude-mixed-student-quiz", title:"Numbers of Any Magnitude: Mixed", short:"Mixed", mastery:"magnitude-mixed" }, window.NMQ || {});
const QUIZ_N = 10;
const $ = id => document.getElementById(id);
const reduceMotion = !!(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches);
const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
const pick = a => a[Math.floor(Math.random() * a.length)];
const rnd = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
const shuffle = a => { const b = a.slice(); for(let i = b.length - 1; i > 0; i--){ const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };
const cap = s => s.charAt(0).toUpperCase() + s.slice(1);
const esc = s => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/"/g, "&quot;");
const empty = v => v == null || String(v).trim() === "";
const WORDS = ["no", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten"];
const wordN = n => WORDS[n] || String(n);

let MQ = null;                       /* the item whose model is on the board */

/* =====================================================================
   HIDING THE ANSWER — each tool passes its step words through HIDE.
   The model stops before the step that shows the answer; a mask is only
   needed where a step's words before the stop would say it.
   ===================================================================== */
function hideFor(k, s){
  const it = MQ; if(!it || it.settled) return s;
  const i = k.indexOf(":"), kind = i < 0 ? k : k.slice(0, i), id = i < 0 ? "" : k.slice(i + 1), m = it.mask || {};
  if(m[kind] && m[kind][id] != null) return m[kind][id];
  return s;
}
const HOOK = { $:id => document.getElementById(id), hide:hideFor };

/* =====================================================================
   THE THREE TEACHING TOOLS' ENGINES (copied and wrapped by build.py)
   ===================================================================== */
const ENG = {};
ENG.sn = (function(HOOK){
  "use strict";
  const $ = HOOK.$;
  const reduceMotion = !!(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
  const lerp = (a, b, t) => a + (b - a) * t;
  const ease = t => t < .5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
  const seg = (p, a, b) => clamp((p - a) / (b - a), 0, 1);
  const pick = a => a[Math.floor(Math.random() * a.length)];
  const rnd = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
  const shuffle = a => { const b = a.slice(); for(let i = b.length - 1; i > 0; i--){ const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };
  const WORD = ["no", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten", "eleven", "twelve", "thirteen", "fourteen", "fifteen"];
  const word = n => WORD[n] || String(n);
  const cap = s => s.charAt(0).toUpperCase() + s.slice(1);
  const MINUS = "−", NB = " ";

  /* =====================================================================
     MATHS (a quiz or worksheet can cut from here)
     An exact decimal: value = s × d × 10^e, where d is a string of digits with no
     leading or trailing zeros ("0" for zero). Nothing is ever a float until it is drawn.
     ===================================================================== */
  function mkD(s, digits, e){
    digits = String(digits).replace(/^0+/, "");
    if(!digits) return { s:1, d:"0", e:0 };
    let t = digits.length; while(t > 1 && digits[t - 1] === "0") t--;
    return { s:s < 0 ? -1 : 1, d:digits.slice(0, t), e:e + digits.length - t };
  }
  const isZ = x => x.d === "0";
  const lead = x => x.e + x.d.length - 1;            /* the power of ten of the first digit */
  const sigs = x => x.d.length;                       /* its digits, first to last non-zero */
  const sameD = (a, b) => a.s === b.s && a.d === b.d && a.e === b.e;
  /* "4 500 000", "0.000 32", "6.02e5", "6.02 × 10^5", "6.02x10⁻⁵", "3.2E-4", "2.5 × 10^(−3)" */
  const SUP = { "⁰":"0", "¹":"1", "²":"2", "³":"3", "⁴":"4", "⁵":"5", "⁶":"6", "⁷":"7", "⁸":"8", "⁹":"9", "⁻":"-", "⁺":"+" };
  function parseNum(str){
    let s = String(str).replace(/[⁰¹²³⁴⁵⁶⁷⁸⁹⁻⁺]+/g, m => "^" + [...m].map(c => SUP[c]).join(""))
      .replace(/[\s   ,]/g, "").replace(/[−–]/g, "-");
    const m = s.match(/^([+-]?)(\d+\.?\d*|\.\d+)(?:(?:[x×*]10\^?\(?([+-]?\d+)\)?)|(?:[eE]\(?([+-]?\d+)\)?))?$/);
    if(!m) return null;
    const num = m[2], ex = m[3] != null ? +m[3] : m[4] != null ? +m[4] : 0;
    if(Math.abs(ex) > 40) return null;
    const dot = num.indexOf("."), dig = num.replace(".", "");
    const e = (dot < 0 ? 0 : -(num.length - dot - 1)) + ex;
    return { x:mkD(m[1] === "-" ? -1 : 1, dig, e), sci:m[3] != null || m[4] != null, calc:m[4] != null, f:parseFloat(num) };
  }
  const D = str => parseNum(str).x;
  /* the front number of scientific notation (as a string) and the power */
  const frontS = x => x.d[0] + (x.d.length > 1 ? "." + x.d.slice(1) : "");
  const sciOf = x => ({ f:frontS(x), p:lead(x) });
  const frontNum = x => parseFloat(frontS(x));
  /* where it sits on the size line: the power, plus how far along to the next step */
  const logPos = x => lead(x) + Math.log10(frontNum(x));
  /* written as a decimal, grouped in threes either side of the point when long */
  function decStr(x, grp){
    if(isZ(x)) return "0";
    let ip, fp;
    if(x.e >= 0){ ip = x.d + "0".repeat(x.e); fp = ""; }
    else {
      const k = x.d.length + x.e;
      if(k > 0){ ip = x.d.slice(0, k); fp = x.d.slice(k); }
      else { ip = "0"; fp = "0".repeat(-k) + x.d; }
    }
    if(grp !== false){
      if(ip.length > 4) ip = ip.replace(/\B(?=(\d{3})+(?!\d))/g, NB);
      if(fp.length > 4) fp = fp.replace(/(\d{3})(?=\d)/g, "$1" + NB);
    }
    return (x.s < 0 ? MINUS : "") + ip + (fp ? "." + fp : "");
  }
  const mulD = (a, b) => mkD(a.s * b.s, (BigInt(a.d) * BigInt(b.d)).toString(), a.e + b.e);
  const pow10 = (x, n) => mkD(x.s, x.d, x.e + n);
  /* a ÷ b to n significant figures (exact when it terminates sooner) */
  function divD(a, b, n){
    n = n || 12;
    const K = n + 2 + b.d.length;
    const num = BigInt(a.d) * (10n ** BigInt(K)), den = BigInt(b.d);
    const q = num / den, exact = num % den === 0n;
    return { x:roundSig(mkD(a.s * b.s, q.toString(), a.e - b.e - K), n), exact:exact && sigs(mkD(1, q.toString(), 0)) <= n };
  }
  /* round to n significant figures, halves up */
  function roundSig(x, n){
    if(isZ(x) || x.d.length <= n) return x;
    let keep = BigInt(x.d.slice(0, n));
    if(+x.d[n] >= 5) keep += 1n;
    return mkD(x.s, keep.toString(), x.e + x.d.length - n);
  }
  function cmpD(a, b){
    if(lead(a) !== lead(b)) return lead(a) - lead(b);
    const L = Math.max(a.d.length, b.d.length), A = a.d.padEnd(L, "0"), B = b.d.padEnd(L, "0");
    return A < B ? -1 : A > B ? 1 : 0;
  }
  /* calculator display: 10 significant figures at most, then E and the power */
  const calcStr = x => { const r = roundSig(x, 10); return (r.s < 0 ? "-" : "") + frontS(r) + "E" + lead(r); };

  /* ---------------- the prefixes ---------------- */
  const PREFIX = [
    { p:"T", name:"tera", e:12, w:"a trillion" }, { p:"G", name:"giga", e:9, w:"a billion" }, { p:"M", name:"mega", e:6, w:"a million" },
    { p:"k", name:"kilo", e:3, w:"a thousand" }, { p:"", name:"", e:0, w:"one" }, { p:"c", name:"centi", e:-2, w:"a hundredth" },
    { p:"m", name:"milli", e:-3, w:"a thousandth" }, { p:"µ", name:"micro", e:-6, w:"a millionth" }, { p:"n", name:"nano", e:-9, w:"a billionth" },
    { p:"p", name:"pico", e:-12, w:"a trillionth" }
  ];
  const PRE = {}; PREFIX.forEach(x => { PRE[x.p] = x; });
  const MEAS = {
    len:{ u:"m", unit:"metre", what:"length", ref:"person", ref2:"coin" },
    mass:{ u:"g", unit:"gram", what:"mass", ref:"apple", ref2:"coin" },
    time:{ u:"s", unit:"second", what:"time", ref:"beat", ref2:"day" }
  };
  const unitName = (pre, m) => (PRE[pre].name || "") + MEAS[m].unit + "s";
  /* the prefix to say it with: the biggest one at or below its first digit (never centi; long times use minutes and years) */
  function bestPrefix(x, m){
    const L = lead(x);
    if(m === "time" && L >= 2) return null;
    if(L > 14 || L < -14) return null;
    for(const P of PREFIX){ if(P.p === "c") continue; if(P.e <= L) return P; }
    return PREFIX[PREFIX.length - 1];
  }

  /* ---------------- things to put on the size line (sizes rounded, from standard references) ----------------
     Australian coins: Royal Australian Mint specifications. Heights: Parks Australia (Uluru 348 m), NSW National Parks
     (Kosciuszko 2228 m), Transport for NSW (the Harbour Bridge arch, 134 m). Distances: NASA fact sheets (Earth 12 742 km,
     the Moon 384 400 km, the Sun 149.6 million km, Neptune about 4.5 billion km, the Moon's mass 7.35 × 10²² kg, the Earth's
     5.97 × 10²⁴ kg). Times are worked out: light 3 × 10⁸ m/s, a 3 GHz clock, 365¼ days a year. Living things and small
     things are typical sizes, said with "about". */
  const OBJ = {
    len:[
      { id:"atom", lab:"hydrogen atom", name:"a hydrogen atom", ask:"How wide is a hydrogen atom?", v:"1e-10", say:"about 0.1 nm across", ico:"atom" },
      { id:"dna", lab:"DNA (width)", name:"a strand of DNA (its width)", ask:"How wide is a strand of DNA?", v:"2e-9", say:"about 2 nm wide", ico:"dna" },
      { id:"virus", lab:"flu virus", name:"a flu virus", ask:"How wide is a flu virus?", v:"1e-7", say:"about 100 nm across", ico:"virus" },
      { id:"bact", lab:"bacterium", name:"a bacterium", ask:"How long is a bacterium?", v:"2e-6", say:"about 2 µm long", ico:"rod" },
      { id:"rbc", lab:"red blood cell", name:"a red blood cell", ask:"How wide is a red blood cell?", v:"7e-6", say:"about 7 µm across", ico:"cell" },
      { id:"hair", lab:"a hair (width)", name:"the width of a human hair", ask:"How wide is a human hair?", v:"7e-5", say:"about 0.07 mm wide", ico:"hair" },
      { id:"ant", lab:"ant", name:"an ant", ask:"How long is an ant?", v:"5e-3", say:"about 5 mm long", ico:"ant" },
      { id:"coin", lab:"5c coin", name:"a 5c coin", ask:"How wide is a 5c coin?", v:"1.941e-2", say:"19.41 mm across", ico:"coin" },
      { id:"person", lab:"person", name:"a person", ask:"How tall is a person?", v:"1.7", say:"about 1.7 m tall", ico:"person" },
      { id:"bridge", lab:"Harbour Bridge", name:"the Sydney Harbour Bridge", ask:"How tall is the Sydney Harbour Bridge?", v:"134", say:"134 m to the top of the arch", ico:"arch" },
      { id:"uluru", lab:"Uluru", name:"Uluru", ask:"How high is Uluru?", v:"348", say:"348 m high", ico:"mound" },
      { id:"kosc", lab:"Mt Kosciuszko", name:"Mt Kosciuszko", ask:"How high is Mt Kosciuszko?", v:"2228", say:"2228 m above sea level", ico:"peak" },
      { id:"aus", lab:"Australia", name:"Australia, east to west", ask:"How wide is Australia, east to west?", v:"4e6", say:"about 4000 km", ico:"pin" },
      { id:"earth", lab:"Earth", name:"the Earth", ask:"How wide is the Earth?", v:"1.2742e7", say:"12 742 km across", ico:"planet" },
      { id:"moon", lab:"to the Moon", name:"the distance to the Moon", ask:"How far away is the Moon?", v:"3.844e8", say:"about 384 400 km", ico:"moon" },
      { id:"sun", lab:"to the Sun", name:"the distance to the Sun", ask:"How far away is the Sun?", v:"1.496e11", say:"about 149.6 million km", ico:"sun" },
      { id:"nept", lab:"Sun to Neptune", name:"the distance from the Sun to Neptune", ask:"How far is Neptune from the Sun?", v:"4.5e12", say:"about 4.5 billion km", ico:"ring" }
    ],
    mass:[
      { id:"bact", lab:"bacterium", name:"a bacterium", ask:"What is the mass of a bacterium?", v:"1e-12", say:"about 1 picogram", ico:"rod" },
      { id:"mosq", lab:"mosquito", name:"a mosquito", ask:"What is the mass of a mosquito?", v:"2.5e-3", say:"about 2.5 mg", ico:"ant" },
      { id:"rice", lab:"grain of rice", name:"a grain of rice", ask:"What is the mass of a grain of rice?", v:"2e-2", say:"about 0.02 g", ico:"grain" },
      { id:"coin", lab:"5c coin", name:"a 5c coin", ask:"What is the mass of a 5c coin?", v:"2.83", say:"2.83 g", ico:"coin" },
      { id:"dollar", lab:"$1 coin", name:"a $1 coin", ask:"What is the mass of a $1 coin?", v:"9", say:"9 g", ico:"coin" },
      { id:"apple", lab:"apple", name:"an apple", ask:"What is the mass of an apple?", v:"150", say:"about 150 g", ico:"apple" },
      { id:"person", lab:"adult", name:"an adult", ask:"What is the mass of an adult?", v:"7e4", say:"about 70 kg", ico:"person" },
      { id:"car", lab:"small car", name:"a small car", ask:"What is the mass of a small car?", v:"1.3e6", say:"about 1.3 tonnes", ico:"car" },
      { id:"eleph", lab:"elephant", name:"an African elephant", ask:"What is the mass of an African elephant?", v:"6e6", say:"about 6 tonnes", ico:"weight" },
      { id:"moon", lab:"the Moon", name:"the Moon", ask:"What is the mass of the Moon?", v:"7.35e25", say:"7.35 × 10²² kg", ico:"moon" },
      { id:"earth", lab:"the Earth", name:"the Earth", ask:"What is the mass of the Earth?", v:"5.97e27", say:"5.97 × 10²⁴ kg", ico:"planet" }
    ],
    time:[
      { id:"chip", lab:"computer tick", name:"one tick of a 3 GHz computer chip", ask:"How long is one tick of a 3 GHz computer chip?", v:"3.3e-10", say:"about 0.3 ns", ico:"chip" },
      { id:"light", lab:"light across a room", name:"light crossing a 3 m room", ask:"How long does light take to cross a 3 m room?", v:"1e-8", say:"about 10 ns", ico:"bolt" },
      { id:"flash", lab:"camera flash", name:"a camera flash", ask:"How long is a camera flash?", v:"1e-3", say:"about 1 ms", ico:"bolt" },
      { id:"blink", lab:"blink", name:"a blink", ask:"How long is a blink?", v:"0.3", say:"about 0.3 s", ico:"eye" },
      { id:"beat", lab:"heartbeat", name:"a heartbeat", ask:"How long is a heartbeat?", v:"0.8", say:"about 0.8 s", ico:"heart" },
      { id:"sun", lab:"light from the Sun", name:"sunlight reaching Earth", ask:"How long does sunlight take to reach Earth?", v:"499", say:"about 8 min 19 s", ico:"sun" },
      { id:"day", lab:"a day", name:"a day", ask:"How many seconds in a day?", v:"86400", say:"24 hours", ico:"clock" },
      { id:"year", lab:"a year", name:"a year", ask:"How many seconds in a year?", v:"3.156e7", say:"365¼ days", ico:"cal" },
      { id:"life", lab:"80-year life", name:"an 80-year life", ask:"How many seconds in an 80-year life?", v:"2.52e9", say:"about 80 years", ico:"person" },
      { id:"age", lab:"age of the Earth", name:"the age of the Earth", ask:"How old is the Earth, in seconds?", v:"1.42e17", say:"about 4.5 billion years", ico:"planet" }
    ]
  };
  const objOf = (m, id) => OBJ[m].find(o => o.id === id);

  /* ---------------- making a number ---------------- */
  /* n significant figures, first digit at 10^L; the last digit is never 0 */
  function makeD(n, L){
    let s = String(rnd(1, 9));
    for(let i = 1; i < n; i++) s += String(i === n - 1 ? rnd(1, 9) : rnd(0, 9));
    return mkD(1, s, L - n + 1);
  }
  const measOf = () => S.set.meas === "mix" ? pick(["len", "mass", "time"]) : S.set.meas;

  /* ---------------- questions ---------------- */
  const KINDS = {
    1:[["mix", "A mix"], ["place", "Where does it go? (one thing)"], ["compare", "How many times bigger? (two things)"], ["prefix", "Change the prefix"]],
    2:[["mix", "A mix"], ["big", "A big number"], ["small", "A small number"], ["back", "Back to a decimal"], ["calc", "A calculator display"], ["prefix", "A measurement with a prefix"]],
    3:[["mix", "A mix"], ["big", "Big numbers"], ["small", "Small numbers (negative powers)"], ["mixed", "Some written as decimals"], ["ctx", "Real measurements"]],
    4:[["mix", "A mix"], ["mul", "Multiply"], ["div", "Divide"], ["tidy", "Tidy up the answer"], ["neg", "Negative powers"], ["est", "Estimate, then the calculator"], ["ctx", "In context"]]
  };
  const CONVERT = {
    len:[["k", ""], ["", "m"], ["k", "m"], ["m", "µ"], ["µ", "n"], ["", "µ"], ["", "n"], ["c", "m"], ["", "c"]],
    mass:[["k", ""], ["", "m"], ["k", "m"], ["m", "µ"], ["M", "k"]],
    time:[["", "m"], ["m", "µ"], ["", "µ"], ["µ", "n"], ["", "n"]]
  };
  const CALC4 = [
    { t:"Light travels about 3 × 10⁸ m every second. The Sun is about 1.5 × 10¹¹ m away. How long does sunlight take to reach us?", a:"1.5e11", op:"÷", b:"3e8", u:"s", say:"seconds (about 8 minutes)" },
    { t:"A red blood cell is about 7 × 10⁻⁶ m across. How long is a line of 1 × 10⁶ of them, side by side?", a:"7e-6", op:"×", b:"1e6", u:"m", say:"metres" },
    { t:"The Earth's mass is about 5.97 × 10²⁴ kg and the Moon's is about 7.35 × 10²² kg. How many times heavier is the Earth?", a:"5.97e24", op:"÷", b:"7.35e22", u:"", say:"times heavier", est:true },
    { t:"A 3 GHz computer chip ticks 3 × 10⁹ times a second. How many times does it tick in a day (8.64 × 10⁴ seconds)?", a:"3e9", op:"×", b:"8.64e4", u:"", say:"ticks" },
    { t:"A flu virus is about 1 × 10⁻⁷ m across. How many fit across a 1 × 10⁻³ m (1 mm) gap?", a:"1e-3", op:"÷", b:"1e-7", u:"", say:"viruses" }
  ];
  function makeQ(tab, kind){
    if(kind === "mix") kind = pick(KINDS[tab].slice(1).map(k => k[0]));
    const m = measOf();
    if(tab === 1){
      if(kind === "place"){ const o = pick(OBJ[m].filter(o => o.id !== MEAS[m].ref)); return { tab, kind, m, a:o.id }; }
      if(kind === "compare"){
        for(let t = 0; t < 60; t++){
          const [a, b] = shuffle(OBJ[m]).slice(0, 2), xa = D(a.v), xb = D(b.v);
          const big = cmpD(xa, xb) > 0 ? a : b, small = big === a ? b : a, gap = logPos(D(big.v)) - logPos(D(small.v));
          if(gap >= .9 && gap <= 9) return { tab, kind, m, a:big.id, b:small.id };
        }
        return { tab, kind, m:"len", a:"hair", b:"rbc" };
      }
      const [f, t] = pick(CONVERT[m]), back = Math.random() < .45;
      const from = back ? t : f, to = back ? f : t, up = PRE[from].e > PRE[to].e;
      const v = up ? makeD(rnd(1, 2), rnd(0, 1)) : makeD(rnd(1, 2), rnd(2, 3));
      return { tab, kind, m, v, from, to };
    }
    if(tab === 2){
      if(kind === "big") return { tab, kind, x:makeD(rnd(2, 3), rnd(4, 10)) };
      if(kind === "small") return { tab, kind, x:makeD(rnd(1, 3), -rnd(2, 8)) };
      if(kind === "back"){ const neg = Math.random() < .45; return { tab, kind, x:neg ? makeD(rnd(2, 3), -rnd(2, 6)) : makeD(rnd(2, 3), rnd(3, 8)) }; }
      if(kind === "calc"){ const neg = Math.random() < .5; return { tab, kind, x:neg ? makeD(rnd(2, 3), -rnd(3, 9)) : makeD(rnd(2, 4), rnd(5, 11)) }; }
      /* a measurement with a prefix, written in the base unit */
      const Ps = m === "time" ? ["m", "µ", "n"] : ["k", "m", "µ", "n", "M", "G"].filter(p => m === "len" || ["k", "m", "µ", "M"].includes(p));
      const p = pick(Ps), v = makeD(rnd(1, 3), rnd(0, 2));
      return { tab, kind, m, v, p };
    }
    if(tab === 3){
      const n = 4;
      if(kind === "ctx"){
        const os = shuffle(OBJ[m]).slice(0, n);
        return { tab, kind, m, ids:os.map(o => o.id), xs:os.map(o => D(o.v)), show:os.map(() => "sci") };
      }
      for(let t = 0; t < 80; t++){
        const base = kind === "small" ? -rnd(2, 7) : rnd(2, 8), xs = [];
        const ps = kind === "small" ? shuffle([base, base, base - 2, base - rnd(1, 3)]) : shuffle([base, base, base + rnd(1, 2), base - rnd(1, 2)]);
        ps.forEach(p => xs.push(makeD(rnd(2, 3), p)));
        if(new Set(xs.map(x => x.d + "|" + x.e)).size < n) continue;
        const show = xs.map((x, i) => kind === "mixed" && i % 2 === 1 && Math.abs(lead(x)) <= 6 ? "dec" : "sci");
        return { tab, kind, xs, show };
      }
    }
    if(tab === 4){
      if(kind === "ctx"){ const c = pick(CALC4); return { tab, kind, a:D(c.a), b:D(c.b), op:c.op, ctx:CALC4.indexOf(c), est:!!c.est }; }
      for(let t = 0; t < 200; t++){
        const op = kind === "div" ? "÷" : kind === "mul" || kind === "neg" ? "×" : pick(["×", "÷"]);
        const pa = kind === "neg" ? -rnd(2, 9) : rnd(-6, 11), pb = kind === "neg" ? -rnd(2, 8) : rnd(-7, 9);
        let fa, fb;
        if(kind === "est"){ fa = makeD(3, 0); fb = makeD(rnd(2, 3), 0); }
        else if(op === "×"){ fa = mkD(1, String(rnd(1, 9)), 0); fb = mkD(1, String(rnd(2, 9)), 0); }
        else { fb = mkD(1, String(rnd(2, 5)), 0); fa = mkD(1, String(rnd(1, 9)), 0); }
        const fr = op === "×" ? mulD(fa, fb) : divD(fa, fb, 6);
        const fx = op === "×" ? fr : fr.x;
        if(op === "÷" && !fr.exact && kind !== "est") continue;
        const tidy = lead(fx) !== 0;
        if(kind === "tidy" && !tidy) continue;
        if((kind === "mul" || kind === "div" || kind === "neg") && tidy) continue;
        if(kind === "neg" && Math.abs(pa + pb) > 14) continue;
        if(fb.d === "1" && fb.e === 0) continue;
        return { tab, kind, a:pow10(fa, pa), b:pow10(fb, pb), op, est:kind === "est" };
      }
      return { tab, kind:"mul", a:D("3e8"), b:D("2e-3"), op:"×" };
    }
  }
  const DEFQ = { 1:() => ({ tab:1, kind:"place", m:"len", a:"rbc" }), 2:() => ({ tab:2, kind:"big", x:D("4500000") }),
    3:() => ({ tab:3, kind:"big", xs:[D("3.2e4"), D("8.1e3"), D("2.5e4"), D("9.9e3")], show:["sci", "sci", "sci", "sci"] }),
    4:() => ({ tab:4, kind:"mul", a:D("3e8"), b:D("2e-3"), op:"×" }) };
  function qSig(q){
    if(q.tab === 1) return [q.kind, q.m, q.a, q.b, q.v && decStr(q.v), q.from, q.to].join("|");
    if(q.tab === 2) return [q.kind, decStr(q.x || q.v), q.p].join("|");
    if(q.tab === 3) return q.xs.map(x => decStr(x)).join("|");
    return [decStr(q.a), q.op, decStr(q.b)].join("|");
  }

  /* ---------------- working it out ---------------- */
  function derive(q){
    const R = { q };
    if(q.tab === 1){
      if(q.kind === "place"){ R.o = objOf(q.m, q.a); R.x = D(R.o.v); R.ref = objOf(q.m, q.a === MEAS[q.m].ref ? MEAS[q.m].ref2 : MEAS[q.m].ref); R.xr = D(R.ref.v); R.pre = bestPrefix(R.x, q.m); }
      else if(q.kind === "compare"){
        R.A = objOf(q.m, q.a); R.B = objOf(q.m, q.b); R.xa = D(R.A.v); R.xb = D(R.B.v);
        R.k = lead(R.xa) - lead(R.xb);
        R.fq = divD(mkD(1, R.xa.d, 1 - R.xa.d.length), mkD(1, R.xb.d, 1 - R.xb.d.length), 6);   /* front ÷ front */
        R.ratio = divD(R.xa, R.xb, 8);
        R.r2 = roundSig(R.ratio.x, 2);
      } else {
        R.k = PRE[q.from].e - PRE[q.to].e;
        R.res = pow10(q.v, R.k);
        R.x = pow10(q.v, PRE[q.from].e);           /* the same amount in the base unit */
      }
    } else if(q.tab === 2){
      if(q.kind === "prefix"){ R.y = q.v; R.x = pow10(q.v, PRE[q.p].e); }
      else R.x = q.x;
      R.s = sciOf(R.x);
      R.n = lead(R.x);                              /* places the digits travel */
      if(q.kind === "prefix"){ R.n0 = lead(q.v); R.pe = PRE[q.p].e; }
    } else if(q.tab === 3){
      R.ord = q.xs.map((x, i) => i).sort((i, j) => cmpD(q.xs[i], q.xs[j]));
      R.pw = q.xs.map(x => lead(x));
    } else {
      const sa = sciOf(q.a), sb = sciOf(q.b);
      R.fa = mkD(1, q.a.d, 1 - q.a.d.length); R.fb = mkD(1, q.b.d, 1 - q.b.d.length);
      R.pa = sa.p; R.pb = sb.p;
      R.pr = q.op === "×" ? R.pa + R.pb : R.pa - R.pb;
      if(q.op === "×"){ R.fr = mulD(R.fa, R.fb); R.exact = true; }
      else { const d = divD(R.fa, R.fb, 10); R.fr = d.x; R.exact = d.exact; }
      R.raw = pow10(R.fr, R.pr);                    /* front × 10^power before tidying */
      R.tidy = lead(R.fr) !== 0;
      R.res = R.raw;
      if(q.est){
        R.ea = roundSig(R.fa, 1); R.eb = roundSig(R.fb, 1);
        const e = q.op === "×" ? mulD(R.ea, R.eb) : divD(R.ea, R.eb, 2).x;
        R.efr = e; R.est = pow10(e, R.pr);
        R.ans = roundSig(R.res, 3);
      } else R.ans = R.exact ? R.res : roundSig(R.res, 3);
      R.sig = R.exact && !q.est ? null : 3;
    }
    return R;
  }
  /* is this a question the tool can show? */
  function okQ(q){
    if(!q) return { ok:false, msg:"" };
    if(q.tab === 2){
      const x = q.kind === "prefix" ? pow10(q.v, PRE[q.p].e) : q.x;
      if(isZ(x)) return { ok:false, msg:"Zero has no scientific notation: there is no first digit that isn't 0." };
      const L = lead(x), last = x.e;
      const hi = Math.max(L, 0, q.kind === "prefix" ? lead(q.v) : 0), lo = Math.min(last, -1, q.kind === "prefix" ? q.v.e : 0);
      if(hi - lo > 13) return { ok:false, msg:"That needs more than 14 places on the board. Try fewer digits or a smaller power." };
      if(sigs(x) > 6) return { ok:false, msg:"Six significant figures at most, so the digits fit on the board." };
    }
    if(q.tab === 4){
      const R = derive(q);
      if(Math.abs(R.pr) > 30 || Math.abs(R.pa) > 30 || Math.abs(R.pb) > 30) return { ok:false, msg:"Powers up to 30, so the steps fit on the line." };
      if(sigs(q.a) > 4 || sigs(q.b) > 4) return { ok:false, msg:"Four significant figures at most in each number." };
    }
    return { ok:true };
  }

  /* =====================================================================
     STATE AND SETTINGS
     ===================================================================== */
  const S = { set:{ tab:1, kind1:"mix", kind2:"mix", kind3:"mix", kind4:"mix", meas:"len", est:true, head:"pow", line:true, calc:true, mis:false },
    q:null, R:null, step:0, pr:1, tw:null, est:null };
  const save = () => {};
  function setTab(t){ S.set.tab = t; }
  const HIDE = (k, s) => HOOK.hide(k, s);

  /* ---------------- maths as HTML ---------------- */
  const neg = n => String(n).replace(/^-/, MINUS);
  const P10 = (p, cls) => `<span class="${cls == null ? "pN" : cls}">10<span class="sp">${neg(p)}</span></span>`;
  const SCI = (f, p, o) => `<span class="sci"><span class="${o && o.mono ? "" : "fN"}">${f}</span> × ${P10(p, o && o.mono ? "" : "pN")}</span>`;
  const sciD = (x, o) => (x.s < 0 ? MINUS : "") + SCI(frontS(x), lead(x), o);
  const NUM = x => `<span class="num">${decStr(x)}</span>`;
  const UN = u => u ? `<span class="un">${u}</span>` : "";
  const CALC = s => `<span class="calcD">${s.replace("-", MINUS)}</span>`;
  const stepsW = k => k === 1 ? "one step" : `${word(Math.abs(k))} steps`;
  /* a number as people would say it: a decimal while it is short, scientific notation when it is long */
  const sayD = x => Math.abs(lead(x)) <= 6 ? NUM(x) : sciD(x);
  const ADJ = { len:"bigger", mass:"heavier", time:"longer" };

  /* =====================================================================
     THE STEPS
     Each step: { id, t (title), tip, dur, live (moves itself with the progress), w:[lines for the working] }
     ===================================================================== */
  let ST = [], IDX = {}, WL = [];
  const lastStep = () => ST.length - 1;
  function buildSteps(){
    const q = S.q, R = S.R, st = [];
    const add = (id, t, tip, o) => st.push(Object.assign({ id, t, tip:HIDE("tip:" + id, tip), w:[] }, o || {}));
    add("card", "The question", "");
    if(q.tab === 1){
      const m = q.m, u = MEAS[m].u;
      if(q.kind === "place"){
        const o = R.o, L = lead(R.x), rl = lead(R.xr);
        add("line", "The size line", `Every step to the right is × 10; every step to the left is ÷ 10. For scale, ${R.ref.name} is ${R.ref.say}: between ${P10(rl)} and ${P10(rl + 1)} ${u}.`);
        if(S.set.est) add("est", "Estimate first", `Where does ${o.name} go? Drag it onto the line (or point and talk about it), then press Show me.`);
        add("drop", "Here it is", `${cap(o.name)} is ${o.say}. That is ${NUM(R.x)} ${u}: ${L === 0 ? "in the same step as 1 " + u : stepsW(L) + (L < 0 ? " to the left of 1 " : " to the right of 1 ") + u}.`,
          { btn:S.set.est ? "Show me" : null, w:[`<span class="wt">${o.lab}</span>≈ ${NUM(R.x)}${UN(u)}`] });
        if(R.pre && R.pre.e !== 0){
          const vp = pow10(R.x, -R.pre.e);
          add("pre", "A prefix", `${cap(R.pre.name)} (${R.pre.p}) means ${R.pre.w}: 1 ${R.pre.p}${u} = ${P10(R.pre.e)} ${u}. So ${o.name} is about ${NUM(vp)} ${R.pre.p}${u} (${unitName(R.pre.p, m)}).`,
            { w:[`= ${NUM(vp)}${UN(R.pre.p + u)}`, { note:`1 ${R.pre.p}${u} = ${P10(R.pre.e)} ${u}` }] });
        }
        const noPre = !R.pre ? (m === "time" ? " Long times are said in minutes, hours and years, not with prefixes." : " No everyday prefix is this big or small: scientific notation does the job.") : "";
        add("sci", "Scientific notation", `${sciD(R.x)} ${u}. The ${frontS(R.x)} says how far along; the ${P10(L)} says which step.${noPre}`, { w:[`= ${sciD(R.x)}${UN(u)}`] });
      } else if(q.kind === "compare"){
        const A = R.A, B = R.B, k = R.k, fq = roundSig(R.fq.x, 2);
        add("line", "The size line", `Every step to the right is × 10. Two things to place: ${A.name} and ${B.name}.`);
        if(S.set.est) add("est", "Estimate first", `How many times ${ADJ[m]} is ${A.name}? Think about how many steps apart they will be.`);
        add("drop", "Here they are", `${cap(A.name)}: ${A.say}. ${cap(B.name)}: ${B.say}.`,
          { btn:S.set.est ? "Show me" : null, w:[`<span class="wt">${A.lab}</span>≈ ${sciD(R.xa)}${UN(u)}`, `<span class="wt">${B.lab}</span>≈ ${sciD(R.xb)}${UN(u)}`] });
        add("steps", "Count the steps", k === 0 ? `Both are in the same step, ${P10(lead(R.xa))}, so the powers make no difference here.` :
          `From ${P10(lead(R.xb))} to ${P10(lead(R.xa))} is ${stepsW(k)}: × ${P10(k)}. Dividing powers of ten: subtract the indices.`,
          { w:[`${sciD(R.xa)} ÷ ${sciD(R.xb)}`, `= (${frontS(R.xa)} ÷ ${frontS(R.xb)}) × ${P10(k)}`] });
        add("front", "The front numbers", `Then the front numbers: ${frontS(R.xa)} ÷ ${frontS(R.xb)} ${R.fq.exact ? "=" : "≈"} ${decStr(fq)}. On the line that is ${frontNum(R.xa) >= frontNum(R.xb) ? "a little further along" : "a little less than a whole step"}.`,
          { w:[`${R.fq.exact ? "=" : "≈"} ${decStr(fq)} × ${P10(k)}`] });
        const r = R.r2, rs = Math.abs(lead(r)) <= 6 ? NUM(r) : sciD(r);
        add("ans", "How many times?", `${cap(A.name)} is about ${rs} times ${ADJ[m]} than ${B.name}.`, { w:[`≈ ${rs}`] });
      } else {
        const fu = q.from + u, tu = q.to + u, k = R.k, ef = PRE[q.from].e, et = PRE[q.to].e;
        add("line", "Prefixes on the size line", `1 ${fu} is at ${P10(ef)} ${u} and 1 ${tu} is at ${P10(et)} ${u}. ${cap(PRE[q.from].name || "the " + MEAS[m].unit)} ${q.from ? "means " + PRE[q.from].w : "is the unit itself"}.`);
        add("steps", "Count the steps", k > 0 ? `From ${fu} down to ${tu} is ${stepsW(k)}. A smaller unit fits in more times, so the number gets bigger: × ${P10(k)}.` :
          `From ${fu} up to ${tu} is ${stepsW(-k)}. A bigger unit fits in fewer times, so the number gets smaller: × ${P10(k)} (÷ ${P10(-k, "")}).`,
          { w:[`${NUM(q.v)}${UN(fu)}`, `= ${NUM(q.v)} × ${P10(k)}${UN(tu)}`] });
        add("ans", "The same amount", `${NUM(q.v)} ${fu} = ${NUM(R.res)} ${tu}. The length on the line didn't move: only the unit we count in changed.`.replace("length", MEAS[m].what),
          { w:[`= ${NUM(R.res)}${UN(tu)}`].concat(Math.abs(lead(R.res)) >= 4 ? [`= ${sciD(R.res)}${UN(tu)}`] : []) });
      }
    } else if(q.tab === 2){
      const k = q.kind, x = R.x, f = frontS(x), p = lead(x);
      if(k === "big" || k === "small" || k === "prefix"){
        const y = k === "prefix" ? q.v : x, n = lead(y), u = k === "prefix" ? MEAS[q.m].u : "";
        if(k === "prefix"){
          const P = PRE[q.p];
          add("pre", "The prefix", `${cap(P.name)} (${P.p}) means ${P.w}: 1 ${P.p}${u} = ${P10(P.e)} ${u}. So ${NUM(q.v)} ${P.p}${u} = ${NUM(q.v)} × ${P10(P.e)} ${u}.`,
            { w:[`${NUM(q.v)}${UN(P.p + u)}`, `= ${NUM(q.v)} × ${P10(P.e)}${UN(u)}`] });
        }
        add("place", "Place value", `Each digit sits in its place, and the point sits just after the ones. ${k === "prefix" ? "Now write " + NUM(y) + " in scientific notation." : ""}`,
          k === "prefix" ? {} : { w:[NUM(y)] });
        if(n !== 0){
          add("target", "One digit before the point", `Scientific notation has one digit that isn't 0 in front of the point: a number from 1 up to (not including) 10. So the ${y.d[0]} has to land in the ones place.`);
          add("hop", "The digits travel", n > 0 ? `Each place to the right is ÷ 10. The ${y.d[0]} travels ${word(n)} place${n === 1 ? "" : "s"}: ÷ ${P10(n, "")}. The point stays where it is.` :
            `Each place to the left is × 10. The ${y.d[0]} travels ${word(-n)} place${n === -1 ? "" : "s"}: × ${P10(-n, "")}. The point stays where it is.`, { live:true, dur:Math.min(5200, 700 + 520 * Math.abs(n)) });
          add("keep", "Keep it true", n > 0 ? `We divided by ${P10(n, "")}, so multiply by ${P10(n)} to keep it true: ${NUM(y)} = ${SCI(frontS(y), n)}.` :
            `We multiplied by ${P10(-n, "")}, so divide by it: ÷ ${P10(-n, "")} is × ${P10(n)} (a negative index). ${NUM(y)} = ${SCI(frontS(y), n)}.`,
            { w:[`= ${SCI(frontS(y), n)}${k === "prefix" ? " × " + P10(PRE[q.p].e, "") + UN(u) : ""}`] });
        } else add("target", "Already from 1 to 10", `${NUM(y)} already has one digit in front of the point, so it is ${SCI(frontS(y), 0)}: ${P10(0, "")} = 1.`, { w:[`= ${SCI(frontS(y), 0)}${k === "prefix" ? " × " + P10(PRE[q.p].e, "") + UN(u) : ""}`] });
        if(k === "prefix"){
          add("join", "Add the indices", `${P10(n, "")} × ${P10(PRE[q.p].e, "")} = ${P10(p, "")}: multiplying powers of ten adds the indices. So ${NUM(q.v)} ${q.p}${u} = ${SCI(f, p)} ${u}.`,
            { w:[`= ${SCI(f, p)}${UN(u)}`] });
        }
        if(S.set.mis){
          const zeros = n > 0 ? (decStr(y, false).replace(/\..*$/, "").match(/0*$/) || [""])[0].length : 0;
          if(n > 0 && zeros !== n) add("mis", "The tempting mistake", `Counting the zeros gives ${word(zeros)}, but ${SCI(frontS(y), zeros, { mono:true })} = ${NUM(pow10(mkD(1, y.d, 1 - y.d.length), zeros))}. Count the places the digits travel, not the zeros.`, { mis:true });
          if(n < 0) add("mis", "The tempting mistake", `${SCI(frontS(y), -n, { mono:true })} = ${NUM(pow10(mkD(1, y.d, 1 - y.d.length), -n))}: a big number. A number between 0 and 1 has a negative power.`, { mis:true });
        }
        if(S.set.line) add("line", "On the size line", `${SCI(f, p)}${u ? " " + u : ""}: the power, ${P10(p)}, is the step on the size line; the ${f} says how far along to the next step.`);
      } else {
        /* back to a decimal (or a calculator display first) */
        if(k === "calc") add("read", "Reading the display", `The calculator writes ${CALC(calcStr(x))}: the E stands for "× 10 to the power". So it means ${SCI(f, p)}.`, { w:[`${CALC(calcStr(x))}`, `= ${SCI(f, p)}`] });
        add("place", "Place value", `${SCI(f, p)}: start with ${NUM(mkD(1, x.d, 1 - x.d.length))}, the digits in their places and the point just after the ones.`, k === "calc" ? {} : { w:[SCI(f, p)] });
        if(p !== 0){
          add("hop", "The digits travel", p > 0 ? `× ${P10(p)} is × 10, ${word(p)} time${p === 1 ? "" : "s"}: the digits travel ${word(p)} place${p === 1 ? "" : "s"} to the left. The point stays where it is.` :
            `× ${P10(p)} is ÷ 10, ${word(-p)} time${p === -1 ? "" : "s"}: the digits travel ${word(-p)} place${p === -1 ? "" : "s"} to the right. The point stays where it is.`, { live:true, dur:Math.min(5200, 700 + 520 * Math.abs(p)) });
          add("zeros", "Zeros hold the places", p > 0 ? `Zeros fill the empty places between the last digit and the point.` : `Zeros fill the empty places between the point and the first digit, and one goes in front of the point.`,
            { w:[`= ${NUM(x)}`] });
        } else add("zeros", "Times 1", `${P10(0, "")} = 1, so nothing travels: it is ${NUM(x)}.`, { w:[`= ${NUM(x)}`] });
        if(S.set.mis && p !== 0) add("mis", "The tempting mistake", `Travelling the wrong way gives ${NUM(pow10(mkD(1, x.d, 1 - x.d.length), -p))}. ${p > 0 ? "A positive power makes it bigger" : "A negative power makes it smaller"}: check against the size line.`, { mis:true });
        if(S.set.line) add("line", "On the size line", `${SCI(f, p)} sits between ${P10(p)} and ${P10(p + 1)} on the size line, ${f} of the way along in the step's own scale.`);
      }
    } else if(q.tab === 3){
      const dec = q.show.some(s => s === "dec"), u = q.m ? MEAS[q.m].u : "";
      if(dec) add("conv", "All in scientific notation", `Write the decimals in scientific notation first, so every number has a power to compare.`,
        { w:q.xs.map((x, i) => q.show[i] === "dec" ? `${NUM(x)} = ${sciD(x)}` : null).filter(Boolean) });
      const pw = R.pw.slice().sort((a, b) => a - b), shared = pw.some((p, i) => i && p === pw[i - 1]);
      add("power", "Powers first", `The power says which step on the size line, so it decides first: the bigger the power, the bigger the number.${pw[0] < 0 ? ` With negative powers, ${P10(-2)} is bigger than ${P10(-5)}: −2 is to the right of −5.` : ""}`);
      if(shared) add("front", "Same power? The front numbers", `Where two numbers share a power, the front number decides.`);
      if(S.set.mis && pw[0] < 0){
        const big = R.ord[R.ord.length - 1], small = R.ord[0];
        add("mis", "The tempting mistake", `It is tempting to think ${sciD(q.xs[small])} is the biggest because ${Math.abs(R.pw[small])} is the biggest number in the power. But ${P10(R.pw[small], "")} is ${stepsW(R.pw[big] - R.pw[small])} to the left of ${P10(R.pw[big], "")}.`, { mis:true });
      }
      if(S.set.line) add("line", "On the size line", `Each number at its place on the size line. The order along the line is the order of the numbers.`);
      add("ans", "The order", `Smallest to largest: ${R.ord.map(i => sciD(q.xs[i])).join(" &lt; ")}.`, { w:R.ord.map((i, r) => (r ? `<span class="op" style="margin-left:0">&lt;</span> ` : `<span class="wt">smallest</span>`) + sciD(q.xs[i]) + (u ? UN(u) : "")) });
    } else {
      const op = q.op, fa = frontS(q.a), fb = frontS(q.b), c = q.ctx != null ? CALC4[q.ctx] : null, u = c ? c.u : "";
      const f1 = decStr(R.fa, false), f2 = decStr(R.fb, false);
      if(q.est){
        const e = R.est;
        add("est", "Estimate first", `Round each front number to 1 significant figure: ${f1} ≈ ${decStr(R.ea)} and ${f2} ≈ ${decStr(R.eb)}. About ${decStr(R.ea)} ${op} ${decStr(R.eb)} ≈ ${decStr(R.efr)}, so about ${sciD(roundSig(e, 2))}${u ? " " + u : ""}.`,
          { w:[`<span class="wt">estimate</span>≈ (${decStr(R.ea)} ${op} ${decStr(R.eb)}) × ${P10(R.pr)}`, `≈ ${sciD(roundSig(e, 2))}`] });
      }
      add("group", "Group them", op === "×" ? `Multiplying can be done in any order: the front numbers together, the powers of ten together.` : `Dividing works the same way: front number by front number, power by power.`,
        { w:[`(${SCI(fa, R.pa)}) ${op} (${SCI(fb, R.pb)})`, `= (${f1} ${op} ${f2}) × (${P10(R.pa)} ${op} ${P10(R.pb)})`] });
      add("start", "Start on the line", `The marker starts at ${SCI(fa, R.pa)}: in the step after ${P10(R.pa)}.`);
      const pb = R.pb, signed = pb < 0 ? `(${neg(pb)})` : String(pb);
      add("powers", "The powers: steps", op === "×" ? `× ${P10(pb)} is ${stepsW(pb)} to the ${pb >= 0 ? "right" : "left"}. ${P10(R.pa, "")} × ${P10(pb, "")} = ${P10(R.pr)}: add the indices, ${neg(R.pa)} + ${signed} = ${neg(R.pr)}.` :
        `÷ ${P10(pb)} is ${stepsW(pb)} to the ${pb >= 0 ? "left" : "right"}. ${P10(R.pa, "")} ÷ ${P10(pb, "")} = ${P10(R.pr)}: subtract the indices, ${neg(R.pa)} − ${signed} = ${neg(R.pr)}.`,
        { live:true, dur:Math.min(4800, 900 + 420 * Math.abs(pb)), w:[`${P10(R.pa, "")} ${op} ${P10(pb, "")} = ${P10(R.pr)}`] });
      const fr = R.exact ? decStr(R.fr, false) : decStr(roundSig(R.fr, 4), false);
      add("front", "The front numbers", `${op} ${f2} slides the marker ${op === "×" ? "along" : "back"}, less than one step: ${f1} ${op} ${f2} ${R.exact ? "=" : "≈"} ${fr}.`,
        { live:true, dur:1500, w:[`${f1} ${op} ${f2} ${R.exact ? "=" : "≈"} ${fr}`, `${R.tidy ? "" : "= "}${R.tidy ? `${fr} × ${P10(R.pr)}` : SCI(R.exact ? frontS(R.raw) : frontS(roundSig(R.raw, 4)), lead(R.raw))}`] });
      if(R.tidy){
        const up = lead(R.fr) > 0;
        add("tidy", "Tidy it up", up ? `${fr} is 10 or more: the marker went past the next step, ${P10(R.pr + 1)}. So ${fr} × ${P10(R.pr, "")} = ${SCI(frontS(R.exact ? R.raw : roundSig(R.raw, 4)), lead(R.raw))}.` :
          `${fr} is less than 1: the marker slid back past ${P10(R.pr)}. So ${fr} × ${P10(R.pr, "")} = ${SCI(frontS(R.exact ? R.raw : roundSig(R.raw, 4)), lead(R.raw))}.`,
          { w:[`= ${SCI(frontS(R.exact ? R.raw : roundSig(R.raw, 4)), lead(R.raw))}`] });
      }
      if(S.set.mis && op === "×" && R.pa * pb !== R.pr) add("mis", "The tempting mistake", `${P10(R.pa, "")} × ${P10(pb, "")} is not ${P10(R.pa * pb, "")}: each power is a number of steps, and steps add.`, { mis:true });
      if(S.set.calc || q.est) add("calc", q.est ? "The calculator" : "Two ways, one answer", `${q.est ? "The calculator gives the exact value" : "The calculator agrees"}: ${CALC(calcStr(R.res))}, which means ${sciD(roundSig(R.res, 10))}.${q.est ? ` Close to the estimate, ${sciD(roundSig(R.est, 2))}.` : ""}`,
        { w:[`${CALC(calcStr(R.res))}`] });
      const ans = R.ans, sig = R.sig, sayA = Math.abs(lead(ans)) <= 4 ? " = " + NUM(ans) : "";
      add("ans", "The answer", c ? `${sciD(ans)}${sayA} ${c.say}${sig ? " (to 3 significant figures)" : ""}.` : `${sciD(ans)}${sig ? " (to 3 significant figures)" : ""}${sayA}.`,
        { w:[`${sig ? "≈" : "="} ${sciD(ans)}${UN(u)}${sayA}`] });
    }
    ST = st; IDX = {}; ST.forEach((s, i) => { IDX[s.id] = i; });
    WL = [];
    ST.forEach((s, i) => s.w.forEach(h => WL.push(typeof h === "string" ? { h, s:i } : { h:h.note, s:i, cls:"noteL" })));
  }

  /* ---------------- the question card ---------------- */
  const ICO = {
    1:`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M2 15h20M4 12v6M9 12v6M14 12v6M19 12v6"/><circle cx="7" cy="7" r="1.6" fill="currentColor"/><circle cx="17" cy="6" r="3.2"/></svg>`,
    2:`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><rect x="2.5" y="7" width="19" height="10" rx="2"/><path d="M8.8 7v10M15.2 7v10"/><circle cx="12" cy="19.6" r="1.3" fill="currentColor"/></svg>`,
    3:`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M3 19h18"/><path d="M6 16v-3M11 16v-6M16 16v-9"/><path d="M19 6l2 2-2 2"/></svg>`,
    4:`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M2 16h20M5 13v6M12 13v6M19 13v6"/><path d="M5 10c2-4 5-4 7 0M12 10c2-4 5-4 7 0"/></svg>`
  };
  const SHORT = { place:"Where does it go?", compare:"How many times?", prefix:"Prefixes", big:"Big numbers", small:"Small numbers", back:"Back to a decimal",
    calc:"Calculator", mixed:"Decimals too", ctx:"Real measurements", mul:"Multiply", div:"Divide", tidy:"Tidy up", neg:"Negative powers", est:"Estimate" };
  function cardParts(){
    const q = S.q, R = S.R, k = q.kind;
    if(q.tab === 1){
      const u = MEAS[q.m].u;
      if(k === "place") return { t:"Where does it go on the size line?", s:"Estimate first, then find it", slot:R.o.ask, word:true, note:"Every step on the size line is ten times the one before." };
      if(k === "compare") return { t:"How many times?", s:"Count the steps on the size line", slot:`How many times ${ADJ[q.m]} is ${R.A.name} than ${R.B.name}?`, word:true, note:"Every step on the size line is × 10." };
      return { t:"Change the prefix", s:"Steps on the size line", slot:`${NUM(q.v)} <span class="un" style="font-size:.6em">${q.from}${u}</span> = ? <span class="un" style="font-size:.6em">${q.to}${u}</span>`, note:`Write ${NUM(q.v)} ${unitName(q.from, q.m)} in ${unitName(q.to, q.m)}.` };
    }
    if(q.tab === 2){
      if(k === "big" || k === "small") return { t:"Write it in scientific notation", s:"The digits travel; the point stays", slot:NUM(q.x), note:"A number from 1 up to 10, times a power of ten." };
      if(k === "back") return { t:"Write it as a decimal", s:"The digits travel; the point stays", slot:SCI(frontS(q.x), lead(q.x)), note:"The power says how many places, and which way." };
      if(k === "calc") return { t:"A calculator shows this", s:"Read it, then write it", slot:CALC(calcStr(q.x)), note:"Write it in scientific notation, then as a decimal." };
      const u = MEAS[q.m].u, unit = MEAS[q.m].unit + "s";
      return { t:`Write it in ${unit}, in scientific notation`, s:"A prefix is a power of ten", slot:`${NUM(q.v)} ${q.p}${u}`, note:`${cap(PRE[q.p].name)} (${q.p}) means ${PRE[q.p].w}.` };
    }
    if(q.tab === 3){
      const u = q.m ? MEAS[q.m].u : "";
      return { t:"Put them in order, smallest first", s:q.kind === "ctx" ? "Real measurements, in " + MEAS[q.m].unit + "s" : "Power first, then the front number",
        slot:q.xs.map((x, i) => `<span class="chip">${q.show[i] === "dec" ? NUM(x) : sciD(x)}${u ? " " + UN(u) : ""}</span>`).join(""), many:true,
        note:q.kind === "ctx" ? q.ids.map(id => objOf(q.m, id).lab).join(", ") : "Which is smallest? Which is largest?" };
    }
    const c = q.ctx != null ? CALC4[q.ctx] : null;
    const ex = `(${sciD(q.a)}) ${q.op} (${sciD(q.b)})`;
    if(c) return { t:"Work it out", s:q.est ? "Estimate first, then the calculator" : "On the size line, then the calculator", slot:c.t, word:true, note:ex };
    return { t:q.est ? "Estimate, then work it out" : "Work it out", s:q.est ? "Estimate first, then the calculator" : "Steps on the size line add up", slot:ex, note:q.est ? "Give the answer to 3 significant figures." : "Give the answer in scientific notation." };
  }

  /* =====================================================================
     THE BOARD
     Every frame is a list of keyed sprites. A step's picture is sceneAt(step, progress); between
     steps, sprites with the same key glide, new ones fade in, old ones fade out, so Back plays
     every move in reverse. Positions on the size line are in powers of ten (ex), and the
     camera (L to R) is a sprite too, so the line zooms and pans smoothly.
     ===================================================================== */
  const G = { W:800, H:500, u:16 };
  const COL = { pw:"#1d4ed8", fr:"#c2410c", ans:"#15803d", ink:"#0f172a", muted:"#64748b", soft:"#94a3b8", line:"#334155", obj:"#0f766e", est:"#db2777",
    to:"#7c3aed", faint:"#cbd5e1", band:"#eff6ff" };
  function layoutBoard(){
    const w = $("boardWrap"), W = Math.max(320, w.clientWidth), H = Math.max(240, w.clientHeight);
    const fz = { s:1, m:1.12, l:1.26 }[$("app").dataset.fsz || "s"] || 1;
    G.W = W; G.H = H; G.u = clamp(Math.min(W / 46, H / 21), 11, 30) * fz;
    G.x0 = Math.max(26, W * .045); G.w = W - 2 * G.x0;
    $("board").setAttribute("viewBox", `0 0 ${W} ${H}`);
  }
  const xOfE = (ex, cam) => G.x0 + (ex - cam.L) / (cam.R - cam.L) * G.w;
  const eOfX = (x, cam) => cam.L + (x - G.x0) / G.w * (cam.R - cam.L);

  /* ---------------- maths in SVG: ^{…} for an index, [f]…[/] front number, [p]…[/] power, [g]…[/] green, [m]…[/] muted ---------------- */
  const esc = s => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  const CC = { f:COL.fr, p:COL.pw, g:COL.ans, m:COL.muted, e:COL.est, t:COL.to, k:COL.ink };
  function tsp(src){
    let out = "", i = 0, col = null, up = false;
    const emit = (txt, sup) => {
      if(!txt) return;
      let a = col ? ` fill="${CC[col]}"` : "";
      if(sup){ out += `<tspan dy="-.48em" font-size=".66em"${a}>${esc(txt)}</tspan>`; up = true; }
      else { out += `<tspan${up ? ` dy=".317em"` : ""}${a}>${esc(txt)}</tspan>`; up = false; }
    };
    let buf = "";
    while(i < src.length){
      const c = src[i];
      if(c === "^" && src[i + 1] === "{"){ emit(buf, false); buf = ""; const j = src.indexOf("}", i); emit(src.slice(i + 2, j), true); i = j + 1; continue; }
      if(c === "[" && /^\[[fpgmetk]\]/.test(src.slice(i, i + 3))){ emit(buf, false); buf = ""; col = src[i + 1]; i += 3; continue; }
      if(c === "[" && src.slice(i, i + 3) === "[/]"){ emit(buf, false); buf = ""; col = null; i += 3; continue; }
      buf += c; i++;
    }
    emit(buf, false);
    if(up) out += `<tspan dy=".317em"></tspan>`;
    return out;
  }
  const visLen = s => s.replace(/\^\{([^}]*)\}/g, (m, a) => "x".repeat(Math.ceil(a.length * .66))).replace(/\[[fpgmetk/]\]/g, "").length;
  const pS = p => String(p).replace("-", MINUS);
  const sciT = (x, plain) => plain ? `${frontS(x)} × 10^{${pS(lead(x))}}` : `[f]${frontS(x)}[/] × [p]10^{${pS(lead(x))}}[/]`;
  const sciFP = (f, p, plain) => plain ? `${f} × 10^{${pS(p)}}` : `[f]${f}[/] × [p]10^{${pS(p)}}[/]`;
  const p10T = (p, c) => c === false ? `10^{${pS(p)}}` : `[p]10^{${pS(p)}}[/]`;

  /* ---------------- icons (24 × 24, drawn for this tool) ---------------- */
  const IC = {
    atom:'<circle cx="12" cy="12" r="2.2" fill="currentColor"/><ellipse cx="12" cy="12" rx="9.5" ry="3.8"/><ellipse cx="12" cy="12" rx="9.5" ry="3.8" transform="rotate(60 12 12)"/><ellipse cx="12" cy="12" rx="9.5" ry="3.8" transform="rotate(-60 12 12)"/>',
    dna:'<path d="M7 2c0 6 10 8 10 14s-10 4-10 6M17 2c0 6-10 8-10 14s10 4 10 6"/><path d="M8.5 6h7M9 11h6M8.5 17h7"/>',
    virus:'<circle cx="12" cy="12" r="5.5"/><path d="M12 6.5V2.5M12 17.5v4M6.5 12h-4M17.5 12h4M8.1 8.1 5.3 5.3M15.9 15.9l2.8 2.8M15.9 8.1l2.8-2.8M8.1 15.9l-2.8 2.8"/><circle cx="12" cy="2.5" r="1" fill="currentColor"/><circle cx="12" cy="21.5" r="1" fill="currentColor"/><circle cx="2.5" cy="12" r="1" fill="currentColor"/><circle cx="21.5" cy="12" r="1" fill="currentColor"/>',
    rod:'<rect x="3" y="8" width="18" height="8" rx="4"/><path d="M21 12c1.5 0 2-1.5 2.5-3"/>',
    cell:'<ellipse cx="12" cy="12" rx="10" ry="7"/><ellipse cx="12" cy="12" rx="4.5" ry="2.6"/>',
    hair:'<path d="M2 18c5-1 7-12 12-12s5 6 8 5"/>',
    ant:'<circle cx="6" cy="13" r="2.4"/><circle cx="12" cy="13" r="2"/><ellipse cx="18.5" cy="13" rx="3.4" ry="2.6"/><path d="M10 15l-2 4M12 15v4M14 15l2 4M10 11 8 7M12 11V7M14 11l2-4M4.5 11 3 7M4 11.6 1.5 9"/>',
    coin:'<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="6.5"/>',
    person:'<circle cx="12" cy="4.5" r="2.5"/><path d="M12 7.5v8M12 15.5l-3.5 6.5M12 15.5l3.5 6.5M6.5 10.5h11"/>',
    arch:'<path d="M2 19h20M3 19c2-9 16-9 18 0"/><path d="M6 19v-4M9 19v-6M12 19v-6.6M15 19v-6M18 19v-4"/><path d="M2 21h20" stroke-width="1.4"/>',
    mound:'<path d="M1 19h22M3 19c1-5 3-7 9-7s8 2 9 7"/>',
    peak:'<path d="M1 20h22L15 6l-3.5 5L9 8z"/><path d="M13.3 8.6 15 6l1.5 2.4"/>',
    pin:'<path d="M12 22s7-7.5 7-12.5a7 7 0 1 0-14 0C5 14.5 12 22 12 22z"/><circle cx="12" cy="9.5" r="2.5"/>',
    planet:'<circle cx="12" cy="12" r="9"/><path d="M5 8c3 1 4 4 7 3s3-4 6-3M4 15c3-1 5 2 8 1s4-3 7-1"/>',
    moon:'<path d="M15 3a9 9 0 1 0 6 15A8 8 0 0 1 15 3z"/>',
    sun:'<circle cx="12" cy="12" r="4.5"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M4.9 4.9 7 7M17 17l2.1 2.1M4.9 19.1 7 17M17 7l2.1-2.1"/>',
    ring:'<circle cx="12" cy="12" r="5"/><ellipse cx="12" cy="12" rx="10.5" ry="3.2" transform="rotate(-18 12 12)"/>',
    grain:'<ellipse cx="12" cy="12" rx="4" ry="8.5" transform="rotate(35 12 12)"/>',
    apple:'<path d="M12 7c-2-1.5-7-1.5-7 5s4 9 7 8c3 1 7-2 7-8s-5-6.5-7-5z"/><path d="M12 7c0-2 1-4 3-4"/>',
    car:'<path d="M2 16v-3l3-5h10l4 5h3v3z"/><circle cx="7" cy="17" r="2.2"/><circle cx="17" cy="17" r="2.2"/>',
    weight:'<path d="M5 21h14l-2-12H7z"/><circle cx="12" cy="6" r="2.6"/>',
    chip:'<rect x="6" y="6" width="12" height="12" rx="1.5"/><path d="M9 2v4M12 2v4M15 2v4M9 18v4M12 18v4M15 18v4M2 9h4M2 12h4M2 15h4M18 9h4M18 12h4M18 15h4"/>',
    bolt:'<path d="M13 2 4 14h7l-1 8 9-12h-7z"/>',
    eye:'<path d="M2 12s3.5-6 10-6 10 6 10 6-3.5 6-10 6S2 12 2 12z"/><circle cx="12" cy="12" r="2.8"/>',
    heart:'<path d="M12 20s-8-5-8-11a4.5 4.5 0 0 1 8-2.5A4.5 4.5 0 0 1 20 9c0 6-8 11-8 11z"/>',
    clock:'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3.5 2"/>',
    cal:'<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/>',
    star:'<path d="M12 3l2.6 5.6 6.1.7-4.5 4.2 1.2 6L12 16.6 6.6 19.5l1.2-6L3.3 9.3l6.1-.7z"/>'
  };

  /* ---------------- sprites ---------------- */
  const NUMK = ["x", "y", "x1", "y1", "x2", "y2", "ex", "ex1", "ex2", "w", "h", "r", "o", "fs", "sw", "s", "lv", "lift", "L", "R", "pc", "gy", "hi"];
  function blend(A, B, e, live){
    const out = [], mapA = new Map(), mapB = new Map();
    A.forEach(s => mapA.set(s.k, s)); B.forEach(s => mapB.set(s.k, s));
    const fin = seg(e, .38, 1), fout = 1 - seg(e, 0, .45);
    A.forEach(a => { if(!mapB.has(a.k)) out.push(Object.assign({}, a, { o:(a.o == null ? 1 : a.o) * fout })); });
    B.forEach(b => {
      const a = mapA.get(b.k);
      if(!a){ out.push(Object.assign({}, b, { o:(b.o == null ? 1 : b.o) * fin })); return; }
      if(live && b.t !== "cam"){ out.push(b); return; }
      const m = Object.assign({}, b);
      NUMK.forEach(p => { if(typeof a[p] === "number" && typeof b[p] === "number") m[p] = lerp(a[p], b[p], e); });
      if(a.o == null && typeof b.o === "number") m.o = lerp(1, b.o, e);
      if(typeof a.o === "number" && b.o == null) m.o = lerp(a.o, 1, e);
      if(a.h !== b.h && typeof b.h === "string"){ m.h2 = a.h; m.mix = e; }   /* text that changes: cross-fade */
      out.push(m);
    });
    return out;
  }
  const atS = (k, id) => IDX[id] != null && k >= IDX[id];
  function sceneAt(k, pr){
    const q = S.q;
    if(!q) return [];
    const out = q.tab === 1 ? scene1(k, pr) : q.tab === 2 ? scene2(k, pr) : q.tab === 3 ? scene3(k, pr) : scene4(k, pr);
    return out;
  }
  function frame(){
    const k = S.step, cur = ST[k] || {};
    const B = sceneAt(k, cur.live ? S.pr : 1);
    if(k === 0 || S.pr >= 1) return B;
    return blend(sceneAt(k - 1, 1), B, ease(S.pr), !!cur.live);
  }

  /* ---------------- drawing ---------------- */
  function renderSprite(s, cam){
    const o = s.o == null ? 1 : s.o;
    if(o <= .003) return "";
    const X = v => v == null ? 0 : v;
    let xx = s.ex != null ? xOfE(s.ex, cam) : X(s.x);
    switch(s.t){
      case "ln": {
        const x1 = s.ex1 != null ? xOfE(s.ex1, cam) : s.x1, x2 = s.ex2 != null ? xOfE(s.ex2, cam) : s.x2;
        return `<line x1="${x1.toFixed(1)}" y1="${s.y1.toFixed(1)}" x2="${x2.toFixed(1)}" y2="${s.y2.toFixed(1)}" stroke="${s.c || COL.line}" stroke-width="${(s.sw || 2).toFixed(2)}" stroke-linecap="round"${s.dash ? ` stroke-dasharray="${s.dash}"` : ""} opacity="${o.toFixed(3)}"/>`;
      }
      case "rc": {
        const x1 = s.ex1 != null ? xOfE(s.ex1, cam) : s.x, x2 = s.ex2 != null ? xOfE(s.ex2, cam) : s.x + s.w;
        return `<rect x="${Math.min(x1, x2).toFixed(1)}" y="${s.y.toFixed(1)}" width="${Math.abs(x2 - x1).toFixed(1)}" height="${s.h.toFixed(1)}" rx="${s.r || 0}" fill="${s.c || "none"}"${s.sc ? ` stroke="${s.sc}" stroke-width="${s.sw || 1.5}"` : ""}${s.dash ? ` stroke-dasharray="${s.dash}"` : ""} opacity="${o.toFixed(3)}"/>`;
      }
      case "ci": return `<circle cx="${xx.toFixed(1)}" cy="${s.y.toFixed(1)}" r="${s.r.toFixed(1)}" fill="${s.c || "none"}"${s.sc ? ` stroke="${s.sc}" stroke-width="${s.sw || 2}"` : ""} opacity="${o.toFixed(3)}"/>`;
      case "tx": {
        const a = s.a || "middle", fs = s.fs || G.u, cls = s.cls || "mt";
        if(s.ex != null && a === "middle"){ const hw = visLen(s.h) * fs * (cls === "ui" ? .3 : .27); xx = clamp(xx, hw + 4, G.W - hw - 4); }
        const one = (h, op) => `<text x="${xx.toFixed(1)}" y="${s.y.toFixed(1)}" font-size="${fs.toFixed(1)}" text-anchor="${a}" class="${cls}" fill="${s.c || COL.ink}"${s.wt ? ` font-weight="${s.wt}"` : ""} opacity="${op.toFixed(3)}"${s.drag ? ` data-drag="${s.drag}"` : ""}>${tsp(h)}</text>`;
        if(s.h2 != null && s.mix != null && s.mix < 1) return one(s.h2, o * (1 - seg(s.mix, 0, .5))) + one(s.h, o * seg(s.mix, .5, 1));
        return one(s.h, o);
      }
      case "ic": {
        const sz = s.s || G.u * 2;
        return `<g transform="translate(${(xx - sz / 2).toFixed(1)},${(s.y - sz / 2).toFixed(1)}) scale(${(sz / 24).toFixed(4)})" fill="none" stroke="${s.c || COL.obj}" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" color="${s.c || COL.obj}" opacity="${o.toFixed(3)}">${IC[s.ico] || IC.star}</g>`;
      }
      case "pin": return drawPin(s, cam, o);
      case "ar": return drawArc(s, cam, o);
      case "sl": return drawLine(s, cam, o);
      case "tape": return drawTape(s, o);
      case "calc": {
        const fs = s.fs || G.u * 1.3, w = (visLen(s.h) * .62 + 1.6) * fs, h = fs * 1.9;
        return `<g opacity="${o.toFixed(3)}"><rect x="${(xx - w / 2).toFixed(1)}" y="${(s.y - h / 2).toFixed(1)}" width="${w.toFixed(1)}" height="${h.toFixed(1)}" rx="${(fs * .3).toFixed(1)}" fill="#1e293b"/>` +
          `<rect x="${(xx - w / 2 + fs * .25).toFixed(1)}" y="${(s.y - h / 2 + fs * .25).toFixed(1)}" width="${(w - fs * .5).toFixed(1)}" height="${(h - fs * .5).toFixed(1)}" rx="${(fs * .18).toFixed(1)}" fill="#cbd5c0"/>` +
          `<text x="${(xx + w / 2 - fs * .55).toFixed(1)}" y="${(s.y + fs * .36).toFixed(1)}" font-size="${fs.toFixed(1)}" text-anchor="end" font-family="ui-monospace,SFMono-Regular,Menlo,Consolas,monospace" font-weight="700" fill="#0f172a">${esc(s.h)}</text></g>`;
      }
      case "chip": {
        const fs = s.fs || G.u * 1.1, w = (visLen(s.h) * .56 + 1.3) * fs, h = fs * 1.75, x = xx, y = s.y;
        return `<g opacity="${o.toFixed(3)}"><rect x="${(x - w / 2).toFixed(1)}" y="${(y - h / 2).toFixed(1)}" width="${w.toFixed(1)}" height="${h.toFixed(1)}" rx="${(fs * .35).toFixed(1)}" fill="${s.bg || "#fff"}" stroke="${s.c || COL.faint}" stroke-width="${s.sw || 1.6}"/>` +
          `<text x="${x.toFixed(1)}" y="${(y + fs * .34).toFixed(1)}" font-size="${fs.toFixed(1)}" text-anchor="middle" class="mt" fill="${COL.ink}">${tsp(s.h)}</text></g>`;
      }
    }
    return "";
  }
  /* an object on the size line: a stem, an icon, a name and a value */
  function drawPin(s, cam, o){
    const x = xOfE(s.ex, cam), yl = s.y, u = G.u, lv = s.lv || 1, top = yl - u * (2.2 + 2.6 * lv) - (s.lift || 0);
    const c = s.c || COL.obj, sz = u * 2.1;
    let h = `<g opacity="${o.toFixed(3)}"${s.drag ? ` data-drag="${s.drag}" class="grab"` : ""}>`;
    if(!s.lift || s.lift < u * .5) h += `<line x1="${x.toFixed(1)}" y1="${(top + sz * .55).toFixed(1)}" x2="${x.toFixed(1)}" y2="${(yl - 3).toFixed(1)}" stroke="${c}" stroke-width="1.6" stroke-dasharray="${s.dash || "none"}"/>` +
      `<circle cx="${x.toFixed(1)}" cy="${yl.toFixed(1)}" r="${(u * .32).toFixed(1)}" fill="${c}"/>`;
    if(s.drag) h += `<rect x="${(x - sz * .9).toFixed(1)}" y="${(top - sz * .9).toFixed(1)}" width="${(sz * 1.8).toFixed(1)}" height="${(sz * 1.9).toFixed(1)}" fill="transparent"/>`;
    if(s.ico) h += `<g transform="translate(${(x - sz / 2).toFixed(1)},${(top - sz / 2).toFixed(1)}) scale(${(sz / 24).toFixed(4)})" fill="none" stroke="${c}" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" color="${c}">${IC[s.ico] || IC.star}</g>`;
    const left = x > G.x0 + G.w * .82, right = x < G.x0 + G.w * .18;
    const a = left ? "end" : right ? "start" : "middle", lx = left ? x + sz * .55 : right ? x - sz * .55 : x;
    if(s.lab) h += `<text x="${lx.toFixed(1)}" y="${(top - sz * .72).toFixed(1)}" font-size="${(u * .9).toFixed(1)}" text-anchor="${a}" class="ui" fill="${c}">${esc(s.lab)}</text>`;
    if(s.sub){
      const one = (t, op) => `<text x="${lx.toFixed(1)}" y="${(top - sz * .72 - u * 1.25).toFixed(1)}" font-size="${(u * 1.02).toFixed(1)}" text-anchor="${a}" class="mt" fill="${COL.ink}" opacity="${op.toFixed(3)}">${tsp(t)}</text>`;
      h += s.h2 != null && s.mix != null && s.mix < 1 && s.sub2 !== s.sub ? one(s.sub2 || "", 1 - seg(s.mix, 0, .5)) + one(s.sub, seg(s.mix, .5, 1)) : one(s.sub, 1);
    }
    return h + `</g>`;
  }
  /* a hop along the size line, from ex1 to ex2, with a label over it */
  function drawArc(s, cam, o){
    const x1 = xOfE(s.ex1, cam), x2 = xOfE(s.ex2, cam), y = s.y, dx = x2 - x1, hgt = Math.min(G.u * 2.2, Math.abs(dx) * .45) * (s.down ? -1 : 1);
    const mx = (x1 + x2) / 2, c = s.c || COL.pw;
    let h = `<g opacity="${o.toFixed(3)}"><path d="M${x1.toFixed(1)} ${y.toFixed(1)} Q${mx.toFixed(1)} ${(y - 2 * hgt).toFixed(1)} ${x2.toFixed(1)} ${y.toFixed(1)}" fill="none" stroke="${c}" stroke-width="2" stroke-linecap="round"/>`;
    const ah = Math.min(7, Math.abs(dx) * .25), dir = Math.sign(dx) || 1;
    h += `<path d="M${(x2 - dir * ah).toFixed(1)} ${(y - ah * (s.down ? -1 : 1)).toFixed(1)} L${x2.toFixed(1)} ${y.toFixed(1)} L${(x2 - dir * ah * .2).toFixed(1)} ${(y - ah * 1.2 * (s.down ? -1 : 1)).toFixed(1)}" fill="none" stroke="${c}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>`;
    if(s.lab && Math.abs(dx) > G.u * 1.6) h += `<text x="${mx.toFixed(1)}" y="${(y - hgt - G.u * .35 * (s.down ? -2.6 : 1)).toFixed(1)}" font-size="${(G.u * .78).toFixed(1)}" text-anchor="middle" class="ui" fill="${c}">${esc(s.lab)}</text>`;
    return h + `</g>`;
  }
  const PREUNIT = { len:"m", mass:"g", time:"s" };
  /* the size line itself: one tick per power of ten, the prefixes over theirs */
  function drawLine(s, cam, o){
    const y = s.y, u = G.u, span = cam.R - cam.L, pxPer = G.w / span;
    let h = `<g opacity="${o.toFixed(3)}">`;
    h += `<line x1="${G.x0}" y1="${y}" x2="${G.x0 + G.w}" y2="${y}" stroke="${COL.line}" stroke-width="2.2" stroke-linecap="round"/>`;
    h += `<path d="M${G.x0 + G.w - 1} ${y - 6} l8 6 -8 6" fill="none" stroke="${COL.line}" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>`;
    h += `<path d="M${G.x0 + 1} ${y - 6} l-8 6 8 6" fill="none" stroke="${COL.line}" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>`;
    const every = pxPer > u * 2.6 ? 1 : pxPer > u * 1.5 ? 2 : pxPer > u * .9 ? 3 : 6;
    const lo = Math.ceil(cam.L), hi = Math.floor(cam.R);
    /* the steps between ticks: 2, 3, …, 9 times the power, when there is room */
    if(pxPer > u * 4 && s.minor !== false){
      for(let p = lo - 1; p <= hi; p++) for(let m = 2; m <= 9; m++){
        const ex = p + Math.log10(m); if(ex < cam.L || ex > cam.R) continue;
        const x = xOfE(ex, cam);
        h += `<line x1="${x.toFixed(1)}" y1="${y - 4}" x2="${x.toFixed(1)}" y2="${y + 4}" stroke="${COL.soft}" stroke-width="1.2"/>`;
        if(pxPer > u * 9 && (m === 2 || m === 5)) h += `<text x="${x.toFixed(1)}" y="${(y + u * 1.25).toFixed(1)}" font-size="${(u * .62).toFixed(1)}" text-anchor="middle" class="ui" fill="${COL.soft}">${m}</text>`;
      }
    }
    for(let p = lo; p <= hi; p++){
      const x = xOfE(p, cam), hl = s.hl && s.hl.includes(p);
      h += `<line x1="${x.toFixed(1)}" y1="${y - 9}" x2="${x.toFixed(1)}" y2="${y + 9}" stroke="${hl ? COL.pw : COL.line}" stroke-width="${hl ? 3 : 2}" stroke-linecap="round"/>`;
      if(p % every === 0 || hl) h += `<text x="${x.toFixed(1)}" y="${(y + u * 2.1).toFixed(1)}" font-size="${(u * (hl ? 1.05 : .9)).toFixed(1)}" text-anchor="middle" class="mt" fill="${hl ? COL.pw : COL.line}">${tsp(`10^{${pS(p)}}`)}</text>`;
      if(s.pre){
        const P = PREFIX.find(z => z.e === p);
        if(P && (P.p !== "c" || (pxPer > u * 2.6 && (s.meas || "len") === "len")) && (s.meas !== "time" || p <= 0) && (p % (every === 6 ? 6 : 3) === 0 || P.p === "c" || hl)){
          const lab = P.p + PREUNIT[s.meas || "len"];
          const hp = s.hpre && s.hpre[p];
          h += `<text x="${x.toFixed(1)}" y="${(y + u * 3.5).toFixed(1)}" font-size="${(u * (hp ? 1.02 : .78)).toFixed(1)}" text-anchor="middle" class="ui" fill="${hp || COL.muted}">${esc(hp ? "1 " + lab : lab)}</text>`;
        }
      }
    }
    if(s.unit) h += `<text x="${(G.x0 + G.w).toFixed(1)}" y="${(y + u * 2.1).toFixed(1)}" font-size="${(u * .8).toFixed(1)}" text-anchor="end" class="ui" fill="${COL.muted}" dx="${(u * .2).toFixed(1)}"> </text>`;
    return h + `</g>`;
  }
  /* the place value tape: columns, headings, the point between the ones and the tenths */
  const PLACEW = { 6:"millions", 5:"hundred thousands", 4:"ten thousands", 3:"thousands", 2:"hundreds", 1:"tens", 0:"ones", "-1":"tenths", "-2":"hundredths", "-3":"thousandths", "-4":"ten thousandths", "-5":"hundred thousandths", "-6":"millionths" };
  function tapeGeom(T){
    const n = T.hi - T.lo + 1, gap = G.u * .9, cw = Math.min(G.u * 4.2, (G.W * .94 - gap) / n);
    T.cw = cw; T.gap = gap; T.x0 = (G.W - (n * cw + gap)) / 2; T.y = G.H * .44; T.ch = Math.min(cw * 1.5, G.u * 4.2);
    return T;
  }
  const tapeX = (T, pl) => T.x0 + (T.hi - pl) * T.cw + T.cw / 2 + T.gap * clamp(-pl, 0, 1);
  function drawTape(s, o){
    const T = s.T, u = G.u, y = T.y, ch = T.ch;
    let h = `<g opacity="${o.toFixed(3)}">`;
    for(let p = T.hi; p >= T.lo; p--){
      const x = tapeX(T, p) - T.cw / 2, glow = s.glow === p;
      h += `<rect x="${x.toFixed(1)}" y="${(y - ch / 2).toFixed(1)}" width="${T.cw.toFixed(1)}" height="${ch.toFixed(1)}" fill="${glow ? "#fef3c7" : p >= 0 ? "#f8fafc" : "#ffffff"}" stroke="${glow ? "#f59e0b" : COL.faint}" stroke-width="${glow ? 2.4 : 1.3}"/>`;
      const hd = S.set.head;
      const pw = `10^{${pS(p)}}`, wd = PLACEW[p];
      const fsh = Math.min(u * .92, T.cw * .36);
      if(hd !== "word" || !wd) h += `<text x="${(x + T.cw / 2).toFixed(1)}" y="${(y - ch / 2 - fsh * (hd === "both" && wd ? 1.9 : .7)).toFixed(1)}" font-size="${fsh.toFixed(1)}" text-anchor="middle" class="mt" fill="${COL.pw}">${tsp(pw)}</text>`;
      if(hd !== "pow" && wd){
        const fw = Math.min(u * .68, T.cw * .2);
        const words = wd.split(" ");
        words.forEach((wv, i) => { h += `<text x="${(x + T.cw / 2).toFixed(1)}" y="${(y - ch / 2 - fw * (.55 + (words.length - 1 - i) * 1.1)).toFixed(1)}" font-size="${fw.toFixed(1)}" text-anchor="middle" class="ui" fill="${COL.muted}">${esc(wv)}</text>`; });
      }
    }
    /* the point: it never moves */
    const px = T.x0 + (T.hi + 1) * T.cw + T.gap / 2;
    h += `<rect x="${(px - T.gap / 2 + 2).toFixed(1)}" y="${(y - ch / 2 - 2).toFixed(1)}" width="${(T.gap - 4).toFixed(1)}" height="${(ch + 4).toFixed(1)}" rx="3" fill="#eef2ff"/>`;
    h += `<circle cx="${px.toFixed(1)}" cy="${(y + ch * .27).toFixed(1)}" r="${(Math.min(T.cw * .09, u * .3)).toFixed(1)}" fill="${COL.ink}"/>`;
    if(s.pointLab) h += `<text x="${px.toFixed(1)}" y="${(y + ch / 2 + u * 1.15).toFixed(1)}" font-size="${(u * .72).toFixed(1)}" text-anchor="middle" class="ui" fill="${COL.muted}">the point stays</text>`;
    return h + `</g>`;
  }

  let lastSvg = "";
  function renderBoard(){
    const sp = frame(), cam = (sp.find(s => s.t === "cam") || { L:-3, R:3 });
    let h = "";
    sp.forEach(s => { if(s.t !== "cam") h += renderSprite(s, cam); });
    if(h !== lastSvg){ $("board").innerHTML = h; lastSvg = h; }
    G.cam = cam;
  }

  /* =====================================================================
     TAB 1: the size line, objects, prefixes
     ===================================================================== */
  function camFit(list, minW, pad){
    let lo = Math.min(...list), hi = Math.max(...list);
    pad = pad == null ? 1.2 : pad;
    lo -= pad; hi += pad;
    if(hi - lo < minW){ const c = (lo + hi) / 2; lo = c - minW / 2; hi = c + minW / 2; }
    return { t:"cam", k:"cam", L:lo, R:hi };
  }
  const rangeOf = m => { const xs = OBJ[m].map(o => logPos(D(o.v))); return [Math.min(...xs), Math.max(...xs)]; };
  function scene1(k, pr){
    const q = S.q, R = S.R, m = q.m, yl = G.H * .68, out = [], at = id => atS(k, id), u = G.u, unit = MEAS[m].u;
    const line = o => out.push(Object.assign({ t:"sl", k:"sl", y:yl, pre:true, meas:m, o:1 }, o || {}));
    if(q.kind === "place"){
      const lx = logPos(R.x), lr = logPos(R.xr), rg = rangeOf(m);
      const est = S.est;
      let cam;
      if(!at("line")) cam = camFit([lr], 10);
      else if(at("drop")) cam = camFit([lx, lr].concat(est != null ? [est] : []), 6, 1.4);
      else if(at("est")) cam = camFit(rg, 8, .9);
      else cam = camFit([lr], 10, 1);
      out.push(cam);
      line({ o:at("line") ? 1 : 0, hl:at("sci") ? [lead(R.x)] : null, hpre:at("pre") && R.pre ? { [R.pre.e]:COL.pw } : null });
      if(at("line")) out.push({ t:"pin", k:"ref", ex:lr, y:yl, lv:1, ico:R.ref.ico, c:COL.muted, lab:R.ref.lab, sub:R.ref.say.replace(/^about /, "≈ ") });
      if(at("est") && !at("drop")){
        if(est != null) out.push({ t:"pin", k:"obj", ex:est, y:yl, lv:2, ico:R.o.ico, c:COL.est, lab:R.o.lab, sub:"your estimate", drag:"obj" });
        else out.push({ t:"pin", k:"obj", ex:(cam.L + cam.R) / 2, y:yl, lv:2.4, lift:u * 1.2, ico:R.o.ico, c:COL.est, lab:R.o.lab, sub:"drag me onto the line", drag:"obj" });
      }
      if(at("drop")){
        if(est != null) out.push({ t:"pin", k:"estp", ex:est, y:yl, lv:2.9, ico:null, c:COL.est, lab:"estimate", sub:"", dash:"4 4" });
        const sub = at("sci") ? sciT(R.x) + " " + unit : at("pre") && R.pre ? `${decStr(pow10(R.x, -R.pre.e))} ${R.pre.p}${unit}` : `${decStr(R.x)} ${unit}`;
        out.push({ t:"pin", k:"obj", ex:lx, y:yl, lv:2, ico:R.o.ico, c:COL.obj, lab:R.o.lab, sub });
      }
    } else if(q.kind === "compare"){
      const la = logPos(R.xa), lb = logPos(R.xb), rg = rangeOf(m);
      const cam = at("drop") ? camFit([la, lb], 5, 1.4) : camFit(rg, 8, .9);
      out.push(cam);
      line({ o:at("line") ? 1 : 0, hl:at("steps") ? [lead(R.xa), lead(R.xb)] : null });
      if(at("drop")){
        out.push({ t:"pin", k:"A", ex:la, y:yl, lv:2, ico:R.A.ico, c:COL.obj, lab:R.A.lab, sub:sciT(R.xa) + " " + unit });
        out.push({ t:"pin", k:"B", ex:lb, y:yl, lv:1, ico:R.B.ico, c:COL.to, lab:R.B.lab, sub:sciT(R.xb) + " " + unit });
      }
      if(at("steps")){
        const p0 = lead(R.xb), p1 = lead(R.xa);
        for(let p = p0; p < p1; p++) out.push({ t:"ar", k:"a" + p, ex1:p, ex2:p + 1, y:yl + u * 4.2, lab:"×10", c:COL.pw, down:true });
      }
      if(at("front")){
        out.push({ t:"rc", k:"fa", ex1:lead(R.xa), ex2:la, y:yl - 4, h:8, r:4, c:"rgba(194,65,12,.45)" });
        out.push({ t:"rc", k:"fb", ex1:lead(R.xb), ex2:lb, y:yl - 4, h:8, r:4, c:"rgba(124,58,237,.4)" });
      }
      if(at("ans")){
        const r = R.r2;
        out.push({ t:"tx", k:"ans", x:G.W / 2, y:u * 2.3, fs:u * 1.7, h:`about [g]${Math.abs(lead(r)) <= 6 ? decStr(r) : sciT(r, true)}[/] times ${ADJ[m]}`, cls:"ui", c:COL.ans });
      }
    } else {
      const ef = PRE[q.from].e, et = PRE[q.to].e, lx = logPos(R.x);
      const cam = camFit([ef, et, lx], 5, 1.3);
      out.push(cam);
      line({ o:at("line") ? 1 : 0, hpre:at("line") ? { [ef]:COL.pw, [et]:COL.to } : null, hl:at("line") ? [ef, et] : null });
      if(at("line")){
        const fu = q.from + unit, tu = q.to + unit;
        out.push({ t:"pin", k:"amt", ex:lx, y:yl, lv:2, ico:m === "len" ? "hair" : m === "mass" ? "weight" : "clock", c:COL.fr, lab:"the amount",
          sub:at("ans") ? `${decStr(q.v)} ${fu} = [g]${decStr(R.res)}[/] ${tu}` : `${decStr(q.v)} ${fu}` });
      }
      if(at("steps")){
        const a = Math.min(ef, et), b = Math.max(ef, et), down = ef > et;
        for(let p = a; p < b; p++) out.push({ t:"ar", k:"a" + p, ex1:down ? p + 1 : p, ex2:down ? p : p + 1, y:yl - u * .8, lab:down ? "×10" : "÷10", c:COL.to });
      }
    }
    return out;
  }

  /* =====================================================================
     TAB 2: the digits travel past a point that stays
     ===================================================================== */
  function tapeOf(){
    const q = S.q, R = S.R, k = q.kind;
    let start, delta;
    if(k === "back" || k === "calc"){ start = mkD(1, R.x.d, 1 - R.x.d.length); delta = lead(R.x); }
    else { start = k === "prefix" ? q.v : R.x; delta = -lead(start); }
    const end = pow10(start, delta);
    const wr = x => [Math.max(lead(x), 0), Math.min(x.e, 0)];
    const [h1, l1] = wr(start), [h2, l2] = wr(end);
    const T = { start, end, delta, hi:Math.max(h1, h2) + 1, lo:Math.min(l1, l2, -1) - 1 };
    if(T.hi - T.lo < 6){ const add = 6 - (T.hi - T.lo); T.hi += Math.ceil(add / 2); T.lo -= Math.floor(add / 2); }
    return tapeGeom(T);
  }
  const digitAt = (x, p) => { const i = lead(x) - p; return i >= 0 && i < x.d.length ? x.d[i] : "0"; };
  function scene2(k, pr){
    const q = S.q, R = S.R, out = [], at = id => atS(k, id), u = G.u, kd = q.kind, id = ST[k] ? ST[k].id : "card";
    const T = tapeOf(), d = T.delta, n = Math.abs(d), unit = kd === "prefix" ? MEAS[q.m].u : "";
    out.push({ t:"cam", k:"cam", L:lead(R.x) - 3, R:lead(R.x) + 4 });
    const showTape = at("place");
    /* how far the digits have travelled */
    let tr = 0;
    if(at("hop") && !(id === "hop" && pr < 1)) tr = n;
    else if(id === "hop"){ const hp = pr * n, i = Math.floor(hp); tr = Math.min(n, i + ease(clamp(hp - i, 0, 1))); }
    const shift = Math.sign(d) * tr;
    out.push({ t:"tape", k:"tape", T, o:showTape ? 1 : 0, glow:at("target") && kd !== "back" && kd !== "calc" ? (at("keep") || at("join") ? null : 0) : null, pointLab:showTape && !at("keep") && !at("zeros") });
    if(showTape){
      const cur = pow10(T.start, Math.round(shift)), wHi = Math.max(lead(cur), 0), wLo = Math.min(cur.e, 0);
      const lo = T.lo - n - 1, hi = T.hi + n + 1;
      for(let p = lo; p <= hi; p++){
        const dg = digitAt(T.start, p), pl = p + shift;
        if(pl > T.hi + .5 || pl < T.lo - .5) continue;
        const plR = Math.round(pl), written = plR <= wHi && plR >= wLo, nz = dg !== "0";
        const edge = Math.min(1, (T.hi + .5 - pl) * 2, (pl - T.lo + .5) * 2);
        const c = nz ? COL.fr : written ? COL.ink : COL.soft;
        const o = (nz ? 1 : written ? .9 : .22) * clamp(edge, 0, 1);
        out.push({ t:"tx", k:"d" + p, x:tapeX(T, pl), y:T.y + T.ch * .27, fs:Math.min(T.ch * .62, T.cw * .82), h:dg, c, o, wt:700 });
      }
    }
    /* the expression over the tape */
    const yE = Math.max(u * 2.1, T.y - T.ch / 2 - u * 4.6);
    const fs = u * 1.75;
    let top = "";
    if(kd === "big" || kd === "small"){
      if(at("keep")) top = `${decStr(R.x)} = ${sciT(R.x)}`;
      else if(at("hop") && !(id === "hop" && pr < 1)) top = `${decStr(R.x)} = [f]${frontS(R.x)}[/] × [p]10^{?}[/]`;
      else if(at("target")) top = `${decStr(R.x)} = [f]?[/] × [p]10^{?}[/]`;
      else if(at("place")) top = decStr(R.x);
    } else if(kd === "prefix"){
      const P = PRE[q.p], y = q.v, n0 = lead(y);
      if(at("join")) top = `${decStr(y)} ${q.p}${unit} = ${sciT(R.x)} ${unit}`;
      else if(at("keep") || (at("target") && n0 === 0)) top = `${decStr(y)} ${q.p}${unit} = ${sciFP(frontS(y), n0)} × ${p10T(P.e, false)} ${unit}`;
      else if(at("pre")) top = `${decStr(y)} ${q.p}${unit} = ${decStr(y)} × ${p10T(P.e)} ${unit}`;
    } else {
      if(at("calc") || at("read")) top = "";
      if(at("zeros")) top = `${sciT(R.x)} = [g]${decStr(R.x)}[/]`;
      else if(at("place")) top = `${sciT(R.x)} = ?`;
    }
    if(top) out.push({ t:"tx", k:"top", x:G.W / 2, y:yE, fs, h:top });
    if(kd === "calc" && at("read")) out.push({ t:"calc", k:"calc", x:G.W / 2, y:at("place") ? yE - u * 2.6 : G.H * .3, fs:u * 1.4, h:calcStr(R.x), o:at("place") ? 0 : 1 });
    if(kd === "calc" && at("read") && !at("place")) out.push({ t:"tx", k:"calcR", x:G.W / 2, y:G.H * .3 + u * 3.4, fs:u * 1.6, h:`= ${sciT(R.x)}` });
    /* the count of places, under the tape */
    if(at("hop") && n){
      const c = Math.min(n, Math.floor(tr + 1e-6)), sym = (kd === "back" || kd === "calc") ? (d > 0 ? "× 10" : "÷ 10") : (d > 0 ? "× 10" : "÷ 10");
      const done = tr >= n - 1e-6;
      const lab = done ? `${sym.slice(0, 1)} [p]10^{${n}}[/]   (${word(n)} place${n === 1 ? "" : "s"})` : `${sym}, ${word(c)} time${c === 1 ? "" : "s"}`;
      out.push({ t:"tx", k:"cnt", x:G.W / 2, y:T.y + T.ch / 2 + u * 2.6, fs:u * 1.2, h:lab, cls:"ui", c:COL.pw });
    }
    if(at("mis")){
      const st = ST[IDX.mis];
      const mt = kd === "big" || kd === "prefix" ? "Careful: count the places, not the zeros" : kd === "small" ? "Careful: a number between 0 and 1 has a negative power" : "Careful: check which way against the size line";
      out.push({ t:"tx", k:"mis", x:G.W / 2, y:T.y + T.ch / 2 + u * 4.6, fs:u * 1.05, h:`[e]${mt}[/]`, cls:"ui", o:id === "mis" ? 1 : .55 });
    }
    if(at("line")){
      const yl = G.H * .87, lx = logPos(R.x);
      out.push({ t:"sl", k:"sl2", y:yl, pre:false, o:1, hl:[lead(R.x)] });
      out.push({ t:"ci", k:"mk", ex:lx, y:yl, r:u * .45, c:COL.fr });
      out.push({ t:"tx", k:"mkl", ex:lx, y:yl - u * 1.1, fs:u * 1.05, h:sciT(R.x) + (unit ? " " + unit : "") });
    }
    return out;
  }

  /* =====================================================================
     TAB 3: order on the size line
     ===================================================================== */
  function scene3(k, pr){
    const q = S.q, R = S.R, out = [], at = id => atS(k, id), u = G.u, n = q.xs.length, unit = q.m ? " " + MEAS[q.m].u : "";
    const ps = R.pw, lo = Math.min(...ps), hi = Math.max(...ps) + 1;
    const cam = camFit([lo, hi], Math.max(4, hi - lo + 1.5), .9);
    out.push(cam);
    const yl = G.H * .74;
    out.push({ t:"sl", k:"sl", y:yl, pre:false, o:at("power") ? 1 : 0, hl:at("power") && !at("line") ? [...new Set(ps)] : null, minor:at("line") });
    const label = i => (q.show[i] === "dec" && !at("conv") ? decStr(q.xs[i]) : sciT(q.xs[i])) + unit;
    const rowY = u * 3.2, slotX = i => G.W * (i + 1) / (n + 1);
    const lanes = {};
    q.xs.forEach((x, i) => { (lanes[ps[i]] = lanes[ps[i]] || []).push(i); });
    Object.values(lanes).forEach(L => L.sort((a, b) => at("front") ? cmpD(q.xs[a], q.xs[b]) : a - b));
    const rank = R.ord.map((i, r) => [i, r]).reduce((acc, [i, r]) => { acc[i] = r; return acc; }, {});
    /* on the line: each chip on the lowest level where it misses the chips already there */
    const LVL = {}, ends = [];
    R.ord.forEach(i => {
      const cx = xOfE(logPos(q.xs[i]), cam), hw = (visLen(label(i)) * .56 + 1.3) * u * 1.05 / 2 + u * .3;
      let lv = 0; while(ends[lv] != null && ends[lv] > cx - hw) lv++;
      ends[lv] = cx + hw; LVL[i] = lv;
    });
    const PLV = {}, pends = [];
    Object.keys(lanes).map(Number).sort((a, b) => a - b).forEach(p => lanes[p].forEach(i => {
      const cx = xOfE(p + .5, cam), hw = (visLen(label(i)) * .56 + 1.3) * u * 1.05 / 2 + u * .3;
      let lv = 0; while(pends[lv] != null && pends[lv] > cx - hw) lv++;
      pends[lv] = cx + hw; PLV[i] = lv;
    }));
    /* the answer: chips in a row, smallest first, a "<" between each; the type shrinks until the row fits */
    let afs = u * 1.05, AX = {}, LTX = [];
    const lay = () => {
      const ws = R.ord.map(i => (visLen(label(i)) * .56 + 1.3) * afs), gap = afs * 1.5;
      const tot = ws.reduce((a, b) => a + b, 0) + gap * (n - 1);
      let x = (G.W - tot) / 2; LTX = [];
      R.ord.forEach((i, r) => { AX[i] = x + ws[r] / 2; x += ws[r]; if(r < n - 1){ LTX.push(x + gap / 2); x += gap; } });
      return tot;
    };
    while(lay() > G.W * .95 && afs > u * .55) afs *= .92;
    q.xs.forEach((x, i) => {
      let X, Y, ex = null, c = COL.faint, bg = "#fff", fsc = u * 1.05;
      if(at("ans")){ X = AX[i]; Y = rowY; c = COL.ans; bg = "#f0fdf4"; fsc = afs; }
      else if(at("line")){ ex = logPos(x); Y = yl - u * (2.4 + 1.95 * LVL[i]); }
      else if(at("power")){ const L = lanes[ps[i]]; ex = ps[i] + .5; Y = yl - u * (2.3 + 1.95 * PLV[i]); c = at("front") && L.length > 1 ? COL.fr : COL.pw; }
      else { X = slotX(i); Y = rowY; }
      const sp = { t:"chip", k:"c" + i, y:Y, fs:fsc, h:label(i), c, bg };
      if(ex != null) sp.ex = ex; else sp.x = X;
      out.push(sp);
      if(at("line") && !at("ans")) out.push({ t:"ln", k:"st" + i, ex1:logPos(x), ex2:logPos(x), y1:Y + u * .9, y2:yl - 2, c:COL.fr, sw:1.4 });
      if(at("line") && !at("ans")) out.push({ t:"ci", k:"dt" + i, ex:logPos(x), y:yl, r:u * .3, c:COL.fr });
    });
    if(at("ans")) LTX.forEach((lx, r) => out.push({ t:"tx", k:"lt" + r, x:lx, y:rowY + afs * .45, fs:afs * 1.25, h:"<", c:COL.ans }));
    if(at("mis") && !at("line")){
      const big = R.ord[R.ord.length - 1], small = R.ord[0];
      out.push({ t:"tx", k:"mis", x:G.W / 2, y:G.H * .93, fs:u * .95, h:`[e]Careful: 10^{${pS(R.pw[small])}} is to the left of 10^{${pS(R.pw[big])}}[/]`, cls:"ui" });
    }
    return out;
  }

  /* =====================================================================
     TAB 4: calculating is moving along the line
     ===================================================================== */
  function scene4(k, pr){
    const q = S.q, R = S.R, out = [], at = id => atS(k, id), u = G.u, id = ST[k] ? ST[k].id : "card";
    const la = logPos(q.a), pb = R.pb, sgn = q.op === "×" ? 1 : -1;
    const lres = logPos(R.res);
    const cam = camFit([la, lres, R.pa, R.pr, R.pr + 1], 5, 1.1);
    out.push(cam);
    const yl = G.H * .7;
    out.push({ t:"sl", k:"sl", y:yl, pre:false, o:at("group") ? 1 : 0, hl:at("tidy") ? [lead(R.res)] : null });
    /* the expression across the top */
    const c = q.ctx != null ? CALC4[q.ctx] : null;
    let top = `(${sciT(q.a)}) ${q.op} (${sciT(q.b)})`;
    if(at("ans")) top = `(${sciT(q.a, true)}) ${q.op} (${sciT(q.b, true)}) ${R.sig ? "≈" : "="} [g]${frontS(R.ans)} × 10^{${pS(lead(R.ans))}}[/]`;
    out.push({ t:"tx", k:"top", x:G.W / 2, y:u * 2.4, fs:u * 1.6, h:top, o:at("group") ? 1 : 0 });
    if(at("group") && !at("ans")) out.push({ t:"tx", k:"grp", x:G.W / 2, y:u * 4.6, fs:u * 1.25, h:`= ([f]${decStr(R.fa, false)} ${q.op} ${decStr(R.fb, false)}[/]) × ([p]10^{${pS(R.pa)}} ${q.op} 10^{${pS(pb)}}[/])`, c:COL.muted });
    /* the estimate, if asked for */
    if(at("est")){
      if(!at("group")) out.push({ t:"tx", k:"estT", x:G.W / 2, y:G.H * .4, fs:u * 1.5, h:`estimate: [e]≈ ${sciT(roundSig(R.est, 2), true)}[/]`, cls:"ui" });
      else {
        const le = logPos(R.est);
        out.push({ t:"ln", k:"estL", ex1:le, ex2:le, y1:yl + 3, y2:yl + u * 2.9, c:COL.est, sw:2, dash:"4 3" });
        out.push({ t:"tx", k:"estT", ex:le, y:yl + u * 3.9, fs:u * .95, h:`[e]estimate ≈ ${sciT(roundSig(R.est, 2), true)}[/]`, cls:"ui" });
      }
    }
    /* the marker */
    if(at("start")){
      let ex = la, lab = sciT(q.a);
      const n = Math.abs(pb), dir = Math.sign(pb) * sgn;
      let hops = 0;
      if(at("powers")){
        if(id === "powers" && pr < 1){ const hp = pr * n, i = Math.floor(hp); hops = Math.min(n, i + ease(clamp(hp - i, 0, 1))); }
        else hops = n;
      }
      ex = la + dir * hops;
      const doneP = at("powers") && !(id === "powers" && pr < 1);
      const pNow = R.pa + dir * Math.round(hops);
      if(at("powers")) lab = `[f]${frontS(q.a)}[/] × [p]10^{${pS(pNow)}}[/]`;
      for(let j = 0; j < Math.floor(hops + 1e-6); j++){
        const e1 = la + dir * j, e2 = la + dir * (j + 1);
        out.push({ t:"ar", k:"h" + j, ex1:e1, ex2:e2, y:yl - u * .3, lab:dir > 0 ? "×10" : "÷10", c:COL.pw });
      }
      if(at("front")){
        const from = la + dir * n, to = lres;
        let t = 1; if(id === "front" && pr < 1) t = ease(pr);
        ex = lerp(from, to, t);
        out.push({ t:"rc", k:"slide", ex1:from, ex2:ex, y:yl - 5, h:10, r:5, c:"rgba(194,65,12,.5)" });
        const fr = R.exact ? decStr(R.fr, false) : decStr(roundSig(R.fr, 4), false);
        lab = t >= 1 ? (R.tidy && !at("tidy") ? `[f]${fr}[/] × [p]10^{${pS(R.pr)}}[/]` : sciT(R.exact ? R.raw : roundSig(R.raw, 4))) : lab;
        if(t >= 1 && !at("tidy") && R.tidy) out.push({ t:"tx", k:"pass", ex:lead(R.res) + (lead(R.fr) > 0 ? 0 : 1), y:yl + u * (q.est ? 5.3 : 3.6), fs:u * .9, h:lead(R.fr) > 0 ? "passed the next step" : "slid back past this step", cls:"ui", c:COL.fr });
      }
      if(at("ans")) lab = `[g]${frontS(R.ans)} × 10^{${pS(lead(R.ans))}}[/]`;
      out.push({ t:"pin", k:"mk", ex, y:yl, lv:1.15, c:at("ans") ? COL.ans : COL.fr, lab:at("ans") ? "the answer" : "the marker", sub:lab, ico:"star" });
    }
    if(at("calc")) out.push({ t:"calc", k:"calc", x:G.W - G.u * 7.5, y:G.H * .9, fs:u * 1.2, h:calcStr(R.res) });
    if(at("mis")) out.push({ t:"tx", k:"mis", x:G.W * .38, y:G.H * .95, fs:u * .95, h:`[e]Careful: 10^{${pS(R.pa)}} × 10^{${pS(pb)}} is not 10^{${pS(R.pa * pb)}}: steps add[/]`, cls:"ui" });
    return out;
  }
  return {
      reset(){ lastSvg = ""; },
      get $(){ return $; },
      get ADJ(){ return ADJ; },
      get CALC(){ return CALC; },
      get CALC4(){ return CALC4; },
      get CC(){ return CC; },
      get COL(){ return COL; },
      get CONVERT(){ return CONVERT; },
      get D(){ return D; },
      get DEFQ(){ return DEFQ; },
      get G(){ return G; },
      get HIDE(){ return HIDE; },
      get IC(){ return IC; },
      get ICO(){ return ICO; },
      get IDX(){ return IDX; },
      get KINDS(){ return KINDS; },
      get MEAS(){ return MEAS; },
      get MINUS(){ return MINUS; },
      get NB(){ return NB; },
      get NUM(){ return NUM; },
      get NUMK(){ return NUMK; },
      get OBJ(){ return OBJ; },
      get P10(){ return P10; },
      get PLACEW(){ return PLACEW; },
      get PRE(){ return PRE; },
      get PREFIX(){ return PREFIX; },
      get PREUNIT(){ return PREUNIT; },
      get S(){ return S; },
      get SCI(){ return SCI; },
      get SHORT(){ return SHORT; },
      get ST(){ return ST; },
      get SUP(){ return SUP; },
      get UN(){ return UN; },
      get WL(){ return WL; },
      get WORD(){ return WORD; },
      get atS(){ return atS; },
      get bestPrefix(){ return bestPrefix; },
      get blend(){ return blend; },
      get buildSteps(){ return buildSteps; },
      get calcStr(){ return calcStr; },
      get camFit(){ return camFit; },
      get cap(){ return cap; },
      get cardParts(){ return cardParts; },
      get clamp(){ return clamp; },
      get cmpD(){ return cmpD; },
      get decStr(){ return decStr; },
      get derive(){ return derive; },
      get digitAt(){ return digitAt; },
      get divD(){ return divD; },
      get drawArc(){ return drawArc; },
      get drawLine(){ return drawLine; },
      get drawPin(){ return drawPin; },
      get drawTape(){ return drawTape; },
      get eOfX(){ return eOfX; },
      get ease(){ return ease; },
      get esc(){ return esc; },
      get frame(){ return frame; },
      get frontNum(){ return frontNum; },
      get frontS(){ return frontS; },
      get isZ(){ return isZ; },
      get lastStep(){ return lastStep; },
      get lastSvg(){ return lastSvg; },
      get layoutBoard(){ return layoutBoard; },
      get lead(){ return lead; },
      get lerp(){ return lerp; },
      get logPos(){ return logPos; },
      get makeD(){ return makeD; },
      get makeQ(){ return makeQ; },
      get measOf(){ return measOf; },
      get mkD(){ return mkD; },
      get mulD(){ return mulD; },
      get neg(){ return neg; },
      get objOf(){ return objOf; },
      get okQ(){ return okQ; },
      get p10T(){ return p10T; },
      get pS(){ return pS; },
      get parseNum(){ return parseNum; },
      get pick(){ return pick; },
      get pow10(){ return pow10; },
      get qSig(){ return qSig; },
      get rangeOf(){ return rangeOf; },
      get reduceMotion(){ return reduceMotion; },
      get renderBoard(){ return renderBoard; },
      get renderSprite(){ return renderSprite; },
      get rnd(){ return rnd; },
      get roundSig(){ return roundSig; },
      get sameD(){ return sameD; },
      get save(){ return save; },
      get sayD(){ return sayD; },
      get scene1(){ return scene1; },
      get scene2(){ return scene2; },
      get scene3(){ return scene3; },
      get scene4(){ return scene4; },
      get sceneAt(){ return sceneAt; },
      get sciD(){ return sciD; },
      get sciFP(){ return sciFP; },
      get sciOf(){ return sciOf; },
      get sciT(){ return sciT; },
      get seg(){ return seg; },
      get setTab(){ return setTab; },
      get shuffle(){ return shuffle; },
      get sigs(){ return sigs; },
      get stepsW(){ return stepsW; },
      get tapeGeom(){ return tapeGeom; },
      get tapeOf(){ return tapeOf; },
      get tapeX(){ return tapeX; },
      get tsp(){ return tsp; },
      get unitName(){ return unitName; },
      get visLen(){ return visLen; },
      get word(){ return word; },
      get xOfE(){ return xOfE; }
  };
})(HOOK);
ENG.rsf = (function(HOOK){
  "use strict";
  const $ = HOOK.$;
  const reduceMotion = !!(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
  const lerp = (a, b, t) => a + (b - a) * t;
  const ease = t => t < .5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
  const seg = (p, a, b) => clamp((p - a) / (b - a), 0, 1);
  const pick = a => a[Math.floor(Math.random() * a.length)];
  const rnd = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
  const shuffle = a => { const b = a.slice(); for(let i = b.length - 1; i > 0; i--){ const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };
  const WORD = ["no", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten", "eleven", "twelve", "thirteen", "fourteen", "fifteen"];
  const word = n => WORD[n] || String(n);
  const cap = s => s.charAt(0).toUpperCase() + s.slice(1);
  const MINUS = "−", NB = " ";

  /* =====================================================================
     MATHS (a quiz or worksheet can cut from here)
     An exact decimal: value = s × d × 10^e, where d is a string of digits with no
     leading or trailing zeros ("0" for zero). Nothing is ever a float until it is drawn.
     ===================================================================== */
  function mkD(s, digits, e){
    digits = String(digits).replace(/^0+/, "");
    if(!digits) return { s:1, d:"0", e:0 };
    let t = digits.length; while(t > 1 && digits[t - 1] === "0") t--;
    return { s:s < 0 ? -1 : 1, d:digits.slice(0, t), e:e + digits.length - t };
  }
  const isZ = x => x.d === "0";
  const lead = x => x.e + x.d.length - 1;            /* the power of ten of the first digit */
  const sigs = x => x.d.length;                       /* its digits, first to last non-zero */
  const sameD = (a, b) => a.s === b.s && a.d === b.d && a.e === b.e;
  /* "4 500 000", "0.000 32", "6.02e5", "6.02 × 10^5", "6.02x10⁻⁵", "3.2E-4", "2.5 × 10^(−3)" */
  const SUP = { "⁰":"0", "¹":"1", "²":"2", "³":"3", "⁴":"4", "⁵":"5", "⁶":"6", "⁷":"7", "⁸":"8", "⁹":"9", "⁻":"-", "⁺":"+" };
  function parseNum(str){
    let s = String(str).replace(/[⁰¹²³⁴⁵⁶⁷⁸⁹⁻⁺]+/g, m => "^" + [...m].map(c => SUP[c]).join(""))
      .replace(/[\s   ,]/g, "").replace(/[−–]/g, "-");
    const m = s.match(/^([+-]?)(\d+\.?\d*|\.\d+)(?:(?:[x×*]10\^?\(?([+-]?\d+)\)?)|(?:[eE]\(?([+-]?\d+)\)?))?$/);
    if(!m) return null;
    const num = m[2], ex = m[3] != null ? +m[3] : m[4] != null ? +m[4] : 0;
    if(Math.abs(ex) > 40) return null;
    const dot = num.indexOf("."), dig = num.replace(".", "");
    const e = (dot < 0 ? 0 : -(num.length - dot - 1)) + ex;
    return { x:mkD(m[1] === "-" ? -1 : 1, dig, e), sci:m[3] != null || m[4] != null, calc:m[4] != null, f:parseFloat(num) };
  }
  const D = str => parseNum(str).x;
  /* the front number of scientific notation (as a string) and the power */
  const frontS = x => x.d[0] + (x.d.length > 1 ? "." + x.d.slice(1) : "");
  const sciOf = x => ({ f:frontS(x), p:lead(x) });
  const frontNum = x => parseFloat(frontS(x));
  /* where it sits on the size line: the power, plus how far along to the next step */
  const logPos = x => lead(x) + Math.log10(frontNum(x));
  /* written as a decimal, grouped in threes either side of the point when long */
  function decStr(x, grp){
    if(isZ(x)) return "0";
    let ip, fp;
    if(x.e >= 0){ ip = x.d + "0".repeat(x.e); fp = ""; }
    else {
      const k = x.d.length + x.e;
      if(k > 0){ ip = x.d.slice(0, k); fp = x.d.slice(k); }
      else { ip = "0"; fp = "0".repeat(-k) + x.d; }
    }
    if(grp !== false){
      if(ip.length > 4) ip = ip.replace(/\B(?=(\d{3})+(?!\d))/g, NB);
      if(fp.length > 4) fp = fp.replace(/(\d{3})(?=\d)/g, "$1" + NB);
    }
    return (x.s < 0 ? MINUS : "") + ip + (fp ? "." + fp : "");
  }
  const mulD = (a, b) => mkD(a.s * b.s, (BigInt(a.d) * BigInt(b.d)).toString(), a.e + b.e);
  const pow10 = (x, n) => mkD(x.s, x.d, x.e + n);
  /* a ÷ b to n significant figures (exact when it terminates sooner) */
  function divD(a, b, n){
    n = n || 12;
    const K = n + 2 + b.d.length;
    const num = BigInt(a.d) * (10n ** BigInt(K)), den = BigInt(b.d);
    const q = num / den, exact = num % den === 0n;
    return { x:roundSig(mkD(a.s * b.s, q.toString(), a.e - b.e - K), n), exact:exact && sigs(mkD(1, q.toString(), 0)) <= n };
  }
  /* round to n significant figures, halves up */
  function roundSig(x, n){
    if(isZ(x) || x.d.length <= n) return x;
    let keep = BigInt(x.d.slice(0, n));
    if(+x.d[n] >= 5) keep += 1n;
    return mkD(x.s, keep.toString(), x.e + x.d.length - n);
  }
  function cmpD(a, b){
    if(lead(a) !== lead(b)) return lead(a) - lead(b);
    const L = Math.max(a.d.length, b.d.length), A = a.d.padEnd(L, "0"), B = b.d.padEnd(L, "0");
    return A < B ? -1 : A > B ? 1 : 0;
  }
  /* calculator display: 10 significant figures at most, then E and the power */
  const calcStr = x => { const r = roundSig(x, 10); return (r.s < 0 ? "-" : "") + frontS(r) + "E" + lead(r); };

  /* ---------------- more exact decimals: add, subtract, cut at a place, round at a place ---------------- */
  const P10N = n => 10n ** BigInt(n);
  const bigOf = (x, e) => BigInt(x.s) * BigInt(x.d) * P10N(x.e - e);   /* x as an integer count of 10^e (e <= x.e) */
  function addD(a, b){
    if(isZ(a)) return b; if(isZ(b)) return a;
    const e = Math.min(a.e, b.e), n = bigOf(a, e) + bigOf(b, e);
    return n < 0n ? mkD(-1, (-n).toString(), e) : mkD(1, n.toString(), e);
  }
  const negD = x => isZ(x) ? x : mkD(-x.s, x.d, x.e);
  const subD = (a, b) => addD(a, negD(b));
  const absD = x => mkD(1, x.d, x.e);
  /* how many whole lots of 10^k (cut off), and what is left over out of 10^k */
  function cutAt(x, k){
    if(isZ(x)) return { n:0n, rem:0n, sc:1n };
    if(x.e >= k) return { n:BigInt(x.d) * P10N(x.e - k), rem:0n, sc:1n };
    const sc = P10N(k - x.e), d = BigInt(x.d);
    return { n:d / sc, rem:d % sc, sc };
  }
  const truncAt = (x, k) => mkD(x.s, cutAt(x, k).n.toString(), k);
  /* round to the nearest 10^k; exactly halfway goes up */
  function roundAt(x, k){ const c = cutAt(x, k); return mkD(x.s, (c.n + (c.rem * 2n >= c.sc && c.rem > 0n ? 1n : 0n)).toString(), k); }
  const isHalf = (x, k) => { const c = cutAt(x, k); return c.rem > 0n && c.rem * 2n === c.sc; };
  const onMark = (x, k) => cutAt(x, k).rem === 0n;
  /* written with exactly dp decimal places (so 10.0 keeps its 0), grouped in threes when long */
  function fixStr(x, dp, grp){
    dp = Math.max(0, dp || 0);
    const c = cutAt(absD(x), -dp);
    let s = c.n.toString().padStart(dp + 1, "0");
    let ip = s.slice(0, s.length - dp) || "0", fp = dp ? s.slice(s.length - dp) : "";
    if(grp !== false){
      if(ip.length > 4) ip = ip.replace(/\B(?=(\d{3})+(?!\d))/g, NB);
      if(fp.length > 4) fp = fp.replace(/(\d{3})(?=\d)/g, "$1" + NB);
    }
    return (x.s < 0 && !isZ(x) ? MINUS : "") + ip + (fp ? "." + fp : "");
  }
  const dpOf = x => Math.max(0, -x.e);
  const toF = x => isZ(x) ? 0 : x.s * parseFloat(x.d + "e" + x.e);
  const digitAt = (x, p) => { const i = lead(x) - p; return i >= 0 && i < x.d.length ? x.d[i] : "0"; };

  /* ---------------- the level of accuracy in words ---------------- */
  const PLACE = { 9:"billion", 8:"hundred million", 7:"ten million", 6:"million", 5:"hundred thousand", 4:"ten thousand", 3:"thousand", 2:"hundred", 1:"ten", 0:"whole number" };
  const PLACES = { 9:"billions", 8:"hundred millions", 7:"ten millions", 6:"millions", 5:"hundred thousands", 4:"ten thousands", 3:"thousands", 2:"hundreds", 1:"tens", 0:"ones", "-1":"tenths", "-2":"hundredths", "-3":"thousandths", "-4":"ten thousandths", "-5":"hundred thousandths", "-6":"millionths", "-7":"ten millionths", "-8":"hundred millionths", "-9":"billionths", "-10":"ten billionths" };
  const ORD = ["", "1st", "2nd", "3rd", "4th", "5th", "6th"];
  function levelText(k, short){
    if(k > 0) return "the nearest " + (PLACE[k] || "10^" + k);
    if(k === 0) return "the nearest whole number";
    const n = -k;
    return short ? `${n} decimal place${n === 1 ? "" : "s"}` : `${n} decimal place${n === 1 ? "" : "s"} (the nearest ${PLACES[k].replace(/s$/, "")})`;
  }
  const unitOf = k => k >= 0 ? fixStr(mkD(1, "1", k), 0) : "0." + "0".repeat(-k - 1) + "1";

  /* ---------------- significant figures from a number as it is written ----------------
     sig: a digit that isn't 0, or a 0 between two of them · lead: a 0 before the first digit that isn't 0 (it only shows
     where the point is) · trailD: a 0 at the end when the number has a point (it says it was measured that precisely) ·
     trailW: a 0 at the end of a whole number (you can't tell)                                              */
  function sfInfo(str){
    const s = String(str).replace(/[\s  ]/g, "");
    const hasPt = s.includes("."), ch = [...s];
    const dig = ch.map((c, i) => c === "." ? null : i).filter(i => i != null);
    const nz = dig.filter(i => ch[i] !== "0");
    const first = nz[0], last = nz[nz.length - 1];
    const cat = ch.map((c, i) => {
      if(c === ".") return "pt";
      if(first == null) return "lead";
      if(i < first) return "lead";
      if(i <= last) return c === "0" ? "in" : "sig";
      return hasPt ? "trailD" : "trailW";
    });
    const sure = cat.filter(c => c === "sig" || c === "in" || c === "trailD").length, maybe = cat.filter(c => c === "trailW").length;
    return { s, ch, cat, sure, maybe, hasPt };
  }

  /* ---------------- questions ---------------- */
  const KINDS = {
    1:[["mix", "A mix"], ["whole", "Nearest 10, 100, 1000…"], ["dp", "Decimal places"], ["nearest", "The nearest whole number"], ["half", "Exactly halfway"], ["carry", "It carries (9.97 ≈ 10.0)"], ["ctx", "Real measurements"]],
    2:[["mix", "A mix"], ["count", "How many significant figures?"], ["big", "Round a big number"], ["small", "Round a small number"], ["zeros", "Zeros that count (20.47, 0.0996)"], ["units", "The same measurement, three units"]],
    3:[["mix", "A mix"], ["early", "Round during, or at the end?"], ["trunc", "Truncate or round?"]]
  };
  /* a number with these digits after the first, first digit at 10^L; the last digit isn't 0 */
  function makeD(n, L){
    let s = String(rnd(1, 9));
    for(let i = 1; i < n; i++) s += String(i === n - 1 ? rnd(1, 9) : rnd(0, 9));
    return mkD(1, s, L - n + 1);
  }
  const CTX1 = [
    { t:"A crowd of 87 162 watched a football final.", x:"87162", k:3, u:"people", ask:"to the nearest thousand" },
    { t:"Mt Kosciuszko is 2228 m above sea level.", x:"2228", k:2, u:"m", ask:"to the nearest hundred metres" },
    { t:"The Moon is about 384 400 km from the Earth.", x:"384400", k:4, u:"km", ask:"to the nearest ten thousand kilometres" },
    { t:"A sprinter's time was 10.476 seconds.", x:"10.476", k:-2, u:"s", ask:"to 2 decimal places" },
    { t:"A bag of flour has a mass of 1.4782 kg.", x:"1.4782", k:-1, u:"kg", ask:"to 1 decimal place" },
    { t:"Petrol costs 198.9 cents a litre.", x:"198.9", k:0, u:"cents", ask:"to the nearest whole cent" },
    { t:"A rope is 12.65 m long.", x:"12.65", k:-1, u:"m", ask:"to 1 decimal place" },
    { t:"Uluru is 348 m high.", x:"348", k:1, u:"m", ask:"to the nearest ten metres" },
    { t:"A school has 1349 students.", x:"1349", k:2, u:"students", ask:"to the nearest hundred" },
    { t:"A water tank holds 4963 L.", x:"4963", k:2, u:"L", ask:"to the nearest hundred litres" }
  ];
  /* rounding during a calculation: a first result, rounded early or not, then a second step */
  const CTX3 = [
    { t:"A room is 3.46 m by 2.78 m. Carpet costs $47.95 a square metre. What does the carpet cost?",
      first:{ ex:"3.46 × 2.78", v:() => mulD(D("3.46"), D("2.78")), name:"area", u:"m²" }, ek:-1,
      second:{ ex:v => `${v} × 47.95`, op:v => mulD(v, D("47.95")), name:"cost", money:true }, k:-2 },
    { t:"A car uses 7.86 L of petrol every 100 km. Petrol costs $1.989 a litre. What does a 437 km trip cost?",
      first:{ ex:"437 × 7.86 ÷ 100", v:() => pow10(mulD(D("437"), D("7.86")), -2), name:"petrol", u:"L" }, ek:0,
      second:{ ex:v => `${v} × 1.989`, op:v => mulD(v, D("1.989")), name:"cost", money:true }, k:-2 },
    { t:"The Earth's radius is 6371 km. How far is it around the equator? (C = 2πr)",
      first:{ ex:"π", v:() => D("3.141592654"), name:"π", u:"", pi:true }, ek:-2,
      second:{ ex:v => `2 × ${v} × 6371`, op:v => mulD(v, D("12742")), name:"distance", u:"km" }, k:0 },
    { t:"A sprinter runs 100 m in 9.58 s. At that speed, how far would they run in a minute?",
      first:{ ex:"100 ÷ 9.58", v:() => divD(D("100"), D("9.58"), 14).x, name:"speed", u:"m/s", approx:true }, ek:0,
      second:{ ex:v => `${v} × 60`, op:v => mulD(v, D("60")), name:"distance", u:"m" }, k:0 },
    { t:"A pool is 25 m long, 12.5 m wide and 1.35 m deep. How many litres does it hold? (1 m³ = 1000 L)",
      first:{ ex:"25 × 12.5 × 1.35", v:() => mulD(mulD(D("25"), D("12.5")), D("1.35")), name:"volume", u:"m³" }, ek:1,
      second:{ ex:v => `${v} × 1000`, op:v => mulD(v, D("1000")), name:"litres", u:"L" }, k:3 }
  ];
  function makeQ(tab, kind){
    if(kind === "mix") kind = pick(KINDS[tab].slice(1).map(k => k[0]));
    if(tab === 1){
      for(let t = 0; t < 300; t++){
        let x, k;
        if(kind === "whole"){ k = rnd(1, 4); const L = k + rnd(1, 2); x = makeD(rnd(L - k + 2, L + 1), L); }
        else if(kind === "dp"){ k = -rnd(1, 3); x = makeD(rnd(2, 3) - k, rnd(0, 1)); }
        else if(kind === "nearest"){ k = 0; x = makeD(rnd(3, 5), rnd(0, 2)); }
        else if(kind === "half"){
          k = pick([-2, -1, 0, 1, 2]);
          const lo = mkD(1, String(rnd(k < 0 ? 1 : 2, k < 0 ? 99 : 98)), k);
          x = addD(lo, mkD(1, "5", k - 1));
        } else if(kind === "carry"){
          k = pick([-2, -1, 1, 2]);
          const A = rnd(0, 9) + (k > 0 ? 10 * rnd(0, 4) : 0);
          x = addD(mkD(1, String(A * 10 + 9), k), mkD(1, String(rnd(5, 9)), k - 1));
          if(k > 1 && Math.random() < .5) x = addD(x, mkD(1, String(rnd(1, 9)), k - 2));
        } else { const c = pick(CTX1); return { tab, kind:"ctx", x:D(c.x), k:c.k, ctx:CTX1.indexOf(c) }; }
        if(isZ(x) || onMark(x, k) || (kind !== "half" && isHalf(x, k))) continue;
        if(kind !== "carry" && kind !== "half" && lead(roundAt(x, k)) !== lead(x) && Math.random() < .7) continue;
        return { tab, kind, x, k };
      }
    }
    if(tab === 2){
      if(kind === "count"){
        const T = pick(["lead", "in", "trailD", "trailW", "leadTrail"]);
        let s;
        if(T === "lead") s = "0." + "0".repeat(rnd(1, 3)) + makeD(rnd(2, 3), 0).d;
        else if(T === "in"){ const a = String(rnd(1, 9)), b = String(rnd(1, 9)), c = String(rnd(1, 9)); s = pick([a + "0" + b + c, a + "0" + b + "0" + c, a + b + "0" + c + "." + rnd(1, 9), a + "0." + "0" + b]); }
        else if(T === "trailD") s = pick([rnd(1, 9) + "." + rnd(1, 9) + "00", rnd(1, 9) + rnd(0, 9) + ".0", "0.0" + rnd(1, 9) + "0" + "0", rnd(1, 9) + ".0" + rnd(1, 9) + "0"]);
        else if(T === "trailW") s = pick([rnd(1, 9) + "" + rnd(1, 9) + "00", rnd(1, 9) + "0" + rnd(1, 9) + "00", rnd(1, 9) + "" + rnd(1, 9) + rnd(1, 9) + "000"]);
        else s = "0.0" + rnd(1, 9) + "0" + rnd(1, 9) + "0";
        return { tab, kind, str:s };
      }
      if(kind === "units"){
        const m = pick(["len", "mass", "cap"]), base = makeD(rnd(2, 3), rnd(0, 2));
        return { tab, kind, m, v:pow10(base, -3) };
      }
      for(let t = 0; t < 300; t++){
        let x, n;
        if(kind === "big"){ x = makeD(rnd(4, 6), rnd(3, 7)); n = rnd(1, 3); }
        else if(kind === "small"){ x = makeD(rnd(3, 5), -rnd(1, 5)); n = rnd(1, 3); }
        else {
          if(Math.random() < .5){ const a = rnd(1, 9); x = mkD(1, `${a}0${rnd(1, 9)}${rnd(1, 9)}`, rnd(-3, 1)); n = 3; }
          else { const L = rnd(-3, 3); x = mkD(1, "99" + rnd(5, 9), L - 2); n = 2; }
        }
        if(n >= sigs(x)) continue;
        const k = lead(x) - n + 1;
        if(isHalf(x, k)) continue;
        return { tab, kind, x, n };
      }
    }
    if(tab === 3){
      if(kind === "trunc"){
        for(let t = 0; t < 200; t++){
          const k = -rnd(1, 2), x = makeD(rnd(5, 6), rnd(0, 1));
          if(+digitAt(x, k - 1) < 5 || isHalf(x, k)) continue;
          return { tab, kind, x, k };
        }
      }
      if(Math.random() < .7){ const c = pick(CTX3); return { tab, kind:"early", ctx:CTX3.indexOf(c) }; }
      for(let t = 0; t < 200; t++){
        const a = makeD(3, 0), b = makeD(3, 0), c = makeD(3, rnd(0, 1));
        const q = { tab, kind:"early", gen:{ a, b, c } }, R = derive(q);
        if(sameD(R.endAns, R.earlyAns)) continue;
        return q;
      }
      return { tab, kind:"early", ctx:0 };
    }
  }
  const DEFQ = { 1:() => ({ tab:1, kind:"whole", x:D("3476"), k:2 }), 2:() => ({ tab:2, kind:"small", x:D("0.004762"), n:2 }),
    3:() => ({ tab:3, kind:"early", ctx:0 }) };
  function qSig(q){
    if(q.tab === 1) return [q.kind, decStr(q.x, false), q.k].join("|");
    if(q.tab === 2) return [q.kind, q.str || (q.x && decStr(q.x, false)) || (q.v && decStr(q.v, false)), q.n, q.m].join("|");
    return [q.kind, q.ctx, q.gen && decStr(q.gen.a, false), q.x && decStr(q.x, false), q.k].join("|");
  }
  const UNITS3 = { len:["km", "m", "mm"], mass:["kg", "g", "mg"], cap:["kL", "L", "mL"] };
  /* ---------------- working it out ---------------- */
  function rounding(x, k, n){
    const R = { x, k, n, xf:toF(x) };
    R.lo = truncAt(x, k); R.hi = addD(R.lo, mkD(1, "1", k)); R.mid = addD(R.lo, mkD(1, "5", k - 1));
    R.half = isHalf(x, k); R.up = cmpD(x, R.mid) >= 0;
    R.r = R.up ? R.hi : R.lo;
    R.dLo = subD(x, R.lo); R.dHi = subD(R.hi, x);
    R.dp = n ? Math.max(0, n - 1 - lead(R.r)) : Math.max(0, -k);
    R.rs = fixStr(R.r, R.dp); R.xs = decStr(x);
    R.dig = digitAt(x, k - 1);
    R.carry = lead(R.r) > lead(x) || (R.up && digitAt(x, k) === "9");
    return R;
  }
  function derive(q){
    let R;
    if(q.tab === 1){ R = rounding(q.x, q.k); if(q.ctx != null) R.c = CTX1[q.ctx]; R.lvl = levelText(q.k); }
    else if(q.tab === 2){
      if(q.kind === "count") R = { info:sfInfo(q.str) };
      else if(q.kind === "units"){
        const U = UNITS3[q.m];
        R = { U, vals:[q.v, pow10(q.v, 3), pow10(q.v, 6)] };
        R.strs = R.vals.map(v => decStr(v));
        R.infos = R.vals.map(v => sfInfo(decStr(v, false)));
        R.n = sigs(q.v);
      } else {
        R = rounding(q.x, lead(q.x) - q.n + 1, q.n);
        R.info = sfInfo(decStr(q.x, false));
        R.lvl = `${q.n} significant figure${q.n === 1 ? "" : "s"}`;
        R.place = levelText(R.k);
      }
    } else {
      if(q.kind === "trunc"){ R = rounding(q.x, q.k); R.tr = truncAt(q.x, q.k); R.trs = fixStr(R.tr, -q.k); R.dTr = subD(q.x, R.tr); }
      else {
        let c;
        if(q.gen){
          const { a, b, c:cc } = q.gen;
          c = { t:`Work out ${decStr(a)} × ${decStr(b)} × ${decStr(cc)}, to 1 decimal place.`,
            first:{ ex:`${decStr(a)} × ${decStr(b)}`, v:() => mulD(a, b), name:"first product", u:"" }, ek:-1,
            second:{ ex:v => `${v} × ${decStr(cc)}`, op:v => mulD(v, cc), name:"answer", u:"" }, k:-1 };
        } else c = CTX3[q.ctx];
        R = { c };
        R.v1 = c.first.v(); R.v1s = c.first.pi ? decStr(R.v1, false) : decStr(c.first.approx ? roundSig(R.v1, 10) : R.v1);
        R.full = c.second.op(R.v1);
        R.endAns = roundAt(R.full, c.k);
        R.e1 = roundAt(R.v1, c.ek); R.e1s = fixStr(R.e1, Math.max(0, -c.ek));
        R.earlyFull = c.second.op(R.e1);
        R.earlyAns = roundAt(R.earlyFull, c.k);
        R.off = absD(subD(R.endAns, R.earlyAns));
        R.dp = Math.max(0, -c.k);
        R.money = !!c.second.money;
      }
    }
    return R;
  }
  /* is this a question the tool can show? */
  function okQ(q){
    if(!q) return { ok:false, msg:"" };
    if(q.tab === 1){
      if(isZ(q.x) || q.x.s < 0) return { ok:false, msg:"A positive number, please." };
      if(onMark(q.x, q.k)) return { ok:false, msg:`${decStr(q.x)} is already ${levelText(q.k, true).replace(/^the /, "a ")} mark: nothing to round.`.replace("a nearest", "on a") };
      if(sigs(q.x) > 9 || q.k < -6 || q.k > 6) return { ok:false, msg:"Up to 9 digits, and a level from 6 decimal places to the nearest million." };
      if(q.k > lead(q.x) + 1) return { ok:false, msg:`That level of accuracy is bigger than the number itself: it would round to 0.` };
    }
    if(q.tab === 2 && q.kind === "count"){
      const I = sfInfo(q.str);
      if(!/^\d+(\.\d+)?$|^\.\d+$/.test(I.s) || I.s.replace(".", "").length > 10) return { ok:false, msg:"A number with up to 10 digits, written as a decimal." };
      if(!I.ch.some(c => /[1-9]/.test(c))) return { ok:false, msg:"Zero has no significant figures." };
    }
    if(q.tab === 2 && (q.kind === "big" || q.kind === "small" || q.kind === "zeros")){
      if(isZ(q.x) || q.x.s < 0) return { ok:false, msg:"A positive number, please." };
      if(q.n < 1 || q.n > 6) return { ok:false, msg:"From 1 to 6 significant figures." };
      if(q.n >= sigs(q.x)) return { ok:false, msg:`${decStr(q.x)} already has ${sigs(q.x)} significant figure${sigs(q.x) === 1 ? "" : "s"}: nothing to round.` };
      if(sigs(q.x) > 9 || Math.abs(lead(q.x)) > 9) return { ok:false, msg:"Up to 9 digits, between a billionth and a billion." };
    }
    if(q.tab === 3 && q.kind === "trunc"){
      if(isZ(q.x) || q.x.s < 0) return { ok:false, msg:"A positive number, please." };
      if(onMark(q.x, q.k)) return { ok:false, msg:"That number has nothing after the level of accuracy to cut off." };
      if(q.k > 0 || q.k < -6) return { ok:false, msg:"Truncate to 0 to 6 decimal places." };
    }
    return { ok:true };
  }

  /* =====================================================================
     STATE AND SETTINGS
     ===================================================================== */
  const S = { set:{ tab:1, kind1:"mix", kind2:"mix", kind3:"mix", pred:true, half:true, dist:true, digit:true, mis:false },
    q:null, R:null, step:0, pr:1, tw:null };
  const save = () => {};
  function setTab(t){ S.set.tab = t; }
  const HIDE = (k, s) => HOOK.hide(k, s);

  /* ---------------- maths as HTML ---------------- */
  const NUM = s => `<span class="num">${s}</span>`;
  const N = x => NUM(decStr(x));
  const UN = u => u ? `<span class="un">${u}</span>` : "";
  const CALC = s => `<span class="calcD">${s.replace("-", MINUS)}</span>`;
  const word2 = n => n === 1 ? "1 significant figure" : `${n} significant figures`;
  const SUPS = n => [...String(n)].map(c => ({ "-":"⁻", "0":"⁰", "1":"¹", "2":"²", "3":"³", "4":"⁴", "5":"⁵", "6":"⁶", "7":"⁷", "8":"⁸", "9":"⁹" })[c]).join("");
  /* scientific notation that keeps the significant figures, even a 0 at the end (0.10 = 1.0 × 10⁻¹) */
  function sciKeep(x, n){
    const r = roundSig(x, n); let f = r.d; while(f.length < n) f += "0";
    const fs = f[0] + (f.length > 1 ? "." + f.slice(1) : "");
    if(lead(r) === 0) return `<span class="num">${fs}</span>`;
    return `<span class="sci"><span class="fN">${fs}</span> × <span class="pN">10<span class="sp">${String(lead(r)).replace("-", MINUS)}</span></span></span>`;
  }
  const money = (x, dp) => "$" + fixStr(x, dp == null ? 2 : dp);
  /* a value from the calculation in tab 3, with its unit */
  function val3(x, R, dp){
    const s = dp == null ? decStr(x) : fixStr(x, dp);
    if(R.money) return "$" + s;
    const u = R.c.second.u || "";
    return s + (u ? " " + u : "");
  }

  /* =====================================================================
     THE STEPS
     ===================================================================== */
  let ST = [], IDX = {}, WL = [];
  const lastStep = () => ST.length - 1;
  function roundSteps(add, q, R, two){
    const lo = fixStr(R.lo, Math.max(0, -R.k)), hi = fixStr(R.hi, Math.max(0, -R.k)), mid = decStr(R.mid), xs = R.xs;
    const lvl = levelText(R.k);
    if(!two) add("line", "On the number line", `The marks are ${unitOf(R.k)} apart: each mark is a possible answer when we round to ${lvl}.`);
    add("zoom", "The level of accuracy", `Rounding to ${two ? word2(q.n) + " is rounding to " : ""}${lvl}. ${xs} is between the marks ${lo} and ${hi}. Zoom in.`,
      { dur:1900, w:[`${N(q.x)} is between ${NUM(lo)} and ${NUM(hi)}`] });
    if(S.set.pred) add("pred", "Predict first", `Which mark is ${xs} nearer, ${lo} or ${hi}? Decide before the next step.`);
    const nb = S.set.pred ? { btn:"Show me" } : {};
    if(S.set.half) add("half", "Halfway", `Halfway between ${lo} and ${hi} is ${mid}. ${xs} is ${R.half ? "exactly at halfway" : R.up ? "past halfway" : "before halfway"}.`,
      Object.assign({ w:[{ note:`halfway: ${mid}` }] }, nb));
    if(S.set.dist) add("near", "Which mark is nearer?", R.half ? `Exactly halfway: it is just as far from both marks. The rule is to round up, to ${hi}.` :
      `${xs} is ${decStr(R.dLo)} from ${lo} and ${decStr(R.dHi)} from ${hi}, so ${R.up ? hi : lo} is nearer.`,
      Object.assign({ w:[{ note:`${decStr(R.dLo)} from ${lo} · ${decStr(R.dHi)} from ${hi}` }] }, S.set.half ? {} : nb));
    const carry = R.carry ? (R.dp > 0 ? ` The 0 at the end stays: it shows the level of accuracy.` : "") : "";
    const w = [`${N(q.x)} <span class="op">≈</span> ${NUM(R.rs)}${UN(two ? "(" + word2(q.n) + ")" : R.c ? R.c.u : "")}`];
    if(two && (lead(R.r) <= -2 || lead(R.r) >= 4)) w.push(`= ${sciKeep(R.r, q.n)}`);
    add("ans", "Round it", `${xs} ≈ ${R.rs}, to ${two ? word2(q.n) : lvl}. The sign ≈ means "approximately equal to": close, not exact.${carry}`,
      Object.assign({ w }, S.set.half || S.set.dist ? {} : nb));
    if(S.set.digit) add("digit", "The digit rule", `The shortcut: look at the digit just after the level of accuracy. It is ${R.half ? "a 5 with nothing after it" : R.dig}: ${R.up ? "5 or more, round up" : "4 or less, round down"}. Same answer, no line needed.`,
      { w:[{ note:`the next digit is ${R.dig}: round ${R.up ? "up" : "down"}` }] });
    if(S.set.mis){
      const dbl = roundAt(roundAt(q.x, R.k - 1), R.k);
      if(!sameD(dbl, R.r) && x2more(q.x, R.k)) add("mis", "The tempting mistake", `Rounding in stages: ${xs} ≈ ${fixStr(roundAt(q.x, R.k - 1), Math.max(0, 1 - R.k))} ≈ ${fixStr(dbl, R.dp)}. Wrong: round once, from the original number. ${xs} is ${R.up ? "past" : "before"} halfway, so it's ${R.rs}.`, { mis:true });
      else if(two && lead(q.x) < 0) add("mis", "The tempting mistake", `Counting the zeros in front as significant figures gives ${fixStr(roundAt(q.x, -q.n), q.n)}: that says almost nothing about the size. The significant figures start at the first digit that isn't 0.`, { mis:true });
      else if(two && R.k > 0) add("mis", "The tempting mistake", `Writing just the significant figures, ${R.r.d.padEnd(q.n, "0")}, loses the size: ${xs} is about ${R.rs}, not ${R.r.d.padEnd(q.n, "0")}. Zeros hold the places.`, { mis:true });
      else if(R.up) add("mis", "The tempting mistake", `Cutting off the digits gives ${lo}, but ${xs} is nearer ${hi}. Cutting off is truncating, not rounding.`, { mis:true });
    }
  }
  /* does the number have digits past the place after the level? (so rounding in stages can go wrong) */
  const x2more = (x, k) => x.e < k - 1;
  function buildSteps(){
    const q = S.q, R = S.R, st = [];
    const add = (id, t, tip, o) => st.push(Object.assign({ id, t, tip:HIDE("tip:" + id, tip), w:[] }, o || {}));
    add("card", "The question", "");
    if(q.tab === 1) roundSteps(add, q, R, false);
    else if(q.tab === 2){
      if(q.kind === "count"){
        const I = R.info, has = c => I.cat.includes(c);
        add("strip", "Every digit", `${I.s} as it is written. Which digits tell us something about the size?`);
        if(has("lead")) add("lead", "Zeros in front", `The zeros before the first digit that isn't 0 only show where the point is: they are not significant.`, { w:[{ note:"zeros in front: not significant" }] });
        if(has("in")) add("in", "Zeros in between", `A 0 between digits that aren't 0 is significant: it was measured.`, { w:[{ note:"zeros in between: significant" }] });
        if(has("trailD")) add("trailD", "Zeros at the end, after the point", `A 0 at the end, after the point, is significant: it says how precisely it was measured (4.50 m is to the nearest centimetre).`, { w:[{ note:"zeros at the end, after the point: significant" }] });
        if(has("trailW")) add("trailW", "Zeros at the end of a whole number", `You can't tell: 4500 could be to the nearest 100, 10 or 1. Scientific notation decides (4.5 × 10³, 4.50 × 10³ or 4.500 × 10³).`, { w:[{ note:"zeros at the end of a whole number: you can't tell" }] });
        const n = I.sure, m = I.maybe;
        add("ans", "Count them", m ? `${I.s} has at least ${word2(n)}: up to ${n + m} if the zeros at the end were measured.` : `${I.s} has ${word2(n)}.`,
          { w:[`${NUM(I.s.replace(/\B(?=(\d{3})+(?!\d))/g, NB))}: ${m ? `${n} to ${n + m}` : n} <span class="un">significant figure${n === 1 && !m ? "" : "s"}</span>`] });
      } else if(q.kind === "units"){
        const U = R.U, s = R.strs, n = R.n;
        add("three", "One measurement, three units", `${s[0]} ${U[0]} = ${s[1]} ${U[1]} = ${s[2]} ${U[2]}: the same ${q.m === "len" ? "length" : q.m === "mass" ? "mass" : "amount"}, three ways.`,
          { w:[`${NUM(s[0])}${UN(U[0])} = ${NUM(s[1])}${UN(U[1])} = ${NUM(s[2])}${UN(U[2])}`] });
        add("sig", "The significant figures", `The same ${n === 1 ? "digit" : n + " digits"}, ${q.v.d.split("").join(", ")}, in all three: they hold the measurement.`);
        add("zeros", "The zeros move", `The zeros change with the unit: they only show where the point is. In ${U[2]} the zeros at the end look significant, but they aren't: write ${sciKeep(R.vals[2], n)} ${U[2]}.`);
        add("ans", "How many?", `${word2(n)}, whatever the unit.`, { w:R.vals.map((v, i) => `${sciKeep(v, n)}${UN(U[i])}`) });
      } else {
        const I = R.info, lz = I.cat.filter(c => c === "lead").length;
        add("count", "Count the significant figures", `Start at the first digit that isn't 0${lz ? ": the zeros in front only show where the point is" : ""}. ${R.xs} has ${word2(sigs(q.x))}.`);
        add("nth", "The level of accuracy", `The ${ORD[q.n]} significant figure is the ${digitAt(q.x, R.k)}, in the ${PLACES[R.k]} place. So rounding to ${word2(q.n)} is rounding to ${levelText(R.k)}.`,
          { w:[`${word2(q.n)}: ${levelText(R.k, true)}`] });
        roundSteps(add, q, R, true);
      }
    } else {
      if(q.kind === "trunc"){
        const lo = R.trs, hi = fixStr(R.hi, -q.k), lvl = levelText(q.k);
        add("zoom", "Between two marks", `${R.xs} is between ${lo} and ${hi}, the marks for ${lvl}.`, { dur:1900 });
        add("trunc", "Truncate: cut the digits off", `Truncating keeps the digits as far as ${levelText(q.k, true)} and drops the rest: ${R.xs} becomes ${lo}. It always lands on the mark below.`,
          { w:[`<span class="wt">truncated</span>${NUM(lo)}`] });
        add("round", "Round: the nearer mark", `${R.xs} is past halfway (${decStr(R.mid)}), so rounding gives ${R.rs}.`, { w:[`<span class="wt">rounded</span>${NUM(R.rs)}`] });
        add("off", "How far off?", `Truncating is ${decStr(R.dLo)} off; rounding is only ${decStr(R.dHi)} off. Rounding is never more than half a mark away; truncating can be almost a whole mark away.`,
          { w:[{ note:`truncated: ${decStr(R.dLo)} off · rounded: ${decStr(R.dHi)} off` }, `${N(q.x)} <span class="op">≈</span> ${NUM(R.rs)}`] });
      } else {
        const c = R.c, f = c.first, s = c.second, fullS = val3(roundSig(R.full, 10), R), endS = val3(R.endAns, R, R.dp), earlyS = val3(R.earlyAns, R, R.dp);
        const lvl = levelText(c.k, true), eq = f.approx || f.pi ? "≈" : "=";
        const v1 = (f.pi ? "π ≈ " : "") + R.v1s + (f.approx ? "…" : "") + (f.u ? " " + f.u : "");
        add("full", "Keep every digit", `${f.pi ? "The calculator's π is " + R.v1s + "…" : `The ${f.name}: ${f.ex} ${eq} ${R.v1s}${f.approx ? "…" : ""}${f.u ? " " + f.u : ""}`}. Keep it all, then ${s.ex(f.pi ? "π" : R.v1s)} = ${fullS}.`,
          { w:[`<span class="wt">every digit</span>${f.pi ? "π" : NUM(f.ex)} ${eq} ${NUM(R.v1s)}${f.approx ? "…" : ""}`, `${NUM(s.ex(f.pi ? "π" : R.v1s))} = ${NUM(fullS)}`] });
        add("end", "Round at the end", `Only the answer is rounded, to ${lvl}: ${fullS} ≈ ${endS}.`, { w:[`≈ ${NUM(endS)}`] });
        add("early", "Round during the calculation", `Round the ${f.name} first, to ${levelText(c.ek, true)}: ${R.v1s}${f.approx ? "…" : ""} ≈ ${R.e1s}. Then ${s.ex(R.e1s)} = ${val3(R.earlyFull, R)} ≈ ${earlyS}.`,
          { w:[`<span class="wt">rounded early</span>${f.pi ? "π" : "the " + f.name} ≈ ${NUM(R.e1s)}`, `${NUM(s.ex(R.e1s))} ≈ ${NUM(earlyS)}`] });
        const offS = R.money ? money(R.off, R.dp) : fixStr(R.off, R.dp) + (s.u ? " " + s.u : "");
        add("off", "How far off?", sameD(R.endAns, R.earlyAns) ? `This time both give the same answer, but rounding early can push it off.` : `Rounding early is ${offS} off. Rounding at the end is as close as ${lvl} allows.`,
          { w:[{ note:`rounding early: ${offS} off` }] });
        add("lesson", "Round only the answer", `Keep every digit in the calculator (or its memory) until the end, and round only the answer: ${endS}.`, { w:[`${NUM(endS)} <span class="un">(rounded at the end)</span>`] });
      }
    }
    ST = st; IDX = {}; ST.forEach((s, i) => { IDX[s.id] = i; });
    WL = [];
    ST.forEach((s, i) => s.w.forEach(h => WL.push(typeof h === "string" ? { h, s:i } : { h:h.note, s:i, cls:"noteL" })));
  }

  /* ---------------- the question card ---------------- */
  const ICO = {
    1:`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M2 16h20M5 13v6M19 13v6M12 14v4"/><circle cx="15" cy="9" r="2.2" fill="currentColor"/><path d="M15 9 19 13"/></svg>`,
    2:`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="7" width="20" height="10" rx="2"/><path d="M7 7v10M12 7v10M17 7v10"/><path d="M4 4h8"/></svg>`,
    3:`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><rect x="5" y="2.5" width="14" height="19" rx="2.5"/><rect x="8" y="5.5" width="8" height="4" rx="1"/><path d="M8.5 13h1M11.5 13h1M14.5 13h1M8.5 16.5h1M11.5 16.5h1M14.5 16.5h1"/></svg>`
  };
  const SHORT = { whole:"Nearest 10, 100…", dp:"Decimal places", nearest:"Nearest whole", half:"Halfway", carry:"It carries", ctx:"Real measurement",
    count:"Count them", big:"Big number", small:"Small number", zeros:"Zeros that count", units:"Three units", early:"During or end?", trunc:"Truncate or round?" };
  function cardParts(){
    const q = S.q, R = S.R, k = q.kind;
    if(q.tab === 1){
      if(R.c) return { t:`Round it ${R.c.ask}`, s:"Which mark is nearer?", slot:R.c.t, word:true, note:`Round ${decStr(q.x)} ${R.c.u} ${R.c.ask}.` };
      return { t:`Round to ${levelText(q.k, true)}`, s:"Which mark is nearer?", slot:N(q.x), note:q.k < 0 ? `That is to the nearest ${PLACES[q.k].replace(/s$/, "")}.` : "Every answer is a mark on the number line." };
    }
    if(q.tab === 2){
      if(k === "count") return { t:"How many significant figures?", s:"Which digits tell us about the size?", slot:NUM(R.info.s.replace(/\B(?=(\d{3})+(?!\d))/g, NB)), note:"Written exactly like this." };
      if(k === "units") return { t:"One measurement, three units", s:"How many significant figures in each?", slot:`${NUM(R.strs[0])} ${R.U[0]}`, note:`Write it in ${R.U[1]} and ${R.U[2]} too.` };
      return { t:`Round to ${word2(q.n)}`, s:"Count from the first digit that isn't 0", slot:N(q.x), note:"Significant figures are the digits that tell us about the size." };
    }
    if(k === "trunc") return { t:`To ${levelText(q.k, true)}: truncate or round?`, s:"Cut the digits off, or the nearer mark?", slot:N(q.x), note:"Which is closer to the real value?" };
    return { t:"Round during, or at the end?", s:"Keep every digit, or round as you go?", slot:R.c.t, word:true, note:`Give the answer to ${levelText(R.c.k, true)}.` };
  }

  /* =====================================================================
     THE BOARD
     A frame is a list of keyed sprites; between steps, sprites with the same key glide, new ones fade in and
     old ones fade out, so Back plays every move in reverse. The camera is a sprite too: zooming keeps the
     number at its place on the screen while the width shrinks at a steady rate.
     ===================================================================== */
  const G = { W:800, H:500, u:16 };
  const COL = { pw:"#1d4ed8", fr:"#c2410c", ans:"#15803d", ink:"#0f172a", muted:"#64748b", soft:"#94a3b8", line:"#334155", est:"#db2777",
    to:"#7c3aed", faint:"#cbd5e1", amber:"#b45309" };
  function layoutBoard(){
    const w = $("boardWrap"), W = Math.max(320, w.clientWidth), H = Math.max(240, w.clientHeight);
    const fz = { s:1, m:1.12, l:1.26 }[$("app").dataset.fsz || "s"] || 1;
    G.W = W; G.H = H; G.u = clamp(Math.min(W / 46, H / 21), 11, 30) * fz;
    G.x0 = Math.max(26, W * .055); G.w = W - 2 * G.x0;
    $("board").setAttribute("viewBox", `0 0 ${W} ${H}`);
  }
  const xOfV = (v, cam) => G.x0 + (v - cam.L) / (cam.R - cam.L) * G.w;

  /* ---------------- text: ^{…} index, [f]…[/] orange, [p]…[/] blue, [g] green, [m] muted, [e] pink, [t] purple, [a] amber ---------------- */
  const esc = s => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  const CC = { f:COL.fr, p:COL.pw, g:COL.ans, m:COL.soft, e:COL.est, t:COL.to, k:COL.ink, a:COL.amber };
  function tsp(src){
    let out = "", i = 0, col = null, up = false, buf = "";
    const emit = (txt, sup) => {
      if(!txt) return;
      const a = col ? ` fill="${CC[col]}"` : "";
      if(sup){ out += `<tspan dy="-.48em" font-size=".66em"${a}>${esc(txt)}</tspan>`; up = true; }
      else { out += `<tspan${up ? ` dy=".317em"` : ""}${a}>${esc(txt)}</tspan>`; up = false; }
    };
    while(i < src.length){
      const c = src[i];
      if(c === "^" && src[i + 1] === "{"){ emit(buf, false); buf = ""; const j = src.indexOf("}", i); emit(src.slice(i + 2, j), true); i = j + 1; continue; }
      if(c === "[" && /^\[[fpgmetka]\]/.test(src.slice(i, i + 3))){ emit(buf, false); buf = ""; col = src[i + 1]; i += 3; continue; }
      if(c === "[" && src.slice(i, i + 3) === "[/]"){ emit(buf, false); buf = ""; col = null; i += 3; continue; }
      buf += c; i++;
    }
    emit(buf, false);
    if(up) out += `<tspan dy=".317em"></tspan>`;
    return out;
  }
  const visLen = s => String(s).replace(/\^\{([^}]*)\}/g, (m, a) => "x".repeat(Math.ceil(a.length * .66))).replace(/\[[fpgmetka/]\]/g, "").length;

  /* ---------------- sprites and blending ---------------- */
  const NUMK = ["x", "y", "x1", "y1", "x2", "y2", "ex", "ex1", "ex2", "w", "h", "r", "o", "fs", "sw", "s", "cs", "lift"];
  function blendCam(a, b, e){
    const wa = a.R - a.L, wb = b.R - b.L;
    if(b.ax == null || Math.abs(Math.log(wa / wb)) < .05) return { t:"cam", k:"cam", L:lerp(a.L, b.L, e), R:lerp(a.R, b.R, e), ax:b.ax };
    const fa = (b.ax - a.L) / wa, fb = (b.ax - b.L) / wb, w = Math.exp(lerp(Math.log(wa), Math.log(wb), e)), f = lerp(fa, fb, e);
    return { t:"cam", k:"cam", L:b.ax - f * w, R:b.ax - f * w + w, ax:b.ax };
  }
  function blend(A, B, e, live){
    const out = [], mapA = new Map(), mapB = new Map();
    A.forEach(s => mapA.set(s.k, s)); B.forEach(s => mapB.set(s.k, s));
    const fin = seg(e, .38, 1), fout = 1 - seg(e, 0, .45);
    A.forEach(a => { if(!mapB.has(a.k)) out.push(Object.assign({}, a, { o:(a.o == null ? 1 : a.o) * fout })); });
    B.forEach(b => {
      const a = mapA.get(b.k);
      if(!a){ out.push(Object.assign({}, b, { o:(b.o == null ? 1 : b.o) * fin })); return; }
      if(b.t === "cam"){ out.push(blendCam(a, b, e)); return; }
      if(live){ out.push(b); return; }
      const m = Object.assign({}, b);
      NUMK.forEach(p => { if(typeof a[p] === "number" && typeof b[p] === "number") m[p] = lerp(a[p], b[p], e); });
      if(a.o == null && typeof b.o === "number") m.o = lerp(1, b.o, e);
      if(typeof a.o === "number" && b.o == null) m.o = lerp(a.o, 1, e);
      if(a.h !== b.h && typeof b.h === "string"){ m.h2 = a.h; m.mix = e; }
      if(b.t === "strip" && a.t === "strip"){ m.a = a; m.mix = e; }
      out.push(m);
    });
    return out;
  }
  const atS = (k, id) => IDX[id] != null && k >= IDX[id];
  function sceneAt(k, pr){
    const q = S.q;
    if(!q) return [];
    return q.tab === 1 ? sceneRound(k, pr, false) : q.tab === 2 ? (q.kind === "count" ? sceneCount(k) : q.kind === "units" ? sceneUnits(k) : sceneRound(k, pr, true)) :
      q.kind === "trunc" ? sceneTrunc(k) : sceneEarly(k);
  }
  function frame(){
    const k = S.step, cur = ST[k] || {};
    const B = sceneAt(k, cur.live ? S.pr : 1);
    if(k === 0 || S.pr >= 1) return B;
    return blend(sceneAt(k - 1, 1), B, ease(S.pr), !!cur.live);
  }

  /* ---------------- drawing ---------------- */
  function oneText(x, y, h, fs, a, cls, c, op, wt){
    return `<text x="${x.toFixed(1)}" y="${y.toFixed(1)}" font-size="${fs.toFixed(1)}" text-anchor="${a}" class="${cls}" fill="${c}"${wt ? ` font-weight="${wt}"` : ""} opacity="${op.toFixed(3)}">${tsp(h)}</text>`;
  }
  function renderSprite(s, cam){
    const o = s.o == null ? 1 : s.o;
    if(o <= .003) return "";
    let xx = s.ex != null ? xOfV(s.ex, cam) : (s.x || 0);
    switch(s.t){
      case "ln": {
        const x1 = s.ex1 != null ? xOfV(s.ex1, cam) : s.x1, x2 = s.ex2 != null ? xOfV(s.ex2, cam) : s.x2;
        return `<line x1="${x1.toFixed(1)}" y1="${s.y1.toFixed(1)}" x2="${x2.toFixed(1)}" y2="${s.y2.toFixed(1)}" stroke="${s.c || COL.line}" stroke-width="${(s.sw || 2).toFixed(2)}" stroke-linecap="round"${s.dash ? ` stroke-dasharray="${s.dash}"` : ""} opacity="${o.toFixed(3)}"/>`;
      }
      case "ci": return `<circle cx="${xx.toFixed(1)}" cy="${s.y.toFixed(1)}" r="${s.r.toFixed(1)}" fill="${s.c || "none"}"${s.sc ? ` stroke="${s.sc}" stroke-width="${s.sw || 2}"` : ""} opacity="${o.toFixed(3)}"/>`;
      case "tx": {
        const a = s.a || "middle", cls = s.cls || "mt";
        let fs = s.fs || G.u;
        if(s.fit) fs = Math.min(fs, (G.W - 12) / (visLen(s.h) * (cls === "ui" ? .58 : .55)));
        if(a === "middle"){ const hw = visLen(s.h) * fs * (cls === "ui" ? .3 : .28); xx = clamp(xx, hw + 4, G.W - hw - 4); }
        if(s.h2 != null && s.mix != null && s.mix < 1) return oneText(xx, s.y, s.h2, fs, a, cls, s.c || COL.ink, o * (1 - seg(s.mix, 0, .5)), s.wt) + oneText(xx, s.y, s.h, fs, a, cls, s.c || COL.ink, o * seg(s.mix, .5, 1), s.wt);
        return oneText(xx, s.y, s.h, fs, a, cls, s.c || COL.ink, o, s.wt);
      }
      case "pt": {
        /* a point on the line: a dot, a stem and a label above (or below) */
        const u = G.u, up = s.below ? -1 : 1, top = s.y - up * (s.lift || u * 2.2), c = s.c || COL.fr;
        let h = `<g opacity="${o.toFixed(3)}">`;
        h += `<line x1="${xx.toFixed(1)}" y1="${(s.y - up * u * .4).toFixed(1)}" x2="${xx.toFixed(1)}" y2="${(top + up * u * .5).toFixed(1)}" stroke="${c}" stroke-width="1.6"${s.dash ? ` stroke-dasharray="${s.dash}"` : ""}/>`;
        h += `<circle cx="${xx.toFixed(1)}" cy="${s.y.toFixed(1)}" r="${(u * (s.r || .36)).toFixed(1)}" fill="${s.hollow ? "#fff" : c}" stroke="${c}" stroke-width="2"/>`;
        const fs = s.fs || u * 1.15, hw = visLen(s.h || "") * fs * .28, sd = s.side || 0;
        const an = sd < 0 ? "end" : sd > 0 ? "start" : "middle", lx = sd ? xx + sd * u * .35 : clamp(xx, hw + 4, G.W - hw - 4);
        if(s.h) h += (s.h2 != null && s.mix != null && s.mix < 1 && s.h2 !== s.h) ?
          oneText(lx, top + (up < 0 ? fs * .8 : 0), s.h2, fs, an, "mt", COL.ink, 1 - seg(s.mix, 0, .5)) + oneText(lx, top + (up < 0 ? fs * .8 : 0), s.h, fs, an, "mt", COL.ink, seg(s.mix, .5, 1)) :
          oneText(lx, top + (up < 0 ? fs * .8 : 0), s.h, fs, an, "mt", COL.ink, 1);
        if(s.lab){ const fl = u * .78, lw = s.lab.length * fl * .3, ly = top - up * fs * 1.05 + (up < 0 ? fs * .8 + fl * .9 : 0); h += oneText(sd ? lx : clamp(xx, lw + 4, G.W - lw - 4), ly, s.lab, fl, an, "ui", c, 1); }
        return h + `</g>`;
      }
      case "dim": {
        /* a distance: a line with end ticks between two values, its size written under it */
        const x1 = xOfV(s.ex1, cam), x2 = xOfV(s.ex2, cam), y = s.y, c = s.c || COL.muted, t = G.u * .45;
        let h = `<g opacity="${o.toFixed(3)}" stroke="${c}" stroke-width="2" stroke-linecap="round">`;
        h += `<line x1="${x1.toFixed(1)}" y1="${y}" x2="${x2.toFixed(1)}" y2="${y}"/><line x1="${x1.toFixed(1)}" y1="${y - t}" x2="${x1.toFixed(1)}" y2="${y + t}"/><line x1="${x2.toFixed(1)}" y1="${y - t}" x2="${x2.toFixed(1)}" y2="${y + t}"/></g>`;
        if(s.h && Math.abs(x2 - x1) > G.u * .6) h += oneText((x1 + x2) / 2, y + G.u * 1.25, s.h, G.u * .95, "middle", "mt", c, o);
        return h;
      }
      case "nl": return drawNL(s, cam, o);
      case "strip": return drawStrip(s, o);
      case "calc": {
        const fs = s.fs || G.u * 1.3, w = (s.h.length * .62 + 1.6) * fs, h = fs * 1.9;
        return `<g opacity="${o.toFixed(3)}"><rect x="${(xx - w / 2).toFixed(1)}" y="${(s.y - h / 2).toFixed(1)}" width="${w.toFixed(1)}" height="${h.toFixed(1)}" rx="${(fs * .3).toFixed(1)}" fill="#1e293b"/>` +
          `<rect x="${(xx - w / 2 + fs * .25).toFixed(1)}" y="${(s.y - h / 2 + fs * .25).toFixed(1)}" width="${(w - fs * .5).toFixed(1)}" height="${(h - fs * .5).toFixed(1)}" rx="${(fs * .18).toFixed(1)}" fill="#cbd5c0"/>` +
          `<text x="${(xx + w / 2 - fs * .55).toFixed(1)}" y="${(s.y + fs * .36).toFixed(1)}" font-size="${fs.toFixed(1)}" text-anchor="end" font-family="ui-monospace,SFMono-Regular,Menlo,Consolas,monospace" font-weight="700" fill="#0f172a">${esc(s.h)}</text></g>`;
      }
    }
    return "";
  }
  /* the number line: a tick at every power-of-ten step that is far enough apart to see, fading in as the camera zooms */
  const tickStr = (i, t) => fixStr(mkD(i < 0 ? -1 : 1, String(Math.abs(i)), t), Math.max(0, -t));
  function drawNL(s, cam, o){
    const y = s.y, u = G.u, w = cam.R - cam.L, ppu = G.w / w;
    let h = `<g opacity="${o.toFixed(3)}">`;
    h += `<line x1="${G.x0 - u * .6}" y1="${y}" x2="${G.x0 + G.w + u * .6}" y2="${y}" stroke="${COL.line}" stroke-width="2.2" stroke-linecap="round"/>`;
    h += `<path d="M${G.x0 + G.w + u * .6 - 1} ${y - 6} l8 6 -8 6" fill="none" stroke="${COL.line}" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>`;
    const tTop = Math.ceil(Math.log10(w)) + 1;
    let t = tTop;
    const drawn = [];
    for(; t > tTop - 8; t--){
      const step = Math.pow(10, t), sp = step * ppu;
      if(sp < 6) break;
      const a = clamp((sp - 6) / 14, 0, 1), th = clamp(sp / 9, 4, 15);
      const i0 = Math.ceil(cam.L / step - 1e-9), i1 = Math.floor(cam.R / step + 1e-9);
      if(i1 - i0 > 400) continue;
      const fsl = u * .8, showLab = s.labels !== false;
      for(let i = i0; i <= i1; i++){
        if(drawn.length && i % 10 === 0) continue;   /* drawn already at a bigger step */
        const v = i * step, x = G.x0 + (v - cam.L) * ppu;
        h += `<line x1="${x.toFixed(1)}" y1="${(y - th).toFixed(1)}" x2="${x.toFixed(1)}" y2="${(y + th).toFixed(1)}" stroke="${COL.line}" stroke-width="${sp > 60 ? 2 : 1.4}" opacity="${a.toFixed(3)}"/>`;
        if(showLab){
          const str = tickStr(i, t), lw = str.length * fsl * .56;
          const la = clamp((sp - lw - 3) / 12, 0, 1) * a;
          if(la > .02 && !(s.skip || []).some(hv => Math.abs(hv - v) < step * 1e-6)) h += `<text x="${x.toFixed(1)}" y="${(y + th + fsl * 1.15).toFixed(1)}" font-size="${fsl.toFixed(1)}" text-anchor="middle" class="mt" fill="${COL.line}" opacity="${la.toFixed(3)}">${esc(str)}</text>`;
        }
      }
      drawn.push(t);
    }
    return h + `</g>`;
  }
  /* a strip of digit tiles: fill and ink per tile, a ring, a number over a tile, brackets under groups */
  function stripGeom(s){
    const cs = s.cs, ws = s.chars.map(c => c === "." ? cs * .42 : cs);
    const tot = ws.reduce((a, b) => a + b, 0);
    let x0 = s.ai != null ? s.ax - ws.slice(0, s.ai).reduce((a, b) => a + b, 0) - ws[s.ai] / 2 : s.x - tot / 2;
    const xs = []; ws.forEach(w => { xs.push(x0 + w / 2); x0 += w; });
    return { xs, ws, tot };
  }
  function drawStrip(s, o){
    const g = stripGeom(s), cs = s.cs, y = s.y, u = G.u;
    const A = s.a && s.mix != null && s.mix < 1 ? s.a : null, e = A ? s.mix : 1;
    let h = `<g opacity="${o.toFixed(3)}">`;
    s.chars.forEach((c, i) => {
      const x = g.xs[i], w = g.ws[i];
      if(c === "."){ h += `<circle cx="${x.toFixed(1)}" cy="${(y + cs * .3).toFixed(1)}" r="${(cs * .07).toFixed(1)}" fill="${COL.ink}"/>`; return; }
      const fill = s.fill[i] || "#fff", ink = s.ink[i] || COL.ink;
      h += `<rect x="${(x - w * .44).toFixed(1)}" y="${(y - cs * .55).toFixed(1)}" width="${(w * .88).toFixed(1)}" height="${(cs * 1.1).toFixed(1)}" rx="${(cs * .14).toFixed(1)}" fill="${fill}" stroke="${s.ring && s.ring[i] ? s.ring[i] : COL.faint}" stroke-width="${s.ring && s.ring[i] ? 3 : 1.3}"/>`;
      h += `<text x="${x.toFixed(1)}" y="${(y + cs * .3).toFixed(1)}" font-size="${(cs * .78).toFixed(1)}" text-anchor="middle" class="mt" fill="${ink}" font-weight="700">${esc(c)}</text>`;
      if(s.nums && s.nums[i]) h += `<text x="${x.toFixed(1)}" y="${(y - cs * .78).toFixed(1)}" font-size="${(cs * .36).toFixed(1)}" text-anchor="middle" class="ui" fill="${COL.pw}">${esc(s.nums[i])}</text>`;
    });
    (s.under || []).forEach(b => {
      const x1 = g.xs[b.i0] - g.ws[b.i0] * .42, x2 = g.xs[b.i1] + g.ws[b.i1] * .42, yb = y + cs * .78;
      h += `<path d="M${x1.toFixed(1)} ${yb.toFixed(1)} v${(cs * .18).toFixed(1)} H${x2.toFixed(1)} v${(-cs * .18).toFixed(1)}" fill="none" stroke="${b.c}" stroke-width="2" stroke-linejoin="round"/>`;
      const lines = String(b.lab || "").split("\n"), fl = Math.min(u * .78, cs * .34);
      lines.forEach((ln, j) => {
        const lw = ln.length * fl * .3, cx = clamp((x1 + x2) / 2, lw + 4, G.W - lw - 4);
        h += `<text x="${cx.toFixed(1)}" y="${(yb + cs * .18 + fl * (1.25 + 1.15 * j)).toFixed(1)}" font-size="${fl.toFixed(1)}" text-anchor="middle" class="ui" fill="${b.c}">${esc(ln)}</text>`;
      });
    });
    if(s.unit) h += `<text x="${(g.xs[g.xs.length - 1] + g.ws[g.ws.length - 1] / 2 + cs * .3).toFixed(1)}" y="${(y + cs * .28).toFixed(1)}" font-size="${(cs * .6).toFixed(1)}" text-anchor="start" class="ui" fill="${COL.muted}">${esc(s.unit)}</text>`;
    return h + `</g>`;
  }
  let lastSvg = "";
  function renderBoard(){
    const sp = frame(), cam = sp.find(s => s.t === "cam") || { L:0, R:10 };
    let h = "";
    sp.forEach(s => { if(s.t !== "cam") h += renderSprite(s, cam); });
    if(h !== lastSvg){ $("board").innerHTML = h; lastSvg = h; }
    G.cam = cam;
  }

  /* =====================================================================
     SCENES
     ===================================================================== */
  /* the number written out with each digit coloured: kept (blue), the deciding digit (orange), dropped (grey) */
  function digitsT(x, k, stage){
    const s = decStr(x, false), dot = s.indexOf("."), ipLen = dot < 0 ? s.length : dot;
    let out = "", grp = ipLen > 4;
    for(let i = 0; i < s.length; i++){
      const c = s[i];
      if(c === "."){ out += "."; continue; }
      const place = i < ipLen ? ipLen - 1 - i : dot - i;
      const col = stage === 0 ? "" : place >= k ? "p" : place === k - 1 && stage >= 2 ? "f" : "m";
      out += (col ? `[${col}]${c}[/]` : c);
      if(grp && i < ipLen - 1 && (ipLen - 1 - i) % 3 === 0) out += NB;
    }
    return out;
  }
  function camFor(R, zoom){
    const u = Math.pow(10, R.k), lo = toF(R.lo), xf = R.xf;
    if(zoom) return { t:"cam", k:"cam", L:lo - .32 * u, R:lo + 1.32 * u, ax:xf };
    const L = Math.floor(xf / u - 6.2) * u;
    return { t:"cam", k:"cam", L:L - .5 * u, R:L + 12.5 * u, ax:xf };
  }
  function sceneRound(k, pr, two){
    const q = S.q, R = S.R, out = [], at = id => atS(k, id), u = G.u, id = ST[k] ? ST[k].id : "card";
    const yl = G.H * (two ? .64 : .6), loF = toF(R.lo), hiF = toF(R.hi), midF = toF(R.mid);
    const zoomed = at("zoom");
    out.push(camFor(R, zoomed));
    const showLine = two ? at("nth") : at("line");
    out.push({ t:"nl", k:"nl", y:yl, o:showLine ? 1 : 0, labels:!zoomed, skip:[] });
    /* the number at the top (tab 1), or its digit tiles (tab 2) */
    const stage = at("digit") ? 2 : zoomed ? 1 : 0;
    if(!two){
      const top = digitsT(q.x, R.k, stage) + (at("ans") ? `  ≈  [g]${R.rs}[/]` : "");
      out.push({ t:"tx", k:"top", fit:true, x:G.W / 2, y:G.H * .17, fs:u * 2.2, h:top });
      if(R.c && !at("ans")) out.push({ t:"tx", k:"ctxu", x:G.W / 2, y:G.H * .17 + u * 1.7, fs:u * .95, h:`${R.c.u}, ${R.c.ask}`, cls:"ui", c:COL.muted });
      else if(at("line")) out.push({ t:"tx", k:"ctxu", x:G.W / 2, y:G.H * .17 + u * 1.7, fs:u * .95, h:at("ans") ? `to ${R.lvl}` : `to ${R.lvl}`, cls:"ui", c:COL.muted });
    } else out.push(stripFor(q, R, k));
    if(showLine){
      const lo = fixStr(R.lo, Math.max(0, -R.k)), hi = fixStr(R.hi, Math.max(0, -R.k));
      out.push({ t:"pt", k:"x", ex:R.xf, y:yl, c:COL.fr, h:R.xs, lift:u * 2.6, fs:u * 1.2 });
      if(zoomed){
        out.push({ t:"tx", k:"lo", ex:loF, y:yl + u * 2.4, fs:u * 1.35, h:lo, c:COL.pw });
        out.push({ t:"tx", k:"hi", ex:hiF, y:yl + u * 2.4, fs:u * 1.35, h:hi, c:COL.pw });
        out.push({ t:"ln", k:"loT", ex1:loF, ex2:loF, y1:yl - u * .9, y2:yl + u * .9, c:COL.pw, sw:3.2 });
        out.push({ t:"ln", k:"hiT", ex1:hiF, ex2:hiF, y1:yl - u * .9, y2:yl + u * .9, c:COL.pw, sw:3.2 });
      }
      if(at("pred") && !at("half") && !at("near") && !at("ans")) out.push({ t:"tx", k:"pq", ex:midF, y:yl - u * 4.6, fs:u * 1.05, h:`${lo} or ${hi}?`, cls:"ui", c:COL.to });
      if(at("half")){
        out.push({ t:"ln", k:"mid", ex1:midF, ex2:midF, y1:yl - u * 1.4, y2:yl + u * 1.4, c:COL.to, sw:2, dash:"5 4" });
        out.push({ t:"tx", k:"midL", ex:midF, y:yl + u * 2.4, fs:u * .9, h:`halfway ${decStr(R.mid)}`, cls:"ui", c:COL.to });
      }
      if(at("near")){
        const nearUp = R.up;
        out.push({ t:"dim", k:"dLo", ex1:loF, ex2:R.xf, y:yl + u * 4.3, h:decStr(R.dLo), c:nearUp ? COL.soft : COL.ans });
        out.push({ t:"dim", k:"dHi", ex1:R.xf, ex2:hiF, y:yl + u * 4.3, h:decStr(R.dHi), c:nearUp ? COL.ans : COL.soft });
      }
      if(at("ans")){
        const rF = toF(R.r);
        out.push({ t:"pt", k:"r", ex:rF, y:yl, c:COL.ans, h:`≈ ${R.rs}`, lift:u * 5.1, fs:u * 1.25, r:.42 });
      }
      if(at("mis")) out.push({ t:"tx", k:"mis", x:G.W / 2, y:G.H * .97, fs:u * .9, h:"[e]Careful: round once, from the original number[/]", cls:"ui" });
    }
    return out;
  }
  /* tab 2's digit tiles while rounding to significant figures */
  function stripFor(q, R, k){
    const at = id => atS(k, id), I = R.info, cs = Math.min(G.u * 2.6, G.W * .8 / Math.max(5, I.ch.length));
    const s = { t:"strip", k:"strip", chars:I.ch, x:G.W / 2, y:G.H * .19, cs, fill:[], ink:[], ring:[], nums:[], under:[] };
    let n = 0;
    const s0 = decStr(q.x, false), dot = s0.indexOf("."), ipLen = dot < 0 ? s0.length : dot;
    I.ch.forEach((c, i) => {
      if(c === ".") return;
      const place = i < ipLen ? ipLen - 1 - i : dot - i;
      const sig = I.cat[i] !== "lead";
      if(sig) n++;
      if(at("count")){
        if(sig){ s.fill[i] = "#eff6ff"; s.ink[i] = COL.pw; s.nums[i] = String(n); }
        else s.ink[i] = COL.soft;
      }
      if(at("nth") && place === R.k) s.ring[i] = COL.pw;
      if(at("zoom")){
        if(place < R.k){ s.fill[i] = "#fff"; s.ink[i] = place === R.k - 1 && at("digit") ? COL.fr : COL.soft; if(place === R.k - 1 && at("digit")) s.ring[i] = COL.fr; }
      }
    });
    const leadIdx = I.cat.map((c, i) => c === "lead" ? i : -1).filter(i => i >= 0);
    if(at("count") && leadIdx.length) s.under.push({ i0:leadIdx[0], i1:leadIdx[leadIdx.length - 1], lab:"only show\nwhere the point is", c:COL.soft });
    if(at("nth")){ const ii = I.ch.findIndex((c, i) => c !== "." && (i < ipLen ? ipLen - 1 - i : dot - i) === R.k); if(ii >= 0) s.under.push({ i0:ii, i1:ii, lab:PLACES[R.k], c:COL.pw }); }
    if(at("zoom") && s.under.length > 1) s.under = s.under.slice(1);
    return s;
  }
  /* tab 2: how many significant figures in a number as it is written */
  const CATC = { lead:COL.soft, in:COL.pw, trailD:COL.ans, trailW:COL.amber };
  const CATL = { lead:"only show\nwhere the point is", in:"between:\nsignificant", trailD:"after the point:\nsignificant", trailW:"can't tell" };
  function sceneCount(k){
    const q = S.q, R = S.R, I = R.info, at = id => atS(k, id), u = G.u;
    const cs = Math.min(u * 3.2, G.W * .84 / Math.max(5, I.ch.length));
    const s = { t:"strip", k:"strip", chars:I.ch, x:G.W / 2, y:G.H * .42, cs, fill:[], ink:[], ring:[], nums:[], under:[] };
    const shown = c => (c === "lead" && at("lead")) || (c === "in" && at("in")) || (c === "trailD" && at("trailD")) || (c === "trailW" && at("trailW"));
    let n = 0;
    I.ch.forEach((c, i) => {
      if(c === ".") return;
      const cat = I.cat[i];
      if(cat === "sig"){ if(at("strip")){ s.fill[i] = "#eff6ff"; s.ink[i] = COL.pw; } }
      else if(shown(cat)){ s.ink[i] = CATC[cat]; if(cat !== "lead") s.fill[i] = cat === "trailW" ? "#fffbeb" : cat === "trailD" ? "#f0fdf4" : "#eff6ff"; }
      if(at("ans") && (cat === "sig" || cat === "in" || cat === "trailD")){ n++; s.nums[i] = String(n); }
    });
    /* brackets under each run of zeros, once its step has come */
    let i = 0;
    while(i < I.ch.length){
      const cat = I.cat[i];
      if(cat === "lead" || ((cat === "in" || cat === "trailD" || cat === "trailW") && I.ch[i] === "0")){
        if(!shown(cat)){ i++; continue; }
        let j = i; while(j + 1 < I.ch.length && (I.cat[j + 1] === cat || I.ch[j + 1] === ".") && (I.ch[j + 1] === "0" || I.ch[j + 1] === ".")) j++;
        while(I.ch[j] === ".") j--;
        let i0 = i; while(I.ch[i0] === ".") i0++;
        s.under.push({ i0, i1:j, lab:CATL[cat], c:CATC[cat] });
        i = j + 1;
      } else i++;
    }
    const out = [{ t:"cam", k:"cam", L:0, R:1 }, s];
    if(at("ans")){
      const m = I.maybe;
      out.push({ t:"tx", k:"ans", x:G.W / 2, y:G.H * .84, fs:u * 1.6, h:m ? `[g]${I.sure}[/] significant figures, up to [a]${I.sure + m}[/]` : `[g]${I.sure}[/] significant figure${I.sure === 1 ? "" : "s"}`, cls:"ui" });
    }
    return out;
  }
  /* tab 2: one measurement in three units, the significant figures lined up */
  function sceneUnits(k){
    const q = S.q, R = S.R, at = id => atS(k, id), u = G.u;
    const longest = Math.max(...R.infos.map(I => I.ch.length));
    const cs = Math.min(u * 2.3, G.W * .62 / Math.max(5, longest));
    const out = [{ t:"cam", k:"cam", L:0, R:1 }];
    R.infos.forEach((I, j) => {
      const first = I.cat.indexOf("sig");
      const s = { t:"strip", k:"st" + j, chars:I.ch, ai:first, ax:G.W * .46, y:G.H * (.2 + .23 * j), cs, fill:[], ink:[], ring:[], nums:[], under:[], unit:R.U[j] };
      let n = 0;
      I.ch.forEach((c, i) => {
        if(c === ".") return;
        const cat = I.cat[i];
        if(at("sig") && (cat === "sig" || cat === "in")){ s.fill[i] = "#eff6ff"; s.ink[i] = COL.pw; n++; s.nums[i] = String(n); }
        else if(at("zeros") && c === "0") s.ink[i] = COL.soft;
      });
      if(at("zeros")){
        const z = I.ch.map((c, i) => (I.cat[i] === "lead" || I.cat[i] === "trailW") ? i : -1).filter(i => i >= 0);
        if(z.length) s.under.push({ i0:z[0], i1:z[z.length - 1], lab:"only place the point", c:COL.soft });
      }
      out.push(Object.assign(s, { o:at("three") || j === 0 ? 1 : 0 }));
    });
    return out;
  }
  /* tab 3: truncate or round */
  function sceneTrunc(k){
    const q = S.q, R = S.R, out = [], at = id => atS(k, id), u = G.u;
    const yl = G.H * .58, loF = toF(R.lo), hiF = toF(R.hi), midF = toF(R.mid);
    out.push(camFor(R, at("zoom")));
    out.push({ t:"nl", k:"nl", y:yl, o:1, labels:!at("zoom") });
    out.push({ t:"tx", k:"top", fit:true, x:G.W / 2, y:G.H * .16, fs:u * 2.1, h:digitsT(q.x, q.k, at("zoom") ? 1 : 0) });
    out.push({ t:"tx", k:"lvl", x:G.W / 2, y:G.H * .16 + u * 1.7, fs:u * .95, h:`to ${levelText(q.k, true)}`, cls:"ui", c:COL.muted });
    out.push({ t:"pt", k:"x", ex:R.xf, y:yl, c:COL.fr, h:R.xs, lift:u * 2.6, fs:u * 1.2 });
    if(at("zoom")){
      out.push({ t:"tx", k:"lo", ex:loF, y:yl + u * 2.4, fs:u * 1.35, h:R.trs, c:COL.pw });
      out.push({ t:"tx", k:"hi", ex:hiF, y:yl + u * 2.4, fs:u * 1.35, h:fixStr(R.hi, -q.k), c:COL.pw });
      out.push({ t:"ln", k:"loT", ex1:loF, ex2:loF, y1:yl - u * .9, y2:yl + u * .9, c:COL.pw, sw:3.2 });
      out.push({ t:"ln", k:"hiT", ex1:hiF, ex2:hiF, y1:yl - u * .9, y2:yl + u * .9, c:COL.pw, sw:3.2 });
    }
    if(at("trunc")) out.push({ t:"pt", k:"tr", ex:loF, y:yl, c:COL.est, h:R.trs, lab:"truncated", lift:u * 5.2, fs:u * 1.2 });
    if(at("round")){
      out.push({ t:"ln", k:"mid", ex1:midF, ex2:midF, y1:yl - u * 1.4, y2:yl + u * 1.4, c:COL.to, sw:2, dash:"5 4" });
      out.push({ t:"pt", k:"rd", ex:hiF, y:yl, c:COL.ans, h:R.rs, lab:"rounded", lift:u * 5.2, fs:u * 1.2 });
    }
    if(at("off")){
      out.push({ t:"dim", k:"dTr", ex1:loF, ex2:R.xf, y:yl + u * 4.3, h:decStr(R.dLo), c:COL.est });
      out.push({ t:"dim", k:"dRd", ex1:R.xf, ex2:hiF, y:yl + u * 4.3, h:decStr(R.dHi), c:COL.ans });
    }
    return out;
  }
  /* tab 3: round during the calculation, or at the end */
  function sceneEarly(k){
    const q = S.q, R = S.R, out = [], at = id => atS(k, id), u = G.u, c = R.c;
    const fF = toF(R.full), eF = toF(R.endAns), rF = toF(R.earlyAns);
    const lo = Math.min(fF, eF, rF), hi = Math.max(fF, eF, rF), unit = Math.pow(10, c.k);
    const span = Math.max(hi - lo, unit * 2), mid = (lo + hi) / 2;
    const cam = at("early") ? { t:"cam", k:"cam", L:mid - span * .85, R:mid + span * .85, ax:fF } : { t:"cam", k:"cam", L:fF - unit * 1.6, R:fF + unit * 1.6, ax:fF };
    out.push(cam);
    const yl = G.H * .66;
    out.push({ t:"nl", k:"nl", y:yl, o:at("full") ? 1 : 0, labels:true });
    const fullS = val3(roundSig(R.full, 10), R), endS = val3(R.endAns, R, R.dp), earlyS = val3(R.earlyAns, R, R.dp);
    const f = c.first, sx = c.second;
    if(at("full")) out.push({ t:"tx", k:"l1", fit:true, x:G.W / 2, y:G.H * .13, fs:u * 1.15, h:`[k]Keep every digit:[/]  ${sx.ex(f.pi ? "π" : R.v1s + (f.approx ? "…" : ""))} = ${fullS}${at("end") ? `  ≈  [g]${endS}[/]` : ""}`, cls:"ui" });
    if(at("early")) out.push({ t:"tx", k:"l2", fit:true, x:G.W / 2, y:G.H * .13 + u * 2.1, fs:u * 1.15, h:`[e]Round early:[/]  ${f.pi ? "π" : "the " + f.name} ≈ ${R.e1s},  ${sx.ex(R.e1s)} ≈ [e]${earlyS}[/]`, cls:"ui" });
    const sdE = at("end") ? (eF <= fF ? -1 : 1) : 0;
    if(at("full")) out.push({ t:"pt", k:"full", ex:fF, y:yl, c:COL.ink, h:at("early") ? "" : fullS, lab:at("early") ? "" : "every digit", lift:u * 2.6, fs:u * 1.05, r:.3, side:-sdE });
    if(at("end")) out.push({ t:"pt", k:"end", ex:eF, y:yl, c:COL.ans, h:endS, lab:"rounded at the end", lift:u * (at("early") ? 2.6 : 5.4), fs:u * 1.1, side:at("early") ? 0 : sdE });
    if(at("early")) out.push({ t:"pt", k:"ear", ex:rF, y:yl, c:COL.est, h:earlyS, lab:"rounded early", lift:u * 2.2, fs:u * 1.1, below:true });
    if(at("off") && !sameD(R.endAns, R.earlyAns)){
      const offS = R.money ? money(R.off, R.dp) : fixStr(R.off, R.dp) + (sx.u ? " " + sx.u : "");
      out.push({ t:"dim", k:"off", ex1:Math.min(eF, rF), ex2:Math.max(eF, rF), y:yl - u * 1.2, h:"", c:COL.est });
      out.push({ t:"tx", k:"offL", ex:(eF + rF) / 2, y:G.H * .13 + u * 4.3, fs:u * 1.2, h:`[e]${offS} off[/]`, cls:"ui" });
    }
    if(at("full") && !at("early")) out.push({ t:"calc", k:"calc", x:G.W - u * 8, y:G.H * .9, fs:u * 1.1, h:decStr(roundSig(R.full, 10), false) });
    return out;
  }
  return {
      reset(){ lastSvg = ""; },
      get $(){ return $; },
      get CALC(){ return CALC; },
      get CATC(){ return CATC; },
      get CATL(){ return CATL; },
      get CC(){ return CC; },
      get COL(){ return COL; },
      get CTX1(){ return CTX1; },
      get CTX3(){ return CTX3; },
      get D(){ return D; },
      get DEFQ(){ return DEFQ; },
      get G(){ return G; },
      get HIDE(){ return HIDE; },
      get ICO(){ return ICO; },
      get IDX(){ return IDX; },
      get KINDS(){ return KINDS; },
      get MINUS(){ return MINUS; },
      get N(){ return N; },
      get NB(){ return NB; },
      get NUM(){ return NUM; },
      get NUMK(){ return NUMK; },
      get ORD(){ return ORD; },
      get P10N(){ return P10N; },
      get PLACE(){ return PLACE; },
      get PLACES(){ return PLACES; },
      get S(){ return S; },
      get SHORT(){ return SHORT; },
      get ST(){ return ST; },
      get SUP(){ return SUP; },
      get SUPS(){ return SUPS; },
      get UN(){ return UN; },
      get UNITS3(){ return UNITS3; },
      get WL(){ return WL; },
      get WORD(){ return WORD; },
      get absD(){ return absD; },
      get addD(){ return addD; },
      get atS(){ return atS; },
      get bigOf(){ return bigOf; },
      get blend(){ return blend; },
      get blendCam(){ return blendCam; },
      get buildSteps(){ return buildSteps; },
      get calcStr(){ return calcStr; },
      get camFor(){ return camFor; },
      get cap(){ return cap; },
      get cardParts(){ return cardParts; },
      get clamp(){ return clamp; },
      get cmpD(){ return cmpD; },
      get cutAt(){ return cutAt; },
      get decStr(){ return decStr; },
      get derive(){ return derive; },
      get digitAt(){ return digitAt; },
      get digitsT(){ return digitsT; },
      get divD(){ return divD; },
      get dpOf(){ return dpOf; },
      get drawNL(){ return drawNL; },
      get drawStrip(){ return drawStrip; },
      get ease(){ return ease; },
      get esc(){ return esc; },
      get fixStr(){ return fixStr; },
      get frame(){ return frame; },
      get frontNum(){ return frontNum; },
      get frontS(){ return frontS; },
      get isHalf(){ return isHalf; },
      get isZ(){ return isZ; },
      get lastStep(){ return lastStep; },
      get lastSvg(){ return lastSvg; },
      get layoutBoard(){ return layoutBoard; },
      get lead(){ return lead; },
      get lerp(){ return lerp; },
      get levelText(){ return levelText; },
      get logPos(){ return logPos; },
      get makeD(){ return makeD; },
      get makeQ(){ return makeQ; },
      get mkD(){ return mkD; },
      get money(){ return money; },
      get mulD(){ return mulD; },
      get negD(){ return negD; },
      get okQ(){ return okQ; },
      get onMark(){ return onMark; },
      get oneText(){ return oneText; },
      get parseNum(){ return parseNum; },
      get pick(){ return pick; },
      get pow10(){ return pow10; },
      get qSig(){ return qSig; },
      get reduceMotion(){ return reduceMotion; },
      get renderBoard(){ return renderBoard; },
      get renderSprite(){ return renderSprite; },
      get rnd(){ return rnd; },
      get roundAt(){ return roundAt; },
      get roundSig(){ return roundSig; },
      get roundSteps(){ return roundSteps; },
      get rounding(){ return rounding; },
      get sameD(){ return sameD; },
      get save(){ return save; },
      get sceneAt(){ return sceneAt; },
      get sceneCount(){ return sceneCount; },
      get sceneEarly(){ return sceneEarly; },
      get sceneRound(){ return sceneRound; },
      get sceneTrunc(){ return sceneTrunc; },
      get sceneUnits(){ return sceneUnits; },
      get sciKeep(){ return sciKeep; },
      get sciOf(){ return sciOf; },
      get seg(){ return seg; },
      get setTab(){ return setTab; },
      get sfInfo(){ return sfInfo; },
      get shuffle(){ return shuffle; },
      get sigs(){ return sigs; },
      get stripFor(){ return stripFor; },
      get stripGeom(){ return stripGeom; },
      get subD(){ return subD; },
      get tickStr(){ return tickStr; },
      get toF(){ return toF; },
      get truncAt(){ return truncAt; },
      get tsp(){ return tsp; },
      get unitOf(){ return unitOf; },
      get val3(){ return val3; },
      get visLen(){ return visLen; },
      get word(){ return word; },
      get word2(){ return word2; },
      get x2more(){ return x2more; },
      get xOfV(){ return xOfV; }
  };
})(HOOK);
ENG.err = (function(HOOK){
  "use strict";
  const $ = HOOK.$;
  const reduceMotion = !!(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
  const lerp = (a, b, t) => a + (b - a) * t;
  const ease = t => t < .5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
  const seg = (p, a, b) => clamp((p - a) / (b - a), 0, 1);
  const pick = a => a[Math.floor(Math.random() * a.length)];
  const rnd = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
  const shuffle = a => { const b = a.slice(); for(let i = b.length - 1; i > 0; i--){ const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };
  const WORD = ["no", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten", "eleven", "twelve", "thirteen", "fourteen", "fifteen"];
  const word = n => WORD[n] || String(n);
  const cap = s => s.charAt(0).toUpperCase() + s.slice(1);
  const MINUS = "−", NB = " ";

  /* =====================================================================
     MATHS (a quiz or worksheet can cut from here)
     An exact decimal: value = s × d × 10^e, where d is a string of digits with no
     leading or trailing zeros ("0" for zero). Nothing is ever a float until it is drawn.
     ===================================================================== */
  function mkD(s, digits, e){
    digits = String(digits).replace(/^0+/, "");
    if(!digits) return { s:1, d:"0", e:0 };
    let t = digits.length; while(t > 1 && digits[t - 1] === "0") t--;
    return { s:s < 0 ? -1 : 1, d:digits.slice(0, t), e:e + digits.length - t };
  }
  const isZ = x => x.d === "0";
  const lead = x => x.e + x.d.length - 1;            /* the power of ten of the first digit */
  const sigs = x => x.d.length;                       /* its digits, first to last non-zero */
  const sameD = (a, b) => a.s === b.s && a.d === b.d && a.e === b.e;
  /* "4 500 000", "0.000 32", "6.02e5", "6.02 × 10^5", "6.02x10⁻⁵", "3.2E-4", "2.5 × 10^(−3)" */
  const SUP = { "⁰":"0", "¹":"1", "²":"2", "³":"3", "⁴":"4", "⁵":"5", "⁶":"6", "⁷":"7", "⁸":"8", "⁹":"9", "⁻":"-", "⁺":"+" };
  function parseNum(str){
    let s = String(str).replace(/[⁰¹²³⁴⁵⁶⁷⁸⁹⁻⁺]+/g, m => "^" + [...m].map(c => SUP[c]).join(""))
      .replace(/[\s   ,]/g, "").replace(/[−–]/g, "-");
    const m = s.match(/^([+-]?)(\d+\.?\d*|\.\d+)(?:(?:[x×*]10\^?\(?([+-]?\d+)\)?)|(?:[eE]\(?([+-]?\d+)\)?))?$/);
    if(!m) return null;
    const num = m[2], ex = m[3] != null ? +m[3] : m[4] != null ? +m[4] : 0;
    if(Math.abs(ex) > 40) return null;
    const dot = num.indexOf("."), dig = num.replace(".", "");
    const e = (dot < 0 ? 0 : -(num.length - dot - 1)) + ex;
    return { x:mkD(m[1] === "-" ? -1 : 1, dig, e), sci:m[3] != null || m[4] != null, calc:m[4] != null, f:parseFloat(num) };
  }
  const D = str => parseNum(str).x;
  /* the front number of scientific notation (as a string) and the power */
  const frontS = x => x.d[0] + (x.d.length > 1 ? "." + x.d.slice(1) : "");
  const sciOf = x => ({ f:frontS(x), p:lead(x) });
  const frontNum = x => parseFloat(frontS(x));
  /* where it sits on the size line: the power, plus how far along to the next step */
  const logPos = x => lead(x) + Math.log10(frontNum(x));
  /* written as a decimal, grouped in threes either side of the point when long */
  function decStr(x, grp){
    if(isZ(x)) return "0";
    let ip, fp;
    if(x.e >= 0){ ip = x.d + "0".repeat(x.e); fp = ""; }
    else {
      const k = x.d.length + x.e;
      if(k > 0){ ip = x.d.slice(0, k); fp = x.d.slice(k); }
      else { ip = "0"; fp = "0".repeat(-k) + x.d; }
    }
    if(grp !== false){
      if(ip.length > 4) ip = ip.replace(/\B(?=(\d{3})+(?!\d))/g, NB);
      if(fp.length > 4) fp = fp.replace(/(\d{3})(?=\d)/g, "$1" + NB);
    }
    return (x.s < 0 ? MINUS : "") + ip + (fp ? "." + fp : "");
  }
  const mulD = (a, b) => mkD(a.s * b.s, (BigInt(a.d) * BigInt(b.d)).toString(), a.e + b.e);
  const pow10 = (x, n) => mkD(x.s, x.d, x.e + n);
  /* a ÷ b to n significant figures (exact when it terminates sooner) */
  function divD(a, b, n){
    n = n || 12;
    const K = n + 2 + b.d.length;
    const num = BigInt(a.d) * (10n ** BigInt(K)), den = BigInt(b.d);
    const q = num / den, exact = num % den === 0n;
    return { x:roundSig(mkD(a.s * b.s, q.toString(), a.e - b.e - K), n), exact:exact && sigs(mkD(1, q.toString(), 0)) <= n };
  }
  /* round to n significant figures, halves up */
  function roundSig(x, n){
    if(isZ(x) || x.d.length <= n) return x;
    let keep = BigInt(x.d.slice(0, n));
    if(+x.d[n] >= 5) keep += 1n;
    return mkD(x.s, keep.toString(), x.e + x.d.length - n);
  }
  function cmpD(a, b){
    if(lead(a) !== lead(b)) return lead(a) - lead(b);
    const L = Math.max(a.d.length, b.d.length), A = a.d.padEnd(L, "0"), B = b.d.padEnd(L, "0");
    return A < B ? -1 : A > B ? 1 : 0;
  }
  /* calculator display: 10 significant figures at most, then E and the power */
  const calcStr = x => { const r = roundSig(x, 10); return (r.s < 0 ? "-" : "") + frontS(r) + "E" + lead(r); };

  /* ---------------- more exact decimals: add, subtract, cut at a place, round at a place ---------------- */
  const P10N = n => 10n ** BigInt(n);
  const bigOf = (x, e) => BigInt(x.s) * BigInt(x.d) * P10N(x.e - e);   /* x as an integer count of 10^e (e <= x.e) */
  function addD(a, b){
    if(isZ(a)) return b; if(isZ(b)) return a;
    const e = Math.min(a.e, b.e), n = bigOf(a, e) + bigOf(b, e);
    return n < 0n ? mkD(-1, (-n).toString(), e) : mkD(1, n.toString(), e);
  }
  const negD = x => isZ(x) ? x : mkD(-x.s, x.d, x.e);
  const subD = (a, b) => addD(a, negD(b));
  const absD = x => mkD(1, x.d, x.e);
  /* how many whole lots of 10^k (cut off), and what is left over out of 10^k */
  function cutAt(x, k){
    if(isZ(x)) return { n:0n, rem:0n, sc:1n };
    if(x.e >= k) return { n:BigInt(x.d) * P10N(x.e - k), rem:0n, sc:1n };
    const sc = P10N(k - x.e), d = BigInt(x.d);
    return { n:d / sc, rem:d % sc, sc };
  }
  const truncAt = (x, k) => mkD(x.s, cutAt(x, k).n.toString(), k);
  /* round to the nearest 10^k; exactly halfway goes up */
  function roundAt(x, k){ const c = cutAt(x, k); return mkD(x.s, (c.n + (c.rem * 2n >= c.sc && c.rem > 0n ? 1n : 0n)).toString(), k); }
  const isHalf = (x, k) => { const c = cutAt(x, k); return c.rem > 0n && c.rem * 2n === c.sc; };
  const onMark = (x, k) => cutAt(x, k).rem === 0n;
  /* written with exactly dp decimal places (so 10.0 keeps its 0), grouped in threes when long */
  function fixStr(x, dp, grp){
    dp = Math.max(0, dp || 0);
    const c = cutAt(absD(x), -dp);
    let s = c.n.toString().padStart(dp + 1, "0");
    let ip = s.slice(0, s.length - dp) || "0", fp = dp ? s.slice(s.length - dp) : "";
    if(grp !== false){
      if(ip.length > 4) ip = ip.replace(/\B(?=(\d{3})+(?!\d))/g, NB);
      if(fp.length > 4) fp = fp.replace(/(\d{3})(?=\d)/g, "$1" + NB);
    }
    return (x.s < 0 && !isZ(x) ? MINUS : "") + ip + (fp ? "." + fp : "");
  }
  const dpOf = x => Math.max(0, -x.e);
  const toF = x => isZ(x) ? 0 : x.s * parseFloat(x.d + "e" + x.e);
  const digitAt = (x, p) => { const i = lead(x) - p; return i >= 0 && i < x.d.length ? x.d[i] : "0"; };

  /* ---------------- the level of accuracy in words ---------------- */
  const PLACE = { 9:"billion", 8:"hundred million", 7:"ten million", 6:"million", 5:"hundred thousand", 4:"ten thousand", 3:"thousand", 2:"hundred", 1:"ten", 0:"whole number" };
  const PLACES = { 9:"billions", 8:"hundred millions", 7:"ten millions", 6:"millions", 5:"hundred thousands", 4:"ten thousands", 3:"thousands", 2:"hundreds", 1:"tens", 0:"ones", "-1":"tenths", "-2":"hundredths", "-3":"thousandths", "-4":"ten thousandths", "-5":"hundred thousandths", "-6":"millionths", "-7":"ten millionths", "-8":"hundred millionths", "-9":"billionths", "-10":"ten billionths" };
  const ORD = ["", "1st", "2nd", "3rd", "4th", "5th", "6th"];
  function levelText(k, short){
    if(k > 0) return "the nearest " + (PLACE[k] || "10^" + k);
    if(k === 0) return "the nearest whole number";
    const n = -k;
    return short ? `${n} decimal place${n === 1 ? "" : "s"}` : `${n} decimal place${n === 1 ? "" : "s"} (the nearest ${PLACES[k].replace(/s$/, "")})`;
  }
  const unitOf = k => k >= 0 ? fixStr(mkD(1, "1", k), 0) : "0." + "0".repeat(-k - 1) + "1";


  const divX = (a, b) => divD(a, b, 14).x;       /* exact when it terminates (precisions and halves always do) */
  const half = x => divX(x, D("2"));
  const MUL = (a, b) => mulD(a, b);

  /* ---------------- the instruments (drawn for this tool; the scales are typical school ones) ---------------- */
  const INST = {
    mm:   { type:"ruler", short:"a ruler", u:"cm", lab:"1", div:10, lo:0, hi:15, name:"a ruler marked in millimetres", things:["pencil", "crayon", "key", "nail", "gum leaf", "paperclip", "eraser"] },
    half: { type:"ruler", short:"a ruler", u:"cm", lab:"1", div:2, lo:0, hi:15, name:"a ruler marked every half centimetre", things:["pencil", "crayon", "key", "gum leaf", "eraser"] },
    metre:{ type:"ruler", short:"a metre rule", u:"cm", lab:"10", div:10, lo:0, hi:100, name:"a metre rule marked in centimetres", things:["skipping rope", "plank", "curtain", "poster"] },
    t1:   { type:"thermo", short:"a thermometer", u:"°C", lab:"10", div:10, lo:-10, hi:50, name:"a thermometer marked every degree", things:["the water", "the room", "the soil", "the fridge"] },
    t2:   { type:"thermo", short:"a thermometer", u:"°C", lab:"10", div:5, lo:-10, hi:50, name:"a thermometer marked every 2 degrees", things:["the water", "the room", "the pond"] },
    tmed: { type:"thermo", short:"a medical thermometer", u:"°C", lab:"1", div:2, lo:35, hi:42, name:"a medical thermometer marked every half degree", things:["a patient"] },
    c2:   { type:"cyl", short:"a measuring cylinder", u:"mL", lab:"10", div:5, lo:0, hi:100, name:"a measuring cylinder marked every 2 mL", things:["water", "vinegar", "juice"] },
    c10:  { type:"cyl", short:"a measuring cylinder", u:"mL", lab:"100", div:10, lo:0, hi:500, name:"a measuring cylinder marked every 10 mL", things:["water", "milk", "juice"] },
    jug:  { type:"cyl", short:"a measuring jug", u:"mL", lab:"200", div:4, lo:0, hi:1000, name:"a measuring jug marked every 50 mL", things:["water", "milk", "stock"] },
    k20:  { type:"scale", short:"a kitchen scale", u:"g", lab:"100", div:5, lo:0, hi:1000, name:"a kitchen scale marked every 20 g", things:["a bag of flour", "some apples", "a parcel"] },
    k5:   { type:"scale", short:"a kitchen scale", u:"g", lab:"50", div:10, lo:0, hi:500, name:"a kitchen scale marked every 5 g", things:["a block of butter", "some rice", "a letter"] },
    bath: { type:"scale", short:"bathroom scales", u:"kg", lab:"5", div:10, lo:0, hi:120, name:"bathroom scales marked every half kilogram", things:["a suitcase", "a dog", "a sack of potatoes"] },
    dkg:  { type:"digital", short:"a digital scale", u:"kg", dp:2, lo:0.5, hi:9.9, name:"a digital scale", things:["a bag of potatoes", "a watermelon", "a cat"] },
    dsw:  { type:"digital", short:"a stopwatch", u:"s", dp:2, lo:10, hi:59, name:"a stopwatch", things:["a 100 m run", "a swimming lap", "a 200 m run"] },
    dth:  { type:"digital", short:"a digital thermometer", u:"°C", dp:1, lo:35.5, hi:39.5, name:"a digital thermometer", things:["a patient"] },
    dg:   { type:"digital", short:"a digital kitchen scale", u:"g", dp:0, lo:60, hi:2000, name:"a digital kitchen scale", things:["a bag of sugar", "a loaf of bread", "a pumpkin"] }
  };
  const GROUP = { ruler:["mm", "half", "metre"], thermo:["t1", "t2", "tmed"], cyl:["c2", "c10", "jug"], scale:["k20", "k5", "bath"], digital:["dkg", "dsw", "dth", "dg"] };
  const precOf = I => I.type === "digital" ? mkD(1, "1", -I.dp) : divX(D(I.lab), D(String(I.div)));
  const unitWord = { cm:"cm", "°C":"°C", mL:"mL", g:"g", kg:"kg", s:"s", m:"m", L:"L", km:"km", mm:"mm" };
  const fmtU = (x, u) => `${decStr(x)}${u === "°C" ? "" : " "}${u}`;
  /* a reading on the instrument: a whole number of divisions from the start, not right at either end */
  function readingOn(I){
    const p = precOf(I);
    if(I.type === "digital"){
      const lo = Math.round(I.lo * Math.pow(10, I.dp)), hi = Math.round(I.hi * Math.pow(10, I.dp));
      let m; do { m = rnd(lo, hi); } while(m % 10 === 0 && Math.random() < .8);
      return mkD(1, String(m), -I.dp);
    }
    const n = Math.round((I.hi - I.lo) / toF(p));
    for(let t = 0; t < 50; t++){
      const m = rnd(Math.round(n * .12), Math.round(n * .9));
      const r = addD(D(String(I.lo)), MUL(D(String(m)), p));
      if(m % I.div === 0 && Math.random() < .85) continue;     /* mostly between the labelled marks */
      if(isZ(r)) continue;
      return r;
    }
    return addD(D(String(I.lo)), MUL(D(String(Math.round(n / 2) + 1)), p));
  }

  /* ---------------- questions ---------------- */
  const KINDS = {
    1:[["mix", "A mix"], ["ruler", "Rulers"], ["thermo", "Thermometers"], ["cyl", "Measuring cylinders and jugs"], ["scale", "Scales"], ["digital", "Digital displays"]],
    2:[["mix", "A mix"], ["ruler", "Rulers"], ["thermo", "Thermometers"], ["cyl", "Measuring cylinders and jugs"], ["scale", "Scales"], ["digital", "Digital displays"]],
    3:[["mix", "A mix"], ["one", "From an instrument"], ["given", "To the nearest… (given)"], ["compare", "Which is more accurate?"]]
  };
  /* tab 3: two measurements to compare (the same instrument on two sizes, or two instruments on one thing) */
  const CMP = [
    { t:"A tape measure marked in millimetres measures a paperclip and a desk.", p:"0.1", u:"cm", a:{ name:"the paperclip", lo:2.5, hi:4.5 }, b:{ name:"the desk", lo:110, hi:180 } },
    { t:"A measuring cylinder marked every 10 mL measures a dose of medicine and a bottle of water.", p:"10", u:"mL", a:{ name:"the medicine", lo:20, hi:60 }, b:{ name:"the water", lo:350, hi:490 } },
    { t:"A stopwatch measures a 100 m run and a 1500 m run.", p:"0.01", u:"s", a:{ name:"the 100 m run", lo:11, hi:16 }, b:{ name:"the 1500 m run", lo:290, hi:420 } },
    { t:"A bag of flour is weighed on a kitchen scale marked every 20 g, then on bathroom scales marked every half kilogram (500 g).", u:"g",
      a:{ name:"the kitchen scale", p:"20", lo:900, hi:1100 }, b:{ name:"the bathroom scales", p:"500", lo:1000, hi:1000 } }
  ];
  const GIVEN = [
    { u:"m", ps:["0.1", "0.01", "0.5"], lo:1.2, hi:9.8, what:"A length" },
    { u:"kg", ps:["0.1", "0.5", "1"], lo:2, hi:60, what:"A mass" },
    { u:"L", ps:["0.1", "0.05", "0.5"], lo:1, hi:20, what:"A volume" },
    { u:"km", ps:["0.1", "1", "0.5"], lo:3, hi:42, what:"A distance" },
    { u:"s", ps:["0.1", "0.01"], lo:9, hi:70, what:"A time" }
  ];
  function onGrid(lo, hi, p){
    const pf = toF(p), m0 = Math.ceil(lo / pf), m1 = Math.floor(hi / pf);
    let m; do { m = rnd(m0, Math.max(m0, m1)); } while(m1 - m0 > 5 && m % 10 === 0 && Math.random() < .7);
    return MUL(D(String(m)), p);
  }
  function makeQ(tab, kind){
    if(kind === "mix") kind = pick(KINDS[tab].slice(1).map(k => k[0]));
    if(tab === 1 || tab === 2){
      const id = pick(GROUP[kind]), I = INST[id], r = readingOn(I);
      const pf = toF(precOf(I)), t = toF(r) + (Math.random() * .76 - .38) * pf;
      return { tab, kind, inst:id, r, t, thing:pick(I.things) };
    }
    if(kind === "one"){
      const id = pick(["mm", "half", "metre", "c2", "c10", "jug", "k20", "k5", "bath", "dkg", "dsw", "dg"]), I = INST[id];
      return { tab, kind, inst:id, r:readingOn(I), thing:pick(I.things) };
    }
    if(kind === "given"){
      const g = pick(GIVEN.filter(x => !x.own)), p = D(pick(g.ps));
      return { tab, kind, g:GIVEN.indexOf(g), p, r:onGrid(g.lo, g.hi, p) };
    }
    const c = pick(CMP.filter(x => !x.own)), pa = D(c.a.p || c.p), pb = D(c.b.p || c.p);
    let ra = onGrid(c.a.lo, c.a.hi, pa), rb = onGrid(c.b.lo, c.b.hi, pb);
    return { tab, kind:"compare", cmp:CMP.indexOf(c), ra, rb };
  }
  const DEFQ = { 1:() => ({ tab:1, kind:"ruler", inst:"mm", r:D("7.3"), t:7.32, thing:"pencil" }), 2:() => ({ tab:2, kind:"ruler", inst:"mm", r:D("7.3"), t:7.32, thing:"pencil" }),
    3:() => ({ tab:3, kind:"compare", cmp:0, ra:D("3.2"), rb:D("142.6") }) };
  function qSig(q){ return [q.tab, q.kind, q.inst, q.r && decStr(q.r, false), q.cmp, q.ra && decStr(q.ra, false), q.g, q.p && decStr(q.p, false)].join("|"); }

  /* ---------------- working it out ---------------- */
  function pctOf(a, r){
    const d = divD(MUL(a, D("100")), r, 14), x = d.x;
    const exact = d.exact && dpOf(x) <= 2;
    let v = exact ? x : roundAt(x, -2), dp = exact ? dpOf(x) : 2;
    if(!exact && isZ(v)){ v = roundSig(x, 2); dp = dpOf(v); }
    return { x, exact, v, s:fixStr(v, dp) };
  }
  function errOf(r, p, u){
    const a = half(p);
    return { r, p, a, u, lo:subD(r, a), hi:addD(r, a), pct:isZ(r) || r.s < 0 ? null : pctOf(a, r) };
  }
  function derive(q){
    let R;
    if(q.tab === 1 || q.tab === 2){
      const I = INST[q.inst], p = precOf(I);
      R = errOf(q.r, p, I.u); R.I = I; R.dig = I.type === "digital";
      if(!R.dig){
        const lab = D(I.lab), lo = D(String(I.lo));
        /* the labelled marks either side of the reading */
        const k = cutAt(divX(subD(q.r, lo), lab), 0).n;
        R.labA = addD(lo, MUL(D(k.toString()), lab)); R.labB = addD(R.labA, lab);
        if(toF(R.labB) > I.hi){ R.labB = R.labA; R.labA = subD(R.labA, lab); }
      }
    } else if(q.kind === "compare"){
      const c = CMP[q.cmp];
      R = { c, A:errOf(q.ra, D(c.a.p || c.p), c.u), B:errOf(q.rb, D(c.b.p || c.p), c.u) };
      R.better = cmpD(R.A.pct.x, R.B.pct.x) <= 0 ? "A" : "B";
    } else if(q.kind === "given"){
      const g = GIVEN[q.g];
      R = errOf(q.r, q.p, g.u); R.g = g;
    } else {
      const I = INST[q.inst];
      R = errOf(q.r, precOf(I), I.u); R.I = I; R.dig = I.type === "digital";
    }
    return R;
  }
  function okQ(q){
    if(!q) return { ok:false, msg:"" };
    if(q.tab !== 3 || q.kind === "one"){
      const I = INST[q.inst], p = precOf(I);
      const m = divD(subD(q.r, D(String(I.lo))), p, 14);
      if(!m.exact || m.x.e < 0) return { ok:false, msg:`${I.name.replace(/^a /, "A ").replace(/^bathroom/, "Bathroom")} can only show a reading on one of its marks: ${decStr(p)} ${I.u} apart.` };
      if(toF(q.r) < I.lo || toF(q.r) > I.hi) return { ok:false, msg:`That is off the scale: it goes from ${I.lo} to ${I.hi} ${I.u}.` };
    }
    if(q.tab === 3 && q.kind !== "compare" && (isZ(q.r) || q.r.s < 0)) return { ok:false, msg:"A percentage error needs a measurement bigger than 0." };
    return { ok:true };
  }

  /* =====================================================================
     STATE AND SETTINGS
     ===================================================================== */
  const S = { set:{ tab:1, kind1:"mix", kind2:"mix", kind3:"mix", count:true, tryit:true, lim:true, mis:false },
    q:null, R:null, step:0, pr:1, tw:null };
  const save = () => {};
  function setTab(t){ S.set.tab = t; }
  const HIDE = (k, s) => HOOK.hide(k, s);

  /* ---------------- maths as HTML ---------------- */
  const NUM = s => `<span class="num">${s}</span>`;
  const N = x => NUM(decStr(x));
  const UN = u => u ? `<span class="un">${u}</span>` : "";
  const NU = (x, u) => `${N(x)}${UN(u)}`;
  const fu = (x, u) => fmtU(x, u);
  const HALF = `<span class="fr sm"><span class="fn">1</span><span class="fd">2</span></span>`;
  const END = { ruler:t => `end of the ${t}`, thermo:() => "top of the liquid", cyl:t => `level of the ${t}`, scale:() => "pointer" };
  const endOf = (R, q) => END[R.I.type] ? END[R.I.type](q.thing) : "reading";
  const placeOf = p => p.d === "1" ? (p.e >= 0 ? "ones" : PLACES[p.e]) : "";

  /* =====================================================================
     THE STEPS
     ===================================================================== */
  let ST = [], IDX = {}, WL = [];
  const lastStep = () => ST.length - 1;
  function buildSteps(){
    const q = S.q, R = S.R, st = [];
    const add = (id, t, tip, o) => st.push(Object.assign({ id, t, tip:HIDE("tip:" + id, tip), w:[] }, o || {}));
    add("card", "The question", "");
    if(q.tab === 1 || q.tab === 2){
      const I = R.I, u = I.u, p = R.p, rs = fu(q.r, u), ps = fu(p, u);
      if(R.dig){
        add("display", "The display", `${cap(I.short)} shows ${rs}.`);
        add("last", "The last digit", `The last digit is in the ${placeOf(p)} place, so the display goes up in steps of ${ps}. That is the precision.`,
          { w:[`precision = ${NU(p, u)}`] });
      } else {
        const lab = D(I.lab), labS = fu(lab, u);
        if(q.tab === 1){
          add("scale", "The scale", `${cap(I.short)}. The numbers go up in ${labS}.`);
          add("zoom", "Between two numbers", `Zoom in between ${decStr(R.labA)} and ${decStr(R.labB)}.`, { dur:1900 });
          if(S.set.count) add("count", "Count the spaces", `There are ${I.div} spaces between ${decStr(R.labA)} and ${decStr(R.labB)}.`);
          add("prec", "The precision", `Each space is ${labS} ÷ ${I.div} = ${ps}. The smallest division is the precision of the instrument: ${ps}.`,
            { w:[`precision = ${N(lab)} ÷ ${I.div} = ${NU(p, u)}`] });
          add("read", "Read it", `The ${endOf(R, q)} is nearest the ${decStr(q.r)} mark: it reads ${rs}, to the nearest ${ps}.`,
            { w:[`reading = ${NU(q.r, u)}`] });
          if(S.set.mis) add("mis", "The tempting mistake", `The precision isn't ${labS}, the gap between the numbers: it is the smallest division, ${ps}.`, { mis:true });
        } else {
          add("read", "The reading", `The ${endOf(R, q)} is nearest the ${decStr(q.r)} mark: it reads ${rs}. The marks are ${ps} apart: that is the precision.`,
            { dur:1900, w:[`reading = ${NU(q.r, u)}`, `precision = ${NU(p, u)}`] });
        }
      }
      if(q.tab === 2){
        const as = fu(R.a, u);
        add("where", "Where could the true value be?", R.dig ? `The display shows the nearest step: anything from ${decStr(R.lo)} up to ${decStr(R.hi)} ${u === "°C" ? "°C" : u} shows ${decStr(q.r)}.` :
          `Anything nearer ${decStr(q.r)} than the marks either side reads as ${decStr(q.r)}: from halfway down to halfway up.`, { dur:1600 });
        if(S.set.tryit) add("try", "Try it", R.dig ? `Change the true value anywhere in the shaded part: the display still shows ${rs}.` : `Move the ${endOf(R, q)} anywhere in the shaded part: it still reads ${rs}.`, { live:true, dur:4200 });
        add("abs", "Absolute error", `The true value is at most half a division from the reading: absolute error = ½ × precision = ½ × ${ps} = ${as}.`,
          { w:[`absolute error = ${HALF} × ${N(p)} = ${NU(R.a, u)}`] });
        if(S.set.lim) add("lim", "Between", `So it is ${decStr(q.r)} ± ${as}: between ${fu(R.lo, u)} and ${fu(R.hi, u)}.`,
          { w:[`${N(q.r)} ± ${NU(R.a, u)}`, { note:`between ${decStr(R.lo)} and ${decStr(R.hi)} ${u}` }] });
        if(S.set.mis) add("mis", "The tempting mistake", `The absolute error isn't the whole division (${ps}): the true value is never more than half a division from the mark.`, { mis:true });
      }
    } else if(q.kind === "compare"){
      const c = R.c, u = c.u, A = R.A, B = R.B, an = c.a.name, bn = c.b.name;
      const same = sameD(A.a, B.a);
      add("abs", "The absolute errors", same ? `Both use the same precision, ${fu(A.p, u)}, so both have absolute error ½ × ${fu(A.p, u)} = ${fu(A.a, u)}.` :
        `${cap(an)}: ½ × ${fu(A.p, u)} = ${fu(A.a, u)}. ${cap(bn)}: ½ × ${fu(B.p, u)} = ${fu(B.a, u)}.`,
        { w:[`<span class="wt">${an}</span>${NU(A.r, u)} ± ${NU(A.a, u)}`, `<span class="wt">${bn}</span>${NU(B.r, u)} ± ${NU(B.a, u)}`] });
      add("whole", "Each measurement is 100%", `Each measurement is the whole: 100%. The absolute error is a part of it.`);
      add("zoom", "Zoom in to the errors", `Zoom in on both, to the same percentage scale.`, { dur:1900 });
      add("pct", "Percentage errors", `${cap(an)}: ${decStr(A.a)} ÷ ${decStr(A.r)} × 100% ${A.pct.exact ? "=" : "≈"} ${A.pct.s}%. ${cap(bn)}: ${decStr(B.a)} ÷ ${decStr(B.r)} × 100% ${B.pct.exact ? "=" : "≈"} ${B.pct.s}%.`,
        { w:[`<span class="wt">${an}</span>${N(A.a)} ÷ ${N(A.r)} × 100% ${A.pct.exact ? "=" : "≈"} ${NUM(A.pct.s)}%`, `<span class="wt">${bn}</span>${N(B.a)} ÷ ${N(B.r)} × 100% ${B.pct.exact ? "=" : "≈"} ${NUM(B.pct.s)}%`] });
      const win = R.better === "A" ? an : bn;
      add("verdict", "Which is more accurate?", `The smaller percentage error is the more accurate measurement: ${win}.${same ? " Both have the same absolute error, but it is a much smaller part of the bigger measurement." : " The finer instrument has the smaller error."}`,
        { w:[`more accurate: <b>${win}</b>`] });
    } else {
      const u = R.u, p = R.p, ps = fu(p, u), as = fu(R.a, u);
      const src = q.kind === "given" ? `Measured to the nearest ${ps}` : `${cap(R.I.name)}`;
      add("abs", "Absolute error", `${src}: the precision is ${ps}, so absolute error = ½ × ${ps} = ${as}.`,
        { w:[`absolute error = ${HALF} × ${N(p)} = ${NU(R.a, u)}`] });
      add("whole", "The whole measurement is 100%", `${fu(q.r, u)} is the whole measurement: 100%.`);
      add("zoom", "Zoom in to the absolute error", `${as} is a small part of ${fu(q.r, u)}. What percentage of it?`, { dur:1900 });
      const eq = R.pct.exact ? "=" : "≈";
      add("pct", "Percentage error", `Percentage error = absolute error ÷ measurement × 100% = ${decStr(R.a)} ÷ ${decStr(q.r)} × 100% ${eq} ${R.pct.s}%${R.pct.exact ? "" : " (to 2 decimal places)"}.`,
        { w:[`percentage error = ${N(R.a)} ÷ ${N(q.r)} × 100%`, `${eq} ${NUM(R.pct.s)}%`] });
      if(S.set.mis){
        const big = pctOf(q.r, R.a);
        add("mis", "The tempting mistake", `Dividing the other way, ${decStr(q.r)} ÷ ${decStr(R.a)} × 100% = ${big.s}%: far too big. The error is a small part of the measurement, so divide the error by the measurement.`, { mis:true });
      }
    }
    ST = st; IDX = {}; ST.forEach((s, i) => { IDX[s.id] = i; });
    WL = [];
    ST.forEach((s, i) => s.w.forEach(h => WL.push(typeof h === "string" ? { h, s:i } : { h:h.note, s:i, cls:"noteL" })));
  }

  /* ---------------- the question card ---------------- */
  const ICO = {
    1:`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="8" width="20" height="8" rx="1.5"/><path d="M5 8v3M8 8v2M11 8v3M14 8v2M17 8v3M20 8v2"/></svg>`,
    2:`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M2 15h20M6 12v6M18 12v6"/><rect x="9" y="11" width="6" height="8" rx="1" fill="currentColor" opacity=".25"/><path d="M12 5v6M10 7l2-2 2 2"/></svg>`,
    3:`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><circle cx="7" cy="7" r="2.5"/><circle cx="17" cy="17" r="2.5"/><path d="M19 5 5 19"/></svg>`
  };
  const SHORT = { ruler:"Ruler", thermo:"Thermometer", cyl:"Cylinder or jug", scale:"Scale", digital:"Digital", one:"From an instrument", given:"Given precision", compare:"Which is more accurate?" };
  function cardParts(){
    const q = S.q, R = S.R;
    if(q.tab === 1 || q.tab === 2){
      const what = R.dig ? `${cap(q.thing)}, measured with ${R.I.short}` : R.I.type === "cyl" ? `${cap(q.thing)} in ${R.I.short}` : R.I.type === "thermo" ? `The temperature of ${q.thing}, on ${R.I.short}` : `${cap(q.thing.replace(/^(a|an|some) /, m => m.toLowerCase()))}, measured with ${R.I.short}`;
      return q.tab === 1 ? { t:"What is the precision?", s:"Find the smallest division", slot:what, word:true, note:"What is the precision of the instrument, and what does it read?" } :
        { t:"What is the absolute error?", s:"Half the smallest division", slot:what, word:true, note:"How far could the true value be from the reading?" };
    }
    if(q.kind === "compare") return { t:"Which is more accurate?", s:"Compare the percentage errors", slot:R.c.t, word:true, note:`${cap(R.c.a.name)}: ${fu(q.ra, R.c.u)}. ${cap(R.c.b.name)}: ${fu(q.rb, R.c.u)}.` };
    if(q.kind === "given") return { t:"What is the percentage error?", s:"Absolute error ÷ measurement × 100%", slot:`${R.g.what} is measured as ${fu(q.r, R.u)}, to the nearest ${fu(q.p, R.u)}.`, word:true, note:"Give it to 2 decimal places." };
    return { t:"What is the percentage error?", s:"Absolute error ÷ measurement × 100%", slot:`${cap(q.thing.replace(/^(a|an|some) /, m => m.toLowerCase()))} measures ${fu(q.r, R.u)} on ${R.I.name}.`, word:true, note:"Give it to 2 decimal places." };
  }

  /* =====================================================================
     THE BOARD
     A frame is a list of keyed sprites; between steps, sprites with the same key glide, new ones fade in and
     old ones fade out, so Back plays every move in reverse. The camera is a sprite too: zooming keeps the
     number at its place on the screen while the width shrinks at a steady rate.
     ===================================================================== */
  const G = { W:800, H:500, u:16 };
  const COL = { pw:"#1d4ed8", fr:"#c2410c", ans:"#15803d", ink:"#0f172a", muted:"#64748b", soft:"#94a3b8", line:"#334155", est:"#db2777",
    to:"#7c3aed", faint:"#cbd5e1", amber:"#b45309" };
  function layoutBoard(){
    const w = $("boardWrap"), W = Math.max(320, w.clientWidth), H = Math.max(240, w.clientHeight);
    const fz = { s:1, m:1.12, l:1.26 }[$("app").dataset.fsz || "s"] || 1;
    G.W = W; G.H = H; G.u = clamp(Math.min(W / 46, H / 21), 11, 30) * fz;
    G.x0 = Math.max(26, W * .055); G.w = W - 2 * G.x0;
    $("board").setAttribute("viewBox", `0 0 ${W} ${H}`);
  }
  const xOfV = (v, cam) => G.x0 + (v - cam.L) / (cam.R - cam.L) * G.w;

  /* ---------------- text: ^{…} index, [f]…[/] orange, [p]…[/] blue, [g] green, [m] muted, [e] pink, [t] purple, [a] amber ---------------- */
  const esc = s => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  const CC = { f:COL.fr, p:COL.pw, g:COL.ans, m:COL.soft, e:COL.est, t:COL.to, k:COL.ink, a:COL.amber };
  function tsp(src){
    let out = "", i = 0, col = null, up = false, buf = "";
    const emit = (txt, sup) => {
      if(!txt) return;
      const a = col ? ` fill="${CC[col]}"` : "";
      if(sup){ out += `<tspan dy="-.48em" font-size=".66em"${a}>${esc(txt)}</tspan>`; up = true; }
      else { out += `<tspan${up ? ` dy=".317em"` : ""}${a}>${esc(txt)}</tspan>`; up = false; }
    };
    while(i < src.length){
      const c = src[i];
      if(c === "^" && src[i + 1] === "{"){ emit(buf, false); buf = ""; const j = src.indexOf("}", i); emit(src.slice(i + 2, j), true); i = j + 1; continue; }
      if(c === "[" && /^\[[fpgmetka]\]/.test(src.slice(i, i + 3))){ emit(buf, false); buf = ""; col = src[i + 1]; i += 3; continue; }
      if(c === "[" && src.slice(i, i + 3) === "[/]"){ emit(buf, false); buf = ""; col = null; i += 3; continue; }
      buf += c; i++;
    }
    emit(buf, false);
    if(up) out += `<tspan dy=".317em"></tspan>`;
    return out;
  }
  const visLen = s => String(s).replace(/\^\{([^}]*)\}/g, (m, a) => "x".repeat(Math.ceil(a.length * .66))).replace(/\[[fpgmetka/]\]/g, "").length;

  /* ---------------- sprites and blending ---------------- */
  const NUMK = ["x", "y", "x1", "y1", "x2", "y2", "ex", "ex1", "ex2", "w", "r", "o", "fs", "sw", "s", "cs", "lift", "tv", "bandA", "bandB", "bo"];
  function blendCam(a, b, e){
    const wa = a.R - a.L, wb = b.R - b.L;
    if(b.ax == null || Math.abs(Math.log(wa / wb)) < .05) return { t:"cam", k:"cam", L:lerp(a.L, b.L, e), R:lerp(a.R, b.R, e), ax:b.ax };
    const fa = (b.ax - a.L) / wa, fb = (b.ax - b.L) / wb, w = Math.exp(lerp(Math.log(wa), Math.log(wb), e)), f = lerp(fa, fb, e);
    return { t:"cam", k:"cam", L:b.ax - f * w, R:b.ax - f * w + w, ax:b.ax };
  }
  function blend(A, B, e, live){
    const out = [], mapA = new Map(), mapB = new Map();
    A.forEach(s => mapA.set(s.k, s)); B.forEach(s => mapB.set(s.k, s));
    const fin = seg(e, .38, 1), fout = 1 - seg(e, 0, .45);
    A.forEach(a => { if(!mapB.has(a.k)) out.push(Object.assign({}, a, { o:(a.o == null ? 1 : a.o) * fout })); });
    B.forEach(b => {
      const a = mapA.get(b.k);
      if(!a){ out.push(Object.assign({}, b, { o:(b.o == null ? 1 : b.o) * fin })); return; }
      if(b.t === "cam"){ out.push(blendCam(a, b, e)); return; }
      if(live){ out.push(b); return; }
      const m = Object.assign({}, b);
      NUMK.forEach(p => { if(typeof a[p] === "number" && typeof b[p] === "number") m[p] = lerp(a[p], b[p], e); });
      if(a.o == null && typeof b.o === "number") m.o = lerp(1, b.o, e);
      if(typeof a.o === "number" && b.o == null) m.o = lerp(a.o, 1, e);
      if(a.h !== b.h && typeof b.h === "string"){ m.h2 = a.h; m.mix = e; }
      if(b.t === "strip" && a.t === "strip"){ m.a = a; m.mix = e; }
      out.push(m);
    });
    return out;
  }
  const atS = (k, id) => IDX[id] != null && k >= IDX[id];
  function sceneAt(k, pr){
    const q = S.q;
    if(!q) return [];
    return q.tab === 3 ? (q.kind === "compare" ? sceneCompare(k) : scenePct(k)) : sceneInst(k, pr);
  }
  function frame(){
    const k = S.step, cur = ST[k] || {};
    const B = sceneAt(k, cur.live ? S.pr : 1);
    if(k === 0 || S.pr >= 1) return B;
    return blend(sceneAt(k - 1, 1), B, ease(S.pr), !!cur.live);
  }

  /* ---------------- drawing ---------------- */
  function oneText(x, y, h, fs, a, cls, c, op, wt){
    return `<text x="${x.toFixed(1)}" y="${y.toFixed(1)}" font-size="${fs.toFixed(1)}" text-anchor="${a}" class="${cls}" fill="${c}"${wt ? ` font-weight="${wt}"` : ""} opacity="${op.toFixed(3)}">${tsp(h)}</text>`;
  }
  function renderSprite(s, cam){
    const o = s.o == null ? 1 : s.o;
    if(o <= .003) return "";
    let xx = s.ex != null ? xOfV(s.ex, cam) : (s.x || 0);
    switch(s.t){
      case "ln": {
        const x1 = s.ex1 != null ? xOfV(s.ex1, cam) : s.x1, x2 = s.ex2 != null ? xOfV(s.ex2, cam) : s.x2;
        return `<line x1="${x1.toFixed(1)}" y1="${s.y1.toFixed(1)}" x2="${x2.toFixed(1)}" y2="${s.y2.toFixed(1)}" stroke="${s.c || COL.line}" stroke-width="${(s.sw || 2).toFixed(2)}" stroke-linecap="round"${s.dash ? ` stroke-dasharray="${s.dash}"` : ""} opacity="${o.toFixed(3)}"/>`;
      }
      case "ci": return `<circle cx="${xx.toFixed(1)}" cy="${s.y.toFixed(1)}" r="${s.r.toFixed(1)}" fill="${s.c || "none"}"${s.sc ? ` stroke="${s.sc}" stroke-width="${s.sw || 2}"` : ""} opacity="${o.toFixed(3)}"/>`;
      case "tx": {
        const a = s.a || "middle", cls = s.cls || "mt";
        let fs = s.fs || G.u;
        if(s.fit) fs = Math.min(fs, (G.W - 12) / (visLen(s.h) * (cls === "ui" ? .58 : .55)));
        if(a === "middle"){ const hw = visLen(s.h) * fs * (cls === "ui" ? .3 : .28); xx = clamp(xx, hw + 4, G.W - hw - 4); }
        if(s.h2 != null && s.mix != null && s.mix < 1) return oneText(xx, s.y, s.h2, fs, a, cls, s.c || COL.ink, o * (1 - seg(s.mix, 0, .5)), s.wt) + oneText(xx, s.y, s.h, fs, a, cls, s.c || COL.ink, o * seg(s.mix, .5, 1), s.wt);
        return oneText(xx, s.y, s.h, fs, a, cls, s.c || COL.ink, o, s.wt);
      }
      case "pt": {
        /* a point on the line: a dot, a stem and a label above (or below) */
        const u = G.u, up = s.below ? -1 : 1, top = s.y - up * (s.lift || u * 2.2), c = s.c || COL.fr;
        let h = `<g opacity="${o.toFixed(3)}">`;
        h += `<line x1="${xx.toFixed(1)}" y1="${(s.y - up * u * .4).toFixed(1)}" x2="${xx.toFixed(1)}" y2="${(top + up * u * .5).toFixed(1)}" stroke="${c}" stroke-width="1.6"${s.dash ? ` stroke-dasharray="${s.dash}"` : ""}/>`;
        h += `<circle cx="${xx.toFixed(1)}" cy="${s.y.toFixed(1)}" r="${(u * (s.r || .36)).toFixed(1)}" fill="${s.hollow ? "#fff" : c}" stroke="${c}" stroke-width="2"/>`;
        const fs = s.fs || u * 1.15, hw = visLen(s.h || "") * fs * .28, sd = s.side || 0;
        const an = sd < 0 ? "end" : sd > 0 ? "start" : "middle", lx = sd ? xx + sd * u * .35 : clamp(xx, hw + 4, G.W - hw - 4);
        if(s.h) h += (s.h2 != null && s.mix != null && s.mix < 1 && s.h2 !== s.h) ?
          oneText(lx, top + (up < 0 ? fs * .8 : 0), s.h2, fs, an, "mt", COL.ink, 1 - seg(s.mix, 0, .5)) + oneText(lx, top + (up < 0 ? fs * .8 : 0), s.h, fs, an, "mt", COL.ink, seg(s.mix, .5, 1)) :
          oneText(lx, top + (up < 0 ? fs * .8 : 0), s.h, fs, an, "mt", COL.ink, 1);
        if(s.lab){ const fl = u * .78, lw = s.lab.length * fl * .3, ly = top - up * fs * 1.05 + (up < 0 ? fs * .8 + fl * .9 : 0); h += oneText(sd ? lx : clamp(xx, lw + 4, G.W - lw - 4), ly, s.lab, fl, an, "ui", c, 1); }
        return h + `</g>`;
      }
      case "dim": {
        /* a distance: a line with end ticks between two values, its size written under it */
        const x1 = xOfV(s.ex1, cam), x2 = xOfV(s.ex2, cam), y = s.y, c = s.c || COL.muted, t = G.u * .45;
        let h = `<g opacity="${o.toFixed(3)}" stroke="${c}" stroke-width="2" stroke-linecap="round">`;
        h += `<line x1="${x1.toFixed(1)}" y1="${y}" x2="${x2.toFixed(1)}" y2="${y}"/><line x1="${x1.toFixed(1)}" y1="${y - t}" x2="${x1.toFixed(1)}" y2="${y + t}"/><line x1="${x2.toFixed(1)}" y1="${y - t}" x2="${x2.toFixed(1)}" y2="${y + t}"/></g>`;
        if(s.h && Math.abs(x2 - x1) > G.u * .6) h += oneText((x1 + x2) / 2, y + G.u * 1.25, s.h, G.u * .95, "middle", "mt", c, o);
        return h;
      }
      case "nl": return drawNL(s, cam, o);
      case "inst": return drawInst(s, cam, o);
      case "digi": return drawDigi(s, o);
      case "io": return drawIO(s, cam, o);
      case "strip": return drawStrip(s, o);
      case "calc": {
        const fs = s.fs || G.u * 1.3, w = (s.h.length * .62 + 1.6) * fs, h = fs * 1.9;
        return `<g opacity="${o.toFixed(3)}"><rect x="${(xx - w / 2).toFixed(1)}" y="${(s.y - h / 2).toFixed(1)}" width="${w.toFixed(1)}" height="${h.toFixed(1)}" rx="${(fs * .3).toFixed(1)}" fill="#1e293b"/>` +
          `<rect x="${(xx - w / 2 + fs * .25).toFixed(1)}" y="${(s.y - h / 2 + fs * .25).toFixed(1)}" width="${(w - fs * .5).toFixed(1)}" height="${(h - fs * .5).toFixed(1)}" rx="${(fs * .18).toFixed(1)}" fill="#cbd5c0"/>` +
          `<text x="${(xx + w / 2 - fs * .55).toFixed(1)}" y="${(s.y + fs * .36).toFixed(1)}" font-size="${fs.toFixed(1)}" text-anchor="end" font-family="ui-monospace,SFMono-Regular,Menlo,Consolas,monospace" font-weight="700" fill="#0f172a">${esc(s.h)}</text></g>`;
      }
    }
    return "";
  }
  /* the number line: a tick at every power-of-ten step that is far enough apart to see, fading in as the camera zooms */
  const tickStr = (i, t) => fixStr(mkD(i < 0 ? -1 : 1, String(Math.abs(i)), t), Math.max(0, -t));
  function drawNL(s, cam0, o){
    const sc = s.sc || 1, cam = { L:cam0.L * sc, R:cam0.R * sc };
    const y = s.y, u = G.u, w = cam.R - cam.L, ppu = G.w / w;
    let h = `<g opacity="${o.toFixed(3)}">`;
    h += `<line x1="${G.x0 - u * .6}" y1="${y}" x2="${G.x0 + G.w + u * .6}" y2="${y}" stroke="${COL.line}" stroke-width="2.2" stroke-linecap="round"/>`;
    h += `<path d="M${G.x0 + G.w + u * .6 - 1} ${y - 6} l8 6 -8 6" fill="none" stroke="${COL.line}" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>`;
    const tTop = Math.ceil(Math.log10(w)) + 1;
    let t = tTop;
    const drawn = [];
    for(; t > tTop - 8; t--){
      const step = Math.pow(10, t), sp = step * ppu;
      if(sp < 6) break;
      const a = clamp((sp - 6) / 14, 0, 1), th = clamp(sp / 9, 4, 15);
      const i0 = Math.ceil(cam.L / step - 1e-9), i1 = Math.floor(cam.R / step + 1e-9);
      if(i1 - i0 > 400) continue;
      const fsl = u * .8, showLab = s.labels !== false;
      for(let i = i0; i <= i1; i++){
        if(drawn.length && i % 10 === 0) continue;   /* drawn already at a bigger step */
        const v = i * step, x = G.x0 + (v - cam.L) * ppu;
        h += `<line x1="${x.toFixed(1)}" y1="${(y - th).toFixed(1)}" x2="${x.toFixed(1)}" y2="${(y + th).toFixed(1)}" stroke="${COL.line}" stroke-width="${sp > 60 ? 2 : 1.4}" opacity="${a.toFixed(3)}"/>`;
        if(showLab){
          const str = tickStr(i, t) + (s.suf || ""), lw = str.length * fsl * .56;
          const la = clamp((sp - lw - 3) / 12, 0, 1) * a;
          if(la > .02 && !(s.skip || []).some(hv => Math.abs(hv - v) < step * 1e-6)) h += `<text x="${x.toFixed(1)}" y="${(y + th + fsl * 1.15).toFixed(1)}" font-size="${fsl.toFixed(1)}" text-anchor="middle" class="mt" fill="${COL.line}" opacity="${la.toFixed(3)}">${esc(str)}</text>`;
        }
      }
      drawn.push(t);
    }
    return h + `</g>`;
  }
  /* a strip of digit tiles: fill and ink per tile, a ring, a number over a tile, brackets under groups */
  function stripGeom(s){
    const cs = s.cs, ws = s.chars.map(c => c === "." ? cs * .42 : cs);
    const tot = ws.reduce((a, b) => a + b, 0);
    let x0 = s.ai != null ? s.ax - ws.slice(0, s.ai).reduce((a, b) => a + b, 0) - ws[s.ai] / 2 : s.x - tot / 2;
    const xs = []; ws.forEach(w => { xs.push(x0 + w / 2); x0 += w; });
    return { xs, ws, tot };
  }
  function drawStrip(s, o){
    const g = stripGeom(s), cs = s.cs, y = s.y, u = G.u;
    const A = s.a && s.mix != null && s.mix < 1 ? s.a : null, e = A ? s.mix : 1;
    let h = `<g opacity="${o.toFixed(3)}">`;
    s.chars.forEach((c, i) => {
      const x = g.xs[i], w = g.ws[i];
      if(c === "."){ h += `<circle cx="${x.toFixed(1)}" cy="${(y + cs * .3).toFixed(1)}" r="${(cs * .07).toFixed(1)}" fill="${COL.ink}"/>`; return; }
      const fill = s.fill[i] || "#fff", ink = s.ink[i] || COL.ink;
      h += `<rect x="${(x - w * .44).toFixed(1)}" y="${(y - cs * .55).toFixed(1)}" width="${(w * .88).toFixed(1)}" height="${(cs * 1.1).toFixed(1)}" rx="${(cs * .14).toFixed(1)}" fill="${fill}" stroke="${s.ring && s.ring[i] ? s.ring[i] : COL.faint}" stroke-width="${s.ring && s.ring[i] ? 3 : 1.3}"/>`;
      h += `<text x="${x.toFixed(1)}" y="${(y + cs * .3).toFixed(1)}" font-size="${(cs * .78).toFixed(1)}" text-anchor="middle" class="mt" fill="${ink}" font-weight="700">${esc(c)}</text>`;
      if(s.nums && s.nums[i]) h += `<text x="${x.toFixed(1)}" y="${(y - cs * .78).toFixed(1)}" font-size="${(cs * .36).toFixed(1)}" text-anchor="middle" class="ui" fill="${COL.pw}">${esc(s.nums[i])}</text>`;
    });
    (s.under || []).forEach(b => {
      const x1 = g.xs[b.i0] - g.ws[b.i0] * .42, x2 = g.xs[b.i1] + g.ws[b.i1] * .42, yb = y + cs * .78;
      h += `<path d="M${x1.toFixed(1)} ${yb.toFixed(1)} v${(cs * .18).toFixed(1)} H${x2.toFixed(1)} v${(-cs * .18).toFixed(1)}" fill="none" stroke="${b.c}" stroke-width="2" stroke-linejoin="round"/>`;
      const lines = String(b.lab || "").split("\n"), fl = Math.min(u * .78, cs * .34);
      lines.forEach((ln, j) => {
        const lw = ln.length * fl * .3, cx = clamp((x1 + x2) / 2, lw + 4, G.W - lw - 4);
        h += `<text x="${cx.toFixed(1)}" y="${(yb + cs * .18 + fl * (1.25 + 1.15 * j)).toFixed(1)}" font-size="${fl.toFixed(1)}" text-anchor="middle" class="ui" fill="${b.c}">${esc(ln)}</text>`;
      });
    });
    if(s.unit) h += `<text x="${(g.xs[g.xs.length - 1] + g.ws[g.ws.length - 1] / 2 + cs * .3).toFixed(1)}" y="${(y + cs * .28).toFixed(1)}" font-size="${(cs * .6).toFixed(1)}" text-anchor="start" class="ui" fill="${COL.muted}">${esc(s.unit)}</text>`;
    return h + `</g>`;
  }
  let lastSvg = "";
  function renderBoard(){
    const sp = frame(), cam = sp.find(s => s.t === "cam") || { L:0, R:10 };
    let h = "";
    sp.forEach(s => { if(s.t !== "cam") h += renderSprite(s, cam); });
    if(h !== lastSvg){ $("board").innerHTML = h; lastSvg = h; }
    G.cam = cam;
  }


  /* =====================================================================
     THE INSTRUMENTS
     Ruler, thermometer and scale lie along the board; a measuring cylinder or jug stands up. The camera is in the
     instrument's own units, so zooming in on a mark is the same blended camera as everywhere else.
     ===================================================================== */
  function instLay(I){
    const u = G.u, L = { or:I.type === "cyl" ? "v" : "h" };
    if(L.or === "h"){
      if(I.type === "ruler"){ L.yE = G.H * .5; L.hb = u * 3.6; L.top = L.yE; L.bot = L.yE + L.hb; }
      else if(I.type === "thermo"){ L.ty = G.H * .44; L.th = u * 1.4; L.yE = L.ty + L.th / 2 + 2; L.hb = u * 3; L.top = L.ty - L.th / 2; L.bot = L.yE + L.hb; }
      else { L.yE = G.H * .5; L.hb = u * 3.4; L.top = L.yE; L.bot = L.yE + L.hb; }
      L.lab = L.yE + L.hb * .62 + u * .55;
    } else {
      L.Y0 = G.H * .9; L.Y1 = G.H * .08; L.cw = Math.min(G.W * .16, u * 7); L.cx = G.W * .5; L.xE = L.cx - L.cw / 2; L.xR = L.cx + L.cw / 2;
    }
    return L;
  }
  const yOfV = (v, cam, L) => L.Y0 - (v - cam.L) / (cam.R - cam.L) * (L.Y0 - L.Y1);
  const posV = (v, cam, L) => L.or === "h" ? xOfV(v, cam) : yOfV(v, cam, L);
  const cl = (v, a, b) => Math.max(a, Math.min(b, v));
  /* the ticks: every division, longer at the labelled marks (and at the halfway mark when there are 10 divisions) */
  function ticksOf(I, cam, L, hl, readV){
    const u = G.u, lab = parseFloat(I.lab), d = lab / I.div, lo = I.lo, hi = I.hi;
    const a = Math.max(lo, Math.min(cam.L, cam.R)), b = Math.min(hi, Math.max(cam.L, cam.R));
    const n0 = Math.ceil((a - lo) / d - 1e-9), n1 = Math.floor((b - lo) / d + 1e-9);
    const spPx = Math.abs(posV(lo + d, cam, L) - posV(lo, cam, L)), labPx = spPx * I.div;
    let h = "";
    if(spPx < 1.6 || n1 - n0 > 1500) return { h, spPx };
    const fsl = cl(labPx * .32, u * .62, u * 1.05);
    for(let n = n0; n <= n1; n++){
      const v = lo + n * d, major = n % I.div === 0, mid = I.div % 2 === 0 && I.div >= 10 && n % (I.div / 2) === 0 && !major;
      const ln = (major ? .6 : mid ? .45 : .3) * (L.or === "h" ? L.hb : L.cw * .9);
      const P = posV(v, cam, L), isHl = hl && hl.some(x => Math.abs(x - v) < d * 1e-6), isR = readV != null && Math.abs(readV - v) < d * 1e-6;
      const c = isR ? COL.ans : isHl ? COL.pw : COL.line, sw = isR || isHl ? 3 : major ? 1.8 : 1.2;
      if(L.or === "h") h += `<line x1="${P.toFixed(1)}" y1="${L.yE.toFixed(1)}" x2="${P.toFixed(1)}" y2="${(L.yE + ln).toFixed(1)}" stroke="${c}" stroke-width="${sw}"/>`;
      else h += `<line x1="${L.xE.toFixed(1)}" y1="${P.toFixed(1)}" x2="${(L.xE + ln * .5).toFixed(1)}" y2="${P.toFixed(1)}" stroke="${c}" stroke-width="${sw}"/>`;
      if(major || (isHl && !major)){
        const txt = decStr(D(String(Math.round(v * 1e6) / 1e6)));
        if(labPx > txt.length * fsl * .6 + 6 || isHl){
          const f2 = isHl ? fsl * 1.25 : fsl;
          if(L.or === "h") h += `<text x="${P.toFixed(1)}" y="${(L.lab + (isHl ? f2 * .2 : 0)).toFixed(1)}" font-size="${f2.toFixed(1)}" text-anchor="middle" class="mt" fill="${isHl ? COL.pw : COL.line}"${isHl ? ' font-weight="800"' : ""}>${esc(txt)}</text>`;
          else h += `<text x="${(L.xE - u * .45).toFixed(1)}" y="${(P + f2 * .35).toFixed(1)}" font-size="${f2.toFixed(1)}" text-anchor="end" class="mt" fill="${isHl ? COL.pw : COL.line}"${isHl ? ' font-weight="800"' : ""}>${esc(txt)}</text>`;
        }
      }
    }
    return { h, spPx };
  }
  function drawInst(s, cam, o){
    const I = s.I, L = instLay(I), u = G.u, tv = s.tv;
    let h = `<g opacity="${o.toFixed(3)}">`;
    if(L.or === "h"){
      const x0 = cl(xOfV(I.lo, cam) - (I.type === "thermo" ? u * 2.2 : u * .8), -60, G.W + 60), x1 = cl(xOfV(I.hi, cam) + u * .8, -60, G.W + 60);
      if(I.type === "ruler"){
        h += `<rect x="${x0.toFixed(1)}" y="${L.yE.toFixed(1)}" width="${Math.max(0, x1 - x0).toFixed(1)}" height="${L.hb.toFixed(1)}" rx="${(u * .3).toFixed(1)}" fill="#fef3c7" stroke="#d6b25e" stroke-width="1.5"/>`;
        /* the thing being measured, from 0 to its end */
        const a = cl(xOfV(0, cam), -60, G.W + 60), b = cl(xOfV(tv, cam), -60, G.W + 60), yo = L.yE - u * 1.9;
        if(b > -50) h += `<rect x="${a.toFixed(1)}" y="${yo.toFixed(1)}" width="${Math.max(0, b - a).toFixed(1)}" height="${(u * 1.45).toFixed(1)}" rx="${(u * .35).toFixed(1)}" fill="#a5b4fc" stroke="#4338ca" stroke-width="1.6"/>`;
        if(b > -50 && b < G.W + 50) h += `<line x1="${b.toFixed(1)}" y1="${(yo - u * .4).toFixed(1)}" x2="${b.toFixed(1)}" y2="${(L.yE + L.hb).toFixed(1)}" stroke="#4338ca" stroke-width="1.6" stroke-dasharray="4 3"/>`;
        if(s.thing && a > -40) h += `<text x="${clamp(a + u * .5, 8, G.W - 8).toFixed(1)}" y="${(yo - u * .35).toFixed(1)}" font-size="${(u * .85).toFixed(1)}" class="ui" fill="#4338ca">${esc(s.thing)}</text>`;
      } else if(I.type === "thermo"){
        const bx = xOfV(I.lo, cam) - u * 1.6;
        h += `<rect x="${(bx).toFixed(1)}" y="${(L.ty - L.th / 2).toFixed(1)}" width="${Math.max(0, x1 - bx).toFixed(1)}" height="${L.th.toFixed(1)}" rx="${(L.th / 2).toFixed(1)}" fill="#f8fafc" stroke="#64748b" stroke-width="1.6"/>`;
        if(bx > -80) h += `<circle cx="${bx.toFixed(1)}" cy="${L.ty.toFixed(1)}" r="${(L.th * .95).toFixed(1)}" fill="#ef4444" stroke="#64748b" stroke-width="1.6"/>`;
        const b = cl(xOfV(tv, cam), -60, G.W + 60);
        h += `<rect x="${cl(bx, -60, G.W).toFixed(1)}" y="${(L.ty - L.th * .28).toFixed(1)}" width="${Math.max(0, b - cl(bx, -60, G.W)).toFixed(1)}" height="${(L.th * .56).toFixed(1)}" fill="#ef4444"/>`;
        h += `<rect x="${(x0 - 4).toFixed(1)}" y="${(L.yE).toFixed(1)}" width="${Math.max(0, x1 - x0 + 8).toFixed(1)}" height="${L.hb.toFixed(1)}" fill="#fff" opacity=".0"/>`;
      } else {
        h += `<rect x="${x0.toFixed(1)}" y="${L.yE.toFixed(1)}" width="${Math.max(0, x1 - x0).toFixed(1)}" height="${L.hb.toFixed(1)}" rx="${(u * .3).toFixed(1)}" fill="#f1f5f9" stroke="#94a3b8" stroke-width="1.5"/>`;
        const b = xOfV(tv, cam);
        if(b > -40 && b < G.W + 40) h += `<path d="M${b.toFixed(1)} ${(L.yE + 1).toFixed(1)} l${(-u * .55).toFixed(1)} ${(-u * .9).toFixed(1)} h${(u * 1.1).toFixed(1)} z" fill="#dc2626"/><line x1="${b.toFixed(1)}" y1="${(L.yE - u * .9).toFixed(1)}" x2="${b.toFixed(1)}" y2="${(L.yE - u * 2.4).toFixed(1)}" stroke="#dc2626" stroke-width="2"/>`;
        if(s.thing) h += `<text x="${clamp(b, u * 4, G.W - u * 4).toFixed(1)}" y="${(L.yE - u * 2.8).toFixed(1)}" font-size="${(u * .85).toFixed(1)}" text-anchor="middle" class="ui" fill="#dc2626">${esc(s.thing)}</text>`;
      }
    } else {
      const yb = cl(yOfV(I.lo, cam, L), 2, G.H - 2), yt = cl(yOfV(I.hi, cam, L) - u, 2, G.H - 2), yl = cl(yOfV(tv, cam, L), 2, G.H - 2);
      h += `<rect x="${L.xE.toFixed(1)}" y="${yl.toFixed(1)}" width="${L.cw.toFixed(1)}" height="${Math.max(0, yb - yl).toFixed(1)}" fill="#bfdbfe"/>`;
      h += `<line x1="${L.xE.toFixed(1)}" y1="${yl.toFixed(1)}" x2="${L.xR.toFixed(1)}" y2="${yl.toFixed(1)}" stroke="#2563eb" stroke-width="2.4"/>`;
      const base = yOfV(I.lo, cam, L) <= G.H - 2;
      h += `<path d="M${L.xE.toFixed(1)} ${yt.toFixed(1)} V${yb.toFixed(1)}${base ? ` H${L.xR.toFixed(1)}` : ` M${L.xR.toFixed(1)} ${yb.toFixed(1)}`} V${yt.toFixed(1)}" fill="none" stroke="#475569" stroke-width="2.2"/>`;
      if(s.thing && yl > 0) h += `<text x="${(L.xR + u * .6).toFixed(1)}" y="${(yl + u * .35).toFixed(1)}" font-size="${(u * .85).toFixed(1)}" class="ui" fill="#2563eb">${esc(s.thing)}</text>`;
    }
    h += ticksOf(I, cam, L, s.hl, s.readV).h;
    if(I.type === "thermo" && s.unit !== false) h += `<text x="${(G.W - u * .5).toFixed(1)}" y="${(L.ty - L.th).toFixed(1)}" font-size="${(u * .8).toFixed(1)}" text-anchor="end" class="ui" fill="${COL.muted}">°C</text>`;
    else if(s.unit !== false) h += L.or === "h" ? `<text x="${(G.W - u * .5).toFixed(1)}" y="${(L.bot + u * 1.1).toFixed(1)}" font-size="${(u * .8).toFixed(1)}" text-anchor="end" class="ui" fill="${COL.muted}">${esc(I.u)}</text>` :
      `<text x="${(L.xE - u * .45).toFixed(1)}" y="${(L.Y1 - u * .2).toFixed(1)}" font-size="${(u * .8).toFixed(1)}" text-anchor="end" class="ui" fill="${COL.muted}">${esc(I.u)}</text>`;
    return h + `</g>`;
  }
  /* overlays on the instrument: a shaded band, a number in a space, a distance, a label at a value */
  function drawIO(s, cam, o){
    const I = S.R.I, L = instLay(I), u = G.u;
    let h = "";
    if(s.io === "band"){
      const a = posV(s.v1, cam, L), b = posV(s.v2, cam, L);
      if(L.or === "h") h = `<rect x="${Math.min(a, b).toFixed(1)}" y="${(L.top - u * .2).toFixed(1)}" width="${Math.abs(b - a).toFixed(1)}" height="${(L.bot - L.top + u * .4).toFixed(1)}" fill="${s.c}" opacity="${(.22 * o).toFixed(3)}"/>` +
        `<line x1="${a.toFixed(1)}" y1="${(L.top - u * .4).toFixed(1)}" x2="${a.toFixed(1)}" y2="${(L.bot + u * .4).toFixed(1)}" stroke="${s.c}" stroke-width="2" stroke-dasharray="5 4" opacity="${o.toFixed(3)}"/>` +
        `<line x1="${b.toFixed(1)}" y1="${(L.top - u * .4).toFixed(1)}" x2="${b.toFixed(1)}" y2="${(L.bot + u * .4).toFixed(1)}" stroke="${s.c}" stroke-width="2" stroke-dasharray="5 4" opacity="${o.toFixed(3)}"/>`;
      else h = `<rect x="${(L.xE - u * 3.5).toFixed(1)}" y="${Math.min(a, b).toFixed(1)}" width="${(L.cw + u * 3.5).toFixed(1)}" height="${Math.abs(b - a).toFixed(1)}" fill="${s.c}" opacity="${(.22 * o).toFixed(3)}"/>` +
        [a, b].map(y => `<line x1="${(L.xE - u * 3.5).toFixed(1)}" y1="${y.toFixed(1)}" x2="${(L.xR + u * .4).toFixed(1)}" y2="${y.toFixed(1)}" stroke="${s.c}" stroke-width="2" stroke-dasharray="5 4" opacity="${o.toFixed(3)}"/>`).join("");
    } else if(s.io === "num"){
      const P = posV(s.v, cam, L);
      h = L.or === "h" ? oneText(P, L.bot + u * 1.25, s.h, u * .85, "middle", "ui", s.c || COL.to, o) : oneText(L.xR + u * .7, P + u * .3, s.h, u * .85, "start", "ui", s.c || COL.to, o);
    } else if(s.io === "dim"){
      const a = posV(s.v1, cam, L), b = posV(s.v2, cam, L), c = s.c, t = u * .4;
      if(L.or === "h"){
        const y = L.bot + u * (s.row || 2.6);
        h = `<g stroke="${c}" stroke-width="2" opacity="${o.toFixed(3)}"><line x1="${a.toFixed(1)}" y1="${y}" x2="${b.toFixed(1)}" y2="${y}"/><line x1="${a.toFixed(1)}" y1="${y - t}" x2="${a.toFixed(1)}" y2="${y + t}"/><line x1="${b.toFixed(1)}" y1="${y - t}" x2="${b.toFixed(1)}" y2="${y + t}"/></g>`;
        if(s.h) h += oneText((a + b) / 2, y + u * 1.25, s.h, u * .95, "middle", "mt", c, o);
      } else {
        const x = L.xR + u * (s.row || 3.2);
        h = `<g stroke="${c}" stroke-width="2" opacity="${o.toFixed(3)}"><line x1="${x}" y1="${a.toFixed(1)}" x2="${x}" y2="${b.toFixed(1)}"/><line x1="${x - t}" y1="${a.toFixed(1)}" x2="${x + t}" y2="${a.toFixed(1)}"/><line x1="${x - t}" y1="${b.toFixed(1)}" x2="${x + t}" y2="${b.toFixed(1)}"/></g>`;
        if(s.h) h += oneText(x + u * .5, (a + b) / 2 + u * .3, s.h, u * .95, "start", "mt", c, o);
      }
    } else if(s.io === "lab"){
      const P = posV(s.v, cam, L), fs = s.fs || u * 1.1;
      if(L.or === "h"){ const y = s.above ? L.top - u * (s.row || 2.7) : L.bot + u * (s.row || 1.3); h = oneText(P, y, s.h, fs, "middle", s.cls || "mt", s.c || COL.ink, o); }
      else h = oneText(s.left ? L.xE - u * 3.8 : L.xR + u * (s.row || .7), P + fs * .35, s.h, fs, s.left ? "end" : "start", s.cls || "mt", s.c || COL.ink, o);
    }
    return h;
  }
  /* a digital display */
  function drawDigi(s, o){
    const fs = s.fs || G.u * 2.4, txt = s.h, w = (txt.length * .62 + 1.4) * fs, h = fs * 1.7, x = s.x, y = s.y;
    let out = `<g opacity="${o.toFixed(3)}"><rect x="${(x - w / 2 - fs * .3).toFixed(1)}" y="${(y - h / 2 - fs * .3).toFixed(1)}" width="${(w + fs * .6).toFixed(1)}" height="${(h + fs * .6).toFixed(1)}" rx="${(fs * .35).toFixed(1)}" fill="#334155"/>`;
    out += `<rect x="${(x - w / 2).toFixed(1)}" y="${(y - h / 2).toFixed(1)}" width="${w.toFixed(1)}" height="${h.toFixed(1)}" rx="${(fs * .18).toFixed(1)}" fill="#cbd5c0"/>`;
    const cw = fs * .62, x0 = x + w / 2 - fs * .7 - txt.length * cw;
    [...txt].forEach((c, i) => {
      const cx = x0 + (i + .5) * cw;
      if(s.ring === i) out += `<rect x="${(cx - cw * .5).toFixed(1)}" y="${(y - fs * .62).toFixed(1)}" width="${cw.toFixed(1)}" height="${(fs * 1.2).toFixed(1)}" rx="${(fs * .12).toFixed(1)}" fill="none" stroke="${COL.fr}" stroke-width="3"/>`;
      out += `<text x="${cx.toFixed(1)}" y="${(y + fs * .36).toFixed(1)}" font-size="${fs.toFixed(1)}" text-anchor="middle" font-family="ui-monospace,SFMono-Regular,Menlo,Consolas,monospace" font-weight="700" fill="#0f172a">${esc(c)}</text>`;
    });
    out += `<text x="${(x + w / 2 + fs * .6).toFixed(1)}" y="${(y + fs * .3).toFixed(1)}" font-size="${(fs * .55).toFixed(1)}" class="ui" fill="${COL.muted}">${esc(s.u)}</text>`;
    return out + `</g>`;
  }

  /* =====================================================================
     SCENES
     ===================================================================== */
  function sceneInst(k, pr){
    const q = S.q, R = S.R, I = R.I, out = [], at = id => atS(k, id), u = G.u, id = ST[k] ? ST[k].id : "card";
    const rF = toF(q.r), pF = toF(R.p), aF = toF(R.a);
    let tv = q.t;
    if(id === "try" && pr < 1){
      const amp = .46 * pF, phi = Math.asin(clamp((q.t - rF) / amp, -1, 1));
      tv = rF + amp * Math.sin(4 * Math.PI * pr + phi);
    }
    if(R.dig){
      const txt = fixStr(q.r, I.dp, false);
      out.push({ t:"digi", k:"digi", x:G.W / 2, y:q.tab === 2 ? G.H * .2 : G.H * .42, fs:u * (q.tab === 2 ? 2 : 2.8), h:txt, u:I.u, ring:at("last") ? txt.length - 1 : -1 });
      if(at("last")) out.push({ t:"tx", k:"lastL", x:G.W / 2, y:(q.tab === 2 ? G.H * .2 : G.H * .42) + u * (q.tab === 2 ? 3.2 : 4.2), fs:u * 1.05, h:`steps of ${decStr(R.p)} ${I.u}`, cls:"ui", c:COL.fr });
      if(q.tab === 2){
        const yl = G.H * .56;
        out.push({ t:"cam", k:"cam", L:rF - 2.4 * pF, R:rF + 2.4 * pF, ax:rF });
        out.push({ t:"nl", k:"nl", y:yl, o:at("where") ? 1 : 0 });
        if(at("where")){
          out.push({ t:"ln", k:"bandA", ex1:rF - aF, ex2:rF - aF, y1:yl - u * 2, y2:yl + u * 2, c:COL.ans, sw:2, dash:"5 4" });
          out.push({ t:"ln", k:"bandB", ex1:rF + aF, ex2:rF + aF, y1:yl - u * 2, y2:yl + u * 2, c:COL.ans, sw:2, dash:"5 4" });
          out.push({ t:"pt", k:"tv", ex:tv, y:yl, c:"#4338ca", h:"true value", lift:u * 2.4, fs:u * .9, r:.3 });
          out.push({ t:"tx", k:"rd", ex:rF, y:yl + u * 3.3, fs:u * 1.25, h:`[g]${decStr(q.r)}[/]`, c:COL.ans });
        }
        if(at("abs")){
          out.push({ t:"dim", k:"d1", ex1:rF - aF, ex2:rF, y:yl + u * 5, h:decStr(R.a), c:COL.ans });
          out.push({ t:"dim", k:"d2", ex1:rF, ex2:rF + aF, y:yl + u * 5, h:decStr(R.a), c:COL.ans });
        }
        if(at("lim")){
          out.push({ t:"tx", k:"loL", ex:rF - aF, y:yl - u * 2.6, fs:u * 1, h:decStr(R.lo), c:COL.ans });
          out.push({ t:"tx", k:"hiL", ex:rF + aF, y:yl - u * 2.6, fs:u * 1, h:decStr(R.hi), c:COL.ans });
        }
        if(at("mis")) out.push({ t:"tx", k:"mis", fit:true, x:G.W / 2, y:G.H * .97, fs:u * .9, h:"[e]Careful: half the step, not the whole step[/]", cls:"ui" });
      } else out.push({ t:"cam", k:"cam", L:0, R:1 });
      return out;
    }
    /* the camera: the whole instrument, then between two numbers, then close to the reading */
    const span = I.hi - I.lo, labF = parseFloat(I.lab), aL = toF(R.labA), bL = toF(R.labB);
    let cam = { t:"cam", k:"cam", L:I.lo - .05 * span, R:I.hi + .05 * span, ax:rF };
    if(q.tab === 1 && at("zoom")) cam = { t:"cam", k:"cam", L:aL - .16 * labF, R:bL + .16 * labF, ax:rF };
    if(q.tab === 2 && at("read")) cam = { t:"cam", k:"cam", L:rF - 2.4 * pF, R:rF + 2.4 * pF, ax:rF };
    if(I.type === "cyl"){ /* a tall picture: keep the zoom vertical */ }
    out.push(cam);
    const hl = q.tab === 1 && at("zoom") && !at("read") ? [aL, bL] : null;
    const readV = (q.tab === 1 && at("read")) || (q.tab === 2 && at("read")) ? rF : null;
    const zoomed = cam.R - cam.L < .8 * span;
    out.push({ t:"inst", k:"inst", I, tv, thing:I.type === "ruler" || I.type === "scale" || (I.type === "cyl" && !zoomed) ? q.thing : "", hl, readV });
    if(q.tab === 1 && at("count") && !at("read")){
      for(let i = 0; i < I.div; i++) out.push({ t:"io", io:"num", k:"n" + i, v:aL + (i + .5) * pF, h:String(i + 1), c:COL.to });
    }
    if(q.tab === 1 && at("prec") && !at("read")) out.push({ t:"io", io:"dim", k:"pd", v1:aL, v2:aL + pF, h:fmtU(R.p, I.u), c:COL.fr, row:3 });
    if(readV != null) out.push({ t:"io", io:"lab", k:"rl", v:rF, h:`[g]${fmtU(q.r, I.u)}[/]`, fs:u * 1.35, row:I.type === "cyl" ? 4.2 : 1.5, left:I.type === "cyl" });
    if(q.tab === 2){
      if(at("where")) out.push({ t:"io", io:"band", k:"band", v1:rF - aF, v2:rF + aF, c:COL.ans });
      if(at("abs")){
        out.push({ t:"io", io:"dim", k:"d1", v1:rF - aF, v2:rF, h:decStr(R.a), c:COL.ans, row:3.3 });
        out.push({ t:"io", io:"dim", k:"d2", v1:rF, v2:rF + aF, h:decStr(R.a), c:COL.ans, row:3.3 });
      }
      if(at("lim")){
        out.push({ t:"io", io:"lab", k:"loL", v:rF - aF, h:decStr(R.lo), c:COL.ans, above:true, row:I.type === "ruler" ? 3.2 : I.type === "scale" ? 4 : 1.5, fs:u, left:I.type === "cyl" });
        out.push({ t:"io", io:"lab", k:"hiL", v:rF + aF, h:decStr(R.hi), c:COL.ans, above:true, row:I.type === "ruler" ? 3.2 : I.type === "scale" ? 4 : 1.5, fs:u, left:I.type === "cyl" });
      }
    }
    if(at("mis")) out.push({ t:"tx", k:"mis", fit:true, x:G.W / 2, y:G.H * .97, fs:u * .9, h:q.tab === 1 ? "[e]Careful: the smallest division, not the gap between the numbers[/]" : "[e]Careful: half a division, not a whole division[/]", cls:"ui" });
    return out;
  }
  /* tab 3: the measurement is 100% (a double number line), then zoom in to the absolute error */
  function pctLines(key, E, u0, yT, yB, at, show, ans, cam){
    const out = [], u = G.u, f = toF(E.a) / toF(E.r);
    out.push({ t:"nl", k:key + "T", y:yT, sc:toF(E.r), suf:"", o:show ? 1 : 0 });
    out.push({ t:"nl", k:key + "B", y:yB, sc:100, suf:"%", o:show ? 1 : 0 });
    if(show && !at("zoom")){
      out.push({ t:"ln", k:key + "w", ex1:1, ex2:1, y1:yT, y2:yB, c:COL.pw, sw:2, dash:"4 4" });
      out.push({ t:"tx", k:key + "wT", ex:1, y:yT - u * .9, fs:u * 1.05, h:`[p]${fmtU(E.r, u0)}[/]` });
    }
    if(at("zoom")){
      /* a label that would sit on the 0 (or 0%) tick label moves just clear of it, to the right */
      const clear = (h, fs) => { const px = xOfV(f, cam), need = xOfV(0, cam) + visLen(h) * fs * .29 + u * 1.1; return px < need ? { x:need } : { ex:f }; };
      const hT = `[f]${fmtU(E.a, u0)}[/]`, hB = at("pct") ? `[${ans ? "g" : "f"}]${E.pct.exact ? "" : "≈ "}${E.pct.s}%[/]` : "[f]?%[/]";
      out.push({ t:"ln", k:key + "a", ex1:f, ex2:f, y1:yT - u * .4, y2:yB + u * .4, c:ans ? COL.ans : COL.fr, sw:2.6 });
      out.push(Object.assign({ t:"tx", k:key + "aT", y:yT - u * .9, fs:u * 1.05, h:hT }, clear(hT, u * 1.05)));
      out.push(Object.assign({ t:"tx", k:key + "aB", y:yB + u * 2.9, fs:u * 1.1, h:hB }, clear(hB, u * 1.1)));
    }
    return out;
  }
  function scenePct(k){
    const q = S.q, R = S.R, out = [], at = id => atS(k, id), u = G.u, f = toF(R.a) / toF(R.r);
    const cam = at("zoom") ? { t:"cam", k:"cam", L:-f * .2, R:f * 3.4, ax:0 } : { t:"cam", k:"cam", L:-.06, R:1.12, ax:0 };
    out.push(cam);
    out.push({ t:"tx", k:"top", fit:true, x:G.W / 2, y:G.H * .15, fs:u * 1.8, h:at("abs") ? `${fmtU(q.r, R.u)}  ±  [f]${fmtU(R.a, R.u)}[/]` : fmtU(q.r, R.u) });
    if(at("pct")) out.push({ t:"tx", k:"calc", fit:true, x:G.W / 2, y:G.H * .15 + u * 2.2, fs:u * 1.25, h:`${decStr(R.a)} ÷ ${decStr(q.r)} × 100% ${R.pct.exact ? "=" : "≈"} [g]${R.pct.s}%[/]`, cls:"ui" });
    out.push(...pctLines("p", R, R.u, G.H * .5, G.H * .68, at, at("whole"), at("pct"), cam));
    if(at("mis")) out.push({ t:"tx", k:"mis", fit:true, x:G.W / 2, y:G.H * .95, fs:u * .9, h:"[e]Careful: divide the error by the measurement[/]", cls:"ui" });
    return out;
  }
  function sceneCompare(k){
    const q = S.q, R = S.R, out = [], at = id => atS(k, id), u = G.u, c = R.c;
    const fA = toF(R.A.a) / toF(R.A.r), fB = toF(R.B.a) / toF(R.B.r), fm = Math.max(fA, fB);
    const cam = at("zoom") ? { t:"cam", k:"cam", L:-fm * .15, R:fm * 1.6, ax:0 } : { t:"cam", k:"cam", L:-.06, R:1.12, ax:0 };
    out.push(cam);
    const v = at("verdict");
    out.push({ t:"tx", k:"nA", x:G.x0, y:G.H * .09, fs:u * 1.05, h:`${cap(c.a.name)}: ${fmtU(R.A.r, c.u)}${at("abs") ? ` ± ${fmtU(R.A.a, c.u)}` : ""}`, cls:"ui", a:"start", c:v && R.better === "A" ? COL.ans : COL.ink });
    out.push(...pctLines("A", R.A, c.u, G.H * .22, G.H * .34, at, at("whole"), v && R.better === "A", cam));
    out.push({ t:"tx", k:"nB", x:G.x0, y:G.H * .58, fs:u * 1.05, h:`${cap(c.b.name)}: ${fmtU(R.B.r, c.u)}${at("abs") ? ` ± ${fmtU(R.B.a, c.u)}` : ""}`, cls:"ui", a:"start", c:v && R.better === "B" ? COL.ans : COL.ink });
    out.push(...pctLines("B", R.B, c.u, G.H * .7, G.H * .82, at, at("whole"), v && R.better === "B", cam));
    return out;
  }
  return {
      reset(){ lastSvg = ""; },
      get $(){ return $; },
      get CC(){ return CC; },
      get CMP(){ return CMP; },
      get COL(){ return COL; },
      get D(){ return D; },
      get DEFQ(){ return DEFQ; },
      get END(){ return END; },
      get G(){ return G; },
      get GIVEN(){ return GIVEN; },
      get GROUP(){ return GROUP; },
      get HALF(){ return HALF; },
      get HIDE(){ return HIDE; },
      get ICO(){ return ICO; },
      get IDX(){ return IDX; },
      get INST(){ return INST; },
      get KINDS(){ return KINDS; },
      get MINUS(){ return MINUS; },
      get MUL(){ return MUL; },
      get N(){ return N; },
      get NB(){ return NB; },
      get NU(){ return NU; },
      get NUM(){ return NUM; },
      get NUMK(){ return NUMK; },
      get ORD(){ return ORD; },
      get P10N(){ return P10N; },
      get PLACE(){ return PLACE; },
      get PLACES(){ return PLACES; },
      get S(){ return S; },
      get SHORT(){ return SHORT; },
      get ST(){ return ST; },
      get SUP(){ return SUP; },
      get UN(){ return UN; },
      get WL(){ return WL; },
      get WORD(){ return WORD; },
      get absD(){ return absD; },
      get addD(){ return addD; },
      get atS(){ return atS; },
      get bigOf(){ return bigOf; },
      get blend(){ return blend; },
      get blendCam(){ return blendCam; },
      get buildSteps(){ return buildSteps; },
      get calcStr(){ return calcStr; },
      get cap(){ return cap; },
      get cardParts(){ return cardParts; },
      get cl(){ return cl; },
      get clamp(){ return clamp; },
      get cmpD(){ return cmpD; },
      get cutAt(){ return cutAt; },
      get decStr(){ return decStr; },
      get derive(){ return derive; },
      get digitAt(){ return digitAt; },
      get divD(){ return divD; },
      get divX(){ return divX; },
      get dpOf(){ return dpOf; },
      get drawDigi(){ return drawDigi; },
      get drawIO(){ return drawIO; },
      get drawInst(){ return drawInst; },
      get drawNL(){ return drawNL; },
      get drawStrip(){ return drawStrip; },
      get ease(){ return ease; },
      get endOf(){ return endOf; },
      get errOf(){ return errOf; },
      get esc(){ return esc; },
      get fixStr(){ return fixStr; },
      get fmtU(){ return fmtU; },
      get frame(){ return frame; },
      get frontNum(){ return frontNum; },
      get frontS(){ return frontS; },
      get fu(){ return fu; },
      get half(){ return half; },
      get instLay(){ return instLay; },
      get isHalf(){ return isHalf; },
      get isZ(){ return isZ; },
      get lastStep(){ return lastStep; },
      get lastSvg(){ return lastSvg; },
      get layoutBoard(){ return layoutBoard; },
      get lead(){ return lead; },
      get lerp(){ return lerp; },
      get levelText(){ return levelText; },
      get logPos(){ return logPos; },
      get makeQ(){ return makeQ; },
      get mkD(){ return mkD; },
      get mulD(){ return mulD; },
      get negD(){ return negD; },
      get okQ(){ return okQ; },
      get onGrid(){ return onGrid; },
      get onMark(){ return onMark; },
      get oneText(){ return oneText; },
      get parseNum(){ return parseNum; },
      get pctLines(){ return pctLines; },
      get pctOf(){ return pctOf; },
      get pick(){ return pick; },
      get placeOf(){ return placeOf; },
      get posV(){ return posV; },
      get pow10(){ return pow10; },
      get precOf(){ return precOf; },
      get qSig(){ return qSig; },
      get readingOn(){ return readingOn; },
      get reduceMotion(){ return reduceMotion; },
      get renderBoard(){ return renderBoard; },
      get renderSprite(){ return renderSprite; },
      get rnd(){ return rnd; },
      get roundAt(){ return roundAt; },
      get roundSig(){ return roundSig; },
      get sameD(){ return sameD; },
      get save(){ return save; },
      get sceneAt(){ return sceneAt; },
      get sceneCompare(){ return sceneCompare; },
      get sceneInst(){ return sceneInst; },
      get scenePct(){ return scenePct; },
      get sciOf(){ return sciOf; },
      get seg(){ return seg; },
      get setTab(){ return setTab; },
      get shuffle(){ return shuffle; },
      get sigs(){ return sigs; },
      get stripGeom(){ return stripGeom; },
      get subD(){ return subD; },
      get tickStr(){ return tickStr; },
      get ticksOf(){ return ticksOf; },
      get toF(){ return toF; },
      get truncAt(){ return truncAt; },
      get tsp(){ return tsp; },
      get unitOf(){ return unitOf; },
      get unitWord(){ return unitWord; },
      get visLen(){ return visLen; },
      get word(){ return word; },
      get xOfV(){ return xOfV; },
      get yOfV(){ return yOfV; }
  };
})(HOOK);


/* =====================================================================
   EXACT NUMBERS — the tools' own decimals (value = s × d × 10^e), taken
   from one engine; all three carry the same maths section.
   ===================================================================== */
const X = ENG.err;
const { mkD, D, decStr, cmpD, sameD, lead, sigs, roundSig, pow10, mulD, divD, addD, subD, roundAt, truncAt, fixStr, isZ, toF, absD } = X;
const NB = " ";
const dS = x => decStr(x);                       /* grouped with thin spaces, real minus */
const dP = x => decStr(x, false);                /* plain */
/* how many decimal places a written number has (0.10 → 2) */
const dpOfStr = s => { const i = s.indexOf("."); return i < 0 ? 0 : s.length - i - 1; };
const CLEAN_MINUS = /[−–—]/g;
/* a number typed in a box: spaces and thin spaces between digit groups, a comma for thousands, an ≈ in front and a unit after are all fine */
function readNum(raw){
  let s = String(raw == null ? "" : raw).replace(CLEAN_MINUS, "-").replace(/[\s   ]+/g, "").replace(/^≈/, "");
  if(!s) return { err:"empty" };
  s = s.replace(/(\d),(?=\d{3}(\D|$))/g, "$1");
  const unit = (s.match(/[a-zA-Zµ°%²³\/]+$/) || [""])[0];
  if(unit) s = s.slice(0, -unit.length);
  if(/^-?\d*\.?\d+[eE]-?\d+$/.test(s)) return { err:"enote" };
  if(/[×x*]10\^/.test(s) || /10\^/.test(s)) return { err:"sciNum" };
  if(!/^-?(\d+\.?\d*|\.\d+)$/.test(s)) return { err:"num" };
  if(s.endsWith(".")) s = s.slice(0, -1);
  const body = s.replace(/^-/, "").replace(/^0+(?=\d)/, "");
  return { x:D(s.startsWith(".") ? "0" + s : s.replace(/^-\./, "-0.")), dpW:dpOfStr(body), str:s, unit };
}
/* scientific notation typed in the maths box: 4.5 × 10^(6), 3.2×10^(−4), or 10^(5) on its own */
function readSci(raw){
  let s = String(raw == null ? "" : raw).replace(CLEAN_MINUS, "-").replace(/[\s   ]+/g, "").replace(/[xX*·]/g, "×");
  if(!s) return { err:"empty" };
  if(/^-?\d*\.?\d+[eE]-?\d+$/.test(s)) return { err:"enote" };
  let m = s.match(/^(-?\d*\.?\d+)×10\^\(?(-?\d+)\)?$/);
  if(!m){ const m2 = s.match(/^10\^\(?(-?\d+)\)?$/); if(m2) m = [s, "1", m2[1]]; }
  if(!m){
    if(/^-?(\d+\.?\d*|\.\d+)$/.test(s)) return { err:"plain", x:D(s.replace(/\.$/, "")) };
    if(/×10$/.test(s) || /×10\^\(?\)?$/.test(s)) return { err:"nopow" };
    if(/\^/.test(s) && !/×10\^/.test(s)) return { err:"base" };
    return { err:"read" };
  }
  const f = D(m[1].replace(/^\./, "0.").replace(/^-\./, "-0.")), p = parseInt(m[2], 10);
  if(Math.abs(p) > 99) return { err:"read" };
  return { f, p, x:pow10(f, p), fStr:m[1], ok110:!isZ(f) && lead(f) === 0 };
}
const PARSE_MSG = {
  empty:"Type your answer first.", num:"Type a number, like 0.25 or 4500.", enote:"That is how a calculator writes it. Write it with × 10 and a power, like 3.2 × 10⁻⁴.",
  sciNum:"This answer is a number written out in full (a decimal), not in scientific notation.", read:"Write it like 4.5 × 10⁶: the front number, × 10, then ^ to go up into the power.",
  nopow:"Put the power on the 10: press ^ (or the power key), then type the power.", base:"In scientific notation the base is always 10: front number × 10 ^ power.",
  two:"Fill in both boxes."
};

/* =====================================================================
   MATHS IN THE CARD
   ===================================================================== */
const M = h => `<span class="nw">${h}</span>`;
const SUP = n => { const s = String(n).replace("-", "−"); return `<span class="sp">${s}</span>`; };
const P10H = p => M(`10${SUP(p)}`);
const SCIH = (f, p) => M(`${typeof f === "string" ? f : dS(f)} × 10${SUP(p)}`);
const sciOfD = x => { const p = lead(x); return { f:pow10(x, -p), p }; };
const SCIX = x => { const o = sciOfD(x); return SCIH(o.f, o.p); };
const NUMH = x => M(typeof x === "string" ? x : dS(x));
const CALCH = s => `<span class="calcD">${s}</span>`;
const calcOf = x => { const o = sciOfD(x); return dP(o.f) + "E" + (o.p < 0 ? "-" : "") + Math.abs(o.p); };

/* =====================================================================
   THE MATHS BOX (scientific notation typed: × 10, then ^ goes up into the
   power and → comes back down; only digits and a − at the start go up)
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
      else { const st = i; if(s[i] === "-" || s[i] === "−") i++; while(i < s.length && /[0-9]/.test(s[i])) i++; [...s.slice(st, i)].forEach(c => out.push({ c:c === "−" ? "-" : c, up:true })); }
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
  if(c === "×") return `<span class="mc tx" data-i="${i}">×</span>`;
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
const ME = new WeakMap();
function makeBox(inp, s){
  const box = inp.closest(".me"), view = box.querySelector(".meV"), v = +inp.dataset.v;
  const st = { seq:seqOf(s.vals[v]), pos:0, up:false, all:false };
  st.pos = st.seq.length;
  const focused = () => document.activeElement === inp;
  function draw(){ view.innerHTML = meView(st.seq, st.pos, st.up, focused()); box.classList.toggle("all", st.all); box.classList.toggle("isEmpty", !st.seq.length); }
  function commit(){ s.vals[v] = textOf(st.seq); box.classList.remove("right", "wrong"); draw(); preview(); }
  const isUp = i => !!(st.seq[i] && st.seq[i].up);
  function clearAll(){ st.seq = []; st.pos = 0; st.up = false; st.all = false; }
  function typeChar(c){
    if(st.all) clearAll();
    if(c === "^"){ if(st.pos > 0 && !st.up) st.up = true; return; }
    if(/\s/.test(c)) return;
    if(c === "−" || c === "–") c = "-";
    if(c === "x" || c === "X" || c === "*" || c === "·") c = "×";
    if(SUPS.includes(c) || c === "⁻"){ st.seq.splice(st.pos, 0, { c:c === "⁻" ? "-" : String(SUPS.indexOf(c)), up:true }); st.pos++; st.up = false; return; }
    if(st.up){
      const runStart = !isUp(st.pos - 1);
      const okUp = /[0-9]/.test(c) || (c === "-" && runStart);
      if(!okUp){ while(isUp(st.pos)) st.pos++; st.up = false; }
    }
    if(!st.up && !/[0-9.×\-eE]/.test(c)) return;
    st.seq.splice(st.pos, 0, { c, up:st.up }); st.pos++;
  }
  function insert(text){ for(const c of String(text)) typeChar(c); commit(); }
  function back(){
    if(st.all){ clearAll(); return; }
    if(st.up && !isUp(st.pos - 1)){ st.up = false; return; }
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
  const api = { insert, move:d => { move(d); draw(); }, back:() => { back(); commit(); }, focus:() => inp.focus({ preventScroll:true }),
    set:text => { st.seq = seqOf(text); st.pos = st.seq.length; st.up = false; commit(); }, get text(){ return textOf(st.seq); }, st, draw };
  ME.set(inp, api);
  if(inp.readOnly){ view.innerHTML = meView(st.seq, -1, false, false); box.classList.toggle("isEmpty", !st.seq.length); return api; }
  inp.addEventListener("keydown", e => {
    const k = e.key;
    if(k === "Enter") return;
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
  inp.addEventListener("focus", draw);
  inp.addEventListener("blur", () => { st.all = false; draw(); });
  inp.addEventListener("click", () => {
    st.all = false;
    const chars = [...view.querySelectorAll(".mc")];
    if(!chars.length){ st.pos = 0; st.up = false; draw(); return; }
    st.pos = st.seq.length; st.up = false; draw();
  });
  draw();
  return api;
}
const PW_ICON = `<svg class="kbI" viewBox="0 0 26 22" aria-hidden="true"><rect x="2" y="8" width="11" height="12" rx="2" fill="none" stroke="currentColor" stroke-width="1.8"/><rect x="16" y="2" width="8" height="8" rx="1.6" fill="none" stroke="currentColor" stroke-width="1.6" stroke-dasharray="2.2 1.6"/></svg>`;
const ARROW_L = `<svg class="kbI" viewBox="0 0 20 20" aria-hidden="true"><path d="M12.5 4.5 7 10l5.5 5.5" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
const ARROW_R = `<svg class="kbI" viewBox="0 0 20 20" aria-hidden="true"><path d="M7.5 4.5 13 10l-5.5 5.5" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>`;

/* =====================================================================
   QUESTIONS — every question is made by a teaching tool's own makeQ and
   worked by its own derive, so the answer and the model always agree.
   An item: { cat, eng, mq (the tool's question, or null), stop (the step
   the model stops at before checking), set (the tool settings for the
   model), q (the question), lines (the answer line, with @F0@ boxes),
   steps:[ the one answer step: fields or a choice ] }.
   ===================================================================== */
const SN = ENG.sn, RS = ENG.rsf, ER = ENG.err;
const UNIT = u => u ? `<span class="unitS">${u}</span>` : "";
const UNS = u => u ? ` <span class="unitI">${u}</span>` : "";
const stepOf = (cat, t, extra) => Object.assign({ t, cat, vals:[], first:null, last:false, marks:null, nudges:0, nudgeText:null, fixText:null, skipped:false, sel:null }, extra);
/* a "1 × 10⁻⁷" typed in plain words is set as maths, like every other number on the card */
const SUPV = { "⁻":"-", "⁰":"0", "¹":"1", "²":"2", "³":"3", "⁴":"4", "⁵":"5", "⁶":"6", "⁷":"7", "⁸":"8", "⁹":"9" };
function mathText(h){
  if(typeof h !== "string") return h;
  return h.split(/(<[^>]+>)/).map(t => t.startsWith("<") ? t
    : t.replace(/(\d+(?:\.\d+)?) ?× ?10([⁻⁰¹²³⁴⁵⁶⁷⁸⁹]+)/g, (_, f, s) => SCIH(f, +[...s].map(c => SUPV[c]).join("")))).join("");
}
function itemOf(o, lines, step){ return { cat:o.cat, eng:o.eng || null, mq:o.mq || null, stop:o.stop, set:o.set || null, mask:o.mask || null, q:mathText(o.q), lines, steps:[step] }; }
/* one box: a number ("num"), scientific notation ("sci"), a whole number ("int") or a percentage ("pct") */
function ONE(o){
  const f = { t:o.kind || "num", base:0, ans:o.ans, form:o.form || null, slips:o.slips || [], sf:o.sf || null, dec:!!o.dec, pct:o.pct || null, noSci:!!o.noSci };
  return itemOf(o, [`${o.pre || ""}@F0@${UNIT(o.unit)}${o.post || ""}`], stepOf(o.cat, "fields", { fields:[f], why:o.why }));
}
/* two boxes: the limits */
function TWO(o){
  const fs = o.ans.map((a, i) => ({ t:"num", base:i, ans:a, form:o.form || null, slips:(o.slips || [])[i] || [] }));
  return itemOf(o, [`<span class="ansW">Between</span> @F0@${UNIT(o.unit)} <span class="ansW">and</span> @F1@${UNIT(o.unit)}`], stepOf(o.cat, "fields", { fields:fs, why:o.why }));
}
/* a choice: the right one and its distractors, shuffled */
function MC(o){
  const opts = shuffle(o.opts.map((h, i) => ({ h, ok:i === 0 })));
  const it = itemOf(o, [], stepOf(o.cat, "mc", { opts, why:o.why }));
  it.mcMath = !!o.math; it.mcRow = !!o.row; it.mcTwo = !!o.two;
  return it;
}
const distinct = a => { const seen = new Set(); return a.filter(x => { const k = String(x).replace(/<[^>]+>/g, ""); if(seen.has(k)) return false; seen.add(k); return true; }); };
/* make a tool question that passes the tool's own check and the test */
function gen(E, tab, kind, test, pre){
  for(let t = 0; t < 150; t++){
    if(pre) pre();
    const q = E.makeQ(tab, kind);
    if(!q || !E.okQ(q).ok) continue;
    const R = E.derive(q);
    if(test && !test(q, R)) continue;
    return q;
  }
  return null;
}

/* =====================================================================
   SCIENTIFIC NOTATION (the Size Line)
   ===================================================================== */
const snSet = q => ({ tab:q.tab, kind1:"mix", kind2:"mix", kind3:"mix", kind4:"mix", meas:q.m || "len", est:false, head:"pow", line:true, calc:false, mis:false });
const snU = q => SN.MEAS[q.m || "len"].u;
const zerosOf = x => x.e > 0 ? x.e : lead(x) < 0 ? -lead(x) - 1 : 0;      /* the zeros a student might count */
function snPre(L){
  const meas = pick(L === "sweet" ? ["len", "mass"] : ["len", "mass", "time"]);
  const q = gen(SN, 1, "prefix", (q, R) => { const k = Math.abs(R.k); return L === "sweet" ? k === 3 : L === "mild" ? k >= 2 && k <= 6 : k >= 3; }, () => { SN.S.set.meas = meas; });
  const R = SN.derive(q), u = snU(q), fu = q.from + u, tu = q.to + u, k = R.k;
  return ONE({ cat:"sn-pre", eng:"sn", mq:q, stop:L === "sweet" ? "steps" : "line", set:snSet(q),
    q:`Change the unit: ${NUMH(q.v)}${UNS(fu)} = ?${UNS(tu)}`, ans:R.res, unit:tu,
    slips:[{ x:pow10(q.v, -k), msg:k > 0 ? "A smaller unit fits in more times, so the number gets bigger, not smaller." : "A bigger unit fits in fewer times, so the number gets smaller, not bigger." },
      { x:pow10(q.v, k > 0 ? k - 1 : k + 1), msg:"Count the steps again: one step on the size line is × 10." }],
    why:() => `From ${fu} to ${tu} is ${wordN(Math.abs(k))} step${Math.abs(k) === 1 ? "" : "s"} of × 10 ${k > 0 ? "down to a smaller unit: × " : "up to a bigger unit: ÷ "}${P10H(Math.abs(k))}. So ${NUMH(q.v)} ${fu} = <b>${NUMH(R.res)} ${tu}</b>.` });
}
function snWrite(L, kind){
  const meas = pick(["len", "mass"]);
  const q = gen(SN, 2, kind, (q, R) => { const n = Math.abs(lead(R.x)); return L === "sweet" ? n >= 2 && n <= 6 && sigs(R.x) <= 2 : L === "mild" ? n <= 8 : true; }, () => { SN.S.set.meas = meas; });
  const R = SN.derive(q), o = sciOfD(R.x), z = zerosOf(R.x), u = kind === "prefix" ? snU(q) : "";
  const slips = [];
  if(z !== Math.abs(o.p)) slips.push({ x:pow10(o.f, o.p > 0 ? z : -z), msg:`Counting the zeros gives ${wordN(z)}, but the power is the number of places the first digit travels: ${wordN(Math.abs(o.p))}.` });
  slips.push({ x:pow10(o.f, -o.p), msg:o.p > 0 ? "A number bigger than 10 has a positive power." : "A number between 0 and 1 has a negative power." });
  return ONE({ cat:"sn-write", eng:"sn", mq:q, stop:kind === "prefix" ? (L === "sweet" ? "place" : "pre") : (L === "sweet" ? "target" : "place"), set:snSet(q),
    q:kind === "prefix" ? `Write ${NUMH(q.v)}${UNS(q.p + u)} in ${SN.MEAS[q.m].unit}s, in scientific notation.` : `Write ${NUMH(R.x)} in scientific notation.`,
    kind:"sci", ans:R.x, unit:u, slips,
    why:() => kind === "prefix" ? `${cap(SN.PRE[q.p].name)} means × ${P10H(SN.PRE[q.p].e)}, so ${NUMH(q.v)} ${q.p}${u} = ${NUMH(R.x)} ${u} = <b>${SCIX(R.x)} ${u}</b>.`
      : `The ${o.f.d[0]} travels ${wordN(Math.abs(o.p))} place${Math.abs(o.p) === 1 ? "" : "s"} to make ${NUMH(o.f)}, a number from 1 up to 10: ${NUMH(R.x)} = <b>${SCIX(R.x)}</b>.` });
}
function snBack(L, neg){
  const q = gen(SN, 2, "back", q => neg == null || (lead(q.x) < 0) === neg);
  const R = SN.derive(q), o = sciOfD(R.x);
  return ONE({ cat:"sn-dec", eng:"sn", mq:q, stop:"place", set:snSet(q), q:`Write ${SCIX(q.x)} as a decimal.`, ans:R.x, dec:true,
    slips:[{ x:pow10(o.f, -o.p), msg:o.p > 0 ? "A positive power makes it bigger: the digits travel to the left." : "A negative power makes it smaller: the digits travel to the right." }],
    why:() => `× ${P10H(o.p)} moves the digits ${wordN(Math.abs(o.p))} place${Math.abs(o.p) === 1 ? "" : "s"} ${o.p > 0 ? "to the left (bigger)" : "to the right (smaller)"}, with zeros holding the empty places: <b>${NUMH(R.x)}</b>.` });
}
function snCalc(L){
  const q = gen(SN, 2, "calc");
  const R = SN.derive(q), o = sciOfD(R.x);
  return ONE({ cat:"sn-calc", eng:"sn", mq:q, stop:L === "sweet" ? "place" : "read", set:snSet(q), q:`A calculator shows ${CALCH(calcOf(R.x))}. Write the number as a decimal.`, ans:R.x, dec:true,
    slips:[{ x:pow10(o.f, -o.p), msg:"Check the sign of the power after the E." }],
    why:() => `The E means "× 10 to the power": ${SCIX(R.x)} = <b>${NUMH(R.x)}</b>.` });
}
function snOrder(L, kind){
  const meas = pick(["len", "mass", "time"]);
  const q = gen(SN, 3, kind, null, () => { SN.S.set.meas = meas; });
  const R = SN.derive(q), u = kind === "ctx" ? snU(q) : "";
  const show = i => (q.show[i] === "dec" ? NUMH(q.xs[i]) : SCIX(q.xs[i])) + (u ? UNS(u) : "");
  const lab = i => kind === "ctx" ? `<span class="olab">${SN.objOf(q.m, q.ids[i]).lab}</span> ` : "";
  const list = `<div class="chips">${q.xs.map((x, i) => `<span class="chip">${lab(i)}${show(i)}</span>`).join("")}</div>`;
  const base = { cat:"sn-order", eng:"sn", mq:q, stop:["conv", "power", "front"], set:snSet(q) };
  if(L === "sweet" || L === "mild"){
    const big = Math.random() < .5, ans = big ? R.ord[3] : R.ord[0];
    return MC(Object.assign(base, { q:`Which is the ${big ? "largest" : "smallest"}?${list}`, math:true, row:true,
      opts:[ans].concat(q.xs.map((x, i) => i).filter(i => i !== ans)).map(i => lab(i) + show(i)),
      why:() => `Power first (the step on the size line), then the front number: smallest to largest, ${R.ord.map(i => show(i)).join(" &lt; ")}.` }));
  }
  const fr = i => toF(pow10(q.xs[i], -lead(q.xs[i])));
  const byFront = q.xs.map((x, i) => i).sort((a, b) => fr(a) - fr(b));
  const byAbs = q.xs.map((x, i) => i).sort((a, b) => Math.abs(lead(q.xs[a])) - Math.abs(lead(q.xs[b])) || fr(a) - fr(b));
  const cands = [R.ord, byAbs, byFront, R.ord.slice().reverse(), shuffle(R.ord), shuffle(R.ord), shuffle(R.ord)];
  const seen = new Set(), opts = [];
  cands.forEach(o => { const k = o.join(","); if(!seen.has(k) && opts.length < 4){ seen.add(k); opts.push(o); } });
  /* each number gets a letter, and the choices are orders of the letters: four long lists of numbers are too much to read */
  const LT = "PQRS", tagL = i => `<span class="olab k">${LT[i]}</span>`;
  const listL = `<div class="chips g2">${q.xs.map((x, i) => `<span class="chip">${tagL(i)}${lab(i)}${show(i)}</span>`).join("")}</div>`;
  return MC(Object.assign(base, { q:`Which order is smallest first?${listL}`, math:true, two:true,
    opts:opts.map(o => o.map(i => `<span class="ltr">${LT[i]}</span>`).join(` <span class="lt">&lt;</span> `)),
    why:() => `The power decides first (with negative powers, 10⁻² is bigger than 10⁻⁵); where two share a power, the front number decides: ${R.ord.map(i => `${LT[i]} (${show(i)})`).join(" &lt; ")}.` }));
}
function snMul(L, kind){
  const q = gen(SN, 4, kind);
  const R = SN.derive(q), slips = [];
  if(q.op === "×" && R.pa * R.pb !== R.pr) slips.push({ x:pow10(R.fr, R.pa * R.pb), msg:`The powers add when you multiply, they don't multiply: ${P10H(R.pa)} × ${P10H(R.pb)} = ${P10H(R.pr)}.` });
  if(q.op === "÷" && R.pa + R.pb !== R.pr) slips.push({ x:pow10(R.fr, R.pa + R.pb), msg:`Dividing subtracts the powers: ${P10H(R.pa)} ÷ ${P10H(R.pb)} = ${P10H(R.pr)}.` });
  return ONE({ cat:"sn-calcn", eng:"sn", mq:q, stop:L === "sweet" ? "powers" : L === "mild" ? "group" : "start", set:snSet(q),
    q:`Work it out, and give the answer in scientific notation: ${M(`(${SCIX(q.a)}) ${q.op} (${SCIX(q.b)})`)}`, kind:"sci", ans:R.ans, slips,
    why:() => `Front numbers: ${NUMH(R.fa)} ${q.op} ${NUMH(R.fb)} = ${NUMH(R.fr)}. Powers: ${P10H(R.pa)} ${q.op} ${P10H(R.pb)} = ${P10H(R.pr)}.${R.tidy ? ` Tidy it up so the front number is from 1 up to 10:` : ""} <b>${SCIX(R.ans)}</b>.` });
}
function snCtx(L){
  const q = gen(SN, 4, "ctx");
  const R = SN.derive(q), c = SN.CALC4[q.ctx];
  return ONE({ cat:"sn-ctx", eng:"sn", mq:q, stop:"powers", set:snSet(q), q:c.t + (R.sig ? " Give the answer in scientific notation, to 3 significant figures." : " Give the answer in scientific notation."),
    kind:"sci", ans:R.ans, sf:R.sig, unit:c.u,
    why:() => `${M(`(${SCIX(q.a)}) ${q.op} (${SCIX(q.b)})`)} ${R.sig ? "≈" : "="} <b>${SCIX(R.ans)}${c.u ? " " + c.u : ""}</b> ${c.say}.` });
}
function snEst(L){
  const q = gen(SN, 4, "est");
  const R = SN.derive(q);
  return ONE({ cat:"sn-est", eng:null, q:`Estimate ${M(`(${SCIX(q.a)}) ${q.op} (${SCIX(q.b)})`)} by rounding each front number to 1 significant figure. Give the estimate in scientific notation.`,
    kind:"sci", ans:R.est,
    slips:[{ x:R.ans, msg:"That is the exact answer: round each front number to 1 significant figure first, then work it out." }],
    why:() => `${NUMH(R.fa)} ≈ ${NUMH(R.ea)} and ${NUMH(R.fb)} ≈ ${NUMH(R.eb)}: ${NUMH(R.ea)} ${q.op} ${NUMH(R.eb)} = ${NUMH(R.efr)}, and the powers give ${P10H(R.pr)}. Estimate: <b>${SCIX(R.est)}</b> (the calculator gives ${SCIX(R.ans)}).` });
}
function snCmp(L){
  const meas = pick(["len", "mass", "time"]);
  const q = gen(SN, 1, "compare", (q, R) => toF(R.r2) >= 20, () => { SN.S.set.meas = meas; });
  const R = SN.derive(q), u = snU(q);
  const r2 = R.r2, opts = distinct([r2, pow10(r2, 1), pow10(r2, -1), pow10(r2, 2), pow10(r2, -2)].filter(x => toF(x) >= 1).map(x => `About ${NUMH(x)} times`)).slice(0, 4);
  return MC({ cat:"sn-cmp", eng:"sn", mq:q, stop:"steps", set:snSet(q), math:true,
    q:`${cap(R.A.name)} is about ${SCIX(R.xa)}${UNS(u)}. ${cap(R.B.name)} is about ${SCIX(R.xb)}${UNS(u)}. About how many times ${SN.ADJ[q.m]} is ${R.A.name}?`,
    opts, why:() => `${NUMH(frontOf(R.xa))} ÷ ${NUMH(frontOf(R.xb))} and ${wordN(Math.abs(R.k))} step${Math.abs(R.k) === 1 ? "" : "s"} of × 10: ${SCIX(R.xa)} ÷ ${SCIX(R.xb)} ≈ <b>${NUMH(r2)}</b>.` });
}
const frontOf = x => pow10(x, -lead(x));
const PREQ = [["k", "len", 3], ["m", "len", -3], ["µ", "len", -6], ["n", "len", -9], ["M", "mass", 6], ["G", "time", 9], ["c", "len", -2], ["m", "time", -3], ["µ", "time", -6], ["k", "mass", 3]];
function snPreMean(L){
  const pool = L === "sweet" ? PREQ.filter(p => ["k", "m", "c"].includes(p[0])) : PREQ.filter(p => !["c"].includes(p[0]) && Math.abs(p[2]) >= 3);
  const [p, m, e] = pick(pool), u = SN.MEAS[m].u, name = SN.PRE[p].name;
  const opts = distinct([e, -e, e + 3, e - 3, e > 0 ? e + 6 : e - 6].filter(x => x !== 0).map(x => `1 ${p}${u} = ${P10H(x)} ${u}`)).slice(0, 4);
  return MC({ cat:"sn-pmean", q:`What does the prefix ${name} (${p}) mean? Choose the right one.`, math:true, opts,
    why:() => `${cap(name)} means ${SN.PRE[p].w}: <b>1 ${p}${u} = ${P10H(e)} ${u}</b>.` });
}
function snMis(L){
  const kind = pick(L === "sweet" || L === "mild" ? ["zeros", "sign", "mult"] : ["zeros", "sign", "mult", "order"]);
  if(kind === "zeros"){
    const f = mkD(1, String(rnd(11, 98)).replace(/0$/, "5"), -1), p = rnd(5, 8), x = pow10(f, p), z = zerosOf(x);
    return MC({ cat:"sn-mis", q:`Jo wrote ${NUMH(x)} = ${SCIH(f, z)}. What went wrong?`, math:true,
      opts:[`Jo counted the zeros. The ${f.d[0]} travels ${wordN(p)} places, so it is ${SCIH(f, p)}.`, `The front number should be ${NUMH(pow10(f, 1))}.`, `The power should be negative.`, `Nothing: it is right.`],
      why:() => `The power is how far the first digit travels, not how many zeros there are: ${NUMH(x)} = <b>${SCIH(f, p)}</b>.` });
  }
  if(kind === "sign"){
    const f = mkD(1, String(rnd(11, 98)).replace(/0$/, "5"), -1), p = -rnd(3, 6), x = pow10(f, p);
    return MC({ cat:"sn-mis", q:`Ava wrote ${NUMH(x)} = ${SCIH(f, -p)}. What went wrong?`, math:true,
      opts:[`A number between 0 and 1 has a negative power: it is ${SCIH(f, p)}.`, `The front number should be ${NUMH(pow10(f, 1))}.`, `The power should be ${-p + 1}.`, `Nothing: it is right.`],
      why:() => `${SCIH(f, -p)} is a big number. ${NUMH(x)} is less than 1, so the power is negative: <b>${SCIH(f, p)}</b>.` });
  }
  if(kind === "mult"){
    const a = rnd(2, 4), b = rnd(2, 2), pa = rnd(2, 5), pb = rnd(3, 6);
    return MC({ cat:"sn-mis", q:`Ben worked out ${M(`(${a} × 10${SUP(pa)}) × (${b} × 10${SUP(pb)}) = ${a * b} × 10${SUP(pa * pb)}`)}. What went wrong?`, math:true,
      opts:[`The powers add, they don't multiply: it is ${SCIH(String(a * b), pa + pb)}.`, `The front numbers should add: ${SCIH(String(a + b), pa * pb)}.`, `The powers should be subtracted: ${SCIH(String(a * b), Math.abs(pa - pb))}.`, `Nothing: it is right.`],
      why:() => `${P10H(pa)} × ${P10H(pb)} is ${wordN(pa)} steps then ${wordN(pb)} more: ${P10H(pa + pb)}. So the answer is <b>${SCIH(String(a * b), pa + pb)}</b>.` });
  }
  const fa = mkD(1, String(rnd(51, 98)).replace(/0$/, "5"), -1), fb = mkD(1, String(rnd(11, 49)).replace(/0$/, "5"), -1), pa = -rnd(3, 5), pb = pa + 1;
  return MC({ cat:"sn-mis", q:`Mia says ${SCIH(fa, pa)} is bigger than ${SCIH(fb, pb)} because ${dS(fa)} is bigger than ${dS(fb)}. Is she right?`, math:true,
    opts:[`No: the power decides first. ${P10H(pb)} is bigger than ${P10H(pa)}, so ${SCIH(fb, pb)} is bigger.`, `Yes: the bigger front number wins.`, `Yes: ${-pa} is bigger than ${-pb}.`, `They are equal.`],
    why:() => `As decimals: ${NUMH(pow10(fa, pa))} and ${NUMH(pow10(fb, pb))}. <b>${SCIH(fb, pb)} is bigger</b>: the power is the step on the size line.` });
}

/* =====================================================================
   ROUNDING AND SIGNIFICANT FIGURES
   ===================================================================== */
const rsSet = q => ({ tab:q.tab, kind1:"mix", kind2:"mix", kind3:"mix", pred:false, half:true, dist:true, digit:true, mis:false });
const lvlT = k => RS.levelText(k);
const fx = (x, dp) => fixStr(x, Math.max(0, dp));
function rdLevel(L, kind){
  const q = gen(RS, 1, kind, (q, R) => {
    if(kind === "whole") return L === "sweet" ? q.k <= 2 : q.k >= 2;
    if(kind === "dp") return L === "sweet" ? q.k === -1 : L === "mild" ? q.k === -2 : q.k <= -2;
    return true;
  });
  const R = RS.derive(q), c = R.c, dp = R.dp;
  const slips = [];
  if(R.up) slips.push({ x:R.lo, msg:`That is cutting the digits off (truncating). ${dS(q.x)} is past halfway, so it is nearer ${fx(R.hi, dp)}.` });
  else slips.push({ x:R.hi, msg:`${dS(q.x)} hasn't reached halfway (${dS(R.mid)}), so it is nearer ${fx(R.lo, dp)}.` });
  const other = roundAt(q.x, q.k + (q.k >= 0 ? 1 : 1));
  if(!sameD(other, R.r)) slips.push({ x:other, msg:`That is rounded to ${lvlT(q.k + 1)}: the question asks for ${lvlT(q.k)}.` });
  const ask = c ? `${c.t} Round it ${c.ask}.` : `Round ${NUMH(q.x)} to ${lvlT(q.k)}.`;
  return ONE({ cat:kind === "carry" ? "rd-carry" : kind === "half" ? "rd-half" : "rd-level", eng:"rsf", mq:q, stop:L === "sweet" ? "half" : "zoom", set:rsSet(q),
    q:ask, ans:R.r, form:{ dp }, unit:c ? c.u : "", pre:"≈ ",
    slips, why:() => `${dS(q.x)} is between ${fx(R.lo, dp)} and ${fx(R.hi, dp)}; halfway is ${dS(R.mid)}. ${R.half ? "Exactly halfway rounds up" : `It is nearer ${fx(R.r, dp)}`}: ${dS(q.x)} ≈ <b>${R.rs}</b>${R.carry && dp > 0 ? ` (the 0 at the end shows the level of accuracy)` : ""}.` });
}
function rdLang(L){
  const q = gen(RS, 1, "whole", q => q.k >= 1 && q.k <= 3);
  const R = RS.derive(q);
  const near = k => `To ${lvlT(k)}`;
  return MC({ cat:"rd-lang", q:`${NUMH(q.x)} ≈ ${NUMH(R.rs)}. What level of accuracy was it rounded to?`, opts:[near(q.k), near(q.k - 1), near(q.k + 1), "To 1 decimal place"],
    why:() => `${NUMH(R.rs)} ends on ${lvlT(q.k).replace("the nearest ", "a ")}: it was rounded to <b>${lvlT(q.k)}</b>. ≈ means "approximately equal to".` });
}
const sfHas = (I, c) => I.cat.includes(c);
function sfCount(L){
  const q = gen(RS, 2, "count", (q, R) => {
    const I = R.info; if(I.maybe) return false;
    if(L === "sweet") return (sfHas(I, "lead") || sfHas(I, "in")) && !sfHas(I, "trailD");
    if(L === "mild") return sfHas(I, "trailD");
    return ["lead", "in", "trailD"].filter(c => sfHas(I, c)).length >= 2;
  });
  const R = RS.derive(q), I = R.info, n = I.sure;
  const all = I.ch.filter(c => c !== ".").length, noTrail = I.cat.filter(c => c === "sig" || c === "in").length, noIn = I.cat.filter(c => c === "sig" || c === "trailD").length;
  const slips = [];
  if(all !== n) slips.push({ x:D(String(all)), msg:"That counts every digit. The zeros in front only show where the point is: they aren't significant." });
  if(noTrail !== n) slips.push({ x:D(String(noTrail)), msg:"A 0 at the end, after the point, is significant: it says how precisely it was measured." });
  if(noIn !== n) slips.push({ x:D(String(noIn)), msg:"A 0 between digits that aren't 0 is significant." });
  const stops = ["lead", "in", "trailD"].filter(c => sfHas(I, c));
  return ONE({ cat:"sf-count", eng:"rsf", mq:q, stop:L === "sweet" && stops.length ? stops : "strip", set:rsSet(q),
    q:`How many significant figures does ${NUMH(I.s)} have?`, kind:"int", ans:D(String(n)), slips,
    why:() => `Start at the first digit that isn't 0${sfHas(I, "lead") ? " (the zeros in front aren't significant)" : ""}${sfHas(I, "in") ? "; zeros in between count" : ""}${sfHas(I, "trailD") ? "; zeros at the end after the point count" : ""}: <b>${wordN(n)}</b>.` });
}
function sfRound(L, kind, toSci){
  const q = gen(RS, 2, kind, q => L === "sweet" ? q.n <= 2 : L === "mild" ? q.n === 2 : q.n >= 2);
  const R = RS.derive(q), n = q.n, slips = [];
  if(lead(q.x) < 0){ const w = roundAt(q.x, -n); if(!sameD(w, R.r) && !isZ(w)) slips.push({ x:w, msg:"The zeros in front aren't significant: start counting at the first digit that isn't 0." }); }
  if(R.k > 0){ const w = D(R.r.d.padEnd(n, "0")); if(!sameD(w, R.r)) slips.push({ x:w, msg:`That is just the significant figures, and it loses the size: keep the zeros that hold the places (${R.rs}).` }); }
  if(R.up){ const t = truncAt(q.x, R.k); slips.push({ x:t, msg:"That is cutting the digits off (truncating), not rounding: check the next digit." }); }
  const sfs = `${wordN(n)} significant figure${n === 1 ? "" : "s"}`;
  if(toSci) return ONE({ cat:"sf-round", q:`Round ${NUMH(q.x)} to ${sfs}, and write the answer in scientific notation.`, kind:"sci", ans:R.r, sf:n, slips,
    why:() => `${dS(q.x)} ≈ ${R.rs} (${sfs}) = <b>${SCIH(fx(frontOf(R.r), n - 1), lead(R.r))}</b>.` });
  return ONE({ cat:"sf-round", eng:"rsf", mq:q, stop:L === "sweet" ? "nth" : "count", set:rsSet(q), q:`Round ${NUMH(q.x)} to ${sfs}.`, ans:R.r, form:{ dp:R.dp }, pre:"≈ ", slips,
    why:() => `The ${["", "first", "second", "third", "fourth"][n] || n + "th"} significant figure is in the ${RS.PLACES[R.k]} place, so round to ${R.place}: ${dS(q.x)} ≈ <b>${R.rs}</b>.` });
}
function sfUnits(L){
  const q = gen(RS, 2, "units");
  const R = RS.derive(q), U = R.U, s = R.strs, mm = R.vals[2];
  const digits = dP(mm).replace(/\D/g, "").replace(/^0+/, "").length;
  return ONE({ cat:"sf-units", eng:"rsf", mq:q, stop:"three", set:rsSet(q), q:`${NUMH(s[0])}${UNS(U[0])} = ${NUMH(s[1])}${UNS(U[1])} = ${NUMH(s[2])}${UNS(U[2])}. How many significant figures does this measurement have?`,
    kind:"int", ans:D(String(R.n)), slips:digits !== R.n ? [{ x:D(String(digits)), msg:`The zeros in ${dS(mm)} ${U[2]} only show where the point is: they change with the unit.` }] : [],
    why:() => `The same digits (${q.v.d.split("").join(", ")}) hold the measurement in all three units: <b>${wordN(R.n)}</b>. The zeros only show where the point is.` });
}
function rdTrunc(L, round){
  const q = gen(RS, 3, "trunc");
  const R = RS.derive(q), dp = -q.k;
  return ONE({ cat:"rd-trunc", eng:"rsf", mq:q, stop:"zoom", set:rsSet(q),
    q:`${round ? "Round" : "Truncate"} ${NUMH(q.x)} to ${lvlT(q.k)}.`, ans:round ? R.r : R.tr, form:{ dp }, pre:round ? "≈ " : "",
    slips:[{ x:round ? R.tr : R.r, msg:round ? "That is truncating (cutting off): rounding goes to the nearer mark." : "That is rounding: truncating just cuts the digits off after the level of accuracy." }],
    why:() => `Truncating keeps the digits up to ${lvlT(q.k)}: ${R.trs}. Rounding goes to the nearer mark: ${R.rs}. ${round ? `<b>${R.rs}</b>` : `<b>${R.trs}</b>`}.` });
}
function rdEarly(L){
  const q = gen(RS, 3, "early", (q, R) => !sameD(R.endAns, R.earlyAns));
  const R = RS.derive(q), c = R.c, f = c.first, money = !!c.second.money;
  const ask = q.gen ? c.t : `${c.t} Keep every digit until the end, and give the answer to ${money ? "the nearest cent" : lvlT(c.k)}.`;
  return ONE({ cat:"rd-early", eng:"rsf", mq:q, stop:"full", set:rsSet(q), q:ask + (q.gen ? " Keep every digit until the end." : ""),
    ans:R.endAns, form:{ dp:R.dp }, pre:money ? "$" : "", unit:money ? "" : (c.second.u || ""),
    slips:[{ x:R.earlyAns, msg:`That is what rounding the ${f.name} early gives (${R.e1s}). Keep every digit until the end, and round only the answer.` }],
    why:() => `Keep every digit: ${f.pi ? "π" : f.ex} ${f.approx || f.pi ? "≈" : "="} ${R.v1s}${f.approx ? "…" : ""}, then the answer ${dS(R.full)}${f.approx ? "…" : ""} ≈ <b>${money ? "$" : ""}${fx(R.endAns, R.dp)}</b>. Rounding early gives ${money ? "$" : ""}${fx(R.earlyAns, R.dp)}.` });
}
function rdMis(L){
  const kind = pick(L === "sweet" ? ["trunc", "stages"] : ["stages", "zeros", "trail", "trunc"]);
  if(kind === "stages"){
    const a = rnd(1, 9), b = rnd(0, 8), c = rnd(5, 9), x = D(`${a}.${b}4${c}`);
    return MC({ cat:"rd-mis", q:`Sam rounded ${NUMH(x)} to 1 decimal place like this: ${NUMH(x)} ≈ ${a}.${b}5 ≈ ${a}.${b + 1}. What went wrong?`,
      opts:[`He rounded twice. Round once, from the original: the digit after the tenths is 4, so ${NUMH(x)} ≈ ${a}.${b}.`, `Nothing: it is right.`, `He should stop at ${a}.${b}5.`, `He should round up to ${a + 1}.0.`],
      why:() => `Rounding in stages can push it over halfway. ${NUMH(x)} is between ${a}.${b} and ${a}.${b + 1}, before halfway (${a}.${b}5): <b>${NUMH(x)} ≈ ${a}.${b}</b>.` });
  }
  if(kind === "zeros"){
    const d1 = rnd(1, 8), d2 = rnd(1, 9), d3 = rnd(1, 9), x = D(`0.0${d1}${d2}${d3}`), r = roundAt(x, -3), w = roundAt(x, -2);
    return MC({ cat:"rd-mis", q:`Mia rounded ${NUMH(x)} to 2 significant figures and got ${NUMH(fx(w, 2))}. What went wrong?`,
      opts:[`The zero in front isn't significant: start at the ${d1}. To 2 significant figures it is ${NUMH(fx(r, 3))}.`, `Nothing: it is right.`, `It should be ${NUMH(fx(roundAt(x, -1), 1))}.`, `She should have written ${NUMH(String(d1) + String(d2))}.`],
      why:() => `The first significant figure is the ${d1}, the second is the ${d2}: <b>${NUMH(x)} ≈ ${NUMH(fx(r, 3))}</b>.` });
  }
  if(kind === "trail"){
    const a = rnd(1, 9), b = rnd(1, 9), u = pick(["m", "kg", "L"]);
    return MC({ cat:"rd-mis", q:`Leo says ${NUMH(`${a}.${b}0`)} ${u} has 2 significant figures, because a 0 at the end doesn't count. Is he right?`,
      opts:[`No: a 0 at the end, after the point, is significant. It has 3 significant figures: it was measured to 2 decimal places.`, `Yes: zeros at the end never count.`, `No: it has 4 significant figures.`, `Yes: ${a}.${b}0 is the same as ${a}.${b}.`],
      why:() => `${a}.${b}0 is equal to ${a}.${b} in value, but the 0 shows it was measured to the nearest hundredth: <b>3 significant figures</b>.` });
  }
  const a = rnd(1, 9), b = rnd(1, 8), c = rnd(5, 9), x = D(`${a}.${b}${c}`);
  return MC({ cat:"rd-mis", q:`Ali rounded ${NUMH(x)} to 1 decimal place and got ${a}.${b}. What went wrong?`,
    opts:[`He cut the digits off (truncated). ${NUMH(x)} is past halfway, so it rounds to ${a}.${b + 1}.`, `Nothing: it is right.`, `It should be ${a}.${b}${c}0.`, `It should be ${a + 1}.`],
    why:() => `The digit after the tenths is ${c}, 5 or more: <b>${NUMH(x)} ≈ ${a}.${b + 1}</b>.` });
}

/* =====================================================================
   ABSOLUTE AND PERCENTAGE ERROR
   ===================================================================== */
const erSet = q => ({ tab:q.tab, kind1:"mix", kind2:"mix", kind3:"mix", count:true, tryit:true, lim:true, mis:false });
const noun = I => I.short.replace(/^(a|an) /, "");
const rd = (q, I) => `${NUMH(q.r)}${UNS(I.u)}`;
const numbered = I => `${cap(I.short)} is numbered every ${I.lab} ${I.u}, with ${wordN(I.div)} equal spaces between the numbers.`;
function erPrec(L, kind, words){
  const q = gen(ER, 1, kind), R = ER.derive(q), I = R.I, slips = [];
  if(I.type !== "digital") slips.push({ x:D(I.lab), msg:"That is the gap between the numbered marks: count the spaces between them, and share it out." });
  slips.push({ x:R.a, msg:"That is half a division (the absolute error): the precision is the whole smallest division." });
  if(I.type === "digital") slips.push({ x:D("1"), msg:"Look at the place of the last digit on the display." });
  const ask = I.type === "digital" ? `${cap(I.name)} shows ${CALCH(fixStr(q.r, I.dp, false))} ${I.u}. What is its precision?`
    : words ? `${numbered(I)} What is its precision (its smallest division)?` : `What is the precision of the ${noun(I)} in the model (its smallest division)?`;
  return ONE({ cat:"er-prec", eng:"err", mq:q, stop:I.type === "digital" ? "display" : L === "sweet" ? "count" : "zoom", set:erSet(q), q:ask, ans:R.p, unit:I.u, slips,
    why:() => I.type === "digital" ? `The last digit is in the ${R.p.d === "1" && R.p.e < 0 ? ER.PLACES[R.p.e] : "ones"} place, so the display goes up in steps of <b>${NUMH(R.p)} ${I.u}</b>.`
      : `The numbers go up in ${I.lab} ${I.u}, with ${wordN(I.div)} spaces between them: ${I.lab} ÷ ${I.div} = <b>${NUMH(R.p)} ${I.u}</b>.` });
}
function erRead(L, kind){
  const q = gen(ER, 1, kind, (q, R) => !sameD(q.r, R.labA) && !sameD(q.r, R.labB)), R = ER.derive(q), I = R.I;
  return ONE({ cat:"er-read", eng:"err", mq:q, stop:"prec", set:erSet(q), q:`What does the ${noun(I)} in the model read, to the nearest mark?`, ans:q.r, unit:I.u,
    slips:[{ x:R.labA, msg:"That is the numbered mark below: count the small divisions past it." }, { x:R.labB, msg:"That is the numbered mark above: count the small divisions." }],
    why:() => `It is ${wordN(Math.round(toF(subD(q.r, R.labA)) / toF(R.p)))} division${Math.round(toF(subD(q.r, R.labA)) / toF(R.p)) === 1 ? "" : "s"} of ${NUMH(R.p)} ${I.u} past ${NUMH(R.labA)}: <b>${NUMH(q.r)} ${I.u}</b>.` });
}
function erAbs(L, kind, words){
  const q = gen(ER, 2, kind), R = ER.derive(q), I = R.I;
  const ask = I.type === "digital" ? `${cap(I.name)} shows ${CALCH(fixStr(q.r, I.dp, false))} ${I.u}. What is the absolute error of this reading?`
    : words ? `${cap(I.name)} reads ${rd(q, I)}. What is the absolute error?` : `The ${noun(I)} in the model reads ${rd(q, I)}. What is the absolute error of this reading?`;
  return ONE({ cat:"er-abs", eng:"err", mq:q, stop:["where", "try"], set:erSet(q), q:ask, ans:R.a, unit:I.u,
    slips:[{ x:R.p, msg:"That is a whole division (the precision). The true value is at most half a division from the reading." }],
    why:() => `The precision is ${NUMH(R.p)} ${I.u}, and the true value is within half a division either side: ½ × ${NUMH(R.p)} = <b>${NUMH(R.a)} ${I.u}</b>.` });
}
function erLim(L, kind, words){
  const q = gen(ER, 2, kind), R = ER.derive(q), I = R.I;
  const ask = I.type === "digital" ? `${cap(I.name)} shows ${CALCH(fixStr(q.r, I.dp, false))} ${I.u}. Between which two values is the true value?`
    : words ? `${cap(I.name)} reads ${rd(q, I)}. Between which two values is the true value?` : `The ${noun(I)} in the model reads ${rd(q, I)}. Between which two values is the true value?`;
  return TWO({ cat:"er-lim", eng:"err", mq:q, stop:"abs", set:erSet(q), q:ask, ans:[R.lo, R.hi], unit:I.u,
    slips:[[{ x:subD(q.r, R.p), msg:"That is a whole division away: the true value is within half a division." }], [{ x:addD(q.r, R.p), msg:"That is a whole division away: the true value is within half a division." }]],
    why:() => `Absolute error = ½ × ${NUMH(R.p)} = ${NUMH(R.a)} ${I.u}, so ${NUMH(q.r)} ± ${NUMH(R.a)}: between <b>${NUMH(R.lo)}</b> and <b>${NUMH(R.hi)} ${I.u}</b>.` });
}
function limGiven(L){
  const q = gen(ER, 3, "given"), R = ER.derive(q), g = R.g;
  return TWO({ cat:"er-lim", q:`${g.what} is ${NUMH(q.r)}${UNS(g.u)}, measured to the nearest ${NUMH(q.p)}${UNS(g.u)}. Between which two values is the true ${g.what.replace(/^A /, "").toLowerCase()}?`, ans:[R.lo, R.hi], unit:g.u,
    slips:[[{ x:subD(q.r, q.p), msg:"That is a whole step away: the true value is within half of it." }], [{ x:addD(q.r, q.p), msg:"That is a whole step away: the true value is within half of it." }]],
    why:() => `Absolute error = ½ × ${NUMH(q.p)} = ${NUMH(R.a)} ${g.u}: between <b>${NUMH(R.lo)}</b> and <b>${NUMH(R.hi)} ${g.u}</b>.` });
}
const pctAsk = P => P.exact ? "" : isZ(roundAt(P.x, -2)) ? " Give it to 2 significant figures." : " Give it to 2 decimal places.";
function erPct(L, kind){
  const q = gen(ER, 3, kind, (q, R) => (L === "mild" ? R.pct.exact : true) && !isZ(R.pct.v));
  const R = ER.derive(q), P = R.pct;
  let ask, u;
  if(kind === "given"){ const g = R.g; u = g.u; ask = `${g.what} is ${NUMH(q.r)}${UNS(u)}, measured to the nearest ${NUMH(q.p)}${UNS(u)}. What is the percentage error?`; }
  else { const I = R.I; u = I.u; ask = `${cap(I.name)} measures ${/^(the|a|an|some) /.test(q.thing) ? q.thing : "the " + q.thing} as ${NUMH(q.r)}${UNS(u)}. What is the percentage error?`; }
  const slips = [{ x:divD(mulD(R.p, D("100")), q.r, 14).x, msg:"That uses the whole precision. The absolute error is half of it." },
    { x:divD(mulD(q.r, D("100")), R.a, 14).x, msg:"That divides the wrong way: the error is a small part of the measurement, so divide the error by the measurement." },
    { x:divD(R.a, q.r, 14).x, msg:"Nearly: multiply by 100 to make it a percentage." }];
  return ONE({ cat:"er-pct", eng:"err", mq:q, stop:"zoom", set:erSet(q), q:ask + pctAsk(P), kind:"pct", ans:P.x, pct:P, unit:"%", slips,
    why:() => `Absolute error = ½ × ${NUMH(R.p)} = ${NUMH(R.a)} ${u}. Percentage error = ${NUMH(R.a)} ÷ ${NUMH(q.r)} × 100% ${P.exact ? "=" : "≈"} <b>${P.s}%</b>.` });
}
function erCmp(L){
  const q = gen(ER, 3, "compare", (q, R) => R.A.pct.s !== R.B.pct.s), R = ER.derive(q), c = R.c;
  const A = `the ${c.a.name.replace(/^the /, "")}`, B = `the ${c.b.name.replace(/^the /, "")}`;
  const same = !c.a.p && !c.b.p;
  const good = R.better === "A" ? A : B, bad = R.better === "A" ? B : A;
  return MC({ cat:"er-cmp", eng:"err", mq:q, stop:"whole", set:erSet(q),
    q:`${c.t} ${cap(A)}: ${NUMH(R.A.r)}${UNS(c.u)}. ${cap(B)}: ${NUMH(R.B.r)}${UNS(c.u)}. Which measurement is more accurate?`,
    opts:[cap(good), cap(bad), same ? "They are equally accurate: the absolute error is the same" : "They are equally accurate: both are to the nearest mark"],
    why:() => `Percentage errors: ${A} ${R.A.pct.exact ? "" : "≈ "}${R.A.pct.s}%, ${B} ${R.B.pct.exact ? "" : "≈ "}${R.B.pct.s}%. The smaller percentage error is more accurate: <b>${good}</b>.${same ? " The same absolute error is a smaller part of a bigger measurement." : ""}` });
}
function erMore(L){
  const [a, b] = pick([["k5", "k20"], ["mm", "half"], ["c2", "c10"], ["t1", "t2"], ["c10", "jug"]]), A = ER.INST[a], B = ER.INST[b];
  const p = I => ER.precOf(I);
  return MC({ cat:"er-more", q:`Which is more precise: ${A.name}, or ${B.name}?`, opts:[cap(A.name), cap(B.name), "Both are equally precise"],
    why:() => `The smaller the smallest division, the more precise: ${NUMH(p(A))} ${A.u} is smaller than ${NUMH(p(B))} ${B.u}, so <b>${A.name}</b> is more precise.` });
}
function erBack(L, v){
  v = v || pick(["prec", "meas", "short"]);
  if(v === "prec"){
    const [u, ps] = pick([["m", ["0.1", "0.01"]], ["kg", ["0.1", "0.5"]], ["L", ["0.05", "0.1"]], ["s", ["0.01", "0.1"]]]), p = D(pick(ps)), a = mulD(p, D("0.5"));
    const r = mulD(p, D(String(rnd(25, 180))));
    return ONE({ cat:"er-back", q:`A measurement is written as ${NUMH(r)}${UNS(u)} ± ${NUMH(a)}${UNS(u)}. What is the precision of the instrument that measured it?`, ans:p, unit:u,
      slips:[{ x:a, msg:"That is the absolute error. The precision is the whole division: twice the absolute error." }],
      why:() => `± ${NUMH(a)} is the absolute error, half the precision: precision = 2 × ${NUMH(a)} = <b>${NUMH(p)} ${u}</b>.` });
  }
  if(v === "meas"){
    for(let t = 0; t < 60; t++){
      const a = D(pick(["0.5", "0.05", "5", "0.25", "0.1", "2.5"])), pc = D(pick(["1", "2", "4", "5", "10", "0.5", "2.5", "0.2"]));
      const r = divD(mulD(a, D("100")), pc, 10);
      if(!r.exact || sigs(r.x) > 3 || toF(r.x) > 5000) continue;
      const u = pick(["kg", "m", "L"]);
      return ONE({ cat:"er-back", q:`A measurement has an absolute error of ${NUMH(a)}${UNS(u)} and a percentage error of ${NUMH(pc)}%. What was the measurement?`, ans:r.x, unit:u,
        slips:[{ x:divD(mulD(a, pc), D("100"), 10).x, msg:"Work backwards: the absolute error is the percentage error of the measurement, so measurement = error ÷ percentage × 100." }],
        why:() => `${NUMH(a)} is ${NUMH(pc)}% of the measurement, so 1% is ${NUMH(divD(a, pc, 10).x)} and 100% is <b>${NUMH(r.x)} ${u}</b>.` });
    }
  }
  const [lbl, p, u] = pick([["a ruler marked in millimetres", "1", "mm"], ["a kitchen scale marked every 5 g", "5", "g"], ["a measuring cylinder marked every 2 mL", "2", "mL"], ["a stopwatch that shows hundredths of a second", "0.01", "s"]]);
  const pc = D(pick(["1", "2", "0.5"])), a = mulD(D(p), D("0.5")), r = divD(mulD(a, D("100")), pc, 10).x;
  return ONE({ cat:"er-back", q:`You measure with ${lbl}. What is the smallest measurement that would have a percentage error of ${NUMH(pc)}% or less?`, ans:r, unit:u,
    slips:[{ x:divD(mulD(D(p), D("100")), pc, 10).x, msg:"The absolute error is half the precision: use that, not the whole division." }],
    why:() => `Absolute error = ½ × ${p} = ${NUMH(a)} ${u}. ${NUMH(a)} is ${NUMH(pc)}% of the measurement when the measurement is ${NUMH(a)} ÷ ${NUMH(pc)} × 100 = <b>${NUMH(r)} ${u}</b>; anything longer has a smaller percentage error.` });
}
function erMis(L){
  const kind = pick(L === "sweet" || L === "mild" ? ["half", "gap"] : ["half", "gap", "div", "pct"]);
  if(kind === "half"){
    const I = ER.INST[pick(["jug", "c2", "k20", "bath", "t2"])], p = ER.precOf(I);
    return MC({ cat:"er-mis", q:`Ella says the absolute error of ${I.name} is ${NUMH(p)} ${I.u}. Is she right?`,
      opts:[`No: the absolute error is half the precision, ${NUMH(mulD(p, D("0.5")))} ${I.u}.`, `Yes: the absolute error is the smallest division.`, `No: it is twice the precision, ${NUMH(mulD(p, D("2")))} ${I.u}.`, `No: it is the gap between the numbered marks.`],
      why:() => `The true value is within half a division of the reading: <b>${NUMH(mulD(p, D("0.5")))} ${I.u}</b>.` });
  }
  if(kind === "gap"){
    const I = ER.INST[pick(["mm", "k5", "c10", "t1", "metre"])], p = ER.precOf(I);
    return MC({ cat:"er-mis", q:`${cap(I.short)} is numbered every ${I.lab} ${I.u}, with ${wordN(I.div)} spaces between the numbers. Noah says its precision is ${I.lab} ${I.u}. Is he right?`,
      opts:[`No: the precision is the smallest division, ${I.lab} ÷ ${I.div} = ${NUMH(p)} ${I.u}.`, `Yes: the numbers go up in ${I.lab} ${I.u}.`, `No: it is ${I.lab} × ${I.div} = ${NUMH(mulD(D(I.lab), D(String(I.div))))} ${I.u}.`, `No: it is half of ${I.lab} ${I.u}.`],
      why:() => `The precision is the smallest division, not the gap between the numbers: <b>${NUMH(p)} ${I.u}</b>.` });
  }
  const q = gen(ER, 3, "given", (q, R) => !isZ(R.pct.v)), R = ER.derive(q), u = R.g.u;
  if(kind === "div"){
    const w = divD(mulD(q.r, D("100")), R.a, 6).x;
    return MC({ cat:"er-mis", q:`${NUMH(q.r)} ${u} is measured to the nearest ${NUMH(q.p)} ${u}. Kai works out the percentage error as ${NUMH(q.r)} ÷ ${NUMH(R.a)} × 100% = ${NUMH(roundSig(w, 4))}%. What went wrong?`,
      opts:[`He divided the wrong way: it is ${NUMH(R.a)} ÷ ${NUMH(q.r)} × 100% ${R.pct.exact ? "=" : "≈"} ${R.pct.s}%.`, `He should have used ${NUMH(q.p)}, not ${NUMH(R.a)}.`, `He should not multiply by 100.`, `Nothing: it is right.`],
      why:() => `The error is a small part of the measurement, so the percentage error is small: ${NUMH(R.a)} ÷ ${NUMH(q.r)} × 100% ${R.pct.exact ? "=" : "≈"} <b>${R.pct.s}%</b>.` });
  }
  const w = pctOf2(q.p, q.r);
  return MC({ cat:"er-mis", q:`${NUMH(q.r)} ${u} is measured to the nearest ${NUMH(q.p)} ${u}. Zoe works out the percentage error as ${NUMH(q.p)} ÷ ${NUMH(q.r)} × 100% ${w.exact ? "=" : "≈"} ${w.s}%. What went wrong?`,
    opts:[`She used the precision. The absolute error is half of it, ${NUMH(R.a)} ${u}: ${R.pct.exact ? "" : "about "}${R.pct.s}%.`, `She divided the wrong way.`, `She should divide by 100, not multiply.`, `Nothing: it is right.`],
    why:() => `Absolute error = ½ × ${NUMH(q.p)} = ${NUMH(R.a)} ${u}; percentage error = ${NUMH(R.a)} ÷ ${NUMH(q.r)} × 100% ${R.pct.exact ? "=" : "≈"} <b>${R.pct.s}%</b>.` });
}
const pctOf2 = (a, r) => ER.pctOf(a, r);

/* =====================================================================
   THE PAPERS — ten a level. The ladder: Sweet and Mild keep the tool's
   model beside the question (Sweet stops it later, so more of the
   method shows); Medium asks in words and offers the model on request;
   Spicy has no model, and works backwards, in context and with spotted
   mistakes. Within a paper no two questions in a row are the same kind.
   ===================================================================== */
const PLANS = {
  sn:{
    sweet:[() => snPre("sweet"), () => snWrite("sweet", "big"), () => snWrite("sweet", "small"), () => snBack("sweet", false), () => snBack("sweet", true),
      () => snOrder("sweet", "big"), () => snMul("sweet", "mul"), () => snMul("sweet", "div"), () => snPreMean("sweet"), () => snCalc("sweet")],
    mild:[() => snPre("mild"), () => snWrite("mild", "big"), () => snWrite("mild", "prefix"), () => snBack("mild"), () => snCalc("mild"),
      () => snOrder("mild", "small"), () => snMul("mild", "tidy"), () => snMul("mild", "neg"), () => snPreMean("mild"), () => snMis("mild")],
    medium:[() => snPre("medium"), () => snWrite("medium", "prefix"), () => snWrite("medium", "small"), () => snBack("medium"), () => snOrder("medium", "mixed"),
      () => snMul("medium", "neg"), () => snMul("medium", "tidy"), () => snEst("medium"), () => snCmp("medium"), () => snMis("medium")],
    spicy:[() => snPre("spicy"), () => snWrite("spicy", "prefix"), () => snOrder("spicy", "ctx"), () => snMul("spicy", "neg"), () => snMul("spicy", "tidy"),
      () => snCtx("spicy"), () => snCtx("spicy"), () => snEst("spicy"), () => snCmp("spicy"), () => snMis("spicy")]
  },
  rsf:{
    sweet:[() => rdLevel("sweet", "whole"), () => rdLevel("sweet", "dp"), () => rdLevel("sweet", "nearest"), () => rdLevel("sweet", "half"), () => rdLevel("sweet", "ctx"),
      () => sfCount("sweet"), () => sfRound("sweet", "big"), () => sfRound("sweet", "small"), () => rdTrunc("sweet", false), () => rdLang("sweet")],
    mild:[() => rdLevel("mild", "whole"), () => rdLevel("mild", "dp"), () => rdLevel("mild", "carry"), () => rdLevel("mild", "half"), () => sfCount("mild"),
      () => sfRound("mild", "small"), () => sfRound("mild", "big"), () => sfUnits("mild"), () => rdTrunc("mild", true), () => rdMis("mild")],
    medium:[() => rdLevel("medium", "dp"), () => rdLevel("medium", "carry"), () => rdLevel("medium", "ctx"), () => sfCount("medium"), () => sfRound("medium", "zeros"),
      () => sfUnits("medium"), () => sfRound("medium", "small"), () => rdEarly("medium"), () => rdTrunc("medium", false), () => rdMis("medium")],
    spicy:[() => rdLevel("spicy", "carry"), () => sfRound("spicy", "zeros"), () => sfCount("spicy"), () => sfRound("spicy", "big"), () => sfRound("spicy", "small", true),
      () => rdEarly("spicy"), () => rdEarly("spicy"), () => rdTrunc("spicy", true), () => rdMis("spicy"), () => rdLevel("spicy", "dp")]
  },
  err:{
    sweet:[() => erPrec("sweet", "ruler"), () => erPrec("sweet", "cyl"), () => erPrec("sweet", "scale"), () => erPrec("sweet", "digital"), () => erRead("sweet", pick(["ruler", "thermo"])),
      () => erRead("sweet", pick(["cyl", "scale"])), () => erAbs("sweet", pick(["ruler", "cyl"])), () => erAbs("sweet", pick(["scale", "thermo"])), () => erLim("sweet", pick(["ruler", "cyl", "scale"])), () => erMore("sweet")],
    mild:[() => erPrec("mild", "thermo", true), () => erPrec("mild", pick(["ruler", "cyl", "scale"]), true), () => erPrec("mild", "digital"), () => erAbs("mild", pick(["ruler", "thermo", "cyl", "scale"])), () => erAbs("mild", "digital"),
      () => erLim("mild", pick(["ruler", "cyl"])), () => erLim("mild", pick(["thermo", "scale", "digital"])), () => erPct("mild", "given"), () => erPct("mild", "one"), () => erMis("mild")],
    medium:[() => erPrec("medium", pick(["ruler", "thermo", "cyl", "scale"]), true), () => erAbs("medium", pick(["ruler", "thermo", "cyl", "scale"]), true), () => erLim("medium", pick(["ruler", "cyl", "scale", "digital"]), true), () => erPct("medium", "given"), () => erPct("medium", "one"),
      () => erPct("medium", "given"), () => erCmp("medium"), () => erCmp("medium"), () => erBack("medium", "prec"), () => erMis("medium")],
    spicy:[() => erAbs("spicy", pick(["cyl", "scale", "digital"]), true), () => limGiven("spicy"), () => erPct("spicy", "given"), () => erPct("spicy", "one"), () => erPct("spicy", "given"),
      () => erCmp("spicy"), () => erCmp("spicy"), () => erBack("spicy", "meas"), () => erBack("spicy", "short"), () => erMis("spicy")]
  }
};
/* no two of a kind in a row, if it can be helped */
function spread(items){
  const out = [], left = items.slice();
  while(left.length){
    const prev = out.length ? out[out.length - 1].cat : null;
    let i = left.findIndex(x => x.cat !== prev);
    if(i < 0) i = 0;
    out.push(left.splice(i, 1)[0]);
  }
  return out;
}
function buildPaper(level){
  let items;
  if(CFG.scope === "mix"){
    const order = shuffle(["sn", "rsf", "err"]), take = {};
    order.forEach(k => { take[k] = shuffle(PLANS[k][level].slice()); });
    items = [];
    for(let i = 0; i < QUIZ_N; i++){ const k = order[i % 3]; items.push(take[k].pop()()); }
  } else items = shuffle(PLANS[CFG.scope][level].slice()).map(f => f());
  items = spread(items);
  if(level === "medium") items.forEach(it => { if(it.mq) it.gate = true; });
  return items;
}

/* =====================================================================
   THE MODEL ON THE BOARD: the right tool's engine, its steps, its board
   ===================================================================== */
const MS = { step:1, pr:1, tw:null, speed:1 };
let E = null;                                        /* the engine on the board */
const onRequest = () => Q.levelKey === "medium";
const gated = it => !!(it && it.mq && it.gate && !it.settled && !it.modelOpen);
const lastStepM = () => E ? E.ST.length - 1 : 0;
function limitStep(){
  if(!MQ || !MQ.mq || !E) return 1;
  if(MQ.settled || MQ.stop === "last") return lastStepM();
  const ids = Array.isArray(MQ.stop) ? MQ.stop : [MQ.stop];
  let best = -1;
  ids.forEach(id => { const i = E.IDX[id]; if(i != null && i > best) best = i; });
  return best < 1 ? 1 : best;
}
const VIEW = { sn:"The size line", rsf:"The number line", err:"The instrument" };
/* what the panel shows for THIS question (the same words in the tag and in "Stuck? You can ask for …") */
const viewName = it => !it.mq ? VIEW[it.eng] : it.eng === "rsf" && it.mq.tab === 2 && it.mq.kind !== "big" && it.mq.kind !== "small" && it.mq.kind !== "zeros" ? "The digits"
  : it.eng === "sn" && it.mq.tab === 2 ? "The digits travel" : it.eng === "err" && it.mq.tab === 3 ? "The double number line" : VIEW[it.eng];
function loadModel(it, force){
  if(MQ === it && !force) return;
  MQ = it; MS.tw = null;
  if(!it || !it.mq){ E = null; return; }
  E = ENG[it.eng];
  Object.assign(E.S.set, it.set || {});
  E.S.q = it.mq; E.S.R = E.derive(it.mq); E.S.est = null; E.S.tw = null;
  E.buildSteps(); if(E.reset) E.reset();
  hintKey = "";
  MS.step = clamp(it.mStep || 1, 1, limitStep()); MS.pr = 1;
  $("viewTag").textContent = viewName(it);
}
function renderBoardQ(){
  const svg = $("board");
  if(!E || !E.S.q){ svg.textContent = ""; return; }
  E.S.step = MS.step; E.S.pr = MS.pr;
  E.layoutBoard(); E.renderBoard();
}
let hintKey = "";
const LOCK = `<span class="lock">Check your answer to see the rest.</span>`;
const stepHTML = (i, lim) => { const s = E.ST[i]; return s ? `<span><b>${i}. ${s.t}</b> ${s.tip || ""}${i >= lim && lim < lastStepM() && !MS.tw ? " " + LOCK : ""}</span>` : ""; };
function fitHint(){
  const h = $("bHint"), key = MQ && (MQ.eng + "|" + E.ST.length + "|" + (MQ.settled ? 1 : 0)) + "@" + h.clientWidth;
  if(key === hintKey) return;
  hintKey = key;
  const keep = h.innerHTML; h.style.minHeight = "";
  let mx = 0; const lim = limitStep();
  E.ST.forEach((s, i) => { if(!i || i > lim) return; h.innerHTML = stepHTML(i, lim); mx = Math.max(mx, h.scrollHeight); });
  h.innerHTML = keep; h.dataset.sig = "\u0000";
  h.style.minHeight = mx + "px";
}
function renderHint(){
  const h = $("bHint");
  if(!E || gated(MQ)){ if(h.dataset.sig !== ""){ h.innerHTML = ""; h.dataset.sig = ""; h.style.minHeight = ""; } return; }
  fitHint();
  const html = stepHTML(MS.step, limitStep());
  if(h.dataset.sig !== html){ h.innerHTML = html; h.dataset.sig = html; }
}
function panelHead(){
  const has = !!E && !gated(MQ);
  $("stepBox").style.visibility = has ? "" : "hidden";
  if(!has) return;
  const n = lastStepM(), k = MS.step, st = E.ST[k], lim = limitStep();
  $("stepCap").innerHTML = `<b>${k}/${n}</b> ${st ? st.t : ""}`;
  $("mBack").disabled = k <= 1 && !MS.tw;
  const locked = k >= lim && lim < n && !MS.tw;
  $("mNext").disabled = k >= lim && !MS.tw;
  $("mNext").innerHTML = locked ? "Check first" : "Show me &#9656;";
  $("mNext").title = locked ? "Check your answer to see the rest" : "Next step";
}
function paintModel(){
  const it = MQ, none = !it || !it.mq;
  $("work").classList.toggle("noModel", none);
  $("boardCard").hidden = none;
  if(none) return;
  const g = gated(it);
  $("gate").hidden = !g;
  $("boardCard").classList.toggle("isGated", g);
  if(g){ $("board").textContent = ""; if(E && E.reset) E.reset(); renderHint(); panelHead(); return; }
  renderBoardQ(); renderHint(); panelHead();
  it.mStep = MS.step;
}
let raf = 0, lastT = 0;
function wake(){ if(!raf){ lastT = performance.now(); raf = requestAnimationFrame(loop); } }
function loop(now){
  raf = 0;
  const dt = Math.min(64, Math.max(0, now - lastT)) * (MS.speed || 1); lastT = now;
  let busy = false;
  if(MS.tw){
    MS.pr += MS.tw.dir * dt / MS.tw.dur;
    if(MS.tw.dir > 0 && MS.pr >= 1){ MS.pr = 1; MS.tw = null; }
    else if(MS.tw.dir < 0 && MS.pr <= 0){ MS.step--; MS.pr = 1; MS.tw = null; }
    else busy = true;
  }
  paintModel();
  if(busy && !raf) raf = requestAnimationFrame(loop);
}
function startTw(dir){
  const st = E && E.ST[MS.step];
  if(reduceMotion){ if(dir > 0) MS.pr = 1; else { MS.step--; MS.pr = 1; } MS.tw = null; paintModel(); return; }
  MS.tw = { dir, dur:st && st.dur || 1300 };
  wake();
}
function modelNext(){
  if(!MQ || !MQ.mq || gated(MQ)) return;
  if(MS.tw){ if(MS.tw.dir > 0){ MS.pr = 1; MS.tw = null; paintModel(); } else { MS.tw.dir = 1; wake(); } return; }
  if(MS.step >= limitStep()) return;
  MS.step++; MS.pr = 0; startTw(1);
}
function modelBack(){
  if(!MQ || !MQ.mq || gated(MQ)) return;
  if(MS.tw){ if(MS.tw.dir < 0){ MS.step--; MS.pr = 1; MS.tw = null; paintModel(); } else { MS.tw.dir = -1; wake(); } return; }
  if(MS.step <= 1) return;
  MS.pr = 1; startTw(-1);
}
$("mNext").addEventListener("click", modelNext);
$("mBack").addEventListener("click", modelBack);
$("gateBtn").addEventListener("click", () => {
  const it = cur(); if(!it || !it.mq) return;
  it.modelOpen = true; if(!it.settled) it.modelUsed = true;
  MS.step = 1; MS.pr = reduceMotion ? 1 : 0;
  paintModel(); if(!reduceMotion) startTw(1);
});

/* =====================================================================
   MARKING — exact decimals. A nudge (equal, but in the wrong form) and an
   unreadable answer are free; a slip that matches a known mistake says so.
   ===================================================================== */
const near = (a, b) => Math.abs(toF(a) - toF(b)) <= Math.max(1e-9, Math.abs(toF(b)) * 2e-3);
function readAny(raw){
  const r = readNum(raw);
  if(r.err === "sciNum"){ const s = readSci(raw); if(!s.err) return { x:s.x, sci:true, s }; return { err:s.err === "plain" ? "num" : s.err }; }
  return r;
}
function markNum(f, raw){
  if(empty(raw)) return { invalid:PARSE_MSG.empty };
  const r = readAny(raw);
  if(r.err) return { invalid:PARSE_MSG[r.err] || PARSE_MSG.num };
  if(f.t === "int" && (r.sci || r.dpW)) return { invalid:"Type a whole number." };
  if(sameD(r.x, f.ans)){
    if(r.sci && f.dec) return { nudge:"That's right in scientific notation: now write it as a decimal, as the question asks." };
    if(f.form && f.form.dp != null && !r.sci && r.dpW !== f.form.dp){
      const dp = f.form.dp;
      if(dp === 0) return { nudge:"That's equal, but write it as a whole number, with no decimal places." };
      return { nudge:`That's the right value, but write it to ${wordN(dp)} decimal place${dp === 1 ? "" : "s"}: the ${r.dpW < dp ? "0 at the end shows the level of accuracy" : "level of accuracy decides how many digits"}.` };
    }
    return { ok:true };
  }
  const sl = (f.slips || []).find(o => sameD(r.x, o.x));
  if(sl) return { ok:false, why:sl.msg };
  if(r.x.s < 0 && sameD(absD(r.x), f.ans)) return { ok:false, why:"Check the sign." };
  return { ok:false };
}
function markPct(f, raw){
  if(empty(raw)) return { invalid:PARSE_MSG.empty };
  const r = readAny(raw);
  if(r.err) return { invalid:PARSE_MSG[r.err] || PARSE_MSG.num };
  const P = f.pct, v = r.x;
  if(sameD(v, P.v)) return { ok:true };
  if(!P.exact){
    const tiny = isZ(roundAt(P.x, -2));
    const rounded = tiny ? roundSig(v, 2) : roundAt(v, -2);
    if(sameD(rounded, P.v) && !sameD(v, rounded)) return { nudge:tiny ? "That's it, but give it to 2 significant figures." : "That's it, but round it to 2 decimal places." };
    if(!tiny && r.dpW < 2 && sameD(roundAt(P.x, -r.dpW), v)) return { nudge:"That's close, but give it to 2 decimal places." };
  }
  const sl = (f.slips || []).find(o => near(v, o.x) || sameD(roundAt(o.x, -2), roundAt(v, -2)));
  if(sl) return { ok:false, why:sl.msg };
  return { ok:false };
}
const frontSf = s => s.replace(/^-/, "").replace(".", "").replace(/^0+/, "").length;
function markSci(f, raw){
  if(empty(raw)) return { invalid:PARSE_MSG.empty };
  const r = readSci(raw);
  if(r.err === "enote") return { nudge:PARSE_MSG.enote };
  if(r.err === "plain"){
    if(sameD(r.x, f.ans) || (f.sf && sameD(roundSig(r.x, f.sf), f.ans))) return { nudge:"That's the right value as a decimal: now write it in scientific notation (a number from 1 up to 10, × a power of 10)." };
    const sl = (f.slips || []).find(o => sameD(r.x, o.x));
    return sl ? { ok:false, why:sl.msg } : { ok:false };
  }
  if(r.err) return { invalid:PARSE_MSG[r.err] || PARSE_MSG.read };
  if(sameD(r.x, f.ans)){
    if(!r.ok110) return { nudge:"That's equal, but it isn't scientific notation yet: the front number has to be at least 1 and less than 10." };
    if(f.sf && frontSf(r.fStr) < f.sf) return { nudge:`That's the right value: now show ${wordN(f.sf)} significant figures in the front number (a 0 at the end counts).` };
    return { ok:true };
  }
  if(f.sf && sigs(r.x) > f.sf && sameD(roundSig(r.x, f.sf), f.ans)) return { nudge:`Nearly: round the front number to ${wordN(f.sf)} significant figures.` };
  const sl = (f.slips || []).find(o => sameD(r.x, o.x) || (f.sf && sameD(roundSig(r.x, f.sf), roundSig(o.x, f.sf))));
  if(sl) return { ok:false, why:sl.msg };
  return { ok:false };
}
function markField(f, s){
  const v = s.vals[f.base];
  if(f.t === "sci") return markSci(f, v);
  if(f.t === "pct") return markPct(f, v);
  return markNum(f, v);
}
function markStep(it, s){
  if(s.t === "fields"){
    const res = s.fields.map(f => markField(f, s));
    const inv = res.find(r => r.invalid); if(inv) return { invalid:inv.invalid };
    const nud = res.find(r => r.nudge); if(nud) return { nudge:nud.nudge };
    if(s.fields.length === 2 && !res.every(r => r.ok)){
      const a = readAny(s.vals[0]), b = readAny(s.vals[1]);
      if(!a.err && !b.err && sameD(a.x, s.fields[1].ans) && sameD(b.x, s.fields[0].ans)) return { nudge:"Right numbers: put the smaller one first." };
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
const Q = { levelKey:null, items:[], i:0, calcUsed:false };
const cur = () => Q.items[Q.i];
const lv = () => LEVELS[Q.levelKey];
const stacked = () => window.innerWidth <= 980;
let lastInput = null;
function setPrompt(msg, kind){ const f = $("fb"); if(!f) return; f.className = "fb" + (kind ? " " + kind : ""); f.innerHTML = msg; }
function feedback(it){
  const s = it.steps[0];
  if(s.first === null){
    if(s.nudgeText) return setPrompt(s.nudgeText, "warn");
    if(!it.mq || Q.levelKey === "spicy") return setPrompt("", "");
    const what = viewName(it).toLowerCase().replace(/^the /, "");
    if(gated(it)) return setPrompt(`<span class="hIco" aria-hidden="true">${stacked() ? "↓" : "→"}</span><span>Stuck? You can ask for the ${what}.</span>`, "hint");
    return setPrompt(`<span class="hIco" aria-hidden="true">${stacked() ? "↓" : "→"}</span><span>Use the ${what} if it helps: press Show me.</span>`, "hint");
  }
  if(s.skipped) return setPrompt(`<b>Skipped.</b> ${mathText(s.why())}`, "bad");
  if(s.first) return setPrompt(`<b>✓ Right first time!</b> ${mathText(s.why())}`, "good");
  if(s.last) return setPrompt(`<b>✓ Fixed — well done.</b>`, "fixed");
  if(s.nudgeText) return setPrompt(s.nudgeText, "warn");
  setPrompt(`<b>Not quite.</b> ${mathText(s.fixText || s.why())}`, "bad");
}
const markCls = (s, i) => s.marks ? (s.marks[i] ? " right" : " wrong") : "";
function fieldHTML(s, f, i){
  const locked = s.last || s.skipped, m = markCls(s, i), ro = locked ? " readonly" : "";
  const val0 = j => s.vals[j] == null ? "" : esc(s.vals[j]);
  if(f.t === "sci") return `<span class="cell me sciI${m}${locked ? " ro" : ""}"><span class="meV" aria-hidden="true"></span><input class="meIn" data-v="${f.base}" data-ty="sci" type="text" autocomplete="off" autocorrect="off" autocapitalize="off" spellcheck="false" enterkeyhint="done"${locked ? ' readonly tabindex="-1"' : ""} aria-label="Your answer in scientific notation. Type the front number, then × 10, then ^ to go up into the power"></span>`;
  const wide = f.t === "int" ? " short" : " dec";
  return `<input class="cell ans${wide}${m}" data-v="${f.base}" data-ty="${f.t}" inputmode="${f.t === "int" ? "numeric" : "decimal"}" autocomplete="off" autocorrect="off" spellcheck="false" value="${val0(f.base)}"${ro} aria-label="Your answer">`;
}
const fill = (h, s) => h.replace(/@F(\d+)@/g, (_, j) => fieldHTML(s, s.fields[+j], +j));
function answerHTML(it, s){
  if(s.t === "mc"){
    const locked = s.last || s.skipped;
    return `<div class="mcList${it.mcRow ? " row" : ""}${it.mcTwo ? " two" : ""}${it.mcMath ? " math" : ""}">` + s.opts.map((o, i) => {
      const st = s.marks && s.marks[i] != null ? (s.marks[i] ? " right" : " wrong") : "", show = locked && o.ok ? " right" : "";
      return `<button class="mcOpt${s.sel === i ? " on" : ""}${st || show}" type="button" data-opt="${i}"${locked ? " disabled" : ""}><span class="key">${"ABCD"[i]}</span><span class="mo">${o.h}</span></button>`;
    }).join("") + `</div>`;
  }
  let h = it.lines.map(L => `<div class="eqLine">${fill(L, s)}</div>`).join("");
  if(s.last || s.skipped) return h;
  const ts = new Set(s.fields.map(f => f.t));
  if(ts.has("sci")){
    h += `<div class="preview" id="pv"></div>`;
    h += `<div class="keys"><button type="button" class="kb" data-ins="×10^" title="× 10, then up into the power" aria-label="Times ten to the power">× 10<span class="sp">n</span></button>`
      + `<button type="button" class="kb pw" data-ins="^" title="Up into the power (^)" aria-label="Up into the power">${PW_ICON}</button>`
      + `<button type="button" class="kb" data-ins="−" title="Minus">−</button>`
      + `<span class="kbGap"></span><button type="button" class="kb mv" data-mv="-1" title="Left" aria-label="Move left">${ARROW_L}</button><button type="button" class="kb mv" data-mv="1" title="Right (back down from the power)" aria-label="Move right">${ARROW_R}</button></div>`;
    h += `<div class="typeHint">Type the front number, then <kbd class="ui">x</kbd> for × and <kbd class="ui">10</kbd>, then <kbd class="ui">^</kbd> to go up into the power (or press <b>× 10ⁿ</b>): <span class="nw">4.5 x 10 ^ 6 is ${SCIH("4.5", 6)}</span>.</div>`;
  }
  else if(ts.has("pct")) h += `<div class="typeHint">Type the percentage as a number.</div>`;
  else if(ts.has("int")) h += `<div class="typeHint">Type a whole number.</div>`;
  else if(s.fields.length === 2) h += `<div class="typeHint">Type a number in each box, the smaller one first.</div>`;
  else if(s.fields.some(f => f.form)) h += `<div class="typeHint">Write it to the level of accuracy: the digits you write show it.</div>`;
  else h += `<div class="typeHint">Type a number. Spaces between groups of digits are fine.</div>`;
  return h;
}
function preview(){
  const pv = $("pv"); if(!pv) return;
  const it = cur(), s = it.steps[0], f = s.fields.find(x => x.t === "sci"); if(!f) return;
  const raw = s.vals[f.base];
  if(empty(raw)){ pv.innerHTML = `<span class="pvL">Reads as</span><span class="pvE muted">…</span>`; return; }
  const r = readSci(raw);
  let h;
  if(!r.err) h = SCIH(r.fStr.replace("-", "−"), r.p);
  else if(r.err === "plain") h = NUMH(r.x) + ` <span class="pvN">(a decimal)</span>`;
  else h = `<span class="bad">?</span>`;
  pv.innerHTML = `<span class="pvL">Reads as</span><span class="pvE">${h}</span>`;
}
function paint(){
  const it = cur(); if(!it) return;
  loadModel(it);
  $("qCounter").textContent = `Question ${Q.i + 1} / ${Q.items.length}`;
  $("progressFill").style.width = (Q.items.filter(x => x.settled).length / Q.items.length * 100) + "%";
  const s = it.steps[0];
  const qLen = String(it.q || "").replace(/<[^>]+>/g, "").length;
  let h = `<div class="qBody${s.t === "mc" ? " isMC" : ""}${qLen > 130 ? " long" : ""}">`;
  if(it.q) h += `<div class="qText">${it.q}</div>`;
  h += answerHTML(it, s);
  h += `<div class="checkRow">` + (s.last || s.skipped ? "" : `<button class="checkBtn" type="button" data-check="0">${s.first === null ? "Check" : "Check again"}</button>`)
    + (s.t !== "mc" && !(s.last || s.skipped) && Calc.allowed ? `<button class="calcInline" type="button" data-calc title="Open the calculator">${CALC_ICO}<span>Calculator</span></button>` : "") + `</div>`;
  h += `<div class="fb" id="fb" aria-live="polite"></div></div>`;
  $("qCard").innerHTML = h;
  feedback(it);
  bindCard();
  if(it.mq && !it.seen && !gated(it)){ it.seen = true; MS.step = 1; MS.pr = reduceMotion ? 1 : 0; if(!reduceMotion) startTw(1); }
  fitEqs();
  paintModel();
  if(fitBoard()) paintModel();
  $("prevBtn").disabled = Q.i === 0;
  $("nextBtn").innerHTML = Q.i === Q.items.length - 1 ? "Finish →" : "Next →";
  $("nextBtn").classList.toggle("ready", !!it.settled);
  preview();
}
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
    inp.addEventListener("focus", () => { lastInput = inp; Calc.paint(); });
    if(!isBox) inp.addEventListener("input", () => { s.vals[+inp.dataset.v] = inp.value; inp.classList.remove("right", "wrong"); });
    inp.addEventListener("keydown", e => {
      if(e.key !== "Enter") return;
      e.preventDefault();
      if(s.last || s.skipped){ next(); return; }
      const allI = [...card.querySelectorAll("input[data-v]:not([readonly])")], k = allI.indexOf(inp);
      const nextEmpty = allI.slice(k + 1).find(x => empty(s.vals[+x.dataset.v]));
      if(nextEmpty){ nextEmpty.focus(); return; }
      check();
    });
  });
  const boxNow = () => { const inp = lastInput && !lastInput.readOnly && lastInput.dataset.ty === "sci" ? lastInput : card.querySelector("input[data-ty='sci']:not([readonly])"); return inp ? ME.get(inp) : null; };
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
  card.querySelectorAll("[data-calc]").forEach(b => b.addEventListener("click", () => Calc.toggle(true)));
}
function focusAnswer(){
  const el = $("qCard").querySelector("input[data-v]:not([readonly])");
  if(el && !("ontouchstart" in window)) el.focus({ preventScroll:true });
}
function settle(it, ok){
  it.settled = true; it.correct = ok; it.seen = true;
  if(window.MMTSubmit && window.MMTSubmit.refresh) window.MMTSubmit.refresh();
  if(!it.mq || Q.levelKey === "spicy") return;
  const keep = MS.step;
  loadModel(it, true);
  if(ok){ MS.step = clamp(keep, 1, lastStepM()); MS.pr = 1; }
  else { MS.step = lastStepM(); MS.pr = reduceMotion ? 1 : 0; if(!reduceMotion) startTw(1); }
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
  const want = Math.round(clamp(window.innerHeight - outside - extra - 2, 260, 600));
  const moved = Math.abs(wrap.offsetHeight - want) > 1;
  if(moved) wrap.style.height = want + "px";
  return moved;
}
let rz = 0;
const onResize = () => { cancelAnimationFrame(rz); rz = requestAnimationFrame(() => { fitEqs(); fitBoard(); hintKey = ""; paintModel(); Calc.keepOnScreen(); }); };
window.addEventListener("resize", onResize);
if(window.ResizeObserver){ const ro = new ResizeObserver(onResize); ro.observe($("boardWrap")); }

/* =====================================================================
   THE CALCULATOR — a switch in the top bar; × 10ⁿ for scientific
   notation; "Put in answer" copies the result into the box
   ===================================================================== */
const CALC_KEY = "mmt.magnitudeQuiz.calc";
const CALC_ICO = `<svg viewBox="0 0 24 24" width="17" height="17" aria-hidden="true"><rect x="4.5" y="2.5" width="15" height="19" rx="2.5" fill="none" stroke="currentColor" stroke-width="2"/><rect x="7.5" y="5.5" width="9" height="4" rx="1" fill="currentColor"/><circle cx="8.6" cy="13.2" r="1.25" fill="currentColor"/><circle cx="12" cy="13.2" r="1.25" fill="currentColor"/><circle cx="15.4" cy="13.2" r="1.25" fill="currentColor"/><circle cx="8.6" cy="17.2" r="1.25" fill="currentColor"/><circle cx="12" cy="17.2" r="1.25" fill="currentColor"/><circle cx="15.4" cy="17.2" r="1.25" fill="currentColor"/></svg>`;
const SUPN = n => String(n).replace("-", "⁻").replace(/\d/g, d => SUPS[+d]);
const Calc = (() => {
  let expr = "", ans = 0, shown = null, open = false, pos = null;
  const allowed = !/[?&]calc=(0|off|no)\b/i.test(location.search);
  const KEYS = [
    ["C", "clear", "fn"], ["(", "(", "op"], [")", ")", "op"], ["⌫", "back", "fn"],
    ["7", "7"], ["8", "8"], ["9", "9"], ["÷", "÷", "op"],
    ["4", "4"], ["5", "5"], ["6", "6"], ["×", "×", "op"],
    ["1", "1"], ["2", "2"], ["3", "3"], ["−", "−", "op"],
    ["0", "0"], [".", "."], ["Ans", "Ans", "fn"], ["+", "+", "op"],
    ["×10ˣ", "×10^", "op"], ["xʸ", "^", "op"], ["=", "eq", "eq w2"]
  ];
  function evaluate(src){
    const toks = []; let i = 0;
    const s = src.replace(/\s+/g, "");
    while(i < s.length){
      const c = s[i];
      if(/[0-9.]/.test(c)){ let j = i; while(j < s.length && /[0-9.]/.test(s[j])) j++; const t = s.slice(i, j); if((t.match(/\./g) || []).length > 1) throw 0; toks.push({ n:parseFloat(t === "." ? "x" : t) }); i = j; continue; }
      if(s.startsWith("Ans", i)){ toks.push({ n:ans }); i += 3; continue; }
      if("+−-×*÷/()^".includes(c)){ toks.push({ o:c === "-" ? "−" : c === "*" ? "×" : c === "/" ? "÷" : c }); i++; continue; }
      throw 0;
    }
    let k = 0;
    const peek = () => toks[k], take = () => toks[k++];
    const startsFactor = t => t && (t.n != null || t.o === "(");
    function expr_(){ let v = term(); while(peek() && (peek().o === "+" || peek().o === "−")){ const o = take().o; const r = term(); v = o === "+" ? v + r : v - r; } return v; }
    function term(){ let v = unary(); for(;;){ const t = peek(); if(t && (t.o === "×" || t.o === "÷")){ take(); const r = unary(); v = t.o === "×" ? v * r : v / r; } else if(startsFactor(t)){ v *= unary(); } else break; } return v; }
    function unary(){ if(peek() && peek().o === "−"){ take(); return -unary(); } if(peek() && peek().o === "+"){ take(); return unary(); } let v = prim(); if(peek() && peek().o === "^"){ take(); v = Math.pow(v, unary()); } return v; }
    function prim(){ const t = take(); if(!t) throw 0; if(t.n != null){ if(isNaN(t.n)) throw 0; return t.n; } if(t.o === "("){ const v = expr_(); if(peek() && peek().o === ")") take(); return v; } throw 0; }
    const v = expr_(); if(k !== toks.length) throw 0; if(!isFinite(v)) throw 0;
    return v;
  }
  /* a result: an ordinary number, or front × 10ⁿ when it is very big or very small */
  function show(v){
    if(v !== 0 && (Math.abs(v) >= 1e10 || Math.abs(v) < 1e-4)){ const p = Math.floor(Math.log10(Math.abs(v))); let f = +(v / Math.pow(10, p)).toPrecision(9); return `${f} × 10${SUPN(p)}`; }
    return String(+v.toPrecision(11));
  }
  function paint(){
    if(!allowed) return;
    $("calcExpr").textContent = (expr || "0").replace(/×10\^/g, "×10^");
    let r = "";
    if(shown != null) r = "= " + show(shown);
    else if(expr){ try{ r = "= " + show(evaluate(expr)); $("calcRes").classList.add("live"); } catch(e){ r = ""; } }
    if(shown != null) $("calcRes").classList.remove("live");
    $("calcRes").textContent = r;
    const put = $("calcKeys").querySelector('[data-k="put"]');
    if(put) put.disabled = value() == null || !lastInput || lastInput.readOnly;
  }
  function press(k){
    if(k === "clear"){ expr = ""; shown = null; }
    else if(k === "back"){ if(shown != null){ shown = null; } else expr = expr.endsWith("Ans") ? expr.slice(0, -3) : expr.endsWith("×10^") ? expr.slice(0, -4) : expr.slice(0, -1); }
    else if(k === "eq"){ try{ const v = evaluate(expr); ans = v; shown = v; } catch(e){ $("calcRes").textContent = "Check the brackets and signs"; return; } }
    else if(k === "put"){ putInAnswer(); return; }
    else {
      if(shown != null){ expr = /^[+−×÷^]/.test(k) && k !== "×10^" ? "Ans" : ""; shown = null; }
      if(expr.length < 60) expr += k;
    }
    paint();
  }
  function value(){ if(shown != null) return shown; try{ return expr ? evaluate(expr) : null; } catch(e){ return null; } }
  function putInAnswer(){
    const v = value(); if(v == null || !lastInput || lastInput.readOnly) return;
    const it = cur(); if(!it) return; const s = it.steps[0];
    if(lastInput.classList.contains("meIn")){
      const p = v === 0 ? 0 : Math.floor(Math.log10(Math.abs(v))), f = +(v / Math.pow(10, p)).toPrecision(9);
      const bx = ME.get(lastInput); if(bx) bx.set(`${f}×10^(${p})`);
    } else { lastInput.value = String(+v.toPrecision(11)); s.vals[+lastInput.dataset.v] = lastInput.value; lastInput.classList.remove("right", "wrong"); }
    lastInput.focus({ preventScroll:true });
    const cell = lastInput.closest(".cell") || lastInput;
    cell.classList.add("flash"); setTimeout(() => cell.classList.remove("flash"), 700);
  }
  function build(){
    if(!allowed){ $("calcBtn").hidden = true; $("calc").hidden = true; return; }
    $("calcKeys").innerHTML = KEYS.map(([lab, k, cls]) => `<button type="button" class="ck ${cls || "num"}" data-k="${k}" aria-label="${lab === "⌫" ? "delete" : lab === "×10ˣ" ? "times ten to the power" : lab}">${lab}</button>`).join("")
      + `<button type="button" class="ck put" data-k="put" title="Copy the result into the answer box">Put in answer &#8629;</button>`;
    $("calcKeys").addEventListener("mousedown", e => { if(e.target.closest(".ck")) e.preventDefault(); });
    $("calcKeys").addEventListener("click", e => { const b = e.target.closest(".ck"); if(b) press(b.dataset.k); });
    $("calcBtn").addEventListener("click", () => toggle());
    $("calcClose").addEventListener("click", () => toggle(false));
    const head = $("calcHead"); let dg = null;
    head.addEventListener("pointerdown", e => { if(e.target.closest("button")) return; const r = $("calc").getBoundingClientRect(); dg = { dx:e.clientX - r.left, dy:e.clientY - r.top }; head.setPointerCapture(e.pointerId); });
    head.addEventListener("pointermove", e => { if(!dg) return; pos = { x:e.clientX - dg.dx, y:e.clientY - dg.dy }; place(); });
    head.addEventListener("pointerup", () => { dg = null; });
    document.addEventListener("keydown", e => {
      const ae = document.activeElement, inCalc = open && (!ae || ae === document.body || ae === $("calcBtn") || $("calc").contains(ae));
      if(e.target && e.target.tagName === "INPUT") return;
      if(!open){ if((e.key === "c" || e.key === "C") && !e.ctrlKey && !e.metaKey && !$("levelModal").classList.contains("open")){ toggle(true); e.preventDefault(); } return; }
      if(!inCalc) return;
      const map = { "*":"×", "x":"×", "/":"÷", "-":"−", "+":"+", "(":"(", ")":")", ".":".", "^":"^", "e":"×10^", "E":"×10^" };
      if(/^[0-9]$/.test(e.key)) press(e.key);
      else if(map[e.key]) press(map[e.key]);
      else if(e.key === "Enter" || e.key === "="){ press("eq"); }
      else if(e.key === "Backspace") press("back");
      else if(e.key === "Escape") toggle(false);
      else if(e.key === "Delete") press("clear");
      else return;
      e.preventDefault();
    });
    let saved = null; try{ saved = localStorage.getItem(CALC_KEY); } catch(e){}
    if(saved === "1") toggle(true, true);
    paint();
  }
  function place(){
    const el = $("calc"); if(!pos){ el.style.left = el.style.top = ""; return; }
    const r = el.getBoundingClientRect();
    pos.x = clamp(pos.x, 6, innerWidth - r.width - 6); pos.y = clamp(pos.y, 6, innerHeight - r.height - 6);
    el.style.left = pos.x + "px"; el.style.top = pos.y + "px"; el.style.right = "auto"; el.style.bottom = "auto";
  }
  function toggle(on, quiet){
    if(!allowed) return;
    open = on == null ? !open : !!on;
    if(open && Q.levelKey) Q.calcUsed = true;
    $("calc").hidden = !open; $("calcBtn").setAttribute("aria-checked", String(open)); $("calcBtn").classList.toggle("on", open);
    if(!quiet){ try{ localStorage.setItem(CALC_KEY, open ? "1" : "0"); } catch(e){} }
    if(open){ place(); paint(); }
  }
  return { build, toggle, press, evaluate, value, paint, show, allowed, keepOnScreen:() => { if(open) place(); }, get open(){ return open; } };
})();

/* =====================================================================
   SCORES, CERTIFICATE, SAVE
   ===================================================================== */
const CAT_NAMES = {
  "sn-pre":"Changing the prefix", "sn-pmean":"What a prefix means", "sn-write":"Writing in scientific notation", "sn-dec":"Back to a decimal", "sn-calc":"A calculator display",
  "sn-order":"Putting numbers in order", "sn-calcn":"Multiplying and dividing", "sn-est":"Estimating", "sn-ctx":"In context", "sn-cmp":"How many times bigger?", "sn-mis":"Spot the mistake (scientific notation)",
  "rd-level":"Rounding to a level of accuracy", "rd-half":"Exactly halfway", "rd-carry":"Rounding that carries", "rd-lang":"The language of rounding", "sf-count":"Counting significant figures",
  "sf-round":"Rounding to significant figures", "sf-units":"The same measurement, three units", "rd-trunc":"Truncating or rounding", "rd-early":"Rounding during or at the end", "rd-mis":"Spot the mistake (rounding)",
  "er-prec":"Precision", "er-read":"Reading the instrument", "er-abs":"Absolute error", "er-lim":"Between which two values?", "er-pct":"Percentage error", "er-cmp":"Which is more accurate?",
  "er-more":"Which is more precise?", "er-back":"Working backwards", "er-mis":"Spot the mistake (error)"
};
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
    .concat(["level:" + Q.levelKey, "scope:" + CFG.scope, modelTag(), "calc:" + (!Calc.allowed ? "off" : Q.calcUsed ? "used" : "unused")]);
  if(window.MMTSave) window.MMTSave({
    tool:CFG.tool, topic:"measurement",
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
const LEVELS = { sweet:{ name:"Sweet", ico:"🍬" }, mild:{ name:"Mild", ico:"🍃" }, medium:{ name:"Medium", ico:"🌶️" }, spicy:{ name:"Spicy", ico:"🔥" } };
const ORDER = ["sweet", "mild", "medium", "spicy"];
const DESC = {
  sn:{ sweet:`km to m and other steps of three, writing 4 500 000 and 0.000 32 in scientific notation and back, a calculator display, the largest of four, multiply and divide. The size line beside.`,
    mild:`Prefixes like µ and n, a measurement with a prefix in scientific notation, the smallest of four (negative powers), tidying the answer, negative powers, spot the mistake. The size line beside.`,
    medium:`Bigger prefix steps, numbers in order (some as decimals), multiplying and dividing with negative powers, estimating first, how many times bigger. The size line on request.`,
    spicy:`Real measurements in order, problems with light, cells and planets (3 significant figures, with the calculator), estimating, spot the mistake. No model.` },
  rsf:{ sweet:`The nearest 10, 100 and whole number, 1 decimal place, exactly halfway, a real measurement, counting significant figures, rounding to 1 or 2 significant figures, truncating. The number line beside.`,
    mild:`2 decimal places, numbers that carry (9.97 ≈ 10.0), zeros at the end that count, the same measurement in three units, truncating or rounding, spot the mistake. The number line beside.`,
    medium:`3 decimal places, zeros that count (0.0996 ≈ 0.10), significant figures with every kind of zero, rounding during or at the end (a real problem, with the calculator). The number line on request.`,
    spicy:`Carrying, zeros, significant figures in scientific notation, two problems rounded at the end, truncating, spot the mistake. No model.` },
  err:{ sweet:`The precision of a ruler, cylinder, scale and digital display, reading each one, the absolute error and the limits, which instrument is more precise. The instrument beside.`,
    mild:`Thermometers and digital displays, the absolute error and limits, your first percentage errors (they come out exactly), spot the mistake. The instrument beside.`,
    medium:`Instruments described in words, percentage errors to 2 decimal places, which measurement is more accurate, the precision from ±. The instrument on request.`,
    spicy:`Percentage errors, which is more accurate, the measurement from its percentage error, the shortest length for 1%, spot the mistake. No model.` },
  mix:{ sweet:`Scientific notation, rounding and error, three or four of each. The models beside.`, mild:`The same mix, a step harder. The models beside.`,
    medium:`All three, in words. The models on request.`, spicy:`The hardest of all three. No model.` }
};
const SUB = { sn:"Ten questions on scientific notation and prefixes.", rsf:"Ten questions on rounding and significant figures.", err:"Ten questions on absolute and percentage error.", mix:"Ten questions on scientific notation, rounding and error." };
function buildLevelList(){
  $("lvlSub").innerHTML = `${SUB[CFG.scope]} At Sweet and Mild the <b>model</b> from the teaching tool is beside each question: press <b>Show me</b> to step through it. At Medium you can ask for it; at Spicy there is none. The answer stays hidden until you check. A <b>calculator</b> is in the top bar.`;
  $("lvlList").innerHTML = ORDER.map(k => { const L0 = LEVELS[k];
    return `<button class="lvlRow ${k}" type="button" data-k="${k}"><span class="lvlIco">${L0.ico}</span><strong>${L0.name}</strong><span class="d"><span class="lvTag core">Core</span> ${DESC[CFG.scope][k]}</span><span class="go">&rsaquo;</span></button>`; }).join("");
  $("lvlList").querySelectorAll(".lvlRow").forEach(b => b.addEventListener("click", () => startLevel(b.dataset.k)));
}
function openLevels(){ $("certModal").classList.remove("open"); $("levelModal").classList.add("open"); }
function startLevel(k){
  Q.levelKey = k; Q.items = buildPaper(k); Q.i = 0; MQ = null; Q.calcUsed = Calc.open;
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

Calc.build();
buildLevelList();
fitBoard();
openLevels();
const lvParam = (location.search.match(/[?&]level=(sweet|mild|medium|spicy)\b/) || [])[1];
if(lvParam) startLevel(lvParam);

/* a small surface for the automated checks; nothing in the page reads it */
window.__NMQ__ = { Q, CFG, MS, ENG, PLANS, LEVELS, ORDER, buildPaper, startLevel, scores, finish, next, check, paint, markStep, markField, readNum, readSci, readAny,
  modelNext, modelBack, limitStep, paintModel, modelTag, ME, loadModel, Calc, D, decStr, sameD, roundSig, roundAt, pow10, lead, sigs,
  get MQ(){ return MQ; }, get E(){ return E; } };

})();
