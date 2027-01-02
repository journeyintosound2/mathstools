/* Ten Times as Large. The one-page worksheet. A chart to fill and a strip at Sweet and Mild; numbers and stories at Medium; mistakes and puzzles at Spicy. */
(function(){
const { R, one, mix, fmt } = PK, { nb } = NU, { A, why, K } = PS, { S2, FR, OF, W2, W3, a_b, ab_c, z_ab, a_bc, a_0b, z_0ab, twin, STORY, tell } = TT, { at, move, nm, nmOf, dig, top, low, T } = PL, { dec, num, digits, last } = DC, d = R;
const list = (a, c) => `<ol${c ? ` class="${c}"` : ""}>${a.map(x => `<li>${x}</li>`).join("")}</ol>`, explain = (q, a) => ({ cls:"gr", h:() => `<p>${q}</p>${why(a)}` }), N = v => nb(dec(v)), B = v => `<b>${N(v)}</b>`, gap = (v, c) => A(dec(v), c || ""), P = k => fmt(Math.pow(10, k)), f1 = k => FR(k);
/* a number whose digit at e is worth more than 1, so nobody reads "1 one" or "1 tens" */
const big1 = (f, e) => { let v, i = 0; do v = f(); while(dig(v, e) < 2 && i++ < 60); return v; };
/* n different ones, in the order they are made */
const few = (n, f) => { const r = []; for(let i = 0; r.length < n && i < 600; i++){ const v = f(r.length); if(!r.includes(v)) r.push(v); } return r; };
/* a place value chart: rows [words, value, to fill?] */
const HI = S2 ? 5 : 2, LO = S2 ? 0 : -3, E = []; for(let e = HI; e >= LO; e--) E.push(e);
const cht = rows => `<table class="pvt"><tr><th></th>${E.map(e => `${e === -1 ? '<th class="p"></th>' : ""}<th>${nmOf(e)}</th>`).join("")}</tr>${rows.map(([w, v, ask]) => { const f = at(v); return `<tr><th>${w}</th>${E.map(e => `${e === -1 ? `<td class="p">.</td>` : ""}<td${ask ? ' class="a"' : ""}>${ask && !K.on ? "" : e in f ? f[e] : ""}</td>`).join("")}</tr>`; }).join("")}</table>`;
/* one strip and ten of them, or one strip cut into ten, over a ruler */
function strip(v, cut){ const W = 150, H = 9, w = W / 10, t = cut ? v : v * 10, S = T(top(t)) / (t / T(top(t)) < 2 ? 2 : 1), x = z => (z / t * W).toFixed(2), tx = (a, b, s, c) => `<text x="${a}" y="${b}" text-anchor="middle" font-size="4.6" font-weight="800" fill="${c || "#10233f"}">${s}</text>`; let s = "";
  for(let i = 0; i < 10; i++) s += `<rect x="${i * w}" y="0" width="${w}" height="${H}" fill="${cut ? (i ? "#fff" : "#fde68a") : "#dbe7fd"}" stroke="#33456a" stroke-width=".4"/>` + (cut ? (i ? "" : tx(w / 2, 6.1, K.on ? dec(v / 10) : "?", K.on ? "#15803d" : "")) : tx(i * w + w / 2, 6.1, dec(v)));
  s += `<path d="M0 ${H + 2}H${W}" stroke="#10233f" stroke-width=".8"/>`; for(let z = 0; z <= t; z += S) s += `<path d="M${x(z)} ${H + 2}v3" stroke="#10233f" stroke-width=".7"/>` + (z === t && !cut ? tx(x(z), H + 10, K.on ? dec(z) : "?", K.on ? "#15803d" : "") : tx(x(z), H + 10, dec(z)));
  return `<svg class="nl" viewBox="-6 -1 ${W + 12} ${H + 13}" style="width:${W + 12}mm;height:${H + 13}mm;display:block" aria-hidden="true">${s}</svg>`; }
const calc = a => a.map(([k, v]) => `<span class="w7">${OF(k)} ${B(v)}</span> = ${gap(move(v, k))}`), back = a => a.map(([k, v]) => `${OF(k)} ${gap(v)} is ${B(move(v, k))}`);
const was = a => ({ cls:"loose", h:() => `<p>What is each digit worth now?</p>${list(a.map(([v, k, e]) => `<span class="w8">${B(v)} <span class="arr">&rarr;</span> ${B(move(v, k))}</span> The ${dig(v, e)} was worth ${nb(nm(e, dig(v, e)))}. Now: ${A(nm(e + k, dig(v, e)), "w")}`))}` });
const pairs = a => ({ cls:"loose", h:() => `<p>How many times as much is the first digit worth?</p>${list(a.map(([v, c, p, q]) => `<span class="w9">In ${PL.hl(v, [p, q])}, the first ${c} is worth</span> ${A(P(p - q), "s")} times as much as the second ${c}.`))}` });
const table = (ks, v) => `<table class="rt tt"><tr><th></th>${ks.map(k => `<th>${k > 0 ? OF(k) : OF(k) + " it"}</th>`).join("")}</tr>${v.map(x => `<tr><td>${B(x)}</td>${ks.map(k => `<td>${K.on ? `<span class="g">${N(move(x, k))}</span>` : ""}</td>`).join("")}</tr>`).join("")}</table>`;
const chain = (v, ks, q) => `<div class="st">${[v, ...ks].map((k, i) => { const x = ks.slice(0, i).reduce((a, b) => move(a, b), v); return `${i ? `<em>${ks[i - 1] > 0 ? "× 10" : "÷ 10"}</em>` : ""}<span class="bx${i ? " g" : ""}">${i && !K.on ? "" : N(x)}</span>`; }).join("")}</div>`;
const rings = ps => ({ h:() => `<p>Ring the <b>larger</b> one in each pair. If they are equal, ring <b>both</b>.</p>${list(ps.map(p => { const m = Math.max(...p.map(x => move(x[1], x[0]))); return p.map(x => `<span class="rg n${K.on && move(x[1], x[0]) === m ? " on" : ""}">${OF(x[0])} ${N(x[1])}</span>`).join("<i class=\"or\">or</i>"); }))}` });
const tales = a => ({ cls:"loose", h:() => list(a.map(s => `${s.q.replace(/<\/?i>/g, "")} ${A(`${dec(move(s.v, s.k))}${s.u}`, "m")}`)) });
const wrong = a => ({ cls:"loose", h:() => `<p>Both of these are wrong. Say why.</p>${list(a.map(z => `${z[0]}<br><span class="bl f" style="text-align:left;font-size:12pt;font-weight:700">${K.on ? PK.plain(z[1]) : ""}</span>`))}` });
const asn = a => ({ cls:"loose", h:() => `<p>Is it <b>always</b> true, <b>sometimes</b> true or <b>never</b> true?</p>${list(a.map(z => `<span class="w6">${z[0]}</span> ${A(z[1], "")}`))}` });
const order = a => ({ h:() => `<p>Put these in order, <b>smallest</b> first. Write the number each one makes.</p><p class="ex4">${a.map(x => `<b>${OF(x[0])} ${N(x[1])}</b>`).join("")}</p><div class="st3 st4">${a.map(x => move(x[1], x[0])).sort((x, y) => x - y).map(v => gap(v)).join("")}</div>` });
const makes = a => ({ cls:"loose", h:() => `<p>Write any number that fits.</p>${list(a.map(([v, c, e, k]) => `<span class="w10">The ${c} is worth ${P(k)} times as much as it is in ${B(v)}.</span> ${A(`${dec(c * T(e + k))}<i class="eg">or any with the ${c} there</i>`, "l")}`))}` });
const nz = a => a[d(0, a.length - 1)](), x1 = (k, v) => mix(v).map(x => [k, x]), C2 = a => ({ h:() => list(calc(a), "two") });
const diff = (n, f) => { let a, i = 0; do a = f(); while(i++ < 200 && new Set(a.map(x => move(x[1], x[0]))).size < n); return a; };
const SHEET = S2 ? {
  sweet(){ const [u, v] = few(2, i => i ? W3() : W2()), s = num(d(3, 9)), c = few(4, i => [num(d(2, 9)), W2(), W3(), num(d(2, 9) * 10)][i]), b = few(4, i => [num(d(2, 9)), num(d(2, 9) * 10), W2(), W3()][i]), w = few(3, i => big1([W2, W3, W2][i], i % 2)), n = d(3, 9);
    return [ { h:() => `<p>Fill in the empty rows.</p>${cht([[N(u), u], ["10 times as large", move(u, 1), 1], [N(v), v], ["10 times as large", move(v, 1), 1]])}` },
      { h:() => `<p>One strip is ${B(s)} long. How long are ten of them? ${gap(s * 10)}</p>${strip(s)}` },
      C2(x1(1, c)), (z => ({ h:() => `<p>Go back. What was the number?</p>${list(back(z), "two")}` }))(x1(1, b)),
      was(w.map((x, i) => [x, 1, i % 2])), explain(`Why does ten times <b>${n}</b> have a 0 at the end?`, `Ten lots of ${n} ones is ${n} tens. There are no ones, so the ones place has a 0. The ${n} has moved to the tens place.`) ]; },
  mild(){ const u = W2(), v = W2(), r = few(4, i => [num(d(2, 9)), W2(), W2(), num(d(2, 9) * 10)][i]), t = few(3, i => twin(i ? 2 : 1, 3, 0)[0]), tw = [twin(1, 3, 0), twin(2, 3, 0), twin(2, 4, 0)], n = few(2, () => num(d(2, 9)));
    return [ { h:() => `<p>Fill in the empty rows.</p>${cht([[N(u), u], ["100 times as large", move(u, 2), 1], ["1000 times as large", move(u, 3), 1]])}` },
      { h:() => `<p>Fill in the boxes.</p>${chain(v, [1, 1, 1])}<p style="margin-top:2mm">The last number is ${A("1000", "s")} times as large as the first number.</p>` },
      { h:() => `<p>Fill in the table.</p>${table([1, 2, 3], r)}` }, pairs(tw),
      { h:() => list([`How many ${B(n[0])}s make ${B(move(n[0], 2))}? ${A("100", "s")}`, `How many ${B(n[1])}s make ${B(move(n[1], 3))}? ${A("1000", "s")}`], "two") },
      explain(`Mia makes a number ten times as large. Then she does it again. She says, “Now it is 20 times as large.” What would you tell her?`, `It is 100 times as large. The second time, she makes ten of a number that is already ten times as large: 10 × 10 = 100. Try it with 3: 3, 30, 300.`) ]; },
  medium(){ const b = mix([[1, W3()], [2, W2()], [3, num(d(2, 9))], [1, move(W2(), 1)]]), h = few(4, i => [W2(), W3(), num(d(2, 9)), W2()][i]), hk = mix([1, 2, 3, d(1, 2)]), [a, c] = digits(2), x = num(10 * a + c), y = few(2, () => W2()), s = mix(STORY).slice(0, 2).map(tell), [p, q, z] = digits(3), g = d(2, 9);
    return [ { h:() => `<p>What was the number?</p>${list(back(b), "two")}` }, { h:() => `<p>How many times as large?</p>${list(h.map((v, i) => `${B(move(v, hk[i]))} is ${A(P(hk[i]), "s")} times ${B(v)}`), "two")}` }, tales(s),
      rings(mix([mix([[2, x], [1, num(100 * a + 10 * c)]]), mix([[2, num(10 * Math.min(a, 8) + 9)], [1, num(100 * Math.min(a, 8) + 1)]]), mix([[1, num(10 * p)], [2, num(10 + q)]]).map(z => z)])),
      makes([[num(10 * p + q), q, 0, 2], [num(100 * q + 10 * z + p), z, 1, 1], [num(10 * z + p), p, 0, 3]]),
      explain(`In <b>${g}${g}</b>, both digits are ${g}. Are they worth the same? How do you know?`, `No. The first ${g} is ${g} tens, which is ${g}0. The second is ${g} ones. ${g} tens is ten times ${g} ones.`) ]; },
  spicy(){ const u = W2(), n = d(3, 9), s1 = num(d(2, 9)), s2 = num(d(2, 9) * 10), a = W2(), b = W2(), m = W2() / 1e4, o = diff(4, () => { const [p, q, r] = digits(3); return mix([[1, num(10 * p + q)], [3, num(r)], [2, num(10 * q + r)], [2, num(p)]]); });
    return [ wrong([[`Ali says ten times ${N(u)} is ${N(u + 1e5)}.`, `${N(u + 1e5)} is 10 more. Ten times ${N(u)} is ${N(u * 10)}.`], [`Sam says 1000 times ${n} is ${n}00.`, `${n}00 is 100 times ${n}. 1000 times ${n} is ${n}000.`]]),
      asn([["A whole number with a 0 put at the end is ten times as large.", "always"], ["Ten times a whole number is 10 more than the number.", "never"]]),
      { cls:"loose", h:() => `<p>Keep making the number ten times as large. How many times do you do it?</p>${list([`<span class="w2">from ${B(s1)} to ${B(move(s1, 4))}</span> ${A("4", "s")}`, `<span class="w2">from ${B(s2)} to ${B(move(s2, 3))}</span> ${A("3", "s")}`])}` },
      { cls:"loose", h:() => `<p>What was my number?</p>${list([`I made it ten times as large, twice. I got ${B(move(a, 2))}. ${gap(a)}`, `I made it 10 times as large, and then 100 times. I got ${B(move(b, 3))}. ${gap(b)}`])}` },
      order(o), explain(`In a number, a digit moves from the tens place to the thousands place. How many times as much is it worth now? How do you know?`, `100 times as much. It moves two places, and each place is worth ten times the one before: 10 × 10 = 100. For example, 4 tens is 40, and 4 thousands is 4000.`) ]; }
} : {
  sweet(){ const u = nz([a_b, a_b, z_ab]), v = num(d(2, 9)), c = few(4, i => [num(0, d(2, 9)), a_b(), z_ab(), a_bc()][i]), t = few(4, i => [num(d(2, 9)), a_b(), W2(), num(0, d(2, 9))][i]), w = few(3, i => big1([a_b, z_ab, a_b][i], [-1, -2, 0][i])), e = a_b();
    return [ { h:() => `<p>Fill in the empty rows.</p>${cht([["10 times as large", move(u, 1), 1], [N(u), u], [`${f1(1)} of ${N(u)}`, move(u, -1), 1]])}` },
      { h:() => `<p>This strip is ${B(v)} long. It is cut into ten equal parts. One part is ${gap(v / 10, "s")}</p>${strip(v, true)}` },
      C2(x1(1, c)), C2(x1(-1, t)),
      was([[w[0], 1, -1], [w[1], 1, -2], [w[2], -1, 0]]), explain(`Zoe says ten times <b>${N(e)}</b> is <b>${N(e)}0</b>. What would you tell her?`, `${N(e)}0 is the same size as ${N(e)}. Ten times ${N(e)} is ${N(e * 10)}, because every digit is worth ten times as much.`) ]; },
  mild(){ const u = a_b(), v = z_ab(), x = few(3, i => [z_ab, a_b, z_0ab][i]()), y = few(3, i => [W2(), ab_c(), num(d(2, 9))][i]), tw = [twin(1, 1, -2), twin(2, 1, -2), twin(2, 2, -3)], e = ab_c(), e2 = W2(), X = mix(x), Y = mix(y);
    return [ { h:() => `<p>Fill in the empty rows.</p>${cht([["100 times as large", move(u, 2), 1], [N(u), u], [`${f1(2)} of ${N(u)}`, move(u, -2), 1]])}` },
      { h:() => `<p>Fill in the boxes.</p>${chain(v, [1, 1])}<p style="margin-top:2mm">The last number is ${A("100", "s")} times as large as the first number.</p>` },
      { h:() => `<p>Fill in the tables.</p><div class="tt2">${table([1, 2], X)}${table([-1, -2], Y)}</div>` }, pairs(tw),
      { h:() => `<p>Write each one as a division. Then find the answer.</p>${list([[1, e], [2, e2]].map(([k, z]) => `<span class="w1">${f1(k)} of ${B(z)}</span> = ${A(`${dec(z)} ÷ ${P(k)}`, "w")} = ${gap(move(z, -k))}`))}` },
      explain(`Make a number ten times as large. Then find ${f1(1)} of that. What happens? Why?`, `You get back to the number you started with. Every digit moves one place to the left, and then one place back to the right. For example: 3.5, 35, 3.5.`) ]; },
  medium(){ const b = mix([[1, a_bc()], [2, z_ab()], [-1, a_b()], [-2, num(d(2, 9))]]), h = few(4, i => [z_ab, a_b, z_0ab, a_bc][i]()), hk = mix([1, 2, 2, 1]), s = mix([mix(STORY.slice(0, 3))[0], mix(STORY.slice(3))[0]]).map(tell), [a, c, e] = digits(3), lo = Math.min(a, c), hi = Math.max(a, c), [p, q, z] = digits(3), g = d(2, 9);
    return [ { h:() => `<p>What was the number?</p>${list(back(b), "two")}` }, { h:() => `<p>How many times as large?</p>${list(h.map((v, i) => `${B(move(v, hk[i]))} is ${A(P(hk[i]), "s")} times ${B(v)}`), "two")}` }, tales(s),
      rings(mix([mix([[1, num(0, a, c)], [-1, num(10 * a + c)]]), mix([[1, num(0, lo, e)], [-1, num(10 * hi + 1)]]), mix([[2, num(0, 0, hi)], [-1, num(10 * lo + 5)]])])),
      makes([[num(0, p, q), q, -2, 2], [num(p, z), z, -1, 1], [num(q, 0, p), p, -2, 1]]),
      explain(`In <b>${g}.${g}</b>, both digits are ${g}. Are they worth the same? How do you know?`, `No. The first ${g} is ${g} ones and the second is ${g} tenths. ${g} ones is ten times ${g} tenths.`) ]; },
  spicy(){ const u = a_0b(), [p, q] = digits(2), t = num(10 * p, q), x = num(p, q), s1 = num(0, 0, 0, d(2, 9)), s2 = num(d(2, 9) * 100), a = a_b(), b = W2(), o = diff(4, () => { const [i, j, k, l] = digits(4); return mix([[1, num(0, i, j)], [-2, num(10 * k)], [2, num(0, 0, j, i)], [-1, num(l)]]); }), n = d(3, 9);
    return [ wrong([[`Zoe says ten times ${N(u)} is ${N(u)}0, because you put a 0 at the end.`, `${N(u)}0 is the same size as ${N(u)}. Ten times ${N(u)} is ${N(u * 10)}.`], [`Sam says ${f1(1)} of ${N(t)} is ${N(x)}, because you take out the 0.`, `The 0 is a digit, so it moves too. One tenth of ${N(t)} is ${N(t / 10)}.`]]),
      asn([["A number with a 0 put at the end is ten times as large.", "sometimes"], ["One tenth of a number has more digits than the number.", "sometimes"]]),
      { cls:"loose", h:() => `<p>How many times do you do it?</p>${list([`<span class="w6">Make ${B(s1)} ten times as large, again and again, to get to ${B(move(s1, 4))}.</span> ${A("4", "s")}`, `<span class="w6">Find ${f1(1)} of ${B(s2)}, again and again, to get to ${B(move(s2, -4))}.</span> ${A("4", "s")}`])}` },
      { cls:"loose", h:() => `<p>What was my number?</p>${list([`I made it 100 times as large. Then I found ${f1(1)} of that. I got ${B(a * 10)}. ${gap(a)}`, `I found ${f1(1)} of it, and then ${f1(1)} of that. I got ${B(move(b, -2))}. ${gap(b)}`])}` },
      order(o), explain(`Ali says ten times <b>0.${n}</b> is <b>10.${n}</b>. What did he do? What is ten times 0.${n}, and how do you know?`, `He added 10. Ten lots of ${n} tenths is ${n}0 tenths, and ten tenths make 1. So ten times 0.${n} is ${n}.`) ]; }
};
PS.start({ name:"Ten Times as Large", code:S2 ? "MA2-RN-01" : "MA3-RN-02", stage2:S2, tasks:l => SHEET[l]() });
})();
