/* Same Number, New Name: the two boards, their goals, and the questions that are answered on them.
   Trade it = pieces in columns (boards/trade.js). Fold it = the folding strip (boards/fold.js). One number, many names: each board lists the names the class has found. */
var NWB = (function(){
const { S2, MAX } = NW, { fmt:f, R, one } = PK, { T, UNIT, u, U, u1, and, N, nb } = NU, B = h => `<b>${h}</b>`, z = S2 ? 0 : 3;        /* z: how many places further up Stage 3 works */
const cap = s => s[0].toUpperCase() + s.slice(1), nm = v => v >= 1e9 ? "1 billion" : f(v), many = k => B(UNIT[k]), lastOf = b => b.parts().filter(x => x[1]);
/* different digits, none of them 0 */
const digs = L => NW.diff(L);

/* =============================================================== Trade it */
function tmsg(type, b, k){
  if(type === "up") return `10 ${UNIT[k]} make 1 ${u1(k + 1, 1)}.`; if(type === "down") return `1 ${u1(k, 1)} is 10 ${UNIT[k - 1]}.`;
  if(type === "few") return `There ${b.c()[k] === 1 ? "is" : "are"} only ${b.c()[k]}. It takes 10 to trade.`;
  if(type === "none") return `There are no ${UNIT[k]} here.${k < b.hi() ? " What could you trade?" : ""}`; if(type === "full") return "There isn't room for any more there."; if(type === "far") return "Trade with the next place, one step at a time."; if(type === "hint") return "Carry it over the line.";
  const c = b.parts().find(x => x[1] > 9 && x[0] < b.hi()); return (type === "add" || type === "take") && c ? `There are more than 9 ${UNIT[c[0]]}. What could you trade?` : "";
}
const SETS = S2 ? [[2, 1], [3, 2], [2, 0], [4, 2]] : [[3, 2], [6, 5], [6, 4], [8, 6]], setOf = { sweet:S2 ? [2, 1] : [3, 2], mild:S2 ? [3, 2] : [6, 5], medium:S2 ? [4, 2] : [6, 4], spicy:S2 ? [4, 2] : [6, 4] };
const at = (s, c, fix) => ({ hi:s[0], lo:s[1], c:Object.fromEntries(c.map((n, i) => [s[0] - i, n])), fix:!!fix });
const low = b => b.most() <= 9, is = (b, c) => b.parts().every((x, i) => x[1] === c[i]);
/* trade until every place holds 9 or fewer */
const tidyUp = (s, c, two) => { const st = at(s, c, true), v = TB.val(TB.list(st.c, s[0], s[1])); return { q:two ? `Trade until every place holds ${B("9 or fewer")}. What number is it?` : `Trade until there are ${B("9 or fewer")} ${UNIT[s[1]]}. What number is it?`, start:st, want:low, cover:"d", yes:b => `It is ${N(v)}. Each place holds one digit.` }; };
const onlyOf = (s, c, k) => { const st = at(s, c, true), v = TB.val(TB.list(st.c, s[0], s[1])); return { q:`Make ${B(N(v))} with only ${many(k)}.`, start:st, want:b => lastOf(b).length === 1 && lastOf(b)[0][0] === k, yes:b => `${N(v)} is ${b.name()}.` }; };
const exact = (s, c, n, more) => { const st = at(s, c, true), v = TB.val(TB.list(st.c, s[0], s[1])); return { q:`Make ${B(N(v))} with exactly ${B(nb(n + " pieces"))}.`, start:st, want:b => b.pieces() === n, near:b => b.pieces() < n ? `That is ${b.pieces()} pieces. Each trade to the right gives 9 more.` : `That is ${b.pieces()} pieces. Each trade to the left takes 9 away.`, yes:b => `${cap(b.name())}: ${n} pieces.${more ? " There is another way." : ""}` }; };
const back = (s, c, to) => { const st = at(s, c), k = s[1]; return { q:`Count back in ${many(k)}, one at a time. Get to ${B(N(to))}.`, start:st, cover:"", count:(b, t, x) => t === "up" || t === "down" ? null : t === "take" && x === k ? true : t === "none" ? "" : `Take one of the ${UNIT[k]} each time.`, want:b => b.v() === to, yes:() => `There were no ${UNIT[k]} left to take, so you traded for ten more.` }; };
const ways = (s, c, n, q) => ({ q, start:at(s, c, true), find:n, want:() => false, yes:() => `${n} names for the same number.` });
const s1 = setOf.sweet, s2 = setOf.mild, s3 = setOf.medium, V = (s, c) => TB.val(TB.list(at(s, c).c, s[0], s[1]));
const TG = {
  sweet:[tidyUp(s1, [1, 14]), onlyOf(s1, [2, 4], s1[1]), exact(s1, [3, 2], 14), back(s1, [3, 1], V(s1, [2, 9]))],
  mild:[tidyUp(s2, [2, 13]), onlyOf(s2, [3, 2], s2[1]), ways(s2, [3, 2], 4, `Find all ${B("four")} ways to make ${B(N(V(s2, [3, 2])))}.`), back(s2, [4, 1], V(s2, [3, 9]))],
  medium:[tidyUp(s3, [2, 13, 12], true), exact(s3, [4, 0, 0], 13), back(s3, [3, 0, 2], V(s3, [2, 9, 9])), { q:`Make ${B(N(V(s3, [3, 1, 5])))} with no ${many(s3[0] - 1)}.`, start:at(s3, [3, 1, 5], true), want:b => !b.c()[s3[0] - 1], yes:b => `${N(V(s3, [3, 1, 5]))} is ${b.name()}.` }],
  spicy:[Object.assign(tidyUp(s3, [2, 9, 10], true), { yes:() => `It is ${N(V(s3, [3, 0, 0]))}. One trade made the next one.` }), { q:`Make ${B(N(V(s3, [3, 2, 0])))} with the ${B("fewest")} pieces.`, start:at(s3, [1, 21, 10], true), want:b => b.pieces() === 5, near:b => `That is ${b.pieces()} pieces.`, yes:() => "5 pieces. No place holds ten, so there is nothing left to trade." }, { q:`<i>Mia has ${B(and([[s3[0], 3], [s3[0] - 1, 14]]))}. She writes ${B(N(+("314" + "0".repeat(s3[0] - 1))))}.</i> Trade her pieces. What should she write?`, start:at(s3, [3, 14, 0], true), want:low, cover:"d", yes:() => `${N(V(s3, [4, 4, 0]))}. 10 ${UNIT[s3[0] - 1]} make 1 more ${u1(s3[0], 1)}.` }, exact(s3, [3, 0, 0], 30, true)]
};
const more = `<h3>Put a number on the board</h3><div class="putN"><input id="bdNum" type="text" inputmode="numeric" maxlength="13" aria-label="A number for the board"><button type="button" class="shB" data-bput="">Show it</button></div><p id="bdNumMsg" aria-live="polite"></p>`;
const num = v => +String(v).replace(/[^\d]/g, "");
/* the smallest pieces that fit, and only three at the most */
function fitSet(v, now){ const ok = s => v % T(s[1]) === 0 && v < T(s[0] + 1) && v >= T(s[0] - 1); return [now].concat(SETS).find(ok) || SETS.find(s => v % T(s[1]) === 0 && v < T(s[0] + 1)); }
const FREE = { sweet:[1, 14], mild:[2, 13], medium:[2, 13, 12], spicy:[2, 9, 10] };
const trade = BD.page({
  id:"trade", name:"Trade it", hello:"Carry a piece over the line. Is it still the same number?", tag:"", set:"new-name", covered:"wd", bare:true, lab:{ w:"Name", d:"Number", n:"Ways so far" }, key:b => b.v() ? b.name() : "", item:b => b.parts().map(x => `<span>${x[1]}</span>`).join(""),
  make:(h, on) => TB.make(h, { on }), start:l => at(setOf[l], FREE[l]), words:b => b.name(), digits:b => N(b.v()), msg:tmsg, goals:TG,
  put:(b, v, k) => { if(k === "set"){ const s = v.split(".").map(Number); b.load({ hi:s[0], lo:s[1], c:{ [s[0]]:2, [s[0] - 1]:13, ...(s[0] - s[1] > 1 ? { [s[1]]:12 } : {}) } }); return true; } const n = num(v), s = n && fitSet(n, [b.hi(), b.lo()]); if(!s) return false; b.load({ hi:s[0], lo:s[1], c:TB.std(n, s[0], s[1]) }); return true; },
  sheet:b => `<h3>The pieces</h3><div class="seg four">${SETS.map(s => `<button type="button" data-bput="${s.join(".")}" data-bkind="set" aria-pressed="${b.hi() === s[0] && b.lo() === s[1]}">${cap(UNIT[s[0]])}${s[0] - s[1] > 1 ? " to " : " and "}${UNIT[s[1]]}</button>`).join("")}</div>` + more,
  print:b => `board=trade&set=${b.hi()}.${b.lo()}&c=${b.parts().map(x => x[1]).join(".")}`
});

/* =============================================================== Fold it */
function fmsg(type, b, k){
  if(type === "none") return `There are no ${UNIT[k]} to take. ${b.at().indexOf(k) ? "Fold a name away first." : "That would be less than zero."}`;
  if(type === "full"){ const i = b.at().indexOf(k); return i ? `There is room for only ${b.at()[i - 1] - k === 1 ? "one digit" : b.at()[i - 1] - k + " digits"} there. Fold a name away first.` : "There isn't room for a longer number."; }
  return "";
}
const fold = (n, a, t) => ({ n, at:a, sel:t }), says = (b, a) => b.name() === and(a.filter(x => x[1]));
const show = (n, a, o) => Object.assign({ q:`Make ${B(N(n))} say ${B(and(a))}.`, start:fold(n), want:b => says(b, a), yes:() => `${N(n)} is ${and(a)}. The digits didn't move.` }, o);
const count = (n, k) => ({ q:`How many ${many(k)} are in ${B(N(n))}? Fold it to see.`, start:fold(n), want:b => says(b, [[k, n / T(k)]]), near:b => b.name().includes(UNIT[k]) ? "" : `Which name says ${UNIT[k]}?`, yes:() => `${N(n)} is ${U(k, n / T(k))}.` });
const names = (n, w, c, o) => Object.assign({ q:`Find ${B(w)} names for ${B(N(n))}.`, start:fold(n), find:c, want:() => false, yes:() => `${cap(w)} names, and the digits never moved.` }, o);
const walk = (n, a, k, d, to, q, yes) => ({ q, start:fold(n, a, k), cover:"", count:(b, t, x) => t !== "step" ? null : b.sel() !== k ? `Count in the ${UNIT[k]}.` : x === d ? true : d < 0 ? "Count back, not on." : "Count on, not back.", want:b => b.v() === to, yes:() => yes });
const E = 3 + z, M = x => x * T(z), h = E - 1, t = E - 2;                /* thousands, hundreds, tens in Stage 2: millions, hundred thousands, ten thousands in Stage 3 */
const FG = {
  sweet:S2 ? [show(352, [[1, 35], [0, 2]]), count(470, 1), show(3456, [[2, 34], [0, 56]]), names(528, "three", 3)] : [show(3456, [[2, 34], [0, 56]]), show(3456, [[1, 345], [0, 6]]), count(2700, 2), names(5280, "three", 3)],
  mild:[S2 ? show(5271, [[1, 527], [0, 1]]) : show(M(3456), [[h, 34], [z, 56]], { start:fold(M(3456), [6, 3, 0]) }), { q:`Make a name for ${B(N(M(4729)))} with no ${many(E)} in it.`, start:fold(M(4729)), want:b => !b.parts().some(x => x[0] === E && x[1]), yes:b => `${N(M(4729))} is ${b.name()}.` }, names(M(3456), "five", 5),
    walk(M(320), [h, t, 0], t, -1, M(290), `Count back in ${many(t)} from ${B(N(M(320)))}. Get to ${B(N(M(290)))}.`, `As ${u(t, 30)}, there was one to take.`)],
  medium:[walk(M(3000), S2 ? [3, 2, 1, 0] : [6, 3, 0], t, -1, M(2990), `Take 1 ${B(u1(t, 1))} from ${B(N(M(3000)))}. Fold it first.`, `${u(t, 300)} take away 1 is ${u(t, 299)}: ${N(M(2990))}.`), walk(M(4900), [E, h, 0], h, 1, M(5000), `Add 1 ${B(u1(h, 1))} to ${B(N(M(4900)))}. Fold it first.`, `${u(h, 49)} and 1 more is ${u(h, 50)}: ${N(M(5000))}.`), count(S2 ? 42600 : 42600000, S2 ? 2 : 3),
    names(M(4735), "three", 3, { q:`Find ${B("three")} names for ${B(N(M(4735)))} with ${B("two parts")} each.`, ok:b => b.pieces() === 2, near:b => b.pieces() === 2 ? "" : `That name has ${b.pieces()} part${b.pieces() === 1 ? "" : "s"}.`, yes:() => "Three names, two parts each." })],
  spicy:[{ q:`<i>Ben says ${B(N(M(3000)))} has no ${UNIT[S2 ? 1 : 3]}.</i> Show him how many it has.`, start:fold(M(3000)), want:b => says(b, [[S2 ? 1 : 3, M(3000) / T(S2 ? 1 : 3)]]), yes:() => `It has ${u(S2 ? 1 : 3, M(3000) / T(S2 ? 1 : 3))}. They are inside the ${UNIT[E]}.` }, { q:`Make a name for ${B(N(S2 ? 240000 : 24e7))} that has ${B(f(2400))} in it.`, start:fold(S2 ? 240000 : 24e7), want:b => says(b, [[S2 ? 2 : 5, 2400]]), yes:b => `It is ${b.name()}.` },
    (k => walk(5000 * T(k), undefined, k, -1, 4999 * T(k), `Take 1 ${B(u1(k, 1))} from ${B(N(5000 * T(k)))}.`, `${u(k, 5000)} take away 1 is ${u(k, 4999)}.`))(S2 ? 1 : 3), walk(M(3980), undefined, t, 1, M(4010), `Get from ${B(N(M(3980)))} to ${B(N(M(4010)))}, counting only in ${many(t)}.`, `${u(t, 398)}, 399, 400, 401.`)]
};
/* the number it opens with: one the class can rename in many ways, and the one in the address if there is one */
const q = new URLSearchParams(location.search); let first = num(q.get("n") || ""); if(first > MAX) first = 0;
const LEN = S2 ? { sweet:3, mild:4, medium:5, spicy:6 } : { sweet:4, mild:7, medium:8, spicy:9 }; let lv = "sweet";
const make = L => S2 || L < 7 ? digs(L) : digs(L - 3) * 1000;
const foldB = BD.page({
  id:"fold", name:"Fold it", hello:"Push two digits together. What does it say now?", tag:"", set:"new-name", covered:"wd", lab:{ w:"Name", d:"Number", ask:"", clear:"Open all", next:"Say the next one first. Then press." }, key:b => b.name(),
  make:(x, on) => FB.make(x, { on, N:S2 ? 6 : 9, fresh:() => make(LEN[lv]) }), start:l => { lv = l; const n = first || { sweet:S2 ? 476 : 3456, mild:M(3456), medium:S2 ? 34560 : 34560000, spicy:S2 ? 345600 : 345600000 }[l]; first = 0; return fold(n); }, words:b => b.name(), digits:b => N(b.v()), msg:fmsg, goals:FG,
  put:(b, v) => { const n = num(v); return n ? b.set(n) : false; }, sheet:() => more, print:b => `board=fold&n=${b.v()}&at=${b.at().join(".")}`
});

/* =============================================================== questions answered on a board (the quiz) */
const stripQ = o => BD.ask(Object.assign({ cat:"pv-rename", lay:"wide", make:(x, on) => FB.make(x, { on, N:S2 ? 6 : 9, steps:!!o.steps }), digits:b => b.name(), msg:(y, b) => fmsg(y, b, b.sel()), r:b => `It says ${b.name()}.` }, o));
const cutQ = o => stripQ(Object.assign({ make:(x, on) => FB.make(x, { on, N:S2 ? 6 : 9, split:true }) }, o));
const pieceQ = o => BD.ask(Object.assign({ cat:"pv-rename", make:(x, on) => TB.make(x, { on }), digits:b => N(b.v()), msg:(y, b) => y === "full" ? "There isn't room for any more there." : "", r:b => `You have ${b.name()}.` }, o));
const Q = {
  /* fold it to say this */
  fold(n, a, from, o){ return stripQ(Object.assign({ q:`Fold ${B(N(n))} so it says ${B(and(a))}.`, start:fold(n, from), want:b => says(b, a), answer:fold(n, FB.tidy(a.map(x => x[0]), String(n).length)), yes:`${N(n)} is ${and(a)}.` }, o)); },
  /* Partition Splitter's splitter */
  cut(n, k, o){ const a = [[k, Math.floor(n / T(k))], [0, n % T(k)]].filter(x => x[1]); return cutQ(Object.assign({ q:`Drag the splitter so ${B(N(n))} says ${B(and(a))}.`, start:fold(n, [0]), want:b => says(b, a), answer:fold(n, [k, 0]), yes:`${N(n)} is ${and(a)}.`, r:b => `That says ${b.name()}.` }, o)); },
  none(n, k){ return stripQ({ q:`Make a name for ${B(N(n))} with no ${many(k)} in it.`, start:fold(n), want:b => b.v() === n && !b.parts().some(x => x[0] === k && x[1]), answer:fold(n, FB.all(n).filter(x => x !== k)), yes:b => `${N(n)} is ${b.name()}.`, r:b => `It says ${b.name()}. Fold the ${UNIT[k]} away.` }); },
  /* 9 or fewer in every place */
  tidy(s, c, o){ const st = at(s, c, true), v = TB.val(TB.list(st.c, s[0], s[1])); return pieceQ(Object.assign({ q:`Trade until every place holds ${B("9 or fewer")}.`, start:st, want:low, answer:{ hi:s[0], lo:s[1], c:TB.std(v, s[0], s[1]), fix:true }, yes:`${cap(and(TB.list(TB.std(v, s[0], s[1]), s[0], s[1]).filter(x => x[1])))}: ${N(v)}.`, r:b => { const x = b.parts().find(y => y[1] > 9 && y[0] < b.hi()); return `There are still ${u(x[0], x[1])}. Ten of them can be traded.`; } }, o)); },
  only(s, c, k){ const st = at(s, c, true), v = TB.val(TB.list(st.c, s[0], s[1])); return pieceQ({ q:`Trade until ${B(N(v))} is only ${many(k)}.`, start:st, want:b => lastOf(b).length === 1 && lastOf(b)[0][0] === k, answer:{ hi:s[0], lo:s[1], c:{ [k]:v / T(k) }, fix:true }, yes:`${N(v)} is ${U(k, v / T(k))}.` }); },
  /* count back past a place with none left */
  back(s, c, n){ const st = at(s, c), k = s[1], v = V(s, c), to = v - n * T(k); return pieceQ({ cat:"pv-count", q:`<i>Here is ${B(N(v))}.</i> Take away ${B(U(k, n))}. Trade if you need to.`, start:st, want:b => b.v() === to, answer:{ hi:s[0], lo:s[1], c:TB.std(to, s[0], s[1]) }, yes:`${N(v)} take away ${N(n * T(k))} is ${N(to)}.`, r:b => b.v() > to ? `There is ${N(b.v())} here. That is not enough taken away.` : `There is ${N(b.v())} here. That is too much taken away.`, empty:b => b.v() === v ? `Take ${U(k, n)} away first.` : "" }); },
  /* one less, by folding first */
  less(n, k, from){ const to = n - T(k); return stripQ({ cat:"pv-count", steps:true, q:`Take 1 ${B(u1(k, 1))} from ${B(N(n))}. Fold it, press the part, then press &minus;.`, start:fold(n, from), want:b => b.v() === to, answer:fold(to, [k, 0]), yes:`${u(k, n / T(k))} take away 1 is ${u(k, to / T(k))}: ${N(to)}.`, r:b => `It says ${N(b.v())}.`, empty:b => b.v() === n ? "It is still the same number. Take one away." : "" }); },
  pieces(s, c, n, ans){ const st = at(s, c, true), v = V(s, c); return pieceQ({ q:`Make ${B(N(v))} with exactly ${B(nb(n + " pieces"))}.`, start:st, want:b => b.pieces() === n, answer:at(s, ans, true), yes:b => `${cap(b.name())}: ${n} pieces.`, r:b => `That is ${b.pieces()} pieces. One trade to the ${b.pieces() < n ? "right gives 9 more" : "left takes 9 away"}.` }); }
};
return { boards:[trade, foldB], TG, FG, Q, SETS, setOf, at, V, E, h, t, M, z, LEN, make, fitSet };
})();
