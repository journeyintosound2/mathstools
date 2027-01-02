/* Decimals, shared by the tools from Cut It in Ten on (2 Jan 2027). Every size is a whole number of ten-thousandths (0.375 is 3750), so sums are exact. Needs numbers.js and pics/strip.js.
   DC.num(ones, tenths, hundredths, thousandths) makes one \u00b7 DC.dec(v, p) writes it (0.50 with p 2; no zeros at the end without p), DC.D the same, kept on one line \u00b7 DC.dg(v, p) a digit \u00b7
   DC.parts(v) [[place, count], \u2026] \u00b7 DC.W those in words \u00b7 DC.last(v) its last place \u00b7 DC.all(v) "0.35 is 35 hundredths." \u00b7 DC.F a fraction \u00b7 DC.digits(n) different digits, none of them 0. */
var DC = (function(){
const { fmt, mix } = PK, { nb } = NU, { SZ, nm } = ST;
const num = (w, a, b, c) => w * 1e4 + (a || 0) * 1e3 + (b || 0) * 100 + (c || 0) * 10, dg = (v, p) => Math.floor(v / SZ[p]) % 10;
const dec = (v, p) => { const w = Math.floor(v / 1e4), f = String(v % 1e4).padStart(4, "0"), g = p === undefined ? f.replace(/0+$/, "") : f.slice(0, p); return fmt(w) + (g ? "." + g : ""); }, D = (v, p) => nb(dec(v, p));
const parts = v => [[0, Math.floor(v / 1e4)], ...[1, 2, 3, 4].map(p => [p, dg(v, p)])].filter(x => x[1]), list = a => a.length < 2 ? a.join("") : a.slice(0, -1).join(", ") + " and " + a[a.length - 1];
const W = a => list(a.map(x => nb(nm(x[0], x[1])))), is = v => `That is ${W(parts(v))}.`, last = v => { let p = 0; while(v % SZ[p]) p++; return p; }, all = v => `${D(v)} is ${nb(nm(last(v), v / SZ[last(v)]))}.`;
const frac = v => parts(v).filter(x => x[0]), whole = v => Math.floor(v / 1e4), digits = n => mix([1, 2, 3, 4, 5, 6, 7, 8, 9]).slice(0, n), F = (n, m) => `<span class="fr" role="img" aria-label="${n} over ${m}" data-say="${n} over ${m}"><span>${n}</span><span>${m}</span></span>`;
return { num, dg, dec, D, parts, list, W, is, last, all, frac, whole, digits, F };
})();
