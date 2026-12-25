/* =====================================================================
   ONLY IN THE MIXED QUIZ — logarithms with index laws, scientific
   notation, compound interest and surds
   ===================================================================== */
/* scientific notation: the power of 10 is the whole-number part */
function mxSci(level){
  const [m, e] = pick(level === "sweet" || level === "mild" ? [[3, 5], [7, 4], [2, 8], [4, 3], [6, 6]] : [[3, -4], [5, -2], [2, -6], [8, -3]]), a = e;
  return NUMQ({ cat:"mx-sci", key:"sc", q:`Between which two whole numbers is ${EQ0(lgr(10, `(${m} × 10${sup(vs(e))})`))}?`, why:() => `${EQ0(`${m} × 10${sup(vs(e))}`)} is more than ${EQ0(`10${sup(vs(e))}`)} and less than ${EQ0(`10${sup(vs(e + 1))}`)}.` }, [F(a, { al:"The smaller one", neg:a < 0, slips:slQ(a, [[a - 1, `${EQ0(`10${sup(vs(e))}`)} is still less than it.`], [m, `The ${m} is less than 10, so it adds less than one step.`]]) }), F(a + 1, { al:"The bigger one", neg:a < 0, slips:slQ(a + 1, [[a - 1, "Which power of 10 is just above it?"], [m * e, "The numbers multiply, so their logarithms add."]]) })], `@0@ &lt; ? &lt; @1@`);
}
/* an index law and a logarithm */
function mxIdx(level){
  const [b, h, e, w] = pick({ sweet:[[2, `2${sup(3)} × 2${sup(4)}`, 7, "Add the powers"], [5, `5${sup(6)} ÷ 5${sup(2)}`, 4, "Take the powers away"], [3, `(3${sup(2)})${sup(3)}`, 6, "Multiply the powers"]], mild:[[2, `(2${sup(3)})${sup(4)}`, 12, "Multiply the powers"], [7, `7${sup(5)} ÷ 7${sup(8)}`, -3, "Take the powers away"], [10, `10${sup(4)} × 10${sup(vs(-6))}`, -2, "Add the powers"]], medium:[[2, `4${sup(5)}`, 10, `4 is ${EQ0(`2${sup(2)}`)}, so multiply the powers`], [3, `9${sup(4)} × 3`, 9, `9 is ${EQ0(`3${sup(2)}`)}, and 3 is ${EQ0(`3${sup(1)}`)}`], [2, `8${sup(3)} ÷ 2`, 8, `8 is ${EQ0(`2${sup(3)}`)}, and 2 is ${EQ0(`2${sup(1)}`)}`]], spicy:[[2, FR(`4${sup(3)}`, `8${sup(3)}`), -3, `4 is ${EQ0(`2${sup(2)}`)} and 8 is ${EQ0(`2${sup(3)}`)}`], [3, `27${sup(2)} × 9${sup(vs(-4))}`, -2, `27 is ${EQ0(`3${sup(3)}`)} and 9 is ${EQ0(`3${sup(2)}`)}`]] }[level]);
  return NUMQ({ cat:"mx-idx", key:"ix", calc:false, q:`What is ${EQ0(lgr(b, /[×÷]/.test(h) ? `(${h})` : h))}? Don’t work out the big numbers.`, why:() => `${w}: it is ${EQ0(`${b}${sup(vs(e))}`)}, so the logarithm is ${vs(e)}.` }, [F(e, { neg:true, slips:slQ(e, [[-e, "Check which power is taken away."], [{ 7:12, 6:5, 12:7 }[e], `${w}.`], [Math.pow(b, e), "That is the number. The logarithm is the power."], [{ 10:5, 9:4, 8:3 }[e], `Write everything as a power of ${b} first.`]]) })], "@0@");
}
/* how many digits? */
function mxDig(level){
  const [b, n] = pick(level === "medium" ? [[2, 50], [2, 100], [3, 40]] : [[2, 1000], [7, 100], [3, 200], [2, 64]]), v = n * Math.log10(b), d = Math.floor(v) + 1;
  return NUMQ({ cat:"mx-dig", key:"dg", q:`How many digits does ${EQ0(`${b}${sup(n)}`)} have when it is written out? Use a calculator to find ${EQ0(lgr(10, b + sup(n)))} as ${EQ0(`${n}\u202f${lg0(10, b)}`)}.`, why:() => `${apx(`${n}\u202f${lg0(10, b)}`, v.toFixed(2))}, so the number is between ${EQ0(`10${sup(d - 1)}`)} and ${EQ0(`10${sup(d)}`)}. ${EQ0(`10${sup(d - 1)}`)} is the first number with ${d} digits.` }, [F(d, { slips:slQ(d, [[d - 1, `${EQ0(`10${sup(d - 1)}`)} is a 1 and ${d - 1} zeros. How many digits is that?`], [n, "That is the power."], [r6(rd(v, 2)), "The number of digits is a whole number: which powers of 10 is it between?"]]) })], "@0@ digits");
}
/* compound interest: how long? */
function mxInt(level){
  const [P, r, A] = pick([[2000, 5, 3000], [1000, 4, 1500], [5000, 6, 8000], [800, 7, 1600]]), f = 1 + r / 100, v = Math.log(A / P) / Math.log(f), n = Math.ceil(v), M = k => vs(Math.round(P * Math.pow(f, k)));
  return NUMQ({ cat:"mx-int", key:"ci", q:`$${vs(P)} earns compound interest of ${r}% a year. How many whole years is it until there is at least $${vs(A)}?${level === "medium" ? `<br>${NW(`${LV("A")} = ${LV("P")}(1 + ${LV("r")})${sup(LV("n"))}`)}` : ""}`, why:() => `${EQ0(`${r6(f)}${sup(LV("n"))} = ${nH(String(r6(A / P)), true)}`)}, so ${EQ0(`${LV("n")} = ${FR(lgp(10) + r6(A / P), lgp(10) + r6(f))} ≈ ${v.toFixed(2)}`)}. After ${n - 1} years there is $${M(n - 1)}, and after ${n} years $${M(n)}.` }, [F(n, { slips:slQ(n, [[n - 1, `After ${n - 1} years there is only $${M(n - 1)}.`], [Math.ceil((A / P - 1) / (r / 100)), "That is simple interest. Here the interest earns interest too."], [r6(rd(v, 2)), "The interest is added once a year, so give a whole number of years."]]) })], "@0@ years");
}
/* surds: a root is a power of ½ */
function mxRoot(level){
  const [b, h, e, w] = pick(level === "medium" ? [[2, RAD(2), "1/2", EQ0(`${RAD(2)} = 2${sup(FR(1, 2))}`)], [3, RAD(27), "3/2", EQ0(`${RAD(27)} = (3${sup(3)})${sup(FR(1, 2))} = 3${sup(FR(3, 2))}`)], [5, `5${RAD(5)}`, "3/2", EQ0(`5${RAD(5)} = 5${sup(1)} × 5${sup(FR(1, 2))} = 5${sup(FR(3, 2))}`)]] : [[2, `4${RAD(2)}`, "5/2", EQ0(`4${RAD(2)} = 2${sup(2)} × 2${sup(FR(1, 2))} = 2${sup(FR(5, 2))}`)], [3, FR(1, RAD(3)), "-1/2", EQ0(`${FR(1, RAD(3))} = 3${sup(`${MINUS}${FR(1, 2)}`)}`)], [2, RAD(32), "5/2", EQ0(`${RAD(32)} = (2${sup(5)})${sup(FR(1, 2))} = 2${sup(FR(5, 2))}`)]]), v = qv(zq(e));
  return NUMQ({ cat:"mx-root", key:"rt", calc:false, q:`What is ${EQ0(lgr(b, h))}?`, why:() => `${w}, so the logarithm is ${nH(e)}.` }, [F(v, { frac:true, neg:true, slips:slQ(v, [[2 * v, "A root is a power of a half."], [1 / v, "It is upside down."], [-v, "Is the number above 1 or below 1?"], [v + .5, "Check the powers: add them when you multiply."], [v - .5, "Check the powers: add them when you multiply."], [v / 2, "Is the power halved once or twice?"]]) })], "@0@");
}
/* half and half again */
function mxHalf(level){
  const [a, to, T, u] = pick(level === "sweet" || level === "mild" ? [[80, 5, 6, "hours"], [64, 2, 3, "days"], [200, 25, 8, "days"], [96, 3, 4, "hours"]] : [[320, 5, 12, "days"], [640, 10, 5, "hours"], [48, 1.5, 7, "days"]]), n = Math.round(Math.log2(a / to));
  return FORMQ({ cat:"mx-half", key:"hf", q:`Made up: every ${T} ${u}, half of a substance is left. There are ${a} g now. When are there ${to} g?`, why:() => `${EQ0(`${a} ÷ ${to} = ${vs(a / to)}`)}, and ${lgS(2, a / to, n)}. That is ${wordN(n)} halvings of ${T} ${u} each: ${EQ0(`${n} × ${T} = ${n * T}`)} ${u}.` }, [rowNum("How many halvings", n, { slips:slQ(n, [[a / to, `It is divided by ${vs(a / to)}. How many times is it halved?`], [n + 1, "Count the halvings, not the numbers."]]) }), rowNum(cap(u), n * T, { slips:slQ(n * T, [[a / to * T, `Halving ${wordN(n)} times divides by ${vs(a / to)}.`], [n, `Each halving takes ${T} ${u}.`]]) })]);
}
/* doubling: a sheet of paper, a rumour */
function mxDbl(){
  const [s, st, to, u] = pick([["A video has 1000 views, and the number doubles every day.", 1000, 64000, "days"], ["A sheet of paper is folded in half again and again. Every fold doubles the layers.", 1, 128, "folds"], ["3 people know a secret, and the number doubles every hour.", 3, 96, "hours"], ["A cell splits into two every 20 minutes.", 1, 256, "splits"]]), n = Math.log2(to / st);
  return NUMQ({ cat:"mx-dbl", key:"db", q:`Made up: ${s} How many ${u} until there are ${vs(to)}${u === "folds" ? " layers" : u === "splits" ? " cells" : u === "days" ? " views" : " people"}?`, why:() => `It has to be ${vs(to / st)} times as many, and ${lgS(2, to / st, n)}.` }, [F(n, { slips:slQ(n, [[to / st, `That is how many times as many. How many doublings is it?`], [to / st / 2, "Each one doubles. It isn’t dividing by 2 once."], [n + 1, "Count the doublings, not the numbers."], [n - 1, "Count the doublings again, starting from the first number."]]) })], `@0@ ${u}`);
}
