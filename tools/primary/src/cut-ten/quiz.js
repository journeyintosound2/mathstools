/* Cut It in Ten: the student quiz. Sweet and Mild are made on the boards: cut the strip and colour it, drag the line to another name. Medium has numbers first and the picture when asked; Spicy has mistakes to put right.
   Six questions at Sweet and Mild, eight at Medium and Spicy. The last two go back to the phases before: Between Which Two?, and then Same Number, New Name or Build a Million. What each question is about (PK.SKILLS) goes to the teacher's reports. */
(function(){
const { Mk, Na, S2, num, dg, digits, ab, abc, a0c, hund } = CT, { Q } = CTB, { R, one } = PK, { T } = NU, d = R, G = BWB.Q, { K1, K2, K3, some, same, mixed } = BW, W = NWB.Q, M = NWB.M;
const n2 = v => v / 100, tens = () => { let v; do v = ab(); while(dg(v, 1) < 2); return v; }, far = () => { let v; do v = abc(); while(dg(v, 1) < 2 || dg(v, 2) < 2); return v; };
/* three other names for a number with three places */
const other = v => { const a = dg(v, 1), b = dg(v, 2), c = dg(v, 3); return one([[[2, 10 * a + b], [3, c]], [[1, a], [3, 10 * b + c]], [[3, v / 10]], [[1, a - 1], [2, 10 + b], [3, c]]]); };
const who = () => one(["Ali", "Zoe", "Sam", "Mia"]), digs = L => String(BW.diff(L));
const before = {
  flag:k => G.on(some(k), k, k === K1 ? { lab:"all" } : undefined), order:k => G.order(mixed(k)), round:() => BW.Ro.rd(some(K3, 1), K3, true), small:() => G.small(d(3, 7) * T(K3), K3),
  fold:() => { const a = digs(3), b = digs(4); return S2 ? W.fold(+a, [[1, +a.slice(0, 2)], [0, +a[2]]], undefined) : W.fold(+b, [[2, +b.slice(0, 2)], [0, +b.slice(2)]], undefined); }, tidy:() => W.tidy(NWB.setOf.mild, [d(1, 3), NU.two(12, 19)]),
  write:() => BM.Y.writeW(0), less:() => W.less(S2 ? d(2, 8) * 10000 : d(2, 8) * 1e6, S2 ? 1 : 3)
};
const PLAN = S2 ? {
  sweet:() => [Q.colour(num(0, d(3, 8), 0)), Na.frac(d(2, 9), 1), Q.left(num(0, one([2, 3, 4, 6, 7, 8]), 0)), Q.on(num(0, d(3, 7), 0), 1, 3), before.flag(K1), before.fold()],
  mild:() => { const v = tens(); return [Q.colour(ab(), true), Q.words([[2, d(3, 9)]], true), Na.worth(ab(), d(1, 2)), Q.says(v, one([[[2, n2(v)]], [[1, dg(v, 1) - 1], [2, 10 + dg(v, 2)]]]), true), before.order(K2), before.tidy()]; },
  medium:() => [Mk.join(num(d(2, 9), 0, d(2, 9))), Na.write(d(2, 9), 2), Mk.plus(ab(), d(1, 2)), Q.frac(ab(), 2), Q.on(num(0, d(2, 7), one([7, 8])), 2, 4), Na.measure(), before.round(), before.write()],
  spicy:() => { const a = d(3, 7); return [Q.fix(num(0, a, 0), num(0, 0, a), who()), Q.words([[1, d(2, 7)], [2, d(11, 18)]], true), Q.most(), Na.tom(), Na.ali(), Mk.not(), before.small(), before.less()]; }
} : {
  sweet:() => { const v = tens(); return [Q.colour(ab()), Mk.read(ab()), Q.says(v, [[2, n2(v)]]), Q.on(num(0, d(2, 7), 8), 2, 3), before.flag(K1), before.fold()]; },
  mild:() => { const v = far(); return [Q.colour(one([abc, a0c])(), true), Q.words([[3, hund()]], true), Na.worth(abc(), d(2, 3)), Q.says(v, other(v), true), before.order(K2), before.tidy()]; },
  medium:() => { const a = d(2, 8); return [Mk.join(a0c()), Na.write(hund(), 3), Mk.plus(abc(), d(2, 3)), one([() => Q.none(far(), 2), () => Q.frac(ab(), 3)])(), one([() => Q.on(num(0, a, 9, one([7, 8])), 3, 4), () => Q.on(num(0, a, 0, 2), 3, -4)])(), Na.measure(), before.round(), before.write()]; },
  spicy:() => { const n = hund(); return [Q.fix(n * 100, n * 10, who()), Q.words(one([[[1, d(2, 7)], [2, d(11, 18)]], [[2, d(2, 7)], [3, d(11, 18)]]]), true), Q.most(), Na.tom(), Na.ali(), Mk.not(), before.small(), before.less()]; }
};
CTB.QUIZ = PLAN;
PK.start({
  name:"Cut It in Ten: Practice", lead:"Cut it, colour it, name it.", hero:() => ST.hero(S2), fit:p => { LN.fit(p); NX.fit(p); }, stage2:S2,
  levels:{ sweet:"make it on the board, with help.", mild:"make it on the board.", medium:"numbers first. Pictures when you ask.", spicy:"mistakes to put right." },
  parts:[{ id:"quiz", name:"Start", small:"Your first go counts.", icon:ST.icon.make }],
  screens:(p, l) => PLAN[l](), talk:{},
  quiz:{ save:S2 ? "cut-it-in-ten-stage-2-student-quiz" : "cut-it-in-ten-student-quiz", topic:"Represents Numbers", mastery:S2 ? "cut-it-in-ten-stage-2" : "cut-it-in-ten", cats:PK.SKILLS, tool:"/interactive-tools/stage-3/number/cut-it-in-ten/" + (S2 ? "?stage=2" : "") }
});
})();
