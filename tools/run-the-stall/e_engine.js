/* =====================================================================
   RUN THE STALL: the maths. No page is needed (tests/ runs it in Node).
   A stall:
     { kind:"throw", p:[tenths, tenths], win:"both", small }        two throws at a hoop; the line decides the chance
     { kind:"bag", g, w, keep, win:"both" | "match" }                two counters, g green and w white
     { kind:"spin", a:{ n, g }, b:{ n, g }, win:"one" | "both" }     two spinners, n equal parts, g of them green
     { kind:"spin3", a:{ n, g }, win:"one" }                         one spinner, three spins
     and prize (dollars), small (dollars, for exactly one; only two throws)
   A chance is an exact fraction, rat(n, d).
   ===================================================================== */
const LINES = [{ m:2, p:6 }, { m:3, p:5 }, { m:4, p:4 }, { m:5, p:3 }, { m:6, p:2 }];
const qx = (a, b) => rat(a.n * b.n, a.d * b.d), qp = (a, b) => rat(a.n * b.d + b.n * a.d, a.d * b.d), qn = a => rat(a.d - a.n, a.d), Q0 = rat(0, 1);
const lcm = (a, b) => a / gcd(a, b) * b;
/* the two chances: the first go, and the second after a yes and after a no */
function stagesOf(s){
  if(s.kind === "throw"){ const a = rat(s.p[0], 10), b = rat(s.p[1], 10); return { p1:a, y:b, n:b }; }
  if(s.kind === "bag"){ const T = s.g + s.w, a = rat(s.g, T); return s.keep ? { p1:a, y:rat(s.g - 1, T - 1), n:rat(s.g, T - 1) } : { p1:a, y:a, n:a }; }
  if(s.kind === "spin3"){ const a = rat(s.a.g, s.a.n); return { p1:a, y:a, n:a }; }
  const a = rat(s.a.g, s.a.n), b = rat(s.b.g, s.b.n); return { p1:a, y:b, n:b };
}
/* YY, YN, NY, NN: a first letter for the first go. Three spins only keep how many greens there were */
function ends(s){
  const z = stagesOf(s);
  if(s.kind === "spin3"){ const p = z.p1, q = qn(p); return { none:qx(q, qx(q, q)), any:qn(qx(q, qx(q, q))) }; }
  return { YY:qx(z.p1, z.y), YN:qx(z.p1, qn(z.y)), NY:qx(qn(z.p1), z.n), NN:qx(qn(z.p1), qn(z.n)) };
}
const WINS = { both:["YY"], match:["YY", "NN"], one:["YY", "YN", "NY"] };
const isWin = (s, e) => s.kind === "spin3" ? e !== "none" : WINS[s.win].includes(e);
/* the chance of the (big) prize */
function chance(s){ const E = ends(s); return s.kind === "spin3" ? E.any : WINS[s.win].reduce((t, k) => qp(t, E[k]), Q0); }
const chanceOne = s => { const E = ends(s); return qp(E.YN, E.NY); };
/* what one go costs in prizes, on average */
const goCost = s => { const c = chance(s).v * s.prize + (s.small ? chanceOne(s).v * s.small : 0); return Math.round(c * 1e6) / 1e6; };
/* a crowd that splits into whole people everywhere, as near to 100 as it can be and never more than 120 (three spins have no crowd picture) */
function crowdOf(s){
  if(s.kind === "spin3") return 0;
  const z = stagesOf(s), E = ends(s); let L = z.p1.d; Object.values(E).forEach(q => { L = lcm(L, q.d); });
  if(L > 120) return 0; const far = k => Math.abs(k - 100) + (k % 10 ? 12 : 0);
  let best = L; for(let k = L; k <= 120; k += L) if(far(k) < far(best)) best = k; return best;
}

/* ---------------- one real go ---------------- */
function goOnce(s, r){
  r = r || Math.random; const z = stagesOf(s);
  if(s.kind === "spin3"){ const g = [r() < z.p1.v, r() < z.p1.v, r() < z.p1.v]; return { r:g, e:g.some(x => x) ? "any" : "none", win:g.some(x => x) }; }
  const a = r() < z.p1.v, b = r() < (a ? z.y.v : z.n.v), e = (a ? "Y" : "N") + (b ? "Y" : "N"); return { r:[a, b], e, win:isWin(s, e), small:!!s.small && a !== b };
}
const emptyT = s => s.kind === "spin3" ? { none:0, any:0 } : { YY:0, YN:0, NY:0, NN:0 };
const addT = (t, e) => { t[e]++; return t; };
const sumT = t => Object.values(t).reduce((a, x) => a + x, 0);
const winT = (s, t) => Object.keys(t).reduce((a, k) => a + (isWin(s, k) ? t[k] : 0), 0);

/* ---------------- the customers ----------------
   100 people walk past. They have watched the stall, so they know about what a go is worth (goCost). Each of them would pay that and a bit more
   for the fun: the extra is anything from $0 to $F, evenly spread. So everyone plays at goCost or less, half of them at goCost + F/2, nobody at goCost + F.
   Nobody pays more than the prize is worth (funOf). */
const PASS = 100, STEP = .5;
const funOf = (s, F) => Math.min(F, s.prize - goCost(s));
const playShare = (s, F, price) => Math.max(0, Math.min(1, 1 - (price - goCost(s)) / funOf(s, F)));
const avgPlay = (s, F, price) => PASS * playShare(s, F, price);
const avgProfit = (s, F, price) => avgPlay(s, F, price) * (price - goCost(s));
const topPrice = s => Math.min(s.prize - STEP, 25);
const prices = s => { const a = []; for(let p = STEP; p <= topPrice(s) + 1e-9; p += STEP) a.push(Math.round(p * 100) / 100); return a; };
/* the average day as the page writes it: whole people × what each go leaves, so a student can check it by multiplying */
const dayPlay = (s, F, price) => Math.round(avgPlay(s, F, price)), dayLeft = (s, price) => Math.round((price - Math.round(goCost(s) * 100) / 100) * 100) / 100, dayAvg = (s, F, price) => Math.round(dayPlay(s, F, price) * dayLeft(s, price));
const bestPrice = (s, F) => prices(s).reduce((b, p) => { const v = dayAvg(s, F, p); return v > b.v + 1e-9 ? { p, v } : b; }, { p:STEP, v:-1e9 });
/* a price that covers the prizes on average and leaves at least 20 cents a go */
const covers = (s, price) => dayLeft(s, price) >= .2 - 1e-9;
function oneDay(s, F, price, r, log){
  r = r || Math.random; const w = goCost(s), f = funOf(s, F); let n = 0, wins = 0, small = 0; const L = log ? [] : null;
  for(let i = 0; i < PASS; i++){ if(price > w + r() * f + 1e-9){ if(L) L.push(null); continue; } n++; const g = goOnce(s, r); if(g.win) wins++; else if(g.small) small++; if(L) L.push(g); }
  const take = n * price, paid = wins * s.prize + small * (s.small || 0); return { n, wins, small, take, paid, profit:Math.round((take - paid) * 100) / 100, log:L };
}
function manyDays(s, F, price, N, r){
  const P = [], K = []; for(let i = 0; i < N; i++){ const d = oneDay(s, F, price, r); P.push(d.profit); K.push(d.n); }
  const so = P.slice().sort((a, b) => a - b), at = q => so[Math.min(N - 1, Math.max(0, Math.round(q * (N - 1))))];
  return { P, avg:P.reduce((a, x) => a + x, 0) / N, play:K.reduce((a, x) => a + x, 0) / N, lo:at(.1), hi:at(.9), loss:P.filter(x => x < 0).length };
}
const starsOf = (s, F, price) => { const b = bestPrice(s, F).v, v = dayAvg(s, F, price); return v <= 0 ? 0 : v >= .95 * b - 1e-9 ? 3 : v >= .8 * b - 1e-9 ? 2 : 1; };

/* ---------------- the three days, at four levels ----------------
   rule: out of every 100 people, between lo and hi must win (the big prize) · F: how much extra the keenest customer would pay */
const DAYS = [
  { id:"fri", name:"Friday", title:"Two Throws", kind:"throw" },
  { id:"sat", name:"Saturday", title:"Two Counters", kind:"bag" },
  { id:"sun", name:"Sunday", title:"Second Chance", kind:"spin" }
];
const TARGETS = [[3, 10, [[3, 10], [6, 20]]], [1, 3, [[4, 12], [5, 15]]], [2, 5, [[4, 10], [6, 15]]], [1, 5, [[3, 15], [2, 10], [4, 20]]], [2, 7, [[4, 14], [6, 21]]]];   /* [chance n, d, [[a go costs, prize], …]] */
const PLAN = {
  sweet:{
    fri:{ start:{ kind:"throw", p:[6, 6], win:"both" }, rule:[10, 30], prizes:[20, 30, 50], F:[5, 6, 7] },
    sat:{ start:{ kind:"bag", g:2, w:3, keep:true, win:"both" }, rule:[20, 40], prizes:[10, 15, 20], F:[4, 5, 6], T:[5, 5] },
    sun:{ start:{ kind:"spin", a:{ n:5, g:1 }, b:{ n:4, g:1 }, win:"one" }, rule:[55, 75], prizes:[10, 15, 20], F:[2.5, 3], parts:null }
  },
  mild:{
    fri:{ start:{ kind:"throw", p:[6, 6], win:"both" }, rule:[10, 30], prizes:[20, 30, 50], F:[5, 6, 7] },
    sat:{ start:{ kind:"bag", g:2, w:4, keep:true, win:"both" }, rule:[20, 40], prizes:[10, 15, 20], F:[4, 5, 6], T:[4, 6] },
    sun:{ start:{ kind:"spin", a:{ n:4, g:1 }, b:{ n:5, g:1 }, win:"one" }, rule:[55, 75], prizes:[10, 15, 20], F:[2.5, 3], parts:[2, 4, 5, 10] }
  },
  medium:{
    fri:{ start:{ kind:"throw", p:[6, 5], win:"both" }, two:true, rule:[10, 25], prizes:[20, 30, 50], F:[5, 6, 7] },
    sat:{ start:{ kind:"bag", g:1, w:4, keep:true, win:"match" }, rule:[40, 50], prizes:[10, 15, 20], F:[3, 4, 5], T:[4, 10] },
    sun:{ start:{ kind:"spin", a:{ n:6, g:1 }, b:{ n:8, g:2 }, win:"one" }, rule:[55, 75], prizes:[10, 15, 20], F:[2.5, 3], parts:[3, 4, 5, 6, 7, 8] }
  },
  spicy:{
    fri:{ start:{ kind:"throw", p:[6, 5], win:"both", small:5 }, two:true, rule:[10, 25], prizes:[20, 30, 50], F:[5, 6, 7] },
    sat:{ start:{ kind:"bag", g:2, w:2, keep:true, win:"both" }, target:true, F:[4, 5], T:[3, 10] },
    sun:{ start:{ kind:"spin3", a:{ n:6, g:1 }, win:"one" }, rule:[60, 75], prizes:[10, 15, 20], F:[2.5, 3], parts:[3, 4, 5, 6, 7, 8, 9, 10] }
  }
};
/* does the stall fit the day's rule?  −1 too few win, 0 it fits, 1 too many */
function fits(s, P){ const c = chance(s); if(P.tg){ const t = rat(P.tg[0], P.tg[1]), d = c.n * t.d - t.n * c.d; return d === 0 ? 0 : d < 0 ? -1 : 1; } const v = c.v * 100; return v < P.rule[0] - 1e-9 ? -1 : v > P.rule[1] + 1e-9 ? 1 : 0; }
/* every stall the controls can make on a day (the tests use it, and it proves each rule can be met) */
function allStalls(P){
  const s = P.start, out = [], pz = P.prizes || [10], add = o => pz.forEach(prize => out.push(Object.assign({}, s, o, { prize })));
  if(s.kind === "throw") LINES.forEach(a => (P.two ? LINES : [a]).forEach(b => add({ p:[a.p, b.p] })));
  else if(s.kind === "bag") for(let T = P.T[0]; T <= P.T[1]; T++) for(let g = 1; g < T; g++) add({ g, w:T - g });
  else if(s.kind === "spin3") P.parts.forEach(n => { for(let g = 1; g < n; g++) add({ a:{ n, g } }); });
  else (P.parts || [s.a.n]).forEach(n => { for(let g = 1; g < n; g++) (P.parts || [s.b.n]).forEach(m => { for(let h = 1; h < m; h++) add({ a:{ n, g }, b:{ n:m, g:h } }); }); });
  return out;
}
