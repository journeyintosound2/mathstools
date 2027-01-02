/* Same Number, New Name: the student quiz. Sweet and Mild are made on the boards: fold the strip, drag the splitter, trade the pieces. Medium has numbers first and the picture when asked; Spicy has mistakes to put right.
   Six questions at Sweet and Mild, eight at Medium and Spicy. What each one is about (PK.SKILLS) goes to the teacher's reports. */
(function(){
const { Tr, F, S2, diff } = NW, { Q, setOf, M, E, h, t } = NWB, { R, one } = PK, { T, two } = NU;
const digs = L => String(diff(L)), four = () => { const s = digs(4); return [+s, +s.slice(0, 2), +s.slice(2)]; }, more9 = () => two(12, 19);
const PLAN = {
  sweet:() => { const a = digs(3), b = four(), s = setOf.sweet; return [
    S2 ? Q.fold(+a, [[1, +a.slice(0, 2)], [0, +a[2]]], undefined) : Q.fold(b[0], [[2, b[1]], [0, b[2]]], undefined),
    Tr.join(s[1]), Q.tidy(s, [R(1, 3), more9()]), (c => Q.cut(+c, 1))(digs(3)), F.name(two(12, 98), s[1]), Q.back(s, [R(2, 4), R(1, 2)], 3)]; },
  mild:() => { const b = four(), c = +digs(4), k = one([h, t]), s = setOf.mild; return [
    Q.fold(M(b[0]), [[h, b[1]], [E - 3, b[2]]], S2 ? undefined : [6, 3, 0]), Q.tidy(s, [R(1, 3), more9()]), Tr.write(s[1]), Q.cut(S2 ? c : M(c), k), F.rest(S2 ? 3 : 5, S2 ? 2 : 3), Q.back(s, [R(2, 4), R(1, 2)], 3)]; },
  medium:() => [Q.none(M(+digs(4)), E), Tr.three(h), F.many(S2 ? diff(4) : diff(3) * one([1e4, 1e5]), S2 ? 1 : 3, true), Q.tidy(setOf.medium, [R(1, 3), more9(), more9()]), F.rest(h, E - 3, true, true), Q.less(M(R(2, 8) * 1000), t, S2 ? undefined : [6, 3, 0]), F.write(S2 ? 3 : 5, S2 ? 0 : 3), F.packs(S2 ? 2 : R(3, 5), two(12, 98))],
  spicy:() => { const a = R(2, 4), b = R(2, 6); return [Tr.mia(), Q.pieces(setOf.spicy, [a, b, 0], a + b + 9, [a - 1, b + 10, 0]), Tr.not(), F.ben(), Q.less(S2 ? R(2, 8) * 10000 : R(2, 8) * 1e6, S2 ? 1 : 3), Tr.most(), F.more(h), F.top()]; }
};
NWB.QUIZ = PLAN;
PK.start({
  name:"Same Number, New Name: Practice", lead:"Trade it, fold it, rename it.", hero:() => NX.hero(...NW.HERO), fit:NX.fit, stage2:S2,
  levels:{ sweet:"make it on the board, with help.", mild:"make it on the board.", medium:"numbers first. Pictures when you ask.", spicy:"mistakes to put right." },
  parts:[{ id:"quiz", name:"Start", small:"Your first go counts.", icon:NX.icon }],
  screens:(p, l) => PLAN[l](), talk:{},
  quiz:{ save:S2 ? "same-number-new-name-stage-2-student-quiz" : "same-number-new-name-student-quiz", topic:"Represents Numbers", mastery:S2 ? "same-number-new-name-stage-2" : "same-number-new-name", cats:PK.SKILLS, tool:"/interactive-tools/stage-3/number/same-number-new-name/" + (S2 ? "?stage=2" : "") }
});
})();
