/* Between Which Two? The two boards, their goals, and the questions that are answered on them (2 Jan 2027).
   Order it = number cards hung on a line (boards/hang.js): hang them where you think, then show their places. Round it = a flag on two lines (boards/flag.js): which two is it between, and which is nearer?
   Nothing here says "five or more". Halfway is a place on the line, and going up from it is something people agreed. */
var BWB = (function(){
const { S2, K1, K2, K3, TOP, lo, rnd, nm, diff, noisy, same } = BW, { fmt:f, R, one, mix } = PK, { T, UNIT, u, U, u1, N, nb, and } = NU, B = h => `<b>${h}</b>`, E = K3, cap = s => s[0].toUpperCase() + s.slice(1), num = v => +String(v).replace(/[^\d]/g, "");
const top1 = nb(S2 ? f(1e5) : "1 billion"), ends = h => h >= 1e9 ? ["0", top1] : undefined, mid = (a, b) => (a + b) / 2;

/* =============================================================== Order it */
const of = (m, p) => Math.round(m * p);                                  /* 4.02 of a million, exactly */
const near = .045, fine = .025;                                          /* close enough: under half a step of ten. On the line to 1 billion, a quarter of a step */
/* the shortest tidy line that holds these numbers: one place in ten steps, two of them in twenty, or (when the numbers are very close together) five of them in five */
function lineFor(a){ const h = Math.max(...a), w = Math.min(...a), fit = (m, n, lab) => { for(let k = 1; k < 10; k++){ const x = lo(w, k), y = x + m * T(k); if(y <= TOP && (h < y || h === TOP && y === TOP)) return { lo:x, hi:y, n, lab, ends:x ? undefined : ends(y) }; } return null; }, size = z => z ? z.hi - z.lo : Infinity, all = { lo:0, hi:TOP, n:10, lab:"half", ends:ends(TOP) };
  const p = fit(1, 10, "half"), q = fit(2, 20, "half"), r = (size(q) < size(p) ? q : p) || all, v = fit(5, 5, "ends"); return h - w < .2 * size(r) && size(v) < size(r) ? v : r; }
const cards = (L, a) => Object.assign({ n:10, lab:"half" }, L, { cards:a.map(x => typeof x === "object" ? Object.assign({}, x) : { v:x }) });
const say = c => c.h || N(c.v), total = b => b.cards().filter(c => !c.free).length;
/* which card is out of order, and why: the two that are the wrong way round */
function swapped(b){ const a = b.cards().map((c, i) => ({ i, x:c.x, v:b.val(i), c })).filter(z => z.x !== null).sort((p, q) => p.x - q.x); for(let i = 1; i < a.length; i++) if(a[i - 1].v >= a[i].v) return [a[i - 1], a[i]]; return null; }
const orderNear = b => { if(!b.all()) return ""; const s = swapped(b); return s ? `Look at ${say(s[0].c)} and ${say(s[1].c)} again.` : ""; };
const far = (b, t) => { let w = -1; b.cards().forEach((c, i) => { if(c.x !== null && !c.fix && !c.free && b.off(i) > (t || near) && (w < 0 || b.off(i) > b.off(w))) w = i; }); return w; };
const placeNear = b => { if(!b.all()) return ""; const i = far(b); if(i < 0) return ""; const S = b.state(), c = S.cards[i], st = (S.hi - S.lo) / S.n, l = S.lo + Math.floor((c.v - S.lo) / st) * st; return `What is one step worth? Look at ${say(c)} again.`; };
const inOrder = (L, a, q, yes, o) => Object.assign({ q, start:cards(L, a), want:b => b.all() && b.right(), near:orderNear, yes:() => yes }, o);
const close = (L, a, q, yes, o) => Object.assign({ q, start:cards(L, a), want:b => b.all() && far(b) < 0, near:placeNear, yes:() => yes }, o);
const blank = (L, a, ok, q, yes, hint, o) => Object.assign({ q, start:cards(L, a.map(v => ({ v, fix:1 })).concat({ v:0, free:1 })), want:b => { const i = b.cards().findIndex(c => c.free), v = b.val(i); return v !== null && ok(v); }, near:b => { const v = b.val(b.cards().findIndex(c => c.free)); return v === null ? "" : hint(v); }, yes:b => yes(b.val(b.cards().findIndex(c => c.free))) }, o);
/* cards that someone has already hung, in the wrong order or the wrong place */
const hung = (L, a, x) => cards(L, a.map((v, i) => Object.assign(typeof v === "object" ? v : { v }, { x:x[i] })));
const z1 = T(K1), z2 = T(K2), W = x => x * T(E - 3), by = (b, L) => { const a = b.cards().slice().sort((p, q) => p.v - q.v).map(say); return a.join(", "); };
const unit = (k, c) => ({ v:c * T(k), h:u(k, c) });
const FIRST = S2 ? [345, 304, 354] : [3450, 3045, 3540];
const OG = {
  sweet:[
    inOrder({ lo:3 * z1, hi:4 * z1 }, FIRST, "Hang the cards in order, smallest first.", `${FIRST.slice().sort((p, q) => p - q).map(N).join(", ")}. The ${UNIT[K1]} are the same, so look at the ${UNIT[K1 - 1]}.`),
    close({ lo:0, hi:10 * z1, lab:"all" }, [2.5, 9, 6].map(x => of(x, z1)), "Hang each card close to where its number goes.", `Each step is ${N(z1)}.`),
    blank({ lo:3 * z1, hi:4 * z1 }, [3.3, 3.8].map(x => of(x, z1)), v => v > of(3.3, z1) && v < of(3.8, z1), `Hang the blank card between ${B(N(of(3.3, z1)))} and ${B(N(of(3.8, z1)))}. What could it be?`, v => `It could be ${N(v)}. Many numbers fit.`, v => v <= of(3.3, z1) ? `That is not past ${N(of(3.3, z1))}.` : v >= of(3.8, z1) ? `That is past ${N(of(3.8, z1))}.` : ""),
    Object.assign(inOrder({ lo:of(.9, z1), hi:of(1.1, z1), n:20 }, [.98, 1.02, 1.07].map(x => of(x, z1)), `<i>Sam hung these cards.</i> Put them right.`, `${N(of(1.02, z1))} is past ${N(z1)}. ${N(of(.98, z1))} isn’t there yet.`), { start:hung({ lo:of(.9, z1), hi:of(1.1, z1), n:20 }, [.98, 1.02, 1.07].map(x => of(x, z1)), [.9, .3, .55]) })
  ],
  mild:[
    inOrder({ lo:2 * z2, hi:3 * z2 }, [2350, 2530, 2035, 2305].map(x => of(x / 1000, z2)), "Hang the cards in order, smallest first.", `${[2035, 2305, 2350, 2530].map(x => N(of(x / 1000, z2))).join(", ")}.`),
    close({ lo:0, hi:10 * z2 }, [.9, 4.2, 7.5].map(x => of(x, z2)), "Hang each card close to where its number goes.", `Each step is ${N(z2)}. ${N(of(.9, z2))} isn’t there yet.`),
    blank({ lo:3 * z2, hi:5 * z2, n:20 }, [3.9, 4.2].map(x => of(x, z2)), v => v > of(3.9, z2) && v < of(4.2, z2), `Hang the blank card between ${B(N(of(3.9, z2)))} and ${B(N(of(4.2, z2)))}. What could it be?`, v => `It could be ${N(v)}. Many numbers fit.`, v => v <= of(3.9, z2) ? `That is not past ${N(of(3.9, z2))}.` : v >= of(4.2, z2) ? `That is past ${N(of(4.2, z2))}.` : ""),
    Object.assign(inOrder({ lo:of(.9, z2), hi:of(1.1, z2), n:20 }, [.99, 1.02].map(x => of(x, z2)), `<i>Mia says 9 is larger than 1, so ${N(of(.99, z2))} goes last.</i> Put her cards right.`, `The 1 is ${U(K2, 1)}. The 9 is only ${U(K2 - 1, 9)}.`), { start:hung({ lo:of(.9, z2), hi:of(1.1, z2), n:20 }, [.99, 1.02].map(x => of(x, z2)), [.85, .35]) })
  ],
  medium:[
    inOrder({ lo:4 * T(E), hi:5 * T(E) }, (S2 ? [42713, 42173, 47213, 40981] : [4271300, 4217300, 4721300, 4098100]), "Hang the cards in order, smallest first.", `The ${UNIT[E]} are the same. Look at the ${UNIT[E - 1]}, then the ${UNIT[E - 2]}.`),
    close({ lo:0, hi:TOP, ends:ends(TOP) }, [.09, .45, .81].map(x => of(x, TOP)), "Hang each card close to where its number goes.", `Each step is ${S2 ? N(1e4) : nb("100 million")}.`),
    blank({ lo:2 * T(E), hi:3 * T(E) }, [2.4, 3].map(x => of(x, T(E))), v => Math.abs(v - of(2.7, T(E))) <= of(.01, T(E)), `Hang the blank card the ${B("same distance")} from both cards. What is its number?`, v => `${N(of(2.7, T(E)))} is ${N(of(.3, T(E)))} from each one.`, v => v < of(2.69, T(E)) ? "That is nearer to the smaller one." : v > of(2.71, T(E)) ? "That is nearer to the larger one." : ""),
    (a => inOrder({ lo:3 * T(E), hi:4 * T(E) }, a, "Hang the cards in order. What is each one in digits?", a.slice().sort((p, q) => p.v - q.v).map(c => N(c.v)).join(", ") + "."))([unit(E - 1, 34), { v:of(3.05, T(E)), h:S2 ? and([[E, 3], [E - 2, 5]]) : nb("3 million 50 thousand") }, unit(E - 2, 309)])
  ],
  spicy:[
    close({ lo:0, hi:TOP, lab:"ends", ends:ends(TOP) }, S2 ? [1000, 10000, 50000] : [1e6, 1e7, 1e8], `The line goes to ${B(top1)}. Hang each card close to where its number goes.`, S2 ? `${N(1e5)} is 100 thousands. 1000 is only the first of them.` : "1 billion is 1000 millions. 1 million is only the first of them.", { want:b => b.all() && far(b, fine) < 0, near:b => b.all() && far(b, fine) >= 0 ? `How many of ${say(b.cards()[far(b, fine)])} would reach the end?` : "" }),
    (a => inOrder({ lo:0, hi:3 * T(E - 1), n:6, lab:"ends" }, a, `Hang the cards in order. Which is the ${B("largest")}?`, a.slice().sort((p, q) => p.v - q.v).map(c => N(c.v)).join(", ") + ". Look at the size of the place, not only how many."))([unit(E - 2, 9), unit(E - 1, 2), unit(E - 2, 12), unit(E - 3, 95)]),
    (() => { const a = [.94, 1.049, 1.2, 1.06, 1.5].map(x => of(x, T(E))), L = { lo:of(.9, T(E)), hi:of(1.6, T(E)), n:7, lab:"ends" }, X = [.06, .5, .28, .72, .9], moved = b => b.cards().map((c, i) => i).filter(i => Math.abs(b.cards()[i].x - X[i]) > .001); return { q:`Move only ${B("one card")} to put these in order.`, start:hung(L, a, X), want:b => b.all() && b.right() && moved(b).length === 1, near:b => b.right() ? `That is in order, but ${moved(b).length} cards moved.` : moved(b).length > 1 ? "That is more than one card. Press Undo, and look for the one that is wrong." : moved(b).length ? "Not that one alone." : "", yes:() => `Only ${N(a[2])} was out of place.` }; })(),
    (() => { const e = T(E), a = 4 * e - T(E - 3), c = 4 * e + T(E - 3), L = { lo:4 * e - 2 * T(E - 3), hi:4 * e + 2 * T(E - 3), n:4 * 1 }; return { q:`Hang both blank cards between ${B(N(a))} and ${B(N(c))}: one on each side of ${B(N(4 * e))}.`, start:cards(L, [{ v:a, fix:1 }, { v:c, fix:1 }, { v:0, free:1 }, { v:0, free:1 }]), want:b => { const v = [b.val(2), b.val(3)].sort((p, q) => p - q); return b.all() && v[0] > a && v[0] < 4 * e && v[1] > 4 * e && v[1] < c; }, near:b => b.all() ? "One goes before the middle mark, and one after it." : "", yes:b => `${N(Math.min(b.val(2), b.val(3)))} and ${N(Math.max(b.val(2), b.val(3)))}. There is always room for more.` }; })()
  ]
};
/* new cards for each level */
const four = k => mix(noisy(k, 4)), SETS = {
  sweet:() => { const a = same(K1); return cards({ lo:lo(Math.min(...a), K1), hi:lo(Math.min(...a), K1) + z1, lab:"half" }, a); },
  mild:() => R(0, 1) ? (a => cards({ lo:lo(Math.min(...a), K2), hi:lo(Math.min(...a), K2) + z2 }, a))(same(K2)) : cards({ lo:0, hi:10 * z2 }, mix([R(3, 9) / 10, R(11, 19) / 10, R(4, 9) + R(1, 9) / 10].map(x => Math.round(x * 10) * z2 / 10))),
  medium:() => { const d = R(2, 8), a = mix([11, 29, 47, 68, 86]).slice(0, 4).map(x => d * T(E) + (x + R(-4, 4)) * T(E - 2)); return cards({ lo:d * T(E), hi:(d + 1) * T(E) }, a); },
  spicy:() => cards({ lo:0, hi:TOP, lab:"ends", ends:ends(TOP) }, mix([R(2, 9) * TOP / 1000, R(2, 9) * TOP / 100, R(15, 45) * TOP / 100, R(55, 95) * TOP / 100]))
};
function omsg(type, b){ if(type === "hang") return ""; if(type === "sel") return ""; return ""; }
const listH = b => { const n = b.cards().filter(c => c.free && c.x === null).length; return b.cards().map((c, i) => [b.val(i), c]).filter(x => x[0] !== null).sort((p, q) => p[0] - q[0]).map(x => N(x[0])).concat(n ? ["?"] : []).join(", "); };
let lvO = "sweet";
const order = BD.page({
  id:"order", name:"Order it", hello:"Hang each card on the line where you think it goes.", set:"between", covered:"w", keep:"p", cards:"w", eye:["Show their places", "Back to our places"], lab:{ w:"In order", clear:"Take down", nw:"New cards", ask:"" },
  make:(h, on) => HB.make(h, { on, line:lineFor, fresh:() => SETS[lvO](), mine:() => { order.cov.p = true; } }), start:l => { lvO = l; return OG[l][l === "sweet" || l === "mild" ? 0 : 1].start; }, words:listH, digits:() => "", msg:omsg, goals:OG,
  put:(b, v) => { const a = String(v).split(/[,;]|\s{2,}|\sand\s/).map(num).filter(x => x > 0 && x <= TOP); return b.set(a); },
  sheet:() => `<h3>Put your own cards on the line</h3><div class="putN"><input id="bdNum" type="text" maxlength="80" aria-label="Two to five numbers, with a comma between them"><button type="button" class="shB" data-bput="">Show them</button></div><p id="bdNumMsg" aria-live="polite">Two to five numbers, with a comma between them.</p>`,
  print:b => `board=order&c=${b.cards().filter(c => !c.free).map(c => c.v).join(".")}&at=${b.state().lo}.${b.state().hi}.${b.state().n}`
});

/* =============================================================== Round it */
const H = x => x >= 1e9 ? nb("1 billion") : N(x);
const where = b => b.hid() ? `Between ${H(b.l())} and ${H(b.h())}.` : b.on() ? `${H(b.v())}, a round ${nm(b.k())}.` : `Between ${H(b.l())} and ${H(b.h())}. ${b.half() ? "Exactly halfway." : `Nearer to ${H(b.near())}.`}`;
function rmsg(type, b, x){ if(type === "full") return "There is room for six marks. Press Rub out to start again."; if(type === "deep") return "That is as close as it goes."; if(type === "none") return ""; return ""; }
const st = (v, k, o) => Object.assign({ v, k }, o);
/* slide the flag to a number that isn't written on it */
const put = (v, k, o) => Object.assign({ q:`Put the flag on ${B(N(v))}.`, start:st(k === K1 && v > 5 * T(k) ? 2 * T(k) : lo(v, k + 1) + T(k + 1) - 2 * T(k), k), cover:"d", show:"w", want:b => b.v() === v, near:b => rnd(b.v(), k - 1) === v ? "Very close." : lo(b.v(), k) === lo(v, k) ? `Each step on the lower line is ${N(T(k - 1))}.` : "", yes:() => `It is ${U(k - 1, (v - lo(v, k)) / T(k - 1))} past ${N(lo(v, k))}.` }, o);
/* rounding is a move: slide the flag to the nearer round number */
const roundTo = (v, k, o) => { const a = rnd(v, k), l = lo(v, k), h = l + T(k), w = a === l ? h : l; return Object.assign({ q:`Round ${B(N(v))} to the nearest ${B(nm(k))}. Slide the flag there.`, start:st(v, k), want:b => b.v() === a, near:b => b.v() === w ? (w === l ? `${N(v)} is past halfway (${N(l + T(k) / 2)}).` : `${N(v)} has not reached halfway (${N(l + T(k) / 2)}).`) : b.v() % T(k) ? (b.v() !== v && Math.abs(b.v() - rnd(b.v(), k)) <= .04 * T(k) ? "Nearly there. Slide it right onto the round number." : "") : `${N(v)} is between ${N(l)} and ${N(h)}.`, yes:() => `${N(v)} is ${N(Math.abs(v - a))} from ${N(a)}, and ${N(Math.abs(v - w))} from ${N(w)}.` }, o); };
const halfOf = (l, k, yes) => ({ q:`Put the flag ${B("exactly halfway")} between ${B(N(l))} and ${B(N(l + T(k)))}. What number is it?`, start:st(l + T(k) / 10, k), cover:"d", show:"w", want:b => b.half() && b.l() === l, near:b => b.l() === l || b.h() === l + T(k) ? "How many steps is it from each end?" : "", yes:() => yes || `It is ${N(l + T(k) / 2)}: 5 steps from each end.` });
const sides = (a, k) => ({ q:`Leave a mark on a number ${B("each side")} of ${B(N(a))}. Both must round to ${B(N(a))}.`, start:st(a, k), want:b => { const m = b.marks(); return m.every(x => rnd(x, k) === a) && m.some(x => x < a) && m.some(x => x > a); }, near:b => { const m = b.marks(), w = m.find(x => rnd(x, k) !== a); return w !== undefined ? `${N(w)} is nearer to ${N(rnd(w, k))}. Press Rub out to start again.` : m.length ? (m.every(x => x === a) ? `That one is ${N(a)}.` : m.some(x => x < a) ? "Now one on the other side." : "Now one before it.") : ""; }, yes:b => `${b.marks().filter(x => x !== a).map(N).join(" and ")} both round to ${N(a)}.` });
const X = T(E), Y = T(E - 1), Z = T(E - 2);
const RG = {
  sweet:[put(of(3.4, z1), K1), roundTo(of(6.8, z1), K1), halfOf(6 * z1, K1), sides(5 * z1, K1)],
  mild:[put(of(2.7, z2), K2), roundTo(of(7.3, z2), K2),
    roundTo(of(4.5, z2), K2, { q:`<i>${N(of(4.5, z2))} is exactly halfway. People agreed to go ${B("up")}.</i> Round it to the nearest ${B(nm(K2))}.`, near:b => b.v() === 4 * z2 ? "From halfway, we go up." : "", yes:() => `Both are ${N(z2 / 2)} away, so we use the agreement: up.` }),
    roundTo(S2 ? 2640 : 2640000, K2 - 1, { start:st(S2 ? 2640 : 2640000, K2), q:`Round ${B(N(S2 ? 2640 : 2640000))} to the nearest ${B(nm(K2 - 1))}. Press Look closer.`, near:b => b.k() === K2 - 1 ? b.v() === of(2.7, z2) ? `${N(of(2.64, z2))} has not reached halfway (${N(of(2.65, z2))}).` : "" : b.v() === 3 * z2 ? `That is to the nearest ${nm(K2)}.` : "" })],
  medium:[roundTo(of(2.96, X), E - 1, { yes:() => `After ${U(E - 1, 29)} comes ${U(E - 1, 30)}. That is ${N(3 * X)}.` }),
    { q:`Find a number that rounds to ${B(N(4 * X))} (nearest ${nm(E)}) and to ${B(N(of(3.6, X)))} (nearest ${nm(E - 1)}).`, start:st(of(4.3, X), E), want:b => rnd(b.v(), E) === 4 * X && rnd(b.v(), E - 1) === of(3.6, X), near:b => rnd(b.v(), E) !== 4 * X ? `To the nearest ${nm(E)}, that is ${N(rnd(b.v(), E))}.` : `To the nearest ${nm(E - 1)}, that is ${N(rnd(b.v(), E - 1))}.`, yes:b => `${N(b.v())} works. Is there another one?` },
    { q:`Count on in ${B(N(Y / 10))}s from ${B(N(of(3.98, X)))} to ${B(N(of(4.02, X)))}. Use the + button.`, start:st(of(3.98, X), E - 1), show:"w", count:(b, t, d) => t === "step" && d > 0 ? true : t === "place" ? null : "Use the + button, one step each time.", want:b => b.v() === of(4.02, X), yes:() => `${N(of(3.99, X))}, ${N(4 * X)}, ${N(of(4.01, X))}, ${N(of(4.02, X))}.` },
    (v => roundTo(v, E - 1, { start:st(v, E), q:`Round ${B(N(v))} to the nearest ${B(nm(E - 1))}.`, near:b => b.v() === rnd(v, E) ? `That is to the nearest ${nm(E)}.` : b.k() === E && b.v() !== v ? `Which two ${UNIT[E - 1]} is it between? Look closer.` : "" }))(S2 ? 73820 : 7382000)],
  spicy:[
    roundTo(of(3.45, X), E, { q:`<i>Ben rounds ${N(of(3.45, X))} to ${N(of(3.5, X))}, and then to ${N(4 * X)}.</i> Slide the flag to the nearest ${B(nm(E))}.`, near:b => b.v() === 4 * X ? `${N(of(3.45, X))} has not reached halfway (${N(of(3.5, X))}).` : "", yes:() => `Round once, from the number itself. ${N(of(3.45, X))} is before halfway.` }),
    { q:`What is the ${B("smallest")} number that rounds to ${B(N(5 * X))}, to the nearest ${nm(E)}?`, start:st(of(5.2, X), E), want:b => b.v() === of(4.5, X), near:b => rnd(b.v(), E) === 5 * X ? "That one works, but a smaller one does too." : `That rounds to ${N(rnd(b.v(), E))}.`, yes:() => `${N(of(4.5, X))} is exactly halfway, and halfway goes up. 1 less would round to ${N(4 * X)}.` },
    { q:`Find a number that rounds to ${B(N(4 * X))} to the nearest ${nm(E)} ${B("and")} to the nearest ${nm(E - 1)}. Don’t use ${N(4 * X)}.`, start:st(of(3.3, X), E), want:b => b.v() !== 4 * X && rnd(b.v(), E - 1) === 4 * X, near:b => b.v() === 4 * X ? "Not that one." : rnd(b.v(), E) !== 4 * X ? `To the nearest ${nm(E)}, that is ${N(rnd(b.v(), E))}.` : `To the nearest ${nm(E - 1)}, that is ${N(rnd(b.v(), E - 1))}.`, yes:b => `${N(b.v())} is less than ${N(Y / 2)} away from ${N(4 * X)}.` },
    (() => { const h = of(3.5, X), g = S2 ? 10 : 100; return { q:`Get within ${B(N(g))} of ${B(N(h))}, but still round ${B("down")} to ${B(N(3 * X))}.`, start:st(of(3.4, X), E), want:b => b.v() < h && b.v() >= h - g, near:b => b.v() >= h ? `That rounds up to ${N(rnd(b.v(), E))}.` : b.v() < of(2.5, X) ? `That rounds to ${N(rnd(b.v(), E))}.` : `That is ${N(h - b.v())} away. Look closer.`, yes:b => `${N(b.v())} still goes down. You could look closer and closer.` }; })()
  ]
};
let lvR = "sweet"; const KR = { sweet:K1, mild:K2, medium:E, spicy:E }, qs = new URLSearchParams(location.search); let first = num(qs.get("n") || ""); if(first > TOP || first < 1) first = 0;
const newFlag = l => { const k = KR[l], a = R(2, 8), b = one([1, 2, 3, 4, 6, 7, 8, 9]); return l === "sweet" || l === "mild" ? st((10 * a + b) * T(k - 1), k) : l === "medium" ? st((100 * a + 10 * b + R(1, 9)) * T(k - 2), one([k, k - 1])) : st(a * T(k) + diff(k) , one([k, k - 1])); };
const round = BD.page({
  id:"round", name:"Round it", hello:"Slide the flag. Which two is it between? Which is nearer?", set:"between", covered:"w", lab:{ w:"Which two?", d:"Number", clear:"Rub out", ask:"" },
  make:(h, on) => GB.make(h, { on, max:TOP, min:2, lab:() => lvR === "sweet" ? "all" : "ends", fresh:() => newFlag(lvR) }), start:l => { lvR = l; const n = first; first = 0; if(n) return st(n, Math.max(2, Math.min(Math.round(Math.log10(TOP)) - 1, +(qs.get("k") || String(n).length - 1)))); const k = KR[l]; return { sweet:st(of(3.4, z1), k), mild:st(of(6.7, z2), k), medium:st(of(4.37, X), E), spicy:st(S2 ? 48362 : 4836200, E) }[l]; }, words:where, digits:b => H(b.v()), msg:rmsg, goals:RG,
  put:(b, v, k) => { if(k === "place"){ const s = b.state(); b.load({ v:s.v, k:+v, m:s.m }); return true; } const n = num(v); return n ? b.set(n) : false; },
  sheet:b => `<h3>Round to the nearest</h3><div class="seg four">${[2, 3, 4, 5, 6, 7, 8].filter(k => T(k) < TOP).map(k => `<button type="button" data-bput="${k}" data-bkind="place" aria-pressed="${b.k() === k}">${cap(nm(k))}</button>`).join("")}</div><h3>Put a number on the board</h3><div class="putN"><input id="bdNum" type="text" inputmode="numeric" maxlength="13" aria-label="A number for the board"><button type="button" class="shB" data-bput="">Show it</button></div><p id="bdNumMsg" aria-live="polite"></p>`,
  print:b => `board=round&n=${b.v()}&k=${b.k()}`
});
/* =============================================================== questions answered on a board (the quiz) */
const flagQ = (o, tools, hide) => BD.ask(Object.assign({ cat:"pv-round", lay:"wide", make:(h, on) => GB.make(h, { on, max:TOP, min:2, lab:() => o.lab || "ends", tools:tools || "", ask:hide }), digits:b => N(b.v()), msg:(t, b) => rmsg(t, b) }, o));
const cardQ = o => BD.ask(Object.assign({ cat:"pv-order", lay:"wide", make:(h, on) => HB.make(h, { on, ask:true, line:lineFor }), digits:() => "", empty:b => b.all() ? "" : "Hang every card first." }, o));
const still = (v, t) => b => b.v() === v ? `The flag is still on ${N(v)}. Slide it.` : t ? t(b) : "", right = a => a.slice().sort((p, q) => p - q);
const Q = {
  /* find a number on the line. A quarter of a step either way is close enough */
  on(v, k, o){ const s = T(k - 1), l = lo(v, k); return flagQ(Object.assign({ cat:"pv-line", q:`Put the flag on ${B(N(v))}.`, start:st(l + (v - l < T(k) / 2 ? 9 : 1) * s, k, { a:lo(v, k + 1) }), want:b => Math.abs(b.v() - v) <= s / 4, answer:st(v, k), yes:`It is between ${N(l)} and ${N(l + T(k))}, and each step there is ${N(s)}.`, r:b => `The flag is on ${N(b.v())}. What is one step worth?` }, o), "", "d"); },
  /* slide it to the nearer round number. Nearly there doesn't count as a try */
  to(v, k, o){ const a = rnd(v, k), l = lo(v, k); return flagQ(Object.assign({ q:`Round ${B(N(v))} to the nearest ${B(nm(k))}. Slide the flag there.`, start:st(v, k), want:b => b.v() === a, empty:still(v, b => b.v() !== rnd(b.v(), k) && Math.abs(b.v() - rnd(b.v(), k)) <= .04 * T(k) ? "Nearly there. Slide it right onto the round number." : ""), answer:st(a, k, { l:lo(v, k) }), yes:`${N(v)} is between ${N(l)} and ${N(l + T(k))}, and nearer to ${N(a)}.`, r:b => b.v() % T(k) ? `${N(b.v())} is not a round ${nm(k)}.` : BW.why(v, k)(b.v()) }, o), "", "w"); },
  /* any number that rounds to a */
  any(a, k){ return flagQ({ q:`Put the flag on any number that rounds to ${B(N(a))}, but not on ${N(a)} itself. Round to the nearest ${nm(k)}.`, start:st(a + 2 * T(k) - T(k - 1), k, { a:lo(a, k + 1) }), want:b => b.v() !== a && rnd(b.v(), k) === a, empty:still(a), answer:st(a + 3 * T(k - 1), k), yes:b => `${N(b.v())} is only ${N(Math.abs(b.v() - a))} from ${N(a)}.`, r:b => `${N(b.v())} rounds to ${N(rnd(b.v(), k))}.` }, "", "w"); },
  /* the smallest one */
  small(a, k){ const m = a - T(k) / 2; return flagQ({ q:`Put the flag on the ${B("smallest")} number that rounds to ${B(N(a))}, to the nearest ${nm(k)}.`, start:st(a + 2 * T(k - 1), k), want:b => b.v() === m, answer:st(m, k), yes:`${N(m)} is exactly halfway, and halfway goes up.`, r:b => rnd(b.v(), k) === a ? `${N(b.v())} works, but a smaller one does too.` : `${N(b.v())} rounds to ${N(rnd(b.v(), k))}.` }, "step", "w"); },
  /* one number, rounded to two places */
  both(a, c, k){ const A = a * T(k), C = c * T(k - 1); return flagQ({ q:`This number rounds to ${B(N(A))} (nearest ${nm(k)}) and to ${B(N(C))} (nearest ${nm(k - 1)}). Where could it be?`, start:st(A + (C < A ? 3 : -3) * T(k - 1), k), want:b => rnd(b.v(), k) === A && rnd(b.v(), k - 1) === C, answer:st(C, k), yes:`Any number from ${N(C - T(k - 1) / 2)} to just under ${N(C + T(k - 1) / 2)} works.`, r:b => rnd(b.v(), k) !== A ? `To the nearest ${nm(k)}, ${N(b.v())} is ${N(rnd(b.v(), k))}.` : `To the nearest ${nm(k - 1)}, ${N(b.v())} is ${N(rnd(b.v(), k - 1))}.` }, "", "w"); },
  /* cards in order, on the piece of line that holds them */
  order(a, L, o){ const S = Object.assign(L || (() => { const z = lineFor(a); return z; })()), c = cards(S, a), w = S.hi - S.lo; return cardQ(Object.assign({ q:`Hang the cards in order, ${B("smallest first")}.`, start:c, want:b => b.right(), answer:cards(S, a.map(v => ({ v, x:(v - S.lo) / w }))), yes:right(a).map(N).join(", ") + ".", r:orderNear }, o)); },
  /* close to where they go */
  place(a, L, yes, o){ const w = L.hi - L.lo; return cardQ(Object.assign({ cat:"pv-line", q:"Hang each card close to where its number goes.", start:cards(L, a), want:b => b.all() && far(b) < 0, answer:cards(L, a.map(v => ({ v, x:(v - L.lo) / w }))), yes, r:placeNear }, o)); },
  fix(a, x, L, q, yes){ const w = L.hi - L.lo; return cardQ({ cat:"pv-compare", q, start:hung(L, a, x), want:b => b.right(), answer:cards(L, a.map(v => ({ v, x:(v - L.lo) / w }))), yes, r:orderNear }); }
};
return { Q, st, ends, fine, boards:[order, round], OG, RG, SETS, newFlag, near, lineFor, far, cards, where };
})();
