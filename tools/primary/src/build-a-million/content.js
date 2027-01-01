/* Build a Million: every question in the tool and the practice.
   MA3-RN-01 (millions, partition-billion). With ?stage=2 the numbers stop at 100 000: MA2-RN-01.
   Build it: ten of these makes one of those, then a thousand of these. Say it: three digits at a time.
   Every wrong choice has a reply that says what that choice would be. */
var BM = (function(){
const { fmt, words, half, R, one, mix } = PK, S2 = window.PK_STAGE === 2 || new URLSearchParams(location.search).get("stage") === "2";
const T = k => Math.pow(10, k), nb = h => `<span class="nb">${h}</span>`, N = v => nb(fmt(v)), cap = s => s[0].toUpperCase() + s.slice(1);
/* a number as people say it: 10 million, not 10 000 000; anything under a million in digits */
const nm = v => v >= 1e9 && v % 1e9 === 0 ? fmt(v / 1e9) + " billion" : v >= 1e6 && v % 1e6 === 0 ? fmt(v / 1e6) + " million" : fmt(v);
const M = v => nb(nm(v)), ONE = e => `<b>${M(T(e))}</b>`;
const THING = { 2:"square", 3:"short strip", 4:"sheet", 5:"long strip", 6:"square", 7:"strip", 8:"square" };
const UNIT = { 1:"tens", 2:"hundreds", 3:"thousands", 4:"ten thousands", 5:"hundred thousands", 6:"millions", 7:"ten millions", 8:"hundred millions" };
/* choices go from smallest to largest; the right one is dealt first, middle and last in turn, so its place is never a clue */
let deck = []; const place = () => { if(!deck.length) deck = mix([0, 1, 2]); return deck.pop(); };
function choices(ans, reply, show, min){ let p = place(); const ok = v => Number.isInteger(v) && v >= (min || 1); while(!ok(ans / T(p))) p--; return [0, 1, 2].map(i => ans * T(i) / T(p)).map(v => ({ h:(show || N)(v), v, ok:v === ans, r:v === ans ? "" : reply(v) })); }
const sorted = o => o.sort((a, b) => a.v - b.v);

/* =============================================================== Build it */
const B = {
  /* ten rows of ten */
  hundred(){
    const row = k => { let s = ""; for(let i = 0; i < k; i++) s += UN.cells(105, 404 - (i + 1) * 39, 10, 39); return s; };
    return { cat:"bm-ten", pic:st => UN.svg(UN.unit(2, 105, 14, 390, 390, { on:false }) + row(st.shown ? 10 : st.pick === 20 ? 2 : 1) + (st.shown ? UN.plate("100", 300, 209, 62, 2) : "") + UN.long(105, 495, 426, "1 cm, made bigger"), "Ten rows of ten little squares"),
      q:"<i>One little square is <b>1</b>.</i> How many little squares are here?", yes:"Ten rows of 10 make 100.",
      opts:[{ h:"20", v:20, r:"20 is only two rows." }, { h:"100", v:100, ok:1 }, { h:"1000", v:1000, r:"There are ten rows. Each row has 10." }] };
  },
  /* ten of these: what do they make? */
  ten(e){
    const a = THING[e], v = T(e + 1), p = place(), add = e < 6 ? T(e) + 10 : T(e) * 11;
    const less = { h:M(add), v:add, r:e < 6 ? `That is only 10 more than one ${a}.` : `${nm(add)} is one ${a} too many.` }, dbl = { h:M(T(e) * 2), v:T(e) * 2, r:`That is only two ${a}s.` }, up = k => ({ h:M(T(k)), v:T(k), r:`That is ${fmt(T(k - e))} ${a}s.` }), yes = { h:M(v), v, ok:1 };
    return { cat:"bm-ten", to:10, pic:(st, m) => UN.ten(e, st.shown ? st.n || 10 : 1, m), q:`<i>One ${a} is ${ONE(e)}.</i> What do ten ${a}s make?`,
      opts:sorted(p === 0 ? [yes, up(e + 2), up(e + 3)] : p === 1 ? [e < 6 ? less : dbl, yes, up(e + 2)] : [dbl, e < 6 ? less : { h:M(T(e) * 5), v:T(e) * 5, r:`That is only five ${a}s.` }, yes]), yes:e < 6 ? `10 ${UNIT[e]} make ${M(v)}.` : `Ten lots of ${M(T(e))} make ${M(v)}.` };
  },
  /* how many of these make one of those? */
  many(e){
    const a = THING[e];
    return { cat:"bm-ten", to:10, pic:(st, m) => UN.ten(e, st.shown ? st.n || 10 : 1, m), q:`<i>One ${a} is ${ONE(e)}.</i> How many ${a}s make ${ONE(e + 1)}?`,
      opts:[10, 100, 1000].map(v => ({ h:fmt(v), v, ok:v === 10, r:`${fmt(v)} ${a}s make ${M(v * T(e))}.` })), yes:`10 ${UNIT[e]} make ${M(T(e + 1))}.` };
  },
  /* three sizes to the same scale: the same jump each time */
  jump(e){ return { cat:"bm-times", pic:() => UN.ladder(e), q:"What happens each time?", yes:"Each one is 10 times as large as the one before.",
    opts:[{ h:"10 more", r:`10 more than ${M(T(e))} is only ${N(T(e) + 10)}.` }, { h:"10 times as large", ok:1 }, { h:"100 times as large", r:`That would go straight from ${M(T(e))} to ${M(T(e + 2))}.` }] }; },
  /* a small one inside a big one: the picture shows how much your choice would fill */
  inside(E, k){
    const g = T(E - k), at = st => st.shown ? E : st.pick ? k + Math.round(Math.log10(st.pick)) : k;
    return { cat:"bm-thousand", pic:(st, m) => UN.inside(E, at(st), m), q:`<i>The coloured part is ${ONE(k)}.</i> How many fill the whole ${ONE(E)}?`,
      opts:[10, 100, 1000].map(v => ({ h:fmt(v), v, ok:v === g, r:`${fmt(v)} of them make ${M(v * T(k))}.` })), yes:`${fmt(g)} ${UNIT[k]} make ${M(T(E))}.` };
  },
  /* a new name */
  name(e){ const big = e === 8; return { cat:"bm-ten", to:10, pic:(st, m) => UN.ten(e, st.shown ? st.n || 10 : 1, m), q:`<i>Ten of these make <b>1000 ${big ? "million" : "thousand"}</b>.</i> What is its other name?`,
    opts:big ? [{ h:"10 million", r:"10 million is only ten millions. This is 1000." }, { h:"1 billion", ok:1 }, { h:"1 trillion", r:"1 trillion is much bigger: 1000 billion." }] : [{ h:"10 thousand", r:"10 thousand is only ten thousands. This is 1000." }, { h:"1 million", ok:1 }, { h:"1 billion", r:"1 billion is much bigger: 1000 million." }],
    yes:big ? "That is about the size of a 100 metre track with 8 lanes." : "1000 thousands make 1 million." }; },
  pair(){ return { cat:"bm-thousand", q:"<i>1000 thousands make 1 million.</i> What do <b>1000 millions</b> make?", opts:[{ h:"1 billion", ok:1 }, { h:"10 million", r:"10 million is ten millions, not 1000." }, { h:"100 million", r:"100 million is a hundred millions, not 1000." }], yes:"1000 of one name make 1 of the next name." }; },
  /* ---- from here the picture comes only when it is asked for */
  hits(m, e, B0){ const a = THING[e], V = m * T(B0), ans = V / T(e); return { cat:"bm-ten", help:true, pic:st => st.shown ? UN.amount(V, B0) : UN.ten(e, 1), q:`<i>One ${a} is ${ONE(e)}.</i> How many make <b>${M(V)}</b>?`,
    opts:choices(ans, v => `${fmt(v)} ${a}${v === 1 ? " makes" : "s make"} ${M(v * T(e))}.`), yes:`${fmt(T(B0 - e))} make ${M(T(B0))}, so ${fmt(ans)} make ${M(V)}.` }; },
  some(m, e, help){ const a = THING[e], V = m * T(e); return { cat:"bm-ten", help, pic:st => st.shown ? UN.amount(V, e + 1) : UN.ten(e, 1), q:`<i>One ${a} is ${ONE(e)}.</i> What do ${m} ${a}s make?`,
    opts:choices(V, v => `That is ${m} lots of ${M(v / m)}.`, M), yes:`${m} lots of ${M(T(e))} make ${M(V)}.` }; },
  lots(ans, k, tot){ const V = ans * T(k), t = tot || nm(V), base = V >= 1e5 ? 6 : 4, can = V >= 1e3 && V <= 5e6 && V % T(base - 1) === 0; return { cat:"bm-thousand", help:can, pic:can ? () => UN.amount(V, base) : null, q:`How many <b>${UNIT[k]}</b> make <b>${nb(t)}</b>?`,
    opts:choices(ans, v => `${fmt(v)} ${v === 1 ? UNIT[k].slice(0, -1) + " makes" : UNIT[k] + " make"} ${M(v * T(k))}.`), yes:`${fmt(ans)} ${UNIT[k]} make ${nb(t)}.` }; },
  less(e){ const up = { h:M(T(e + 1)), v:T(e + 1), r:`${nm(T(e + 1))} is larger than ${nm(T(e))}.` }, yes = { h:M(T(e - 1)), v:T(e - 1), ok:1 }, dn = k => ({ h:M(T(k)), v:T(k), r:`${nm(T(e))} is ${fmt(T(e - k))} times as large as ${M(T(k))}.` }), p = place();
    return { cat:"bm-times", help:true, pic:() => UN.ladder(e - 2), q:`${ONE(e)} is 10 times as large as which number?`, opts:sorted(p === 2 ? [dn(e - 3), dn(e - 2), yes] : p === 1 ? [dn(e - 2), yes, up] : [yes, up, { h:M(T(e + 2)), v:T(e + 2), r:`${nm(T(e + 2))} is larger than ${nm(T(e))}.` }]), yes:`Ten lots of ${M(T(e - 1))} make ${M(T(e))}.` }; },
  times(a, t){ return { cat:"bm-times", q:`What is <b>${fmt(t)} times</b> as large as <b>${N(a)}</b>?`, opts:choices(a * t, v => v === a ? "That is the number you started with." : `${N(v)} is ${fmt(v / a)} times as large as ${N(a)}.`), yes:`${fmt(t)} lots of ${N(a)} make ${N(a * t)}.` }; },
  big(){ return { cat:"bm-times", help:true, pic:() => UN.inside(6, 3), q:"<b>1 million</b> is how many times as large as <b>1000</b>?", opts:[10, 100, 1000].map(v => ({ h:fmt(v), v, ok:v === 1000, r:`${fmt(v)} times as large as 1000 is ${N(v * 1000)}.` })), yes:"1000 thousands make 1 million." }; },
  /* ---- mistakes and big ideas */
  ari(E, k){ return { cat:"bm-thousand", help:true, pic:() => UN.inside(E, k + (E === 6 ? 2 : 1)), q:`<i>Ari says ${E === 6 ? 100 : 10} ${UNIT[k]} make ${M(T(E))}.</i> What do they really make?`, opts:choices(T(k + (E === 6 ? 2 : 1)), v => `${M(v)} is ${fmt(v / T(k))} ${v === T(k) ? UNIT[k].slice(0, -1) : UNIT[k]}.`, M, T(k)), yes:`It takes ${fmt(T(E - k))} ${UNIT[k]} to make ${M(T(E))}.` }; },
  metres(){ return { cat:"bm-thousand", help:true, pic:() => UN.inside(9, 6), q:"<i>1 million little squares cover 1 square metre.</i> How many square metres does <b>1 billion</b> cover?", opts:[10, 100, 1000].map(v => ({ h:fmt(v), v, ok:v === 1000, r:`${v} square metres is ${v} million.` })), yes:"That is about the size of a 100 metre track with 8 lanes." }; },
  line(){ return { cat:"bm-thousand", pic:st => UN.line(st.shown), q:"Where does <b>1 million</b> go on this line?", opts:[{ h:"Near 0", ok:1 }, { h:"In the middle", r:"The middle is 500 million." }, { h:"Near 1 billion", r:"1 billion is 1000 millions. This is only one of them." }], yes:"The line has 1000 millions. This is the first one." }; },
  secs(){ return { cat:"bm-thousand", q:"<i>1 million seconds is about 12 days.</i> About how long is <b>1 billion</b> seconds?", opts:[{ h:"24 days", r:"24 days is about 2 million seconds." }, { h:"1 year", r:"1 year is about 32 million seconds." }, { h:"32 years", ok:1 }], yes:`1 billion is 1000 times as large. That is nearly ${N(12000)} days.` }; }
};

/* =============================================================== Say it */
const H = S2 ? 2 : 3, NAMES = ["million", "thousand", "ones"];
const g = (m, t, o) => m * 1e6 + t * 1000 + o, d = (a, b) => R(a, b), not = a => { let v; do v = R(1, 9); while(v === a); return v; };
const plain3 = () => { let v; do v = R(123, 987); while(/0|(\d)\d*\1/.test(String(v))); return v; };     /* three different digits, no zero */
const be = v => `That would be ${N(v)}.`, parts = n => [Math.floor(n / 1e6), Math.floor(n / 1000) % 1000, n % 1000];
function hint(v, n){ const a = parts(v), b = parts(n), x = String(v).length - String(n).length; if(x < 0) return " Every house after the first needs three digits."; if(x > 0) return " That is too many digits."; return ` Look at the ${NAMES[a.findIndex((y, i) => y !== b[i])]} house.`; }
function sayIt(n, wrong, yes, o){ return Object.assign({ cat:"bm-read", lay:"wide", col:true, pic:() => HS.show(n, { houses:H }), q:"How do you say this number?", opts:mix([{ h:half(n), ok:1 }, ...wrong.map(v => ({ h:half(v), r:be(v) }))]), yes }, o); }
function write(n, txt, o){ return Object.assign({ cat:"bm-write", lay:"wide", pic:st => HS.show(0, { houses:H, digits:st.typed }), q:`Write <b>${txt}</b> in digits.`, pad:{ ans:n, max:H * 3, r:v => `That says ${half(v)}.${hint(v, n)}` }, yes:`${N(n)} says ${half(n)}.` }, o); }
/* the number each house would be told, before the zeros go in: 40 | 6 | nothing */
const told = n => HS.show(0, { houses:H, chunks:parts(n).slice(3 - H) });
const Y = {
  house(){ const n = S2 ? g(0, d(23, 89), plain3()) : g(d(2, 8), plain3(), plain3()), at = S2 ? 1 : 0, nx = S2 ? "thousand" : "million"; return { cat:"bm-read", lay:"wide", pic:st => HS.show(n, { houses:H, ask:st.shown ? -1 : at }), q:"What is the first house called?",
    opts:[{ h:"hundred", r:"Hundreds are inside every house." }, { h:nx, ok:1 }, { h:S2 ? "million" : "billion", r:`${S2 ? "Million" : "Billion"} is the house after that.` }], yes:`1000 ${S2 ? "ones" : "thousands"} make 1 ${nx}, so ${nx} is next.` }; },
  say(lo, hi){ const a = d(lo, hi), t = plain3(), o = plain3(); if(S2) return sayIt(g(0, a, o), [g(0, a > 9 ? Math.floor(a / 10) : a * 10, o), g(0, a, Math.floor(o / 10))], "Read one house and say its name. Then read the next.");
    return sayIt(g(a, t, o), [g(a, o, t), g(a * 10, t, o) < 1e9 ? g(a * 10, t, o) : g(Math.floor(a / 10), t, o)], "Read one house and say its name. Then read the next."); },
  zero(){ const t = d(2, 9) * 10 + d(1, 9), o = d(2, 9), m = d(1, 9), m2 = d(2, 9), yes = "Zeros hold the empty places. We do not say them."; return S2 ? sayIt(g(0, t, o), [g(0, t, o * 100), g(0, t, o * 10)], yes) : sayIt(g(m * 100 + m2, t, o), [g(m * 100 + m2, t * 10, o), g(m * 10 + m2, t, o)], yes); },
  digit(){ const a = plain3(), b = plain3(), h = S2 ? 1 : 0, i = S2 ? 1 : d(0, 1), n = S2 ? g(0, a % 100, b) : g(a, b, plain3()), s = String(a), w = ["hundreds", "tens"][i], ok = s[i], all = [...s].sort(); return { cat:"bm-read", lay:"wide", pic:st => HS.show(n, { houses:H, hto:true, mark:st.shown ? { h, d:i } : null }),
    q:`Which digit is in the <b>${w} of ${NAMES[h + (S2 ? 0 : 0)]}s</b>?`, opts:(S2 ? [s[1], s[2], String(b)[0]].filter((x, k, A) => A.indexOf(x) === k) : all).sort().map(x => ({ h:x, ok:x === ok, r:`Find the ${NAMES[h]} house. Then find its ${w}.` })), yes:`The ${ok} is worth ${M(+ok * T((2 - h) * 3 + 2 - i))}.` }; },
  write0(){ return S2 ? (n => write(n, half(n)))(d(3, 9) * 1000 + d(2, 9) * 100) : (n => write(n, half(n)))(g(d(2, 9), d(2, 9) * 100, 0)); },
  write1(){ const n = S2 ? g(0, d(12, 89), plain3()) : g(d(2, 9), plain3(), plain3()); return write(n, half(n)); },
  write2(){ const n = S2 ? g(0, d(2, 9) * 10, d(2, 9)) : g(d(2, 9), d(2, 9) * 10, d(2, 9)); return write(n, half(n)); },
  which(asWords){ const m = d(2, 9) * 10, t = d(2, 9), n = S2 ? g(0, m, t * 10) : g(m, t, 0), bad = S2 ? [g(0, m, t * 100), g(0, m / 10, t * 10)] : [g(m, t * 100, 0), g(m / 10, t, 0)]; return { cat:"bm-read", lay:"wide", help:asWords, pic:st => st.shown ? HS.show(n, { houses:H }) : told(n), q:`Which number is <b>${asWords ? words(n) : half(n)}</b>?`, mute:true, opts:mix([{ h:N(n), v:n, ok:1 }, ...bad.map(v => ({ h:N(v), v, r:`That is ${half(v)}.` }))]), yes:"Zeros fill the empty places." }; },
  worth(help){ const a = d(2, 9), k = S2 ? d(3, 4) : d(5, 7); let n = 0; for(let e = S2 ? 4 : 7; e > 1; e--) n += (e === k ? a : not(a)) * T(e); return { cat:"bm-value", lay:"wide", help, pic:st => HS.show(n, { houses:H, hto:true, mark:{ h:2 - Math.floor(k / 3), d:2 - k % 3 } }), q:`${help ? `<span class="big">${fmt(n)}</span>` : ""}What is the <b>${a}</b> worth?`, say:`What is the ${a} worth?`,
    opts:choices(a * T(k), v => `To be worth ${M(v)}, the ${a} would be in another place.`, M), yes:`The ${a} is worth ${M(a * T(k))}.` }; },
  words(){ const n = S2 ? g(0, d(21, 98), d(1, 9) * 100) : g(d(1, 9) * 100 + d(11, 19), d(2, 9) * 10, d(1, 9) * 100), p = parts(n), bad = S2 ? [g(0, p[1] * 10, p[2]), g(0, p[1], p[2] / 100)] : [g(p[0], p[1] / 10, p[2]), g(p[0], p[1], p[2] / 100)]; return sayIt(n, [], `That is ${half(n)}.`, { help:true, q:`<span class="big">${fmt(n)}</span>How do you say this number?`, say:"How do you say this number?", opts:mix([{ h:words(n), ok:1 }, ...bad.map(v => ({ h:words(v), r:be(v) }))]) }); },
  writeW(z){ const n = S2 ? (z ? g(0, d(2, 9) * 100, d(2, 9) * 10) : g(0, d(21, 98), d(1, 9) * 100 + d(1, 9))) : z ? g(d(2, 9) * 100, d(2, 9) * 10, d(2, 9)) : g(d(21, 98), d(1, 9) * 100 + d(1, 9), d(2, 9) * 10); return write(n, words(n), { help:true }); },
  leave(){ const a = d(2, 9), b = d(2, 9), c = d(2, 9), n = S2 ? g(0, a * 10, b * 10 + c) : g(a, b * 10, c), w = a * 100 + b * 10 + c; return { cat:"bm-write", lay:"wide", help:true, pic:st => HS.show(st.shown ? w : n, { houses:H }), q:`<span class="big">${fmt(n)}</span><i>Leave out the zeros.</i> What is left?`, say:`Here is ${half(n)}. Leave out the zeros. What is left?`, opts:mix([{ h:N(w), ok:1 }, { h:N(w * 10), r:`${N(w * 10)} still has a zero.` }, { h:"The same number", r:"Without the zeros, the other digits move to new places." }]), yes:`${cap(half(n))} turns into ${w}. Zeros keep the other digits in place.` }; },
  zoe(){ const a = d(2, 9), b = d(2, 9), c = d(2, 9), n = S2 ? g(0, a * 10, b * 10 + c) : g(a, b * 10, c), w = S2 ? a * 1000 + b * 10 + c : g(0, a * 100 + b * 10, c), x = S2 ? a * 100 + b * 10 + c : g(0, a * 10 + b, c); return { cat:"bm-read", lay:"wide", col:true, help:true, pic:() => HS.show(w, { houses:H }), q:`<i>Zoe wants <b>${half(n)}</b>.</i> She writes <b>${N(w)}</b>. What does that say?`, opts:mix([{ h:half(w), ok:1 }, { h:half(n), r:be(n) }, { h:half(x), r:be(x) }]), yes:`A zero is missing. She needs ${N(n)}.` }; },
  more(){ const k = d(2, 8), n = S2 ? g(0, k * 10 + 9, 500) : g(k * 100 + 99, 500, 0), u = S2 ? 1000 : 1e6, a = n + u, w = S2 ? "thousand" : "million"; return { cat:"bm-write", lay:"wide", help:true, pic:st => HS.show(0, { houses:H, digits:st.typed || String(n) }), q:`What is <b>1 ${w} more</b> than <b>${N(n)}</b>?`, pad:{ ans:a, max:H * 3, r:v => `That says ${half(v)}.${hint(v, a)}` }, yes:`${Math.floor(n / u)} ${w} and 1 more is ${Math.floor(a / u)} ${w}.` }; },
  under(){ const n = S2 ? 1e5 : 1e6, w = S2 ? "100 thousand" : "1 million"; return { cat:"bm-write", lay:"wide", help:true, pic:st => HS.show(0, { houses:H, digits:st.typed || String(n) }), q:`What is <b>1 less</b> than <b>${nb(w)}</b>?`, pad:{ ans:n - 1, max:H * 3, r:v => `That says ${half(v)}. ${v < n - 1 ? "Go higher. You want the number just before." : "That is not less."}` }, yes:`1 more than ${N(n - 1)} is ${w}.` }; },
  after(){ const n = S2 ? 999999 : 999999999; return { cat:"bm-read", q:`What comes straight after <b>${N(n)}</b>?`, opts:S2 ? [{ h:"100 thousand", r:"100 thousand is smaller." }, { h:"1 million", ok:1 }, { h:"1 billion", r:"1 billion is much bigger: 1000 million." }] : [{ h:"100 million", r:"100 million is smaller." }, { h:"1 billion", ok:1 }, { h:"10 billion", r:"10 billion is ten times too big." }], yes:S2 ? "All the thousands are full, so the next house opens." : "All three houses are full, so a new house opens." }; }
};

/* =============================================================== five questions for the teacher, before the lesson */
const CHECK = S2 ? [
  ["How many tens make 100?", "10", "build:sweet"], [`What is 10 times as large as 300?`, "3000", "build:sweet"], ["Write in digits: 4 thousand and 30.", "4030", "say:sweet"], ["Write in digits: 26 thousand, 500.", fmt(26500), "say:mild"], [`How many hundreds make ${fmt(10000)}?`, "100", "build:mild"]
] : [
  ["How many hundreds make 1000?", "10", "build:sweet"], [`What is 10 times as large as ${fmt(10000)}?`, fmt(100000), "build:sweet"], ["Write in digits: 45 thousand and 8.", fmt(45008), "say:sweet"], ["Write in digits: 3 million, 20 thousand.", fmt(3020000), "say:mild"], ["How many thousands make 1 million?", "1000", "build:mild"]
];

/* =============================================================== the order of the questions */
const half6 = () => B.lots(500, 3, "half a million"), m2 = (f) => f(R(2, 4));
const PLAN = S2 ? {
  build:{ sweet:() => [B.hundred(), B.ten(2), B.many(3), B.jump(2), B.ten(4)], mild:() => [B.inside(4, 2), B.ten(4), B.inside(5, 3), B.jump(3), B.name(5)], medium:() => [B.hits(R(3, 5), 3, 4), B.some(R(4, 9), 3, true), B.less(4), B.times(R(23, 89), 100), B.lots(100, 3)], spicy:() => [B.ari(4, 2), B.times(R(23, 89), 1000), B.lots(R(2, 9) * 10, 2), B.lots(1000, 2), B.name(5)] },
  say:{ sweet:() => [Y.house(), Y.say(3, 9), Y.say(23, 89), Y.zero(), Y.write0()], mild:() => [Y.say(123, 689), Y.digit(), Y.write1(), Y.write2(), Y.worth()], medium:() => [Y.words(), Y.which(true), Y.writeW(0), Y.worth(true), Y.leave()], spicy:() => [Y.writeW(1), Y.zoe(), Y.more(), Y.under(), Y.after()] },
  quiz:{ sweet:() => [B.some(R(2, 6), 3), B.many(one([2, 3])), Y.say(3, 9), Y.say(23, 89), Y.zero(), Y.write0()], mild:() => [B.inside(one([4, 5]), one([2, 3])), B.ten(4), Y.say(123, 689), Y.write1(), Y.write2(), Y.worth()],
    medium:() => [B.hits(R(3, 5), 3, 4), B.some(R(4, 9), 3, true), B.times(R(23, 89), 100), B.less(one([4, 5])), Y.words(), Y.writeW(0), Y.worth(true), Y.leave()], spicy:() => [B.ari(4, 2), B.times(R(23, 89), 1000), B.lots(R(2, 9) * 10, 2), B.lots(1000, 2), Y.writeW(1), Y.zoe(), Y.more(), Y.under()] }
} : {
  build:{ sweet:() => [B.hundred(), B.ten(2), B.many(3), B.ten(4), B.many(5), B.jump(4)], mild:() => [B.inside(6, 4), B.inside(6, 3), B.ten(6), B.name(8), B.inside(9, 6), B.pair()], medium:() => [B.hits(R(2, 4), 5, 6), B.some(R(4, 9), 5, true), half6(), B.less(6), B.big(), m2(m => B.lots(m * 1000, 6))], spicy:() => [B.ari(6, 3), m2(m => B.lots(m * 100, 4)), B.metres(), B.lots(500, 6, "half a billion"), B.line(), B.secs()] },
  say:{ sweet:() => [Y.house(), Y.say(12, 89), Y.digit(), Y.zero(), Y.write0()], mild:() => [Y.say(123, 689), Y.write1(), Y.write2(), Y.worth(), Y.which()], medium:() => [Y.words(), Y.which(true), Y.writeW(0), Y.worth(true), Y.leave()], spicy:() => [Y.writeW(1), Y.zoe(), Y.more(), Y.under(), Y.after()] },
  quiz:{ sweet:() => [B.some(R(2, 9), 5), B.many(one([4, 5])), Y.say(12, 89), Y.digit(), Y.zero(), Y.write0()], mild:() => [B.inside(6, one([3, 4])), B.inside(9, 6), Y.say(123, 689), Y.write1(), Y.write2(), Y.worth()],
    medium:() => [B.hits(R(2, 4), 5, 6), B.some(R(4, 9), 5, true), one([half6, B.big])(), m2(m => B.lots(m * 1000, 3)), Y.words(), Y.writeW(0), Y.worth(true), Y.leave()], spicy:() => [B.ari(6, 3), m2(m => B.lots(m * 100, 4)), B.metres(), B.lots(500, 6, "half a billion"), Y.writeW(1), Y.zoe(), Y.more(), one([Y.under, Y.after])()] }
};
PLAN.check = { sweet:() => CHECK.map(c => ({ q:c[0] })) };
const CATS = { "bm-ten":"Ten of these make one of those", "bm-thousand":"A thousand of these", "bm-times":"10, 100 or 1000 times as large", "bm-read":"Reading big numbers", "bm-write":"Writing big numbers", "bm-value":"What a digit is worth" };
const LEVELS = { sweet:"pictures all the way.", mild:"bigger numbers, with pictures.", medium:"pictures when you ask.", spicy:"mistakes to fix and big ideas." };
const TOP = S2 ? 5 : 6, lead = S2 ? `How big is ${fmt(10000)}?` : "How big is 1 million?";
return { B, Y, PLAN, S2, CHECK, CATS, LEVELS, lead, THING };
})();
