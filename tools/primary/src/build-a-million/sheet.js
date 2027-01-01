/* Build a Million: the one-page worksheet. Sweet and Mild colour a picture and use the houses; Medium and Spicy don't have them. */
(function(){
const { fmt, words, half, R, one, mix } = PK, { A, why, K } = PS, S2 = BM.S2, T = k => Math.pow(10, k), nb = h => `<span class="nb">${h}</span>`, N = v => nb(fmt(v));
const H = S2 ? 2 : 3, d = R, g = (m, t, o) => (S2 ? 0 : m * 1e6) + t * 1000 + o, parts = n => [Math.floor(n / 1e6), Math.floor(n / 1000) % 1000, n % 1000].slice(3 - H), NM = ["million", "thousand", "ones"].slice(3 - H);
const p3 = () => { let v; do v = R(123, 987); while(/0|(\d)\d*\1/.test(String(v))); return v; }, cap = s => s[0].toUpperCase() + s.slice(1);
/* houses on paper: digits printed, or empty with the answer in green on the answer page */
const houses = (n, empty) => { const s = String(n).padStart(H * 3, " "); return `<span class="hz">${NM.map((m, i) => `<span>${[...s.slice(i * 3, i * 3 + 3)].map(c => `<b class="${empty ? "g" : ""}">${c === " " || (empty && !K.on) ? "" : c}</b>`).join("")}<i>${m}</i></span>`).join("")}</span>`; };
/* a square of ten rows, or of a hundred boxes; k parts coloured on the answer page */
const grid = (rows, k, mm) => { const a = 100, c = UN.fam(S2 ? 3 : 5); let s = ""; if(K.on) for(let i = 0; i < k; i++) s += rows ? `<rect x="0" y="${a - (i + 1) * 10}" width="100" height="10" fill="${c[0]}"/>` : `<rect x="${(i % 10) * 10}" y="${a - 10 - Math.floor(i / 10) * 10}" width="10" height="10" fill="${c[0]}"/>`; let l = ""; for(let i = 1; i < 10; i++) l += `M0 ${i * 10}h100` + (rows ? "" : `M${i * 10} 0v100`); return `<svg viewBox="-1 -1 102 102" style="width:${mm}mm;height:${mm}mm;display:block" aria-hidden="true">${s}<path d="${l}" stroke="#33456a" stroke-width=".5"/><rect width="100" height="100" fill="none" stroke="#33456a" stroke-width="1"/></svg>`; };
/* a chain, ten times as large each time, with gaps */
const chain = (a, hide, f) => `<div class="st">${a.map((v, i) => `${i ? "<em>&times; 10</em>" : ""}<span class="bx ${hide.includes(i) ? "g" : ""}">${hide.includes(i) && !K.on ? "" : f(v)}</span>`).join("")}</div>`;
const nm = v => v >= 1e9 ? fmt(v / 1e9) + " billion" : v >= 1e6 ? fmt(v / 1e6) + " million" : fmt(v);
const list = a => `<ol>${a.map(x => `<li>${x}</li>`).join("")}</ol>`, explain = (q, a) => ({ cls:"gr", h:() => `<p>${q}</p>${why(a)}` });
const told = n => parts(n).map((v, i) => `${A(v, "s")} ${i < H - 1 ? NM[i] : ""}`).join(" ");
const X = S2 ? 1000 : 1e5, big = S2 ? 1e4 : 1e6, bigN = S2 ? N(1e4) : "1 million", strip = S2 ? "strip" : "long strip";

/* every number these digits make; a target in the middle that exactly one of them is closest to */
function closest(dg, u){ const all = new Set(); (function go(h, left){ if(!left.length){ if(h[0] !== "0") all.add(+h); return; } left.forEach((c, i) => go(h + c, left.slice(0, i).concat(left.slice(i + 1)))); })("", dg.map(String)); const v = [...all].sort((a, b) => a - b), ok = []; for(let t = 3; t < 9; t++){ const r = v.map(x => [Math.abs(x - t * u), x]).sort((a, b) => a[0] - b[0]); if(r[0][0] && r[1][0] > r[0][0] && r[0][1] !== v[0] && r[0][1] !== v[v.length - 1]) ok.push({ to:t * u, v:r[0][1] }); } return one(ok); }
const SHEET = {
  sweet(){
    const k = d(3, 8), a = S2 ? [d(12, 89) * 1000 + p3(), d(2, 8) * 10000 + 5000 + d(2, 9)] : [g(d(12, 89), p3(), p3()), g(d(2, 9) * 100 + d(2, 9), d(21, 98), d(2, 9))], b = S2 ? [d(3, 9) * 1000 + d(2, 9) * 100, d(12, 89) * 1000 + p3()] : [g(d(2, 9), d(2, 9) * 100, 0), g(d(12, 89), p3(), p3())], h = one([[1, 3], [2, 3], [1, 2]]), v = g(p3(), p3(), p3()), vt = parts(v)[0], i = d(0, 1);
    return [
      { h:() => `<div class="pic2">${grid(true, k, 46)}<div><p>Each ${strip} is <b>${N(X)}</b>.</p><p>Colour <b>${k}</b> strips. That is ${A(fmt(k * X), "")}.</p><p>The whole square is ${A(fmt(big), "")}.</p></div></div>` },
      { h:() => `<p>Fill the gaps.</p>` + chain(S2 ? [10, 100, 1000, 10000, 100000] : [100, 1000, 10000, 100000, 1000000], h, fmt) },
      { h:() => `<p>Say the number. Then fill the gaps.</p>` + list(a.map(n => `<span style="display:grid;gap:1mm">${houses(n)}<span>${told(n)}</span></span>`)) },
      { h:() => `<p>Put these numbers in the houses.</p>` + list(b.map(n => `<span class="two" style="grid-template-columns:minmax(0,1fr) auto"><span>${half(n)}</span>${houses(n, true)}</span>`)) },
      { h:() => `<p>Ring the digit in the <b>${["hundreds", "tens"][i]} of ${S2 ? "thousands" : "millions"}</b>.</p><span class="dg2">${[...String(vt)].map((c, j) => K.on && j === i ? `<span class="ring">${c}</span>` : c).join("&nbsp;")}&nbsp;&nbsp;${parts(v).slice(1).map(x => [...String(x)].join("&nbsp;")).join("&nbsp;&nbsp;")}</span>` },
      explain(S2 ? "Where could you see <b>1000</b> of something? Draw it or write it." : "Where could you see <b>1 million</b> of something? Draw it or write it.", S2 ? "Many answers. Ask how they know it is about 1000." : "Many answers. Ask how they know it is about 1 million.") ];
  },
  mild(){
    const k = d(3, 9) * 10 + d(1, 9), u = S2 ? 100 : 1e4, n1 = S2 ? [g(0, p3(), d(2, 9) * 10), g(0, d(2, 9) * 100, d(2, 9))] : [g(p3(), d(2, 9) * 10, p3()), g(d(2, 9) * 100, d(2, 9), d(21, 98))], n2 = S2 ? [g(0, d(2, 9) * 10, d(2, 9)), g(0, d(2, 9) * 100, d(2, 9) * 10)] : [g(d(2, 9), d(2, 9) * 10, d(2, 9)), g(d(2, 9) * 10, d(2, 9) * 100, d(21, 98))], h = one([[1, 3], [2, 3], [1, 2]]);
    const w = S2 ? (x => ({ n:x * 1e5 + (x % 7 + 1) * 1e4 + 3000 + 200, e:5, x }))(d(4, 9)) : (x => ({ n:x * 1e7 + (x % 7 + 1) * 1e6 + 320500, e:7, x }))(d(4, 9));
    return [
      { h:() => `<div class="pic2">${grid(false, k, 50)}<div><p>Each box is <b>${N(u)}</b>.</p><p>Colour <b>${k}</b> boxes. That is ${A(fmt(k * u))}.</p><p>${A("100", "s")} boxes make <b>${bigN}</b>.</p></div></div>` },
      { h:() => `<p>Fill the gaps.</p>` + chain(S2 ? [100, 1000, 10000, 100000, 1000000] : [1e5, 1e6, 1e7, 1e8, 1e9], h, nm) + `<p style="margin-top:2.4mm">${A("1000", "s")} ${S2 ? "thousands make 1 million" : "millions make 1 billion"}.</p>` },
      { h:() => `<p>Fill the gaps.</p>` + list(n1.map(n => `<span style="display:grid;gap:1mm">${houses(n)}<span>${told(n)}</span></span>`)) },
      { h:() => `<p>Put these numbers in the houses. Remember the zeros.</p>` + list(n2.map(n => `<span class="two" style="grid-template-columns:minmax(0,1fr) auto"><span>${half(n)}</span>${houses(n, true)}</span>`)) },
      { h:() => `<p>What is the underlined digit worth?</p><span class="dg2" style="margin-right:8mm"><u>${w.x}</u>${fmt(w.n).slice(1)}</span>${A(fmt(w.x * T(w.e)), "l")}` },
      explain(`Why does <b>${S2 ? "40 thousand and 7" : "4 million and 7"}</b> need so many zeros?`, `${N(S2 ? 40007 : 4000007)}. Each zero holds an empty place, so the 4 stays in the ${S2 ? "tens of thousands" : "millions"}.`) ];
  },
  medium(){
    const a = mix([2, 3, 4, 5, 6, 7, 8, 9]), t = [[a[0], 1], [a[1] + 10, 0], [a[2] * 10, 1]], w = S2 ? [g(0, d(21, 98), d(1, 9) * 100 + d(1, 9)), g(0, d(2, 9) * 100, d(2, 9) * 10), g(0, d(2, 9) * 10, d(11, 19))] : [g(d(21, 98), d(1, 9) * 100 + d(1, 9), d(2, 9) * 10), g(d(2, 9) * 100, d(2, 9) * 10, d(2, 9)), g(d(2, 9), d(11, 19), d(2, 9) * 100)];
    const E = S2 ? mix([2, 3, 4, 5]).slice(0, 3) : mix([4, 5, 6, 7, 8]).slice(0, 3), u = E.map(e => { const s = String(S2 ? g(0, p3(), p3()) : g(p3(), p3(), p3())), i = s.length - 1 - e; return { s, i, v:+s[i] * T(e) }; }), z = S2 ? [a[3], a[4]] : [a[3], a[4], a[5]];
    const lost = S2 ? { n:g(0, a[3] * 10, a[4]), b:[a[3], 0, null, 0, a[4]] } : { n:g(a[3], a[4] * 10, a[5]) }, shown = String(lost.n).replace(/0/g, "_");
    return [
      { h:() => `<p>One ${strip} is <b>${N(X)}</b>. Fill the gaps.</p><div class="two">${t.map(r => `<span>${r[1] ? r[0] : A(r[0], "s")} ${strip}s make ${r[1] ? A(nm(r[0] * X)) : N(r[0] * X)}</span>`).join("")}<span>${A(fmt(S2 ? 1000 : 10000), "s")} ${strip}s make ${S2 ? "1 million" : "1 billion"}</span></div>` },
      { cls:"loose", h:() => `<p>Write these in digits.</p>` + list(w.map(n => `${cap(words(n))}<br>${A(fmt(n), "l")}`)) },
      { cls:"loose", h:() => `<p>What is the underlined digit worth?</p>` + list(u.map(x => `<span class="dg2" style="display:inline-block;min-width:62mm">${[...x.s].map((c, j) => (j && (x.s.length - j) % 3 === 0 ? "&nbsp;" : "") + (j === x.i ? `<u>${c}</u>` : c)).join("")}</span>${A(fmt(x.v), "l")}`)) },
      { h:() => `<p><b>${cap(half(lost.n))}</b>: the zeros are missing. Put them in.</p><span class="hz">${parts(lost.n).map((v, i) => `<span>${[...(i ? String(v).padStart(3, "0") : String(v).padStart(3, " "))].map(c => `<b class="${c === "0" ? "g" : ""}">${c === " " || (c === "0" && !K.on) ? "" : c}</b>`).join("")}<i>${NM[i]}</i></span>`).join("")}</span>` },
      explain(`How many <b>${S2 ? "hundreds" : "thousands"}</b> make <b>${S2 ? N(10000) : "1 million"}</b>? Show how you know.`, S2 ? "100. Ten hundreds make 1000, and ten thousands make 10 000: 10 lots of 10.".replace("10 000", fmt(10000)) : `1000. Ten thousands make ${fmt(10000)}, ten of those make ${fmt(100000)}, and ten of those make 1 million: 10 &times; 10 &times; 10.`) ];
  },
  spicy(){
    const a = mix([1, 2, 3, 4, 5, 6, 7, 8, 9]), k = d(2, 8), dg = S2 ? [0, 0, a[0], a[1], a[2]] : [0, 0, 0, a[0], a[1], a[2], a[3]], up = dg.slice().sort((x, y) => y - x), nz = dg.filter(Boolean).sort((x, y) => x - y), lo = [nz[0], ...dg.filter(x => !x), ...nz.slice(1)], sh = mix(dg), near = closest(dg, S2 ? 10000 : 1e6);
    const M = S2 ? [[`10 hundreds make ${N(10000)}.`, "10 hundreds make 1000, or 100 hundreds make " + N(10000) + "."], [`${N(a[4] * 1000 + a[5])} says ${a[4]}0 thousand and ${a[5]}.`, `It says ${a[4]} thousand and ${a[5]}. ${a[4]}0 thousand and ${a[5]} is ${N(a[4] * 10000 + a[5])}.`]] : [["100 thousands make 1 million.", "1000 thousands make 1 million. 100 thousands make " + N(1e5) + "."], [`${N(a[4] * 1e5 + a[5])} says ${a[4]} million and ${a[5]}.`, `It says ${a[4]}00 thousand and ${a[5]}. ${a[4]} million and ${a[5]} is ${N(a[4] * 1e6 + a[5])}.`]];
    const W = S2 ? [[`1 less than ${N(1e5)}`, 99999], [`1000 more than ${N(k * 10000 + 9500)}`, k * 10000 + 10500], [`100 times as large as ${a[6] * 10 + a[7]}`, (a[6] * 10 + a[7]) * 100]] : [["1 less than 1 million", 999999], [`1 million more than ${N(k * 1e8 + 99500000)}`, k * 1e8 + 100500000], [`1000 times as large as ${N(a[6] * 1e4 + a[7] * 1e3)}`, (a[6] * 1e4 + a[7] * 1e3) * 1000]];
    const Q = S2 ? [[`hundreds make ${N(a[8] * 1000)}`, a[8] * 10], [`tens make ${N(a[3] * 1000)}`, a[3] * 100], [`thousands make ${N(1e5)}`, 100]] : [[`ten thousands make ${k} million`, k * 100], ["millions make half a billion", 500], [`thousands make ${N(a[8] * 1e5)}`, a[8] * 100]];
    return [
      { cls:"loose", h:() => `<p>Both of these are wrong. Put them right.</p>` + list(M.map(m => `${m[0]}<br><span class="bl f" style="text-align:left;font-size:12.5pt;font-weight:700">${K.on ? m[1] : ""}</span>`)) },
      { cls:"loose", h:() => `<p>Work these out.</p>` + list(W.map(w => `<span style="display:inline-block;min-width:88mm">${w[0]}</span>${A(fmt(w[1]), "l")}`)) },
      { cls:"loose", h:() => `<p>How many?</p>` + list(Q.map(q => `${A(fmt(q[1]), "s")} ${q[0]}`)) },
      { h:() => `<p>Use every digit once. Don't start with 0.</p><div class="cards">${sh.map(c => `<b>${c}</b>`).join("")}</div>` + list([`The largest number: ${A(fmt(+up.join("")), "l")}`, `The smallest number: ${A(fmt(+lo.join("")), "l")}`, `The closest to <b>${nm(near.to)}</b>: ${A(fmt(near.v), "l")}`]) },
      explain(S2 ? `Is <b>1000</b> closer to 0 or to <b>${N(1e5)}</b>? How much closer? Show it on a line.` : "Is <b>1 million</b> closer to 0 or to <b>1 billion</b>? How much closer? Show it on a line.", S2 ? `Much closer to 0. It takes 100 thousands to get to ${fmt(1e5)}, and this is only the first.` : "Much closer to 0. It takes 1000 millions to get to 1 billion, and this is only the first.") ];
  }
};
window.BMS = { SHEET };
PS.start({ name:S2 ? "Build Ten Thousand" : "Build a Million", code:S2 ? "MA2-RN-01" : "MA3-RN-01", stage2:S2, tasks:l => SHEET[l]() });
})();
