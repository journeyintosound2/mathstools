/* Between Which Two?: the student quiz. Sweet and Mild are made on the boards: slide the flag, hang the cards. Medium has numbers first and the picture when asked; Spicy has mistakes to put right.
   Six questions at Sweet and Mild, eight at Medium and Spicy. The last two go back to the phases before: building and writing a number (Build a Million), and its other names (Same Number, New Name). What each question is about (PK.SKILLS) goes to the teacher's reports. */
(function(){
const { Or, Ro, S2, K1, K2, K3, TOP, same, mixed, noisy, some, diff, lo } = BW, { Q, ends } = BWB, W = NWB.Q, M = NWB.M, { R, one, mix } = PK, { T, UNIT, N, U, two, nb } = NU, d = R, B = h => `<b>${h}</b>`;
const noise = k => some(k, 1), E = K3, digs = L => String(diff(L));
/* cards far enough apart to be hung by eye */
const spread = (k, n) => { let a; do{ a = mix([1, 2, 3, 4, 5, 6, 7, 8, 9]).slice(0, n); }while(a.some((x, i) => a.some((y, j) => i < j && Math.abs(x - y) < 2))); return a.map((x, i) => i ? x * T(k) : x * T(k) + one([-3, 3]) * T(k - 1)); };
const before = {
  write:see => S2 ? BMB.Q.cards(BM.g(0, d(12, 89), d(1, 9) * 100), { see }) : BMB.Q.cards(BM.g(d(12, 89), d(1, 9) * 100, 0), { see }), kai:() => { const m = d(2, 9), t = d(2, 9), o = d(2, 9); return BMB.Q.kai(S2 ? BM.g(0, m * 10, t * 10 + o) : BM.g(m, t * 10, o), S2 ? m * 1000 + t * 10 + o : BM.g(0, m * 100 + t * 10, o)); },
  fold:() => { const a = digs(3), b = digs(4); return S2 ? W.fold(+a, [[1, +a.slice(0, 2)], [0, +a[2]]], undefined) : W.fold(+b, [[2, +b.slice(0, 2)], [0, +b.slice(2)]], undefined); }, cut:() => { const c = +digs(4); return W.cut(S2 ? c : M(c), one([NWB.h, NWB.t])); }
};
const PLAN = {
  sweet:() => [Q.on(some(K1), K1, { lab:"all" }), Q.order(same(K1)), Q.to(some(K1), K1, { lab:"all" }), Ro.half(K1), before.write(true), before.fold()],
  mild:() => [Q.on(some(K2), K2), Q.place(spread(K2, 3), { lo:0, hi:T(K2 + 1), n:10, lab:"half" }, `Each step is ${N(T(K2))}.`), Q.to(some(K2), K2), Q.order(mixed(K2)), before.write(), before.cut()],
  medium:() => { const a = d(3, 7); return [Or.largest(noisy(E, 3), true), Q.order(noisy(E, 4).filter(x => x >= T(E)), undefined), Ro.rd(noise(E), E, true), Q.any(a * T(E), E), Ro.nine(E - 1), Ro.place(E - 1), BM.Y.writeW(0), NW.F.many(S2 ? diff(4) : diff(3) * one([1e4, 1e5]), S2 ? 1 : 3, true)]; },
  spicy:() => { const t = T(E), x = 99 * t / 100, y = (100 + d(2, 4)) * t / 100, a = d(3, 7); return [Q.fix([x, y], [.85, .35], { lo:9 * t / 10, hi:11 * t / 10, n:20, lab:"half" }, `<i>Mia says 9 is larger than 1, so ${N(x)} goes last.</i> Put her cards right.`, `The 1 is ${U(E, 1)}. The 9 is only ${U(E - 1, 9)}.`), Ro.chain(), Q.both(a, 10 * a + one([-4, -3, 3, 4]), E),
    Q.place(S2 ? [1000, 10000, 50000] : [1e6, 1e7, 1e8], { lo:0, hi:TOP, n:10, lab:"ends", ends:ends(TOP) }, S2 ? `${N(1e5)} is 100 thousands. 1000 is only the first of them.` : "1 billion is 1000 millions. 1 million is only the first of them.", { q:`The line goes to ${B(nb(S2 ? PK.fmt(1e5) : "1 billion"))}. Hang each card close to where it goes.`, want:b => b.all() && BWB.far(b, BWB.fine) < 0, r:b => `How many of ${N(b.cards()[BWB.far(b, BWB.fine)].v)} would reach the end?` }), Q.small(a * t, E), Ro.not(), before.kai(), W.less(S2 ? R(2, 8) * 10000 : R(2, 8) * 1e6, S2 ? 1 : 3)]; }
};
BWB.QUIZ = PLAN;
PK.start({
  name:"Between Which Two? Practice", lead:"Put numbers in order, then round them.", hero:() => LN.hero(...BW.HERO), fit:LN.fit, line:true, stage2:S2,
  levels:{ sweet:"make it on the board, with help.", mild:"make it on the board.", medium:"numbers first. Pictures when you ask.", spicy:"mistakes to put right." },
  parts:[{ id:"quiz", name:"Start", small:"Your first go counts.", icon:LN.icon.order }],
  screens:(p, l) => PLAN[l](), talk:{},
  quiz:{ save:S2 ? "between-which-two-stage-2-student-quiz" : "between-which-two-student-quiz", topic:"Represents Numbers", mastery:S2 ? "between-which-two-stage-2" : "between-which-two", cats:PK.SKILLS, tool:"/interactive-tools/stage-3/number/between-which-two/" + (S2 ? "?stage=2" : "") }
});
})();
