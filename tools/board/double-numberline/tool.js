(function(){
"use strict";
const ad = (q, s) => ({ q, s }), mu = (p, s) => ({ p, s }), dv = (d, s) => ({ d, s }), one = (s, B) => alone(s) && B.g.n === 1, still = (s, B) => B.g.n > 0 && !alone(s);
/* a new one, at each level: answers that are whole, then below zero, then not whole */
const nA = B => { const l = B.lv, sp = l === "spicy", x = l === "med" ? pickL([-6, -5, -4, -3, -2, 2, 3, 5]) : sp ? rndI(-4, 8) + .5 : rndI(2, 9), a = rndI(2, 8), t = l === "sweet" || Math.random() < .5; return [ad(t ? a : -a, t ? x + a : x - a), 0]; };
const nM = B => { const l = B.lv, p = l === "sweet" ? rndI(2, 5) : l === "med" ? pickL([2, 4, 6]) : rndI(2, 7), x = l === "med" ? rndI(1, 5) + .5 : l === "spicy" ? pickL([-5, -4, -3, -2, 10 / 3, 7 / 3, 5 / 3]) : rndI(2, l === "mild" ? 7 : 6), q = l === "spicy" && x > 0 ? 3 : p; return [mu(q, nr(q * x)), x === 2 ? 1 : 0]; };
const nD = B => { const l = B.lv, d = rndI(2, l === "sweet" ? 4 : 6), v = l === "med" ? rndI(1, 4) + .5 : l === "spicy" ? -rndI(1, 5) : rndI(2, 5); return [dv(d, v), d]; };
const T1 = EQtab({ any:nA, tgt:1, own:{ f:[{ k:"q", l:"x and how many more? (−20 to 20)", min:-20, max:20, get:s => s.q }, { k:"s", l:"Equals (−20 to 40)", min:-20, max:40, get:s => s.s }], e:v => ad(v.q, v.s) } }), P1 = T1.put;
T1.goals = {
  sweet:[{ t:() => `Slide x until ${nS("x + 5")} lands on ${nS(12)}.`, set:P1(ad(5, 12)), ok:s => s.q === 5 && s.s === 12 && T1.met(s), y:() => "x is 7. 7 + 5 and 12 are two names for the same place." },
    { t:() => `Now do something to both sides, so that ${nS("x")} is on its own.`, set:P1(ad(5, 12)), ok:one, y:() => "Take away 5 from both sides: x = 7. Both names slid back together, so they're still the same place.", half:(s, B) => still(s, B) ? "It's still true, but x isn't on its own. Press Undo." : "" }],
  mild:[{ t:() => `${nS("x − 4 = 6")}. Get x on its own in one move.`, set:P1(ad(-4, 6)), ok:one, y:() => "Add 4 to both sides: x = 10. Adding 4 undoes taking 4 away.", half:(s, B) => still(s, B) ? "It's still true, but x isn't on its own. Press Undo." : "" },
    { t:() => "Do a move that <i>doesn't</i> help. Then slide x. Is the answer still the same?", set:P1(ad(3, 11)), ok:(s, B) => still(s, B) && T1.met(s), y:s => `${eqT(s)} is true for the same x. Any move done to both sides keeps it true. Some just don't help.`, half:(s, B) => still(s, B) ? "Now slide x until the two sides meet." : alone(s) ? "That one did help. Press Undo, and try the other." : "" }],
  med:[{ t:() => `Change the number on the right, so that ${nS("x + 5")} gives ${nS("x = 8")}.`, set:P1(ad(5, 9)), ok:s => s.q === 5 && s.sx === 8 && !alone(s), y:() => "x + 5 = 13. 8 and 5 more is 13." },
    { t:() => `${nS("x + 7 = 3")}. Where does x have to be?`, set:P1(ad(7, 3)), ok:s => T1.met(s) && s.sx === -4, y:() => "x is −4. You have to start below zero, and jump 7 to get up to 3." }],
  spicy:[{ t:() => `${nS("x + 2.5 = 6")}. Get x on its own, then slide x to check.`, set:P1(ad(2.5, 6)), ok:(s, B) => alone(s) && T1.met(s), y:() => "x = 3.5. The same move works for any number.", half:s => alone(s) ? "x is on its own. Now slide x there." : "" },
    { t:() => `${nS("x − 3 = −8")}. Get x on its own.`, set:P1(ad(-3, -8)), ok:one, y:() => "Add 3 to both sides: x = −5. −5 take away 3 is −8.", half:(s, B) => still(s, B) ? "It's still true, but x isn't on its own. Press Undo." : "" }] };
const T2 = EQtab({ any:nM, tgt:0, own:{ f:[{ k:"p", l:"How many x? (2 to 8)", min:2, max:8, get:s => Math.max(2, Math.round(s.p)) }, { k:"s", l:"Equals (1 to 60)", min:1, max:60, get:s => Math.max(1, Math.round(s.s)) }], e:v => mu(v.p, v.s) } }), P2 = T2.put;
T2.goals = {
  sweet:[{ t:() => `${nS("3x")} is 3 jumps of x. Make them land on ${nS(12)}.`, set:P2(mu(3, 12), 1), ok:s => T2.met(s), y:() => "x is 4. 3 jumps of 4 land on 12." },
    { t:() => `Get ${nS("x")} on its own in one move.`, set:P2(mu(3, 12), 1), ok:one, y:() => "Share both sides into 3: one jump, and a third of 12. x = 4.", half:(s, B) => still(s, B) ? "It's still true, but x isn't on its own. Press Undo." : "" }],
  mild:[{ t:() => `${nS("5x = 20")}. Get x on its own.`, set:P2(mu(5, 20), 1), ok:one, y:() => "÷ 5: x = 4. One jump out of 5 equal jumps.", half:(s, B) => still(s, B) ? "It's still true, but x isn't on its own. Press Undo." : "" },
    { t:() => `A student takes ${nS(4)} away from both sides of ${nS("4x = 20")}. Try it. Does it help?`, set:P2(mu(4, 20), 1), ok:(s, B) => B.g.n === 1 && s.p === 4 && s.q === -4, y:() => "4x − 4 = 16. It's still true, but there are still 4 jumps of x. You need one of them." }],
  med:[{ t:() => `${nS("4x = 10")}. What is x?`, set:P2(mu(4, 10), 1), ok:(s, B) => alone(s) || T2.met(s), y:() => "x = 2.5. 4 equal jumps can land on 10, but each one isn't a whole number." },
    { t:() => `Share both sides of ${nS("6x = 18")} into 6. Then slide x to check.`, set:P2(mu(6, 18), 1), ok:s => alone(s) && T2.met(s), y:() => "x = 3, and 6 jumps of 3 is 18.", half:s => alone(s) ? "Now slide x there." : "" }],
  spicy:[{ t:() => `${nS("3x = −12")}. Which way do the jumps go?`, set:P2(mu(3, -12), 1), ok:s => T2.met(s), y:() => "Backwards: x is −4, and 3 jumps of −4 land on −12." },
    { t:() => `${nS("5x = 3")}. Get x on its own.`, set:P2(mu(5, 3), 0), ok:one, y:() => "x = 0.6, or 3 fifths. 3 shared into 5 equal jumps." , half:(s, B) => still(s, B) ? "It's still true, but x isn't on its own. Press Undo." : "" }] };
const T3 = EQtab({ any:nD, tgt:0, own:{ f:[{ k:"d", l:"x divided by (2 to 8)", min:2, max:8, get:s => Math.max(2, s.d) }, { k:"s", l:"Equals (1 to 10)", min:1, max:10, get:s => clampN(Math.round(s.s), 1, 10) }], e:v => dv(v.d, v.s) } }), P3 = T3.put, x4 = frH("x", 4);
T3.goals = {
  sweet:[{ t:() => `${nS(x4)} is a quarter of x. Slide x until it lands on ${nS(3)}.`, set:P3(dv(4, 3), 4), ok:s => T3.met(s), y:() => "x is 12. A quarter of 12 is 3." },
    { t:() => `Get ${nS("x")} on its own in one move.`, set:P3(dv(4, 3), 4), ok:one, y:() => "4 of both sides: 4 quarters of x is all of x, and 4 threes are 12." , half:(s, B) => still(s, B) ? "Press Undo, and try another." : "" }],
  mild:[{ t:() => `${nS(frH("x", 3) + " = 5")}. Get x on its own.`, set:P3(dv(3, 5), 3), ok:one, y:() => "× 3: x = 15. Multiplying by 3 undoes sharing into 3." },
    { t:() => `${nS(frH("x", 2) + " = 7")}. Is x bigger than 7 or smaller? Slide it and see.`, set:P3(dv(2, 7), 2), ok:s => T3.met(s), y:() => "Bigger: 14. 7 is only half of it." }],
  med:[{ t:() => `${nS(frH("x", 4) + " = 2.5")}. Get x on its own.`, set:P3(dv(4, 2.5), 4), ok:one, y:() => "x = 10. 4 of 2.5 is 10." },
    { t:() => `${nS(frH("x", 5) + " = 4")}. Get x on its own, then slide x to check.`, set:P3(dv(5, 4), 5), ok:s => alone(s) && T3.met(s), y:() => "x = 20, and a fifth of 20 is 4.", half:s => alone(s) ? "Now slide x there." : "" }],
  spicy:[{ t:() => `${nS(frH("x", 3) + " = −2")}. Where is x?`, set:P3(dv(3, -2), 0), ok:s => T3.met(s), y:() => "x is −6. A third of −6 is −2." },
    { t:() => `${nS(frH("2x", 3) + " = 6")}. Two moves this time.`, set:P3({ p:2, d:3, s:6 }, 3), ok:s => alone(s), y:() => "× 3 and ÷ 2, in either order: x = 9. 2 thirds of 9 is 6.", half:(s, B) => B.g.n === 1 ? "One more move." : "" }] };
const T4 = EQtab({ any:B => pickL([nA, nM, nD])(B), tgt:0 }), P4 = T4.put, hp = (s, B) => still(s, B) ? "It's still true, but x isn't on its own. Press Undo." : "", g4 = (txt, e, y, x) => ({ t:() => `${nS(txt)}. Which one move gets x on its own?`, set:P4(e, x || 0), ok:one, y:() => y, half:hp });
T4.goals = { sweet:[g4("x + 3 = 12", ad(3, 12), "− 3. Something was added to x, so you take it away: x = 9."), g4("3x = 12", mu(3, 12), "÷ 3. There are 3 equal jumps of x, so you share: x = 4. The same numbers as x + 3 = 12, and a different move.", 1)],
  mild:[g4("x − 6 = 2", ad(-6, 2), "+ 6: x = 8."), g4(frH("x", 6) + " = 2", dv(6, 2), "× 6: x = 12. A sixth of x is 2.", 6)],
  med:[g4("2x = 9", mu(2, 9), "÷ 2: x = 4.5.", 1), g4("x + 9 = 2", ad(9, 2), "− 9: x = −7.")],
  spicy:[g4("−x = 5", { p:-1, s:5 }, "÷ −1: x = −5. The opposite of x is 5, so x is −5.", 1), g4("0.5x = 4", mu(.5, 4), "÷ 0.5: x = 8. Half of x is 4, so you could double both sides too.", 2)] };
MMTBoard({ store:"mmt.oneStepBoard.v1", hook:"__ONE__", tabs:{ 1:T1, 2:T2, 3:T3, 4:T4 } });
})();
