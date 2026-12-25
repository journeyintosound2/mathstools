/* =====================================================================
   MIXED: questions that need two ideas at once — which kind of variation
   it is, and how it changes
   ===================================================================== */
/* a story: direct or inverse, and so how it changes */
const RXS = [
  { d:1, s:"Kai is paid by the hour.", x:"the time he works", y:"his pay" }, { d:1, s:"A tap runs at the same rate all the time.", x:"the time it runs", y:"the water that comes out" }, { d:1, s:"Mandarins cost $4 a kilogram.", x:"the mass you buy", y:"the cost" }, { d:1, s:"A recipe is made for more and more people.", x:"the number of serves", y:"the flour you need" },
  { d:-1, s:"A trip is 100 km long.", x:"the speed", y:"the time it takes" }, { d:-1, s:"Friends share a $60 bill equally.", x:"the number of friends", y:"what each one pays" }, { d:-1, s:"A team paints a hall, and everyone works at the same rate.", x:"the number of painters", y:"the time it takes" }, { d:-1, s:"A bag of hen feed is shared equally.", x:"the number of hens", y:"the time it lasts" }
];
function rxStory(level){
  const Z = turnR("rx", RXS), v = Z.d > 0 ? "dir" : "inv", why = Z.d > 0 ? `Twice as much of ${Z.x} means twice ${Z.y}.` : `Twice as much of ${Z.x} means half ${Z.y}.`;
  return FORMQ({ cat:"rx-both", key:"rx" + Z.y, q:`${Z.s} Think about how ${Z.y} depends on ${Z.x}.`, why:() => Z.d > 0 ? `${why.replace("Twice as much of ", "Twice ")} So it is a direct variation: a straight line up from (0, 0), and the same step every time.` : `${why.replace("Twice as much of ", "Twice ")} So it is an inverse variation: it goes down, by less and less each time.` }, [
    rowKeep("It is", v, [["dir", "a direct variation"], ["inv", "an inverse variation"]]),
    rowKeep(`As ${Z.x} increases, ${Z.y} is`, Z.d > 0 ? "a" : "c", [["a", "increasing at a constant rate", "It goes down, not up."], ["b", "decreasing at a constant rate", Z.d > 0 ? "It goes up, not down." : "It goes down by a lot at first, and then by less and less."], ["c", "decreasing at a decreasing rate", "It goes up, not down."]])]);
}
/* always, sometimes or never: about every direct or inverse variation (k positive) */
const RXT = [["Direct variation increases at a constant rate.", true, "The graph of a direct variation is a straight line, so every step is the same."], ["Inverse variation decreases at a constant rate.", false, "The graph of an inverse variation bends: its steps get smaller and smaller."], ["Inverse variation decreases at a decreasing rate.", true, `Try an inverse variation with ${EQ0(`${K_} = 24`)}: 24, 12, 8. The steps are 12, then 4.`], ["If something decreases at a constant rate, it is an inverse variation.", false, "A candle burns down at a constant rate, but that isn’t an inverse variation: its graph is a straight line."], ["If something increases at a constant rate, it is a direct variation.", false, "The cost of a taxi that charges $5 to start increases at a constant rate, but it isn’t a direct variation: it doesn’t start at 0."], ["The constant rate of a direct variation is its value of " + K_ + ".", true, `In ${vrH(DIRV(3))}, ${Y_} goes up by 3 for every 1 along.`], ["Inverse variation gets to 0 in the end.", false, "An inverse variation gets closer and closer to 0. But 24 divided by any number is never 0."]];
function rxTrue(level){
  const L = shuffle(RXT), a = L.filter(z => z[1]).slice(0, 2), b = L.filter(z => !z[1]).slice(0, 2), R = shuffle(a.concat(b));
  return SORTQ({ cat:"rx-true", key:"rxt", q:`Are these true for every variation where ${K_} is positive?`, why:() => R.map((z, i) => z[2]).join(" "), nudge:"Try some numbers, or think about the graph." }, R.map(z => [z[0], z[1] ? "t" : "f"]), [["t", "true"], ["f", "false"]]);
}
/* find k, then the change: y = k/x from one pair, how much does y drop from x1 to x2? */
function rxDrop(level){
  const k = pick([60, 120, 240]), x0 = pick([2, 4, 5]), y0 = k / x0, a = pick([1, 2, 3]), b = a + 1, c = pick([4, 5]), e = c + 1, f = x => k / x, s1 = r6(f(a) - f(b)), s2 = r6(f(c) - f(e));
  return FORMQ({ cat:"rx-drop", key:"rxd", calc:true, q:`${Y_} varies inversely as ${X_}. When ${EQ0(`${X_} = ${vs(x0)}`)}, ${EQ0(`${Y_} = ${vs(y0)}`)}. How much does ${Y_} drop?`, why:() => `${K_} is ${NW(`${vs(x0)} × ${vs(y0)} = ${vs(k)}`)}. From ${vs(f(a))} to ${vs(f(b))} is ${vs(s1)}, and from ${vs(f(c))} to ${vs(f(e))} is only ${vs(s2)}: ${Y_} is ${nmRB(-1, -1)}.` }, [
    rowNum(`From ${EQ0(`${X_} = ${a}`)} to ${EQ0(`${X_} = ${b}`)}`, s1, { w:"co", slips:slipL(s1, [[f(b), `That is the new value of ${Y_}. How much less is it than ${vs(f(a))}?`], [f(a), `That is ${Y_} when ${X_} is ${a}.`]]) }), rowNum(`From ${EQ0(`${X_} = ${c}`)} to ${EQ0(`${X_} = ${e}`)}`, s2, { w:"co", slips:slipL(s2, [[f(e), `That is the new value of ${Y_}. How much less is it than ${vs(f(c))}?`], [s1, `The drops aren’t the same: work out both values of ${Y_}.`]]) }), rowRate(-1, -1, "it", null, `So ${Y_} is decreasing at`)]);
}
/* a graph that isn't a direct variation, but is still constant */
function rxLine(level){
  const m = pick([2, 3, 4, 5]), c = pick([4, 5, 6, 8]), xs = [0, 1, 2, 3, 4], start = Math.random() < .5, ys = xs.map(x => m * x + (start ? c : 0)), T = tabQ([[X_].concat(xs.map(x => vs(x))), [Y_].concat(ys.map(v => vs(v)))]);
  return FORMQ({ cat:"rx-both", key:"rxl", q:"Look at the pairs in the table.", pic:T, why:() => `Every step is ${m}, so the rate is constant. ${start ? `But when ${X_} is 0, ${Y_} is ${c}, so doubling doesn’t work: it isn’t a direct variation.` : `And it starts at 0, so it is a direct variation with ${EQ0(`${K_} = ${m}`)}.`}` }, [
    rowKeep(`${Y_} is increasing at`, "c", [["i", "an increasing rate", "Look at how big each step is."], ["s", "a decreasing rate", "Look at how big each step is."], ["c", "a constant rate"]]), rowYN("Is it a direct variation?", !start, start ? `Double ${X_} from 1 to 2: ${Y_} goes from ${ys[1]} to ${ys[2]}. That isn’t double.` : `Double ${X_} from 1 to 2: ${Y_} goes from ${ys[1]} to ${ys[2]}, which is double.`)]);
}
