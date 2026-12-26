/* =====================================================================
   THE CARD beside the picture: one thing to do at a time.
   ===================================================================== */
const LEVELS = { sweet:{ name:"Sweet", ico:"🍬" }, mild:{ name:"Mild", ico:"🍃" }, medium:{ name:"Medium", ico:"🌶️" }, spicy:{ name:"Spicy", ico:"🔥" } };
const ORDER = ["sweet", "mild", "medium", "spicy"];
const LV_D = {
  sweet:"Count people in the crowd. Whole numbers all the way.",
  mild:"Chances as fractions and percentages, with the crowd to help.",
  medium:"Two different chances, matching counters, and no crowd unless you ask for it.",
  spicy:"Two prizes, a rule to hit exactly, three spins, and some working backwards."
};
const per100 = L => L === "sweet" || L === "mild";
const ruleT = D => D.P.tg ? `Exactly ${B(`${D.P.tg[0]} in every ${D.P.tg[1]}`)} people must win` : per100(D.L) ? `Between ${B(D.P.rule[0])} and ${B(D.P.rule[1])} in every 100 people must win` : `Between ${B(D.P.rule[0] + "%")} and ${B(D.P.rule[1] + "%")} of people must win${D.s.small ? " the big prize" : ""}`;
const gameT = D => { const s = D.s; return s.kind === "throw" ? (s.small ? `Both in wins the big prize. Exactly one wins ${M(s.small)}.` : s.win === "one" ? "Get at least one ball in to win." : "Get both balls in to win.") : s.kind === "bag" ? `Take two counters${s.keep ? " and keep them" : ", putting the first one back"}. ${s.win === "match" ? "Two the same win." : s.win === "one" ? "At least one green wins." : "Two greens win."}` : s.kind === "spin3" ? "One spinner, three spins. At least one green wins." : s.win === "both" ? "Two spinners. Green on both wins." : "Two spinners. At least one green wins."; };
const seg3 = (name, opts, val, cls) => `<div class="segs ${cls || ""}" role="group" aria-label="${name}">${opts.map(o => `<button type="button" class="sg${String(o[0]) === String(val) ? " on" : ""}" data-act="${o[2]}" data-v="${o[0]}" aria-pressed="${String(o[0]) === String(val)}"${o[3] ? " disabled" : ""}>${o[1]}</button>`).join("")}</div>`;
const stepper = (lab, act, v, lo, hi, note, of) => `<div class="stp"${of ? ` role="group" aria-label="${of}"` : ""}><span class="stL">${lab}</span><span class="stB"><button type="button" data-act="${act}" data-v="-1" aria-label="${lab.replace(/<[^>]*>/g, "")}: one fewer"${v <= lo ? " disabled" : ""}>−</button><b aria-live="polite">${v}</b><button type="button" data-act="${act}" data-v="1" aria-label="${lab.replace(/<[^>]*>/g, "")}: one more"${v >= hi ? " disabled" : ""}>+</button></span>${note ? `<small>${note}</small>` : ""}</div>`;
const go = (t, act, o) => `<button type="button" class="big${o && o.quiet ? " quiet" : ""}" data-act="${act}"${o && o.off ? " disabled" : ""}${o && o.id ? ` id="${o.id}"` : ""}>${t}</button>`;
const headH = (t, sub) => `${D.free ? `<div class="cTop"><span class="cDay d${D.d}">Your own stall</span></div>` : ""}<h2>${t}</h2>${sub ? `<p class="cSub">${sub}</p>` : ""}`;

/* ---------------- the controls of the stall ---------------- */
function controls(){
  const s = D.s, P = D.P; let h = "";
  if(s.kind === "throw"){
    const two = P.two || D.free, m = p => lineOf(p).m, lab = p => D.L === "sweet" ? `${p} in every 10 go in` : `${p * 10}% go in`;
    const row = j => `<div class="ctl"><span class="ctL">${two ? (j ? "Second throw from" : "First throw from") : "People throw from"} <span class="ctN${j ? " o" : ""}">${lab(s.p[j])}</span></span>${seg3(two ? (j ? "Second throw" : "First throw") : "Where people throw from", LINES.map(l => [l.p, l.m + " m", two ? "line" + j : "lineB"]), s.p[j])}</div>`; h += row(0) + (two ? row(1) : "");
  } else if(s.kind === "bag"){
    const T = s.g + s.w, lo = P.T[0], hi = P.T[1]; if(lo !== hi) h += stepper("Counters in the bag", "bagT", T, lo, hi); h += stepper(`Green ones <i class="dot g"></i>`, "bagG", s.g, 1, T - 1, `${T - s.g} white`);
    if(D.free) h += `<div class="ctl"><span class="ctL">The first counter</span>${seg3("The first counter", [["1", "stays out", "keep"], ["0", "goes back", "keep"]], s.keep ? "1" : "0")}</div>`;
    h += `<p class="tipL">Tap a counter in the bag to change its colour.</p>`;
  } else {
    const A = s.kind === "spin3" ? ["a"] : ["a", "b"], Z = P.parts; A.forEach((k, i) => { const a = s[k], nm = A.length > 1 ? `Spinner ${i + 1}` : "The spinner"; h += `<div class="pair">${A.length > 1 || !Z ? `<span class="ctL">${nm}${Z ? "" : `: ${a.n} parts`}</span>` : ""}${Z ? stepper("parts", "part" + k, a.n, Z[0], Z[Z.length - 1], "", nm) : ""}${stepper(`green <i class="dot g"></i>`, "gr" + k, a.g, 1, a.n - 1, "", nm)}</div>`; });
    h += `<p class="tipL">Tap a part of a spinner to paint it.</p>`;
  }
  if(D.free){ h += `<div class="ctl"><span class="ctL">You win with</span>${seg3("You win with", s.kind === "throw" ? [["both", "both in", "win"], ["one", "at least one in", "win"]] : s.kind === "bag" ? [["both", "two greens", "win"], ["match", "two the same", "win"], ["one", "at least one green", "win"]] : [["both", "both green", "win"], ["one", "at least one green", "win"]], s.win)}</div>`; }
  if(P.prizes) h += `<div class="ctl"><span class="ctL">${s.small ? "The big prize" : "The prize"}${s.small ? ` <span class="ctN">and ${M(s.small)} for exactly one</span>` : ""}</span>${seg3("The prize", P.prizes.map(p => [p, M(p), "prize"]), s.prize)}</div>`;
  return `<div class="ctls">${h}</div>`;
}
const CALLS = [["-1", "Too few win"], ["0", "It fits"], ["1", "Too many win"]];

/* ---------------- a question ---------------- */
function inputH(q, m){
  const done = m.done, v = V.val == null ? "" : V.val, cls = done ? (m.ok ? " right" : "") : m.bad ? " wrong" : "";
  if(q.kind === "mc") return `<div class="mc" role="radiogroup">${q.opts.map(o => `<button type="button" role="radio" class="opt${V.pick === o[0] ? " on" : ""}${done && o[0] === q.ok ? " right" : ""}${(m.no || []).includes(o[0]) ? " wrong" : ""}" data-act="opt" data-v="${o[0]}" aria-checked="${V.pick === o[0]}"${done || (m.no || []).includes(o[0]) ? " disabled" : ""}>${o[1]}</button>`).join("")}</div>`;
  if(done && !m.ok) return `<div class="ansR"><span class="was">Answer</span><b class="ansV">${ansT(q)}</b></div>`;
  return `<div class="ansR">${q.kind === "money" ? `<span class="pre">$</span>` : ""}<input id="ans" class="ans${cls}" value="${esc(v)}" inputmode="${q.kind === "chance" ? "text" : "decimal"}" autocomplete="off" spellcheck="false" aria-label="Your answer" ${done ? "readonly" : ""}>${q.kind === "chance" ? `<span class="unit">fraction, decimal or %</span>` : q.unit ? `<span class="unit">${q.unit}</span>` : ""}</div>`;
}
function qH(id, title, sub){
  const q = V.q, m = D.marks[id] || {}; const fb = V.say ? `<div class="fb ${V.say.k}" role="status">${V.say.h}</div>` : "";
  const btn = m.done ? go(nextWord(), "next", { id:"goB" }) : `<div class="ckR">${go("Check", "check", { id:"goB" })}${m.tries ? `<button type="button" class="link" data-act="showme">Show me</button>` : ""}</div>`;
  return headH(title, sub) + `<div class="q"><p class="qT">${q.q}</p>${inputH(q, m)}${fb}${btn}</div>`;
}
const nextWord = () => "Next ▸";

const CARD = {
  build(){
    const s = D.s, tg = D.P.tg, m = D.marks.a || {}; const T = D.free ? "Build a stall" : DAYS[D.d].title;
    const kinds = D.free ? `<div class="ctl"><span class="ctL">The game</span>${seg3("The game", [["throw", "Two throws", "kind"], ["bag", "Two counters", "kind"], ["spin", "Two spinners", "kind"]], s.kind)}</div>` : "";
    let foot;
    if(D.free) foot = go("Test it ▸", "next", { id:"goB" });
    else if(tg) foot = (V.say ? `<div class="fb ${V.say.k}" role="status">${V.say.h}</div>` : "") + (m.done ? go("Set it up ▸", "next", { id:"goB" }) : `<div class="ckR">${go("Show the fair", "design", { id:"goB" })}${m.tries ? `<button type="button" class="link" data-act="showme">Show me</button>` : ""}</div>`);
    else foot = `<div class="callB"><p class="callQ">Make a call: does your stall fit the rule?</p>${seg3("Does it fit the rule?", CALLS.map(c => [c[0], c[1], "call"]), D.call, "calls")}</div>` + go("Set it up ▸", "next", { id:"goB", off:D.call == null });
    return headH(T, gameT(D)) + (D.free ? "" : `<div class="rule"><b>The fair’s rule</b> ${ruleT(D)}.</div>`) + kinds + controls() + foot;
  },
  try(){
    const n = D.hand || 0, all = D.log && !V.running; const last = V.last ? `<div class="lastG ${V.last.win ? "w" : V.last.small ? "s" : ""}">${V.last.win ? "Winner!" : V.last.small ? "A small prize" : "No prize this time"}</div>` : "";
    if(all) return headH("Your 100 test goes") + tallyH() + go("Next ▸", "next", { id:"goB" });
    if(V.running) return headH("97 more goes") + `<p class="cSub">Watch how many win as the goes add up.</p>` + go("Skip to the end", "skip", { quiet:true, id:"goB" });
    return headH("Try it yourself first", n < 3 ? `Have ${n ? "" : "at least "}${3 - n} ${n ? "more " : ""}go${3 - n === 1 ? "" : "es"} yourself. Then test it 100 times.` : "Now test it properly: 100 goes in all.") + last + `<div class="btns">${n < 3 ? go(n ? "Another go" : "Have a go", "go1", { id:"goB", off:!!V.goA }) : go(`${100 - n} more goes ▸`, "go97", { id:"goB", off:!!V.goA }) + go("Another go", "go1", { quiet:true, off:!!V.goA || n > 9 })}</div>`;
  },
  r(){ return qH("r", "What the test tells you"); },
  a(){ return qH("a", "Work it out"); },
  b(){ return qH("b", "Work it out"); },
  see(){ const c = chance(D.s); return headH("How it works out", `The chance of a win is ${B(isWhole(c.v * 10000) ? pctOf(c.v) : `${FR(c.n, c.d)} (${pctOf(c.v)})`)}. In your test, ${B(winT(D.s, D.T) + " of 100")} won.`) + go("Set a price ▸", "next", { id:"goB" }); },
  fit(){
    const f = fits(D.s, D.P), c = chance(D.s).v, t = per100(D.L) && isWhole(c * 100) ? `${vs(c * 100)} in every 100` : pctOf(c), first = D.fit0, called = D.call != null && !D.P.tg ? `You called “${CALLS.find(x => x[0] === D.call)[1]}”. ${+D.call === first ? "Good call." : first === 0 ? "It did fit." : first > 0 ? "Too many won." : "Too few won."}` : "";
    if(D.P.tg) return headH("The fair says yes") + `<div class="stamp ok">Fits the rule</div><p class="cSub">Exactly ${D.P.tg[0]} in every ${D.P.tg[1]} people win, about ${pctOf(c)}. In your test it was ${winT(D.s, D.T)} of 100. That is what luck does.</p>` + go("Next ▸", "next", { id:"goB" });
    return headH("Does it fit the rule?") + `<div class="rule"><b>The fair’s rule</b> ${ruleT(D)}.</div><div class="stamp ${f ? "no" : "ok"}">${t} win${D.s.small ? " the big prize" : ""}: ${f ? (f > 0 ? "too many" : "too few") : "it fits"}</div>` + (called && f === first ? `<p class="cSub">${called}</p>` : "") + (first !== 0 ? `<p class="cSub">${f ? "Change your stall until it fits." : "That works. You can still change it."}</p>` + controls() : "") + go("Next ▸", "next", { id:"goB", off:f !== 0 });
  },
  c(){ return qH("c", D.P.tg ? "Choose the prize" : "What does a go cost you?"); },
  price(){
    const w = goCost(D.s), ok = covers(D.s, D.price); return headH("Set your price", `One go costs you about ${B(M(w))} in prizes. 100 people will walk past. They have watched your stall, so they know about what a go is worth, and they will pay a little more for the fun. If it is too dear, they walk on.`) + priceCtl(D.price) + (ok ? `<p class="lineN good">Each go leaves about <b>${M(leaves(D))}</b> for the school.</p>` : `<p class="lineN bad">${leaves(D) > 0 ? `That leaves only ${M(leaves(D))} a go for the school. Charge a little more.` : `${w - D.price < .005 ? "That only pays for the prizes, with nothing left for the school." : `You would lose about <b>${M(w - D.price)}</b> on every go.`} Charge more than ${M(w)}.`}</p>`) + go("Use this price ▸", "next", { id:"goB", off:!ok });
  },
  p(){ return qH("p", "Predict the profit"); },
  open(){
    const t = V.day >= PASS, d = V.dayN || { n:0, wins:0, small:0, walk:0, take:0, paid:0 };
    return headH(t ? "Closed for the day" : "Open for the day") + `<table class="till"><tr><td>Played</td><td>${d.n}</td></tr><tr><td>Walked past</td><td>${d.walk}</td></tr><tr><td>Money taken</td><td>${M(d.take)}</td></tr><tr><td>${D.s.small ? `Prizes (${d.wins} big, ${d.small} small)` : `Prizes (${d.wins})`}</td><td>${MINUS}${M(d.paid)}</td></tr><tr class="tot"><td>Left for the school</td><td>${M(d.take - d.paid)}</td></tr></table>` + (t ? `<p class="cSub">${closeT()}</p>` + go("Look back ▸", "next", { id:"goB" }) : go("Skip to the end", "skipday", { quiet:true, id:"goB" }));
  },
  l(){ if(V.counting) return headH("1,000 days like this", `The same stall at ${M(D.price)} a go, 1,000 times over.`); return qH("l", "Was it luck?"); },
  look(){ const m = D.many; if(V.counting) return CARD.l(); return headH("1,000 days like this", `At ${M(D.price)} a go, the average day leaves ${B(M(Math.round(m.avg)))}. Today left ${B(M(D.today.profit))}.${m.loss ? ` The stall lost money on ${vs(m.loss)} of the 1,000 days.` : ""}`) + `<div class="btns">${go("Change the price", "toprice", { id:"goB" })}${go("Change the stall", "tobuild", { quiet:true })}${go("Another day", "again", { quiet:true })}</div>`; },
  better(){
    const T = D.tries, left = 3 - T.length, has = T.some(t => t.price === V.price), pk = V.keep; if(V.counting) return headH("Find a better price", `1,000 days at ${M(V.price)} a go…`);
    const rows = `<table class="till tries"><tr class="hd"><td>Price</td><td>People</td><td>Left from each</td><td>Average day</td></tr>${T.slice().sort((a, b) => a.price - b.price).map(t => `<tr><td>${M(t.price)}</td><td>${Math.round(t.play)}</td><td>${M(t.left)}</td><td>${M(Math.round(t.avg))}</td></tr>`).join("")}</table>`;
    if(left > 0) return headH("Find a better price", `${Math.round(D.tries[0].play)} of the 100 people played at ${M(D.tries[0].price)}. Cheaper: more people play, but each go leaves less. Try ${left === 2 ? "two more prices" : "one more price"}.`) + rows + priceCtl(V.price) + (covers(D.s, V.price) ? "" : `<p class="lineN bad">That leaves ${dayLeft(D.s, V.price) > 0 ? "almost " : ""}nothing for the school. A go costs you ${M(goCost(D.s))}.</p>`) + go(has ? "Choose a different price" : `Run 1,000 days at ${M(V.price)}`, "trial", { id:"goB", off:has || !covers(D.s, V.price) });
    return headH("Which price will you keep?", "The area of each green box is the money from an average day.") + rows + `<div class="ctl"><span class="ctL">Keep</span>${seg3("Keep which price", T.slice().sort((a, b) => a.price - b.price).map(t => [t.price, M(t.price), "keepP"]), pk == null ? "" : pk)}</div>` + go("Keep this price ▸", "keepit", { id:"goB", off:pk == null });
  },
  done(){
    const m = D.marks.d, st = D.stars, b = bestPrice(D.s, D.F), v = dayAvg(D.s, D.F, D.final), w = goCost(D.s), half = dayPlay(D.s, D.F, b.p);
    const say = st === 3 ? "That is as good as this stall can do, or very close." : st === 2 ? "A strong price. A little better is possible." : "This price makes money, but a better one makes a lot more.";
    return headH(`${DAYS[D.d].name} is done`) + `<div class="starR" aria-label="${st} out of 3 stars">${[1, 2, 3].map(i => `<span class="${i <= st ? "on" : ""}">★</span>`).join("")}</div><p class="tinL">${B(M(Math.round(v)))} goes in the tin.</p><p class="cSub">${say} The best price was ${B(M(b.p))}, when about ${half} of the 100 people play. The tin counts an average day, so a lucky day doesn’t help and an unlucky one doesn’t hurt.</p>${D.d === 0 ? `<p class="note">Each go leaves money for the school, so on average the players go home with less than they paid. Stalls, raffles and lotteries that raise money all work this way.</p>` : ""}` + go(D.d < 2 ? `Go to ${DAYS[D.d + 1].name} ▸` : "See how you went ▸", "nextday", { id:"goB" });
  }
};
const priceCtl = p => `<div class="price"><button type="button" class="pm" data-act="price" data-v="-0.5" aria-label="50 cents less"${p <= STEP ? " disabled" : ""}>−</button><div class="pV"><b>${M(p)}</b><small>a go</small></div><button type="button" class="pm" data-act="price" data-v="0.5" aria-label="50 cents more"${p >= topPrice(D.s) ? " disabled" : ""}>+</button><input id="prR" type="range" min="${STEP}" max="${topPrice(D.s)}" step="${STEP}" value="${p}" aria-label="Price of one go"></div>`;
function tallyH(){
  const s = D.s, w = winT(s, D.T), rows = s.kind === "spin3" ? [["At least one green", D.T.any, 1], ["No green", D.T.none, 0]] : LEAF.map(k => [cap(endName(s, k)), D.T[k], isWin(s, k)]); const mx = Math.max(...rows.map(r => r[1]), 1);
  return `<p class="tinL"><b>${w}</b> of your 100 goes won${s.small ? " the big prize" : ""}.</p><table class="tal">${rows.map(r => `<tr class="${r[2] ? "w" : ""}"><td>${r[0]}</td><td><i style="width:${(r[1] / mx * 100).toFixed(0)}%"></i></td><td>${r[1]}</td></tr>`).join("")}</table>`;
}
function closeT(){ const d = D.today, w = PASS - d.n; return d.n >= 95 ? `Nearly everyone played. Could you charge a little more?` : d.n >= 60 ? `${d.n} played and ${w} thought it was too dear.` : d.n >= 40 ? `About half of the people played. The rest thought it was too dear.` : d.n >= 1 ? `Only ${d.n} played. ${w} thought it was too dear.` : `Nobody played. ${M(D.price)} is too dear for everyone.`; }
