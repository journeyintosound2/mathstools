/* Build a Million: the student quiz. Sweet and Mild are answered on the boards; Medium has numbers first and the picture when asked; Spicy has mistakes to put right.
   Six questions at Sweet and Mild, eight at Medium and Spicy. What each one is about (PK.SKILLS) goes to the teacher's reports. */
(function(){
const { B, Y, S2, half6, g, plain3 } = BM, { Q } = BMB, { R, one } = PK, T = k => Math.pow(10, k), d = R;
const E = S2 ? 4 : 6, hi = T(E - 1), lo = T(E - 2), th = T(E - 3);                 /* long strips, sheets and short strips on the mat */
const pieces = () => { const a = d(2, 4), b = d(1, 5); return Q.pieces(a * hi + b * lo, E, a + b + 9, { [E - 1]:a - 1, [E - 2]:b + 10 }); };
const PLAN = {
  sweet:() => [Q.paper(d(2, 7) * hi + d(1, 6) * lo, E, { see:true }), B.many(one(S2 ? [2, 3] : [4, 5])), S2 ? Y.say(23, 89) : Y.say(12, 89), Q.cards(S2 ? g(0, d(12, 89), d(1, 9) * 100) : g(d(12, 89), d(1, 9) * 100, 0), { see:true }), Q.on(d(2, 7) * hi + d(1, 5) * lo, E, E - 2, 3, 1), Y.zero()],
  mild:() => [Q.paper(d(2, 7) * hi + d(2, 9) * th, E), S2 ? B.inside(one([4, 5]), one([2, 3])) : B.inside(6, one([3, 4])), Q.on(d(2, 7) * hi + d(7, 8) * lo, E, E - 2, 3, 1), Q.cards(S2 ? g(0, d(2, 9) * 10, d(2, 9)) : g(d(2, 9), d(2, 9) * 10, d(2, 9))), Y.say(123, 689), Y.worth()],
  medium:() => [pieces(), S2 ? B.hits(R(3, 5), 3, 4) : one([half6, () => B.hits(R(2, 4), 5, 6)])(), Y.writeW(0), Y.words(), Q.on(d(3, 7) * hi + d(1, 2) * lo, E, E - 2, 3, -1), Q.worth(d(3, 9), S2 ? 4 : 7), B.some(R(4, 9), S2 ? 3 : 5, true), Y.leave()],
  spicy:() => { const a = d(3, 7), b = d(2, 9), m = d(2, 9), t = d(2, 9), o = d(2, 9); return [Q.fix(a * hi + b * th, E, { [E - 1]:a, [E - 2]:b }, "Sam"), B.ari(S2 ? 4 : 6, S2 ? 2 : 3), Q.kai(S2 ? g(0, m * 10, t * 10 + o) : g(m, t * 10, o), S2 ? m * 1000 + t * 10 + o : g(0, m * 100 + t * 10, o)), one([Y.more, Y.under])(), S2 ? B.lots(R(2, 9) * 10, 2) : B.metres(), Y.writeW(1), Y.next(S2 ? 2 : 5, -1), Y.zoe()]; }
};
BMB.QUIZ = PLAN;
PK.start({
  name:S2 ? "Build Ten Thousand: Practice" : "Build a Million: Practice", lead:S2 ? "Build, read and write numbers to 100 thousand." : "Build, read and write big numbers.", hero:() => UN.hero(S2 ? 4 : 6), stage2:S2,
  levels:{ sweet:"make it on the board, with help.", mild:"make it on the board.", medium:"numbers first. Pictures when you ask.", spicy:"mistakes to put right." },
  parts:[{ id:"quiz", name:"Start", small:"Your first go counts.", icon:UN.icon }],
  screens:(p, l) => PLAN[l](), talk:{},
  quiz:{ save:S2 ? "build-ten-thousand-student-quiz" : "build-a-million-student-quiz", topic:"Represents Numbers", mastery:S2 ? "build-ten-thousand" : "build-a-million", cats:PK.SKILLS, tool:"/interactive-tools/stage-3/number/build-a-million/" + (S2 ? "?stage=2" : "") }
});
})();
