/* Build a Million: the two boards, their goals, and the questions that are answered on them.
   Build it = paper on a mat (boards/paper.js). Say it = digit cards in houses (boards/digits.js). */
var BMB = (function(){
const { S2 } = BM, { fmt:f, words, half, R, one, mix } = PK, T = k => Math.pow(10, k), nb = h => `<span class="nb">${h}</span>`, N = v => nb(f(v)), B = h => `<b>${h}</b>`;
const nm = v => v >= 1e9 && v % 1e9 === 0 ? f(v / 1e9) + " billion" : v >= 1e6 && v % 1e6 === 0 ? f(v / 1e6) + " million" : f(v), cap = s => s[0].toUpperCase() + s.slice(1);
const SH = { 0:"little square", 1:"tiny strip", 2:"small square", 3:"short strip", 4:"sheet", 5:"long strip", 6:"square", 7:"strip", 8:"square" }, MATS = S2 ? [2, 4, 5] : [4, 6, 8, 9];
const made = b => cap(PB.parts(b.n())) + ".", cnt = b => b.pieces(), at = (E, n, u) => ({ E, n, u });

/* =============================================================== Build it: what the board says after each move */
function pmsg(type, b, e){
  const t = b.ten();
  if(type === "full") return b.isWhole() || b.v() >= T(b.E) ? "The mat is full." : b.room(e || b.size) ? "That is a lot of pieces. Join some tens first." : `There isn't room for another ${nm(T(b.size))}.`;
  if(type === "none") return b.v() ? `There are no pieces of ${N(T(e))} to take. You could cut a larger one.` : "There is nothing on the mat yet.";
  if(type === "join") return b.isWhole() ? `Ten lots of ${N(T(b.E - 1))} make <b>${nm(T(b.E))}</b>. The mat is full.` : `10 ${PB.NAME[e]}s make 1 ${PB.NAME[e + 1]}.`;
  if(type === "cut") return `1 ${PB.NAME[e]} is 10 ${PB.NAME[e - 1]}s.`;
  if(type === "step") return b.v() ? `That was the whole mat. Now it is one piece, ${nm(b.v())}.` : "";
  if(t >= 0) return `Ten pieces of ${N(T(t))}. What do they make?`;
  return "";
}
const MAT0 = S2 ? { sweet:4, mild:4, medium:4, spicy:5 } : { sweet:6, mild:6, medium:6, spicy:8 };
const isV = v => b => b.v() === v, only = (v, e) => b => b.v() === v && !(b.n()[e] > 0) && !b.isWhole(), pcs = (v, k) => b => b.v() === v && cnt(b) === k;
const kNear = (v, k) => b => b.v() === v ? `That makes ${nm(v)} with ${cnt(b)} piece${cnt(b) === 1 ? "" : "s"}. ${cnt(b) < k ? "Cut one to get more pieces." : "Join ten to get fewer pieces."}` : "";
const countIn = (e, d) => (b, t, x) => t === "join" || t === "cut" ? null : (t === (d > 0 ? "add" : "take") && x === e) ? true : `Use one piece of ${N(T(e))} each time.`;
const make = (v, o) => Object.assign({ q:`Make ${B(nb(nm(v)))}.`, want:isV(v), yes:b => `${nm(v)} is ${PB.parts(b.n())}.` }, o);
const join = (v, e) => ({ q:`Make ${B(nb(nm(v)))}, but don't use a ${B(nm(T(e)))} piece.`, want:only(v, e), near:b => b.v() === v ? "That is the right amount, with the piece you can't use." : "", yes:() => `Ten pieces of ${nm(T(e - 1))} are the same as one piece of ${nm(T(e))}.` });
const with_ = (v, k, o) => Object.assign({ q:`Make ${B(nb(nm(v)))} with exactly ${B(nb(k + " pieces"))}.`, want:pcs(v, k), near:kNear(v, k), yes:b => `${cap(PB.parts(b.n()))}: ${k} pieces.` }, o);
const fill = E => ({ q:`Fill the mat. What number is it?`, want:b => b.v() === T(E), cover:"wd", yes:() => `It is ${nm(T(E))}${E === 9 ? ", about the size of a 100 metre track with 8 lanes" : E === 6 ? ", and it covers 1 square metre" : ""}.` });
const between = (lo, hi, k) => ({ q:`Use ${B(nb(k + " pieces"))} to make a number between ${B(nb(f(lo)))} and ${B(nb(f(hi)))}.`, want:b => b.v() > lo && b.v() < hi && cnt(b) === k, near:b => b.v() > lo && b.v() < hi ? `That is ${cnt(b)} piece${cnt(b) === 1 ? "" : "s"}.` : "", yes:b => `${f(b.v())} is ${PB.parts(b.n())}. Can you find another way?` });
const less = (d, E) => ({ q:`Make ${B(nm(d))} less than ${B(nm(T(E)))}.`, want:isV(T(E) - d), yes:b => `${f(T(E) - d)} is ${PB.parts(b.n())}.` });
const PG = S2 ? {
  sweet:[make(3000), make(3400), join(1000, 3), fill(4)],
  mild:[make(2050), with_(2300, 5), with_(2300, 14), { q:"Count on in <b>hundreds</b>, one piece at a time. Get to 10 thousand.", start:at(4, { 3:9, 2:7 }, 2), count:countIn(2, 1), want:isV(10000), yes:() => `9900 and one more hundred is ${f(10000)}.` }],
  medium:[between(6000, 7000, 10), with_(10000, 19), { q:"Count back in <b>hundreds</b>, one piece at a time. Get to 4900.", start:at(4, { 3:5, 2:2 }, 2), count:countIn(2, -1), want:isV(4900), yes:() => "To take a hundred from 5000, you have to cut a thousand." }, make(34000, { start:at(5, {}) })],
  spicy:[with_(1000, 19, { start:at(4, {}) }), with_(50000, 14), less(1000, 5), fill(5)]
} : {
  sweet:[make(300000), make(340000), join(100000, 5), fill(6)],
  mild:[make(205000), with_(230000, 5), with_(230000, 14), { q:"Count on in <b>ten thousands</b>, one piece at a time. Get to 1 million.", start:at(6, { 5:9, 4:7 }, 4), count:countIn(4, 1), want:isV(1e6), yes:() => `${f(990000)} and one more ten thousand is 1 million.` }],
  medium:[between(600000, 700000, 10), with_(1e6, 19), { q:`Count back in <b>ten thousands</b>, one piece at a time. Get to ${N(490000)}.`, start:at(6, { 5:5, 4:2 }, 4), count:countIn(4, -1), want:isV(490000), yes:() => `To take ten thousand from ${f(500000)}, you have to cut a hundred thousand.` }, make(25e6, { start:at(8, {}) })],
  spicy:[with_(1e7, 19), less(1e6, 8), between(4e7, 5e7, 12), Object.assign(fill(9), { start:at(9, {}) })]
};
const build = BD.page({
  id:"build", name:"Build it", hello:"Pull the purple handle, or drag some paper onto the mat.", tag:"",
  make:(h, on) => PB.make(h, { on }), start:l => at(MAT0[l], {}), words:b => b.v() ? words(b.v()) : "zero", digits:b => N(b.v()), msg:pmsg, goals:PG,
  /* a full mat can become one piece of a larger one */
  extra:b => b.v() === T(b.E) && MATS.indexOf(b.E) < MATS.length - 1 ? ["Step back: a larger mat", x => x.to(MATS[MATS.indexOf(x.E) + 1])] : null,
  put:(b, v, k) => { if(k === "mat"){ b.load(at(+v, {})); return true; } const n = +String(v).replace(/[^\d]/g, ""); if(!n) return false; for(const E of [b.E].concat(MATS)){ const was = b.state(); b.load(at(E, {})); if(b.set(n)) return true; b.load(was); } return false; },
  sheet:b => `<h3>The mat holds</h3><div class="seg four">${MATS.map(E => `<button type="button" data-bput="${E}" data-bkind="mat" aria-pressed="${b.E === E}">${nm(T(E))}</button>`).join("")}</div>` + more(),
  print:b => `board=build&mat=${b.E}&n=${Object.entries(b.n()).filter(x => x[1]).map(x => x.join(".")).join("-")}`
});
const more = () => `<h3>Put a number on the board</h3><div class="putN"><input id="bdNum" type="text" inputmode="numeric" maxlength="13" aria-label="A number for the board"><button type="button" class="shB" data-bput="">Show it</button></div><p id="bdNumMsg" aria-live="polite"></p><a class="shB" id="bdPrint" target="_blank" rel="noopener" href="/worksheet-creators/stage-3/number/build-a-million.html?${S2 ? "stage=2&" : ""}level=${PK.S.level}&${PK.S.bd.print()}">Print this board</a><button type="button" class="shB" id="bdQr">On student devices <span>Code to scan</span></button><div id="bdQrBox" hidden></div>`;

/* =============================================================== Say it */
const H = S2 ? 2 : 3, NS = H * 3, top = T(NS), slots = v => { const t = v === null ? "" : String(v); return { s:Array(NS - t.length).fill(null).concat([...t].map(Number)) }; };
const full = l => l === "medium" || l === "spicy";
const dw = b => b.empty() ? "no number yet" : b.v() === null ? "an empty place needs a 0" : b.lead() ? "zeros in front are not needed" : (full(PK.S.level) ? words : half)(b.v());
function dmsg(type, b, x){
  if(type === "full") return x > 0 ? "There are no more houses for a larger number." : "That would be less than zero.";
  if(type === "step"){ const s = b.state(), i = s.sel, d = s.s[i]; return x > 0 && d === 0 ? `Ten ${DB.PLACE[NS - 1 - i]} make one more of the next place.` : x < 0 && d === 9 ? "One from the next place was needed." : ""; }
  if(type === "put" || type === "off"){ const g = b.gaps(); return g.length ? `${g.length === 1 ? "A place is" : g.length + " places are"} empty. What goes there?` : ""; }
  return "";
}
const say = (v, o) => Object.assign({ q:`Make ${B(nb(half(v)).replace(/class="nb"/, 'class=""'))}.`, want:b => b.v() === v, near:b => b.v() !== null && !b.lead() && String(b.v()).length >= String(v).length ? `That says ${half(b.v())}.` : "", yes:() => `${f(v)} says ${half(v)}.`, cover:"wd" }, o);
const dcount = (k, d) => (b, t, x) => t !== "step" ? "Press the place, then + or &minus;." : NS - 1 - b.sel() !== k ? `Press the ${DB.PLACE[k]} place.` : x === d ? true : d > 0 ? "Count on, not back." : "Count back, not on.";
const cardsOf = c => mix(c), every = (c, fn) => b => b.v() !== null && !b.lead() && b.left() === 0 && fn(b.v());
const bigOf = c => +c.slice().sort((a, b) => b - a).join(""), smallOf = c => { const a = c.slice().sort((x, y) => x - y), i = a.findIndex(x => x); return +[a[i], ...a.slice(0, i), ...a.slice(i + 1)].join(""); };
const useAll = (c, q, fn, yes, near) => ({ q:`<i>Use every card.</i> ${q}`, cards:c, want:every(c, fn), near:b => b.v() !== null && b.left() === 0 ? b.lead() ? "A number doesn't start with 0." : fn(b.v()) ? "" : near(b.v()) : "", yes });
const C1 = S2 ? [4, 0, 5, 0] : [3, 0, 4, 0, 5, 0, 8], sayHas = (v, w) => half(v).includes(w);
const DG = S2 ? {
  sweet:[say(5000), say(5300), say(5003), { q:"Count on in <b>thousands</b>. Get to 100 thousand.", start:{ s:[null, 9, 7, 0, 0, 0], sel:2 }, count:dcount(3, 1), want:b => b.v() === 100000, yes:() => "99 thousand and one more is 100 thousand." }],
  mild:[useAll(C1, "Make a number that says only <b>thousand</b> and two digits.".replace("says only <b>thousand</b> and two digits", "is between <b>5000</b> and <b>5100</b>"), v => v > 5000 && v < 5100, b => `${f(b.v())} says ${half(b.v())}. Is there another way?`, v => `${f(v)} is not between 5000 and 5100.`), useAll(C1, "Make the <b>largest</b> number.", v => v === bigOf(C1), b => `${f(b.v())}. The largest digits go in the largest places.`, v => `${f(v)} is not the largest.`), useAll(C1, "Make the <b>smallest</b> number.", v => v === smallOf(C1), b => `${f(b.v())}. A number doesn't start with 0.`, v => `${f(v)} is not the smallest.`), say(30040)],
  medium:[say(406020, { q:"Make <b>four hundred and six thousand and twenty</b>." }), { q:`Make a number where the <b>7</b> is worth ${B(nb(f(70000)))}.`, want:b => b.v() !== null && Math.floor(b.v() / 1e4) % 10 === 7, near:b => b.v() !== null && String(b.v()).includes("7") ? "Look at the place the 7 is in." : "", yes:b => `In ${f(b.v())}, the 7 is worth ${f(70000)}. Is there another way?` }, { q:"Count on in <b>hundreds</b>. Get to 40 thousand.", start:{ s:[null, 3, 9, 7, 0, 0], sel:3 }, count:dcount(2, 1), want:b => b.v() === 40000, yes:() => `${f(39900)} and one more hundred is ${f(40000)}.` }, useAll([6, 1, 0, 2, 0], "Get as close as you can to <b>20 thousand</b>.", v => v === 20016, () => `${f(20016)} is only 16 more.`, v => `${f(v)} is ${f(Math.abs(v - 20000))} away. Can you get closer?`)],
  spicy:[{ q:"Make the number that is <b>1 less than 100 thousand</b>.", want:b => b.v() === 99999, near:b => b.v() !== null && b.v() > 9999 ? `That says ${half(b.v())}.` : "", yes:() => `1 more than ${f(99999)} is ${f(100000)}.` }, { q:"<i>Zoe wants <b>60 thousand and 45</b>.</i> Put her number right.", start:{ s:[null, null, 6, 0, 4, 5] }, want:b => b.v() === 60045, near:b => b.v() !== null ? `That says ${half(b.v())}.` : "", yes:() => "Zeros hold the empty places." }, { q:"Make a <b>6-digit</b> number you can say in <b>three words</b>.", want:b => b.v() >= 1e5 && words(b.v()).split(/[ -]/).length === 3, near:b => b.v() >= 1e5 ? `"${cap(words(b.v()))}" is ${words(b.v()).split(/[ -]/).length} words.` : "", yes:b => `"${cap(words(b.v()))}". Is there another way?` }, { q:"Count back in <b>thousands</b>. Get to 98 thousand.", start:{ s:[1, 0, 1, 0, 0, 0], sel:2 }, count:dcount(3, -1), want:b => b.v() === 98000, yes:() => "99 thousand comes just before 100 thousand." }]
} : {
  sweet:[say(5e6), say(5300000), say(5000003), { q:"Count on in <b>millions</b>. Get to 100 million.", start:{ s:[null, 9, 7, 0, 0, 0, 0, 0, 0], sel:2 }, count:dcount(6, 1), want:b => b.v() === 1e8, yes:() => "99 million and one more is 100 million." }],
  mild:[useAll(C1, "Make a number with no <b>thousand</b> in its name.", v => !sayHas(v, "thousand"), b => `${f(b.v())} says ${half(b.v())}. Is there another way?`, v => `That says ${half(v)}.`), useAll(C1, "Make the <b>largest</b> number.", v => v === bigOf(C1), b => `${f(b.v())}. The largest digits go in the largest places.`, v => `${f(v)} is not the largest.`), useAll(C1, "Make the <b>smallest</b> number.", v => v === smallOf(C1), b => `${f(b.v())}. A number doesn't start with 0.`, v => `${f(v)} is not the smallest.`), say(302045008)],
  medium:[say(30406020, { q:"Make <b>thirty million, four hundred and six thousand and twenty</b>." }), { q:"Make a number where the <b>7</b> is worth <b>70 million</b>.", want:b => b.v() !== null && Math.floor(b.v() / 1e7) % 10 === 7, near:b => b.v() !== null && String(b.v()).includes("7") ? "Look at the place the 7 is in." : "", yes:b => `In ${f(b.v())}, the 7 is worth 70 million. Is there another way?` }, { q:"Count on in <b>ten thousands</b>. Get to 4 million.", start:{ s:[null, null, 3, 9, 7, 0, 0, 0, 0], sel:4 }, count:dcount(4, 1), want:b => b.v() === 4e6, yes:() => `${f(3990000)} and one more ten thousand is 4 million.` }, useAll([6, 0, 1, 0, 2, 0, 0], "Get as close as you can to <b>2 million</b>.", v => v === 2000016, () => `${f(2000016)} is only 16 more.`, v => `${f(v)} is ${f(Math.abs(v - 2e6))} away. Can you get closer?`)],
  spicy:[{ q:"Make the number that is <b>1 less than 1 million</b>.", want:b => b.v() === 999999, near:b => b.v() !== null && b.v() > 99999 ? `That says ${half(b.v())}.` : "", yes:() => `1 more than ${f(999999)} is 1 million.` }, { q:"<i>Zoe wants <b>6 million, 40 thousand and 5</b>.</i> Put her number right.", start:{ s:[null, null, null, 6, 4, 0, 0, 0, 5] }, want:b => b.v() === 6040005, near:b => b.v() !== null ? `That says ${half(b.v())}.` : "", yes:() => "Zeros hold the empty places." }, { q:"Make a <b>9-digit</b> number you can say in <b>three words</b>.", want:b => b.v() >= 1e8 && words(b.v()).split(/[ -]/).length === 3, near:b => b.v() >= 1e8 ? `"${cap(words(b.v()))}" is ${words(b.v()).split(/[ -]/).length} words.` : "", yes:b => `"${cap(words(b.v()))}". Is there another way?` }, { q:"Count back in <b>thousands</b>. Get to 998 thousand.", start:{ s:[null, null, 1, 0, 0, 1, 0, 0, 0], sel:5 }, count:dcount(3, -1), want:b => b.v() === 998000, yes:() => "999 thousand comes just before 1 million." }]
};
const sayB = BD.page({
  id:"say", name:"Say it", hello:"Drag cards into the houses to make a number.",
  make:(h, on) => DB.make(h, { H, on }), start:() => ({ s:Array(NS).fill(null) }), words:dw, digits:b => b.v() === null || b.lead() ? "&ndash;" : N(b.v()), msg:dmsg, goals:DG,
  put:(b, v) => { const n = String(v).replace(/[^\d]/g, ""); return n ? b.set(+n) : false; }, sheet:() => more(), print:b => `board=say&n=${b.v() || ""}`
});

/* =============================================================== questions answered on a board (the quiz) */
const ps = (E, n, u) => ({ E, n, u }), std = (E, v) => { const n = {}; PB.sizes(E).forEach(e => { n[e] = Math.floor(v / T(e)); v -= n[e] * T(e); }); return n; };
const paperQ = o => BD.ask(Object.assign({ cat:"pv-make", make:(h, on) => PB.make(h, { on }), digits:b => N(b.v()), msg:(t, b) => pmsg(t, b, b.size), empty:b => b.v() ? "" : "Put some paper on the mat first.", r:b => `That is ${PB.parts(b.n())}: ${N(b.v())}.` }, o));
const digitQ = o => BD.ask(Object.assign({ cat:"pv-write", lay:"wide", make:(h, on) => DB.make(h, { H, on }), start:{ s:Array(NS).fill(null) }, digits:b => b.v() === null || b.lead() ? "" : half(b.v()), msg:dmsg, empty:b => b.empty() ? "Put some cards in the houses first." : "", r:b => b.v() === null ? "There is an empty place in the middle. What goes there?" : b.lead() ? "A number doesn't start with 0." : `That says ${half(b.v())}.` }, o));
const Q = {
  paper(v, E, o){ return paperQ(Object.assign({ q:`Make ${B(nb(nm(v)))} with paper.`, start:ps(E, {}), want:b => b.v() === v, answer:ps(E, std(E, v)), yes:b => `${nm(v)} is ${PB.parts(b.n())}.` }, o)); },
  pieces(v, E, k, ans){ return paperQ({ cat:"pv-rename", q:`Make ${B(nb(nm(v)))} with exactly ${B(nb(k + " pieces"))}.`, start:ps(E, std(E, v)), want:b => b.v() === v && b.pieces() === k, answer:ps(E, ans), r:b => b.v() === v ? `That is ${nm(v)}, with ${b.pieces()} piece${b.pieces() === 1 ? "" : "s"}. ${b.pieces() < k ? "Cut one into ten." : "Join ten."}` : `That makes ${N(b.v())}.`, yes:b => `${cap(PB.parts(b.n()))}: ${k} pieces.` }); },
  fix(v, E, bad, who, said){ return paperQ({ cat:"pv-make", q:`<i>${who} wants ${B(nb(nm(v)))}.</i> Put the paper right.`, start:ps(E, bad), want:b => b.v() === v, answer:ps(E, std(E, v)), yes:b => `${nm(v)} is ${PB.parts(b.n())}.` }); },
  on(v, E, e, k, d){ const t = v + d * k * T(e); return paperQ({ cat:"pv-count", q:`<i>Here is ${B(N(v))}.</i> Count ${d > 0 ? "on" : "back"} ${B(k + " " + PB.NAME[e] + "s")}.`, start:ps(E, std(E, v), e), want:b => b.v() === t, answer:ps(E, std(E, t)), yes:() => Array.from({ length:k }, (x, i) => N(v + d * (i + 1) * T(e))).join(", ") + "." }); },
  cards(v, o){ return digitQ(Object.assign({ q:`Use the cards to make ${B(half(v))}.`, want:b => b.v() === v, answer:slots(v), yes:`${N(v)} says ${half(v)}.` }, o)); },
  kai(v, bad){ return digitQ({ q:`<i>Kai wants ${B(half(v))}.</i> Put the number right.`, start:slots(bad), want:b => b.v() === v, answer:slots(v), yes:"Zeros hold the empty places." }); },
  worth(a, k){ return digitQ({ cat:"pv-make", q:`Make any number where the ${B(a)} is worth ${B(nm(a * T(k)))}.`, want:b => b.v() !== null && !b.lead() && Math.floor(b.v() / T(k)) % 10 === a, r:b => b.v() === null ? "There is an empty place in the middle. What goes there?" : b.lead() ? "A number doesn't start with 0." : String(b.v()).includes(a) ? `In ${N(b.v())}, the ${a} is in another place.` : `There is no ${a} in ${N(b.v())}.`, answer:slots(a * T(k)), yes:b => `In ${N(b.v())}, the ${a} is worth ${nm(a * T(k))}.` }); }
};
return { boards:[build, sayB], PG, DG, Q, MATS, MAT0, half, nm, std };
})();
