/* Cut It in Ten. The two boards, their goals, and the questions that are answered on them (2 Jan 2027).
   Cut it = one strip is 1: cut it into ten, and again, and again, and colour it by hand (boards/cut.js). Name it = the coloured part, with a line to drag between two sizes of part (boards/recut.js): one length, many names.
   Sizes are whole numbers of ten-thousandths, as everywhere in the decimals tools: 0.375 is 3750. */
var CTB = (function(){
const { S2, TOP, num, D, dg, digits, all, last, F, hund } = CT, { R, one, mix } = PK, { nb } = NU, { SZ, NM, nm } = ST, { parts, W, whole } = DC, B = h => `<b>${h}</b>`, cap = s => s[0].toUpperCase() + s.slice(1);
const read = s => { const t = String(s).trim().replace(",", "."), f = t.split(".")[1] || ""; if(!/^\d*\.?\d+$/.test(t) || f.length > TOP) return 0; return Math.round(+t * 1e4); };
const words = v => !v ? "nothing yet" : v === 1e4 ? `${nb("10 tenths")}: the whole strip` : W(parts(v)), zero = (v, p) => `There are no ${NM[p]}, so that place has a 0.`;

/* =============================================================== Cut it */
function cmsg(type, b, x){
  if(type === "cut") return x === 1 ? "Ten equal parts. What is one part called?" : `Ten equal parts again. What is one of these called?`;
  if(type === "none") return b.v() ? `There is less than 1 ${NM[x].slice(0, -1)} coloured.` : "Nothing is coloured yet."; if(type === "full") return b.v() === 1e4 ? "The whole strip is coloured." : "That would go past 1.";
  if(type === "step"){ const [r, s] = x, v = b.v(); if(r > 1 && s > 0 && v % SZ[r - 1] === 0) return `10 ${NM[r]} make 1 ${NM[v % SZ[r - 2] ? r - 1 : r - 1].slice(0, -1)}.`; if(r > 1 && s < 0 && (v + SZ[r]) % SZ[r - 1] === 0) return `There were no ${NM[r]} left, so 1 ${NM[r - 1].slice(0, -1)} was cut into ten.`; }
  return "";
}
const at = (v, d) => ({ v, d:d || 0 });
const colour = (v, o) => Object.assign({ q:`Colour ${B(D(v))} of the strip.`, start:at(0, 1), want:b => b.v() === v, near:b => near(b, v), yes:() => `${D(v)} is ${W(parts(v))}.` }, o);
/* a hint only when the digits are there, in the wrong places */
function near(b, v){ const x = b.v(); if(!x || x === v) return ""; const s = z => String(z).replace(/0/g, ""); return s(x) === s(v) || [...s(x)].sort().join("") === [...s(v)].sort().join("") && b.d() >= last(v) ? `That is ${W(parts(x))}.` : ""; }
const count = (from, p, s, to, yes) => ({ q:`Count ${s > 0 ? "on" : "back"} in ${B(NM[p])} from ${B(D(from))}. Get to ${B(D(to))}.`, start:at(from, p), count:(b, t, x) => t === "cut" ? null : t === "step" && x[0] === p && x[1] === s ? true : `Use the ${s > 0 ? "+" : "&minus;"} for ${NM[p]}, one at a time.`, want:b => b.v() === to, yes:() => yes });
const most = () => { const v = S2 ? 900 : 990; return { q:`Colour the ${B("largest")} number you can with ${B("no tenths")}.`, start:at(0, 1), want:b => b.v() === v, near:b => b.v() >= 1e3 ? `That has ${nm(1, Math.floor(b.v() / 1e3))}.` : b.v() && !S2 && b.v() === 900 ? "Almost. Could you cut once more?" : "", yes:() => `1 ${NM[TOP].slice(0, -1)} more would make a tenth.` }; };
const fix = (v, bad) => ({ q:`<i>Ali wants ${B(D(v))}. This is what he coloured.</i> Put it right.`, start:at(bad, last(bad)), want:b => b.v() === v, near:b => b.v() !== bad && b.v() !== v ? near(b, v) : "", yes:() => `He coloured ${nb(nm(last(bad), bad / SZ[last(bad)]))}. ${D(v)} is ${W(parts(v))}.` });
const less = (from, p) => { const to = from - SZ[p]; return { q:`Take ${B(nb("1 " + NM[p].slice(0, -1)))} from ${B(D(from))}.`, start:at(from, p), want:b => b.v() === to, near:b => b.v() === from - 1e3 ? "That is 1 tenth less." : !S2 && b.v() === from - 100 ? "That is 1 hundredth less." : "", yes:() => `${D(to)}. 1 tenth was cut up to do it.` }; };
const between = (a, c, d) => ({ q:`Colour a number ${B("between")} ${B(D(a))} and ${B(D(c))}.`, start:at(a, d), want:b => b.v() > a && b.v() < c, near:b => b.d() === d ? "Is there room in between? Try one more cut." : "", yes:b => `${D(b.v())} is in between. There are others.` });
const leave = (p, n) => { const v = 1e4 - n * SZ[p]; return { q:`Leave only ${B(nb(nm(p, n)))} ${B("not")} coloured.`, start:at(0, 1), want:b => b.v() === v, near:b => b.v() > 5e3 && b.v() !== v && b.d() >= p ? `${D(1e4 - b.v())} is not coloured.` : "", yes:() => `${D(v)} and ${D(1e4 - v)} make 1.` }; };
const extra = (a, p, n) => { const v = a * SZ[p - 1] + n * SZ[p], q = `${nb(nm(p - 1, a))} and ${nb(nm(p, n))}`; return { q:`Colour ${B(q)}.`, start:at(0, 1), want:b => b.v() === v, near:b => b.v() === a * SZ[p - 1] + (n - 10) * SZ[p] ? `Ten of the ${NM[p]} make 1 more ${NM[p - 1].slice(0, -1)}.` : b.v() === a * SZ[p - 1] + n * SZ[p + 1] && p < 3 ? `That has ${nm(p + 1, n)}.` : "", yes:() => `${D(v)}. ${cap(nm(p, n))} is ${nm(p - 1, 1)} and ${nm(p, n - 10)}.` }; };
const nearest = () => ({ q:`Get as close as you can to ${B(D(7e3))}, with a ${B("4")} in the hundredths place.`, start:at(0, 1), want:b => b.v() === 7400, near:b => !b.v() || b.d() < 2 ? "" : dg(b.v(), 2) !== 4 ? "There is no 4 in the hundredths place." : `That is ${D(Math.abs(b.v() - 7e3))} away. Can you get closer?`, yes:() => `${D(7400)} is ${D(400)} away. ${D(6400)} is ${D(600)} away.` });
const use = () => { const v = S2 ? 5200 : 250, set = S2 ? [2, 5] : [0, 2, 5], has = x => set.map((z, i) => dg(x, i + 1)).sort().join() === set.join(); return { q:`<i>Use the digits ${set.slice(0, -1).join(", ")} and ${set[set.length - 1]} after the point.</i> ${S2 ? `Get as close as you can to ${B(D(4e3))}.` : `Colour the ${B("smallest")} number.`}`, start:at(0, 1), want:b => b.v() === v, near:b => b.d() === TOP && b.v() && has(b.v()) ? S2 ? `That is ${D(Math.abs(b.v() - 4e3))} away. Can you get closer?` : "You can make a smaller one." : "", yes:() => S2 ? `${D(5200)} is ${D(1200)} away. ${D(2500)} is ${D(1500)} away.` : `${D(250)}. The 0 goes in the largest place.` }; };
const CG = S2 ? {
  sweet:[colour(3000, { q:`Colour ${B(nb("3 tenths"))} of the strip.`, start:at(0, 0), yes:() => `That is ${D(3000)}: 3 of the 10 parts.` }), colour(7000), leave(1, 2), count(6000, 1, 1, 1e4, "10 tenths make 1.")],
  mild:[colour(3700), colour(400, { q:`Colour ${B(nb("4 hundredths"))}.`, yes:() => `That is ${D(400)}. ${zero(400, 1)}` }), colour(4000, { start:at(400, 2), q:`<i>This is ${D(400)}.</i> Now colour ${B(D(4e3))}.`, yes:() => "4 tenths. Each one is ten times as long as a hundredth." }), count(2800, 2, 1, 3100, `${D(2900)}, ${D(3e3)}, ${D(3100)}.`)],
  medium:[most(), fix(5000, 500), less(4000, 2), between(6000, 7000, 1)],
  spicy:[leave(2, 1), extra(2, 2, 14), nearest(), use()]
} : {
  sweet:[colour(4000, { q:`Colour ${B(nb("4 tenths"))} of the strip.`, start:at(0, 0), yes:() => `That is ${D(4e3)}: 4 of the 10 parts.` }), colour(3700), colour(400, { q:`Colour ${B(nb("4 hundredths"))}.`, yes:() => `That is ${D(400)}. ${zero(400, 1)}` }), count(2800, 2, 1, 3100, `${D(2900)}, ${D(3e3)}, ${D(3100)}.`)],
  mild:[colour(3750), colour(4060, { yes:() => `4 tenths and 6 thousandths. ${zero(4060, 2)}` }), colour(120, { q:`Colour ${B(nb("12 thousandths"))}.`, near:b => b.v() === 1200 ? "That is 12 hundredths." : b.v() === 20 ? "That is only the 2." : "", yes:() => `That is ${D(120)}: ${W(parts(120))}.` }), count(2980, 3, 1, 3020, `${D(2990)}, ${D(3e3)}, ${D(3010)}, ${D(3020)}.`)],
  medium:[most(), fix(3500, 350), less(4000, 3), between(6000, 6100, 2)],
  spicy:[leave(3, 1), extra(2, 2, 14), nearest(), use()]
};
let lvC = "sweet"; const C0 = S2 ? { sweet:at(0, 0), mild:at(3000, 1), medium:at(700, 2), spicy:at(9900, 2) } : { sweet:at(0, 0), mild:at(3700, 2), medium:at(3050, 3), spicy:at(9990, 3) };
const qs = new URLSearchParams(location.search), n0 = read(qs.get("n") || ""); let firstC = n0 > 0 && n0 <= 1e4 ? n0 : 0, firstN = n0 > 0 && n0 <= 2e4 ? n0 : 0;
const newC = l => l === "sweet" ? S2 ? at(R(1, 9) * 1e3, 1) : at(CT.ab(), 2) : S2 ? at(l === "mild" ? CT.ab() : one([CT.ab, () => R(2, 9) * 100])(), 2) : at(l === "mild" ? CT.abc() : one([CT.a0c, CT.zbc, CT.abc])(), 3);
const put = `<h3>Put a number on the board</h3><div class="putN"><input id="bdNum" type="text" inputmode="decimal" maxlength="6" aria-label="A decimal for the board"><button type="button" class="shB" data-bput="">Show it</button></div><p id="bdNumMsg" aria-live="polite">`;
const cut = BD.page({
  id:"cut", name:"Cut it", hello:"Cut the strip. Drag the purple handle. How much of 1 is coloured?", set:"cut-ten", covered:"wd", lab:{ w:"Name", d:"Number", clear:"Start again", ask:"How much is coloured?", next:"Say the next one first. Then press +." },
  make:(h, on) => CB.make(h, { on, top:TOP, fresh:() => newC(lvC) }), start:l => { lvC = l; const n = firstC; firstC = 0; return n ? at(n, Math.max(1, n % 1e4 ? last(n) : 1)) : C0[l]; }, words:b => words(b.v()), digits:b => D(b.v()), msg:cmsg, goals:CG,
  put:(b, v) => { const n = read(v); return n ? b.set(n) : false; }, sheet:() => `${put}Up to 1, such as ${S2 ? "0.35" : "0.375"}.</p>`, print:b => `board=cut&n=${DC.dec(b.v())}`
});

/* =============================================================== Name it */
const same = (b, a) => { const p = b.parts(); return p.length === a.length && p.every((x, i) => x[0] === a[i][0] && x[1] === a[i][1]); }, atFor = (a, hi, lo) => { const r = []; let s = 0; for(let k = hi; k < lo; k++){ const x = a.find(y => y[0] === k); s += x ? x[1] * SZ[k] : 0; r.push(s); } return r; };
const nst = (v, hi, lo) => ({ v, hi, lo }), rng = (v, a, o) => { const p = RB.places(v), h = o && o.hi !== undefined ? o.hi : Math.min(p[0], ...a.map(x => x[0])), l = o && o.lo !== undefined ? o.lo : Math.max(p[1], ...a.map(x => x[0])); return [h, Math.max(l, h + 1)]; };
const says = (v, a, o) => { const [h, l] = rng(v, a, o); return Object.assign({ q:`Make ${B(D(v))} say ${B(W(a))}.`, start:nst(v, h, l), want:b => same(b, a), yes:() => `${D(v)} is ${W(a)}. Nothing was added or taken away.` }, o && o.g); };
const howMany = (v, p, o) => { const n = v / SZ[p], [h, l] = rng(v, [[p, n]], o); return { q:`How many ${B(NM[p])} are in ${B(D(v))} altogether? Drag to see.`, start:nst(v, h, l), want:b => same(b, [[p, n]]), near:b => b.parts().some(x => x[0] === p && x[1] > 9) ? `Is all of it in ${NM[p]}?` : "", yes:() => `${D(v)} is ${nb(nm(p, n))}.` }; };
const names = (v, w, c, o) => { const [h, l] = RB.places(v); return Object.assign({ q:`Find ${B(w)} names for ${B(D(v))}.`, start:nst(v, h, l), find:c, want:() => false, yes:() => `${cap(w)} names for one length.` }, o); };
const asF = (v, p) => { const n = v / SZ[p], m = Math.pow(10, p), [h, l] = rng(v, [[p, n]]); return { q:`Make ${B(D(v))} say ${B(F(n, m))}.`, start:nst(v, h, l), want:b => same(b, [[p, n]]), near:b => b.parts().length === 1 ? `That is ${b.name()}.` : "", yes:() => `${F(n, m)} is ${nb(nm(p, n))}: ${D(v)}.` }; };
const withN = (v, n, more) => { const [h, l] = RB.places(v); return { q:`Make ${B(D(v))} with exactly ${B(nb(n + " parts"))}.`, start:nst(v, h, l), want:b => b.pieces() === n, near:b => `That is ${b.pieces()} parts. ${b.pieces() < n ? "One more cut gives 9 more." : "That is too many."}`, yes:b => `${cap(b.name())}: ${n} parts.${more ? " There is another way." : ""}` }; };
const NG = S2 ? {
  sweet:[says(1e4, [[1, 10]]), says(14000, [[1, 14]]), says(2e4, [[0, 1], [1, 10]]), howMany(17000, 1)],
  mild:[says(3400, [[2, 34]]), says(5200, [[1, 4], [2, 12]]), howMany(6000, 2), names(4300, "three", 3)],
  medium:[asF(2500, 2), withN(5300, 17), says(12500, [[1, 12], [2, 5]]), names(6200, "five", 5)],
  spicy:[says(3500, [[2, 35]], { g:{ q:`<i>Tom says ${D(3500)} is 35 tenths.</i> Show him what there are ${B("35")} of.`, near:b => `That is ${b.name()}.`, yes:() => `35 hundredths. 35 tenths would be ${D(35000)}.` } }), { q:`Make a name for ${B(D(4000))} that has ${B(nb("3 tenths"))} in it.`, start:nst(4000, 1, 2), want:b => b.parts().some(x => x[0] === 1 && x[1] === 3), yes:b => `${D(4000)} is ${b.name()}.` }, howMany(12500, 2), withN(2700, 27)]
} : {
  sweet:[says(3400, [[2, 34]]), says(5200, [[1, 4], [2, 12]]), howMany(6000, 2), names(4300, "three", 3)],
  mild:[says(2560, [[3, 256]]), says(2560, [[2, 25], [3, 6]]), says(2560, [[1, 2], [3, 56]]), names(4350, "four", 4)],
  medium:[asF(2500, 3), howMany(13000, 1), withN(4050, 18), names(3250, "three", 3, { q:`Find ${B("three")} names for ${B(D(3250))} with ${B("two sizes")} of part in each.`, ok:b => b.parts().length === 2, near:b => b.parts().length === 2 ? "" : `That name has ${b.parts().length === 1 ? "one size" : "three sizes"} of part.`, yes:() => "Three names, two sizes in each." })],
  spicy:[says(3500, [[2, 35]], { g:{ q:`<i>Tom says ${D(3500)} is 35 tenths.</i> Show him what there are ${B("35")} of.`, near:b => `That is ${b.name()}.`, yes:() => `35 hundredths. 35 tenths would be ${D(35000)}.` } }), { q:`Make a name for ${B(D(4000))} that has ${B(nb("3 tenths"))} in it.`, start:nst(4000, 1, 3), want:b => b.parts().some(x => x[0] === 1 && x[1] === 3), yes:b => `${D(4000)} is ${b.name()}.` }, says(12500, [[1, 12], [2, 5]]), withN(2080, 28, true)]
};
const nmsg = (type, b, x) => type !== "line" || !x ? "" : x.n > 0 ? `${nb(nm(x.k, x.n))} ${x.n === 1 ? "is" : "are"} ${nb(nm(x.k + 1, 10 * x.n))}.` : `${nb(nm(x.k + 1, -10 * x.n))} make ${nb(nm(x.k, -x.n))}.`;
let lvN = "sweet"; const N0 = S2 ? { sweet:nst(13000, 0, 1), mild:nst(3700, 1, 2), medium:nst(4200, 1, 2), spicy:nst(13500, 0, 2) } : { sweet:nst(3700, 1, 2), mild:nst(3750, 1, 3), medium:nst(4260, 1, 3), spicy:nst(13500, 0, 2) };
const wab = () => num(1, ...digits(2)), newN = l => { const f = l === "sweet" ? S2 ? () => num(1, R(1, 9), 0) : CT.ab : l === "mild" ? S2 ? CT.ab : CT.abc : S2 ? one([CT.ab, wab]) : one([CT.abc, CT.a0c, wab]), v = f(), p = RB.places(v); return nst(v, p[0], p[1]); };
const name = BD.page({
  id:"name", name:"Name it", hello:"Drag a purple line. Is it still the same number?", set:"cut-ten", covered:"wd", lab:{ w:"Name", d:"Number", n:"Names so far", clear:"As it was", ask:"" }, key:b => b.name(),
  make:(h, on) => RB.make(h, { on, fresh:() => newN(lvN) }), start:l => { lvN = l; const n = firstN; firstN = 0; if(n){ const p = RB.places(n); if(p[1] - p[0] < 3) return nst(n, p[0], p[1]); } return N0[l]; },
  words:b => { const p = b.parts(); return b.name() + (p.length === 1 && p[0][0] ? ` &ensp;${F(p[0][1], Math.pow(10, p[0][0]))}` : ""); }, digits:b => D(b.v()), msg:nmsg, goals:NG,
  put:(b, v) => { const n = read(v); return n ? b.set(n) : false; }, sheet:() => `${put}Up to 2, such as 1.3 or ${S2 ? "0.35" : "0.375"}.</p>`, print:b => { const s = b.state(); return `board=name&n=${DC.dec(s.v)}&at=${[s.hi, s.lo, ...s.at].join(".")}`; }
});

/* =============================================================== questions answered on a board (the quiz) */
const cutQ = (o, hide) => BD.ask(Object.assign({ cat:"pv-make", lay:"wide", make:(h, on) => CB.make(h, { on, top:TOP, ask:hide ? "w" : "" }), digits:b => D(b.v()), msg:(t, b, x) => t === "cut" ? "" : cmsg(t, b, x), start:at(0, 1), empty:b => b.v() ? "" : "Colour some of the strip first.", r:b => `That is ${D(b.v())}: ${words(b.v())}.` }, o));
const nameQ = (o, hide) => BD.ask(Object.assign({ cat:"pv-rename", lay:"wide", make:(h, on) => RB.make(h, { on, ask:hide ? "w" : "" }), digits:b => D(b.v()), r:b => `It says ${b.name()}.` }, o));
const Q = {
  colour(v, hide, o){ return cutQ(Object.assign({ q:`Colour ${B(D(v))} of the strip.`, want:b => b.v() === v, answer:at(v, last(v)), yes:`${D(v)} is ${W(parts(v))}.` }, o), hide); },
  words(a, hide){ const v = a.reduce((s, x) => s + x[1] * SZ[x[0]], 0), p = parts(v); return cutQ({ q:`Colour ${B(W(a))} of the strip.`, want:b => b.v() === v, answer:at(v, last(v)), yes:W(p) === W(a) ? `That is ${D(v)}.` : `That is ${D(v)}: ${W(p)}.` }, hide); },
  fix(v, bad, who){ return cutQ({ q:`<i>${who} wants ${B(D(v))}. This is what ${who} coloured.</i> Put it right.`, start:at(bad, last(bad)), empty:b => b.v() === bad ? "It is still as it was. Move the handle." : b.v() ? "" : "Colour some of the strip first.", want:b => b.v() === v, answer:at(v, Math.max(last(v), last(bad))), yes:`${D(v)} is ${W(parts(v))}. ${D(bad)} is ${W(parts(bad))}.` }, true); },
  on(v, p, k){ const to = v + k * SZ[p], s = k > 0 ? 1 : -1, n = Math.abs(k); return cutQ({ cat:"pv-count", q:`<i>Here is ${B(D(v))}.</i> Count ${k > 0 ? "on" : "back"} ${B(nb(nm(p, n)))}.`, start:at(v, p), want:b => b.v() === to, empty:b => b.v() === v ? "It hasn’t changed yet." : "", answer:at(to, p), yes:Array.from({ length:n }, (x, i) => D(v + s * (i + 1) * SZ[p])).join(", ") + "." }, true); },
  most(){ const g = most(); return cutQ({ q:g.q, want:g.want, answer:at(S2 ? 900 : 990, TOP), yes:g.yes(), r:b => b.v() >= 1e3 ? `${D(b.v())} has ${nb(nm(1, Math.floor(b.v() / 1e3)))} in it.` : `${D(b.v())} has no tenths. A larger number has none too.` }, true); },
  left(v){ const r = 1e4 - v, p = last(r); return cutQ({ q:`Leave ${B(nb(nm(p, r / SZ[p])))} ${B("not")} coloured.`, want:b => b.v() === v, answer:at(v, last(v)), yes:`${D(v)} and ${D(r)} make 1.`, r:b => `${D(1e4 - b.v())} is not coloured.` }, true); },
  says(v, a, hide, o){ const [h, l] = rng(v, a, o); return nameQ({ q:`Drag the line${l - h > 1 ? "s" : ""} so that ${B(D(v))} says ${B(W(a))}.`, start:nst(v, h, l), want:b => same(b, a), answer:{ v, hi:h, lo:l, at:atFor(a, h, l) }, yes:`${D(v)} is ${W(a)}.` }, hide); },
  none(v, p){ const [h, l] = RB.places(v); return nameQ({ q:`Make a name for ${B(D(v))} with ${B("no " + NM[p])} in it.`, start:nst(v, h, l), want:b => !b.parts().some(x => x[0] === p), answer:{ v, hi:h, lo:l, at:RB.std(v, h, l).map((x, i) => h + i === p ? i ? RB.std(v, h, l)[i - 1] : 0 : x) }, yes:b => `${D(v)} is ${b.name()}.` }, true); },
  frac(v, p){ const g = asF(v, p), s = g.start; return nameQ({ q:g.q, start:s, want:g.want, answer:{ v, hi:s.hi, lo:s.lo, at:atFor([[p, v / SZ[p]]], s.hi, s.lo) }, yes:g.yes() }, true); }
};
return { boards:[cut, name], CG, NG, Q, newC, newN, read, same };
})();
