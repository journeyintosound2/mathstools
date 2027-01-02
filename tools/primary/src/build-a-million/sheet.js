/* Build a Million: what the worksheet creator can put on a page. help: 2 the whole picture, 1 some of it, 0 none. i: which one of this kind it is on the page. */
(function(){
const { fmt, words, half, R, one, mix } = PK, { A, why, K } = PM, S2 = BM.S2, T = k => Math.pow(10, k), nb = h => `<span class="nb">${h}</span>`, N = v => nb(fmt(v)), nm = BMB.nm;
const H = S2 ? 2 : 3, d = R, g = (m, t, o) => (S2 ? 0 : m * 1e6) + t * 1000 + o, parts = n => [Math.floor(n / 1e6), Math.floor(n / 1000) % 1000, n % 1000].slice(3 - H), NM = ["million", "thousand", "ones"].slice(3 - H);
const p3 = () => { let v; do v = R(123, 987); while(/0|(\d)\d*\1/.test(String(v))); return v; }, cap = s => s[0].toUpperCase() + s.slice(1), list = a => `<ol>${a.map(x => `<li>${x}</li>`).join("")}</ol>`;
const E = S2 ? 4 : 6, hi = T(E - 1), lo = T(E - 2), th = T(E - 3), TOP = S2 ? N(1e4) : "1 million", U = ["ones", "tens", "hundreds", "thousands", "ten thousands", "hundred thousands", "millions", "ten millions"];
/* a number is not used twice on a sheet */
let used = new Set(); const fresh = f => { let v, n = 0; do v = f(); while(used.has(v) && n++ < 40); used.add(v); if(used.size > 60) used = new Set([v]); return v; };
const houses = (n, empty) => { const s = String(n).padStart(H * 3, " "); return `<span class="hz">${NM.map((m, i) => `<span>${[...s.slice(i * 3, i * 3 + 3)].map(c => `<b class="${empty ? "g" : ""}">${c === " " || (empty && !K.on) ? "" : c}</b>`).join("")}<i>${m}</i></span>`).join("")}</span>`; };
/* the mat on paper. lines: "cells", "rows" or "" (only the outline, with ticks). show: parts coloured for the student; on the answer page v is always coloured */
function mat(v, show, lines, mm, tag){
  const a = 100, c = UN.fam(E - 1), rows = Math.floor(v / hi), cells = Math.floor(v % hi / lo), thin = v % lo / th, on = show || K.on; let s = "", l = "";
  if(on){ for(let i = 0; i < rows; i++) s += `<rect x="0" y="${a - (i + 1) * 10}" width="100" height="10" fill="${c[0]}"/>`; if(cells) s += `<rect x="0" y="${a - (rows + 1) * 10}" width="${cells * 10}" height="10" fill="${c[0]}"/>`; if(thin) s += `<rect x="${cells * 10}" y="${a - rows * 10 - thin}" width="10" height="${thin}" fill="${c[0]}"/>`; }
  const ln = lines || (K.on ? "cells" : ""); if(ln) for(let i = 1; i < 10; i++) l += `M0 ${i * 10}H100`; else for(let i = 1; i < 10; i++) l += `M0 ${i * 10}h2.500`; if(ln === "cells") for(let i = 1; i < 10; i++) l += `M${i * 10} 0V100`;
  const lab = tag ? `<g font-size="9.600" font-weight="700" fill="#10233f"><path d="M102.500 ${a - 9.6}v9.200M101.200 ${a - 9.6}h2.600M101.200 ${a - .4}h2.600M95 5h9" stroke="#10233f" stroke-width=".8" fill="none"/><circle cx="95" cy="5" r="1.400"/><text x="107" y="${a - 1.5}">A row is ${fmt(hi)}</text><text x="107" y="8.500">A square is ${fmt(lo)}</text></g>` : "", W = tag ? 207 : 102;
  return `<svg viewBox="-1 -1 ${W} 102" style="width:${mm * W / 102}mm;height:${mm}mm;display:block" aria-hidden="true">${s}<path d="${l}" stroke="#5b6f92" stroke-width=".45" fill="none"/><rect width="100" height="100" fill="none" stroke="#33456a" stroke-width=".9"/>${lab}</svg>`;
}
const two = (pic, txt) => `<div class="pic2">${pic}<div>${txt}</div></div>`;
const aNum = l => fresh(() => d(2, 8) * hi + d(1, 9) * lo), aZero = () => fresh(() => d(2, 8) * hi + d(2, 9) * th), stripN = S2 ? "strips" : "long strips";
const chain = (a, hide, lab, k) => `<div class="ch">${a.map((v, i) => `${i ? `<em>${lab || "&nbsp;"}</em>` : ""}<span class="bx${hide.includes(i) ? " g" : ""}">${hide.includes(i) && !K.on ? "" : k ? k(v) : fmt(v)}</span>`).join("")}</div>`;

/* =============================================================== A. Make it */
const MAKE = {
  shade(l, h){ const v = l === "sweet" || l === "mild" ? aNum(l) : h ? aNum(l) : fresh(() => d(2, 8) * hi + 5 * lo), mm = 36; return { h:() => two(mat(v, false, h === 2 ? "cells" : h === 1 ? "cells" : "", mm, h === 2), `<p>The whole square is <b>${TOP}</b>.</p><p>${h ? "" : "Draw the lines you need. "}Shade <b>${N(v)}</b>.</p>${K.on ? `<p style="color:#15803d;font-weight:800">${Math.floor(v / hi)} rows and ${v % hi / lo} squares</p>` : ""}`) }; },
  pieces(l, h){ const a = d(2, 4), b = d(1, 4), v = fresh(() => a * hi + b * lo), sp = l === "spicy" || l === "medium", want = a + b, more = want + 9, row = (x, y, n, show) => `<tr>${[x, y].map(q => `<td class="${show ? "" : "g"}">${show || K.on ? q : ""}</td>`).join("")}<td class="q">${n}</td></tr>`;
    return { h:() => `<p>Make <b>${N(v)}</b> in ${sp ? "three" : "two"} ways.</p><div class="pic2">${h === 2 ? PB.draw(E, { [E - 1]:a, [E - 2]:b }, { a:400, len:false, style:"width:34mm;height:34mm" }) : ""}<table class="ty"><tr><th>Pieces of ${N(hi)}</th><th>Pieces of ${N(lo)}</th><th>How many pieces?</th></tr>${row(a, b, want, h === 2)}${row(a - 1, b + 10, more)}${sp ? row(a - 2 >= 0 ? a - 2 : 0, b + 20, want + 18) : ""}</table></div>` }; },
  zero(l, h){ const v = aZero(), c = BMB.std(E, v); return { h:() => `<p>How many of each piece make <b>${N(v)}</b>?</p><table class="ty"><tr>${[hi, lo, th].map(x => `<th>${N(x)}</th>`).join("")}</tr><tr>${[E - 1, E - 2, E - 3].map(e => `<td class="g">${K.on ? c[e] : ""}</td>`).join("")}</tr></table>` }; },
  cards(l){ const a = mix([1, 2, 3, 4, 5, 6, 7, 8, 9]), dg = S2 ? [0, 0, a[0], a[1], a[2]] : [0, 0, 0, a[0], a[1], a[2], a[3]], up = dg.slice().sort((x, y) => y - x), nz = dg.filter(Boolean).sort((x, y) => x - y), low = [nz[0], ...dg.filter(x => !x), ...nz.slice(1)], sh = mix(dg), near = closest(dg, S2 ? 10000 : 1e6);
    return { h:() => `<p>Use every digit once. Don't start with 0.</p><div class="cards">${sh.map(c => `<b>${c}</b>`).join("")}</div>` + list([`The largest number: ${A(fmt(+up.join("")), "l")}`, `The smallest number: ${A(fmt(+low.join("")), "l")}`].concat(l === "sweet" || l === "mild" ? [] : [`The closest to <b>${nm(near.to)}</b>: ${A(fmt(near.v), "l")}`])) }; }
};
/* every number these digits make; a target in the middle that exactly one of them is closest to */
function closest(dg, u){ const all = new Set(); (function go(h, left){ if(!left.length){ if(h[0] !== "0") all.add(+h); return; } left.forEach((c, i) => go(h + c, left.slice(0, i).concat(left.slice(i + 1)))); })("", dg.map(String)); const v = [...all].sort((a, b) => a - b), ok = []; for(let t = 3; t < 9; t++){ const r = v.map(x => [Math.abs(x - t * u), x]).sort((a, b) => a[0] - b[0]); if(r[0][0] && r[1][0] > r[0][0] && r[0][1] !== v[0] && r[0][1] !== v[v.length - 1]) ok.push({ to:t * u, v:r[0][1] }); } return one(ok); }

/* =============================================================== B. Say it, C. Write it */
const told = n => parts(n).map((v, i) => `${A(v, "s")} ${i < H - 1 ? NM[i] : ""}`).join(" ");
const nums = l => S2 ? { sweet:[d(12, 89) * 1000 + p3(), d(2, 8) * 10000 + 5000 + d(2, 9)], mild:[p3() * 1000 + p3(), g(0, d(2, 9) * 10 + d(1, 9), d(2, 9))], medium:[g(0, d(21, 98), d(1, 9) * 100), g(0, d(2, 9) * 100 + d(2, 9), d(2, 9) * 10)], spicy:[g(0, d(2, 9) * 100, d(11, 19)), g(0, d(2, 9) * 10, d(2, 9))] }[l]
  : { sweet:[g(d(12, 89), p3(), p3()), g(d(2, 9) * 100 + d(2, 9), d(21, 98), d(2, 9))], mild:[g(p3(), p3(), p3()), g(d(2, 9) * 10 + d(1, 9), d(2, 9) * 10, d(2, 9))], medium:[g(d(2, 9), d(21, 98), d(1, 9) * 100), g(d(2, 9) * 100 + d(11, 19), d(2, 9) * 100, d(2, 9) * 10)], spicy:[g(d(2, 9) * 10, d(2, 9) * 100 + d(2, 9), d(11, 19)), g(d(2, 9) * 100, d(2, 9), d(2, 9) * 10)] }[l];
const NAME = {
  houses(l, h, i){ const q = nums(l), a = l === "sweet" ? [q[i % 2]] : q; return { h:() => `<p>Say the number. Then fill the gaps.</p>` + list(a.map(n => `<span style="display:grid;gap:1mm">${h === 2 ? houses(n) : `<span class="dg2">${fmt(n)}</span>`}<span>${told(n)}</span></span>`)) }; },
  words(l){ const a = nums(l === "mild" ? "medium" : l); return { cls:"loose", h:() => `<p>Write these in words.</p>` + list(a.map(n => `<b class="dg2">${fmt(n)}</b><span class="ln2">${K.on ? cap(words(n)) : ""}</span>`)) }; },
  mat(l, h){ const v = aNum(l); return { h:() => two(mat(v, true, h === 2 ? "cells" : "rows", 38, h === 2), `<p>The whole square is <b>${TOP}</b>.</p><p>How much is shaded? ${A(fmt(v), "")}</p>`) }; }
};
const WRITE = {
  houses(l, h){ const a = nums(l), w = l === "medium" || l === "spicy" ? n => cap(words(n)) : half; return { cls:h === 2 ? "" : "loose", h:() => h === 2 ? `<p>Put these numbers in the houses.</p>` + list(a.map(n => `<span class="two" style="grid-template-columns:minmax(0,1fr) auto"><span>${w(n)}</span>${houses(n, true)}</span>`)) : `<p>Write these in digits.</p>` + list(a.map(n => `<span class="two" style="grid-template-columns:minmax(0,1fr) auto"><span>${w(n)}</span>${A(fmt(n), "l")}</span>`)) }; },
  zeros(l, h){ const a = mix([2, 3, 4, 5, 6, 7, 8, 9]), n = S2 ? g(0, a[0] * 10, a[1]) : g(a[0], a[1] * 10, a[2]); return { h:() => `<p><b>${cap(half(n))}</b>: the zeros are missing. ${h === 2 || h === 1 ? "Put them in." : "Write the number."}</p>` + (h ? `<span class="hz">${parts(n).map((v, i) => `<span>${[...(i ? String(v).padStart(3, "0") : String(v).padStart(3, " "))].map(c => `<b class="${c === "0" ? "g" : ""}">${c === " " || (c === "0" && !K.on) ? "" : c}</b>`).join("")}<i>${NM[i]}</i></span>`).join("")}</span>` : `<span class="two" style="grid-template-columns:auto auto;justify-content:start"><span class="dg2">${String(n).replace(/0/g, "&nbsp;&nbsp;").replace(/(\d)/g, "$1 ")}</span>${A(fmt(n), "l")}</span>`) }; },
  worth(l){ const es = (S2 ? mix([2, 3, 4, 5]) : mix([3, 4, 5, 6, 7])).slice(0, 2), u = es.map(e => { const s = String(S2 ? g(0, p3(), p3()) : g(p3(), p3(), p3())), i = s.length - 1 - e; return { s, i, v:+s[i] * T(e) }; }); return { cls:"loose", h:() => `<p>What is the underlined digit worth?</p>` + list(u.map(x => `<span class="dg2" style="display:inline-block;min-width:62mm">${[...x.s].map((c, j) => (j && (x.s.length - j) % 3 === 0 ? "&nbsp;" : "") + (j === x.i ? `<u>${c}</u>` : c)).join("")}</span>${A(fmt(x.v), "l")}`)) }; }
};

/* =============================================================== D. Count on and back: each row goes over the place where ten of them make one of the next */
function run(e, dir, n){ const u = T(e), at = d(2, 8) * T(e + 1), back = d(1, 2); return Array.from({ length:n }, (x, i) => at + dir * (i - back) * u); }
const COUNT = {
  chain(l, h){ const es = mix(S2 ? { sweet:[2, 3], mild:[2, 3], medium:[1, 2, 3], spicy:[2, 3, 1] }[l] : { sweet:[4, 5], mild:[4, 5], medium:[3, 4, 5], spicy:[4, 3, 5] }[l]), a = run(es[0], 1, 5), b = run(es[1], -1, 5), w = e => h ? `<b>${U[e]}</b>` : "";
    return { h:() => (h ? `<p>Count on in ${w(es[0])}${h === 2 ? `: ${N(T(es[0]))} more each time` : ""}.</p>` : `<p>Find the step. Then carry on.</p>`) + chain(a, h === 2 ? [2, 3, 4] : h === 1 ? [1, 2, 3, 4] : [0, 3, 4], "") + (h ? `<p>Count back in ${w(es[1])}${h === 2 ? `: ${N(T(es[1]))} less each time` : ""}.</p>` : "") + chain(b, h === 2 ? [2, 3, 4] : h === 1 ? [1, 2, 3, 4] : [0, 3, 4], "") }; },
  next(l){ const top = S2 ? 1e5 : 1e6, k = d(2, 8), Q = [[`1 more than ${N(k * top / 10 - 1)}`, k * top / 10], [`1 less than ${nm(top)}`, top - 1], [`${nm(top / 100)} more than ${N(k * top / 10 + 9 * top / 100)}`, (k + 1) * top / 10], [`${nm(top / 10)} less than ${N(top + top / 20)}`, top - top / 20]], a = mix(Q).slice(0, l === "spicy" ? 2 : 3); return { cls:"loose", h:() => `<p>Work these out.</p>` + list(a.map(w => `<span class="lb m">${w[0]}</span>${A(fmt(w[1]), "l")}`)) }; }
};

/* =============================================================== E. Other names: how many of these make it? */
const RENAME = {
  times(l, h){ const a = S2 ? [10, 100, 1000, 10000, 100000] : [100, 1000, 10000, 100000, 1000000], hd = h === 2 ? [1, 3] : h === 1 ? [1, 2, 4] : [0, 1, 3, 4]; return { h:() => `<p>Each one is <b>10 times as large</b>. Fill the gaps.</p>` + chain(a, hd, h === 2 ? "&times; 10" : "") }; },
  make(l, h){ const k = d(2, 8), q = { sweet:[[10, hi, E], [k, hi, 0], [10, lo, E - 1]], mild:[[100, lo, E], [k * 10, lo, 0], [1000, th, E]], medium:[[k * 10, hi, 0], [k * 100, lo, 0], [S2 ? 100 : 1000, S2 ? 1000 : 1e6, 0]], spicy:[[k * 100, lo, 0], [500, S2 ? 100 : 1e6, 0], [d(2, 9) * 100, th, 0]] }[l], ask = mix(q).slice(0, l === "spicy" || l === "medium" ? 2 : 3), nmU = v => nm(v) === fmt(v) ? N(v) : nb(nm(v)); return { h:() => `<p>How many?</p>` + list(ask.map(x => `${A(fmt(x[0]), "s")} pieces of ${nmU(x[1])} make ${nmU(x[0] * x[1])}`)) }; },
  strips(l, h){ const a = mix([2, 3, 4, 5, 6, 7, 8, 9]), t = [[a[0], 1], [a[1] + 10, 0], [a[2] * 10, 1]]; return { h:() => `<p>One ${S2 ? "strip" : "long strip"} is <b>${N(hi)}</b>. Fill the gaps.</p>` + list(t.map(r => `${r[1] ? r[0] : A(r[0], "s")} ${stripN} make ${r[1] ? A(nm(r[0] * hi)) : N(r[0] * hi)}`)) }; }
};

/* =============================================================== F. Put it right, G. Explain it */
const line = a => `<span class="bl f" style="text-align:left;font-size:12.5pt;font-weight:700">${K.on ? a : ""}</span>`;
const FIX = {
  said(l, h, i){ const a = mix([2, 3, 4, 5, 6, 7, 8, 9]), M = S2 ? [[`10 hundreds make ${N(10000)}.`, `100 hundreds make ${N(10000)}. 10 hundreds make 1000.`], [`${N(a[4] * 1000 + a[5])} says ${a[4]}0 thousand and ${a[5]}.`, `It says ${a[4]} thousand and ${a[5]}.`], [`1 less than ${N(50000)} is ${N(40000)}.`, `It is ${N(49999)}.`], [`After ${N(9900)}, counting in hundreds, comes ${N(91000)}.`.replace(N(91000), N(9910)), `${N(10000)} comes next. ${N(9910)} is only 10 more.`]]
      : [["100 thousands make 1 million.", `1000 thousands make 1 million. 100 thousands make ${N(1e5)}.`], [`${N(a[4] * 1e5 + a[5])} says ${a[4]} million and ${a[5]}.`, `It says ${a[4]}00 thousand and ${a[5]}.`], ["1 less than 1 million is 900 thousand.", `It is ${N(999999)}.`], [`After ${N(990000)}, counting in ten thousands, comes ${N(991000)}.`, `1 million comes next. ${N(991000)} is only 1000 more.`]], q = mix(M).slice(0, 2); return { cls:"loose", h:() => `<p>Both of these are wrong. Put them right.</p>` + list(q.map(m => `${m[0]}<br>${line(m[1])}`)) }; },
  shaded(l, h){ const a = d(3, 7), b = d(2, 8), v = fresh(() => a * hi + b * th), bad = a * hi + b * lo; return { h:() => `<div class="pic2">${K.on ? mat(v, true, "cells", 38) : `<svg viewBox="0 0 1 1" style="display:none"></svg>${shown(bad, 38)}`}<div><p>The whole square is <b>${TOP}</b>. Sam wanted <b>${N(v)}</b>.</p><p>What did he shade? ${A(fmt(bad), "")}</p><p>Put it right on the picture.</p></div></div>` }; }
};
function shown(v, mm){ return mat(v, true, "cells", mm); }
const WHY = S2 ? {
  sweet:[["Where could you see <b>1000</b> of something? Draw it or write it.", "Many answers. Ask how they know it is about 1000."], ["Why do <b>10 hundreds</b> make <b>1000</b>? Draw it.", "Ten small squares in a row make a strip of 1000."]],
  mild:[["Why does <b>40 thousand and 7</b> need so many zeros?", `${fmt(40007)}. Each zero holds an empty place, so the 4 stays in the tens of thousands.`], [`What comes after <b>${N(9900)}</b> when you count in hundreds? How do you know?`, `${fmt(10000)}. Ten hundreds make one more thousand, and ten thousands make ${fmt(10000)}.`]],
  medium:[[`How many <b>hundreds</b> make <b>${N(10000)}</b>? Show how you know.`, `100. Ten hundreds make 1000, and ten thousands make ${fmt(10000)}: 10 lots of 10.`], ["What goes wrong if you leave out a zero? Use your own number.", "The other digits move to other places, so it is a different number."]],
  spicy:[[`Is <b>1000</b> closer to 0 or to <b>${N(1e5)}</b>? How much closer? Show it on a line.`, `Much closer to 0. It takes 100 thousands to get to ${fmt(1e5)}, and this is only the first.`], ["Make a number with 14 pieces of paper. Now make it with 5 pieces. Explain.", "Join ten of one size into one of the next: 9 fewer pieces, the same number."]]
} : {
  sweet:[["Where could you see <b>1 million</b> of something? Draw it or write it.", "Many answers. Ask how they know it is about 1 million."], ["Why do <b>10 hundred thousands</b> make <b>1 million</b>? Draw it.", "Ten long strips fill the square metre."]],
  mild:[["Why does <b>4 million and 7</b> need so many zeros?", `${fmt(4000007)}. Each zero holds an empty place, so the 4 stays in the millions.`], [`What comes after <b>${N(990000)}</b> when you count in ten thousands? How do you know?`, "1 million. Ten ten thousands make one more hundred thousand, and ten of those make 1 million."]],
  medium:[["How many <b>thousands</b> make <b>1 million</b>? Show how you know.", `1000. Ten thousands make ${fmt(10000)}, ten of those make ${fmt(1e5)}, and ten of those make 1 million: 10 &times; 10 &times; 10.`], ["What goes wrong if you leave out a zero? Use your own number.", "The other digits move to other places, so it is a different number."]],
  spicy:[["Is <b>1 million</b> closer to 0 or to <b>1 billion</b>? How much closer? Show it on a line.", "Much closer to 0. It takes 1000 millions to get to 1 billion, and this is only the first."], ["Make a number with 14 pieces of paper. Now make it with 5 pieces. Explain.", "Join ten of one size into one of the next: 9 fewer pieces, the same number."]]
};
const pick = (o, l, a) => (lv, h, i) => { const k = a[lv]; return o[k[i % k.length]](lv, h, i); };
const SECTIONS = [
  { id:"make", name:"Make it", small:"shade, pieces, digit cards", make:pick(MAKE, 0, { sweet:["shade", "pieces", "cards"], mild:["shade", "zero", "pieces", "cards"], medium:["pieces", "shade", "cards"], spicy:["cards", "pieces", "shade"] }) },
  { id:"name", name:"Say it", small:"from digits to words", make:pick(NAME, 0, { sweet:["houses", "mat"], mild:["houses", "mat", "words"], medium:["words", "mat", "houses"], spicy:["words", "mat"] }) },
  { id:"write", name:"Write it", small:"from words to digits", make:pick(WRITE, 0, { sweet:["houses", "zeros", "worth"], mild:["houses", "worth", "zeros"], medium:["houses", "worth", "zeros"], spicy:["houses", "zeros", "worth"] }) },
  { id:"count", name:"Count", small:"on and back, over a ten", make:pick(COUNT, 0, { sweet:["chain"], mild:["chain", "next"], medium:["chain", "next"], spicy:["next", "chain"] }) },
  { id:"rename", name:"Other names", small:"how many of these make it?", make:pick(RENAME, 0, { sweet:["make", "times", "strips"], mild:["make", "times", "strips"], medium:["make", "strips", "times"], spicy:["make", "strips", "times"] }) },
  { id:"fix", name:"Put it right", small:"someone's mistake", make:pick(FIX, 0, { sweet:["shaded", "said"], mild:["shaded", "said"], medium:["said", "shaded"], spicy:["said", "shaded"] }) },
  { id:"why", name:"Explain it", small:"with room to answer", make:(l, h, i) => { const w = WHY[l][i % 2]; return { cls:"gr", h:() => `<p>${w[0]}</p>${why(w[1])}` }; } }
];
const SETS = {
  one:{ name:"One page", num:{ make:1, name:1, write:1, count:1, rename:1, why:1 } },
  more:{ name:"More help", num:{ make:2, name:1, write:1, count:1 }, help:"2" },
  on:{ name:"Further", num:{ make:1, count:1, rename:1, fix:2, why:1 }, help:"0" },
  home:{ name:"Homework", num:{ name:1, write:2, count:1, rename:1, why:1 } }
};
/* the board from the tool, with the answer left out */
function board(q, l){
  if(q.board === "say"){ const n = +q.n; return n ? { h:() => `<p>Write this number in words.</p><span style="display:grid;gap:1mm">${houses(n)}<span class="ln2">${K.on ? cap(words(n)) : ""}</span></span>` } : null; }
  const M = +q.mat, n = {}; (q.n || "").split("-").forEach(x => { const p = x.split(".").map(Number); if(p.length === 2 && p.every(Number.isFinite)) n[p[0]] = Math.min(100, p[1]); }); const v = PB.val(n); if(!M || !v || v > T(M)) return null; const z = PB.sizes(M), std = BMB.std(M, v), row = M % 2;
  return { h:() => `<div class="pic2"${row ? ' style="grid-template-columns:minmax(0,1fr)"' : ""}>${PB.draw(M, n, { a:400, style:row ? "width:150mm;height:24mm" : "width:46mm;height:51mm" })}<div><p>The whole ${row ? "strip" : "square"} is <b>${nm(T(M))}</b>.</p><p>How much paper is there? ${A(fmt(v), "")}</p><p>${z.map(e => `${A(std[e], "s")} of ${N(T(e))}`).slice(0, 3).join(", ")}</p></div></div>` };
}
window.BMS = { SECTIONS, SETS };
PM.start({ name:S2 ? "Build Ten Thousand" : "Build a Million", code:S2 ? "MA2-RN-01" : "MA3-RN-01", stage2:S2, sections:SECTIONS, sets:SETS, board });
})();
