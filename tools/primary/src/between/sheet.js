/* Between Which Two? The one-page worksheet. Lines to read and draw on at Sweet and Mild; Medium and Spicy have digits, and a line only where it is the question. */
(function(){
const { fmt, R, one, mix } = PK, { T, UNIT, U, N, nb, and } = NU, { A, why, K } = PS, { S2, K1, K2, K3, TOP, rnd, lo, nm, diff, same, mixed, noisy, some, first } = BW, d = R;
const list = (a, c) => `<ol${c ? ` class="${c}"` : ""}>${a.map(x => `<li>${x}</li>`).join("")}</ol>`, explain = (q, a) => ({ cls:"gr", h:() => `<p>${q}</p>${why(a)}` }), D = v => A(fmt(v), "");
const ring = (on, v) => K.on && on ? `<span class="rr">${A(fmt(v), "")}</span>` : A(fmt(v), ""), order = (a, down) => a.slice().sort((x, y) => down ? y - x : x - y);
/* a line in mm: marks are arrows, each with a box for its number (box) or only on the answer page (own) */
function ln(o){ const W = 170, m = 17, L = W - 2 * m, n = o.n || 10, x = v => +(m + (v - o.lo) / (o.hi - o.lo) * L).toFixed(2), y = o.marks ? 20 : 9, t = (a, b, s, c, k) => `<text x="${a}" y="${b}" text-anchor="middle" font-size="${k || 4.5}" font-weight="800" fill="${c || "#10233f"}">${s}</text>`; let s = `<path d="M${m} ${y}H${W - m}" stroke="#10233f" stroke-width=".9" stroke-linecap="round"/>`;
  for(let i = 0; i <= n; i++){ const h = i % n === 0 ? 3 : i * 2 === n ? 2.3 : 1.5; s += `<path d="M${(m + i * L / n).toFixed(2)} ${y - h}v${2 * h}" stroke="#10233f" stroke-width="${i % n ? .5 : .8}"/>`; }
  const E = o.ends || [fmt(o.lo), fmt(o.hi)]; s += t(m, y + 8.5, E[0]) + t(W - m, y + 8.5, E[1]);
  const P = (o.marks || []).slice().sort((a, b) => a.v - b.v); let last = -99, up = false; P.forEach(p => { const X = x(p.v), show = p.box || K.on; if(!show) return; const w = 25; up = !p.box && X - last < w * .86 ? !up : false; last = X; const b = up ? 1 : 9, c = p.box ? "#33456a" : "#15803d"; if(p.box) s += `<rect x="${X - w / 2}" y="2.500" width="${w}" height="9" rx="1.800" fill="#fff" stroke="#33456a" stroke-width=".45"/>`; s += `<path d="M${X} ${p.box ? 11.5 : b + 1}V${y - 1.2}M${X - 1.3} ${y - 3}L${X} ${y - .8}L${X + 1.3} ${y - 3}" fill="none" stroke="${c}" stroke-width=".55"/>`; if(K.on) s += t(X, p.box ? 8.8 : b, p.h || fmt(p.v), "#15803d", 4.4); });
  const top = o.marks && !(o.marks[0] || {}).box ? -4 : 0; return `<svg class="nl" viewBox="0 ${top} ${W} ${y + 11 - top}" style="width:${W}mm;height:${y + 11 - top}mm;display:block" aria-hidden="true">${s}</svg>`; }
const steps = (a, n) => order(mix([1, 2, 3, 4, 5, 6, 7, 8, 9]).slice(0, 9).reduce((r, x) => r.length < n && r.every(y => Math.abs(x - y) > 1) && x !== 5 ? r.concat(x) : r, []));
const between = (k, v) => ({ cls:"loose", h:() => `<p>Which two ${UNIT[k]} is it between? <b>Ring the nearer one.</b></p>` + list(v.map(x => { const l = lo(x, k), a = rnd(x, k); return `<b class="w1">${N(x)}</b> is between ${ring(a === l, l)} and ${ring(a !== l, l + T(k))}`; })) });
const table = (v, ks) => `<table class="rt"><tr><th></th>${ks.map(k => `<th>nearest<br>${nm(k)}</th>`).join("")}</tr>${v.map(x => `<tr><td><b>${N(x)}</b></td>${ks.map(k => `<td>${K.on ? `<span class="g">${N(rnd(x, k))}</span>` : ""}</td>`).join("")}</tr>`).join("")}</table>`;
const three = (a, down, c) => `<p style="text-align:center;font-size:16pt">${a.map(x => `<b>${N(x)}</b>`).join(" &emsp; ")}</p><div class="st3${c || ""}">${order(a, down).map(x => A(fmt(x), "")).join("")}</div>`;
const halfs = (k, n) => mix([1, 2, 3, 4, 6, 7, 8, 9]).reduce((r, x) => r.length < n && r.every(y => Math.abs(x - y) > 1) ? r.concat(x) : r, []).map((x, i) => (x * 10 + (i ? 5 : 0)) * T(k - 1));
/* n different numbers, no two starting with the same digit */
const few = (n, f) => { const r = []; for(let i = 0; r.length < n && i < 400; i++){ const x = f(r.length); if(!r.some(y => String(y)[0] === String(x)[0])) r.push(x); } return r; };

const SHEET = {
  sweet(k = K1){
    const a = d(2, 8), s = steps(0, 3), dr = halfs(k, 3), v = few(3, () => some(k)), m = mixed(k), r = few(4, i => i === 2 ? (10 * d(2, 8) + 5) * T(k - 1) : some(k)), L = a * T(k);
    return [
      { h:() => `<p>What number is at each arrow?</p>${ln({ lo:L, hi:L + T(k), marks:s.map(x => ({ v:L + x * T(k - 1), box:1 })) })}` },
      { h:() => `<p>Draw an arrow for each number: ${dr.map(x => `<b>${N(x)}</b>`).join(", ")}</p>${ln({ lo:0, hi:T(k + 1), marks:dr.map(x => ({ v:x })) })}` },
      between(k, v),
      { h:() => `<p>Put these in order, smallest first.</p>${three(m)}` },
      { h:() => `<p>Round to the nearest <b>${nm(k)}</b>. (Halfway goes up.)</p><ol class="two">${r.map(x => `<li><span class="w1">${N(x)}</span> ${D(rnd(x, k))}</li>`).join("")}</ol>` },
      explain(`Why is <b>${N(64 * T(k - 1))}</b> nearer to <b>${N(6 * T(k))}</b> than to <b>${N(7 * T(k))}</b>? Draw a line to show it.`, `${fmt(64 * T(k - 1))} is ${fmt(4 * T(k - 1))} from ${fmt(6 * T(k))} and ${fmt(6 * T(k - 1))} from ${fmt(7 * T(k))}. Halfway is ${fmt(65 * T(k - 1))}, and it has not reached that.`) ];
  },
  mild(){
    const k = K2, a = d(2, 8), s = steps(0, 3), dr = halfs(k, 3), v = few(3, () => some(k)), m = same(k), j = S2 ? 2 : 5, r = few(3, () => { let x; do x = d(2, 8) * T(k) + some(k - 1); while(rnd(x, k) === x); return x; }), L = a * T(k), P = S2 ? [1020, 987] : [1020000, 987000];
    return [
      { h:() => `<p>What number is at each arrow?</p>${ln({ lo:L, hi:L + T(k), marks:s.map(x => ({ v:L + x * T(k - 1), box:1 })) })}` },
      { h:() => `<p>Draw an arrow for each number: ${dr.map(x => `<b>${N(x)}</b>`).join(", ")}</p>${ln({ lo:0, hi:T(k + 1), marks:dr.map(x => ({ v:x })) })}` },
      between(k, v),
      { h:() => `<p>Put these in order, smallest first.</p>${three(m)}` },
      { h:() => `<p>Round each number two ways. (Halfway goes up.)</p>${table(r, [k, j])}` },
      explain(`How do you know that <b>${N(P[0])}</b> is larger than <b>${N(P[1])}</b>?`, S2 ? `1020 has a thousand. 987 has none: it has only 9 hundreds.` : `${fmt(P[0])} has a million. ${fmt(P[1])} has none: it has only 9 hundred thousands.`) ];
  },
  medium(){
    const k = K3, m = noisy(k, 4), g = [0, 1, 2].map(i => { const a = d(2, 8); return i === 0 ? [(10 * a + 9) * T(k - 1), (a + 1) * T(k)] : i === 1 ? [(100 * a + 40) * T(k - 2), (100 * a + 50) * T(k - 2)] : [T(k) - T(k - 2), T(k) + T(k - 2)]; }), r = few(3, () => { let x; do x = d(2, 8) * T(k) + diff(k); while([k, k - 1, k - 2].some(j => (x * 2) % T(j) === 0)); return x; }), pl = mix([k, k - 1, k - 2]), q = pl.map(j => { let x; do x = d(2, 8) * T(k) + diff(k); while(new Set([k, k - 1, k - 2].map(z => rnd(x, z))).size < 3 || [k, k - 1, k - 2].some(z => z > j && rnd(x, z) === rnd(x, j)) || Math.floor(rnd(x, j) / T(j)) % 10 === 0 || rnd(x, j - 1) === rnd(x, j)); return [x, j]; }), h = [[a => a, 1], [a => a, 2]].map(() => d(2, 8)), e = S2 ? 49600 : 2960000;
    const hp = [[h[0] * T(k), (h[0] + 1) * T(k)], [(10 * h[1] + 9) * T(k - 1), (h[1] + 1) * T(k)], [h[1] * T(k), (h[1] + 2) * T(k)]];
    return [
      { h:() => `<p>Put these in order, <b>largest</b> first.</p>${three(m, true, " st4")}` },
      { cls:"loose", h:() => `<p>Write any number that goes between.</p>` + list(g.map(x => `<span class="w2">${N(x[0])} &nbsp;and&nbsp; ${N(x[1])}</span> ${A(fmt((x[0] + x[1]) / 2 + (x[0] < T(k) && x[1] > T(k) ? 1 : 0)) + `<i class="eg">or any between</i>`, "l")}`)) },
      { h:() => `<p>Round each number three ways.</p>${table(r, [k, k - 1, k - 2])}` },
      { cls:"loose", h:() => `<p>Each number was rounded. To the nearest what?</p>` + list(q.map(x => `<span class="w2">${N(x[0])} &rarr; ${N(rnd(x[0], x[1]))}</span> ${A(nm(x[1]), "l")}`)) },
      { cls:"loose", h:() => `<p>What number is halfway between?</p>` + list(hp.map(x => `<span class="w2">${N(x[0])} &nbsp;and&nbsp; ${N(x[1])}</span> ${A(fmt((x[0] + x[1]) / 2), "l")}`)) },
      explain(S2 ? `A concert sold <b>${N(e)}</b> tickets. Write a headline with a round number. Why did you choose that one?` : `A video has <b>${N(e)}</b> views. Write a headline with a round number. Why did you choose that one?`, S2 ? `For example: “About ${fmt(50000)} tickets sold”. ${fmt(e)} is only 400 away from ${fmt(50000)}, and it is easy to read.` : `For example: “About 3 million views”. ${fmt(e)} is only ${fmt(40000)} away from 3 million, and it is easy to read.`) ];
  },
  spicy(){
    const k = K3, x = (T(3) - 10 * d(1, 2) - d(1, 4)) * T(k - 3), y = T(k) + d(2, 4) * T(k - 2), a = d(2, 8), v = (100 * a + 40 + d(5, 9)) * T(k - 2), h = (10 * a + 5) * T(k - 1), b = d(3, 9), t = S2 ? [[TOP / 2, fmt(TOP / 2)], [TOP / 10, fmt(TOP / 10)], [1000, "1000"]] : [[5e8, "500 million"], [1e8, "100 million"], [1e6, "1 million"]], big = S2 ? fmt(1e5) : "1 billion", u1 = S2 ? "1000" : "1 million";
    const bx = [0, 1].map(i => { const p = d(2, 8), c = d(5, 8), up = i === 0, lim = (100 * p + 10 * c + (up ? 0 : 5)) * T(k - 2), dg = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9].filter(z => { const q = (100 * p + 10 * z + 5) * T(k - 2); return up ? q > lim : q > (10 * p + c - 2) * T(k - 1) && q < lim; }), s = fmt((100 * p + 5) * T(k - 2)), j = 1 + s.slice(1).search(/\d/); return { h:`${s.slice(0, j)}<span class="bxx"></span>${s.slice(j + 1)}`, lim, up, lowr:(10 * p + c - 2) * T(k - 1), dg }; });
    const e = d(3, 8), c2 = d(6, 9), nmz = mix([[[[k - 1, 10 * e + c2]], (10 * e + c2) * T(k - 1)], [[[k, e], [k - 3, 90]], e * T(k) + 90 * T(k - 3)], [[[k, e + 1]], (e + 1) * T(k)]]);
    return [
      { cls:"loose", h:() => `<p>Both of these are wrong. Put them right.</p>` + list([[`Mia says ${N(x)} is larger than ${N(y)}, because 9 is larger than 1.`, `${fmt(y)} is larger. Its 1 is ${PK.plain(U(k, 1))}; the 9 is only ${PK.plain(U(k - 1, 9))}.`], [`Ben rounds ${N(v)} to the nearest ${nm(k)}. He goes to ${N(h)}, then to ${N((a + 1) * T(k))}.`, `It is ${fmt(a * T(k))}. Round once: ${fmt(v)} is before halfway (${fmt(h)}).`]].map(z => `${z[0]}<br><span class="bl f" style="text-align:left;font-size:12pt;font-weight:700">${K.on ? z[1] : ""}</span>`)) },
      { cls:"loose", h:() => `<p>One digit is missing. Write <b>every</b> digit that fits.</p>` + list(bx.map(z => `<span class="w3">${z.h}</span> is ${z.up ? `larger than ${N(z.lim)}` : `between ${N(z.lowr)} and ${N(z.lim)}`}: ${A(z.dg.join(", "), "")}`)) },
      { h:() => `<p>Put these in order, smallest first.</p><p style="text-align:center">${nmz.map(z => `<b>${nb(and(z[0]))}</b>`).join(" &emsp; ")}</p><div class="st3">${nmz.slice().sort((p, q) => p[1] - q[1]).map(z => A(fmt(z[1]), "sm")).join("")}</div>` },
      { cls:"loose", h:() => `<p>These whole numbers all round to <b>${N(b * T(k))}</b>, to the nearest ${nm(k)}.</p><p>${nb(`The smallest is ${A(fmt(b * T(k) - T(k) / 2), "")}.`)} ${nb(`The largest is ${A(fmt(b * T(k) + T(k) / 2 - 1), "")}.`)}</p>` },
      { h:() => `<p>Draw an arrow for each number: ${t.map(z => `<b>${nb(z[1])}</b>`).join(", ")}</p>${ln({ lo:0, hi:TOP, ends:["0", big], marks:t.map(z => ({ v:z[0], h:z[1] })) })}` },
      explain(`Sam puts <b>${nb(u1)}</b> in the middle of a line from 0 to <b>${nb(big)}</b>. What would you tell Sam?`, S2 ? `The middle is ${fmt(50000)}. ${fmt(1e5)} is 100 thousands, so 1000 is only one hundredth of the way along.` : `The middle is 500 million. 1 billion is 1000 millions, so 1 million is only one thousandth of the way along. It is almost at 0.`) ];
  }
};
PS.start({ name:"Between Which Two?", code:S2 ? "MA2-RN-01" : "MA3-RN-01", stage2:S2, tasks:l => SHEET[l]() });
})();
