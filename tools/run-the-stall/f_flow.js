/* =====================================================================
   THE GAME: three days, one after the other. Q is everything that is kept (only in this browser tab, so a shared computer never mixes two students).
   ===================================================================== */
const KEY = "mmt.runTheStall.v1", IDS = ["r", "a", "b", "c", "p", "l", "d"], TOTAL = 21;
const SCR = ["build", "try", "r", "a", "b", "fit", "c", "price", "p", "open", "l", "better", "done"], SCR_F = ["build", "try", "see", "price", "open", "look"];
const PHASES = [["Build", ["build"]], ["Test", ["try", "r"]], ["Work it out", ["a", "b", "fit", "see"]], ["Price", ["c", "price", "p"]], ["Open", ["open"]], ["Look back", ["l", "look"]], ["Improve", ["better", "done"]]];
let Q = null, D = null, TWN = null;
const copy = o => JSON.parse(JSON.stringify(o));
function store(){ if(!Q || Q.free) return; try{ sessionStorage.setItem(KEY, JSON.stringify(Q)); } catch(e){} }
function newDay(L, d){
  const P = copy(PLAN[L][DAYS[d].id]); if(P.target){ const t = pick(TARGETS), c = pick(t[2]); P.tg = [t[0], t[1]]; P.cost = c[0]; P.pz = c[1]; delete P.prizes; }
  const s = Object.assign(copy(P.start), { prize:P.prizes ? P.prizes[0] : P.pz });
  return { L, d, P, s, F:pick(P.F), scr:"build", call:null, marks:{}, hand:0 };
}
const FREE_P = { throw:{ start:{ kind:"throw", p:[5, 5], win:"both" }, prizes:[10, 20, 30, 50], F:[6] }, bag:{ start:{ kind:"bag", g:3, w:2, keep:true, win:"both" }, prizes:[10, 20, 30, 50], F:[5], T:[2, 10] }, spin:{ start:{ kind:"spin", a:{ n:4, g:1 }, b:{ n:4, g:1 }, win:"one" }, prizes:[10, 20, 30, 50], F:[4], parts:[2, 3, 4, 5, 6, 7, 8, 9, 10] } };
function freeDay(kind){ const P = copy(FREE_P[kind]); return { L:"mild", d:{ throw:0, bag:1, spin:2 }[kind], P, s:Object.assign(copy(P.start), { prize:20 }), F:P.F[0], scr:"build", marks:{}, hand:0, free:true }; }
const scrs = () => D.free ? SCR_F : D.P.tg ? SCR.filter(x => x !== "a") : SCR;

/* ---------------- movement ---------------- */
function tween(ms, fn, done){
  stopT(); if(reduceMotion || window.__RTS_FAST__){ fn(1); if(done) done(); return; }
  const t0 = performance.now(), me = {}; TWN = me; const step = now => { if(TWN !== me) return; const t = clamp((now - t0) / ms, 0, 1); fn(t); if(t < 1) requestAnimationFrame(step); else { TWN = null; if(done) done(); } }; requestAnimationFrame(step);
}
function stopT(){ TWN = null; }

/* ---------------- drawing the screen ---------------- */
const crowdOK = () => crowdOf(D.s) > 0 && D.s.kind !== "spin3";
/* is the crowd on the tree?  Sweet and Mild: always. Medium: when it is asked for. Spicy: the tree itself is asked for */
const peopleOn = () => crowdOK() && (per100(D.L) || !!V.crowd);
const treeOn = () => D.L !== "spicy" || !!V.tree || V.ph2 || !!(D.marks[D.scr] || {}).done;
function pic(){
  const k = D.scr; V.hits = [];
  if(k === "build") return buildPic(D);
  if(k === "try"){ if(D.log) return testPic(D, D.log, V.running ? V.n : 100); return goPic(D, V.goA, V.goE || 0); }
  if(k === "r") return D.log ? testPic(D, D.log, 100) : factsPic(D);
  if(k === "a" || k === "b"){ const ph = (k === "b" ? 1 : 0) + ((D.marks[k] || {}).done ? 1 : 0); V.ph2 = ph >= 2; if(!treeOn()) return factsPic(D); if(k === "b" && D.P.tg) return treePic(Object.assign({}, D, { s:Object.assign({}, D.s, { keep:false }) }), ph, { what:true, e:2 }); return treePic(D, ph, { people:peopleOn(), e:V.e }); }
  if(k === "see") return treePic(D, 2, { people:peopleOn(), e:2, vis:{ n0:1, n1:1, br:1, br2:1, YY:1, YN:1, NY:1, NN:1, win:1 } });
  if(k === "fit"){ if(D.fit0 !== 0) return buildPic(D); return treePic(D, 2, { people:peopleOn(), e:2 }); }
  if(k === "c"){ const dn = (D.marks.c || {}).done; return costPic(D, dn ? (V.lev == null ? 1 : V.lev) : 0, { ask:!!D.P.tg && !dn }); }
  if(k === "price") return pricePic(D, D.price);
  if(k === "p") return pricePic(D, D.price, { hide:!(D.marks.p || {}).done });
  if(k === "open") return dayPic(D, V.day == null ? 0 : V.day);
  if(k === "l" || k === "look") return daysPic(D, { t:V.counting ? V.ct : 1 });
  if(k === "better"){ if(V.counting) return daysPic(Object.assign({}, D, { many:V.tr.many, today:{ profit:V.tr.many.avg } }), { t:V.ct, band:false, today:false }); return triesPic(D, D.tries, { pick:V.keep }); }
  const b = bestPrice(D.s, D.F), T = D.tries.map(t => t.price === b.p ? Object.assign({ best:true }, t) : t); if(!T.some(t => t.best)) T.push(Object.assign(tryOf(b.p), { best:true })); return triesPic(D, T, { pick:D.final });
}
const drawB = () => { if(D) draw(pic()); };
function paint(focus){
  const el = $("card"), was = document.activeElement && el.contains(document.activeElement) ? document.activeElement : null, id = was ? was.id : "", at = was && was.dataset.act ? [`[data-act="${was.dataset.act}"][data-v="${was.dataset.v || ""}"]`, `[data-act="${was.dataset.act}"]`] : [];
  el.innerHTML = CARD[D.scr](); wire(); tools(); drawB(); bars();
  if(focus === "ans" && $("ans")) $("ans").focus({ preventScroll:true }); else if(focus === "go" && $("goB")) $("goB").focus({ preventScroll:true }); else if(id && $(id)) $(id).focus({ preventScroll:true }); else { const b = at.map(q => el.querySelector(q + ":not(:disabled)")).find(Boolean); if(b) b.focus({ preventScroll:true }); }   /* the keyboard stays where it was */
}
/* help on the picture: the crowd (Medium), the tree (Spicy) */
function tools(){
  const k = D.scr, w = (k === "a" || k === "b") && !D.free, T = $("bTools"); let h = "";
  if(w && D.L === "medium" && crowdOK()) h = `<button type="button" class="tb" data-act="crowd" aria-pressed="${!!V.crowd}">${V.crowd ? "Hide the crowd" : "See it with a crowd"}</button>`;
  if(w && D.L === "spicy" && !(D.marks[k] || {}).done) h = `<button type="button" class="tb" data-act="tree" aria-pressed="${!!V.tree}">${V.tree ? "Hide the tree" : "Show me a tree"}</button>`;
  T.innerHTML = h; T.hidden = !h;
}
function bars(){
  const k = D.scr, at = PHASES.findIndex(p => p[1].includes(k)); $("dots").innerHTML = PHASES.filter(p => !D.free || p[0] !== "Improve").map((p, i) => `<li class="${i < at ? "was" : i === at ? "now" : ""}"${i === at ? ` aria-current="step"` : ""}><span>${p[0]}</span></li>`).join("");
  $("days").hidden = !!D.free; $("tin").hidden = !!D.free; $("days").innerHTML = DAYS.map((x, i) => { const z = Q.days[i], st = z && z.stars; return `<li class="d${i} ${i === Q.at ? "now" : st != null ? "was" : ""}"><b>${x.name}</b><span class="st" aria-label="${st == null ? "not finished" : st + " stars"}">${st == null ? "" : "★".repeat(st) + "☆".repeat(3 - st)}</span></li>`; }).join("");
  $("tinV").textContent = M(tinT()); const n = attempted(); $("progressFill").style.width = (Q.free ? 0 : n / TOTAL * 100) + "%";
}
const tinT = () => Q.days.reduce((a, z) => a + (z && z.stars != null ? dayAvg(z.s, z.F, z.final) : 0), 0);
const doneM = () => Q.days.flatMap(z => z ? IDS.map(i => z.marks[i]).filter(m => m && m.done) : []);
const attempted = () => Q ? doneM().length : 0, correct = () => doneM().filter(m => m.first).length;

/* ---------------- going from one thing to the next ---------------- */
function enter(k, quiet){
  stopT(); D.scr = k; Object.assign(V, { q:null, val:null, pick:null, say:null, goA:null, goE:0, running:false, last:null, day:null, dayN:null, counting:false, e:null, lev:null, crowd:false, tree:false, keep:null, log:null, hits:[] });
  if(ASK[k]){ V.q = askOf(k, D); if((D.marks[k] || {}).done && !D.marks[k].ok) V.say = null; }
  if(k === "build" && D.P.tg) V.q = designQ();
  if(k === "a" || k === "b" || k === "see"){
    const e1 = D.L === "sweet" && D.s.kind !== "spin" ? (k === "a" ? 0 : 1) : 1, dn = (D.marks[k] || {}).done; V.e = k === "see" ? 2 : dn && k === "b" ? 2 : k === "b" && D.L === "sweet" && D.s.kind === "spin" ? 2 : e1;
    if(!quiet && peopleOn() && !dn){ const from = k === "a" && e1 === 1 ? 0 : k === "b" && V.e > 0 && D.L === "sweet" ? V.e - 1 : V.e, to = V.e; if(from !== to){ V.e = from; paint("ans"); tween(1500, t => { V.e = lerp(from, to, t); drawB(); }); store(); return; } }
  }
  if(k === "price" && D.price == null) D.price = Math.max(STEP, Math.min(topPrice(D.s), Math.floor(goCost(D.s) * 2) / 2));
  if(k === "open"){ if(!D.today) runDay(); if(D.shown){ V.day = PASS; V.log = null; V.dayN = dayAt(PASS, D.today.log); V.log = D.today.log; } else { V.day = 0; V.log = D.today.log; V.dayN = dayAt(0, V.log); paint(); playDay(); store(); return; } }
  if((k === "l" || k === "look") && !D.seen){ V.counting = true; V.ct = 0; paint(); tween(1800, t => { V.ct = Math.max(.01, t); drawB(); }, () => { V.counting = false; D.seen = true; paint(); store(); }); return; }
  if(k === "better" && !D.tries){ D.tries = [tryOf(D.price, D.many)]; } if(k === "better") V.price = D.price;
  paint(k === "try" || !ASK[k] ? "go" : V.q && V.q.kind !== "mc" && !touch ? "ans" : ""); store();
}
const touch = typeof window !== "undefined" && window.matchMedia && window.matchMedia("(pointer: coarse)").matches;
function next(){
  const S0 = scrs(), k = D.scr; let i = S0.indexOf(k) + 1;
  if(k === "build"){ if(!D.free && D.call == null && !D.P.tg) return; D.fit0 = D.P.tg || D.free ? 0 : fits(D.s, D.P); D.log = null; D.T = null; D.hand = 0; }
  if(k === "fit" && fits(D.s, D.P) !== 0) return;
  if(k === "price"){ if(!covers(D.s, D.price)) return; D.today = null; D.many = null; D.seen = false; D.shown = false; D.tries = null; }
  enter(S0[Math.min(i, S0.length - 1)]); up();
}
function up(){ if(innerWidth <= 900) window.scrollTo({ top:Math.max(0, document.querySelector(".layout").offsetTop - 2), behavior:reduceMotion ? "auto" : "smooth" }); }

/* ---------------- trying it ---------------- */
function makeGo(){
  const s = D.s, g = goOnce(s), o = { r:g.r, win:g.win, small:g.small, e:g.e };
  if(s.kind === "bag"){ const it = [...Array(s.g + s.w).keys()], a = pick(it.filter(i => (i < s.g) === g.r[0])), b = pick(it.filter(i => (i < s.g) === g.r[1] && (!s.keep || i !== a))); o.pick = [a, b]; }
  if(s.kind === "spin" || s.kind === "spin3") o.turn = g.r.map((v, j) => { const a = s.kind === "spin3" || !j ? s.a : s.b, k = v ? rnd(0, a.g - 1) : rnd(a.g, a.n - 1); return 360 * (3 + j % 2) + (k + .16 + Math.random() * .68) / a.n * 360; });
  return o;
}
function oneGo(){ if(V.goA && V.goE < 1) return; const g = makeGo(); D.first = D.first || []; D.first.push({ r:g.r, win:g.win, small:g.small, e:g.e }); V.goA = g; V.goE = 0; V.last = null; paint(); tween(D.s.kind === "throw" ? 2100 : D.s.kind === "bag" ? 2000 : g.r.length * 1300, t => { V.goE = t; drawB(); }, () => { V.last = g; D.hand++; const keep = g; V.goA = null; paint("go"); V.goA = null; draw(goPic(D, keep, 1)); store(); }); }
function restGo(){
  const s = D.s; let L; for(let i = 0; i < 50; i++){ L = (D.first || []).slice(0, 100); while(L.length < 100){ const g = goOnce(s); L.push({ r:g.r, win:g.win, small:g.small, e:g.e }); } const t = L.slice(0, 10).filter(g => g.win).length * 10, w = L.filter(g => g.win).length; if(w && (D.d !== 1 || D.free || Math.abs(t - w) >= 10)) break; }
  D.log = L; D.T = L.reduce((t, g) => addT(t, g.e), emptyT(s)); D.ten = L.slice(0, 10).filter(g => g.win).length;
  const w = winT(s, D.T), fn = 25, up = w <= 60; D.friend = { n:fn, w:clamp(Math.round(fn * (w / 100 + (up ? .16 : -.16))), 1, fn - 1) };
  V.running = true; V.n = D.hand; paint("go"); tween(2600, t => { V.n = Math.round(lerp(D.hand, 100, t)); drawB(); }, () => { V.running = false; paint("go"); store(); });
}

/* ---------------- the day ---------------- */
function runDay(){ let r = null; for(let i = 0; i < 40; i++){ r = oneDay(D.s, D.F, D.price, Math.random, true); if(r.n || avgPlay(D.s, D.F, D.price) < 1) break; } r.log = r.log.map(g => g ? { r:g.r, win:g.win, small:g.small } : null); D.today = r; D.many = manyDays(D.s, D.F, D.price, 1000); D.many.avg = dayAvg(D.s, D.F, D.price); D.shown = false; D.seen = false; D.tries = null; }
function dayAt(n, L){ const d = { n:0, wins:0, small:0, walk:0, take:0, paid:0 }; for(let i = 0; i < n; i++){ const g = L[i]; if(!g){ d.walk++; continue; } d.n++; d.take += D.price; if(g.win){ d.wins++; d.paid += D.s.prize; } else if(g.small){ d.small++; d.paid += D.s.small; } } return d; }
function playDay(){ const T = 15000; tween(T, t => { V.day = t < .24 ? t / .24 * 5 : 5 + (PASS + 1.2 - 5) * Math.pow((t - .24) / .76, 1.35); const n = Math.min(PASS, Math.floor(V.day)); if(!V.dayN || n !== V.dn){ V.dn = n; V.dayN = dayAt(n, V.log); const c = $("card").querySelector(".till"); if(c){ const h = document.createElement("div"); h.innerHTML = CARD.open(); c.innerHTML = h.querySelector(".till").innerHTML; } } drawB(); }, endDay); }
function endDay(){ stopT(); V.day = PASS + 1.2; V.dayN = dayAt(PASS, V.log); D.shown = true; paint("go"); store(); }

/* ---------------- finding a better price ---------------- */
const tryOf = p => ({ price:p, play:dayPlay(D.s, D.F, p), left:dayLeft(D.s, p), avg:dayAvg(D.s, D.F, p) });
function trial(){ const p = V.price; if(D.tries.some(t => t.price === p) || !covers(D.s, p)) return; const m = manyDays(D.s, D.F, p, 1000); m.avg = dayAvg(D.s, D.F, p); V.tr = { many:m }; V.counting = true; V.ct = 0; paint(); tween(1500, t => { V.ct = Math.max(.01, t); drawB(); }, () => { V.counting = false; D.tries.push(tryOf(p)); paint(D.tries.length < 3 ? "" : "go"); store(); }); }
function keepIt(){ if(V.keep == null) return; D.final = V.keep; D.stars = starsOf(D.s, D.F, D.final); const ok = D.stars >= 2; D.marks.d = { skill:"rs-better", tries:1, first:ok, ok, done:true }; if(D.stars === 3) confetti(.8); enter("done"); up(); }

/* ---------------- marking ---------------- */
const setM = (id, skill, ok, fin) => { const m = D.marks[id] || (D.marks[id] = { skill, tries:0 }); if(m.tries === 0) m.first = ok; m.tries++; m.ok = ok; m.bad = !ok; if(ok || m.tries >= 2 || fin) m.done = true; return m; };
const GOOD = ["Yes.", "That’s right.", "Correct."];
function after(m, id){ store(); tick(); if(m.done && id === "c"){ V.lev = 0; paint("go"); tween(1700, t => { V.lev = t; drawB(); }); return; } if(m.done && id === "b" && peopleOn()){ const f = V.e; paint("go"); tween(1300, t => { V.e = lerp(f, 2, t); drawB(); }); return; } if(m.done && id === "a" && D.L === "sweet" && D.s.kind !== "spin"){ paint("go"); return; } paint(m.done ? "go" : "ans"); if(!m.done && $("ans")) $("ans").select(); }
function check(){
  const id = D.scr, q = V.q, m0 = D.marks[id]; if(m0 && m0.done) return; let a;
  if(q.kind === "mc"){ if(!V.pick) return nudge("Choose one first."); a = V.pick; } else { V.val = $("ans").value; a = readAns(q, V.val); if(a.err) return nudge(a.err); }
  const r = markAns(q, a), m = setM(id, q.skill, r.ok); if(q.kind === "mc" && !r.ok) m.no = (m.no || []).concat(a);
  if(q.kind === "mc" && !r.ok && q.opts.length - m.no.length <= 1) m.done = true;
  if(r.ok){ V.say = { k:"good", h:`<b>${pick(GOOD)}</b> ${q.why}` }; if(m.first) confetti(.35); } else if(m.done) V.say = { k:"bad", h:`${r.say ? r.say + " " : ""}<span class="wy">${q.why}</span>` }; else V.say = { k:"bad", h:`<b>Not yet.</b> ${r.say || (q.kind === "mc" ? "" : r.over ? "That is too many." : "That is not enough.").replace("too many", q.kind === "num" ? "too many" : "too big").replace("not enough", q.kind === "num" ? "not enough" : "too small")} Try once more.` };
  if(q.kind === "mc") V.pick = m.done ? q.ok : null; after(m, id);
}
function showMe(){ const id = D.scr === "build" ? "a" : D.scr, q = V.q, m = setM(id, q.skill, false, true); m.ok = false; if(id === "a" && D.scr === "build"){ solveDesign(); V.say = { k:"bad", h:q.why() }; paint("go"); store(); return; } V.say = { k:"bad", h:`<span class="wy">${q.why}</span>` }; if(q.kind === "mc") V.pick = q.ok; after(m, id); }
function nudge(t){ V.say = { k:"nudge", h:t }; paint("ans"); }
/* Spicy Saturday: the stall itself is the answer */
function designQ(){ return { id:"a", skill:"rs-design", kind:"design", why:() => { const s = D.s, T = s.g + s.w, c = chance(s); return `${s.g} green and ${s.w} white: ${FR(s.g, T)} × ${FR(s.g - 1, T - 1)} = ${FR(c.n, c.d)}.`; } }; }
function solveDesign(){ const A = allStalls(Object.assign({}, D.P, { prizes:[D.s.prize] })).filter(s => fits(s, D.P) === 0); if(A.length) Object.assign(D.s, { g:A[0].g, w:A[0].w }); }
function design(){
  const f = fits(D.s, D.P), m = setM("a", "rs-design", f === 0), s = D.s, T = s.g + s.w, c = chance(s);
  if(f === 0){ V.say = { k:"good", h:`<b>${pick(GOOD)}</b> ${V.q.why()}` }; if(m.first) confetti(.35); } else if(m.done){ solveDesign(); V.say = { k:"bad", h:`This one fits. ${V.q.why()}` }; } else V.say = { k:"bad", h:`<b>Not yet.</b> With ${s.g} green and ${s.w} white, ${c.n === 0 ? "nobody can win" : `${FR(c.n, c.d)} win`}: too ${f < 0 ? "few" : "many"}. Change the bag and try once more.` };
  paint("go"); store(); tick();
}
const tick = () => { if(window.MMTSubmit && window.MMTSubmit.refresh) window.MMTSubmit.refresh(); bars(); };

/* ---------------- what the buttons do ---------------- */
function changed(){ if(D.scr === "fit") return paint(); if(D.scr === "build"){ if(D.marks.a && !D.marks.a.done) V.say = null; paint(); } }
const lockB = () => D.scr === "build" && D.marks.a && D.marks.a.done;
function setGreen(k, g){ const s = D.s; if(k === "bag"){ const T = s.g + s.w; s.g = clamp(g, 1, T - 1); s.w = T - s.g; } else { s[k].g = clamp(g, 1, s[k].n - 1); } }
const nextPart = (P, n, d) => P[clamp(P.indexOf(n) + d, 0, P.length - 1)];
const ACT = {
  next, check, showme:showMe, design,
  call:v => { D.call = v; paint(); },
  opt:v => { V.pick = v; V.say = null; paint(); },
  prize:v => { D.s.prize = +v; changed(); }, kind:v => { const p = freeDay(v); Object.assign(D, p); D.price = null; paint(); }, win:v => { D.s.win = v; changed(); }, keep:v => { D.s.keep = v === "1"; changed(); },
  lineB:v => { D.s.p = [+v, +v]; changed(); }, line0:v => { D.s.p[0] = +v; V.sel = 0; changed(); }, line1:v => { D.s.p[1] = +v; V.sel = 1; changed(); },
  bagT:v => { const s = D.s, T = clamp(s.g + s.w + +v, D.P.T[0], D.P.T[1]); if(+v > 0) s.w = T - s.g; else { if(s.w > 1) s.w = T - s.g; else { s.g = T - s.w; } } changed(); }, bagG:v => { setGreen("bag", D.s.g + +v); changed(); },
  parta:v => partN("a", +v), partb:v => partN("b", +v), gra:v => { setGreen("a", D.s.a.g + +v); changed(); }, grb:v => { setGreen("b", D.s.b.g + +v); changed(); },
  go1:oneGo, go97:restGo, skip:() => { stopT(); V.running = false; paint("go"); store(); }, skipday:endDay,
  price:v => setPrice((D.scr === "better" ? V.price : D.price) + +v), trial, keepP:v => { V.keep = +v; paint(); }, keepit:keepIt,
  crowd:() => { V.crowd = !V.crowd; if(V.crowd && !D.usedC){ D.usedC = 1; Q.help = (Q.help || 0) + 1; } stopT(); V.e = V.ph2 ? 2 : 1; tools(); drawB(); store(); },
  tree:() => { V.tree = !V.tree; if(V.tree && !D.usedC){ D.usedC = 1; Q.help = (Q.help || 0) + 1; } tools(); drawB(); store(); },
  toprice:() => enter("price"), tobuild:() => { D.price = null; enter("build"); }, again:() => { runDay(); enter("open"); },
  nextday:() => { if(D.d < 2){ Q.at++; Q.days[Q.at] = D = newDay(Q.level, Q.at); enter("build"); up(); store(); } else finish(); }
};
function partN(k, d){ const s = D.s, Z = D.P.parts; if(!Z) return; s[k].n = nextPart(Z, s[k].n, d); s[k].g = Math.min(s[k].g, s[k].n - 1); changed(); }
function setPrice(p){ p = clamp(Math.round(p * 2) / 2, STEP, topPrice(D.s)); if(D.scr === "better") V.price = p; else D.price = p; const r = $("prR"), hold = r && document.activeElement === r; paint(); if(hold) $("prR").focus({ preventScroll:true }); }
function act(name, v){ if(lockB() && !["next", "showme"].includes(name)) return; const f = ACT[name]; if(f) f(v); }
function wire(){ const r = $("prR"); if(r) r.addEventListener("input", () => { const p = +r.value; if(D.scr === "better") V.price = p; else D.price = p; livePrice(); }); if(r) r.addEventListener("change", () => setPrice(+r.value)); const a = $("ans"); if(a){ a.addEventListener("input", () => { V.val = a.value; }); a.addEventListener("focus", () => { V.box = a; if(Calc) Calc.paint(); }); if(!a.readOnly) V.box = a; } if(Calc) Calc.paint(); }
/* while the slider moves, only the words change, so the slider is never taken from under the finger */
function livePrice(){ const h = document.createElement("div"); h.innerHTML = CARD[D.scr](); [".pV", ".lineN", "#goB"].forEach(q => { const a = $("card").querySelector(q), b = h.querySelector(q); if(a && b) a.replaceWith(b); else if(b && !a) $("goB").before(b); else if(a && !b) a.remove(); }); h.querySelectorAll(".pm").forEach((b, i) => { $("card").querySelectorAll(".pm")[i].disabled = b.disabled; }); if(D.scr === "price") drawB(); }

/* the picture answers to a finger too */
function hitAt(e){ const r = $("board").getBoundingClientRect(), x = (e.clientX - r.left) * G.W / r.width, y = (e.clientY - r.top) * G.H / r.height; for(let i = V.hits.length - 1; i >= 0; i--){ const h = V.hits[i]; if(h.r ? Math.hypot(x - h.cx, y - h.cy) <= h.r : x >= h.x && x <= h.x + h.w && y >= h.y && y <= h.y + h.h) return { h, x, y }; } return null; }
const canBuild = () => D && (D.scr === "build" && !lockB() || D.scr === "fit" && D.fit0 !== 0);
let drag = null;
function lineTo(p, j){ const s = D.s, two = D.P.two || D.free; if(!two){ if(s.p[0] !== p){ s.p = [p, p]; changed(); } } else if(s.p[j] !== p){ s.p[j] = p; changed(); } }
function boardDown(e){
  if(!D) return; if(D.scr === "try" && !D.log && !V.running && !V.goA && (D.hand || 0) < 10){ oneGo(); return; } if(!canBuild()) return; const z = hitAt(e); if(!z) return; e.preventDefault(); const id = z.h.id, s = D.s;
  if(id.startsWith("line")){ const p = +id.slice(5), two = D.P.two || D.free; let j = 0; if(two){ const a = s.p.indexOf(p); j = a >= 0 && s.p[0] !== s.p[1] ? a : z.y > throwG().py + throwG().ph * .3 ? V.sel || 0 : Math.abs(lineOf(s.p[0]).m - lineOf(p).m) <= Math.abs(lineOf(s.p[1]).m - lineOf(p).m) ? 0 : 1; } drag = { j }; V.sel = j; try{ $("board").setPointerCapture(e.pointerId); } catch(x){} lineTo(p, j); }
  else if(id.startsWith("flip")){ const i = +id.slice(5), T = s.g + s.w; setGreen("bag", s.g + (i < s.g ? -1 : 1)); if(s.g + s.w === T) changed(); }
  else if(id.startsWith("paint")){ const k = +id.slice(6) ? "b" : "a", a = s[k], an = (Math.atan2(z.y - z.h.cy, z.x - z.h.cx) * 180 / Math.PI + 90 + 360) % 360, i = Math.min(a.n - 1, Math.floor(an / 360 * a.n)); setGreen(k, i < a.g ? (i === a.g - 1 ? a.g - 1 : i + 1) : i + 1); changed(); }
}
function boardMove(e){ if(drag){ const g = throwG(), r = $("board").getBoundingClientRect(), x = (e.clientX - r.left) * G.W / r.width; let b = LINES[0]; LINES.forEach(l => { if(Math.abs(g.X(l.m) - x) < Math.abs(g.X(b.m) - x)) b = l; }); lineTo(b.p, drag.j); return; } $("board").style.cursor = canBuild() && hitAt(e) || D && D.scr === "try" && !D.log && !V.goA ? "pointer" : ""; }
