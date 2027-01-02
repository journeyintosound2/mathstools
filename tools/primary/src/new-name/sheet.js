/* Same Number, New Name: what the worksheet creator can put on a page. help: 2 the whole picture, 1 some of it, 0 none. i: which one of this kind it is on the page. */
(function(){
const { fmt, R, one, mix } = PK, { T, UNIT, u1, u, U, N, nb, list:names, and, val, two } = NU, { A, why, K } = PM, S2 = NW.S2, d = R, diff = NW.diff, { setOf, at, V, E, h:H, t:TT, M } = NWB;
const list = a => `<ol>${a.map(x => `<li>${x}</li>`).join("")}</ol>`, cap = s => s[0].toUpperCase() + s.slice(1);
const gap = (v, c) => A(fmt(v), c || "s"), gu = (v, k, e) => nb(`${gap(v)} ${UNIT[k]}${e || ""}`), D = v => A(fmt(v), "l"), ring = (on, h) => `<span class="rg${on && K.on ? " on" : ""}">${h}</span>`, line = a => `<span class="bl f" style="text-align:left;font-size:12.5pt;font-weight:700">${K.on ? a : ""}</span>`;
const pick = (a, b) => { let v; do v = two(a, b); while(v % 10 === 1); return v; }, digs = k => { let v; do v = diff(k); while(/1/.test(v)); return v; };
/* a number is not used twice on a sheet */
let used = new Set(); const fresh = f => { let v, n = 0; do v = f(); while(used.has(v) && n++ < 40); used.add(v); if(used.size > 80) used = new Set([v]); return v; };
/* how many digits a number has at each level, and the place a name is taken from */
const LEN = S2 ? { sweet:3, mild:4, medium:4, spicy:5 } : { sweet:4, mild:7, medium:7, spicy:8 }, num = l => fresh(() => S2 || LEN[l] < 7 ? digs(LEN[l]) : digs(LEN[l] - 3) * 1000);
const SP = { sweet:setOf.sweet, mild:setOf.mild, medium:setOf.medium, spicy:setOf.medium }, pair = l => l === "medium" || l === "spicy" ? setOf.mild : SP[l];

/* ---- pictures */
const COL = ["#a9c8ff", "#86cdb9", "#d3bcfb", "#ffd58a"];
/* n pieces of 10^e, not in rows of ten, so lots of ten have to be counted; the answer page colours each lot */
function pieces(e, n){ const st = e % 2, w = st ? 30 : 7, h = st ? 3 : 7, gx = st ? 3.6 : 1.6, gy = 1.6, c = st ? Math.ceil(n / 4) : 12, tens = Math.floor(n / 10) * 10; let s = "", X = 0, Y = 0;
  for(let i = 0; i < n; i++){ const x = (st ? Math.floor(i / c) : i % c) * (w + gx), y = (st ? i % c : Math.floor(i / c)) * (h + gy); X = Math.max(X, x + w); Y = Math.max(Y, y + h); s += `<rect x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${w}" height="${h}" fill="${K.on && i < tens ? COL[Math.floor(i / 10)] : "#fff"}" stroke="#33456a" stroke-width=".35"/>`; }
  return `<svg viewBox="-.3 -.3 ${(X + .6).toFixed(1)} ${(Y + .6).toFixed(1)}" style="width:${(X + .6).toFixed(1)}mm;height:${(Y + .6).toFixed(1)}mm;display:block" aria-hidden="true">${s}</svg>`; }
/* a folding strip on paper. blank: the names are left out for the student to write */
const strip = (n, a, blank) => { const s = String(n), L = s.length; return `<span class="hz fs">${a.map((k, i) => { const b = L - (i ? a[i - 1] : L), g = s.slice(b, L - k); return `<span style="grid-template-columns:repeat(${g.length},minmax(8mm,1fr))">${[...g].map(c => `<b>${c}</b>`).join("")}<i${blank ? ` class="gp"` : ""}>${blank && !K.on ? "" : UNIT[k].replace(" ", "<br>")}</i></span>`; }).join("")}</span>`; };
/* digits with room between them for a line. cut: after the place k, drawn on the answer page (or always, when show is true) */
const digits = (n, k, lab, show) => { const s = String(n), L = s.length; return `<span class="spl${lab ? " lb2" : ""}">${[...s].map((c, i) => { const p = L - 1 - i; return `<b class="${p === k && k > 0 && (show || K.on) ? "ct" + (show ? " bk" : "") : ""}">${lab ? `<small>${UNIT[p].replace(" ", "<br>")}</small>` : ""}${c}</b>`; }).join("")}</span>`; };
const trade = (s, c, mm) => TB.draw(s[0], s[1], Object.fromEntries(c.map((n, i) => [s[0] - i, n])), { w:620, h:mm * 620 / 150, style:`width:${150}mm;display:block` });
const heads = s => `<span class="tbh" style="grid-template-columns:repeat(${s[0] - s[1] + 1},1fr)">${Array.from({ length:s[0] - s[1] + 1 }, (x, i) => `<b>${UNIT[s[0] - i]}</b>`).join("")}</span>`;
const gaps = (n, a) => NX.counts(n, a).filter(x => x[1]).map(x => gu(x[1], x[0])).join(" and "), full = (n, a) => and(NX.counts(n, a).filter(x => x[1]));
const chain = (a, hide) => `<div class="ch">${a.map((v, i) => `${i ? "<em>&nbsp;</em>" : ""}<span class="bx${hide.includes(i) ? " g" : ""}">${hide.includes(i) && !K.on ? "" : fmt(v)}</span>`).join("")}</div>`;

/* =============================================================== A. Make it */
const MAKE = {
  cut(l, h){ const top = LEN[l] - 1, ks = l === "sweet" ? [1, top - 1] : mix([top - 1, top - 2, 1 + (S2 ? 0 : 2)]), pr = [...new Set(ks)].filter(k => k > 0 && k < top + 1).slice(0, 2).map(k => [num(l), k]); return { h:() => `<p>${h === 2 ? "Draw a line, so the number says this." : "Draw a line in each number, so that it says this."}</p>` + list(pr.map(p => h === 2 ? `<span class="cuu"><b>${full(p[0], [p[1], 0])}</b>${digits(p[0], p[1], true)}</span>` : `<span class="two cu"><span>${digits(p[0], p[1])}</span><b>${full(p[0], [p[1], 0])}</b></span>`)) }; },
  ring(l, h){ const e = pair(l)[1], n = pick(21, 38); return { h:() => `<p>Each piece is <b>${N(T(e))}</b>. Ring lots of ten.</p>${pieces(e, n)}<p style="margin:2mm 0 0">${h ? `${gu(Math.floor(n / 10), e + 1)} and ${gu(n % 10, e, ".")} ${nb(`The number is ${A(fmt(n * T(e)), "")}.`)}` : `What number is it? ${A(fmt(n * T(e)), "")}`}</p>` }; },
  draw(l){ const s = pair(l), a = d(2, 3), b = d(2, 6), v = fresh(() => V(s, [a, b])); return { h:() => `<p>Trade 1 ${u1(s[0], 1)} for ${UNIT[s[1]]}. Draw what you have now.</p>${heads(s)}<span class="fr2">${trade(s, [a, b], 30)}</span><span class="fr2 em">${K.on ? trade(s, [a - 1, b + 10], 30) : ""}</span>` }; }
};

/* =============================================================== B. Name it */
const NAME = {
  strip(l, h){ const n = num(l), L = String(n).length, t = L - 1, ok = a => a.filter(k => k < L), all = l === "sweet" ? [ok([t, t - 1, 0]), [t - 1, 0]] : S2 ? [[t - 1, 0], [1, 0]] : [[t - 1, 3], [3]]; const A1 = all.map(a => S2 || l === "sweet" ? a : a.concat(0)); return { cls:h ? "" : "loose", h:() => `<p>${h === 2 ? "What does each strip say? Fill the gaps." : h ? "What does each strip say?" : "The names are missing. Write them, then write what it says."}</p><div class="fo">${A1.map(a => `${strip(n, a, !h)}<span>${h === 2 ? gaps(n, a) : line(full(n, a))}</span>`).join("")}</div>` }; },
  pieces(l, h){ const s = h === 2 ? pair(l) : SP[l], c = s[0] - s[1] > 1 ? [d(2, 3), d(11, 16), d(2, 9)] : [d(2, 3), two(12, 18)], v = V(s, c), a = TB.list(at(s, c).c, s[0], s[1]); return { h:() => `${heads(s)}<span class="fr2">${trade(s, c, 40)}</span><p style="margin:2mm 0 0">${h ? a.map(x => gu(x[1], x[0])).join(" and ") + "." : `Name it: ${A(PK.plain(and(a)), "sm x")}`}</p><p style="margin:1mm 0 0">The number is ${A(fmt(v), "")}.</p>` }; }
};

/* =============================================================== C. Write it */
const WRITE = {
  over(l, h){ const e = pair(l)[1], x = [d(2, 4), d(5, 8)], y = mix([12, 13, 14, 15, 16, 17, 18, 19]); return { h:() => `<p>Write these in digits.</p>` + list(x.map((v, i) => `<span class="lb m">${and([[e + 1, v], [e, y[i]]])}</span>${D((10 * v + y[i]) * T(e))}`)) + (h === 2 ? `<p class="tip">Ten ${UNIT[e]} make 1 ${u1(e + 1, 1)}.</p>` : "") }; },
  names(l){ const e = pair(l)[1], a = two(12, 98), b = two(12, 98), c = two(12, 98); return { cls:"loose", h:() => `<p>Write these in digits.</p>` + list([[[e, a]], [[e, b], [S2 ? 0 : 3, c]], [[e - 1, a * 10 + 5]]].filter((x, i) => i < 2 || l !== "sweet").map(x => `<span class="lb w">${and(x)}</span>${D(val(x))}`)) }; },
  three(){ const o = H, x = [[o + 1, d(2, 5)], [o, d(12, 18)], [o - 1, d(12, 18)]]; return { h:() => `<p>Write <b>${and(x)}</b> in digits.</p>${D(val(x))}` }; }
};

/* =============================================================== D. Compare and order */
const COMPARE = {
  sign(l){ const e = pair(l)[1], a = d(3, 8), b = a * 10 + one([-3, -2, 2, 4]), c = two(21, 88), q = [[[e, b], [e + 1, a]], [[e, c], [e - 1, c * 10]], [[e, a * 10 + 1], [e - 1, a * 100 - 1]]].slice(0, l === "sweet" ? 2 : 3), m = mix(q); return { h:() => `<p>Put in <b>&lt;</b>, <b>=</b> or <b>&gt;</b>.</p>` + list(m.map(p => `<span class="sg"><b>${U(p[0][0], p[0][1])}</b>${A(val([p[0]]) < val([p[1]]) ? "&lt;" : val([p[0]]) > val([p[1]]) ? "&gt;" : "=", "s")}<b>${U(p[1][0], p[1][1])}</b></span>`)) }; },
  order(l){ const o = pair(l)[1], v = d(3, 8), x = mix([[o + 1, v], [o, v * 10 + one([1, -1])], [o - 1, v * 100 + (o > 1 ? -1 : -2)]]), so = x.slice().sort((a, b) => val([a]) - val([b])); return { h:() => `<p>Put these in order, smallest first.</p><p style="text-align:center">${x.map(q => `<b>${U(q[0], q[1])}</b>`).join(" &emsp; ")}</p><div class="st3">${so.map(q => A(u(q[0], q[1]), "sm")).join("")}</div>` }; }
};

/* =============================================================== E. Count, by using a new name */
const COUNT = {
  chain(l, h){ const e = l === "sweet" ? pair(l)[1] : TT, a = fresh(() => d(2, 8) * T(e + (l === "sweet" ? 1 : 2)) + d(1, 2) * T(e)), c = a / T(e), r = Array.from({ length:5 }, (x, i) => a - i * T(e)); return { h:() => `<p><b>${N(a)}</b> is ${h === 2 ? fmt(c) : gap(c)} ${UNIT[e]}. Count back in <b>${UNIT[e]}</b>.</p>` + chain(r, h === 2 ? [2, 3, 4] : [1, 2, 3, 4]) + (h === 2 ? "" : `<p>Now count on from <b>${N(a + 7 * T(e))}</b>.</p>` + chain(r.map((x, i) => a + (7 + i) * T(e)), [1, 2, 3, 4])) }; },
  take(l){ const e = pair(l)[1], b = mix([2, 3, 4, 5, 6, 7, 8]), big = l === "medium" || l === "spicy" ? 1 : 0; return { cls:"loose", h:() => `<p>Think of a new name first. Then work it out.</p>` + list([[`${N(b[0] * T(e + 1 + big))} take away 1 ${u1(e, 1)}`, b[0] * T(e + 1 + big) - T(e)], [`${N(b[1] * T(e + 1))} take away 3 ${UNIT[e - 1]}`, b[1] * T(e + 1) - 3 * T(e - 1)], [`${N((b[2] * 10 + 7) * T(e))} and 5 more ${UNIT[e]}`, (b[2] * 10 + 12) * T(e)]].slice(0, l === "sweet" ? 2 : 3).map(q => `<span class="lb w">${q[0]}</span>${D(q[1])}`)) }; }
};

/* =============================================================== F. Other names */
const PACKS = S2 ? [[1, "A farm packs eggs in trays of 10", "trays", "eggs"], [2, "Paper clips come in boxes of 100", "boxes", "clips"]] : [[3, "A printer packs 1000 cards in a box", "boxes", "cards"], [4, `A truck carries ${fmt(10000)} litres of water`, "trips", "litres"]];
const RENAME = {
  gaps(l, h){ const e = pair(l)[1], m = two(41, 98), w = two(12, 98), r = num(l), t = d(2, 9); const q = () => [`<b>${N(m * T(e))}</b> is ${gap(m)} ${UNIT[e]}.`, S2 || l === "sweet" ? `<b>${N(r)}</b> is ${gap(Math.floor(r / T(e)))} ${UNIT[e]} and ${u(0, r % T(e))}.` : `<b>${N(r)}</b> is ${gap(Math.floor(r / T(5)))} hundred thousands and ${u(3, r % T(5) / 1000)}.`, `<b>${N(w * T(e))}</b> is ${gap(w * 10)} ${UNIT[e - 1]}.`, `<b>${N(t * T(e + 1))}</b> is ${u(e + 1, t - 1)} and ${gap(10)} ${UNIT[e]}.`]; return { h:() => `<p>Fill the gaps.</p>` + list(l === "sweet" ? q().slice(0, 2).concat(q()[3]) : q().slice(0, 3)) }; },
  trade(l, h, i){ const e = pair(l)[1], p = d(4, 8), q = d(2, 7), y = d(12, 19), up = i % 2; return { h:() => up ? `<p>You have <b>${and([[e + 1, p], [e, y]])}</b>. Trade 10 ${UNIT[e]} for ${U(e + 1, 1)}.</p><p>Now you have ${gu(p + 1, e + 1)} and ${gu(y - 10, e, ".")}</p>` : `<p>You have <b>${and([[e + 1, p], [e, q]])}</b>. Trade 1 ${u1(e + 1, 1)} for ${UNIT[e]}.</p><p>Now you have ${gu(p - 1, e + 1)} and ${gu(q + 10, e, ".")}</p>` }; },
  find(l){ const o = H, nn = fresh(() => two(24, 68)), n = nn * T(o), k = l === "spicy" ? 5 : 3, y = [[[o, nn]], [[o + 1, Math.floor(nn / 10)], [o, nn % 10]], [[o - 1, nn * 10]], [[o + 1, Math.floor(nn / 10) - 1], [o, nn % 10 + 10]], [[o + 1, 1], [o - 1, nn * 10 - 100]]].slice(0, k); return { cls:"loose", h:() => `<p>Find <b>${k === 5 ? "five" : "three"}</b> names for <b>${N(n)}</b>.${k === 5 ? " Use two parts in at least two of them." : ""}</p><div class="two">${y.map(t => `<span class="bl f sm">${K.on ? names(t) : ""}</span>`).join("")}${K.on ? "<span style=\"font-size:12pt;color:#15803d;font-weight:700\">There are many more.</span>" : ""}</div>` }; },
  packs(l, h, i){ const p = PACKS[i % 2], m = two(21, 98); return { h:() => `<p>${p[1]}. How many ${p[2]} for <b>${N(m * T(p[0]))}</b> ${p[3]}? ${gap(m)}</p>` }; }
};

/* =============================================================== G. Put it right, H. Explain it */
const FIX = {
  said(l, h, i){ const e = pair(l)[1], a = d(2, S2 ? 6 : 4), b = two(12, 19), k = S2 ? 1 : 3, v = d(3, 9) * (S2 ? 1000 : 1e6), c = two(21, 88), M0 = [[`Mia has ${and([[e + 1, a], [e, b]])}. She writes ${N(a * T(e + 2) + b * T(e))}.`, `10 ${UNIT[e]} make 1 more ${u1(e + 1, 1)}: ${fmt((10 * a + b) * T(e))}.`], [`Ben says ${N(v)} has no ${UNIT[k]}.`, `It has ${u(k, v / T(k))}.`], [`Sam says ${N(c * T(e))} is ${u(e - 1, c)}.`, `It is ${u(e, c)}, or ${u(e - 1, c * 10)}.`], [`Ari trades 1 ${u1(e + 1, 1)} for 1 ${u1(e, 1)}.`, `1 ${u1(e + 1, 1)} is ${u(e, 10)}.`]], q = l === "sweet" ? [M0[0], M0[3]] : i % 2 ? [M0[2], M0[3]] : [M0[0], M0[1]]; return { cls:"loose", h:() => `<p>Both of these are wrong. Put them right.</p>` + list(q.map(m => `${m[0]}<br>${line(m[1])}`)) }; },
  same(l){ const e = l === "sweet" ? pair(l)[1] : H, c = two(21, 88), good = [names([[e, c]]), one([names([[e - 1, c * 10]]), names([[e + 1, Math.floor(c / 10) - 1], [e, c % 10 + 10]])])], bad = [names([[e - 1, c]]), names([[e + 1, Math.floor(c / 10)], [e, c % 10 * 10]])], f4 = mix(good.map(x => [x, 1]).concat(bad.map(x => [x, 0]))); return { h:() => `<p>Ring the <b>two</b> that are the same number.</p><div class="two">${f4.map(f => `<span>${ring(f[1], f[0])}</span>`).join("")}</div>` }; }
};
const e1 = setOf.sweet[1], e2 = setOf.mild[1], big = S2 ? "thousand" : "million";
const WHY = {
  sweet:[[`Why is <b>${u(e1, 34)}</b> the same as <b>${N(34 * T(e1))}</b>? Draw it or write it.`, `10 ${UNIT[e1]} make 1 ${u1(e1 + 1, 1)}, so 34 ${UNIT[e1]} make ${u(e1 + 1, 3)} and ${u(e1, 4)}.`], [`You trade 1 ${u1(e1 + 1, 1)} for 10 ${UNIT[e1]}. Why is the number the same?`, `10 ${UNIT[e1]} are exactly as much as 1 ${u1(e1 + 1, 1)}. Nothing was added or taken away.`]],
  mild:[[`How can you see how many <b>${S2 ? "tens" : "thousands"}</b> are in <b>${N(M(2600))}</b>?`, S2 ? "Fold the other names away: 260 tens. The 2 thousands are 200 tens, and the 6 hundreds are 60 more." : `Fold the other names away: ${fmt(2600)} thousands. The 2 millions are ${fmt(2000)} thousands, and there are 600 more.`], [`How do you know that <b>${u(e2, 34)}</b> is more than <b>${u(e2 + 1, 3)}</b>?`, `${u(e2 + 1, 3)} is ${u(e2, 30)}, so 34 is 4 more.`]],
  medium:[[`When is it useful to think of <b>${N(4 * T(e2 + 1))}</b> as <b>40 ${UNIT[e2]}</b>?`, `When you add or take away ${UNIT[e2]}. 40 take away 3 is 37, so ${fmt(4 * T(e2 + 1))} take away ${fmt(3 * T(e2))} is ${fmt(37 * T(e2))}.`], [`What stays the same when you fold a name away? What changes?`, "The digits and the number stay the same. The name of the last place in that part changes, and how many of them there are."]],
  spicy:[S2 ? ["Which is larger: <b>1000 tens</b> or <b>99 hundreds</b>? Show how you know.", `1000 tens is ${fmt(10000)}. 99 hundreds is ${fmt(9900)}, so 1000 tens is larger.`] : ["Which is larger: <b>1000 ten thousands</b> or <b>99 hundred thousands</b>? Show how you know.", `1000 ten thousands is ${fmt(1e7)}. 99 hundred thousands is ${fmt(9900000)}, so 1000 ten thousands is larger.`], [`Each trade of 1 for 10 gives you more pieces. How many more? Is it always the same?`, "9 more every time: one goes and ten come."]]
};
const pk = (o, a) => (l, h, i) => { const k = a[l]; return o[k[i % k.length]](l, h, i); };
const SECTIONS = [
  { id:"make", name:"Make it", small:"draw the splitter, ring tens, trade", make:pk(MAKE, { sweet:["ring", "cut", "draw"], mild:["cut", "ring", "draw"], medium:["cut", "draw", "ring"], spicy:["cut", "draw"] }) },
  { id:"name", name:"Name it", small:"read a strip or some pieces", make:pk(NAME, { sweet:["strip", "pieces"], mild:["strip", "pieces"], medium:["pieces", "strip"], spicy:["strip", "pieces"] }) },
  { id:"write", name:"Write it", small:"from a new name to digits", make:pk(WRITE, { sweet:["over", "names"], mild:["over", "names"], medium:["names", "three", "over"], spicy:["three", "names"] }) },
  { id:"compare", name:"Compare and order", small:"numbers with different names", make:pk(COMPARE, { sweet:["sign"], mild:["sign", "order"], medium:["order", "sign"], spicy:["order", "sign"] }) },
  { id:"count", name:"Count", small:"rename it, then count", make:pk(COUNT, { sweet:["chain", "take"], mild:["chain", "take"], medium:["take", "chain"], spicy:["take", "chain"] }) },
  { id:"rename", name:"Other names", small:"fill the gaps, trade, find names", make:pk(RENAME, { sweet:["gaps", "trade", "trade"], mild:["gaps", "trade", "packs"], medium:["gaps", "find", "packs"], spicy:["find", "gaps", "packs"] }) },
  { id:"fix", name:"Put it right", small:"someone's mistake", make:pk(FIX, { sweet:["said", "same"], mild:["said", "same"], medium:["said", "same"], spicy:["said", "same"] }) },
  { id:"why", name:"Explain it", small:"with room to answer", make:(l, h, i) => { const w = WHY[l][i % 2]; return { cls:"gr", h:() => `<p>${w[0]}</p>${why(w[1])}` }; } }
];
const SETS = {
  one:{ name:"One page", num:{ make:1, name:1, write:1, count:1, rename:1, why:1 } },
  more:{ name:"More help", num:{ make:2, name:2, rename:1 }, help:"2" },
  on:{ name:"Further", num:{ write:1, compare:1, count:1, rename:1, fix:2, why:1 }, help:"0" },
  home:{ name:"Homework", num:{ name:1, write:1, count:1, rename:2, why:1 } }
};
/* the board from the tool, with the answer left out */
function board(q){
  if(q.board === "fold"){ const n = +q.n; if(!(n > 0) || n > NW.MAX) return null; const L = String(n).length, a = FB.tidy((q.at || "0").split(".").map(Number), L), all = FB.all(n); return { h:() => `<p>What does this strip say?</p>${strip(n, a)}<p style="margin:2mm 0 0">${gaps(n, a)}</p>${L > 1 && a.length < L ? `<p style="margin:1mm 0 0">Another name for it: ${A(PK.plain(full(n, all)), "sm x")}</p>` : `<p style="margin:1mm 0 0">Another name for it: ${A(PK.plain(full(n, [L > 2 ? L - 2 : 0, 0].filter((x, i, z) => z.indexOf(x) === i))), "sm x")}</p>`}` }; }
  const s = (q.set || "").split(".").map(Number), c = (q.c || "").split(".").map(Number); if(s.length !== 2 || c.length !== s[0] - s[1] + 1 || c.some(x => !(x >= 0 && x < 100)) || !NWB.SETS.some(x => x.join() === s.join())) return null; const v = V(s, c), a = TB.list(at(s, c).c, s[0], s[1]); if(!v) return null;
  return { h:() => `${heads(s)}<span class="fr2">${trade(s, c, 38)}</span><p style="margin:2mm 0 0">${a.map(x => gu(x[1], x[0])).join(" and ")}.</p><p style="margin:1mm 0 0">The number is ${A(fmt(v), "")}. Make it with the fewest pieces: ${A(PK.plain(and(TB.list(TB.std(v, s[0], s[1]), s[0], s[1]).filter(x => x[1]))), "sm x")}</p>` };
}
window.NWS = { SECTIONS, SETS };
PM.start({ name:"Same Number, New Name", code:S2 ? "MA2-RN-01" : "MA3-RN-01", stage2:S2, sections:SECTIONS, sets:SETS, board });
})();
