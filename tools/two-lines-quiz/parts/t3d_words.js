
/* ---------------- WORD PROBLEMS (tab 5) ---------------- */
const storyH = st => `<div class="story">${st.storyParts.join("")}</div>`;
const letH = st => `<div class="letLine">Let ${LV("x")} = ${st.let[0]} and ${LV("y")} = ${st.let[1]}.</div>`;
function wordQ(lv, kinds, ok){ return toolQ(5, kinds, "pos", q => (lv !== "sweet" || bigOf(q) <= 60) && (!ok || ok(q))); }
const pairMini = (a, b) => `<span class="mcPair">${M(e2H(a))}<br>${M(e2H(b))}</span>`;
/* the wrong pairs a story tempts */
function wrongPairs(q){
  const st = q.st, A = abc(q.e1), C = abc(q.e2), n = v => qv(v);
  switch(st.kind){
    case "tickets": return [[sF(1, 1, n(C.c)), sF(n(C.a), n(C.b), n(A.c))], [sF(1, 1, n(A.c)), sF(n(C.b), n(C.a), n(C.c))], [sF(1, 1, n(A.c)), sF(1, 1, n(C.c))]];
    case "sumdiff": return [[sF(1, 1, n(C.c)), sF(1, -1, n(A.c))], [sF(1, 1, n(A.c)), sF(-1, 1, n(C.c))], [sF(1, 1, n(A.c)), sF(1, 1, n(C.c))]];
    case "coins": return [[sF(1, 1, n(C.c)), sF(1, 2, n(A.c))], [sF(1, 1, n(A.c)), sF(2, 1, n(C.c))], [sF(1, 1, n(A.c)), sF(1, 1, n(C.c))]];
    case "ages": { const kk = Math.abs(qv(q.X) - qv(q.Y)), S2 = n(C.c);
      return [[yF(1, kk), sF(1, 1, S2)], [xF(1, kk), sF(1, -1, S2)], [xF(kk, 0), sF(1, 1, S2)]]; }
    case "plans": { const a = qv(abc(q.e1).a) * -1, J = qv(abc(q.e1).c), b = qv(abc(q.e2).a) * -1, K = qv(abc(q.e2).c);
      return [[yF(J, a), yF(K, b)], [yF(a, J), yF(a, K)], [yF(a + J, 0), yF(b + K, 0)]]; }
    case "rect": { const kk = qv(q.X) - qv(q.Y), P2 = n(C.c);
      return [[xF(1, kk), sF(1, 1, P2)], [yF(1, kk), sF(2, 2, P2)], [xF(kk, 0), sF(2, 2, P2)]]; }
  }
  return [];
}
function wWhichPair(lv, kinds){
  const q = wordQ(lv, kinds); if(!q) return null;
  const st = q.st, right = pairMini(q.e1, q.e2);
  const wr = wrongPairs(q).filter(p => !(sameLine(abc(p[0]), q.e1) && sameLine(abc(p[1]), q.e2))).map(p => pairMini(p[0], p[1]));
  const opts = mcOf(right, wr); if(opts.length < 3) return null;
  const it = item({ cat:"sl-write", q:`Which pair of equations matches the story?`, story:storyH(st) + letH(st), mc:opts, mcMath:true, mcGrid:true,
    why:why(`“${st.s1}” gives ${M(e2H(q.e1))}, and “${st.s2}” gives ${M(e2H(q.e2))}.`) });
  return withModel(it, q, "let", "work");
}
const ptLabels = st => [cap(st.ax.x), cap(st.ax.y)].map(s => `<span class="ptW">${esc(s)}</span>`);
function wSolve(lv, kinds){
  const q = wordQ(lv, kinds); if(!q) return null;
  const st = q.st, [lx, ly] = ptLabels(st);
  const it = ptItem({ cat:"sl-story", q:`Answer the question in the story.`, story:storyH(st) + (lv === "sweet" || lv === "mild" ? letH(st) : ""),
    lx, ly, X:q.X, Y:q.Y, e1:q.e1, e2:q.e2, sq:q, words:true,
    whyIt:it => `${st.ans}.${it.mq ? "" : solOf(it)}` });
  return withModel(it, q, lv === "sweet" ? "reveal" : "method", "work");
}
function wCheckStory(lv, kinds){
  const q = wordQ(lv, kinds); if(!q) return null;
  const st = q.st, right = Math.random() < .45, d = pick([1, 2]);
  const X0 = right ? q.X : qa(q.X, Q(d)), Y0 = right ? q.Y : qs(q.Y, Q(d));
  if(qv(Y0) <= 0) return null;
  const c1 = at2(q.e1, X0, Y0), c2 = at2(q.e2, X0, Y0);
  const who = pick(["Ava", "Ben", "Zoe", "Leo", "Priya", "Tane"]);
  const it = item({ cat:"sl-check", q:`${who} says ${M(`${LV("x")} = ${numH(X0)}`)} and ${M(`${LV("y")} = ${numH(Y0)}`)}. Does that fit <b>both</b> facts in the story?`, story:storyH(st) + letH(st),
    lines:[`@F0@`], fields:[yn(c1 && c2 ? "yes" : "no")],
    why:why(`Check each fact: ${TAG[1]} ${chkH(q.e1, X0, Y0).h}; ${TAG[2]} ${chkH(q.e2, X0, Y0).h}.${c1 && !c2 ? " It fits the first fact but not the second." : !c1 && c2 ? " It fits the second fact but not the first." : ""}`) });
  return withModel(it, q, "fact2", "work");
}
function plansNames(st){ return [st.s1.split(" costs")[0].split(" has")[0], st.s2.split(" costs")[0].split(" has")[0]]; }
function wMeaning(lv){
  const q = wordQ(lv, ["plans", "tickets"]); if(!q) return null;
  const st = q.st, X = qv(q.X), Y = qv(q.Y);
  let right, wr;
  if(st.kind === "plans"){
    const [A, B2] = plansNames(st), u = st.ax.x;
    right = `After ${X} ${u}, ${A} and ${B2} both cost $${Y}`;
    wr = [`${A} costs $${X} and ${B2} costs $${Y}`, `After ${Y} ${u}, they both cost $${X}`, `${B2} is cheaper for ${X} ${u}, then ${A}`];
  } else {
    right = `${X} adult tickets and ${Y} child tickets: both facts are true`;
    wr = [`${X} tickets cost $${Y} altogether`, `${Y} adult tickets and ${X} child tickets`, `An adult ticket costs $${X} and a child ticket $${Y}`];
  }
  return item({ cat:"sl-meaning", q:`The lines for this story cross at ${M(ptH(q.X, q.Y))}. What does that point mean?`, story:storyH(st) + letH(st), mc:mcOf(right, wr),
    why:why(`${LV("x")} is ${st.let[0]} and ${LV("y")} is ${st.let[1]}. The crossing point fits both facts: ${st.ans}.`) });
}
function wCheaper(lv){
  const q = wordQ(lv, ["plans"]); if(!q) return null;
  const st = q.st, X = qv(q.X), [A, B2] = plansNames(st), u = st.ax.x;
  const a = -qv(abc(q.e1).a), J = qv(abc(q.e1).c), b = -qv(abc(q.e2).a), K = qv(abc(q.e2).c);
  const after = Math.random() < .6, N = after ? X + rnd(2, 8) : rnd(1, X - 1);
  if(N <= 0) return null;
  const cA = J + a * N, cB = K + b * N, right = cA < cB ? A : B2;
  return item({ cat:"sl-meaning", q:`Which is cheaper for ${N} ${u}?`, story:storyH(st), mc:mcFixed([[A, right === A], [B2, right === B2], ["They cost the same", false]]),
    why:why(`${A}: $${J} + ${N} × $${a} = $${cA}. ${B2}: ${K ? `$${K} + ` : ""}${N} × $${b} = $${cB}. They cost the same at ${X} ${u}; ${after ? `after that, the one that costs less each ${u.replace(/s$/, "")} is cheaper` : "before that, the one with the smaller joining fee is cheaper"}: ${right}.`) });
}
/* write one fact as an equation (typed) */
function wWriteOne(lv, kinds){
  const q = wordQ(lv, kinds); if(!q) return null;
  const st = q.st, which = Math.random() < .5 ? 1 : 2, e = which === 1 ? q.e1 : q.e2, oe = which === 1 ? q.e2 : q.e1;
  const ex = wordQ(lv, [st.kind]);
  const it = item({ cat:"sl-write", q:`Write an equation for the ${which === 1 ? "first" : "second"} fact: <b>“${which === 1 ? st.s1 : st.s2}”</b>.`, story:storyH(st) + letH(st),
    lines:[`@F0@`], fields:[{ t:"eq2", target:e, other:oe }],
    why:why(`“${which === 1 ? st.s1 : st.s2}”: ${M(e2H(e))}.`) });
  return ex ? withModel(it, ex, "fact2", "work", { example:true, lock:true }) : it;
}
function wMistake(lv){
  const q = wordQ(lv, ["tickets", "coins", "ages"]); if(!q) return null;
  const st = q.st, who = pick(["Sam", "Ava", "Leo", "Mia", "Kai", "Zoe"]), A = abc(q.e1), C = abc(q.e2);
  let bad, right, whyT;
  if(st.kind === "tickets"){ bad = [q.e1, sF(1, 1, qv(C.c))]; right = "The second fact is about money: each number of tickets must be multiplied by its price"; whyT = `“${st.s2}” is a total in dollars: ${M(e2H(q.e2))}.`; }
  else if(st.kind === "coins"){ bad = [q.e1, sF(1, 1, qv(C.c))]; right = "The second fact is about value: the $2 coins are worth 2 each, so 2y"; whyT = `“${st.s2}”: ${M(e2H(q.e2))}.`; }
  else { const kk = qv(q.X) - qv(q.Y); bad = [yF(1, kk), q.e2]; right = `The first equation is the wrong way round: ${st.let[0].replace(/'s age/, "")} is the older one, so ${LV("x")} = ${LV("y")} + ${kk}`; whyT = `“${st.s1}”: ${M(e2H(q.e1))}.`; }
  const work = `<div class="stWork"><div class="who">${who} wrote:</div><div class="wkL">${M(e2H(bad[0]))}</div><div class="wkL">${M(e2H(bad[1]))}</div></div>`;
  return item({ cat:"sl-mistake", q:`What is wrong with ${who}'s equations?`, story:storyH(st) + letH(st), working:work,
    mc:mcOf(right, ["The letters should be a and b, not x and y", "The two equations should be added first", "Nothing: they match the story", st.kind === "tickets" ? "The first equation should be x − y" : "The first fact should use the prices"]),
    why:why(whyT) });
}
/* write both facts (typed) */
function wWriteBoth(lv, kinds){
  const q = wordQ(lv, kinds); if(!q) return null;
  const st = q.st;
  return item({ cat:"sl-write", q:`Write the two equations for this story.`, story:storyH(st) + letH(st),
    lines:[`<span class="eqLab">${TAG[1]}</span>@F0@`, `<span class="eqLab">${TAG[2]}</span>@F1@`], fields:[{ t:"eq2", either:[q.e1, q.e2] }, { t:"eq2", either:[q.e1, q.e2] }], both:true,
    why:why(`“${st.s1}” gives ${M(e2H(q.e1))}; “${st.s2}” gives ${M(e2H(q.e2))}.`) });
}
