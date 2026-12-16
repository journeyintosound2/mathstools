  /* =====================================================================
     NUMBERS OF ANY MAGNITUDE: ROUNDING AND SIGNIFICANT FIGURES — THE WORKSHEET'S BANK (built file: do not edit)
     Written by tools/magnitude-quiz/build.py: the teaching tool's maths and state, cut from its tool-shell
     source and wrapped as ENG.rsf, then ws/common.js and ws/rsf.js (the paper's own makers and pictures).
     Change the tool's maths or the ws files, then re-run build.py and tools/worksheet-frame/rebuild.py.
     ===================================================================== */
  const HOOK = { $:() => null, hide:(k, s) => s };
  const ENG = {};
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
     ROUNDING AND SIGNIFICANT FIGURES — the paper's makers and pictures (ws/rsf.js)
     ===================================================================== */
  const RS = ENG.rsf;
  const lvlT = k => RS.levelText(k);
  const keyOf = q => JSON.stringify(q, (k, v) => v && v.d != null && v.e != null ? decStr(v, false) : v);

  /* ---------- the nearer mark: a number line zoomed in to the level of accuracy (mm) ---------- */
  function nlSVG(R, o){
    o = o || {};
    const W = 78, H = o.key ? 24 : 21, x0 = 6, x1 = W - 6, y = 13, span = toF(subD(R.hi, R.lo));
    const X = v => x0 + (toF(subD(v, R.lo)) / span) * (x1 - x0), px = X(R.x), k = R.k;
    let s = `<svg class="pic nl" width="${W}mm" height="${H}mm" viewBox="0 0 ${W} ${H}"><line x1="${x0 - 3}" y1="${y}" x2="${x1 + 3}" y2="${y}" stroke="#334155" stroke-width=".35"/>`;
    for(let i = 0; i <= 10; i++){ const xx = x0 + i * (x1 - x0) / 10, big = i === 0 || i === 10, mid = i === 5;
      s += `<line x1="${xx}" y1="${y - (big ? 2.6 : mid ? 1.8 : 1.2)}" x2="${xx}" y2="${y + (big ? 2.6 : mid ? 1.8 : 1.2)}" stroke="${big ? "#1d4ed8" : "#334155"}" stroke-width="${big ? .55 : .25}"/>`; }
    const dp = Math.max(0, -k);
    s += `<text class="svT" x="${x0}" y="${y + 6.6}" text-anchor="middle" font-size="3.4" fill="#1d4ed8">${fx(R.lo, dp)}</text><text class="svT" x="${x1}" y="${y + 6.6}" text-anchor="middle" font-size="3.4" fill="#1d4ed8">${fx(R.hi, dp)}</text>`;
    if(o.half || o.key){ const xm = (x0 + x1) / 2; s += `<line x1="${xm}" y1="${y - 4}" x2="${xm}" y2="${y + 4}" stroke="#7c3aed" stroke-width=".35" stroke-dasharray="1 .7"/><text class="svL" x="${xm}" y="${y + 6.6}" text-anchor="middle" font-size="2.3" fill="#6d28d9">halfway${o.key ? " " + dS(R.mid) : ""}</text>`; }
    s += `<circle cx="${px}" cy="${y}" r="1" fill="#c2410c"/><line x1="${px}" y1="${y - 1}" x2="${px}" y2="${y - 4.4}" stroke="#c2410c" stroke-width=".35"/><text class="svT" x="${Math.min(Math.max(px, 10), W - 10)}" y="${y - 5.4}" text-anchor="middle" font-size="3.4" fill="#c2410c">${dS(R.x)}</text>`;
    if(o.key){ const xt = R.up ? x1 : x0; s += `<path d="M${px} ${y + 9} L${xt} ${y + 9}" stroke="#15803d" stroke-width=".5"/><path d="M${xt} ${y + 9} l${R.up ? -1.5 : 1.5} -.9 v1.8 z" fill="#15803d"/>`; }
    return s + `</svg>`;
  }
  /* ---------- digit tiles (significant figures) ---------- */
  function tilesSVG(str, key){
    const I = RS.sfInfo(str), ch = I.ch, w = 6.6, gap = .9;
    const n = ch.length, W = ch.reduce((a, c) => a + (c === "." ? 2.4 : w + gap), 0) + 2, H = 10;
    let s = `<svg class="pic tl" width="${W}mm" height="${H}mm" viewBox="0 0 ${W} ${H}">`, x = 1;
    ch.forEach((c, i) => {
      if(c === "."){ s += `<circle cx="${x + .9}" cy="${H - 2}" r=".6" fill="#0f172a"/>`; x += 2.4; return; }
      const cat = I.cat[i], sig = cat === "sig" || cat === "in" || cat === "trailD", maybe = cat === "trailW";
      const fill = key ? (sig ? "#dbeafe" : maybe ? "#fef3c7" : "#fff") : "#fff", st = key ? (sig ? "#1d4ed8" : maybe ? "#d97706" : "#94a3b8") : "#334155";
      s += `<rect x="${x}" y="1" width="${w}" height="${H - 2}" rx="1" fill="${fill}" stroke="${st}" stroke-width="${key && sig ? .5 : .3}"/><text class="svT" x="${x + w / 2}" y="${H - 2.6}" text-anchor="middle" font-size="4.8" fill="#0f172a">${c}</text>`;
      x += w + gap;
    });
    return s + `</svg>`;
  }

  /* ---------- A: the nearer mark ---------- */
  function wMark(level, i, o, used){
    const kind = level === "sweet" ? (i % 2 ? "nearest" : "whole") : level === "mild" ? "dp" : level === "medium" ? (i % 2 ? "carry" : "dp") : pick(["half", "carry", "dp"]);
    const q = fresh(used, keyOf, () => gen(RS, 1, kind, (q, R) => {
      if(kind === "whole") return q.k <= 2 && sigs(q.x) <= 4;
      if(kind === "dp") return level === "mild" ? q.k === -1 : q.k <= -2;
      return true; }));
    const R = RS.derive(q), dp = R.dp;
    return { q, side:true, cc:"mk", ask:`Round ${NUMH(q.x)} to ${lvlT(q.k)}.`,
      fig:nlSVG(R, { half:level === "sweet" }), figKey:nlSVG(R, { key:true }),
      ans:Lv => Lv === 0 ? LINE("Halfway is") + LINE("Nearer to") + NUMB(`${NUMH(q.x)} ≈`) : Lv === 1 ? LINE("Halfway is") + NUMB(`${NUMH(q.x)} ≈`) : LINE(`${NUMH(q.x)} ≈`),
      key:`${NUMH(q.x)} ≈ ${NUMH(R.rs)}`,
      why:`Between ${fx(R.lo, dp)} and ${fx(R.hi, dp)}; halfway is ${dS(R.mid)}. ${R.half ? "Exactly halfway rounds up." : `It is nearer ${fx(R.r, dp)}.`}${R.carry && dp > 0 ? " The 0 at the end shows the level of accuracy." : ""}` };
  }
  /* ---------- B: round to a level of accuracy ---------- */
  function wLevel(level, i, o, used){
    const ctx = level !== "sweet" && i % 3 === 2;
    const kind = ctx ? "ctx" : level === "sweet" ? pick(["whole", "nearest"]) : level === "mild" ? pick(["dp", "whole"]) : level === "medium" ? pick(["dp", "carry", "half"]) : pick(["carry", "half", "dp"]);
    const q = fresh(used, keyOf, () => gen(RS, 1, kind, (q, R) => kind === "dp" && level === "mild" ? q.k >= -2 : level === "sweet" ? q.k <= 3 && lead(q.x) <= 4 : true));
    const R = RS.derive(q), c = R.c, dp = R.dp;
    return { q, ask:c ? `${c.t} Round it ${c.ask}.` : `Round ${NUMH(q.x)} to ${lvlT(q.k)}.`,
      ans:Lv => Lv <= 1 ? NUMB(c ? "≈" : `${NUMH(q.x)} ≈`, c ? c.u : "") : LINE("≈"),
      key:`${NUMH(q.x)} ≈ ${NUMH(R.rs)}${c ? " " + c.u : ""}`,
      why:`Between ${fx(R.lo, dp)} and ${fx(R.hi, dp)}: the next digit is ${R.dig}, ${+R.dig >= 5 ? "5 or more, so round up" : "less than 5, so round down"}.${R.carry ? " Rounding up carries." : ""}` };
  }
  /* ---------- C: count the significant figures ---------- */
  function wCount(level, i, o, used){
    const has = (I, c) => I.cat.includes(c);
    const q = fresh(used, q => q.str, () => gen(RS, 2, "count", (q, R) => { const I = R.info; if(I.maybe) return false;
      if(level === "sweet") return (has(I, "lead") || has(I, "in")) && !has(I, "trailD");
      if(level === "mild") return has(I, "trailD");
      return ["lead", "in", "trailD"].filter(c => has(I, c)).length >= 2; }));
    const R = RS.derive(q), I = R.info, tiles = level === "sweet" || level === "mild";
    const why = ["Start at the first digit that isn't 0"];
    if(has(I, "lead")) why.push("the zeros in front only show where the point is");
    if(has(I, "in")) why.push("zeros in between count");
    if(has(I, "trailD")) why.push("a 0 at the end, after the point, counts: it shows the precision");
    return { q, side:tiles, cc:"ct", ask:`How many significant figures does ${NUMH(I.s)} have?${tiles ? " Shade the significant ones." : ""}`,
      fig:tiles ? tilesSVG(q.str, false) : null, figKey:tiles ? tilesSVG(q.str, true) : null,
      ans:Lv => NUMB("Significant figures:"), key:`${I.sure} significant figure${I.sure === 1 ? "" : "s"}`, why:why.join("; ") + "." };
  }
  /* ---------- D: round to significant figures ---------- */
  function wSig(level, i, o, used){
    const toSci = level === "spicy" && i % 2 === 1;
    const kind = level === "sweet" ? "big" : level === "mild" ? (i % 2 ? "small" : "big") : pick(["big", "small", "zeros"]);
    const q = fresh(used, keyOf, () => gen(RS, 2, kind, q => level === "sweet" ? q.n <= 2 : level === "mild" ? q.n <= 2 : q.n >= 2));
    const R = RS.derive(q), n = q.n, sfs = `${wordN(n)} significant figure${n === 1 ? "" : "s"}`;
    const frontS = fx(pow10(R.r, -lead(R.r)), n - 1);
    return { q, ask:`Round ${NUMH(q.x)} to ${sfs}${toSci ? ", and write the answer in scientific notation" : ""}.`,
      ans:Lv => toSci ? SCIB("≈ ") : Lv === 0 ? LINE(`The ${["", "first", "second", "third"][n] || n + "th"} significant figure is in the`, " place") + NUMB(`${NUMH(q.x)} ≈`) : Lv === 1 ? NUMB(`${NUMH(q.x)} ≈`) : LINE("≈"),
      key:toSci ? `${NUMH(q.x)} ≈ ${NUMH(R.rs)} = ${SCIH(frontS, lead(R.r))}` : `${NUMH(q.x)} ≈ ${NUMH(R.rs)}`,
      why:`The ${["", "first", "second", "third", "fourth"][n] || n + "th"} significant figure is in the ${RS.PLACES[R.k]} place, so round to ${R.place}.${lead(q.x) < 0 ? " The zeros in front aren't significant." : R.k > 0 ? " Zeros hold the places, so the size stays the same." : ""}` };
  }
  /* ---------- E: one measurement, three units ---------- */
  function wUnits(level, i, o, used){
    const q = fresh(used, keyOf, () => gen(RS, 2, "units"));
    const R = RS.derive(q), U = R.U, s = R.strs;
    const tb = key => `<table class="nmT"><tr>${U.map(u => `<th>${u}</th>`).join("")}<th>Significant figures</th></tr><tr>${s.map(v => `<td>${NUMH(v)}</td>`).join("")}<td${key ? ' class="k"' : ""}>${key ? R.n : ""}</td></tr></table>`;
    return { q, ask:`The same measurement in three units. How many significant figures does it have? Why do the zeros change?`,
      body:tb(false), ans:Lv => (Lv <= 1 ? "" : "") + LINE("Why:"),
      key:`${R.n} significant figures in every unit`, why:`The same digits (${q.v.d.split("").join(", ")}) hold the measurement; the zeros only show where the point is, so they change with the unit.` };
  }
  /* ---------- F: truncate or round ---------- */
  function wTrunc(level, i, o, used){
    const qs = [];
    for(let t = 0; t < 3; t++) qs.push(fresh(used, keyOf, () => gen(RS, 3, "trunc", q => level === "sweet" || level === "mild" ? q.k === -1 : true)));
    const Rs = qs.map(q => RS.derive(q));
    const tb = key => `<table class="nmT"><tr><th>Number</th><th>Level</th><th>Truncated</th><th>Rounded</th></tr>${qs.map((q, j) => `<tr><td>${NUMH(q.x)}</td><td style="font-family:var(--uiFont);font-size:.72em;font-weight:800">${-q.k} d.p.</td><td${key ? ' class="k"' : ""}>${key ? NUMH(Rs[j].trs) : ""}</td><td${key ? ' class="k"' : ""}>${key ? NUMH(Rs[j].rs) : ""}</td></tr>`).join("")}</table>`;
    return { cc:"tr", ask:`Truncate each number (cut off the digits), then round it. When are they different?`, body:tb(false), bodyKey:tb(true),
      ans:() => LINE("Different when"), key:`Truncating and rounding differ when the next digit is 5 or more.`, why:`Truncating keeps the digits up to the level of accuracy; rounding goes to the nearer mark.` };
  }
  /* ---------- G: round now, or at the end? ---------- */
  function wEarly(level, i, o, used){
    const q = fresh(used, q => String(q.ctx) + (q.gen ? decStr(q.gen.a, false) : ""), () => gen(RS, 3, "early", (q, R) => !sameD(R.endAns, R.earlyAns)));
    const R = RS.derive(q), c = R.c, f = c.first, money = R.money, pre = money ? "$" : "", u = money ? "" : (c.second.u || "");
    const nm = pick(["Ella", "Ravi", "Tom", "Lily", "Hana"]);
    return { q, cc:"ea", ask:c.t + (q.gen ? "" : ` Give the answer to ${money ? "the nearest cent" : lvlT(c.k)}.`),
      body:`<div class="lineQ">${nm} rounded the ${f.name} first: ${f.pi ? "π" : f.ex} ≈ ${NUMH(R.e1s)}, and got ${pre}${NUMH(fx(R.earlyAns, R.dp))}${u ? " " + u : ""}.</div>`,
      ans:Lv => wls(Lv <= 1 ? 1 : 2) + NUMB(`Keep every digit: ${pre}`, u) + LINE(`Why is ${nm}'s answer out?`),
      key:`${pre}${NUMH(fx(R.endAns, R.dp))}${u ? " " + u : ""}`,
      why:`Keep every digit: ${f.pi ? "π" : f.ex} ${f.approx || f.pi ? "≈" : "="} ${NUMH(R.v1s)}${f.approx ? "…" : ""}, then ${NUMH(dS(R.full))}${f.approx ? "…" : ""}. ${nm} rounded early, and the error grew in the next step.` };
  }
  /* ---------- H: spot the mistake ---------- */
  function wMis(level, i, o, used){
    const kinds = level === "sweet" ? ["trunc", "stages"] : ["stages", "zeros", "trail", "trunc"];
    const kind = kinds[(i + MSEED) % kinds.length], nm = pick(["Sam", "Mia", "Leo", "Ali", "Ivy", "Max"]);
    const A = "Spot the mistake: what went wrong? Then give the right answer.";
    if(kind === "stages"){ const a = rnd(1, 9), b = rnd(0, 8), c = rnd(5, 9), x = D(`${a}.${b}4${c}`);
      return { ask:A, body:WORKW(nm, [{ h:`Round ${NUMH(x)} to 1 decimal place:` }, { h:`${NUMH(x)} ≈ ${a}.${b}5 ≈ ${a}.${b + 1}`, bad:true }]), ans:MIS_ANS,
        key:`${NUMH(x)} ≈ ${a}.${b}`, why:`${nm} rounded twice. Round once, from the original: the next digit is 4, before halfway.` }; }
    if(kind === "zeros"){ const d1 = rnd(1, 8), d2 = rnd(1, 9), d3 = rnd(1, 9), x = D(`0.0${d1}${d2}${d3}`), r = roundAt(x, -3), w = roundAt(x, -2);
      return { ask:A, body:WORKW(nm, [{ h:`Round ${NUMH(x)} to 2 significant figures:` }, { h:`${NUMH(x)} ≈ ${NUMH(fx(w, 2))}`, bad:true }]), ans:MIS_ANS,
        key:`${NUMH(x)} ≈ ${NUMH(fx(r, 3))}`, why:`The zero in front isn't significant: start at the ${d1}.` }; }
    if(kind === "trail"){ const a = rnd(1, 9), b = rnd(1, 9), u = pick(["m", "kg", "L"]);
      return { ask:A, body:WORKW(nm, [{ h:`${NUMH(`${a}.${b}0`)} ${u} has 2 significant figures, because a 0 at the end doesn't count.`, bad:true }]), ans:MIS_ANS,
        key:`3 significant figures`, why:`A 0 at the end, after the point, is significant: it shows it was measured to 2 decimal places.` }; }
    const a = rnd(1, 9), b = rnd(1, 8), c = rnd(5, 9), x = D(`${a}.${b}${c}`);
    return { ask:A, body:WORKW(nm, [{ h:`Round ${NUMH(x)} to 1 decimal place:` }, { h:`${NUMH(x)} ≈ ${a}.${b}`, bad:true }]), ans:MIS_ANS,
      key:`${NUMH(x)} ≈ ${a}.${b + 1}`, why:`${nm} cut the digits off (truncated). The next digit is ${c}, 5 or more: round up.` };
  }
  /* ---------- I: fluency ---------- */
  function wFlu(level, i, o, used){
    if(i % 2 === 0){ const q = fresh(used, keyOf, () => gen(RS, 1, pick(level === "sweet" ? ["whole", "nearest"] : ["dp", "whole", "carry"]))); const R = RS.derive(q);
      return { q, cc:"flu", ask:"", body:`<span class="fluE">${NUMH(q.x)} <span class="un">(${q.k > 0 ? "nearest " + RS.PLACES[q.k].replace(/s$/, "") : q.k === 0 ? "whole" : -q.k + " d.p."})</span> ≈</span>`, ans:() => `<div class="mrow ind"><span class="ln"></span></div>`, key:NUMH(R.rs) }; }
    const q = fresh(used, keyOf, () => gen(RS, 2, pick(["big", "small"]), q => q.n <= 3)); const R = RS.derive(q);
    return { q, cc:"flu", ask:"", body:`<span class="fluE">${NUMH(q.x)} <span class="un">(${q.n} s.f.)</span> ≈</span>`, ans:() => `<div class="mrow ind"><span class="ln"></span></div>`, key:NUMH(R.rs) };
  }

  /* =====================================================================
     THE PAGE
     ===================================================================== */
  const mk = fn => (level, i, n, opts, used) => fn(level, i, opts, used);
  const two = o => o.density === "roomy" ? 1 : 2;
  const full = () => 1;
  const TYPES = [
    { k:"A", col:"#1d4ed8", bg:"#eff6ff", n:2, title:"The nearer mark",
      desc:"A number line zoomed in to the level of accuracy, with the number on it: which mark is it nearer? Sweet prints halfway; the key marks it and draws the arrow.",
      ex:() => `${NUMH(D("7546"))} ≈ ${NUMH(D("7500"))}`, head:() => "Rounding finds the nearer mark.", cols:full, make:mk(wMark), card },
    { k:"B", col:"#0891b2", bg:"#ecfeff", n:4, title:"Round to a level of accuracy",
      desc:"The nearest 10, 100 or whole number (Sweet), decimal places and real measurements (Mild), numbers that carry and exactly halfway (Medium, Spicy).",
      ex:() => `${NUMH(D("9.97"))} ≈ ${NUMH("10.0")}`, head:() => "Round to the level of accuracy: the digits you write show it.", cols:two, make:mk(wLevel), card },
    { k:"C", col:"#7c3aed", bg:"#faf5ff", n:3, title:"Count the significant figures",
      desc:"Digit tiles to shade at Sweet and Mild: zeros in front (not significant), zeros in between (significant), zeros at the end after the point (significant).",
      ex:() => `${NUMH("0.0405")}: 3`, head:() => "Count the significant figures: start at the first digit that isn't 0.", cols:two, make:mk(wCount), card },
    { k:"D", col:"#c2410c", bg:"#fff7ed", n:4, title:"Round to significant figures",
      desc:"Whole numbers to 1 or 2 significant figures (Sweet), small decimals (Mild), every kind of zero (Medium), and the answer in scientific notation (Spicy).",
      ex:() => `${NUMH(D("0.004762"))} ≈ ${NUMH("0.0048")}`, head:() => "Round to significant figures: find the place of the last one, then round.", cols:two, make:mk(wSig), card },
    { k:"E", col:"#0f766e", bg:"#f0fdfa", n:1, title:"One measurement, three units",
      desc:"The same measurement in km, m and mm (or kg, g, mg): the zeros move, the significant figures stay.",
      ex:() => `${NUMH("0.0034")} km = ${NUMH("3.4")} m`, head:() => "One measurement, three units.", cols:full, make:mk(wUnits), card },
    { k:"F", col:"#334155", bg:"#f8fafc", n:1, title:"Truncate or round",
      desc:"A table of three numbers to truncate (cut off) and round, and when the two answers differ.",
      ex:() => `${NUMH("8.47")}: ${NUMH("8.4")} or ${NUMH("8.5")}`, head:() => "Truncate or round.", cols:full, make:mk(wTrunc), card:(q0, n, o, key) => card(key ? Object.assign({}, q0, { body:q0.bodyKey }) : q0, n, o, key) },
    { k:"G", col:"#15803d", bg:"#f0fdf4", n:1, title:"Round now, or at the end?",
      desc:"Carpet, petrol, the equator, a sprinter, a pool: someone rounded part way through; keep every digit and see how far out they are. Calculator allowed.",
      ex:() => `3.46 × 2.78 × $47.95`, head:() => "Round now, or at the end? Keep every digit until the answer.", cols:two, make:mk(wEarly), card },
    { k:"H", col:"#dc2626", bg:"#fef2f2", n:2, title:"Spot the mistake",
      desc:"Truncating instead of rounding, rounding in stages (Sweet); a zero in front counted, a 0 at the end ignored (Mild and up).",
      ex:() => `${NUMH("3.47")} ≈ ${NUMH("3.4")}?`, head:() => "Spot the mistake: what went wrong? Then give the right answer.", cols:two, make:mk(wMis), card },
    { k:"I", col:"#334155", bg:"#f8fafc", n:12, off:true, tag:"extra", tagCls:"extra", title:"Fluency",
      desc:"Round to the level given, answer only. Good as a warm-up page on its own.",
      ex:() => `${NUMH("6.385")} (2 d.p.) ≈ ____`, head:() => "Fluency.", cols:o => o.density === "roomy" ? 1 : 2, make:mk(wFlu), card }
  ];
  function example(){
    const R = RS.rounding(D("7546"), 2);
    const W = t => `<span class="w">${t}</span>`;
    return `<div class="exStrip"><div class="exFig">${nlSVG(R, { key:true })}</div><div class="exBody"><div class="exHead">Worked example — <span style="text-transform:none;letter-spacing:0">round 7546 to the nearest hundred</span></div>`
      + `<div class="exLine"><span class="k">THE MARKS</span>${W("7546 is between")} ${NUMH(D("7500"))} ${W("and")} ${NUMH(D("7600"))}</div>`
      + `<div class="exLine"><span class="k">HALFWAY</span>${NUMH(D("7550"))}&ensp;${W("7546 hasn't reached it, so it is nearer 7500")}</div>`
      + `<div class="exLine"><span class="k">ROUNDED</span>${NUMH(D("7546"))} ≈ ${NUMH(D("7500"))}&ensp;${W("(the digit rule agrees: the next digit, 4, is less than 5)")}</div></div></div>`;
  }
  const LV_ = [
    { k:"sweet",  name:"Sweet",  ex:"nearest 10, 100, whole", cls:"sweet",  col:"#16a34a" },
    { k:"mild",   name:"Mild",   ex:"1–2 d.p., 0 at the end", cls:"mild",   col:"#d97706" },
    { k:"medium", name:"Medium", ex:"carry, halfway, sig figs", cls:"medium", col:"#ea580c" },
    { k:"spicy",  name:"Spicy",  ex:"scientific notation, early", cls:"spicy",  col:"#dc2626" }
  ];
  startPage({ title:"Rounding and Significant Figures", paper:"Numbers of Any Magnitude: Rounding and Significant Figures", code:"Stage 5 · MA5-MAG-C-01",
    types:TYPES, levels:LV_, example,
    yourTurn:n => [
      `Find a number that rounds to 4.5 to 1 decimal place, and to 5 to the nearest whole number. Can you find one that rounds to 4.5 and to 4?`,
      `Why does 2.50 have three significant figures but 250 might have two? Explain.`,
      `Make up a "spot the mistake" question about rounding for a partner, with the answer.`,
      `Write a number with exactly three significant figures that has two zeros in it.`,
      `When would you truncate instead of round? Give an example from real life.`
    ][n % 5],
    api:{ wMark, wLevel, wCount, wSig, wUnits, wTrunc, wEarly, wMis, wFlu, nlSVG, tilesSVG } });
