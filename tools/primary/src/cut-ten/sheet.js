/* Cut It in Ten. The one-page worksheet. Strips to read and colour at Sweet and Mild; words, digits and sums at Medium; mistakes to put right at Spicy. */
(function(){
const { fmt, R, one, mix } = PK, { nb, and } = NU, { A, why, K } = PS, { S2, TOP, num, dec, dg, parts, W, last, F, digits, ab, abc, a0c, zbc } = CT, { SZ, NM, nm } = ST, d = R;
const list = (a, c) => `<ol${c ? ` class="${c}"` : ""}>${a.map(x => `<li>${x}</li>`).join("")}</ol>`, explain = (q, a) => ({ cls:"gr", h:() => `<p>${q}</p>${why(a)}` }), N = v => nb(dec(v)), B = v => `<b>${N(v)}</b>`, gap = (v, c) => A(dec(v), c || "");
/* the strip called 1, and its parts opened out, in mm. read: coloured already. Not read: empty, coloured on the answer page */
function zoom(v, rows, read){ const L = 24.5, w = 56.5, H = rows === 1 ? 9 : 7, g = rows === 1 ? 0 : 4.6, T = rows * H + (rows - 1) * g, col = read ? "#a9c1f2" : "#8fd6a8"; let s = "";
  for(let r = 1; r <= rows; r++){ const y = (r - 1) * (H + g), k = dg(v, r), x = L + k * w / 10, full = r === rows || !read ? k : (v % SZ[r - 1]) / SZ[r];
    if(read && r < rows) s += `<path d="M${x} ${y + H}h${w / 10}L${L + w} ${y + H + g}H${L}z" fill="#e6ebf3"/>`;
    if(read || K.on) s += `<rect x="${L}" y="${y}" width="${(full * w / 10).toFixed(2)}" height="${H}" fill="${col}"/>`;
    for(let i = 1; i < 10; i++) s += `<path d="M${(L + i * w / 10).toFixed(2)} ${y}v${H}" stroke="#33456a" stroke-width=".28"/>`;
    s += `<rect x="${L}" y="${y}" width="${w}" height="${H}" fill="none" stroke="#10233f" stroke-width=".6"/>`; if(read && r < rows) s += `<rect x="${x}" y="${y}" width="${w / 10}" height="${H}" fill="none" stroke="#10233f" stroke-width="1"/>`;
    s += `<text x="${L - 1.8}" y="${y + H / 2 + 1.3}" text-anchor="end" font-size="3.6" font-weight="700" fill="#33456a">${read ? ["", "1", "1 tenth", "1 hundredth"][r] : NM[r]}</text>`; }
  return `<svg class="zm" viewBox="0 -.6 ${L + w + .8} ${T + 1.2}" style="width:${L + w + .8}mm;height:${T + 1.2}mm;display:block" aria-hidden="true">${s}</svg>`; }
const pair = (v, rows, read) => `<div class="two">${v.map(x => `<div>${read ? "" : `<p class="zh">${B(x)}</p>`}${zoom(x, rows, read)}${read ? `<p class="za">${gap(x)}</p>` : ""}</div>`).join("")}</div>`;
/* decimal, words, fraction: one of the three is given in each row */
const frac = v => { const p = last(v); return F(v / SZ[p], Math.pow(10, p)); }, table = v => `<table class="rt ft3"><tr><th>decimal</th><th>parts</th><th>fraction</th></tr>${v.map((x, i) => `<tr>${[N(x), W(parts(x)), frac(x)].map((c, j) => `<td>${i === j ? `<b>${c}</b>` : K.on ? `<span class="g">${c}</span>` : ""}</td>`).join("")}</tr>`).join("")}</table>`;
const sum = (v, a) => `${B(v)} = ${a.map(x => x < 0 ? gap(-x) : N(x)).join(" + ")}`, many = (v, p) => `${B(v)} = ${A(fmt(v / SZ[p]), "s")} ${NM[p]}`;
const un = (v, p) => { const [w, f] = dec(v).split("."); return `<span class="dg2">${w}.${[...f].map((c, i) => i === p - 1 ? `<u>${c}</u>` : c).join("")}</span>`; }, pl = v => parts(v).filter(x => x[0]);
/* n different numbers, no two starting with the same digits */
const few = (n, f) => { const r = []; for(let i = 0; r.length < n && i < 300; i++){ const x = f(r.length); if(!r.some(y => y === x || (x > 1e3 && dg(x, 1) === dg(y, 1)))) r.push(x); } return r; };

const SHEET = {
  sweet(){
    if(S2){ const mm = [num(0, d(2, 9), 0), 1e4, num(1, d(2, 9), 0), num(d(2, 4), d(1, 9), 0)], r = few(2, () => num(0, d(2, 9), 0)), m = few(2, () => num(0, d(2, 9), 0)), t = few(3, () => num(0, d(2, 9), 0)), g = few(3, () => num(0, d(1, 9), 0));
      return [
        { h:() => `<p>Each strip is <b>1</b>. How much is coloured?</p>${pair(r, 1, true)}` },
        { h:() => `<p>Each strip is <b>1</b>. Colour tenths to make each number.</p>${pair(m, 1)}` },
        { h:() => `<p>Fill the gaps. Each row is one number.</p>${table(t)}` },
        { h:() => `<p>What is missing?</p>${list(g.map(x => `<b>1</b> = ${N(x)} + ${gap(1e4 - x)}`), "two")}` },
        { h:() => `<p>How many tenths altogether?</p>${list(mm.map(x => many(x, 1)), "two")}` },
        explain(`1 is cut into ten equal parts. Why is one part called a <b>tenth</b>?`, `There are ten equal parts, and it takes all ten to make 1 again. One of ten equal parts is a tenth.`) ]; }
    return hundredths();
  },
  mild(){
    if(S2) return hundredths();
    const mm = [num(0, 0, 0, d(2, 9)), num(0, 0, d(2, 9)), abc(), num(0, d(2, 9), 0)], r = [...few(1, abc), a0c()], m = few(2, i => i ? zbc() : abc()), t = [abc(), a0c(), zbc()], s = [abc(), a0c()];
    return [
      { h:() => `<p>The top strip is <b>1</b>. How much of it is coloured?</p>${pair(r, 3, true)}` },
      { h:() => `<p>Colour the parts that make each number.</p>${pair(m, 3)}` },
      { h:() => `<p>Fill the gaps. Each row is one number.</p>${table(t)}` },
      { h:() => `<p>How many thousandths altogether?</p>${list(mm.map(x => many(x, 3)), "two")}` },
      { h:() => `<p>What is missing?</p>${list(s.map((x, i) => { const p = pl(x).map(z => z[1] * SZ[z[0]]); p[i ? 1 : 1] *= -1; return sum(x, p); }))}` },
      explain(`How many thousandths make 1? How do you know?`, `1000. 1 is 10 tenths, each tenth is 10 hundredths, and each hundredth is 10 thousandths: 10 × 10 × 10.`) ];
  },
  medium(){
    const wv = () => d(2, 9) * 1e4, x = S2 ? [wv() + num(0, ...digits(2)), wv() + num(0, 0, d(2, 9)), ab(), ab()] : [abc(), wv() + zbc(), abc(), a0c()], xp = S2 ? [2, 2, 1, 2] : [2, 3, 1, 3], ones = d(2, 9), hh = d(2, 9), wr = S2 ? [[`${nb(nm(2, hh))} and ${nb(nm(0, ones))}`, num(ones, 0, hh)], [nm(2, 10 * d(2, 9) + d(1, 9)), 0], [nm(2, d(2, 9)), 0]] : [[`${nb(nm(3, hh))} and ${nb(nm(1, ones))}`, num(0, ones, 0, hh)], [nm(3, 10 * d(2, 9) + d(1, 9)), 0], [nm(3, d(2, 9)), 0]];
    wr.forEach(z => { if(!z[1]) z[1] = parseInt(z[0], 10) * SZ[TOP]; });
    const no1 = f => { let y; do y = f(); while([1, 2, 3].some(k => dg(y, k) === 1)); return y; }, n0 = (a, b) => { let y; do y = d(a, b); while(y % 10 === 0); return y; }, v = no1(S2 ? ab : abc), a = S2 ? ab() : abc(), b = (() => { let y; do y = S2 ? ab() : abc(); while(dg(y, TOP - 1) < 2); return y; })(), cut = d(1, dg(b, TOP - 1) - 1) * SZ[TOP - 1], c = S2 ? num(d(2, 9), 0, d(2, 9)) : a0c(), pa = pl(a).map(z => z[1] * SZ[z[0]]), pc = parts(c).map(z => z[1] * SZ[z[0]]); pa[pa.length - 1] *= -1; pc[0] *= -1;
    const ms = S2 ? [["A cat", n0(41, 52), "long"], ["A table", n0(66, 78), "high"], ["A door", d(201, 209), "high"]] : [["A beetle", n0(12, 29), "long"], ["A pencil", n0(141, 189), "long"], ["A door", n0(2012, 2058), "high"]], u = S2 ? "cm" : "mm", ways = () => S2 ? [`${A(dg(v, 1), "s")} tenths and ${A(dg(v, 2), "s")} hundredths`, `${A(v / 100, "s")} hundredths`] : [`${A(dg(v, 1), "s")} tenths, ${A(dg(v, 2), "s")} hundredths and ${A(dg(v, 3), "s")} thousandths`, `${A(Math.floor(v / 100), "s")} hundredths and ${A(dg(v, 3), "s")} thousandths`, `${A(v / 10, "s")} thousandths`];
    return [
      { h:() => `<p>What is the underlined digit worth?</p>${list(x.map((y, i) => `${un(y, xp[i])} &ensp; ${A(nm(xp[i], dg(y, xp[i])), "w")}`), "two")}` },
      { cls:"loose", h:() => `<p>Write each one as a decimal.</p>${list(wr.map(z => `<span class="w2">${z[0]}</span> ${gap(z[1])}`))}` },
      { cls:"loose", h:() => `<p>Write <b>${N(v)}</b> in other ways.</p>${list(ways())}` },
      { cls:"loose", h:() => `<p>What is missing?</p>${list([sum(a, pa), sum(b, [b - b % SZ[TOP - 1] - cut, -(b % SZ[TOP - 1] + cut)]), sum(c, pc)])}` },
      { cls:"loose", h:() => `<p>${S2 ? "A centimetre (cm) is 1 hundredth" : "A millimetre (mm) is 1 thousandth"} of a metre (m).</p>${list(ms.map(z => `<span class="w2">${z[0]} is ${N(z[1] * SZ[TOP])} m ${z[2]}.</span> ${A(fmt(z[1]), "s")} ${u}`))}` },
      explain(S2 ? `Why do we need the 0 in <b>0.05</b>?` : `Why do we need the 0 in <b>0.045</b>?`, S2 ? `There are no tenths, and the 0 keeps that place. Without it, the number would be 0.5, which is 5 tenths.` : `There are no tenths, and the 0 keeps that place. Without it, the number would be 0.45, which is 45 hundredths.`) ];
  },
  spicy(){
    const tv = (() => { let y; do y = ab(); while(dg(y, 1) < 2); return y; })(), tn = tv / 100, av = d(2, 9) * (S2 ? 1 : 10) + (S2 ? 0 : d(1, 9)), aw = av * SZ[TOP], [p, q] = digits(2), nv = S2 ? num(0, p, 0) + q * 100 : num(0, p, 0, q), no = S2 ? [[`${nb(nm(1, p))} and ${nb(nm(2, q))}`, nv], [nm(2, 10 * p + q), nv], [nm(1, 10 * p + q), (10 * p + q) * 1e3]] : [[`${nb(nm(1, p))} and ${nb(nm(3, q))}`, nv], [nm(3, 100 * p + q), nv], [`${nb(nm(2, 10 * p))} and ${nb(nm(3, q))}`, nv], [`${nb(nm(1, p))} and ${nb(nm(2, q))}`, num(0, p, q)]], nl = mix(no);
    const ct = d(3, 9), ck = d(1, ct - 1), cv = S2 ? num(0, ct, ct - ck) : num(0, ct, 0, ct - ck), f = (() => { let y; do y = S2 ? ab() : abc(); while(dg(y, 1) < 2 || (!S2 && dg(y, 2) < 2)); return y; })(), e = (() => { let y; do y = S2 ? ab() : abc(); while(dg(y, 1) < 3); return y; })(), e1 = d(1, dg(e, 1) - 1), t16 = 10 * d(1, 4) + d(1, 9);
    const four = S2 ? [W(parts(f)), nm(2, f / 100), `${nm(1, dg(f, 1) - 1)} and ${nm(2, 10 + dg(f, 2))}`] : [W(parts(f)), nm(3, f / 10), `${nm(2, Math.floor(f / 100))} and ${nm(3, dg(f, 3))}`];
    return [
      { cls:"loose", h:() => `<p>Both of these are wrong. Put them right.</p>${list([[`Tom says ${N(tv)} is ${tn} tenths, because the ${dg(tv, 1)} is in the tenths place.`, `It is ${tn} hundredths. ${tn} tenths is ${dec(tn * 1e3)}.`], [`Ali writes ${nb(nm(TOP, av))} as ${N(S2 ? aw * 10 : aw / 10)}.`, `It is ${dec(aw)}. The ${av % 10} goes in the ${NM[TOP]} place.`]].map(z => `${z[0]}<br><span class="bl f" style="text-align:left;font-size:12pt;font-weight:700">${K.on ? PK.plain(z[1]) : ""}</span>`))}` },
      { h:() => `<p>One of these is <b>not</b> ${B(nv)}. Put a ring around it.</p><div class="two">${nl.map(z => `<div><span class="rg${K.on && z[1] !== nv ? " on" : ""}">${z[0]}</span></div>`).join("")}</div>` },
      { h:() => `<p>What number am I?</p><p>I am more than ${N(ct * 1e3)} and less than ${N(ct * 1e3 + 1e3)}. ${S2 ? "" : "I have no hundredths. "}My ${NM[TOP]} digit is ${ck} less than my tenths digit. ${gap(cv)}</p>` },
      { cls:"loose", h:() => `<p>Write <b>${N(f)}</b> three ways, in words.</p>${list(four.map((z, i) => `<span class="bl f" style="text-align:left">${K.on ? z + (i ? "" : `<i class="eg">Others work too.</i>`) : ""}</span>`))}` },
      { cls:"loose", h:() => `<p>Fill the gaps.</p>${list([`${nb(nm(1, t16))} = ${gap(t16 * 1e3)}`, `${B(e)} = ${nb(nm(1, e1))} and ${A(fmt((e - e1 * 1e3) / SZ[TOP]), "s")} ${NM[TOP]}`])}` },
      explain(`Mei thinks the first place after the point should be called “oneths”. What would you tell her?`, `1 cut into one part is still 1. Here 1 is cut into ten equal parts, so one part is a tenth. Ten tenths make 1, just as ten ones make 10.`) ];
  }
};
function hundredths(){
  const mm = [num(0, 0, d(2, 9)), ab(), num(0, d(2, 9), 0), 1e4], r = few(2, i => i ? num(0, 0, d(2, 9)) : ab()), m = few(2, ab), t = [ab(), num(0, 0, d(2, 9)), ab()], s = few(2, ab);
  return [
    { h:() => `<p>The top strip is <b>1</b>. How much of it is coloured?</p>${pair(r, 2, true)}` },
    { h:() => `<p>Colour the parts that make each number.</p>${pair(m, 2)}` },
    { h:() => `<p>Fill the gaps. Each row is one number.</p>${table(t)}` },
    { h:() => `<p>How many hundredths altogether?</p>${list(mm.map(x => many(x, 2)), "two")}` },
    { h:() => `<p>What is missing?</p>${list(s.map((x, i) => { const p = pl(x).map(z => z[1] * SZ[z[0]]); p[i ? 0 : 1] *= -1; return sum(x, p); }), "two")}` },
    explain(`Why is <b>0.5</b> the same as <b>50 hundredths</b>?`, `Each tenth can be cut into 10 hundredths. 5 tenths, with 10 in each, is 50 hundredths.`) ];
}
PS.start({ name:"Cut It in Ten", code:S2 ? "MA2-RN-02" : "MA3-RN-02", stage2:S2, tasks:l => SHEET[l]() });
})();
