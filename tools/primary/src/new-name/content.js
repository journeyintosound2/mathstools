/* Same Number, New Name: every question in the tool and the practice.
   MA3-RN-01 (partition-billion): regroup in different forms, partition in non-standard forms. With ?stage=2 numbers stop at 6 digits: MA2-RN-01.
   Trade it: ten of these for one of those, both ways. Fold it: fold a name away; the digits stay where they are.
   Every wrong choice has a reply that says what that choice would be. */
var NW = (function(){
const { fmt, half, R, one, mix } = PK, { T, UNIT, u, U, u1, N, nb, list, and, val, near, deal, tens, two } = NU;
const S2 = window.PK_STAGE === 2 || new URLSearchParams(location.search).get("stage") === "2", TOPP = S2 ? 5 : 8, H = S2 ? 2 : 3, d = R;
const V = (v, r) => ({ h:N(v), v, r }), B = h => `<b>${h}</b>`, is = (k, c) => `${u(k, c)} is ${N(c * T(k))}.`;
const hint = (v, n) => { const a = String(v).length - String(n).length; return a < 0 ? " It needs more digits." : a > 0 ? " That is too many digits." : ""; };
const wr = (n, r) => ({ ans:n, max:H * 3, r:v => `That says ${half(v)}.${r ? " " + r : hint(v, n)}` }), houses = st => HS.show(0, { houses:H, digits:st.typed });

/* =============================================================== Trade it. e is the small piece, e + 1 the big one */
/* wrong ways to put "3 thousands, 14 hundreds" into digits */
const drop = (e, a, b) => V((10 * a + b % 10) * T(e), `That counts only ${b % 10} of the ${b} ${UNIT[e]}.`);
const glue = (e, a, b, c) => V(a * T(e + 2) + b * T(e) + (c || 0), `That writes ${a}, then ${b}. Only one digit fits in each place.`);
const asBig = (e, a, b, c) => V((a + b) * T(e + 1) + (c || 0), `That counts the ${UNIT[e]} as ${UNIT[e + 1]}.`), asSmall = (e, a, b, c) => V((a + b) * T(e) + (c || 0), `That counts the ${UNIT[e + 1]} as ${UNIT[e]}.`);
const stack = s => { if(s.opts && !s.lay && s.opts.reduce((t, o) => t + PK.plain(o.h).length, 0) > 17) s.col = true; return s; };
const Tr = {
  /* 34 hundreds */
  join(e, help){ const n = two(12, 39), a = Math.floor(n / 10), b = n % 10; return { cat:"nn-trade", help, pic:(st, m) => st.shown ? PC.show(e, a, b, { from:[0, n], go:m === true }) : PC.show(e, 0, n), q:help ? `<i>Here are ${B(U(e, n))}.</i> What number is that?` : "What number is this?", say:`${u(e, n)}. What number is this?`,
    opts:tens(n * T(e), v => is(Math.round(Math.log10(v / n)), n), N, 1e9), yes:`${u(e, a * 10)} make ${U(e + 1, a)}. ${U(e, b)} ${b === 1 ? "is" : "are"} left.` }; },
  /* cut the big ones up */
  cut(e){ const n = two(21, e % 2 ? 39 : 49), a = Math.floor(n / 10), b = n % 10; return { cat:"nn-trade", pic:(st, m) => st.shown ? PC.show(e, 0, n, { from:[a, b], go:m === true }) : PC.show(e, a, b), q:`<i>Cut up the ${UNIT[e + 1]}.</i> How many ${B(UNIT[e])} are there now?`, say:`${PK.plain(and([[e + 1, a], [e, b]]))}. Cut up the ${UNIT[e + 1]}. How many ${UNIT[e]} are there now?`,
    opts:near({ h:fmt(n), v:n }, [{ v:a + b, h:fmt(a + b), r:`Each ${u1(e + 1, 1)} cuts into 10 ${UNIT[e]}, not 1.` }, { v:a * 10, h:fmt(a * 10), r:`That leaves out the ${U(e, b)} you had.` }], [{ v:a * 100 + b, h:fmt(a * 100 + b), r:`Each ${u1(e + 1, 1)} cuts into 10 ${UNIT[e]}, not 100.` }, { v:n * 10, h:fmt(n * 10), r:`${u(e, n * 10)} is ten times as large.` }]), yes:`${U(e + 1, a)} ${a === 1 ? "makes" : "make"} ${U(e, a * 10)}, and ${b} more.` }; },
  /* more than 9 in one place */
  over(e){ const a = d(1, e % 2 ? 2 : 3), b = two(12, 19); return { cat:"nn-over", pic:(st, m) => st.shown ? PC.show(e, a + 1, b - 10, { from:[a, b], go:m === true }) : PC.show(e, a, b), q:"What number is this?", say:`${PK.plain(and([[e + 1, a], [e, b]]))}. What number is this?`,
    opts:near(V((10 * a + b) * T(e)), [drop(e, a, b), asSmall(e, a, b)], [glue(e, a, b), asBig(e, a, b)]), yes:`Ten ${UNIT[e]} make another ${u1(e + 1, 1)}.` }; },
  /* give one away, get ten */
  swap(e){ const a = d(2, 4), b = d(2, 8); return { cat:"nn-trade", pic:(st, m) => st.shown ? PC.show(e, a - 1, b + 10, { from:[a, b], go:m === true }) : PC.show(e, a, b), q:`<i>Trade 1 ${u1(e + 1, 1)} for ${UNIT[e]}.</i> What do you have now?`, col:true, say:`${PK.plain(and([[e + 1, a], [e, b]]))}. Trade 1 ${u1(e + 1, 1)} for ${UNIT[e]}. What do you have now?`,
    opts:deal({ h:list([[e + 1, a - 1], [e, b + 10]]) }, [{ h:list([[e + 1, a - 1], [e, b + 1]]), r:`You gave away ${N(T(e + 1))} and got back only ${N(T(e))}.` }, { h:list([[e + 1, a], [e, b + 10]]), r:`The ${u1(e + 1, 1)} you traded has gone.` }]), yes:`1 ${u1(e + 1, 1)} is ${U(e, 10)}. The number is the same.` }; },
  /* the other way: which is the same number? */
  back(e){ const a = d(2, e % 2 ? 4 : 5), b = two(12, 19); return { cat:"nn-over", help:true, pic:(st, m) => st.shown ? PC.show(e, a + 1, b - 10, { from:[a, b], go:m === true }) : PC.show(e, a, b), q:`<i>Here are ${and([[e + 1, a], [e, b]])}.</i> Which is the same number?`, col:true,
    opts:deal({ h:list([[e + 1, a + 1], [e, b - 10]]) }, [{ h:list([[e + 1, a + 1], [e, b]]), r:`Ten of the ${UNIT[e]} have been traded, so they are gone.` }, { h:list([[e + 1, a + 10], [e, b - 10]]), r:`10 ${UNIT[e]} make 1 ${u1(e + 1, 1)}, not 10.` }]), yes:`${U(e, 10)} make 1 ${u1(e + 1, 1)}.` }; },
  three(e){ const a = d(2, 7), b = two(12, 19), c = d(2, 9), low = c * T(e - 1), ans = (10 * a + b) * T(e) + low, x = [[e + 1, a], [e, b], [e - 1, c]], y = [[e + 1, a + 1], [e, b - 10], [e - 1, c]]; return { cat:"nn-over", lay:"wide", help:true, pic:(st, m) => st.shown ? NX.cards(y, { was:m === true && x }) : NX.cards(x), q:`What number is ${B(and(x))}?`,
    opts:near(V(ans), [V(ans - T(e + 1), `That counts only ${b % 10} of the ${b} ${UNIT[e]}.`), V(ans - low, `That leaves out the ${U(e - 1, c)}.`)], [glue(e, a, b, low), asBig(e, a, b, low)]), yes:`Ten ${UNIT[e]} make another ${u1(e + 1, 1)}.` }; },
  /* 5 200 000 is 4 millions and how many hundred thousands? */
  fill(e){ const a = d(3, e % 2 ? 4 : 5), b = d(1, 8), n = (10 * a + b) * T(e); return { cat:"nn-trade", help:true, pic:(st, m) => st.shown ? PC.show(e, a - 1, b + 10, { from:[a, b], go:m === true }) : PC.show(e, a, b), q:`${B(N(n))} is ${U(e + 1, a - 1)} and how many ${B(UNIT[e])}?`,
    pad:{ ans:b + 10, max:4, r:v => `${u(e + 1, a - 1)} and ${u(e, v)} ${v === 1 ? "is" : "are"} ${N((a - 1) * T(e + 1) + v * T(e))}.` }, yes:`One ${u1(e + 1, 1)} was traded for 10 ${UNIT[e]}.` }; },
  write(e){ const n = two(12, 98); return { cat:"nn-write", lay:"wide", pic:houses, q:`Write ${B(U(e, n))} in digits.`, pad:wr(n * T(e)), yes:`10 ${UNIT[e]} make 1 ${u1(e + 1, 1)}, so ${u(e, n)} is ${N(n * T(e))}.` }; },
  /* ---- mistakes and big ideas */
  mia(){ const e = S2 ? 1 : 5, a = d(2, S2 ? 6 : 4), b = two(12, 19), c = S2 ? d(2, 9) : 0, g = glue(e, a, b, c), x = S2 ? [[2, a], [1, b], [0, c]] : [[e + 1, a], [e, b]]; return { cat:"nn-over", help:true, pic:(st, m) => S2 ? NX.cards(st.shown ? [[2, a + 1], [1, b - 10], [0, c]] : x, { was:st.shown && m === true && x }) : st.shown ? PC.show(e, a + 1, b - 10, { from:[a, b], go:m === true }) : PC.show(e, a, b), q:`<i>Mia has ${B(and(x))}. She writes ${B(g.h)}.</i> What should she write?`,
    opts:near(V((10 * a + b) * T(e) + c), [V((10 * a + b % 10) * T(e) + c, `That counts only ${b % 10} of the ${b} ${UNIT[e]}.`), asSmall(e, a, b, c)], [asBig(e, a, b, c), V((10 * a + b + 100) * T(e) + c, `That makes ten ${UNIT[e + 1]} from ten ${UNIT[e]}. It makes only one.`)]), yes:`Ten ${UNIT[e]} make another ${u1(e + 1, 1)}. Each place holds one digit.` }; },
  not(){ const e = S2 ? 2 : d(4, 5), a = d(3, 7), b = d(2, 8), n = (10 * a + b) * T(e), same = [[[e, 10 * a + b]], [[e + 1, a - 1], [e, b + 10]], [[e - 1, 100 * a + 10 * b]], [[e + 1, a], [e - 1, b * 10]]], bad = one([[[e + 1, a], [e, b * 10]], [[e - 1, 10 * a + b]]]); return { cat:"nn-over", col:true, q:`Which one is ${B("not")} ${B(N(n))}?`,
    opts:deal({ h:list(bad) }, mix(same).slice(0, 2).map(x => ({ h:list(x), r:x.length < 2 ? `${u(x[0][0], x[0][1])} is ${N(n)}.` : `${N(x[0][1] * T(x[0][0]))} and ${N(x[1][1] * T(x[1][0]))} make ${N(n)}.` }))), yes:`That one is ${N(val(bad))}.` }; },
  full(){ const e = S2 ? 2 : d(4, 5), A = [[e + 1, 9], [e, 10]]; return { cat:"nn-over", help:true, pic:(st, m) => st.shown ? PC.show(e, 10, 0, { from:[9, 10], go:m === true }) : PC.show(e, 9, 10), q:`What number is ${B(and(A))}?`,
    opts:near(V(T(e + 2)), [V(9 * T(e + 1), `That leaves out the 10 ${UNIT[e]}.`), V(9 * T(e + 1) + T(e), `10 ${UNIT[e]} are ${N(T(e + 1))}, not ${N(T(e))}.`)], [glue(e, 9, 10), V(T(e + 3), `That is ten times too large.`)]), yes:`10 ${UNIT[e]} make the tenth ${u1(e + 1, 1)}. Ten of those make ${U(e + 2, 1)}.` }; },
  most(){ const e = S2 ? 2 : 5, a = d(3, 8), hi = R(0, 1), c = hi ? a * 10 + 1 : a * 10 - 1, t = a * 100 - 1, o = [[e + 1, a], [e, c], [e - 1, t]], w = o.reduce((x, y) => val([y]) > val([x]) ? y : x); return { cat:"nn-many", col:true, q:`Which is the ${B("largest")} number?`,
    opts:deal({ h:U(w[0], w[1]) }, o.filter(x => x !== w).map(x => ({ h:U(x[0], x[1]), r:`That is ${N(val([x]))}.` }))), yes:`It is ${N(val([w]))}. Look at the size of the pieces, not only how many.` }; },
  twice(){ const e = S2 ? 1 : 4, a = d(2, 8); return { cat:"nn-trade", help:true, pic:() => UN.ladder(e), q:`Trade ${B(U(e + 2, a))} for ${B(UNIT[e])}. How many do you get?`, opts:tens(a * 100, v => `${u(e, v)} ${v === 1 ? "is" : "are"} ${v < a * 100 ? "only " : ""}${N(v * T(e))}.`, v => nb(fmt(v))), yes:`1 ${u1(e + 2, 1)} is 10 ${UNIT[e + 1]}, and each of those is 10 ${UNIT[e]}.` }; }
};

Object.keys(Tr).forEach(k => { const f = Tr[k]; Tr[k] = (...a) => stack(f(...a)); });

/* =============================================================== Fold it */
const places = n => { const L = String(n).length; return L < 5 ? [3, 2, 1, 0].slice(4 - L) : [6, 3, 0].filter(k => k < L); };
const fold = (n, k) => (st, m) => st.shown ? NX.show(n, n % T(k) || true ? [k, 0] : [k], { was:m === true && places(n) }) : NX.show(n, places(n));
/* numbers with no zero and no digit twice, so a wrong choice can never be right by accident */
const diff = len => +mix([1, 2, 3, 4, 5, 6, 7, 8, 9]).slice(0, len).join("");
const contains = (k, j) => `The ${UNIT[j]} are ${UNIT[k]} too: each one is ${fmt(T(j - k))}.`;
/* 4 100 000 in thousands: the 4 millions are 4000 thousands. 4000 and 100 is 4100. */
const why = (n, k, m) => { const j = k === 3 && m > 999 ? 6 : String(n).length - 1, a = Math.floor(n / T(j)), b = a * T(j - k); return `The ${u(j, a)} ${a === 1 ? "is" : "are"} ${u(k, b)}.${m > b ? ` ${fmt(b)} and ${fmt(m - b)} is ${fmt(m)}.` : ""}`; };
const PACK = { 1:["A farm packs eggs in trays of 10.", "trays", "eggs"], 2:["Paper clips come in boxes of 100.", "boxes", "clips"], 3:["A printer packs 1000 cards in a box.", "boxes", "cards"], 4:[`A truck carries ${N(10000)} litres of water.`, "trips", "litres"], 5:[`A charity gives $${N(100000)} to each school.`, "schools", "dollars"] };
const F = {
  /* fold it yourself, then read it */
  tap(){ const n = diff(3), [a, b, c] = [...String(n)].map(Number), at = [2, 1, 0], to = [1, 0]; return { cat:"nn-many", lay:"wide", pic:(st, m) => st.fold || st.shown ? NX.show(n, to, { was:(m === "tap" || (m === true && !st.fold)) && at }) : NX.show(n, at, { tap:[2] }), tap:st => { st.fold = true; },
    q:`Tap ${B("hundreds")} to fold it away. What does the number say now?`, opts:deal({ h:list([[1, a * 10 + b], [0, c]]) }, [{ h:list([[1, b], [0, c]]), r:`That is only ${N(b * 10 + c)}. The ${U(2, a)} ${a === 1 ? "is" : "are"} still there, as tens.` }, { h:list([[1, a], [0, b * 10 + c]]), r:`That is only ${N(a * 10 + b * 10 + c)}. The number has not changed.` }]), yes:`${N(n)} is ${U(1, a * 10 + b)} and ${U(0, c)}.` }; },
  /* 476 is how many tens and 6 ones? */
  many(n, k, help){ const s = String(n), L = s.length, m = Math.floor(n / T(k)), r = n % T(k), q = x => Math.floor(n / T(x)), dg = m % 10, hz = Math.floor(n / T(k)) % 1000, C = x => nb(fmt(x)); return { cat:"nn-many", lay:"wide", help, pic:fold(n, k), q:`${B(N(n))} is how many ${B(UNIT[k])}${r ? ` and ${U(0, r)}` : ""}?`,
    opts:near({ h:C(m), v:m }, [k === 3 && m > 999 ? { h:C(hz), v:hz, r:`That is only the thousand house. ${contains(3, 6)}` } : { h:C(dg), v:dg, r:`${dg} is only the digit in that place. ${contains(k, k + 1)}` }, { h:C(q(k + 1)), v:q(k + 1), r:`${fmt(q(k + 1))} is how many ${UNIT[k + 1]}.` }], k ? [{ h:C(q(k - 1)), v:q(k - 1), r:`${fmt(q(k - 1))} is how many ${UNIT[k - 1]}.` }, k > 1 ? { h:C(q(k - 2)), v:q(k - 2), r:`${fmt(q(k - 2))} is how many ${UNIT[k - 2]}.` } : { h:C(m * 100 + dg), v:m * 100 + dg, r:`${u(k, m * 100 + dg)} is ${N((m * 100 + dg) * T(k))}.` }] : []), yes:why(n, k, m) }; },
  /* another name for a round number */
  name(m, k, help){ const n = m * T(k), o = x => ({ h:U(x, m), v:x, r:`${u(x, m)} is ${N(m * T(x))}.` }); return { cat:"nn-many", lay:"wide", help, pic:fold(n, k), q:`Which is another name for ${B(N(n))}?`, opts:near(o(k), [o(k - 1), k > 1 && o(k - 2)], [k < TOPP && o(k + 1), k + 1 < TOPP && o(k + 2)].filter(x => x)), yes:`${u(k, m)} is ${N(n)}. The digits have not moved.` }; },
  /* two names in one: 3 456 000 is 34 hundred thousands and how many thousands? */
  rest(k, j, help, typed){ const A = two(12, 98), b = two(12, 98), n = A * T(k) + b * T(j), a0 = A % 10, at = [k, j, 0].filter((x, i, a) => a.indexOf(x) === i); const s = { cat:"nn-split", lay:"wide", help, pic:(st, m) => st.shown ? NX.show(n, at, { was:m === true && places(n) }) : NX.show(n, places(n)), q:`${B(N(n))} is ${U(k, A)} and how many ${B(UNIT[j])}?`, yes:`${N(n)} is ${U(k, A)} and ${U(j, b)}.` };
    if(typed) s.pad = { ans:b, max:5, r:v => `${u(k, A)} and ${u(j, v)} ${v === 1 ? "is" : "are"} ${N(A * T(k) + v * T(j))}.` };
    else s.opts = near({ h:fmt(b), v:b }, [{ h:fmt(b % 10), v:b % 10, r:`That leaves out ${N((b - b % 10) * T(j))}.` }, { h:fmt(Math.floor(b / 10)), v:Math.floor(b / 10), r:`${Math.floor(b / 10)} is how many ${UNIT[j + 1]}.` }], [{ h:fmt(a0 * 100 + b), v:a0 * 100 + b, r:`The ${a0} is already in the ${u(k, A)}.` }, { h:fmt(b * 10), v:b * 10, r:`${u(j, b * 10)} is ${N(b * 10 * T(j))}. That is too many.` }]);
    return s; },
  write(k, j){ const A = two(12, 98), b = two(12, 98), n = A * T(k) + b * T(j); return { cat:"nn-write", lay:"wide", help:true, pic:houses, q:`Write ${B(and([[k, A], [j, b]]))} in digits.`, pad:wr(n), yes:`${N(A * T(k))} and ${N(b * T(j))} make ${N(n)}.` }; },
  /* a new name makes a hard take away easy */
  take(k, told){ const a = told ? d(2, 7) : d(2, 9) * 10 + (S2 ? 0 : d(0, 1) * d(1, 9)), low = S2 ? d(2, 9) : 0, n = S2 ? d(2, 9) * 1000 + d(1, 9) * 100 + low : a * 1e6, m = Math.floor(n / T(k)), ans = n - T(k), nm = `1 ${u1(k, 1)}`; const s = { cat:"nn-use", lay:"wide", help:!told, pic:(st, mv) => NX.show(st.shown ? ans : n, [k, 0]), q:`${told ? `<i>${B(N(n))} is ${U(k, m)}${low ? ` and ${U(0, low)}` : ""}.</i> Take away ${B(nb(nm))}.` : `Take ${B(nb(nm))} from ${B(N(n))}.`} What number is left?`, yes:`${u(k, m)} take away 1 is ${u(k, m - 1)}. That is ${N(ans)}.` };
    if(told) s.opts = near(V(ans), [V(n - T(k + 1), `That takes away ${U(k + 1, 1)}.`), V(n - 2 * T(k), `That takes away 2 ${UNIT[k]}.`)], [V(n - T(k - 1), `That takes away only ${k > 1 ? U(k - 1, 1) : 1}.`), V(n + T(k), `That is 1 ${u1(k, 1)} more, not less.`)]);
    else s.pad = { ans, max:H * 3, r:v => `That says ${half(v)}. Think of ${N(n)} as ${u(k, m)}.` };
    return s; },
  more(k){ const a = d(2, 8), m = a * 10 + 9, n = m * T(k); return { cat:"nn-use", lay:"wide", help:true, pic:st => st.shown ? NX.show(n + T(k), [k, 0]) : NX.show(n, [k, 0]), q:`${B(U(k, m))} and ${B(U(k, 1))} more. What number is that?`, pad:wr(n + T(k), `Count on: ${fmt(m)}, ${fmt(m + 1)} ${UNIT[k]}.`), yes:`${u(k, m + 1)} is ${U(k + 1, a + 1)}.` }; },
  packs(k, m){ const p = PACK[k], n = m * T(k), $$ = k === 5 ? "$" : ""; return { cat:"nn-use", lay:"wide", help:true, pic:fold(n, k), q:`<i>${p[0]}</i> How many ${p[1]} for ${B(nb($$ + fmt(n)))}${k === 5 ? "" : " " + p[2]}?`, opts:tens(m, v => `${fmt(v)} ${p[1]} would be ${v < m ? "only " : ""}${nb($$ + fmt(v * T(k)))}${k === 5 ? "" : " " + p[2]}.`, v => nb(fmt(v))), yes:`${N(n)} is ${U(k, m)}.` }; },
  /* ---- mistakes and big ideas */
  ben(){ const a = d(3, 9), n = a * (S2 ? 1000 : 1e6), k = S2 ? one([1, 2]) : one([3, 4]), m = n / T(k); return { cat:"nn-many", lay:"wide", help:true, pic:fold(n, k), q:`<i>Ben looks at ${B(N(n))}. He says, “It has no ${UNIT[k]}.”</i> How many ${UNIT[k]} does it have?`, say:`Ben looks at ${half(n)}. He says it has no ${UNIT[k]}. How many ${UNIT[k]} does it have?`,
    opts:near({ h:nb(fmt(m)), v:m }, [{ h:nb(fmt(m / 10)), v:m / 10, r:`${u(k, m / 10)} is only ${N(n / 10)}.` }, { h:fmt(a), v:a, r:`${u(k, a)} is only ${N(a * T(k))}.` }], [{ h:nb(fmt(m * 10)), v:m * 10, r:`${u(k, m * 10)} is ${N(n * 10)}.` }, { h:nb(fmt(m * 100)), v:m * 100, r:`${u(k, m * 100)} is ${N(n * 100)}.` }]), yes:`Each ${S2 ? "thousand" : "million"} has ${u(k, m / a)} inside it.` }; },
  top(){ const k = S2 ? one([1, 2]) : d(5, 7), v0 = S2 ? 1e5 : 1e9, t = S2 ? N(1e5) : nb("1 billion"); return { cat:"nn-many", q:`${B(t)} is how many ${B(UNIT[k])}?`, opts:tens(v0 / T(k), v => `${u(k, v)} ${v === 1 ? "is" : "are"} ${v * T(k) < v0 ? "only " : ""}${v * T(k) >= 1e9 ? nb(fmt(v * T(k) / 1e9) + " billion") : N(v * T(k))}.`, v => nb(fmt(v))), yes:`${u(k, v0 / T(k))} make ${t}.` }; }
};

/* =============================================================== your own number: fold it or trade it */
const MAX = S2 ? 999999 : 999999999;
const keepAt = (at, L) => { const a = at.filter(k => k < L); return a.includes(0) ? a : a.concat(0); };
const join = (a, s) => a.map(x => U(x[0], x[1])).join(s);
function own(n0){
  const n = Math.max(1, Math.min(MAX, n0 || (S2 ? diff(4) : diff(2) * 1e5))), fresh = (st, v) => { const L = String(v).length; st.o = { n:v, at:places(v), tr:null, was:null, cw:null }; if(L === 7 && v % 1e5 === 0) st.o.at = [6, 5, 0]; };
  return { cat:"own", lay:"wide", own:true, q:"How many names can you find for your number?",
    pic(st, m){ if(!st.o) fresh(st, n); const o = st.o; return o.tr ? NX.cards(o.tr, { go:true, was:m === "tap" && o.cw }) : NX.show(o.n, o.at, { tap:true, was:m === "tap" && o.was }); },
    live(st){ const o = st.o, c = o.tr || NX.counts(o.n, o.at), L = String(o.n).length, ks = []; for(let k = L - 1; k >= 0; k--) ks.push(k);
      return `<p class="eq">${N(o.n)} = ${join(c.filter(x => x[1]), " + ")}</p>` +
        (o.tr ? "" : `<div class="row" role="group" aria-label="Names to show">${ks.map(k => `<button type="button" data-tap="name:${k}" aria-pressed="${o.at.includes(k)}"${k ? "" : " disabled"}>${UNIT[k]}</button>`).join("")}</div>`); },
    box:{ label:"Your number", n, max:String(fmt(MAX)).length, now:st => st.o.n, mode:st => ["fold", "trade"].map(m => `<button type="button" data-tap="mode:${m}" aria-pressed="${!!st.o.tr === (m === "trade")}">${m === "fold" ? "Fold" : "Trade"} it</button>`).join("") },
    tap(st, v){ const o = st.o, [a, b] = v.split(":"), i = +b; o.was = o.at.slice(); o.cw = o.tr && o.tr.map(x => x.slice());
      if(a === "num"){ const x = +b.replace(/\D/g, ""); if(x && x <= MAX) fresh(st, x); return x > MAX ? `Up to ${fmt(MAX)}, please.` : ""; }
      if(a === "mode") o.tr = b === "trade" ? NX.counts(o.n, o.at) : null;
      else if(a === "fold" || a === "name"){ if(i) o.at = o.at.includes(i) ? o.at.filter(k => k !== i) : o.at.concat(i).sort((x, y) => y - x); }
      else if(o.tr){ const t = o.tr, f = a === "down" ? T(t[i][0] - t[i + 1][0]) : T(t[i - 1][0] - t[i][0]); if(a === "down" && t[i][1] > 0){ t[i][1]--; t[i + 1][1] += f; } if(a === "up" && t[i][1] >= f){ t[i][1] -= f; t[i - 1][1]++; } } return ""; } };
}

/* =============================================================== five questions for the teacher, before the lesson */
const CHECK = S2 ? [
  ["352 is how many tens and 2 ones?", "35", "fold:sweet"], ["3 hundreds and 14 tens. What number is that?", "440", "trade:sweet"], ["How many hundreds make 4200?", "42", "fold:mild"], ["5 thousands and 12 hundreds. What number is that?", "6200", "trade:mild"], ["Take 1 ten from 5308.", "5298", "fold:medium"]
] : [
  ["476 is how many tens and 6 ones?", "47", "fold:sweet"], ["3 thousands and 14 hundreds. What number is that?", "4400", "trade:sweet"], ["3 millions and 12 hundred thousands. What number is that?", fmt(4200000), "trade:mild"], [`How many hundred thousands make ${fmt(2500000)}?`, "25", "fold:mild"], [`Take 1 hundred thousand from ${fmt(4000000)}.`, fmt(3900000), "fold:medium"]
];

/* =============================================================== the order of the questions */
const r4 = () => diff(4), big2 = () => two(12, 98) * 1e5, big3 = () => diff(3) * 1e4, two5 = () => two(12, 98) * 1000;
const PLAN = S2 ? {
  trade:{ sweet:() => [Tr.join(1), Tr.cut(1), Tr.over(1), Tr.swap(1), Tr.join(2)], mild:() => [Tr.join(2), Tr.cut(2), Tr.over(2), Tr.swap(2), Tr.join(3), Tr.write(2)], medium:() => [Tr.join(3, true), Tr.three(2), Tr.back(2), Tr.fill(2), Tr.write(3)], spicy:() => [Tr.mia(), Tr.not(), Tr.full(), Tr.twice(), Tr.most()] },
  fold:{ sweet:() => [F.tap(), F.many(diff(3), 1), F.many(two(12, 98) * 10, 1), F.name(two(12, 98), 1), F.many(diff(4), 2)], mild:() => [F.many(r4(), 2), F.many(two5(), 3), F.many(diff(3) * 100, 2), F.name(two(12, 98), 3), F.rest(3, 2)], medium:() => [F.many(diff(4), 1, true), F.rest(2, 0, true, true), F.take(1, true), F.packs(2, two(12, 98)), F.write(3, 0)], spicy:() => [F.ben(), F.more(2), F.take(1), F.packs(1, diff(3)), F.top()] },
  quiz:{ sweet:() => [Tr.join(1), Tr.over(1), Tr.swap(1), F.many(diff(3), 1), F.name(two(12, 98), 1), F.many(two(12, 98) * 10, 1)], mild:() => [Tr.join(one([2, 3])), Tr.over(2), Tr.write(2), F.many(r4(), 2), F.name(two(12, 98), 3), F.rest(3, 2)],
    medium:() => [Tr.three(2), Tr.back(2), Tr.fill(2), F.many(diff(4), 1, true), F.rest(2, 0, true, true), F.take(1, true), F.packs(2, two(12, 98)), F.write(3, 0)], spicy:() => [Tr.mia(), Tr.not(), Tr.full(), Tr.most(), F.ben(), F.more(2), F.take(1), F.top()] }
} : {
  trade:{ sweet:() => [Tr.join(2), Tr.cut(2), Tr.over(2), Tr.swap(2), Tr.join(3)], mild:() => [Tr.join(5), Tr.cut(5), Tr.over(5), Tr.swap(5), Tr.join(one([4, 6])), Tr.write(5)], medium:() => [Tr.join(d(4, 6), true), Tr.three(5), Tr.back(d(4, 6)), Tr.fill(5), Tr.write(d(4, 6))], spicy:() => [Tr.mia(), Tr.not(), Tr.full(), Tr.twice(), Tr.most()] },
  fold:{ sweet:() => [F.tap(), F.many(diff(3), 1), F.many(r4(), 2), F.name(two(12, 98), 2), F.many(two(12, 98) * 100, 1)], mild:() => [F.many(big2(), 5), F.many(big2(), 3), F.name(two(12, 98), 5), F.many(big3(), 4), F.rest(5, 3)], medium:() => [F.many(one([big2, big3])(), 3, true), F.rest(5, 3, true, true), F.take(5, true), F.packs(d(3, 5), two(12, 98)), F.write(5, 3)], spicy:() => [F.ben(), F.more(5), F.take(5), F.packs(d(3, 4), diff(3)), F.top()] },
  quiz:{ sweet:() => [Tr.join(2), Tr.over(2), Tr.swap(2), F.many(diff(3), 1), F.many(r4(), 2), F.name(two(12, 98), 2)], mild:() => [Tr.join(5), Tr.over(5), Tr.write(5), F.many(big2(), one([3, 5])), F.name(two(12, 98), 5), F.rest(5, 3)],
    medium:() => [Tr.three(5), Tr.back(d(4, 6)), Tr.fill(5), F.many(one([big2, big3])(), 3, true), F.rest(5, 3, true, true), F.take(5, true), F.packs(d(3, 5), two(12, 98)), F.write(5, 3)], spicy:() => [Tr.mia(), Tr.not(), Tr.full(), Tr.most(), F.ben(), F.more(5), F.take(5), F.top()] }
};
PLAN.check = { sweet:() => CHECK.map(c => ({ q:c[0] })) };
PLAN.own = { sweet:() => { const q = new URLSearchParams(location.search), n = +(q.get("n") || "").replace(/\D/g, ""); const s = own(NW.used ? 0 : n); NW.used = true; return [s]; } };
const CATS = { "nn-trade":"Trading ten for one, and one for ten", "nn-over":"More than 9 in one place", "nn-many":"How many in the whole number", "nn-split":"A number in two parts", "nn-write":"From a new name to digits", "nn-use":"Using a new name" };
const LEVELS = { sweet:"pictures all the way.", mild:"bigger numbers, with pictures.", medium:"pictures when you ask.", spicy:"mistakes to fix and big ideas." };
const HERO = S2 ? [3400, [[2, "34 hundreds"], [3, "3 thousands, 4 hundreds"], [1, "340 tens"]]] : [3400000, [[6, "3 millions, 4 hundred thousands"], [5, "34 hundred thousands"], [3, `${fmt(3400)} thousands`]]];
return { Tr, F, PLAN, S2, CHECK, CATS, LEVELS, HERO, MAX, diff, places };
})();
