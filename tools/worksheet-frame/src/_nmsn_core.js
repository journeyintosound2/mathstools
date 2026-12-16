  /* =====================================================================
     NUMBERS OF ANY MAGNITUDE: SCIENTIFIC NOTATION — THE WORKSHEET'S BANK (built file: do not edit)
     Written by tools/magnitude-quiz/build.py: the teaching tool's maths and state, cut from its tool-shell
     source and wrapped as ENG.sn, then ws/common.js and ws/sn.js (the paper's own makers and pictures).
     Change the tool's maths or the ws files, then re-run build.py and tools/worksheet-frame/rebuild.py.
     ===================================================================== */
  const HOOK = { $:() => null, hide:(k, s) => s };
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
  return {
      get $(){ return $; },
      get ADJ(){ return ADJ; },
      get CALC(){ return CALC; },
      get CALC4(){ return CALC4; },
      get CONVERT(){ return CONVERT; },
      get D(){ return D; },
      get DEFQ(){ return DEFQ; },
      get HIDE(){ return HIDE; },
      get KINDS(){ return KINDS; },
      get MEAS(){ return MEAS; },
      get MINUS(){ return MINUS; },
      get NB(){ return NB; },
      get NUM(){ return NUM; },
      get OBJ(){ return OBJ; },
      get P10(){ return P10; },
      get PRE(){ return PRE; },
      get PREFIX(){ return PREFIX; },
      get S(){ return S; },
      get SCI(){ return SCI; },
      get SUP(){ return SUP; },
      get UN(){ return UN; },
      get WORD(){ return WORD; },
      get bestPrefix(){ return bestPrefix; },
      get calcStr(){ return calcStr; },
      get cap(){ return cap; },
      get clamp(){ return clamp; },
      get cmpD(){ return cmpD; },
      get decStr(){ return decStr; },
      get derive(){ return derive; },
      get divD(){ return divD; },
      get ease(){ return ease; },
      get frontNum(){ return frontNum; },
      get frontS(){ return frontS; },
      get isZ(){ return isZ; },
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
      get parseNum(){ return parseNum; },
      get pick(){ return pick; },
      get pow10(){ return pow10; },
      get qSig(){ return qSig; },
      get reduceMotion(){ return reduceMotion; },
      get rnd(){ return rnd; },
      get roundSig(){ return roundSig; },
      get sameD(){ return sameD; },
      get save(){ return save; },
      get sayD(){ return sayD; },
      get sciD(){ return sciD; },
      get sciOf(){ return sciOf; },
      get seg(){ return seg; },
      get setTab(){ return setTab; },
      get shuffle(){ return shuffle; },
      get sigs(){ return sigs; },
      get stepsW(){ return stepsW; },
      get unitName(){ return unitName; },
      get word(){ return word; }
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
  return {
      get $(){ return $; },
      get CALC(){ return CALC; },
      get CTX1(){ return CTX1; },
      get CTX3(){ return CTX3; },
      get D(){ return D; },
      get DEFQ(){ return DEFQ; },
      get HIDE(){ return HIDE; },
      get KINDS(){ return KINDS; },
      get MINUS(){ return MINUS; },
      get N(){ return N; },
      get NB(){ return NB; },
      get NUM(){ return NUM; },
      get ORD(){ return ORD; },
      get P10N(){ return P10N; },
      get PLACE(){ return PLACE; },
      get PLACES(){ return PLACES; },
      get S(){ return S; },
      get SUP(){ return SUP; },
      get SUPS(){ return SUPS; },
      get UN(){ return UN; },
      get UNITS3(){ return UNITS3; },
      get WORD(){ return WORD; },
      get absD(){ return absD; },
      get addD(){ return addD; },
      get bigOf(){ return bigOf; },
      get calcStr(){ return calcStr; },
      get cap(){ return cap; },
      get clamp(){ return clamp; },
      get cmpD(){ return cmpD; },
      get cutAt(){ return cutAt; },
      get decStr(){ return decStr; },
      get derive(){ return derive; },
      get digitAt(){ return digitAt; },
      get divD(){ return divD; },
      get dpOf(){ return dpOf; },
      get ease(){ return ease; },
      get fixStr(){ return fixStr; },
      get frontNum(){ return frontNum; },
      get frontS(){ return frontS; },
      get isHalf(){ return isHalf; },
      get isZ(){ return isZ; },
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
      get parseNum(){ return parseNum; },
      get pick(){ return pick; },
      get pow10(){ return pow10; },
      get qSig(){ return qSig; },
      get reduceMotion(){ return reduceMotion; },
      get rnd(){ return rnd; },
      get roundAt(){ return roundAt; },
      get roundSig(){ return roundSig; },
      get rounding(){ return rounding; },
      get sameD(){ return sameD; },
      get save(){ return save; },
      get sciKeep(){ return sciKeep; },
      get sciOf(){ return sciOf; },
      get seg(){ return seg; },
      get setTab(){ return setTab; },
      get sfInfo(){ return sfInfo; },
      get shuffle(){ return shuffle; },
      get sigs(){ return sigs; },
      get subD(){ return subD; },
      get toF(){ return toF; },
      get truncAt(){ return truncAt; },
      get unitOf(){ return unitOf; },
      get val3(){ return val3; },
      get word(){ return word; },
      get word2(){ return word2; }
  };
})(HOOK);

  /* =====================================================================
     THE PAPER: shared by the three Numbers of Any Magnitude worksheet creators
     (ws/common.js). The tool above gives the exact decimals and its question
     makers; this part sets them out on paper.
     ===================================================================== */
  const E0 = ENG.rsf || ENG.err;          /* the decimal helpers: every tool uses the same exact decimals { s, d, e } */
  const { mkD, D, decStr, cmpD, sameD, lead, sigs, roundSig, pow10, mulD, divD, addD, subD, roundAt, truncAt, fixStr, isZ, toF, absD } = E0;
  const rnd = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
  const pick = a => a[Math.floor(Math.random() * a.length)];
  const shuffle = a => { const b = a.slice(); for(let i = b.length - 1; i > 0; i--){ const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };
  const cap = s => s.charAt(0).toUpperCase() + s.slice(1);
  const WORDS = ["zero", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten", "eleven", "twelve"];
  const wordN = n => WORDS[n] != null ? WORDS[n] : String(n);
  const LVI = { sweet:0, mild:1, medium:2, spicy:3 };
  let OPTS = {}, SVGN = 0, MSEED = 0;
  /* make a tool question that passes the tool's own check and the test */
  function gen(E, tab, kind, test, pre){
    for(let t = 0; t < 200; t++){
      if(pre) pre();
      const q = E.makeQ(tab, kind);
      if(!q || !E.okQ(q).ok) continue;
      if(test && !test(q, E.derive(q))) continue;
      return q;
    }
    return null;
  }
  /* no two questions on a paper the same */
  function fresh(used, key, make){
    for(let t = 0; t < 40; t++){ const q = make(); if(!q) continue; const k = key(q); if(!used.has(k)){ used.add(k); return q; } }
    return make();
  }

  /* ---------- maths on paper ---------- */
  const dS = x => decStr(x);
  const SUPH = n => `<sup>${String(n).replace("-", "−")}</sup>`;
  const M_ = h => `<span class="nw">${h}</span>`;
  const NUMH = x => M_(typeof x === "string" ? x.replace(/-/g, "−") : dS(x));
  const P10H = p => M_(`10${SUPH(p)}`);
  const SCIH = (f, p) => M_(`<span class="fN">${typeof f === "string" ? f : dS(f)}</span> × 10<sup class="pN">${String(p).replace("-", "−")}</sup>`);
  const sciOfD = x => { const p = lead(x); return { f:pow10(x, -p), p }; };
  const SCIX = x => { const o = sciOfD(x); return SCIH(o.f, o.p); };
  const UN = u => u ? `<span class="un">${u === "°C" ? "" : " "}${u}</span>` : "";
  const fx = (x, dp) => fixStr(x, Math.max(0, dp));
  const calcOf = x => { const o = sciOfD(x); return decStr(o.f, false) + "E" + (o.p < 0 ? "-" : "") + Math.abs(o.p); };
  const CALCH = s => `<span class="calcD">${s}</span>`;

  /* ---------- the card ---------- */
  const HEAD = (q0, n, html) => `<div class="qHead"><span class="qNum ${q0.cls}">${n}</span><div class="qTx">${html}</div></div>`;
  const wls = k => k ? `<div class="say ind">${'<div class="wl"></div>'.repeat(k)}</div>` : "";
  const BX = c => `<span class="bx${c ? " " + c : ""}"></span>`;
  const PRE = w => !w ? "" : /^[A-Za-z]/.test(w) ? `<span class="wd">${w}</span>` : `<span class="mpre">${w}</span>`;
  const LINE = (w, tail) => `<div class="mrow ind">${PRE(w)}<span class="ln"></span>${tail ? (/^\s*<span/.test(tail) ? tail : `<span class="wd tl">${tail}</span>`) : ""}</div>`;
  const SCIB = (pre, u) => `<div class="ptAns ind">${PRE(pre)}${BX("w")}<span class="tx">× 10</span><sup class="bxS">${BX("s")}</sup>${u ? `<span class="un">${u}</span>` : ""}</div>`;
  const NUMB = (pre, u) => `<div class="ptAns ind">${PRE(pre)}${BX("w")}${u ? `<span class="un">${u}</span>` : ""}</div>`;
  const keyLine = h => `<div class="keyAns ind">${h}</div>`;
  const whyLine = h => `<div class="keyWhy ind">${h}</div>`;
  /* the scaffold for this question: 0 the fullest (Sweet), 3 lines only */
  const lvl = q0 => OPTS.space === "lines" ? 3 : OPTS.space === "full" ? Math.min(1, LVI[q0.level]) : LVI[q0.level];
  /* a question: { ask, fig?, body?, ans(L) → html, key, why, side? } */
  function card(q0, n, o, key){
    const L = lvl(q0);
    if(q0.cc === "flu") return `<div class="qCard flu">${HEAD(q0, n, q0.body)}${key ? `<div class="keyAns">${q0.key}</div>` : `<div class="mrow"><span class="ln"></span></div>`}</div>`;
    const answer = key ? keyLine(q0.key) + (q0.why ? whyLine(q0.why) : "") : (q0.ans ? q0.ans(L) : LINE("Answer:"));
    const kFig = key && q0.figKey ? q0.figKey : q0.fig;
    let inner;
    if(kFig && q0.side) inner = `<div class="gfig ind"><div class="figC">${kFig}</div><div class="col">${q0.body ? `<div>${q0.body}</div>` : ""}${answer}</div></div>`;
    else inner = (kFig ? `<div class="figRow ind">${kFig}</div>` : "") + (q0.body ? `<div class="ind">${q0.body}</div>` : "") + answer;
    return `<div class="qCard ${q0.cc || ""}">${HEAD(q0, n, q0.ask)}${inner}</div>`;
  }
  /* "spot the mistake": someone's working, printed */
  const WORKW = (who, lines) => `<div class="stW"><div class="who">${who}'s working:</div>${lines.map(l => `<div class="ln2${l.bad ? " bad" : ""}">${l.h}</div>`).join("")}</div>`;
  const MIS_ANS = L => LINE("What went wrong:") + wls(1) + LINE("Right answer:");

  /* ---------- the frame, the same for all three pages ---------- */
  function startPage(c){
    const URLP = new URLSearchParams(location.search);
    function fitAll(){
      document.querySelectorAll("#out .qCard").forEach(cardEl => {
        const lim = cardEl.getBoundingClientRect().right - 4;
        cardEl.querySelectorAll(".ptAns, .mrow, .keyAns, .stW, .nmT, .chips4, .figRow").forEach(el => {
          let g = 0;
          const over = () => el.getBoundingClientRect().right > lim || el.scrollWidth > el.clientWidth + 1;
          while(g++ < 12 && over()) el.style.fontSize = (parseFloat(getComputedStyle(el).fontSize) * .92) + "px";
        });
      });
    }
    const PAGE = WSFrame({
      title:c.title,
      paperTitle:(o, key) => c.paper + (key ? " — ANSWERS" : ""),
      code:c.code,
      levels:c.levels, defaultLevels:["sweet", "mild"], types:c.types,
      readOpts:o => Object.assign(o, { space:document.getElementById("spaceSel").value }),
      beforeBuild:o => { OPTS = o; SVGN = 0; MSEED = rnd(0, 11); },
      redraw:["spaceSel"],
      example:c.example,
      after:o => { OPTS = o; fitAll(); },
      yourTurn:c.yourTurn,
      reset:() => { document.getElementById("spaceSel").value = "fade"; }
    });
    /* a link can preset the paper: ?levels=sweet,mild&types=A,B,C&key=1 */
    (() => {
      let ch = false;
      if(URLP.get("levels")){ const ls = URLP.get("levels").split(","); c.levels.forEach(l => { document.getElementById("lv" + l.k).checked = ls.includes(l.k); }); ch = true; }
      if(URLP.get("types")){ const ts = URLP.get("types").split(","); c.types.forEach(T => { const on = ts.includes(T.k); document.getElementById("k" + T.k).checked = on; document.getElementById("opt" + T.k).classList.toggle("on", on); if(on && !(parseInt(document.getElementById("n" + T.k).value, 10) > 0)) document.getElementById("n" + T.k).value = T.n; }); ch = true; }
      if(URLP.get("key") === "1"){ document.getElementById("keyToggle").checked = true; ch = true; }
      if(ch){ PAGE.refreshNA && PAGE.refreshNA(); PAGE.generate(true); }
    })();
    window.__WS__ = Object.assign(PAGE, { TYPES:c.types, ENG, setOpts:o => { OPTS = Object.assign({}, OPTS, o); } }, c.api || {});
    return PAGE;
  }

  /* =====================================================================
     SCIENTIFIC NOTATION — the paper's makers and pictures (ws/sn.js)
     ===================================================================== */
  const SN = ENG.sn;
  const snU = q => SN.MEAS[q.m || "len"].u;
  const zerosOf = x => x.e > 0 ? x.e : lead(x) < 0 ? -lead(x) - 1 : 0;
  const frontOf = x => pow10(x, -lead(x));
  const setMeas = m => () => { SN.S.set.meas = m; };
  const keyOf = q => JSON.stringify(q, (k, v) => v && v.d != null && v.e != null ? decStr(v, false) : v);

  /* ---------- the digits travel: a place value strip with the number in it (mm) ---------- */
  function pvSVG(x, o){
    o = o || {};
    const L = lead(x), last = Math.min(x.e, 0);
    const hi = Math.max(L, 0), lo = Math.min(last, L < 0 ? L : 0, -1);
    const cols = [];
    for(let k = hi; k >= lo; k--) cols.push(k);
    const cw = cols.length > 11 ? 6.4 : 7.4, W = cols.length * cw + 4, H = o.key ? 27 : 19, y0 = 6;
    /* the digit in the 10^k place: the number's own digits, zeros holding places up to the ones, grey zeros in front of a small number */
    const dig = k => k >= x.e && k <= L ? x.d[L - k] : k < x.e && k >= 0 ? "0" : k > L && k <= 0 ? "0" : "";
    let s = `<svg class="pic pv" width="${W}mm" height="${H}mm" viewBox="0 0 ${W} ${H}">`;
    cols.forEach((k, i) => {
      const X0 = 2 + i * cw, on = k === 0;
      s += `<rect x="${X0}" y="${y0}" width="${cw}" height="8" fill="${on ? "#fff7ed" : "#fff"}" stroke="${on ? "#fb923c" : "#334155"}" stroke-width="${on ? .45 : .25}"/>`;
      s += `<text class="svL" x="${X0 + cw / 2}" y="${y0 - 1.4}" text-anchor="middle" font-size="2.5" fill="#1d4ed8">10<tspan dy="-1" font-size="1.8">${String(k).replace("-", "−")}</tspan></text>`;
      const d = dig(k), grey = k > L;
      if(d) s += `<text class="svT" x="${X0 + cw / 2}" y="${y0 + 6}" text-anchor="middle" font-size="5" fill="${grey ? "#94a3b8" : k === L ? "#c2410c" : "#0f172a"}">${d}</text>`;
      if(k === 0) s += `<circle cx="${X0 + cw}" cy="${y0 + 7.2}" r=".55" fill="#0f172a"/>`;
    });
    if(o.key && L !== 0){ const mid = "ah" + (++SVGN);
      const iL = cols.indexOf(L), i0 = cols.indexOf(0), xa = 2 + iL * cw + cw / 2, xb = 2 + i0 * cw + cw / 2, yy = y0 + 11;
      s += `<path d="M${xa} ${yy} Q ${(xa + xb) / 2} ${yy + 5} ${xb} ${yy}" fill="none" stroke="#7c3aed" stroke-width=".4" marker-end="url(#${mid})"/>`;
      s += `<defs><marker id="${mid}" markerWidth="3" markerHeight="3" refX="2.4" refY="1.5" orient="auto"><path d="M0 0 L3 1.5 L0 3 z" fill="#7c3aed"/></marker></defs>`;
      s += `<text class="svL" x="${(xa + xb) / 2}" y="${yy + 7.4}" text-anchor="middle" font-size="2.4" fill="#6d28d9">${Math.abs(L)} place${Math.abs(L) === 1 ? "" : "s"}</text>`;
    }
    return s + `</svg>`;
  }
  /* ---------- the prefixes as steps of × 10 (mm) ---------- */
  function preSVG(m, from, to, key){
    const ps = (m === "time" ? ["", "m", "µ", "n"] : m === "mass" ? ["M", "k", "", "m", "µ"] : ["k", "", "c", "m", "µ", "n"]).filter(p => p !== "c" || from === "c" || to === "c").filter(p => p !== "m" || !(from === "c" || to === "c") || from === "m" || to === "m");
    const e = p => SN.PRE[p].e, hi = Math.max(...ps.map(e)), lo = Math.min(...ps.map(e));
    const n = hi - lo, sw = Math.min(5.2, 86 / n), W = n * sw + 12, H = key ? 22 : 17, y = 8, u = SN.MEAS[m].u;
    const X = ex => 6 + (hi - ex) * sw;
    let s = `<svg class="pic pre" width="${W}mm" height="${H}mm" viewBox="0 0 ${W} ${H}"><line x1="${X(hi)}" y1="${y}" x2="${X(lo)}" y2="${y}" stroke="#334155" stroke-width=".35"/>`;
    for(let k = hi; k >= lo; k--) s += `<line x1="${X(k)}" y1="${y - 1}" x2="${X(k)}" y2="${y + 1}" stroke="#334155" stroke-width=".25"/>`;
    ps.forEach(p => { const on = p === from || p === to;
      s += `<line x1="${X(e(p))}" y1="${y - 2.4}" x2="${X(e(p))}" y2="${y + 2.4}" stroke="${on ? "#1d4ed8" : "#334155"}" stroke-width="${on ? .6 : .4}"/>`;
      s += `<text class="svT" x="${X(e(p))}" y="${y - 3.4}" text-anchor="middle" font-size="3" fill="${on ? "#1d4ed8" : "#0f172a"}" font-weight="${on ? 800 : 600}">${p}${u}</text>`; });
    s += `<text class="svL" x="${W / 2}" y="${y + 5.6}" text-anchor="middle" font-size="2.3" fill="#64748b">each small step: × 10 or ÷ 10</text>`;
    if(key){
      const a = X(e(from)), b = X(e(to)), k = Math.abs(e(from) - e(to));
      s += `<path d="M${a} ${y + 8} L${b} ${y + 8}" stroke="#7c3aed" stroke-width=".45"/><path d="M${b} ${y + 8} l${a < b ? -1.4 : 1.4} -.9 v1.8 z" fill="#7c3aed"/>`;
      s += `<text class="svL" x="${(a + b) / 2}" y="${y + 11.6}" text-anchor="middle" font-size="2.4" fill="#6d28d9">${k} step${k === 1 ? "" : "s"}</text>`;
    }
    return s + `</svg>`;
  }

  /* ---------- A: the digits travel (the place value strip) ---------- */
  function wTravel(level, i, o, used){
    const kind = level === "sweet" ? "big" : level === "mild" ? (i % 2 ? "small" : "big") : pick(["big", "small"]);
    const q = fresh(used, keyOf, () => gen(SN, 2, kind, (q, R) => { const n = Math.abs(lead(R.x)), s = sigs(R.x);
      return level === "sweet" ? n >= 2 && n <= 6 && s <= 2 : level === "mild" ? n <= 7 && s <= 3 : level === "medium" ? n >= 2 && n <= 9 : n >= 4 && n <= 10 && s >= 2; }));
    const R = SN.derive(q), x = R.x, L = lead(x), dir = L > 0 ? "right" : "left";
    return { q, cc:"tv", side:true, ask:`Write ${NUMH(x)} in scientific notation.`,
      fig:pvSVG(x), figKey:pvSVG(x, { key:true }),
      ans:Lv => Lv === 0 ? `<div class="lineQ">The ${x.d[0]} moves to the ones place: how many places, and which way?</div>` + LINE("Places:") + SCIB(`${NUMH(x)} = `)
        : Lv === 1 ? SCIB(`${NUMH(x)} = `) : LINE("") ,
      key:`${NUMH(x)} = ${SCIX(x)}`,
      why:`The ${x.d[0]} travels ${wordN(Math.abs(L))} place${Math.abs(L) === 1 ? "" : "s"} to the ${dir}${L > 0 ? "" : ""} to make ${NUMH(frontOf(x))}, a number from 1 up to 10, so the power is ${String(L).replace("-", "−")}.` };
  }
  /* ---------- B: write in scientific notation ---------- */
  function wWrite(level, i, o, used){
    if(level === "medium" && i % 2 === 1 || level === "spicy" && i % 3 === 1){
      const meas = pick(["len", "mass"]);
      const q = fresh(used, keyOf, () => gen(SN, 2, "prefix", q => ["k", "m", "µ", "n"].includes(q.p) && !(q.m === "mass" && q.p === "n"), setMeas(meas)));
      const R = SN.derive(q), u = snU(q), P = SN.PRE[q.p];
      return { q, ask:`Write ${NUMH(q.v)}${UN(q.p + u)} in ${SN.MEAS[q.m].unit}s, in scientific notation.`,
        ans:Lv => Lv <= 1 ? SCIB(`${NUMH(q.v)} ${q.p}${u} = `, u) : LINE("", `<span class="un">${u}</span>`),
        key:`${NUMH(q.v)} ${q.p}${u} = ${SCIX(R.x)} ${u}`, why:`${cap(P.name)} means × ${P10H(P.e)}: ${NUMH(q.v)} × ${P10H(P.e)} = ${SCIX(R.x)}.` };
    }
    if(level === "spicy" && i % 3 === 2){
      /* not yet in scientific notation: tidy it up */
      const f = rnd(11, 95), p = rnd(-6, 8), wr = mkD(1, String(f), 0), x = pow10(wr, p);
      return { ask:`${SCIH(String(f), p)} is not in scientific notation. Write it correctly.`,
        ans:() => LINE(""), key:SCIX(x), why:`${f} = ${SCIX(D(String(f)))}, so ${SCIH(String(f), p)} = ${SCIH(dS(frontOf(D(String(f)))), 1)} × ${P10H(p)} = ${SCIX(x)}: the front number must be from 1 up to 10.` };
    }
    const kind = level === "sweet" ? "big" : i % 2 ? "small" : "big";
    const q = fresh(used, keyOf, () => gen(SN, 2, kind, (q, R) => { const n = Math.abs(lead(R.x)); return level === "sweet" ? n >= 3 && n <= 7 : level === "mild" ? n <= 8 : true; }));
    const R = SN.derive(q), x = R.x;
    return { q, ask:`Write ${NUMH(x)} in scientific notation.`,
      ans:Lv => Lv <= 1 ? SCIB(`${NUMH(x)} = `) : LINE(""),
      key:SCIX(x), why:`The first digit travels ${wordN(Math.abs(lead(x)))} place${Math.abs(lead(x)) === 1 ? "" : "s"}${lead(x) < 0 ? " (a number less than 1: a negative power)" : ""}.${zerosOf(x) !== Math.abs(lead(x)) ? ` (Not the ${wordN(zerosOf(x))} zeros.)` : ""}` };
  }
  /* ---------- C: back to a decimal (and calculator displays) ---------- */
  function wBack(level, i, o, used){
    const calc = level === "spicy" ? i % 2 === 0 : level === "medium" ? i % 2 === 1 : false;
    if(calc){
      const q = fresh(used, keyOf, () => gen(SN, 2, "calc", (q, R) => Math.abs(lead(R.x)) <= 9));
      const R = SN.derive(q);
      return { q, ask:`A calculator shows ${CALCH(calcOf(R.x))}. Write the number in scientific notation and as a decimal.`,
        ans:Lv => Lv <= 1 ? SCIB("") + NUMB("As a decimal:") : LINE("Scientific notation:") + LINE("As a decimal:"),
        key:`${SCIX(R.x)} = ${NUMH(R.x)}`, why:`E means "× 10 to the power".` };
    }
    const neg = level === "sweet" ? false : level === "mild" ? i % 2 === 1 : null;
    const q = fresh(used, keyOf, () => gen(SN, 2, "back", q => neg == null || (lead(q.x) < 0) === neg));
    const R = SN.derive(q), L = lead(R.x);
    return { q, ask:`Write ${SCIX(q.x)} as a decimal.`,
      ans:Lv => Lv === 0 ? LINE(`The digits move ${wordN(Math.abs(L))} places to the`) + LINE("=") : LINE("="),
      key:NUMH(R.x), why:`× ${P10H(L)} moves the digits ${wordN(Math.abs(L))} place${Math.abs(L) === 1 ? "" : "s"} to the ${L > 0 ? "left (bigger)" : "right (smaller)"}; zeros hold the empty places.` };
  }
  /* ---------- D: prefixes ---------- */
  function wPrefix(level, i, o, used){
    const meas = pick(level === "sweet" ? ["len", "mass"] : ["len", "mass", "time"]);
    const q = fresh(used, keyOf, () => gen(SN, 1, "prefix", (q, R) => { const k = Math.abs(R.k); return level === "sweet" ? k === 3 : level === "mild" ? k >= 2 && k <= 6 : k >= 3; }, setMeas(meas)));
    const R = SN.derive(q), u = snU(q), fu = q.from + u, tu = q.to + u, k = R.k, pic = level === "sweet" || level === "mild";
    const sci = level === "spicy";
    return { q, side:pic, ask:`Change the unit: ${NUMH(q.v)}${UN(fu)} = ? ${tu}${sci ? ". Give the answer in scientific notation." : ""}`,
      fig:pic ? preSVG(q.m, q.from, q.to, false) : null, figKey:pic ? preSVG(q.m, q.from, q.to, true) : null,
      ans:Lv => (Lv === 0 ? LINE(`Steps of × 10 from ${fu} to ${tu}:`) : "") + (sci ? SCIB(`${NUMH(q.v)} ${fu} = `, tu) : NUMB(`${NUMH(q.v)} ${fu} =`, tu)),
      key:`${NUMH(q.v)} ${fu} = ${sci ? SCIX(R.res) : NUMH(R.res)} ${tu}`,
      why:`${wordN(Math.abs(k))} step${Math.abs(k) === 1 ? "" : "s"} ${k > 0 ? "down to a smaller unit: × " : "up to a bigger unit: ÷ "}${P10H(Math.abs(k))}. A smaller unit fits in more times.` };
  }
  /* ---------- E: put them in order ---------- */
  function wOrder(level, i, o, used){
    const kind = level === "sweet" ? "big" : level === "mild" ? "small" : level === "medium" ? "mixed" : "ctx";
    const meas = pick(["len", "mass", "time"]);
    const q = fresh(used, keyOf, () => gen(SN, 3, kind, null, setMeas(meas)));
    const R = SN.derive(q), u = kind === "ctx" ? snU(q) : "", LT = "PQRS";
    const show = j => (q.show[j] === "dec" ? NUMH(q.xs[j]) : SCIX(q.xs[j])) + (u ? UN(u) : "");
    const lab = j => kind === "ctx" ? `<span class="olab">${SN.objOf(q.m, q.ids[j]).lab}</span> ` : "";
    const list = `<div class="chips4">${q.xs.map((x, j) => `<span class="chip"><b class="ltr">${LT[j]}</b> ${lab(j)}${show(j)}</span>`).join("")}</div>`;
    return { q, cc:"od", ask:`Write the letters in order, smallest first.`, body:list,
      ans:Lv => `<div class="ptAns ind">${BX("s")}<span class="lt">&lt;</span>${BX("s")}<span class="lt">&lt;</span>${BX("s")}<span class="lt">&lt;</span>${BX("s")}</div>`,
      key:R.ord.map(j => LT[j]).join(" &lt; "),
      why:`The power decides first${level !== "sweet" ? " (10⁻² is bigger than 10⁻⁵)" : ""}; where two share a power, the front number decides: ${R.ord.map(j => show(j)).join(" &lt; ")}.` };
  }
  /* ---------- F: multiply and divide ---------- */
  function wMul(level, i, o, used){
    const kind = level === "sweet" ? "mul" : level === "mild" ? pick(["div", "neg"]) : level === "medium" ? pick(["tidy", "neg", "div"]) : pick(["tidy", "est"]);
    const q = fresh(used, keyOf, () => gen(SN, 4, kind));
    const R = SN.derive(q), expr = M_(`(${SCIX(q.a)}) ${q.op} (${SCIX(q.b)})`);
    if(q.est) return { q, ask:`Estimate ${expr} by rounding each front number to 1 significant figure. Then use a calculator, and give the answer to 3 significant figures.`,
      ans:Lv => LINE("Estimate:") + LINE("Calculator:"),
      key:`Estimate ${SCIX(R.est)}; calculator ${SCIX(R.ans)}`, why:`${NUMH(R.fa)} ≈ ${NUMH(R.ea)} and ${NUMH(R.fb)} ≈ ${NUMH(R.eb)}: ${NUMH(R.ea)} ${q.op} ${NUMH(R.eb)} = ${NUMH(R.efr)}, and the powers give ${P10H(R.pr)}.` };
    return { q, ask:`Work it out. Give the answer in scientific notation: ${expr}`,
      ans:Lv => Lv === 0 ? `<div class="ptAns ind"><span class="wd">Front numbers:</span>${BX("")}<span class="wd">Powers:</span>${BX("s")}</div>` + SCIB("= ")
        : Lv === 1 ? SCIB("= ") : wls(1) + LINE("="),
      key:SCIX(R.ans), why:`Front numbers ${NUMH(R.fa)} ${q.op} ${NUMH(R.fb)} = ${NUMH(R.fr)}; powers ${P10H(R.pa)} ${q.op} ${P10H(R.pb)} = ${P10H(R.pr)} (they ${q.op === "×" ? "add" : "subtract"}).${R.tidy ? ` Tidy up so the front number is from 1 up to 10.` : ""}` };
  }
  /* ---------- G: in context ---------- */
  function wCtx(level, i, o, used){
    const q = fresh(used, q => String(q.ctx), () => gen(SN, 4, "ctx"));
    const R = SN.derive(q), c = SN.CALC4[q.ctx];
    const t = c.t.replace(/(\d+(?:\.\d+)?) × 10([⁻⁰¹²³⁴⁵⁶⁷⁸⁹]+)/g, (_, f, s) => SCIH(f, [...s].map(ch => ({ "⁻":"-", "⁰":"0", "¹":"1", "²":"2", "³":"3", "⁴":"4", "⁵":"5", "⁶":"6", "⁷":"7", "⁸":"8", "⁹":"9" })[ch]).join("")));
    return { q, cc:"cx", ask:t + (R.sig ? " Give the answer in scientific notation, to 3 significant figures." : " Give the answer in scientific notation."),
      ans:Lv => wls(Lv <= 1 ? 1 : 2) + (Lv <= 1 ? SCIB("Answer: ", c.u) : LINE("Answer:")),
      key:`${expr4(q)} ${R.sig ? "≈" : "="} ${SCIX(R.ans)}${c.u ? " " + c.u : ""}`, why:`About ${dS(R.ans)} ${c.say}.` };
  }
  const expr4 = q => M_(`(${SCIX(q.a)}) ${q.op} (${SCIX(q.b)})`);
  /* ---------- H: how many times bigger? ---------- */
  function wCmp(level, i, o, used){
    const meas = pick(["len", "mass", "time"]);
    const q = fresh(used, keyOf, () => gen(SN, 1, "compare", (q, R) => toF(R.r2) >= 20 && lead(R.xa) !== 0 && lead(R.xb) !== 0 && (level === "sweet" || level === "mild" ? Math.abs(R.k) <= 4 : true), setMeas(meas)));
    const R = SN.derive(q), u = snU(q);
    return { q, cc:"cx", ask:`${cap(R.A.name)} is about ${SCIX(R.xa)}${UN(u)}. ${cap(R.B.name)} is about ${SCIX(R.xb)}${UN(u)}. About how many times ${SN.ADJ[q.m]} is ${R.A.name}? Give the answer to 2 significant figures.`,
      ans:Lv => (Lv === 0 ? `<div class="ptAns ind"><span class="wd">Front numbers ÷:</span>${BX("")}<span class="wd">Steps of × 10:</span>${BX("s")}</div>` : wls(1)) + LINE("About", " times"),
      key:`About ${NUMH(R.r2)} times`, why:`${NUMH(frontOf(R.xa))} ÷ ${NUMH(frontOf(R.xb))}, and ${wordN(Math.abs(R.k))} step${Math.abs(R.k) === 1 ? "" : "s"} of × 10: ${SCIX(R.xa)} ÷ ${SCIX(R.xb)} ≈ ${NUMH(R.r2)}.` };
  }
  /* ---------- I: spot the mistake ---------- */
  function wMis(level, i, o, used){
    const kinds = level === "sweet" || level === "mild" ? ["zeros", "sign", "mult"] : ["zeros", "sign", "mult", "order", "div"];
    const kind = kinds[(i + MSEED) % kinds.length];
    const nm = pick(["Jo", "Ava", "Ben", "Mia", "Kai", "Zoe", "Sam"]);
    const fr = (lo, hi) => mkD(1, String(rnd(lo, hi)).replace(/0$/, "5"), -1);
    if(kind === "zeros"){ const f = fr(11, 98), p = rnd(5, 8), x = pow10(f, p), z = zerosOf(x);
      return { ask:"Spot the mistake: what went wrong? Then give the right answer.", body:WORKW(nm, [{ h:`${NUMH(x)} = ${SCIH(f, z)}`, bad:true }]), ans:MIS_ANS,
        key:SCIH(f, p), why:`${nm} counted the zeros. The power is how far the first digit travels: ${wordN(p)} places.` }; }
    if(kind === "sign"){ const f = fr(11, 98), p = -rnd(3, 6), x = pow10(f, p);
      return { ask:"Spot the mistake: what went wrong? Then give the right answer.", body:WORKW(nm, [{ h:`${NUMH(x)} = ${SCIH(f, -p)}`, bad:true }]), ans:MIS_ANS,
        key:SCIH(f, p), why:`${NUMH(x)} is less than 1, so the power is negative.` }; }
    if(kind === "mult"){ const a = rnd(2, 3), b = rnd(2, 3), pa = rnd(2, 5), pb = rnd(3, 6);
      return { ask:"Spot the mistake: what went wrong? Then give the right answer.", body:WORKW(nm, [{ h:M_(`(${a} × 10${SUPH(pa)}) × (${b} × 10${SUPH(pb)}) = ${a * b} × 10${SUPH(pa * pb)}`), bad:true }]), ans:MIS_ANS,
        key:SCIH(String(a * b), pa + pb), why:`The powers add when you multiply: ${P10H(pa)} × ${P10H(pb)} = ${P10H(pa + pb)}.` }; }
    if(kind === "div"){ const a = rnd(6, 9), b = rnd(2, 3), pa = rnd(4, 9), pb = rnd(2, 5); const fa = D(String(a * b));
      const x = pow10(fa, pa - pb);
      return { ask:"Spot the mistake: what went wrong? Then give the right answer.", body:WORKW(nm, [{ h:M_(`(${a * b} × 10${SUPH(pa)}) ÷ (${b} × 10${SUPH(pb)}) = ${a} × 10${SUPH(pa + pb)}`), bad:true }]), ans:MIS_ANS,
        key:SCIX(pow10(D(String(a)), pa - pb)), why:`Dividing subtracts the powers: ${P10H(pa)} ÷ ${P10H(pb)} = ${P10H(pa - pb)}.${(a * b) >= 10 ? ` (And ${a * b} × 10${SUPH(pa)} wasn't in scientific notation to start with: that's fine, the answer is.)` : ""}` }; }
    const fa = fr(51, 98), fb = fr(11, 49), pa = -rnd(3, 5), pb = pa + 1;
    return { ask:"Spot the mistake: what went wrong? Then give the right answer.", body:WORKW(nm, [{ h:`${SCIH(fa, pa)} is bigger than ${SCIH(fb, pb)}, because ${dS(fa)} is bigger than ${dS(fb)}.`, bad:true }]), ans:MIS_ANS,
      key:`${SCIH(fb, pb)} is bigger`, why:`The power decides first: ${P10H(pb)} is bigger than ${P10H(pa)}. As decimals, ${NUMH(pow10(fa, pa))} and ${NUMH(pow10(fb, pb))}.` };
  }
  /* ---------- J: fluency ---------- */
  function wFlu(level, i, o, used){
    if(i % 2 === 0){ const q = fresh(used, keyOf, () => gen(SN, 2, pick(["big", "small"]), (q, R) => Math.abs(lead(R.x)) <= (level === "sweet" ? 6 : 9))); const R = SN.derive(q);
      return { q, cc:"flu", flu:true, ask:"", body:`<span class="fluE">${NUMH(R.x)} =</span>`, ans:() => `<div class="mrow ind"><span class="ln"></span></div>`, key:SCIX(R.x) }; }
    const q = fresh(used, keyOf, () => gen(SN, 2, "back")); const R = SN.derive(q);
    return { q, cc:"flu", flu:true, ask:"", body:`<span class="fluE">${SCIX(q.x)} =</span>`, ans:() => `<div class="mrow ind"><span class="ln"></span></div>`, key:NUMH(R.x) };
  }

  /* =====================================================================
     THE PAGE: problem types, the worked example, the frame
     ===================================================================== */
  const mk = fn => (level, i, n, opts, used) => fn(level, i, opts, used);
  const two = o => o.density === "roomy" ? 1 : 2;
  const full = () => 1;
  const TYPES = [
    { k:"A", col:"#c2410c", bg:"#fff7ed", n:2, title:"The digits travel",
      desc:"A place value strip with the number in it: how many places does the first digit move to reach the ones place? Sweet prints the question; the key draws the move.",
      ex:() => `${NUMH(D("45000"))} = ${SCIH("4.5", 4)}`, head:() => "The digits travel: the point stays still.", cols:full, make:mk(wTravel), card },
    { k:"B", col:"#1d4ed8", bg:"#eff6ff", n:4, title:"Write in scientific notation",
      desc:"Big numbers (Sweet), small ones too (Mild), measurements with a prefix (Medium), and numbers that aren't in scientific notation yet, like 45 × 10³ (Spicy).",
      ex:() => `${NUMH(D("0.00032"))} = ${SCIH("3.2", -4)}`, head:() => "Write in scientific notation: a number from 1 up to 10, × a power of 10.", cols:two, make:mk(wWrite), card },
    { k:"C", col:"#0891b2", bg:"#ecfeff", n:4, title:"Back to a decimal",
      desc:"Positive powers (Sweet), negative powers (Mild), then calculator displays like 2.4E-5 (Medium, Spicy).",
      ex:() => `${SCIH("6.1", -3)} = ${NUMH(D("0.0061"))}`, head:() => "Back to a decimal.", cols:two, make:mk(wBack), card },
    { k:"D", col:"#7c3aed", bg:"#faf5ff", n:2, title:"Prefixes: change the unit",
      desc:"km to m and other steps of three, on a printed prefix line at Sweet and Mild; µ and n, and answers in scientific notation, at Medium and Spicy.",
      ex:() => `${NUMH(D("5"))} km = ${NUMH(D("5000"))} m`, head:() => "Prefixes: each one is a number of steps of × 10.", cols:two, make:mk(wPrefix), card },
    { k:"E", col:"#334155", bg:"#f8fafc", n:2, title:"Put them in order",
      desc:"Four numbers: the power first, then the front number. Negative powers at Mild, some written as decimals at Medium, real measurements at Spicy.",
      ex:() => `${SCIH("3", 2)} &lt; ${SCIH("1.5", 3)}`, head:() => "Put them in order: the power decides first.", cols:two, make:mk(wOrder), card },
    { k:"F", col:"#15803d", bg:"#f0fdf4", n:4, title:"Multiply and divide",
      desc:"Front numbers multiply (or divide), the powers add (or subtract). Tidying up at Medium; estimate first, then the calculator, at Spicy.",
      ex:() => M_(`(${SCIH("2", 3)}) × (${SCIH("4", 5)})`), head:() => "Multiply and divide: front numbers together, powers together.", cols:two, make:mk(wMul), card },
    { k:"G", col:"#0e7490", bg:"#ecfeff", n:2, title:"In context",
      desc:"Light from the Sun, red blood cells, the Earth and the Moon, a computer chip, a flu virus. Calculator allowed; 3 significant figures where needed.",
      ex:() => `How long does sunlight take?`, head:() => "In context: work it out in scientific notation.", cols:two, make:mk(wCtx), card },
    { k:"H", col:"#9333ea", bg:"#faf5ff", n:1, title:"How many times bigger?",
      desc:"Two real things on the size line: divide the front numbers and count the steps of × 10.",
      ex:() => `A hair and a red blood cell`, head:() => "How many times bigger? Divide, and count the steps.", cols:two, make:mk(wCmp), card },
    { k:"I", col:"#dc2626", bg:"#fef2f2", n:2, title:"Spot the mistake",
      desc:"Counting the zeros, the wrong sign on the power, multiplying the powers (Sweet, Mild); subtracting the wrong way, ordering by the front number (Medium, Spicy).",
      ex:() => `${NUMH(D("450000"))} = ${SCIH("4.5", 4)}?`, head:() => "Spot the mistake: what went wrong? Then give the right answer.", cols:two, make:mk(wMis), card },
    { k:"J", col:"#334155", bg:"#f8fafc", n:12, off:true, tag:"extra", tagCls:"extra", title:"Fluency",
      desc:"Write in scientific notation and back, answer only. Good as a warm-up page on its own.",
      ex:() => `${NUMH(D("72000"))} = ____`, head:() => "Fluency.", cols:o => o.density === "tight" ? 3 : 2, make:mk(wFlu), card }
  ];
  function example(){
    const x = D("45000");
    const W = t => `<span class="w">${t}</span>`;
    return `<div class="exStrip"><div class="exFig">${pvSVG(x, { key:true })}</div><div class="exBody"><div class="exHead">Worked example — <span style="text-transform:none;letter-spacing:0">the digits travel, the point stays still</span></div>`
      + `<div class="exLine"><span class="k">THE NUMBER</span>${NUMH(x)}&ensp;${W("the first digit, 4, is in the 10⁴ place")}</div>`
      + `<div class="exLine"><span class="k">FROM 1 TO 10</span>${W("the 4 travels 4 places to the right, to the ones place:")} ${NUMH("4.5")}</div>`
      + `<div class="exLine"><span class="k">THE POWER</span>${W("it travelled 4 places, so")}&ensp;${NUMH(x)} = ${SCIH("4.5", 4)}&ensp;${W("(a number less than 1 has a negative power)")}</div></div></div>`;
  }
  const LV_ = [
    { k:"sweet",  name:"Sweet",  ex:"big numbers, km to m", cls:"sweet",  col:"#16a34a" },
    { k:"mild",   name:"Mild",   ex:"small numbers, µ, ÷", cls:"mild",   col:"#d97706" },
    { k:"medium", name:"Medium", ex:"prefixes, tidy up, E", cls:"medium", col:"#ea580c" },
    { k:"spicy",  name:"Spicy",  ex:"estimate, context, 3 s.f.", cls:"spicy",  col:"#dc2626" }
  ];
  startPage({ title:"Scientific Notation", paper:"Numbers of Any Magnitude: Scientific Notation", code:"Stage 5 · MA5-MAG-C-01",
    types:TYPES, levels:LV_, example,
    yourTurn:n => [
      `Find something very big and something very small (look it up). Write both sizes in scientific notation, then say how many times bigger one is.`,
      `Why is ${SCIH("45", 3)} not scientific notation? Write it correctly.`,
      `Make up a "spot the mistake" question about scientific notation for a partner, with the answer.`,
      `Which is bigger, ${SCIH("9", -4)} or ${SCIH("1", -3)}? Explain on a number line.`,
      `Write three numbers in scientific notation that are between ${NUMH(D("0.001"))} and ${NUMH(D("0.01"))}.`
    ][n % 5],
    api:{ wTravel, wWrite, wBack, wPrefix, wOrder, wMul, wCtx, wCmp, wMis, wFlu, pvSVG, preSVG } });
