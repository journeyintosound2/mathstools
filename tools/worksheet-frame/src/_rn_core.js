  /* =====================================================================
     REAL NUMBERS — THE WORKSHEET'S BANK (2026-12-12)
     The MATHS section below is the teaching tool's, copied verbatim from
     tools/tool-shell/src/real-numbers.html (short division, decimals as
     fractions, the squeeze, the numbers to sort): change the tool's maths,
     copy it here again. After it: the maths as HTML on paper, the pictures
     in mm (the remainder dial, the number line, the dot grid) and one maker
     for each section.
     ===================================================================== */
  const pick = a => a[Math.floor(Math.random() * a.length)];
  const rnd = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
  const WORD = ["no", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten", "eleven", "twelve"];
  const word = n => WORD[n] || String(n);
  const cap = s => s.charAt(0).toUpperCase() + s.slice(1);
  const listAnd = a => a.length <= 1 ? a.join("") : a.slice(0, -1).join(", ") + " and " + a[a.length - 1];
  const plural = (n, w) => n === 1 ? `one ${w}` : `${word(n)} ${w}s`;
  const shuffle = a => { const b = a.slice(); for(let i = b.length - 1; i > 0; i--){ const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };
  const wpick = list => { let t = 0; list.forEach(x => { t += x[1]; }); let r = Math.random() * t; for(const x of list){ r -= x[1]; if(r <= 0) return x[0]; } return list[list.length - 1][0]; };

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

  /* =====================================================================
     MATHS AS HTML, ON PAPER
     ===================================================================== */
  let OPTS = { rep:"dot", s4:false, work:["f2d", "d2f", "irr"], space:"fade" };
  const LV = l => `<i class="lv">${l}</i>`;
  const hf = (n, d, cls) => `<span class="fr${cls ? " " + cls : ""}"><span class="fn">${n}</span><span class="fd">${d}</span></span>`;
  const RAD = (x, idx) => `<span class="rad">${idx ? `<span class="rix">${idx}</span>` : ""}<svg class="rsv" viewBox="0 0 10 24" preserveAspectRatio="none" aria-hidden="true"><path d="M.6 14.5 2.6 13 5.4 22.5 9.6 .9"/></svg><span class="rx">${x}</span></span>`;
  const neg = s => String(s).replace(/^-/, "−");
  /* a decimal with dots (or a bar) over the digits that repeat */
  function RD(dec, opt){
    opt = opt || {};
    const rep = opt.rep || OPTS.rep, more = dec.more || opt.more;
    let h = `<span class="dcm">${neg(dec.w)}`;
    if(dec.pre || dec.blk) h += ".";
    h += dec.pre;
    if(dec.blk){
      if(opt.spell){ const n = opt.spell; let s = ""; while(s.length < n) s += dec.blk; h += `${s.slice(0, n)}…`; }
      else if(rep === "bar") h += `<span class="vb">${dec.blk}</span>`;
      else if(dec.blk.length === 1) h += `<span class="rd">${dec.blk}</span>`;
      else h += `<span class="rd">${dec.blk[0]}</span>${dec.blk.slice(1, -1)}<span class="rd">${dec.blk.slice(-1)}</span>`;
    }
    if(more) h += "…";
    return h + `</span>`;
  }
  const spell = (dec, n) => neg(dec.w) + "." + digitsOf(dec, n) + "…";
  function cardH(c){
    if(c.t) return c.t;
    if(c.fr) return hf(c.fr[0], c.fr[1]);
    if(c.rd) return RD(c.rd);
    if(c.rad) return (c.neg ? "−" : "") + RAD(c.rad, c.idx);
    return "?";
  }
  const thou = n => { const s = String(n); return s.length > 4 ? s.replace(/\B(?=(\d{3})+(?!\d))/g, " ") : s; };
  const PLACE = ["ones", "tenths", "hundredths", "thousandths", "ten-thousandths", "hundred-thousandths"];
  const EQ = `<span class="eqS">=</span>`;
  const N = h => `<span class="nw">${h}</span>`;
  const decOf = (p, q) => longDiv(p, q).dec;
  const frS = (n, d) => { const g = gcd(n, d); return [n / g, d / g]; };
  const frH = (n, d) => { const [a, b] = frS(n, d); return b === 1 ? String(a) : hf(a, b); };
  const mixH = (n, d) => { const [a, b] = frS(n, d); if(b === 1) return String(a); if(a < b) return hf(a, b); return `${hf(a, b)} = ${Math.floor(a / b)}${hf(a % b, b, "sm")}`; };
  const LVI = { sweet:0, mild:1, medium:2, spicy:3 };
  const showSc = (q0, o) => o.space === "full" || (o.space === "fade" && LVI[q0.level] <= 1);
  const NAMES = ["Ava", "Ben", "Zoe", "Leo", "Mia", "Kai", "Priya", "Noah", "Aisha", "Tane", "Grace", "Hassan", "Lily", "Oliver", "Sana", "Marco", "Chloe", "Jordan"];
  /* a fresh pick: a key that has not been used on this paper */
  function fresh(used, make, keyOf){
    for(let t = 0; t < 500; t++){ const x = make(); if(x == null) continue; const k = keyOf(x); if(used.has(k)) continue; used.add(k); return x; }
    return make();
  }
  const fracPick = (used, qs, ok, big) => fresh(used, () => { const q = pick(qs), ps = coprimeTo(q, 1, q - 1); if(!ps.length) return null; let p = pick(ps); if(big) p += rnd(1, 3) * q; if(ok && !ok(p, q)) return null; return { p, q }; }, x => "f" + x.p + "/" + x.q);
  const nonSq = (lo, hi) => { const a = []; for(let n = lo; n <= hi; n++) if(!isSquare(n)) a.push(n); return a; };
  const rootStr = n => { const a0 = Math.floor(Math.sqrt(n)); return { a0, lo1:squeeze(n, 1), lo2:squeeze(n, 2) }; };

  /* =====================================================================
     PICTURES IN MM
     ===================================================================== */
  /* the remainder dial: the remainders 0 … q−1 round a circle; the key joins them in order */
  function dialSVG(q, rems, o){
    o = o || {};
    const R = o.r || 12.5, node = q > 9 ? 2.2 : 2.6, W = 2 * (R + node + 3.2), H = W + 3, cx = W / 2, cy = R + node + 3.2;
    const P = k => { const a = -Math.PI / 2 + 2 * Math.PI * k / q; return [cx + R * Math.cos(a), cy + R * Math.sin(a)]; };
    let s = `<svg class="dial" width="${W.toFixed(1)}mm" height="${H.toFixed(1)}mm" viewBox="0 0 ${W.toFixed(1)} ${H.toFixed(1)}" aria-hidden="true">`;
    s += `<circle cx="${cx}" cy="${cy}" r="${R}" fill="none" stroke="#cbd5e1" stroke-width=".35" stroke-dasharray="1 1"/>`;
    if(o.key && rems){
      for(let i = 0; i + 1 < rems.length; i++){
        const [x0, y0] = P(rems[i]), [x1, y1] = P(rems[i + 1]), back = i + 1 === rems.length - 1 && o.loop;
        const dx = x1 - x0, dy = y1 - y0, L = Math.hypot(dx, dy) || 1, ux = dx / L, uy = dy / L;
        const ax = x0 + ux * (node + .3), ay = y0 + uy * (node + .3), bx = x1 - ux * (node + .6), by = y1 - uy * (node + .6);
        const col = back ? "#ea580c" : rems[i + 1] === 0 ? "#16a34a" : "#7c3aed";
        if(rems[i] === rems[i + 1]){
          /* the same remainder straight back: a small loop outside the node */
          const a = -Math.PI / 2 + 2 * Math.PI * rems[i] / q, ox = x0 + Math.cos(a) * (node + 1.6), oy = y0 + Math.sin(a) * (node + 1.6);
          s += `<circle cx="${ox.toFixed(2)}" cy="${oy.toFixed(2)}" r="1.5" fill="none" stroke="#ea580c" stroke-width=".55"/>`;
          const tx = ox + Math.cos(a + Math.PI / 2) * 1.5, ty = oy + Math.sin(a + Math.PI / 2) * 1.5, h = 1.2, ang = a + Math.PI;
          s += `<path d="M${tx.toFixed(2)},${ty.toFixed(2)}l${(h * Math.cos(ang + .5)).toFixed(2)},${(h * Math.sin(ang + .5)).toFixed(2)}l${(h * Math.cos(ang - 1.6)).toFixed(2)},${(h * Math.sin(ang - 1.6)).toFixed(2)}z" fill="#ea580c"/>`;
        }
        else {
          s += `<line x1="${ax.toFixed(2)}" y1="${ay.toFixed(2)}" x2="${bx.toFixed(2)}" y2="${by.toFixed(2)}" stroke="${col}" stroke-width=".55"/>`;
          const h = 1.4, a1 = Math.atan2(uy, ux) + 2.6, a2 = Math.atan2(uy, ux) - 2.6;
          s += `<path d="M${bx.toFixed(2)},${by.toFixed(2)}L${(bx + h * Math.cos(a1)).toFixed(2)},${(by + h * Math.sin(a1)).toFixed(2)}L${(bx + h * Math.cos(a2)).toFixed(2)},${(by + h * Math.sin(a2)).toFixed(2)}Z" fill="${col}"/>`;
        }
      }
    }
    for(let k = 0; k < q; k++){
      const [x, y] = P(k), hit = o.key && rems && rems.includes(k);
      const fill = hit ? (k === 0 ? "#dcfce7" : "#ede9fe") : "#fff", st = hit ? (k === 0 ? "#16a34a" : "#7c3aed") : "#64748b";
      s += `<circle cx="${x.toFixed(2)}" cy="${y.toFixed(2)}" r="${node}" fill="${fill}" stroke="${st}" stroke-width=".35"/><text x="${x.toFixed(2)}" y="${(y + node * .42).toFixed(2)}" text-anchor="middle" font-size="${(node * 1.15).toFixed(2)}" class="svT">${k}</text>`;
    }
    s += `<text x="${cx}" y="${H - .6}" text-anchor="middle" font-size="2.5" class="svL">remainders</text>`;
    return s + `</svg>`;
  }
  /* a number line in mm; pts = [[value, label]] (drawn only when show) */
  function lineSVG(lo, hi, w, step, pts, o){
    o = o || {};
    const H = o.h || 17, x0 = 4, x1 = w - 4, X = v => x0 + (v - lo) / (hi - lo) * (x1 - x0), y = 10;
    const dp = step < .1 ? 2 : step < 1 ? 1 : 0;
    let s = `<svg class="nl" width="${w.toFixed(1)}mm" height="${H}mm" viewBox="0 0 ${w.toFixed(1)} ${H}" aria-hidden="true">`;
    s += `<line x1="${x0 - 2}" y1="${y}" x2="${x1 + 2}" y2="${y}" stroke="#111827" stroke-width=".45"/>`;
    const n = Math.round((hi - lo) / step), major = o.major || 10;
    for(let k = 0; k <= n; k++){
      const v = lo + k * step, big = k % major === 0, x = X(v);
      s += `<line x1="${x.toFixed(2)}" y1="${y - (big ? 2.2 : 1.1)}" x2="${x.toFixed(2)}" y2="${y + (big ? 2.2 : 1.1)}" stroke="${big ? "#111827" : "#94a3b8"}" stroke-width="${big ? .4 : .25}"/>`;
      if(big) s += `<text x="${x.toFixed(2)}" y="${y + 6.2}" text-anchor="middle" font-size="3.1" class="svT">${(+v.toFixed(dp)).toFixed(o.labDp != null ? o.labDp : (major * step >= 1 ? 0 : dp))}</text>`;
    }
    if(o.show) (pts || []).forEach(([v, lab], i) => {
      const x = X(v), up = i % 2 === 0;
      s += `<circle cx="${x.toFixed(2)}" cy="${y}" r=".9" fill="#15803d"/><text x="${x.toFixed(2)}" y="${up ? y - 3.2 : y - 3.2}" text-anchor="middle" font-size="3" class="svK">${lab}</text>`;
    });
    return s + `</svg>`;
  }
  /* a dot grid with a rectangle and its diagonal (or just the grid, to draw on) */
  function gridSVG(a, b, o){
    o = o || {};
    const u = o.u || 6, nx = o.nx || a + 2, ny = o.ny || b + 2, W = nx * u + 4, H = ny * u + 4, X = i => 2 + i * u, Y = j => H - 2 - j * u;
    let s = `<svg class="grid" width="${W}mm" height="${H}mm" viewBox="0 0 ${W} ${H}" aria-hidden="true">`;
    for(let i = 0; i <= nx; i++) for(let j = 0; j <= ny; j++) s += `<circle cx="${X(i)}" cy="${Y(j)}" r=".42" fill="#94a3b8"/>`;
    if(o.rect){
      s += `<rect x="${X(1)}" y="${Y(1 + b)}" width="${a * u}" height="${b * u}" fill="none" stroke="#111827" stroke-width=".45"/>`;
      s += `<line x1="${X(1)}" y1="${Y(1)}" x2="${X(1 + a)}" y2="${Y(1 + b)}" stroke="#1d4ed8" stroke-width=".6"/>`;
      s += `<text x="${X(1) + a * u / 2}" y="${Y(1) + 3.4}" text-anchor="middle" font-size="3" class="svT">${a}</text><text x="${X(1 + a) + 2.2}" y="${Y(1) - b * u / 2 + 1}" font-size="3" class="svT">${b}</text>`;
    }
    if(o.draw) s += `<line x1="${X(o.draw[0])}" y1="${Y(o.draw[1])}" x2="${X(o.draw[2])}" y2="${Y(o.draw[3])}" stroke="#15803d" stroke-width=".7"/>`;
    return s + `</svg>`;
  }

  /* =====================================================================
     THE QUESTIONS (one maker per section; q.level is set by the frame)
     ===================================================================== */
  /* A: the short division */
  const A_Q = { sweet:[[2, 4, 5, 8, 10], [3, 9]], mild:[[8, 20, 25, 40, 16], [3, 6, 9, 11, 12]], medium:[[16, 40, 32], [6, 7, 12, 15, 18, 22]], spicy:[[32, 80, 64], [7, 13, 14, 21, 26, 28]] };
  function qDiv(level, i, o, used){
    const [T, Rr] = A_Q[level], wantRec = i % 2 === 1 || (level === "spicy" && i % 3 !== 0);
    const big = level !== "sweet" && i % 4 === 3;
    const { p, q } = fracPick(used, wantRec ? Rr : T, (p, q) => { const L = longDiv(p, q); return L.ds.length <= 18 && (wantRec ? L.end === "loop" : L.end !== "loop"); }, big);
    const L = longDiv(p, q);
    return { kind:"div", p, q, L, dial:q <= 12 };
  }
  /* B: stops or repeats (a table of four fractions) */
  function qStop(level, i, o, used){
    const simp = LVI[level] >= 2, rows = [];
    const T = level === "sweet" ? [2, 4, 5, 10, 20] : [8, 16, 20, 25, 40, 50];
    const Rr = level === "sweet" ? [3, 6, 9] : [3, 6, 7, 9, 11, 12, 15];
    const kinds = shuffle([true, true, false, false]);
    kinds.forEach(stop => {
      const f = fracPick(used, stop ? T : Rr, (p, q) => true);
      let { p, q } = f;
      if(simp){ const k = pick([2, 3, 4, 5, 6]); p *= k; q *= k; }
      rows.push({ p, q, stop });
    });
    return { kind:"stop", rows, simp };
  }
  /* C: dot notation */
  function qDots(level, i, o, used){
    const mode = level === "spicy" ? (i % 2 ? "order" : pick(["write", "spell"])) : i % 2 ? "spell" : "write";
    if(mode === "order"){
      const a = String(rnd(1, 7)), b = String(rnd(+a + 1, 9));
      const list = shuffle([{ w:"0", pre:"", blk:a + b }, { w:"0", pre:a, blk:b }, { w:"0", pre:a + b, blk:"" }]);
      return { kind:"order", list };
    }
    const D = fresh(used, () => {
      if(level === "sweet") return { w:"0", pre:"", blk:String(rnd(1, 8)) };
      if(level === "mild") return Math.random() < .5 ? { w:"0", pre:"", blk:String(rnd(1, 8)) + String(rnd(0, 8)) } : { w:String(rnd(0, 2)), pre:String(rnd(1, 8)), blk:String(rnd(1, 8)) };
      const t = rnd(2, 3); let blk = ""; for(let k = 0; k < t; k++) blk += String(rnd(k ? 0 : 1, 8));
      return { w:"0", pre:Math.random() < .5 ? String(rnd(0, 9)) : "", blk };
    }, d => "dot" + d.w + d.pre + d.blk);
    if(D.blk.length > 1 && new Set(D.blk).size === 1) D.blk = D.blk[0];
    if(D.pre && D.pre.slice(-1) === D.blk.slice(-1)) D.pre = "";
    return { kind:mode, D };
  }
  /* D: a terminating decimal as a fraction */
  function qTerm(level, i, o, used){
    const dec = fresh(used, () => {
      const q = pick(level === "sweet" ? [2, 4, 5, 10, 20, 25, 50] : level === "mild" ? [8, 20, 25, 40, 125, 200] : [16, 40, 80, 125, 250, 400]);
      const p = pick(coprimeTo(q, 1, q - 1)), D = decOf(p, q), mx = [2, 3, 4, 4][LVI[level]];
      if(D.blk || D.pre.length > mx || (level === "mild" && D.pre.length < 2) || (LVI[level] >= 2 && D.pre.length < 3)) return null;
      const w = level === "sweet" ? (i % 4 === 3 ? 1 : 0) : i % 3 === 2 ? rnd(1, 4) : 0;
      return { w, a:D.pre };
    }, d => "t" + d.w + "." + d.a);
    const F = fracOfDec(dec.w, dec.a, "");
    return { kind:"term", dec, F };
  }
  /* E: a recurring decimal as a fraction (Path) */
  function qRec(level, i, o, used){
    const dec = fresh(used, () => {
      let q, ok;
      if(level === "sweet"){ q = pick([3, 9]); ok = D => !D.pre && D.blk.length === 1; }
      else if(level === "mild"){ q = pick([9, 11, 33, 99, 3]); ok = D => !D.pre && D.blk.length <= 2; }
      else if(level === "medium"){ q = pick([6, 12, 15, 18, 30, 45]); ok = D => D.pre.length >= 1 && D.pre.length <= 2 && D.blk.length === 1; }
      else { q = pick([22, 44, 27, 37, 36, 55, 74]); ok = D => (D.pre.length >= 1 && D.blk.length === 2) || (!D.pre && D.blk.length === 3); }
      const p = pick(coprimeTo(q, 1, q - 1)), D = decOf(p, q);
      if(!D.blk || !ok(D)) return null;
      const w = level === "mild" && i % 3 === 2 ? rnd(1, 2) : level === "spicy" && i % 3 === 2 ? rnd(1, 3) : 0;
      return { w, a:D.pre, b:D.blk };
    }, d => "r" + d.w + "." + d.a + "(" + d.b + ")");
    const F = fracOfDec(dec.w, dec.a, dec.b);
    return { kind:"rec", dec, F };
  }
  /* F: fraction, decimal, percentage (a table of four rows) */
  const F_Q = { sweet:[2, 4, 5, 10, 20, 25], mild:[8, 3, 20, 40, 4, 5], medium:[6, 9, 12, 8, 16, 3], spicy:[11, 12, 15, 40, 18, 7] };
  function qPct(level, i, o, used){
    const rows = [];
    for(let k = 0; k < 4; k++){
      const { p, q } = fracPick(used, F_Q[level], (p, q) => longDiv(100 * p, q).ds.length <= 8 && longDiv(p, q).ds.length <= 10);
      const D = decOf(p, q), P = longDiv(100 * p, q).dec;
      let give = pick(["f", "d", "p"]);
      if((OPTS.s4 || !OPTS.work.includes("d2f")) && D.blk && give !== "f") give = "f";
      if(!OPTS.work.includes("f2d") && give === "f") give = D.blk && OPTS.s4 ? "f" : pick(["d", "p"]);
      rows.push({ p, q, D, P, give });
    }
    return { kind:"pct", rows };
  }
  /* G: squeeze a square root */
  function qSq(level, i, o, used){
    const n = fresh(used, () => pick(level === "sweet" ? nonSq(2, 50) : level === "mild" ? nonSq(2, 30) : level === "medium" ? nonSq(10, 80) : nonSq(5, 60)), x => "rt" + x);
    const dp = [0, 1, 1, 2][LVI[level]];
    return { kind:"sq", n, dp, S1:squeeze(n, 1), S2:squeeze(n, 2), a0:Math.floor(Math.sqrt(n)) };
  }
  /* H: on the number line */
  function qLine(level, i, o, used){
    let lo, hi, step, major, labDp, items;
    const card = (h, v, why) => ({ h, v, why });
    if(level === "sweet"){
      lo = 0; hi = 3; step = .1; major = 10;
      const pool = [card(hf(1, 2), .5, "0.5"), card(hf(3, 4), .75, "0.75"), card(RAD(2), Math.SQRT2, "≈ 1.41"), card("2.5", 2.5, ""), card(hf(5, 2), 2.5, "2.5"), card(RAD(5), Math.sqrt(5), "≈ 2.24"), card("1.2", 1.2, ""), card(hf(1, 4), .25, "0.25"), card(RAD(3), Math.sqrt(3), "≈ 1.73")];
      items = pickSpread(pool, 4, .2);
    } else if(level === "mild"){
      lo = 0; hi = 4; step = .1; major = 10;
      const pool = [card(hf(2, 3), 2 / 3, "0.6̇"), card(RD({ w:"1", pre:"", blk:"3" }), 4 / 3, "1.333…"), card(RAD(5), Math.sqrt(5), "≈ 2.24"), card("π", Math.PI, "≈ 3.14"), card(RAD(10), Math.sqrt(10), "≈ 3.16"), card(hf(7, 4), 1.75, "1.75"), card(RAD(7), Math.sqrt(7), "≈ 2.65"), card(RD({ w:"0", pre:"", blk:"4" }), 4 / 9, "0.444…")];
      items = pickSpread(pool, 4, .22);
    } else if(level === "medium"){
      lo = 2; hi = 4; step = .1; major = 10;
      const pool = [card(RAD(7), Math.sqrt(7), "≈ 2.646"), card(hf(22, 7), 22 / 7, "≈ 3.143"), card(RAD(13), Math.sqrt(13), "≈ 3.606"), card(RD({ w:"2", pre:"", blk:"4" }), 22 / 9, "2.444…"), card(RAD(6), Math.sqrt(6), "≈ 2.449"), card(hf(11, 3), 11 / 3, "3.6̇"), card(RAD(11), Math.sqrt(11), "≈ 3.317"), card(RAD(15), Math.sqrt(15), "≈ 3.873")];
      items = pickSpread(pool, 4, .12);
    } else {
      lo = 3.1; hi = 3.2; step = .01; major = 10; labDp = 2;
      const pool = [card("π", Math.PI, "3.14159…"), card(hf(22, 7), 22 / 7, "3.14285…"), card("3.14", 3.14, ""), card(RAD(10), Math.sqrt(10) > 3.2 ? 3.1622 : Math.sqrt(10), "3.16227…"), card(RD({ w:"3", pre:"1", blk:"5" }), 3.1 + 5 / 90, "3.1555…"), card(RD({ w:"3", pre:"", blk:"12" }), 3 + 12 / 99, "3.1212…")];
      items = pickSpread(pool, 4, .006);
    }
    return { kind:"line", lo, hi, step, major, labDp, items };
  }
  function pickSpread(pool, n, gap){
    for(let t = 0; t < 300; t++){
      const s = shuffle(pool).slice(0, n);
      const vs = s.map(c => c.v).sort((a, b) => a - b);
      if(vs.every((v, k) => !k || v - vs[k - 1] >= gap)) return s;
    }
    return pool.slice(0, n);
  }
  /* I: rational or irrational (eight numbers) */
  const I_F = { sweet:["int", "term", "frac", "sq", "surd", "pi"], mild:["int", "term", "frac", "rec", "sq", "surd", "pi", "pi7", "cube"], medium:["frac", "rec", "sq", "surd", "pi", "pi7", "cube", "pat", "nsurd", "term"], spicy:["pat", "nsurd", "cube", "pi", "sq", "pi7", "rec", "surd", "frac"] };
  function qSort(level, i, o, used){
    for(let t = 0; t < 300; t++){
      const pool = shuffle(SORTPOOL.filter(c => I_F[level].includes(c.f) && !(level === "sweet" && c.f === "pi" && c.fr)));
      const out = [], seen = new Set();
      for(const c of pool){ const k = sortKey(c); if(seen.has(k)) continue; seen.add(k); out.push(c); if(out.length === 8) break; }
      const nr = out.filter(c => c.rat).length;
      if(out.length === 8 && nr >= 3 && nr <= 5){ const key = "s" + out.map(sortKey).sort().join(); if(used.has(key)) continue; used.add(key); return { kind:"sort", cards:out }; }
    }
    return { kind:"sort", cards:SORTPOOL.slice(0, 8) };
  }
  /* J: spot the mistake */
  function qMis(level, i, o, used){
    const ks = [];
    const L = LVI[level];
    if(o.work.includes("f2d")){ ks.push("bar", "calc"); if(L >= 1) ks.push("dots"); }
    if(o.work.includes("d2f")){ ks.push("place"); if(!o.s4 && L >= 1) ks.push("over10"); if(!o.s4 && L >= 2) ks.push("x10", "nine"); }
    if(o.work.includes("irr")){ ks.push("root", "pi"); if(!o.s4 && L >= 1) ks.push("diag"); if(L >= 2) ks.push("pat"); }
    const k = fresh(used, () => pick(ks), x => "m" + x + (used.size % 3));
    const who = pick(NAMES);
    if(k === "bar"){ const { p, q } = fracPick(used, [4, 5, 8, 20, 25]); return { kind:"mis", k, who, said:`${hf(p, q)} = ${p}.${q}`, what:`The fraction bar means divide: ${hf(p, q)} = ${p} ÷ ${q}, which is less than 1. ${p}.${q} is more than ${p}.`, right:`${hf(p, q)} = ${RD(decOf(p, q))}`, eq:[p, q] }; }
    if(k === "calc"){ const { p, q } = fracPick(used, L ? [7, 11, 6, 12] : [3, 6, 9], (p, q) => longDiv(p, q).end === "loop"); const v = p / q, n = 9 - String(Math.floor(v)).length + 1, shown = v.toFixed(n);
      return { kind:"mis", k, who, said:`${hf(p, q)} = ${shown}`, what:`That is what a calculator shows: it ran out of room and rounded. The digits really repeat forever.`, right:`${hf(p, q)} = ${RD(decOf(p, q))}`, eq:[p, q] }; }
    if(k === "dots"){ const { p, q } = fracPick(used, [6, 12, 15, 18, 22], (p, q) => { const D = decOf(p, q); return !!D.pre && !!D.blk; }); const D = decOf(p, q), W = { w:"0", pre:"", blk:D.pre + D.blk };
      return { kind:"mis", k, who, said:`${hf(p, q)} = ${RD(W)}`, what:`The dots go on the digits that repeat. ${D.pre} comes only once: ${hf(p, q)} = ${spell(D, 8)}, but ${RD(W)} means ${spell(W, 8)}.`, right:`${hf(p, q)} = ${RD(D)}`, eq:[p, q] }; }
    if(k === "place"){ const t = qTerm(L ? "mild" : "sweet", 0, o, used), a = t.dec.a, n0 = Number(a), kk = a.length;
      if(kk < 2){ const D = { w:"0", pre:a, blk:"" }; return { kind:"mis", k, who, said:`${RD(D)} = ${hf(n0, 100)}`, what:`The last digit is in the tenths column, so it is ${n0} tenths, over 10.`, right:`${RD(D)} = ${hf(n0, 10)} = ${frH(n0, 10)}` }; }
      const D = { w:"0", pre:a, blk:"" };
      return { kind:"mis", k, who, said:`${RD(D)} = ${hf(n0, Math.pow(10, kk - 1))}`, what:`Count the places: the last digit is in the ${PLACE[kk]} column, so it is over ${thou(Math.pow(10, kk))}. ${who}'s fraction is ten times too big.`, right:`${RD(D)} = ${hf(thou(n0), thou(Math.pow(10, kk)))} = ${frH(n0, Math.pow(10, kk))}` }; }
    if(k === "over10"){ const d = pick([2, 4, 5, 7, 8]), D = { w:"0", pre:"", blk:String(d) };
      return { kind:"mis", k, who, said:`${RD(D)} = ${hf(d, 10)}`, what:`${hf(d, 10)} = 0.${d}, which stops. ${RD(D)} never stops: ${LV("x")} = 0.${String(d).repeat(3)}…, 10${LV("x")} = ${d}.${String(d).repeat(3)}…, so 9${LV("x")} = ${d}.`, right:`${RD(D)} = ${hf(d, 9)}` }; }
    if(k === "x10"){ const b = String(rnd(1, 8)) + String(rnd(1, 9)), D = { w:"0", pre:"", blk:b }, nb = Number(b);
      return { kind:"mis", k, who, said:`${LV("x")} = ${RD(D)}, so 10${LV("x")} = ${b[0]}.${b[1]}${b}…`, what:`The block ${b} has two digits: × 10 moves the digits only one place, so the tails don't line up. × 100 moves a whole block.`, right:`100${LV("x")} = ${b}.${b}…, so 99${LV("x")} = ${nb} and ${LV("x")} = ${hf(nb, 99)}${frH(nb, 99) !== hf(nb, 99) ? " = " + frH(nb, 99) : ""}` }; }
    if(k === "nine") return { kind:"mis", k, who, said:`${RD({ w:"0", pre:"", blk:"9" })} is a tiny bit less than 1`, what:`There is no gap: the 9s never stop. ${LV("x")} = 0.999…, 10${LV("x")} = 9.999…, so 9${LV("x")} = 9 and ${LV("x")} = 1.`, right:`${RD({ w:"0", pre:"", blk:"9" })} = 1` };
    if(k === "root"){ const n = pick([2, 3, 5, 7]), S3 = squeeze(n, 3);
      return { kind:"mis", k, who, said:`${RAD(n)} = ${S3.lo}`, what:`${S3.lo}² = ${S3.lo2}, not ${n}. No decimal that stops squares to exactly ${n}: ${RAD(n)} is irrational.`, right:`${RAD(n)} ≈ ${S3.lo} (its digits never stop or repeat)` }; }
    if(k === "pi") return { kind:"mis", k, who, said:`π = ${hf(22, 7)}, so π is rational`, what:`${hf(22, 7)} = ${RD({ w:"3", pre:"", blk:"142857" })}, a fraction that is close to π but not π. π = 3.14159… is irrational.`, right:`π ≈ ${hf(22, 7)}, and π is irrational` };
    if(k === "pat") return { kind:"mis", k, who, said:`0.1010010001… has a pattern, so it is rational`, what:`There is a pattern, but no block that repeats: the gaps between the 1s keep growing. So it never stops and never repeats.`, right:`0.1010010001… is irrational` };
    const [a, b] = pick([[3, 2], [4, 1], [3, 1], [4, 3], [5, 2]]), n = a * a + b * b;
    return { kind:"mis", k:"diag", who, said:`the diagonal of a ${a} by ${b} rectangle is ${a + b}`, what:`The diagonal is shorter than going ${a} along and ${b} up. Its square is ${a}² + ${b}² = ${n}.`, right:`diagonal = ${isSquare(n) ? Math.sqrt(n) : RAD(n)}` };
  }
  /* K: exact lengths on a grid (Path) */
  function qExact(level, i, o, used){
    const P = { sweet:[[1, 1], [2, 1], [1, 2]], mild:[[2, 2], [3, 1], [3, 2], [2, 3]], medium:[[4, 1], [3, 3], [4, 2], [4, 3]], spicy:[[3, 1], [3, 2], [4, 1], [4, 2], [5, 1], [3, 3]] }[level];
    const [a, b] = fresh(used, () => pick(P), x => "e" + x), n = a * a + b * b;
    return { kind:"exact", a, b, n, draw:level === "spicy" };
  }
  /* L: fluency */
  function qFlu(level, i, o, used){
    const ks = o.work.slice(); const k = ks[i % ks.length];
    if(k === "f2d"){ const { p, q } = fracPick(used, [[4, 5, 8, 3], [8, 6, 9, 11, 20], [12, 15, 16, 22], [7, 13, 24, 40]][LVI[level]], (p, q) => longDiv(p, q).ds.length <= 12); return { kind:"flu", k, p, q }; }
    if(k === "d2f"){ const t = (o.s4 || LVI[level] < 2 || i % 2) ? qTerm(level === "spicy" ? "medium" : level, i, o, used) : qRec(level === "medium" ? "mild" : "medium", i, o, used); return Object.assign(t, { kind:"flu", k }); }
    const n = fresh(used, () => pick(nonSq(2, [30, 60, 99, 150][LVI[level]])), x => "rt" + x);
    return { kind:"flu", k, n };
  }
