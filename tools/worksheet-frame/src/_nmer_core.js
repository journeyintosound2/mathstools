  /* =====================================================================
     NUMBERS OF ANY MAGNITUDE: ABSOLUTE AND PERCENTAGE ERROR — THE WORKSHEET'S BANK (built file: do not edit)
     Written by tools/magnitude-quiz/build.py: the teaching tool's maths and state, cut from its tool-shell
     source and wrapped as ENG.err, then ws/common.js and ws/err.js (the paper's own makers and pictures).
     Change the tool's maths or the ws files, then re-run build.py and tools/worksheet-frame/rebuild.py.
     ===================================================================== */
  const HOOK = { $:() => null, hide:(k, s) => s };
  const ENG = {};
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
  return {
      get $(){ return $; },
      get CMP(){ return CMP; },
      get D(){ return D; },
      get DEFQ(){ return DEFQ; },
      get END(){ return END; },
      get GIVEN(){ return GIVEN; },
      get GROUP(){ return GROUP; },
      get HALF(){ return HALF; },
      get HIDE(){ return HIDE; },
      get INST(){ return INST; },
      get KINDS(){ return KINDS; },
      get MINUS(){ return MINUS; },
      get MUL(){ return MUL; },
      get N(){ return N; },
      get NB(){ return NB; },
      get NU(){ return NU; },
      get NUM(){ return NUM; },
      get ORD(){ return ORD; },
      get P10N(){ return P10N; },
      get PLACE(){ return PLACE; },
      get PLACES(){ return PLACES; },
      get S(){ return S; },
      get SUP(){ return SUP; },
      get UN(){ return UN; },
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
      get divX(){ return divX; },
      get dpOf(){ return dpOf; },
      get ease(){ return ease; },
      get endOf(){ return endOf; },
      get errOf(){ return errOf; },
      get fixStr(){ return fixStr; },
      get fmtU(){ return fmtU; },
      get frontNum(){ return frontNum; },
      get frontS(){ return frontS; },
      get fu(){ return fu; },
      get half(){ return half; },
      get isHalf(){ return isHalf; },
      get isZ(){ return isZ; },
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
      get parseNum(){ return parseNum; },
      get pctOf(){ return pctOf; },
      get pick(){ return pick; },
      get placeOf(){ return placeOf; },
      get pow10(){ return pow10; },
      get precOf(){ return precOf; },
      get qSig(){ return qSig; },
      get readingOn(){ return readingOn; },
      get reduceMotion(){ return reduceMotion; },
      get rnd(){ return rnd; },
      get roundAt(){ return roundAt; },
      get roundSig(){ return roundSig; },
      get sameD(){ return sameD; },
      get save(){ return save; },
      get sciOf(){ return sciOf; },
      get seg(){ return seg; },
      get setTab(){ return setTab; },
      get shuffle(){ return shuffle; },
      get sigs(){ return sigs; },
      get subD(){ return subD; },
      get toF(){ return toF; },
      get truncAt(){ return truncAt; },
      get unitOf(){ return unitOf; },
      get unitWord(){ return unitWord; },
      get word(){ return word; }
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
     ABSOLUTE AND PERCENTAGE ERROR — the paper's makers and pictures (ws/err.js)
     ===================================================================== */
  const ER = ENG.err;
  const keyOf = q => JSON.stringify(q, (k, v) => v && v.d != null && v.e != null ? decStr(v, false) : v);
  const noun = I => I.short.replace(/^(a|an) /, "");
  const half = p => mulD(p, D("0.5"));
  const pctS = P => `${P.exact ? "=" : "≈"} ${NUMH(P.s)}%`;
  const UV = (x, u) => `${NUMH(x)}${u === "°C" ? "" : " "}${u}`;
  const theThing = t => /^(the|a|an|some) /.test(t) ? t : "the " + t;
  const pctAsk = P => P.exact ? "" : isZ(roundAt(P.x, -2)) ? " Give it to 2 significant figures." : " Give it to 2 decimal places.";

  /* ---------- the instrument, zoomed in between two numbered marks (mm) ---------- */
  function instSVG(q, R, o){
    o = o || {};
    const I = R.I;
    if(I.type === "digital"){
      const txt = fixStr(q.r, I.dp, false), W = 46, H = 18;
      return `<svg class="pic dg" width="${W}mm" height="${H}mm" viewBox="0 0 ${W} ${H}"><rect x="1" y="1" width="${W - 2}" height="${H - 2}" rx="2.4" fill="#1e293b"/><rect x="4" y="4" width="${W - 8}" height="${H - 8}" rx="1.2" fill="#dcfce7"/>`
        + `<text x="${W - 8}" y="${H - 6.2}" text-anchor="end" font-size="7.4" font-family="ui-monospace,Menlo,Consolas,monospace" font-weight="700" fill="#14532d">${txt}</text><text class="svL" x="${W - 6.6}" y="${H - 6.2}" font-size="2.6" fill="#14532d">${I.u}</text></svg>`;
    }
    const lab = D(I.lab), A = R.labA, B = R.labB, p = R.p, n = I.div;
    const vert = I.type === "thermo" || I.type === "cyl";
    const len = vert ? (o.small ? 34 : 44) : 66, pad = 6;
    const pos = v => pad + (toF(subD(v, A)) / toF(lab)) * len;
    const uLab = x => fixStr(x, Math.max(0, -x.e) > 3 ? 0 : (x.e < 0 ? -x.e : 0));
    const P = pos(q.r);
    let s = "";
    if(!vert){
      const W = len + 2 * pad, H = o.key ? 31 : 27, y = 12;
      s = `<svg class="pic in" width="${W}mm" height="${H}mm" viewBox="0 0 ${W} ${H}">`;
      if(I.type === "ruler") s += `<rect x="1" y="${y - 6}" width="${W - 2}" height="12" rx="1" fill="#fef3c7" stroke="#b45309" stroke-width=".3"/><rect x="1" y="${y + 7.4}" width="${Math.max(2, P - 1)}" height="3.6" rx=".8" fill="#fb923c" stroke="#c2410c" stroke-width=".3"/><line x1="${P}" y1="${y - 6}" x2="${P}" y2="${y + 11}" stroke="#c2410c" stroke-width=".3" stroke-dasharray=".8 .6"/>`;
      else s += `<rect x="1" y="${y - 6}" width="${W - 2}" height="12" rx="2" fill="#f8fafc" stroke="#334155" stroke-width=".3"/>`;
      for(let i = 0; i <= n; i++){ const x = pad + i * len / n, big = i === 0 || i === n, mid = n % 2 === 0 && i === n / 2;
        s += `<line x1="${x}" y1="${y - 6}" x2="${x}" y2="${y - 6 + (big ? 5.2 : mid ? 3.8 : 2.6)}" stroke="#0f172a" stroke-width="${big ? .4 : .25}"/>`; }
      s += `<text class="svT" x="${pad}" y="${y + 3.2}" text-anchor="middle" font-size="3.4" fill="#0f172a">${uLab(A)}</text><text class="svT" x="${pad + len}" y="${y + 3.2}" text-anchor="middle" font-size="3.4" fill="#0f172a">${uLab(B)}</text>`;
      s += `<text class="svL" x="${W - 1}" y="${y - 7.2}" text-anchor="end" font-size="2.6" fill="#64748b">${I.u}</text>`;
      if(I.type === "scale") s += `<path d="M${P} ${y - 6.2} l-1.6 -2.6 h3.2 z" fill="#dc2626"/><line x1="${P}" y1="${y - 6}" x2="${P}" y2="${y + 1}" stroke="#dc2626" stroke-width=".45"/>`;
      if(o.key){ const a = half(p), x0 = pos(subD(q.r, a)), x1 = pos(addD(q.r, a)), yy = H - 4;
        s += `<rect x="${x0}" y="${y - 6}" width="${x1 - x0}" height="12" fill="#22c55e" fill-opacity=".22"/><path d="M${x0} ${yy} H${x1}" stroke="#15803d" stroke-width=".45"/><path d="M${x0} ${yy - 1} v2 M${x1} ${yy - 1} v2" stroke="#15803d" stroke-width=".45"/>`
          + `<text class="svL" x="${P}" y="${yy + 3.4}" text-anchor="middle" font-size="2.3" fill="#15803d">${dS(q.r)} ± ${dS(a)}</text>`; }
      return s + `</svg>`;
    }
    const W = o.key ? 40 : 30, H = len + 2 * pad, x = 12, w = 8;
    const Y = v => H - pos(v);
    s = `<svg class="pic in" width="${W}mm" height="${H}mm" viewBox="0 0 ${W} ${H}">`;
    if(I.type === "thermo") s += `<rect x="${x}" y="1" width="${w}" height="${H - 2}" rx="${w / 2}" fill="#fff" stroke="#334155" stroke-width=".35"/><rect x="${x + w * .3}" y="${Y(q.r)}" width="${w * .4}" height="${H - 1 - Y(q.r)}" fill="#dc2626"/>`;
    else s += `<path d="M${x} 1 V${H - 1} H${x + w} V1" fill="#fff" stroke="#334155" stroke-width=".35"/><rect x="${x + .2}" y="${Y(q.r)}" width="${w - .4}" height="${H - 1.2 - Y(q.r)}" fill="#bfdbfe"/><path d="M${x + .2} ${Y(q.r) - .6} Q ${x + w / 2} ${Y(q.r) + .8} ${x + w - .2} ${Y(q.r) - .6}" fill="none" stroke="#1d4ed8" stroke-width=".35"/>`;
    for(let i = 0; i <= n; i++){ const yy = H - pad - i * len / n, big = i === 0 || i === n, mid = n % 2 === 0 && i === n / 2;
      s += `<line x1="${x}" y1="${yy}" x2="${x + (big ? 4.4 : mid ? 3.2 : 2.2)}" y2="${yy}" stroke="#0f172a" stroke-width="${big ? .4 : .25}"/>`; }
    s += `<text class="svT" x="${x - 1.4}" y="${H - pad + 1.2}" text-anchor="end" font-size="3.4" fill="#0f172a">${uLab(A)}</text><text class="svT" x="${x - 1.4}" y="${pad + 1.2}" text-anchor="end" font-size="3.4" fill="#0f172a">${uLab(B)}</text>`;
    s += `<text class="svL" x="${x + w + 1.2}" y="${pad - 2}" font-size="2.4" fill="#64748b">${I.u}</text>`;
    if(o.key){ const a = half(p), y0 = Y(addD(q.r, a)), y1 = Y(subD(q.r, a)), xx = x + w + 2.4;
      s += `<rect x="${x}" y="${y0}" width="${w}" height="${y1 - y0}" fill="#22c55e" fill-opacity=".25"/><path d="M${xx} ${y0} V${y1} M${xx - 1} ${y0} h2 M${xx - 1} ${y1} h2" stroke="#15803d" stroke-width=".45"/>`
        + `<text class="svL" x="${xx + 1.4}" y="${(y0 + y1) / 2 + 1}" font-size="2.3" fill="#15803d">± ${dS(a)}</text>`; }
    return s + `</svg>`;
  }
  /* ---------- percentage error as a double number line (mm) ---------- */
  function pctSVG(r, a, u, o){
    o = o || {};
    const W = 74, H = 22, x0 = 6, x1 = W - 8, y1 = 7, y2 = 16;
    const fr = Math.max(.07, Math.min(.3, toF(a) / toF(r) * 6)), xa = x0 + fr * (x1 - x0);
    let s = `<svg class="pic pc" width="${W}mm" height="${H}mm" viewBox="0 0 ${W} ${H}">`;
    s += `<line x1="${x0}" y1="${y1}" x2="${x1}" y2="${y1}" stroke="#1d4ed8" stroke-width=".45"/><line x1="${x0}" y1="${y2}" x2="${x1}" y2="${y2}" stroke="#c2410c" stroke-width=".45"/>`;
    [[x0, "0", "0%"], [x1, `${dS(r)} ${u}`, "100%"]].forEach(([x, t, b]) => { s += `<line x1="${x}" y1="${y1 - 1.6}" x2="${x}" y2="${y2 + 1.6}" stroke="#94a3b8" stroke-width=".25" stroke-dasharray=".8 .6"/><text class="svT" x="${x}" y="${y1 - 2.2}" text-anchor="middle" font-size="2.9" fill="#1d4ed8">${t}</text><text class="svT" x="${x}" y="${y2 + 4}" text-anchor="middle" font-size="2.9" fill="#c2410c">${b}</text>`; });
    s += `<rect x="${x0}" y="${y1 - 1.1}" width="${xa - x0}" height="2.2" fill="#22c55e" fill-opacity=".45"/><line x1="${xa}" y1="${y1 - 1.6}" x2="${xa}" y2="${y2 + 1.6}" stroke="#15803d" stroke-width=".3"/>`;
    s += `<text class="svT" x="${xa + 1}" y="${y1 + 3.6}" font-size="2.7" fill="#15803d">${dS(a)} ${u}</text><text class="svT" x="${xa + 1}" y="${y2 - 1.4}" font-size="2.7" fill="#15803d">${o.key ? o.key : "?"}%</text>`;
    return s + `</svg>`;
  }

  /* ---------- A: read the scale ---------- */
  function wRead(level, i, o, used){
    const kind = level === "sweet" ? pick(["ruler", "cyl"]) : level === "mild" ? pick(["thermo", "scale", "cyl", "ruler"]) : pick(["thermo", "scale", "cyl", "ruler", "digital"]);
    const q = fresh(used, keyOf, () => gen(ER, 1, kind, (q, R) => R.dig || (!sameD(q.r, R.labA) && !sameD(q.r, R.labB))));
    const R = ER.derive(q), I = R.I, dig = I.type === "digital";
    if(dig) return { q, side:true, cc:"rd", ask:`${cap(I.name)} shows this. What is its precision?`, fig:instSVG(q, R),
      ans:() => NUMB("Precision:", I.u), key:`Precision ${UV(R.p, I.u)}`, why:`The last digit is in the ${R.p.e < 0 ? ER.PLACES[R.p.e] : "ones"} place, so the display goes up in steps of ${NUMH(R.p)} ${I.u}.` };
    const spaces = I.div, nDiv = Math.round(toF(subD(q.r, R.labA)) / toF(R.p));
    return { q, side:true, cc:"rd", ask:`${cap(I.short)}, zoomed in between two numbered marks. Count the spaces: what is its precision (one small division), and what does it read?`, fig:instSVG(q, R), figKey:instSVG(q, R),
      ans:Lv => (Lv === 0 ? LINE("Spaces:") : "") + NUMB("Precision:", I.u) + NUMB("Reading:", I.u),
      key:`Precision ${UV(R.p, I.u)}; reading ${UV(q.r, I.u)}`, why:`${dS(D(I.lab))} ÷ ${spaces} spaces = ${UV(R.p, I.u)}; ${nDiv} division${nDiv === 1 ? "" : "s"} past ${dS(R.labA)}.` };
  }
  /* ---------- B: absolute error and the limits ---------- */
  function wAbs(level, i, o, used){
    const pic = level === "sweet" || level === "mild";
    const kind = level === "sweet" ? pick(["ruler", "cyl", "scale"]) : level === "mild" ? pick(["thermo", "digital", "cyl", "ruler"]) : pick(["thermo", "scale", "cyl", "ruler", "digital"]);
    const q = fresh(used, keyOf, () => gen(ER, 2, kind));
    const R = ER.derive(q), I = R.I, dig = I.type === "digital";
    const say = dig ? `${cap(I.name)} shows ${CALCH(fixStr(q.r, I.dp, false))} ${I.u}.` : pic ? `${cap(I.short)} reads ${NUMH(q.r)}${UN(I.u)}.` : `${cap(I.name)} reads ${NUMH(q.r)}${UN(I.u)}.`;
    return { q, side:pic && !dig, cc:"ab", ask:`${say} What is the absolute error? Between which two values is the true ${dig || !pic ? "value" : "value"}?`,
      fig:pic && !dig ? instSVG(q, R) : null, figKey:pic && !dig ? instSVG(q, R, { key:true }) : null,
      ans:Lv => (Lv === 0 ? NUMB("Precision:", I.u) + `<div class="ptAns ind"><span class="wd">Absolute error:</span><span class="mpre">½ ×</span>${BX("")}<span class="mpre">=</span>${BX("")}</div>` : NUMB("Absolute error:", I.u))
        + `<div class="ptAns ind"><span class="wd">Between</span>${BX("w")}<span class="wd">and</span>${BX("w")}<span class="un">${I.u}</span></div>`,
      key:`± ${UV(R.a, I.u)}: between ${NUMH(R.lo)} and ${UV(R.hi, I.u)}`, why:`Precision ${UV(R.p, I.u)}; the true value is within half a division: ½ × ${NUMH(R.p)} = ${NUMH(R.a)}.` };
  }
  /* ---------- C: percentage error ---------- */
  function wPct(level, i, o, used){
    const kind = level === "sweet" ? "one" : level === "mild" ? pick(["one", "given"]) : "given";
    const q = fresh(used, keyOf, () => gen(ER, 3, kind, (q, R) => (level === "sweet" || level === "mild" ? R.pct.exact : true) && !isZ(R.pct.v) && (level === "sweet" ? R.I && R.I.type !== "digital" : true)));
    const R = ER.derive(q), P = R.pct;
    let ask, u;
    if(kind === "given"){ const g = R.g; u = g.u; ask = `${g.what} is ${NUMH(q.r)}${UN(u)}, measured to the nearest ${NUMH(q.p)}${UN(u)}. What is the percentage error?`; }
    else { const I = R.I; u = I.u; ask = `${cap(I.name)} measures ${theThing(q.thing)} as ${NUMH(q.r)}${UN(u)}. What is the percentage error?`; }
    const pic = level === "sweet";
    return { q, side:pic, cc:"pc", ask:ask + pctAsk(P), fig:pic ? pctSVG(q.r, R.a, u) : null, figKey:pic ? pctSVG(q.r, R.a, u, { key:P.s }) : null,
      ans:Lv => (Lv <= 1 ? NUMB("Absolute error:", u) + `<div class="ptAns ind">${BX("")}<span class="tx">÷</span>${BX("")}<span class="tx">× 100% =</span>${BX("w")}<span class="un">%</span></div>` : wls(1) + LINE("Percentage error:", `<span class="un">%</span>`)),
      key:`${NUMH(R.a)} ÷ ${NUMH(q.r)} × 100% ${pctS(P)}`, why:`Absolute error = ½ × ${NUMH(R.p)} = ${UV(R.a, u)}: the error as a part of the measurement.` };
  }
  /* ---------- D: which is more accurate? ---------- */
  function wCmp(level, i, o, used){
    const q = fresh(used, keyOf, () => gen(ER, 3, "compare", (q, R) => R.A.pct.s !== R.B.pct.s));
    const R = ER.derive(q), c = R.c;
    const A = c.a.name.replace(/^the /, ""), B = c.b.name.replace(/^the /, "");
    const tb = key => `<table class="nmT"><tr><th></th><th>Measurement</th><th>Absolute error</th><th>Percentage error</th></tr>`
      + [[A, R.A], [B, R.B]].map(([nm, X]) => `<tr><td style="font-family:var(--uiFont);font-size:.74em;font-weight:850">${cap(nm)}</td><td>${NUMH(X.r)}${UN(c.u)}</td><td${key ? ' class="k"' : ""}>${key ? NUMH(X.a) : ""}</td><td${key ? ' class="k"' : ""}>${key ? `${X.pct.exact ? "" : "≈ "}${X.pct.s}%` : ""}</td></tr>`).join("") + `</table>`;
    const good = R.better === "A" ? A : B;
    return { q, cc:"cm", ask:`${c.t} Which measurement is more accurate? Fill in the table${R.A.pct.exact && R.B.pct.exact ? "" : " (percentages to 2 decimal places)"}.`,
      body:tb(false), bodyKey:tb(true), ans:() => LINE("More accurate:"),
      key:`The ${good}`, why:`The smaller percentage error is more accurate.${!c.a.p && !c.b.p ? " The same absolute error is a smaller part of a bigger measurement." : ""}` };
  }
  /* ---------- E: which is more precise? ---------- */
  function wPrec(level, i, o, used){
    const [a, b] = fresh(used, x => x.join(), () => pick([["k5", "k20"], ["mm", "half"], ["c2", "c10"], ["t1", "t2"], ["c10", "jug"], ["half", "metre"]]));
    const IA = ER.INST[a], IB = ER.INST[b], pa = ER.precOf(IA), pb = ER.precOf(IB);
    const first = Math.random() < .5;
    const X = first ? IA : IB, Y = first ? IB : IA;
    return { cc:"pr", ask:`Which is more precise: ${X.name}, or ${Y.name}? Give the precision of each.`,
      ans:() => `<div class="ptAns ind"><span class="wd">Precisions:</span>${BX("w")}<span class="un">${X.u}</span><span class="wd">and</span>${BX("w")}<span class="un">${Y.u}</span></div>` + LINE("More precise:"),
      key:`${NUMH(ER.precOf(X))} ${X.u} and ${NUMH(ER.precOf(Y))} ${Y.u}: ${(cmpD(pa, pb) <= 0 ? IA : IB).name} is more precise`, why:`The smaller the smallest division, the more precise.` };
  }
  /* ---------- F: work backwards ---------- */
  function wBackE(level, i, o, used){
    const v = level === "sweet" || level === "mild" ? "prec" : level === "medium" ? pick(["prec", "meas"]) : pick(["meas", "short"]);
    if(v === "prec"){
      const [u, ps] = pick([["m", ["0.1", "0.01"]], ["kg", ["0.1", "0.5"]], ["L", ["0.05", "0.1"]], ["s", ["0.01", "0.1"]]]), p = D(pick(ps)), a = half(p), r = mulD(p, D(String(rnd(25, 180))));
      return { cc:"bk", ask:`A measurement is written as ${NUMH(r)}${UN(u)} ± ${NUMH(a)}${UN(u)}. What is the precision of the instrument? Between which two values is the true value?`,
        ans:() => NUMB("Precision:", u) + `<div class="ptAns ind"><span class="wd">Between</span>${BX("w")}<span class="wd">and</span>${BX("w")}<span class="un">${u}</span></div>`,
        key:`Precision ${NUMH(p)} ${u}; between ${NUMH(subD(r, a))} and ${NUMH(addD(r, a))} ${u}`, why:`± ${NUMH(a)} is half the precision: 2 × ${NUMH(a)} = ${NUMH(p)}.` };
    }
    if(v === "meas"){
      for(let t = 0; t < 60; t++){
        const a = D(pick(["0.5", "0.05", "5", "0.25", "0.1", "2.5"])), pc = D(pick(["1", "2", "4", "5", "10", "0.5", "2.5", "0.2"]));
        const r = divD(mulD(a, D("100")), pc, 10);
        if(!r.exact || sigs(r.x) > 3 || toF(r.x) > 5000) continue;
        const u = pick(["kg", "m", "L"]);
        return { cc:"bk", ask:`A measurement has an absolute error of ${NUMH(a)}${UN(u)} and a percentage error of ${NUMH(pc)}%. What was the measurement?`,
          ans:Lv => wls(Lv <= 1 ? 1 : 2) + NUMB("Measurement:", u), key:`${NUMH(r.x)} ${u}`, why:`${NUMH(a)} is ${NUMH(pc)}% of it: 1% is ${NUMH(divD(a, pc, 10).x)}, so 100% is ${NUMH(r.x)}.` };
      }
    }
    const [lbl, p, u] = pick([["a ruler marked in millimetres", "1", "mm"], ["a kitchen scale marked every 5 g", "5", "g"], ["a measuring cylinder marked every 2 mL", "2", "mL"], ["a stopwatch that shows hundredths of a second", "0.01", "s"]]);
    const pc = D(pick(["1", "2", "0.5"])), a = half(D(p)), r = divD(mulD(a, D("100")), pc, 10).x;
    return { cc:"bk", ask:`You measure with ${lbl}. What is the smallest measurement that has a percentage error of ${NUMH(pc)}% or less?`,
      ans:Lv => wls(Lv <= 1 ? 1 : 2) + NUMB("Smallest measurement:", u), key:`${NUMH(r)} ${u}`, why:`Absolute error ${NUMH(a)} ${u}; ${NUMH(a)} ÷ ${NUMH(pc)} × 100 = ${NUMH(r)}. Anything longer has a smaller percentage error.` };
  }
  /* ---------- G: spot the mistake ---------- */
  function wMisE(level, i, o, used){
    const kinds = level === "sweet" || level === "mild" ? ["half", "gap"] : ["half", "gap", "div", "pct"];
    const kind = kinds[(i + MSEED) % kinds.length], nm = pick(["Ella", "Noah", "Kai", "Zoe", "Jack", "Ruby"]);
    const A = "Spot the mistake: what went wrong? Then give the right answer.";
    if(kind === "half"){ const I = ER.INST[pick(["jug", "c2", "k20", "bath", "t2"])], p = ER.precOf(I);
      return { ask:A, body:WORKW(nm, [{ h:`${cap(I.name)}: precision ${NUMH(p)} ${I.u},` }, { h:`so the absolute error is ${NUMH(p)} ${I.u}.`, bad:true }]), ans:MIS_ANS,
        key:`± ${NUMH(half(p))} ${I.u}`, why:`The absolute error is half the precision: the true value is within half a division.` }; }
    if(kind === "gap"){ const I = ER.INST[pick(["mm", "k5", "c10", "t1", "metre"])], p = ER.precOf(I);
      return { ask:A, body:WORKW(nm, [{ h:`${cap(I.short)} is numbered every ${I.lab} ${I.u}, with ${wordN(I.div)} spaces between the numbers.` }, { h:`Its precision is ${I.lab} ${I.u}.`, bad:true }]), ans:MIS_ANS,
        key:`${NUMH(p)} ${I.u}`, why:`The precision is the smallest division: ${I.lab} ÷ ${I.div} = ${NUMH(p)}.` }; }
    const q = gen(ER, 3, "given", (q, R) => !isZ(R.pct.v)), R = ER.derive(q), u = R.g.u;
    if(kind === "div"){ const w = divD(mulD(q.r, D("100")), R.a, 6).x;
      return { ask:A, body:WORKW(nm, [{ h:`${NUMH(q.r)} ${u}, to the nearest ${NUMH(q.p)} ${u}:` }, { h:`${NUMH(q.r)} ÷ ${NUMH(R.a)} × 100% = ${NUMH(roundSig(w, 4))}%`, bad:true }]), ans:MIS_ANS,
        key:`${NUMH(R.a)} ÷ ${NUMH(q.r)} × 100% ${pctS(R.pct)}`, why:`Divided the wrong way: the error is a small part of the measurement.` }; }
    const w = ER.pctOf(q.p, q.r);
    return { ask:A, body:WORKW(nm, [{ h:`${NUMH(q.r)} ${u}, to the nearest ${NUMH(q.p)} ${u}:` }, { h:`${NUMH(q.p)} ÷ ${NUMH(q.r)} × 100% ${w.exact ? "=" : "≈"} ${NUMH(w.s)}%`, bad:true }]), ans:MIS_ANS,
      key:`${NUMH(R.a)} ÷ ${NUMH(q.r)} × 100% ${pctS(R.pct)}`, why:`Used the precision; the absolute error is half of it, ${NUMH(R.a)} ${u}.` };
  }
  /* ---------- H: fluency ---------- */
  function wFluE(level, i, o, used){
    const q = fresh(used, keyOf, () => gen(ER, 3, "given", (q, R) => level === "sweet" || level === "mild" ? R.pct.exact : true)), R = ER.derive(q), u = R.g.u;
    return { q, cc:"flu", ask:"", body:`<span class="fluE">${NUMH(q.r)}${UN(u)} <span class="un">(nearest ${dS(q.p)})</span>: between</span>`, ans:() => `<div class="mrow ind"><span class="ln"></span></div>`, key:`${NUMH(R.lo)} and ${NUMH(R.hi)} ${u}` };
  }

  /* =====================================================================
     THE PAGE
     ===================================================================== */
  const mk = fn => (level, i, n, opts, used) => fn(level, i, opts, used);
  const two = o => o.density === "roomy" ? 1 : 2;
  const full = () => 1;
  const withBody = (q0, n, o, key) => card(key && q0.bodyKey ? Object.assign({}, q0, { body:q0.bodyKey }) : q0, n, o, key);
  const TYPES = [
    { k:"A", col:"#0f766e", bg:"#f0fdfa", n:2, title:"Read the scale",
      desc:"A ruler, measuring cylinder, thermometer or scale zoomed in between two numbered marks: count the spaces for the precision, then read it. Digital displays from Medium.",
      ex:() => `10 mL ÷ 5 spaces = 2 mL`, head:() => "Read the scale: the precision is one small division.", cols:two, make:mk(wRead), card },
    { k:"B", col:"#1d4ed8", bg:"#eff6ff", n:3, title:"Absolute error and the limits",
      desc:"The true value is within half a division: the absolute error, then the two limits. The scale is printed at Sweet and Mild; instruments in words and digital displays after that.",
      ex:() => `${NUMH("22")} mL ± ${NUMH("1")} mL`, head:() => "Absolute error: half the precision, either side of the reading.", cols:two, make:mk(wAbs), card },
    { k:"C", col:"#c2410c", bg:"#fff7ed", n:3, title:"Percentage error",
      desc:"The absolute error as a percentage of the measurement. A double number line at Sweet; answers that come out exactly at Sweet and Mild, to 2 decimal places after that.",
      ex:() => `${NUMH("0.5")} ÷ ${NUMH("25")} × 100% = 2%`, head:() => "Percentage error: absolute error ÷ measurement × 100%.", cols:two, make:mk(wPct), card },
    { k:"D", col:"#7c3aed", bg:"#faf5ff", n:1, title:"Which is more accurate?",
      desc:"Two measurements in a table: the absolute and percentage errors, then the more accurate one (the smaller percentage error).",
      ex:() => `a paperclip or a desk`, head:() => "Which is more accurate? The smaller percentage error.", cols:full, make:mk(wCmp), card:withBody },
    { k:"E", col:"#334155", bg:"#f8fafc", n:1, title:"Which is more precise?",
      desc:"Two instruments: the precision of each, and which is more precise (the smaller division).",
      ex:() => `1 mm or 5 mm`, head:() => "Which is more precise? The smaller division.", cols:two, make:mk(wPrec), card },
    { k:"F", col:"#0e7490", bg:"#ecfeff", n:2, title:"Work backwards",
      desc:"The precision from ± (Sweet, Mild), the measurement from its percentage error (Medium), the shortest length for 1% or less (Spicy).",
      ex:() => `± ${NUMH("0.05")} → precision ${NUMH("0.1")}`, head:() => "Work backwards.", cols:two, make:mk(wBackE), card },
    { k:"G", col:"#dc2626", bg:"#fef2f2", n:2, title:"Spot the mistake",
      desc:"A whole division as the error, the gap between the numbers as the precision (Sweet, Mild); dividing the wrong way, using the precision in the percentage (Medium, Spicy).",
      ex:() => `precision 2 mL, so ± 2 mL?`, head:() => "Spot the mistake: what went wrong? Then give the right answer.", cols:two, make:mk(wMisE), card },
    { k:"H", col:"#334155", bg:"#f8fafc", n:10, off:true, tag:"extra", tagCls:"extra", title:"Fluency",
      desc:"A measurement to the nearest something: write the two limits. Good as a warm-up page on its own.",
      ex:() => `${NUMH("4.6")} m (nearest 0.1): between ____`, head:() => "Fluency: the limits.", cols:o => o.density === "tight" ? 2 : 1, make:mk(wFluE), card }
  ];
  function example(){
    const q = { tab:2, kind:"cyl", inst:"c2", r:D("46"), t:46.3 }, R = ER.derive(q);
    const W = t => `<span class="w">${t}</span>`;
    return `<div class="exStrip"><div class="exFig">${instSVG(q, R, { key:true, small:true })}</div><div class="exBody"><div class="exHead">Worked example — <span style="text-transform:none;letter-spacing:0">a measuring cylinder reads 46 mL</span></div>`
      + `<div class="exLine"><span class="k">PRECISION</span>${W("numbered every 10 mL, 5 spaces between:")} 10 ÷ 5 = ${NUMH("2")} mL</div>`
      + `<div class="exLine"><span class="k">ABSOLUTE ERROR</span>${W("half a division:")} ½ × 2 = ${NUMH("1")} mL,&ensp;${W("so")} ${NUMH("46")} ± ${NUMH("1")} mL: ${W("between")} ${NUMH("45")} ${W("and")} ${NUMH("47")} mL</div>`
      + `<div class="exLine"><span class="k">PERCENTAGE ERROR</span>${NUMH("1")} ÷ ${NUMH("46")} × 100% ≈ ${NUMH("2.17")}%</div></div></div>`;
  }
  const LV_ = [
    { k:"sweet",  name:"Sweet",  ex:"rulers and cylinders", cls:"sweet",  col:"#16a34a" },
    { k:"mild",   name:"Mild",   ex:"thermometers, exact %", cls:"mild",   col:"#d97706" },
    { k:"medium", name:"Medium", ex:"in words, 2 d.p.", cls:"medium", col:"#ea580c" },
    { k:"spicy",  name:"Spicy",  ex:"backwards, compare", cls:"spicy",  col:"#dc2626" }
  ];
  startPage({ title:"Absolute and Percentage Error", paper:"Numbers of Any Magnitude: Absolute and Percentage Error", code:"Stage 5 · MA5-MAG-C-01",
    types:TYPES, levels:LV_, example,
    yourTurn:n => [
      `Measure something with a ruler. Write the measurement with its absolute error, and work out the percentage error.`,
      `Why does the same ruler give a smaller percentage error for a longer object? Give an example.`,
      `Make up a "spot the mistake" question about measurement error for a partner, with the answer.`,
      `A length is 50 cm ± 0.5 cm. Write two more measurements with the same percentage error.`,
      `Which would you rather use to weigh a letter: a kitchen scale marked every 5 g or bathroom scales? Explain with percentage error.`
    ][n % 5],
    api:{ wRead, wAbs, wPct, wCmp, wPrec, wBackE, wMisE, wFluE, instSVG, pctSVG } });
