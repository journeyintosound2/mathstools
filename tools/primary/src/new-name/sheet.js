/* Same Number, New Name: the one-page worksheet. Sweet and Mild have pieces to ring and strips to read; Medium and Spicy have names and digits only. */
(function(){
const { fmt, R, one, mix } = PK, { T, UNIT, u1, u, U, N, nb, list:names, and, val, two } = NU, { A, why, K } = PS, S2 = NW.S2, d = R, diff = NW.diff, pick = (a, b) => { let v; do v = two(a, b); while(v % 10 === 1); return v; }, digs = k => { let v; do v = diff(k); while(/1/.test(v)); return v; };
const list = a => `<ol>${a.map(x => `<li>${x}</li>`).join("")}</ol>`, explain = (q, a) => ({ cls:"gr", h:() => `<p>${q}</p>${why(a)}` });
const gap = (v, c) => A(fmt(v), c || "s"), gu = (v, k, e) => nb(`${gap(v)} ${UNIT[k]}${e || ""}`), D = v => A(fmt(v), "l"), ring = (on, h) => `<span class="rg${on && K.on ? " on" : ""}">${h}</span>`;
/* n pieces of 10^e, not in rows of ten, so lots of ten have to be counted; the answer page colours each lot */
const COL = ["#a9c8ff", "#86cdb9", "#d3bcfb", "#ffd58a"];
function pieces(e, n){ const st = e % 2, w = st ? 30 : 7, h = st ? 3 : 7, gx = st ? 3.6 : 1.6, gy = 1.6, c = st ? Math.ceil(n / 4) : 12, tens = Math.floor(n / 10) * 10; let s = "", X = 0, Y = 0;
  for(let i = 0; i < n; i++){ const x = (st ? Math.floor(i / c) : i % c) * (w + gx), y = (st ? i % c : Math.floor(i / c)) * (h + gy); X = Math.max(X, x + w); Y = Math.max(Y, y + h); s += `<rect x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${w}" height="${h}" fill="${K.on && i < tens ? COL[Math.floor(i / 10)] : "#fff"}" stroke="#33456a" stroke-width=".35"/>`; }
  return `<svg viewBox="-.3 -.3 ${(X + .6).toFixed(1)} ${(Y + .6).toFixed(1)}" style="width:${(X + .6).toFixed(1)}mm;height:${(Y + .6).toFixed(1)}mm;display:block" aria-hidden="true">${s}</svg>`; }
/* a folding strip on paper */
const strip = (n, at) => { const s = String(n), L = s.length; return `<span class="hz fs">${at.map((k, i) => { const a = L - (i ? at[i - 1] : L), g = s.slice(a, L - k); return `<span style="grid-template-columns:repeat(${g.length},minmax(8mm,1fr))">${[...g].map(c => `<b>${c}</b>`).join("")}<i>${UNIT[k].replace(" ", "<br>")}</i></span>`; }).join("")}</span>`; };
const gaps = (n, at) => at.map((k, i) => [k, Math.floor((i ? n % T(at[i - 1]) : n) / T(k))]).filter(x => x[1]).map(x => gu(x[1], x[0])).join(" and ");
const big = S2 ? "thousand" : "million";
const ringTask = (e, n) => ({ h:() => `<p>Each piece is <b>${N(T(e))}</b>. Ring lots of ten.</p>${pieces(e, n)}<p style="margin:2mm 0 0">${gu(Math.floor(n / 10), e + 1)} and ${gu(n % 10, e, ".")} ${nb(`The number is ${A(fmt(n * T(e)), "")}.`)}</p>` });
const foldTask = (n, all, say) => ({ h:() => `<p>${say || "The digits stay. A name folds away."} Fill the gaps.</p><div class="fo">${all.map(a => `${strip(n, a)}<span>${gaps(n, a)}</span>`).join("")}</div>` });

const SHEET = {
  sweet(){
    const e = S2 ? 1 : 2, a = pick(21, 38), n = digs(3), x = [d(2, 6), d(2, 6)], y = mix([12, 13, 14, 15, 16, 17, 18]), p = d(4, 8), q = d(2, 7), m = two(41, 98), r = diff(S2 ? 3 : 4), z = two(12, 98), k = S2 ? 1 : 2;
    return [
      ringTask(e, a),
      foldTask(n, [[2, 1, 0], [1, 0]]),
      { h:() => `<p>Fill the gaps.</p>` + list([`<b>${N(m * T(k))}</b> is ${gap(m)} ${UNIT[k]}.`, `<b>${N(r)}</b> is ${gap(Math.floor(r / T(k)))} ${UNIT[k]} and ${u(0, r % T(k))}.`, `${u(k, z)} is ${A(fmt(z * T(k)), "")}.`]) },
      { h:() => `<p>Write these in digits.</p>` + list(x.map((v, i) => `<span class="lb">${and([[e + 1, v], [e, y[i]]])}</span>${D((10 * v + y[i]) * T(e))}`)) },
      { h:() => `<p>You have <b>${and([[e + 1, p], [e, q]])}</b>. Trade 1 ${u1(e + 1, 1)} for ${UNIT[e]}.</p><p>Now you have ${gu(p - 1, e + 1)} and ${gu(q + 10, e, ".")}</p>` },
      explain(`Why is <b>${u(e, 34)}</b> the same as <b>${N(34 * T(e))}</b>? Draw it or write it.`, `10 ${UNIT[e]} make 1 ${u1(e + 1, 1)}, so 34 ${UNIT[e]} make 3 ${UNIT[e + 1]} and 4 ${UNIT[e]}.`) ];
  },
  mild(){
    const e = S2 ? 2 : 5, a = pick(21, 37), n = two(12, 98) * T(e), m = two(12, 98), w = two(12, 98), v = [d(2, 6), d(3, 8)], y = mix([12, 13, 14, 15, 16, 17, 18, 19]), g = d(2, 7), o = S2 ? 3 : 4, r = d(2, 9);
    return [
      ringTask(e, a),
      foldTask(n, S2 ? [[2, 0], [1, 0]] : [[5, 0], [3, 0]], `Both strips say <b>${N(n)}</b>.`),
      { h:() => `<p>Fill the gaps.</p>` + list(S2 ? [`<b>${N(m * 1000)}</b> is ${gap(m)} thousands.`, `<b>${N(w * 100)}</b> is ${gap(w * 10)} tens.`, `<b>${N(r * 1000)}</b> is ${gap(r * 10)} hundreds.`] : [`<b>${N(m * 1e5)}</b> is ${gap(m)} hundred thousands.`, `<b>${N(w * 1e5)}</b> is ${gap(w * 100)} thousands.`, `<b>${N(r * 1e6)}</b> is ${gap(r * 10)} hundred thousands.`]) },
      { h:() => `<p>Write these in digits.</p>` + list([`<span class="lb m">${and([[e + 1, v[0]], [e, y[0]]])}</span>${D((10 * v[0] + y[0]) * T(e))}`, `<span class="lb m">${U(o, m)}</span>${D(m * T(o))}`]) },
      { h:() => `<p>You have <b>${and([[e + 1, g], [e, y[1]]])}</b>. Trade 10 ${UNIT[e]} for ${U(e + 1, 1)}.</p><p>Now you have ${gu(g + 1, e + 1)} and ${gu(y[1] - 10, e, ".")}</p>` },
      explain(`How can you see how many <b>${S2 ? "tens" : "thousands"}</b> are in <b>${N(S2 ? 2600 : 2600000)}</b>?`, S2 ? "Fold the other names away: 260 tens. The 2 thousands are 200 tens, and the 6 hundreds are 60 more." : `Fold the other names away: ${fmt(2600)} thousands. The 2 millions are ${fmt(2000)} thousands, and there are 600 more.`) ];
  },
  medium(){
    const e = S2 ? 2 : 5, s = diff(S2 ? 4 : 3), n = S2 ? s : s * 1e4, x = [two(12, 98), two(12, 98)], t = [two(21, 78), two(12, 19)], w = two(21, 98), c = two(21, 88), p = S2 ? 2 : 3, pk = two(21, 98), b = mix([2, 3, 4, 5, 6, 7, 8]);
    const good = [names([[e, c]]), one([names([[e - 1, c * 10]]), names([[e + 1, Math.floor(c / 10) - 1], [e, c % 10 + 10]])])], bad = [names([[e - 1, c]]), names([[e + 1, Math.floor(c / 10)], [e, c % 10 * 10]])], four = mix(good.map(h => [h, 1]).concat(bad.map(h => [h, 0])));
    const at = S2 ? [[3, 0], [2, 0], [1, 0]] : [[6, 3], [5, 3], [4]], pack = S2 ? ["Paper clips come in boxes of 100", "boxes", "clips"] : ["A printer packs 1000 cards in a box", "boxes", "cards"];
    return [
      { cls:"loose", h:() => `<p>Three names for <b>${N(n)}</b>. Fill the gaps.</p>` + list(at.map(a => gaps(n, a))) },
      { cls:"loose", h:() => `<p>Write these in digits.</p>` + list([[[e, x[0]], [S2 ? 0 : 3, x[1]]], [[e - 1, w * 10]], [[S2 ? 1 : 4, t[0]], [S2 ? 0 : 3, t[1]]]].map(a => `<span class="lb w">${and(a)}</span>${D(val(a))}`)) },
      { h:() => `<p>Ring the <b>two</b> that are the same number.</p><div class="two">${four.map(f => `<span>${ring(f[1], f[0])}</span>`).join("")}</div>` },
      { cls:"loose", h:() => `<p>Think of a new name first. Then work it out.</p>` + list([[`${N(b[0] * T(e + 1))} take away 1 ${u1(e, 1)}`, b[0] * T(e + 1) - T(e)], [`${N(b[1] * T(e + 1))} take away 3 ${UNIT[e - 1]}`, b[1] * T(e + 1) - 3 * T(e - 1)], [`${N((b[2] * 10 + 7) * T(e))} and 5 more ${UNIT[e]}`, (b[2] * 10 + 12) * T(e)]].map(q => `<span class="lb w">${q[0]}</span>${D(q[1])}`)) },
      { h:() => `<p>${pack[0]}. How many ${pack[1]} for <b>${N(pk * T(p))}</b> ${pack[2]}? ${gap(pk)}</p>` },
      explain(`When is it useful to think of <b>${N(4 * T(e + 1))}</b> as <b>40 ${UNIT[e]}</b>?`, `When you add or take away ${UNIT[e]}. 40 take away 3 is 37, so ${fmt(4 * T(e + 1))} take away ${fmt(3 * T(e))} is ${fmt(37 * T(e))}.`) ];
  },
  spicy(){
    const e = S2 ? 1 : 5, a = d(2, 6), b = two(12, 19), c = d(2, 9), m = d(3, 9), big1 = m * (S2 ? 1000 : 1e6), k = S2 ? 1 : 3, o = S2 ? 2 : 5, v = d(3, 8), h = one([1, -1]), three = mix([[o + 1, v], [o, v * 10 + h], [o - 1, v * 100 - 1]]), so = three.slice().sort((x, y) => val([x]) - val([y])), two2 = [d(2, 5), d(12, 18), d(12, 18)], nn = two(24, 68), n = nn * T(o), g = d(2, 5), q = d(2, 7);
    const Mia = S2 ? [and([[2, a], [1, b], [0, c]]), `${a}${b}${c}`, (10 * a + b) * 10 + c] : [and([[6, a], [5, b]]), `${a}${b}00000`, (10 * a + b) * 1e5];
    const dbl = val([[o + 1, two2[0]], [o, two2[1]], [o - 1, two2[2]]]), y = [[[o, nn]], [[o - 1, nn * 10]], [[o + 1, Math.floor(nn / 10)], [o, nn % 10]], [[o + 1, Math.floor(nn / 10) - 1], [o, nn % 10 + 10]], [[o + 1, 1], [o - 1, nn * 10 - 100]]];
    return [
      { cls:"loose", h:() => `<p>Both of these are wrong. Put them right.</p>` + list([[`Mia has ${Mia[0]}. She writes ${N(+Mia[1])}.`, `Ten ${UNIT[e]} make another ${u1(e + 1, 1)}: ${fmt(Mia[2])}.`], [`Ben says ${N(big1)} has no ${UNIT[k]}.`, `It has ${u(k, big1 / T(k))}. Each ${big} has ${u(k, (S2 ? 1000 : 1e6) / T(k))} inside it.`]].map(x => `${x[0]}<br><span class="bl f" style="text-align:left;font-size:12.5pt;font-weight:700">${K.on ? x[1] : ""}</span>`)) },
      { h:() => `<p>Put these in order, smallest first.</p><p style="text-align:center">${three.map(x => `<b>${U(x[0], x[1])}</b>`).join(" &emsp; ")}</p><div class="st3">${so.map(x => A(u(x[0], x[1]), "sm")).join("")}</div>` },
      { h:() => `<p>Write <b>${and([[o + 1, two2[0]], [o, two2[1]], [o - 1, two2[2]]])}</b> in digits.</p>${D(dbl)}` },
      { cls:"loose", h:() => `<p>Fill the gaps.</p>` + list([`${and([[o + 1, g], [o, 25]])} is ${u(o + 1, g + 1)} and ${gu(15, o, ".")}`, `${u(o + 1, q)} is ${u(o + 1, q - 1)} and ${gap(100)} ${UNIT[o - 1]}.`, S2 ? `${N(1e5)} is ${gap(1000, "")} hundreds.` : `1 billion is ${gap(1000, "")} millions, or ${gap(10000, "")} hundred thousands.`]) },
      { cls:"loose", h:() => `<p>Find <b>five</b> more names for <b>${N(n)}</b>. Use two parts in at least two of them.</p><div class="two">${y.map(t => `<span class="bl f sm">${K.on ? names(t) : ""}</span>`).join("")}${K.on ? "<span style=\"font-size:12pt;color:#15803d;font-weight:700\">There are many more.</span>" : ""}</div>` },
      explain(S2 ? `Which is larger: <b>1000 tens</b> or <b>99 hundreds</b>? Show how you know.` : `Which is larger: <b>1000 ten thousands</b> or <b>99 hundred thousands</b>? Show how you know.`, S2 ? `1000 tens is ${fmt(10000)}. 99 hundreds is ${fmt(9900)}, so 1000 tens is larger. 100 hundreds would be the same.` : `1000 ten thousands is ${fmt(1e7)}. 99 hundred thousands is ${fmt(9900000)}, so 1000 ten thousands is larger. 100 hundred thousands would be the same.`) ];
  }
};
PS.start({ name:"Same Number, New Name", code:S2 ? "MA2-RN-01" : "MA3-RN-01", stage2:S2, tasks:l => SHEET[l]() });
})();
